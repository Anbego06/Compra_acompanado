import { Check, Compass, Minus, PhoneCall, Plus, ShoppingCart, Star } from 'lucide-react';
import { formatCLP, SHOPPING_MODES } from '../constants/appConfig';
import { FEATURED_CATALOG } from '../data/products';
import { useShoppingSession } from '../hooks/useShoppingSession';
import { ProductVisual } from './ProductVisual';
import { CartView } from './CartView';

/**
 * Modo "Compra Rápida" (para cuando el adulto mayor prefiere comprar solo sin videollamada).
 * Incluye primero "Tus productos de siempre" (con botón Agregar / Agregado ✓)
 * y luego el catálogo simple, con acceso directo a Videollamada o Compra Guiada si necesita ayuda.
 */
export function AutonomousCatalog() {
  const {
    cart,
    savedProducts,
    currentUser,
    totalItems,
    totalAmount,
    isInCart,
    addToCart,
    updateQuantity,
    removeFromCart,
    toggleSavedProduct,
    isSavedProduct,
    openFullCart,
    selectShoppingMode,
  } = useShoppingSession();

  const getProductQty = (productId) => {
    const found = cart.find((item) => String(item.product.id) === String(productId));
    return found ? found.quantity : 0;
  };

  const handleToggleFavorite = (product) => {
    if (isInCart(product.id)) {
      removeFromCart(product.id);
    } else {
      addToCart(product, 1);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[#F8FAFC]">
      {/* Franja amable de apoyo por si surgen dudas */}
      <section className="bg-blue-50 border-b-2 border-[#1E40AF] px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-[#0F172A] leading-tight">
              Compra Rápida
            </h1>
            <p className="text-lg text-slate-700 font-bold">
              Elige tus productos de siempre o recorre el catálogo con calma.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={() => selectShoppingMode(SHOPPING_MODES.VIDEO_CALL)}
              className="inline-flex items-center justify-center gap-2 min-h-[56px] px-4 rounded-xl bg-[#1E40AF] hover:bg-[#1E3A8A] text-white text-lg font-extrabold transition-colors"
            >
              <PhoneCall className="w-6 h-6 shrink-0" aria-hidden="true" />
              <span>¿Tienes dudas? Llamar a un asistente</span>
            </button>

            <button
              type="button"
              onClick={() => selectShoppingMode(SHOPPING_MODES.EASY_GUIDED)}
              className="inline-flex items-center justify-center gap-2 min-h-[56px] px-4 rounded-xl bg-white hover:bg-slate-100 text-[#0F172A] border-2 border-[#0F172A] text-lg font-extrabold transition-colors"
            >
              <Compass className="w-6 h-6 shrink-0 text-[#15803D]" aria-hidden="true" />
              <span>Ir a guía paso a paso</span>
            </button>
          </div>
        </div>
      </section>

      {/* Cuerpo responsivo: catálogo + carro lateral en computador */}
      <main className="flex-1 px-4 sm:px-6 lg:px-8 py-5">
        <div className="lg:grid lg:grid-cols-12 lg:gap-6 items-start">
          <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-7">
            {/* Bloque 1: Productos guardados del usuario (o básicos si no inició sesión) */}
            <section aria-labelledby="favoritos-rapidos-titulo" className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 id="favoritos-rapidos-titulo" className="text-2xl font-extrabold text-[#0F172A]">
                    {currentUser ? 'Tus productos guardados' : 'Tus productos de la compra anterior'}
                  </h2>
                  <p className="text-lg text-slate-700">
                    {currentUser
                      ? `Cargados desde tu cuenta (${currentUser.fullName.split(' ')[0]}). Agrégalos con un solo toque.`
                      : 'Agrégalos con un solo toque o inicia sesión para guardar tus propios favoritos.'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {savedProducts.map((product) => {
                  const added = isInCart(product.id);
                  return (
                    <article
                      key={product.id}
                      className={`bg-white rounded-2xl border-2 p-4 flex flex-col justify-between gap-3 ${
                        added ? 'border-[#15803D] bg-green-50/40' : 'border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <ProductVisual
                          type={product.visualType}
                          emoji={product.emoji}
                          alt={product.name}
                          className="w-20 h-20"
                        />
                        <div className="min-w-0 flex-1">
                          <h3 className="text-xl font-extrabold text-[#0F172A] leading-tight">
                            {product.name}
                          </h3>
                          <p className="text-base text-slate-700">{product.detail}</p>
                          <p className="text-2xl font-extrabold text-[#15803D] mt-0.5">
                            {formatCLP(product.price)}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleToggleFavorite(product)}
                        aria-pressed={added}
                        className={`inline-flex items-center justify-center gap-2 w-full min-h-[56px] px-4 rounded-xl text-lg font-extrabold border-2 transition-colors ${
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
            </section>

            {/* Bloque 2: Catálogo general */}
            <section aria-labelledby="catalogo-general-titulo" className="flex flex-col gap-3">
              <div>
                <h2 id="catalogo-general-titulo" className="text-2xl font-extrabold text-[#0F172A]">
                  Más productos del supermercado
                </h2>
                <p className="text-lg text-slate-700">
                  Toca el botón verde para sumar cualquier producto a tu carro.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {FEATURED_CATALOG.map((product) => {
                  const qty = getProductQty(product.id);
                  const saved = isSavedProduct(product.id);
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

                      <button
                        type="button"
                        onClick={() => toggleSavedProduct(product.id)}
                        aria-pressed={saved}
                        className={`inline-flex items-center justify-center gap-2 w-full min-h-[48px] px-3 rounded-xl border-2 text-base font-extrabold transition-colors ${
                          saved
                            ? 'bg-amber-100 hover:bg-amber-200 text-[#0F172A] border-amber-700'
                            : 'bg-[#F8FAFC] hover:bg-slate-200 text-[#0F172A] border-slate-400'
                        }`}
                      >
                        <Star
                          className={`w-5 h-5 shrink-0 ${saved ? 'fill-amber-500 text-amber-700' : 'text-slate-600'}`}
                          aria-hidden="true"
                        />
                        <span>{saved ? 'Guardado en mi cuenta' : 'Guardar en mis productos'}</span>
                      </button>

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
            </section>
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
