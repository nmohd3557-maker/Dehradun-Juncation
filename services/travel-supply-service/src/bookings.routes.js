const { uid } = require('../../../packages/db/src/db');
const { BadRequestError, ForbiddenError, NotFoundError } = require('../../api-gateway/src/core/appError');
const { generateOtp } = require('../../auth-wallet-service/src/auth.service');
const { TRAVEL_CATALOG, HOSPITALS, COLLEGES } = require('./superAppCatalog');
const {
  sendBookingConfirmation,
  fetchDehradunFlights,
  createPartnerLinks,
  getBookingDemandConfig,
  searchBookingDemandHotels,
  getHotelbedsConfig,
  searchHotelbedsHotels
} = require('../../../packages/integrations');
const { requireAuth, requireSelfOrAdmin } = require('../../api-gateway/src/middleware/authMiddleware');
const { findApprovedPartnerListing } = require('../../city-verticals-service/src/partners.routes');

function resolveCatalogBookingOption(serviceType, optionId, db = null) {
  if (!optionId) return null;
  const catalogList = TRAVEL_CATALOG[serviceType] || [];
  const item = catalogList.find(x => x.id === optionId);
  if (item) {
    return {
      title: item.operator,
      routeSummary: `${item.route} (${item.dep} • ${item.type})`,
      unitPrice: item.price
    };
  }
  if (['hotel', 'bus', 'helicopter', 'train'].includes(serviceType) && db) {
    const partner = findApprovedPartnerListing(db, serviceType, optionId);
    if (partner) {
      return {
        title: `${partner.businessName} ✓`,
        routeSummary: `${partner.area} • ${partner.timingsOrRule || partner.categorySubtype}`,
        unitPrice: partner.price,
        partnerListingId: partner.id,
        partnerOwnerId: partner.ownerId
      };
    }
  }
  if (serviceType === 'hotel') {
    for (const h of HOSPITALS) {
      const stay = (h.nearbyStays || []).find(s => s.id === optionId);
      if (stay) return { title: stay.name, routeSummary: `Patient / Attendant Stay near ${h.name}`, unitPrice: stay.price };
    }
    for (const c of COLLEGES) {
      const pg = (c.nearbyPGs || []).find(p => p.id === optionId);
      if (pg) return { title: pg.name, routeSummary: `PG / Hostel near ${c.name}`, unitPrice: pg.price };
    }
  }
  return null;
}

