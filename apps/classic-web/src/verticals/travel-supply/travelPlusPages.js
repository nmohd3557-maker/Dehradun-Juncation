import { escapeHtml } from '../../core/utils.js?v=4';

const TRAVEL_TILES = [
  { screen: 'trv_hourly_stays', icon: '🕒', label: 'Hourly Room' },
  { screen: 'trv_outstation_cabs', icon: '🚐', label: 'Tempo / Cab' },
  { screen: 'trv_holiday_packages', icon: '🎒', label: 'Packages' },
  { screen: 'trv_isbt_guide', icon: '🚌', label: 'ISBT Bays' },
  { screen: 'trv_station_airport', icon: '🚆', label: 'Station / Air' },
  { screen: 'trv_deals_coupons', icon: '🏷️', label: 'Offers' },
  { screen: 'trv_refund_policy', icon: '🛡️', label: 'Heli Policy' },
  { screen: 'trv_workation_pets', icon: '💻', label: 'Workation/Pet' },
  { screen: 'trv_train_guide', icon: '💺', label: 'Train Seats' },
  { screen: 'trv_group_fleet', icon: '🚌', label: 'Group Volvo' },
  { screen: 'trv_highway_tolls', icon: '🛣️', label: 'Tolls & Dhaba' },
  { screen: 'trv_stay_checklist', icon: '🏨', label: 'Stay Filter' },
  { screen: 'trv_rewards_pass', icon: '🎖️', label: 'Reward Pass' },
  { screen: 'trv_gst_expense', icon: '🧾', label: 'GST Expense' }
];

export function renderTravelToolsStrip(hub) {
  return `
    <div class="card" style="padding:8px 10px; margin-top:9px; margin-bottom:9px;">
      <div class="card-title"><span>✨ Travel Extras: Hourly Stay, Tempo, Combos &amp; ISBT</span></div>
      <div class="city-tools-grid">
        ${TRAVEL_TILES.map(t => `
          <button class="city-tool-btn ${hub.screen === t.screen ? 'active-tool' : ''}" data-go-screen="${t.screen}">
            <span>${t.icon}</span><small>${escapeHtml(t.label)}</small>
          </button>
        `).join('')}
      </div>
    </div>
  `;
}

export function trvSubHeader(hub, titleEn, titleHi, sub) {
  return `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="travel">← Travel &amp; Stay</button>
      <button class="btn btn-outline btn-sm" data-go-screen="live_alerts">✈️ Live Alerts</button>
    </div>
    <div class="section-heading">${hub.t(titleEn, titleHi)}</div>
    <div class="section-sub">${escapeHtml(sub)}</div>
    <div class="mood-strip" style="margin-bottom:10px;">
      ${TRAVEL_TILES.map(t => `<button class="mood-pill ${hub.screen === t.screen ? 'active' : ''}" data-go-screen="${t.screen}">${t.icon} ${escapeHtml(t.label)}</button>`).join('')}
    </div>
  `;
}

