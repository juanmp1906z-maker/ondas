/* CORPUS · Atlas 3D de Ondas — capas, colores, recorrido y fichas de cada estructura.
   Las fichas son contenido original (nivel preuniversitario / ingreso a Medicina). */
import { FICHAS_ORGANOS } from './fichas-organos.js';
import { FICHAS_NERVIOSO } from './fichas-nervioso.js';
import { FICHAS_LOCOMOTOR } from './fichas-locomotor.js';

// defecto: se descarga y muestra al abrir · op: opacidad inicial
export const SISTEMAS = {
  piel:         { nombre: 'Piel',                    color: '#e3b597', defecto: true, op: 0.14 },
  oseo:         { nombre: 'Esqueleto',               color: '#e9dfc8', defecto: true },
  corazon:      { nombre: 'Corazón y grandes vasos', color: '#b3263a', defecto: true },
  respiratorio: { nombre: 'Respiratorio',            color: '#e79aa3', defecto: true, op: 0.9 },
  digestivo:    { nombre: 'Digestivo',               color: '#d9876d', defecto: true },
  urinario:     { nombre: 'Urinario',                color: '#d9a441', defecto: true },
  nervioso:     { nombre: 'Encéfalo y nervios',      color: '#f0b9b4', defecto: true },
  endocrino:    { nombre: 'Endocrino',               color: '#e08a2e', defecto: true },
  linfatico:    { nombre: 'Linfático e inmune',      color: '#7a4a8c', defecto: true },
  reproductor:  { nombre: 'Reproductor',             color: '#c97fa8', defecto: true },
  sentidos:     { nombre: 'Ojos y oído',             color: '#7fb0d9' },
  arterias:     { nombre: 'Arterias',                color: '#d8323c' },
  venas:        { nombre: 'Venas',                   color: '#3d64c8' },
  muscular:     { nombre: 'Músculos y tendones',     color: '#b8463f' },
};

