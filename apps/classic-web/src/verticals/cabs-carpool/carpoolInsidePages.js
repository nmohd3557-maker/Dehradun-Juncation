import { API } from '../../core/apiClient.js?v=35';
import { playChime } from '../../core/sound.js?v=4';
import { escapeHtml } from '../../core/utils.js?v=4';

const CP_TOOL_TILES = [
  { tab: 'cp_corridors', icon: '📍', label: 'Corridors' },
  { tab: 'cp_fuel_calc', icon: '⛽', label: 'Fuel Split' },
  { tab: 'cp_safety_trust', icon: '👩', label: 'Ladies Safe' },
  { tab: 'cp_recurring_pools', icon: '🔁', label: 'Daily Pools' },
  { tab: 'cp_ride_requests', icon: '🙋', label: 'Seat Request' },
  { tab: 'cp_hosts_ratings', icon: '⭐', label: 'Top Hosts' },
  { tab: 'cp_rules', icon: '🧳', label: 'Rules & Bags' }
];

export function renderCarpoolToolsStrip(ctrl) {
  return `
    <div class="card" style="padding:8px 10px; margin-bottom:9px;">
      <div class="card-title"><span>🚘 Inside Car Sharing Tools &amp; Guides</span></div>
      <div class="city-tools-grid" style="grid-template-columns: repeat(3, 1fr);">
        ${CP_TOOL_TILES.map(t => `
          <button class="city-tool-btn ${ctrl.subTab === t.tab ? 'active-tool' : ''}" data-cp-tab="${t.tab}">
            <span>${t.icon}</span><small>${escapeHtml(t.label)}</small>
          </button>
        `).join('')}
      </div>
    </div>
  `;
}

function cpPageBackBar(ctrl, title, sub) {
  return `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-cp-tab="search">← All Carpools</button>
      <button class="btn btn-primary btn-sm" data-cp-tab="publish">+ Publish Ride</button>
    </div>
    <div class="section-heading" style="font-size:16px;">${escapeHtml(title)}</div>
    <div class="section-sub">${escapeHtml(sub)}</div>
    <div class="mood-strip" style="margin-bottom:9px;">
      ${CP_TOOL_TILES.map(t => `<button class="mood-pill ${ctrl.subTab === t.tab ? 'active' : ''}" data-cp-tab="${t.tab}">${t.icon} ${escapeHtml(t.label)}</button>`).join('')}
    </div>
  `;
}

