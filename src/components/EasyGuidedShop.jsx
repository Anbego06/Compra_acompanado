import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Banknote,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Hand,
  Home,
  Lock,
  Minus,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Store,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { APP_NAME, formatCLP } from '../constants/appConfig';
import {
  CATEGORIES,
  EXAMPLE_DELIVERY_PROFILE,
  FAVORITES_PRODUCTS,
  FEATURED_CATALOG,
} from '../data/products';
import { useShoppingSession } from '../hooks/useShoppingSession';
import { ProductVisual } from './ProductVisual';
import { GuidedCursorOverlay } from './GuidedCursorOverlay';

const STEP_LABELS = [
  { num: 1, label: 'Elegir productos' },
  { num: 2, label: 'Revisar carro' },
  { num: 3, label: 'Entrega' },
  { num: 4, label: 'Forma de pago' },
];

const TIME_SLOTS = [
  { id: 'morning', label: 'Mañana', range: '09:00 a 12:00 hrs' },
  { id: 'afternoon', label: 'Tarde', range: '14:00 a 17:00 hrs' },
  { id: 'evening', label: 'Final de tarde', range: '17:00 a 19:30 hrs' },
];

/**
 * Modo "Compra Fácil (Sin cámara)".
 * Flujo accesible paso a paso (1 a 4 + comprobante) acompañado por Sofía,
 * con lectura en voz alta en español y cursor animado que señala dónde presionar.
 */
