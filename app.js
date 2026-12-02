/* SuperAmigo · Supermercado guiado para adultos mayores (prototipo) */
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const money = n => new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(n);
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const store = {
  get: (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } }
};

/* ============ DATOS ============ */
const CATS = [
  { id: 'frutas', name: 'Frutas y Verduras', e: '🥬' },
  { id: 'lacteos', name: 'Lácteos y Huevos', e: '🥛' },
  { id: 'pan', name: 'Panadería', e: '🍞' },
  { id: 'carnes', name: 'Carnes y Pescados', e: '🍗' },
  { id: 'despensa', name: 'Despensa', e: '🍚' },
  { id: 'bebidas', name: 'Bebidas', e: '🧃' },
  { id: 'aseo', name: 'Aseo del Hogar', e: '🧼' },
  { id: 'cuidado', name: 'Cuidado Personal', e: '🪥' }
];
const PRODUCTS = [
  { id: 1, cat: 'frutas', name: 'Manzanas rojas', unit: 'Bolsa de 1 kg', price: 1990, e: '🍎' },
  { id: 2, cat: 'frutas', name: 'Plátanos', unit: '1 kg', price: 1490, e: '🍌' },
  { id: 3, cat: 'frutas', name: 'Tomates', unit: '1 kg', price: 1890, e: '🍅' },
  { id: 4, cat: 'frutas', name: 'Zanahorias', unit: 'Bolsa de 1 kg', price: 990, e: '🥕' },
  { id: 5, cat: 'frutas', name: 'Paltas Hass', unit: '1 kg', price: 4990, e: '🥑' },
  { id: 6, cat: 'lacteos', name: 'Leche entera', unit: 'Caja de 1 litro', price: 1190, e: '🥛' },
  { id: 7, cat: 'lacteos', name: 'Huevos de campo', unit: 'Bandeja de 12', price: 3490, e: '🥚' },
  { id: 8, cat: 'lacteos', name: 'Queso gauda laminado', unit: '250 gramos', price: 2790, e: '🧀' },
  { id: 9, cat: 'lacteos', name: 'Yogurt natural', unit: 'Pote de 1 kg', price: 1890, e: '🍶' },
  { id: 10, cat: 'pan', name: 'Pan marraqueta', unit: '1 kg', price: 2190, e: '🥖' },
  { id: 11, cat: 'pan', name: 'Pan de molde integral', unit: 'Paquete', price: 2490, e: '🍞' },
  { id: 12, cat: 'pan', name: 'Galletas de agua', unit: 'Paquete de 3', price: 1290, e: '🍪' },
  { id: 13, cat: 'carnes', name: 'Pechuga de pollo', unit: 'Bandeja 1 kg', price: 5490, e: '🍗' },
  { id: 14, cat: 'carnes', name: 'Carne molida', unit: 'Bandeja 500 g', price: 3990, e: '🥩' },
  { id: 15, cat: 'carnes', name: 'Filete de merluza', unit: 'Bandeja 500 g', price: 4290, e: '🐟' },
  { id: 16, cat: 'despensa', name: 'Arroz grado 1', unit: 'Bolsa de 1 kg', price: 1490, e: '🍚' },
  { id: 17, cat: 'despensa', name: 'Fideos espagueti', unit: 'Paquete 400 g', price: 990, e: '🍝' },
  { id: 18, cat: 'despensa', name: 'Aceite de maravilla', unit: 'Botella 1 litro', price: 2990, e: '🫒' },
  { id: 19, cat: 'despensa', name: 'Azúcar', unit: 'Bolsa de 1 kg', price: 1190, e: '🍬' },
  { id: 20, cat: 'despensa', name: 'Lentejas', unit: 'Bolsa de 1 kg', price: 2190, e: '🫘' },
  { id: 21, cat: 'despensa', name: 'Té en bolsitas', unit: 'Caja de 100', price: 2490, e: '🍵' },
  { id: 22, cat: 'bebidas', name: 'Agua mineral sin gas', unit: 'Botella 2 litros', price: 990, e: '💧' },
  { id: 23, cat: 'bebidas', name: 'Jugo de naranja', unit: 'Caja de 1 litro', price: 1790, e: '🧃' },
  { id: 24, cat: 'bebidas', name: 'Café instantáneo', unit: 'Frasco 170 g', price: 4990, e: '☕' },
  { id: 25, cat: 'aseo', name: 'Detergente líquido', unit: 'Botella 1 litro', price: 3990, e: '🧴' },
  { id: 26, cat: 'aseo', name: 'Papel higiénico', unit: 'Paquete de 12', price: 5490, e: '🧻' },
  { id: 27, cat: 'aseo', name: 'Lavalozas', unit: 'Botella 750 ml', price: 1890, e: '🧽' },
  { id: 28, cat: 'cuidado', name: 'Jabón de tocador', unit: 'Pack de 3', price: 1990, e: '🧼' },
  { id: 29, cat: 'cuidado', name: 'Pasta de dientes', unit: 'Tubo 90 g', price: 1790, e: '🪥' },
  { id: 30, cat: 'cuidado', name: 'Shampoo suave', unit: 'Botella 400 ml', price: 3290, e: '🧴' }
];
const byId = id => PRODUCTS.find(p => p.id === Number(id));
const FREE_SHIPPING = 30000, SHIPPING = 2990, MAX_QTY = 20;

/* ============ ESTADO ============ */
let cart = store.get('sa_cart', {});            // { id: cantidad }
const draft = {};                                // cantidades elegidas en tarjetas
let filter = { cat: 'todo', q: '' };
let view = 'shop';
let co = { step: 1, delivery: 'domicilio', name: '', phone: '', address: '', comuna: '', date: 'hoy', pay: 'tarjeta',
           card: '', exp: '', cvv: '', cardName: '', errors: {} };

const saveCart = () => store.set('sa_cart', cart);
const cartCount = () => Object.values(cart).reduce((a, b) => a + b, 0);
const cartSubtotal = () => Object.entries(cart).reduce((a, [id, q]) => a + byId(id).price * q, 0);
const shippingCost = () => (co.delivery === 'retiro' || cartSubtotal() >= FREE_SHIPPING) ? 0 : SHIPPING;

