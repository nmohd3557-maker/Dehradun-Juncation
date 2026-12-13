module.exports = {
  ...require('./src/mapEngine'),
  ...require('./src/pricingEngine'),
  ...require('./src/dispatchSimulator'),
  ...require('./src/carpoolExtraCatalog'),
  ...require('./src/rides.routes'),
  ...require('./src/drivers.routes'),
  ...require('./src/carpools.routes')
};
