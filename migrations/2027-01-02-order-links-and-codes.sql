-- Run once on zadcsc-db BEFORE deploying the code that uses it (only additions, nothing is removed).
ALTER TABLE orders ADD COLUMN token TEXT;
ALTER TABLE orders ADD COLUMN lang TEXT;
ALTER TABLE orders ADD COLUMN vehicle TEXT;
ALTER TABLE orders ADD COLUMN extras TEXT;
ALTER TABLE orders ADD COLUMN quote_total REAL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_orders_token ON orders(token);
CREATE TABLE IF NOT EXISTS codes (phone TEXT NOT NULL, purpose TEXT NOT NULL, hash TEXT NOT NULL, expires_at TEXT NOT NULL, tries INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (phone, purpose));
