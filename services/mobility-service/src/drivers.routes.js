const { uid } = require('../../../packages/db/src/db');
const { NODES } = require('./mapEngine');
const { VEHICLE_TYPES } = require('./pricingEngine');
const { BadRequestError, NotFoundError } = require('../../api-gateway/src/core/appError');
const { requireAuth } = require('../../api-gateway/src/middleware/authMiddleware');

const VALID_VEHICLE_IDS = new Set(VEHICLE_TYPES.map(v => v.id));

function registerDriverRoutes(router, { db, broadcast }) {
  router.patch('/drivers/:id', (ctx) => {
    requireAuth(ctx);
    const { params, body, json } = ctx;
    const driver = db.data.drivers.find(d => d.id === params.id);
    if (!driver) throw new NotFoundError('Driver not found.');
    if (typeof body.online === 'boolean') driver.online = body.online;
    if (typeof body.acceptAllCategories === 'boolean') driver.acceptAllCategories = body.acceptAllCategories;
    if (body.vehicleType) {
      if (!VALID_VEHICLE_IDS.has(body.vehicleType)) throw new BadRequestError('Invalid vehicle category.');
      driver.vehicleType = body.vehicleType;
    }
    if (body.vehicleModel) driver.vehicleModel = String(body.vehicleModel).trim().slice(0, 60);
    if (body.vehicleNumber) driver.vehicleNumber = String(body.vehicleNumber).trim().toUpperCase().slice(0, 20);
    if (body.name) driver.name = String(body.name).trim().slice(0, 60);
    if (body.nodeId && NODES[body.nodeId]) { driver.nodeId = body.nodeId; driver.x = NODES[body.nodeId].x; driver.y = NODES[body.nodeId].y; }
    db.save();
    broadcast('drivers_updated', { drivers: db.data.drivers });
    json({ driver });
  });

  router.post('/drivers', (ctx) => {
    requireAuth(ctx);
    const { body, json } = ctx;
    const vehicleType = body.vehicleType || 'mini';
    if (!VALID_VEHICLE_IDS.has(vehicleType)) throw new BadRequestError('Invalid vehicle category.');
    const startNode = NODES[body.nodeId] || NODES.n_connaught;
    const driver = {
      id: uid('drv'), name: String(body.name || 'New Captain').trim().slice(0, 60), phone: String(body.phone || '9800000000').trim().slice(0, 15),
      vehicleType, vehicleModel: String(body.vehicleModel || 'Maruti Swift').trim().slice(0, 60),
      vehicleNumber: String(body.vehicleNumber || 'UK 07 AB 1234').trim().toUpperCase().slice(0, 20), vehicleColor: String(body.vehicleColor || 'White').trim().slice(0, 30),
      rating: 5.0, totalTrips: 0, online: true, status: 'idle', nodeId: startNode.id, x: startNode.x, y: startNode.y, heading: 0,
      earningsToday: 0, totalEarnings: 0, tripsToday: 0, acceptanceRate: 100, isBot: Boolean(body.isBot), acceptAllCategories: true, currentRideId: null
    };
    db.data.drivers.push(driver);
    db.save();
    broadcast('drivers_updated', { drivers: db.data.drivers });
    json({ driver }, 201);
  });

  router.post('/drivers/:id/payout', (ctx) => {
    requireAuth(ctx);
    const { params, body, json } = ctx;
    const driver = db.data.drivers.find(d => d.id === params.id);
    if (!driver) throw new NotFoundError('Captain not found.');

    const available = Math.max(0, Number(driver.earningsToday) || 0);
    if (available < 50) {
      throw new BadRequestError('Minimum ₹50 today balance required for instant bank/UPI settlement.');
    }
    const payoutAmt = Math.min(available, Math.max(50, Number(body.amount) || available));
    const methodLabel = String(body.upiId || 'UPI Instant Settlement (SBI Dehradun)').trim().slice(0, 80);

    driver.earningsToday = Math.round((available - payoutAmt) * 100) / 100;
    const payout = {
      id: uid('pay'),
      driverId: driver.id,
      driverName: driver.name,
      amount: payoutAmt,
      method: methodLabel,
      status: 'settled',
      settledAt: new Date().toISOString()
    };
    if (!Array.isArray(db.data.driverPayouts)) db.data.driverPayouts = [];
    db.data.driverPayouts.unshift(payout);
    db.save();
    broadcast('drivers_updated', { drivers: db.data.drivers, driverPayouts: db.data.driverPayouts });
    json({ payout, driver }, 201);
  });

  router.post('/drivers/:id/checklist', (ctx) => {
    requireAuth(ctx);
    const { params, body, json } = ctx;
    const driver = db.data.drivers.find(d => d.id === params.id);
    if (!driver) throw new NotFoundError('Captain not found.');
    driver.hillReady = Boolean(body.brakesOk !== false && body.tyresOk !== false);
    driver.lastChecklistAt = new Date().toISOString();
    driver.checklistNotes = String(body.notes || 'Brakes, Tyres, Fog Lamps, AC & First-Aid OK').trim().slice(0, 120);
    db.save();
    broadcast('drivers_updated', { drivers: db.data.drivers, driverPayouts: db.data.driverPayouts });
    json({ driver });
  });
}

module.exports = { registerDriverRoutes };
