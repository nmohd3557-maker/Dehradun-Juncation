const http = require('http');
const { PORT, HOST, FRONTEND_DIR, logger } = require('../../../packages/shared-config');
const { LocalDB } = require('../../../packages/db');
const { Router } = require('./core/router');
const { SSEHub } = require('./core/sseHub');
const { sanitizeBroadcastPayload } = require('./core/sanitizer');
const { createStaticServer } = require('./core/staticServer');
const { corsAndSecurity } = require('./middleware/corsAndSecurity');
const { rateLimiter } = require('./middleware/rateLimiter');
const { jsonBody } = require('./middleware/jsonBody');
const { authMiddleware } = require('./middleware/authMiddleware');
const { registerHealthRoutes } = require('./routes/health.routes');

const { registerAuthRoutes, registerWalletRoutes } = require('../../auth-wallet-service');
const {
  DispatchSimulator,
  registerRideRoutes,
  registerDriverRoutes,
  registerCarpoolRoutes
} = require('../../mobility-service');
const { registerBookingRoutes } = require('../../travel-supply-service');
const { registerPropertyRoutes, registerCityHubRoutes, registerPartnerRoutes } = require('../../city-verticals-service');
const { registerPaymentRoutes, registerAdminRoutes } = require('../../booking-payment-service');

function createGatewayServer() {
  const db = new LocalDB();
  const sseHub = new SSEHub();
  const broadcast = (event, payload) => sseHub.broadcast(event, sanitizeBroadcastPayload(event, payload));

  const simulator = new DispatchSimulator(db, broadcast);
  simulator.start();

  const apiRouter = new Router();
  apiRouter.use(corsAndSecurity);
  apiRouter.use(rateLimiter);
  apiRouter.use(jsonBody);
  apiRouter.use(authMiddleware);

  const deps = { db, sseHub, broadcast, simulator };
  apiRouter.mount('/api', registerHealthRoutes, deps);
  apiRouter.mount('/api', registerAuthRoutes, deps);
  apiRouter.mount('/api', registerWalletRoutes, deps);
  apiRouter.mount('/api', registerRideRoutes, deps);
  apiRouter.mount('/api', registerDriverRoutes, deps);
  apiRouter.mount('/api', registerCarpoolRoutes, deps);
  apiRouter.mount('/api', registerBookingRoutes, deps);
  apiRouter.mount('/api', registerPropertyRoutes, deps);
  apiRouter.mount('/api', registerCityHubRoutes, deps);
  apiRouter.mount('/api', registerPartnerRoutes, deps);
  apiRouter.mount('/api', registerPaymentRoutes, deps);
  apiRouter.mount('/api', registerAdminRoutes, deps);

  const serveStatic = createStaticServer(FRONTEND_DIR);

  const server = http.createServer(async (req, res) => {
    const start = Date.now();
    try {
      const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
      const pathname = urlObj.pathname;

      if (pathname.startsWith('/api/')) {
        await apiRouter.handle(req, res, pathname, urlObj.searchParams);
        if (pathname !== '/api/events') {
          logger.debug(`${req.method} ${pathname}`, { ms: Date.now() - start, status: res.statusCode });
        }
      } else {
        serveStatic(req, res, pathname);
      }
    } catch (err) {
      logger.error('Request pipeline error', { message: err.message });
      if (!res.writableEnded) {
        res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: 'Internal Server Error' }));
      }
    }
  });

  function start() {
    server.listen(PORT, HOST, () => {
      logger.info(`Dehradun Junction Server listening at http://localhost:${PORT}`);
      logger.info('Microservices: api-gateway | auth-wallet | mobility | travel-supply | city-verticals | booking-payment');
    });
  }

  function shutdown(signal) {
    logger.info(`Received ${signal}, shutting down gracefully...`);
    simulator.stop();
    sseHub.close();
    db.saveImmediate();
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 1000).unref();
  }

  return { server, start, shutdown, db, sseHub, simulator, apiRouter };
}

module.exports = { createGatewayServer };
