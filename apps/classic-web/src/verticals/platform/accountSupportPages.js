import { API } from '../../core/apiClient.js?v=35';
import { playChime } from '../../core/sound.js?v=4';
import { escapeHtml } from '../../core/utils.js?v=4';

export function renderHubWalletPage(hub) {
  const user = hub.app.getCurrentUser();
  if (!user) return `<button class="btn btn-outline btn-sm" data-go-screen="home">← Home</button>`;
  const txns = (hub.app.state.transactions || []).filter(t => t.userId === user.id);
  const filter = hub.walletFilter || 'all';
  const list = txns.filter(t => filter === 'all' || t.type === filter);

  return `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="home">← Home</button>
      <button class="btn btn-outline btn-sm" data-go-screen="hub_profile_refer">🎁 Refer ₹50</button>
    </div>
    <div class="section-heading">💳 ${hub.t('Dehradun Junction Wallet', 'देहरादून जंक्शन वॉलेट')}</div>
    <div class="section-sub">${hub.t('Instant UPI top-up, cashless rides & automatic refunds.', 'यूपीआई टॉप-अप, कैशलेस राइड व ऑटो रिफंड।')}</div>

    <div class="card" style="background: linear-gradient(135deg, rgba(16,185,129,0.22), rgba(56,189,248,0.10)); text-align:center; padding:16px;">
      <div style="font-size:11px; color:var(--text-muted); text-transform:uppercase; font-weight:700;">Available Balance</div>
      <div style="font-size:32px; font-weight:900; color:var(--emerald); font-variant-numeric:tabular-nums; margin-top:4px;">₹${(user.walletBalance || 0).toLocaleString()}</div>
      <div class="inline-row" style="margin-top:10px;">
        ${[200, 500, 1000, 2000].map(amt => `<button class="btn btn-outline btn-sm" data-page-topup="${amt}" style="flex:1;">+₹${amt}</button>`).join('')}
      </div>
    </div>

    <form class="card" id="pageTopupForm">
      <div class="card-title">⚡ Add Custom Amount</div>
      <div class="inline-row">
        <input class="input" id="pgTopupAmt" type="number" min="10" max="50000" placeholder="Enter ₹" required />
        <select class="input" id="pgTopupSrc" style="max-width:110px;"><option value="UPI Instant">UPI</option><option value="Debit Card">Card</option></select>
        <button class="btn btn-emerald btn-sm" type="submit">Add Money</button>
      </div>
    </form>

    <div class="card">
      <div class="card-title">
        <span>📒 Passbook (${list.length})</span>
        <div style="display:flex; gap:4px;">
          ${[['all', 'All'], ['credit', 'Credits'], ['debit', 'Debits']].map(([k, l]) => `<button class="chip-btn ${filter === k ? 'btn-primary' : ''}" data-wal-filter="${k}" style="padding:2px 8px; font-size:10.5px;">${l}</button>`).join('')}
        </div>
      </div>
      ${list.length === 0 ? `<div style="font-size:12px; color:var(--text-muted);">No transactions matching filter.</div>` : list.slice(0, 20).map(t => `
        <div style="display:flex; justify-content:space-between; padding:7px 0; border-bottom:1px dashed var(--border); font-size:12px;">
          <div><strong>${escapeHtml(t.description)}</strong><div style="font-size:10.5px; color:var(--text-muted);">${new Date(t.timestamp).toLocaleString()}</div></div>
          <strong style="color:${t.type === 'credit' ? 'var(--emerald)' : 'var(--coral)'}; font-variant-numeric:tabular-nums;">${t.type === 'credit' ? '+' : '-'}₹${t.amount}</strong>
        </div>
      `).join('')}
    </div>
  `;
}

