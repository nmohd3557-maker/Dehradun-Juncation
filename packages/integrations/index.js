const paymentGateway = require('./src/paymentGateway');
const notificationGateway = require('./src/notificationGateway');
const travelpayoutsGateway = require('./src/travelpayoutsGateway');

module.exports = {
  ...paymentGateway,
  ...notificationGateway,
  ...travelpayoutsGateway
};
