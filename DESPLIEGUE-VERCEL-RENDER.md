# Despliegue híbrido: Frontend en Vercel + Backend en Render

Esta arquitectura separa:
- **Vercel (HTTPS rápido):** sirve la app React para el adulto mayor (`/`) y la vista del asistente (`/picker.html`).
- **Render (Node.js + Socket.io + Neon PostgreSQL):** maneja cuentas/login con Neon, salas en tiempo real y señalización WebRTC.

---

## Paso 1: Subir los cambios a GitHub

```powershell
git add .
git commit -m "Configura despliegue hibrido Vercel + Render"
git push
```

---

## Paso 2: Desplegar el Backend en Render

1. Entra a [render.com](https://render.com) e inicia sesión con **GitHub**.
2. Clic en **New +** → **Web Service** → selecciona **`Jose-1113/Compra_acompanado`**.
3. Render detectará `render.yaml` (o verifica estos datos):
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Plan:** `Free`
4. En **Environment Variables** agrega tus variables (mismas de `.env.example`):
   - `DATABASE_URL` = tu cadena de conexión de **Neon PostgreSQL**
   - `AUTH_SECRET` = un texto secreto largo cualquiera
   - `PICKER_ACCESS_CODE` = *(opcional, o déjalo vacío para demo)*
5. Pulsa **Create Web Service** y espera a que termine.
6. Copia tu URL pública de Render, por ejemplo:
   `https://comprapaso-backend.onrender.com`
   *(Verifica abriendo `https://TU-BACKEND.onrender.com/api/health` que responda `{"ok":true,...}`).*

---

## Paso 3: Desplegar el Frontend en Vercel

1. Entra a [vercel.com](https://vercel.com) e inicia sesión con **GitHub**.
2. Clic en **Add New…** → **Project** → importa **`Jose-1113/Compra_acompanado`**.
3. Vercel detectará `vercel.json` (`Vite`, `npm run build`, carpeta `dist`).
4. En **Environment Variables** agrega **una sola variable**:
   - **Name:** `VITE_BACKEND_URL`
   - **Value:** `https://TU-BACKEND.onrender.com` *(la URL de Render del Paso 2, **sin `/` al final**)*
5. Pulsa **Deploy**.

> Al compilar en Vercel, `vite.config.js` genera automáticamente `dist/config.js` con esa URL para que tanto `/` (React) como `/picker.html` se conecten a Render.

---

## Paso 4: Probar PC ↔ Celular

1. **En el PC (Adulto mayor):** abre `https://TU-APP.vercel.app/?modo=videollamada`
2. **En el Celular (Picker):** abre `https://TU-APP.vercel.app/picker.html`
3. **Importante (plan Free de Render):** si Render llevaba más de 15 minutos sin uso, tardará **~30 segundos** en despertar la primera vez (verás el mensaje `"Despertando servidor Render..."` hasta que cambie a verde `🟢 Conectado en tiempo real (Vercel + Render)`).
4. En el celular toca **📞 Transmitir cámara** y en el PC toca **📞 Ver a mi asistente en vivo**.
