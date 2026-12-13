const crypto = require('crypto');
const { uid } = require('../../../packages/db/src/db');
const { APP_SECRET, NODE_ENV } = require('../../../packages/shared-config/src/env');
const { createGatewayOrder, verifyRazorpayPaymentSignature, getPaymentProvider } = require('../../../packages/integrations');
const { BadRequestError, ForbiddenError, NotFoundError } = require('../../api-gateway/src/core/appError');
const { requireAuth, requireSelfOrAdmin } = require('../../api-gateway/src/middleware/authMiddleware');

function getWebhookSecret() {
  return process.env.PAYMENT_WEBHOOK_SECRET || APP_SECRET;
}

function signPaymentPayload(payloadObj) {
  return crypto
    .createHmac('sha256', getWebhookSecret())
    .update(JSON.stringify(payloadObj))
    .digest('hex');
}

function verifyWebhookSignature(payloadObj, providedSig) {
  if (!providedSig || typeof providedSig !== 'string') return false;
  const expected = signPaymentPayload(payloadObj);
  const a = Buffer.from(providedSig);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function registerPaymentRoutes(router, { db, broadcast }) {
  router.post('/payments/create-intent', async (ctx) => {
    const actor = requireAuth(ctx);
    const { body, json } = ctx;
    const targetUserId = body.userId || actor.userId;
    requireSelfOrAdmin(ctx, targetUserId);
    const user = db.data.users.find(u => u.id === targetUserId);
    if (!user) throw new NotFoundError('User not found.');

    const amount = Math.round(Number(body.amount));
    if (!Number.isFinite(amount) || amount < 1 || amount > 250000) {
      throw new BadRequestError('Payment amount must be between ₹1 and ₹2,50,000.');
    }

    const idempotencyKey = String(body.idempotencyKey || '').trim().slice(0, 80) || uid('idem');
    if (!Array.isArray(db.data.paymentIntents)) db.data.paymentIntents = [];
    const existing = db.data.paymentIntents.find(p => p.idempotencyKey === idempotencyKey && p.userId === user.id);
    if (existing) {
      return json({ intent: existing, idempotentReplay: true });
    }

    const method = ['upi', 'card', 'netbanking'].includes(body.method) ? body.method : 'upi';
    const purpose = String(body.purpose || 'booking_checkout').trim().slice(0, 60);
    const gatewayOrder = await createGatewayOrder({
      amountInr: amount,
      receipt: idempotencyKey,
      method,
      purpose
    });

    const intent = {
      id: uid('payint'),
      provider: gatewayOrder.provider,
      gatewayOrderId: gatewayOrder.gatewayOrderId,
      keyId: gatewayOrder.keyId,
      idempotencyKey,
      userId: user.id,
      amount,
      currency: 'INR',
      method,
      purpose,
      status: 'created',
      createdAt: new Date().toISOString()
    };

    db.transaction(() => {
      db.data.paymentIntents.unshift(intent);
    });
    json({ intent }, 201);
  });

  router.post('/payments/verify-client', (ctx) => {
    const actor = requireAuth(ctx);
    const { body, json } = ctx;
    const { paymentIntentId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = body || {};
    if (!paymentIntentId) throw new BadRequestError('paymentIntentId is required.');
    if (!Array.isArray(db.data.paymentIntents)) db.data.paymentIntents = [];
    const intent = db.data.paymentIntents.find(p => p.id === paymentIntentId);
    if (!intent) throw new NotFoundError('Payment intent not found.');
    requireSelfOrAdmin(ctx, intent.userId || actor.userId);

    if (intent.status === 'captured') {
      return json({ ok: true, intent, duplicateVerify: true });
    }

    const provider = intent.provider || getPaymentProvider();
    if (provider === 'razorpay') {
      const valid = verifyRazorpayPaymentSignature({
        orderId: razorpay_order_id || intent.gatewayOrderId,
        paymentId: razorpay_payment_id,
        signature: razorpay_signature
      });
      if (!valid) throw new ForbiddenError('Invalid Razorpay client payment signature.');
    } else if (NODE_ENV === 'production') {
      throw new ForbiddenError('Direct sandbox client capture is disabled in production.');
    }

    db.transaction(() => {
      intent.status = 'captured';
      intent.gatewayPaymentId = razorpay_payment_id || `pay_dj_${crypto.randomBytes(4).toString('hex')}`;
      intent.capturedAt = new Date().toISOString();
    });
    json({ ok: true, intent });
  });

  router.post('/payments/webhook', ({ req, body, json }) => {
    const sig = req.headers['x-dj-signature'];
    if (!verifyWebhookSignature(body, sig)) {
      throw new ForbiddenError('Invalid payment webhook HMAC signature.');
    }

    const { paymentIntentId, event } = body || {};
    if (!paymentIntentId) throw new BadRequestError('paymentIntentId is required.');
    if (!Array.isArray(db.data.paymentIntents)) db.data.paymentIntents = [];
    const intent = db.data.paymentIntents.find(p => p.id === paymentIntentId);
    if (!intent) throw new NotFoundError('Payment intent not found.');

    if (intent.status === 'captured') {
      return json({ ok: true, intent, duplicateWebhook: true });
    }
    if (event === 'payment.failed') {
      db.transaction(() => { intent.status = 'failed'; intent.updatedAt = new Date().toISOString(); });
      return json({ ok: true, intent });
    }

    db.transaction(() => {
      intent.status = 'captured';
      intent.capturedAt = new Date().toISOString();
      if (intent.purpose === 'wallet_topup') {
        const user = db.data.users.find(u => u.id === intent.userId);
        if (user) {
          user.walletBalance = Math.round(((user.walletBalance || 0) + intent.amount) * 100) / 100;
          db.data.transactions.unshift({
            id: uid('txn'),
            userId: user.id,
            type: 'credit',
            amount: intent.amount,
            description: `Verified Gateway Top-Up (${intent.method.toUpperCase()})`,
            rideId: null,
            timestamp: new Date().toISOString()
          });
        }
      }
    });

    broadcast('users_updated', { users: db.data.users, transactions: db.data.transactions });
    json({ ok: true, intent });
  });
}

module.exports = { registerPaymentRoutes, signPaymentPayload };
