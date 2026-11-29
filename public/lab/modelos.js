/* Modelos matemáticos de reactores químicos y biorreactores.
   Reactores: balances de materia y energía de Andersson, «Chemical Reaction Engineering» (Chalmers, 2026, CC BY-NC-SA 4.0), cap. 3–5 y 7.
   Biorreactores: cinética de Monod, Luedeking-Piret, mantenimiento de Pirt y transferencia de oxígeno (kLa). */
import { rk4 } from './quimica.js';
export const R = 8.314; // J/(mol·K)

/* ---------- reactores químicos: A → productos, -rA = k(T)·CA^n ---------- */
export const kDeT = (p, T) => p.kref * Math.exp(-(p.Ea * 1000) / R * (1 / T - 1 / (p.Tref + 273.15)));
const rA = (p, C, T) => kDeT(p, T) * Math.pow(Math.max(C, 0), p.n);
const dTad = p => (-p.dH * 1000) * p.CA0 / (p.rhoCp * 1000); // K   (dH en kJ/mol, rhoCp en kJ/(L·K))

export function batch(p) {
  const T0 = p.T + 273.15, ad = p.adiabatico ? dTad(p) : 0;
  const sim = rk4((t, [C]) => { const X = 1 - C / p.CA0, T = T0 + ad * X; return [-rA(p, C, T)]; }, [p.CA0], 0, p.tf, 600);
  return sim.T.map((t, i) => { const C = sim.Y[i][0], X = 1 - C / p.CA0; return { t, C, X, T: T0 + ad * X - 273.15 }; });
}
// Tiempo de reacción para una conversión en el batch isotérmico (ecuación de diseño integrada).
export function tiempoBatch(p, X) {
  const k = kDeT(p, p.T + 273.15), C0 = p.CA0;
  if (p.n === 0) return C0 * X / k;
  if (p.n === 1) return Math.log(1 / (1 - X)) / k;
  return (Math.pow(C0 * (1 - X), 1 - p.n) - Math.pow(C0, 1 - p.n)) / (k * (p.n - 1));
}
// CSTR estacionario: CA0 − CA − τ·k·CA^n = 0 (bisección)
export function cstrEstacionario(p, tau, T = p.T + 273.15) {
  let a = 0, b = p.CA0;
  for (let i = 0; i < 80; i++) { const m = (a + b) / 2; (p.CA0 - m - tau * rA(p, m, T) > 0) ? (a = m) : (b = m); }
  const C = (a + b) / 2; return { C, X: 1 - C / p.CA0 };
}
export function cstrTransitorio(p) {
  const tau = p.V / p.v0, T = p.T + 273.15;
  const sim = rk4((t, [C]) => [(p.CA0 - C) / tau - rA(p, C, T)], [p.Cini ?? 0], 0, p.tf, 600);
  return sim.T.map((t, i) => ({ t, C: sim.Y[i][0], X: 1 - sim.Y[i][0] / p.CA0 }));
}
// Curvas de calor generado G(T) y retirado R(T) de un CSTR adiabático (multiplicidad de estados estacionarios).
export function cstrCalor(p) {
  const tau = p.V / p.v0, ad = dTad(p), T0 = p.T + 273.15, pts = [];
  for (let T = T0 - 10; T <= T0 + Math.max(ad, 40) + 30; T += 1) pts.push({ T: T - 273.15, G: ad * cstrEstacionario(p, tau, T).X, R: T - T0 });
  const cortes = [];
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1].G - pts[i - 1].R, b = pts[i].G - pts[i].R; if (a === 0 || a * b < 0) cortes.push(pts[i].T); }
  return { pts, cortes, ad };
}
export function pfr(p) {
  const T0 = p.T + 273.15, ad = p.adiabatico ? dTad(p) : 0;
  const sim = rk4((V, [C]) => { const X = 1 - C / p.CA0; return [-rA(p, C, T0 + ad * X) / p.v0]; }, [p.CA0], 0, p.V, 600);
  return sim.T.map((V, i) => { const C = sim.Y[i][0], X = 1 - C / p.CA0; return { V, C, X, T: T0 + ad * X - 273.15 }; });
}
// Diseño: volumen necesario para una conversión X en CSTR y PFR (isotérmicos) + curva de Levenspiel.
export function comparar(p, Xobj) {
  const T = p.T + 273.15, menosR = X => rA(p, p.CA0 * (1 - X), T);
  const Vcstr = p.v0 * p.CA0 * Xobj / menosR(Xobj);
  let Vpfr = 0; const N = 400, h = Xobj / N;
  for (let i = 0; i < N; i++) { const a = i * h, b = a + h, m = (a + b) / 2; Vpfr += p.v0 * p.CA0 * h / 6 * (1 / menosR(a) + 4 / menosR(m) + 1 / menosR(b)); }
  const lev = []; for (let i = 0; i <= 60; i++) { const X = Math.min(0.995, (i / 60) * Math.min(0.99, Xobj + 0.1)); lev.push({ X, y: p.CA0 / menosR(X) }); }
  return { Vcstr, Vpfr, lev };
}

