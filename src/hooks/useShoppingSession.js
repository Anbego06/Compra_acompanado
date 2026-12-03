import { createContext, createElement, useContext, useMemo, useState, useCallback } from 'react';
import { AUTONOMY_LEVELS } from '../constants/appConfig';
import { MIRROR_DEMO_QUEUE } from '../data/products';

const ShoppingSessionContext = createContext(null);

/**
 * Proveedor centralizado del estado de compra para la Vista del Adulto Mayor.
 *
 * ============================================================================
 * GUÍA PARA CONEXIÓN EN TIEMPO REAL (Firebase Realtime Database / Socket.io)
 * ============================================================================
 * 1) Con Firebase Realtime Database:
 *    - En un `useEffect`, suscríbete a `ref(db, 'sessions/' + sessionId + '/activeMirrorProduct')`
 *      usando `onValue(...)` y actualiza `setActiveMirrorProduct(snapshot.val())`.
 *    - En `addToCart`, `updateQuantity`, `removeFromCart` y `dismissMirrorProduct`,
 *      escribe el nuevo estado en `set(ref(db, 'sessions/' + sessionId + '/cart'), nextCart)`
 *      y limpia `activeMirrorProduct` en la base de datos para que el asistente vea el avance.
 *
 * 2) Con Socket.io:
 *    - En un `useEffect`, escucha `socket.on('picker:show-product', (product) => setActiveMirrorProduct(product))`
 *      y `socket.on('picker:clear-product', () => setActiveMirrorProduct(null))`.
 *    - Emite `socket.emit('senior:cart-updated', nextCart)` cada vez que cambie el carro
 *      y `socket.emit('senior:call-ended-for-checkout')` al pasar a la pantalla de pago.
 * ============================================================================
 */
