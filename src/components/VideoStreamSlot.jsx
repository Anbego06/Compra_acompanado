import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  Settings,
  ShieldCheck,
  Video,
} from 'lucide-react';
import { ASSISTANT_NAME } from '../constants/appConfig';
import { useShoppingSession } from '../hooks/useShoppingSession';

/**
 * Panel de Videollamada Guiada en vivo unificado con el motor real WebRTC/Jitsi/Daily
 * de tu compañero (`public/videocall.js` + `public/realtime.js` + `server.js`).
 *
 * Características pensadas para adultos mayores:
 * - Video unidireccional: solo el asistente muestra su cámara del supermercado; la cámara del adulto mayor
 *   permanece apagada para cuidar su privacidad.
 * - Audio bidireccional con botón grande "Audio activo" / "Silenciado".
 * - Opciones técnicas de sala y conexión guardadas en un menú desplegable discreto para no confundir.
 */
export function VideoStreamSlot() {
  const {
    roomId,
    syncMode,
    syncLabel,
    peerConnected,
    isCallActive,
    setIsCallActive,
    connectRoom,
    sendWebRtcSignal,
    registerCallBridge,
    simulatePickerProduct,
  } = useShoppingSession();

  const videoContainerRef = useRef(null);
  const callCtrlRef = useRef(null);

  const [callMode, setCallMode] = useState('webrtc');
  const [isMuted, setIsMuted] = useState(false);
  const [callInfo, setCallInfo] = useState('');
  const [showRoomOptions, setShowRoomOptions] = useState(false);

  const [roomDraft, setRoomDraft] = useState(roomId);
  const [provider, setProvider] = useState('webrtc');
  const [dailyUrl, setDailyUrl] = useState('');

  useEffect(() => {
    setRoomDraft(roomId);
  }, [roomId]);

  useEffect(() => {
    if (!videoContainerRef.current || typeof window === 'undefined' || !window.SuperCall) {
      return undefined;
    }

    const ctrl = window.SuperCall.createCallController(videoContainerRef.current, {
      role: 'cliente',
      sendSignal: (sig) => sendWebRtcSignal(sig),
      placeholderHtml: '',
      onState: (active, activeMode) => {
        setIsCallActive(active);
        setCallMode(activeMode || 'webrtc');
        if (!active) {
          setIsMuted(false);
          setCallInfo('');
        }
      },
      onInfo: (msg) => setCallInfo(msg),
      onError: (msg) => setCallInfo(msg),
    });

    callCtrlRef.current = ctrl;
    registerCallBridge({
      onSignal: (data) => ctrl.handleSignal(data),
      onPeerReady: () => ctrl.notifyPeerReady(),
      onForceStop: () => ctrl.stop(),
    });

    return () => {
      ctrl.stop();
      callCtrlRef.current = null;
      registerCallBridge({ onSignal: null, onPeerReady: null, onForceStop: null });
    };
  }, [registerCallBridge, sendWebRtcSignal, setIsCallActive]);

  const handleStartCall = () => {
    if (!callCtrlRef.current) return;
    callCtrlRef.current.start({
      provider,
      dailyUrl,
      roomId,
      displayName: 'Cliente CompraPaso',
    });
  };

  const handleStopCall = () => {
    if (callCtrlRef.current) {
      callCtrlRef.current.stop();
    }
  };

  const handleToggleMute = () => {
    if (!callCtrlRef.current) return;
    const mutedNow = callCtrlRef.current.toggleMute();
    setIsMuted(Boolean(mutedNow));
  };

  const handleRoomSubmit = (e) => {
    e.preventDefault();
    connectRoom(roomDraft);
  };

  const pickerUrl = `/picker.html?sala=${encodeURIComponent(roomId)}`;

  return (
    <section
      aria-label={`Videollamada guiada con tu asistente ${ASSISTANT_NAME}`}
      className="bg-[#0F172A] text-white rounded-2xl border-2 border-slate-700 p-4 sm:p-5 flex flex-col gap-3.5 shadow-md"
    >
      {/* Encabezado claro de estado */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className={`inline-flex items-center gap-2.5 rounded-full px-3.5 py-1.5 border-2 ${
            isCallActive
              ? 'bg-emerald-950 border-emerald-400'
              : peerConnected
              ? 'bg-blue-950 border-blue-300'
              : 'bg-slate-800 border-slate-500'
          }`}
        >
          <span
            className={`h-3.5 w-3.5 rounded-full ${
              isCallActive
                ? 'bg-emerald-400 animate-pulse'
                : peerConnected
                ? 'bg-emerald-400'
                : 'bg-amber-300'
            }`}
            aria-hidden="true"
          />
          <span className="text-base font-extrabold text-white leading-tight">
            {isCallActive
              ? `En vivo con tu asistente: ${ASSISTANT_NAME}`
              : peerConnected
              ? `Tu asistente ${ASSISTANT_NAME} está listo`
              : `Sala ${roomId} · ${syncLabel}`}
          </span>
        </div>

        <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-200">
          <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Tu cámara permanece apagada</span>
        </span>
      </div>

      {/* Contenedor real del video (WebRTC / Jitsi / Daily) + estado de espera amable */}
      <div className="relative rounded-2xl bg-slate-900 border-2 border-slate-700 overflow-hidden min-h-[240px] lg:min-h-[320px] flex items-center justify-center">
        {/* Nodo donde SuperCall inyecta <video> o <iframe> */}
        <div
          ref={videoContainerRef}
          className={`w-full h-full min-h-[240px] lg:min-h-[320px] [&>video]:w-full [&>video]:h-full [&>video]:object-cover [&>iframe]:w-full [&>iframe]:min-h-[320px] [&>iframe]:border-0 ${
            isCallActive ? 'block' : 'hidden'
          }`}
        />

        {!isCallActive && (
          <div className="p-5 text-center flex flex-col items-center gap-3 max-w-md">
            <div className="w-16 h-16 rounded-full bg-[#15803D] border-2 border-emerald-300 flex items-center justify-center">
              <Video className="w-8 h-8 text-white" aria-hidden="true" />
            </div>
            <h2 className="text-2xl font-extrabold text-white leading-tight">
              Compra acompañado por videollamada
            </h2>
            <p className="text-base sm:text-lg text-slate-200 leading-snug">
              Toca el botón verde para ver la cámara de <strong>{ASSISTANT_NAME}</strong> en el supermercado. Tú solo hablas, sin encender tu cámara.
            </p>
          </div>
        )}
      </div>

      {callInfo && (
        <p
          role="status"
          className="rounded-xl bg-slate-800 border border-slate-600 px-3.5 py-2 text-base font-bold text-emerald-200"
        >
          {callInfo}
        </p>
      )}

      {/* Botones principales grandes >= 56px */}
      {!isCallActive ? (
        <button
          type="button"
          onClick={handleStartCall}
          className="inline-flex items-center justify-center gap-2.5 w-full min-h-[60px] px-5 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-xl font-extrabold border-2 border-emerald-300 transition-colors"
        >
          <PhoneCall className="w-6 h-6 shrink-0" aria-hidden="true" />
          <span>Ver a mi asistente en vivo</span>
        </button>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {callMode === 'webrtc' && (
            <button
              type="button"
              onClick={handleToggleMute}
              aria-pressed={isMuted}
              className={`inline-flex items-center justify-center gap-2 min-h-[56px] px-4 rounded-xl text-lg font-extrabold border-2 transition-colors ${
                isMuted
                  ? 'bg-slate-700 hover:bg-slate-600 text-white border-amber-300'
                  : 'bg-[#1E40AF] hover:bg-[#1E3A8A] text-white border-blue-300'
              }`}
            >
              {isMuted ? (
                <>
                  <MicOff className="w-6 h-6 shrink-0" aria-hidden="true" />
                  <span>Voz silenciada</span>
                </>
              ) : (
                <>
                  <Mic className="w-6 h-6 shrink-0" aria-hidden="true" />
                  <span>Audio activo</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={handleStopCall}
            className={`inline-flex items-center justify-center gap-2 min-h-[56px] px-4 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-lg font-extrabold border-2 border-red-300 transition-colors ${
              callMode !== 'webrtc' ? 'sm:col-span-2' : ''
            }`}
          >
            <PhoneOff className="w-6 h-6 shrink-0" aria-hidden="true" />
            <span>Finalizar llamada</span>
          </button>
        </div>
      )}

      {/* Opciones de sala y vista del asistente (desplegable discreto para acompañantes/demo) */}
      <div className="border-t border-slate-700 pt-2.5">
        <button
          type="button"
          onClick={() => setShowRoomOptions((v) => !v)}
          aria-expanded={showRoomOptions}
          className="inline-flex items-center justify-between w-full min-h-[48px] px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-base font-bold transition-colors"
        >
          <span className="inline-flex items-center gap-2">
            <Settings className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>Opciones de sala ({roomId}) y pantalla del asistente</span>
          </span>
          {showRoomOptions ? (
            <ChevronUp className="w-5 h-5 shrink-0" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-5 h-5 shrink-0" aria-hidden="true" />
          )}
        </button>

        {showRoomOptions && (
          <div className="mt-3 rounded-xl bg-slate-800 border border-slate-600 p-3.5 flex flex-col gap-3 text-base">
            <form onSubmit={handleRoomSubmit} className="flex flex-wrap items-end gap-2">
              <div className="flex-1 min-w-[140px]">
                <label htmlFor="room-code-input" className="block text-sm font-bold text-slate-200 mb-1">
                  Código de sala compartido:
                </label>
                <input
                  id="room-code-input"
                  type="text"
                  value={roomDraft}
                  onChange={(e) => setRoomDraft(e.target.value.toUpperCase())}
                  maxLength={16}
                  className="w-full min-h-[48px] px-3 rounded-lg bg-slate-900 border-2 border-slate-500 text-white font-bold"
                />
              </div>
              <button
                type="submit"
                className="min-h-[48px] px-4 rounded-lg bg-[#1E40AF] hover:bg-[#1E3A8A] text-white font-extrabold"
              >
                Conectar sala
              </button>
            </form>

            <div>
              <label htmlFor="video-provider-select" className="block text-sm font-bold text-slate-200 mb-1">
                Tipo de conexión de video ({syncMode === 'socket' ? 'Servidor en vivo' : 'Modo local mismo navegador'}):
              </label>
              <select
                id="video-provider-select"
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
                className="w-full min-h-[48px] px-3 rounded-lg bg-slate-900 border-2 border-slate-500 text-white font-bold"
              >
                <option value="webrtc">Video directo (recomendado, solo cámara del asistente)</option>
                <option value="jitsi">Jitsi Meet (respaldo externo)</option>
                <option value="daily">Daily.co (URL personalizada)</option>
              </select>
            </div>

            {provider === 'daily' && (
              <input
                type="url"
                value={dailyUrl}
                onChange={(e) => setDailyUrl(e.target.value)}
                placeholder="https://tu-equipo.daily.co/sala1"
                className="w-full min-h-[48px] px-3 rounded-lg bg-slate-900 border-2 border-slate-500 text-white font-bold"
              />
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <a
                href={pickerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-3 rounded-lg bg-white hover:bg-slate-200 text-[#0F172A] font-extrabold text-center"
              >
                <ExternalLink className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>Abrir vista del asistente</span>
              </a>

              <button
                type="button"
                onClick={simulatePickerProduct}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-3 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#0F172A] font-extrabold"
              >
                <Camera className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>Probar producto en cámara</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
