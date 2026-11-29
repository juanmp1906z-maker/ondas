/* CORPUS · Atlas 3D de Ondas
   Modelos anatómicos reales: BodyParts3D 4.0 (© The Database Center for Life Science, CC BY 4.0)
   y pulmones de HuBMAP CCF 3D Reference Organs v1.2 (CC BY 4.0). Cada pieza es una malla seleccionable. */
import * as THREE from '../vendor/three/three.module.min.js';
import { OrbitControls } from '../vendor/three/OrbitControls.js';
import { RoomEnvironment } from '../vendor/three/RoomEnvironment.js';
import { SISTEMAS, INFO, TOUR, COLORES, LOGO } from './datos.js';

const VERSION = 2;
const BASE = '/anatomia/modelos/';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const escH = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const TEMA_DE = { nervioso: 'bio-09', endocrino: 'bio-09', linfatico: 'bio-09', corazon: 'bio-08', arterias: 'bio-08', venas: 'bio-08', respiratorio: 'bio-08', oseo: 'bio-08', muscular: 'bio-07', digestivo: 'bio-04', urinario: 'bio-04', reproductor: 'bio-10', sentidos: 'bio-09', piel: 'bio-07' };
const INTERNOS = new Set(['corazon', 'respiratorio', 'digestivo', 'urinario', 'endocrino', 'linfatico', 'reproductor', 'nervioso', 'arterias', 'venas', 'sentidos']);
const VISTAS = {
  frente: { d: V(0, 0.05, 1) }, espalda: { d: V(0, 0.05, -1) }, izq: { d: V(1, 0.05, 0) }, der: { d: V(-1, 0.05, 0) }, arriba: { d: V(0, 1, 0.08) },
};
const REGIONES = {
  cabeza: { c: V(0, 1.6, 0.01), r: 0.32 }, torax: { c: V(0, 1.3, 0.01), r: 0.55 }, abdomen: { c: V(0, 1.07, 0.02), r: 0.5 },
  pelvis: { c: V(0, 0.92, 0), r: 0.45 }, brazo: { c: V(-0.25, 1.15, 0), r: 0.8 }, pierna: { c: V(-0.1, 0.5, 0), r: 1.05 }, todo: { c: V(0, 0.88, 0), r: 2.0 },
};

