import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function injectBackendConfig() {
  return {
    name: 'inject-backend-config',
    closeBundle() {
      const backendUrl = (process.env.VITE_BACKEND_URL || '').trim().replace(/\/+$/, '');
      if (!backendUrl) return;
      const outPath = path.resolve('dist', 'config.js');
      if (!fs.existsSync(path.dirname(outPath))) return;
      const content = `window.COMPRAPASO_CONFIG = ${JSON.stringify({ BACKEND_URL: backendUrl }, null, 2)};\n`;
      fs.writeFileSync(outPath, content, 'utf8');
    },
  };
}

export default defineConfig({
  plugins: [react(), injectBackendConfig()],
  server: {
    proxy: {
      '/socket.io': {
        target: 'http://localhost:3000',
        ws: true,
        changeOrigin: true,
      },
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
});
