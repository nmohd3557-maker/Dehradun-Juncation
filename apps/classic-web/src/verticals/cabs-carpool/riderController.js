import { API } from '../../core/apiClient.js?v=35';
import { playChime } from '../../core/sound.js?v=4';
import { escapeHtml } from '../../core/utils.js?v=4';
import {
  renderCabInsideStrip,
  renderCabHistoryPage,
  renderCabSavedPlacesPage,
  renderCabPackagesPage,
  renderCabTariffPage,
  renderCabScheduledPage,
  renderCabSafetyPage,
  bindRiderInsideEvents
} from './riderInsidePages.js?v=34';

export class RiderController {
  constructor(app) {
    this.app = app;
    this.container = document.getElementById('riderView');
    this.subPage = 'book';
    this.pickup = null; this.stop = null; this.dropoff = null;
    this.showStopField = false; this.selectedVehicle = 'mini'; this.paymentMethod = 'wallet';
    this.promoCode = ''; this.scheduleEnabled = false; this.scheduledFor = ''; this.showFareBreakdown = false;
    this.estimateData = null; this.lastCompletedPromptedId = null;
  }

  initDefaults() {
    const landmarks = this.app.state.map?.landmarks || [];
    if (!this.pickup && landmarks.length) {
      const defPickup = landmarks.find(n => n.id === 'n_station') || landmarks[0];
      const defDrop = landmarks.find(n => n.id === 'n_airport') || landmarks[1];
      this.pickup = { nodeId: defPickup.id, x: defPickup.x, y: defPickup.y, name: defPickup.name, area: defPickup.area };
      this.dropoff = { nodeId: defDrop.id, x: defDrop.x, y: defDrop.y, name: defDrop.name, area: defDrop.area };
      this.refreshEstimate();
    }
  }

  getActiveRide() {
    const user = this.app.getCurrentUser();
    if (!user) return null;
    return this.app.state.rides.find(r => r.riderId === user.id && ['searching', 'accepted', 'arrived', 'in_progress'].includes(r.status)) || null;
  }

  getScheduledRides() {
    const user = this.app.getCurrentUser();
    if (!user) return [];
    return this.app.state.rides.filter(r => r.riderId === user.id && r.status === 'scheduled');
  }

  async refreshEstimate() {
    if (!this.pickup || !this.dropoff) { this.estimateData = null; this.syncMapOverlay(); this.render(); return; }
    try {
      const res = await API.estimate({ pickup: this.pickup, stop: this.showStopField ? this.stop : null, dropoff: this.dropoff, promoCode: this.promoCode || undefined });
      this.estimateData = res;
      if (res.promoError && this.promoCode) this.app.toast(res.promoError, 'warn');
      this.syncMapOverlay(); this.render();
    } catch (err) { console.error('Estimate error:', err); }
  }

  syncMapOverlay() {
    if (this.app.mode !== 'rider') return;
    const active = this.getActiveRide();
    if (active) {
      this.app.mapRenderer.setRouteOverlay({
        pickup: active.pickup, stop: active.stop, dropoff: active.dropoff, routePoints: active.routePoints,
        approachPoints: active.status === 'accepted' ? active.approachPoints : [], highlightDriverId: active.driverId
      });
    } else if (this.estimateData?.route) {
      this.app.mapRenderer.setRouteOverlay({
        pickup: this.estimateData.route.pickup, stop: this.estimateData.route.stop, dropoff: this.estimateData.route.dropoff,
        routePoints: this.estimateData.route.points, approachPoints: [], highlightDriverId: null
      });
    } else {
      this.app.mapRenderer.setRouteOverlay({
        pickup: this.pickup, stop: this.showStopField ? this.stop : null, dropoff: this.dropoff,
        routePoints: [], approachPoints: [], highlightDriverId: null
      });
    }
  }

  handleMapClick({ x, y, landmark, pickMode }) {
    if (this.getActiveRide()) return;
    const targetField = pickMode || (!this.pickup ? 'pickup' : 'dropoff');
    const loc = landmark
      ? { nodeId: landmark.id, x: landmark.x, y: landmark.y, name: landmark.name, area: landmark.area }
      : { x: Math.round(x), y: Math.round(y), name: `Pinned Spot (${Math.round(x)}, ${Math.round(y)})`, area: 'Custom Map Pin' };
    if (targetField === 'pickup') this.pickup = loc;
    else if (targetField === 'stop') { this.showStopField = true; this.stop = loc; }
    else this.dropoff = loc;
    this.app.setMapPickMode(null);
    this.app.toast(`${targetField.toUpperCase()} set to ${loc.name}`);
    this.refreshEstimate();
  }

  onRideUpdated(ride) {
    const user = this.app.getCurrentUser();
    if (!user || ride.riderId !== user.id) return;
    if (ride.status === 'completed' && this.lastCompletedPromptedId !== ride.id && !ride.rating) {
      this.lastCompletedPromptedId = ride.id;
      playChime('success');
      this.app.toast(`🎉 Arrived at ${ride.dropoff.name}! Total paid: ₹${ride.finalFare}`);
      this.openRatingModal(ride);
    } else if (ride.status === 'accepted') {
      playChime('success');
      this.app.toast(`🚕 ${ride.driverSnapshot?.name} accepted your ride! OTP: ${ride.otp}`);
    } else if (ride.status === 'arrived') {
      playChime('alert');
      this.app.toast(`📍 ${ride.driverSnapshot?.name} has arrived! Share OTP ${ride.otp}`);
    }
    this.syncMapOverlay(); this.render();
  }

