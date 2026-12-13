import { API } from '../../core/apiClient.js?v=35';
import { playChime } from '../../core/sound.js?v=4';
import { escapeHtml } from '../../core/utils.js?v=4';
import {
  renderDriverTabsStrip,
  renderDrvEarningsPage,
  renderDrvKycPage,
  renderDrvDemandPage,
  renderDrvTripsHistoryPage,
  renderDrvCngChecklistPage,
  renderDrvRegisterPage,
  bindDriverInsideEvents
} from './driverInsidePages.js?v=31';

export class DriverController {
  constructor(app) {
    this.app = app;
    this.container = document.getElementById('driverView');
    this.subPage = 'dispatch';
    this.selectedDriverId = 'drv_vikram';
    this.declinedRideIds = new Set();
    this.lastAlertedRideId = null;
  }

  getCurrentDriver() {
    const drivers = this.app.state.drivers || [];
    return drivers.find(d => d.id === this.selectedDriverId) || drivers.find(d => !d.isBot) || drivers[0] || null;
  }

  getIncomingRequests() {
    const drv = this.getCurrentDriver();
    if (!drv || !drv.online || drv.status !== 'idle') return [];
    return (this.app.state.rides || []).filter(r => r.status === 'searching' && !this.declinedRideIds.has(r.id) && (drv.acceptAllCategories || r.vehicleType === drv.vehicleType));
  }

  getActiveRide() {
    const drv = this.getCurrentDriver();
    if (!drv) return null;
    return (this.app.state.rides || []).find(r => r.driverId === drv.id && ['accepted', 'arrived', 'in_progress'].includes(r.status)) || null;
  }

  updateBadge() {
    const badge = document.getElementById('driverReqBadge'); if (!badge) return;
    const count = this.getIncomingRequests().length;
    badge.textContent = count; badge.classList.toggle('hidden', count === 0);
  }

  onRideUpdated(ride) {
    this.updateBadge();
    const drv = this.getCurrentDriver();
    if (ride.status === 'searching' && drv?.online && drv.status === 'idle' && this.lastAlertedRideId !== ride.id) {
      if (drv.acceptAllCategories || ride.vehicleType === drv.vehicleType) {
        this.lastAlertedRideId = ride.id;
        if (this.app.mode === 'driver') { playChime('request'); this.app.toast(`🔔 New Ride Request: ${ride.pickup.name} → ${ride.dropoff.name} (₹${ride.finalFare})`); }
      }
    }
    this.syncMapOverlay();
    if (this.app.mode === 'driver') this.render();
  }

  syncMapOverlay() {
    if (this.app.mode !== 'driver') return;
    const drv = this.getCurrentDriver(), active = this.getActiveRide();
    if (active) {
      this.app.mapRenderer.setRouteOverlay({ pickup: active.pickup, stop: active.stop, dropoff: active.dropoff, routePoints: active.routePoints, approachPoints: active.status === 'accepted' ? active.approachPoints : [], highlightDriverId: drv?.id });
    } else {
      const reqs = this.getIncomingRequests();
      if (reqs.length) {
        const r = reqs[0];
        this.app.mapRenderer.setRouteOverlay({ pickup: r.pickup, stop: r.stop, dropoff: r.dropoff, routePoints: r.routePoints, approachPoints: [], highlightDriverId: drv?.id });
      } else {
        this.app.mapRenderer.setRouteOverlay({ pickup: null, stop: null, dropoff: null, routePoints: [], approachPoints: [], highlightDriverId: drv?.id });
      }
    }
  }

