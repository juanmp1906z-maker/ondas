// Fuentes de noticias de la cuenta oficial ONDAS: feeds RSS públicos de los propios medios
// (enlace real al artículo + imagen de portada que el medio publica para las vistas previas).
'use strict';

const UA = 'Mozilla/5.0 (compatible; OndasNoticias/1.0; +https://ondasec.duckdns.org)';
const ENTIDADES = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ', hellip: '…', ndash: '–', mdash: '—', laquo: '«', raquo: '»',
  ldquo: '“', rdquo: '”', lsquo: '‘', rsquo: '’', aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú', ntilde: 'ñ',
  Aacute: 'Á', Eacute: 'É', Iacute: 'Í', Oacute: 'Ó', Uacute: 'Ú', Ntilde: 'Ñ', uuml: 'ü', iexcl: '¡', iquest: '¿' };
const decodificar = s => String(s || '')
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
  .replace(/&([a-z]+);/gi, (m, n) => ENTIDADES[n] ?? m);
const sinHtml = s => decodificar(s).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

// Temas que rota la cuenta oficial. "filtro" (opcional) se aplica a título + resumen.
const LOCAL = /portoviejo|manab[ií]|manta\b|chone|jipijapa|montecristi|bah[ií]a de car[aá]quez|el carmen|rocafuerte|jaramij[oó]|pedernales|tosagua|calceta|santa ana|24 de mayo|paj[aá]n|sucre/i;
// Política: se busca en el titular para no confundir avisos de autoridades (lluvias, tránsito) con política.
const POLITICA = /alcalde|alcaldesa|alcald[ií]a|prefect[oa]|prefectura|concejal|concejo (?:municipal|cantonal)|asamble[ií]sta|asamblea nacional|gobernador|gobernaci[oó]n|elecci[oó]n|electoral|candidat|\bcne\b|consejo provincial|ordenanza|juicio pol[ií]tico|fiscalizaci[oó]n|pol[ií]tic[oa]s?\b|partido pol[ií]tico|revoluci[oó]n ciudadana|\badn\b|consulta popular|refer[eé]ndum|ministr[oa]|presidente noboa|noboa/i;
const DIARIO = 'https://www.eldiario.ec/feed/';
const NACIONALES = ['https://www.eluniverso.com/arc/outboundfeeds/rss/?outputType=xml', 'https://elcomercio.com/feed/'];
const titular = n => n.title;
const ANIME = ['https://ramenparados.com/feed/', 'https://www.animenewsnetwork.com/all/rss.xml?ann-edition=w'];
// Educación superior: sitios oficiales de universidades públicas y del ente rector, más medios filtrados por universidad.
const U_MANABI = /\buleam\b|eloy alfaro de manab|\butm\b|t[eé]cnica de manab[ií]|\bunesum\b|sur de manab[ií]/i;
const ADMISION = /admisi[oó]n|cupos?\b|postulaci|inscripci|examen de (?:ingreso|acceso|admisi)|ingreso|nivelaci[oó]n|matr[ií]cula|becas?\b|carreras?\b|convocatoria|aspirantes|bachiller|transformar|senescyt|educaci[oó]n superior|universidad/i;
const U_ARGENTINA = /\buba\b|universidad de buenos aires|\bunlp\b|universidad nacional de la plata|\bcbc\b|universidad nacional|universidades? p[uú]blicas?|ingreso|inscripci|extranjer|becas?\b|carreras?\b|\bunc\b|\butn\b/i;
const EDU_EC = ['https://www.espol.edu.ec/es/rss.xml', 'https://www.epn.edu.ec/feed/', 'https://www.ug.edu.ec/feed/', 'https://www.utn.edu.ec/feed/',
  'https://www.unesum.edu.ec/feed/', 'https://www.senescyt.gob.ec/feed/'];
