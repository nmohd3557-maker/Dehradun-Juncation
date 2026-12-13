import { API } from '../../core/apiClient.js?v=35';
import { escapeHtml } from '../../core/utils.js?v=4';

const STUDENT_TILES = [
  { screen: 'stu_pg_finder', icon: '🏠', label: 'PG & Hostel' },
  { screen: 'stu_roommate_finder', icon: '🤝', label: 'Roommates' },
  { screen: 'stu_campus_bus', icon: '🚌', label: 'College Bus' },
  { screen: 'stu_admissions', icon: '📝', label: 'Fees & Cutoff' },
  { screen: 'stu_libraries', icon: '📚', label: 'Libraries' },
  { screen: 'tiffin_pass', icon: '🍱', label: 'Tiffin & Pass' },
  { screen: 'stu_bazaar', icon: '📘', label: 'Campus Bazaar' },
  { screen: 'stu_scholarships', icon: '💰', label: 'Scholarships' },
  { screen: 'stu_internships', icon: '💼', label: 'Internships' },
  { screen: 'stu_fresher_guide', icon: '🎒', label: 'Fresher Guide' }
];

export function renderStudentServicesStrip(hub) {
  return `
    <div class="card" style="padding:9px 10px; margin-bottom:10px;">
      <div class="card-title"><span>🎓 Student &amp; Campus Companion Tools</span></div>
      <div class="city-tools-grid">
        ${STUDENT_TILES.map(t => `
          <button class="city-tool-btn ${hub.screen === t.screen ? 'active-tool' : ''}" data-go-screen="${t.screen}">
            <span>${t.icon}</span><small>${escapeHtml(t.label)}</small>
          </button>
        `).join('')}
      </div>
    </div>
  `;
}

function stuSubHeader(hub, titleEn, titleHi, subText) {
  return `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="student">← Student &amp; Colleges</button>
      <button class="btn btn-outline btn-sm" data-go-screen="rentals">🛵 Scooty Rent</button>
    </div>
    <div class="section-heading">${hub.t(titleEn, titleHi)}</div>
    <div class="section-sub">${escapeHtml(subText)}</div>
    <div class="mood-strip" style="margin-bottom:10px;">
      ${STUDENT_TILES.map(t => `<button class="mood-pill ${hub.screen === t.screen ? 'active' : ''}" data-go-screen="${t.screen}">${t.icon} ${escapeHtml(t.label)}</button>`).join('')}
    </div>
  `;
}

