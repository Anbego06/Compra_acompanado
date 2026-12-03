/* CompraPaso · Servidor Express + Socket.io + Neon PostgreSQL (Auth Picker/Cliente + Tiempo Real) */
import 'dotenv/config';
import path from 'path';
import http from 'http';
import { fileURLToPath } from 'url';
import express from 'express';
import { Server } from 'socket.io';
import {
  createSessionToken,
  getDbStatus,
  getPool,
  hashPassword,
  initDatabase,
  toPublicUser,
  verifyPassword,
  verifySessionToken,
} from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' },
});

const PORT = process.env.PORT || 3000;

app.use(express.json());

// Permitir peticiones desde el frontend en Vercel (CORS para /api/* y archivos estáticos)
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// Servir aplicación React compilada (dist/) y archivos de la vista Picker (public/)
app.use(express.static(path.join(__dirname, 'dist')));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (_req, res) => {
  res.json({
    ok: true,
    service: 'comprapaso-backend',
    neon: getDbStatus(),
    message: 'Backend CompraPaso activo. Usa el frontend en Vercel o compila con "npm run build".',
  });
});

/* ============================================================================
   API DE SALUD Y ESTADO DE NEON
   ============================================================================ */
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    neon: getDbStatus(),
    rooms: rooms.size,
    time: new Date().toISOString(),
  });
});

app.get('/api/db-status', (_req, res) => {
  res.json({ ok: true, ...getDbStatus() });
});

/* ============================================================================
   API DE AUTENTICACIÓN Y VERIFICACIÓN DE ROL PICKER (NEON POSTGRESQL)
   ============================================================================ */
