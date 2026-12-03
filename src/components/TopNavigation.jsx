import { Compass, Contrast, PackageCheck, ShoppingBag, ShoppingCart, User, Video } from 'lucide-react';
import { APP_NAME, formatCLP, SHOPPING_MODES } from '../constants/appConfig';
import { useShoppingSession } from '../hooks/useShoppingSession';

/**
 * Barra superior fija y permanente de CompraPaso pensada para adultos mayores:
 * 1) Controles claros de accesibilidad (tamaño de letra A / A+ / A++ y Alto contraste).
 * 2) Selector fijo de los 3 modos de compra siempre visible para elegir con tranquilidad:
 *    - Compra Guiada (paso a paso sin cámara, con Sofía y cursor animado)
 *    - Videollamada Guiada (en vivo con un asistente del supermercado)
 *    - Compra Rápida (productos básicos y catálogo simple)
 */
export function TopNavigation() {
  const {
    shoppingMode,
    selectShoppingMode,
    fontScale,
    setFontScale,
    highContrast,
    setHighContrast,
    totalItems,
    totalAmount,
    openFullCart,
    currentUser,
    setAuthModalOpen,
  } = useShoppingSession();

  const modes = [
    {
      id: SHOPPING_MODES.EASY_GUIDED,
      title: 'Compra Guiada',
      subtitle: 'Paso a paso sin cámara',
      icon: Compass,
    },
    {
      id: SHOPPING_MODES.VIDEO_CALL,
      title: 'Videollamada Guiada',
      subtitle: 'Con asistente en vivo',
      icon: Video,
    },
    {
      id: SHOPPING_MODES.QUICK_SOLO,
      title: 'Compra Rápida',
      subtitle: 'Tus básicos y catálogo',
      icon: ShoppingBag,
    },
  ];

  const fontSizes = [
    { id: 'normal', label: 'A', sr: 'Letra normal' },
    { id: 'large', label: 'A+', sr: 'Letra grande' },
    { id: 'xlarge', label: 'A++', sr: 'Letra muy grande' },
  ];

  return (
    <header className="w-full bg-white border-b-4 border-[#15803D] shadow-sm">
      {/* Franja superior de accesibilidad */}
      <div className="w-full bg-[#0F172A] text-white px-3 sm:px-6 py-2">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-sm sm:text-base font-bold text-slate-100">
              Tamaño de letra:
            </span>
            <div className="inline-flex gap-1.5" role="group" aria-label="Cambiar tamaño de letra">
              {fontSizes.map((item) => {
                const active = fontScale === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFontScale(item.id)}
                    aria-pressed={active}
                    className={`min-h-[42px] min-w-[44px] px-2.5 rounded-lg font-extrabold text-sm sm:text-base border-2 transition-colors ${
                      active
                        ? 'bg-amber-400 text-[#0F172A] border-amber-400'
                        : 'bg-slate-800 text-white border-slate-500 hover:bg-slate-700'
                    }`}
                  >
                    {item.label}
                    <span className="sr-only"> {item.sr}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setHighContrast(!highContrast)}
              aria-pressed={highContrast}
              className={`inline-flex items-center gap-2 min-h-[42px] px-3.5 rounded-lg font-extrabold text-sm sm:text-base border-2 transition-colors ${
                highContrast
                  ? 'bg-amber-400 text-[#0F172A] border-amber-400'
                  : 'bg-slate-800 text-white border-slate-500 hover:bg-slate-700'
              }`}
            >
              <Contrast className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{highContrast ? 'Contraste normal' : 'Alto contraste'}</span>
            </button>

            {currentUser?.role === 'picker' && (
              <a
                href={`/picker.html?sala=${encodeURIComponent(currentUser.defaultRoom || 'SAL-1001')}`}
                className="inline-flex items-center gap-2 min-h-[42px] px-3.5 rounded-lg font-extrabold text-sm sm:text-base bg-emerald-500 hover:bg-emerald-400 text-[#0F172A] border-2 border-emerald-300 transition-colors"
              >
                <PackageCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>Vista Picker</span>
              </a>
            )}

            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="inline-flex items-center gap-2 min-h-[42px] px-3.5 rounded-lg font-extrabold text-sm sm:text-base bg-slate-800 hover:bg-slate-700 text-white border-2 border-amber-300 transition-colors"
            >
              <User className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>
                {currentUser
                  ? `Mi cuenta: ${currentUser.fullName.split(' ')[0]}`
                  : 'Ingresar / Mi cuenta'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Marca + Resumen rápido de carro + Selector fijo de las 3 formas de comprar */}
      <div className="max-w-6xl mx-auto px-3 sm:px-6 py-3.5 flex flex-col gap-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              aria-hidden="true"
              className="w-12 h-12 rounded-2xl bg-[#15803D] text-white flex items-center justify-center shrink-0 shadow-sm"
            >
              <ShoppingCart className="w-7 h-7" />
            </div>
            <div>
              <strong className="block text-2xl font-extrabold text-[#0F172A] leading-tight">
                {APP_NAME}
              </strong>
              <span className="block text-base text-slate-700 font-bold leading-tight">
                Tu supermercado fácil y acompañado
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={openFullCart}
            className="inline-flex items-center justify-center gap-2.5 min-h-[56px] px-4 rounded-xl bg-green-50 hover:bg-green-100 text-[#0F172A] border-2 border-[#15803D] text-lg font-extrabold transition-colors"
          >
            <ShoppingCart className="w-6 h-6 text-[#15803D] shrink-0" aria-hidden="true" />
            <span>
              Tu carro: {totalItems} ({formatCLP(totalAmount)})
            </span>
          </button>
        </div>

        {/* Selector fijo y claro de los 3 modos */}
        <nav aria-label="Elegir cómo quieres comprar hoy" className="flex flex-col gap-1.5">
          <span className="text-base font-extrabold text-slate-700">
            Elige cómo prefieres comprar hoy (puedes cambiar en cualquier momento):
          </span>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {modes.map((mode) => {
              const Icon = mode.icon;
              const active = shoppingMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => selectShoppingMode(mode.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center gap-3 min-h-[64px] px-4 py-3 rounded-2xl border-2 text-left transition-colors ${
                    active
                      ? 'bg-[#15803D] text-white border-[#14532D] shadow-sm'
                      : 'bg-[#F8FAFC] hover:bg-green-50 text-[#0F172A] border-slate-400'
                  }`}
                >
                  <span
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                      active ? 'bg-white/20 text-white' : 'bg-white border border-slate-300 text-[#15803D]'
                    }`}
                  >
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-lg font-extrabold leading-tight">
                      {mode.title}
                    </span>
                    <span
                      className={`block text-sm sm:text-base font-bold leading-snug ${
                        active ? 'text-green-50' : 'text-slate-700'
                      }`}
                    >
                      {mode.subtitle}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </header>
  );
}
