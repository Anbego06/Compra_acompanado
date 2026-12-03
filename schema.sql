-- Tabla de usuarios para CompraPaso en Neon (PostgreSQL)
-- Nota: el servidor (db.js) crea y actualiza estas columnas automáticamente al iniciar.

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'cliente' CHECK (role IN ('cliente', 'picker')),
  default_room TEXT NOT NULL DEFAULT 'SAL-1001',
  phone TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  delivery_method TEXT NOT NULL DEFAULT 'delivery',
  time_slot TEXT NOT NULL DEFAULT 'Mañana (09:00 a 12:00 hrs)',
  payment_method TEXT NOT NULL DEFAULT 'Efectivo al recibir el pedido',
  saved_product_ids JSONB NOT NULL DEFAULT '["6","11","1","17"]'::jsonb,
  saved_cart JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users (LOWER(email));