function registerBookingRoutes(router, { db, broadcast }) {
  router.post('/travel/bookings', (ctx) => {
    const { body, json } = ctx;
    const targetUserId = body.userId || ctx.user?.userId;
    const user = db.data.users.find(u => u.id === targetUserId);
    if (!user) throw new NotFoundError('User account not found.');
    requireSelfOrAdmin(ctx, user.id);

    const serviceType = String(body.serviceType || '').trim();
    if (!['bus', 'train', 'helicopter', 'hotel'].includes(serviceType)) {
      throw new BadRequestError('Invalid booking service type.');
    }

    const catalogItem = resolveCatalogBookingOption(serviceType, String(body.optionId || '').trim(), db);
    if (!catalogItem) {
      throw new BadRequestError('Valid catalog optionId is required for booking.');
    }

    const quantity = Math.max(1, Math.min(8, Number(body.quantity) || 1));
    if (catalogItem.partnerListingId) {
      const pItem = (db.data.partnerListings || []).find(p => p.id === catalogItem.partnerListingId);
      if (!pItem || pItem.unitsAvailable < quantity) {
        throw new BadRequestError(`Only ${pItem ? pItem.unitsAvailable : 0} unit(s) available right now for ${catalogItem.title}.`);
      }
    }
    const unitPrice = catalogItem.unitPrice;
    const subtotal = quantity * unitPrice;

    let appliedPromo = null;
    let discount = 0;
    const rawCode = String(body.promoCode || '').trim().toUpperCase();
    if (rawCode) {
      const promo = (db.data.promos || []).find(p => p.code === rawCode && p.active);
      if (!promo) throw new BadRequestError(`Promo code "${rawCode}" is invalid or inactive.`);
      if (subtotal < (promo.minFare || 0)) {
        throw new BadRequestError(`Minimum order ₹${promo.minFare} required for promo ${promo.code}.`);
      }
      discount = promo.type === 'percent'
        ? Math.min(promo.maxDiscount || 200, Math.round((subtotal * promo.value) / 100))
        : Math.min(subtotal, promo.value);
      appliedPromo = promo.code;
    }

    const taxable = Math.max(0, subtotal - discount);
    const taxes = Math.round(taxable * 0.05);
    const totalAmount = Math.max(1, taxable + taxes);
    const paymentMethod = ['upi', 'card', 'pay_at_hotel', 'wallet'].includes(body.paymentMethod) ? body.paymentMethod : 'upi';

    if (paymentMethod === 'wallet' && user.walletBalance < totalAmount) {
      throw new BadRequestError(`Insufficient wallet balance (₹${user.walletBalance}). Need ₹${totalAmount} or choose UPI / Card / Pay at Hotel.`);
    }

    const fulfillmentMode = body.fulfillmentMode || (
      body.manifest ? 'charter_inquiry'
        : (catalogItem.partnerListingId && ['helicopter', 'train'].includes(serviceType)) ? 'b2b_pnr'
          : 'instant'
    );
    const booking = {
      id: uid('tbk'), pnr: `DJ${Math.floor(100000 + Math.random() * 900000)}`, userId: user.id, userName: user.name, userPhone: user.phone,
      serviceType, optionId: String(body.optionId), title: catalogItem.title, routeSummary: catalogItem.routeSummary,
      partnerListingId: catalogItem.partnerListingId || null,
      partnerOwnerId: catalogItem.partnerOwnerId || null,
      pickup: String(body.pickup || 'Dehradun Junction').trim().slice(0, 100), dropoff: String(body.dropoff || catalogItem.routeSummary).trim().slice(0, 120),
      travelDate: body.travelDate || new Date().toISOString().slice(0, 10), travelTime: body.travelTime || '09:00',
      quantity, unitPrice, subtotal, promoCode: appliedPromo, discount, taxes, totalAmount, paymentMethod,
      paymentStatus: paymentMethod === 'pay_at_hotel' ? 'pay_at_hotel' : 'paid', boardingCode: generateOtp(),
      fulfillmentMode,
      fulfillmentStatus: ['charter_inquiry', 'b2b_pnr'].includes(fulfillmentMode) ? 'pending_operator_pnr' : 'instant_confirmed',
      seatAssignment: null,
      charterManifest: body.manifest && typeof body.manifest === 'object' ? {
        p1Name: String(body.manifest.p1Name || user.name).slice(0, 80),
        p1Age: Number(body.manifest.p1Age) || 30,
        p1Wt: Number(body.manifest.p1Wt) || 70,
        p1Pass: String(body.manifest.p1Pass || '').slice(0, 40),
        p2Name: String(body.manifest.p2Name || '').slice(0, 80) || null,
        totalWt: Number(body.manifest.totalWt) || 70
      } : null,
      status: 'confirmed', createdAt: new Date().toISOString()
    };

    db.transaction(() => {
      const txUser = db.data.users.find(u => u.id === user.id);
      if (paymentMethod === 'wallet') {
        txUser.walletBalance = Math.round((txUser.walletBalance - totalAmount) * 100) / 100;
        db.data.transactions.unshift({ id: uid('txn'), userId: txUser.id, type: 'debit', amount: totalAmount, description: `${serviceType.toUpperCase()} booking: ${catalogItem.title}`, rideId: null, timestamp: new Date().toISOString() });
      }
      if (!Array.isArray(db.data.travelBookings)) db.data.travelBookings = [];
      db.data.travelBookings.unshift(booking);
      if (catalogItem.partnerListingId) {
        const pItem = (db.data.partnerListings || []).find(p => p.id === catalogItem.partnerListingId);
        if (pItem) {
          pItem.unitsAvailable = Math.max(0, (pItem.unitsAvailable || 0) - quantity);
          if (pItem.unitsAvailable === 0) pItem.available = false;
        }
      }
    });
    if (catalogItem.partnerListingId) broadcast('partners_updated', { partnerListings: db.data.partnerListings });
    broadcast('travel_bookings_updated', { travelBookings: db.data.travelBookings });
    broadcast('users_updated', { users: db.data.users, transactions: db.data.transactions });
    sendBookingConfirmation({ phone: user.phone, bookingId: booking.pnr, summary: `${booking.title} (₹${booking.totalAmount})` }).catch(() => {});
    json({ booking }, 201);
  });

  router.post('/travel/bookings/:id/cancel', (ctx) => {
    const { params, json } = ctx;
    const booking = (db.data.travelBookings || []).find(b => b.id === params.id);
    if (!booking) throw new NotFoundError('Booking not found.');
    requireSelfOrAdmin(ctx, booking.userId);
    if (booking.status === 'cancelled') throw new BadRequestError('Booking already cancelled.');
    booking.status = 'cancelled';
    if (booking.paymentMethod === 'wallet' && booking.paymentStatus === 'paid') {
      const user = db.data.users.find(u => u.id === booking.userId);
      if (user) {
        user.walletBalance = Math.round((user.walletBalance + booking.totalAmount) * 100) / 100;
        booking.paymentStatus = 'refunded';
        db.data.transactions.unshift({ id: uid('txn'), userId: user.id, type: 'credit', amount: booking.totalAmount, description: `Refund: Cancelled ${booking.serviceType.toUpperCase()} (${booking.pnr})`, rideId: null, timestamp: new Date().toISOString() });
      }
    }
    db.save();
    broadcast('travel_bookings_updated', { travelBookings: db.data.travelBookings });
    broadcast('users_updated', { users: db.data.users, transactions: db.data.transactions });
    json({ booking });
  });

  router.post('/travel/bookings/:id/issue-pnr', (ctx) => {
    const actor = requireAuth(ctx);
    const { params, body, json } = ctx;
    const booking = (db.data.travelBookings || []).find(b => b.id === params.id);
    if (!booking) throw new NotFoundError('Booking not found.');

    const isAllowed = actor.role === 'admin' || (booking.partnerOwnerId && booking.partnerOwnerId === actor.userId);
    if (!isAllowed) {
      throw new ForbiddenError('Only Admin or the verified partner operator can issue PNR / Charter slot.');
    }

    const pnrNumber = String(body.pnrNumber || '').trim().toUpperCase().slice(0, 32);
    if (pnrNumber.length < 4) {
      throw new BadRequestError('Valid IRCTC PNR or DGCA Charter Reference (>= 4 chars) is required.');
    }
    booking.pnr = pnrNumber;
    booking.seatAssignment = String(body.seatAssignment || '').trim().slice(0, 80) || null;
    booking.operatorNotes = String(body.operatorNotes || '').trim().slice(0, 160) || null;
    booking.fulfillmentStatus = 'pnr_issued';
    booking.pnrIssuedAt = new Date().toISOString();

    db.save();
    broadcast('travel_bookings_updated', { travelBookings: db.data.travelBookings });
    sendBookingConfirmation({
      phone: booking.userPhone,
      bookingId: booking.pnr,
      summary: `${booking.title} PNR Issued${booking.seatAssignment ? ' (' + booking.seatAssignment + ')' : ''}`
    }).catch(() => {});
    json({ booking });
  });

  router.get('/travel/pnr-status', ({ query, json }) => {
    const q = String(query.get('pnr') || '').trim().toUpperCase();
    if (!q) throw new BadRequestError('PNR query parameter is required.');
    const match = (db.data.travelBookings || []).find(b => String(b.pnr || '').toUpperCase() === q);
    if (!match) throw new NotFoundError(`No booking found for PNR "${q}".`);
    json({
      pnr: match.pnr,
      serviceType: match.serviceType,
      title: match.title,
      status: match.status,
      fulfillmentStatus: match.fulfillmentStatus || 'instant_confirmed',
      seatAssignment: match.seatAssignment || null,
      travelDate: match.travelDate,
      travelTime: match.travelTime
    });
  });

  router.get('/travel/flights', async ({ query, json }) => {
    const origin = query.get('origin') || 'DEL';
    const destination = query.get('destination') || 'DED';
    const departureAt = query.get('departureAt') || '';
    const direct = query.get('direct') === 'true';
    const data = await fetchDehradunFlights({ origin, destination, departureAt, direct });
    json(data);
  });

  router.get('/travel/partner-hub-deals', async ({ json }) => {
    const targets = [
      { id: 'tp_ddn_hotels', title: 'Dehradun Hotels (Live Rates)', badge: 'Booking.com / Travelpayouts', url: 'https://www.booking.com/city/in/dehradun.html' },
      { id: 'tp_mus_hotels', title: 'Mussoorie Hill Resorts & Cottages', badge: 'Booking.com / Travelpayouts', url: 'https://www.booking.com/city/in/mussoorie.html' },
      { id: 'tp_rsk_hotels', title: 'Rishikesh Ganga Retreats & Stays', badge: 'Booking.com / Travelpayouts', url: 'https://www.booking.com/city/in/rishikesh.html' },
      { id: 'tp_hdw_hotels', title: 'Haridwar Ghat Hotels', badge: 'Booking.com / Travelpayouts', url: 'https://www.booking.com/city/in/haridwar.html' }
    ];
    const linkRes = await createPartnerLinks({ urls: targets.map(t => t.url), subId: 'dehradun_hotels' });
    const deals = targets.map((t, idx) => ({
      ...t,
      partnerUrl: linkRes.links[idx]?.partnerUrl || t.url,
      monetized: Boolean(linkRes.links[idx]?.monetized)
    }));
    json({ provider: linkRes.provider, monetizedApi: Boolean(linkRes.monetizedApi), deals });
  });

  router.post('/travel/partner-links', async (ctx) => {
    requireAuth(ctx);
    const { body, json } = ctx;
    const urls = Array.isArray(body.urls) ? body.urls : [body.url].filter(Boolean);
    if (!urls.length) throw new BadRequestError('At least one target URL is required.');
    const result = await createPartnerLinks({ urls, subId: body.subId || 'dehradun_junction', shorten: Boolean(body.shorten) });
    json(result);
  });

  router.get('/travel/booking-hotels', async ({ query, json }) => {
    const searchParams = {
      q: query.get('q') || '',
      city: query.get('city') || 'dehradun',
      checkin: query.get('checkin') || '',
      checkout: query.get('checkout') || '',
      adults: query.get('adults') || 2,
      rooms: query.get('rooms') || 1,
      currency: query.get('currency') || 'INR'
    };
    const hbCfg = getHotelbedsConfig();
    if (hbCfg.isEnabled) {
      const data = await searchHotelbedsHotels(searchParams);
      if (data) return json(data);
    }
    const data = await searchBookingDemandHotels(searchParams);
    if (hbCfg.missingSecret && !getBookingDemandConfig().isEnabled) {
      data.warning = 'Hotelbeds API Key saved hai, lekin live X-Signature auth ke liye HOTELBEDS_SECRET (.env / Render env) add karna zaroori hai. Abhi local sandbox stays dikha rahe hain.';
    }
    json(data);
  });
}

module.exports = { registerBookingRoutes };