/* ============ UTILIDADES UI ============ */
let toastTimer;
function toast(msg, ok = true) {
  const t = $('#toast');
  t.textContent = msg;
  t.className = 'toast show' + (ok ? ' ok' : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}

function confirmBox(title, text, yes, no) {
  return new Promise(res => {
    const m = $('#modal');
    $('#modal-title').textContent = title;
    $('#modal-text').textContent = text;
    $('#modal-yes').textContent = yes;
    $('#modal-no').textContent = no;
    m.hidden = false;
    $('#modal-no').focus();
    const done = v => { m.hidden = true; $('#modal-yes').onclick = $('#modal-no').onclick = null; document.removeEventListener('keydown', esc); res(v); };
    const esc = e => { if (e.key === 'Escape') done(false); };
    document.addEventListener('keydown', esc);
    $('#modal-yes').onclick = () => done(true);
    $('#modal-no').onclick = () => done(false);
  });
}

function updateHeader() {
  const n = cartCount(), sub = cartSubtotal();
  $('#cart-count').textContent = n;
  $('#cart-count').hidden = n === 0;
  $('#cart-summary').textContent = n === 0 ? 'Vacío' : `${n} producto${n > 1 ? 's' : ''} · ${money(sub)}`;
  $('#cart-btn').setAttribute('aria-label', n === 0 ? 'Ver mi carrito, está vacío' : `Ver mi carrito, ${n} productos, total ${money(sub)}`);
  const fc = $('#floating-cart');
  fc.hidden = !(n > 0 && view === 'shop');
  $('#fc-count').textContent = n;
  $('#fc-total').textContent = money(sub);
}

/* ============ NAVEGACIÓN ============ */
function go(v, opts = {}) {
  view = v;
  $$('.view').forEach(s => s.hidden = s.id !== 'view-' + v);
  const s = v === 'shop' ? 1 : v === 'cart' ? 2 : 3;
  $$('#strip li').forEach(li => {
    const n = Number(li.dataset.s);
    li.classList.toggle('on', n === s);
    li.classList.toggle('done', n < s);
    n === s ? li.setAttribute('aria-current', 'step') : li.removeAttribute('aria-current');
  });
  if (v === 'cart') renderCart();
  if (v === 'checkout') renderCheckout();
  updateHeader();
  if (!opts.keepScroll) window.scrollTo(0, 0);
  if (!opts.noFocus) {
    const h = { shop: null, cart: '#cart-title', checkout: '#checkout-title', done: '#done-title' }[v];
    if (h) $(h).focus({ preventScroll: true });
  }
  if (!opts.fromTour) {
    if (v === 'cart') tourGoal('open-cart', '¡Muy bien! Abrió su carrito para revisar sus productos.');
    if (v === 'shop') tourGoal('keep-shopping', '¡Excelente! Volvió a la tienda y su carrito sigue guardado.');
    if (v === 'checkout') tourGoal('go-pay', '¡Muy bien! Ya llegó a los pasos para pagar.');
  }
}

/* ============ TIENDA ============ */
function renderCats() {
  const all = [{ id: 'todo', name: 'Todos los productos', e: '🏪' }, ...CATS];
  $('#categories').innerHTML = all.map(c =>
    `<button class="cat" data-cat="${c.id}" aria-pressed="${filter.cat === c.id}"><span class="e" aria-hidden="true">${c.e}</span>${c.name}</button>`).join('');
}

function visibleProducts() {
  const q = norm(filter.q.trim());
  return PRODUCTS.filter(p => (filter.cat === 'todo' || p.cat === filter.cat) &&
    (!q || norm(p.name + ' ' + p.unit).includes(q) || norm(CATS.find(c => c.id === p.cat).name).includes(q)));
}

function renderGrid() {
  const list = visibleProducts();
  const cat = CATS.find(c => c.id === filter.cat);
  $('#list-title').textContent = filter.q ? `Resultados para “${filter.q}” (${list.length})` : cat ? cat.name : 'Todos los productos';
  $('#clear-filter').hidden = !(filter.q || filter.cat !== 'todo');
  $('#no-results').hidden = list.length > 0;
  $('#grid').innerHTML = list.map(p => {
    const q = draft[p.id] || 1;
    return `<article class="product" data-id="${p.id}">
      <div class="pic" aria-hidden="true">${p.e}</div>
      <h3>${p.name}</h3>
      <p class="unit">${p.unit}</p>
      <p class="price">${money(p.price)}</p>
      <p class="qty-label" id="ql${p.id}">¿Cuántos quiere?</p>
      <div class="qty" role="group" aria-labelledby="ql${p.id}">
        <button data-a="dec" aria-label="Disminuir cantidad de ${p.name}" ${q <= 1 ? 'disabled' : ''}>−</button>
        <output aria-live="polite">${q}</output>
        <button data-a="inc" aria-label="Aumentar cantidad de ${p.name}">＋</button>
      </div>
      <button class="btn primary add-btn" data-a="add">🛒 Agregar al carrito</button>
      <p class="incart">${cart[p.id] ? `✔ Ya tiene ${cart[p.id]} en su carrito` : ''}</p>
    </article>`;
  }).join('');
}

function setFilter(next) {
  filter = { ...filter, ...next };
  renderCats(); renderGrid();
}

$('#categories').addEventListener('click', e => {
  const b = e.target.closest('[data-cat]'); if (!b) return;
  $('#search').value = '';
  setFilter({ cat: b.dataset.cat, q: '' });
  if (tourI < 0) $('#list-title').scrollIntoView({ block: 'start' });
  tourGoal('category', `¡Excelente! Ahora ve los productos de “${b.textContent.trim()}”.`);
});
$('#search-form').addEventListener('submit', e => {
  e.preventDefault();
  clearTimeout(searchGoalT);
  setFilter({ q: $('#search').value, cat: 'todo' });
  if (tourI < 0) $('#list-title').scrollIntoView({ block: 'start' });
  checkSearchGoal(true);
});
let searchT, searchGoalT;
$('#search').addEventListener('input', e => {
  clearTimeout(searchT); clearTimeout(searchGoalT);
  searchT = setTimeout(() => setFilter({ q: e.target.value, cat: 'todo' }), 350);
  if (isTourGoal('search')) searchGoalT = setTimeout(() => checkSearchGoal(false), 1200);
});
const resetFilter = () => { $('#search').value = ''; setFilter({ cat: 'todo', q: '' }); };
$('#clear-filter').onclick = resetFilter;
$('#no-results-btn').onclick = resetFilter;

$('#grid').addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const card = b.closest('.product'), id = card.dataset.id, p = byId(id);
  let q = draft[id] || 1;
  if (b.dataset.a === 'inc') q = Math.min(MAX_QTY, q + 1);
  if (b.dataset.a === 'dec') q = Math.max(1, q - 1);
  if (b.dataset.a === 'inc' || b.dataset.a === 'dec') {
    draft[id] = q;
    $('output', card).textContent = q;
    $('[data-a=dec]', card).disabled = q <= 1;
    $('[data-a=inc]', card).disabled = q >= MAX_QTY;
    tourGoal('qty', `¡Perfecto! Eligió ${q} unidad${q > 1 ? 'es' : ''} de ${p.name}.`);
    return;
  }
  if (b.dataset.a === 'add') {
    cart[id] = Math.min(MAX_QTY, (cart[id] || 0) + q);
    saveCart(); draft[id] = 1;
    $('output', card).textContent = 1; $('[data-a=dec]', card).disabled = true;
    $('.incart', card).textContent = `✔ Ya tiene ${cart[id]} en su carrito`;
    toast(`✔ Agregado: ${q} × ${p.name}`);
    updateHeader();
    const cb = $('#cart-btn'); cb.classList.remove('bump'); void cb.offsetWidth; cb.classList.add('bump');
    tourGoal('add', `¡Listo! Agregó ${q} × ${p.name} a su carrito.`);
  }
});

