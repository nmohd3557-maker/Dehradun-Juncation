module.exports = {
  ...require('./src/auth.service'),
  ...require('./src/auth.routes'),
  ...require('./src/wallet.routes')
};
