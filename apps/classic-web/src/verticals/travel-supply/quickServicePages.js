import { API } from '../../core/apiClient.js?v=38';
import { playChime } from '../../core/sound.js?v=4';
import { escapeHtml } from '../../core/utils.js?v=4';

const QUICK_SVC_BAR = [
  { screen: 'svc_carpool_hub', icon: '🚘', label: 'Car Share' },
  { screen: 'svc_cab_hub', icon: '🚕', label: 'Cab' },
  { screen: 'svc_bus_hub', icon: '🚌', label: 'Bus' },
  { screen: 'svc_train_hub', icon: '🚆', label: 'Train' },
  { screen: 'svc_heli_hub', icon: '🚁', label: 'Heli' },
  { screen: 'svc_hotel_hub', icon: '🏨', label: 'Hotels' }
];

function quickSvcTopBar(hub, titleEn, titleHi, subText) {
  return `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="home">← ${hub.t('Home', 'होम')}</button>
      <button class="btn btn-outline btn-sm" data-go-screen="travel">🧭 ${hub.t('All Travel & Checkout', 'ट्रैवल हब')}</button>
    </div>
    <div class="service-shortcut-strip" style="margin-bottom:9px;">
      ${QUICK_SVC_BAR.map(s => `
        <button class="service-shortcut-btn ${hub.screen === s.screen ? 'active-tool' : ''}" data-go-screen="${s.screen}" style="${hub.screen === s.screen ? 'border-color:var(--emerald); background:var(--emerald-soft);' : ''}">
          <span>${s.icon}</span><small>${escapeHtml(s.label)}</small>
        </button>
      `).join('')}
    </div>
    <div class="section-heading">${hub.t(titleEn, titleHi)}</div>
    <div class="section-sub">${escapeHtml(subText)}</div>
  `;
}