  render() {
    if (!this.container) return;
    const active = this.getActiveRide();
    if (active) { this.renderActiveRide(active); return; }
    if (this.subPage === 'cab_history') {
      this.container.innerHTML = renderCabHistoryPage(this);
      bindRiderInsideEvents(this);
      return;
    }
    if (this.subPage === 'cab_saved_places') {
      this.container.innerHTML = renderCabSavedPlacesPage(this);
      bindRiderInsideEvents(this);
      return;
    }
    if (this.subPage === 'cab_packages') {
      this.container.innerHTML = renderCabPackagesPage(this);
      bindRiderInsideEvents(this);
      return;
    }
    if (this.subPage === 'cab_tariff') {
      this.container.innerHTML = renderCabTariffPage(this);
      bindRiderInsideEvents(this);
      return;
    }
    if (this.subPage === 'cab_scheduled') {
      this.container.innerHTML = renderCabScheduledPage(this);
      this.bindScheduledActionsOnly();
      bindRiderInsideEvents(this);
      return;
    }
    if (this.subPage === 'cab_safety') {
      this.container.innerHTML = renderCabSafetyPage(this);
      bindRiderInsideEvents(this);
      return;
    }
    this.renderBookingForm();
  }

  bindScheduledActionsOnly() {
    this.container.querySelectorAll('[data-start-sched]').forEach(btn => btn.addEventListener('click', async () => { try { await API.rideAction(btn.dataset.startSched, 'start-scheduled'); this.app.toast('🚕 Dispatching your scheduled ride now!'); } catch (err) { this.app.toast(err.message, 'error'); } }));
    this.container.querySelectorAll('[data-cancel-sched]').forEach(btn => btn.addEventListener('click', async () => { try { await API.rideAction(btn.dataset.cancelSched, 'cancel', { cancelledBy: 'rider', reason: 'Cancelled scheduled ride' }); this.app.toast('Scheduled ride cancelled.'); } catch (err) { this.app.toast(err.message, 'error'); } }));
  }

