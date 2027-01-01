/* Mundial Ondas · corre en el hilo de audio: baja el micrófono a 16 kHz y 8 bits (ley mu) y suelta un paquete cada 40 ms; en silencio no manda nada */
const MU = Math.log(256);
class VozProceso extends AudioWorkletProcessor {
  constructor() { super(); this.k = sampleRate / 16000; this.p = this.a = this.n = this.i = this.e = 0; this.q = 99; this.b = new Uint8Array(640); }
  process(en) {
    const x = en[0] && en[0][0]; if (!x) return true;
    for (let j = 0; j < x.length; j++) {
      this.a += x[j]; this.n++; if (++this.p < this.k) continue; this.p -= this.k; const s = Math.max(-1, Math.min(1, this.a / this.n)); this.a = this.n = 0; this.e += s * s;
      this.b[this.i++] = Math.log(1 + 255 * Math.abs(s)) / MU * 127 | (s < 0 ? 128 : 0);
      if (this.i === 640) { this.q = Math.sqrt(this.e / 640) > .004 ? 0 : this.q + 1; if (this.q < 12) this.port.postMessage(this.b.slice()); this.i = this.e = 0; }
    }
    return true;
  }
}
registerProcessor('voz-proceso', VozProceso);
