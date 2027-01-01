/* Mundial Ondas · partido en línea sin retraso.
   Los dos aparatos juegan el partido entero con el mismo motor, y por la red solo viajan los botones de cada uno. Lo tuyo se ve al instante; lo del rival se
   adivina (sigue haciendo lo que hacía) y, cuando llegan sus botones de verdad, el partido vuelve a ese momento, los aplica y se pone al día en un solo cuadro.
   C: partido confirmado, con los botones de los dos ya conocidos. V: el que se ve, adelantado al presente. */
import { Partido, nuevaEntrada } from './simulacion.js';
import { siembra } from './mate.js';
const DT = 1 / 60, N = 1024, TOPE = 54 /* pasos que se adivinan como mucho (0,9 s) */, MH = 64, hypot = Math.hypot;
/* ---------- órdenes: las mismas para un solo aparato y para jugar en línea ---------- */
const PARADO = ['saque', 'banda', 'corner', 'meta', 'falta', 'penal'];
export function orden(P, e, a, v) {
  const n = P.ent[e], cad = P.cad = P.cad || [0, 0], es = PARADO.includes(P.fase) ? 1.4 : 0; /* a balón parado la orden espera a que se pueda sacar */
  if (a === 'tiro' || a === 'potente') { n[a] = 1; n.carga = typeof v === 'number' ? v : .6; cad[e] = P.t + Math.max(.7, es); }
  else { n[a] = 1; n.fza = typeof v === 'number' ? v : undefined; /* si el balón ya viene hacia mí, la orden espera al control: pase de primera */ const me = P.due < 0 && P.receptor === P.ctrl[e] && a !== 'cambio' ? 1.3 : .35; cad[e] = Math.max(cad[e], P.t + Math.max(me, es)); }
}
/* después de cada paso caducan las órdenes que ya no se pueden cumplir */
export function caduca(P) {
  const cad = P.cad = P.cad || [0, 0]; for (const k of [0, 1]) { const q = P.ent[k]; q.cambio = 0; if (P.t > cad[k]) q.tiro = q.pase = q.hueco = q.centro = q.entrada = q.barrida = q.alto = q.potente = q.regate = 0; if (P.due >= 0 && P.j[P.due].e !== k) q.pase = q.hueco = q.centro = q.alto = q.regate = 0; }
}
/* ---------- botones en un número: 7 bits rumbo, 4 fuerza de la palanca, correr, presionar, 4 orden, 8 potencia ---------- */
const ORD = ['', 'pase', 'hueco', 'centro', 'alto', 'tiro', 'potente', 'regate', 'cambio', 'barrida', 'entrada', 'tac'], MOV = 0x1fff, D2 = 2 * Math.PI / 128;
const SENO = Array.from({ length: 128 }, (_, i) => Math.round(Math.sin(i * D2) * 1e6) / 1e6);
export const codifica = (n, a = '', v) => { const m = Math.min(1, hypot(n.x, n.z)), f = m < .06 ? 0 : Math.max(1, Math.round(m * 15)); return (f ? (Math.round(Math.atan2(n.z, n.x) / D2) + 128) % 128 : 0) | f << 7 | (n.sprint ? 1 << 11 : 0) | (n.presion ? 1 << 12 : 0) | (a ? ORD.indexOf(a) << 13 | (typeof v === 'number' ? Math.round(Math.max(0, Math.min(1, v)) * 254) : 255) << 17 : 0); };
const aplica = (P, e, c, tac) => { const n = P.ent[e], f = (c >> 7 & 15) / 15, d = c & 127; n.x = SENO[(d + 32) % 128] * f; n.z = SENO[d] * f; n.sprint = c >> 11 & 1; n.presion = c >> 12 & 1; const o = c >> 13 & 15; if (!o) return; const v = c >> 17 & 255; if (o === 11) { const t = tac && tac[v]; if (t) { P.tac[e] = { ...t.t }; if (t.f && t.f !== P.forma[e]) { P.forma[e] = t.f; P.formar(e, t.f); } } } else orden(P, e, ORD[o], v === 255 ? undefined : v / 254); };
/* ---------- copiar, guardar y comparar un partido ---------- */
const FUERA = new Set(['o', 'eq', 'eventos']);
const clona = (v, S, D) => { if (v === null || typeof v !== 'object') return v; if (v.i !== undefined && S.j[v.i] === v) return D.j[v.i]; if (Array.isArray(v)) { const a = new Array(v.length); for (let i = 0; i < a.length; i++) a[i] = clona(v[i], S, D); return a; } const o = {}; for (const k in v) o[k] = clona(v[k], S, D); return o; };
const vuelca = (s, d, S, D, sin) => { for (const k in s) { if (sin && sin.has(k)) continue; const v = s[k]; d[k] = v === null || typeof v !== 'object' ? v : clona(v, S, D); } for (const k in d) if (!(k in s) && !(sin && sin.has(k))) d[k] = undefined; };
const SINJ = new Set([...FUERA, 'j']), SINQ = new Set(['q']);
export function copia(S, D) { vuelca(S, D, S, D, SINJ); for (let i = 0; i < 22; i++) vuelca(S.j[i], D.j[i], S, D, SINQ); }
const RARO = { '§-0': -0, '§u': undefined, '§n': NaN, '§i': Infinity, '§-i': -Infinity };
const sale = (v, S) => { if (v === undefined) return '§u'; if (typeof v === 'number') return Object.is(v, -0) ? '§-0' : v !== v ? '§n' : v === Infinity ? '§i' : v === -Infinity ? '§-i' : v; if (v === null || typeof v !== 'object') return v; if (v.i !== undefined && S.j[v.i] === v) return { '§j': v.i }; if (Array.isArray(v)) return v.map(x => sale(x, S)); const o = {}; for (const k in v) o[k] = sale(v[k], S); return o; };
const entra = (v, D) => { if (typeof v === 'string') return v[0] === '§' && v in RARO ? RARO[v] : v; if (v === null || typeof v !== 'object') return v; if (v['§j'] !== undefined) return D.j[v['§j']]; if (Array.isArray(v)) return v.map(x => entra(x, D)); const o = {}; for (const k in v) o[k] = entra(v[k], D); return o; };
export function guarda(P) { const o = {}; for (const k in P) if (!SINJ.has(k)) o[k] = sale(P[k], P); o.j = P.j.map(p => { const q = {}; for (const k in p) q[k] = sale(p[k], P); return q; }); return JSON.stringify(o); }
export function carga(D, t) { const o = JSON.parse(t); for (const k in D) if (!SINJ.has(k) && !(k in o)) D[k] = undefined; for (const k in o) if (k !== 'j') D[k] = entra(o[k], D); o.j.forEach((q, i) => { const p = D.j[i]; for (const k in p) if (!(k in q)) p[k] = undefined; for (const k in q) p[k] = entra(q[k], D); }); }
const F8 = new Float64Array(1), U4 = new Uint32Array(F8.buffer);
export function huella(P) { let h = 0x811c9dc5; const s = v => { F8[0] = v === undefined ? -7 : +v; h = Math.imul(h ^ U4[0], 0x01000193); h = Math.imul(h ^ U4[1], 0x01000193); }, b = P.b; for (const v of [P.t, P.rs, P.due, P.receptor, P.ft, P.reloj, P.goles[0], P.goles[1], b.x, b.y, b.z, b.vx, b.vy, b.vz, b.wx, b.wy, b.wz]) s(v); for (const p of P.j) { s(p.x); s(p.z); s(p.cara); s(p.vx); s(p.vz); s(p.an); s(p.res); } return h >>> 0; }
/* ---------- lo que se dibuja de cada jugador ---------- */
const VE = ['x', 'z', 'cara', 'an', 'sp', 'vx', 'vz', 'paso', 'pz', 'rem', 'pn', 'tq', 'pt', 'pro', 'ap', 'dT', 'dY', 'dF', 'fv', 'gp', 'kt', 'rx', 'rz', 'qx', 'qz', 'emp', 'ed', 'vigila', 'fuera'];
const LEVES = new Set(['toque', 'bote', 'pase', 'tiro', 'despeje', 'robo', 'regate', 'choque', 'pista']), vuelta = a => a - Math.round(a / 6.283185307179586) * 6.283185307179586;

