import { API } from '../../core/apiClient.js?v=35';
import { escapeHtml } from '../../core/utils.js?v=4';
import { medSubHeader } from './medicalCarePages.js?v=34';
import { downloadReceiptHtml } from '../city-superapp/cityHubPages.js?v=34';

export function renderMedBedsCostPage(hub) {
  const bp = hub.app.state.cityHubCatalog?.medicalCare?.BEDS_AND_PACKAGES || {};
  return `
    ${medSubHeader(hub, '🛏️ Hospital Beds, ICU & Cost Estimator', 'बेड, आईसीयू और इलाज खर्च अनुमान', 'Estimated ward/ICU room tariff & common Dehradun surgery packages.')}
    <div class="card">
      <div class="card-title">🏥 Daily Bed &amp; ICU Tariff Comparison</div>
      ${(bp.hospitalRates || []).map(r => `
        <div class="place-click-card" data-med-detail="${r.hospId}" style="padding:8px 4px; border-bottom:1px solid var(--border); font-size:11.5px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong>${escapeHtml(r.name)}</strong>
            <span class="status-pill completed">${escapeHtml(r.icuStatus)}</span>
          </div>
          <div style="color:var(--text-muted); margin-top:3px;">
            Ward: <strong>${escapeHtml(r.generalWard)}</strong> • Room: <strong>${escapeHtml(r.privateRoom)}</strong> • ICU: <strong style="color:var(--amber);">${escapeHtml(r.icuPerDay)}</strong>
          </div>
        </div>
      `).join('')}
    </div>
    <div class="card">
      <div class="card-title">🧾 Common Surgery &amp; Delivery Packages</div>
      ${(bp.surgeryPackages || []).map(p => `
        <div style="padding:7px 0; border-bottom:1px dashed var(--border); font-size:11.5px;">
          <div style="display:flex; justify-content:space-between; gap:8px;">
            <strong>${escapeHtml(p.procedure)}</strong>
            <strong style="color:var(--emerald);">${escapeHtml(p.range)}</strong>
          </div>
          <div style="font-size:10.5px; color:var(--text-muted);">Ayushman: ${escapeHtml(p.ayushman)} • ${escapeHtml(p.bestAt)}</div>
        </div>
      `).join('')}
    </div>
  `;
}

