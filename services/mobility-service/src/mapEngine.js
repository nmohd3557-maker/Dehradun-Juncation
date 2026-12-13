const PIXELS_PER_KM = 55;

const NODES = {
  n_airport:     { id: 'n_airport',     x: 90,  y: 110, name: 'Jolly Grant Airport',          area: 'Airport Rd, Doiwala',  category: 'airport', isLandmark: true },
  n_west_res:    { id: 'n_west_res',    x: 110, y: 280, name: 'Vasant Vihar',                 area: 'Chakrata Road West',   category: 'home',    isLandmark: true },
  n_botanical:   { id: 'n_botanical',   x: 100, y: 460, name: 'FRI (Forest Research Inst.)',  area: 'Kaulagarh Road',       category: 'park',    isLandmark: true },
  n_toll:        { id: 'n_toll',        x: 130, y: 615, name: 'ISBT Dehradun',                area: 'Shimla Bypass Chowk',  category: 'transit', isLandmark: true },

  n_north_metro: { id: 'n_north_metro', x: 270, y: 95,  name: 'Mussoorie Diversion',          area: 'Rajpur Road North',    category: 'metro',   isLandmark: true },
  n_tech_hub:    { id: 'n_tech_hub',    x: 265, y: 220, name: 'IT Park Sahastradhara',        area: 'Sahastradhara Road',   category: 'office',  isLandmark: true },
  n_mall:        { id: 'n_mall',        x: 280, y: 365, name: 'Pacific Mall',                 area: 'Jakhan, Rajpur Rd',    category: 'mall',    isLandmark: true },
  n_university:  { id: 'n_university',  x: 275, y: 525, name: 'Graphic Era University',       area: 'Bell Road, Clement Tn',category: 'edu',     isLandmark: true },
  n_south_ext:   { id: 'n_south_ext',   x: 310, y: 635, name: 'Clement Town',                 area: 'Subhash Nagar Bypass', category: 'shop',    isLandmark: true },

  n_startup:     { id: 'n_startup',     x: 445, y: 115, name: 'Rajpur Road Enclave',          area: 'Jakhan / Canal Road',  category: 'office',  isLandmark: true },
  n_connaught:   { id: 'n_connaught',   x: 465, y: 265, name: 'Clock Tower (Ghanta Ghar)',    area: 'City Center, Dehradun',category: 'hub',     isLandmark: true },
  n_hospital:    { id: 'n_hospital',    x: 455, y: 410, name: 'Max Super Speciality Hospital',area: 'Malsi / Mussoorie Rd', category: 'health',  isLandmark: true },
  n_park:        { id: 'n_park',        x: 470, y: 550, name: 'Gandhi Park',                  area: 'Rajpur Road Greens',   category: 'park',    isLandmark: true },

  n_station:     { id: 'n_station',     x: 645, y: 130, name: 'Dehradun Junction',            area: 'Railway Station Road', category: 'train',   isLandmark: true },
  n_civic:       { id: 'n_civic',       x: 635, y: 275, name: 'Survey Chowk',                 area: 'EC Road / Dalanwala',  category: 'civic',   isLandmark: true },
  n_sector18:    { id: 'n_sector18',    x: 650, y: 420, name: 'Paltan Bazaar',                area: 'Main Market, Doon',    category: 'shop',    isLandmark: true },
  n_stadium:     { id: 'n_stadium',     x: 635, y: 575, name: 'Raipur International Stadium', area: 'Maharana Pratap Rd',   category: 'sport',   isLandmark: true },

  n_heritage:    { id: 'n_heritage',    x: 825, y: 115, name: 'Tapkeshwar Temple',            area: 'Garhi Cantt',          category: 'tourism', isLandmark: true },
  n_bazaar:      { id: 'n_bazaar',      x: 830, y: 255, name: 'Patel Nagar Market',           area: 'Saharanpur Road',      category: 'shop',    isLandmark: true },
  n_lotus_bp:    { id: 'n_lotus_bp',    x: 840, y: 395, name: 'Rispana Bridge',               area: 'Haridwar Bypass Rd',   category: 'office',  isLandmark: true },
  n_riverside:   { id: 'n_riverside',   x: 875, y: 530, name: 'Sahastradhara Springs',        area: 'Baldi River Valley',   category: 'park',    isLandmark: true },
  n_lakeview:    { id: 'n_lakeview',    x: 785, y: 635, name: 'Dalanwala Residency',          area: 'Old Dalanwala',        category: 'home',    isLandmark: true },

  n_it_phase2:   { id: 'n_it_phase2',   x: 930, y: 205, name: 'IMA Dehradun',                 area: 'Prem Nagar, NH-72',    category: 'office',  isLandmark: true },
  n_convention:  { id: 'n_convention',  x: 925, y: 345, name: 'Ballupur Chowk',               area: 'GMS Road Junction',    category: 'hub',     isLandmark: true },

  j_nw:          { id: 'j_nw',          x: 185, y: 170, name: 'Jogiwala Ring Road',           area: 'Haridwar Highway',     category: 'junction', isLandmark: false },
  j_sw:          { id: 'j_sw',          x: 195, y: 390, name: 'Prem Nagar Chowk',             area: 'Chakrata Road',        category: 'junction', isLandmark: false },
  j_mid_n:       { id: 'j_mid_n',       x: 365, y: 185, name: 'Jakhan Flyover',               area: 'Rajpur Link',          category: 'junction', isLandmark: false },
  j_mid_c:       { id: 'j_mid_c',       x: 550, y: 345, name: 'Prince Chowk',                 area: 'Station Link Road',    category: 'junction', isLandmark: false },
  j_mid_s:       { id: 'j_mid_s',       x: 555, y: 495, name: 'Araghar Crossing',             area: 'Haridwar Road',        category: 'junction', isLandmark: false },
  j_east_n:      { id: 'j_east_n',      x: 740, y: 190, name: 'Garhi Cantt Bridge',           area: 'Bindal River',         category: 'junction', isLandmark: false },
  j_east_c:      { id: 'j_east_c',      x: 745, y: 345, name: 'Rispana Crossing',             area: 'Rispana River',        category: 'junction', isLandmark: false },
  j_east_s:      { id: 'j_east_s',      x: 750, y: 500, name: 'Nehru Colony Chowk',           area: 'Dharampur',            category: 'junction', isLandmark: false }
};