export function ShoppingSessionProvider({ children }) {
  // Nivel de autonomía actual: 'guided' (Compra 1), 'mixed' (Compra 2), 'autonomous' (Compra 3)
  const [autonomyLevel, setAutonomyLevel] = useState(AUTONOMY_LEVELS.GUIDED);

  // Pantalla activa dentro del flujo:
  // 'main' (vista según nivel), 'cart-full' (carro en Compra 3), 'checkout' (pago simulado)
  const [activeScreen, setActiveScreen] = useState('main');

  // En Compra 2 (Mixta), el usuario parte en favoritos y luego pasa a videollamada
  const [mixedPhase, setMixedPhase] = useState('favorites'); // 'favorites' | 'live-call'

  // En Compra 3 (Autónoma), el usuario puede abrir temporalmente la llamada de ayuda
  const [autonomousCallOpen, setAutonomousCallOpen] = useState(false);

  // Estado de la videollamada en vivo
  const [isCallActive, setIsCallActive] = useState(true);
  const [isMuted, setIsMuted] = useState(false);

  // Carro de compras: arreglo de { product, quantity }
  const [cart, setCart] = useState([]);

  // Producto actualmente enviado por el asistente ("Interfaz Espejo")
  // En producción llega desde Firebase / Socket.io; en demo se dispara con `simulatePickerProduct`
  const [activeMirrorProduct, setActiveMirrorProduct] = useState(MIRROR_DEMO_QUEUE[0]);
  const [mirrorQueueIndex, setMirrorQueueIndex] = useState(0);

  // Mensaje breve no invasivo para lectores de pantalla y confirmación visual tranquila
  const [statusMessage, setStatusMessage] = useState('');

  const addToCart = useCallback((product, quantityToAdd = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantityToAdd }
            : item
        );
      }
      return [...prev, { product, quantity: quantityToAdd }];
    });
    setStatusMessage(`Se agregó ${product.name} a tu carro.`);
  }, []);

  const updateQuantity = useCallback((productId, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((productId) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const isInCart = useCallback(
    (productId) => cart.some((item) => item.product.id === productId),
    [cart]
  );

  // Acciones de la Interfaz Espejo
  const acceptMirrorProduct = useCallback(
    (quantity) => {
      if (!activeMirrorProduct) return;
      addToCart(activeMirrorProduct, quantity);
      setActiveMirrorProduct(null);
    },
    [activeMirrorProduct, addToCart]
  );

  const dismissMirrorProduct = useCallback(() => {
    if (activeMirrorProduct) {
      setStatusMessage(`No agregaste ${activeMirrorProduct.name}.`);
    }
    setActiveMirrorProduct(null);
  }, [activeMirrorProduct]);

  // Botón de demo: simula que el asistente ("picker") muestra un nuevo producto en cámara
  const simulatePickerProduct = useCallback(() => {
    const nextIndex = (mirrorQueueIndex + 1) % MIRROR_DEMO_QUEUE.length;
    const nextProduct = MIRROR_DEMO_QUEUE[nextIndex];
    setMirrorQueueIndex(nextIndex);
    setActiveMirrorProduct(nextProduct);
    setActiveScreen('main');
    setIsCallActive(true);

    if (autonomyLevel === AUTONOMY_LEVELS.MIXED) {
      setMixedPhase('live-call');
    } else if (autonomyLevel === AUTONOMY_LEVELS.AUTONOMOUS) {
      setAutonomousCallOpen(true);
    } else if (autonomyLevel === AUTONOMY_LEVELS.EASY_GUIDED) {
      setAutonomyLevel(AUTONOMY_LEVELS.GUIDED);
    }

    setStatusMessage(`Tu asistente mostró en cámara: ${nextProduct.name}.`);
  }, [autonomyLevel, mirrorQueueIndex]);

  // Cambio entre los 3 niveles de autonomía desde la barra de demo
  const selectAutonomyLevel = useCallback((level) => {
    setAutonomyLevel(level);
    setActiveScreen('main');
    setStatusMessage('');

    if (level === AUTONOMY_LEVELS.GUIDED) {
      setIsCallActive(true);
      setAutonomousCallOpen(false);
    } else if (level === AUTONOMY_LEVELS.MIXED) {
      setMixedPhase('favorites');
      setActiveMirrorProduct(null);
      setAutonomousCallOpen(false);
    } else if (level === AUTONOMY_LEVELS.AUTONOMOUS) {
      setAutonomousCallOpen(false);
      setActiveMirrorProduct(null);
    } else if (level === AUTONOMY_LEVELS.EASY_GUIDED) {
      setIsCallActive(false);
      setAutonomousCallOpen(false);
      setActiveMirrorProduct(null);
    }
  }, []);

  // Compra 2: pasar de favoritos a videollamada manteniendo lo ya agregado
  const startCallFromFavorites = useCallback(() => {
    setMixedPhase('live-call');
    setIsCallActive(true);
    setActiveMirrorProduct(null);
    setStatusMessage('Llamada iniciada con tu asistente. Tus productos siguen en tu carro.');
  }, []);

  // Compra 3: abrir/cerrar llamada de apoyo opcional
  const openAutonomousHelpCall = useCallback(() => {
    setAutonomousCallOpen(true);
    setIsCallActive(true);
    setActiveScreen('main');
    setStatusMessage('Conectando con un asistente para resolver tus dudas.');
  }, []);

  const closeAutonomousHelpCall = useCallback(() => {
    setAutonomousCallOpen(false);
    setIsCallActive(false);
    setActiveMirrorProduct(null);
  }, []);

  // Finalizar llamada manualmente
  const endCall = useCallback(() => {
    setIsCallActive(false);
    setActiveMirrorProduct(null);
    if (autonomyLevel === AUTONOMY_LEVELS.AUTONOMOUS) {
      setAutonomousCallOpen(false);
    }
    setStatusMessage('La llamada ha finalizado.');
  }, [autonomyLevel]);

  const reconnectCall = useCallback(() => {
    setIsCallActive(true);
    setStatusMessage('Videollamada reconectada con tu asistente.');
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  // Ir a pago simulado: corta automáticamente la llamada por privacidad y seguridad
  const goToCheckout = useCallback(() => {
    setIsCallActive(false);
    setActiveMirrorProduct(null);
    setAutonomousCallOpen(false);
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

  const resetSessionAfterOrder = useCallback(() => {
    setCart([]);
    setActiveMirrorProduct(null);
    setActiveScreen('main');
    setMixedPhase('favorites');
    setAutonomousCallOpen(false);
    setIsCallActive(autonomyLevel === AUTONOMY_LEVELS.GUIDED);
    setStatusMessage('');
  }, [autonomyLevel]);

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
      autonomyLevel,
      activeScreen,
      mixedPhase,
      autonomousCallOpen,
      isCallActive,
      isMuted,
      cart,
      totalItems,
      totalAmount,
      activeMirrorProduct,
      statusMessage,
      addToCart,
      updateQuantity,
      removeFromCart,
      isInCart,
      acceptMirrorProduct,
      dismissMirrorProduct,
      simulatePickerProduct,
      selectAutonomyLevel,
      startCallFromFavorites,
      openAutonomousHelpCall,
      closeAutonomousHelpCall,
      endCall,
      reconnectCall,
      toggleMute,
      goToCheckout,
      returnFromCheckout,
      openFullCart,
      closeFullCart,
      resetSessionAfterOrder,
    }),
    [
      autonomyLevel,
      activeScreen,
      mixedPhase,
      autonomousCallOpen,
      isCallActive,
      isMuted,
      cart,
      totalItems,
      totalAmount,
      activeMirrorProduct,
      statusMessage,
      addToCart,
      updateQuantity,
      removeFromCart,
      isInCart,
      acceptMirrorProduct,
      dismissMirrorProduct,
      simulatePickerProduct,
      selectAutonomyLevel,
      startCallFromFavorites,
      openAutonomousHelpCall,
      closeAutonomousHelpCall,
      endCall,
      reconnectCall,
      toggleMute,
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
