import { API } from '../../core/apiClient.js?v=35';
import { escapeHtml } from '../../core/utils.js?v=4';

export function downloadReceiptHtml(title, rows, code) {
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><title>${escapeHtml(title)} — Dehradun Junction</title>
<style>body{font-family:Inter,Segoe UI,sans-serif;max-width:540px;margin:32px auto;padding:20px;color:#0f172a;background:#f8fafc;}
.box{background:#fff;border:1px solid #cbd5e1;border-radius:12px;padding:20px;}
h2{margin:0 0 4px;font-size:18px;} .sub{color:#475569;font-size:12px;margin-bottom:14px;}
.row{display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px dashed #e2e8f0;font-size:13px;}
.row:last-child{border-bottom:none;} .tot{font-weight:800;font-size:15px;color:#059669;}
</style></head><body>
<div class="box">
<h2>⚡ Dehradun Junction — Official Receipt</h2>
<div class="sub">Ref: ${escapeHtml(code || 'DJ-LOCAL')} • Dehradun, Uttarakhand</div>
${rows.map(([k, v, cls]) => `<div class="row ${cls || ''}"><span>${escapeHtml(k)}</span><strong>${escapeHtml(String(v))}</strong></div>`).join('')}
</div></body></html>`;
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${(code || 'dehradun-ticket').replace(/[^a-z0-9_-]/gi, '_')}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function startVoiceRecognition(onResult, toastFn) {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) {
    toastFn('Voice search is not supported in this browser; please type your query.', 'warn');
    return;
  }
  try {
    const rec = new SpeechRec();
    rec.lang = 'en-IN';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    toastFn('🎤 Listening... Boliye (e.g., "Mussoorie budget trip 4 log" or "Max Hospital")');
    rec.onresult = (evt) => {
      const transcript = evt.results?.[0]?.[0]?.transcript || '';
      if (transcript) onResult(transcript);
    };
    rec.onerror = () => toastFn('Voice capture stopped. Please type or try again.', 'warn');
    rec.start();
  } catch {
    toastFn('Could not start microphone. Please type your query.', 'warn');
  }
}

export function isItemWishlisted(hub, kind, itemId) {
  const user = hub.app.getCurrentUser();
  return (user?.savedWishlist || []).some(w => w.kind === kind && w.itemId === itemId);
}

export function renderRentalsPage(hub) {
  const list = hub.app.state.cityHubCatalog?.rentals || [];
  const cats = ['All', 'Scooty', 'Cruiser Bike', 'Adventure Bike', 'EV Scooter'];
  const filtered = list.filter(r => hub.rentalCatFilter === 'All' || r.category === hub.rentalCatFilter);

  return `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="home">← Back to Home</button>
      <button class="btn btn-emerald btn-sm" data-go-screen="partner_hub">+ List Scooty Shop →</button>
    </div>
    <div class="section-heading">🛵 ${hub.t('Scooty, Bike & EV Rentals', 'स्कूटी, बाइक और ईवी रेंटल')}</div>
    <div class="section-sub">${hub.t('Rajpur Rd, Clock Tower, ISBT & UPES • Helmets + KYC verified', 'राजपुर रोड, घंटाघर, आईएसबीटी व यूपीईएस • हेलमेट फ्री')}</div>

    <div class="quick-chips" style="margin-top:0; margin-bottom:10px;">
      ${cats.map(c => `<button class="chip-btn ${hub.rentalCatFilter === c ? 'btn-primary' : ''}" data-rental-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('')}
    </div>

    ${filtered.map(r => `
      <div class="card prem-card place-click-card" data-open-rental="${r.id}">
        <div class="prem-img-wrap">
          <img src="${escapeHtml(r.image)}" alt="${escapeHtml(r.name)}" loading="lazy" />
          <div class="prem-img-grad"></div>
          <span class="prem-top-left">${escapeHtml(r.category)}</span>
          <button class="prem-heart-btn ${isItemWishlisted(hub, 'rental', r.id) ? 'saved' : ''}" data-wish-toggle="rental|${r.id}|${escapeHtml(r.name)}|${escapeHtml(r.hub)}" title="Save">${isItemWishlisted(hub, 'rental', r.id) ? '♥' : '♡'}</button>
          <div class="prem-bottom-row">
            <div class="prem-title">${escapeHtml(r.name)}</div>
            <span class="prem-dist-pill">₹${r.dailyPrice}/day</span>
          </div>
        </div>
        <div class="prem-card-body">
          <div style="font-size:11px; color:var(--text-muted); margin-bottom:5px;">📍 ${escapeHtml(r.hub)} • ₹${r.hourlyPrice}/hr • ${escapeHtml(r.mileage)}</div>
          <div style="display:flex; gap:6px;">
            <button class="btn btn-emerald btn-sm" data-open-rental="${r.id}">Book &amp; KYC Info →</button>
            <button class="btn btn-outline btn-sm" data-hub-cab="${r.nodeId}">🚕 Cab to Hub</button>
          </div>
        </div>
      </div>
    `).join('')}
  `;
}

export function renderRentalDetailPage(hub) {
  const list = hub.app.state.cityHubCatalog?.rentals || [];
  const idx = Math.max(0, list.findIndex(r => r.id === hub.selectedRentalId));
  const r = list[idx] || list[0];
  if (!r) return `<button class="btn btn-outline btn-sm" data-go-screen="rentals">← Back</button>`;

  const prev = list[(idx - 1 + list.length) % list.length];
  const next = list[(idx + 1) % list.length];
  const units = Math.max(1, Number(hub.rentalUnits || 24));
  const useDaily = units >= 7;
  const est = useDaily ? Math.ceil(units / 24) * r.dailyPrice : units * r.hourlyPrice;
  const gst = Math.round(est * 0.05);

  return `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="rentals">← All Rentals</button>
      <div style="display:flex; gap:5px;">
        <button class="btn btn-outline btn-sm" data-open-rental="${prev.id}">← Prev</button>
        <button class="btn btn-outline btn-sm" data-open-rental="${next.id}">Next →</button>
      </div>
    </div>

    <div class="card">
      <img class="place-hero-img" src="${escapeHtml(r.image)}" alt="${escapeHtml(r.name)}" />
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
        <div>
          <span class="status-pill accepted" style="margin-bottom:4px;">🛵 ${escapeHtml(r.category)}</span>
          <div class="section-heading">${escapeHtml(r.name)}</div>
          <div style="font-size:11.5px; color:var(--text-muted);">📍 ${escapeHtml(r.hub)} • Deposit ₹${r.deposit} (Refundable)</div>
        </div>
        <div style="text-align:right;">
          <strong style="font-size:16px; color:var(--emerald);">₹${r.dailyPrice}/day</strong>
          <div style="font-size:10.5px; color:var(--text-muted);">or ₹${r.hourlyPrice}/hr</div>
        </div>
      </div>
      <div style="font-size:12px; margin-top:8px;"><strong>Best For:</strong> ${escapeHtml(r.bestFor)}</div>
      <div style="font-size:12px; color:var(--text-muted); margin-top:3px;">${escapeHtml(r.mileage)}</div>
    </div>

    <div class="card">
      <div class="card-title">🪪 Mandatory KYC &amp; Pickup Checklist</div>
      ${(r.kycRequired || []).map(k => `<div style="font-size:12px; padding:3px 0;">✅ ${escapeHtml(k)}</div>`).join('')}
    </div>

    <form class="card" id="rentalOrderForm">
      <div class="card-title">⚡ Instant Reserve (Server Verified)</div>
      <div class="inline-row" style="margin-bottom:7px;">
        <div style="flex:1;"><label class="loc-label">Duration</label>
          <select class="input" id="rntHoursSelect">
            <option value="4" ${units === 4 ? 'selected' : ''}>4 Hours (₹${r.hourlyPrice * 4})</option>
            <option value="24" ${units === 24 ? 'selected' : ''}>1 Full Day (₹${r.dailyPrice})</option>
            <option value="48" ${units === 48 ? 'selected' : ''}>2 Days (₹${r.dailyPrice * 2})</option>
            <option value="72" ${units === 72 ? 'selected' : ''}>3 Days Weekend (₹${r.dailyPrice * 3})</option>
          </select>
        </div>
        <div style="flex:1;"><label class="loc-label">Pickup Date</label><input class="input" id="rntDate" type="date" value="${new Date().toISOString().slice(0, 10)}" /></div>
      </div>
      <div class="inline-row" style="margin-bottom:7px;">
        <div style="flex:1;"><label class="loc-label">Payment</label>
          <select class="input" id="rntPay"><option value="wallet">Wallet</option><option value="upi">UPI</option><option value="pay_at_pickup">Pay at Desk</option></select>
        </div>
      </div>
      <label style="display:flex; align-items:center; gap:7px; font-size:11.5px; margin-bottom:8px; cursor:pointer;">
        <input type="checkbox" id="rntKycChk" checked /> I carry Original DL &amp; Aadhaar / College ID for pickup KYC
      </label>
      <div class="kv-row total" style="margin-bottom:8px;"><span>Total (+5% GST)</span><span style="color:var(--emerald);">₹${est + gst}</span></div>
      <button type="submit" class="btn btn-emerald btn-block">Confirm ${escapeHtml(r.category)} Booking →</button>
    </form>
  `;
}

export function renderVikramPage(hub) {
  const routes = hub.app.state.cityHubCatalog?.vikramRoutes || [];
  return `
    <button class="btn btn-outline btn-sm" data-go-screen="home" style="margin-bottom:8px;">← Back to Home</button>
    <div class="section-heading">🛺 ${hub.t('Dehradun Vikram, Auto & E-Bus Guide', 'देहरादून विक्रम, ऑटो और ई-बस रूट')}</div>
    <div class="section-sub">${hub.t('Fixed ₹15–₹40 shared routes connecting every Dehradun hub', '₹15–₹40 फिक्स शेयरिंग रूट्स और इलेक्ट्रिक सिटी बस')}</div>

    <div class="card" style="border-color:rgba(16,185,129,0.3);">
      <div class="card-title">💡 Shared Auto &amp; E-Rickshaw Tariff</div>
      <div style="font-size:12px; line-height:1.45;">
        • <strong>Vikram Shared Seat:</strong> ₹15 (up to 3 km) → ₹35 (full corridor)<br/>
        • <strong>E-Rickshaw Short Hop:</strong> ₹10 – ₹20 (Clock Tower, Paltan, Parade Ground)<br/>
        • <strong>Metered / Reserved Auto:</strong> ₹40 base + ₹14/km (or book fixed via Cab tab)
      </div>
    </div>

    ${routes.map(v => `
      <div class="card place-click-card" data-open-vikram="${v.id}">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:4px;">
          <strong style="font-size:13.5px;">${escapeHtml(v.routeNo)}</strong>
          <span class="status-pill in_progress">${escapeHtml(v.fareRange)}</span>
        </div>
        <div style="font-size:12px; font-weight:600; margin-bottom:4px;">${escapeHtml(v.corridor)}</div>
        <div style="font-size:11px; color:var(--text-muted); margin-bottom:7px;">🕒 ${escapeHtml(v.frequency)}</div>
        <div style="display:flex; gap:6px;">
          <button class="btn btn-primary btn-sm" data-open-vikram="${v.id}">View All Stops →</button>
          <button class="btn btn-outline btn-sm" data-hub-cab="${v.nodeId}">🚕 Book Private Cab</button>
        </div>
      </div>
    `).join('')}
  `;
}

export function renderVikramDetailPage(hub) {
  const routes = hub.app.state.cityHubCatalog?.vikramRoutes || [];
  const v = routes.find(x => x.id === hub.selectedVikramId) || routes[0];
  if (!v) return `<button class="btn btn-outline btn-sm" data-go-screen="vikram">← Back</button>`;

  return `
    <button class="btn btn-outline btn-sm" data-go-screen="vikram" style="margin-bottom:8px;">← All Vikram Routes</button>
    <div class="card">
      <span class="status-pill in_progress" style="margin-bottom:6px;">${escapeHtml(v.fareRange)}</span>
      <div class="section-heading">${escapeHtml(v.routeNo)}</div>
      <div style="font-size:12.5px; color:var(--text-muted); margin-bottom:8px;">${escapeHtml(v.corridor)}</div>
      <div style="font-size:12px;">🕒 <strong>Schedule:</strong> ${escapeHtml(v.frequency)}</div>
    </div>
    <div class="card">
      <div class="card-title">🚏 Major Boarding Stops</div>
      <div class="cp-timeline">
        ${(v.stops || []).map(st => `<div class="cp-stop-row"><strong>${escapeHtml(st)}</strong><span style="font-size:11px; color:var(--emerald);">Board / Drop</span></div>`).join('')}
      </div>
      <div style="font-size:11.5px; color:var(--amber); margin-top:8px;">💡 ${escapeHtml(v.tip)}</div>
    </div>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:7px;">
      <button class="btn btn-emerald" data-hub-cab="${v.nodeId}">🚕 Instant Cab Instead</button>
      <button class="btn btn-outline" data-go-screen="tiffin_pass">🎓 Monthly Pass</button>
    </div>
  `;
}

export function renderFoodPage(hub) {
  const spots = hub.app.state.cityHubCatalog?.foodAndBazaars || [];
  return `
    <button class="btn btn-outline btn-sm" data-go-screen="home" style="margin-bottom:8px;">← Back to Home</button>
    <div class="section-heading">🍛 ${hub.t('Dehradun Food & Bazaar Guide', 'देहरादून फूड और बाज़ार गाइड')}</div>
    <div class="section-sub">${hub.t('Paltan Bazaar, Bal Mithai, Bun Tikki, Tibetan Market & Hilltop Cafes', 'पलटन बाज़ार, बाल मिठाई, बन टिक्की व राजपुर कैफे')}</div>

    ${spots.map(f => `
      <div class="card prem-card place-click-card" data-open-food="${f.id}">
        <div class="prem-img-wrap">
          <img src="${escapeHtml(f.image)}" alt="${escapeHtml(f.name)}" loading="lazy" />
          <div class="prem-img-grad"></div>
          <span class="prem-top-left">${escapeHtml(f.category)}</span>
          <button class="prem-heart-btn ${isItemWishlisted(hub, 'food', f.id) ? 'saved' : ''}" data-wish-toggle="food|${f.id}|${escapeHtml(f.name)}|${escapeHtml(f.area)}" title="Save">${isItemWishlisted(hub, 'food', f.id) ? '♥' : '♡'}</button>
          <div class="prem-bottom-row">
            <div class="prem-title">${escapeHtml(f.name)}</div>
            <span class="prem-dist-pill">${escapeHtml(f.avgCost)}</span>
          </div>
        </div>
        <div class="prem-card-body">
          <div style="font-size:11.5px; margin-bottom:4px;">⭐ <strong>Must Try:</strong> ${escapeHtml(f.mustTry)}</div>
          <div style="font-size:11px; color:var(--text-muted); margin-bottom:6px;">🕒 ${escapeHtml(f.timings)}</div>
          <div style="display:flex; gap:6px;">
            <button class="btn btn-primary btn-sm" data-open-food="${f.id}">Details &amp; Timings →</button>
            <button class="btn btn-emerald btn-sm" data-hub-cab="${f.nodeId}">🚕 Ride Here</button>
          </div>
        </div>
      </div>
    `).join('')}
  `;
}

export function renderFoodDetailPage(hub) {
  const spots = hub.app.state.cityHubCatalog?.foodAndBazaars || [];
  const f = spots.find(x => x.id === hub.selectedFoodId) || spots[0];
  if (!f) return `<button class="btn btn-outline btn-sm" data-go-screen="food">← Back</button>`;
  const vouchers = (hub.app.state.cityHubCatalog?.foodVouchers || []).filter(v => v.foodSpotId === f.id);

  return `
    <button class="btn btn-outline btn-sm" data-go-screen="food" style="margin-bottom:8px;">← Food &amp; Bazaars</button>
    <div class="card">
      <img class="place-hero-img" src="${escapeHtml(f.image)}" alt="${escapeHtml(f.name)}" />
      <span class="status-pill completed" style="margin-bottom:5px;">${escapeHtml(f.category)}</span>
      <div class="section-heading">${escapeHtml(f.name)}</div>
      <div style="font-size:12px; color:var(--text-muted); margin-bottom:8px;">📍 ${escapeHtml(f.area)} • ${escapeHtml(f.avgCost)}</div>
      <div style="font-size:12.5px; margin-bottom:6px;">🍽️ <strong>Famous Dishes / Shopping:</strong> ${escapeHtml(f.mustTry)}</div>
      <div style="font-size:12px; margin-bottom:6px;">🕒 <strong>Timings:</strong> ${escapeHtml(f.timings)}</div>
      <div style="font-size:12px; color:var(--emerald);">🚌 <strong>How to Reach:</strong> ${escapeHtml(f.transport)}</div>
    </div>
    ${vouchers.map(v => `
      <div class="card" style="border-color:rgba(16,185,129,0.45);">
        <div class="card-title"><span>🎟️ ${escapeHtml(v.name)}</span><strong style="color:var(--emerald);">₹${v.price}</strong></div>
        <div style="font-size:11.5px; color:var(--text-muted); margin-bottom:8px;">${escapeHtml(v.badge)} • ${escapeHtml(v.details)}</div>
        <div class="inline-row" style="gap:6px;">
          <button class="btn btn-emerald btn-sm" data-city-quick-order="food_voucher|${v.id}|upi" style="flex:1;">Book Voucher via UPI (₹${Math.round(v.price * 1.05)})</button>
          <button class="btn btn-outline btn-sm" data-city-quick-order="food_voucher|${v.id}|wallet">Wallet</button>
        </div>
      </div>
    `).join('')}
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:7px;">
      <button class="btn btn-emerald" data-hub-cab="${f.nodeId}">🚕 Book Cab / Auto</button>
      <button class="btn btn-outline" data-wish-toggle="food|${f.id}|${escapeHtml(f.name)}|${escapeHtml(f.area)}">${isItemWishlisted(hub, 'food', f.id) ? '♥ Saved in Wishlist' : '♡ Save to Wishlist'}</button>
    </div>
  `;
}

export function renderShiftingPage(hub) {
  const fleet = hub.app.state.cityHubCatalog?.shiftingFleet || [];
  return `
    <button class="btn btn-outline btn-sm" data-go-screen="home" style="margin-bottom:8px;">← Back to Home</button>
    <div class="section-heading">📦 ${hub.t('Packers, Chota Hathi & Room Shifting', 'पैकर्स, छोटा हाथी और रूम शिफ्टिंग')}</div>
    <div class="section-sub">${hub.t('PG/Hostel shifting & 1BHK/2BHK luggage transport across Dehradun', 'हॉस्टल व फ्लैट शिफ्टिंग के लिए तुरंत मिनी-ट्रक')}</div>

    ${fleet.map(s => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <strong style="font-size:13.5px;">🚚 ${escapeHtml(s.name)}</strong>
            <div style="font-size:11px; color:var(--text-muted); margin-top:2px;">${escapeHtml(s.capacity)}</div>
          </div>
          <strong style="color:var(--emerald); font-size:15px;">₹${s.price}</strong>
        </div>
        <div style="font-size:11.5px; margin:6px 0;">📍 ${escapeHtml(s.coverage)}<br/><span style="color:var(--text-muted);">✅ ${escapeHtml(s.includes)}</span></div>
        <div style="display:flex; gap:6px; margin-top:7px;">
          <button class="btn btn-emerald btn-sm" data-city-quick-order="shifting|${s.id}|upi">Book via UPI (₹${Math.round(s.price * 1.05)})</button>
          <button class="btn btn-outline btn-sm" data-city-quick-order="shifting|${s.id}|wallet">Pay by Wallet</button>
        </div>
      </div>
    `).join('')}
  `;
}

export function renderTiffinPassPage(hub) {
  const passes = hub.app.state.cityHubCatalog?.studentPasses || [];
  const addons = hub.app.state.cityHubCatalog?.studentAddons || [];
  return `
    <button class="btn btn-outline btn-sm" data-go-screen="home" style="margin-bottom:8px;">← Back to Home</button>
    <div class="section-heading">🍱 ${hub.t('Student Passes, Tiffin & Laundry', 'स्टूडेंट पास, टिफिन व लॉन्ड्री')}</div>
    <div class="section-sub">${hub.t('Daily UPES / GEU / IT Park carpool passes & monthly PG meal plans', 'कॉलेज कारपूल पास और मंथली घर का खाना टिफिन')}</div>

    <div class="card">
      <div class="card-title">🚘 Daily College &amp; Office Carpool Passes</div>
      ${passes.map(p => `
        <div style="padding:8px 0; border-bottom:1px solid var(--border);">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong style="font-size:12.5px;">${escapeHtml(p.name)}</strong>
            <strong style="color:var(--emerald);">₹${p.price}</strong>
          </div>
          <div style="font-size:11px; color:var(--text-muted); margin:2px 0 6px;">${escapeHtml(p.corridor)} • ${escapeHtml(p.duration)}<br/>${escapeHtml(p.perks)}</div>
          <button class="btn btn-primary btn-sm" data-city-quick-order="student_pass|${p.id}|wallet">Activate Pass (Wallet ₹${Math.round(p.price * 1.05)})</button>
        </div>
      `).join('')}
    </div>

    <div class="card">
      <div class="card-title">🍛 Verified PG Tiffin, Mess &amp; Laundry Plans</div>
      ${addons.map(a => `
        <div style="padding:8px 0; border-bottom:1px solid var(--border);">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong style="font-size:12.5px;">${escapeHtml(a.name)}</strong>
            <strong style="color:var(--amber);">₹${a.price}/mo</strong>
          </div>
          <div style="font-size:11px; color:var(--text-muted); margin:2px 0 6px;">📍 ${escapeHtml(a.area)} • ${escapeHtml(a.type)}<br/>${escapeHtml(a.highlights)}</div>
          <div style="display:flex; gap:6px;">
            <button class="btn btn-emerald btn-sm" data-city-quick-order="tiffin|${a.id}|upi">Subscribe UPI</button>
            <button class="btn btn-outline btn-sm" data-city-quick-order="tiffin|${a.id}|wallet">Use Wallet</button>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

export function renderLiveAlertsPage(hub) {
  const live = hub.app.state.cityHubCatalog?.liveAlerts || {};
  return `
    <button class="btn btn-outline btn-sm" data-go-screen="home" style="margin-bottom:8px;">← Back to Home</button>
    <div class="section-heading">✈️ ${hub.t('Airport Express, Trains & Yatra Alerts', 'एयरपोर्ट एक्सप्रेस, ट्रेन व चार धाम अलर्ट')}</div>
    <div class="section-sub">${escapeHtml(live.updatedLabel || 'Live Dehradun & Uttarakhand Mobility Feed')}</div>

    <div class="card">
      <div class="card-title">✈️ Jolly Grant Airport (DED) Fixed-Fare Express Cabs</div>
      ${(live.airportExpressFares || []).map(a => `
        <div style="padding:7px 0; border-bottom:1px solid var(--border); display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <div>
            <strong style="font-size:12px;">${escapeHtml(a.name)}</strong>
            <div style="font-size:10.5px; color:var(--text-muted);">${escapeHtml(a.route)} • ${escapeHtml(a.type)}</div>
          </div>
          <button class="btn btn-emerald btn-sm" data-city-quick-order="airport_express|${a.id}|upi">Book ₹${a.price}</button>
        </div>
      `).join('')}
    </div>

    <div class="card">
      <div class="card-title">🛫 Major Airport Arrivals (DED) &amp; Trains (DDN)</div>
      ${(live.airportFlights || []).map(f => `
        <div class="kv-row"><span>✈️ <strong>${escapeHtml(f.code)}</strong> (${escapeHtml(f.origin)})</span><span style="color:var(--emerald);">${escapeHtml(f.eta)} • ${escapeHtml(f.status)}</span></div>
      `).join('')}
      <div style="border-top:1px dashed var(--border); margin:6px 0;"></div>
      ${(live.trains || []).map(t => `
        <div class="kv-row"><span>🚆 <strong>${escapeHtml(t.number)}</strong> ${escapeHtml(t.name)}</span><span style="color:var(--sky);">${escapeHtml(t.arrival)} • ${escapeHtml(t.status)}</span></div>
      `).join('')}
    </div>

    <div class="card">
      <div class="card-title">🏔️ Mussoorie Traffic, Parking &amp; Char Dham E-Pass</div>
      ${(live.trafficAndYatra || []).map(item => `
        <div style="padding:7px 0; border-bottom:1px solid var(--border);">
          <strong style="font-size:12px;">${item.level === 'warn' ? '⚠️' : item.level === 'info' ? '🪪' : '🟢'} ${escapeHtml(item.title)}</strong>
          <div style="font-size:11px; color:var(--amber); margin:2px 0;">${escapeHtml(item.status)}</div>
          <div style="font-size:11px; color:var(--text-muted);">${escapeHtml(item.advice)}</div>
        </div>
      `).join('')}
      <div style="display:flex; gap:6px; margin-top:8px;">
        <a class="btn btn-outline btn-sm" href="https://registrationandtouristcare.uk.gov.in/" target="_blank" rel="noopener">Official Yatra Registration ↗</a>
        <button class="btn btn-primary btn-sm" data-go-screen="travel">Book Yatra Helicopter →</button>
      </div>
    </div>
  `;
}

export function renderSavedHubPage(hub) {
  const user = hub.app.getCurrentUser();
  const wishlist = user?.savedWishlist || [];
  const alerts = hub.app.state.priceAlerts || [];

  return `
    <button class="btn btn-outline btn-sm" data-go-screen="home" style="margin-bottom:8px;">← Back to Home</button>
    <div class="section-heading">❤️ ${hub.t('Saved Wishlist & Price Alerts', 'सेव्ड लिस्ट और प्राइस अलर्ट')}</div>
    <div class="section-sub">${hub.t('Your bookmarked Dehradun places, hospitals, food & fare watchers', 'आपके फेवरेट अस्पताल, कॉलेज, जगहें और किराया अलर्ट')}</div>

    <div class="card">
      <div class="card-title">⭐ Saved Places, Hospitals, Food &amp; Rentals (${wishlist.length})</div>
      ${wishlist.length === 0 ? `<div style="font-size:12px; color:var(--text-muted);">Tap ♡ on any Place, Food spot or Rental to save it here.</div>` : wishlist.map(w => `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:7px 0; border-bottom:1px solid var(--border);">
          <div style="cursor:pointer; flex:1;" data-wish-open="${escapeHtml(w.kind)}|${escapeHtml(w.itemId)}">
            <strong style="font-size:12.5px;">${escapeHtml(w.title)}</strong>
            <div style="font-size:10.5px; color:var(--text-muted);">${escapeHtml(w.kind.toUpperCase())} • ${escapeHtml(w.subtitle || 'Saved Dehradun item')}</div>
          </div>
          <button class="btn btn-outline btn-sm" data-wish-toggle="${escapeHtml(w.kind)}|${escapeHtml(w.itemId)}|${escapeHtml(w.title)}|${escapeHtml(w.subtitle || '')}">Remove</button>
        </div>
      `).join('')}
    </div>

    <form class="card" id="createPriceAlertForm">
      <div class="card-title">🔔 Create Fare Drop / Surge Alert</div>
      <div class="inline-row" style="margin-bottom:6px;">
        <input class="input" id="altRouteInput" placeholder="Route (e.g., Clock Tower → Mussoorie)" required />
        <input class="input" id="altTargetInput" type="number" min="50" value="450" style="width:95px;" required />
      </div>
      <button type="submit" class="btn btn-emerald btn-sm btn-block">+ Set Price Drop Alert</button>
    </form>

    <div class="card">
      <div class="card-title">📉 Active Fare Watchers (${alerts.length})</div>
      ${alerts.length === 0 ? `<div style="font-size:12px; color:var(--text-muted);">No active price alerts yet.</div>` : alerts.map(a => `
        <div style="display:flex; justify-content:space-between; align-items:center; padding:6px 0; border-bottom:1px solid var(--border); font-size:12px;">
          <div><strong>${escapeHtml(a.routeLabel)}</strong><div style="font-size:10.5px; color:var(--emerald);">Alert below ₹${a.targetPrice} • Active</div></div>
          <button class="btn btn-outline btn-sm" data-remove-alert="${a.id}">Delete</button>
        </div>
      `).join('')}
    </div>
  `;
}

export function renderAiPlannerPage(hub) {
  const result = hub.aiPlanResult;
  const presets = [
    'Subah 8 baje Mussoorie jana hai 4 log, budget trip plan',
    'UPES college ke paas PG aur tiffin batao',
    'Max Hospital patient OPD aur stay plan',
    'Jolly Grant Airport se Rishikesh cab ya scooty'
  ];

  return `
    <button class="btn btn-outline btn-sm" data-go-screen="home" style="margin-bottom:8px;">← Back to Home</button>
    <div class="section-heading">🤖 ${hub.t('AI Dehradun Trip & City Planner', 'एआई देहरादून ट्रिप प्लानर')}</div>
    <div class="section-sub">${hub.t('Ask in Hindi, Hinglish or English — type or tap Mic', 'हिंदी, हिंग्लिश या इंग्लिश में पूछें या माइक दबाएं')}</div>

    <form class="card" id="aiPlannerForm">
      <div class="inline-row" style="margin-bottom:7px;">
        <input class="input" id="aiPromptInput" placeholder="e.g., Subah 8 baje Mussoorie 4 log budget plan..." value="${escapeHtml(hub.aiPrompt || '')}" required />
        <button type="button" class="btn btn-outline btn-sm" id="btnAiVoice" title="Speak Query">🎤</button>
      </div>
      <button type="submit" class="btn btn-emerald btn-block">Generate Smart Plan ✨</button>
      <div class="quick-chips" style="margin-top:8px;">
        ${presets.map(p => `<button type="button" class="chip-btn" data-ai-preset="${escapeHtml(p)}" style="font-size:10.5px;">${escapeHtml(p)}</button>`).join('')}
      </div>
    </form>

    ${result ? `
      <div class="card" style="border-color:rgba(16,185,129,0.45);">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <span class="status-pill completed" style="margin-bottom:4px;">✨ Smart Suggestion</span>
            <div style="font-size:14px; font-weight:800;">${escapeHtml(result.title)}</div>
          </div>
          <strong style="color:var(--emerald); font-size:15px;">Est. ₹${result.estimatedTotal}</strong>
        </div>
        <div style="font-size:12px; color:var(--text-muted); margin:6px 0;">${escapeHtml(result.summary)}</div>
        <div style="font-size:11.5px; margin-bottom:8px;">🚘 <strong>Recommended:</strong> ${escapeHtml(result.recommendedMode)}</div>
        ${(result.steps || []).map(st => `
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:7px 0; border-top:1px dashed var(--border);">
            <div style="font-size:11.5px;"><strong style="color:var(--sky);">${escapeHtml(st.time)}:</strong> ${escapeHtml(st.action)}</div>
            <button class="btn btn-outline btn-sm" data-ai-jump="${escapeHtml(st.screen)}">Open →</button>
          </div>
        `).join('')}
      </div>
    ` : ''}
  `;
}

export function renderMedicalExtraBlock(hub) {
  const medExtra = hub.app.state.cityHubCatalog?.medicalExtra || {};
  return `
    <div class="card">
      <div class="card-title">🩺 Priority OPD Slot, Home Lab &amp; Oxygen On-Demand</div>
      ${(medExtra.opdAndLabOptions || []).map(o => `
        <div style="padding:7px 0; border-bottom:1px solid var(--border); display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <div>
            <strong style="font-size:12px;">${escapeHtml(o.name)}</strong>
            <div style="font-size:10.5px; color:var(--text-muted);">${escapeHtml(o.details)}</div>
          </div>
          <button class="btn btn-primary btn-sm" data-city-quick-order="opd|${o.id}|upi">Book ₹${o.price}</button>
        </div>
      `).join('')}
    </div>
    <div class="card">
      <div class="card-title">🩸 24x7 Blood Banks &amp; Pharmacies (Dehradun)</div>
      ${(medExtra.pharmaciesAndBloodBanks || []).map(p => `
        <div style="padding:5px 0; border-bottom:1px dashed var(--border); font-size:11.5px; display:flex; justify-content:space-between; gap:8px;">
          <div><strong>${escapeHtml(p.name)}</strong><div style="color:var(--text-muted);">${escapeHtml(p.area)} • ${escapeHtml(p.hours)}</div></div>
          <a class="btn btn-outline btn-sm" href="tel:${escapeHtml(p.phone)}">📞 Call</a>
        </div>
      `).join('')}
    </div>
  `;
}

export function renderCityOrderDetailPage(hub) {
  const o = (hub.app.state.cityOrders || []).find(x => x.id === hub.selectedCityOrderId);
  if (!o) return `<button class="btn btn-outline btn-sm" data-go-screen="my_bookings">← Back to Bookings</button>`;

  return `
    <button class="btn btn-outline btn-sm" data-go-screen="my_bookings" style="margin-bottom:8px;">← My Bookings</button>
    <div class="card">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
        <span class="status-pill ${o.status === 'cancelled' ? 'cancelled' : 'confirmed'}">${escapeHtml(o.status)}</span>
        <strong>${escapeHtml(o.code)}</strong>
      </div>
      <div class="section-heading">${escapeHtml(o.title)}</div>
      <div style="font-size:12px; color:var(--text-muted); margin-bottom:8px;">${escapeHtml(o.pickupNote)}</div>
      <div class="kv-row"><span>Service Type</span><strong>${escapeHtml(o.orderType.toUpperCase())}</strong></div>
      <div class="kv-row"><span>Scheduled</span><strong>${escapeHtml(o.scheduledDate)} • ${escapeHtml(o.scheduledTime)}</strong></div>
      <div class="kv-row"><span>Verification PIN</span><strong style="color:var(--amber); letter-spacing:0.15em;">${escapeHtml(o.verificationPin)}</strong></div>
      <div class="kv-row muted"><span>Subtotal</span><span>₹${o.subtotal}</span></div>
      <div class="kv-row muted"><span>GST (5%)</span><span>₹${o.gst}</span></div>
      <div class="kv-row total"><span>Total (${escapeHtml(o.paymentStatus)})</span><span style="color:var(--emerald);">₹${o.totalAmount}</span></div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-top:10px;">
        <button class="btn btn-outline btn-sm" id="btnPrintCurrentPage">🖨️ Print / PDF</button>
        <button class="btn btn-emerald btn-sm" data-dl-city-order="${o.id}">⬇️ Download Receipt</button>
      </div>
      ${o.status === 'confirmed' ? `<button class="btn btn-danger btn-sm btn-block" data-cancel-city-order="${o.id}" style="margin-top:8px;">Cancel Order &amp; Refund</button>` : ''}
    </div>
  `;
}

export function bindCityHubEvents(hub) {
  hub.container.querySelectorAll('[data-rental-cat]').forEach(btn => {
    btn.addEventListener('click', () => { hub.rentalCatFilter = btn.dataset.rentalCat; hub.render(); });
  });

  hub.container.querySelectorAll('[data-open-rental]').forEach(el => {
    el.addEventListener('click', (e) => {
      if (e.target.closest('[data-wish-toggle], [data-hub-cab]')) return;
      e.stopPropagation();
      hub.selectedRentalId = el.dataset.openRental;
      hub.navigate('rental_detail');
    });
  });

  hub.container.querySelector('#rntHoursSelect')?.addEventListener('change', (e) => {
    hub.rentalUnits = Number(e.target.value) || 24;
    hub.render();
  });

  hub.container.querySelector('#rentalOrderForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const user = hub.app.getCurrentUser();
    if (!user) return;
    const kycAccepted = hub.container.querySelector('#rntKycChk')?.checked;
    if (!kycAccepted) {
      hub.app.toast('Please confirm DL & ID KYC checkbox before booking.', 'warn');
      return;
    }
    try {
      const units = Number(hub.container.querySelector('#rntHoursSelect')?.value || 24);
      const scheduledDate = hub.container.querySelector('#rntDate')?.value;
      const paymentMethod = hub.container.querySelector('#rntPay')?.value || 'upi';
      const data = await API.createCityOrder({
        userId: user.id,
        orderType: 'rental',
        optionId: hub.selectedRentalId,
        units,
        scheduledDate,
        paymentMethod,
        kycAccepted: true
      });
      await hub.app.refreshBootstrap();
      hub.selectedCityOrderId = data.order.id;
      hub.app.toast(`🛵 ${data.order.title} confirmed! PIN: ${data.order.verificationPin}`);
      hub.navigate('city_order_detail');
    } catch (err) {
      hub.app.toast(err.message, 'error');
    }
  });

  hub.container.querySelectorAll('[data-open-vikram]').forEach(el => {
    el.addEventListener('click', (e) => {
      if (e.target.closest('[data-hub-cab]')) return;
      e.stopPropagation();
      hub.selectedVikramId = el.dataset.openVikram;
      hub.navigate('vikram_detail');
    });
  });

  hub.container.querySelectorAll('[data-open-food]').forEach(el => {
    el.addEventListener('click', (e) => {
      if (e.target.closest('[data-wish-toggle], [data-hub-cab]')) return;
      e.stopPropagation();
      hub.selectedFoodId = el.dataset.openFood;
      hub.navigate('food_detail');
    });
  });

  hub.container.querySelectorAll('[data-city-quick-order]').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const [orderType, optionId, paymentMethod] = btn.dataset.cityQuickOrder.split('|');
      const user = hub.app.getCurrentUser();
      if (!user) return;
      try {
        const data = await API.createCityOrder({ userId: user.id, orderType, optionId, paymentMethod });
        await hub.app.refreshBootstrap();
        hub.selectedCityOrderId = data.order.id;
        hub.app.toast(`✅ Confirmed! Code: ${data.order.code}`);
        hub.navigate('city_order_detail');
      } catch (err) {
        hub.app.toast(err.message, 'error');
      }
    });
  });

  hub.container.querySelectorAll('[data-open-city-order]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      hub.selectedCityOrderId = el.dataset.openCityOrder;
      hub.navigate('city_order_detail');
    });
  });

  hub.container.querySelectorAll('[data-cancel-city-order]').forEach(btn => {
    btn.addEventListener('click', async () => {
      try {
        await API.cancelCityOrder(btn.dataset.cancelCityOrder);
        await hub.app.refreshBootstrap();
        hub.app.toast('Order cancelled & refunded if paid via wallet.');
        hub.render();
      } catch (err) {
        hub.app.toast(err.message, 'error');
      }
    });
  });

  hub.container.querySelectorAll('[data-dl-city-order]').forEach(btn => {
    btn.addEventListener('click', () => {
      const o = (hub.app.state.cityOrders || []).find(x => x.id === btn.dataset.dlCityOrder);
      if (!o) return;
      downloadReceiptHtml(o.title, [
        ['Order Code', o.code],
        ['Service', o.orderType.toUpperCase()],
        ['Details', o.title],
        ['Schedule', `${o.scheduledDate} ${o.scheduledTime}`],
        ['Verification PIN', o.verificationPin],
        ['Subtotal', `₹${o.subtotal}`],
        ['GST (5%)', `₹${o.gst}`],
        ['Total Paid', `₹${o.totalAmount}`, 'tot']
      ], o.code);
    });
  });

  hub.container.querySelectorAll('[data-wish-toggle]').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const [kind, itemId, title, subtitle] = btn.dataset.wishToggle.split('|');
      const user = hub.app.getCurrentUser();
      if (!user) return;
      try {
        const res = await API.toggleFavorite({ userId: user.id, kind, itemId, title, subtitle });
        user.savedWishlist = res.savedWishlist;
        hub.app.toast(res.saved ? `❤️ Saved ${title} to Wishlist` : `Removed ${title}`);
        hub.render();
      } catch (err) {
        hub.app.toast(err.message, 'error');
      }
    });
  });

  hub.container.querySelectorAll('[data-wish-open]').forEach(el => {
    el.addEventListener('click', () => {
      const [kind, itemId] = el.dataset.wishOpen.split('|');
      if (kind === 'place') { hub.selectedPlaceId = itemId; hub.navigate('place_detail'); }
      else if (kind === 'hospital') { hub.selectedHospitalId = itemId; hub.navigate('medical_detail'); }
      else if (kind === 'college') { hub.selectedCollegeId = itemId; hub.navigate('student_detail'); }
      else if (kind === 'property') { hub.selectedPropertyId = itemId; hub.navigate('property_detail'); }
      else if (kind === 'food') { hub.selectedFoodId = itemId; hub.navigate('food_detail'); }
      else if (kind === 'rental') { hub.selectedRentalId = itemId; hub.navigate('rental_detail'); }
    });
  });

  hub.container.querySelector('#createPriceAlertForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const user = hub.app.getCurrentUser();
    if (!user) return;
    try {
      const routeLabel = hub.container.querySelector('#altRouteInput')?.value.trim();
      const targetPrice = Number(hub.container.querySelector('#altTargetInput')?.value || 450);
      await API.createPriceAlert({ userId: user.id, routeLabel, targetPrice });
      await hub.app.refreshBootstrap();
      hub.app.toast('🔔 Fare drop alert activated!');
      hub.render();
    } catch (err) {
      hub.app.toast(err.message, 'error');
    }
  });

  hub.container.querySelectorAll('[data-remove-alert]').forEach(btn => {
    btn.addEventListener('click', async () => {
      try {
        await API.removePriceAlert(btn.dataset.removeAlert);
        await hub.app.refreshBootstrap();
        hub.app.toast('Alert removed');
        hub.render();
      } catch (err) {
        hub.app.toast(err.message, 'error');
      }
    });
  });

  hub.container.querySelector('#aiPlannerForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const prompt = hub.container.querySelector('#aiPromptInput')?.value.trim();
    if (!prompt) return;
    try {
      hub.aiPrompt = prompt;
      const res = await API.aiPlanner(prompt);
      hub.aiPlanResult = res.plan;
      hub.render();
    } catch (err) {
      hub.app.toast(err.message, 'error');
    }
  });

  hub.container.querySelectorAll('[data-ai-preset]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const p = btn.dataset.aiPreset;
      hub.aiPrompt = p;
      try {
        const res = await API.aiPlanner(p);
        hub.aiPlanResult = res.plan;
        hub.render();
      } catch (err) {
        hub.app.toast(err.message, 'error');
      }
    });
  });

  hub.container.querySelector('#btnAiVoice')?.addEventListener('click', () => {
    startVoiceRecognition(async (text) => {
      hub.aiPrompt = text;
      const res = await API.aiPlanner(text).catch(() => null);
      if (res) hub.aiPlanResult = res.plan;
      hub.render();
    }, (m, t) => hub.app.toast(m, t));
  });

  hub.container.querySelectorAll('[data-ai-jump]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.aiJump;
      if (target === 'rider') hub.app.setMode('rider');
      else hub.navigate(target);
    });
  });

  hub.container.querySelector('#btnPrintCurrentPage')?.addEventListener('click', () => {
    window.print();
  });
}
