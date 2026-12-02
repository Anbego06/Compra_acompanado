/* SuperAmigo · Vista Adulto Mayor Asistido en vivo */
'use strict';

(function () {
  const { PRODUCTS, money, norm, byId } = window.SuperCatalog;
  const $ = (s, r = document) => r.querySelector(s);

  const params = new URLSearchParams(location.search);
  const initialRoom = (params.get('sala') || 'SAL-1001').toUpperCase();
  $('#a-room-input').value = initialRoom;

  let state = { items: {}, note: null, updatedAt: Date.now() };
  let callCtrl = null;

  let toastTimer;
  function toast(msg) {
    const el = $('#a-toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3400);
  }

  /* ============ ACCESIBILIDAD ============ */
  let scale = 1;
  try { scale = JSON.parse(localStorage.getItem('sa_scale') || '1'); } catch { scale = 1; }
  const applyScale = () => {
    document.documentElement.style.setProperty('--fs', scale);
    try { localStorage.setItem('sa_scale', JSON.stringify(scale)); } catch { /* ignore */ }
  };
  applyScale();
  $('#a-font-up').onclick = () => { scale = Math.min(1.5, +(scale + 0.1).toFixed(2)); applyScale(); toast(`Letra al ${Math.round(scale * 100)}%`); };
  $('#a-font-down').onclick = () => { scale = Math.max(0.9, +(scale - 0.1).toFixed(2)); applyScale(); toast(`Letra al ${Math.round(scale * 100)}%`); };
  const setHc = on => {
    document.body.classList.toggle('hc', on);
    $('#a-contrast').setAttribute('aria-pressed', on);
    try { localStorage.setItem('sa_hc', JSON.stringify(on)); } catch { /* ignore */ }
  };
  try { setHc(JSON.parse(localStorage.getItem('sa_hc') || 'false')); } catch { /* ignore */ }
  $('#a-contrast').onclick = () => setHc(!document.body.classList.contains('hc'));

  /* ============ TIEMPO REAL ============ */
  const sync = window.SuperSync.createSync({
    role: 'cliente',
    roomId: initialRoom,
    onStatus: (mode, label) => {
      const b = $('#a-sync-badge');
      b.textContent = (mode === 'socket' ? '🟢 ' : mode === 'local' ? '🟡 ' : '⚪ ') + label;
      b.className = 'pill ' + (mode === 'socket' ? 'ok' : mode === 'local' ? 'local' : '');
      if (mode === 'socket' || mode === 'local') {
        callCtrl && callCtrl.notifyPeerReady();
      }
    },
    onPeer: (kind, who) => {
      if (who === 'picker') {
        const pb = $('#peer-badge');
        pb.textContent = kind === 'joined' ? '🟢 Asistente conectado' : '⏳ Asistente desconectado';
        pb.className = 'pill ' + (kind === 'joined' ? 'ok' : '');
        toast(kind === 'joined' ? '✅ Su asistente se conectó a la sala' : '⚠ Su asistente salió de la sala');
        if (kind === 'joined') callCtrl && callCtrl.notifyPeerReady();
      }
    },
    onState: next => {
      state = next && next.items ? next : { items: {}, note: null, updatedAt: Date.now() };
      renderCart();
      renderNote();
    },
    onEvent: ev => {
      if (!ev) return;
      if (ev.type === 'scanned') {
        const p = byId(ev.productId);
        if (p) toast(`📦 Su asistente escaneó: ${p.name}`);
      }
      if (ev.type === 'replacement-proposed') {
        const p = byId(ev.productId), r = byId(ev.replacementId);
        if (p && r) toast(`🔄 Su asistente propone cambiar ${p.name} por ${r.name}`);
      }
      if (ev.type === 'note' && ev.text) {
        toast(`💬 Asistente: ${ev.text}`);
      }
    },
    onSignal: data => {
      callCtrl && callCtrl.handleSignal(data);
    }
  });

  function pushState() {
    state.updatedAt = Date.now();
    sync.sendState(state);
    renderCart();
  }

  function updatePickerLink(code) {
    $('#to-picker').href = `picker.html?sala=${encodeURIComponent(code)}`;
  }

  $('#a-room-form').addEventListener('submit', e => {
    e.preventDefault();
    const code = $('#a-room-input').value.trim().toUpperCase() || 'SAL-1001';
    $('#a-room-input').value = code;
    sync.connect(code);
    updatePickerLink(code);
    toast(`Conectado a la sala ${code}`);
  });

  /* ============ MENSAJE DEL ASISTENTE ============ */
  function renderNote() {
    if (state.note && state.note.text) {
      $('#live-note-text').textContent = state.note.text;
      $('#live-note').hidden = false;
    } else {
      $('#live-note').hidden = true;
    }
  }
  $('#speak-note').onclick = () => {
    if (!('speechSynthesis' in window)) { toast('Su navegador no puede leer en voz alta.'); return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance('Mensaje de su asistente: ' + $('#live-note-text').textContent);
    u.lang = 'es-ES'; u.rate = 0.85; speechSynthesis.speak(u);
  };

  /* ============ CARRITO SINCRONIZADO ============ */
  const STATUS_TEXT = {
    pending: '⏳ En lista',
    searching: '🔍 Su asistente lo está buscando',
    collected: '✅ Ya está en el canasto',
    replace: '🔄 Sin stock — revise propuesta'
  };

  function renderCart() {
    const entries = Object.entries(state.items || {}).filter(([, v]) => v && v.qty > 0);
    const total = entries.reduce((acc, [id, v]) => acc + (byId(id)?.price || 0) * v.qty, 0);
    $('#a-total').textContent = money(total);
    $('#a-cart-actions').hidden = !entries.length;

    if (!entries.length) {
      $('#a-cart-list').innerHTML = '<p class="muted">Aún no hay productos. Pídale a su asistente por videollamada o agréguelos abajo.</p>';
      return;
    }

    $('#a-cart-list').innerHTML = entries.map(([id, item]) => {
      const p = byId(id);
      if (!p) return '';
      const st = item.status || 'pending';
      const rep = item.replacement ? byId(item.replacement) : null;
      return `<article class="a-item ${st}" data-id="${id}">
        <div class="ai-row">
          <div class="ai-left">
            <span class="ai-ico" aria-hidden="true">${p.e}</span>
            <div>
              <strong>${p.name}</strong>
              <div class="muted" style="margin:0">${p.unit} · ${money(p.price)} c/u</div>
              <span class="ai-status">${STATUS_TEXT[st] || st}</span>
            </div>
          </div>
          <strong style="font-size:1.3rem">${money(p.price * item.qty)}</strong>
        </div>

        ${rep ? `<div class="rep-box">
          <strong>🔄 No quedaba ${p.name}. Su asistente sugiere:</strong><br>
          ${rep.e} <b>${rep.name}</b> (${rep.unit} · ${money(rep.price)})
          <div class="row">
            <button class="btn primary" data-rep-ok="${id}">✔ Sí, cambiar</button>
            <button class="btn danger" data-rep-no="${id}">✖ No, quitar</button>
          </div>
        </div>` : ''}

        <div class="ai-ctrls">
          <div class="qty" role="group" aria-label="Cantidad de ${p.name}">
            <button data-q="-1" ${item.qty <= 1 ? 'disabled' : ''} aria-label="Disminuir">−</button>
            <output>${item.qty}</output>
            <button data-q="1" ${item.qty >= 20 ? 'disabled' : ''} aria-label="Aumentar">＋</button>
          </div>
          <button class="btn ghost" data-rm="${id}">🗑 Quitar</button>
        </div>
      </article>`;
    }).join('');
  }

  $('#a-cart-list').addEventListener('click', e => {
    const itemEl = e.target.closest('.a-item');
    if (!itemEl) return;
    const id = itemEl.dataset.id;
    const item = state.items[id];
    if (!item) return;

    const qBtn = e.target.closest('[data-q]');
    if (qBtn) {
      item.qty = Math.max(1, Math.min(20, item.qty + Number(qBtn.dataset.q)));
      pushState();
      return;
    }

    if (e.target.closest('[data-rm]')) {
      delete state.items[id];
      pushState();
      return;
    }

    if (e.target.closest('[data-rep-ok]')) {
      const repId = String(item.replacement);
      const qty = item.qty;
      delete state.items[id];
      const existing = state.items[repId]?.qty || 0;
      state.items[repId] = { qty: Math.min(20, existing + qty), status: 'collected', replacement: null };
      pushState();
      sync.sendEvent({ type: 'replacement-reply', productId: Number(id), accepted: true });
      toast('✔ Cambio aceptado');
      return;
    }

    if (e.target.closest('[data-rep-no]')) {
      delete state.items[id];
      pushState();
      sync.sendEvent({ type: 'replacement-reply', productId: Number(id), accepted: false });
      toast('Producto quitado del carrito');
    }
  });

  $('#a-confirm-order').onclick = () => {
    const entries = Object.entries(state.items || {}).filter(([, v]) => v && v.qty > 0);
    const total = entries.reduce((acc, [id, v]) => acc + (byId(id)?.price || 0) * v.qty, 0);
    const num = 'SA-' + Math.floor(100000 + Math.random() * 900000);
    toast(`🎉 Pedido simulado ${num} confirmado (${money(total)})`);
    state.note = { text: `Pedido ${num} confirmado por ${money(total)}.`, at: Date.now() };
    state.items = {};
    pushState();
    renderNote();
  };

  /* ============ CATÁLOGO ============ */
  function renderCatalog() {
    const q = norm($('#a-search').value.trim());
    const list = PRODUCTS.filter(p => !q || norm(p.name + ' ' + p.unit).includes(q)).slice(0, 12);
    $('#a-catalog').innerHTML = list.map(p => `
      <article class="a-prod">
        <div class="pic" aria-hidden="true">${p.e}</div>
        <strong>${p.name}</strong>
        <small class="muted" style="margin:0">${p.unit}</small>
        <strong style="color:var(--green);font-size:1.25rem">${money(p.price)}</strong>
        <button class="btn primary" data-add="${p.id}">🛒 Pedir</button>
      </article>`).join('');
  }
  $('#a-search').addEventListener('input', renderCatalog);
  $('#a-catalog').addEventListener('click', e => {
    const b = e.target.closest('[data-add]');
    if (!b) return;
    const id = String(b.dataset.add), p = byId(id);
    const cur = state.items[id] || { qty: 0, status: 'pending', replacement: null };
    state.items[id] = { qty: Math.min(20, (cur.qty || 0) + 1), status: cur.status || 'pending', replacement: cur.replacement || null };
    pushState();
    toast(`✔ Agregó ${p.name} a su carrito`);
  });

  /* ============ VIDEOLLAMADA (SOLO VE AL PICKER, SIN CÁMARA PROPIA) ============ */
  if (!window.SuperCall.isHttpsReady()) $('#a-https-warn').hidden = false;

  callCtrl = window.SuperCall.createCallController($('#a-call-box'), {
    role: 'cliente',
    sendSignal: sig => sync.sendSignal(sig),
    placeholderHtml: '<div class="a-call-empty"><p>Llamada finalizada. Toque <b>📞 Ver a mi asistente</b> si necesita verlo otra vez.</p></div>',
    onState: (active, callMode) => {
      const isWebrtc = active && callMode === 'webrtc';
      $('#a-call-start').hidden = active;
      $('#a-call-stop').hidden = !active;
      $('#a-call-mute').hidden = !isWebrtc;
      $('#a-call-mute').textContent = '🎤 Silenciar mi voz';
    },
    onInfo: msg => toast(msg),
    onError: msg => toast(msg)
  });

  $('#a-provider').onchange = () => {
    $('#a-daily-url').hidden = $('#a-provider').value !== 'daily';
  };
  $('#a-call-start').onclick = () => {
    callCtrl.start({
      provider: $('#a-provider').value,
      dailyUrl: $('#a-daily-url').value,
      roomId: sync.getRoom(),
      displayName: 'Cliente SuperAmigo'
    });
  };
  $('#a-call-mute').onclick = () => {
    const isMuted = callCtrl.toggleMute();
    $('#a-call-mute').textContent = isMuted ? '🔇 Activar mi voz' : '🎤 Silenciar mi voz';
  };
  $('#a-call-stop').onclick = () => callCtrl.stop();

  renderCatalog();
  updatePickerLink(initialRoom);
  sync.connect(initialRoom);
})();
