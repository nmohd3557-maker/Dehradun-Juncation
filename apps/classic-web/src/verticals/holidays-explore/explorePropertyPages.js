import { escapeHtml } from '../../core/utils.js?v=4';
import { downloadReceiptHtml } from '../city-superapp/cityHubPages.js?v=34';

const EXPLORE_TILES = [
  { screen: 'exp_adventure', icon: '🚣', label: 'Adventure' },
  { screen: 'exp_camping', icon: '⛺', label: 'Camping' },
  { screen: 'exp_permits', icon: '🥾', label: 'Treks & Permits' },
  { screen: 'exp_chardham', icon: '🛕', label: 'Char Dham Plan' },
  { screen: 'exp_road_weather', icon: '🌦️', label: 'Road Weather' },
  { screen: 'exp_events_calendar', icon: '🎪', label: 'Mela & Events' }
];

const PROPERTY_TILES = [
  { screen: 'prop_emi_stamp', icon: '🧮', label: 'EMI & Stamp' },
  { screen: 'prop_circle_rates', icon: '📊', label: 'Circle Rates' },
  { screen: 'prop_rent_agreement', icon: '📜', label: 'Rent Draft' },
  { screen: 'prop_yield_estimator', icon: '📈', label: 'Yield & ROI' },
  { screen: 'prop_my_inquiries', icon: '📅', label: 'My Visits' },
  { screen: 'prop_localities', icon: '🏘️', label: 'Localities' },
  { screen: 'prop_owner_dashboard', icon: '🔑', label: 'Owner Desk' }
];

export function renderExploreToolsStrip(hub) {
  return `
    <div class="card" style="padding:8px 10px; margin-bottom:9px;">
      <div class="card-title"><span>🏔️ Adventure, Camping, Treks &amp; Char Dham</span></div>
      <div class="city-tools-grid">
        ${EXPLORE_TILES.map(t => `
          <button class="city-tool-btn ${hub.screen === t.screen ? 'active-tool' : ''}" data-go-screen="${t.screen}">
            <span>${t.icon}</span><small>${escapeHtml(t.label)}</small>
          </button>
        `).join('')}
      </div>
    </div>
  `;
}

export function renderPropertyToolsStrip(hub) {
  return `
    <div class="card" style="padding:8px 10px; margin-bottom:9px;">
      <div class="card-title"><span>🛠️ MDDA Rates, EMI, Rent Agreement &amp; ROI</span></div>
      <div class="city-tools-grid">
        ${PROPERTY_TILES.map(t => `
          <button class="city-tool-btn ${hub.screen === t.screen ? 'active-tool' : ''}" data-go-screen="${t.screen}">
            <span>${t.icon}</span><small>${escapeHtml(t.label)}</small>
          </button>
        `).join('')}
      </div>
    </div>
  `;
}

function expSubHeader(hub, titleEn, titleHi, sub) {
  return `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="explore">← Explore Hub</button>
      <button class="btn btn-outline btn-sm" data-go-screen="live_alerts">🚦 Traffic &amp; Weather</button>
    </div>
    <div class="section-heading">${hub.t(titleEn, titleHi)}</div>
    <div class="section-sub">${escapeHtml(sub)}</div>
    <div class="mood-strip" style="margin-bottom:10px;">
      ${EXPLORE_TILES.map(t => `<button class="mood-pill ${hub.screen === t.screen ? 'active' : ''}" data-go-screen="${t.screen}">${t.icon} ${escapeHtml(t.label)}</button>`).join('')}
    </div>
  `;
}

function propSubHeader(hub, titleEn, titleHi, sub) {
  return `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
      <button class="btn btn-outline btn-sm" data-go-screen="property">← Property Listings</button>
      <button class="btn btn-primary btn-sm" data-go-screen="property_post">+ Post Property</button>
    </div>
    <div class="section-heading">${hub.t(titleEn, titleHi)}</div>
    <div class="section-sub">${escapeHtml(sub)}</div>
    <div class="mood-strip" style="margin-bottom:10px;">
      ${PROPERTY_TILES.map(t => `<button class="mood-pill ${hub.screen === t.screen ? 'active' : ''}" data-go-screen="${t.screen}">${t.icon} ${escapeHtml(t.label)}</button>`).join('')}
    </div>
  `;
}

