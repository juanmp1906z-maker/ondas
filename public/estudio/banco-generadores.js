/* Generadores de preguntas numéricas — Contenido original de Ondas.
   Cada función crea una pregunta nueva con datos al azar: { p, o: [correcta, distractores…], e }.
   Así los temas de cálculo tienen un banco prácticamente ilimitado y cada intento trae ejercicios distintos. */
(function () {
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  const fact = n => (n <= 1 ? 1 : n * fact(n - 1));
  const P = (n, r) => fact(n) / fact(n - r);
  const C = (n, r) => fact(n) / (fact(r) * fact(n - r));
  // Número con coma decimal y sin ceros sobrantes.
  const N = (x, d = 2) => {
    const v = Math.round(x * 10 ** d) / 10 ** d;
    return String(Object.is(v, -0) ? 0 : v).replace('.', ',');
  };
  const frac = (a, b) => { if (b < 0) { a = -a; b = -b; } const g = mcd(a, b) || 1; a /= g; b /= g; return b === 1 ? String(a) : `${a}/${b}`; };
  // Opciones: correcta primero, distractores únicos; si faltan, se rellenan con valores cercanos.
  function op(correcta, distractores, fmt = N, paso = 1) {
    if (typeof correcta !== 'number') fmt = String;
    const c = fmt(correcta), vistos = new Set([c]), o = [c];
    for (const d of distractores) { const s = fmt(d); if (!vistos.has(s) && o.length < 4 && !/NaN|Infinity/.test(s)) { vistos.add(s); o.push(s); } }
    for (let k = 1; typeof correcta === 'number' && o.length < 4 && k < 50; k++) for (const d of [correcta + k * paso, correcta - k * paso]) {
      const s = fmt(d); if (o.length < 4 && !vistos.has(s)) { vistos.add(s); o.push(s); }
    }
    return o;
  }
  const Q = (p, o, e) => ({ p, o, e });
  // Polinomio legible: pol([[2,'x²'],[-1,'x'],[3,'']]) → "2x² − x + 3".
  const pol = ts => { let out = ''; for (const [c, v] of ts) { if (!c) continue; const a = Math.abs(c), sg = c < 0 ? '−' : '+'; const t = (a === 1 && v ? '' : N(a)) + v; out += out ? ` ${sg} ${t}` : (c < 0 ? '−' : '') + t; } return out || '0'; };
  const nombres = ['Ana', 'Luis', 'María', 'Pedro', 'Sofía', 'Carlos', 'Valeria', 'Diego', 'Camila', 'José'];
  const cosas = ['cuadernos', 'lápices', 'camisetas', 'libros', 'mochilas', 'botellas de agua'];

  const G = {};

  // ---------- Razonamiento numérico ----------
  G['rn-01'] = [
    () => { const a = R(2, 20), b = R(2, 9), c = R(2, 9), e = R(2, 6), d = e * R(2, 9); const v = a + b * c - d / e;
      return Q(`Calcula: ${a} + ${b} × ${c} − ${d} ÷ ${e}`, op(v, [(a + b) * c - d / e, (a + b * c - d) / e, a + b * (c - d / e)]),
        `Primero multiplicaciones y divisiones: ${b}×${c} = ${b * c} y ${d}÷${e} = ${d / e}. Luego sumas y restas: ${a} + ${b * c} − ${d / e} = **${v}**.`); },
    () => { const a = R(2, 5), b = R(a + 1, 8), k = R(5, 30), T = (a + b) * k; if (mcd(a, b) > 1) return null; const n1 = pick(nombres), n2 = pick(nombres.filter(x => x !== n1));
      return Q(`${n1} y ${n2} se reparten $${T} en proporción ${a}:${b}. ¿Cuánto recibe ${n2}?`, op(b * k, [a * k, T / 2, T - a], N, k),
        `Partes totales: ${a}+${b} = ${a + b}. Cada parte vale ${T}÷${a + b} = ${k}. ${n2} recibe ${b}×${k} = **$${b * k}**.`); },
    () => { const b = pick([3, 4, 5, 6, 8]), a = R(1, b - 1), T = b * R(4, 15); if (mcd(a, b) !== 1) return null; const m = T * a / b;
      return Q(`En un curso de ${T} estudiantes, ${a}/${b} son mujeres. ¿Cuántos son hombres?`, op(T - m, [m, T / b, T - T / b]),
        `Mujeres: ${a}/${b} de ${T} = ${m}. Hombres: ${T} − ${m} = **${T - m}**.`); },
    () => { const a = pick([2, 3, 4, 5]), b = pick([2, 3, 4, 5]), q = R(2, 12) * 10; const x = q * a * b / ((a - 1) * (b - 1)); if (!Number.isInteger(x)) return null;
      return Q(`${pick(nombres)} gastó 1/${a} de su dinero y luego 1/${b} de lo que le quedaba. Si aún tiene $${q}, ¿cuánto tenía al inicio?`, op(x, [q * a, q * b, q + q / a], N, 10),
        `Le queda (${a - 1}/${a})·(${b - 1}/${b}) = ${frac((a - 1) * (b - 1), a * b)} del total. Total = ${q} ÷ ${frac((a - 1) * (b - 1), a * b)} = **$${x}**.`); },
    () => { const b = R(2, 9), d = R(2, 9), a = R(1, b - 1), c = R(1, d - 1); if (b === d || mcd(a, b) > 1 || mcd(c, d) > 1) return null;
      return Q(`¿Cuánto es ${a}/${b} + ${c}/${d}?`, op(frac(a * d + c * b, b * d), [frac(a + c, b + d), frac(a * c, b * d), frac(a * d + c * b, b + d)], String),
        `Común denominador ${b * d}: (${a}·${d} + ${c}·${b})/${b * d} = ${a * d + c * b}/${b * d} = **${frac(a * d + c * b, b * d)}**.`); },
    () => { const b = pick([2, 3, 4, 5]), d = pick([2, 3, 4, 5]), n = b * d * R(2, 10);
      return Q(`¿Cuánto es la mitad de 1/${b} de ${n}?`, op(n / b / 2, [n / b, n / 2, n / (b + 2)]), `1/${b} de ${n} = ${n / b}; la mitad de eso es **${n / b / 2}**.`); },
    () => { const n = R(3, 9), p = R(3, 12), t = n * p * R(2, 6) + R(1, n - 1); const r = t % n, c = Math.floor(t / n); const cosa = pick(cosas);
      return Q(`Se reparten ${t} ${cosa} en partes iguales entre ${n} personas. ¿Cuántos sobran?`, op(r, [c, n - r, r + 1]),
        `${t} ÷ ${n} = ${c} para cada uno, con residuo **${r}**.`); },
    () => { const a = R(2, 9), b = R(2, 9), c = R(2, 6); const v = (a + b) ** 2 / c; if (!Number.isInteger(v)) return null;
      return Q(`Calcula: (${a} + ${b})² ÷ ${c}`, op(v, [(a * a + b * b) / c, a + b ** 2 / c, (a + b) * 2 / c].filter(Number.isInteger)),
        `Primero el paréntesis: ${a + b}; luego la potencia: ${(a + b) ** 2}; luego la división: **${v}**.`); },
  ];

  G['rn-02'] = [
    () => { const p = pick([5, 10, 12, 15, 20, 25, 30, 35, 40, 45, 60, 75]), n = R(2, 40) * 20; const v = p * n / 100;
      return Q(`¿Cuánto es el ${p}% de ${n}?`, op(v, [n / p, v * 10, n - v], N), `${p}% de ${n} = ${n} × ${p}/100 = **${N(v)}**.`); },
    () => { const p = pick([10, 15, 20, 25, 30, 40]), x = R(4, 40) * 10; const f = x * (100 - p) / 100;
      return Q(`Un artículo cuesta $${x} y tiene ${p}% de descuento. ¿Cuánto se paga?`, op(f, [x * p / 100, x - p, x * (100 + p) / 100], N),
        `Se paga el ${100 - p}%: ${x} × ${N((100 - p) / 100)} = **$${N(f)}**.`); },
    () => { const a = pick([10, 20, 30, 50]), b = pick([10, 20, 25, 50]); const t = ((1 + a / 100) * (1 + b / 100) - 1) * 100;
      return Q(`Un precio sube ${a}% y luego sube ${b}% más. ¿Cuál es el aumento total?`, op(t, [a + b, a * b / 100, t - 5], v => N(v) + '%'),
        `Factores: ${N(1 + a / 100)} × ${N(1 + b / 100)} = ${N(1 + t / 100, 4)}. Aumento total: **${N(t)}%** (no es ${a + b}%, porque el segundo aumento se aplica sobre el precio ya aumentado).`); },
    () => { const p = pick([10, 20, 25, 40, 50]), x = R(2, 30) * 20; const pag = x * (100 - p) / 100;
      return Q(`Tras un descuento del ${p}%, ${pick(nombres)} pagó $${N(pag)}. ¿Cuál era el precio original?`, op(x, [pag * (1 + p / 100), pag + p, pag * p / 100], N, 10),
        `Pagó el ${100 - p}% del precio: original = ${N(pag)} ÷ ${N((100 - p) / 100)} = **$${x}**.`); },
    () => { const b = pick([20, 25, 40, 50, 80, 200, 250, 400, 500]), p = pick([5, 10, 15, 20, 30, 40, 60, 75]); const a = b * p / 100; if (!Number.isInteger(a)) return null;
      return Q(`¿Qué porcentaje es ${a} de ${b}?`, op(p, [b / a, 100 - p, p * 2], v => N(v) + '%'), `${a}/${b} × 100 = **${p}%**.`); },
    () => { const p = pick([10, 20, 30, 40, 50]); const t = (1 + p / 100) * (1 - p / 100) * 100 - 100;
      return Q(`Un producto sube ${p}% y después baja ${p}%. Respecto al precio inicial, el precio final:`, op(`Baja ${N(-t)}%`, ['Queda igual', `Sube ${N(-t)}%`, `Baja ${2 * p}%`]),
        `(1 + ${N(p / 100)})(1 − ${N(p / 100)}) = ${N(1 - (p / 100) ** 2, 4)}: **baja ${N(-t)}%**. El descuento se calcula sobre un precio mayor.`); },
    () => { const v1 = R(5, 40) * 10, p = pick([10, 20, 25, 50, 60]); const v2 = v1 * (100 + p) / 100;
      return Q(`La población de un pueblo pasó de ${v1} a ${N(v2)} habitantes. ¿En qué porcentaje aumentó?`, op(p, [v2 / v1 * 100, (v2 - v1) / v2 * 100, p / 2], v => N(v) + '%'),
        `Aumento = ${N(v2 - v1)}; ${N(v2 - v1)}/${v1} × 100 = **${p}%**.`); },
    () => { const s = R(4, 12) * 100, p = pick([8, 10, 12, 15]); const i = s * p / 100;
      return Q(`Un vendedor gana $${s} más una comisión del ${p}% sobre ventas de $${s * 5}. ¿Cuánto cobra en total?`, op(s + s * 5 * p / 100, [s + i, s * 5 * p / 100, s * (1 + p / 100)], N),
        `Comisión: ${p}% de ${s * 5} = ${N(s * 5 * p / 100)}. Total: ${s} + ${N(s * 5 * p / 100)} = **$${N(s + s * 5 * p / 100)}**.`); },
  ];

  G['rn-03'] = [
    () => { const x = R(2, 9), y = x * R(2, 6) * 5 / 5, z = R(2, 15); const u = y / x; const cosa = pick(cosas);
      return Q(`Si ${x} ${cosa} cuestan $${y}, ¿cuánto cuestan ${z}?`, op(u * z, [y * z / (x + 1), y + z, x * z], N),
        `Regla de tres directa: cada uno cuesta ${y}/${x} = ${N(u)}; ${z} cuestan ${N(u)} × ${z} = **$${N(u * z)}**.`); },
    () => { const n = R(3, 12), t = R(4, 30), m = pick([2, 3, 4, 5, 6, 8, 10, 12, 15, 20].filter(v => v !== n && (n * t) % v === 0)); if (!m) return null;
      return Q(`${n} obreros hacen una obra en ${t} días. ¿En cuántos días la harían ${m} obreros?`, op(n * t / m, [t * m / n, t + n - m, n * m / t].map(v => Math.round(v * 100) / 100), N),
        `Regla de tres inversa (más obreros, menos días): ${n} × ${t} = ${m} × x → x = **${N(n * t / m)}** días.`); },
    () => { const a = R(4, 10), h = R(6, 10), d = R(10, 30), b = R(4, 12), h2 = R(5, 10); const x = a * h * d / (b * h2); if (!Number.isInteger(x)) return null;
      return Q(`${a} obreros, trabajando ${h} horas diarias, terminan una obra en ${d} días. ¿Cuántos días tardarían ${b} obreros trabajando ${h2} horas diarias?`, op(x, [d * b * h2 / (a * h), d * b / a, d * h / h2].map(Math.round)),
        `Ambas magnitudes son inversas a los días: x = ${d} × (${a}/${b}) × (${h}/${h2}) = **${x}** días.`); },
    () => { const E = pick([50000, 100000, 200000, 250000, 500000]), cm = R(2, 20); const km = cm * E / 100000;
      return Q(`En un mapa a escala 1:${E.toLocaleString('es')}, dos ciudades están a ${cm} cm. ¿Cuál es la distancia real?`, op(km, [km * 10, km / 10, cm * E / 1000], v => N(v) + ' km'),
        `${cm} cm × ${E.toLocaleString('es')} = ${(cm * E).toLocaleString('es')} cm = **${N(km)} km** (1 km = 100 000 cm).`); },
    () => { const v = pick([40, 50, 60, 80, 90, 100, 120]), t = R(2, 6), v2 = pick([40, 60, 80, 100, 120, 150].filter(x => x !== v && (v * t * 60) % x === 0)); if (!v2) return null; const t2 = v * t / v2;
      return Q(`A ${v} km/h un viaje dura ${t} horas. ¿Cuánto duraría a ${v2} km/h?`, op(t2, [t * v2 / v, t + (v - v2) / 10, v2 / v], x => N(x) + ' h'),
        `Velocidad y tiempo son inversas: ${v} × ${t} = ${v2} × x → x = **${N(t2)} h**.`); },
    () => { const g = R(2, 8), lit = g * R(3, 10), g2 = R(2, 12);
      return Q(`Para ${g} personas se necesitan ${lit} litros de agua al día. ¿Cuántos litros se necesitan para ${g2} personas?`, op(lit / g * g2, [lit * g / g2, lit + g2 - g, lit * g2], N),
        `Directa: ${lit}/${g} = ${N(lit / g)} L por persona × ${g2} = **${N(lit / g * g2)} L**.`); },
    () => { const c = R(2, 6), h = R(3, 8), p = R(2, 6) * c * h, c2 = R(2, 8), h2 = R(2, 9); const x = p / (c * h) * c2 * h2;
      return Q(`${c} máquinas producen ${p} piezas en ${h} horas. ¿Cuántas piezas producen ${c2} máquinas en ${h2} horas?`, op(x, [p * c2 / c, p * h2 / h, p / (c2 * h2)].map(Math.round)),
        `Ambas son directas: x = ${p} × (${c2}/${c}) × (${h2}/${h}) = **${x}** piezas.`); },
  ];

  G['rn-04'] = [
    () => { const a = R(2, 9), x = R(-10, 15), b = R(-20, 20); const c = a * x + b; if (!b) return null;
      return Q(`Resuelve: ${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${c}`, op(x, [(c + b) / a, c / a - b, (c - b) * a].map(v => Math.round(v * 100) / 100), N),
        `${a}x = ${c} ${b < 0 ? '+' : '−'} ${Math.abs(b)} = ${c - b} → x = ${c - b}/${a} = **${x}**.`); },
    () => { const k = pick([3, 4, 5]), n = R(5, 40); const s = k * n + k * (k - 1) / 2;
      return Q(`La suma de ${k} números enteros consecutivos es ${s}. ¿Cuál es el mayor?`, op(n + k - 1, [n, n + k, s / k]),
        `n + (n+1) + … = ${k}n + ${k * (k - 1) / 2} = ${s} → n = ${n}. El mayor es **${n + k - 1}**.`); },
    () => { const h = R(4, 12), k = pick([3, 4, 5]), a = R(4, 20); const p = k * h; const m = (p + a) / (h + a); if (!Number.isInteger(m) || m < 2) return null;
      return Q(`Un padre tiene ${k} veces la edad de su hijo. Dentro de ${a} años tendrá el ${m === 2 ? 'doble' : m === 3 ? 'triple' : m + ' veces'} de la edad del hijo. ¿Qué edad tiene hoy el hijo?`, op(h, [p, h + a, p - a]),
        `Hijo = x, padre = ${k}x. ${k}x + ${a} = ${m}(x + ${a}) → ${k - m === 1 ? '' : k - m}x = ${m * a - a} → x = **${h}** años.`); },
    () => { const x = R(2, 20), b = R(3, 30); const c = 2 * x + b;
      return Q(`El doble de un número aumentado en ${b} es ${c}. ¿Cuál es el número?`, op(x, [(c + b) / 2, c / 2, 2 * (c - b)].map(v => Math.round(v * 10) / 10), N),
        `2x + ${b} = ${c} → 2x = ${c - b} → x = **${x}**.`); },
    () => { const a = R(2, 6), c = R(2, 6), x = R(-6, 12), b = R(1, 8); if (a === c) return null; const d = (a * (x + b) - c * x) / -c; if (!Number.isInteger(d)) return null;
      return Q(`Resuelve: ${a}(x + ${b}) = ${c}(x ${d < 0 ? '+' : '−'} ${Math.abs(d)})`, op(x, [-x, x + b, (a * b) / (a - c)].map(v => Math.round(v * 100) / 100), N),
        `${a}x + ${a * b} = ${c}x ${d < 0 ? '+' : '−'} ${Math.abs(c * d)} → ${a - c}x = ${-c * d - a * b} → x = **${x}**.`); },
    () => { const p1 = R(2, 6), p2 = p1 + R(2, 6), n = R(10, 40), x = R(2, n - 2); const tot = p1 * x + p2 * (n - x);
      return Q(`Se compraron ${n} entradas, unas de $${p1} y otras de $${p2}, y se pagó $${tot}. ¿Cuántas entradas de $${p1} se compraron?`, op(x, [n - x, Math.round(tot / p2), Math.round(tot / (p1 + p2))]),
        `x entradas de $${p1}: ${p1}x + ${p2}(${n} − x) = ${tot} → ${p2 - p1}x = ${p2 * n - tot} → x = **${x}**.`); },
    () => { const x = R(3, 20), k = pick([2, 3, 4]), b = R(1, 15);
      return Q(`Si a un número le restas ${b} y el resultado lo multiplicas por ${k}, obtienes ${k * (x - b)}. ¿Cuál es el número?`, op(x, [k * (x - b) / k - b, x - b, k * x - b]),
        `${k}(x − ${b}) = ${k * (x - b)} → x − ${b} = ${x - b} → x = **${x}**.`); },
  ];

  G['rn-05'] = [
    () => { const ab = R(3, 20), a = ab + R(5, 30), b = ab + R(5, 30);
      return Q(`n(A) = ${a}, n(B) = ${b} y n(A ∩ B) = ${ab}. ¿Cuánto es n(A ∪ B)?`, op(a + b - ab, [a + b, a + b - 2 * ab, a + b + ab]),
        `n(A∪B) = n(A) + n(B) − n(A∩B) = ${a} + ${b} − ${ab} = **${a + b - ab}**.`); },
    () => { const ab = R(3, 15), sa = R(5, 25), sb = R(5, 25), ni = R(0, 10); const T = ab + sa + sb + ni; const [x, y] = pick([['fútbol', 'básquet'], ['inglés', 'francés'], ['café', 'té'], ['Matemática', 'Química']]);
      return Q(`De ${T} personas encuestadas, ${sa + ab} prefieren ${x}, ${sb + ab} prefieren ${y} y ${ni} ninguno de los dos. ¿Cuántas prefieren ambos?`, op(ab, [sa + sb + ab + ni - T + 2 * ab, T - ni, sa]),
        `Al menos uno: ${T} − ${ni} = ${T - ni}. Ambos = ${sa + ab} + ${sb + ab} − ${T - ni} = **${ab}**.`); },
    () => { const ab = R(3, 15), sa = R(5, 25), sb = R(5, 25); const [x, y] = pick([['Biología', 'Química'], ['natación', 'atletismo'], ['guitarra', 'piano']]);
      return Q(`En un grupo, ${sa + ab} estudian ${x}, ${sb + ab} estudian ${y} y ${ab} estudian ambas. ¿Cuántos estudian solo ${x}?`, op(sa, [sa + ab, sa + sb, ab]),
        `Solo ${x} = ${sa + ab} − ${ab} = **${sa}**.`); },
    () => { const U = [...Array(10)].map((_, i) => i + 1); const A = U.filter(() => Math.random() < 0.5), B = U.filter(() => Math.random() < 0.5); if (A.length < 3 || B.length < 3) return null; const I = A.filter(v => B.includes(v));
      return Q(`Si A = {${A.join(', ')}} y B = {${B.join(', ')}}, ¿cuántos elementos tiene A ∩ B?`, op(I.length, [A.length + B.length - I.length, A.length - I.length, B.length]),
        `A ∩ B son los elementos comunes: {${I.join(', ') || '∅'}}, es decir **${I.length}**.`); },
    () => { const U = [...Array(10)].map((_, i) => i + 1); const A = U.filter(() => Math.random() < 0.5), B = U.filter(() => Math.random() < 0.5); if (A.length < 3 || B.length < 2) return null; const D = A.filter(v => !B.includes(v));
      return Q(`Si A = {${A.join(', ')}} y B = {${B.join(', ')}}, ¿cuántos elementos tiene A − B?`, op(D.length, [B.filter(v => !A.includes(v)).length, A.length, A.length - B.length].filter(v => v >= 0)),
        `A − B son los de A que no están en B: {${D.join(', ') || '∅'}}, es decir **${D.length}**.`); },
    () => { const T = R(40, 120), a = R(10, T - 10);
      return Q(`En un universo de ${T} elementos, el conjunto A tiene ${a}. ¿Cuántos elementos tiene el complemento de A?`, op(T - a, [a, T, T + a]), `n(A') = ${T} − ${a} = **${T - a}**.`); },
    () => { const n = R(2, 6);
      return Q(`¿Cuántos subconjuntos tiene un conjunto de ${n} elementos?`, op(2 ** n, [2 * n, n * n, 2 ** n - 1]), `Un conjunto de n elementos tiene 2ⁿ subconjuntos: 2^${n} = **${2 ** n}** (incluye ∅ y el propio conjunto).`); },
  ];

  G['rn-06'] = [
    () => { const r = R(1, 10), b = R(1, 10), v = R(0, 6); const T = r + b + v; const col = pick([['roja', r], ['azul', b]]); const pl = (n, s1, s2) => `${n} ${n === 1 ? s1 : s2}`;
      return Q(`Una bolsa tiene ${pl(r, 'bola roja', 'bolas rojas')}, ${pl(b, 'azul', 'azules')}${v ? ` y ${pl(v, 'verde', 'verdes')}` : ''}. Al sacar una al azar, ¿cuál es la probabilidad de que sea ${col[0]}?`, op(frac(col[1], T), [frac(col[1], T - col[1] || 1), frac(1, T), frac(T - col[1], T)]),
        `Casos favorables ${col[1]} / casos posibles ${T} = **${frac(col[1], T)}**.`); },
    () => { const s = R(2, 12); let f = 0; for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) if (i + j === s) f++;
      return Q(`Se lanzan dos dados. ¿Cuál es la probabilidad de que la suma sea ${s}?`, op(frac(f, 36), [frac(1, 6), frac(f, 12), frac(1, 36), frac(f + 1, 36)]),
        `Hay 36 resultados posibles y ${f} dan suma ${s}: **${frac(f, 36)}**.`); },
    () => { const n = pick([2, 3, 4]), k = R(0, n);
      return Q(`Se lanzan ${n} monedas. ¿Cuál es la probabilidad de obtener exactamente ${k} cara${k === 1 ? '' : 's'}?`, op(frac(C(n, k), 2 ** n), [frac(1, 2 ** n), frac(k, n), frac(1, 2)]),
        `Resultados posibles 2^${n} = ${2 ** n}; formas de elegir ${k} caras: C(${n},${k}) = ${C(n, k)}. P = **${frac(C(n, k), 2 ** n)}**.`); },
    () => { const r = R(2, 8), b = R(2, 8), T = r + b;
      return Q(`Una caja tiene ${r} fichas rojas y ${b} negras. Se sacan dos **sin reemplazo**. ¿Probabilidad de que ambas sean rojas?`, op(frac(r * (r - 1), T * (T - 1)), [frac(r * r, T * T), frac(r, T), frac(r - 1, T - 1)]),
        `P = (${r}/${T}) × (${r - 1}/${T - 1}) = **${frac(r * (r - 1), T * (T - 1))}**: la segunda extracción tiene una roja menos y una ficha menos.`); },
    () => { const r = R(2, 8), b = R(2, 8), T = r + b;
      return Q(`Una caja tiene ${r} fichas rojas y ${b} negras. Se saca una, se devuelve y se saca otra (**con reemplazo**). ¿Probabilidad de que ambas sean negras?`, op(frac(b * b, T * T), [frac(b * (b - 1), T * (T - 1)), frac(b, T), frac(2 * b, T)]),
        `Sucesos independientes: (${b}/${T})² = **${frac(b * b, T * T)}**.`); },
    () => { const [txt, f] = pick([['un as', 4], ['un corazón', 13], ['una figura (J, Q o K)', 12], ['una carta roja', 26], ['el rey de espadas', 1], ['un número par del 2 al 10', 20]]);
      return Q(`De una baraja inglesa de 52 cartas se extrae una. ¿Cuál es la probabilidad de sacar ${txt}?`, op(frac(f, 52), [frac(1, f), frac(f, 48), frac(1, 52), frac(1, 4)]), `${f} cartas favorables de 52: **${frac(f, 52)}**.`); },
    () => { const a = R(1, 9), b = R(a + 1, 12);
      return Q(`Si la probabilidad de que llueva mañana es ${frac(a, b)}, ¿cuál es la probabilidad de que no llueva?`, op(frac(b - a, b), [frac(a, b - a), frac(1, b), frac(b, a + b)]), `Suceso complementario: 1 − ${frac(a, b)} = **${frac(b - a, b)}**.`); },
  ];

  G['rn-07'] = [
    () => { const a = R(-10, 30), d = pick([-7, -5, -4, -3, 2, 3, 4, 5, 6, 7, 9, 11]); const s = [0, 1, 2, 3, 4].map(i => a + i * d);
      return Q(`¿Qué número sigue? ${s.join(', ')}, …`, op(a + 5 * d, [a + 5 * d + 1, a + 4 * d + 2 * d, a + 6 * d].filter(v => v !== a + 5 * d)),
        `Progresión aritmética: se suma ${d} cada vez. ${s[4]} ${d < 0 ? '−' : '+'} ${Math.abs(d)} = **${a + 5 * d}**.`); },
    () => { const a = R(1, 5), r = pick([2, 3, -2, 4]); const s = [0, 1, 2, 3].map(i => a * r ** i);
      return Q(`¿Qué número sigue? ${s.join(', ')}, …`, op(a * r ** 4, [a * r ** 3 + (s[3] - s[2]), a * r ** 4 * -1, a * r ** 3 * 2]),
        `Progresión geométrica: cada término se multiplica por ${r}. ${s[3]} × ${r} = **${a * r ** 4}**.`); },
    () => { const k = R(-3, 5), b = R(1, 4); const s = [0, 1, 2, 3, 4].map(i => (b + i) ** 2 + k);
      return Q(`¿Qué número sigue? ${s.join(', ')}, …`, op((b + 5) ** 2 + k, [(b + 5) ** 2 + k + 2, s[4] + (s[4] - s[3]), (b + 6) ** 2 + k]),
        `Son cuadrados${k ? ` ${k > 0 ? 'más' : 'menos'} ${Math.abs(k)}` : ''}: ${b}², ${b + 1}², … El siguiente es ${b + 5}²${k ? (k > 0 ? ' + ' : ' − ') + Math.abs(k) : ''} = **${(b + 5) ** 2 + k}**.`); },
    () => { const a = R(1, 20), d = R(1, 5), inc = R(1, 3); const s = [a]; for (let i = 0; i < 4; i++) s.push(s[i] + d + inc * i);
      return Q(`¿Qué número sigue? ${s.join(', ')}, …`, op(s[4] + d + inc * 4, [s[4] + d + inc * 3, s[4] + d + inc * 5, s[4] + d]),
        `Las diferencias crecen de ${inc} en ${inc}: ${d}, ${d + inc}, ${d + 2 * inc}, ${d + 3 * inc}, la siguiente es ${d + 4 * inc}. ${s[4]} + ${d + 4 * inc} = **${s[4] + d + inc * 4}**.`); },
    () => { const a = R(1, 10), d1 = R(2, 5), b = R(20, 40), d2 = R(1, 4); const s = [a, b, a + d1, b - d2, a + 2 * d1, b - 2 * d2];
      return Q(`¿Qué número sigue? ${s.join(', ')}, …`, op(a + 3 * d1, [b - 3 * d2, a + 2 * d1 + d2, a + 4 * d1]),
        `Son dos series intercaladas: ${a}, ${a + d1}, ${a + 2 * d1} (suma ${d1}) y ${b}, ${b - d2}, ${b - 2 * d2} (resta ${d2}). Toca la primera: **${a + 3 * d1}**.`); },
    () => { const a = R(1, 5), b = R(1, 6); const s = [a, b]; for (let i = 2; i < 7; i++) s.push(s[i - 1] + s[i - 2]);
      return Q(`¿Qué número sigue? ${s.slice(0, 6).join(', ')}, …`, op(s[6], [s[5] + (s[5] - s[4]), s[5] * 2, s[6] + 1]),
        `Cada término es la suma de los dos anteriores (tipo Fibonacci): ${s[4]} + ${s[5]} = **${s[6]}**.`); },
    () => { const m = pick([2, 3]), k = pick([1, 2, -1]); const s = [R(1, 4)]; for (let i = 0; i < 4; i++) s.push(s[i] * m + k);
      return Q(`¿Qué número sigue? ${s.join(', ')}, …`, op(s[4] * m + k, [s[4] * m, s[4] + (s[4] - s[3]), s[4] * m + 2 * k + 1]),
        `Regla: multiplicar por ${m} y ${k > 0 ? 'sumar' : 'restar'} ${Math.abs(k)}. ${s[4]} × ${m} ${k > 0 ? '+' : '−'} ${Math.abs(k)} = **${s[4] * m + k}**.`); },
  ];

  // ---------- Matemática ----------
  const sup = n => String(n).split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'['0123456789'.indexOf(c)] || (c === '-' ? '⁻' : c)).join('');
  G['mat-01'] = [
    () => { const b = pick(['a', 'x', 'm']), m = R(2, 9), n = R(1, 8), p = R(1, 9); const r = m + n - p;
      return Q(`Simplifica: ${b}${sup(m)} · ${b}${sup(n)} ÷ ${b}${sup(p)}`, op(`${b}${sup(r)}`, [`${b}${sup(m * n - p)}`, `${b}${sup(m + n + p)}`, `${b}${sup(m * n / p | 0)}`]),
        `Producto de igual base: se suman exponentes; cociente: se restan. ${m} + ${n} − ${p} = ${r} → **${b}${sup(r)}**.`); },
    () => { const [b, q, e] = pick([[8, 3, 2], [27, 3, 2], [16, 4, 3], [32, 5, 2], [64, 3, 2], [81, 4, 3], [125, 3, 2], [16, 2, 3], [9, 2, 3], [4, 2, 5]]); const raiz = Math.round(b ** (1 / q)); const v = raiz ** e;
      return Q(`Calcula: ${b}^(${e}/${q})`, op(v, [b * e / q, raiz * e, raiz ** (e + 1)]), `${b}^(${e}/${q}) = (raíz de índice ${q} de ${b})^${e} → la raíz ${q === 2 ? 'cuadrada' : q === 3 ? 'cúbica' : q + '-ésima'} de ${b} es ${raiz}, y ${raiz}^${e} = **${v}**.`); },
    () => { const k = pick([2, 3, 4, 5, 6, 7]), m = pick([2, 3, 5, 6, 7]);
      return Q(`Simplifica: √${k * k * m}`, op(`${k}√${m}`, [`${m}√${k}`, `${k * m}√${k}`, `${k * k}√${m}`]), `${k * k * m} = ${k * k} × ${m}, y √${k * k} = ${k}: **${k}√${m}**.`); },
    () => { const a = R(-12, 12), b = R(-12, 12); if (a === b) return null;
      return Q(`¿Cuál es la distancia entre ${a} y ${b} en la recta numérica?`, op(Math.abs(a - b), [Math.abs(a + b), a - b, b - a].filter(v => v !== Math.abs(a - b))), `d = |${a} − (${b})| = **${Math.abs(a - b)}**.`); },
    () => { const a = R(-8, 8), b = R(1, 9); if (!a) return null;
      return Q(`¿Cuáles son las soluciones de |x ${a < 0 ? '+' : '−'} ${Math.abs(a)}| = ${b}?`, op(`x = ${a + b} y x = ${a - b}`, [`x = ${b - a} y x = ${-a - b}`, `x = ${a + b} solamente`, `x = ${b} y x = ${-b}`]),
        `x ${a < 0 ? '+' : '−'} ${Math.abs(a)} = ${b} o x ${a < 0 ? '+' : '−'} ${Math.abs(a)} = −${b} → **x = ${a + b} o x = ${a - b}**.`); },
    () => { const a = R(-6, 2), b = R(a + 2, 8), c = R(a + 1, b - 1), d = R(b + 1, 12);
      return Q(`¿Cuál es la intersección de los intervalos [${a}, ${b}) y (${c}, ${d}]?`, op(`(${c}, ${b})`, [`[${a}, ${d}]`, `(${c}, ${b}]`, `[${c}, ${b})`]),
        `La parte común va de ${c} (abierto en el segundo) a ${b} (abierto en el primero): **(${c}, ${b})**.`); },
    () => { const b = pick([2, 3, 5, 10]), n = R(2, 4);
      return Q(`Calcula: ${b}${sup(-n)}`, op(`1/${b ** n}`, [`−${b ** n}`, `${-b * n}`, `1/${b * n}`]), `Exponente negativo = recíproco: ${b}${sup(-n)} = 1/${b}${sup(n)} = **1/${b ** n}**.`); },
    () => { const a = R(2, 9), b = R(2, 9), c = R(1, 5);
      return Q(`Calcula: ${a}² − ${b} × (${c} − ${a + b})`, op(a * a - b * (c - a - b), [a * a - b * c - a - b, (a * a - b) * (c - a - b), a * 2 - b * (c - a - b)]),
        `Paréntesis: ${c} − ${a + b} = ${c - a - b}. Potencia: ${a * a}. Producto: ${b} × (${c - a - b}) = ${b * (c - a - b)}. Resultado: ${a * a} − (${b * (c - a - b)}) = **${a * a - b * (c - a - b)}**.`); },
  ];

  G['mat-02'] = [
    () => { const x = R(-5, 8), y = R(-5, 8), a = R(1, 4), b = R(1, 4), c = R(1, 4), d = -R(1, 4); if (a * d - b * c === 0 || x === y || !x || !y) return null;
      const s = (u, v, w) => `${pol([[u, 'x'], [v, 'y']])} = ${w}`;
      return Q(`Resuelve el sistema: ${s(a, b, a * x + b * y)} ; ${s(c, d, c * x + d * y)}`, op(`x = ${x}, y = ${y}`, [`x = ${y}, y = ${x}`, `x = ${-x}, y = ${y}`, `x = ${x}, y = ${-y || y + 1}`]),
        `Por sustitución o reducción se obtiene **x = ${x}, y = ${y}**. Comprueba: ${a}(${x}) + ${b}(${y}) = ${a * x + b * y}.`); },
    () => { const x1 = R(-5, 5), y1 = R(-5, 5), x2 = x1 + R(1, 5), m = pick([-3, -2, -1, 1, 2, 3, 0.5]); const y2 = y1 + m * (x2 - x1); if (!Number.isInteger(y2)) return null;
      return Q(`¿Cuál es la pendiente de la recta que pasa por (${x1}, ${y1}) y (${x2}, ${y2})?`, op(m, [-m, (x2 - x1) / (y2 - y1 || 1), m * 2], N), `m = (y₂ − y₁)/(x₂ − x₁) = (${y2} − (${y1}))/(${x2} − (${x1})) = **${N(m)}**.`); },
    () => { const r1 = R(-6, 6), r2 = R(-6, 6); const b = -(r1 + r2), c = r1 * r2; const t = (v, s) => (v === 0 ? '' : ` ${v < 0 ? '−' : '+'} ${Math.abs(v) === 1 && s ? '' : Math.abs(v)}${s}`);
      return Q(`¿Cuáles son las raíces de x²${t(b, 'x')}${t(c, '')} = 0?`, op(r1 === r2 ? `x = ${r1} (doble)` : `x = ${Math.min(r1, r2)} y x = ${Math.max(r1, r2)}`, [`x = ${-Math.max(r1, r2)} y x = ${-Math.min(r1, r2)}`, `x = ${b} y x = ${c}`, `x = ${r1 + 1} y x = ${r2 - 1}`]),
        `Dos números que suman ${-b} y se multiplican ${c}: ${r1} y ${r2}. Factorizado: (x ${r1 < 0 ? '+' : '−'} ${Math.abs(r1)})(x ${r2 < 0 ? '+' : '−'} ${Math.abs(r2)}) = 0.`); },
    () => { const h = R(-6, 6), k = R(-6, 6), r = R(1, 9); const t = (v, s) => (v === 0 ? s : `(${s} ${v < 0 ? '+' : '−'} ${Math.abs(v)})`);
      return Q(`¿Cuál es el centro y el radio de ${t(h, 'x')}² + ${t(k, 'y')}² = ${r * r}?`, op(`Centro (${h}, ${k}), radio ${r}`, [`Centro (${-h}, ${-k}), radio ${r}`, `Centro (${h}, ${k}), radio ${r * r}`, `Centro (${k}, ${h}), radio ${r}`]),
        `Forma (x − h)² + (y − k)² = r²: centro **(${h}, ${k})** y radio √${r * r} = **${r}**.`); },
    () => { const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]); const x1 = R(-5, 5), y1 = R(-5, 5);
      return Q(`¿Cuál es la distancia entre (${x1}, ${y1}) y (${x1 + a}, ${y1 + b})?`, op(c, [a + b, c * c, Math.abs(a - b) + c]), `d = √(${a}² + ${b}²) = √${c * c} = **${c}**.`); },
    () => { const m = R(-4, 4), b = R(-8, 8), x = R(-4, 4);
      return Q(`La recta y = ${m}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} pasa por el punto de abscisa x = ${x}. ¿Cuál es su ordenada?`, op(m * x + b, [m + x + b, m * (x + b), m * x - b]), `y = ${m}(${x}) ${b < 0 ? '−' : '+'} ${Math.abs(b)} = **${m * x + b}**.`); },
    () => { const a = R(1, 3), b = R(-6, 6), c = R(-9, 9); const D = b * b - 4 * a * c;
      return Q(`¿Cuántas soluciones reales tiene ${pol([[a, 'x²'], [b, 'x'], [c, '']])} = 0?`, op(D > 0 ? 'Dos distintas' : D === 0 ? 'Una (doble)' : 'Ninguna', ['Dos distintas', 'Una (doble)', 'Ninguna', 'Infinitas']),
        `Discriminante Δ = b² − 4ac = ${b * b} − (${4 * a * c}) = ${D}. ${D > 0 ? 'Δ > 0: dos soluciones reales distintas.' : D === 0 ? 'Δ = 0: una solución doble.' : 'Δ < 0: no hay soluciones reales.'}`); },
  ];

  G['mat-03'] = [
    () => { const b = pick([2, 3, 4, 5, 10]), n = R(-2, 5);
      return Q(`Calcula: log${b === 10 ? '' : '₀₁₂₃₄₅₆₇₈₉'[b]}(${n >= 0 ? b ** n : '1/' + b ** -n})${b === 10 ? ' (logaritmo decimal)' : ''}`, op(n, [b ** n === 1 ? 1 : -n, n + 1, b * n].filter(v => v !== n)),
        `Buscamos el exponente al que hay que elevar ${b} para obtener ese número: ${b}${sup(n)} = ${n >= 0 ? b ** n : '1/' + b ** -n}. Resultado: **${n}**.`); },
    () => { const b = pick([2, 3, 5]), n = R(1, 5), k = R(0, 3);
      return Q(`Resuelve: ${b}^(x ${k ? '+ ' + k : ''}) = ${b ** (n + k)}`.replace(' )', ')'), op(n, [n + k, n + 2 * k + 1, b ** n]),
        `${b ** (n + k)} = ${b}${sup(n + k)}, así que x + ${k} = ${n + k} → **x = ${n}**.`); },
    () => { const a = pick([1, 2, -1, -2]), h = R(-5, 5), k = R(-8, 8); const b = -2 * a * h, c = a * h * h + k; if (!h || !k || h === k || h === -k) return null;
      return Q(`¿Cuál es el vértice de f(x) = ${pol([[a, 'x²'], [b, 'x'], [c, '']])}?`, op(`(${h}, ${k})`, [`(${-h}, ${k})`, `(${h}, ${-k})`, `(${k}, ${h})`]),
        `x_v = −b/(2a) = ${-b}/${2 * a} = ${h}; f(${h}) = ${k}. Vértice **(${h}, ${k})**, ${a > 0 ? 'mínimo (abre hacia arriba)' : 'máximo (abre hacia abajo)'}.`); },
    () => { const a = R(1, 4), b = R(-5, 5), c = R(1, 3), d = R(-4, 4), x = R(-3, 3); const g = c * x + d, f = a * g + b;
      return Q(`Si f(x) = ${pol([[a, 'x'], [b, '']])} y g(x) = ${pol([[c, 'x'], [d, '']])}, ¿cuánto vale f(g(${x}))?`, op(f, [c * (a * x + b) + d, a * x + b + g, f + a]),
        `g(${x}) = ${g}; f(${g}) = ${a}(${g})${b ? ` ${b < 0 ? '−' : '+'} ${Math.abs(b)}` : ''} = **${f}**.`); },
    () => { const a = R(-6, 6), b = R(1, 9);
      return Q(`¿Qué valor de x está excluido del dominio de f(x) = (x + ${b})/(x ${a < 0 ? '+' : '−'} ${Math.abs(a)})?`, op(a, [-a || 1, -b, b]), `El denominador no puede ser cero: x ${a < 0 ? '+' : '−'} ${Math.abs(a)} = 0 → **x = ${a}** (asíntota vertical).`); },
    () => { const b = pick([2, 3, 10]), m = R(1, 4), n = R(1, 4);
      return Q(`Si log_${b}(A) = ${m} y log_${b}(B) = ${n}, ¿cuánto vale log_${b}(A·B)?`, op(m + n, [m * n, m - n, b ** (m + n)]), `Logaritmo de un producto = suma de logaritmos: ${m} + ${n} = **${m + n}**.`); },
    () => { const [f, r] = pick([['f(x) = 2x + 3', 'Biyectiva'], ['f(x) = x² (de ℝ en ℝ)', 'Ni inyectiva ni sobreyectiva'], ['f(x) = eˣ (de ℝ en ℝ)', 'Inyectiva pero no sobreyectiva'], ['f(x) = x³', 'Biyectiva'], ['f(x) = |x| (de ℝ en ℝ)', 'Ni inyectiva ni sobreyectiva'], ['f(x) = −5x + 1', 'Biyectiva']]);
      return Q(`¿Cómo se clasifica ${f}?`, op(r, ['Biyectiva', 'Ni inyectiva ni sobreyectiva', 'Inyectiva pero no sobreyectiva', 'Sobreyectiva pero no inyectiva']),
        r === 'Biyectiva' ? 'A cada y le corresponde exactamente un x y cubre todo ℝ: es **biyectiva** (tiene inversa).' : r.startsWith('Ni') ? 'Dos x distintos dan la misma imagen (x y −x) y los negativos no se alcanzan: **ni inyectiva ni sobreyectiva**.' : 'Es creciente (inyectiva) pero nunca toma valores ≤ 0: **inyectiva pero no sobreyectiva**.'); },
  ];

  const mat = m => `[${m.map(f => f.join('  ')).join(' ; ')}]`;
  G['mat-04'] = [
    () => { const a = R(-5, 7), b = R(-5, 7), c = R(-5, 7), d = R(-5, 7);
      return Q(`Calcula el determinante de ${mat([[a, b], [c, d]])}`, op(a * d - b * c, [a * d + b * c, a * b - c * d, a * c - b * d]), `det = ad − bc = (${a})(${d}) − (${b})(${c}) = **${a * d - b * c}**.`); },
    () => { const A = [[R(-3, 5), R(-3, 5)], [R(-3, 5), R(-3, 5)]], B = [[R(-3, 5), R(-3, 5)], [R(-3, 5), R(-3, 5)]]; const i = R(0, 1), j = R(0, 1); const v = A[i][0] * B[0][j] + A[i][1] * B[1][j];
      return Q(`Si A = ${mat(A)} y B = ${mat(B)}, ¿cuál es el elemento de la fila ${i + 1}, columna ${j + 1} de A·B?`, op(v, [A[i][j] * B[i][j], A[i][0] * B[j][0] + A[i][1] * B[j][1], A[0][j] * B[i][0] + A[1][j] * B[i][1]]),
        `Fila ${i + 1} de A por columna ${j + 1} de B: (${A[i][0]})(${B[0][j]}) + (${A[i][1]})(${B[1][j]}) = **${v}**.`); },
    () => { const a = R(1, 4), b = R(0, 3), c = R(0, 3), d = R(1, 4), e = R(0, 3), f = R(1, 4); const det = a * d * f;
      return Q(`Calcula el determinante de la matriz triangular ${mat([[a, b, c], [0, d, e], [0, 0, f]])}`, op(det, [a + d + f, a * d * f + b * c * e, det - b]), `En una matriz triangular el determinante es el producto de la diagonal: ${a}·${d}·${f} = **${det}**.`); },
    () => { const x = R(-4, 6), y = R(-4, 6), a = R(1, 4), b = R(1, 4), c = R(1, 4), d = -R(1, 4); const D = a * d - b * c; if (!D) return null; const e = a * x + b * y, f = c * x + d * y; const Dx = e * d - b * f;
      return Q(`Por la regla de Cramer, en el sistema ${pol([[a, 'x'], [b, 'y']])} = ${e} ; ${pol([[c, 'x'], [d, 'y']])} = ${f}, ¿cuánto vale Dx (determinante de x)?`, op(Dx, [D, a * f - e * c, Dx * -1]),
        `Dx se forma cambiando la columna de x por los términos independientes: |${e} ${b}; ${f} ${d}| = (${e})(${d}) − (${b})(${f}) = **${Dx}**. Luego x = Dx/D = ${Dx}/${D} = ${x}.`); },
    () => { const m = R(2, 4), n = R(2, 4), p = R(2, 4);
      return Q(`Si A es de orden ${m}×${n} y B de orden ${n}×${p}, ¿de qué orden es A·B?`, op(`${m}×${p}`, [`${n}×${n}`, `${p}×${m}`, `${m}×${n}`]), `Se puede multiplicar porque coinciden ${n} = ${n}; el resultado toma las filas de A y las columnas de B: **${m}×${p}**.`); },
    () => { const a = R(-4, 6), b = R(-4, 6), c = R(-4, 6), d = R(-4, 6), k = R(2, 4);
      return Q(`Si A = ${mat([[a, b], [c, d]])}, ¿cuál es el determinante de ${k}A?`, op(k * k * (a * d - b * c), [k * (a * d - b * c), a * d - b * c, k ** 3 * (a * d - b * c)]),
        `En una matriz 2×2, multiplicar por ${k} multiplica el determinante por ${k}² = ${k * k}: ${k * k} × ${a * d - b * c} = **${k * k * (a * d - b * c)}**.`); },
    () => { const a = R(-5, 5), b = R(-5, 5), c = R(-5, 5), d = R(-5, 5);
      return Q(`¿Cuál es la traspuesta de ${mat([[a, b], [c, d]])}?`, op(mat([[a, c], [b, d]]), [mat([[d, b], [c, a]]), mat([[a, b], [c, d]].map(f => f.map(v => -v))), mat([[b, a], [d, c]])]), `La traspuesta intercambia filas por columnas: **${mat([[a, c], [b, d]])}**.`); },
  ];

  G['mat-05'] = [
    () => { const n = R(4, 9), r = R(2, Math.min(4, n - 1));
      return Q(`¿De cuántas formas se pueden elegir ${r} representantes (sin cargos) entre ${n} personas?`, op(C(n, r), [P(n, r), n * r, fact(r)]), `No importa el orden: C(${n},${r}) = ${n}!/(${r}!·${n - r}!) = **${C(n, r)}**.`); },
    () => { const n = R(4, 9), r = R(2, Math.min(3, n - 1)); const cargos = ['presidente', 'vicepresidente', 'secretario'].slice(0, r).join(', ');
      return Q(`¿De cuántas formas se pueden elegir ${cargos} entre ${n} personas?`, op(P(n, r), [C(n, r), n ** r, fact(n)]), `Importa el orden (cargos distintos): P(${n},${r}) = ${n}!/${n - r}! = **${P(n, r)}**.`); },
    () => { const n = R(3, 7);
      return Q(`¿De cuántas maneras pueden sentarse ${n} personas en una fila de ${n} sillas?`, op(fact(n), [n * n, fact(n - 1), 2 ** n]), `Permutación de ${n}: ${n}! = **${fact(n)}**.`); },
    () => { const [w, v] = pick([['CASA', 12], ['MAMÁ', 6], ['PAPEL', 60], ['ROMA', 24], ['OSO', 3], ['ANA', 3], ['LUNA', 24], ['PERRO', 60], ['SALSA', 30]]);
      return Q(`¿Cuántas ordenaciones distintas tienen las letras de la palabra ${w}?`, op(v, [fact(w.length), fact(w.length) / 2 === v ? fact(w.length) / 4 : fact(w.length) / 2, w.length ** 2]),
        `Permutación con repetición: ${w.length}! dividido para el factorial de cada letra repetida = **${v}**.`); },
    () => { const pa = R(2, 6) / 10, pb = R(2, 6) / 10, pab = R(1, Math.min(pa, pb) * 10 - 1) / 10; if (pab <= 0) return null;
      return Q(`Si P(A) = ${N(pa)}, P(B) = ${N(pb)} y P(A ∩ B) = ${N(pab)}, ¿cuánto vale P(A ∪ B)?`, op(pa + pb - pab, [pa + pb, pa * pb, pa + pb + pab], N), `P(A∪B) = P(A) + P(B) − P(A∩B) = ${N(pa)} + ${N(pb)} − ${N(pab)} = **${N(pa + pb - pab)}**.`); },
    () => { const vals = [R(0, 3), R(4, 6), R(7, 10)], pr = pick([[0.2, 0.5, 0.3], [0.5, 0.3, 0.2], [0.1, 0.6, 0.3], [0.25, 0.25, 0.5]]); const E = vals.reduce((s, v, i) => s + v * pr[i], 0);
      return Q(`Una variable aleatoria X toma los valores ${vals.join(', ')} con probabilidades ${pr.map(v => N(v)).join(', ')}. ¿Cuál es su valor esperado E(X)?`, op(E, [(vals[0] + vals[1] + vals[2]) / 3, vals[1], E + 1], N),
        `E(X) = Σ x·P(x) = ${vals.map((v, i) => `${v}·${N(pr[i])}`).join(' + ')} = **${N(E)}**.`); },
    () => { const n = R(5, 10), k = R(2, 3);
      return Q(`Calcula: ${n}! ÷ ${n - k}!`, op(fact(n) / fact(n - k), [fact(k), n * k, fact(n) / fact(k)]), `${n}!/${n - k}! = ${[...Array(k)].map((_, i) => n - i).join(' × ')} = **${fact(n) / fact(n - k)}**.`); },
  ];

  // ---------- Química (cálculo) ----------
  const COMP = [['H₂O', 18], ['CO₂', 44], ['NaCl', 58.5], ['CH₄', 16], ['NH₃', 17], ['H₂SO₄', 98], ['CaCO₃', 100], ['NaOH', 40], ['HCl', 36.5], ['C₆H₁₂O₆', 180], ['O₂', 32], ['KOH', 56]];
  G['qui-03'] = [
    () => { const [f, M] = pick(COMP), n = pick([0.5, 1, 1.5, 2, 2.5, 3, 4, 0.25]);
      return Q(`¿Cuántos gramos hay en ${N(n)} mol de ${f}? (M = ${N(M)} g/mol)`, op(n * M, [M / n, n + M, n * M / 2], v => N(v) + ' g'), `m = n × M = ${N(n)} × ${N(M)} = **${N(n * M)} g**.`); },
    () => { const [f, M] = pick(COMP), n = pick([0.5, 1, 2, 3, 0.25, 5]); const m = n * M;
      return Q(`¿Cuántos moles hay en ${N(m, 3)} g de ${f}? (M = ${N(M)} g/mol)`, op(n, [m * M, M / m, n * 2], v => N(v, 3) + ' mol'), `n = m/M = ${N(m, 3)}/${N(M)} = **${N(n, 3)} mol**.`); },
    () => { const n = pick([0.5, 1, 2, 3, 0.1, 1.5]);
      return Q(`¿Cuántas moléculas hay en ${N(n)} mol de una sustancia? (Nₐ = 6,02 × 10²³)`, op(`${N(n * 6.02)} × 10²³`, [`${N(6.02 / n)} × 10²³`, `${N(n * 6.02)} × 10²²`, `${N(n + 6.02)} × 10²³`]), `N = n × Nₐ = ${N(n)} × 6,02 × 10²³ = **${N(n * 6.02)} × 10²³** moléculas.`); },
    () => { const g = pick([2, 4, 6, 8, 10, 12, 20]);
      return Q(`Según 2H₂ + O₂ → 2H₂O, ¿cuántos gramos de agua se forman con ${g} g de H₂ y oxígeno suficiente? (H₂ = 2 g/mol; H₂O = 18 g/mol)`, op(g * 9, [g * 18, g * 4.5, g * 9 / 2], v => N(v) + ' g'),
        `${g} g H₂ = ${g / 2} mol. La relación H₂:H₂O es 2:2 = 1:1 → ${g / 2} mol H₂O × 18 = **${g * 9} g**.`); },
    () => { const m = pick([100, 200, 50, 250, 500]);
      return Q(`Según CaCO₃ → CaO + CO₂, ¿cuántos gramos de CO₂ se obtienen al descomponer ${m} g de CaCO₃? (CaCO₃ = 100; CO₂ = 44 g/mol)`, op(m * 0.44, [m * 0.56, m, m * 0.44 * 2], v => N(v) + ' g'), `${m}/100 = ${N(m / 100)} mol CaCO₃ → ${N(m / 100)} mol CO₂ × 44 = **${N(m * 0.44)} g**.`); },
    () => { const n = pick([1, 2, 3, 4, 5]);
      return Q(`En N₂ + 3H₂ → 2NH₃, ¿cuántos moles de NH₃ se forman con ${n} mol de N₂ (con H₂ en exceso)?`, op(2 * n, [n, 3 * n, n / 2], v => N(v) + ' mol'), `Relación N₂:NH₃ = 1:2 → **${2 * n} mol** de NH₃.`); },
    () => { const [f, M, desc] = pick([['H₂O', 18, '2(1) + 16'], ['CO₂', 44, '12 + 2(16)'], ['NaOH', 40, '23 + 16 + 1'], ['CH₄', 16, '12 + 4(1)'], ['H₂SO₄', 98, '2(1) + 32 + 4(16)'], ['CaCO₃', 100, '40 + 12 + 3(16)'], ['NH₃', 17, '14 + 3(1)'], ['HNO₃', 63, '1 + 14 + 3(16)']]);
      return Q(`¿Cuál es la masa molar de ${f}? (H = 1, C = 12, N = 14, O = 16, Na = 23, S = 32, Ca = 40)`, op(M, [M - 16, M + 2, M * 2], v => v + ' g/mol'), `M = ${desc} = **${M} g/mol**.`); },
  ];

  G['qui-05'] = [
    () => { const n = pick([0.1, 0.2, 0.25, 0.5, 1, 2]), V = pick([0.25, 0.5, 1, 2]);
      return Q(`Se disuelven ${N(n)} mol de soluto en agua hasta completar ${N(V * 1000)} mL de solución. ¿Cuál es la molaridad?`, op(n / V, [n * V, V / n, n / V / 10], v => N(v, 3) + ' M'), `M = n/V(L) = ${N(n)}/${N(V)} = **${N(n / V, 3)} M**.`); },
    () => { const [f, Mm] = pick([['NaOH', 40], ['NaCl', 58.5], ['KOH', 56], ['HCl', 36.5]]), M = pick([0.1, 0.2, 0.5, 1]), V = pick([0.25, 0.5, 1]); const g = M * V * Mm;
      return Q(`¿Cuántos gramos de ${f} (M = ${N(Mm)} g/mol) se necesitan para preparar ${N(V * 1000)} mL de solución ${N(M)} M?`, op(g, [M * Mm, M * V, g * 2], v => N(v) + ' g'), `n = M × V = ${N(M)} × ${N(V)} = ${N(M * V, 3)} mol; m = ${N(M * V, 3)} × ${N(Mm)} = **${N(g)} g**.`); },
    () => { const C1 = pick([2, 4, 5, 6, 10, 12]), V1 = pick([50, 100, 25, 200]), f = pick([2, 4, 5, 10]); const V2 = V1 * f;
      return Q(`Se diluyen ${V1} mL de una solución ${C1} M hasta ${V2} mL. ¿Cuál es la nueva concentración?`, op(C1 / f, [C1 * f, C1 - f, C1 / (f + 1)], v => N(v, 3) + ' M'), `C₁V₁ = C₂V₂ → C₂ = ${C1} × ${V1}/${V2} = **${N(C1 / f, 3)} M**.`); },
    () => { const s = pick([5, 10, 15, 20, 25, 30]), d = pick([45, 80, 95, 100, 75]);
      return Q(`Se disuelven ${s} g de sal en ${d} g de agua. ¿Cuál es el %m/m?`, op(s / (s + d) * 100, [s / d * 100, (s + d) / 100, s], v => N(v) + '%'), `%m/m = m_soluto/m_solución × 100 = ${s}/(${s} + ${d}) × 100 = **${N(s / (s + d) * 100)}%**. Ojo: se divide por la solución, no por el solvente.`); },
    () => { const s = pick([2, 5, 10, 20, 0.9 * 5]), V = pick([100, 250, 500]);
      return Q(`¿Cuál es el %m/v de una solución con ${N(s)} g de soluto en ${V} mL de solución?`, op(s / V * 100, [s * V / 100, V / s, s / (V + s) * 100], v => N(v) + '%'), `%m/v = g soluto/mL solución × 100 = ${N(s)}/${V} × 100 = **${N(s / V * 100)}%**.`); },
    () => { const mg = pick([2, 5, 10, 25, 50]), L = pick([1, 2, 5, 10]);
      return Q(`Una muestra de ${L} L de agua contiene ${mg} mg de plomo. ¿Cuál es su concentración en ppm?`, op(mg / L, [mg * L, mg / L * 1000, L / mg], v => N(v, 3) + ' ppm'), `En soluciones acuosas diluidas, 1 ppm ≈ 1 mg/L: ${mg}/${L} = **${N(mg / L, 3)} ppm**.`); },
    () => { const n = pick([0.5, 1, 2]), kg = pick([0.25, 0.5, 1, 2]);
      return Q(`Se disuelven ${N(n)} mol de soluto en ${N(kg * 1000)} g de agua. ¿Cuál es la molalidad?`, op(n / kg, [n * kg, kg / n, n / (kg * 1000)], v => N(v, 3) + ' m'), `m = moles de soluto / kg de solvente = ${N(n)}/${N(kg)} = **${N(n / kg, 3)} m**.`); },
  ];

  G['qui-06'] = [
    () => { const n = R(1, 13);
      return Q(`Una solución tiene [H⁺] = 1 × 10⁻${sup(n).replace('⁻', '')} M. ¿Cuál es su pH y cómo es?`, op(`pH ${n}, ${n < 7 ? 'ácida' : n === 7 ? 'neutra' : 'básica'}`, [`pH ${14 - n}, ${14 - n < 7 ? 'ácida' : 14 - n === 7 ? 'neutra' : 'básica'}`, `pH ${n}, ${n < 7 ? 'básica' : 'ácida'}`, `pH ${-n}, ácida`]),
        `pH = −log[H⁺] = **${n}**. ${n < 7 ? 'Menor que 7: ácida.' : n === 7 ? 'Igual a 7: neutra.' : 'Mayor que 7: básica.'}`); },
    () => { const p = R(1, 13);
      return Q(`Si el pH de una solución es ${p}, ¿cuál es su pOH?`, op(14 - p, [p, p - 7, 7 + p]), `pH + pOH = 14 → pOH = 14 − ${p} = **${14 - p}**.`); },
    () => { const n = R(1, 5);
      return Q(`¿Cuál es el pH de una solución de NaOH 1 × 10⁻${sup(n).replace('⁻', '')} M (base fuerte)?`, op(14 - n, [n, 7 + n, 14 + n]), `[OH⁻] = 10⁻${sup(n).replace('⁻', '')} → pOH = ${n} → pH = 14 − ${n} = **${14 - n}**.`); },
    () => { const Ma = pick([0.1, 0.2, 0.5, 1]), Va = pick([10, 20, 25, 50]), Mb = pick([0.1, 0.2, 0.25, 0.5]); const Vb = Ma * Va / Mb;
      return Q(`¿Qué volumen de NaOH ${N(Mb)} M neutraliza ${Va} mL de HCl ${N(Ma)} M?`, op(Vb, [Va * Mb / Ma, Va, Ma * Mb * Va], v => N(v) + ' mL'), `En el punto de equivalencia (1:1): Ma·Va = Mb·Vb → Vb = ${N(Ma)} × ${Va}/${N(Mb)} = **${N(Vb)} mL**.`); },
    () => { const a = R(2, 5), b = a + R(1, 4); const veces = 10 ** (b - a);
      return Q(`Una solución A tiene pH ${a} y otra B tiene pH ${b}. ¿Cuántas veces es mayor la [H⁺] en A que en B?`, op(veces, [b - a, (b - a) * 2, b / a].map(v => Math.round(v * 100) / 100), N), `Cada unidad de pH es un factor 10: 10^(${b} − ${a}) = **${veces}** veces.`); },
    () => { const n = R(1, 4);
      return Q(`¿Cuál es el pH de una solución de HCl 0,${'0'.repeat(n - 1)}1 M (ácido fuerte)?`, op(n, [14 - n, n + 1, -n]), `El HCl se disocia por completo: [H⁺] = 10⁻${sup(n).replace('⁻', '')} M → pH = **${n}**.`); },
  ];

  G['qui-07'] = [
    () => { const P1 = pick([1, 2, 3, 4]), V1 = pick([2, 4, 6, 8, 10, 12]), P2 = pick([1, 2, 3, 4, 6, 8].filter(x => x !== P1)); const V2 = P1 * V1 / P2;
      return Q(`Un gas ocupa ${V1} L a ${P1} atm. A temperatura constante, ¿qué volumen ocupa a ${P2} atm?`, op(V2, [V1 * P2 / P1, V1 + P2 - P1, V1], v => N(v) + ' L'), `Ley de Boyle: P₁V₁ = P₂V₂ → V₂ = ${P1} × ${V1}/${P2} = **${N(V2)} L**.`); },
    () => { const V1 = pick([2, 3, 4, 5, 6]), T1 = pick([200, 250, 300, 400]), T2 = pick([300, 400, 500, 600, 150].filter(x => x !== T1)); const V2 = V1 * T2 / T1;
      return Q(`Un gas ocupa ${V1} L a ${T1} K. A presión constante, ¿qué volumen ocupa a ${T2} K?`, op(V2, [V1 * T1 / T2, V1 + (T2 - T1) / 100, V1], v => N(v) + ' L'), `Ley de Charles: V₁/T₁ = V₂/T₂ → V₂ = ${V1} × ${T2}/${T1} = **${N(V2)} L**.`); },
    () => { const c = pick([0, 25, 27, 100, -73, 127, 37]);
      return Q(`¿A cuántos kelvin equivalen ${c} °C?`, op(c + 273, [c - 273, c, 273 - c], v => v + ' K'), `T(K) = T(°C) + 273 = **${c + 273} K**.`); },
    () => { const n = pick([0.5, 1, 2, 3, 0.25]);
      return Q(`¿Qué volumen ocupan ${N(n)} mol de un gas ideal en condiciones normales (0 °C, 1 atm)?`, op(n * 22.4, [22.4 / n, n * 24.5, n * 22.4 / 2], v => N(v) + ' L'), `En CN, 1 mol ocupa 22,4 L: ${N(n)} × 22,4 = **${N(n * 22.4)} L**.`); },
    () => { const n = pick([1, 2, 0.5]), T = pick([273, 300, 546]), V = pick([10, 22.4, 24.6, 11.2]); const P = n * 0.082 * T / V;
      return Q(`¿Qué presión ejercen ${N(n)} mol de gas a ${T} K en un recipiente de ${N(V)} L? (R = 0,082 atm·L/mol·K)`, op(P, [n * T / V / 10, n * T / V, P * 2], v => N(v) + ' atm'), `PV = nRT → P = ${N(n)} × 0,082 × ${T}/${N(V)} = **${N(P)} atm**.`); },
    () => { const P1 = pick([1, 2, 3]), T1 = pick([200, 300, 400]), T2 = pick([300, 400, 600, 150].filter(x => x !== T1)); const P2 = P1 * T2 / T1;
      return Q(`Un gas en un recipiente rígido está a ${P1} atm y ${T1} K. Si su temperatura pasa a ${T2} K, ¿cuál es la nueva presión?`, op(P2, [P1 * T1 / T2, P1, P1 + (T2 - T1) / 100], v => N(v) + ' atm'), `Ley de Gay-Lussac (V constante): P₁/T₁ = P₂/T₂ → P₂ = ${P1} × ${T2}/${T1} = **${N(P2)} atm**.`); },
    () => { const a = pick([1, 2, 3]), b = pick([1, 2, 3, 4]);
      return Q(`Una mezcla tiene O₂ a ${a} atm y N₂ a ${b} atm de presión parcial. ¿Cuál es la presión total?`, op(a + b, [a * b, Math.abs(a - b), (a + b) / 2], v => N(v) + ' atm'), `Ley de Dalton: P_total = suma de presiones parciales = ${a} + ${b} = **${a + b} atm**.`); },
  ];

  window.ESTUDIO_GENERADORES = Object.assign(window.ESTUDIO_GENERADORES || {}, G);
})();