export function renderCpDetailPage(ctrl) {
  const cp = (ctrl.app.state.carpools || []).find(c => c.id === ctrl.selectedCarpoolId);
  if (!cp) return ctrl.renderSearchTab();
  const user = ctrl.app.getCurrentUser();
  const isHost = user && cp.driverId === user.id;
  const myBooking = user && (ctrl.app.state.carpoolBookings || []).find(b => b.carpoolId === cp.id && b.userId === user.id && ['pending', 'confirmed'].includes(b.status));
  const maxBook = Math.min(4, Math.max(1, cp.availableSeats));
  const seats = Math.min(ctrl.detailSeats || 1, maxBook);
  const paymentMethod = ctrl.detailPay || 'wallet';
  const subtotal = seats * cp.pricePerSeat;
  const fee = Math.round(subtotal * 0.05);
  const total = subtotal + fee;
  const taken = cp.totalSeats - cp.availableSeats;
  const seatDots = Array.from({ length: cp.totalSeats }, (_, i) => `<span class="seat-dot ${i < taken ? 'taken' : ''}" style="width:14px; height:14px;"></span>`).join('');

  return `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-cp-tab="search">← Back to Rides</button>
      <span class="status-pill ${cp.status === 'open' ? 'accepted' : cp.status}">${escapeHtml(cp.status)}</span>
    </div>

    <div class="card">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
        <div>
          <div style="font-size:11.5px; font-weight:800; color:var(--sky);">${escapeHtml(cp.date)} • ${escapeHtml(cp.departureTime)} (${ctrl.formatDuration(cp.durationMin)})</div>
          <div style="font-weight:800; font-size:15px; margin-top:2px;">${escapeHtml(cp.from)} → ${escapeHtml(cp.to)}</div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:20px; font-weight:900; color:var(--emerald);">₹${cp.pricePerSeat}</div>
          <div style="font-size:10px; color:var(--text-dim);">per seat</div>
        </div>
      </div>

      <div class="cp-timeline" style="margin-top:10px;">
        <div class="cp-stop-row"><strong>${escapeHtml(cp.from)}</strong><span style="font-size:10.5px; color:var(--emerald);">Origin</span></div>
        ${(cp.stopovers || []).map(st => `<div class="cp-stop-row"><span>${escapeHtml(st)}</span><span style="font-size:10.5px; color:var(--sky);">Stopover</span></div>`).join('')}
        <div class="cp-stop-row"><strong>${escapeHtml(cp.to)}</strong><span style="font-size:10.5px; color:var(--amber);">Drop</span></div>
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; padding-top:8px; border-top:1px solid var(--border); font-size:11.5px;">
        <div><strong>Seat Map:</strong> <span class="seat-dots" style="margin-left:5px;">${seatDots}</span></div>
        <strong style="color:var(--emerald);">${cp.availableSeats}/${cp.totalSeats} Free</strong>
      </div>
    </div>

    <div class="driver-info-card">
      <div>
        <div style="font-weight:800; font-size:14px;">${escapeHtml(cp.driverName)} ${cp.driverVerified ? `<span style="color:var(--sky);">✔ DL/ID Verified</span>` : ''} <span style="color:#facc15;">★ ${cp.driverRating}</span></div>
        <div style="font-size:11.5px; color:var(--text-muted); margin:2px 0;">${escapeHtml(cp.driverBio)}</div>
        <div style="font-size:11.5px;">${escapeHtml(cp.vehicleColor)} ${escapeHtml(cp.vehicleModel)} • <span class="plate-tag">${escapeHtml(cp.vehicleNumber)}</span></div>
      </div>
    </div>

    ${!isHost && !myBooking && cp.status === 'open' && cp.availableSeats > 0 ? `
      <div class="card" style="border-color:var(--sky);">
        <div class="card-title"><span>Reserve Your Seat(s)</span><span>${cp.instantBook ? '⚡ Instant' : '⏳ Approval'}</span></div>
        <div class="inline-row" style="margin-bottom:8px;">
          <select class="input" id="cpPageBookSeats">${Array.from({ length: maxBook }, (_, i) => i + 1).map(n => `<option value="${n}" ${seats === n ? 'selected' : ''}>${n} Seat${n > 1 ? 's' : ''} (₹${n * cp.pricePerSeat})</option>`).join('')}</select>
          <select class="input" id="cpPageBookPay"><option value="wallet" ${paymentMethod === 'wallet' ? 'selected' : ''}>💳 Wallet (₹${user?.walletBalance ?? 0})</option><option value="cash" ${paymentMethod === 'cash' ? 'selected' : ''}>💵 Cash</option><option value="upi" ${paymentMethod === 'upi' ? 'selected' : ''}>📱 UPI</option></select>
        </div>
        <input class="input" id="cpPageBookNote" value="${escapeHtml(ctrl.detailNote || '')}" placeholder="Pickup gate / luggage note..." style="margin-bottom:8px;" />
        <div class="kv-row total" style="margin-bottom:8px;"><span>Total (incl. 5% fee)</span><span style="color:var(--emerald);">₹${total}</span></div>
        <button class="btn btn-emerald btn-block" id="btnPageConfirmCpBook">${cp.instantBook ? `⚡ Confirm ${seats} Seat(s) • ₹${total}` : `⏳ Request ${seats} Seat(s) • ₹${total}`}</button>
      </div>
    ` : myBooking ? `
      <div class="card" style="border-color:var(--emerald);">
        <div class="card-title"><span>🎫 Your Confirmed Seat</span><strong>OTP: ${escapeHtml(myBooking.otp)}</strong></div>
        <div style="font-size:12px;">Booked ${myBooking.seats} seat(s) • Total ₹${myBooking.totalAmount} (${escapeHtml(myBooking.status)})</div>
      </div>
    ` : ''}

    <div class="chat-box">
      <div style="padding:8px 10px; border-bottom:1px solid var(--border); font-size:12px; font-weight:700;">💬 Live Carpool Group Chat (${(cp.chat || []).length})</div>
      <div class="chat-messages" id="cpPageChatFeed">${(cp.chat || []).map(m => `<div class="chat-bubble ${m.senderId === user?.id ? 'me' : m.senderId === 'system' ? 'system' : 'other'}"><strong>${escapeHtml(m.senderName || '')}:</strong> ${escapeHtml(m.text)}</div>`).join('')}</div>
      <form class="chat-input-bar" id="cpPageChatForm"><input class="input" id="cpPageChatInput" placeholder="Coordinate Dehradun pickup point..." autocomplete="off" /><button class="btn btn-emerald btn-sm" type="submit">Send</button></form>
    </div>
  `;
}