const EDU_AR = ['https://unlp.edu.ar/feed/', 'https://www.unc.edu.ar/rss.xml'];
// Ciencia (sección con clave de IA propia): ingeniería, biotecnología y descubrimientos médicos.
const ELPAIS_CIENCIA = 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/ciencia/portada';
const GIZMODO = 'https://es.gizmodo.com/rss', MUY = 'https://www.muyinteresante.com/feed/', BBC = 'https://feeds.bbci.co.uk/mundo/rss.xml';
const SD = s => `https://www.sciencedaily.com/rss/${s}.xml`;
const INGENIERIA = /ingenier|robot|cohete|sat[eé]lite|motor|bater[ií]a|energ[ií]a|nuclear|fusi[oó]n|solar|e[oó]lic|puente|construcci|t[uú]nel|rascacielos|chip|semiconductor|material|aeron[aá]ut|avi[oó]n|dron|veh[ií]culo|tren|f[aá]brica|impresi[oó]n 3d|nanotec/i;
const BIOTEC = /biotecn|gen[eé]tic|\bgenes?\b|genoma|\badn\b|\barn\b|crispr|c[eé]lulas? madre|c[eé]lula|prote[ií]na|bacteria|microbio|enzima|clon|transg[eé]nic|vacuna|biolog[ií]a sint|organoide/i;
const MEDICINA = /m[eé]dic|c[aá]ncer|tumor|tratamiento|terapia|f[aá]rmaco|medicamento|enfermedad|alzh[eé]imer|diabetes|coraz[oó]n|cerebro|virus|infecci|vacuna|cirug|trasplante|ensayo cl[ií]nico|descubr|hallazgo|estudio|pacientes/i;
const TEMAS = [
  { k: 'portoviejo', nombre: 'Portoviejo', feeds: [DIARIO], filtro: (t, n) => /portoviejo/i.test(t) && !POLITICA.test(titular(n)), tags: '#Portoviejo #Manabí', h: 72 },
  { k: 'tecnologia', nombre: 'tecnología', feeds: ['https://www.xataka.com/feedburner.xml'], tags: '#Tecnología', h: 48 },
  { k: 'anime', nombre: 'anime', feeds: ANIME, tags: '#Anime', h: 96, ingles: true },
  { k: 'politica-manabi', nombre: 'política en Portoviejo y Manabí', feeds: [DIARIO, ...NACIONALES], filtro: (t, n) => POLITICA.test(titular(n)) && LOCAL.test(t), tags: '#PolíticaManabí #Manabí', h: 120, politica: true },
  { k: 'edu-manabi', nombre: 'universidades de Manabí (ULEAM, UTM, UNESUM) y su admisión', feeds: [DIARIO, ...NACIONALES, 'https://www.unesum.edu.ec/feed/'],
    filtro: t => U_MANABI.test(t), tags: '#ULEAM #UTM #Universidad', h: 240, edu: true },
  { k: 'ecuador', nombre: 'Ecuador', feeds: NACIONALES, tags: '#Ecuador', h: 24 },
  { k: 'edu-argentina', nombre: 'universidades públicas de Argentina (UBA, UNLP y otras) e ingreso de estudiantes extranjeros', 
    feeds: [...EDU_AR, 'https://www.infobae.com/arc/outboundfeeds/rss/category/educacion/', 'https://www.clarin.com/rss/sociedad/'],
    filtro: (t, n) => EDU_AR.some(f => n.feed === f) || U_ARGENTINA.test(n.title), tags: '#UBA #UNLP #EstudiarEnArgentina', h: 240, edu: true },
  { k: 'geek', nombre: 'videojuegos y mundo geek', feeds: ['https://www.3djuegos.com/feedburner.xml'], tags: '#Geek #Videojuegos', h: 72 },
  { k: 'manabi', nombre: 'Manabí', feeds: [DIARIO], filtro: (t, n) => LOCAL.test(t) && !/portoviejo/i.test(t) && !POLITICA.test(titular(n)), tags: '#Manabí #Ecuador', h: 72 },
  { k: 'cultura-pop', nombre: 'cultura pop: cine, series y cómics', feeds: ['https://www.cinemascomics.com/feed/'], tags: '#CulturaPop #Cine', h: 72 },
  { k: 'ingenieria', nombre: 'ingeniería: avances, inventos y grandes obras', feeds: ['https://www.interestingengineering.com/feed', SD('top/technology'), 'https://hipertextual.com/feed', GIZMODO],
    filtro: (t, n) => /interestingengineering|sciencedaily/.test(n.feed) || INGENIERIA.test(n.title), tags: '#Ingeniería #Ciencia', h: 120, sci: true },
  { k: 'medicina', nombre: 'medicina: descubrimientos y avances', feeds: [SD('health_medicine'), ELPAIS_CIENCIA, 'https://www.infobae.com/arc/outboundfeeds/rss/category/salud/', BBC],
    filtro: (t, n) => /sciencedaily/.test(n.feed) || MEDICINA.test(n.title), tags: '#Medicina #Ciencia', h: 120, sci: true },
  { k: 'manga', nombre: 'manga e isekai', feeds: ANIME, filtro: t => /manga|isekai|light novel|novela ligera|shonen|shōnen|webtoon/i.test(t), tags: '#Manga #Anime', h: 168, ingles: true },
  { k: 'edu-ecuador', nombre: 'universidades públicas de Ecuador: admisión, cupos, becas y carreras', feeds: [...EDU_EC, ...NACIONALES],
    filtro: (t, n) => EDU_EC.includes(n.feed) ? ADMISION.test(t) : (ADMISION.test(n.title) && /universidad|senescyt|admisi|cupo|bachiller/i.test(n.title)),
    tags: '#Universidad #AdmisiónEcuador', h: 240, edu: true },
  { k: 'biotecnologia', nombre: 'biotecnología y genética', feeds: [SD('plants_animals/biotechnology'), ELPAIS_CIENCIA, GIZMODO, MUY, 'https://www.xatakaciencia.com/feedburner.xml'],
    filtro: (t, n) => /sciencedaily/.test(n.feed) || BIOTEC.test(n.title), tags: '#Biotecnología #Ciencia', h: 168, sci: true },
  { k: 'ciencia', nombre: 'descubrimientos científicos', feeds: ['https://www.newscientist.com/feed/home/', 'https://www.xatakaciencia.com/feedburner.xml', MUY, ELPAIS_CIENCIA],
    tags: '#Ciencia #Descubrimientos', h: 96, sci: true },
  { k: 'politica-portoviejo', nombre: 'política en Portoviejo', feeds: [DIARIO, ...NACIONALES], filtro: (t, n) => POLITICA.test(titular(n)) && /portoviejo/i.test(t), tags: '#Portoviejo #PolíticaLocal', h: 168, politica: true },
  { k: 'ia', nombre: 'inteligencia artificial', feeds: ['https://www.xataka.com/feedburner.xml'], filtro: t => /\bIA\b|inteligencia artificial|chatgpt|openai|gemini|claude|anthropic|copilot|\bLLM\b/i.test(t), tags: '#IA #Tecnología', h: 96 },
];

