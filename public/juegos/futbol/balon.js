/* Mundial Ondas · física del balón.
   El balón tiene giro propio (rad/s en cada eje) y todo sale de él: un pase raso primero patina y luego rueda, el efecto curva en el aire,
   el retroceso lo frena al botar y el giro hacia delante lo hace salir disparado. Números reales: radio 11 cm, resistencia 0,20–0,45 según la
   velocidad, sustentación 1,14·(r·ω/v) hasta 0,32 (Goff y Carré) y balón hueco (I = 2/3·m·r²), por eso al dejar de patinar conserva 3/5 de su velocidad. */
import { Mate as Math } from './mate.js';
export const RB = .11;
const hyp = Math.hypot, KA = .053, G = 9.8, ROCE = .38, RUEDA = 1.45;
/* un paso de tiempo sin postes ni red. Devuelve la fuerza del bote (0 si no botó). r: azar del césped, 0 para cálculos exactos */
export function mueveBalon(b, dt, r) {
  const v = hyp(b.vx, b.vy, b.vz), cd = KA * (.2 + .25 / (1 + Math.exp((v - 12) / 2))) * v * dt, f = 1 - Math.min(.5, cd);
  if (b.y <= RB + .006 && Math.abs(b.vy) < .55) {
    b.y = RB; b.vy = 0; const ly = .0062 * b.wy * dt; let vx = b.vx * f + ly * b.vz, vz = b.vz * f - ly * b.vx; b.wy *= 1 - Math.min(1, 1.1 * dt);
    /* patina: el césped frena la parte de abajo y la pone a girar hasta que rueda limpia */
    const sx = vx + b.wz * RB, sz = vz - b.wx * RB, s = hyp(sx, sz); if (s > .01) { const a = Math.min(ROCE * G * dt, s / 2.5) / s, ux = -sx * a, uz = -sz * a; vx += ux; vz += uz; b.wz += 1.5 / RB * ux; b.wx -= 1.5 / RB * uz; }
    const h = hyp(vx, vz), q = h > 0 ? Math.max(0, 1 - RUEDA * dt / h) : 0; vx *= q; vz *= q; b.wx *= q; b.wz *= q; b.vx = vx; b.vz = vz;
    /* el césped no es un billar: a buena velocidad da saltitos de un par de centímetros */
    if (r && h > 5 && Math.random() < dt * h * .22) b.vy = .55 + Math.random() * Math.min(.75, h * .05);
  } else {
    const w = hyp(b.wx, b.wy, b.wz), k = w > .1 ? Math.min(.0066, .017 * v / w) * dt : 0, ax = b.wy * b.vz - b.wz * b.vy, ay = b.wz * b.vx - b.wx * b.vz, az = b.wx * b.vy - b.wy * b.vx, d = 1 - .12 * dt;
    b.vx = b.vx * f + ax * k; b.vy = b.vy * f + ay * k - G * dt; b.vz = b.vz * f + az * k; b.wx *= d; b.wy *= d; b.wz *= d;
  }
  b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y >= RB) return 0;
  /* bote: cuanto más fuerte cae menos devuelve; el roce del instante cambia velocidad por giro */
  b.y = RB; const fu = -b.vy; if (fu < .55) { b.vy = 0; return 0; } const e = Math.max(.42, .68 - fu * .02) + (r ? (Math.random() - .5) * .07 : 0), sx = b.vx + b.wz * RB, sz = b.vz - b.wx * RB, s = hyp(sx, sz), a = s > .01 ? Math.min(.46 * (1 + e) * fu, s / 2.5) / s : 0, ux = -sx * a, uz = -sz * a;
  b.vx += ux; b.vz += uz; b.wz += 1.5 / RB * ux; b.wx -= 1.5 / RB * uz; b.wy *= .82; b.vy = fu * e < .5 ? 0 : fu * e; if (r && fu > 2) { const k = fu * .018; b.vx += (Math.random() - .5) * k; b.vz += (Math.random() - .5) * k; } return fu;
}
/* aceleración lateral que lleva por el efecto: sirve para adivinar adónde va */
export const curva = b => { const v = hyp(b.vx, b.vy, b.vz), w = hyp(b.wx, b.wy, b.wz), k = w > .1 ? Math.min(.0066, .017 * v / w) * (b.y > .2 ? 1 : .8) : 0; return [(b.wy * b.vz - b.wz * b.vy) * k, (b.wx * b.vy - b.wy * b.vx) * k]; };
/* giro con rodadura limpia para una velocidad (k de 0 a 1), más el efecto lateral */
export const rodando = (b, k, wy = 0) => { b.wz = -b.vx / RB * k; b.wx = b.vz / RB * k; b.wy = wy; };
const S = {}, copia = b => Object.assign(S, b), D = 1 / 60;
/* recorre el balón hasta una distancia: devuelve cuánto tarda, a qué velocidad llega y cuánto se desvía de la línea recta */
function rueda(b, a, l, tope) { const s = copia(b), x0 = s.x, z0 = s.z, c = Math.cos(a), n = Math.sin(a); let t = 0, u = 0; while (t < tope) { const u0 = u; mueveBalon(s, D, 0); t += D; u = (s.x - x0) * c + (s.z - z0) * n; if (u >= l) { const k = (l - u0) / Math.max(1e-6, u - u0); return { t: t - D * (1 - k), v: hyp(s.vx, s.vz), e: (s.z - z0) * c - (s.x - x0) * n, u: l }; } if (u - u0 < .002) break; } return { t, v: 0, e: (s.z - z0) * c - (s.x - x0) * n, u }; }
/* pase raso: sale con el giro pedido y llega a (X, Z) con la velocidad vl, curva incluida. giro(b, v): pone el efecto */
export function raso(b, X, Z, vl, vy, giro, vmax = 27) {
  const dx = X - b.x, dz = Z - b.z, l = Math.max(.3, hyp(dx, dz)), a0 = Math.atan2(dz, dx); let a = a0, v = Math.sqrt(vl * vl + 2 * 4.1 * l), lo = 2, hi = vmax, r;
  for (let i = 0; i < 7; i++) { b.vx = Math.cos(a) * v; b.vz = Math.sin(a) * v; b.vy = vy; giro(b, v); r = rueda(b, a0, l, 4); a -= Math.atan2(r.e, l); if (r.u < l || r.v < vl) lo = v; else hi = v; const g = r.u < l ? v * 1.12 : v + (vl - r.v) * .8; v = g > lo && g < hi ? g : (lo + hi) / 2; }
  b.vx = Math.cos(a) * v; b.vz = Math.sin(a) * v; b.vy = vy; giro(b, v); return r.t;
}
/* balón por el aire: pasa por (X, Y, Z) justo a los T segundos, descontando aire y efecto */
export function bombea(b, X, Y, Z, T, giro) {
  let vx = (X - b.x) / T, vz = (Z - b.z) / T, vy = (Y - b.y) / T + G * T / 2; const n = Math.max(2, Math.round(T / D)), d = T / n;
  for (let i = 0; i < 6; i++) { b.vx = vx; b.vy = vy; b.vz = vz; giro(b, hyp(vx, vz)); const s = copia(b); s.y += 40; for (let k = 0; k < n; k++) mueveBalon(s, d, 0); vx += (X - s.x) / T * 1.05; vy += (Y + 40 - s.y) / T * 1.05; vz += (Z - s.z) / T * 1.05; }
  b.vx = vx; b.vy = vy; b.vz = vz; giro(b, hyp(vx, vz));
}
/* toque corto: que tras t segundos esté en (X, Z), saliendo con poco giro para que patine y luego ruede */
export function toca(b, X, Z, t, k, wy, vmax) {
  const dx = X - b.x, dz = Z - b.z, l = hyp(dx, dz); if (l < .02) { b.vx *= .2; b.vz *= .2; rodando(b, 1); return 0; } const c = dx / l, n = dz / l; let v = l / t * 1.3; const N = Math.max(3, Math.round(t * 60)), d = t / N, y = b.y;
  for (let i = 0; i < 4; i++) { b.vx = c * v; b.vz = n * v; b.vy = 0; rodando(b, k, 0); const s = copia(b); s.y = RB; for (let j = 0; j < N; j++) mueveBalon(s, d, 0); const u = (s.x - b.x) * c + (s.z - b.z) * n; v = Math.min(vmax, Math.max(.2, v + (l - u) / t * 1.15)); }
  b.vx = c * v; b.vz = n * v; b.y = y; rodando(b, k, wy); return v;
}
/* cuándo, a qué altura y en qué punto cruza el plano x = gx */
export function cruza(b, gx) { const s = copia(b), d = Math.sign(gx - s.x) || 1; let t = 0; while (t < 2.2) { const x = s.x, y = s.y, z = s.z; mueveBalon(s, D, 0); if ((s.x - gx) * d >= 0) { const k = (gx - x) / ((s.x - x) || 1); return { t: t + D * k, y: y + (s.y - y) * k, z: z + (s.z - z) * k }; } t += D; if (Math.abs(s.vx) < .3) break; } return { t: 9, y: s.y, z: s.z }; }
