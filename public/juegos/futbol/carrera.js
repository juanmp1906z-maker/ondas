/* Mundial Ondas · carrera continua.
   La captura libre apenas trae carrera rápida y a retazos; aquí la zancada se construye entera para cada velocidad:
   el apoyo se resuelve al revés (el pie queda quieto en el césped y la pierna se calcula para llegar a él) y el vuelo sigue los ángulos
   típicos de cadera, rodilla y tobillo al trotar y al esprintar: el talón sube hacia el glúteo, la rodilla sube al frente y la pierna baja ya hacia atrás. */
const { sin, cos, PI, max, min, abs, hypot, acos, atan2, floor } = Math, G = PI / 180, lp = (a, b, k) => a + (b - a) * k, cl = (v, a, b) => v < a ? a : v > b ? b : v, ss = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const VS = [3, 4.5, 6, 7.5, 9], N = 64, CAD = [[0, 1.6], [3, 2.62], [4, 2.76], [5, 2.92], [6, 3.14], [7, 3.42], [8, 3.74], [9, 4.08], [12, 5]];
/* pasos por segundo según la velocidad, y metros por ciclo (dos pasos) */
const pasos = v => { let i = 1; while (i < CAD.length - 1 && v > CAD[i][0]) i++; const a = CAD[i - 1], b = CAD[i]; return lp(a[1], b[1], (v - a[0]) / (b[0] - a[0])); };
export const ciclo = v => 2 * v / pasos(v);
let TB = null, DU = null; const NC = 4; /* muslo, rodilla, pie (punta abajo +), cadera */
/* medidas del modelo: a muslo, b pierna, (fx, fy) del tobillo a la bola del pie, h0 altura de la cadera de pie */
export function construye(a, b, fx, fy, suelo, h0) {
  TB = new Float32Array(VS.length * N * NC); DU = [];
  VS.forEach((v, m) => {
    const s = ss(3, 8.2, v), T = 2 / pasos(v), S = min(lp(.66, .82, s), v * .23), d = S / v / T, x0 = S * lp(.52, .47, s), H0 = h0 * lp(.955, .94, s), Am = lp(.032, .026, s), H = u => H0 - Am * cos(4 * PI * (u - d / 2)); DU.push(d);
    /* pie en el apoyo: entra casi plano, rueda y despega con el talón arriba */
    const pi_ = k => (lp(0, 9, s) * (1 - ss(0, .35, k)) + lp(48, 56, s) * ss(.38, 1.06, k)) * G;
    const K = []; for (let i = 0; i <= 8; i++) { const k = i / 8, u = k * d, p = pi_(k), bx = x0 - S * k, ax = bx - fx * cos(p) + fy * sin(p), ay = suelo + fx * sin(p) + fy * cos(p), dx = ax, dy = H(u) - ay, r = min(hypot(dx, dy), (a + b) * .996), A = atan2(dx, dy), c1 = acos(cl((a * a + r * r - b * b) / (2 * a * r), -1, 1)), kn = PI - acos(cl((a * a + b * b - r * r) / (2 * a * b), -1, 1)); K.push([u, A + c1, kn, p]); }
    /* vuelo: [momento, muslo, rodilla, flexión plantar] trotando y esprintando, en grados */
    const J = [[.17, -14, 44, 24], [.34, 4, 78, 12], [.5, 24, 90, 2], [.66, 38, 76, -3], [.81, 41, 46, -4], [.93, 35, 21, -2]], P = [[.17, -16, 62, 26], [.34, 12, 108, 14], [.5, 43, 121, 4], [.65, 65, 101, -2], [.8, 61, 58, -4], [.93, 43, 24, 4]];
    J.forEach((j, i) => { const q = P[i], g = c => lp(j[c], q[c], s) * G, w = lp(j[0], q[0], s), th = g(1), kn = g(2); K.push([d + w * (1 - d), th, kn, -(th - kn) + g(3)]); });
    /* curva periódica suave que pasa por todos los puntos */
    const n = K.length, at = i => { const q = K[(i + n) % n], e = floor(i / n); return [q[0] + e, q[1], q[2], q[3]]; };
    for (let k = 0; k < N; k++) { const u = k / N; let i = 0; while (i < n - 1 && K[i + 1][0] <= u) i++; const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2), h = p2[0] - p1[0], t = (u - p1[0]) / h, o = (m * N + k) * NC; for (let c = 1; c < 4; c++) { const d0 = (p1[c] - p0[c]) / (p1[0] - p0[0]), d1 = (p2[c] - p1[c]) / h, d2 = (p3[c] - p2[c]) / (p3[0] - p2[0]), w = (x, y, hx, hy) => (x * hy + y * hx) / (hx + hy), m1 = w(d0, d1, p1[0] - p0[0], h), m2 = w(d1, d2, h, p3[0] - p2[0]), t2 = t * t, t3 = t2 * t; TB[o + c - 1] = (2 * t3 - 3 * t2 + 1) * p1[c] + (t3 - 2 * t2 + t) * h * m1 + (3 * t2 - 2 * t3) * p2[c] + (t3 - t2) * h * m2; } TB[o + 3] = H(u); }
  });
}
const R = [0, 0, 0, 0], lee = (v, u) => { const x = cl(v, VS[0], VS[VS.length - 1]), m = min(VS.length - 2, floor((x - 3) / 1.5)), k = (x - VS[m]) / 1.5; u = (u - floor(u)) * N; const i = floor(u) % N, j = (i + 1) % N, f = u - floor(u); for (let c = 0; c < NC; c++) R[c] = lp(lp(TB[(m * N + i) * NC + c], TB[(m * N + j) * NC + c], f), lp(TB[((m + 1) * N + i) * NC + c], TB[((m + 1) * N + j) * NC + c], f), k); return R; };
export const apoyo = v => { const x = cl(v, 3, 9), m = min(VS.length - 2, floor((x - 3) / 1.5)); return lp(DU[m], DU[m + 1], (x - VS[m]) / 1.5); };
/* u: fase de la pierna izquierda (0 = pisa); set: escribe un segmento en ángulos; e: manera de correr de cada jugador. Devuelve cadera, apoyos y ángulo de cada pie */
const OUT = { y: 0, pisa: 0, pi: 0, pd: 0 };
export function corre(v, u, set, e) {
  const s = ss(3, 8.2, v), d = apoyo(v), o = OUT; lee(v, u); const mi = R[0], ti = R[1], pi = R[2]; o.y = R[3]; lee(v, u + .5); const md = R[0], td = R[1], pd = R[2]; o.pi = pi; o.pd = pd; o.pisa = (u - floor(u) < d ? 1 : 0) | ((u + .5) - floor(u + .5) < d ? 2 : 0);
  /* pelvis, tronco y hombros a contratiempo */
  const w = 2 * PI, f = cos(w * (u - d - (1 - d) * .68)), g = cos(w * (u - d / 2)), le = lp(.08, .15, s) + e.inc, ps = lp(.09, .15, s), hb = lp(.15, .24, s) * e.br, ob = lp(.05, .035, s);
  set('cad', g * ob, -f * ps, -le); set('esp', -g * ob * 1.3, f * (ps + hb * .55), -lp(.03, .05, s)); set('pec', 0, f * hb * .45, lp(-.02, .01, s)); set('cab', g * ob * .3, -f * hb, le * .75);
  const L = (m, t, p, th, kn, pt, z) => { set(m, z * .035 - g * ob, f * ps, th + le); set(t, 0, 0, -kn); set(p, 0, 0, -pt - (th - kn)); }; L('mi', 'ti', 'pi', mi, ti, pi, 1); L('md', 'td', 'pd', md, td, pd, -1);
  /* brazos: el codo manda hacia atrás y la mano sube hasta la barbilla */
  const B = (b, a, c, z) => { const A = lp(.44, .7, s) * e.br, q = lp(-.2, -.26, s) + A * c - .1 * (1 - c * c), k = max(0, -c); set(b, z * (.13 + k * .12), -z * lp(.34, .28, s), q); set(a, 0, 0, lp(1.6, 1.62, s) + c * lp(.16, .36, s)); }; B('bi', 'ai', -f, 1); B('bd', 'ad', f, -1); return o;
}
