/* Mundial Ondas · motor de movimiento por búsqueda («motion matching»).
   En vez de mezclar cinco ciclos fijos, cada jugador recorre 202 s de captura real (CMU, mocap.cs.cmu.edu: carreras, frenadas, giros de 90°, pasos laterales, arranques, parones…)
   y varias veces por segundo busca el fotograma que mejor continúa su postura y el recorrido que va a hacer. Los saltos entre tomas se disuelven por inercia y los pies que pisan no patinan. */
import * as THREE from '/vendor/three/three.module.min.js';
const { sin, cos, PI, max, min, abs, hypot, atan2, sqrt, exp } = Math, cl = (v, a, b) => v < a ? a : v > b ? b : v, lp = (a, b, k) => a + (b - a) * k, Qn = () => new THREE.Quaternion(), V3 = () => new THREE.Vector3();
const FPS = 30, H = [6, 12, 20], ND = 26, BL = 16, E = 1 / 32767; let M = null;
/* la carrera capturada llega a 6,7 m/s y el juego a 9: por encima de 4 se comprime y el resto lo pone la cadencia */
export const comprime = v => v < 4 ? v : 4 + (v - 4) * .55;
export function prepara(D, B, REP, PAD, ESP) {
  const n = D.movs.n, na = D.na, Q = new Int16Array(B, D.movs.q, n * na * 3), d = new Float32Array(B, D.movs.d, n * 4), IH = Object.fromEntries(D.huesos.map((h, i) => [h.n, i])), off = i => { const a = REP[i], b = REP[PAD[i]]; return V3().set(a[0] - b[0], a[1] - b[1], a[2] - b[2]); };
  M = { n, na, Q, d, ESP, seg: new Uint16Array(n), ini: [], fin: [], tag: [], pie: new Float32Array(n * 6), con: new Uint8Array(n), fase: new Float32Array(n), vel: new Float32Array(n), F: null, quieto: [] };
  D.movs.seg.forEach(([, a, l, t], k) => { M.ini.push(a); M.fin.push(a + l - 1); M.tag.push(t); for (let i = a; i < a + l; i++) M.seg[i] = k; if (t === 'quieto') M.quieto.push([a, l]); });
  /* cinemática de las piernas de toda la base */
  const C = ['Left', 'Right'].map(s => ['UpLeg', 'Leg', 'Foot', 'ToeBase'].map(x => { const i = IH[s + x]; return [i, off(i)]; })), q = Qn(), g = Qn(), v = V3(), toe = new Float32Array(n * 6), lee = (f, i, o) => { const p = (f * na + i) * 3, x = Q[p] * E, y = Q[p + 1] * E, z = Q[p + 2] * E; return o.set(x, y, z, sqrt(max(0, 1 - x * x - y * y - z * z))); }; M.lee = lee;
  for (let f = 0; f < n; f++) for (let s = 0; s < 2; s++) { lee(f, 0, g); let x = 0, y = d[f * 4], z = 0; for (let k = 0; k < 4; k++) { v.copy(C[s][k][1]).applyQuaternion(g); x += v.x; y += v.y; z += v.z; if (k === 2) M.pie.set([x, y, z], (f * 2 + s) * 3); if (k === 3) toe.set([x, y, z], (f * 2 + s) * 3); g.multiply(lee(f, C[s][k][0], q)); } }
  const T = new Float32Array(n * ND), dv = (A, f, c, a, b) => { const i = max(a, f - 1), j = min(b, f + 1); return (A[j * 6 + c] - A[i * 6 + c]) / max(1, j - i) * FPS; };
  for (let f = 0; f < n; f++) {
    const k = M.seg[f], a = M.ini[k], b = M.fin[k], o = f * ND; let x = 0, z = 0, h = 0, i = f, c = 0; /* recorrido futuro visto desde el cuerpo; si la toma se acaba, sigue como iba */
    for (let s = 1; s <= H[2]; s++) { const e = min(b, i) * 4, la = d[e + 1], lo = d[e + 2]; x += (la * cos(h) + lo * sin(h)) / FPS; z += (lo * cos(h) - la * sin(h)) / FPS; h += d[e + 3] / FPS * (i > b ? .5 : 1); i++; if (s === H[c]) { T[o + c * 2] = x; T[o + c * 2 + 1] = z; T[o + 6 + c * 2] = sin(h); T[o + 7 + c * 2] = cos(h); c++; } }
    for (let c = 0; c < 6; c++) { T[o + 12 + c] = M.pie[f * 6 + c]; T[o + 18 + c] = dv(M.pie, f, c, a, b); } T[o + 24] = d[f * 4 + 1]; T[o + 25] = d[f * 4 + 2];
    let sv = 0, sn = 0; for (let j = max(a, f - 4); j <= min(b, f + 4); j++) { sv += hypot(d[j * 4 + 1], d[j * 4 + 2]); sn++; } M.vel[f] = sv / sn;
    M.fase[f] = atan2(-(T[o + 23] - T[o + 20]) / 9, T[o + 17] - T[o + 14]) / (2 * PI);
    for (let s = 0; s < 2; s++) { const c = s * 3, w = d[f * 4 + 3], px = toe[f * 6 + c], pz = toe[f * 6 + c + 2], vx = dv(toe, f, c, a, b) + d[f * 4 + 1] + w * pz, vz = dv(toe, f, c + 2, a, b) + d[f * 4 + 2] - w * px; if (hypot(vx, vz) < 1.15 && toe[f * 6 + c + 1] < .1) M.con[f] |= 1 << s; }
  }
  /* un fotograma suelto no abre ni cierra una pisada */
  const c0 = M.con.slice(); for (let f = 1; f < n - 1; f++) for (const s of [1, 2]) if ((c0[f - 1] & s) === (c0[f + 1] & s) && (c0[f] & s) !== (c0[f - 1] & s)) M.con[f] ^= s;
  /* pesos por grupo, normalizados por su dispersión, y espejo izquierda-derecha */
  const G = [[0, 6, 1.25], [6, 12, 1.35], [12, 18, .75], [18, 24, .85], [24, 26, 1.1]], W = M.W = new Float32Array(ND); for (const [a, b, w] of G) { let s = 0; for (let c = a; c < b; c++) { let m = 0, v = 0; for (let f = 0; f < n; f++) m += T[f * ND + c]; m /= n; for (let f = 0; f < n; f++) v += (T[f * ND + c] - m) ** 2; s += sqrt(v / n); } s /= b - a; for (let c = a; c < b; c++) W[c] = w / s / sqrt((b - a) / 2); }
  const F = M.F = new Float32Array(n * 2 * ND); for (let f = 0; f < n; f++) { const o = f * ND, p = (n + f) * ND; for (let c = 0; c < ND; c++) F[o + c] = T[o + c] * W[c]; for (const c of [0, 2, 4, 6, 8, 10]) { F[p + c] = -F[o + c]; F[p + c + 1] = F[o + c + 1]; } for (const g of [12, 18]) for (let k = 0; k < 3; k++) { const s = k ? 1 : -1; F[p + g + k] = s * F[o + g + 3 + k]; F[p + g + 3 + k] = s * F[o + g + k]; } F[p + 24] = -F[o + 24]; F[p + 25] = F[o + 25]; }
  /* cajas para descartar bloques enteros al buscar */
  const S = M.sal = new Uint8Array(n * 2); for (let k = 0; k < M.ini.length; k++) for (let f = M.ini[k]; f <= M.fin[k] - 9; f++) S[f] = S[f + n] = 1; const N = M.nb = Math.ceil(n * 2 / BL); M.mi = new Float32Array(N * ND).fill(1e9); M.ma = new Float32Array(N * ND).fill(-1e9); for (let e = 0; e < n * 2; e++) if (S[e]) { const b = (e / BL | 0) * ND; for (let c = 0; c < ND; c++) { const v = F[e * ND + c]; if (v < M.mi[b + c]) M.mi[b + c] = v; if (v > M.ma[b + c]) M.ma[b + c] = v; } }
  return M;
}
const X = new Float32Array(ND), coste = e => { let s = 0; const o = e * ND, F = M.F; for (let c = 0; c < ND; c++) { const d = F[o + c] - X[c]; s += d * d; } return s; };
function busca(tope) { let m = tope, r = -1; const { F, sal, mi, ma, nb } = M, n2 = M.n * 2; for (let b = 0; b < nb; b++) { let s = 0, o = b * ND; for (let c = 0; c < ND && s < m; c++) { const x = X[c], d = x < mi[o + c] ? mi[o + c] - x : x > ma[o + c] ? x - ma[o + c] : 0; s += d * d; } if (s >= m) continue; const h = min(n2, (b + 1) * BL); for (let e = b * BL; e < h; e++) { if (!sal[e]) continue; let s = 0; const p = e * ND; for (let c = 0; c < ND && s < m; c++) { const d = F[p + c] - X[c]; s += d * d; } if (s < m) { m = s; r = e; } } } busca.c = m; return r; }
const a1 = Qn(), a2 = Qn();
export class Motor {
  constructor(i) { this.i = i; this.f = 0; this.es = 0; this.T = i % 5 * .03; this.r = 1; this.para = 0; this.quieto(); }
  quieto() { const s = M.quieto[this.i % M.quieto.length]; this.f = s[0] + (this.i * 37.7) % (s[1] - 40); this.es = this.i >> 1 & 1; }
  /* q: velocidad (la, lo), aceleración (aa, al), giro w y desfase dy, todo visto desde el cuerpo. Devuelve si cambió de toma */
  paso(dt, q) {
    const n = M.n; let k = M.seg[this.f | 0], fin = M.fin[k]; const sp = hypot(q.la, q.lo), pa = sp < .28; this.para = pa ? this.para + dt : 0;
    /* cadencia: la de la toma ajustada a la velocidad real, y con balón, a los toques */
    const vd = M.vel[this.f | 0]; let r = vd > .45 && !pa ? cl(sp / vd, .6, 1.6) : 1; if (q.fase !== undefined && vd > 1) { let e = q.fase - this.fase(); e -= Math.round(e); r *= 1 + cl(e * 1.3, -.3, .3); } this.r = lp(this.r, r, min(1, dt * 14)); this.f += dt * FPS * this.r;
    let salta = false; const cae = this.f >= fin - 1.01, enq = M.tag[k] === 'quieto'; this.T -= dt; if (cae) this.f = fin - 1.01;
    if (cae || this.T <= 0 && !(pa && enq)) {
      this.T = q.lejos ? .22 : .11; const f = this.f | 0, a = f + (this.es ? n : 0);
      if (pa && this.para > .5 && (enq || this.para > 1.6 || cae)) { if (cae || !enq) { this.i += 7; this.quieto(); return true; } }
      else {
        const s = comprime(sp) / max(sp, .01); let x = 0, z = 0, h = 0, la = q.la * s, lo = q.lo * s, c = 0; const st = 1 / FPS; for (let i = 1; i <= H[2]; i++) { const t = i * st, g = q.w * (t < .3 ? 1 : .35) * st + q.dy * (t < .14 ? st / .14 : 0); h += g; /* la velocidad gira con el cuerpo solo si corre de frente */ const gv = q.wv * (t < .3 ? 1 : .35) * st, cg = cos(gv), sg = sin(gv), l2 = la * cg + lo * sg; lo = lo * cg - la * sg; la = l2; if (t < .24) { la += q.aa * st; lo += q.al * st; } x += la * st; z += lo * st; if (i === H[c]) { X[c * 2] = x * M.W[0]; X[c * 2 + 1] = z * M.W[0]; X[6 + c * 2] = sin(h) * M.W[6]; X[7 + c * 2] = cos(h) * M.W[6]; c++; } }
        for (let c = 12; c < 24; c++) X[c] = M.F[a * ND + c]; X[24] = q.la * s * M.W[24]; X[25] = q.lo * s * M.W[24];
        const act = cae ? 1e9 : coste(a) * .76 - .08, e = busca(act); if (e >= 0) { const g = e % n, m = e >= n ? 1 : 0; if (cae || m !== this.es || abs(g - f) > 5) { this.f = g + (this.f - f); this.es = m; salta = true; } } else if (cae) { this.quieto(); salta = true; }
      }
    }
    return salta;
  }
  fase() { return M.fase[this.f | 0] + (this.es ? .5 : 0); }
  pisa() { const c = M.con[this.f | 0]; return this.es ? (c & 1) << 1 | c >> 1 : c; }
  /* escribe la postura en out y devuelve la altura de la cadera */
  pose(out) { const f = this.f | 0, k = this.f - f, g = min(f + 1, M.fin[M.seg[f]]), na = M.na, es = this.es; for (let i = 0; i < na; i++) { const s = es ? M.ESP[i] : i; M.lee(f, s, a1); M.lee(g, s, a2); if (a1.dot(a2) < 0) a2.set(-a2.x, -a2.y, -a2.z, -a2.w); const o = out[i]; o.set(lp(a1.x, a2.x, k), lp(a1.y, a2.y, k), lp(a1.z, a2.z, k), lp(a1.w, a2.w, k)).normalize(); if (es) { o.y = -o.y; o.z = -o.z; } } return lp(M.d[f * 4], M.d[g * 4], k); }
}
/* transición por inercia: al cambiar de movimiento se conserva la postura y la velocidad que traía cada hueso, y la diferencia se apaga sola */
const lg = (a, b, o, i, k) => { /* o[i..] = log(a·b⁻¹)·k */ a1.copy(b).conjugate().premultiply(a); if (a1.w < 0) a1.set(-a1.x, -a1.y, -a1.z, -a1.w); const s = hypot(a1.x, a1.y, a1.z), g = s > 1e-5 ? 2 * atan2(s, a1.w) / s * k : 2 * k; o[i] = a1.x * g; o[i + 1] = a1.y * g; o[i + 2] = a1.z * g; };
export class Inercia {
  constructor(n) { this.n = n; this.o = new Float32Array(n * 3 + 3); this.v = new Float32Array(n * 3 + 3); this.w = new Float32Array(n * 3 + 3); this.P = Array.from({ length: n }, Qn); this.T = Array.from({ length: n }, Qn); this.y = 0; this.ty = 0; this.on = 0; this.pide = 0; this.hl = .1; this.lis = false; }
  /* T: postura pedida; out: la que se ve */
  aplica(T, Y, out, dt, salta, hl) {
    const n = this.n, o = this.o, v = this.v, w = this.w, N = n * 3; if (!this.lis) { this.lis = true; for (let i = 0; i < n; i++) { this.P[i].copy(T[i]); this.T[i].copy(T[i]); out[i].copy(T[i]); } this.y = this.ty = Y; w.fill(0); return Y; }
    if (this.pide) { /* un cuadro después ya se conoce la velocidad del movimiento nuevo */ this.pide = 0; const k = 1 / dt; for (let i = 0; i < n; i++) { lg(T[i], this.T[i], v, i * 3, k); for (let c = i * 3; c < i * 3 + 3; c++) v[c] = cl(w[c] - v[c], -11, 11); } v[N] = cl(w[N] - (Y - this.ty) * k, -3, 3); }
    if (salta) { this.hl = hl; for (let i = 0; i < n; i++) { lg(this.P[i], T[i], o, i * 3, 1); } o[N] = this.y - Y; v.fill(0); this.on = 1; this.pide = 1; }
    let Yo = Y; if (this.on) { const y = 1.386 / this.hl, e = exp(-y * dt); let m = 0; if (!salta) for (let c = 0; c <= N; c++) { const j = v[c] + o[c] * y; o[c] = e * (o[c] + j * dt); v[c] = e * (v[c] - j * y * dt); const a = abs(o[c]); if (a > m) m = a; } else m = 1; for (let i = 0; i < n; i++) { const x = o[i * 3], yy = o[i * 3 + 1], z = o[i * 3 + 2], a = hypot(x, yy, z); if (a < 1e-4) out[i].copy(T[i]); else { const s = sin(a / 2) / a; out[i].copy(T[i]).premultiply(a1.set(x * s, yy * s, z * s, cos(a / 2))); } } Yo = Y + o[N]; if (m < .002 && !this.pide) this.on = 0; } else for (let i = 0; i < n; i++) out[i].copy(T[i]);
    const k = 1 / max(dt, .004); for (let i = 0; i < n; i++) { lg(out[i], this.P[i], w, i * 3, k); this.P[i].copy(out[i]); this.T[i].copy(T[i]); } w[N] = (Yo - this.y) * k; this.y = Yo; this.ty = Y; return Yo;
  }
}
/* pierna de dos huesos: lleva el tobillo a un punto sin descolocar la rodilla ni el pie */
const h1 = V3(), h2 = V3(), h3 = V3(), u1 = V3(), u2 = V3(), ej = V3(), gM = Qn(), gP = Qn(), gF = Qn(), dq = Qn();
export function tobillo(hu, L, out) { gM.copy(hu[0].quaternion); h1.copy(hu[L[0]].position).applyQuaternion(gM).add(hu[0].position); gM.multiply(hu[L[0]].quaternion); h2.copy(hu[L[1]].position).applyQuaternion(gM).add(h1); gP.copy(gM).multiply(hu[L[1]].quaternion); return out.copy(hu[L[2]].position).applyQuaternion(gP).add(h2); }
export function pierna(hu, L, T, peso = 1) {
  tobillo(hu, L, h3); gF.copy(gP).multiply(hu[L[2]].quaternion); const a = h1.distanceTo(h2), b = h2.distanceTo(h3); u1.copy(T).sub(h1); const Lm = a + b, r0 = Lm * .955, dr = u1.length(), d = max(abs(a - b) + .02, dr > r0 ? r0 + (Lm * .999 - r0) * (1 - exp(-(dr - r0) / (Lm * .999 - r0))) : dr); /* cerca de la extensión total cede poco a poco: sin latigazos de rodilla */ u1.normalize(); u2.copy(h2).sub(h1); ej.copy(u2).cross(h3.clone().sub(h2)); if (ej.lengthSq() < 1e-6) ej.set(1, 0, 0).applyQuaternion(gM); ej.normalize();
  /* ángulo de la cadera y de la rodilla */ const A = Math.acos(cl((a * a + d * d - b * b) / (2 * a * d), -1, 1)), A0 = u2.angleTo(h3.clone().sub(h1)), B = Math.acos(cl((a * a + b * b - d * d) / (2 * a * b), -1, 1)), B0 = PI - u2.angleTo(h3.clone().sub(h2));
  dq.setFromAxisAngle(ej, A0 - A); const nM = gM.clone().premultiply(dq), nP = gP.clone().premultiply(dq); dq.setFromAxisAngle(ej, B0 - B); /* la tibia gira además en la rodilla */ nP.premultiply(dq);
  /* apunta el conjunto al destino */ const e = h2.clone().sub(h1).applyQuaternion(nM.clone().multiply(gM.clone().conjugate())), t = h3.clone().sub(h2).applyQuaternion(nP.clone().multiply(gP.clone().conjugate())); u2.copy(e).add(t).normalize(); dq.setFromUnitVectors(u2, u1); nM.premultiply(dq); nP.premultiply(dq);
  if (peso < 1) { nM.slerp(gM, 1 - peso); nP.slerp(gP, 1 - peso); } hu[L[0]].quaternion.copy(hu[0].quaternion).conjugate().multiply(nM); hu[L[1]].quaternion.copy(nM).conjugate().multiply(nP); hu[L[2]].quaternion.copy(nP).conjugate().multiply(gF);
}
/* brazo de dos huesos: lleva la muñeca a un punto con el codo hacia donde se pide. El codo solo se dobla en su sentido natural.
   cad: huesos de la cadera al hombro; L: brazo, antebrazo, mano; AL: su alineación de reposo */
