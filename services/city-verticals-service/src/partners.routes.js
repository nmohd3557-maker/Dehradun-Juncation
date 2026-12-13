const { uid } = require('../../../packages/db/src/db');
const { BadRequestError, ForbiddenError, NotFoundError } = require('../../api-gateway/src/core/appError');
const { requireAuth, requireAdmin, requireSelfOrAdmin } = require('../../api-gateway/src/middleware/authMiddleware');
const { NODES } = require('../../mobility-service/src/mapEngine');

const VALID_PARTNER_CATEGORIES = new Set(['hotel', 'pg', 'rental', 'bus', 'helicopter', 'train']);

const DEFAULT_IMAGES = {
  hotel: '/assets/hub/travel_hotel.svg',
  pg: '/assets/hub/campus_uni.svg',
  rental: '/assets/hub/travel_bus.svg',
  bus: '/assets/hub/travel_bus.svg',
  helicopter: '/assets/hub/travel_heli.svg',
  train: '/assets/hub/travel_train.svg'
};

function sanitizePartnerRecord(item, actorId, isAdmin) {
  if (isAdmin || (actorId && item.ownerId === actorId)) return item;
  return { ...item, gstOrRegNo: undefined };
}

function getApprovedPartnerItems(db) {
  const all = Array.isArray(db?.data?.partnerListings) ? db.data.partnerListings : [];
  return all.filter(item => item.status === 'approved' && item.available !== false);
}

function mapPartnerToTravelOption(item) {
  const durLabels = {
    hotel: 'Verified Partner Room',
    bus: 'Direct Partner Route',
    helicopter: 'DGCA Charter / Joyride',
    train: 'IRCTC B2B Assisted Desk'
  };
  const defTypes = {
    hotel: 'Budget Family',
    bus: 'AC Hill Bus',
    helicopter: 'Char Dham Heli',
    train: 'Chair Car (CC)'
  };
  return {
    id: item.id,
    operator: `${item.businessName} ✓`,
    route: `${item.area} • ${item.contactPhone || 'Verified Partner'}`,
    dep: item.timingsOrRule || (item.category === 'hotel' ? '24x7 Check-in' : 'Scheduled Departure'),
    dur: durLabels[item.category] || 'Verified Partner',
    price: item.price,
    seatsLeft: item.unitsAvailable,
    type: item.categorySubtype || defTypes[item.category] || 'Standard',
    isPartnerListing: true,
    partnerOwnerId: item.ownerId,
    amenities: item.amenities || []
  };
}

function mapPartnerToPgOption(item) {
  return {
    id: item.id,
    depositOptionId: item.id,
    name: `${item.businessName} ✓`,
    belt: item.area || 'Bidholi / UPES',
    gender: item.categorySubtype || 'Co-ed',
    rentMonthly: item.price,
    tokenAmount: item.tokenAmount || 1000,
    roomTypes: `${item.unitsAvailable} bed(s)/room(s) open • ${item.timingsOrRule || 'Verified Partner'}`,
    amenities: item.amenities?.length ? item.amenities : ['Wi-Fi', 'Verified Partner', 'Direct Owner'],
    nodeId: item.nodeId || 'n_station',
    isPartnerListing: true
  };
}

function mapPartnerToRentalOption(item) {
  return {
    id: item.id,
    name: `${item.businessName} ✓`,
    category: item.categorySubtype || 'Scooty',
    hub: item.area || 'Dehradun Hub',
    nodeId: item.nodeId || 'n_station',
    hourlyPrice: item.hourlyPrice || Math.max(49, Math.round(item.price * 0.18)),
    dailyPrice: item.price,
    deposit: item.deposit || 1500,
    mileage: `${item.unitsAvailable} unit(s) ready • ${item.timingsOrRule || 'Helmet Included'}`,
    image: DEFAULT_IMAGES.rental,
    isPartnerListing: true
  };
}

function getApprovedPartnerCatalogOverrides(db) {
  const approved = getApprovedPartnerItems(db);
  return {
    hotels: approved.filter(x => x.category === 'hotel').map(mapPartnerToTravelOption),
    buses: approved.filter(x => x.category === 'bus').map(mapPartnerToTravelOption),
    helicopters: approved.filter(x => x.category === 'helicopter').map(mapPartnerToTravelOption),
    trains: approved.filter(x => x.category === 'train').map(mapPartnerToTravelOption),
    pgs: approved.filter(x => x.category === 'pg').map(mapPartnerToPgOption),
    rentals: approved.filter(x => x.category === 'rental').map(mapPartnerToRentalOption)
  };
}

function findApprovedPartnerListing(db, category, id) {
  return getApprovedPartnerItems(db).find(x => x.id === id && x.category === category) || null;
}

