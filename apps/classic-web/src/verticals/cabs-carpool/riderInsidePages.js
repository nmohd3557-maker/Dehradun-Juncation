import { API } from '../../core/apiClient.js?v=35';
import { playChime } from '../../core/sound.js?v=4';
import { escapeHtml } from '../../core/utils.js?v=4';

const CAB_SUB_PAGES = [
  { id: 'book', icon: '🚕', label: 'Book Ride' },
  { id: 'cab_history', icon: '🧾', label: 'My Rides' },
  { id: 'cab_saved_places', icon: '📍', label: 'Saved Stops' },
  { id: 'cab_packages', icon: '🕒', label: 'Hourly/Air' },
  { id: 'cab_tariff', icon: '📊', label: 'Tariff' },
  { id: 'cab_scheduled', icon: '📅', label: 'Scheduled' },
  { id: 'cab_safety', icon: '🛡️', label: 'Safety' }
];

export function renderCabInsideStrip(rider) {
  return `
    <div class="mood-strip" style="margin-bottom:8px;">
      ${CAB_SUB_PAGES.map(t => `<button class="mood-pill ${rider.subPage === t.id ? 'active' : ''}" data-cab-sub="${t.id}">${t.icon} ${escapeHtml(t.label)}</button>`).join('')}
    </div>
  `;
}

