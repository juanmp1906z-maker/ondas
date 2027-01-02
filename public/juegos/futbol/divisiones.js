/* Mundial Ondas · divisiones en línea: lo que este aparato cuenta de cada partido, los puntos en el menú y la tabla.
   Aquí no se suma nada: cada aparato dice cómo acabó y Ondas mueve los puntos cuando los dos coinciden (lib/divisiones.js). */
const DIA = 24 * 3600e3, POR_PARTIDO = [700, 900, 1200, 1500, 2000, 2500, 3000, 4000, 5000, 6000, 8000];
export function divisiones(C) {
  const { $, pon, esc, cara, lee, guarda, red, inicio, entra } = C;
  let D = lee('div', null) /* lo último que se supo, para pintar el menú al instante */, act = null /* partido en marcha, o el último que se jugó */, pedido = 0; const vistos = new Map(); /* división de otros: id → { t, f } */
  const pide = async (m, u, b, sigue) => { const r = await fetch('/api/futbol/' + u, { method: m, keepalive: !!sigue, headers: b ? { 'Content-Type': 'application/json' } : {}, body: b ? JSON.stringify(b) : undefined }), d = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(d.error || 'No se pudo conectar'), { s: r.status }); return d; };
  const mia = () => D && red.yo && D.uid === red.yo.id ? D.yo : null, num = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n), pts = n => `${n} punto${Math.abs(n) === 1 ? '' : 's'}`;
  const guardaD = d => { D = { uid: red.yo.id, divisiones: d.divisiones, yo: d.yo }; guarda('div', D); pintaChip(); panel(); };
  /* escudo propio de cada división: cuantas más olas y remates, más arriba */
  const escudo = (i, c = '') => { const d = D && D.divisiones[i] || { c: '#9db2d1' }, ola = y => `<path d="M9 ${y}q3.800-4.600 7.600 0t7.600 0 7.600 0" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/>`, n = i % 3 + 1; return `<svg class="esd ${c}" viewBox="0 0 40 46" aria-hidden="true"><path d="M20 2l16 5v15c0 11-7 18-16 22C11 40 4 33 4 22V7z" fill="#0b1530" stroke="${d.c}" stroke-width="3.200" stroke-linejoin="round"/><path d="M20 6.500l12 3.700V22c0 8.800-5.300 14.300-12 17.600C13.300 36.300 8 30.800 8 22V10.200z" fill="${d.c}" opacity="${i > 2 ? .62 : .4}"/>${Array.from({ length: n }, (_, k) => ola(25 + (k - (n - 1) / 2) * 7)).join('')}${i > 2 ? `<path d="M13 12l3.500 2.500L20 9l3.500 5.500L27 12l-1 6H14z" fill="#fff" ${i > 4 ? '' : 'opacity=".85"'} transform="translate(0 -2)"/>` : ''}</svg>`; };
  const nomb = i => D ? D.divisiones[i].n : '', racha = f => f.racha > 1 ? `${f.racha} victorias seguidas` : f.racha === 1 ? '1 victoria seguida' : 'Sin racha', barra = f => { const a = D.divisiones[f.div], b = D.divisiones[f.div + 1]; return b ? Math.max(3, Math.min(100, (f.puntos - a.desde) / (b.desde - a.desde) * 100)) : 100; };

  /* ---------- menú ---------- */
  const dentro = () => { const f = mia(); return f ? `${escudo(f.div)}<span><b>${esc(nomb(f.div))}</b><small>${pts(f.puntos)}<i> · ${racha(f)}</i></small></span>` : `${escudo(5)}<span><b>Divisiones</b><small>Juega en línea<i> y sube</i></small></span>`; };
  const chip = () => `<button class="per dvc" id="dvc" aria-label="Divisiones en línea">${dentro()}</button>`;
  function pintaChip() { const c = $('#dvc'); if (c) c.innerHTML = dentro(); }
  async function refresca(ya) { if (red.yo) envia(); if (!red.yo || !ya && Date.now() - pedido < 15000) return; pedido = Date.now(); try { guardaD(await pide('GET', 'division')); } catch { pedido = 0; } }
  /* división de otras personas, recordada un minuto */
  async function de(ids) { const t = Date.now(), f = ids.filter(i => !(vistos.get(i) && t - vistos.get(i).t < 60000)); if (f.length) { const d = await pide('GET', 'division?ids=' + f.join()); guardaD(d); for (const i of f) vistos.set(i, { t, f: d.otros[i] }); } return Object.fromEntries(ids.map(i => [i, vistos.get(i)?.f])); }
  const corta = f => f && f.pj ? `${esc(nomb(f.div))}, ${f.puntos}` : '';
  /* invitación: cómo llegan los dos */
  async function duelo(el, con) { if (!el) return; try { const o = (await de([con.id]))[con.id], y = mia(), u = (f, n) => `<div>${escudo(f.div)}<span><b>${esc(n)}</b><small>${esc(nomb(f.div))} · ${pts(f.puntos)}</small><small>${racha(f)}</small></span></div>`; if (el.isConnected && o && y) { el.className = 'due'; el.innerHTML = u(y, 'Tú') + u(o, con.name); } } catch { } }

  /* ---------- lo que se cuenta a Ondas ----------
     Cada aviso se guarda antes de enviarlo: si no hay internet o se cierra la página, sale en cuanto se pueda. */
  const cola = () => lee('actas', []).filter(x => Date.now() - x.t < DIA), quita = x => guarda('actas', cola().filter(y => y.id !== x.id)); let enviando = false, otra = false;
  async function envia() {
    if (!red.yo) return; if (enviando) { otra = true; return; } /* llegó otro aviso a mitad del envío: sale justo después */ enviando = true; otra = false; let falta = 0;
    for (const x of cola()) { if (x.uid !== red.yo.id) continue; try { const r = await pide('POST', 'partido', x.c, true); quita(x); if (act && act.id === x.id) { act.est = r; if (r.cerrado) refresca(true); panel(); } } catch (e) { if (e.s && e.s < 500 && e.s !== 401 && e.s !== 429) quita(x); else falta = 1; } }
    enviando = false; if (otra) envia(); else if (falta) { clearTimeout(envia.z); envia.z = setTimeout(envia, 4000); }
  }
  addEventListener('online', () => envia());
  const avisa = (que, mas = {}, urge) => { const a = act, c = { ...a.c, que, ...mas }; if (urge && navigator.sendBeacon) return navigator.sendBeacon('/api/futbol/partido', new Blob([JSON.stringify(c)], { type: 'application/json' })); /* al volver, el teléfono tarda en recuperar internet: se insiste mientras siga valiendo */ const va = k => pide('POST', 'partido', c, true).catch(() => { if (k < 6 && act === a && !a.dicho && a.n === mas.n) setTimeout(va, 1200 * k, k + 1); }); va(1); };
  function abre(s, con) { if (!s || !con) { act = null; return; } /* sin rival conocido se juega igual, solo que no suma puntos */ act = { c: { sala: s.id, np: s.np, con: con.id }, id: `${s.id}:${s.np}`, con, n: 0, dicho: '', est: null }; const a = act, va = k => pide('POST', 'partido', { ...a.c, que: 'abre' }).catch(() => { if (k < 4 && act === a && !a.dicho) setTimeout(va, 2500 * k, k + 1); }); va(1); }
  const juega = () => !!act && !act.dicho;
  /* una sola vez por partido: 'final' con el marcador, 'abandono' o 'caida'. urge: la página se está cerrando */
  function di(que, mios, suyos, urge) {
    if (!juega()) return; act.dicho = que; const c = { ...act.c, que, ...(que === 'final' ? { mios, suyos } : {}) }; guarda('actas', [...cola().slice(-9), { id: act.id, uid: red.yo.id, t: Date.now(), c }]);
    if (urge) avisa(que, c, true); else { envia(); mira(act, 0); }
  }
  /* quien sale de la pantalla lo avisa, y avisa al volver: si el partido se corta mientras está fuera, se fue él */
  function fuera(si) { if (!juega() || !!(act.n & 1) === si) return; act.n++; avisa(si ? 'fuera' : 'vuelve', { n: act.n }, si); }
  /* pregunta por el resultado hasta que el otro aparato lo confirme */
  function mira(a, k) { setTimeout(async () => { if (act !== a || a.est && a.est.cerrado) return; try { const r = await pide('GET', 'partido?' + new URLSearchParams(a.c)); if (act !== a) return; a.est = r; if (r.cerrado) refresca(true); } catch { } if (k + 1 < POR_PARTIDO.length) { if (!(a.est && a.est.cerrado)) mira(a, k + 1); } else a.cansado = 1; panel(); }, POR_PARTIDO[k]); }

  /* ---------- final del partido: cuánto se ganó o se perdió ---------- */
  const caja = (c, t, s, i = -1) => `<div class="dvr ${c}">${i < 0 ? '' : escudo(i)}<b>${t}</b><span>${s}</span></div>`;
  function panel() {
    const el = $('#dvr'); if (!el || !act || !act.dicho) return; const e = act.est, r = esc(act.con.name); let h;
    if (!e || !e.cerrado) h = !act.cansado ? caja('', '…', act.dicho === 'final' ? `Confirmando el resultado con ${r}` : 'Comprobando qué pasó con el partido') : caja('', '0', act.dicho === 'final' ? `El aparato de ${r} no ha confirmado el resultado.<small>Si lo confirma más tarde, los puntos se suman solos.</small>` : 'Se cortó la conexión y nadie tuvo la culpa.<small>Este partido no suma ni resta puntos.</small>');
    else if (e.r === null) h = caja('', '0', e.motivo === 'caida' ? 'Se cortó la conexión y nadie tuvo la culpa.<small>Este partido no suma ni resta puntos.</small>' : 'Los dos aparatos no dieron el mismo resultado.<small>Este partido no cuenta.</small>');
    else { const sube = e.div > e.div0, baja = e.div < e.div0, por = e.motivo !== 'abandono' ? '' : e.r < 0 ? 'Abandonar cuenta como derrota. ' : e.pronto ? `${r} abandonó nada más empezar: no suma puntos. ` : `${r} abandonó: cuenta como victoria. `; h = caja(e.mas > 0 ? 'si' : e.mas < 0 ? 'mal' : '', num(e.mas), `${sube ? `¡Subes a ${esc(nomb(e.div))}!` : baja ? `Bajas a ${esc(nomb(e.div))}` : esc(nomb(e.div))} · ${pts(e.ahora)}<small>${por}${e.r > 0 && !e.pronto && mia() && mia().puntos === e.ahora ? racha(mia()) : ''}</small>`, e.div); if (sube && !act.canto) { act.canto = 1; C.sube && C.sube(); } }
    if (el._h !== h) { el._h = h; el.innerHTML = h; }
  }

  /* ---------- pantalla de divisiones ---------- */
  async function ver() {
    if (!red.yo) { try { await red.conectar(); } catch { return entra(ver); } } pon('<div class="capa centro"><div class="caja dvp"><h2>Divisiones</h2><p>Buscando la tabla…</p><div class="fila"><button class="bt" id="vol">← Volver</button></div></div></div>'); $('#vol').onclick = inicio; const p = $('.dvp'); let d; try { d = await pide('GET', 'tabla'); } catch (e) { if (p.isConnected) $('p', p).textContent = e.message; return; } if (!p.isConnected) return; guardaD(d); const f = d.yo, sig = d.divisiones[f.div + 1];
    const fila = (x, n, yo) => `<tr class="${yo ? 'yo' : ''}"><td>${n}</td><td class="iz"><span class="cs">${cara(x)}<span>${esc(x.name)}<small>@${esc(x.username)}</small></span></span></td><td>${escudo(x.div)}</td><td><b>${x.puntos}</b></td><td>${x.racha || '–'}</td></tr>`;
    p.innerHTML = `<h2>Divisiones</h2><div class="dv2"><div><div class="dvm">${escudo(f.div, 'gr2')}<div><b>${esc(nomb(f.div))}</b><span>${pts(f.puntos)}</span><div class="dvb"><i style="width:${barra(f).toFixed(1)}%;background:${d.divisiones[f.div].c}"></i></div><small>${sig ? `Te faltan ${sig.desde - f.puntos} para ${esc(sig.n)}` : 'Estás en lo más alto'}</small></div></div><div class="dvn"><span><b>${f.pg}</b>Ganados</span><span><b>${f.pe}</b>Empates</span><span><b>${f.pp}</b>Perdidos</span><span><b>${f.racha}</b>Racha</span><span><b>${f.racha_max}</b>Mejor racha</span></div><ol class="dve">${d.divisiones.map((x, i) => `<li class="${i === f.div ? 'on' : ''}">${escudo(i)}<span>${esc(x.n)}</span><small>${i ? `desde ${x.desde}` : 'inicio'}</small></li>`).reverse().join('')}</ol></div>
    <div><h3>Los mejores</h3>${d.tabla.length ? `<div class="tw"><table class="tj"><thead><tr><th>Nº</th><th class="iz">Jugador</th><th>División</th><th>Puntos</th><th>Racha</th></tr></thead><tbody>${d.tabla.map((x, i) => fila(x, i + 1, x.id === red.yo.id)).join('')}${d.puesto > d.tabla.length ? fila({ ...red.yo, ...f }, d.puesto, true) : ''}</tbody></table></div>` : '<p class="gris">Nadie ha jugado todavía. El primer partido en línea abre la tabla.</p>'}<p class="gris dvx">Ganar suma y perder resta. Vale más ganarle a quien tiene más puntos que tú. Abandonar, o salir del juego y no volver, cuenta como derrota. Si se corta la conexión, nadie pierde puntos.</p></div></div><div class="fila pie"><button class="bt p" id="dvj">Jugar en línea</button><button class="bt" id="vol">← Volver</button></div>`; $('#vol').onclick = inicio; $('#dvj').onclick = C.enLinea;
  }
  return { chip, pintaChip, refresca, de, corta, duelo, abre, juega, di, fuera, panel, ver, envia, get act() { return act; } };
}
