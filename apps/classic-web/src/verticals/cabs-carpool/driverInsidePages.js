import { API } from '../../core/apiClient.js?v=35';
import { playChime } from '../../core/sound.js?v=4';
import { escapeHtml } from '../../core/utils.js?v=4';

const DRV_SUB_TABS = [
  { id: 'dispatch', icon: '🧭', label: 'Dispatch' },
  { id: 'drv_earnings', icon: '💰', label: 'Earnings' },
  { id: 'drv_trips_history', icon: '🧾', label: 'Trips & Ratings' },
  { id: 'drv_cng_checklist', icon: '⛽', label: 'CNG & Safety' },
  { id: 'drv_kyc', icon: '🪪', label: 'KYC & Docs' },
  { id: 'drv_demand', icon: '🔥', label: 'Demand Zones' }
];

export function renderDriverTabsStrip(ctrl) {
  return `
    <div class="mood-strip" style="margin-bottom:9px;">
      ${DRV_SUB_TABS.map(t => `<button class="mood-pill ${ctrl.subPage === t.id ? 'active' : ''}" data-drv-sub="${t.id}">${t.icon} ${escapeHtml(t.label)}</button>`).join('')}
    </div>
  `;
}

export function renderDrvEarningsPage(ctrl, drv, completedTrips) {
  const payouts = (ctrl.app.state.driverPayouts || []).filter(p => p.driverId === drv.id);
  const avail = Math.round(drv.earningsToday || 0);
  return `
    ${renderDriverTabsStrip(ctrl)}
    <div class="card" style="border-color:rgba(16,185,129,0.45);">
      <div class="card-title"><span>💰 Captain Payout &amp; Instant Bank Settlement</span></div>
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
        <div>
          <div style="font-size:11px; color:var(--text-muted);">Withdrawable Today (80% Captain Share)</div>
          <div style="font-size:24px; font-weight:900; color:var(--emerald);">₹${avail.toLocaleString()}</div>
        </div>
        <button class="btn btn-emerald btn-sm" id="btnDrvInstantPayout" ${avail < 50 ? 'disabled' : ''}>⚡ Settle to Bank</button>
      </div>
      <div style="font-size:11px; color:var(--text-muted);">Lifetime Earnings: <strong>₹${(drv.totalEarnings || 0).toLocaleString()}</strong> across ${drv.totalTrips} trips • Platform Fee: 20%</div>
    </div>

    <div class="card">
      <div class="card-title"><span>🏦 Settlement History (${payouts.length})</span></div>
      ${payouts.length === 0 ? `<div style="font-size:12px; color:var(--text-muted);">No withdrawals settled today yet (Min ₹50).</div>` : payouts.map(p => `
        <div style="display:flex; justify-content:space-between; padding:6px 0; border-bottom:1px dashed var(--border); font-size:12px;">
          <div><strong>₹${p.amount}</strong> • ${escapeHtml(p.method)}<div style="font-size:10.5px; color:var(--text-muted);">${new Date(p.settledAt).toLocaleString()}</div></div>
          <span class="status-pill completed">${escapeHtml(p.status)}</span>
        </div>
      `).join('')}
    </div>

    <div class="card">
      <div class="card-title"><span>🧾 Recent Trip Breakdown (${completedTrips.length})</span></div>
      ${completedTrips.slice(0, 6).map(t => `
        <div style="display:flex; justify-content:space-between; padding:6px 0; border-bottom:1px dashed var(--border); font-size:12px;">
          <div><strong>${escapeHtml(t.pickup.name)} → ${escapeHtml(t.dropoff.name)}</strong><div style="font-size:10.5px; color:var(--text-muted);">Gross ₹${t.finalFare} • Tip ₹${t.tip || 0}</div></div>
          <strong style="color:var(--emerald);">+₹${Math.round(t.finalFare * 0.8) + (t.tip || 0)}</strong>
        </div>
      `).join('')}
    </div>
  `;
}

