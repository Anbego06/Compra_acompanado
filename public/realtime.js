/* SuperAmigo / CompraPaso · Sincronización en tiempo real (Socket.io local/Render + fallback BroadcastChannel) */
(function (global) {
  'use strict';

  function resolveBackendUrl() {
    try {
      const params = new URLSearchParams(location.search);
      const fromQuery = params.get('backend');
      if (fromQuery) {
        const clean = fromQuery.trim().replace(/\/+$/, '');
        sessionStorage.setItem('sa_backend_url', clean);
        return clean;
      }
      const fromSession = sessionStorage.getItem('sa_backend_url');
      if (fromSession) return fromSession.trim().replace(/\/+$/, '');
    } catch { /* ignore */ }
    const cfg = global.COMPRAPASO_CONFIG && global.COMPRAPASO_CONFIG.BACKEND_URL;
    return cfg ? String(cfg).trim().replace(/\/+$/, '') : '';
  }

  function loadScript(src) {
    return new Promise(resolve => {
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = () => resolve(typeof global.io === 'function');
      s.onerror = () => resolve(false);
      document.head.appendChild(s);
    });
  }

  async function ensureSocketIo(backendUrl) {
    if (typeof global.io === 'function') return true;
    if (backendUrl) {
      if (await loadScript('https://cdn.socket.io/4.8.1/socket.io.min.js')) return true;
      return loadScript(`${backendUrl}/socket.io/socket.io.js`);
    }
    return loadScript('/socket.io/socket.io.js');
  }

  function createSync(opts) {
    const role = opts.role === 'picker' ? 'picker' : 'cliente';
    const onState = opts.onState || (() => {});
    const onEvent = opts.onEvent || (() => {});
    const onStatus = opts.onStatus || (() => {});
    const onPeer = opts.onPeer || (() => {});
    const onSignal = opts.onSignal || (() => {});

    const backendUrl = resolveBackendUrl();
    let roomId = String(opts.roomId || 'SAL-1001').trim().toUpperCase();
    let socket = null;
    let channel = null;
    let mode = 'offline';
    const storageKey = id => 'sa_room_' + id;
    const tabId = Math.random().toString(36).slice(2, 8);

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

    function initLocal(id, reason) {
      if (channel) { channel.close(); channel = null; }
      mode = 'local';
      onStatus('local', reason || 'Modo local (mismo navegador)');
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

    global.addEventListener('storage', e => {
      if (mode !== 'local') return;
      if (e.key === storageKey(roomId) && e.newValue) {
        try { onState(JSON.parse(e.newValue)); } catch { /* ignore */ }
      }
    });

    async function connect(nextRoomId) {
      roomId = String(nextRoomId || roomId || 'SAL-1001').trim().toUpperCase();
      mode = 'connecting';
      onStatus('connecting', backendUrl
        ? 'Conectando a Render (si dormía puede tardar ~30s)…'
        : 'Conectando al servidor…');

      const hasIo = await ensureSocketIo(backendUrl);
      if (!hasIo) {
        const isLocalHost = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
        initLocal(roomId, !backendUrl && !isLocalHost
          ? 'Modo local (configura VITE_BACKEND_URL en Vercel)'
          : 'Modo local (mismo navegador)');
        return roomId;
      }

      if (socket) socket.disconnect();
      if (channel) { channel.close(); channel = null; }

      socket = backendUrl
        ? global.io(backendUrl, {
            transports: ['websocket', 'polling'],
            reconnectionAttempts: 12,
            reconnectionDelay: 2000,
            timeout: 25000
          })
        : global.io({ reconnectionAttempts: 5, timeout: 6000 });

      let retries = 0;
      socket.on('connect', () => {
        retries = 0;
        mode = 'socket';
        onStatus('socket', backendUrl ? 'Conectado en tiempo real (Vercel + Render)' : 'Conectado en tiempo real (Socket.io)');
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
        retries++;
        if (!backendUrl || retries >= 12) {
          if (socket) { socket.disconnect(); socket = null; }
          initLocal(roomId);
        } else {
          onStatus('connecting', `Despertando servidor Render (intento ${retries}/12)…`);
        }
      });

      socket.on('disconnect', () => {
        if (mode === 'socket') onStatus('offline', 'Conexión perdida, reconectando…');
      });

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
      getMode: () => mode,
      getBackendUrl: () => backendUrl
    };
  }

  global.SuperSync = { createSync };
})(window);
