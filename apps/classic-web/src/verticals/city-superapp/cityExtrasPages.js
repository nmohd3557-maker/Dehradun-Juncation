import { API, setAuthToken } from '../../core/apiClient.js?v=35';
import { playChime } from '../../core/sound.js?v=4';
import { escapeHtml } from '../../core/utils.js?v=4';

export function renderParcelPage(hub) {
  const options = hub.app.state.cityHubCatalog?.parcelOptions || [];
  const uid = hub.app.currentUserId;
  const myParcels = (hub.app.state.cityOrders || []).filter(o => o.userId === uid && o.orderType === 'parcel');
  return `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="home">← Home</button>
      <button class="btn btn-outline btn-sm" data-go-screen="my_bookings">🎫 My Bookings (${myParcels.length})</button>
    </div>
    <div class="section-heading">📦 ${hub.t('Express Parcel & Courier', 'एक्सप्रेस पार्सल व कूरियर')}</div>
    <div class="section-sub">Send college documents, urgent medicines, house keys or luggage across Dehradun, Mussoorie, Rishikesh &amp; Haridwar.</div>

    <div class="card">
      <div class="card-title"><span>📍 Pickup &amp; Drop Details</span></div>
      <div class="inline-row" style="gap:6px; margin-bottom:6px;">
        <input class="input" id="prcPickupNote" placeholder="Pickup landmark (e.g. ISBT / Rajpur Rd) &amp; Receiver phone" value="Clock Tower → UPES Bidholi (Docs)" />
      </div>
      <div style="font-size:11px; color:var(--text-muted);">Every parcel order gets a 4-digit Delivery PIN &amp; instant GST invoice.</div>
    </div>

    ${options.map(p => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <div style="font-weight:800; font-size:13.5px;">🚚 ${escapeHtml(p.name)}</div>
            <div style="font-size:11px; color:var(--sky); margin-top:2px;">${escapeHtml(p.badge)} • ${escapeHtml(p.eta)}</div>
          </div>
          <strong style="color:var(--emerald); font-size:16px;">₹${p.price}</strong>
        </div>
        <div style="font-size:11.5px; margin:6px 0 3px;"><strong>Weight Limit:</strong> ${escapeHtml(p.maxWeight)}</div>
        <div style="font-size:11px; color:var(--text-muted); margin-bottom:8px;">✨ ${escapeHtml(p.bestFor)}</div>
        <div class="inline-row" style="gap:6px;">
          <button class="btn btn-emerald btn-sm" data-parcel-book="${p.id}|upi" style="flex:1;">Send via UPI (₹${Math.round(p.price * 1.05)})</button>
          <button class="btn btn-outline btn-sm" data-parcel-book="${p.id}|wallet">Wallet</button>
          <button class="btn btn-outline btn-sm" data-parcel-book="${p.id}|pay_at_pickup">Cash Pickup</button>
        </div>
      </div>
    `).join('')}

    ${myParcels.length ? `
      <div class="card">
        <div class="card-title"><span>📋 Recent Parcel Orders (${myParcels.length})</span></div>
        ${myParcels.slice(0, 5).map(o => `
          <div style="display:flex; justify-content:space-between; align-items:center; padding:7px 0; border-bottom:1px dashed var(--border); font-size:12px;">
            <div>
              <strong>${escapeHtml(o.title)}</strong>
              <div style="font-size:11px; color:var(--text-muted);">${escapeHtml(o.pickupNote || o.areaSummary)} • PIN: <strong>${escapeHtml(o.verificationPin)}</strong></div>
            </div>
            <button class="btn btn-outline btn-sm" data-view-city-order="${o.id}">View</button>
          </div>
        `).join('')}
      </div>
    ` : ''}
  `;
}

export function renderExpRoadWeatherPage(hub) {
  const list = hub.app.state.cityHubCatalog?.roadWeatherAlerts || [];
  return `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="explore">← Explore Hub</button>
      <button class="btn btn-outline btn-sm" data-go-screen="exp_events_calendar">🎪 Mela &amp; Events</button>
    </div>
    <div class="section-heading">🌦️ ${hub.t('Hill Road & Weather Status', 'पहाड़ी सड़क व मौसम अलर्ट')}</div>
    <div class="section-sub">Live visibility, fog, elephant corridor &amp; Char Dham gate timings around Dehradun.</div>
    ${list.map(w => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <strong style="font-size:13px;">🛣️ ${escapeHtml(w.corridor)}</strong>
          <span class="status-pill ${w.status === 'CLEAR' ? 'completed' : 'searching'}">${escapeHtml(w.status)}</span>
        </div>
        <div style="font-size:11.5px; color:var(--sky); margin:5px 0 3px;">${escapeHtml(w.weather)} • ${escapeHtml(w.delayMin)}</div>
        <div style="font-size:11.5px; color:var(--text-muted); line-height:1.4;">⚠️ ${escapeHtml(w.advisory)}</div>
      </div>
    `).join('')}
  `;
}

export function renderExpEventsCalendarPage(hub) {
  const events = hub.app.state.cityHubCatalog?.eventsCalendar || [];
  return `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="explore">← Explore Hub</button>
      <button class="btn btn-outline btn-sm" data-go-screen="exp_road_weather">🌦️ Road Weather</button>
    </div>
    <div class="section-heading">🎪 ${hub.t('Dehradun Mela & Events Calendar', 'देहरादून मेला व इवेंट्स कैलेंडर')}</div>
    <div class="section-sub">Annual festivals, IMA Passing Out Parade traffic diversions &amp; Mussoorie carnivals.</div>
    ${events.map(ev => `
      <div class="card">
        <div style="font-weight:800; font-size:13.5px;">🎭 ${escapeHtml(ev.name)}</div>
        <div style="font-size:11px; color:var(--emerald); margin-top:2px;">📍 ${escapeHtml(ev.location)}</div>
        <div style="font-size:11.5px; margin:5px 0;"><strong>🗓️ Schedule:</strong> ${escapeHtml(ev.schedule)}</div>
        <div style="font-size:11.5px; color:var(--amber); margin-bottom:4px;">🚧 <strong>Traffic Impact:</strong> ${escapeHtml(ev.impact)}</div>
        <div style="font-size:11px; color:var(--text-muted);">💡 ${escapeHtml(ev.tip)}</div>
      </div>
    `).join('')}
  `;
}

export function renderPropMyInquiriesPage(hub) {
  const uid = hub.app.currentUserId;
  const mine = (hub.app.state.propertyInquiries || []).filter(i => i.userId === uid);
  return `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="property">← Property Listings</button>
      <button class="btn btn-outline btn-sm" data-go-screen="prop_localities">🏘️ Locality Guide</button>
    </div>
    <div class="section-heading">📅 ${hub.t('My Site Visits & Property Inquiries', 'मेरी प्रॉपर्टी विज़िट व इन्क्वायरी')}</div>
    <div class="section-sub">Track scheduled site visits or cancel a booking before going.</div>
    ${mine.length === 0 ? `
      <div class="card" style="text-align:center; padding:22px 12px;">
        <div style="font-size:26px; margin-bottom:6px;">🏢</div>
        <div style="font-weight:700;">Abhi koi property site visit schedule nahi hai</div>
        <button class="btn btn-primary btn-sm" data-go-screen="property" style="margin-top:10px;">Browse Flats, Plots &amp; Shops →</button>
      </div>
    ` : mine.map(i => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:4px;">
          <strong style="font-size:13px;">${escapeHtml(i.propertyTitle)}</strong>
          <span class="status-pill ${i.status === 'cancelled' ? 'cancelled' : 'completed'}">${escapeHtml(i.status)}</span>
        </div>
        <div style="font-size:11.5px; color:var(--text-muted);">📍 ${escapeHtml(i.propertyArea)} • <strong>${escapeHtml(i.priceLabel)}</strong></div>
        <div style="font-size:11.5px; margin:5px 0;">🗓️ Visit: <strong>${escapeHtml(i.visitDate)}</strong> at <strong>${escapeHtml(i.visitTime)}</strong></div>
        ${i.note ? `<div style="font-size:11px; color:var(--text-dim); margin-bottom:8px;">📝 ${escapeHtml(i.note)}</div>` : ''}
        <div class="inline-row" style="gap:6px;">
          <button class="btn btn-outline btn-sm" data-prop-detail="${escapeHtml(i.propertyId)}" style="flex:1;">View Property</button>
          ${i.status !== 'cancelled' ? `<button class="btn btn-danger btn-sm" data-cancel-prop-inq="${escapeHtml(i.id)}">Cancel Visit</button>` : ''}
        </div>
      </div>
    `).join('')}
  `;
}

export function renderPropLocalitiesPage(hub) {
  const locs = hub.app.state.cityHubCatalog?.propertyLocalities || [];
  return `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="property">← Property Listings</button>
      <button class="btn btn-outline btn-sm" data-go-screen="prop_my_inquiries">📅 My Visits</button>
    </div>
    <div class="section-heading">🏘️ ${hub.t('Dehradun Locality Livability Guide', 'देहरादून कॉलोनी व एरिया गाइड')}</div>
    <div class="section-sub">Compare average 2BHK rent, plot rates, power/water reliability &amp; suitability across belts.</div>
    ${locs.map(l => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
          <strong style="font-size:13.5px;">📍 ${escapeHtml(l.locality)}</strong>
          <span class="status-pill completed">${escapeHtml(l.waterPower)}</span>
        </div>
        <div style="font-size:11.5px; margin:5px 0 3px;"><strong>2BHK Rent:</strong> <span style="color:var(--emerald); font-weight:700;">${escapeHtml(l.avg2BhkRent)}</span></div>
        <div style="font-size:11.5px; margin-bottom:3px;"><strong>Plot Rate:</strong> ${escapeHtml(l.plotSqFt)}</div>
        <div style="font-size:11px; color:var(--sky); margin-bottom:3px;">🎯 Best For: ${escapeHtml(l.bestFor)}</div>
        <div style="font-size:11px; color:var(--text-muted);">💡 ${escapeHtml(l.note)}</div>
      </div>
    `).join('')}
  `;
}

export function renderCityParkingTrafficPage(hub) {
  const spots = hub.app.state.cityHubCatalog?.cityParkingTraffic || [];
  return `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="home">← Home</button>
      <button class="btn btn-outline btn-sm" data-go-screen="city_govt_directory">🏛️ Govt Offices</button>
    </div>
    <div class="section-heading">🅿️ ${hub.t('Parking Finder & Mall Rd Rules', 'पार्किंग व ट्रैफिक नियम')}</div>
    <div class="section-sub">Clock Tower, Paltan Bazaar, Parade Ground &amp; Mussoorie Mall Road vehicle barrier timings.</div>
    ${spots.map(s => `
      <div class="card">
        <div style="font-weight:800; font-size:13.5px;">🅿️ ${escapeHtml(s.spot)}</div>
        <div style="font-size:11px; color:var(--sky); margin-top:2px;">📍 ${escapeHtml(s.area)}</div>
        <div style="font-size:11.5px; color:var(--emerald); font-weight:700; margin:5px 0 3px;">💳 ${escapeHtml(s.fee)}</div>
        <div style="font-size:11.5px; color:var(--text-muted); margin-bottom:8px;">🚦 ${escapeHtml(s.rule)}</div>
        <button class="btn btn-outline btn-sm" data-hub-cab="${escapeHtml(s.nodeId)}">🚕 Book Drop Here</button>
      </div>
    `).join('')}
  `;
}

export function renderCityGovtDirectoryPage(hub) {
  const offices = hub.app.state.cityHubCatalog?.cityGovtDirectory || [];
  return `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="home">← Home</button>
      <button class="btn btn-outline btn-sm" data-go-screen="city_parking_traffic">🅿️ Parking &amp; Traffic</button>
    </div>
    <div class="section-heading">🏛️ ${hub.t('Dehradun Govt & Citizen Directory', 'देहरादून सरकारी ऑफिस व हेल्पडेस्क')}</div>
    <div class="section-sub">RTO UK-07, MDDA, Nagar Nigam, Passport Seva Kendra &amp; Char Dham Yatra Biometric booths.</div>
    ${offices.map(g => `
      <div class="card">
        <div style="font-weight:800; font-size:13.5px;">🏛️ ${escapeHtml(g.office)}</div>
        <div style="font-size:11px; color:var(--sky); margin-top:2px;">📍 ${escapeHtml(g.area)}</div>
        <div style="font-size:11.5px; margin:5px 0 3px;">🕒 <strong>${escapeHtml(g.timings)}</strong></div>
        <div style="font-size:11.5px; color:var(--text-muted); margin-bottom:8px;">📋 ${escapeHtml(g.services)}</div>
        <button class="btn btn-primary btn-sm" data-hub-cab="${escapeHtml(g.nodeId)}">🚕 Book Cab to Office</button>
      </div>
    `).join('')}
  `;
}

export function bindCityExtrasEvents(hub) {
  hub.container.querySelectorAll('[data-parcel-book]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const [optionId, paymentMethod] = btn.dataset.parcelBook.split('|');
      const pickupNote = hub.container.querySelector('#prcPickupNote')?.value?.trim() || 'Dehradun Express Parcel';
      try {
        const res = await API.createCityOrder({
          userId: hub.app.currentUserId,
          orderType: 'parcel',
          optionId,
          pickupNote,
          paymentMethod
        });
        playChime('success');
        await hub.app.refreshBootstrap();
        hub.selectedCityOrderId = res.order.id;
        hub.screen = 'city_order_detail';
        hub.render();
        hub.app.toast(`📦 Parcel Booked! Code ${res.order.code} (PIN ${res.order.verificationPin})`);
      } catch (err) {
        hub.app.toast(err.message, 'error');
      }
    });
  });

  hub.container.querySelectorAll('[data-cancel-prop-inq]').forEach(btn => {
    btn.addEventListener('click', async () => {
      try {
        await API.cancelPropertyInquiry(btn.dataset.cancelPropInq);
        await hub.app.refreshBootstrap();
        hub.render();
        hub.app.toast('Site visit cancelled.');
      } catch (err) {
        hub.app.toast(err.message, 'error');
      }
    });
  });

  hub.container.querySelector('#inpPnrLookup')?.addEventListener('input', (e) => {
    hub.pnrQuery = e.target.value;
    hub.render();
    const el = hub.container.querySelector('#inpPnrLookup');
    if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
  });

  hub.container.querySelector('#frmStuRoommate')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const user = hub.app.getCurrentUser();
    if (!user) return;
    try {
      await API.postRoommate({
        userId: user.id,
        college: hub.container.querySelector('#rmCollege')?.value,
        belt: hub.container.querySelector('#rmBelt')?.value,
        genderPref: hub.container.querySelector('#rmGender')?.value,
        budgetMonthly: Number(hub.container.querySelector('#rmBudget')?.value || 6500),
        habits: hub.container.querySelector('#rmHabits')?.value,
        note: hub.container.querySelector('#rmNote')?.value
      });
      playChime('success');
      await hub.app.refreshBootstrap();
      hub.render();
      hub.app.toast('🤝 Roommate post published live!');
    } catch (err) {
      hub.app.toast(err.message, 'error');
    }
  });

  hub.container.querySelectorAll('[data-close-roommate]').forEach(btn => {
    btn.addEventListener('click', async () => {
      try {
        await API.closeRoommate(btn.dataset.closeRoommate);
        await hub.app.refreshBootstrap();
        hub.render();
        hub.app.toast('Roommate post closed.');
      } catch (err) {
        hub.app.toast(err.message, 'error');
      }
    });
  });

  hub.container.querySelector('#btnNtfMarkRead')?.addEventListener('click', () => {
    hub.app.markAllNotificationsRead();
    hub.render();
  });

  hub.container.querySelector('#btnNtfClear')?.addEventListener('click', () => {
    hub.app.clearNotifications();
    hub.render();
  });

  hub.container.querySelectorAll('[data-prop-status-toggle]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const [id, status] = btn.dataset.propStatusToggle.split('|');
      try {
        await API.updatePropertyStatus(id, { status });
        await hub.app.refreshBootstrap();
        hub.render();
        hub.app.toast(`🏢 Property marked as ${status.toUpperCase()}!`);
      } catch (err) {
        hub.app.toast(err.message, 'error');
      }
    });
  });

  hub.container.querySelector('#inpFaqSearch')?.addEventListener('input', (e) => {
    hub.faqQuery = e.target.value;
    hub.render();
    const inp = hub.container.querySelector('#inpFaqSearch');
    if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
  });

  hub.container.querySelector('#btnSaveOfflinePack')?.addEventListener('click', () => {
    const user = hub.app.getCurrentUser();
    const uid = hub.app.currentUserId;
    const snap = {
      savedAt: new Date().toISOString(),
      emergencyContact: user?.emergencyContact || null,
      helplines: hub.app.state.visitorEssentials?.helplines || [
        { label: 'Police / Fire', number: '112' },
        { label: 'Ambulance', number: '108' },
        { label: 'Women Helpline', number: '1090' },
        { label: 'Tourist Info', number: '1364' }
      ],
      passes: [
        ...(hub.app.state.travelBookings || []).filter(b => b.userId === uid && b.status === 'confirmed').map(b => `${b.pnr} | ${b.title} | PIN: ${b.boardingCode}`),
        ...(hub.app.state.cityOrders || []).filter(o => o.userId === uid && o.status === 'confirmed').map(o => `${o.code} | ${o.title} | PIN: ${o.verificationPin}`)
      ]
    };
    try { localStorage.setItem('dj_offline_pack_v1', JSON.stringify(snap)); } catch {}
    hub.app.toast('📶 Offline Hill Emergency Pack saved to device!');
    hub.render();
  });

  hub.container.querySelector('#inpAllSvcSearch')?.addEventListener('input', (e) => {
    hub.allSvcQuery = e.target.value;
    hub.render();
    const inp = hub.container.querySelector('#inpAllSvcSearch');
    if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
  });

  hub.container.querySelectorAll('[data-svc-mode-jump]').forEach(btn => {
    btn.addEventListener('click', () => {
      hub.app.setMode(btn.dataset.svcModeJump);
    });
  });

  hub.container.querySelector('#frmOtpReq')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const phone = hub.container.querySelector('#otpPhone')?.value?.trim();
    try {
      const res = await API.requestOtp({ phone });
      hub.otpPendingPhone = res.phone;
      hub.otpDemoHint = res.demoOtp;
      hub.render();
      hub.app.toast(`📲 OTP Sent to ${res.phone} (Demo Code: ${res.demoOtp})`);
    } catch (err) {
      hub.app.toast(err.message, 'error');
    }
  });

  hub.container.querySelector('#frmOtpVerify')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const otp = hub.container.querySelector('#otpCode')?.value?.trim();
    const name = hub.container.querySelector('#otpName')?.value?.trim();
    try {
      const res = await API.verifyOtp({ phone: hub.otpPendingPhone, otp, name });
      if (res.token) setAuthToken(res.token);
      hub.app.currentUserId = res.user.id;
      localStorage.setItem('rideflow_user_id', res.user.id);
      hub.otpPendingPhone = '';
      hub.otpDemoHint = '';
      await hub.app.refreshBootstrap();
      hub.app.toast(`✅ Signed in as ${res.user.name}!`);
      hub.screen = 'home';
      hub.render();
    } catch (err) {
      hub.app.toast(err.message, 'error');
    }
  });

  hub.container.querySelector('#btnOtpResetPhone')?.addEventListener('click', () => {
    hub.otpPendingPhone = '';
    hub.otpDemoHint = '';
    hub.render();
  });

  hub.container.querySelector('#btnAuthLogout')?.addEventListener('click', async () => {
    try { await API.logoutSession(); } catch {}
    setAuthToken('');
    localStorage.removeItem('rideflow_user_id');
    hub.app.toast('🔒 Logged out. Please verify mobile OTP or pick demo user.');
    const sess = await API.demoSession('usr_rahul').catch(() => null);
    if (sess?.token) {
      setAuthToken(sess.token);
      hub.app.currentUserId = sess.user.id;
      localStorage.setItem('rideflow_user_id', sess.user.id);
      await hub.app.refreshBootstrap();
    }
    hub.render();
  });
}

