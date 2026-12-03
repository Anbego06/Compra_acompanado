import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { apiUrl, DEFAULT_ROOM_ID, SHOPPING_MODES } from '../constants/appConfig';
import { FAVORITES_PRODUCTS, findProductById, MIRROR_DEMO_QUEUE } from '../data/products';

const ShoppingSessionContext = createContext(null);
const PREFS_KEY = 'comprapaso_a11y_v2';
const AUTH_TOKEN_KEY = 'comprapaso_auth_token';

function getInitialUrlState() {
  if (typeof window === 'undefined') {
    return { mode: SHOPPING_MODES.EASY_GUIDED, roomId: DEFAULT_ROOM_ID };
  }
  const params = new URLSearchParams(window.location.search);
  const rawMode = (params.get('modo') || '').toLowerCase();
  const rawRoom = (params.get('sala') || DEFAULT_ROOM_ID).trim().toUpperCase();

  let mode = SHOPPING_MODES.EASY_GUIDED;
  if (rawMode === 'videollamada' || rawMode === 'asistido') {
    mode = SHOPPING_MODES.VIDEO_CALL;
  } else if (rawMode === 'rapida' || rawMode === 'solo') {
    mode = SHOPPING_MODES.QUICK_SOLO;
  }
  return { mode, roomId: rawRoom || DEFAULT_ROOM_ID };
}

/**
 * Convierte el mapa sincronizado de SuperSync ({ [id]: { qty, status, replacement } })
 * en un arreglo cómodo para los componentes React.
 */
function roomItemsToCartArray(itemsMap) {
  if (!itemsMap || typeof itemsMap !== 'object') return [];
  return Object.entries(itemsMap)
    .filter(([, entry]) => entry && Number(entry.qty) > 0)
    .map(([id, entry]) => {
      const product = findProductById(id);
      if (!product) return null;
      return {
        product,
        quantity: Number(entry.qty),
        status: entry.status || 'pending',
        replacementId: entry.replacement ? String(entry.replacement) : null,
      };
    })
    .filter(Boolean);
}

/**
 * Proveedor unificado de CompraPaso:
 * - Centraliza el carro compartido entre los 3 modos fijos (Compra Guiada, Videollamada Guiada y Compra Rápida).
 * - Conecta en tiempo real con `server.js` (Socket.io) y `public/picker.html` usando `window.SuperSync`
 *   (con respaldo automático `BroadcastChannel` cuando se abre en dos pestañas del mismo navegador).
 * - Gestiona señalización WebRTC para la videollamada unidireccional (`window.SuperCall`), notas del asistente,
 *   propuestas de reemplazo y preferencias de accesibilidad (tamaño de letra y alto contraste).
 */
