module.exports = {
  ...require('./src/placesCatalog'),
  ...require('./src/propertyCatalog'),
  ...require('./src/properties.routes'),
  ...require('./src/cityhub.routes'),
  ...require('./src/partners.routes'),
  medicalCareCatalog: require('./src/medicalCareCatalog'),
  studentHubCatalog: require('./src/studentHubCatalog'),
  explorePropertyCatalog: require('./src/explorePropertyCatalog'),
  cityHubCatalog: require('./src/cityHubCatalog'),
  cityExtrasCatalog: require('./src/cityExtrasCatalog')
};
