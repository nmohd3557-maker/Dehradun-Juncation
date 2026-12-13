const { uid } = require('../../../packages/db/src/db');
const { estimateCarpoolMetrics } = require('./pricingEngine');
const { generateOtp } = require('../../auth-wallet-service/src/auth.service');
const { BadRequestError, ForbiddenError, NotFoundError, ConflictError } = require('../../api-gateway/src/core/appError');
const { requireAuth, requireSelfOrAdmin } = require('../../api-gateway/src/middleware/authMiddleware');

function registerCarpoolRoutes(router, { db, broadcast }) {
  router.post('/carpools/estimate', ({ body, json }) => {
    const stopovers = Array.isArray(body.stopovers) ? body.stopovers : [];
    json(estimateCarpoolMetrics(body.from, body.to, stopovers));
  });

  router.post('/carpools', (ctx) => {
    const { body, json } = ctx;
    const targetDriverId = body.driverId || ctx.user?.userId;
    requireSelfOrAdmin(ctx, targetDriverId);
    const user = db.data.users.find(u => u.id === targetDriverId);
    if (!user) throw new NotFoundError('User account not found.');
    const from = String(body.from || '').trim(), to = String(body.to || '').trim();
    if (!from || !to) throw new BadRequestError('Origin and destination are required.');

    const stopovers = Array.isArray(body.stopovers)
      ? body.stopovers.map(s => String(s).trim()).filter(Boolean)
      : String(body.stopoversText || '').split(',').map(s => s.trim()).filter(Boolean);

    const metrics = estimateCarpoolMetrics(from, to, stopovers);
    const totalSeats = Math.max(1, Math.min(6, Number(body.totalSeats) || 3));
    const pricePerSeat = Math.max(20, Math.round(Number(body.pricePerSeat) || metrics.recommendedPrice));

    const carpool = {
      id: uid('cp'), driverId: user.id, driverName: user.name, driverPhone: user.phone,
      driverRating: user.rating || 4.9, driverTrips: (user.totalRides || 0) + 1, driverVerified: true,
      driverBio: String(body.driverBio || 'Verified Dehradun Junction carpool host.').trim(),
      from, to, stopovers, date: body.date || new Date().toISOString().slice(0, 10), departureTime: body.departureTime || '09:00',
      distanceKm: metrics.distanceKm, durationMin: metrics.durationMin, routePoints: metrics.routePoints, pickup: metrics.pickup, dropoff: metrics.dropoff,
      totalSeats, availableSeats: totalSeats, pricePerSeat,
      vehicleModel: String(body.vehicleModel || 'Maruti Swift VXi').trim(),
      vehicleNumber: String(body.vehicleNumber || 'UK 07 AB 1234').trim().toUpperCase(),
      vehicleColor: String(body.vehicleColor || 'White').trim(),
      instantBook: body.instantBook !== false, ladiesOnly: Boolean(body.ladiesOnly), maxTwoInBack: body.maxTwoInBack !== false,
      preferences: { ac: body.preferences?.ac !== false, music: body.preferences?.music !== false, smoking: Boolean(body.preferences?.smoking), pets: Boolean(body.preferences?.pets), luggage: body.preferences?.luggage || 'Medium' },
      notes: String(body.notes || '').trim(), status: 'open', progress: 0, passengers: [],
      chat: [{ id: uid('cpmsg'), senderId: user.id, senderName: user.name, text: `Ride published: ${from} → ${to} (${totalSeats} seats @ ₹${pricePerSeat}/seat).`, timestamp: new Date().toISOString() }],
      createdAt: new Date().toISOString()
    };

    db.data.carpools.unshift(carpool);
    db.save();
    broadcast('carpools_updated', { carpools: db.data.carpools, carpoolBookings: db.data.carpoolBookings });
    json({ carpool }, 201);
  });

  const getCarpool = (id) => {
    const cp = db.data.carpools.find(c => c.id === id);
    if (!cp) throw new NotFoundError('Carpool ride not found.');
    return cp;
  };

  router.post('/carpools/:id/book', (ctx) => {
    const { params, body, json } = ctx;
    const cp = getCarpool(params.id);
    const targetUserId = body.userId || ctx.user?.userId;
    requireSelfOrAdmin(ctx, targetUserId);
    const user = db.data.users.find(u => u.id === targetUserId);
    if (!user) throw new NotFoundError('User not found.');
    if (cp.ladiesOnly && user.gender !== 'female') {
      throw new ForbiddenError('This carpool is Ladies Only. Set profile gender to Female to book.');
    }
    if (cp.driverId === user.id) throw new BadRequestError('You cannot book seats on your own published carpool.');
    if (cp.status !== 'open') throw new BadRequestError(`This carpool is currently ${cp.status}.`);
    const seats = Math.max(1, Math.min(4, Number(body.seats) || 1));
    if (seats > cp.availableSeats) throw new BadRequestError(`Only ${cp.availableSeats} seat(s) remaining.`);
    const existing = db.data.carpoolBookings.find(b => b.carpoolId === cp.id && b.userId === user.id && ['pending', 'confirmed'].includes(b.status));
    if (existing) throw new ConflictError('You already have an active booking on this carpool.');

    const subtotal = seats * cp.pricePerSeat, serviceFee = Math.round(subtotal * 0.05), totalAmount = subtotal + serviceFee;
    const paymentMethod = body.paymentMethod || 'wallet';
    if (paymentMethod === 'wallet' && user.walletBalance < totalAmount) {
      throw new BadRequestError(`Insufficient wallet balance (₹${user.walletBalance}). Need ₹${totalAmount} or choose Cash/UPI.`);
    }
    if (paymentMethod === 'wallet') {
      user.walletBalance = Math.round((user.walletBalance - totalAmount) * 100) / 100;
      db.data.transactions.unshift({ id: uid('txn'), userId: user.id, type: 'debit', amount: totalAmount, description: `Carpool ${seats} seat(s): ${cp.from} → ${cp.to} (#${cp.id.slice(-5)})`, rideId: cp.id, timestamp: new Date().toISOString() });
    }

    const status = cp.instantBook ? 'confirmed' : 'pending';
    const booking = {
      id: uid('cpb'), carpoolId: cp.id, userId: user.id, userName: user.name, userPhone: user.phone, userRating: user.rating || 4.9,
      seats, pricePerSeat: cp.pricePerSeat, serviceFee, totalAmount, paymentMethod, paymentStatus: paymentMethod === 'wallet' ? 'paid' : 'due_on_trip',
      pickupPoint: String(body.pickupPoint || cp.from).trim(), dropoffPoint: String(body.dropoffPoint || cp.to).trim(),
      note: String(body.note || '').trim(), otp: generateOtp(), status, rating: null, review: '', createdAt: new Date().toISOString()
    };
    cp.availableSeats = Math.max(0, cp.availableSeats - seats);
    cp.passengers.push({ bookingId: booking.id, userId: user.id, name: user.name, seats, status, rating: user.rating || 4.9, pickupPoint: booking.pickupPoint, dropoffPoint: booking.dropoffPoint, note: booking.note });
    cp.chat.push({ id: uid('cpmsg'), senderId: 'system', senderName: 'Dehradun Junction', text: status === 'confirmed' ? `✅ ${user.name} booked ${seats} seat(s) (Instant Book)!` : `⏳ ${user.name} requested ${seats} seat(s) — awaiting driver approval.`, timestamp: new Date().toISOString() });
    db.data.carpoolBookings.unshift(booking);
    db.save();
    broadcast('carpools_updated', { carpools: db.data.carpools, carpoolBookings: db.data.carpoolBookings });
    broadcast('users_updated', { users: db.data.users, transactions: db.data.transactions });
    json({ booking, carpool: cp }, 201);
  });

  router.post('/carpools/:id/respond', (ctx) => {
    const { params, body, json } = ctx;
    const cp = getCarpool(params.id);
    requireSelfOrAdmin(ctx, cp.driverId);
    const booking = db.data.carpoolBookings.find(b => b.id === body.bookingId && b.carpoolId === cp.id);
    if (!booking) throw new NotFoundError('Booking not found.');
    if (booking.status !== 'pending') throw new BadRequestError('Booking already processed.');
    const decision = body.decision === 'approve' ? 'confirmed' : 'rejected';
    booking.status = decision;
    const pax = cp.passengers.find(p => p.bookingId === booking.id);
    if (pax) pax.status = decision;
    if (decision === 'rejected') {
      cp.availableSeats = Math.min(cp.totalSeats, cp.availableSeats + booking.seats);
      if (booking.paymentMethod === 'wallet' && booking.paymentStatus === 'paid') {
        const u = db.data.users.find(x => x.id === booking.userId);
        if (u) { u.walletBalance = Math.round((u.walletBalance + booking.totalAmount) * 100) / 100; booking.paymentStatus = 'refunded'; db.data.transactions.unshift({ id: uid('txn'), userId: u.id, type: 'credit', amount: booking.totalAmount, description: `Refund: Carpool request declined (#${cp.id.slice(-5)})`, rideId: cp.id, timestamp: new Date().toISOString() }); }
      }
    }
    cp.chat.push({ id: uid('cpmsg'), senderId: 'system', senderName: 'Dehradun Junction', text: decision === 'confirmed' ? `✅ Driver approved ${booking.userName}'s ${booking.seats} seat(s)!` : `❌ Driver declined ${booking.userName}'s seat request.`, timestamp: new Date().toISOString() });
    db.save();
    broadcast('carpools_updated', { carpools: db.data.carpools, carpoolBookings: db.data.carpoolBookings });
    broadcast('users_updated', { users: db.data.users, transactions: db.data.transactions });
    json({ booking, carpool: cp });
  });

  router.post('/carpools/:id/cancel-booking', (ctx) => {
    const { params, body, json } = ctx;
    const cp = getCarpool(params.id);
    const booking = db.data.carpoolBookings.find(b => b.id === body.bookingId && b.carpoolId === cp.id);
    if (!booking) throw new NotFoundError('Booking not found.');
    requireSelfOrAdmin(ctx, booking.userId);
    if (!['pending', 'confirmed'].includes(booking.status)) throw new BadRequestError('Booking cannot be cancelled.');
    booking.status = 'cancelled';
    cp.availableSeats = Math.min(cp.totalSeats, cp.availableSeats + booking.seats);
    cp.passengers = cp.passengers.filter(p => p.bookingId !== booking.id);
    if (booking.paymentMethod === 'wallet' && booking.paymentStatus === 'paid') {
      const u = db.data.users.find(x => x.id === booking.userId);
      if (u) { u.walletBalance = Math.round((u.walletBalance + booking.totalAmount) * 100) / 100; booking.paymentStatus = 'refunded'; db.data.transactions.unshift({ id: uid('txn'), userId: u.id, type: 'credit', amount: booking.totalAmount, description: `Carpool cancellation refund (#${cp.id.slice(-5)})`, rideId: cp.id, timestamp: new Date().toISOString() }); }
    }
    cp.chat.push({ id: uid('cpmsg'), senderId: 'system', senderName: 'Dehradun Junction', text: `ℹ️ ${booking.userName} cancelled ${booking.seats} seat(s). Seats released.`, timestamp: new Date().toISOString() });
    db.save();
    broadcast('carpools_updated', { carpools: db.data.carpools, carpoolBookings: db.data.carpoolBookings });
    broadcast('users_updated', { users: db.data.users, transactions: db.data.transactions });
    json({ booking, carpool: cp });
  });

  router.post('/carpools/:id/status', (ctx) => {
    const { params, body, json } = ctx;
    const cp = getCarpool(params.id);
    requireSelfOrAdmin(ctx, cp.driverId);
    const nextStatus = body.status;
    if (!['in_progress', 'completed', 'cancelled'].includes(nextStatus)) throw new BadRequestError('Invalid carpool status.');
    cp.status = nextStatus;
    if (nextStatus === 'in_progress') { cp.progress = 0.25; cp.startedAt = new Date().toISOString(); }
    else if (nextStatus === 'completed') {
      cp.progress = 1; cp.completedAt = new Date().toISOString();
      const confirmed = db.data.carpoolBookings.filter(b => b.carpoolId === cp.id && b.status === 'confirmed');
      for (const b of confirmed) { b.status = 'completed'; b.paymentStatus = 'paid'; }
      const host = db.data.users.find(u => u.id === cp.driverId);
      const totalSeatRevenue = confirmed.reduce((s, b) => s + b.seats * b.pricePerSeat, 0);
      if (host && totalSeatRevenue > 0) {
        host.walletBalance = Math.round((host.walletBalance + totalSeatRevenue) * 100) / 100;
        db.data.transactions.unshift({ id: uid('txn'), userId: host.id, type: 'credit', amount: totalSeatRevenue, description: `Carpool payout: ${cp.from} → ${cp.to} (#${cp.id.slice(-5)})`, rideId: cp.id, timestamp: new Date().toISOString() });
      }
    } else if (nextStatus === 'cancelled') {
      const activeBookings = db.data.carpoolBookings.filter(b => b.carpoolId === cp.id && ['pending', 'confirmed'].includes(b.status));
      for (const b of activeBookings) {
        b.status = 'cancelled';
        if (b.paymentMethod === 'wallet' && b.paymentStatus === 'paid') {
          const u = db.data.users.find(x => x.id === b.userId);
          if (u) { u.walletBalance = Math.round((u.walletBalance + b.totalAmount) * 100) / 100; b.paymentStatus = 'refunded'; db.data.transactions.unshift({ id: uid('txn'), userId: u.id, type: 'credit', amount: b.totalAmount, description: `Refund: Carpool cancelled by host (#${cp.id.slice(-5)})`, rideId: cp.id, timestamp: new Date().toISOString() }); }
        }
      }
    }
    db.save();
    broadcast('carpools_updated', { carpools: db.data.carpools, carpoolBookings: db.data.carpoolBookings });
    broadcast('users_updated', { users: db.data.users, transactions: db.data.transactions });
    json({ carpool: cp });
  });

  router.post('/carpools/:id/chat', (ctx) => {
    requireAuth(ctx);
    const { params, body, json } = ctx;
    const cp = getCarpool(params.id);
    const text = String(body.text || '').trim();
    if (!text) throw new BadRequestError('Message cannot be empty.');
    const msg = { id: uid('cpmsg'), senderId: body.senderId || 'usr_rahul', senderName: body.senderName || 'Passenger', text, timestamp: new Date().toISOString() };
    cp.chat.push(msg); db.save();
    broadcast('carpool_chat', { carpoolId: cp.id, message: msg });
    broadcast('carpools_updated', { carpools: db.data.carpools, carpoolBookings: db.data.carpoolBookings });
    const isSeededHost = cp.driverId !== body.senderId && ['usr_arjun', 'usr_simran', 'usr_rohit', 'usr_priya', 'usr_vikram'].includes(cp.driverId);
    if (isSeededHost) {
      setTimeout(() => {
        const reply = { id: uid('cpmsg'), senderId: cp.driverId, senderName: cp.driverName, text: `Hi! Noted — we'll coordinate pickup right at ${cp.from} (${cp.departureTime}). See you!`, timestamp: new Date().toISOString() };
        cp.chat.push(reply); db.save();
        broadcast('carpool_chat', { carpoolId: cp.id, message: reply }); broadcast('carpools_updated', { carpools: db.data.carpools, carpoolBookings: db.data.carpoolBookings });
      }, 1100);
    }
    json({ message: msg, carpool: cp });
  });

  router.post('/carpools/:id/rate', (ctx) => {
    const { params, body, json } = ctx;
    const cp = getCarpool(params.id);
    const booking = db.data.carpoolBookings.find(b => b.id === body.bookingId && b.carpoolId === cp.id);
    if (!booking) throw new NotFoundError('Booking not found.');
    requireSelfOrAdmin(ctx, booking.userId);
    const rating = Math.max(1, Math.min(5, Number(body.rating) || 5));
    booking.rating = rating; booking.review = String(body.review || '').trim();
    cp.driverRating = Number((((cp.driverRating || 4.9) * 9 + rating) / 10).toFixed(2));
    db.save();
    broadcast('carpools_updated', { carpools: db.data.carpools, carpoolBookings: db.data.carpoolBookings });
    json({ booking, carpool: cp });
  });

  router.post('/carpools/requests', (ctx) => {
    const { body, json } = ctx;
    const targetUserId = body.userId || ctx.user?.userId;
    requireSelfOrAdmin(ctx, targetUserId);
    const user = db.data.users.find(u => u.id === targetUserId);
    if (!user) throw new NotFoundError('User not found.');

    const from = String(body.from || '').trim();
    const to = String(body.to || '').trim();
    if (!from || !to) throw new BadRequestError('Origin and destination are required.');

    const reqItem = {
      id: uid('cpr'),
      userId: user.id,
      userName: user.name,
      from: from.slice(0, 80),
      to: to.slice(0, 80),
      date: body.date || new Date().toISOString().slice(0, 10),
      time: body.time || '08:00',
      seats: Math.max(1, Math.min(4, Number(body.seats) || 1)),
      maxPrice: Math.max(30, Number(body.maxPrice) || 180),
      ladiesPreferred: Boolean(body.ladiesPreferred),
      note: String(body.note || '').trim().slice(0, 140),
      status: 'open',
      createdAt: new Date().toISOString()
    };

    if (!Array.isArray(db.data.carpoolRequests)) db.data.carpoolRequests = [];
    db.data.carpoolRequests.unshift(reqItem);
    db.save();
    broadcast('carpools_updated', { carpoolRequests: db.data.carpoolRequests });
    json({ request: reqItem }, 201);
  });

  router.post('/carpools/requests/:id/match', (ctx) => {
    requireAuth(ctx);
    const { params, json } = ctx;
    const list = db.data.carpoolRequests || [];
    const reqItem = list.find(r => r.id === params.id);
    if (!reqItem) throw new NotFoundError('Ride request not found.');
    reqItem.status = 'matched';
    reqItem.matchedBy = ctx.user?.userId;
    db.save();
    broadcast('carpools_updated', { carpoolRequests: db.data.carpoolRequests });
    json({ request: reqItem });
  });
}

module.exports = { registerCarpoolRoutes };