  renderBookingForm() {
    const user = this.app.getCurrentUser();
    const estimates = this.estimateData?.estimates || [];
    const nearbyCounts = this.estimateData?.nearbyCounts || {};
    const selectedEst = estimates.find(e => e.id === this.selectedVehicle) || estimates[2] || null;
    const scheduled = this.getScheduledRides();
    const activePromos = (this.app.state.promos || []).filter(p => p.active);

    const savedChips = (user?.savedPlaces || []).map(sp => `<button class="chip-btn" data-quick-drop="${sp.nodeId}"><span>${sp.icon}</span> ${sp.label}</button>`).join('');
    const vehicleCards = estimates.map(v => {
      const nb = nearbyCounts[v.id] || { count: 1, pickupEtaMin: 3 };
      return `
        <div class="vehicle-card ${v.id === this.selectedVehicle ? 'selected' : ''}" data-veh="${v.id}">
          <div class="veh-left">
            <div class="veh-icon">${v.icon}</div>
            <div>
              <div class="veh-name">${v.name} <span class="veh-badge">${v.badge}</span></div>
              <div class="veh-meta">${nb.pickupEtaMin} min away • ${v.seats} seat${v.seats > 1 ? 's' : ''} • ${v.durationMin} min trip</div>
            </div>
          </div>
          <div class="veh-price">
            <div class="veh-fare">${v.discount > 0 ? `<span class="veh-strike">₹${v.preDiscountTotal}</span>` : ''}₹${v.finalFare}</div>
            ${v.surgeMultiplier > 1 ? `<div class="veh-surge">⚡ ${v.surgeMultiplier}x</div>` : `<div class="veh-meta">${nb.count} nearby</div>`}
          </div>
        </div>
      `;
    }).join('');

    const promoChips = activePromos.slice(0, 4).map(p => `<button class="quick-reply-chip" data-apply-promo="${p.code}">🏷️ ${p.code}</button>`).join('');
    const fareBreakdownHtml = selectedEst && this.showFareBreakdown ? `
      <div class="card" style="background: var(--surface); margin-top: 8px; padding: 10px 12px;">
        <div class="kv-row muted"><span>Base Fare (${selectedEst.name})</span><span>₹${selectedEst.baseFare}</span></div>
        <div class="kv-row muted"><span>Distance (${selectedEst.distanceKm} km)</span><span>₹${selectedEst.distanceFare}</span></div>
        <div class="kv-row muted"><span>Ride Time (~${selectedEst.durationMin} min)</span><span>₹${selectedEst.timeFare}</span></div>
        ${selectedEst.stopFee ? `<div class="kv-row muted"><span>Multi-Stop Fee</span><span>₹${selectedEst.stopFee}</span></div>` : ''}
        ${selectedEst.surgeAmount ? `<div class="kv-row" style="color: var(--amber)"><span>Surge (${selectedEst.surgeMultiplier}x)</span><span>+₹${selectedEst.surgeAmount}</span></div>` : ''}
        <div class="kv-row muted"><span>Taxes &amp; Platform Fee (5%)</span><span>₹${selectedEst.taxes}</span></div>
        ${selectedEst.discount ? `<div class="kv-row" style="color: var(--emerald)"><span>Promo (${selectedEst.appliedPromo})</span><span>-₹${selectedEst.discount}</span></div>` : ''}
        <div class="kv-row total"><span>Estimated Total</span><span>₹${selectedEst.finalFare}</span></div>
      </div>
    ` : '';

    const scheduledHtml = scheduled.length ? `
      <div class="card">
        <div class="card-title"><span>📅 Scheduled Rides (${scheduled.length})</span></div>
        ${scheduled.map(s => `
          <div style="padding:8px 0; border-bottom:1px solid var(--border);">
            <div style="font-size:13px; font-weight:700;">${this.escape(s.pickup.name)} → ${this.escape(s.dropoff.name)}</div>
            <div style="font-size:11.5px; color:var(--text-muted); margin:3px 0;">${new Date(s.scheduledFor).toLocaleString()} • ${s.vehicleType.toUpperCase()} • ₹${s.finalFare}</div>
            <div class="inline-row" style="margin-top:6px;">
              <button class="btn btn-emerald btn-sm" data-start-sched="${s.id}">Dispatch Now</button>
              <button class="btn btn-outline btn-sm" data-cancel-sched="${s.id}">Cancel</button>
            </div>
          </div>
        `).join('')}
      </div>
    ` : '';

    this.container.innerHTML = `
      ${renderCabInsideStrip(this)}
      <div class="section-heading">Where to in Dehradun?</div>
      <div class="section-sub">Search landmarks, hospitals, colleges or click on the map to pin pickup &amp; drop.</div>

      <div class="card">
        <div class="route-inputs">
          <div class="loc-row">
            <span class="loc-pin pickup"></span>
            <div class="loc-input-wrap">
              <div class="loc-label">Pickup Location</div>
              <input class="loc-input" id="inpPickup" placeholder="Enter pickup landmark..." value="${this.escape(this.pickup?.name || '')}" autocomplete="off" />
              <div class="autocomplete-list hidden" id="acPickup"></div>
            </div>
            <div class="loc-actions">
              <button class="mini-icon-btn" id="btnUseGps" title="Use Current GPS Location">🎯</button>
              <button class="mini-icon-btn ${this.app.mapRenderer.pickMode === 'pickup' ? 'active' : ''}" id="btnPickPickup" title="Pin Pickup on Map">📍</button>
            </div>
          </div>

          ${this.showStopField ? `
            <div class="loc-row">
              <span class="loc-pin stop"></span>
              <div class="loc-input-wrap">
                <div class="loc-label">Intermediate Stop (+₹20)</div>
                <input class="loc-input" id="inpStop" placeholder="Add a stop along the way..." value="${this.escape(this.stop?.name || '')}" autocomplete="off" />
                <div class="autocomplete-list hidden" id="acStop"></div>
              </div>
              <div class="loc-actions">
                <button class="mini-icon-btn ${this.app.mapRenderer.pickMode === 'stop' ? 'active' : ''}" id="btnPickStop" title="Pin Stop">📍</button>
                <button class="mini-icon-btn" id="btnRemoveStop" title="Remove Stop">✕</button>
              </div>
            </div>
          ` : ''}

          <div class="loc-row">
            <span class="loc-pin dropoff"></span>
            <div class="loc-input-wrap">
              <div class="loc-label">Dropoff Destination</div>
              <input class="loc-input" id="inpDropoff" placeholder="Where are you going?" value="${this.escape(this.dropoff?.name || '')}" autocomplete="off" />
              <div class="autocomplete-list hidden" id="acDropoff"></div>
            </div>
            <div class="loc-actions">
              <button class="mini-icon-btn" id="btnSwapLocs" title="Swap">⇅</button>
              <button class="mini-icon-btn ${this.app.mapRenderer.pickMode === 'dropoff' ? 'active' : ''}" id="btnPickDrop" title="Pin Dropoff">📍</button>
            </div>
          </div>
        </div>

        <div class="quick-chips">
          ${savedChips}
          ${!this.showStopField ? `<button class="chip-btn" id="btnAddStop">➕ Add Stop</button>` : ''}
          <button class="chip-btn" id="btnGoExploreDoon" style="border-color:var(--emerald); color:var(--emerald);">🏔️ Explore Doon</button>
        </div>
      </div>

      ${this.estimateData ? `
        <div class="card">
          <div class="card-title">
            <span>Choose a Ride</span>
            <span style="color: var(--emerald); font-size: 12px;">${this.estimateData.route.distanceKm} km • ~${selectedEst?.durationMin || 10} min</span>
          </div>
          <div class="vehicle-list">${vehicleCards}</div>
          <div style="margin-top:8px; display:flex; justify-content:space-between; align-items:center;">
            <button class="btn btn-outline btn-sm" id="btnToggleFare">${this.showFareBreakdown ? '▲ Hide Fare Breakdown' : '▼ View Fare Breakdown'}</button>
            ${selectedEst?.surgeMultiplier > 1 ? `<span style="font-size:11.5px; color:var(--amber); font-weight:700;">⚡ High demand (${selectedEst.surgeMultiplier}x)</span>` : ''}
          </div>
          ${fareBreakdownHtml}
        </div>

        <div class="card">
          <div class="card-title"><span>Promo &amp; Payment</span></div>
          <div class="inline-row" style="margin-bottom: 6px;">
            <input class="input" id="inpPromo" placeholder="Promo code (e.g. FIRST50)" value="${this.escape(this.promoCode)}" style="text-transform:uppercase;" />
            <button class="btn btn-outline btn-sm" id="btnApplyPromo">Apply</button>
            ${this.promoCode ? `<button class="btn btn-outline btn-sm" id="btnClearPromo">✕</button>` : ''}
          </div>
          <div class="quick-replies" style="padding:0 0 10px 0;">${promoChips}</div>

          <div class="pay-grid" style="margin-bottom: 10px;">
            ${[{ id: 'wallet', label: '💳 Wallet' }, { id: 'cash', label: '💵 Cash' }, { id: 'upi', label: '📱 UPI' }, { id: 'card', label: '💠 Card' }].map(pm => `
              <button class="pay-opt ${this.paymentMethod === pm.id ? 'active' : ''}" data-pay="${pm.id}">${pm.label}</button>
            `).join('')}
          </div>

          <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom: 10px; font-size:12.5px;">
            <label style="display:flex; align-items:center; gap:6px; cursor:pointer;">
              <input type="checkbox" id="chkSchedule" ${this.scheduleEnabled ? 'checked' : ''} />
              <span>📅 Schedule for later</span>
            </label>
            ${this.paymentMethod === 'wallet' ? `<span style="color:var(--text-muted)">Balance: <strong style="color:var(--emerald)">₹${user?.walletBalance ?? 0}</strong></span>` : ''}
          </div>

          ${this.scheduleEnabled ? `<div style="margin-bottom:10px;"><input type="datetime-local" class="input" id="inpScheduleTime" value="${this.scheduledFor || this.getDefaultScheduleTime()}" /></div>` : ''}

          <button class="btn btn-primary btn-block" id="btnBookRide" style="padding: 13px; font-size: 15px;">
            ${this.scheduleEnabled ? `📅 Schedule ${selectedEst?.name || 'Ride'} • ₹${selectedEst?.finalFare || 0}` : `🚕 Book ${selectedEst?.name || 'Ride'} • ₹${selectedEst?.finalFare || 0}`}
          </button>
        </div>
      ` : `<div class="card" style="text-align:center; padding: 24px 14px; color: var(--text-muted);">Select both Pickup and Dropoff to see live routes and fares.</div>`}

      ${scheduledHtml}
    `;

    this.bindBookingEvents();
    bindRiderInsideEvents(this);
  }

