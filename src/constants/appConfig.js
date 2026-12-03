/**
 * Configuración global de CompraPaso.
 * Cambia APP_NAME aquí para renombrar toda la interfaz en un solo lugar.
 */
export const APP_NAME = 'CompraPaso';

export const ASSISTANT_NAME = 'Carlos';

export const DEFAULT_ROOM_ID = 'SAL-1001';

/**
 * Los 3 modos fijos que el adulto mayor puede elegir en cualquier momento
 * desde la barra principal de la página.
 */
export const SHOPPING_MODES = {
  EASY_GUIDED: 'easy-guided', // Compra Guiada paso a paso sin cámara (Sofía + voz + cursor)
  VIDEO_CALL: 'video-call',   // Videollamada Guiada en vivo con asistente (WebRTC / Picker)
  QUICK_SOLO: 'quick-solo',   // Compra Rápida solo (Tus básicos de siempre + catálogo simple)
};

/**
 * Formatea un número entero en pesos chilenos (ej: 1290 -> "$1.290").
 */
export function formatCLP(amount) {
  const safeValue = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `$${safeValue.toLocaleString('es-CL')}`;
}
