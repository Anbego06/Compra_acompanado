/**
 * Configuración global de la aplicación.
 * Cambia APP_NAME aquí para renombrar toda la interfaz automáticamente.
 */
export const APP_NAME = 'CompraPaso';

export const ASSISTANT_NAME = 'Carlos';

export const AUTONOMY_LEVELS = {
  GUIDED: 'guided',           // Compra 1: Videollamada en vivo + Interfaz Espejo
  MIXED: 'mixed',             // Compra 2: Favoritos primero, luego videollamada
  AUTONOMOUS: 'autonomous',   // Compra 3: Catálogo simple sin videollamada abierta
  EASY_GUIDED: 'easy-guided', // Compra Fácil: 4 pasos guiados sin cámara + cursor animado y voz
};

/**
 * Formatea un número entero en pesos chilenos (ej: 1290 -> "$1.290").
 */
export function formatCLP(amount) {
  const safeValue = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `$${safeValue.toLocaleString('es-CL')}`;
}