/* ============ CARRITO ============ */
function renderCart() {
  const ids = Object.keys(cart);
  const box = $('#cart-content');
  if (!ids.length) {
    box.innerHTML = `<div class="empty">🛒 Su carrito está vacío.<br><small>Busque productos y toque “Agregar al carrito”.</small><br><br>
      <button class="btn primary big" data-go="shop">🔍 Ir a buscar productos</button></div>`;
    return;
  }
  const sub = cartSubtotal();
  box.innerHTML = `<div class="cart-list">${ids.map(id => {
    const p = byId(id), q = cart[id];
    return `<article class="cart-item" data-id="${id}">
      <div class="ci-pic" aria-hidden="true">${p.e}</div>
      <div class="ci-info"><h3>${p.name}</h3><p>${p.unit}</p><p>Precio: ${money(p.price)} c/u</p></div>
      <div class="ci-sub" aria-label="Subtotal">${money(p.price * q)}</div>
      <div class="ci-controls">
        <div class="qty" role="group" aria-label="Cantidad de ${p.name}">
          <button data-a="dec" ${q <= 1 ? 'disabled' : ''} aria-label="Disminuir cantidad de ${p.name}">−</button>
          <output aria-live="polite">${q}</output>
          <button data-a="inc" ${q >= MAX_QTY ? 'disabled' : ''} aria-label="Aumentar cantidad de ${p.name}">＋</button>
        </div>
        <button class="remove" data-a="remove" aria-label="Quitar ${p.name} del carrito">🗑 Quitar</button>
      </div>
    </article>`;
  }).join('')}</div>
  <div class="cart-foot">
    <div class="tot-row"><span>Productos (${cartCount()})</span><strong>${money(sub)}</strong></div>
    <p class="note">${sub >= FREE_SHIPPING ? '🚚 ¡Su despacho a domicilio es gratis!' : `🚚 Le faltan ${money(FREE_SHIPPING - sub)} para despacho gratis.`}</p>
    <div class="row-btns">
      <button class="btn ghost big" id="keep-shopping" data-go="shop">➕ Seguir comprando</button>
      <button class="btn primary big" id="go-pay" data-a="pay">Ir a pagar ▶</button>
      <button class="btn ghost" data-a="empty">🗑 Vaciar carrito</button>
    </div>
  </div>`;
}

$('#cart-content').addEventListener('click', async e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const a = b.dataset.a, item = b.closest('.cart-item'), id = item && item.dataset.id;
  const refocus = (sel) => { const el = $(sel); el && !el.disabled && el.focus({ preventScroll: true }); };
  if (a === 'inc' || a === 'dec') {
    cart[id] = Math.max(1, Math.min(MAX_QTY, cart[id] + (a === 'inc' ? 1 : -1)));
    saveCart(); renderCart(); updateHeader(); refreshSpot();
    refocus(`.cart-item[data-id="${id}"] [data-a=${a}]`);
    if ($(`.cart-item[data-id="${id}"] [data-a=${a}]`)?.disabled) refocus(`.cart-item[data-id="${id}"] [data-a=${a === 'inc' ? 'dec' : 'inc'}]`);
    tourGoal('cart-qty', `¡Genial! Ahora lleva ${cart[id]} unidad${cart[id] > 1 ? 'es' : ''} y el total se actualizó solo.`);
  }
  if (a === 'remove') {
    const p = byId(id);
    if (await confirmBox('¿Quitar este producto?', `Se quitará “${p.name}” de su carrito.`, 'Sí, quitar', 'No, dejarlo')) {
      delete cart[id];
      tourSamples.delete(String(id));
      saveCart(); renderCart(); updateHeader(); refreshSpot();
      toast(`Se quitó: ${p.name}`, false);
      tourGoal('cart-remove', `¡Muy bien! Quitó “${p.name}” de su carrito.`);
    } else if (isTourGoal('cart-remove')) {
      tourStatusMsg('Dejó el producto en el carrito. Para cumplir este paso, toque “Quitar” y elija “Sí, quitar”.', 'warn');
    }
  }
  if (a === 'empty') {
    if (await confirmBox('¿Vaciar el carrito?', 'Se quitarán todos los productos que eligió.', 'Sí, vaciar todo', 'No, volver')) {
      cart = {}; saveCart(); renderCart(); updateHeader();
    }
  }
  if (a === 'pay') { co.step = 1; go('checkout'); }
});