export function renderMedSymptomPage(hub) {
  const triage = hub.app.state.cityHubCatalog?.medicalCare?.SYMPTOM_TRIAGE || [];
  return `
    ${medSubHeader(hub, '🤒 Symptom Guide — Which Doctor?', 'लक्षण के अनुसार सही डॉक्टर चुनें', 'Tap your health issue to see the recommended specialist, lab test & hospital.')}
    ${triage.map(s => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <strong style="font-size:13px;">🩺 ${escapeHtml(s.symptom)}</strong>
          <span class="status-pill ${s.urgency.includes('CRITICAL') ? 'cancelled' : 'searching'}">${escapeHtml(s.urgency)}</span>
        </div>
        <div style="font-size:11.5px; margin:6px 0 3px;"><strong>Doctor:</strong> ${escapeHtml(s.doctorType)}</div>
        <div style="font-size:11px; color:var(--text-muted);"><strong>Suggested Tests:</strong> ${escapeHtml(s.recommendedTests)}</div>
        <div style="font-size:11px; color:var(--emerald); margin-bottom:8px;"><strong>Best Hubs:</strong> ${escapeHtml(s.hospitalHint)}</div>
        <div class="inline-row">
          <button class="btn btn-primary btn-sm" data-go-screen="${escapeHtml(s.ctaScreen)}" style="flex:1;">Open Recommended Service →</button>
          <button class="btn btn-outline btn-sm" data-go-screen="med_doctors">All Doctors</button>
        </div>
      </div>
    `).join('')}
  `;
}

export function renderMedPhysioPage(hub) {
  const list = hub.app.state.cityHubCatalog?.medicalCare?.PHYSIO_AND_REHAB || [];
  return `
    ${medSubHeader(hub, '🦿 Physiotherapy & Home Medical Beds', 'घर पर फिजियोथेरेपी व हॉस्पिटल बेड रेंट', 'Post-surgery / fracture recovery physio visits & sanitized medical beds at home.')}
    ${list.map(p => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <span class="cp-pref highlight" style="display:inline-block; margin-bottom:4px;">${escapeHtml(p.badge)}</span>
            <div style="font-weight:800; font-size:13px;">${escapeHtml(p.name)}</div>
          </div>
          <strong style="color:var(--emerald); font-size:15px;">₹${p.price}</strong>
        </div>
        <div style="font-size:11px; color:var(--text-muted); margin:5px 0 8px;">📍 ${escapeHtml(p.area)}</div>
        <div class="inline-row">
          <button class="btn btn-emerald btn-sm" data-city-quick-order="physio|${p.id}|upi" style="flex:1;">Book via UPI (₹${Math.round(p.price * 1.05)})</button>
          <button class="btn btn-outline btn-sm" data-city-quick-order="physio|${p.id}|pay_at_pickup">Pay Later</button>
        </div>
      </div>
    `).join('')}
  `;
}

export function renderMedAyurvedaPage(hub) {
  const centres = hub.app.state.cityHubCatalog?.medicalCare?.AYURVEDA_CENTRES || [];
  return `
    ${medSubHeader(hub, '🌿 Ayurveda, Panchakarma & Naturopathy', 'आयुर्वेद, पंचकर्म व नेचुरोपैथी', 'Uttarakhand Ayurved University Harrawala, Patanjali & Rajpur Panchakarma centres.')}
    ${centres.map(c => `
      <div class="card">
        <span class="status-pill completed" style="margin-bottom:5px;">${escapeHtml(c.type)}</span>
        <div style="font-weight:800; font-size:13.5px;">🌿 ${escapeHtml(c.name)}</div>
        <div style="font-size:11px; color:var(--text-muted); margin:4px 0;">📍 ${escapeHtml(c.area)} • 🕒 ${escapeHtml(c.timings)}</div>
        <div style="font-size:11.5px; margin-bottom:8px;"><strong>Focus:</strong> ${escapeHtml(c.specialties)}</div>
        <div class="inline-row">
          ${c.bookableOptionId ? `<button class="btn btn-emerald btn-sm" data-city-quick-order="ayurveda|${c.bookableOptionId}|upi" style="flex:1;">Book Therapy (₹${c.price})</button>` : ''}
          <button class="btn btn-outline btn-sm" data-hub-cab="${escapeHtml(c.nodeId)}" style="flex:1;">🚕 Ride Here</button>
        </div>
      </div>
    `).join('')}
  `;
}

export function renderMedMaternityVaxPage(hub) {
  const mv = hub.app.state.cityHubCatalog?.medicalCare?.MATERNITY_AND_VAX || {};
  return `
    ${medSubHeader(hub, '🤰 Maternity & Child Vaccination Tracker', 'गर्भावस्था व शिशु टीकाकरण कैलेंडर', 'Trimester checkup guide, newborn vaccine chart & home immunization visits.')}
    <div class="card">
      <div class="card-title">👶 Newborn &amp; Child Vaccination Chart</div>
      ${(mv.vaccinationSchedule || []).map(v => `
        <div style="padding:6px 0; border-bottom:1px dashed var(--border); font-size:11.5px;">
          <strong style="color:var(--sky);">${escapeHtml(v.age)}:</strong> ${escapeHtml(v.vaccines)}
        </div>
      `).join('')}
    </div>
    <div class="card">
      <div class="card-title">🤰 Pregnancy Trimester Checklist</div>
      ${(mv.trimesterChecklist || []).map(t => `<div style="font-size:11.5px; padding:4px 0; color:var(--text-muted);">✅ ${escapeHtml(t)}</div>`).join('')}
    </div>
    <div class="card">
      <div class="card-title">💉 Book Certified Home Vaccination</div>
      ${(mv.bookableServices || []).map(s => `
        <div style="padding:7px 0; border-bottom:1px solid var(--border); display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <div>
            <strong style="font-size:12px;">${escapeHtml(s.name)}</strong>
            <div style="font-size:10.5px; color:var(--text-muted);">${escapeHtml(s.desc)}</div>
          </div>
          <button class="btn btn-primary btn-sm" data-city-quick-order="vaccination|${s.id}|upi">Book ₹${s.price}</button>
        </div>
      `).join('')}
    </div>
  `;
}

export function renderMedSpecialtyClinicsPage(hub) {
  const sp = hub.app.state.cityHubCatalog?.medicalCare?.SPECIALTY_CLINICS || {};
  return `
    ${medSubHeader(hub, '🧠 Dialysis, Dental & Mental Health', 'डायलिसिस, डेंटल व मानसिक स्वास्थ्य', 'Ayushman dialysis units, Dental clinics & free 24x7 Tele-MANAS 14416 helpline.')}
    <div class="card">
      <div class="card-title">⚡ Priority Dialysis, Dental &amp; Counselling Bookings</div>
      ${(sp.bookableSlots || []).map(b => `
        <div style="padding:7px 0; border-bottom:1px solid var(--border); display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <div>
            <strong style="font-size:12px;">${escapeHtml(b.name)}</strong>
            <div style="font-size:10.5px; color:var(--text-muted);">${escapeHtml(b.desc)}</div>
          </div>
          <button class="btn btn-emerald btn-sm" data-city-quick-order="dialysis|${b.id}|upi">Book ₹${b.price}</button>
        </div>
      `).join('')}
    </div>
    <div class="card">
      <div class="card-title">🏥 Free Govt. Dialysis &amp; Helplines</div>
      ${(sp.dialysis || []).map(d => `<div style="font-size:11.5px; padding:5px 0; border-bottom:1px dashed var(--border);"><strong>${escapeHtml(d.name)}</strong><div style="color:var(--text-muted);">${escapeHtml(d.area)} • ${escapeHtml(d.info)}</div></div>`).join('')}
      ${(sp.dentalAndMental || []).map(m => `
        <div style="font-size:11.5px; padding:6px 0; border-bottom:1px dashed var(--border); display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <div><strong>${escapeHtml(m.name)}</strong><div style="color:var(--text-muted);">${escapeHtml(m.area)} • ${escapeHtml(m.info)}</div></div>
          <button class="btn btn-outline btn-sm" data-call-num="${escapeHtml(m.phone)}|${escapeHtml(m.name)}">📞 Call</button>
        </div>
      `).join('')}
    </div>
  `;
}

export function renderMedLockerPage(hub) {
  const user = hub.app.getCurrentUser();
  const lck = user?.medicalLocker || { bloodGroup: 'Unknown', allergies: 'None', chronicConditions: 'None', ongoingMeds: 'None', ayushmanId: '', records: [] };

  return `
    ${medSubHeader(hub, '🗂️ Patient Medical Locker & Health Card', 'पेशेंट मेडिकल लॉकर व इमरजेंसी कार्ड', 'Saved permanently in SQLite — carry allergies, blood group & lab logs offline.')}
    <div class="card" style="border-color: rgba(239,68,68,0.45);">
      <div class="card-title"><span>🪪 Emergency Medical Card</span><strong style="color:var(--coral);">Blood: ${escapeHtml(lck.bloodGroup || 'N/A')}</strong></div>
      <div style="font-weight:800; font-size:14px; margin-bottom:4px;">${escapeHtml(user?.name || 'Patient')}</div>
      <div style="font-size:11.5px; line-height:1.5;">
        <strong>Allergies:</strong> ${escapeHtml(lck.allergies || 'None')}<br/>
        <strong>Conditions:</strong> ${escapeHtml(lck.chronicConditions || 'None')} • <strong>Meds:</strong> ${escapeHtml(lck.ongoingMeds || 'None')}<br/>
        <strong>Ayushman / Golden ID:</strong> ${escapeHtml(lck.ayushmanId || 'Not Linked')}
      </div>
      <div class="inline-row" style="margin-top:8px;">
        <button class="btn btn-outline btn-sm" id="btnPrintCurrentPage" style="flex:1;">🖨️ Print Health Card</button>
        <button class="btn btn-emerald btn-sm" id="btnDlMedicalCard" style="flex:1;">⬇️ Download Card</button>
      </div>
    </div>

    <form class="card" id="medLockerForm">
      <div class="card-title">✏️ Update Health Profile &amp; Add Lab / Prescription Note</div>
      <div class="inline-row" style="margin-bottom:6px;">
        <div style="width:110px;"><label class="loc-label">Blood Group</label><input class="input" id="lckBlood" value="${escapeHtml(lck.bloodGroup || '')}" placeholder="O+, B+" /></div>
        <div style="flex:1;"><label class="loc-label">Ayushman / CGHS ID</label><input class="input" id="lckAyushman" value="${escapeHtml(lck.ayushmanId || '')}" placeholder="Golden Card ID" /></div>
      </div>
      <div style="margin-bottom:6px;"><label class="loc-label">Allergies / Alerts</label><input class="input" id="lckAllergies" value="${escapeHtml(lck.allergies || '')}" placeholder="e.g., Penicillin, Sulfa" /></div>
      <div class="inline-row" style="margin-bottom:6px;">
        <div style="flex:1;"><label class="loc-label">Conditions</label><input class="input" id="lckConditions" value="${escapeHtml(lck.chronicConditions || '')}" placeholder="BP, Diabetes..." /></div>
        <div style="flex:1;"><label class="loc-label">Ongoing Meds</label><input class="input" id="lckMeds" value="${escapeHtml(lck.ongoingMeds || '')}" placeholder="Daily medicines" /></div>
      </div>
      <div style="border-top:1px dashed var(--border); margin:8px 0 6px; padding-top:6px;">
        <label class="loc-label">+ Add Prescription / Report Entry (Optional)</label>
        <div class="inline-row">
          <input class="input" id="lckRecTitle" placeholder="Report / Rx title (e.g., Echo Report)" style="flex:1.5;" />
          <input class="input" id="lckRecHosp" placeholder="Hospital" style="flex:1;" />
        </div>
      </div>
      <button type="submit" class="btn btn-primary btn-block">💾 Save to Medical Locker</button>
    </form>

    <div class="card">
      <div class="card-title">📄 Saved Reports &amp; Prescriptions (${(lck.records || []).length})</div>
      ${(lck.records || []).length === 0 ? `<div style="font-size:12px; color:var(--text-muted);">No saved reports yet.</div>` : (lck.records || []).map(r => `
        <div style="padding:6px 0; border-bottom:1px dashed var(--border); font-size:11.5px; display:flex; justify-content:space-between;">
          <div><strong>${escapeHtml(r.title)}</strong><div style="color:var(--text-muted);">${escapeHtml(r.hospital)}</div></div>
          <span style="color:var(--sky);">${escapeHtml(r.date)}</span>
        </div>
      `).join('')}
    </div>
  `;
}

export function bindMedicalCare2Events(hub) {
  hub.container.querySelector('#medLockerForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const user = hub.app.getCurrentUser();
    if (!user) return;
    try {
      const payload = {
        userId: user.id,
        bloodGroup: hub.container.querySelector('#lckBlood')?.value,
        ayushmanId: hub.container.querySelector('#lckAyushman')?.value,
        allergies: hub.container.querySelector('#lckAllergies')?.value,
        chronicConditions: hub.container.querySelector('#lckConditions')?.value,
        ongoingMeds: hub.container.querySelector('#lckMeds')?.value,
        newRecordTitle: hub.container.querySelector('#lckRecTitle')?.value,
        newRecordHospital: hub.container.querySelector('#lckRecHosp')?.value
      };
      const res = await API.saveMedicalLocker(payload);
      user.medicalLocker = res.medicalLocker;
      hub.app.toast('🗂️ Medical Locker updated & saved to SQLite!');
      hub.render();
    } catch (err) {
      hub.app.toast(err.message, 'error');
    }
  });

  hub.container.querySelector('#btnDlMedicalCard')?.addEventListener('click', () => {
    const user = hub.app.getCurrentUser();
    const lck = user?.medicalLocker || {};
    downloadReceiptHtml('Emergency Medical Health Card', [
      ['Patient Name', user?.name || 'Guest'],
      ['Blood Group', lck.bloodGroup || 'Unknown', 'tot'],
      ['Allergies', lck.allergies || 'None'],
      ['Conditions', lck.chronicConditions || 'None'],
      ['Ongoing Meds', lck.ongoingMeds || 'None'],
      ['Ayushman / CGHS ID', lck.ayushmanId || 'N/A'],
      ['SOS Contact', `${user?.emergencyContact?.name || 'N/A'} (${user?.emergencyContact?.phone || '108'})`]
    ], 'MED_CARD');
  });
}
