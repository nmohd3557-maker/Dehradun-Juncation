const { BadRequestError } = require('../core/appError');
const MAX_BODY_BYTES = 2 * 1024 * 1024;

function jsonBody(ctx) {
  const { req } = ctx;
  if (!['POST', 'PATCH', 'PUT'].includes(req.method.toUpperCase())) {
    ctx.body = {};
    return Promise.resolve(true);
  }

  return new Promise((resolve, reject) => {
    let raw = '';
    let size = 0;

    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        req.destroy();
        reject(new BadRequestError('Request payload exceeds 2MB limit.'));
        return;
      }
      raw += chunk;
    });

    req.on('end', () => {
      if (!raw.trim()) {
        ctx.body = {};
        return resolve(true);
      }
      try {
        ctx.body = JSON.parse(raw);
        resolve(true);
      } catch {
        reject(new BadRequestError('Malformed JSON payload.'));
      }
    });

    req.on('error', (err) => reject(err));
  });
}

module.exports = { jsonBody };