/* ============ PAGO ============ */
const COMUNAS = ['Santiago', 'Providencia', 'Ñuñoa', 'La Reina', 'Las Condes', 'Maipú', 'Puente Alto', 'La Florida', 'San Miguel', 'Quilicura'];
const STEP_NAMES = ['Entrega', 'Forma de pago', 'Confirmar'];
const TIPS = [
  'Elija cómo quiere recibir sus productos y complete sus datos. Todos los campos con ✱ son necesarios.',
  'Elija cómo desea pagar. Recuerde que esto es una simulación: <b>no escriba datos reales de su tarjeta</b>.',
  'Revise que todo esté correcto. Si algo está mal, toque <b>Volver</b>. Si está bien, toque el botón verde para terminar.'
];

function renderCheckout() {
  if (!cartCount()) { go('cart'); return; }
  $('#stepper').innerHTML = STEP_NAMES.map((n, i) =>
    `<li class="${co.step === i + 1 ? 'on' : co.step > i + 1 ? 'done' : ''}" ${co.step === i + 1 ? 'aria-current="step"' : ''}><span>${co.step > i + 1 ? '✔' : i + 1}</span>${n}</li>`).join('');
  $('#checkout-title').textContent = `Pagar · Paso ${co.step} de 3: ${STEP_NAMES[co.step - 1]}`;
  const tip = `<div class="tip">${TIPS[co.step - 1]}</div>`;
  let html = '';
  if (co.step === 1) html = tip + stepDelivery();
  if (co.step === 2) html = tip + stepPayment();
  if (co.step === 3) html = tip + stepReview();
  $('#checkout-content').innerHTML = html;
  renderSummary();
}

function renderSummary() {
  const sub = cartSubtotal(), ship = shippingCost();
  $('#checkout-summary').innerHTML = `<h2>🧾 Su compra</h2>
    ${Object.entries(cart).map(([id, q]) => `<div class="sum-item"><span>${q} × ${byId(id).name}</span><strong>${money(byId(id).price * q)}</strong></div>`).join('')}
    <div class="tot-row"><span>Productos</span><span>${money(sub)}</span></div>
    <div class="tot-row"><span>Despacho</span><span>${ship ? money(ship) : 'Gratis'}</span></div>
    <div class="tot-row final"><span>Total</span><span>${money(sub + ship)}</span></div>
    <button class="btn ghost" style="margin-top:.6rem;width:100%" data-go="cart">✏ Cambiar mi carrito</button>`;
}

const fieldErr = k => co.errors[k] ? `<p class="err" role="alert">⚠ ${co.errors[k]}</p>` : '';
const bad = k => co.errors[k] ? 'bad' : '';

function stepDelivery() {
  const dom = co.delivery === 'domicilio';
  return `<div class="panel"><h2>¿Cómo quiere recibir su compra?</h2>
    <div class="opts" role="radiogroup" aria-label="Forma de entrega">
      <label class="opt ${dom ? 'sel' : ''}"><input type="radio" name="delivery" value="domicilio" ${dom ? 'checked' : ''}>
        <span><strong>🚚 Despacho a mi casa</strong><small>${cartSubtotal() >= FREE_SHIPPING ? 'Gratis en esta compra' : money(SHIPPING) + ' (gratis sobre ' + money(FREE_SHIPPING) + ')'}</small></span></label>
      <label class="opt ${!dom ? 'sel' : ''}"><input type="radio" name="delivery" value="retiro" ${!dom ? 'checked' : ''}>
        <span><strong>🏬 Retiro en la tienda</strong><small>Sin costo. Le avisamos cuando esté listo.</small></span></label>
    </div>
    <div class="field ${bad('name')}"><label for="f-name">Su nombre completo ✱</label>
      <input id="f-name" data-f="name" value="${esc(co.name)}" autocomplete="name">${fieldErr('name')}</div>
    <div class="field ${bad('phone')}"><label for="f-phone">Teléfono de contacto ✱</label>
      <input id="f-phone" data-f="phone" inputmode="tel" value="${esc(co.phone)}" autocomplete="tel" placeholder="Ej: 9 1234 5678">
      <p class="hint">Solo lo usaremos si hay algún problema con su pedido.</p>${fieldErr('phone')}</div>
    ${dom ? `<div class="two">
      <div class="field ${bad('address')}"><label for="f-address">Dirección (calle y número) ✱</label>
        <input id="f-address" data-f="address" value="${esc(co.address)}" autocomplete="street-address">${fieldErr('address')}</div>
      <div class="field ${bad('comuna')}"><label for="f-comuna">Comuna ✱</label>
        <select id="f-comuna" data-f="comuna"><option value="">Elija una…</option>${COMUNAS.map(c => `<option ${co.comuna === c ? 'selected' : ''}>${c}</option>`).join('')}</select>${fieldErr('comuna')}</div>
    </div>` : ''}
    <div class="field"><label for="f-date">${dom ? '¿Cuándo quiere recibirlo?' : '¿Cuándo irá a retirarlo?'}</label>
      <select id="f-date" data-f="date">
        <option value="hoy" ${co.date === 'hoy' ? 'selected' : ''}>Hoy en la tarde (14:00 a 18:00)</option>
        <option value="manana" ${co.date === 'manana' ? 'selected' : ''}>Mañana en la mañana (09:00 a 13:00)</option>
        <option value="manana-t" ${co.date === 'manana-t' ? 'selected' : ''}>Mañana en la tarde (14:00 a 18:00)</option>
      </select></div>
    <div class="row-btns"><button class="btn ghost big" data-go="cart">◀ Volver al carrito</button>
      <button class="btn primary big" data-a="next">Continuar ▶</button></div></div>`;
}