export function renderSvcCarpoolHubPage(hub) {
  const q = (hub.svcCpQuery || '').trim().toLowerCase();
  const ladiesOnly = Boolean(hub.svcCpLadies);
  const all = (hub.app.state.carpools || []).filter(c => c.status === 'open' && c.availableSeats > 0);
  const list = all.filter(c => {
    if (ladiesOnly && !c.ladiesOnly) return false;
    if (q && !`${c.from} ${c.to} ${(c.stopovers || []).join(' ')} ${c.driverName}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const corridors = ['Mussoorie', 'Haridwar', 'Rishikesh', 'Airport', 'Chakrata'];

  return `
    ${quickSvcTopBar(hub, '🚘 BlaBla Car Share — Dehradun', 'देहरादून कार शेयरिंग हब', 'Verified co-travellers, split petrol/CNG fares & Ladies-Only safe rides.')}
    <div class="card">
      <div class="inline-row" style="gap:6px; margin-bottom:7px;">
        <input class="input" id="inpSvcCpSearch" placeholder="Search route (Mussoorie, Rishikesh, Haridwar, Airport)..." value="${escapeHtml(hub.svcCpQuery || '')}" style="flex:1;" />
        <button class="btn ${ladiesOnly ? 'btn-emerald' : 'btn-outline'} btn-sm" id="btnSvcCpLadies">👩 Ladies Only</button>
      </div>
      <div class="quick-chips" style="margin-top:0;">
        ${corridors.map(c => `<button class="chip-btn" data-svc-cp-corr="${escapeHtml(c)}">📍 ${escapeHtml(c)}</button>`).join('')}
        ${q || ladiesOnly ? `<button class="chip-btn" id="btnSvcCpReset">↺ Reset</button>` : ''}
      </div>
    </div>

    ${list.length === 0 ? `
      <div class="card" style="text-align:center; padding:18px 12px;">
        <div style="font-weight:700;">No matching Carpool rides right now</div>
        <button class="btn btn-primary btn-sm" id="btnSvcCpPublish" style="margin-top:8px;">+ Publish Your Carpool Route</button>
      </div>
    ` : list.map(cp => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <span style="font-size:11px; color:var(--sky); font-weight:800;">${escapeHtml(cp.date)} • ${escapeHtml(cp.departureTime)} • ${cp.distanceKm} km</span>
            <div style="font-weight:800; font-size:13.5px; margin-top:2px;">${escapeHtml(cp.from)} → ${escapeHtml(cp.to)}</div>
            <div style="font-size:11px; color:var(--text-muted); margin-top:2px;">Host: ${escapeHtml(cp.driverName)} (★ ${cp.driverRating}) • ${cp.availableSeats} seat(s) left ${cp.ladiesOnly ? '• 👩 Ladies Only' : ''}</div>
          </div>
          <strong style="color:var(--emerald); font-size:16px;">₹${cp.pricePerSeat}</strong>
        </div>
        <div class="inline-row" style="gap:6px; margin-top:8px;">
          <button class="btn btn-primary btn-sm" data-open-cp-book="${escapeHtml(cp.id)}" style="flex:1;">View &amp; Book Seat →</button>
        </div>
      </div>
    `).join('')}

    <div class="inline-row" style="gap:6px; margin-top:4px;">
      <button class="btn btn-outline btn-sm" id="btnSvcCpFullMap" style="flex:1;">🗺️ Open Full Car Share Map</button>
      <button class="btn btn-emerald btn-sm" id="btnSvcCpPublish2" style="flex:1;">+ Offer Empty Seats</button>
    </div>
  `;
}

export function renderSvcCabHubPage(hub) {
  const vehicles = hub.app.state.vehicleTypes || [];
  const presets = [
    { label: '✈️ Jolly Grant Airport Express (Fixed)', nodeId: 'n_airport', name: 'Jolly Grant Airport', price: '₹699 Fixed' },
    { label: '🚆 Dehradun Junction / ISBT Pickup', nodeId: 'n_station', name: 'Dehradun Junction', price: 'From ₹45' },
    { label: '🏥 Max Super Speciality Hospital', nodeId: 'n_hospital', name: 'Max Hospital, Mussoorie Rd', price: 'Priority' },
    { label: '🏔️ Mussoorie Mall Rd / Library Point', nodeId: 'n_mussoorie', name: 'Mussoorie Mall Road', price: 'Hill Spec' }
  ];
  return `
    ${quickSvcTopBar(hub, '🚕 Local Cab, Airport & Outstation', 'देहरादून लोकल कैब व आउटस्टेशन', 'Instant Bike, Auto, Mini, Sedan, SUV & EV dispatch across local & intercity routes.')}

    <div class="card" style="border-color:rgba(16,185,129,0.45);">
      <div class="card-title"><span>⚡ 1-Tap Quick Cab Drops</span><button class="btn btn-primary btn-sm" id="btnSvcCabLiveMap">🗺️ Open Live Cab Map</button></div>
      ${presets.map(p => `
        <div style="display:flex; justify-content:space-between; align-items:center; padding:7px 0; border-bottom:1px dashed var(--border); font-size:12px;">
          <div><strong>${escapeHtml(p.label)}</strong><div style="font-size:10.5px; color:var(--text-muted);">${escapeHtml(p.price)}</div></div>
          <button class="btn btn-emerald btn-sm" data-hub-cab="${escapeHtml(p.nodeId)}">Book →</button>
        </div>
      `).join('')}
    </div>

    <div class="card">
      <div class="card-title"><span>🚕 Dehradun Fleet Fare Card</span></div>
      ${vehicles.map(v => `
        <div style="display:flex; justify-content:space-between; align-items:center; padding:6px 0; border-bottom:1px dashed var(--border); font-size:12px;">
          <div><strong>${v.icon} ${escapeHtml(v.name)}</strong> <span style="font-size:10.5px; color:var(--text-muted);">(${v.seats} seats)</span></div>
          <strong style="color:var(--emerald);">₹${v.baseFare} + ₹${v.perKm}/km</strong>
        </div>
      `).join('')}
    </div>

    <div class="card">
      <div class="card-title"><span>🕒 Fixed-Fare Full Day &amp; Airport Packs</span></div>
      <div class="inline-row" style="gap:6px;">
        <button class="btn btn-outline btn-sm" data-city-quick-order="trv_tempo|trv_cab_8hr|upi" style="flex:1;">8hr Sightseeing Sedan (₹1,899)</button>
        <button class="btn btn-outline btn-sm" data-city-quick-order="airport_express|air_exp_city|upi" style="flex:1;">Airport AC Cab (₹699)</button>
      </div>
    </div>
  `;
}

export function renderSvcBusHubPage(hub) {
  const buses = hub.app.state.cityHubCatalog?.travelCatalog?.bus || hub.app.state.travelCatalog?.bus || [];
  const types = ['All', 'AC Hill Bus', 'AC Seater', 'Hill Express', 'Electric AC'];
  const curType = hub.svcBusFilter || 'All';
  const filtered = buses.filter(b => curType === 'All' || b.type === curType);
  const bays = hub.app.state.cityHubCatalog?.travelPlus?.ISBT_PLATFORM_BAYS || [];
  const seatPref = hub.svcBusSeat || 'Window 1A';

  return `
    ${quickSvcTopBar(hub, '🚌 ISBT Dehradun Volvo & UTC Buses', 'आईएसबीटी देहरादून वोल्वो व यूटीसी बसें', 'AC Volvo, Smart Electric Airport Shuttles & Mussoorie / Haridwar / Chakrata routes.')}
    <div class="card">
      <div class="card-title"><span>💺 Seat Preference &amp; Filter</span><button class="btn btn-emerald btn-sm" data-go-screen="svc_bus_seatmap">🪑 Visual Seat Map →</button></div>
      <div class="tag-cloud" style="margin:0 0 8px;">
        ${types.map(t => `<button class="tag-chip ${curType === t ? 'selected' : ''}" data-svc-bus-type="${escapeHtml(t)}">${escapeHtml(t)}</button>`).join('')}
      </div>
      <div class="inline-row" style="gap:5px;">
        ${['Window 1A', 'Front Aisle 2B', 'Women Row 4W'].map(s => `<button class="chip-btn ${seatPref === s ? 'selected' : ''}" data-svc-bus-seat="${escapeHtml(s)}" style="${seatPref === s ? 'border-color:var(--emerald); color:var(--emerald);' : ''}">${escapeHtml(s)}</button>`).join('')}
      </div>
    </div>

    ${filtered.map(b => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <span class="cp-pref highlight" style="display:inline-block; margin-bottom:4px;">${escapeHtml(b.type)} • ${escapeHtml(seatPref)}</span>
            <div style="font-weight:800; font-size:13.5px;">🚌 ${escapeHtml(b.operator)}</div>
            <div style="font-size:11.5px; color:var(--text-muted); margin-top:2px;">${escapeHtml(b.route)}</div>
            <div style="font-size:11px; color:var(--sky); margin-top:2px;">🕒 ${escapeHtml(b.dep)} • ${escapeHtml(b.dur)} • ${b.seatsLeft} seats left</div>
          </div>
          <strong style="color:var(--emerald); font-size:16px;">₹${b.price}</strong>
        </div>
        <button class="btn btn-primary btn-sm btn-block" data-open-travel-opt="bus|${escapeHtml(b.id)}" style="margin-top:8px;">Select &amp; Book Seat →</button>
      </div>
    `).join('')}

    ${bays.length ? `
      <div class="card">
        <div class="card-title"><span>🚏 ISBT Dehradun Platform Bays</span><button class="btn btn-outline btn-sm" data-go-screen="trv_isbt_guide">Full ISBT Guide</button></div>
        ${bays.slice(0, 3).map(bay => `<div class="place-click-card" data-go-screen="trv_isbt_guide" style="font-size:11.5px; padding:5px 4px; border-bottom:1px dashed var(--border); cursor:pointer;"><strong>${escapeHtml(bay.bay)}:</strong> ${escapeHtml(bay.routes)}</div>`).join('')}
      </div>
    ` : ''}
  `;
}

export function renderSvcTrainHubPage(hub) {
  const trains = hub.app.state.travelCatalog?.train || [];
  const coach = hub.svcTrainFilter || 'All';
  const filters = ['All', 'Chair Car (CC)', 'AC Chair / 2S', 'Sleeper / 3A', 'General / SL'];
  const filtered = trains.filter(t => coach === 'All' || t.type === coach);
  const liveTrains = hub.app.state.cityHubCatalog?.liveAlerts?.trains || [];

  return `
    ${quickSvcTopBar(hub, '🚆 Dehradun (DDN) & Haridwar Rail Hub', 'देहरादून व हरिद्वार ट्रेन टिकट', 'Vande Bharat, Shatabdi, Jan Shatabdi & local Haridwar–Roorkee fast trains.')}
    <div class="card" style="padding:8px 10px; margin-bottom:8px; border-color:rgba(56,189,248,0.4); display:flex; justify-content:space-between; align-items:center; gap:8px;">
      <div style="font-size:11.5px;"><strong>🚆 IRCTC B2B Authorized Rail Desk</strong><div style="color:var(--text-muted); font-size:10.5px;">Partner quotas verify &amp; issue confirmed PNR after checkout.</div></div>
      <button class="btn btn-outline btn-sm" data-go-screen="partner_hub" style="white-space:nowrap;">+ Rail Desk →</button>
    </div>
    <div class="card">
      <div class="card-title"><span>🎟️ Coach Class &amp; PNR Tools</span><div class="inline-row" style="gap:4px;"><button class="btn btn-outline btn-sm" data-go-screen="svc_train_status">🕒 Halts &amp; Tatkal</button><button class="btn btn-outline btn-sm" data-go-screen="trv_pnr_lookup">🔍 PNR</button></div></div>
      <div class="tag-cloud" style="margin:0;">
        ${filters.map(f => `<button class="tag-chip ${coach === f ? 'selected' : ''}" data-svc-train-cls="${escapeHtml(f)}">${escapeHtml(f)}</button>`).join('')}
      </div>
    </div>

    ${filtered.map(t => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <span class="cp-pref highlight" style="display:inline-block; margin-bottom:4px;">${escapeHtml(t.type)}</span>
            <div style="font-weight:800; font-size:13.5px;">🚆 ${escapeHtml(t.operator)}</div>
            <div style="font-size:11.5px; color:var(--text-muted); margin-top:2px;">${escapeHtml(t.route)}</div>
            <div style="font-size:11px; color:var(--sky); margin-top:2px;">🕒 ${escapeHtml(t.dep)} • ${escapeHtml(t.dur)} • ${t.seatsLeft} seats left</div>
          </div>
          <strong style="color:var(--emerald); font-size:16px;">₹${t.price}</strong>
        </div>
        <button class="btn btn-primary btn-sm btn-block" data-open-travel-opt="train|${escapeHtml(t.id)}" style="margin-top:8px;">Book Train Seat →</button>
      </div>
    `).join('')}

    ${liveTrains.length ? `
      <div class="card">
        <div class="card-title"><span>📡 Live DDN Station Board</span><button class="btn btn-outline btn-sm" data-go-screen="trv_train_guide">Quota &amp; Clockroom</button></div>
        ${liveTrains.map(lt => `<div class="place-click-card" data-go-screen="svc_train_status" style="display:flex; justify-content:space-between; font-size:11.5px; padding:6px 4px; border-bottom:1px dashed var(--border); cursor:pointer;"><span><strong>${escapeHtml(lt.number)}</strong> ${escapeHtml(lt.name)}</span><strong style="color:var(--emerald);">${escapeHtml(lt.arrival)} (${escapeHtml(lt.status)})</strong></div>`).join('')}
      </div>
    ` : ''}
  `;
}

export function renderSvcHeliHubPage(hub) {
  const helis = hub.app.state.travelCatalog?.helicopter || [];
  const wt = Number(hub.svcHeliWeight || 72);
  const overweightKg = Math.max(0, wt - 80);
  const weightSurcharge = overweightKg * 150;
  const policies = hub.app.state.cityHubCatalog?.travelPlus?.HELI_AND_WEATHER_POLICY || [];

  return `
    ${quickSvcTopBar(hub, '🚁 Char Dham Helicopter & Valley Joyrides', 'केदारनाथ हेलीकॉप्टर व जॉयराइड्स', 'Sahastradhara Heliport (Dehradun) to Kedarnath, Do Dham VIP & Mussoorie aerial tours.')}
    <div class="card" style="padding:8px 10px; margin-bottom:8px; border-color:rgba(16,185,129,0.4); display:flex; justify-content:space-between; align-items:center; gap:8px;">
      <div style="font-size:11.5px;"><strong>🚁 DGCA / UCADA Operator Charter Tie-Up</strong><div style="color:var(--text-muted); font-size:10.5px;">Kedarnath shuttle seats &amp; Sahastradhara charters sync via manifest check.</div></div>
      <button class="btn btn-emerald btn-sm" data-go-screen="partner_hub" style="white-space:nowrap;">+ Heli Operator →</button>
    </div>
    <div class="card" style="border-color:rgba(56,189,248,0.4);">
      <div class="card-title"><span>⚖️ Heli Weight &amp; Manifest</span><div class="inline-row" style="gap:5px;"><button class="btn btn-emerald btn-sm" data-go-screen="svc_heli_manifest">📋 Manifest Form</button></div></div>
      <div style="font-size:11.5px; color:${overweightKg ? 'var(--amber)' : 'var(--emerald)'}; font-weight:700; margin-bottom:5px;">${overweightKg ? `+₹${weightSurcharge} Overweight (>80 kg)` : 'Standard Weight OK'}</div>
      <div class="inline-row" style="gap:8px; align-items:center;">
        <input class="input" id="inpSvcHeliWeight" type="number" min="35" max="140" value="${wt}" style="max-width:110px;" />
        <span style="font-size:11.5px; color:var(--text-muted);">kg body weight • Max 5 kg soft duffel bag allowed (>80 kg = ₹150/kg DGCA norm).</span>
      </div>
    </div>

    ${helis.map(h => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <span class="cp-pref highlight" style="display:inline-block; margin-bottom:4px;">${escapeHtml(h.type)}</span>
            <div style="font-weight:800; font-size:13.5px;">🚁 ${escapeHtml(h.operator)}</div>
            <div style="font-size:11.5px; color:var(--text-muted); margin-top:2px;">${escapeHtml(h.route)}</div>
            <div style="font-size:11px; color:var(--sky); margin-top:2px;">🕒 ${escapeHtml(h.dep)} • ${escapeHtml(h.dur)} • ${h.seatsLeft} seat(s) left</div>
          </div>
          <strong style="color:var(--emerald); font-size:16px;">₹${h.price.toLocaleString()}</strong>
        </div>
        <button class="btn btn-primary btn-sm btn-block" data-open-travel-opt="helicopter|${escapeHtml(h.id)}" style="margin-top:8px;">Book Heli Seat →</button>
      </div>
    `).join('')}

    ${policies.length ? `
      <div class="card">
        <div class="card-title"><span>🌦️ Weather Refund &amp; Biometric Norms</span><button class="btn btn-outline btn-sm" data-go-screen="exp_chardham">Char Dham Guide</button></div>
        ${policies.map(p => `<div class="place-click-card" data-go-screen="trv_refund_policy" style="font-size:11.5px; padding:5px 4px; border-bottom:1px dashed var(--border); cursor:pointer;"><strong>${escapeHtml(p.title)}:</strong> <span style="color:var(--text-muted);">${escapeHtml(p.desc)}</span></div>`).join('')}
      </div>
    ` : ''}
  `;
}

export function renderSvcHotelHubPage(hub) {
  const hotels = hub.app.state.travelCatalog?.hotel || [];
  const belt = hub.svcHotelFilter || 'All';
  const filters = ['All', 'Budget Family', 'Hospital Stay', 'Student Stay', 'Hill Boutique'];
  const qStr = String(hub.bdQuery?.q || '').trim();
  const qLower = qStr.toLowerCase();
  const filtered = hotels.filter(h => {
    if (belt !== 'All' && h.type !== belt) return false;
    if (qLower && !`${h.operator} ${h.route} ${h.type}`.toLowerCase().includes(qLower)) return false;
    return true;
  });

  const resProv = String(hub.bdHotelRes?.provider || '');
  const isLiveHotels = resProv.startsWith('booking_demand_v3_3') || resProv.startsWith('hotelbeds_');
  const liveLabel = resProv.startsWith('hotelbeds_') ? 'Hotelbeds Live' : (resProv.startsWith('booking_demand_v3_3') ? 'v3.3 Live' : 'Sandbox API');
  const sym = (c) => (c === 'EUR' ? '€' : c === 'USD' ? '$' : c === 'GBP' ? '£' : '₹');

  return `
    ${quickSvcTopBar(hub, '🏨 Live Hotel Search & Stays', 'लाइव होटल सर्च और बुकिंग', 'Search hotels via connected Hotelbeds / Booking.com API or book verified Dehradun stays.')}

    <div class="card" style="border-color:rgba(16,185,129,0.55); box-shadow:0 4px 18px rgba(16,185,129,0.08);">
      <div class="card-title"><span>🔍 Live Hotel Search (Hotelbeds / Booking.com API)</span><span class="status-pill ${isLiveHotels ? 'completed' : 'searching'}">${hub.bdHotelRes ? liveLabel : 'Connected'}</span></div>
      <form id="frmBookingDemand" style="display:flex; flex-direction:column; gap:7px;">
        <div class="hub-search-wrap" style="margin-bottom:2px;">
          <span class="hub-search-ico">🔍</span>
          <input class="input hub-search-input" id="inpLiveHotelSearch" value="${escapeHtml(qStr)}" placeholder="City, area ya hotel search karein (e.g. Dehradun, Mussoorie, Rishikesh, Rajpur Rd)..." autocomplete="off" />
        </div>
        <div class="quick-chips" style="margin:0;">
          ${[
            ['dehradun', 'Dehradun', '📍 Dehradun'],
            ['mussoorie', 'Mussoorie', '🏔️ Mussoorie'],
            ['rishikesh', 'Rishikesh', '🌊 Rishikesh'],
            ['haridwar', 'Haridwar', '🪔 Haridwar'],
            ['amsterdam_sandbox', 'Amsterdam', '🧪 Sandbox Test']
          ].map(([cityVal, qVal, lbl]) => `<button type="button" class="chip-btn ${(hub.bdQuery?.city === cityVal) ? 'selected' : ''}" data-bd-preset="${cityVal}|${qVal}">${lbl}</button>`).join('')}
        </div>
        <div class="inline-row">
          <div style="flex:1;">
            <label class="loc-label">Region</label>
            <select class="input" id="bdCity">
              ${[['dehradun', 'Dehradun'], ['mussoorie', 'Mussoorie'], ['rishikesh', 'Rishikesh'], ['haridwar', 'Haridwar'], ['amsterdam_sandbox', 'Amsterdam (Sandbox Test)']].map(([v, l]) => `<option value="${v}" ${(hub.bdQuery?.city || 'dehradun') === v ? 'selected' : ''}>${l}</option>`).join('')}
            </select>
          </div>
          <div style="flex:0.7;">
            <label class="loc-label">Adults</label>
            <input class="input" id="bdAdults" type="number" min="1" max="8" value="${Number(hub.bdQuery?.adults || 2)}" />
          </div>
          <div style="flex:0.7;">
            <label class="loc-label">Rooms</label>
            <input class="input" id="bdRooms" type="number" min="1" max="4" value="${Number(hub.bdQuery?.rooms || 1)}" />
          </div>
        </div>
        <div class="inline-row">
          <div style="flex:1;"><label class="loc-label">Check-in</label><input class="input" id="bdIn" type="date" value="${escapeHtml(hub.bdQuery?.checkin || new Date(Date.now() + 86400000).toISOString().slice(0, 10))}" required /></div>
          <div style="flex:1;"><label class="loc-label">Check-out</label><input class="input" id="bdOut" type="date" value="${escapeHtml(hub.bdQuery?.checkout || new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10))}" required /></div>
        </div>
        <button class="btn btn-primary btn-block" type="submit">🔍 Search Live Hotels (Connected API) →</button>
      </form>
      ${hub.bdHotelRes ? `
        <div style="margin-top:9px; border-top:1px solid var(--border); padding-top:8px;">
          ${hub.bdHotelRes.error ? `<div style="padding:7px 9px; border-radius:8px; background:rgba(244,63,94,0.12); border:1px solid rgba(244,63,94,0.35); color:#fda4af; font-size:11.5px; margin-bottom:6px;">⚠️ <strong>Live Hotel API Error:</strong> ${escapeHtml(hub.bdHotelRes.error)}</div>` : ''}
          ${hub.bdHotelRes.warning ? `<div style="padding:7px 9px; border-radius:8px; background:rgba(245,158,11,0.12); border:1px solid rgba(245,158,11,0.35); color:#fcd34d; font-size:11.5px; margin-bottom:6px;">🔑 ${escapeHtml(hub.bdHotelRes.warning)}</div>` : ''}
          <div style="font-size:11px; color:var(--text-muted); margin-bottom:5px;">Showing ${hub.bdHotelRes.hotels?.length || 0} live stays for <strong>${escapeHtml(hub.bdHotelRes.query || hub.bdHotelRes.city)}</strong> (${escapeHtml(hub.bdHotelRes.checkin)} → ${escapeHtml(hub.bdHotelRes.checkout)}) • Provider: <strong>${escapeHtml(hub.bdHotelRes.provider)}</strong></div>
          ${(hub.bdHotelRes.hotels || []).length === 0 ? `<div style="font-size:12px; color:var(--text-muted);">No availability found for selected dates.</div>` : hub.bdHotelRes.hotels.map(bh => `
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:7px 0; border-bottom:1px dashed var(--border); font-size:12px;">
              <div>
                <strong>🏨 ${escapeHtml(bh.name)}</strong>
                <div style="font-size:10.5px; color:var(--text-muted);">📍 ${escapeHtml(bh.address)} ${bh.reviewScore ? `• ★ ${bh.reviewScore}/10` : ''}</div>
              </div>
              <div style="text-align:right; flex-shrink:0;">
                <strong style="color:var(--emerald); font-size:14px;">${sym(bh.currency)}${Number(bh.price || 0).toLocaleString()}</strong>
                <div><a class="btn btn-emerald btn-sm" href="${escapeHtml(bh.url)}" target="_blank" rel="noopener" style="margin-top:3px; text-decoration:none;">Book →</a></div>
              </div>
            </div>
          `).join('')}
        </div>
      ` : ''}
    </div>

    <div class="card">
      <div class="card-title"><span>🏨 Verified Local Dehradun &amp; Partner Stays (${filtered.length})</span><div class="inline-row" style="gap:4px;"><button class="btn btn-outline btn-sm" data-go-screen="svc_hotel_compare">⚖️ Compare</button><button class="btn btn-outline btn-sm" data-go-screen="trv_hourly_stays">🕒 Hourly</button></div></div>
      <div class="tag-cloud" style="margin:0;">
        ${filters.map(f => `<button class="tag-chip ${belt === f ? 'selected' : ''}" data-svc-hotel-type="${escapeHtml(f)}">${escapeHtml(f)}</button>`).join('')}
      </div>
    </div>

    ${filtered.length === 0 ? `<div class="card" style="font-size:12px; color:var(--text-muted);">No local partner stay matched "${escapeHtml(qStr)}" — check Booking.com live results above or tap "All".</div>` : filtered.map(ht => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <span class="cp-pref highlight" style="display:inline-block; margin-bottom:4px;">${escapeHtml(ht.type)}</span>
            <div style="font-weight:800; font-size:13.5px;">🏨 ${escapeHtml(ht.operator)}</div>
            <div style="font-size:11.5px; color:var(--text-muted); margin-top:2px;">📍 ${escapeHtml(ht.route)}</div>
            <div style="font-size:11px; color:var(--sky); margin-top:2px;">🕒 ${escapeHtml(ht.dep)} • ${escapeHtml(ht.dur)} • Pay at Hotel Available</div>
          </div>
          <strong style="color:var(--emerald); font-size:16px;">₹${ht.price}</strong>
        </div>
        <button class="btn btn-primary btn-sm btn-block" data-open-travel-opt="hotel|${escapeHtml(ht.id)}" style="margin-top:8px;">Select Room &amp; Book →</button>
      </div>
    `).join('')}

    <div class="card" style="border-color:rgba(56,189,248,0.4);">
      <div class="card-title"><span>🌍 Live Hotel Deals (Travelpayouts)</span><button class="btn btn-outline btn-sm" data-load-tp-deals="1">🔄 Refresh</button></div>
      ${hub.tpHotelDeals?.length ? hub.tpHotelDeals.map(d => `
        <a href="${escapeHtml(d.partnerUrl)}" target="_blank" rel="noopener" class="place-click-card" style="display:flex; justify-content:space-between; align-items:center; padding:7px 4px; border-bottom:1px dashed var(--border); text-decoration:none; color:inherit; font-size:12px;">
          <div><strong>${escapeHtml(d.title)}</strong><div style="font-size:10.5px; color:var(--text-muted);">${escapeHtml(d.badge)} ${d.monetized ? '• Partner Tracked ✓' : ''}</div></div>
          <span style="color:var(--emerald); font-weight:800;">Open →</span>
        </a>
      `).join('') : `
        <div style="font-size:11.5px; color:var(--text-muted); margin-bottom:7px;">Dehradun, Mussoorie, Rishikesh aur Haridwar ke live global hotel rates dekhein.</div>
        <button class="btn btn-emerald btn-sm btn-block" data-load-tp-deals="1">🌍 Load Live Hotel Rates →</button>
      `}
    </div>

    <div class="inline-row" style="gap:6px;">
      <button class="btn btn-outline btn-sm" data-go-screen="trv_workation_pets" style="flex:1;">💻 Workation &amp; Pet Stays</button>
      <button class="btn btn-outline btn-sm" data-go-screen="trv_stay_checklist" style="flex:1;">🔑 Check-In Rules</button>
    </div>
  `;
}

export function bindQuickServiceEvents(hub) {
  hub.container.querySelector('#inpSvcCpSearch')?.addEventListener('input', (e) => {
    hub.svcCpQuery = e.target.value;
    hub.render();
    const el = hub.container.querySelector('#inpSvcCpSearch');
    if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
  });
  hub.container.querySelector('#btnSvcCpLadies')?.addEventListener('click', () => { hub.svcCpLadies = !hub.svcCpLadies; hub.render(); });
  hub.container.querySelectorAll('[data-svc-cp-corr]').forEach(btn => btn.addEventListener('click', () => { hub.svcCpQuery = btn.dataset.svcCpCorr; hub.render(); }));
  hub.container.querySelector('#btnSvcCpReset')?.addEventListener('click', () => { hub.svcCpQuery = ''; hub.svcCpLadies = false; hub.render(); });
  hub.container.querySelector('#btnSvcCpFullMap')?.addEventListener('click', () => { hub.app.carpoolCtrl.subTab = 'search'; hub.app.setMode('carpool'); });
  ['#btnSvcCpPublish', '#btnSvcCpPublish2'].forEach(sel => {
    hub.container.querySelector(sel)?.addEventListener('click', () => { hub.app.carpoolCtrl.subTab = 'publish'; hub.app.setMode('carpool'); });
  });

  hub.container.querySelector('#btnSvcCabLiveMap')?.addEventListener('click', () => { hub.app.setMode('rider'); });
  hub.container.querySelectorAll('[data-svc-bus-type]').forEach(btn => btn.addEventListener('click', () => { hub.svcBusFilter = btn.dataset.svcBusType; hub.render(); }));
  hub.container.querySelectorAll('[data-svc-bus-seat]').forEach(btn => btn.addEventListener('click', () => { hub.svcBusSeat = btn.dataset.svcBusSeat; hub.render(); }));
  hub.container.querySelectorAll('[data-svc-train-cls]').forEach(btn => btn.addEventListener('click', () => { hub.svcTrainFilter = btn.dataset.svcTrainCls; hub.render(); }));
  hub.container.querySelector('#inpSvcHeliWeight')?.addEventListener('input', (e) => {
    hub.svcHeliWeight = e.target.value;
    hub.render();
    const el = hub.container.querySelector('#inpSvcHeliWeight');
    if (el) { el.focus(); }
  });
  hub.container.querySelectorAll('[data-svc-hotel-type]').forEach(btn => btn.addEventListener('click', () => { hub.svcHotelFilter = btn.dataset.svcHotelType; hub.render(); }));

  hub.container.querySelector('#selSeatMapBus')?.addEventListener('change', (e) => {
    hub.svcBusSelectedId = e.target.value;
    hub.render();
  });
  hub.container.querySelectorAll('[data-volvo-seat]').forEach(btn => {
    btn.addEventListener('click', () => {
      const seat = btn.dataset.volvoSeat;
      if (!Array.isArray(hub.svcBusPickedSeats)) hub.svcBusPickedSeats = ['1A'];
      const idx = hub.svcBusPickedSeats.indexOf(seat);
      if (idx >= 0) hub.svcBusPickedSeats.splice(idx, 1);
      else if (hub.svcBusPickedSeats.length < 6) hub.svcBusPickedSeats.push(seat);
      else hub.app.toast('Max 6 seats per booking.', 'warn');
      hub.render();
    });
  });
  hub.container.querySelector('#btnSeatMapBook')?.addEventListener('click', () => {
    const buses = hub.app.state.travelCatalog?.bus || [];
    const bus = buses.find(b => b.id === (hub.svcBusSelectedId || 'bus_1')) || buses[0];
    const seats = hub.svcBusPickedSeats?.length ? hub.svcBusPickedSeats : ['1A'];
    if (!bus) return;
    hub.travelSeats = seats.length;
    hub.checkoutItem = {
      optionId: bus.id,
      serviceType: 'bus',
      title: `${bus.operator} (Seats: ${seats.join(', ')})`,
      routeSummary: `${bus.route} (${bus.dep} • ${bus.type})`,
      unitPrice: bus.price
    };
    hub.navigate('checkout');
  });

  hub.container.querySelectorAll('[data-train-halt-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      hub.svcTrainHaltId = btn.dataset.trainHaltId;
      hub.render();
    });
  });

  hub.container.querySelector('#frmHeliManifest')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const heliId = hub.container.querySelector('#hmHeliOpt')?.value || 'heli_1';
    const helis = hub.app.state.travelCatalog?.helicopter || [];
    const heli = helis.find(h => h.id === heliId) || helis[0];
    if (!heli) return;
    const p1Name = hub.container.querySelector('#hmName1')?.value?.trim();
    const p1Age = Number(hub.container.querySelector('#hmAge1')?.value || 32);
    const p1Wt = Number(hub.container.querySelector('#hmWt1')?.value || 70);
    const p1Pass = hub.container.querySelector('#hmPass1')?.value?.trim();
    const p2Name = hub.container.querySelector('#hmName2')?.value?.trim();
    const p2Wt = Number(hub.container.querySelector('#hmWt2')?.value || 0);
    const totalWt = p1Wt + (p2Name ? p2Wt : 0);
    const seats = p2Name ? 2 : 1;
    hub.heliManifest = { p1Name, p1Age, p1Wt, p1Pass, p2Name, p2Wt, totalWt };
    hub.travelSeats = seats;
    hub.checkoutItem = {
      optionId: heli.id,
      serviceType: 'helicopter',
      title: `${heli.operator} (Manifest: ${totalWt} kg)`,
      routeSummary: `${heli.route} • Yatra Pass: ${p1Pass}`,
      unitPrice: heli.price,
      fulfillmentMode: 'charter_inquiry',
      manifest: hub.heliManifest
    };
    hub.app.toast(`🚁 DGCA Manifest Verified (${seats} Pax • ${totalWt} kg)!`);
    hub.navigate('checkout');
  });

  const runFlightSearch = async (orig, dest, dep, directOnly) => {
    try {
      hub.tpFlightQuery = { origin: orig, destination: dest, departureAt: dep, direct: directOnly };
      const qs = new URLSearchParams({ origin: orig, destination: dest, departureAt: dep || '', direct: directOnly ? 'true' : 'false' });
      hub.tpFlightRes = await API.getTravelFlights(qs.toString());
      hub.render();
    } catch (err) {
      hub.app.toast(err.message, 'error');
    }
  };
  hub.container.querySelector('#frmTpFlights')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const orig = hub.container.querySelector('#tpOrig')?.value || 'DEL';
    const dest = hub.container.querySelector('#tpDest')?.value || 'DED';
    const dep = hub.container.querySelector('#tpDep')?.value || '';
    const directOnly = Boolean(hub.container.querySelector('#tpDirect')?.checked);
    runFlightSearch(orig, dest, dep, directOnly);
  });
  hub.container.querySelectorAll('[data-tp-route]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [orig, dest] = btn.dataset.tpRoute.split('|');
      const dep = hub.container.querySelector('#tpDep')?.value || hub.tpFlightQuery?.departureAt || new Date().toISOString().slice(0, 7);
      const directOnly = Boolean(hub.container.querySelector('#tpDirect')?.checked);
      runFlightSearch(orig, dest, dep, directOnly);
    });
  });
  hub.container.querySelectorAll('[data-load-tp-deals]').forEach(btn => {
    btn.addEventListener('click', async () => {
      try {
        const res = await API.getTravelpayoutsDeals();
        hub.tpHotelDeals = res.deals || [];
        hub.render();
        hub.app.toast(res.monetizedApi ? '🌍 Live Travelpayouts hotel links loaded!' : '🌍 Live hotel links loaded!');
      } catch (err) { hub.app.toast(err.message, 'error'); }
    });
  });

  const runBookingHotelSearch = async ({ q, city, adults, rooms, checkin, checkout }) => {
    try {
      hub.bdQuery = { q, city, adults, rooms, checkin, checkout };
      const qs = new URLSearchParams({ q: q || '', city, adults: String(adults), rooms: String(rooms), checkin, checkout });
      hub.bdHotelRes = await API.searchBookingHotels(qs.toString());
      hub.render();
      hub.app.toast(`🏨 Found ${hub.bdHotelRes.hotels?.length || 0} stays for "${hub.bdHotelRes.query || hub.bdHotelRes.city}"!`);
    } catch (err) { hub.app.toast(err.message, 'error'); }
  };

  hub.container.querySelectorAll('[data-bd-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [city, qVal] = btn.dataset.bdPreset.split('|');
      const adults = Number(hub.container.querySelector('#bdAdults')?.value || 2);
      const rooms = Number(hub.container.querySelector('#bdRooms')?.value || 1);
      const checkin = hub.container.querySelector('#bdIn')?.value || new Date(Date.now() + 86400000).toISOString().slice(0, 10);
      const checkout = hub.container.querySelector('#bdOut')?.value || new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10);
      runBookingHotelSearch({ q: qVal, city, adults, rooms, checkin, checkout });
    });
  });

  hub.container.querySelector('#frmBookingDemand')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const q = hub.container.querySelector('#inpLiveHotelSearch')?.value?.trim() || '';
    const city = hub.container.querySelector('#bdCity')?.value || 'dehradun';
    const adults = Number(hub.container.querySelector('#bdAdults')?.value || 2);
    const rooms = Number(hub.container.querySelector('#bdRooms')?.value || 1);
    const checkin = hub.container.querySelector('#bdIn')?.value || '';
    const checkout = hub.container.querySelector('#bdOut')?.value || '';
    await runBookingHotelSearch({ q, city, adults, rooms, checkin, checkout });
  });
}

