const { logger } = require('../../shared-config');

const DETAILS_CACHE = new Map();
const SEARCH_CACHE = new Map();
const SEARCH_TTL_MS = 10 * 60 * 1000; // 10 min search cache
const DETAILS_TTL_MS = 12 * 60 * 60 * 1000; // 12 hr static hotel details cache

const CITY_COORDINATES = {
  dehradun: { label: 'Dehradun', latitude: 30.3165, longitude: 78.0322, radius: 15, slug: 'dehradun' },
  mussoorie: { label: 'Mussoorie', latitude: 30.4598, longitude: 78.0644, radius: 12, slug: 'mussoorie' },
  rishikesh: { label: 'Rishikesh', latitude: 30.0869, longitude: 78.2676, radius: 12, slug: 'rishikesh' },
  haridwar: { label: 'Haridwar', latitude: 29.9457, longitude: 78.1642, radius: 12, slug: 'haridwar' },
  amsterdam_sandbox: { label: 'Amsterdam (Booking Sandbox Test)', cityId: -2140479, latitude: 52.378281, longitude: 4.90007, radius: 10, slug: 'amsterdam' }
};

const SANDBOX_HOTELS = {
  dehradun: [
    { id: 3882311, name: 'Hyatt Centric Rajpur Road Dehradun', address: 'Rajpur Road, Jakhan, Dehradun', reviewScore: 8.8, price: 6490, currency: 'INR' },
    { id: 3882312, name: 'Lemon Tree Hotel Dehradun', address: 'Pacific Hills, Mussoorie Road, Dehradun', reviewScore: 8.4, price: 4250, currency: 'INR' },
    { id: 3882313, name: 'Hotel Softel Plaza (Near ISBT / Station)', address: 'Saharanpur Road, Dehradun', reviewScore: 8.1, price: 2150, currency: 'INR' }
  ],
  mussoorie: [
    { id: 3882411, name: 'JW Marriott Mussoorie Walnut Grove Resort', address: 'Village Siya, Kempty Fall Rd, Mussoorie', reviewScore: 9.2, price: 18500, currency: 'INR' },
    { id: 3882412, name: 'Fortune Resort Grace (Mall Road)', address: 'Library Bazaar, Gandhi Chowk, Mussoorie', reviewScore: 8.5, price: 5990, currency: 'INR' }
  ],
  rishikesh: [
    { id: 3882511, name: 'Aloha On The Ganges by Leisure Hotels', address: 'Tapovan, Laxman Jhula Rd, Rishikesh', reviewScore: 8.7, price: 7800, currency: 'INR' },
    { id: 3882512, name: 'Divine Ganga Cottage Tapovan', address: 'Badrinath Highway, Tapovan, Rishikesh', reviewScore: 8.2, price: 3250, currency: 'INR' }
  ],
  haridwar: [
    { id: 3882611, name: 'Pilibhit House IHCL SeleQtions', address: '38/1 Niranjani Akhara Marg, Haridwar', reviewScore: 9.1, price: 12400, currency: 'INR' },
    { id: 3882612, name: 'Ganga Lahari by Leisure Hotels (Near Har Ki Pauri)', address: 'Gau Ghat, Har Ki Pauri, Haridwar', reviewScore: 8.6, price: 4950, currency: 'INR' }
  ]
};

function getBookingDemandConfig() {
  const token = String(process.env.BOOKING_DEMAND_TOKEN || '').trim();
  const affiliateId = String(process.env.BOOKING_AFFILIATE_ID || '').trim();
  const env = String(process.env.BOOKING_DEMAND_ENV || 'production').trim().toLowerCase() === 'sandbox' ? 'sandbox' : 'production';
  const baseUrl = env === 'sandbox'
    ? 'https://demandapi-sandbox.booking.com/3.3'
    : 'https://demandapi.booking.com/3.3';
  const isEnabled = Boolean(token && affiliateId);
  return {
    token,
    affiliateId,
    env,
    baseUrl,
    isEnabled,
    provider: isEnabled ? `booking_demand_v3_3_${env}` : 'local_sandbox'
  };
}

function defaultStayDates() {
  const inDate = new Date(Date.now() + 86400000);
  const outDate = new Date(Date.now() + 86400000 * 2);
  return {
    checkin: inDate.toISOString().slice(0, 10),
    checkout: outDate.toISOString().slice(0, 10)
  };
}

