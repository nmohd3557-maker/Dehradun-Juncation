const paymentGateway = require('./src/paymentGateway');
const notificationGateway = require('./src/notificationGateway');

module.exports = {
  ...paymentGateway,
  ...notificationGateway
};
