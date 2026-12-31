/* Mundial Ondas · motor del partido (sin gráficos: corre igual en el navegador y en las pruebas).
   Unidades en metros y segundos. x = largo del campo, z = ancho, y = altura. Equipo 0 y equipo 1. */
export const L = 52.5, A = 34, POSTE = 3.66, ALTO = 2.44, AREA_X = 16.5, AREA_Z = 20.16;
const cl = (v, a, b) => v < a ? a : v > b ? b : v, hyp = Math.hypot, R = Math.random, sg = Math.sign;
const dang = (a, b) => { let d = (a - b) % 6.28318; if (d > 3.14159) d -= 6.28318; if (d < -3.14159) d += 6.28318; return d; };
/* formaciones: x de -1 (mi portería) a 1 (la rival); z de -1 a 1 */
export const FORMACIONES = {
  '4-3-3': [[-.97, 0], [-.66, -.72], [-.74, -.25], [-.74, .25], [-.66, .72], [-.32, -.4], [-.42, 0], [-.32, .4], [.2, -.7], [.3, 0], [.2, .7]],
  '4-4-2': [[-.97, 0], [-.66, -.72], [-.74, -.25], [-.74, .25], [-.66, .72], [-.2, -.75], [-.36, -.24], [-.36, .24], [-.2, .75], [.26, -.2], [.26, .2]],
  '3-5-2': [[-.97, 0], [-.72, -.42], [-.76, 0], [-.72, .42], [-.28, -.82], [-.36, -.32], [-.46, 0], [-.36, .32], [-.28, .82], [.26, -.2], [.26, .2]],
  '4-2-3-1': [[-.97, 0], [-.66, -.72], [-.74, -.25], [-.74, .25], [-.66, .72], [-.46, -.24], [-.46, .24], [-.02, -.68], [-.06, 0], [-.02, .68], [.32, 0]],
  '5-3-2': [[-.97, 0], [-.6, -.82], [-.74, -.4], [-.78, 0], [-.74, .4], [-.6, .82], [-.34, -.36], [-.4, 0], [-.34, .36], [.24, -.2], [.24, .2]],
};
export const ANIM = { corre: 0, patea: 1, barre: 2, cae: 3, izq: 4, der: 5, festeja: 6, cabeza: 7, banda: 8, atrapa: 9, lamenta: 10, tira: 11, aplaude: 12, bici: 13, ruleta: 14, quiebre: 15, lanza: 16 };
export const nuevaEntrada = () => ({ x: 0, z: 0, sprint: 0, pase: 0, hueco: 0, centro: 0, tiro: 0, carga: 0, cambio: 0, entrada: 0, barrida: 0, alto: 0, potente: 0, regate: 0, presion: 0 });

