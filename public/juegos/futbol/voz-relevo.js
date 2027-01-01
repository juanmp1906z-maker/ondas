/* Mundial Ondas · la voz cuando no hay conexión directa: viaja en paquetes pequeños por el servidor de Ondas */
const TABLA = Float32Array.from({ length: 256 }, (_, i) => (i & 128 ? -1 : 1) * (Math.pow(256, (i & 127) / 127) - 1) / 255), cargado = new WeakMap();
export class VozRelevo {
  constructor(c, manda) {
    this.c = c; this.vivo = true; this.sig = 0; this.t = this.fu = null; this.sal = c.createMediaStreamDestination(); this.stream = this.sal.stream; this.anima();
    if (!cargado.has(c)) cargado.set(c, c.audioWorklet.addModule(new URL('./voz-proceso.js', import.meta.url)));
    this.listo = cargado.get(c).then(() => { if (!this.vivo) return; const n = this.nodo = new AudioWorkletNode(c, 'voz-proceso'), g = this.mudo = c.createGain(); g.gain.value = 0; n.connect(g); g.connect(c.destination); /* sin salida, el navegador no lo haría trabajar */ n.port.onmessage = e => { if (this.vivo) manda(e.data); }; });
    this.listo.catch(e => console.warn('voz:', e.message));
  }
  anima() { if (this.c.state !== 'running') this.c.resume().catch(() => {}); }
  mic(t) { if (t === this.t) return; this.t = t; if (this.fu) { this.fu.disconnect(); this.fu = null; } if (t) this.listo.then(() => { if (!this.vivo || this.t !== t || this.fu) return; this.fu = this.c.createMediaStreamSource(new MediaStream([t])); this.fu.connect(this.nodo); }).catch(() => {}); }
  recibe(p) {
    const c = this.c, t = c.currentTime, n = p.length; if (!n) return; if (c.state !== 'running') return this.anima();
    if (this.sig < t + .02) this.sig = t + .12; /* un pequeño colchón contra los saltos de la red */ if (this.sig - t > .4) return; /* va atrasada: se salta un trozo en vez de hablar tarde */
    const b = c.createBuffer(1, n, 16000), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = TABLA[p[i]]; const s = c.createBufferSource(); s.buffer = b; s.connect(this.sal); s.start(this.sig); this.sig += n / 16000;
  }
  cierra() { this.vivo = false; this.fu && this.fu.disconnect(); if (this.nodo) { this.nodo.port.onmessage = null; this.nodo.disconnect(); this.mudo.disconnect(); } this.stream.getTracks().forEach(t => t.stop()); }
}