export function renderSvcBusSeatmapPage(hub) {
  const buses = hub.app.state.travelCatalog?.bus || [];
  const selectedId = hub.svcBusSelectedId || buses[0]?.id || 'bus_1';
  const bus = buses.find(b => b.id === selectedId) || buses[0];
  const picked = Array.isArray(hub.svcBusPickedSeats) && hub.svcBusPickedSeats.length ? hub.svcBusPickedSeats : ['1A'];
  const occupied = new Set(['1B', '2C', '4A', '5D', '6B']);
  const ladiesOnly = new Set(['2A', '2B']);
  const rows = [1, 2, 3, 4, 5, 6];
  const cols = ['A', 'B', 'AISLE', 'C', 'D'];
  const totalEst = (bus?.price || 95) * picked.length;

  return `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="svc_bus_hub">← Bus Hub</button>
      <button class="btn btn-outline btn-sm" data-go-screen="trv_isbt_guide">ISBT Bays</button>
    </div>
    <div class="section-heading">🪑 Interactive Volvo 2×2 Seat Map</div>
    <div class="section-sub">Select bus &amp; tap Window / Ladies / Aisle seats to book directly.</div>

    <div class="card">
      <select class="input" id="selSeatMapBus" style="margin-bottom:8px;">
        ${buses.map(b => `<option value="${escapeHtml(b.id)}" ${b.id === selectedId ? 'selected' : ''}>${escapeHtml(b.operator)} — ${escapeHtml(b.route)} (₹${b.price})</option>`).join('')}
      </select>
      <div style="display:flex; gap:10px; font-size:11px; color:var(--text-muted); margin-bottom:10px; flex-wrap:wrap;">
        <span>⬜ Available</span><span style="color:var(--emerald);">🟩 Selected</span><span style="color:#f472b6;">🩷 Ladies Row</span><span>⬛ Occupied</span>
      </div>
      <div style="background:var(--surface); border:1px solid var(--border); border-radius:12px; padding:10px;">
        <div style="text-align:right; font-size:11px; color:var(--text-dim); margin-bottom:8px; border-bottom:1px dashed var(--border); padding-bottom:4px;">🚌 Steering / Captain Front</div>
        ${rows.map(r => `
          <div style="display:grid; grid-template-columns:1fr 1fr 22px 1fr 1fr; gap:6px; margin-bottom:6px; align-items:center;">
            ${cols.map(c => {
              if (c === 'AISLE') return `<div style="text-align:center; font-size:10px; color:var(--text-dim);">${r}</div>`;
              const code = `${r}${c}`;
              const isOcc = occupied.has(code);
              const isSel = picked.includes(code);
              const isLad = ladiesOnly.has(code);
              const bg = isOcc ? 'rgba(100,116,139,0.22)' : isSel ? 'var(--emerald-soft)' : isLad ? 'rgba(244,114,182,0.16)' : 'transparent';
              const br = isSel ? 'var(--emerald)' : isLad ? '#f472b6' : 'var(--border)';
              return `<button class="btn btn-sm" ${isOcc ? 'disabled' : `data-volvo-seat="${code}"`} style="padding:7px 4px; font-size:11px; background:${bg}; border:1px solid ${br}; color:${isOcc ? 'var(--text-dim)' : 'var(--text)'};">${code}${isLad ? ' 👩' : ''}</button>`;
            }).join('')}
          </div>
        `).join('')}
      </div>
    </div>

    <div class="card" style="border-color:rgba(16,185,129,0.45);">
      <div class="kv-row"><span>Selected Seats (${picked.length})</span><strong>${escapeHtml(picked.join(', '))}</strong></div>
      <div class="kv-row total"><span>Seat Subtotal</span><span style="color:var(--emerald);">₹${totalEst}</span></div>
      <button class="btn btn-primary btn-block" id="btnSeatMapBook" style="margin-top:8px;">Proceed to Checkout →</button>
    </div>
  `;
}