app.post('/api/auth/register', async (req, res) => {
  try {
    const status = getDbStatus();
    if (!status.connected) {
      return res.status(503).json({
        ok: false,
        error: 'La base de datos Neon aún no está conectada. Configura DATABASE_URL en tu archivo .env y reinicia el servidor.',
      });
    }

    const fullName = String(req.body?.fullName || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const role = req.body?.role === 'picker' ? 'picker' : 'cliente';
    const pickerCode = String(req.body?.pickerCode || '').trim();
    const defaultRoom =
      String(req.body?.defaultRoom || 'SAL-1001')
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9_-]/g, '')
        .slice(0, 16) || 'SAL-1001';

    if (fullName.length < 3) {
      return res.status(400).json({ ok: false, error: 'Ingresa tu nombre completo (mínimo 3 letras).' });
    }
    if (!email.includes('@') || !email.includes('.')) {
      return res.status(400).json({ ok: false, error: 'Ingresa un correo electrónico válido.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ ok: false, error: 'La contraseña debe tener al menos 6 caracteres.' });
    }

    const requiredCode = (process.env.PICKER_ACCESS_CODE || '').trim();
    if (role === 'picker' && requiredCode && pickerCode !== requiredCode) {
      return res.status(403).json({
        ok: false,
        error: 'El código de verificación para asistentes (Picker) no coincide.',
      });
    }

    const pool = getPool();
    const existing = await pool.query('SELECT id FROM users WHERE LOWER(email) = $1', [email]);
    if (existing.rows.length > 0) {
      return res.status(409).json({
        ok: false,
        error: 'Ya existe una cuenta registrada con ese correo. Prueba iniciando sesión.',
      });
    }

    const passwordHash = hashPassword(password);
    const inserted = await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role, default_room)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, full_name, email, role, default_room, created_at`,
      [fullName, email, passwordHash, role, defaultRoom]
    );

    const user = toPublicUser(inserted.rows[0]);
    const token = createSessionToken(user);

    return res.status(201).json({
      ok: true,
      token,
      user,
      redirectTo: user.role === 'picker' ? `/picker.html?sala=${encodeURIComponent(user.defaultRoom)}` : null,
    });
  } catch (err) {
    console.error('[Auth Register]', err);
    return res.status(500).json({ ok: false, error: 'No se pudo crear la cuenta en Neon.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const status = getDbStatus();
    if (!status.connected) {
      return res.status(503).json({
        ok: false,
        error: 'La base de datos Neon aún no está conectada. Configura DATABASE_URL en tu archivo .env y reinicia el servidor.',
      });
    }

    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!email || !password) {
      return res.status(400).json({ ok: false, error: 'Ingresa tu correo y contraseña.' });
    }

    const pool = getPool();
    const result = await pool.query(
      `SELECT id, full_name, email, password_hash, role, default_room, created_at
       FROM users
       WHERE LOWER(email) = $1
       LIMIT 1`,
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ ok: false, error: 'Correo o contraseña incorrectos.' });
    }

    const row = result.rows[0];
    if (!verifyPassword(password, row.password_hash)) {
      return res.status(401).json({ ok: false, error: 'Correo o contraseña incorrectos.' });
    }

    const user = toPublicUser(row);
    const token = createSessionToken(user);

    return res.json({
      ok: true,
      token,
      user,
      redirectTo: user.role === 'picker' ? `/picker.html?sala=${encodeURIComponent(user.defaultRoom)}` : null,
    });
  } catch (err) {
    console.error('[Auth Login]', err);
    return res.status(500).json({ ok: false, error: 'Error al iniciar sesión en Neon.' });
  }
});

app.get('/api/auth/me', async (req, res) => {
  try {
    const status = getDbStatus();
    if (!status.connected) {
      return res.status(503).json({ ok: false, neonConnected: false, error: status.error });
    }

    const authHeader = String(req.headers.authorization || '');
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const payload = verifySessionToken(token);
    if (!payload) {
      return res.status(401).json({ ok: false, error: 'Sesión no válida o expirada.' });
    }

    const pool = getPool();
    const result = await pool.query(
      `SELECT id, full_name, email, role, default_room, created_at
       FROM users
       WHERE id = $1
       LIMIT 1`,
      [payload.uid]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ ok: false, error: 'Usuario no encontrado.' });
    }

    const user = toPublicUser(result.rows[0]);
    return res.json({
      ok: true,
      user,
      isPicker: user.role === 'picker',
    });
  } catch (err) {
    console.error('[Auth Me]', err);
    return res.status(500).json({ ok: false, error: 'No se pudo verificar tu sesión.' });
  }
});

/* ============================================================================
   SOCKET.IO: SINCRONIZACIÓN DE CARRO Y SEÑALIZACIÓN WEBRTC (CÁMARA INTACTA)
   ============================================================================ */
// Estado en memoria por sala: { items: { [id]: { qty, status, replacement } }, note, updatedAt }
const rooms = new Map();

function getRoomState(roomId) {
  if (!rooms.has(roomId)) {
    rooms.set(roomId, {
      items: {},
      note: null,
      updatedAt: Date.now(),
    });
  }
  return rooms.get(roomId);
}

io.on('connection', (socket) => {
  let currentRoom = null;
  let currentRole = 'cliente';

  socket.on('join-room', ({ roomId, role } = {}) => {
    const cleanRoom = String(roomId || 'SAL-1001').trim().toUpperCase();
    if (currentRoom) socket.leave(currentRoom);
    currentRoom = cleanRoom;
    currentRole = role === 'picker' ? 'picker' : 'cliente';
    socket.join(cleanRoom);

    const state = getRoomState(cleanRoom);
    socket.emit('room-state', state);
    socket.to(cleanRoom).emit('peer-joined', { role: currentRole, at: Date.now() });
  });

  socket.on('update-state', ({ roomId, state } = {}) => {
    const cleanRoom = String(roomId || currentRoom || '').trim().toUpperCase();
    if (!cleanRoom || !state || typeof state !== 'object') return;
    const next = {
      items: state.items && typeof state.items === 'object' ? state.items : {},
      note: state.note || null,
      updatedAt: Date.now(),
    };
    rooms.set(cleanRoom, next);
    socket.to(cleanRoom).emit('room-state', next);
  });

  socket.on('picker-event', ({ roomId, event } = {}) => {
    const cleanRoom = String(roomId || currentRoom || '').trim().toUpperCase();
    if (!cleanRoom || !event) return;
    socket.to(cleanRoom).emit('picker-event', event);
  });

  socket.on('webrtc-signal', ({ roomId, signal } = {}) => {
    const cleanRoom = String(roomId || currentRoom || '').trim().toUpperCase();
    if (!cleanRoom || !signal) return;
    socket.to(cleanRoom).emit('webrtc-signal', { from: currentRole, signal });
  });

  socket.on('disconnect', () => {
    if (currentRoom) {
      socket.to(currentRoom).emit('peer-left', { role: currentRole, at: Date.now() });
    }
  });
});

async function startServer() {
  await initDatabase();
  server.listen(PORT, () => {
    console.log(`CompraPaso servidor unificado activo en http://localhost:${PORT}`);
    console.log(`- Vista Adulto Mayor (unificada): http://localhost:${PORT}/`);
    console.log(`- Vista Asistente / Picker:       http://localhost:${PORT}/picker.html`);
  });
}

startServer();