function stepPayment() {
  const P = [
    ['tarjeta', '💳 Tarjeta de débito o crédito', 'Pague ahora de forma segura.'],
    ['transferencia', '🏦 Transferencia bancaria', 'Le mostraremos los datos al terminar.'],
    ['efectivo', '💵 Pagar al recibir', co.delivery === 'retiro' ? 'Pague en caja al retirar.' : 'Pague al repartidor con efectivo o tarjeta.']
  ];
  return `<div class="panel"><h2>¿Cómo desea pagar?</h2>
    <div class="opts" role="radiogroup" aria-label="Forma de pago">
      ${P.map(([v, t, s]) => `<label class="opt ${co.pay === v ? 'sel' : ''}"><input type="radio" name="pay" value="${v}" ${co.pay === v ? 'checked' : ''}><span><strong>${t}</strong><small>${s}</small></span></label>`).join('')}
    </div>
    ${co.pay === 'tarjeta' ? `<div class="warn">⚠ <b>Simulación:</b> no escriba números reales. Puede usar 4111 1111 1111 1111.</div>
      <div class="field ${bad('card')}"><label for="f-card">Número de la tarjeta ✱</label>
        <input id="f-card" data-f="card" inputmode="numeric" autocomplete="off" maxlength="19" value="${esc(co.card)}" placeholder="0000 0000 0000 0000">${fieldErr('card')}</div>
      <div class="field ${bad('cardName')}"><label for="f-cname">Nombre que aparece en la tarjeta ✱</label>
        <input id="f-cname" data-f="cardName" value="${esc(co.cardName)}" autocomplete="off">${fieldErr('cardName')}</div>
      <div class="two">
        <div class="field ${bad('exp')}"><label for="f-exp">Vence (mes/año) ✱</label>
          <input id="f-exp" data-f="exp" inputmode="numeric" maxlength="5" value="${esc(co.exp)}" placeholder="MM/AA" autocomplete="off">${fieldErr('exp')}</div>
        <div class="field ${bad('cvv')}"><label for="f-cvv">Código de seguridad ✱</label>
          <input id="f-cvv" data-f="cvv" inputmode="numeric" maxlength="3" value="${esc(co.cvv)}" placeholder="3 números" autocomplete="off">
          <p class="hint">Son los 3 números en la parte de atrás de la tarjeta.</p>${fieldErr('cvv')}</div>
      </div>` : ''}
    ${co.pay === 'transferencia' ? `<div class="warn">Al terminar le mostraremos los datos para transferir. Su pedido se prepara cuando recibamos el pago.</div>` : ''}
    <div class="row-btns"><button class="btn ghost big" data-a="back">◀ Volver</button>
      <button class="btn primary big" data-a="next">Continuar ▶</button></div></div>`;
}

const PAY_NAMES = { tarjeta: 'Tarjeta', transferencia: 'Transferencia bancaria', efectivo: 'Pago al recibir' };
const DATE_NAMES = { hoy: 'Hoy, de 14:00 a 18:00', manana: 'Mañana, de 09:00 a 13:00', 'manana-t': 'Mañana, de 14:00 a 18:00' };
function stepReview() {
  const dom = co.delivery === 'domicilio', total = cartSubtotal() + shippingCost();
  return `<div class="panel review"><h2>Revise su pedido</h2><dl>
    <dt>🚚 Entrega</dt><dd>${dom ? `Despacho a ${esc(co.address)}, ${esc(co.comuna)}` : 'Retiro en la tienda'}<br>${DATE_NAMES[co.date]}</dd>
    <dt>👤 A nombre de</dt><dd>${esc(co.name)} · ${esc(co.phone)}</dd>
    <dt>💳 Forma de pago</dt><dd>${PAY_NAMES[co.pay]}${co.pay === 'tarjeta' ? ` terminada en ${co.card.replace(/\s/g, '').slice(-4)}` : ''}</dd>
    <dt>💰 Total a pagar</dt><dd><strong style="font-size:1.6rem">${money(total)}</strong></dd></dl>
    <div class="row-btns"><button class="btn ghost big" data-a="back">◀ Volver</button>
      <button class="btn primary big" data-a="confirm">✔ Confirmar y pagar ${money(total)}</button></div></div>`;
}

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function validate(step) {
  const er = {};
  if (step === 1) {
    if (co.name.trim().split(/\s+/).filter(Boolean).length < 2) er.name = 'Escriba su nombre y apellido.';
    if (co.phone.replace(/\D/g, '').length < 8) er.phone = 'Escriba un teléfono de al menos 8 números.';
    if (co.delivery === 'domicilio') {
      if (co.address.trim().length < 5) er.address = 'Escriba la calle y el número de su casa.';
      if (!co.comuna) er.comuna = 'Elija su comuna de la lista.';
    }
  }
  if (step === 2 && co.pay === 'tarjeta') {
    if (co.card.replace(/\s/g, '').length !== 16) er.card = 'La tarjeta debe tener 16 números.';
    if (co.cardName.trim().length < 3) er.cardName = 'Escriba el nombre como aparece en la tarjeta.';
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(co.exp)) er.exp = 'Escriba mes y año, por ejemplo 08/28.';
    if (!/^\d{3}$/.test(co.cvv)) er.cvv = 'Escriba los 3 números de atrás de la tarjeta.';
  }
  co.errors = er;
  return !Object.keys(er).length;
}

const cc = $('#checkout-content');
cc.addEventListener('input', e => {
  const f = e.target.dataset.f; if (!f) return;
  let v = e.target.value;
  if (f === 'card') { v = v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim(); e.target.value = v; }
  if (f === 'exp') { v = v.replace(/\D/g, '').slice(0, 4); if (v.length > 2) v = v.slice(0, 2) + '/' + v.slice(2); e.target.value = v; }
  if (f === 'cvv') { v = v.replace(/\D/g, '').slice(0, 3); e.target.value = v; }
  co[f] = v;
});
cc.addEventListener('change', e => {
  if (e.target.name === 'delivery' || e.target.name === 'pay') {
    co[e.target.name] = e.target.value; co.errors = {};
    const y = window.scrollY; renderCheckout(); window.scrollTo(0, y);
    const el = $(`input[name=${e.target.name}]:checked`); el && el.focus({ preventScroll: true });
  } else if (e.target.dataset.f) co[e.target.dataset.f] = e.target.value;
});
cc.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const a = b.dataset.a;
  if (a === 'back') { co.errors = {}; co.step--; renderCheckout(); window.scrollTo(0, 0); $('#checkout-title').focus({ preventScroll: true }); }
  if (a === 'next') {
    if (validate(co.step)) { co.step++; renderCheckout(); window.scrollTo(0, 0); $('#checkout-title').focus({ preventScroll: true }); }
    else {
      renderCheckout();
      const first = $('.field.bad input, .field.bad select');
      if (first) first.focus();
      toast('⚠ Por favor revise los campos marcados en rojo', false);
    }
  }
  if (a === 'confirm') finishOrder();
});

