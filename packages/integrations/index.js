const paymentGateway = require('./src/paymentGateway');
const notificationGateway = require('./src/notificationGateway');
const travelpayoutsGateway = require('./src/travelpayoutsGateway');
const bookingDemandGateway = require('./src/bookingDemandGateway');

module.exports = {
  ...paymentGateway,
  ...notificationGateway,
  ...travelpayoutsGateway,
  ...bookingDemandGateway
};
