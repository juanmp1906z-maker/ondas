/* Laboratorio de Ondas · Química: balanceo exacto de ecuaciones, masa molar, estequiometría y cinética/equilibrio. */
const MASAS_TXT = `H 1.008 He 4.0026 Li 6.94 Be 9.0122 B 10.81 C 12.011 N 14.007 O 15.999 F 18.998 Ne 20.180 Na 22.990 Mg 24.305 Al 26.982 Si 28.085 P 30.974 S 32.06 Cl 35.45 Ar 39.948
K 39.098 Ca 40.078 Sc 44.956 Ti 47.867 V 50.942 Cr 51.996 Mn 54.938 Fe 55.845 Co 58.933 Ni 58.693 Cu 63.546 Zn 65.38 Ga 69.723 Ge 72.630 As 74.922 Se 78.971 Br 79.904 Kr 83.798
Rb 85.468 Sr 87.62 Y 88.906 Zr 91.224 Nb 92.906 Mo 95.95 Tc 98 Ru 101.07 Rh 102.91 Pd 106.42 Ag 107.87 Cd 112.41 In 114.82 Sn 118.71 Sb 121.76 Te 127.60 I 126.90 Xe 131.29
Cs 132.91 Ba 137.33 La 138.91 Ce 140.12 Pr 140.91 Nd 144.24 Pm 145 Sm 150.36 Eu 151.96 Gd 157.25 Tb 158.93 Dy 162.50 Ho 164.93 Er 167.26 Tm 168.93 Yb 173.05 Lu 174.97
Hf 178.49 Ta 180.95 W 183.84 Re 186.21 Os 190.23 Ir 192.22 Pt 195.08 Au 196.97 Hg 200.59 Tl 204.38 Pb 207.2 Bi 208.98 Po 209 At 210 Rn 222 Fr 223 Ra 226 Ac 227 Th 232.04 Pa 231.04 U 238.03
Np 237 Pu 244 Am 243 Cm 247 Bk 247 Cf 251 Es 252 Fm 257 Md 258 No 259 Lr 266 Rf 267 Db 268 Sg 269 Bh 270 Hs 277 Mt 278 Ds 281 Rg 282 Cn 285 Nh 286 Fl 289 Mc 290 Lv 293 Ts 294 Og 294`;
export const MASAS = Object.fromEntries(MASAS_TXT.trim().split(/\s+/).reduce((a, v, i, arr) => (i % 2 ? a : [...a, [v, Number(arr[i + 1])]]), []));

/* ---------- análisis de fórmulas ---------- */
// Acepta paréntesis/corchetes, hidratos (CuSO4·5H2O, CuSO4*5H2O) y cargas (Fe^3+, SO4^2-, e^-, e-).
export function analizarFormula(txt) {
  let s = String(txt).trim().replace(/\s+/g, '');
  let carga = 0;
  const mc = s.match(/\^(\d*)([+-])$/);
  if (mc) { carga = (mc[1] ? Number(mc[1]) : 1) * (mc[2] === '+' ? 1 : -1); s = s.slice(0, mc.index); }
  if (s === 'e' || s === 'e-') return { atomos: {}, carga: -1, texto: txt };
  const atomos = {};
  for (const [k, parte] of s.split(/[·*•.]/).entries()) {
    let coef = 1, p = parte;
    const m = p.match(/^(\d+)(.*)$/); if (m && k > 0) { coef = Number(m[1]); p = m[2]; }
    const r = analizarGrupo(p);
    for (const [el, n] of Object.entries(r)) atomos[el] = (atomos[el] || 0) + n * coef;
  }
  if (!Object.keys(atomos).length) throw new Error(`No entiendo la fórmula «${txt}»`);
  return { atomos, carga, texto: txt };
}
function analizarGrupo(s) {
  const pila = [{}]; let i = 0;
  const num = () => { let d = ''; while (i < s.length && /\d/.test(s[i])) d += s[i++]; return d ? Number(d) : 1; };
  while (i < s.length) {
    const c = s[i];
    if ('([{'.includes(c)) { pila.push({}); i++; }
    else if (')]}'.includes(c)) {
      i++; const n = num(); const g = pila.pop(); if (!pila.length) throw new Error('Paréntesis mal cerrados');
      for (const [el, k] of Object.entries(g)) pila[pila.length - 1][el] = (pila[pila.length - 1][el] || 0) + k * n;
    } else if (/[A-Z]/.test(c)) {
      let el = c; i++; while (i < s.length && /[a-z]/.test(s[i])) el += s[i++];
      if (!MASAS[el]) throw new Error(`«${el}» no es un elemento químico`);
      const n = num(); pila[pila.length - 1][el] = (pila[pila.length - 1][el] || 0) + n;
    } else throw new Error(`Carácter inesperado «${c}» en ${s}`);
  }
  if (pila.length !== 1) throw new Error('Paréntesis sin cerrar');
  return pila[0];
}
export const masaMolar = (atomos) => Object.entries(atomos).reduce((s, [el, n]) => s + MASAS[el] * n, 0);