// Color y acabado por ficha: c color · r rugosidad · cc capa húmeda (clearcoat) · sh brillo aterciopelado
// var variación de tono entre piezas · op opacidad · ds doble cara
const HUESO = { c: '#e9dec5', r: 0.62, cc: 0.08 }, HUESO_V = { ...HUESO, var: 0.012 };
const MUSC = { c: '#a8423c', r: 0.48, cc: 0.35, sh: 0.3 }, MUSC_V = { ...MUSC, var: 0.018 };
const ART = { c: '#d8323c', r: 0.36, cc: 0.55 }, VEN = { c: '#3d64c8', r: 0.36, cc: 0.55 };
const SESOS = { c: '#efc1b9', r: 0.55, cc: 0.35, sh: 0.4 };
export const COLORES = {
  piel: { c: '#e0ad8e', r: 0.6, cc: 0.1, ds: 1, sh: 0.4 },
  // óseo
  craneo: HUESO_V, mandibula: HUESO, hioides: HUESO, cervicales: HUESO_V, toracicas: HUESO_V, lumbares: HUESO_V, sacro: HUESO,
  costillas: HUESO, esternon: HUESO, clavicula: HUESO, escapula: HUESO, humero: HUESO, antebrazo: HUESO, mano: HUESO_V,
  pelvis: HUESO, femur: HUESO, rotula: HUESO, pierna: HUESO, pie: HUESO_V, huesos: HUESO,
  dientes: { c: '#f6f2e6', r: 0.25, cc: 0.6 }, discos: { c: '#a9c9d2', r: 0.35, cc: 0.5 },
  // músculos y tendones
  musculos: MUSC_V, pectoral: MUSC, deltoides: MUSC, biceps: MUSC, triceps: MUSC, abdominales: MUSC, cuadriceps: MUSC_V,
  isquiotibiales: MUSC, gluteos: MUSC, 'triceps-sural': MUSC, esternocleido: MUSC, trapecio: MUSC, 'dorsal-ancho': MUSC,
  intercostales: MUSC, masticadores: MUSC, 'musculos-faciales': { ...MUSC, c: '#b54d45' }, 'musculos-oculares': MUSC,
  diafragma: { c: '#9e3b36', r: 0.45, cc: 0.4, sh: 0.3 }, tendones: { c: '#e7e0cf', r: 0.35, cc: 0.5 },
  // corazón y vasos
  corazon: { c: '#9f2a33', r: 0.38, cc: 0.6, var: 0.02 }, valvulas: { c: '#efd9b8', r: 0.35, cc: 0.5, ds: 1 }, coronarias: { ...ART, c: '#e0353e' },
  aorta: { ...ART, c: '#cf2f3a', cc: 0.6 }, 'arteria-pulmonar': { ...VEN, c: '#4867c2' }, 'venas-cavas': { ...VEN, c: '#3556b0' },
  'venas-pulmonares': { ...ART, c: '#d7464e' }, arterias: ART, 'arterias-cerebrales': ART, carotidas: ART, venas: VEN, 'vena-porta': { ...VEN, c: '#5a4fc0' },
  // respiratorio
  'pulmon-derecho': { c: '#e9a3a8', r: 0.55, cc: 0.35, var: 0.02, sh: 0.6 }, 'pulmon-izquierdo': { c: '#e9a3a8', r: 0.55, cc: 0.35, var: 0.02, sh: 0.6 },
  bronquios: { c: '#efd2c4', r: 0.4, cc: 0.4 }, traquea: { c: '#ead0c2', r: 0.4, cc: 0.45 }, laringe: { c: '#c9dde2', r: 0.38, cc: 0.45 }, nariz: { c: '#d9e5e8', r: 0.4, cc: 0.4 },
  // digestivo
  boca: { c: '#d9827d', r: 0.4, cc: 0.6 }, lengua: { c: '#c8615f', r: 0.55, cc: 0.5, sh: 0.4 }, salivales: { c: '#e0b48a', r: 0.5, cc: 0.4 }, faringe: { c: '#b5544c', r: 0.45, cc: 0.45 },
  esofago: { c: '#d0857a', r: 0.42, cc: 0.55 }, estomago: { c: '#dc8f7c', r: 0.4, cc: 0.6, sh: 0.3 }, duodeno: { c: '#e3a88c', r: 0.4, cc: 0.6 },
  yeyuno: { c: '#e5ab92', r: 0.4, cc: 0.6, var: 0.015 }, ileon: { c: '#e2a48a', r: 0.4, cc: 0.6, var: 0.015 }, 'intestino-grueso': { c: '#cf9473', r: 0.42, cc: 0.55 },
  apendice: { c: '#cf9473', r: 0.42, cc: 0.55 }, recto: { c: '#c98a6c', r: 0.42, cc: 0.55 }, mesenterio: { c: '#f1d58e', r: 0.5, cc: 0.3, op: 0.4, ds: 1 },
  higado: { c: '#7d2a24', r: 0.35, cc: 0.65, var: 0.014 }, 'vias-biliares': { c: '#5f8f3e', r: 0.4, cc: 0.5 }, pancreas: { c: '#e7bf7f', r: 0.55, cc: 0.35 },
  // urinario y reproductor
  rinon: { c: '#8a3329', r: 0.38, cc: 0.6 }, ureteres: { c: '#e2b45e', r: 0.4, cc: 0.5 }, vejiga: { c: '#d9a46d', r: 0.4, cc: 0.55 }, uretra: { c: '#d9a46d', r: 0.4, cc: 0.5 },
  testiculos: { c: '#e5c0c6', r: 0.4, cc: 0.5 }, epididimo: { c: '#d49aa6', r: 0.4, cc: 0.5 }, deferente: { c: '#e3c3a8', r: 0.4, cc: 0.5 },
  'vesiculas-seminales': { c: '#e0b59a', r: 0.45, cc: 0.45 }, prostata: { c: '#c98b85', r: 0.45, cc: 0.45 }, pene: { c: '#c98a86', r: 0.45, cc: 0.4 },
  // endocrino y linfático
  hipofisis: { c: '#e88f6c', r: 0.4, cc: 0.5 }, pineal: { c: '#d9a06e', r: 0.4, cc: 0.5 }, suprarrenales: { c: '#e2a13d', r: 0.45, cc: 0.45 }, tiroides: { c: '#b8463f', r: 0.4, cc: 0.55 },
  bazo: { c: '#6a2a45', r: 0.35, cc: 0.6 }, timo: { c: '#e4c49a', r: 0.5, cc: 0.4 },
  // nervioso
  cerebro: SESOS, 'lobulo-frontal': { ...SESOS, c: '#f2c5bd' }, 'lobulo-parietal': { ...SESOS, c: '#eebcb4' }, 'lobulo-temporal': { ...SESOS, c: '#ecb7ae' },
  'lobulo-occipital': { ...SESOS, c: '#e9b2aa' }, insula: { ...SESOS, c: '#e6aea6' }, limbico: { c: '#e59a8f', r: 0.5, cc: 0.4 }, talamo: { c: '#d8a7a0', r: 0.5, cc: 0.4 },
  hipotalamo: { c: '#e49488', r: 0.5, cc: 0.4 }, 'nucleos-basales': { c: '#c79c97', r: 0.5, cc: 0.4 }, 'cuerpo-calloso': { c: '#f4ece2', r: 0.5, cc: 0.35 },
  ventriculos: { c: '#7fc4e6', r: 0.3, cc: 0.6, op: 0.85 }, cerebelo: { ...SESOS, c: '#e3aea7' }, 'tronco-encefalico': { c: '#e8c3b5', r: 0.5, cc: 0.4 },
  nervios: { c: '#f1d27a', r: 0.45, cc: 0.4 }, meninges: { c: '#d8cfc6', r: 0.5, op: 0.5, ds: 1 },
  // sentidos
  ojo: { c: '#f3f1ec', r: 0.2, cc: 0.9, var: 0.03 }, lagrimal: { c: '#e5b8a5', r: 0.45, cc: 0.5 }, oido: { c: '#e0ad8e', r: 0.55, cc: 0.2 },
};

