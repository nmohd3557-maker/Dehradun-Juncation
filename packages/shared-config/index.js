const env = require('./src/env');
const logger = require('./src/logger');
const constants = require('./src/constants');

module.exports = {
  ...env,
  env,
  logger,
  ...constants
};