/* ---------- álgebra racional exacta (BigInt) ---------- */
const babs = x => x < 0n ? -x : x;
const bgcd = (a, b) => { a = babs(a); b = babs(b); while (b) [a, b] = [b, a % b]; return a; };
const fr = (n, d = 1n) => { if (d < 0n) { n = -n; d = -d; } const g = bgcd(n, d) || 1n; return [n / g, d / g]; };
const fsub = (a, b) => fr(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const fmul = (a, b) => fr(a[0] * b[0], a[1] * b[1]);
const fdiv = (a, b) => fr(a[0] * b[1], a[1] * b[0]);

/* ---------- balanceo por el método algebraico (espacio nulo de la matriz de átomos) ---------- */
export function balancear(ecuacion) {
  const lados = String(ecuacion).replace(/⇌|<=>|<->|→|->|=>|⟶/g, '=').split('=');
  if (lados.length !== 2) throw new Error('Escribe la ecuación con una flecha o un signo =, por ejemplo: Fe + O2 = Fe2O3');
  const partir = l => l.split(/\s\+\s|(?<=[A-Za-z0-9)\]])\+(?=[A-Z(\[])/).map(x => x.trim()).filter(Boolean)
    .map(x => x.replace(/^\d+\s*(?=[A-Z(\[])/, '')); // quita coeficientes que haya escrito el usuario
  const reac = partir(lados[0]), prod = partir(lados[1]);
  if (!reac.length || !prod.length) throw new Error('Faltan reactivos o productos');
  const especies = [...reac, ...prod].map(analizarFormula);
  const elementos = [...new Set(especies.flatMap(e => Object.keys(e.atomos)))];
  const filas = elementos.map(el => especies.map((e, j) => BigInt((e.atomos[el] || 0) * (j < reac.length ? 1 : -1))));
  if (especies.some(e => e.carga)) filas.push(especies.map((e, j) => BigInt(e.carga * (j < reac.length ? 1 : -1))));
  // eliminación de Gauss-Jordan exacta
  const M = filas.map(f => f.map(v => fr(v)));
  const n = especies.length, pivotes = [];
  let r = 0;
  for (let c = 0; c < n && r < M.length; c++) {
    let p = M.findIndex((f, i) => i >= r && f[c][0] !== 0n); if (p < 0) continue;
    [M[r], M[p]] = [M[p], M[r]];
    const piv = M[r][c]; M[r] = M[r].map(v => fdiv(v, piv));
    for (let i = 0; i < M.length; i++) if (i !== r && M[i][c][0] !== 0n) { const f = M[i][c]; M[i] = M[i].map((v, k) => fsub(v, fmul(f, M[r][k]))); }
    pivotes.push(c); r++;
  }
  const libres = [...Array(n).keys()].filter(c => !pivotes.includes(c));
  if (libres.length === 0) throw new Error('Esta ecuación no se puede balancear: revisa que las fórmulas estén bien escritas.');
  if (libres.length > 1) throw new Error('La ecuación admite varias formas de balanceo independientes (en realidad son varias reacciones combinadas). Escríbelas por separado.');
  const sol = Array(n).fill(null); sol[libres[0]] = fr(1n);
  pivotes.forEach((c, i) => { sol[c] = fr(-M[i][libres[0]][0], M[i][libres[0]][1]); });
  let mcm = 1n; for (const [, d] of sol) mcm = mcm * d / bgcd(mcm, d);
  let ent = sol.map(([a, d]) => a * mcm / d);
  if (ent.every(v => v <= 0n)) ent = ent.map(v => -v);
  if (ent.some(v => v <= 0n)) throw new Error('Con estas sustancias la reacción solo cuadra si alguna cambia de lado. Revisa reactivos y productos.');
  let g = ent.reduce((a, b) => bgcd(a, b)); ent = ent.map(v => Number(v / g));
  return { reac, prod, especies, elementos, coef: ent, nR: reac.length };
}

/* ---------- presentación ---------- */
export const formulaHTML = f => String(f).replace(/\^(\d*[+-])$/, '<sup>$1</sup>').replace(/([A-Za-z)\]])(\d+)/g, '$1<sub>$2</sub>').replace(/[·*•]/g, '·');
export function ecuacionHTML(b) {
  const lado = (arr, off) => arr.map((f, i) => `${b.coef[off + i] > 1 ? `<b class="lab-coef">${b.coef[off + i]}</b>` : ''}${formulaHTML(f)}`).join(' + ');
  return `${lado(b.reac, 0)} <span class="lab-flecha">→</span> ${lado(b.prod, b.nR)}`;
}
export function tipoReaccion(b) {
  const { reac, prod, especies, nR } = b;
  const elems = e => Object.keys(e.atomos);
  const prodsEl = especies.slice(nR);
  if (reac.length >= 1 && especies.slice(0, nR).some(e => elems(e).length === 1 && e.atomos.O && Object.keys(e.atomos).length === 1)
    && prodsEl.some(e => e.atomos.C === 1 && e.atomos.O === 2 && elems(e).length === 2) && prodsEl.some(e => e.atomos.H === 2 && e.atomos.O === 1 && elems(e).length === 2))
    return ['Combustión', 'Un combustible (con C e H) reacciona con O₂ y produce CO₂ y H₂O, liberando energía (exotérmica).'];
  if (reac.length >= 2 && prod.length === 1) return ['Síntesis o combinación', 'Dos o más sustancias se unen para formar un solo producto: A + B → AB.'];
  if (reac.length === 1 && prod.length >= 2) return ['Descomposición', 'Un compuesto se separa en sustancias más simples: AB → A + B. Suele necesitar calor, luz o electricidad.'];
  const simples = arr => arr.filter(e => elems(e).length === 1).length;
  if (reac.length === 2 && prod.length === 2 && simples(especies.slice(0, nR)) === 1 && simples(prodsEl) === 1) return ['Desplazamiento simple', 'Un elemento reemplaza a otro en un compuesto: A + BC → AC + B. Ocurre si A es más activo que B (serie de actividad).'];
  if (reac.length === 2 && prod.length === 2) return ['Doble desplazamiento (metátesis)', 'Dos compuestos intercambian sus iones: AB + CD → AD + CB. Incluye la neutralización ácido-base y las reacciones de precipitación.'];
  return ['Reacción compleja', 'No encaja en un tipo simple; puede ser redox o una combinación de procesos.'];
}

/* ---------- integrador RK4 genérico ---------- */
export function rk4(f, y0, t0, t1, pasos, evento) {
  const h = (t1 - t0) / pasos, T = [t0], Y = [y0.slice()];
  let y = y0.slice(), t = t0;
  for (let i = 0; i < pasos; i++) {
    const k1 = f(t, y), k2 = f(t + h / 2, y.map((v, j) => v + h / 2 * k1[j])), k3 = f(t + h / 2, y.map((v, j) => v + h / 2 * k2[j])), k4 = f(t + h, y.map((v, j) => v + h * k3[j]));
    y = y.map((v, j) => Math.max(0, v + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j])));
    t += h; if (evento) y = evento(t, y, h) || y;
    T.push(t); Y.push(y.slice());
  }
  return { T, Y };
}