async function fetchAccommodationDetailsMap(ids, cfg, fetchImpl) {
  const result = new Map();
  const missing = [];
  for (const id of ids) {
    const hit = DETAILS_CACHE.get(id);
    if (hit && Date.now() - hit.ts < DETAILS_TTL_MS) result.set(id, hit.data);
    else missing.push(id);
  }
  if (!missing.length || typeof fetchImpl !== 'function') return result;

  try {
    const res = await fetchImpl(`${cfg.baseUrl}/accommodations/details`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        'X-Affiliate-Id': String(cfg.affiliateId),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        accommodations: missing.slice(0, 100),
        languages: ['en-gb'],
        extras: ['description', 'photos']
      })
    });
    if (!res.ok) return result;
    const json = await res.json();
    const list = Array.isArray(json?.data) ? json.data : [];
    for (const item of list) {
      const name = item.name?.en || item.name?.['en-gb'] || (typeof item.name === 'string' ? item.name : null) || `Property #${item.id}`;
      const addr = item.location?.address || item.location?.city?.name || 'Uttarakhand';
      const photo = item.photos?.[0]?.url?.max300 || item.photos?.[0]?.url?.original || null;
      const reviewScore = item.rating?.review_score || item.rating?.stars || null;
      const entry = { id: item.id, name, address: addr, photo, reviewScore };
      DETAILS_CACHE.set(item.id, { ts: Date.now(), data: entry });
      result.set(item.id, entry);
    }
  } catch (err) {
    logger.warn('Booking.com v3.3 details enrichment failed', { error: err.message });
  }
  return result;
}

const GEOCODE_CACHE = new Map();

function inferCityFromQuery(qRaw, fallbackCity = 'dehradun') {
  const q = String(qRaw || '').trim().toLowerCase();
  if (!q) return CITY_COORDINATES[fallbackCity] ? fallbackCity : 'dehradun';
  if (q.includes('mussoorie') || q.includes('landour') || q.includes('kempty')) return 'mussoorie';
  if (q.includes('rishikesh') || q.includes('tapovan') || q.includes('laxman jhula')) return 'rishikesh';
  if (q.includes('haridwar') || q.includes('har ki pauri')) return 'haridwar';
  if (q.includes('amsterdam')) return 'amsterdam_sandbox';
  if (q.includes('dehradun') || q.includes('rajpur') || q.includes('isbt') || q.includes('malsi') || q.includes('upes') || q.includes('bidholi')) return 'dehradun';
  return CITY_COORDINATES[fallbackCity] ? fallbackCity : 'dehradun';
}