export function renderExpAdventurePage(hub) {
  const list = hub.app.state.cityHubCatalog?.exploreExtra?.adventures || [];
  return `
    ${expSubHeader(hub, '🚣 Rishikesh Rafting, Bungee & Zipline', 'ऋषिकेश राफ्टिंग, बंजी जंपिंग व जिपलाइन', 'Certified adventure sports across Shivpuri, Mohan Chatti & Mussoorie.')}
    ${list.map(a => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <div style="font-weight:800; font-size:13.5px;">⚡ ${escapeHtml(a.name)}</div>
            <div style="font-size:11px; color:var(--emerald); margin-top:2px;">📍 ${escapeHtml(a.location)}</div>
          </div>
          <strong style="color:var(--emerald); font-size:15px;">₹${a.price}</strong>
        </div>
        <div style="font-size:11.5px; margin:6px 0 3px;">🕒 ${escapeHtml(a.duration)}</div>
        <div style="font-size:11px; color:var(--text-muted); margin-bottom:8px;">✨ ${escapeHtml(a.highlights)}</div>
        <div class="inline-row">
          <button class="btn btn-emerald btn-sm" data-city-quick-order="adventure|${a.id}|upi" style="flex:1;">Book via UPI (₹${Math.round(a.price * 1.05)})</button>
          <button class="btn btn-outline btn-sm" data-city-quick-order="adventure|${a.id}|wallet">Wallet</button>
        </div>
      </div>
    `).join('')}
  `;
}

export function renderExpCampingPage(hub) {
  const camps = hub.app.state.cityHubCatalog?.exploreExtra?.camping || [];
  return `
    ${expSubHeader(hub, '⛺ Hill Camps & Boutique Glamping', 'धनोल्टी, चकराता व ऋषिकेश कैंपिंग', 'Verified mountain pine camps, wooden cabins & riverside dome stays.')}
    ${camps.map(c => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <div style="font-weight:800; font-size:13.5px;">🏕️ ${escapeHtml(c.name)}</div>
            <div style="font-size:11px; color:var(--sky); margin-top:2px;">📍 ${escapeHtml(c.location)}</div>
          </div>
          <div style="text-align:right;">
            <strong style="color:var(--emerald); font-size:15px;">₹${c.price}</strong>
            <div style="font-size:10px; color:var(--text-muted);">/person night</div>
          </div>
        </div>
        <div style="font-size:11.5px; color:var(--text-muted); margin:6px 0 8px;">🔥 ${escapeHtml(c.includes)}</div>
        <div class="inline-row">
          <button class="btn btn-emerald btn-sm" data-city-quick-order="camping|${c.id}|upi" style="flex:1;">Reserve Tent (₹${Math.round(c.price * 1.05)})</button>
          <button class="btn btn-outline btn-sm" data-hub-cab="${escapeHtml(c.nodeId)}">🚕 Ride to Hub</button>
        </div>
      </div>
    `).join('')}
  `;
}

export function renderExpPermitsPage(hub) {
  const treks = hub.app.state.cityHubCatalog?.exploreExtra?.treksAndPermits || [];
  return `
    ${expSubHeader(hub, '🥾 Treks, Forest Permits & Safari', 'ट्रेकिंग रूट्स, फॉरेस्ट परमिट व सफारी', 'Nag Tibba, George Everest, Chakrata Deoban & Rajaji National Park rules.')}
    ${treks.map(t => `
      <div class="card">
        <div style="font-weight:800; font-size:13.5px; margin-bottom:4px;">🏔️ ${escapeHtml(t.name)}</div>
        <div style="font-size:11.5px;">📍 <strong>Base Point:</strong> ${escapeHtml(t.base)}</div>
        <div style="font-size:11px; color:var(--sky); margin:3px 0;">⚡ ${escapeHtml(t.difficulty)}</div>
        <div style="font-size:11px; color:var(--amber);">🪪 <strong>Permit:</strong> ${escapeHtml(t.permitNote)}</div>
      </div>
    `).join('')}
    <button class="btn btn-primary btn-block" data-go-screen="travel">🚕 Book Full-Day Trekking Cab / Tempo →</button>
  `;
}

export function renderExpCharDhamPage(hub) {
  const plan = hub.app.state.cityHubCatalog?.exploreExtra?.charDhamPlan || [];
  return `
    ${expSubHeader(hub, '🛕 Char Dham Step-by-Step Yatra Plan', 'चार धाम यात्रा रूट व हेलीकॉप्टर प्लान', 'Complete 10-day circuit from Dehradun: Yamunotri → Gangotri → Kedarnath → Badrinath.')}
    <div class="card">
      <div class="card-title">🗺️ Day-by-Day Yatra Circuit</div>
      <div class="cp-timeline">
        ${plan.map(p => `
          <div class="cp-stop-row" style="align-items:flex-start; flex-direction:column; margin-bottom:6px;">
            <strong style="color:var(--sky); font-size:12.5px;">${escapeHtml(p.day)}</strong>
            <div style="font-size:11.5px; margin:2px 0;">${escapeHtml(p.route)}</div>
            <div style="font-size:10.5px; color:var(--amber);">💡 ${escapeHtml(p.tip)}</div>
          </div>
        `).join('')}
      </div>
    </div>
    <div class="inline-row">
      <a class="btn btn-outline btn-sm" href="https://registrationandtouristcare.uk.gov.in/" target="_blank" rel="noopener" style="flex:1;">Yatra E-Pass ↗</a>
      <button class="btn btn-emerald btn-sm" data-go-screen="travel" style="flex:1;">🚁 Check Helicopter Slots →</button>
    </div>
  `;
}

function calcEmiSummary(amount, annualRate, years, buyerType) {
  const P = Math.max(100000, Number(amount) || 4000000);
  const r = Math.max(1, Number(annualRate) || 8.5) / 12 / 100;
  const n = Math.max(12, (Number(years) || 20) * 12);
  const emi = Math.round((P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
  const stampPct = buyerType === 'female' ? 3.75 : buyerType === 'joint' ? 4.38 : 5.0;
  const stampDuty = Math.round((P * stampPct) / 100);
  const regFee = Math.round(P * 0.02);
  return { emi, stampPct, stampDuty, regFee, totalGovtFee: stampDuty + regFee };
}

export function renderPropEmiStampPage(hub) {
  const s = hub.propCalc;
  const res = calcEmiSummary(s.amount, s.rate, s.years, s.buyerType);
  return `
    ${propSubHeader(hub, '🧮 EMI & Uttarakhand Stamp Duty', 'ईएमआई और उत्तराखंड स्टाम्प ड्यूटी कैलकुलेटर', 'Calculate Home Loan EMI & 3.75% Women vs 5% Men Stamp Duty in Dehradun.')}
    <div class="card">
      <div class="inline-row" style="margin-bottom:7px;">
        <div style="flex:1;"><label class="loc-label">Property Value / Loan (₹)</label><input class="input" id="calcPropAmt" type="number" min="100000" step="50000" value="${s.amount}" /></div>
        <div style="width:95px;"><label class="loc-label">Rate (%)</label><input class="input" id="calcPropRate" type="number" step="0.1" value="${s.rate}" /></div>
      </div>
      <div class="inline-row" style="margin-bottom:7px;">
        <div style="flex:1;"><label class="loc-label">Tenure (Years)</label><input class="input" id="calcPropYears" type="number" min="1" max="30" value="${s.years}" /></div>
        <div style="flex:1;"><label class="loc-label">Registry Buyer Type</label>
          <select class="input" id="calcBuyerType">
            <option value="female" ${s.buyerType === 'female' ? 'selected' : ''}>Female (3.75% Stamp)</option>
            <option value="joint" ${s.buyerType === 'joint' ? 'selected' : ''}>Joint (4.38% Stamp)</option>
            <option value="male" ${s.buyerType === 'male' ? 'selected' : ''}>Male (5.0% Stamp)</option>
          </select>
        </div>
      </div>
    </div>
    <div class="card" id="emiOutputCard" style="border-color:rgba(16,185,129,0.4);">
      <div class="card-title">📊 Live Financial Breakdown</div>
      <div class="kv-row"><span>Monthly Home Loan EMI</span><strong style="color:var(--emerald); font-size:15px;">₹${res.emi.toLocaleString()}/mo</strong></div>
      <div class="kv-row muted"><span>UK Stamp Duty (${res.stampPct}%)</span><span>₹${res.stampDuty.toLocaleString()}</span></div>
      <div class="kv-row muted"><span>Court Registration Fee (2%)</span><span>₹${res.regFee.toLocaleString()}</span></div>
      <div class="kv-row total"><span>Total Govt. Registry Cost</span><span>₹${res.totalGovtFee.toLocaleString()}</span></div>
    </div>
  `;
}

export function renderPropCircleRatesPage(hub) {
  const rates = hub.app.state.cityHubCatalog?.propertyExtra?.circleRates || [];
  const rules = hub.app.state.cityHubCatalog?.propertyExtra?.stampDutyRules || {};
  return `
    ${propSubHeader(hub, '📊 Dehradun MDDA & Circle Rates', 'देहरादून कॉलोनी व सर्किल रेट गाइड', 'Colony-wise market prices, circle benchmarks & MDDA/Section-143 check.')}
    ${rates.map(r => `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:4px;">
          <strong style="font-size:13px;">📍 ${escapeHtml(r.colony)}</strong>
          <span class="cp-pref highlight">${escapeHtml(r.tag)}</span>
        </div>
        <div style="font-size:11.5px;"><strong>Market Rate:</strong> <span style="color:var(--emerald);">${escapeHtml(r.residentialRange)}</span></div>
        <div style="font-size:11px; color:var(--text-muted);">Circle Land Benchmark: ${escapeHtml(r.circleBenchmark)} • 2BHK Rent: ${escapeHtml(r.avgRent2Bhk)}</div>
      </div>
    `).join('')}
    <div class="card">
      <div class="card-title">⚖️ Mandatory Legal Checks Before Buying</div>
      ${(rules.mddaTips || []).map(tip => `<div style="font-size:11.5px; padding:3px 0;">✅ ${escapeHtml(tip)}</div>`).join('')}
    </div>
  `;
}

export function renderPropRentAgreementPage(hub) {
  const d = hub.rentDraft;
  return `
    ${propSubHeader(hub, '📜 11-Month Rent Agreement Generator', '11 महीने का रेंट एग्रीमेंट ड्राफ्ट', 'Generate a Dehradun residential/shop 11-month agreement & print/download.')}
    <div class="card">
      <div class="inline-row" style="margin-bottom:6px;">
        <input class="input" id="raLandlord" value="${escapeHtml(d.landlord)}" placeholder="Landlord Name" />
        <input class="input" id="raTenant" value="${escapeHtml(d.tenant)}" placeholder="Tenant Name" />
      </div>
      <div class="inline-row" style="margin-bottom:6px;">
        <input class="input" id="raRent" type="number" value="${d.rent}" placeholder="Monthly Rent ₹" />
        <input class="input" id="raDeposit" type="number" value="${d.deposit}" placeholder="Security Deposit ₹" />
      </div>
      <input class="input" id="raAddress" value="${escapeHtml(d.address)}" placeholder="Dehradun Property Address" />
    </div>
    <div class="card" id="raPreviewCard" style="border-color:rgba(56,189,248,0.4);">
      <div class="card-title">📄 Live Agreement Preview (11 Months)</div>
      <div style="font-size:11.5px; line-height:1.5; color:var(--text-muted);">
        This Rent Agreement is made at <strong>Dehradun, Uttarakhand</strong> between Landlord <strong>${escapeHtml(d.landlord)}</strong> and Tenant <strong>${escapeHtml(d.tenant)}</strong> for premises at <strong>${escapeHtml(d.address)}</strong> at monthly rent <strong>₹${Number(d.rent || 0).toLocaleString()}</strong> (Security Deposit: <strong>₹${Number(d.deposit || 0).toLocaleString()}</strong>) for 11 months with 1-month notice &amp; Uttarakhand Police Tenant Verification compliance.
      </div>
      <div class="inline-row" style="margin-top:9px;">
        <button class="btn btn-outline btn-sm" id="btnPrintCurrentPage" style="flex:1;">🖨️ Print / PDF</button>
        <button class="btn btn-emerald btn-sm" id="btnDownloadRentDraft" style="flex:1;">⬇️ Download Draft</button>
      </div>
    </div>
  `;
}

export function renderPropYieldEstimatorPage(hub) {
  const y = hub.yieldCalc;
  const price = Math.max(100000, Number(y.price) || 4500000);
  const monthlyRent = Math.max(1000, Number(y.monthlyRent) || 22000);
  const annualNet = Math.max(0, monthlyRent * 12 - Number(y.annualMaint || 18000));
  const yieldPct = ((annualNet / price) * 100).toFixed(2);
  const paybackYrs = annualNet > 0 ? (price / annualNet).toFixed(1) : '—';

  return `
    ${propSubHeader(hub, '📈 Commercial & Rental Yield Estimator', 'प्रॉपर्टी रेंटल यील्ड व आरओआई कैलकुलेटर', 'Compare net rental return % across Rajpur Rd shops, IT Park flats & PG hostels.')}
    <div class="card">
      <div class="inline-row" style="margin-bottom:6px;">
        <div style="flex:1;"><label class="loc-label">Purchase Price (₹)</label><input class="input" id="yldPrice" type="number" step="100000" value="${price}" /></div>
        <div style="flex:1;"><label class="loc-label">Expected Monthly Rent (₹)</label><input class="input" id="yldRent" type="number" step="500" value="${monthlyRent}" /></div>
      </div>
      <div><label class="loc-label">Annual Maintenance / Tax (₹)</label><input class="input" id="yldMaint" type="number" step="1000" value="${y.annualMaint}" /></div>
    </div>
    <div class="card" id="yieldOutputCard" style="border-color:rgba(229,184,105,0.45);">
      <div class="card-title">💰 Dehradun ROI Analysis</div>
      <div class="kv-row"><span>Annual Net Rental Income</span><strong style="color:var(--emerald);">₹${annualNet.toLocaleString()}/yr</strong></div>
      <div class="kv-row"><span>Net Rental Yield %</span><strong style="color:var(--amber); font-size:15px;">${yieldPct}% p.a.</strong></div>
      <div class="kv-row total"><span>Estimated Payback Period</span><span>${paybackYrs} Years</span></div>
      <div style="font-size:10.5px; color:var(--text-muted); margin-top:6px;">💡 Dehradun Benchmarks: Residential Flats ~3.2%–4.5% | Student PGs ~6.5%–9% | Rajpur/ISBT Shops ~5.5%–7.5%</div>
    </div>
  `;
}

export function bindExplorePropertyEvents(hub) {
  const reCalcEmi = () => {
    const amtEl = hub.container.querySelector('#calcPropAmt');
    if (!amtEl) return;
    hub.propCalc.amount = Number(amtEl.value) || 4000000;
    hub.propCalc.rate = Number(hub.container.querySelector('#calcPropRate')?.value) || 8.5;
    hub.propCalc.years = Number(hub.container.querySelector('#calcPropYears')?.value) || 20;
    hub.propCalc.buyerType = hub.container.querySelector('#calcBuyerType')?.value || 'female';
    const res = calcEmiSummary(hub.propCalc.amount, hub.propCalc.rate, hub.propCalc.years, hub.propCalc.buyerType);
    const out = hub.container.querySelector('#emiOutputCard');
    if (out) {
      out.innerHTML = `
        <div class="card-title">📊 Live Financial Breakdown</div>
        <div class="kv-row"><span>Monthly Home Loan EMI</span><strong style="color:var(--emerald); font-size:15px;">₹${res.emi.toLocaleString()}/mo</strong></div>
        <div class="kv-row muted"><span>UK Stamp Duty (${res.stampPct}%)</span><span>₹${res.stampDuty.toLocaleString()}</span></div>
        <div class="kv-row muted"><span>Court Registration Fee (2%)</span><span>₹${res.regFee.toLocaleString()}</span></div>
        <div class="kv-row total"><span>Total Govt. Registry Cost</span><span>₹${res.totalGovtFee.toLocaleString()}</span></div>
      `;
    }
  };
  ['#calcPropAmt', '#calcPropRate', '#calcPropYears', '#calcBuyerType'].forEach(sel => {
    hub.container.querySelector(sel)?.addEventListener('input', reCalcEmi);
    hub.container.querySelector(sel)?.addEventListener('change', reCalcEmi);
  });

  const reSyncAgreement = () => {
    const lEl = hub.container.querySelector('#raLandlord');
    if (!lEl) return;
    hub.rentDraft.landlord = lEl.value;
    hub.rentDraft.tenant = hub.container.querySelector('#raTenant')?.value || '';
    hub.rentDraft.rent = Number(hub.container.querySelector('#raRent')?.value || 0);
    hub.rentDraft.deposit = Number(hub.container.querySelector('#raDeposit')?.value || 0);
    hub.rentDraft.address = hub.container.querySelector('#raAddress')?.value || '';
    const d = hub.rentDraft;
    const prev = hub.container.querySelector('#raPreviewCard div:nth-child(2)');
    if (prev) {
      prev.innerHTML = `This Rent Agreement is made at <strong>Dehradun, Uttarakhand</strong> between Landlord <strong>${escapeHtml(d.landlord)}</strong> and Tenant <strong>${escapeHtml(d.tenant)}</strong> for premises at <strong>${escapeHtml(d.address)}</strong> at monthly rent <strong>₹${Number(d.rent || 0).toLocaleString()}</strong> (Security Deposit: <strong>₹${Number(d.deposit || 0).toLocaleString()}</strong>) for 11 months with 1-month notice &amp; Uttarakhand Police Tenant Verification compliance.`;
    }
  };
  ['#raLandlord', '#raTenant', '#raRent', '#raDeposit', '#raAddress'].forEach(sel => {
    hub.container.querySelector(sel)?.addEventListener('input', reSyncAgreement);
  });

  hub.container.querySelector('#btnDownloadRentDraft')?.addEventListener('click', () => {
    const d = hub.rentDraft;
    downloadReceiptHtml('Dehradun 11-Month Rent Agreement Draft', [
      ['Jurisdiction', 'Dehradun, Uttarakhand'],
      ['Landlord', d.landlord],
      ['Tenant', d.tenant],
      ['Premises', d.address],
      ['Monthly Rent', `₹${Number(d.rent || 0).toLocaleString()}`],
      ['Security Deposit', `₹${Number(d.deposit || 0).toLocaleString()}`],
      ['Term & Notice', '11 Months • 1 Month Notice • UK Police Verification Required', 'tot']
    ], 'RENT_AGREEMENT_DDN');
  });

  const reCalcYield = () => {
    const pEl = hub.container.querySelector('#yldPrice');
    if (!pEl) return;
    hub.yieldCalc.price = Number(pEl.value) || 4500000;
    hub.yieldCalc.monthlyRent = Number(hub.container.querySelector('#yldRent')?.value) || 22000;
    hub.yieldCalc.annualMaint = Number(hub.container.querySelector('#yldMaint')?.value) || 0;
    const price = Math.max(100000, hub.yieldCalc.price);
    const annualNet = Math.max(0, hub.yieldCalc.monthlyRent * 12 - hub.yieldCalc.annualMaint);
    const yieldPct = ((annualNet / price) * 100).toFixed(2);
    const paybackYrs = annualNet > 0 ? (price / annualNet).toFixed(1) : '—';
    const out = hub.container.querySelector('#yieldOutputCard');
    if (out) {
      out.innerHTML = `
        <div class="card-title">💰 Dehradun ROI Analysis</div>
        <div class="kv-row"><span>Annual Net Rental Income</span><strong style="color:var(--emerald);">₹${annualNet.toLocaleString()}/yr</strong></div>
        <div class="kv-row"><span>Net Rental Yield %</span><strong style="color:var(--amber); font-size:15px;">${yieldPct}% p.a.</strong></div>
        <div class="kv-row total"><span>Estimated Payback Period</span><span>${paybackYrs} Years</span></div>
        <div style="font-size:10.5px; color:var(--text-muted); margin-top:6px;">💡 Dehradun Benchmarks: Residential Flats ~3.2%–4.5% | Student PGs ~6.5%–9% | Rajpur/ISBT Shops ~5.5%–7.5%</div>
      `;
    }
  };
  ['#yldPrice', '#yldRent', '#yldMaint'].forEach(sel => {
    hub.container.querySelector(sel)?.addEventListener('input', reCalcYield);
  });
}
