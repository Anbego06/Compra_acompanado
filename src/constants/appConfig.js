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

/**
 * Obtiene la URL base del backend (Render) cuando el frontend corre en Vercel.
 * En local devuelve '' para usar el proxy de Vite / mismo origen.
 */
export function getBackendUrl() {
  if (typeof window !== 'undefined') {
    try {
      const params = new URLSearchParams(window.location.search);
      const fromQuery = params.get('backend');
      if (fromQuery) {
        const clean = fromQuery.trim().replace(/\/+$/, '');
        sessionStorage.setItem('sa_backend_url', clean);
        return clean;
      }
      const fromSession = sessionStorage.getItem('sa_backend_url');
      if (fromSession) return fromSession.trim().replace(/\/+$/, '');
    } catch {
      // Ignorar
    }
    const cfgUrl = window.COMPRAPASO_CONFIG && window.COMPRAPASO_CONFIG.BACKEND_URL;
    if (cfgUrl) return String(cfgUrl).trim().replace(/\/+$/, '');
  }
  const envUrl = import.meta.env.VITE_BACKEND_URL;
  return envUrl ? String(envUrl).trim().replace(/\/+$/, '') : '';
}

export function apiUrl(path) {
  const base = getBackendUrl();
  if (!base) return path;
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}
