/* CompraPaso · Servidor Express + Socket.io unificado (React dist/ + Vista Picker + Videollamada) */
import path from 'path';
import http from 'http';
import { fileURLToPath } from 'url';
import express from 'express';
import { Server } from 'socket.io';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' },
});

const PORT = process.env.PORT || 3000;

// Servir aplicación React compilada (dist/) y archivos de la vista Picker (public/)
app.use(express.static(path.join(__dirname, 'dist')));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, rooms: rooms.size, time: new Date().toISOString() });
});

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

server.listen(PORT, () => {
  console.log(`CompraPaso servidor unificado activo en http://localhost:${PORT}`);
  console.log(`- Vista Adulto Mayor (unificada): http://localhost:${PORT}/`);
  console.log(`- Vista Asistente / Picker:       http://localhost:${PORT}/picker.html`);
});
