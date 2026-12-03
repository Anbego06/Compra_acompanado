import { Check, PhoneCall, Plus, ShoppingBag } from 'lucide-react';
import { APP_NAME, formatCLP } from '../constants/appConfig';
import { FAVORITES_PRODUCTS } from '../data/products';
import { useShoppingSession } from '../hooks/useShoppingSession';
import { ProductVisual } from './ProductVisual';

/**
 * Pantalla inicial de Compra 2 (Mixta).
 * Permite al adulto mayor repetir con un solo toque sus 4 productos básicos
 * antes de iniciar la videollamada con el asistente para el resto de la compra.
 */
export function FavoritesStep() {
  const {
    isInCart,
    addToCart,
    removeFromCart,
    totalItems,
    totalAmount,
    startCallFromFavorites,
  } = useShoppingSession();

  const handleToggleFavorite = (product) => {
    if (isInCart(product.id)) {
      removeFromCart(product.id);
    } else {
      addToCart(product, 1);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[#F8FAFC]">
      {/* Encabezado limpio */}
      <header className="bg-white border-b-2 border-slate-300 px-4 sm:px-6 lg:px-8 py-5">
        <div className="max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 border-2 border-[#1E40AF] px-3 py-1 mb-2">
            <ShoppingBag className="w-4 h-4 text-[#1E40AF]" aria-hidden="true" />
            <span className="text-base font-bold text-[#1E40AF]">
              {APP_NAME} · Compra 2 (Mixta)
            </span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-[#0F172A] leading-tight">
            Tus productos de la compra anterior
          </h1>
          <p className="text-lg text-slate-700 mt-1 leading-snug">
            Toca <strong>Agregar</strong> en los productos que quieras llevar hoy. Después te conectaremos con tu asistente.
          </p>
        </div>
      </header>

      {/* Lista de 4 productos básicos chilenos: 1 columna en móvil, grilla 2x2 en tablet/computador */}
      <main className="flex-1 px-4 sm:px-6 lg:px-8 py-5">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4">
          {FAVORITES_PRODUCTS.map((product) => {
            const added = isInCart(product.id);
            return (
              <article
                key={product.id}
                className={`bg-white rounded-2xl border-2 p-4 sm:p-5 flex flex-col justify-between gap-4 transition-colors ${
                  added ? 'border-[#15803D] bg-green-50/40' : 'border-slate-300'
                }`}
              >
                <div className="flex items-center gap-4">
                  <ProductVisual
                    type={product.visualType}
                    alt={product.name}
                    className="w-20 h-20 sm:w-24 sm:h-24"
                  />
                  <div className="min-w-0 flex-1">
                    <h2 className="text-2xl font-extrabold text-[#0F172A] leading-tight">
                      {product.name}
                    </h2>
                    <p className="text-lg text-slate-700 mt-0.5">
                      {product.detail}
                    </p>
                    <p className="text-2xl font-extrabold text-[#15803D] mt-1">
                      {formatCLP(product.price)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleFavorite(product)}
                  aria-pressed={added}
                  className={`inline-flex items-center justify-center gap-2 w-full min-h-[56px] px-4 rounded-xl text-xl font-extrabold border-2 transition-colors ${
                    added
                      ? 'bg-green-100 hover:bg-green-200 text-[#14532D] border-[#15803D]'
                      : 'bg-[#15803D] hover:bg-[#14532D] text-white border-[#15803D]'
                  }`}
                >
                  {added ? (
                    <>
                      <Check className="w-6 h-6 shrink-0" aria-hidden="true" />
                      <span>Agregado ✓</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-6 h-6 shrink-0" aria-hidden="true" />
                      <span>Agregar</span>
                    </>
                  )}
                </button>
              </article>
            );
          })}
        </div>
      </main>

      {/* Pie fijo para pasar a videollamada manteniendo los productos */}
      <footer className="sticky bottom-0 bg-white border-t-2 border-slate-300 px-4 sm:px-6 lg:px-8 py-4 shadow-md">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center justify-between md:flex-col md:items-start gap-1 text-lg font-bold text-[#0F172A]">
            <span>
              En tu carro: {totalItems} {totalItems === 1 ? 'producto' : 'productos'}
            </span>
            <span className="text-[#15803D] text-xl lg:text-2xl font-extrabold">
              {formatCLP(totalAmount)}
            </span>
          </div>

          <button
            type="button"
            onClick={startCallFromFavorites}
            className="inline-flex items-center justify-center gap-2.5 w-full md:w-auto min-h-[64px] px-6 rounded-xl bg-[#1E40AF] hover:bg-[#1E3A8A] text-white text-xl font-extrabold leading-snug text-center transition-colors"
          >
            <PhoneCall className="w-6 h-6 shrink-0" aria-hidden="true" />
            <span>Listo, llamar al asistente para el resto</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
