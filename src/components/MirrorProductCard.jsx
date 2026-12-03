import { useEffect, useState } from 'react';
import { HelpCircle, Minus, Plus, ShoppingCart, X } from 'lucide-react';
import { formatCLP } from '../constants/appConfig';
import { ProductVisual } from './ProductVisual';

/**
 * Interfaz Espejo (Estado A en la mitad inferior).
 * Aparece cuando el asistente ("picker") muestra un producto en cámara,
 * permitiendo al adulto mayor practicar cómo elegir cantidad y sumarlo a su carro.
 */
export function MirrorProductCard({ product, onAdd, onDismiss }) {
  const [quantity, setQuantity] = useState(1);

  // Reiniciar a 1 cada vez que llega un nuevo producto desde el asistente
  useEffect(() => {
    setQuantity(1);
  }, [product?.id]);

  if (!product) return null;

  const decrease = () => setQuantity((prev) => Math.max(1, prev - 1));
  const increase = () => setQuantity((prev) => Math.min(20, prev + 1));

  return (
    <section
      aria-label={`Producto mostrado en cámara: ${product.name}`}
      className="bg-white rounded-2xl border-2 border-[#1E40AF] shadow-sm p-4 flex flex-col gap-4"
    >
      {/* Etiqueta clara de contexto */}
      <div className="inline-flex items-center self-start rounded-full bg-blue-50 border-2 border-[#1E40AF] px-3.5 py-1">
        <span className="text-base font-bold text-[#1E40AF]">
          Producto mostrado en cámara
        </span>
      </div>

      {/* Foto + Nombre grande + Precio en CLP */}
      <div className="flex items-center gap-4">
        <ProductVisual
          type={product.visualType}
          emoji={product.emoji}
          alt={product.name}
          className="w-24 h-24"
        />
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl font-extrabold text-[#0F172A] leading-tight">
            {product.name}
          </h2>
          <p className="text-lg text-slate-700 mt-0.5 leading-snug">
            {product.detail}
          </p>
          <p className="text-3xl font-extrabold text-[#15803D] mt-1">
            {formatCLP(product.price)}
          </p>
        </div>
      </div>

      {/* Selector de cantidad con botones amplios >= 56px */}
      <div className="bg-[#F8FAFC] rounded-xl border-2 border-slate-300 p-3">
        <span className="block text-lg font-bold text-[#0F172A] mb-2">
          ¿Cuántos quieres llevar?
        </span>
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <button
            type="button"
            onClick={decrease}
            disabled={quantity <= 1}
            className="inline-flex items-center justify-center gap-1.5 min-h-[56px] px-3 rounded-xl bg-white border-2 border-[#0F172A] text-[#0F172A] text-lg font-bold disabled:opacity-45 hover:bg-slate-100 transition-colors"
          >
            <Minus className="w-6 h-6" aria-hidden="true" />
            <span>Quitar 1</span>
          </button>

          <div
            className="text-center px-3"
            aria-live="polite"
            aria-atomic="true"
          >
            <span className="block text-3xl font-extrabold text-[#0F172A] leading-none">
              {quantity}
            </span>
            <span className="text-base font-bold text-slate-700">
              {quantity === 1 ? 'unidad' : 'unidades'}
            </span>
          </div>

          <button
            type="button"
            onClick={increase}
            className="inline-flex items-center justify-center gap-1.5 min-h-[56px] px-3 rounded-xl bg-white border-2 border-[#0F172A] text-[#0F172A] text-lg font-bold hover:bg-slate-100 transition-colors"
          >
            <Plus className="w-6 h-6" aria-hidden="true" />
            <span>Sumar 1</span>
          </button>
        </div>
      </div>

      {/* Micro-ayuda educativa de alto contraste */}
      <div className="flex items-start gap-3 rounded-xl bg-blue-50 border-2 border-[#1E40AF] px-4 py-3">
        <HelpCircle className="w-6 h-6 text-[#1E40AF] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-lg font-bold text-[#0F172A] leading-snug">
          Toca el botón verde para sumar este producto a tu carro
        </p>
      </div>

      {/* Botones de acción principales */}
      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={() => onAdd(quantity)}
          className="inline-flex items-center justify-center gap-2.5 w-full min-h-[60px] px-5 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-xl font-extrabold shadow-sm transition-colors"
        >
          <ShoppingCart className="w-6 h-6 shrink-0" aria-hidden="true" />
          <span>
            Agregar a mi carro ({formatCLP(product.price * quantity)})
          </span>
        </button>

        <button
          type="button"
          onClick={onDismiss}
          className="inline-flex items-center justify-center gap-2 w-full min-h-[56px] px-5 rounded-xl bg-white hover:bg-slate-100 text-[#0F172A] border-2 border-[#0F172A] text-lg font-bold transition-colors"
        >
          <X className="w-6 h-6 shrink-0" aria-hidden="true" />
          <span>No llevar</span>
        </button>
      </div>
    </section>
  );
}
