/* SuperAmigo · Videollamada unidireccional en video (solo el Picker transmite cámara; audio bidireccional) */
(function (global) {
  'use strict';

  const ICE_SERVERS = [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
    { urls: 'stun:stun.cloudflare.com:3478' }
  ];

  function isHttpsReady() {
    const h = location.hostname;
    return location.protocol === 'https:' || h === 'localhost' || h === '127.0.0.1';
  }

  function serializeSdp(desc) {
    return desc ? { type: desc.type, sdp: desc.sdp } : null;
  }

  function serializeCand(cand) {
    if (!cand) return null;
    return typeof cand.toJSON === 'function'
      ? cand.toJSON()
      : { candidate: cand.candidate, sdpMid: cand.sdpMid, sdpMLineIndex: cand.sdpMLineIndex };
  }

  function buildEmbedUrl(opts) {
    const provider = opts.provider || 'jitsi';
    const role = opts.role === 'picker' ? 'picker' : 'cliente';
    const roomCode = String(opts.roomId || 'SAL-1001').replace(/[^a-zA-Z0-9_-]/g, '');
    const displayName = encodeURIComponent(opts.displayName || (role === 'picker' ? 'Asistente Picker' : 'Cliente SuperAmigo'));

    if (provider === 'daily') {
      const raw = String(opts.dailyUrl || '').trim();
      if (!/^https:\/\/[a-z0-9.-]+\.daily\.co\/[a-z0-9_-]+/i.test(raw)) {
        return { error: 'Ingrese una URL válida de Daily.co, ej: https://su-equipo.daily.co/sala1' };
      }
      const sep = raw.includes('?') ? '&' : '?';
      return { url: `${raw}${sep}userName=${displayName}` };
    }

    const host = provider === 'ffmuc' ? 'meet.ffmuc.net' : 'meet.jit.si';
    const jitsiRoom = `SuperAmigo_${roomCode}`;
    const hashParts = [
      'config.prejoinPageEnabled=false',
      'config.startWithAudioMuted=false',
      'config.disableDeepLinking=true',
      `userInfo.displayName="${displayName}"`
    ];
    if (role === 'cliente') {
      hashParts.push('config.startWithVideoMuted=true');
      hashParts.push('config.disableSelfView=true');
      hashParts.push('config.toolbarButtons=["microphone","hangup"]');
    } else {
      hashParts.push('config.startWithVideoMuted=false');
    }
    return { url: `https://${host}/${jitsiRoom}#${hashParts.join('&')}` };
  }

  function createCallController(container, opts = {}) {
    const role = opts.role === 'picker' ? 'picker' : 'cliente';
    const sendSignal = opts.sendSignal || (() => {});
    const onState = opts.onState || (() => {});
    const onError = opts.onError || (() => {});
    const onInfo = opts.onInfo || (() => {});

    let active = false;
    let mode = 'webrtc';
    let pc = null;
    let localStream = null;
    let remoteVideoStream = null;
    let remoteAudioStream = null;
    let pendingCandidates = [];
    let facingMode = 'environment';
    let muted = false;

    function setOverlayText(msg) {
      const w = container.querySelector('.wait-overlay');
      if (w) {
        w.textContent = msg;
        w.hidden = false;
      }
    }

    function cleanupWebRTC(notifyPeer) {
      if (notifyPeer && active && mode === 'webrtc') {
        sendSignal({ type: 'bye' });
      }
      if (pc) {
        pc.onicecandidate = null;
        pc.ontrack = null;
        pc.onconnectionstatechange = null;
        pc.oniceconnectionstatechange = null;
        pc.close();
        pc = null;
      }
      if (localStream) {
        localStream.getTracks().forEach(t => t.stop());
        localStream = null;
      }
      remoteVideoStream = null;
      remoteAudioStream = null;
      pendingCandidates = [];
      muted = false;
    }

    function createPeerConnection() {
      if (pc) { pc.close(); pc = null; }
      pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });

      pc.onicecandidate = e => {
        if (e.candidate) {
          sendSignal({ type: 'candidate', candidate: serializeCand(e.candidate) });
        }
      };

      const checkConn = () => {
        if (!pc) return;
        const st = pc.connectionState || pc.iceConnectionState;
        if (st === 'connected' || st === 'completed') {
          onInfo(role === 'picker' ? 'Transmitiendo su cámara al adulto mayor' : 'Viendo la cámara de su asistente en vivo');
        } else if (st === 'failed') {
          setOverlayText('⚠ No se pudo conectar el video. Toque Colgar y vuelva a intentar.');
          onError('Conexión de video fallida (ICE). Verifique red o HTTPS.');
        }
      };
      pc.onconnectionstatechange = checkConn;
      pc.oniceconnectionstatechange = checkConn;

      if (role === 'picker') {
        if (localStream) {
          localStream.getTracks().forEach(track => pc.addTrack(track, localStream));
        }
        pc.ontrack = e => {
          if (e.track.kind !== 'audio') return; // Nunca recibir video del adulto mayor
          const audioEl = container.querySelector('audio');
          if (audioEl) {
            const s = audioEl.srcObject instanceof MediaStream ? audioEl.srcObject : new MediaStream();
            s.addTrack(e.track);
            audioEl.srcObject = s;
            audioEl.play().catch(() => {});
          }
        };
      } else {
        remoteVideoStream = new MediaStream();
        remoteAudioStream = new MediaStream();
        if (localStream) {
          localStream.getAudioTracks().forEach(track => pc.addTrack(track, localStream));
        }
        pc.ontrack = e => {
          if (e.track.kind === 'video') {
            remoteVideoStream.addTrack(e.track);
            const videoEl = container.querySelector('video');
            if (videoEl) {
              videoEl.srcObject = remoteVideoStream;
              videoEl.muted = true; // Video silenciado para garantizar reproducción automática
              videoEl.play().catch(() => {});
            }
            const waitBox = container.querySelector('.wait-overlay');
            if (waitBox) waitBox.hidden = true;
          } else if (e.track.kind === 'audio') {
            remoteAudioStream.addTrack(e.track);
            const audioEl = container.querySelector('audio');
            if (audioEl) {
              audioEl.srcObject = remoteAudioStream;
              audioEl.play().catch(() => {
                const btn = container.querySelector('.unmute-btn');
                if (btn) btn.hidden = false;
              });
            }
          }
        };
      }
      return pc;
    }

    async function flushCandidates() {
      if (!pc || !pc.remoteDescription) return;
      for (const c of pendingCandidates) {
        try { await pc.addIceCandidate(c); } catch { /* ignore */ }
      }
      pendingCandidates = [];
    }

    async function sendOffer() {
      if (role !== 'picker' || !active || mode !== 'webrtc' || !localStream) return;
      try {
        const conn = createPeerConnection();
        const offer = await conn.createOffer({ offerToReceiveAudio: true, offerToReceiveVideo: false });
        await conn.setLocalDescription(offer);
        sendSignal({ type: 'offer', sdp: serializeSdp(conn.localDescription) });
      } catch (err) {
        onError('Error al iniciar oferta de video: ' + (err && err.message ? err.message : err));
      }
    }

    async function startWebRTC() {
      cleanupWebRTC(false);

      if (role === 'picker') {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          onError('La cámara del Picker requiere abrir la página por HTTPS o localhost.');
          return false;
        }
        try {
          localStream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { ideal: facingMode } },
            audio: true
          });
        } catch {
          try {
            localStream = await navigator.mediaDevices.getUserMedia({
              video: { facingMode: { ideal: facingMode } },
              audio: false
            });
            onInfo('Cámara activa sin micrófono.');
          } catch {
            onError('No se pudo abrir la cámara del Picker. Verifique permisos y HTTPS.');
            return false;
          }
        }
        container.innerHTML = `
          <div class="call-stage">
            <video class="call-video" autoplay muted playsinline></video>
            <audio autoplay></audio>
            <span class="call-pill">🔴 Solo usted transmite esta cámara</span>
          </div>`;
        const v = container.querySelector('video');
        v.srcObject = localStream;
        v.play().catch(() => {});
        active = true;
        mode = 'webrtc';
        onState(true, 'webrtc');
        sendSignal({ type: 'picker-ready' });
        await sendOffer();
        return true;
      }

      // Rol cliente (adulto mayor): NUNCA pide cámara; micrófono solo si está disponible
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
          localStream = await navigator.mediaDevices.getUserMedia({ video: false, audio: true });
        } catch {
          localStream = null;
          onInfo('Conectado solo para ver y escuchar al asistente.');
        }
      } else {
        localStream = null;
        onInfo('En HTTP sin HTTPS solo podrá ver y escuchar (sin micrófono).');
      }

      container.innerHTML = `
        <div class="call-stage">
          <video class="call-video" autoplay muted playsinline></video>
          <audio autoplay></audio>
          <button type="button" class="unmute-btn" hidden>🔊 Activar sonido del asistente</button>
          <div class="wait-overlay">⏳ Conectando con la cámara de su asistente…</div>
        </div>`;
      const unmuteBtn = container.querySelector('.unmute-btn');
      if (unmuteBtn) {
        unmuteBtn.onclick = () => {
          const a = container.querySelector('audio');
          if (a) a.play().then(() => { unmuteBtn.hidden = true; }).catch(() => {});
        };
      }
      active = true;
      mode = 'webrtc';
      onState(true, 'webrtc');
      sendSignal({ type: 'ready' });
      return true;
    }

    async function handleSignal(payload) {
      const sig = payload && payload.signal;
      if (!sig) return;

      if (sig.type === 'picker-ready' && role === 'cliente') {
        if (!active) {
          onInfo('📹 Su asistente ya activó su cámara. Toque “Ver a mi asistente”.');
        }
        return;
      }

      if (!active || mode !== 'webrtc') return;

      try {
        if (sig.type === 'ready' && role === 'picker') {
          await sendOffer();
          return;
        }

        if (sig.type === 'offer' && role === 'cliente') {
          setOverlayText('📡 Recibiendo video de su asistente…');
          const conn = createPeerConnection();
          await conn.setRemoteDescription(new RTCSessionDescription(sig.sdp));
          await flushCandidates();
          const answer = await conn.createAnswer();
          await conn.setLocalDescription(answer);
          sendSignal({ type: 'answer', sdp: serializeSdp(conn.localDescription) });
          return;
        }

        if (sig.type === 'answer' && role === 'picker' && pc) {
          await pc.setRemoteDescription(new RTCSessionDescription(sig.sdp));
          await flushCandidates();
          return;
        }

        if (sig.type === 'candidate' && sig.candidate) {
          if (pc && pc.remoteDescription) {
            await pc.addIceCandidate(new RTCIceCandidate(sig.candidate));
          } else {
            pendingCandidates.push(new RTCIceCandidate(sig.candidate));
          }
          return;
        }

        if (sig.type === 'bye' && role === 'cliente') {
          if (pc) { pc.close(); pc = null; }
          const v = container.querySelector('video');
          if (v) v.srcObject = null;
          setOverlayText('⏳ Su asistente detuvo la cámara. Esperando…');
          onInfo('El asistente detuvo la cámara.');
        }
      } catch (err) {
        onError('Error en llamada WebRTC: ' + (err && err.message ? err.message : err));
      }
    }

    function notifyPeerReady() {
      if (!active || mode !== 'webrtc') return;
      if (role === 'picker') {
        sendSignal({ type: 'picker-ready' });
        sendOffer();
      } else {
        sendSignal({ type: 'ready' });
      }
    }

    async function switchCamera() {
      if (role !== 'picker' || !active || mode !== 'webrtc') return false;
      facingMode = facingMode === 'environment' ? 'user' : 'environment';
      try {
        const nextStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: facingMode } },
          audio: false
        });
        const newTrack = nextStream.getVideoTracks()[0];
        if (!newTrack) return false;
        const oldTracks = localStream ? localStream.getVideoTracks() : [];
        if (pc) {
          const sender = pc.getSenders().find(s => s.track && s.track.kind === 'video');
          if (sender) await sender.replaceTrack(newTrack);
        }
        if (localStream) {
          oldTracks.forEach(t => { localStream.removeTrack(t); t.stop(); });
          localStream.addTrack(newTrack);
        } else {
          localStream = nextStream;
        }
        const v = container.querySelector('video');
        if (v) v.srcObject = localStream;
        onInfo(facingMode === 'environment' ? 'Usando cámara trasera' : 'Usando cámara frontal');
        return true;
      } catch {
        facingMode = facingMode === 'environment' ? 'user' : 'environment';
        onError('No se encontró otra cámara para cambiar.');
        return false;
      }
    }

    function toggleMute() {
      if (!localStream) return false;
      const audioTracks = localStream.getAudioTracks();
      if (!audioTracks.length) return false;
      muted = !muted;
      audioTracks.forEach(t => { t.enabled = !muted; });
      return muted;
    }

    async function start(callOpts = {}) {
      const provider = callOpts.provider || 'webrtc';
      if (provider === 'webrtc') {
        return startWebRTC();
      }
      cleanupWebRTC(false);
      const res = buildEmbedUrl({ ...callOpts, role });
      if (res.error) {
        onError(res.error);
        return false;
      }
      const allowAttr = role === 'picker'
        ? 'camera; microphone; fullscreen; autoplay'
        : 'microphone; fullscreen; autoplay';
      container.innerHTML = `<iframe
        title="Videollamada de asistencia SuperAmigo"
        src="${res.url}"
        allow="${allowAttr}"
        referrerpolicy="no-referrer"
        loading="eager"></iframe>`;
      active = true;
      mode = provider;
      onState(true, provider);
      return true;
    }

    function stop() {
      cleanupWebRTC(true);
      container.innerHTML = opts.placeholderHtml || '';
      active = false;
      onState(false, '');
    }

    return {
      start,
      stop,
      handleSignal,
      notifyPeerReady,
      switchCamera,
      toggleMute,
      isActive: () => active,
      getMode: () => mode,
      getLocalStream: () => localStream,
      getVideoElement: () => container.querySelector('video'),
      isHttpsReady
    };
  }

  global.SuperCall = { createCallController, isHttpsReady };
})(window);
