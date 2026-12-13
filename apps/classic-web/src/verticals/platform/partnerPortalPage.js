import { API } from '../../core/apiClient.js?v=36';
import { playChime } from '../../core/sound.js?v=4';
import { escapeHtml } from '../../core/utils.js?v=4';

const PARTNER_CATEGORIES = [
  { id: 'hotel', icon: '🏨', label: 'Hotel / Guest Stay', priceLabel: 'Price / Night (₹)', unitLabel: 'Rooms Open', subtypes: ['Budget Family', 'Hospital Stay', 'Student Stay', 'Hill Boutique'], areaPlaceholder: 'e.g. Mussoorie Rd, Near Max Hospital' },
  { id: 'pg', icon: '🏠', label: 'PG / Hostel', priceLabel: 'Monthly Rent (₹)', unitLabel: 'Beds Open', subtypes: ['Boys', 'Girls', 'Co-ed'], areaPlaceholder: 'e.g. Bidholi / UPES, Clement Town' },
  { id: 'rental', icon: '🛵', label: 'Scooty / Bike Shop', priceLabel: 'Daily Rent (₹)', unitLabel: 'Vehicles Ready', subtypes: ['Scooty', 'Cruiser Bike', 'Adventure Bike', 'EV Scooter'], areaPlaceholder: 'e.g. Dehradun Railway Stn, Rajpur Rd' },
  { id: 'bus', icon: '🚌', label: 'Bus / Tempo Operator', priceLabel: 'Seat Fare (₹)', unitLabel: 'Seats Open', subtypes: ['AC Hill Bus', 'AC Seater', 'Hill Express'], areaPlaceholder: 'e.g. ISBT Dehradun → Mussoorie / Haridwar' },
  { id: 'helicopter', icon: '🚁', label: 'DGCA Heli Charter', priceLabel: 'Seat / Charter Fare (₹)', unitLabel: 'Heli Seats Open', subtypes: ['Char Dham Heli', 'Do Dham VIP', 'Scenic Joyride'], areaPlaceholder: 'e.g. Sahastradhara Heliport → Kedarnath' },
  { id: 'train', icon: '🚆', label: 'IRCTC B2B Rail Desk', priceLabel: 'Ticket Fare (₹)', unitLabel: 'Quota Seats', subtypes: ['Chair Car (CC)', 'AC Chair / 2S', 'Sleeper / 3A'], areaPlaceholder: 'e.g. Dehradun (DDN) → New Delhi / Haridwar' }
];

