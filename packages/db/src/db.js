const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { DATA_DIR } = require('../../shared-config/src/env');
const { createSeedData } = require('./seed');
const { PostgresAdapter } = require('./postgresAdapter');
const logger = require('../../shared-config/src/logger');

let DatabaseSync = null;
try {
  ({ DatabaseSync } = require('node:sqlite'));
} catch {
  DatabaseSync = null;
}

const DB_PATH = path.join(DATA_DIR, 'db.json');

function uid(prefix = 'id') {
  return `${prefix}_${crypto.randomBytes(4).toString('hex')}`;
}

class LocalDB {
  constructor(dbPath = DB_PATH) {
    this.dbPath = dbPath;
    this.sqlitePath = dbPath.replace(/\.json$/i, '.sqlite');
    if (this.sqlitePath === dbPath) this.sqlitePath = `${dbPath}.sqlite`;
    this.sqlite = null;
    this.pg = new PostgresAdapter();
    this.data = null;
    this.saveTimer = null;
    this.writing = false;
    this.pendingWrite = false;
    this.initSqlite();
    if (this.pg.isEnabled()) {
      this.pg.init().catch(err => logger.warn('Postgres init deferred', { error: err.message }));
    }
    this.load();
  }

  getEngineName() {
    if (this.pg && this.pg.isEnabled()) return 'postgres+sqlite_wal';
    if (this.sqlite) return 'sqlite_wal';
    return 'json_file';
  }

  initSqlite() {
    if (!DatabaseSync) return;
    try {
      const dir = path.dirname(this.sqlitePath);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      this.sqlite = new DatabaseSync(this.sqlitePath);
      this.sqlite.exec(`
        PRAGMA journal_mode = WAL;
        PRAGMA foreign_keys = ON;
        CREATE TABLE IF NOT EXISTS app_collections (
          collection TEXT PRIMARY KEY,
          payload TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS rel_users (
          id TEXT PRIMARY KEY,
          phone TEXT,
          role TEXT,
          wallet_balance REAL,
          updated_at TEXT
        );
        CREATE INDEX IF NOT EXISTS idx_rel_users_phone ON rel_users(phone);
        CREATE TABLE IF NOT EXISTS rel_rides (
          id TEXT PRIMARY KEY,
          rider_id TEXT,
          driver_id TEXT,
          status TEXT,
          final_fare REAL,
          created_at TEXT
        );
        CREATE INDEX IF NOT EXISTS idx_rel_rides_rider ON rel_rides(rider_id);
        CREATE INDEX IF NOT EXISTS idx_rel_rides_status ON rel_rides(status);
        CREATE TABLE IF NOT EXISTS rel_bookings (
          id TEXT PRIMARY KEY,
          pnr TEXT,
          user_id TEXT,
          service_type TEXT,
          total_amount REAL,
          status TEXT,
          created_at TEXT
        );
        CREATE INDEX IF NOT EXISTS idx_rel_bookings_user ON rel_bookings(user_id);
        CREATE TABLE IF NOT EXISTS rel_orders (
          id TEXT PRIMARY KEY,
          code TEXT,
          user_id TEXT,
          order_type TEXT,
          total_amount REAL,
          status TEXT,
          created_at TEXT
        );
        CREATE INDEX IF NOT EXISTS idx_rel_orders_user ON rel_orders(user_id);
        CREATE TABLE IF NOT EXISTS rel_transactions (
          id TEXT PRIMARY KEY,
          user_id TEXT,
          type TEXT,
          amount REAL,
          timestamp TEXT
        );
        CREATE INDEX IF NOT EXISTS idx_rel_txns_user ON rel_transactions(user_id);
        CREATE TABLE IF NOT EXISTS rel_payments (
          id TEXT PRIMARY KEY,
          idempotency_key TEXT UNIQUE,
          user_id TEXT,
          amount REAL,
          method TEXT,
          status TEXT,
          created_at TEXT
        );
      `);
    } catch (err) {
      logger.warn('SQLite init fallback to JSON store', { error: err.message });
      this.sqlite = null;
    }
  }

  queryTable(sql, params = []) {
    if (!this.sqlite) return [];
    return this.sqlite.prepare(sql).all(...params);
  }

