import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  ExternalLink,
  LogIn,
  LogOut,
  PackageCheck,
  Save,
  Star,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import { DEFAULT_ROOM_ID } from '../constants/appConfig';
import { useShoppingSession } from '../hooks/useShoppingSession';

const TIME_SLOT_OPTIONS = [
  'Mañana (09:00 a 12:00 hrs)',
  'Tarde (14:00 a 17:00 hrs)',
  'Final de tarde (17:00 a 19:30 hrs)',
];

const PAYMENT_OPTIONS = [
  'Efectivo al recibir el pedido',
  'Tarjeta en máquina al recibir',
  'Tarjeta ficticia de práctica',
];

/**
 * Ventana de cuentas conectada a Neon PostgreSQL para:
 * - Usuario / Cliente (Adulto Mayor o Familiar): guarda sus datos de entrega, pago preferido,
 *   carro y productos favoritos para tener todo listo al conectarse.
 * - Asistente de Supermercado (Picker): al verificar su rol en Neon, entra directo a `/picker.html`.
 */
export function AccountModal() {
  const {
    authModalOpen,
    setAuthModalOpen,
    currentUser,
    savedProducts,
    neonStatus,
    roomId,
    refreshAuthStatus,
    loginWithNeon,
    registerWithNeon,
    updateUserProfile,
    logoutAccount,
  } = useShoppingSession();

  const [tab, setTab] = useState('login'); // 'login' | 'register'

  // Campos de login / registro
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('cliente');
  const [defaultRoom, setDefaultRoom] = useState(roomId || DEFAULT_ROOM_ID);
  const [pickerCode, setPickerCode] = useState('');

  // Campos de compra del usuario cliente
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState('delivery');
  const [timeSlot, setTimeSlot] = useState(TIME_SLOT_OPTIONS[0]);
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_OPTIONS[0]);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (authModalOpen) {
      setErrorMsg('');
      setSuccessMsg('');
      setDefaultRoom(roomId || DEFAULT_ROOM_ID);
      refreshAuthStatus();
    }
  }, [authModalOpen, roomId, refreshAuthStatus]);

  // Cargar datos actuales del usuario al abrir su perfil
  useEffect(() => {
    if (currentUser) {
      setFullName(currentUser.fullName || '');
      setPhone(currentUser.phone || '');
      setAddress(currentUser.address || '');
      setDeliveryMethod(currentUser.deliveryMethod === 'pickup' ? 'pickup' : 'delivery');
      setTimeSlot(currentUser.timeSlot || TIME_SLOT_OPTIONS[0]);
      setPaymentMethod(currentUser.paymentMethod || PAYMENT_OPTIONS[0]);
      setDefaultRoom(currentUser.defaultRoom || DEFAULT_ROOM_ID);
    }
  }, [currentUser]);

  if (!authModalOpen) return null;

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      await loginWithNeon({ email, password });
      setPassword('');
    } catch (err) {
      setErrorMsg(err?.message || 'Error al iniciar sesión.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      await registerWithNeon({
        fullName,
        email,
        password,
        role,
        pickerCode,
        defaultRoom,
        phone: role === 'cliente' ? phone : '',
        address: role === 'cliente' ? address : '',
        deliveryMethod: role === 'cliente' ? deliveryMethod : 'delivery',
        timeSlot: role === 'cliente' ? timeSlot : TIME_SLOT_OPTIONS[0],
        paymentMethod: role === 'cliente' ? paymentMethod : PAYMENT_OPTIONS[0],
      });
      setPassword('');
    } catch (err) {
      setErrorMsg(err?.message || 'Error al crear la cuenta.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      await updateUserProfile({
        fullName,
        phone,
        address,
        deliveryMethod,
        timeSlot,
        paymentMethod,
        defaultRoom,
      });
      setSuccessMsg('¡Datos guardados en Neon! Ya quedaron listos para tus próximas compras.');
    } catch (err) {
      setErrorMsg(err?.message || 'No se pudieron guardar tus datos.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) setAuthModalOpen(false);
      }}
      className="fixed inset-0 z-[100] bg-slate-950/75 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-xl max-h-[92dvh] overflow-y-auto bg-white text-[#0F172A] rounded-2xl border-4 border-[#15803D] shadow-2xl p-5 sm:p-6 flex flex-col gap-4">
        {/* Encabezado */}
        <div className="flex items-start justify-between gap-3 border-b-2 border-slate-200 pb-3">
          <div>
            <h2 id="account-modal-title" className="text-2xl font-extrabold text-[#0F172A]">
              {currentUser ? 'Tu cuenta y datos de compra' : 'Mi cuenta (Usuario o Asistente Picker)'}
            </h2>
            <p className="text-base text-slate-700 font-bold mt-0.5">
              {currentUser
                ? 'Tus datos y productos guardados se cargan automáticamente cada vez que ingresas.'
                : 'Ingresa como usuario para tener tus datos y productos listos, o como Picker para ir a la vista de tienda.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAuthModalOpen(false)}
            className="inline-flex items-center justify-center gap-1 min-h-[48px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0F172A] border-2 border-[#0F172A] text-base font-extrabold shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
            <span>Cerrar</span>
          </button>
        </div>

        {/* Estado de conexión con Neon */}
        <div
          className={`rounded-xl border-2 px-3.5 py-2.5 flex items-start gap-2.5 text-sm sm:text-base font-bold ${
            neonStatus.connected
              ? 'bg-green-50 border-[#15803D] text-[#14532D]'
              : 'bg-amber-50 border-amber-700 text-[#0F172A]'
          }`}
        >
          <Database className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            {neonStatus.connected ? (
              <span>Conectado a la base de datos Neon (PostgreSQL).</span>
            ) : (
              <span>
                Base de datos Neon aún no conectada.{' '}
                {neonStatus.error || 'Agrega DATABASE_URL en .env y ejecuta "npm start".'}
              </span>
            )}
          </div>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl bg-red-50 border-2 border-[#B91C1C] p-3.5 flex items-start gap-2.5 text-base font-extrabold text-[#0F172A]"
          >
            <AlertTriangle className="w-6 h-6 text-[#B91C1C] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div
            role="status"
            className="rounded-xl bg-green-50 border-2 border-[#15803D] p-3.5 flex items-start gap-2.5 text-base font-extrabold text-[#14532D]"
          >
            <CheckCircle2 className="w-6 h-6 text-[#15803D] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* ==================== VISTA CUENTA CONECTADA ==================== */}
        {currentUser ? (
          <div className="flex flex-col gap-4">
            <div className="rounded-2xl bg-[#F8FAFC] border-2 border-slate-300 p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-7 h-7 text-[#15803D] shrink-0" aria-hidden="true" />
                  <span className="text-xl font-extrabold text-[#0F172A]">
                    {currentUser.fullName}
                  </span>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-extrabold border-2 ${
                    currentUser.role === 'picker'
                      ? 'bg-blue-50 text-[#1E40AF] border-[#1E40AF]'
                      : 'bg-green-100 text-[#14532D] border-[#15803D]'
                  }`}
                >
                  {currentUser.role === 'picker'
                    ? `Asistente Picker · Sala ${currentUser.defaultRoom}`
                    : 'Cuenta Usuario (Compra normal)'}
                </span>
              </div>
              <p className="text-base font-bold text-slate-700">{currentUser.email}</p>

              {currentUser.role === 'cliente' && (
                <p className="inline-flex items-center gap-2 text-base font-extrabold text-[#15803D] pt-1">
                  <Star className="w-5 h-5 fill-amber-400 text-amber-600 shrink-0" aria-hidden="true" />
                  <span>
                    Tienes {savedProducts.length}{' '}
                    {savedProducts.length === 1 ? 'producto guardado' : 'productos guardados'} listos para comprar.
                  </span>
                </p>
              )}
            </div>

            {currentUser.role === 'picker' ? (
              <a
                href={`/picker.html?sala=${encodeURIComponent(currentUser.defaultRoom || DEFAULT_ROOM_ID)}`}
                className="inline-flex items-center justify-center gap-2 w-full min-h-[60px] px-4 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-xl font-extrabold text-center"
              >
                <ExternalLink className="w-6 h-6 shrink-0" aria-hidden="true" />
                <span>Entrar a la vista Picker</span>
              </a>
            ) : (
              /* Formulario editable de datos de compra guardados para el cliente */
              <form onSubmit={handleSaveProfile} className="flex flex-col gap-3 border-t-2 border-slate-200 pt-3">
                <h3 className="text-xl font-extrabold text-[#0F172A]">
                  Mis datos de compra guardados
                </h3>

                <div>
                  <label htmlFor="prof-name" className="block text-base font-extrabold mb-1">
                    Nombre completo
                  </label>
                  <input
                    id="prof-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full min-h-[54px] px-4 rounded-xl border-2 border-slate-500 bg-[#F8FAFC] text-lg"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="prof-phone" className="block text-base font-extrabold mb-1">
                      Teléfono de contacto
                    </label>
                    <input
                      id="prof-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+56 9 8765 4321"
                      className="w-full min-h-[54px] px-4 rounded-xl border-2 border-slate-500 bg-[#F8FAFC] text-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="prof-delivery" className="block text-base font-extrabold mb-1">
                      Entrega preferida
                    </label>
                    <select
                      id="prof-delivery"
                      value={deliveryMethod}
                      onChange={(e) => setDeliveryMethod(e.target.value)}
                      className="w-full min-h-[54px] px-3 rounded-xl border-2 border-slate-500 bg-[#F8FAFC] text-lg font-bold"
                    >
                      <option value="delivery">Despacho a domicilio</option>
                      <option value="pickup">Retiro en tienda</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="prof-address" className="block text-base font-extrabold mb-1">
                    Dirección de despacho
                  </label>
                  <input
                    id="prof-address"
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Ej: Avenida Los Aromos 452, Providencia"
                    className="w-full min-h-[54px] px-4 rounded-xl border-2 border-slate-500 bg-[#F8FAFC] text-lg"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="prof-slot" className="block text-base font-extrabold mb-1">
                      Horario preferido
                    </label>
                    <select
                      id="prof-slot"
                      value={timeSlot}
                      onChange={(e) => setTimeSlot(e.target.value)}
                      className="w-full min-h-[54px] px-3 rounded-xl border-2 border-slate-500 bg-[#F8FAFC] text-base font-bold"
                    >
                      {TIME_SLOT_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="prof-pay" className="block text-base font-extrabold mb-1">
                      Pago preferido
                    </label>
                    <select
                      id="prof-pay"
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full min-h-[54px] px-3 rounded-xl border-2 border-slate-500 bg-[#F8FAFC] text-base font-bold"
                    >
                      {PAYMENT_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 w-full min-h-[58px] px-5 rounded-xl bg-[#15803D] hover:bg-[#14532D] disabled:opacity-60 text-white text-xl font-extrabold mt-1"
                >
                  <Save className="w-6 h-6 shrink-0" aria-hidden="true" />
                  <span>{submitting ? 'Guardando en Neon…' : 'Guardar mis datos de compra'}</span>
                </button>
              </form>
            )}

            <button
              type="button"
              onClick={logoutAccount}
              className="inline-flex items-center justify-center gap-2 w-full min-h-[56px] px-4 rounded-xl bg-red-50 hover:bg-red-100 text-[#B91C1C] border-2 border-[#B91C1C] text-lg font-extrabold"
            >
              <LogOut className="w-6 h-6 shrink-0" aria-hidden="true" />
              <span>Cerrar sesión</span>
            </button>
          </div>
        ) : (
          /* ==================== VISTA INICIAR SESIÓN / CREAR CUENTA ==================== */
          <>
            <div className="grid grid-cols-2 gap-2" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'login'}
                onClick={() => {
                  setTab('login');
                  setErrorMsg('');
                }}
                className={`inline-flex items-center justify-center gap-2 min-h-[56px] px-3 rounded-xl border-2 text-lg font-extrabold transition-colors ${
                  tab === 'login'
                    ? 'bg-[#1E40AF] text-white border-[#1E40AF]'
                    : 'bg-[#F8FAFC] text-[#0F172A] border-slate-400 hover:bg-slate-200'
                }`}
              >
                <LogIn className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>Iniciar sesión</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={tab === 'register'}
                onClick={() => {
                  setTab('register');
                  setErrorMsg('');
                }}
                className={`inline-flex items-center justify-center gap-2 min-h-[56px] px-3 rounded-xl border-2 text-lg font-extrabold transition-colors ${
                  tab === 'register'
                    ? 'bg-[#1E40AF] text-white border-[#1E40AF]'
                    : 'bg-[#F8FAFC] text-[#0F172A] border-slate-400 hover:bg-slate-200'
                }`}
              >
                <UserPlus className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>Crear cuenta</span>
              </button>
            </div>

            {tab === 'login' ? (
              <form onSubmit={handleLogin} className="flex flex-col gap-3.5">
                <div>
                  <label htmlFor="login-email" className="block text-lg font-extrabold mb-1">
                    Correo electrónico
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ejemplo@correo.cl"
                    className="w-full min-h-[56px] px-4 rounded-xl border-2 border-slate-500 bg-[#F8FAFC] text-lg"
                  />
                </div>

                <div>
                  <label htmlFor="login-password" className="block text-lg font-extrabold mb-1">
                    Contraseña
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Tu contraseña"
                    className="w-full min-h-[56px] px-4 rounded-xl border-2 border-slate-500 bg-[#F8FAFC] text-lg"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 w-full min-h-[60px] px-5 rounded-xl bg-[#15803D] hover:bg-[#14532D] disabled:opacity-60 text-white text-xl font-extrabold mt-1"
                >
                  <LogIn className="w-6 h-6 shrink-0" aria-hidden="true" />
                  <span>{submitting ? 'Verificando en Neon…' : 'Entrar a mi cuenta'}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="flex flex-col gap-3.5">
                <fieldset className="flex flex-col gap-2">
                  <legend className="text-lg font-extrabold mb-1">¿Qué tipo de cuenta quieres crear?</legend>

                  <label
                    className={`flex items-start gap-3 p-3.5 rounded-xl border-2 cursor-pointer ${
                      role === 'cliente'
                        ? 'bg-green-50 border-[#15803D]'
                        : 'bg-[#F8FAFC] border-slate-400'
                    }`}
                  >
                    <input
                      type="radio"
                      name="registerRole"
                      checked={role === 'cliente'}
                      onChange={() => setRole('cliente')}
                      className="w-6 h-6 mt-0.5 accent-[#15803D] shrink-0"
                    />
                    <User className="w-6 h-6 text-[#15803D] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      <span className="block text-lg font-extrabold text-[#0F172A]">
                        Cuenta de Usuario (Adulto Mayor / Familiar)
                      </span>
                      <span className="block text-sm font-bold text-slate-700">
                        Guarda tu dirección, teléfono, pago y productos favoritos para comprar más fácil.
                      </span>
                    </span>
                  </label>

                  <label
                    className={`flex items-start gap-3 p-3.5 rounded-xl border-2 cursor-pointer ${
                      role === 'picker'
                        ? 'bg-blue-50 border-[#1E40AF]'
                        : 'bg-[#F8FAFC] border-slate-400'
                    }`}
                  >
                    <input
                      type="radio"
                      name="registerRole"
                      checked={role === 'picker'}
                      onChange={() => setRole('picker')}
                      className="w-6 h-6 mt-0.5 accent-[#1E40AF] shrink-0"
                    />
                    <PackageCheck className="w-6 h-6 text-[#1E40AF] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      <span className="block text-lg font-extrabold text-[#0F172A]">
                        Asistente de supermercado (Picker)
                      </span>
                      <span className="block text-sm font-bold text-slate-700">
                        Al entrar te llevará directo a la pantalla del Picker y su cámara.
                      </span>
                    </span>
                  </label>
                </fieldset>

                <div>
                  <label htmlFor="reg-name" className="block text-lg font-extrabold mb-1">
                    Nombre completo
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={role === 'cliente' ? 'Ej: Rosa Morales Pérez' : 'Ej: Carlos Muñoz'}
                    className="w-full min-h-[54px] px-4 rounded-xl border-2 border-slate-500 bg-[#F8FAFC] text-lg"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="reg-email" className="block text-base font-extrabold mb-1">
                      Correo electrónico
                    </label>
                    <input
                      id="reg-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="correo@ejemplo.cl"
                      className="w-full min-h-[54px] px-4 rounded-xl border-2 border-slate-500 bg-[#F8FAFC] text-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="reg-password" className="block text-base font-extrabold mb-1">
                      Contraseña (mín. 6)
                    </label>
                    <input
                      id="reg-password"
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Tu clave"
                      className="w-full min-h-[54px] px-4 rounded-xl border-2 border-slate-500 bg-[#F8FAFC] text-lg"
                    />
                  </div>
                </div>

                {/* Datos de compra listos desde el registro para cuentas de Usuario */}
                {role === 'cliente' && (
                  <div className="rounded-2xl bg-green-50/70 border-2 border-[#15803D] p-3.5 flex flex-col gap-3">
                    <span className="text-base font-extrabold text-[#14532D]">
                      Tus datos de compra (para dejarlos listos automáticamente):
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="reg-phone" className="block text-sm font-extrabold mb-1">
                          Teléfono
                        </label>
                        <input
                          id="reg-phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+56 9 8765 4321"
                          className="w-full min-h-[50px] px-3.5 rounded-xl border-2 border-slate-500 bg-white text-base"
                        />
                      </div>

                      <div>
                        <label htmlFor="reg-delivery" className="block text-sm font-extrabold mb-1">
                          Entrega preferida
                        </label>
                        <select
                          id="reg-delivery"
                          value={deliveryMethod}
                          onChange={(e) => setDeliveryMethod(e.target.value)}
                          className="w-full min-h-[50px] px-3 rounded-xl border-2 border-slate-500 bg-white text-base font-bold"
                        >
                          <option value="delivery">Despacho a domicilio</option>
                          <option value="pickup">Retiro en tienda</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="reg-address" className="block text-sm font-extrabold mb-1">
                        Dirección de entrega
                      </label>
                      <input
                        id="reg-address"
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Ej: Avenida Los Aromos 452, Providencia"
                        className="w-full min-h-[50px] px-3.5 rounded-xl border-2 border-slate-500 bg-white text-base"
                      />
                    </div>
                  </div>
                )}

                {role === 'picker' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="reg-room" className="block text-base font-extrabold mb-1">
                        Sala por defecto
                      </label>
                      <input
                        id="reg-room"
                        type="text"
                        maxLength={16}
                        value={defaultRoom}
                        onChange={(e) => setDefaultRoom(e.target.value.toUpperCase())}
                        placeholder="SAL-1001"
                        className="w-full min-h-[54px] px-4 rounded-xl border-2 border-slate-500 bg-[#F8FAFC] text-lg font-bold"
                      />
                    </div>

                    {neonStatus.requiresPickerCode && (
                      <div>
                        <label htmlFor="reg-code" className="block text-base font-extrabold mb-1">
                          Código de asistente
                        </label>
                        <input
                          id="reg-code"
                          type="password"
                          required
                          value={pickerCode}
                          onChange={(e) => setPickerCode(e.target.value)}
                          placeholder="Código secreto"
                          className="w-full min-h-[54px] px-4 rounded-xl border-2 border-slate-500 bg-[#F8FAFC] text-lg"
                        />
                      </div>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 w-full min-h-[60px] px-5 rounded-xl bg-[#15803D] hover:bg-[#14532D] disabled:opacity-60 text-white text-xl font-extrabold mt-1"
                >
                  <UserPlus className="w-6 h-6 shrink-0" aria-hidden="true" />
                  <span>
                    {submitting
                      ? 'Guardando en Neon…'
                      : role === 'picker'
                      ? 'Crear cuenta Picker y entrar'
                      : 'Crear mi cuenta de usuario'}
                  </span>
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
