/* CompraPaso · Conexión a Neon (PostgreSQL) y utilidades de autenticación segura */
import crypto from 'crypto';
import pg from 'pg';

const { Pool } = pg;

let pool = null;
let dbReady = false;
let dbError = '';

export async function initDatabase() {
  const connectionString = (process.env.DATABASE_URL || '').trim();
  if (!connectionString) {
    dbReady = false;
    dbError = 'Falta configurar DATABASE_URL de Neon en el archivo .env';
    console.warn('[Neon] DATABASE_URL no configurado. Agrega tu cadena de Neon en .env para activar cuentas.');
    return false;
  }

  try {
    pool = new Pool({
      connectionString,
      ssl: { rejectUnauthorized: false },
      max: 5,
      idleTimeoutMillis: 30000,
    });

    await pool.query('SELECT 1');

    // Crear tabla de usuarios automáticamente si aún no existe en Neon
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        full_name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'cliente' CHECK (role IN ('cliente', 'picker')),
        default_room TEXT NOT NULL DEFAULT 'SAL-1001',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_users_email ON users (LOWER(email));
    `);

    dbReady = true;
    dbError = '';
    console.log('[Neon] Conectado a PostgreSQL y tabla "users" verificada.');
    return true;
  } catch (err) {
    dbReady = false;
    dbError = err?.message || 'Error al conectar con Neon';
    console.error('[Neon] Error de conexión:', dbError);
    return false;
  }
}

export function getDbStatus() {
  return {
    connected: dbReady,
    error: dbError,
    requiresPickerCode: Boolean((process.env.PICKER_ACCESS_CODE || '').trim()),
  };
}

export function getPool() {
  if (!pool || !dbReady) {
    throw new Error(dbError || 'Base de datos Neon no conectada');
  }
  return pool;
}

/* ============ HASHING DE CONTRASEÑAS (crypto.scrypt nativo de Node) ============ */
export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(String(password), salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

/* ============ TOKENS DE SESIÓN FIRMADOS (HMAC-SHA256 nativo de Node) ============ */
function getSecret() {
  return process.env.AUTH_SECRET || 'comprapaso-dev-secret-local';
}

export function createSessionToken(user) {
  const payload = {
    uid: user.id,
    role: user.role,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 días
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSecret())
    .update(payloadB64)
    .digest('base64url');
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [payloadB64, sig] = token.split('.');
  const expected = crypto
    .createHmac('sha256', getSecret())
    .update(payloadB64)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (!payload.uid || Date.now() > Number(payload.exp || 0)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function toPublicUser(row) {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    role: row.role,
    defaultRoom: row.default_room || 'SAL-1001',
    createdAt: row.created_at,
  };
}