  transaction(fn) {
    const snapshot = structuredClone(this.data);
    try {
      const result = fn(this.data);
      this.saveImmediate();
      return result;
    } catch (err) {
      this.data = snapshot;
      throw err;
    }
  }

  readFromSqlite() {
    if (!this.sqlite) return null;
    try {
      const rows = this.sqlite.prepare('SELECT collection, payload FROM app_collections').all();
      if (!rows || rows.length === 0) return null;
      const out = {};
      for (const r of rows) {
        out[r.collection] = JSON.parse(r.payload);
      }
      return out;
    } catch {
      return null;
    }
  }

  writeToSqlite(data) {
    if (!this.sqlite || !data) return;
    try {
      const now = new Date().toISOString();
      const stmt = this.sqlite.prepare(
        'INSERT INTO app_collections (collection, payload, updated_at) VALUES (?, ?, ?) ON CONFLICT(collection) DO UPDATE SET payload=excluded.payload, updated_at=excluded.updated_at'
      );
      this.sqlite.exec('BEGIN IMMEDIATE');
      for (const [key, val] of Object.entries(data)) {
        stmt.run(key, JSON.stringify(val), now);
      }
      this.syncRelationalTables(data, now);
      this.sqlite.exec('COMMIT');
    } catch (err) {
      try { this.sqlite.exec('ROLLBACK'); } catch {}
      logger.warn('SQLite write warning', { error: err.message });
    }
  }

  syncRelationalTables(data, now) {
    if (!this.sqlite || !data) return;
    const syncRows = (table, cols, rows) => {
      this.sqlite.exec(`DELETE FROM ${table}`);
      if (!Array.isArray(rows) || !rows.length) return;
      const placeholders = cols.map(() => '?').join(', ');
      const ins = this.sqlite.prepare(`INSERT OR REPLACE INTO ${table} (${cols.join(', ')}) VALUES (${placeholders})`);
      for (const r of rows) ins.run(...r);
    };
    syncRows('rel_users', ['id', 'phone', 'role', 'wallet_balance', 'updated_at'],
      (data.users || []).map(u => [u.id, u.phone || '', u.role || 'rider', Number(u.walletBalance) || 0, now])
    );
    syncRows('rel_rides', ['id', 'rider_id', 'driver_id', 'status', 'final_fare', 'created_at'],
      (data.rides || []).map(r => [r.id, r.riderId || '', r.driverId || '', r.status || '', Number(r.finalFare) || 0, r.createdAt || now])
    );
    syncRows('rel_bookings', ['id', 'pnr', 'user_id', 'service_type', 'total_amount', 'status', 'created_at'],
      (data.travelBookings || []).map(b => [b.id, b.pnr || '', b.userId || '', b.serviceType || '', Number(b.totalAmount) || 0, b.status || '', b.createdAt || now])
    );
    syncRows('rel_orders', ['id', 'code', 'user_id', 'order_type', 'total_amount', 'status', 'created_at'],
      (data.cityOrders || []).map(o => [o.id, o.code || '', o.userId || '', o.orderType || '', Number(o.totalAmount) || 0, o.status || '', o.createdAt || now])
    );
    syncRows('rel_transactions', ['id', 'user_id', 'type', 'amount', 'timestamp'],
      (data.transactions || []).map(t => [t.id, t.userId || '', t.type || '', Number(t.amount) || 0, t.timestamp || now])
    );
    syncRows('rel_payments', ['id', 'idempotency_key', 'user_id', 'amount', 'method', 'status', 'created_at'],
      (data.paymentIntents || []).map(p => [p.id, p.idempotencyKey || p.id, p.userId || '', Number(p.amount) || 0, p.method || 'upi', p.status || 'created', p.createdAt || now])
    );
  }

