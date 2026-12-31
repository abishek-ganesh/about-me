// react-scripts generates its own build/service-worker.js, which replaces
// public/service-worker.js and keeps serving saved copies of the site. Turn that
// off so the cleanup worker in public/ is the one that ships.
module.exports = (config) => {
  config.plugins = config.plugins.filter(
    (plugin) => plugin.constructor.name !== 'GenerateSW'
  );
  return config;
};