export function renderHubProfileReferPage(hub) {
  const user = hub.app.getCurrentUser();
  if (!user) return `<button class="btn btn-outline btn-sm" data-go-screen="home">← Home</button>`;
  const savedPlaces = user.savedPlaces || [];

  return `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="home">← Home</button>
      <button class="btn btn-outline btn-sm" data-go-screen="hub_wallet">💳 Wallet ₹${Math.round(user.walletBalance || 0)}</button>
    </div>
    <div class="section-heading">🎁 Profile, Saved Places &amp; Refer ₹50</div>
    <div class="section-sub">Manage saved Dehradun pins, trusted SOS contact &amp; referral rewards.</div>

    <div class="card" style="border-color:rgba(229,184,105,0.45);">
      <div class="card-title"><span>🎉 Refer &amp; Earn Instant ₹50</span><span class="status-pill completed">Code: DOON50</span></div>
      <div style="font-size:12px; color:var(--text-muted); margin-bottom:8px;">
        Share code <strong>DOON50</strong> with friends or claim your one-time welcome reward directly in Wallet.
      </div>
      <div class="inline-row">
        <button class="btn btn-emerald btn-sm" id="btnClaimReferral" style="flex:1;" ${user.referralApplied ? 'disabled' : ''}>
          ${user.referralApplied ? '✅ DOON50 ₹50 Claimed' : '⚡ Claim ₹50 (DOON50)'}
        </button>
        <button class="btn btn-outline btn-sm" id="btnCopyReferral">📋 Share Code</button>
      </div>
    </div>

    <form class="card" id="pageProfileForm">
      <div class="card-title">👤 Rider Profile &amp; SOS Contact</div>
      <div style="margin-bottom:6px;"><label class="loc-label">Full Name</label><input class="input" id="pgPfName" value="${escapeHtml(user.name)}" required /></div>
      <div class="inline-row" style="margin-bottom:6px;">
        <div style="flex:1;"><label class="loc-label">Emergency Contact</label><input class="input" id="pgPfEcName" value="${escapeHtml(user.emergencyContact?.name || '')}" /></div>
        <div style="flex:1;"><label class="loc-label">Emergency Phone</label><input class="input" id="pgPfEcPhone" value="${escapeHtml(user.emergencyContact?.phone || '')}" /></div>
      </div>
      <button class="btn btn-primary btn-sm btn-block" type="submit">💾 Update Profile</button>
    </form>

    <div class="card">
      <div class="card-title">📍 Saved Quick Locations (${savedPlaces.length})</div>
      ${savedPlaces.map(sp => `
        <div style="display:flex; justify-content:space-between; align-items:center; padding:6px 0; border-bottom:1px dashed var(--border); font-size:12px;">
          <div><span>${sp.icon}</span> <strong>${escapeHtml(sp.label)}</strong><div style="font-size:10.5px; color:var(--text-muted);">${escapeHtml(sp.name)} • ${escapeHtml(sp.area)}</div></div>
          <button class="btn btn-outline btn-sm" data-hub-cab="${sp.nodeId}">🚕 Ride</button>
        </div>
      `).join('')}
    </div>
  `;
}

export function renderSosDisputePage(hub) {
  const user = hub.app.getCurrentUser();
  const disputes = (hub.app.state.disputes || []).filter(d => !user || d.userId === user.id);
  const rides = (hub.app.state.rides || []).filter(r => !user || r.riderId === user.id);

  return `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="sos">← SOS &amp; Help</button>
      <button class="btn btn-outline btn-sm" data-go-screen="my_bookings">🎫 My Bookings</button>
    </div>
    <div class="section-heading">🎒 Lost &amp; Found / Fare Dispute Desk</div>
    <div class="section-sub">Report forgotten items in cabs or raise a fare review ticket with Operations.</div>

    <form class="card" id="disputeSubmitForm">
      <div class="card-title">📝 File New Support Ticket</div>
      <div class="inline-row" style="margin-bottom:6px;">
        <select class="input" id="dspCat" style="flex:1;">
          <option value="lost_item">🎒 Lost &amp; Found Item</option>
          <option value="fare_dispute">💸 Fare / Surge Dispute</option>
          <option value="safety">🛡️ Captain / Safety Report</option>
          <option value="service">🧾 Service / Booking Issue</option>
        </select>
        <select class="input" id="dspRide" style="flex:1;">
          <option value="">General / No Specific Ride</option>
          ${rides.slice(0, 6).map(r => `<option value="${r.id}">${escapeHtml(r.pickup.name.slice(0, 12))} → ${escapeHtml(r.dropoff.name.slice(0, 12))} (₹${r.finalFare})</option>`).join('')}
        </select>
      </div>
      <input class="input" id="dspTitle" placeholder="Summary (e.g., Left bag/keys in Sedan #ride)" required style="margin-bottom:6px;" />
      <input class="input" id="dspDesc" placeholder="Extra details, time, seat position..." style="margin-bottom:8px;" />
      <button type="submit" class="btn btn-emerald btn-block">Submit Ticket to Admin Desk →</button>
    </form>

    <div class="card">
      <div class="card-title">📬 My Support Tickets (${disputes.length})</div>
      ${disputes.length === 0 ? `<div style="font-size:12px; color:var(--text-muted);">No active lost-item or dispute tickets.</div>` : disputes.map(d => `
        <div style="padding:7px 0; border-bottom:1px dashed var(--border); font-size:12px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong>${escapeHtml(d.title)}</strong>
            <span class="status-pill ${d.status === 'resolved' ? 'completed' : 'searching'}">${escapeHtml(d.status)}</span>
          </div>
          <div style="font-size:10.5px; color:var(--text-muted); margin-top:2px;">${escapeHtml(d.category.toUpperCase())} ${d.description ? `• ${escapeHtml(d.description)}` : ''}</div>
          ${d.resolutionNote ? `<div style="font-size:11px; color:var(--emerald); margin-top:3px;">✅ Resolution: ${escapeHtml(d.resolutionNote)}</div>` : ''}
        </div>
      `).join('')}
    </div>
  `;
}

