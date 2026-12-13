const { uid } = require('../../../packages/db/src/db');
const { BadRequestError, NotFoundError } = require('../../api-gateway/src/core/appError');
const { generateOtp } = require('../../auth-wallet-service/src/auth.service');
const { sendBookingConfirmation } = require('../../../packages/integrations');
const { requireSelfOrAdmin } = require('../../api-gateway/src/middleware/authMiddleware');
const {
  RENTAL_FLEET,
  VIKRAM_ROUTES,
  STUDENT_PASSES,
  STUDENT_ADDONS,
  MEDICAL_EXTRA,
  SHIFTING_FLEET,
  FOOD_AND_BAZAARS,
  LIVE_UTTARAKHAND_ALERTS,
  planTripFromPrompt
} = require('./cityHubCatalog');
const medicalCareCatalog = require('./medicalCareCatalog');
const studentHubCatalog = require('./studentHubCatalog');
const explorePropertyCatalog = require('./explorePropertyCatalog');
const travelPlusCatalog = require('../../travel-supply-service/src/travelPlusCatalog');
const cityExtrasCatalog = require('./cityExtrasCatalog');
const { findApprovedPartnerListing } = require('./partners.routes');

function resolveCityOrderOption(orderType, optionId, units = 1, db = null) {
  const qty = Math.max(1, Math.min(30, Number(units) || 1));
  if (orderType === 'rental') {
    let r = RENTAL_FLEET.find(x => x.id === optionId);
    let partnerListingId = null;
    if (!r && db) {
      const p = findApprovedPartnerListing(db, 'rental', optionId);
      if (p) {
        partnerListingId = p.id;
        r = {
          name: `${p.businessName} ✓`,
          hub: p.area,
          hourlyPrice: p.hourlyPrice || Math.max(49, Math.round(p.price * 0.18)),
          dailyPrice: p.price
        };
      }
    }
    if (!r) return null;
    const useDaily = qty >= 7;
    const subtotal = useDaily ? Math.ceil(qty / 24) * r.dailyPrice : qty * r.hourlyPrice;
    return {
      title: `${r.name} (${useDaily ? `${Math.ceil(qty / 24)} day(s)` : `${qty} hr(s)`})`,
      areaSummary: `${r.hub} • Helmet & KYC verified`,
      unitPrice: useDaily ? r.dailyPrice : r.hourlyPrice,
      subtotal,
      partnerListingId
    };
  }
  if (orderType === 'student_pass') {
    const p = STUDENT_PASSES.find(x => x.id === optionId);
    if (!p) return null;
    return { title: p.name, areaSummary: `${p.corridor} (${p.duration})`, unitPrice: p.price, subtotal: p.price };
  }
  if (orderType === 'tiffin') {
    const t = STUDENT_ADDONS.find(x => x.id === optionId);
    if (!t) return null;
    return { title: t.name, areaSummary: `${t.area} • ${t.type}`, unitPrice: t.price, subtotal: t.price * qty };
  }
  if (orderType === 'opd') {
    const m = MEDICAL_EXTRA.opdAndLabOptions.find(x => x.id === optionId);
    if (!m) return null;
    return { title: m.name, areaSummary: m.type, unitPrice: m.price, subtotal: m.price };
  }
  if (orderType === 'shifting') {
    const s = SHIFTING_FLEET.find(x => x.id === optionId);
    if (!s) return null;
    return { title: s.name, areaSummary: s.coverage, unitPrice: s.price, subtotal: s.price };
  }
  if (orderType === 'airport_express') {
    const a = LIVE_UTTARAKHAND_ALERTS.airportExpressFares.find(x => x.id === optionId);
    if (!a) return null;
    return { title: a.name, areaSummary: a.route, unitPrice: a.price, subtotal: a.price };
  }
  if (orderType === 'ambulance') {
    const amb = medicalCareCatalog.AMBULANCE_FLEET.find(x => x.id === optionId);
    if (!amb) return null;
    return { title: amb.name, areaSummary: amb.coverage, unitPrice: amb.price, subtotal: amb.price };
  }
  if (orderType === 'doctor_opd') {
    const doc = medicalCareCatalog.DOCTORS_DIRECTORY.find(x => x.id === optionId);
    if (!doc) return null;
    return { title: `OPD Slot: ${doc.name}`, areaSummary: `${doc.hospital} • ${doc.opdDays}`, unitPrice: doc.fee, subtotal: doc.fee };
  }
  if (orderType === 'diagnostic') {
    const tst = medicalCareCatalog.DIAGNOSTIC_CATALOG.tests.find(x => x.id === optionId);
    if (!tst) return null;
    return { title: tst.name, areaSummary: `${tst.category} • ${tst.turnaround}`, unitPrice: tst.price, subtotal: tst.price };
  }
  if (orderType === 'med_gear') {
    const g = medicalCareCatalog.PHARMACY_AND_GEAR.bookableGear.find(x => x.id === optionId);
    if (!g) return null;
    return { title: g.name, areaSummary: g.desc, unitPrice: g.price, subtotal: g.price * qty };
  }
  if (orderType === 'attendant_care') {
    const allCare = [...medicalCareCatalog.ATTENDANT_CARE_CATALOG.stays, ...medicalCareCatalog.ATTENDANT_CARE_CATALOG.services];
    const c = allCare.find(x => x.id === optionId);
    if (!c) return null;
    return { title: c.name, areaSummary: `${c.area} • ${c.perks}`, unitPrice: c.price, subtotal: c.price * qty };
  }
  if (orderType === 'physio') {
    const p = (medicalCareCatalog.PHYSIO_AND_REHAB || []).find(x => x.id === optionId);
    if (!p) return null;
    return { title: p.name, areaSummary: p.area, unitPrice: p.price, subtotal: p.price * qty };
  }
  if (orderType === 'ayurveda') {
    const c = (medicalCareCatalog.AYURVEDA_CENTRES || []).find(x => x.bookableOptionId === optionId);
    if (!c) return null;
    return { title: `Panchakarma Session: ${c.name}`, areaSummary: c.area, unitPrice: c.price, subtotal: c.price * qty };
  }
  if (orderType === 'vaccination') {
    const v = (medicalCareCatalog.MATERNITY_AND_VAX?.bookableServices || []).find(x => x.id === optionId);
    if (!v) return null;
    return { title: v.name, areaSummary: v.desc, unitPrice: v.price, subtotal: v.price * qty };
  }
  if (orderType === 'dialysis') {
    const s = (medicalCareCatalog.SPECIALTY_CLINICS?.bookableSlots || []).find(x => x.id === optionId);
    if (!s) return null;
    return { title: s.name, areaSummary: s.desc, unitPrice: s.price, subtotal: s.price * qty };
  }
  if (orderType === 'stu_pg_lock') {
    let pg = (studentHubCatalog.PG_HOSTELS_LIST || []).find(x => x.depositOptionId === optionId);
    let partnerListingId = null;
    if (!pg && db) {
      const p = findApprovedPartnerListing(db, 'pg', optionId);
      if (p) {
        partnerListingId = p.id;
        pg = {
          name: `${p.businessName} ✓`,
          belt: p.area,
          rentMonthly: p.price,
          gender: p.categorySubtype || 'Co-ed',
          tokenAmount: p.tokenAmount || 1000
        };
      }
    }
    if (!pg) return null;
    return { title: `PG Bed Reserve: ${pg.name}`, areaSummary: `${pg.belt} • Rent ₹${pg.rentMonthly}/mo (${pg.gender})`, unitPrice: pg.tokenAmount, subtotal: pg.tokenAmount, partnerListingId };
  }
  if (orderType === 'stu_library') {
    const lib = (studentHubCatalog.COACHING_AND_LIBRARIES?.libraries || []).find(x => x.id === optionId);
    if (!lib) return null;
    return { title: lib.name, areaSummary: `${lib.area} • ${lib.perks}`, unitPrice: lib.price, subtotal: lib.price * qty };
  }
  if (orderType === 'stu_bazaar') {
    const bz = (studentHubCatalog.CAMPUS_BAZAAR_ITEMS || []).find(x => x.id === optionId);
    if (!bz) return null;
    return { title: bz.name, areaSummary: `${bz.type} • ${bz.belt}`, unitPrice: bz.price, subtotal: bz.price * qty };
  }
  if (orderType === 'adventure') {
    const adv = (explorePropertyCatalog.ADVENTURE_ACTIVITIES || []).find(x => x.id === optionId);
    if (!adv) return null;
    return { title: adv.name, areaSummary: `${adv.location} • ${adv.duration}`, unitPrice: adv.price, subtotal: adv.price * qty };
  }
  if (orderType === 'camping') {
    const cmp = (explorePropertyCatalog.CAMPING_STAYS || []).find(x => x.id === optionId);
    if (!cmp) return null;
    return { title: cmp.name, areaSummary: `${cmp.location} • ${cmp.includes}`, unitPrice: cmp.price, subtotal: cmp.price * qty };
  }
  if (orderType === 'trv_hourly') {
    const hr = (travelPlusCatalog.HOURLY_STAYS_AND_LOCKERS || []).find(x => x.id === optionId);
    if (!hr) return null;
    return { title: hr.name, areaSummary: `${hr.badge} • ${hr.details}`, unitPrice: hr.price, subtotal: hr.price * qty };
  }
  if (orderType === 'trv_tempo') {
    const tp = (travelPlusCatalog.OUTSTATION_TEMPO_CABS || []).find(x => x.id === optionId);
    if (!tp) return null;
    return { title: tp.name, areaSummary: `${tp.badge} • ${tp.specs}`, unitPrice: tp.price, subtotal: tp.price * qty };
  }
  if (orderType === 'trv_package') {
    const pk = (travelPlusCatalog.HOLIDAY_PACKAGES || []).find(x => x.id === optionId);
    if (!pk) return null;
    return { title: pk.name, areaSummary: `${pk.badge} • ${pk.includes}`, unitPrice: pk.price, subtotal: pk.price * qty };
  }
  if (orderType === 'trv_workation') {
    const wk = (travelPlusCatalog.WORKATION_AND_PET_STAYS || []).find(x => x.id === optionId);
    if (!wk) return null;
    return { title: wk.name, areaSummary: `${wk.badge} • ${wk.details}`, unitPrice: wk.price, subtotal: wk.price * qty };
  }
  if (orderType === 'trv_charter') {
    const ch = (travelPlusCatalog.GROUP_CHARTER_FLEET || []).find(x => x.id === optionId);
    if (!ch) return null;
    return { title: ch.name, areaSummary: `${ch.badge} • ${ch.specs}`, unitPrice: ch.price, subtotal: ch.price * qty };
  }
  if (orderType === 'trv_reward_pass') {
    const rp = (travelPlusCatalog.TRAVELLER_REWARD_PASSES || []).find(x => x.id === optionId);
    if (!rp) return null;
    return { title: rp.name, areaSummary: `${rp.badge} • ${rp.perks}`, unitPrice: rp.price, subtotal: rp.price };
  }
  if (orderType === 'parcel') {
    const prc = (cityExtrasCatalog.PARCEL_OPTIONS || []).find(x => x.id === optionId);
    if (!prc) return null;
    return { title: prc.name, areaSummary: `${prc.badge} • ${prc.maxWeight}`, unitPrice: prc.price, subtotal: prc.price * qty };
  }
  if (orderType === 'food_voucher') {
    const fv = (cityExtrasCatalog.FOOD_VOUCHERS || []).find(x => x.id === optionId);
    if (!fv) return null;
    return { title: fv.name, areaSummary: `${fv.badge} • ${fv.details}`, unitPrice: fv.price, subtotal: fv.price * qty };
  }
  if (orderType === 'senior_care') {
    const sc = (cityExtrasCatalog.SENIOR_CARE_SERVICES || []).find(x => x.id === optionId);
    if (!sc) return null;
    return { title: sc.name, areaSummary: `${sc.badge} • ${sc.details}`, unitPrice: sc.price, subtotal: sc.price * qty };
  }
  if (orderType === 'pet_care') {
    const pc = (cityExtrasCatalog.PET_CARE_SERVICES || []).find(x => x.id === optionId);
    if (!pc) return null;
    return { title: pc.name, areaSummary: `${pc.badge} • ${pc.details}`, unitPrice: pc.price, subtotal: pc.price * qty };
  }
  if (orderType === 'corp_pass') {
    const cp = (cityExtrasCatalog.CORPORATE_PASSES || []).find(x => x.id === optionId);
    if (!cp) return null;
    return { title: cp.name, areaSummary: `${cp.badge} • ${cp.details}`, unitPrice: cp.price, subtotal: cp.price * qty };
  }
  return null;
}

