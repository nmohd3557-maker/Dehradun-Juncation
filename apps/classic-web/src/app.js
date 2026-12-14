import { API, getAuthToken, setAuthToken } from './core/apiClient.js?v=38';
import { connectSSE } from './core/realtime.js?v=35';
import { playChime, setSoundEnabled, isSoundEnabled } from './core/sound.js?v=4';
import { escapeHtml } from './core/utils.js?v=4';
import { CityMapRenderer } from './components/mapRenderer.js?v=35';
import { HubController } from './verticals/platform/hubController.js?v=47';
import { RiderController } from './verticals/cabs-carpool/riderController.js?v=36';
import { ExploreController } from './verticals/holidays-explore/exploreController.js?v=32';
import { CarpoolController } from './verticals/cabs-carpool/carpoolController.js?v=35';
import { DriverController } from './verticals/cabs-carpool/driverController.js?v=34';
import { AdminController } from './verticals/admin-ops/adminController.js?v=35';

class RideFlowApp {
  constructor() {
    this.mode = 'home';
    this.currentUserId = localStorage.getItem('rideflow_user_id') || 'usr_rahul';
    try {
      this.notifications = JSON.parse(localStorage.getItem('dj_notifications_v1') || '[]');
    } catch { this.notifications = []; }
    if (!Array.isArray(this.notifications) || !this.notifications.length) {
      this.notifications = [
        { id: 'ntf_welcome', kind: 'info', message: 'Dehradun Junction mein swagat hai! Referral DOON50 se ₹50 wallet bonus paayein.', read: false, at: new Date().toISOString() },
        { id: 'ntf_promo', kind: 'info', message: 'Code FIRST50 se Cab aur Travel & Stay checkout par instant discount milega.', read: false, at: new Date().toISOString() }
      ];
    }
    this.state = {
      serviceArea: { city: 'Dehradun', maxRadiusKm: null },
      map: null, vehicleTypes: [], carpoolHubs: [], placeCategories: [], places: [],
      hospitals: [], colleges: [], connectedHubs: [], travelCatalog: {}, travelBookings: [],
      cityHubCatalog: {}, cityOrders: [], priceAlerts: [], studentApplications: [], studentRoommates: [],
      properties: [], propertyInquiries: [], partnerListings: [], disputes: [], driverPayouts: [],
      users: [], drivers: [], rides: [], carpools: [], carpoolBookings: [], carpoolRequests: [], carpoolExtra: {},
      transactions: [], promos: [], sosAlerts: [], settings: {}
    };

    this.mapRenderer = new CityMapRenderer(document.getElementById('cityMapCanvas'), (info) => this.handleMapClick(info));
    this.hubCtrl = new HubController(this);
    this.riderCtrl = new RiderController(this);
    this.exploreCtrl = new ExploreController(this);
    this.carpoolCtrl = new CarpoolController(this);
    this.driverCtrl = new DriverController(this);
    this.adminCtrl = new AdminController(this);

    this.initTheme();
    this.initPwaAndOffline();
    this.bindGlobalControls();
    this.start();
  }

