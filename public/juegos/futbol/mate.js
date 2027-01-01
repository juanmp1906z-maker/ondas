/* Mundial Ondas · matemáticas idénticas en todos los aparatos.
   En línea, los dos teléfonos calculan el mismo partido por su cuenta y tienen que llegar al mismo resultado hasta el último decimal. Las funciones
   sin, cos, atan2, exp e hypot de cada navegador difieren en la última cifra, y el azar es distinto: aquí se hacen solo con sumas, productos y raíz
   cuadrada, que sí son exactas en todos (fórmulas de fdlibm, de Sun Microsystems, de uso libre). */
const { PI, abs, min, max, round, floor, ceil, sign, sqrt } = Math, azar = Math.random;
const S1 = -1.66666666666666324348e-01, S2 = 8.33333333332248946124e-03, S3 = -1.98412698298579493134e-04, S4 = 2.75573137070700676789e-06, S5 = -2.50507602534068634195e-08, S6 = 1.58969099521155010221e-10;
const C1 = 4.16666666666666019037e-02, C2 = -1.38888888888741095749e-03, C3 = 2.48015872894767294178e-05, C4 = -2.75573143513906633035e-07, C5 = 2.08757232129817482790e-09, C6 = -1.13596475577881948265e-11;
const IP = 6.36619772367581382433e-01, P1 = 1.57079632673412561417, P1T = 6.07710050650619224932e-11;
const ks = (x, y) => { const z = x * x, v = z * x, r = S2 + z * (S3 + z * (S4 + z * (S5 + z * S6))); return x - ((z * (.5 * y - v * r) - y) - v * S1); };
const kc = (x, y) => { const z = x * x, r = z * (C1 + z * (C2 + z * (C3 + z * (C4 + z * (C5 + z * C6))))), h = .5 * z, w = 1 - h; return w + (((1 - w) - h) + (z * r - x * y)); };
const trig = (x, q) => { const n = floor(x * IP + .5), r = x - n * P1, w = n * P1T, a = r - w, b = (r - a) - w, k = ((n + q) % 4 + 4) % 4; return k === 0 ? ks(a, b) : k === 1 ? kc(a, b) : k === 2 ? -ks(a, b) : -kc(a, b); };
const AH = [4.63647609000806093515e-01, 7.85398163397448278999e-01, 9.82793723247329054082e-01, 1.57079632679489655800], AL = [2.26987774529616870924e-17, 3.06161699786838301793e-17, 1.39033110312309984516e-17, 6.12323399573676603587e-17];
const atan = x => { const g = x < 0; if (g) x = -x; let i = -1; if (x > 1e18) return g ? -PI / 2 : PI / 2; if (x >= .4375) { if (x < 1.1875) { if (x < .6875) { i = 0; x = (2 * x - 1) / (2 + x); } else { i = 1; x = (x - 1) / (x + 1); } } else if (x < 2.4375) { i = 2; x = (x - 1.5) / (1 + 1.5 * x); } else { i = 3; x = -1 / x; } }
  const z = x * x, w = z * z, s1 = z * (3.33333333333329318027e-01 + w * (1.42857142725034663711e-01 + w * (9.09088713343650656196e-02 + w * (6.66107313738753120669e-02 + w * (4.97687799461593236017e-02 + w * 1.62858201153657823623e-02))))), s2 = w * (-1.99999999998764832476e-01 + w * (-1.11111104054623557880e-01 + w * (-7.69187620504482999495e-02 + w * (-5.83357013379057348645e-02 + w * -3.65315727442169155270e-02)))); const r = i < 0 ? x - x * (s1 + s2) : AH[i] - ((x * (s1 + s2) - AL[i]) - x); return g ? -r : r; };
const P2 = new Float64Array(2047); { let a = 1; for (let k = 0; k < 1024; k++) { P2[1022 + k] = a; a *= 2; } a = 1; for (let k = 0; k < 1023; k++) { P2[1022 - k] = a; a *= .5; } }
/* azar con semilla: null = el del navegador (partidos de un solo aparato) */
let sem = null;
export const Mate = {
  PI, abs, min, max, round, floor, ceil, sign, sqrt,
  sin: x => trig(x, 0), cos: x => trig(x, 1),
  atan2: (y, x) => y === 0 ? (x < 0 ? PI : 0) : x === 0 ? (y > 0 ? PI / 2 : -PI / 2) : x > 0 ? atan(y / x) : y > 0 ? PI + atan(y / x) : atan(y / x) - PI,
  exp: x => { if (x > 709) return 1e308; if (x < -700) return 0; const k = floor(x * 1.44269504088896338700 + .5), hi = x - k * 6.93147180369123816490e-01, lo = k * 1.90821492927058770002e-10, r = hi - lo, t = r * r, c = r - t * (1.66666666666666019037e-01 + t * (-2.77777777770155933842e-03 + t * (6.61375632143793436117e-05 + t * (-1.65339022054652515390e-06 + t * 4.13813679705723846039e-08)))); return (1 - ((lo - (r * c) / (2 - c)) - hi)) * P2[1022 + k]; },
  hypot: (a, b, c) => c === undefined ? sqrt(a * a + b * b) : sqrt(a * a + b * b + c * c),
  random: () => { if (sem === null) return azar(); sem = sem + 0x6D2B79F5 | 0; let t = Math.imul(sem ^ sem >>> 15, 1 | sem); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
};
export const siembra = s => { const a = sem; sem = s; return a; };