async function traer(url, { ms = 12000, max = 3 * 1024 * 1024, aceptar } = {}) {
  const ac = new AbortController(), to = setTimeout(() => ac.abort(), ms);
  try {
    const r = await fetch(url, { signal: ac.signal, redirect: 'follow', headers: { 'user-agent': UA, accept: aceptar || '*/*' } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const largo = Number(r.headers.get('content-length') || 0);
    if (largo > max) throw new Error('demasiado grande');
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length > max) throw new Error('demasiado grande');
    return { buf, tipo: (r.headers.get('content-type') || '').toLowerCase(), url: r.url };
  } finally { clearTimeout(to); }
}

const cacheFeeds = new Map();
async function leerFeed(url) {
  const hit = cacheFeeds.get(url);
  if (hit && Date.now() - hit.t < 10 * 60e3) return hit.items;
  try {
    const { buf } = await traer(url, { aceptar: 'application/rss+xml, application/xml, text/xml' });
    const xml = buf.toString('utf8');
    const canal = sinHtml((/<channel>[\s\S]*?<title>([\s\S]*?)<\/title>/.exec(xml) || [])[1]).replace(/\s*[-–|].*$/, '') || new URL(url).hostname.replace(/^www\./, '');
    const items = [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/g)].map(([, x]) => {
      const tag = t => (new RegExp(`<${t}\\b[^>]*>([\\s\\S]*?)</${t}>`, 'i').exec(x) || [])[1] || '';
      const atr = re => (re.exec(x) || [])[1];
      const html = decodificar(tag('content:encoded') || tag('description'));
      const imagen = atr(/<media:content[^>]+url=["']([^"']+)["'][^>]*(?:medium=["']image|type=["']image)/i)
        || atr(/<media:content[^>]+(?:medium=["']image["']|type=["']image[^"']*["'])[^>]+url=["']([^"']+)/i)
        || atr(/<media:thumbnail[^>]+url=["']([^"']+)/i)
        || atr(/<enclosure[^>]+type=["']image[^"']*["'][^>]+url=["']([^"']+)/i)
        || atr(/<enclosure[^>]+url=["']([^"']+\.(?:jpe?g|png|webp)[^"']*)/i)
        || (/<img[^>]+src=["']([^"']+)/i.exec(html) || [])[1];
      const link = sinHtml(tag('link')) || atr(/<link[^>]+href=["']([^"']+)/i) || '';
      return { title: sinHtml(tag('title')), url: link.trim(), summary: sinHtml(html).slice(0, 600), date: sinHtml(tag('pubDate') || tag('dc:date')),
        source: canal, image: imagen ? decodificar(imagen).trim() : null };
    }).filter(i => i.title && /^https?:\/\//.test(i.url));
    cacheFeeds.set(url, { t: Date.now(), items });
    return items;
  } catch { return hit ? hit.items : []; }
}

// Imagen de portada que el propio medio declara para vistas previas (og:image / twitter:image).
async function imagenDeArticulo(url) {
  try {
    const { buf } = await traer(url, { ms: 10000, max: 2 * 1024 * 1024, aceptar: 'text/html' });
    const html = buf.toString('utf8', 0, Math.min(buf.length, 400000));
    for (const p of ['og:image:secure_url', 'og:image', 'twitter:image', 'twitter:image:src']) {
      const esc = p.replace(/:/g, '\\:');
      const m = new RegExp(`<meta[^>]+(?:property|name)=["']${esc}["'][^>]+content=["']([^"']+)`, 'i').exec(html)
        || new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${esc}["']`, 'i').exec(html);
      if (m) return new URL(decodificar(m[1]).trim(), url).href;
    }
  } catch {}
  return null;
}

// Descarga la imagen (para guardarla en Ondas y no depender del enlace del medio). Devuelve { buf, mime } o null.
async function descargarImagen(url) {
  if (!url || !/^https?:\/\//.test(url)) return null;
  try {
    const { buf, tipo } = await traer(url, { ms: 15000, max: 4 * 1024 * 1024, aceptar: 'image/webp,image/png,image/jpeg,image/gif;q=0.8' });
    if (tipo && !tipo.startsWith('image/') && !tipo.includes('octet-stream')) return null;
    const firma = buf.subarray(0, 12).toString('hex');
    const real = firma.startsWith('89504e47') ? 'image/png' : firma.startsWith('ffd8ff') ? 'image/jpeg'
      : firma.startsWith('47494638') ? 'image/gif' : (firma.startsWith('52494646') && buf.subarray(8, 12).toString() === 'WEBP') ? 'image/webp' : null;
    if (!real || buf.length < 8000) return null; // descarta íconos, píxeles de seguimiento y formatos no admitidos
    return { buf, mime: real };
  } catch { return null; }
}

// Candidatas recientes de un tema, de todos sus feeds, de la más nueva a la más vieja.
async function candidatas(tema) {
  const listas = await Promise.all(tema.feeds.map(async f => (await leerFeed(f)).map(n => ({ ...n, feed: f }))));
  const vistos = new Set();
  return listas.flat()
    .filter(n => !tema.filtro || tema.filtro(`${n.title} ${n.summary}`, n))
    .filter(n => { const k = n.url.split('?')[0]; if (vistos.has(k)) return false; vistos.add(k); return true; })
    .map(n => ({ ...n, ts: Date.parse(n.date) || 0 }))
    .sort((a, b) => b.ts - a.ts);
}

module.exports = { TEMAS, leerFeed, candidatas, imagenDeArticulo, descargarImagen };
