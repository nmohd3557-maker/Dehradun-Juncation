import { API } from '../../core/apiClient.js?v=35';
import { playChime } from '../../core/sound.js?v=4';
import { escapeHtml } from '../../core/utils.js?v=4';
import {
  renderCarpoolToolsStrip,
  renderCpDetailPage,
  renderCpFuelCalcPage,
  renderCpSafetyTrustPage,
  renderCpCorridorsPage,
  renderCpRecurringPoolsPage,
  renderCpRideRequestsPage,
  renderCpHostsRatingsPage,
  renderCpBoardingPassPage,
  renderCpRulesPage,
  bindCarpoolInsideEvents
} from './carpoolInsidePages.js?v=32';

export class CarpoolController {
  constructor(app) {
    this.app = app;
    this.container = document.getElementById('carpoolView');
    this.subTab = 'search';
    this.searchFrom = ''; this.searchTo = ''; this.searchDate = ''; this.searchSeats = 1;
    this.filterInstant = false; this.filterLadies = false; this.filterMaxPrice = ''; this.sortBy = 'price';
    this.selectedCarpoolId = null;
    this.selectedTicketBookingId = null;
    this.detailSeats = 1;
    this.detailPay = 'wallet';
    this.detailNote = '';
    this.fuelCalc = { distance: 45, fuel: 'petrol', mileage: 18, seats: 3 };

    this.pub = {
      from: 'Dehradun Junction', to: 'Haridwar (Har Ki Pauri)', stopoversText: 'Jolly Grant Airport, Rishikesh Tapovan',
      date: new Date(Date.now() + 86400000).toISOString().slice(0, 10), departureTime: '07:30',
      totalSeats: 3, pricePerSeat: 140, vehicleModel: 'Maruti Brezza ZXi', vehicleNumber: 'UK 07 CP 2026',
      vehicleColor: 'Arctic White', instantBook: true, ladiesOnly: false, maxTwoInBack: true,
      ac: true, music: true, smoking: false, pets: false, luggage: 'Medium',
      notes: 'Leaving from Dehradun Junction Gate 1 on time.'
    };
    this.pubEstimate = null;
  }

  getHubSuggestions() {
    const hubs = this.app.state.carpoolHubs || [], landmarks = this.app.state.map?.landmarks || [];
    const seen = new Set(), list = [];
    for (const h of [...hubs, ...landmarks]) { if (!seen.has(h.name)) { seen.add(h.name); list.push(h.name); } }
    return list;
  }

  updateBadge() {
    const badge = document.getElementById('carpoolBadge'); if (!badge) return;
    const user = this.app.getCurrentUser();
    const openCount = (this.app.state.carpools || []).filter(c => c.status === 'open' && c.availableSeats > 0).length;
    const pendingHostReqs = user ? (this.app.state.carpools || []).filter(c => c.driverId === user.id).reduce((sum, c) => sum + (c.passengers || []).filter(p => p.status === 'pending').length, 0) : 0;
    const count = pendingHostReqs > 0 ? pendingHostReqs : openCount;
    badge.textContent = count; badge.classList.toggle('hidden', count === 0);
  }

  syncMapOverlay() {
    if (this.app.mode !== 'carpool') return;
    const carpools = this.app.state.carpools || [];
    const cp = carpools.find(c => c.id === this.selectedCarpoolId) || carpools.find(c => c.status === 'open');
    if (cp) {
      this.app.mapRenderer.setRouteOverlay({ pickup: cp.pickup, stop: null, dropoff: cp.dropoff, routePoints: cp.routePoints || [], approachPoints: [], highlightDriverId: null });
    } else {
      this.app.mapRenderer.setRouteOverlay({ pickup: null, stop: null, dropoff: null, routePoints: [], approachPoints: [], highlightDriverId: null });
    }
  }

  onCarpoolsUpdated() { this.updateBadge(); this.syncMapOverlay(); if (this.app.mode === 'carpool') this.render(); }

