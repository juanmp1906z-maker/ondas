/* Laboratorio de Ondas: simuladores de química, matemática, reactores y bioprocesos.
   Librerías: math.js (Apache-2.0) para álgebra simbólica y Chart.js (MIT) para las gráficas. */
import { balancear, ecuacionHTML, tipoReaccion, analizarFormula, masaMolar, formulaHTML, MASAS, rk4 } from './quimica.js';
import { batch, tiempoBatch, cstrEstacionario, cstrTransitorio, cstrCalor, pfr, comparar, kDeT, MICROS, OXI, biorreactor, quimiostato } from './modelos.js';
import { TEMAS, leerRespuesta } from './ejercicios.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (v, d = 3) => (v == null || !isFinite(v) ? '—' : Math.abs(v) >= 1e5 || (Math.abs(v) < 1e-3 && v !== 0) ? v.toExponential(2) : Number(v.toFixed(d)).toLocaleString('es'));
const cargados = {};
function cargarScript(src) {
  return cargados[src] || (cargados[src] = new Promise((ok, mal) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => mal(new Error('No se pudo cargar ' + src)); document.head.appendChild(s); }));
}
const libs = () => Promise.all([cargarScript('/vendor/chartjs/chart.umd.min.js'), cargarScript('/vendor/mathjs/math.min.js')]);

/* ---------- gráficas ---------- */
const COL = ['#7a5cff', '#e8456b', '#1fb58f', '#f0a020', '#3d8bfd', '#a0522d'];
const graficos = new WeakMap();
function graficar(canvas, series, { x = '', y = '', y2 = '', tipo = 'line', logY = false } = {}) {
  const css = getComputedStyle(document.body), texto = css.getPropertyValue('--muted').trim() || '#888', borde = css.getPropertyValue('--border').trim() || '#ddd';
  graficos.get(canvas)?.destroy();
  const ejes = {
    x: { type: 'linear', title: { display: !!x, text: x, color: texto }, ticks: { color: texto, maxTicksLimit: 8 }, grid: { color: borde } },
    y: { type: logY ? 'logarithmic' : 'linear', title: { display: !!y, text: y, color: texto }, ticks: { color: texto }, grid: { color: borde } },
  };
  if (series.some(s => s.eje === 'y2')) ejes.y2 = { position: 'right', title: { display: !!y2, text: y2, color: texto }, ticks: { color: texto }, grid: { drawOnChartArea: false } };
  const ch = new Chart(canvas, {
    type: tipo,
    data: { datasets: series.map((s, i) => ({ label: s.n, data: s.d, borderColor: s.c || COL[i % COL.length], backgroundColor: s.relleno || (s.c || COL[i % COL.length]) + '22', fill: !!s.relleno, borderWidth: s.w || 2.2, borderDash: s.dash, pointRadius: s.puntos || 0, showLine: s.linea !== false, tension: 0.15, yAxisID: s.eje || 'y', spanGaps: false })) },
    options: { animation: false, responsive: true, maintainAspectRatio: false, parsing: false, interaction: { mode: 'nearest', intersect: false, axis: 'x' },
      plugins: { legend: { labels: { color: texto, boxWidth: 14 } }, tooltip: { callbacks: { label: c => `${c.dataset.label}: ${fmt(c.parsed.y)}` } } }, scales: ejes },
  });
  graficos.set(canvas, ch);
}

/* ---------- utilidades de formularios ---------- */
const campo = (id, label, v, extra = '') => `<label class="lab-f"><span>${label}</span><input class="input" id="${id}" value="${esc(v)}" ${extra}></label>`;
const num = (root, id) => { const v = Number(String(root.querySelector('#' + id).value).replace(',', '.')); return isFinite(v) ? v : 0; };
const teoria = (titulo, html) => `<details class="lab-teoria"><summary>📘 ${titulo}</summary><div class="lab-teoria-in">${html}</div></details>`;
const FUENTES = `<div class="lab-fuentes small muted"><b>Fuentes:</b> OpenStax, <i>Química 2.ª ed.</i> (CC BY 4.0) · B. Andersson, <i><a href="https://research.chalmers.se/publication/551551" target="_blank" rel="noopener">Chemical Reaction Engineering</a></i>, Chalmers 2026 (CC BY-NC-SA 4.0) · MinEduc, <i>Guía de Matemática para Bachillerato</i> 2023 · cinética microbiana de Monod (1949), Luedeking y Piret (1959) y Pirt (1965). Librerías: <a href="https://mathjs.org" target="_blank" rel="noopener">math.js</a> (Apache-2.0) y <a href="https://www.chartjs.org" target="_blank" rel="noopener">Chart.js</a> (MIT).</div>`;

const PESTANAS = [['quimica', '⚗️', 'Química'], ['mate', '📐', 'Matemática'], ['reactores', '🏭', 'Reactores'], ['bio', '🧫', 'Bioprocesos'], ['electronica', '🔌', 'Electrónica'], ['fisica', '🧲', 'Física'], ['simulador', '🎱', 'Simulador físico']];
// Laboratorios que viven en sus propios módulos (se cargan solo al abrirlos).
const EXTERNOS = {
  electronica: async c => { await cargarScript('/vendor/wokwi/wokwi-elements.bundle.min.js'); const m = await import('./electronica/ui.js?v=2'); m.montarElectronica(c); },
  fisica: async c => { const m = await import('./fisica.js?v=2'); m.montarFisica(c); },
  simulador: async c => { await cargarScript('/vendor/matter/matter.min.js'); const m = await import('./sandbox.js?v=1'); m.montarSandbox(c); },
};

export async function vista(view, sub = []) {
  const tab = PESTANAS.some(p => p[0] === sub[0]) ? sub[0] : 'quimica';
  view.innerHTML = `
    <div class="page-head"><h1 class="ellipsis">🧪 Laboratorio</h1></div>
    <p class="muted" style="margin:-4px 0 12px">Simula reacciones, resuelve ejercicios con sus pasos y opera reactores y biorreactores virtuales.</p>
    <div class="lab-tabs">${PESTANAS.map(([k, ic, n]) => `<a class="lab-tab ${k === tab ? 'on' : ''}" href="#/lab/${k}">${ic} ${n}</a>`).join('')}</div>
    <div id="lab-cuerpo"><div class="card card-pad muted">Cargando herramientas…</div></div>`;
  const cuerpo = view.querySelector('#lab-cuerpo');
  view.querySelector('.lab-tab.on')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  try { await libs(); } catch (e) { cuerpo.innerHTML = `<div class="card card-pad">${esc(e.message)}</div>`; return; }
  document.body.classList.toggle('ancho', !!EXTERNOS[tab]);
  if (EXTERNOS[tab]) { try { cuerpo.innerHTML = ''; await EXTERNOS[tab](cuerpo); } catch (e) { cuerpo.innerHTML = `<div class="card card-pad">⚠️ No se pudo abrir este laboratorio: ${esc(e.message)}</div>`; } return; }
  ({ quimica: pQuimica, mate: pMate, reactores: pReactores, bio: pBio })[tab](cuerpo);
}

