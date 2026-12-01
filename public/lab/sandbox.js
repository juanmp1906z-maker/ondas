/* Simulador de física 2D de Ondas (caja de arena) construido sobre matter.js (MIT). */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const f = (v, d = 2) => (isFinite(v) ? Number(v.toFixed(d)).toLocaleString('es') : '—');
const ESCALA = 50; // px por metro
const MATERIALES = {
  madera: { n: 'Madera', color: '#b07a45', density: 0.0007, friction: 0.5, restitution: 0.2 },
  goma: { n: 'Goma', color: '#e8456b', density: 0.0011, friction: 0.9, restitution: 0.85 },
  metal: { n: 'Metal', color: '#8a96a3', density: 0.0078, friction: 0.35, restitution: 0.1 },
  hielo: { n: 'Hielo', color: '#8fd3f4', density: 0.0009, friction: 0.01, restitution: 0.05 },
  piedra: { n: 'Piedra', color: '#7d7468', density: 0.0026, friction: 0.7, restitution: 0.05 },
  globo: { n: 'Globo (liviano)', color: '#ffb347', density: 0.00008, friction: 0.2, restitution: 0.6 },
};
const PLANETAS = { Tierra: 9.81, Luna: 1.62, Marte: 3.71, Júpiter: 24.79, 'Sin gravedad': 0 };
const HERRAMIENTAS = [['mover', '✋ Mover'], ['caja', '⬛ Caja'], ['bola', '⚪ Bola'], ['triangulo', '🔺 Triángulo'], ['rampa', '📐 Rampa/pared'], ['resorte', '🌀 Resorte'], ['cuerda', '🪢 Cuerda'], ['pivote', '📌 Pivote'], ['empujar', '💨 Impulso'], ['borrar', '🗑 Borrar']];