  getFilteredCarpools() {
    const qFrom = this.searchFrom.trim().toLowerCase(), qTo = this.searchTo.trim().toLowerCase(), maxP = Number(this.filterMaxPrice) || Infinity;
    const list = (this.app.state.carpools || []).filter(cp => {
      if (cp.status !== 'open' || cp.availableSeats < this.searchSeats) return false;
      if (qFrom && ![cp.from, ...(cp.stopovers || [])].join(' ').toLowerCase().includes(qFrom)) return false;
      if (qTo && ![cp.to, ...(cp.stopovers || [])].join(' ').toLowerCase().includes(qTo)) return false;
      if (this.searchDate && cp.date !== this.searchDate) return false;
      if (this.filterInstant && !cp.instantBook) return false;
      if (this.filterLadies && !cp.ladiesOnly) return false;
      if (cp.pricePerSeat > maxP) return false;
      return true;
    });
    if (this.sortBy === 'price') list.sort((a, b) => a.pricePerSeat - b.pricePerSeat);
    else if (this.sortBy === 'rating') list.sort((a, b) => (b.driverRating || 0) - (a.driverRating || 0));
    else if (this.sortBy === 'time') list.sort((a, b) => `${a.date} ${a.departureTime}`.localeCompare(`${b.date} ${b.departureTime}`));
    return list;
  }

  formatDuration(mins) { const h = Math.floor(mins / 60), m = mins % 60; return h > 0 ? `${h}h ${m}m` : `${m}m`; }

  render() {
    if (!this.container) return;
    this.updateBadge();
    const user = this.app.getCurrentUser();
    const myBookingsCount = user ? (this.app.state.carpoolBookings || []).filter(b => b.userId === user.id && ['pending', 'confirmed', 'completed'].includes(b.status)).length : 0;
    const myPublishedCount = user ? (this.app.state.carpools || []).filter(c => c.driverId === user.id).length : 0;

    const activeSubTab =
      ['cp_corridors', 'cp_fuel_calc', 'cp_safety_trust', 'cp_recurring_pools', 'cp_ride_requests', 'cp_hosts_ratings', 'cp_boarding_pass', 'cp_rules', 'cp_detail'].includes(this.subTab) ? 'search' : this.subTab;

    const subViewRenderers = {
      search: () => this.renderSearchTab(),
      publish: () => this.renderPublishTab(),
      mytrips: () => this.renderMyTripsTab(),
      cp_detail: () => renderCpDetailPage(this),
      cp_fuel_calc: () => renderCpFuelCalcPage(this),
      cp_safety_trust: () => renderCpSafetyTrustPage(this),
      cp_corridors: () => renderCpCorridorsPage(this),
      cp_recurring_pools: () => renderCpRecurringPoolsPage(this),
      cp_ride_requests: () => renderCpRideRequestsPage(this),
      cp_hosts_ratings: () => renderCpHostsRatingsPage(this),
      cp_boarding_pass: () => renderCpBoardingPassPage(this),
      cp_rules: () => renderCpRulesPage(this)
    };

    this.container.innerHTML = `
      <datalist id="cpHubList">${this.getHubSuggestions().map(name => `<option value="${this.escape(name)}"></option>`).join('')}</datalist>
      <div class="section-heading">🚘 BlaBla Carpool &amp; Intercity Share</div>
      <div class="section-sub">Share rides across Dehradun, Mussoorie, Rishikesh, Haridwar, Roorkee, Chakrata, Tehri &amp; intercity routes.</div>
      <div class="sub-tabs">
        <button class="sub-tab-btn ${activeSubTab === 'search' ? 'active' : ''}" data-cp-tab="search">🔍 Find Ride</button>
        <button class="sub-tab-btn ${activeSubTab === 'publish' ? 'active' : ''}" data-cp-tab="publish">➕ Publish</button>
        <button class="sub-tab-btn ${activeSubTab === 'mytrips' ? 'active' : ''}" data-cp-tab="mytrips">🎫 My Trips (${myBookingsCount + myPublishedCount})</button>
      </div>
      ${['search', 'publish', 'mytrips'].includes(this.subTab) ? renderCarpoolToolsStrip(this) : ''}
      ${(subViewRenderers[this.subTab] || subViewRenderers.search)()}
    `;
    this.bindTabEvents();
    bindCarpoolInsideEvents(this);
  }