export function renderSvcTrainStatusPage(hub) {
  const schedules = {
    '12017': {
      name: '12017 Dehradun – New Delhi Shatabdi Express',
      days: 'Daily • AC Chair & Executive Class',
      halts: [
        ['Dehradun (DDN)', '05:00 PM dep', 'Platform 1'],
        ['Haridwar Jn (HW)', '06:22 PM', '4 min halt'],
        ['Roorkee (RK)', '07:03 PM', '2 min halt'],
        ['Saharanpur (SRE)', '07:45 PM', '5 min halt'],
        ['New Delhi (NDLS)', '10:50 PM arr', 'Terminus']
      ]
    },
    '22457': {
      name: '22457 Anand Vihar – Dehradun Vande Bharat',
      days: 'All Days Except Wed • CC / EC',
      halts: [
        ['Dehradun (DDN)', '07:00 AM dep', 'Platform 1'],
        ['Haridwar Jn (HW)', '08:04 AM', '4 min halt'],
        ['Roorkee (RK)', '08:42 AM', '2 min halt'],
        ['Meerut City (MTC)', '09:38 AM', '2 min halt'],
        ['Anand Vihar (ANVT)', '11:45 AM arr', 'Terminus']
      ]
    },
    '12056': {
      name: '12056 DDN – NDLS Jan Shatabdi Express',
      days: 'Daily • 2S / AC Chair Car',
      halts: [
        ['Dehradun (DDN)', '05:00 AM dep', 'Platform 2'],
        ['Haridwar Jn (HW)', '06:15 AM', '5 min halt'],
        ['Roorkee (RK)', '06:58 AM', '2 min halt'],
        ['Ghaziabad (GZB)', '10:25 AM', '2 min halt'],
        ['New Delhi (NDLS)', '11:10 AM arr', 'Terminus']
      ]
    }
  };
  const activeId = hub.svcTrainHaltId || '22457';
  const cur = schedules[activeId] || schedules['22457'];
  const nowH = new Date().getHours();
  const tatkalMsg = nowH < 10 ? `AC Tatkal opens today at 10:00 AM (${10 - nowH} hr left)` : nowH === 10 ? 'AC Tatkal LIVE now (10-11 AM)! Next Sleeper @ 11:00 AM' : 'Next Tatkal Cycle: Tomorrow 10:00 AM (AC) / 11:00 AM (SL)';

  return `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="svc_train_hub">← Train Hub</button>
      <button class="btn btn-outline btn-sm" data-go-screen="trv_pnr_lookup">🔍 PNR Status</button>
    </div>
    <div class="section-heading">🕒 Live Train Halts &amp; Tatkal Window</div>
    <div class="section-sub">Check station stop timings from Dehradun Junction (DDN) &amp; Tatkal booking schedule.</div>

    <div class="card" style="border-color:rgba(245,158,11,0.45); background:var(--amber-soft);">
      <div style="font-weight:800; font-size:12.5px; color:var(--amber);">⚡ IRCTC Tatkal Window Alert</div>
      <div style="font-size:11.5px; margin-top:3px;">${escapeHtml(tatkalMsg)}</div>
    </div>

    <div class="mood-strip" style="margin-bottom:9px;">
      ${Object.keys(schedules).map(id => `<button class="mood-pill ${activeId === id ? 'active' : ''}" data-train-halt-id="${id}">🚆 ${id}</button>`).join('')}
    </div>

    <div class="card">
      <div class="card-title"><span>${escapeHtml(cur.name)}</span></div>
      <div style="font-size:11px; color:var(--sky); margin-bottom:8px;">${escapeHtml(cur.days)}</div>
      ${cur.halts.map(([stn, tm, note]) => `
        <div style="display:flex; justify-content:space-between; align-items:center; padding:7px 0; border-bottom:1px dashed var(--border); font-size:12px;">
          <div><strong>${escapeHtml(stn)}</strong><div style="font-size:10.5px; color:var(--text-muted);">${escapeHtml(note)}</div></div>
          <strong style="color:var(--emerald);">${escapeHtml(tm)}</strong>
        </div>
      `).join('')}
      <button class="btn btn-primary btn-sm btn-block" data-go-screen="svc_train_hub" style="margin-top:8px;">Select Coach &amp; Book Seat →</button>
    </div>
  `;
}

