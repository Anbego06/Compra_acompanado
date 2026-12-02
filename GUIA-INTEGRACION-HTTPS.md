# Guía paso a paso: Videollamada + Vista Picker + Tiempo real + HTTPS

Todos estos módulos se crearon en **archivos nuevos**, sin modificar `index.html`, `styles.css` ni `app.js`.

## Archivos nuevos creados

- `package.json` y `server.js`: Servidor Node.js (Express + Socket.io) para sincronización en tiempo real entre dispositivos.
- `shared-catalog.js`: Catálogo de 30 productos con códigos de barras simulados (`EAN-13` del `7801000000001` al `7801000000030`).
- `realtime.js`: Cliente de tiempo real con **Socket.io** y respaldo automático en **BroadcastChannel** (funciona incluso en 2 pestañas sin servidor).
- `videocall.js`: Videollamada unidireccional en video (**solo el Picker activa su cámara**; el adulto mayor solo la ve y conversa por voz). Incluye modo **WebRTC directo** (por defecto, vía Socket.io) y opciones de **Jitsi Meet** / **Daily.co**.
- `picker.html`, `picker.css`, `picker.js`: **Vista Picker** (selector, escáner con cámara `BarcodeDetector` / lector USB / botones de prueba, estados del pedido y reemplazos).
- `asistido.html`, `asistido.css`, `asistido.js`: **Vista Adulto Mayor Asistido** (videollamada grande, avisos con lectura en voz alta, aceptación de reemplazos y carrito en vivo).

---

## Paso 1: Instalar dependencias y levantar el servidor local

Abra una terminal en `c:\Users\anton\Downloads\Hackaton` y ejecute:

```powershell
npm install
npm start
```

Luego abra en su navegador (en `localhost` la cámara y el micrófono ya funcionan sin certificado extra):

- **Vista Picker (celular/PC del asistente):** `http://localhost:3000/picker.html`
- **Vista Adulto Mayor Asistido:** `http://localhost:3000/asistido.html`
- **Tienda original autónoma:** `http://localhost:3000/index.html`

> Asegúrese de que ambas vistas tengan el mismo **Código de sala** (por defecto `SAL-1001`) y el indicador en verde `🟢 Conectado en tiempo real (Socket.io)`.

---

## Paso 2: Cómo probar el flujo completo

1. En `picker.html`, use el escáner con cámara (`📷 Activar escáner con cámara`), escriba un código EAN (ej. `7801000000006` para Leche entera) o toque cualquier botón rápido.
2. Observe cómo aparece **al instante** en `asistido.html` con una notificación.
3. En `picker.html`, cambie el estado del producto a `🔍 Buscando`, `✅ En canasto` o `🔄 Sin stock / Reemplazo` y proponga un sustituto.
4. En `asistido.html`, verá el aviso del reemplazo con los botones grandes **✔ Sí, cambiar** / **✖ No, quitar**.
5. Toque **📞 Transmitir cámara** en el Picker y **📞 Ver a mi asistente** en `asistido.html`:
   - El adulto mayor **nunca enciende su cámara** (solo se solicita micrófono opcional para conversar).
   - El Picker ve únicamente su propia transmisión (puede cambiar entre cámara trasera/frontal con **🔄 Cambiar cámara** y escanear códigos de barras usando esa misma cámara activa).
   - Si cambia el modo a **Jitsi Meet**, la vista del adulto mayor bloquea el permiso de cámara en el `iframe` (`allow="microphone; ..."` sin `camera`) y desactiva su video saliente.

---

## Paso 3: Por qué necesita HTTPS y cómo desplegarlo rápido

Los navegadores bloquean el uso de **cámara (escáner y videollamada)** y **micrófono** cuando se entra desde otro celular o computadora usando `http://192.168.x.x` sin HTTPS.

### Opción A: Túnel HTTPS en 1 minuto (ideal para hackathon o demo desde su PC)

Con `npm start` corriendo en el puerto `3000`, abra una segunda terminal y use **Cloudflare Tunnel** (gratis, sin cuenta obligatoria):

```powershell
cloudflared tunnel --url http://localhost:3000
```

Le dará una URL `https://algo.trycloudflare.com`. Ábrala en su celular (`https://.../picker.html`) y en otra computadora (`https://.../asistido.html`). Ya tendrá **HTTPS + Socket.io + Cámara + Micrófono** funcionando entre dispositivos reales.

*(Alternativa equivalente: `ngrok http 3000`.)*

### Opción B: Despliegue permanente en la nube con HTTPS (Render o Railway)

1. Suba esta carpeta a un repositorio de GitHub.
2. En **Render.com** o **Railway.app**, cree un nuevo **Web Service** conectado al repositorio.
3. Configure:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. La plataforma entrega automáticamente una URL con **HTTPS** (ej. `https://superamigo.onrender.com`) compatible con WebSockets (`Socket.io`), cámara y videollamada.

---

## Paso 4: Opciones alternativas (Daily / LiveKit / Firebase / Supabase)

- **Daily.co:** Cree una sala gratuita en [daily.co](https://www.daily.co), seleccione `Daily.co (URL de sala)` en el selector de videollamada de `picker.html` y `asistido.html`, y pegue la URL de su sala.
- **Jitsi sin login de moderador:** Si `meet.jit.si` solicita iniciar sesión al primer participante, cambie el selector a `Jitsi Alternativo (meet.ffmuc.net)` o use una URL de Daily.co.
- **Firebase / Supabase en lugar de Socket.io:** Solo debe reemplazar `connect`, `sendState` y `sendEvent` dentro de `realtime.js` manteniendo la misma interfaz (`SuperSync.createSync`), sin tocar el resto del código.