function calcFuelSplit(fc) {
  const dist = Math.max(5, Number(fc.distance) || 45);
  const mil = Math.max(4, Number(fc.mileage) || 18);
  const seats = Math.max(1, Math.min(6, Number(fc.seats) || 3));
  const rateMap = { petrol: 96, diesel: 88, cng: 82, ev: 1.3 };
  const totalFuelCost = fc.fuel === 'ev'
    ? Math.round(dist * rateMap.ev)
    : Math.round((dist / mil) * (rateMap[fc.fuel] || 96));
  const perPersonSplit = Math.max(30, Math.round(totalFuelCost / (seats + 1)));
  const ownerRecovery = perPersonSplit * seats;
  return { totalFuelCost, perPersonSplit, ownerRecovery };
}

export function renderCpFuelCalcPage(ctrl) {
  const fc = ctrl.fuelCalc;
  const res = calcFuelSplit(fc);
  return `
    ${cpPageBackBar(ctrl, '⛽ Fuel Split & Earnings Calculator', 'Apne route ke hisaab se exact petrol/CNG split & sahi seat price calculate karein.')}
    <div class="card">
      <div class="inline-row" style="margin-bottom:7px;">
        <div style="flex:1;"><label class="loc-label">Route Distance (km)</label><input class="input" id="fcDist" type="number" min="5" max="2000" value="${fc.distance}" /></div>
        <div style="flex:1;"><label class="loc-label">Fuel Type</label>
          <select class="input" id="fcFuel">
            <option value="petrol" ${fc.fuel === 'petrol' ? 'selected' : ''}>Petrol (₹96/L)</option>
            <option value="diesel" ${fc.fuel === 'diesel' ? 'selected' : ''}>Diesel (₹88/L)</option>
            <option value="cng" ${fc.fuel === 'cng' ? 'selected' : ''}>CNG (₹82/kg)</option>
            <option value="ev" ${fc.fuel === 'ev' ? 'selected' : ''}>EV (₹1.3/km)</option>
          </select>
        </div>
      </div>
      <div class="inline-row">
        <div style="flex:1;"><label class="loc-label">Car Mileage (km/l)</label><input class="input" id="fcMil" type="number" min="5" max="40" value="${fc.mileage}" /></div>
        <div style="flex:1;"><label class="loc-label">Seats Offered</label><input class="input" id="fcSeats" type="number" min="1" max="6" value="${fc.seats}" /></div>
      </div>
    </div>
    <div class="card" id="fcResultCard" style="border-color:rgba(16,185,129,0.45);">
      <div class="card-title">💰 Recommended BlaBla Fair Split</div>
      <div class="kv-row muted"><span>Estimated Fuel Cost</span><span>₹${res.totalFuelCost}</span></div>
      <div class="kv-row"><span>Suggested Price / Seat</span><strong style="color:var(--emerald); font-size:15px;">₹${res.perPersonSplit}</strong></div>
      <div class="kv-row total"><span>Total Fuel Cost Recovered</span><span style="color:var(--sky);">₹${res.ownerRecovery}</span></div>
      <button class="btn btn-emerald btn-block" id="btnUseFuelPricePub" style="margin-top:9px;">Use ₹${res.perPersonSplit}/seat &amp; Publish Ride →</button>
    </div>
  `;
}