export class Linea {
  /* cf: equipos y reglas; yo: 0 o 1; bin y msg: envíos rápido y seguro; aus: avisa si el rival está ausente o tarda */
  constructor({ cf, yo, ses = 0, bin, msg, lleva = () => 0, trae = () => {} }) {
    this.cf = cf; this.yo = yo; this.ses = ses & 255; this.bin = bin; this.msg = msg; /* lo que va aparte del motor: la lista de goleadores */ this.lleva = lleva; this.trae = trae; const cre = () => { const P = new Partido({ ...cf, equipos: cf.equipos.map(e => ({ ...e })) }); P.cad = [0, 0]; P.forma = P.eq.map(e => e.forma || '4-3-3'); return P; };
    this.C = cre(); this.V = cre(); if (yo === 0) this.C.rs = Math.random() * 2 ** 32 | 0; copia(this.C, this.V); for (let i = 0; i < 22; i++) this.V.j[i].q = { ...this.C.j[i].q };
    this.mis = new Int32Array(N); this.sus = new Int32Array(N); this.usa = new Int32Array(N); this.hu = new Float64Array(N).fill(-1); this.H = Array.from({ length: MH }, () => ({ n: -99, j: Array.from({ length: 22 }, () => ({})), b: { x: 0, y: 0, z: 0, wx: 0, wy: 0, wz: 0 }, due: -1 }));
    this.tac = [{}, {}]; this.nt = 0; this.cola = []; this.pal = nuevaEntrada(); this.cod = 0; this.en = false; this.eventos = []; this.oido = []; this.partes = {}; this.hp = new Map(); this.rtt = 0; this.dif = 0; this.visto = 0; this.med = { vueltas: 0, pasos: 0, parado: 0, distintos: 0, salto: 0 };
    this.lag = new Float32Array(23); this.off = Array.from({ length: 23 }, () => [0, 0, 0]); this.arr = Array(22).fill(false); this.v = { j: this.V.j.map(p => Object.create(p)), b: {} }; this.reinicia(0); this.ini = yo === 0 ? guarda(this.C) : '';
  }
  reinicia(n) { this.n = this.c = this.sN = n; this.mN = n; this.acc = 0; this.ack = n; this.suN = n; this.suT = 0; this.dif = 0; this.aus = null; this.sucio = false; this.hist(); }
  empieza() { if (this.yo === 0) { this.en = true; this.manda(); } else this.pide(); }
  /* ---------- botones propios ---------- */
  ordena(a, v) { if (this.cola.length < 4) this.cola.push([a, v]); }
  estrategia(t, f) { const k = this.nt = (this.nt + 1) % 200, y = this.yo; this.tac[y][k] = { t, f }; this.msg({ k: 'rb', s: this.ses, t: 'tac', i: k, v: t, f }); this.cola.push(['tac', k / 254]); }
  toma() { /* la palanca se redondea y no cambia por el temblor del dedo: menos cambios, menos correcciones */
    const p = this.pal, m = Math.min(1, hypot(p.x, p.z)), c = codifica(p), l = this.cod, fino = this.V.fase !== 'juego'; let s = c; if (!fino && m > .06 && l >> 7 & 15) { const d = Math.abs(((c & 127) - (l & 127) + 192) % 128 - 64), f = Math.abs((c >> 7 & 15) - (l >> 7 & 15)); if (d < 3 && f < 3) s = l & 0x7ff | c & 0x1800; } this.cod = s; const o = this.cola.shift(); return o ? s | codifica({ x: 0, z: 0 }, o[0], o[1]) : s; }
  retardo() { const u = this.rtt * .03; return u < 4 ? 1 : u < 12 ? 2 : 3; }
  /* ---------- pasos ---------- */
  simula(P, n, mio, suyo) { const y = this.yo; aplica(P, 0, y ? suyo : mio, this.tac[0]); aplica(P, 1, y ? mio : suyo, this.tac[1]); siembra(P.rs); P.tick(DT); P.rs = siembra(null); caduca(P); }
  adivina(n) { if (n < this.sN) { const c = this.sus[n % N]; return c; } return this.sN > 0 ? this.sus[(this.sN - 1) % N] & MOV : 0; }
  avanza() {
    if (this.n - this.sN >= TOPE) { this.med.parado++; return false; } const D = this.retardo(); while (this.mN <= this.n + D) { if (this.mN - this.ack > N - 60) return false; const c = this.toma(); this.mis[this.mN++ % N] = c; if (c >> 13 & 15) this.urge = 1; }
    const s = this.adivina(this.n); this.usa[this.n % N] = s; this.simula(this.V, this.n, this.mis[this.n % N], s); this.n++; this.med.pasos++; this.hist(); this.leves(this.n); return true;
  }
  /* lleva el partido confirmado hasta donde se conocen los botones de los dos */
  confirma() {
    const C = this.C; let t = Math.min(this.sN, this.mN, this.n); while (this.c < t) { const n = this.c, s = this.sus[n % N]; if ((s >> 13 & 15) === 11 && !this.tac[1 - this.yo][s >> 17 & 255]) { this.sucio = true; break; }
      if (this.usa[n % N] !== s) this.sucio = true; this.simula(C, n, this.mis[n % N], s); this.c++; for (const e of C.eventos.splice(0)) if (!LEVES.has(e.t)) this.eventos.push(e); else this.leve(e, this.c); if (this.c % 30 === 0) { const h = huella(C); this.hu[this.c / 30 % N] = h; if (this.yo === 0) { if (this.c % 60 === 0) this.msg({ k: 'rb', s: this.ses, t: 'h', n: this.c, h }); } else if (this.hp.has(this.c)) this.compara(this.c, h); } }
  }
  compara(n, h) { const x = this.hp.get(n); this.hp.clear(); if (x !== h) { this.med.distintos++; console.warn('línea: partidos distintos en', n); this.pide(); } }
  rehaz() { /* vuelve al último momento seguro y repite con los botones de verdad */
    const V = this.V; if (this.c > this.n) this.n = this.c; copia(this.C, V); V.eventos.length = 0; const desde = this.c; for (let n = this.c; n < this.n; n++) { const s = this.adivina(n); this.usa[n % N] = s; this.simula(V, n, this.mis[n % N], s); this.histN(n + 1); this.leves(n + 1); } if (desde === this.n) this.histN(this.n); this.sucio = false; this.med.vueltas++; this.corrige(desde);
  }
  /* sonidos y golpes se oyen al momento y una sola vez, aunque el paso se repita */
  leve(e, n) { const k = e.t + (e.p ?? ''), w = e.t === 'toque' ? 9 : e.t === 'bote' ? 7 : 24; for (const o of this.oido) if (o.k === k && Math.abs(o.n - n) <= w) return; this.oido.push({ k, n }); if (this.oido.length > 50) this.oido.shift(); this.eventos.push(e); }
  leves(n) { const l = this.V.eventos; if (l.length) { for (const e of l) if (LEVES.has(e.t)) this.leve(e, n); l.length = 0; } }
  /* ---------- un cuadro de pantalla ---------- */
  cuadro(dt, ahora) {
    this.ahora = ahora; if (!this.en) { if (this.yo && ahora - (this.tp || 0) > 1500) this.pide(); return; } if (this.esp && ahora - this.tp > 2000) this.vuelve();
    if (this.aus) { const t = Math.min(this.aus.h ?? Infinity, this.n + 6); while (this.sN < t) this.sus[this.sN++ % N] = 0; if (this.sN >= (this.aus.h ?? Infinity)) this.aus = null; }
    this.confirma(); if (this.sucio && !this.esp) this.rehaz();
    if (!this.esp) { /* los dos relojes se acercan solos: quien va adelantado corre un pelo más lento */ let d = 0; if (this.suT && !this.aus) { d = this.n - (this.suN + (Math.min(400, ahora - this.suT) + this.rtt / 2) * .06); this.dif += (d - this.dif) * Math.min(1, dt * 3); d = Math.abs(d) > 15 ? d : this.dif; } const ve = d < -15 ? 1 : 1 - Math.max(-.12, Math.min(.12, (Math.abs(d) < .7 ? 0 : d) * .012)); this.acc += dt * 60 * ve; let k = 0; if (d < -15) this.acc += Math.min(10, -d - 4); while (this.acc >= 1 && k++ < 14) { this.acc--; if (!this.avanza()) { this.acc = 0; break; } } if (this.acc > 1) this.acc = 0; }
    this.tarda = this.esp || this.n - this.sN >= TOPE; if (!this.tarda) this.tq = ahora; if (!this.esp && (this.urge || ahora - (this.env || 0) > 30)) this.manda(); this.apaga(dt);
  }
  /* ---------- red ---------- */
  manda() {
    const b = Math.max(this.ack, this.mN - 240), n = this.mN - b, a = [], t = performance.now(); let k = b; while (k < this.mN) { const c = this.mis[k % N]; let l = 1; while (k + l < this.mN && l < 255 && !(c >> 13) && this.mis[(k + l) % N] === c) l++; a.push(c & 255, c >> 8 & 255, c >> 16 & 255, c >> 24 & 255, l); k += l; }
    const u = new Uint8Array(28 + a.length), d = new DataView(u.buffer); u[0] = 82; u[1] = this.ses; d.setUint32(2, b); d.setUint16(6, n); d.setUint32(8, this.sN); d.setUint32(12, this.n); d.setUint32(16, t >>> 0); d.setUint32(20, this.eco || 0); d.setUint32(24, this.eco ? t - this.ecoT >>> 0 : 0); u.set(a, 28); this.bin(u); this.env = this.ahora ?? t; this.urge = 0;
  }
  recibe(buf) {
    const u = buf instanceof Uint8Array ? buf : new Uint8Array(buf); if (u[0] !== 82 || u[1] !== this.ses || u.length < 28) return; const d = new DataView(u.buffer, u.byteOffset, u.length), t = performance.now(), b = d.getUint32(2), ack = d.getUint32(8), sn = d.getUint32(12), e = d.getUint32(20);
    this.visto = t; this.eco = d.getUint32(16); this.ecoT = t; if (e) { const r = Math.max(1, t - e - d.getUint32(24)); if (r < 5000) this.rtt = this.rtt ? r < this.rtt ? this.rtt + (r - this.rtt) * .3 : this.rtt + (r - this.rtt) * .06 : r; } if (ack > this.ack && ack <= this.mN) this.ack = ack; if (sn >= this.suN) { this.suN = sn; this.suT = t; }
    if (this.esp || !this.en) return; /* seguro: si al rival le consta que tengo botones que no tengo, se le piden otra vez */ if (b > this.sN && !this.aus) { this.hue = this.hue || t; if (t - this.hue > 400) { this.hue = 0; this.msg({ k: 'rb', s: this.ses, t: 'atras', n: this.sN }); } } else this.hue = 0; let k = b; for (let i = 28; i + 5 <= u.length; i += 5) { const c = u[i] | u[i + 1] << 8 | u[i + 2] << 16 | u[i + 3] << 24; for (let l = u[i + 4]; l > 0; l--, k++) if (k === this.sN && !this.aus && k < this.c + N - 80) { if (k < this.n && this.usa[k % N] !== c) this.sucio = true; this.sus[this.sN++ % N] = c; } }
  }
  mensaje(m) {
    if (m.s !== this.ses) return; const y = this.yo;
    if (m.t === 'atras') { if (m.n >= 0 && m.n < this.ack) this.ack = m.n; } else if (m.t === 'tac') this.tac[1 - y][m.i] = { t: m.v, f: m.f }; else if (m.t === 'h') { if (this.c >= m.n) { const h = this.hu[m.n / 30 % N]; if (this.c - m.n < 30 * N && h !== -1) { this.hp.set(m.n, m.h); this.compara(m.n, h); } } else this.hp.set(m.n, m.h); }
    else if (m.t === 'pido') { if (this.esp && y === 1) return; if (this.esp) this.esp = false; if (m.v) this.aus = { h: this.n + 45 }; this.manda(); this.estado(m.v ? this.aus.h : 0); }
    else if (m.t === 'aus') { /* el rival salió de la pantalla: el partido sigue y sus jugadores se cuidan solos */ let k = m.b; for (const c of m.l) { if (k === this.sN) { if (k < this.n && this.usa[k % N] !== c) this.sucio = true; this.sus[this.sN++ % N] = c; } k++; } this.aus = {}; }
    else if (m.t === 'e') { const p = this.partes; if (p.id !== m.id) { p.id = m.id; p.l = []; p.n = 0; } if (m.x) p.x = m.x; if (p.l[m.i] === undefined) { p.l[m.i] = m.d; p.n++; } if (p.n === m.de) { const t = p.l.join(''); this.partes = {}; if (y === 1 || this.esp) { if (p.x) this.trae(p.x); this.pon(t, m.n, m.h); } } }
  }
  /* manda el partido confirmado entero, por trozos. h: desde qué paso cuentan otra vez los botones de quien lo pidió */
  estado(h) { const ini = !h && this.c < 30 && this.ini, t = ini || guarda(this.C), n = ini ? 0 : this.c, K = 9000, _ = this.ack = Math.min(this.ack, n) /* quien recibe el partido vuelve a necesitar mis botones desde ese paso */, de = Math.ceil(t.length / K), id = Math.random().toString(36).slice(2, 8); for (let i = 0; i < de; i++) this.msg({ k: 'rb', s: this.ses, t: 'e', id, i, de, n, h, x: i ? 0 : this.lleva(), d: t.slice(i * K, i * K + K) }); for (const k in this.tac[this.yo]) this.msg({ k: 'rb', s: this.ses, t: 'tac', i: +k, v: this.tac[this.yo][k].t, f: this.tac[this.yo][k].f }); }
  pide() { this.tp = this.ahora ?? performance.now(); this.msg({ k: 'rb', s: this.ses, t: 'pido' }); }
  pon(t, n, h) {
    const mN = this.mN, sN = this.sN, ya = this.en && !this.esp; if (ya && n < mN - N + 300) return; carga(this.C, t); this.C.eventos = []; copia(this.C, this.V); for (let i = 0; i < 22; i++) this.V.j[i].q = { ...this.C.j[i].q }; this.hp.clear(); this.hu.fill(-1);
    if (ya) { /* corrección en marcha: se repite desde ahí con lo que ya se sabe */ this.c = n; this.rehaz(); } else { const suN = this.suN, suT = this.suT; this.reinicia(n); this.suN = suN; this.suT = suT; if (h) { while (this.mN < h) this.mis[this.mN++ % N] = 0; } this.esp = false; this.en = true; this.cola.length = 0; }
  }
  /* la página se esconde (llamada, otra app): se avisa y, al volver, se pide el partido como va */
  esconde() { if (!this.en) return; const b = Math.max(this.ack, this.mN - 240), l = []; for (let k = b; k < this.mN; k++) l.push(this.mis[k % N]); this.msg({ k: 'rb', s: this.ses, t: 'aus', b, l }); this.fui = true; }
  vuelve() { if (!this.en || !this.fui && !this.esp) return; this.fui = false; this.esp = true; this.tp = this.ahora = performance.now(); this.msg({ k: 'rb', s: this.ses, t: 'pido', v: 1 }); }
  /* ---------- imagen: lo corregido se alcanza sin saltos ---------- */
  hist() { this.histN(this.n); }
  histN(n) { const h = this.H[n % MH], V = this.V; h.n = n; for (let i = 0; i < 22; i++) { const o = h.j[i], p = V.j[i]; for (let k = 0; k < VE.length; k++) o[VE[k]] = p[VE[k]]; } const b = h.b, B = V.b; b.x = B.x; b.y = B.y; b.z = B.z; b.wx = B.wx; b.wy = B.wy; b.wz = B.wz; h.due = V.due; h.ju = V.fase === 'juego'; }
  en2(s, i, o) { /* posición del jugador i (22 = balón) en el instante s, entre dos pasos */ let a = Math.floor(s), f = s - a; let A = this.H[((a % MH) + MH) % MH], Z = this.H[(((a + 1) % MH) + MH) % MH]; if (A.n !== a) { A = this.H[this.n % MH]; f = 0; } if (Z.n !== a + 1) { Z = A; f = 0; } const p = i > 21 ? A.b : A.j[i], q = i > 21 ? Z.b : Z.j[i], dx = q.x - p.x, dz = q.z - p.z; if (Math.abs(dx) + Math.abs(dz) > 1.6) f = f > .5 ? 1 : 0; o.x = p.x + dx * f; o.z = p.z + dz * f; if (i > 21) o.y = p.y + (q.y - p.y) * f; else o.cara = p.cara + vuelta(q.cara - p.cara) * f; return f > .5 ? Z : A; }
  /* instante que se está dibujando: entre el paso anterior y el último */
  get s() { return this.n - 1 + Math.min(1, this.acc); }
  corrige(desde) {
    if (!this.dib) return; const s = this.s, pr = s - desde, O = {}, max = Math.min(28, Math.max(0, pr)); let gb = 0; const dist = (i, g) => { this.en2(s - g, i, O); const d = this.dib[i]; return hypot(O.x - d[0], O.z - d[1], i > 21 ? O.y - d[2] : 0); };
    const mejor = i => { let g = this.lag[i], m = dist(i, Math.min(g, max)); for (let k = 0; k <= max; k++) { const d = dist(i, k); if (d < m - .05) { m = d; g = k; } } return Math.min(g, max); };
    /* balón: si salió disparado sin que lo supiéramos, se ve salir del pie y alcanza a su sitio a casi el doble de velocidad */ if (dist(22, Math.min(this.lag[22], max)) > .3) gb = mejor(22); else gb = Math.min(this.lag[22], max);
    for (let i = 0; i < 22; i++) { /* y quien le pegó empieza el gesto desde el principio, a la vez que el balón */ const p = this.V.j[i], k = p.kt !== undefined && p.an && this.V.t - p.kt < .5 && p.kt !== this.dib[i][3] ? Math.min(max, (this.V.t - p.kt) * 60 + 1) : 0; if (k > gb && hypot(p.x - this.V.b.x, p.z - this.V.b.z) < 14) gb = k; if (k) this.lag[i] = Math.max(this.lag[i], k); else if (dist(i, Math.min(this.lag[i], max)) > .55) this.lag[i] = mejor(i); }
    for (let i = 0; i < 22; i++) { const p = this.V.j[i]; if (p.kt !== undefined && this.V.t - p.kt < .5 && p.an && this.lag[i] > 0) this.lag[i] = gb = Math.max(gb, this.lag[i]); } this.lag[22] = gb; const po = this.V.due; if (po >= 0 && gb > 1) this.lag[po] = gb;
    for (let i = 0; i < 23; i++) { this.en2(s - this.lag[i], i, O); const d = this.dib[i], o = this.off[i], x = d[0] - O.x, z = d[1] - O.z, l = hypot(x, z); if (l > 4.5) { o[0] = o[1] = o[2] = 0; continue; } if (l > this.med.salto) this.med.salto = l; o[0] = x; o[1] = z; o[2] = i > 21 ? d[2] - O.y : 0; }
  }
  apaga(dt) { const k = Math.exp(-dt * 8); for (let i = 0; i < 23; i++) { const o = this.off[i]; o[0] *= k; o[1] *= k; o[2] *= k; if (this.lag[i] > 0) this.lag[i] = Math.max(0, this.lag[i] - dt * 60 * .85); } }
  /* lo que dibuja la escena. Cada uno en su instante: casi todos en el presente, y el que se corrigió, alcanzándolo */
  vista() {
    const s = this.s, v = this.v, O = this.O = this.O || {}, D = this.dib = this.dib || Array.from({ length: 23 }, () => [0, 0, 0, 0]);
    for (let i = 0; i < 22; i++) { const g = this.lag[i], h = this.en2(s - g, i, O), o = this.off[i], d = D[i]; let q = v.j[i]; if (g > 0) { Object.assign(q, h.j[i]); q.rv = 1.85; this.arr[i] = true; } else if (this.arr[i]) { q = v.j[i] = Object.create(this.V.j[i]); this.arr[i] = false; } q.x = O.x + o[0]; q.z = O.z + o[1]; q.cara = O.cara; q.con = h.due === i && h.ju && !this.V.j[i].gk; q.dk = q.kt === undefined ? 0 : this.V.t - q.kt - (this.n - s + g) / 60; d[0] = q.x; d[1] = q.z; d[3] = q.kt; }
    const h = this.en2(s - this.lag[22], 22, O), o = this.off[22], b = v.b, d = D[22]; b.x = O.x + o[0]; b.y = Math.max(.1, O.y + o[2]); b.z = O.z + o[1]; b.wx = h.b.wx; b.wy = h.b.wy; b.wz = h.b.wz; d[0] = b.x; d[1] = b.z; d[2] = b.y; return v;
  }
}
