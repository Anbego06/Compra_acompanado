import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  ExternalLink,
  LogIn,
  LogOut,
  PackageCheck,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import { DEFAULT_ROOM_ID } from '../constants/appConfig';
import { useShoppingSession } from '../hooks/useShoppingSession';

/**
 * Ventana de acceso y registro conectada a Neon PostgreSQL.
 * - Si el usuario ingresa o se registra con rol "picker", entra directo a la vista Picker (`/picker.html`).
 * - Si es cliente normal (o si cierra la ventana sin iniciar sesión), sigue comprando normalmente.
 */
export function AccountModal() {
  const {
    authModalOpen,
    setAuthModalOpen,
    currentUser,
    neonStatus,
    roomId,
    refreshAuthStatus,
    loginWithNeon,
    registerWithNeon,
    logoutAccount,
  } = useShoppingSession();

  const [tab, setTab] = useState('login'); // 'login' | 'register'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('picker'); // Por defecto facilita crear cuenta de Picker
  const [defaultRoom, setDefaultRoom] = useState(roomId || DEFAULT_ROOM_ID);
  const [pickerCode, setPickerCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (authModalOpen) {
      setErrorMsg('');
      setDefaultRoom(roomId || DEFAULT_ROOM_ID);
      refreshAuthStatus();
    }
  }, [authModalOpen, roomId, refreshAuthStatus]);

  if (!authModalOpen) return null;

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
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
    setSubmitting(true);
    try {
      await registerWithNeon({
        fullName,
        email,
        password,
        role,
        pickerCode,
        defaultRoom,
      });
      setPassword('');
    } catch (err) {
      setErrorMsg(err?.message || 'Error al crear la cuenta.');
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
      <div className="w-full max-w-lg max-h-[92dvh] overflow-y-auto bg-white text-[#0F172A] rounded-2xl border-4 border-[#15803D] shadow-2xl p-5 sm:p-6 flex flex-col gap-4">
        {/* Encabezado */}
        <div className="flex items-start justify-between gap-3 border-b-2 border-slate-200 pb-3">
          <div>
            <h2 id="account-modal-title" className="text-2xl font-extrabold text-[#0F172A]">
              {currentUser ? 'Tu cuenta' : 'Acceso a cuenta / Asistente Picker'}
            </h2>
            <p className="text-base text-slate-700 font-bold mt-0.5">
              Si tu cuenta es de asistente (Picker), entrarás directo a la vista de tienda. Si no, sigues comprando normal.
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
                {neonStatus.error || 'Agrega DATABASE_URL en tu archivo .env y ejecuta "npm run server".'}
              </span>
            )}
          </div>
        </div>

        {/* Vista si ya inició sesión */}
        {currentUser ? (
          <div className="flex flex-col gap-4">
            <div className="rounded-2xl bg-[#F8FAFC] border-2 border-slate-300 p-4 flex flex-col gap-2">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-7 h-7 text-[#15803D] shrink-0" aria-hidden="true" />
                <span className="text-xl font-extrabold text-[#0F172A]">
                  {currentUser.fullName}
                </span>
              </div>
              <p className="text-base font-bold text-slate-700">{currentUser.email}</p>
              <span
                className={`inline-flex self-start items-center gap-1.5 rounded-full px-3 py-1 text-base font-extrabold border-2 ${
                  currentUser.role === 'picker'
                    ? 'bg-blue-50 text-[#1E40AF] border-[#1E40AF]'
                    : 'bg-green-100 text-[#14532D] border-[#15803D]'
                }`}
              >
                {currentUser.role === 'picker'
                  ? `Asistente verificado (Picker) · Sala ${currentUser.defaultRoom}`
                  : 'Cuenta Cliente (Compra normal)'}
              </span>
            </div>

            {currentUser.role === 'picker' && (
              <a
                href={`/picker.html?sala=${encodeURIComponent(currentUser.defaultRoom || DEFAULT_ROOM_ID)}`}
                className="inline-flex items-center justify-center gap-2 w-full min-h-[60px] px-4 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-xl font-extrabold text-center"
              >
                <ExternalLink className="w-6 h-6 shrink-0" aria-hidden="true" />
                <span>Entrar a la vista Picker</span>
              </a>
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
          <>
            {/* Pestañas Iniciar sesión / Crear cuenta */}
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

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl bg-red-50 border-2 border-[#B91C1C] p-3.5 flex items-start gap-2.5 text-base font-extrabold text-[#0F172A]"
              >
                <AlertTriangle className="w-6 h-6 text-[#B91C1C] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Formulario Iniciar sesión */}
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
                  <span>{submitting ? 'Verificando en Neon…' : 'Entrar'}</span>
                </button>
              </form>
            ) : (
              /* Formulario Crear cuenta (Picker o Cliente) */
              <form onSubmit={handleRegister} className="flex flex-col gap-3.5">
                <fieldset className="flex flex-col gap-2">
                  <legend className="text-lg font-extrabold mb-1">Tipo de cuenta:</legend>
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
                        Al ingresar te llevará directo a la pantalla del Picker y cámara.
                      </span>
                    </span>
                  </label>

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
                        Cliente (Adulto Mayor / Familiar)
                      </span>
                      <span className="block text-sm font-bold text-slate-700">
                        Sigues comprando normalmente en esta misma página.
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
                    placeholder="Ej: Carlos Muñoz"
                    className="w-full min-h-[56px] px-4 rounded-xl border-2 border-slate-500 bg-[#F8FAFC] text-lg"
                  />
                </div>

                <div>
                  <label htmlFor="reg-email" className="block text-lg font-extrabold mb-1">
                    Correo electrónico
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="carlos@comprapaso.cl"
                    className="w-full min-h-[56px] px-4 rounded-xl border-2 border-slate-500 bg-[#F8FAFC] text-lg"
                  />
                </div>

                <div>
                  <label htmlFor="reg-password" className="block text-lg font-extrabold mb-1">
                    Contraseña (mínimo 6 caracteres)
                  </label>
                  <input
                    id="reg-password"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Crea una contraseña"
                    className="w-full min-h-[56px] px-4 rounded-xl border-2 border-slate-500 bg-[#F8FAFC] text-lg"
                  />
                </div>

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
                        className="w-full min-h-[56px] px-4 rounded-xl border-2 border-slate-500 bg-[#F8FAFC] text-lg font-bold"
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
                          className="w-full min-h-[56px] px-4 rounded-xl border-2 border-slate-500 bg-[#F8FAFC] text-lg"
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
                      : 'Crear mi cuenta cliente'}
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
