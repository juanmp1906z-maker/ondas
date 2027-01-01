/* Mundial Ondas · partida en línea y llamada. La señal viaja por Ondas; el juego, la voz y el video van directo entre los dos navegadores. */
const ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];
const api = async (m, u, b) => { const r = await fetch(u, { method: m, headers: b ? { 'Content-Type': 'application/json' } : {}, body: b ? JSON.stringify(b) : undefined }), d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(r.status === 401 && !/login/.test(u) ? 'Entra a tu cuenta de Ondas para jugar en línea' : d.error || 'No se pudo conectar'); return d; };
export class Red {
  constructor(h) { this.h = h; this.s = null; this.stream = null; this.mic = null; this.cam = null; this.turno = { mic: 0, cam: 0 }; }
  conectar() { return this.con || (this.con = this._con().catch(e => { this.con = null; throw e; })); } // una sola conexión aunque se pida dos veces
  async _con() {
    this.yo = (await api('GET', '/api/me')).user; if (!this.yo) throw new Error('Entra a tu cuenta de Ondas para jugar en línea');
    this.es = new EventSource('/api/rtc/events'); this.es.onmessage = e => { try { const d = JSON.parse(e.data); if (d.type === 'juego') this.recibe(d); } catch {} }; return this.yo;
  }
  /* cuenta: es la misma de Ondas, se puede crear o abrir sin salir del juego */
  async entrar(d, nueva) { const r = await api('POST', nueva ? '/api/register' : '/api/login', d); this.desconecta(); await this.conectar(); return r.user; }
  async salir() { this.cancelar(); await api('POST', '/api/logout', {}); this.desconecta(); }
  desconecta() { this.es && this.es.close(); this.es = this.con = this.yo = null; }
  async agregar(n) { n = n.trim().replace(/^@/, '').toLowerCase(); if (!/^[a-z0-9_]{3,20}$/.test(n)) throw new Error('Escribe el usuario de tu amigo, sin espacios'); if (n === this.yo.username) throw new Error('Ese eres tú: escribe el usuario de tu amigo'); if ((await this.contactos()).some(u => u.username === n)) return false; await api('POST', `/api/users/${encodeURIComponent(n)}/follow`, {}); return true; }
  async contactos() {
    const y = encodeURIComponent(this.yo.username), l = await Promise.all(['following', 'followers'].map(k => api('GET', `/api/users/${y}/${k}`))), m = new Map(); l.forEach(x => x.users.forEach(u => m.set(u.id, u))); const a = [...m.values()].slice(0, 100); if (!a.length) return a;
    const on = new Set((await api('GET', '/api/rtc/online?ids=' + a.map(u => u.id).join())).online); return a.map(u => ({ id: u.id, name: u.name, username: u.username, avatar: u.avatar, on: on.has(u.id) })).sort((x, z) => z.on - x.on);
  }
  senal(k, d = {}) { const s = this.s; if (!s) return Promise.resolve(); return api('POST', '/api/rtc/signal', { to: s.con.id, type: 'juego', callId: s.id, data: { k, ...d } }); }
  async invitar(u, datos) { this.cierra(); this.s = { id: Math.random().toString(36).slice(2, 12), con: u, host: true, datos, ice: [] }; const s = this.s; try { await this.senal('invita', datos); } catch (e) { if (this.s === s) { this.s = null; this.suelta(); } throw e; } s.t = setTimeout(() => { if (this.s === s && !s.pc) { this.senal('cancela').catch(() => {}); this.s = null; this.suelta(); this.h.cerrado(`${u.name} no respondió a la invitación`); } }, 45000); }
  cancelar() { if (this.s) this.senal('cancela').catch(() => {}); this.cierra(); }
  aceptar(inv, eq) { this.cierra(); this.s = { id: inv.id, con: inv.con, host: false, datos: { ...inv.datos, eqB: eq }, ice: [] }; const s = this.s; s.t = setTimeout(() => { if (this.s === s && !s.ok) this.falla('No se pudo conectar con tu rival'); }, 30000); return this.senal('acepta', { eq }); }
  rechazar(inv) { api('POST', '/api/rtc/signal', { to: inv.con.id, type: 'juego', callId: inv.id, data: { k: 'rechaza' } }).catch(() => {}); }
  async recibe(ev) {
    const d = ev.data || {}, s = this.s;
    if (d.k === 'invita') { if (s) { api('POST', '/api/rtc/signal', { to: ev.from.id, type: 'juego', callId: ev.callId, data: { k: 'ocupado' } }).catch(() => {}); return; } this.h.invitacion({ id: ev.callId, con: ev.from, datos: d }); return; }
    if (d.k === 'cancela' && (!s || s.id !== ev.callId)) return this.h.cancelada(ev.callId);
    if (!s || s.id !== ev.callId || s.con.id !== ev.from.id) return;
    try {
      if (d.k === 'acepta' && s.host && !s.pc) { clearTimeout(s.t); s.datos.eqB = d.eq; this.h.estado('Aceptó. Conectando…'); this.crea(); const of = await s.pc.createOffer(); await s.pc.setLocalDescription(of); await this.senal('oferta', { sdp: of }); s.t = setTimeout(() => { if (this.s === s && !s.ok) this.falla('No se pudo conectar con tu rival. Alguna de las dos redes bloquea la conexión directa.'); }, 25000); }
      else if (d.k === 'oferta' && !s.host && !s.pc) { this.crea(); await s.pc.setRemoteDescription(d.sdp); s.pc.getTransceivers().forEach(t => t.direction = 'sendrecv'); const tr = s.pc.getTransceivers(); s.ta = tr.find(t => t.receiver.track.kind === 'audio'); s.tv = tr.find(t => t.receiver.track.kind === 'video'); this.ponPistas(); this.vacia(); const r = await s.pc.createAnswer(); await s.pc.setLocalDescription(r); await this.senal('respuesta', { sdp: r }); }
      else if (d.k === 'respuesta' && s.host && s.pc && s.pc.signalingState === 'have-local-offer') { await s.pc.setRemoteDescription(d.sdp); this.vacia(); }
      else if (d.k === 'ice') { if (s.pc && s.pc.remoteDescription) s.pc.addIceCandidate(d.c).catch(() => {}); else s.ice.push(d.c); }
      else if (d.k === 'rechaza') this.falla(`${s.con.name} no puede jugar ahora`, true); else if (d.k === 'ocupado') this.falla(`${s.con.name} está en otro partido`, true); else if (d.k === 'cancela') this.falla(`${s.con.name} salió del partido`, true);
    } catch (e) { this.falla('Falló la conexión: ' + e.message); }
  }
  vacia() { const s = this.s; s.ice.forEach(c => s.pc.addIceCandidate(c).catch(() => {})); s.ice = []; }
  crea() {
    const s = this.s, pc = s.pc = new RTCPeerConnection({ iceServers: ICE }); this.stream = new MediaStream();
    pc.onicecandidate = e => { if (e.candidate && this.s === s) this.senal('ice', { c: e.candidate }).catch(() => {}); };
    pc.ontrack = e => { this.stream.addTrack(e.track); e.track.onunmute = e.track.onmute = () => this.h.media(this.stream); this.h.media(this.stream); };
    pc.onconnectionstatechange = () => { if (this.s !== s) return; if (pc.connectionState === 'failed') this.falla('Se perdió la conexión con tu rival'); };
    if (s.host) { s.ta = pc.addTransceiver('audio', { direction: 'sendrecv' }); s.tv = pc.addTransceiver('video', { direction: 'sendrecv' }); this.ponPistas(); this.canal(pc.createDataChannel('orden')); this.canal(pc.createDataChannel('rapido', { ordered: false, maxRetransmits: 0 })); } else pc.ondatachannel = e => this.canal(e.channel);
  }
  canal(c) {
    const s = this.s; c.binaryType = 'arraybuffer'; if (c.label === 'orden') s.orden = c; else s.rapido = c; const listo = () => { if (!s.ok && s.orden && s.rapido && s.orden.readyState === 'open' && s.rapido.readyState === 'open') { s.ok = true; clearTimeout(s.t); this.h.abierto(s.host, s.datos, s.con); } }; c.onopen = listo; if (c.readyState === 'open') setTimeout(listo);
    c.onmessage = e => { if (this.s !== s) return; if (typeof e.data === 'string') { let m; try { m = JSON.parse(e.data); } catch { return; } this.h.msg(m); } else this.h.datos(e.data); }; c.onclose = () => { if (this.s === s) this.falla('Tu rival se desconectó'); };
  }
  msg(o) { const c = this.s && this.s.orden; if (c && c.readyState === 'open') c.send(JSON.stringify(o)); }
  bin(b) { const c = this.s && this.s.rapido; if (c && c.readyState === 'open' && c.bufferedAmount < 20000) c.send(b); }
  ponPistas() { const s = this.s; if (!s) return; s.ta && s.ta.sender.replaceTrack(this.mic).catch(() => {}); s.tv && s.tv.sender.replaceTrack(this.cam).catch(() => {}); }
  /* activa o apaga micrófono y cámara; solo se piden cuando la persona lo decide. Mientras se da el permiso puede acabarse la llamada o cambiar la orden:
     cada orden lleva su turno y, si al llegar el permiso ya no es la última, se apaga en el acto */
  async usar(que, si) { const k = que === 'mic' ? 'mic' : 'cam', n = ++this.turno[k]; if (!si) { this[k] && this[k].stop(); this[k] = null; } else if (!this[k]) { let st; try { st = await navigator.mediaDevices.getUserMedia(k === 'mic' ? { audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } } : { video: { width: { ideal: 320 }, height: { ideal: 240 }, frameRate: { ideal: 15 }, facingMode: 'user' } }); } catch (e) { if (n !== this.turno[k]) return; throw e; } if (n !== this.turno[k]) return st.getTracks().forEach(t => t.stop()); this[k] = st.getTracks()[0]; } this.ponPistas(); this.h.propio(this.mic, this.cam); }
  falla(t, callado) { if (!callado && this.s) this.senal('cancela').catch(() => {}); this.cierra(); this.h.cerrado(t); }
  cierra() { const s = this.s; this.s = null; if (!s) return; clearTimeout(s.t); try { s.pc && s.pc.close(); } catch {} this.suelta(); this.stream = null; this.h.media(null); }
  /* sin llamada no queda nada encendido, ni siquiera un permiso que esté por llegar */
  suelta() { this.turno.mic++; this.turno.cam++; this.mic && this.mic.stop(); this.cam && this.cam.stop(); this.mic = this.cam = null; this.h.propio(null, null); }
}
