// Mundial Ondas · divisiones en línea. Solo reglas: cuántos puntos vale cada partido y cuándo se da por bueno un resultado.
// Lo que toca la base de datos está en server.js. Se prueba con herramientas/probar-divisiones.mjs
'use strict';

const DIVISIONES = [
  { n: 'Orilla', desde: 0, c: '#9db2d1' },
  { n: 'Marea', desde: 200, c: '#35c9ae' },
  { n: 'Oleaje', desde: 400, c: '#4a9dff' },
  { n: 'Rompiente', desde: 650, c: '#a77bff' },
  { n: 'Tormenta', desde: 950, c: '#ff7d4d' },
  { n: 'Gran Onda', desde: 1300, c: '#ffd45e' },
];
const INICIO = 100; // puntos con los que empieza todo el mundo: así ya en el primer partido se puede ganar o perder algo
const division = puntos => { let i = 0; while (i + 1 < DIVISIONES.length && puntos >= DIVISIONES[i + 1].desde) i++; return i; };

// Puntos que se mueven. r: 1 gana, 0 empata, -1 pierde. Entre iguales +25, +4 y -20; vale más ganarle a quien tiene más puntos y duele menos perder con él.
function cambio(mios, suyos, r) {
  const espera = 1 / (1 + 10 ** ((suyos - mios) / 600)); // de 0 a 1: lo favorito que soy
  const n = r > 0 ? Math.max(6, Math.round(50 * (1 - espera))) : r < 0 ? -Math.max(5, Math.round(40 * espera)) : Math.round(30 * (.5 - espera)) + 4;
  return Math.max(-mios, n); // nadie baja de cero
}

const MIN_FINAL = 150e3; // el partido más corto dura tres minutos: un final antes de esto no es de verdad
const MIN_ABANDONO = 45e3; // si el rival se va nada más empezar, pierde él, pero no se regalan puntos
const ESPERA_FUERA = 120e3; // acabado el partido, lo que se espera a quien salió de la pantalla y no ha vuelto

const ESPERA_CORTE = 600e3; // se cortó y uno no ha vuelto a dar señales: lo que se le espera antes de pensar que se fue él
const PERDON = 24 * 3600e3; // cada cuánto se perdona quedarse sin internet cuando se va perdiendo

// Lo que dice un aparato al cortarse: «caida:1-2» con el marcador de ese momento, y «:sin» si era él quien estaba sin internet. Un marcador a secas es un final.
const lee = x => { const m = /^(?:(caida)(?::(\d+)-(\d+)(:sin)?)?|(\d+)-(\d+))$/.exec(x || ''); return m && { va: m[1] ? m[2] === undefined ? null : Math.sign(m[2] - m[3]) : Math.sign(m[5] - m[6]), sin: !!m[4] }; };
// Quién se quedó sin internet cuando iba perdiendo. Solo hay culpable si el otro seguía conectado y los dos cuentan que iba por debajo; ante la duda, nadie.
function culpable(p, t) {
  for (const [l, mio, suyo, hora, s] of [['a', p.a_dice, p.b_dice, p.b_hora, 1], ['b', p.b_dice, p.a_dice, p.a_hora, -1]]) {
    const yo = lee(mio), otro = lee(suyo), pierdo = x => x && x.va !== null && x.va * s < 0;
    if (!otro || otro.sin || !pierdo(otro)) continue;
    if (mio ? yo && yo.sin && pierdo(yo) : /^caida/.test(suyo) && t - hora > ESPERA_CORTE) return l;
  }
  return null;
}

// Qué se decide con lo que han dicho los dos aparatos. Devuelve null si todavía falta alguien.
// Cada lado (a, b) tiene: _abre (empezó el partido), _dice (marcador «a-b», abandono o caida, ver lee), _hora (cuándo lo dijo) y _fuera (impar: está fuera de la pantalla).
// r: 1 gana a, -1 gana b, 0 empate, null no cuenta. motivo: final, abandono, caida o distinto. culpa: a o b, quien cortó yendo por debajo; server.js mira si ya se le perdonó uno.
function veredicto(p, t) {
  if (!p.a_abre || !p.b_abre) return null; // el rival no llegó a entrar: no hubo partido
  const a = p.a_dice, b = p.b_dice, marca = x => /^\d+-\d+$/.test(x || ''), quien = m => { const [x, y] = m.split('-').map(Number); return Math.sign(x - y); };
  const fin = (m, hora, motivo) => hora - p.inicio < MIN_FINAL ? { r: null, motivo: 'distinto' } : { r: quien(m), motivo, goles: m };
  const pierde = (l, hora) => ({ r: l === 'a' ? -1 : 1, motivo: 'abandono', pronto: hora - p.inicio < MIN_ABANDONO });
  if (marca(a) && marca(b)) return a === b ? fin(a, Math.min(p.a_hora, p.b_hora), 'final') : { r: null, motivo: 'distinto' };
  for (const [l, mio, suyo, hora] of [['a', a, b, p.a_hora], ['b', b, a, p.b_hora]]) // quien abandona lo dice su propio aparato; si el otro ya vio el final, vale ese marcador
    if (mio === 'abandono') return marca(suyo) ? fin(suyo, l === 'a' ? p.b_hora : p.a_hora, 'final') : pierde(l, hora);
  const culpa = culpable(p, t), cae = { r: null, motivo: 'caida', culpa, pronto: Math.min(p.a_dice ? p.a_hora : Infinity, p.b_dice ? p.b_hora : Infinity) - p.inicio < MIN_ABANDONO };
  if (a && b) return cae; // se cortó y ninguno se fue
  for (const [l, mio, suyo, fuera, hora] of [['a', a, b, p.a_fuera, p.b_hora], ['b', b, a, p.b_fuera, p.a_hora]]) { // l salió de la pantalla por su cuenta y el otro sigue ahí
    if (mio || !suyo || !(fuera & 1)) continue;
    if (/^caida/.test(suyo)) return pierde(l, hora);
    if (t - hora > ESPERA_FUERA) return fin(suyo, hora, 'final');
  }
  return culpa ? cae : null;
}

// Ya se le perdonó uno hace poco: este corte cuenta como derrota.
const castiga = v => ({ r: v.culpa === 'a' ? -1 : 1, motivo: 'corte', pronto: v.pronto });

module.exports = { DIVISIONES, INICIO, MIN_FINAL, MIN_ABANDONO, ESPERA_FUERA, ESPERA_CORTE, PERDON, division, cambio, veredicto, castiga };