export const LOGO = `<svg class="corpus-logo" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="corpus-fondo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a5cff"/><stop offset=".55" stop-color="#a64bd6"/><stop offset="1" stop-color="#e8456b"/></linearGradient><radialGradient id="corpus-brillo" cx=".3" cy=".2" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></radialGradient><radialGradient id="corpus-latido" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd1dc"/><stop offset=".5" stop-color="#ff4d73"/><stop offset="1" stop-color="#ff4d73" stop-opacity="0"/></radialGradient></defs><rect width="64" height="64" rx="17" fill="url(#corpus-fondo)"/><rect width="64" height="64" rx="17" fill="url(#corpus-brillo)"/><path d="M7.5 41.5 A25 8 -16 0 1 56.5 27.5" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="2"/><circle cx="32" cy="14.2" r="5.6" fill="#fff"/><path d="M21 25.2c3-2.6 7-3.6 11-3.6s8 1 11 3.6c1.4 1.2 1.9 3 1.6 4.8L43 39.5c-.4 2.2-1.6 3.6-3.3 4.4L38 56.2c-.2 1.3-1.3 2.1-2.5 2.1h-7c-1.2 0-2.3-.8-2.5-2.1L24.3 43.9c-1.7-.8-2.9-2.2-3.3-4.4l-1.6-9.5c-.3-1.8.2-3.6 1.6-4.8z" fill="#fff" fill-opacity=".96"/><path d="M32 24.6v17.8" stroke="#8b5cf6" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="1.6 1.3"/><g fill="none" stroke="#b9a6ff" stroke-width="1.4" stroke-linecap="round"><path d="M30.6 27.4c-3 0-5.4.9-6.6 2.4"/><path d="M33.4 27.4c3 0 5.4.9 6.6 2.4"/><path d="M30.6 30.6c-2.7 0-4.8.8-5.9 2.1"/><path d="M33.4 30.6c2.7 0 4.8.8 5.9 2.1"/><path d="M30.6 33.8c-2.3 0-4 .7-4.9 1.8"/><path d="M33.4 33.8c2.3 0 4 .7 4.9 1.8"/></g><circle cx="35.6" cy="30.4" r="5" fill="url(#corpus-latido)"/><path d="M35.6 33.4l-2.6-2.5a1.6 1.6 0 0 1 2.3-2.3l.3.3.3-.3a1.6 1.6 0 0 1 2.3 2.3z" fill="#e8204f"/><path d="M56.5 27.5 A25 8 -16 0 1 7.5 41.5" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round"/><circle cx="51.8" cy="37.6" r="2.6" fill="#fff"/></svg>`;

