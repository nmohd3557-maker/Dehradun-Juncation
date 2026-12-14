const paymentGateway = require('./src/paymentGateway');
const notificationGateway = require('./src/notificationGateway');
const travelpayoutsGateway = require('./src/travelpayoutsGateway');
const bookingDemandGateway = require('./src/bookingDemandGateway');
const hotelbedsGateway = require('./src/hotelbedsGateway');

module.exports = {
  ...paymentGateway,
  ...notificationGateway,
  ...travelpayoutsGateway,
  ...bookingDemandGateway,
  ...hotelbedsGateway
};
