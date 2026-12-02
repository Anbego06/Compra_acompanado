/* SuperAmigo · Sincronización en tiempo real (Socket.io + fallback local BroadcastChannel) */
(function (global) {
  'use strict';

  function createSync(opts) {
    const role = opts.role === 'picker' ? 'picker' : 'cliente';
    const onState = opts.onState || (() => {});
    const onEvent = opts.onEvent || (() => {});
    const onStatus = opts.onStatus || (() => {});
    const onPeer = opts.onPeer || (() => {});
    const onSignal = opts.onSignal || (() => {});

    let roomId = String(opts.roomId || 'SAL-1001').trim().toUpperCase();
    let socket = null;
    let channel = null;
    let mode = 'offline';
    const storageKey = id => 'sa_room_' + id;

    function loadLocal(id) {
      try {
        const raw = localStorage.getItem(storageKey(id));
        return raw ? JSON.parse(raw) : { items: {}, note: null, updatedAt: Date.now() };
      } catch {
        return { items: {}, note: null, updatedAt: Date.now() };
      }
    }

    function saveLocal(id, state) {
      try { localStorage.setItem(storageKey(id), JSON.stringify(state)); } catch { /* ignore */ }
    }

    function initLocal(id) {
      if (channel) { channel.close(); channel = null; }
      mode = 'local';
      onStatus('local', 'Modo local (mismo navegador)');
      if ('BroadcastChannel' in global) {
        channel = new BroadcastChannel('superamigo_' + id);
        channel.onmessage = e => {
          const d = e.data || {};
          if (d.sender === role && d.tabId === tabId) return;
          if (d.type === 'state') { saveLocal(id, d.state); onState(d.state); }
          if (d.type === 'event') {
            if (d.event && d.event.__rtc) onSignal({ from: d.role, signal: d.event.signal });
            else onEvent(d.event);
          }
          if (d.type === 'signal') onSignal({ from: d.role, signal: d.signal });
          if (d.type === 'ping') onPeer('joined', d.role);
        };
        channel.postMessage({ type: 'ping', role, tabId });
      }
      onState(loadLocal(id));
    }

    const tabId = Math.random().toString(36).slice(2, 8);

    global.addEventListener('storage', e => {
      if (mode !== 'local') return;
      if (e.key === storageKey(roomId) && e.newValue) {
        try { onState(JSON.parse(e.newValue)); } catch { /* ignore */ }
      }
    });

    function connect(nextRoomId) {
      roomId = String(nextRoomId || roomId || 'SAL-1001').trim().toUpperCase();
      if (typeof global.io === 'function') {
        if (socket) socket.disconnect();
        if (channel) { channel.close(); channel = null; }
        mode = 'connecting';
        onStatus('connecting', 'Conectando al servidor…');
        socket = global.io({ reconnectionAttempts: 3, timeout: 4000 });

        socket.on('connect', () => {
          mode = 'socket';
          onStatus('socket', 'Conectado en tiempo real (Socket.io)');
          socket.emit('join-room', { roomId, role });
        });

        socket.on('room-state', state => {
          saveLocal(roomId, state);
          onState(state);
        });

        socket.on('picker-event', ev => {
          if (ev && ev.__rtc) onSignal({ from: ev.from, signal: ev.signal });
          else onEvent(ev);
        });
        socket.on('webrtc-signal', data => onSignal(data));
        socket.on('peer-joined', info => onPeer('joined', info && info.role));
        socket.on('peer-left', info => onPeer('left', info && info.role));

        socket.on('connect_error', () => {
          if (socket) { socket.disconnect(); socket = null; }
          initLocal(roomId);
        });

        socket.on('disconnect', () => {
          if (mode === 'socket') onStatus('offline', 'Conexión perdida, reintentando…');
        });
      } else {
        initLocal(roomId);
      }
      return roomId;
    }

    function sendState(state) {
      const payload = {
        items: state.items || {},
        note: state.note || null,
        updatedAt: Date.now()
      };
      saveLocal(roomId, payload);
      if (mode === 'socket' && socket && socket.connected) {
        socket.emit('update-state', { roomId, state: payload });
      } else if (channel) {
        channel.postMessage({ type: 'state', state: payload, sender: role, tabId });
      }
    }

    function sendEvent(event) {
      if (mode === 'socket' && socket && socket.connected) {
        socket.emit('picker-event', { roomId, event });
      } else if (channel) {
        channel.postMessage({ type: 'event', event, sender: role, tabId });
      }
    }

    function sendSignal(signal) {
      const cleanSignal = JSON.parse(JSON.stringify(signal));
      if (mode === 'socket' && socket && socket.connected) {
        socket.emit('picker-event', { roomId, event: { __rtc: true, from: role, signal: cleanSignal } });
      } else if (channel) {
        channel.postMessage({ type: 'signal', role, signal: cleanSignal, sender: role, tabId });
      }
    }

    return {
      connect,
      sendState,
      sendEvent,
      sendSignal,
      getRoom: () => roomId,
      getMode: () => mode
    };
  }

  global.SuperSync = { createSync };
})(window);
