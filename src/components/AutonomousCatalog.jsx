import { Minus, PhoneCall, Plus, ShoppingCart, Store } from 'lucide-react';
import { APP_NAME, formatCLP } from '../constants/appConfig';
import { AUTONOMOUS_CATALOG } from '../data/products';
import { useShoppingSession } from '../hooks/useShoppingSession';
import { ProductVisual } from './ProductVisual';
import { CartView } from './CartView';

/**
 * Pantalla principal de Compra 3 (Autónoma).
 * - En celular: catálogo de 6 productos en una sola columna con barra fija al carro.
 * - En computador (lg): catálogo de 2 columnas a la izquierda + "Tu carro" visible a la derecha.
 */
export function AutonomousCatalog() {
  const {
    cart,
    totalItems,
    totalAmount,
    addToCart,
    updateQuantity,
    openFullCart,
    openAutonomousHelpCall,
  } = useShoppingSession();

  const getProductQty = (productId) => {
    const found = cart.find((item) => item.product.id === productId);
    return found ? found.quantity : 0;
  };

  return (
    <div className="flex-1 flex flex-col bg-[#F8FAFC]">
      {/* Encabezado con botón secundario de apoyo humano */}
      <header className="bg-white border-b-2 border-slate-300 px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center justify-between md:justify-start gap-3">
            <div className="flex items-center gap-2">
              <Store className="w-7 h-7 text-[#15803D] shrink-0" aria-hidden="true" />
              <h1 className="text-2xl lg:text-3xl font-extrabold text-[#0F172A] leading-tight">
                {APP_NAME}
              </h1>
            </div>
            <span className="rounded-full bg-green-100 border-2 border-[#15803D] px-3 py-1 text-base font-bold text-[#14532D]">
              Compra autónoma
            </span>
          </div>

          <button
            type="button"
            onClick={openAutonomousHelpCall}
            className="inline-flex items-center justify-center gap-2.5 w-full md:w-auto min-h-[56px] px-5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1E40AF] border-2 border-[#1E40AF] text-lg font-extrabold transition-colors"
          >
            <PhoneCall className="w-6 h-6 shrink-0" aria-hidden="true" />
            <span>¿Tienes dudas? Llamar a un asistente</span>
          </button>
        </div>
      </header>

      {/* Cuerpo responsivo: 1 col en móvil, catálogo + carro lateral en computador */}
      <main className="flex-1 px-4 sm:px-6 lg:px-8 py-5">
        <div className="lg:grid lg:grid-cols-12 lg:gap-6 items-start">
          {/* Catálogo de 6 productos */}
          <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-4">
            <div>
              <h2 className="text-2xl lg:text-3xl font-extrabold text-[#0F172A]">
                Elige tus productos
              </h2>
              <p className="text-lg text-slate-700 mt-0.5">
                Toca el botón verde para sumar cada producto a tu carro.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {AUTONOMOUS_CATALOG.map((product) => {
                const qty = getProductQty(product.id);
                return (
                  <article
                    key={product.id}
                    className={`bg-white rounded-2xl border-2 p-4 flex flex-col justify-between gap-3.5 shadow-sm ${
                      qty > 0 ? 'border-[#15803D]' : 'border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <ProductVisual
                        type={product.visualType}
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
                        onClick={() => addToCart(product, 1)}
                        className="inline-flex items-center justify-center gap-2 w-full min-h-[56px] px-4 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-xl font-extrabold transition-colors"
                      >
                        <Plus className="w-6 h-6 shrink-0" aria-hidden="true" />
                        <span>Agregar</span>
                      </button>
                    ) : (
                      <div className="flex flex-col gap-2">
                        <div className="rounded-xl bg-green-100 border-2 border-[#15803D] px-3 py-1.5 text-center text-lg font-extrabold text-[#14532D]">
                          En tu carro: {qty} {qty === 1 ? 'unidad' : 'unidades'}
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, -1)}
                            className="inline-flex items-center justify-center gap-1.5 min-h-[56px] px-3 rounded-xl bg-white hover:bg-slate-100 text-[#0F172A] border-2 border-[#0F172A] text-lg font-bold transition-colors"
                          >
                            <Minus className="w-6 h-6 shrink-0" aria-hidden="true" />
                            <span>Quitar 1</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, 1)}
                            className="inline-flex items-center justify-center gap-1.5 min-h-[56px] px-3 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-lg font-bold transition-colors"
                          >
                            <Plus className="w-6 h-6 shrink-0" aria-hidden="true" />
                            <span>Sumar 1</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>

          {/* Panel lateral de carro visible en computador (lg+) */}
          <aside className="hidden lg:block lg:col-span-5 xl:col-span-4 sticky top-5">
            <CartView isGuidedMode={false} />
          </aside>
        </div>
      </main>

      {/* Acceso directo fijo al carro en celular y tablet */}
      <footer className="lg:hidden sticky bottom-0 bg-white border-t-2 border-slate-300 px-4 py-4 shadow-md flex flex-col gap-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-lg font-bold text-[#0F172A]">
            Tu carro ({totalItems} {totalItems === 1 ? 'producto' : 'productos'})
          </span>
          <span className="text-2xl font-extrabold text-[#15803D]">
            {formatCLP(totalAmount)}
          </span>
        </div>

        <button
          type="button"
          onClick={openFullCart}
          className="inline-flex items-center justify-center gap-2.5 w-full min-h-[60px] px-5 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-xl font-extrabold transition-colors"
        >
          <ShoppingCart className="w-6 h-6 shrink-0" aria-hidden="true" />
          <span>Ver tu carro y pagar</span>
        </button>
      </footer>
    </div>
  );
}