const EDGES = [
  ['n_airport', 'n_north_metro', 'highway'],
  ['n_airport', 'j_nw', 'highway'],
  ['n_airport', 'n_west_res', 'arterial'],
  ['n_west_res', 'n_botanical', 'arterial'],
  ['n_botanical', 'n_toll', 'highway'],
  ['n_toll', 'n_south_ext', 'highway'],
  ['n_south_ext', 'n_stadium', 'highway'],
  ['n_stadium', 'n_lakeview', 'highway'],
  ['n_lakeview', 'n_riverside', 'arterial'],
  ['n_riverside', 'n_lotus_bp', 'arterial'],
  ['n_lotus_bp', 'n_convention', 'arterial'],
  ['n_convention', 'n_it_phase2', 'highway'],
  ['n_it_phase2', 'n_heritage', 'highway'],
  ['n_heritage', 'n_station', 'highway'],
  ['n_station', 'n_startup', 'highway'],
  ['n_startup', 'n_north_metro', 'highway'],
  ['j_nw', 'n_north_metro', 'arterial'],
  ['j_nw', 'n_tech_hub', 'highway'],
  ['j_nw', 'n_west_res', 'street'],
  ['n_west_res', 'n_tech_hub', 'arterial'],
  ['n_west_res', 'j_sw', 'street'],
  ['j_sw', 'n_botanical', 'street'],
  ['j_sw', 'n_mall', 'arterial'],
  ['n_tech_hub', 'n_mall', 'arterial'],
  ['n_mall', 'n_university', 'arterial'],
  ['n_botanical', 'n_university', 'street'],
  ['n_university', 'n_south_ext', 'arterial'],
  ['n_university', 'n_park', 'street'],
  ['n_north_metro', 'j_mid_n', 'arterial'],
  ['n_tech_hub', 'j_mid_n', 'arterial'],
  ['j_mid_n', 'n_startup', 'street'],
  ['j_mid_n', 'n_connaught', 'highway'],
  ['n_startup', 'n_connaught', 'arterial'],
  ['n_mall', 'n_connaught', 'arterial'],
  ['n_mall', 'n_hospital', 'arterial'],
  ['n_connaught', 'n_hospital', 'arterial'],
  ['n_hospital', 'n_park', 'arterial'],
  ['n_park', 'n_south_ext', 'street'],
  ['n_park', 'n_stadium', 'arterial'],
  ['n_connaught', 'n_civic', 'highway'],
  ['n_connaught', 'j_mid_c', 'arterial'],
  ['n_hospital', 'j_mid_c', 'street'],
  ['n_hospital', 'j_mid_s', 'street'],
  ['n_park', 'j_mid_s', 'street'],
  ['j_mid_s', 'n_stadium', 'arterial'],
  ['j_mid_s', 'n_sector18', 'arterial'],
  ['j_mid_c', 'n_civic', 'arterial'],
  ['j_mid_c', 'n_sector18', 'arterial'],
  ['n_station', 'n_civic', 'arterial'],
  ['n_civic', 'n_sector18', 'arterial'],
  ['n_sector18', 'n_stadium', 'arterial'],
  ['n_station', 'j_east_n', 'arterial'],
  ['n_civic', 'j_east_n', 'street'],
  ['j_east_n', 'n_heritage', 'arterial'],
  ['j_east_n', 'n_bazaar', 'arterial'],
  ['n_civic', 'j_east_c', 'highway'],
  ['n_sector18', 'j_east_c', 'arterial'],
  ['j_east_c', 'n_bazaar', 'street'],
  ['j_east_c', 'n_lotus_bp', 'highway'],
  ['n_sector18', 'j_east_s', 'arterial'],
  ['n_stadium', 'j_east_s', 'street'],
  ['j_east_s', 'n_lotus_bp', 'street'],
  ['j_east_s', 'n_riverside', 'arterial'],
  ['j_east_s', 'n_lakeview', 'arterial'],
  ['n_heritage', 'n_bazaar', 'street'],
  ['n_bazaar', 'n_it_phase2', 'arterial'],
  ['n_bazaar', 'n_convention', 'arterial'],
  ['n_bazaar', 'n_lotus_bp', 'arterial']
];