export function renderTrvPnrLookupPage(hub) {
  const q = (hub.pnrQuery || '').trim().toUpperCase();
  const travel = hub.app.state.travelBookings || [];
  const orders = hub.app.state.cityOrders || [];
  const matchedTravel = travel.filter(b => !q || `${b.pnr} ${b.title} ${b.boardingCode}`.toUpperCase().includes(q));
  const matchedOrders = orders.filter(o => !q || `${o.code} ${o.title} ${o.verificationPin}`.toUpperCase().includes(q));

  return `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="my_bookings">← My Bookings</button>
      <button class="btn btn-outline btn-sm" data-go-screen="travel">🧭 Travel Hub</button>
    </div>
    <div class="section-heading">🔍 PNR &amp; Order Code Lookup</div>
    <div class="section-sub">Enter Travel PNR (DJ...), City Order Code (DJC...) or Boarding PIN to open ticket immediately.</div>
    <div class="card">
      <input class="input" id="inpPnrLookup" placeholder="Type PNR / Order Code / Service name..." value="${escapeHtml(hub.pnrQuery || '')}" />
    </div>
    <div class="card">
      <div class="card-title"><span>🎫 Matching Travel Tickets (${matchedTravel.length})</span></div>
      ${matchedTravel.length === 0 ? `<div style="font-size:12px; color:var(--text-muted);">No matching Travel PNR found.</div>` : matchedTravel.slice(0, 6).map(b => `
        <div class="place-click-card" data-open-booking="${b.id}" style="padding:7px 4px; border-bottom:1px dashed var(--border); font-size:12px;">
          <div style="display:flex; justify-content:space-between;"><strong>${escapeHtml(b.pnr)} • ${escapeHtml(b.title)}</strong><span class="status-pill ${b.status === 'confirmed' ? 'completed' : 'cancelled'}">${escapeHtml(b.status)}</span></div>
          <div style="font-size:11px; color:var(--text-muted);">PIN: ${escapeHtml(b.boardingCode)} • ₹${b.totalAmount} • ${escapeHtml(b.travelDate)}</div>
        </div>
      `).join('')}
    </div>
    <div class="card">
      <div class="card-title"><span>📦 Matching City &amp; Parcel Passes (${matchedOrders.length})</span></div>
      ${matchedOrders.length === 0 ? `<div style="font-size:12px; color:var(--text-muted);">No matching City / Parcel order found.</div>` : matchedOrders.slice(0, 6).map(o => `
        <div class="place-click-card" data-view-city-order="${o.id}" style="padding:7px 4px; border-bottom:1px dashed var(--border); font-size:12px;">
          <div style="display:flex; justify-content:space-between;"><strong>${escapeHtml(o.code)} • ${escapeHtml(o.title)}</strong><span class="status-pill ${o.status === 'confirmed' ? 'completed' : 'cancelled'}">${escapeHtml(o.status)}</span></div>
          <div style="font-size:11px; color:var(--text-muted);">PIN: ${escapeHtml(o.verificationPin)} • ₹${o.totalAmount}</div>
        </div>
      `).join('')}
    </div>
  `;
}

