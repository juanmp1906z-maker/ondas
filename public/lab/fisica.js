/* Laboratorio de física de Ondas: experimentos guiados con animación, registro de mediciones,
   gráfica y ajuste por mínimos cuadrados (como en un informe de laboratorio). */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const f = (v, d = 3) => (v == null || !isFinite(v) ? '—' : Number(v.toFixed(d)).toLocaleString('es'));
const PLANETAS = { Tierra: 9.81, Luna: 1.62, Marte: 3.71, Júpiter: 24.79, Venus: 8.87 };
const G0 = PLANETAS.Tierra;
const css = n => getComputedStyle(document.body).getPropertyValue(n).trim();

function regresion(pts) {
  const n = pts.length; if (n < 2) return null;
  const sx = pts.reduce((s, p) => s + p[0], 0), sy = pts.reduce((s, p) => s + p[1], 0), sxx = pts.reduce((s, p) => s + p[0] * p[0], 0), sxy = pts.reduce((s, p) => s + p[0] * p[1], 0);
  const m = (n * sxy - sx * sy) / (n * sxx - sx * sx), b = (sy - m * sx) / n, my = sy / n;
  const ssr = pts.reduce((s, p) => s + (p[1] - (m * p[0] + b)) ** 2, 0), sst = pts.reduce((s, p) => s + (p[1] - my) ** 2, 0);
  return { m, b, r2: sst ? 1 - ssr / sst : 1 };
}
const flecha = (g, x1, y1, x2, y2, color, txt) => {
  const a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1); if (L < 3) return;
  g.strokeStyle = g.fillStyle = color; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
  g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - 9 * Math.cos(a - 0.4), y2 - 9 * Math.sin(a - 0.4)); g.lineTo(x2 - 9 * Math.cos(a + 0.4), y2 - 9 * Math.sin(a + 0.4)); g.fill();
  if (txt) { g.font = 'bold 12px system-ui'; g.fillText(txt, x2 + 6, y2 - 4); }
};

