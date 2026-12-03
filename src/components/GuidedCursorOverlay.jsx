import { useEffect, useRef, useState } from 'react';
import { RotateCcw, X } from 'lucide-react';

/**
 * Capa visual de guía animada:
 * - Resalta el botón exacto donde debe presionar el adulto mayor.
 * - Dibuja una línea punteada dorada desde la guía de Sofía hasta el botón.
 * - Desliza una mano señaladora de alto contraste con ondas de toque al llegar.
 * - Mantiene una etiqueta flotante ("Presiona aquí") alineada incluso al hacer scroll.
 */
export function GuidedCursorOverlay({
  active,
  animationsEnabled,
  targetSelector,
  startSelector = '#sofia-point-btn',
  beaconLabel = 'Presiona aquí',
  cursorTag = 'Toca aquí',
  hintText = '',
  replayKey = 0,
  onDismiss,
  onReplay,
}) {
  const [trailPath, setTrailPath] = useState('');
  const [cursorPos, setCursorPos] = useState(null);
  const [phase, setPhase] = useState('idle'); // 'idle' | 'gliding' | 'tapping'
  const [beaconPos, setBeaconPos] = useState(null);

  const rafRef = useRef(null);
  const scrollTimerRef = useRef(null);
  const targetRef = useRef(null);
  const phaseRef = useRef('idle');

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    const cleanup = () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (scrollTimerRef.current) {
        window.clearTimeout(scrollTimerRef.current);
        scrollTimerRef.current = null;
      }
      if (targetRef.current) {
        targetRef.current.classList.remove('guide-spotlight-ring');
        targetRef.current = null;
      }
      setTrailPath('');
      setCursorPos(null);
      setBeaconPos(null);
      setPhase('idle');
    };

    if (!active || !targetSelector) {
      cleanup();
      return cleanup;
    }

    const target = document.querySelector(targetSelector);
    if (!target) {
      cleanup();
      return cleanup;
    }

    targetRef.current = target;
    target.classList.add('guide-spotlight-ring');
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });

    const computeBeacon = (el) => {
      const rect = el.getBoundingClientRect();
      const isNearTop = rect.top < 110;
      const clampedLeft = Math.max(96, Math.min(window.innerWidth - 96, rect.left + rect.width / 2));
      setBeaconPos({
        left: clampedLeft,
        top: isNearTop ? rect.bottom + 14 : rect.top - 12,
        isBelow: isNearTop,
      });
    };

    const startGlide = () => {
      if (!targetRef.current) return;
      const rect = targetRef.current.getBoundingClientRect();
      computeBeacon(targetRef.current);

      if (!animationsEnabled) {
        setCursorPos(null);
        setTrailPath('');
        setPhase('idle');
        return;
      }

      const fingerOffsetX = 28;
      const fingerOffsetY = 10;
      const endX = rect.left + rect.width * 0.52;
      const endY = rect.top + rect.height * 0.55;

      let startX = window.innerWidth * 0.26;
      let startY = Math.max(85, endY - 210);

      const startEl = document.querySelector(startSelector);
      if (startEl) {
        const sRect = startEl.getBoundingClientRect();
        if (sRect.bottom > 20 && sRect.top < window.innerHeight - 60) {
          startX = sRect.left + sRect.width / 2;
          startY = sRect.top + sRect.height / 2;
        }
      }

      if (Math.hypot(endX - startX, endY - startY) < 120) {
        startX = Math.max(56, endX - 190);
        startY = Math.max(80, endY - 130);
      }

      const midX = (startX + endX) / 2;
      const midY = (startY + endY) / 2;
      const curveOffset = startX < endX ? -60 : 60;
      const ctrlX = Math.max(40, Math.min(window.innerWidth - 40, midX + curveOffset));
      const ctrlY = Math.max(50, midY - 40);

      setTrailPath(
        `M ${startX.toFixed(1)} ${startY.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${endX.toFixed(1)} ${endY.toFixed(1)}`
      );
      setPhase('gliding');

      const duration = 1100;
      const startedAt = performance.now();

      const easeInOutCubic = (t) =>
        t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

      const step = (now) => {
        const rawT = Math.min(1, (now - startedAt) / duration);
        const t = easeInOutCubic(rawT);
        const inv = 1 - t;
        const x = inv * inv * startX + 2 * inv * t * ctrlX + t * t * endX;
        const y = inv * inv * startY + 2 * inv * t * ctrlY + t * t * endY;

        setCursorPos({ x: x - fingerOffsetX, y: y - fingerOffsetY });

        if (rawT < 1) {
          rafRef.current = window.requestAnimationFrame(step);
        } else {
          rafRef.current = null;
          setPhase('tapping');
        }
      };

      rafRef.current = window.requestAnimationFrame(step);
    };

    scrollTimerRef.current = window.setTimeout(startGlide, 420);

    const handleViewportChange = () => {
      if (!targetRef.current) return;
      computeBeacon(targetRef.current);
      if (phaseRef.current === 'tapping') {
        const r = targetRef.current.getBoundingClientRect();
        setCursorPos({
          x: r.left + r.width * 0.52 - 28,
          y: r.top + r.height * 0.55 - 10,
        });
        setTrailPath('');
      }
    };

    window.addEventListener('scroll', handleViewportChange, { passive: true });
    window.addEventListener('resize', handleViewportChange);

    return () => {
      window.removeEventListener('scroll', handleViewportChange);
      window.removeEventListener('resize', handleViewportChange);
      cleanup();
    };
  }, [active, animationsEnabled, targetSelector, startSelector, replayKey]);

  if (!active) return null;

  return (
    <>
      {/* Línea punteada dorada */}
      {animationsEnabled && trailPath && (
        <svg
          className="fixed inset-0 w-screen h-screen z-[60] pointer-events-none overflow-visible"
          aria-hidden="true"
        >
          <path d={trailPath} fill="none" className="cp-trail-path" />
        </svg>
      )}

      {/* Etiqueta flotante con flecha sobre el botón objetivo */}
      {beaconPos && (
        <div
          aria-hidden="true"
          style={{ left: `${beaconPos.left}px`, top: `${beaconPos.top}px` }}
          className={`cp-beacon fixed z-[65] pointer-events-none flex items-center ${
            beaconPos.isBelow
              ? 'flex-col-reverse -translate-x-1/2'
              : 'flex-col -translate-x-1/2 -translate-y-full'
          }`}
        >
          <span className="rounded-full bg-[#0F172A] text-white border-[3px] border-amber-400 px-4 py-1.5 text-base font-extrabold whitespace-nowrap shadow-lg">
            {beaconLabel}
          </span>
          <span
            className={
              beaconPos.isBelow
                ? 'w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-b-[11px] border-b-amber-400'
                : 'w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[11px] border-t-amber-400'
            }
          />
        </div>
      )}

      {/* Mano / cursor animado con ondas de toque */}
      {animationsEnabled && cursorPos && (
        <div
          aria-hidden="true"
          style={{ transform: `translate3d(${cursorPos.x}px, ${cursorPos.y}px, 0)` }}
          className="fixed top-0 left-0 z-[70] pointer-events-none flex items-start gap-2 will-change-transform"
        >
          <div className="relative">
            {phase === 'tapping' && (
              <>
                <span className="cp-cursor-ripple absolute top-[2px] left-[18px] w-6 h-6 rounded-full border-4 border-amber-500 bg-amber-400/30" />
                <span className="cp-cursor-ripple-delay absolute top-[2px] left-[18px] w-6 h-6 rounded-full border-4 border-amber-500 bg-amber-400/25" />
              </>
            )}

            <svg
              viewBox="0 0 64 64"
              width="56"
              height="56"
              fill="none"
              className={`block drop-shadow-lg ${
                phase === 'gliding'
                  ? 'cp-hand-gliding'
                  : phase === 'tapping'
                  ? 'cp-hand-tapping'
                  : ''
              }`}
            >
              <ellipse cx="34" cy="56" rx="16" ry="4.5" fill="rgba(15,23,42,0.22)" />
              <path
                d="M24 10 C24 6.7 26.7 4 30 4 C33.3 4 36 6.7 36 10 L36 25 C37.2 24.3 38.6 24 40 24 C42.8 24 45 25.8 45.8 28.2 C47 27.6 48.2 27.4 49.5 27.6 C52.8 28.1 55 31 55 34.4 L55 41 C55 49.5 48.2 55 39.5 55 L31 55 C24.5 55 20.3 51.8 17.4 46.8 L11.4 36.2 C9.8 33.4 10.8 29.8 13.6 28.2 C16.3 26.7 19.8 27.6 21.4 30.2 L24 34.4 L24 10 Z"
                fill="#FFFFFF"
                stroke="#0F172A"
                strokeWidth="3.6"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <path d="M28 49 L44 49" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
              <circle cx="30" cy="9.5" r="3" fill="#F59E0B" />
            </svg>
          </div>

          <span className="mt-2 rounded-full bg-amber-400 text-[#0F172A] border-2 border-[#0F172A] px-3 py-1 text-sm font-extrabold whitespace-nowrap shadow-md">
            {cursorTag}
          </span>
        </div>
      )}

      {/* Barra inferior discreta y clara para repetir o cerrar el señalador */}
      {hintText && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[75] w-[min(94vw,640px)] rounded-2xl bg-[#0F172A] text-white border-[3px] border-amber-400 shadow-2xl px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <p className="text-base sm:text-lg font-bold leading-snug">{hintText}</p>
          <div className="flex items-center gap-2 shrink-0">
            {animationsEnabled && (
              <button
                type="button"
                onClick={onReplay}
                className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0F172A] text-base font-extrabold transition-colors"
              >
                <RotateCcw className="w-5 h-5" aria-hidden="true" />
                <span>Ver de nuevo</span>
              </button>
            )}
            <button
              type="button"
              onClick={onDismiss}
              className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-3.5 rounded-xl bg-white hover:bg-slate-200 text-[#0F172A] text-base font-extrabold transition-colors"
            >
              <X className="w-5 h-5" aria-hidden="true" />
              <span>Entendido</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
