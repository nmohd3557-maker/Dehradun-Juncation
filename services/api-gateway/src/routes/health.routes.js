const { NODES, EDGES, MAP_FEATURES, CARPOOL_HUBS, getLandmarks } = require('../../../mobility-service/src/mapEngine');
const { VEHICLE_TYPES, MAX_RADIUS_KM } = require('../../../mobility-service/src/pricingEngine');
const { PLACE_CATEGORIES, VISITOR_ESSENTIALS, DEHRADUN_PLACES, EXPLORE_ITINERARIES } = require('../../../city-verticals-service/src/placesCatalog');
const { HOSPITALS, COLLEGES, CONNECTED_HUBS, TRAVEL_CATALOG } = require('../../../travel-supply-service/src/superAppCatalog');
const cityHubCatalog = require('../../../city-verticals-service/src/cityHubCatalog');
const medicalCareCatalog = require('../../../city-verticals-service/src/medicalCareCatalog');
const studentHubCatalog = require('../../../city-verticals-service/src/studentHubCatalog');
const explorePropertyCatalog = require('../../../city-verticals-service/src/explorePropertyCatalog');
const travelPlusCatalog = require('../../../travel-supply-service/src/travelPlusCatalog');
const carpoolExtraCatalog = require('../../../mobility-service/src/carpoolExtraCatalog');
const { getPaymentProvider, getNotificationProvider, getTravelpayoutsConfig, getBookingDemandConfig, getHotelbedsConfig } = require('../../../../packages/integrations');
const { getApprovedPartnerCatalogOverrides } = require('../../../city-verticals-service/src/partners.routes');
const { sanitizeBootstrapForUser } = require('../core/sanitizer');

function registerHealthRoutes(router, { db, sseHub }) {
  router.get('/health', ({ json }) => {
    json({
      status: 'ok', service: 'dehradun-junction-api', maxRadiusKm: MAX_RADIUS_KM,
      dbEngine: typeof db.getEngineName === 'function' ? db.getEngineName() : 'sqlite_wal',
      uptimeSec: Math.round(process.uptime()), sseClients: sseHub.count(),
      providers: {
        payment: getPaymentProvider(),
        sms: getNotificationProvider(),
        maps: process.env.MAPS_PROVIDER || 'osm_local',
        travelpayouts: getTravelpayoutsConfig().provider,
        bookingDemand: getBookingDemandConfig().provider,
        hotelbeds: getHotelbedsConfig().provider
      },
      stats: {
        users: db.data.users.length, drivers: db.data.drivers.length,
        rides: db.data.rides.length, carpools: db.data.carpools.length, places: DEHRADUN_PLACES.length
      }
    });
  });

  router.get('/events', ({ req, res }) => { sseHub.subscribe(req, res); });

  router.get('/places', ({ query, json }) => {
    const cat = query.get('category') || 'all';
    const q = (query.get('q') || '').trim().toLowerCase();
    const list = DEHRADUN_PLACES.filter(p => {
      if (cat !== 'all' && p.category !== cat) return false;
      if (q && !`${p.name} ${p.area} ${p.description} ${p.highlights.join(' ')}`.toLowerCase().includes(q)) return false;
      return true;
    });
    json({ maxRadiusKm: MAX_RADIUS_KM, categories: PLACE_CATEGORIES, visitorEssentials: VISITOR_ESSENTIALS, places: list });
  });

  router.get('/bootstrap', (ctx) => {
    const partnerCatalog = getApprovedPartnerCatalogOverrides(db);
    const catalogs = {
      serviceArea: { city: 'Dehradun', hub: 'Dehradun Junction', maxRadiusKm: MAX_RADIUS_KM },
      map: { nodes: NODES, edges: EDGES, landmarks: getLandmarks(), features: MAP_FEATURES },
      vehicleTypes: VEHICLE_TYPES, carpoolHubs: CARPOOL_HUBS,
      placeCategories: PLACE_CATEGORIES, visitorEssentials: VISITOR_ESSENTIALS, places: DEHRADUN_PLACES, itineraries: EXPLORE_ITINERARIES,
      hospitals: HOSPITALS, colleges: COLLEGES, connectedHubs: CONNECTED_HUBS,
      travelCatalog: {
        ...TRAVEL_CATALOG,
        bus: [...TRAVEL_CATALOG.bus, ...partnerCatalog.buses],
        train: [...TRAVEL_CATALOG.train, ...partnerCatalog.trains],
        helicopter: [...TRAVEL_CATALOG.helicopter, ...partnerCatalog.helicopters],
        hotel: [...TRAVEL_CATALOG.hotel, ...partnerCatalog.hotels]
      },
      carpoolExtra: carpoolExtraCatalog,
      cityHubCatalog: {
        rentals: [...cityHubCatalog.RENTAL_FLEET, ...partnerCatalog.rentals],
        vikramRoutes: cityHubCatalog.VIKRAM_ROUTES,
        studentPasses: cityHubCatalog.STUDENT_PASSES,
        studentAddons: cityHubCatalog.STUDENT_ADDONS,
        medicalExtra: cityHubCatalog.MEDICAL_EXTRA,
        medicalCare: medicalCareCatalog,
        studentHub: {
          ...studentHubCatalog,
          PG_HOSTELS_LIST: [...studentHubCatalog.PG_HOSTELS_LIST, ...partnerCatalog.pgs]
        },
        exploreExtra: {
          adventures: explorePropertyCatalog.ADVENTURE_ACTIVITIES,
          camping: explorePropertyCatalog.CAMPING_STAYS,
          treksAndPermits: explorePropertyCatalog.TREKS_AND_PERMITS,
          charDhamPlan: explorePropertyCatalog.CHARDHAM_ITINERARY
        },
        propertyExtra: {
          circleRates: explorePropertyCatalog.DEHRADUN_CIRCLE_RATES,
          stampDutyRules: explorePropertyCatalog.STAMP_DUTY_RULES
        },
        travelPlus: travelPlusCatalog,
        shiftingFleet: cityHubCatalog.SHIFTING_FLEET,
        foodAndBazaars: cityHubCatalog.FOOD_AND_BAZAARS,
        liveAlerts: cityHubCatalog.LIVE_UTTARAKHAND_ALERTS
      }
    };
    ctx.json(sanitizeBootstrapForUser(db.data, ctx.user, catalogs));
  });
}

module.exports = { registerHealthRoutes };