const bS = V3(), bD = V3(), bP = V3(), bU = V3(), bW = V3(), bN = V3(), bX = V3(), bY = V3(), bZ = V3(), bM = new THREE.Matrix4(), g1 = Qn(), g2 = Qn(), g3 = Qn();
const marco = (u, n, o) => { bX.copy(n).negate(); bY.copy(u).negate(); bZ.crossVectors(bX, bY); return o.setFromRotationMatrix(bM.makeBasis(bX, bY, bZ)); };
export function brazo(hu, cad, L, AL, T, codo, peso = 1) {
  const r = hu[cad[0]]; g1.copy(r.quaternion); bS.copy(r.position); for (let i = 1; i < cad.length; i++) { bS.add(bD.copy(hu[cad[i]].position).applyQuaternion(g1)); g1.multiply(hu[cad[i]].quaternion); } bS.add(bD.copy(hu[L[0]].position).applyQuaternion(g1));
  const a = hu[L[1]].position.length(), b = hu[L[2]].position.length(); bD.copy(T).sub(bS); const d = cl(bD.length(), abs(a - b) + .05, (a + b) * .99); bD.normalize(); bP.copy(codo).addScaledVector(bD, -codo.dot(bD)); if (bP.lengthSq() < 1e-4) bP.set(0, -1, -.3).addScaledVector(bD, bD.y + .3 * bD.z); bP.normalize();
  const x = (a * a + d * d - b * b) / (2 * d), h = sqrt(max(0, a * a - x * x)); bU.copy(bD).multiplyScalar(x).addScaledVector(bP, h).divideScalar(a); bW.copy(bD).multiplyScalar(d).addScaledVector(bU, -a).divideScalar(b); bN.crossVectors(bP, bD).normalize();
  marco(bU, bN, g2).multiply(AL[0]); marco(bW, bN, g3).multiply(AL[1]); g1.conjugate().multiply(g2); g2.conjugate().multiply(g3); if (peso > .995) { hu[L[0]].quaternion.copy(g1); hu[L[1]].quaternion.copy(g2); } else { hu[L[0]].quaternion.slerp(g1, peso); hu[L[1]].quaternion.slerp(g2, peso); }
}
/* tumbado, de rodillas o cayendo: cuánto hay que subir el cuerpo para que nada se hunda en el césped. R: grosor de cada parte */
const aQ = Array.from({ length: 30 }, Qn), aP = Array.from({ length: 30 }, V3); export const puntos = aP, giros = aQ;
export function esqueleto(hu, PAD, n) { for (let i = 0; i < n; i++) { const p = PAD[i]; if (p < 0) { aQ[i].copy(hu[i].quaternion); aP[i].copy(hu[i].position); } else { aQ[i].copy(aQ[p]).multiply(hu[i].quaternion); aP[i].copy(hu[i].position).applyQuaternion(aQ[p]).add(aP[p]); } } }