export function montar(root) {
  root.innerHTML = `
    <div class="ana">
      <aside class="ana-side card">
        <div class="ana-brand">${LOGO}<div><b>CORPUS</b><span>Atlas 3D · Ondas</span></div></div>
        <div class="ana-search">
          <input class="input" id="ana-q" placeholder="Buscar: fémur, aorta, hipocampo…" autocomplete="off">
          <div class="ana-results" id="ana-res" hidden></div>
        </div>
        <div class="ana-sec-t">Capas del cuerpo</div>
        <div class="ana-sys">${Object.entries(SISTEMAS).map(([k, s]) => `
          <div class="ana-sys-row" data-row="${k}">
            <label><input type="checkbox" data-sys="${k}" ${s.defecto ? 'checked' : ''}><span class="ana-dot" style="background:${s.color}"></span><span class="ana-sys-n">${escH(s.nombre)}</span><span class="ana-load" data-load="${k}"></span></label>
            <input type="range" class="ana-op" data-op="${k}" min="0.08" max="1" step="0.02" value="${s.op ?? 1}" title="Opacidad">
          </div>`).join('')}</div>
        <div class="ana-sec-t">Ir a una región</div>
        <div class="ana-reg">${[['cabeza', 'Cabeza'], ['torax', 'Tórax'], ['abdomen', 'Abdomen'], ['pelvis', 'Pelvis'], ['brazo', 'Brazo'], ['pierna', 'Pierna']].map(([k, n]) => `<button class="chip chip-btn" data-reg="${k}">${n}</button>`).join('')}</div>
        <div class="ana-btns">
          <button class="btn btn-sm" id="ana-xray" title="Todo semitransparente (R)">🩻 Rayos X</button>
          <button class="btn btn-sm" id="ana-ocultas" hidden>👁 Mostrar ocultas</button>
          <button class="btn btn-primary btn-sm" id="ana-tour">▶ Recorrido guiado</button>
        </div>
        <p class="ana-cred">Modelos: <a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/" target="_blank" rel="noopener">BodyParts3D</a>, © The Database Center for Life Science (CC BY 4.0) · Pulmones: <a href="https://humanatlas.io/3d-reference-library" target="_blank" rel="noopener">HuBMAP CCF</a> (CC BY 4.0). Modelo masculino adulto.</p>
      </aside>
      <div class="ana-stage" id="ana-stage" tabindex="0">
        <div class="ana-tools">
          <div class="ana-tgroup">${[['frente', 'Frente'], ['espalda', 'Espalda'], ['izq', 'Lado izq.'], ['der', 'Lado der.'], ['arriba', 'Arriba']].map(([k, n]) => `<button data-vista="${k}" title="Vista: ${n}">${n}</button>`).join('')}</div>
          <div class="ana-tgroup">
            <button data-z="1" title="Acercar (+)">＋</button><button data-z="-1" title="Alejar (−)">－</button>
            <button id="ana-rot" title="Girar automáticamente (G)">⟳</button>
            <button id="ana-reset" title="Vista inicial (0)">⌂</button>
            <button id="ana-full" title="Pantalla completa">⛶</button>
          </div>
        </div>
        <div class="ana-tip" id="ana-tip" hidden></div>
        <div class="ana-label" id="ana-label" hidden></div>
        <div class="ana-loading" id="ana-loading"><div class="ana-loading-in">${LOGO}<div class="ana-loading-t">Cargando el cuerpo humano…</div><div class="ana-bar"><i id="ana-bar"></i></div><div class="small" id="ana-loading-s"></div></div></div>
        <div class="ana-hint">Arrastra: girar · Rueda/pellizco: zoom hacia el cursor · Clic derecho o 2 dedos: mover · Doble clic: enfocar · Esc: soltar</div>
        <div class="ana-tourbox" id="ana-tourbox" hidden></div>
      </div>
      <section class="ana-info card" id="ana-info"></section>
    </div>`;
  const $q = s => root.querySelector(s);
  const stage = $q('#ana-stage'), info = $q('#ana-info'), tip = $q('#ana-tip'), label = $q('#ana-label');

  // ---------- escena y render ----------
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  stage.prepend(renderer.domElement);
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.005, 30);
  const INICIO = { target: V(0, 0.9, 0), pos: V(0.55, 1.15, 3.6) };
  camera.position.copy(INICIO.pos);
  const controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, { enableDamping: true, dampingFactor: 0.09, minDistance: 0.04, maxDistance: 6, zoomToCursor: true, screenSpacePanning: true, rotateSpeed: 0.85, zoomSpeed: 1.15, autoRotateSpeed: 1.4 });
  controls.target.copy(INICIO.target);
  const luzK = new THREE.DirectionalLight(0xfff4ea, 1.6); luzK.position.set(1.2, 2.6, 2.4); scene.add(luzK);
  const luzR = new THREE.DirectionalLight(0xbfd0ff, 0.7); luzR.position.set(-2, 1.4, -2); scene.add(luzR);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x2a2440, 0.35));
  const suelo = new THREE.Mesh(new THREE.CircleGeometry(0.55, 64), new THREE.MeshBasicMaterial({ color: 0x8c6bff, transparent: true, opacity: 0.1, depthWrite: false }));
  suelo.rotation.x = -Math.PI / 2; suelo.position.y = -0.002; scene.add(suelo);

  const grupos = {}, mallas = [], porFicha = {};
  for (const k of Object.keys(SISTEMAS)) { grupos[k] = new THREE.Group(); grupos[k].visible = !!SISTEMAS[k].defecto; scene.add(grupos[k]); }
  const opSis = Object.fromEntries(Object.entries(SISTEMAS).map(([k, s]) => [k, s.op ?? 1]));
  const visibles = new Set(Object.keys(SISTEMAS).filter(k => SISTEMAS[k].defecto));
  const ocultas = new Set();
  let necesitaRender = true;
  const pedirRender = () => { necesitaRender = true; };

  // ---------- materiales ----------
  const tono = new THREE.Color();
  function material(k, s, i) {
    const c = COLORES[k] || SISTEMAS[s]?.color || '#cccccc';
    const def = typeof c === 'string' ? { c } : c;
    tono.set(def.c);
    if (def.var) { const hsl = {}; tono.getHSL(hsl); tono.setHSL(hsl.h, hsl.s, Math.min(0.9, Math.max(0.08, hsl.l + ((i * 37) % 11 - 5) * def.var))); }
    const m = new THREE.MeshPhysicalMaterial({
      color: tono.clone(), roughness: def.r ?? 0.5, metalness: 0, clearcoat: def.cc ?? 0.25, clearcoatRoughness: 0.35,
      sheen: def.sh ?? 0, sheenColor: new THREE.Color(0xffffff), sheenRoughness: 0.6, envMapIntensity: 0.9,
      side: s === 'piel' || def.ds ? THREE.DoubleSide : THREE.FrontSide,
    });
    m.userData.op = def.op ?? 1;
    return m;
  }

  // ---------- carga de los paquetes por sistema ----------
  let manifiesto = null;
  const estado = {}; // sis -> 'cargando' | 'listo' | 'error'
  const barra = $q('#ana-bar'), cargaS = $q('#ana-loading-s'), cargaBox = $q('#ana-loading');
  async function leerPaquete(sis, alProgreso) {
    const r = await fetch(`${BASE}${sis}.bin.gz?v=${VERSION}`);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const total = manifiesto.sistemas[sis].gz;
    let leidos = 0;
    const contador = new TransformStream({ transform(ch, ctl) { leidos += ch.byteLength; alProgreso(Math.min(1, leidos / total)); ctl.enqueue(ch); } });
    // Si el servidor ya lo descomprimió (Content-Encoding), los bytes no empiezan con la firma gzip.
    const crudo = r.body.pipeThrough(contador);
    const [a, b] = crudo.tee();
    const lector = a.getReader(); const primero = await lector.read(); lector.cancel().catch(() => {});
    const esGz = primero.value && primero.value[0] === 0x1f && primero.value[1] === 0x8b;
    const flujo = esGz ? b.pipeThrough(new DecompressionStream('gzip')) : b;
    return new Uint8Array(await new Response(flujo).arrayBuffer());
  }
  function construir(sis, buf) {
    const dv = buf.buffer;
    const gr = grupos[sis];
    manifiesto.partes.forEach((p, i) => {
      if (p[0] !== sis) return;
      const [, k, es, en, o, v, t, b] = p;
      const q = new Uint16Array(dv, buf.byteOffset + o, v * 3);
      const pos = new Float32Array(v * 3);
      for (let j = 0; j < v * 3; j += 3) for (let a = 0; a < 3; a++) pos[j + a] = b[a] + (q[j + a] / 65535) * (b[a + 3] - b[a]);
      const o2 = o + ((v * 6 + 3) & ~3);
      const nrm = new Int8Array(dv, buf.byteOffset + o2, v * 3);
      const o3 = o2 + ((v * 3 + 3) & ~3);
      const idx = new Uint16Array(dv, buf.byteOffset + o3, t);
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(nrm), 3, true));
      g.setIndex(new THREE.BufferAttribute(new Uint16Array(idx), 1));
      g.computeBoundingSphere();
      const m = new THREE.Mesh(g, material(k, sis, i));
      m.userData = { i, k, s: sis, es, en };
      if (sis === 'piel') m.renderOrder = 10;
      gr.add(m); mallas.push(m); (porFicha[k] = porFicha[k] || []).push(m);
    });
    if (sis === 'endocrino') agregarTiroides();
  }
  // La base de datos no trae la glándula tiroides: se modela aparte con su forma de mariposa sobre la tráquea.
  function agregarTiroides() {
    const mt = material('tiroides', 'endocrino', 0);
    const lobulo = (sx) => { const g = new THREE.SphereGeometry(1, 28, 20); const m = new THREE.Mesh(g, mt.clone()); m.scale.set(0.0085, 0.021, 0.0095); m.position.set(sx * 0.0155, 1.425, 0.004); m.rotation.z = sx * -0.18; return m; };
    const istmo = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.026, 16), mt.clone()); istmo.rotation.z = Math.PI / 2; istmo.position.set(0, 1.414, 0.0125); istmo.scale.set(1, 1, 0.55);
    for (const m of [lobulo(-1), lobulo(1), istmo]) {
      m.userData = { i: -1, k: 'tiroides', s: 'endocrino', es: m === istmo ? 'Istmo de la glándula tiroides' : `Lóbulo ${m.position.x > 0 ? 'izquierdo' : 'derecho'} de la glándula tiroides`, en: 'Thyroid gland (modelo simplificado)' };
      grupos.endocrino.add(m); mallas.push(m); (porFicha.tiroides = porFicha.tiroides || []).push(m);
    }
  }
  async function cargarSistema(sis, { mostrarCaja = false } = {}) {
    if (estado[sis] === 'listo' || estado[sis] === 'cargando' || !manifiesto?.sistemas[sis]) return estado[sis] === 'listo';
    estado[sis] = 'cargando';
    const marca = $q(`[data-load="${sis}"]`);
    marca.textContent = '0%';
    if (mostrarCaja) { cargaBox.hidden = false; cargaS.textContent = SISTEMAS[sis].nombre; }
    try {
      const buf = await leerPaquete(sis, f => { marca.textContent = Math.round(f * 100) + '%'; if (mostrarCaja) barra.style.width = (f * 100) + '%'; });
      construir(sis, buf);
      estado[sis] = 'listo'; marca.textContent = '';
      aplicarAspecto(); pedirRender();
      return true;
    } catch (e) {
      estado[sis] = 'error'; marca.textContent = '⚠';
      window.toast?.('No se pudo cargar: ' + SISTEMAS[sis].nombre);
      return false;
    } finally { if (mostrarCaja) cargaBox.hidden = true; }
  }
  async function iniciarCarga() {
    try {
      manifiesto = await (await fetch(`${BASE}manifiesto.json?v=${VERSION}`)).json();
    } catch { cargaS.textContent = 'No se pudo descargar el modelo. Revisa tu conexión.'; return; }
    const orden = Object.keys(SISTEMAS).filter(k => SISTEMAS[k].defecto);
    const pesoT = orden.reduce((s, k) => s + (manifiesto.sistemas[k]?.gz || 0), 0);
    let hecho = 0;
    for (const sis of orden) {
      const peso = manifiesto.sistemas[sis]?.gz || 0;
      cargaS.textContent = `${SISTEMAS[sis].nombre} · ${((hecho + peso) / 1e6).toFixed(1)} de ${(pesoT / 1e6).toFixed(1)} MB`;
      const marca = $q(`[data-load="${sis}"]`);
      estado[sis] = 'cargando';
      try {
        const buf = await leerPaquete(sis, f => { barra.style.width = ((hecho + f * peso) / pesoT * 100) + '%'; marca.textContent = Math.round(f * 100) + '%'; });
        construir(sis, buf); estado[sis] = 'listo'; marca.textContent = '';
      } catch { estado[sis] = 'error'; marca.textContent = '⚠'; }
      hecho += peso;
      aplicarAspecto(); pedirRender();
      if (sis === 'oseo') cargaBox.classList.add('ana-loading-min'); // ya se ve el esqueleto: la caja se hace pequeña
    }
    cargaBox.hidden = true;
    if (pendiente) { const p = pendiente; pendiente = null; seleccionar(p.k, p); }
  }

  // ---------- estado e interacción ----------
  let selPieza = null, selFicha = null, rayosX = false, aislar = false, tourI = -1, pendiente = null;
  const fichaDe = k => INFO[k];
  const familia = k => { const out = new Set([k]); for (const [id, inf] of Object.entries(INFO)) if (inf.p === k) out.add(id); return out; };
  function aplicarVisibilidad() {
    for (const [k, gr] of Object.entries(grupos)) gr.visible = visibles.has(k);
    pedirRender();
  }
  function aplicarAspecto() {
    const fam = selFicha ? familia(selFicha) : null;
    const sisSel = selFicha ? (fichaDe(selFicha)?.s || porFicha[selFicha]?.[0]?.userData.s) : null;
    const interno = sisSel && INTERNOS.has(sisSel);
    for (const m of mallas) {
      const u = m.userData, mt = m.material;
      const enFam = fam && fam.has(u.k), esPieza = m === selPieza;
      let op = enFam && !rayosX ? Math.max(0.96, mt.userData.op) : opSis[u.s] * mt.userData.op;
      if (rayosX && u.s !== 'piel') op = Math.min(op, 0.32);
      // Al seleccionar un órgano interno, lo que lo rodea se vuelve translúcido para que se vea entero.
      if (interno && !enFam) {
        if (u.s === 'oseo' || u.s === 'muscular' || u.s === 'piel') op = Math.min(op, u.s === 'piel' ? 0.04 : 0.1);
        else op = Math.min(op, u.s === sisSel ? 0.45 : 0.22);
      }
      m.visible = !ocultas.has(m) && !(aislar && fam && !enFam) && op > 0.02;
      const tr = op < 0.99;
      if (mt.transparent !== tr) { mt.transparent = tr; mt.needsUpdate = true; }
      mt.opacity = op; mt.depthWrite = !tr || u.s !== 'piel' && op > 0.6;
      mt.emissive.set(esPieza ? 0x8a6cff : enFam ? 0x4a36b8 : 0x000000);
      mt.emissiveIntensity = esPieza ? 0.55 : enFam && selPieza ? 0.18 : 0;
    }
    $q('#ana-ocultas').hidden = !ocultas.size;
    $q('#ana-ocultas').textContent = `👁 Mostrar ocultas (${ocultas.size})`;
    pedirRender();
  }
  let anim = null;
  function animarA(target, pos, d = 700) { anim = { t0: performance.now(), d, fromT: controls.target.clone(), fromP: camera.position.clone(), target, pos }; controls.autoRotate = false; $q('#ana-rot').classList.remove('on'); pedirRender(); }
  function enfocar(lista, factor = 1) {
    lista = lista.filter(Boolean); if (!lista.length) return;
    const box = new THREE.Box3(); lista.forEach(m => box.expandByObject(m));
    const esf = box.getBoundingSphere(new THREE.Sphere());
    const r = Math.max(0.012, esf.radius);
    const dist = Math.min(4.5, r / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2)) * 1.25 * factor);
    const dir = camera.position.clone().sub(controls.target).normalize();
    animarA(esf.center.clone(), esf.center.clone().add(dir.multiplyScalar(dist)));
  }
  function irVista(nombre) {
    const v = VISTAS[nombre]; const d = controls.target.distanceTo(camera.position);
    animarA(controls.target.clone(), controls.target.clone().add(v.d.clone().normalize().multiplyScalar(d)));
  }
  function irRegion(k) {
    const r = REGIONES[k]; const dir = camera.position.clone().sub(controls.target).normalize();
    if (Math.abs(dir.y) > 0.9) dir.set(0, 0.1, 1).normalize();
    const c = r.c.clone(); if (k === 'brazo' || k === 'pierna') c.x = Math.sign(dir.x || -1) * Math.abs(c.x) * -1;
    animarA(c, c.clone().add(dir.multiplyScalar(r.r / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2)) * 0.55)));
  }

  async function seleccionar(k, { pieza = null, enfoque = true } = {}) {
    const inf = fichaDe(k);
    const sis = inf?.s || pieza?.userData.s;
    if (!manifiesto) { pendiente = { k, pieza, enfoque }; return; }
    if (sis && SISTEMAS[sis] && !visibles.has(sis)) { visibles.add(sis); $q(`[data-sys="${sis}"]`).checked = true; aplicarVisibilidad(); }
    if (sis && estado[sis] !== 'listo' && SISTEMAS[sis]) {
      if (estado[sis] === 'cargando' && !cargaBox.hidden) { pendiente = { k, pieza, enfoque }; return; }
      await cargarSistema(sis, { mostrarCaja: true });
    }
    selFicha = k; selPieza = pieza;
    aplicarAspecto();
    const lista = pieza ? [pieza] : [...familia(k)].flatMap(x => porFicha[x] || []);
    if (enfoque) enfocar(lista);
    pintarInfo();
  }
  function soltar() { selFicha = null; selPieza = null; aislar = false; aplicarAspecto(); pintarInfo(); }

  // ---------- panel de información ----------
  const lista = (arr) => arr?.length ? `<ul class="ana-ul">${arr.map(x => `<li>${x}</li>`).join('')}</ul>` : '';
  const enlazar = (txt) => escH(txt).replace(/\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g, (_, id, t) => INFO[id] ? `<button class="ana-link" data-ir="${id}">${escH(t || INFO[id].n)}</button>` : escH(t || id));
  function pintarInfo() {
    if (!selFicha) {
      info.innerHTML = `<div class="ana-bienv">${LOGO}<div><h3 class="ana-title" style="margin:0">CORPUS · Atlas 3D del cuerpo humano</h3>
        <p class="muted" style="margin:4px 0 0">Modelo anatómico real con ${manifiesto ? manifiesto.partes.length.toLocaleString('es') : 'más de 2.000'} piezas: huesos, músculos, órganos, vasos y nervios. Toca cualquier estructura para ver su ficha completa.</p></div></div>
        <div class="ana-sec-t" style="margin-top:12px">Empieza por aquí</div>
        <div class="ana-quick">${['cerebro', 'corazon', 'pulmon-derecho', 'higado', 'estomago', 'rinon', 'intestino-grueso', 'columna', 'femur', 'craneo', 'ojo', 'tiroides'].filter(id => INFO[id]).map(id => `<button class="chip chip-btn" data-ir="${id}">${escH(INFO[id].n)}</button>`).join('')}</div>
        <div class="ana-teclas small muted"><b>Atajos:</b> 1–5 vistas · + / − zoom · G girar · R rayos X · H ocultar pieza · F enfocar · Esc soltar</div>`;
      return;
    }
    const i = fichaDe(selFicha) || { n: selPieza?.userData.es || selFicha, s: selPieza?.userData.s };
    const S = SISTEMAS[i.s] || { nombre: '', color: '#999' };
    const hijos = Object.entries(INFO).filter(([, x]) => x.p === selFicha);
    const piezasN = [...familia(selFicha)].reduce((s, x) => s + (porFicha[x]?.length || 0), 0);
    const partes = (i.partes || []).map(([n, d]) => `<li><b>${enlazar(n)}</b>${d ? ` — ${enlazar(d)}` : ''}</li>`).join('');
    info.innerHTML = `
      <div class="ana-crumbs"><span class="ana-sys-chip" style="--c:${S.color}">${escH(S.nombre)}</span>${i.p && INFO[i.p] ? ` › <button class="ana-link" data-ir="${i.p}">${escH(INFO[i.p].n)}</button>` : ''}</div>
      <h3 class="ana-title">${escH(i.n)}</h3>
      ${selPieza ? `<div class="ana-pieza">📍 Pieza seleccionada: <b>${escH(selPieza.userData.es)}</b> <span class="muted">(${escH(selPieza.userData.en)})</span></div>` : ''}
      ${!porFicha[selFicha] && !hijos.length ? `<div class="callout">Esta estructura no tiene modelo 3D en este atlas (el modelo es masculino). Lee su ficha completa abajo.</div>` : ''}
      <div class="ana-acc">
        <button class="btn btn-sm" data-acc="enfocar">🎯 Enfocar</button>
        <button class="btn btn-sm ${aislar ? 'btn-dark' : ''}" data-acc="aislar">🔍 ${aislar ? 'Ver todo' : 'Aislar'}</button>
        ${selPieza ? '<button class="btn btn-sm" data-acc="ocultar">🙈 Ocultar pieza</button>' : ''}
        ${TEMA_DE[i.s] ? `<a class="btn btn-sm" href="#/estudio/t/${TEMA_DE[i.s]}?n=3">📖 Tema</a>` : ''}
        <button class="btn btn-sm" data-acc="soltar">✕</button>
      </div>
      ${i.resumen ? `<p class="ana-lead">${enlazar(i.resumen)}</p>` : ''}
      ${i.ubic ? `<h4>📌 Ubicación</h4><p>${enlazar(i.ubic)}</p>` : ''}
      ${i.funciones ? `<h4>⚙️ Funciones</h4>${lista(i.funciones.map(enlazar))}` : ''}
      ${partes ? `<h4>🧩 Partes y estructura</h4><ul class="ana-ul">${partes}</ul>` : ''}
      ${hijos.length ? `<h4>🔎 Explora sus partes en 3D</h4><div class="ana-quick">${hijos.map(([id, x]) => `<button class="chip chip-btn" data-ir="${id}">${escH(x.n)}</button>`).join('')}</div>` : ''}
      ${i.micro ? `<h4>🔬 Microscópicamente</h4><p>${enlazar(i.micro)}</p>` : ''}
      ${i.irrigacion ? `<h4>🩸 Irrigación e inervación</h4><p>${enlazar(i.irrigacion)}</p>` : ''}
      ${i.fisio ? `<h4>🧠 Cómo funciona</h4><p>${enlazar(i.fisio)}</p>` : ''}
      ${i.clinica ? `<h4>🏥 Relación clínica</h4><p>${enlazar(i.clinica)}</p>` : ''}
      ${i.examen ? `<div class="callout key"><b>🎯 Para el examen</b>${lista(i.examen.map(enlazar))}</div>` : ''}
      ${piezasN ? `<p class="small muted" style="margin-top:10px">${piezasN} pieza${piezasN === 1 ? '' : 's'} 3D en esta estructura.</p>` : ''}`;
    info.scrollTop = 0;
  }
  info.addEventListener('click', e => {
    const b = e.target.closest('[data-ir],[data-acc]'); if (!b) return;
    if (b.dataset.ir) return seleccionar(b.dataset.ir);
    const a = b.dataset.acc;
    if (a === 'soltar') soltar();
    else if (a === 'enfocar') enfocar(selPieza ? [selPieza] : [...familia(selFicha)].flatMap(x => porFicha[x] || []));
    else if (a === 'aislar') { aislar = !aislar; aplicarAspecto(); pintarInfo(); if (aislar) enfocar([...familia(selFicha)].flatMap(x => porFicha[x] || [])); }
    else if (a === 'ocultar' && selPieza) { ocultas.add(selPieza); selPieza = null; aplicarAspecto(); pintarInfo(); }
  });

  // ---------- puntero: seleccionar, enfocar, información al pasar ----------
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  const candidatos = () => mallas.filter(m => m.visible && grupos[m.userData.s].visible && m.material.opacity > 0.15 && (m.userData.s !== 'piel' || m.material.opacity > 0.6));
  function pick(e) {
    const r = renderer.domElement.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    return ray.intersectObjects(candidatos(), false)[0] || null;
  }
  let abajo = null, ultimoToque = 0;
  renderer.domElement.addEventListener('pointerdown', e => { abajo = { x: e.clientX, y: e.clientY, t: performance.now() }; stage.focus({ preventScroll: true }); controls.autoRotate = false; $q('#ana-rot').classList.remove('on'); });
  renderer.domElement.addEventListener('pointerup', e => {
    if (!abajo || Math.hypot(e.clientX - abajo.x, e.clientY - abajo.y) > 6 || e.button === 2) return;
    const hit = pick(e);
    const ahora = performance.now(), doble = ahora - ultimoToque < 320; ultimoToque = ahora;
    if (hit) {
      const m = hit.object;
      if (doble) { enfocar([m], 1.6); return; }
      seleccionar(m.userData.k, { pieza: m, enfoque: false });
    } else if (!doble) soltar();
  });
  let ultimoHover = 0;
  renderer.domElement.addEventListener('pointermove', e => {
    if (e.buttons || e.pointerType === 'touch' || performance.now() - ultimoHover < 50) return;
    ultimoHover = performance.now();
    const hit = pick(e), r = stage.getBoundingClientRect();
    if (hit) {
      const u = hit.object.userData;
      tip.hidden = false; tip.innerHTML = `${escH(u.es)}${INFO[u.k] && INFO[u.k].n !== u.es ? `<span>${escH(INFO[u.k].n)}</span>` : ''}`;
      const x = e.clientX - r.left, y = e.clientY - r.top;
      tip.style.left = Math.min(x + 14, r.width - tip.offsetWidth - 8) + 'px'; tip.style.top = (y + 12) + 'px';
      renderer.domElement.style.cursor = 'pointer';
    } else { tip.hidden = true; renderer.domElement.style.cursor = 'grab'; }
  });
  renderer.domElement.addEventListener('pointerleave', () => { tip.hidden = true; });
  renderer.domElement.addEventListener('contextmenu', e => e.preventDefault());

  // ---------- teclado ----------
  stage.addEventListener('keydown', e => {
    if (e.target.closest('input')) return;
    const k = e.key.toLowerCase();
    const mapa = { 1: 'frente', 2: 'espalda', 3: 'izq', 4: 'der', 5: 'arriba' };
    if (mapa[k]) irVista(mapa[k]);
    else if (k === '+' || k === '=') zoom(1);
    else if (k === '-') zoom(-1);
    else if (k === 'g') $q('#ana-rot').click();
    else if (k === 'r') $q('#ana-xray').click();
    else if (k === 'f' && selFicha) info.querySelector('[data-acc="enfocar"]')?.click();
    else if (k === 'h' && selPieza) info.querySelector('[data-acc="ocultar"]')?.click();
    else if (k === '0') $q('#ana-reset').click();
    else if (k === 'escape') soltar();
    else if (k.startsWith('arrow')) {
      const ang = 0.12, off = camera.position.clone().sub(controls.target);
      const sph = new THREE.Spherical().setFromVector3(off);
      if (k === 'arrowleft') sph.theta -= ang; if (k === 'arrowright') sph.theta += ang;
      if (k === 'arrowup') sph.phi = Math.max(0.1, sph.phi - ang); if (k === 'arrowdown') sph.phi = Math.min(Math.PI - 0.1, sph.phi + ang);
      camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(sph)); pedirRender();
    } else return;
    e.preventDefault();
  });
  function zoom(dir) {
    const off = camera.position.clone().sub(controls.target);
    const d = THREE.MathUtils.clamp(off.length() * (dir > 0 ? 0.72 : 1.38), controls.minDistance, controls.maxDistance);
    animarA(controls.target.clone(), controls.target.clone().add(off.setLength(d)), 320);
  }

  // ---------- barra de herramientas y panel ----------
  root.querySelectorAll('[data-vista]').forEach(b => b.onclick = () => irVista(b.dataset.vista));
  root.querySelectorAll('[data-z]').forEach(b => b.onclick = () => zoom(Number(b.dataset.z)));
  root.querySelectorAll('[data-reg]').forEach(b => b.onclick = () => irRegion(b.dataset.reg));
  $q('#ana-rot').onclick = e => { controls.autoRotate = !controls.autoRotate; e.currentTarget.classList.toggle('on', controls.autoRotate); };
  $q('#ana-reset').onclick = () => { soltar(); animarA(INICIO.target.clone(), INICIO.pos.clone()); };
  $q('#ana-full').onclick = () => { const el = root.querySelector('.ana'); document.fullscreenElement ? document.exitFullscreen() : (el.requestFullscreen?.() || el.webkitRequestFullscreen?.()); };
  root.querySelectorAll('[data-sys]').forEach(cb => cb.onchange = async () => {
    const s = cb.dataset.sys;
    if (cb.checked) { visibles.add(s); aplicarVisibilidad(); if (estado[s] !== 'listo') await cargarSistema(s); }
    else { visibles.delete(s); aplicarVisibilidad(); }
  });
  root.querySelectorAll('[data-op]').forEach(r => r.oninput = () => { opSis[r.dataset.op] = Number(r.value); aplicarAspecto(); });
  const bX = $q('#ana-xray');
  bX.onclick = () => { rayosX = !rayosX; bX.classList.toggle('btn-dark', rayosX); aplicarAspecto(); };
  $q('#ana-ocultas').onclick = () => { ocultas.clear(); aplicarAspecto(); };

  // ---------- buscador (fichas + todas las piezas) ----------
  const qIn = $q('#ana-q'), res = $q('#ana-res');
  let resultados = [], activo = 0;
  function buscar() {
    const q = norm(qIn.value.trim());
    if (q.length < 2) { res.hidden = true; return; }
    const fichas = Object.entries(INFO).filter(([id, x]) => norm(x.n).includes(q) || (x.alias || []).some(a => norm(a).includes(q))).slice(0, 8).map(([id, x]) => ({ t: 'f', id, n: x.n, s: x.s }));
    const piezas = [];
    if (manifiesto) for (let i = 0; i < manifiesto.partes.length && piezas.length < 10; i++) {
      const p = manifiesto.partes[i];
      if (norm(p[2]).includes(q) || norm(p[3]).includes(q)) piezas.push({ t: 'p', i, n: p[2], s: p[0], k: p[1] });
    }
    resultados = [...fichas, ...piezas]; activo = 0;
    res.hidden = false;
    res.innerHTML = resultados.length ? resultados.map((r, j) => `<button class="ana-r ${j === 0 ? 'on' : ''}" data-j="${j}"><span class="ana-dot" style="background:${SISTEMAS[r.s]?.color || '#999'}"></span><span>${escH(r.n)}</span><em>${r.t === 'f' ? 'ficha' : 'pieza'}</em></button>`).join('') : '<div class="ana-r muted">Sin resultados</div>';
  }
  async function elegir(j) {
    const r = resultados[j]; if (!r) return;
    res.hidden = true; qIn.value = ''; qIn.blur();
    if (r.t === 'f') return seleccionar(r.id);
    if (estado[r.s] !== 'listo') { visibles.add(r.s); $q(`[data-sys="${r.s}"]`).checked = true; aplicarVisibilidad(); await cargarSistema(r.s, { mostrarCaja: true }); }
    const m = mallas.find(x => x.userData.i === r.i);
    if (m) { ocultas.delete(m); seleccionar(m.userData.k, { pieza: m }); }
  }
  qIn.addEventListener('input', buscar);
  qIn.addEventListener('keydown', e => {
    if (res.hidden) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { activo = (activo + (e.key === 'ArrowDown' ? 1 : -1) + resultados.length) % resultados.length; res.querySelectorAll('.ana-r').forEach((b, j) => b.classList.toggle('on', j === activo)); e.preventDefault(); }
    else if (e.key === 'Enter') { elegir(activo); e.preventDefault(); }
    else if (e.key === 'Escape') res.hidden = true;
  });
  res.addEventListener('pointerdown', e => { const b = e.target.closest('[data-j]'); if (b) { e.preventDefault(); elegir(Number(b.dataset.j)); } });
  qIn.addEventListener('blur', () => setTimeout(() => { res.hidden = true; }, 150));

  // ---------- recorrido guiado ----------
  const tourBox = $q('#ana-tourbox');
  const pasoTour = () => {
    if (tourI < 0 || tourI >= TOUR.length) { tourBox.hidden = true; tourI = -1; return; }
    const p = TOUR[tourI]; seleccionar(p.id);
    tourBox.hidden = false;
    tourBox.innerHTML = `<div class="small muted">Recorrido guiado · ${tourI + 1}/${TOUR.length}</div><div style="margin:6px 0 10px">${escH(p.t)}</div>
      <div class="row"><button class="btn btn-sm" data-t="salir">Salir</button><span class="spacer"></span>${tourI > 0 ? '<button class="btn btn-sm" data-t="ant">← Anterior</button>' : ''}<button class="btn btn-primary btn-sm" data-t="sig">${tourI < TOUR.length - 1 ? 'Siguiente →' : 'Terminar'}</button></div>`;
  };
  tourBox.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; tourI = b.dataset.t === 'salir' ? -1 : tourI + (b.dataset.t === 'sig' ? 1 : -1); pasoTour(); });
  $q('#ana-tour').onclick = () => { tourI = 0; pasoTour(); };

  // ---------- tamaño, etiqueta y bucle de dibujo (solo dibuja cuando algo cambia) ----------
  const ajustar = () => { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); pedirRender(); };
  const ro = new ResizeObserver(ajustar); ro.observe(stage); ajustar();
  controls.addEventListener('change', pedirRender);
  const centro = new THREE.Vector3(), cajaTmp = new THREE.Box3();
  function moverEtiqueta() {
    const m = selPieza || (selFicha && porFicha[selFicha]?.[0]);
    if (!m || !m.visible || !grupos[m.userData.s].visible) { label.hidden = true; return; }
    const objs = selPieza ? [selPieza] : [...familia(selFicha)].flatMap(x => porFicha[x] || []);
    cajaTmp.makeEmpty(); objs.forEach(o => cajaTmp.expandByObject(o)); cajaTmp.getCenter(centro);
    centro.y = cajaTmp.max.y; centro.project(camera);
    if (centro.z > 1) { label.hidden = true; return; }
    label.hidden = false;
    label.textContent = selPieza ? selPieza.userData.es : (INFO[selFicha]?.n || selFicha);
    label.style.left = ((centro.x + 1) / 2 * stage.clientWidth) + 'px';
    label.style.top = ((1 - centro.y) / 2 * stage.clientHeight) + 'px';
  }
  let vivo = true;
  const bucle = now => {
    if (!vivo) return;
    if (!root.isConnected) {
      vivo = false; ro.disconnect(); controls.dispose();
      mallas.forEach(m => { m.geometry.dispose(); m.material.dispose(); }); scene.environment?.dispose(); pmrem.dispose(); renderer.dispose();
      return;
    }
    if (anim) {
      const k = Math.min(1, (now - anim.t0) / anim.d), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      controls.target.lerpVectors(anim.fromT, anim.target, e); camera.position.lerpVectors(anim.fromP, anim.pos, e);
      if (k >= 1) anim = null;
      necesitaRender = true;
    }
    const cambio = controls.update();
    if (cambio || necesitaRender || controls.autoRotate) {
      renderer.render(scene, camera); necesitaRender = false;
      if (selFicha) moverEtiqueta(); else label.hidden = true;
    }
    requestAnimationFrame(bucle);
  };
  pintarInfo(); requestAnimationFrame(bucle);
  iniciarCarga();
  return { seleccionar, mallas: () => mallas.length, estructuras: () => Object.keys(porFicha).length, estado: () => ({ ...estado }), _debug: { scene, camera, controls, porFicha, mallas } };
}
