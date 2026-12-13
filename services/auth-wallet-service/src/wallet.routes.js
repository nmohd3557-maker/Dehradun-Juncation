const { uid } = require('../../../packages/db/src/db');
const { BadRequestError, NotFoundError } = require('../../api-gateway/src/core/appError');
const { requireSelfOrAdmin } = require('../../api-gateway/src/middleware/authMiddleware');

function registerWalletRoutes(router, { db, broadcast }) {
  router.post('/wallet/topup', (ctx) => {
    const { body, json } = ctx;
    const targetUserId = body.userId || ctx.user?.userId;
    requireSelfOrAdmin(ctx, targetUserId);
    const user = db.data.users.find(u => u.id === targetUserId);
    if (!user) throw new NotFoundError('User not found.');
    const amount = Number(body.amount);
    if (!Number.isFinite(amount) || amount < 10 || amount > 50000) {
      throw new BadRequestError('Top-up amount must be between ₹10 and ₹50,000.');
    }
    user.walletBalance = Math.round((user.walletBalance + amount) * 100) / 100;
    const txn = { id: uid('txn'), userId: user.id, type: 'credit', amount, description: `Added via ${body.source || 'UPI Instant'}`, rideId: null, timestamp: new Date().toISOString() };
    db.data.transactions.unshift(txn);
    db.save();
    broadcast('users_updated', { users: db.data.users, transactions: db.data.transactions });
    json({ user, transaction: txn });
  });
}

module.exports = { registerWalletRoutes };
