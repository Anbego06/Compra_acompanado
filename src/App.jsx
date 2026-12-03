import { useEffect, useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { APP_NAME, formatCLP, SHOPPING_MODES } from './constants/appConfig';
import { FEATURED_CATALOG } from './data/products';
import { ShoppingSessionProvider, useShoppingSession } from './hooks/useShoppingSession';
import { TopNavigation } from './components/TopNavigation';
import { VideoStreamSlot } from './components/VideoStreamSlot';
import { MirrorProductCard } from './components/MirrorProductCard';
import { CartView } from './components/CartView';
import { AutonomousCatalog } from './components/AutonomousCatalog';
import { SimulatedCheckout } from './components/SimulatedCheckout';
import { EasyGuidedShop } from './components/EasyGuidedShop';
import { ProductVisual } from './components/ProductVisual';
import { AccountModal } from './components/AccountModal';

/**
 * Vista unificada de Videollamada Guiada:
 * - En celular: videollamada arriba + Interfaz Espejo / carro sincronizado abajo.
 * - En computador: videollamada a la izquierda + Interfaz Espejo / carro y pedidos rápidos a la derecha.
 */
function GuidedVideoCallView() {
  const {
    activeMirrorProduct,
    acceptMirrorProduct,
    dismissMirrorProduct,
    addToCart,
  } = useShoppingSession();

  const [quickQuery, setQuickQuery] = useState('');

  const quickProducts = useMemo(() => {
    const q = quickQuery.trim().toLowerCase();
    return FEATURED_CATALOG.filter(
      (p) => !q || p.name.toLowerCase().includes(q) || p.detail.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [quickQuery]);

  return (
    <main className="flex-1 bg-[#F8FAFC] px-4 sm:px-6 lg:px-8 py-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Columna izquierda (o superior en celular): Videollamada real con el asistente */}
        <div className="lg:col-span-6 lg:sticky lg:top-5">
          <VideoStreamSlot />
        </div>

        {/* Columna derecha (o inferior en celular): Interfaz Espejo + Carro sincronizado + Pedido rápido */}
        <div className="lg:col-span-6 flex flex-col gap-5">
          {activeMirrorProduct ? (
            <MirrorProductCard
              product={activeMirrorProduct}
              onAdd={acceptMirrorProduct}
              onDismiss={dismissMirrorProduct}
            />
          ) : (
            <>
              <CartView isGuidedMode />

              {/* Bloque claro para pedir productos al asistente desde la misma pantalla */}
              <section
                aria-labelledby="pedir-asistente-titulo"
                className="bg-white rounded-2xl border-2 border-slate-300 p-4 sm:p-5 flex flex-col gap-3.5"
              >
                <div>
                  <h2 id="pedir-asistente-titulo" className="text-xl font-extrabold text-[#0F172A]">
                    ¿Quieres pedirle otro producto a tu asistente?
                  </h2>
                  <p className="text-base sm:text-lg text-slate-700">
                    Toca <strong>Pedir</strong> y aparecerá al instante en la lista de tu asistente.
                  </p>
                </div>

                <div className="relative">
                  <Search
                    className="w-6 h-6 text-slate-600 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={quickQuery}
                    onChange={(e) => setQuickQuery(e.target.value)}
                    placeholder="Buscar producto (ej: leche, pan, manzanas)..."
                    aria-label="Buscar producto para pedir al asistente"
                    className="w-full min-h-[56px] pl-12 pr-4 rounded-xl border-2 border-slate-500 bg-[#F8FAFC] text-lg text-[#0F172A]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {quickProducts.map((product) => (
                    <article
                      key={product.id}
                      className="rounded-xl border-2 border-slate-300 bg-[#F8FAFC] p-3 flex flex-col justify-between gap-2.5"
                    >
                      <div className="flex items-center gap-3">
                        <ProductVisual
                          type={product.visualType}
                          emoji={product.emoji}
                          alt={product.name}
                          className="w-16 h-16"
                        />
                        <div className="min-w-0">
                          <h3 className="text-lg font-extrabold text-[#0F172A] leading-tight">
                            {product.name}
                          </h3>
                          <p className="text-lg font-extrabold text-[#15803D]">
                            {formatCLP(product.price)}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => addToCart(product, 1)}
                        className="inline-flex items-center justify-center gap-1.5 w-full min-h-[52px] px-3 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-base font-extrabold transition-colors"
                      >
                        <Plus className="w-5 h-5 shrink-0" aria-hidden="true" />
                        <span>Pedir producto</span>
                      </button>
                    </article>
                  ))}
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

function SeniorUnifiedShell() {
  const {
    shoppingMode,
    activeScreen,
    statusMessage,
    closeFullCart,
  } = useShoppingSession();

  useEffect(() => {
    document.title = `${APP_NAME} — Supermercado Fácil y Acompañado`;
  }, []);

  return (
    <div className="min-h-dvh w-full bg-slate-200 flex flex-col items-center">
      {/* Navegación fija y permanente con accesibilidad y los 3 modos claros */}
      <TopNavigation />

      {/* Contenedor responsivo: celular, tablet y computador */}
      <div className="w-full max-w-6xl mx-auto flex-1 bg-[#F8FAFC] text-[#0F172A] shadow-xl flex flex-col border-x border-slate-300">
        {/* Anuncios accesibles para lectores de pantalla */}
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {statusMessage}
        </div>

        {/* 1) Pantalla de pago simulado segura */}
        {activeScreen === 'checkout' && <SimulatedCheckout />}

        {/* 2) Pantalla de carro completo (al tocar "Tu carro" arriba o en móvil) */}
        {activeScreen === 'cart-full' && (
          <main className="flex-1 bg-[#F8FAFC] px-4 sm:px-6 lg:px-8 py-6">
            <div className="max-w-3xl mx-auto">
              <CartView
                showBackButton
                onBack={closeFullCart}
                isGuidedMode={shoppingMode === SHOPPING_MODES.VIDEO_CALL}
              />
            </div>
          </main>
        )}

        {/* 3) Los 3 modos fijos seleccionables */}
        {activeScreen === 'main' && shoppingMode === SHOPPING_MODES.EASY_GUIDED && (
          <EasyGuidedShop />
        )}

        {activeScreen === 'main' && shoppingMode === SHOPPING_MODES.VIDEO_CALL && (
          <GuidedVideoCallView />
        )}

        {activeScreen === 'main' && shoppingMode === SHOPPING_MODES.QUICK_SOLO && (
          <AutonomousCatalog />
        )}
      </div>

      {/* Modal opcional de cuenta / verificación de asistente Picker en Neon */}
      <AccountModal />
    </div>
  );
}

export default function App() {
  return (
    <ShoppingSessionProvider>
      <SeniorUnifiedShell />
    </ShoppingSessionProvider>
  );
}
