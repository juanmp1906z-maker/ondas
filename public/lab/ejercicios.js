/* Generador de ejercicios de matemática con solución paso a paso.
   Temas del razonamiento numérico de la ULEAM y de la Guía de Matemática del Bachillerato (MinEduc 2023). */
const ent = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const nz = (a, b) => { let v; do v = ent(a, b); while (v === 0); return v; };
const elegir = arr => arr[Math.floor(Math.random() * arr.length)];
const mcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const mcm = (a, b) => a / mcd(a, b) * b;
const sg = v => (v < 0 ? `− ${-v}` : `+ ${v}`);
const terY = c => (c === 1 ? '+ y' : c === -1 ? '− y' : sg(c) + 'y');
const termino = (c, v) => (c === 1 ? v : c === -1 ? `−${v}` : `${c}${v}`);

export const TEMAS = {
  lineal: { nombre: 'Ecuaciones lineales', gen() {
    const x = ent(-9, 12), a = nz(2, 9), c = elegir([0, ent(1, 5)]), b = ent(-20, 20); const d = (a - c) * x + b;
    const lhs = `${termino(a, 'x')} ${sg(b)}`, rhs = c ? `${termino(c, 'x')} ${sg(d)}` : `${d}`;
    return { q: `Resuelve: ${lhs} = ${rhs}`, r: x, pasos: [
      c ? `Pasa los términos con x a la izquierda: ${a}x − ${c}x = ${d} − (${b})` : `Resta ${b} en ambos lados: ${a}x = ${d} − (${b})`,
      `Simplifica: ${a - c}x = ${d - b}`, `Divide entre ${a - c}: x = ${d - b} ÷ ${a - c} = ${x}`, `Comprueba sustituyendo: ${a}(${x}) ${sg(b)} = ${a * x + b} y ${c ? `${c}(${x}) ${sg(d)} = ${c * x + d}` : d}. ✔`] };
  } },
  cuadratica: { nombre: 'Ecuaciones cuadráticas', gen() {
    const r1 = ent(-8, 8), r2 = ent(-8, 8), b = -(r1 + r2), c = r1 * r2, mayor = Math.max(r1, r2);
    const D = b * b - 4 * c;
    return { q: `Resuelve x² ${sg(b)}x ${sg(c)} = 0 y escribe la raíz MAYOR.`, r: mayor, pasos: [
      `Identifica a = 1, b = ${b}, c = ${c}.`, `Discriminante: Δ = b² − 4ac = ${b * b} − ${4 * c} = ${D}${D === 0 ? ' (raíz doble)' : ''}.`,
      `Fórmula general: x = (−b ± √Δ) / 2a = (${-b} ± ${Math.sqrt(D)}) / 2.`, `Raíces: x₁ = ${Math.max(r1, r2)}, x₂ = ${Math.min(r1, r2)}.`,
      `Por factorización: (x ${sg(-r1)})(x ${sg(-r2)}) = 0. Suma de raíces = −b = ${r1 + r2}; producto = c = ${c}.`] };
  } },
  sistema: { nombre: 'Sistemas 2×2', gen() {
    const x = ent(-6, 8), y = ent(-6, 8); let a, b, c, d; do { a = nz(-5, 6); b = nz(-5, 6); c = nz(-5, 6); d = nz(-5, 6); } while (a * d - b * c === 0);
    const e = a * x + b * y, f = c * x + d * y, det = a * d - b * c;
    return { q: `Resuelve el sistema y escribe el valor de x:\n${termino(a, 'x')} ${sg(b).replace(/(\d+)$/, '$1y')} = ${e}\n${termino(c, 'x')} ${sg(d).replace(/(\d+)$/, '$1y')} = ${f}`, r: x, pasos: [
      `Método de Cramer. Determinante del sistema: Δ = (${a})(${d}) − (${b})(${c}) = ${det}.`,
      `Δx = (${e})(${d}) − (${b})(${f}) = ${e * d - b * f}  →  x = Δx/Δ = ${x}.`,
      `Δy = (${a})(${f}) − (${e})(${c}) = ${a * f - e * c}  →  y = Δy/Δ = ${y}.`, `Solución: (x, y) = (${x}, ${y}).`] };
  } },
  porcentaje: { nombre: 'Porcentajes y descuentos', gen() {
    if (Math.random() < 0.5) { const p = elegir([5, 10, 12, 15, 20, 25, 30, 40, 75]), n = ent(4, 40) * 20; const r = p * n / 100;
      return { q: `¿Cuánto es el ${p}% de ${n}?`, r, pasos: [`p% de N = N × p / 100`, `${n} × ${p} / 100 = ${r}`] }; }
    const P = ent(5, 40) * 10, d1 = elegir([10, 20, 25, 30]), d2 = elegir([10, 20, 50]); const r = +(P * (1 - d1 / 100) * (1 - d2 / 100)).toFixed(2);
    return { q: `Un artículo cuesta $${P}. Se aplica un descuento del ${d1}% y luego otro del ${d2}% sobre el nuevo precio. ¿Cuál es el precio final?`, r, pasos: [
      `Primer descuento: queda el ${100 - d1}% → ${P} × ${(1 - d1 / 100).toFixed(2)} = ${(P * (1 - d1 / 100)).toFixed(2)}`,
      `Segundo descuento: queda el ${100 - d2}% → × ${(1 - d2 / 100).toFixed(2)} = ${r}`,
      `Ojo: dos descuentos sucesivos del ${d1}% y ${d2}% NO equivalen al ${d1 + d2}%, sino al ${(100 - (1 - d1 / 100) * (1 - d2 / 100) * 100).toFixed(1)}%.`] };
  } },
  reglatres: { nombre: 'Regla de tres', gen() {
    if (Math.random() < 0.5) { const o = ent(3, 12), d = ent(4, 20), o2 = elegir([2, 3, 4, 6].map(k => o * k).concat([o + 2])); const r = +(o * d / o2).toFixed(2);
      return { q: `${o} obreros construyen un muro en ${d} días. ¿Cuántos días tardarán ${o2} obreros trabajando al mismo ritmo?`, r, pasos: [
        'Más obreros → menos días: es una proporción INVERSA (el producto se mantiene).', `${o} × ${d} = ${o2} × x`, `x = ${o * d} / ${o2} = ${r} días`] }; }
    const a = ent(2, 9), pa = ent(2, 15) * a, b = ent(3, 20); const r = pa / a * b;
    return { q: `Si ${a} cuadernos cuestan $${pa}, ¿cuánto cuestan ${b} cuadernos?`, r, pasos: ['Más cuadernos → más dinero: proporción DIRECTA.', `x = ${pa} × ${b} / ${a} = ${r}`] };
  } },
  progresion: { nombre: 'Sucesiones y progresiones', gen() {
    if (Math.random() < 0.6) { const a1 = ent(-10, 15), d = nz(-6, 9), n = ent(8, 30), r = a1 + (n - 1) * d;
      return { q: `En la progresión aritmética ${a1}, ${a1 + d}, ${a1 + 2 * d}, ${a1 + 3 * d}, … ¿cuál es el término ${n}?`, r, pasos: [`Diferencia común: d = ${d}.`, `Término general: aₙ = a₁ + (n − 1)·d`, `a${n} = ${a1} + (${n} − 1)(${d}) = ${r}`] }; }
    const a1 = ent(1, 5), q = elegir([2, 3]), n = ent(4, 7), r = a1 * q ** (n - 1);
    return { q: `En la progresión geométrica ${a1}, ${a1 * q}, ${a1 * q * q}, … ¿cuál es el término ${n}?`, r, pasos: [`Razón: r = ${q}.`, 'aₙ = a₁ · r^(n−1)', `a${n} = ${a1} · ${q}^${n - 1} = ${r}`] };
  } },
  mcmmcd: { nombre: 'MCM y MCD', gen() {
    const a = ent(2, 12) * elegir([2, 3, 4, 5, 6]), b = ent(2, 12) * elegir([2, 3, 4, 5, 6]), m = mcm(a, b);
    return { q: `Un bus pasa cada ${a} minutos y otro cada ${b} minutos. Si acaban de pasar juntos, ¿dentro de cuántos minutos volverán a coincidir?`, r: m, pasos: [
      'Se busca el primer múltiplo común: el MÍNIMO COMÚN MÚLTIPLO.', `MCD(${a}, ${b}) = ${mcd(a, b)} (algoritmo de Euclides).`, `MCM = a·b / MCD = ${a * b} / ${mcd(a, b)} = ${m} minutos.`] };
  } },
  fracciones: { nombre: 'Fracciones', gen() {
    const a = ent(1, 9), b = ent(2, 9), c = ent(1, 9), d = ent(2, 9), op = elegir(['+', '−', '×', '÷']);
    let n, m; if (op === '+') { n = a * d + c * b; m = b * d; } else if (op === '−') { n = a * d - c * b; m = b * d; } else if (op === '×') { n = a * c; m = b * d; } else { n = a * d; m = b * c; }
    const g = mcd(n, m) || 1; const N = n / g, M = m / g;
    return { q: `Calcula ${a}/${b} ${op} ${c}/${d} (puedes responder como fracción, por ejemplo 7/12).`, r: N / M, rtxt: M === 1 ? `${N}` : `${N}/${M}`, pasos: [
      op === '+' || op === '−' ? `Común denominador: (${a}·${d} ${op} ${c}·${b}) / (${b}·${d}) = ${n}/${m}` : op === '×' ? `Multiplica numeradores y denominadores: ${n}/${m}` : `Dividir es multiplicar por el inverso: ${a}/${b} × ${d}/${c} = ${n}/${m}`,
      `Simplifica dividiendo entre ${g}: ${M === 1 ? N : `${N}/${M}`}`] };
  } },
  probabilidad: { nombre: 'Probabilidad', gen() {
    const r = ent(2, 8), v = ent(2, 8), az = ent(1, 6), t = r + v + az, col = elegir([['roja', r], ['verde', v], ['azul', az]]); const g = mcd(col[1], t);
    return { q: `Una urna tiene ${r} bolas rojas, ${v} verdes y ${az} azules. Si se saca una al azar, ¿cuál es la probabilidad de que sea ${col[0]}? (responde como fracción o decimal)`, r: col[1] / t, rtxt: `${col[1] / g}/${t / g}`, pasos: [
      'Regla de Laplace: P = casos favorables / casos posibles.', `Casos posibles: ${r} + ${v} + ${az} = ${t}. Favorables: ${col[1]}.`, `P = ${col[1]}/${t} = ${col[1] / g}/${t / g} ≈ ${(col[1] / t).toFixed(3)}`] };
  } },
  movimiento: { nombre: 'Velocidad, tiempo y distancia', gen() {
    const v1 = ent(4, 12) * 10, v2 = ent(4, 12) * 10, t = elegir([1.5, 2, 2.5, 3, 4]), D = (v1 + v2) * t;
    return { q: `Dos autos parten al mismo tiempo de ciudades separadas ${D} km y van uno hacia el otro a ${v1} km/h y ${v2} km/h. ¿En cuántas horas se encuentran?`, r: t, pasos: [
      'Cuando se acercan, sus velocidades se SUMAN (velocidad relativa).', `v = ${v1} + ${v2} = ${v1 + v2} km/h`, `t = d / v = ${D} / ${v1 + v2} = ${t} h`] };
  } },
  edades: { nombre: 'Problemas de edades', gen() {
    const h = ent(4, 15), k = elegir([2, 3, 4]), p = h * k, n = ent(2, 10), r = p + n;
    return { q: `Un padre tiene ${k} veces la edad de su hijo. Si el hijo tiene ${h} años, ¿cuántos años tendrá el padre dentro de ${n} años?`, r, pasos: [`Edad actual del padre: ${k} × ${h} = ${p}.`, `Dentro de ${n} años: ${p} + ${n} = ${r}.`] };
  } },
};
// Interpreta la respuesta del estudiante: número, fracción a/b o porcentaje.
export function leerRespuesta(txt) {
  const s = String(txt).trim().replace(',', '.').replace(/[$\s]/g, '');
  const f = s.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/); if (f) return Number(f[1]) / Number(f[2]);
  if (/%$/.test(s)) return Number(s.slice(0, -1)) / 100;
  return s === '' ? NaN : Number(s);
}
