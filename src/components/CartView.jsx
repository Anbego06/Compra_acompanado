import { ArrowLeft, CheckCircle2, Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { ASSISTANT_NAME, formatCLP } from '../constants/appConfig';
import { useShoppingSession } from '../hooks/useShoppingSession';
import { ProductVisual } from './ProductVisual';

/**
 * Vista de Carro (Estado B en la mitad inferior o pantalla completa en Compra 3).
 * Muestra la lista clara de productos con cantidad, subtotal, total grande
 * y el botón principal "Terminar y pagar".
 */
export function CartView({ showBackButton = false, onBack = null, isGuidedMode = true }) {
  const {
    cart,
    totalItems,
    totalAmount,
    updateQuantity,
    removeFromCart,
    goToCheckout,
  } = useShoppingSession();

  const itemWord = totalItems === 1 ? 'producto' : 'productos';

  return (
    <section
      aria-label="Resumen de tu carro de compras"
      className="flex flex-col gap-4"
    >
      {showBackButton && onBack && (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center justify-center gap-2 self-start min-h-[56px] px-4 rounded-xl bg-white hover:bg-slate-100 text-[#0F172A] border-2 border-[#0F172A] text-lg font-bold transition-colors"
        >
          <ArrowLeft className="w-6 h-6 shrink-0" aria-hidden="true" />
          <span>Volver a los productos</span>
        </button>
      )}

      <div className="flex items-center justify-between gap-2">
        <h2 className="text-2xl font-extrabold text-[#0F172A] flex items-center gap-2.5">
          <ShoppingCart className="w-7 h-7 text-[#15803D] shrink-0" aria-hidden="true" />
          <span>
            Tu carro ({totalItems} {itemWord})
          </span>
        </h2>
      </div>

      {cart.length === 0 ? (
        <div className="bg-white rounded-2xl border-2 border-slate-300 p-6 text-center flex flex-col items-center gap-3">
          <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center">
            <ShoppingCart className="w-8 h-8 text-slate-700" aria-hidden="true" />
          </div>
          <p className="text-xl font-bold text-[#0F172A]">
            Tu carro está vacío
          </p>
          <p className="text-lg text-slate-700 leading-relaxed">
            {isGuidedMode
              ? `Cuando ${ASSISTANT_NAME} muestre un producto en cámara, aparecerá aquí para que puedas agregarlo con un toque.`
              : 'Vuelve al catálogo y toca "Agregar" en los productos que necesites comprar.'}
          </p>
        </div>
      ) : (
        <>
          <ul className="flex flex-col gap-3" aria-label="Productos en tu carro">
            {cart.map(({ product, quantity }) => {
              const subtotal = product.price * quantity;
              return (
                <li
                  key={product.id}
                  className="bg-white rounded-2xl border-2 border-slate-300 p-4 flex flex-col gap-3"
                >
                  <div className="flex items-center gap-3.5">
                    <ProductVisual
                      type={product.visualType}
                      alt={product.name}
                      className="w-20 h-20"
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="text-xl font-extrabold text-[#0F172A] leading-tight">
                        {product.name}
                      </h3>
                      <p className="text-lg text-slate-700 mt-0.5">
                        {quantity} {quantity === 1 ? 'unidad' : 'unidades'} × {formatCLP(product.price)}
                      </p>
                      <p className="text-2xl font-extrabold text-[#15803D] mt-1">
                        Subtotal: {formatCLP(subtotal)}
                      </p>
                    </div>
                  </div>

                  {/* Controles amplios para ajustar cantidad o quitar */}
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => updateQuantity(product.id, -1)}
                      className="inline-flex items-center justify-center gap-1 min-h-[56px] px-2 rounded-xl bg-[#F8FAFC] hover:bg-slate-200 text-[#0F172A] border-2 border-[#0F172A] text-base font-bold transition-colors"
                    >
                      <Minus className="w-5 h-5 shrink-0" aria-hidden="true" />
                      <span>Quitar 1</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => updateQuantity(product.id, 1)}
                      className="inline-flex items-center justify-center gap-1 min-h-[56px] px-2 rounded-xl bg-[#F8FAFC] hover:bg-slate-200 text-[#0F172A] border-2 border-[#0F172A] text-base font-bold transition-colors"
                    >
                      <Plus className="w-5 h-5 shrink-0" aria-hidden="true" />
                      <span>Sumar 1</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => removeFromCart(product.id)}
                      className="inline-flex items-center justify-center gap-1 min-h-[56px] px-2 rounded-xl bg-red-50 hover:bg-red-100 text-[#B91C1C] border-2 border-[#B91C1C] text-base font-bold transition-colors"
                    >
                      <Trash2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                      <span>Quitar</span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Total destacado y botón principal */}
          <div className="bg-white rounded-2xl border-2 border-[#15803D] p-4 flex flex-col gap-4 shadow-sm">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xl font-bold text-[#0F172A]">Total a pagar:</span>
              <span className="text-3xl font-extrabold text-[#15803D]">
                {formatCLP(totalAmount)}
              </span>
            </div>

            <button
              type="button"
              onClick={goToCheckout}
              className="inline-flex items-center justify-center gap-2.5 w-full min-h-[60px] px-5 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-xl font-extrabold shadow-sm transition-colors"
            >
              <CheckCircle2 className="w-6 h-6 shrink-0" aria-hidden="true" />
              <span>Terminar y pagar</span>
            </button>
          </div>
        </>
      )}
    </section>
  );
}
