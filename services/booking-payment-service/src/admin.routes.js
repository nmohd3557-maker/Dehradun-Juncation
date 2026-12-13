const { BadRequestError, ConflictError, NotFoundError } = require('../../api-gateway/src/core/appError');
const { requireAdmin } = require('../../api-gateway/src/middleware/authMiddleware');

function registerAdminRoutes(router, { db, broadcast }) {
  router.patch('/admin/settings', (ctx) => {
    requireAdmin(ctx);
    const { body, json } = ctx;
    if (typeof body.surgeMultiplier === 'number') db.data.settings.surgeMultiplier = Math.max(1.0, Math.min(3.0, Number(body.surgeMultiplier.toFixed(2))));
    if (Array.isArray(body.surgeZones)) db.data.settings.surgeZones = body.surgeZones;
    if (typeof body.autoBotDriver === 'boolean') db.data.settings.autoBotDriver = body.autoBotDriver;
    db.save();
    broadcast('settings_updated', { settings: db.data.settings });
    json({ settings: db.data.settings });
  });

  router.post('/admin/promos', (ctx) => {
    requireAdmin(ctx);
    const { body, json } = ctx;
    const code = String(body.code || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!code) throw new BadRequestError('Valid alphanumeric promo code is required.');
    if (db.data.promos.some(p => p.code === code)) throw new ConflictError('Promo code already exists.');
    const promo = {
      code, type: body.type === 'percent' ? 'percent' : 'flat',
      value: Math.max(5, Number(body.value) || 20), maxDiscount: Math.max(10, Number(body.maxDiscount) || 100),
      minFare: Math.max(0, Number(body.minFare) || 50), active: true,
      description: String(body.description || `${body.type === 'percent' ? body.value + '%' : '₹' + body.value} OFF`)
    };
    db.data.promos.unshift(promo);
    db.save();
    broadcast('promos_updated', { promos: db.data.promos });
    json({ promo, promos: db.data.promos }, 201);
  });

  router.patch('/admin/promos/:code', (ctx) => {
    requireAdmin(ctx);
    const { params, body, json } = ctx;
    const promo = db.data.promos.find(p => p.code === String(params.code || '').toUpperCase());
    if (!promo) throw new NotFoundError('Promo not found.');
    if (typeof body.active === 'boolean') promo.active = body.active;
    db.save();
    broadcast('promos_updated', { promos: db.data.promos });
    json({ promo, promos: db.data.promos });
  });

  router.post('/admin/sos/:id/resolve', (ctx) => {
    requireAdmin(ctx);
    const { params, json } = ctx;
    const alert = db.data.sosAlerts.find(a => a.id === params.id);
    if (!alert) throw new NotFoundError('SOS alert not found.');
    alert.status = 'resolved';
    alert.resolvedAt = new Date().toISOString();
    db.save();
    broadcast('sos_resolved', { alert, sosAlerts: db.data.sosAlerts });
    json({ alert });
  });

  router.post('/admin/disputes/:id/resolve', (ctx) => {
    requireAdmin(ctx);
    const { params, body, json } = ctx;
    const list = db.data.disputes || [];
    const dispute = list.find(d => d.id === params.id);
    if (!dispute) throw new NotFoundError('Dispute ticket not found.');
    dispute.status = 'resolved';
    dispute.resolutionNote = String(body.resolutionNote || 'Resolved by Dehradun Dispatch Support').trim().slice(0, 140);
    dispute.resolvedAt = new Date().toISOString();
    db.save();
    broadcast('city_orders_updated', { disputes: db.data.disputes });
    json({ dispute });
  });

  router.post('/admin/rides/:id/cancel', (ctx) => {
    requireAdmin(ctx);
    const { params, body, json } = ctx;
    const ride = (db.data.rides || []).find(r => r.id === params.id);
    if (!ride) throw new NotFoundError('Ride not found.');
    if (['completed', 'cancelled'].includes(ride.status)) {
      throw new BadRequestError(`Ride already ${ride.status}.`);
    }
    ride.status = 'cancelled';
    ride.cancelReason = String(body.reason || 'Aborted by Dehradun Dispatch Admin').trim().slice(0, 120);
    ride.cancelledAt = new Date().toISOString();
    if (ride.driverId) {
      const drv = (db.data.drivers || []).find(d => d.id === ride.driverId);
      if (drv) { drv.status = 'idle'; drv.currentRideId = null; }
    }
    db.save();
    broadcast('ride_updated', { ride });
    broadcast('drivers_updated', { drivers: db.data.drivers, driverPayouts: db.data.driverPayouts });
    json({ ride });
  });

  router.post('/admin/reset', (ctx) => {
    requireAdmin(ctx);
    db.reset();
    broadcast('state_reset', { ok: true });
    ctx.json({ ok: true });
  });
}

module.exports = { registerAdminRoutes };