export function renderDrvKycPage(ctrl, drv) {
  const docs = [
    { name: 'Commercial Driving Licence (LMV-TR / MCWG)', status: 'Verified • Valid till Dec 2029' },
    { name: `Vehicle RC & UK-07 Permit (${drv.vehicleNumber})`, status: 'Verified • All-Uttarakhand Hill Pass Active' },
    { name: 'Pollution Under Control (PUC) & Fitness', status: 'Active • Renewed' },
    { name: 'Passenger Liability & Zero-Dep Insurance', status: 'Active • ₹15 Lakh Coverage' },
    { name: 'Dehradun Police Captain Character Verification', status: 'Cleared • Badge Active' }
  ];
  return `
    ${renderDriverTabsStrip(ctrl)}
    <div class="card">
      <div class="card-title"><span>🪪 Captain Compliance &amp; Document Vault</span><span class="status-pill completed">100% Verified</span></div>
      <div style="font-weight:800; font-size:14px; margin-bottom:2px;">${escapeHtml(drv.name)}</div>
      <div style="font-size:11.5px; color:var(--text-muted); margin-bottom:8px;">${escapeHtml(drv.vehicleModel)} • <span class="plate-tag">${escapeHtml(drv.vehicleNumber)}</span></div>
      ${docs.map(d => `
        <div style="padding:7px 0; border-bottom:1px dashed var(--border); font-size:11.5px;">
          <strong>✅ ${escapeHtml(d.name)}</strong>
          <div style="color:var(--emerald); font-size:10.5px;">${escapeHtml(d.status)}</div>
        </div>
      `).join('')}
    </div>
  `;
}

