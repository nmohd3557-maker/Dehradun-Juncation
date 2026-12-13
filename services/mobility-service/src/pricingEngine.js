const { NODES, computeRoute, findCarpoolHub } = require('./mapEngine');
const { MAX_RADIUS_KM, DEHRADUN_PLACES } = require('../../city-verticals-service/src/placesCatalog');

const VEHICLE_TYPES = [
  { id: 'bike',  name: 'Bike Moto',   tagline: 'Beat traffic, quick & affordable',       seats: 1, baseFare: 15, perKm: 6,  perMin: 1,   minFare: 25,  speedKmh: 38, icon: '🏍️', badge: 'Fastest',   color: '#38bdf8' },
  { id: 'auto',  name: 'Auto',        tagline: 'Everyday pocket-friendly ride',          seats: 3, baseFare: 25, perKm: 10, perMin: 1.5, minFare: 35,  speedKmh: 28, icon: '🛺', badge: 'Popular',   color: '#facc15' },
  { id: 'mini',  name: 'Mini',        tagline: 'Comfy AC hatchbacks for city rides',     seats: 4, baseFare: 40, perKm: 13, perMin: 2,   minFare: 60,  speedKmh: 32, icon: '🚗', badge: 'Value',     color: '#c8f526' },
  { id: 'sedan', name: 'Prime Sedan', tagline: 'Spacious sedans with top-rated drivers', seats: 4, baseFare: 55, perKm: 16, perMin: 2.5, minFare: 85,  speedKmh: 34, icon: '🚘', badge: 'Top Rated', color: '#a78bfa' },
  { id: 'suv',   name: 'Prime SUV',   tagline: '6-seater SUVs for family & luggage',     seats: 6, baseFare: 80, perKm: 21, perMin: 3,   minFare: 120, speedKmh: 31, icon: '🚙', badge: '6 Seats',   color: '#fb923c' },
  { id: 'ev',    name: 'EV Green',    tagline: 'Zero-emission quiet electric cabs',      seats: 4, baseFare: 45, perKm: 14, perMin: 2,   minFare: 65,  speedKmh: 33, icon: '⚡', badge: 'Eco',       color: '#34d399' }
];

const INTERCITY_CITIES_KM = {
  delhi: 245, noida: 255, gurgaon: 275, gurugram: 275, ghaziabad: 235,
  faridabad: 270, chandigarh: 170, shimla: 230, meerut: 175, haldwani: 275,
  nainital: 285, bareilly: 295, agra: 410, jaipur: 510, lucknow: 540,
  amritsar: 410, mumbai: 1650, bangalore: 2350, pune: 1680
};

function resolvePlaceKmFromDdn(name) {
  const q = String(name || '').trim().toLowerCase();
  if (!q) return null;
  for (const [city, km] of Object.entries(INTERCITY_CITIES_KM)) {
    if (q.includes(city)) return { km, outOfRange: false };
  }
  const hub = findCarpoolHub(q);
  if (hub && typeof hub.kmFromDdn === 'number') return { km: hub.kmFromDdn, outOfRange: false, nodeId: hub.nodeId };

  // Match known Dehradun places safely (avoid single-token partial match like "New" or "Max")
  const place = DEHRADUN_PLACES.find(p => {
    const pn = p.name.toLowerCase();
    const pa = (p.area || '').toLowerCase();
    if (pn.includes(q) || q.includes(pn)) return true;
    if (pa && (pa.includes(q) || q.includes(pa))) return true;
    const firstWord = pn.split(/\s+/)[0];
    return firstWord.length >= 5 && q.includes(firstWord);
  });
  if (place) return { km: place.distanceFromDdnKm, outOfRange: false, nodeId: place.nodeId };

  const node = Object.values(NODES).find(n => {
    const nn = n.name.toLowerCase();
    return nn.includes(q) || q.includes(nn);
  });
  if (node) return { km: 10, outOfRange: false, nodeId: node.id };

  if (q.includes('dehradun') || q.includes('doon') || q.includes('isbt') || q.includes('rajpur') || q.includes('mussoorie') || q.includes('rishikesh') || q.includes('haridwar')) {
    return { km: 15, outOfRange: false, nodeId: 'n_station' };
  }
  return null;
}

