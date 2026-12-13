const { TooManyRequestsError } = require('../core/appError');
const { RATE_LIMIT_WINDOW_MS, RATE_LIMIT_MAX_REQUESTS } = require('../../../../packages/shared-config/src/env');

const buckets = new Map();

function pruneExpiredBuckets(now) {
  for (const [ip, bucket] of buckets.entries()) {
    if (now > bucket.resetAt) buckets.delete(ip);
  }
}

setInterval(() => pruneExpiredBuckets(Date.now()), 60000).unref();

function rateLimiter(ctx) {
  if (ctx.pathname === '/api/events') return true;
  const ip = ctx.req.socket?.remoteAddress || 'local';
  const now = Date.now();
  if (buckets.size > 500) pruneExpiredBuckets(now);

  let bucket = buckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    bucket = { count: 0, resetAt: now + RATE_LIMIT_WINDOW_MS };
    buckets.set(ip, bucket);
  }

  bucket.count += 1;
  ctx.res.setHeader('X-RateLimit-Limit', RATE_LIMIT_LIMIT(RATE_LIMIT_MAX_REQUESTS));
  ctx.res.setHeader('X-RateLimit-Remaining', Math.max(0, RATE_LIMIT_MAX_REQUESTS - bucket.count));

  if (bucket.count > RATE_LIMIT_MAX_REQUESTS) throw new TooManyRequestsError();
  return true;
}

function RATE_LIMIT_LIMIT(v) { return v; }

module.exports = { rateLimiter };