export function montarSandbox(root) {
  const M = window.Matter, { Engine, Bodies, Body, Composite, Constraint, Mouse, MouseConstraint, Query, Vector, Events, Composites } = M;
  root.innerHTML = `
  <section class="card card-pad lab-card sb">
    <div class="sb-bar">${HERRAMIENTAS.map(([k, n], i) => `<button class="sb-h ${i ? '' : 'on'}" data-h="${k}">${n}</button>`).join('')}</div>
    <div class="sb-bar2">
      <label class="lab-f"><span>Material</span><select class="input" id="sb-mat">${Object.entries(MATERIALES).map(([k, m]) => `<option value="${k}">${m.n}</option>`).join('')}</select></label>
      <label class="lab-f"><span>Gravedad</span><select class="input" id="sb-g">${Object.entries(PLANETAS).map(([k, v]) => `<option value="${v}">${k} (${v} m/s²)</option>`).join('')}</select></label>
      <label class="lab-f"><span>Velocidad: <b id="sb-velo">1×</b></span><input type="range" id="sb-vel" min="0.1" max="2" step="0.1" value="1"></label>
      <label class="lab-f"><span>Resistencia del aire: <b id="sb-airo">0,01</b></span><input type="range" id="sb-aire" min="0" max="0.1" step="0.005" value="0.01"></label>
      <label class="el-chk"><input type="checkbox" id="sb-vec" checked> Vectores de velocidad</label><label class="el-chk"><input type="checkbox" id="sb-tray"> Trayectorias</label>
    </div>
    <div class="sb-wrap"><canvas id="sb-cv"></canvas><div class="sb-info" id="sb-info"></div></div>
    <div class="lab-fila"><button class="btn btn-sm" id="sb-pausa">⏸ Pausa</button><button class="btn btn-sm" id="sb-paso">⏭ Un paso</button><button class="btn btn-sm" id="sb-limpiar">🧹 Vaciar</button>
      <select class="input" id="sb-esc" style="max-width:260px"><option value="">🎬 Escenas…</option><option value="cuna">Péndulo de Newton</option><option value="domino">Efecto dominó</option><option value="piramide">Pirámide y bola de demolición</option><option value="plano">Plano inclinado: ¿quién llega primero?</option><option value="doble">Péndulo doble (caos)</option><option value="puente">Puente colgante</option><option value="billar">Billar: choques elásticos</option><option value="catapulta">Catapulta</option><option value="auto">Auto con ruedas</option><option value="lluvia">Lluvia de partículas</option></select></div>
    <div class="lab-chart" style="height:200px"><canvas id="sb-ch"></canvas></div>
    <p class="small muted">Elige una herramienta y haz clic (o arrastra) en el lienzo. <b>Resorte</b> y <b>cuerda</b>: clic en un cuerpo y luego en otro (o en el fondo para colgarlo). <b>Pivote</b>: clic sobre un cuerpo para fijarlo a un eje. <b>Rampa</b>: arrastra para dibujarla. Selecciona un cuerpo con «Mover» para ver su masa, velocidad, energía y cantidad de movimiento. Motor de física: <a href="https://brm.io/matter-js/" target="_blank" rel="noopener">matter.js</a> (MIT). Escala: 50 px = 1 m.</p>
    <details class="lab-teoria"><summary>📘 Qué puedes aprender aquí</summary><div class="lab-teoria-in">
      <p><b>Leyes de Newton</b>: un cuerpo sin fuerzas sigue en reposo o con velocidad constante (pon gravedad 0 y dale un impulso); F = m·a; acción y reacción en cada choque.</p>
      <p><b>Conservación de la energía</b>: en el péndulo de Newton y en el péndulo doble observa cómo la energía cinética y potencial se intercambian (gráfica inferior). El rozamiento y los choques inelásticos la disipan.</p>
      <p><b>Cantidad de movimiento</b>: en el billar, la suma de p = m·v se conserva en cada choque.</p>
      <p><b>Rozamiento y materiales</b>: en el plano inclinado, el hielo desliza y la goma rueda o se detiene; la restitución decide cuánto rebota cada material.</p>
      <p><b>Caos</b>: el péndulo doble es determinista pero impredecible: una diferencia mínima en el inicio cambia por completo el movimiento.</p></div></details>
  </section>`;
  const $ = q => root.querySelector(q), cv = $('#sb-cv'), g = cv.getContext('2d');
  const engine = Engine.create(); engine.gravity.scale = 0.001;
  const mundo = engine.world;
  let W = 800, H = 460, herr = 'mover', pausa = false, seleccion = null, pendiente = null, arrastre = null, tray = new Map(), ultimo = performance.now();
  const ajustar = () => { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * devicePixelRatio; cv.height = H * devicePixelRatio; };
  ajustar(); new ResizeObserver(() => { ajustar(); paredes(); }).observe(cv);
  let bordes = [];
  function paredes() { Composite.remove(mundo, bordes); const o = { isStatic: true, render: { fillStyle: '#3a3550' }, friction: 0.6, label: 'borde' }; bordes = [Bodies.rectangle(W / 2, H + 25, W * 3, 50, o), Bodies.rectangle(-25, H / 2, 50, H * 4, o), Bodies.rectangle(W + 25, H / 2, 50, H * 4, o)]; Composite.add(mundo, bordes); }
  paredes();
  const mouse = Mouse.create(cv); Mouse.setScale(mouse, { x: 1, y: 1 }); mouse.pixelRatio = devicePixelRatio; // el lienzo usa la densidad de la pantalla
  const mc = MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.2, render: { visible: false } } });
  Composite.add(mundo, mc);
  const mat = () => MATERIALES[$('#sb-mat').value];
  const opciones = (m = mat()) => ({ density: m.density, friction: m.friction, restitution: m.restitution, frictionAir: +$('#sb-aire').value, render: { fillStyle: m.color }, material: m.n });
  const fijarGrav = () => { engine.gravity.y = +$('#sb-g').value / 9.81; };
  $('#sb-g').onchange = fijarGrav;
  $('#sb-vel').oninput = e => { engine.timing.timeScale = +e.target.value; $('#sb-velo').textContent = e.target.value + '×'; };
  $('#sb-aire').oninput = e => { $('#sb-airo').textContent = (+e.target.value).toLocaleString('es'); for (const b of Composite.allBodies(mundo)) if (!b.isStatic) b.frictionAir = +e.target.value; };
  root.querySelector('.sb-bar').onclick = e => { const b = e.target.closest('[data-h]'); if (!b) return; herr = b.dataset.h; pendiente = null; root.querySelectorAll('.sb-h').forEach(x => x.classList.toggle('on', x === b)); mc.constraint.stiffness = herr === 'mover' ? 0.2 : 0; };
  $('#sb-pausa').onclick = () => { pausa = !pausa; $('#sb-pausa').textContent = pausa ? '▶ Continuar' : '⏸ Pausa'; };
  $('#sb-paso').onclick = () => { pausa = true; $('#sb-pausa').textContent = '▶ Continuar'; Engine.update(engine, 1000 / 60); };
  const vaciar = () => { for (const c of Composite.allConstraints(mundo)) if (c !== mc.constraint) Composite.remove(mundo, c); for (const b of Composite.allBodies(mundo)) if (!bordes.includes(b)) Composite.remove(mundo, b); for (const c of Composite.allComposites(mundo)) Composite.remove(mundo, c, true); seleccion = null; tray.clear(); };
  $('#sb-limpiar').onclick = vaciar;
  const cuerpoEn = (p) => Query.point(Composite.allBodies(mundo).filter(b => !bordes.includes(b)), p)[0] || null;

  cv.addEventListener('pointerdown', e => {
    const r = cv.getBoundingClientRect(), p = { x: e.clientX - r.left, y: e.clientY - r.top }, b = cuerpoEn(p), m = mat();
    if (herr === 'mover') { seleccion = b; return; }
    if (herr === 'caja') Composite.add(mundo, Bodies.rectangle(p.x, p.y, 50, 50, opciones()));
    else if (herr === 'bola') Composite.add(mundo, Bodies.circle(p.x, p.y, 22, opciones()));
    else if (herr === 'triangulo') Composite.add(mundo, Bodies.polygon(p.x, p.y, 3, 32, opciones()));
    else if (herr === 'rampa') arrastre = { x: p.x, y: p.y };
    else if (herr === 'borrar' && b) { Composite.remove(mundo, b); for (const c of Composite.allConstraints(mundo)) if (c.bodyA === b || c.bodyB === b) Composite.remove(mundo, c); if (seleccion === b) seleccion = null; }
    else if (herr === 'empujar' && b) Body.setVelocity(b, Vector.add(b.velocity, Vector.mult(Vector.normalise(Vector.sub(b.position, { x: p.x - 1, y: p.y + 10 })), 12)));
    else if (herr === 'pivote' && b) Composite.add(mundo, Constraint.create({ bodyA: b, pointA: Vector.sub(p, b.position), pointB: { ...p }, stiffness: 1, length: 0, render: { strokeStyle: '#f0a020' } }));
    else if (herr === 'resorte' || herr === 'cuerda') {
      if (!pendiente) { pendiente = { b, p, pa: b ? Vector.sub(p, b.position) : null }; }
      else {
        const A = pendiente, len = Vector.magnitude(Vector.sub(p, A.p));
        const base = herr === 'resorte' ? { stiffness: 0.01, damping: 0.02, length: len, render: { strokeStyle: '#3d8bfd', lineWidth: 2 }, tipo: 'resorte' } : { stiffness: 0.95, length: len, render: { strokeStyle: '#c9a66b', lineWidth: 2 }, tipo: 'cuerda' };
        Composite.add(mundo, Constraint.create({ ...base, bodyA: A.b || undefined, pointA: A.b ? A.pa : A.p, bodyB: b || undefined, pointB: b ? Vector.sub(p, b.position) : p }));
        pendiente = null;
      }
    }
    void m;
  });
  cv.addEventListener('pointerup', e => {
    if (herr !== 'rampa' || !arrastre) return;
    const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, L = Math.hypot(x - arrastre.x, y - arrastre.y);
    if (L > 20) Composite.add(mundo, Bodies.rectangle((x + arrastre.x) / 2, (y + arrastre.y) / 2, L, 12, { isStatic: true, angle: Math.atan2(y - arrastre.y, x - arrastre.x), friction: mat().friction, render: { fillStyle: '#5a5470' }, label: 'rampa' }));
    arrastre = null;
  });
  cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mouse.__p = { x: e.clientX - r.left, y: e.clientY - r.top }; });
  Events.on(mc, 'startdrag', ev => { if (herr === 'mover') seleccion = ev.body; });

  /* ---------- escenas ---------- */
  const ESCENAS = {
    cuna() { const r = 20, y = 120; for (let i = 0; i < 5; i++) { const b = Bodies.circle(W / 2 - 2 * r * 2 + i * r * 2, y + 160, r, { ...opciones(MATERIALES.metal), restitution: 1, friction: 0, frictionAir: 0, inertia: Infinity, slop: 0.01 }); Composite.add(mundo, [b, Constraint.create({ pointA: { x: b.position.x, y }, bodyB: b, length: 160, stiffness: 1, render: { strokeStyle: '#999' } })]); if (i === 0) Body.translate(b, { x: -150, y: -110 }); } },
    domino() { for (let i = 0; i < 14; i++) Composite.add(mundo, Bodies.rectangle(120 + i * 42, H - 50, 12, 90, { ...opciones(MATERIALES.madera), render: { fillStyle: i % 2 ? '#b07a45' : '#c98d55' } })); const b = Bodies.circle(40, H - 200, 18, opciones(MATERIALES.metal)); Composite.add(mundo, [b, Bodies.rectangle(70, H - 140, 160, 10, { isStatic: true, angle: 0.5, render: { fillStyle: '#5a5470' } })]); },
    piramide() { const p = Composites.pyramid(W / 2 - 120, H - 300, 9, 8, 0, 0, (x, y) => Bodies.rectangle(x, y, 30, 30, opciones(MATERIALES.madera))); const bola = Bodies.circle(140, 120, 40, { ...opciones(MATERIALES.metal), density: 0.04 }); Composite.add(mundo, [p, bola, Constraint.create({ pointA: { x: W / 2 - 160, y: 30 }, bodyB: bola, stiffness: 1, render: { strokeStyle: '#999' } })]); },
    plano() { Composite.add(mundo, Bodies.rectangle(W / 2, H - 140, W * 0.8, 12, { isStatic: true, angle: 0.32, friction: 0.5, render: { fillStyle: '#5a5470' } })); const x0 = W * 0.16, y0 = H - 320; Composite.add(mundo, [Bodies.rectangle(x0, y0, 40, 40, opciones(MATERIALES.hielo)), Bodies.rectangle(x0 + 55, y0 + 18, 40, 40, opciones(MATERIALES.goma)), Bodies.circle(x0 + 110, y0 + 34, 20, opciones(MATERIALES.madera))]); },
    doble() { const a = Bodies.circle(W / 2 + 120, 120, 16, { ...opciones(MATERIALES.metal), frictionAir: 0 }), b = Bodies.circle(W / 2 + 240, 120, 16, { ...opciones(MATERIALES.goma), frictionAir: 0 }); Composite.add(mundo, [a, b, Constraint.create({ pointA: { x: W / 2, y: 120 }, bodyB: a, stiffness: 1, render: { strokeStyle: '#ccc' } }), Constraint.create({ bodyA: a, bodyB: b, stiffness: 1, render: { strokeStyle: '#ccc' } })]); $('#sb-tray').checked = true; },
    puente() { const g2 = Body.nextGroup(true); const tablas = Composites.stack(W * 0.15, 160, 14, 1, 2, 0, (x, y) => Bodies.rectangle(x, y, 40, 12, { collisionFilter: { group: g2 }, density: 0.003, render: { fillStyle: '#b07a45' } })); Composites.chain(tablas, 0.4, 0, -0.4, 0, { stiffness: 0.9, length: 2, render: { strokeStyle: '#c9a66b' } }); Composite.add(mundo, [tablas, Constraint.create({ pointA: { x: W * 0.15 - 20, y: 160 }, bodyB: tablas.bodies[0], pointB: { x: -18, y: 0 }, length: 2, stiffness: 0.9 }), Constraint.create({ pointA: { x: W * 0.15 + 14 * 42 + 10, y: 160 }, bodyB: tablas.bodies.at(-1), pointB: { x: 18, y: 0 }, length: 2, stiffness: 0.9 })]); for (let i = 0; i < 6; i++) Composite.add(mundo, Bodies.rectangle(W * 0.25 + i * 50, 60, 30, 30, opciones(MATERIALES.piedra))); },
    billar() { fijar(0); $('#sb-g').value = '0'; const o = { ...opciones(MATERIALES.goma), restitution: 1, friction: 0, frictionAir: 0.004 }; const x0 = W * 0.65, y0 = H / 2; let k = 0; for (let fila = 0; fila < 4; fila++) for (let j = 0; j <= fila; j++) Composite.add(mundo, Bodies.circle(x0 + fila * 32, y0 - fila * 17 + j * 34, 16, { ...o, render: { fillStyle: ['#f0a020', '#3d8bfd', '#e8456b', '#1fb58f', '#7a5cff', '#a0522d'][k++ % 6] } })); const blanca = Bodies.circle(W * 0.2, y0, 16, { ...o, render: { fillStyle: '#fff' } }); Composite.add(mundo, [blanca, Bodies.rectangle(W / 2, 10, W, 20, { isStatic: true, render: { fillStyle: '#3a3550' } })]); Body.setVelocity(blanca, { x: 16, y: 0.3 }); },
    catapulta() { const brazo = Bodies.rectangle(W * 0.35, H - 90, 320, 16, { ...opciones(MATERIALES.madera), density: 0.004 }); Composite.add(mundo, [brazo, Constraint.create({ bodyA: brazo, pointB: { x: W * 0.35, y: H - 90 }, stiffness: 1, length: 0 }), Bodies.rectangle(W * 0.35, H - 45, 20, 80, { isStatic: true, render: { fillStyle: '#5a5470' } }), Bodies.circle(W * 0.35 - 140, H - 120, 18, opciones(MATERIALES.piedra)), Bodies.rectangle(W * 0.35 + 140, 40, 70, 70, { ...opciones(MATERIALES.metal), density: 0.02 })]); },
    auto() { const grupo = Body.nextGroup(true), x = 160, y = H - 120; const chasis = Bodies.rectangle(x, y, 160, 30, { collisionFilter: { group: grupo }, density: 0.002, render: { fillStyle: '#7a5cff' } }); const r1 = Bodies.circle(x - 55, y + 25, 22, { collisionFilter: { group: grupo }, friction: 0.9, render: { fillStyle: '#222' } }), r2 = Bodies.circle(x + 55, y + 25, 22, { collisionFilter: { group: grupo }, friction: 0.9, render: { fillStyle: '#222' } }); Composite.add(mundo, [chasis, r1, r2, Constraint.create({ bodyA: chasis, pointA: { x: -55, y: 25 }, bodyB: r1, stiffness: 0.5, length: 0 }), Constraint.create({ bodyA: chasis, pointA: { x: 55, y: 25 }, bodyB: r2, stiffness: 0.5, length: 0 }), Bodies.rectangle(W * 0.7, H - 40, 300, 12, { isStatic: true, angle: -0.25, render: { fillStyle: '#5a5470' } })]); Events.on(engine, 'beforeUpdate', () => { if (r1.parent && Composite.get(mundo, r1.id, 'body')) { Body.setAngularVelocity(r1, 0.25); Body.setAngularVelocity(r2, 0.25); } }); },
    lluvia() { const tipos = Object.keys(MATERIALES); for (let i = 0; i < 60; i++) { const m = MATERIALES[tipos[i % tipos.length]]; Composite.add(mundo, i % 3 ? Bodies.circle(40 + Math.random() * (W - 80), -Math.random() * 600, 8 + Math.random() * 12, opciones(m)) : Bodies.polygon(40 + Math.random() * (W - 80), -Math.random() * 600, 3 + (i % 4), 14, opciones(m))); } Composite.add(mundo, [Bodies.rectangle(W * 0.3, H * 0.55, 260, 10, { isStatic: true, angle: 0.3, render: { fillStyle: '#5a5470' } }), Bodies.rectangle(W * 0.7, H * 0.7, 260, 10, { isStatic: true, angle: -0.3, render: { fillStyle: '#5a5470' } })]); },
  };
  const fijar = v => { $('#sb-g').value = String(v); fijarGrav(); };
  $('#sb-esc').onchange = e => { const k = e.target.value; if (!k) return; vaciar(); fijar(9.81); $('#sb-tray').checked = false; ESCENAS[k](); e.target.value = ''; };

  /* ---------- gráfica de energía ---------- */
  const tx = getComputedStyle(document.body).getPropertyValue('--muted').trim();
  const serie = { k: [], u: [] }; let n = 0;
  const ch = new Chart($('#sb-ch'), { type: 'line', data: { datasets: [{ label: 'Energía cinética total (J)', data: serie.k, borderColor: '#e8456b', pointRadius: 0, borderWidth: 2 }, { label: 'Energía potencial total (J)', data: serie.u, borderColor: '#3d8bfd', pointRadius: 0, borderWidth: 2 }] },
    options: { animation: false, parsing: false, responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: tx } } }, scales: { x: { type: 'linear', display: false }, y: { ticks: { color: tx } } } } });
  const masa = b => b.mass * 0.1; // masa en kg (escala del simulador)
  function energias() {
    let K = 0, U = 0; const gg = +$('#sb-g').value;
    for (const b of Composite.allBodies(mundo)) { if (b.isStatic || bordes.includes(b)) continue; const v = Vector.magnitude(b.velocity) * 60 / ESCALA; K += 0.5 * masa(b) * v * v; U += masa(b) * gg * (H - b.position.y) / ESCALA; }
    return { K, U };
  }

  /* ---------- bucle ---------- */
  const bucle = t => {
    if (!root.isConnected) { Engine.clear(engine); return; }
    requestAnimationFrame(bucle);
    const dt = Math.min(1000 / 30, t - ultimo); ultimo = t;
    if (!pausa) Engine.update(engine, dt);
    g.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    const fondo = g.createLinearGradient(0, 0, 0, H); fondo.addColorStop(0, '#1d1932'); fondo.addColorStop(1, '#2b2547'); g.fillStyle = fondo; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(255,255,255,0.05)'; g.lineWidth = 1; for (let x = 0; x < W; x += ESCALA) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = H; y > 0; y -= ESCALA) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    // trayectorias
    if ($('#sb-tray').checked) {
      for (const b of Composite.allBodies(mundo)) { if (b.isStatic) continue; const arr = tray.get(b.id) || []; arr.push([b.position.x, b.position.y]); if (arr.length > 160) arr.shift(); tray.set(b.id, arr); g.strokeStyle = (b.render.fillStyle || '#fff') + '88'; g.lineWidth = 1.5; g.beginPath(); arr.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
    } else tray.clear();
    // cuerpos
    for (const b of Composite.allBodies(mundo)) {
      g.beginPath(); const vs = b.vertices; g.moveTo(vs[0].x, vs[0].y); for (let i = 1; i < vs.length; i++) g.lineTo(vs[i].x, vs[i].y); g.closePath();
      g.fillStyle = b.render.fillStyle || '#888'; g.fill(); g.strokeStyle = b === seleccion ? '#fff' : 'rgba(0,0,0,0.35)'; g.lineWidth = b === seleccion ? 3 : 1; g.stroke();
      if (b.circleRadius) { g.strokeStyle = 'rgba(0,0,0,0.4)'; g.beginPath(); g.moveTo(b.position.x, b.position.y); g.lineTo(b.position.x + Math.cos(b.angle) * b.circleRadius, b.position.y + Math.sin(b.angle) * b.circleRadius); g.stroke(); }
      if ($('#sb-vec').checked && !b.isStatic && Vector.magnitude(b.velocity) > 0.3) { const v = b.velocity; g.strokeStyle = '#1fb58f'; g.lineWidth = 2; g.beginPath(); g.moveTo(b.position.x, b.position.y); g.lineTo(b.position.x + v.x * 6, b.position.y + v.y * 6); g.stroke(); }
    }
    // uniones
    for (const c of Composite.allConstraints(mundo)) {
      if (c === mc.constraint && !mc.body) continue;
      const a = c.bodyA ? Vector.add(c.bodyA.position, c.pointA) : c.pointA, b = c.bodyB ? Vector.add(c.bodyB.position, c.pointB) : c.pointB; if (!a || !b) continue;
      g.strokeStyle = c.render?.strokeStyle || '#ccc'; g.lineWidth = c.render?.lineWidth || 1.5;
      if (c.tipo === 'resorte') { const L = Vector.magnitude(Vector.sub(b, a)), ang = Math.atan2(b.y - a.y, b.x - a.x); g.save(); g.translate(a.x, a.y); g.rotate(ang); g.beginPath(); g.moveTo(0, 0); for (let i = 1; i < 20; i++) g.lineTo(L * i / 20, i % 2 ? 7 : -7); g.lineTo(L, 0); g.stroke(); g.restore(); }
      else { g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
      if (!c.bodyA || !c.bodyB) { g.fillStyle = '#f0a020'; const q = c.bodyA ? b : a; g.beginPath(); g.arc(q.x, q.y, 4, 0, 7); g.fill(); }
    }
    if (pendiente) { g.strokeStyle = '#fff'; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(pendiente.p.x, pendiente.p.y); const m = mouse.__p || pendiente.p; g.lineTo(m.x, m.y); g.stroke(); g.setLineDash([]); }
    if (arrastre && mouse.__p) { g.strokeStyle = '#fff'; g.lineWidth = 12; g.globalAlpha = 0.4; g.beginPath(); g.moveTo(arrastre.x, arrastre.y); g.lineTo(mouse.__p.x, mouse.__p.y); g.stroke(); g.globalAlpha = 1; }
    // información del cuerpo seleccionado
    const info = $('#sb-info');
    if (seleccion && Composite.get(mundo, seleccion.id, 'body') && !seleccion.isStatic) {
      const v = Vector.magnitude(seleccion.velocity) * 60 / ESCALA, m = masa(seleccion), h = (H - seleccion.position.y) / ESCALA, gg = +$('#sb-g').value;
      info.hidden = false; info.innerHTML = `<b>${esc(seleccion.material || 'Cuerpo')}</b><br>masa: ${f(m)} kg<br>altura: ${f(h)} m<br>velocidad: ${f(v)} m/s<br>p = m·v: ${f(m * v)} kg·m/s<br>E. cinética: ${f(0.5 * m * v * v)} J<br>E. potencial: ${f(m * gg * h)} J`;
    } else info.hidden = true;
    if (!pausa && ++n % 3 === 0) { const { K, U } = energias(); serie.k.push({ x: n, y: K }); serie.u.push({ x: n, y: U }); if (serie.k.length > 200) { serie.k.shift(); serie.u.shift(); } if (n % 9 === 0) ch.update('none'); }
  };
  fijarGrav(); ESCENAS.cuna(); requestAnimationFrame(bucle);
}
