/* Atlas 3D de anatomía de Ondas — modelo esquemático construido con Three.js.
   Cada órgano y cada parte es una malla independiente que se puede seleccionar. */
import * as THREE from '../vendor/three/three.module.min.js';
import { OrbitControls } from '../vendor/three/OrbitControls.js';
import { SISTEMAS, INFO, TOUR } from './datos.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const LADOS = [-1, 1]; // -1 = derecha del paciente (izquierda en pantalla), +1 = izquierda del paciente
const TEMA_DE = { nervioso: 'bio-09', endocrino: 'bio-09', linfatico: 'bio-09', circulatorio: 'bio-08', respiratorio: 'bio-08', oseo: 'bio-08', muscular: 'bio-07', digestivo: 'bio-04', urinario: 'bio-04', reproductor: 'bio-10' };
const escH = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function montar(root) {
  root.innerHTML = `
    <div class="ana">
      <aside class="ana-side card">
        <div class="ana-search"><input class="input" id="ana-q" list="ana-lista" placeholder="Buscar órgano o hueso…" autocomplete="off"><datalist id="ana-lista">${Object.values(INFO).map(i => `<option value="${escH(i.n)}">`).join('')}</datalist></div>
        <div class="ana-sys">${Object.entries(SISTEMAS).map(([k, s]) => `<label class="ana-sys-row"><input type="checkbox" data-sys="${k}" ${k === 'muscular' || k === 'reproductor' ? '' : 'checked'}><span class="ana-dot" style="background:${s.color}"></span>${escH(s.nombre)}</label>`).join('')}</div>
        <label class="ana-slider"><span>Transparencia de la piel</span><input type="range" id="ana-piel" min="0" max="0.9" step="0.05" value="0.15"></label>
        <div class="ana-sexo"><span class="small muted">Sistema reproductor:</span><label><input type="radio" name="ana-sexo" value="f" checked> Femenino</label><label><input type="radio" name="ana-sexo" value="m"> Masculino</label></div>
        <div class="ana-btns">
          <button class="btn btn-sm" id="ana-xray">🩻 Rayos X</button>
          <button class="btn btn-sm" id="ana-aislar">🔍 Aislar selección</button>
          <button class="btn btn-sm" id="ana-reset">↺ Vista inicial</button>
          <button class="btn btn-primary btn-sm" id="ana-tour">▶ Recorrido guiado</button>
        </div>
      </aside>
      <div class="ana-stage" id="ana-stage">
        <div class="ana-tip" id="ana-tip" hidden></div>
        <div class="ana-hint">Arrastra para girar · rueda o pellizco para acercar · clic derecho para desplazar · toca una estructura</div>
        <div class="ana-tourbox" id="ana-tourbox" hidden></div>
      </div>
      <section class="ana-info card" id="ana-info"></section>
    </div>`;
  const stage = root.querySelector('#ana-stage'), info = root.querySelector('#ana-info'), tip = root.querySelector('#ana-tip');

  // ---------- escena ----------
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  stage.prepend(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 50);
  const INICIO = { pos: V(0.9, 1.25, 2.6), target: V(0, 1.0, 0) };
  camera.position.copy(INICIO.pos);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(INICIO.target); controls.enableDamping = true; controls.minDistance = 0.12; controls.maxDistance = 5;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x3a3550, 1.1));
  const luz = new THREE.DirectionalLight(0xffffff, 1.4); luz.position.set(1.5, 3, 2.5); scene.add(luz);
  const luz2 = new THREE.DirectionalLight(0xb8c4ff, 0.6); luz2.position.set(-2, 1, -2); scene.add(luz2);
  const suelo = new THREE.Mesh(new THREE.CircleGeometry(0.7, 48), new THREE.MeshBasicMaterial({ color: 0x6d4aff, transparent: true, opacity: 0.12 }));
  suelo.rotation.x = -Math.PI / 2; scene.add(suelo);

  const grupos = {}, mallas = [];
  for (const k of Object.keys(SISTEMAS)) { grupos[k] = new THREE.Group(); scene.add(grupos[k]); }

  // ---------- utilidades de construcción ----------
  function mat(color, op = 1, extra = {}) {
    return new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.02, transparent: op < 1, opacity: op, depthWrite: op >= 0.95, side: extra.side || THREE.FrontSide });
  }
  function reg(m, id, sys, extra = {}) {
    m.userData = { id, sys, op: m.material.opacity, ...extra };
    grupos[sys].add(m); mallas.push(m); return m;
  }
  function elip(id, sys, color, pos, r, rot, op = 1, extra) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 26), mat(color, op));
    m.position.copy(pos); m.scale.set(r[0], r[1], r[2]); if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
    return reg(m, id, sys, extra);
  }
  function tubo(id, sys, color, pts, r, op = 1, extra) {
    const curva = new THREE.CatmullRomCurve3(pts);
    const m = new THREE.Mesh(new THREE.TubeGeometry(curva, Math.max(24, pts.length * 14), r, 12, false), mat(color, op));
    reg(m, id, sys, extra);
    for (const p of [pts[0], pts[pts.length - 1]]) { const c = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), m.material); c.position.copy(p); reg(c, id, sys, extra); }
    return m;
  }
  function cil(id, sys, color, a, b, r1, r2 = r1, op = 1, extra) {
    const dir = V(0, 0, 0).subVectors(b, a), len = dir.length();
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, len, 18), mat(color, op));
    m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize());
    return reg(m, id, sys, extra);
  }
  const lado = (s, v) => V(s * v.x, v.y, v.z);

  // ---------- PIEL (silueta translúcida) ----------
  const PIEL = '#f1c7a8';
  const pielMat = () => { const m = mat(PIEL, 0.15, { side: THREE.DoubleSide }); m.depthWrite = false; return m; };
  const pieles = [];
  const piel = (geo, pos, scale, quat) => { const m = new THREE.Mesh(geo, pielMat()); m.position.copy(pos); if (scale) m.scale.copy(scale); if (quat) m.quaternion.copy(quat); m.renderOrder = 10; reg(m, 'piel', 'piel'); pieles.push(m); return m; };
  piel(new THREE.SphereGeometry(1, 40, 30), V(0, 1.625, 0.005), V(0.097, 0.118, 0.112));
  piel(new THREE.CylinderGeometry(0.052, 0.058, 0.12, 24), V(0, 1.5, 0));
  const torso = new THREE.LatheGeometry([[0.0, 0.84], [0.13, 0.85], [0.17, 0.91], [0.165, 1.0], [0.148, 1.08], [0.162, 1.2], [0.19, 1.32], [0.205, 1.4], [0.17, 1.455], [0.07, 1.49], [0.0, 1.5]].map(([r, y]) => new THREE.Vector2(r, y)), 48);
  piel(torso, V(0, 0, 0), V(1, 1, 0.62));
  const extremidad = (a, b, r1, r2) => { const d = V(0, 0, 0).subVectors(b, a); const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); piel(new THREE.CylinderGeometry(r2, r1, d.length(), 20), a.clone().add(b).multiplyScalar(0.5), null, q); piel(new THREE.SphereGeometry(Math.max(r1, r2), 18, 14), b); };
  const BR = s => ({ S: V(s * 0.2, 1.41, 0), E: V(s * 0.25, 1.12, -0.01), W: V(s * 0.275, 0.86, 0.03), H: V(s * 0.285, 0.79, 0.04) });
  const PI = s => ({ P: V(s * 0.09, 0.89, 0), K: V(s * 0.1, 0.49, 0.005), A: V(s * 0.1, 0.08, -0.005), F: V(s * 0.1, 0.03, 0.05) });
  for (const s of LADOS) {
    const b = BR(s), p = PI(s);
    extremidad(b.S, b.E, 0.048, 0.04); extremidad(b.E, b.W, 0.04, 0.03);
    piel(new THREE.SphereGeometry(1, 18, 14), b.H, V(0.032, 0.065, 0.016));
    extremidad(p.P, p.K, 0.08, 0.055); extremidad(p.K, p.A, 0.052, 0.035);
    piel(new THREE.SphereGeometry(1, 18, 14), p.F, V(0.042, 0.03, 0.11));
  }

  // ---------- SISTEMA ÓSEO ----------
  const HUESO = '#ece3cf';
  elip('craneo', 'oseo', HUESO, V(0, 1.645, 0), [0.088, 0.1, 0.106], null, 0.32);
  { const m = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.011, 10, 28, Math.PI), mat(HUESO)); m.position.set(0, 1.575, 0.02); m.rotation.set(Math.PI / 2 + 0.25, 0, Math.PI); reg(m, 'mandibula', 'oseo'); }
  const vert = (id, y0, y1, n, r) => { for (let i = 0; i < n; i++) { const y = y0 + (y1 - y0) * (i / (n - 1)); const m = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.45, 8, 18), mat(HUESO)); m.position.set(0, y, -0.075 - (id === 'toracicas' ? 0.008 * Math.sin((i / (n - 1)) * Math.PI) : 0)); m.rotation.x = Math.PI / 2; reg(m, id, 'oseo'); } };
  vert('cervicales', 1.47, 1.555, 7, 0.012); vert('toracicas', 1.13, 1.455, 12, 0.014); vert('lumbares', 0.95, 1.11, 5, 0.017);
  { const m = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.09, 16), mat(HUESO)); m.position.set(0, 0.875, -0.07); m.rotation.x = Math.PI + 0.3; reg(m, 'sacro', 'oseo'); }
  for (let i = 0; i < 12; i++) {
    const y = 1.425 - i * 0.022, a = 0.1 + 0.05 * Math.sin(Math.min(1, (i + 1) / 7) * Math.PI / 2), b = 0.085 + 0.01 * Math.sin(i / 11 * Math.PI);
    const fin = i < 7 ? Math.PI / 2 * 0.86 : i < 10 ? Math.PI / 2 * 0.6 : 0.1;
    for (const s of LADOS) {
      const pts = []; for (let k = 0; k <= 16; k++) { const f = -Math.PI / 2 + (fin + Math.PI / 2) * (k / 16); pts.push(V(s * a * Math.cos(f), y - 0.035 * (k / 16), 0.005 + b * Math.sin(f))); }
      tubo('costillas', 'oseo', HUESO, pts, 0.0045);
    }
  }
  { const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.16, 0.012), mat(HUESO)); m.position.set(0, 1.3, 0.093); m.rotation.x = -0.12; reg(m, 'esternon', 'oseo'); }
  const PELVIS_Y = 0.93;
  { const m = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.024, 12, 36), mat(HUESO)); m.position.set(0, PELVIS_Y, 0); m.rotation.x = Math.PI / 2 - 0.35; m.scale.set(1.25, 0.8, 1); reg(m, 'pelvis', 'oseo'); }
  for (const s of LADOS) {
    const b = BR(s), p = PI(s);
    tubo('clavicula', 'oseo', HUESO, [V(s * 0.02, 1.445, 0.07), V(s * 0.09, 1.455, 0.06), V(s * 0.175, 1.445, 0.0)], 0.006);
    { const m = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.12, 3), mat(HUESO)); m.position.set(s * 0.115, 1.34, -0.09); m.rotation.set(0.15, 0, Math.PI); m.scale.set(1, 1, 0.15); reg(m, 'escapula', 'oseo'); }
    cil('humero', 'oseo', HUESO, b.S, b.E, 0.013, 0.012); elip('humero', 'oseo', HUESO, b.S, [0.022, 0.022, 0.022]);
    cil('radio-cubito', 'oseo', HUESO, b.E.clone().add(V(s * 0.006, 0, 0.008)), b.W.clone().add(V(s * 0.004, 0, 0.012)), 0.007);
    cil('radio-cubito', 'oseo', HUESO, b.E.clone().add(V(-s * 0.004, 0, -0.008)), b.W.clone().add(V(-s * 0.006, 0, -0.004)), 0.006);
    elip('mano', 'oseo', HUESO, b.H, [0.024, 0.05, 0.009]);
    cil('femur', 'oseo', HUESO, p.P.clone().add(V(s * 0.03, -0.02, 0)), p.K, 0.016, 0.015); elip('femur', 'oseo', HUESO, V(s * 0.085, 0.885, 0), [0.024, 0.024, 0.024]);
    elip('rotula', 'oseo', HUESO, p.K.clone().add(V(0, 0, 0.045)), [0.018, 0.022, 0.009]);
    cil('tibia-perone', 'oseo', HUESO, p.K.clone().add(V(-s * 0.005, -0.02, 0.01)), p.A.clone().add(V(-s * 0.005, 0.02, 0.008)), 0.014, 0.011);
    cil('tibia-perone', 'oseo', HUESO, p.K.clone().add(V(s * 0.025, -0.03, -0.01)), p.A.clone().add(V(s * 0.022, 0.02, -0.005)), 0.006);
    elip('pie', 'oseo', HUESO, p.F, [0.03, 0.018, 0.095]);
  }

  // ---------- SISTEMA MUSCULAR ----------
  const MUS = '#c8504f';
  for (const s of LADOS) {
    const b = BR(s), p = PI(s);
    elip('pectoral', 'muscular', MUS, V(s * 0.085, 1.34, 0.085), [0.078, 0.058, 0.02], [0, 0, s * -0.25], 0.85);
    elip('deltoides', 'muscular', MUS, V(s * 0.205, 1.385, 0.0), [0.042, 0.06, 0.05], null, 0.85);
    elip('biceps', 'muscular', MUS, b.S.clone().lerp(b.E, 0.5).add(V(0, 0, 0.028)), [0.022, 0.085, 0.022], [0, 0, s * 0.17], 0.85);
    elip('cuadriceps', 'muscular', MUS, p.P.clone().lerp(p.K, 0.5).add(V(0, 0.02, 0.04)), [0.05, 0.16, 0.04], null, 0.85);
    elip('gemelos', 'muscular', MUS, p.K.clone().lerp(p.A, 0.28).add(V(0, 0, -0.035)), [0.035, 0.1, 0.032], null, 0.85);
    tubo('esternocleido', 'muscular', MUS, [V(s * 0.035, 1.585, -0.02), V(s * 0.03, 1.52, 0.02), V(s * 0.015, 1.455, 0.06)], 0.009, 0.85);
  }
  elip('abdominales', 'muscular', MUS, V(0, 1.03, 0.098), [0.058, 0.16, 0.014], null, 0.85);

  // ---------- SISTEMA NERVIOSO ----------
  const g = 0.028, H = Math.PI / 2;
  const lobo = (id, color, phiS, phiL, thS, thL) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 36, phiS, phiL, thS, thL), mat(color, 1, { side: THREE.DoubleSide }));
    m.position.set(0, 1.657, 0.006); m.scale.set(0.069, 0.064, 0.083); return reg(m, id, 'nervioso');
  };
  lobo('lobulo-frontal', '#f4a7b9', H - 1.25 + g, 2.5 - 2 * g, 0, 1.95);
  lobo('lobulo-parietal', '#f7c59f', H + 1.25 + g, 2 * Math.PI - 2.5 - 2 * g, 0, 1.15 - g);
  lobo('lobulo-occipital', '#a9c5f2', 3 * H - 1.0 + g, 2.0 - 2 * g, 1.15 + g, 0.8);
  lobo('lobulo-temporal', '#a8d8b9', H + 1.25 + g, Math.PI - 2.25 - 2 * g, 1.15 + g, 0.8);
  lobo('lobulo-temporal', '#a8d8b9', 3 * H + 1.0 + g, Math.PI - 2.25 - 2 * g, 1.15 + g, 0.8);
  elip('cerebelo', 'nervioso', '#d98fb0', V(0, 1.6, -0.052), [0.05, 0.028, 0.034]);
  elip('hipotalamo', 'nervioso', '#f6e27a', V(0, 1.632, 0.012), [0.009, 0.007, 0.009]);
  cil('tronco-encefalico', 'nervioso', '#e8b8c8', V(0, 1.55, -0.05), V(0, 1.625, -0.015), 0.011, 0.015);
  tubo('medula-espinal', 'nervioso', '#f6e27a', [V(0, 1.55, -0.073), V(0, 1.45, -0.075), V(0, 1.3, -0.082), V(0, 1.13, -0.077), V(0, 1.0, -0.075)], 0.0055);
  for (const s of LADOS) {
    const b = BR(s), p = PI(s);
    tubo('nervios', 'nervioso', '#f6e27a', [V(s * 0.01, 1.48, -0.07), V(s * 0.08, 1.42, -0.025), V(s * 0.19, 1.385, -0.012), b.E.clone().add(V(0, 0, -0.02)), b.W.clone().add(V(0, 0, -0.008)), b.H], 0.0028);
    tubo('nervios', 'nervioso', '#f6e27a', [V(s * 0.015, 1.0, -0.075), V(s * 0.06, 0.88, -0.065), V(s * 0.09, 0.72, -0.045), p.K.clone().add(V(0, 0, -0.035)), V(s * 0.1, 0.27, -0.025), p.A.clone().add(V(0, 0, -0.01))], 0.0035);
  }

  // ---------- SISTEMA CIRCULATORIO ----------
  const ROJO = '#cf3b3b', AZUL = '#4a6fd1';
  elip('auricula-derecha', 'circulatorio', '#5b7bd5', V(-0.022, 1.272, 0.045), [0.028, 0.032, 0.028]);
  elip('ventriculo-derecho', 'circulatorio', '#6c8fe0', V(0.0, 1.228, 0.065), [0.034, 0.038, 0.024], [0, 0, 0.5]);
  elip('auricula-izquierda', 'circulatorio', '#e06a5f', V(0.036, 1.282, 0.018), [0.027, 0.024, 0.024]);
  elip('ventriculo-izquierdo', 'circulatorio', '#c0392b', V(0.042, 1.22, 0.042), [0.034, 0.045, 0.03], [0, 0, 0.55]);
  tubo('aorta', 'circulatorio', ROJO, [V(0.03, 1.255, 0.045), V(0.025, 1.31, 0.045), V(0.015, 1.355, 0.028), V(0.004, 1.362, -0.012), V(0.01, 1.335, -0.055), V(0.01, 1.2, -0.062), V(0.006, 1.05, -0.057), V(0, 0.945, -0.047)], 0.0105);
  tubo('vena-cava', 'circulatorio', AZUL, [V(-0.026, 1.41, 0.03), V(-0.028, 1.335, 0.036), V(-0.024, 1.29, 0.045)], 0.009);
  tubo('vena-cava', 'circulatorio', AZUL, [V(-0.02, 1.245, 0.035), V(-0.03, 1.14, 0.0), V(-0.022, 1.05, -0.04), V(-0.012, 0.945, -0.042)], 0.0095);
  tubo('arteria-pulmonar', 'circulatorio', '#5b6fd8', [V(0.004, 1.255, 0.08), V(0.012, 1.305, 0.065), V(0.002, 1.33, 0.032)], 0.008);
  for (const s of LADOS) {
    const b = BR(s), p = PI(s);
    tubo('arteria-pulmonar', 'circulatorio', '#5b6fd8', [V(0.002, 1.33, 0.032), V(s * 0.03, 1.325, 0.022), V(s * 0.065, 1.305, 0.01)], 0.005);
    tubo('venas-pulmonares', 'circulatorio', ROJO, [V(s * 0.062, 1.272, 0.0), V(s * 0.03, 1.278, 0.01), V(0.036, 1.282, 0.018)], 0.004);
    tubo('arterias', 'circulatorio', ROJO, [V(s * 0.01, 1.358, 0.02), V(s * 0.024, 1.45, 0.034), V(s * 0.03, 1.56, 0.022), V(s * 0.02, 1.625, 0.0)], 0.0042);
    tubo('arterias', 'circulatorio', ROJO, [V(s * 0.012, 1.357, 0.012), V(s * 0.1, 1.405, 0.0), V(s * 0.195, 1.392, 0.012), b.E.clone().add(V(0, 0, 0.022)), b.W.clone().add(V(0, 0, 0.012)), b.H.clone().add(V(0, 0.02, 0.006))], 0.0042);
    tubo('arterias', 'circulatorio', ROJO, [V(0, 0.945, -0.047), V(s * 0.05, 0.905, -0.012), V(s * 0.088, 0.845, 0.02), V(s * 0.098, 0.66, 0.012), p.K.clone().add(V(0, 0, -0.02)), V(s * 0.1, 0.29, -0.012), p.A.clone().add(V(0, 0, 0.006))], 0.0055);
    tubo('venas', 'circulatorio', AZUL, [V(s * 0.022, 1.405, 0.03), V(s * 0.034, 1.485, 0.036), V(s * 0.04, 1.585, 0.012)], 0.0048);
    tubo('venas', 'circulatorio', AZUL, [V(-0.026, 1.41, 0.03), V(s * 0.1, 1.415, 0.012), V(s * 0.195, 1.4, 0.0), b.E.clone().add(V(0, 0, 0.008)), b.W.clone().add(V(0, 0, 0.0))], 0.0045);
    tubo('venas', 'circulatorio', AZUL, [V(-0.012, 0.945, -0.042), V(s * 0.04, 0.9, -0.006), V(s * 0.075, 0.84, 0.028), V(s * 0.085, 0.66, 0.02), p.K.clone().add(V(-s * 0.014, 0, -0.008)), V(s * 0.088, 0.29, -0.004), p.A.clone().add(V(-s * 0.012, 0, 0.012))], 0.006);
  }

  // ---------- SISTEMA RESPIRATORIO ----------
  const PULMON = '#f2a0a0';
  cil('laringe', 'respiratorio', '#e8b4a0', V(0, 1.475, 0.04), V(0, 1.53, 0.035), 0.014, 0.016);
  tubo('traquea', 'respiratorio', '#e8c4b0', [V(0, 1.475, 0.038), V(0, 1.41, 0.03), V(0, 1.345, 0.018)], 0.0085);
  for (const s of LADOS) {
    tubo('bronquios', 'respiratorio', '#e8c4b0', [V(0, 1.345, 0.018), V(s * 0.03, 1.325, 0.01), V(s * 0.055, 1.3, 0.0)], 0.0058);
    tubo('bronquios', 'respiratorio', '#e8c4b0', [V(s * 0.055, 1.3, 0.0), V(s * 0.075, 1.33, -0.005), V(s * 0.085, 1.36, 0.0)], 0.0035);
    tubo('bronquios', 'respiratorio', '#e8c4b0', [V(s * 0.055, 1.3, 0.0), V(s * 0.08, 1.25, -0.005), V(s * 0.09, 1.2, -0.01)], 0.0035);
  }
  elip('pulmon-der-superior', 'respiratorio', '#f4a9a9', V(-0.085, 1.335, 0.002), [0.052, 0.068, 0.064], null, 0.85);
  elip('pulmon-der-medio', 'respiratorio', '#ee9595', V(-0.092, 1.255, 0.032), [0.054, 0.04, 0.05], null, 0.85);
  elip('pulmon-der-inferior', 'respiratorio', '#e88888', V(-0.093, 1.2, -0.012), [0.06, 0.066, 0.066], null, 0.85);
  elip('pulmon-izq-superior', 'respiratorio', '#f4a9a9', V(0.092, 1.312, 0.004), [0.05, 0.082, 0.064], null, 0.85);
  elip('pulmon-izq-inferior', 'respiratorio', '#e88888', V(0.097, 1.205, -0.012), [0.054, 0.07, 0.065], null, 0.85);
  { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, 0.95), mat('#c97d6b', 0.7, { side: THREE.DoubleSide })); m.position.set(0, 1.04, -0.005); m.scale.set(0.165, 0.11, 0.11); reg(m, 'diafragma', 'respiratorio'); }

  // ---------- SISTEMA DIGESTIVO ----------
  tubo('esofago', 'digestivo', '#d88c7a', [V(0, 1.52, 0.012), V(0, 1.42, -0.028), V(0.005, 1.25, -0.04), V(0.02, 1.13, -0.02), V(0.042, 1.105, 0.0)], 0.0065);
  elip('estomago-fundus', 'digestivo', '#e7a184', V(0.07, 1.112, 0.0), [0.036, 0.034, 0.03]);
  tubo('estomago-cuerpo', 'digestivo', '#e39a7f', [V(0.075, 1.095, 0.01), V(0.078, 1.055, 0.028), V(0.058, 1.02, 0.042)], 0.026);
  tubo('estomago-antro', 'digestivo', '#dc8f73', [V(0.058, 1.02, 0.042), V(0.03, 1.012, 0.046), V(0.005, 1.022, 0.036)], 0.016);
  elip('higado-derecho', 'digestivo', '#8b3a2f', V(-0.07, 1.09, 0.018), [0.088, 0.05, 0.068], [0, 0, 0.22]);
  elip('higado-izquierdo', 'digestivo', '#9a4436', V(0.02, 1.105, 0.045), [0.058, 0.026, 0.038], [0, 0, -0.1]);
  elip('vesicula', 'digestivo', '#6b8e23', V(-0.048, 1.045, 0.058), [0.011, 0.021, 0.011], [0.3, 0, -0.3]);
  tubo('pancreas', 'digestivo', '#e8c07d', [V(-0.022, 0.998, -0.004), V(0.03, 1.01, -0.01), V(0.065, 1.02, -0.018), V(0.1, 1.035, -0.025)], 0.011);
  tubo('duodeno', 'digestivo', '#e8a2a2', [V(0.005, 1.022, 0.036), V(-0.028, 1.008, 0.024), V(-0.034, 0.975, 0.012), V(-0.01, 0.955, 0.005), V(0.025, 0.96, 0.01)], 0.009);
  {
    const pts = []; const N = 220;
    for (let i = 0; i <= N; i++) { const t = i / N, a = t * Math.PI * 2 * 5.5, rad = 0.022 + 0.038 * (0.5 + 0.5 * Math.sin(t * Math.PI * 7)); pts.push(V(0.01 + Math.cos(a) * rad * 1.25, 0.958 - t * 0.105 + 0.006 * Math.sin(a * 3), 0.035 + Math.sin(a) * rad * 0.55)); }
    pts.unshift(V(0.025, 0.96, 0.01));
    tubo('yeyuno', 'digestivo', '#eeb0ae', pts.slice(0, 90), 0.0085);
    tubo('ileon', 'digestivo', '#e59c9a', [...pts.slice(89), V(-0.06, 0.86, 0.03), V(-0.085, 0.865, 0.022)], 0.0085);
  }
  const COLON = '#c98a7a';
  elip('ciego', 'digestivo', COLON, V(-0.09, 0.862, 0.02), [0.022, 0.024, 0.022]);
  tubo('apendice', 'digestivo', '#d39a8a', [V(-0.092, 0.845, 0.022), V(-0.096, 0.825, 0.026), V(-0.088, 0.805, 0.032)], 0.0035);
  tubo('colon-ascendente', 'digestivo', COLON, [V(-0.09, 0.865, 0.02), V(-0.095, 0.93, 0.018), V(-0.093, 1.0, 0.02)], 0.016);
  tubo('colon-transverso', 'digestivo', COLON, [V(-0.093, 1.0, 0.02), V(-0.04, 0.99, 0.058), V(0.04, 0.99, 0.058), V(0.095, 1.022, 0.02)], 0.015);
  tubo('colon-descendente', 'digestivo', COLON, [V(0.095, 1.022, 0.02), V(0.103, 0.94, 0.012), V(0.1, 0.875, 0.012)], 0.014);
  tubo('colon-sigmoide', 'digestivo', COLON, [V(0.1, 0.875, 0.012), V(0.07, 0.84, 0.03), V(0.03, 0.85, 0.0), V(0.005, 0.84, -0.025)], 0.012);
  tubo('recto', 'digestivo', '#b97a6a', [V(0.005, 0.84, -0.025), V(0, 0.81, -0.035), V(0, 0.775, -0.025)], 0.011);

  // ---------- SISTEMA URINARIO ----------
  for (const s of LADOS) {
    elip(s < 0 ? 'rinon-derecho' : 'rinon-izquierdo', 'urinario', '#9c3d3a', V(s * 0.066, s < 0 ? 0.985 : 1.0, -0.055), [0.022, 0.04, 0.016], [0, 0, s * 0.25]);
    tubo('ureteres', 'urinario', '#f0c060', [V(s * 0.05, s < 0 ? 0.975 : 0.99, -0.048), V(s * 0.046, 0.9, -0.03), V(s * 0.03, 0.835, 0.012), V(s * 0.014, 0.818, 0.028)], 0.0028);
  }
  elip('vejiga', 'urinario', '#e8b04b', V(0, 0.815, 0.038), [0.03, 0.025, 0.026], null, 0.92);
  tubo('uretra', 'urinario', '#f0c060', [V(0, 0.79, 0.04), V(0, 0.765, 0.045), V(0, 0.74, 0.05)], 0.003);

  // ---------- SISTEMA ENDOCRINO ----------
  const ORO = '#e0a030';
  elip('hipofisis', 'endocrino', ORO, V(0, 1.618, 0.018), [0.0065, 0.0055, 0.0065]);
  elip('pineal', 'endocrino', ORO, V(0, 1.645, -0.028), [0.004, 0.005, 0.004]);
  for (const s of LADOS) {
    elip('tiroides', 'endocrino', ORO, V(s * 0.013, 1.478, 0.045), [0.0075, 0.016, 0.0065], [0, 0, s * 0.2]);
    elip('paratiroides', 'endocrino', '#d4882a', V(s * 0.014, 1.487, 0.037), [0.003, 0.003, 0.003]);
    elip('paratiroides', 'endocrino', '#d4882a', V(s * 0.014, 1.469, 0.037), [0.003, 0.003, 0.003]);
    { const m = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.018, 12), mat(ORO)); m.position.set(s * 0.06, s < 0 ? 1.03 : 1.045, -0.055); m.rotation.z = s * -0.3; reg(m, 'suprarrenales', 'endocrino'); }
  }
  elip('tiroides', 'endocrino', ORO, V(0, 1.47, 0.05), [0.009, 0.004, 0.004]);
  elip('islotes', 'endocrino', '#f2c94c', V(0.035, 1.012, -0.008), [0.014, 0.008, 0.012], null, 0.9);

  // ---------- LINFÁTICO E INMUNE ----------
  elip('bazo', 'linfatico', '#7d3c63', V(0.118, 1.07, -0.042), [0.024, 0.044, 0.03], [0, 0, -0.35]);
  elip('timo', 'linfatico', '#9ccc8a', V(0, 1.375, 0.068), [0.02, 0.026, 0.008]);
  for (const s of LADOS) {
    elip('amigdalas', 'linfatico', '#9ccc8a', V(s * 0.014, 1.552, 0.032), [0.005, 0.007, 0.004]);
    for (const [x, y, z] of [[0.032, 1.5, 0.035], [0.036, 1.48, 0.028], [0.15, 1.365, 0.0], [0.155, 1.345, 0.012], [0.145, 1.35, -0.012], [0.078, 0.865, 0.06], [0.07, 0.85, 0.064], [0.088, 0.85, 0.055]]) elip('ganglios', 'linfatico', '#7fb77e', V(s * x, y, z), [0.006, 0.0055, 0.006]);
  }

  // ---------- SISTEMA REPRODUCTOR ----------
  const REP = '#c77dba';
  elip('utero', 'reproductor', REP, V(0, 0.85, 0.012), [0.024, 0.03, 0.018], [0.25, 0, 0], 1, { sexo: 'f' });
  tubo('vagina', 'reproductor', '#d28fc6', [V(0, 0.825, 0.008), V(0, 0.79, 0.008), V(0, 0.755, 0.015)], 0.008, 1, { sexo: 'f' });
  for (const s of LADOS) {
    elip('ovarios', 'reproductor', '#e0a0d4', V(s * 0.055, 0.86, 0.0), [0.009, 0.012, 0.008], null, 1, { sexo: 'f' });
    tubo('trompas', 'reproductor', '#d28fc6', [V(s * 0.018, 0.872, 0.012), V(s * 0.038, 0.882, 0.008), V(s * 0.058, 0.872, 0.004)], 0.0028, 1, { sexo: 'f' });
    elip('testiculos', 'reproductor', REP, V(s * 0.016, 0.72, 0.045), [0.011, 0.015, 0.011], null, 1, { sexo: 'm' });
    tubo('conductos-deferentes', 'reproductor', '#d28fc6', [V(s * 0.016, 0.732, 0.04), V(s * 0.04, 0.8, 0.035), V(s * 0.035, 0.84, 0.005), V(s * 0.018, 0.83, -0.012), V(s * 0.006, 0.8, 0.012)], 0.0025, 1, { sexo: 'm' });
    elip('prostata', 'reproductor', '#b56aa8', V(s * 0.018, 0.83, -0.012), [0.008, 0.012, 0.006], null, 1, { sexo: 'm' });
  }
  elip('prostata', 'reproductor', '#b56aa8', V(0, 0.79, 0.04), [0.015, 0.012, 0.012], null, 1, { sexo: 'm' });

  // Guardar el aspecto original de cada material
  for (const m of mallas) m.userData.base = { color: m.material.color.clone(), op: m.material.opacity };

  // ---------- estado e interacción ----------
  let seleccion = null, aislar = false, rayosX = false, sexo = 'f', tourI = -1;
  const visibles = new Set(Object.keys(SISTEMAS).filter(k => k !== 'muscular' && k !== 'reproductor'));
  const ids = id => mallas.filter(m => m.userData.id === id || INFO[m.userData.id]?.p === id);
  function aplicarVisibilidad() {
    for (const [k, gr] of Object.entries(grupos)) gr.visible = visibles.has(k);
    for (const m of mallas) if (m.userData.sexo) m.visible = m.userData.sexo === sexo;
  }
  function aplicarAspecto() {
    const sel = seleccion ? new Set(ids(seleccion)) : null;
    for (const m of mallas) {
      if (m.userData.sys === 'piel') continue;
      const base = m.userData.base, mt = m.material;
      let op = base.op;
      if (rayosX) op = Math.min(op, 0.35);
      // Al seleccionar un órgano interno, huesos y músculos se vuelven translúcidos para no taparlo.
      const selSys = seleccion && INFO[seleccion]?.s;
      if (sel && !sel.has(m) && selSys && !['oseo', 'muscular'].includes(selSys) && ['oseo', 'muscular'].includes(m.userData.sys)) op = Math.min(op, 0.14);
      if (aislar && sel && !sel.has(m)) op = 0.06;
      mt.opacity = op; mt.transparent = op < 1; mt.depthWrite = op >= 0.95;
      mt.emissive.set(sel && sel.has(m) ? 0x6d4aff : 0x000000); mt.emissiveIntensity = sel && sel.has(m) ? 0.55 : 0;
      mt.needsUpdate = true;
    }
  }
  function enfocar(lista) {
    if (!lista.length) return;
    const box = new THREE.Box3(); lista.forEach(m => box.expandByObject(m));
    const c = box.getCenter(V(0, 0, 0)), r = Math.max(0.05, box.getSize(V(0, 0, 0)).length());
    const dir = camera.position.clone().sub(controls.target).normalize();
    animarA(c, c.clone().add(dir.multiplyScalar(Math.min(3, Math.max(0.25, r * 2.4)))));
  }
  let anim = null;
  function animarA(target, pos) { anim = { t0: performance.now(), d: 650, fromT: controls.target.clone(), fromP: camera.position.clone(), target, pos }; }

  function seleccionar(id, { enfoque = true } = {}) {
    if (!INFO[id]) return;
    seleccion = id;
    const inf = INFO[id];
    if (!visibles.has(inf.s)) { visibles.add(inf.s); root.querySelector(`[data-sys="${inf.s}"]`).checked = true; aplicarVisibilidad(); }
    if (inf.s === 'reproductor') { const m = mallas.find(x => x.userData.id === id && x.userData.sexo); if (m && m.userData.sexo !== sexo) { sexo = m.userData.sexo; root.querySelector(`[name="ana-sexo"][value="${sexo}"]`).checked = true; aplicarVisibilidad(); } }
    aplicarAspecto();
    if (enfoque) enfocar(ids(id).filter(m => m.visible));
    pintarInfo();
  }
  function pintarInfo() {
    if (!seleccion) {
      info.innerHTML = `<h3 class="section-title">🫀 Atlas 3D del cuerpo humano</h3>
        <p class="muted" style="margin-top:0">Toca cualquier órgano, hueso o vaso para ver qué es, para qué sirve y sus partes. Usa los sistemas de la izquierda para mostrar u ocultar capas.</p>
        <div class="ana-quick">${['cerebro', 'corazon', 'pulmon-derecho', 'higado', 'estomago', 'rinon-izquierdo', 'intestino-delgado', 'tiroides', 'columna', 'femur'].map(id => `<button class="chip chip-btn" data-ir="${id}">${escH(INFO[id].n)}</button>`).join('')}</div>`;
      return;
    }
    const i = INFO[seleccion], S = SISTEMAS[i.s];
    const partes = (i.partes || []).map(p => INFO[p] ? `<li><button class="ana-link" data-ir="${p}">${escH(INFO[p].n)}</button></li>` : `<li>${escH(p)}</li>`).join('');
    info.innerHTML = `<div class="ana-sys-chip" style="--c:${S.color}">${escH(S.nombre)}</div>
      <h3 class="ana-title">${escH(i.n)}</h3>
      ${i.p ? `<div class="small muted">Forma parte de: <button class="ana-link" data-ir="${i.p}">${escH(INFO[i.p].n)}</button></div>` : ''}
      <h4>¿Para qué sirve?</h4><p>${escH(i.f)}</p>
      ${partes ? `<h4>Partes</h4><ul class="ana-partes">${partes}</ul>` : ''}
      ${i.dato ? `<div class="callout key">💡 <b>Para el examen:</b> ${escH(i.dato)}</div>` : ''}
      <div class="row" style="margin-top:12px;flex-wrap:wrap;gap:8px">
        ${TEMA_DE[i.s] ? `<a class="btn btn-sm" href="#/estudio/t/${TEMA_DE[i.s]}?n=3">📖 Estudiar el tema</a>` : ''}
        <button class="btn btn-sm" data-ir="__nada">✕ Quitar selección</button></div>`;
  }
  info.addEventListener('click', e => {
    const b = e.target.closest('[data-ir]'); if (!b) return;
    if (b.dataset.ir === '__nada') { seleccion = null; aplicarAspecto(); pintarInfo(); return; }
    seleccionar(b.dataset.ir);
  });

  // Selección con el puntero (sin confundir con arrastrar)
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  let abajo = null;
  const pick = e => {
    const r = renderer.domElement.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const cand = mallas.filter(m => m.visible && grupos[m.userData.sys].visible && m.userData.sys !== 'piel' && m.material.opacity > 0.1);
    return ray.intersectObjects(cand, false)[0]?.object || null;
  };
  renderer.domElement.addEventListener('pointerdown', e => { abajo = { x: e.clientX, y: e.clientY }; });
  renderer.domElement.addEventListener('pointerup', e => {
    if (!abajo || Math.hypot(e.clientX - abajo.x, e.clientY - abajo.y) > 6) return;
    const m = pick(e);
    if (m) seleccionar(m.userData.id, { enfoque: false }); else { seleccion = null; aplicarAspecto(); pintarInfo(); }
  });
  let ultimoHover = 0;
  renderer.domElement.addEventListener('pointermove', e => {
    if (e.buttons || performance.now() - ultimoHover < 60) return;
    ultimoHover = performance.now();
    const m = pick(e), r = stage.getBoundingClientRect();
    if (m && INFO[m.userData.id]) { tip.hidden = false; tip.textContent = INFO[m.userData.id].n; tip.style.left = (e.clientX - r.left + 14) + 'px'; tip.style.top = (e.clientY - r.top + 10) + 'px'; renderer.domElement.style.cursor = 'pointer'; }
    else { tip.hidden = true; renderer.domElement.style.cursor = 'grab'; }
  });
  renderer.domElement.addEventListener('pointerleave', () => { tip.hidden = true; });

  // Controles del panel
  root.querySelectorAll('[data-sys]').forEach(cb => cb.onchange = () => { cb.checked ? visibles.add(cb.dataset.sys) : visibles.delete(cb.dataset.sys); aplicarVisibilidad(); });
  root.querySelector('#ana-piel').oninput = e => { const v = Number(e.target.value); pieles.forEach(p => { p.material.opacity = v; p.visible = v > 0.01; }); };
  root.querySelectorAll('[name="ana-sexo"]').forEach(r => r.onchange = () => { sexo = r.value; aplicarVisibilidad(); });
  const bX = root.querySelector('#ana-xray'), bA = root.querySelector('#ana-aislar');
  bX.onclick = () => { rayosX = !rayosX; bX.classList.toggle('btn-dark', rayosX); aplicarAspecto(); };
  bA.onclick = () => { aislar = !aislar; bA.classList.toggle('btn-dark', aislar); aplicarAspecto(); if (aislar && !seleccion) window.toast?.('Primero toca una estructura para aislarla'); };
  root.querySelector('#ana-reset').onclick = () => { seleccion = null; aislar = false; rayosX = false; bA.classList.remove('btn-dark'); bX.classList.remove('btn-dark'); aplicarAspecto(); pintarInfo(); animarA(INICIO.target.clone(), INICIO.pos.clone()); };
  root.querySelector('#ana-q').addEventListener('change', e => {
    const q = e.target.value.trim().toLowerCase(); if (!q) return;
    const id = Object.keys(INFO).find(k => INFO[k].n.toLowerCase() === q) || Object.keys(INFO).find(k => INFO[k].n.toLowerCase().includes(q));
    if (id) { seleccionar(id); e.target.value = ''; } else window.toast?.('No encontré esa estructura');
  });

  // Recorrido guiado
  const tourBox = root.querySelector('#ana-tourbox');
  const pasoTour = () => {
    if (tourI < 0 || tourI >= TOUR.length) { tourBox.hidden = true; tourI = -1; return; }
    const p = TOUR[tourI]; seleccionar(p.id);
    tourBox.hidden = false;
    tourBox.innerHTML = `<div class="small muted">Recorrido guiado · ${tourI + 1}/${TOUR.length}</div><div style="margin:6px 0 10px">${escH(p.t)}</div>
      <div class="row"><button class="btn btn-sm" data-t="salir">Salir</button><span class="spacer"></span>${tourI > 0 ? '<button class="btn btn-sm" data-t="ant">← Anterior</button>' : ''}<button class="btn btn-primary btn-sm" data-t="sig">${tourI < TOUR.length - 1 ? 'Siguiente →' : 'Terminar'}</button></div>`;
  };
  tourBox.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; tourI = b.dataset.t === 'salir' ? -1 : tourI + (b.dataset.t === 'sig' ? 1 : -1); pasoTour(); });
  root.querySelector('#ana-tour').onclick = () => { tourI = 0; pasoTour(); };

  // Tamaño y bucle de dibujo
  const ajustar = () => { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  const ro = new ResizeObserver(ajustar); ro.observe(stage); ajustar();
  let vivo = true;
  const bucle = now => {
    if (!vivo) return;
    if (!root.isConnected) { vivo = false; ro.disconnect(); controls.dispose(); renderer.dispose(); mallas.forEach(m => { m.geometry.dispose(); m.material.dispose(); }); return; }
    if (anim) {
      const k = Math.min(1, (now - anim.t0) / anim.d), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      controls.target.lerpVectors(anim.fromT, anim.target, e); camera.position.lerpVectors(anim.fromP, anim.pos, e);
      if (k >= 1) anim = null;
    }
    controls.update(); renderer.render(scene, camera);
    requestAnimationFrame(bucle);
  };
  aplicarVisibilidad(); aplicarAspecto(); pintarInfo(); requestAnimationFrame(bucle);
  return { seleccionar, mallas: () => mallas.length, estructuras: () => new Set(mallas.map(m => m.userData.id)).size };
}
