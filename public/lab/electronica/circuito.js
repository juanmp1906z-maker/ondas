/* Motor eléctrico del laboratorio de electrónica.
   Análisis nodal (MNA reducido con equivalentes de Norton): resistencias, fuentes con resistencia interna,
   diodos/LED por tramos (iterativo), interruptores y condensadores (modelo compañero de Euler implícito). */

// Unión-búsqueda para formar las redes (nets) a partir de cables y conexiones internas.
export class Redes {
  constructor() { this.padre = new Map(); }
  buscar(x) { if (!this.padre.has(x)) this.padre.set(x, x); let r = x; while (this.padre.get(r) !== r) r = this.padre.get(r); let y = x; while (this.padre.get(y) !== r) { const s = this.padre.get(y); this.padre.set(y, r); y = s; } return r; }
  unir(a, b) { const ra = this.buscar(a), rb = this.buscar(b); if (ra !== rb) this.padre.set(ra, rb); }
}

/* elementos: { t:'R', a, b, R } | { t:'V', a, b, V, R } (fuente: a es + respecto de b, R interna)
   | { t:'D', a, b, Vf, Rs, id } (a = ánodo) | { t:'C', a, b, C, id } | { t:'I', a, b, I } (corriente de b hacia a dentro del elemento)
   a y b son identificadores de red; tierra = null */
export function resolver(elementos, tierra, dt, memoria) {
  const nodos = new Map();
  const idx = r => (r == null || r === tierra ? -1 : (nodos.has(r) ? nodos.get(r) : (nodos.set(r, nodos.size), nodos.size - 1)));
  for (const e of elementos) { e.ia = idx(e.a); e.ib = idx(e.b); }
  const n = nodos.size;
  const estadoD = memoria.diodos || (memoria.diodos = {});
  let V = new Float64Array(n);
  for (let it = 0; it < 40; it++) {
    const G = Array.from({ length: n }, () => new Float64Array(n)), I = new Float64Array(n);
    const cond = (a, b, g) => { if (a >= 0) G[a][a] += g; if (b >= 0) G[b][b] += g; if (a >= 0 && b >= 0) { G[a][b] -= g; G[b][a] -= g; } };
    const fuenteI = (a, b, i) => { if (a >= 0) I[a] += i; if (b >= 0) I[b] -= i; }; // inyecta i en a, la saca de b
    for (let k = 0; k < n; k++) G[k][k] += 1e-9; // gmin: evita matrices singulares en nodos flotantes
    for (const e of elementos) {
      if (e.t === 'R') cond(e.ia, e.ib, 1 / Math.max(e.R, 1e-4));
      else if (e.t === 'V') { const g = 1 / Math.max(e.R, 1e-3); cond(e.ia, e.ib, g); fuenteI(e.ia, e.ib, e.V * g); }
      else if (e.t === 'I') fuenteI(e.ia, e.ib, e.I);
      else if (e.t === 'D') { if (estadoD[e.id]) { const g = 1 / e.Rs; cond(e.ia, e.ib, g); fuenteI(e.ia, e.ib, e.Vf * g); } else cond(e.ia, e.ib, 1e-9); }
      else if (e.t === 'C') { const g = e.C / dt, v0 = memoria['c' + e.id] || 0; cond(e.ia, e.ib, g); fuenteI(e.ia, e.ib, v0 * g); }
    }
    V = gauss(G, I);
    let cambio = false;
    for (const e of elementos) if (e.t === 'D') {
      const vd = (e.ia >= 0 ? V[e.ia] : 0) - (e.ib >= 0 ? V[e.ib] : 0), on = !!estadoD[e.id];
      if (!on && vd > e.Vf + 1e-6) { estadoD[e.id] = true; cambio = true; }
      else if (on && vd < e.Vf - 1e-6) { estadoD[e.id] = false; cambio = true; }
    }
    if (!cambio) break;
  }
  const volt = r => (r == null || r === tierra ? 0 : nodos.has(r) ? V[nodos.get(r)] : 0);
  for (const e of elementos) {
    const va = e.ia >= 0 ? V[e.ia] : 0, vb = e.ib >= 0 ? V[e.ib] : 0; e.v = va - vb;
    if (e.t === 'R') e.i = e.v / Math.max(e.R, 1e-4);
    else if (e.t === 'V') e.i = (e.V - e.v) / Math.max(e.R, 1e-3); // corriente que entrega la fuente
    else if (e.t === 'D') e.i = estadoD[e.id] ? Math.max(0, (e.v - e.Vf) / e.Rs) : 0;
    else if (e.t === 'C') { e.i = e.C / dt * (e.v - (memoria['c' + e.id] || 0)); memoria['c' + e.id] = e.v; }
    else if (e.t === 'I') e.i = e.I;
  }
  return { volt };
}

function gauss(A, b) {
  const n = b.length, x = new Float64Array(n);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    if (Math.abs(A[p][c]) < 1e-18) continue;
    if (p !== c) { [A[p], A[c]] = [A[c], A[p]]; [b[p], b[c]] = [b[c], b[p]]; }
    for (let r = c + 1; r < n; r++) { const f = A[r][c] / A[c][c]; if (!f) continue; for (let k = c; k < n; k++) A[r][k] -= f * A[c][k]; b[r] -= f * b[c]; }
  }
  for (let r = n - 1; r >= 0; r--) { let s = b[r]; for (let k = r + 1; k < n; k++) s -= A[r][k] * x[k]; x[r] = Math.abs(A[r][r]) < 1e-18 ? 0 : s / A[r][r]; }
  return x;
}