/* ---------- experimentos ---------- */
const EXP = {
  pendulo: {
    nombre: 'Péndulo simple', ico: '🕰️', objetivo: 'Determinar la aceleración de la gravedad midiendo el período de un péndulo para distintas longitudes.',
    controles: [['L', 'Longitud L (m)', 0.1, 2.5, 0.05, 1], ['th0', 'Ángulo inicial (°)', 2, 80, 1, 10], ['m', 'Masa (kg)', 0.05, 2, 0.05, 0.2], ['b', 'Rozamiento con el aire', 0, 0.5, 0.01, 0], ['g', 'Planeta', 'planeta', 'Tierra']],
    ini: p => ({ th: p.th0 * Math.PI / 180, w: 0, t: 0, cruces: [], T: null, prev: 0 }),
    paso(s, p, dt) { const g = PLANETAS[p.g]; for (let k = 0; k < 10; k++) { const h = dt / 10; const a = -(g / p.L) * Math.sin(s.th) - p.b * s.w; s.w += a * h; s.th += s.w * h; s.t += h; if (s.prev < 0 && s.w >= 0) { s.cruces.push(s.t); if (s.cruces.length > 1) s.T = s.cruces.at(-1) - s.cruces.at(-2); } s.prev = s.w; } },
    dibujar(g, s, p, W, H) {
      const esc_ = Math.min(H * 0.8 / 2.6, W / 6), ox = W / 2, oy = 30, x = ox + Math.sin(s.th) * p.L * esc_, y = oy + Math.cos(s.th) * p.L * esc_;
      g.fillStyle = css('--muted'); g.fillRect(ox - 60, oy - 8, 120, 8);
      g.setLineDash([4, 4]); g.strokeStyle = css('--border'); g.beginPath(); g.moveTo(ox, oy); g.lineTo(ox, oy + p.L * esc_ + 20); g.stroke(); g.setLineDash([]);
      g.strokeStyle = css('--text'); g.lineWidth = 2; g.beginPath(); g.moveTo(ox, oy); g.lineTo(x, y); g.stroke();
      const r = 8 + Math.cbrt(p.m) * 10; const gr = g.createRadialGradient(x - r / 3, y - r / 3, 2, x, y, r); gr.addColorStop(0, '#b7a6ff'); gr.addColorStop(1, '#5b3fd6'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      flecha(g, x, y, x, y + 40, '#e8456b', 'mg'); flecha(g, x, y, x + (ox - x) * 0.35, y + (oy - y) * 0.35, '#1fb58f', 'T');
    },
    lecturas: (s, p) => [['Período medido', s.T ? f(s.T, 3) + ' s' : 'midiendo…'], ['Período teórico 2π√(L/g)', f(2 * Math.PI * Math.sqrt(p.L / PLANETAS[p.g]), 3) + ' s'], ['Ángulo actual', f(s.th * 180 / Math.PI, 1) + '°'], ['Energía', f(p.m * PLANETAS[p.g] * p.L * (1 - Math.cos(s.th)) + 0.5 * p.m * (s.w * p.L) ** 2, 3) + ' J']],
    medir: (s, p) => (s.T ? [p.L, s.T * s.T, `L = ${p.L} m, T = ${f(s.T, 3)} s`] : null), ejes: ['L (m)', 'T² (s²)'],
    interpretar: r => `T² = (4π²/g)·L → pendiente = 4π²/g. <b>g = 4π² / ${f(r.m, 4)} = ${f(4 * Math.PI ** 2 / r.m, 3)} m/s²</b>.`,
    procedimiento: ['Elige una longitud y un ángulo pequeño (menos de 15°: la fórmula vale para oscilaciones pequeñas).', 'Espera dos oscilaciones para que se mida el período y pulsa «Registrar medición».', 'Repite con al menos 5 longitudes diferentes.', 'Observa la gráfica T² vs L: debe ser una recta que pasa por el origen. De su pendiente se obtiene g.', 'Prueba en la Luna o en Júpiter, y con ángulos grandes (80°): ¿se cumple todavía la fórmula?'],
    teoria: '<p>Para ángulos pequeños, sen θ ≈ θ y el movimiento es armónico simple: <b>T = 2π√(L/g)</b>. El período NO depende de la masa ni de la amplitud (isocronismo, descubierto por Galileo). Para ángulos grandes el período real es mayor.</p><p>Energía: en el punto más alto toda es potencial (mgh); en el más bajo toda es cinética (½mv²).</p>',
  },
  resorte: {
    nombre: 'Masa y resorte (ley de Hooke)', ico: '🌀', objetivo: 'Comprobar la ley de Hooke y obtener la constante elástica k a partir del período de oscilación.',
    controles: [['k', 'Constante k (N/m)', 5, 200, 1, 40], ['m', 'Masa (kg)', 0.1, 5, 0.05, 1], ['A', 'Estiramiento inicial (m)', 0.02, 0.4, 0.01, 0.15], ['b', 'Amortiguamiento (kg/s)', 0, 5, 0.1, 0]],
    ini: p => ({ x: p.A, v: 0, t: 0, cruces: [], T: null, prev: 0 }),
    paso(s, p, dt) { for (let k = 0; k < 10; k++) { const h = dt / 10; const a = (-p.k * s.x - p.b * s.v) / p.m; s.v += a * h; s.x += s.v * h; s.t += h; if (s.prev < 0 && s.v >= 0) { s.cruces.push(s.t); if (s.cruces.length > 1) s.T = s.cruces.at(-1) - s.cruces.at(-2); } s.prev = s.v; } },
    dibujar(g, s, p, W, H) {
      const ox = W / 2, eq = H * 0.55, esc_ = H * 0.6, y = eq + s.x * esc_, top = 20;
      g.fillStyle = css('--muted'); g.fillRect(ox - 60, top - 8, 120, 8);
      g.strokeStyle = css('--text'); g.lineWidth = 2; g.beginPath(); g.moveTo(ox, top); const n = 16; for (let i = 1; i <= n; i++) g.lineTo(ox + (i % 2 ? 14 : -14), top + (y - 25 - top) * i / n); g.lineTo(ox, y - 25); g.stroke();
      const lado = 30 + Math.cbrt(p.m) * 14; g.fillStyle = '#7a5cff'; g.fillRect(ox - lado / 2, y - 25, lado, lado); g.fillStyle = '#fff'; g.font = 'bold 12px system-ui'; g.textAlign = 'center'; g.fillText(p.m + ' kg', ox, y - 25 + lado / 2 + 4); g.textAlign = 'start';
      g.setLineDash([5, 5]); g.strokeStyle = '#1fb58f'; g.beginPath(); g.moveTo(ox - 90, eq - 25); g.lineTo(ox + 90, eq - 25); g.stroke(); g.setLineDash([]); g.fillStyle = '#1fb58f'; g.fillText('equilibrio', ox + 70, eq - 30);
      flecha(g, ox + lado / 2 + 10, y - 10, ox + lado / 2 + 10, y - 10 - s.x * p.k * 1.2, '#e8456b', 'F = −kx');
    },
    lecturas: (s, p) => [['Período medido', s.T ? f(s.T, 3) + ' s' : 'midiendo…'], ['Período teórico 2π√(m/k)', f(2 * Math.PI * Math.sqrt(p.m / p.k), 3) + ' s'], ['Fuerza del resorte', f(-p.k * s.x, 2) + ' N'], ['E. potencial elástica ½kx²', f(0.5 * p.k * s.x * s.x, 3) + ' J']],
    medir: (s, p) => (s.T ? [p.m, s.T * s.T, `m = ${p.m} kg, T = ${f(s.T, 3)} s`] : null), ejes: ['m (kg)', 'T² (s²)'],
    interpretar: r => `T² = (4π²/k)·m → <b>k = 4π² / pendiente = ${f(4 * Math.PI ** 2 / r.m, 2)} N/m</b>.`,
    procedimiento: ['Fija k y cambia la masa; registra el período para 5 masas distintas.', 'La gráfica T² vs m debe ser una recta: de la pendiente se obtiene k.', 'Activa el amortiguamiento para ver cómo la amplitud decae exponencialmente.'],
    teoria: '<p><b>Ley de Hooke</b>: F = −k·x. La fuerza es proporcional al estiramiento y opuesta a él. Produce un movimiento armónico simple con ω = √(k/m) y <b>T = 2π√(m/k)</b>.</p><p>La energía se intercambia entre cinética (½mv²) y potencial elástica (½kx²).</p>',
  },
  proyectil: {
    nombre: 'Tiro parabólico', ico: '🎯', objetivo: 'Estudiar cómo el ángulo y la velocidad determinan el alcance, y el efecto del aire.',
    controles: [['v0', 'Velocidad inicial (m/s)', 5, 60, 1, 25], ['ang', 'Ángulo (°)', 5, 85, 1, 45], ['h0', 'Altura inicial (m)', 0, 30, 1, 0], ['cd', 'Resistencia del aire', 0, 0.05, 0.001, 0], ['g', 'Planeta', 'planeta', 'Tierra']],
    ini: p => ({ x: 0, y: p.h0, vx: p.v0 * Math.cos(p.ang * Math.PI / 180), vy: p.v0 * Math.sin(p.ang * Math.PI / 180), t: 0, tray: [[0, p.h0]], fin: false, ymax: p.h0 }),
    paso(s, p, dt) { if (s.fin) return; const g = PLANETAS[p.g]; for (let k = 0; k < 10; k++) { const h = dt / 10, v = Math.hypot(s.vx, s.vy); s.vx += -p.cd * v * s.vx * h; s.vy += (-g - p.cd * v * s.vy) * h; s.x += s.vx * h; s.y += s.vy * h; s.t += h; s.ymax = Math.max(s.ymax, s.y); if (s.y < 0) { s.y = 0; s.fin = true; break; } } s.tray.push([s.x, s.y]); },
    dibujar(g, s, p, W, H) {
      const G = PLANETAS[p.g], R = (p.v0 ** 2 * Math.sin(2 * p.ang * Math.PI / 180)) / G, ymax = p.h0 + (p.v0 * Math.sin(p.ang * Math.PI / 180)) ** 2 / (2 * G);
      const esc_ = Math.min((W - 60) / Math.max(R * 1.25, 10), (H - 50) / Math.max(ymax * 1.2, 5)), X = x => 30 + x * esc_, Y = y => H - 25 - y * esc_;
      g.strokeStyle = css('--border'); g.beginPath(); g.moveTo(0, Y(0)); g.lineTo(W, Y(0)); g.stroke();
      g.fillStyle = css('--muted'); g.font = '11px system-ui'; for (let m = 0; m <= R * 1.25; m += Math.max(5, Math.round(R / 50) * 10 || 5)) { g.fillText(m + ' m', X(m) - 8, Y(0) + 14); }
      g.fillStyle = '#8b7d6b'; g.fillRect(X(0) - 6, Y(p.h0), 12, p.h0 * esc_ + 1);
      g.strokeStyle = '#7a5cff'; g.lineWidth = 2; g.setLineDash([2, 4]); g.beginPath(); s.tray.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#e8456b'; g.beginPath(); g.arc(X(s.x), Y(s.y), 7, 0, 7); g.fill();
      flecha(g, X(s.x), Y(s.y), X(s.x) + s.vx * 2, Y(s.y) - s.vy * 2, '#1fb58f', 'v');
    },
    lecturas: (s, p) => { const G = PLANETAS[p.g], r = p.ang * Math.PI / 180; return [['Alcance', f(s.x, 2) + ' m' + (s.fin ? '' : ' …')], ['Alcance teórico (sin aire, h₀ = 0)', f(p.v0 ** 2 * Math.sin(2 * r) / G, 2) + ' m'], ['Altura máxima', f(s.ymax, 2) + ' m'], ['Tiempo de vuelo', f(s.t, 2) + ' s']]; },
    medir: (s, p) => (s.fin ? [p.ang, s.x, `θ = ${p.ang}°, alcance = ${f(s.x, 2)} m`] : null), ejes: ['ángulo (°)', 'alcance (m)'], sinAjuste: true,
    interpretar: (r, pts) => { const mx = pts.reduce((a, b) => (b[1] > a[1] ? b : a)); return `El mayor alcance medido fue con <b>${mx[0]}°</b>. Sin aire y desde el suelo, el máximo teórico está en 45°, y ángulos complementarios (30° y 60°) dan el mismo alcance.`; },
    procedimiento: ['Lanza con distintos ángulos (15°, 30°, 45°, 60°, 75°) y registra el alcance de cada tiro.', 'Comprueba que 45° da el mayor alcance y que 30° y 60° caen en el mismo lugar.', 'Agrega resistencia del aire: el ángulo óptimo baja de 45°.'],
    teoria: '<p>El movimiento se descompone en un <b>MRU horizontal</b> (vₓ = v₀cos θ constante) y un <b>MRUV vertical</b> (a = −g). Ecuaciones: x = v₀cos θ·t; y = h₀ + v₀sen θ·t − ½gt².</p><p>Alcance (h₀ = 0): R = v₀²·sen 2θ / g; altura máxima: H = (v₀ sen θ)² / 2g; tiempo de vuelo: 2v₀ sen θ / g.</p>',
  },
  plano: {
    nombre: 'Plano inclinado con rozamiento', ico: '📐', objetivo: 'Analizar las fuerzas sobre un bloque y medir su aceleración para obtener g y el coeficiente de rozamiento.',
    controles: [['ang', 'Ángulo del plano (°)', 0, 60, 1, 30], ['mu', 'Coeficiente de rozamiento μ', 0, 1, 0.01, 0.2], ['m', 'Masa (kg)', 0.5, 20, 0.5, 2]],
    ini: () => ({ d: 0, v: 0, t: 0, a: null, quieto: false }),
    paso(s, p, dt) { const r = p.ang * Math.PI / 180, a = G0 * (Math.sin(r) - p.mu * Math.cos(r)); if (a <= 0 && s.v <= 0) { s.quieto = true; s.a = 0; return; } s.a = a; s.v += a * dt; s.d += s.v * dt; s.t += dt; if (s.d > 4) { s.d = 4; s.v = 0; s.fin = true; } },
    dibujar(g, s, p, W, H) {
      const r = p.ang * Math.PI / 180, L = Math.min(W - 80, (H - 60) / Math.max(Math.sin(r), 0.2) * 0.9), x0 = 40, y0 = H - 30, xa = x0 + L * Math.cos(r), ya = y0 - L * Math.sin(r);
      g.fillStyle = css('--surface-2') || '#eee'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(xa, y0); g.lineTo(xa, ya); g.closePath(); g.fill(); g.strokeStyle = css('--text'); g.stroke();
      const pos = Math.min(s.d / 4, 1), bx = xa - (L - 30) * pos * Math.cos(r) - 20 * Math.cos(r), by = ya + (L - 30) * pos * Math.sin(r) + 20 * Math.sin(r);
      g.save(); g.translate(bx, by); g.rotate(-r); g.fillStyle = '#7a5cff'; g.fillRect(-18, -30, 36, 30); g.restore();
      const cx = bx - 15 * Math.sin(r), cy = by - 15 * Math.cos(r), k = 1.6;
      flecha(g, cx, cy, cx, cy + p.m * G0 * k / p.m * 4, '#e8456b', 'P'); flecha(g, cx, cy, cx - Math.sin(r) * Math.cos(r) * 40, cy - Math.cos(r) ** 2 * 40, '#1fb58f', 'N');
      if (p.mu > 0) flecha(g, cx, cy, cx + Math.cos(r) * 28 * p.mu * 2, cy - Math.sin(r) * 28 * p.mu * 2, '#f0a020', 'Fr');
      g.fillStyle = css('--text'); g.font = '13px system-ui'; g.fillText(`${p.ang}°`, xa - 40, y0 - 8);
    },
    lecturas: (s, p) => { const r = p.ang * Math.PI / 180; return [['Aceleración', s.quieto ? '0 (el bloque no desliza)' : f(s.a, 3) + ' m/s²'], ['Peso paralelo mg·sen θ', f(p.m * G0 * Math.sin(r), 2) + ' N'], ['Normal mg·cos θ', f(p.m * G0 * Math.cos(r), 2) + ' N'], ['Rozamiento μN', f(p.mu * p.m * G0 * Math.cos(r), 2) + ' N'], ['Ángulo crítico (tan θ = μ)', f(Math.atan(p.mu) * 180 / Math.PI, 1) + '°']]; },
    medir: (s, p) => { const r = p.ang * Math.PI / 180; return s.a != null ? [Math.sin(r) - p.mu * Math.cos(r), s.a, `θ = ${p.ang}°, μ = ${p.mu}, a = ${f(s.a, 3)} m/s²`] : null; }, ejes: ['sen θ − μ cos θ', 'a (m/s²)'],
    interpretar: r => `a = g·(sen θ − μ cos θ) → la pendiente es g: <b>g = ${f(r.m, 3)} m/s²</b>. La masa no influye en la aceleración.`,
    procedimiento: ['Registra la aceleración para varios ángulos (o varios μ).', 'Cambia la masa: verás que la aceleración no cambia.', 'Busca el ángulo mínimo para que el bloque empiece a deslizar: tan θ = μ.'],
    teoria: '<p>Fuerzas: peso P = mg (vertical), normal N = mg cos θ (perpendicular al plano) y rozamiento Fr = μN (opuesto al movimiento). Segunda ley de Newton a lo largo del plano: m·a = mg sen θ − μ mg cos θ → <b>a = g(sen θ − μ cos θ)</b>.</p>',
  },
  caida: {
    nombre: 'Caída libre y resistencia del aire', ico: '🪂', objetivo: 'Medir el tiempo de caída desde distintas alturas para obtener g, y ver la velocidad terminal.',
    controles: [['h', 'Altura (m)', 1, 100, 1, 20], ['m', 'Masa (kg)', 0.01, 80, 0.01, 1], ['A', 'Área frontal (m²)', 0.001, 1, 0.001, 0.01], ['aire', 'Con aire', 'bool', false], ['g', 'Planeta', 'planeta', 'Tierra']],
    ini: p => ({ y: p.h, v: 0, t: 0, fin: false }),
    paso(s, p, dt) { if (s.fin) return; const g = PLANETAS[p.g], k = p.aire ? 0.5 * 1.2 * 1.0 * p.A : 0; for (let i = 0; i < 10; i++) { const h = dt / 10; s.v += (g - k * s.v * s.v / p.m) * h; s.y -= s.v * h; s.t += h; if (s.y <= 0) { s.y = 0; s.fin = true; break; } } },
    dibujar(g, s, p, W, H) {
      const esc_ = (H - 50) / p.h, X = W / 2, Y = y => H - 25 - y * esc_;
      g.strokeStyle = css('--border'); g.beginPath(); g.moveTo(0, H - 25); g.lineTo(W, H - 25); g.stroke();
      g.fillStyle = css('--muted'); g.font = '11px system-ui'; for (let i = 0; i <= 4; i++) { const y = p.h * i / 4; g.fillText(f(y, 0) + ' m', 8, Y(y) + 4); g.fillRect(40, Y(y), 8, 1); }
      g.fillStyle = '#e8456b'; g.beginPath(); g.arc(X, Y(s.y), 10, 0, 7); g.fill();
      flecha(g, X + 16, Y(s.y), X + 16, Y(s.y) + Math.min(80, s.v * 3), '#1fb58f', 'v');
    },
    lecturas: (s, p) => { const g = PLANETAS[p.g], vt = p.aire ? Math.sqrt(2 * p.m * g / (1.2 * p.A)) : null; return [['Tiempo', f(s.t, 3) + ' s' + (s.fin ? '' : ' …')], ['Teórico √(2h/g)', f(Math.sqrt(2 * p.h / g), 3) + ' s'], ['Velocidad', f(s.v, 2) + ' m/s'], ['Velocidad terminal', vt ? f(vt, 1) + ' m/s' : 'sin aire: no hay']]; },
    medir: (s, p) => (s.fin ? [s.t * s.t, 2 * p.h, `h = ${p.h} m, t = ${f(s.t, 3)} s`] : null), ejes: ['t² (s²)', '2h (m)'],
    interpretar: r => `2h = g·t² → <b>g = ${f(r.m, 3)} m/s²</b>. Sin aire, todos los cuerpos caen igual sin importar su masa.`,
    procedimiento: ['Sin aire, suelta desde 5 alturas distintas y registra cada tiempo.', 'La gráfica 2h vs t² es una recta de pendiente g.', 'Activa el aire y compara una pluma (masa 0,01 kg, área 0,05 m²) con una piedra.'],
    teoria: '<p>Sin aire: h = ½gt², v = gt. Galileo mostró que todos los cuerpos caen con la misma aceleración. Con aire aparece una fuerza de arrastre F = ½ρC<sub>d</sub>Av² que crece con la velocidad hasta igualar al peso: entonces se alcanza la <b>velocidad terminal</b> v<sub>t</sub> = √(2mg/ρC<sub>d</sub>A).</p>',
  },
  choques: {
    nombre: 'Choques y cantidad de movimiento', ico: '🎱', objetivo: 'Comprobar la conservación de la cantidad de movimiento y analizar la energía en choques elásticos e inelásticos.',
    controles: [['m1', 'Masa 1 (kg)', 0.5, 10, 0.5, 2], ['v1', 'Velocidad 1 (m/s)', -5, 5, 0.1, 3], ['m2', 'Masa 2 (kg)', 0.5, 10, 0.5, 1], ['v2', 'Velocidad 2 (m/s)', -5, 5, 0.1, -1], ['e', 'Coef. de restitución e', 0, 1, 0.05, 1]],
    ini: p => ({ x1: -3, x2: 3, u1: p.v1, u2: p.v2, t: 0, chocado: false }),
    paso(s, p, dt) { s.x1 += s.u1 * dt; s.x2 += s.u2 * dt; s.t += dt; const r1 = 0.25 + Math.cbrt(p.m1) * 0.12, r2 = 0.25 + Math.cbrt(p.m2) * 0.12; if (!s.chocado && s.x2 - s.x1 <= r1 + r2 && s.u1 > s.u2) { const M = p.m1 + p.m2, v1 = s.u1, v2 = s.u2; s.u1 = (p.m1 * v1 + p.m2 * v2 + p.m2 * p.e * (v2 - v1)) / M; s.u2 = (p.m1 * v1 + p.m2 * v2 + p.m1 * p.e * (v1 - v2)) / M; s.chocado = true; } },
    dibujar(g, s, p, W, H) {
      const esc_ = W / 10, X = x => W / 2 + x * esc_, y = H / 2;
      g.strokeStyle = css('--border'); g.beginPath(); g.moveTo(0, y + 40); g.lineTo(W, y + 40); g.stroke();
      const r1 = (0.25 + Math.cbrt(p.m1) * 0.12) * esc_, r2 = (0.25 + Math.cbrt(p.m2) * 0.12) * esc_;
      g.fillStyle = '#7a5cff'; g.beginPath(); g.arc(X(s.x1), y, r1, 0, 7); g.fill(); g.fillStyle = '#e8456b'; g.beginPath(); g.arc(X(s.x2), y, r2, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.font = 'bold 12px system-ui'; g.textAlign = 'center'; g.fillText(p.m1 + ' kg', X(s.x1), y + 4); g.fillText(p.m2 + ' kg', X(s.x2), y + 4); g.textAlign = 'start';
      flecha(g, X(s.x1), y - r1 - 8, X(s.x1) + s.u1 * 15, y - r1 - 8, '#1fb58f'); flecha(g, X(s.x2), y - r2 - 8, X(s.x2) + s.u2 * 15, y - r2 - 8, '#1fb58f');
    },
    lecturas: (s, p) => { const p0 = p.m1 * p.v1 + p.m2 * p.v2, pf = p.m1 * s.u1 + p.m2 * s.u2, E0 = 0.5 * p.m1 * p.v1 ** 2 + 0.5 * p.m2 * p.v2 ** 2, Ef = 0.5 * p.m1 * s.u1 ** 2 + 0.5 * p.m2 * s.u2 ** 2; return [['p antes / después', `${f(p0, 2)} / ${f(pf, 2)} kg·m/s`], ['Energía cinética antes / después', `${f(E0, 2)} / ${f(Ef, 2)} J`], ['Velocidades finales', `${f(s.u1, 2)} y ${f(s.u2, 2)} m/s`], ['Energía perdida', f(E0 ? (1 - Ef / E0) * 100 : 0, 1) + ' %']]; },
    medir: (s, p) => { if (!s.chocado) return null; const E0 = 0.5 * p.m1 * p.v1 ** 2 + 0.5 * p.m2 * p.v2 ** 2, Ef = 0.5 * p.m1 * s.u1 ** 2 + 0.5 * p.m2 * s.u2 ** 2; return [p.e * p.e, Ef / E0, `e = ${p.e}: energía final ${f(Ef / E0 * 100, 1)} %`]; }, ejes: ['e²', 'E final / E inicial'],
    interpretar: r => `La cantidad de movimiento se conserva en todos los choques. La energía cinética solo se conserva si e = 1 (elástico). Recta: pendiente ${f(r.m, 3)}, ordenada ${f(r.b, 3)}.`,
    procedimiento: ['Haz choques con e = 1 (elástico), 0,5 y 0 (perfectamente inelástico: quedan unidos).', 'Comprueba que p antes = p después en todos los casos.', 'Masas iguales y e = 1: ¡intercambian velocidades (como en el billar)!'],
    teoria: '<p><b>Conservación de la cantidad de movimiento</b>: m₁v₁ + m₂v₂ = m₁v₁′ + m₂v₂′ (si no hay fuerzas externas). El coeficiente de restitución e = −(v₁′ − v₂′)/(v₁ − v₂) mide la elasticidad: e = 1 elástico (se conserva la energía cinética), 0 &lt; e &lt; 1 inelástico, e = 0 perfectamente inelástico.</p>',
  },
  ohm: {
    nombre: 'Ley de Ohm', ico: '⚡', objetivo: 'Medir la corriente para distintos voltajes y obtener la resistencia del circuito.',
    controles: [['V', 'Voltaje de la fuente (V)', 0, 24, 0.5, 6], ['R', 'Resistencia (Ω)', 1, 1000, 1, 100]],
    ini: () => ({ fase: 0 }),
    paso(s, p, dt) { s.fase += dt * p.V / p.R * 40; },
    dibujar(g, s, p, W, H) {
      const x0 = W * 0.2, x1 = W * 0.8, y0 = H * 0.25, y1 = H * 0.75;
      g.strokeStyle = css('--text'); g.lineWidth = 3; g.strokeRect(x0, y0, x1 - x0, y1 - y0);
      g.fillStyle = css('--surface') || '#fff'; g.fillRect(x0 - 16, (y0 + y1) / 2 - 22, 32, 44); g.strokeRect(x0 - 16, (y0 + y1) / 2 - 22, 32, 44); g.fillStyle = css('--text'); g.font = 'bold 13px system-ui'; g.fillText(p.V + ' V', x0 - 14, (y0 + y1) / 2 + 4);
      const rx = (x0 + x1) / 2; g.fillStyle = css('--surface') || '#fff'; g.fillRect(rx - 40, y0 - 12, 80, 24); g.strokeStyle = '#e8456b'; g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo(rx - 40 + i * 10, y0 + (i % 2 ? -10 : 10)); g.stroke(); g.fillStyle = css('--text'); g.fillText(p.R + ' Ω', rx - 18, y0 - 18);
      const per = 2 * ((x1 - x0) + (y1 - y0)); g.fillStyle = '#3d8bfd';
      for (let k = 0; k < 24; k++) { let d = ((k / 24) * per + s.fase * 10) % per; let x, y; if (d < x1 - x0) { x = x0 + d; y = y0; } else if ((d -= x1 - x0) < y1 - y0) { x = x1; y = y0 + d; } else if ((d -= y1 - y0) < x1 - x0) { x = x1 - d; y = y1; } else { d -= x1 - x0; x = x0; y = y1 - d; } g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
      g.fillStyle = css('--muted'); g.font = '12px system-ui'; g.fillText('● cargas en movimiento (sentido convencional)', x0, y1 + 24);
    },
    lecturas: (s, p) => [['Corriente I = V/R', f(p.V / p.R * 1000, 2) + ' mA'], ['Potencia P = V·I', f(p.V * p.V / p.R, 3) + ' W'], ['Energía en 1 h', f(p.V * p.V / p.R * 3600, 0) + ' J']],
    medir: (s, p) => [p.V, p.V / p.R, `V = ${p.V} V, I = ${f(p.V / p.R * 1000, 2)} mA`], ejes: ['V (V)', 'I (A)'],
    interpretar: r => `I = V/R → pendiente = 1/R: <b>R = ${f(1 / r.m, 1)} Ω</b>. Un material que cumple esta recta es óhmico.`,
    procedimiento: ['Deja fija la resistencia y registra la corriente para 5 voltajes.', 'La gráfica I vs V es una recta que pasa por el origen; su pendiente es 1/R.', 'Para practicar con circuitos reales, usa la pestaña Electrónica.'],
    teoria: '<p><b>Ley de Ohm</b>: V = I·R. La corriente es directamente proporcional al voltaje e inversamente proporcional a la resistencia. Unidades: voltio (V), amperio (A), ohmio (Ω). Potencia disipada: P = V·I = I²R = V²/R (efecto Joule). En serie las resistencias se suman; en paralelo, 1/R = 1/R₁ + 1/R₂.</p>',
  },
  snell: {
    nombre: 'Refracción de la luz (ley de Snell)', ico: '🔦', objetivo: 'Medir los ángulos de incidencia y refracción para obtener el índice de refracción de un material.',
    controles: [['n1', 'Índice del medio 1', 1, 2.5, 0.01, 1], ['n2', 'Índice del medio 2', 1, 2.5, 0.01, 1.5], ['th', 'Ángulo de incidencia (°)', 0, 89, 1, 40]],
    ini: () => ({}), paso() {},
    dibujar(g, s, p, W, H) {
      const cx = W / 2, cy = H / 2, R = Math.min(W, H) * 0.42, t1 = p.th * Math.PI / 180, sn = p.n1 / p.n2 * Math.sin(t1);
      g.fillStyle = 'rgba(61,139,253,0.06)'; g.fillRect(0, 0, W, cy); g.fillStyle = `rgba(61,139,253,${0.1 + (p.n2 - 1) * 0.15})`; g.fillRect(0, cy, W, H - cy);
      g.setLineDash([5, 5]); g.strokeStyle = css('--muted'); g.beginPath(); g.moveTo(cx, cy - R); g.lineTo(cx, cy + R); g.stroke(); g.setLineDash([]);
      g.strokeStyle = '#f0a020'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - R * Math.sin(t1), cy - R * Math.cos(t1)); g.lineTo(cx, cy); g.stroke();
      const refl = Math.abs(sn) > 1; const pr = refl ? 1 : Math.abs((p.n1 * Math.cos(t1) - p.n2 * Math.sqrt(1 - sn * sn)) / (p.n1 * Math.cos(t1) + p.n2 * Math.sqrt(1 - sn * sn))) ** 2;
      g.globalAlpha = 0.25 + pr * 0.75; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + R * Math.sin(t1), cy - R * Math.cos(t1)); g.stroke(); g.globalAlpha = 1;
      if (!refl) { const t2 = Math.asin(sn); g.strokeStyle = '#e8456b'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + R * Math.sin(t2), cy + R * Math.cos(t2)); g.stroke(); }
      g.fillStyle = css('--text'); g.font = '13px system-ui'; g.fillText(`n₁ = ${p.n1}`, 12, 22); g.fillText(`n₂ = ${p.n2}`, 12, cy + 22); if (refl) g.fillText('Reflexión total interna', cx + 20, cy + 40);
    },
    lecturas: (s, p) => { const sn = p.n1 / p.n2 * Math.sin(p.th * Math.PI / 180); return [['Ángulo de refracción', Math.abs(sn) > 1 ? 'no hay (reflexión total)' : f(Math.asin(sn) * 180 / Math.PI, 2) + '°'], ['Ángulo crítico', p.n1 > p.n2 ? f(Math.asin(p.n2 / p.n1) * 180 / Math.PI, 1) + '°' : 'no existe (n₁ < n₂)'], ['Velocidad de la luz en el medio 2', f(3e5 / p.n2, 0) + ' km/s']]; },
    medir: (s, p) => { const sn = p.n1 / p.n2 * Math.sin(p.th * Math.PI / 180); return Math.abs(sn) > 1 ? null : [Math.sin(p.th * Math.PI / 180), sn, `θ₁ = ${p.th}°, θ₂ = ${f(Math.asin(sn) * 180 / Math.PI, 2)}°`]; }, ejes: ['sen θ₁', 'sen θ₂'],
    interpretar: (r, pts, p) => `sen θ₂ = (n₁/n₂)·sen θ₁ → pendiente = n₁/n₂ = ${f(r.m, 4)} → <b>n₂ = ${f(p.n1 / r.m, 3)}</b> (agua 1,33; vidrio ≈ 1,5; diamante 2,42).`,
    procedimiento: ['Con n₁ = 1 (aire), registra 5 ángulos de incidencia.', 'La gráfica sen θ₂ vs sen θ₁ es una recta: obtén n₂.', 'Invierte los medios (n₁ = 1,5; n₂ = 1) y aumenta el ángulo: busca la reflexión total interna (así funciona la fibra óptica).'],
    teoria: '<p>Al pasar de un medio a otro la luz cambia de velocidad (v = c/n) y se desvía: <b>n₁·sen θ₁ = n₂·sen θ₂</b>. Al pasar a un medio más denso se acerca a la normal. Si va de un medio más denso a uno menos denso y el ángulo supera el crítico (sen θc = n₂/n₁), toda la luz se refleja.</p>',
  },
  lente: {
    nombre: 'Lente convergente', ico: '🔍', objetivo: 'Comprobar la ecuación de las lentes delgadas y obtener la distancia focal.',
    controles: [['fl', 'Distancia focal f (cm)', 5, 30, 0.5, 10], ['d0', 'Distancia del objeto (cm)', 3, 60, 0.5, 25], ['ho', 'Altura del objeto (cm)', 1, 8, 0.5, 4]],
    ini: () => ({}), paso() {},
    dibujar(g, s, p, W, H) {
      const esc_ = W / 140, cx = W / 2, cy = H / 2, X = x => cx + x * esc_, Y = y => cy - y * esc_ * 1.5;
      const di = 1 / (1 / p.fl - 1 / p.d0), hi = -p.ho * di / p.d0;
      g.strokeStyle = css('--border'); g.beginPath(); g.moveTo(0, cy); g.lineTo(W, cy); g.stroke();
      g.strokeStyle = '#3d8bfd'; g.lineWidth = 3; g.beginPath(); g.ellipse(cx, cy, 6, H * 0.4, 0, 0, 7); g.stroke();
      g.fillStyle = css('--text'); for (const x of [-p.fl, p.fl, -2 * p.fl, 2 * p.fl]) { g.beginPath(); g.arc(X(x), cy, 3, 0, 7); g.fill(); } g.font = '11px system-ui'; g.fillText('F', X(p.fl) - 3, cy + 16); g.fillText('F', X(-p.fl) - 3, cy + 16); g.fillText('2F', X(2 * p.fl) - 6, cy + 16);
      flecha(g, X(-p.d0), cy, X(-p.d0), Y(p.ho), '#1fb58f', 'objeto');
      const rayo = (pts, col) => { g.strokeStyle = col; g.lineWidth = 1.5; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.stroke(); };
      if (isFinite(di)) {
        const lejos = di > 0 ? di + 20 : 70;
        rayo([[-p.d0, p.ho], [0, p.ho], [lejos, p.ho - p.ho / p.fl * lejos]], '#f0a020');
        rayo([[-p.d0, p.ho], [lejos, p.ho - p.ho / p.d0 * (lejos + p.d0)]], '#e8456b');
        if (di < 0) { g.setLineDash([4, 4]); rayo([[0, p.ho], [di, hi]], '#f0a020'); rayo([[-p.d0, p.ho], [di, hi]], '#e8456b'); g.setLineDash([]); }
        flecha(g, X(di), cy, X(di), Y(hi), di > 0 ? '#7a5cff' : '#a99', di > 0 ? 'imagen real' : 'imagen virtual');
      }
    },
    lecturas: (s, p) => { const di = 1 / (1 / p.fl - 1 / p.d0), A = -di / p.d0; return [['Distancia de la imagen', isFinite(di) ? f(di, 2) + ' cm' : 'en el infinito'], ['Aumento A = −dᵢ/dₒ', f(A, 2) + '×'], ['Tipo de imagen', !isFinite(di) ? 'no se forma (objeto en el foco)' : di > 0 ? `real, invertida, ${Math.abs(A) > 1 ? 'mayor' : 'menor'}` : 'virtual, derecha, mayor (lupa)'], ['Potencia', f(100 / p.fl, 2) + ' dioptrías']]; },
    medir: (s, p) => { const di = 1 / (1 / p.fl - 1 / p.d0); return di > 0 && isFinite(di) ? [1 / p.d0, 1 / di, `dₒ = ${p.d0} cm, dᵢ = ${f(di, 2)} cm`] : null; }, ejes: ['1/dₒ (1/cm)', '1/dᵢ (1/cm)'],
    interpretar: r => `1/dᵢ = 1/f − 1/dₒ → pendiente ≈ ${f(r.m, 3)} (debe ser −1) y la ordenada es 1/f → <b>f = ${f(1 / r.b, 2)} cm</b>.`,
    procedimiento: ['Coloca el objeto más allá del foco en 5 posiciones y registra la distancia de la imagen.', 'La gráfica 1/dᵢ vs 1/dₒ es una recta de pendiente −1; su ordenada al origen es 1/f.', 'Acerca el objeto a menos de f: la lente funciona como lupa (imagen virtual).'],
    teoria: '<p><b>Ecuación de las lentes delgadas</b>: 1/f = 1/dₒ + 1/dᵢ, con aumento A = −dᵢ/dₒ. Rayos principales: el paralelo al eje se refracta pasando por el foco; el que pasa por el centro no se desvía. El ojo humano y las cámaras usan lentes convergentes; la potencia se mide en dioptrías (1/f en metros).</p>',
  },
  ondas: {
    nombre: 'Ondas estacionarias en una cuerda', ico: '🎸', objetivo: 'Relacionar la frecuencia de los armónicos con la tensión, la longitud y la densidad de la cuerda.',
    controles: [['n', 'Armónico n', 1, 8, 1, 1], ['L', 'Longitud (m)', 0.3, 2, 0.05, 1], ['T', 'Tensión (N)', 10, 300, 5, 100], ['mu', 'Densidad lineal (g/m)', 0.5, 20, 0.5, 5]],
    ini: () => ({ t: 0 }), paso(s, p, dt) { s.t += dt; },
    dibujar(g, s, p, W, H) {
      const v = Math.sqrt(p.T / (p.mu / 1000)), fr = p.n * v / (2 * p.L), x0 = 30, x1 = W - 30, cy = H / 2, A = H * 0.3, fase = Math.cos(2 * Math.PI * Math.min(fr, 3) * s.t);
      g.fillStyle = css('--muted'); g.fillRect(x0 - 8, cy - 30, 8, 60); g.fillRect(x1, cy - 30, 8, 60);
      for (const [al, k] of [[0.15, 1], [0.15, -1]]) { g.strokeStyle = `rgba(122,92,255,${al})`; g.lineWidth = 1; g.beginPath(); for (let i = 0; i <= 200; i++) { const x = i / 200; g.lineTo(x0 + x * (x1 - x0), cy - k * A * Math.sin(p.n * Math.PI * x)); } g.stroke(); }
      g.strokeStyle = '#7a5cff'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 200; i++) { const x = i / 200; g.lineTo(x0 + x * (x1 - x0), cy - A * fase * Math.sin(p.n * Math.PI * x)); } g.stroke();
      g.fillStyle = '#e8456b'; for (let k = 0; k <= p.n; k++) { g.beginPath(); g.arc(x0 + k / p.n * (x1 - x0), cy, 4, 0, 7); g.fill(); }
      g.fillStyle = css('--text'); g.font = '12px system-ui'; g.fillText(`${p.n + 1} nodos · ${p.n} vientres · λ = ${f(2 * p.L / p.n, 3)} m`, x0, H - 12);
    },
    lecturas: (s, p) => { const v = Math.sqrt(p.T / (p.mu / 1000)); return [['Velocidad de la onda √(T/μ)', f(v, 1) + ' m/s'], ['Frecuencia fₙ = n·v/2L', f(p.n * v / (2 * p.L), 1) + ' Hz'], ['Longitud de onda 2L/n', f(2 * p.L / p.n, 3) + ' m']]; },
    medir: (s, p) => { const v = Math.sqrt(p.T / (p.mu / 1000)); return [p.n, p.n * v / (2 * p.L), `n = ${p.n}: f = ${f(p.n * v / (2 * p.L), 1)} Hz`]; }, ejes: ['armónico n', 'frecuencia (Hz)'],
    interpretar: (r, pts, p) => `fₙ = n·f₁ → la frecuencia fundamental es <b>f₁ = ${f(r.m, 2)} Hz</b> y la velocidad de la onda v = 2L·f₁ = ${f(2 * p.L * r.m, 1)} m/s.`,
    procedimiento: ['Registra la frecuencia de los armónicos 1 a 6.', 'La gráfica f vs n es una recta: su pendiente es la frecuencia fundamental.', 'Aumenta la tensión (afinar una guitarra) o acorta la cuerda (pisar un traste): la frecuencia sube.'],
    teoria: '<p>Una onda estacionaria resulta de la superposición de dos ondas iguales que viajan en sentidos opuestos. En una cuerda fija por ambos extremos solo caben modos con λₙ = 2L/n, y su frecuencia es <b>fₙ = (n/2L)·√(T/μ)</b>. Los nodos no se mueven; los vientres oscilan con amplitud máxima.</p>',
  },
};