export function renderCabPackagesPage(rider) {
  const packages = [
    { orderType: 'trv_tempo', optionId: 'trv_cab_8hr', title: '8 Hr / 80 km Dehradun Sightseeing AC Sedan', sub: 'FRI, Robber’s Cave, Sahastradhara, Buddha Temple', price: 1899 },
    { orderType: 'airport_express', optionId: 'air_exp_city', title: 'Airport Express AC Cab → Dehradun City', sub: 'Jolly Grant (DED) Fixed Fare • Zero Wait Surge', price: 699 },
    { orderType: 'airport_express', optionId: 'air_exp_rishi', title: 'Airport Express AC Cab → Rishikesh / AIIMS', sub: '20 km • 30 min Drive Fixed Fare', price: 549 },
    { orderType: 'trv_tempo', optionId: 'trv_cab_innova', title: 'Innova Crysta Mussoorie / Dhanaulti Full Day', sub: 'Hill Expert Captain • 6+1 Seats', price: 3299 }
  ];

  return `
    ${renderCabInsideStrip(rider)}
    <div class="section-heading">🕒 Hourly Rentals &amp; Airport Fixed Cabs</div>
    <div class="section-sub">Guaranteed fixed-fare Dehradun packages with instant pickup confirmation.</div>
    ${packages.map(p => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <strong style="font-size:13px;">${escapeHtml(p.title)}</strong>
            <div style="font-size:11px; color:var(--text-muted); margin-top:2px;">${escapeHtml(p.sub)}</div>
          </div>
          <strong style="color:var(--emerald); font-size:15px;">₹${p.price}</strong>
        </div>
        <div class="inline-row" style="margin-top:8px;">
          <button class="btn btn-emerald btn-sm" data-cab-pkg-order="${p.orderType}|${p.optionId}|wallet" style="flex:1;">Book via Wallet (₹${Math.round(p.price * 1.05)})</button>
          <button class="btn btn-outline btn-sm" data-cab-pkg-order="${p.orderType}|${p.optionId}|upi">UPI</button>
        </div>
      </div>
    `).join('')}
  `;
}

export function renderCabTariffPage(rider) {
  const vehicles = rider.app.state.vehicleTypes || [];
  return `
    ${renderCabInsideStrip(rider)}
    <div class="section-heading">📊 Dehradun Cab Tariff &amp; Fare Card</div>
    <div class="section-sub">Transparent local, hill &amp; intercity rate card.</div>
    <div class="card">
      <div class="card-title">🚕 Vehicle Rate Card</div>
      ${vehicles.map(v => `
        <div style="display:flex; justify-content:space-between; align-items:center; padding:7px 0; border-bottom:1px dashed var(--border); font-size:12px;">
          <div><strong>${v.icon} ${escapeHtml(v.name)}</strong><div style="font-size:10.5px; color:var(--text-muted);">${escapeHtml(v.seats)} Seat(s) • Min ₹${v.minFare}</div></div>
          <div style="text-align:right;"><strong style="color:var(--emerald);">₹${v.baseFare} base</strong><div style="font-size:10.5px; color:var(--text-muted);">+ ₹${v.perKm}/km</div></div>
        </div>
      `).join('')}
    </div>
    <div class="card">
      <div class="card-title">🌙 Night, Hill &amp; Waiting Rules</div>
      <div style="font-size:11.5px; color:var(--text-muted); line-height:1.5;">
        • <strong>Night Allowance (11:00 PM – 5:00 AM):</strong> +15% safety night incentive.<br/>
        • <strong>Hill Surcharge (Mussoorie / Chakrata / Tehri):</strong> Covers steep climb AC load &amp; empty return.<br/>
        • <strong>Free Waiting:</strong> 5 mins at Pickup Point; 5% GST included transparently on final receipt.
      </div>
    </div>
  `;
}

export function renderCabScheduledPage(rider) {
  const scheduled = rider.getScheduledRides();
  return `
    ${renderCabInsideStrip(rider)}
    <div class="section-heading">📅 Scheduled Cab Rides (${scheduled.length})</div>
    <div class="section-sub">Manage early morning Airport, Train &amp; Hospital advance cab pickups.</div>
    ${scheduled.length === 0 ? `
      <div class="card" style="text-align:center; padding:22px 12px;">
        <div style="font-size:26px; margin-bottom:6px;">📅</div>
        <div style="font-weight:700; font-size:13.5px;">No scheduled cabs yet</div>
        <div style="font-size:11.5px; color:var(--text-muted); margin:4px 0 10px;">Enable "Schedule for later" on Book Ride tab for advance pickup.</div>
        <button class="btn btn-primary btn-sm" data-cab-sub="book">Schedule a Cab →</button>
      </div>
    ` : scheduled.map(sr => `
      <div class="card" style="border-color:rgba(167,139,250,0.4);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:5px;">
          <span class="status-pill scheduled">Scheduled</span>
          <strong style="color:var(--emerald);">₹${sr.finalFare}</strong>
        </div>
        <div style="font-weight:700; font-size:13px;">${escapeHtml(sr.pickup.name)} → ${escapeHtml(sr.dropoff.name)}</div>
        <div style="font-size:11px; color:var(--text-muted); margin:3px 0 8px;">${sr.vehicleType.toUpperCase()} • ${new Date(sr.scheduledFor).toLocaleString()}</div>
        <div class="inline-row">
          <button class="btn btn-emerald btn-sm" data-start-sched="${sr.id}" style="flex:1;">Dispatch Now</button>
          <button class="btn btn-danger btn-sm" data-cancel-sched="${sr.id}">Cancel</button>
        </div>
      </div>
    `).join('')}
  `;
}

export function renderCabHistoryPage(rider) {
  const user = rider.app.getCurrentUser();
  const myRides = (rider.app.state.rides || []).filter(r => !user || r.riderId === user.id);
  return `
    ${renderCabInsideStrip(rider)}
    <div class="section-heading">🧾 My Cab Rides (${myRides.length})</div>
    <div class="section-sub">View invoices &amp; 1-tap Rebook any previous Dehradun cab route.</div>
    ${myRides.length === 0 ? `<div class="card" style="text-align:center; padding:20px; color:var(--text-muted);">No cab rides booked yet.</div>` : myRides.map(r => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
          <span class="status-pill ${r.status}">${escapeHtml(r.status)}</span>
          <strong style="color:var(--emerald);">₹${r.finalFare}</strong>
        </div>
        <div style="font-weight:800; font-size:13px;">${escapeHtml(r.pickup?.name || '')} → ${escapeHtml(r.dropoff?.name || '')}</div>
        <div style="font-size:11px; color:var(--text-muted); margin:3px 0 8px;">${r.vehicleType.toUpperCase()} • ${r.distanceKm} km • ${new Date(r.createdAt).toLocaleString()}</div>
        <div class="inline-row" style="gap:6px;">
          <button class="btn btn-outline btn-sm" data-cab-hist-receipt="${escapeHtml(r.id)}" style="flex:1;">🧾 Invoice</button>
          <button class="btn btn-primary btn-sm" data-cab-hist-rebook="${escapeHtml(r.id)}" style="flex:1;">↻ 1-Tap Rebook</button>
        </div>
      </div>
    `).join('')}
  `;
}

export function renderCabSavedPlacesPage(rider) {
  const user = rider.app.getCurrentUser();
  const saved = user?.savedPlaces || [];
  const landmarks = rider.app.state.map?.landmarks || [];

  return `
    ${renderCabInsideStrip(rider)}
    <div class="section-heading">📍 Saved Favorite Cab Stops</div>
    <div class="section-sub">1-tap Pickup/Drop preset for Home, Hostel, Office &amp; Dehradun Hospitals.</div>

    <form class="card" id="frmAddCabSavedStop" style="display:flex; flex-direction:column; gap:7px;">
      <div class="card-title"><span>➕ Save New Stop</span></div>
      <div class="inline-row" style="gap:6px;">
        <input class="input" id="spLabel" placeholder="Label (e.g. Hostel / Max Hosp)" required style="flex:1.2;" />
        <select class="input" id="spIcon" style="flex:0.6;">
          <option value="🏠">🏠 Home</option>
          <option value="💼">💼 Office</option>
          <option value="🎓">🎓 Campus</option>
          <option value="🏥">🏥 Hospital</option>
          <option value="📍">📍 Other</option>
        </select>
      </div>
      <select class="input" id="spNode">
        ${landmarks.map(n => `<option value="${escapeHtml(n.id)}">${escapeHtml(n.name)} (${escapeHtml(n.area)})</option>`).join('')}
      </select>
      <button class="btn btn-primary btn-sm" type="submit">Save Favorite Stop</button>
    </form>

    ${saved.map(sp => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
          <div>
            <strong style="font-size:13.5px;">${escapeHtml(sp.icon || '📍')} ${escapeHtml(sp.label)}</strong>
            <div style="font-size:11px; color:var(--text-muted);">${escapeHtml(sp.name)} • ${escapeHtml(sp.area)}</div>
          </div>
          <button class="btn btn-outline btn-sm" data-del-saved-stop="${escapeHtml(sp.id)}" title="Remove">✕</button>
        </div>
        <div class="inline-row" style="gap:6px;">
          <button class="btn btn-outline btn-sm" data-set-cab-stop="pickup|${escapeHtml(sp.nodeId || '')}" style="flex:1;">Set Pickup</button>
          <button class="btn btn-emerald btn-sm" data-set-cab-stop="drop|${escapeHtml(sp.nodeId || '')}" style="flex:1;">Set Drop &amp; Book →</button>
        </div>
      </div>
    `).join('')}
  `;
}

export function renderCabSafetyPage(rider) {
  const user = rider.app.getCurrentUser();
  return `
    ${renderCabInsideStrip(rider)}
    <div class="section-heading">🛡️ Cab Safety, Trip Share &amp; Support</div>
    <div class="section-sub">24x7 Dehradun ride safety tools, inline trusted contact &amp; lost-item desk.</div>
    <form class="card" id="frmCabTrustedContact" style="display:flex; flex-direction:column; gap:7px;">
      <div class="card-title"><span>👥 Trusted SOS Contact (Instant Edit)</span></div>
      <div class="inline-row" style="gap:6px;">
        <input class="input" id="cabEcName" value="${escapeHtml(user?.emergencyContact?.name || '')}" placeholder="Contact Name" required />
        <input class="input" id="cabEcPhone" value="${escapeHtml(user?.emergencyContact?.phone || '')}" placeholder="10-digit Phone" required />
      </div>
      <div class="inline-row" style="gap:6px;">
        <button class="btn btn-emerald btn-sm" type="submit" style="flex:1;">💾 Save SOS Contact</button>
        <button class="btn btn-danger btn-sm" type="button" id="btnCabCall112" style="flex:1;">🚨 Police 112 / 1090</button>
      </div>
    </form>
    <div class="card">
      <div class="card-title">🎒 Forgot Item or Extra Fare Issue?</div>
      <div style="font-size:11.5px; color:var(--text-muted); margin-bottom:8px;">
        File a Lost &amp; Found or Fare Dispute ticket directly with Dehradun Junction Operations.
      </div>
      <button class="btn btn-primary btn-sm btn-block" id="btnCabOpenDispute">Open Lost &amp; Found / Dispute Desk →</button>
    </div>
  `;
}

export function bindRiderInsideEvents(rider) {
  rider.container.querySelectorAll('[data-cab-sub]').forEach(btn => {
    btn.addEventListener('click', () => {
      rider.subPage = btn.dataset.cabSub;
      rider.render();
    });
  });

  rider.container.querySelectorAll('[data-cab-pkg-order]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const [orderType, optionId, paymentMethod] = btn.dataset.cabPkgOrder.split('|');
      const user = rider.app.getCurrentUser();
      if (!user) return;
      try {
        const res = await API.createCityOrder({ userId: user.id, orderType, optionId, paymentMethod });
        playChime('success');
        await rider.app.refreshBootstrap();
        rider.app.hubCtrl.selectedCityOrderId = res.order.id;
        rider.app.hubCtrl.screen = 'city_order_detail';
        rider.app.setMode('home');
        rider.app.toast(`🚕 Package confirmed! PIN: ${res.order.verificationPin}`);
      } catch (err) {
        rider.app.toast(err.message, 'error');
      }
    });
  });

  rider.container.querySelector('#frmAddCabSavedStop')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const user = rider.app.getCurrentUser();
    if (!user) return;
    const nodeId = rider.container.querySelector('#spNode')?.value;
    const node = rider.app.state.map?.nodes?.[nodeId];
    if (!node) return;
    const next = [
      ...(user.savedPlaces || []),
      {
        id: `sp_${Date.now()}`,
        label: rider.container.querySelector('#spLabel')?.value?.trim() || node.name,
        icon: rider.container.querySelector('#spIcon')?.value || '📍',
        nodeId: node.id,
        name: node.name,
        area: node.area
      }
    ];
    try {
      await API.updateUser(user.id, { savedPlaces: next });
      await rider.app.refreshBootstrap();
      rider.render();
      rider.app.toast('📍 Saved stop added!');
    } catch (err) {
      rider.app.toast(err.message, 'error');
    }
  });

  rider.container.querySelectorAll('[data-del-saved-stop]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const user = rider.app.getCurrentUser();
      if (!user) return;
      const next = (user.savedPlaces || []).filter(s => s.id !== btn.dataset.delSavedStop);
      try {
        await API.updateUser(user.id, { savedPlaces: next });
        await rider.app.refreshBootstrap();
        rider.render();
        rider.app.toast('Saved stop removed.');
      } catch (err) {
        rider.app.toast(err.message, 'error');
      }
    });
  });

  rider.container.querySelectorAll('[data-set-cab-stop]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [role, nodeId] = btn.dataset.setCabStop.split('|');
      const node = rider.app.state.map?.nodes?.[nodeId];
      if (!node) return;
      if (role === 'pickup') rider.pickup = { nodeId: node.id, x: node.x, y: node.y, name: node.name, area: node.area };
      else rider.dropoff = { nodeId: node.id, x: node.x, y: node.y, name: node.name, area: node.area };
      rider.subPage = 'book';
      rider.refreshEstimate();
      rider.app.toast(`🚕 ${role === 'pickup' ? 'Pickup' : 'Drop'} set to ${node.name}`);
    });
  });

  rider.container.querySelector('#frmCabTrustedContact')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const user = rider.app.getCurrentUser();
    if (!user) return;
    try {
      await API.updateUser(user.id, {
        emergencyContact: {
          name: rider.container.querySelector('#cabEcName')?.value?.trim(),
          phone: rider.container.querySelector('#cabEcPhone')?.value?.trim()
        }
      });
      await rider.app.refreshBootstrap();
      rider.app.toast('🛡️ Emergency SOS Contact updated!');
    } catch (err) {
      rider.app.toast(err.message, 'error');
    }
  });

  rider.container.querySelector('#btnCabCall112')?.addEventListener('click', () => {
    rider.app.toast('🚨 Police 112 / Women Safety 1090 Ready (Dehradun Control Room)', 'warn');
  });

  rider.container.querySelector('#btnCabOpenDispute')?.addEventListener('click', () => {
    rider.app.hubCtrl.screen = 'sos_dispute';
    rider.app.setMode('home');
  });

  rider.container.querySelectorAll('[data-cab-hist-receipt]').forEach(btn => {
    btn.addEventListener('click', () => {
      const r = (rider.app.state.rides || []).find(x => x.id === btn.dataset.cabHistReceipt);
      if (r) rider.app.openReceiptModal(r);
    });
  });

  rider.container.querySelectorAll('[data-cab-hist-rebook]').forEach(btn => {
    btn.addEventListener('click', () => {
      const r = (rider.app.state.rides || []).find(x => x.id === btn.dataset.cabHistRebook);
      if (!r) return;
      rider.pickup = r.pickup;
      rider.dropoff = r.dropoff;
      rider.stop = r.stop;
      rider.showStopField = Boolean(r.stop);
      rider.subPage = 'book';
      rider.refreshEstimate();
      rider.app.toast(`↻ Route loaded: ${r.pickup.name} → ${r.dropoff.name}`);
    });
  });
}
