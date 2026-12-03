import {
  ArrowLeft,
  Check,
  CheckCircle2,
  MessageSquare,
  Minus,
  Plus,
  RefreshCw,
  ShoppingCart,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { ASSISTANT_NAME, formatCLP } from '../constants/appConfig';
import { findProductById } from '../data/products';
import { useShoppingSession } from '../hooks/useShoppingSession';
import { ProductVisual } from './ProductVisual';

const LIVE_STATUS_LABELS = {
  pending: { text: 'En tu lista', tone: 'bg-slate-100 text-[#0F172A] border-slate-400' },
  searching: { text: 'Tu asistente lo está buscando', tone: 'bg-blue-50 text-[#1E40AF] border-[#1E40AF]' },
  collected: { text: 'Ya está en tu bolsa ✓', tone: 'bg-green-100 text-[#14532D] border-[#15803D]' },
  missing: { text: 'No disponible en tienda', tone: 'bg-red-50 text-[#B91C1C] border-[#B91C1C]' },
};

/**
 * Vista de Carro unificada.
 * Muestra productos, cantidades, subtotales, mensajes en vivo del asistente,
 * propuestas de reemplazo sincronizadas desde `picker.html` y el botón "Terminar y pagar".
 */
export function CartView({ showBackButton = false, onBack = null, isGuidedMode = true }) {
  const {
    cart,
    totalItems,
    totalAmount,
    assistantNote,
    updateQuantity,
    removeFromCart,
    acceptReplacement,
    rejectReplacement,
    goToCheckout,
  } = useShoppingSession();

  const itemWord = totalItems === 1 ? 'producto' : 'productos';

  const speakNote = (text) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(`Mensaje de tu asistente: ${text}`);
    u.lang = 'es-CL';
    u.rate = 0.9;
    window.speechSynthesis.speak(u);
  };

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

      {/* Mensaje en vivo enviado desde la pantalla del asistente */}
      {assistantNote?.text && (
        <div
          role="status"
          className="rounded-2xl bg-blue-50 border-2 border-[#1E40AF] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <MessageSquare className="w-7 h-7 text-[#1E40AF] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <span className="block text-sm font-extrabold uppercase tracking-wide text-[#1E40AF]">
                Mensaje de tu asistente
              </span>
              <p className="text-lg font-extrabold text-[#0F172A] leading-snug">
                {assistantNote.text}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => speakNote(assistantNote.text)}
            className="inline-flex items-center justify-center gap-2 min-h-[52px] px-4 rounded-xl bg-white hover:bg-slate-100 text-[#0F172A] border-2 border-[#0F172A] text-base font-extrabold shrink-0"
          >
            <Volume2 className="w-5 h-5 text-[#1E40AF]" aria-hidden="true" />
            <span>Escuchar</span>
          </button>
        </div>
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
              ? `Cuando ${ASSISTANT_NAME} muestre o escanee un producto en el supermercado, aparecerá aquí al instante.`
              : 'Agrega los productos que necesites desde el catálogo para verlos aquí.'}
          </p>
        </div>
      ) : (
        <>
          <ul className="flex flex-col gap-3" aria-label="Productos en tu carro">
            {cart.map(({ product, quantity, status, replacementId }) => {
              const subtotal = product.price * quantity;
              const statusBadge = LIVE_STATUS_LABELS[status] || LIVE_STATUS_LABELS.pending;
              const replacementProduct = replacementId ? findProductById(replacementId) : null;

              return (
                <li
                  key={product.id}
                  className="bg-white rounded-2xl border-2 border-slate-300 p-4 flex flex-col gap-3"
                >
                  <div className="flex items-center gap-3.5">
                    <ProductVisual
                      type={product.visualType}
                      emoji={product.emoji}
                      alt={product.name}
                      className="w-20 h-20"
                    />
                    <div className="min-w-0 flex-1">
                      {isGuidedMode && (
                        <span
                          className={`inline-block rounded-full border px-2.5 py-0.5 text-sm font-extrabold mb-1 ${statusBadge.tone}`}
                        >
                          {statusBadge.text}
                        </span>
                      )}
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

                  {/* Propuesta de reemplazo en vivo desde el asistente */}
                  {replacementProduct && (
                    <div className="rounded-xl bg-amber-50 border-2 border-amber-700 p-3.5 flex flex-col gap-3">
                      <div className="flex items-start gap-2.5">
                        <RefreshCw className="w-6 h-6 text-amber-900 shrink-0 mt-0.5" aria-hidden="true" />
                        <p className="text-lg font-extrabold text-[#0F172A] leading-snug">
                          Tu asistente propone cambiarlo por:{' '}
                          <span className="underline">
                            {replacementProduct.name} ({formatCLP(replacementProduct.price)})
                          </span>
                        </p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => acceptReplacement(product.id)}
                          className="inline-flex items-center justify-center gap-2 min-h-[56px] px-3 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-lg font-extrabold"
                        >
                          <Check className="w-5 h-5 shrink-0" aria-hidden="true" />
                          <span>Sí, aceptar cambio</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => rejectReplacement(product.id)}
                          className="inline-flex items-center justify-center gap-2 min-h-[56px] px-3 rounded-xl bg-white hover:bg-slate-100 text-[#0F172A] border-2 border-[#0F172A] text-lg font-extrabold"
                        >
                          <X className="w-5 h-5 shrink-0" aria-hidden="true" />
                          <span>No llevar</span>
                        </button>
                      </div>
                    </div>
                  )}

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