/* =================== QUÍMICA =================== */
const EJ_QUIM = ['Fe + O2 = Fe2O3', 'C3H8 + O2 = CO2 + H2O', 'C6H12O6 + O2 = CO2 + H2O', 'Al + HCl = AlCl3 + H2', 'Ca(OH)2 + H3PO4 = Ca3(PO4)2 + H2O', 'KMnO4 + HCl = KCl + MnCl2 + Cl2 + H2O', 'Cu + HNO3 = Cu(NO3)2 + NO + H2O', 'MnO4^- + Fe^2+ + H^+ = Mn^2+ + Fe^3+ + H2O', 'N2 + H2 = NH3', 'NaHCO3 = Na2CO3 + H2O + CO2'];
function pQuimica(root) {
  root.innerHTML = `
    <section class="card card-pad lab-card">
      <h2 class="lab-h">⚖️ Balanceador de ecuaciones químicas</h2>
      <p class="muted small">Escribe reactivos y productos separados por <b>+</b> y una flecha (<b>=</b> o <b>-></b>). Admite paréntesis, hidratos (CuSO4·5H2O) e iones (Fe^3+, MnO4^-). Usa el método algebraico con aritmética exacta.</p>
      <div class="lab-fila"><input class="input" id="q-ec" value="C3H8 + O2 = CO2 + H2O" autocomplete="off"><button class="btn btn-primary" id="q-bal">Balancear</button></div>
      <div class="lab-chips">${EJ_QUIM.map(e => `<button class="chip chip-btn" data-ej="${esc(e)}">${e.split('=').map(l => l.trim().split(' + ').map(formulaHTML).join(' + ')).join(' → ')}</button>`).join('')}</div>
      <div id="q-res"></div>
      ${teoria('Cómo se balancea una ecuación', `<p>La <b>ley de conservación de la masa</b> (Lavoisier) exige que haya el mismo número de átomos de cada elemento a ambos lados. Los coeficientes estequiométricos son las incógnitas.</p>
        <p><b>Método algebraico</b> (el que usa este simulador): a cada sustancia se le asigna una letra (a, b, c…), se plantea una ecuación por elemento y se resuelve el sistema. Ejemplo C₃H₈ + O₂ → CO₂ + H₂O: C: 3a = c · H: 8a = 2d · O: 2b = 2c + d. Con a = 1 → c = 3, d = 4, b = 5.</p>
        <p><b>Método de tanteo</b>: balancea primero los metales, luego los no metales, después el hidrógeno y al final el oxígeno.</p>
        <p><b>Redox (ion-electrón)</b>: se separan las semirreacciones de oxidación (pierde e⁻) y reducción (gana e⁻), se igualan los electrones y se suman. En medio ácido se compensa O con H₂O y H con H⁺. La carga total también debe conservarse.</p>
        <p><b>Tipos de reacción</b>: síntesis (A + B → AB), descomposición (AB → A + B), desplazamiento simple (A + BC → AC + B), doble desplazamiento (AB + CD → AD + CB), combustión (combustible + O₂ → CO₂ + H₂O) y redox.</p>`)}
    </section>
    <section class="card card-pad lab-card" id="q-esteq" hidden></section>
    <section class="card card-pad lab-card">
      <h2 class="lab-h">🧮 Masa molar y composición porcentual</h2>
      <div class="lab-fila"><input class="input" id="q-mm" value="C6H12O6" autocomplete="off"><button class="btn" id="q-mmb">Calcular</button></div>
      <div id="q-mmr"></div>
    </section>
    <section class="card card-pad lab-card">
      <h2 class="lab-h">⏱️ Simulador de cinética y equilibrio químico</h2>
      <p class="muted small">Reacción elemental reversible <b>aA + bB ⇌ cC</b> con ley de acción de masas: v = k₁[A]ᵃ[B]ᵇ − k₂[C]ᶜ. Agrega reactivo a mitad de camino para ver el principio de Le Châtelier.</p>
      <div class="lab-grid">
        ${campo('k-a', 'a', 1)}${campo('k-b', 'b', 1)}${campo('k-c', 'c', 2)}
        ${campo('k-A0', '[A]₀ (mol/L)', 1)}${campo('k-B0', '[B]₀ (mol/L)', 1)}${campo('k-C0', '[C]₀ (mol/L)', 0)}
        ${campo('k-k1', 'k₁ directa', 0.5)}${campo('k-k2', 'k₂ inversa', 0.05)}${campo('k-tf', 'Tiempo total (s)', 30)}
        ${campo('k-add', 'Agregar A a la mitad (mol/L)', 0.5)}
      </div>
      <button class="btn btn-primary" id="k-sim">Simular</button>
      <div class="lab-chart"><canvas id="k-ch"></canvas></div><div id="k-res"></div>
      ${teoria('Velocidad de reacción y equilibrio', `<p>La <b>velocidad de reacción</b> mide cuánto cambia la concentración por unidad de tiempo. Aumenta con la concentración, la temperatura (ecuación de Arrhenius: k = A·e<sup>−Ea/RT</sup>), la superficie de contacto y los catalizadores (que bajan la energía de activación sin consumirse).</p>
        <p>En una reacción reversible, la velocidad directa disminuye y la inversa aumenta hasta igualarse: es el <b>equilibrio dinámico</b>. Allí K<sub>c</sub> = [C]ᶜ / ([A]ᵃ[B]ᵇ) = k₁/k₂ (para reacciones elementales).</p>
        <p><b>Principio de Le Châtelier</b>: si se perturba un sistema en equilibrio (concentración, presión, temperatura), este se desplaza para contrarrestar el cambio. Si agregas A, se forma más C. Q &lt; K → avanza hacia productos; Q &gt; K → hacia reactivos.</p>`)}
    </section>${FUENTES}`;
  const res = root.querySelector('#q-res'), est = root.querySelector('#q-esteq');
  const hacer = () => {
    try {
      const b = balancear(root.querySelector('#q-ec').value);
      const [tipo, desc] = tipoReaccion(b);
      const cuenta = (lado) => b.elementos.map(el => { let n = 0; b.especies.forEach((e, j) => { if ((j < b.nR) === (lado === 'r')) n += (e.atomos[el] || 0) * b.coef[j]; }); return n; });
      const r = cuenta('r'), p = cuenta('p');
      res.innerHTML = `<div class="lab-ecuacion">${ecuacionHTML(b)}</div>
        <div class="lab-tipo"><b>${tipo}.</b> ${desc}</div>
        <table class="lab-tabla"><thead><tr><th>Elemento</th><th>Reactivos</th><th>Productos</th><th></th></tr></thead><tbody>
        ${b.elementos.map((el, i) => `<tr><td><b>${el}</b></td><td>${r[i]}</td><td>${p[i]}</td><td>${r[i] === p[i] ? '✔' : '✘'}</td></tr>`).join('')}
        ${b.especies.some(e => e.carga) ? `<tr><td><b>Carga</b></td><td>${b.especies.slice(0, b.nR).reduce((s, e, j) => s + e.carga * b.coef[j], 0)}</td><td>${b.especies.slice(b.nR).reduce((s, e, j) => s + e.carga * b.coef[b.nR + j], 0)}</td><td>✔</td></tr>` : ''}
        </tbody></table>
        <p class="small muted">Se planteó una ecuación por elemento (${b.elementos.length}${b.especies.some(e => e.carga) ? " + carga" : ""}) con ${b.especies.length} incógnitas (una por sustancia); se resolvió con fracciones exactas y se tomaron los menores enteros.</p>`;
      pintarEsteq(b);
    } catch (e) { res.innerHTML = `<div class="callout">⚠️ ${esc(e.message)}</div>`; est.hidden = true; }
  };
  function pintarEsteq(b) {
    const M = b.especies.map(e => masaMolar(e.atomos));
    if (M.some(m => !m)) { est.hidden = true; return; }
    est.hidden = false;
    est.innerHTML = `<h2 class="lab-h">📦 Estequiometría: reactivo limitante y rendimiento</h2>
      <p class="muted small">Indica la masa de cada reactivo. El simulador calcula moles, reactivo limitante, masa teórica de cada producto y el exceso que sobra.</p>
      <div class="lab-grid">${b.reac.map((f, i) => campo('e-m' + i, `Masa de ${formulaHTML(f)} (g)`, i === 0 ? 10 : 50)).join('')}${campo('e-rend', 'Rendimiento real (%)', 100)}</div>
      <button class="btn btn-primary" id="e-calc">Calcular</button><div id="e-res"></div>`;
    const calc = () => {
      const n = b.reac.map((_, i) => num(est, 'e-m' + i) / M[i]);
      const xi = n.map((v, i) => v / b.coef[i]); const lim = xi.indexOf(Math.min(...xi)), X = xi[lim], rend = num(est, 'e-rend') / 100;
      est.querySelector('#e-res').innerHTML = `
        <table class="lab-tabla"><thead><tr><th>Sustancia</th><th>M (g/mol)</th><th>Coef.</th><th>Moles</th><th>Reacciona / se forma</th><th>Masa (g)</th></tr></thead><tbody>
        ${b.especies.map((e, j) => { const reac = j < b.nR; const mol = b.coef[j] * X * (reac ? 1 : rend);
          return `<tr class="${j === lim ? 'lab-lim' : ''}"><td>${formulaHTML(e.texto)}${j === lim ? ' <b>(limitante)</b>' : ''}</td><td>${fmt(M[j], 2)}</td><td>${b.coef[j]}</td><td>${reac ? fmt(n[j], 4) : '—'}</td><td>${fmt(mol, 4)} mol</td><td>${fmt(mol * M[j], 3)}${reac && j !== lim ? ` <span class="muted">(sobran ${fmt((n[j] - b.coef[j] * X) * M[j], 3)} g)</span>` : ''}</td></tr>`; }).join('')}
        </tbody></table>
        <div class="callout key">El reactivo limitante es <b>${formulaHTML(b.reac[lim])}</b>: es el que tiene el menor cociente moles/coeficiente (${fmt(X, 4)} mol de «avance de reacción» ξ). Las cantidades de producto se calculan a partir de él${rend < 1 ? ` y se multiplican por el rendimiento (${fmt(rend * 100, 1)} %)` : ''}.
        Conservación de la masa: reaccionan ${fmt(b.reac.reduce((s, _, j) => s + b.coef[j] * X * M[j], 0), 3)} g y se forman ${fmt(b.prod.reduce((s, _, k) => s + b.coef[b.nR + k] * X * M[b.nR + k], 0), 3)} g (al 100 %).</div>`;
    };
    est.querySelector('#e-calc').onclick = calc; calc();
  }
  root.querySelector('#q-bal').onclick = hacer;
  root.querySelector('#q-ec').addEventListener('keydown', e => { if (e.key === 'Enter') hacer(); });
  root.querySelectorAll('[data-ej]').forEach(b => b.onclick = () => { root.querySelector('#q-ec').value = b.dataset.ej; hacer(); });
  hacer();
  const mm = () => {
    const out = root.querySelector('#q-mmr');
    try {
      const f = analizarFormula(root.querySelector('#q-mm').value), M = masaMolar(f.atomos);
      out.innerHTML = `<div class="lab-ecuacion">${formulaHTML(f.texto)} · <b>${fmt(M, 3)} g/mol</b></div>
        <table class="lab-tabla"><thead><tr><th>Elemento</th><th>Átomos</th><th>Masa atómica</th><th>Aporte (g/mol)</th><th>% en masa</th></tr></thead><tbody>
        ${Object.entries(f.atomos).map(([el, n]) => `<tr><td><b>${el}</b></td><td>${n}</td><td>${MASAS[el]}</td><td>${fmt(MASAS[el] * n, 3)}</td><td><div class="lab-barra"><i style="width:${MASAS[el] * n / M * 100}%"></i><span>${fmt(MASAS[el] * n / M * 100, 2)} %</span></div></td></tr>`).join('')}</tbody></table>
        <p class="small muted">1 mol de ${formulaHTML(f.texto)} pesa ${fmt(M, 3)} g y contiene 6,022 × 10²³ unidades (número de Avogadro).</p>`;
    } catch (e) { out.innerHTML = `<div class="callout">⚠️ ${esc(e.message)}</div>`; }
  };
  root.querySelector('#q-mmb').onclick = mm; root.querySelector('#q-mm').addEventListener('keydown', e => { if (e.key === 'Enter') mm(); }); mm();
  const cin = () => {
    const a = num(root, 'k-a'), b = num(root, 'k-b'), c = num(root, 'k-c'), k1 = num(root, 'k-k1'), k2 = num(root, 'k-k2'), tf = num(root, 'k-tf') || 30, add = num(root, 'k-add');
    let agregado = false;
    const sim = rk4((t, [A, B, C]) => { const v = k1 * A ** a * B ** b - k2 * C ** c; return [-a * v, -b * v, c * v]; }, [num(root, 'k-A0'), num(root, 'k-B0'), num(root, 'k-C0')], 0, tf, 1500,
      (t, y) => { if (add > 0 && !agregado && t >= tf / 2) { agregado = true; return [y[0] + add, y[1], y[2]]; } });
    const serie = j => sim.T.map((t, i) => ({ x: t, y: sim.Y[i][j] }));
    graficar(root.querySelector('#k-ch'), [{ n: '[A]', d: serie(0) }, { n: '[B]', d: serie(1) }, { n: '[C]', d: serie(2) }], { x: 'tiempo (s)', y: 'concentración (mol/L)' });
    const [A, B, C] = sim.Y[sim.Y.length - 1], Q = C ** c / (A ** a * B ** b), K = k2 > 0 ? k1 / k2 : Infinity;
    root.querySelector('#k-res').innerHTML = `<div class="lab-kpis"><div><span>K<sub>c</sub> = k₁/k₂</span><b>${fmt(K)}</b></div><div><span>Q al final</span><b>${fmt(Q)}</b></div><div><span>[C] final</span><b>${fmt(C)} M</b></div><div><span>Conversión de A</span><b>${fmt((1 - A / (num(root, 'k-A0') + (add > 0 ? add : 0))) * 100, 1)} %</b></div></div>
      <p class="small muted">${Math.abs(Q / K - 1) < 0.02 ? 'El sistema llegó al equilibrio (Q ≈ K).' : 'Aún no alcanza el equilibrio: aumenta el tiempo de simulación.'} ${add > 0 ? 'Fíjate en el salto a la mitad: al agregar A, la reacción vuelve a avanzar hacia C hasta recuperar el mismo K (Le Châtelier).' : ''}</p>`;
  };
  root.querySelector('#k-sim').onclick = cin; cin();
}

