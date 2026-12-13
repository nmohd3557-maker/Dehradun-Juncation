const { verifyToken } = require('../../../auth-wallet-service/src/auth.service');
const { UnauthorizedError, ForbiddenError } = require('../core/appError');

function parseCookieToken(cookieHeader) {
  if (!cookieHeader || typeof cookieHeader !== 'string') return '';
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    if (key === 'dj_session') return part.slice(idx + 1).trim();
  }
  return '';
}

function authMiddleware(ctx) {
  const header = ctx.req.headers.authorization || '';
  const bearerToken = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  const token = bearerToken || parseCookieToken(ctx.req.headers.cookie);
  if (token) {
    const decoded = verifyToken(token);
    if (decoded && decoded.userId) {
      ctx.user = decoded;
      return true;
    }
  }
  ctx.user = null;
  return true;
}

function requireAuth(ctx) {
  if (!ctx.user || !ctx.user.userId) {
    throw new UnauthorizedError('Valid authentication token required.');
  }
  return ctx.user;
}

function requireSelfOrAdmin(ctx, targetUserId) {
  const actor = requireAuth(ctx);
  if (actor.role !== 'admin' && actor.userId !== targetUserId) {
    throw new ForbiddenError('You can only modify your own account data.');
  }
  return actor;
}

function requireAdmin(ctx) {
  const actor = requireAuth(ctx);
  if (actor.role !== 'admin') {
    throw new ForbiddenError('Administrator privileges required.');
  }
  return actor;
}

module.exports = { authMiddleware, requireAuth, requireSelfOrAdmin, requireAdmin };