function finishOrder() {
  const total = cartSubtotal() + shippingCost();
  const num = 'SA-' + Math.floor(100000 + Math.random() * 900000);
  const dom = co.delivery === 'domicilio';
  $('#done-text').textContent = `${co.name.split(' ')[0]}, su pedido fue recibido. ¡Ya lo estamos preparando!`;
  $('#done-box').innerHTML = `<p><b>Número de pedido:</b> ${num}</p>
    <p><b>${dom ? 'Se lo llevamos a' : 'Puede retirarlo en'}:</b> ${dom ? esc(co.address) + ', ' + esc(co.comuna) : 'Tienda SuperAmigo, Av. Principal 123'}</p>
    <p><b>Cuándo:</b> ${DATE_NAMES[co.date]}</p>
    <p><b>Pago:</b> ${PAY_NAMES[co.pay]}${co.pay === 'transferencia' ? ' (Banco Ejemplo · Cta. Cte. 000-12345-6 · RUT 76.000.000-0)' : ''}</p>
    <p><b>Total:</b> ${money(total)}</p>
    <p><b>Productos:</b></p><ul>${Object.entries(cart).map(([id, q]) => `<li>${q} × ${byId(id).name}</li>`).join('')}</ul>`;
  cart = {}; saveCart();
  Object.assign(co, { step: 1, card: '', exp: '', cvv: '', cardName: '', errors: {} });
  go('done');
  updateHeader();
}
$('#new-order').onclick = () => { go('shop'); resetFilter(); };
$('#print-btn').onclick = () => window.print();

/* Botones genéricos de navegación */
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]');
  if (g && tourI >= 0 && (!tourEl || !tourEl.contains(g))) return;
  if (g) go(g.dataset.go);
});

/* ============ ACCESIBILIDAD ============ */
let scale = store.get('sa_scale', 1);
const applyScale = () => { document.documentElement.style.setProperty('--fs', scale); store.set('sa_scale', scale); };
$('#font-up').onclick = () => { scale = Math.min(1.5, +(scale + 0.1).toFixed(2)); applyScale(); toast(`Letra al ${Math.round(scale * 100)}%`); positionSpot(); };
$('#font-down').onclick = () => { scale = Math.max(0.9, +(scale - 0.1).toFixed(2)); applyScale(); toast(`Letra al ${Math.round(scale * 100)}%`); positionSpot(); };
const setContrast = on => { document.body.classList.toggle('hc', on); $('#contrast').setAttribute('aria-pressed', on); store.set('sa_hc', on); };
$('#contrast').onclick = () => setContrast(!document.body.classList.contains('hc'));

/* ============ GUÍA INTERACTIVA PASO A PASO ============ */
let tourI = -1, tourEl = null, tourCompleting = false, tourTimer = null;
let tourTargetId = null, tourCartItemId = null;
const tourSamples = new Set();

const TOUR = [
  {
    title: '¡Bienvenido a SuperAmigo! 👋',
    text: 'Vamos a practicar juntos cómo comprar, paso a paso. Cada vez que haga lo que le pedimos, la guía lo celebrará y pasará sola al siguiente paso.',
    pos: 'mid',
    before: () => go('shop', { noFocus: true, fromTour: true })
  },
  {
    target: '#search-form',
    goal: 'search',
    hint: '👉 Su turno: escriba el nombre de un producto (ej. leche) y toque Buscar.',
    title: '1. Busque un producto 🔍',
    text: 'Escriba aquí lo que necesita, por ejemplo <b>leche</b> o <b>pan</b>, y toque el botón verde <b>Buscar</b>.',
    before: () => { go('shop', { noFocus: true, keepScroll: true, fromTour: true }); resetFilter(); }
  },
  {
    target: '#categories',
    goal: 'category',
    hint: '👉 Su turno: toque cualquiera de las secciones de arriba.',
    title: '2. O elija una sección 🏪',
    text: 'Si prefiere no escribir, toque una sección como <b>🥛 Lácteos y Huevos</b> o <b>🥬 Frutas y Verduras</b> para ver solo esos productos.',
    before: () => go('shop', { noFocus: true, keepScroll: true, fromTour: true })
  },
  {
    target: () => tourTargetId ? `.product[data-id="${tourTargetId}"] .qty` : '.product .qty',
    goal: 'qty',
    hint: '👉 Su turno: toque el botón ＋ para elegir 2 o más unidades.',
    title: '3. Elija cuántos quiere ➕➖',
    text: 'Toque el botón <b>＋</b> para pedir más unidades, o <b>−</b> para pedir menos. El número del medio muestra la cantidad.',
    before: () => {
      go('shop', { noFocus: true, keepScroll: true, fromTour: true });
      if (!visibleProducts().length) resetFilter();
      const first = visibleProducts()[0];
      tourTargetId = first ? first.id : null;
      if (tourTargetId) { draft[tourTargetId] = 1; renderGrid(); }
    }
  },
  {
    target: () => tourTargetId ? `.product[data-id="${tourTargetId}"] .add-btn` : '.product .add-btn',
    goal: 'add',
    hint: '👉 Su turno: toque el botón verde “Agregar al carrito”.',
    title: '4. Agregue al carrito 🛒',
    text: 'Ahora toque el botón verde <b>🛒 Agregar al carrito</b> para guardar este producto en su compra.'
  },
  {
    target: '#cart-btn',
    goal: 'open-cart',
    hint: '👉 Su turno: toque el botón naranja “Mi carrito” arriba a la derecha.',
    title: '5. Entre a su carrito 🛒',
    text: 'Arriba a la derecha siempre verá su carrito con lo que lleva y el total. Tóquelo para revisar sus productos.',
    before: () => go('shop', { noFocus: true, keepScroll: true, fromTour: true })
  },
  {
    target: () => tourCartItemId && cart[tourCartItemId] ? `.cart-item[data-id="${tourCartItemId}"] .qty` : '.cart-item .qty',
    goal: 'cart-qty',
    hint: '👉 Su turno: toque ＋ o − para cambiar la cantidad.',
    title: '6. Cambie cantidades en el carrito ✏',
    text: 'Aquí puede corregir cuántos lleva usando <b>＋</b> y <b>−</b>. Mire cómo el precio total se actualiza solo.',
    before: () => {
      if (!cartCount()) { cart = { 1: 2 }; tourSamples.add('1'); saveCart(); updateHeader(); }
      tourCartItemId = Object.keys(cart)[0];
      go('cart', { noFocus: true, fromTour: true });
    }
  },
  {
    target: () => {
      const sample = [...tourSamples].find(id => cart[id]);
      return sample ? `.cart-item[data-id="${sample}"] .remove` : '.cart-item .remove';
    },
    goal: 'cart-remove',
    hint: '👉 Su turno: toque “🗑 Quitar” y confirme “Sí, quitar”.',
    title: '7. Quite un producto que no quiera 🗑',
    text: () => `Si se equivocó de producto, toque <b>🗑 Quitar</b>. ${tourSamples.size ? 'Agregamos un producto de ejemplo para que practique quitarlo sin perder el suyo. ' : ''}Antes de borrarlo le preguntaremos si está seguro.`,
    before: () => {
      if (Object.keys(cart).length < 2) {
        const sample = !cart[12] ? '12' : '2';
        cart[sample] = 1; tourSamples.add(sample); saveCart(); updateHeader();
      }
      go('cart', { noFocus: true, fromTour: true });
    }
  },
  {
    target: '#cart-content [data-go="shop"]',
    goal: 'keep-shopping',
    hint: '👉 Su turno: toque “Seguir comprando”.',
    title: '8. ¿Olvidó algo? Siga comprando ➕',
    text: 'Toque <b>➕ Seguir comprando</b> para volver a la tienda y agregar más cosas. Su carrito queda guardado.',
    before: () => go('cart', { noFocus: true, fromTour: true })
  },
  {
    target: '#go-pay',
    goal: 'go-pay',
    hint: '👉 Su turno: toque el botón verde “Ir a pagar ▶”.',
    title: '9. Vaya a pagar su compra ▶',
    text: 'De vuelta en su carrito, cuando tenga todo lo que necesita toque <b>Ir a pagar ▶</b>.',
    before: () => {
      if (!cartCount()) { cart = { 6: 1 }; tourSamples.add('6'); saveCart(); updateHeader(); }
      go('cart', { noFocus: true, fromTour: true });
    }
  },
  {
    target: '#stepper',
    title: '10. Los 3 pasos del pago 💳',
    text: 'Pagar tiene solo <b>3 pasos fáciles</b>: <b>1)</b> Cómo recibir su compra, <b>2)</b> Cómo pagar y <b>3)</b> Confirmar. En cada paso verá un consejo verde arriba para guiarlo.',
    before: () => {
      if (!cartCount()) { cart = { 6: 1 }; tourSamples.add('6'); saveCart(); updateHeader(); }
      co.step = 1;
      go('checkout', { noFocus: true, fromTour: true });
    }
  },
  {
    title: '¡Felicidades, completó toda la guía! 🎉',
    text: 'Ya sabe buscar productos, elegir cantidades, usar el carrito e ir a pagar. Si necesita ayuda otra vez, toque el botón amarillo <b>❓ Ayuda paso a paso</b> arriba.',
    pos: 'mid'
  }
];