  renderSearchTab() {
    const results = this.getFilteredCarpools();
    return `
      <div class="card">
        <div style="display:flex; flex-direction:column; gap:8px;">
          <div class="inline-row">
            <input class="input" id="cpSearchFrom" list="cpHubList" placeholder="Leaving from (e.g. Dehradun)" value="${this.escape(this.searchFrom)}" />
            <button class="mini-icon-btn" id="cpSwapSearch" title="Swap">⇅</button>
            <input class="input" id="cpSearchTo" list="cpHubList" placeholder="Going to (e.g. Mussoorie / Haridwar)" value="${this.escape(this.searchTo)}" />
          </div>
          <div class="inline-row">
            <input class="input" id="cpSearchDate" type="date" value="${this.escape(this.searchDate)}" style="flex:1.2;" />
            <select class="input" id="cpSearchSeats" style="flex:0.8;">${[1, 2, 3, 4].map(n => `<option value="${n}" ${this.searchSeats === n ? 'selected' : ''}>${n} Seat${n > 1 ? 's' : ''}</option>`).join('')}</select>
            <select class="input" id="cpSortBy" style="flex:1;">
              <option value="price" ${this.sortBy === 'price' ? 'selected' : ''}>₹ Lowest Price</option>
              <option value="time" ${this.sortBy === 'time' ? 'selected' : ''}>🕒 Earliest</option>
              <option value="rating" ${this.sortBy === 'rating' ? 'selected' : ''}>★ Top Rated</option>
            </select>
          </div>
          <div class="quick-chips" style="margin-top:2px;">
            <button class="chip-btn" id="cpFilterInstant" style="${this.filterInstant ? 'border-color:var(--sky); background:rgba(56,189,248,0.16); color:var(--sky);' : ''}">⚡ Instant Book</button>
            <button class="chip-btn" id="cpFilterLadies" style="${this.filterLadies ? 'border-color:#f472b6; background:rgba(244,114,182,0.16); color:#f472b6;' : ''}">👩 Ladies Only</button>
            <input class="input" id="cpMaxPrice" type="number" placeholder="Max ₹" value="${this.escape(this.filterMaxPrice)}" style="width:82px; padding:4px 8px; font-size:12px;" />
            ${(this.searchFrom || this.searchTo || this.searchDate || this.filterInstant || this.filterLadies || this.filterMaxPrice) ? `<button class="chip-btn" id="cpClearFilters">✕ Clear</button>` : ''}
          </div>
          <div class="quick-replies" style="padding:2px 0 0;">
            ${[['Dehradun', 'Mussoorie'], ['Dehradun', 'Roorkee'], ['ISBT', 'Rishikesh'], ['Dehradun', 'Chakrata']].map(([f, t]) => `<button class="quick-reply-chip" data-cp-preset="${f}|${t}">${f} → ${t}</button>`).join('')}
          </div>
        </div>
      </div>
      <div style="font-size:12px; font-weight:700; color:var(--text-muted); margin-bottom:8px; display:flex; justify-content:space-between;">
        <span>${results.length} Carpool${results.length === 1 ? '' : 's'} Available</span><span>Click any ride to view &amp; book</span>
      </div>
      ${results.length === 0 ? `<div class="card" style="text-align:center; padding:24px 14px;"><div style="font-size:26px; margin-bottom:6px;">🚘</div><div style="font-weight:700;">No matching carpools found</div><button class="btn btn-outline btn-sm" id="cpEmptyToPublish" style="margin-top:10px;">➕ Publish This Route</button></div>` : results.map(cp => this.renderCarpoolCard(cp)).join('')}
    `;
  }

