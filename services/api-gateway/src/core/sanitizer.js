function stripOtp(ride) {
  if (!ride || typeof ride !== 'object') return ride;
  const { otp, ...rest } = ride;
  return rest;
}

function sanitizeUserMinimal(u) {
  return {
    id: u.id,
    name: u.name,
    role: u.role,
    gender: u.gender || 'unspecified',
    rating: u.rating
  };
}

function sanitizeBootstrapForUser(data, ctxUser, catalogs) {
  const actorId = ctxUser?.userId || null;
  const isAdmin = ctxUser?.role === 'admin';

  const users = !actorId
    ? []
    : isAdmin
      ? data.users
      : data.users.map(u => (u.id === actorId ? u : sanitizeUserMinimal(u)));

  const rides = !actorId
    ? []
    : isAdmin
      ? data.rides.map(stripOtp)
      : data.rides
          .filter(r => r.riderId === actorId || ['searching', 'accepted', 'arrived', 'in_progress'].includes(r.status))
          .map(r => (r.riderId === actorId ? r : stripOtp(r)));

  const myCarpoolIds = new Set((data.carpools || []).filter(c => c.driverId === actorId).map(c => c.id));
  const carpools = (data.carpools || []).map(cp => {
    if (isAdmin || cp.driverId === actorId) return cp;
    return {
      ...cp,
      driverPhone: undefined,
      passengers: (cp.passengers || []).map(p => ({ ...p, note: undefined }))
    };
  });

  const carpoolBookings = !actorId
    ? []
    : isAdmin
      ? data.carpoolBookings
      : (data.carpoolBookings || [])
          .filter(b => b.userId === actorId || myCarpoolIds.has(b.carpoolId))
          .map(b => (b.userId === actorId ? b : stripOtp(b)));

  const travelBookings = !actorId
    ? []
    : isAdmin
      ? (data.travelBookings || [])
      : (data.travelBookings || []).filter(b => b.userId === actorId);

  const cityOrders = !actorId
    ? []
    : isAdmin
      ? (data.cityOrders || [])
      : (data.cityOrders || []).filter(o => o.userId === actorId);

  const priceAlerts = !actorId
    ? []
    : isAdmin
      ? (data.priceAlerts || [])
      : (data.priceAlerts || []).filter(a => a.userId === actorId);

  const studentApplications = !actorId
    ? []
    : isAdmin
      ? (data.studentApplications || [])
      : (data.studentApplications || []).filter(s => s.userId === actorId);

  const disputes = !actorId
    ? []
    : isAdmin
      ? (data.disputes || [])
      : (data.disputes || []).filter(d => d.userId === actorId);

  const driverPayouts = !actorId ? [] : (data.driverPayouts || []);

  const propertyInquiries = !actorId
    ? []
    : isAdmin
      ? (data.propertyInquiries || [])
      : (data.propertyInquiries || []).filter(i => i.userId === actorId);

  const partnerListings = (data.partnerListings || [])
    .filter(item => isAdmin || (actorId && item.ownerId === actorId) || item.status === 'approved')
    .map(item => (isAdmin || (actorId && item.ownerId === actorId) ? item : { ...item, gstOrRegNo: undefined }));

  const transactions = !actorId
    ? []
    : isAdmin
      ? data.transactions
      : data.transactions.filter(t => t.userId === actorId);

  const sosAlerts = !actorId
    ? []
    : isAdmin
      ? data.sosAlerts
      : (data.sosAlerts || []).filter(a => {
          const r = data.rides.find(x => x.id === a.rideId);
          return r && r.riderId === actorId;
        });

  return {
    ...catalogs,
    users,
    drivers: data.drivers,
    rides,
    carpools,
    carpoolBookings,
    carpoolRequests: data.carpoolRequests || [],
    travelBookings,
    cityOrders,
    priceAlerts,
    studentApplications,
    studentRoommates: data.studentRoommates || [],
    disputes,
    driverPayouts,
    properties: data.properties || [],
    propertyInquiries,
    partnerListings,
    transactions,
    promos: data.promos,
    sosAlerts,
    settings: data.settings
  };
}

function sanitizeBroadcastPayload(event, payload) {
  if (!payload || typeof payload !== 'object') return payload;
  if (event === 'ride_created' || event === 'ride_updated') {
    return { ...payload, ride: stripOtp(payload.ride) };
  }
  if (event === 'state_sync') {
    return {
      ...payload,
      rides: Array.isArray(payload.rides) ? payload.rides.map(stripOtp) : payload.rides
    };
  }
  if (event === 'users_updated' && Array.isArray(payload.users)) {
    return {
      users: payload.users.map(u => ({
        id: u.id, name: u.name, role: u.role, gender: u.gender || 'unspecified',
        rating: u.rating, totalRides: u.totalRides, walletBalance: u.walletBalance,
        savedPlaces: u.savedPlaces, savedWishlist: u.savedWishlist, medicalLocker: u.medicalLocker, gstProfile: u.gstProfile, referralApplied: Boolean(u.referralApplied), emergencyContact: u.emergencyContact
      })),
      transactions: Array.isArray(payload.transactions) ? payload.transactions.slice(0, 60) : undefined
    };
  }
  if (event === 'carpools_updated') {
    return {
      carpools: payload.carpools,
      carpoolRequests: payload.carpoolRequests,
      carpoolBookings: Array.isArray(payload.carpoolBookings)
        ? payload.carpoolBookings.map(stripOtp)
        : payload.carpoolBookings
    };
  }
  return payload;
}

module.exports = { sanitizeBootstrapForUser, sanitizeBroadcastPayload };
