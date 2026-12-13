import { escapeHtml } from '../../core/utils.js?v=4';

const MEDICAL_TILES = [
  { screen: 'med_ambulance', icon: '🚑', label: 'Ambulance' },
  { screen: 'med_doctors', icon: '👨‍⚕️', label: 'Doctors' },
  { screen: 'med_diagnostics', icon: '🧪', label: 'Labs / MRI' },
  { screen: 'med_pharmacy', icon: '💊', label: 'Pharmacy' },
  { screen: 'med_blood', icon: '🩸', label: 'Blood Bank' },
  { screen: 'med_insurance', icon: '💳', label: 'Ayushman' },
  { screen: 'med_attendant', icon: '🏡', label: 'Attendant' },
  { screen: 'med_beds_cost', icon: '🛏️', label: 'Bed & Cost' },
  { screen: 'med_symptom_guide', icon: '🤒', label: 'Symptoms' },
  { screen: 'med_physio_rehab', icon: '🦿', label: 'Physio' },
  { screen: 'med_ayurveda', icon: '🌿', label: 'Ayurveda' },
  { screen: 'med_maternity_vax', icon: '🤰', label: 'Baby & Vax' },
  { screen: 'med_specialty_clinics', icon: '🧠', label: 'Dialysis/Mind' },
  { screen: 'med_senior_care', icon: '👴', label: 'Senior Care' },
  { screen: 'med_altitude_firstaid', icon: '⛰️', label: 'AMS & First-Aid' },
  { screen: 'med_locker', icon: '🗂️', label: 'Health Locker' }
];

export function renderMedicalServicesStrip(hub) {
  return `
    <div class="card" style="padding:9px 10px; margin-bottom:10px;">
      <div class="card-title"><span>🩺 Patient Care &amp; Medical Services</span></div>
      <div class="med-tools-grid">
        ${MEDICAL_TILES.map(t => `
          <button class="city-tool-btn ${hub.screen === t.screen ? 'active-tool' : ''}" data-go-screen="${t.screen}">
            <span>${t.icon}</span><small>${escapeHtml(t.label)}</small>
          </button>
        `).join('')}
      </div>
    </div>
  `;
}

export function medSubHeader(hub, titleEn, titleHi, subText) {
  return `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="medical">← Medical &amp; Hospitals</button>
      <button class="btn btn-danger btn-sm" data-call-num="108|Uttarakhand 108 Ambulance">🚨 108 Call</button>
    </div>
    <div class="section-heading">${hub.t(titleEn, titleHi)}</div>
    <div class="section-sub">${escapeHtml(subText)}</div>
    <div class="mood-strip" style="margin-bottom:10px;">
      ${MEDICAL_TILES.map(t => `<button class="mood-pill ${hub.screen === t.screen ? 'active' : ''}" data-go-screen="${t.screen}">${t.icon} ${escapeHtml(t.label)}</button>`).join('')}
    </div>
  `;
}