export function renderTrvHourlyStaysPage(hub) {
  const list = hub.app.state.cityHubCatalog?.travelPlus?.HOURLY_STAYS_AND_LOCKERS || [];
  return `
    ${trvSubHeader(hub, '🕒 Hourly Transit Rooms & Cloakroom', 'घंटे के हिसाब से रूम व बैग लॉकर', 'Short 3hr / 6hr / 9hr layover rooms near Railway Station, ISBT & Airport.')}
    ${list.map(h => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <span class="status-pill searching" style="margin-bottom:4px;">${escapeHtml(h.badge)}</span>
            <div style="font-weight:800; font-size:13.5px;">${escapeHtml(h.name)}</div>
          </div>
          <strong style="color:var(--emerald); font-size:15px;">₹${h.price}</strong>
        </div>
        <div style="font-size:11.5px; color:var(--text-muted); margin:5px 0 8px;">✅ ${escapeHtml(h.details)}</div>
        <div class="inline-row">
          <button class="btn btn-emerald btn-sm" data-city-quick-order="trv_hourly|${h.id}|upi" style="flex:1;">Book via UPI (₹${Math.round(h.price * 1.05)})</button>
          <button class="btn btn-outline btn-sm" data-city-quick-order="trv_hourly|${h.id}|pay_at_pickup">Pay at Desk</button>
        </div>
      </div>
    `).join('')}
  `;
}

export function renderTrvOutstationCabsPage(hub) {
  const list = hub.app.state.cityHubCatalog?.travelPlus?.OUTSTATION_TEMPO_CABS || [];
  return `
    ${trvSubHeader(hub, '🚐 Tempo Traveller & Full-Day Cabs', 'टैम्पो ट्रैवलर व फुल-डे आउटस्टेशन कैब', '8Hr city sightseeing, Innova Crysta & 12/17-seater Luxury Tempo Travellers.')}
    ${list.map(c => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <span class="cp-pref highlight" style="display:inline-block; margin-bottom:4px;">${escapeHtml(c.badge)}</span>
            <div style="font-weight:800; font-size:13.5px;">🚐 ${escapeHtml(c.name)}</div>
          </div>
          <strong style="color:var(--emerald); font-size:15px;">₹${c.price}</strong>
        </div>
        <div style="font-size:11.5px; color:var(--text-muted); margin:5px 0 8px;">${escapeHtml(c.specs)}</div>
        <div class="inline-row">
          <button class="btn btn-emerald btn-sm" data-city-quick-order="trv_tempo|${c.id}|upi" style="flex:1;">Reserve via UPI (₹${Math.round(c.price * 1.05)})</button>
          <button class="btn btn-outline btn-sm" data-city-quick-order="trv_tempo|${c.id}|wallet">Wallet</button>
        </div>
      </div>
    `).join('')}
  `;
}

export function renderTrvHolidayPackagesPage(hub) {
  const list = hub.app.state.cityHubCatalog?.travelPlus?.HOLIDAY_PACKAGES || [];
  return `
    ${trvSubHeader(hub, '🎒 All-Inclusive Uttarakhand Packages', 'हॉलिडे पैकेज (कैब + होटल + ब्रेकफास्ट)', 'Weekend & Yatra fixed-price bundles covering stay, meals & hill transfers.')}
    ${list.map(p => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <span class="status-pill completed" style="margin-bottom:4px;">${escapeHtml(p.badge)}</span>
            <div style="font-weight:800; font-size:13.5px;">🧳 ${escapeHtml(p.name)}</div>
          </div>
          <div style="text-align:right;">
            <strong style="color:var(--emerald); font-size:15px;">₹${p.price}</strong>
            <div style="font-size:10px; color:var(--text-muted);">/person</div>
          </div>
        </div>
        <div style="font-size:11.5px; color:var(--text-muted); margin:6px 0 8px;">✨ ${escapeHtml(p.includes)}</div>
        <div class="inline-row">
          <button class="btn btn-emerald btn-sm" data-city-quick-order="trv_package|${p.id}|upi" style="flex:1;">Book Combo (₹${Math.round(p.price * 1.05)})</button>
          <button class="btn btn-outline btn-sm" data-city-quick-order="trv_package|${p.id}|wallet">Wallet</button>
        </div>
      </div>
    `).join('')}
  `;
}

export function renderTrvIsbtGuidePage(hub) {
  const bays = hub.app.state.cityHubCatalog?.travelPlus?.ISBT_PLATFORM_BAYS || [];
  return `
    ${trvSubHeader(hub, '🚌 Dehradun ISBT Bus Bay Directory', 'देहरादून आईएसबीटी बस प्लेटफॉर्म गाइड', 'Shimla Bypass ISBT Volvo, Janrath & Uttarakhand Roadways platform numbers.')}
    <div class="card">
      <div class="card-title"><span>🚏 ISBT Boarding Platforms</span><button class="btn btn-outline btn-sm" data-go-screen="svc_bus_hub">Book Bus →</button></div>
      ${bays.map(b => `
        <div class="place-click-card" data-go-screen="svc_bus_hub" style="padding:7px 4px; border-bottom:1px dashed var(--border); font-size:11.5px; cursor:pointer;">
          <div style="display:flex; justify-content:space-between; gap:8px;">
            <strong>${escapeHtml(b.corridor)}</strong>
            <span class="cp-pref highlight">${escapeHtml(b.bay)}</span>
          </div>
          <div style="color:var(--text-muted); margin-top:2px;">🕒 ${escapeHtml(b.timing)} • <span style="color:var(--emerald);">Tap to Book →</span></div>
        </div>
      `).join('')}
    </div>
    <button class="btn btn-primary btn-block" data-hub-cab="n_station">🚕 Book Cab to ISBT / Railway Station</button>
  `;
}

export function renderTrvStationAirportPage(hub) {
  const g = hub.app.state.cityHubCatalog?.travelPlus?.STATION_AIRPORT_GUIDE || {};
  return `
    ${trvSubHeader(hub, '🚆 Station Platforms & Airport Express', 'रेलवे स्टेशन प्लेटफॉर्म व जॉली ग्रांट एयरपोर्ट', 'Exit gates, pre-paid auto vs app cab lanes, parking & express pickup shortcuts.')}
    <div class="card place-click-card" data-go-screen="svc_train_hub" style="cursor:pointer;">
      <div class="card-title"><span>🚆 Dehradun Railway Station (DDN • PF 1–4)</span><span style="font-size:11px; color:var(--emerald);">Trains →</span></div>
      ${(g.railway || []).map(r => `<div style="font-size:11.5px; padding:4px 0;">✅ ${escapeHtml(r)}</div>`).join('')}
    </div>
    <div class="card place-click-card" data-go-screen="live_alerts" style="cursor:pointer;">
      <div class="card-title"><span>✈️ Jolly Grant Airport (DED)</span><span style="font-size:11px; color:var(--emerald);">Shuttle →</span></div>
      ${(g.airport || []).map(a => `<div style="font-size:11.5px; padding:4px 0;">✅ ${escapeHtml(a)}</div>`).join('')}
    </div>
    <div class="inline-row">
      <button class="btn btn-emerald btn-sm" data-go-screen="live_alerts" style="flex:1;">✈️ Book Fixed Airport Express →</button>
      <button class="btn btn-outline btn-sm" data-go-screen="trv_hourly_stays" style="flex:1;">🕒 Layover Rooms</button>
    </div>
  `;
}

export function renderTrvDealsCouponsPage(hub) {
  const promos = (hub.app.state.promos || []).filter(p => p.active);
  return `
    ${trvSubHeader(hub, '🏷️ Active Offers, Promos & Cashback', 'प्रोमो कोड, कूपन व कैशबैक ऑफर्स', 'Apply these Dehradun Junction promo codes on Cabs, Airport rides & bookings.')}
    ${promos.map(p => `
      <div class="card place-click-card" data-copy-promo="${escapeHtml(p.code)}" style="cursor:pointer;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <div>
            <span class="status-pill completed" style="letter-spacing:0.08em; margin-bottom:4px;">${escapeHtml(p.code)}</span>
            <div style="font-size:12px; font-weight:600; margin-top:2px;">${escapeHtml(p.description)}</div>
            <div style="font-size:10.5px; color:var(--text-muted);">Min Fare: ₹${p.minFare} • Max Discount: ₹${p.maxDiscount}</div>
          </div>
          <span class="btn btn-outline btn-sm">📋 Copy</span>
        </div>
      </div>
    `).join('')}
    <button class="btn btn-primary btn-block" id="btnDealsToCab">🚕 Apply Promo on Cab Ride →</button>
  `;
}

export function renderTrvRefundPolicyPage(hub) {
  const rules = hub.app.state.cityHubCatalog?.travelPlus?.HELI_AND_WEATHER_POLICY || [];
  return `
    ${trvSubHeader(hub, '🛡️ Helicopter, Weather & Cancel Rules', 'हेलीकॉप्टर बैगेज, मौसम रिफंड व नियम', 'Transparent 100% weather refund, 5 kg chopper luggage rule & landslide reschedules.')}
    ${rules.map(r => `
      <div class="card place-click-card" data-go-screen="svc_heli_hub" style="cursor:pointer;">
        <div style="font-weight:800; font-size:13px; margin-bottom:4px;">🛡️ ${escapeHtml(r.title)}</div>
        <div style="font-size:11.5px; color:var(--text-muted); line-height:1.45;">${escapeHtml(r.desc)}</div>
        <div style="font-size:10.5px; color:var(--emerald); margin-top:4px; font-weight:700;">Open Helicopter Hub →</div>
      </div>
    `).join('')}
    <button class="btn btn-outline btn-block" data-go-screen="my_bookings">Manage / Cancel My Bookings →</button>
  `;
}

export function bindTravelPlusEvents(hub) {
  hub.container.querySelectorAll('[data-copy-promo]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const code = btn.dataset.copyPromo;
      try { await navigator.clipboard?.writeText(code); } catch {}
      hub.app.toast(`🏷️ Promo code ${code} copied! Paste in Cab screen.`);
    });
  });

  hub.container.querySelector('#btnDealsToCab')?.addEventListener('click', () => {
    hub.app.setMode('rider');
  });
}
