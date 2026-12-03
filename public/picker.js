/* SuperAmigo · Lógica de la Vista Picker (Escáner + Videollamada + Tiempo Real) */
'use strict';

(function () {
  const { CATS, PRODUCTS, money, norm, byId, byEan } = window.SuperCatalog;
  const $ = (s, r = document) => r.querySelector(s);

  const params = new URLSearchParams(location.search);
  const initialRoom = (params.get('sala') || 'SAL-1001').toUpperCase();
  $('#room-input').value = initialRoom;

  let state = { items: {}, note: null, updatedAt: Date.now() };
  let camStream = null;
  let scanLoopId = null;
  let lastScanned = { code: '', at: 0 };
  let replacingId = null;
  let callCtrl = null;

  let toastTimer;
  function toast(msg) {
    const el = $('#p-toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3000);
  }

  function beep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 880;
      gain.gain.value = 0.08;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.11);
    } catch { /* ignore */ }
  }

  const sync = window.SuperSync.createSync({
    role: 'picker',
    roomId: initialRoom,
    onStatus: (mode, label) => {
      const badge = $('#sync-badge');
      badge.textContent = (mode === 'socket' ? '🟢 ' : mode === 'local' ? '🟡 ' : '⚪ ') + label;
      badge.className = 'status-pill ' + (mode === 'socket' ? 'ok' : mode === 'local' ? 'local' : '');
      if (mode === 'socket' || mode === 'local') {
        callCtrl && callCtrl.notifyPeerReady();
      }
    },
    onState: next => {
      state = next && next.items ? next : { items: {}, note: null, updatedAt: Date.now() };
      renderOrder();
    },
    onPeer: (kind, who) => {
      if (who === 'cliente') {
        toast(kind === 'joined' ? '👵 Adulto mayor conectado en la sala' : '👵 Adulto mayor salió de la sala');
        if (kind === 'joined') callCtrl && callCtrl.notifyPeerReady();
      }
    },
    onEvent: ev => {
      if (ev && ev.type === 'replacement-reply') {
        const p = byId(ev.productId);
        toast(ev.accepted
          ? `✅ El adulto mayor aceptó el reemplazo para ${p ? p.name : 'el producto'}`
          : `✖ El adulto mayor rechazó el reemplazo para ${p ? p.name : 'el producto'}`);
      }
      if (ev && ev.type === 'mirror-reply') {
        const p = byId(ev.productId);
        toast(ev.accepted
          ? `✅ El adulto mayor agregó ${ev.quantity || 1} × ${p ? p.name : 'el producto'} a su carro`
          : `✖ El adulto mayor decidió no llevar ${p ? p.name : 'el producto'}`);
      }
    },
    onSignal: data => {
      callCtrl && callCtrl.handleSignal(data);
    }
  });

  function updateLinks(roomId) {
    const clientLink = $('#open-client');
    if (clientLink) {
      clientLink.href = `/?modo=videollamada&sala=${encodeURIComponent(roomId)}`;
    }
  }

  function pushState() {
    state.updatedAt = Date.now();
    sync.sendState(state);
    renderOrder();
  }

  function scanProduct(product, qty = 1, source = 'escáner') {
    if (!product) return;
    // Solo mostramos el producto en la pantalla del adulto mayor ("Interfaz Espejo")
    // sin sumarlo todavía al carro; así nunca se acumulan toques repetidos antes de que el cliente acepte.
    beep();
    sync.sendEvent({ type: 'scanned', productId: product.id, qty: 1, source });
    toast(`📲 Mostrando al adulto mayor (${source}): ${product.name}`);
  }

  /* ============ SALA ============ */
  $('#room-connect').onclick = () => {
    const code = $('#room-input').value.trim().toUpperCase() || 'SAL-1001';
    $('#room-input').value = code;
    sync.connect(code);
    updateLinks(code);
    toast(`Conectado a la sala ${code}`);
  };

  $('#copy-client-link').onclick = async () => {
    const code = sync.getRoom();
    const url = new URL(`/?modo=videollamada&sala=${encodeURIComponent(code)}`, location.href).href;
    try {
      await navigator.clipboard.writeText(url);
      toast('🔗 Enlace copiado para enviar al adulto mayor');
    } catch {
      prompt('Copie este enlace para el adulto mayor:', url);
    }
  };

  /* ============ ESCÁNER CÁMARA + MANUAL ============ */
  if (!window.SuperCall.isHttpsReady()) $('#https-warn').hidden = false;

  const hasDetector = 'BarcodeDetector' in window;
  $('#scan-support-msg').textContent = hasDetector
    ? 'Escáner de códigos de barras listo (Chrome / Edge / Android).'
    : 'Este navegador no soporta BarcodeDetector nativo; use el campo de código manual o el catálogo.';

  async function stopCamera() {
    if (scanLoopId) { cancelAnimationFrame(scanLoopId); scanLoopId = null; }
    if (camStream) { camStream.getTracks().forEach(t => t.stop()); camStream = null; }
    $('#scan-video').srcObject = null;
    $('#cam-wrap').hidden = true;
    $('#btn-cam-scan').hidden = false;
    $('#btn-cam-stop').hidden = true;
  }

  function startBarcodeLoop(videoEl, isActiveFn) {
    if (!hasDetector) return;
    const detector = new window.BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'qr_code'] });
    const loop = async () => {
      if (!isActiveFn()) return;
      try {
        const codes = await detector.detect(videoEl);
        if (codes.length) {
          const raw = codes[0].rawValue;
          const now = Date.now();
          if (raw !== lastScanned.code || now - lastScanned.at > 2500) {
            lastScanned = { code: raw, at: now };
            const prod = byEan(raw);
            if (prod) scanProduct(prod, 1, 'cámara');
            else toast(`Código leído (${raw}) no está en el catálogo demo.`);
          }
        }
      } catch { /* frame skip */ }
      scanLoopId = requestAnimationFrame(loop);
    };
    loop();
  }

  $('#btn-cam-scan').onclick = async () => {
    // Si la cámara del Picker ya está transmitiendo en WebRTC, reutilizarla para escanear sin abrirla dos veces
    if (callCtrl && callCtrl.isActive() && callCtrl.getMode() === 'webrtc' && callCtrl.getVideoElement()) {
      if (!hasDetector) {
        toast('Cámara transmitiendo. Este navegador no soporta BarcodeDetector; use código manual.');
        return;
      }
      if (scanLoopId) { cancelAnimationFrame(scanLoopId); scanLoopId = null; }
      $('#btn-cam-scan').hidden = true;
      $('#btn-cam-stop').hidden = false;
      toast('📷 Escaneando códigos desde su cámara activa');
      startBarcodeLoop(callCtrl.getVideoElement(), () => callCtrl.isActive() && !$('#btn-cam-stop').hidden);
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      toast('La cámara requiere HTTPS o localhost.');
      return;
    }
    try {
      camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } } });
      const video = $('#scan-video');
      video.srcObject = camStream;
      await video.play();
      $('#cam-wrap').hidden = false;
      $('#btn-cam-scan').hidden = true;
      $('#btn-cam-stop').hidden = false;

      if (!hasDetector) {
        toast('Cámara activa (ingrese el código manualmente en este navegador).');
        return;
      }
      startBarcodeLoop(video, () => Boolean(camStream));
    } catch {
      toast('No se pudo abrir la cámara. Verifique permisos y HTTPS.');
    }
  };
  $('#btn-cam-stop').onclick = stopCamera;

  $('#ean-form').addEventListener('submit', e => {
    e.preventDefault();
    const val = $('#ean-input').value.trim();
    const prod = byEan(val);
    if (!prod) {
      toast('Código no encontrado. Pruebe con 7801000000001 al 0030.');
      return;
    }
    scanProduct(prod, 1, 'código');
    $('#ean-input').value = '';
  });

  document.addEventListener('click', e => {
    const chip = e.target.closest('[data-ean]');
    if (!chip) return;
    const prod = byEan(chip.dataset.ean);
    if (prod) scanProduct(prod, 1, 'escáner rápido');
  });

  /* ============ CATÁLOGO SELECTOR ============ */
  function renderCatalog() {
    const q = norm($('#cat-search').value.trim());
    const cat = $('#cat-filter').value;
    const list = PRODUCTS.filter(p =>
      (cat === 'todo' || p.cat === cat) &&
      (!q || norm(p.name + ' ' + p.ean).includes(q))
    );
    $('#picker-catalog').innerHTML = list.map(p => `
      <div class="cat-item">
        <div class="cat-left">
          <span class="cat-ico" aria-hidden="true">${p.e}</span>
          <div class="cat-meta">
            <strong>${p.name} · ${money(p.price)}</strong>
            <small>${p.unit} · EAN ${p.ean}</small>
          </div>
        </div>
        <button class="p-btn primary" data-pick="${p.id}">📲 Mostrar al cliente</button>
      </div>`).join('') || '<p class="muted">Sin productos que coincidan.</p>';
  }

  $('#cat-filter').innerHTML = '<option value="todo">Todas las secciones</option>' +
    CATS.map(c => `<option value="${c.id}">${c.e} ${c.name}</option>`).join('');
  $('#cat-search').addEventListener('input', renderCatalog);
  $('#cat-filter').addEventListener('change', renderCatalog);
  $('#picker-catalog').addEventListener('click', e => {
    const b = e.target.closest('[data-pick]');
    if (b) scanProduct(byId(b.dataset.pick), 1, 'catálogo');
  });

  /* ============ PEDIDO SINCRONIZADO ============ */
  const STATUS_LABEL = {
    pending: '⏳ Pendiente',
    searching: '🔍 Buscando',
    collected: '✅ En canasto',
    replace: '🔄 Reemplazo propuesto'
  };

  function renderOrder() {
    const entries = Object.entries(state.items || {}).filter(([, v]) => v && v.qty > 0);
    const total = entries.reduce((acc, [id, v]) => acc + (byId(id)?.price || 0) * v.qty, 0);
    $('#order-total').textContent = money(total);

    if (!entries.length) {
      $('#order-list').innerHTML = '<p class="muted">El carrito está vacío. Escanee o agregue productos para que aparezcan aquí y en la pantalla del adulto mayor.</p>';
      return;
    }

    $('#order-list').innerHTML = entries.map(([id, item]) => {
      const p = byId(id);
      if (!p) return '';
      const st = item.status || 'pending';
      const rep = item.replacement ? byId(item.replacement) : null;
      return `<div class="order-item ${st}" data-id="${id}">
        <div class="oi-top">
          <div class="oi-title">
            <span style="font-size:1.7rem">${p.e}</span>
            <div>
              <strong>${item.qty} × ${p.name}</strong>
              <div class="muted">${STATUS_LABEL[st] || st} · ${money(p.price * item.qty)}</div>
              ${rep ? `<div class="muted" style="color:#155eef">Propuesta enviada: <b>${rep.e} ${rep.name}</b> (${money(rep.price)})</div>` : ''}
            </div>
          </div>
          <div>
            <button class="mini-btn" data-qty="-1">−</button>
            <button class="mini-btn" data-qty="1">＋</button>
          </div>
        </div>
        <div class="oi-actions">
          <button class="mini-btn ${st === 'searching' ? 'active' : ''}" data-st="searching">🔍 Buscando</button>
          <button class="mini-btn ${st === 'collected' ? 'active' : ''}" data-st="collected">✅ En canasto</button>
          <button class="mini-btn warn" data-rep="${id}">🔄 Sin stock / Reemplazo</button>
          <button class="mini-btn del" data-del="${id}">🗑 Quitar</button>
        </div>
      </div>`;
    }).join('');
  }

  $('#order-list').addEventListener('click', e => {
    const itemEl = e.target.closest('.order-item');
    if (!itemEl) return;
    const id = itemEl.dataset.id;
    const item = state.items[id];
    if (!item) return;

    const qBtn = e.target.closest('[data-qty]');
    if (qBtn) {
      const next = item.qty + Number(qBtn.dataset.qty);
      if (next <= 0) delete state.items[id];
      else item.qty = Math.min(20, next);
      pushState();
      return;
    }

    const stBtn = e.target.closest('[data-st]');
    if (stBtn) {
      item.status = stBtn.dataset.st;
      item.replacement = null;
      pushState();
      return;
    }

    const repBtn = e.target.closest('[data-rep]');
    if (repBtn) {
      replacingId = id;
      const p = byId(id);
      $('#rep-desc').textContent = `No hay stock de “${p.name}”. Elija un producto para proponer al adulto mayor:`;
      $('#rep-select').innerHTML = PRODUCTS
        .filter(x => x.id !== p.id)
        .map(x => `<option value="${x.id}">${x.e} ${x.name} — ${money(x.price)}</option>`)
        .join('');
      $('#rep-modal').hidden = false;
      return;
    }

    if (e.target.closest('[data-del]')) {
      delete state.items[id];
      pushState();
    }
  });

  $('#rep-cancel').onclick = () => { $('#rep-modal').hidden = true; replacingId = null; };
  $('#rep-send').onclick = () => {
    if (!replacingId || !state.items[replacingId]) return;
    const repId = Number($('#rep-select').value);
    state.items[replacingId].status = 'replace';
    state.items[replacingId].replacement = repId;
    $('#rep-modal').hidden = true;
    pushState();
    sync.sendEvent({ type: 'replacement-proposed', productId: Number(replacingId), replacementId: repId });
    toast('🔄 Propuesta de reemplazo enviada al adulto mayor');
    replacingId = null;
  };

  /* ============ AVISOS ============ */
  function sendNote(text) {
    if (!text.trim()) return;
    state.note = { text: text.trim(), at: Date.now() };
    pushState();
    sync.sendEvent({ type: 'note', text: text.trim() });
    toast('💬 Aviso enviado al adulto mayor');
  }
  document.addEventListener('click', e => {
    const n = e.target.closest('[data-note]');
    if (n) sendNote(n.dataset.note);
  });
  $('#note-form').addEventListener('submit', e => {
    e.preventDefault();
    sendNote($('#note-input').value);
    $('#note-input').value = '';
  });

  /* ============ VIDEOLLAMADA (SOLO TRANSMITE PICKER) ============ */
  callCtrl = window.SuperCall.createCallController($('#picker-call-box'), {
    role: 'picker',
    sendSignal: sig => sync.sendSignal(sig),
    placeholderHtml: '<div class="call-placeholder"><p>Transmisión detenida.<br>Toque <b>📞 Transmitir cámara</b> cuando esté listo.</p></div>',
    onState: (active, callMode) => {
      const isWebrtc = active && callMode === 'webrtc';
      $('#call-badge').textContent = active ? '🔴 Transmitiendo cámara' : 'En espera';
      $('#btn-call-start').hidden = active;
      $('#btn-call-stop').hidden = !active;
      $('#btn-call-switch').hidden = !isWebrtc;
      $('#btn-call-mute').hidden = !isWebrtc;
      $('#btn-call-mute').textContent = '🎤 Silenciar';
      if (!active && !camStream) {
        if (scanLoopId) { cancelAnimationFrame(scanLoopId); scanLoopId = null; }
        $('#btn-cam-scan').hidden = false;
        $('#btn-cam-stop').hidden = true;
      }
    },
    onInfo: msg => toast(msg),
    onError: msg => toast(msg)
  });

  $('#call-provider').onchange = () => {
    $('#daily-url').hidden = $('#call-provider').value !== 'daily';
  };
  $('#btn-call-start').onclick = async () => {
    if ($('#call-provider').value === 'webrtc' && camStream) await stopCamera();
    await callCtrl.start({
      provider: $('#call-provider').value,
      dailyUrl: $('#daily-url').value,
      roomId: sync.getRoom(),
      displayName: 'Asistente Picker'
    });
  };
  $('#btn-call-switch').onclick = () => callCtrl.switchCamera();
  $('#btn-call-mute').onclick = () => {
    const isMuted = callCtrl.toggleMute();
    $('#btn-call-mute').textContent = isMuted ? '🔇 Activar voz' : '🎤 Silenciar';
  };
  $('#btn-call-stop').onclick = () => callCtrl.stop();

  /* ============ SESIÓN VERIFICADA DE PICKER (NEON) ============ */
  async function checkVerifiedPickerSession() {
    const badge = $('#picker-auth-badge');
    const logoutBtn = $('#picker-logout');
    let token = '';
    try {
      token = sessionStorage.getItem('comprapaso_auth_token') || '';
    } catch {
      token = '';
    }

    if (logoutBtn) {
      logoutBtn.onclick = () => {
        try {
          sessionStorage.removeItem('comprapaso_auth_token');
          localStorage.removeItem('comprapaso_auth_token');
        } catch { /* ignore */ }
        window.location.href = '/';
      };
    }

    if (!token) return;

    try {
      const apiBase = sync.getBackendUrl();
      const res = await fetch(`${apiBase}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.ok && data.user && data.user.role === 'picker') {
        if (badge) {
          badge.textContent = `✅ Asistente: ${data.user.fullName}`;
          badge.hidden = false;
        }
        if (logoutBtn) logoutBtn.hidden = false;
        if (!params.get('sala') && data.user.defaultRoom) {
          const roomCode = String(data.user.defaultRoom).toUpperCase();
          $('#room-input').value = roomCode;
          sync.connect(roomCode);
          updateLinks(roomCode);
        }
      }
    } catch {
      /* Si no corre server.js, la vista Picker sigue funcionando normalmente con BroadcastChannel */
    }
  }

  /* Inicio */
  renderCatalog();
  updateLinks(initialRoom);
  sync.connect(initialRoom);
  checkVerifiedPickerSession();
})();