function isTourGoal(name) { return tourI >= 0 && !tourCompleting && TOUR[tourI].goal === name; }

function tourStatusMsg(msg, kind = '') {
  const st = $('#tour-status');
  st.textContent = msg;
  st.className = 'tour-status' + (kind ? ' ' + kind : '');
  st.hidden = false;
}

function checkSearchGoal(submitted) {
  if (!isTourGoal('search')) return;
  const q = $('#search').value.trim();
  if (!q) {
    if (submitted) tourStatusMsg('⚠ Primero escriba el nombre de un producto, por ejemplo: leche.', 'warn');
    return;
  }
  const count = visibleProducts().length;
  if (!count) {
    tourStatusMsg(`😕 No hay productos con “${q}”. Pruebe escribir: leche, pan o arroz.`, 'warn');
    return;
  }
  if (submitted || q.length >= 2) {
    tourGoal('search', `¡Excelente! Buscó “${q}” y encontró ${count} producto${count > 1 ? 's' : ''}.`);
  }
}

function tourGoal(name, successMsg) {
  if (!isTourGoal(name)) return;
  tourCompleting = true;
  clearTimeout(tourTimer);
  clearTimeout(searchGoalT);
  $('#tour-card').classList.add('ok');
  $('#spot').classList.add('ok');
  tourStatusMsg(`✅ ¡Paso cumplido con éxito! ${successMsg}`, 'ok');
  const nextBtn = $('#tour-next');
  nextBtn.textContent = 'Continuar ▶';
  nextBtn.className = 'btn primary big';
  const dots = $$('#tour-dots i');
  if (dots[tourI]) dots[tourI].className = 'done';
  positionSpot(TOUR[tourI].pos);
  tourTimer = setTimeout(() => {
    if (tourI >= TOUR.length - 1) endTour(true);
    else { tourI++; showStep(); }
  }, 1750);
}

function startTour() {
  tourTargetId = null; tourCartItemId = null; tourSamples.clear();
  tourCompleting = false; clearTimeout(tourTimer);
  tourI = 0; showStep();
}

function endTour(finished) {
  clearTimeout(tourTimer); clearTimeout(searchGoalT);
  tourCompleting = false;
  $('#tour-dim').hidden = true;
  $('#tour-blockers').hidden = true;
  $('#spot').hidden = true;
  $('#tour-card').hidden = true;
  speechSynthesis && speechSynthesis.cancel();
  tourSamples.forEach(id => { delete cart[id]; });
  tourSamples.clear();
  saveCart();
  tourTargetId = null; tourCartItemId = null;
  tourI = -1; tourEl = null;
  store.set('sa_tour_seen', true);
  go('shop', { fromTour: true }); updateHeader();
  if (finished) toast('✔ ¡Guía completada! Ya puede hacer su compra.');
}

function resolveTourTarget() {
  const s = TOUR[tourI];
  const sel = typeof s.target === 'function' ? s.target() : s.target;
  return sel ? $(sel) : null;
}

function refreshSpot() {
  if (tourI < 0) return;
  tourEl = resolveTourTarget();
  positionSpot(TOUR[tourI].pos);
}

