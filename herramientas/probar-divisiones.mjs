/* Pruebas de las divisiones en línea de Mundial Ondas: node --no-warnings herramientas/probar-divisiones.mjs
   Arranca el servidor con una base de datos local recién creada y sin claves: nunca toca la de verdad. */
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const R = path.resolve(import.meta.dirname, '..'), req = createRequire(R + '/server.js'), { createClient } = req('@libsql/client'), D = req('./lib/divisiones.js');
let mal = 0; const ok = (n, v, x = '') => { console.log(v ? '✔' : '✘', n, v ? '' : x); if (!v) mal++; }, es = (n, a, b) => ok(n, JSON.stringify(a) === JSON.stringify(b), `salió ${JSON.stringify(a)} y se esperaba ${JSON.stringify(b)}`), z = ms => new Promise(r => setTimeout(r, ms));

/* ---------- reglas ---------- */
es('entre iguales: +25, +4 y -20', [1, 0, -1].map(r => D.cambio(300, 300, r)), [25, 4, -20]);
ok('ganarle a uno mejor vale más', D.cambio(200, 800, 1) > 25 && D.cambio(800, 200, 1) < 25);
ok('perder con uno peor cuesta más', D.cambio(800, 200, -1) < -20 && D.cambio(200, 800, -1) > -20);
ok('empatar ayuda al de abajo y cuesta al de arriba', D.cambio(200, 800, 0) > 4 && D.cambio(800, 200, 0) < 0);
ok('ganar siempre suma y perder siempre resta', [0, 50, 400, 3000].every(a => [0, 50, 400, 3000].every(b => D.cambio(a, b, 1) > 0 && (a === 0 || D.cambio(a, b, -1) < 0))));
es('nadie baja de cero', [D.cambio(8, 8, -1), D.cambio(0, 0, -1) + 0], [-8, 0]);
es('seis divisiones, con sus límites', [0, 199, 200, 399, 400, 650, 949, 950, 1300, 9999].map(D.division), [0, 0, 1, 1, 2, 3, 3, 4, 5, 5]);
{ const p = (o = {}) => ({ inicio: 0, a_abre: 1, b_abre: 1, a_dice: null, b_dice: null, a_hora: 200e3, b_hora: 200e3, a_fuera: 0, b_fuera: 0, ...o }), v = (o, t = 200e3) => { const x = D.veredicto(p(o), t); return x && [x.r, x.motivo]; };
  es('uno solo no basta', v({ a_dice: '3-0' }), null); es('uno solo no basta ni al día siguiente', v({ a_dice: '3-0' }, 9e7), null);
  es('los dos de acuerdo', v({ a_dice: '1-2', b_dice: '1-2' }), [-1, 'final']); es('marcadores distintos: no cuenta', v({ a_dice: '3-0', b_dice: '0-3' }), [null, 'distinto']);
  es('un final a los pocos segundos no cuenta', v({ a_dice: '3-0', b_dice: '3-0', a_hora: 9e3, b_hora: 9e3 }), [null, 'distinto']);
  es('si el rival no llegó a entrar, no hay partido', v({ b_abre: 0, a_dice: 'abandono' }), null);
  es('se corta para los dos', v({ a_dice: 'caida', b_dice: 'caida' }), [null, 'caida']); es('uno dice que se cortó y el otro calla', v({ a_dice: 'caida' }), null);
  es('abandona a', v({ a_dice: 'abandono' }), [-1, 'abandono']); es('abandona b y a ve el corte', v({ a_dice: 'caida', b_dice: 'abandono' }), [1, 'abandono']);
  es('sale justo al final: vale el marcador', v({ a_dice: '0-2', b_dice: 'abandono' }), [-1, 'final']);
  es('sale de la pantalla y no vuelve: abandono', v({ a_dice: 'caida', b_fuera: 3 }), [1, 'abandono']); es('salió pero había vuelto: corte', v({ a_dice: 'caida', b_fuera: 4 }), null);
  es('fuera al acabar: se le espera', v({ a_dice: '1-0', b_fuera: 1 }), null); es('fuera y no volvió en dos minutos', v({ a_dice: '1-0', b_fuera: 1 }, 400e3), [1, 'final']);
  /* quedarse sin internet cuando se va perdiendo: a quién se le apunta */ const c = (a, b, t = 201e3, o = {}) => { const x = D.veredicto(p({ a_dice: a, b_dice: b, ...o }), t); return x && [x.r, x.motivo, x.culpa]; }, nadie = [null, 'caida', null];
  es('corte: el que perdía estaba sin internet', [c('caida:0-1:sin', 'caida:0-1'), c('caida:2-1', 'caida:2-1:sin')], [[null, 'caida', 'a'], [null, 'caida', 'b']]);
  es('corte: el que ganaba o empataba no tiene culpa', [c('caida:1-0:sin', 'caida:1-0'), c('caida:1-1:sin', 'caida:1-1')], [nadie, nadie]);
  es('corte: sin internet los dos, o ninguno, nadie tiene culpa', [c('caida:0-1:sin', 'caida:0-1:sin'), c('caida:0-1', 'caida:0-1')], [nadie, nadie]);
  es('corte del que ganaba: el que perdía y seguía conectado no paga', c('caida:0-1', 'caida:0-1:sin'), nadie);
  es('corte: si no cuentan lo mismo, nadie tiene culpa', c('caida:1-1:sin', 'caida:0-1'), nadie); es('corte: un aparato con la versión de antes no culpa ni es culpado', [c('caida', 'caida:0-1'), c('caida:0-1:sin', 'caida')], [nadie, nadie]);
  es('corte justo al final, perdiendo', c('caida:0-1:sin', '0-1'), [null, 'caida', 'a']);
  es('corte y no da señales: se le espera diez minutos', [c(null, 'caida:0-1', 500e3), c(null, 'caida:0-1', 900e3)], [null, [null, 'caida', 'a']]);
  es('no da señales, pero el que avisa también estaba sin internet, o perdía él', [c(null, 'caida:0-1:sin', 9e7), c(null, 'caida:1-0', 9e7), c(null, 'caida:0-0', 9e7)], [null, null, null]);
  es('corte habiendo salido de la pantalla: sigue siendo abandono', c(null, 'caida:0-1', 201e3, { a_fuera: 1 })?.slice(0, 2), [-1, 'abandono']); }

