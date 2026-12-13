const fs = require('fs');
const path = require('path');
const logger = require('../../shared-config/src/logger');

class PostgresAdapter {
  constructor(connectionString = process.env.DATABASE_URL || '', poolOverride = null) {
    this.connectionString = connectionString;
    this.pool = poolOverride;
    this.ready = false;

    if (!this.pool && this.connectionString) {
      try {
        const { Pool } = require('pg');
        this.pool = new Pool({ connectionString: this.connectionString, max: 10 });
      } catch (err) {
        logger.warn('DATABASE_URL set but `pg` package not installed; using SQLite WAL fallback', { error: err.message });
      }
    }
  }

  isEnabled() {
    return Boolean(this.pool);
  }

  async init() {
    if (!this.pool || this.ready) return false;
    const ddl = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    await this.pool.query(ddl);
    this.ready = true;
    logger.info('PostgreSQL production schema verified');
    return true;
  }

  async syncSnapshot(data) {
    if (!this.pool || !data) return false;
    if (!this.ready) await this.init();
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      for (const [key, val] of Object.entries(data)) {
        await client.query(
          `INSERT INTO app_collections (collection, payload, updated_at)
           VALUES ($1, $2::jsonb, NOW())
           ON CONFLICT (collection) DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()`,
          [key, JSON.stringify(val)]
        );
      }
      await client.query('COMMIT');
      return true;
    } catch (err) {
      try { await client.query('ROLLBACK'); } catch {}
      logger.warn('PostgreSQL snapshot sync failed', { error: err.message });
      return false;
    } finally {
      client.release();
    }
  }

  async close() {
    if (this.pool && typeof this.pool.end === 'function') {
      await this.pool.end().catch(() => {});
    }
    this.ready = false;
  }
}

module.exports = { PostgresAdapter };
