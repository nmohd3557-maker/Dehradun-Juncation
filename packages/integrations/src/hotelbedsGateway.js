const crypto = require('crypto');
const { logger } = require('../../shared-config');
const {
  CITY_COORDINATES,
  inferCityFromQuery,
  geocodeCustomCity,
  defaultStayDates
} = require('./bookingDemandGateway');

const SEARCH_CACHE = new Map();
const SEARCH_TTL_MS = 10 * 60 * 1000;

function getHotelbedsConfig() {
  const apiKey = String(process.env.HOTELBEDS_API_KEY || '').trim();
  const secret = String(process.env.HOTELBEDS_SECRET || '').trim();
  const envRaw = String(process.env.HOTELBEDS_ENV || 'test').trim().toLowerCase();
  const env = envRaw === 'production' || envRaw === 'live' ? 'production' : 'test';
  const baseUrl = env === 'production'
    ? 'https://api.hotelbeds.com'
    : 'https://api.test.hotelbeds.com';
  const isEnabled = Boolean(apiKey && secret);
  return {
    apiKey,
    hasSecret: Boolean(secret),
    missingSecret: Boolean(apiKey && !secret),
    env,
    baseUrl,
    isEnabled,
    provider: isEnabled ? `hotelbeds_${env}` : 'local_sandbox'
  };
}

/**
 * Generates Hotelbeds APItude SHA-256 signature header: SHA256(apiKey + secret + unixTimestampSec).
 */
function buildHotelbedsSignature(apiKey, secret, timestampSec = Math.floor(Date.now() / 1000)) {
  return crypto
    .createHash('sha256')
    .update(`${String(apiKey)}${String(secret)}${String(timestampSec)}`)
    .digest('hex');
}

function formatHotelbedsEntry(h, loc, inStr, outStr, numAdults, numRooms, fallbackCurrency) {
  const firstRoom = Array.isArray(h.rooms) ? h.rooms[0] : null;
  const firstRate = Array.isArray(firstRoom?.rates) ? firstRoom.rates[0] : null;
  const rawPrice = Number(firstRate?.sellingRate ?? firstRate?.net ?? h.minRate ?? 0);
  const curr = String(h.currency || fallbackCurrency || 'INR').toUpperCase();
  const metaParts = [h.zoneName || h.destinationName || loc.label, h.categoryName, firstRate?.boardName].filter(Boolean);
  return {
    id: h.code,
    name: h.name || `Hotelbeds Property #${h.code}`,
    address: metaParts.join(' • '),
    reviewScore: null,
    price: Math.round(rawPrice),
    currency: curr,
    rateKey: firstRate?.rateKey || null,
    rateType: firstRate?.rateType || null,
    url: `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(`${h.name || ''} ${loc.label}`.trim())}&checkin=${inStr}&checkout=${outStr}&group_adults=${numAdults}&no_rooms=${numRooms}`,
    deepLinkUrl: null
  };
}

/**
 * Searches Hotelbeds APItude `/hotel-api/1.0/hotels` by city preset or geocoded coordinates.
 */
async function searchHotelbedsHotels({
  q = '',
  city = 'dehradun',
  checkin = '',
  checkout = '',
  adults = 2,
  rooms = 1,
  currency = 'INR',
  maxHotels = 15,
  fetchImpl = global.fetch
} = {}) {
  const cfg = getHotelbedsConfig();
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

  const cacheKey = `${cfg.provider}:${loc.label}:${qStr.toLowerCase()}:${inStr}:${outStr}:${numAdults}:${numRooms}`;
  const cached = SEARCH_CACHE.get(cacheKey);
  if (cached && Date.now() - cached.ts < SEARCH_TTL_MS) {
    return { ...cached.payload, cached: true };
  }

  if (!cfg.isEnabled || typeof fetchImpl !== 'function') {
    return null;
  }

  try {
    const signature = buildHotelbedsSignature(cfg.apiKey, process.env.HOTELBEDS_SECRET);
    const body = {
      stay: { checkIn: inStr, checkOut: outStr },
      occupancies: [{ rooms: numRooms, adults: numAdults, children: 0 }],
      geolocation: {
        latitude: loc.latitude,
        longitude: loc.longitude,
        radius: Math.max(10, Math.min(100, Number(loc.radius) || 20)),
        unit: 'km'
      },
      filter: { maxHotels: Math.max(5, Math.min(30, Number(maxHotels) || 15)) }
    };

    const res = await fetchImpl(`${cfg.baseUrl}/hotel-api/1.0/hotels`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'Api-key': cfg.apiKey,
        'X-Signature': signature
      },
      body: JSON.stringify(body)
    });

    if (!res.ok) {
      const txt = await res.text();
      throw new Error(`Hotelbeds APItude (${res.status}): ${txt.slice(0, 160)}`);
    }

    const json = await res.json();
    const rawList = Array.isArray(json?.hotels?.hotels) ? json.hotels.hotels : [];
    const hotels = rawList.map(h => formatHotelbedsEntry(h, loc, inStr, outStr, numAdults, numRooms, currency));

    const payload = {
      provider: cfg.provider,
      apiVersion: '1.0',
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
    logger.warn('Hotelbeds APItude search failed', { error: err.message });
    return {
      provider: 'hotelbeds_fallback',
      apiVersion: '1.0',
      error: err.message,
      query: qStr || loc.label,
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
  getHotelbedsConfig,
  buildHotelbedsSignature,
  searchHotelbedsHotels
};