function calculateFare(vehicleTypeId, distanceKm, settings = {}, pickupNodeId = null, promo = null, hasStop = false) {
  const vehicle = VEHICLE_TYPES.find(v => v.id === vehicleTypeId) || VEHICLE_TYPES[2];
  const durationMin = Math.max(3, Math.round((distanceKm / vehicle.speedKmh) * 60 + (hasStop ? 4 : 0)));

  let surgeMultiplier = Number(settings.surgeMultiplier) || 1.0;
  if (pickupNodeId && Array.isArray(settings.surgeZones) && settings.surgeZones.includes(pickupNodeId)) {
    surgeMultiplier = Math.max(surgeMultiplier, 1.25);
  }

  const baseFare = vehicle.baseFare;
  const distanceFare = Math.round(distanceKm * vehicle.perKm);
  const timeFare = Math.round(durationMin * vehicle.perMin);
  const stopFee = hasStop ? 20 : 0;
  const rawSubtotal = Math.max(vehicle.minFare, baseFare + distanceFare + timeFare + stopFee);
  const surgeAmount = Math.round(rawSubtotal * (surgeMultiplier - 1));
  const subtotal = rawSubtotal + surgeAmount;
  const taxes = Math.round(subtotal * 0.05);
  const preDiscountTotal = subtotal + taxes;

  let discount = 0;
  let appliedPromo = null;
  if (promo && promo.active && preDiscountTotal >= (promo.minFare || 0)) {
    discount = promo.type === 'percent'
      ? Math.min(promo.maxDiscount || 9999, Math.round((preDiscountTotal * promo.value) / 100))
      : Math.min(preDiscountTotal - 10, promo.value);
    discount = Math.max(0, discount);
    appliedPromo = promo.code;
  }

  const finalFare = Math.max(15, preDiscountTotal - discount);

  return {
    vehicleType: vehicle.id, vehicleName: vehicle.name, durationMin, distanceKm, surgeMultiplier,
    baseFare, distanceFare, timeFare, stopFee, surgeAmount, taxes, preDiscountTotal, discount, appliedPromo, finalFare
  };
}

function getAllEstimates(route, settings, promo = null) {
  return VEHICLE_TYPES.map(v => ({
    ...v,
    ...calculateFare(v.id, route.distanceKm, settings, route.pickup.nodeId, promo, !!route.stop)
  }));
}

function estimateCarpoolMetrics(fromName, toName, stopovers = []) {
  const fromInfo = resolvePlaceKmFromDdn(fromName);
  const toInfo = resolvePlaceKmFromDdn(toName);
  const fromHub = findCarpoolHub(fromName);
  const toHub = findCarpoolHub(toName);

  let distanceKm = 38;
  let fromNodeId = fromInfo?.nodeId || fromHub?.nodeId || fromHub?.id || 'n_station';
  let toNodeId = toInfo?.nodeId || toHub?.nodeId || toHub?.id || 'n_toll';

  const fromKm = fromInfo?.km;
  const toKm = toInfo?.km;

  if (typeof fromKm === 'number' && typeof toKm === 'number') {
    if (fromKm === 0 || toKm === 0) distanceKm = Math.max(5, Math.abs(toKm - fromKm));
    else if (fromKm <= 25 || toKm <= 25) distanceKm = Math.max(8, Math.abs(toKm - fromKm) + 6);
    else distanceKm = Math.max(18, Math.abs(toKm - fromKm) + 18);
  } else if (fromHub && toHub) {
    const r = computeRoute(fromNodeId, toNodeId);
    distanceKm = r ? Math.max(5, Math.round(r.distanceKm)) : 18;
  }

  const route = computeRoute(fromNodeId, toNodeId);
  const durationMin = Math.max(20, Math.round((distanceKm / 42) * 60 + stopovers.length * 10));
  const recommendedPrice = Math.max(40, Math.round((distanceKm * 2.5) / 10) * 10);

  return {
    distanceKm: Math.round(distanceKm), durationMin, recommendedPrice,
    minPrice: Math.max(30, Math.round((recommendedPrice * 0.65) / 10) * 10),
    maxPrice: Math.round((recommendedPrice * 1.6) / 10) * 10,
    withinRadius: true, maxRadiusKm: MAX_RADIUS_KM,
    routePoints: route ? route.points : [],
    pickup: route ? route.pickup : NODES.n_station,
    dropoff: route ? route.dropoff : NODES.n_toll
  };
}

module.exports = { VEHICLE_TYPES, MAX_RADIUS_KM, calculateFare, getAllEstimates, estimateCarpoolMetrics };
