const CATEGORY_ICONS = {
  airport: '✈️', train: '🚆', metro: '🚇', office: '🏢', mall: '🛍️', health: '🏥',
  edu: '🎓', park: '🌳', shop: '🏪', sport: '🏟️', tourism: '🏰', home: '🏘️', hub: '⭐', civic: '🏛️', transit: '🛣️'
};

const VEHICLE_COLORS = { bike: '#38bdf8', auto: '#facc15', mini: '#c8f526', sedan: '#a78bfa', suv: '#fb923c', ev: '#34d399' };

export class CityMapRenderer {
  constructor(canvas, onMapClick) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onMapClick = onMapClick;
    this.mapData = null;
    this.driversTarget = new Map();
    this.driversRender = new Map();
    this.surgeZones = [];
    this.showLabels = true;
    this.streetGridMode = true;
    this.osmTilesEnabled = false;
    this.osmCache = new Map();
    this.pickMode = null;
    this.pickup = null; this.stop = null; this.dropoff = null;
    this.routePoints = []; this.approachPoints = []; this.highlightDriverId = null;
    this.zoom = 1; this.offsetX = 0; this.offsetY = 0; this.initializedCamera = false;
    this.isDragging = false; this.dragMoved = false; this.lastMouse = { x: 0, y: 0 };
    this.hoverNode = null; this.dashOffset = 0;
    this.bindEvents(); this.resize();
    window.addEventListener('resize', () => this.resize());
    this.startLoop();
  }

  setMapData(mapData) { this.mapData = mapData; this.recenter(); }

  setDrivers(drivers) {
    const activeIds = new Set();
    for (const d of drivers) {
      activeIds.add(d.id);
      this.driversTarget.set(d.id, d);
      if (!this.driversRender.has(d.id)) this.driversRender.set(d.id, { ...d });
      else {
        const cur = this.driversRender.get(d.id);
        cur.online = d.online; cur.status = d.status; cur.vehicleType = d.vehicleType;
        cur.name = d.name; cur.isBot = d.isBot; cur.currentRideId = d.currentRideId;
      }
    }
    for (const id of this.driversRender.keys()) {
      if (!activeIds.has(id)) { this.driversRender.delete(id); this.driversTarget.delete(id); }
    }
  }

  setSurgeZones(zones) { this.surgeZones = zones || []; }

  setRouteOverlay({ pickup, stop, dropoff, routePoints, approachPoints, highlightDriverId }) {
    this.pickup = pickup || null; this.stop = stop || null; this.dropoff = dropoff || null;
    this.routePoints = routePoints || []; this.approachPoints = approachPoints || [];
    this.highlightDriverId = highlightDriverId || null;
  }

  setPickMode(mode) { this.pickMode = mode; this.canvas.classList.toggle('picking', Boolean(mode)); }
  toggleLabels() { this.showLabels = !this.showLabels; return this.showLabels; }
  toggleStreetGrid() { this.streetGridMode = !this.streetGridMode; return this.streetGridMode; }
  toggleOsmTiles() { this.osmTilesEnabled = !this.osmTilesEnabled; return this.osmTilesEnabled; }

  getOsmTile(z, x, y) {
    const key = `${z}/${x}/${y}`;
    if (this.osmCache.has(key)) return this.osmCache.get(key);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const entry = { img, loaded: false, failed: false };
    img.onload = () => { entry.loaded = true; };
    img.onerror = () => { entry.failed = true; };
    img.src = `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;
    this.osmCache.set(key, entry);
    return entry;
  }

  snapLatLngToNearestNode(lat, lng) {
    const nodes = Object.values(this.mapData?.nodes || {});
    if (!nodes.length) return null;
    // Map Dehradun bounding box (lat ~30.22..30.46, lng ~77.94..78.18) onto canvas (0..1000, 0..700)
    const tx = Math.max(0, Math.min(1000, ((lng - 77.94) / 0.24) * 1000));
    const ty = Math.max(0, Math.min(700, ((30.46 - lat) / 0.24) * 700));
    let best = nodes[0], minDist = Infinity;
    for (const n of nodes) {
      const d = (n.x - tx) ** 2 + (n.y - ty) ** 2;
      if (d < minDist) { minDist = d; best = n; }
    }
    return best;
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = window.devicePixelRatio || 1;
    this.width = rect.width; this.height = rect.height;
    this.canvas.width = Math.round(rect.width * dpr);
    this.canvas.height = Math.round(rect.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!this.initializedCamera && this.mapData) this.recenter();
  }

  recenter() {
    if (!this.width || !this.height) return;
    const scaleX = (this.width - 40) / 1000, scaleY = (this.height - 40) / 700;
    this.zoom = Math.max(0.65, Math.min(scaleX, scaleY, 1.45));
    this.offsetX = (this.width - 1000 * this.zoom) / 2;
    this.offsetY = (this.height - 700 * this.zoom) / 2;
    this.initializedCamera = true;
  }

  zoomBy(factor, cx = this.width / 2, cy = this.height / 2) {
    const oldZoom = this.zoom, newZoom = Math.max(0.55, Math.min(2.8, oldZoom * factor));
    const worldX = (cx - this.offsetX) / oldZoom, worldY = (cy - this.offsetY) / oldZoom;
    this.zoom = newZoom;
    this.offsetX = cx - worldX * newZoom; this.offsetY = cy - worldY * newZoom;
  }

  screenToWorld(sx, sy) { return { x: (sx - this.offsetX) / this.zoom, y: (sy - this.offsetY) / this.zoom }; }

  bindEvents() {
    this.canvas.addEventListener('mousedown', (e) => { this.isDragging = true; this.dragMoved = false; this.lastMouse = { x: e.clientX, y: e.clientY }; });
    window.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
      if (this.isDragging) {
        const dx = e.clientX - this.lastMouse.x, dy = e.clientY - this.lastMouse.y;
        if (Math.abs(dx) > 3 || Math.abs(dy) > 3) this.dragMoved = true;
        this.offsetX += dx; this.offsetY += dy;
        this.lastMouse = { x: e.clientX, y: e.clientY };
        return;
      }
      if (this.mapData && sx >= 0 && sy >= 0 && sx <= rect.width && sy <= rect.height) {
        const w = this.screenToWorld(sx, sy);
        let nearest = null, best = 24;
        for (const n of this.mapData.landmarks) {
          const d = Math.hypot(n.x - w.x, n.y - w.y);
          if (d < best) { best = d; nearest = n; }
        }
        this.hoverNode = nearest;
      }
    });
    window.addEventListener('mouseup', (e) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      if (!this.dragMoved) {
        const rect = this.canvas.getBoundingClientRect();
        const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
        if (sx >= 0 && sy >= 0 && sx <= rect.width && sy <= rect.height) {
          const w = this.screenToWorld(sx, sy);
          if (this.onMapClick) this.onMapClick({ x: w.x, y: w.y, landmark: this.hoverNode, pickMode: this.pickMode });
        }
      }
    });
    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const rect = this.canvas.getBoundingClientRect();
      this.zoomBy(e.deltaY < 0 ? 1.12 : 0.89, e.clientX - rect.left, e.clientY - rect.top);
    }, { passive: false });
  }

  getPalette() {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    if (isLight) {
      return { bg: '#e8eef5', grid: 'rgba(15,23,42,0.04)', river: '#93c5fd', riverEdge: '#60a5fa', park: '#bbf7d0', parkStroke: '#86efac', district: 'rgba(15,23,42,0.16)', roadCase: '#cbd5e1', highway: '#fff', arterial: '#f8fafc', street: '#f1f5f9', labelBg: 'rgba(255,255,255,0.92)', labelText: '#0f172a', nodeDot: '#475569' };
    }
    return { bg: '#0c1118', grid: 'rgba(255,255,255,0.025)', river: '#102a43', riverEdge: '#1d4e78', park: '#0f2920', parkStroke: '#1a4738', district: 'rgba(255,255,255,0.09)', roadCase: '#080b10', highway: '#2c3a4f', arterial: '#212c3d', street: '#182130', labelBg: 'rgba(16,22,32,0.88)', labelText: '#e2e8f0', nodeDot: '#64748b' };
  }

  startLoop() {
    const frame = () => { this.stepAnimation(); this.render(); requestAnimationFrame(frame); };
    requestAnimationFrame(frame);
  }

  stepAnimation() {
    this.dashOffset = (this.dashOffset + 0.55) % 24;
    for (const [id, target] of this.driversTarget.entries()) {
      const cur = this.driversRender.get(id);
      if (!cur) continue;
      cur.x += (target.x - cur.x) * 0.14;
      cur.y += (target.y - cur.y) * 0.14;
      let diff = target.heading - cur.heading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      cur.heading += diff * 0.18;
    }
  }

  roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  render() {
    const ctx = this.ctx;
    if (!this.width || !this.height) return;
    const pal = this.getPalette();
    ctx.clearRect(0, 0, this.width, this.height);
    ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, this.width, this.height);
    if (!this.mapData) return;

    ctx.save(); ctx.translate(this.offsetX, this.offsetY); ctx.scale(this.zoom, this.zoom);
    if (this.osmTilesEnabled) {
      // Dehradun zoom-12 tile block overlay aligned across 1000x700 valley viewport
      const startX = 2935, startY = 1690;
      ctx.save();
      ctx.globalAlpha = 0.34;
      for (let dx = 0; dx < 4; dx++) {
        for (let dy = 0; dy < 3; dy++) {
          const tile = this.getOsmTile(12, startX + dx, startY + dy);
          if (tile.loaded && !tile.failed) ctx.drawImage(tile.img, dx * 256, dy * 256, 256, 256);
        }
      }
      ctx.restore();
    }
    ctx.strokeStyle = pal.grid; ctx.lineWidth = 1;
    for (let x = 0; x <= 1000; x += 50) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 700); ctx.stroke(); }
    for (let y = 0; y <= 700; y += 50) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1000, y); ctx.stroke(); }

    const { features, nodes, edges, landmarks } = this.mapData;
    for (const p of features.parks) {
      this.roundRect(ctx, p.x, p.y, p.w, p.h, p.rx);
      ctx.fillStyle = pal.park; ctx.fill(); ctx.strokeStyle = pal.parkStroke; ctx.lineWidth = 1.5; ctx.stroke();
    }
    if (features.river && features.river.length > 1) {
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(features.river[0].x, features.river[0].y);
      for (let i = 1; i < features.river.length; i++) {
        const prev = features.river[i - 1], curr = features.river[i];
        ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + curr.x) / 2, (prev.y + curr.y) / 2);
      }
      const last = features.river[features.river.length - 1];
      ctx.lineTo(last.x, last.y);
      ctx.strokeStyle = pal.riverEdge; ctx.lineWidth = 34; ctx.stroke();
      ctx.strokeStyle = pal.river; ctx.lineWidth = 26; ctx.stroke();
      ctx.restore();
    }
    ctx.font = '800 13px Inter, sans-serif'; ctx.fillStyle = pal.district; ctx.textAlign = 'center';
    for (const d of features.districts) ctx.fillText(d.name, d.x, d.y);

    if (this.streetGridMode) {
      ctx.save();
      ctx.font = '700 9.5px Inter, sans-serif';
      ctx.fillStyle = 'rgba(56,189,248,0.55)';
      ctx.textAlign = 'center';
      [['NH-707A • Rajpur Rd', 500, 210], ['NH-72 • Chakrata Rd', 260, 390], ['NH-7 • Haridwar Bypass', 680, 560], ['Sahastradhara Rd', 740, 250]].forEach(([lbl, sx, sy]) => {
        ctx.fillText(lbl, sx, sy);
      });
      ctx.restore();
    }

    for (const zId of this.surgeZones) {
      const n = nodes[zId]; if (!n) continue;
      const grad = ctx.createRadialGradient(n.x, n.y, 6, n.x, n.y, 72);
      grad.addColorStop(0, 'rgba(245,158,11,0.32)'); grad.addColorStop(1, 'rgba(245,158,11,0)');
      ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(n.x, n.y, 72, 0, Math.PI * 2); ctx.fill();
    }

    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [u, v, type] of edges) {
      const a = nodes[u], b = nodes[v]; if (!a || !b) continue;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = pal.roadCase; ctx.lineWidth = type === 'highway' ? 11 : type === 'arterial' ? 7.5 : 5; ctx.stroke();
    }
    for (const [u, v, type] of edges) {
      const a = nodes[u], b = nodes[v]; if (!a || !b) continue;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = type === 'highway' ? pal.highway : type === 'arterial' ? pal.arterial : pal.street;
      ctx.lineWidth = type === 'highway' ? 7.5 : type === 'arterial' ? 5 : 3; ctx.stroke();
    }

    if (this.approachPoints && this.approachPoints.length > 1) {
      ctx.save(); ctx.beginPath();
      this.approachPoints.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4; ctx.setLineDash([7, 7]); ctx.lineDashOffset = -this.dashOffset; ctx.stroke(); ctx.restore();
    }
    if (this.routePoints && this.routePoints.length > 1) {
      ctx.save(); ctx.beginPath();
      this.routePoints.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.strokeStyle = 'rgba(16,185,129,0.28)'; ctx.lineWidth = 13; ctx.stroke();
      ctx.strokeStyle = '#10b981'; ctx.lineWidth = 5.5; ctx.stroke();
      ctx.strokeStyle = '#c8f526'; ctx.lineWidth = 2.5; ctx.setLineDash([10, 14]); ctx.lineDashOffset = -this.dashOffset; ctx.stroke(); ctx.restore();
    }

    for (const n of landmarks) {
      const isHover = this.hoverNode && this.hoverNode.id === n.id;
      const isSurge = this.surgeZones.includes(n.id);
      ctx.beginPath(); ctx.arc(n.x, n.y, isHover ? 7 : 4.5, 0, Math.PI * 2);
      ctx.fillStyle = isHover ? '#c8f526' : isSurge ? '#f59e0b' : pal.nodeDot;
      ctx.fill(); ctx.strokeStyle = pal.bg; ctx.lineWidth = 1.5; ctx.stroke();

      if (this.showLabels || isHover) {
        const label = `${CATEGORY_ICONS[n.category] || '📍'} ${n.name}`;
        ctx.font = `${isHover ? '700 11.5px' : '600 10px'} Inter, sans-serif`;
        const w = ctx.measureText(label).width + 10, bx = n.x - w / 2, by = n.y - 24;
        this.roundRect(ctx, bx, by, w, 17, 5);
        ctx.fillStyle = isHover ? '#c8f526' : pal.labelBg; ctx.fill();
        ctx.fillStyle = isHover ? '#0b0f0a' : pal.labelText;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, n.x, by + 8.5);
      }
    }

    for (const d of this.driversRender.values()) {
      if (!d.online) continue;
      const isHighlighted = this.highlightDriverId && d.id === this.highlightDriverId;
      const color = VEHICLE_COLORS[d.vehicleType] || '#c8f526';
      ctx.save(); ctx.translate(d.x, d.y);
      if (isHighlighted) {
        const r = 16 + Math.sin(Date.now() / 220) * 4;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(200,245,38,0.28)'; ctx.fill(); ctx.strokeStyle = '#c8f526'; ctx.lineWidth = 2; ctx.stroke();
      }
      ctx.rotate(d.heading || 0);
      const len = d.vehicleType === 'suv' ? 18 : d.vehicleType === 'bike' ? 12 : 15;
      const wid = d.vehicleType === 'bike' ? 6 : 9.5;
      this.roundRect(ctx, -len / 2, -wid / 2, len, wid, 3.5);
      ctx.fillStyle = isHighlighted ? '#c8f526' : color; ctx.fill();
      ctx.strokeStyle = '#0a0d12'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = 'rgba(10,13,18,0.72)'; ctx.fillRect(len * 0.08, -wid * 0.34, len * 0.25, wid * 0.68);
      ctx.restore();
      if (isHighlighted) {
        ctx.font = '800 10px Inter, sans-serif';
        const tag = d.name.split(' ')[0], tw = ctx.measureText(tag).width + 10;
        this.roundRect(ctx, d.x - tw / 2, d.y + 13, tw, 15, 4);
        ctx.fillStyle = '#0a0d12'; ctx.fill(); ctx.fillStyle = '#c8f526';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(tag, d.x, d.y + 20.5);
      }
    }

    if (this.pickup) this.drawPin(ctx, this.pickup.x, this.pickup.y, '#10b981', 'PICKUP');
    if (this.stop) this.drawPin(ctx, this.stop.x, this.stop.y, '#f59e0b', 'STOP');
    if (this.dropoff) this.drawPin(ctx, this.dropoff.x, this.dropoff.y, '#ff5a5f', 'DROP');
    ctx.restore();
  }

  drawPin(ctx, x, y, color, text) {
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.fillStyle = color + '33'; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.font = '800 9.5px Inter, sans-serif';
    const w = ctx.measureText(text).width + 12;
    this.roundRect(ctx, x - w / 2, y - 28, w, 16, 8);
    ctx.fillStyle = color; ctx.fill(); ctx.fillStyle = '#fff';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, x, y - 20);
    ctx.restore();
  }
}