  initPwaAndOffline() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
    let deferredPrompt = null;
    const installBtn = document.getElementById('btnInstallPwa');
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
      if (installBtn) installBtn.classList.remove('hidden');
    });
    installBtn?.addEventListener('click', async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      await deferredPrompt.userChoice.catch(() => {});
      deferredPrompt = null;
      installBtn.classList.add('hidden');
    });
    const syncNet = () => {
      const pill = document.getElementById('connectionPill');
      if (!pill) return;
      const on = navigator.onLine;
      pill.style.opacity = on ? '1' : '0.6';
      pill.querySelector('span:last-child').textContent = on ? 'CONNECTING...' : 'OFFLINE';
    };
    window.addEventListener('online', syncNet);
    window.addEventListener('offline', syncNet);
    syncNet();
  }

  async start() {
    const params = new URLSearchParams(window.location.search);
    const hashState = this.parseRouteHash();
    const initialMode = hashState?.mode || params.get('mode');
    const targetMode = ['home', 'rider', 'explore', 'carpool', 'driver', 'admin'].includes(initialMode) ? initialMode : 'home';
    if (hashState?.screen && this.hubCtrl) this.hubCtrl.screen = hashState.screen;
    this.setMode(targetMode, { pushHistory: false });
    window.addEventListener('popstate', () => {
      const next = this.parseRouteHash();
      if (!next) return;
      if (next.mode === 'home' && next.screen && this.hubCtrl) this.hubCtrl.screen = next.screen;
      this.setMode(next.mode, { pushHistory: false });
    });
    if (!getAuthToken()) {
      try {
        const sess = await API.demoSession(this.currentUserId);
        if (sess.token) { setAuthToken(sess.token); this.currentUserId = sess.user.id; }
      } catch {}
    }
    await this.refreshBootstrap();
    if (!this.state.users?.length) {
      try {
        const sess = await API.demoSession(this.currentUserId);
        if (sess.token) { setAuthToken(sess.token); this.currentUserId = sess.user.id; await this.refreshBootstrap(); }
      } catch {}
    }
    this.riderCtrl.initDefaults();
    this.setMode(targetMode, { pushHistory: false });
    this.connectRealtime();
  }

  parseRouteHash() {
    const raw = (window.location.hash || '').replace(/^#\/?/, '').trim();
    if (!raw) return null;
    const [mode, screen] = raw.split('/');
    if (!['home', 'rider', 'explore', 'carpool', 'driver', 'admin'].includes(mode)) return null;
    return { mode, screen: screen || null };
  }

  syncRouteHash(push = true) {
    const seg = this.mode === 'home' && this.hubCtrl?.screen && this.hubCtrl.screen !== 'home'
      ? `#/home/${this.hubCtrl.screen}`
      : `#/${this.mode}`;
    if (window.location.hash === seg) return;
    try {
      if (push) window.history.pushState({ hash: seg }, '', seg);
      else window.history.replaceState({ hash: seg }, '', seg);
    } catch {}
  }

  async refreshBootstrap() {
    const data = await API.bootstrap();
    this.state = data;
    if (!this.state.users.some(u => u.id === this.currentUserId) && this.state.users.length) this.currentUserId = this.state.users[0].id;
    this.mapRenderer.setMapData(data.map);
    this.mapRenderer.setDrivers(data.drivers);
    this.mapRenderer.setSurgeZones(data.settings.surgeZones);
    this.updateTopbar(); this.updateMapChips();
    this.hubCtrl.render(); this.riderCtrl.render(); this.exploreCtrl.render();
    this.carpoolCtrl.render(); this.driverCtrl.render(); this.adminCtrl.render();
  }

  connectRealtime() {
    connectSSE({
      fleet_tick: ({ drivers }) => {
        for (const incoming of drivers) {
          const existing = this.state.drivers.find(d => d.id === incoming.id);
          if (existing) { existing.x = incoming.x; existing.y = incoming.y; existing.heading = incoming.heading; existing.online = incoming.online; existing.status = incoming.status; }
        }
        this.mapRenderer.setDrivers(this.state.drivers); this.updateMapChips();
      },
      ride_created: ({ ride }) => { this.upsertRide(ride); this.driverCtrl.onRideUpdated(ride); if (this.mode === 'admin') this.adminCtrl.render(); },
      ride_updated: ({ ride }) => { this.upsertRide(ride); this.riderCtrl.onRideUpdated(ride); this.driverCtrl.onRideUpdated(ride); if (this.mode === 'admin') this.adminCtrl.render(); this.updateTopbar(); },
      ride_progress: ({ rideId, progress, remainingKm, etaMin }) => {
        const r = this.state.rides.find(x => x.id === rideId); if (!r) return;
        r.progress = progress; r.remainingKm = remainingKm; r.etaMin = etaMin;
        if (this.mode === 'rider' && this.riderCtrl.getActiveRide()?.id === rideId) this.riderCtrl.updateProgressDom(r);
        if (this.mode === 'driver' && this.driverCtrl.getActiveRide()?.id === rideId) this.driverCtrl.updateProgressDom(r);
      },
      ride_chat: ({ rideId, message }) => {
        const r = this.state.rides.find(x => x.id === rideId);
        if (r && !r.chat.some(m => m.id === message.id)) r.chat.push(message);
        playChime('chat'); if (this.mode === 'rider') this.riderCtrl.render(); if (this.mode === 'driver') this.driverCtrl.render();
      },
      drivers_updated: ({ drivers, driverPayouts }) => {
        if (drivers) this.state.drivers = drivers;
        if (driverPayouts) this.state.driverPayouts = driverPayouts;
        this.mapRenderer.setDrivers(this.state.drivers); this.updateMapChips(); this.driverCtrl.render(); if (this.mode === 'admin') this.adminCtrl.render();
      },
      users_updated: ({ users, transactions }) => {
        if (users) this.state.users = users; if (transactions) this.state.transactions = transactions;
        this.updateTopbar();
        const isTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
        if (this.mode === 'home' && !isTyping) this.hubCtrl.render();
        if (this.mode === 'rider' && !isTyping) this.riderCtrl.render();
        if (this.mode === 'carpool' && !isTyping) this.carpoolCtrl.render();
        if (this.mode === 'admin') this.adminCtrl.render();
      },
      carpools_updated: ({ carpools, carpoolBookings, carpoolRequests }) => {
        if (carpools) this.state.carpools = carpools; if (carpoolBookings) this.state.carpoolBookings = carpoolBookings; if (carpoolRequests) this.state.carpoolRequests = carpoolRequests;
        const isTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
        this.carpoolCtrl.updateBadge();
        this.carpoolCtrl.syncMapOverlay();
        if (this.mode === 'carpool' && !isTyping) this.carpoolCtrl.render();
        if (this.mode === 'home' && !isTyping) this.hubCtrl.render();
        if (this.mode === 'admin') this.adminCtrl.render();
      },
      carpool_chat: ({ carpoolId, message }) => {
        const cp = (this.state.carpools || []).find(c => c.id === carpoolId);
        if (cp && !cp.chat.some(m => m.id === message.id)) cp.chat.push(message);
        playChime('chat'); if (this.mode === 'carpool') this.carpoolCtrl.render();
      },
      travel_bookings_updated: ({ travelBookings }) => {
        if (travelBookings) this.state.travelBookings = travelBookings;
        const isTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
        if (this.mode === 'home' && !isTyping) this.hubCtrl.render();
        if (this.mode === 'admin') this.adminCtrl.render();
      },
      properties_updated: ({ properties, propertyInquiries }) => {
        if (properties) this.state.properties = properties;
        if (propertyInquiries) this.state.propertyInquiries = propertyInquiries;
        const isTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
        if (this.mode === 'home' && !isTyping) this.hubCtrl.render();
        if (this.mode === 'admin') this.adminCtrl.render();
      },
      partners_updated: ({ partnerListings }) => {
        if (partnerListings) this.state.partnerListings = partnerListings;
        const isTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
        if (!isTyping) {
          this.refreshBootstrap().catch(() => {});
        } else if (this.mode === 'admin') {
          this.adminCtrl.render();
        }
      },
      city_orders_updated: ({ cityOrders, priceAlerts, studentApplications, studentRoommates, disputes }) => {
        if (cityOrders) this.state.cityOrders = cityOrders;
        if (priceAlerts) this.state.priceAlerts = priceAlerts;
        if (studentApplications) this.state.studentApplications = studentApplications;
        if (studentRoommates) this.state.studentRoommates = studentRoommates;
        if (disputes) this.state.disputes = disputes;
        const isTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
        if (this.mode === 'home' && !isTyping) this.hubCtrl.render();
        if (this.mode === 'admin') this.adminCtrl.render();
      },
      settings_updated: ({ settings }) => { this.state.settings = settings; this.mapRenderer.setSurgeZones(settings.surgeZones); this.updateMapChips(); if (this.mode === 'rider') this.riderCtrl.refreshEstimate(); if (this.mode === 'admin') this.adminCtrl.render(); },
      promos_updated: ({ promos }) => { this.state.promos = promos; if (this.mode === 'rider') this.riderCtrl.render(); if (this.mode === 'admin') this.adminCtrl.render(); },
      sos_alert: ({ alert }) => {
        if (!this.state.sosAlerts.some(a => a.id === alert.id)) this.state.sosAlerts.unshift(alert);
        playChime('alert'); this.adminCtrl.updateSosBadge();
        this.toast(`🚨 SOS Alert on Ride #${alert.rideId.slice(-6)} (${alert.riderName})`, 'error');
        if (this.mode === 'admin') this.adminCtrl.render();
      },
      sos_resolved: ({ sosAlerts }) => { this.state.sosAlerts = sosAlerts; this.adminCtrl.render(); },
      state_sync: (sync) => {
        if (sync.drivers) this.state.drivers = sync.drivers; if (sync.rides) this.state.rides = sync.rides;
        if (sync.settings) this.state.settings = sync.settings; if (sync.promos) this.state.promos = sync.promos; if (sync.sosAlerts) this.state.sosAlerts = sync.sosAlerts;
        API.bootstrap().then(d => { this.state.users = d.users; this.state.transactions = d.transactions; this.updateTopbar(); this.riderCtrl.render(); this.driverCtrl.render(); this.adminCtrl.render(); }).catch(() => {});
      },
      state_reset: () => this.refreshBootstrap()
    }, (online) => {
      const pill = document.getElementById('connectionPill'); if (!pill) return;
      pill.style.opacity = online ? '1' : '0.45'; pill.querySelector('span:last-child').textContent = online ? 'LIVE' : 'SYNC...';
    });
  }

  upsertRide(ride) {
    const idx = this.state.rides.findIndex(r => r.id === ride.id);
    if (idx >= 0) {
      const prev = this.state.rides[idx];
      this.state.rides[idx] = { ...ride, otp: ride.otp || prev.otp };
    } else {
      this.state.rides.unshift(ride);
    }
  }
  getCurrentUser() { return this.state.users.find(u => u.id === this.currentUserId) || this.state.users[0] || null; }

  setMode(mode, opts = {}) {
    this.mode = mode;
    if (opts.pushHistory !== false) this.syncRouteHash(true);
    document.querySelectorAll('.mode-btn').forEach(b => b.classList.toggle('active', b.dataset.mode === mode));
    const sidePanel = document.getElementById('sidePanel'), mapStage = document.getElementById('mapStage'), adminView = document.getElementById('adminView');
    if (mode === 'admin') {
      sidePanel.classList.add('hidden'); sidePanel.classList.remove('home-full');
      mapStage.classList.add('hidden'); adminView.classList.remove('hidden'); this.adminCtrl.render();
    } else if (mode === 'home') {
      sidePanel.classList.remove('hidden'); sidePanel.classList.add('home-full');
      mapStage.classList.add('hidden'); adminView.classList.add('hidden');
      document.getElementById('hubView').classList.add('active');
      document.getElementById('riderView').classList.remove('active');
      document.getElementById('exploreView').classList.remove('active');
      document.getElementById('carpoolView').classList.remove('active');
      document.getElementById('driverView').classList.remove('active');
      this.setMapPickMode(null);
      this.hubCtrl.resetAnim();
      this.hubCtrl.render();
    } else {
      sidePanel.classList.remove('hidden'); sidePanel.classList.remove('home-full');
      mapStage.classList.remove('hidden'); adminView.classList.add('hidden');
      document.getElementById('hubView').classList.toggle('active', false);
      document.getElementById('riderView').classList.toggle('active', mode === 'rider');
      document.getElementById('exploreView').classList.toggle('active', mode === 'explore');
      document.getElementById('carpoolView').classList.toggle('active', mode === 'carpool');
      document.getElementById('driverView').classList.toggle('active', mode === 'driver');
      this.mapRenderer.resize();
      if (mode === 'rider') { this.riderCtrl.syncMapOverlay(); this.riderCtrl.render(); }
      else if (mode === 'explore') { this.setMapPickMode(null); this.exploreCtrl.syncMapOverlay(); this.exploreCtrl.render(); }
      else if (mode === 'carpool') { this.setMapPickMode(null); this.carpoolCtrl.syncMapOverlay(); this.carpoolCtrl.render(); }
      else { this.setMapPickMode(null); this.driverCtrl.syncMapOverlay(); this.driverCtrl.render(); }
    }
  }

  setMapPickMode(mode) {
    this.mapRenderer.setPickMode(mode);
    const banner = document.getElementById('mapBanner'); if (!banner) return;
    if (mode) {
      banner.innerHTML = `<span>📍 Click anywhere on the map to set <strong>${mode.toUpperCase()}</strong></span><button id="btnCancelPickMode">Cancel</button>`;
      banner.classList.remove('hidden');
      document.getElementById('btnCancelPickMode')?.addEventListener('click', () => { this.setMapPickMode(null); this.riderCtrl.render(); });
    } else banner.classList.add('hidden');
  }

  handleMapClick(info) { if (this.mode === 'rider') this.riderCtrl.handleMapClick(info); }

  updateTopbar() {
    const user = this.getCurrentUser(); if (!user) return;
    document.getElementById('topWalletBalance').textContent = `₹${Math.round(user.walletBalance)}`;
    document.getElementById('topUserName').textContent = user.name.split(' ')[0];
    document.getElementById('topUserAvatar').textContent = user.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'U';
  }

  updateMapChips() {
    const onlineCount = (this.state.drivers || []).filter(d => d.online && d.status === 'idle').length;
    const fleetChip = document.getElementById('mapFleetChip'); if (fleetChip) fleetChip.textContent = `🚕 ${onlineCount} Cabs Available`;
    const surgeChip = document.getElementById('mapSurgeChip'), mult = this.state.settings?.surgeMultiplier || 1;
    if (surgeChip) { surgeChip.classList.toggle('hidden', mult <= 1); surgeChip.textContent = `⚡ ${mult}x Surge Active`; }
  }

  setTheme(theme) {
    const mode = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', mode);
    localStorage.setItem('rideflow_theme', mode);
    document.querySelectorAll('[data-theme-choice]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.themeChoice === mode);
    });
    if (this.mode === 'home' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
      this.hubCtrl.render();
    }
  }

  initTheme() {
    const saved = localStorage.getItem('rideflow_theme') || 'dark';
    this.setTheme(saved);
  }

  bindGlobalControls() {
    document.querySelectorAll('.mode-btn').forEach(btn => btn.addEventListener('click', () => this.setMode(btn.dataset.mode)));
    document.getElementById('brandHome')?.addEventListener('click', () => { this.hubCtrl.screen = 'home'; this.setMode('home'); });
    document.querySelectorAll('[data-theme-choice]').forEach(btn => btn.addEventListener('click', () => {
      this.setTheme(btn.dataset.themeChoice);
    }));
    document.getElementById('btnSoundToggle')?.addEventListener('click', () => {
      const next = !isSoundEnabled(); setSoundEnabled(next);
      document.getElementById('btnSoundToggle').textContent = next ? '🔊' : '🔇';
    });
    document.getElementById('btnOpenDriverTab')?.addEventListener('click', () => window.open(`${location.origin}/?mode=driver`, '_blank'));
    document.getElementById('btnOpenWallet')?.addEventListener('click', () => this.openWalletModal());
    document.getElementById('btnOpenHistory')?.addEventListener('click', () => this.openHistoryModal());
    document.getElementById('btnOpenAuth')?.addEventListener('click', () => this.openAccountModal());
    document.getElementById('mapZoomIn')?.addEventListener('click', () => this.mapRenderer.zoomBy(1.2));
    document.getElementById('mapZoomOut')?.addEventListener('click', () => this.mapRenderer.zoomBy(0.83));
    document.getElementById('mapRecenter')?.addEventListener('click', () => this.mapRenderer.recenter());
    document.getElementById('mapToggleLabels')?.addEventListener('click', () => this.mapRenderer.toggleLabels());
    document.getElementById('mapToggleStreet')?.addEventListener('click', () => {
      const on = this.mapRenderer.toggleStreetGrid();
      this.toast(on ? '🛣️ Dehradun Highway & Street Labels ON' : '🛣️ Street Labels OFF');
    });
    document.getElementById('mapToggleOsm')?.addEventListener('click', () => {
      const on = this.mapRenderer.toggleOsmTiles();
      this.toast(on ? '🌍 OpenStreetMap Tile Overlay ON' : '🌍 OSM Overlay OFF (Fast Vector Canvas)');
    });
    document.getElementById('modalClose')?.addEventListener('click', () => this.closeModal());
    document.getElementById('modalBackdrop')?.addEventListener('click', (e) => { if (e.target.id === 'modalBackdrop') this.closeModal(); });
  }

  openModal(title, html) { document.getElementById('modalTitle').textContent = title; document.getElementById('modalBody').innerHTML = html; document.getElementById('modalBackdrop').classList.remove('hidden'); }
  closeModal() { document.getElementById('modalBackdrop').classList.add('hidden'); }

  addNotification(message, kind = 'info') {
    if (!message) return;
    const msg = String(message).trim();
    if (this.notifications[0]?.message === msg) return;
    this.notifications.unshift({ id: `ntf_${Date.now()}`, kind, message: msg, read: false, at: new Date().toISOString() });
    this.notifications = this.notifications.slice(0, 40);
    try { localStorage.setItem('dj_notifications_v1', JSON.stringify(this.notifications)); } catch {}
  }

  markAllNotificationsRead() {
    this.notifications = this.notifications.map(n => ({ ...n, read: true }));
    try { localStorage.setItem('dj_notifications_v1', JSON.stringify(this.notifications)); } catch {}
  }

  clearNotifications() {
    this.notifications = [];
    try { localStorage.setItem('dj_notifications_v1', '[]'); } catch {}
  }

  toast(message, kind = 'info') {
    this.addNotification(message, kind);
    const stack = document.getElementById('toastStack'); if (!stack) return;
    const el = document.createElement('div'); el.className = `toast ${kind}`; el.textContent = message; stack.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity 0.25s'; setTimeout(() => el.remove(), 260); }, 3600);
  }

  openWalletModal() {
    const user = this.getCurrentUser(); if (!user) return;
    const txns = (this.state.transactions || []).filter(t => t.userId === user.id);
    this.openModal('💳 Dehradun Junction Wallet', `
      <div class="card" style="background: linear-gradient(135deg, rgba(16,185,129,0.2), rgba(200,245,38,0.08)); text-align:center; padding:18px;">
        <div style="font-size:12px; color:var(--text-muted); text-transform:uppercase; font-weight:700;">Available Balance</div>
        <div style="font-size:34px; font-weight:900; color:var(--emerald); margin-top:4px;">₹${user.walletBalance.toLocaleString()}</div>
        <button class="btn btn-outline btn-sm" id="btnModalFullWallet" style="margin-top:8px;">💳 Open Full Wallet &amp; Passbook Page →</button>
      </div>
      <div class="card">
        <div class="card-title"><span>Instant Top-Up</span></div>
        <div class="inline-row" style="margin-bottom:10px;">${[200, 500, 1000, 2000].map(amt => `<button class="btn btn-outline btn-sm" data-quick-topup="${amt}" style="flex:1;">+₹${amt}</button>`).join('')}</div>
        <form id="customTopupForm" class="inline-row"><input class="input" id="inpTopupAmt" type="number" min="10" max="50000" placeholder="Custom ₹" required /><select class="input" id="selTopupSrc" style="max-width:120px;"><option value="UPI Instant">UPI</option><option value="Debit Card">Card</option></select><button class="btn btn-emerald" type="submit">Add</button></form>
      </div>
      <div class="card" style="margin-bottom:0;"><div class="card-title"><span>Transactions (${txns.length})</span></div><div style="max-height:200px; overflow-y:auto;">${txns.map(t => `<div style="display:flex; justify-content:space-between; padding:8px 0; border-bottom:1px solid var(--border); font-size:12.5px;"><div><div style="font-weight:600;">${this.escape(t.description)}</div><div style="font-size:11px; color:var(--text-dim);">${new Date(t.timestamp).toLocaleString()}</div></div><strong style="color:${t.type === 'credit' ? 'var(--emerald)' : 'var(--coral)'}">${t.type === 'credit' ? '+' : '-'}₹${t.amount}</strong></div>`).join('')}</div></div>
    `);
    const doTopup = async (amount, source) => {
      try { await API.topupWallet({ userId: user.id, amount, source }); playChime('success'); await this.refreshBootstrap(); this.openWalletModal(); } catch (err) { this.toast(err.message, 'error'); }
    };
    document.querySelectorAll('[data-quick-topup]').forEach(b => b.addEventListener('click', () => doTopup(Number(b.dataset.quickTopup), 'UPI Instant')));
    document.getElementById('customTopupForm')?.addEventListener('submit', (e) => { e.preventDefault(); doTopup(Number(document.getElementById('inpTopupAmt').value), document.getElementById('selTopupSrc').value); });
    document.getElementById('btnModalFullWallet')?.addEventListener('click', () => { this.closeModal(); this.hubCtrl.screen = 'hub_wallet'; this.setMode('home'); });
  }

  openHistoryModal() {
    const user = this.getCurrentUser(); if (!user) return;
    const myRides = (this.state.rides || []).filter(r => r.riderId === user.id);
    this.openModal(`🧾 Your Rides (${myRides.length})`, myRides.length === 0 ? `<div style="text-align:center; padding:24px;">No rides yet.</div>` : myRides.map(r => `
      <div class="card" style="margin-bottom:10px;">
        <div style="display:flex; justify-content:space-between; margin-bottom:6px;"><span class="status-pill ${r.status}">${r.status}</span><span style="font-size:11.5px; color:var(--text-muted);">${new Date(r.createdAt).toLocaleString()}</span></div>
        <div style="font-weight:700; font-size:13.5px;">${this.escape(r.pickup.name)} → ${this.escape(r.dropoff.name)}</div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:8px; padding-top:8px; border-top:1px solid var(--border);"><strong>₹${r.finalFare}</strong><div class="inline-row"><button class="btn btn-outline btn-sm" data-hist-rebook="${r.id}">↻ Rebook</button><button class="btn btn-primary btn-sm" data-hist-receipt="${r.id}">🧾 Receipt</button></div></div>
      </div>
    `).join(''));
    document.querySelectorAll('[data-hist-receipt]').forEach(btn => btn.addEventListener('click', () => { const r = myRides.find(x => x.id === btn.dataset.histReceipt); if (r) this.openReceiptModal(r); }));
    document.querySelectorAll('[data-hist-rebook]').forEach(btn => btn.addEventListener('click', () => {
      const r = myRides.find(x => x.id === btn.dataset.histRebook); if (!r) return;
      this.riderCtrl.pickup = r.pickup; this.riderCtrl.dropoff = r.dropoff; this.riderCtrl.stop = r.stop; this.riderCtrl.showStopField = Boolean(r.stop);
      this.closeModal(); this.setMode('rider'); this.riderCtrl.refreshEstimate();
    }));
  }

  openReceiptModal(ride) {
    const fb = ride.fareBreakdown || {};
    this.openModal(`🧾 Ride Invoice #${ride.id.slice(-6)}`, `
      <div style="text-align:center; padding-bottom:12px; border-bottom:1px dashed var(--border-strong); margin-bottom:12px;"><div style="font-weight:900; font-size:20px;">⚡ Dehradun Junction Tax Invoice</div><div style="font-size:12px; color:var(--text-muted);">${new Date(ride.completedAt || ride.createdAt).toLocaleString()}</div></div>
      <div class="card"><div class="kv-row muted"><span>Base Fare</span><span>₹${fb.baseFare ?? 0}</span></div><div class="kv-row muted"><span>Distance (${ride.distanceKm} km)</span><span>₹${fb.distanceFare ?? 0}</span></div><div class="kv-row muted"><span>GST (5%)</span><span>₹${fb.taxes ?? 0}</span></div><div class="kv-row total"><span>Total Paid</span><span>₹${(ride.finalFare || 0) + (ride.tip || 0)}</span></div></div>
      <div class="inline-row"><button class="btn btn-outline" id="btnPrintReceipt" style="flex:1;">🖨️ Print</button><button class="btn btn-primary" id="btnCloseReceipt" style="flex:1;">Done</button></div>
    `);
    document.getElementById('btnPrintReceipt')?.addEventListener('click', () => window.print());
    document.getElementById('btnCloseReceipt')?.addEventListener('click', () => this.closeModal());
  }

  openAccountModal() {
    const user = this.getCurrentUser(), users = this.state.users || [];
    this.openModal('👤 Account & Profile', `
      <div class="card"><div class="card-title"><span>Profile</span><span>★ ${user?.rating || 5.0} (${escapeHtml(user?.role || 'rider')})</span></div><form id="profileForm" style="display:flex; flex-direction:column; gap:8px;"><input class="input" id="pfName" value="${this.escape(user?.name || '')}" required /><input class="input" id="pfEmail" value="${this.escape(user?.email || '')}" /><select class="input" id="pfGender"><option value="unspecified" ${user?.gender === 'unspecified' ? 'selected' : ''}>Gender: Prefer not to say</option><option value="female" ${user?.gender === 'female' ? 'selected' : ''}>Gender: Female (Ladies-only Carpools)</option><option value="male" ${user?.gender === 'male' ? 'selected' : ''}>Gender: Male</option><option value="other" ${user?.gender === 'other' ? 'selected' : ''}>Gender: Other</option></select><div class="inline-row"><input class="input" id="pfEcName" value="${this.escape(user?.emergencyContact?.name || '')}" placeholder="SOS Contact" /><input class="input" id="pfEcPhone" value="${this.escape(user?.emergencyContact?.phone || '')}" placeholder="SOS Phone" /></div><button class="btn btn-emerald btn-sm" type="submit">Save</button></form><div class="inline-row" style="gap:6px; margin-top:8px;"><button class="btn btn-outline btn-sm" id="btnModalFullProfile" style="flex:1;">🎁 Refer ₹50</button><button class="btn btn-primary btn-sm" id="btnModalOtpLogin" style="flex:1;">🔐 Mobile OTP</button></div></div>
      <div class="card"><div class="card-title"><span>Switch / Create Rider Account</span></div><form id="loginForm" style="display:flex; flex-direction:column; gap:8px;"><input class="input" id="lgName" placeholder="Rider Name" /><input class="input" id="lgPhone" placeholder="10-digit Mobile" maxlength="10" required /><select class="input" id="lgGender"><option value="unspecified">Gender (Optional)</option><option value="female">Female</option><option value="male">Male</option><option value="other">Other</option></select><button class="btn btn-primary btn-sm" type="submit">Sign In / Up</button></form>${users.length > 1 ? `<div class="quick-chips">${users.filter(u => u.role !== 'admin').map(u => `<button class="chip-btn" data-switch-user="${u.id}">${escapeHtml(u.name)}</button>`).join('')}</div>` : ''}</div>
    `);
    document.getElementById('profileForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      try { await API.updateUser(user.id, { name: document.getElementById('pfName').value, email: document.getElementById('pfEmail').value, gender: document.getElementById('pfGender').value, emergencyContact: { name: document.getElementById('pfEcName').value, phone: document.getElementById('pfEcPhone').value } }); await this.refreshBootstrap(); this.closeModal(); } catch (err) { this.toast(err.message, 'error'); }
    });
    document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      try { const res = await API.login({ name: document.getElementById('lgName').value, phone: document.getElementById('lgPhone').value, gender: document.getElementById('lgGender').value }); this.currentUserId = res.user.id; if (res.token) setAuthToken(res.token); localStorage.setItem('rideflow_user_id', res.user.id); await this.refreshBootstrap(); this.closeModal(); } catch (err) { this.toast(err.message, 'error'); }
    });
    document.getElementById('btnModalFullProfile')?.addEventListener('click', () => { this.closeModal(); this.hubCtrl.screen = 'hub_profile_refer'; this.setMode('home'); });
    document.getElementById('btnModalOtpLogin')?.addEventListener('click', () => { this.closeModal(); this.hubCtrl.screen = 'auth_otp_login'; this.setMode('home'); });
    document.querySelectorAll('[data-switch-user]').forEach(btn => btn.addEventListener('click', async () => {
      try {
        const res = await API.demoSession(btn.dataset.switchUser);
        if (res.token) setAuthToken(res.token);
        this.currentUserId = res.user.id;
        localStorage.setItem('rideflow_user_id', this.currentUserId);
        await this.refreshBootstrap();
        this.closeModal();
      } catch (err) { this.toast(err.message, 'error'); }
    }));
  }

  escape(s) { return escapeHtml(s); }
}

window.addEventListener('DOMContentLoaded', () => { window.__rideflow = new RideFlowApp(); });