export function renderCpSafetyTrustPage(ctrl) {
  const ladiesRides = (ctrl.app.state.carpools || []).filter(c => c.status === 'open' && c.ladiesOnly);
  return `
    ${cpPageBackBar(ctrl, '👩 Ladies-Only Safe Pool & Trust Centre', 'Verified hosts, Female-only carpools, Max-2-in-back comfort aur 1090 safety desk.')}
    <div class="card">
      <div class="card-title">👩 Active Ladies-Only Carpools (${ladiesRides.length})</div>
      ${ladiesRides.length === 0 ? `<div style="font-size:12px; color:var(--text-muted);">No active Ladies-Only ride at this hour — publish or filter when available.</div>` : ladiesRides.map(cp => `
        <div class="place-click-card" data-cp-open="${cp.id}" style="padding:8px 4px; border-bottom:1px solid var(--border); font-size:12px;">
          <div style="display:flex; justify-content:space-between;">
            <strong>${escapeHtml(cp.from)} → ${escapeHtml(cp.to)}</strong>
            <strong style="color:var(--emerald);">₹${cp.pricePerSeat}</strong>
          </div>
          <div style="color:var(--text-muted); font-size:11px;">👩 Host: ${escapeHtml(cp.driverName)} (★ ${cp.driverRating}) • ${cp.date} ${cp.departureTime}</div>
        </div>
      `).join('')}
    </div>
    <div class="card">
      <div class="card-title">🛡️ Dehradun Carpool Safety Standards</div>
      <div style="font-size:11.5px; line-height:1.5; color:var(--text-muted);">
        ✅ Aadhaar + Driving Licence Verified Car Owners.<br/>
        ✅ Ladies-Only rides enforce female profile verification server-side.<br/>
        ✅ Safe Public Pickup Zones: Dehradun Railway Gate 1, Clock Tower, Pacific Mall &amp; ISBT.
      </div>
      <button class="btn btn-danger btn-sm btn-block" id="btnCpWomenHelpline" style="margin-top:8px;">🚨 Women Helpline 1090 / Gaura Shakti Alert</button>
    </div>
  `;
}