function showStep() {
  clearTimeout(tourTimer); clearTimeout(searchGoalT);
  tourCompleting = false;
  const s = TOUR[tourI];
  speechSynthesis && speechSynthesis.cancel();
  s.before && s.before();
  $('#tour-count').textContent = `Paso ${tourI + 1} de ${TOUR.length}`;
  $('#tour-title').textContent = s.title;
  $('#tour-text').innerHTML = typeof s.text === 'function' ? s.text() : s.text;
  $('#tour-card').classList.remove('ok');
  $('#spot').classList.remove('ok');
  if (s.goal) tourStatusMsg(s.hint);
  else $('#tour-status').hidden = true;
  $('#tour-dots').innerHTML = TOUR.map((_, i) => `<i class="${i < tourI ? 'done' : i === tourI ? 'on' : ''}"></i>`).join('');
  $('#tour-prev').disabled = tourI === 0;
  const nextBtn = $('#tour-next');
  if (s.goal) {
    nextBtn.textContent = 'Saltar paso ▶';
    nextBtn.className = 'btn ghost';
  } else {
    nextBtn.textContent = tourI === TOUR.length - 1 ? '✔ Terminar y comprar' : (tourI === 0 ? 'Comenzar práctica ▶' : 'Siguiente ▶');
    nextBtn.className = 'btn primary big';
  }
  $('#tour-card').hidden = false;
  tourEl = resolveTourTarget();
  $('#tour-dim').hidden = !!tourEl;
  $('#tour-blockers').hidden = !tourEl;
  if (tourEl && !$('#top').contains(tourEl)) {
    const topH = $('#top').offsetHeight;
    const absTop = tourEl.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: Math.max(0, absTop - topH - 20), behavior: 'auto' });
  }
  positionSpot(s.pos);
  if (s.goal === 'search') $('#search').focus({ preventScroll: true });
  else if (!s.goal) nextBtn.focus({ preventScroll: true });
}

function positionSpot(forcePos) {
  const spot = $('#spot'), card = $('#tour-card'), blockers = $('#tour-blockers');
  if (tourI < 0) return;
  if (!tourEl) {
    spot.hidden = true; blockers.hidden = true;
    card.className = 'tour-card ' + (tourCompleting ? 'ok ' : '') + (forcePos || 'mid');
    return;
  }
  const r = tourEl.getBoundingClientRect(), pad = 8;
  if (!r.width && !r.height) {
    spot.hidden = true; blockers.hidden = true;
    card.className = 'tour-card ' + (tourCompleting ? 'ok ' : '') + 'mid';
    return;
  }
  const x1 = Math.max(0, r.left - pad), y1 = Math.max(0, r.top - pad);
  const x2 = Math.min(innerWidth, r.right + pad), y2 = Math.min(innerHeight, r.bottom + pad);
  Object.assign(spot.style, { top: y1 + 'px', left: x1 + 'px', width: (x2 - x1) + 'px', height: (y2 - y1) + 'px' });
  spot.hidden = false;
  blockers.hidden = false;
  if (tourCompleting) {
    Object.assign($('#blk-t').style, { top: 0, left: 0, right: 0, bottom: 0, height: 'auto' });
    ['#blk-b', '#blk-l', '#blk-r'].forEach(id => $(id).style.display = 'none');
  } else {
    ['#blk-b', '#blk-l', '#blk-r'].forEach(id => $(id).style.display = '');
    Object.assign($('#blk-t').style, { top: 0, left: 0, right: 0, bottom: 'auto', height: y1 + 'px' });
    Object.assign($('#blk-b').style, { top: y2 + 'px', left: 0, right: 0, bottom: 0 });
    Object.assign($('#blk-l').style, { top: y1 + 'px', left: 0, width: x1 + 'px', height: Math.max(0, y2 - y1) + 'px' });
    Object.assign($('#blk-r').style, { top: y1 + 'px', left: x2 + 'px', right: 0, height: Math.max(0, y2 - y1) + 'px' });
  }
  card.className = 'tour-card ' + (tourCompleting ? 'ok ' : '') + ((r.top + r.height / 2) > innerHeight / 2 ? 'top' : 'bottom');
}

$('#tour-blockers').addEventListener('click', () => {
  const spot = $('#spot');
  spot.classList.remove('nudge'); void spot.offsetWidth; spot.classList.add('nudge');
  if (tourI >= 0 && TOUR[tourI].goal && !tourCompleting) {
    toast('👉 Toque dentro del recuadro amarillo para cumplir este paso', false);
  }
});
window.addEventListener('resize', () => positionSpot());
window.addEventListener('scroll', () => positionSpot(), { passive: true });

$('#tour-next').onclick = () => { if (tourI >= TOUR.length - 1) endTour(true); else { tourI++; showStep(); } };
$('#tour-prev').onclick = () => { if (tourI > 0) { tourI--; showStep(); } };
$('#tour-exit').onclick = () => endTour(false);
$('#tour-speak').onclick = () => {
  if (!('speechSynthesis' in window)) { toast('Su navegador no puede leer en voz alta.', false); return; }
  speechSynthesis.cancel();
  const st = $('#tour-status').hidden ? '' : '. ' + $('#tour-status').textContent;
  const u = new SpeechSynthesisUtterance(`${$('#tour-title').textContent}. ${$('#tour-text').textContent}${st}`);
  u.lang = 'es-ES'; u.rate = 0.85; speechSynthesis.speak(u);
};
document.addEventListener('keydown', e => {
  if (tourI < 0) return;
  if (e.key === 'Escape') { endTour(false); return; }
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
  if (e.key === 'ArrowRight') $('#tour-next').click();
  if (e.key === 'ArrowLeft') $('#tour-prev').click();
});
$('#help-btn').onclick = () => { if (tourI < 0) startTour(); };

/* ============ INICIO ============ */
function init() {
  $$('.tip[data-tip]').forEach(t => t.innerHTML = t.dataset.tip);
  setContrast(store.get('sa_hc', false));
  applyScale();
  renderCats(); renderGrid();
  go('shop', { noFocus: true });
  if (!store.get('sa_tour_seen', false)) setTimeout(startTour, 500);
}
init();
