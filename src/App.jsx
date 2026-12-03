import { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { APP_NAME, AUTONOMY_LEVELS } from './constants/appConfig';
import { ShoppingSessionProvider, useShoppingSession } from './hooks/useShoppingSession';
import { DemoBar } from './components/DemoBar';
import { VideoStreamSlot } from './components/VideoStreamSlot';
import { MirrorProductCard } from './components/MirrorProductCard';
import { CartView } from './components/CartView';
import { FavoritesStep } from './components/FavoritesStep';
import { AutonomousCatalog } from './components/AutonomousCatalog';
import { SimulatedCheckout } from './components/SimulatedCheckout';
import { EasyGuidedShop } from './components/EasyGuidedShop';

function SeniorAppShell() {
  const {
    autonomyLevel,
    activeScreen,
    mixedPhase,
    autonomousCallOpen,
    activeMirrorProduct,
    statusMessage,
    acceptMirrorProduct,
    dismissMirrorProduct,
    closeFullCart,
    closeAutonomousHelpCall,
  } = useShoppingSession();

  useEffect(() => {
    document.title = `${APP_NAME} — Supermercado Accesible`;
  }, []);

  const isSplitLiveView =
    activeScreen === 'main' &&
    (autonomyLevel === AUTONOMY_LEVELS.GUIDED ||
      (autonomyLevel === AUTONOMY_LEVELS.MIXED && mixedPhase === 'live-call') ||
      (autonomyLevel === AUTONOMY_LEVELS.AUTONOMOUS && autonomousCallOpen));

  return (
    <div className="min-h-dvh w-full bg-slate-200 flex flex-col items-center">
      {/* Barra superior discreta exclusiva para demo de hackathon */}
      <DemoBar />

      {/* Contenedor responsivo: mobile-first y adaptado a tablet/computador (max-w-6xl) */}
      <div
        className={`w-full max-w-md md:max-w-3xl lg:max-w-6xl mx-auto bg-[#F8FAFC] text-[#0F172A] shadow-xl flex flex-col border-x border-slate-300 ${
          isSplitLiveView
            ? 'h-[calc(100dvh-86px)] md:h-[calc(100dvh-54px)] overflow-hidden'
            : 'min-h-[calc(100dvh-86px)] md:min-h-[calc(100dvh-54px)]'
        }`}
      >
        {/* Anuncios accesibles para lectores de pantalla sin pop-ups invasivos */}
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {statusMessage}
        </div>

        {/* 1) Pantalla de pago simulado */}
        {activeScreen === 'checkout' && <SimulatedCheckout />}

        {/* 2) Pantalla de carro completo (desde Compra 3 Autónoma) */}
        {activeScreen === 'cart-full' && (
          <main className="flex-1 bg-[#F8FAFC] px-4 sm:px-6 lg:px-8 py-6">
            <div className="max-w-3xl mx-auto">
              <CartView
                showBackButton
                onBack={closeFullCart}
                isGuidedMode={false}
              />
            </div>
          </main>
        )}

        {/* 3) Vista dividida en vivo:
               - Celular: 42% video arriba + 58% Interfaz Espejo/carro abajo
               - Computador (lg): 50% video izquierda + 50% Interfaz Espejo/carro derecha */}
        {isSplitLiveView && (
          <div className="flex-1 flex flex-col lg:grid lg:grid-cols-12 min-h-0 overflow-hidden">
            <div className="contents lg:block lg:col-span-6 lg:h-full lg:min-h-0">
              <VideoStreamSlot />
            </div>

            <main
              aria-label={
                activeMirrorProduct
                  ? 'Ficha de producto mostrado por tu asistente'
                  : 'Resumen de tu carro'
              }
              className="flex-1 lg:col-span-6 min-h-0 overflow-y-auto scroll-suave px-4 py-4 lg:p-6 bg-[#F8FAFC] flex flex-col gap-4"
            >
              {autonomyLevel === AUTONOMY_LEVELS.AUTONOMOUS && autonomousCallOpen && (
                <button
                  type="button"
                  onClick={closeAutonomousHelpCall}
                  className="inline-flex items-center justify-center gap-2 w-full min-h-[56px] px-4 rounded-xl bg-white hover:bg-slate-100 text-[#0F172A] border-2 border-[#0F172A] text-lg font-bold transition-colors shrink-0"
                >
                  <ArrowLeft className="w-6 h-6 shrink-0" aria-hidden="true" />
                  <span>Volver al catálogo sin video</span>
                </button>
              )}

              {activeMirrorProduct ? (
                <MirrorProductCard
                  product={activeMirrorProduct}
                  onAdd={acceptMirrorProduct}
                  onDismiss={dismissMirrorProduct}
                />
              ) : (
                <CartView isGuidedMode />
              )}
            </main>
          </div>
        )}

        {/* 4) Compra 2 (Mixta): selección previa de productos habituales */}
        {activeScreen === 'main' &&
          autonomyLevel === AUTONOMY_LEVELS.MIXED &&
          mixedPhase === 'favorites' && <FavoritesStep />}

        {/* 5) Compra 3 (Autónoma): catálogo simple de 6 productos */}
        {activeScreen === 'main' &&
          autonomyLevel === AUTONOMY_LEVELS.AUTONOMOUS &&
          !autonomousCallOpen && <AutonomousCatalog />}

        {/* 6) Compra Fácil (Sin cámara): 4 pasos guiados por Sofía con cursor animado y voz */}
        {activeScreen === 'main' &&
          autonomyLevel === AUTONOMY_LEVELS.EASY_GUIDED && <EasyGuidedShop />}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ShoppingSessionProvider>
      <SeniorAppShell />
    </ShoppingSessionProvider>
  );
}
