const { uid } = require('../../../packages/db/src/db');
const { BadRequestError, NotFoundError } = require('../../api-gateway/src/core/appError');
const { requireAuth, requireSelfOrAdmin } = require('../../api-gateway/src/middleware/authMiddleware');
const { NODES } = require('../../mobility-service/src/mapEngine');

const VALID_LISTING_TYPES = new Set(['rent', 'sale']);
const VALID_PROPERTY_TYPES = new Set(['flat', 'property', 'land', 'shop']);

const TYPE_IMAGE_MAP = {
  flat: '/assets/properties/prop_flat.svg',
  property: '/assets/properties/prop_villa.svg',
  land: '/assets/properties/prop_land.svg',
  shop: '/assets/properties/prop_shop.svg'
};

function formatPriceLabel(listingType, price) {
  if (listingType === 'rent') return `₹${price.toLocaleString('en-IN')} / month`;
  if (price >= 10000000) return `₹${(price / 10000000).toFixed(2).replace(/\.00$/, '')} Cr`;
  if (price >= 100000) return `₹${(price / 100000).toFixed(1).replace(/\.0$/, '')} Lakh`;
  return `₹${price.toLocaleString('en-IN')}`;
}

function registerPropertyRoutes(router, { db, broadcast }) {
  router.get('/properties', ({ query, json }) => {
    const listingType = (query.get('listingType') || 'all').toLowerCase();
    const propertyType = (query.get('propertyType') || 'all').toLowerCase();
    const q = (query.get('q') || '').trim().toLowerCase();

    const list = (db.data.properties || []).filter(p => {
      if (listingType !== 'all' && p.listingType !== listingType) return false;
      if (propertyType !== 'all' && p.propertyType !== propertyType) return false;
      if (q && !`${p.title} ${p.area} ${p.spec} ${p.description}`.toLowerCase().includes(q)) return false;
      return true;
    });
    json({ properties: list });
  });

  router.post('/properties', (ctx) => {
    const actor = requireAuth(ctx);
    const { body, json } = ctx;
    const targetOwnerId = body.userId || actor.userId;
    requireSelfOrAdmin(ctx, targetOwnerId);

    const user = db.data.users.find(u => u.id === targetOwnerId);
    if (!user) throw new NotFoundError('User account not found.');

    const listingType = String(body.listingType || '').toLowerCase();
    const propertyType = String(body.propertyType || '').toLowerCase();
    if (!VALID_LISTING_TYPES.has(listingType)) throw new BadRequestError('Listing type must be rent or sale.');
    if (!VALID_PROPERTY_TYPES.has(propertyType)) throw new BadRequestError('Property type must be flat, property, land, or shop.');

    const title = String(body.title || '').trim().slice(0, 90);
    const area = String(body.area || '').trim().slice(0, 80);
    const price = Math.round(Number(body.price));
    if (!title || !area || !Number.isFinite(price) || price < 1000) {
      throw new BadRequestError('Title, Dehradun locality/area, and valid price (>= ₹1,000) are required.');
    }

    const nodeId = typeof body.nodeId === 'string' && NODES[body.nodeId] ? body.nodeId : 'n_connaught';
    const listing = {
      id: uid('prop'),
      ownerId: user.id,
      title,
      listingType,
      propertyType,
      area,
      nodeId,
      distanceFromStation: 'Dehradun & Nearby Zone',
      price,
      priceLabel: formatPriceLabel(listingType, price),
      areaSize: String(body.areaSize || '1,000 sq.ft').trim().slice(0, 40),
      spec: String(body.spec || `${propertyType.toUpperCase()} • Direct Owner`).trim().slice(0, 70),
      verifiedBadge: 'Direct Owner Listing',
      furnishing: String(body.furnishing || 'Ready to Inspect').trim().slice(0, 40),
      visitTimings: 'Daily: 10:00 AM – 6:30 PM',
      ownerName: user.name,
      ownerPhone: user.phone,
      highlights: [area, listingType === 'rent' ? 'Available for Rent' : 'Available for Sale', 'Dehradun Local'],
      description: String(body.description || `${title} available for ${listingType} in ${area}, Dehradun.`).trim().slice(0, 260),
      imageUrl: TYPE_IMAGE_MAP[propertyType] || '/assets/properties/prop_flat.svg',
      createdAt: new Date().toISOString()
    };

    if (!Array.isArray(db.data.properties)) db.data.properties = [];
    db.data.properties.unshift(listing);
    db.save();
    broadcast('properties_updated', { properties: db.data.properties });
    json({ property: listing }, 201);
  });

  router.post('/properties/:id/inquire', (ctx) => {
    const actor = requireAuth(ctx);
    const { params, body, json } = ctx;
    const prop = (db.data.properties || []).find(p => p.id === params.id);
    if (!prop) throw new NotFoundError('Property listing not found.');

    const targetUserId = body.userId || actor.userId;
    requireSelfOrAdmin(ctx, targetUserId);
    const user = db.data.users.find(u => u.id === targetUserId);
    if (!user) throw new NotFoundError('User account not found.');

    const inquiry = {
      id: uid('pinq'),
      propertyId: prop.id,
      propertyTitle: prop.title,
      propertyArea: prop.area,
      listingType: prop.listingType,
      priceLabel: prop.priceLabel,
      userId: user.id,
      userName: user.name,
      userPhone: user.phone,
      visitDate: body.visitDate || new Date().toISOString().slice(0, 10),
      visitTime: body.visitTime || '11:00',
      note: String(body.note || 'Interested in site visit & owner discussion.').trim().slice(0, 180),
      status: 'scheduled',
      createdAt: new Date().toISOString()
    };

    if (!Array.isArray(db.data.propertyInquiries)) db.data.propertyInquiries = [];
    db.data.propertyInquiries.unshift(inquiry);
    db.save();
    broadcast('properties_updated', { properties: db.data.properties, propertyInquiries: db.data.propertyInquiries });
    json({ inquiry }, 201);
  });

  router.post('/properties/inquiries/:id/cancel', (ctx) => {
    requireAuth(ctx);
    const { params, json } = ctx;
    const inq = (db.data.propertyInquiries || []).find(x => x.id === params.id);
    if (!inq) throw new NotFoundError('Property site visit inquiry not found.');
    requireSelfOrAdmin(ctx, inq.userId);
    inq.status = 'cancelled';
    inq.cancelledAt = new Date().toISOString();
    db.save();
    broadcast('properties_updated', { properties: db.data.properties, propertyInquiries: db.data.propertyInquiries });
    json({ inquiry: inq });
  });

  router.patch('/properties/:id/status', (ctx) => {
    requireAuth(ctx);
    const { params, body, json } = ctx;
    const prop = (db.data.properties || []).find(p => p.id === params.id);
    if (!prop) throw new NotFoundError('Property listing not found.');
    if (prop.ownerId) requireSelfOrAdmin(ctx, prop.ownerId);

    const status = String(body.status || '').toLowerCase();
    if (!['available', 'rented', 'sold'].includes(status)) {
      throw new BadRequestError('Status must be available, rented, or sold.');
    }
    prop.status = status;
    prop.updatedAt = new Date().toISOString();
    db.save();
    broadcast('properties_updated', { properties: db.data.properties });
    json({ property: prop });
  });
}

module.exports = { registerPropertyRoutes };
