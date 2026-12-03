import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Home,
  Lock,
  RotateCcw,
  ShieldCheck,
  Store,
  UserCheck,
} from 'lucide-react';
import { APP_NAME, formatCLP } from '../constants/appConfig';
import { useShoppingSession } from '../hooks/useShoppingSession';

/**
 * Pantalla de pago simulado (sin datos reales ni riesgo).
 * Al llegar aquí la videollamada ya se cerró automáticamente para resguardar
 * la privacidad bancaria del adulto mayor.
 */
export function SimulatedCheckout() {
  const {
    cart,
    currentUser,
    totalItems,
    totalAmount,
    rememberPurchasedProducts,
    returnFromCheckout,
    resetSessionAfterOrder,
  } = useShoppingSession();

  const [deliveryMethod, setDeliveryMethod] = useState(
    currentUser?.deliveryMethod === 'pickup' ? 'pickup' : 'delivery'
  ); // 'delivery' | 'pickup'
  const [orderCompleted, setOrderCompleted] = useState(false);
  const [fictitiousOrderCode] = useState(() => `CP-${Math.floor(1000 + Math.random() * 9000)}`);

  useEffect(() => {
    if (currentUser?.deliveryMethod) {
      setDeliveryMethod(currentUser.deliveryMethod === 'pickup' ? 'pickup' : 'delivery');
    }
  }, [currentUser]);

  const savedAddressDisplay =
    currentUser?.address?.trim() || 'Av. Los Aromos 452, Providencia';
  const savedNameDisplay = currentUser?.fullName?.trim() || '';
  const savedPhoneDisplay = currentUser?.phone?.trim() || '';
  const savedSlotDisplay = currentUser?.timeSlot?.trim() || 'Mañana (09:00 a 12:00 hrs)';

  const handleConfirmTestPayment = () => {
    const purchasedIds = cart.map((item) => item.product.id);
    rememberPurchasedProducts(purchasedIds);
    setOrderCompleted(true);
  };

  if (orderCompleted) {
    return (
      <main className="flex-1 bg-[#F8FAFC] px-4 sm:px-6 lg:px-8 py-6 lg:py-10 flex flex-col items-center justify-center">
        <div className="w-full max-w-2xl flex flex-col gap-6">
          <section
            aria-label="Confirmación de compra exitosa"
            className="bg-white rounded-2xl border-2 border-[#15803D] p-5 sm:p-7 flex flex-col gap-5 shadow-sm"
          >
            <div className="flex flex-col items-center text-center gap-2">
              <div className="w-20 h-20 rounded-full bg-green-100 border-2 border-[#15803D] flex items-center justify-center">
                <CheckCircle2 className="w-12 h-12 text-[#15803D]" aria-hidden="true" />
              </div>
              <h1 className="text-3xl font-extrabold text-[#15803D]">
                ¡Compra exitosa!
              </h1>
              <p className="text-lg text-[#0F172A] leading-snug max-w-lg">
                Practicaste y completaste tu compra de prueba en <strong>{APP_NAME}</strong> sin ningún cobro real.
              </p>
            </div>

            <div className="rounded-xl bg-green-50 border-2 border-[#15803D] p-4 text-center">
              <span className="block text-base font-bold text-slate-700">
                Número de pedido ficticio
              </span>
              <span className="block text-3xl font-extrabold text-[#0F172A] mt-1">
                {fictitiousOrderCode}
              </span>
            </div>

            <dl className="flex flex-col gap-3 text-lg border-t-2 border-slate-200 pt-4">
              {savedNameDisplay && (
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-700 font-bold">Cliente:</dt>
                  <dd className="font-extrabold text-[#0F172A] text-right">{savedNameDisplay}</dd>
                </div>
              )}
              <div className="flex justify-between gap-2">
                <dt className="text-slate-700 font-bold">Entrega elegida:</dt>
                <dd className="font-extrabold text-[#0F172A] text-right">
                  {deliveryMethod === 'delivery' ? 'Despacho a domicilio' : 'Retiro en tienda'}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-700 font-bold">
                  {currentUser?.address ? 'Dirección guardada:' : 'Dirección ficticia:'}
                </dt>
                <dd className="font-extrabold text-[#0F172A] text-right">
                  {deliveryMethod === 'delivery'
                    ? savedAddressDisplay
                    : 'Sucursal Central, Av. Principal 1230'}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-700 font-bold">Horario:</dt>
                <dd className="font-extrabold text-[#0F172A] text-right">{savedSlotDisplay}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-700 font-bold">Productos:</dt>
                <dd className="font-extrabold text-[#0F172A]">
                  {totalItems} {totalItems === 1 ? 'producto' : 'productos'}
                </dd>
              </div>
              <div className="flex justify-between gap-2 border-t-2 border-slate-200 pt-3">
                <dt className="text-xl font-extrabold text-[#0F172A]">Total pagado:</dt>
                <dd className="text-2xl font-extrabold text-[#15803D]">
                  {formatCLP(totalAmount)}
                </dd>
              </div>
            </dl>

            <p className="text-base font-bold text-slate-700 bg-slate-100 rounded-xl p-3.5 text-center">
              Todos los datos de este comprobante son ficticios y solo sirven para aprender a comprar con tranquilidad.
            </p>
          </section>

          <button
            type="button"
            onClick={() =>
              resetSessionAfterOrder(
                `Pedido de prueba ${fictitiousOrderCode} confirmado por ${formatCLP(totalAmount)}.`
              )
            }
            className="inline-flex items-center justify-center gap-2.5 w-full min-h-[60px] px-5 rounded-xl bg-[#1E40AF] hover:bg-[#1E3A8A] text-white text-xl font-extrabold transition-colors"
          >
            <RotateCcw className="w-6 h-6 shrink-0" aria-hidden="true" />
            <span>Hacer una nueva compra</span>
          </button>
        </div>
      </main>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-[#F8FAFC]">
      <header className="bg-white border-b-2 border-slate-300 px-4 sm:px-6 lg:px-8 py-5">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-2xl lg:text-3xl font-extrabold text-[#0F172A]">
            Terminar y pagar
          </h1>
          <p className="text-lg text-slate-700 mt-0.5">
            Revisa tu pedido con calma. Estás en un pago de prueba.
          </p>
        </div>
      </header>

      <main className="flex-1 px-4 sm:px-6 lg:px-8 py-5">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Columna izquierda en computador: seguridad, despacho y consejo antifraude */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            {/* Aviso destacado de privacidad y cierre automático de videollamada */}
            <div
              role="status"
              className="rounded-2xl bg-blue-50 border-2 border-[#1E40AF] p-4 sm:p-5 flex items-start gap-3"
            >
              <ShieldCheck className="w-8 h-8 text-[#1E40AF] shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-lg font-extrabold text-[#0F172A] leading-snug">
                Llamada finalizada por tu seguridad. El asistente no puede ver tus datos de pago.
              </p>
            </div>

            {/* Datos de compra ya listos si el usuario inició sesión */}
            {currentUser && currentUser.role === 'cliente' && (
              <section
                aria-label="Datos de compra guardados en tu cuenta"
                className="rounded-2xl bg-green-50 border-2 border-[#15803D] p-4 sm:p-5 flex flex-col gap-1.5"
              >
                <div className="flex items-center gap-2 text-lg font-extrabold text-[#14532D]">
                  <UserCheck className="w-6 h-6 shrink-0" aria-hidden="true" />
                  <span>Datos listos desde tu cuenta</span>
                </div>
                <p className="text-lg font-bold text-[#0F172A]">
                  <strong>{savedNameDisplay}</strong>
                  {savedPhoneDisplay ? ` · ${savedPhoneDisplay}` : ''}
                </p>
                {deliveryMethod === 'delivery' && (
                  <p className="text-base font-bold text-slate-700">
                    Dirección: {savedAddressDisplay} · Horario: {savedSlotDisplay}
                  </p>
                )}
              </section>
            )}

            {/* Selección simple de despacho */}
            <fieldset className="bg-white rounded-2xl border-2 border-slate-300 p-4 sm:p-5 flex flex-col gap-3">
              <legend className="text-xl font-extrabold text-[#0F172A] px-1">
                ¿Cómo quieres recibir tu pedido?
              </legend>

              <label
                className={`flex items-center gap-3.5 min-h-[64px] p-4 rounded-xl border-2 cursor-pointer transition-colors ${
                  deliveryMethod === 'delivery'
                    ? 'bg-green-50 border-[#15803D]'
                    : 'bg-[#F8FAFC] border-slate-400'
                }`}
              >
                <input
                  type="radio"
                  name="deliveryMethod"
                  value="delivery"
                  checked={deliveryMethod === 'delivery'}
                  onChange={() => setDeliveryMethod('delivery')}
                  className="w-6 h-6 accent-[#15803D] shrink-0"
                />
                <Home className="w-7 h-7 text-[#15803D] shrink-0" aria-hidden="true" />
                <span className="flex flex-col">
                  <span className="text-xl font-extrabold text-[#0F172A]">
                    Despacho a domicilio
                  </span>
                  <span className="text-base text-slate-700 font-bold">
                    Lo llevamos hasta la puerta de tu casa (Gratis)
                  </span>
                </span>
              </label>

              <label
                className={`flex items-center gap-3.5 min-h-[64px] p-4 rounded-xl border-2 cursor-pointer transition-colors ${
                  deliveryMethod === 'pickup'
                    ? 'bg-green-50 border-[#15803D]'
                    : 'bg-[#F8FAFC] border-slate-400'
                }`}
              >
                <input
                  type="radio"
                  name="deliveryMethod"
                  value="pickup"
                  checked={deliveryMethod === 'pickup'}
                  onChange={() => setDeliveryMethod('pickup')}
                  className="w-6 h-6 accent-[#15803D] shrink-0"
                />
                <Store className="w-7 h-7 text-[#1E40AF] shrink-0" aria-hidden="true" />
                <span className="flex flex-col">
                  <span className="text-xl font-extrabold text-[#0F172A]">
                    Retiro en tienda
                  </span>
                  <span className="text-base text-slate-700 font-bold">
                    Pasas a buscar tu bolsa lista sin hacer fila
                  </span>
                </span>
              </label>
            </fieldset>

            {/* Recuadro educativo antifraude */}
            <section
              aria-label="Consejo de seguridad bancaria"
              className="rounded-2xl bg-amber-50 border-2 border-amber-700 p-4 sm:p-5 flex items-start gap-3"
            >
              <Lock className="w-7 h-7 text-amber-900 shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-lg font-bold text-[#0F172A] leading-snug">
                <strong>Consejo de seguridad:</strong> Nunca dictes tus claves por teléfono ni compartas códigos de tu banco.
              </p>
            </section>
          </div>

          {/* Columna derecha en computador: resumen y botones de confirmación */}
          <aside className="lg:col-span-5 lg:sticky lg:top-6 flex flex-col gap-4">
            <section
              aria-label="Resumen de tu pedido"
              className="bg-white rounded-2xl border-2 border-[#15803D] p-4 sm:p-5 flex flex-col gap-4 shadow-sm"
            >
              <h2 className="text-xl font-extrabold text-[#0F172A]">
                Resumen de tu carro ({totalItems} {totalItems === 1 ? 'producto' : 'productos'})
              </h2>

              <ul className="flex flex-col gap-2 border-b-2 border-slate-200 pb-3">
                {cart.map(({ product, quantity }) => (
                  <li
                    key={product.id}
                    className="flex justify-between gap-2 text-lg text-[#0F172A]"
                  >
                    <span>
                      {quantity} × {product.name}
                    </span>
                    <span className="font-extrabold shrink-0">
                      {formatCLP(product.price * quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xl font-extrabold text-[#0F172A]">Total a pagar:</span>
                <span className="text-3xl font-extrabold text-[#15803D]">
                  {formatCLP(totalAmount)}
                </span>
              </div>

              <div className="flex flex-col gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleConfirmTestPayment}
                  className="inline-flex items-center justify-center gap-2.5 w-full min-h-[64px] px-5 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-xl font-extrabold shadow-sm transition-colors"
                >
                  <CheckCircle2 className="w-6 h-6 shrink-0" aria-hidden="true" />
                  <span>Confirmar pago de prueba</span>
                </button>

                <button
                  type="button"
                  onClick={returnFromCheckout}
                  className="inline-flex items-center justify-center gap-2 w-full min-h-[56px] px-5 rounded-xl bg-white hover:bg-slate-100 text-[#0F172A] border-2 border-[#0F172A] text-lg font-bold transition-colors"
                >
                  <ArrowLeft className="w-6 h-6 shrink-0" aria-hidden="true" />
                  <span>Volver atrás</span>
                </button>
              </div>
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}