export function bindAccountSupportEvents(hub) {
  hub.container.querySelectorAll('[data-wal-filter]').forEach(btn => {
    btn.addEventListener('click', () => { hub.walletFilter = btn.dataset.walFilter; hub.render(); });
  });

  const runTopup = async (amount, source) => {
    const user = hub.app.getCurrentUser();
    if (!user) return;
    try {
      await API.topupWallet({ userId: user.id, amount, source });
      playChime('success');
      await hub.app.refreshBootstrap();
      hub.app.toast(`💳 ₹${amount} added to Wallet!`);
      hub.render();
    } catch (err) {
      hub.app.toast(err.message, 'error');
    }
  };
  hub.container.querySelectorAll('[data-page-topup]').forEach(btn => {
    btn.addEventListener('click', () => runTopup(Number(btn.dataset.pageTopup), 'UPI Instant'));
  });
  hub.container.querySelector('#pageTopupForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    runTopup(Number(hub.container.querySelector('#pgTopupAmt')?.value), hub.container.querySelector('#pgTopupSrc')?.value || 'UPI Instant');
  });

  hub.container.querySelector('#btnClaimReferral')?.addEventListener('click', async () => {
    const user = hub.app.getCurrentUser();
    if (!user) return;
    try {
      const res = await API.applyReferral({ userId: user.id, code: 'DOON50' });
      playChime('success');
      await hub.app.refreshBootstrap();
      hub.app.toast(`🎉 ₹${res.bonus} DOON50 bonus credited!`);
      hub.render();
    } catch (err) {
      hub.app.toast(err.message, 'error');
    }
  });

  hub.container.querySelector('#btnCopyReferral')?.addEventListener('click', async () => {
    try { await navigator.clipboard?.writeText('DOON50'); } catch {}
    hub.app.toast('📋 Referral Code DOON50 copied! Share with friends.');
  });

  hub.container.querySelector('#pageProfileForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const user = hub.app.getCurrentUser();
    if (!user) return;
    try {
      await API.updateUser(user.id, {
        name: hub.container.querySelector('#pgPfName')?.value,
        emergencyContact: {
          name: hub.container.querySelector('#pgPfEcName')?.value,
          phone: hub.container.querySelector('#pgPfEcPhone')?.value
        }
      });
      await hub.app.refreshBootstrap();
      hub.app.toast('✅ Profile & SOS Contact saved!');
      hub.render();
    } catch (err) {
      hub.app.toast(err.message, 'error');
    }
  });

  hub.container.querySelector('#disputeSubmitForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const user = hub.app.getCurrentUser();
    if (!user) return;
    try {
      await API.createDispute({
        userId: user.id,
        category: hub.container.querySelector('#dspCat')?.value,
        rideId: hub.container.querySelector('#dspRide')?.value,
        title: hub.container.querySelector('#dspTitle')?.value,
        description: hub.container.querySelector('#dspDesc')?.value
      });
      playChime('success');
      await hub.app.refreshBootstrap();
      hub.app.toast('📬 Ticket submitted! Operations team notified.');
      hub.render();
    } catch (err) {
      hub.app.toast(err.message, 'error');
    }
  });
}