export function renderSvcHeliManifestPage(hub) {
  const helis = hub.app.state.travelCatalog?.helicopter || [];
  return `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="svc_heli_hub">← Heli Hub</button>
      <button class="btn btn-outline btn-sm" data-go-screen="med_altitude_firstaid">⛰️ AMS First-Aid</button>
    </div>
    <div class="section-heading">📋 DGCA Heli Passenger Manifest</div>
    <div class="section-sub">Required weight &amp; Biometric Yatra Pass verification before Sahastradhara Heliport boarding.</div>

    <form class="card" id="frmHeliManifest" style="display:flex; flex-direction:column; gap:8px;">
      <label class="loc-label">Select Helicopter Charter / Route</label>
      <select class="input" id="hmHeliOpt">
        ${helis.map(h => `<option value="${escapeHtml(h.id)}">${escapeHtml(h.operator)} — ₹${h.price.toLocaleString()}</option>`).join('')}
      </select>
      <div class="card-title" style="margin-top:4px;"><span>Passenger 1 (Primary)</span></div>
      <input class="input" id="hmName1" value="${escapeHtml(hub.app.getCurrentUser()?.name || 'Rahul Sharma')}" placeholder="Full Name as on Aadhaar" required />
      <div class="inline-row" style="gap:6px;">
        <input class="input" id="hmAge1" type="number" min="2" max="90" value="32" placeholder="Age" required />
        <input class="input" id="hmWt1" type="number" min="15" max="135" value="72" placeholder="Body Weight (kg)" required />
      </div>
      <input class="input" id="hmPass1" value="UK-YATRA-2026-8841" placeholder="Biometric Yatra Registration ID" required />
      <div class="card-title" style="margin-top:4px;"><span>Passenger 2 (Optional Co-Flyer)</span></div>
      <div class="inline-row" style="gap:6px;">
        <input class="input" id="hmName2" placeholder="Co-Flyer Name (Leave blank for 1 Pax)" />
        <input class="input" id="hmWt2" type="number" min="15" max="135" placeholder="Wt kg" style="max-width:95px;" />
      </div>
      <button class="btn btn-emerald btn-block" type="submit">Verify Cabin Weight &amp; Book Heli →</button>
    </form>
  `;
}

