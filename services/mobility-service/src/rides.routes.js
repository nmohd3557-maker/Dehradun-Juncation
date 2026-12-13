const { uid } = require('../../../packages/db/src/db');
const { computeRoute } = require('./mapEngine');
const { VEHICLE_TYPES, calculateFare, getAllEstimates } = require('./pricingEngine');
const { generateOtp } = require('../../auth-wallet-service/src/auth.service');
const { BadRequestError, NotFoundError, ConflictError } = require('../../api-gateway/src/core/appError');
const { requireAuth, requireSelfOrAdmin } = require('../../api-gateway/src/middleware/authMiddleware');

function getBotReply(messageText, ride) {
  const text = (messageText || '').toLowerCase();
  if (text.includes('where') || text.includes('kahan') || text.includes('location')) return `I'm just a couple minutes away! Heading straight toward ${ride.pickup.name}.`;
  if (text.includes('wait') || text.includes('ruk') || text.includes('coming') || text.includes('2 min')) return `No problem at all! I'll wait right at the pickup spot. Take your time.`;
  if (text.includes('ac') || text.includes('call') || text.includes('gate')) return `Sure thing! AC is on and I'm right near the main gate.`;
  if (text.includes('otp')) return `Got it! Ready to verify your OTP and start the trip.`;
  return `Okay, noted! See you shortly 👍`;
}