/* ---------- interfaz ---------- */
export function montarFisica(root) {
  let id = 'pendulo', p = {}, s = null, corriendo = true, datos = [], ch = null, raf;
  root.innerHTML = `
    <div class="fx-exps">${Object.entries(EXP).map(([k, e]) => `<button class="chip chip-btn" data-x="${k}">${e.ico} ${e.nombre}</button>`).join('')}</div>
    <section class="card card-pad lab-card"><h2 class="lab-h" id="fx-t"></h2><p class="muted small" id="fx-obj"></p>
      <div class="fx-grid">
        <div><canvas class="fx-canvas" id="fx-cv"></canvas>
          <div class="lab-fila"><button class="btn btn-sm" id="fx-play">⏸ Pausa</button><button class="btn btn-sm" id="fx-reset">↺ Reiniciar</button><button class="btn btn-primary btn-sm" id="fx-med">📏 Registrar medición</button></div></div>
        <div><div class="lab-grid" id="fx-ctrl"></div><div class="lab-kpis" id="fx-lec"></div></div>
      </div>
      <h3 class="lab-h" style="font-size:15px;margin-top:14px">📋 Procedimiento</h3><ol class="lab-pasos" id="fx-proc"></ol>
      <h3 class="lab-h" style="font-size:15px">📊 Tabla de datos y gráfica</h3>
      <div class="fx-datos"><table class="lab-tabla" id="fx-tabla"></table><div class="lab-chart"><canvas id="fx-ch"></canvas></div></div>
      <div id="fx-res"></div><div class="lab-fila"><button class="btn btn-sm" id="fx-borrar">Borrar datos</button></div>
      <details class="lab-teoria"><summary>📘 Fundamento teórico</summary><div class="lab-teoria-in" id="fx-teo"></div></details>
    </section>`;
  const $ = q => root.querySelector(q), cv = $('#fx-cv'), g = cv.getContext('2d');
  function elegir(k) {
    id = k; const e = EXP[k]; datos = []; p = Object.fromEntries(e.controles.map(c => [c[0], c[5] ?? c[3]]));
    root.querySelectorAll('[data-x]').forEach(b => b.classList.toggle('on', b.dataset.x === k));
    $('#fx-t').textContent = `${e.ico} ${e.nombre}`; $('#fx-obj').innerHTML = `<b>Objetivo:</b> ${esc(e.objetivo)}`; $('#fx-teo').innerHTML = e.teoria;
    $('#fx-proc').innerHTML = e.procedimiento.map(x => `<li>${esc(x)}</li>`).join('');
    $('#fx-ctrl').innerHTML = e.controles.map(([k2, l, a, b, paso, def]) => a === 'planeta' ? `<label class="lab-f"><span>${l}</span><select class="input" data-k="${k2}">${Object.keys(PLANETAS).map(n => `<option ${n === b ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`
      : a === 'bool' ? `<label class="el-chk"><input type="checkbox" data-k="${k2}" ${b ? 'checked' : ''}> ${l}</label>`
      : `<label class="lab-f"><span>${l}: <b data-o="${k2}">${def}</b></span><input type="range" min="${a}" max="${b}" step="${paso}" value="${def}" data-k="${k2}"></label>`).join('');
    p = Object.fromEntries(e.controles.map(([k2, , a, b, , def]) => [k2, a === 'planeta' ? b : a === 'bool' ? b : def]));
    reiniciar(); pintarDatos();
  }
  const reiniciar = () => { s = EXP[id].ini(p); corriendo = true; $('#fx-play').textContent = '⏸ Pausa'; };
  $('#fx-ctrl').addEventListener('input', e => { const k = e.target.dataset.k; if (!k) return; p[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.tagName === 'SELECT' ? e.target.value : +e.target.value; const o = root.querySelector(`[data-o="${k}"]`); if (o) o.textContent = e.target.value; reiniciar(); });
  root.querySelector('.fx-exps').onclick = e => { const b = e.target.closest('[data-x]'); if (b) elegir(b.dataset.x); };
  $('#fx-play').onclick = () => { corriendo = !corriendo; $('#fx-play').textContent = corriendo ? '⏸ Pausa' : '▶ Continuar'; };
  $('#fx-reset').onclick = reiniciar;
  $('#fx-med').onclick = () => { const m = EXP[id].medir(s, p); if (!m) return window.toast?.('Aún no hay una medición lista: espera a que termine o se estabilice.'); datos.push(m); pintarDatos(); };
  $('#fx-borrar').onclick = () => { datos = []; pintarDatos(); };
  function pintarDatos() {
    const e = EXP[id];
    $('#fx-tabla').innerHTML = `<thead><tr><th>#</th><th>${e.ejes[0]}</th><th>${e.ejes[1]}</th><th>Medición</th></tr></thead><tbody>${datos.map((d, i) => `<tr><td>${i + 1}</td><td>${f(d[0], 4)}</td><td>${f(d[1], 4)}</td><td class="small">${esc(d[2])}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">Sin datos: pulsa «Registrar medición».</td></tr>'}</tbody>`;
    const xsDistintas = new Set(datos.map(d => d[0].toFixed(6))).size;
    const r = !e.sinAjuste && xsDistintas >= 2 ? regresion(datos) : null;
    const xs = datos.map(d => d[0]); const lin = r ? [Math.min(0, ...xs), Math.max(...xs)].map(x => ({ x, y: r.m * x + r.b })) : [];
    ch?.destroy(); const tx = css('--muted'), bd = css('--border');
    ch = new Chart($('#fx-ch'), { type: 'scatter', data: { datasets: [{ label: 'mediciones', data: datos.map(d => ({ x: d[0], y: d[1] })), backgroundColor: '#7a5cff', pointRadius: 5 }, ...(r ? [{ label: `ajuste: y = ${f(r.m, 4)}x ${r.b >= 0 ? '+' : '−'} ${f(Math.abs(r.b), 4)}`, data: lin, type: 'line', borderColor: '#e8456b', pointRadius: 0, borderWidth: 2 }] : [])] },
      options: { animation: false, responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: tx } } }, scales: { x: { title: { display: true, text: e.ejes[0], color: tx }, ticks: { color: tx }, grid: { color: bd } }, y: { title: { display: true, text: e.ejes[1], color: tx }, ticks: { color: tx }, grid: { color: bd } } } } });
    $('#fx-res').innerHTML = !e.sinAjuste && datos.length >= 2 && xsDistintas < 2 ? `<div class="callout">Todas las mediciones tienen el mismo valor de <b>${esc(e.ejes[0])}</b>: cambia esa variable entre medición y medición para poder trazar la recta.</div>`
      : datos.length >= (e.sinAjuste ? 3 : 2) ?`<div class="callout key">📈 <b>Resultado:</b> ${e.interpretar(r || {}, datos, p)}${r ? ` <span class="muted">(R² = ${f(r.r2, 4)})</span>` : ''}</div>` : '<p class="small muted">Registra al menos 2–3 mediciones para obtener el resultado.</p>';
  }
  let ultimo = performance.now();
  const bucle = t => {
    if (!root.isConnected) return; raf = requestAnimationFrame(bucle);
    const dt = Math.min(0.05, (t - ultimo) / 1000); ultimo = t;
    const W = cv.clientWidth, H = cv.clientHeight; if (cv.width !== W * devicePixelRatio) { cv.width = W * devicePixelRatio; cv.height = H * devicePixelRatio; }
    g.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); g.clearRect(0, 0, W, H);
    if (corriendo) EXP[id].paso(s, p, dt);
    EXP[id].dibujar(g, s, p, W, H);
    if (Math.floor(t / 120) !== Math.floor((t - dt * 1000) / 120)) $('#fx-lec').innerHTML = EXP[id].lecturas(s, p).map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('');
  };
  elegir('pendulo'); raf = requestAnimationFrame(bucle);
}