export function renderSvcHotelComparePage(hub) {
  const hotels = hub.app.state.travelCatalog?.hotel || [];
  const details = {
    htl_1: { belt: 'Station / Clock Tower', hourly: '₹499 (4 hr)', early: 'Free after 9 AM', payHotel: 'Yes' },
    htl_2: { belt: 'Max Hospital (300m)', hourly: '₹599 (4 hr)', early: '24x7 Flexi Check-in', payHotel: 'Yes' },
    htl_3: { belt: 'UPES Bidholi Gate', hourly: 'Daily / Monthly', early: 'Free before 11 AM', payHotel: 'Yes' },
    htl_4: { belt: 'Rajpur / Mussoorie Rd', hourly: 'N/A (Full Night)', early: '₹400 Early Fee', payHotel: 'Yes' }
  };
  return `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="svc_hotel_hub">← Hotels Hub</button>
      <button class="btn btn-outline btn-sm" data-go-screen="trv_hourly_stays">🕒 Hourly Lockers</button>
    </div>
    <div class="section-heading">⚖️ Dehradun Stays Side-by-Side Compare</div>
    <div class="section-sub">Compare distance belt, hourly rates, early check-in rules &amp; Pay at Hotel across top properties.</div>
    ${hotels.map(ht => {
      const d = details[ht.id] || { belt: 'Dehradun City', hourly: 'Available', early: 'Standard', payHotel: 'Yes' };
      return `
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:5px;">
            <strong style="font-size:13.5px;">🏨 ${escapeHtml(ht.operator)}</strong>
            <strong style="color:var(--emerald); font-size:15px;">₹${ht.price}/nt</strong>
          </div>
          <div class="kv-row muted"><span>Zone / Belt</span><strong>${escapeHtml(d.belt)}</strong></div>
          <div class="kv-row muted"><span>Hourly Freshen-up</span><span>${escapeHtml(d.hourly)}</span></div>
          <div class="kv-row muted"><span>Early Check-In</span><span style="color:var(--sky);">${escapeHtml(d.early)}</span></div>
          <div class="kv-row muted"><span>Pay at Hotel</span><strong>${escapeHtml(d.payHotel)}</strong></div>
          <button class="btn btn-primary btn-sm btn-block" data-open-travel-opt="hotel|${escapeHtml(ht.id)}" style="margin-top:8px;">Select &amp; Book This Stay →</button>
        </div>
      `;
    }).join('')}
  `;
}

