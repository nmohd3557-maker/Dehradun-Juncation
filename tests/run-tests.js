const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { EventEmitter } = require('events');

const mapEngine = require('../services/mobility-service/src/mapEngine');
const pricing = require('../services/mobility-service/src/pricingEngine');
const authSvc = require('../services/auth-wallet-service/src/auth.service');
const { LocalDB, PostgresAdapter } = require('../packages/db');
const { DispatchSimulator } = require('../services/mobility-service/src/dispatchSimulator');
const { Router } = require('../services/api-gateway/src/core/router');
const { jsonBody } = require('../services/api-gateway/src/middleware/jsonBody');
const { authMiddleware } = require('../services/api-gateway/src/middleware/authMiddleware');
const { ADMIN_PASSCODE } = require('../packages/shared-config');
const { registerHealthRoutes } = require('../services/api-gateway/src/routes/health.routes');
const { registerAuthRoutes } = require('../services/auth-wallet-service/src/auth.routes');
const { registerWalletRoutes } = require('../services/auth-wallet-service/src/wallet.routes');
const { registerRideRoutes } = require('../services/mobility-service/src/rides.routes');
const { registerCarpoolRoutes } = require('../services/mobility-service/src/carpools.routes');
const { registerBookingRoutes } = require('../services/travel-supply-service/src/bookings.routes');
const { registerPropertyRoutes } = require('../services/city-verticals-service/src/properties.routes');
const { registerCityHubRoutes } = require('../services/city-verticals-service/src/cityhub.routes');
const { registerPartnerRoutes } = require('../services/city-verticals-service/src/partners.routes');
const { registerPaymentRoutes, signPaymentPayload } = require('../services/booking-payment-service/src/payments.routes');
const { registerDriverRoutes } = require('../services/mobility-service/src/drivers.routes');
const { registerAdminRoutes } = require('../services/booking-payment-service/src/admin.routes');

const ROOT = path.join(__dirname, '..');

function walkFiles(dir, ext) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full, ext));
    else if (entry.name.endsWith(ext)) out.push(full);
  }
  return out;
}

async function invokeRouter(router, method, pathname, body = null, token = null, extraHeaders = {}) {
  const req = new EventEmitter();
  req.method = method; req.url = pathname;
  req.headers = { 'content-type': 'application/json', ...extraHeaders };
  if (token) req.headers.authorization = `Bearer ${token}`;
  req.socket = { remoteAddress: '127.0.0.1' }; req.destroy = () => {};
  const res = {
    statusCode: 200, headers: {}, body: '', writableEnded: false,
    setHeader(k, v) { this.headers[k] = v; },
    writeHead(status, h) { this.statusCode = status; Object.assign(this.headers, h || {}); },
    end(chunk = '') { this.body += chunk; this.writableEnded = true; }
  };
  const [cleanPath, qs = ''] = String(pathname || '').split('?');
  const handlePromise = router.handle(req, res, cleanPath, new URLSearchParams(qs));
  if (body !== null && ['POST', 'PATCH', 'PUT'].includes(method)) req.emit('data', Buffer.from(JSON.stringify(body)));
  req.emit('end');
  await handlePromise;
  return { status: res.statusCode, data: res.body ? JSON.parse(res.body) : null };
}

