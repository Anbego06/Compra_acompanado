/* SuperAmigo · Servidor Express + Socket.io para sincronización en tiempo real */
'use strict';

const path = require('path');
const http = require('http');
const express = require('express');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

const PORT = process.env.PORT || 3000;

// Servir archivos estáticos del proyecto (originales y nuevos)
app.use(express.static(path.join(__dirname)));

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
      updatedAt: Date.now()
    });
  }
  return rooms.get(roomId);
}

io.on('connection', socket => {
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
      updatedAt: Date.now()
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
  console.log(`SuperAmigo servidor activo en http://localhost:${PORT}`);
  console.log(`- Vista adulto mayor original: http://localhost:${PORT}/index.html`);
  console.log(`- Vista adulto mayor asistido: http://localhost:${PORT}/asistido.html`);
  console.log(`- Vista Picker (supermercado): http://localhost:${PORT}/picker.html`);
});
