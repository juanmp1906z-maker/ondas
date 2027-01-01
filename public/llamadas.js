'use strict';
/* Ondas — llamadas de voz y videollamadas entre contactos con WebRTC.
   La señalización (ofertas, respuestas, candidatos ICE) viaja por /api/rtc/*; el audio y el video van directo entre navegadores. */

const Llamadas = {
  es: null, pc: null, local: null, remoto: null, llamada: null, timbre: null, colaIce: [], timerUI: 0, timerSinRespuesta: 0,
  ICE: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }],

  conectar() {
    if (this.es || !state.me) return;
    this.abrirAvisos();
    clearInterval(this.guardia); this.guardia = setInterval(() => this.revisarAvisos(25000), 3000);
  },
  // Al bloquear el teléfono, cambiar de red o reiniciarse el servidor, la conexión muere sin decir nada y dejaban de entrar llamadas.
  // Si no se oye el latido del servidor se abre otra, que además trae lo que se perdió en el último minuto.
  abrirAvisos() {
    this.es?.close(); this.vivo = Date.now(); this.malas = (this.malas || 0) + 1;
    const es = this.es = new EventSource('/api/rtc/events' + (this.ultimo ? '?desde=' + this.ultimo : '')), vive = () => { this.vivo = Date.now(); this.malas = 0; };
    es.onopen = vive; es.addEventListener('latido', vive);
    es.onmessage = e => { vive(); if (e.lastEventId) this.ultimo = e.lastEventId; try { this.alRecibir(JSON.parse(e.data)); } catch {} };
    es.onerror = () => { if (!state.me) this.desconectar(); };
  },
  revisarAvisos(limite) {
    const q = Date.now() - this.vivo;
    if (this.es && state.me && (q > limite || (this.es.readyState === 2 && q > Math.min(60000, 2000 * 2 ** this.malas)))) this.abrirAvisos();
  },
  desconectar() { clearInterval(this.guardia); this.es?.close(); this.es = null; this.ultimo = 0; this.colgar(false); },
  señal(to, type, data, extra = {}) {
    return api('POST', '/api/rtc/signal', { to, type, data, callId: this.llamada?.id, video: this.llamada?.video, ...extra });
  },

  // ---------- retos de Mundial Ondas ----------
  // Si el juego ya está abierto en esta pestaña, él mismo muestra la invitación.
  reto(ev) {
    const k = ev.data?.k, viejo = $('#reto');
    if (k === 'cancela' && viejo?.dataset.id === ev.callId) return viejo.remove();
    if (k !== 'invita' || viejo || this.llamada || location.hash.startsWith('#/juegos/futbol')) return;
    const dice = k => api('POST', '/api/rtc/signal', { to: ev.from.id, type: 'juego', callId: ev.callId, data: { k } }).catch(() => {});
    dice('suena');
    const el = document.createElement('div'); el.id = 'reto'; el.className = 'card'; el.dataset.id = ev.callId;
    el.style.cssText = 'position:fixed;right:16px;bottom:84px;z-index:200;padding:16px;width:min(330px,calc(100vw - 32px));box-shadow:0 12px 40px rgba(0,0,0,.35)';
    el.innerHTML = `<div class="name">⚽ ${esc(ev.from.name)} ${ev.data.sala ? 'te llama' : 'te reta'}</div><p class="muted small" style="margin:6px 0 12px">${ev.data.sala ? 'Quiere hablar contigo y jugar Mundial Ondas.' : 'Partido en línea de Mundial Ondas, con llamada si quieres.'}</p>
      <div class="row"><button class="btn btn-primary btn-sm" data-r="si">${ev.data.sala ? 'Contestar' : 'Jugar'}</button><button class="btn btn-ghost btn-sm" data-r="no">Ahora no</button></div>`;
    const fin = setTimeout(() => el.remove(), 57000);
    el.onclick = e => {
      const r = e.target.closest('[data-r]')?.dataset.r; if (!r) return;
      clearTimeout(fin); el.remove();
      if (r === 'no') return dice('rechaza');
      dice('voy');
      sessionStorage.mo_invita = JSON.stringify({ id: ev.callId, con: ev.from, datos: ev.data, t: Date.now() });
      location.hash = '#/juegos/futbol';
    };
    document.body.append(el);
  },

  // Pide micrófono y cámara. Mientras se da el permiso la llamada puede terminar: entonces se apagan en el acto,
  // para que nadie se quede con el micrófono encendido sin ver ninguna llamada. Devuelve si la llamada sigue en pie.
  async pedirMedios(L, video) {
    const m = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true }, video: video ? { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' } : false });
    if (this.llamada !== L) { m.getTracks().forEach(t => t.stop()); return false; }
    this.local = m; return true;
  },

  // ---------- iniciar ----------
  async iniciar(usuario, video) {
    if (this.llamada) return toast('Ya estás en una llamada', 'error');
    if (!navigator.mediaDevices?.getUserMedia || !window.RTCPeerConnection) return toast('Tu navegador no permite llamadas', 'error');
    const L = this.llamada = { id: Math.random().toString(36).slice(2, 12), con: usuario, video, saliente: true, estado: 'llamando', inicio: 0 };
    const sigue = () => this.llamada === L; // tras cada espera: puede que ya se haya colgado
    this.pintar();
    this.hielo();
    try { if (!await this.pedirMedios(L, video)) return; }
    catch { if (!sigue()) return; toast(video ? 'Necesitamos permiso para usar tu cámara y micrófono' : 'Necesitamos permiso para usar tu micrófono', 'error'); return this.terminar(); }
    await this.hielo(); if (!sigue()) return;
    this.crearPC();
    this.local.getTracks().forEach(t => this.pc.addTrack(t, this.local));
    this.pintar();
    const oferta = await this.pc.createOffer(); if (!sigue()) return;
    await this.pc.setLocalDescription(oferta); if (!sigue()) return;
    try { await this.señal(usuario.id, 'offer', oferta); }
    catch (e) { if (!sigue()) return; toast(e.message, 'error'); return this.terminar(); }
    if (!sigue()) return;
    this.sonar('salida');
    this.timerSinRespuesta = setTimeout(() => { if (this.llamada?.estado === 'llamando') { toast(`${usuario.name} no contestó`); this.perdida(); this.colgar(true); } }, 40000);
  },

  // servidores de conexión que da Ondas (con un repetidor cercano si está configurado); si no llegan a tiempo, valen los de siempre
  hielo() {
    if (Date.now() - (this.iceT || 0) < 3e6) return this.iceP;
    this.iceT = Date.now();
    const p = fetch('/api/rtc/ice').then(r => r.ok ? r.json() : null).then(d => { if (Array.isArray(d?.iceServers) && d.iceServers.length) this.ICE = d.iceServers; }).catch(() => { this.iceT = 0; });
    return this.iceP = Promise.race([p, new Promise(r => setTimeout(r, 1500))]);
  },

  crearPC() {
    this.pc = new RTCPeerConnection({ iceServers: this.ICE });
    this.remoto = new MediaStream();
    this.pc.ontrack = e => { e.streams[0].getTracks().forEach(t => this.remoto.addTrack(t)); this.pintar(); };
    this.pc.onicecandidate = e => { if (e.candidate && this.llamada) this.señal(this.llamada.con.id, 'ice', e.candidate).catch(() => {}); };
    this.pc.onconnectionstatechange = () => {
      const s = this.pc?.connectionState;
      if (s === 'connected' && this.llamada) { this.llamada.estado = 'en curso'; this.llamada.inicio ||= Date.now(); this.callarTimbre(); this.pintar(); }
      if (s === 'failed') { toast('No se pudo conectar la llamada (red bloqueada)', 'error'); this.colgar(true); }
      if (s === 'disconnected' && this.llamada) { this.llamada.estado = 'reconectando…'; this.pintar(); }
    };
  },

  // ---------- señales recibidas ----------
  async alRecibir(ev) {
    const { type, from } = ev;
    if (type === 'juego') return this.reto(ev);
    if (type === 'offer') {
      if (this.llamada?.id === ev.callId) return;
      if (this.llamada) { api('POST', '/api/rtc/signal', { to: from.id, type: 'busy', callId: ev.callId }).catch(() => {}); return; }
      this.llamada = { id: ev.callId, con: from, video: ev.video, saliente: false, estado: 'entrante', oferta: ev.data, inicio: 0 };
      this.pintar(); this.sonar('entrada'); this.hielo();
      if (document.hidden && 'Notification' in window && Notification.permission === 'granted') new Notification(`${from.name} te está ${ev.video ? 'videollamando' : 'llamando'}`, { icon: '/favicon.svg' });
      this.señal(from.id, 'ringing').catch(() => {});
      return;
    }
    if (!this.llamada || ev.callId !== this.llamada.id) return;
    if (type === 'ringing') { this.llamada.estado = 'sonando'; this.pintar(); }
    if (type === 'answer') { await this.pc.setRemoteDescription(ev.data); this.vaciarIce(); this.llamada.estado = 'conectando…'; clearTimeout(this.timerSinRespuesta); this.callarTimbre(); this.pintar(); }
    if (type === 'ice') { if (this.pc?.remoteDescription) this.pc.addIceCandidate(ev.data).catch(() => {}); else this.colaIce.push(ev.data); }
    if (type === 'reject') { toast(`${this.llamada.con.name} rechazó la llamada`); this.perdida(); this.colgar(false); }
    if (type === 'busy') { toast(`${this.llamada.con.name} está en otra llamada`); this.colgar(false); }
    if (type === 'hangup') { if (this.llamada.estado === 'entrante') toast(`Llamada perdida de ${this.llamada.con.name}`); else toast('La llamada terminó'); this.colgar(false); }
  },
  vaciarIce() { this.colaIce.forEach(c => this.pc.addIceCandidate(c).catch(() => {})); this.colaIce = []; },

  async contestar(conVideo) {
    const L = this.llamada; if (!L || L.contestada) return;
    L.contestada = true; // un segundo toque mientras se da el permiso abriría otro micrófono
    const sigue = () => this.llamada === L;
    this.callarTimbre();
    try { if (!await this.pedirMedios(L, conVideo)) return; }
    catch { if (!sigue()) return; toast('Necesitamos permiso para usar tu micrófono' + (conVideo ? ' y cámara' : ''), 'error'); return this.rechazar(); }
    L.video = conVideo; L.estado = 'conectando…';
    await this.hielo(); if (!sigue()) return;
    this.crearPC();
    this.local.getTracks().forEach(t => this.pc.addTrack(t, this.local));
    await this.pc.setRemoteDescription(L.oferta); if (!sigue()) return;
    this.vaciarIce();
    const resp = await this.pc.createAnswer(); if (!sigue()) return;
    await this.pc.setLocalDescription(resp); if (!sigue()) return;
    await this.señal(L.con.id, 'answer', resp).catch(() => {});
    this.pintar();
  },
  rechazar() { if (this.llamada) this.señal(this.llamada.con.id, 'reject').catch(() => {}); this.terminar(); },
  colgar(avisar = true) { if (this.llamada && avisar) this.señal(this.llamada.con.id, 'hangup').catch(() => {}); this.terminar(); },
  perdida() {
    const L = this.llamada; if (!L?.saliente || L.inicio) return;
    api('POST', `/api/messages/${encodeURIComponent(L.con.username)}`, { content: `📞 ${L.video ? 'Videollamada' : 'Llamada'} perdida` }).catch(() => {});
  },
  terminar() {
    clearTimeout(this.timerSinRespuesta); clearInterval(this.timerUI); this.callarTimbre();
    this.local?.getTracks().forEach(t => t.stop());
    try { this.pc?.close(); } catch {}
    this.pc = null; this.local = null; this.remoto = null; this.colaIce = []; this.llamada = null;
    $('#llamada')?.remove();
  },

  // ---------- controles ----------
  silenciar() { const t = this.local?.getAudioTracks()[0]; if (!t) return; t.enabled = !t.enabled; this.pintar(); },
  camara() { const t = this.local?.getVideoTracks()[0]; if (!t) return toast('Esta es una llamada de voz'); t.enabled = !t.enabled; this.pintar(); },

  // ---------- tonos con Web Audio ----------
  sonar(tipo) {
    this.callarTimbre();
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const pitido = (f, t0, d) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f; o.connect(g); g.connect(ctx.destination);
        g.gain.setValueAtTime(0, ctx.currentTime + t0); g.gain.linearRampToValueAtTime(.15, ctx.currentTime + t0 + .02); g.gain.linearRampToValueAtTime(0, ctx.currentTime + t0 + d); o.start(ctx.currentTime + t0); o.stop(ctx.currentTime + t0 + d + .05); };
      const ciclo = () => tipo === 'entrada' ? (pitido(880, 0, .25), pitido(660, .3, .25), pitido(880, .6, .25)) : pitido(440, 0, .9);
      ciclo(); const id = setInterval(ciclo, tipo === 'entrada' ? 1800 : 3000);
      this.timbre = { ctx, id };
    } catch {}
  },
  callarTimbre() { if (this.timbre) { clearInterval(this.timbre.id); this.timbre.ctx.close().catch(() => {}); this.timbre = null; } },

  // ---------- interfaz ----------
  pintar() {
    const L = this.llamada; if (!L) return;
    let el = $('#llamada');
    if (!el) {
      el = document.createElement('div'); el.id = 'llamada';
      document.body.append(el);
      el.addEventListener('click', e => {
        const b = e.target.closest('[data-ll]'); if (!b) return;
        ({ voz: () => this.contestar(false), video: () => this.contestar(true), rechazar: () => this.rechazar(), colgar: () => this.colgar(true),
           mic: () => this.silenciar(), cam: () => this.camara(), min: () => el.classList.toggle('mini') })[b.dataset.ll]();
      });
    }
    const u = L.con, mic = this.local?.getAudioTracks()[0], cam = this.local?.getVideoTracks()[0];
    const remotoVideo = L.video && this.remoto?.getVideoTracks().length;
    const entrante = L.estado === 'entrante';
    el.className = (el.classList.contains('mini') ? 'mini ' : '') + (remotoVideo ? 'con-video' : '');
    el.innerHTML = `
      <video class="ll-remoto" autoplay playsinline ${remotoVideo ? '' : 'hidden'}></video>
      <audio class="ll-audio" autoplay></audio>
      <div class="ll-centro" ${remotoVideo ? 'hidden' : ''}>${avatar(u, 120)}<h2>${esc(u.name)}</h2>
        <div class="ll-estado">${entrante ? (L.video ? '🎥 Videollamada entrante…' : '📞 Llamada entrante…') : esc(L.estado === 'en curso' ? '' : L.estado.charAt(0).toUpperCase() + L.estado.slice(1))}<span class="ll-tiempo"></span></div></div>
      ${cam ? `<video class="ll-local" autoplay playsinline muted ${cam.enabled ? '' : 'hidden'}></video>` : ''}
      <div class="ll-barra">${entrante ? `
        <button class="ll-btn rojo" data-ll="rechazar" title="Rechazar">${icon('x')}</button>
        <button class="ll-btn verde" data-ll="voz" title="Contestar con voz">📞</button>
        ${L.video ? `<button class="ll-btn verde" data-ll="video" title="Contestar con video">🎥</button>` : ''}` : `
        <button class="ll-btn ${mic && !mic.enabled ? 'off' : ''}" data-ll="mic" title="Micrófono">${mic && !mic.enabled ? '🔇' : '🎙️'}</button>
        ${L.video ? `<button class="ll-btn ${cam && !cam.enabled ? 'off' : ''}" data-ll="cam" title="Cámara">${cam && !cam.enabled ? '🚫' : '📷'}</button>` : ''}
        <button class="ll-btn rojo" data-ll="colgar" title="Colgar">📵</button>
        <button class="ll-btn" data-ll="min" title="Minimizar">${icon('expand', 'sm')}</button>`}</div>`;
    const rv = $('.ll-remoto', el), au = $('.ll-audio', el), lv = $('.ll-local', el);
    if (this.remoto) { if (rv) rv.srcObject = this.remoto; au.srcObject = this.remoto; }
    if (lv && this.local) lv.srcObject = this.local;
    clearInterval(this.timerUI);
    if (L.inicio) {
      const tick = () => { const s = Math.floor((Date.now() - L.inicio) / 1000), t = $('.ll-tiempo', el); if (t) t.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
      tick(); this.timerUI = setInterval(tick, 1000);
    }
  },
};

document.addEventListener('visibilitychange', () => { if (!document.hidden) Llamadas.revisarAvisos(11000); });
for (const x of ['pageshow', 'online']) window.addEventListener(x, () => Llamadas.revisarAvisos(11000));
window.addEventListener('beforeunload', () => { if (Llamadas.llamada) Llamadas.colgar(true); });
