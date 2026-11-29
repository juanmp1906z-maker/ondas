'use strict';
/* Ondas — Música: subir canciones (MP3…), leer sus etiquetas ID3, clasificar el género y reproducirlas
   con un reproductor fijo que sigue sonando mientras navegas. Usa helpers globales de app.js. */

const fmtTiempo = s => { s = Math.max(0, Math.floor(s || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const fmtMB = b => (b / 1048576).toFixed(1).replace('.', ',') + ' MB';
const portadaSong = (s, size = 52) => s.cover
  ? `<img class="song-cover" src="${esc(s.cover)}" alt="" style="width:${size}px;height:${size}px" loading="lazy">`
  : `<span class="song-cover song-cover-empty" style="width:${size}px;height:${size}px">${icon('music', size > 60 ? '' : 'sm')}</span>`;

// ---------- Lectura de etiquetas ID3 (título, artista, álbum, género y portada del MP3) ----------
function leerID3(arrayBuffer) {
  const b = new Uint8Array(arrayBuffer);
  if (b.length < 10 || String.fromCharCode(b[0], b[1], b[2]) !== 'ID3') return {};
  const ver = b[3];
  if (ver < 3) return {};
  const syncsafe = i => (b[i] << 21) | (b[i + 1] << 14) | (b[i + 2] << 7) | b[i + 3];
  const u32 = i => ((b[i] << 24) >>> 0) + (b[i + 1] << 16) + (b[i + 2] << 8) + b[i + 3];
  const fin = 10 + syncsafe(6);
  let p = 10;
  if (b[5] & 0x40) p += ver === 4 ? syncsafe(10) : u32(10) + 4;
  const texto = d => {
    const enc = d[0], cuerpo = d.subarray(1);
    const dec = enc === 1 ? 'utf-16' : enc === 2 ? 'utf-16be' : enc === 3 ? 'utf-8' : 'latin1';
    try { return new TextDecoder(dec).decode(cuerpo).replace(/\u0000/g, ' ').replace(/\s+/g, ' ').trim(); } catch { return ''; }
  };
  const out = {};
  while (p + 10 <= Math.min(fin, b.length)) {
    const id = String.fromCharCode(b[p], b[p + 1], b[p + 2], b[p + 3]);
    if (!/^[A-Z0-9]{4}$/.test(id)) break;
    const tam = ver === 4 ? syncsafe(p + 4) : u32(p + 4);
    if (tam <= 0 || p + 10 + tam > b.length) break;
    const d = b.subarray(p + 10, p + 10 + tam);
    if (['TIT2', 'TPE1', 'TALB', 'TCON', 'TPE2'].includes(id)) out[id] = texto(d);
    if (id === 'APIC' && !out.APIC) {
      const enc = d[0]; let i = 1;
      while (i < d.length && d[i] !== 0) i++;
      const mime = new TextDecoder('latin1').decode(d.subarray(1, i)) || 'image/jpeg'; i += 2; // fin del mime + tipo de imagen
      if (enc === 1 || enc === 2) { while (i + 1 < d.length && !(d[i] === 0 && d[i + 1] === 0)) i += 2; i += 2; }
      else { while (i < d.length && d[i] !== 0) i++; i++; }
      if (i < d.length) out.APIC = new Blob([d.subarray(i)], { type: mime.includes('/') ? mime : 'image/' + mime.toLowerCase() });
    }
    p += 10 + tam;
  }
  return out;
}
function tipoAudioCliente(b) {
  if (b.length < 12) return null;
  const s = (a, z) => String.fromCharCode(...b.subarray(a, z));
  if (s(0, 3) === 'ID3' || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0)) return 'MP3';
  if (s(4, 8) === 'ftyp') return 'M4A';
  if (s(0, 4) === 'OggS') return 'OGG';
  if (s(0, 4) === 'RIFF' && s(8, 12) === 'WAVE') return 'WAV';
  return null;
}
function duracionArchivo(file) {
  return new Promise(resolve => {
    const a = document.createElement('audio'), url = URL.createObjectURL(file);
    a.preload = 'metadata';
    a.onloadedmetadata = () => { resolve(isFinite(a.duration) ? a.duration : 0); URL.revokeObjectURL(url); };
    a.onerror = () => { resolve(0); URL.revokeObjectURL(url); };
    a.src = url;
  });
}

// ---------- Reproductor global ----------
const Player = {
  audio: new Audio(), queue: [], index: -1, contado: new Set(),
  get actual() { return this.queue[this.index]; },
  montar() {
    if ($('#player-bar')) return;
    const bar = document.createElement('div');
    bar.id = 'player-bar'; bar.hidden = true;
    bar.innerHTML = `<div class="pl-info"><span class="pl-cover"></span><div class="pl-text"><div class="name ellipsis pl-title"></div><div class="muted small ellipsis pl-artist"></div></div></div>
      <div class="pl-center"><div class="pl-controls">
        <button class="icon-btn" data-pl="prev" aria-label="Anterior">${icon('prev', 'sm')}</button>
        <button class="pl-play" data-pl="toggle" aria-label="Reproducir o pausar">${icon('play')}</button>
        <button class="icon-btn" data-pl="next" aria-label="Siguiente">${icon('next', 'sm')}</button></div>
        <div class="pl-progress"><span class="pl-t small muted">0:00</span><input type="range" class="pl-seek" min="0" max="1000" value="0" aria-label="Posición"><span class="pl-d small muted">0:00</span></div></div>
      <div class="pl-right"><span class="muted">${icon('volume', 'sm')}</span><input type="range" class="pl-vol" min="0" max="1" step="0.05" value="1" aria-label="Volumen">
        <button class="icon-btn" data-pl="close" aria-label="Cerrar reproductor">${icon('x', 'sm')}</button></div>`;
    document.body.append(bar);
    bar.addEventListener('click', e => {
      const b = e.target.closest('[data-pl]'); if (!b) return;
      ({ prev: () => this.prev(), next: () => this.next(), toggle: () => this.toggle(), close: () => this.cerrar() })[b.dataset.pl]();
    });
    const seek = $('.pl-seek', bar);
    seek.oninput = () => { if (this.audio.duration) this.audio.currentTime = (seek.value / 1000) * this.audio.duration; };
    $('.pl-vol', bar).oninput = e => { this.audio.volume = Number(e.target.value); };
    const a = this.audio;
    a.addEventListener('timeupdate', () => {
      if (!a.duration) return;
      if (document.activeElement !== seek) seek.value = Math.round((a.currentTime / a.duration) * 1000);
      $('.pl-t', bar).textContent = fmtTiempo(a.currentTime); $('.pl-d', bar).textContent = fmtTiempo(a.duration);
    });
    a.addEventListener('play', () => this.pintar()); a.addEventListener('pause', () => this.pintar());
    a.addEventListener('ended', () => this.next(true));
    a.addEventListener('error', () => { if (this.actual) toast('No se pudo reproducir esta canción', 'error'); });
    if ('mediaSession' in navigator) {
      navigator.mediaSession.setActionHandler('play', () => a.play());
      navigator.mediaSession.setActionHandler('pause', () => a.pause());
      navigator.mediaSession.setActionHandler('previoustrack', () => this.prev());
      navigator.mediaSession.setActionHandler('nexttrack', () => this.next());
    }
  },
  reproducir(lista, i) {
    this.montar();
    this.queue = lista.slice(); this.index = i;
    const s = this.actual; if (!s) return;
    this.audio.src = `/api/music/${s.id}/audio`;
    this.audio.play().catch(() => {});
    if (!this.contado.has(s.id)) { this.contado.add(s.id); api('POST', `/api/music/${s.id}/play`).catch(() => {}); }
    if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: s.title, artist: s.artist || 'Artista desconocido', album: s.album || 'Ondas', artwork: s.cover ? [{ src: s.cover, sizes: '512x512' }] : [] });
    this.pintar();
  },
  toggle() { if (!this.actual) return; this.audio.paused ? this.audio.play().catch(() => {}) : this.audio.pause(); },
  next(auto) { if (this.index < this.queue.length - 1) this.reproducir(this.queue, this.index + 1); else if (!auto) toast('Es la última canción de la lista'); },
  prev() { if (this.audio.currentTime > 4 || this.index === 0) this.audio.currentTime = 0; else this.reproducir(this.queue, this.index - 1); },
  cerrar() { this.audio.pause(); this.queue = []; this.index = -1; $('#player-bar').hidden = true; document.body.classList.remove('has-player'); this.marcarFilas(); },
  pintar() {
    const bar = $('#player-bar'), s = this.actual; if (!bar || !s) return;
    bar.hidden = false; document.body.classList.add('has-player');
    $('.pl-cover', bar).innerHTML = portadaSong(s, 44);
    $('.pl-title', bar).textContent = s.title; $('.pl-artist', bar).textContent = s.artist || 'Artista desconocido';
    $('.pl-play', bar).innerHTML = icon(this.audio.paused ? 'play' : 'pause');
    this.marcarFilas();
  },
  marcarFilas() {
    $$('.song-row').forEach(r => {
      const on = this.actual && Number(r.dataset.song) === this.actual.id;
      r.classList.toggle('playing', !!on);
      const b = $('.song-play', r); if (b) b.innerHTML = icon(on && !this.audio.paused ? 'pause' : 'play', 'sm');
    });
  },
};