export function renderCpCorridorsPage(ctrl) {
  const list = ctrl.app.state.carpoolExtra?.CARPOOL_CORRIDORS || [];
  return `
    ${cpPageBackBar(ctrl, '📍 Popular Corridors & Boarding Points', 'Dehradun se Mussoorie, Haridwar, Rishikesh, Airport, Chakrata & intercity hubs.')}
    ${list.map(c => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <strong style="font-size:13px;">🛣️ ${escapeHtml(c.route)}</strong>
            <div style="font-size:11px; color:var(--sky); margin-top:2px;">📏 ${escapeHtml(c.distance)}</div>
          </div>
          <strong style="color:var(--emerald); font-size:13px;">${escapeHtml(c.avgFare)}</strong>
        </div>
        <div style="font-size:11px; color:var(--text-muted); margin:5px 0 8px;">🚏 <strong>Boarding Hubs:</strong> ${escapeHtml(c.boardingHubs)}</div>
        <button class="btn btn-primary btn-sm btn-block" data-cp-corridor-search="${escapeHtml(c.from)}|${escapeHtml(c.to)}">Search Rides on This Corridor →</button>
      </div>
    `).join('')}
  `;
}

export function renderCpRecurringPoolsPage(ctrl) {
  const pools = ctrl.app.state.carpoolExtra?.RECURRING_POOLS || [];
  return `
    ${cpPageBackBar(ctrl, '🔁 Daily Office & College Commute Pools', 'Mon–Fri fixed-time carpools for IT Park, UPES Bidholi, Graphic Era & DIT.')}
    ${pools.map(p => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <strong style="font-size:13px;">🚘 ${escapeHtml(p.title)}</strong>
          <strong style="color:var(--emerald);">${escapeHtml(p.fare)}</strong>
        </div>
        <div style="font-size:11px; color:var(--text-muted); margin:4px 0 6px;">🕒 ${escapeHtml(p.schedule)} • ${escapeHtml(p.seats)}</div>
        <div class="cp-pref-pills" style="margin:0 0 7px;">
          ${(p.tags || []).map(tg => `<span class="cp-pref highlight">${escapeHtml(tg)}</span>`).join('')}
        </div>
        <button class="btn btn-outline btn-sm btn-block" id="btnCpOpenStudentPass">🎓 Book Monthly Campus Carpool Pass →</button>
      </div>
    `).join('')}
  `;
}

export function renderCpRideRequestsPage(ctrl) {
  const reqs = ctrl.app.state.carpoolRequests || [];
  return `
    ${cpPageBackBar(ctrl, '🙋 "Seat Chahiye" Request Board', 'Agar exact carpool na mile to apni ride request post karein — car owners match kar sakte hain.')}
    <form class="card" id="cpRequestForm">
      <div class="card-title">📝 Post a Passenger Seat Request</div>
      <div class="inline-row" style="margin-bottom:6px;">
        <input class="input" id="cprFrom" list="cpHubList" placeholder="From (e.g., ISBT Dehradun)" required />
        <input class="input" id="cprTo" list="cpHubList" placeholder="To (e.g., Mussoorie)" required />
      </div>
      <div class="inline-row" style="margin-bottom:6px;">
        <input class="input" id="cprDate" type="date" value="${new Date(Date.now() + 86400000).toISOString().slice(0, 10)}" />
        <input class="input" id="cprTime" type="time" value="08:00" />
        <input class="input" id="cprMax" type="number" min="40" value="160" placeholder="Max ₹" style="width:82px;" />
      </div>
      <div class="inline-row" style="margin-bottom:7px;">
        <select class="input" id="cprSeats" style="width:105px;"><option value="1">1 Seat</option><option value="2">2 Seats</option><option value="3">3 Seats</option></select>
        <input class="input" id="cprNote" placeholder="Note (e.g., Light bag, morning flight)" style="flex:1;" />
      </div>
      <button type="submit" class="btn btn-emerald btn-block">Post "Seat Chahiye" Request →</button>
    </form>

    <div class="card">
      <div class="card-title">📢 Live Passenger Requests (${reqs.length})</div>
      ${reqs.map(r => `
        <div style="padding:8px 0; border-bottom:1px solid var(--border); font-size:12px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong>${escapeHtml(r.from)} → ${escapeHtml(r.to)}</strong>
            <span class="status-pill ${r.status === 'open' ? 'searching' : 'completed'}">${escapeHtml(r.status)}</span>
          </div>
          <div style="font-size:11px; color:var(--text-muted); margin:3px 0;">👤 ${escapeHtml(r.userName)} • ${escapeHtml(r.date)} ${escapeHtml(r.time)} • ${r.seats} seat(s) • Budget ₹${r.maxPrice}</div>
          ${r.note ? `<div style="font-size:10.5px; color:var(--sky); margin-bottom:5px;">"${escapeHtml(r.note)}"</div>` : ''}
          ${r.status === 'open' ? `<button class="btn btn-outline btn-sm" data-cp-match-req="${r.id}|${escapeHtml(r.from)}|${escapeHtml(r.to)}|${r.maxPrice}">🚘 Offer My Seat &amp; Match →</button>` : ''}
        </div>
      `).join('')}
    </div>
  `;
}

export function renderCpHostsRatingsPage(ctrl) {
  const hostMap = new Map();
  for (const cp of (ctrl.app.state.carpools || [])) {
    if (!hostMap.has(cp.driverId)) {
      hostMap.set(cp.driverId, {
        driverId: cp.driverId,
        driverName: cp.driverName,
        rating: cp.driverRating || 4.8,
        trips: cp.driverTrips || 12,
        verified: cp.driverVerified,
        bio: cp.driverBio || 'Verified Dehradun Car Share Host',
        openRides: []
      });
    }
    if (cp.status === 'open') hostMap.get(cp.driverId).openRides.push(cp);
  }
  const hosts = Array.from(hostMap.values()).sort((a, b) => (b.rating - a.rating) || (b.trips - a.trips));
  return `
    ${cpPageBackBar(ctrl, '⭐ Top Verified Dehradun Carpool Hosts', 'High-rated co-traveller captains running Mussoorie, Haridwar, Rishikesh & Airport routes.')}
    ${hosts.map((h, i) => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <div>
            <strong style="font-size:13.5px;">#${i + 1} ${escapeHtml(h.driverName)} ${h.verified ? '✅' : ''}</strong>
            <div style="font-size:11px; color:var(--text-muted);">${h.trips} trips hosted • ${h.openRides.length} active ride(s)</div>
          </div>
          <span class="status-pill completed">★ ${h.rating}</span>
        </div>
        <div style="font-size:11.5px; color:var(--text-muted); margin:5px 0;">${escapeHtml(h.bio)}</div>
        ${h.openRides.slice(0, 2).map(cp => `
          <div style="display:flex; justify-content:space-between; align-items:center; padding:5px 0; border-top:1px dashed var(--border); font-size:11.5px;">
            <span>${escapeHtml(cp.from)} → ${escapeHtml(cp.to)} (₹${cp.pricePerSeat})</span>
            <button class="btn btn-outline btn-sm" data-cp-open="${escapeHtml(cp.id)}">View →</button>
          </div>
        `).join('')}
      </div>
    `).join('')}
  `;
}

export function renderCpBoardingPassPage(ctrl) {
  const b = (ctrl.app.state.carpoolBookings || []).find(x => x.id === ctrl.selectedTicketBookingId);
  const cp = b && (ctrl.app.state.carpools || []).find(c => c.id === b.carpoolId);
  if (!b || !cp) return ctrl.renderMyTripsTab();
  const waText = encodeURIComponent(`Dehradun Junction Carpool Boarding Pass\nRoute: ${cp.from} -> ${cp.to}\nDate: ${cp.date} ${cp.departureTime}\nHost: ${cp.driverName} (${cp.vehicleNumber})\nBoarding OTP: ${b.otp}\nSeats: ${b.seats} | Total: ₹${b.totalAmount}`);
  return `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-cp-tab="mytrips">← My Trips</button>
      <span class="status-pill ${b.status === 'confirmed' ? 'completed' : 'searching'}">${escapeHtml(b.status)}</span>
    </div>
    <div class="section-heading">🎫 Carpool Boarding Pass #${escapeHtml(b.id.slice(-5))}</div>
    <div class="section-sub">Show this 4-digit Boarding OTP to host captain at pickup gate.</div>
    <div class="card" style="border-color:rgba(16,185,129,0.5);">
      <div class="kv-row"><span>Passenger</span><strong>${escapeHtml(b.userName)}</strong></div>
      <div class="kv-row"><span>Route</span><strong>${escapeHtml(cp.from)} → ${escapeHtml(cp.to)}</strong></div>
      <div class="kv-row"><span>Schedule</span><span>${escapeHtml(cp.date)} • ${escapeHtml(cp.departureTime)}</span></div>
      <div class="kv-row"><span>Host &amp; Car</span><span>${escapeHtml(cp.driverName)} (${escapeHtml(cp.vehicleNumber)})</span></div>
      <div class="kv-row"><span>Seats Booked</span><strong>${b.seats}</strong></div>
      <div class="kv-row"><span>Boarding OTP</span><strong style="letter-spacing:0.25em; font-size:18px; color:var(--emerald);">${escapeHtml(b.otp)}</strong></div>
      <div class="kv-row total"><span>Total Paid</span><span>₹${b.totalAmount}</span></div>
    </div>
    <div class="inline-row" style="gap:6px; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" id="btnCpPassPrint" style="flex:1;">🖨️ Print Pass</button>
      <button class="btn btn-primary btn-sm" data-cp-open="${escapeHtml(cp.id)}" style="flex:1;">💬 Open Ride &amp; Chat</button>
    </div>
    <a class="btn btn-emerald btn-block" href="https://wa.me/?text=${waText}" target="_blank" rel="noopener" style="text-decoration:none;">📲 Share Boarding Pass on WhatsApp</a>
  `;
}

export function renderCpRulesPage(ctrl) {
  const rules = ctrl.app.state.carpoolExtra?.CARPOOL_RULES || [];
  return `
    ${cpPageBackBar(ctrl, '🧳 Carpool Etiquette, Baggage & Refund Rules', 'Co-passenger comfort rules, luggage limit & cancellation policy.')}
    ${rules.map(r => `
      <div class="card">
        <div style="font-weight:800; font-size:13px; margin-bottom:4px;">${escapeHtml(r.title)}</div>
        <div style="font-size:11.5px; color:var(--text-muted); line-height:1.45;">${escapeHtml(r.desc)}</div>
      </div>
    `).join('')}
  `;
}

export function bindCarpoolInsideEvents(ctrl) {
  ctrl.container.querySelector('#cpPageBookSeats')?.addEventListener('change', (e) => {
    ctrl.detailSeats = Number(e.target.value) || 1;
    ctrl.render();
  });
  ctrl.container.querySelector('#cpPageBookPay')?.addEventListener('change', (e) => {
    ctrl.detailPay = e.target.value;
    ctrl.render();
  });
  ctrl.container.querySelector('#cpPageBookNote')?.addEventListener('input', (e) => {
    ctrl.detailNote = e.target.value;
  });
  ctrl.container.querySelector('#btnPageConfirmCpBook')?.addEventListener('click', async () => {
    const user = ctrl.app.getCurrentUser();
    const cp = (ctrl.app.state.carpools || []).find(c => c.id === ctrl.selectedCarpoolId);
    if (!cp || !user) return;
    try {
      const res = await API.carpoolAction(cp.id, 'book', {
        userId: user.id,
        seats: ctrl.detailSeats || 1,
        paymentMethod: ctrl.detailPay || 'wallet',
        note: ctrl.detailNote || ''
      });
      playChime('success');
      ctrl.subTab = 'mytrips';
      ctrl.app.toast(res.booking.status === 'confirmed' ? `🎉 Seat confirmed! OTP: ${res.booking.otp}` : '⏳ Seat request sent to host!');
      ctrl.render();
    } catch (err) {
      ctrl.app.toast(err.message, 'error');
    }
  });
  ctrl.container.querySelector('#cpPageChatForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const user = ctrl.app.getCurrentUser();
    const inp = ctrl.container.querySelector('#cpPageChatInput');
    const text = inp?.value.trim();
    if (!text || !user || !ctrl.selectedCarpoolId) return;
    inp.value = '';
    try {
      await API.carpoolAction(ctrl.selectedCarpoolId, 'chat', { senderId: user.id, senderName: user.name, text });
    } catch (err) {
      ctrl.app.toast(err.message, 'error');
    }
  });

  const reCalcFuel = () => {
    const dEl = ctrl.container.querySelector('#fcDist');
    if (!dEl) return;
    ctrl.fuelCalc.distance = Number(dEl.value) || 45;
    ctrl.fuelCalc.fuel = ctrl.container.querySelector('#fcFuel')?.value || 'petrol';
    ctrl.fuelCalc.mileage = Number(ctrl.container.querySelector('#fcMil')?.value) || 18;
    ctrl.fuelCalc.seats = Number(ctrl.container.querySelector('#fcSeats')?.value) || 3;
    const res = calcFuelSplit(ctrl.fuelCalc);
    const out = ctrl.container.querySelector('#fcResultCard');
    if (out) {
      out.innerHTML = `
        <div class="card-title">💰 Recommended BlaBla Fair Split</div>
        <div class="kv-row muted"><span>Estimated Fuel Cost</span><span>₹${res.totalFuelCost}</span></div>
        <div class="kv-row"><span>Suggested Price / Seat</span><strong style="color:var(--emerald); font-size:15px;">₹${res.perPersonSplit}</strong></div>
        <div class="kv-row total"><span>Total Fuel Cost Recovered</span><span style="color:var(--sky);">₹${res.ownerRecovery}</span></div>
        <button class="btn btn-emerald btn-block" id="btnUseFuelPricePub" style="margin-top:9px;">Use ₹${res.perPersonSplit}/seat &amp; Publish Ride →</button>
      `;
      ctrl.container.querySelector('#btnUseFuelPricePub')?.addEventListener('click', () => {
        ctrl.pub.pricePerSeat = res.perPersonSplit;
        ctrl.subTab = 'publish';
        ctrl.render();
      });
    }
  };
  ['#fcDist', '#fcFuel', '#fcMil', '#fcSeats'].forEach(sel => {
    ctrl.container.querySelector(sel)?.addEventListener('input', reCalcFuel);
    ctrl.container.querySelector(sel)?.addEventListener('change', reCalcFuel);
  });
  ctrl.container.querySelector('#btnUseFuelPricePub')?.addEventListener('click', () => {
    ctrl.pub.pricePerSeat = calcFuelSplit(ctrl.fuelCalc).perPersonSplit;
    ctrl.subTab = 'publish';
    ctrl.render();
  });

  ctrl.container.querySelector('#btnCpWomenHelpline')?.addEventListener('click', () => {
    ctrl.app.toast('🚨 Connected to 1090 Women Helpline / Gaura Shakti Support (Local Sim)', 'warn');
  });

  ctrl.container.querySelectorAll('[data-cp-corridor-search]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [f, t] = btn.dataset.cpCorridorSearch.split('|');
      ctrl.searchFrom = f.split(' ')[0];
      ctrl.searchTo = t.split(' ')[0];
      ctrl.subTab = 'search';
      ctrl.render();
    });
  });

  ctrl.container.querySelector('#btnCpOpenStudentPass')?.addEventListener('click', () => {
    ctrl.app.hubCtrl.screen = 'tiffin_pass';
    ctrl.app.setMode('home');
  });

  ctrl.container.querySelector('#cpRequestForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const user = ctrl.app.getCurrentUser();
    if (!user) return;
    try {
      await API.createCarpoolRequest({
        userId: user.id,
        from: ctrl.container.querySelector('#cprFrom')?.value,
        to: ctrl.container.querySelector('#cprTo')?.value,
        date: ctrl.container.querySelector('#cprDate')?.value,
        time: ctrl.container.querySelector('#cprTime')?.value,
        maxPrice: Number(ctrl.container.querySelector('#cprMax')?.value || 160),
        seats: Number(ctrl.container.querySelector('#cprSeats')?.value || 1),
        note: ctrl.container.querySelector('#cprNote')?.value
      });
      playChime('success');
      ctrl.app.toast('🙋 Passenger request posted to Dehradun Ride Board!');
      ctrl.render();
    } catch (err) {
      ctrl.app.toast(err.message, 'error');
    }
  });

  ctrl.container.querySelector('#btnCpPassPrint')?.addEventListener('click', () => window.print());

  ctrl.container.querySelectorAll('[data-cp-match-req]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const [id, from, to, price] = btn.dataset.cpMatchReq.split('|');
      try {
        await API.matchCarpoolRequest(id);
        ctrl.pub.from = from;
        ctrl.pub.to = to;
        ctrl.pub.pricePerSeat = Number(price) || 140;
        ctrl.subTab = 'publish';
        ctrl.app.toast('✅ Matched! Pre-filled Publish Ride form with passenger route.');
        ctrl.render();
      } catch (err) {
        ctrl.app.toast(err.message, 'error');
      }
    });
  });
}