function registerRideRoutes(router, { db, broadcast, simulator }) {
  router.post('/estimate', ({ body, json }) => {
    const route = computeRoute(body.pickup, body.dropoff, body.stop || null);
    if (!route) throw new BadRequestError('Invalid pickup or dropoff location.');
    let promo = null, promoError = null;
    if (body.promoCode) {
      const code = String(body.promoCode).trim().toUpperCase();
      promo = db.data.promos.find(p => p.code.toUpperCase() === code);
      if (!promo) promoError = `Promo code "${code}" not found.`;
      else if (!promo.active) promoError = `Promo code "${code}" is currently inactive.`;
    }
    const estimates = getAllEstimates(route, db.data.settings, promo);
    const nearbyCounts = {};
    for (const v of VEHICLE_TYPES) {
      const matching = db.data.drivers.filter(d => d.online && d.status === 'idle' && d.vehicleType === v.id);
      let minEta = null;
      for (const d of matching) {
        const px = Math.hypot(d.x - route.pickup.x, d.y - route.pickup.y);
        const eta = Math.max(1, Math.round((px / 55 / v.speedKmh) * 60));
        if (minEta === null || eta < minEta) minEta = eta;
      }
      nearbyCounts[v.id] = { count: matching.length, pickupEtaMin: minEta || 4 };
    }
    json({ route, estimates, nearbyCounts, promo: promo && promo.active ? promo : null, promoError, settings: db.data.settings });
  });

  router.post('/rides', (ctx) => {
    const { body, json } = ctx;
    const targetRiderId = body.riderId || ctx.user?.userId;
    requireSelfOrAdmin(ctx, targetRiderId);
    const rider = db.data.users.find(u => u.id === targetRiderId);
    if (!rider) throw new NotFoundError('Rider account not found.');
    const existingActive = db.data.rides.find(r => r.riderId === rider.id && ['searching', 'accepted', 'arrived', 'in_progress'].includes(r.status));
    if (existingActive && !body.scheduledFor) throw new ConflictError('You already have an active ride in progress.', { ride: existingActive });
    const route = computeRoute(body.pickup, body.dropoff, body.stop || null);
    if (!route) throw new BadRequestError('Please select valid pickup and dropoff locations.');

    const vehicleType = body.vehicleType || 'mini';
    let promo = body.promoCode ? db.data.promos.find(p => p.code.toUpperCase() === String(body.promoCode).trim().toUpperCase() && p.active) : null;
    if (promo && promo.code === 'FIRST50') {
      const alreadyUsed = db.data.rides.some(r => r.riderId === rider.id && r.promoCode === 'FIRST50' && r.status !== 'cancelled');
      if (alreadyUsed) promo = null;
    }
    const fareBreakdown = calculateFare(vehicleType, route.distanceKm, db.data.settings, route.pickup.nodeId, promo, !!route.stop);
    const paymentMethod = body.paymentMethod || 'wallet';
    if (paymentMethod === 'wallet' && rider.walletBalance < fareBreakdown.finalFare) {
      throw new BadRequestError(`Insufficient wallet balance (₹${rider.walletBalance}). Need ₹${fareBreakdown.finalFare}, or switch to Cash/UPI.`);
    }

    const isScheduled = Boolean(body.scheduledFor);
    const ride = {
      id: uid('ride'), riderId: rider.id, riderName: rider.name, riderPhone: rider.phone, riderRating: rider.rating || 4.9,
      driverId: null, driverSnapshot: null, vehicleType, pickup: route.pickup, stop: route.stop, dropoff: route.dropoff,
      routePoints: route.points, approachPoints: [], distanceKm: route.distanceKm, durationMin: fareBreakdown.durationMin,
      remainingKm: route.distanceKm, etaMin: fareBreakdown.durationMin, fareBreakdown, promoCode: fareBreakdown.appliedPromo,
      discount: fareBreakdown.discount, finalFare: fareBreakdown.finalFare, tip: 0, paymentMethod, paymentStatus: 'pending',
      status: isScheduled ? 'scheduled' : 'searching', otp: generateOtp(), scheduledFor: isScheduled ? body.scheduledFor : null,
      searchStartedAt: Date.now(), progress: 0, approachProgress: 0, autoDrive: true, rating: null, review: '', tags: [],
      cancelReason: null, cancelledBy: null, chat: [], createdAt: new Date().toISOString(), acceptedAt: null, arrivedAt: null, startedAt: null, completedAt: null
    };
    db.data.rides.unshift(ride);
    db.save();
    broadcast('ride_created', { ride });
    broadcast('ride_updated', { ride });
    json({ ride }, 201);
  });

  const getRideOrThrow = (id) => {
    const ride = db.data.rides.find(r => r.id === id);
    if (!ride) throw new NotFoundError('Ride not found.');
    return ride;
  };

  router.post('/rides/:id/accept', (ctx) => {
    requireAuth(ctx);
    const { params, body, json } = ctx;
    const ride = getRideOrThrow(params.id);
    if (ride.status !== 'searching') throw new BadRequestError(`Ride is no longer available (${ride.status}).`);
    let driver = body.driverId ? db.data.drivers.find(d => d.id === body.driverId) : null;
    if (!driver) {
      let pool = db.data.drivers.filter(d => d.online && d.status === 'idle' && d.vehicleType === ride.vehicleType);
      if (pool.length === 0) pool = db.data.drivers.filter(d => d.online && d.status === 'idle');
      pool.sort((a, b) => Math.hypot(a.x - ride.pickup.x, a.y - ride.pickup.y) - Math.hypot(b.x - ride.pickup.x, b.y - ride.pickup.y));
      driver = pool[0];
    }
    if (!driver) throw new NotFoundError('No available driver found.');
    if (!driver.online) throw new BadRequestError('Go Online first to accept rides.');
    if (driver.status !== 'idle') throw new BadRequestError('Driver already has an active trip.');
    simulator.assignDriverToRide(ride, driver);
    json({ ride, driver });
  });

  router.post('/rides/:id/arrive', (ctx) => {
    requireAuth(ctx);
    const { params, json } = ctx;
    const ride = getRideOrThrow(params.id);
    if (ride.status !== 'accepted') throw new BadRequestError('Ride is not in accepted state.');
    ride.status = 'arrived'; ride.approachProgress = 1; ride.pickupEtaMin = 0; ride.arrivedAt = new Date().toISOString();
    const driver = db.data.drivers.find(d => d.id === ride.driverId);
    if (driver) { driver.status = 'arrived'; driver.x = ride.pickup.x; driver.y = ride.pickup.y; driver.nodeId = ride.pickup.nodeId; }
    ride.chat.push({ id: uid('msg'), sender: 'driver', senderName: driver ? driver.name : 'Driver', text: `Arrived at ${ride.pickup.name}! Ready for OTP verification.`, timestamp: new Date().toISOString() });
    db.save();
    broadcast('ride_updated', { ride });
    json({ ride });
  });

  router.post('/rides/:id/verify-otp', (ctx) => {
    requireAuth(ctx);
    const { params, body, json } = ctx;
    const ride = getRideOrThrow(params.id);
    if (!['accepted', 'arrived'].includes(ride.status)) throw new BadRequestError('Ride cannot be started in its current state.');
    if (String(body.otp || '').trim() !== ride.otp) throw new BadRequestError('Incorrect 4-digit OTP. Please check with the rider.');
    ride.status = 'in_progress'; ride.startedAt = new Date().toISOString(); ride.progress = 0.02;
    const driver = db.data.drivers.find(d => d.id === ride.driverId);
    if (driver) { driver.status = 'in_trip'; driver.x = ride.pickup.x; driver.y = ride.pickup.y; }
    ride.chat.push({ id: uid('msg'), sender: 'system', senderName: 'Dehradun Junction', text: `OTP verified! Trip started toward ${ride.dropoff.name}. Have a safe ride!`, timestamp: new Date().toISOString() });
    db.save();
    broadcast('ride_updated', { ride });
    json({ ride });
  });

  router.post('/rides/:id/complete', (ctx) => {
    requireAuth(ctx);
    const { params, json } = ctx;
    const ride = getRideOrThrow(params.id);
    if (ride.status !== 'in_progress') throw new BadRequestError('Ride must be in progress to complete.');
    simulator.completeRide(ride);
    json({ ride });
  });

  router.post('/rides/:id/start-scheduled', (ctx) => {
    const { params, json } = ctx;
    const ride = getRideOrThrow(params.id);
    requireSelfOrAdmin(ctx, ride.riderId);
    if (ride.status !== 'scheduled') throw new BadRequestError('Ride is not scheduled.');
    ride.status = 'searching'; ride.searchStartedAt = Date.now();
    db.save();
    broadcast('ride_updated', { ride });
    json({ ride });
  });

  router.post('/rides/:id/cancel', (ctx) => {
    requireAuth(ctx);
    const { params, body, json } = ctx;
    const ride = getRideOrThrow(params.id);
    if ((body.cancelledBy || 'rider') === 'rider') requireSelfOrAdmin(ctx, ride.riderId);
    if (['completed', 'cancelled'].includes(ride.status)) throw new BadRequestError('Ride is already closed.');
    ride.status = 'cancelled'; ride.cancelReason = body.reason || 'Changed plans'; ride.cancelledBy = body.cancelledBy || 'rider'; ride.completedAt = new Date().toISOString();
    if (ride.driverId) {
      const driver = db.data.drivers.find(d => d.id === ride.driverId);
      if (driver) { driver.status = 'idle'; driver.currentRideId = null; }
    }
    db.save();
    broadcast('ride_updated', { ride });
    broadcast('drivers_updated', { drivers: db.data.drivers });
    json({ ride });
  });

  router.post('/rides/:id/chat', (ctx) => {
    requireAuth(ctx);
    const { params, body, json } = ctx;
    const ride = getRideOrThrow(params.id);
    const text = String(body.text || '').trim();
    if (!text) throw new BadRequestError('Message cannot be empty.');
    const sender = body.sender === 'driver' ? 'driver' : 'rider';
    const msg = { id: uid('msg'), sender, senderName: body.senderName || (sender === 'rider' ? ride.riderName : (ride.driverSnapshot?.name || 'Driver')), text, timestamp: new Date().toISOString() };
    ride.chat.push(msg);
    db.save();
    broadcast('ride_chat', { rideId: ride.id, message: msg });
    broadcast('ride_updated', { ride });
    if (sender === 'rider' && ride.driverSnapshot?.isBot && !['completed', 'cancelled'].includes(ride.status)) {
      setTimeout(() => {
        const reply = { id: uid('msg'), sender: 'driver', senderName: ride.driverSnapshot.name, text: getBotReply(text, ride), timestamp: new Date().toISOString() };
        ride.chat.push(reply); db.save();
        broadcast('ride_chat', { rideId: ride.id, message: reply }); broadcast('ride_updated', { ride });
      }, 1200);
    }
    json({ message: msg, ride });
  });

  router.post('/rides/:id/rate', (ctx) => {
    const { params, body, json } = ctx;
    const ride = getRideOrThrow(params.id);
    requireSelfOrAdmin(ctx, ride.riderId);
    const rating = Math.max(1, Math.min(5, Number(body.rating) || 5));
    const tip = Math.max(0, Math.min(2000, Math.round(Number(body.tip) || 0)));
    ride.rating = rating; ride.review = String(body.review || '').trim(); ride.tags = Array.isArray(body.tags) ? body.tags : [];
    if (tip > 0 && !ride.tip) {
      const rider = db.data.users.find(u => u.id === ride.riderId);
      const driver = db.data.drivers.find(d => d.id === ride.driverId);
      if (!rider || rider.walletBalance < tip) {
        throw new BadRequestError(`Insufficient wallet balance for ₹${tip} tip.`);
      }
      ride.tip = tip;
      rider.walletBalance = Math.round((rider.walletBalance - tip) * 100) / 100;
      db.data.transactions.unshift({ id: uid('txn'), userId: rider.id, type: 'debit', amount: tip, description: `Tip for ${driver ? driver.name : 'Driver'} (#${ride.id})`, rideId: ride.id, timestamp: new Date().toISOString() });
      if (driver) { driver.earningsToday = (driver.earningsToday || 0) + tip; driver.totalEarnings = (driver.totalEarnings || 0) + tip; }
    }
    const driver = db.data.drivers.find(d => d.id === ride.driverId);
    if (driver) driver.rating = Number((((driver.rating || 4.8) * 9 + rating) / 10).toFixed(2));
    db.save();
    broadcast('ride_updated', { ride });
    broadcast('users_updated', { users: db.data.users, transactions: db.data.transactions });
    json({ ride });
  });

  router.post('/rides/:id/sos', (ctx) => {
    const { params, body, json } = ctx;
    const ride = getRideOrThrow(params.id);
    requireSelfOrAdmin(ctx, ride.riderId);
    const alert = {
      id: uid('sos'), rideId: ride.id, riderName: ride.riderName,
      driverName: ride.driverSnapshot?.name || 'Unassigned', vehicleNumber: ride.driverSnapshot?.vehicleNumber || 'N/A',
      pickup: ride.pickup.name, dropoff: ride.dropoff.name, note: body.note || 'Emergency SOS triggered by rider during trip',
      status: 'active', createdAt: new Date().toISOString()
    };
    db.data.sosAlerts.unshift(alert);
    db.save();
    broadcast('sos_alert', { alert });
    json({ alert }, 201);
  });
}

module.exports = { registerRideRoutes };