async function geocodeCustomCity(qRaw, fetchImpl) {
  const q = String(qRaw || '').trim();
  if (!q || typeof fetchImpl !== 'function') return null;
  const key = q.toLowerCase();
  if (GEOCODE_CACHE.has(key)) return GEOCODE_CACHE.get(key);
  try {
    const res = await fetchImpl(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`, {
      headers: { 'User-Agent': 'DehradunJunction/2.0' }
    });
    if (!res.ok) return null;
    const arr = await res.json();
    const first = Array.isArray(arr) ? arr[0] : null;
    if (first && Number.isFinite(Number(first.lat)) && Number.isFinite(Number(first.lon))) {
      const geo = {
        label: String(first.display_name || q).split(',')[0].trim(),
        latitude: Number(first.lat),
        longitude: Number(first.lon),
        radius: 15,
        slug: 'dehradun'
      };
      GEOCODE_CACHE.set(key, geo);
      return geo;
    }
  } catch {}
  return null;
}

async function searchBookingDemandHotels({
  q = '',
  city = 'dehradun',
  checkin = '',
  checkout = '',
  adults = 2,
  rooms = 1,
  currency = 'INR',
  rows = 10,
  fetchImpl = global.fetch
} = {}) {
  const cfg = getBookingDemandConfig();
  const qStr = String(q || '').trim();
  const cityKey = inferCityFromQuery(qStr, String(city || 'dehradun').trim().toLowerCase());
  let loc = CITY_COORDINATES[cityKey] || CITY_COORDINATES.dehradun;
  const isKnownPreset = !qStr || ['mussoorie', 'rishikesh', 'haridwar', 'amsterdam', 'dehradun', 'landour', 'tapovan', 'rajpur', 'isbt', 'malsi', 'upes', 'bidholi'].some(k => qStr.toLowerCase().includes(k));
  if (cfg.isEnabled && qStr && !isKnownPreset) {
    const customGeo = await geocodeCustomCity(qStr, fetchImpl);
    if (customGeo) loc = customGeo;
  }

  const defs = defaultStayDates();
  const inStr = /^\d{4}-\d{2}-\d{2}$/.test(String(checkin || '')) ? checkin : defs.checkin;
  const outStr = /^\d{4}-\d{2}-\d{2}$/.test(String(checkout || '')) && checkout > inStr ? checkout : defs.checkout;
  const numAdults = Math.max(1, Math.min(8, Math.round(Number(adults) || 2)));
  const numRooms = Math.max(1, Math.min(4, Math.round(Number(rooms) || 1)));

  const cacheKey = `${cfg.provider}:${loc.label}:${qStr.toLowerCase()}:${inStr}:${outStr}:${numAdults}:${numRooms}:${currency}`;
  const cached = SEARCH_CACHE.get(cacheKey);
  if (cached && Date.now() - cached.ts < SEARCH_TTL_MS) {
    return { ...cached.payload, cached: true };
  }

  if (!cfg.isEnabled || typeof fetchImpl !== 'function') {
    const baseList = SANDBOX_HOTELS[cityKey] || SANDBOX_HOTELS.dehradun;
    const ql = qStr.toLowerCase();
    const filtered = ql
      ? baseList.filter(h => `${h.name} ${h.address}`.toLowerCase().includes(ql))
      : baseList;
    const chosen = filtered.length ? filtered : baseList;
    const hotels = chosen.map(h => ({
      id: h.id,
      name: h.name,
      address: h.address,
      reviewScore: h.reviewScore,
      price: h.price * numRooms,
      currency: 'INR',
      url: `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(qStr || loc.label)}&checkin=${inStr}&checkout=${outStr}&group_adults=${numAdults}&no_rooms=${numRooms}`,
      deepLinkUrl: null
    }));
    return {
      provider: 'local_sandbox',
      apiVersion: '3.3',
      query: qStr || loc.label,
      city: loc.label,
      checkin: inStr,
      checkout: outStr,
      adults: numAdults,
      rooms: numRooms,
      cached: false,
      hotels
    };
  }

  try {
    const validRows = Math.min(100, Math.max(10, Math.round((Number(rows) || 10) / 10) * 10));
    const searchBody = {
      booker: { country: 'in', platform: 'desktop' },
      checkin: inStr,
      checkout: outStr,
      guests: { number_of_adults: numAdults, number_of_rooms: numRooms },
      currency: String(currency || 'INR').toUpperCase(),
      rows: validRows,
      extras: ['extra_charges']
    };
    if (loc.cityId) searchBody.city = loc.cityId;
    else searchBody.coordinates = { latitude: loc.latitude, longitude: loc.longitude, radius: loc.radius };

    const res = await fetchImpl(`${cfg.baseUrl}/accommodations/search`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        'X-Affiliate-Id': String(cfg.affiliateId),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(searchBody)
    });
    if (!res.ok) {
      const txt = await res.text();
      throw new Error(`Booking.com Demand API v3.3 (${res.status}): ${txt.slice(0, 160)}`);
    }
    const json = await res.json();
    const rawList = Array.isArray(json?.data) ? json.data : [];
    const detailsMap = await fetchAccommodationDetailsMap(rawList.map(r => r.id).filter(Boolean), cfg, fetchImpl);

    const hotels = rawList.map(item => {
      const det = detailsMap.get(item.id) || {};
      const totalPrice = Number(item.price?.total ?? item.price?.book ?? 0);
      return {
        id: item.id,
        name: det.name || `Booking.com Property #${item.id}`,
        address: det.address || loc.label,
        reviewScore: det.reviewScore || null,
        photo: det.photo || null,
        price: Math.round(totalPrice),
        currency: item.currency?.booker || item.currency?.accommodation || 'INR',
        url: item.url || `https://www.booking.com/city/in/${loc.slug}.html`,
        deepLinkUrl: item.deep_link_url || null
      };
    });

    const payload = {
      provider: cfg.provider,
      apiVersion: '3.3',
      requestId: json.request_id || null,
      query: qStr || loc.label,
      city: loc.label,
      checkin: inStr,
      checkout: outStr,
      adults: numAdults,
      rooms: numRooms,
      cached: false,
      hotels
    };
    SEARCH_CACHE.set(cacheKey, { ts: Date.now(), payload });
    return payload;
  } catch (err) {
    logger.warn('Booking.com Demand API v3.3 search failed', { error: err.message });
    return {
      provider: 'booking_demand_fallback',
      apiVersion: '3.3',
      error: err.message,
      city: loc.label,
      checkin: inStr,
      checkout: outStr,
      adults: numAdults,
      rooms: numRooms,
      cached: false,
      hotels: []
    };
  }
}

module.exports = {
  getBookingDemandConfig,
  searchBookingDemandHotels,
  CITY_COORDINATES,
  inferCityFromQuery,
  geocodeCustomCity,
  defaultStayDates
};