  renderCarpoolCard(cp) {
    const taken = cp.totalSeats - cp.availableSeats;
    const seatDots = Array.from({ length: cp.totalSeats }, (_, i) => `<span class="seat-dot ${i < taken ? 'taken' : ''}"></span>`).join('');
    return `
      <div class="cp-card ${this.selectedCarpoolId === cp.id ? 'selected' : ''}" data-cp-open="${cp.id}">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div><span style="font-size:11.5px; font-weight:800; color:var(--sky);">${cp.date} • ${cp.departureTime}</span><span style="font-size:11px; color:var(--text-dim); margin-left:6px;">${this.formatDuration(cp.durationMin)} • ${cp.distanceKm} km</span></div>
          <div style="text-align:right;"><div style="font-size:19px; font-weight:900; color:var(--emerald);">₹${cp.pricePerSeat}</div><div style="font-size:10px; color:var(--text-dim);">per seat</div></div>
        </div>
        <div class="cp-timeline">
          <div class="cp-stop-row"><strong>${this.escape(cp.from)}</strong></div>
          ${cp.stopovers?.length ? `<div style="font-size:11px; color:var(--text-dim); padding-left:2px;">via ${cp.stopovers.map(s => this.escape(s)).join(' → ')}</div>` : ''}
          <div class="cp-stop-row"><strong>${this.escape(cp.to)}</strong></div>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; padding-top:8px; border-top:1px solid var(--border); font-size:12px;">
          <div><strong>${this.escape(cp.driverName)}</strong> ${cp.driverVerified ? `<span style="color:var(--sky);">✔</span>` : ''} <span style="color:#facc15;">★ ${cp.driverRating}</span><div style="font-size:11px; color:var(--text-muted);">${this.escape(cp.vehicleModel)}</div></div>
          <div style="text-align:right;"><div class="seat-dots">${seatDots}</div><div style="font-size:11px; color:var(--emerald); font-weight:700; margin-top:2px;">${cp.availableSeats} seat${cp.availableSeats > 1 ? 's' : ''} left</div></div>
        </div>
        <div class="cp-pref-pills">
          ${cp.instantBook ? `<span class="cp-pref highlight">⚡ Instant Book</span>` : `<span class="cp-pref">⏳ Approval Req.</span>`}
          ${cp.ladiesOnly ? `<span class="cp-pref ladies">👩 Ladies Only</span>` : ''}
          ${cp.maxTwoInBack ? `<span class="cp-pref">🪑 Max 2 in Back</span>` : ''}
          ${cp.preferences?.ac ? `<span class="cp-pref">❄️ AC</span>` : ''}
          <span class="cp-pref">🧳 ${cp.preferences?.luggage || 'Medium'}</span>
        </div>
      </div>
    `;
  }

  renderPublishTab() {
    const p = this.pub, est = this.pubEstimate;
    return `
      <div class="card">
        <div class="card-title"><span>➕ Offer Seats on Your Trip</span></div>
        <form id="cpPublishForm" style="display:flex; flex-direction:column; gap:9px;">
          <div><label class="loc-label">Leaving From</label><input class="input" id="pubFrom" list="cpHubList" value="${this.escape(p.from)}" required /></div>
          <div><label class="loc-label">Going To</label><input class="input" id="pubTo" list="cpHubList" value="${this.escape(p.to)}" required /></div>
          <div><label class="loc-label">Stopovers / Via Cities</label><input class="input" id="pubStops" value="${this.escape(p.stopoversText)}" /></div>
          <div class="inline-row">
            <div style="flex:1;"><label class="loc-label">Date</label><input class="input" id="pubDate" type="date" value="${this.escape(p.date)}" required /></div>
            <div style="flex:1;"><label class="loc-label">Time</label><input class="input" id="pubTime" type="time" value="${this.escape(p.departureTime)}" required /></div>
          </div>
          <div class="inline-row">
            <div style="flex:1;"><label class="loc-label">Seats</label><select class="input" id="pubSeats">${[1, 2, 3, 4, 5, 6].map(n => `<option value="${n}" ${p.totalSeats === n ? 'selected' : ''}>${n} Seat${n > 1 ? 's' : ''}</option>`).join('')}</select></div>
            <div style="flex:1;"><label class="loc-label">Price / Seat (₹)</label><input class="input" id="pubPrice" type="number" min="20" value="${p.pricePerSeat}" required /></div>
          </div>
          ${est ? `<div style="background:rgba(56,189,248,0.12); border:1px solid rgba(56,189,248,0.3); border-radius:9px; padding:8px 10px; font-size:12px; display:flex; justify-content:space-between;"><span>📏 ~${est.distanceKm} km ✅</span><span>Rec: <strong style="color:var(--emerald); cursor:pointer;" id="btnUseRecPrice">₹${est.recommendedPrice}/seat</strong></span></div>` : `<button type="button" class="btn btn-outline btn-sm" id="btnCalcCpPrice">📏 Calculate Recommended Seat Price</button>`}
          <div class="inline-row"><input class="input" id="pubCarModel" value="${this.escape(p.vehicleModel)}" placeholder="Car Model" required /><input class="input" id="pubCarPlate" value="${this.escape(p.vehicleNumber)}" placeholder="Plate" required /></div>
          <div class="inline-row"><input class="input" id="pubCarColor" value="${this.escape(p.vehicleColor)}" placeholder="Color" /><select class="input" id="pubLuggage"><option value="Small" ${p.luggage === 'Small' ? 'selected' : ''}>🧳 Small</option><option value="Medium" ${p.luggage === 'Medium' ? 'selected' : ''}>🧳 Medium</option><option value="Large" ${p.luggage === 'Large' ? 'selected' : ''}>🧳 Large</option></select></div>
          <div class="tag-cloud" style="margin:4px 0;">
            ${[['pubInstant', '⚡ Instant Book', p.instantBook], ['pubMaxTwo', '🪑 Max 2 in Back', p.maxTwoInBack], ['pubLadies', '👩 Ladies Only', p.ladiesOnly], ['pubAc', '❄️ AC', p.ac], ['pubMusic', '🎵 Music', p.music], ['pubPets', '🐾 Pets OK', p.pets], ['pubSmoking', '🚬 Smoking', p.smoking]].map(([id, lbl, chk]) => `<label class="tag-chip ${chk ? 'selected' : ''}" style="cursor:pointer;"><input type="checkbox" id="${id}" ${chk ? 'checked' : ''} style="display:none;" /> ${lbl}</label>`).join('')}
          </div>
          <input class="input" id="pubNotes" value="${this.escape(p.notes)}" placeholder="Pickup point instructions..." />
          <button class="btn btn-primary btn-block" type="submit" style="padding:12px;">🚘 Publish BlaBla Carpool Ride</button>
        </form>
      </div>
    `;
  }

