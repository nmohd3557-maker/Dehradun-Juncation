const { AppError } = require('./appError');
const logger = require('../../../../packages/shared-config/src/logger');

function compilePattern(pattern) {
  const paramNames = [];
  const regexStr = pattern
    .replace(/\/+$/, '')
    .split('/')
    .map(seg => {
      if (seg.startsWith(':')) {
        paramNames.push(seg.slice(1));
        return '([^/]+)';
      }
      return seg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    })
    .join('/');
  return { regex: new RegExp(`^${regexStr || '/'}$`), paramNames };
}

class Router {
  constructor() {
    this.middlewares = [];
    this.routes = [];
  }

  use(fn) { this.middlewares.push(fn); }

  register(method, pattern, handler) {
    const { regex, paramNames } = compilePattern(pattern);
    this.routes.push({ method: method.toUpperCase(), pattern, regex, paramNames, handler });
  }

  get(p, h)    { this.register('GET', p, h); }
  post(p, h)   { this.register('POST', p, h); }
  patch(p, h)  { this.register('PATCH', p, h); }
  put(p, h)    { this.register('PUT', p, h); }
  delete(p, h) { this.register('DELETE', p, h); }

  mount(prefix, registerFn, deps) {
    const cleanPrefix = prefix.replace(/\/+$/, '');
    const sub = {
      get:    (p, h) => this.get(`${cleanPrefix}${p}`, h),
      post:   (p, h) => this.post(`${cleanPrefix}${p}`, h),
      patch:  (p, h) => this.patch(`${cleanPrefix}${p}`, h),
      put:    (p, h) => this.put(`${cleanPrefix}${p}`, h),
      delete: (p, h) => this.delete(`${cleanPrefix}${p}`, h)
    };
    registerFn(sub, deps);
  }

  sendJson(res, status, data) {
    if (res.writableEnded) return;
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-cache' });
    res.end(JSON.stringify(data));
  }

  async handle(req, res, pathname, query) {
    const normPath = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
    const ctx = {
      req, res, pathname: normPath, query, params: {}, body: {}, user: null,
      json: (data, status = 200) => this.sendJson(res, status, data)
    };

    try {
      for (const mw of this.middlewares) {
        const cont = await mw(ctx);
        if (cont === false || res.writableEnded) return;
      }

      const method = req.method.toUpperCase();
      for (const route of this.routes) {
        if (route.method !== method) continue;
        const match = normPath.match(route.regex);
        if (!match) continue;
        route.paramNames.forEach((name, idx) => { ctx.params[name] = decodeURIComponent(match[idx + 1]); });
        await route.handler(ctx);
        return;
      }

      this.sendJson(res, 404, { error: `API route not found: ${method} ${normPath}`, code: 'NOT_FOUND' });
    } catch (err) {
      if (err instanceof AppError) {
        const payload = { error: err.message, code: err.code };
        if (err.details) payload.details = err.details;
        this.sendJson(res, err.statusCode, payload);
        return;
      }
      logger.error(`Unhandled API error on ${req.method} ${normPath}`, { message: err.message });
      this.sendJson(res, 500, { error: err.message || 'Internal Server Error', code: 'INTERNAL_ERROR' });
    }
  }
}

module.exports = { Router };