function registerPartnerRoutes(router, { db, broadcast }) {
  router.get('/partners/listings', (ctx) => {
    const { query, json } = ctx;
    const category = String(query.get('category') || 'all').toLowerCase();
    const mine = query.get('mine') === '1';
    const actorId = ctx.user?.userId || null;
    const isAdmin = ctx.user?.role === 'admin';

    const list = (db.data.partnerListings || []).filter(item => {
      if (category !== 'all' && item.category !== category) return false;
      if (mine) return Boolean(actorId && item.ownerId === actorId);
      if (isAdmin || (actorId && item.ownerId === actorId)) return true;
      return item.status === 'approved';
    }).map(item => sanitizePartnerRecord(item, actorId, isAdmin));

    json({ listings: list });
  });

  router.post('/partners/listings', (ctx) => {
    const actor = requireAuth(ctx);
    const { body, json } = ctx;
    const targetOwnerId = body.userId || actor.userId;
    requireSelfOrAdmin(ctx, targetOwnerId);

    const user = db.data.users.find(u => u.id === targetOwnerId);
    if (!user) throw new NotFoundError('User account not found.');

    const category = String(body.category || '').trim().toLowerCase();
    if (!VALID_PARTNER_CATEGORIES.has(category)) {
      throw new BadRequestError('Partner category must be hotel, pg, rental, bus, helicopter, or train.');
    }

    const businessName = String(body.businessName || '').trim().slice(0, 90);
    const area = String(body.area || '').trim().slice(0, 80);
    const price = Math.round(Number(body.price));
    if (businessName.length < 3 || area.length < 2 || !Number.isFinite(price) || price < 40) {
      throw new BadRequestError('Business name, Dehradun area/belt, and valid base price (>= ₹40) are required.');
    }

    const unitsAvailable = Math.max(1, Math.min(200, Math.round(Number(body.unitsAvailable) || 5)));
    const isAdmin = actor.role === 'admin';
    const amenitiesRaw = Array.isArray(body.amenities)
      ? body.amenities
      : String(body.amenities || '').split(',').map(s => s.trim()).filter(Boolean);

    const listing = {
      id: uid('ptl'),
      ownerId: user.id,
      ownerName: user.name,
      contactPhone: String(body.contactPhone || user.phone || '').replace(/[^0-9+ -]/g, '').slice(0, 18) || user.phone,
      category,
      categorySubtype: String(body.categorySubtype || '').trim().slice(0, 40) || (
        category === 'hotel' ? 'Budget Family'
          : category === 'pg' ? 'Co-ed'
            : category === 'rental' ? 'Scooty'
              : category === 'helicopter' ? 'Char Dham Heli'
                : category === 'train' ? 'Chair Car (CC)'
                  : 'AC Hill Bus'
      ),
      businessName,
      area,
      nodeId: typeof body.nodeId === 'string' && NODES[body.nodeId] ? body.nodeId : 'n_station',
      price,
      hourlyPrice: category === 'rental' ? Math.max(40, Math.round(Number(body.hourlyPrice) || price * 0.18)) : null,
      tokenAmount: category === 'pg' ? Math.max(200, Math.round(Number(body.tokenAmount) || 1000)) : null,
      deposit: category === 'rental' ? Math.max(0, Math.round(Number(body.deposit) || 1500)) : null,
      unitsAvailable,
      timingsOrRule: String(body.timingsOrRule || (category === 'hotel' ? '24x7 Check-in • ID Required' : category === 'pg' ? 'Meals + Wi-Fi Included' : category === 'rental' ? '2 Helmets + DL Mandatory' : 'Daily Departure')).trim().slice(0, 90),
      gstOrRegNo: String(body.gstOrRegNo || '').trim().toUpperCase().slice(0, 30),
      amenities: amenitiesRaw.slice(0, 8),
      description: String(body.description || `${businessName} verified local partner in ${area}, Dehradun.`).trim().slice(0, 240),
      status: isAdmin ? 'approved' : 'pending_review',
      verified: isAdmin,
      available: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    if (!Array.isArray(db.data.partnerListings)) db.data.partnerListings = [];
    db.data.partnerListings.unshift(listing);
    db.save();
    broadcast('partners_updated', { partnerListings: db.data.partnerListings });
    json({ listing }, 201);
  });

  router.patch('/partners/listings/:id', (ctx) => {
    const { params, body, json } = ctx;
    const item = (db.data.partnerListings || []).find(x => x.id === params.id);
    if (!item) throw new NotFoundError('Partner listing not found.');
    requireSelfOrAdmin(ctx, item.ownerId);

    if (body.price !== undefined) {
      const nextPrice = Math.round(Number(body.price));
      if (!Number.isFinite(nextPrice) || nextPrice < 40) throw new BadRequestError('Valid price (>= ₹40) is required.');
      item.price = nextPrice;
    }
    if (body.hourlyPrice !== undefined && item.category === 'rental') {
      const nextHourly = Math.round(Number(body.hourlyPrice));
      if (Number.isFinite(nextHourly) && nextHourly >= 40) item.hourlyPrice = nextHourly;
    }
    if (body.unitsAvailable !== undefined) {
      const nextUnits = Math.round(Number(body.unitsAvailable));
      if (!Number.isFinite(nextUnits) || nextUnits < 0 || nextUnits > 200) {
        throw new BadRequestError('unitsAvailable must be between 0 and 200.');
      }
      item.unitsAvailable = nextUnits;
    }
    if (typeof body.available === 'boolean') item.available = body.available;
    if (typeof body.timingsOrRule === 'string' && body.timingsOrRule.trim()) {
      item.timingsOrRule = body.timingsOrRule.trim().slice(0, 90);
    }
    item.updatedAt = new Date().toISOString();

    db.save();
    broadcast('partners_updated', { partnerListings: db.data.partnerListings });
    json({ listing: item });
  });

  router.patch('/partners/listings/:id/verify', (ctx) => {
    requireAdmin(ctx);
    const { params, body, json } = ctx;
    const item = (db.data.partnerListings || []).find(x => x.id === params.id);
    if (!item) throw new NotFoundError('Partner listing not found.');

    const decision = String(body.status || (body.verified === false ? 'rejected' : 'approved')).toLowerCase();
    if (!['approved', 'rejected', 'pending_review'].includes(decision)) {
      throw new BadRequestError('Status must be approved, rejected, or pending_review.');
    }
    item.status = decision;
    item.verified = decision === 'approved';
    item.updatedAt = new Date().toISOString();

    db.save();
    broadcast('partners_updated', { partnerListings: db.data.partnerListings });
    json({ listing: item });
  });
}

module.exports = {
  registerPartnerRoutes,
  getApprovedPartnerCatalogOverrides,
  findApprovedPartnerListing
};
