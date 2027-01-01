/* Mundial Ondas · acciones hechas a mano sobre la captura: estirada del arquero, cuerpo a cuerpo, festejos y lamentos.
   Las posturas van en ángulos (x hacia el lado, y giro, z hacia delante) y las manos se piden por sitio: «esta mano, en la cadera», «las dos, en el balón».
   Así el codo siempre se dobla como un codo y los brazos no atraviesan la ropa. */
import { ANIM } from './simulacion.js';
const { sin, cos, max, min, abs, hypot, PI } = Math, cl = (v, a, b) => v < a ? a : v > b ? b : v, lp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
import { HU, K } from './golpeo.js';
/* jugadores en pantalla: para apoyar la mano en el rival o abrazar al compañero */
export const MUNDO = { j: [] };
/* ---------- estirada ----------
   Escrita hacia la derecha: «c» es el lado del salto (pierna que empuja y brazo de abajo) y «l» el otro. Cada momento tiene versión rasa y alta */
const EST = [
  /* en guardia */ [K({ cad: [.03, 0, -.24], esp: -.14, mc: [-.2, 0, .74], tc: -1, pc: .3, ml: [.2, 0, .74], tl: -1, pl: .3, bc: [-.45, 0, .55], ac: .85, bl: [.45, 0, .55], al: .85, cab: .3 })],
  /* carga */ [K({ cad: [.46, 0, -.42], esp: [.1, 0, -.2], cab: [-.22, 0, .45], mc: [-.5, 0, .8], tc: -1.3, pc: .5, ml: [.22, 0, .35], tl: -.6, pl: .2, bc: [-.55, 0, .5], ac: .7, bl: [.3, 0, .35], al: 1.1 }), K({ cad: [.26, 0, -.34], esp: [.06, 0, -.16], cab: [-.1, 0, .5], mc: [-.32, 0, .95], tc: -1.45, pc: .5, ml: [.2, 0, .6], tl: -1.15, pl: .4, bc: [-.5, 0, -.25], ac: 1, bl: [.5, 0, -.2], al: 1.05 })],
  /* empuja */ [K({ cad: [1.08, 0, -.12], esp: [.12, 0, 0], cab: [-.35, 0, .3], mc: [-.12, 0, .18], tc: -.4, pc: -.3, ml: [.38, 0, .85], tl: -1.35, pl: -.1, bc: [-.55, 0, 1.7], ac: .3, bl: [-.05, 0, 1.75], al: .65 }), K({ cad: [.56, 0, -.05], esp: [.1, 0, .04], cab: [-.15, 0, .5], mc: [-.06, 0, -.02], tc: -.12, pc: -.6, ml: [.24, 0, 1.3], tl: -1.75, pl: -.2, bc: [-.38, 0, 1.9], ac: .5, bl: [.12, 0, 2.1], al: .75 })],
  /* estirado */ [K({ cad: [1.5, -.05, .05], esp: [.05, 0, .1], pec: [.05, 0, .12], cab: [-.38, 0, .28], mc: [0, 0, -.1], tc: -.22, pc: -.65, ml: [.3, 0, .5], tl: -1.2, pl: -.4, bc: [.06, 0, 2.8], ac: .14, bl: [-.04, 0, 2.7], al: .28 }), K({ cad: [.98, 0, .06], esp: [.16, 0, .12], pec: [.1, 0, .14], cab: [-.25, 0, .42], mc: [-.04, 0, -.2], tc: -.3, pc: -.7, ml: [.22, 0, .6], tl: -1.45, pl: -.4, bc: [.08, 0, 2.9], ac: .12, bl: [-.04, 0, 2.85], al: .18 })],
  /* cae */ [K({ cad: [1.56, -.1, -.05], cab: [-.35, 0, .25], mc: [0, 0, .12], tc: -.55, pc: -.5, ml: [.3, 0, .3], tl: -1, pl: -.4, bc: [-.15, 0, 2.6], ac: .35, bl: [-.05, 0, 2.2], al: .55 }), K({ cad: [1.38, -.08, -.02], esp: [.05, 0, .02], cab: [-.35, 0, .3], mc: [0, 0, .05], tc: -.5, pc: -.5, ml: [.32, 0, .3], tl: -1.1, pl: -.4, bc: [-.15, 0, 2.6], ac: .35, bl: [0, 0, 2.25], al: .55 })],
  /* toca el suelo */ [K({ cad: [1.6, -.25, -.1], esp: [-.12, 0, -.1], cab: [-.3, 0, .2], mc: [0, 0, .4], tc: -.95, pc: -.5, ml: [.24, 0, .1], tl: -.45, pl: -.5, bc: [-.1, 0, 2.45], ac: .5, bl: [-.25, 0, 1.65], al: .7 })],
  /* resbala y se gira */ [K({ cad: [1.6, -.7, -.04], esp: [-.05, 0, .06], cab: [-.25, 0, .25], mc: [0, 0, .62], tc: -1.2, pc: -.5, ml: [.1, 0, -.02], tl: -.7, pl: -.5, bc: [-.05, 0, 2.5], ac: .3, bl: [-.35, 0, 1.3], al: .55 })]
];
const TE = new Float32Array(7), P4 = [0, 0, 0, 0];
/* escribe la postura del instante ta; s = 1 derecha, -1 izquierda. Devuelve la altura de la cadera */
export function estirada(ta, s, T, Y, F, set) {
  const a = ss(.45, 1.7, Y), tc = min(.12, T * .3); TE.set([0, tc, lp(tc, T, .46), T, T + F * .55, T + F, T + F + .3]); let i = 0; while (i < 5 && ta >= TE[i + 1]) i++; const t0 = TE[i], h = TE[i + 1] - t0, t = cl((ta - t0) / h, 0, 1), t2 = t * t, t3 = t2 * t, m = (f, c) => f[1] ? lp(f[0][c], f[1][c], a) : f[0][c];
  for (let b = 0; b < 14; b++) { const v = [0, 0, 0]; for (let e = 0; e < 3; e++) { const c = b * 3 + e; for (let k = 0; k < 4; k++) P4[k] = m(EST[cl(i - 1 + k, 0, 6)], c); const d1 = P4[2] - P4[1], m1 = i ? (P4[2] - P4[0]) / max(.01, TE[i + 1] - TE[i - 1]) * h : 0, m2 = i < 5 ? (P4[3] - P4[1]) / max(.01, TE[i + 2] - TE[i]) * h : 0; v[e] = P4[1] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * d1 + (t3 - t2) * m2; }
    const n = HU[b], o = s > 0 ? n : /^(cad|esp|pec|cab)$/.test(n) ? n : n[0] + (n[1] === 'd' ? 'i' : 'd'); set(o, s * v[0], s * v[1], v[2]); }
  const y1 = lp(.62, .68, a), y2 = lp(.36, 1.2, a); if (ta < tc) return lp(.84, y1, ss(0, tc, ta)); if (ta < T) { const u = 1 - (ta - tc) / (T - tc); return y2 - (y2 - y1) * u * u; } return max(.1, y2 - 4.9 * (ta - T) ** 2);
}
const J2 = (t, T, v) => { /* salto: se agacha, despega, cae */ const u = (t / T) % 1; return u < .28 ? [-.1 * sin(u / .28 * PI), ss(0, .2, u) * (1 - ss(.22, .3, u))] : u < .78 ? [4 * ((u - .28) / .5) * (1 - (u - .28) / .5) * v, 0] : [-.07 * sin((u - .78) / .22 * PI), .7 * sin((u - .78) / .22 * PI)]; };
/* w: el cuerpo; mano(lado, dónde, x, y, z, codo): lado 0 izquierda, 1 derecha; en el marco del cuerpo x es su izquierda, y arriba, z delante */
export function accion(w, p, ta, t, sp, set, mano) {
  const an = p.an, i = w.i, quieto = 1 - ss(.25, .9, sp), v = p.fv === undefined ? w.fe : p.fv; /* codos hacia fuera */ const dos = (d, x, y, z, a, b, c) => { mano(0, d, x, y, z, a, b, c); mano(1, d, -x, y, z, -a, b, c); };
  const pies = (a = .1, f = .06) => { set('mi', a, 0, f); set('ti', 0, 0, -.14); set('pi', 0, 0, .08); set('md', -a, 0, -.02); set('td', 0, 0, -.08); set('pd', 0, 0, .08); };
  const salta = (T, v) => { const [h, g] = J2(t + i * .31, T, v), ai = h > 0 ? h / v : 0; set('mi', .1, 0, .12 + g * .55 - ai * .1); set('ti', 0, 0, -.2 - g * .95 - ai * .5); set('pi', 0, 0, .08 + g * .4 - ai * .5); set('md', -.1, 0, .05 + g * .55 + ai * .16); set('td', 0, 0, -.2 - g * .95 - ai * .75); set('pd', 0, 0, .12 + g * .4 - ai * .5); set('cad', 0, 0, -.1 * g); return .93 + h; };
  if (an === ANIM.corta) { /* parada corta: el pie de ese lado sale de costado, la otra pierna empuja y las dos manos van juntas al balón; alto, con un saltito; raso, rodilla abajo */
    const T = p.dT || .3, Y = p.dY ?? 1, h = p.dF || 0, s = h >= 0 ? 1 : -1, n = s > 0, m = min(1, abs(h) / .62), a = ss(0, T * .85, ta) * (1 - ss(T + .1, T + .5, ta)), lo = (1 - ss(.35, 1, Y)) * a, hi = ss(1.55, 2.1, Y) * a, b = m * a, g = 1 - .55 * ss(T + .12, T + .5, ta);
    set('cad', s * .2 * b * (1 - hi), 0, -.24 * g - .28 * lo + .16 * hi); set('esp', s * .16 * b, 0, -.14 * g - .26 * lo + .1 * hi); set('pec', s * .06 * b, 0, .06 * hi); set('cab', -s * .2 * b, 0, .3 * g + .28 * lo);
    set(n ? 'md' : 'mi', -s * (.2 + .5 * b), 0, .74 * g + .42 * lo - .5 * hi); set(n ? 'td' : 'ti', 0, 0, -1 * g - .55 * lo + .8 * hi); set(n ? 'pd' : 'pi', 0, 0, .3 * g - .5 * hi); set(n ? 'mi' : 'md', s * (.2 + .36 * b), 0, .74 * g - .42 * b + .05 * lo - .3 * hi); set(n ? 'ti' : 'td', 0, 0, -1 * g + .55 * b - 1.05 * lo + .5 * hi); set(n ? 'pi' : 'pd', 0, 0, .3 * g - .2 * b - .5 * lo - .4 * hi);
    set('bi', .45, 0, .55 + a * .4); set('bd', -.45, 0, .55 + a * .4); set('ai', 0, 0, .85); set('ad', 0, 0, .85); if (a > .04) for (const k of [0, 1]) mano(k, 'cuerpo', -h * a * .95 + (k ? -.11 : .11), lp(1.02, Y, a), .36 + .08 * a, k ? -1 : 1, hi > .4 ? -.1 : -.7, -.25, 0, 14);
    return { y: lp(.95, .84, g) - .07 * b - .27 * lo + .16 * hi, k: 14, vivo: 1, suelo: 1 }; }
  if (an === ANIM.festeja) {
    if (v === 0) { /* avión: brazos abiertos que se ladean con la carrera */ /* los codos no van estirados y cada brazo lleva su propio vaivén: si no, parece una cruz */ const k = sin(t * 2.6 + i) * .24, r = sin(t * 5.3 + i * 1.7) * .09; pies(); set('bi', 1.2 + k + r, 0, .34 - r); set('bd', -1.2 + k + r, 0, .26 + r); set('ai', 0, 0, .52 + r * 1.4); set('ad', 0, 0, .44 - r * 1.4); set('esp', -k * .6, k * .4, .03); set('pec', -k * .2, 0, .13); set('cab', k * .35, k * .5, .2 + r); return { y: .945, k: 7, arr: 1 }; }
    if (v === 1) { const y = salta(.92, .2); set('bi', -.42, 0, 2.66); set('bd', .42, 0, 2.66); set('ai', 0, 0, .3); set('ad', 0, 0, .3); set('pec', 0, 0, .14); set('cab', 0, 0, .3); return { y, k: 8, suelo: 1 }; }
    if (v === 2) { /* de rodillas, resbalando */ const q = sin(t * 9) * .05; set('cad', 0, 0, .14); set('mi', .2, 0, .02); set('ti', 0, 0, -1.72); set('pi', 0, 0, -1); set('md', -.2, 0, .02); set('td', 0, 0, -1.72); set('pd', 0, 0, -1); set('bi', 1.05, 0, .75 + q); set('bd', -1.05, 0, .75 - q); set('ai', 0, 0, .3); set('ad', 0, 0, .3); set('pec', 0, 0, .2); set('cab', 0, 0, .4); return { y: .5, k: 6, suelo: 1, todo: 1 }; }
    if (v === 3) { /* puño que golpea el aire */ const s = sin(t * 6.4 + i), g = max(0, s); pies(.14, .16); set('cad', 0, 0, -.06 - g * .05); set('esp', 0, -.12 - g * .1, -.04); set('bd', -.12 + s * .1, 0, 1.15 + s * .55); set('ad', 0, 0, 1.75 - s * .35); set('bi', .42, 0, -.15 - s * .12); set('ai', 0, 0, 1.35); set('cab', 0, .08, .16); return { y: .925, k: 8, arr: 1, suelo: 1 }; }
    if (v === 4) { const y = salta(1.05, .17), s = sin(t * 6 + i); set('bd', .2 + s * .08, 0, 2.3 + s * .35); set('ad', 0, 0, .75 - s * .55); set('bi', .5, 0, .3); set('ai', 0, 0, 1.2); set('cab', 0, 0, .28); set('pec', 0, 0, .1); return { y, k: 8, suelo: 1 }; }
    if (v === 5) { /* la mano a la oreja: «no los oigo» */ pies(.13, .1); set('esp', -.06, .16, .02); set('cab', -.14, .34, .04); set('bi', .62, 0, .35); set('ai', 0, 0, .5); mano(1, 'cab', -.185, -.03, .05, -.75, -1, .15); return { y: .935, k: 7, arr: 1, suelo: 1 }; }
    if (v === 6) { /* abrazo: las manos en la espalda del compañero, dando botes */ const o = abs(sin(t * 5.2 + i)) * .035, q = p.rx === undefined ? null : p, s = i & 1 ? 1 : -1; pies(.12, .18); set('cad', 0, 0, -.14); set('esp', s * .08, 0, -.08); set('cab', s * .12, s * .3, .08); set('bi', .5, 0, 1.25); set('bd', -.5, 0, 1.25); set('ai', 0, 0, .6); set('ad', 0, 0, .6); if (q) { mano(0, 'mundo', q.rx, s > 0 ? 1.46 : 1.2, q.rz, 1, -.4, 0, .2); mano(1, 'mundo', q.rx, s > 0 ? 1.2 : 1.46, q.rz, -1, -.4, 0, -.2); } return { y: .925 + o, k: 6, arr: 1, suelo: 1 }; }
  }
  if (an === ANIM.lamenta) {
    if (v % 4 === 0) { pies(.1, .05); set('cab', 0, sin(t * .7 + i) * .12, -.1); set('esp', 0, 0, .05); set('bi', .9, 0, 2.1); set('bd', -.9, 0, 2.1); set('ai', 0, 0, 2); set('ad', 0, 0, 2); dos('cab', .115, .165, -.005, 1, .25, .35); return { y: .945, k: 4.5, arr: 1, suelo: 1 }; }
    if (v % 4 === 1) { pies(.13, .04); set('cab', 0, sin(t * .6 + i) * .2, -.16); set('esp', 0, 0, -.03); set('bi', .6, 0, -.3); set('bd', -.6, 0, -.3); set('ai', 0, 0, 1.3); set('ad', 0, 0, 1.3); dos('cad', .2, .1, -.005, 1, .05, -.75); return { y: .945, k: 4.5, arr: 1, suelo: 1 }; }
    if (v % 4 === 2 || sp > .5) { /* cabizbajo: los brazos siguen a su aire */ set('esp', 0, 0, -.1); set('pec', 0, 0, -.1); set('cab', 0, sin(t * .5 + i) * .1, -.4); return { y: .945, k: 4, solo: 1 }; }
    /* manos en las rodillas */ const r = sin(t * 2.6 + i) * .02; set('cad', 0, 0, -.62); set('esp', 0, 0, -.34 + r); set('pec', 0, 0, -.1 + r); set('cab', 0, 0, .1); set('mi', .16, 0, .95); set('ti', 0, 0, -.72); set('pi', 0, 0, .32); set('md', -.16, 0, .95); set('td', 0, 0, -.72); set('pd', 0, 0, .32); set('bi', .15, 0, 1.2); set('bd', -.15, 0, 1.2); set('ai', 0, 0, .25); set('ad', 0, 0, .25); dos('rod', .02, .075, .03, .8, .2, -.5); return { y: .84, k: 4, suelo: 1 };
  }
  if (an === ANIM.aplaude) { const c = abs(sin(t * 8.5 + i)); pies(); set('bi', .25, 0, .75); set('bd', -.25, 0, .75); set('ai', 0, 0, 1.3); set('ad', 0, 0, 1.3); dos('cuerpo', .03 + .13 * c, 1.27 + .03 * c, .33, 1, -.75, -.15); return { y: .945, k: 8, arr: 1, suelo: 1 }; }
  if (an === ANIM.banda) { pies(.05, .2); set('bi', .25, 0, 2.5); set('bd', -.25, 0, 2.5); set('ai', 0, 0, 1); set('ad', 0, 0, 1); set('esp', 0, 0, .14); set('cab', 0, 0, .06); return { y: .935, k: 10, suelo: 1 }; }
  /* proteger el balón: el cuerpo se clava entre el rival y la pelota, cadera baja, hombro contra hombro y el brazo que lo mide */
  if (!an && p.pro >= 0 && MUNDO.j[p.pro]) {
    const q = MUNDO.j[p.pro], X = q.x - p.x, Z = q.z - p.z, l = hypot(X, Z), a = Math.atan2(Z, X) - p.cara, s = sin(a) >= 0 ? 1 : -1, at = cos(a) < 0 ? 1 : 0, c = 1 - ss(1.15, 2, l), n = s > 0, Mc = n ? 'md' : 'mi', Tc = n ? 'td' : 'ti', Pc = n ? 'pd' : 'pi', Ml = n ? 'mi' : 'md', Tl = n ? 'ti' : 'td', Pl = n ? 'pi' : 'pd', re = sin(t * 3.1 + i) * .025 * c;
    set('cad', s * (.1 + .1 * c) + re, 0, -.16 - (at ? 0 : .06)); set('esp', s * .05 * c, s * .12, -.1); set('pec', 0, s * .14, -.02); set('cab', 0, s * (.25 + .3 * sin(t * 1.3 + i)), .12);
    set(Mc, -s * .34, 0, .3); set(Tc, 0, 0, -.72); set(Pc, 0, 0, .3); set(Ml, s * .26, 0, .5); set(Tl, 0, 0, -.8); set(Pl, 0, 0, .2); set(n ? 'bi' : 'bd', s * .95, 0, .35); set(n ? 'ai' : 'ad', 0, 0, .75); set(n ? 'bd' : 'bi', -s * .75, 0, -.35); set(n ? 'ad' : 'ai', 0, 0, .7);
    if (l < 1.35) mano(n ? 1 : 0, 'mundo', q.x - X / l * .17, 1.16, q.z - Z / l * .17, n ? -1 : 1, .1, -.3, 0); return { y: .83, k: 8, w: .5 + .5 * c, arr: 1, baja: .08 * c, suelo: 1 };
  }
  /* el que aprieta: pecho contra la espalda, antebrazo apoyado y empuje de piernas */
  if (!an && p.ap >= 0 && MUNDO.j[p.ap]) {
    const q = MUNDO.j[p.ap], X = q.x - p.x, Z = q.z - p.z, l = hypot(X, Z), c = 1 - ss(.95, 1.5, l), s = i & 1 ? 1 : -1, n = s > 0; if (c > .02) {
      set('cad', 0, 0, -.3 + sin(t * 3.4 + i) * .03); set('esp', s * .05, -s * .16, -.06); set('cab', 0, s * .2, .2); set('mi', .2, 0, n ? .75 : .1); set('ti', 0, 0, n ? -.95 : -.55); set('pi', 0, 0, n ? .2 : -.2); set('md', -.2, 0, n ? .1 : .75); set('td', 0, 0, n ? -.55 : -.95); set('pd', 0, 0, n ? -.2 : .2); set('bi', .6, 0, .6); set('bd', -.6, 0, .6); set('ai', 0, 0, 1); set('ad', 0, 0, 1);
      if (l < 1.25) mano(n ? 1 : 0, 'mundo', q.x - X / l * .16, 1.2, q.z - Z / l * .16, n ? -1 : 1, -.4, -.2, n ? -.08 : .08); return { y: .85, k: 8, w: c, arr: 1, baja: .06 * c, suelo: 1 }; }
  }
  return undefined;
}
