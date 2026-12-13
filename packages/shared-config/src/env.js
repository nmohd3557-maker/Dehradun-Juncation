const path = require('path');
const fs = require('fs');

function loadDotEnv() {
  const envPath = path.join(__dirname, '..', '..', '..', '.env');
  if (!fs.existsSync(envPath)) return;
  try {
    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const idx = trimmed.indexOf('=');
      if (idx === -1) continue;
      const key = trimmed.slice(0, idx).trim();
      const val = trimmed.slice(idx + 1).trim();
      if (!process.env[key]) process.env[key] = val;
    }
  } catch {}
}

loadDotEnv();

const crypto = require('crypto');
const ROOT_DIR = path.join(__dirname, '..', '..', '..');
const EPHEMERAL_DEV_SECRET = crypto.randomBytes(32).toString('hex');

module.exports = {
  PORT: Number(process.env.PORT) || 3000,
  HOST: process.env.HOST || (process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1'),
  NODE_ENV: process.env.NODE_ENV || 'development',
  APP_SECRET: process.env.APP_SECRET || EPHEMERAL_DEV_SECRET,
  ADMIN_PASSCODE: process.env.ADMIN_PASSCODE || 'DDN-ADMIN-2026',
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',
  RATE_LIMIT_WINDOW_MS: Number(process.env.RATE_LIMIT_WINDOW_MS) || 60000,
  RATE_LIMIT_MAX_REQUESTS: Number(process.env.RATE_LIMIT_MAX_REQUESTS) || 400,
  SIMULATOR_TICK_MS: Number(process.env.SIMULATOR_TICK_MS) || 1000,
  ROOT_DIR,
  DATA_DIR: path.join(ROOT_DIR, 'data'),
  FRONTEND_DIR: path.join(ROOT_DIR, 'apps', 'classic-web')
};