export function renderPartnerHubPage(hub) {
  const catId = hub.partnerCat || 'hotel';
  const cfg = PARTNER_CATEGORIES.find(c => c.id === catId) || PARTNER_CATEGORIES[0];
  const user = hub.app.getCurrentUser();
  const allListings = hub.app.state.partnerListings || [];
  const myListings = user ? allListings.filter(x => x.ownerId === user.id) : [];
  const myPendingPnrs = user
    ? (hub.app.state.travelBookings || []).filter(b => b.partnerOwnerId === user.id && b.fulfillmentStatus === 'pending_operator_pnr' && b.status !== 'cancelled')
    : [];

  return `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="home">← Home</button>
      <button class="btn btn-outline btn-sm" data-go-screen="travel">🧳 Travel &amp; Stay</button>
    </div>
    <div class="section-heading">🤝 ${hub.t('Partner Hub: List Hotel, PG, Scooty or Bus', 'पार्टनर हब: होटल, पीजी, स्कूटी या बस जोड़ें')}</div>
    <div class="section-sub">${hub.t('Dehradun property, PG, rental & bus owners apna real stock seedha live list kar sakte hain.', 'देहरादून के होटल, पीजी, स्कूटी व बस मालिक अपना लाइव स्टॉक यहाँ जोड़ सकते हैं।')}</div>

    ${!user ? `
      <div class="card" style="border-color:var(--amber); background:var(--amber-soft); margin-bottom:10px;">
        <div style="font-size:12px; font-weight:800; color:var(--amber);">🔐 Sign In Required to Submit Partner Inventory</div>
        <div style="font-size:11.5px; color:var(--text-muted); margin:4px 0 8px;">Apne mobile number se login karein taaki aap apni rooms, PG beds ya scooty fleet manage kar sakein.</div>
        <button class="btn btn-primary btn-sm" id="btnPartnerSignIn">Sign In / OTP Login →</button>
      </div>
    ` : ''}

    <div class="card">
      <div class="card-title"><span>1️⃣ Business Category Chunein</span></div>
      <div class="city-tools-grid" style="grid-template-columns:repeat(2, 1fr);">
        ${PARTNER_CATEGORIES.map(c => `
          <button type="button" class="city-tool-btn ${catId === c.id ? 'active-tool' : ''}" data-partner-cat="${c.id}">
            <span>${c.icon}</span><small>${escapeHtml(c.label)}</small>
          </button>
        `).join('')}
      </div>
    </div>

    <div class="card" style="border-color:rgba(16,185,129,0.4);">
      <div class="card-title"><span>2️⃣ Register ${escapeHtml(cfg.label)}</span></div>
      <form id="partnerCreateForm" style="display:flex; flex-direction:column; gap:7px;">
        <div>
          <label class="loc-label">Business / Property Name</label>
          <input class="input" id="ptlName" placeholder="e.g. ${catId === 'hotel' ? 'Doon Valley Guest House' : catId === 'pg' ? 'Shivalik Girls Hostel' : catId === 'rental' ? 'Himalayan Scooty Rentals' : 'Doon Express Volvo'}" required />
        </div>
        <div>
          <label class="loc-label">${catId === 'bus' ? 'Route (From → To)' : 'Dehradun Locality / Belt'}</label>
          <input class="input" id="ptlArea" placeholder="${escapeHtml(cfg.areaPlaceholder)}" required />
        </div>
        <div class="inline-row">
          <div style="flex:1;">
            <label class="loc-label">Category Type</label>
            <select class="input" id="ptlSubtype">
              ${cfg.subtypes.map(s => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join('')}
            </select>
          </div>
          <div style="flex:1;">
            <label class="loc-label">${escapeHtml(cfg.priceLabel)}</label>
            <input class="input" id="ptlPrice" type="number" min="40" value="${catId === 'hotel' ? 1200 : catId === 'pg' ? 7500 : catId === 'rental' ? 499 : 150}" required />
          </div>
        </div>
        <div class="inline-row">
          <div style="flex:1;">
            <label class="loc-label">${escapeHtml(cfg.unitLabel)}</label>
            <input class="input" id="ptlUnits" type="number" min="1" max="200" value="5" required />
          </div>
          <div style="flex:1;">
            <label class="loc-label">Contact Phone</label>
            <input class="input" id="ptlPhone" value="${escapeHtml(user?.phone || '')}" placeholder="10-digit mobile" required />
          </div>
        </div>
        <div class="inline-row">
          <div style="flex:1;">
            <label class="loc-label">${catId === 'pg' ? 'Bed Token Lock (₹)' : catId === 'rental' ? 'Hourly Rate (₹)' : 'Timings / Rules'}</label>
            ${catId === 'pg'
              ? `<input class="input" id="ptlToken" type="number" min="200" value="1000" />`
              : catId === 'rental'
                ? `<input class="input" id="ptlHourly" type="number" min="40" value="99" />`
                : `<input class="input" id="ptlTimings" placeholder="${catId === 'bus' ? '08:00 AM • 1h 30m' : '24x7 Check-in'}" />`}
          </div>
          <div style="flex:1;">
            <label class="loc-label">GST / ${catId === 'helicopter' ? 'DGCA AOC No.' : catId === 'train' ? 'IRCTC B2B ID' : 'Shop Reg'} (Optional)</label>
            <input class="input" id="ptlGst" placeholder="${catId === 'helicopter' ? 'DGCA-AOC-UK07' : catId === 'train' ? 'IRCTC-PSP-2026' : '05AAACS1234F1Z5'}" style="text-transform:uppercase;" />
          </div>
        </div>
        <div>
          <label class="loc-label">Amenities / Perks (comma separated)</label>
          <input class="input" id="ptlAmenities" placeholder="${catId === 'rental' ? '2 Helmets, Zero Maintenance, USB Charge' : 'Wi-Fi, Hot Water, Power Backup, Parking'}" />
        </div>
        <button class="btn btn-emerald btn-block" type="submit">Submit for Verification &amp; Live Listing →</button>
      </form>
    </div>

    ${myPendingPnrs.length ? `
      <div class="card" style="border-color:rgba(245,158,11,0.45);">
        <div class="card-title"><span>🎫 Operator PNR / Charter Slot Queue (${myPendingPnrs.length})</span></div>
        ${myPendingPnrs.map(bk => `
          <div style="padding:8px 0; border-bottom:1px solid var(--border); font-size:12px;">
            <strong>${escapeHtml(bk.title)}</strong> (${bk.quantity} Pax • ₹${bk.totalAmount})
            <div style="font-size:11px; color:var(--text-muted);">${escapeHtml(bk.userName)} • ${escapeHtml(bk.travelDate)} ${bk.charterManifest ? `• ${bk.charterManifest.totalWt} kg` : ''}</div>
            <div class="inline-row" style="gap:5px; margin-top:6px;">
              <input class="input" id="ptlPnr_${escapeHtml(bk.id)}" placeholder="PNR / DGCA Slot (e.g. IRCTC8841)" style="flex:1;" />
              <input class="input" id="ptlSeat_${escapeHtml(bk.id)}" placeholder="Coach/Pad (e.g. C4-22 / Pad 1)" style="flex:1;" />
              <button class="btn btn-emerald btn-sm" data-ptl-issue-pnr="${escapeHtml(bk.id)}">Issue →</button>
            </div>
          </div>
        `).join('')}
      </div>
    ` : ''}

    <div class="card">
      <div class="card-title"><span>📋 My Live &amp; Pending Listings (${myListings.length})</span></div>
      ${myListings.length === 0 ? `
        <div style="font-size:12px; color:var(--text-muted);">Aapne abhi koi partner listing submit nahi ki hai. Upar form bharkar apna business list karein.</div>
      ` : myListings.map(item => `
        <div style="padding:9px 0; border-bottom:1px solid var(--border); font-size:12px;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
            <div>
              <span class="status-pill ${item.status === 'approved' ? 'completed' : item.status === 'rejected' ? 'cancelled' : 'searching'}">${item.status === 'approved' ? 'Verified Live' : item.status === 'rejected' ? 'Rejected' : 'Pending Admin Approval'}</span>
              <strong style="display:block; font-size:13px; margin-top:4px;">${escapeHtml(item.businessName)}</strong>
              <div style="font-size:11px; color:var(--text-muted);">${escapeHtml(item.category.toUpperCase())} • ${escapeHtml(item.area)} • ₹${item.price}</div>
            </div>
            <div style="text-align:right;">
              <strong style="color:var(--emerald); font-size:13px;">${item.unitsAvailable} open</strong>
              <div style="font-size:10px; color:var(--text-muted);">${item.available ? 'Accepting Bookings' : 'Paused'}</div>
            </div>
          </div>
          <div class="inline-row" style="gap:5px; margin-top:7px;">
            <button class="btn btn-outline btn-sm" data-ptl-adj="${item.id}|${Math.max(0, item.unitsAvailable - 1)}">−1 Stock</button>
            <button class="btn btn-outline btn-sm" data-ptl-adj="${item.id}|${item.unitsAvailable + 1}">+1 Stock</button>
            <button class="btn ${item.available ? 'btn-outline' : 'btn-emerald'} btn-sm" data-ptl-avail="${item.id}|${!item.available}" style="flex:1;">${item.available ? '⏸️ Pause' : '▶️ Go Live'}</button>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

export function bindPartnerHubEvents(hub) {
  hub.container.querySelector('#btnPartnerSignIn')?.addEventListener('click', () => {
    document.getElementById('btnOpenAuth')?.click();
  });
  hub.container.querySelectorAll('[data-partner-cat]').forEach(btn => {
    btn.addEventListener('click', () => {
      hub.partnerCat = btn.dataset.partnerCat;
      hub.render();
    });
  });

  hub.container.querySelector('#partnerCreateForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const user = hub.app.getCurrentUser();
    if (!user) {
      hub.app.toast('Pehle top-right button se Sign In karein.', 'error');
      document.getElementById('btnOpenAuth')?.click();
      return;
    }
    const category = hub.partnerCat || 'hotel';
    try {
      const payload = {
        userId: user.id,
        category,
        businessName: document.getElementById('ptlName').value,
        area: document.getElementById('ptlArea').value,
        categorySubtype: document.getElementById('ptlSubtype').value,
        price: Number(document.getElementById('ptlPrice').value),
        unitsAvailable: Number(document.getElementById('ptlUnits').value),
        contactPhone: document.getElementById('ptlPhone').value,
        gstOrRegNo: document.getElementById('ptlGst').value,
        amenities: document.getElementById('ptlAmenities').value,
        tokenAmount: document.getElementById('ptlToken') ? Number(document.getElementById('ptlToken').value) : undefined,
        hourlyPrice: document.getElementById('ptlHourly') ? Number(document.getElementById('ptlHourly').value) : undefined,
        timingsOrRule: document.getElementById('ptlTimings') ? document.getElementById('ptlTimings').value : undefined
      };
      const res = await API.createPartnerListing(payload);
      playChime('success');
      await hub.app.refreshBootstrap();
      hub.app.toast(res.listing?.verified ? '✅ Verified partner listing live ho gayi!' : '⏳ Submitted! Admin approval ke baad catalog mein live hogi.');
    } catch (err) {
      hub.app.toast(err.message, 'error');
    }
  });

  hub.container.querySelectorAll('[data-ptl-adj]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const [id, unitsStr] = btn.dataset.ptlAdj.split('|');
      try {
        await API.updatePartnerListing(id, { unitsAvailable: Number(unitsStr) });
        await hub.app.refreshBootstrap();
        hub.app.toast('Live inventory count updated.');
      } catch (err) { hub.app.toast(err.message, 'error'); }
    });
  });

  hub.container.querySelectorAll('[data-ptl-avail]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const [id, availStr] = btn.dataset.ptlAvail.split('|');
      try {
        await API.updatePartnerListing(id, { available: availStr === 'true' });
        await hub.app.refreshBootstrap();
        hub.app.toast(availStr === 'true' ? 'Listing resumed live.' : 'Listing paused.');
      } catch (err) { hub.app.toast(err.message, 'error'); }
    });
  });

  hub.container.querySelectorAll('[data-ptl-issue-pnr]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.ptlIssuePnr;
      const pnrNumber = hub.container.querySelector(`#ptlPnr_${id}`)?.value?.trim();
      const seatAssignment = hub.container.querySelector(`#ptlSeat_${id}`)?.value?.trim();
      try {
        await API.issueTravelPnr(id, { pnrNumber, seatAssignment });
        await hub.app.refreshBootstrap();
        hub.app.toast('✅ Real PNR / Charter slot issued to passenger!');
      } catch (err) { hub.app.toast(err.message, 'error'); }
    });
  });
}
