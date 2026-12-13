const { logger } = require('../../shared-config');

const FLIGHT_CACHE = new Map();
const LINK_CACHE = new Map();
const CACHE_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours per Travelpayouts Data API recommendation

const FALLBACK_DED_FLIGHTS = [
  { origin: 'DEL', destination: 'DED', airline: '6E', flight_number: '2145', price: 3250, transfers: 0, duration: 55, departure_at: '07:10' },
  { origin: 'DEL', destination: 'DED', airline: 'AI', flight_number: '2641', price: 3890, transfers: 0, duration: 60, departure_at: '13:20' },
  { origin: 'BOM', destination: 'DED', airline: '6E', flight_number: '5032', price: 5490, transfers: 0, duration: 135, departure_at: '09:45' },
  { origin: 'BLR', destination: 'DED', airline: '6E', flight_number: '6194', price: 6150, transfers: 0, duration: 165, departure_at: '11:30' },
  { origin: 'HYD', destination: 'DED', airline: '6E', flight_number: '418', price: 5790, transfers: 0, duration: 145, departure_at: '14:15' },
  { origin: 'AMD', destination: 'DED', airline: '6E', flight_number: '6421', price: 4950, transfers: 0, duration: 115, departure_at: '16:05' }
];

function getTravelpayoutsConfig() {
  const token = String(process.env.TRAVELPAYOUTS_TOKEN || '').trim();
  const marker = String(process.env.TRAVELPAYOUTS_MARKER || '').trim();
  const trs = String(process.env.TRAVELPAYOUTS_TRS || '').trim();
  return {
    token,
    marker,
    trs,
    isEnabled: Boolean(token),
    hasPartnerLinks: Boolean(token && marker && trs),
    provider: token ? 'travelpayouts' : 'local_sandbox'
  };
}

function buildAviasalesSearchUrl(relOrRoute, marker = '') {
  const pathPart = String(relOrRoute || '/').startsWith('/') ? relOrRoute : `/search/${relOrRoute}`;
  const base = `https://www.aviasales.com${pathPart}`;
  if (!marker) return base;
  const sep = base.includes('?') ? '&' : '?';
  return `${base}${sep}marker=${encodeURIComponent(marker)}`;
}

function normalizeIata(code, fallback = 'DED') {
  const cleaned = String(code || '').trim().toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3);
  return cleaned.length === 3 ? cleaned : fallback;
}

async function fetchDehradunFlights({
  origin = 'DEL',
  destination = 'DED',
  departureAt = '',
  direct = false,
  currency = 'inr',
  limit = 10,
  fetchImpl = global.fetch
} = {}) {
  const cfg = getTravelpayoutsConfig();
  const orig = normalizeIata(origin, 'DEL');
  const dest = normalizeIata(destination, 'DED');
  const depMonth = /^\d{4}-\d{2}(-\d{2})?$/.test(String(departureAt || '').trim())
    ? String(departureAt).trim()
    : new Date().toISOString().slice(0, 7);
  const cacheKey = `${orig}:${dest}:${depMonth}:${Boolean(direct)}:${currency}`;

  const cached = FLIGHT_CACHE.get(cacheKey);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return { ...cached.payload, cached: true };
  }

  if (!cfg.isEnabled || typeof fetchImpl !== 'function') {
    const depDateCompact = depMonth.length === 10
      ? `${depMonth.slice(8, 10)}${depMonth.slice(5, 7)}`
      : `15${depMonth.slice(5, 7)}`;
    const matching = FALLBACK_DED_FLIGHTS.filter(f => (f.origin === orig && f.destination === dest) || (f.origin === dest && f.destination === orig));
    const baseList = matching.length ? matching : [
      { origin: orig, destination: dest, airline: '6E', flight_number: '2145', price: orig === 'DEL' || dest === 'DEL' ? 3290 : 5490, transfers: 0, duration: 110, departure_at: `${depMonth.slice(0, 7)}-15T09:15:00+05:30` }
    ];
    const flights = baseList.map(f => ({
      origin: orig,
      destination: dest,
      airline: f.airline,
      flightNumber: `${f.airline}-${f.flight_number}`,
      price: f.price,
      currency: 'INR',
      transfers: f.transfers,
      durationMin: f.duration,
      departureAt: f.departure_at.includes('T') ? f.departure_at : `${depMonth.slice(0, 7)}-15T${f.departure_at}:00+05:30`,
      bookingUrl: buildAviasalesSearchUrl(`/search/${orig}${depDateCompact}${dest}1`, cfg.marker)
    }));
    return {
      provider: 'local_sandbox',
      markerConfigured: Boolean(cfg.marker),
      cached: false,
      origin: orig,
      destination: dest,
      departureAt: depMonth,
      flights
    };
  }

  const params = new URLSearchParams({
    origin: orig,
    destination: dest,
    departure_at: depMonth,
    one_way: 'true',
    currency: String(currency || 'inr').toLowerCase(),
    sorting: 'price',
    direct: direct ? 'true' : 'false',
    limit: String(Math.max(1, Math.min(20, Number(limit) || 10))),
    market: 'in'
  });

  try {
    const res = await fetchImpl(`https://api.travelpayouts.com/aviasales/v3/prices_for_dates?${params.toString()}`, {
      method: 'GET',
      headers: {
        'X-Access-Token': cfg.token,
        'Accept-Encoding': 'gzip, deflate'
      }
    });
    if (!res.ok) {
      const errTxt = await res.text();
      throw new Error(`Travelpayouts API error (${res.status}): ${errTxt.slice(0, 140)}`);
    }
    const json = await res.json();
    const rawList = Array.isArray(json?.data) ? json.data : [];
    const flights = rawList.map(item => ({
      origin: item.origin || orig,
      destination: item.destination || dest,
      airline: item.airline || 'IN',
      flightNumber: item.flight_number ? `${item.airline || ''}-${item.flight_number}` : (item.airline || 'Flight'),
      price: Math.round(Number(item.price) || 0),
      currency: String(json.currency || 'inr').toUpperCase(),
      transfers: Number(item.transfers || 0),
      durationMin: Number(item.duration_to || item.duration || 0),
      departureAt: item.departure_at || depMonth,
      bookingUrl: buildAviasalesSearchUrl(item.link || `/search/${orig}${dest}1`, cfg.marker)
    }));
    const payload = {
      provider: 'travelpayouts',
      markerConfigured: Boolean(cfg.marker),
      cached: false,
      origin: orig,
      destination: dest,
      departureAt: depMonth,
      flights
    };
    FLIGHT_CACHE.set(cacheKey, { ts: Date.now(), payload });
    return payload;
  } catch (err) {
    logger.warn('Travelpayouts flight query failed, falling back cleanly', { error: err.message });
    return {
      provider: 'travelpayouts_fallback',
      error: err.message,
      markerConfigured: Boolean(cfg.marker),
      cached: false,
      origin: orig,
      destination: dest,
      departureAt: depMonth,
      flights: []
    };
  }
}