  load() {
    const dir = path.dirname(this.dbPath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    const seed = createSeedData();
    const sqliteData = this.readFromSqlite();
    if (sqliteData) {
      this.data = sqliteData;
      let patched = false;
      for (const key of Object.keys(seed)) {
        if (this.data[key] === undefined) { this.data[key] = seed[key]; patched = true; }
      }
      if (patched) this.saveImmediate();
      return;
    }

    if (fs.existsSync(this.dbPath)) {
      try {
        const raw = fs.readFileSync(this.dbPath, 'utf8');
        this.data = JSON.parse(raw);
        let patched = false;
        for (const key of Object.keys(seed)) {
          if (this.data[key] === undefined) { this.data[key] = seed[key]; patched = true; }
        }
        this.writeToSqlite(this.data);
        if (patched) this.saveImmediate();
        return;
      } catch (err) {
        logger.warn('Could not parse db.json; backing up and re-seeding', { error: err.message });
        try { fs.copyFileSync(this.dbPath, `${this.dbPath}.corrupt-${Date.now()}.bak`); } catch {}
      }
    }

    this.data = seed;
    this.saveImmediate();
  }

  pruneHistory() {
    if (!this.data) return;
    if (Array.isArray(this.data.transactions) && this.data.transactions.length > 400) {
      this.data.transactions = this.data.transactions.slice(0, 400);
    }
    if (Array.isArray(this.data.rides) && this.data.rides.length > 250) {
      const active = this.data.rides.filter(r => !['completed', 'cancelled'].includes(r.status));
      const closed = this.data.rides.filter(r => ['completed', 'cancelled'].includes(r.status)).slice(0, 200);
      this.data.rides = [...active, ...closed];
    }
    if (Array.isArray(this.data.travelBookings) && this.data.travelBookings.length > 200) {
      this.data.travelBookings = this.data.travelBookings.slice(0, 200);
    }
    if (Array.isArray(this.data.cityOrders) && this.data.cityOrders.length > 200) {
      this.data.cityOrders = this.data.cityOrders.slice(0, 200);
    }
    if (Array.isArray(this.data.sosAlerts) && this.data.sosAlerts.length > 100) {
      this.data.sosAlerts = this.data.sosAlerts.slice(0, 100);
    }
  }

  save() {
    if (this.saveTimer) return;
    this.saveTimer = setTimeout(() => { this.saveTimer = null; this.flushAsync(); }, 250);
  }

  async flushAsync() {
    if (this.writing) { this.pendingWrite = true; return; }
    this.writing = true;
    try {
      this.pruneHistory();
      this.writeToSqlite(this.data);
      if (this.pg && this.pg.isEnabled()) {
        await this.pg.syncSnapshot(this.data);
      }
      const dir = path.dirname(this.dbPath);
      await fs.promises.mkdir(dir, { recursive: true });
      const tmp = `${this.dbPath}.tmp`;
      const serialized = JSON.stringify(this.data);
      await fs.promises.writeFile(tmp, serialized, 'utf8');
      try {
        await fs.promises.rename(tmp, this.dbPath);
      } catch {
        await fs.promises.writeFile(this.dbPath, serialized, 'utf8');
        try { await fs.promises.unlink(tmp); } catch {}
      }
    } catch (err) {
      logger.error('Failed to persist database async', { error: err.message });
    } finally {
      this.writing = false;
      if (this.pendingWrite) { this.pendingWrite = false; this.flushAsync(); }
    }
  }

  saveImmediate() {
    try {
      this.pruneHistory();
      this.writeToSqlite(this.data);
      if (this.pg && this.pg.isEnabled()) {
        this.pg.syncSnapshot(this.data).catch(() => {});
      }
      const dir = path.dirname(this.dbPath);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      const tmp = `${this.dbPath}.tmp`;
      const serialized = JSON.stringify(this.data);
      fs.writeFileSync(tmp, serialized, 'utf8');
      try {
        fs.renameSync(tmp, this.dbPath);
      } catch {
        fs.writeFileSync(this.dbPath, serialized, 'utf8');
        try { fs.unlinkSync(tmp); } catch {}
      }
    } catch (err) {
      logger.error('Failed to persist database', { error: err.message });
    }
  }

  close() {
    if (this.pg && this.pg.isEnabled()) {
      this.pg.close().catch(() => {});
    }
    if (this.sqlite) {
      try { this.sqlite.close(); } catch {}
      this.sqlite = null;
    }
  }

  reset() {
    this.data = createSeedData();
    this.saveImmediate();
    return this.data;
  }
}

module.exports = { LocalDB, uid };