export function renderMedAmbulancePage(hub) {
  const fleet = hub.app.state.cityHubCatalog?.medicalCare?.AMBULANCE_FLEET || [];
  return `
    ${medSubHeader(hub, '🚑 Ambulance & Hill Evacuation', 'एम्बुलेंस और पहाड़ से पेशेंट पिकअप', 'City BLS, ICU Ventilator, Freezer Van & Tehri/Mussoorie/Rishikesh evacuation.')}
    <div class="emergency-strip">
      <div>
        <strong>Free Govt. Emergency: Dial 108</strong>
        <div style="font-size:10.5px; opacity:0.9;">State Emergency Response • 24x7 Uttarakhand</div>
      </div>
      <button class="btn btn-sm" data-call-num="108|Uttarakhand 108 Emergency" style="background:#fff; color:#b91c1c;">📞 Dial 108</button>
    </div>
    ${fleet.map(a => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <span class="status-pill searching" style="margin-bottom:4px;">${escapeHtml(a.badge)}</span>
            <div style="font-weight:800; font-size:13.5px;">🚑 ${escapeHtml(a.name)}</div>
          </div>
          <strong style="color:var(--emerald); font-size:15px;">₹${a.price}</strong>
        </div>
        <div style="font-size:11.5px; margin:6px 0 3px;">🩺 ${escapeHtml(a.specs)}</div>
        <div style="font-size:11px; color:var(--text-muted); margin-bottom:8px;">📍 ${escapeHtml(a.coverage)}</div>
        <div class="inline-row">
          <button class="btn btn-emerald btn-sm" data-city-quick-order="ambulance|${a.id}|upi" style="flex:1;">Book Now (₹${Math.round(a.price * 1.05)})</button>
          <button class="btn btn-outline btn-sm" data-city-quick-order="ambulance|${a.id}|pay_at_pickup">Pay at Pickup</button>
        </div>
      </div>
    `).join('')}
  `;
}

export function renderMedDoctorsPage(hub) {
  const docs = hub.app.state.cityHubCatalog?.medicalCare?.DOCTORS_DIRECTORY || [];
  const specs = ['All', 'Heart', 'Ortho', 'Eye', 'Neuro', 'Gyne', 'Pediatrics'];
  const filtered = docs.filter(d => hub.medDocFilter === 'All' || d.specialty === hub.medDocFilter);

  return `
    ${medSubHeader(hub, '👨‍⚕️ Specialist Doctors & OPD Timings', 'स्पेशलिस्ट डॉक्टर व ओपीडी टाइमिंग', 'Book hospital OPD consultation slots across top Dehradun specialists.')}
    <div class="tag-cloud" style="margin-top:0; margin-bottom:10px;">
      ${specs.map(s => `<button class="tag-chip ${hub.medDocFilter === s ? 'selected' : ''}" data-med-doc-filter="${s}">${s}</button>`).join('')}
    </div>
    ${filtered.map(d => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <span class="cp-pref highlight" style="display:inline-block; margin-bottom:4px;">${escapeHtml(d.specialty)}</span>
            <div style="font-weight:800; font-size:13.5px;">${escapeHtml(d.name)}</div>
            <div style="font-size:11.5px; color:var(--emerald); font-weight:600; margin-top:2px;">🏥 ${escapeHtml(d.hospital)}</div>
          </div>
          <strong style="font-size:14.5px;">₹${d.fee}</strong>
        </div>
        <div style="font-size:11px; color:var(--text-muted); margin:5px 0 8px;">🕒 ${escapeHtml(d.opdDays)}<br/>⭐ ${escapeHtml(d.exp)}</div>
        <div class="inline-row">
          <button class="btn btn-primary btn-sm" data-city-quick-order="doctor_opd|${d.id}|upi" style="flex:1;">Book OPD Slot →</button>
          <button class="btn btn-outline btn-sm" data-med-detail="${d.hospId}">Hospital Info</button>
        </div>
      </div>
    `).join('')}
  `;
}

export function renderMedDiagnosticsPage(hub) {
  const diag = hub.app.state.cityHubCatalog?.medicalCare?.DIAGNOSTIC_CATALOG || {};
  return `
    ${medSubHeader(hub, '🧪 Labs, Blood Tests, MRI & CT Scan', 'पैथोलॉजी लैब, एमआरआई व सीटी स्कैन', '60-min home blood collection & discounted radiology slots in Dehradun.')}
    <div class="card">
      <div class="card-title">🧬 Popular Tests &amp; Scans</div>
      ${(diag.tests || []).map(t => `
        <div style="padding:8px 0; border-bottom:1px solid var(--border); display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <div>
            <strong style="font-size:12.5px;">${escapeHtml(t.name)}</strong>
            <div style="font-size:10.5px; color:var(--text-muted);">${escapeHtml(t.category)} • ${escapeHtml(t.turnaround)}</div>
          </div>
          <button class="btn btn-emerald btn-sm" data-city-quick-order="diagnostic|${t.id}|upi">Book ₹${t.price}</button>
        </div>
      `).join('')}
    </div>
    <div class="card">
      <div class="card-title">🏥 Dehradun Radiology &amp; Lab Centres</div>
      ${(diag.labs || []).map(l => `
        <div style="padding:7px 0; border-bottom:1px dashed var(--border); display:flex; justify-content:space-between; align-items:center; gap:8px; font-size:11.5px;">
          <div><strong>${escapeHtml(l.name)}</strong><div style="color:var(--text-muted);">${escapeHtml(l.area)} • ${escapeHtml(l.timings)}</div></div>
          <button class="btn btn-outline btn-sm" data-call-num="${escapeHtml(l.phone)}|${escapeHtml(l.name)}">📞 Call</button>
        </div>
      `).join('')}
    </div>
  `;
}

export function renderMedPharmacyPage(hub) {
  const pg = hub.app.state.cityHubCatalog?.medicalCare?.PHARMACY_AND_GEAR || {};
  return `
    ${medSubHeader(hub, '💊 24x7 Pharmacy & Jan Aushadhi', '24x7 मेडिकल स्टोर व जन औषधि केंद्र', 'Affordable Govt. generic medicines, night chemists & oxygen/wheelchair rentals.')}
    <div class="card">
      <div class="card-title">⚡ Doorstep Medicine Delivery &amp; Respiratory Gear</div>
      ${(pg.bookableGear || []).map(g => `
        <div style="padding:8px 0; border-bottom:1px solid var(--border); display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <div>
            <strong style="font-size:12.5px;">${escapeHtml(g.name)}</strong>
            <div style="font-size:10.5px; color:var(--text-muted);">${escapeHtml(g.desc)}</div>
          </div>
          <button class="btn btn-primary btn-sm" data-city-quick-order="med_gear|${g.id}|upi">Order ₹${g.price}</button>
        </div>
      `).join('')}
    </div>
    <div class="card">
      <div class="card-title">🏪 Verified Jan Aushadhi &amp; 24x7 Chemists</div>
      ${(pg.stores || []).map(s => `
        <div style="padding:7px 0; border-bottom:1px dashed var(--border); display:flex; justify-content:space-between; align-items:center; gap:8px; font-size:11.5px;">
          <div>
            <strong>${escapeHtml(s.name)}</strong>
            <div style="color:var(--emerald); font-size:10.5px;">${escapeHtml(s.note)}</div>
            <div style="color:var(--text-muted);">${escapeHtml(s.area)} • ${escapeHtml(s.hours)}</div>
          </div>
          <button class="btn btn-outline btn-sm" data-call-num="${escapeHtml(s.phone)}|${escapeHtml(s.name)}">📞 Call</button>
        </div>
      `).join('')}
    </div>
  `;
}

export function renderMedBloodBankPage(hub) {
  const bb = hub.app.state.cityHubCatalog?.medicalCare?.BLOOD_BANK_HUB || {};
  return `
    ${medSubHeader(hub, '🩸 Blood Banks & Platelets (SDP)', 'ब्लड बैंक व प्लेटलेट्स सहायता', '24x7 Dehradun & AIIMS Rishikesh blood centres, dengue platelets & donor rules.')}
    <div class="card">
      <div class="card-title">🏥 24x7 Blood Centres</div>
      ${(bb.banks || []).map(b => `
        <div style="padding:8px 0; border-bottom:1px solid var(--border);">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
            <strong style="font-size:12.5px;">🩸 ${escapeHtml(b.name)}</strong>
            <button class="btn btn-outline btn-sm" data-call-num="${escapeHtml(b.phone)}|${escapeHtml(b.name)}">📞 Call</button>
          </div>
          <div style="font-size:11px; color:var(--text-muted); margin:3px 0 6px;">📍 ${escapeHtml(b.area)}<br/>🕒 ${escapeHtml(b.hours)}</div>
          <button class="btn btn-emerald btn-sm" data-hub-cab="${escapeHtml(b.nodeId)}">🚕 Ride to Blood Bank</button>
        </div>
      `).join('')}
    </div>
    <div class="card">
      <div class="card-title">🧬 Blood Component Guide &amp; Donor Rules</div>
      ${(bb.componentsGuide || []).map(c => `<div style="font-size:11.5px; padding:4px 0;"><strong>${escapeHtml(c.type)}:</strong> <span style="color:var(--text-muted);">${escapeHtml(c.use)}</span></div>`).join('')}
      <div style="border-top:1px dashed var(--border); margin:6px 0;"></div>
      ${(bb.donorRules || []).map(r => `<div style="font-size:11px; color:var(--amber); padding:2px 0;">• ${escapeHtml(r)}</div>`).join('')}
    </div>
  `;
}

export function renderMedInsurancePage(hub) {
  const schemes = hub.app.state.cityHubCatalog?.medicalCare?.INSURANCE_SCHEMES || [];
  return `
    ${medSubHeader(hub, '💳 Ayushman, CGHS & Cashless Helpdesk', 'आयुष्मान कार्ड, सीजीएचएस व कैशलेस मदद', 'Atal Ayushman Uttarakhand (Golden Card), CGHS/ECHS & TPA cashless document guide.')}
    ${schemes.map(s => `
      <div class="card">
        <span class="status-pill completed" style="margin-bottom:5px;">${escapeHtml(s.coverage)}</span>
        <div style="font-weight:800; font-size:13.5px; margin-bottom:4px;">${escapeHtml(s.name)}</div>
        <div style="font-size:11.5px; margin-bottom:6px;"><strong>🏥 Empaneled Hospitals:</strong> <span style="color:var(--text-muted);">${escapeHtml(s.hospitals)}</span></div>
        <div style="font-size:11px; font-weight:700; margin-bottom:3px;">📋 Mandatory Documents:</div>
        ${(s.checklist || []).map(c => `<div style="font-size:11px; color:var(--text-muted); padding:2px 0;">✅ ${escapeHtml(c)}</div>`).join('')}
      </div>
    `).join('')}
  `;
}

export function renderMedAttendantPage(hub) {
  const care = hub.app.state.cityHubCatalog?.medicalCare?.ATTENDANT_CARE_CATALOG || {};
  return `
    ${medSubHeader(hub, '🏡 Attendant Stays, Satvik Meals & Nurse', 'तीमारदार स्टे, सात्विक भोजन व होम नर्स', 'Budget Dharmashalas near hospitals, patient khichdi meals & 12-hr bedside nurses.')}
    <div class="card">
      <div class="card-title">🛌 Budget Dharmashalas &amp; Patient Homestays</div>
      ${(care.stays || []).map(st => `
        <div style="padding:8px 0; border-bottom:1px solid var(--border); display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <div>
            <strong style="font-size:12.5px;">${escapeHtml(st.name)}</strong>
            <div style="font-size:10.5px; color:var(--text-muted);">${escapeHtml(st.area)} • ${escapeHtml(st.perks)}</div>
          </div>
          <button class="btn btn-primary btn-sm" data-city-quick-order="attendant_care|${st.id}|pay_at_pickup">₹${st.price}/nt</button>
        </div>
      `).join('')}
    </div>
    <div class="card">
      <div class="card-title">🍲 Patient Diet Meals &amp; Home Nursing</div>
      ${(care.services || []).map(sv => `
        <div style="padding:8px 0; border-bottom:1px solid var(--border); display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <div>
            <strong style="font-size:12.5px;">${escapeHtml(sv.name)}</strong>
            <div style="font-size:10.5px; color:var(--text-muted);">${escapeHtml(sv.area)} • ${escapeHtml(sv.perks)}</div>
          </div>
          <button class="btn btn-emerald btn-sm" data-city-quick-order="attendant_care|${sv.id}|upi">Book ₹${sv.price}</button>
        </div>
      `).join('')}
    </div>
  `;
}

export function bindMedicalCareEvents(hub) {
  hub.container.querySelectorAll('[data-med-doc-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      hub.medDocFilter = btn.dataset.medDocFilter;
      hub.render();
    });
  });
}
