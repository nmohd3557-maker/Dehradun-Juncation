import { API, setAuthToken } from '../../core/apiClient.js?v=36';
import { escapeHtml } from '../../core/utils.js?v=4';

export class AdminController {
  constructor(app) {
    this.app = app;
    this.container = document.getElementById('adminView');
    this.confirmResetPending = false;
    this.adminTab = 'fleet';
  }

  updateSosBadge() {
    const badge = document.getElementById('adminSosBadge'); if (!badge) return;
    const activeCount = (this.app.state.sosAlerts || []).filter(a => a.status === 'active').length;
    badge.textContent = activeCount; badge.classList.toggle('hidden', activeCount === 0);
  }

  render() {
    if (!this.container) return;
    this.updateSosBadge();
    if (this.app.mode !== 'admin') return;

    const {
      rides = [], carpools = [], carpoolBookings = [], travelBookings = [],
      cityOrders = [], properties = [], propertyInquiries = [], partnerListings = [], disputes = [], driverPayouts = [],
      drivers = [], promos = [], sosAlerts = [], settings = {}, map
    } = this.app.state;
    const pendingPartners = partnerListings.filter(p => p.status === 'pending_review');
    const activeRides = rides.filter(r => ['searching', 'accepted', 'arrived', 'in_progress'].includes(r.status));
    const completedRides = rides.filter(r => r.status === 'completed');
    const onlineDrivers = drivers.filter(d => d.online);
    const totalRevenue = completedRides.reduce((sum, r) => sum + (r.finalFare || 0), 0);
    const activeSos = sosAlerts.filter(a => a.status === 'active');
    const openDisputes = disputes.filter(d => d.status !== 'resolved');
    const openCarpools = carpools.filter(c => c.status === 'open');
    const landmarks = map?.landmarks || [];

    const curUser = this.app.getCurrentUser();
    const isAdminSession = curUser?.role === 'admin';

    const fleetTabHtml = `
      <div class="admin-grid-2">
        <div class="card">
          <div class="card-title"><span>⚡ Dynamic Surge &amp; Dispatch Controls</span></div>
          <div style="margin-bottom:14px;">
            <div style="display:flex; justify-content:space-between; font-size:13px; margin-bottom:6px;"><span>Global Surge Multiplier</span><strong style="color:var(--amber); font-size:15px;">${settings.surgeMultiplier || 1.0}x</strong></div>
            <input type="range" id="rngSurge" min="1" max="2.5" step="0.1" value="${settings.surgeMultiplier || 1.0}" style="width:100%; accent-color: var(--amber);" />
          </div>
          <div style="margin-bottom:14px;">
            <label style="display:flex; align-items:center; gap:8px; font-size:13px; cursor:pointer; padding:10px; background:var(--surface); border-radius:10px; border:1px solid var(--border);">
              <input type="checkbox" id="chkAutoBot" ${settings.autoBotDriver ? 'checked' : ''} />
              <div><strong>Auto-Match AI Fleet Drivers</strong><div style="font-size:11.5px; color:var(--text-muted);">Uncheck to force manual Driver Mode acceptance.</div></div>
            </label>
          </div>
          <div class="tag-cloud">${landmarks.slice(0, 12).map(n => { const on = (settings.surgeZones || []).includes(n.id); return `<button class="tag-chip ${on ? 'selected' : ''}" data-surge-zone="${n.id}">${on ? '⚡ ' : ''}${n.name}</button>`; }).join('')}</div>
        </div>

        <div class="card">
          <div class="card-title"><span>🏷️ Promo Code Manager</span></div>
          <form id="adminPromoForm" style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:12px;">
            <input class="input" id="pmCode" placeholder="Code" style="text-transform:uppercase;" required />
            <select class="input" id="pmType"><option value="flat">Flat ₹ Off</option><option value="percent">Percent % Off</option></select>
            <input class="input" id="pmVal" type="number" placeholder="Value" min="5" required />
            <input class="input" id="pmMin" type="number" placeholder="Min Fare" value="60" min="0" />
            <button class="btn btn-primary btn-sm" type="submit" style="grid-column: span 2;">+ Add Promo Code</button>
          </form>
          <div style="max-height:190px; overflow-y:auto;">
            ${promos.map(p => `<div style="display:flex; justify-content:space-between; align-items:center; padding:8px 0; border-bottom:1px solid var(--border); font-size:12.5px;"><div><strong>${this.escape(p.code)}</strong> <span style="color:var(--text-muted);">${p.type === 'percent' ? `${p.value}%` : `₹${p.value}`}</span></div><button class="btn ${p.active ? 'btn-emerald' : 'btn-outline'} btn-sm" data-toggle-promo="${p.code}" data-active="${p.active}">${p.active ? 'Active' : 'Paused'}</button></div>`).join('')}
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-title"><span>🚕 Live Fleet Captains (${drivers.length})</span></div>
        <div class="table-wrap"><table class="data-table"><thead><tr><th>Captain</th><th>Vehicle</th><th>Type</th><th>Status</th><th>Rating</th><th>Today</th><th>Control</th></tr></thead><tbody>
          ${drivers.map(d => `<tr><td><strong>${this.escape(d.name)}</strong></td><td>${this.escape(d.vehicleModel)} (${this.escape(d.vehicleNumber)})</td><td style="text-transform:uppercase;">${d.vehicleType}</td><td><span class="status-pill ${d.online ? (d.status === 'idle' ? 'completed' : 'in_progress') : 'cancelled'}">${d.online ? d.status : 'offline'}</span></td><td>★ ${d.rating}</td><td style="color:var(--emerald); font-weight:700;">₹${d.earningsToday || 0}</td><td><button class="btn btn-outline btn-sm" data-adm-drv-toggle="${d.id}" data-online="${d.online}" ${d.status !== 'idle' ? 'disabled' : ''}>${d.online ? 'Set Offline' : 'Set Online'}</button></td></tr>`).join('')}
        </tbody></table></div>
      </div>

      <div class="card">
        <div class="card-title"><span>🚕 Live Rides Monitor (${activeRides.length} active / ${rides.length} total)</span></div>
        ${rides.length === 0 ? `<div style="font-size:12.5px; color:var(--text-muted);">No rides yet.</div>` : `
          <div class="table-wrap"><table class="data-table"><thead><tr><th>Ride</th><th>Rider &amp; Route</th><th>Captain</th><th>Fare</th><th>Status</th><th>Action</th></tr></thead><tbody>
            ${rides.slice(0, 10).map(r => `<tr>
              <td>#${this.escape(r.id.slice(-6))}</td>
              <td><strong>${this.escape(r.riderName)}</strong><div style="font-size:11px; color:var(--text-muted);">${this.escape(r.pickup?.name || '')} → ${this.escape(r.dropoff?.name || '')}</div></td>
              <td>${this.escape(r.driverName || 'Searching...')}</td>
              <td style="color:var(--emerald); font-weight:700;">₹${r.finalFare || 0}</td>
              <td><span class="status-pill ${r.status}">${this.escape(r.status)}</span></td>
              <td>${['searching', 'accepted', 'arrived', 'in_progress'].includes(r.status) ? `<button class="btn btn-danger btn-sm" data-adm-cancel-ride="${this.escape(r.id)}">✖ Abort</button>` : '—'}</td>
            </tr>`).join('')}
          </tbody></table></div>
        `}
      </div>

      <div class="card">
        <div class="card-title"><span>🚘 BlaBla Carpool Rides (${carpools.length})</span></div>
        <div class="table-wrap"><table class="data-table"><thead><tr><th>Host</th><th>Route</th><th>Schedule</th><th>Seats Left</th><th>Price/Seat</th><th>Status</th></tr></thead><tbody>
          ${carpools.map(cp => `<tr><td><strong>${this.escape(cp.driverName)}</strong></td><td>${this.escape(cp.from)} → ${this.escape(cp.to)}</td><td>${cp.date} ${cp.departureTime}</td><td>${cp.availableSeats} / ${cp.totalSeats}</td><td style="color:var(--emerald); font-weight:700;">₹${cp.pricePerSeat}</td><td><span class="status-pill ${cp.status === 'open' ? 'accepted' : cp.status}">${cp.status}</span></td></tr>`).join('')}
        </tbody></table></div>
      </div>
    `;

    const cityOpsTabHtml = `
      <div class="card">
        <div class="card-title"><span>🏙️ Dehradun City Orders (${cityOrders.length})</span><span class="status-pill accepted">Total Revenue: ₹${cityOrders.reduce((s, o) => s + (o.totalAmount || 0), 0).toLocaleString()}</span></div>
        ${cityOrders.length === 0 ? `<div style="font-size:12.5px; color:var(--text-muted);">No city hub orders placed yet.</div>` : `
          <div class="table-wrap"><table class="data-table"><thead><tr><th>Order</th><th>Type</th><th>User</th><th>Payment</th><th>Amount</th><th>Status</th></tr></thead><tbody>
            ${cityOrders.map(o => `<tr><td><strong>${this.escape(o.title)}</strong><div style="font-size:11px; color:var(--text-dim);">${this.escape(o.subtitle || '')}</div></td><td style="text-transform:uppercase; font-size:11.5px;">${this.escape(o.orderType)}</td><td>${this.escape(o.userId)}</td><td>${this.escape(o.paymentMethod || 'UPI')}</td><td style="color:var(--emerald); font-weight:700;">₹${o.totalAmount || 0}</td><td><span class="status-pill completed">${this.escape(o.status || 'Confirmed')}</span></td></tr>`).join('')}
          </tbody></table></div>
        `}
      </div>

      <div class="card">
        <div class="card-title"><span>🏦 Captain Instant Bank Payouts (${driverPayouts.length})</span></div>
        ${driverPayouts.length === 0 ? `<div style="font-size:12.5px; color:var(--text-muted);">No driver payouts requested yet.</div>` : `
          <div class="table-wrap"><table class="data-table"><thead><tr><th>Captain</th><th>UPI / Bank</th><th>Amount</th><th>Status</th><th>Time</th></tr></thead><tbody>
            ${driverPayouts.map(p => `<tr><td><strong>${this.escape(p.driverName)}</strong></td><td>${this.escape(p.method || p.upiId || 'UPI')}</td><td style="color:var(--emerald); font-weight:700;">₹${p.amount}</td><td><span class="status-pill completed">${this.escape(p.status)}</span></td><td style="font-size:11.5px; color:var(--text-muted);">${new Date(p.settledAt || p.createdAt).toLocaleTimeString()}</td></tr>`).join('')}
          </tbody></table></div>
        `}
      </div>

      <div class="card">
        <div class="card-title"><span>🎫 Travel, Train B2B &amp; Heli Charters (${travelBookings.length})</span></div>
        ${travelBookings.length === 0 ? `<div style="font-size:12.5px; color:var(--text-muted);">No Travel &amp; Stay bookings yet.</div>` : `
          <div class="table-wrap"><table class="data-table"><thead><tr><th>PNR / Ref</th><th>Service</th><th>User</th><th>Fulfillment</th><th>Total</th><th>Action</th></tr></thead><tbody>
            ${travelBookings.slice(0, 12).map(b => `<tr>
              <td><strong>${this.escape(b.pnr || b.id)}</strong>${b.seatAssignment ? `<div style="font-size:10.5px; color:var(--emerald);">${this.escape(b.seatAssignment)}</div>` : ''}</td>
              <td>${this.escape(b.title)}<div style="font-size:11px; color:var(--text-dim);">${this.escape(b.travelDate || '')} • ${this.escape(b.serviceType.toUpperCase())}</div></td>
              <td>${this.escape(b.userName || b.userId)}</td>
              <td><span class="status-pill ${b.fulfillmentStatus === 'pending_operator_pnr' ? 'searching' : 'completed'}">${this.escape(b.fulfillmentStatus || 'confirmed')}</span></td>
              <td style="color:var(--emerald); font-weight:700;">₹${b.totalAmount || 0}</td>
              <td>${b.status !== 'cancelled' && ['train', 'helicopter'].includes(b.serviceType) ? `<button class="btn btn-outline btn-sm" data-adm-issue-pnr="${this.escape(b.id)}">🎫 Issue PNR</button>` : '—'}</td>
            </tr>`).join('')}
          </tbody></table></div>
        `}
      </div>

      <div class="card">
        <div class="card-title"><span>📅 Property Site Visit Inquiries (${propertyInquiries.length})</span></div>
        ${propertyInquiries.length === 0 ? `<div style="font-size:12.5px; color:var(--text-muted);">No property inquiries scheduled yet.</div>` : `
          <div class="table-wrap"><table class="data-table"><thead><tr><th>Property</th><th>Visitor</th><th>Visit Slot</th><th>Status</th></tr></thead><tbody>
            ${propertyInquiries.slice(0, 12).map(i => `<tr><td><strong>${this.escape(i.propertyTitle)}</strong><div style="font-size:11px; color:var(--text-dim);">${this.escape(i.propertyArea)}</div></td><td>${this.escape(i.userName)}</td><td>${this.escape(i.visitDate)} ${this.escape(i.visitTime)}</td><td><span class="status-pill ${i.status === 'cancelled' ? 'cancelled' : 'completed'}">${this.escape(i.status)}</span></td></tr>`).join('')}
          </tbody></table></div>
        `}
      </div>

      <div class="card">
        <div class="card-title"><span>🤝 Partner Supply Approvals (${partnerListings.length})</span><span class="status-pill ${pendingPartners.length ? 'searching' : 'completed'}">${pendingPartners.length} Pending</span></div>
        ${partnerListings.length === 0 ? `<div style="font-size:12.5px; color:var(--text-muted);">No partner listings submitted yet.</div>` : `
          <div class="table-wrap"><table class="data-table"><thead><tr><th>Business</th><th>Category &amp; Area</th><th>Price / Stock</th><th>Status</th><th>Action</th></tr></thead><tbody>
            ${partnerListings.map(p => `<tr>
              <td><strong>${this.escape(p.businessName)}</strong><div style="font-size:11px; color:var(--text-muted);">Owner: ${this.escape(p.ownerName)} • ${this.escape(p.contactPhone || '')}</div></td>
              <td style="text-transform:uppercase; font-size:11.5px;">${this.escape(p.category)} (${this.escape(p.categorySubtype || '')})<div style="text-transform:none; color:var(--text-dim);">${this.escape(p.area)}</div></td>
              <td><strong style="color:var(--emerald);">₹${p.price}</strong> • ${p.unitsAvailable} open</td>
              <td><span class="status-pill ${p.status === 'approved' ? 'completed' : p.status === 'rejected' ? 'cancelled' : 'searching'}">${this.escape(p.status)}</span></td>
              <td><div class="inline-row" style="gap:4px;">
                ${p.status !== 'approved' ? `<button class="btn btn-emerald btn-sm" data-adm-ptl-verify="${this.escape(p.id)}|approved">✓ Approve</button>` : ''}
                ${p.status !== 'rejected' ? `<button class="btn btn-danger btn-sm" data-adm-ptl-verify="${this.escape(p.id)}|rejected">✕ Reject</button>` : ''}
              </div></td>
            </tr>`).join('')}
          </tbody></table></div>
        `}
      </div>

      <div class="card">
        <div class="card-title"><span>🏢 Dehradun Property Listings (${properties.length})</span></div>
        <div class="table-wrap"><table class="data-table"><thead><tr><th>Property</th><th>Locality</th><th>Deal</th><th>Price</th><th>Verified</th></tr></thead><tbody>
          ${properties.slice(0, 15).map(p => `<tr><td><strong>${this.escape(p.title)}</strong></td><td>${this.escape(p.locality)}</td><td style="text-transform:uppercase;">${this.escape(p.dealType)} (${this.escape(p.category)})</td><td style="color:var(--emerald); font-weight:700;">${this.escape(p.priceLabel)}</td><td><span class="status-pill ${p.verified ? 'completed' : 'searching'}">${p.verified ? 'Verified' : 'Pending'}</span></td></tr>`).join('')}
        </tbody></table></div>
      </div>
    `;

    const disputesTabHtml = `
      <div class="card">
        <div class="card-title"><span>🎒 Lost &amp; Found + Fare Disputes (${disputes.length})</span><span class="status-pill ${openDisputes.length ? 'searching' : 'completed'}">${openDisputes.length} Open</span></div>
        ${disputes.length === 0 ? `<div style="font-size:12.5px; color:var(--text-muted);">No open support tickets.</div>` : `
          <div style="display:flex; flex-direction:column; gap:10px;">
            ${disputes.map(d => `
              <div style="padding:12px; border:1px solid var(--border); border-radius:12px; background:var(--surface); display:flex; justify-content:space-between; align-items:flex-start; gap:12px; flex-wrap:wrap;">
                <div style="flex:1; min-width:220px;">
                  <div style="display:flex; align-items:center; gap:8px; margin-bottom:4px;">
                    <span class="status-pill ${d.status === 'resolved' ? 'completed' : 'searching'}">${this.escape(d.status)}</span>
                    <strong style="font-size:13.5px;">${this.escape(d.title)}</strong>
                    <span style="font-size:11px; color:var(--text-muted);">• ${this.escape(d.category)}</span>
                  </div>
                  <div style="font-size:12.5px; color:var(--text-muted);">${this.escape(d.description)}</div>
                  <div style="font-size:11px; color:var(--text-dim); margin-top:4px;">User: ${this.escape(d.userId)} ${d.rideId ? `• Ref: ${this.escape(d.rideId)}` : ''} • ${new Date(d.createdAt).toLocaleString()}</div>
                  ${d.resolutionNote ? `<div style="font-size:12px; color:var(--emerald); margin-top:6px;">✅ Resolution: ${this.escape(d.resolutionNote)}</div>` : ''}
                </div>
                ${d.status !== 'resolved' ? `<button class="btn btn-emerald btn-sm" data-resolve-dispute="${d.id}">✅ Resolve Dispute</button>` : ''}
              </div>
            `).join('')}
          </div>
        `}
      </div>

      <div class="card">
        <div class="card-title"><span>🛡️ SOS Emergency Log (${sosAlerts.length})</span></div>
        ${sosAlerts.length === 0 ? `<div style="font-size:12.5px; color:var(--text-muted);">No SOS triggers logged.</div>` : `
          <div class="table-wrap"><table class="data-table"><thead><tr><th>Ride</th><th>Rider</th><th>Captain</th><th>Status</th><th>Time</th></tr></thead><tbody>
            ${sosAlerts.map(a => `<tr><td>#${this.escape(a.rideId.slice(-6))}</td><td><strong>${this.escape(a.riderName)}</strong></td><td>${this.escape(a.driverName)} (${this.escape(a.vehicleNumber)})</td><td><span class="status-pill ${a.status === 'active' ? 'cancelled' : 'completed'}">${this.escape(a.status)}</span></td><td style="font-size:11.5px;">${new Date(a.createdAt).toLocaleString()}</td></tr>`).join('')}
          </tbody></table></div>
        `}
      </div>
    `;

    this.container.innerHTML = `
      <div class="admin-header">
        <div>
          <h2 style="font-size:22px; font-weight:800;">📊 Dehradun Junction — Operations &amp; Dispatch Center</h2>
          <p style="font-size:13px; color:var(--text-muted);">Live local fleet telemetry, surge pricing, promos, safety alerts, carpools &amp; travel bookings.</p>
        </div>
        <div class="inline-row">
          <button class="btn btn-outline btn-sm" id="btnAdminRefresh">🔄 Refresh</button>
          <button class="btn ${this.confirmResetPending ? 'btn-primary' : 'btn-danger'} btn-sm" id="btnAdminReset">
            ${this.confirmResetPending ? '⚠️ Click Again to Confirm Reset' : '♻️ Reset Demo Data'}
          </button>
        </div>
      </div>

      ${!isAdminSession ? `
        <div class="card" style="border-color: var(--amber); background: var(--amber-soft); margin-bottom:14px;">
          <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px;">
            <div>
              <strong style="color:var(--amber);">🔐 Admin Session Required to Modify Controls</strong>
              <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">RBAC is enforced — sign in with local Admin passcode to change surge, promos, SOS, or reset DB.</div>
            </div>
            <form id="adminUnlockForm" class="inline-row">
              <input class="input" id="inpAdminPass" type="password" value="DDN-ADMIN-2026" style="max-width:160px;" required />
              <button class="btn btn-primary btn-sm" type="submit">Unlock Admin</button>
            </form>
          </div>
        </div>
      ` : ''}

      ${activeSos.length ? `
        <div class="card" style="border-color: var(--coral); background: var(--coral-soft); margin-bottom:16px;">
          <div class="card-title" style="color:var(--coral);"><span>🚨 ACTIVE SOS EMERGENCY ALERTS (${activeSos.length})</span></div>
          ${activeSos.map(a => `<div style="display:flex; justify-content:space-between; align-items:center; gap:12px; padding:10px; background:var(--surface); border-radius:10px; margin-bottom:8px;"><div><div style="font-weight:800; color:var(--coral);">Ride #${a.rideId.slice(-6)} — ${this.escape(a.riderName)}</div><div style="font-size:12.5px;">Driver: <strong>${this.escape(a.driverName)}</strong> (${this.escape(a.vehicleNumber)}) • ${this.escape(a.pickup)} → ${this.escape(a.dropoff)}</div></div><button class="btn btn-emerald btn-sm" data-resolve-sos="${a.id}">✅ Mark Resolved</button></div>`).join('')}
        </div>
      ` : ''}

      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-label">Active Rides Now</div><div class="kpi-num" style="color:var(--accent)">${activeRides.length}</div></div>
        <div class="kpi-card"><div class="kpi-label">Online Fleet Captains</div><div class="kpi-num" style="color:var(--emerald)">${onlineDrivers.length} <span style="font-size:14px; color:var(--text-muted)">/ ${drivers.length}</span></div></div>
        <div class="kpi-card"><div class="kpi-label">Completed Trips</div><div class="kpi-num">${completedRides.length}</div></div>
        <div class="kpi-card"><div class="kpi-label">Gross Cab Revenue</div><div class="kpi-num" style="color:var(--emerald)">₹${totalRevenue.toLocaleString()}</div></div>
        <div class="kpi-card"><div class="kpi-label">Open BlaBla Carpools</div><div class="kpi-num" style="color:var(--sky)">${openCarpools.length} <span style="font-size:13px; color:var(--text-muted)">(${carpoolBookings.length} seats)</span></div></div>
        <div class="kpi-card"><div class="kpi-label">City Orders &amp; Travel</div><div class="kpi-num">${cityOrders.length + travelBookings.length}</div></div>
      </div>

      <div class="inline-row" style="gap:8px; margin-bottom:16px; flex-wrap:wrap;">
        <button class="btn ${this.adminTab === 'fleet' ? 'btn-primary' : 'btn-outline'} btn-sm" data-adm-tab="fleet">📊 Fleet &amp; Rides</button>
        <button class="btn ${this.adminTab === 'cityops' ? 'btn-primary' : 'btn-outline'} btn-sm" data-adm-tab="cityops">🏙️ City, Partners &amp; Property (${cityOrders.length + properties.length + partnerListings.length})</button>
        <button class="btn ${this.adminTab === 'disputes' ? 'btn-primary' : 'btn-outline'} btn-sm" data-adm-tab="disputes">🚨 SOS &amp; Disputes (${openDisputes.length + activeSos.length})</button>
        <button class="btn ${this.adminTab === 'analytics' ? 'btn-primary' : 'btn-outline'} btn-sm" data-adm-tab="analytics">📈 Analytics &amp; Export</button>
      </div>

      ${this.adminTab === 'cityops' ? cityOpsTabHtml : this.adminTab === 'disputes' ? disputesTabHtml : this.adminTab === 'analytics' ? (() => {
        const travelRev = travelBookings.filter(b => b.status !== 'cancelled').reduce((s, b) => s + (b.totalAmount || 0), 0);
        const cityRev = cityOrders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + (o.totalAmount || 0), 0);
        const cpRev = carpoolBookings.filter(b => b.status !== 'cancelled').reduce((s, b) => s + (b.totalAmount || 0), 0);
        const grandGross = totalRevenue + travelRev + cityRev + cpRev;
        const estGst = Math.round(grandGross - grandGross / 1.05);
        return `
          <div class="card">
            <div class="card-title"><span>📈 Dehradun Junction Revenue Analytics</span><button class="btn btn-emerald btn-sm" id="btnAdminExportCsv">⬇️ Download CSV Ledger</button></div>
            <div class="kpi-grid" style="margin-bottom:10px;">
              <div class="kpi-card"><div class="kpi-label">Cab Gross</div><div class="kpi-num" style="color:var(--emerald);">₹${totalRevenue.toLocaleString()}</div></div>
              <div class="kpi-card"><div class="kpi-label">Travel &amp; Stay</div><div class="kpi-num" style="color:var(--sky);">₹${travelRev.toLocaleString()}</div></div>
              <div class="kpi-card"><div class="kpi-label">City &amp; Parcel</div><div class="kpi-num">₹${cityRev.toLocaleString()}</div></div>
              <div class="kpi-card"><div class="kpi-label">BlaBla Carpool</div><div class="kpi-num">₹${cpRev.toLocaleString()}</div></div>
              <div class="kpi-card"><div class="kpi-label">Total Platform GMV</div><div class="kpi-num" style="color:var(--accent);">₹${grandGross.toLocaleString()}</div></div>
              <div class="kpi-card"><div class="kpi-label">Est. 5% GST Collected</div><div class="kpi-num">₹${estGst.toLocaleString()}</div></div>
            </div>
            <div style="font-size:12px; color:var(--text-muted);">Active Promos: <strong>${promos.filter(p => p.active).map(p => this.escape(p.code)).join(', ') || 'None'}</strong> • Total Registered Payouts: <strong>₹${driverPayouts.reduce((s, p) => s + (p.amount || 0), 0).toLocaleString()}</strong></div>
          </div>
        `;
      })() : fleetTabHtml}
    `;
    this.bindEvents();
  }