async function createPartnerLinks({ urls = [], subId = 'dehradun_junction', shorten = false, fetchImpl = global.fetch } = {}) {
  const cfg = getTravelpayoutsConfig();
  const cleanUrls = (Array.isArray(urls) ? urls : [urls])
    .map(u => String(u || '').trim())
    .filter(u => /^https?:\/\//i.test(u))
    .slice(0, 10);

  if (!cleanUrls.length) return { provider: cfg.provider, links: [] };

  const cacheKey = `${cfg.marker}:${cfg.trs}:${subId}:${shorten}:${cleanUrls.join('|')}`;
  const cached = LINK_CACHE.get(cacheKey);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return { ...cached.payload, cached: true };
  }

  if (!cfg.hasPartnerLinks || typeof fetchImpl !== 'function') {
    const links = cleanUrls.map(url => ({
      url,
      partnerUrl: url.includes('aviasales.com') && cfg.marker
        ? `${url}${url.includes('?') ? '&' : '?'}marker=${encodeURIComponent(cfg.marker)}`
        : url,
      monetized: Boolean(url.includes('aviasales.com') && cfg.marker)
    }));
    return { provider: cfg.provider, monetizedApi: false, links };
  }

  try {
    const res = await fetchImpl('https://api.travelpayouts.com/links/v1/create', {
      method: 'POST',
      headers: {
        'X-Access-Token': cfg.token,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        trs: Number(cfg.trs) || cfg.trs,
        marker: Number(cfg.marker) || cfg.marker,
        shorten: Boolean(shorten),
        links: cleanUrls.map(url => ({ url, sub_id: String(subId || 'dehradun_junction').slice(0, 40) }))
      })
    });
    if (!res.ok) {
      const txt = await res.text();
      throw new Error(`Partner Links API (${res.status}): ${txt.slice(0, 140)}`);
    }
    const json = await res.json();
    const rawLinks = Array.isArray(json?.result?.links) ? json.result.links : [];
    const links = cleanUrls.map((url, idx) => {
      const matched = rawLinks.find(r => r.url === url) || rawLinks[idx] || {};
      return {
        url,
        partnerUrl: matched.partner_url || url,
        monetized: Boolean(matched.partner_url)
      };
    });
    const payload = { provider: 'travelpayouts', monetizedApi: true, links };
    LINK_CACHE.set(cacheKey, { ts: Date.now(), payload });
    return payload;
  } catch (err) {
    logger.warn('Travelpayouts partner link API failed', { error: err.message });
    return {
      provider: 'travelpayouts_fallback',
      monetizedApi: false,
      error: err.message,
      links: cleanUrls.map(url => ({ url, partnerUrl: url, monetized: false }))
    };
  }
}

module.exports = {
  getTravelpayoutsConfig,
  fetchDehradunFlights,
  createPartnerLinks,
  buildAviasalesSearchUrl
};