  renderMyTripsTab() {
    const user = this.app.getCurrentUser();
    if (!user) return `<div class="card">Please sign in.</div>`;
    const bookings = (this.app.state.carpoolBookings || []).filter(b => b.userId === user.id);
    const published = (this.app.state.carpools || []).filter(c => c.driverId === user.id);

    const bookingsHtml = bookings.length === 0 ? `<div style="font-size:12.5px; color:var(--text-muted); padding:8px 0;">No booked carpool seats yet.</div>` : bookings.map(b => {
      const cp = (this.app.state.carpools || []).find(c => c.id === b.carpoolId); if (!cp) return '';
      return `
        <div class="card" style="background:var(--surface); margin-bottom:8px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
            <span class="status-pill ${b.status === 'confirmed' || b.status === 'completed' ? 'completed' : b.status === 'pending' ? 'searching' : 'cancelled'}">${b.status}</span>
            <strong style="color:var(--emerald);">₹${b.totalAmount} (${b.seats} seat${b.seats > 1 ? 's' : ''})</strong>
          </div>
          <div style="font-weight:700; font-size:13.5px;">${this.escape(cp.from)} → ${this.escape(cp.to)}</div>
          <div style="font-size:12px; color:var(--text-muted); margin:3px 0;">${cp.date} at ${cp.departureTime} • Host: <strong>${this.escape(cp.driverName)}</strong></div>
          ${['confirmed', 'pending'].includes(b.status) ? `<div style="font-size:12px; margin:6px 0; padding:6px 9px; background:var(--accent-soft); border-radius:8px; display:flex; justify-content:space-between;"><span>Boarding OTP:</span><strong style="letter-spacing:0.2em;">${b.otp}</strong></div>` : ''}
          <div class="inline-row" style="margin-top:8px; flex-wrap:wrap;">
            <button class="btn btn-outline btn-sm" data-cp-open="${cp.id}">💬 Chat / Details</button>
            <button class="btn btn-outline btn-sm" data-cp-ticket="${b.id}">🎫 Ticket</button>
            ${['pending', 'confirmed'].includes(b.status) && cp.status === 'open' ? `<button class="btn btn-danger btn-sm" data-cp-cancel-booking="${cp.id}|${b.id}">Cancel Seat</button>` : ''}
            ${b.status === 'completed' && !b.rating ? `<button class="btn btn-emerald btn-sm" data-cp-rate="${cp.id}|${b.id}">★ Rate Host</button>` : ''}
          </div>
        </div>
      `;
    }).join('');

    const publishedHtml = published.length === 0 ? `<div style="font-size:12.5px; color:var(--text-muted); padding:8px 0;">No published carpool rides yet.</div>` : published.map(cp => {
      const pendingPax = (cp.passengers || []).filter(p => p.status === 'pending');
      const confirmedPax = (cp.passengers || []).filter(p => p.status === 'confirmed');
      return `
        <div class="card" style="background:var(--surface); margin-bottom:8px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
            <span class="status-pill ${cp.status === 'open' ? 'accepted' : cp.status}">${cp.status}</span>
            <span style="font-size:12px; font-weight:700; color:var(--emerald);">₹${cp.pricePerSeat}/seat • ${cp.availableSeats}/${cp.totalSeats} left</span>
          </div>
          <div style="font-weight:700; font-size:13.5px;">${this.escape(cp.from)} → ${this.escape(cp.to)}</div>
          <div style="font-size:12px; color:var(--text-muted); margin:3px 0;">${cp.date} at ${cp.departureTime} • ${confirmedPax.length} confirmed</div>
          ${pendingPax.length ? `<div style="margin:8px 0; padding:8px; background:var(--amber-soft); border-radius:9px;"><div style="font-size:11.5px; font-weight:800; color:var(--amber); margin-bottom:6px;">⏳ Pending Seat Requests (${pendingPax.length})</div>${pendingPax.map(px => `<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:5px 0; font-size:12px;"><div><strong>${this.escape(px.name)}</strong> (${px.seats})</div><div class="inline-row"><button class="btn btn-emerald btn-sm" data-cp-respond="${cp.id}|${px.bookingId}|approve">✓</button><button class="btn btn-danger btn-sm" data-cp-respond="${cp.id}|${px.bookingId}|reject">✕</button></div></div>`).join('')}</div>` : ''}
          <div class="inline-row" style="margin-top:8px; flex-wrap:wrap;">
            <button class="btn btn-outline btn-sm" data-cp-open="${cp.id}">💬 Group Chat</button>
            ${cp.status === 'open' ? `<button class="btn btn-primary btn-sm" data-cp-status="${cp.id}|in_progress">▶ Start Trip</button>` : ''}
            ${cp.status === 'in_progress' ? `<button class="btn btn-emerald btn-sm" data-cp-status="${cp.id}|completed">🏁 Complete Trip</button>` : ''}
            ${cp.status === 'open' ? `<button class="btn btn-danger btn-sm" data-cp-status="${cp.id}|cancelled">Cancel Ride</button>` : ''}
          </div>
        </div>
      `;
    }).join('');

    return `<div class="card"><div class="card-title"><span>🎫 My Booked Seats (${bookings.length})</span></div>${bookingsHtml}</div><div class="card"><div class="card-title"><span>🚘 Rides I Published (${published.length})</span></div>${publishedHtml}</div>`;
  }

