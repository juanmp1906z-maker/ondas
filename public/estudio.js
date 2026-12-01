'use strict';
/* Ondas — Simulador de estudio para la evaluación de ingreso a la ULEAM.
   Usa helpers globales de app.js: $, $$, esc, api, toast, icon, avatar, openModal, closeModal, state, views. */

const MATERIAS = {
  rv:  { id: 'rv',  nombre: 'Razonamiento verbal',   emoji: '📖', color: '#7c5cff', preguntas: 10, pts: 11, horasTema: 1.5 },
  rn:  { id: 'rn',  nombre: 'Razonamiento numérico', emoji: '🔢', color: '#f59e0b', preguntas: 10, pts: 11, horasTema: 1.5 },
  bio: { id: 'bio', nombre: 'Biología',              emoji: '🧬', color: '#10b981', preguntas: 30, pts: 13, horasTema: 3 },
  qui: { id: 'qui', nombre: 'Química',               emoji: '⚗️', color: '#0ea5e9', preguntas: 30, pts: 13, horasTema: 3 },
  mat: { id: 'mat', nombre: 'Matemática (refuerzo)', emoji: '📐', color: '#ef4444', preguntas: 0,  pts: 0,  horasTema: 2, refuerzo: true },
};
const ORDEN_MATERIAS = ['bio', 'qui', 'rv', 'rn', 'mat'];
const NIVELES = [
  { key: 'general',   nombre: 'General',       desc: 'La idea global en 2 minutos' },
  { key: 'semi',      nombre: 'Semidetallado', desc: 'Los puntos clave para repasar' },
  { key: 'detallado', nombre: 'Detallado',     desc: 'Explicación completa con ejemplos' },
  { key: 'muy',       nombre: 'Muy detallado', desc: 'A fondo: datos finos, trucos y lo que más preguntan' },
];
const CARRERAS_SALUD = [
  ['medicina', 'Medicina'], ['enfermeria', 'Enfermería'], ['odontologia', 'Odontología'], ['laboratorio_clinico', 'Laboratorio Clínico'],
  ['fisioterapia', 'Fisioterapia'], ['fonoaudiologia', 'Fonoaudiología'], ['nutricion', 'Nutrición y Dietética'],
  ['psicologia', 'Psicología'], ['terapia_ocupacional', 'Terapia Ocupacional'],
];
const nombreCarrera = id => (CARRERAS_SALUD.find(c => c[0] === id) || [, id])[1];

// ---------- Biblioteca: libros y guías oficiales o de licencia abierta ----------
const MIN = 'https://educacion.gob.ec/wp-content/uploads/downloads';
const LT = 'https://espanol.libretexts.org/Bookshelves';
const LIBROS = {
  bio1: { titulo: 'Biología 1 BGU', fuente: 'Ministerio de Educación del Ecuador (texto oficial)', materia: 'bio', mb: 54, url: `${MIN}/2016/08/curriculo/Biologia/BIOLOGIA_1_BGU.pdf`, desc: 'Origen de la vida, biomoléculas, evolución, clasificación, célula, digestivo y nutrición. Sus unidades 3 a 6 coinciden con el temario ULEAM.' },
  bio2: { titulo: 'Biología 2 BGU', fuente: 'Ministerio de Educación del Ecuador (texto oficial)', materia: 'bio', mb: 73, url: `${MIN}/2016/08/curriculo/Biologia/BIOLOGIA_2_BGU.pdf`, desc: 'Genética, histología y fisiología vegetal, fisiología animal y anatomía humana. PDF escaneado (sin texto seleccionable).' },
  bio3: { titulo: 'Biología 3 BGU', fuente: 'Ministerio de Educación del Ecuador (texto oficial)', materia: 'bio', mb: 39, url: `${MIN}/2016/08/curriculo/Biologia/BIOLOGIA_3_BGU.pdf`, desc: 'Sistema nervioso, endocrino e inmune, reproducción, salud sexual y recursos naturales. Sus unidades 3 a 6 coinciden con el temario ULEAM.' },
  gbio23: { titulo: 'Guía para estudiantes: Biología, Bachillerato (2023)', fuente: 'Ministerio de Educación', materia: 'bio', mb: 20, url: `${MIN}/2023/09/17_Estudiante_Biologia_Bachillerato.pdf`, desc: 'Fichas de trabajo con actividades de repaso.' },
  gbio14: { titulo: 'Biología, 2.º de Bachillerato (2014)', fuente: 'Ministerio de Educación / Santillana', materia: 'bio', mb: 4.3, url: `${MIN}/2014/10/Biologia-guia-bachillerato.pdf`, desc: 'Guía complementaria de la serie Bachillerato Ecuador.' },
  gqui23: { titulo: 'Guía para estudiantes: Química, Bachillerato (2023)', fuente: 'Ministerio de Educación', materia: 'qui', mb: 140, url: `${MIN}/2023/09/16_Estudiante_Quimica_Bachillerato.pdf`, desc: 'Fichas: materia, metales, alótropos, compuestos orgánicos, disoluciones, ácidos y bases, petróleo y biopolímeros.' },
  osq: { titulo: 'Química 2ed', fuente: 'OpenStax (Rice University) · licencia CC BY-NC-SA 4.0', materia: 'qui', mb: 175, url: 'https://assets.openstax.org/oscms-prodcms/media/documents/Quimica-2ed-WEB.pdf', desc: 'Libro universitario completo y gratuito en español: todo el temario de Química con ejercicios resueltos.' },
  osqa: { titulo: 'Química: Comenzando con los átomos 2ed', fuente: 'OpenStax · licencia CC BY-NC-SA 4.0', materia: 'qui', mb: 177, url: 'https://assets.openstax.org/oscms-prodcms/media/documents/Quimica-comenzando-atomos-2ed-WEB_oNc32Lp.pdf', desc: 'Mismo contenido que Química 2ed, ordenado empezando por la estructura atómica.' },
  gmat23: { titulo: 'Guía para estudiantes: Matemática, Bachillerato (2023)', fuente: 'Ministerio de Educación', materia: 'mat', mb: 65, url: `${MIN}/2023/09/10_Estudiante_Matematica_Bachillerato.pdf`, desc: 'Fichas de repaso de matemática de bachillerato.' },
  uleam: { titulo: 'Instructivo de la evaluación de ingreso ULEAM', fuente: 'ULEAM, Dirección de Admisión', materia: 'adm', mb: 0.7, url: 'https://admision.uleam.edu.ec/wp-content/uploads/2025/01/Instructivo_para_la_evaluacion_de_Ingreso_a_la_Uleam-1.pdf', desc: 'Estructura oficial del examen, ejemplos de preguntas y temario por asignatura.' },
  unlrn: { titulo: 'Guía de Razonamiento Numérico', fuente: 'Universidad Nacional de Loja', materia: 'adm', mb: 0.7, url: 'https://unl.edu.ec/sites/default/files/temarios/2024-07/Gu%C3%ADa%20Razonamiento%20Num%C3%A9rico.pdf', desc: 'Guía de preparación para pruebas de admisión.' },
  unlac: { titulo: 'Guía de Atención y Concentración', fuente: 'Universidad Nacional de Loja', materia: 'adm', mb: 0.8, url: 'https://unl.edu.ec/sites/default/files/temarios/2024-07/Gu%C3%ADa%20Razonamiento%20Atenci%C3%B3n%20y%20Concentraci%C3%B3n.pdf', desc: 'Series, patrones y ejercicios de atención.' },
  espol2011: { titulo: 'Examen de admisión de Biología ESPOL (dic. 2011)', fuente: 'ESPOL · repositorio institucional DSpace', materia: 'adm', mb: 0.5, url: 'https://www.dspace.espol.edu.ec/bitstream/123456789/19354/1/Biologia%20v0.pdf', desc: 'Examen real publicado por ESPOL: 60 preguntas de opción múltiple y 10 de verdadero o falso. Usado en "Preguntas de exámenes oficiales".' },
  uniandes: { titulo: 'Guía de admisión Medicina UNIANDES', fuente: 'Universidad Regional Autónoma de los Andes · derechos reservados', materia: 'adm', mb: 14, url: 'https://medicina.uniandes.edu.ec/wp-content/uploads/2026/06/GUIA-PRUEBA-DE-APTITUD-ACADEMICA-MEDICINA-UNIANDES.pdf', desc: 'Banco temático, modelos de preguntas y simulacro para Medicina. Solo enlace: su contenido no puede reproducirse.' },
  espol: { titulo: 'Guía del examen de ingreso ESPOL 2026', fuente: 'ESPOL', materia: 'adm', mb: 6.2, url: 'https://www.espol.edu.ec/es/admision/sites/default/files/2026/1P2026/espol_guia_examen_de_ingreso_2026.pdf', desc: 'Otra universidad pública: útil para practicar razonamiento.' },
  curr25: { titulo: 'Currículo priorizado de Bachillerato (2025)', fuente: 'Ministerio de Educación', materia: 'adm', mb: 13, url: `${MIN}/2025/08/Curriculo-Priorizado-Bachillerato.pdf`, desc: 'Destrezas y contenidos oficiales vigentes del bachillerato.' },
  lt_conceptos: { titulo: 'Conceptos en Biología', fuente: 'OpenStax en LibreTexts Español · CC BY 4.0', materia: 'bio', web: true, url: `${LT}/Biologia/Biologia_introductoria_y_general/Libro%3A_Conceptos_en_Biolog%C3%ADa_(OpenStax)`, desc: 'Biología general en línea: célula, genética, evolución, diversidad y ecología.' },
  lt_humana: { titulo: 'Biología Humana (Wakim y Grewal)', fuente: 'LibreTexts Español', materia: 'bio', web: true, url: `${LT}/Biologia/Biologia_Humana/Biolog%C3%ADa_Humana_(Wakim_y_Grewal)`, desc: 'Anatomía y fisiología humana por sistemas.' },
  lt_genetica: { titulo: 'Genética Clásica (Khan Academy)', fuente: 'LibreTexts Español', materia: 'bio', web: true, url: `${LT}/Biologia/Genetica/Gen%C3%A9tica_Cl%C3%A1sica_(Khan_Academy)`, desc: 'Mendel, herencia y problemas resueltos.' },
  lt_vegetal: { titulo: 'Anatomía y Fisiología Vegetal (Bellairs)', fuente: 'LibreTexts Español', materia: 'bio', web: true, url: `${LT}/Biologia/Botanica/Libro%3A_Anatom%C3%ADa_y_Fisiolog%C3%ADa_Vegetal_(Bellairs)`, desc: 'Tejidos, transporte y fisiología de las plantas.' },
  lt_ambiental: { titulo: 'Biología Ambiental (Fisher)', fuente: 'LibreTexts Español', materia: 'bio', web: true, url: `${LT}/Biologia/Ecologia/Biolog%C3%ADa_Ambiental_(Fisher)`, desc: 'Recursos, contaminación y sostenibilidad.' },
  lt_bioquimica: { titulo: 'Bioquímica Libre y Fácil (Ahern y Rajagopal)', fuente: 'LibreTexts Español', materia: 'qui', web: true, url: `${LT}/Biologia/Bioquimica/Libro%3A_Bioqu%C3%ADmica_Libre_y_F%C3%A1cil_(Ahern_y_Rajagopal)`, desc: 'Biomoléculas, enzimas y metabolismo.' },
  lt_organica: { titulo: 'Química Orgánica con énfasis biológico (Soderberg)', fuente: 'LibreTexts Español', materia: 'qui', web: true, url: `${LT}/Quimica/Libro%3A_Qu%C3%ADmica_Org%C3%A1nica_con_%C3%A9nfasis_Biol%C3%B3gico_(Soderberg)`, desc: 'Grupos funcionales y reacciones orgánicas.' },
};
const enlaceLibro = (id, pdf) => { const L = LIBROS[id]; return L ? L.url + (pdf && !L.web ? `#page=${pdf}` : '') : '#'; };