export function renderSvcFlightHubPage(hub) {
  const q = hub.tpFlightQuery || { origin: 'DEL', destination: 'DED', departureAt: new Date().toISOString().slice(0, 7), direct: false };
  const res = hub.tpFlightRes || null;
  const flights = res?.flights || [];
  const presets = [
    ['DEL', 'DED', 'Delhi → Dehradun'],
    ['BOM', 'DED', 'Mumbai → Dehradun'],
    ['BLR', 'DED', 'Bengaluru → Dehradun'],
    ['HYD', 'DED', 'Hyderabad → Dehradun'],
    ['DED', 'DEL', 'Dehradun → Delhi']
  ];

  return `
    ${quickSvcTopBar(hub, '✈️ Jolly Grant Airport (DED) Flights', 'देहरादून फ्लाइट टिकट (Travelpayouts)', 'Search live Aviasales / Travelpayouts airfares to & from Dehradun (DED).')}
    <div class="card">
      <div class="card-title"><span>🔍 Search Dehradun Flights</span><span class="status-pill ${res?.provider === 'travelpayouts' ? 'completed' : 'searching'}">${res ? (res.provider === 'travelpayouts' ? 'Travelpayouts Live' : 'Sandbox Estimates') : 'Ready'}</span></div>
      <div class="quick-chips" style="margin:0 0 8px;">
        ${presets.map(([o, d, lbl]) => `<button type="button" class="chip-btn" data-tp-route="${o}|${d}">${lbl}</button>`).join('')}
      </div>
      <form id="frmTpFlights" style="display:flex; flex-direction:column; gap:7px;">
        <div class="inline-row">
          <div style="flex:1;"><label class="loc-label">From (IATA)</label><input class="input" id="tpOrig" value="${escapeHtml(q.origin)}" maxlength="3" style="text-transform:uppercase;" required /></div>
          <div style="flex:1;"><label class="loc-label">To (IATA)</label><input class="input" id="tpDest" value="${escapeHtml(q.destination)}" maxlength="3" style="text-transform:uppercase;" required /></div>
          <div style="flex:1.2;"><label class="loc-label">Month / Date</label><input class="input" id="tpDep" value="${escapeHtml(q.departureAt || '')}" placeholder="YYYY-MM" /></div>
        </div>
        <label style="display:flex; align-items:center; gap:6px; font-size:12px; cursor:pointer;"><input type="checkbox" id="tpDirect" ${q.direct ? 'checked' : ''} /> Non-stop flights only</label>
        <button class="btn btn-primary btn-block" type="submit">✈️ Search Live Airfares →</button>
      </form>
    </div>

    ${res ? `
      <div class="card">
        <div class="card-title"><span>🎫 ${escapeHtml(res.origin)} → ${escapeHtml(res.destination)} (${flights.length})</span><button class="btn btn-outline btn-sm" data-hub-cab="n_airport">🚕 Airport Cab (₹699)</button></div>
        ${flights.length === 0 ? `<div style="font-size:12px; color:var(--text-muted);">No direct cached flights found for this date — uncheck "Non-stop" or try another month.</div>` : flights.map(f => `
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:8px 0; border-bottom:1px solid var(--border); font-size:12px;">
            <div>
              <strong>✈️ ${escapeHtml(f.flightNumber)} (${escapeHtml(f.origin)} → ${escapeHtml(f.destination)})</strong>
              <div style="font-size:11px; color:var(--text-muted);">${escapeHtml(String(f.departureAt).slice(0, 16).replace('T', ' '))} • ${f.transfers === 0 ? 'Non-stop' : `${f.transfers} stop`} ${f.durationMin ? `• ${f.durationMin}m` : ''}</div>
            </div>
            <div style="text-align:right; flex-shrink:0;">
              <strong style="color:var(--emerald); font-size:15px;">₹${Number(f.price || 0).toLocaleString()}</strong>
              <div><a class="btn btn-emerald btn-sm" href="${escapeHtml(f.bookingUrl)}" target="_blank" rel="noopener" style="margin-top:3px; text-decoration:none;">Book →</a></div>
            </div>
          </div>
        `).join('')}
      </div>
    ` : ''}
  `;
}
