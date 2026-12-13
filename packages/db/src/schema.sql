-- Dehradun Junction Production PostgreSQL Schema
CREATE TABLE IF NOT EXISTS app_collections (
  collection TEXT PRIMARY KEY,
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rel_users (
  id TEXT PRIMARY KEY,
  phone TEXT,
  role TEXT,
  wallet_balance DOUBLE PRECISION DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_pg_rel_users_phone ON rel_users(phone);

CREATE TABLE IF NOT EXISTS rel_rides (
  id TEXT PRIMARY KEY,
  rider_id TEXT,
  driver_id TEXT,
  status TEXT,
  final_fare DOUBLE PRECISION DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_pg_rel_rides_rider ON rel_rides(rider_id);
CREATE INDEX IF NOT EXISTS idx_pg_rel_rides_status ON rel_rides(status);

CREATE TABLE IF NOT EXISTS rel_bookings (
  id TEXT PRIMARY KEY,
  pnr TEXT,
  user_id TEXT,
  service_type TEXT,
  total_amount DOUBLE PRECISION DEFAULT 0,
  status TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_pg_rel_bookings_user ON rel_bookings(user_id);

CREATE TABLE IF NOT EXISTS rel_orders (
  id TEXT PRIMARY KEY,
  code TEXT,
  user_id TEXT,
  order_type TEXT,
  total_amount DOUBLE PRECISION DEFAULT 0,
  status TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_pg_rel_orders_user ON rel_orders(user_id);

CREATE TABLE IF NOT EXISTS rel_transactions (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  type TEXT,
  amount DOUBLE PRECISION DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_pg_rel_txns_user ON rel_transactions(user_id);

CREATE TABLE IF NOT EXISTS rel_payments (
  id TEXT PRIMARY KEY,
  idempotency_key TEXT UNIQUE,
  user_id TEXT,
  amount DOUBLE PRECISION DEFAULT 0,
  method TEXT,
  status TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