const ESTUDIO_FILES = ['razonamiento-verbal', 'razonamiento-numerico', 'biologia-1', 'biologia-2', 'quimica-1', 'quimica-2', 'matematica', 'ampliaciones', 'examenes',
  'banco-rv', 'banco-bio-1', 'banco-bio-2', 'banco-qui-1', 'banco-qui-2', 'banco-generadores'];
const PREGUNTAS_POR_INTENTO = 15, BANCO_MINIMO = 60;
const normP = p => String(p).toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
function aplicarAmpliaciones(temas) {
  const A = window.ESTUDIO_AMPLIACIONES || {};
  const oficiales = window.ESTUDIO_OFICIALES || [];
  for (const t of temas) {
    if (t._ampliado) continue;
    const a = A[t.id] || {};
    if (a.detallado) t.niveles.detallado += '\n' + a.detallado;
    if (a.muy) t.niveles.muy += '\n' + a.muy;
    if (a.quiz) t.quiz = t.quiz.concat(a.quiz);
    t.quiz = t.quiz.concat(oficiales.filter(q => q.tema === t.id));
    // Banco ampliado: cada entrada es [pregunta, [correcta, distractor…], explicación]; las opciones se mezclan al mostrarlas.
    const yaEsta = new Set(t.quiz.map(q => normP(q.p)));
    for (const [p, o, e] of (window.ESTUDIO_BANCO || {})[t.id] || []) {
      const k = normP(p);
      if (!yaEsta.has(k)) { yaEsta.add(k); t.quiz.push({ p, o, r: 0, e }); }
    }
    t.generadores = (window.ESTUDIO_GENERADORES || {})[t.id] || [];
    t.lecturas = a.lecturas || [];
    t._ampliado = true;
  }
  return temas;
}
const nombreFuente = f => (window.ESTUDIO_FUENTES || {})[f] || f;
let estudioPromise = null;
function loadEstudio() {
  if (!estudioPromise) {
    window.ESTUDIO_TEMAS = window.ESTUDIO_TEMAS || [];
    estudioPromise = Promise.all(ESTUDIO_FILES.map(f => new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = `/estudio/${f}.js?v=2`;
      s.onload = resolve;
      s.onerror = () => reject(new Error('No se pudo cargar el contenido: ' + f));
      document.head.append(s);
    }))).then(() => aplicarAmpliaciones(window.ESTUDIO_TEMAS.sort((a, b) => a.id.localeCompare(b.id)))).catch(e => { estudioPromise = null; throw e; });
  }
  return estudioPromise;
}

const S = { profile: null, progress: new Map(), attempts: [] };
async function loadStudyState() {
  const d = await api('GET', '/api/study');
  S.profile = d.profile; S.attempts = d.attempts;
  S.progress = new Map(d.progress.map(p => [p.topic_id, p]));
}
const temasDe = (temas, m) => temas.filter(t => t.materia === m);
const materiasActivas = () => ORDEN_MATERIAS.filter(m => m !== 'mat' || (S.profile && S.profile.include_math));

// ---------- fechas ----------
const pad2 = n => String(n).padStart(2, '0');
const toISO = d => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const parseISO = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const daysBetween = (a, b) => Math.round((parseISO(toISO(b)) - parseISO(toISO(a))) / 86400000);
const fmtDia = d => d.toLocaleDateString('es', { weekday: 'short', day: 'numeric', month: 'short' });