  getDefaultScheduleTime() {
    const d = new Date(Date.now() + 15 * 60000);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  }

  bindBookingEvents() {
    this.setupAutocomplete('inpPickup', 'acPickup', 'pickup');
    this.setupAutocomplete('inpDropoff', 'acDropoff', 'dropoff');
    if (this.showStopField) this.setupAutocomplete('inpStop', 'acStop', 'stop');

    this.container.querySelector('#btnUseGps')?.addEventListener('click', () => {
      const landmarks = this.app.state.map.landmarks;
      const setLockedNode = (node, labelSuffix = '') => {
        if (!node) return;
        this.pickup = { nodeId: node.id, x: node.x, y: node.y, name: node.name, area: node.area };
        this.app.toast(`🎯 GPS Locked: ${node.name}${labelSuffix}`);
        this.refreshEstimate();
      };
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const snap = this.app.mapRenderer.snapLatLngToNearestNode(pos.coords.latitude, pos.coords.longitude);
            setLockedNode(snap || landmarks[0], ` (${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)})`);
          },
          () => setLockedNode(landmarks.find(n => n.id === 'n_station') || landmarks[0]),
          { timeout: 3000 }
        );
      } else {
        setLockedNode(landmarks.find(n => n.id === 'n_station') || landmarks[0]);
      }
    });
    this.container.querySelector('#btnPickPickup')?.addEventListener('click', () => { this.app.setMapPickMode(this.app.mapRenderer.pickMode === 'pickup' ? null : 'pickup'); this.render(); });
    this.container.querySelector('#btnPickDrop')?.addEventListener('click', () => { this.app.setMapPickMode(this.app.mapRenderer.pickMode === 'dropoff' ? null : 'dropoff'); this.render(); });
    this.container.querySelector('#btnPickStop')?.addEventListener('click', () => { this.app.setMapPickMode(this.app.mapRenderer.pickMode === 'stop' ? null : 'stop'); this.render(); });
    this.container.querySelector('#btnAddStop')?.addEventListener('click', () => { this.showStopField = true; this.render(); });
    this.container.querySelector('#btnRemoveStop')?.addEventListener('click', () => { this.showStopField = false; this.stop = null; this.refreshEstimate(); });
    this.container.querySelector('#btnSwapLocs')?.addEventListener('click', () => { const tmp = this.pickup; this.pickup = this.dropoff; this.dropoff = tmp; this.refreshEstimate(); });
    this.container.querySelector('#btnGoExploreDoon')?.addEventListener('click', () => this.app.setMode('explore'));
    this.container.querySelectorAll('[data-quick-drop]').forEach(btn => btn.addEventListener('click', () => {
      const node = this.app.state.map.nodes[btn.dataset.quickDrop]; if (!node) return;
      this.dropoff = { nodeId: node.id, x: node.x, y: node.y, name: node.name, area: node.area }; this.refreshEstimate();
    }));
    this.container.querySelectorAll('[data-veh]').forEach(card => card.addEventListener('click', () => { this.selectedVehicle = card.dataset.veh; this.render(); }));
    this.container.querySelector('#btnToggleFare')?.addEventListener('click', () => { this.showFareBreakdown = !this.showFareBreakdown; this.render(); });
    this.container.querySelector('#btnApplyPromo')?.addEventListener('click', () => { this.promoCode = this.container.querySelector('#inpPromo').value.trim().toUpperCase(); this.refreshEstimate(); });
    this.container.querySelector('#btnClearPromo')?.addEventListener('click', () => { this.promoCode = ''; this.refreshEstimate(); });
    this.container.querySelectorAll('[data-apply-promo]').forEach(chip => chip.addEventListener('click', () => { this.promoCode = chip.dataset.applyPromo; this.app.toast(`🏷️ Applied promo ${this.promoCode}`); this.refreshEstimate(); }));
    this.container.querySelectorAll('[data-pay]').forEach(opt => opt.addEventListener('click', () => { this.paymentMethod = opt.dataset.pay; this.render(); }));
    this.container.querySelector('#chkSchedule')?.addEventListener('change', (e) => { this.scheduleEnabled = e.target.checked; if (this.scheduleEnabled && !this.scheduledFor) this.scheduledFor = this.getDefaultScheduleTime(); this.render(); });
    this.container.querySelector('#inpScheduleTime')?.addEventListener('change', (e) => { this.scheduledFor = e.target.value; });
    this.container.querySelector('#btnBookRide')?.addEventListener('click', () => this.bookRide());
    this.container.querySelectorAll('[data-start-sched]').forEach(btn => btn.addEventListener('click', async () => { try { await API.rideAction(btn.dataset.startSched, 'start-scheduled'); this.app.toast('🚕 Dispatching your scheduled ride now!'); } catch (err) { this.app.toast(err.message, 'error'); } }));
    this.container.querySelectorAll('[data-cancel-sched]').forEach(btn => btn.addEventListener('click', async () => { try { await API.rideAction(btn.dataset.cancelSched, 'cancel', { cancelledBy: 'rider', reason: 'Cancelled scheduled ride' }); this.app.toast('Scheduled ride cancelled.'); } catch (err) { this.app.toast(err.message, 'error'); } }));
  }

  setupAutocomplete(inputId, listId, field) {
    const inp = this.container.querySelector(`#${inputId}`), list = this.container.querySelector(`#${listId}`);
    if (!inp || !list) return;
    const renderList = (query) => {
      const q = (query || '').trim().toLowerCase();
      const landmarks = (this.app.state.map?.landmarks || []).map(n => ({ nodeId: n.id, name: n.name, area: n.area, tag: n.category }));
      const directory = (this.app.state.places || []).map(p => ({ nodeId: p.nodeId, name: p.name, area: `${p.area} (${p.distanceFromDdnKm} km)`, tag: p.badge }));
      const seenNames = new Set(), combined = [];
      for (const item of [...directory, ...landmarks]) {
        const key = item.name.toLowerCase();
        if (!seenNames.has(key)) { seenNames.add(key); combined.push(item); }
      }
      const matches = combined.filter(n => !q || n.name.toLowerCase().includes(q) || n.area.toLowerCase().includes(q) || n.tag.toLowerCase().includes(q)).slice(0, 10);
      if (!matches.length) { list.classList.add('hidden'); return; }
      list.innerHTML = matches.map((n, idx) => `<div class="ac-item" data-ac-idx="${idx}"><div><strong>${this.escape(n.name)}</strong><small>${this.escape(n.area)}</small></div><span style="font-size:10.5px; color:var(--text-dim)">${this.escape(n.tag)}</span></div>`).join('');
      list.classList.remove('hidden');
      list.querySelectorAll('.ac-item').forEach(item => {
        item.addEventListener('mousedown', (e) => {
          e.preventDefault();
          const chosen = matches[Number(item.dataset.acIdx)], n = chosen && this.app.state.map.nodes[chosen.nodeId];
          if (!n) return;
          const loc = { nodeId: n.id, x: n.x, y: n.y, name: chosen.name, area: chosen.area };
          if (field === 'pickup') this.pickup = loc; else if (field === 'stop') this.stop = loc; else this.dropoff = loc;
          list.classList.add('hidden'); this.refreshEstimate();
        });
      });
    };
    inp.addEventListener('focus', () => renderList(''));
    inp.addEventListener('input', () => renderList(inp.value));
    inp.addEventListener('blur', () => setTimeout(() => list.classList.add('hidden'), 150));
  }

  async bookRide() {
    const user = this.app.getCurrentUser(); if (!user) return;
    try {
      const { ride } = await API.createRide({
        riderId: user.id, pickup: this.pickup, stop: this.showStopField ? this.stop : null, dropoff: this.dropoff,
        vehicleType: this.selectedVehicle, paymentMethod: this.paymentMethod, promoCode: this.promoCode || undefined,
        scheduledFor: this.scheduleEnabled && this.scheduledFor ? new Date(this.scheduledFor).toISOString() : undefined
      });
      playChime('info');
      if (ride.status === 'scheduled') { this.app.toast(`📅 Ride scheduled!`); this.scheduleEnabled = false; }
      else this.app.toast('🔍 Searching for nearby drivers...');
      this.app.upsertRide(ride); this.syncMapOverlay(); this.render();
    } catch (err) { this.app.toast(err.message, 'error'); }
  }

  renderActiveRide(ride) {
    const statusLabels = { searching: 'Searching Nearby Cabs...', accepted: `Captain En Route (${ride.pickupEtaMin ?? 2} min)`, arrived: 'Captain Arrived at Pickup!', in_progress: `On Trip • ${ride.etaMin ?? 1} min left (${ride.remainingKm ?? 0} km)` };
    const pct = Math.round((ride.progress || 0) * 100), drv = ride.driverSnapshot;
    const chatHtml = `
      <div class="chat-box">
        <div style="padding:8px 10px; border-bottom:1px solid var(--border); font-size:12px; font-weight:700; display:flex; justify-content:space-between;">
          <span>💬 Live Chat with ${drv ? drv.name.split(' ')[0] : 'Driver'}</span>
          <span style="color:var(--emerald)">● Online</span>
        </div>
        <div class="chat-messages" id="riderChatFeed">
          ${(ride.chat || []).length === 0 ? `<div class="chat-bubble system">Messages with your captain appear here</div>` : ''}
          ${(ride.chat || []).map(m => `<div class="chat-bubble ${m.sender === 'rider' ? 'me' : m.sender === 'system' ? 'system' : 'other'}">${this.escape(m.text)}</div>`).join('')}
        </div>
        <div class="quick-replies">
          ${["I'm at the main gate", "Please wait 2 mins", "Where are you?", "AC please"].map(q => `<button class="quick-reply-chip" data-quick-msg="${this.escape(q)}">${q}</button>`).join('')}
        </div>
        <form class="chat-input-bar" id="riderChatForm">
          <input class="input" id="riderChatInput" placeholder="Message driver..." autocomplete="off" />
          <button class="btn btn-emerald btn-sm" type="submit">Send</button>
        </form>
      </div>
    `;

    this.container.innerHTML = `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <span class="status-pill ${ride.status}" id="riderStatusPill">${statusLabels[ride.status] || ride.status}</span>
          <span style="font-size:12px; color:var(--text-muted); font-family:monospace;">#${ride.id.slice(-6)}</span>
        </div>
        ${ride.status === 'searching' ? `
          <div class="radar-wrap">
            <div class="radar-ring">🚕</div>
            <div style="margin-top:14px; font-weight:700; font-size:15px;">Contacting nearby ${ride.vehicleType.toUpperCase()} captains...</div>
            <div style="font-size:12px; color:var(--text-muted); margin-top:4px; text-align:center;">Switch to <strong>Driver Mode</strong> to accept manually, or wait ~4s for auto-match!</div>
            <div class="inline-row" style="margin-top:14px;">
              <button class="btn btn-primary btn-sm" id="btnForceMatch">⚡ Match Nearest Now</button>
              <button class="btn btn-outline btn-sm" id="btnCancelActive">Cancel</button>
            </div>
          </div>
        ` : ''}
        ${drv ? `
          <div class="driver-info-card">
            <div>
              <div style="font-weight:800; font-size:15px;">${this.escape(drv.name)} <span style="color:#facc15; font-size:13px;">★ ${drv.rating}</span></div>
              <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">${this.escape(drv.vehicleColor)} ${this.escape(drv.vehicleModel)}</div>
              <span class="plate-tag">${this.escape(drv.vehicleNumber)}</span>
            </div>
            <div style="display:flex; flex-direction:column; gap:6px; align-items:flex-end;">
              <button class="btn btn-outline btn-sm" id="btnCallDriver">📞 Call</button>
              <button class="btn btn-outline btn-sm" id="btnShareTrip">🔗 Share</button>
            </div>
          </div>
        ` : ''}
        ${['accepted', 'arrived'].includes(ride.status) ? `
          <div class="otp-box">
            <div><div style="font-size:11px; font-weight:700; text-transform:uppercase; color:var(--text-muted);">Start Ride OTP</div><div style="font-size:11.5px; color:var(--text-muted);">Share with captain upon boarding</div></div>
            <div class="otp-digits">${ride.otp}</div>
          </div>
          ${ride.status === 'arrived' ? `<button class="btn btn-emerald btn-block" id="btnShareOtpStart" style="margin-bottom:8px;">✅ Share OTP (${ride.otp}) &amp; Start Trip</button>` : ''}
        ` : ''}
        ${ride.status === 'in_progress' ? `
          <div style="margin: 10px 0;">
            <div style="display:flex; justify-content:space-between; font-size:12px; font-weight:700;"><span>Trip Progress</span><span style="color:var(--emerald)" id="riderProgressText">${pct}% • ${ride.remainingKm} km left</span></div>
            <div class="progress-bar-track"><div class="progress-bar-fill" id="riderProgressFill" style="width:${pct}%"></div></div>
          </div>
        ` : ''}
        <div style="padding:10px; background:var(--surface); border-radius:10px; border:1px solid var(--border); font-size:12.5px; margin-top:8px;">
          <div style="display:flex; gap:8px; align-items:center; margin-bottom:6px;"><span class="loc-pin pickup"></span><strong>${this.escape(ride.pickup.name)}</strong></div>
          ${ride.stop ? `<div style="display:flex; gap:8px; align-items:center; margin-bottom:6px;"><span class="loc-pin stop"></span><span>Stop: ${this.escape(ride.stop.name)}</span></div>` : ''}
          <div style="display:flex; gap:8px; align-items:center;"><span class="loc-pin dropoff"></span><strong>${this.escape(ride.dropoff.name)}</strong></div>
          <div style="display:flex; justify-content:space-between; margin-top:8px; padding-top:8px; border-top:1px solid var(--border); color:var(--text-muted);">
            <span>${ride.distanceKm} km • ${ride.paymentMethod.toUpperCase()}</span><strong style="color:var(--text); font-size:14px;">₹${ride.finalFare}</strong>
          </div>
        </div>
        ${ride.status !== 'searching' ? `<div class="inline-row" style="margin-top:10px;"><button class="btn btn-danger btn-sm" id="btnTriggerSos" style="flex:1;">🆘 SOS Emergency</button>${ride.status !== 'in_progress' ? `<button class="btn btn-outline btn-sm" id="btnCancelActive" style="flex:1;">✕ Cancel Ride</button>` : ''}</div>` : ''}
      </div>
      ${drv ? chatHtml : ''}
    `;

    const feed = this.container.querySelector('#riderChatFeed'); if (feed) feed.scrollTop = feed.scrollHeight;
    this.container.querySelector('#btnForceMatch')?.addEventListener('click', async () => { try { await API.rideAction(ride.id, 'accept', {}); } catch (err) { this.app.toast(err.message, 'error'); } });
    this.container.querySelector('#btnShareOtpStart')?.addEventListener('click', async () => { try { await API.rideAction(ride.id, 'verify-otp', { otp: ride.otp }); playChime('success'); this.app.toast('🚀 Trip started!'); } catch (err) { this.app.toast(err.message, 'error'); } });
    this.container.querySelector('#btnCallDriver')?.addEventListener('click', () => this.app.toast(`📞 Calling ${drv.name} (${drv.phone})... Connected`));
    this.container.querySelector('#btnShareTrip')?.addEventListener('click', () => {
      const link = `${location.origin}/?track=${ride.id}`; navigator.clipboard?.writeText(link).catch(() => {});
      this.app.openModal('Share Live Trip Status', `<div class="card" style="font-size:13px;"><div><strong>Captain:</strong> ${this.escape(drv.name)} (${this.escape(drv.vehicleNumber)})</div><div><strong>Route:</strong> ${this.escape(ride.pickup.name)} → ${this.escape(ride.dropoff.name)}</div></div><input class="input" readonly value="${link}" style="margin-bottom:10px;" /><button class="btn btn-primary btn-block" id="btnCopyShareDone">Done</button>`);
      document.getElementById('btnCopyShareDone')?.addEventListener('click', () => this.app.closeModal());
    });
    this.container.querySelector('#btnTriggerSos')?.addEventListener('click', () => this.openSosModal(ride));
    this.container.querySelector('#btnCancelActive')?.addEventListener('click', () => this.openCancelModal(ride));
    this.container.querySelector('#riderChatForm')?.addEventListener('submit', async (e) => {
      e.preventDefault(); const inp = this.container.querySelector('#riderChatInput'), text = inp.value.trim(); if (!text) return; inp.value = '';
      try { await API.rideAction(ride.id, 'chat', { sender: 'rider', text }); } catch (err) { this.app.toast(err.message, 'error'); }
    });
    this.container.querySelectorAll('[data-quick-msg]').forEach(btn => btn.addEventListener('click', async () => { try { await API.rideAction(ride.id, 'chat', { sender: 'rider', text: btn.dataset.quickMsg }); } catch (err) { this.app.toast(err.message, 'error'); } }));
  }

  openCancelModal(ride) {
    const reasons = ['Driver is taking too long', 'Changed my plans', 'Booked wrong pickup/dropoff', 'Driver asked to cancel', 'Found another ride'];
    let chosen = reasons[0];
    this.app.openModal('Cancel Ride', `
      <div style="display:flex; flex-direction:column; gap:8px; margin-bottom:14px;">
        ${reasons.map((r, i) => `<label style="display:flex; gap:8px; align-items:center; padding:9px 11px; border:1px solid var(--border); border-radius:10px; cursor:pointer; font-size:13px;"><input type="radio" name="cancelReason" value="${this.escape(r)}" ${i === 0 ? 'checked' : ''} /><span>${r}</span></label>`).join('')}
      </div>
      <div class="inline-row"><button class="btn btn-outline" id="btnKeepRide" style="flex:1;">Keep Ride</button><button class="btn btn-danger" id="btnConfirmCancel" style="flex:1;">Confirm Cancel</button></div>
    `);
    document.querySelectorAll('input[name="cancelReason"]').forEach(r => r.addEventListener('change', () => { chosen = r.value; }));
    document.getElementById('btnKeepRide')?.addEventListener('click', () => this.app.closeModal());
    document.getElementById('btnConfirmCancel')?.addEventListener('click', async () => {
      try { await API.rideAction(ride.id, 'cancel', { cancelledBy: 'rider', reason: chosen }); this.app.closeModal(); this.app.toast('Ride cancelled.'); } catch (err) { this.app.toast(err.message, 'error'); }
    });
  }

  openSosModal(ride) {
    const user = this.app.getCurrentUser(), ec = user?.emergencyContact || { name: 'Emergency Services', phone: '112' };
    this.app.openModal('🆘 Emergency Safety Toolkit', `
      <div class="card" style="border-color: var(--coral); background: var(--coral-soft);">
        <div style="font-weight:800; color:var(--coral); margin-bottom:4px;">Instant Safety Alert</div>
        <div style="font-size:12.5px;">Alerts Admin Dispatch with vehicle <strong>${this.escape(ride.driverSnapshot?.vehicleNumber || 'N/A')}</strong> and notifies <strong>${this.escape(ec.name)} (${this.escape(ec.phone)})</strong>.</div>
      </div>
      <input class="input" id="sosNote" placeholder="Optional note..." style="margin-bottom:12px;" />
      <div class="inline-row"><button class="btn btn-outline" id="btnCloseSos" style="flex:1;">I'm Safe</button><button class="btn btn-danger" id="btnSendSos" style="flex:1;">🚨 Trigger SOS Alert</button></div>
    `);
    document.getElementById('btnCloseSos')?.addEventListener('click', () => this.app.closeModal());
    document.getElementById('btnSendSos')?.addEventListener('click', async () => {
      try { await API.rideAction(ride.id, 'sos', { note: document.getElementById('sosNote').value.trim() }); playChime('alert'); this.app.closeModal(); this.app.toast('🚨 SOS Alert sent!', 'error'); } catch (err) { this.app.toast(err.message, 'error'); }
    });
  }

  updateProgressDom(ride) {
    const pct = Math.round((ride.progress || 0) * 100);
    const pill = this.container.querySelector('#riderStatusPill'), txt = this.container.querySelector('#riderProgressText'), fill = this.container.querySelector('#riderProgressFill');
    if (pill) pill.textContent = `On Trip • ${ride.etaMin ?? 1} min left (${ride.remainingKm ?? 0} km)`;
    if (txt) txt.textContent = `${pct}% • ${ride.remainingKm ?? 0} km left`;
    if (fill) fill.style.width = `${pct}%`;
  }

  openRatingModal(ride) {
    let rating = 5, tip = 0, reviewText = '';
    const selectedTags = new Set(['On Time']), tags = ['Clean Car', 'Polite', 'Safe Driving', 'On Time', 'Great Route', 'Cool AC'];
    const draw = () => {
      this.app.openModal('🎉 Ride Completed — Rate Your Captain', `
        <div style="text-align:center; margin-bottom:12px;">
          <div style="font-size:26px; font-weight:900; color:var(--emerald);">₹${ride.finalFare}</div>
          <div style="font-size:12.5px; color:var(--text-muted);">Paid via ${ride.paymentMethod.toUpperCase()} • ${ride.distanceKm} km</div>
          <div class="star-row">${[1, 2, 3, 4, 5].map(n => `<button class="star-btn ${n <= rating ? 'active' : ''}" data-star="${n}">★</button>`).join('')}</div>
        </div>
        <div class="tag-cloud" style="justify-content:center;">${tags.map(t => `<button class="tag-chip ${selectedTags.has(t) ? 'selected' : ''}" data-tag="${t}">${t}</button>`).join('')}</div>
        <div style="margin: 12px 0;">
          <div style="font-size:12px; font-weight:700; color:var(--text-muted); margin-bottom:6px;">Add a Tip (100% goes to Captain)</div>
          <div class="inline-row">${[0, 10, 20, 50].map(amt => `<button class="btn ${tip === amt ? 'btn-primary' : 'btn-outline'} btn-sm" data-tip="${amt}" style="flex:1;">${amt === 0 ? 'No Tip' : `₹${amt}`}</button>`).join('')}</div>
        </div>
        <input class="input" id="inpReview" value="${this.escape(reviewText)}" placeholder="Write a quick compliment (optional)..." style="margin-bottom:12px;" />
        <div class="inline-row"><button class="btn btn-outline" id="btnViewReceiptNow" style="flex:1;">🧾 Receipt</button><button class="btn btn-emerald" id="btnSubmitRating" style="flex:1.4;">Submit Rating</button></div>
      `);
      document.getElementById('inpReview')?.addEventListener('input', (e) => { reviewText = e.target.value; });
      document.querySelectorAll('[data-star]').forEach(b => b.addEventListener('click', () => { rating = Number(b.dataset.star); draw(); }));
      document.querySelectorAll('[data-tag]').forEach(b => b.addEventListener('click', () => { const t = b.dataset.tag; if (selectedTags.has(t)) selectedTags.delete(t); else selectedTags.add(t); draw(); }));
      document.querySelectorAll('[data-tip]').forEach(b => b.addEventListener('click', () => { tip = Number(b.dataset.tip); draw(); }));
      document.getElementById('btnViewReceiptNow')?.addEventListener('click', () => this.app.openReceiptModal(ride));
      document.getElementById('btnSubmitRating')?.addEventListener('click', async () => {
        try { await API.rideAction(ride.id, 'rate', { rating, tip, review: reviewText.trim(), tags: Array.from(selectedTags) }); this.app.closeModal(); this.app.toast(`⭐ Thanks for rating ${rating}/5!`); } catch (err) { this.app.toast(err.message, 'error'); }
      });
    };
    draw();
  }

  escape(s) { return escapeHtml(s); }
}
