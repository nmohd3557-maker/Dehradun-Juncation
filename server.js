const { createGatewayServer } = require('./services/api-gateway/src/gateway');

const gateway = createGatewayServer();
gateway.start();

process.on('SIGINT', () => gateway.shutdown('SIGINT'));
process.on('SIGTERM', () => gateway.shutdown('SIGTERM'));