export const INFO = { ...FICHAS_ORGANOS, ...FICHAS_NERVIOSO, ...FICHAS_LOCOMOTOR };

export const TOUR = [
  { id: 'piel', t: 'Empezamos por fuera: la piel es el órgano más grande del cuerpo (≈2 m² y 4 kg en un adulto). Aquí está translúcida para que veas lo de dentro.' },
  { id: 'craneo', t: 'El cráneo protege al encéfalo. Sus huesos están unidos por suturas inmóviles; en el recién nacido aún hay fontanelas.' },
  { id: 'cerebro', t: 'El cerebro: dos hemisferios con lóbulos especializados. Toca cada lóbulo para ver qué función cumple.' },
  { id: 'cerebelo', t: 'El cerebelo coordina el movimiento y el equilibrio. Contiene más neuronas que todo el resto del encéfalo junto.' },
  { id: 'tronco-encefalico', t: 'El tronco encefálico controla lo que te mantiene vivo sin pensarlo: respiración, ritmo cardíaco y presión arterial.' },
  { id: 'tiroides', t: 'La tiroides, en el cuello, regula el metabolismo con las hormonas T3 y T4, que necesitan yodo.' },
  { id: 'corazon', t: 'El corazón tiene cuatro cavidades y funciona como dos bombas en serie: la derecha envía sangre a los pulmones; la izquierda, a todo el cuerpo.' },
  { id: 'valvulas', t: 'Las válvulas cardíacas hacen que la sangre avance en un solo sentido. Su cierre produce los ruidos del corazón.' },
  { id: 'aorta', t: 'La aorta es la arteria más grande: sale del ventrículo izquierdo y reparte la sangre oxigenada.' },
  { id: 'pulmon-derecho', t: 'El pulmón derecho tiene 3 lóbulos; el izquierdo solo 2, porque deja espacio al corazón. Cada color es un segmento broncopulmonar.' },
  { id: 'bronquios', t: 'El árbol bronquial se divide unas 23 veces hasta llegar a los alvéolos, donde ocurre el intercambio de gases.' },
  { id: 'diafragma', t: 'El diafragma es el principal músculo de la respiración: al contraerse desciende y el aire entra.' },
  { id: 'higado', t: 'El hígado es la glándula más grande del cuerpo. Aquí lo ves dividido en sus segmentos funcionales (de Couinaud).' },
  { id: 'estomago', t: 'El estómago almacena y digiere con ácido clorhídrico (pH 1,5–3,5) y pepsina.' },
  { id: 'pancreas', t: 'El páncreas es doble: exocrino (jugo pancreático) y endocrino (insulina y glucagón).' },
  { id: 'intestino-delgado', t: 'El intestino delgado mide unos 6–7 m y en él se absorbe la mayor parte de los nutrientes.' },
  { id: 'intestino-grueso', t: 'El intestino grueso absorbe agua y electrolitos y alberga la microbiota intestinal.' },
  { id: 'rinon', t: 'Los riñones filtran unos 180 litros de plasma al día y forman cerca de 1,5 litros de orina.' },
  { id: 'columna', t: 'La columna vertebral: 7 cervicales, 12 torácicas, 5 lumbares, sacro y cóccix, con curvaturas que amortiguan.' },
  { id: 'femur', t: 'El fémur es el hueso más largo y resistente del cuerpo. Fin del recorrido: ¡explora por tu cuenta!' },
];