  bindTabEvents() {
    this.container.querySelectorAll('[data-cp-tab]').forEach(btn => btn.addEventListener('click', () => { this.subTab = btn.dataset.cpTab; this.render(); }));
    const debounceRender = () => { clearTimeout(this._srchT); this._srchT = setTimeout(() => this.render(), 180); };
    this.container.querySelector('#cpSearchFrom')?.addEventListener('input', (e) => { this.searchFrom = e.target.value; debounceRender(); });
    this.container.querySelector('#cpSearchTo')?.addEventListener('input', (e) => { this.searchTo = e.target.value; debounceRender(); });
    this.container.querySelector('#cpSearchDate')?.addEventListener('change', (e) => { this.searchDate = e.target.value; this.render(); });
    this.container.querySelector('#cpSearchSeats')?.addEventListener('change', (e) => { this.searchSeats = Number(e.target.value); this.render(); });
    this.container.querySelector('#cpSortBy')?.addEventListener('change', (e) => { this.sortBy = e.target.value; this.render(); });
    this.container.querySelector('#cpMaxPrice')?.addEventListener('input', (e) => { this.filterMaxPrice = e.target.value; debounceRender(); });
    this.container.querySelector('#cpSwapSearch')?.addEventListener('click', () => { const tmp = this.searchFrom; this.searchFrom = this.searchTo; this.searchTo = tmp; this.render(); });
    this.container.querySelector('#cpFilterInstant')?.addEventListener('click', () => { this.filterInstant = !this.filterInstant; this.render(); });
    this.container.querySelector('#cpFilterLadies')?.addEventListener('click', () => { this.filterLadies = !this.filterLadies; this.render(); });
    this.container.querySelector('#cpClearFilters')?.addEventListener('click', () => { this.searchFrom = ''; this.searchTo = ''; this.searchDate = ''; this.filterInstant = false; this.filterLadies = false; this.filterMaxPrice = ''; this.render(); });
    this.container.querySelectorAll('[data-cp-preset]').forEach(btn => btn.addEventListener('click', () => { const [f, t] = btn.dataset.cpPreset.split('|'); this.searchFrom = f; this.searchTo = t; this.render(); }));
    this.container.querySelector('#cpEmptyToPublish')?.addEventListener('click', () => { if (this.searchFrom) this.pub.from = this.searchFrom; if (this.searchTo) this.pub.to = this.searchTo; this.subTab = 'publish'; this.render(); });
    this.container.querySelectorAll('[data-cp-open]').forEach(el => el.addEventListener('click', () => {
      const cp = (this.app.state.carpools || []).find(c => c.id === el.dataset.cpOpen);
      if (cp) { this.selectedCarpoolId = cp.id; this.subTab = 'cp_detail'; this.syncMapOverlay(); this.render(); }
    }));

    const syncPubFields = () => {
      if (!this.container.querySelector('#pubFrom')) return;
      this.pub.from = this.container.querySelector('#pubFrom').value; this.pub.to = this.container.querySelector('#pubTo').value;
      this.pub.stopoversText = this.container.querySelector('#pubStops').value; this.pub.date = this.container.querySelector('#pubDate').value;
      this.pub.departureTime = this.container.querySelector('#pubTime').value; this.pub.totalSeats = Number(this.container.querySelector('#pubSeats').value);
      this.pub.pricePerSeat = Number(this.container.querySelector('#pubPrice').value); this.pub.vehicleModel = this.container.querySelector('#pubCarModel').value;
      this.pub.vehicleNumber = this.container.querySelector('#pubCarPlate').value; this.pub.vehicleColor = this.container.querySelector('#pubCarColor').value;
      this.pub.luggage = this.container.querySelector('#pubLuggage').value; this.pub.instantBook = this.container.querySelector('#pubInstant').checked;
      this.pub.maxTwoInBack = this.container.querySelector('#pubMaxTwo').checked; this.pub.ladiesOnly = this.container.querySelector('#pubLadies').checked;
      this.pub.ac = this.container.querySelector('#pubAc').checked; this.pub.music = this.container.querySelector('#pubMusic').checked;
      this.pub.pets = this.container.querySelector('#pubPets').checked; this.pub.smoking = this.container.querySelector('#pubSmoking').checked;
      this.pub.notes = this.container.querySelector('#pubNotes').value;
    };
    this.container.querySelectorAll('#cpPublishForm input[type="checkbox"]').forEach(chk => chk.addEventListener('change', () => { syncPubFields(); this.render(); }));
    this.container.querySelector('#btnCalcCpPrice')?.addEventListener('click', async () => {
      syncPubFields();
      try {
        this.pubEstimate = await API.estimateCarpool({ from: this.pub.from, to: this.pub.to, stopovers: this.pub.stopoversText.split(',').map(s => s.trim()).filter(Boolean) });
        this.pub.pricePerSeat = this.pubEstimate.recommendedPrice; this.render();
      } catch (err) { this.app.toast(err.message, 'error'); }
    });
    this.container.querySelector('#btnUseRecPrice')?.addEventListener('click', () => { if (this.pubEstimate) { this.pub.pricePerSeat = this.pubEstimate.recommendedPrice; this.render(); } });
    this.container.querySelector('#cpPublishForm')?.addEventListener('submit', async (e) => {
      e.preventDefault(); syncPubFields(); const user = this.app.getCurrentUser();
      try {
        const { carpool } = await API.publishCarpool({
          driverId: user.id, from: this.pub.from, to: this.pub.to, stopoversText: this.pub.stopoversText, date: this.pub.date,
          departureTime: this.pub.departureTime, totalSeats: this.pub.totalSeats, pricePerSeat: this.pub.pricePerSeat,
          vehicleModel: this.pub.vehicleModel, vehicleNumber: this.pub.vehicleNumber, vehicleColor: this.pub.vehicleColor,
          instantBook: this.pub.instantBook, ladiesOnly: this.pub.ladiesOnly, maxTwoInBack: this.pub.maxTwoInBack,
          preferences: { ac: this.pub.ac, music: this.pub.music, smoking: this.pub.smoking, pets: this.pub.pets, luggage: this.pub.luggage }, notes: this.pub.notes
        });
        playChime('success'); this.selectedCarpoolId = carpool.id; this.subTab = 'mytrips';
        this.app.toast(`🚘 Published BlaBla Carpool: ${carpool.from} → ${carpool.to}!`);
      } catch (err) { this.app.toast(err.message, 'error'); }
    });

    this.container.querySelectorAll('[data-cp-cancel-booking]').forEach(btn => btn.addEventListener('click', async () => {
      const [cpId, bookingId] = btn.dataset.cpCancelBooking.split('|');
      try { await API.carpoolAction(cpId, 'cancel-booking', { bookingId }); this.app.toast('Booking cancelled & refunded.'); } catch (err) { this.app.toast(err.message, 'error'); }
    }));
    this.container.querySelectorAll('[data-cp-respond]').forEach(btn => btn.addEventListener('click', async () => {
      const [cpId, bookingId, decision] = btn.dataset.cpRespond.split('|');
      try { await API.carpoolAction(cpId, 'respond', { bookingId, decision }); playChime(decision === 'approve' ? 'success' : 'info'); } catch (err) { this.app.toast(err.message, 'error'); }
    }));
    this.container.querySelectorAll('[data-cp-status]').forEach(btn => btn.addEventListener('click', async () => {
      const [cpId, status] = btn.dataset.cpStatus.split('|');
      try { await API.carpoolAction(cpId, 'status', { status }); playChime('success'); } catch (err) { this.app.toast(err.message, 'error'); }
    }));
    this.container.querySelectorAll('[data-cp-ticket]').forEach(btn => btn.addEventListener('click', () => {
      const b = (this.app.state.carpoolBookings || []).find(x => x.id === btn.dataset.cpTicket);
      const cp = b && (this.app.state.carpools || []).find(c => c.id === b.carpoolId);
      if (b && cp) this.openCarpoolTicketModal(cp, b);
    }));
    this.container.querySelectorAll('[data-cp-rate]').forEach(btn => btn.addEventListener('click', () => {
      const [cpId, bookingId] = btn.dataset.cpRate.split('|'); this.openRateCarpoolModal(cpId, bookingId);
    }));
  }