async function run() {
  let passed = 0;
  const test = async (name, fn) => { await fn(); passed += 1; console.log(`  ✓ ${name}`); };

  console.log('\n🧪 Running Dehradun Junction Full-Stack Test Suite...\n');

  await test('Syntax check all microservices, packages & classic-web ES module files', () => {
    const backendFiles = [
      path.join(ROOT, 'server.js'),
      ...walkFiles(path.join(ROOT, 'packages'), '.js'),
      ...walkFiles(path.join(ROOT, 'services'), '.js')
    ];
    for (const f of backendFiles) execFileSync(process.execPath, ['--check', f]);
    const frontendFiles = walkFiles(path.join(ROOT, 'apps', 'classic-web', 'src'), '.js');
    for (const f of frontendFiles) execFileSync(process.execPath, ['--check', '--input-type=module'], { input: fs.readFileSync(f) });
  });

  await test('MapEngine computes multi-stop Dijkstra route & interpolates polyline', () => {
    const route = mapEngine.computeRoute('n_station', 'n_airport', 'n_mall');
    assert(route && route.points.length >= 4 && route.distanceKm > 2);
    const mid = mapEngine.interpolatePolyline(route.points, 0.5);
    assert(typeof mid.x === 'number' && typeof mid.y === 'number');
  });

  await test('PricingEngine calculates surge, GST, promos & intercity Dehradun distances', () => {
    const route = mapEngine.computeRoute('n_connaught', 'n_airport');
    const ests = pricing.getAllEstimates(route, { surgeMultiplier: 1.5, surgeZones: [] }, { code: 'FIRST50', type: 'percent', value: 50, maxDiscount: 100, minFare: 60, active: true });
    assert.strictEqual(ests.length, 6);
    assert(ests.every(e => e.finalFare >= 15 && e.surgeMultiplier === 1.5 && e.discount > 0));
    const cpIn = pricing.estimateCarpoolMetrics('Dehradun Junction', 'Haridwar (Har Ki Pauri)', ['Jolly Grant Airport']);
    assert(cpIn.withinRadius === true && cpIn.distanceKm > 0);
    const cpOut = pricing.estimateCarpoolMetrics('Dehradun Junction', 'Delhi ISBT Kashmere Gate', []);
    assert(cpOut.withinRadius === true && cpOut.distanceKm > 150);
    const cpUnknown = pricing.estimateCarpoolMetrics('Dehradun Junction', 'Varanasi', []);
    assert.strictEqual(cpUnknown.withinRadius, true);
  });

  await test('AuthService signs & verifies HMAC-SHA256 tokens and rejects tampering', () => {
    const token = authSvc.signToken({ userId: 'usr_rahul', role: 'rider' });
    assert.strictEqual(authSvc.verifyToken(token).userId, 'usr_rahul');
    assert.strictEqual(authSvc.verifyToken(token.slice(0, -2) + 'xx'), null);
  });

  const testDbPath = path.join(ROOT, 'data', 'test-db.tmp.json');
  for (const p of [testDbPath, `${testDbPath.replace(/\.json$/i, '.sqlite')}`, `${testDbPath.replace(/\.json$/i, '.sqlite')}-wal`, `${testDbPath.replace(/\.json$/i, '.sqlite')}-shm`]) {
    if (fs.existsSync(p)) fs.unlinkSync(p);
  }
  const db = new LocalDB(testDbPath);
  const broadcast = () => {};
  const sim = new DispatchSimulator(db, broadcast);

  const router = new Router();
  router.use(jsonBody);
  router.use(authMiddleware);
  const deps = { db, sseHub: { count: () => 0, subscribe: () => {} }, broadcast, simulator: sim };
  router.mount('/api', registerHealthRoutes, deps);
  router.mount('/api', registerAuthRoutes, deps);
  router.mount('/api', registerWalletRoutes, deps);
  router.mount('/api', registerRideRoutes, deps);
  router.mount('/api', registerCarpoolRoutes, deps);
  router.mount('/api', registerBookingRoutes, deps);
  router.mount('/api', registerPropertyRoutes, deps);
  router.mount('/api', registerCityHubRoutes, deps);
  router.mount('/api', registerPartnerRoutes, deps);
  router.mount('/api', registerPaymentRoutes, deps);
  router.mount('/api', registerDriverRoutes, deps);
  router.mount('/api', registerAdminRoutes, deps);

  const rahulSess = await invokeRouter(router, 'POST', '/api/auth/demo-session', { userId: 'usr_rahul' });
  const rahulToken = rahulSess.data.token;

  await test('Security: Auth enforcement, RBAC, IDOR block & sanitized public bootstrap', async () => {
    const anonRide = await invokeRouter(router, 'POST', '/api/rides', { riderId: 'usr_rahul', pickup: 'n_station', dropoff: 'n_airport' });
    assert.strictEqual(anonRide.status, 401);

    const anonBootstrap = await invokeRouter(router, 'GET', '/api/bootstrap');
    assert.strictEqual(anonBootstrap.status, 200);
    assert.strictEqual(anonBootstrap.data.users.length, 0);
    assert.strictEqual(anonBootstrap.data.rides.length, 0);

    const riderAdminAttempt = await invokeRouter(router, 'PATCH', '/api/admin/settings', { surgeMultiplier: 2.0 }, rahulToken);
    assert.strictEqual(riderAdminAttempt.status, 403);

    const badAdminLogin = await invokeRouter(router, 'POST', '/api/auth/admin-login', { passcode: 'wrong' });
    assert.strictEqual(badAdminLogin.status, 403);

    const goodAdminLogin = await invokeRouter(router, 'POST', '/api/auth/admin-login', { passcode: ADMIN_PASSCODE });
    assert.strictEqual(goodAdminLogin.status, 200);
    assert.strictEqual((await invokeRouter(router, 'PATCH', '/api/admin/settings', { surgeMultiplier: 1.2 }, goodAdminLogin.data.token)).status, 200);
    await invokeRouter(router, 'PATCH', '/api/admin/settings', { surgeMultiplier: 1.0 }, goodAdminLogin.data.token);
  });

  await test('Health, Bootstrap, Top 10 Hospitals/Colleges & Places Catalog', async () => {
    const h = await invokeRouter(router, 'GET', '/api/health');
    assert.strictEqual(h.status, 200);
    assert.strictEqual(h.data.maxRadiusKm, null);
    assert(h.data.providers && h.data.providers.payment && h.data.providers.sms && h.data.providers.maps);
    const b = await invokeRouter(router, 'GET', '/api/bootstrap', null, rahulToken);
    assert.strictEqual(b.status, 200);
    assert.strictEqual(b.data.hospitals.length, 10);
    assert.strictEqual(b.data.colleges.length, 10);
    assert.strictEqual(b.data.connectedHubs.length, 4);
    assert.strictEqual(b.data.itineraries.length, 4);
    assert(b.data.places.length >= 20 && b.data.places.every(p => p.distanceFromDdnKm > 0 && p.timings && p.transportOptions.length > 0 && p.imageUrl && p.foodNearby && p.roundTripFare > 0));
    assert(b.data.visitorEssentials.arrivalHubs.length >= 3);

    const intercityDelhi = await invokeRouter(router, 'POST', '/api/carpools', {
      driverId: 'usr_rahul', from: 'Dehradun Junction', to: 'Delhi ISBT Kashmere Gate', totalSeats: 3, pricePerSeat: 500
    }, rahulToken);
    assert.strictEqual(intercityDelhi.status, 201);
    const intercityVaranasi = await invokeRouter(router, 'POST', '/api/carpools', {
      driverId: 'usr_rahul', from: 'Dehradun Junction', to: 'Varanasi', totalSeats: 2, pricePerSeat: 500
    }, rahulToken);
    assert.strictEqual(intercityVaranasi.status, 201);
  });

  await test('Full Ola/Uber Ride lifecycle & tip wallet guard: book -> accept -> arrive -> OTP -> complete -> rate', async () => {
    const created = await invokeRouter(router, 'POST', '/api/rides', {
      riderId: 'usr_rahul', pickup: 'n_station', dropoff: 'n_airport', vehicleType: 'sedan', paymentMethod: 'wallet'
    }, rahulToken);
    assert.strictEqual(created.status, 201);
    const ride = created.data.ride;
    assert.strictEqual((await invokeRouter(router, 'POST', `/api/rides/${ride.id}/accept`, { driverId: 'drv_vikram' }, rahulToken)).status, 200);
    assert.strictEqual((await invokeRouter(router, 'POST', `/api/rides/${ride.id}/arrive`, {}, rahulToken)).status, 200);
    if (ride.otp !== '0000') assert.strictEqual((await invokeRouter(router, 'POST', `/api/rides/${ride.id}/verify-otp`, { otp: '0000' }, rahulToken)).status, 400);
    assert.strictEqual((await invokeRouter(router, 'POST', `/api/rides/${ride.id}/verify-otp`, { otp: ride.otp }, rahulToken)).status, 200);
    assert.strictEqual((await invokeRouter(router, 'POST', `/api/rides/${ride.id}/complete`, {}, rahulToken)).status, 200);

    // Excessive tip exceeding wallet must fail without crediting driver
    const overTip = await invokeRouter(router, 'POST', `/api/rides/${ride.id}/rate`, { rating: 5, tip: 2000 }, rahulToken);
    assert.strictEqual(overTip.status, 400);
    assert.strictEqual((await invokeRouter(router, 'POST', `/api/rides/${ride.id}/rate`, { rating: 5, tip: 25 }, rahulToken)).status, 200);
  });

  await test('BlaBlaCar Carpool lifecycle & Ladies-Only enforcement: publish -> book -> approve -> complete', async () => {
    const pub = await invokeRouter(router, 'POST', '/api/carpools', {
      driverId: 'usr_rahul', from: 'Dehradun Junction', to: 'Mussoorie Mall Road', totalSeats: 3, pricePerSeat: 150, instantBook: false
    }, rahulToken);
    assert.strictEqual(pub.status, 201);
    const cp = pub.data.carpool;
    const u2 = await invokeRouter(router, 'POST', '/api/auth/login', { name: 'Ananya Rawat', phone: '9876512345', gender: 'female' });
    const u2Token = u2.data.token;

    // Rahul cannot topup Ananya's wallet (IDOR blocked)
    assert.strictEqual((await invokeRouter(router, 'POST', '/api/wallet/topup', { userId: u2.data.user.id, amount: 500 }, rahulToken)).status, 403);

    const book = await invokeRouter(router, 'POST', `/api/carpools/${cp.id}/book`, { userId: u2.data.user.id, seats: 2, paymentMethod: 'wallet' }, u2Token);
    assert.strictEqual(book.data.booking.status, 'pending');
    const approve = await invokeRouter(router, 'POST', `/api/carpools/${cp.id}/respond`, { bookingId: book.data.booking.id, decision: 'approve' }, rahulToken);
    assert.strictEqual(approve.data.booking.status, 'confirmed');
    const complete = await invokeRouter(router, 'POST', `/api/carpools/${cp.id}/status`, { status: 'completed' }, rahulToken);
    assert.strictEqual(complete.data.carpool.status, 'completed');

    // Ladies-only carpool blocks unspecified/male rider, allows female rider
    const ladiesCp = await invokeRouter(router, 'POST', '/api/carpools', {
      driverId: 'usr_rahul', from: 'Dehradun Junction', to: 'Rishikesh Tapovan', totalSeats: 2, pricePerSeat: 150, ladiesOnly: true
    }, rahulToken);
    const maleOrOther = await invokeRouter(router, 'POST', '/api/auth/login', { name: 'Rohan Negi', phone: '9876599999', gender: 'male' });
    assert.strictEqual((await invokeRouter(router, 'POST', `/api/carpools/${ladiesCp.data.carpool.id}/book`, { userId: maleOrOther.data.user.id, seats: 1 }, maleOrOther.data.token)).status, 403);
    assert.strictEqual((await invokeRouter(router, 'POST', `/api/carpools/${ladiesCp.data.carpool.id}/book`, { userId: u2.data.user.id, seats: 1 }, u2Token)).status, 201);

    // Ride Request Board post & match
    const reqCreate = await invokeRouter(router, 'POST', '/api/carpools/requests', {
      userId: 'usr_rahul', from: 'Dehradun Junction', to: 'Haridwar', seats: 2, maxPrice: 175
    }, rahulToken);
    assert.strictEqual(reqCreate.status, 201);
    assert.strictEqual(reqCreate.data.request.status, 'open');
    const reqMatch = await invokeRouter(router, 'POST', `/api/carpools/requests/${reqCreate.data.request.id}/match`, {}, u2Token);
    assert.strictEqual(reqMatch.status, 200);
    assert.strictEqual(reqMatch.data.request.status, 'matched');
  });

  await test('Travel & Stay Booking server-side price lookup & anti-tampering checkout & refund', async () => {
    const missingOption = await invokeRouter(router, 'POST', '/api/travel/bookings', {
      userId: 'usr_rahul', serviceType: 'helicopter', quantity: 1, unitPrice: 1, paymentMethod: 'upi'
    }, rahulToken);
    assert.strictEqual(missingOption.status, 400);

    const tb = await invokeRouter(router, 'POST', '/api/travel/bookings', {
      userId: 'usr_rahul', optionId: 'heli_1', serviceType: 'helicopter', quantity: 1, unitPrice: 1, paymentMethod: 'upi'
    }, rahulToken);
    assert.strictEqual(tb.status, 201);
    assert.strictEqual(tb.data.booking.unitPrice, 7850);
    assert.strictEqual(tb.data.booking.totalAmount, 8243);
    assert.strictEqual(tb.data.booking.status, 'confirmed');
    const cancel = await invokeRouter(router, 'POST', `/api/travel/bookings/${tb.data.booking.id}/cancel`, {}, rahulToken);
    assert.strictEqual(cancel.status, 200);
    assert.strictEqual(cancel.data.booking.status, 'cancelled');
  });

  await test('Property Hub: Rent & Sale Flat / Property / Land / Shop listing, post & site visit inquiry', async () => {
    const listRes = await invokeRouter(router, 'GET', '/api/properties');
    assert.strictEqual(listRes.status, 200);
    assert(listRes.data.properties.length >= 10);

    const postRes = await invokeRouter(router, 'POST', '/api/properties', {
      userId: 'usr_rahul', listingType: 'rent', propertyType: 'shop',
      title: 'Corner Retail Shop Rajpur Rd', area: 'Jakhan, Rajpur Rd', price: 32000, areaSize: '420 sq.ft'
    }, rahulToken);
    assert.strictEqual(postRes.status, 201);
    assert.strictEqual(postRes.data.property.listingType, 'rent');

    const inqRes = await invokeRouter(router, 'POST', `/api/properties/${postRes.data.property.id}/inquire`, {
      userId: 'usr_rahul', visitDate: '2026-12-15', visitTime: '11:30', note: 'Need medical shop space'
    }, rahulToken);
    assert.strictEqual(inqRes.status, 201);
    assert.strictEqual(inqRes.data.inquiry.status, 'scheduled');
  });

  await test('City Hub: SQLite persistence, Rentals, Shifting/OPD/Tiffin orders, Wishlist, Alerts & AI Planner', async () => {
    const catRes = await invokeRouter(router, 'GET', '/api/cityhub/catalog');
    assert.strictEqual(catRes.status, 200);
    assert(catRes.data.rentals.length >= 4 && catRes.data.vikramRoutes.length >= 4 && catRes.data.foodAndBazaars.length >= 4);
    assert(catRes.data.medicalCare && catRes.data.medicalCare.AMBULANCE_FLEET.length >= 4 && catRes.data.medicalCare.DOCTORS_DIRECTORY.length >= 6);

    const balBefore = db.data.users.find(u => u.id === 'usr_rahul').walletBalance;
    const ordRes = await invokeRouter(router, 'POST', '/api/cityhub/orders', {
      userId: 'usr_rahul', orderType: 'rental', optionId: 'rnt_activa6g', units: 24, paymentMethod: 'wallet', kycAccepted: true
    }, rahulToken);
    assert.strictEqual(ordRes.status, 201);
    assert(ordRes.data.order.totalAmount > 449 && ordRes.data.order.verificationPin);
    const balAfter = db.data.users.find(u => u.id === 'usr_rahul').walletBalance;
    assert(balAfter < balBefore);

    const canRes = await invokeRouter(router, 'POST', `/api/cityhub/orders/${ordRes.data.order.id}/cancel`, {}, rahulToken);
    assert.strictEqual(canRes.status, 200);
    assert.strictEqual(canRes.data.order.paymentStatus, 'refunded');
    assert.strictEqual(db.data.users.find(u => u.id === 'usr_rahul').walletBalance, balBefore);

    const favRes = await invokeRouter(router, 'POST', '/api/cityhub/favorites/toggle', {
      userId: 'usr_rahul', kind: 'food', itemId: 'food_paltan', title: 'Paltan Bazaar'
    }, rahulToken);
    assert.strictEqual(favRes.status, 200);
    assert.strictEqual(favRes.data.saved, true);

    const altRes = await invokeRouter(router, 'POST', '/api/cityhub/price-alerts', {
      userId: 'usr_rahul', routeLabel: 'Clock Tower → Mussoorie', targetPrice: 400
    }, rahulToken);
    assert.strictEqual(altRes.status, 201);

    const aiRes = await invokeRouter(router, 'POST', '/api/cityhub/ai-planner', {
      prompt: 'Subah 8 baje Mussoorie jana hai 4 logo ko budget plan banao'
    }, rahulToken);
    assert.strictEqual(aiRes.status, 200);
    assert(aiRes.data.plan.steps.length >= 3 && aiRes.data.plan.estimatedTotal > 0);

    // Medical Care order flows: Ambulance, Doctor OPD, Diagnostics, Med Gear, Attendant, Physio, Ayurveda, Vax, Dialysis
    const medCases = [
      ['ambulance', 'amb_icu'],
      ['doctor_opd', 'doc_cardio_1'],
      ['diagnostic', 'diag_mri'],
      ['med_gear', 'gear_oxygen'],
      ['attendant_care', 'care_nurse'],
      ['physio', 'phy_home'],
      ['ayurveda', 'ayur_panchakarma'],
      ['vaccination', 'vax_home_child'],
      ['dialysis', 'spec_dialysis']
    ];
    for (const [orderType, optionId] of medCases) {
      const mRes = await invokeRouter(router, 'POST', '/api/cityhub/orders', {
        userId: 'usr_rahul', orderType, optionId, paymentMethod: 'upi'
      }, rahulToken);
      assert.strictEqual(mRes.status, 201);
      assert(mRes.data.order.totalAmount > 0 && mRes.data.order.code);
    }

    const lckRes = await invokeRouter(router, 'POST', '/api/cityhub/medical-locker', {
      userId: 'usr_rahul', bloodGroup: 'O+', allergies: 'Dust', newRecordTitle: 'Lipid Profile Dehradun', newRecordHospital: 'Synergy'
    }, rahulToken);
    assert.strictEqual(lckRes.status, 200);
    assert.strictEqual(lckRes.data.medicalLocker.bloodGroup, 'O+');
    assert(lckRes.data.medicalLocker.records.some(r => r.title === 'Lipid Profile Dehradun'));

    // Student Hub order flows & Internship application
    assert(catRes.data.studentHub && catRes.data.studentHub.PG_HOSTELS_LIST.length >= 6);
    for (const [orderType, optionId] of [['stu_pg_lock', 'pg_tok_shivalik'], ['stu_library', 'lib_doon_silent'], ['stu_bazaar', 'baz_laptop_rent']]) {
      const sRes = await invokeRouter(router, 'POST', '/api/cityhub/orders', {
        userId: 'usr_rahul', orderType, optionId, paymentMethod: 'upi'
      }, rahulToken);
      assert.strictEqual(sRes.status, 201);
      assert(sRes.data.order.totalAmount > 0);
    }
    const appRes = await invokeRouter(router, 'POST', '/api/cityhub/student-apply', {
      userId: 'usr_rahul', internId: 'int_itpark_dev'
    }, rahulToken);
    assert.strictEqual(appRes.status, 201);
    assert.strictEqual(appRes.data.application.internId, 'int_itpark_dev');

    // Explore Adventure/Camping & Property Extra catalog verification
    assert(catRes.data.exploreExtra && catRes.data.exploreExtra.adventures.length >= 4 && catRes.data.propertyExtra.circleRates.length >= 5);
    for (const [orderType, optionId] of [['adventure', 'adv_rafting_16'], ['camping', 'camp_dhanaulti']]) {
      const eRes = await invokeRouter(router, 'POST', '/api/cityhub/orders', {
        userId: 'usr_rahul', orderType, optionId, paymentMethod: 'upi'
      }, rahulToken);
      assert.strictEqual(eRes.status, 201);
      assert(eRes.data.order.totalAmount > 0);
    }

    // Travel Plus order flows (Hourly transit, Tempo, Combo, Workation, Group Charter, Rewards & GST Profile)
    assert(catRes.data.travelPlus && catRes.data.travelPlus.HOURLY_STAYS_AND_LOCKERS.length >= 4);
    for (const [orderType, optionId] of [
      ['trv_hourly', 'trv_hr_3'], ['trv_tempo', 'trv_cab_tempo12'], ['trv_package', 'trv_pkg_muss'],
      ['trv_workation', 'trv_wrk_rajpur'], ['trv_charter', 'trv_grp_volvo45'], ['trv_reward_pass', 'trv_pass_silver']
    ]) {
      const tRes = await invokeRouter(router, 'POST', '/api/cityhub/orders', {
        userId: 'usr_rahul', orderType, optionId, paymentMethod: 'upi'
      }, rahulToken);
      assert.strictEqual(tRes.status, 201);
      assert(tRes.data.order.totalAmount > 0);
    }
    const gstRes = await invokeRouter(router, 'POST', '/api/cityhub/gst-profile', {
      userId: 'usr_rahul', companyName: 'Doon Valley Tech LLP', gstin: '05aaacd9988f1z1', billingEmail: 'fin@doon.in'
    }, rahulToken);
    assert.strictEqual(gstRes.status, 200);
    assert.strictEqual(gstRes.data.gstProfile.gstin, '05AAACD9988F1Z1');

    // Verify city extras catalogs & SQLite reload persistence (before finalizing post-suite checks)
    assert(catRes.data.travelPlus && catRes.data.travelPlus.HOURLY_STAYS_AND_LOCKERS.length >= 4);
    assert(catRes.data.parcelOptions.length >= 3 && catRes.data.roadWeatherAlerts.length >= 4 && catRes.data.eventsCalendar.length >= 4);
    assert(catRes.data.propertyLocalities.length >= 5 && catRes.data.cityParkingTraffic.length >= 4 && catRes.data.cityGovtDirectory.length >= 5 && catRes.data.driverCngPumps.length >= 4);
    assert(catRes.data.campusBusRoutes.length >= 4 && catRes.data.foodVouchers.length >= 4);
    assert(catRes.data.seniorCareServices.length >= 3 && catRes.data.petCareServices.length >= 3 && catRes.data.corporatePasses.length >= 2);
    assert(catRes.data.helpFaqs.length >= 5 && catRes.data.altitudeFirstAid.length >= 4);
  });

  await test('Parcel, Explore/Property Extras, Travel Promos, Roommates, Food Vouchers & SQLite Persistence', async () => {
    // 1. Referral code DOON50 (invalid rejected, valid credits ₹50 once, repeat rejected)
    const badRef = await invokeRouter(router, 'POST', '/api/cityhub/referral/apply', { userId: 'usr_rahul', code: 'WRONG99' }, rahulToken);
    assert.strictEqual(badRef.status, 400);
    const balPreRef = db.data.users.find(u => u.id === 'usr_rahul').walletBalance;
    const goodRef = await invokeRouter(router, 'POST', '/api/cityhub/referral/apply', { userId: 'usr_rahul', code: 'DOON50' }, rahulToken);
    assert.strictEqual(goodRef.status, 200);
    assert.strictEqual(goodRef.data.bonus, 50);
    assert.strictEqual(db.data.users.find(u => u.id === 'usr_rahul').walletBalance, balPreRef + 50);
    const repeatRef = await invokeRouter(router, 'POST', '/api/cityhub/referral/apply', { userId: 'usr_rahul', code: 'DOON50' }, rahulToken);
    assert.strictEqual(repeatRef.status, 400);

    // 2. Express Parcel Order + Dispute Creation + Admin Resolution
    const prcRes = await invokeRouter(router, 'POST', '/api/cityhub/orders', {
      userId: 'usr_rahul', orderType: 'parcel', optionId: 'prc_bike', pickupNote: 'Clock Tower -> UPES Bidholi', paymentMethod: 'upi'
    }, rahulToken);
    assert.strictEqual(prcRes.status, 201);
    assert.strictEqual(prcRes.data.order.orderType, 'parcel');

    const dspRes = await invokeRouter(router, 'POST', '/api/cityhub/disputes', {
      userId: 'usr_rahul', category: 'lost_item', rideId: 'rd_seed_1', title: 'Left Umbrella in Cab', description: 'Black folding umbrella left on rear seat near Clock Tower.'
    }, rahulToken);
    assert.strictEqual(dspRes.status, 201);
    assert.strictEqual(dspRes.data.dispute.status, 'open');

    const adminLogin = await invokeRouter(router, 'POST', '/api/auth/admin-login', { passcode: ADMIN_PASSCODE });
    const adminToken = adminLogin.data.token;
    const rsvRes = await invokeRouter(router, 'POST', `/api/admin/disputes/${dspRes.data.dispute.id}/resolve`, {
      resolutionNote: 'Captain returned item to Dehradun Junction lost-and-found counter'
    }, adminToken);
    assert.strictEqual(rsvRes.status, 200);
    assert.strictEqual(rsvRes.data.dispute.status, 'resolved');

    // 3. Cancel Property Site Visit Inquiry
    const inqId = db.data.propertyInquiries.find(i => i.userId === 'usr_rahul')?.id;
    assert(inqId, 'Expected rahul property inquiry from prior test');
    const cxlInqRes = await invokeRouter(router, 'POST', `/api/properties/inquiries/${inqId}/cancel`, {}, rahulToken);
    assert.strictEqual(cxlInqRes.status, 200);
    assert.strictEqual(cxlInqRes.data.inquiry.status, 'cancelled');

    const ownProp = db.data.properties.find(p => p.ownerId === 'usr_rahul');
    assert(ownProp, 'Expected property owned by usr_rahul');
    const propStatusRes = await invokeRouter(router, 'PATCH', `/api/properties/${ownProp.id}/status`, { status: 'rented' }, rahulToken);
    assert.strictEqual(propStatusRes.status, 200);
    assert.strictEqual(propStatusRes.data.property.status, 'rented');

    // 4. Driver Instant Bank Payout + Pre-Trip Hill Safety Checklist
    const firstDriver = db.data.drivers.find(d => (d.earningsToday || 0) >= 50) || db.data.drivers[0];
    if ((firstDriver.earningsToday || 0) < 50) firstDriver.earningsToday = 450;
    const expectedAmt = Math.round(firstDriver.earningsToday);
    const payRes = await invokeRouter(router, 'POST', `/api/drivers/${firstDriver.id}/payout`, { upiId: 'captain@okaxis' }, rahulToken);
    assert.strictEqual(payRes.status, 201);
    assert.strictEqual(payRes.data.payout.amount, expectedAmt);
    assert.strictEqual(payRes.data.payout.method, 'captain@okaxis');
    assert.strictEqual(db.data.drivers.find(d => d.id === firstDriver.id).earningsToday, 0);

    const chkRes = await invokeRouter(router, 'POST', `/api/drivers/${firstDriver.id}/checklist`, {
      brakesOk: true, tyresOk: true, notes: 'Mussoorie hill brakes & fog lamps checked'
    }, rahulToken);
    assert.strictEqual(chkRes.status, 200);
    assert.strictEqual(chkRes.data.driver.hillReady, true);

    // 5. Admin Abort Active Ride
    const newRide = await invokeRouter(router, 'POST', '/api/rides', {
      riderId: 'usr_rahul', pickup: 'n_station', dropoff: 'n_mall', vehicleType: 'mini', paymentMethod: 'cash'
    }, rahulToken);
    assert.strictEqual(newRide.status, 201);
    const admAbort = await invokeRouter(router, 'POST', `/api/admin/rides/${newRide.data.ride.id}/cancel`, {
      reason: 'Admin Live Monitor test abort'
    }, adminToken);
    assert.strictEqual(admAbort.status, 200);
    assert.strictEqual(admAbort.data.ride.status, 'cancelled');

    // 5b. Travel Booking Promo Code + Food Voucher + Student Roommate Post/Close
    const promoTbk = await invokeRouter(router, 'POST', '/api/travel/bookings', {
      userId: 'usr_rahul', serviceType: 'bus', optionId: 'bus_1', quantity: 1, paymentMethod: 'upi', promoCode: 'FIRST50'
    }, rahulToken);
    assert.strictEqual(promoTbk.status, 201);
    assert.strictEqual(promoTbk.data.booking.promoCode, 'FIRST50');
    assert(promoTbk.data.booking.discount > 0);

    const fvRes = await invokeRouter(router, 'POST', '/api/cityhub/orders', {
      userId: 'usr_rahul', orderType: 'food_voucher', optionId: 'fv_paltan', paymentMethod: 'upi'
    }, rahulToken);
    assert.strictEqual(fvRes.status, 201);
    assert.strictEqual(fvRes.data.order.orderType, 'food_voucher');

    const rmRes = await invokeRouter(router, 'POST', '/api/cityhub/roommates', {
      userId: 'usr_rahul', college: 'DIT University', belt: 'DIT / Rajpur', genderPref: 'Boys', budgetMonthly: 7200
    }, rahulToken);
    assert.strictEqual(rmRes.status, 201);
    const rmClose = await invokeRouter(router, 'POST', `/api/cityhub/roommates/${rmRes.data.roommate.id}/close`, {}, rahulToken);
    assert.strictEqual(rmClose.status, 200);
    assert.strictEqual(rmClose.data.roommate.status, 'closed');

    // 5b-2. Mobile OTP Authentication Flow (requestOtp -> reject wrong OTP -> verifyOtp creates user + token)
    const otpReq = await invokeRouter(router, 'POST', '/api/auth/request-otp', { phone: '9811223344' });
    assert.strictEqual(otpReq.status, 200);
    assert(otpReq.data.demoOtp && otpReq.data.demoOtp.length === 4);
    const badOtp = await invokeRouter(router, 'POST', '/api/auth/verify-otp', { phone: '9811223344', otp: '0000' });
    assert.strictEqual(badOtp.status, 403);
    const otpVerify = await invokeRouter(router, 'POST', '/api/auth/verify-otp', { phone: '9811223344', otp: otpReq.data.demoOtp, name: 'Karan Bisht' });
    assert.strictEqual(otpVerify.status, 200);
    assert(otpVerify.data.token && otpVerify.data.user.otpVerified === true && otpVerify.data.user.walletBalance === 1000);

    // 5c. Senior Care, Pet Care & Corporate Pass orders
    for (const [orderType, optionId] of [['senior_care', 'snr_wheelchair_cab'], ['pet_care', 'pet_taxi_ddn'], ['corp_pass', 'corp_itpark_shuttle']]) {
      const cRes = await invokeRouter(router, 'POST', '/api/cityhub/orders', {
        userId: 'usr_rahul', orderType, optionId, paymentMethod: 'upi'
      }, rahulToken);
      assert.strictEqual(cRes.status, 201);
      assert.strictEqual(cRes.data.order.orderType, orderType);
    }

    // 6. Verify SQLite reload persistence across all new & existing collections
    db.saveImmediate();
    db.close();
    const reloadedDb = new LocalDB(testDbPath);
    assert.strictEqual(reloadedDb.data.users.find(u => u.id === 'usr_rahul').medicalLocker.bloodGroup, 'O+');
    assert.strictEqual(reloadedDb.data.users.find(u => u.id === 'usr_rahul').gstProfile.gstin, '05AAACD9988F1Z1');
    assert.strictEqual(reloadedDb.data.users.find(u => u.id === 'usr_rahul').referralApplied, true);
    assert(reloadedDb.data.studentApplications.some(a => a.internId === 'int_itpark_dev'));
    assert(reloadedDb.data.cityOrders.some(o => o.id === prcRes.data.order.id && o.orderType === 'parcel'));
    assert(reloadedDb.data.cityOrders.some(o => o.id === fvRes.data.order.id && o.orderType === 'food_voucher'));
    assert(reloadedDb.data.travelBookings.some(b => b.id === promoTbk.data.booking.id && b.promoCode === 'FIRST50'));
    assert(reloadedDb.data.cityOrders.some(o => o.orderType === 'senior_care'));
    assert(reloadedDb.data.cityOrders.some(o => o.orderType === 'pet_care'));
    assert(reloadedDb.data.cityOrders.some(o => o.orderType === 'corp_pass'));
    assert(reloadedDb.data.studentRoommates.some(r => r.id === rmRes.data.roommate.id && r.status === 'closed'));
    assert(reloadedDb.data.users.some(u => u.phone === '9811223344' && u.otpVerified === true));
    assert(reloadedDb.data.disputes.some(d => d.id === dspRes.data.dispute.id && d.status === 'resolved'));
    assert(reloadedDb.data.propertyInquiries.some(i => i.id === inqId && i.status === 'cancelled'));
    assert.strictEqual(reloadedDb.data.properties.find(p => p.id === ownProp.id).status, 'rented');
    assert(reloadedDb.data.driverPayouts.some(p => p.id === payRes.data.payout.id && p.amount === expectedAmt));
    assert.strictEqual(reloadedDb.data.drivers.find(d => d.id === firstDriver.id).hillReady, true);
    assert.strictEqual(reloadedDb.data.rides.find(r => r.id === newRide.data.ride.id).status, 'cancelled');
    assert.strictEqual(reloadedDb.queryTable('SELECT id FROM rel_users WHERE id = ?', ['usr_rahul']).length, 1);
    assert(reloadedDb.queryTable('SELECT id FROM rel_orders WHERE user_id = ?', ['usr_rahul']).length >= 1);
    reloadedDb.close();
  });

  await test('ACID DB Transaction Rollback, Idempotent Payment Intent/Webhook & OTP Lockout/Cookies', async () => {
    // 1. ACID transaction rollback leaves balance & sqlite untouched on error
    const preBal = db.data.users.find(u => u.id === 'usr_rahul').walletBalance;
    assert.throws(() => {
      db.transaction((data) => {
        data.users.find(u => u.id === 'usr_rahul').walletBalance = 0;
        throw new Error('Simulated mid-transaction crash');
      });
    }, /Simulated mid-transaction crash/);
    assert.strictEqual(db.data.users.find(u => u.id === 'usr_rahul').walletBalance, preBal);

    // 2. Payment Intent Idempotency + HMAC Webhook Replay Guard + Wallet Top-Up
    const p1 = await invokeRouter(router, 'POST', '/api/payments/create-intent', {
      userId: 'usr_rahul', amount: 250, method: 'upi', purpose: 'wallet_topup', idempotencyKey: 'idem_test_250'
    }, rahulToken);
    assert.strictEqual(p1.status, 201);
    const p2 = await invokeRouter(router, 'POST', '/api/payments/create-intent', {
      userId: 'usr_rahul', amount: 250, method: 'upi', purpose: 'wallet_topup', idempotencyKey: 'idem_test_250'
    }, rahulToken);
    assert.strictEqual(p2.status, 200);
    assert.strictEqual(p2.data.intent.id, p1.data.intent.id);

    const webhookBody = { paymentIntentId: p1.data.intent.id, event: 'payment.captured' };
    const badHook = await invokeRouter(router, 'POST', '/api/payments/webhook', webhookBody, null, { 'x-dj-signature': 'deadbeef' });
    assert.strictEqual(badHook.status, 403);
    const goodSig = signPaymentPayload(webhookBody);
    const goodHook = await invokeRouter(router, 'POST', '/api/payments/webhook', webhookBody, null, { 'x-dj-signature': goodSig });
    assert.strictEqual(goodHook.status, 200);
    assert.strictEqual(db.data.users.find(u => u.id === 'usr_rahul').walletBalance, preBal + 250);
    // Duplicate webhook replay must NOT double-credit wallet
    const replayHook = await invokeRouter(router, 'POST', '/api/payments/webhook', webhookBody, null, { 'x-dj-signature': goodSig });
    assert.strictEqual(replayHook.status, 200);
    assert.strictEqual(replayHook.data.duplicateWebhook, true);
    assert.strictEqual(db.data.users.find(u => u.id === 'usr_rahul').walletBalance, preBal + 250);

    // Client-side checkout payment capture (verify-client)
    const chkIntent = await invokeRouter(router, 'POST', '/api/payments/create-intent', {
      userId: 'usr_rahul', amount: 499, method: 'upi', purpose: 'bus_checkout', idempotencyKey: 'idem_client_499'
    }, rahulToken);
    assert.strictEqual(chkIntent.status, 201);
    const verClient = await invokeRouter(router, 'POST', '/api/payments/verify-client', {
      paymentIntentId: chkIntent.data.intent.id
    }, rahulToken);
    assert.strictEqual(verClient.status, 200);
    assert.strictEqual(verClient.data.intent.status, 'captured');

    // 3. OTP 5-Attempt Brute-Force Lockout + Cookie Auth verification
    const lockPhone = '9899887766';
    const oReq = await invokeRouter(router, 'POST', '/api/auth/request-otp', { phone: lockPhone });
    assert.strictEqual(oReq.status, 200);
    for (let i = 0; i < 4; i++) {
      const fail = await invokeRouter(router, 'POST', '/api/auth/verify-otp', { phone: lockPhone, otp: '9999' });
      assert.strictEqual(fail.status, 403);
    }
    const lockedOut = await invokeRouter(router, 'POST', '/api/auth/verify-otp', { phone: lockPhone, otp: '9999' });
    assert.strictEqual(lockedOut.status, 429);
    const reReqBlocked = await invokeRouter(router, 'POST', '/api/auth/request-otp', { phone: lockPhone });
    assert.strictEqual(reReqBlocked.status, 429);

    // Cookie authentication check
    const cookieBootstrap = await invokeRouter(router, 'GET', '/api/bootstrap', null, null, { cookie: `dj_session=${rahulToken}` });
    assert.strictEqual(cookieBootstrap.status, 200);
    assert(cookieBootstrap.data.users.some(u => u.id === 'usr_rahul'));

    // PostgreSQL adapter transactional sync & rollback check (mock pool)
    const pgQueries = [];
    const mockPool = {
      async query(sql) { pgQueries.push(sql); return { rows: [] }; },
      async connect() {
        return {
          async query(sql) {
            pgQueries.push(sql);
            if (typeof sql === 'string' && sql.includes('INSERT') && mockPool.failNext) throw new Error('Simulated PG error');
            return { rows: [] };
          },
          release() {}
        };
      },
      async end() {}
    };
    const pg = new PostgresAdapter('postgres://mock', mockPool);
    assert.strictEqual(pg.isEnabled(), true);
    assert.strictEqual(await pg.syncSnapshot({ users: [{ id: 'u1' }] }), true);
    assert(pgQueries.some(q => q === 'BEGIN') && pgQueries.some(q => q === 'COMMIT'));
    mockPool.failNext = true;
    assert.strictEqual(await pg.syncSnapshot({ users: [{ id: 'u1' }] }), false);
    assert(pgQueries.some(q => q === 'ROLLBACK'));

    // Verify mobile app manifest & LOB config
    const mobileAppJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'apps', 'mobile', 'app.json'), 'utf8'));
    assert.strictEqual(mobileAppJson.expo.name, 'Dehradun Junction');
  });

  await test('Partner Onboarding: Submit Hotel/Rental -> Admin Verify -> Live Bootstrap & Booking Stock Decrement', async () => {
    const unauth = await invokeRouter(router, 'POST', '/api/partners/listings', {
      category: 'hotel', businessName: 'Unauthorized Inn', area: 'Rajpur Rd', price: 1100
    });
    assert.strictEqual(unauth.status, 401);

    const createdHotel = await invokeRouter(router, 'POST', '/api/partners/listings', {
      userId: 'usr_rahul', category: 'hotel', businessName: 'Rajpur Pine Stay', area: 'Jakhan, Rajpur Rd',
      categorySubtype: 'Budget Family', price: 1450, unitsAvailable: 2, contactPhone: '9876543210'
    }, rahulToken);
    assert.strictEqual(createdHotel.status, 201);
    assert.strictEqual(createdHotel.data.listing.status, 'pending_review');
    const ptlHotelId = createdHotel.data.listing.id;

    // Pending listing is hidden from public catalog until approved
    const pubBefore = await invokeRouter(router, 'GET', '/api/bootstrap');
    assert(!pubBefore.data.travelCatalog.hotel.some(h => h.id === ptlHotelId));

    // Non-admin cannot approve
    assert.strictEqual((await invokeRouter(router, 'PATCH', `/api/partners/listings/${ptlHotelId}/verify`, { status: 'approved' }, rahulToken)).status, 403);

    // Admin verifies listing -> appears in live travelCatalog & becomes bookable
    const admSess = await invokeRouter(router, 'POST', '/api/auth/admin-login', { passcode: ADMIN_PASSCODE });
    const approved = await invokeRouter(router, 'PATCH', `/api/partners/listings/${ptlHotelId}/verify`, { status: 'approved' }, admSess.data.token);
    assert.strictEqual(approved.status, 200);
    assert.strictEqual(approved.data.listing.verified, true);

    const pubAfter = await invokeRouter(router, 'GET', '/api/bootstrap');
    assert(pubAfter.data.travelCatalog.hotel.some(h => h.id === ptlHotelId && h.price === 1450));

    const bk = await invokeRouter(router, 'POST', '/api/travel/bookings', {
      userId: 'usr_rahul', serviceType: 'hotel', optionId: ptlHotelId, quantity: 2, paymentMethod: 'pay_at_hotel'
    }, rahulToken);
    assert.strictEqual(bk.status, 201);

    // Stock hits 0 so a second booking fails cleanly
    const soldOut = await invokeRouter(router, 'POST', '/api/travel/bookings', {
      userId: 'usr_rahul', serviceType: 'hotel', optionId: ptlHotelId, quantity: 1, paymentMethod: 'upi'
    }, rahulToken);
    assert.strictEqual(soldOut.status, 400);
  });

  await test('Phase 3 B2B Rail & DGCA Heli Charter: Partner Onboard -> Manifest Booking -> Issue PNR & Lookup', async () => {
    const admSess = await invokeRouter(router, 'POST', '/api/auth/admin-login', { passcode: ADMIN_PASSCODE });
    const admToken = admSess.data.token;

    // Register a DGCA Heli Operator and approve via Admin
    const heliCreate = await invokeRouter(router, 'POST', '/api/partners/listings', {
      userId: 'usr_rahul', category: 'helicopter', businessName: 'Garhwal Sky Heli Charter',
      area: 'Sahastradhara -> Kedarnath', price: 8200, unitsAvailable: 4, gstOrRegNo: 'DGCA-AOC-UK07'
    }, rahulToken);
    assert.strictEqual(heliCreate.status, 201);
    const heliId = heliCreate.data.listing.id;
    assert.strictEqual((await invokeRouter(router, 'PATCH', `/api/partners/listings/${heliId}/verify`, { status: 'approved' }, admToken)).status, 200);

    // Book with DGCA passenger manifest -> starts as pending_operator_pnr
    const heliBook = await invokeRouter(router, 'POST', '/api/travel/bookings', {
      userId: 'usr_rahul', serviceType: 'helicopter', optionId: heliId, quantity: 1, paymentMethod: 'upi',
      fulfillmentMode: 'charter_inquiry',
      manifest: { p1Name: 'Rahul Sharma', p1Age: 29, p1Wt: 72, p1Pass: 'UK-YATRA-9001', totalWt: 72 }
    }, rahulToken);
    assert.strictEqual(heliBook.status, 201);
    assert.strictEqual(heliBook.data.booking.fulfillmentStatus, 'pending_operator_pnr');
    assert.strictEqual(heliBook.data.booking.charterManifest.p1Pass, 'UK-YATRA-9001');

    // Partner owner issues real DGCA Charter Slot / PNR
    const issued = await invokeRouter(router, 'POST', `/api/travel/bookings/${heliBook.data.booking.id}/issue-pnr`, {
      pnrNumber: 'DGCA-KED-2026', seatAssignment: 'Helipad Pad 2 • 06:15 AM'
    }, rahulToken);
    assert.strictEqual(issued.status, 200);
    assert.strictEqual(issued.data.booking.fulfillmentStatus, 'pnr_issued');
    assert.strictEqual(issued.data.booking.pnr, 'DGCA-KED-2026');

    // Public PNR status lookup returns issued slot
    const pnrRes = await invokeRouter(router, 'GET', '/api/travel/pnr-status?pnr=DGCA-KED-2026');
    assert.strictEqual(pnrRes.status, 200);
    assert.strictEqual(pnrRes.data.fulfillmentStatus, 'pnr_issued');
    assert.strictEqual(pnrRes.data.seatAssignment, 'Helipad Pad 2 • 06:15 AM');
  });

  await test('Travelpayouts Integration: Sandbox Flights (DED) & Mocked Live API + Partner Links', async () => {
    const flRes = await invokeRouter(router, 'GET', '/api/travel/flights?origin=DEL&destination=DED');
    assert.strictEqual(flRes.status, 200);
    assert.strictEqual(flRes.data.origin, 'DEL');
    assert.strictEqual(flRes.data.destination, 'DED');
    assert(Array.isArray(flRes.data.flights) && flRes.data.flights.length >= 1);
    assert(flRes.data.flights[0].bookingUrl.includes('aviasales.com'));

    const dealsRes = await invokeRouter(router, 'GET', '/api/travel/partner-hub-deals');
    assert.strictEqual(dealsRes.status, 200);
    assert(Array.isArray(dealsRes.data.deals) && dealsRes.data.deals.length >= 4);

    // Mocked live Travelpayouts v3 + Partner Links API test
    const integrations = require('../packages/integrations');
    const prevTok = process.env.TRAVELPAYOUTS_TOKEN;
    const prevMrk = process.env.TRAVELPAYOUTS_MARKER;
    const prevTrs = process.env.TRAVELPAYOUTS_TRS;
    process.env.TRAVELPAYOUTS_TOKEN = 'tp_mock_tok';
    process.env.TRAVELPAYOUTS_MARKER = '555111';
    process.env.TRAVELPAYOUTS_TRS = '999222';
    try {
      const mockFetch = async (url) => {
        if (url.includes('prices_for_dates')) {
          return {
            ok: true,
            async json() {
              return { currency: 'inr', data: [{ origin: 'BOM', destination: 'DED', airline: '6E', flight_number: '5032', price: 4899, transfers: 0, duration_to: 135, departure_at: '2026-12-20T09:45:00+05:30', link: '/search/BOM2012DED1' }] };
            }
          };
        }
        return {
          ok: true,
          async json() {
            return { result: { links: [{ url: 'https://www.booking.com/city/in/dehradun.html', partner_url: 'https://tp.media/r?marker=555111&p=4114' }] } };
          }
        };
      };
      const liveFlights = await integrations.fetchDehradunFlights({ origin: 'BOM', destination: 'DED', departureAt: '2026-12-20', fetchImpl: mockFetch });
      assert.strictEqual(liveFlights.provider, 'travelpayouts');
      assert.strictEqual(liveFlights.flights[0].price, 4899);
      assert(liveFlights.flights[0].bookingUrl.includes('marker=555111'));

      const liveLinks = await integrations.createPartnerLinks({ urls: ['https://www.booking.com/city/in/dehradun.html'], fetchImpl: mockFetch });
      assert.strictEqual(liveLinks.monetizedApi, true);
      assert(liveLinks.links[0].partnerUrl.includes('tp.media'));
    } finally {
      if (prevTok === undefined) delete process.env.TRAVELPAYOUTS_TOKEN; else process.env.TRAVELPAYOUTS_TOKEN = prevTok;
      if (prevMrk === undefined) delete process.env.TRAVELPAYOUTS_MARKER; else process.env.TRAVELPAYOUTS_MARKER = prevMrk;
      if (prevTrs === undefined) delete process.env.TRAVELPAYOUTS_TRS; else process.env.TRAVELPAYOUTS_TRS = prevTrs;
    }
  });

  await test('Booking.com Demand API v3.3: Sandbox Hotels & Mocked Live Search + Details', async () => {
    const sb = await invokeRouter(router, 'GET', '/api/travel/booking-hotels?city=mussoorie&adults=2&rooms=1');
    assert.strictEqual(sb.status, 200);
    assert.strictEqual(sb.data.apiVersion, '3.3');
    assert.strictEqual(sb.data.city, 'Mussoorie');
    assert(Array.isArray(sb.data.hotels) && sb.data.hotels.length >= 2);

    const qRes = await invokeRouter(router, 'GET', '/api/travel/booking-hotels?q=Rishikesh&adults=2&rooms=1');
    assert.strictEqual(qRes.status, 200);
    assert.strictEqual(qRes.data.city, 'Rishikesh');
    assert(qRes.data.hotels.length >= 1);

    const integrations = require('../packages/integrations');
    const prevTok = process.env.BOOKING_DEMAND_TOKEN;
    const prevAff = process.env.BOOKING_AFFILIATE_ID;
    const prevEnv = process.env.BOOKING_DEMAND_ENV;
    process.env.BOOKING_DEMAND_TOKEN = 'bd_mock_tok';
    process.env.BOOKING_AFFILIATE_ID = '956509';
    process.env.BOOKING_DEMAND_ENV = 'sandbox';
    try {
      const mockFetch = async (url, opts) => {
        assert.strictEqual(opts.headers.Authorization, 'Bearer bd_mock_tok');
        assert.strictEqual(opts.headers['X-Affiliate-Id'], '956509');
        if (url.includes('/accommodations/search')) {
          return {
            ok: true,
            async json() {
              return {
                request_id: 'req_v33_1',
                data: [{
                  id: 3882311,
                  currency: { accommodation: 'INR', booker: 'INR' },
                  price: { book: 5400, total: 5400 },
                  url: 'https://www.booking.com/hotel/in/dehradun-test.html?aid=956509'
                }]
              };
            }
          };
        }
        return {
          ok: true,
          async json() {
            return {
              data: [{
                id: 3882311,
                name: { 'en-gb': 'Rajpur Foothills Boutique Hotel' },
                location: { address: 'Rajpur Road, Dehradun' },
                rating: { review_score: 9.1 }
              }]
            };
          }
        };
      };
      const res = await integrations.searchBookingDemandHotels({ city: 'dehradun', checkin: '2027-01-10', checkout: '2027-01-12', fetchImpl: mockFetch });
      assert.strictEqual(res.provider, 'booking_demand_v3_3_sandbox');
      assert.strictEqual(res.hotels[0].name, 'Rajpur Foothills Boutique Hotel');
      assert.strictEqual(res.hotels[0].price, 5400);
      assert(res.hotels[0].url.includes('aid=956509'));
    } finally {
      if (prevTok === undefined) delete process.env.BOOKING_DEMAND_TOKEN; else process.env.BOOKING_DEMAND_TOKEN = prevTok;
      if (prevAff === undefined) delete process.env.BOOKING_AFFILIATE_ID; else process.env.BOOKING_AFFILIATE_ID = prevAff;
      if (prevEnv === undefined) delete process.env.BOOKING_DEMAND_ENV; else process.env.BOOKING_DEMAND_ENV = prevEnv;
    }
  });

  await test('Hotelbeds APItude Gateway signature, search mapping & missing-secret warning', async () => {
    const crypto = require('crypto');
    const integrations = require('../packages/integrations');
    const sig = integrations.buildHotelbedsSignature('hb_key_1', 'hb_sec_1', 1700000000);
    const expectedSig = crypto.createHash('sha256').update('hb_key_1hb_sec_11700000000').digest('hex');
    assert.strictEqual(sig, expectedSig);

    const prevKey = process.env.HOTELBEDS_API_KEY;
    const prevSec = process.env.HOTELBEDS_SECRET;
    const prevEnv = process.env.HOTELBEDS_ENV;
    process.env.HOTELBEDS_API_KEY = 'hb_key_1';
    delete process.env.HOTELBEDS_SECRET;
    process.env.HOTELBEDS_ENV = 'test';
    try {
      const warnRes = await invokeRouter(router, 'GET', '/api/travel/booking-hotels?q=Dehradun');
      assert.strictEqual(warnRes.status, 200);
      assert(warnRes.data.warning && warnRes.data.warning.includes('HOTELBEDS_SECRET'));

      process.env.HOTELBEDS_SECRET = 'hb_sec_1';
      const hbRes = await integrations.searchHotelbedsHotels({
        q: 'Mussoorie',
        checkin: '2027-02-10',
        checkout: '2027-02-12',
        fetchImpl: async (url, opts) => {
          assert(url.startsWith('https://api.test.hotelbeds.com/hotel-api/1.0/hotels'));
          assert.strictEqual(opts.headers['Api-key'], 'hb_key_1');
          assert(/^[a-f0-9]{64}$/.test(opts.headers['X-Signature']));
          const body = JSON.parse(opts.body);
          assert(body.geolocation && body.geolocation.unit === 'km');
          return {
            ok: true,
            async json() {
              return {
                hotels: {
                  hotels: [{
                    code: 99123,
                    name: 'Savoy Heritage Mussoorie',
                    categoryName: '5 STARS',
                    zoneName: 'Mall Road',
                    currency: 'INR',
                    rooms: [{ rates: [{ sellingRate: '14200.50', boardName: 'BED AND BREAKFAST', rateKey: 'rk_1', rateType: 'BOOKABLE' }] }]
                  }]
                }
              };
            }
          };
        }
      });
      assert.strictEqual(hbRes.provider, 'hotelbeds_test');
      assert.strictEqual(hbRes.hotels[0].name, 'Savoy Heritage Mussoorie');
      assert.strictEqual(hbRes.hotels[0].price, 14201);
      assert.strictEqual(hbRes.hotels[0].rateKey, 'rk_1');
    } finally {
      if (prevKey === undefined) delete process.env.HOTELBEDS_API_KEY; else process.env.HOTELBEDS_API_KEY = prevKey;
      if (prevSec === undefined) delete process.env.HOTELBEDS_SECRET; else process.env.HOTELBEDS_SECRET = prevSec;
      if (prevEnv === undefined) delete process.env.HOTELBEDS_ENV; else process.env.HOTELBEDS_ENV = prevEnv;
    }
  });

  db.close();
  for (const p of [testDbPath, `${testDbPath.replace(/\.json$/i, '.sqlite')}`, `${testDbPath.replace(/\.json$/i, '.sqlite')}-wal`, `${testDbPath.replace(/\.json$/i, '.sqlite')}-shm`]) {
    if (fs.existsSync(p)) fs.unlinkSync(p);
  }
  console.log(`\n✅ All ${passed} full-stack tests passed!\n`);
}

run().catch((err) => { console.error('\n❌ Test Suite Failed:', err); process.exit(1); });