  render() {
    if (!this.container) return;
    this.updateBadge();
    const drv = this.getCurrentDriver();
    if (!drv) { this.container.innerHTML = `<div class="card">No driver profiles found.</div>`; return; }
    const activeRide = this.getActiveRide(), incoming = this.getIncomingRequests();
    const completedTrips = (this.app.state.rides || []).filter(r => r.driverId === drv.id && r.status === 'completed');
    const vehicleTypes = this.app.state.vehicleTypes || [], humanDrivers = (this.app.state.drivers || []).filter(d => !d.isBot);

    if (!activeRide && this.subPage === 'drv_earnings') {
      this.container.innerHTML = renderDrvEarningsPage(this, drv, completedTrips);
      bindDriverInsideEvents(this, drv);
      return;
    }
    if (!activeRide && this.subPage === 'drv_kyc') {
      this.container.innerHTML = renderDrvKycPage(this, drv);
      bindDriverInsideEvents(this, drv);
      return;
    }
    if (!activeRide && this.subPage === 'drv_demand') {
      this.container.innerHTML = renderDrvDemandPage(this);
      bindDriverInsideEvents(this, drv);
      return;
    }
    if (!activeRide && this.subPage === 'drv_trips_history') {
      this.container.innerHTML = renderDrvTripsHistoryPage(this, drv, completedTrips);
      bindDriverInsideEvents(this, drv);
      return;
    }
    if (!activeRide && this.subPage === 'drv_cng_checklist') {
      this.container.innerHTML = renderDrvCngChecklistPage(this, drv);
      bindDriverInsideEvents(this, drv);
      return;
    }
    if (!activeRide && this.subPage === 'drv_register') {
      this.container.innerHTML = renderDrvRegisterPage(this);
      bindDriverInsideEvents(this, drv);
      return;
    }

    const activeRideHtml = activeRide ? this.buildActiveRideHtml(activeRide, drv) : '';
    const incomingHtml = !activeRide && incoming.length ? incoming.map(r => `
      <div class="incoming-req-card">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <span class="status-pill searching">🔔 Incoming ${r.vehicleType.toUpperCase()}</span>
          <strong style="font-size:18px; color:var(--emerald);">₹${Math.round(r.finalFare * 0.8)} payout</strong>
        </div>
        <div style="font-size:13px; margin-bottom:8px;">
          <div><span class="dot green"></span> <strong>${this.escape(r.pickup.name)}</strong></div>
          ${r.stop ? `<div style="margin:3px 0;"><span class="dot amber"></span> Stop: ${this.escape(r.stop.name)}</div>` : ''}
          <div style="margin-top:3px;"><span class="dot coral"></span> <strong>${this.escape(r.dropoff.name)}</strong></div>
        </div>
        <div style="font-size:12px; color:var(--text-muted); margin-bottom:10px;">Rider: <strong>${this.escape(r.riderName)}</strong> • ${r.distanceKm} km • Fare ₹${r.finalFare}</div>
        <div class="inline-row"><button class="btn btn-outline btn-sm" data-decline-ride="${r.id}" style="flex:1;">Decline</button><button class="btn btn-primary btn-sm" data-accept-ride="${r.id}" style="flex:1.6;">✅ Accept Ride</button></div>
      </div>
    `).join('') : '';

    this.container.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
        <div><div class="section-heading">Captain Console</div><div class="section-sub" style="margin-bottom:0;">Accept rides, verify OTP &amp; track payouts.</div></div>
        <button class="btn btn-outline btn-sm" id="btnRegisterDriver">+ New Captain</button>
      </div>
      ${renderDriverTabsStrip(this)}
      ${humanDrivers.length > 1 ? `<div style="margin-bottom:10px;"><select class="input" id="selCaptainProfile">${humanDrivers.map(d => `<option value="${d.id}" ${d.id === drv.id ? 'selected' : ''}>${this.escape(d.name)} — ${this.escape(d.vehicleNumber)}</option>`).join('')}</select></div>` : ''}
      <div class="online-switch-card ${drv.online ? '' : 'offline'}">
        <div>
          <div style="font-weight:800; font-size:15px;">${drv.online ? '🟢 You are ONLINE' : '⚫ You are OFFLINE'}</div>
          <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">${this.escape(drv.name)} • ★ ${drv.rating} • ${this.escape(drv.vehicleModel)}</div>
          <span class="plate-tag">${this.escape(drv.vehicleNumber)}</span>
        </div>
        <button class="btn ${drv.online ? 'btn-danger' : 'btn-emerald'} btn-sm" id="btnToggleOnline" ${activeRide ? 'disabled' : ''}>${drv.online ? 'Go Offline' : 'Go Online'}</button>
      </div>
      <div class="stats-grid-3">
        <div class="stat-tile"><div class="stat-val" style="color:var(--emerald)">₹${drv.earningsToday || 0}</div><div class="stat-lbl">Today's Earnings</div></div>
        <div class="stat-tile"><div class="stat-val">${drv.tripsToday || 0}</div><div class="stat-lbl">Trips Today</div></div>
        <div class="stat-tile"><div class="stat-val" style="color:#facc15">★ ${drv.rating}</div><div class="stat-lbl">Captain Rating</div></div>
      </div>
      ${activeRideHtml}
      ${incomingHtml}
      ${!activeRide && !incoming.length ? `<div class="card" style="text-align:center; padding:18px 12px;"><div style="font-size:26px; margin-bottom:6px;">${drv.online ? '📡' : '😴'}</div><div style="font-weight:700; font-size:14px;">${drv.online ? 'Waiting for nearby ride requests...' : 'Go Online to receive ride requests'}</div></div>` : ''}
      <div class="card">
        <div class="card-title"><span>Vehicle &amp; Dispatch Settings</span></div>
        <div style="display:flex; flex-direction:column; gap:9px;">
          <select class="input" id="selDrvCategory" ${activeRide ? 'disabled' : ''}>${vehicleTypes.map(v => `<option value="${v.id}" ${drv.vehicleType === v.id ? 'selected' : ''}>${v.icon} ${v.name}</option>`).join('')}</select>
          <label style="display:flex; align-items:center; gap:8px; font-size:12.5px; cursor:pointer;"><input type="checkbox" id="chkAcceptAll" ${drv.acceptAllCategories ? 'checked' : ''} /><span>Receive requests for <strong>all vehicle categories</strong></span></label>
          <div style="display:flex; justify-content:space-between; font-size:12px; color:var(--text-muted); padding-top:4px; border-top:1px solid var(--border);"><span>Lifetime Earnings</span><strong style="color:var(--text)">₹${(drv.totalEarnings || 0).toLocaleString()} (${drv.totalTrips} trips)</strong></div>
        </div>
      </div>
      <div class="card">
        <div class="card-title"><span>Recent Completed Trips (${completedTrips.length})</span></div>
        ${completedTrips.length === 0 ? `<div style="font-size:12.5px; color:var(--text-muted);">Completed trips appear here.</div>` : completedTrips.slice(0, 5).map(t => `<div style="display:flex; justify-content:space-between; align-items:center; padding:8px 0; border-bottom:1px solid var(--border); font-size:12.5px;"><div><div style="font-weight:700;">${this.escape(t.pickup.name)} → ${this.escape(t.dropoff.name)}</div><div style="color:var(--text-muted); font-size:11px;">${t.distanceKm} km • ${t.paymentMethod.toUpperCase()}</div></div><strong style="color:var(--emerald)">+₹${Math.round(t.finalFare * 0.8) + (t.tip || 0)}</strong></div>`).join('')}
      </div>
    `;
    this.bindEvents(drv, activeRide);
  }

  buildActiveRideHtml(ride) {
    const pct = Math.round((ride.progress || 0) * 100);
    return `
      <div class="card" style="border-color: var(--emerald);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <span class="status-pill ${ride.status}">${ride.status.replace('_', ' ')}</span>
          <strong style="color:var(--emerald);">Est. Payout ₹${Math.round(ride.finalFare * 0.8)}</strong>
        </div>
        <div style="font-size:13.5px; font-weight:700; margin-bottom:4px;">Passenger: ${this.escape(ride.riderName)}</div>
        <div style="font-size:12.5px; color:var(--text-muted); margin-bottom:10px;">
          <div><span class="dot green"></span> Pickup: <strong>${this.escape(ride.pickup.name)}</strong></div>
          <div><span class="dot coral"></span> Drop: <strong>${this.escape(ride.dropoff.name)}</strong></div>
          <div style="margin-top:4px;">Fare: <strong>₹${ride.finalFare}</strong> (${ride.paymentMethod.toUpperCase()}) • ${ride.distanceKm} km</div>
        </div>
        ${ride.status === 'accepted' ? `<button class="btn btn-primary btn-block" id="btnDrvArrive" style="margin-bottom:8px;">📍 Mark Arrived at Pickup</button>` : ''}
        ${['accepted', 'arrived'].includes(ride.status) ? `
          <div style="background:var(--surface); border:1px solid var(--border); border-radius:10px; padding:10px; margin-bottom:8px;">
            <div style="font-size:11.5px; font-weight:700; color:var(--text-muted); margin-bottom:6px;">Enter Rider's 4-Digit Start OTP <span style="color:var(--text-dim)">(Hint: ${ride.otp})</span></div>
            <div class="inline-row"><input class="input" id="inpDrvOtp" maxlength="4" placeholder="4-digit OTP" style="letter-spacing:0.25em; font-weight:800; text-align:center;" /><button class="btn btn-emerald" id="btnDrvVerifyOtp">Start Trip</button></div>
          </div>
        ` : ''}
        ${ride.status === 'in_progress' ? `
          <div style="margin-bottom:10px;">
            <div style="display:flex; justify-content:space-between; font-size:12px; font-weight:700;"><span>Navigating to Dropoff</span><span style="color:var(--emerald)" id="drvProgressText">${pct}% • ${ride.remainingKm} km</span></div>
            <div class="progress-bar-track"><div class="progress-bar-fill" id="drvProgressFill" style="width:${pct}%"></div></div>
          </div>
          <button class="btn btn-emerald btn-block" id="btnDrvComplete" style="margin-bottom:8px;">🏁 Complete Ride &amp; Collect ₹${ride.finalFare}</button>
        ` : ''}
        ${ride.status !== 'in_progress' ? `<button class="btn btn-outline btn-sm btn-block" id="btnDrvCancel">Cancel Assignment</button>` : ''}
        <div class="chat-box" style="margin-top:10px;">
          <div style="padding:7px 10px; border-bottom:1px solid var(--border); font-size:12px; font-weight:700;">💬 Chat with ${this.escape(ride.riderName.split(' ')[0])}</div>
          <div class="chat-messages" id="drvChatFeed">${(ride.chat || []).map(m => `<div class="chat-bubble ${m.sender === 'driver' ? 'me' : m.sender === 'system' ? 'system' : 'other'}">${this.escape(m.text)}</div>`).join('')}</div>
          <form class="chat-input-bar" id="drvChatForm"><input class="input" id="drvChatInput" placeholder="Message passenger..." autocomplete="off" /><button class="btn btn-emerald btn-sm" type="submit">Send</button></form>
        </div>
      </div>
    `;
  }

  bindEvents(drv, activeRide) {
    const feed = this.container.querySelector('#drvChatFeed'); if (feed) feed.scrollTop = feed.scrollHeight;
    this.container.querySelector('#selCaptainProfile')?.addEventListener('change', (e) => { this.selectedDriverId = e.target.value; this.syncMapOverlay(); this.render(); });
    this.container.querySelector('#btnToggleOnline')?.addEventListener('click', async () => { try { await API.updateDriver(drv.id, { online: !drv.online }); this.app.toast(drv.online ? 'Offline.' : '🟢 Online!'); } catch (err) { this.app.toast(err.message, 'error'); } });
    this.container.querySelector('#selDrvCategory')?.addEventListener('change', async (e) => { try { await API.updateDriver(drv.id, { vehicleType: e.target.value }); } catch (err) { this.app.toast(err.message, 'error'); } });
    this.container.querySelector('#chkAcceptAll')?.addEventListener('change', async (e) => { try { await API.updateDriver(drv.id, { acceptAllCategories: e.target.checked }); } catch (err) { this.app.toast(err.message, 'error'); } });
    this.container.querySelectorAll('[data-accept-ride]').forEach(btn => btn.addEventListener('click', async () => { try { await API.rideAction(btn.dataset.acceptRide, 'accept', { driverId: drv.id }); playChime('success'); this.app.toast('✅ Ride accepted!'); } catch (err) { this.app.toast(err.message, 'error'); } }));
    this.container.querySelectorAll('[data-decline-ride]').forEach(btn => btn.addEventListener('click', () => { this.declinedRideIds.add(btn.dataset.declineRide); this.render(); }));
    if (activeRide) {
      this.container.querySelector('#btnDrvArrive')?.addEventListener('click', async () => { try { await API.rideAction(activeRide.id, 'arrive', {}); } catch (err) { this.app.toast(err.message, 'error'); } });
      this.container.querySelector('#btnDrvVerifyOtp')?.addEventListener('click', async () => { try { await API.rideAction(activeRide.id, 'verify-otp', { otp: this.container.querySelector('#inpDrvOtp').value.trim() }); playChime('success'); } catch (err) { this.app.toast(err.message, 'error'); } });
      this.container.querySelector('#btnDrvComplete')?.addEventListener('click', async () => { try { await API.rideAction(activeRide.id, 'complete', {}); playChime('success'); } catch (err) { this.app.toast(err.message, 'error'); } });
      this.container.querySelector('#btnDrvCancel')?.addEventListener('click', async () => { try { await API.rideAction(activeRide.id, 'cancel', { cancelledBy: 'driver', reason: 'Captain unavailable' }); } catch (err) { this.app.toast(err.message, 'error'); } });
      this.container.querySelector('#drvChatForm')?.addEventListener('submit', async (e) => {
        e.preventDefault(); const inp = this.container.querySelector('#drvChatInput'), text = inp.value.trim(); if (!text) return; inp.value = '';
        try { await API.rideAction(activeRide.id, 'chat', { sender: 'driver', senderName: drv.name, text }); } catch (err) { this.app.toast(err.message, 'error'); }
      });
    }
    this.container.querySelector('#btnRegisterDriver')?.addEventListener('click', () => this.openRegisterModal());
    bindDriverInsideEvents(this, drv);
  }

  openRegisterModal() {
    this.subPage = 'drv_register';
    this.render();
  }

  updateProgressDom(ride) {
    const pct = Math.round((ride.progress || 0) * 100);
    const txt = this.container.querySelector('#drvProgressText'), fill = this.container.querySelector('#drvProgressFill');
    if (txt) txt.textContent = `${pct}% • ${ride.remainingKm ?? 0} km`;
    if (fill) fill.style.width = `${pct}%`;
  }

  escape(s) { return escapeHtml(s); }
}