// ---------- mini markdown (el contenido se escapa antes de formatear) ----------
function mdInline(s) {
  return s
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/==(.+?)==/g, '<mark>$1</mark>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/(^|[\s(¿¡])_([^_\n]+?)_(?=[\s.,;:!?)]|$)/g, '$1<em>$2</em>');
}
function md(src) {
  const out = []; let para = []; const stack = []; let table = null; let callout = null;
  const closePara = () => { if (para.length) { out.push(`<p>${mdInline(para.join(' '))}</p>`); para = []; } };
  const closeLists = () => { while (stack.length) out.push(`</li></${stack.pop()}>`); };
  const closeTable = () => {
    if (!table) return;
    const [head, ...rows] = table;
    out.push(`<div class="md-table"><table><thead><tr>${head.map(c => `<th>${mdInline(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${mdInline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
    table = null;
  };
  const closeCallout = () => { if (callout) { out.push(`<div class="callout ${callout.kind}">${callout.lines.map(mdInline).join('<br>')}</div>`); callout = null; } };
  const closeAll = () => { closePara(); closeLists(); closeTable(); closeCallout(); };
  const item = (depth, tag, text) => {
    closePara(); closeTable(); closeCallout();
    if (stack.length > depth + 1) { while (stack.length > depth + 1) out.push(`</li></${stack.pop()}>`); out.push('</li><li>'); }
    else if (stack.length === depth + 1) {
      if (stack[depth] !== tag) { out.push(`</li></${stack.pop()}>`); stack.push(tag); out.push(`<${tag}><li>`); }
      else out.push('</li><li>');
    } else while (stack.length < depth + 1) { stack.push(tag); out.push(`<${tag}><li>`); }
    out.push(mdInline(text));
  };
  for (const raw of esc(String(src || '').replace(/\r/g, '').trim()).split('\n')) {
    const line = raw.replace(/\s+$/, '');
    let m;
    if (!line.trim()) { closeAll(); continue; }
    if ((m = /^(#{2,4})\s+(.*)$/.exec(line))) { closeAll(); const h = m[1].length + 1; out.push(`<h${h}>${mdInline(m[2])}</h${h}>`); continue; }
    if ((m = /^(\s*)[-•*]\s+(.*)$/.exec(line))) { item(Math.floor(m[1].length / 2), 'ul', m[2]); continue; }
    if ((m = /^(\s*)\d+[.)]\s+(.*)$/.exec(line))) { item(Math.floor(m[1].length / 2), 'ol', m[2]); continue; }
    if ((m = /^&gt;&gt;\s?(.*)$/.exec(line)) || (m = /^&gt;\s?(.*)$/.exec(line))) {
      const kind = line.startsWith('&gt;&gt;') ? 'key' : 'note';
      closePara(); closeLists(); closeTable();
      if (callout && callout.kind !== kind) closeCallout();
      if (!callout) callout = { kind, lines: [] };
      callout.lines.push(m[1]); continue;
    }
    if (line.trim().startsWith('|')) {
      closePara(); closeLists(); closeCallout();
      const cells = line.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
      if (cells.every(c => /^:?-{2,}:?$/.test(c))) continue;
      (table = table || []).push(cells); continue;
    }
    closeTable(); closeCallout();
    if (stack.length && /^\s{2,}/.test(raw)) { out.push(' ' + mdInline(line.trim())); continue; }
    closeLists(); para.push(line.trim());
  }
  closeAll();
  return out.join('');
}

// ---------- cronograma ----------
function buildPlan(profile, temas) {
  const start = parseISO(profile.start_date);
  const exam = profile.exam_date ? parseISO(profile.exam_date) : addDays(start, 60);
  const totalDays = Math.max(1, daysBetween(start, exam));
  const reviewDays = totalDays >= 28 ? 7 : totalDays >= 14 ? 4 : totalDays >= 7 ? 2 : 0;
  const studyDays = Math.max(1, totalDays - reviewDays);
  const perDay = Number(profile.hours_per_day) || 3;

  const colas = {};
  for (const m of materiasActivas()) colas[m] = temasDe(temas, m).slice();
  const patron = ['bio', 'qui', 'rv', 'bio', 'qui', 'rn', 'mat'];
  const orden = [];
  while (Object.values(colas).some(c => c.length)) for (const m of patron) if (colas[m]?.length) orden.push(colas[m].shift());

  const totalHoras = orden.reduce((s, t) => s + MATERIAS[t.materia].horasTema, 0);
  const factor = Math.min(2.5, (studyDays * perDay) / totalHoras);
  const comprimido = factor < 1;

  const dias = Array.from({ length: totalDays }, (_, i) => ({ fecha: addDays(start, i), items: [] }));
  let d = 0, libre = perDay;
  for (const t of orden) {
    let h = MATERIAS[t.materia].horasTema * factor;
    while (h > 0.05) {
      if (d >= studyDays) d = studyDays - 1;
      if (libre <= 0.05 && d < studyDays - 1) { d++; libre = perDay; }
      const toma = d === studyDays - 1 && libre <= 0.05 ? h : Math.min(h, libre);
      dias[d].items.push({ tipo: 'tema', tema: t, horas: toma });
      h -= toma; libre -= toma;
    }
  }
  const partes = {};
  dias.forEach(dia => dia.items.forEach(it => { partes[it.tema.id] = (partes[it.tema.id] || 0) + 1; it.parte = partes[it.tema.id]; }));
  dias.forEach(dia => dia.items.forEach(it => { it.partes = partes[it.tema.id]; }));
  for (let i = 0; i < studyDays; i++) if (!dias[i].items.length) dias[i].items.push({ tipo: 'repaso' });
  for (let i = studyDays; i < totalDays; i++) dias[i].items.push({ tipo: (i - studyDays) % 2 === 0 ? 'simulacro' : 'repaso' });
  return { dias, exam, totalDays, comprimido, studyDays };
}

const temaHecho = id => !!S.progress.get(id)?.completed;
function estadoPlan(plan) {
  const hoy = toISO(new Date());
  let atrasados = 0;
  const vistos = new Set();
  for (const dia of plan.dias) {
    if (toISO(dia.fecha) >= hoy) break;
    for (const it of dia.items) if (it.tipo === 'tema' && !temaHecho(it.tema.id) && !vistos.has(it.tema.id)) { vistos.add(it.tema.id); atrasados++; }
  }
  return { atrasados, hoy: plan.dias.find(dd => toISO(dd.fecha) === hoy) };
}

function puntajeEstimado(temas) {
  let total = 0;
  for (const m of ['rv', 'rn', 'bio', 'qui']) {
    const ts = temasDe(temas, m);
    if (!ts.length) continue;
    const media = ts.reduce((s, t) => s + (S.progress.get(t.id)?.best_score || 0), 0) / ts.length;
    total += (media / 100) * MATERIAS[m].preguntas * MATERIAS[m].pts;
  }
  return Math.round(total);
}

// ---------- utilidades de vista ----------
const barra = (pct, color) => `<div class="bar"><span style="width:${Math.max(0, Math.min(100, pct))}%;background:${color}"></span></div>`;
const nivelDots = n => `<span class="lvl-dots" title="Nivel leído: ${n}/4">${[1, 2, 3, 4].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
const headEstudio = (titulo, back = '#/estudio', extra = '') => `<div class="page-head"><a class="icon-btn" href="${back}" aria-label="Volver">${icon('back')}</a><h1 class="ellipsis">${titulo}</h1><span class="spacer"></span>${extra}</div>`;
function shuffle(a) { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; }

// ---------- router de la sección ----------
views.estudio = async (view, q, parts) => {
  const rid = state.renderId;
  view.innerHTML = `<div class="page-head"><h1>Estudiar</h1></div>${'<div class="card" style="overflow:hidden"><div class="skeleton"></div></div>'}`;
  let temas;
  try { [temas] = await Promise.all([loadEstudio(), loadStudyState()]); }
  catch (e) { if (rid === state.renderId) view.innerHTML = `<div class="card">${emptyState('x', 'No se pudo cargar la sección de estudio', esc(e.message))}</div>`; return; }
  if (rid !== state.renderId) return;
  const [sub, arg] = parts;
  if (sub === 'biblioteca') return renderBiblioteca(view, temas);
  if (sub === 'anatomia') return renderAnatomia(view);
  if (!S.profile || sub === 'perfil') return renderOnboarding(view, !!S.profile);
  if (sub === 'plan') return renderPlan(view, temas);
  if (sub === 'm' && MATERIAS[arg]) return renderMateria(view, temas, arg);
  if (sub === 't' && arg) return renderTema(view, temas, arg, q);
  if (sub === 'quiz' && arg) return renderQuiz(view, temas, arg);
  if (sub === 'oficiales') return renderQuiz(view, temas, 'oficiales', q.get('m'));
  if (sub === 'simulacro') return renderSimulacro(view, temas);
  return renderDashboard(view, temas);
};

// ---------- onboarding: "Soy estudiante" ----------
function renderOnboarding(view, editing) {
  const p = S.profile || {};
  const defExam = toISO(addDays(new Date(), 60));
  let paso = editing ? 2 : 1;
  const draw = () => {
    view.innerHTML = `${editing ? headEstudio('Tu perfil de estudio') : '<div class="page-head"><h1>Estudiar</h1></div>'}
    <div class="card card-pad onboard">
      ${paso === 1 ? `
        <div class="hero-study"><div class="hero-emoji">🎓</div>
          <h2>Prepárate para la evaluación de ingreso a la ULEAM</h2>
          <p class="muted">Temario oficial, explicaciones en 4 niveles, cuestionarios por tema, cronograma y simulacros de 80 preguntas.</p></div>
        <h3 class="section-title">¿Quién eres?</h3>
        <div class="choice-grid">
          <button class="choice" data-role="estudiante"><span class="choice-emoji">🧑‍🎓</span><b>Soy estudiante</b><span class="muted small">Quiero prepararme para el examen de ingreso</span></button>
          <button class="choice" disabled><span class="choice-emoji">👩‍🏫</span><b>Soy docente</b><span class="muted small">Próximamente</span></button>
        </div>` : `
        <h3 class="section-title">¿A qué carrera quieres ingresar?</h3>
        <form id="ob-form">
          <label class="field"><span>Carrera (Campo: Salud y Bienestar)</span>
            <select class="input" name="career">${CARRERAS_SALUD.map(([v, n]) => `<option value="${v}" ${(p.career || 'medicina') === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
          <div class="callout note">Para estas carreras la ULEAM evalúa <b>80 preguntas en 120 minutos</b>: 10 de razonamiento verbal, 10 de razonamiento numérico (11 puntos cada una), 30 de <b>Biología</b> y 30 de <b>Química</b> (13 puntos cada una). Total: 1000 puntos.</div>
          <div class="callout" style="margin-top:8px">Otras carreras (Administración, Ingenierías, Educación…) evalúan otras materias: estarán disponibles próximamente.</div>
          <div class="form-row">
            <label class="field"><span>Fecha de tu examen (aproximada)</span><input class="input" type="date" name="exam_date" value="${esc(p.exam_date || defExam)}" min="${toISO(addDays(new Date(), 1))}"></label>
            <label class="field"><span>Horas de estudio por día</span>
              <select class="input" name="hours_per_day">${[1, 1.5, 2, 3, 4, 5, 6, 8].map(h => `<option value="${h}" ${Number(p.hours_per_day || 3) === h ? 'selected' : ''}>${h} h</option>`).join('')}</select></label>
          </div>
          <label class="check"><input type="checkbox" name="include_math" ${p.include_math === 0 ? '' : 'checked'}> Incluir Matemática como refuerzo (ayuda mucho en razonamiento numérico y en Química)</label>
          ${editing ? `<label class="check"><input type="checkbox" name="reset_plan"> Rehacer el cronograma empezando desde hoy</label>` : ''}
          <div class="row" style="margin-top:16px">${editing ? '' : '<button type="button" class="btn" id="ob-back">Atrás</button>'}<span class="spacer"></span>
            <button class="btn btn-primary" type="submit">${editing ? 'Guardar' : 'Crear mi plan de estudio'}</button></div>
        </form>`}
    </div>`;
    $$('[data-role]', view).forEach(b => b.onclick = () => { paso = 2; draw(); });
    $('#ob-back', view)?.addEventListener('click', () => { paso = 1; draw(); });
    $('#ob-form', view)?.addEventListener('submit', async e => {
      e.preventDefault();
      const f = e.target;
      try {
        await api('PUT', '/api/study/profile', { role: 'estudiante', career: f.career.value, exam_date: f.exam_date.value || null,
          hours_per_day: Number(f.hours_per_day.value), include_math: f.include_math.checked, reset_plan: !!f.reset_plan?.checked });
        toast(editing ? 'Perfil actualizado' : '¡Tu plan de estudio está listo!');
        if (location.hash === '#/estudio') router(); else location.hash = '#/estudio';
      } catch (err) { toast(err.message, 'error'); }
    });
  };
  draw();
}

// ---------- panel principal ----------
function renderDashboard(view, temas) {
  const p = S.profile;
  const plan = buildPlan(p, temas);
  const { atrasados, hoy } = estadoPlan(plan);
  const faltan = daysBetween(new Date(), plan.exam);
  const activos = temas.filter(t => materiasActivas().includes(t.materia));
  const hechos = activos.filter(t => temaHecho(t.id)).length;
  const pctTotal = activos.length ? Math.round((hechos / activos.length) * 100) : 0;
  const estimado = puntajeEstimado(temas);
  const sims = S.attempts.filter(a => a.topic_id === 'simulacro');
  const nombreTema = id => id === 'oficiales' ? '📋 Preguntas de exámenes oficiales' : temas.find(t => t.id === id)?.titulo || id;

  view.innerHTML = `
    <div class="page-head"><h1>Estudiar</h1><span class="spacer"></span><a class="btn btn-sm" href="#/estudio/biblioteca">📚 Biblioteca</a><a class="btn btn-sm" href="#/estudio/perfil">${icon('settings', 'sm')} Perfil</a></div>
    <div class="card study-hero">
      <div><div class="pill-lg">🧑‍🎓 Estudiante · ${esc(nombreCarrera(p.career))}</div>
        <h2>${faltan > 0 ? `Faltan <b>${faltan}</b> días para tu examen` : faltan === 0 ? '¡Hoy es tu examen! 💪' : 'Tu fecha de examen ya pasó'}</h2>
        <div class="muted small">Examen: ${plan.exam.toLocaleDateString('es', { dateStyle: 'long' })} · ${p.hours_per_day} h de estudio al día</div></div>
      <div class="ring" style="--p:${pctTotal}"><span>${pctTotal}%</span><small>avance</small></div>
    </div>
    <div class="stat-grid">
      <div class="card stat"><div class="stat-n">${hechos}/${activos.length}</div><div class="muted small">temas aprobados (≥70%)</div></div>
      <div class="card stat"><div class="stat-n">${estimado}</div><div class="muted small">puntaje estimado /1000</div></div>
      <div class="card stat"><div class="stat-n">${sims.length ? Math.round(sims[0].score) : '—'}</div><div class="muted small">último simulacro /1000</div></div>
    </div>
    ${atrasados ? `<div class="callout key" style="margin:14px 0">Vas <b>${atrasados}</b> ${atrasados === 1 ? 'tema' : 'temas'} por detrás de tu cronograma. ¡Tú puedes ponerte al día!</div>` : ''}
    <div class="card card-pad" style="margin-top:14px">
      <div class="row"><h3 class="section-title" style="margin:0">📅 Plan de hoy</h3><span class="spacer"></span><a class="btn btn-sm" href="#/estudio/plan">Ver cronograma</a></div>
      <div style="margin-top:10px">${hoy ? hoy.items.map(it => planItem(it)).join('') : '<div class="muted">No hay tareas para hoy en tu cronograma.</div>'}</div>
    </div>
    <h3 class="section-title" style="margin:20px 4px 10px">Materias</h3>
    <div class="subject-grid">${materiasActivas().map(m => {
      const ts = temasDe(temas, m), M = MATERIAS[m];
      const ok = ts.filter(t => temaHecho(t.id)).length;
      const tried = ts.filter(t => S.progress.get(t.id)?.attempts);
      const media = tried.length ? Math.round(tried.reduce((s, t) => s + (S.progress.get(t.id).best_score || 0), 0) / tried.length) : null;
      return `<a class="card subject" href="#/estudio/m/${m}" style="--c:${M.color}">
        <div class="subject-emoji">${M.emoji}</div><div class="name">${M.nombre}</div>
        <div class="muted small">${M.refuerzo ? 'No se evalúa en Medicina · apoyo' : `${M.preguntas} preguntas · ${M.preguntas * M.pts} pts`}</div>
        ${barra(ts.length ? (ok / ts.length) * 100 : 0, M.color)}
        <div class="small muted">${ok}/${ts.length} temas${media !== null ? ` · promedio ${media}%` : ''}</div></a>`;
    }).join('')}</div>
    <a class="card card-pad sim-card ana-promo" href="#/estudio/anatomia" style="margin-top:14px">
      <img class="ana-promo-ico" src="/anatomia/logo.svg" alt="" width="56" height="56">
      <div><h3 class="section-title" style="margin:0 0 4px">CORPUS · Atlas 3D del cuerpo humano</h3>
        <div class="muted small">Modelo anatómico real con más de 2.000 piezas: huesos, músculos, órganos, vasos y nervios. Toca cada estructura para ver su ficha completa y lo que más preguntan en el examen.</div></div>
      <span class="btn btn-primary">Explorar</span>
    </a>
    <a class="card card-pad sim-card ana-promo lab-promo" href="#/lab" style="margin-top:14px">
      <div class="ana-promo-ico lab-promo-ico">🧪</div>
      <div><h3 class="section-title" style="margin:0 0 4px">Laboratorio virtual</h3>
        <div class="muted small">Balancea ecuaciones químicas, practica razonamiento numérico con soluciones paso a paso y opera reactores y biorreactores simulados.</div></div>
      <span class="btn btn-primary">Abrir</span>
    </a>
    <div class="card card-pad sim-card" style="margin-top:14px">
      <div><h3 class="section-title" style="margin:0 0 4px">📋 Preguntas de exámenes oficiales</h3>
        <div class="muted small">${(window.ESTUDIO_OFICIALES || []).length} preguntas publicadas por las instituciones: los ejemplos oficiales del instructivo de la ULEAM y un examen de admisión de Biología de la ESPOL.</div></div>
      <a class="btn btn-dark" href="#/estudio/oficiales">Practicar</a>
    </div>
    <div class="card card-pad sim-card" style="margin-top:14px">
      <div><h3 class="section-title" style="margin:0 0 4px">⏱️ Simulacro completo</h3>
        <div class="muted small">80 preguntas como el examen real: 10 verbal, 10 numérico, 30 Biología, 30 Química · 120 minutos · sobre 1000 puntos.</div></div>
      <a class="btn btn-primary" href="#/estudio/simulacro">Empezar</a>
    </div>
    ${S.attempts.length ? `<div class="card card-pad" style="margin-top:14px"><h3 class="section-title">Últimos resultados</h3>
      ${S.attempts.slice(0, 8).map(a => `<div class="row result-row"><span class="ellipsis" style="flex:1">${a.topic_id === 'simulacro' ? '⏱️ Simulacro completo' : esc(nombreTema(a.topic_id))}</span>
        <b style="color:${(a.score / a.total) >= 0.7 ? 'var(--ok)' : 'var(--danger)'}">${a.topic_id === 'simulacro' ? Math.round(a.score) + '/1000' : Math.round((a.score / a.total) * 100) + '%'}</b>
        <span class="muted small" style="width:64px;text-align:right">${timeAgo(a.created_at)}</span></div>`).join('')}</div>` : ''}
    <p class="muted small" style="margin:16px 4px">Contenido elaborado a partir del temario oficial del instructivo de la ULEAM 2026-1 y del currículo de Bachillerato del Ministerio de Educación. Las preguntas son de práctica, con el mismo estilo que los ejemplos oficiales.</p>`;
}

function planItem(it) {
  if (it.tipo === 'repaso') return `<div class="plan-item"><span class="plan-dot" style="background:var(--muted)"></span><div style="flex:1"><b>Repaso</b><div class="muted small">Repite cuestionarios de los temas con menor nota.</div></div></div>`;
  if (it.tipo === 'simulacro') return `<div class="plan-item"><span class="plan-dot" style="background:var(--accent-2)"></span><div style="flex:1"><b>Simulacro completo</b><div class="muted small">80 preguntas · 120 min</div></div><a class="btn btn-sm" href="#/estudio/simulacro">Hacer</a></div>`;
  const t = it.tema, M = MATERIAS[t.materia], done = temaHecho(t.id);
  return `<div class="plan-item ${done ? 'done' : ''}"><span class="plan-dot" style="background:${M.color}"></span>
    <div style="flex:1;min-width:0"><b class="ellipsis" style="display:block">${M.emoji} ${esc(t.titulo)}</b>
      <div class="muted small">${M.nombre} · ${it.horas.toFixed(1).replace('.0', '')} h${it.partes > 1 ? ` · parte ${it.parte} de ${it.partes}` : ''}${done ? ' · ✅ aprobado' : ''}</div></div>
    <a class="btn btn-sm ${done ? '' : 'btn-dark'}" href="#/estudio/t/${t.id}">${done ? 'Repasar' : 'Estudiar'}</a></div>`;
}

// ---------- cronograma ----------
function renderPlan(view, temas) {
  const plan = buildPlan(S.profile, temas);
  const hoy = toISO(new Date());
  const semanas = [];
  plan.dias.forEach((d, i) => { (semanas[Math.floor(i / 7)] ||= []).push(d); });
  view.innerHTML = `${headEstudio('Cronograma')}
    <div class="card card-pad">
      <div class="muted small">Del ${parseISO(S.profile.start_date).toLocaleDateString('es', { dateStyle: 'medium' })} al ${plan.exam.toLocaleDateString('es', { dateStyle: 'medium' })} · ${plan.totalDays} días · ${S.profile.hours_per_day} h/día. La última etapa es de repaso y simulacros.</div>
      ${plan.comprimido ? `<div class="callout key" style="margin-top:10px">Tienes poco tiempo para todo el temario: el plan está comprimido. Si puedes, aumenta las horas diarias en <a href="#/estudio/perfil">tu perfil</a>.</div>` : ''}
    </div>
    ${semanas.map((sem, si) => `<h3 class="section-title" style="margin:18px 4px 8px">Semana ${si + 1}</h3>
      <div class="card">${sem.map(d => `<div class="plan-day ${toISO(d.fecha) === hoy ? 'today' : ''} ${toISO(d.fecha) < hoy ? 'past' : ''}">
        <div class="plan-date">${fmtDia(d.fecha)}${toISO(d.fecha) === hoy ? '<span class="pill">HOY</span>' : ''}</div>
        <div style="flex:1;min-width:0">${d.items.map(planItem).join('')}</div></div>`).join('')}</div>`).join('')}
    <div class="card card-pad" style="margin-top:14px;text-align:center"><b>🎯 Día del examen: ${plan.exam.toLocaleDateString('es', { dateStyle: 'full' })}</b>
      <div class="muted small" style="margin-top:4px">Llega 30 min antes con tu cédula, el comprobante de sede impreso, lápiz, borrador y sacapuntas.</div></div>`;
  $('.plan-day.today', view)?.scrollIntoView({ block: 'center' });
}

// ---------- materia ----------
function renderMateria(view, temas, m) {
  const M = MATERIAS[m], ts = temasDe(temas, m);
  view.innerHTML = `${headEstudio(`${M.emoji} ${M.nombre}`)}
    <div class="card card-pad"><div class="muted">${M.refuerzo ? 'Matemática no es materia del examen para Medicina, pero refuerza el razonamiento numérico y los cálculos de Química.' :
      `En el examen: <b>${M.preguntas} preguntas</b> de ${M.pts} puntos (${M.preguntas * M.pts} pts en total).`}</div>
      ${m === 'bio' ? '<a class="btn btn-sm" href="#/estudio/anatomia" style="margin-top:10px"><img src="/anatomia/logo.svg" alt="" width="18" height="18" style="vertical-align:-4px;margin-right:6px">Abrir CORPUS, el atlas 3D</a>' : ''}</div>
    <div class="card" style="margin-top:14px">${ts.map((t, i) => {
      const pr = S.progress.get(t.id) || {};
      return `<a class="topic-row" href="#/estudio/t/${t.id}">
        <span class="topic-num" style="background:${temaHecho(t.id) ? 'var(--ok)' : M.color}">${temaHecho(t.id) ? '✓' : i + 1}</span>
        <div style="flex:1;min-width:0"><div class="name">${esc(t.titulo)} ${t.importancia === 'alta' ? '<span class="pill hot">🔥 Muy preguntado</span>' : ''}</div>
          <div class="muted small ellipsis">${esc(t.subtemas.join(' · '))}</div>
          <div class="row small muted" style="margin-top:4px;gap:12px">${nivelDots(pr.level_read || 0)}<span>${pr.attempts ? `Mejor nota: <b>${Math.round(pr.best_score)}%</b>` : 'Sin cuestionario'}</span></div></div>
        ${icon('back', 'sm flip')}</a>`;
    }).join('') || emptyState('book', 'Contenido en preparación')}</div>`;
}

// ---------- tema (4 niveles) ----------
function renderTema(view, temas, id, q) {
  const t = temas.find(x => x.id === id);
  if (!t) { view.innerHTML = `<div class="card">${emptyState('x', 'Tema no encontrado')}</div>`; return; }
  const M = MATERIAS[t.materia];
  const ts = temasDe(temas, t.materia), idx = ts.indexOf(t);
  const nivel = Math.min(4, Math.max(1, Number(q.get('n')) || 1));
  const pr = S.progress.get(t.id) || {};
  view.innerHTML = `${headEstudio(esc(t.titulo), `#/estudio/m/${t.materia}`)}
    <div class="card card-pad">
      <div class="row" style="flex-wrap:wrap;gap:8px"><span class="pill-lg" style="background:color-mix(in srgb, ${M.color} 15%, transparent);color:${M.color}">${M.emoji} ${M.nombre} · Tema ${idx + 1}/${ts.length}</span>
        ${t.importancia === 'alta' ? '<span class="pill hot">🔥 Muy preguntado</span>' : ''}${temaHecho(t.id) ? '<span class="pill" style="color:var(--ok)">✅ Aprobado</span>' : ''}</div>
      <div class="chips">${t.subtemas.map(s => `<span class="chip">${esc(s)}</span>`).join('')}</div>
    </div>
    <div class="level-tabs">${NIVELES.map((n, i) => `<a class="level-tab ${nivel === i + 1 ? 'active' : ''}" href="#/estudio/t/${t.id}?n=${i + 1}">
      <span class="lvl-n">${i + 1}</span><span><b>${n.nombre}</b><small>${n.desc}</small></span>${(pr.level_read || 0) >= i + 1 ? '<span class="lvl-ok">✓</span>' : ''}</a>`).join('')}</div>
    <article class="card card-pad md">${md(t.niveles[NIVELES[nivel - 1].key])}</article>
    ${t.lecturas?.length ? `<div class="card card-pad" style="margin-top:14px"><h3 class="section-title" style="margin-bottom:8px">📚 Lee en los libros</h3>
      ${t.lecturas.map(l => { const L = LIBROS[l.libro]; if (!L) return ''; return `<a class="lectura" href="${esc(enlaceLibro(l.libro, l.pdf))}" target="_blank" rel="noopener noreferrer">
        <span class="lectura-ico">${L.web ? '🌐' : '📄'}</span><span style="flex:1;min-width:0"><b>${esc(L.titulo)}</b>${l.paginas ? ` · págs. ${esc(l.paginas)}` : ''}
        <span class="muted small" style="display:block">${esc(l.nota || L.fuente)}</span></span><span class="muted small">${L.web ? 'Leer en línea' : 'Abrir PDF'}</span></a>`; }).join('')}
      <a class="small" href="#/estudio/biblioteca" style="color:var(--accent);font-weight:700;display:inline-block;margin-top:8px">Ver toda la biblioteca →</a></div>` : ''}
    <div class="row tema-nav">
      ${nivel > 1 ? `<a class="btn" href="#/estudio/t/${t.id}?n=${nivel - 1}">← ${NIVELES[nivel - 2].nombre}</a>` : ''}
      <span class="spacer"></span>
      ${nivel < 4 ? `<a class="btn btn-dark" href="#/estudio/t/${t.id}?n=${nivel + 1}">Más detalle: ${NIVELES[nivel].nombre} →</a>` : ''}
    </div>
    <div class="card card-pad sim-card" style="margin-top:14px">
      <div><h3 class="section-title" style="margin:0 0 4px">📝 Cuestionario del tema</h3>
        <div class="muted small">Banco de ${t.generadores.length ? `${Math.max(t.quiz.length, BANCO_MINIMO)}+ preguntas (las numéricas cambian sus datos en cada intento)` : `${t.quiz.length} preguntas`}. Cada intento saca ${PREGUNTAS_POR_INTENTO} al azar, primero las que aún no has visto. Apruebas con 70% o más.${pr.attempts ? ` Mejor nota: <b>${Math.round(pr.best_score)}%</b>.` : ''}</div></div>
      <a class="btn btn-primary" href="#/estudio/quiz/${t.id}">${pr.attempts ? 'Repetir' : 'Empezar'}</a>
    </div>
    <div class="row tema-nav">${idx > 0 ? `<a class="btn btn-ghost" href="#/estudio/t/${ts[idx - 1].id}">← ${esc(ts[idx - 1].titulo)}</a>` : ''}<span class="spacer"></span>
      ${idx < ts.length - 1 ? `<a class="btn btn-ghost" href="#/estudio/t/${ts[idx + 1].id}">${esc(ts[idx + 1].titulo)} →</a>` : ''}</div>`;
  if ((pr.level_read || 0) < nivel) {
    api('POST', '/api/study/progress', { topic_id: t.id, level: nivel }).then(() => {
      S.progress.set(t.id, { ...pr, level_read: nivel });
    }).catch(() => {});
  }
}

// ---------- atlas 3D de anatomía ----------
async function renderAnatomia(view) {
  view.innerHTML = `${headEstudio('<img src="/anatomia/logo.svg" alt="" width="28" height="28" style="vertical-align:-6px;margin-right:8px;border-radius:8px">CORPUS · Atlas 3D')}<div id="ana-root"><div class="card card-pad muted">Cargando el modelo 3D…</div></div>`;
  try {
    document.body.classList.add('ancho');
    const { montar } = await import('/anatomia/visor.js?v=2');
    const root = $('#ana-root', view); if (!root) return;
    window.__anatomia = montar(root);
  } catch (e) {
    $('#ana-root', view).innerHTML = `<div class="card">${emptyState('x', 'No se pudo cargar el atlas 3D', esc(e.message) + ' — tu navegador necesita WebGL.')}</div>`;
  }
}

// ---------- biblioteca ----------
function renderBiblioteca(view, temas) {
  const grupos = [['bio', '🧬 Biología'], ['qui', '⚗️ Química'], ['mat', '📐 Matemática'], ['adm', '🎓 Admisión y razonamiento']];
  const usadoEn = id => temas.filter(t => t.lecturas?.some(l => l.libro === id)).map(t => t.titulo);
  view.innerHTML = `${headEstudio('📚 Biblioteca', S.profile ? '#/estudio' : '#/estudio')}
    <div class="callout note">Libros y guías <b>oficiales y gratuitos</b> del Ministerio de Educación del Ecuador, de la ULEAM y de otras universidades públicas, más libros universitarios de <b>licencia abierta</b> (OpenStax y LibreTexts). Cada tema de estudio indica en qué libro y en qué páginas profundizar. Los enlaces se abren directamente en la fuente oficial.</div>
    <div class="callout key" style="margin-top:8px">El temario de Biología de la ULEAM sigue <b>exactamente</b> las unidades de los textos <b>Biología 1, 2 y 3 BGU</b> del Ministerio: son tu libro base.</div>
    ${grupos.map(([g, nombre]) => `<h3 class="section-title" style="margin:20px 4px 10px">${nombre}</h3><div class="card">${Object.entries(LIBROS).filter(([, L]) => L.materia === g).map(([id, L]) => {
      const usos = usadoEn(id);
      return `<a class="libro" href="${esc(L.url)}" target="_blank" rel="noopener noreferrer">
        <span class="libro-ico">${L.web ? '🌐' : '📄'}</span>
        <div style="flex:1;min-width:0"><div class="name">${esc(L.titulo)}</div><div class="muted small">${esc(L.fuente)}${L.mb ? ` · PDF ${L.mb} MB` : ' · lectura en línea'}</div>
          <div class="small" style="margin-top:4px">${esc(L.desc)}</div>
          ${usos.length ? `<div class="chips">${usos.slice(0, 6).map(u => `<span class="chip">${esc(u)}</span>`).join('')}${usos.length > 6 ? `<span class="chip">+${usos.length - 6}</span>` : ''}</div>` : ''}</div>
        <span class="btn btn-sm">${L.web ? 'Leer' : 'Abrir'}</span></a>`;
    }).join('')}</div>`).join('')}
    <p class="muted small" style="margin:16px 4px">No se incluyen copias de libros con derechos de autor ni "preguntas filtradas": el instructivo de la ULEAM prohíbe usar material del examen.</p>`;
}

// ---------- preguntas (cuestionario y simulacro) ----------
function prepararPregunta(qq, materia) {
  // Las preguntas oficiales conservan el orden de opciones del original; Verdadero/Falso tampoco se mezcla.
  const orden = qq.fuente || qq.o.length < 3 ? qq.o.map((_, i) => i) : shuffle(qq.o.map((_, i) => i));
  return { p: qq.p, o: orden.map(i => qq.o[i]), r: orden.indexOf(qq.r), e: qq.e, materia, fuente: qq.fuente };
}
function preguntaHtml(pq, i) {
  return `<div class="q card card-pad" data-q="${i}">
    ${pq.fuente ? `<div class="q-fuente">📋 ${esc(nombreFuente(pq.fuente))}</div>` : ''}
    <div class="q-head"><span class="q-num">${i + 1}</span><div class="q-text">${md(pq.p)}</div></div>
    <div class="q-opts">${pq.o.map((o, j) => `<label class="q-opt"><input type="radio" name="q${i}" value="${j}"><span class="q-letter">${'abcde'[j]}</span><span>${mdInline(esc(o))}</span></label>`).join('')}</div>
    <div class="q-exp" hidden></div></div>`;
}
function corregir(root, preguntas) {
  let ok = 0;
  const res = preguntas.map((pq, i) => {
    const box = $(`[data-q="${i}"]`, root);
    const sel = $(`input[name="q${i}"]:checked`, box);
    const v = sel ? Number(sel.value) : -1;
    const bien = v === pq.r;
    if (bien) ok++;
    box.classList.add(bien ? 'right' : 'wrong');
    $$('.q-opt', box).forEach((lab, j) => { lab.classList.toggle('is-right', j === pq.r); lab.classList.toggle('is-wrong', j === v && !bien); $('input', lab).disabled = true; });
    const exp = $('.q-exp', box);
    exp.hidden = false;
    exp.innerHTML = `<b>${bien ? '✅ Correcto' : v < 0 ? '⚪ Sin responder' : '❌ Incorrecto'}</b> · Respuesta: <b>${'abcde'[pq.r]}) ${mdInline(esc(pq.o[pq.r]))}</b>${pq.e ? `<div style="margin-top:6px">${md(pq.e)}</div>` : ''}`;
    return bien;
  });
  return { ok, res };
}

// Banco del tema: preguntas fijas + variantes recién generadas (datos al azar) en los temas numéricos.
function bancoCompleto(t, porGenerador) {
  const gens = t.generadores || [];
  if (!gens.length) return t.quiz;
  const banco = t.quiz.slice(), vistas = new Set(banco.map(q => normP(q.p)));
  const meta = porGenerador ? banco.length + gens.length * porGenerador : Math.max(BANCO_MINIMO, banco.length + gens.length * 3);
  for (let i = 0; banco.length < meta && i < meta * 8; i++) {
    let q;
    try { q = gens[i % gens.length](); } catch { continue; }
    if (!q || q.o.length < 4 || new Set(q.o.map(String)).size !== q.o.length) continue;
    const k = normP(q.p);
    if (vistas.has(k)) continue;
    vistas.add(k);
    banco.push({ p: q.p, o: q.o.map(String), r: 0, e: q.e, _gen: true });
  }
  return banco;
}
// Preguntas de un intento: primero las fijas que el estudiante aún no ha visto en este tema (se recuerda en el navegador);
// cuando se agotan, el ciclo vuelve a empezar por las vistas hace más tiempo. En temas numéricos, la mitad son variantes nuevas.
function elegirPreguntas(t) {
  const N = PREGUNTAS_POR_INTENTO, banco = bancoCompleto(t), clave = `quiz-vistas-${t.id}`;
  const fijas = banco.filter(q => !q._gen), gen = shuffle(banco.filter(q => q._gen));
  let vistas = [];
  try { vistas = JSON.parse(localStorage.getItem(clave) || '[]'); } catch {}
  const setV = new Set(vistas);
  // Con generadores, las fijas rotan (≈ un tercio por intento, máximo la mitad) y el resto son variantes nuevas.
  const nFijas = gen.length ? Math.min(Math.ceil(fijas.length / 3), Math.round(N / 2)) : Math.min(fijas.length, N);
  let elegidas = shuffle(fijas.filter(q => !setV.has(normP(q.p)))).slice(0, nFijas);
  if (elegidas.length < nFijas) {
    const orden = new Map(vistas.map((k, i) => [k, i]));
    const antiguas = fijas.filter(q => setV.has(normP(q.p))).sort((a, b) => orden.get(normP(a.p)) - orden.get(normP(b.p)));
    elegidas = elegidas.concat(antiguas.slice(0, nFijas - elegidas.length));
    vistas = [];
  }
  elegidas = elegidas.concat(gen.slice(0, N - elegidas.length));
  const claves = [...new Set(vistas.concat(elegidas.filter(q => !q._gen).map(q => normP(q.p))))];
  try { localStorage.setItem(clave, JSON.stringify(claves)); } catch {}
  return shuffle(elegidas);
}

function renderQuiz(view, temas, id, filtroMateria) {
  let t = temas.find(x => x.id === id);
  if (id === 'oficiales') {
    const materiaDe = q => q.tema.split('-')[0];
    const todas = (window.ESTUDIO_OFICIALES || []).filter(q => !filtroMateria || materiaDe(q) === filtroMateria);
    t = { id: 'oficiales', titulo: 'Preguntas de exámenes oficiales', materia: null, quiz: todas.map(q => ({ ...q, _m: materiaDe(q) })) };
  }
  if (!t) { view.innerHTML = `<div class="card">${emptyState('x', 'Tema no encontrado')}</div>`; return; }
  const M = MATERIAS[t.materia];
  const preguntas = (id === 'oficiales' ? shuffle(t.quiz) : elegirPreguntas(t)).map(qq => prepararPregunta(qq, qq._m || t.materia));
  const filtros = id === 'oficiales' ? `<div class="tabs" style="display:inline-flex;margin-bottom:12px;flex-wrap:wrap">${[['', 'Todas'], ['rv', '📖 Verbal'], ['rn', '🔢 Numérico'], ['bio', '🧬 Biología'], ['qui', '⚗️ Química']].map(([k, l]) =>
    `<a class="tab ${(filtroMateria || '') === k ? 'active' : ''}" href="#/estudio/oficiales${k ? '?m=' + k : ''}">${l}</a>`).join('')}</div>` : '';
  view.innerHTML = `${headEstudio(`📝 ${esc(t.titulo)}`, id === 'oficiales' ? '#/estudio' : `#/estudio/t/${t.id}`)}
    ${filtros}
    <div class="callout note" style="margin-bottom:14px">${M ? `${M.emoji} ${M.nombre} · ${preguntas.length} preguntas · Necesitas 70% para aprobar el tema.` :
      `${preguntas.length} preguntas tomadas de documentos oficiales: los <b>ejemplos del instructivo de la ULEAM</b> (versiones 2024-2026) y el <b>examen de admisión de Biología de la ESPOL (2011)</b>, publicado en su repositorio. Las explicaciones son de Ondas. No se usan "preguntas filtradas": el instructivo de la ULEAM lo prohíbe.`}</div>
    <form id="quiz-form">${preguntas.map(preguntaHtml).join('')}
      <div class="card card-pad sticky-submit"><span class="muted small" id="quiz-count">0/${preguntas.length} respondidas</span><span class="spacer"></span><button class="btn btn-primary" type="submit">Calificar</button></div>
    </form><div id="quiz-result"></div>`;
  const form = $('#quiz-form', view);
  form.addEventListener('change', () => { $('#quiz-count', view).textContent = `${$$('input:checked', form).length}/${preguntas.length} respondidas`; });
  form.onsubmit = async e => {
    e.preventDefault();
    const respondidas = $$('input:checked', form).length;
    if (respondidas < preguntas.length && !confirm(`Te faltan ${preguntas.length - respondidas} preguntas. ¿Calificar de todos modos?`)) return;
    const { ok } = corregir(form, preguntas);
    $('.sticky-submit', form).remove();
    const pct = Math.round((ok / preguntas.length) * 100);
    const ts = t.materia ? temasDe(temas, t.materia) : [], next = ts[ts.indexOf(t) + 1];
    $('#quiz-result', view).innerHTML = `<div class="card card-pad result-card ${pct >= 70 ? 'pass' : 'fail'}">
      <div class="result-big">${pct}%</div><div><b>${ok} de ${preguntas.length} correctas</b> · ${!t.materia ? (pct >= 70 ? '¡Muy bien! 🎉' : 'Revisa abajo la explicación de cada pregunta y repasa esos temas.') : pct >= 70 ? '¡Tema aprobado! 🎉' : 'Aún no apruebas: repasa el nivel detallado y vuelve a intentarlo.'}</div>
      <div class="row" style="margin-top:12px;justify-content:center;flex-wrap:wrap">${t.materia ? `<a class="btn" href="#/estudio/t/${t.id}?n=3">Repasar tema</a>` : ''}
        <button class="btn" id="quiz-retry">Repetir cuestionario</button>${next ? `<a class="btn btn-primary" href="#/estudio/t/${next.id}">Siguiente tema →</a>` : `<a class="btn btn-primary" href="#/estudio">Volver al panel</a>`}</div></div>`;
    $('#quiz-retry', view).onclick = () => router();
    $('#quiz-result', view).scrollIntoView({ behavior: 'smooth', block: 'center' });
    try { await api('POST', '/api/study/attempt', { topic_id: t.id, score: ok, total: preguntas.length }); } catch (err) { toast(err.message, 'error'); }
  };
}

// ---------- simulacro de 80 preguntas ----------
function renderSimulacro(view, temas) {
  const secciones = [['rv', 10], ['rn', 10], ['bio', 30], ['qui', 30]];
  let preguntas = [];
  for (const [m, n] of secciones) {
    const banco = temasDe(temas, m).flatMap(t => bancoCompleto(t, 2));
    preguntas = preguntas.concat(shuffle(banco).slice(0, n).map(qq => prepararPregunta(qq, m)));
  }
  view.innerHTML = `${headEstudio('⏱️ Simulacro completo')}
    <div class="card card-pad">
      <h3 class="section-title">Instrucciones</h3>
      <ul class="clean-list"><li>${preguntas.length} preguntas: ${secciones.map(([m, n]) => `${Math.min(n, temasDe(temas, m).flatMap(t => t.quiz).length)} de ${MATERIAS[m].nombre}`).join(', ')}.</li>
        <li>Tienes <b>120 minutos</b>. Puedes moverte libremente entre preguntas, como en el examen real.</li>
        <li>Puntaje: razonamiento 11 pts y conocimientos 13 pts por respuesta correcta (sobre 1000).</li>
        <li>En el examen real no se permite calculadora: practica sin ella.</li></ul>
      <button class="btn btn-primary" id="sim-start" style="margin-top:10px">Comenzar ahora</button>
    </div>`;
  $('#sim-start', view).onclick = () => {
    const fin = Date.now() + 120 * 60 * 1000;
    let enviado = false;
    view.innerHTML = `<div class="sim-bar card"><b id="sim-time">120:00</b><span class="muted small" id="sim-count">0/${preguntas.length}</span><span class="spacer"></span><button class="btn btn-primary btn-sm" id="sim-end">Finalizar</button></div>
      <form id="sim-form">${secciones.map(([m]) => {
        const items = preguntas.map((pq, i) => [pq, i]).filter(([pq]) => pq.materia === m);
        return items.length ? `<h3 class="section-title" style="margin:18px 4px 10px">${MATERIAS[m].emoji} ${MATERIAS[m].nombre}</h3>${items.map(([pq, i]) => preguntaHtml(pq, i)).join('')}` : '';
      }).join('')}</form><div id="sim-result"></div>`;
    const form = $('#sim-form', view);
    form.addEventListener('change', () => { $('#sim-count', view).textContent = `${$$('input:checked', form).length}/${preguntas.length}`; });
    const terminar = async auto => {
      if (enviado) return;
      if (!auto && !confirm('¿Terminar el simulacro y ver tu puntaje?')) return;
      enviado = true; clearInterval(state.chatTimer);
      const { res } = corregir(form, preguntas);
      const det = {};
      preguntas.forEach((pq, i) => { const d = det[pq.materia] ||= { ok: 0, total: 0 }; d.total++; if (res[i]) d.ok++; });
      const puntos = Object.entries(det).reduce((s, [m, d]) => s + d.ok * MATERIAS[m].pts, 0);
      $('.sim-bar', view).innerHTML = `<b>Resultado: ${puntos}/1000</b><span class="spacer"></span><a class="btn btn-sm" href="#/estudio">Volver al panel</a>`;
      $('#sim-result', view).innerHTML = '';
      form.insertAdjacentHTML('beforebegin', `<div class="card card-pad result-card ${puntos >= 700 ? 'pass' : 'fail'}">
        <div class="result-big">${puntos}<small>/1000</small></div>${auto ? '<div class="muted">Se acabó el tiempo.</div>' : ''}
        <div class="sim-breakdown">${Object.entries(det).map(([m, d]) => `<div><span>${MATERIAS[m].emoji} ${MATERIAS[m].nombre}</span><b>${d.ok}/${d.total}</b>${barra((d.ok / d.total) * 100, MATERIAS[m].color)}</div>`).join('')}</div>
        <div class="muted small" style="margin-top:8px">Medicina suele ser de las carreras más competidas: apunta lo más alto posible. Revisa abajo cada pregunta con su explicación.</div></div>`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      try { await api('POST', '/api/study/attempt', { topic_id: 'simulacro', score: puntos, total: 1000, detail: det }); } catch (err) { toast(err.message, 'error'); }
    };
    $('#sim-end', view).onclick = () => terminar(false);
    const tick = () => {
      const ms = Math.max(0, fin - Date.now());
      const el = $('#sim-time'); if (!el) return clearInterval(state.chatTimer);
      el.textContent = `${pad2(Math.floor(ms / 60000))}:${pad2(Math.floor((ms % 60000) / 1000))}`;
      el.classList.toggle('low', ms < 10 * 60000);
      if (ms <= 0) terminar(true);
    };
    clearInterval(state.chatTimer);
    state.chatTimer = setInterval(tick, 1000); tick();
  };
}
