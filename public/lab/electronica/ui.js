/* Laboratorio de electrónica de Ondas: editor de circuitos + simulación eléctrica + ejecución de código. */
import { CATALOGO, CATEGORIAS, INTERNOS_PROTO } from './componentes.js';
import { Redes, resolver } from './circuito.js';
import { PLACAS, Interprete, crearAVR } from './arduino.js';
import { EJEMPLOS } from './ejemplos.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtV = v => (Math.abs(v) < 1e-3 ? '0' : v.toFixed(Math.abs(v) < 10 ? 2 : 1)) + ' V';
const fmtI = i => (Math.abs(i) < 1e-6 ? '0 A' : Math.abs(i) < 1e-3 ? (i * 1e6).toFixed(0) + ' µA' : Math.abs(i) < 1 ? (i * 1e3).toFixed(1) + ' mA' : i.toFixed(2) + ' A');
const COLORES_CABLE = ['#2e7d32', '#d32f2f', '#212121', '#1565c0', '#f9a825', '#6a1b9a', '#ef6c00', '#e0e0e0'];
const CLAVE = 'lab-electronica-v1';
const EXTRA_SENSOR = { 'hc-sr04': 'ultrasonico', ds1307: 'rtc', hx711: 'balanza' };

export function montarElectronica(root) {
  root.innerHTML = `
  <div class="el">
    <div class="el-barra card">
      <button class="btn btn-primary btn-sm" id="el-sim">▶ Simular</button>
      <select class="input el-sel" id="el-ej"><option value="">📂 Ejemplos…</option>${EJEMPLOS.map((e, i) => `<option value="${i}">${esc(e.nombre)}</option>`).join('')}</select>
      <span class="el-sep"></span>
      <button class="btn btn-sm" id="el-rot" title="Rotar (R)">⟳ Rotar</button>
      <button class="btn btn-sm" id="el-del" title="Eliminar (Supr)">🗑</button>
      <select class="input el-sel" id="el-color" title="Color del cable">${COLORES_CABLE.map(c => `<option value="${c}" style="background:${c}">● cable</option>`).join('')}</select>
      <label class="el-chk"><input type="checkbox" id="el-multi"> 🔎 Multímetro</label>
      <span class="el-sep"></span>
      <button class="btn btn-sm" id="el-nuevo">Nuevo</button>
      <button class="btn btn-sm" id="el-exp" title="Descargar el proyecto">⬇ Guardar</button>
      <label class="btn btn-sm" title="Abrir un proyecto .json">⬆ Abrir<input type="file" id="el-imp" accept=".json" hidden></label>
      <span class="el-estado" id="el-estado"></span>
    </div>
    <aside class="el-paleta card"><input class="input" id="el-buscar" placeholder="Buscar componente…">
      <div id="el-lista">${CATEGORIAS.map(cat => `<div class="el-cat"><div class="el-cat-t">${cat}</div>${Object.entries(CATALOGO).filter(([, c]) => c.cat === cat).map(([k, c]) => `<button class="el-item" data-add="${k}" data-n="${esc(c.nombre.toLowerCase())}">${esc(c.nombre)}</button>`).join('')}</div>`).join('')}</div>
    </aside>
    <div class="el-lienzo" id="el-lienzo" tabindex="0">
      <div class="el-mundo" id="el-mundo"><svg class="el-cables" id="el-cables"></svg><div id="el-comps"></div><div id="el-pines"></div></div>
      <div class="el-tip" id="el-tip" hidden></div>
      <div class="el-ayuda">Arrastra componentes · clic en un pin para empezar un cable y en otro para terminarlo (clic en el vacío = esquina) · rueda: zoom · arrastrar el fondo: mover · R rotar · Supr eliminar</div>
      <div class="el-zoom"><button data-z="1.2">＋</button><button data-z="0.83">－</button><button data-z="0">⌂</button></div>
    </div>
    <section class="el-panel card">
      <div class="el-tabs"><button data-p="codigo" class="on">💻 Código</button><button data-p="serial">📟 Serie</button><button data-p="props">🔧 Componente</button></div>
      <div class="el-p" data-pp="codigo">
        <div class="el-placa" id="el-placa"></div>
        <div class="el-editor"><pre class="el-lineas" id="el-lineas"></pre><textarea id="el-codigo" spellcheck="false" wrap="off"></textarea></div>
        <div class="el-hex" id="el-hexw"><label class="btn btn-sm">⚙️ Cargar .hex compilado (emulación AVR real)<input type="file" id="el-hex" accept=".hex" hidden></label><span class="small muted" id="el-hexn"></span></div>
      </div>
      <div class="el-p" data-pp="serial" hidden>
        <div class="el-serial-bar"><label class="el-chk"><input type="checkbox" id="el-plot"> 📈 Graficador</label><button class="btn btn-sm" id="el-limpiar">Limpiar</button></div>
        <pre class="el-serial" id="el-serial"></pre><div class="el-plot" id="el-plotw" hidden><canvas id="el-plotc"></canvas></div>
        <div class="lab-fila"><input class="input" id="el-tx" placeholder="Enviar al Arduino…"><button class="btn btn-sm" id="el-env">Enviar</button></div>
      </div>
      <div class="el-p" data-pp="props" hidden><div id="el-props" class="small muted">Selecciona un componente del lienzo.</div></div>
    </section>
  </div>`;
  const $ = s => root.querySelector(s);
  const lienzo = $('#el-lienzo'), mundo = $('#el-mundo'), capaComps = $('#el-comps'), capaPines = $('#el-pines'), svg = $('#el-cables'), tip = $('#el-tip');
  const codigoTA = $('#el-codigo'), lineas = $('#el-lineas');

  let proy = { comps: [], cables: [], codigo: '' };
  const vistas = new Map(); // id -> {wrap, el}
  let sel = null, cableNuevo = null, vista = { x: 60, y: 60, z: 1 }, sim = null, sigId = 1, hexTexto = null;

  /* ---------- geometría de pines ---------- */
  function pinesDe(c) {
    const v = vistas.get(c.id); if (!v) return [];
    const el = v.el, w = el.offsetWidth || el.getBoundingClientRect().width, h = el.offsetHeight || el.getBoundingClientRect().height;
    const r = (c.rot || 0) * Math.PI / 180, co = Math.round(Math.cos(r)), si = Math.round(Math.sin(r));
    return (el.pinInfo || []).map(p => { const dx = p.x - w / 2, dy = p.y - h / 2; return { name: p.name, x: c.x + w / 2 + dx * co - dy * si, y: c.y + h / 2 + dx * si + dy * co }; });
  }
  const pinPos = ref => { const [id, ...r] = ref.split(':'); const c = proy.comps.find(k => k.id === id); return c ? pinesDe(c).find(p => p.name === r.join(':')) : null; };

  /* ---------- dibujo ---------- */
  function crearVista(c) {
    const def = CATALOGO[c.tipo];
    const wrap = document.createElement('div'); wrap.className = 'el-comp'; wrap.dataset.id = c.id;
    const el = document.createElement(def.tag);
    if (def.aplicar) def.aplicar(el, c.props);
    if (el.props !== undefined || def.tag.startsWith('ondas-')) el.props = c.props;
    wrap.appendChild(el); capaComps.appendChild(wrap);
    vistas.set(c.id, { wrap, el });
    // interacción propia de los componentes (pulsador, interruptor, potenciómetro)
    el.addEventListener('button-press', () => { c.props.pulsado = true; marcarCambio(); });
    el.addEventListener('button-release', () => { c.props.pulsado = false; marcarCambio(); });
    el.addEventListener('input', e => { if (def.interactivo === 'switch') c.props.pos = el.value; else if (def.interactivo === 'pot') c.props.pos = el.value; marcarCambio(); if (sel === c) pintarProps(); });
    if (def.interactivo === 'pot') { el.min = 0; el.max = 100; el.value = c.props.pos; }
    if (def.interactivo === 'switch') el.value = c.props.pos;
  }
  function posicionar(c) { const v = vistas.get(c.id); if (!v) return; v.wrap.style.left = c.x + 'px'; v.wrap.style.top = c.y + 'px'; v.wrap.style.transform = `rotate(${c.rot || 0}deg)`; v.wrap.classList.toggle('sel', sel === c); }
  function redibujar() {
    for (const c of proy.comps) { if (!vistas.has(c.id)) crearVista(c); posicionar(c); }
    for (const [id, v] of vistas) if (!proy.comps.some(c => c.id === id)) { v.wrap.remove(); vistas.delete(id); }
    requestAnimationFrame(() => { dibujarCables(); dibujarPines(); });
  }
  function ruta(c) {
    const a = pinPos(c.a), b = pinPos(c.b); if (!a || !b) return null;
    const pts = [[a.x, a.y], ...(c.pts || []), [b.x, b.y]];
    if (!c.pts?.length) { const my = a.y + (b.y - a.y) / 2; pts.splice(1, 0, [a.x, my], [b.x, my]); }
    return pts;
  }
  function dibujarCables() {
    let html = '';
    for (const c of proy.cables) {
      const pts = ruta(c); if (!pts) continue;
      const d = 'M' + pts.map(p => p.join(' ')).join(' L');
      html += `<path d="${d}" class="el-cable-sombra"/><path d="${d}" class="el-cable ${sel === c ? 'sel' : ''}" stroke="${c.color}" data-cable="${c.id}"/>`;
      html += `<circle cx="${pts[0][0]}" cy="${pts[0][1]}" r="2.6" fill="${c.color}"/><circle cx="${pts.at(-1)[0]}" cy="${pts.at(-1)[1]}" r="2.6" fill="${c.color}"/>`;
    }
    if (cableNuevo) { const a = pinPos(cableNuevo.a); if (a) html += `<path d="M${[[a.x, a.y], ...cableNuevo.pts, cableNuevo.cursor].map(p => p.join(' ')).join(' L')}" class="el-cable nuevo" stroke="${$('#el-color').value}"/>`; }
    svg.innerHTML = html;
  }
  function dibujarPines() {
    let html = '';
    for (const c of proy.comps) for (const p of pinesDe(c)) html += `<div class="el-pin" style="left:${p.x}px;top:${p.y}px" data-pin="${c.id}:${esc(p.name)}" title="${esc(p.name)}"></div>`;
    capaPines.innerHTML = html;
  }
  const aplicarVista = () => { mundo.style.transform = `translate(${vista.x}px, ${vista.y}px) scale(${vista.z})`; };
  const aMundo = e => { const r = lienzo.getBoundingClientRect(); return [(e.clientX - r.left - vista.x) / vista.z, (e.clientY - r.top - vista.y) / vista.z]; };

  /* ---------- edición ---------- */
  function agregar(tipo, x, y, props = {}, id) {
    const def = CATALOGO[tipo];
    if (def.placa && proy.comps.some(c => CATALOGO[c.tipo].placa)) { window.toast?.('Ya hay una placa en el circuito: elimínala primero (una placa por proyecto).'); return null; }
    const c = { id: id || `${tipo}${sigId++}`, tipo, x, y, rot: 0, props: { ...(def.props || {}), ...props } };
    proy.comps.push(c); redibujar(); if (def.placa && !proy.codigo) cargarCodigoBase(def.placa); pintarPlaca(); guardar(); return c;
  }
  function eliminar() {
    if (!sel || sim) return;
    if (sel.tipo) { proy.cables = proy.cables.filter(c => !c.a.startsWith(sel.id + ':') && !c.b.startsWith(sel.id + ':')); proy.comps = proy.comps.filter(c => c !== sel); }
    else proy.cables = proy.cables.filter(c => c !== sel);
    sel = null; redibujar(); pintarProps(); pintarPlaca(); guardar();
  }
  function rotar() { if (sel?.tipo && !sim) { sel.rot = ((sel.rot || 0) + 90) % 360; redibujar(); guardar(); } }
  // Al soltar sobre una protoboard, el primer pin cercano a un orificio se alinea con él.
  function encajar(c) {
    if (c.tipo === 'protoboard') return;
    const hoyos = proy.comps.filter(k => k.tipo === 'protoboard').flatMap(k => pinesDe(k));
    for (const p of pinesDe(c)) { let mejor = null, d = 7; for (const h of hoyos) { const dd = Math.hypot(h.x - p.x, h.y - p.y); if (dd < d) { d = dd; mejor = h; } } if (mejor) { c.x += mejor.x - p.x; c.y += mejor.y - p.y; return; } }
  }

  let arrastre = null;
  lienzo.addEventListener('pointerdown', e => {
    lienzo.focus({ preventScroll: true });
    const pin = e.target.closest('.el-pin'), comp = e.target.closest('.el-comp'), cab = e.target.closest('[data-cable]');
    const [mx, my] = aMundo(e);
    if (pin) {
      if (sim) return;
      if (!cableNuevo) { cableNuevo = { a: pin.dataset.pin, pts: [], cursor: [mx, my] }; }
      else if (pin.dataset.pin !== cableNuevo.a) { proy.cables.push({ id: 'w' + sigId++, a: cableNuevo.a, b: pin.dataset.pin, pts: cableNuevo.pts, color: $('#el-color').value }); cableNuevo = null; guardar(); if (sim) reconstruir(); }
      dibujarCables(); e.preventDefault(); return;
    }
    if (cableNuevo) { cableNuevo.pts.push([mx, my]); dibujarCables(); return; }
    if (cab) { sel = proy.cables.find(c => c.id === cab.dataset.cable); redibujar(); pintarProps(); return; }
    if (comp) {
      const c = proy.comps.find(k => k.id === comp.dataset.id); sel = c; redibujar(); pintarProps();
      const def = CATALOGO[c.tipo];
      if (sim && def.interactivo) return; // durante la simulación se usan (pulsar, girar)
      if (!sim) { arrastre = { c, dx: mx - c.x, dy: my - c.y, movido: false }; lienzo.setPointerCapture(e.pointerId); }
      return;
    }
    sel = null; redibujar(); pintarProps();
    arrastre = { fondo: true, x0: e.clientX - vista.x, y0: e.clientY - vista.y }; lienzo.setPointerCapture(e.pointerId);
  });
  lienzo.addEventListener('pointermove', e => {
    const [mx, my] = aMundo(e);
    if (cableNuevo) { cableNuevo.cursor = [mx, my]; dibujarCables(); }
    if (arrastre?.fondo) { vista.x = e.clientX - arrastre.x0; vista.y = e.clientY - arrastre.y0; aplicarVista(); return; }
    if (arrastre?.c) { arrastre.c.x = Math.round((mx - arrastre.dx) / 2) * 2; arrastre.c.y = Math.round((my - arrastre.dy) / 2) * 2; arrastre.movido = true; posicionar(arrastre.c); dibujarCables(); return; }
    // multímetro y nombre del pin
    const pin = e.target.closest('.el-pin');
    if (pin) {
      const r = lienzo.getBoundingClientRect(); tip.hidden = false; tip.style.left = (e.clientX - r.left + 12) + 'px'; tip.style.top = (e.clientY - r.top + 10) + 'px';
      const v = sim && $('#el-multi').checked ? sim.voltajeDe(pin.dataset.pin) : null;
      tip.textContent = pin.title + (v != null ? ` · ${fmtV(v)}` : '');
    } else tip.hidden = true;
  });
  lienzo.addEventListener('pointerup', () => { if (arrastre?.c && arrastre.movido) { encajar(arrastre.c); redibujar(); guardar(); } arrastre = null; });
  lienzo.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.12 : 0.89, e); }, { passive: false });
  function zoom(f, e) {
    const r = lienzo.getBoundingClientRect(), cx = e ? e.clientX - r.left : r.width / 2, cy = e ? e.clientY - r.top : r.height / 2;
    const z = Math.min(3, Math.max(0.25, vista.z * f)); vista.x = cx - (cx - vista.x) * z / vista.z; vista.y = cy - (cy - vista.y) * z / vista.z; vista.z = z; aplicarVista();
  }
  function encuadrar() {
    if (!proy.comps.length) { vista = { x: 60, y: 60, z: 1 }; aplicarVista(); return; }
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const c of proy.comps) { const v = vistas.get(c.id); const w = v?.el.offsetWidth || 100, h = v?.el.offsetHeight || 100; x0 = Math.min(x0, c.x); y0 = Math.min(y0, c.y); x1 = Math.max(x1, c.x + w); y1 = Math.max(y1, c.y + h); }
    const r = lienzo.getBoundingClientRect(); const z = Math.min(1.6, Math.max(0.3, Math.min((r.width - 40) / (x1 - x0), (r.height - 60) / (y1 - y0))));
    vista = { z, x: (r.width - (x1 - x0) * z) / 2 - x0 * z, y: (r.height - (y1 - y0) * z) / 2 - y0 * z }; aplicarVista();
  }
  root.querySelectorAll('[data-z]').forEach(b => b.onclick = () => (+b.dataset.z ? zoom(+b.dataset.z) : encuadrar()));
  lienzo.addEventListener('keydown', e => {
    if (e.key === 'Delete' || e.key === 'Backspace') { eliminar(); e.preventDefault(); }
    else if (e.key === 'r' || e.key === 'R') rotar();
    else if (e.key === 'Escape') { cableNuevo = null; dibujarCables(); }
  });
  $('#el-rot').onclick = rotar; $('#el-del').onclick = eliminar;
  $('#el-color').onchange = () => { if (sel && !sel.tipo) { sel.color = $('#el-color').value; dibujarCables(); guardar(); } };
  $('#el-lista').addEventListener('click', e => {
    const b = e.target.closest('[data-add]'); if (!b || sim) return;
    const r = lienzo.getBoundingClientRect(); const c = agregar(b.dataset.add, Math.round(((r.width / 2) - vista.x) / vista.z - 40), Math.round(((r.height / 2) - vista.y) / vista.z - 40));
    if (c) { sel = c; redibujar(); pintarProps(); }
  });
  $('#el-buscar').oninput = e => { const q = e.target.value.toLowerCase(); root.querySelectorAll('.el-item').forEach(b => { b.hidden = q && !b.dataset.n.includes(q); }); };

  /* ---------- panel: pestañas, propiedades, placa ---------- */
  root.querySelectorAll('.el-tabs button').forEach(b => b.onclick = () => mostrarPanel(b.dataset.p));
  function mostrarPanel(p) { root.querySelectorAll('.el-tabs button').forEach(x => x.classList.toggle('on', x.dataset.p === p)); root.querySelectorAll('.el-p').forEach(x => { x.hidden = x.dataset.pp !== p; }); }
  function pintarProps() {
    const box = $('#el-props');
    if (!sel) { box.innerHTML = 'Selecciona un componente o un cable del lienzo.'; return; }
    if (!sel.tipo) { box.innerHTML = `<b>Cable</b><p>${esc(sel.a)} → ${esc(sel.b)}</p><div class="el-colores">${COLORES_CABLE.map(c => `<button data-col="${c}" style="background:${c}"></button>`).join('')}</div><button class="btn btn-sm" data-acc="del">🗑 Eliminar cable</button>`; mostrarPanel('props'); return; }
    const def = CATALOGO[sel.tipo];
    const control = ([k, l, a, b, paso]) => {
      if (a === 'bool') return `<label class="el-chk"><input type="checkbox" data-k="${k}" ${sel.props[k] ? 'checked' : ''}> ${l}</label>`;
      const log = b === 'log' || paso === 'log';
      const [mn, mx] = log ? [Math.log10(a), Math.log10(b === 'log' ? 1e5 : b)] : [a, b];
      const val = log ? Math.log10(Math.max(sel.props[k], 1e-3)) : sel.props[k];
      return `<label class="lab-f"><span>${l}: <b data-out="${k}">${fmtNum(sel.props[k])}</b></span><input type="range" min="${mn}" max="${mx}" step="${log ? 0.01 : paso}" value="${val}" data-k="${k}" data-log="${log ? 1 : ''}"></label>`;
    };
    const medidas = sim?.medidas(sel) || '';
    box.innerHTML = `<div class="el-props-t">${esc(def.nombre)} <span class="muted">· ${esc(sel.id)}</span></div>
      ${def.info ? `<p>${esc(def.info)}</p>` : ''}
      ${(def.editar || []).map(([k, l, ops]) => `<label class="lab-f"><span>${l}</span><select class="input" data-k="${k}">${ops.map(o => `<option value="${o}" ${String(sel.props[k]) === String(o) ? 'selected' : ''}>${typeof o === 'number' && k === 'valor' ? fmtOhm(o) : o}</option>`).join('')}</select></label>`).join('')}
      ${def.controles ? `<div class="el-ctrl"><div class="small"><b>Condiciones del entorno</b> (cámbialas durante la simulación):</div>${def.controles.map(control).join('')}</div>` : ''}
      ${def.interactivo ? `<p class="small">Durante la simulación puedes ${def.interactivo === 'boton' ? 'mantener presionado el botón con el mouse' : def.interactivo === 'switch' ? 'hacer clic en la palanca' : 'girar la perilla con el mouse'}.</p>` : ''}
      <div class="el-medidas" id="el-medidas">${medidas}</div>
      ${def.placa ? `<p class="small">${esc(PLACAS[def.placa].mcu)} · lógica de ${PLACAS[def.placa].vcc} V · ADC de ${PLACAS[def.placa].adc} bits.</p>` : ''}
      <div class="lab-fila"><button class="btn btn-sm" data-acc="rot">⟳ Rotar</button><button class="btn btn-sm" data-acc="del">🗑 Eliminar</button></div>`;
    mostrarPanel('props');
  }
  $('#el-props').addEventListener('input', e => {
    const k = e.target.dataset.k; if (!k || !sel?.tipo) return;
    let v = e.target.type === 'checkbox' ? e.target.checked : e.target.tagName === 'SELECT' ? (isNaN(+e.target.value) ? e.target.value : +e.target.value) : +e.target.value;
    if (e.target.dataset.log) v = +Math.pow(10, v).toPrecision(3);
    sel.props[k] = v; const out = root.querySelector(`[data-out="${k}"]`); if (out) out.textContent = fmtNum(v);
    const def = CATALOGO[sel.tipo], vv = vistas.get(sel.id); if (def.aplicar) def.aplicar(vv.el, sel.props); if (def.tag.startsWith('ondas-')) vv.el.props = sel.props;
    marcarCambio(); guardar();
  });
  $('#el-props').addEventListener('click', e => {
    const a = e.target.closest('[data-acc]')?.dataset.acc, col = e.target.closest('[data-col]')?.dataset.col;
    if (a === 'del') eliminar(); else if (a === 'rot') rotar(); else if (col && sel && !sel.tipo) { sel.color = col; dibujarCables(); guardar(); }
  });
  const fmtNum = v => (typeof v === 'boolean' ? (v ? 'sí' : 'no') : Math.abs(v) >= 1000 ? (+v).toLocaleString('es', { maximumFractionDigits: 0 }) : +(+v).toFixed(2));
  const fmtOhm = o => (o >= 1e6 ? o / 1e6 + ' MΩ' : o >= 1000 ? o / 1000 + ' kΩ' : o + ' Ω');
  const placaActual = () => { const c = proy.comps.find(k => CATALOGO[k.tipo].placa); return c ? { comp: c, clave: CATALOGO[c.tipo].placa } : null; };
  function pintarPlaca() {
    const p = placaActual();
    $('#el-placa').innerHTML = p ? `<b>${esc(PLACAS[p.clave].nombre)}</b> <span class="muted small">· ${esc(PLACAS[p.clave].mcu)}</span>` : '<span class="muted small">Agrega una placa (Arduino, ESP32 o ESP8266) para programar. Sin placa puedes simular circuitos con batería.</span>';
    $('#el-hexw').hidden = !(p && PLACAS[p.clave].avr);
  }
  function cargarCodigoBase(placa) {
    const led = PLACAS[placa].led;
    proy.codigo = `// ${PLACAS[placa].nombre}\nvoid setup() {\n  Serial.begin(${placa.startsWith('esp') ? 115200 : 9600});\n  pinMode(LED_BUILTIN, OUTPUT);\n  Serial.println("¡Hola desde Ondas!");\n}\n\nvoid loop() {\n  digitalWrite(LED_BUILTIN, HIGH);\n  delay(500);\n  digitalWrite(LED_BUILTIN, LOW);\n  delay(500);\n}\n`;
    codigoTA.value = proy.codigo; numerar(); void led;
  }

  /* ---------- editor de código ---------- */
  const numerar = () => { const n = codigoTA.value.split('\n').length; lineas.textContent = Array.from({ length: n }, (_, i) => i + 1).join('\n'); };
  codigoTA.addEventListener('input', () => { proy.codigo = codigoTA.value; numerar(); guardar(); });
  codigoTA.addEventListener('scroll', () => { lineas.scrollTop = codigoTA.scrollTop; });
  codigoTA.addEventListener('keydown', e => {
    if (e.key === 'Tab') { e.preventDefault(); const s = codigoTA.selectionStart; codigoTA.setRangeText('  ', s, codigoTA.selectionEnd, 'end'); codigoTA.dispatchEvent(new Event('input')); }
    if (e.key === 'Enter') { const s = codigoTA.selectionStart, linea = codigoTA.value.slice(0, s).split('\n').pop(), ind = linea.match(/^\s*/)[0] + (/\{\s*$/.test(linea) ? '  ' : ''); e.preventDefault(); codigoTA.setRangeText('\n' + ind, s, codigoTA.selectionEnd, 'end'); codigoTA.dispatchEvent(new Event('input')); }
  });
  $('#el-hex').onchange = async e => { const f = e.target.files[0]; if (!f) return; hexTexto = await f.text(); $('#el-hexn').textContent = `${f.name} cargado: al simular se ejecutará el binario real (no el código).`; e.target.value = ''; };

  /* ---------- monitor serie y graficador ---------- */
  const serial = $('#el-serial'); let bufSerial = '', plotDatos = [], plotChart = null, pendientePlot = '';
  function escribirSerie(t) {
    bufSerial += t; if (bufSerial.length > 20000) bufSerial = bufSerial.slice(-15000);
    serial.textContent = bufSerial; serial.scrollTop = serial.scrollHeight;
    pendientePlot += t; const ls = pendientePlot.split('\n'); pendientePlot = ls.pop();
    for (const l of ls) { const nums = [...l.matchAll(/(?:([A-Za-zÁ-ú_]\w*)\s*[:=]\s*)?(-?\d+(?:\.\d+)?)/g)]; if (nums.length) plotDatos.push(nums.map(m => [m[1] || '', +m[2]])); }
    if (plotDatos.length > 300) plotDatos = plotDatos.slice(-300);
  }
  $('#el-limpiar').onclick = () => { bufSerial = ''; serial.textContent = ''; plotDatos = []; };
  $('#el-plot').onchange = e => { $('#el-plotw').hidden = !e.target.checked; };
  function pintarPlot() {
    if ($('#el-plotw').hidden || !window.Chart || !plotDatos.length) return;
    const n = Math.max(...plotDatos.map(f => f.length)), series = [];
    for (let k = 0; k < Math.min(n, 6); k++) series.push({ label: plotDatos.find(f => f[k])?.[k][0] || `valor ${k + 1}`, data: plotDatos.map((f, i) => ({ x: i, y: f[k]?.[1] ?? null })), borderColor: ['#7a5cff', '#e8456b', '#1fb58f', '#f0a020', '#3d8bfd', '#a0522d'][k], pointRadius: 0, borderWidth: 2 });
    if (!plotChart) plotChart = new Chart($('#el-plotc'), { type: 'line', data: { datasets: series }, options: { animation: false, parsing: false, responsive: true, maintainAspectRatio: false, scales: { x: { type: 'linear', display: false } } } });
    else { plotChart.data.datasets = series; plotChart.update('none'); }
  }
  const enviar = () => { const t = $('#el-tx').value; if (!sim) return; sim.enviar(t + '\n'); escribirSerie(`→ ${t}\n`); $('#el-tx').value = ''; };
  $('#el-env').onclick = enviar; $('#el-tx').addEventListener('keydown', e => { if (e.key === 'Enter') enviar(); });

  /* ---------- simulación ---------- */
  let dirty = true;
  const marcarCambio = () => { dirty = true; };
  function reconstruir() { if (sim) sim.redes = construirRedes(); }
  function construirRedes() {
    const R = new Redes();
    for (const c of proy.cables) R.unir(c.a, c.b);
    for (const c of proy.comps) if (c.tipo === 'protoboard') INTERNOS_PROTO(R, c.id);
    // pines insertados en la protoboard (por posición)
    const hoyos = proy.comps.filter(k => k.tipo === 'protoboard').flatMap(k => pinesDe(k).map(p => ({ ...p, ref: `${k.id}:${p.name}` })));
    for (const c of proy.comps) if (c.tipo !== 'protoboard') for (const p of pinesDe(c)) { const h = hoyos.find(o => Math.hypot(o.x - p.x, o.y - p.y) < 3.5); if (h) R.unir(`${c.id}:${p.name}`, h.ref); }
    // todas las tierras de la placa forman una sola red
    const pl = placaActual();
    if (pl) { const gnds = pinesDe(pl.comp).filter(p => /^GND/.test(p.name)); for (const g of gnds) R.unir(`${pl.comp.id}:${gnds[0].name}`, `${pl.comp.id}:${g.name}`); }
    return R;
  }
  async function iniciar() {
    if (sim) return detener();
    const pl = placaActual();
    const redes = construirRedes();
    const memoria = {}, avisos = new Set();
    let ultimo = { volt: () => 0 }, runtime = null, tierra = null, audio = null, osc = {};
    const placa = pl ? PLACAS[pl.clave] : null;
    const pinNombre = {}; if (placa) for (const [n, num] of Object.entries({ ...placa.pines, ...(placa.analogicos || {}) })) if (pinNombre[num] == null || /^[DA]?\d/.test(n)) pinNombre[num] = n;
    // en las placas wokwi los nombres de pin coinciden con estas claves; para el ESP32 los analógicos se llaman D32…, VP, VN
    const pinRefPorNum = num => { if (!pl) return null; let n = pinNombre[num]; if (pl.clave === 'esp32' && !pinesDe(pl.comp).some(p => p.name === n)) n = num === 36 ? 'VP' : num === 39 ? 'VN' : 'D' + num; return `${pl.comp.id}:${n}`; };
    const netDeNum = num => { const r = pinRefPorNum(num); return r ? sim.redes.buscar(r) : null; };
    const compsConDato = (tipo, num, pinDato) => proy.comps.filter(c => c.tipo === tipo && (num == null || !pinDato || sim.redes.buscar(`${c.id}:${pinDato}`) === netDeNum(num)));
    const hooks = {
      cambio: marcarCambio,
      leerVoltaje: num => { const r = netDeNum(num); return r ? ultimo.volt(r) : 0; },
      leerDigital: num => { const e = runtime?.estadoPin?.(num); if (e?.modo === 'OUT') return e.v > 0.5; const r = netDeNum(num); return r ? ultimo.volt(r) > (placa?.vcc || 5) * 0.5 : false; },
      // un sensor solo responde si su pin de datos está conectado al pin que lee el programa (como en la realidad)
      sensor: (num, tipo) => { const k = EXTRA_SENSOR[tipo] || tipo; const c = num == null ? proy.comps.find(x => x.tipo === k) : compsConDato(k, num, CATALOGO[k]?.datos)[0]; return c ? c.props : null; },
      servo: (num, ang) => { for (const c of compsConDato('servo', num, 'PWM')) vistas.get(c.id).el.angle = ang; },
      lcd: (lines, luz) => { for (const c of proy.comps.filter(k => k.tipo === 'lcd')) { const el = vistas.get(c.id).el; const on = alimentado(c, 'VCC', 'GND'); el.backlight = luz && on; el.text = on ? lines.join('\n') : ''; } },
      neopixel: (num, cols) => pintarNeo(num, cols),
      oled: img => { for (const c of proy.comps.filter(k => k.tipo === 'oled')) { const el = vistas.get(c.id).el; if (alimentado(c, 'VIN', 'GND') || alimentado(c, '3V3', 'GND')) { el.imageData = img; el.redraw?.(); } } },
      paso: (num, deg) => { for (const c of proy.comps.filter(k => k.tipo === 'stepper')) { const el = vistas.get(c.id).el; el.angle = ((el.angle || 0) + deg + 360) % 360; } },
      tono: (num, f) => {
        for (const c of proy.comps.filter(k => k.tipo === 'buzzer')) {
          const conectado = ['1', '2'].some(p => sim.redes.buscar(`${c.id}:${p}`) === netDeNum(num)); if (!conectado) continue;
          vistas.get(c.id).el.hasSignal = f > 0;
          try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (osc[c.id]) { osc[c.id].stop(); delete osc[c.id]; } if (f > 0) { const o = audio.createOscillator(), g = audio.createGain(); o.type = 'square'; o.frequency.value = f; g.gain.value = 0.04; o.connect(g).connect(audio.destination); o.start(); osc[c.id] = o; } } catch { /* sin audio */ }
        }
      },
      serial: escribirSerie, serialSistema: t => escribirSerie(t),
    };
    const alimentado = (c, a, b) => ultimo.volt(sim.redes.buscar(`${c.id}:${a}`)) - ultimo.volt(sim.redes.buscar(`${c.id}:${b}`)) > 2.5;
    function pintarNeo(num, cols) {
      const net = netDeNum(num);
      for (const c of proy.comps) {
        if (!['anillo', 'matriz', 'neopixel'].includes(c.tipo) || sim.redes.buscar(`${c.id}:DIN`) !== net) continue;
        const el = vistas.get(c.id).el, rgb = v => ({ r: v[0] / 255, g: v[1] / 255, b: v[2] / 255 });
        if (c.tipo === 'anillo') cols.slice(0, 16).forEach((v, i) => el.setPixel(i, rgb(v)));
        else if (c.tipo === 'matriz') cols.slice(0, 64).forEach((v, i) => el.setPixel(Math.floor(i / 8), i % 8, rgb(v)));
        else { // cadena de NeoPixel individuales: DOUT → DIN del siguiente
          let actual = c, i = 0; const vistos = new Set();
          while (actual && i < cols.length && !vistos.has(actual.id)) { vistos.add(actual.id); const e2 = vistas.get(actual.id).el; [e2.r, e2.g, e2.b] = cols[i].map(x => x / 255); i++; const sal = sim.redes.buscar(`${actual.id}:DOUT`); actual = proy.comps.find(k => k.tipo === 'neopixel' && sim.redes.buscar(`${k.id}:DIN`) === sal); }
        }
      }
    }
    sim = {
      redes,
      voltajeDe: ref => ultimo.volt(sim.redes.buscar(ref)),
      enviar: t => { if (runtime?.rxBuf !== undefined) runtime.rxBuf += t; else runtime?.enviar?.(t); },
      medidas: c => {
        if (!c.elems) return '';
        return c.elems.filter(e => e.t !== 'I').slice(0, 4).map(e => `<div>${{ R: 'Resistencia', V: 'Fuente', D: 'Unión / LED', C: 'Condensador' }[e.t]}: <b>${fmtV(e.v)}</b> · <b>${fmtI(e.i)}</b>${e.t === 'R' ? ` · ${(e.v * e.i * 1000).toFixed(1)} mW` : ''}</div>`).join('') + (c.quemado ? '<div class="el-alerta">🔥 Este LED se quemó: pasó demasiada corriente (más de 40 mA). Agrega una resistencia en serie (220 Ω) y reinicia la simulación.</div>' : '');
      },
    };
    // tierra de referencia
    if (pl) tierra = redes.buscar(`${pl.comp.id}:${pinesDe(pl.comp).find(p => /^GND/.test(p.name))?.name}`);
    else { const b = proy.comps.find(c => CATALOGO[c.tipo].tierra); tierra = b ? redes.buscar(`${b.id}:${CATALOGO[b.tipo].tierra}`) : null; }
    for (const c of proy.comps) { c.quemado = false; c.activo = false; c.rce = undefined; }
    $('#el-sim').textContent = '■ Detener'; $('#el-sim').classList.add('btn-dark'); root.querySelector('.el').classList.add('simulando');
    $('#el-estado').textContent = pl ? `Simulando ${PLACAS[pl.clave].nombre}…` : 'Simulando circuito…';
    bufSerial = ''; serial.textContent = '';
    // programa
    if (pl) {
      if (hexTexto && PLACAS[pl.clave].avr) { runtime = await crearAVR(hexTexto, hooks); escribirSerie('[AVR] Ejecutando el binario .hex en un ATmega328P emulado (avr8js).\n'); }
      else {
        runtime = new Interprete(pl.clave, hooks);
        runtime.iniciar(codigoTA.value).catch(err => { escribirSerie(`\n⚠️ ${err.message}\n`); $('#el-estado').textContent = '⚠️ Error en el programa: revisa el monitor serie'; mostrarPanel('serial'); });
      }
      const v = vistas.get(pl.comp.id).el; if ('ledPower' in v) v.ledPower = true;
    }
    // bucle eléctrico
    const miSim = sim;
    const paso = () => {
      if (sim !== miSim) return; // esta simulación ya terminó (se detuvo o se cargó otro proyecto)
      const elems = [], porComp = new Map(), net = (c, pin) => sim.redes.buscar(`${c.id}:${pin}`);
      const ctx = { v: (c, pin) => ultimo.volt(net(c, pin)) };
      for (const c of proy.comps) {
        const def = CATALOGO[c.tipo]; if (!def.modelo) continue;
        const es = def.modelo(c, ctx).map(e => ({ ...e, a: net(c, e.a), b: e.b === 'GND' && !pinesDe(c).some(p => p.name === 'GND') ? tierra : net(c, e.b), comp: c, id: e.id ? c.id + e.id : undefined }));
        if (c.quemado) es.forEach(e => { if (e.t === 'D') e.Vf = 1e6; });
        porComp.set(c, es); elems.push(...es);
      }
      if (pl) {
        const P = PLACAS[pl.clave];
        for (const p of pinesDe(pl.comp)) {
          const ref = `${pl.comp.id}:${p.name}`, n = net(pl.comp, p.name);
          if (/^GND/.test(p.name)) continue;
          if (/^(5V|VIN|IOREF)/.test(p.name)) { elems.push({ t: 'V', a: n, b: tierra, V: 5, R: 0.1, fuente: 'placa5' }); continue; }
          if (/^(3\.3V|3V3)/.test(p.name)) { elems.push({ t: 'V', a: n, b: tierra, V: 3.3, R: 0.2, fuente: 'placa3' }); continue; }
          const num = P.pines[p.name] ?? (pl.clave === 'esp32' ? (p.name === 'VP' ? 36 : p.name === 'VN' ? 39 : null) : null);
          if (num == null || !runtime) continue;
          const st = runtime.estadoPin(num);
          if (st.modo === 'OUT') elems.push({ t: 'V', a: n, b: tierra, V: st.v * P.vcc, R: 30, pinSalida: p.name, duty: st.v, vcc: P.vcc });
          else if (st.modo === 'PULLUP') elems.push({ t: 'V', a: n, b: tierra, V: P.vcc, R: 35000 });
          else if (st.modo === 'PULLDOWN') elems.push({ t: 'R', a: n, b: tierra, R: 45000 });
          void ref;
        }
      }
      // transistores: iteración externa (corriente de colector = β·Ib, limitada por la saturación)
      const trans = proy.comps.filter(c => CATALOGO[c.tipo].transistor);
      // PWM real: el cuadro se divide en sub-pasos con el pin encendido (Vcc) o apagado (0 V) según el ciclo de trabajo,
      // y se promedian corrientes y voltajes (como haría la persistencia del ojo o un multímetro).
      const pwm = elems.filter(e => e.pinSalida && e.duty > 0.004 && e.duty < 0.996);
      const N = pwm.length ? 10 : 1, sumI = new Float64Array(elems.length), sumV = new Float64Array(elems.length), sumNodo = new Map();
      const redesUsadas = [...new Set(elems.flatMap(e => [e.a, e.b]))];
      for (let s = 0; s < N; s++) {
        for (const e of pwm) e.V = (s + 0.5) / N < e.duty ? e.vcc : 0;
        for (let k = 0; k < (trans.length ? 6 : 1); k++) {
          for (const c of trans) { const es = porComp.get(c); es[1].R = c.rce ?? 1e9; }
          ultimo = resolver(elems, tierra, 1 / 30 / N, memoria);
          for (const c of trans) {
            const [be, ce] = porComp.get(c), deseada = c.props.beta * Math.max(0, be.i), ahora = Math.max(0, ce.v) / (c.rce ?? 1e9);
            if (deseada < 1e-7) c.rce = 1e9; // corte
            else if (ahora > deseada) c.rce = Math.max(0.1, ce.v / deseada); // región activa: Ic = β·Ib
            else c.rce = Math.max(0.1, (c.rce ?? 1e9) * 0.08); // tiende a saturación
          }
        }
        elems.forEach((e, j) => { sumI[j] += e.i; sumV[j] += e.v; });
        for (const r of redesUsadas) sumNodo.set(r, (sumNodo.get(r) || 0) + ultimo.volt(r));
      }
      if (N > 1) {
        elems.forEach((e, j) => { e.i = sumI[j] / N; e.v = sumV[j] / N; });
        const prom = new Map([...sumNodo].map(([r, v]) => [r, v / N])); const base = ultimo;
        ultimo = { volt: r => (prom.has(r) ? prom.get(r) : base.volt(r)) };
      }
      sim._elems = elems;
      // visuales y protecciones
      const rep = { repetir: () => { dirty = true; } };
      for (const [c, es] of porComp) {
        c.elems = es;
        const def = CATALOGO[c.tipo];
        if (def.led && !c.quemado && es[0].i > 0.04) { c.quemado = true; avisos.add(`🔥 El LED ${c.id} se quemó: le llegó ${fmtI(es[0].i)}. Usa una resistencia en serie.`); }
        if (def.visual) { const v = vistas.get(c.id).el; def.visual(c, v, { i: (t, k = 0) => (es.filter(e => e.t === t)[k]?.i || 0), v: (t, k = 0) => (es.filter(e => e.t === t)[k]?.v || 0), ...rep }); if (c.quemado) { v.value = false; v.brightness = 0; } }
      }
      for (const e of elems) {
        if (e.t === 'V' && Math.abs(e.i) > (e.pinSalida ? 0.045 : 1.5)) avisos.add(e.pinSalida ? `⚠️ El pin ${e.pinSalida} entrega ${fmtI(e.i)}: supera los 40 mA que soporta. Agrega una resistencia.` : `⚡ ¡Cortocircuito! La fuente entrega ${fmtI(e.i)}. Revisa que + y − (o 5V y GND) no estén unidos directamente.`);
      }
      if (pl) { const el = vistas.get(pl.comp.id).el, P = PLACAS[pl.clave], st = runtime?.estadoPin?.(P.led); const on = st?.modo === 'OUT' && st.v > 0.5; if ('led13' in el) el.led13 = on; if ('led1' in el) el.led1 = on; if (pl.clave === 'esp8266') el.led = st?.modo === 'OUT' && st.v < 0.5; }
      $('#el-estado').textContent = avisos.size ? [...avisos].slice(-1)[0] : $('#el-estado').textContent;
      if (sel?.elems && !$('#el-medidas')?.matches(':hover')) { const m = $('#el-medidas'); if (m) m.innerHTML = sim.medidas(sel); }
      pintarPlot();
      dirty = false;
      sim.raf = setTimeout(() => requestAnimationFrame(paso), 30);
    };
    sim.runtime = () => runtime; sim.elems = () => ultimo;
    sim.detenerRuntime = () => { runtime?.detener?.(); Object.values(osc).forEach(o => { try { o.stop(); } catch { /* */ } }); audio?.close?.(); };
    paso();
  }
  function detener() {
    if (!sim) return;
    sim.detenerRuntime(); clearTimeout(sim.raf); sim = null;
    $('#el-sim').textContent = '▶ Simular'; $('#el-sim').classList.remove('btn-dark'); root.querySelector('.el').classList.remove('simulando'); $('#el-estado').textContent = 'Simulación detenida.';
    for (const c of proy.comps) { const el = vistas.get(c.id)?.el; if (!el) continue; c.elems = null;
      if ('brightness' in el && c.tipo === 'led') { el.value = false; el.brightness = 0; }
      if (c.tipo === 'rgb') el.ledRed = el.ledGreen = el.ledBlue = 0;
      if ('values' in el && (c.tipo === 'seg7' || c.tipo === 'barra')) el.values = el.values.map(() => 0);
      if ('ledPower' in el) el.ledPower = false; if ('led13' in el) el.led13 = false; if ('led1' in el) el.led1 = false; if (c.tipo === 'motor') el.velocidad = 0; if (c.tipo === 'buzzer') el.hasSignal = false;
      if (c.tipo === 'lcd') { el.text = ''; el.backlight = false; } if (c.tipo === 'anillo' || c.tipo === 'matriz') el.reset?.(); if (c.tipo === 'neopixel') { el.r = el.g = el.b = 0; } if (c.tipo === 'esp8266') el.led = false;
    }
    pintarProps();
  }
  $('#el-sim').onclick = () => (sim ? detener() : iniciar());

  /* ---------- proyectos ---------- */
  function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify({ ...proy, codigo: codigoTA.value })); } catch { /* sin almacenamiento */ } }
  function cargar(p) {
    detener(); for (const v of vistas.values()) v.wrap.remove(); vistas.clear(); sel = null; hexTexto = null; $('#el-hexn').textContent = '';
    proy = { comps: (p.comps || []).map(c => ({ ...c, props: { ...(CATALOGO[c.tipo]?.props || {}), ...(c.props || {}) } })).filter(c => CATALOGO[c.tipo]), cables: (p.cables || []).map((c, i) => ({ id: c.id || 'w' + i, color: '#2e7d32', ...c })), codigo: p.codigo || '' };
    sigId = proy.comps.length + proy.cables.length + 1;
    codigoTA.value = proy.codigo; numerar(); redibujar(); pintarPlaca(); pintarProps();
    setTimeout(() => { redibujar(); encuadrar(); }, 120);
  }
  $('#el-ej').onchange = e => { const i = e.target.value; if (i === '') return; cargar(EJEMPLOS[+i]); guardar(); e.target.value = ''; mostrarPanel('codigo'); window.toast?.(`Ejemplo «${EJEMPLOS[+i].nombre}» cargado: pulsa ▶ Simular`); };
  $('#el-nuevo').onclick = () => { if (confirm('¿Empezar un circuito nuevo? Se borrará el actual.')) { cargar({ comps: [], cables: [], codigo: '' }); guardar(); } };
  $('#el-exp').onclick = () => { const b = new Blob([JSON.stringify({ ...proy, codigo: codigoTA.value }, null, 1)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'circuito-ondas.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  $('#el-imp').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { cargar(JSON.parse(await f.text())); guardar(); } catch { window.toast?.('El archivo no es un proyecto válido'); } e.target.value = ''; };

  let guardado = null; try { guardado = JSON.parse(localStorage.getItem(CLAVE)); } catch { /* */ }
  cargar(guardado?.comps?.length ? guardado : EJEMPLOS[0]);
  aplicarVista();
  root.__depurar = () => ({ sim, proy }); // para inspección desde la consola
  // detener al salir de la página
  const vigia = setInterval(() => { if (!root.isConnected) { detener(); clearInterval(vigia); } }, 1000);
}