export function EasyGuidedShop() {
  const {
    cart,
    savedProducts,
    currentUser,
    totalItems,
    totalAmount,
    addToCart,
    updateQuantity,
    removeFromCart,
    rememberPurchasedProducts,
    resetSessionAfterOrder,
  } = useShoppingSession();

  // Paso interno: 1 = elegir, 2 = carro, 3 = entrega, 4 = pago, 5 = compra exitosa
  const [step, setStep] = useState(1);

  // Filtros Paso 1
  const [activeCategory, setActiveCategory] = useState('todos');
  const [searchQuery, setSearchQuery] = useState('');

  // Datos Paso 3 (Entrega) — se autocompletan si el usuario inició sesión con su cuenta Neon
  const [deliveryMethod, setDeliveryMethod] = useState('delivery'); // 'delivery' | 'pickup'
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [timeSlot, setTimeSlot] = useState('Mañana (09:00 a 12:00 hrs)');
  const [deliveryError, setDeliveryError] = useState('');

  // Datos Paso 4 (Pago)
  const [paymentMethod, setPaymentMethod] = useState('Efectivo al recibir el pedido');
  const [demoCardFilled, setDemoCardFilled] = useState(false);

  useEffect(() => {
    if (!currentUser || currentUser.role !== 'cliente') return;
    if (currentUser.fullName) setCustomerName(currentUser.fullName);
    if (currentUser.phone) setCustomerPhone(currentUser.phone);
    if (currentUser.address) setCustomerAddress(currentUser.address);
    if (currentUser.deliveryMethod) setDeliveryMethod(currentUser.deliveryMethod);
    if (currentUser.timeSlot) setTimeSlot(currentUser.timeSlot);
    if (currentUser.paymentMethod) setPaymentMethod(currentUser.paymentMethod);
  }, [currentUser]);

  // Confirmación Paso 5
  const [orderCode, setOrderCode] = useState('');

  // Controles de accesibilidad y guía animada (cursor guiado desactivado al entrar)
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [animationsEnabled, setAnimationsEnabled] = useState(false);
  const [pointerActive, setPointerActive] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [feedbackBanner, setFeedbackBanner] = useState('');

  const feedbackTimerRef = useRef(null);
  const autoPointTimerRef = useRef(null);

  const speak = useCallback(
    (text, force = false) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      if (!force && !voiceEnabled) return;

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'es-CL';
      utterance.rate = 0.92;
      const voices = window.speechSynthesis.getVoices();
      const spanish =
        voices.find((v) => v.lang.toLowerCase().startsWith('es-cl')) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('es-419')) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('es'));
      if (spanish) utterance.voice = spanish;
      window.speechSynthesis.speak(utterance);
    },
    [voiceEnabled]
  );

  // Limpiar voz y temporizadores al desmontar
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
      if (autoPointTimerRef.current) window.clearTimeout(autoPointTimerRef.current);
    };
  }, []);

  const showFeedback = useCallback((msg) => {
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    setFeedbackBanner(msg);
    feedbackTimerRef.current = window.setTimeout(() => {
      setFeedbackBanner('');
    }, 3200);
  }, []);

  // Guía contextual inteligente de Sofía según el paso y lo que ya hizo el usuario
  const currentGuide = useMemo(() => {
    if (step === 1) {
      if (totalItems === 0) {
        return {
          pill: 'Paso 1 de 4 · Elegir productos',
          title: 'Agrega tu primer producto al carro',
          message:
            'Toca el botón verde "Agregar a mi carro" en cualquier producto, o usa "Cargar canasta básica" para practicar más rápido.',
          speakText:
            'Paso 1 de 4, elegir productos. Toca el botón verde Agregar a mi carro en cualquier producto que necesites.',
          targetSelector: '[data-easy-first-add="true"]',
          beaconLabel: 'Presiona aquí para agregar',
          cursorTag: 'Toca aquí',
          hintText: 'Toca el botón verde "Agregar a mi carro" para sumar este producto.',
        };
      }
      return {
        pill: 'Paso 1 de 4 · Elegir productos',
        title: `¡Muy bien! Ya llevas ${totalItems} ${totalItems === 1 ? 'producto' : 'productos'}`,
        message:
          'Puedes seguir sumando productos o tocar abajo el botón verde "Siguiente paso: Revisar mi carro".',
        speakText: `Muy bien, ya llevas ${totalItems} ${totalItems === 1 ? 'producto' : 'productos'}. Cuando termines de elegir, toca Siguiente paso, Revisar mi carro.`,
        targetSelector: '#easy-btn-next-2',
        beaconLabel: 'Toca aquí para avanzar',
        cursorTag: 'Siguiente paso',
        hintText: 'Cuando ya tengas tus productos, toca "Siguiente paso: Revisar mi carro".',
      };
    }

    if (step === 2) {
      if (totalItems === 0) {
        return {
          pill: 'Paso 2 de 4 · Revisar carro',
          title: 'Tu carro todavía está vacío',
          message: 'Toca "Volver a elegir productos" para agregar lo que necesitas comprar.',
          speakText: 'Tu carro está vacío. Toca Volver a elegir productos para sumar alimentos.',
          targetSelector: '#easy-btn-back-1-empty',
          beaconLabel: 'Volver a elegir',
          cursorTag: 'Toca aquí',
          hintText: 'Toca aquí para volver a los pasillos y agregar productos.',
        };
      }
      return {
        pill: 'Paso 2 de 4 · Revisar carro',
        title: 'Revisa que tu lista esté correcta',
        message:
          'Puedes sumar o quitar unidades. Si todo está bien, toca "Siguiente paso: Elegir entrega".',
        speakText:
          'Paso 2 de 4, revisar carro. Si tu lista está correcta, toca el botón verde Siguiente paso, Elegir entrega.',
        targetSelector: '#easy-btn-next-3',
        beaconLabel: 'Continuar a entrega',
        cursorTag: 'Siguiente paso',
        hintText: 'Si tu lista está lista, toca "Siguiente paso: Elegir entrega".',
      };
    }

    if (step === 3) {
      if (customerName.trim().length < 3) {
        return {
          pill: 'Paso 3 de 4 · Entrega',
          title: 'Completa dónde entregaremos tu pedido',
          message:
            'Para hacerlo más fácil, toca "Usar mis datos de ejemplo" o escribe tu nombre y dirección con calma.',
          speakText:
            'Paso 3 de 4, entrega. Puedes tocar el botón Usar mis datos de ejemplo para llenar el formulario con un solo clic.',
          targetSelector: '#easy-btn-fill-profile',
          beaconLabel: 'Llenar en 1 clic',
          cursorTag: 'Toca aquí',
          hintText: 'Toca "Usar mis datos de ejemplo" para llenar los campos automáticamente.',
        };
      }
      return {
        pill: 'Paso 3 de 4 · Entrega',
        title: '¡Perfecto! Tus datos ya están listos',
        message: 'Revisa el horario que prefieres y toca "Siguiente paso: Forma de pago".',
        speakText:
          'Excelente, tus datos ya están completos. Toca Siguiente paso, Forma de pago.',
        targetSelector: '#easy-btn-next-4',
        beaconLabel: 'Ir al último paso',
        cursorTag: 'Siguiente paso',
        hintText: 'Toca "Siguiente paso: Forma de pago" para pasar al último paso.',
      };
    }

    if (step === 4) {
      return {
        pill: 'Paso 4 de 4 · Forma de pago',
        title: 'Último paso: elige cómo pagar y confirma',
        message:
          'Ya está marcada la opción más simple: pagar en efectivo al recibir. Toca "Confirmar compra de prueba" para terminar.',
        speakText:
          'Último paso, forma de pago. Ya está seleccionado pagar en efectivo al recibir. Toca el botón verde Confirmar compra de prueba para finalizar.',
        targetSelector: '#easy-btn-confirm',
        beaconLabel: 'Toca aquí para terminar',
        cursorTag: 'Confirmar compra',
        hintText: 'Toca el botón verde "Confirmar compra de prueba" para completar tu compra.',
      };
    }

    return null;
  }, [step, totalItems, customerName]);

  const triggerPointer = useCallback(
    (withVoice = false) => {
      if (!currentGuide) return;
      setPointerActive(true);
      setReplayKey((k) => k + 1);
      if (withVoice && voiceEnabled) {
        speak(currentGuide.hintText, true);
      }
    },
    [currentGuide, voiceEnabled, speak]
  );

  // Activar la guía animada suavemente cada vez que cambia de paso
  useEffect(() => {
    if (autoPointTimerRef.current) window.clearTimeout(autoPointTimerRef.current);
    setPointerActive(false);

    if (step >= 1 && step <= 4) {
      if (voiceEnabled && currentGuide) {
        speak(currentGuide.speakText);
      }
      if (animationsEnabled) {
        autoPointTimerRef.current = window.setTimeout(() => {
          setPointerActive(true);
          setReplayKey((k) => k + 1);
        }, 550);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FEATURED_CATALOG.filter((p) => {
      const catOk = activeCategory === 'todos' || p.category === activeCategory;
      const searchOk =
        !q || p.name.toLowerCase().includes(q) || p.detail.toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [activeCategory, searchQuery]);

  const getProductQty = (id) => {
    const found = cart.find((item) => item.product.id === id);
    return found ? found.quantity : 0;
  };

  const handleAddProduct = (product) => {
    const wasEmpty = totalItems === 0;
    setPointerActive(false);
    addToCart(product, 1);
    showFeedback(`Agregaste ${product.name} a tu carro.`);

    if (wasEmpty && animationsEnabled) {
      if (autoPointTimerRef.current) window.clearTimeout(autoPointTimerRef.current);
      autoPointTimerRef.current = window.setTimeout(() => {
        setPointerActive(true);
        setReplayKey((k) => k + 1);
      }, 850);
    }
  };

  const handleLoadSampleBasket = () => {
    setPointerActive(false);
    const listToLoad = savedProducts && savedProducts.length > 0 ? savedProducts : FAVORITES_PRODUCTS;
    listToLoad.forEach((p) => addToCart(p, 1));
    showFeedback(
      currentUser
        ? `Se cargaron tus ${listToLoad.length} productos guardados en tu carro.`
        : `Se cargaron ${listToLoad.length} productos básicos en tu carro.`
    );
    if (voiceEnabled) {
      speak(
        `Listo, cargamos ${listToLoad.length} productos en tu carro. Ahora toca Siguiente paso, Revisar mi carro.`,
        true
      );
    }
    if (animationsEnabled) {
      if (autoPointTimerRef.current) window.clearTimeout(autoPointTimerRef.current);
      autoPointTimerRef.current = window.setTimeout(() => {
        setPointerActive(true);
        setReplayKey((k) => k + 1);
      }, 750);
    }
  };

  const handleFillExampleProfile = () => {
    setPointerActive(false);
    setCustomerName(EXAMPLE_DELIVERY_PROFILE.name);
    setCustomerPhone(EXAMPLE_DELIVERY_PROFILE.phone);
    setCustomerAddress(EXAMPLE_DELIVERY_PROFILE.address);
    setDeliveryError('');
    showFeedback('¡Listo! Completamos tus datos de ejemplo.');
    if (voiceEnabled) {
      speak('Listo, tus datos están completos. Ahora toca Siguiente paso, Forma de pago.', true);
    }
    if (animationsEnabled) {
      if (autoPointTimerRef.current) window.clearTimeout(autoPointTimerRef.current);
      autoPointTimerRef.current = window.setTimeout(() => {
        setPointerActive(true);
        setReplayKey((k) => k + 1);
      }, 650);
    }
  };

  const handleValidateAndGoStep4 = () => {
    setPointerActive(false);
    if (customerName.trim().length < 3) {
      setDeliveryError('Escribe tu nombre completo o toca "Usar mis datos de ejemplo".');
      return;
    }
    if (customerPhone.trim().length < 7) {
      setDeliveryError('Escribe un teléfono de contacto para avisarte cuando llegue el pedido.');
      return;
    }
    if (deliveryMethod === 'delivery' && customerAddress.trim().length < 5) {
      setDeliveryError('Escribe tu dirección o elige "Retiro en tienda".');
      return;
    }
    setDeliveryError('');
    setStep(4);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmPurchase = () => {
    setPointerActive(false);
    const code = `CP-${Math.floor(1000 + Math.random() * 9000)}`;
    setOrderCode(code);
    const purchasedIds = cart.map((item) => item.product.id);
    rememberPurchasedProducts(purchasedIds);
    setStep(5);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (voiceEnabled) {
      speak(
        `¡Felicitaciones ${customerName}! Completaste tu compra fácil número ${code} por un total de ${formatCLP(
          totalAmount
        )}.`,
        true
      );
    }
  };

  const handleStartNewEasyPurchase = () => {
    setPointerActive(false);
    resetSessionAfterOrder();
    setStep(1);
    setActiveCategory('todos');
    setSearchQuery('');
    setDeliveryError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleVoice = () => {
    const next = !voiceEnabled;
    setVoiceEnabled(next);
    if (!next && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    } else if (next && currentGuide) {
      speak(`Voz activada. ${currentGuide.speakText}`, true);
    }
  };

  const handleToggleAnimations = () => {
    const next = !animationsEnabled;
    setAnimationsEnabled(next);
    if (!next) {
      setPointerActive(false);
    } else if (step >= 1 && step <= 4) {
      setPointerActive(true);
      setReplayKey((k) => k + 1);
    }
  };

  const goStep = (target) => {
    setPointerActive(false);
    setStep(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex-1 flex flex-col bg-[#F8FAFC]">
      {/* Encabezado limpio con controles de voz y guía animada */}
      <header className="bg-white border-b-2 border-slate-300 px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-green-100 border-2 border-[#15803D] px-3 py-1 mb-1.5">
              <ShieldCheck className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
              <span className="text-base font-bold text-[#14532D]">
                {APP_NAME} · Compra Fácil sin cámara (Modo práctica)
              </span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-[#0F172A] leading-tight">
              Compra paso a paso con ayuda visual
            </h1>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleToggleVoice}
              aria-pressed={voiceEnabled}
              className={`inline-flex items-center justify-center gap-2 min-h-[56px] px-4 rounded-xl text-base sm:text-lg font-extrabold border-2 transition-colors ${
                voiceEnabled
                  ? 'bg-[#1E40AF] text-white border-[#1E40AF]'
                  : 'bg-white hover:bg-slate-100 text-[#0F172A] border-[#0F172A]'
              }`}
            >
              {voiceEnabled ? (
                <Volume2 className="w-6 h-6 shrink-0" aria-hidden="true" />
              ) : (
                <VolumeX className="w-6 h-6 shrink-0" aria-hidden="true" />
              )}
              <span>{voiceEnabled ? 'Voz activada' : 'Activar voz'}</span>
            </button>

            <button
              type="button"
              onClick={handleToggleAnimations}
              aria-pressed={animationsEnabled}
              className={`inline-flex items-center justify-center gap-2 min-h-[56px] px-4 rounded-xl text-base sm:text-lg font-extrabold border-2 transition-colors ${
                animationsEnabled
                  ? 'bg-amber-100 text-[#0F172A] border-amber-700'
                  : 'bg-white hover:bg-slate-100 text-[#0F172A] border-[#0F172A]'
              }`}
            >
              <Sparkles className="w-6 h-6 shrink-0 text-amber-800" aria-hidden="true" />
              <span>{animationsEnabled ? 'Cursor guía: Sí' : 'Cursor guía: No'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Indicador de 4 pasos (visible en pasos 1 a 4) */}
      {step >= 1 && step <= 4 && (
        <nav
          aria-label="Pasos de tu compra fácil"
          className="bg-slate-100 border-b-2 border-slate-300 px-4 sm:px-6 lg:px-8 py-3"
        >
          <ol className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            {STEP_LABELS.map((item) => {
              const isCurrent = step === item.num;
              const isDone = step > item.num;
              const canJump =
                item.num === 1 ||
                item.num === 2 ||
                (item.num === 3 && totalItems > 0) ||
                (item.num === 4 && totalItems > 0 && customerName.trim().length >= 3);

              return (
                <li key={item.num}>
                  <button
                    type="button"
                    disabled={!canJump}
                    onClick={() => canJump && goStep(item.num)}
                    aria-current={isCurrent ? 'step' : undefined}
                    className={`w-full min-h-[56px] px-3 py-2 rounded-xl border-2 flex items-center gap-2.5 text-left font-extrabold transition-colors disabled:opacity-60 ${
                      isCurrent
                        ? 'bg-green-50 border-[#15803D] text-[#0F172A] shadow-sm'
                        : isDone
                        ? 'bg-white border-[#15803D] text-[#0F172A]'
                        : 'bg-white border-slate-300 text-slate-700'
                    }`}
                  >
                    <span
                      className={`w-9 h-9 rounded-full flex items-center justify-center text-lg font-extrabold shrink-0 ${
                        isCurrent || isDone
                          ? 'bg-[#15803D] text-white'
                          : 'bg-slate-200 text-[#0F172A]'
                      }`}
                    >
                      {item.num}
                    </span>
                    <span className="text-base sm:text-lg leading-tight">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
      )}

      {/* Tarjeta de Sofía, tu guía paso a paso (sin cámara) */}
      {step >= 1 && step <= 4 && currentGuide && (
        <section
          aria-label="Guía paso a paso de Sofía"
          className="px-4 sm:px-6 lg:px-8 pt-4"
        >
          <div className="rounded-2xl bg-amber-50 border-[3px] border-amber-600 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center gap-4 shadow-sm">
            <div className="flex items-start gap-3.5 flex-1">
              <div
                aria-hidden="true"
                className="w-14 h-14 rounded-full bg-white border-2 border-[#15803D] shrink-0 overflow-hidden flex items-center justify-center"
              >
                <svg viewBox="0 0 64 64" className="w-full h-full">
                  <circle cx="32" cy="32" r="32" fill="#DCFCE7" />
                  <circle cx="32" cy="24" r="11" fill="#F2C6A0" />
                  <path d="M18 24c0-9 6-15 14-15s14 6 14 15c-2-5-6-7-14-7s-12 2-14 7Z" fill="#4B3621" />
                  <circle cx="28" cy="24" r="1.7" fill="#0F172A" />
                  <circle cx="36" cy="24" r="1.7" fill="#0F172A" />
                  <path d="M27 29c2 2.2 8 2.2 10 0" stroke="#991B1B" strokeWidth="2.2" strokeLinecap="round" fill="none" />
                  <path d="M14 55c2-11 9-16 18-16s16 5 18 16" fill="#15803D" />
                </svg>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="rounded-full bg-[#15803D] text-white px-3 py-0.5 text-sm font-extrabold">
                    {currentGuide.pill}
                  </span>
                  <span className="text-base font-bold text-slate-700">
                    Sofía, tu guía escrita y por voz
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] leading-tight">
                  {currentGuide.title}
                </h2>
                <p className="text-lg text-[#0F172A] mt-1 leading-snug">
                  {currentGuide.message}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-col gap-2.5 lg:min-w-[235px]">
              <button
                type="button"
                onClick={() => speak(currentGuide.speakText, true)}
                className="inline-flex items-center justify-center gap-2 min-h-[56px] px-4 rounded-xl bg-white hover:bg-slate-100 text-[#0F172A] border-2 border-[#0F172A] text-lg font-extrabold transition-colors"
              >
                <Volume2 className="w-6 h-6 shrink-0 text-[#1E40AF]" aria-hidden="true" />
                <span>Escuchar paso</span>
              </button>

              <button
                id="sofia-point-btn"
                type="button"
                onClick={() => triggerPointer(true)}
                className="inline-flex items-center justify-center gap-2 min-h-[56px] px-4 rounded-xl bg-[#1E40AF] hover:bg-[#1E3A8A] text-white text-lg font-extrabold transition-colors"
              >
                <Hand className="w-6 h-6 shrink-0" aria-hidden="true" />
                <span>Mostrar dónde tocar</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Aviso positivo suave no invasivo */}
      {feedbackBanner && (
        <div
          role="status"
          aria-live="polite"
          className="px-4 sm:px-6 lg:px-8 pt-3"
        >
          <div className="rounded-xl bg-[#15803D] text-white border-2 border-amber-300 px-4 py-3 flex items-center gap-2.5 text-lg font-extrabold shadow-sm">
            <CheckCircle2 className="w-6 h-6 shrink-0" aria-hidden="true" />
            <span>{feedbackBanner}</span>
          </div>
        </div>
      )}

      {/* ================= CONTENIDO DE CADA PASO ================= */}
      <main className="flex-1 px-4 sm:px-6 lg:px-8 py-5 flex flex-col gap-5">
        {/* ---------- PASO 1: ELEGIR PRODUCTOS ---------- */}
        {step === 1 && (
          <>
            {/* Buscador + Canasta sugerida */}
            <div className="bg-white rounded-2xl border-2 border-slate-300 p-4 sm:p-5 flex flex-col gap-4">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
                <div className="flex-1">
                  <label
                    htmlFor="easy-search-input"
                    className="block text-lg font-extrabold text-[#0F172A] mb-1.5"
                  >
                    Buscar un producto por nombre:
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Search
                        className="w-6 h-6 text-slate-600 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="easy-search-input"
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Ej: leche, pan, manzanas..."
                        className="w-full min-h-[56px] pl-12 pr-4 rounded-xl border-2 border-slate-500 bg-[#F8FAFC] text-lg text-[#0F172A] placeholder:text-slate-600"
                      />
                    </div>
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[56px] px-4 rounded-xl bg-white border-2 border-[#0F172A] text-[#0F172A] text-base font-bold"
                      >
                        <X className="w-5 h-5" aria-hidden="true" />
                        <span>Borrar</span>
                      </button>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleLoadSampleBasket}
                  className="inline-flex items-center justify-center gap-2 min-h-[56px] px-4 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1E40AF] border-2 border-[#1E40AF] text-lg font-extrabold transition-colors shrink-0"
                >
                  <ClipboardList className="w-6 h-6 shrink-0" aria-hidden="true" />
                  <span>{currentUser ? 'Cargar mis productos guardados' : 'Cargar canasta básica'}</span>
                </button>
              </div>

              {/* Pasillos en botones grandes */}
              <div>
                <span className="block text-lg font-extrabold text-[#0F172A] mb-2">
                  Pasillos del supermercado:
                </span>
                <div
                  className="grid grid-cols-2 lg:grid-cols-5 gap-2.5"
                  role="tablist"
                  aria-label="Pasillos del supermercado"
                >
                  {CATEGORIES.map((cat) => {
                    const active = activeCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveCategory(cat.id)}
                        className={`min-h-[56px] px-3.5 py-2 rounded-xl border-2 text-lg font-extrabold transition-colors ${
                          active
                            ? 'bg-[#15803D] text-white border-[#15803D]'
                            : 'bg-[#F8FAFC] hover:bg-slate-200 text-[#0F172A] border-slate-400'
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Grilla responsiva de productos */}
            {filteredProducts.length === 0 ? (
              <div className="bg-white rounded-2xl border-2 border-slate-300 p-8 text-center flex flex-col items-center gap-3">
                <p className="text-2xl font-extrabold text-[#0F172A]">
                  No encontramos productos con "{searchQuery}"
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveCategory('todos');
                  }}
                  className="inline-flex items-center justify-center gap-2 min-h-[56px] px-5 rounded-xl bg-[#15803D] text-white text-lg font-extrabold"
                >
                  Ver todos los productos
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredProducts.map((product, index) => {
                  const qty = getProductQty(product.id);
                  const isFirstAvailable = index === 0 && qty === 0;
                  return (
                    <article
                      key={product.id}
                      className={`bg-white rounded-2xl border-2 p-4 flex flex-col justify-between gap-4 shadow-sm ${
                        qty > 0 ? 'border-[#15803D] bg-green-50/30' : 'border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <ProductVisual
                          type={product.visualType}
                          emoji={product.emoji}
                          alt={product.name}
                          className="w-24 h-24"
                        />
                        <div className="min-w-0 flex-1">
                          <h3 className="text-2xl font-extrabold text-[#0F172A] leading-tight">
                            {product.name}
                          </h3>
                          <p className="text-lg text-slate-700 mt-0.5 leading-snug">
                            {product.detail}
                          </p>
                          <p className="text-3xl font-extrabold text-[#15803D] mt-1">
                            {formatCLP(product.price)}
                          </p>
                        </div>
                      </div>

                      {qty === 0 ? (
                        <button
                          type="button"
                          data-easy-first-add={isFirstAvailable ? 'true' : undefined}
                          onClick={() => handleAddProduct(product)}
                          className="inline-flex items-center justify-center gap-2 w-full min-h-[58px] px-4 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-xl font-extrabold transition-colors"
                        >
                          <Plus className="w-6 h-6 shrink-0" aria-hidden="true" />
                          <span>Agregar a mi carro</span>
                        </button>
                      ) : (
                        <div className="flex flex-col gap-2">
                          <div className="rounded-xl bg-green-100 border-2 border-[#15803D] px-3 py-1.5 text-center text-lg font-extrabold text-[#14532D]">
                            En tu carro: {qty} {qty === 1 ? 'unidad' : 'unidades'}
                          </div>
                          <div className="grid grid-cols-2 gap-2.5">
                            <button
                              type="button"
                              onClick={() => updateQuantity(product.id, -1)}
                              className="inline-flex items-center justify-center gap-1.5 min-h-[56px] px-3 rounded-xl bg-white hover:bg-slate-100 text-[#0F172A] border-2 border-[#0F172A] text-lg font-bold transition-colors"
                            >
                              <Minus className="w-5 h-5 shrink-0" aria-hidden="true" />
                              <span>Quitar 1</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleAddProduct(product)}
                              className="inline-flex items-center justify-center gap-1.5 min-h-[56px] px-3 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-lg font-bold transition-colors"
                            >
                              <Plus className="w-5 h-5 shrink-0" aria-hidden="true" />
                              <span>Sumar 1</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}

            {/* Barra inferior fija para avanzar al Paso 2 sin perderse */}
            <div className="sticky bottom-3 z-20 rounded-2xl bg-white border-[3px] border-[#15803D] shadow-lg px-4 sm:px-6 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div className="flex items-baseline justify-between md:flex-col md:items-start gap-1">
                <span className="text-lg font-bold text-[#0F172A]">
                  Llevas {totalItems} {totalItems === 1 ? 'producto' : 'productos'} en tu carro
                </span>
                <span className="text-2xl font-extrabold text-[#15803D]">
                  Total: {formatCLP(totalAmount)}
                </span>
              </div>

              <button
                id="easy-btn-next-2"
                type="button"
                onClick={() => {
                  if (totalItems === 0) {
                    triggerPointer(true);
                    return;
                  }
                  goStep(2);
                }}
                className="inline-flex items-center justify-center gap-2.5 w-full md:w-auto min-h-[60px] px-6 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-xl font-extrabold transition-colors"
              >
                <span>Siguiente paso: Revisar mi carro</span>
                <ArrowRight className="w-6 h-6 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </>
        )}

        {/* ---------- PASO 2: REVISAR CARRO ---------- */}
        {step === 2 && (
          <>
            {cart.length === 0 ? (
              <div className="bg-white rounded-2xl border-2 border-slate-300 p-8 text-center flex flex-col items-center gap-4 max-w-2xl mx-auto w-full">
                <ShoppingCart className="w-14 h-14 text-slate-600" aria-hidden="true" />
                <h2 className="text-2xl font-extrabold text-[#0F172A]">
                  Tu carro todavía está vacío
                </h2>
                <p className="text-lg text-slate-700">
                  Primero agrega al menos un producto para poder continuar.
                </p>
                <button
                  id="easy-btn-back-1-empty"
                  type="button"
                  onClick={() => goStep(1)}
                  className="inline-flex items-center justify-center gap-2 min-h-[60px] px-6 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-xl font-extrabold"
                >
                  <ArrowLeft className="w-6 h-6" aria-hidden="true" />
                  <span>Volver a elegir productos</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <section className="lg:col-span-7 flex flex-col gap-3">
                  <h2 className="text-2xl font-extrabold text-[#0F172A]">
                    Tu carro ({totalItems} {totalItems === 1 ? 'producto' : 'productos'})
                  </h2>
                  <ul className="flex flex-col gap-3">
                    {cart.map(({ product, quantity }) => (
                      <li
                        key={product.id}
                        className="bg-white rounded-2xl border-2 border-slate-300 p-4 flex flex-col gap-3"
                      >
                        <div className="flex items-center gap-4">
                          <ProductVisual
                            type={product.visualType}
                            emoji={product.emoji}
                            alt={product.name}
                            className="w-20 h-20"
                          />
                          <div className="min-w-0 flex-1">
                            <h3 className="text-xl font-extrabold text-[#0F172A]">
                              {product.name}
                            </h3>
                            <p className="text-lg text-slate-700">
                              {quantity} {quantity === 1 ? 'unidad' : 'unidades'} × {formatCLP(product.price)}
                            </p>
                            <p className="text-2xl font-extrabold text-[#15803D] mt-0.5">
                              Subtotal: {formatCLP(product.price * quantity)}
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200">
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, -1)}
                            className="inline-flex items-center justify-center gap-1 min-h-[56px] px-2 rounded-xl bg-[#F8FAFC] hover:bg-slate-200 text-[#0F172A] border-2 border-[#0F172A] text-base font-bold"
                          >
                            <Minus className="w-5 h-5" aria-hidden="true" />
                            <span>Quitar 1</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, 1)}
                            className="inline-flex items-center justify-center gap-1 min-h-[56px] px-2 rounded-xl bg-[#F8FAFC] hover:bg-slate-200 text-[#0F172A] border-2 border-[#0F172A] text-base font-bold"
                          >
                            <Plus className="w-5 h-5" aria-hidden="true" />
                            <span>Sumar 1</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => removeFromCart(product.id)}
                            className="inline-flex items-center justify-center gap-1 min-h-[56px] px-2 rounded-xl bg-red-50 hover:bg-red-100 text-[#B91C1C] border-2 border-[#B91C1C] text-base font-bold"
                          >
                            <Trash2 className="w-5 h-5" aria-hidden="true" />
                            <span>Quitar</span>
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>

                <aside className="lg:col-span-5 lg:sticky lg:top-5 bg-white rounded-2xl border-2 border-[#15803D] p-5 flex flex-col gap-4 shadow-sm">
                  <h2 className="text-2xl font-extrabold text-[#0F172A]">Resumen del pedido</h2>
                  <dl className="flex flex-col gap-2.5 text-lg">
                    <div className="flex justify-between">
                      <dt className="text-slate-700 font-bold">Productos:</dt>
                      <dd className="font-extrabold text-[#0F172A]">{totalItems}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-700 font-bold">Despacho:</dt>
                      <dd className="font-extrabold text-[#15803D]">Gratis</dd>
                    </div>
                    <div className="flex justify-between items-baseline border-t-2 border-slate-200 pt-3">
                      <dt className="text-xl font-extrabold text-[#0F172A]">Total estimado:</dt>
                      <dd className="text-3xl font-extrabold text-[#15803D]">
                        {formatCLP(totalAmount)}
                      </dd>
                    </div>
                  </dl>

                  <div className="flex flex-col gap-3 pt-1">
                    <button
                      id="easy-btn-next-3"
                      type="button"
                      onClick={() => goStep(3)}
                      className="inline-flex items-center justify-center gap-2 w-full min-h-[60px] px-5 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-xl font-extrabold"
                    >
                      <span>Siguiente paso: Elegir entrega</span>
                      <ArrowRight className="w-6 h-6 shrink-0" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => goStep(1)}
                      className="inline-flex items-center justify-center gap-2 w-full min-h-[56px] px-5 rounded-xl bg-white hover:bg-slate-100 text-[#0F172A] border-2 border-[#0F172A] text-lg font-bold"
                    >
                      <ArrowLeft className="w-6 h-6 shrink-0" aria-hidden="true" />
                      <span>Volver y agregar más</span>
                    </button>
                  </div>
                </aside>
              </div>
            )}
          </>
        )}

        {/* ---------- PASO 3: DATOS DE ENTREGA ---------- */}
        {step === 3 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 flex flex-col gap-4">
              {deliveryError && (
                <div
                  role="alert"
                  className="rounded-2xl bg-red-50 border-2 border-[#B91C1C] p-4 flex items-start gap-3"
                >
                  <AlertTriangle className="w-7 h-7 text-[#B91C1C] shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="text-lg font-extrabold text-[#0F172A]">{deliveryError}</p>
                </div>
              )}

              {/* Aviso si ya vienen cargados desde la cuenta de usuario en Neon */}
              {currentUser && currentUser.role === 'cliente' && (
                <div className="rounded-2xl bg-green-50 border-2 border-[#15803D] p-4 flex items-center gap-3">
                  <CheckCircle2 className="w-7 h-7 text-[#15803D] shrink-0" aria-hidden="true" />
                  <p className="text-lg font-extrabold text-[#14532D]">
                    Tus datos de compra ya fueron cargados automáticamente desde tu cuenta ({currentUser.fullName}).
                  </p>
                </div>
              )}

              {/* Atajo amable para llenar en 1 clic */}
              <div className="rounded-2xl bg-blue-50 border-2 border-[#1E40AF] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-lg font-extrabold text-[#0F172A]">
                    ¿Quieres practicar más rápido?
                  </p>
                  <p className="text-base text-slate-700 font-bold">
                    Completa datos ficticios de ejemplo con un solo toque.
                  </p>
                </div>
                <button
                  id="easy-btn-fill-profile"
                  type="button"
                  onClick={handleFillExampleProfile}
                  className="inline-flex items-center justify-center gap-2 min-h-[56px] px-4 rounded-xl bg-[#1E40AF] hover:bg-[#1E3A8A] text-white text-lg font-extrabold shrink-0"
                >
                  <Sparkles className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>Usar mis datos de ejemplo</span>
                </button>
              </div>

              {/* Tipo de entrega */}
              <fieldset className="bg-white rounded-2xl border-2 border-slate-300 p-4 sm:p-5 flex flex-col gap-3">
                <legend className="text-xl font-extrabold text-[#0F172A] px-1">
                  1. ¿Cómo quieres recibir tu pedido?
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label
                    className={`flex items-center gap-3 min-h-[64px] p-4 rounded-xl border-2 cursor-pointer ${
                      deliveryMethod === 'delivery'
                        ? 'bg-green-50 border-[#15803D]'
                        : 'bg-[#F8FAFC] border-slate-400'
                    }`}
                  >
                    <input
                      type="radio"
                      name="easyDelivery"
                      checked={deliveryMethod === 'delivery'}
                      onChange={() => setDeliveryMethod('delivery')}
                      className="w-6 h-6 accent-[#15803D] shrink-0"
                    />
                    <Home className="w-6 h-6 text-[#15803D] shrink-0" aria-hidden="true" />
                    <span className="text-lg font-extrabold text-[#0F172A]">Despacho a domicilio</span>
                  </label>

                  <label
                    className={`flex items-center gap-3 min-h-[64px] p-4 rounded-xl border-2 cursor-pointer ${
                      deliveryMethod === 'pickup'
                        ? 'bg-green-50 border-[#15803D]'
                        : 'bg-[#F8FAFC] border-slate-400'
                    }`}
                  >
                    <input
                      type="radio"
                      name="easyDelivery"
                      checked={deliveryMethod === 'pickup'}
                      onChange={() => setDeliveryMethod('pickup')}
                      className="w-6 h-6 accent-[#15803D] shrink-0"
                    />
                    <Store className="w-6 h-6 text-[#1E40AF] shrink-0" aria-hidden="true" />
                    <span className="text-lg font-extrabold text-[#0F172A]">Retiro en tienda</span>
                  </label>
                </div>
              </fieldset>

              {/* Campos grandes y claros */}
              <div className="bg-white rounded-2xl border-2 border-slate-300 p-4 sm:p-5 flex flex-col gap-4">
                <h2 className="text-xl font-extrabold text-[#0F172A]">
                  2. Tus datos de contacto
                </h2>
                <div>
                  <label htmlFor="easy-name" className="block text-lg font-extrabold text-[#0F172A] mb-1">
                    Nombre completo
                  </label>
                  <input
                    id="easy-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ejemplo: Rosa Morales Pérez"
                    className="w-full min-h-[56px] px-4 rounded-xl border-2 border-slate-500 bg-[#F8FAFC] text-lg text-[#0F172A]"
                  />
                </div>

                <div>
                  <label htmlFor="easy-phone" className="block text-lg font-extrabold text-[#0F172A] mb-1">
                    Teléfono de contacto
                  </label>
                  <input
                    id="easy-phone"
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Ejemplo: +56 9 8765 4321"
                    className="w-full min-h-[56px] px-4 rounded-xl border-2 border-slate-500 bg-[#F8FAFC] text-lg text-[#0F172A]"
                  />
                </div>

                {deliveryMethod === 'delivery' ? (
                  <div>
                    <label htmlFor="easy-address" className="block text-lg font-extrabold text-[#0F172A] mb-1">
                      Dirección de entrega
                    </label>
                    <input
                      id="easy-address"
                      type="text"
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      placeholder="Ejemplo: Avenida Los Aromos 452, Providencia"
                      className="w-full min-h-[56px] px-4 rounded-xl border-2 border-slate-500 bg-[#F8FAFC] text-lg text-[#0F172A]"
                    />
                  </div>
                ) : (
                  <p className="rounded-xl bg-green-50 border-2 border-[#15803D] p-3.5 text-lg font-bold text-[#0F172A]">
                    Retiro en Sucursal Central: Av. Principal 1230 (caja preferencial sin escaleras).
                  </p>
                )}
              </div>

              {/* Horario */}
              <fieldset className="bg-white rounded-2xl border-2 border-slate-300 p-4 sm:p-5 flex flex-col gap-3">
                <legend className="text-xl font-extrabold text-[#0F172A] px-1">
                  3. Elige el horario que más te acomode
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {TIME_SLOTS.map((slot) => {
                    const value = `${slot.label} (${slot.range})`;
                    const selected = timeSlot === value;
                    return (
                      <label
                        key={slot.id}
                        className={`flex items-start gap-3 min-h-[64px] p-3.5 rounded-xl border-2 cursor-pointer ${
                          selected
                            ? 'bg-green-50 border-[#15803D]'
                            : 'bg-[#F8FAFC] border-slate-400'
                        }`}
                      >
                        <input
                          type="radio"
                          name="easyTimeSlot"
                          checked={selected}
                          onChange={() => setTimeSlot(value)}
                          className="w-5 h-5 mt-1 accent-[#15803D] shrink-0"
                        />
                        <span>
                          <span className="block text-lg font-extrabold text-[#0F172A]">
                            {slot.label}
                          </span>
                          <span className="block text-base text-slate-700 font-bold">
                            {slot.range}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            </div>

            <aside className="lg:col-span-5 lg:sticky lg:top-5 bg-white rounded-2xl border-2 border-[#15803D] p-5 flex flex-col gap-4 shadow-sm">
              <h2 className="text-2xl font-extrabold text-[#0F172A]">Tu pedido</h2>
              <div className="flex justify-between items-baseline text-lg">
                <span className="font-bold text-slate-700">
                  {totalItems} {totalItems === 1 ? 'producto' : 'productos'}
                </span>
                <span className="text-3xl font-extrabold text-[#15803D]">
                  {formatCLP(totalAmount)}
                </span>
              </div>
              <div className="flex flex-col gap-3">
                <button
                  id="easy-btn-next-4"
                  type="button"
                  onClick={handleValidateAndGoStep4}
                  className="inline-flex items-center justify-center gap-2 w-full min-h-[60px] px-5 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-xl font-extrabold"
                >
                  <span>Siguiente paso: Forma de pago</span>
                  <ArrowRight className="w-6 h-6 shrink-0" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => goStep(2)}
                  className="inline-flex items-center justify-center gap-2 w-full min-h-[56px] px-5 rounded-xl bg-white hover:bg-slate-100 text-[#0F172A] border-2 border-[#0F172A] text-lg font-bold"
                >
                  <ArrowLeft className="w-6 h-6 shrink-0" aria-hidden="true" />
                  <span>Volver a revisar carro</span>
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* ---------- PASO 4: FORMA DE PAGO DE PRÁCTICA ---------- */}
        {step === 4 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 flex flex-col gap-4">
              <fieldset className="bg-white rounded-2xl border-2 border-slate-300 p-4 sm:p-5 flex flex-col gap-3">
                <legend className="text-xl font-extrabold text-[#0F172A] px-1">
                  Elige cómo deseas pagar
                </legend>

                {[
                  {
                    value: 'Efectivo al recibir el pedido',
                    title: 'Pagar en efectivo al recibir (Más fácil)',
                    desc: 'No necesitas ingresar claves ni tarjetas aquí.',
                    icon: Banknote,
                  },
                  {
                    value: 'Tarjeta en máquina al recibir',
                    title: 'Pagar con tarjeta al recibir (máquina portátil)',
                    desc: 'El repartidor lleva la máquina hasta tu casa.',
                    icon: CreditCard,
                  },
                  {
                    value: 'Tarjeta ficticia de práctica',
                    title: 'Practicar pago con tarjeta de prueba',
                    desc: 'Usa una tarjeta ficticia sin cobrar dinero real.',
                    icon: CreditCard,
                  },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const checked = paymentMethod === opt.value;
                  return (
                    <label
                      key={opt.value}
                      className={`flex items-start gap-3.5 min-h-[64px] p-4 rounded-xl border-2 cursor-pointer ${
                        checked
                          ? 'bg-green-50 border-[#15803D]'
                          : 'bg-[#F8FAFC] border-slate-400'
                      }`}
                    >
                      <input
                        type="radio"
                        name="easyPayment"
                        checked={checked}
                        onChange={() => setPaymentMethod(opt.value)}
                        className="w-6 h-6 mt-1 accent-[#15803D] shrink-0"
                      />
                      <Icon className="w-7 h-7 text-[#15803D] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>
                        <span className="block text-xl font-extrabold text-[#0F172A]">
                          {opt.title}
                        </span>
                        <span className="block text-base text-slate-700 font-bold">
                          {opt.desc}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </fieldset>

              {paymentMethod === 'Tarjeta ficticia de práctica' && (
                <div className="rounded-2xl bg-blue-50 border-2 border-[#1E40AF] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-lg font-extrabold text-[#0F172A]">
                      Tarjeta ficticia de aprendizaje
                    </p>
                    <p className="text-base font-bold text-slate-700">
                      {demoCardFilled
                        ? 'Tarjeta de prueba lista: 4000 **** **** 9010 (sin cobro real).'
                        : 'Toca el botón para cargar una tarjeta de prueba segura.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setDemoCardFilled(true);
                      showFeedback('Tarjeta ficticia lista para practicar.');
                    }}
                    className="inline-flex items-center justify-center gap-2 min-h-[56px] px-4 rounded-xl bg-[#1E40AF] text-white text-lg font-extrabold shrink-0"
                  >
                    <span>{demoCardFilled ? 'Tarjeta lista ✓' : 'Cargar tarjeta de prueba'}</span>
                  </button>
                </div>
              )}

              {/* Consejo educativo antifraude */}
              <div className="rounded-2xl bg-amber-50 border-2 border-amber-700 p-4 flex items-start gap-3">
                <Lock className="w-7 h-7 text-amber-900 shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-lg font-bold text-[#0F172A] leading-snug">
                  <strong>Consejo de seguridad:</strong> Nunca dictes tus claves por teléfono ni compartas códigos de tu banco.
                </p>
              </div>
            </div>

            <aside className="lg:col-span-5 lg:sticky lg:top-5 bg-white rounded-2xl border-2 border-[#15803D] p-5 flex flex-col gap-4 shadow-sm">
              <h2 className="text-2xl font-extrabold text-[#0F172A]">Confirmación final</h2>
              <dl className="flex flex-col gap-2 text-lg border-b-2 border-slate-200 pb-3">
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-700 font-bold">Recibe:</dt>
                  <dd className="font-extrabold text-[#0F172A] text-right">{customerName}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-700 font-bold">Entrega:</dt>
                  <dd className="font-extrabold text-[#0F172A] text-right">
                    {deliveryMethod === 'delivery' ? 'Despacho a domicilio' : 'Retiro en tienda'}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-700 font-bold">Horario:</dt>
                  <dd className="font-extrabold text-[#0F172A] text-right">{timeSlot}</dd>
                </div>
              </dl>

              <div className="flex justify-between items-baseline">
                <span className="text-xl font-extrabold text-[#0F172A]">Total a pagar:</span>
                <span className="text-3xl font-extrabold text-[#15803D]">
                  {formatCLP(totalAmount)}
                </span>
              </div>

              <div className="flex flex-col gap-3">
                <button
                  id="easy-btn-confirm"
                  type="button"
                  onClick={handleConfirmPurchase}
                  className="inline-flex items-center justify-center gap-2.5 w-full min-h-[64px] px-5 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-xl font-extrabold shadow-sm"
                >
                  <CheckCircle2 className="w-6 h-6 shrink-0" aria-hidden="true" />
                  <span>Confirmar compra de prueba</span>
                </button>
                <button
                  type="button"
                  onClick={() => goStep(3)}
                  className="inline-flex items-center justify-center gap-2 w-full min-h-[56px] px-5 rounded-xl bg-white hover:bg-slate-100 text-[#0F172A] border-2 border-[#0F172A] text-lg font-bold"
                >
                  <ArrowLeft className="w-6 h-6 shrink-0" aria-hidden="true" />
                  <span>Volver a entrega</span>
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* ---------- PASO 5: COMPRA EXITOSA ---------- */}
        {step === 5 && (
          <section
            aria-label="Comprobante de compra fácil exitosa"
            className="max-w-2xl mx-auto w-full bg-white rounded-2xl border-2 border-[#15803D] p-6 sm:p-8 flex flex-col gap-5 shadow-sm"
          >
            <div className="flex flex-col items-center text-center gap-2">
              <div className="w-20 h-20 rounded-full bg-green-100 border-2 border-[#15803D] flex items-center justify-center">
                <CheckCircle2 className="w-12 h-12 text-[#15803D]" aria-hidden="true" />
              </div>
              <h2 className="text-3xl font-extrabold text-[#15803D]">
                ¡Compra exitosa!
              </h2>
              <p className="text-lg text-[#0F172A]">
                Completaste todos los pasos sin cámara y con total tranquilidad.
              </p>
            </div>

            <div className="rounded-xl bg-green-50 border-2 border-[#15803D] p-4 text-center">
              <span className="block text-base font-bold text-slate-700">
                Número de pedido ficticio
              </span>
              <span className="block text-3xl font-extrabold text-[#0F172A] mt-1">
                {orderCode}
              </span>
            </div>

            <dl className="flex flex-col gap-2.5 text-lg border-t-2 border-slate-200 pt-4">
              <div className="flex justify-between gap-2">
                <dt className="text-slate-700 font-bold">Cliente:</dt>
                <dd className="font-extrabold text-[#0F172A] text-right">{customerName}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-700 font-bold">Entrega:</dt>
                <dd className="font-extrabold text-[#0F172A] text-right">
                  {deliveryMethod === 'delivery'
                    ? `Despacho: ${customerAddress}`
                    : 'Retiro en Sucursal Central'}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-700 font-bold">Horario:</dt>
                <dd className="font-extrabold text-[#0F172A] text-right">{timeSlot}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-700 font-bold">Forma de pago:</dt>
                <dd className="font-extrabold text-[#0F172A] text-right">{paymentMethod}</dd>
              </div>
              <div className="flex justify-between gap-2 border-t-2 border-slate-200 pt-3">
                <dt className="text-xl font-extrabold text-[#0F172A]">Total de práctica:</dt>
                <dd className="text-2xl font-extrabold text-[#15803D]">
                  {formatCLP(totalAmount)}
                </dd>
              </div>
            </dl>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() =>
                  speak(
                    `Comprobante ficticio número ${orderCode}. Cliente ${customerName}. Total ${formatCLP(
                      totalAmount
                    )}. Forma de pago ${paymentMethod}. Horario ${timeSlot}.`,
                    true
                  )
                }
                className="inline-flex items-center justify-center gap-2 min-h-[60px] px-4 rounded-xl bg-white hover:bg-slate-100 text-[#0F172A] border-2 border-[#0F172A] text-lg font-extrabold"
              >
                <Volume2 className="w-6 h-6 shrink-0 text-[#1E40AF]" aria-hidden="true" />
                <span>Escuchar comprobante</span>
              </button>

              <button
                type="button"
                onClick={handleStartNewEasyPurchase}
                className="inline-flex items-center justify-center gap-2 min-h-[60px] px-4 rounded-xl bg-[#1E40AF] hover:bg-[#1E3A8A] text-white text-lg font-extrabold"
              >
                <RotateCcw className="w-6 h-6 shrink-0" aria-hidden="true" />
                <span>Hacer otra compra</span>
              </button>
            </div>
          </section>
        )}
      </main>

      {/* Capa del cursor animado guiado */}
      {step >= 1 && step <= 4 && currentGuide && (
        <GuidedCursorOverlay
          active={pointerActive}
          animationsEnabled={animationsEnabled}
          targetSelector={currentGuide.targetSelector}
          startSelector="#sofia-point-btn"
          beaconLabel={currentGuide.beaconLabel}
          cursorTag={currentGuide.cursorTag}
          hintText={currentGuide.hintText}
          replayKey={replayKey}
          onDismiss={() => setPointerActive(false)}
          onReplay={() => setReplayKey((k) => k + 1)}
        />
      )}
    </div>
  );
}