export class Partido {
  /* equipos: [{media, forma}], humanos: [bool, bool], dificultad 0..2, duracion = segundos reales por tiempo */
  constructor(o) {
    this.o = Object.assign({ duracion: 150, dificultad: 1, humanos: [true, false], tanda: false }, o);
    this.eq = this.o.equipos; this.goles = [0, 0]; this.mitad = 1; this.reloj = 0; this.t = 0; this.dir = [1, -1]; this.eventos = [];
    this.ent = [nuevaEntrada(), nuevaEntrada()]; this.ctrl = [9, 20]; this.amar = {}; this.roja = {}; this.stats = [{ tiros: 0, puerta: 0, pases: 0, buenos: 0, faltas: 0, pos: 0, corners: 0 }, { tiros: 0, puerta: 0, pases: 0, buenos: 0, faltas: 0, pos: 0, corners: 0 }];
    this.b = { x: 0, y: .11, z: 0, vx: 0, vy: 0, vz: 0, ef: 0 }; this.due = -1; this.ult = -1; this.pasador = -1; this.receptor = -1; this.fuera = null; this.gr = 0;
    this.j = [];
    for (let e = 0; e < 2; e++) FORMACIONES[this.eq[e].forma || '4-3-3'].forEach((f, i) => {
      const m = (this.eq[e].media || 78) / 100, v = () => cl(m + (R() - .5) * .12, .5, .97);
      this.j.push({ i: e * 11 + i, e, n: i + 1, gk: i === 0, hx: f[0], hz: f[1], x: 0, z: 0, vx: 0, vz: 0, cara: 0, vel: v(), tiro: v() + (i > 7 ? .04 : -.04), pase: v(), def: v() + (i < 6 ? .04 : -.05), res: 1, an: 0, at: 0, quieto: 0, cd: 0, tx: 0, tz: 0, sp: 0, piensa: R() * .3, fuera: false });
    });
    this.saque(this.primero = 0);
  }
  ev(t, d) { this.eventos.push(Object.assign({ t }, d)); }
  jug(e) { return this.j.slice(e * 11, e * 11 + 11).filter(p => !p.fuera); }
  casa(p) { return [p.hx * L * this.dir[p.e], p.hz * A * this.dir[p.e]]; }
  /* ---------- reanudaciones ---------- */
  parar(fase, e, x, z, esp) { this.fase = fase; this.fe = e; this.ft = 0; this.espera = esp; this.due = -1; this.receptor = -1; this.fuera = null; Object.assign(this.b, { x, y: .11, z, vx: 0, vy: 0, vz: 0, ef: 0 }); }
  saque(e) {
    this.parar('saque', e, 0, 0, 1.4);
    for (const p of this.j) { if (p.fuera) continue; const c = this.casa(p), d = this.dir[p.e]; p.x = Math.min(c[0] * d, -1.5) * d; p.z = c[1]; if (p.x * d > -10 && p.e !== e) p.x = -10.5 * d; p.vx = p.vz = 0; p.cara = d > 0 ? 0 : Math.PI; p.an = 0; p.quieto = 0; }
    const s = this.jug(e).slice(-1)[0], k = this.jug(e).slice(-2)[0]; s.x = -.5 * this.dir[e]; s.z = 0; k.x = -2 * this.dir[e]; k.z = 5; this.tomar(s);
  }
  tomar(p) { this.tir = p.i; this.due = p.i; this.ctrl[p.e] = p.i; }
  balonParado(fase, e, x, z) {
    this.parar(fase, e, x, z, 1.1); const d = this.dir[e]; let s;
    if (fase === 'meta') s = this.jug(e)[0]; else s = this.jug(e).filter(p => !p.gk).sort((a, b) => (fase === 'penal' || fase === 'corner' ? b.tiro - a.tiro : hyp(a.x - x, a.z - z) - hyp(b.x - x, b.z - z)))[0];
    const dx = fase === 'banda' ? 0 : fase === 'corner' ? sg(x) * .5 : -d * .9, dz = fase === 'banda' || fase === 'corner' ? sg(z) * .5 : 0; s.x = x + dx; s.z = z + dz; s.vx = s.vz = 0; s.cara = Math.atan2(-dz, fase === 'banda' ? 0 : -dx || d); s.an = fase === 'banda' ? ANIM.banda : 0; s.quieto = 0; this.tomar(s); if (fase === 'banda') Object.assign(this.b, { x: s.x, y: 2.12, z: s.z - sg(z) * .06 }); /* el balón va en las manos */
    if (fase === 'penal') { for (const p of this.j) { if (p.i === s.i || p.fuera) continue; if (p.gk && p.e !== e) { p.x = d * (L - .3); p.z = 0; p.vx = p.vz = 0; } else { p.x = d * (L - 18 - R() * 5); p.z = (R() - .5) * 34; } } }
    else if (fase === 'corner') { const r = this.jug(e).filter(p => !p.gk && p.i !== s.i).slice(-6), m = this.jug(1 - e).filter(p => !p.gk).slice(0, 8); r.forEach((p, i) => { p.x = d * (L - 6 - R() * 9); p.z = (i - 2.5) * 3.4 + (R() - .5) * 2; }); m.forEach((p, i) => { p.x = d * (L - 4 - R() * 8); p.z = (i - 3.5) * 2.9; }); }
    else for (const p of this.j) if (p.e !== e && !p.gk && !p.fuera) { const l = hyp(p.x - x, p.z - z) || 1; if (l < 9.1) { p.x = cl(x + (p.x - x) / l * 9.4 - d * .01, -L, L); p.z = cl(z + (p.z - z) / l * 9.4, -A, A); if (hyp(p.x - x, p.z - z) < 8) p.x = x + d * 9.4; } }
    if (fase === 'falta') { const dg = hyp(d * L - x, z); if (dg < 32) { const a = Math.atan2(-z, d * L - x), w = this.jug(1 - e).filter(p => !p.gk).sort((a, b) => hyp(a.x - x, a.z - z) - hyp(b.x - x, b.z - z)).slice(0, dg < 25 ? 4 : 2); w.forEach((p, i) => { const o = (i - (w.length - 1) / 2) * .75; p.x = x + Math.cos(a) * 9.2 - Math.sin(a) * o; p.z = z + Math.sin(a) * 9.2 + Math.cos(a) * o; p.vx = p.vz = 0; p.quieto = 2.4; p.cara = a + Math.PI; }); } }
  }
  /* ---------- golpeos ---------- */
  /* el pie tarda un instante en llegar al balón: si te lo quitan antes, no hay golpeo */
  arma(p, t, fuerte, fn) { if (this.fase !== 'juego' || this.due !== p.i) return fn(); this.pend = { i: p.i, t, fn }; p.an = fuerte ? ANIM.tira : ANIM.patea; p.at = t + .3; }
  golpea(dt) { const g = this.pend; if (!g) return; if (this.due !== g.i || this.fase !== 'juego') { this.pend = null; return; } if ((g.t -= dt) <= 0) { this.pend = null; const p = this.j[g.i], a = p.an; g.fn(); p.an = a; } }
  suelta(p, an) { this.due = -1; this.ult = p.i; p.cd = .38; p.an = an === undefined ? ANIM.patea : an; p.at = .32; if (this.fase !== 'juego') { this.fase = 'juego'; } }
  opcion(p, hx, hz, larg, pot) { // mejor compañero para pasar según la dirección pedida
    let m = null, ms = -1e9; const d = this.dir[p.e], ha = hyp(hx, hz) > .2, an = ha ? Math.atan2(hz, hx) : p.cara;
    for (const q of this.jug(p.e)) { if (q.i === p.i) continue; const dx = q.x - p.x, dz = q.z - p.z, l = hyp(dx, dz); if (l < 3 || l > (larg ? 48 : 36)) continue; if (q.gk && !(ha && Math.abs(dang(Math.atan2(dz, dx), an)) < .3)) continue;
      const da = Math.abs(dang(Math.atan2(dz, dx), an)), s = -da * (ha ? 26 : 7) - Math.abs(l - (pot === undefined ? (larg ? 22 : 13) : 7 + pot * 32)) * (pot === undefined ? .34 : .62) + this.libre(p, q) * 1.6 + dx * d * (ha ? .05 : .28); if (s > ms) { ms = s; m = q; } }
    return m;
  }
  /* compañero mejor puesto en el área para rematar un centro */
  rematador(p) { const d = this.dir[p.e]; let m = null, ms = -9; for (const q of this.jug(p.e)) { if (q === p || q.gk || q.x * d < L - 21 || Math.abs(q.z) > 13) continue; let r = 9; for (const o of this.jug(1 - p.e)) r = Math.min(r, hyp(o.x - q.x, o.z - q.z)); const s = r * .5 - Math.abs(q.z) * .16 - Math.abs(L - 8 - q.x * d) * .18 + R() * .6; if (s > ms) { ms = s; m = q; } } return m; }
  libre(p, q) { // cuán despejada está la línea de pase (0..5)
    let m = 5; const dx = q.x - p.x, dz = q.z - p.z, l = hyp(dx, dz) || 1; for (const r of this.jug(1 - p.e)) { const t = cl(((r.x - p.x) * dx + (r.z - p.z) * dz) / (l * l), 0, 1), k = hyp(p.x + dx * t - r.x, p.z + dz * t - r.z) - (t > .15 ? 0 : -.6); if (k < m) m = k; } return Math.max(0, m);
  }
  pasar(p, hx, hz, tipo, pot) { // tipo: 'raso' | 'hueco' | 'centro' | 'alto'; pot 0..1 opcional: cuanto más, más lejos
    if (this.fase === 'juego' && this.due === p.i && !p._ya) { this.arma(p, tipo === 'raso' ? .09 : .13, tipo === 'centro', () => { p._ya = 1; this.pasar(p, hx, hz, tipo, pot); p._ya = 0; }); return; }
    const alto = tipo === 'alto'; if (alto) tipo = 'centro'; const D = this.dir[p.e], lat = tipo === 'centro' && !alto && Math.abs(p.z) > 12 && p.x * D > L - 34, q = lat ? this.rematador(p) : this.opcion(p, hx, hz, tipo !== 'raso' || pot > .55, pot), b = this.b, banda = this.fase === 'banda'; this.stats[p.e].pases++; let X, Z;
    if (lat && !q) { X = D * (L - 8.5); Z = -sg(p.z) * 1.5; this.receptor = -1; }
    else if (q) { const l0 = hyp(q.x - p.x, q.z - p.z), T = tipo === 'centro' ? cl(l0 / 17, .8, 2.1) : l0 / 17; X = q.x + q.vx * T * .85; Z = q.z + q.vz * T * .85; if (tipo === 'hueco') X += this.dir[p.e] * cl(l0 * .34, 4, 9); this.receptor = q.i; if (this.o.humanos[p.e] && !p.fijo) this.ctrl[p.e] = q.i; }
    else { const a = hyp(hx, hz) > .2 ? Math.atan2(hz, hx) : p.cara; X = p.x + Math.cos(a) * 16; Z = p.z + Math.sin(a) * 16; this.receptor = -1; }
    X = cl(X, -L + 1, L - 1); Z = cl(Z, -A + 1, A - 1); let dx = X - b.x, dz = Z - b.z, l = hyp(dx, dz) || 1; const er = (1 - p.pase) * .62 * (R() - .5) * (1 + this.presion(p) * .8), a = Math.atan2(dz, dx) + er; p.cara = a;
    if (tipo === 'centro' || banda && l > 9) { const T = banda ? cl(l / 13, .55, 1.75) : cl(l / 17, .8, 2.1), v = (Math.exp(.012 * l) - 1) / (.012 * T); /* cuenta el freno del aire para que caiga justo donde va */ b.vx = Math.cos(a) * v; b.vz = Math.sin(a) * v; b.vy = 4.9 * T + ((lat ? 2.05 : .9) - (banda ? 2 : b.y)) / T; b.ef = 0; }
    else { const v = cl(Math.sqrt(2 * 5.4 * l + 58), 9, 25); b.vx = Math.cos(a) * v; b.vz = Math.sin(a) * v; b.vy = l > 24 ? 2.6 : .4; b.ef = 0; }
    if (banda) { b.y = 2; b.z = cl(b.z, -A + .05, A - .05); } const reg = ['banda', 'corner', 'meta'].includes(this.fase); this.pasador = p.i; this.fuera = reg ? null : this.enFuera(p); this.suelta(p, banda ? ANIM.lanza : ANIM.patea); this.ev('pase', { p: p.i, k: l / 40 });
  }
  enFuera(p) { const d = this.dir[p.e], xs = this.jug(1 - p.e).map(q => q.x * d).sort((a, b) => b - a), lin = Math.max(xs[1] === undefined ? 0 : xs[1], this.b.x * d, 0), s = []; for (const q of this.jug(p.e)) if (q.i !== p.i && q.x * d > lin + .35) s.push(q.i); return s.length ? s : null; }
  presion(p) { let m = 9; for (const q of this.jug(1 - p.e)) m = Math.min(m, hyp(q.x - p.x, q.z - p.z)); return cl(1.6 - m * .4, 0, 1); }
  tirar(p, fz, k, esp) { // fz: -1..1 lado de la portería; k: potencia 0..1; esp: 1 = potente, con efecto
    if (this.fase === 'juego' && this.due === p.i && !p._ya) { this.arma(p, esp ? .34 : .16, true, () => { p._ya = 1; this.tirar(p, fz, k, esp); p._ya = 0; }); return; }
    { const d = this.dir[p.e], dg = hyp(d * L - this.b.x, this.b.z); if (this.fase === 'juego' && dg > 44) { const a = Math.atan2(this.o.humanos[p.e] && Math.abs(this.ent[p.e].z) > .2 ? this.ent[p.e].z : (sg(p.z) || 1) * .5, d), v = 17 + k * 9; Object.assign(this.b, { vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: 7 + k * 3, ef: 0 }); this.fuera = null; this.receptor = this.pasador = -1; this.suelta(p, ANIM.tira); this.ev('despeje', { p: p.i }); return; } }
    const b = this.b, d = this.dir[p.e], gx = d * L, dist = hyp(gx - b.x, b.z), pen = this.fase === 'penal' || this.fase === 'tanda', q = p.tiro; this.stats[p.e].tiros++;
    const er = (1.06 - q) * (pen ? .6 : 7) * (1 + this.presion(p) * .9) * (.55 + dist / 28) * (k > .88 ? 1.8 : 1) * (esp ? .72 : 1), zt = cl(fz, -1, 1) * (POSTE - .45) + (R() - .5) * er * 2.4, yt = .25 + k * k * 2.1 + (R() - .45) * er * .8 + (k > .93 ? 1.1 : 0), v = 17 + k * 14 + q * 3 + (esp ? 5 : 0);
    const dx = gx - b.x, dz = zt - b.z, l = hyp(dx, dz), T = l / v; p.cara = Math.atan2(dz, dx); b.ef = pen ? 0 : esp ? -sg(zt || 1) * (6 + R() * 4) : (R() - .5) * 5; b.vx = dx / T; b.vz = dz / T - b.ef * T * .5; b.vy = Math.max(.3, (Math.max(.12, yt) - b.y) / T + 4.9 * T); this.fuera = null; this.receptor = -1; this.pasador = -1; this.disparo = { e: p.e, i: p.i, t: this.t }; this.suelta(p, ANIM.tira); this.ev('tiro', { p: p.i, k, esp });
  }
  falta(q, p, dura) { // q comete falta sobre p
    this.stats[q.e].faltas++; p.an = ANIM.cae; p.at = 1.3; p.quieto = 1.2; const d = this.dir[p.e], pen = p.x * d > L - AREA_X && Math.abs(p.z) < AREA_Z, x = p.x, z = p.z; let c = '';
    if (dura && R() < .3 || pen && R() < .45) { this.amar[q.i] = (this.amar[q.i] || 0) + 1; c = this.amar[q.i] > 1 || R() < .05 ? 'roja' : 'amarilla'; if (c === 'roja' && !q.gk) { q.fuera = true; q.x = 0; q.z = -A - 6; if (this.ctrl[q.e] === q.i) this.ctrl[q.e] = this.jug(q.e)[5].i; } else c = 'amarilla'; }
    this.ev(pen ? 'penal' : 'falta', { p: q.i, v: p.i, c }); this.tras = { f: pen ? 'penal' : 'falta', e: p.e, x: pen ? d * (L - 11) : cl(x, -L + 1, L - 1), z: pen ? 0 : cl(z, -A + 1, A - 1) }; this.fase = 'pausa'; this.ft = 0; this.espera = 1.5; this.due = -1;
  }
  /* ---------- bucle ---------- */
  tick(dt) {
    this.t += dt; const b = this.b, f = this.fase; this.ft += dt;
    if (f === 'fin') { for (const p of this.j) this.mover(p, 0, 0, 0, dt); return; }
    if (f === 'gol') { this.celebrar(dt); this.fisica(dt, true); if (this.ft > (this.o.tgol || 5.4)) { if (this.o.oro) return this.acabar(); this.saque(1 - this.fe); } return; }
    if (f === 'pausa') { for (const p of this.j) this.mover(p, 0, 0, 0, dt); this.fisica(dt, true); if (this.ft > this.espera) this.balonParado(this.tras.f, this.tras.e, this.tras.x, this.tras.z); return; }
    if (f === 'descanso') { for (const p of this.j) this.mover(p, 0, 0, 0, dt); if (this.ft > 3.2) { this.mitad = 2; this.dir = [-1, 1]; this.saque(1 - this.primero); } return; }
    if (this.mitad > 2) return this.tanda(dt);
    if (f === 'juego') { this.reloj += dt; if (this.due >= 0) this.stats[this.j[this.due].e].pos += dt; const fin = this.o.duracion * this.mitad + this.anadido(); if (this.reloj >= fin && (Math.abs(b.x) < L - 24 || this.reloj > fin + 9)) { if (this.mitad === 1) { this.reloj = this.o.duracion; this.ev('descanso', {}); this.parar('descanso', 0, 0, 0, 3); } else if (this.o.tanda && this.goles[0] === this.goles[1]) this.iniTanda(); else this.acabar(); return; } }
    for (const e of [0, 1]) this.elegirControl(e, dt);
    for (const p of this.j) if (!p.fuera) this.pensar(p, dt);
    this.choques(); this.golpea(dt); if (this.fase === 'juego' || f === 'juego') { this.fisica(dt); this.contacto(dt); this.limites(); }
  }
  /* los cuerpos ocupan sitio: hombro con hombro */
  choques() { const J = this.j; for (let i = 0; i < 22; i++) { const a = J[i]; if (a.fuera || a.quieto > 0) continue; for (let k = i + 1; k < 22; k++) { const c = J[k]; if (c.fuera || c.quieto > 0) continue; const dx = c.x - a.x, dz = c.z - a.z, l = hyp(dx, dz); if (l > .62 || l < .001) continue; const m = (.62 - l) / l * .5, wa = this.due === a.i ? .35 : 1, wc = this.due === c.i ? .35 : 1; if (!(this.fase !== 'juego' && this.tir === i)) { a.x -= dx * m * wa; a.z -= dz * m * wa; } if (!(this.fase !== 'juego' && this.tir === k)) { c.x += dx * m * wc; c.z += dz * m * wc; } if (a.e !== c.e && (this.due === i || this.due === k)) { const q = this.due === i ? a : c; q.vx *= .985; q.vz *= .985; } } } }
  anadido() { return this.o.duracion * .03; }
  acabar() { this.fase = 'fin'; this.ft = 0; this.due = -1; this.ev('fin', {}); }
  minuto() { return this.mitad > 2 ? 90 : Math.min(this.mitad * 45, this.reloj / this.o.duracion * 45 | 0); }
  elegirControl(e, dt) {
    if (!this.o.humanos[e]) return; const en = this.ent[e], b = this.b; let c = this.j[this.ctrl[e]];
    if (this.due >= 0 && this.j[this.due].e === e) { this.ctrl[e] = this.due; return; }
    if (c.fuera || c.gk || en.cambio && !en._c) { const px = b.x + b.vx * .3, pz = b.z + b.vz * .3, o = this.jug(e).filter(p => !p.gk && p.i !== c.i).sort((p, q) => hyp(p.x - px, p.z - pz) - hyp(q.x - px, q.z - pz)); if (o[0]) this.ctrl[e] = o[0].i; this.auto = 0; }
    else if (this.receptor < 0 || this.j[this.receptor].e !== e) { this.au = this.au || [0, 0]; this.au[e] += dt; if (this.au[e] > .7) { this.au[e] = 0; const px = b.x + b.vx * .5, pz = b.z + b.vz * .5, o = this.jug(e).filter(p => !p.gk).sort((p, q) => hyp(p.x - px, p.z - pz) - hyp(q.x - px, q.z - pz))[0], dc = hyp(c.x - px, c.z - pz); if (o && dc > 9 && hyp(o.x - px, o.z - pz) < dc * .55) this.ctrl[e] = o.i; } }
    en._c = en.cambio;
  }
  mover(p, tx, tz, sp, dt) { // tx,tz dirección deseada; sp 0 trote, 1 sprint
    if (p.at > 0) { p.at -= dt; if (p.at <= 0 && p.an !== ANIM.festeja) p.an = 0; } if (p.cd > 0) p.cd -= dt;
    if (p.sale) { if (this.due !== p.i || this.fase !== 'juego') p.sale = 0; else if (this.t >= p.sale) { const v = 8.6 + p.vel * 1.4; p.sale = 0; p.cara = p.sa; p.vx = Math.cos(p.sa) * v; p.vz = Math.sin(p.sa) * v; p.toque = this.t + .4; } }
    if (!p.gk && this.due < 0 && this.fase === 'juego' && this.b.y > 1.45 && p.an !== ANIM.cabeza && p.cd <= 0 && !(p.quieto > 0)) { const b = this.b, t = .2, y = b.y + b.vy * t - 4.9 * t * t; if (y > 1.5 && y < 2.75 && hyp(b.x + b.vx * t - p.x - p.vx * t, b.z + b.vz * t - p.z - p.vz * t) < .85) { p.an = ANIM.cabeza; p.at = .5; } }
    if (p.quieto > 0) { p.quieto -= dt; if (p.an === ANIM.barre || p.an === ANIM.izq || p.an === ANIM.der) { p.vx *= 1 - 2.2 * dt; p.vz *= 1 - 2.2 * dt; } else { p.vx *= 1 - 8 * dt; p.vz *= 1 - 8 * dt; } }
    else { const l = hyp(tx, tz), con = this.due === p.i, ia = this.o.humanos[p.e] ? 1 : [.9, .97, 1.03][this.o.dificultad], vm = (sp ? 6.9 + p.vel * 1.7 : 4.9 + p.vel * .6) * (con ? .9 : 1) * (.86 + .14 * p.res) * ia, rap = hyp(p.vx, p.vz), gira = rap > 2 && l > .06 ? Math.abs(dang(Math.atan2(tz, tx), Math.atan2(p.vz, p.vx))) : 0, k = Math.min(1, dt * (con ? 6.2 : 7.4) * (1 - Math.min(.45, Math.max(0, rap - 4) * .1) * (gira > .5 ? 1 : .55)) * (p.gk ? 1.3 : 1)); if (l > .06) { const m = Math.min(1, l); p.vx += (tx / l * vm * m - p.vx) * k; p.vz += (tz / l * vm * m - p.vz) * k; } else { p.vx -= p.vx * k; p.vz -= p.vz * k; } p.res = cl(p.res + (sp && l > .3 ? -.055 : .035) * dt, 0, 1); }
    p.x = cl(p.x + p.vx * dt, -L - 3.5, L + 3.5); p.z = cl(p.z + p.vz * dt, -A - 3.5, A + 3.5); p.sp = hyp(p.vx, p.vz); if (p.sp > .5 && !(p.an >= 4 && p.an <= 5)) p.cara += dang(Math.atan2(p.vz, p.vx), p.cara) * Math.min(1, dt * (p.sp > 6 ? 8 : 11));
  }
  /* ---------- decisiones ---------- */
  pensar(p, dt) {
    const b = this.b, hum = this.o.humanos[p.e] && this.ctrl[p.e] === p.i, con = this.due === p.i, pf = this.fase !== 'juego';
    if (pf && con) { this.sacador(p, dt, hum); return; }
    if (this.pend && this.pend.i === p.i) { const v = hyp(p.vx, p.vz) || 1, n = this.ent[p.e]; if (hum) n.pase = n.hueco = n.centro = n.alto = n.tiro = n.potente = n.regate = 0; return this.mover(p, p.vx / v * .7, p.vz / v * .7, 0, dt); }
    if (p.gk && !con) return this.portero(p, dt);
    if (hum && !pf) return this.humano(p, dt, con);
    p.piensa -= dt; if (p.piensa <= 0) { p.piensa = con ? .16 : .22 + R() * .12; con ? this.conBalon(p) : this.sinBalon(p); if (this.due !== p.i && con) return; }
    const dx = p.tx - p.x, dz = p.tz - p.z, l = hyp(dx, dz); this.mover(p, l > .4 ? dx / l * Math.min(1, l / 2) : 0, l > .4 ? dz / l * Math.min(1, l / 2) : 0, p.corre && l > 2 ? 1 : 0, dt); if (l < .5 && !con) p.cara += dang(Math.atan2(b.z - p.z, b.x - p.x), p.cara) * dt * 5;
  }
  humano(p, dt, con) {
    const n = this.ent[p.e], b = this.b; let x = n.x, z = n.z;
    if (!con && this.receptor === p.i && hyp(x, z) < .3) { const d = this.cita(p); x = d[0]; z = d[1]; }
    if (!con && n.presion && this.due < 0) { const d = this.cita(p); x = d[0]; z = d[1]; }
    if (!con && n.presion && this.due >= 0 && this.j[this.due].e !== p.e) { const q = this.j[this.due], X = q.x + q.vx * .25 - this.dir[p.e] * .4 - p.x, Z = q.z + q.vz * .25 - p.z, l = hyp(X, Z) || 1; x = x * .25 + X / l; z = z * .25 + Z / l; const m = hyp(x, z) || 1; x /= m; z /= m; if (l < 1.45) this.robar(p, .8); }
    this.mover(p, x, z, n.sprint || !con && n.presion && this.due >= 0 && hyp(this.b.x - p.x, this.b.z - p.z) > 2.5, dt); if (p.quieto > 0) return;
    if (con) { if (n.tiro) { n.tiro = 0; this.tirar(p, hyp(n.x, n.z) > .2 ? cl(n.z * 1.15, -1, 1) : (R() < .5 ? -.7 : .7), n.carga); } else if (n.potente) { n.potente = 0; this.tirar(p, hyp(n.x, n.z) > .2 ? cl(n.z * 1.15, -1, 1) : (R() < .5 ? -.8 : .8), Math.max(.42, Math.min(.8, n.carga)), 1); } else if (n.regate) this.regatear(p, n); else if (n.pase) this.pasar(p, n.x, n.z, 'raso', n.fza); else if (n.alto) this.pasar(p, n.x, n.z, 'alto', n.fza); else if (n.hueco) this.pasar(p, n.x, n.z, 'hueco'); else if (n.centro) this.pasar(p, n.x, n.z, 'centro'); n.pase = n.hueco = n.centro = n.alto = n.regate = n.potente = 0; n.fza = undefined; }
    else { if (n.tiro && this.due < 0 && hyp(b.x - p.x, b.z - p.z) < 1.6 && b.y < 2.5) { n.tiro = 0; p.an = b.y > 1.2 ? ANIM.cabeza : ANIM.tira; this.tirar(p, n.z || (R() - .5), Math.max(.35, n.carga)); } if (n.barrida) this.barrer(p); else if (n.entrada) this.robar(p, .8); n.barrida = n.entrada = 0; }
  }
  /* regate: primero el engaño (bicicleta, quiebre o ruleta según hacia dónde sale) y luego el arranque; el defensa que estaba encima se queda clavado */
  regatear(p, n) { if ((p.reg || 0) > this.t) return; p.reg = this.t + 1.1; const a = hyp(n.x, n.z) > .2 ? Math.atan2(n.z, n.x) : p.cara, g = Math.abs(dang(a, p.cara)); p.cara = a; p.an = g > 1.9 ? ANIM.ruleta : g > .5 ? ANIM.quiebre : ANIM.bici; const du = p.an === ANIM.bici ? .46 : p.an === ANIM.ruleta ? .44 : .3, v = Math.max(3.6, hyp(p.vx, p.vz) * .8); p.at = du + .08; p.sale = this.t + du; p.sa = a; p.vx = Math.cos(a) * v; p.vz = Math.sin(a) * v; p.res = Math.max(0, p.res - .07); for (const q of this.jug(1 - p.e)) if (hyp(q.x - p.x, q.z - p.z) < 2.3 && R() < .38 + (p.vel - q.def) * .9 + (g > .5 ? .16 : 0)) { q.quieto = Math.max(q.quieto, .38); q.cd = Math.max(q.cd, .55); } this.ev('regate', { p: p.i }); }
  cita(p) { const b = this.b, v = hyp(b.vx, b.vz), t = v > 2 ? cl(hyp(b.x - p.x, b.z - p.z) / (v + 6), 0, 1.1) : 0, dx = b.x + b.vx * t * .8 - p.x, dz = b.z + b.vz * t * .8 - p.z, l = hyp(dx, dz) || 1; return [dx / l, dz / l]; }
  barrer(p) { if (p.cd > 0) return; const l = hyp(p.vx, p.vz), a = l > 1 ? Math.atan2(p.vz, p.vx) : p.cara; p.vx = Math.cos(a) * 9; p.vz = Math.sin(a) * 9; p.an = ANIM.barre; p.at = .95; p.quieto = .95; p.cd = 1.5; p.barr = .5; this.ev('barrida', {}); }
  robar(p, k) { if (p.cd > 0 || this.due < 0) return; const q = this.j[this.due]; if (q.e === p.e || q.gk && Math.abs(q.x) > L - AREA_X) return; const l = hyp(q.x - p.x, q.z - p.z); p.cd = .75; p.an = ANIM.patea; p.at = .22; if (l > 1.75) return; const det = Math.abs(dang(Math.atan2(q.z - p.z, q.x - p.x), q.cara)) < .8, r = R(); if (r < k * (.42 + (p.def - q.vel) * .8) * (det ? .55 : 1)) this.perder(q, p); else if (r > (det ? .86 : .96)) this.falta(p, q, false); }
  perder(q, p) { this.due = p.i; q.cd = .7; q.quieto = .25; this.ult = p.i; this.fuera = null; this.receptor = -1; this.ev('robo', { p: p.i }); }
  sacador(p, dt, hum) {
    p.vx = p.vz = 0; if (p.at > 0 && this.fase !== 'banda') p.at -= dt; const n = this.ent[p.e], d = this.dir[p.e], b = this.b; for (const q of [p]) q.sp = 0; if (this.ft < this.espera) { if (hum && this.ft > .25) return; n.pase = n.hueco = n.centro = n.tiro = n.alto = n.potente = n.regate = 0; return; }
    if (n.potente) { n.tiro = 1; n.potente = 0; } if (n.alto) { n.centro = 1; n.alto = 0; }
    if (hum) { if (hyp(n.x, n.z) > .3 && this.fase !== 'penal') p.cara = Math.atan2(n.z, n.x); const f = this.fase; if (n.tiro && f !== 'banda' && f !== 'saque' && f !== 'meta') { n.tiro = 0; return this.tirar(p, hyp(n.x, n.z) > .2 ? cl(n.z * 1.15, -1, 1) : 0, n.carga); } if (n.pase || n.hueco || n.centro || n.tiro || this.ft > 9) { const c = n.centro || n.tiro || (f === 'corner' && !n.pase); n.pase = n.hueco = n.centro = n.tiro = 0; if (f === 'penal') return this.tirar(p, n.z, .5); this.pasar(p, n.x, n.z, c ? 'centro' : 'raso'); } return; }
    if (this.ft < this.espera + .5 + (p.i % 5) * .12) return; const dg = hyp(d * L - b.x, b.z);
    if (this.fase === 'penal') return this.tirar(p, R() < .5 ? -.55 - R() * .4 : .55 + R() * .4, .3 + R() * .45); if (this.fase === 'corner') return this.pasar(p, -sg(b.x) * .35, -sg(b.z), R() < .85 ? 'centro' : 'raso'); if (this.fase === 'falta' && dg < 27 && R() < .75) return this.tirar(p, R() < .5 ? -.8 : .8, .62 + R() * .16); this.pasar(p, d, (R() - .5) * 1.4, this.fase === 'meta' && R() < .55 ? 'centro' : 'raso');
  }
  conBalon(p) {
    const b = this.b, d = this.dir[p.e], gx = d * L, dg = hyp(gx - p.x, p.z), dif = this.o.humanos[p.e] ? 1 : this.o.dificultad, pr = this.presion(p), ang = Math.abs(Math.atan2(Math.abs(p.z) - POSTE, Math.abs(gx - p.x) + .1));
    if (p.gk) { if (this.t - (p.tomo || 0) > 1.1) this.pasar(p, d, (R() - .5) * 1.6, R() < .5 ? 'centro' : 'raso'); p.tx = p.x; p.tz = p.z; return; }
    let bl = 5; for (const q of this.jug(1 - p.e)) if (!q.gk) { const t = cl(((q.x - p.x) * (gx - p.x) + (q.z - p.z) * -p.z) / (dg * dg), 0, 1); bl = Math.min(bl, hyp(p.x + (gx - p.x) * t - q.x, p.z - p.z * t - q.z)); }
    if (p.n < 6 && p.x * d < -L + 24 && pr > .55 && R() < .4) { const a = Math.atan2((sg(p.z) || 1) * 1.1, d); this.pasador = -1; this.receptor = -1; b.vx = Math.cos(a) * 19; b.vz = Math.sin(a) * 19; b.vy = 7; this.fuera = null; this.suelta(p); this.ev('despeje', { p: p.i }); return; }
    const pt = dg < 12 ? .75 : dg < 19 ? .34 : dg < 27 ? .07 : 0; if (pt && ang < 1.25 && R() < pt * (bl > .8 ? 1 : .35) * [.6, .9, 1.1][dif]) { const k = this.j[(1 - p.e) * 11]; return this.tirar(p, (k.z > p.z * .2 ? -1 : 1) * (.45 + R() * .5), cl(.28 + dg / 42 + R() * .2, .3, .8)); }
    if (p.x * d > L - 20 && Math.abs(p.z) > 15 && R() < .3) return this.pasar(p, d * .3, -sg(p.z), 'centro');
    const q = this.opcion(p, 0, 0), av = q ? (q.x - p.x) * d : -99, lb = q ? this.libre(p, q) : 0; if (q && lb > 1.1 && R() < (pr > .45 ? .5 : .1 + (av > 5 ? .1 : 0)) + (dif - 1) * .05) return this.pasar(p, q.x - p.x, q.z - p.z, av > 7 && lb > 2 && R() < .35 ? 'hueco' : 'raso');
    let bx = 0, bz = 0, bs = -1e9; for (let i = -3; i <= 3; i++) { const a = Math.atan2(-p.z * (dg < 30 ? .9 : .25), gx - p.x) + i * .42, X = p.x + Math.cos(a) * 5, Z = p.z + Math.sin(a) * 5; if (Math.abs(Z) > A - 1.5) continue; let m = 9; for (const r of this.jug(1 - p.e)) m = Math.min(m, hyp(r.x - X, r.z - Z)); const s = Math.min(m, 6) * 1.3 - Math.abs(i) * .75; if (s > bs) { bs = s; bx = X; bz = Z; } } p.tx = bx || p.x + d * 3; p.tz = bz; p.corre = pr < .7 && p.res > .25;
  }
  sinBalon(p) {
    const b = this.b, d = this.dir[p.e], c = this.casa(p), due = this.due >= 0 ? this.j[this.due] : null, mio = due ? due.e === p.e : this.ult >= 0 && this.j[this.ult].e === p.e, dif = this.o.humanos[p.e] ? 1 : this.o.dificultad; p.corre = false;
    if (this.fase !== 'juego') { if (this.fase === 'saque' || this.fase === 'penal' || this.fase === 'corner') { p.tx = p.x; p.tz = p.z; return; } }
    if (this.receptor === p.i && !due) { const r = this.cita(p); p.tx = p.x + r[0] * 5; p.tz = p.z + r[1] * 5; p.corre = true; return; }
    if (!due) { const o = this.jug(p.e).filter(q => !q.gk).sort((q, r) => hyp(q.x - b.x - b.vx * .5, q.z - b.z - b.vz * .5) - hyp(r.x - b.x - b.vx * .5, r.z - b.z - b.vz * .5)); if (o[0] === p && this.receptor < 0 || o[0] === p && !mio) { const r = this.cita(p); p.tx = p.x + r[0] * 5; p.tz = p.z + r[1] * 5; p.corre = true; return; } }
    if (mio) { let X = c[0] + b.x * .55 + d * 15, Z = c[1] * .92 + b.z * .16; const lin = this.linea(1 - p.e) - .6; if (p.n > 6 && R() < .3) X += d * 7; Z += Math.sin(this.t * .5 + p.i * 2) * 3; if (due && hyp(due.x - X, due.z - Z) < 6) Z += (Z > due.z ? 1 : -1) * 6; if (X * d > lin && X * d > b.x * d) X = Math.max(lin, 0) * d; p.tx = cl(X, -L + 4, L - 3); p.tz = cl(Z, -A + 2, A - 2); p.corre = p.n > 7 && hyp(p.tx - p.x, p.tz - p.z) > 6; return; }
    /* defender */
    if (due) { const o = this.jug(p.e).filter(q => !q.gk && !(this.o.humanos[p.e] && this.ctrl[p.e] === q.i)).sort((q, r) => hyp(q.x - b.x + d * 1.5, q.z - b.z) - hyp(r.x - b.x + d * 1.5, r.z - b.z)), k = o.indexOf(p), hum = this.o.humanos[p.e]; if (k === 0 && (!hum || hyp(p.x - b.x, p.z - b.z) < 7) || k === 1 && dif > 1) { const l = hyp(due.x - p.x, due.z - p.z); p.tx = due.x + due.vx * .3 - d * .5; p.tz = due.z + due.vz * .3; p.corre = l > 3; if (l < 1.5 && R() < [.18, .3, .42][dif]) this.robar(p, [.55, .75, .95][dif]); else if (l < 2.8 && l > 1.6 && dif > 0 && R() < .012 * dif && p.x * d > -L + 18) this.barrer(p); return; } }
    let X = c[0] + b.x * .5 - d * 3, Z = c[1] * .72 + b.z * .3, m = null, md = 9; if (p.n < 8) for (const q of this.jug(1 - p.e)) { if (q.gk) continue; const l = hyp(q.x - X, q.z - Z); if (l < md) { md = l; m = q; } } if (m) { X = X * .35 + (m.x - d * 1.8) * .65; Z = Z * .35 + (m.z * .93) * .65; } p.tx = cl(X, -L + 5, L - 5); p.tz = cl(Z, -A + 2, A - 2); p.corre = hyp(p.tx - p.x, p.tz - p.z) > 8;
  }
  linea(e) { const d = -this.dir[e], xs = this.jug(e).map(q => q.x * d).sort((a, b) => b - a); return Math.max(xs[1] || 0, 0); }
  portero(p, dt) {
    const b = this.b, d = this.dir[p.e], gx = -d * L, dif = this.o.humanos[p.e] ? 1.3 : this.o.dificultad, vg = -d * b.vx;
    if (this.fase === 'penal' && this.fe !== p.e) { this.mover(p, 0, 0, 0, dt); p.x = gx + d * .3; p.cara = d > 0 ? 0 : Math.PI; const n = this.ent[p.e]; if (this.o.humanos[p.e] && Math.abs(n.z) > .4) p.z = cl(p.z + n.z * dt * 1.6, -.8, .8); return; }
    if (p.quieto > 0) return this.mover(p, 0, 0, 0, dt);
    if (this.due < 0 && vg > 5) { const T = (Math.abs(gx - b.x)) / vg, zc = b.z + b.vz * T + b.ef * T * T * .5, yc = b.y + b.vy * T - 4.9 * T * T; if (T < 1.5 && Math.abs(zc) < POSTE + 1.1 && yc < 3.2) {
      if (!p.lee) p.lee = .05 + (1 - p.def) * .3 + [.12, .05, 0][Math.min(2, dif | 0)] + R() * .07; p.lee -= dt; if (p.lee <= 0.005) { const dz = zc - p.z; if (T < .62 && Math.abs(dz) > .75) { const v = Math.min(7 + p.def * 2, Math.abs(dz) / Math.max(.16, T)); p.vz = sg(dz) * v; p.vx = 0; p.an = dz * d > 0 ? ANIM.der : ANIM.izq; p.at = 1; p.quieto = 1; p.lee = 0; return; } this.mover(p, 0, cl(dz, -1, 1), 1, dt); return; } this.mover(p, 0, 0, 0, dt); return; } }
    p.lee = 0; const db = hyp(b.x - gx, b.z), libre = this.due < 0 && Math.abs(b.x - gx) < 15 && Math.abs(b.z) < 17 && b.y < 2.6; if (libre) { const m = this.j.filter(q => !q.fuera && q.i !== p.i).reduce((s, q) => Math.min(s, hyp(q.x - b.x, q.z - b.z) - (q.e === p.e ? 1 : 0)), 99); if (hyp(p.x - b.x, p.z - b.z) < m + 1.4) { const r = this.cita(p); this.mover(p, r[0], r[1], 1, dt); return; } }
    const uno = this.due >= 0 && this.j[this.due].e !== p.e && db < 17, s = cl(db * .13, .8, uno ? 5.5 : 6), X = gx + (b.x - gx) / (db || 1) * s, Z = b.z / (db || 1) * s, dx = X - p.x, dz = Z - p.z, l = hyp(dx, dz); this.mover(p, l > .15 ? dx / l * Math.min(1, l) : 0, l > .15 ? dz / l * Math.min(1, l) : 0, l > 3 ? 1 : 0, dt); if (l < 1.5) p.cara += dang(Math.atan2(b.z - p.z, b.x - p.x), p.cara) * dt * 8;
  }
  /* ---------- balón ---------- */
  fisica(dt, lib) {
    const b = this.b; this.gr += hyp(b.vx, b.vz) * dt;
    if (this.due >= 0 && !lib) { const p = this.j[this.due], k = p.toque > this.t ? 1.55 : .5 + Math.pow(Math.max(0, Math.sin(this.t * (4.6 + p.sp * .55))), .7) * Math.min(.85, Math.max(0, p.sp - 1) * .13), X = p.x + Math.cos(p.cara) * k, Z = p.z + Math.sin(p.cara) * k, m = p.gk && this.t - (p.tomo || -9) < 9; const q = Math.min(1, dt * 16); b.vx = p.vx; b.vz = p.vz; b.vy = 0; b.x += (X - b.x) * q; b.z += (Z - b.z) * q; b.y += ((m ? 1.15 : .11) - b.y) * q; return; }
    const v = hyp(b.vx, b.vz); if (b.y <= .115 && Math.abs(b.vy) < .6) { b.y = .11; b.vy = 0; const f = Math.max(0, 1 - (2.6 + v * .16) * dt / Math.max(v, .2)); b.vx *= f; b.vz *= f; } else { const f = 1 - .012 * v * dt; b.vx *= f; b.vz *= f; b.vz += b.ef * dt; b.vy -= 9.8 * dt; }
    const ax = b.x; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y < .11) { b.y = .11; if (b.vy < -1) { b.vy *= -.56; b.vx *= .84; b.vz *= .84; b.ef *= .4; } else b.vy = 0; }
    /* palos y red */
    for (const s of [-1, 1]) { const gx = s * L; if (sg(ax - gx) !== sg(b.x - gx) || Math.abs(b.x - gx) < .1) { for (const pz of [-POSTE, POSTE]) if (Math.abs(b.z - pz) < .19 && b.y < ALTO + .1) { b.x = gx - s * .2; b.vx *= -.55; b.vz += sg(b.z - pz) * 3; this.ev('palo', {}); return; } if (Math.abs(b.y - ALTO) < .17 && Math.abs(b.z) < POSTE) { b.x = gx - s * .2; b.vx *= -.5; b.vy = b.y > ALTO ? 3 : -2; this.ev('palo', {}); return; } } if (b.x * s > L && Math.abs(b.z) < POSTE + .1 && b.y < ALTO + .1) { if (b.x * s > L + 1.8) { b.x = s * (L + 1.8); b.vx *= -.06; b.vz *= .3; } if (b.y < .3) { b.vx *= .9; b.vz *= .9; } if (Math.abs(b.z) > POSTE - .12) { b.z = sg(b.z) * (POSTE - .12); b.vz *= -.2; } } }
  }
  contacto(dt) {
    const b = this.b, v = hyp(b.vx, b.vz); for (const p of this.j) if (p.barr > 0) { p.barr -= dt; if (this.due >= 0) { const q = this.j[this.due]; if (q.e !== p.e && hyp(q.x - p.x, q.z - p.z) < 1.35) { p.barr = 0; const pb = hyp(b.x - p.x, b.z - p.z) < 1.15, det = Math.abs(dang(Math.atan2(q.z - p.z, q.x - p.x), q.cara)) < .9; if (pb && R() < (det ? .3 : .68) + (p.def - .75)) { this.due = -1; this.ult = p.i; b.vx = p.vx * .9 + (R() - .5) * 5; b.vz = p.vz * .9 + (R() - .5) * 5; q.quieto = .5; q.cd = .8; this.fuera = null; this.ev('robo', { p: p.i }); } else { this.falta(p, q, true); return; } } } }
    if (this.due >= 0) return; let m = null, md = 9;
    for (const p of this.j) { if (p.fuera || p.cd > 0 || p.an === ANIM.cae && p.at > 0) continue; const area = p.gk && Math.abs(p.x + this.dir[p.e] * L) < AREA_X && Math.abs(p.z) < AREA_Z, vuela = p.an === ANIM.izq || p.an === ANIM.der, l = hyp(b.x - p.x, b.z - p.z), al = area ? (vuela ? 2.35 : 2.7) : 1.05, r = area ? (vuela ? 1.35 : 1.05) : .82; if (l < r && (b.y < al || !p.gk && b.y < 2.45) && l < md) { md = l; m = p; } }
    if (!m) return; const p = m, dis = this.disparo && this.t - this.disparo.t < 3 && this.disparo.e !== p.e;
    if (this.fuera && this.j[this.pasador] && this.j[this.pasador].e === p.e && this.fuera.includes(p.i)) { this.ev('fuera', { p: p.i }); this.tras = { f: 'falta', e: 1 - p.e, x: p.x, z: p.z }; this.fase = 'pausa'; this.ft = 0; this.espera = 1.2; this.fuera = null; return; }
    if (p.gk && Math.abs(p.x + this.dir[p.e] * L) < AREA_X) { if (dis) { this.stats[1 - p.e].puerta++; this.disparo = null; } const est = p.quieto > 0 && p.an >= 4; if (v > (est ? 17 : 24) || est && R() < .45) { const s = sg(b.z - p.z) || 1; const cor = R() < .5; b.vx = this.dir[p.e] * (cor ? -(5 + R() * 5) : 3 + R() * 5); b.vz = s * (cor ? 7 + R() * 4 : 4 + R() * 6); if (cor && Math.abs(b.z) < POSTE + .4) b.z = s * (POSTE + .5); b.vy = 2 + R() * 3; p.cd = .6; this.ult = p.i; this.ev('parada', { p: p.i }); return; } this.due = p.i; this.ult = p.i; p.tomo = this.t; p.an = est ? p.an : ANIM.atrapa; p.at = .8; this.fuera = null; this.receptor = -1; this.ev(dis ? 'parada' : 'atrapa', { p: p.i }); return; }
    if (b.y > 1.25) { const d = this.dir[p.e], dg = hyp(d * L - p.x, p.z); if (dg < 13 && !(this.o.humanos[p.e] && this.ctrl[p.e] === p.i && this.ent[p.e].pase)) { this.tirar(p, (R() - .5) * 1.7, .12 + R() * .3); b.vx *= .72; b.vz *= .72; p.an = ANIM.cabeza; return; } b.vx = d * (6 + R() * 5); b.vz = (R() - .5) * 9; b.vy = 2; this.ult = p.i; this.fuera = null; this.receptor = -1; p.cd = .5; p.an = ANIM.cabeza; p.at = .4; return; }
    if (v > 15 + p.pase * 9 && this.receptor !== p.i) { b.vx = b.vx * -.18 + (R() - .5) * 6; b.vz = b.vz * .3 + (R() - .5) * 6; b.vy = R() * 3; p.cd = .3; this.ult = p.i; this.disparo = null; return; }
    if (this.pasador >= 0 && this.j[this.pasador].e === p.e && this.pasador !== p.i) this.stats[p.e].buenos++; this.due = p.i; this.ult = p.i; this.receptor = -1; this.pasador = -1; this.fuera = null; this.disparo = null; p.piensa = .22;
  }
  limites() {
    const b = this.b; if (this.fase !== 'juego') return; if (Math.abs(b.x) > L + .11) { const s = sg(b.x), at = this.dir[0] === s ? 0 : 1; if (Math.abs(b.z) < POSTE && b.y < ALTO) { const a = this.ult >= 0 ? this.j[this.ult] : null, pp = a && a.e !== at; this.goles[at]++; if (this.disparo) this.stats[at].puerta++; this.fase = 'gol'; this.fe = at; this.ft = 0; this.due = -1; this.autor = pp ? (this.disparo ? this.disparo.i : a.i) : a ? a.i : at * 11 + 9; this.disparo = null; this.ev('gol', { e: at, p: this.autor, pp: pp && this.j[this.autor].e !== at, m: this.minuto() }); return; }
      const u = this.ult >= 0 ? this.j[this.ult].e : at; this.disparo = null; if (u === at) { this.ev('meta', {}); this.balonParado('meta', 1 - at, s * (L - 5.5), sg(b.z) * 5); } else { this.stats[at].corners++; this.ev('corner', { e: at }); this.balonParado('corner', at, s * (L - .3), sg(b.z) * (A - .3)); } return; }
    if (Math.abs(b.z) > A + .11) { const e = this.ult >= 0 ? 1 - this.j[this.ult].e : 0; this.disparo = null; this.ev('banda', {}); this.balonParado('banda', e, cl(b.x, -L + 1, L - 1), sg(b.z) * A); }
  }
  celebrar(dt) { const a = this.j[this.autor]; for (const p of this.j) { if (p.fuera) continue; if (p.e === this.fe) { const X = p === a ? this.dir[p.e] * (L - 4) : a.x + Math.cos(p.i) * 1.8, Z = p === a ? 26 * (sg(a.z) || 1) : a.z + Math.sin(p.i) * 1.8, l = hyp(X - p.x, Z - p.z); if (!p.gk && l > 1.2 && this.ft > .3) this.mover(p, (X - p.x) / l, (Z - p.z) / l, 1, dt); else { this.mover(p, 0, 0, 0, dt); if (!p.gk) { p.an = ANIM.festeja; p.at = .3; } } } else { this.mover(p, 0, 0, 0, dt); p.an = ANIM.lamenta; p.at = .3; } } }
  /* ---------- tanda de penales ---------- */
  iniTanda() { this.mitad = 3; this.pen = [[], []]; this.pt = 0; this.dir = [1, 1]; this.ev('tanda', {}); this.colocaPenal(); }
  colocaPenal() { const e = this.pt % 2; this.dir = e ? [-1, 1] : [1, -1]; this.parar('tanda', e, L - 11, 0, 1.6); this.res = 0; const ti = this.jug(e).filter(p => !p.gk).sort((a, b) => b.tiro - a.tiro), s = ti[(this.pt >> 1) % ti.length]; for (const p of this.j) { if (p.fuera) continue; p.vx = p.vz = 0; p.quieto = 0; p.an = 0; p.x = (p.i % 11) * .9 - 5; p.z = p.e ? 9 : -9; } const g = this.jug(1 - e)[0]; g.x = L - .3; g.z = 0; g.cara = Math.PI; g.lee = 0; s.x = L - 13; s.z = .4; s.cara = 0; this.tomar(s); this.b.x = L - 11; this.b.z = 0; this.kp = s.i; }
  tanda(dt) {
    const e = this.pt % 2, s = this.j[this.kp], g = this.jug(1 - e)[0], b = this.b, n = this.ent[e], m = this.ent[1 - e];
    if (!this.res) { this.fase = 'tanda'; b.x = L - 11; b.z = 0; b.y = .11; if (this.ft > this.espera) { let k = null; if (this.o.humanos[e]) { if (n.potente) n.tiro = 1; n.potente = 0; if (n.tiro || n.pase || this.ft > 12) k = [cl(n.z * 1.15, -1, 1), n.tiro ? n.carga : .4]; } else if (this.ft > this.espera + 1) k = [(R() < .5 ? -1 : 1) * (.4 + R() * .55), .25 + R() * .5]; n.tiro = n.pase = 0; if (k) { this.res = 1; this.ft = 0; s.x = L - 11.6; s.z = .2; this.tirar(s, k[0], k[1]); const dz = this.o.humanos[1 - e] ? (Math.abs(m.z) > .3 ? sg(m.z) : 0) : [-1, 0, 1][R() * 3 | 0]; if (dz) { g.vz = dz * (3.7 + R() * .8); g.an = dz * this.dir[g.e] > 0 ? ANIM.der : ANIM.izq; g.at = 1.2; g.quieto = 1.2; } } } else n.tiro = n.pase = 0; this.fase = 'tanda'; return; }
    this.fase = 'tanda'; this.due = -1; this.fisica(dt, true); for (const p of [s, g]) this.mover(p, 0, 0, 0, dt);
    if (this.res === 1) { let r = null; if (b.x > L - .9 && b.x < L + .2 && Math.abs(b.z - g.z) < 1.15 && b.y < 2.2) { b.vx *= -.3; b.vz += sg(b.z - g.z) * 5; r = false; } else if (b.x > L + .12) r = Math.abs(b.z) < POSTE && b.y < ALTO; else if (this.ft > 2.5) r = false; if (r !== null) { this.res = 2; this.ft = 0; this.pen[e].push(r); s.an = r ? ANIM.festeja : ANIM.lamenta; s.at = 2; this.ev(r ? 'penalgol' : 'penalfallo', { e, p: s.i }); } }
    else if (this.ft > 2) { this.pt++; const [a, c] = this.pen.map(x => x.filter(Boolean).length), na = this.pen[0].length, nc = this.pen[1].length, ra = Math.max(0, 5 - na), rc = Math.max(0, 5 - nc); if (na <= 5 && nc <= 5 && (a > c + rc || c > a + ra) || na >= 5 && na === nc && a !== c) { this.gana = a > c ? 0 : 1; this.acabar(); } else this.colocaPenal(); }
  }
  ganador() { return this.goles[0] > this.goles[1] ? 0 : this.goles[1] > this.goles[0] ? 1 : this.gana === undefined ? -1 : this.gana; }
}