  openCarpoolDetailModal(carpoolId) {
    this.selectedCarpoolId = carpoolId;
    this.subTab = 'cp_detail';
    this.syncMapOverlay();
    this.render();
  }

  openCarpoolTicketModal(cp, b) {
    this.selectedTicketBookingId = b.id;
    this.selectedCarpoolId = cp.id;
    this.subTab = 'cp_boarding_pass';
    this.syncMapOverlay();
    this.render();
  }

  openRateCarpoolModal(cpId, bookingId) {
    let rating = 5, review = '';
    const draw = () => {
      this.app.openModal('⭐ Rate Your Carpool Host', `
        <div class="star-row">${[1, 2, 3, 4, 5].map(n => `<button class="star-btn ${n <= rating ? 'active' : ''}" data-cp-star="${n}">★</button>`).join('')}</div>
        <input class="input" id="cpRateReview" value="${this.escape(review)}" placeholder="How was your carpool journey?" style="margin-bottom:12px;" />
        <button class="btn btn-emerald btn-block" id="btnSubmitCpRate">Submit Rating</button>
      `);
      document.querySelectorAll('[data-cp-star]').forEach(b => b.addEventListener('click', () => { rating = Number(b.dataset.cpStar); draw(); }));
      document.getElementById('cpRateReview')?.addEventListener('input', (e) => { review = e.target.value; });
      document.getElementById('btnSubmitCpRate')?.addEventListener('click', async () => {
        try { await API.carpoolAction(cpId, 'rate', { bookingId, rating, review }); this.app.closeModal(); this.app.toast(`⭐ Rated ${rating}/5!`); } catch (err) { this.app.toast(err.message, 'error'); }
      });
    };
    draw();
  }

  escape(s) { return escapeHtml(s); }
}