/* =================== MATEMÁTICA =================== */
function pMate(root) {
  const temas = Object.entries(TEMAS);
  root.innerHTML = `
    <section class="card card-pad lab-card">
      <h2 class="lab-h">📈 Graficador de funciones</h2>
      <p class="muted small">Escribe f(x) con sintaxis normal: <code>x^2 - 4x + 3</code>, <code>sin(x)</code>, <code>2^x</code>, <code>log(x)</code>, <code>sqrt(x)</code>, <code>abs(x)</code>, <code>exp(-x)</code>. Calcula la derivada simbólica, las raíces, el vértice y el área bajo la curva.</p>
      <div class="lab-fila"><input class="input" id="m-f" value="x^3 - 3x^2 - x + 3" autocomplete="off"><button class="btn btn-primary" id="m-g">Graficar</button></div>
      <div class="lab-grid">${campo('m-x0', 'x mín', -3)}${campo('m-x1', 'x máx', 5)}${campo('m-a', 'Integral desde a', 0)}${campo('m-b', 'hasta b', 1)}</div>
      <label class="lab-check"><input type="checkbox" id="m-d" checked> Mostrar la derivada f′(x)</label>
      <div class="lab-chart"><canvas id="m-ch"></canvas></div><div id="m-res"></div>
    </section>
    <section class="card card-pad lab-card">
      <h2 class="lab-h">🧩 Resolver ecuaciones y sistemas paso a paso</h2>
      <p class="muted small">Una ecuación por línea. Con una línea se resuelve una ecuación en x (lineal, cuadrática o de grado mayor); con 2 o 3 líneas, un sistema lineal en x, y, z.</p>
      <textarea class="input" id="s-in" rows="3">2x + 3y = 12
x - y = 1</textarea>
      <div class="lab-chips">${['3x - 7 = 2x + 5', '2x^2 - 3x - 5 = 0', 'x^2 + 4x + 13 = 0', 'x^3 - 6x^2 + 11x - 6 = 0', '2x + 3y = 12\nx - y = 1', 'x + y + z = 6\n2x - y + z = 3\nx + 2y - z = 2'].map(e => `<button class="chip chip-btn" data-s="${esc(e)}">${esc(e.replace(/\n/g, ' ; '))}</button>`).join('')}</div>
      <button class="btn btn-primary" id="s-go">Resolver</button><div id="s-res"></div>
    </section>
    <section class="card card-pad lab-card">
      <h2 class="lab-h">🎯 Práctica de razonamiento numérico</h2>
      <p class="muted small">Ejercicios generados al azar (nunca se repiten igual) con la solución explicada. Temas del examen de ingreso.</p>
      <div class="lab-fila"><select class="input" id="p-tema"><option value="mix">🎲 Todos los temas</option>${temas.map(([k, t]) => `<option value="${k}">${t.nombre}</option>`).join('')}</select><button class="btn" id="p-nuevo">Nuevo ejercicio</button></div>
      <div id="p-box"></div><div class="small muted" id="p-score"></div>
    </section>${FUENTES}`;
  // graficador
  const graf = () => {
    const out = root.querySelector('#m-res');
    try {
      const txt = root.querySelector('#m-f').value, nodo = math.parse(txt), f = nodo.compile();
      const der = math.simplify(math.derivative(nodo, 'x')), fd = der.compile();
      const x0 = num(root, 'm-x0'), x1 = num(root, 'm-x1'), N = 500;
      const ev = (g, x) => { try { const v = g.evaluate({ x }); return typeof v === 'number' && isFinite(v) ? v : null; } catch { return null; } };
      const pts = [], dps = []; for (let i = 0; i <= N; i++) { const x = x0 + (x1 - x0) * i / N; pts.push({ x, y: ev(f, x) }); dps.push({ x, y: ev(fd, x) }); }
      const ys = pts.map(p => p.y).filter(v => v != null).sort((a, b) => a - b), lim = [ys[Math.floor(ys.length * 0.02)], ys[Math.floor(ys.length * 0.98)]];
      const recorta = arr => arr.map(p => (p.y == null || p.y < lim[0] - (lim[1] - lim[0]) * 2 || p.y > lim[1] + (lim[1] - lim[0]) * 2 ? { x: p.x, y: null } : p));
      // raíces y extremos: cambios de signo refinados por bisección
      const ceros = (g) => { const r = []; for (let i = 1; i <= N; i++) { let a = pts[i - 1].x, b = pts[i].x, fa = ev(g, a), fb = ev(g, b); if (fa == null || fb == null) continue; if (fa === 0) { r.push(a); continue; } if (fa * fb < 0) { for (let k = 0; k < 60; k++) { const m = (a + b) / 2, fm = ev(g, m); if (fa * fm <= 0) b = m; else { a = m; fa = fm; } } r.push((a + b) / 2); } } return r; };
      const raices = ceros(f), crit = ceros(fd);
      const a = num(root, 'm-a'), b = num(root, 'm-b'); let area = 0; const M = 1000, h = (b - a) / M;
      for (let i = 0; i < M; i++) { const u = a + i * h; area += h / 6 * ((ev(f, u) ?? 0) + 4 * (ev(f, u + h / 2) ?? 0) + (ev(f, u + h) ?? 0)); }
      const series = [{ n: 'f(x) = ' + txt, d: recorta(pts), w: 2.6 }];
      if (root.querySelector('#m-d').checked) series.push({ n: "f′(x) = " + der.toString(), d: recorta(dps), dash: [6, 4], c: '#e8456b' });
      series.push({ n: 'raíces', d: raices.map(x => ({ x, y: 0 })), puntos: 5, linea: false, c: '#1fb58f' });
      if (crit.length) series.push({ n: 'máx./mín.', d: crit.map(x => ({ x, y: ev(f, x) })), puntos: 5, linea: false, c: '#f0a020' });
      graficar(root.querySelector('#m-ch'), series, { x: 'x', y: 'y' });
      out.innerHTML = `<div class="lab-kpis">
        <div><span>Derivada</span><b>f′(x) = ${esc(der.toString())}</b></div>
        <div><span>Raíces en el intervalo</span><b>${raices.length ? raices.map(x => fmt(x, 4)).join(' ; ') : 'ninguna'}</b></div>
        <div><span>Puntos críticos (f′ = 0)</span><b>${crit.length ? crit.map(x => `x = ${fmt(x, 3)} (${(ev(fd, x - 1e-3) ?? 0) > 0 ? 'máx.' : 'mín.'})`).join(' ; ') : 'ninguno'}</b></div>
        <div><span>∫ f(x) dx de ${a} a ${b}</span><b>${fmt(area, 5)}</b></div></div>
        <p class="small muted">Las raíces se hallan por cambio de signo y bisección; la integral, por la regla de Simpson (1000 subintervalos). En un máximo la derivada pasa de + a −; en un mínimo, de − a +.</p>`;
    } catch (e) { out.innerHTML = `<div class="callout">⚠️ No pude interpretar la función: ${esc(e.message)}</div>`; }
  };
  root.querySelector('#m-g').onclick = graf; root.querySelector('#m-d').onchange = graf; root.querySelector('#m-f').addEventListener('keydown', e => { if (e.key === 'Enter') graf(); }); graf();
  // resolvedor
  const resolver = () => {
    const out = root.querySelector('#s-res');
    const lineas = root.querySelector('#s-in').value.split('\n').map(l => l.trim()).filter(Boolean);
    const aExpr = l => { const p = l.split('='); if (p.length !== 2) throw new Error(`Falta el signo = en «${l}»`); return math.parse(`(${p[0]}) - (${p[1]})`); };
    try {
      if (lineas.length === 1) {
        const e = aExpr(lineas[0]); const rz = math.rationalize(e, {}, true); const co = rz.coefficients.map(c => Number(c)); const g = co.length - 1;
        if (!rz.variables.length || rz.variables.length > 1 || rz.variables[0] !== 'x') throw new Error('Usa una sola incógnita llamada x.');
        let pasos = [`Pasa todo al lado izquierdo y simplifica: <b>${esc(math.simplify(e).toString())} = 0</b> (grado ${g}).`], sol = [];
        if (g === 1) { sol = [-co[0] / co[1]]; pasos.push(`Despeja: ${fmt(co[1])}·x = ${fmt(-co[0])} → x = ${fmt(-co[0])} / ${fmt(co[1])} = <b>${fmt(sol[0], 6)}</b>`); }
        else if (g === 2) {
          const [c, b, a] = co, D = b * b - 4 * a * c;
          pasos.push(`Coeficientes: a = ${fmt(a)}, b = ${fmt(b)}, c = ${fmt(c)}.`, `Discriminante: Δ = b² − 4ac = ${fmt(b * b)} − ${fmt(4 * a * c)} = <b>${fmt(D)}</b> → ${D > 0 ? 'dos raíces reales distintas' : D === 0 ? 'una raíz real doble' : 'dos raíces complejas conjugadas'}.`);
          if (D >= 0) { sol = [(-b + Math.sqrt(D)) / (2 * a), (-b - Math.sqrt(D)) / (2 * a)]; pasos.push(`x = (−b ± √Δ) / 2a = (${fmt(-b)} ± ${fmt(Math.sqrt(D), 4)}) / ${fmt(2 * a)}`, `x₁ = <b>${fmt(sol[0], 6)}</b>, x₂ = <b>${fmt(sol[1], 6)}</b>`, `Comprobación (Vieta): x₁ + x₂ = ${fmt(sol[0] + sol[1], 4)} = −b/a; x₁·x₂ = ${fmt(sol[0] * sol[1], 4)} = c/a.`); }
          else { const re = -b / (2 * a), im = Math.sqrt(-D) / (2 * a); pasos.push(`x = ${fmt(re, 4)} ± ${fmt(Math.abs(im), 4)}i (no corta el eje x).`); }
          pasos.push(`Vértice de la parábola: (${fmt(-b / (2 * a), 4)}, ${fmt(c - b * b / (4 * a), 4)}); abre hacia ${a > 0 ? 'arriba' : 'abajo'}.`);
        } else {
          const f = e.compile(), r = []; let prev = f.evaluate({ x: -100 });
          for (let x = -100 + 0.01; x <= 100; x += 0.01) { const v = f.evaluate({ x }); if (prev * v <= 0) { let a = x - 0.01, b = x; for (let k = 0; k < 60; k++) { const m = (a + b) / 2; (f.evaluate({ x: a }) * f.evaluate({ x: m }) <= 0) ? (b = m) : (a = m); } const z = (a + b) / 2; if (!r.some(q => Math.abs(q - z) < 1e-6)) r.push(z); } prev = v; }
          sol = r; pasos.push(`Para grado ${g} se buscan raíces reales numéricamente (cambio de signo + bisección en [−100, 100]).`, `Raíces reales: <b>${r.map(v => fmt(v, 6)).join(' ; ') || 'ninguna'}</b>`, `Teorema de las raíces racionales: las posibles raíces enteras dividen al término independiente (${fmt(co[0])}).`);
        }
        out.innerHTML = `<ol class="lab-pasos">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
      } else {
        const vars = ['x', 'y', 'z'].slice(0, lineas.length), exprs = lineas.map(aExpr).map(e => e.compile());
        const cero = Object.fromEntries(vars.map(v => [v, 0]));
        const A = exprs.map(f => vars.map(v => f.evaluate({ ...cero, [v]: 1 }) - f.evaluate(cero))), B = exprs.map(f => -f.evaluate(cero));
        exprs.forEach((f, i) => { const prueba = Object.fromEntries(vars.map(v => [v, 1.7])); if (Math.abs(f.evaluate(prueba) - (A[i].reduce((s, a) => s + a * 1.7, 0) - B[i])) > 1e-9) throw new Error('El sistema no es lineal.'); });
        const det = math.det(A); if (Math.abs(det) < 1e-12) throw new Error('El determinante es 0: el sistema no tiene solución única (es incompatible o tiene infinitas soluciones).');
        const sol = math.lusolve(A, B).map(r => r[0]);
        const dets = vars.map((_, k) => math.det(A.map((fila, i) => fila.map((v, j) => (j === k ? B[i] : v)))));
        out.innerHTML = `<ol class="lab-pasos"><li>Forma matricial A·X = B con A = [${A.map(f => f.map(v => fmt(v)).join(', ')).join(' ; ')}] y B = [${B.map(v => fmt(v)).join(', ')}].</li>
          <li>Determinante del sistema: Δ = <b>${fmt(det)}</b> ≠ 0 → solución única (regla de Cramer).</li>
          ${vars.map((v, k) => `<li>Δ${v} (columna ${k + 1} reemplazada por B) = ${fmt(dets[k])} → ${v} = Δ${v}/Δ = <b>${fmt(sol[k], 6)}</b></li>`).join('')}
          <li>Comprobación: ${lineas.map((l, i) => `${esc(l)} ✔`).join(' · ')}</li></ol>`;
      }
    } catch (e) { out.innerHTML = `<div class="callout">⚠️ ${esc(e.message)}</div>`; }
  };
  root.querySelector('#s-go').onclick = resolver;
  root.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { root.querySelector('#s-in').value = b.dataset.s; resolver(); });
  resolver();
  // práctica
  let marcador = { ok: 0, total: 0 }; try { marcador = JSON.parse(localStorage.getItem('lab-practica')) || marcador; } catch { /* sin almacenamiento */ }
  const box = root.querySelector('#p-box'), sc = root.querySelector('#p-score');
  const pintarScore = () => { sc.textContent = marcador.total ? `Llevas ${marcador.ok} de ${marcador.total} correctas (${Math.round(marcador.ok / marcador.total * 100)} %).` : ''; };
  const nuevo = () => {
    const sel = root.querySelector('#p-tema').value, k = sel === 'mix' ? temas[Math.floor(Math.random() * temas.length)][0] : sel, ej = TEMAS[k].gen();
    box.innerHTML = `<div class="lab-ej"><div class="small muted">${TEMAS[k].nombre}</div><div class="lab-ej-q">${esc(ej.q).replace(/\n/g, '<br>')}</div>
      <div class="lab-fila"><input class="input" id="p-r" placeholder="Tu respuesta" autocomplete="off" inputmode="decimal"><button class="btn btn-primary" id="p-ok">Comprobar</button><button class="btn" id="p-ver">Ver solución</button></div><div id="p-fb"></div></div>`;
    const mostrar = (bien) => {
      box.querySelector('#p-fb').innerHTML = `<div class="callout ${bien ? 'key' : ''}">${bien === true ? '✅ ¡Correcto!' : bien === false ? `❌ No es correcto. La respuesta es <b>${esc(ej.rtxt ?? fmt(ej.r, 4))}</b>.` : `Respuesta: <b>${esc(ej.rtxt ?? fmt(ej.r, 4))}</b>`}<ol class="lab-pasos">${ej.pasos.map(p => `<li>${esc(p)}</li>`).join('')}</ol></div>`;
    };
    box.querySelector('#p-ok').onclick = () => {
      const v = leerRespuesta(box.querySelector('#p-r').value); if (!isFinite(v)) return window.toast?.('Escribe un número');
      const bien = Math.abs(v - ej.r) <= Math.max(0.011, Math.abs(ej.r) * 0.005);
      marcador.total++; if (bien) marcador.ok++; try { localStorage.setItem('lab-practica', JSON.stringify(marcador)); } catch { /* */ }
      mostrar(bien); pintarScore(); box.querySelector('#p-ok').disabled = true;
    };
    box.querySelector('#p-ver').onclick = () => mostrar(null);
    box.querySelector('#p-r').addEventListener('keydown', e => { if (e.key === 'Enter') box.querySelector('#p-ok').click(); });
  };
  root.querySelector('#p-nuevo').onclick = nuevo; root.querySelector('#p-tema').onchange = nuevo; nuevo(); pintarScore();
}

/* =================== REACTORES =================== */
function pReactores(root) {
  root.innerHTML = `
    <section class="card card-pad lab-card">
      <h2 class="lab-h">🏭 Simulador de reactores químicos ideales</h2>
      <p class="muted small">Reacción A → productos con ley de velocidad −r<sub>A</sub> = k(T)·C<sub>A</sub><sup>n</sup> y dependencia de Arrhenius. Elige el reactor, cambia las condiciones y compara.</p>
      <div class="lab-seg" id="r-tipo">${[['batch', 'Por lotes (batch)'], ['cstr', 'Tanque agitado continuo (CSTR)'], ['pfr', 'Flujo pistón (PFR)'], ['comp', 'CSTR vs PFR']].map(([k, n], i) => `<button data-r="${k}" class="${i ? '' : 'on'}">${n}</button>`).join('')}</div>
      <div class="lab-reactor-ilu" id="r-ilu"></div>
      <div class="lab-grid">
        ${campo('r-n', 'Orden n (0, 1, 2…)', 1)}${campo('r-k', 'k a T de referencia (unid. de orden n, 1/min si n=1)', 0.1)}${campo('r-tref', 'T de referencia (°C)', 50)}
        ${campo('r-ea', 'Energía de activación Ea (kJ/mol)', 60)}${campo('r-T', 'Temperatura de operación / entrada (°C)', 50)}${campo('r-ca0', 'C<sub>A0</sub> (mol/L)', 2)}
        ${campo('r-V', 'Volumen V (L)', 100)}${campo('r-v0', 'Caudal v₀ (L/min)', 10)}${campo('r-tf', 'Tiempo de simulación (min)', 60)}
        ${campo('r-x', 'Conversión objetivo X', 0.9)}${campo('r-dh', 'ΔH de reacción (kJ/mol)', -50)}${campo('r-cp', 'ρ·Cp de la mezcla (kJ/L·K)', 4.0)}
      </div>
      <label class="lab-check"><input type="checkbox" id="r-ad"> Operación adiabática (sin intercambio de calor: la temperatura cambia con la conversión)</label>
      <div class="lab-chart"><canvas id="r-ch"></canvas></div>
      <div class="lab-chart" id="r-ch2w" hidden><canvas id="r-ch2"></canvas></div>
      <div id="r-res"></div>
      ${teoria('Ecuaciones de diseño de los reactores ideales', `
        <p><b>Balance general de materia</b> para A: Entrada − Salida + Generación = Acumulación → F<sub>A0</sub> − F<sub>A</sub> + ∫r<sub>A</sub>dV = dN<sub>A</sub>/dt.</p>
        <p><b>Reactor por lotes (batch)</b>: no hay entrada ni salida. dC<sub>A</sub>/dt = r<sub>A</sub>. Para orden 1: C<sub>A</sub> = C<sub>A0</sub>e<sup>−kt</sup> y t = ln[1/(1−X)]/k. Se usa en producción pequeña y variada (farmacéutica, química fina).</p>
        <p><b>CSTR (tanque agitado continuo)</b>: mezcla perfecta, la salida tiene la composición del interior. V = F<sub>A0</sub>X/(−r<sub>A</sub>) y, para orden 1, X = kτ/(1 + kτ) con τ = V/v₀ (tiempo espacial). Opera siempre a la concentración más baja (la de salida), por eso necesita más volumen.</p>
        <p><b>PFR (flujo pistón)</b>: sin mezcla axial, la concentración baja a lo largo del tubo. dF<sub>A</sub>/dV = r<sub>A</sub> → V = F<sub>A0</sub>∫dX/(−r<sub>A</sub>). Para orden 1: X = 1 − e<sup>−kτ</sup>, igual que el batch con t = τ.</p>
        <p><b>Gráfica de Levenspiel</b>: se grafica F<sub>A0</sub>/(−r<sub>A</sub>) frente a X. El volumen del PFR es el área bajo la curva; el del CSTR, el rectángulo hasta X. Para órdenes positivos el PFR siempre requiere menos volumen.</p>
        <p><b>Arrhenius</b>: k = A·e<sup>−Ea/RT</sup>. Una Ea de 50–60 kJ/mol duplica k cada ≈10 °C.</p>
        <p><b>Balance de energía adiabático</b>: T = T₀ + ΔT<sub>ad</sub>·X, con ΔT<sub>ad</sub> = (−ΔH)·C<sub>A0</sub>/(ρC<sub>p</sub>). En una reacción exotérmica la temperatura sube, k crece y la reacción se acelera: puede haber «desboque térmico» (runaway). En un CSTR adiabático pueden existir hasta tres estados estacionarios (cortes entre el calor generado G(T) y el retirado R(T)); el del medio es inestable.</p>`)}
    </section>${FUENTES}`;
  let tipo = 'batch';
  const ILU = {
    batch: '<svg viewBox="0 0 120 80"><rect x="35" y="12" width="50" height="58" rx="10" fill="none" stroke="currentColor" stroke-width="3"/><rect x="38" y="34" width="44" height="33" rx="7" fill="#7a5cff55"/><path d="M60 4v44M48 48h24" stroke="currentColor" stroke-width="3"/></svg><span>Batch: se carga, reacciona un tiempo t y se descarga.</span>',
    cstr: '<svg viewBox="0 0 120 80"><rect x="35" y="12" width="50" height="58" rx="10" fill="none" stroke="currentColor" stroke-width="3"/><rect x="38" y="26" width="44" height="41" rx="7" fill="#e8456b44"/><path d="M60 4v44M48 48h24M8 20h30M82 60h30" stroke="currentColor" stroke-width="3"/><path d="M104 55l8 5-8 5M30 15l8 5-8 5" fill="none" stroke="currentColor" stroke-width="3"/></svg><span>CSTR: entra y sale flujo continuo; todo el tanque tiene la concentración de salida.</span>',
    pfr: '<svg viewBox="0 0 120 80"><defs><linearGradient id="gpfr"><stop offset="0" stop-color="#7a5cff" stop-opacity=".7"/><stop offset="1" stop-color="#1fb58f" stop-opacity=".5"/></linearGradient></defs><rect x="10" y="28" width="100" height="24" rx="12" fill="url(#gpfr)" stroke="currentColor" stroke-width="3"/><path d="M2 40h10M108 40h10" stroke="currentColor" stroke-width="3"/></svg><span>PFR: tubo donde cada «tapón» de fluido avanza sin mezclarse; C<sub>A</sub> baja a lo largo de V.</span>',
  };
  ILU.comp = ILU.cstr.replace('</span>', '') + ' vs ' + ILU.pfr.replace(/<span>.*<\/span>/, '') + '<span>Volumen necesario para la misma conversión.</span>';
  const par = () => ({ n: num(root, 'r-n'), kref: num(root, 'r-k'), Tref: num(root, 'r-tref'), Ea: num(root, 'r-ea'), T: num(root, 'r-T'), CA0: num(root, 'r-ca0'), V: num(root, 'r-V'), v0: num(root, 'r-v0') || 1, tf: num(root, 'r-tf') || 10, dH: num(root, 'r-dh'), rhoCp: num(root, 'r-cp') || 4, adiabatico: root.querySelector('#r-ad').checked });
  const sim = () => {
    const p = par(), out = root.querySelector('#r-res'), ch = root.querySelector('#r-ch'), ch2w = root.querySelector('#r-ch2w'); ch2w.hidden = true;
    root.querySelector('#r-ilu').innerHTML = ILU[tipo];
    const Xo = Math.min(0.999, Math.max(0.01, num(root, 'r-x'))), k = kDeT(p, p.T + 273.15), tau = p.V / p.v0;
    const dTad = (-p.dH) * p.CA0 / p.rhoCp;
    if (tipo === 'batch') {
      const d = batch(p); const tX = d.find(q => q.X >= Xo)?.t;
      graficar(ch, [{ n: 'C_A (mol/L)', d: d.map(q => ({ x: q.t, y: q.C })) }, { n: 'Conversión X', d: d.map(q => ({ x: q.t, y: q.X })), eje: 'y2', c: '#1fb58f' }, ...(p.adiabatico ? [{ n: 'T (°C)', d: d.map(q => ({ x: q.t, y: q.T })), eje: 'y2', c: '#f0a020', dash: [5, 4] }] : [])], { x: 'tiempo (min)', y: 'C_A (mol/L)', y2: p.adiabatico ? 'X  /  T (°C)' : 'X' });
      out.innerHTML = kpis([['k a la T de operación', fmt(k, 4)], ['Conversión final', fmt(d.at(-1).X * 100, 1) + ' %'], [`Tiempo para X = ${Xo}`, tX != null ? fmt(tX, 2) + ' min' : 'no se alcanza'], [p.adiabatico ? 'T final (ΔT_ad = ' + fmt(dTad, 1) + ' K)' : 'Tiempo teórico (isotérmico)', p.adiabatico ? fmt(d.at(-1).T, 1) + ' °C' : fmt(tiempoBatch(p, Xo), 2) + ' min']])
        + (p.adiabatico && dTad > 60 ? '<div class="callout">🔥 Gran aumento adiabático de temperatura: la velocidad se dispara al avanzar la reacción (riesgo de desboque térmico). En la práctica se usa una camisa de enfriamiento.</div>' : '');
    } else if (tipo === 'cstr') {
      const d = cstrTransitorio({ ...p, Cini: 0 }), ss = cstrEstacionario(p, tau);
      graficar(ch, [{ n: 'C_A en el tanque (arranque)', d: d.map(q => ({ x: q.t, y: q.C })) }, { n: 'C_A estacionaria', d: [{ x: 0, y: ss.C }, { x: p.tf, y: ss.C }], dash: [6, 4], c: '#e8456b' }], { x: 'tiempo (min)', y: 'C_A (mol/L)' });
      let extra = '';
      if (p.adiabatico) {
        const cal = cstrCalor(p); ch2w.hidden = false;
        graficar(root.querySelector('#r-ch2'), [{ n: 'Calor generado G(T)', d: cal.pts.map(q => ({ x: q.T, y: q.G })) }, { n: 'Calor retirado R(T)', d: cal.pts.map(q => ({ x: q.T, y: q.R })), c: '#3d8bfd' }], { x: 'T en el reactor (°C)', y: 'ΔT equivalente (K)' });
        const Xad = cal.cortes.length ? (Math.max(...cal.cortes) - p.T) / cal.ad : null;
        extra = `<div class="callout">Estados estacionarios (cortes G = R): <b>${cal.cortes.map(t => fmt(t, 1) + ' °C').join(' · ') || 'ninguno en el rango'}</b>${Xad != null ? ` · conversión adiabática en el estado más caliente: <b>${fmt(Math.min(1, Xad) * 100, 1)} %</b> (la de arriba es la isotérmica a la T de entrada)` : ''}${cal.cortes.length >= 3 ? ' — ¡multiplicidad! El estado intermedio es inestable: una pequeña perturbación lleva al reactor al estado de baja o de alta conversión (ignición/extinción).' : '.'}</div>`;
      }
      out.innerHTML = kpis([['Tiempo espacial τ = V/v₀', fmt(tau, 2) + ' min'], ['k·τ (Damköhler)', fmt(k * tau, 3)], ['Conversión estacionaria', fmt(ss.X * 100, 1) + ' %'], ['Producción de producto', fmt(p.v0 * p.CA0 * ss.X, 3) + ' mol/min']])
        + `<p class="small muted">Al arrancar con el tanque lleno de solvente, C<sub>A</sub> sube hasta el estado estacionario en ≈3–5 τ (régimen transitorio, cap. 7).</p>` + extra;
    } else if (tipo === 'pfr') {
      const d = pfr(p);
      graficar(ch, [{ n: 'C_A a lo largo del reactor', d: d.map(q => ({ x: q.V, y: q.C })) }, { n: 'Conversión X', d: d.map(q => ({ x: q.V, y: q.X })), eje: 'y2', c: '#1fb58f' }, ...(p.adiabatico ? [{ n: 'T (°C)', d: d.map(q => ({ x: q.V, y: q.T })), eje: 'y2', c: '#f0a020', dash: [5, 4] }] : [])], { x: 'volumen recorrido V (L)', y: 'C_A (mol/L)', y2: 'X' });
      out.innerHTML = kpis([['Tiempo espacial τ', fmt(tau, 2) + ' min'], ['Conversión a la salida', fmt(d.at(-1).X * 100, 1) + ' %'], ['Volumen para X objetivo', (d.find(q => q.X >= Xo)?.V != null ? fmt(d.find(q => q.X >= Xo).V, 1) + ' L' : '> V')], ['Producción', fmt(p.v0 * p.CA0 * d.at(-1).X, 3) + ' mol/min']]);
    } else {
      const c = comparar(p, Xo);
      graficar(ch, [{ n: 'F_A0/(−r_A)  (curva de Levenspiel)', d: c.lev.map(q => ({ x: q.X, y: q.y * p.v0 })), relleno: '#1fb58f33', c: '#1fb58f' }, { n: 'Volumen CSTR (rectángulo)', d: [{ x: 0, y: c.Vcstr / Xo }, { x: Xo, y: c.Vcstr / Xo }, { x: Xo, y: 0 }], c: '#e8456b', dash: [6, 4] }], { x: 'conversión X', y: 'F_A0/(−r_A)  (L)' });
      out.innerHTML = kpis([['Volumen CSTR', fmt(c.Vcstr, 1) + ' L'], ['Volumen PFR', fmt(c.Vpfr, 1) + ' L'], ['Relación CSTR/PFR', fmt(c.Vcstr / c.Vpfr, 2) + ' ×'], ['Conversión objetivo', fmt(Xo * 100, 1) + ' %']])
        + `<p class="small muted">El área verde bajo la curva es el volumen del PFR; el rectángulo rojo, el del CSTR. ${p.n > 0 ? 'Con orden positivo, el CSTR necesita más volumen porque trabaja todo el tiempo a la concentración baja de salida.' : 'Con orden 0 la velocidad no depende de la concentración y ambos reactores necesitan el mismo volumen.'}</p>`;
    }
  };
  const kpis = arr => `<div class="lab-kpis">${arr.map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('')}</div>`;
  root.querySelector('#r-tipo').onclick = e => { const b = e.target.closest('[data-r]'); if (!b) return; tipo = b.dataset.r; root.querySelectorAll('#r-tipo button').forEach(x => x.classList.toggle('on', x === b)); sim(); };
  root.querySelectorAll('.lab-grid input, #r-ad').forEach(i => i.addEventListener('change', sim));
  sim();
}

/* =================== BIOPROCESOS =================== */
function pBio(root) {
  root.innerHTML = `
    <section class="card card-pad lab-card">
      <h2 class="lab-h">🧫 Simulador de biorreactor</h2>
      <p class="muted small">Crecimiento microbiano con cinética de Monod, formación de producto (Luedeking-Piret), mantenimiento celular, muerte, inhibición por producto y transferencia de oxígeno (k<sub>L</sub>a). Elige un microorganismo y un modo de operación.</p>
      <div class="lab-fila"><select class="input" id="b-mic">${Object.entries(MICROS).map(([k, m]) => `<option value="${k}">${m.nombre}</option>`).join('')}</select></div>
      <div class="lab-seg" id="b-modo">${[['lote', 'Lote (batch)'], ['alimentado', 'Lote alimentado (fed-batch)'], ['continuo', 'Continuo (quimiostato)']].map(([k, n], i) => `<button data-m="${k}" class="${i ? '' : 'on'}">${n}</button>`).join('')}</div>
      <div class="lab-grid" id="b-par"></div>
      <div class="lab-chart lab-chart-alto"><canvas id="b-ch"></canvas></div>
      <div class="lab-chart" id="b-ch2w" hidden><canvas id="b-ch2"></canvas></div>
      <div id="b-res"></div>
      ${teoria('Crecimiento microbiano y modelos', `
        <p><b>Fases del crecimiento en lote</b>: 1) <b>latencia (lag)</b>, la célula se adapta al medio; 2) <b>exponencial</b>, crece a velocidad máxima: X = X₀e<sup>μt</sup>, tiempo de duplicación t<sub>d</sub> = ln2/μ; 3) <b>estacionaria</b>, se agota el sustrato o se acumulan inhibidores; 4) <b>muerte</b>.</p>
        <p><b>Ecuación de Monod</b>: μ = μ<sub>max</sub>·S/(K<sub>s</sub> + S). K<sub>s</sub> es la concentración de sustrato a la que μ = μ<sub>max</sub>/2: cuanto menor, más afinidad por el sustrato.</p>
        <p><b>Rendimiento</b> Y<sub>X/S</sub> = gramos de biomasa por gramo de sustrato consumido. <b>Mantenimiento</b> (Pirt): las células consumen sustrato aunque no crezcan: −dS/dt = (μ/Y<sub>X/S</sub> + m<sub>s</sub>)X.</p>
        <p><b>Producto (Luedeking-Piret)</b>: dP/dt = (α·μ + β)·X. Si α domina, el producto está <i>asociado al crecimiento</i> (etanol, ácido láctico); si β domina, es <i>no asociado</i> o metabolito secundario (penicilina, que se produce en la fase estacionaria; por eso se usa lote alimentado).</p>
        <p><b>Oxígeno</b>: es poco soluble (≈7,5 mg/L a 30 °C). Velocidad de transferencia OTR = k<sub>L</sub>a·(C* − C); velocidad de consumo OUR = q<sub>O₂</sub>·X. Si OUR supera a OTR el oxígeno disuelto cae bajo el nivel crítico y el cultivo se limita: se aumenta la agitación, la aireación o se usa aire enriquecido.</p>
        <p><b>Quimiostato</b>: se alimenta y se retira medio al mismo caudal (V constante). En estado estacionario μ = D (tasa de dilución F/V), S* = K<sub>s</sub>D/(μ<sub>max</sub> − D) y X* = Y<sub>X/S</sub>(S<sub>f</sub> − S*). Si D supera a μ<sub>max</sub>S<sub>f</sub>/(K<sub>s</sub>+S<sub>f</sub>) las células salen más rápido de lo que crecen: <b>lavado (washout)</b>.</p>
        <p><b>Tipos de biorreactores</b>: tanque agitado (el más usado; turbinas Rushton para dispersar aire), columna de burbujas y airlift (sin agitador, para células sensibles al corte), lecho fijo o fluidizado (células o enzimas inmovilizadas), fotobiorreactores (microalgas) y biorreactores de un solo uso (biofarmacéutica). Variables controladas: temperatura, pH, oxígeno disuelto, espuma y esterilidad.</p>`)}
    </section>${FUENTES}`;
  let modo = 'lote';
  const parHTML = (m) => [
    ['b-umax', 'μ<sub>max</sub> (1/h)', m.umax], ['b-ks', 'K<sub>s</sub> (g/L)', m.Ks], ['b-yxs', 'Y<sub>X/S</sub> (g/g)', m.Yxs], ['b-alfa', 'α (g P/g X)', m.alfa], ['b-beta', 'β (g P/g X·h)', m.beta],
    ['b-kd', 'k<sub>d</sub> muerte (1/h)', m.kd], ['b-ms', 'm<sub>s</sub> mantenimiento (g/g·h)', m.ms], ['b-pmax', 'P<sub>max</sub> inhibición (g/L, 0 = no)', m.Pmax], ['b-lag', 'Fase lag (h)', 2],
    ['b-x0', 'X₀ inóculo (g/L)', m.X0], ['b-s0', 'S₀ sustrato inicial (g/L)', modo === 'continuo' ? 0 : m.S0], ['b-v0', 'Volumen inicial (L)', 10], ['b-tf', 'Tiempo (h)', m.tf],
    ...(modo !== 'lote' ? [['b-F', modo === 'continuo' ? 'Caudal F (L/h) → D = F/V' : 'Alimentación F (L/h)', modo === 'continuo' ? 2 : 0.15], ['b-sf', 'S en la alimentación S<sub>f</sub> (g/L)', modo === 'continuo' ? m.S0 : 400]] : []),
    ...(m.aerobio ? [['b-kla', 'k<sub>L</sub>a (1/h)', m.kLa], ['b-yxo', 'Y<sub>X/O₂</sub> (g/g)', m.Yxo]] : []),
  ].map(([id, l, v]) => campo(id, l, v)).join('');
  const pintarPar = () => { const m = MICROS[root.querySelector('#b-mic').value]; root.querySelector('#b-par').innerHTML = parHTML(m); root.querySelectorAll('#b-par input').forEach(i => i.addEventListener('change', sim)); sim(); };
  const sim = () => {
    const m = MICROS[root.querySelector('#b-mic').value];
    const p = { modo, umax: num(root, 'b-umax'), Ks: num(root, 'b-ks'), Yxs: num(root, 'b-yxs') || 0.01, alfa: num(root, 'b-alfa'), beta: num(root, 'b-beta'), kd: num(root, 'b-kd'), ms: num(root, 'b-ms'), Pmax: num(root, 'b-pmax'),
      lag: num(root, 'b-lag'), X0: num(root, 'b-x0'), S0: num(root, 'b-s0'), V0: num(root, 'b-v0') || 1, tf: num(root, 'b-tf') || 10, F: modo !== 'lote' ? num(root, 'b-F') : 0, Sf: modo !== 'lote' ? num(root, 'b-sf') : 0,
      aerobio: m.aerobio, kLa: m.aerobio ? num(root, 'b-kla') : 0, Yxo: m.aerobio ? num(root, 'b-yxo') || 1 : 1 };
    const d = biorreactor(p), ult = d.at(-1);
    const series = [{ n: 'Biomasa X (g/L)', d: d.map(q => ({ x: q.t, y: q.X })), c: '#1fb58f', w: 2.8 }, { n: 'Sustrato S (g/L)', d: d.map(q => ({ x: q.t, y: q.S })), c: '#f0a020' }];
    if (p.alfa || p.beta) series.push({ n: `${m.producto} P (g/L)`, d: d.map(q => ({ x: q.t, y: q.P })), c: '#7a5cff' });
    if (p.aerobio) series.push({ n: 'O₂ disuelto (mg/L)', d: d.map(q => ({ x: q.t, y: q.C })), c: '#3d8bfd', eje: 'y2', dash: [5, 4] });
    if (modo === 'alimentado') series.push({ n: 'Volumen (L)', d: d.map(q => ({ x: q.t, y: q.V })), c: '#a0522d', eje: 'y2', dash: [2, 3] });
    graficar(root.querySelector('#b-ch'), series, { x: 'tiempo (h)', y: 'concentración (g/L)', y2: p.aerobio ? 'O₂ (mg/L)' : modo === 'alimentado' ? 'V (L)' : '' });
    // fases del crecimiento (sobre el lote): máxima velocidad específica observada y tiempo de agotamiento
    const td = Math.log(2) / p.umax, agot = d.find(q => q.S < 0.01 * (p.S0 || 1))?.t;
    const prodVol = ult.t > 0 ? ult.P / ult.t : 0, limO2 = p.aerobio && d.some(q => q.C < OXI.Ccrit);
    let res = `<div class="lab-kpis"><div><span>Tiempo de duplicación t<sub>d</sub></span><b>${fmt(td, 2)} h</b></div><div><span>Biomasa final</span><b>${fmt(ult.X, 2)} g/L</b></div><div><span>${p.alfa || p.beta ? m.producto + ' final' : 'Sustrato final'}</span><b>${fmt(p.alfa || p.beta ? ult.P : ult.S, 2)} g/L</b></div>
      <div><span>${p.alfa || p.beta ? 'Productividad' : 'Rendimiento global'}</span><b>${p.alfa || p.beta ? fmt(prodVol, 3) + ' g/L·h' : fmt(ult.X / Math.max(1e-6, modo === 'continuo' ? p.Sf - ult.S : p.S0 - ult.S + (modo === 'alimentado' ? p.F * ult.t * p.Sf / ult.V : 0)), 3) + ' g/g'}</b></div></div>`;
    if (modo === 'lote') res += `<p class="small muted">${agot ? `El sustrato se agota hacia las ${fmt(agot, 1)} h: allí termina la fase exponencial y empieza la estacionaria${p.kd > 0 ? '; luego la biomasa decae por muerte celular (k<sub>d</sub>)' : ''}.` : 'El sustrato no llegó a agotarse en el tiempo simulado.'} ${p.Pmax > 0 && ult.P > 0.8 * p.Pmax ? `El producto se acerca a P<sub>max</sub> e inhibe el crecimiento (por ejemplo, el etanol es tóxico para la propia levadura).` : ''}</p>`;
    if (modo === 'alimentado') res += `<p class="small muted">En lote alimentado se añade sustrato poco a poco: se evita la inhibición por exceso de sustrato y el efecto Crabtree, y se alarga la fase productiva. Es el modo estándar para penicilina, proteínas recombinantes e insulina. Volumen final: ${fmt(ult.V, 2)} L.</p>`;
    if (limO2) res += `<div class="callout">🫧 El oxígeno disuelto cayó por debajo de ${OXI.Ccrit} mg/L: el cultivo está <b>limitado por oxígeno</b>. Aumenta k<sub>L</sub>a (más agitación o aireación). Demanda máxima ≈ ${fmt(Math.max(...d.map(q => q.X)) * p.umax / p.Yxo * 1000, 0)} mg/L·h frente a una oferta máxima k<sub>L</sub>a·C* = ${fmt(p.kLa * OXI.Csat, 0)} mg/L·h.</div>`;
    const ch2w = root.querySelector('#b-ch2w'); ch2w.hidden = modo !== 'continuo';
    if (modo === 'continuo') {
      const q = quimiostato(p), D = p.F / p.V0;
      graficar(root.querySelector('#b-ch2'), [{ n: 'X* (g/L)', d: q.pts.map(o => ({ x: o.D, y: o.X })), c: '#1fb58f' }, { n: 'S* (g/L)', d: q.pts.map(o => ({ x: o.D, y: o.S })), c: '#f0a020' }, { n: 'Productividad D·X* (g/L·h)', d: q.pts.map(o => ({ x: o.D, y: o.prod })), c: '#7a5cff', eje: 'y2' }, { n: 'D actual', d: [{ x: D, y: 0 }, { x: D, y: Math.max(...q.pts.map(o => o.X)) }], c: '#e8456b', dash: [4, 4] }], { x: 'tasa de dilución D (1/h)', y: 'g/L', y2: 'g/L·h' });
      res += `<div class="lab-kpis"><div><span>Dilución actual D = F/V</span><b>${fmt(D, 3)} 1/h</b></div><div><span>D crítica (lavado)</span><b>${fmt(q.Dcrit, 3)} 1/h</b></div><div><span>D de máxima productividad</span><b>${fmt(q.opt.D, 3)} 1/h</b></div><div><span>Productividad máxima</span><b>${fmt(q.opt.prod, 3)} g/L·h</b></div></div>
        ${D >= q.Dcrit ? '<div class="callout">⚠️ D supera la dilución crítica: ocurre el <b>lavado</b> y la biomasa tiende a cero. Reduce el caudal.</div>' : `<p class="small muted">La gráfica inferior muestra el estado estacionario del quimiostato para cada D (modelo de Monod). En estado estacionario la velocidad de crecimiento iguala a la dilución: μ = D.</p>`}`;
    }
    root.querySelector('#b-res').innerHTML = res;
  };
  root.querySelector('#b-mic').onchange = pintarPar;
  root.querySelector('#b-modo').onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; modo = b.dataset.m; root.querySelectorAll('#b-modo button').forEach(x => x.classList.toggle('on', x === b)); pintarPar(); };
  pintarPar();
}