const MAP_FEATURES = {
  width: 1000,
  height: 700,
  river: [
    { x: 775, y: 0 }, { x: 745, y: 120 }, { x: 765, y: 245 },
    { x: 720, y: 370 }, { x: 765, y: 495 }, { x: 845, y: 600 }, { x: 925, y: 700 }
  ],
  parks: [
    { name: 'FRI Forest Reserve', x: 55, y: 415, w: 95, h: 95, rx: 24 },
    { name: 'Gandhi Park', x: 420, y: 505, w: 105, h: 85, rx: 26 },
    { name: 'Sahastradhara Valley', x: 855, y: 475, w: 90, h: 95, rx: 22 },
    { name: 'Parade Ground', x: 350, y: 260, w: 68, h: 58, rx: 18 }
  ],
  districts: [
    { name: 'DOIWALA / AIRPORT', x: 95, y: 72 },
    { name: 'RAJPUR ROAD', x: 270, y: 185 },
    { name: 'GHANTA GHAR', x: 480, y: 230 },
    { name: 'DEHRADUN JUNCTION', x: 645, y: 92 },
    { name: 'CLEMENT TOWN', x: 315, y: 672 },
    { name: 'SAHASTRADHARA', x: 870, y: 585 }
  ]
};

const CARPOOL_HUBS = [
  { id: 'cp_ddn_jnc',    name: 'Dehradun Junction',         area: 'Railway Station, Dehradun', nodeId: 'n_station',     kmFromDdn: 0 },
  { id: 'cp_ddn_isbt',   name: 'ISBT Dehradun',             area: 'Shimla Bypass, Dehradun',   nodeId: 'n_toll',        kmFromDdn: 6 },
  { id: 'cp_ddn_clock',  name: 'Clock Tower (Ghanta Ghar)', area: 'City Center, Dehradun',     nodeId: 'n_connaught',   kmFromDdn: 3 },
  { id: 'cp_ddn_air',    name: 'Jolly Grant Airport',       area: 'Doiwala, Dehradun',         nodeId: 'n_airport',     kmFromDdn: 25 },
  { id: 'cp_mussoorie',  name: 'Mussoorie Mall Road',       area: 'Queen of Hills, UK (35 km)',nodeId: 'n_north_metro', kmFromDdn: 35 },
  { id: 'cp_rishikesh',  name: 'Rishikesh Tapovan',         area: 'Laxman Jhula, UK (45 km)',  nodeId: 'n_riverside',   kmFromDdn: 45 },
  { id: 'cp_paonta',     name: 'Paonta Sahib Gurudwara',    area: 'Yamuna Bank, HP (45 km)',   nodeId: 'n_it_phase2',   kmFromDdn: 45 },
  { id: 'cp_haridwar',   name: 'Haridwar (Har Ki Pauri)',   area: 'Haridwar, UK (54 km)',      nodeId: 'n_lotus_bp',    kmFromDdn: 54 },
  { id: 'cp_dhanaulti',  name: 'Dhanaulti Eco Park',        area: 'Tehri Rd, UK (60 km)',      nodeId: 'n_north_metro', kmFromDdn: 60 },
  { id: 'cp_saharanpur', name: 'Saharanpur Junction',       area: 'NH-72A, UP (68 km)',        nodeId: 'n_south_ext',   kmFromDdn: 68 },
  { id: 'cp_roorkee',    name: 'Roorkee / IIT Roorkee',     area: 'NH-58, UK (72 km)',         nodeId: 'n_bazaar',      kmFromDdn: 72 },
  { id: 'cp_kanatal',    name: 'Kanatal & Surkanda Devi',   area: 'Tehri Hills, UK (75 km)',   nodeId: 'n_startup',     kmFromDdn: 75 },
  { id: 'cp_tehri',      name: 'Tehri Lake / New Tehri',    area: 'Tehri Garhwal (85 km)',     nodeId: 'n_riverside',   kmFromDdn: 85 },
  { id: 'cp_chakrata',   name: 'Chakrata & Tiger Falls',    area: 'Jaunsar Bawar (90 km)',     nodeId: 'n_west_res',    kmFromDdn: 90 },
  { id: 'cp_devprayag',  name: 'Devprayag Sangam',          area: 'Panch Prayag (110 km)',     nodeId: 'n_riverside',   kmFromDdn: 110 },
  { id: 'cp_lansdowne',  name: 'Lansdowne Cantt',           area: 'Pauri Garhwal (148 km)',    nodeId: 'n_stadium',     kmFromDdn: 148 }
];