function registerCityHubRoutes(router, { db, broadcast }) {
  router.get('/cityhub/catalog', ({ json }) => {
    json({
      rentals: RENTAL_FLEET,
      vikramRoutes: VIKRAM_ROUTES,
      studentPasses: STUDENT_PASSES,
      studentAddons: STUDENT_ADDONS,
      medicalExtra: MEDICAL_EXTRA,
      medicalCare: medicalCareCatalog,
      studentHub: studentHubCatalog,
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
      parcelOptions: cityExtrasCatalog.PARCEL_OPTIONS,
      roadWeatherAlerts: cityExtrasCatalog.ROAD_WEATHER_ALERTS,
      eventsCalendar: cityExtrasCatalog.EVENTS_CALENDAR,
      propertyLocalities: cityExtrasCatalog.PROPERTY_LOCALITIES,
      cityParkingTraffic: cityExtrasCatalog.CITY_PARKING_TRAFFIC,
      cityGovtDirectory: cityExtrasCatalog.CITY_GOVT_DIRECTORY,
      driverCngPumps: cityExtrasCatalog.DRIVER_CNG_PUMPS,
      campusBusRoutes: cityExtrasCatalog.CAMPUS_BUS_ROUTES,
      foodVouchers: cityExtrasCatalog.FOOD_VOUCHERS,
      seniorCareServices: cityExtrasCatalog.SENIOR_CARE_SERVICES,
      petCareServices: cityExtrasCatalog.PET_CARE_SERVICES,
      corporatePasses: cityExtrasCatalog.CORPORATE_PASSES,
      helpFaqs: cityExtrasCatalog.HELP_FAQS,
      altitudeFirstAid: cityExtrasCatalog.ALTITUDE_FIRSTAID_GUIDE,
      shiftingFleet: SHIFTING_FLEET,
      foodAndBazaars: FOOD_AND_BAZAARS,
      liveAlerts: LIVE_UTTARAKHAND_ALERTS
    });
  });

  router.post('/cityhub/ai-planner', ({ body, json }) => {
    const prompt = String(body.prompt || '').trim();
    if (!prompt || prompt.length < 3) {
      throw new BadRequestError('Please enter or speak a Dehradun travel query (e.g., Mussoorie budget trip).');
    }
    const plan = planTripFromPrompt(prompt);
    json({ prompt, plan });
  });

  router.post('/cityhub/orders', (ctx) => {
    const { body, json } = ctx;
    const targetUserId = body.userId || ctx.user?.userId;
    const user = db.data.users.find(u => u.id === targetUserId);
    if (!user) throw new NotFoundError('User account not found.');
    requireSelfOrAdmin(ctx, user.id);

    const orderType = String(body.orderType || '').trim();
    const validTypes = ['rental', 'student_pass', 'tiffin', 'opd', 'shifting', 'airport_express', 'ambulance', 'doctor_opd', 'diagnostic', 'med_gear', 'attendant_care', 'physio', 'ayurveda', 'vaccination', 'dialysis', 'stu_pg_lock', 'stu_library', 'stu_bazaar', 'adventure', 'camping', 'trv_hourly', 'trv_tempo', 'trv_package', 'trv_workation', 'trv_charter', 'trv_reward_pass', 'parcel', 'food_voucher', 'senior_care', 'pet_care', 'corp_pass'];
    if (!validTypes.includes(orderType)) {
      throw new BadRequestError('Invalid city hub orderType.');
    }

    const resolved = resolveCityOrderOption(orderType, String(body.optionId || '').trim(), body.units, db);
    if (!resolved) throw new BadRequestError('Valid optionId is required.');
    if (resolved.partnerListingId) {
      const pItem = (db.data.partnerListings || []).find(p => p.id === resolved.partnerListingId);
      if (!pItem || pItem.unitsAvailable < 1) {
        throw new BadRequestError(`No units currently available for ${resolved.title}.`);
      }
    }

    const gst = Math.round(resolved.subtotal * 0.05);
    const totalAmount = resolved.subtotal + gst;
    const paymentMethod = ['upi', 'card', 'wallet', 'pay_at_pickup'].includes(body.paymentMethod) ? body.paymentMethod : 'upi';

    if (paymentMethod === 'wallet' && user.walletBalance < totalAmount) {
      throw new BadRequestError(`Insufficient wallet balance (₹${user.walletBalance}). Need ₹${totalAmount} or pick UPI.`);
    }

    const order = {
      id: uid('ord'),
      code: `DJC${Math.floor(10000 + Math.random() * 90000)}`,
      userId: user.id,
      userName: user.name,
      orderType,
      optionId: String(body.optionId),
      title: resolved.title,
      areaSummary: resolved.areaSummary,
      pickupNote: String(body.pickupNote || resolved.areaSummary).trim().slice(0, 140),
      scheduledDate: body.scheduledDate || new Date().toISOString().slice(0, 10),
      scheduledTime: body.scheduledTime || '09:00',
      kycVerified: orderType === 'rental' ? Boolean(body.kycAccepted) : true,
      subtotal: resolved.subtotal,
      gst,
      totalAmount,
      paymentMethod,
      paymentStatus: paymentMethod === 'pay_at_pickup' ? 'pay_at_pickup' : 'paid',
      verificationPin: generateOtp(),
      status: 'confirmed',
      createdAt: new Date().toISOString()
    };

    db.transaction(() => {
      const txUser = db.data.users.find(u => u.id === user.id);
      if (paymentMethod === 'wallet') {
        txUser.walletBalance = Math.round((txUser.walletBalance - totalAmount) * 100) / 100;
        db.data.transactions.unshift({
          id: uid('txn'),
          userId: txUser.id,
          type: 'debit',
          amount: totalAmount,
          description: `${orderType.toUpperCase()}: ${resolved.title}`,
          rideId: null,
          timestamp: new Date().toISOString()
        });
      }
      if (!Array.isArray(db.data.cityOrders)) db.data.cityOrders = [];
      db.data.cityOrders.unshift(order);
      if (resolved.partnerListingId) {
        const pItem = (db.data.partnerListings || []).find(p => p.id === resolved.partnerListingId);
        if (pItem) {
          pItem.unitsAvailable = Math.max(0, (pItem.unitsAvailable || 0) - 1);
          if (pItem.unitsAvailable === 0) pItem.available = false;
        }
      }
    });
    if (resolved.partnerListingId) broadcast('partners_updated', { partnerListings: db.data.partnerListings });
    broadcast('city_orders_updated', { cityOrders: db.data.cityOrders });
    broadcast('users_updated', { users: db.data.users, transactions: db.data.transactions });
    sendBookingConfirmation({ phone: user.phone, bookingId: order.code, summary: `${order.title} (₹${order.totalAmount})` }).catch(() => {});
    json({ order }, 201);
  });

  router.post('/cityhub/orders/:id/cancel', (ctx) => {
    const { params, json } = ctx;
    const order = (db.data.cityOrders || []).find(o => o.id === params.id);
    if (!order) throw new NotFoundError('Order not found.');
    requireSelfOrAdmin(ctx, order.userId);
    if (order.status === 'cancelled') throw new BadRequestError('Order already cancelled.');
    order.status = 'cancelled';
    if (order.paymentMethod === 'wallet' && order.paymentStatus === 'paid') {
      const user = db.data.users.find(u => u.id === order.userId);
      if (user) {
        user.walletBalance = Math.round((user.walletBalance + order.totalAmount) * 100) / 100;
        order.paymentStatus = 'refunded';
        db.data.transactions.unshift({
          id: uid('txn'),
          userId: user.id,
          type: 'credit',
          amount: order.totalAmount,
          description: `Refund: ${order.title} (${order.code})`,
          rideId: null,
          timestamp: new Date().toISOString()
        });
      }
    }
    db.save();
    broadcast('city_orders_updated', { cityOrders: db.data.cityOrders });
    broadcast('users_updated', { users: db.data.users, transactions: db.data.transactions });
    json({ order });
  });

  router.post('/cityhub/favorites/toggle', (ctx) => {
    const { body, json } = ctx;
    const targetUserId = body.userId || ctx.user?.userId;
    const user = db.data.users.find(u => u.id === targetUserId);
    if (!user) throw new NotFoundError('User account not found.');
    requireSelfOrAdmin(ctx, user.id);

    const itemKind = String(body.kind || '').trim();
    const itemId = String(body.itemId || '').trim();
    const title = String(body.title || '').trim().slice(0, 100);
    if (!itemKind || !itemId) throw new BadRequestError('kind and itemId are required.');

    if (!Array.isArray(user.savedWishlist)) user.savedWishlist = [];
    const idx = user.savedWishlist.findIndex(w => w.kind === itemKind && w.itemId === itemId);
    let saved = false;
    if (idx >= 0) {
      user.savedWishlist.splice(idx, 1);
      saved = false;
    } else {
      user.savedWishlist.unshift({
        id: uid('fav'),
        kind: itemKind,
        itemId,
        title: title || itemId,
        subtitle: String(body.subtitle || '').trim().slice(0, 120),
        savedAt: new Date().toISOString()
      });
      saved = true;
    }
    db.save();
    broadcast('users_updated', { users: db.data.users });
    json({ saved, savedWishlist: user.savedWishlist });
  });

  router.post('/cityhub/price-alerts', (ctx) => {
    const { body, json } = ctx;
    const targetUserId = body.userId || ctx.user?.userId;
    const user = db.data.users.find(u => u.id === targetUserId);
    if (!user) throw new NotFoundError('User account not found.');
    requireSelfOrAdmin(ctx, user.id);

    const routeLabel = String(body.routeLabel || '').trim();
    const targetPrice = Math.max(50, Number(body.targetPrice) || 500);
    const alertType = String(body.alertType || 'cab_surge').trim();
    if (!routeLabel) throw new BadRequestError('routeLabel is required.');

    const alert = {
      id: uid('alt'),
      userId: user.id,
      alertType,
      routeLabel: routeLabel.slice(0, 120),
      targetPrice,
      active: true,
      createdAt: new Date().toISOString()
    };
    if (!Array.isArray(db.data.priceAlerts)) db.data.priceAlerts = [];
    db.data.priceAlerts.unshift(alert);
    db.save();
    broadcast('city_orders_updated', { priceAlerts: db.data.priceAlerts });
    json({ alert }, 201);
  });

  router.post('/cityhub/price-alerts/:id/remove', (ctx) => {
    const { params, json } = ctx;
    if (!Array.isArray(db.data.priceAlerts)) db.data.priceAlerts = [];
    const idx = db.data.priceAlerts.findIndex(a => a.id === params.id);
    if (idx < 0) throw new NotFoundError('Price alert not found.');
    requireSelfOrAdmin(ctx, db.data.priceAlerts[idx].userId);
    db.data.priceAlerts.splice(idx, 1);
    db.save();
    broadcast('city_orders_updated', { priceAlerts: db.data.priceAlerts });
    json({ removed: true });
  });

  router.post('/cityhub/medical-locker', (ctx) => {
    const { body, json } = ctx;
    const targetUserId = body.userId || ctx.user?.userId;
    const user = db.data.users.find(u => u.id === targetUserId);
    if (!user) throw new NotFoundError('User account not found.');
    requireSelfOrAdmin(ctx, user.id);

    const prev = user.medicalLocker || { records: [] };
    const nextLocker = {
      bloodGroup: String(body.bloodGroup || prev.bloodGroup || 'Unknown').trim().slice(0, 12),
      allergies: String(body.allergies ?? prev.allergies ?? 'None').trim().slice(0, 120),
      chronicConditions: String(body.chronicConditions ?? prev.chronicConditions ?? 'None').trim().slice(0, 120),
      ongoingMeds: String(body.ongoingMeds ?? prev.ongoingMeds ?? 'None').trim().slice(0, 160),
      ayushmanId: String(body.ayushmanId ?? prev.ayushmanId ?? '').trim().slice(0, 40),
      records: Array.isArray(prev.records) ? [...prev.records] : []
    };

    if (body.newRecordTitle && String(body.newRecordTitle).trim()) {
      nextLocker.records.unshift({
        id: uid('mrec'),
        title: String(body.newRecordTitle).trim().slice(0, 100),
        date: String(body.newRecordDate || new Date().toISOString().slice(0, 10)).slice(0, 12),
        hospital: String(body.newRecordHospital || 'Dehradun Clinic').trim().slice(0, 80)
      });
      if (nextLocker.records.length > 30) nextLocker.records = nextLocker.records.slice(0, 30);
    }

    user.medicalLocker = nextLocker;
    db.save();
    broadcast('users_updated', { users: db.data.users });
    json({ medicalLocker: user.medicalLocker });
  });

  router.post('/cityhub/student-apply', (ctx) => {
    const { body, json } = ctx;
    const targetUserId = body.userId || ctx.user?.userId;
    const user = db.data.users.find(u => u.id === targetUserId);
    if (!user) throw new NotFoundError('User account not found.');
    requireSelfOrAdmin(ctx, user.id);

    const internId = String(body.internId || '').trim();
    const intern = (studentHubCatalog.STUDENT_INTERNSHIPS || []).find(x => x.id === internId);
    if (!intern) throw new BadRequestError('Valid internId is required.');

    if (!Array.isArray(db.data.studentApplications)) db.data.studentApplications = [];
    const existing = db.data.studentApplications.find(a => a.userId === user.id && a.internId === intern.id);
    if (existing) {
      json({ application: existing, alreadyApplied: true });
      return;
    }

    const application = {
      id: uid('stapp'),
      userId: user.id,
      userName: user.name,
      internId: intern.id,
      title: intern.title,
      company: intern.company,
      stipend: intern.stipend,
      status: 'submitted',
      createdAt: new Date().toISOString()
    };
    db.data.studentApplications.unshift(application);
    db.save();
    broadcast('city_orders_updated', { studentApplications: db.data.studentApplications });
    json({ application, alreadyApplied: false }, 201);
  });

  router.post('/cityhub/gst-profile', (ctx) => {
    const { body, json } = ctx;
    const targetUserId = body.userId || ctx.user?.userId;
    const user = db.data.users.find(u => u.id === targetUserId);
    if (!user) throw new NotFoundError('User account not found.');
    requireSelfOrAdmin(ctx, user.id);

    const gstProfile = {
      companyName: String(body.companyName || '').trim().slice(0, 100),
      gstin: String(body.gstin || '').trim().toUpperCase().slice(0, 20),
      billingEmail: String(body.billingEmail || '').trim().slice(0, 100),
      billingAddress: String(body.billingAddress || '').trim().slice(0, 140)
    };
    if (!gstProfile.companyName || !gstProfile.gstin) {
      throw new BadRequestError('Company Name and GSTIN are required.');
    }
    user.gstProfile = gstProfile;
    db.save();
    broadcast('users_updated', { users: db.data.users });
    json({ gstProfile: user.gstProfile });
  });

  router.post('/cityhub/disputes', (ctx) => {
    const { body, json } = ctx;
    const targetUserId = body.userId || ctx.user?.userId;
    const user = db.data.users.find(u => u.id === targetUserId);
    if (!user) throw new NotFoundError('User account not found.');
    requireSelfOrAdmin(ctx, user.id);

    const category = ['lost_item', 'fare_dispute', 'safety', 'service'].includes(body.category) ? body.category : 'lost_item';
    const title = String(body.title || '').trim().slice(0, 110);
    if (!title) throw new BadRequestError('Dispute / lost item summary title is required.');

    const dispute = {
      id: uid('dsp'),
      userId: user.id,
      userName: user.name,
      category,
      rideId: String(body.rideId || '').trim().slice(0, 40) || null,
      title,
      description: String(body.description || '').trim().slice(0, 300),
      status: 'open',
      resolutionNote: null,
      createdAt: new Date().toISOString()
    };
    if (!Array.isArray(db.data.disputes)) db.data.disputes = [];
    db.data.disputes.unshift(dispute);
    db.save();
    broadcast('city_orders_updated', { disputes: db.data.disputes });
    json({ dispute }, 201);
  });

  router.post('/cityhub/referral/apply', (ctx) => {
    const { body, json } = ctx;
    const targetUserId = body.userId || ctx.user?.userId;
    const user = db.data.users.find(u => u.id === targetUserId);
    if (!user) throw new NotFoundError('User account not found.');
    requireSelfOrAdmin(ctx, user.id);

    const code = String(body.code || '').trim().toUpperCase();
    if (!['DOON50', 'DDN50', 'JUNCTION50'].includes(code)) {
      throw new BadRequestError('Invalid referral code. Try DOON50.');
    }
    if (user.referralApplied) {
      throw new BadRequestError('Referral bonus already claimed on this account.');
    }

    const bonus = 50;
    user.referralApplied = true;
    user.walletBalance = Math.round(((user.walletBalance || 0) + bonus) * 100) / 100;
    db.data.transactions.unshift({
      id: uid('txn'),
      userId: user.id,
      type: 'credit',
      amount: bonus,
      description: `Referral Welcome Bonus (${code})`,
      rideId: null,
      timestamp: new Date().toISOString()
    });
    db.save();
    broadcast('users_updated', { users: db.data.users, transactions: db.data.transactions });
    json({ bonus, walletBalance: user.walletBalance, user });
  });

  router.post('/cityhub/roommates', (ctx) => {
    const { body, json } = ctx;
    const targetUserId = body.userId || ctx.user?.userId;
    const user = db.data.users.find(u => u.id === targetUserId);
    if (!user) throw new NotFoundError('User account not found.');
    requireSelfOrAdmin(ctx, user.id);

    const college = String(body.college || '').trim().slice(0, 80);
    const belt = String(body.belt || 'Bidholi / UPES').trim().slice(0, 50);
    if (!college) throw new BadRequestError('College or locality is required.');

    const post = {
      id: uid('rm'),
      userId: user.id,
      userName: user.name,
      college,
      belt,
      genderPref: ['Boys', 'Girls', 'Any'].includes(body.genderPref) ? body.genderPref : 'Any',
      budgetMonthly: Math.max(2500, Math.min(35000, Number(body.budgetMonthly) || 6500)),
      habits: String(body.habits || 'Non-smoker • Clean & Peaceful').trim().slice(0, 100),
      note: String(body.note || 'Looking for verified student flatmate in Dehradun.').trim().slice(0, 180),
      status: 'open',
      createdAt: new Date().toISOString()
    };
    if (!Array.isArray(db.data.studentRoommates)) db.data.studentRoommates = [];
    db.data.studentRoommates.unshift(post);
    db.save();
    broadcast('city_orders_updated', { studentRoommates: db.data.studentRoommates });
    json({ roommate: post }, 201);
  });

  router.post('/cityhub/roommates/:id/close', (ctx) => {
    const { params, json } = ctx;
    const post = (db.data.studentRoommates || []).find(r => r.id === params.id);
    if (!post) throw new NotFoundError('Roommate post not found.');
    requireSelfOrAdmin(ctx, post.userId);
    post.status = 'closed';
    db.save();
    broadcast('city_orders_updated', { studentRoommates: db.data.studentRoommates });
    json({ roommate: post });
  });
}

module.exports = { registerCityHubRoutes, resolveCityOrderOption };