  bindEvents() {
    this.container.querySelector('#adminUnlockForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const res = await API.adminLogin(document.getElementById('inpAdminPass').value);
        if (res.token) setAuthToken(res.token);
        this.app.currentUserId = res.user.id;
        localStorage.setItem('rideflow_user_id', res.user.id);
        await this.app.refreshBootstrap();
        this.app.toast('🔐 Admin control session unlocked!');
      } catch (err) { this.app.toast(err.message, 'error'); }
    });
    this.container.querySelector('#btnAdminRefresh')?.addEventListener('click', () => this.app.refreshBootstrap());
    this.container.querySelector('#btnAdminReset')?.addEventListener('click', async () => {
      if (!this.confirmResetPending) {
        this.confirmResetPending = true;
        this.render();
        setTimeout(() => { if (this.confirmResetPending) { this.confirmResetPending = false; this.render(); } }, 4000);
        return;
      }
      this.confirmResetPending = false;
      try { await API.resetDb(); await this.app.refreshBootstrap(); this.app.toast('♻️ Demo database reset.'); } catch (err) { this.app.toast(err.message, 'error'); }
    });
    this.container.querySelector('#rngSurge')?.addEventListener('change', async (e) => { try { await API.updateSettings({ surgeMultiplier: Number(e.target.value) }); } catch (err) { this.app.toast(err.message, 'error'); } });
    this.container.querySelector('#chkAutoBot')?.addEventListener('change', async (e) => { try { await API.updateSettings({ autoBotDriver: e.target.checked }); } catch (err) { this.app.toast(err.message, 'error'); } });
    this.container.querySelectorAll('[data-surge-zone]').forEach(btn => btn.addEventListener('click', async () => {
      const current = new Set(this.app.state.settings.surgeZones || []);
      if (current.has(btn.dataset.surgeZone)) current.delete(btn.dataset.surgeZone); else current.add(btn.dataset.surgeZone);
      try { await API.updateSettings({ surgeZones: Array.from(current) }); } catch (err) { this.app.toast(err.message, 'error'); }
    }));
    this.container.querySelector('#adminPromoForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      try { await API.createPromo({ code: document.getElementById('pmCode').value, type: document.getElementById('pmType').value, value: Number(document.getElementById('pmVal').value), minFare: Number(document.getElementById('pmMin').value) }); this.app.toast('🏷️ Promo created!'); } catch (err) { this.app.toast(err.message, 'error'); }
    });
    this.container.querySelectorAll('[data-adm-tab]').forEach(btn => btn.addEventListener('click', () => { this.adminTab = btn.dataset.admTab; this.render(); }));
    this.container.querySelectorAll('[data-toggle-promo]').forEach(btn => btn.addEventListener('click', async () => { try { await API.togglePromo(btn.dataset.togglePromo, btn.dataset.active !== 'true'); } catch (err) { this.app.toast(err.message, 'error'); } }));
    this.container.querySelectorAll('[data-resolve-sos]').forEach(btn => btn.addEventListener('click', async () => { try { await API.resolveSos(btn.dataset.resolveSos); } catch (err) { this.app.toast(err.message, 'error'); } }));
    this.container.querySelectorAll('[data-resolve-dispute]').forEach(btn => btn.addEventListener('click', async () => {
      try {
        await API.resolveDispute(btn.dataset.resolveDispute, { resolutionNote: 'Resolved & verified by Dehradun Junction Support Team' });
        await this.app.refreshBootstrap();
        this.app.toast('✅ Dispute marked resolved!');
      } catch (err) { this.app.toast(err.message, 'error'); }
    }));
    this.container.querySelectorAll('[data-adm-drv-toggle]').forEach(btn => btn.addEventListener('click', async () => { try { await API.updateDriver(btn.dataset.admDrvToggle, { online: btn.dataset.online !== 'true' }); } catch (err) { this.app.toast(err.message, 'error'); } }));
    this.container.querySelectorAll('[data-adm-ptl-verify]').forEach(btn => btn.addEventListener('click', async () => {
      const [id, status] = btn.dataset.admPtlVerify.split('|');
      try {
        await API.verifyPartnerListing(id, { status });
        await this.app.refreshBootstrap();
        this.app.toast(status === 'approved' ? '✅ Partner listing approved & live!' : 'Partner listing marked rejected.');
      } catch (err) { this.app.toast(err.message, 'error'); }
    }));
    this.container.querySelectorAll('[data-adm-issue-pnr]').forEach(btn => btn.addEventListener('click', async () => {
      const id = btn.dataset.admIssuePnr;
      const pnrNumber = window.prompt('Enter issued IRCTC PNR or DGCA Charter Slot Ref:', `PNR${Math.floor(100000 + Math.random() * 900000)}`);
      if (!pnrNumber) return;
      const seatAssignment = window.prompt('Coach / Seat or Helipad Slot (optional):', 'Coach C4-22 / Helipad Pad 1') || '';
      try {
        await API.issueTravelPnr(id, { pnrNumber, seatAssignment });
        await this.app.refreshBootstrap();
        this.app.toast(`🎫 PNR ${pnrNumber} issued!`);
      } catch (err) { this.app.toast(err.message, 'error'); }
    }));
    this.container.querySelectorAll('[data-adm-cancel-ride]').forEach(btn => btn.addEventListener('click', async () => {
      try {
        await API.adminCancelRide(btn.dataset.admCancelRide, { reason: 'Aborted from Admin Operations Console' });
        await this.app.refreshBootstrap();
        this.app.toast('Ride aborted & captain freed.');
      } catch (err) { this.app.toast(err.message, 'error'); }
    }));
    this.container.querySelector('#btnAdminExportCsv')?.addEventListener('click', () => {
      const { rides = [], travelBookings = [], cityOrders = [] } = this.app.state;
      const rows = [
        ['Category', 'ID_or_PNR', 'Title_or_Route', 'User', 'Amount_INR', 'Status', 'Created'],
        ...rides.map(r => ['CAB', r.id, `${r.pickup?.name || ''} -> ${r.dropoff?.name || ''}`, r.riderName, r.finalFare || 0, r.status, r.createdAt]),
        ...travelBookings.map(b => ['TRAVEL', b.pnr || b.id, b.title, b.userName, b.totalAmount || 0, b.status, b.createdAt]),
        ...cityOrders.map(o => ['CITY_ORDER', o.code || o.id, o.title, o.userName, o.totalAmount || 0, o.status, o.createdAt])
      ];
      const csv = rows.map(r => r.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `dehradun-junction-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(a.href);
      this.app.toast('📥 CSV Ledger downloaded!');
    });
  }

  escape(s) { return escapeHtml(s); }
}
