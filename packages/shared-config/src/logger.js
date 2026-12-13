const { LOG_LEVEL } = require('./env');

const LEVELS = { debug: 0, info: 1, warn: 2, error: 3 };
const currentLevel = LEVELS[LOG_LEVEL] ?? 1;

function format(level, msg, meta = null) {
  const ts = new Date().toISOString();
  const base = `[${ts}] [${level.toUpperCase()}] ${msg}`;
  return meta ? `${base} ${JSON.stringify(meta)}` : base;
}

module.exports = {
  debug: (msg, meta) => currentLevel <= 0 && console.log(format('debug', msg, meta)),
  info:  (msg, meta) => currentLevel <= 1 && console.log(format('info', msg, meta)),
  warn:  (msg, meta) => currentLevel <= 2 && console.warn(format('warn', msg, meta)),
  error: (msg, meta) => currentLevel <= 3 && console.error(format('error', msg, meta))
};