// ---------- Vista de Música ----------
const MU = { scope: 'all', genre: '', q: '', sort: '', songs: [], genres: [] };
views.musica = async view => {
  Player.montar();
  const rid = state.renderId;
  view.innerHTML = `<div class="page-head"><h1>Música</h1><span class="spacer"></span><button class="btn btn-primary btn-sm" id="mu-upload">${icon('upload', 'sm')} Subir canción</button></div>
    <div class="mu-hero card"><div class="mu-hero-ico">${icon('music')}</div><div><b>Tu música en Ondas</b><div class="muted small">Sube tus MP3: leemos su título, artista y portada, y la IA detecta el género automáticamente. Sigue sonando mientras navegas.</div></div></div>
    <div class="mu-toolbar">
      <div class="tabs">${[['all', '', 'Todo'], ['all', 'plays', 'Más escuchadas'], ['mine', '', 'Mis canciones']].map(([sc, so, l]) =>
        `<button class="tab ${MU.scope === sc && MU.sort === so ? 'active' : ''}" data-scope="${sc}" data-sort="${so}">${l}</button>`).join('')}</div>
      <form class="search-box" id="mu-search" style="flex:1;min-width:180px">${icon('search', 'sm')}<input class="input" name="q" placeholder="Buscar canción, artista o álbum" value="${esc(MU.q)}" autocomplete="off"></form>
    </div>
    <div class="chips" id="mu-genres"></div>
    <div id="mu-list" style="margin-top:12px">${'<div class="card"><div class="skeleton"></div></div>'}</div>`;
  $('#mu-upload').onclick = () => abrirSubida();
  $$('[data-scope]', view).forEach(b => b.onclick = () => { MU.scope = b.dataset.scope; MU.sort = b.dataset.sort; views.musica(view); });
  $('#mu-search').onsubmit = e => { e.preventDefault(); MU.q = e.target.q.value.trim(); cargar(); };
  async function cargar() {
    const p = new URLSearchParams({ scope: MU.scope, sort: MU.sort, genre: MU.genre, q: MU.q });
    try {
      const d = await api('GET', '/api/music?' + p);
      if (rid !== state.renderId) return;
      MU.songs = d.songs; MU.genres = d.genres;
      pintarLista(view);
    } catch (e) { $('#mu-list').innerHTML = `<div class="card">${emptyState('x', 'No se pudo cargar la música', esc(e.message))}</div>`; }
  }
  await cargar();
};