export function renderStuPgFinderPage(hub) {
  const list = hub.app.state.cityHubCatalog?.studentHub?.PG_HOSTELS_LIST || [];
  const belts = ['All', 'Bidholi / UPES', 'Clement Town / GEU', 'Prem Nagar', 'DIT / Rajpur', 'Karanpur Hub'];
  const filtered = list.filter(pg => hub.stuPgBelt === 'All' || pg.belt === hub.stuPgBelt);

  return `
    ${stuSubHeader(hub, '🏠 PG, Hostel & Flatmate Finder', 'पीजी, हॉस्टल और रूममेट खोजें', 'Campus-belt PGs across Bidholi, Clement Town, Prem Nagar, Rajpur & Karanpur.')}
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
      <span style="font-size:11px; color:var(--text-muted);">PG / Hostel Owner hain?</span>
      <button class="btn btn-emerald btn-sm" data-go-screen="partner_hub">+ List Your PG →</button>
    </div>
    <div class="tag-cloud" style="margin-top:0; margin-bottom:10px;">
      ${belts.map(b => `<button class="tag-chip ${hub.stuPgBelt === b ? 'selected' : ''}" data-pg-belt="${escapeHtml(b)}">${escapeHtml(b)}</button>`).join('')}
    </div>
    ${filtered.map(pg => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <span class="cp-pref highlight" style="display:inline-block; margin-bottom:4px;">${escapeHtml(pg.gender)} • ${escapeHtml(pg.belt)}</span>
            <div style="font-weight:800; font-size:13.5px;">${escapeHtml(pg.name)}</div>
            <div style="font-size:11px; color:var(--text-muted); margin-top:2px;">🛏️ ${escapeHtml(pg.roomTypes)}</div>
          </div>
          <div style="text-align:right;">
            <strong style="color:var(--emerald); font-size:15px;">₹${pg.rentMonthly}</strong>
            <div style="font-size:10px; color:var(--text-muted);">/month</div>
          </div>
        </div>
        <div class="cp-pref-pills" style="margin:6px 0 8px;">
          ${(pg.amenities || []).map(a => `<span class="cp-pref">${escapeHtml(a)}</span>`).join('')}
        </div>
        <div class="inline-row">
          <button class="btn btn-emerald btn-sm" data-city-quick-order="stu_pg_lock|${pg.depositOptionId}|upi" style="flex:1;">Lock Bed Token (₹${pg.tokenAmount})</button>
          <button class="btn btn-outline btn-sm" data-hub-cab="${pg.nodeId}">🚕 Visit PG</button>
        </div>
      </div>
    `).join('')}
  `;
}

export function renderStuAdmissionsPage(hub) {
  const list = hub.app.state.cityHubCatalog?.studentHub?.COLLEGE_FEES_AND_CUTOFFS || [];
  return `
    ${stuSubHeader(hub, '📝 Fees, Cutoff & Uttarakhand Quota', 'कॉलेज फीस, कटऑफ और उत्तराखंड कोटा', 'Compare Dehradun universities, entrance exams & Uttarakhand Bonafide fee waivers.')}
    ${list.map(c => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <strong style="font-size:13px;">🎓 ${escapeHtml(c.name)}</strong>
          <strong style="color:var(--emerald); font-size:12.5px; white-space:nowrap;">${escapeHtml(c.annualFee)}</strong>
        </div>
        <div style="font-size:11.5px; margin:5px 0 3px;"><strong>Courses:</strong> ${escapeHtml(c.courses)}</div>
        <div style="font-size:11px; color:var(--sky); margin-bottom:4px;"><strong>Entrance / Merit:</strong> ${escapeHtml(c.exams)}</div>
        <div style="font-size:11px; color:var(--amber); margin-bottom:7px;">🏅 ${escapeHtml(c.ukQuota)}</div>
        <button class="btn btn-outline btn-sm" data-col-detail="${c.colId}">Open Campus Detail →</button>
      </div>
    `).join('')}
    <div class="card">
      <div class="card-title">📋 Admission Counselling Checklist</div>
      <div style="font-size:11.5px; color:var(--text-muted); line-height:1.5;">
        • 10th &amp; 12th Marksheet + Transfer / Migration Certificate<br/>
        • JEE / NEET / CUET / CLAT Scorecard + Photo ID (Aadhaar)<br/>
        • Uttarakhand Sthai Niwas (Domicile) Certificate for State Fee Waiver (20–40%)
      </div>
    </div>
  `;
}

export function renderStuLibrariesPage(hub) {
  const data = hub.app.state.cityHubCatalog?.studentHub?.COACHING_AND_LIBRARIES || {};
  return `
    ${stuSubHeader(hub, '📚 Coaching Hubs & 24x7 Reading Libraries', 'कोचिंग हब व साइलेंट एसी लाइब्रेरी', 'Karanpur Defence/UPSC coaching corridors & monthly silent AC study seats.')}
    <div class="card">
      <div class="card-title">🏛️ Dehradun Coaching Corridors</div>
      ${(data.hubs || []).map(h => `
        <div style="padding:7px 0; border-bottom:1px dashed var(--border); display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <div>
            <strong style="font-size:12px;">${escapeHtml(h.name)}</strong>
            <div style="font-size:10.5px; color:var(--text-muted);">${escapeHtml(h.focus)} • ${escapeHtml(h.area)}</div>
          </div>
          <button class="btn btn-outline btn-sm" data-hub-cab="${escapeHtml(h.nodeId)}">🚕 Cab</button>
        </div>
      `).join('')}
    </div>
    <div class="card">
      <div class="card-title">💡 Reserve Monthly Reading Library Seat</div>
      ${(data.libraries || []).map(l => `
        <div style="padding:8px 0; border-bottom:1px solid var(--border); display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <div>
            <strong style="font-size:12px;">${escapeHtml(l.name)}</strong>
            <div style="font-size:10.5px; color:var(--text-muted);">${escapeHtml(l.area)} • ${escapeHtml(l.perks)}</div>
          </div>
          <button class="btn btn-emerald btn-sm" data-city-quick-order="stu_library|${l.id}|upi">₹${l.price}/mo</button>
        </div>
      `).join('')}
    </div>
  `;
}

export function renderStuBazaarPage(hub) {
  const items = hub.app.state.cityHubCatalog?.studentHub?.CAMPUS_BAZAAR_ITEMS || [];
  return `
    ${stuSubHeader(hub, '📘 Campus Bazaar: Books, Laptop & Gear', 'सेकंड-हैंड किताबें, लैपटॉप रेंट व रूम सामान', 'Student books, drafter, MBBS lab coat, coding laptop & hostel desk rentals.')}
    ${items.map(b => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <span class="status-pill completed" style="margin-bottom:4px;">${escapeHtml(b.type)}</span>
            <div style="font-weight:800; font-size:13px;">${escapeHtml(b.name)}</div>
            <div style="font-size:11px; color:var(--text-muted); margin-top:2px;">📍 Belt: ${escapeHtml(b.belt)}</div>
          </div>
          <strong style="color:var(--emerald); font-size:15px;">₹${b.price}</strong>
        </div>
        <div class="inline-row" style="margin-top:8px;">
          <button class="btn btn-emerald btn-sm" data-city-quick-order="stu_bazaar|${b.id}|upi" style="flex:1;">Reserve via UPI (₹${Math.round(b.price * 1.05)})</button>
          <button class="btn btn-outline btn-sm" data-city-quick-order="stu_bazaar|${b.id}|wallet">Wallet</button>
        </div>
      </div>
    `).join('')}
  `;
}

export function renderStuScholarshipsPage(hub) {
  const list = hub.app.state.cityHubCatalog?.studentHub?.SCHOLARSHIPS_AND_LOANS || [];
  return `
    ${stuSubHeader(hub, '💰 Scholarships, Loans & Bus Pass', 'स्कॉलरशिप, एजुकेशन लोन व स्टूडेंट पास', 'Uttarakhand state scholarships, PM-Vidyalaxmi loan & UTC bus/rail concession.')}
    ${list.map(s => `
      <div class="card">
        <div style="font-weight:800; font-size:13.5px; margin-bottom:4px;">🎓 ${escapeHtml(s.name)}</div>
        <div style="font-size:12px; color:var(--emerald); font-weight:600; margin-bottom:4px;">✨ ${escapeHtml(s.benefit)}</div>
        <div style="font-size:11.5px; color:var(--text-muted);">${escapeHtml(s.applyWhere)}</div>
      </div>
    `).join('')}
    <button class="btn btn-primary btn-block" data-go-screen="tiffin_pass">Open Monthly Carpool &amp; Bus Pass →</button>
  `;
}

export function renderStuInternshipsPage(hub) {
  const gigs = hub.app.state.cityHubCatalog?.studentHub?.STUDENT_INTERNSHIPS || [];
  const appliedIds = new Set((hub.app.state.studentApplications || []).map(a => a.internId));

  return `
    ${stuSubHeader(hub, '💼 IT Park Internships & Part-Time Gigs', 'आईटी पार्क इंटर्नशिप व पार्ट-टाइम जॉब्स', 'Hybrid tech internships at Sahastradhara IT Park & student weekend jobs in Dehradun.')}
    ${gigs.map(g => {
      const done = appliedIds.has(g.id);
      return `
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
            <div>
              <span class="cp-pref highlight" style="display:inline-block; margin-bottom:4px;">${escapeHtml(g.mode)}</span>
              <div style="font-weight:800; font-size:13.5px;">${escapeHtml(g.title)}</div>
              <div style="font-size:11px; color:var(--text-muted); margin-top:2px;">🏢 ${escapeHtml(g.company)}</div>
            </div>
            <strong style="color:var(--emerald); font-size:12.5px;">${escapeHtml(g.stipend)}</strong>
          </div>
          <button class="btn ${done ? 'btn-outline' : 'btn-emerald'} btn-sm btn-block" data-apply-intern="${g.id}" style="margin-top:8px;" ${done ? 'disabled' : ''}>
            ${done ? '✅ Application Submitted (Saved)' : '⚡ 1-Tap Quick Apply →'}
          </button>
        </div>
      `;
    }).join('')}
  `;
}

export function renderStuFresherGuidePage(hub) {
  const guide = hub.app.state.cityHubCatalog?.studentHub?.FRESHER_SURVIVAL_GUIDE || {};
  return `
    ${stuSubHeader(hub, '🎒 Freshers Day-1 Campus Guide', 'नए छात्रों के लिए डे-1 देहरादून गाइड', 'Exact Vikram routes from Railway Station/ISBT, SIM/Bank tips & Anti-Ragging 24x7.')}
    <div class="card">
      <div class="card-title">🛺 Station / ISBT → Campus Cheap Vikram Routes</div>
      ${(guide.stationToCampus || []).map(r => `
        <div style="padding:6px 0; border-bottom:1px dashed var(--border); font-size:11.5px;">
          <strong style="color:var(--sky);">${escapeHtml(r.target)}:</strong><br/>
          <span style="color:var(--text-muted);">${escapeHtml(r.how)}</span>
        </div>
      `).join('')}
    </div>
    <div class="card">
      <div class="card-title">🛡️ Safety, SIM &amp; Hostel Shifting Checklist</div>
      ${(guide.checklist || []).map(c => `<div style="font-size:11.5px; padding:4px 0;">✅ ${escapeHtml(c)}</div>`).join('')}
      <div class="inline-row" style="margin-top:8px;">
        <button class="btn btn-outline btn-sm" data-call-num="1800-180-5522|UGC Anti-Ragging Helpline" style="flex:1;">📞 Anti-Ragging</button>
        <button class="btn btn-primary btn-sm" data-go-screen="shifting" style="flex:1;">📦 Hostel Shifting</button>
      </div>
    </div>
  `;
}

export function bindStudentHubEvents(hub) {
  hub.container.querySelectorAll('[data-pg-belt]').forEach(btn => {
    btn.addEventListener('click', () => {
      hub.stuPgBelt = btn.dataset.pgBelt;
      hub.render();
    });
  });

  hub.container.querySelectorAll('[data-apply-intern]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const user = hub.app.getCurrentUser();
      if (!user) return;
      try {
        const res = await API.applyStudentGig({ userId: user.id, internId: btn.dataset.applyIntern });
        await hub.app.refreshBootstrap();
        hub.app.toast(res.alreadyApplied ? 'Already applied!' : `💼 Application sent to ${res.application.company}!`);
        hub.render();
      } catch (err) {
        hub.app.toast(err.message, 'error');
      }
    });
  });
}