/* ---------- servidor ---------- */
const borra = d => { try { fs.rmSync(d, { recursive: true, force: true, maxRetries: 3, retryDelay: 200 }); } catch { } }; /* Windows tarda en soltar la base: lo que quede se borra en la próxima vez */ for (const d of fs.readdirSync(os.tmpdir())) if (d.startsWith('divisiones-')) borra(path.join(os.tmpdir(), d));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'divisiones-')), url = 'file:' + path.join(dir, 'prueba.db').replace(/\\/g, '/'), U = 'http://localhost:3192';
const sv = spawn(process.execPath, ['--no-warnings', 'server.js'], { cwd: R, env: { ...process.env, PORT: '3192', TURSO_DATABASE_URL: url, TURSO_AUTH_TOKEN: '', GEMINI_API_KEY: '', BOT_GEMINI_KEYS: '', EDU_GEMINI_KEYS: '', SCI_GEMINI_KEYS: '', ALBA_KEYS: '{}', SEED_DEMO: 'false', RENDER: '' } });
let log = '', sal = ''; sv.stderr.on('data', d => log += d); sv.stdout.on('data', d => sal += d);
try {
  for (let i = 0; i < 80; i++) { try { await fetch(U + '/healthz'); break; } catch { await z(200); } }
  if (!sal.includes('archivo local')) throw new Error('el servidor no usa la base local: se para aquí');
  const bd = createClient({ url }), cook = {};
  const pide = async (q, m, u, b) => { const r = await fetch(U + u, { method: m, headers: { ...(q ? { Cookie: q.c } : {}), 'Content-Type': 'application/json' }, body: b && JSON.stringify(b) }); return { s: r.status, ...(await r.json().catch(() => ({}))) }; };
  const alta = async u => { const r = await fetch(U + '/api/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: u, name: u, password: crypto.randomBytes(8).toString('hex') + 'a1' }) }); return { u, id: (await r.json()).user.id, c: r.headers.get('set-cookie').split(';')[0] }; };
  const a = await alta('ana1'), b = await alta('beto1'), c = await alta('caro1'); await pide(a, 'POST', '/api/users/beto1/follow');
  const S = 'salaprueba', di = (q, con, np, que, x = {}) => pide(q, 'POST', '/api/futbol/partido', { sala: S, np, con: con.id, que, ...x }), mira = (q, con, np) => pide(q, 'GET', `/api/futbol/partido?sala=${S}&np=${np}&con=${con.id}`);
  const ficha = async q => (await pide(q, 'GET', '/api/futbol/division')).yo, pts = async () => [(await ficha(a)).puntos, (await ficha(b)).puntos];
  const pone = (pa, pb) => bd.batch([[a, pa], [b, pb]].map(([q, p]) => ({ sql: 'UPDATE futbol_division SET puntos = ? WHERE user_id = ?', args: [p, q.id] })), 'write');
  const atras = (np, s) => bd.execute({ sql: 'UPDATE futbol_partidos SET inicio = inicio - ?, a_hora = a_hora - ?, b_hora = b_hora - ? WHERE id LIKE ?', args: [s * 1000, 0, 0, `%:${S}:${np}`] });
  let np = 0; const juega = async (seg = 300) => { np++; await di(a, b, np, 'abre'); await di(b, a, np, 'abre'); await atras(np, seg); return np; };

  ok('sin cuenta no se entra', (await pide(null, 'GET', '/api/futbol/division')).s === 401 && (await pide(null, 'GET', '/api/futbol/tabla')).s === 401);
  es('todos empiezan en Orilla con 100', [(await ficha(a)).puntos, (await ficha(a)).div], [100, 0]);
  es('la tabla empieza vacía', (await pide(a, 'GET', '/api/futbol/tabla')).tabla, []);

  await juega(); let r = await di(a, b, np, 'final', { mios: 2, suyos: 1 }); es('con un solo aviso no se suma nada', [r.cerrado, r.dije, r.dijo, await pts()], [false, true, false, [100, 100]]);
  r = await di(b, a, np, 'final', { mios: 1, suyos: 2 }); es('GANAR y PERDER: al confirmar los dos', [r.cerrado, r.r, r.mas, r.ahora, await pts()], [true, -1, -20, 80, [125, 80]]);
  es('el que ganó lo ve al preguntar', (({ r, mas, antes, ahora, motivo }) => [r, mas, antes, ahora, motivo])(await mira(a, b, np)), [1, 25, 100, 125, 'final']);
  await di(a, b, np, 'final', { mios: 2, suyos: 1 }); await di(b, a, np, 'abandono'); es('repetir el aviso no suma otra vez', await pts(), [125, 80]);

  await pone(100, 100); await juega(); await di(a, b, np, 'final', { mios: 1, suyos: 1 }); await di(b, a, np, 'final', { mios: 1, suyos: 1 }); es('EMPATAR', await pts(), [104, 104]);
  await pone(300, 300); await juega(); await di(a, b, np, 'caida'); r = await di(b, a, np, 'abandono'); es('ABANDONAR: pierde quien se va', [r.r, r.motivo, r.mas, await pts()], [-1, 'abandono', -20, [325, 280]]);
  await pone(300, 300); await juega(10); await di(b, a, np, 'abandono'); r = await mira(a, b, np); es('abandono nada más empezar: el otro no suma', [r.pronto, r.mas, await pts()], [true, 0, [300, 280]]);
  await pone(300, 300); await juega(); await di(a, b, np, 'caida'); r = await di(b, a, np, 'caida'); es('CORTE de conexión: nadie pierde', [r.cerrado, r.r, r.motivo, await pts()], [true, null, 'caida', [300, 300]]);
  /* quedarse sin internet perdiendo: uno al día se perdona */ const corte = async (x, y, gx, gy, sx, sy) => { await pone(300, 300); await di(x, y, np, 'caida', { mios: gx, suyos: gy, ...(sx ? { sin: 1 } : {}) }); return di(y, x, np, 'caida', { mios: gy, suyos: gx, ...(sy ? { sin: 1 } : {}) }); }, dia = h => bd.execute({ sql: "UPDATE futbol_partidos SET inicio = inicio - ? WHERE fin LIKE 'caida:%'", args: [h * 3600e3] });
  await juega(); await corte(a, b, 2, 0, 1, 0); await juega(); await corte(a, b, 0, 1, 0, 1); await juega(); await corte(a, b, 0, 1, 1, 1); es('cortes sin culpa: nadie pierde', await pts(), [300, 300]);
  await juega(); r = await corte(a, b, 0, 1, 1, 0); es('PRIMER corte perdiendo: se perdona', [r.perdon, r.mas, (await mira(a, b, np)).perdon, await pts()], ['rival', 0, 'yo', [300, 300]]);
  await juega(); r = await corte(a, b, 1, 2, 1, 0); const r2 = await mira(a, b, np); es('SEGUNDO corte perdiendo: derrota', [r.motivo, r.r, r.mas, r2.r, r2.mas, r2.perdon, await pts()], ['corte', 1, 25, -1, -20, '', [280, 325]]);
  await juega(); r = await corte(b, a, 0, 1, 1, 0); es('cada uno tiene su perdón', [r.perdon, await pts()], ['rival', [300, 300]]); await juega(); await corte(b, a, 0, 1, 1, 0); es('SEGUNDO corte del otro: derrota', await pts(), [325, 280]);
  await juega(10); await corte(a, b, 0, 1, 1, 0); r = await mira(b, a, np); es('segundo corte nada más empezar: el otro no suma', [r.pronto, r.mas, await pts()], [true, 0, [280, 300]]);
  await dia(23); await juega(); await corte(a, b, 0, 1, 1, 0); es('a las 23 horas todavía no se perdona otro', await pts(), [280, 325]); await dia(2); await juega(); await corte(a, b, 0, 1, 1, 0); es('pasado un día se perdona otra vez', await pts(), [300, 300]);
  await juega(1200); await pone(300, 300); r = await di(b, a, np, 'caida', { mios: 1, suyos: 0 }); await bd.execute({ sql: 'UPDATE futbol_partidos SET b_hora = b_hora - 660000 WHERE id LIKE ?', args: [`%:${S}:${np}`] }); await pide(b, 'GET', '/api/futbol/division'); es('segundo corte y no vuelve: derrota a los diez minutos', [r.cerrado, await pts()], [false, [280, 325]]);
  r = await di(a, b, np, 'caida', { mios: 0, suyos: 1, sin: 1 }); es('al volver se entera, y no se resta otra vez', [r.motivo, r.r, r.mas, await pts()], ['corte', -1, -20, [280, 325]]);
  es('marcador raro en un corte: se rechaza', (await di(a, b, 1, 'caida', { mios: -1, suyos: 0 })).s, 400); await pone(300, 300);
  await juega(); await di(b, a, np, 'fuera', { n: 1 }); r = await di(a, b, np, 'caida'); es('sale de la aplicación y se corta: abandono suyo', [r.r, r.motivo, await pts()], [1, 'abandono', [325, 280]]);
  await pone(300, 300); await juega(); await di(b, a, np, 'vuelve', { n: 2 }); await di(b, a, np, 'fuera', { n: 1 }); r = await di(a, b, np, 'caida'); es('los avisos desordenados no culpan a quien volvió', [r.cerrado, await pts()], [false, [300, 300]]);

  await juega(); await di(a, b, np, 'final', { mios: 9, suyos: 0 }); await di(b, a, np, 'final', { mios: 3, suyos: 0 }); es('victoria inventada: no cuenta', [(await mira(a, b, np)).motivo, await pts()], ['distinto', [300, 300]]);
  np++; await di(a, b, np, 'abre'); await di(a, b, np, 'final', { mios: 9, suyos: 0 }); es('victoria contra quien no jugó: no cuenta', [(await mira(a, b, np)).cerrado, await pts()], [false, [300, 300]]);
  await juega(5); await di(a, b, np, 'final', { mios: 1, suyos: 0 }); await di(b, a, np, 'final', { mios: 0, suyos: 1 }); es('partido de cinco segundos: no cuenta', await pts(), [300, 300]);
  await juega(); await di(a, b, np, 'final', { mios: 0, suyos: 1 }); await di(a, b, np, 'final', { mios: 1, suyos: 0 }); await di(b, a, np, 'final', { mios: 1, suyos: 0 }); es('lo dicho no se cambia después', await pts(), [280, 325]);
  ok('un tercero no puede meterse en el partido', (await di(c, b, np, 'final', { mios: 5, suyos: 0 })).s === 403 && (await mira(c, b, np)).s === 404);
  ok('datos raros: se rechazan', (await Promise.all([di(a, a, 1, 'abre'), di(a, b, 0, 'abre'), di(a, b, 1, 'hola'), di(a, b, 1, 'final', { mios: -1, suyos: 0 }), di(a, b, 1, 'final', { mios: 'x', suyos: 0 }), di(a, b, 1, 'fuera', { n: 2 })])).every(x => x.s === 400));

  await pone(300, 300); await juega(); await Promise.all([di(a, b, np, 'final', { mios: 1, suyos: 0 }), di(b, a, np, 'final', { mios: 0, suyos: 1 }), mira(a, b, np), mira(b, a, np), di(a, b, np, 'final', { mios: 1, suyos: 0 }), pide(a, 'GET', '/api/futbol/division')]); es('todo a la vez: se suma una sola vez', await pts(), [325, 280]);
  await pone(190, 190); await juega(); await di(a, b, np, 'final', { mios: 1, suyos: 0 }); await di(b, a, np, 'final', { mios: 0, suyos: 1 }); r = await mira(a, b, np); es('SUBE de división', [r.div0, r.div, (await ficha(a)).div], [0, 1, 1]);
  await pone(205, 205); await juega(); await di(a, b, np, 'final', { mios: 0, suyos: 1 }); await di(b, a, np, 'final', { mios: 1, suyos: 0 }); r = await mira(a, b, np); es('BAJA de división', [r.div0, r.div, (await ficha(a)).div], [1, 0, 0]);
  await pone(8, 8); await juega(); await di(a, b, np, 'final', { mios: 0, suyos: 1 }); await di(b, a, np, 'final', { mios: 1, suyos: 0 }); r = await mira(a, b, np); es('no se baja de cero', [r.mas, (await ficha(a)).puntos], [-8, 0]);

  const f0 = await ficha(a); es('la racha se corta al perder', f0.racha, 0); for (let i = 0; i < 3; i++) { await juega(); await di(a, b, np, 'final', { mios: 1, suyos: 0 }); await di(b, a, np, 'final', { mios: 0, suyos: 1 }); }
  const f1 = await ficha(a), f2 = await ficha(b); es('racha de tres victorias', [f1.racha, f1.pg - f0.pg, f2.racha], [3, 3, 0]); ok('las cuentas cuadran', f1.pj === f1.pg + f1.pe + f1.pp && f2.pj === f2.pg + f2.pe + f2.pp && f1.pg > 0 && f2.pp > 0, JSON.stringify([f1, f2]));
  const t = await pide(a, 'GET', '/api/futbol/tabla'), t2 = await pide(c, 'GET', '/api/futbol/tabla'); es('tabla ordenada, con mi puesto', [t.tabla.map(x => x.username), t.puesto, t2.puesto], [[...[[f1.puntos, 'ana1'], [f2.puntos, 'beto1']].sort((x, y) => y[0] - x[0]).map(x => x[1])], f1.puntos >= f2.puntos ? 1 : 2, 0]);
  ok('la tabla no enseña nada privado', !/password|salt|session|bio/.test(JSON.stringify(t)));
  es('se ve la división de los contactos', (await pide(a, 'GET', `/api/futbol/division?ids=${b.id},${c.id}`)).otros[b.id].puntos, f2.puntos); bd.close();
} catch (e) { console.log('ERROR', e.stack); mal++; }
console.log(mal ? `${mal} FALLOS` : 'TODO BIEN', log.slice(0, 800));
sv.kill(); await z(500); borra(dir); process.exit(mal ? 1 : 0);