function pintarLista(view) {
  const usados = MU.genre ? [MU.genre] : [];
  $('#mu-genres').innerHTML = `<button class="chip chip-btn ${!MU.genre ? 'on' : ''}" data-g="">Todos los géneros</button>` +
    MU.genres.map(g => `<button class="chip chip-btn ${MU.genre === g ? 'on' : ''}" data-g="${esc(g)}">${esc(g)}</button>`).join('');
  $$('#mu-genres [data-g]').forEach(b => b.onclick = () => { MU.genre = b.dataset.g; views.musica(view); });
  const list = $('#mu-list');
  if (!MU.songs.length) {
    list.innerHTML = `<div class="card">${emptyState('music', MU.scope === 'mine' ? 'Aún no subiste canciones' : 'No hay canciones aquí todavía', 'Toca "Subir canción" para agregar la primera.')}</div>`;
    return;
  }
  list.innerHTML = `<div class="card">${MU.songs.map((s, i) => `<div class="song-row" data-song="${s.id}" data-i="${i}">
      <button class="song-play" aria-label="Reproducir">${icon('play', 'sm')}</button>
      ${portadaSong(s)}
      <div class="song-meta"><div class="name ellipsis">${esc(s.title)}</div>
        <div class="muted small ellipsis">${esc(s.artist || 'Artista desconocido')}${s.album ? ' · ' + esc(s.album) : ''}</div>
        <div class="song-tags">${s.genre ? `<span class="pill">${s.genre_source === 'ia' ? '✨ ' : ''}${esc(s.genre)}</span>` : '<span class="pill">✨ clasificando…</span>'}
          <span class="muted small">${s.plays} ${s.plays === 1 ? 'reproducción' : 'reproducciones'} · subida por @${esc(s.uploader.username)}</span></div></div>
      <span class="muted small song-dur">${fmtTiempo(s.duration)}</span>
      ${s.uploader.id === state.me.id ? `<button class="icon-btn" data-edit="${s.id}" aria-label="Editar">${icon('pencil', 'sm')}</button><button class="icon-btn" data-del="${s.id}" aria-label="Borrar">${icon('trash', 'sm')}</button>` : ''}
    </div>`).join('')}</div>`;
  list.onclick = async e => {
    const ed = e.target.closest('[data-edit]'), del = e.target.closest('[data-del]'), row = e.target.closest('.song-row');
    if (ed) return abrirEdicion(MU.songs.find(s => s.id === Number(ed.dataset.edit)));
    if (del) {
      const s = MU.songs.find(x => x.id === Number(del.dataset.del));
      if (!confirm(`¿Borrar "${s.title}"? No se puede deshacer.`)) return;
      try { await api('DELETE', `/api/music/${s.id}`); if (Player.actual?.id === s.id) Player.cerrar(); toast('Canción eliminada'); views.musica($('#view')); } catch (err) { toast(err.message, 'error'); }
      return;
    }
    if (row) {
      const i = Number(row.dataset.i);
      if (Player.actual && Player.actual.id === MU.songs[i].id) Player.toggle(); else Player.reproducir(MU.songs, i);
    }
  };
  Player.marcarFilas();
  // Si alguna canción está esperando su género, vuelve a mirar en unos segundos.
  if (MU.songs.some(s => !s.genre)) setTimeout(() => { if (location.hash.startsWith('#/musica')) api('GET', '/api/music?' + new URLSearchParams({ scope: MU.scope, sort: MU.sort, genre: MU.genre, q: MU.q })).then(d => { MU.songs = d.songs; pintarLista(view); }).catch(() => {}); }, 6000);
}