export function ShoppingSessionProvider({ children }) {
  const initial = useMemo(() => getInitialUrlState(), []);

  // Modo fijo elegido por el adulto mayor
  const [shoppingMode, setShoppingMode] = useState(initial.mode);

  // Sub-pantalla: 'main' | 'cart-full' | 'checkout'
  const [activeScreen, setActiveScreen] = useState('main');

  // Preferencias de accesibilidad WCAG 2.1 AAA
  const [fontScale, setFontScaleState] = useState('normal'); // 'normal' | 'large' | 'xlarge'
  const [highContrast, setHighContrastState] = useState(false);

  // Sala y sincronización en vivo con el asistente (picker.html / server.js)
  const [roomId, setRoomId] = useState(initial.roomId);
  const [syncMode, setSyncMode] = useState('connecting'); // 'socket' | 'local' | 'connecting' | 'offline'
  const [syncLabel, setSyncLabel] = useState('Preparando conexión…');
  const [peerConnected, setPeerConnected] = useState(false);

  // Estado sincronizado del carro (mapa compatible 1:1 con picker.js)
  const [roomItems, setRoomItems] = useState({});
  const [assistantNote, setAssistantNote] = useState(null);

  // Producto actualmente destacado en la Interfaz Espejo (enviado desde cámara o simulación)
  const [activeMirrorProduct, setActiveMirrorProduct] = useState(null);
  const [mirrorQueueIndex, setMirrorQueueIndex] = useState(0);

  // Estado de la llamada de video (sincronizado con VideoStreamSlot)
  const [isCallActive, setIsCallActive] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  // Autenticación y verificación de rol Picker contra Neon (PostgreSQL)
  const [currentUser, setCurrentUser] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [neonStatus, setNeonStatus] = useState({
    checked: false,
    connected: false,
    requiresPickerCode: false,
    error: '',
  });

  // Referencias para puentear SuperSync <-> WebRTC (VideoStreamSlot)
  const syncRef = useRef(null);
  const roomItemsRef = useRef(roomItems);
  const assistantNoteRef = useRef(assistantNote);
  const signalListenerRef = useRef(null);
  const peerReadyListenerRef = useRef(null);
  const stopCallListenerRef = useRef(null);

  useEffect(() => {
    roomItemsRef.current = roomItems;
  }, [roomItems]);

  useEffect(() => {
    assistantNoteRef.current = assistantNote;
  }, [assistantNote]);

  // Cargar preferencias de accesibilidad guardadas
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}');
      if (saved.fontScale) setFontScaleState(saved.fontScale);
      if (typeof saved.highContrast === 'boolean') setHighContrastState(saved.highContrast);
    } catch {
      // Ignorar si no hay almacenamiento disponible
    }
  }, []);

  // Aplicar clases/atributos globales de tamaño de letra y alto contraste
  useEffect(() => {
    document.body.dataset.fontScale = fontScale;
    document.body.dataset.contrast = highContrast ? 'high' : 'normal';
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({ fontScale, highContrast }));
    } catch {
      // Ignorar
    }
  }, [fontScale, highContrast]);

  // Usamos sessionStorage para que cada pestaña en localhost:3000 tenga su propia sesión independiente
  // (ej: una pestaña como Usuario y otra como Picker sin sobrescribirse entre sí)
  const getAuthToken = useCallback(() => {
    try {
      return sessionStorage.getItem(AUTH_TOKEN_KEY) || '';
    } catch {
      return '';
    }
  }, []);

  const persistUserCartToNeon = useCallback(
    (nextItems) => {
      const token = getAuthToken();
      if (!token) return;
      fetch(apiUrl('/api/user/cart'), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ savedCart: nextItems || {} }),
      }).catch(() => {
        // Silencioso para no interrumpir la compra
      });
    },
    [getAuthToken]
  );

  // Helper para enviar el estado actual del carro al servidor / picker.html y a Neon si hay sesión
  const broadcastRoomState = useCallback(
    (nextItems, nextNote = assistantNoteRef.current) => {
      if (syncRef.current) {
        syncRef.current.sendState({
          items: nextItems,
          note: nextNote,
          updatedAt: Date.now(),
        });
      }
      persistUserCartToNeon(nextItems);
    },
    [persistUserCartToNeon]
  );

  const hydrateClientFromNeon = useCallback((user) => {
    if (!user || user.role !== 'cliente') return;
    const savedCart = user.savedCart && typeof user.savedCart === 'object' ? user.savedCart : {};
    const hasSavedItems = Object.keys(savedCart).length > 0;
    const currentHasItems = Object.keys(roomItemsRef.current || {}).length > 0;

    if (hasSavedItems && !currentHasItems) {
      setRoomItems(savedCart);
      if (syncRef.current) {
        syncRef.current.sendState({
          items: savedCart,
          note: assistantNoteRef.current,
          updatedAt: Date.now(),
        });
      }
    }
  }, []);

  // Verificar estado de Neon y sesión existente al abrir la página
  const refreshAuthStatus = useCallback(async () => {
    try {
      const dbRes = await fetch(apiUrl('/api/db-status'));
      if (dbRes.ok) {
        const dbData = await dbRes.json();
        setNeonStatus({
          checked: true,
          connected: Boolean(dbData.connected),
          requiresPickerCode: Boolean(dbData.requiresPickerCode),
          error: dbData.error || '',
        });
      } else {
        setNeonStatus({
          checked: true,
          connected: false,
          requiresPickerCode: false,
          error: 'Inicia el servidor con "npm run server" o "npm start" para conectar con Neon.',
        });
      }
    } catch {
      setNeonStatus({
        checked: true,
        connected: false,
        requiresPickerCode: false,
        error: 'El servidor de cuentas (server.js) no está encendido todavía.',
      });
    }

    const token = getAuthToken();
    if (!token) {
      setCurrentUser(null);
      return;
    }

    try {
      const meRes = await fetch(apiUrl('/api/auth/me'), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (meRes.ok) {
        const meData = await meRes.json();
        if (meData.ok && meData.user) {
          setCurrentUser(meData.user);
          hydrateClientFromNeon(meData.user);
          return;
        }
      }
      if (meRes.status === 401) {
        sessionStorage.removeItem(AUTH_TOKEN_KEY);
        setCurrentUser(null);
      }
    } catch {
      // Mantener modo normal sin interrumpir al adulto mayor
    }
  }, [getAuthToken, hydrateClientFromNeon]);

  useEffect(() => {
    refreshAuthStatus();
  }, [refreshAuthStatus]);

  const loginWithNeon = useCallback(
    async ({ email, password }) => {
      const res = await fetch(apiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'No se pudo iniciar sesión. Verifica el servidor y Neon.');
      }

      try {
        sessionStorage.setItem(AUTH_TOKEN_KEY, data.token);
      } catch {
        // Ignorar
      }
      setCurrentUser(data.user);

      // Si Neon verifica que es Picker, redirige directo a la vista Picker (manteniendo cámara intacta)
      if (data.user.role === 'picker') {
        const target =
          data.redirectTo || `/picker.html?sala=${encodeURIComponent(data.user.defaultRoom || roomId)}`;
        window.location.href = target;
        return data;
      }

      // Si es cliente normal, restaura sus productos guardados, carro y datos de compra listos
      hydrateClientFromNeon(data.user);
      setAuthModalOpen(false);
      setStatusMessage(
        `Bienvenido, ${data.user.fullName}. Tus productos guardados y datos de compra ya están listos.`
      );
      return data;
    },
    [roomId, hydrateClientFromNeon]
  );

  const registerWithNeon = useCallback(
    async ({
      fullName,
      email,
      password,
      role,
      pickerCode,
      defaultRoom,
      phone,
      address,
      deliveryMethod,
      timeSlot,
      paymentMethod,
    }) => {
      const res = await fetch(apiUrl('/api/auth/register'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          password,
          role,
          pickerCode,
          defaultRoom,
          phone,
          address,
          deliveryMethod,
          timeSlot,
          paymentMethod,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'No se pudo crear la cuenta. Verifica el servidor y Neon.');
      }

      try {
        sessionStorage.setItem(AUTH_TOKEN_KEY, data.token);
      } catch {
        // Ignorar
      }
      setCurrentUser(data.user);

      if (data.user.role === 'picker') {
        const target =
          data.redirectTo || `/picker.html?sala=${encodeURIComponent(data.user.defaultRoom || roomId)}`;
        window.location.href = target;
        return data;
      }

      // Si ya tenía productos en el carro antes de registrarse, los guarda en su cuenta nueva
      if (Object.keys(roomItemsRef.current || {}).length > 0) {
        persistUserCartToNeon(roomItemsRef.current);
      }
      setAuthModalOpen(false);
      setStatusMessage(
        `Cuenta creada para ${data.user.fullName}. Tus datos de compra y productos guardados quedaron listos.`
      );
      return data;
    },
    [roomId, persistUserCartToNeon]
  );

  const updateUserProfile = useCallback(
    async (profileData) => {
      const token = getAuthToken();
      if (!token) throw new Error('Inicia sesión para guardar tus datos.');
      const res = await fetch(apiUrl('/api/user/profile'), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(profileData),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'No se pudieron guardar tus datos en Neon.');
      }
      setCurrentUser(data.user);
      setStatusMessage('Tus datos de compra fueron guardados en tu cuenta.');
      return data.user;
    },
    [getAuthToken]
  );

  const saveProductIdsToNeon = useCallback(
    async (nextIds) => {
      const token = getAuthToken();
      if (!token) return null;
      try {
        const res = await fetch(apiUrl('/api/user/saved-products'), {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ savedProductIds: nextIds }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.ok && data.user) {
          setCurrentUser(data.user);
          return data.user;
        }
      } catch {
        // Ignorar
      }
      return null;
    },
    [getAuthToken]
  );

  const toggleSavedProduct = useCallback(
    async (productId) => {
      if (!currentUser) {
        setAuthModalOpen(true);
        return;
      }
      const id = String(productId);
      const currentIds = Array.isArray(currentUser.savedProductIds)
        ? currentUser.savedProductIds.map(String)
        : [];
      const exists = currentIds.includes(id);
      const nextIds = exists
        ? currentIds.filter((x) => x !== id)
        : [id, ...currentIds].slice(0, 20);

      setCurrentUser((prev) => (prev ? { ...prev, savedProductIds: nextIds } : prev));
      await saveProductIdsToNeon(nextIds);
      const prod = findProductById(id);
      if (prod) {
        setStatusMessage(
          exists
            ? `Quitaste ${prod.name} de tus productos guardados.`
            : `Guardaste ${prod.name} en tus productos favoritos.`
        );
      }
    },
    [currentUser, saveProductIdsToNeon]
  );

  const rememberPurchasedProducts = useCallback(
    async (purchasedIds) => {
      if (!currentUser || !Array.isArray(purchasedIds) || purchasedIds.length === 0) return;
      const existing = Array.isArray(currentUser.savedProductIds)
        ? currentUser.savedProductIds.map(String)
        : [];
      const merged = [...new Set([...purchasedIds.map(String), ...existing])].slice(0, 12);
      setCurrentUser((prev) => (prev ? { ...prev, savedProductIds: merged } : prev));
      await saveProductIdsToNeon(merged);
    },
    [currentUser, saveProductIdsToNeon]
  );

  const logoutAccount = useCallback(() => {
    try {
      sessionStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem(AUTH_TOKEN_KEY);
    } catch {
      // Ignorar
    }
    setCurrentUser(null);
    setAuthModalOpen(false);
    setStatusMessage('Sesión cerrada correctamente.');
  }, []);

  // Conexión en tiempo real usando el módulo `window.SuperSync` del compañero
  useEffect(() => {
    if (typeof window === 'undefined' || !window.SuperSync) {
      setSyncMode('local');
      setSyncLabel('Listo para comprar');
      return undefined;
    }

    const sync = window.SuperSync.createSync({
      role: 'cliente',
      roomId: initial.roomId,
      onStatus: (mode, label) => {
        setSyncMode(mode);
        if (mode === 'socket') {
          setSyncLabel('Conectado en vivo con el supermercado');
        } else if (mode === 'local') {
          setSyncLabel('Listo para conectar con tu asistente');
        } else {
          setSyncLabel(label || 'Conectando…');
        }
        if ((mode === 'socket' || mode === 'local') && peerReadyListenerRef.current) {
          peerReadyListenerRef.current();
        }
      },
      onPeer: (kind, who) => {
        if (who === 'picker') {
          const joined = kind === 'joined';
          setPeerConnected(joined);
          setStatusMessage(
            joined
              ? 'Tu asistente se conectó a tu sala y ya puede ayudarte.'
              : 'Tu asistente salió de la sala.'
          );
          if (joined && peerReadyListenerRef.current) {
            peerReadyListenerRef.current();
          }
        }
      },
      onState: (next) => {
        if (!next || typeof next !== 'object') return;
        const safeItems = next.items && typeof next.items === 'object' ? next.items : {};
        setRoomItems(safeItems);
        setAssistantNote(next.note || null);
      },
      onEvent: (ev) => {
        if (!ev) return;
        if (ev.type === 'scanned' && ev.productId) {
          const prod = findProductById(ev.productId);
          if (prod) {
            setActiveMirrorProduct(prod);
            setStatusMessage(`Tu asistente mostró en cámara: ${prod.name}.`);
          }
        } else if (ev.type === 'replacement-proposed') {
          const p = findProductById(ev.productId);
          const r = findProductById(ev.replacementId);
          if (p && r) {
            setStatusMessage(`Tu asistente propone cambiar ${p.name} por ${r.name}.`);
          }
        } else if (ev.type === 'note' && ev.text) {
          setAssistantNote({ text: ev.text, at: Date.now() });
          setStatusMessage(`Mensaje de tu asistente: ${ev.text}`);
        }
      },
      onSignal: (data) => {
        if (signalListenerRef.current) {
          signalListenerRef.current(data);
        }
      },
    });

    syncRef.current = sync;
    sync.connect(initial.roomId);

    return () => {
      syncRef.current = null;
    };
  }, [initial.roomId]);

  const connectRoom = useCallback((nextCode) => {
    const clean = String(nextCode || DEFAULT_ROOM_ID).trim().toUpperCase() || DEFAULT_ROOM_ID;
    setRoomId(clean);
    if (syncRef.current) {
      syncRef.current.connect(clean);
    }
    setStatusMessage(`Conectado a la sala ${clean}.`);
  }, []);

  const sendWebRtcSignal = useCallback((signal) => {
    if (syncRef.current) {
      syncRef.current.sendSignal(signal);
    }
  }, []);

  const registerCallBridge = useCallback(({ onSignal, onPeerReady, onForceStop }) => {
    signalListenerRef.current = onSignal || null;
    peerReadyListenerRef.current = onPeerReady || null;
    stopCallListenerRef.current = onForceStop || null;
  }, []);

  // Operaciones del carro (sincronizadas al instante con picker.html)
  const addToCart = useCallback(
    (product, quantityToAdd = 1) => {
      const id = String(product.id);
      const prev = roomItemsRef.current;
      const existing = prev[id];
      const nextItems = {
        ...prev,
        [id]: {
          qty: Math.min(20, (existing?.qty || 0) + quantityToAdd),
          status: existing?.status || 'pending',
          replacement: existing?.replacement || null,
        },
      };
      setRoomItems(nextItems);
      broadcastRoomState(nextItems);
      setStatusMessage(`Se agregó ${product.name} a tu carro.`);
    },
    [broadcastRoomState]
  );

  const updateQuantity = useCallback(
    (productId, delta) => {
      const id = String(productId);
      const prev = roomItemsRef.current;
      const existing = prev[id];
      if (!existing) return;
      const nextQty = existing.qty + delta;
      const nextItems = { ...prev };
      if (nextQty <= 0) {
        delete nextItems[id];
      } else {
        nextItems[id] = { ...existing, qty: Math.min(20, nextQty) };
      }
      setRoomItems(nextItems);
      broadcastRoomState(nextItems);
    },
    [broadcastRoomState]
  );

  const removeFromCart = useCallback(
    (productId) => {
      const id = String(productId);
      const nextItems = { ...roomItemsRef.current };
      delete nextItems[id];
      setRoomItems(nextItems);
      broadcastRoomState(nextItems);
    },
    [broadcastRoomState]
  );

  const acceptReplacement = useCallback(
    (productId) => {
      const id = String(productId);
      const prev = roomItemsRef.current;
      const item = prev[id];
      if (!item || !item.replacement) return;
      const repId = String(item.replacement);
      const nextItems = { ...prev };
      delete nextItems[id];
      const existingRepQty = nextItems[repId]?.qty || 0;
      nextItems[repId] = {
        qty: Math.min(20, existingRepQty + item.qty),
        status: 'collected',
        replacement: null,
      };
      setRoomItems(nextItems);
      broadcastRoomState(nextItems);
      if (syncRef.current) {
        syncRef.current.sendEvent({ type: 'replacement-reply', productId: Number(id), accepted: true });
      }
      setStatusMessage('Cambio aceptado y actualizado en tu carro.');
    },
    [broadcastRoomState]
  );

  const rejectReplacement = useCallback(
    (productId) => {
      const id = String(productId);
      const nextItems = { ...roomItemsRef.current };
      delete nextItems[id];
      setRoomItems(nextItems);
      broadcastRoomState(nextItems);
      if (syncRef.current) {
        syncRef.current.sendEvent({ type: 'replacement-reply', productId: Number(id), accepted: false });
      }
      setStatusMessage('Producto quitado de tu carro.');
    },
    [broadcastRoomState]
  );

  const isInCart = useCallback(
    (productId) => Boolean(roomItems[String(productId)]?.qty > 0),
    [roomItems]
  );

  // Acciones de la Interfaz Espejo
  const acceptMirrorProduct = useCallback(
    (quantity) => {
      if (!activeMirrorProduct) return;
      const id = String(activeMirrorProduct.id);
      const prev = roomItemsRef.current;
      const existing = prev[id];
      const nextItems = {
        ...prev,
        [id]: {
          qty: Math.min(20, (existing?.qty || 0) + quantity),
          status: 'collected',
          replacement: null,
        },
      };
      setRoomItems(nextItems);
      broadcastRoomState(nextItems);
      if (syncRef.current) {
        syncRef.current.sendEvent({
          type: 'mirror-reply',
          productId: Number(id),
          accepted: true,
          quantity,
        });
      }
      setStatusMessage(`Se agregó ${quantity} × ${activeMirrorProduct.name} a tu carro.`);
      setActiveMirrorProduct(null);
    },
    [activeMirrorProduct, broadcastRoomState]
  );

  const dismissMirrorProduct = useCallback(() => {
    if (activeMirrorProduct) {
      if (syncRef.current) {
        syncRef.current.sendEvent({
          type: 'mirror-reply',
          productId: Number(activeMirrorProduct.id),
          accepted: false,
        });
      }
      setStatusMessage(`No agregaste ${activeMirrorProduct.name}.`);
    }
    setActiveMirrorProduct(null);
  }, [activeMirrorProduct]);

  const simulatePickerProduct = useCallback(() => {
    const nextIndex = (mirrorQueueIndex + 1) % MIRROR_DEMO_QUEUE.length;
    const nextProduct = MIRROR_DEMO_QUEUE[nextIndex];
    setMirrorQueueIndex(nextIndex);
    setActiveMirrorProduct(nextProduct);
    setShoppingMode(SHOPPING_MODES.VIDEO_CALL);
    setActiveScreen('main');
    setStatusMessage(`Ejemplo de producto mostrado en cámara: ${nextProduct.name}.`);
  }, [mirrorQueueIndex]);

  // Cambio entre los 3 modos fijos de la página
  const selectShoppingMode = useCallback((mode) => {
    if (mode !== SHOPPING_MODES.VIDEO_CALL && stopCallListenerRef.current) {
      stopCallListenerRef.current();
    }
    setShoppingMode(mode);
    setActiveScreen('main');
    setActiveMirrorProduct(null);
  }, []);

  // Pasar a pago simulado: corta automáticamente la llamada por privacidad
  const goToCheckout = useCallback(() => {
    if (stopCallListenerRef.current) {
      stopCallListenerRef.current();
    }
    setIsCallActive(false);
    setActiveMirrorProduct(null);
    setActiveScreen('checkout');
    setStatusMessage('Llamada finalizada por tu seguridad para revisar el pago.');
  }, []);

  const returnFromCheckout = useCallback(() => {
    setActiveScreen('main');
  }, []);

  const openFullCart = useCallback(() => {
    setActiveScreen('cart-full');
  }, []);

  const closeFullCart = useCallback(() => {
    setActiveScreen('main');
  }, []);

  const resetSessionAfterOrder = useCallback(
    (orderSummaryText = '') => {
      const nextNote = orderSummaryText
        ? { text: orderSummaryText, at: Date.now() }
        : null;
      setRoomItems({});
      setAssistantNote(nextNote);
      broadcastRoomState({}, nextNote);
      setActiveMirrorProduct(null);
      setActiveScreen('main');
    },
    [broadcastRoomState]
  );

  const cart = useMemo(() => roomItemsToCartArray(roomItems), [roomItems]);

  const savedProducts = useMemo(() => {
    if (currentUser && Array.isArray(currentUser.savedProductIds) && currentUser.savedProductIds.length > 0) {
      const resolved = currentUser.savedProductIds.map(findProductById).filter(Boolean);
      if (resolved.length > 0) return resolved;
    }
    return FAVORITES_PRODUCTS;
  }, [currentUser]);

  const isSavedProduct = useCallback(
    (productId) => {
      if (!currentUser || !Array.isArray(currentUser.savedProductIds)) return false;
      return currentUser.savedProductIds.map(String).includes(String(productId));
    },
    [currentUser]
  );

  const totalItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const totalAmount = useMemo(
    () => cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cart]
  );

  const value = useMemo(
    () => ({
      shoppingMode,
      activeScreen,
      fontScale,
      highContrast,
      roomId,
      syncMode,
      syncLabel,
      peerConnected,
      assistantNote,
      isCallActive,
      cart,
      savedProducts,
      totalItems,
      totalAmount,
      activeMirrorProduct,
      statusMessage,
      currentUser,
      authModalOpen,
      neonStatus,
      setFontScale: setFontScaleState,
      setHighContrast: setHighContrastState,
      setIsCallActive,
      setAuthModalOpen,
      refreshAuthStatus,
      loginWithNeon,
      registerWithNeon,
      updateUserProfile,
      toggleSavedProduct,
      isSavedProduct,
      rememberPurchasedProducts,
      logoutAccount,
      selectShoppingMode,
      connectRoom,
      sendWebRtcSignal,
      registerCallBridge,
      addToCart,
      updateQuantity,
      removeFromCart,
      acceptReplacement,
      rejectReplacement,
      isInCart,
      acceptMirrorProduct,
      dismissMirrorProduct,
      simulatePickerProduct,
      goToCheckout,
      returnFromCheckout,
      openFullCart,
      closeFullCart,
      resetSessionAfterOrder,
    }),
    [
      shoppingMode,
      activeScreen,
      fontScale,
      highContrast,
      roomId,
      syncMode,
      syncLabel,
      peerConnected,
      assistantNote,
      isCallActive,
      cart,
      savedProducts,
      totalItems,
      totalAmount,
      activeMirrorProduct,
      statusMessage,
      currentUser,
      authModalOpen,
      neonStatus,
      refreshAuthStatus,
      loginWithNeon,
      registerWithNeon,
      updateUserProfile,
      toggleSavedProduct,
      isSavedProduct,
      rememberPurchasedProducts,
      logoutAccount,
      selectShoppingMode,
      connectRoom,
      sendWebRtcSignal,
      registerCallBridge,
      addToCart,
      updateQuantity,
      removeFromCart,
      acceptReplacement,
      rejectReplacement,
      isInCart,
      acceptMirrorProduct,
      dismissMirrorProduct,
      simulatePickerProduct,
      goToCheckout,
      returnFromCheckout,
      openFullCart,
      closeFullCart,
      resetSessionAfterOrder,
    ]
  );

  return createElement(ShoppingSessionContext.Provider, { value }, children);
}

export function useShoppingSession() {
  const ctx = useContext(ShoppingSessionContext);
  if (!ctx) {
    throw new Error('useShoppingSession debe usarse dentro de ShoppingSessionProvider');
  }
  return ctx;
}