export function renderStuRoommatePage(hub) {
  const posts = (hub.app.state.studentRoommates || []).filter(r => r.status === 'open');
  const uid = hub.app.currentUserId;
  return `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="student">← Student &amp; Colleges</button>
      <button class="btn btn-outline btn-sm" data-go-screen="stu_campus_bus">🚌 College Bus</button>
    </div>
    <div class="section-heading">🤝 ${hub.t('Roommate & Flatmate Finder', 'रूममेट और फ्लैटमेट खोजें')}</div>
    <div class="section-sub">Verified UPES, Graphic Era, DIT &amp; UU students looking for shared flats &amp; twin PGs.</div>

    <form class="card" id="frmStuRoommate" style="display:flex; flex-direction:column; gap:7px;">
      <div class="card-title"><span>➕ Post Roommate Requirement</span></div>
      <div class="inline-row" style="gap:6px;">
        <input class="input" id="rmCollege" placeholder="College (e.g. UPES Bidholi)" required style="flex:1.2;" />
        <select class="input" id="rmBelt" style="flex:1;">
          <option value="Bidholi / UPES">Bidholi / UPES</option>
          <option value="Clement Town / GEU">Clement Town / GEU</option>
          <option value="DIT / Rajpur">DIT / Rajpur</option>
          <option value="Prem Nagar">Prem Nagar</option>
        </select>
      </div>
      <div class="inline-row" style="gap:6px;">
        <select class="input" id="rmGender" style="flex:1;">
          <option value="Boys">Boys</option>
          <option value="Girls">Girls</option>
          <option value="Any">Any</option>
        </select>
        <input class="input" id="rmBudget" type="number" min="2500" max="35000" value="6500" placeholder="Budget ₹/mo" style="flex:1;" />
      </div>
      <input class="input" id="rmHabits" placeholder="Habits (e.g. Non-smoker, Veg, Early sleeper)" />
      <input class="input" id="rmNote" placeholder="Room details / distance from campus..." />
      <button class="btn btn-primary btn-sm" type="submit">Post Roommate Ad</button>
    </form>

    ${posts.map(r => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <span class="cp-pref highlight" style="display:inline-block; margin-bottom:4px;">${escapeHtml(r.genderPref)} • ${escapeHtml(r.belt)}</span>
            <div style="font-weight:800; font-size:13.5px;">${escapeHtml(r.userName)} — ${escapeHtml(r.college)}</div>
          </div>
          <strong style="color:var(--emerald); font-size:14px;">₹${r.budgetMonthly}/mo</strong>
        </div>
        <div style="font-size:11.5px; color:var(--sky); margin:4px 0;">✨ ${escapeHtml(r.habits)}</div>
        <div style="font-size:11.5px; color:var(--text-muted); margin-bottom:6px;">${escapeHtml(r.note)}</div>
        ${r.userId === uid ? `<button class="btn btn-outline btn-sm" data-close-roommate="${escapeHtml(r.id)}">Mark Matched / Close</button>` : `<button class="btn btn-outline btn-sm" data-go-screen="stu_pg_finder">Compare Belt PGs →</button>`}
      </div>
    `).join('')}
  `;
}

export function renderStuCampusBusPage(hub) {
  const routes = hub.app.state.cityHubCatalog?.campusBusRoutes || [];
  return `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="student">← Student &amp; Colleges</button>
      <button class="btn btn-outline btn-sm" data-go-screen="stu_roommate_finder">🤝 Roommates</button>
    </div>
    <div class="section-heading">🚌 ${hub.t('Campus Shuttle & Mess Timings', 'कैंपस बस और हॉस्टल मेस टाइमिंग')}</div>
    <div class="section-sub">Morning college shuttle stops, evening return departures &amp; hostel meal hours.</div>
    ${routes.map(r => `
      <div class="card">
        <div style="font-weight:800; font-size:13.5px;">🎓 ${escapeHtml(r.college)}</div>
        <div style="font-size:11.5px; color:var(--sky); margin:4px 0;">📍 ${escapeHtml(r.stops)}</div>
        <div style="font-size:11.5px;"><strong>Morning Pickup:</strong> ${escapeHtml(r.morningDep)}</div>
        <div style="font-size:11.5px; margin-bottom:4px;"><strong>Evening Return:</strong> ${escapeHtml(r.eveningReturn)}</div>
        <div style="font-size:11px; color:var(--emerald); font-weight:700;">💡 ${escapeHtml(r.passHint)}</div>
      </div>
    `).join('')}
    <div class="card">
      <div class="card-title"><span>🍽️ Standard Dehradun Hostel Mess Timings</span></div>
      <div style="font-size:11.5px; color:var(--text-muted); line-height:1.55;">
        • <strong>Breakfast:</strong> 7:30 AM – 9:15 AM (Paratha / Poha / Bread-Tea)<br/>
        • <strong>Lunch:</strong> 12:30 PM – 2:15 PM | <strong>Evening Chai:</strong> 5:00 PM – 6:00 PM<br/>
        • <strong>Dinner:</strong> 7:45 PM – 9:30 PM (Sunday Special Thali in most PGs)
      </div>
      <button class="btn btn-primary btn-sm btn-block" data-go-screen="tiffin_pass" style="margin-top:8px;">🍱 Browse Student Tiffin &amp; Pass →</button>
    </div>
  `;
}

export function renderHubNotificationsPage(hub) {
  const list = hub.app.notifications || [];
  const unread = list.filter(n => !n.read).length;
  return `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="home">← ${hub.t('Home', 'होम')}</button>
      <div class="inline-row" style="gap:5px;">
        ${unread ? `<button class="btn btn-outline btn-sm" id="btnNtfMarkRead">✓ Mark Read</button>` : ''}
        ${list.length ? `<button class="btn btn-outline btn-sm" id="btnNtfClear">Clear</button>` : ''}
      </div>
    </div>
    <div class="section-heading">🔔 ${hub.t('Activity & Notifications Center', 'नोटिफिकेशन और अलर्ट्स')}</div>
    <div class="section-sub">${hub.t('Live ride alerts, booking confirmations, wallet credits & promo updates.', 'राइड अलर्ट्स, बुकिंग कन्फर्मेशन, वॉलेट क्रेडिट व प्रोमो अपडेट्स।')}</div>

    ${list.length === 0 ? `
      <div class="card" style="text-align:center; padding:22px 12px;">
        <div style="font-size:26px; margin-bottom:6px;">🔕</div>
        <div style="font-weight:700;">${hub.t('No notifications right now', 'अभी कोई नोटिफिकेशन नहीं है')}</div>
      </div>
    ` : list.map(n => `
      <div class="card" style="${!n.read ? 'border-color:rgba(16,185,129,0.5);' : ''}">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:3px;">
          <span class="status-pill ${n.kind === 'error' ? 'cancelled' : n.kind === 'warn' ? 'searching' : 'completed'}">${escapeHtml(n.kind || 'info')}</span>
          <span style="font-size:10.5px; color:var(--text-dim);">${new Date(n.at).toLocaleTimeString()}</span>
        </div>
        <div style="font-size:12.5px; line-height:1.4;">${escapeHtml(n.message)}</div>
      </div>
    `).join('')}
  `;
}

export function renderMedSeniorCarePage(hub) {
  const list = hub.app.state.cityHubCatalog?.seniorCareServices || [];
  return `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="medical">← ${hub.t('Medical Hub', 'मेडिकल हब')}</button>
      <button class="btn btn-outline btn-sm" data-go-screen="med_ambulance">🚑 Ambulance</button>
    </div>
    <div class="section-heading">👴 ${hub.t('Senior Citizen & Wheelchair Care', 'सीनियर सिटीजन व व्हीलचेयर सहायता')}</div>
    <div class="section-sub">${hub.t('Wheelchair-ready cabs, hospital OPD companions & certified home nurse visits.', 'व्हीलचेयर कैब, हॉस्पिटल ओपीडी साथी व होम नर्सिंग।')}</div>
    ${list.map(s => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <span class="cp-pref highlight" style="display:inline-block; margin-bottom:4px;">${escapeHtml(s.badge)}</span>
            <div style="font-weight:800; font-size:13.5px;">${escapeHtml(s.name)}</div>
          </div>
          <strong style="color:var(--emerald); font-size:15px;">₹${s.price}</strong>
        </div>
        <div style="font-size:11.5px; color:var(--text-muted); margin:5px 0 8px;">${escapeHtml(s.details)}</div>
        <div class="inline-row" style="gap:6px;">
          <button class="btn btn-emerald btn-sm" data-city-quick-order="senior_care|${s.id}|upi" style="flex:1;">Book via UPI (₹${Math.round(s.price * 1.05)})</button>
          <button class="btn btn-outline btn-sm" data-city-quick-order="senior_care|${s.id}|wallet">Wallet</button>
        </div>
      </div>
    `).join('')}
  `;
}

export function renderCityPetCarePage(hub) {
  const list = hub.app.state.cityHubCatalog?.petCareServices || [];
  return `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="home">← ${hub.t('Home', 'होम')}</button>
      <button class="btn btn-outline btn-sm" data-go-screen="trv_workation_pets">🐾 Pet Stays</button>
    </div>
    <div class="section-heading">🐾 ${hub.t('Dehradun Pet Taxi, Vets & Boarding', 'देहरादून पेट टैक्सी, डॉक्टर व बोर्डिंग')}</div>
    <div class="section-sub">${hub.t('Zero-rejection pet cabs, 24x7 vet clinic checkups & crate-free boarding in Rajpur.', 'पेट-फ्रेंडली कैब, 24x7 वेट क्लीनिक और राजपुर पेट बोर्डिंग।')}</div>
    ${list.map(p => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <span class="cp-pref highlight" style="display:inline-block; margin-bottom:4px;">${escapeHtml(p.badge)}</span>
            <div style="font-weight:800; font-size:13.5px;">${escapeHtml(p.name)}</div>
          </div>
          <strong style="color:var(--emerald); font-size:15px;">₹${p.price}</strong>
        </div>
        <div style="font-size:11.5px; color:var(--text-muted); margin:5px 0 8px;">${escapeHtml(p.details)}</div>
        <div class="inline-row" style="gap:6px;">
          <button class="btn btn-emerald btn-sm" data-city-quick-order="pet_care|${p.id}|upi" style="flex:1;">Book via UPI (₹${Math.round(p.price * 1.05)})</button>
          <button class="btn btn-outline btn-sm" data-city-quick-order="pet_care|${p.id}|wallet">Wallet</button>
        </div>
      </div>
    `).join('')}
  `;
}

export function renderBizCorporatePage(hub) {
  const list = hub.app.state.cityHubCatalog?.corporatePasses || [];
  return `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="home">← ${hub.t('Home', 'होम')}</button>
      <button class="btn btn-outline btn-sm" data-go-screen="trv_gst_expense">🧾 GST &amp; Tax Sheet</button>
    </div>
    <div class="section-heading">🏢 ${hub.t('Corporate & IT Park Commute', 'कॉर्पोरेट व आईटी पार्क कम्यूट')}</div>
    <div class="section-sub">${hub.t('Office shuttle passes, ONGC/IT Park team credits & B2B GST billing.', 'ऑफिस शटल पास, टीम क्रेडिट और बी2बी जीएसटी बिलिंग।')}</div>
    ${list.map(c => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <span class="cp-pref highlight" style="display:inline-block; margin-bottom:4px;">${escapeHtml(c.badge)}</span>
            <div style="font-weight:800; font-size:13.5px;">${escapeHtml(c.name)}</div>
          </div>
          <strong style="color:var(--emerald); font-size:15px;">₹${c.price}</strong>
        </div>
        <div style="font-size:11.5px; color:var(--text-muted); margin:5px 0 8px;">${escapeHtml(c.details)}</div>
        <div class="inline-row" style="gap:6px;">
          <button class="btn btn-emerald btn-sm" data-city-quick-order="corp_pass|${c.id}|upi" style="flex:1;">Activate via UPI (₹${Math.round(c.price * 1.05)})</button>
          <button class="btn btn-outline btn-sm" data-city-quick-order="corp_pass|${c.id}|wallet">Wallet</button>
        </div>
      </div>
    `).join('')}
  `;
}

export function renderPropOwnerDashboardPage(hub) {
  const uid = hub.app.currentUserId;
  const props = hub.app.state.properties || [];
  const myProps = props.filter(p => p.ownerId === uid);
  const myPropIds = new Set(myProps.map(p => p.id));
  const incomingInqs = (hub.app.state.propertyInquiries || []).filter(i => myPropIds.has(i.propertyId));

  return `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="property">← ${hub.t('Property Hub', 'प्रॉपर्टी हब')}</button>
      <button class="btn btn-primary btn-sm" data-go-screen="property_post">+ Post Listing</button>
    </div>
    <div class="section-heading">🔑 ${hub.t('Owner & Landlord Dashboard', 'प्रॉपर्टी मालिक डैशबोर्ड')}</div>
    <div class="section-sub">${hub.t('Manage your posted flats/plots/shops & incoming buyer site visits.', 'अपनी लिस्टिंग का स्टेटस बदलें और कस्टमर विज़िट देखें।')}</div>

    <div class="card">
      <div class="card-title"><span>🏢 My Posted Properties (${myProps.length})</span></div>
      ${myProps.length === 0 ? `<div style="font-size:12px; color:var(--text-muted);">Aapne abhi koi property post nahi ki hai. "+ Post Listing" se free ad daalein!</div>` : myProps.map(p => {
        const st = p.status || 'available';
        const doneStatus = p.listingType === 'rent' ? 'rented' : 'sold';
        return `
          <div style="padding:8px 0; border-bottom:1px dashed var(--border); font-size:12px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
              <strong>${escapeHtml(p.title)}</strong>
              <span class="status-pill ${st === 'available' ? 'completed' : 'cancelled'}">${escapeHtml(st)}</span>
            </div>
            <div style="font-size:11px; color:var(--text-muted); margin:3px 0 6px;">📍 ${escapeHtml(p.area)} • ${escapeHtml(p.priceLabel)}</div>
            <div class="inline-row" style="gap:6px;">
              ${st === 'available'
                ? `<button class="btn btn-outline btn-sm" data-prop-status-toggle="${escapeHtml(p.id)}|${doneStatus}">Mark ${doneStatus.toUpperCase()}</button>`
                : `<button class="btn btn-emerald btn-sm" data-prop-status-toggle="${escapeHtml(p.id)}|available">Mark Available</button>`}
              <button class="btn btn-outline btn-sm" data-prop-detail="${escapeHtml(p.id)}">Open Card →</button>
            </div>
          </div>
        `;
      }).join('')}
    </div>

    <div class="card">
      <div class="card-title"><span>📩 Incoming Buyer / Tenant Visits (${incomingInqs.length})</span></div>
      ${incomingInqs.length === 0 ? `<div style="font-size:12px; color:var(--text-muted);">No inquiries on your posted listings yet.</div>` : incomingInqs.map(i => `
        <div style="padding:7px 0; border-bottom:1px dashed var(--border); font-size:12px;">
          <div style="display:flex; justify-content:space-between;"><strong>${escapeHtml(i.userName)} (${escapeHtml(i.userPhone || '')})</strong><span class="status-pill ${i.status === 'cancelled' ? 'cancelled' : 'completed'}">${escapeHtml(i.status)}</span></div>
          <div style="font-size:11px; color:var(--text-muted);">${escapeHtml(i.propertyTitle)} • ${escapeHtml(i.visitDate)} ${escapeHtml(i.visitTime)}</div>
        </div>
      `).join('')}
    </div>
  `;
}

export function renderHubOfflinePackPage(hub) {
  let snap = null;
  try { snap = JSON.parse(localStorage.getItem('dj_offline_pack_v1') || 'null'); } catch {}
  const helplines = snap?.helplines || hub.app.state.visitorEssentials?.helplines || [
    { label: 'Police / Fire', number: '112' },
    { label: 'Ambulance', number: '108' },
    { label: 'Women Helpline', number: '1090' },
    { label: 'Tourist Info', number: '1364' }
  ];
  return `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="sos">← SOS / Help</button>
      <button class="btn btn-emerald btn-sm" id="btnSaveOfflinePack">📥 Cache Offline Now</button>
    </div>
    <div class="section-heading">📶 ${hub.t('Offline Mountain Pack & Passes', 'ऑफलाइन पहाड़ी पैक व पास')}</div>
    <div class="section-sub">${hub.t('For zero-network zones in Chakrata, Dhanaulti, Kedarnath & Tehri.', 'नेटवर्क न होने पर भी सेव्ड पास और हेल्पलाइन देखें।')}</div>

    <div class="card" style="border-color:rgba(16,185,129,0.4);">
      <div class="card-title"><span>💾 Device Cache Status</span><span class="status-pill ${snap ? 'completed' : 'searching'}">${snap ? 'Ready Offline' : 'Not Cached'}</span></div>
      <div style="font-size:11.5px; color:var(--text-muted);">${snap ? `Last synced: ${new Date(snap.savedAt).toLocaleString()}` : 'Tap "Cache Offline Now" before leaving Dehradun city.'}</div>
    </div>

    <div class="card">
      <div class="card-title"><span>🎫 Offline Cached Passes (${snap?.passes?.length || 0})</span></div>
      ${!snap?.passes?.length ? `<div style="font-size:12px; color:var(--text-muted);">No active confirmed passes cached yet.</div>` : snap.passes.map(p => `
        <div style="padding:6px 0; border-bottom:1px dashed var(--border); font-size:12px;"><strong>${escapeHtml(p)}</strong></div>
      `).join('')}
    </div>

    <div class="card">
      <div class="card-title"><span>📞 Zero-Signal Emergency Contacts</span></div>
      ${snap?.emergencyContact ? `<div style="font-size:12px; margin-bottom:6px;">👥 Trusted SOS: <strong>${escapeHtml(snap.emergencyContact.name)}</strong> (${escapeHtml(snap.emergencyContact.phone)})</div>` : ''}
      ${helplines.map(h => `<div style="display:flex; justify-content:space-between; padding:5px 0; border-bottom:1px dashed var(--border); font-size:12px;"><span>${escapeHtml(h.label)}</span><strong>${escapeHtml(h.number)}</strong></div>`).join('')}
    </div>
  `;
}

export function renderSosFaqsPage(hub) {
  const q = (hub.faqQuery || '').trim().toLowerCase();
  const faqs = (hub.app.state.cityHubCatalog?.helpFaqs || []).filter(f => !q || `${f.q} ${f.a}`.toLowerCase().includes(q));
  return `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="sos">← SOS / Help</button>
      <button class="btn btn-outline btn-sm" data-go-screen="sos_dispute">🎒 File Ticket</button>
    </div>
    <div class="section-heading">❓ ${hub.t('Dehradun Junction Help FAQs', 'सहायता और अक्सर पूछे जाने वाले प्रश्न')}</div>
    <div class="section-sub">${hub.t('Instant answers on Wallet refunds, OTP, Night charges, Helicopter & Stamp Duty.', 'वॉलेट रिफंड, ओटीपी, नाइट चार्ज, हेलीकॉप्टर और स्टाम्प ड्यूटी से जुड़े सवाल।')}</div>
    <div class="card"><input class="input" id="inpFaqSearch" placeholder="Search FAQ (refund, night, OTP, stamp, heli)..." value="${escapeHtml(hub.faqQuery || '')}" /></div>
    ${faqs.map(f => `
      <div class="card">
        <div style="font-weight:800; font-size:13px; color:var(--sky); margin-bottom:4px;">Q: ${escapeHtml(f.q)}</div>
        <div style="font-size:12px; color:var(--text-muted); line-height:1.45;">${escapeHtml(f.a)}</div>
      </div>
    `).join('')}
  `;
}

export function renderMedAltitudeFirstAidPage(hub) {
  const list = hub.app.state.cityHubCatalog?.altitudeFirstAid || [];
  return `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="medical">← ${hub.t('Medical Hub', 'मेडिकल हब')}</button>
      <button class="btn btn-outline btn-sm" data-go-screen="med_doctors">👨‍⚕️ Pre-Yatra Doctor</button>
    </div>
    <div class="section-heading">⛰️ ${hub.t('Char Dham AMS & Hill First-Aid', 'चार धाम ऊंचाई (AMS) व प्राथमिक चिकित्सा')}</div>
    <div class="section-sub">${hub.t('Oxygen alerts, motion sickness & cold-weather medical precautions before hill travel.', 'ऊंचे पहाड़ी रास्तों व यात्रा से पहले ज़रूरी ऑक्सीजन व मेडिकल गाइड।')}</div>
    ${list.map(a => `
      <div class="card">
        <span class="cp-pref highlight" style="display:inline-block; margin-bottom:4px;">${escapeHtml(a.badge)}</span>
        <div style="font-weight:800; font-size:13.5px; margin-bottom:4px;">🩺 ${escapeHtml(a.title)}</div>
        <div style="font-size:12px; color:var(--text-muted); line-height:1.45;">${escapeHtml(a.steps)}</div>
      </div>
    `).join('')}
  `;
}

export function renderHubAllServicesPage(hub) {
  const q = (hub.allSvcQuery || '').trim().toLowerCase();
  const groups = [
    {
      title: '🏥 Medical & Patient Care',
      items: [
        ['medical', 'Hospitals in Dehradun'], ['med_ambulance', '24x7 Ambulance & 108'], ['med_doctors', 'OPD Doctors Directory'],
        ['med_diagnostics', 'Diagnostics & MRI/Labs'], ['med_pharmacy', '24x7 Pharmacy & Oxygen'], ['med_blood', 'Blood Bank Stock'],
        ['med_insurance', 'Ayushman / TPA Desk'], ['med_attendant', 'Attendant Stays'], ['med_beds_cost', 'ICU / Ward Bed Cost'],
        ['med_symptom_guide', 'Symptom & Specialist'], ['med_physio_rehab', 'Home Physio & Rehab'], ['med_ayurveda', 'Ayurveda & Panchakarma'],
        ['med_maternity_vax', 'Maternity & Child Vax'], ['med_specialty_clinics', 'Dialysis, Dental & Mind'], ['med_senior_care', 'Senior & Wheelchair Care'],
        ['med_altitude_firstaid', 'Char Dham AMS First-Aid'], ['med_locker', 'Digital Health Locker']
      ]
    },
    {
      title: '🎓 Student & Campus Hub',
      items: [
        ['student', 'Colleges & Universities'], ['stu_pg_finder', 'PG & Hostel Finder'], ['stu_roommate_finder', 'Roommate & Flatmate Finder'],
        ['stu_campus_bus', 'College Shuttle & Mess'], ['stu_admissions', 'Fees & Cutoffs'], ['stu_libraries', 'Coaching & Silent Libraries'],
        ['tiffin_pass', 'Monthly Tiffin & Pass'], ['stu_bazaar', 'Campus Bazaar Books/Rent'], ['stu_scholarships', 'Scholarships & Edu Loan'],
        ['stu_internships', 'Dehradun IT Internships'], ['stu_fresher_guide', 'Day-1 Fresher Guide']
      ]
    },
    {
      title: '🏔️ Explore Dehradun & Uttarakhand Hubs',
      items: [
        ['explore', 'City Places & Hubs'], ['exp_adventure', 'Rishikesh Rafting & Bungee'], ['exp_camping', 'Dhanaulti & Chakrata Camps'],
        ['exp_permits', 'Treks & Forest Permits'], ['exp_chardham', 'Char Dham Yatra & Heli'], ['exp_road_weather', 'Hill Road & Weather'],
        ['exp_events_calendar', 'Mela & Events Calendar'], ['ai_planner', 'AI Trip Planner']
      ]
    },
    {
      title: '🏢 Property, Travel & City Utilities',
      items: [
        ['property', 'Rent & Sale Listings'], ['property_post', 'Post Free Property'], ['prop_owner_dashboard', 'Owner & Landlord Desk'],
        ['prop_my_inquiries', 'My Property Site Visits'], ['prop_localities', 'Dehradun Colony Livability'], ['prop_emi_stamp', 'EMI & 1.25% Stamp Calc'],
        ['prop_circle_rates', 'MDDA Circle Rates'], ['prop_rent_agreement', 'Rent Agreement Draft'], ['prop_yield_estimator', 'Rental Yield Estimator'],
        ['travel', 'Bus, Train, Heli & Hotels'], ['trv_pnr_lookup', 'PNR & Code Lookup'], ['trv_gst_expense', 'B2B GST & Tax Sheet'],
        ['rentals', 'Scooty & Bike Rentals'], ['vikram', 'Vikram & E-Bus Routes'], ['food', 'Food & Bazaar Vouchers'],
        ['shifting', 'Room Shifting & Chota Hathi'], ['parcel_send', 'Express Parcel & Courier'], ['live_alerts', 'Airport & Live Arrivals'],
        ['city_parking_traffic', 'Parking & Mall Rd Rules'], ['city_govt_directory', 'RTO UK-07 & Govt Desk'], ['city_pet_care', 'Pet Taxi, Vets & Boarding'],
        ['biz_corporate', 'Corporate & IT Park Pass'], ['partner_hub', 'Partner Onboarding (Hotel/PG/Scooty)']
      ]
    },
    {
      title: '🔐 Account, Wallet, Offline & Support',
      items: [
        ['hub_wallet', 'Wallet & Passbook'], ['hub_profile_refer', 'Profile & Refer DOON50'], ['auth_otp_login', 'Mobile OTP Login & Sessions'],
        ['hub_notifications', 'Notifications Inbox'], ['saved_hub', 'Saved Trips & Price Alerts'], ['sos', 'SOS Emergency Control'],
        ['sos_dispute', 'Lost Item & Fare Dispute'], ['sos_faqs', 'Help Center & FAQs'], ['hub_offline_pack', 'Offline Hill Pack'],
        ['visitor_guide', 'First-Timer Survival Guide']
      ]
    }
  ];

  return `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="home">← ${hub.t('Home', 'होम')}</button>
      <div class="inline-row" style="gap:4px;">
        <button class="btn btn-outline btn-sm" data-svc-mode-jump="rider">🚕 Cab</button>
        <button class="btn btn-outline btn-sm" data-svc-mode-jump="carpool">🚘 Carpool</button>
      </div>
    </div>
    <div class="section-heading">📂 ${hub.t('All 95+ Dehradun Services (A–Z)', 'देहरादून की सभी 95+ सेवाएं')}</div>
    <div class="section-sub">Search or jump straight to any screen across Dehradun Junction.</div>
    <div class="card"><input class="input" id="inpAllSvcSearch" placeholder="Search any service (e.g. wheelchair, roommate, parcel, OTP, pet)..." value="${escapeHtml(hub.allSvcQuery || '')}" /></div>
    ${groups.map(g => {
      const items = g.items.filter(([, lbl]) => !q || lbl.toLowerCase().includes(q));
      if (!items.length) return '';
      return `
        <div class="card">
          <div class="card-title"><span>${g.title} (${items.length})</span></div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
            ${items.map(([scr, lbl]) => `<button class="btn btn-outline btn-sm" data-go-screen="${escapeHtml(scr)}" style="justify-content:flex-start; text-align:left; font-size:11px; padding:6px 8px;">${escapeHtml(lbl)}</button>`).join('')}
          </div>
        </div>
      `;
    }).join('')}
  `;
}

export function renderAuthOtpLoginPage(hub) {
  const user = hub.app.getCurrentUser();
  const pending = hub.otpPendingPhone || '';
  return `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="hub_profile_refer">← Profile</button>
      <button class="btn btn-outline btn-sm" data-go-screen="home">🏠 Home</button>
    </div>
    <div class="section-heading">🔐 ${hub.t('Mobile OTP Login & Sessions', 'मोबाइल ओटीपी लॉगिन व सेशन')}</div>
    <div class="section-sub">Verify your 10-digit Indian mobile with 4-digit SMS OTP (HMAC-SHA256 Token).</div>

    <div class="card" style="border-color:rgba(16,185,129,0.45);">
      <div class="card-title"><span>👤 Current Session</span><span class="status-pill completed">${user?.otpVerified ? 'OTP Verified' : 'Active'}</span></div>
      <div style="font-size:13px;"><strong>${escapeHtml(user?.name || 'Guest')}</strong> • ${escapeHtml(user?.phone || '')} (${escapeHtml(user?.role || 'rider')})</div>
      <button class="btn btn-outline btn-sm" id="btnAuthLogout" style="margin-top:8px;">🔒 Sign Out / Reset Session</button>
    </div>

    ${!pending ? `
      <form class="card" id="frmOtpReq" style="display:flex; flex-direction:column; gap:8px;">
        <div class="card-title"><span>📱 Step 1: Enter 10-Digit Mobile</span></div>
        <input class="input" id="otpPhone" maxlength="10" placeholder="e.g. 9876543210" required />
        <button class="btn btn-primary btn-block" type="submit">Send 4-Digit OTP →</button>
      </form>
    ` : `
      <form class="card" id="frmOtpVerify" style="display:flex; flex-direction:column; gap:8px; border-color:var(--sky);">
        <div class="card-title"><span>🔑 Step 2: Verify OTP for ${escapeHtml(pending)}</span></div>
        ${hub.otpDemoHint ? `<div style="font-size:11.5px; color:var(--emerald); font-weight:700;">Demo OTP Code: ${escapeHtml(hub.otpDemoHint)}</div>` : ''}
        <input class="input" id="otpCode" maxlength="4" placeholder="4-digit OTP" style="letter-spacing:0.25em; font-weight:800; text-align:center;" required />
        <input class="input" id="otpName" placeholder="Your Full Name (for new signup)" />
        <div class="inline-row" style="gap:6px;">
          <button class="btn btn-outline btn-sm" type="button" id="btnOtpResetPhone" style="flex:0.8;">← Change</button>
          <button class="btn btn-emerald btn-sm" type="submit" style="flex:1.4;">Verify &amp; Sign In</button>
        </div>
      </form>
    `}
  `;
}