// ---------- Subir / editar ----------
function formularioCancion(s = {}, generos) {
  return `
    <div class="mu-form-top">
      <div class="mu-cover-pick" id="mf-cover" title="Cambiar portada">${s.cover ? `<img src="${esc(s.cover)}" alt="">` : icon('music')}<span class="img-pick">${icon('camera')}</span></div>
      <div style="flex:1;min-width:0">
        <label class="field"><span>Nombre de la canción *</span><input class="input" name="title" maxlength="120" required value="${esc(s.title || '')}"></label>
        <label class="field"><span>Artista</span><input class="input" name="artist" maxlength="120" value="${esc(s.artist || '')}" placeholder="¿Quién la canta?"></label>
      </div>
    </div>
    <label class="field"><span>Álbum</span><input class="input" name="album" maxlength="120" value="${esc(s.album || '')}"></label>
    <label class="field"><span>Género</span><select class="input" name="genre">
      <option value="">✨ Detectar automáticamente con IA</option>
      ${generos.map(g => `<option ${s.genre === g ? 'selected' : ''}>${esc(g)}</option>`).join('')}</select></label>`;
}

function abrirSubida() {
  let archivo = null, portada, duracion = 0;
  openModal('Subir canción', `
    <label class="mu-drop" id="mf-drop"><input type="file" id="mf-file" accept=".mp3,audio/mpeg,.m4a,audio/mp4,.ogg,audio/ogg,.wav,audio/wav" hidden>
      ${icon('upload')}<b>Elige un archivo de música</b><span class="muted small">MP3 (recomendado), M4A, OGG o WAV · máximo 25 MB</span></label>
    <div id="mf-detect"></div>
    <form id="mf-form" hidden>${formularioCancion({}, MU.genres)}
      <div class="mu-progress" hidden><span></span></div>
      <div class="row"><span class="spacer"></span><button class="btn btn-primary" type="submit">Subir a Ondas</button></div></form>`, {
    onMount: m => {
      const input = $('#mf-file', m), form = $('#mf-form', m);
      const drop = $('#mf-drop', m);
      drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('over'); });
      drop.addEventListener('dragleave', () => drop.classList.remove('over'));
      drop.addEventListener('drop', e => { e.preventDefault(); drop.classList.remove('over'); if (e.dataTransfer.files[0]) elegir(e.dataTransfer.files[0]); });
      input.onchange = () => input.files[0] && elegir(input.files[0]);
      async function elegir(f) {
        const cab = new Uint8Array(await f.slice(0, 16).arrayBuffer());
        const tipo = tipoAudioCliente(cab);
        if (!tipo) { $('#mf-detect', m).innerHTML = `<div class="callout key">❌ "${esc(f.name)}" no es un archivo de música válido.</div>`; return; }
        if (f.size > 25 * 1048576) { $('#mf-detect', m).innerHTML = `<div class="callout key">❌ El archivo pesa ${fmtMB(f.size)}: el máximo es 25 MB.</div>`; return; }
        archivo = f; duracion = await duracionArchivo(f);
        const tags = tipo === 'MP3' ? leerID3(await f.slice(0, Math.min(f.size, 3 * 1048576)).arrayBuffer()) : {};
        const base = f.name.replace(/\.[^.]+$/, '').replace(/[_]+/g, ' ').trim();
        const [artistaNombre, tituloNombre] = base.includes(' - ') ? base.split(' - ', 2) : ['', base];
        form.title.value = tags.TIT2 || tituloNombre || base;
        form.artist.value = tags.TPE1 || tags.TPE2 || artistaNombre;
        form.album.value = tags.TALB || '';
        const g = tags.TCON && MU.genres.find(x => tags.TCON.toLowerCase().includes(x.toLowerCase().split(' ')[0]));
        form.genre.value = g || '';
        if (tags.APIC) {
          try { portada = await readImage(new File([tags.APIC], 'portada', { type: tags.APIC.type }), 600); $('#mf-cover', m).innerHTML = `<img src="${portada}" alt=""><span class="img-pick">${icon('camera')}</span>`; } catch {}
        }
        $('#mf-detect', m).innerHTML = `<div class="callout note">🎵 <b>Clasificado como música (${tipo})</b> · ${fmtTiempo(duracion)} · ${fmtMB(f.size)}${Object.keys(tags).length ? ' · etiquetas del archivo leídas' : ''}${tags.APIC ? ' · portada incluida' : ''}.<br><span class="small">${esc(f.name)}</span></div>`;
        drop.hidden = true; form.hidden = false; form.title.focus();
      }
      $('#mf-cover', m).onclick = async () => {
        const f = await pickImage(); if (!f) return;
        try { portada = await readImage(f, 600); $('#mf-cover', m).innerHTML = `<img src="${portada}" alt=""><span class="img-pick">${icon('camera')}</span>`; } catch (e) { toast(e.message, 'error'); }
      };
      form.onsubmit = e => {
        e.preventDefault();
        if (!archivo) return;
        const btn = $('button[type=submit]', form); btn.disabled = true;
        const bar = $('.mu-progress', form); bar.hidden = false;
        const p = new URLSearchParams({ title: form.title.value.trim(), artist: form.artist.value.trim(), album: form.album.value.trim(), genre: form.genre.value, duration: String(duracion) });
        const xhr = new XMLHttpRequest();
        xhr.open('POST', '/api/music?' + p);
        xhr.setRequestHeader('Content-Type', 'application/octet-stream');
        xhr.upload.onprogress = ev => { if (ev.lengthComputable) $('span', bar).style.width = Math.round((ev.loaded / ev.total) * 100) + '%'; };
        xhr.onload = async () => {
          let d = {}; try { d = JSON.parse(xhr.responseText); } catch {}
          if (xhr.status !== 201) { toast(d.error || 'No se pudo subir la canción', 'error'); btn.disabled = false; bar.hidden = true; return; }
          if (portada) { try { await api('PUT', `/api/music/${d.song.id}`, { cover: portada }); } catch (err) { toast(err.message, 'error'); } }
          closeModal(); toast(form.genre.value ? '¡Canción subida!' : '¡Canción subida! La IA está detectando el género…');
          MU.scope = 'mine'; MU.sort = ''; MU.genre = '';
          if (location.hash.startsWith('#/musica')) views.musica($('#view')); else location.hash = '#/musica';
        };
        xhr.onerror = () => { toast('Error de conexión al subir', 'error'); btn.disabled = false; };
        xhr.send(archivo);
      };
    },
  });
}

