import { escapeHtml } from '../../core/utils.js?v=4';

export class ExploreController {
  constructor(app) {
    this.app = app;
    this.container = document.getElementById('exploreView');
    this.activeCategory = 'all';
    this.searchQuery = '';
    this.selectedPlaceId = null;
    this.subPage = 'places';
  }

  getFilteredPlaces() {
    const places = this.app.state.places || [];
    const q = this.searchQuery.trim().toLowerCase();
    return places.filter(p => {
      if (this.activeCategory !== 'all' && p.category !== this.activeCategory) return false;
      if (q) {
        const hay = [p.name, p.area, p.description, p.timings, p.howToReach, ...(p.highlights || []), ...((p.transportOptions || []).map(t => `${t.mode} ${t.detail}`))].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  syncMapOverlay() {
    if (this.app.mode !== 'explore') return;
    const places = this.app.state.places || [];
    const place = places.find(p => p.id === this.selectedPlaceId);
    const nodes = this.app.state.map?.nodes || {};
    const station = nodes.n_station;
    if (place && nodes[place.nodeId]) {
      const target = nodes[place.nodeId];
      this.app.mapRenderer.setRouteOverlay({
        pickup: station ? { nodeId: station.id, x: station.x, y: station.y, name: station.name, area: station.area } : null,
        stop: null, dropoff: { nodeId: target.id, x: target.x, y: target.y, name: place.name, area: place.area },
        routePoints: station ? [{ x: station.x, y: station.y }, { x: target.x, y: target.y }] : [],
        approachPoints: [], highlightDriverId: null
      });
    } else {
      this.app.mapRenderer.setRouteOverlay({
        pickup: station ? { nodeId: station.id, x: station.x, y: station.y, name: station.name, area: station.area } : null,
        stop: null, dropoff: null, routePoints: [], approachPoints: [], highlightDriverId: null
      });
    }
  }

  render() {
    if (!this.container) return;
    const categories = this.app.state.placeCategories || [];
    const places = this.getFilteredPlaces();
    const categoryCounts = {};
    for (const p of (this.app.state.places || [])) categoryCounts[p.category] = (categoryCounts[p.category] || 0) + 1;

    const navStrip = `
      <div class="mood-strip" style="margin-bottom:10px;">
        <button class="mood-pill ${this.subPage === 'places' ? 'active' : ''}" data-exp-sub="places">📍 Places</button>
        <button class="mood-pill ${this.subPage === 'visitor_page' ? 'active' : ''}" data-exp-sub="visitor_page">🧭 Visitor Guide</button>
        <button class="mood-pill ${this.subPage === 'road_weather' ? 'active' : ''}" data-exp-sub="road_weather">🌦️ Road Weather</button>
        <button class="mood-pill ${this.subPage === 'events_calendar' ? 'active' : ''}" data-exp-sub="events_calendar">🎪 Mela &amp; Events</button>
      </div>
    `;

    if (this.subPage === 'place_page' && this.selectedPlaceId) {
      const p = (this.app.state.places || []).find(x => x.id === this.selectedPlaceId);
      if (p) {
        this.container.innerHTML = `
          <button class="btn btn-outline btn-sm" id="btnExpBackPlaces" style="margin-bottom:8px;">← Back to Places</button>
          ${p.imageUrl ? `<img class="place-hero-img" src="${escapeHtml(p.imageUrl)}" alt="${escapeHtml(p.name)}" />` : ''}
          <div class="card">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
              <div>
                <div style="font-weight:800; font-size:16px;">${escapeHtml(p.name)}</div>
                <div style="font-size:12px; color:var(--sky); margin-top:2px;">${escapeHtml(p.area)} • ${p.distanceFromDdnKm} km from Dehradun</div>
              </div>
              <span class="status-pill completed">${escapeHtml(p.travelTimeLabel)}</span>
            </div>
            <p style="font-size:12.5px; color:var(--text-muted); margin-top:8px; line-height:1.45;">${escapeHtml(p.description)}</p>
          </div>
          <div class="card">
            <div class="card-title"><span>🕒 Timings, Entry &amp; Highlights</span></div>
            <div style="font-size:12.5px; display:flex; flex-direction:column; gap:5px;">
              <div><strong>Timings:</strong> ${escapeHtml(p.timings)}</div>
              ${p.entryFee ? `<div><strong>Entry / Pass:</strong> ${escapeHtml(p.entryFee)}</div>` : ''}
              ${p.bestTime ? `<div><strong>Best Time:</strong> ${escapeHtml(p.bestTime)}</div>` : ''}
              <div class="cp-pref-pills" style="margin-top:4px;">${(p.highlights || []).map(h => `<span class="cp-pref highlight">${escapeHtml(h)}</span>`).join('')}</div>
            </div>
          </div>
          <div class="card">
            <div class="card-title"><span>🚌 How to Reach (जाने का साधन)</span></div>
            ${p.howToReach ? `<p style="font-size:12.5px; color:var(--text-muted); margin-bottom:8px;">${escapeHtml(p.howToReach)}</p>` : ''}
            ${(p.transportOptions || []).map(t => `<div style="display:flex; justify-content:space-between; align-items:flex-start; padding:7px 0; border-bottom:1px solid var(--border); font-size:12.5px;"><div><strong>${escapeHtml(t.mode)}</strong><div style="font-size:11.5px; color:var(--text-muted);">${escapeHtml(t.detail)}</div></div><strong style="color:var(--emerald); white-space:nowrap; margin-left:8px;">${escapeHtml(t.approxFare)}</strong></div>`).join('')}
          </div>
          ${p.visitorTip ? `<div class="card" style="background:var(--amber-soft); border-color:rgba(245,158,11,0.4);"><div style="font-size:12.5px;"><strong>💡 First-Timer Tip:</strong> ${escapeHtml(p.visitorTip)}</div></div>` : ''}
          <div class="inline-row">
            <button class="btn btn-primary" id="btnExpPlaceCab" style="flex:1;">🚕 Book Cab Now</button>
            <button class="btn btn-outline" id="btnExpPlaceCp" style="flex:1;">🚘 Find Carpool</button>
          </div>
        `;
        this.bindEvents();
        return;
      }
    }

    if (this.subPage === 'visitor_page') {
      const ess = this.app.state.visitorEssentials || {};
      this.container.innerHTML = `
        <div class="section-heading">🧭 ${escapeHtml(ess.title || 'Dehradun First-Timer Guide')}</div>
        <div class="section-sub">${escapeHtml(ess.subtitle || 'Station, ISBT, Airport & Local Transport Fares')}</div>
        ${navStrip}
        <div class="card">
          <div class="card-title"><span>🚆 Arrival Hubs in Dehradun</span></div>
          ${(ess.arrivalHubs || []).map(h => `<div style="padding:7px 0; border-bottom:1px solid var(--border); font-size:12px;"><div style="font-weight:800;">${h.icon} ${escapeHtml(h.name)}</div><div style="color:var(--text-muted); margin-top:2px; line-height:1.4;">${escapeHtml(h.tips)}</div></div>`).join('')}
        </div>
        <div class="card">
          <div class="card-title"><span>🚌 Local Transport &amp; Approx Fares</span></div>
          ${(ess.transportGuide || []).map(t => `<div style="padding:7px 0; border-bottom:1px solid var(--border); font-size:12px;"><div style="display:flex; justify-content:space-between;"><strong>${escapeHtml(t.mode)}</strong><strong style="color:var(--emerald);">${escapeHtml(t.fare)}</strong></div><div style="color:var(--text-muted); font-size:11.5px; margin-top:2px;">${escapeHtml(t.notes)}</div></div>`).join('')}
        </div>
        <div class="card">
          <div class="card-title"><span>📞 Essential Helplines</span></div>
          <div class="quick-chips" style="margin-top:0;">${(ess.helplines || []).map(hl => `<span class="chip-btn" style="cursor:default;"><strong>${escapeHtml(hl.number)}</strong> — ${escapeHtml(hl.label)}</span>`).join('')}</div>
        </div>
      `;
      this.bindEvents();
      return;
    }

    if (this.subPage === 'road_weather') {
      const list = this.app.state.cityHubCatalog?.roadWeatherAlerts || [];
      this.container.innerHTML = `
        <div class="section-heading">🌦️ Hill Road &amp; Weather Status</div>
        <div class="section-sub">Mussoorie, Rishikesh, Chakrata &amp; Char Dham live visibility &amp; road advisories.</div>
        ${navStrip}
        ${list.map(w => `
          <div class="card">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
              <strong style="font-size:13px;">🛣️ ${escapeHtml(w.corridor)}</strong>
              <span class="status-pill ${w.status === 'CLEAR' ? 'completed' : 'searching'}">${escapeHtml(w.status)}</span>
            </div>
            <div style="font-size:11.5px; color:var(--sky); margin:5px 0 3px;">${escapeHtml(w.weather)} • ${escapeHtml(w.delayMin)}</div>
            <div style="font-size:11.5px; color:var(--text-muted);">⚠️ ${escapeHtml(w.advisory)}</div>
          </div>
        `).join('')}
      `;
      this.bindEvents();
      return;
    }

    if (this.subPage === 'events_calendar') {
      const events = this.app.state.cityHubCatalog?.eventsCalendar || [];
      this.container.innerHTML = `
        <div class="section-heading">🎪 Dehradun Mela &amp; Events</div>
        <div class="section-sub">Jhanda Mela, IMA Passing Out Parade traffic diversions, Virasat &amp; Winterline Carnival.</div>
        ${navStrip}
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
      this.bindEvents();
      return;
    }

    this.container.innerHTML = `
      <div class="section-heading">🏔️ Dehradun First-Timer Guide</div>
      <div class="section-sub">Colleges, hospitals, temples, hill stations, timings &amp; transport options — everything across Dehradun &amp; Uttarakhand.</div>
      ${navStrip}

      <div class="card" style="background: linear-gradient(135deg, rgba(16,185,129,0.16), rgba(56,189,248,0.10)); border-color: rgba(16,185,129,0.4); padding: 12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <div>
            <div style="font-weight:800; font-size:13.5px;">🧭 First Time in Dehradun?</div>
            <div style="font-size:11.5px; color:var(--text-muted); margin-top:2px;">Station/ISBT/Airport tips, Vikram &amp; Bus fares, helplines (112 / 108 / 1364)</div>
          </div>
          <button class="btn btn-emerald btn-sm" id="btnOpenVisitorGuide">Open Guide</button>
        </div>
      </div>

      <div style="margin-bottom:10px;">
        <input class="input" id="expSearchInput" placeholder="Search colleges, hospitals, temples, timings, bus/vikram..." value="${escapeHtml(this.searchQuery)}" />
      </div>

      <div class="tag-cloud" style="margin-top:0; margin-bottom:12px;">
        ${categories.map(cat => {
          const count = cat.id === 'all' ? (this.app.state.places || []).length : (categoryCounts[cat.id] || 0);
          return `<button class="tag-chip ${this.activeCategory === cat.id ? 'selected' : ''}" data-exp-cat="${cat.id}">${cat.icon} ${cat.label} (${count})</button>`;
        }).join('')}
      </div>

      ${places.length === 0 ? `<div class="card" style="text-align:center; padding:24px 14px; color:var(--text-muted);">No matching Dehradun places found.</div>` : places.map(p => this.renderPlaceCard(p)).join('')}
    `;
    this.bindEvents();
  }

  renderPlaceCard(p) {
    const catMeta = (this.app.state.placeCategories || []).find(c => c.id === p.category);
    const isSel = this.selectedPlaceId === p.id;
    const transportPills = (p.transportOptions || []).slice(0, 3).map(t => `
      <div style="display:flex; justify-content:space-between; font-size:11.5px; padding:3px 0; border-bottom:1px dashed var(--border);">
        <span><strong>${escapeHtml(t.mode)}</strong> <span style="color:var(--text-muted)">— ${escapeHtml(t.detail)}</span></span>
        <strong style="color:var(--emerald); white-space:nowrap; margin-left:6px;">${escapeHtml(t.approxFare)}</strong>
      </div>
    `).join('');

    return `
      <div class="card ${isSel ? 'selected' : ''}" style="${isSel ? 'border-color: var(--emerald);' : ''}">
        ${p.imageUrl ? `<img class="place-hero-img" src="${escapeHtml(p.imageUrl)}" alt="${escapeHtml(p.name)}" loading="lazy" style="height:110px;" />` : ''}
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <div style="font-size:14.5px; font-weight:800;">${catMeta?.icon || '📍'} ${escapeHtml(p.name)}</div>
            <div style="font-size:11.5px; color:var(--text-muted); margin-top:2px;">${escapeHtml(p.area)} • <span style="color:var(--sky); font-weight:700;">${escapeHtml(p.badge)}</span></div>
          </div>
          <div style="text-align:right; flex-shrink:0;">
            <span class="veh-badge" style="background:var(--accent-soft); color:var(--accent);">${p.distanceFromDdnKm} km</span>
            <div style="font-size:10.5px; color:var(--text-dim); margin-top:2px;">${escapeHtml(p.travelTimeLabel)}</div>
          </div>
        </div>
        <p style="font-size:12.5px; color:var(--text-muted); line-height:1.45; margin:7px 0;">${escapeHtml(p.description)}</p>
        <div style="background:var(--surface); border:1px solid var(--border); border-radius:10px; padding:8px 10px; margin-bottom:8px; font-size:11.5px;">
          <div><strong>🕒 Timings:</strong> <span style="color:var(--sky);">${escapeHtml(p.timings)}</span></div>
          ${p.entryFee ? `<div style="margin-top:3px;"><strong>🎟️ Entry / Pass:</strong> <span style="color:var(--text-muted);">${escapeHtml(p.entryFee)}</span></div>` : ''}
          ${p.bestTime ? `<div style="margin-top:3px;"><strong>✨ Best Time:</strong> <span style="color:var(--text-muted);">${escapeHtml(p.bestTime)}</span></div>` : ''}
        </div>
        ${transportPills ? `
          <div style="background:var(--surface); border:1px solid var(--border); border-radius:10px; padding:8px 10px; margin-bottom:9px;">
            <div style="font-size:11px; font-weight:800; color:var(--text-muted); text-transform:uppercase; margin-bottom:4px;">🚌 How to Reach (जाने का साधन)</div>
            ${transportPills}
          </div>
        ` : ''}
        <div class="inline-row">
          <button class="btn btn-primary btn-sm" data-exp-cab="${p.id}" style="flex:1.1;">🚕 Book Cab</button>
          <button class="btn btn-outline btn-sm" data-exp-detail="${p.id}" style="flex:1;">📋 Full Info</button>
          <button class="btn btn-outline btn-sm" data-exp-cp="${p.id}" title="Find Carpool">🚘</button>
          <button class="btn btn-outline btn-sm" data-exp-map="${p.id}" title="Show on Map">📍</button>
        </div>
      </div>
    `;
  }

  openVisitorEssentialsModal() {
    const ess = this.app.state.visitorEssentials;
    if (!ess) return;
    this.app.openModal(`🧭 ${ess.title}`, `
      <p style="font-size:12.5px; color:var(--text-muted); margin-bottom:12px;">${escapeHtml(ess.subtitle)}</p>
      <div class="card">
        <div class="card-title"><span>🚆 Arrival Hubs in Dehradun</span></div>
        ${(ess.arrivalHubs || []).map(h => `<div style="padding:7px 0; border-bottom:1px solid var(--border); font-size:12.5px;"><div style="font-weight:800;">${h.icon} ${escapeHtml(h.name)}</div><div style="color:var(--text-muted); margin-top:2px; line-height:1.4;">${escapeHtml(h.tips)}</div></div>`).join('')}
      </div>
      <div class="card">
        <div class="card-title"><span>🚌 Local Transport &amp; Approx Fares</span></div>
        ${(ess.transportGuide || []).map(t => `<div style="padding:7px 0; border-bottom:1px solid var(--border); font-size:12.5px;"><div style="display:flex; justify-content:space-between;"><strong>${escapeHtml(t.mode)}</strong><strong style="color:var(--emerald);">${escapeHtml(t.fare)}</strong></div><div style="color:var(--text-muted); font-size:12px; margin-top:2px;">${escapeHtml(t.notes)}</div></div>`).join('')}
      </div>
      <div class="card">
        <div class="card-title"><span>📞 Essential Helplines</span></div>
        <div class="quick-chips" style="margin-top:0;">${(ess.helplines || []).map(hl => `<span class="chip-btn" style="cursor:default;"><strong>${escapeHtml(hl.number)}</strong> — ${escapeHtml(hl.label)}</span>`).join('')}</div>
      </div>
      <div class="card" style="margin-bottom:12px;">
        <div class="card-title"><span>💡 Pro Tips for First-Timers</span></div>
        <ul style="padding-left:18px; font-size:12.5px; color:var(--text-muted); line-height:1.5;">${(ess.localTips || []).map(tip => `<li style="margin-bottom:4px;">${escapeHtml(tip)}</li>`).join('')}</ul>
      </div>
      <button class="btn btn-primary btn-block" id="btnCloseEssGuide">Got It — Explore Dehradun</button>
    `);
    document.getElementById('btnCloseEssGuide')?.addEventListener('click', () => this.app.closeModal());
  }

  openPlaceDetailModal(placeId) {
    const p = (this.app.state.places || []).find(x => x.id === placeId);
    if (!p) return;
    this.app.openModal(`📍 ${p.name}`, `
      ${p.imageUrl ? `<img class="place-hero-img" src="${escapeHtml(p.imageUrl)}" alt="${escapeHtml(p.name)}" />` : ''}
      <div class="card" style="padding:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <div>
            <div style="font-weight:800; font-size:15px;">${escapeHtml(p.area)}</div>
            <div style="font-size:12px; color:var(--sky); margin-top:2px;">${escapeHtml(p.badge)} • ${p.distanceFromDdnKm} km from Dehradun Junction</div>
          </div>
          <span class="status-pill completed">${escapeHtml(p.travelTimeLabel)}</span>
        </div>
        <p style="font-size:13px; color:var(--text-muted); margin-top:8px; line-height:1.45;">${escapeHtml(p.description)}</p>
      </div>
      <div class="card">
        <div class="card-title"><span>🕒 Timings, Entry &amp; Highlights</span></div>
        <div style="font-size:12.5px; display:flex; flex-direction:column; gap:5px;">
          <div><strong>Timings:</strong> ${escapeHtml(p.timings)}</div>
          ${p.entryFee ? `<div><strong>Entry / Pass:</strong> ${escapeHtml(p.entryFee)}</div>` : ''}
          ${p.bestTime ? `<div><strong>Best Time:</strong> ${escapeHtml(p.bestTime)}</div>` : ''}
          <div class="cp-pref-pills" style="margin-top:4px;">${(p.highlights || []).map(h => `<span class="cp-pref highlight">${escapeHtml(h)}</span>`).join('')}</div>
        </div>
      </div>
      <div class="card">
        <div class="card-title"><span>🚌 How to Reach (जाने का साधन)</span></div>
        ${p.howToReach ? `<p style="font-size:12.5px; color:var(--text-muted); margin-bottom:8px;">${escapeHtml(p.howToReach)}</p>` : ''}
        ${(p.transportOptions || []).map(t => `<div style="display:flex; justify-content:space-between; align-items:flex-start; padding:7px 0; border-bottom:1px solid var(--border); font-size:12.5px;"><div><strong>${escapeHtml(t.mode)}</strong><div style="font-size:11.5px; color:var(--text-muted);">${escapeHtml(t.detail)}</div></div><strong style="color:var(--emerald); white-space:nowrap; margin-left:8px;">${escapeHtml(t.approxFare)}</strong></div>`).join('')}
      </div>
      ${p.visitorTip ? `<div class="card" style="background:var(--amber-soft); border-color:rgba(245,158,11,0.4);"><div style="font-size:12.5px;"><strong>💡 First-Timer Tip:</strong> ${escapeHtml(p.visitorTip)}</div></div>` : ''}
      <div class="inline-row">
        <button class="btn btn-primary" id="btnModalBookCab" style="flex:1;">🚕 Book Cab Now</button>
        <button class="btn btn-outline" id="btnModalFindCp" style="flex:1;">🚘 Find Carpool</button>
      </div>
    `);
    document.getElementById('btnModalBookCab')?.addEventListener('click', () => { this.app.closeModal(); this.bookCabToPlace(p); });
    document.getElementById('btnModalFindCp')?.addEventListener('click', () => { this.app.closeModal(); this.findCarpoolToPlace(p); });
  }

  bookCabToPlace(p) {
    const nodes = this.app.state.map?.nodes || {};
    if (!p || !nodes[p.nodeId]) return;
    const n = nodes[p.nodeId];
    this.app.riderCtrl.dropoff = { nodeId: n.id, x: n.x, y: n.y, name: p.name, area: p.area };
    this.app.setMode('rider'); this.app.riderCtrl.refreshEstimate();
    this.app.toast(`🚕 Dropoff set to ${p.name}! Choose your cab below.`);
  }

  findCarpoolToPlace(p) {
    const keyword = p.name.split('(')[0].split('&')[0].trim().split(' ')[0];
    this.app.carpoolCtrl.subTab = 'search'; this.app.carpoolCtrl.searchFrom = ''; this.app.carpoolCtrl.searchTo = keyword;
    this.app.setMode('carpool'); this.app.toast(`🚘 Showing BlaBla Carpools toward ${p.name}`);
  }

  bindEvents() {
    this.container.querySelectorAll('[data-exp-sub]').forEach(btn => btn.addEventListener('click', () => { this.subPage = btn.dataset.expSub; this.render(); }));
    this.container.querySelector('#btnOpenVisitorGuide')?.addEventListener('click', () => { this.subPage = 'visitor_page'; this.render(); });
    this.container.querySelector('#btnExpBackPlaces')?.addEventListener('click', () => { this.subPage = 'places'; this.render(); });
    this.container.querySelector('#btnExpPlaceCab')?.addEventListener('click', () => {
      const p = (this.app.state.places || []).find(x => x.id === this.selectedPlaceId);
      if (p) this.bookCabToPlace(p);
    });
    this.container.querySelector('#btnExpPlaceCp')?.addEventListener('click', () => {
      const p = (this.app.state.places || []).find(x => x.id === this.selectedPlaceId);
      if (p) this.findCarpoolToPlace(p);
    });
    this.container.querySelector('#expSearchInput')?.addEventListener('input', (e) => {
      this.searchQuery = e.target.value;
      clearTimeout(this._t);
      this._t = setTimeout(() => {
        this.render();
        const inp = this.container.querySelector('#expSearchInput');
        if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
      }, 140);
    });
    this.container.querySelectorAll('[data-exp-cat]').forEach(btn => btn.addEventListener('click', () => { this.activeCategory = btn.dataset.expCat; this.render(); }));
    this.container.querySelectorAll('[data-exp-detail]').forEach(btn => btn.addEventListener('click', () => {
      this.selectedPlaceId = btn.dataset.expDetail;
      this.subPage = 'place_page';
      this.syncMapOverlay();
      this.render();
    }));
    this.container.querySelectorAll('[data-exp-map]').forEach(btn => btn.addEventListener('click', () => {
      this.selectedPlaceId = btn.dataset.expMap;
      const p = (this.app.state.places || []).find(x => x.id === this.selectedPlaceId);
      this.syncMapOverlay(); this.render();
      if (p) this.app.toast(`📍 Highlighted ${p.name} (${p.distanceFromDdnKm} km from Dehradun Junction)`);
    }));
    this.container.querySelectorAll('[data-exp-cab]').forEach(btn => btn.addEventListener('click', () => {
      const p = (this.app.state.places || []).find(x => x.id === btn.dataset.expCab);
      if (p) this.bookCabToPlace(p);
    }));
    this.container.querySelectorAll('[data-exp-cp]').forEach(btn => btn.addEventListener('click', () => {
      const p = (this.app.state.places || []).find(x => x.id === btn.dataset.expCp);
      if (p) this.findCarpoolToPlace(p);
    }));
  }
}
