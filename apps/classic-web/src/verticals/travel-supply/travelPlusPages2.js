import { API } from '../../core/apiClient.js?v=36';
import { escapeHtml } from '../../core/utils.js?v=4';
import { trvSubHeader } from './travelPlusPages.js?v=29';
import { downloadReceiptHtml } from '../city-superapp/cityHubPages.js?v=35';

export function renderTrvWorkationPetsPage(hub) {
  const list = hub.app.state.cityHubCatalog?.travelPlus?.WORKATION_AND_PET_STAYS || [];
  return `
    ${trvSubHeader(hub, '💻 Workation Villas & Pet-Friendly Stays', 'वर्केशन विला व पेट-फ्रेंडली स्टे', '300 Mbps Fiber cottages in Old Rajpur, Landour & Tapovan with power backup.')}
    ${list.map(w => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <span class="cp-pref highlight" style="display:inline-block; margin-bottom:4px;">${escapeHtml(w.badge)}</span>
            <div style="font-weight:800; font-size:13.5px;">${escapeHtml(w.name)}</div>
          </div>
          <strong style="color:var(--emerald); font-size:15px;">₹${w.price}</strong>
        </div>
        <div style="font-size:11.5px; color:var(--text-muted); margin:5px 0 8px;">${escapeHtml(w.details)}</div>
        <div class="inline-row">
          <button class="btn btn-emerald btn-sm" data-city-quick-order="trv_workation|${w.id}|upi" style="flex:1;">Reserve (₹${Math.round(w.price * 1.05)})</button>
          <button class="btn btn-outline btn-sm" data-city-quick-order="trv_workation|${w.id}|wallet">Wallet</button>
        </div>
      </div>
    `).join('')}
  `;
}

export function renderTrvTrainGuidePage(hub) {
  const g = hub.app.state.cityHubCatalog?.travelPlus?.TRAIN_SEAT_AND_QUOTA_GUIDE || {};
  return `
    ${trvSubHeader(hub, '💺 Train Class, Tatkal & Quota Helper', 'ट्रेन सीट क्लास, तत्काल व कोटा गाइड', 'Shatabdi/Vande Bharat EC vs CC classes, Tatkal timings & Senior Lower Berth.')}
    <div class="card place-click-card" data-go-screen="svc_train_hub" style="cursor:pointer;">
      <div class="card-title"><span>🚆 Dehradun Rail Classes</span><span style="font-size:11px; color:var(--emerald);">Book →</span></div>
      ${(g.classes || []).map(c => `
        <div style="padding:7px 0; border-bottom:1px dashed var(--border); font-size:11.5px;">
          <strong style="color:var(--sky);">${escapeHtml(c.code)}:</strong> ${escapeHtml(c.info)}
        </div>
      `).join('')}
    </div>
    <div class="card place-click-card" data-go-screen="svc_train_status" style="cursor:pointer;">
      <div class="card-title"><span>⏰ Tatkal &amp; Senior Citizen Quotas</span><span style="font-size:11px; color:var(--emerald);">Live Halts →</span></div>
      ${(g.quotasAndTatkal || []).map(q => `<div style="font-size:11.5px; padding:4px 0;">✅ ${escapeHtml(q)}</div>`).join('')}
    </div>
    <button class="btn btn-primary btn-block" id="btnTrainToSearch">🚆 Book Dehradun / Haridwar Trains →</button>
  `;
}

export function renderTrvGroupFleetPage(hub) {
  const list = hub.app.state.cityHubCatalog?.travelPlus?.GROUP_CHARTER_FLEET || [];
  return `
    ${trvSubHeader(hub, '🚌 Wedding Barat & Volvo Group Charter', 'शादी बारात, कॉलेज टूर व वोल्वो बस चार्टर', '27-seater Mini Coach, 45-seater AC Volvo & 5-Sedan Wedding Guest Convoys.')}
    ${list.map(c => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <span class="status-pill searching" style="margin-bottom:4px;">${escapeHtml(c.badge)}</span>
            <div style="font-weight:800; font-size:13.5px;">🚌 ${escapeHtml(c.name)}</div>
          </div>
          <strong style="color:var(--emerald); font-size:15px;">₹${c.price}</strong>
        </div>
        <div style="font-size:11.5px; color:var(--text-muted); margin:5px 0 8px;">${escapeHtml(c.specs)}</div>
        <div class="inline-row">
          <button class="btn btn-emerald btn-sm" data-city-quick-order="trv_charter|${c.id}|upi" style="flex:1;">Lock Fleet (₹${Math.round(c.price * 1.05)})</button>
          <button class="btn btn-outline btn-sm" data-city-quick-order="trv_charter|${c.id}|pay_at_pickup">Pay Later</button>
        </div>
      </div>
    `).join('')}
  `;
}

export function renderTrvHighwayTollsPage(hub) {
  const ht = hub.app.state.cityHubCatalog?.travelPlus?.HIGHWAY_TOLLS_AND_DHABAS || {};
  return `
    ${trvSubHeader(hub, '🛣️ Expressway Tolls, Fog & Dhabas', 'देहरादून–दिल्ली हाईवे टोल व ढाबा गाइड', 'Mohand Elevated Expressway, Lacchiwala FASTag tolls & top family stopovers.')}
    <div class="card place-click-card" data-go-screen="trv_outstation_cabs" style="border-color:rgba(16,185,129,0.4); cursor:pointer;">
      <div class="card-title"><span>💳 FASTag Estimate</span><span style="font-size:11px; color:var(--emerald);">Outstation Cabs →</span></div>
      <div style="font-size:12.5px; font-weight:700; color:var(--emerald);">${escapeHtml(ht.fastagSummary || '')}</div>
    </div>
    <div class="card">
      <div class="card-title"><span>🛑 Highway Checkpoints &amp; Stopovers</span><button class="btn btn-outline btn-sm" data-go-screen="svc_cab_hub">Book Cab →</button></div>
      ${(ht.checkpoints || []).map(cp => `
        <div class="place-click-card" data-go-screen="svc_cab_hub" style="padding:7px 4px; border-bottom:1px dashed var(--border); font-size:11.5px; cursor:pointer;">
          <strong>${escapeHtml(cp.stop)}</strong>
          <div style="color:var(--text-muted); margin-top:2px;">${escapeHtml(cp.info)}</div>
        </div>
      `).join('')}
    </div>
  `;
}

export function renderTrvStayChecklistPage(hub) {
  const filters = hub.app.state.cityHubCatalog?.travelPlus?.STAY_FILTERS_CATALOG || [];
  return `
    ${trvSubHeader(hub, '🏨 Stay Filters: Local-ID, Heaters & Suites', 'होटल चेकलिस्ट: लोकल आईडी, हीटर व फैमिली सुइट', 'Check couple Local-ID rules, winter oil heaters & 4-6 bed group rooms.')}
    ${filters.map(f => `
      <div class="card place-click-card" data-go-screen="svc_hotel_hub" style="cursor:pointer;">
        <div style="font-weight:800; font-size:13px; margin-bottom:4px;">🛏️ ${escapeHtml(f.tag)}</div>
        <div style="font-size:11.5px; color:var(--text-muted); line-height:1.45;">${escapeHtml(f.desc)}</div>
        <div style="font-size:10.5px; color:var(--emerald); margin-top:4px; font-weight:700;">Browse Matching Stays →</div>
      </div>
    `).join('')}
    <button class="btn btn-emerald btn-block" id="btnStayChecklistToHotels">🏨 Browse Dehradun &amp; Mussoorie Hotels →</button>
  `;
}

export function renderTrvRewardsPassPage(hub) {
  const passes = hub.app.state.cityHubCatalog?.travelPlus?.TRAVELLER_REWARD_PASSES || [];
  return `
    ${trvSubHeader(hub, '🎖️ Frequent Traveller Pass & Rewards', 'ट्रैवलर पास और कैशबैक क्लब', 'Save convenience fees & earn instant wallet cashback across Uttarakhand trips.')}
    ${passes.map(p => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <span class="status-pill completed" style="margin-bottom:4px;">${escapeHtml(p.badge)}</span>
            <div style="font-weight:800; font-size:13.5px;">🎖️ ${escapeHtml(p.name)}</div>
          </div>
          <strong style="color:var(--emerald); font-size:15px;">₹${p.price}</strong>
        </div>
        <div style="font-size:11.5px; color:var(--text-muted); margin:5px 0 8px;">✨ ${escapeHtml(p.perks)}</div>
        <div class="inline-row">
          <button class="btn btn-emerald btn-sm" data-city-quick-order="trv_reward_pass|${p.id}|upi" style="flex:1;">Activate via UPI (₹${Math.round(p.price * 1.05)})</button>
          <button class="btn btn-outline btn-sm" data-city-quick-order="trv_reward_pass|${p.id}|wallet">Wallet</button>
        </div>
      </div>
    `).join('')}
  `;
}

export function renderTrvGstExpensePage(hub) {
  const user = hub.app.getCurrentUser();
  const gst = user?.gstProfile || { companyName: '', gstin: '', billingEmail: '', billingAddress: '' };
  const travel = (hub.app.state.travelBookings || []).filter(b => !user || b.userId === user.id);
  const cityOrds = (hub.app.state.cityOrders || []).filter(o => !user || o.userId === user.id);
  const totalSpend = travel.reduce((s, b) => s + (b.totalAmount || 0), 0) + cityOrds.reduce((s, o) => s + (o.totalAmount || 0), 0);
  const totalGstCredit = Math.round(totalSpend - totalSpend / 1.05);

  return `
    ${trvSubHeader(hub, '🧾 Corporate GSTIN & Expense Statement', 'बिजनेस जीएसटी प्रोफाइल व टैक्स एक्सपोर्ट', 'Save company GSTIN to SQLite & export claim-ready Uttarakhand travel receipts.')}
    <form class="card" id="gstProfileForm">
      <div class="card-title">🏢 Company GST Billing Profile</div>
      <div style="margin-bottom:6px;"><label class="loc-label">Company / Firm Name</label><input class="input" id="gstComp" value="${escapeHtml(gst.companyName || '')}" placeholder="e.g., Shivalik Tech Pvt Ltd" required /></div>
      <div class="inline-row" style="margin-bottom:6px;">
        <div style="flex:1;"><label class="loc-label">15-Digit GSTIN</label><input class="input" id="gstNum" value="${escapeHtml(gst.gstin || '')}" placeholder="05AAACS1234F1Z5" required /></div>
        <div style="flex:1;"><label class="loc-label">Accounts Email</label><input class="input" id="gstEmail" value="${escapeHtml(gst.billingEmail || '')}" placeholder="accounts@company.in" /></div>
      </div>
      <div style="margin-bottom:8px;"><label class="loc-label">Registered Address</label><input class="input" id="gstAddr" value="${escapeHtml(gst.billingAddress || '')}" placeholder="IT Park, Dehradun, Uttarakhand" /></div>
      <button type="submit" class="btn btn-primary btn-block">💾 Save GSTIN Profile</button>
    </form>

    <div class="card" style="border-color:rgba(16,185,129,0.4);">
      <div class="card-title">📑 Claimable Input GST Summary</div>
      <div class="kv-row"><span>Travel &amp; Stay Bookings</span><strong>${travel.length + cityOrds.length} Trips/Orders</strong></div>
      <div class="kv-row muted"><span>Total Billed Amount</span><span>₹${totalSpend.toLocaleString()}</span></div>
      <div class="kv-row total"><span>Estimated 5% Input GST Credit</span><span style="color:var(--emerald);">₹${totalGstCredit.toLocaleString()}</span></div>
      <div class="inline-row" style="margin-top:9px;">
        <button class="btn btn-outline btn-sm" id="btnPrintCurrentPage" style="flex:1;">🖨️ Print Statement</button>
        <button class="btn btn-emerald btn-sm" id="btnExportGstHtml" style="flex:1;">⬇️ Download B2B Tax Sheet</button>
      </div>
    </div>
  `;
}

export function bindTravelPlus2Events(hub) {
  hub.container.querySelector('#btnTrainToSearch')?.addEventListener('click', () => {
    hub.travelService = 'train';
    hub.showTravelOptions = true;
    hub.navigate('travel');
  });

  hub.container.querySelector('#btnStayChecklistToHotels')?.addEventListener('click', () => {
    hub.travelService = 'hotel';
    hub.showTravelOptions = true;
    hub.navigate('travel');
  });

  hub.container.querySelector('#gstProfileForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const user = hub.app.getCurrentUser();
    if (!user) return;
    try {
      const res = await API.saveGstProfile({
        userId: user.id,
        companyName: hub.container.querySelector('#gstComp')?.value,
        gstin: hub.container.querySelector('#gstNum')?.value,
        billingEmail: hub.container.querySelector('#gstEmail')?.value,
        billingAddress: hub.container.querySelector('#gstAddr')?.value
      });
      user.gstProfile = res.gstProfile;
      hub.app.toast(`🧾 GSTIN (${res.gstProfile.gstin}) saved for invoices!`);
      hub.render();
    } catch (err) {
      hub.app.toast(err.message, 'error');
    }
  });

  hub.container.querySelector('#btnExportGstHtml')?.addEventListener('click', () => {
    const user = hub.app.getCurrentUser();
    const gst = user?.gstProfile || {};
    const travel = (hub.app.state.travelBookings || []).filter(b => !user || b.userId === user.id);
    const cityOrds = (hub.app.state.cityOrders || []).filter(o => !user || o.userId === user.id);
    const totalSpend = travel.reduce((s, b) => s + (b.totalAmount || 0), 0) + cityOrds.reduce((s, o) => s + (o.totalAmount || 0), 0);
    const totalGst = Math.round(totalSpend - totalSpend / 1.05);
    downloadReceiptHtml('B2B Corporate GST Expense Statement', [
      ['Company Name', gst.companyName || user?.name || 'Guest'],
      ['GSTIN', gst.gstin || 'Not Set'],
      ['Billing Email', gst.billingEmail || user?.email || 'N/A'],
      ['Bookings Count', `${travel.length + cityOrds.length}`],
      ['Total Spend', `₹${totalSpend.toLocaleString()}`],
      ['Claimable GST (5%)', `₹${totalGst.toLocaleString()}`, 'tot']
    ], 'GST_STATEMENT_DDN');
  });
}