/* ---------- biorreactores ---------- */
export const MICROS = {
  levadura: { nombre: 'Saccharomyces cerevisiae · etanol (anaerobio)', umax: 0.40, Ks: 0.25, Yxs: 0.10, alfa: 4.4, beta: 0.0, kd: 0.01, ms: 0.0, Pmax: 95, aerobio: false, S0: 120, X0: 0.5, producto: 'Etanol', tf: 40 },
  ecoli: { nombre: 'Escherichia coli · biomasa (aerobio)', umax: 0.70, Ks: 0.05, Yxs: 0.50, alfa: 0, beta: 0, kd: 0.02, ms: 0.03, Pmax: 0, aerobio: true, Yxo: 1.0, kLa: 250, S0: 20, X0: 0.1, producto: 'Proteína recombinante', tf: 16 },
  penicillium: { nombre: 'Penicillium chrysogenum · penicilina (no asociado al crecimiento)', umax: 0.09, Ks: 0.15, Yxs: 0.45, alfa: 0, beta: 0.004, kd: 0.005, ms: 0.014, Pmax: 0, aerobio: true, Yxo: 1.1, kLa: 120, S0: 25, X0: 0.5, producto: 'Penicilina', tf: 150 },
  lactobacillus: { nombre: 'Lactobacillus · ácido láctico (anaerobio)', umax: 0.50, Ks: 0.40, Yxs: 0.15, alfa: 2.2, beta: 0.05, kd: 0.01, ms: 0.0, Pmax: 90, aerobio: false, S0: 80, X0: 0.2, producto: 'Ácido láctico', tf: 36 },
};
export const OXI = { Csat: 7.5, Ko: 0.2, Ccrit: 1.0 }; // mg/L
// Estado: [X g/L, S g/L, P g/L, V L, C mg/L de O2]
export function biorreactor(p) {
  const F = p.modo === 'lote' ? 0 : p.F, Sf = p.Sf;
  const der = (t, [X, S, P, V, C]) => {
    let mu = p.umax * S / (p.Ks + S);
    if (p.Pmax > 0) mu *= Math.max(0, 1 - P / p.Pmax);
    if (p.aerobio) mu *= C / (OXI.Ko + C);
    if (p.lag > 0) mu *= 1 - Math.exp(-t / p.lag);
    const D = F / V, sustrato = S > 1e-6 ? 1 : 0;
    const dX = (mu - p.kd) * X - D * X;
    const dS = -(mu / p.Yxs + p.ms * sustrato) * X + D * (Sf - S);
    const dP = (p.alfa * mu + p.beta * sustrato) * X - D * P;
    const dV = p.modo === 'alimentado' ? F : 0;
    const dC = p.aerobio ? p.kLa * (OXI.Csat - C) - 1000 * (mu / p.Yxo) * X : 0;
    return [dX, dS, dP, dV, dC];
  };
  const pasos = Math.min(4000, Math.max(800, Math.round(p.tf * 40)));
  const sim = rk4(der, [p.X0, p.S0, 0, p.V0, p.aerobio ? OXI.Csat : 0], 0, p.tf, pasos);
  return sim.T.map((t, i) => { const [X, S, P, V, C] = sim.Y[i]; return { t, X, S, P, V, C }; });
}
// Quimiostato en estado estacionario en función de la dilución D (sin mantenimiento ni inhibición).
export function quimiostato(p) {
  const pts = [], Dcrit = p.umax * p.Sf / (p.Ks + p.Sf) - p.kd;
  for (let i = 0; i <= 80; i++) {
    const D = Dcrit * 1.05 * i / 80;
    let S = p.Ks * (D + p.kd) / (p.umax - D - p.kd); if (S < 0 || S > p.Sf || D >= Dcrit) S = p.Sf;
    const X = D > 0 ? Math.max(0, D * p.Yxs * (p.Sf - S) / (D + p.kd)) : 0;
    pts.push({ D, S, X, prod: D * X });
  }
  const opt = pts.reduce((a, b) => (b.prod > a.prod ? b : a));
  return { pts, Dcrit, opt };
}
