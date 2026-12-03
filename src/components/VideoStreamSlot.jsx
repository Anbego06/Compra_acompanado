import { Mic, MicOff, PhoneCall, PhoneOff, Video } from 'lucide-react';
import { ASSISTANT_NAME } from '../constants/appConfig';
import { useShoppingSession } from '../hooks/useShoppingSession';

/**
 * Mitad superior (~42% de altura) de la vista guiada en vivo.
 * Muestra la videollamada con el asistente ("picker") en el supermercado
 * con controles táctiles grandes y etiquetas explícitas.
 */
export function VideoStreamSlot() {
  const { isCallActive, isMuted, toggleMute, endCall, reconnectCall } = useShoppingSession();

  return (
    <section
      aria-label={`Videollamada con tu asistente ${ASSISTANT_NAME}`}
      className="relative flex flex-col justify-between bg-[#0F172A] text-white px-4 py-3 lg:p-6 border-b-4 lg:border-b-0 lg:border-r-4 border-slate-300 shrink-0 h-[42%] min-h-[235px] max-h-[340px] lg:h-full lg:min-h-0 lg:max-h-none"
    >
      {/* =====================================================================
          ESPACIO PARA INTEGRACIÓN DE VIDEO EN VIVO (Jitsi / Daily / LiveKit)
          Reemplaza el bloque central del placeholder por tu iframe o componente
          de SDK real, por ejemplo:
            - Jitsi: <JitsiMeeting roomName="CompraPaso-Sala-1" ... />
            - Daily: <iframe src="https://tu-dominio.daily.co/sala" allow="camera; microphone" />
            - LiveKit: <LiveKitRoom token={token} serverUrl={url}><VideoConference /></LiveKitRoom>
         ===================================================================== */}

      {/* Encabezado de estado de la llamada */}
      <div className="flex items-center justify-between gap-2 z-10">
        {isCallActive ? (
          <div className="inline-flex items-center gap-2.5 rounded-full bg-slate-950/90 border-2 border-emerald-400 px-3.5 py-1.5">
            <span className="h-3.5 w-3.5 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
            <span className="text-base font-bold text-white leading-tight">
              En vivo con tu asistente: {ASSISTANT_NAME}
            </span>
          </div>
        ) : (
          <div className="inline-flex items-center gap-2.5 rounded-full bg-slate-800 border-2 border-slate-500 px-3.5 py-1.5">
            <span className="h-3.5 w-3.5 rounded-full bg-slate-400" aria-hidden="true" />
            <span className="text-base font-bold text-white leading-tight">
              Llamada finalizada
            </span>
          </div>
        )}
      </div>

      {/* Área visual central de cámara */}
      <div className="flex-1 min-h-0 flex flex-col items-center justify-center my-2 lg:my-4 rounded-2xl bg-slate-800/90 border border-slate-700 px-3 lg:px-6 py-2 lg:py-6 text-center overflow-hidden">
        {isCallActive ? (
          <>
            <div className="w-12 h-12 lg:w-20 lg:h-20 rounded-full bg-[#15803D] border-2 border-emerald-300 flex items-center justify-center mb-1.5 lg:mb-4 shrink-0">
              <Video className="w-6 h-6 lg:w-10 lg:h-10 text-white" aria-hidden="true" />
            </div>
            <p className="text-lg lg:text-2xl font-bold text-white leading-tight">
              {ASSISTANT_NAME} está en el pasillo contigo
            </p>
            <p className="text-sm sm:text-base lg:text-lg text-slate-200 leading-snug mt-0.5 lg:mt-2 max-w-md">
              Los productos que muestre en cámara aparecerán en el panel de compras para que los agregues fácilmente.
            </p>
          </>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <p className="text-lg font-bold text-white">
              La videollamada con {ASSISTANT_NAME} está cerrada.
            </p>
            <button
              type="button"
              onClick={reconnectCall}
              className="inline-flex items-center justify-center gap-2.5 min-h-[56px] px-5 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-lg font-bold border-2 border-emerald-300 transition-colors"
            >
              <PhoneCall className="w-6 h-6" aria-hidden="true" />
              Volver a llamar a {ASSISTANT_NAME}
            </button>
          </div>
        )}
      </div>

      {/* Controles inferiores grandes con texto explícito */}
      {isCallActive && (
        <div className="grid grid-cols-2 gap-3 z-10">
          <button
            type="button"
            onClick={toggleMute}
            aria-pressed={isMuted}
            className={`inline-flex items-center justify-center gap-2 min-h-[56px] px-3 rounded-xl text-lg font-bold border-2 transition-colors ${
              isMuted
                ? 'bg-slate-700 hover:bg-slate-600 text-white border-amber-300'
                : 'bg-[#1E40AF] hover:bg-[#1E3A8A] text-white border-blue-300'
            }`}
          >
            {isMuted ? (
              <>
                <MicOff className="w-6 h-6 shrink-0" aria-hidden="true" />
                <span>Silenciado</span>
              </>
            ) : (
              <>
                <Mic className="w-6 h-6 shrink-0" aria-hidden="true" />
                <span>Audio activo</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={endCall}
            className="inline-flex items-center justify-center gap-2 min-h-[56px] px-3 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-lg font-bold border-2 border-red-300 transition-colors"
          >
            <PhoneOff className="w-6 h-6 shrink-0" aria-hidden="true" />
            <span>Finalizar llamada</span>
          </button>
        </div>
      )}
    </section>
  );
}
