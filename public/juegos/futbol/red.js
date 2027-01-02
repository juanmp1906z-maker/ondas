/* Mundial Ondas · partida en línea y llamada. La señal viaja por Ondas; el juego, la voz y el video van directo entre los dos navegadores.
   Muchas redes (sobre todo datos móviles) no dejan esa conexión directa: entonces el juego y la voz pasan por un relevo, y si la directa vuelve se usa otra vez.
   Hay dos relevos que hablan igual: uno cercano (carpeta repetidor/) y el de Ondas, que siempre está de respaldo. Se escucha en los dos y se envía por el más rápido. */
import { VozRelevo } from './voz-relevo.js';
export const VERSION = 5; /* los dos aparatos tienen que llevar el mismo juego: si uno tiene la página vieja abierta, se le pide recargar */
const DIRECTA = 4500 /* lo que se espera a la conexión directa antes de empezar por el relevo */, VUELTA = 14000 /* lo que se espera a un rival que se quedó sin red */;
let ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }], iceT = 0;
/* servidores de conexión que da Ondas: incluye un repetidor cercano si está configurado. Se piden al invitar o al recibir la invitación; si tardan, sirven los de arriba */
const hielo = () => { if (Date.now() - iceT < 3e6) return; iceT = Date.now(); fetch('/api/rtc/ice').then(r => r.ok ? r.json() : 0).then(d => { if (d && Array.isArray(d.iceServers) && d.iceServers.length) ICE = d.iceServers; }).catch(() => { iceT = 0; }); };
const api = async (m, u, b) => { const r = await fetch(u, { method: m, headers: b ? { 'Content-Type': 'application/json' } : {}, body: b ? JSON.stringify(b) : undefined }), d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(r.status === 401 && !/login/.test(u) ? 'Entra a tu cuenta de Ondas para jugar en línea' : d.error || 'No se pudo conectar'); return d; };
const sirve = w => !!w && w.readyState === 1 && !!w.par; /* relevo abierto y con el rival dentro */
export class Red {
  constructor(h) {
    /* quien cierra la página avisa al salir: si no, el rival esperaba veinte segundos sin saber qué pasó */
    addEventListener('pagehide', () => { const s = this.s; if (s) navigator.sendBeacon('/api/rtc/signal', new Blob([JSON.stringify({ to: s.con.id, type: 'juego', callId: s.id, data: { k: 'cancela' } })], { type: 'application/json' })); });
    this.h = h; this.s = null; this.stream = null; this.mic = null; this.cam = null; this.turno = { mic: 0, cam: 0 }; }
  conectar() { return this.con || (this.con = this._con().catch(e => { this.con = null; throw e; })); } // una sola conexión aunque se pida dos veces
  async _con() {
    this.yo = (await api('GET', '/api/me')).user; if (!this.yo) throw new Error('Entra a tu cuenta de Ondas para jugar en línea');
    this.oye(); return this.yo;
  }
  /* avisos del servidor. Al bloquear el teléfono o cambiar de red la conexión muere sin decir nada: si deja de oírse el latido se abre otra, que trae lo perdido */
  oye() {
    const abre = () => {
      this.es && this.es.close(); this.vivo = Date.now(); this.malas = (this.malas || 0) + 1; const es = this.es = new EventSource('/api/rtc/events' + (this.ultimo ? '?desde=' + this.ultimo : '')), vive = () => { this.vivo = Date.now(); this.malas = 0; };
      es.onopen = vive; es.addEventListener('latido', vive); es.onmessage = e => { vive(); if (e.lastEventId) this.ultimo = e.lastEventId; try { const d = JSON.parse(e.data); if (d.type === 'juego') this.recibe(d); } catch {} };
    }, mira = lim => { const q = Date.now() - this.vivo; if (this.es && (q > lim || this.es.readyState === 2 && q > Math.min(60000, 2000 * 2 ** this.malas))) abre(); };
    abre(); clearInterval(this.guardia); this.guardia = setInterval(() => mira(25000), 3000);
    if (!this.vuelve) { this.vuelve = () => { if (!document.hidden) mira(11000); }; document.addEventListener('visibilitychange', this.vuelve); addEventListener('pageshow', this.vuelve); addEventListener('online', this.vuelve); }
  }
  /* cuenta: es la misma de Ondas, se puede crear o abrir sin salir del juego */
  async entrar(d, nueva) { const r = await api('POST', nueva ? '/api/register' : '/api/login', d); this.desconecta(); await this.conectar(); return r.user; }
  async salir() { this.cancelar(); await api('POST', '/api/logout', {}); this.desconecta(); }
  desconecta() { clearInterval(this.guardia); this.es && this.es.close(); this.es = this.con = this.yo = null; this.ultimo = 0; }
  async agregar(n) { n = n.trim().replace(/^@/, '').toLowerCase(); if (!/^[a-z0-9_]{3,20}$/.test(n)) throw new Error('Escribe el usuario de tu amigo, sin espacios'); if (n === this.yo.username) throw new Error('Ese eres tú: escribe el usuario de tu amigo'); if ((await this.contactos()).some(u => u.username === n)) return false; await api('POST', `/api/users/${encodeURIComponent(n)}/follow`, {}); return true; }
  async contactos() {
    const y = encodeURIComponent(this.yo.username), l = await Promise.all(['following', 'followers'].map(k => api('GET', `/api/users/${y}/${k}`))), m = new Map(); l.forEach(x => x.users.forEach(u => m.set(u.id, u))); const a = [...m.values()].slice(0, 100); if (!a.length) return a;
    const on = new Set((await api('GET', '/api/rtc/online?ids=' + a.map(u => u.id).join())).online); return a.map(u => ({ id: u.id, name: u.name, username: u.username, avatar: u.avatar, on: on.has(u.id) })).sort((x, z) => z.on - x.on);
  }
  senal(k, d = {}) { const s = this.s; if (!s) return Promise.resolve(); return api('POST', '/api/rtc/signal', { to: s.con.id, type: 'juego', callId: s.id, data: { k, ...d } }); }
  async invitar(u, datos) { this.cierra(); this.s = { id: Math.random().toString(36).slice(2, 12), con: u, host: true, datos, ice: [] }; const s = this.s; hielo(); try { await this.senal('invita', { ...datos, ver: VERSION }); } catch (e) { if (this.s === s) { this.s = null; this.suelta(); } throw e; } this.limite(s, 60000); }
  limite(s, ms) { clearTimeout(s.t); s.t = setTimeout(() => { if (this.s === s && !s.pc) { this.senal('cancela').catch(() => {}); this.s = null; this.suelta(); this.h.cerrado(`${s.con.name} no respondió a la invitación`); } }, ms); }
  /* avisos al que invita: 'suena' (ya le apareció) y 'voy' (la aceptó y está entrando) */
  dice(inv, k) { api('POST', '/api/rtc/signal', { to: inv.con.id, type: 'juego', callId: inv.id, data: { k } }).catch(() => {}); }
  cancelar() { if (this.s) this.senal('cancela').catch(() => {}); this.cierra(); }
  aceptar(inv, eq) { hielo(); this.cierra(); this.s = { id: inv.id, con: inv.con, host: false, datos: { ...inv.datos, eqB: eq }, ice: [] }; const s = this.s; s.t = setTimeout(() => { if (this.s === s && !s.ok) this.falla('No se pudo conectar con tu rival. Revisen su internet y vuelvan a intentarlo.'); }, 35000); this.abreRelevo(s); return this.senal('acepta', { eq, ver: VERSION }); }
  rechazar(inv) { this.dice(inv, 'rechaza'); }
  async recibe(ev) {
    const d = ev.data || {}, s = this.s;
    if (d.k === 'invita') { if (s && s.id === ev.callId) return; if (s) { api('POST', '/api/rtc/signal', { to: ev.from.id, type: 'juego', callId: ev.callId, data: { k: 'ocupado' } }).catch(() => {}); return; } hielo(); this.h.invitacion({ id: ev.callId, con: ev.from, datos: d }); return; }
    if (d.k === 'cancela' && (!s || s.id !== ev.callId)) return this.h.cancelada(ev.callId);
    if (!s || s.id !== ev.callId || s.con.id !== ev.from.id) return;
    try {
      if (d.k === 'suena' && s.host && !s.pc && !s.viene) this.h.estado(`Le está sonando a ${s.con.name}. Esperando a que conteste…`);
      else if (d.k === 'voy' && s.host && !s.pc) { s.viene = 1; this.limite(s, 120000); this.h.estado(`${s.con.name} aceptó y está entrando al juego…`); }
      else if (d.k === 'acepta' && s.host && !s.pc) { clearTimeout(s.t); if (d.ver !== VERSION) { this.senal('cancela').catch(() => {}); return this.falla(`${s.con.name} tiene abierta una versión anterior del juego. Pídele que recargue la página de Ondas e invítalo otra vez.`); } s.datos.eqB = d.eq; this.h.estado('Aceptó. Conectando…'); s.t = setTimeout(() => { if (this.s === s && !s.ok) this.falla('No se pudo conectar con tu rival. Revisen su internet y vuelvan a intentarlo.'); }, 30000); this.abreRelevo(s); this.crea(); const of = await s.pc.createOffer(); await s.pc.setLocalDescription(of); await this.senal('oferta', { sdp: of }); }
      else if (d.k === 'oferta' && !s.host && !s.pc) { this.crea(); await s.pc.setRemoteDescription(d.sdp); s.pc.getTransceivers().forEach(t => t.direction = 'sendrecv'); const tr = s.pc.getTransceivers(); s.ta = tr.find(t => t.receiver.track.kind === 'audio'); s.tv = tr.find(t => t.receiver.track.kind === 'video'); this.ponPistas(); this.vacia(); const r = await s.pc.createAnswer(); await s.pc.setLocalDescription(r); await this.senal('respuesta', { sdp: r }); }
      else if (d.k === 'respuesta' && s.host && s.pc && s.pc.signalingState === 'have-local-offer') { await s.pc.setRemoteDescription(d.sdp); this.vacia(); }
      else if (d.k === 'ice') { if (s.pc && s.pc.remoteDescription) s.pc.addIceCandidate(d.c).catch(() => {}); else s.ice.push(d.c); }
      else if (d.k === 'rechaza') this.falla(`${s.con.name} no puede jugar ahora`, true); else if (d.k === 'ocupado') this.falla(`${s.con.name} está en otro partido`, true); else if (d.k === 'cancela') this.falla((d.corte ? 'Se cortó la conexión del partido' : `${s.con.name} salió del partido`), true);
    } catch (e) { if (this.s === s && !s.ws) this.falla('Falló la conexión: ' + e.message); else console.warn('conexión directa:', e.message); }
  }
  vacia() { const s = this.s; s.ice.forEach(c => s.pc.addIceCandidate(c).catch(() => {})); s.ice = []; }
  crea() {
    const s = this.s, pc = s.pc = new RTCPeerConnection({ iceServers: ICE }); this.stream = new MediaStream();
    pc.onicecandidate = e => { if (e.candidate && this.s === s) this.senal('ice', { c: e.candidate }).catch(() => {}); };
    pc.ontrack = e => { this.stream.addTrack(e.track); e.track.onunmute = e.track.onmute = () => this.h.media(this.stream); this.h.media(this.stream); };
    pc.onconnectionstatechange = () => { this.via(s); };
    if (s.host) { s.ta = pc.addTransceiver('audio', { direction: 'sendrecv' }); s.tv = pc.addTransceiver('video', { direction: 'sendrecv' }); this.ponPistas(); this.canal(pc.createDataChannel('orden')); this.canal(pc.createDataChannel('rapido', { ordered: false, maxRetransmits: 0 })); } else pc.ondatachannel = e => this.canal(e.channel);
  }
  canal(c) {
    const s = this.s; c.binaryType = 'arraybuffer'; if (c.label === 'orden') s.orden = c; else s.rapido = c; c.onopen = c.onclose = () => this.via(s); if (c.readyState === 'open') setTimeout(() => this.via(s));
    c.onmessage = e => { if (this.s !== s) return; if (typeof e.data === 'string') return this.llega(s, e.data); s.rx = Date.now(); if (s.ok) this.h.datos(e.data); };
  }
  /* ---------- relevo ---------- */
  abreRelevo(s) {
    if (this.s !== s || s.ws && s.ws.readyState < 2) return; if (!s.reloj) { s.t0 = s.rx = Date.now(); s.env = []; s.vis = new Set(); s.cola = []; s.reloj = setInterval(() => this.via(s), 500); this.cercano(s); }
    this.enchufa(s, 'ws', `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/api/rtc/relevo?id=${s.id}&con=${s.con.id}`, () => setTimeout(() => this.abreRelevo(s), 1500));
  }
  /* el relevo cercano es una ayuda: si no está, se acabó su cupo o falla, se reintenta unas pocas veces y se sigue por Ondas */
  async cercano(s) {
    if (this.s !== s || s.cf && s.cf.readyState < 2) return; const otra = () => { const n = s.cfN = (s.cfN || 0) + 1; if (n < 7) setTimeout(() => this.cercano(s), Math.min(30000, 1000 * 2 ** n)); };
    let p; try { p = await api('GET', `/api/rtc/pase?id=${s.id}&con=${s.con.id}`); } catch { return otra(); } if (this.s !== s || !p.url) return; this.enchufa(s, 'cf', p.url, otra);
  }
  enchufa(s, cual, url, otra) {
    let w; try { w = s[cual] = new WebSocket(url); } catch { return; } w.binaryType = 'arraybuffer'; w.par = false; w.rx = 0;
    w.onmessage = e => {
      if (this.s !== s || s[cual] !== w) return; w.rx = Date.now(); if (typeof e.data !== 'string') { s.rx = Date.now(); const a = new Uint8Array(e.data); if (a[0] === 1) this.vr && this.vr.recibe(a.subarray(1)); else if (s.ok) this.h.datos(e.data.slice(1)); return; }
      if (e.data[0] !== '!') return this.llega(s, e.data, w); const par = e.data === '!listo'; if (par && !w.par) { w.par = s.hubo = true; w.su = 0; w.rtt = 0; w.send(JSON.stringify({ k: '_via', d: !!s.yo })); if (s.v !== 'd') this.repite(s, w); } w.par = par; this.via(s);
    };
    w.onclose = () => { if (this.s !== s || s[cual] !== w) return; w.par = false; this.via(s); otra(); };
  }
  /* por cuál se envía: el cercano, salvo que no esté, vaya atascado o resulte más lento que el de Ondas */
  rep(s) { const a = s.cf, b = s.ws; if (!sirve(a) || !sirve(b)) return s.rp = sirve(a) ? a : sirve(b) ? b : null; return s.rp = a.bufferedAmount > 8000 || a.rtt && b.rtt && b.rtt < a.rtt * (s.rp === b ? 1.1 : .85) ? b : a; }
  /* una vez por segundo, mientras se juega por relevo, un latido por cada uno: mide cuánto tarda de verdad hasta el rival y descubre si el cercano dejó de entregar */
  late(s, t) {
    if (t - (s.lt || 0) < 950) return; s.lt = t; for (const w of [s.cf, s.ws]) if (sirve(w)) w.send(JSON.stringify({ k: '_la', t, e: w.su || 0, h: w.su ? t - w.suR : 0 }));
    if (sirve(s.cf) && sirve(s.ws) && t - s.cf.rx > 3500 && t - s.ws.rx < 1800) s.cf.close();
  }
  porRelevo(s, tipo, b) { const w = this.rep(s); if (!w || w.bufferedAmount > 8000) return; const o = new Uint8Array(b.byteLength + 1); o[0] = tipo; o.set(b instanceof Uint8Array ? b : new Uint8Array(b), 1); w.send(o); }
  /* lo último que se envió pudo perderse con el camino viejo: se repite, y quien ya lo tenía lo descarta por su número */
  repite(s, w = this.rep(s)) { const t = Date.now(); if (w) for (const e of s.env) if (t - e.t < 8000) w.send(e.j); }
  directa(s) { const e = s.pc && s.pc.connectionState; return !!(s.orden && s.rapido && s.orden.readyState === 'open' && s.rapido.readyState === 'open' && !/failed|disconnected|closed/.test(e)); }
  /* decide por dónde va la partida; se llama ante cualquier cambio y dos veces por segundo */
  via(s) {
    if (!s || this.s !== s || !s.reloj) return; const t = Date.now(), yo = this.directa(s), rel = sirve(s.ws) || sirve(s.cf) && t - s.cf.rx < 8000; if (!yo) s.yoT = 0; else if (!s.yoT) s.yoT = t;
    if (yo !== s.yo) { s.yo = yo; this.msg({ k: '_via', d: yo }); }
    const firme = yo && s.suya !== false && (!s.ok || s.v === 'd' || t - s.yoT > 3000), antes = s.v, v = s.v = firme ? 'd' : rel ? 'r' : yo ? 'd' : '';
    if (v === 'r' && antes !== 'r') this.repite(s);
    if (!s.ok && (v === 'd' || v === 'r' && (s.suYa || t - s.t0 > DIRECTA || s.pc && s.pc.connectionState === 'failed'))) { s.ok = true; s.rx = t; clearTimeout(s.t); this.msg({ k: '_ya' }); this.h.abierto(s.host, s.datos, s.con); for (const m of s.cola.splice(0)) this.h.msg(m); }
    if (v === 'r') this.late(s, t); if (this.s !== s || !s.ok) return; this.voz(s);
    if (v) { clearTimeout(s.adios); s.adios = 0; } else if (!s.adios) { const fuera = s.hubo && !sirve(s.ws) && !sirve(s.cf) && s.ws.readyState === 1; /* el servidor vio cerrarse la página del rival */ s.adios = setTimeout(() => { if (this.s === s) this.falla(fuera ? 'Tu rival se desconectó' : 'Se perdió la conexión con tu rival'); }, fuera ? 4000 : VUELTA); }
  }
  llega(s, j, w) {
    let m; try { m = JSON.parse(j); } catch { return; } if (m.k === '_la') { if (!w) return; const t = Date.now(), r = m.e ? t - m.e - m.h : 0; w.su = m.t; w.suR = t; if (r > 0) w.rtt = w.rtt ? w.rtt * .7 + r * .3 : r; return; } s.rx = Date.now(); if (m._n) { if (s.vis.has(m._n)) return; s.vis.add(m._n); if (s.vis.size > 400) s.vis.delete(s.vis.values().next().value); }
    if (m.k === '_via') { s.suya = m.d; return this.via(s); } if (m.k === '_ya') { s.suYa = 1; return this.via(s); } if (s.ok) this.h.msg(m); else s.cola.push(m);
  }
  /* por el relevo solo va la voz: la cámara pesa demasiado */
  voz(s) {
    if (!s || this.s !== s || !s.ok || s.v !== 'r') { if (this.vr) { this.vr.cierra(); this.vr = null; if (this.s) this.h.media(this.stream); } return; }
    if (!this.vr) { const c = this.h.audio(); if (!c || !c.audioWorklet) return; this.vr = new VozRelevo(c, b => { if (this.s === s) this.porRelevo(s, 1, b); }); this.h.media(this.vr.stream); this.h.relevo(); } this.vr.mic(this.mic);
  }
  msg(o) { const s = this.s; if (!s || !s.reloj) return; const t = Date.now(), j = JSON.stringify({ ...o, _n: s.num = (s.num || 0) + 1 }); s.env.push({ t, j }); if (s.env.length > 80) s.env.shift(); if (s.orden && s.orden.readyState === 'open') s.orden.send(j); if (s.v !== 'd' || t - s.rx > 1500) { const w = this.rep(s); w && w.send(j); } }
  bin(b) { const s = this.s; if (!s || !s.ok) return; const c = s.rapido; if (c && c.readyState === 'open' && c.bufferedAmount < 20000) c.send(b); /* si hace rato que no llega nada, se manda por los dos caminos hasta saber cuál sirve */ if (s.v !== 'd' || Date.now() - s.rx > 1200) this.porRelevo(s, 0, b); }
  ponPistas() { const s = this.s; if (!s) return; s.ta && s.ta.sender.replaceTrack(this.mic).catch(() => {}); s.tv && s.tv.sender.replaceTrack(this.cam).catch(() => {}); this.voz(s); }
  /* activa o apaga micrófono y cámara; solo se piden cuando la persona lo decide. Mientras se da el permiso puede acabarse la llamada o cambiar la orden:
     cada orden lleva su turno y, si al llegar el permiso ya no es la última, se apaga en el acto */
  async usar(que, si) { const k = que === 'mic' ? 'mic' : 'cam', n = ++this.turno[k]; if (!si) { this[k] && this[k].stop(); this[k] = null; } else if (!this[k]) { let st; try { st = await navigator.mediaDevices.getUserMedia(k === 'mic' ? { audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } } : { video: { width: { ideal: 320 }, height: { ideal: 240 }, frameRate: { ideal: 15 }, facingMode: 'user' } }); } catch (e) { if (n !== this.turno[k]) return; throw e; } if (n !== this.turno[k]) return st.getTracks().forEach(t => t.stop()); this[k] = st.getTracks()[0]; } this.ponPistas(); this.h.propio(this.mic, this.cam); }
  falla(t, callado) { if (!callado && this.s) this.senal('cancela', { corte: 1 }).catch(() => {}); this.cierra(); this.h.cerrado(t); }
  cierra() { const s = this.s; this.s = null; if (!s) return; clearTimeout(s.t); clearTimeout(s.adios); clearInterval(s.reloj); this.voz(null); for (const w of [s.ws, s.cf]) try { w && w.close(); } catch {} try { s.pc && s.pc.close(); } catch {} this.suelta(); this.stream = null; this.h.media(null); }
  /* sin llamada no queda nada encendido, ni siquiera un permiso que esté por llegar */
  suelta() { this.turno.mic++; this.turno.cam++; this.mic && this.mic.stop(); this.cam && this.cam.stop(); this.mic = this.cam = null; this.h.propio(null, null); }
}