const ADJ = {};
for (const id of Object.keys(NODES)) ADJ[id] = [];

function distPx(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

for (const [u, v, type] of EDGES) {
  const d = distPx(NODES[u], NODES[v]);
  const speedWeight = type === 'highway' ? 0.85 : type === 'arterial' ? 1.0 : 1.18;
  ADJ[u].push({ to: v, distPx: d, weight: d * speedWeight, type });
  ADJ[v].push({ to: u, distPx: d, weight: d * speedWeight, type });
}

function getLandmarks() { return Object.values(NODES).filter(n => n.isLandmark); }

function findNearestNode(x, y) {
  let best = null, bestD = Infinity;
  for (const node of Object.values(NODES)) {
    const d = Math.hypot(node.x - x, node.y - y);
    if (d < bestD) { bestD = d; best = node; }
  }
  return { node: best, distancePx: bestD };
}

function resolveLocation(input) {
  if (!input) return null;
  if (typeof input === 'string' && NODES[input]) {
    const n = NODES[input];
    return { nodeId: n.id, x: n.x, y: n.y, name: n.name, area: n.area };
  }
  if (typeof input === 'object') {
    if (input.nodeId && NODES[input.nodeId]) {
      const n = NODES[input.nodeId];
      return { nodeId: n.id, x: typeof input.x === 'number' ? input.x : n.x, y: typeof input.y === 'number' ? input.y : n.y, name: input.name || n.name, area: input.area || n.area };
    }
    if (typeof input.x === 'number' && typeof input.y === 'number') {
      const { node, distancePx } = findNearestNode(input.x, input.y);
      const isClose = distancePx < 28;
      return {
        nodeId: node.id,
        x: Math.max(25, Math.min(975, Math.round(input.x))),
        y: Math.max(25, Math.min(675, Math.round(input.y))),
        name: input.name || (isClose ? node.name : `Pin near ${node.name}`),
        area: input.area || node.area
      };
    }
  }
  return null;
}

function shortestPathNodes(startId, endId) {
  if (!NODES[startId] || !NODES[endId]) return { nodeIds: [], distPx: 0 };
  if (startId === endId) return { nodeIds: [startId], distPx: 0 };
  const dist = {}, realDist = {}, prev = {}, visited = new Set();
  for (const id of Object.keys(NODES)) { dist[id] = Infinity; realDist[id] = Infinity; }
  dist[startId] = 0; realDist[startId] = 0;

  while (true) {
    let curr = null, best = Infinity;
    for (const id of Object.keys(NODES)) {
      if (!visited.has(id) && dist[id] < best) { best = dist[id]; curr = id; }
    }
    if (!curr || curr === endId) break;
    visited.add(curr);
    for (const edge of ADJ[curr]) {
      const alt = dist[curr] + edge.weight;
      if (alt < dist[edge.to]) { dist[edge.to] = alt; realDist[edge.to] = realDist[curr] + edge.distPx; prev[edge.to] = curr; }
    }
  }

  const path = [];
  let u = endId;
  while (u) { path.unshift(u); if (u === startId) break; u = prev[u]; }
  if (path[0] !== startId) return { nodeIds: [startId, endId], distPx: distPx(NODES[startId], NODES[endId]) };
  return { nodeIds: path, distPx: realDist[endId] };
}

function computeRoute(pickupInput, dropoffInput, stopInput = null) {
  const pickup = resolveLocation(pickupInput);
  const dropoff = resolveLocation(dropoffInput);
  const stop = stopInput ? resolveLocation(stopInput) : null;
  if (!pickup || !dropoff) return null;

  let points = [], totalPx = 0;
  const appendLeg = (fromLoc, toLoc, isFirst) => {
    const sp = shortestPathNodes(fromLoc.nodeId, toLoc.nodeId);
    const legPts = [];
    if (isFirst) { legPts.push({ x: fromLoc.x, y: fromLoc.y }); totalPx += distPx(fromLoc, NODES[fromLoc.nodeId]); }
    for (const nid of sp.nodeIds) {
      const n = NODES[nid];
      const last = legPts[legPts.length - 1] || points[points.length - 1];
      if (!last || Math.hypot(last.x - n.x, last.y - n.y) > 2) legPts.push({ x: n.x, y: n.y, nodeId: nid });
    }
    totalPx += sp.distPx;
    const endDist = distPx(NODES[toLoc.nodeId], toLoc);
    if (endDist > 2) { legPts.push({ x: toLoc.x, y: toLoc.y }); totalPx += endDist; }
    points = points.concat(legPts);
  };

  if (stop) { appendLeg(pickup, stop, true); appendLeg(stop, dropoff, false); }
  else appendLeg(pickup, dropoff, true);

  const distanceKm = Math.max(0.8, Number((totalPx / PIXELS_PER_KM).toFixed(2)));
  return { pickup, stop, dropoff, points, distanceKm };
}

function interpolatePolyline(points, progress) {
  if (!points || points.length === 0) return { x: 465, y: 265, heading: 0 };
  if (points.length === 1) return { x: points[0].x, y: points[0].y, heading: 0 };
  const p = Math.max(0, Math.min(1, progress));
  const segLengths = [];
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const d = Math.hypot(points[i + 1].x - points[i].x, points[i + 1].y - points[i].y);
    segLengths.push(d); total += d;
  }
  if (total === 0) return { x: points[0].x, y: points[0].y, heading: 0 };
  let target = p * total;
  for (let i = 0; i < segLengths.length; i++) {
    if (target <= segLengths[i] || i === segLengths.length - 1) {
      const frac = segLengths[i] === 0 ? 0 : target / segLengths[i];
      const a = points[i], b = points[i + 1];
      return { x: a.x + (b.x - a.x) * frac, y: a.y + (b.y - a.y) * frac, heading: Math.atan2(b.y - a.y, b.x - a.x) };
    }
    target -= segLengths[i];
  }
  const last = points[points.length - 1];
  return { x: last.x, y: last.y, heading: 0 };
}

function findCarpoolHub(nameOrId) {
  const q = String(nameOrId || '').trim().toLowerCase();
  if (!q) return null;
  return CARPOOL_HUBS.find(h => h.id === q || h.name.toLowerCase() === q)
    || CARPOOL_HUBS.find(h => h.name.toLowerCase().includes(q) || q.includes(h.name.toLowerCase().split(' ')[0]))
    || Object.values(NODES).find(n => n.name.toLowerCase() === q || n.name.toLowerCase().includes(q));
}

module.exports = {
  PIXELS_PER_KM, NODES, EDGES, ADJ, MAP_FEATURES, CARPOOL_HUBS,
  getLandmarks, findNearestNode, resolveLocation, shortestPathNodes,
  computeRoute, interpolatePolyline, findCarpoolHub
};