function abrirEdicion(s) {
  let portada;
  openModal('Editar canción', `<form id="me-form">${formularioCancion(s, MU.genres)}
    <div class="row">${s.cover ? '<button type="button" class="btn btn-ghost btn-sm" id="me-nocover">Quitar portada</button>' : ''}<span class="spacer"></span><button class="btn btn-primary" type="submit">Guardar</button></div></form>`, {
    onMount: m => {
      const form = $('#me-form', m);
      $('#mf-cover', m).onclick = async () => {
        const f = await pickImage(); if (!f) return;
        try { portada = await readImage(f, 600); $('#mf-cover', m).innerHTML = `<img src="${portada}" alt=""><span class="img-pick">${icon('camera')}</span>`; } catch (e) { toast(e.message, 'error'); }
      };
      $('#me-nocover', m)?.addEventListener('click', () => { portada = null; $('#mf-cover', m).innerHTML = `${icon('music')}<span class="img-pick">${icon('camera')}</span>`; });
      form.onsubmit = async e => {
        e.preventDefault();
        const body = { title: form.title.value, artist: form.artist.value, album: form.album.value, genre: form.genre.value };
        if (portada !== undefined) body.cover = portada;
        try { await api('PUT', `/api/music/${s.id}`, body); closeModal(); toast('Canción actualizada'); views.musica($('#view')); } catch (err) { toast(err.message, 'error'); }
      };
    },
  });
}
