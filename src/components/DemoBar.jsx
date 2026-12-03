import { Camera, Layers } from 'lucide-react';
import { AUTONOMY_LEVELS } from '../constants/appConfig';
import { useShoppingSession } from '../hooks/useShoppingSession';

/**
 * Barra superior discreta exclusivamente para la demostración de hackathon.
 * Permite alternar entre los 3 niveles progresivos de autonomía y simular
 * el envío de productos en vivo desde la cámara del asistente ("picker").
 */
export function DemoBar() {
  const { autonomyLevel, selectAutonomyLevel, simulatePickerProduct } = useShoppingSession();

  const levels = [
    { id: AUTONOMY_LEVELS.GUIDED, label: 'Compra 1 (Guiada)' },
    { id: AUTONOMY_LEVELS.MIXED, label: 'Compra 2 (Mixta)' },
    { id: AUTONOMY_LEVELS.AUTONOMOUS, label: 'Compra 3 (Autónoma)' },
    { id: AUTONOMY_LEVELS.EASY_GUIDED, label: 'Compra Fácil (Sin cámara)' },
  ];

  return (
    <aside
      aria-label="Controles de demostración para hackathon"
      className="w-full bg-slate-900 text-slate-100 border-b border-slate-700 px-3 sm:px-5 py-2"
    >
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-2">
        <div className="flex items-center justify-between md:justify-start gap-3 text-xs text-slate-300">
          <span className="inline-flex items-center gap-1.5 font-semibold tracking-wide uppercase shrink-0">
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            Panel de demostración
          </span>
          <button
            type="button"
            onClick={simulatePickerProduct}
            className="md:hidden inline-flex items-center gap-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-2.5 py-1.5 text-xs transition-colors"
          >
            <Camera className="w-3.5 h-3.5" aria-hidden="true" />
            Simular producto del Picker
          </button>
        </div>

        <div className="flex flex-col md:flex-row md:items-center gap-2">
          <div className="grid grid-cols-2 sm:grid-cols-4 md:flex gap-1.5" role="group" aria-label="Nivel de autonomía">
            {levels.map((lvl) => {
              const isActive = autonomyLevel === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => selectAutonomyLevel(lvl.id)}
                  aria-pressed={isActive}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-bold leading-tight transition-colors border ${
                    isActive
                      ? 'bg-white text-slate-950 border-white'
                      : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
                  }`}
                >
                  {lvl.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={simulatePickerProduct}
            className="hidden md:inline-flex items-center gap-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-3 py-1.5 text-xs transition-colors shrink-0"
          >
            <Camera className="w-3.5 h-3.5" aria-hidden="true" />
            Simular producto del Picker
          </button>
        </div>
      </div>
    </aside>
  );
}