export function renderDrvDemandPage(ctrl) {
  const zones = [
    { zone: 'Jolly Grant Airport (DED Arrivals)', window: '10:00 AM – 1:30 PM & 4:30 PM – 8:00 PM', bonus: '+₹120 Airport Queue Bonus', level: 'HIGH SURGE' },
    { zone: 'Dehradun Railway Station & ISBT', window: '5:30 AM – 9:30 AM & 9:00 PM – 11:30 PM', bonus: '1.3x Morning Train/Volvo Peak', level: 'HIGH DEMAND' },
    { zone: 'Clock Tower, Paltan Bazaar & Pacific Mall', window: '5:00 PM – 9:30 PM Daily', bonus: 'Back-to-back Short City Drops', level: 'STEADY' },
    { zone: 'UPES Bidholi & Graphic Era Bell Rd', window: '8:00 AM – 9:15 AM & 4:30 PM – 6:00 PM', bonus: 'Zero Deadhead Return Rides', level: 'WEEKDAY PEAK' }
  ];
  return `
    ${renderDriverTabsStrip(ctrl)}
    <div class="section-heading">🔥 Dehradun High-Demand Zones</div>
    <div class="section-sub">Position your cab at peak windows to maximize daily earnings.</div>
    ${zones.map(z => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:4px;">
          <strong style="font-size:13px;">📍 ${escapeHtml(z.zone)}</strong>
          <span class="status-pill searching">${escapeHtml(z.level)}</span>
        </div>
        <div style="font-size:11.5px; color:var(--text-muted);">🕒 ${escapeHtml(z.window)}</div>
        <div style="font-size:11.5px; color:var(--emerald); font-weight:700; margin-top:3px;">✨ ${escapeHtml(z.bonus)}</div>
      </div>
    `).join('')}
  `;
}

export function renderDrvTripsHistoryPage(ctrl, drv, completedTrips) {
  const grossTotal = completedTrips.reduce((s, t) => s + (t.finalFare || 0), 0);
  const netTotal = completedTrips.reduce((s, t) => s + Math.round((t.finalFare || 0) * 0.8) + (t.tip || 0), 0);
  return `
    ${renderDriverTabsStrip(ctrl)}
    <div class="card">
      <div class="card-title"><span>🧾 Captain Trips &amp; Rating Ledger</span><strong style="color:#facc15;">★ ${drv.rating}</strong></div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; font-size:12px;">
        <div style="padding:8px; border-radius:10px; background:var(--surface); border:1px solid var(--border);"><div style="color:var(--text-muted);">Completed Shown</div><strong style="font-size:16px;">${completedTrips.length} rides</strong></div>
        <div style="padding:8px; border-radius:10px; background:var(--surface); border:1px solid var(--border);"><div style="color:var(--text-muted);">Captain Net (80%)</div><strong style="font-size:16px; color:var(--emerald);">₹${netTotal}</strong> <span style="font-size:10px; color:var(--text-dim);">/ ₹${grossTotal}</span></div>
      </div>
    </div>
    ${completedTrips.length === 0 ? `<div class="card" style="text-align:center; padding:18px; color:var(--text-muted);">Complete rides to view trip-by-trip commission &amp; rider ratings.</div>` : completedTrips.map(t => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:4px;">
          <strong style="font-size:13px;">${escapeHtml(t.pickup.name)} → ${escapeHtml(t.dropoff.name)}</strong>
          <strong style="color:var(--emerald);">+₹${Math.round(t.finalFare * 0.8) + (t.tip || 0)}</strong>
        </div>
        <div style="font-size:11.5px; color:var(--text-muted);">Rider: ${escapeHtml(t.riderName)} • ${t.distanceKm} km • ${t.paymentMethod.toUpperCase()}</div>
        <div style="font-size:11px; color:var(--text-dim); margin-top:3px;">Gross ₹${t.finalFare} • Platform 20%: ₹${Math.round(t.finalFare * 0.2)} ${t.tip ? `• Tip +₹${t.tip}` : ''} ${t.rating ? `• ⭐ Rated ${t.rating}/5` : ''}</div>
      </div>
    `).join('')}
  `;
}

export function renderDrvCngChecklistPage(ctrl, drv) {
  const pumps = ctrl.app.state.cityHubCatalog?.driverCngPumps || [];
  return `
    ${renderDriverTabsStrip(ctrl)}
    <div class="card" style="border-color:${drv.hillReady ? 'rgba(16,185,129,0.5)' : 'var(--border)'};">
      <div class="card-title"><span>🛡️ Pre-Trip Hill Safety Checklist</span><span class="status-pill ${drv.hillReady ? 'completed' : 'searching'}">${drv.hillReady ? 'Hill Ready' : 'Daily Check'}</span></div>
      <form id="drvChecklistForm" style="display:flex; flex-direction:column; gap:7px; font-size:12px;">
        <label style="display:flex; align-items:center; gap:8px;"><input type="checkbox" id="chkDrvBrakes" checked /> Brakes, Handbrake &amp; Hill-Hold Checked</label>
        <label style="display:flex; align-items:center; gap:8px;"><input type="checkbox" id="chkDrvTyres" checked /> Tyre Tread, Spare &amp; Fog Lamps Ready</label>
        <input class="input" id="inpDrvChecklistNote" value="${escapeHtml(drv.checklistNotes || 'Brakes, Tyres, Fog Lamps, AC & First-Aid OK')}" />
        <button class="btn btn-emerald btn-sm" type="submit">✅ Save Daily Safety Check</button>
      </form>
      ${drv.lastChecklistAt ? `<div style="font-size:10.5px; color:var(--emerald); margin-top:6px;">Last verified: ${new Date(drv.lastChecklistAt).toLocaleString()}</div>` : ''}
    </div>

    <div class="section-heading" style="font-size:14px;">⛽ Dehradun CNG &amp; EV Charging Stations</div>
    ${pumps.map(p => `
      <div class="card">
        <div style="font-weight:800; font-size:13px;">⛽ ${escapeHtml(p.name)}</div>
        <div style="font-size:11px; color:var(--sky); margin-top:2px;">📍 ${escapeHtml(p.area)} • ${escapeHtml(p.hours)}</div>
        <div style="font-size:11.5px; color:var(--text-muted); margin-top:4px;">💡 ${escapeHtml(p.queueTip)}</div>
      </div>
    `).join('')}
  `;
}

export function renderDrvRegisterPage(ctrl) {
  const vehicleTypes = ctrl.app.state.vehicleTypes || [];
  return `
    ${renderDriverTabsStrip(ctrl)}
    <button class="btn btn-outline btn-sm" data-drv-sub="dispatch" style="margin-bottom:8px;">← Back to Dispatch</button>
    <div class="section-heading">➕ Onboard New Dehradun Captain</div>
    <div class="section-sub">Register a local driver &amp; vehicle into live fleet dispatch.</div>
    <form class="card" id="regDriverPageForm" style="display:flex; flex-direction:column; gap:8px;">
      <input class="input" id="rdName" placeholder="Captain Full Name" required />
      <input class="input" id="rdPhone" placeholder="10-digit Phone Number" required />
      <select class="input" id="rdType">${vehicleTypes.map(v => `<option value="${escapeHtml(v.id)}">${v.icon} ${escapeHtml(v.name)}</option>`).join('')}</select>
      <input class="input" id="rdModel" placeholder="Vehicle Model (e.g. Maruti Dzire / Innova)" required />
      <div class="inline-row" style="gap:6px;">
        <input class="input" id="rdNumber" placeholder="Plate (UK 07 AB 9999)" required />
        <input class="input" id="rdColor" placeholder="Color" required />
      </div>
      <button class="btn btn-primary btn-block" type="submit">Create Captain Profile →</button>
    </form>
  `;
}

export function bindDriverInsideEvents(ctrl, drv) {
  ctrl.container.querySelectorAll('[data-drv-sub]').forEach(btn => {
    btn.addEventListener('click', () => {
      ctrl.subPage = btn.dataset.drvSub;
      ctrl.render();
    });
  });

  ctrl.container.querySelector('#btnDrvInstantPayout')?.addEventListener('click', async () => {
    try {
      const res = await API.driverPayout(drv.id, { upiId: 'UPI Instant Settlement (SBI Dehradun)' });
      playChime('success');
      await ctrl.app.refreshBootstrap();
      ctrl.app.toast(`💸 ₹${res.payout.amount} settled to bank!`);
      ctrl.render();
    } catch (err) {
      ctrl.app.toast(err.message, 'error');
    }
  });

  ctrl.container.querySelector('#drvChecklistForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await API.submitDriverChecklist(drv.id, {
        brakesOk: Boolean(ctrl.container.querySelector('#chkDrvBrakes')?.checked),
        tyresOk: Boolean(ctrl.container.querySelector('#chkDrvTyres')?.checked),
        notes: ctrl.container.querySelector('#inpDrvChecklistNote')?.value
      });
      playChime('success');
      await ctrl.app.refreshBootstrap();
      ctrl.app.toast('✅ Captain hill safety checklist saved!');
      ctrl.render();
    } catch (err) {
      ctrl.app.toast(err.message, 'error');
    }
  });

  ctrl.container.querySelector('#regDriverPageForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const { driver } = await API.registerDriver({
        name: ctrl.container.querySelector('#rdName')?.value,
        phone: ctrl.container.querySelector('#rdPhone')?.value,
        vehicleType: ctrl.container.querySelector('#rdType')?.value,
        vehicleModel: ctrl.container.querySelector('#rdModel')?.value,
        vehicleNumber: ctrl.container.querySelector('#rdNumber')?.value,
        vehicleColor: ctrl.container.querySelector('#rdColor')?.value,
        isBot: false
      });
      ctrl.selectedDriverId = driver.id;
      ctrl.subPage = 'dispatch';
      await ctrl.app.refreshBootstrap();
      ctrl.app.toast(`🧭 Welcome Captain ${driver.name}!`);
      ctrl.render();
    } catch (err) {
      ctrl.app.toast(err.message, 'error');
    }
  });
}
