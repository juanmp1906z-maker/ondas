'use strict';
/* Ondas — cliente SPA sin dependencias */

// ---------- iconos ----------
const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  explore: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  bell: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  bookmark: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
  comment: '<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9 9 0 0 1-4-.9L3 20l1.1-4.2A8.4 8.4 0 0 1 3 11.5 8.5 8.5 0 0 1 12 3a8.5 8.5 0 0 1 9 8.5z"/>',
  share: '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="m16 6-4-4-4 4"/><path d="M12 2v13"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
  smile: '<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9h.01M15 9h.01"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  more: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
  trash: '<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0-1 14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L4 6"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  back: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
  send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  feather: '<path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><path d="M16 8 2 22M17.5 15H9"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  wave: '<path d="M2 14c3-5 6-5 9 0s6 5 9 0 3-3 2-2"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  book: '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
  flask: '<path d="M9 3h6M10 3v6.2L4.6 18.4A1.7 1.7 0 0 0 6.1 21h11.8a1.7 1.7 0 0 0 1.5-2.6L14 9.2V3"/><path d="M7.2 14h9.6"/>',
  game: '<rect x="2" y="6" width="20" height="12" rx="4"/><path d="M6 12h4M8 10v4M15 11h.01M18 13h.01"/>',
  expand: '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>',
  music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  play: '<path d="M7 4v16l13-8z" fill="currentColor"/>',
  pause: '<rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor"/>',
  next: '<path d="M5 4l10 8-10 8z" fill="currentColor"/><path d="M19 5v14"/>',
  prev: '<path d="M19 20L9 12l10-8z" fill="currentColor"/><path d="M5 19V5"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5M12 3v12"/>',
  pencil: '<path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>',
  sparkle: '<path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/><path d="M19 3v4M17 5h4"/>',
  volume: '<path d="M11 5L6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
};
const icon = (name, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;

// ---------- utilidades ----------
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function api(method, url, body) {
  const res = await fetch(url, { method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && state.me && !url.includes('/login')) { state.me = null; renderAuth(); }
    throw new Error(data.error || 'Algo salió mal');
  }
  return data;
}

function toast(msg, type = '') {
  const el = document.createElement('div');
  el.className = `toast ${type}`; el.textContent = msg;
  $('#toast-root').append(el);
  setTimeout(() => el.remove(), 2800);
}

function timeAgo(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return 'ahora';
  if (s < 3600) return `${Math.floor(s / 60)} min`;
  if (s < 86400) return `${Math.floor(s / 3600)} h`;
  if (s < 604800) return `${Math.floor(s / 86400)} d`;
  return new Date(ts).toLocaleDateString('es', { day: 'numeric', month: 'short' });
}
const fullDate = ts => new Date(ts).toLocaleString('es', { dateStyle: 'medium', timeStyle: 'short' });
const fmtNum = n => n >= 1e6 ? (n / 1e6).toFixed(1) + ' M' : n >= 1e4 ? (n / 1e3).toFixed(1) + ' k' : String(n);

function avatar(u, size = 44) {
  const initials = esc((u.name || u.username || '?').split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase());
  const inner = u.avatar ? `<img src="${esc(u.avatar)}" alt="">` : initials;
  return `<span class="avatar" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.38)}px">${inner}</span>`;
}

function formatText(text) {
  let s = esc(text);
  s = s.replace(/`([^`\n]+)`/g, '<code>$1</code>');
  s = s.replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)])/g, (m, url) => {
    const texto = /news\.google\.com/.test(url) ? '🔗 Leer la noticia completa' : url.length > 48 ? url.replace(/^https?:\/\/(www\.)?/, '').slice(0, 40) + '…' : url;
    return `<a href="${url}" target="_blank" rel="noopener noreferrer" data-stop>${texto}</a>`;
  });
  s = s.replace(/(^|[^\w&])#([\p{L}\p{N}_]+)/gu, (m, pre, tag) => `${pre}<a href="#/explore?tag=${encodeURIComponent(tag)}" data-stop>#${tag}</a>`);
  s = s.replace(/(^|[^\w])@([a-zA-Z0-9_]{3,20})/g, (m, pre, u) => `${pre}<a href="#/u/${u.toLowerCase()}" data-stop>@${u}</a>`);
  return s;
}

function readImage(file, maxSize = 1600) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) return reject(new Error('El archivo no es una imagen'));
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen'));
    reader.onload = () => {
      if (file.type === 'image/gif') return file.size > 5e6 ? reject(new Error('El GIF supera 5 MB')) : resolve(reader.result);
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL(file.type === 'image/png' ? 'image/png' : 'image/jpeg', 0.86));
      };
      img.onerror = () => reject(new Error('Imagen no válida'));
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function pickImage() {
  return new Promise(resolve => {
    const inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'image/png,image/jpeg,image/gif,image/webp';
    inp.onchange = () => resolve(inp.files[0] || null);
    inp.click();
  });
}

// ---------- estado ----------
const state = { me: null, unreadNotif: 0, unreadMsgs: 0, posts: new Map(), pollTimer: null, chatTimer: null, renderId: 0 };
const EMOJIS = ['😀','😂','😍','🥰','😎','🤔','😅','😭','🙌','👏','👍','🔥','✨','🎉','❤️','💜','🌊','☀️','🌙','📷','🎵','☕','🍕','🚀'];

// ---------- modales ----------
function openModal(title, bodyHtml, { onMount, wide } = {}) {
  closeModal();
  const root = $('#modal-root');
  root.innerHTML = `<div class="modal-backdrop"><div class="modal" role="dialog" aria-modal="true" ${wide ? 'style="max-width:640px"' : ''}>
    <div class="modal-head"><button class="icon-btn" data-close aria-label="Cerrar">${icon('x')}</button><h3>${esc(title)}</h3></div>
    <div class="modal-body">${bodyHtml}</div></div></div>`;
  const bd = $('.modal-backdrop', root);
  bd.addEventListener('mousedown', e => { if (e.target === bd) closeModal(); });
  $('[data-close]', root).onclick = closeModal;
  onMount?.($('.modal', root));
}
function closeModal() { $('#modal-root').innerHTML = ''; }
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); $('.lightbox')?.remove(); } });

function lightbox(src) {
  const el = document.createElement('div');
  el.className = 'lightbox'; el.innerHTML = `<img src="${esc(src)}" alt="">`;
  el.onclick = () => el.remove();
  document.body.append(el);
}

// ---------- autenticación ----------
function renderAuth(mode = 'login') {
  stopTimers();
  $('#app').innerHTML = `
  <div class="auth">
    <section class="auth-hero">
      <div class="brand"><span class="brand-logo">${icon('wave')}</span>Ondas</div>
      <div style="position:relative;z-index:1">
        <h1>Comparte lo que te mueve.</h1>
        <p>Publica momentos, sigue a gente interesante y conversa en tiempo real con tu comunidad.</p>
      </div>
      <div class="auth-features">
        <span>${icon('image', 'sm')} Fotos</span><span>${icon('comment', 'sm')} Comentarios</span>
        <span>${icon('mail', 'sm')} Mensajes</span><span>${icon('users', 'sm')} Comunidad</span>
      </div>
    </section>
    <section class="auth-form">
      <form class="auth-box" id="auth-form" novalidate>
        <h2>${mode === 'login' ? 'Bienvenido de nuevo' : 'Crea tu cuenta'}</h2>
        <p class="muted" style="margin:0 0 22px">${mode === 'login' ? 'Inicia sesión para ver tu feed.' : 'Es gratis y tarda menos de un minuto.'}</p>
        ${mode === 'register' ? `<label class="field"><span>Nombre</span><input class="input" name="name" autocomplete="name" required maxlength="50" placeholder="Cómo quieres que te vean"></label>` : ''}
        <label class="field"><span>Usuario</span>
          <div class="input-wrap"><span class="input-prefix">@</span><input class="input has-prefix" name="username" autocomplete="username" required maxlength="20" autocapitalize="off" spellcheck="false" ${mode === 'register' ? 'placeholder="tu_usuario"' : ''}></div>
          ${mode === 'register' ? '<small class="hint" id="user-hint">3-20 caracteres: letras, números o _</small>' : ''}</label>
        <label class="field"><span>Contraseña</span>
          <div class="input-wrap"><input class="input" name="password" type="password" autocomplete="${mode === 'login' ? 'current-password' : 'new-password'}" required>
            <button type="button" class="pw-toggle" data-pw-toggle aria-label="Mostrar contraseña">Mostrar</button></div>
          ${mode === 'register' ? '<div class="strength"><i></i><i></i><i></i><i></i></div><small class="hint" id="pw-hint">Mínimo 8 caracteres, con letras y números</small>' : ''}</label>
        ${mode === 'register' ? `<label class="field"><span>Repite la contraseña</span><input class="input" name="password_confirm" type="password" autocomplete="new-password" required></label>` : ''}
        <div class="error-msg" id="auth-error" role="alert"></div>
        <button class="btn btn-primary" type="submit">${mode === 'login' ? 'Iniciar sesión' : 'Registrarme'}</button>
        <div class="auth-switch">${mode === 'login' ? '¿No tienes cuenta? <a data-mode="register">Regístrate</a>' : '¿Ya tienes cuenta? <a data-mode="login">Inicia sesión</a>'}</div>
        ${mode === 'login' ? `<div class="demo-hint">Prueba con la cuenta demo: usuario <b>demo</b> · contraseña <b>demo1234</b></div>` : ''}
      </form>
    </section>
  </div>`;
  $('[data-mode]').onclick = e => renderAuth(e.target.dataset.mode);
  const form = $('#auth-form');
  $('[data-pw-toggle]', form).onclick = e => {
    const show = form.password.type === 'password';
    $$('input[type=password], input[data-pw]', form).forEach(i => { i.type = show ? 'text' : 'password'; i.dataset.pw = '1'; });
    e.currentTarget.textContent = show ? 'Ocultar' : 'Mostrar';
  };
  if (mode === 'register') {
    let t;
    const hint = $('#user-hint');
    form.username.oninput = () => {
      clearTimeout(t);
      const v = form.username.value.trim().toLowerCase().replace(/^@/, '');
      hint.className = 'hint'; hint.textContent = '3-20 caracteres: letras, números o _';
      if (!v) return;
      if (!/^[a-z0-9_]{3,20}$/.test(v)) { hint.className = 'hint bad'; hint.textContent = 'Solo letras, números o _ (3-20 caracteres)'; return; }
      t = setTimeout(async () => {
        try {
          const r = await api('GET', `/api/username-available?u=${encodeURIComponent(v)}`);
          if (form.username.value.trim().toLowerCase().replace(/^@/, '') !== v) return;
          hint.className = `hint ${r.available ? 'good' : 'bad'}`;
          hint.textContent = r.available ? `✓ @${v} está disponible` : `@${v} ya está en uso`;
        } catch {}
      }, 300);
    };
    form.password.oninput = () => {
      const p = form.password.value;
      const score = !p ? 0 : [p.length >= 8, /[a-z]/i.test(p) && /\d/.test(p), /[A-Z]/.test(p) && /[a-z]/.test(p), p.length >= 12 || /[^\w]/.test(p)].filter(Boolean).length;
      $('.strength', form).dataset.score = score;
      const labels = ['Mínimo 8 caracteres, con letras y números', 'Débil', 'Aceptable', 'Buena', 'Muy segura'];
      $('#pw-hint').textContent = labels[score];
    };
  }
  form.onsubmit = async e => {
    e.preventDefault();
    const err = $('#auth-error'); err.textContent = '';
    const fd = Object.fromEntries(new FormData(e.target));
    if (mode === 'register') {
      if (fd.password.length < 8 || !/[a-z]/i.test(fd.password) || !/\d/.test(fd.password)) return (err.textContent = 'La contraseña debe tener al menos 8 caracteres, con letras y números');
      if (fd.password !== fd.password_confirm) return (err.textContent = 'Las contraseñas no coinciden');
    }
    const btn = $('button[type=submit]', e.target); btn.disabled = true;
    try {
      const data = await api('POST', `/api/${mode}`, fd);
      state.me = data.user;
      if (!location.hash || location.hash === '#') location.hash = '#/';
      startApp();
    } catch (err) { $('#auth-error').textContent = err.message; btn.disabled = false; }
  };
}

// ---------- shell ----------
const NAV = [
  ['#/', 'home', 'Inicio'], ['#/asistente', 'sparkle', 'Onda IA'], ['#/estudio', 'book', 'Estudiar'], ['#/lab', 'flask', 'Laboratorio'], ['#/musica', 'music', 'Música'], ['#/juegos', 'game', 'Juegos'], ['#/explore', 'explore', 'Explorar'], ['#/notifications', 'bell', 'Notificaciones', 'notif'],
  ['#/messages', 'mail', 'Mensajes', 'msgs'], ['#/bookmarks', 'bookmark', 'Guardados'], ['@me', 'user', 'Perfil'], ['#/settings', 'settings', 'Ajustes'],
];

function renderShell() {
  const me = state.me;
  const href = h => h === '@me' ? `#/u/${me.username}` : h;
  $('#app').innerHTML = `
  <div class="shell">
    <nav class="sidebar">
      <a class="brand" href="#/"><span class="brand-logo">${icon('wave')}</span>Ondas</a>
      ${NAV.map(([h, ic, label, badge]) => `<a class="nav-link" href="${href(h)}" data-nav="${href(h)}">${icon(ic)}<span>${label}</span>${badge ? `<span class="badge" data-badge="${badge}" hidden></span>` : ''}</a>`).join('')}
      <button class="btn btn-primary" data-action="compose">${icon('feather', 'sm')} Publicar</button>
      <div class="me-card" data-href="#/u/${esc(me.username)}">
        ${avatar(me, 40)}
        <div class="who"><div class="name ellipsis">${esc(me.name)}</div><div class="handle small ellipsis">@${esc(me.username)}</div></div>
        <button class="icon-btn" data-action="logout" title="Cerrar sesión" aria-label="Cerrar sesión">${icon('logout', 'sm')}</button>
      </div>
    </nav>
    <main class="main">
      <div class="mobile-top"><a class="brand" href="#/"><span class="brand-logo">${icon('wave')}</span>Ondas</a>
        <span class="row" style="gap:2px"><a href="#/notifications" class="icon-btn" aria-label="Notificaciones" style="position:relative">${icon('bell')}<span class="badge" data-badge="notif" hidden style="position:absolute;top:0;right:0;min-width:16px;height:16px;font-size:10px"></span></a>
        <a href="#/settings" class="icon-btn" aria-label="Ajustes">${icon('settings')}</a></span></div>
      <div id="view"></div>
    </main>
    <aside class="aside" id="aside"></aside>
  </div>
  <nav class="mobile-bar">
    ${NAV.filter(n => !['#/bookmarks', '#/settings', '#/explore', '#/asistente', '#/notifications', '#/lab'].includes(n[0])).map(([h, ic, label, badge]) => `<a href="${href(h)}" data-nav="${href(h)}" aria-label="${label}">${icon(ic)}${badge ? `<span class="badge" data-badge="${badge}" hidden></span>` : ''}</a>`).join('')}
  </nav>
  <button class="btn btn-primary fab" data-action="compose" aria-label="Publicar">${icon('plus')}</button>`;
  renderAside();
  updateBadges();
}

async function renderAside() {
  const aside = $('#aside'); if (!aside) return;
  aside.innerHTML = `
    <form class="search-box" id="aside-search">${icon('search', 'sm')}<input class="input" name="q" placeholder="Buscar en Ondas" autocomplete="off"></form>
    <div class="card card-pad"><h3 class="section-title">Tendencias</h3><div id="trends"><div class="muted small">Cargando…</div></div></div>
    <div class="card card-pad"><h3 class="section-title">A quién seguir</h3><div id="suggest"><div class="muted small">Cargando…</div></div></div>
    <div class="muted small" style="padding:0 6px">© ${new Date().getFullYear()} Ondas · Hecho con 💜</div>`;
  $('#aside-search').onsubmit = e => { e.preventDefault(); const q = e.target.q.value.trim(); if (q) location.hash = `#/explore?q=${encodeURIComponent(q)}`; };
  try {
    const [{ tags }, { users }] = await Promise.all([api('GET', '/api/trending'), api('GET', '/api/suggestions')]);
    $('#trends').innerHTML = tags.length ? tags.map((t, i) => `<a class="trend" href="#/explore?tag=${encodeURIComponent(t.tag.slice(1))}">
      <div class="muted small">${i + 1} · Tendencia</div><div class="trend-tag">${esc(t.tag)}</div><div class="muted small">${t.count} ${t.count === 1 ? 'publicación' : 'publicaciones'}</div></a>`).join('')
      : '<div class="muted small">Aún no hay tendencias.</div>';
    $('#suggest').innerHTML = users.length ? users.map(u => userRow(u, true)).join('') : '<div class="muted small">¡Ya sigues a todos!</div>';
  } catch {}
}

function userRow(u, compact = false) {
  const isMe = u.id === state.me.id;
  return `<div class="user-row" data-href="#/u/${esc(u.username)}" style="cursor:pointer">
    ${avatar(u, compact ? 40 : 46)}
    <div class="who"><div class="name ellipsis">${esc(u.name)}</div><div class="handle small ellipsis">@${esc(u.username)}${u.follows_you ? ' <span class="pill">Te sigue</span>' : ''}</div>
      ${!compact && u.bio ? `<div class="small ellipsis" style="margin-top:2px">${esc(u.bio)}</div>` : ''}</div>
    ${isMe ? '' : followBtn(u)}
  </div>`;
}
const verif = u => u && u.username === 'ondas' ? '<span class="verif" title="Cuenta oficial de Ondas">✔</span>' : '';
const callBtns = (u, cls = 'btn') => u.username === 'ondas' ? '' : ['0', '1'].map(v => `<button class="${cls}" data-action="call" data-video="${v}" data-uid="${u.id}" data-user="${esc(u.username)}" data-name="${esc(u.name)}" data-avatar="${esc(u.avatar || '')}" title="${v === '1' ? 'Videollamada' : 'Llamada de voz'}" aria-label="${v === '1' ? 'Videollamada' : 'Llamada de voz'}">${v === '1' ? '🎥' : '📞'}</button>`).join('');
const followBtn = u =>`<button class="btn btn-sm ${u.is_following ? '' : 'btn-dark'}" data-action="follow" data-user="${esc(u.username)}">${u.is_following ? 'Siguiendo' : 'Seguir'}</button>`;

function setActiveNav() {
  const h = location.hash || '#/';
  $$('[data-nav]').forEach(a => {
    const n = a.dataset.nav;
    a.classList.toggle('active', n === '#/' ? (h === '#/' || h === '#') : h.split('?')[0].startsWith(n));
  });
}

function updateBadges() {
  $$('[data-badge="notif"]').forEach(b => { b.hidden = !state.unreadNotif; b.textContent = state.unreadNotif > 99 ? '99+' : state.unreadNotif; });
  $$('[data-badge="msgs"]').forEach(b => { b.hidden = !state.unreadMsgs; b.textContent = state.unreadMsgs > 99 ? '99+' : state.unreadMsgs; });
  const total = state.unreadNotif + state.unreadMsgs;
  document.title = total ? `(${total}) Ondas` : 'Ondas';
}

async function refreshCounts() {
  try {
    const d = await api('GET', '/api/me');
    state.me = d.user; state.unreadNotif = d.unread_notifications; state.unreadMsgs = d.unread_messages;
    updateBadges();
  } catch {}
}

function stopTimers() { clearInterval(state.pollTimer); clearInterval(state.chatTimer); }

function startApp() {
  renderShell();
  if (typeof Llamadas !== 'undefined') Llamadas.conectar();
  router();
  refreshCounts();
  clearInterval(state.pollTimer);
  state.pollTimer = setInterval(refreshCounts, 15000);
}

// ---------- posts ----------
function postHtml(p, { detail = false } = {}) {
  state.posts.set(p.id, p);
  const a = p.author, mine = a.id === state.me.id;
  const menu = `<div class="post-menu"><button class="icon-btn" data-action="menu" data-id="${p.id}" aria-label="Opciones">${icon('more', 'sm')}</button></div>`;
  const actions = `<div class="actions">
      <button class="action" data-action="open" data-id="${p.id}" title="Comentar">${icon('comment', 'sm')}<span>${p.comment_count ? fmtNum(p.comment_count) : ''}</span></button>
      <button class="action like ${p.liked ? 'on' : ''}" data-action="like" data-id="${p.id}" title="Me gusta">${icon('heart', 'sm')}<span>${p.like_count ? fmtNum(p.like_count) : ''}</span></button>
      <button class="action" data-action="share" data-id="${p.id}" title="Compartir">${icon('share', 'sm')}</button>
      <button class="action save end ${p.bookmarked ? 'on' : ''}" data-action="bookmark" data-id="${p.id}" title="Guardar">${icon('bookmark', 'sm')}</button>
    </div>`;
  if (detail) return `<article class="post detail" data-post-id="${p.id}">
      <div class="row"><a href="#/u/${esc(a.username)}">${avatar(a, 50)}</a>
        <div style="min-width:0"><a class="name" href="#/u/${esc(a.username)}">${esc(a.name)}</a> ${verif(a)}<div class="handle small">@${esc(a.username)}</div></div>${menu}</div>
      ${p.content ? `<div class="post-text">${formatText(p.content)}</div>` : ''}
      ${p.image ? `<img class="post-img" src="${esc(p.image)}" alt="" data-action="zoom" loading="lazy">` : ''}
      <div class="muted small" style="margin-top:12px">${fullDate(p.created_at)}</div>
      ${actions}
    </article>`;
  return `<article class="post" data-post-id="${p.id}" data-href="#/post/${p.id}">
    <a href="#/u/${esc(a.username)}" data-stop>${avatar(a, 46)}</a>
    <div class="post-body">
      <div class="post-head"><a class="name ellipsis" href="#/u/${esc(a.username)}" data-stop>${esc(a.name)}</a>${verif(a)}
        <span class="handle small ellipsis">@${esc(a.username)} · <span title="${fullDate(p.created_at)}">${timeAgo(p.created_at)}</span></span>${menu}</div>
      ${p.content ? `<div class="post-text">${formatText(p.content)}</div>` : ''}
      ${p.image ? `<img class="post-img" src="${esc(p.image)}" alt="" data-action="zoom" loading="lazy">` : ''}
      ${actions}
    </div>
  </article>`;
}

function updatePostEls(p) {
  state.posts.set(p.id, p);
  $$(`[data-post-id="${p.id}"]`).forEach(el => {
    const tmp = document.createElement('div');
    tmp.innerHTML = postHtml(p, { detail: el.classList.contains('detail') });
    el.replaceWith(tmp.firstElementChild);
  });
}

const skeletons = (n = 3) => `<div class="card" style="overflow:hidden">${'<div class="skeleton"></div>'.repeat(n)}</div>`;
const emptyState = (ic, title, sub = '') => `<div class="empty">${icon(ic)}<div class="name">${title}</div>${sub ? `<div class="small" style="margin-top:4px">${sub}</div>` : ''}</div>`;

// Lista paginada de posts
async function postList(container, url, emptyHtml) {
  let before = null, loading = false;
  const rid = state.renderId;
  container.innerHTML = skeletons();
  const load = async () => {
    if (loading) return; loading = true;
    try {
      const sep = url.includes('?') ? '&' : '?';
      const { posts } = await api('GET', url + (before ? `${sep}before=${before}` : ''));
      if (rid !== state.renderId) return;
      if (!before) container.innerHTML = posts.length ? '<div class="card" style="overflow:visible"><div class="list"></div></div>' : `<div class="card">${emptyHtml}</div>`;
      const list = $('.list', container);
      if (!list) return;
      $('.load-more', container)?.remove();
      list.insertAdjacentHTML('beforeend', posts.map(p => postHtml(p)).join(''));
      if (posts.length >= 20) {
        before = posts[posts.length - 1].id;
        const btn = document.createElement('button');
        btn.className = 'load-more'; btn.textContent = 'Cargar más';
        btn.onclick = load; list.after(btn);
      }
    } catch (e) { container.innerHTML = `<div class="card">${emptyState('x', 'No se pudo cargar', esc(e.message))}</div>`; }
    loading = false;
  };
  await load();
}

// ---------- composer ----------
function composerHtml(id, placeholder = '¿Qué está pasando?') {
  return `<form class="composer" id="${id}">
    ${avatar(state.me, 46)}
    <div style="flex:1;min-width:0">
      <textarea class="textarea" name="content" placeholder="${placeholder}" maxlength="600" rows="2"></textarea>
      <div class="preview" hidden></div>
      <div class="composer-tools">
        <button type="button" class="icon-btn" data-c="image" title="Añadir imagen" style="color:var(--accent)">${icon('image')}</button>
        <div style="position:relative"><button type="button" class="icon-btn" data-c="emoji" title="Emoji" style="color:var(--accent)">${icon('smile')}</button></div>
        <span class="spacer"></span><span class="counter"></span>
        <button class="btn btn-primary" type="submit" disabled>Publicar</button>
      </div>
    </div>
  </form>`;
}

function mountComposer(form, onPosted) {
  const ta = $('textarea', form), btn = $('button[type=submit]', form), counter = $('.counter', form), preview = $('.preview', form);
  let image = null;
  const update = () => {
    const len = ta.value.trim().length;
    counter.textContent = len ? `${len}/500` : ''; counter.classList.toggle('over', len > 500);
    btn.disabled = (!len && !image) || len > 500;
    ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px';
  };
  ta.oninput = update;
  $('[data-c=image]', form).onclick = async () => {
    const f = await pickImage(); if (!f) return;
    try {
      image = await readImage(f);
      preview.hidden = false;
      preview.innerHTML = `<img src="${image}" alt=""><button type="button" class="icon-btn" aria-label="Quitar imagen">${icon('x', 'sm')}</button>`;
      $('button', preview).onclick = () => { image = null; preview.hidden = true; preview.innerHTML = ''; update(); };
      update();
    } catch (e) { toast(e.message, 'error'); }
  };
  $('[data-c=emoji]', form).onclick = e => {
    const wrap = e.currentTarget.parentElement;
    const old = $('.menu', wrap); if (old) return old.remove();
    const m = document.createElement('div');
    m.className = 'menu'; m.style.cssText = 'left:0;right:auto;display:grid;grid-template-columns:repeat(6,1fr);min-width:240px';
    m.innerHTML = EMOJIS.map(em => `<button type="button" style="justify-content:center;font-size:20px;padding:6px">${em}</button>`).join('');
    m.onclick = ev => { const b = ev.target.closest('button'); if (!b) return; insertAtCursor(ta, b.textContent); m.remove(); update(); };
    wrap.append(m);
  };
  form.onsubmit = async e => {
    e.preventDefault(); btn.disabled = true;
    try {
      const { post } = await api('POST', '/api/posts', { content: ta.value, image });
      ta.value = ''; image = null; preview.hidden = true; preview.innerHTML = ''; update();
      toast('¡Publicado!');
      onPosted?.(post);
    } catch (err) { toast(err.message, 'error'); update(); }
  };
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !btn.disabled) form.requestSubmit(); });
}

function insertAtCursor(ta, text) {
  const s = ta.selectionStart ?? ta.value.length, e = ta.selectionEnd ?? ta.value.length;
  ta.value = ta.value.slice(0, s) + text + ta.value.slice(e);
  ta.focus(); ta.selectionStart = ta.selectionEnd = s + text.length;
}

function openComposeModal() {
  openModal('Nueva publicación', composerHtml('modal-composer'), {
    onMount: m => {
      const f = $('#modal-composer', m); f.style.padding = '0';
      mountComposer(f, post => { closeModal(); prependPost(post); });
      $('textarea', f).focus();
    },
  });
}

function prependPost(post) {
  const list = $('#feed-list .list');
  if (list && (location.hash === '#/' || location.hash === '' || location.hash.startsWith('#/?'))) list.insertAdjacentHTML('afterbegin', postHtml(post));
  else if (!$('#feed-list')) location.hash = `#/post/${post.id}`;
  else router();
}

// ---------- vistas ----------
const views = {};

views.home = async (view, q) => {
  const scope = q.get('scope') === 'all' ? 'all' : 'following';
  view.innerHTML = `
    <div class="page-head"><h1>Inicio</h1><span class="spacer"></span>
      <div class="tabs"><a class="tab ${scope === 'following' ? 'active' : ''}" href="#/">Siguiendo</a><a class="tab ${scope === 'all' ? 'active' : ''}" href="#/?scope=all">Para ti</a></div></div>
    <div class="card" style="margin-bottom:14px">${composerHtml('home-composer')}</div>
    <div id="feed-list"></div>`;
  mountComposer($('#home-composer'), post => {
    const list = $('#feed-list .list');
    if (list) list.insertAdjacentHTML('afterbegin', postHtml(post)); else router();
  });
  await postList($('#feed-list'), `/api/feed?scope=${scope}`,
    emptyState('users', 'Tu feed está vacío', 'Sigue a otras personas o mira la pestaña "Para ti".'));
};

views.explore = async (view, q) => {
  const tag = q.get('tag'), query = q.get('q');
  view.innerHTML = `
    <div class="page-head"><h1>${tag ? '#' + esc(tag) : 'Explorar'}</h1></div>
    <form class="search-box" id="explore-search" style="margin-bottom:14px">${icon('search', 'sm')}
      <input class="input" name="q" placeholder="Buscar personas o publicaciones" value="${esc(query || '')}" autocomplete="off"></form>
    <div id="explore-users"></div>
    <h3 class="section-title" style="margin:18px 4px 10px">${tag ? 'Publicaciones' : query ? 'Publicaciones que coinciden' : 'Populares'}</h3>
    <div id="explore-posts"></div>`;
  $('#explore-search').onsubmit = e => { e.preventDefault(); const v = e.target.q.value.trim(); location.hash = v ? `#/explore?q=${encodeURIComponent(v)}` : '#/explore'; };
  if (query) {
    api('GET', `/api/search?q=${encodeURIComponent(query)}`).then(({ users }) => {
      const el = $('#explore-users'); if (!el) return;
      el.innerHTML = users.length ? `<h3 class="section-title" style="margin:4px 4px 10px">Personas</h3><div class="card">${users.map(u => userRow(u)).join('')}</div>` : '';
    });
  }
  const url = tag ? `/api/explore?tag=${encodeURIComponent(tag)}` : query ? `/api/explore?q=${encodeURIComponent(query)}` : '/api/explore';
  await postList($('#explore-posts'), url, emptyState('search', 'Sin resultados', 'Prueba con otra búsqueda.'));
};

views.bookmarks = async view => {
  view.innerHTML = `<div class="page-head"><h1>Guardados</h1></div><div id="bm-list"></div>`;
  await postList($('#bm-list'), '/api/bookmarks', emptyState('bookmark', 'Aún no guardaste nada', 'Toca el marcador de una publicación para guardarla aquí.'));
};

views.post = async (view, q, id) => {
  view.innerHTML = `<div class="page-head"><button class="icon-btn" data-action="back" aria-label="Volver">${icon('back')}</button><h1>Publicación</h1></div>${skeletons(2)}`;
  const rid = state.renderId;
  try {
    const [{ post }, { comments }] = await Promise.all([api('GET', `/api/posts/${id}`), api('GET', `/api/posts/${id}/comments`)]);
    if (rid !== state.renderId) return;
    state.detailOwner = post.author.id;
    view.innerHTML = `<div class="page-head"><button class="icon-btn" data-action="back" aria-label="Volver">${icon('back')}</button><h1>Publicación</h1></div>
      <div class="card" style="overflow:visible">${postHtml(post, { detail: true })}
        <form class="comment-form" id="comment-form">${avatar(state.me, 38)}
          <input class="input" name="content" placeholder="Escribe un comentario…" maxlength="300" autocomplete="off">
          <button class="btn btn-primary" type="submit">Responder</button></form>
        <div id="comments">${comments.map(commentHtml).join('')}</div></div>`;
    $('#comment-form').onsubmit = async e => {
      e.preventDefault();
      const inp = e.target.content; if (!inp.value.trim()) return;
      try {
        const { comment } = await api('POST', `/api/posts/${id}/comments`, { content: inp.value });
        inp.value = '';
        $('#comments').insertAdjacentHTML('afterbegin', commentHtml(comment));
        const p = state.posts.get(Number(id)); if (p) { p.comment_count++; updatePostEls(p); }
      } catch (err) { toast(err.message, 'error'); }
    };
    if (q.get('c') !== null) $('#comment-form input').focus();
  } catch (e) { view.innerHTML = `<div class="card">${emptyState('x', 'Publicación no disponible', esc(e.message))}</div>`; }
};

function commentHtml(c) {
  const a = c.author;
  const canDelete = a.id === state.me.id || state.detailOwner === state.me.id;
  return `<div class="comment" data-comment-id="${c.id}"><a href="#/u/${esc(a.username)}">${avatar(a, 38)}</a>
    <div class="comment-bubble"><div class="row" style="gap:6px"><a class="name small" href="#/u/${esc(a.username)}">${esc(a.name)}</a>
      <span class="handle small">@${esc(a.username)} · ${timeAgo(c.created_at)}</span><span class="spacer"></span>
      ${canDelete ? `<button class="icon-btn" style="padding:4px" data-action="del-comment" data-id="${c.id}" aria-label="Borrar comentario">${icon('trash', 'sm')}</button>` : ''}</div>
      <div class="post-text" style="margin:2px 0 0">${formatText(c.content)}</div></div></div>`;
}

views.profile = async (view, q, username) => {
  const tab = q.get('tab') || 'posts';
  const rid = state.renderId;
  view.innerHTML = skeletons(2);
  let u;
  try { ({ user: u } = await api('GET', `/api/users/${encodeURIComponent(username)}`)); }
  catch (e) { view.innerHTML = `<div class="card">${emptyState('user', 'Este usuario no existe', 'Puede que haya cambiado de nombre.')}</div>`; return; }
  if (rid !== state.renderId) return;
  const isMe = u.id === state.me.id;
  const joined = new Date(u.created_at).toLocaleDateString('es', { month: 'long', year: 'numeric' });
  view.innerHTML = `
    <div class="page-head"><button class="icon-btn" data-action="back" aria-label="Volver">${icon('back')}</button>
      <div><h1>${esc(u.name)}</h1><div class="muted small">${u.stats.posts} publicaciones</div></div></div>
    <div class="card" style="overflow:visible">
      <div class="cover" style="${u.cover ? `background-image:url('${esc(u.cover)}')` : ''}"></div>
      <div class="profile-info">
        <div class="profile-top">${avatar(u, 112)}
          <div class="row">${isMe ? `<button class="btn" data-action="edit-profile">Editar perfil</button>` :
            `${callBtns(u)}<a class="btn" href="#/messages/${esc(u.username)}" aria-label="Mensaje">${icon('mail', 'sm')}</a>${followBtn(u).replace('btn-sm ', '')}`}</div></div>
        <div class="profile-name">${esc(u.name)} ${verif(u)}</div>
        <div class="handle">@${esc(u.username)} ${u.follows_you ? '<span class="pill">Te sigue</span>' : ''}</div>
        ${u.bio ? `<div class="post-text" style="margin-top:10px">${formatText(u.bio)}</div>` : ''}
        <div class="meta">
          ${u.location ? `<span>${icon('pin', 'sm')}${esc(u.location)}</span>` : ''}
          ${u.website ? `<a href="${esc(u.website)}" target="_blank" rel="noopener noreferrer">${icon('link', 'sm')}${esc(u.website.replace(/^https?:\/\//, ''))}</a>` : ''}
          <span>${icon('calendar', 'sm')}Se unió en ${joined}</span>
        </div>
        <div class="stats muted"><a href="#" data-action="follow-list" data-kind="following" data-user="${esc(u.username)}"><b>${fmtNum(u.stats.following)}</b> Siguiendo</a>
          <a href="#" data-action="follow-list" data-kind="followers" data-user="${esc(u.username)}"><b data-followers>${fmtNum(u.stats.followers)}</b> Seguidores</a></div>
      </div>
      <div class="profile-tabs">
        ${[['posts', 'Publicaciones'], ['media', 'Fotos'], ['likes', 'Me gusta']].map(([k, l]) =>
          `<button class="${tab === k ? 'active' : ''}" data-href="#/u/${esc(u.username)}${k === 'posts' ? '' : '?tab=' + k}">${l}</button>`).join('')}
      </div>
    </div>
    <div id="profile-posts" style="margin-top:14px"></div>`;
  const box = $('#profile-posts');
  const url = `/api/users/${encodeURIComponent(u.username)}/posts${tab === 'posts' ? '' : '?tab=' + tab}`;
  if (tab === 'media') {
    try {
      const { posts } = await api('GET', url);
      if (rid !== state.renderId) return;
      posts.forEach(p => state.posts.set(p.id, p));
      box.innerHTML = posts.length ? `<div class="card"><div class="media-grid">${posts.map(p => `<img src="${esc(p.image)}" alt="" data-href="#/post/${p.id}" loading="lazy">`).join('')}</div></div>`
        : `<div class="card">${emptyState('image', 'Sin fotos todavía')}</div>`;
    } catch {}
  } else {
    await postList(box, url, tab === 'likes' ? emptyState('heart', 'Sin "me gusta" todavía') :
      emptyState('feather', isMe ? 'Aún no publicaste nada' : 'Sin publicaciones', isMe ? 'Tu primera publicación aparecerá aquí.' : ''));
  }
};

views.notifications = async view => {
  view.innerHTML = `<div class="page-head"><h1>Notificaciones</h1></div>${skeletons(4)}`;
  const rid = state.renderId;
  try {
    const { notifications } = await api('GET', '/api/notifications');
    if (rid !== state.renderId) return;
    const text = { like: 'le gustó tu publicación', comment: 'comentó tu publicación', follow: 'empezó a seguirte', mention: 'te mencionó' };
    const ic = { like: 'heart', comment: 'comment', follow: 'user', mention: 'feather' };
    view.innerHTML = `<div class="page-head"><h1>Notificaciones</h1></div><div class="card">${notifications.length ? notifications.map(n => `
      <div class="notif ${n.is_read ? '' : 'unread'}" data-href="${n.post_id ? `#/post/${n.post_id}` : `#/u/${esc(n.actor.username)}`}">
        <span class="notif-icon ${n.type}">${icon(ic[n.type], 'sm')}</span>
        <div style="flex:1;min-width:0"><div class="row" style="gap:8px">${avatar(n.actor, 32)}<span class="muted small">${timeAgo(n.created_at)}</span></div>
          <div style="margin-top:6px"><b>${esc(n.actor.name)}</b> ${text[n.type] || ''}</div>
          ${n.post_content ? `<div class="notif-quote ellipsis">${esc(n.post_content)}</div>` : ''}</div>
      </div>`).join('') : emptyState('bell', 'Nada por aquí', 'Cuando alguien interactúe contigo, lo verás aquí.')}</div>`;
    if (notifications.some(n => !n.is_read)) {
      await api('POST', '/api/notifications/read');
      state.unreadNotif = 0; updateBadges();
    }
  } catch (e) { toast(e.message, 'error'); }
};

views.messages = async (view, q, username) => {
  view.innerHTML = `<div class="card dm ${username ? 'has-chat' : ''}">
      <div class="dm-list"><div class="dm-chat-head"><h1 style="font-size:20px;margin:0">Mensajes</h1><span class="spacer"></span>
        <button class="icon-btn" data-action="new-dm" title="Nuevo mensaje" aria-label="Nuevo mensaje">${icon('plus')}</button></div><div id="convos"></div></div>
      <div class="dm-chat" id="chat">${username ? '' : emptyState('mail', 'Tus mensajes', 'Elige una conversación o empieza una nueva.')}</div></div>`;
  const rid = state.renderId;
  const loadConvos = async () => {
    try {
      const { conversations } = await api('GET', '/api/conversations');
      if (rid !== state.renderId || !$('#convos')) return;
      $('#convos').innerHTML = conversations.length ? conversations.map(c => `
        <div class="dm-item ${c.user.username === username ? 'active' : ''}" data-href="#/messages/${esc(c.user.username)}">
          ${avatar(c.user, 46)}<div class="who"><div class="row" style="gap:6px"><span class="name ellipsis">${esc(c.user.name)}</span>
          <span class="muted small" style="margin-left:auto">${timeAgo(c.last.created_at)}</span></div>
          <div class="small ellipsis ${c.unread ? '' : 'muted'}" style="${c.unread ? 'font-weight:700' : ''}">${c.last.mine ? 'Tú: ' : ''}${esc(c.last.content)}</div></div>
          ${c.unread ? `<span class="badge">${c.unread}</span>` : ''}</div>`).join('')
        : `<div class="muted small" style="padding:16px">No hay conversaciones todavía.</div>`;
    } catch {}
  };
  await loadConvos();
  if (!username) return;
  const chat = $('#chat');
  let other;
  try { ({ user: other } = await api('GET', `/api/users/${encodeURIComponent(username)}`)); }
  catch { chat.innerHTML = emptyState('user', 'Usuario no encontrado'); return; }
  chat.innerHTML = `<div class="dm-chat-head"><a class="icon-btn dm-back" href="#/messages" aria-label="Volver">${icon('back')}</a>
      <a class="row" href="#/u/${esc(other.username)}">${avatar(other, 40)}<div><div class="name">${esc(other.name)} ${verif(other)}</div><div class="handle small">@${esc(other.username)}</div></div></a>
      <span class="spacer"></span>${callBtns(other, 'icon-btn call-btn')}</div>
    <div class="dm-msgs" id="msgs"></div>
    <form class="dm-form" id="dm-form"><input class="input" name="content" placeholder="Escribe un mensaje…" autocomplete="off" maxlength="1000">
      <button class="btn btn-primary" type="submit" aria-label="Enviar">${icon('send', 'sm')}</button></form>`;
  let lastId = 0;
  const box = $('#msgs');
  const addMsgs = msgs => {
    if (!msgs.length) return;
    const atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
    box.insertAdjacentHTML('beforeend', msgs.map(m => `<div class="bubble ${m.mine ? 'mine' : 'theirs'}">${esc(m.content)}</div>
      <div class="bubble-time ${m.mine ? 'mine' : ''}">${timeAgo(m.created_at)}</div>`).join(''));
    const mineNew = msgs.some(m => m.mine);
    lastId = msgs[msgs.length - 1].id;
    if (atBottom || mineNew || msgs.length > 1) box.scrollTop = box.scrollHeight;
  };
  const poll = async () => {
    try {
      const { messages } = await api('GET', `/api/messages/${encodeURIComponent(username)}?after=${lastId}`);
      if (rid !== state.renderId) return;
      if (!lastId && !messages.length) box.innerHTML = `<div class="empty small">Empieza la conversación con ${esc(other.name)} 👋</div>`;
      else { if (!lastId) box.innerHTML = ''; addMsgs(messages); }
      if (messages.some(m => !m.mine)) { loadConvos(); refreshCounts(); }
    } catch {}
  };
  await poll();
  clearInterval(state.chatTimer);
  state.chatTimer = setInterval(poll, 3000);
  $('#dm-form').onsubmit = async e => {
    e.preventDefault();
    const inp = e.target.content; const content = inp.value.trim(); if (!content) return;
    inp.value = '';
    try {
      const { message } = await api('POST', `/api/messages/${encodeURIComponent(username)}`, { content });
      if (!lastId) box.innerHTML = '';
      addMsgs([message]); loadConvos();
    } catch (err) { toast(err.message, 'error'); inp.value = content; }
  };
  $('#dm-form input').focus();
};

views.settings = async view => {
  const theme = document.documentElement.dataset.theme || 'auto';
  view.innerHTML = `<div class="page-head"><h1>Ajustes</h1></div>
    <div class="card card-pad"><h3 class="section-title">${icon('moon', 'sm')} Apariencia</h3>
      <div class="tabs" style="display:inline-flex">${[['auto', 'Sistema'], ['light', 'Claro'], ['dark', 'Oscuro']].map(([k, l]) =>
        `<button class="tab ${theme === k ? 'active' : ''}" data-theme-set="${k}">${l}</button>`).join('')}</div></div>
    <div class="card card-pad"><h3 class="section-title">${icon('user', 'sm')} Perfil</h3>
      <p class="muted" style="margin-top:0">Cambia tu nombre, foto, portada y biografía.</p><button class="btn" data-action="edit-profile">Editar perfil</button></div>
    <form class="card card-pad" id="pw-form"><h3 class="section-title">${icon('lock', 'sm')} Contraseña</h3>
      <label class="field"><span>Contraseña actual</span><input class="input" type="password" name="current_password" autocomplete="current-password" required></label>
      <label class="field"><span>Nueva contraseña</span><input class="input" type="password" name="new_password" autocomplete="new-password" minlength="8" required></label>
      <button class="btn btn-dark" type="submit">Cambiar contraseña</button></form>
    <div class="card card-pad"><h3 class="section-title">${icon('logout', 'sm')} Sesión</h3>
      <p class="muted" style="margin-top:0">Conectado como <b>@${esc(state.me.username)}</b>.</p><button class="btn btn-danger" data-action="logout">Cerrar sesión</button></div>`;
  $$('[data-theme-set]').forEach(b => b.onclick = () => {
    const t = b.dataset.themeSet;
    if (t === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t;
    try { t === 'auto' ? localStorage.removeItem('theme') : localStorage.setItem('theme', t); } catch {}
    views.settings(view);
  });
  $('#pw-form').onsubmit = async e => {
    e.preventDefault();
    try { await api('PUT', '/api/me', Object.fromEntries(new FormData(e.target))); e.target.reset(); toast('Contraseña actualizada'); }
    catch (err) { toast(err.message, 'error'); }
  };
};

// ---------- juegos ----------
// Pantalla completa que funciona en todos los navegadores: el marco ocupa toda la ventana con CSS (iPhone no deja
// pedir pantalla completa para un juego) y, donde el navegador lo permite, además se oculta su barra y se gira.
function pantallaJuego(marco) {
  const doc = document, raiz = doc.documentElement, activo = () => doc.fullscreenElement || doc.webkitFullscreenElement;
  let on = false, pedida = false;
  const salir = doc.createElement('button'); salir.className = 'game-exit'; salir.type = 'button'; salir.setAttribute('aria-label', 'Salir de pantalla completa'); salir.textContent = '✕'; marco.append(salir);
  // El marco mide siempre lo que de verdad se ve: la ventana menos lo que tenga encima (cabecera) y debajo (menú del celular, reproductor).
  // Se recalcula al girar, al aparecer o esconderse la barra del navegador, al cambiar de tamaño la ventana y si la página se mueve.
  let previo = '';
  // En el celular se usa también la franja de la muesca: el campo llega al borde y el juego sabe cuánto apartar los botones.
  const meta = doc.querySelector('meta[name=viewport]'), metaIni = meta?.content || '', sonda = doc.createElement('i');
  sonda.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)'; marco.append(sonda);
  const bordes = (gira, W, H) => {
    const e = getComputedStyle(sonda), n = ['Top', 'Right', 'Bottom', 'Left'].map(l => parseFloat(e['padding' + l]) || 0);
    // si el navegador ya dejó el margen fuera de la página, no se descuenta dos veces
    const ancho = W > H ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height); if (!on || ancho - W > 20) n[1] = n[3] = 0; if (!on) n[0] = n[2] = 0;
    const [st, sr, sb, sl] = gira ? [n[1], n[2], n[3], n[0]] : n; let d = null; try { d = marco.querySelector('iframe').contentDocument?.documentElement; } catch {}
    for (const r of [marco, d]) if (r) for (const [k, v] of [['--st', st], ['--sr', sr], ['--sb', sb], ['--sl', sl], ['--ex', on ? 40 : 0]]) if (r.style.getPropertyValue(k) !== v + 'px') r.style.setProperty(k, v + 'px');
  };
  const ajusta = () => {
    if (!marco.isConnected) return; const vv = window.visualViewport, z = vv && vv.scale > 1.01, W = Math.round(vv && !z ? vv.width : innerWidth), H = Math.round(vv && !z ? vv.height : innerHeight), s = marco.style; let c;
    if (on) { const gira = H > W && matchMedia('(pointer:coarse)').matches; c = [gira ? H : W, gira ? W : H, gira ? W : 0]; }
    else { let abajo = 0; for (const q of ['.mobile-bar', '#player-bar']) { const e = doc.querySelector(q); if (!e) continue; const r = e.getBoundingClientRect(), st = getComputedStyle(e); if (st.position === 'fixed' && st.display !== 'none' && st.visibility !== 'hidden' && r.height && r.top > H / 2 && r.top < H) abajo = Math.max(abajo, H - r.top); }
      const arriba = marco.getBoundingClientRect().top + scrollY; c = [0, Math.max(240, Math.min(Math.floor(H - arriba - abajo - 10), Math.round(marco.clientWidth / (W > 860 ? 1.4 : .6)))), 0]; }
    bordes(on && H > W && matchMedia('(pointer:coarse)').matches, W, H); const k = on + c.join(); if (k === previo) return; previo = k;
    s.width = on ? c[0] + 'px' : ''; s.height = c[1] + 'px'; s.left = on ? c[2] + 'px' : '';
  };
  const pronto = () => { ajusta(); [80, 350, 900].forEach(t => setTimeout(ajusta, t)); };
  for (const e of ['resize', 'orientationchange', 'pageshow']) addEventListener(e, pronto); window.visualViewport?.addEventListener('resize', ajusta);
  const mira = new ResizeObserver(ajusta); mira.observe(doc.body); mira.observe(raiz); const reloj = setInterval(ajusta, 700);
  const cambio = () => { pronto(); if (activo()) pedida = true; else if (pedida) { pedida = false; poner(false); } };
  const fuera = () => { poner(false); doc.removeEventListener('fullscreenchange', cambio); doc.removeEventListener('webkitfullscreenchange', cambio); removeEventListener('hashchange', fuera); for (const e of ['resize', 'orientationchange', 'pageshow']) removeEventListener(e, pronto); window.visualViewport?.removeEventListener('resize', ajusta); mira.disconnect(); clearInterval(reloj); if (window.ondasLleno === poner) delete window.ondasLleno; };
  function poner(v, api = true) {
    if (v !== on) { on = v; if (meta && marco.dataset.juego === 'futbol') meta.content = v ? metaIni + ', viewport-fit=cover' : metaIni; marco.classList.toggle('lleno', v); raiz.classList.toggle('juego-lleno', v); pronto(); }
    if (v && api && !activo()) {
      const f = raiz.requestFullscreen || raiz.webkitRequestFullscreen;
      try { Promise.resolve(f && f.call(raiz, { navigationUI: 'hide' })).then(() => matchMedia('(pointer:coarse)').matches && screen.orientation?.lock?.('landscape')).catch(() => {}); } catch {}
    }
    if (!v) { try { screen.orientation?.unlock?.(); } catch {} if (activo()) (doc.exitFullscreen || doc.webkitExitFullscreen).call(doc)?.catch?.(() => {}); }
  }
  salir.onclick = () => poner(false);
  doc.addEventListener('fullscreenchange', cambio); doc.addEventListener('webkitfullscreenchange', cambio); addEventListener('hashchange', fuera);
  pronto();
  window.ondasLleno = poner; // lo usa el propio juego al empezar el partido
  return poner;
}
const JUEGOS = [
  { id: 'alba', titulo: 'Fragmentos del Alba', src: '/juegos/alba/index.html', emoji: '🌅', logo: '/juegos/alba/logo.svg',
    desc: 'Aventura de rol con ciudad viva, vecinos que conversan y te recuerdan gracias a la IA, combates laterales, guardias y calabozos.' },
  { id: 'futbol', titulo: 'Mundial Ondas', src: '/juegos/futbol/index.html', emoji: '⚽', logo: '/juegos/futbol/logo.svg',
    desc: 'Fútbol en 3D con 44 selecciones: partido rápido, copa, penales y duelos en línea con llamada contra tus contactos.',
    nota: 'En línea, el partido y la llamada viajan directo entre los dos navegadores. Los futbolistas son inventados.' },
];
views.juegos = async (view, q, id) => {
  const j = JUEGOS.find(x => x.id === id);
  if (!j) {
    view.innerHTML = `<div class="page-head"><h1>Juegos</h1></div>
      <div class="games-grid">${JUEGOS.map(g => `<a class="card game-card" href="#/juegos/${g.id}">
        <div class="game-cover" ${g.logo ? `data-logo="${esc(g.logo)}"` : ''}>${g.emoji}</div>
        <div class="card-pad"><div class="name">${esc(g.titulo)}</div><div class="muted small" style="margin-top:4px">${esc(g.desc)}</div>
          <span class="btn btn-primary btn-sm" style="margin-top:12px">${icon('game', 'sm')} Jugar</span></div></a>`).join('')}</div>`;
    // El logo se inserta en línea para que use las fuentes del juego (en <img> no cargarían).
    $$('[data-logo]', view).forEach(async el => {
      try { const svg = await fetch(el.dataset.logo).then(r => r.ok ? r.text() : Promise.reject()); if (svg.trim().startsWith('<svg')) { el.innerHTML = svg; el.classList.add('has-logo'); } } catch {}
    });
    return;
  }
  view.innerHTML = `<div class="page-head"><a class="icon-btn" href="#/juegos" aria-label="Volver">${icon('back')}</a><h1 class="ellipsis">${esc(j.titulo)}</h1><span class="spacer"></span>
      <button class="btn btn-sm" id="game-full">${icon('expand', 'sm')} Pantalla completa</button></div>
    <div class="game-frame card" data-juego="${esc(j.id)}"><iframe id="game-if" src="${esc(j.src)}" title="${esc(j.titulo)}" allow="fullscreen; autoplay; clipboard-write; microphone; camera; gamepad" allowfullscreen></iframe></div>
    <p class="muted small" style="margin:10px 4px">${esc(j.nota || 'Las conversaciones con los personajes usan IA a través del servidor de Ondas: tus claves no quedan expuestas en la página.')}</p>`;
  document.body.classList.add('ancho'); // el juego usa todo el ancho, sin la columna derecha
  const lleno = pantallaJuego($('.game-frame', view)); $('#game-full').onclick = () => lleno(true);
  // En el celular el fútbol se abre directamente a toda la pantalla y apaisado.
  if (j.id === 'futbol' && matchMedia('(pointer:coarse)').matches) lleno(true, false);
  $('#game-if').focus();
};

function openEditProfile() {
  const me = state.me;
  let avatarData, coverData;
  openModal('Editar perfil', `
    <div class="edit-cover" id="ep-cover" style="${me.cover ? `background-image:url('${esc(me.cover)}')` : ''}">
      <label class="img-pick">${icon('camera')}</label>
      <span class="avatar" id="ep-avatar" style="width:96px;height:96px;font-size:34px">${me.avatar ? `<img src="${esc(me.avatar)}" alt="">` : esc(me.name[0]?.toUpperCase())}<label class="img-pick">${icon('camera')}</label></span>
    </div>
    <form id="ep-form">
      <label class="field"><span>Nombre</span><input class="input" name="name" value="${esc(me.name)}" maxlength="50" required></label>
      <label class="field"><span>Biografía</span><textarea class="textarea" name="bio" maxlength="160" rows="3">${esc(me.bio)}</textarea></label>
      <label class="field"><span>Ubicación</span><input class="input" name="location" value="${esc(me.location)}" maxlength="40"></label>
      <label class="field"><span>Sitio web</span><input class="input" name="website" value="${esc(me.website)}" maxlength="100" placeholder="https://"></label>
      <div class="row"><button type="button" class="btn btn-ghost btn-sm" id="ep-rm-avatar">Quitar foto</button><button type="button" class="btn btn-ghost btn-sm" id="ep-rm-cover">Quitar portada</button>
        <span class="spacer"></span><button class="btn btn-primary" type="submit">Guardar</button></div>
    </form>`, {
    onMount: m => {
      $('#ep-cover > .img-pick', m).onclick = async () => {
        const f = await pickImage(); if (!f) return;
        try { coverData = await readImage(f, 1800); $('#ep-cover', m).style.backgroundImage = `url('${coverData}')`; } catch (e) { toast(e.message, 'error'); }
      };
      $('#ep-avatar', m).onclick = async e => {
        e.stopPropagation();
        const f = await pickImage(); if (!f) return;
        try { avatarData = await readImage(f, 500); $('#ep-avatar', m).innerHTML = `<img src="${avatarData}" alt=""><label class="img-pick">${icon('camera')}</label>`; } catch (er) { toast(er.message, 'error'); }
      };
      $('#ep-rm-avatar', m).onclick = () => { avatarData = null; $('#ep-avatar img', m)?.remove(); toast('La foto se quitará al guardar'); };
      $('#ep-rm-cover', m).onclick = () => { coverData = null; $('#ep-cover', m).style.backgroundImage = ''; toast('La portada se quitará al guardar'); };
      $('#ep-form', m).onsubmit = async e => {
        e.preventDefault();
        const body = Object.fromEntries(new FormData(e.target));
        if (avatarData !== undefined) body.avatar = avatarData;
        if (coverData !== undefined) body.cover = coverData;
        try {
          const { user } = await api('PUT', '/api/me', body);
          state.me = user; closeModal(); toast('Perfil actualizado');
          renderShell(); router();
        } catch (err) { toast(err.message, 'error'); }
      };
    },
  });
}

async function openFollowList(username, kind) {
  openModal(kind === 'followers' ? 'Seguidores' : 'Siguiendo', '<div class="muted">Cargando…</div>');
  try {
    const { users } = await api('GET', `/api/users/${encodeURIComponent(username)}/${kind}`);
    const body = $('#modal-root .modal-body'); if (!body) return;
    body.style.padding = '0';
    body.innerHTML = users.length ? users.map(u => userRow(u)).join('') : emptyState('users', 'Nadie todavía');
  } catch (e) { toast(e.message, 'error'); }
}

function openNewDm() {
  openModal('Nuevo mensaje', `<div class="search-box">${icon('search', 'sm')}<input class="input" id="dm-search" placeholder="Buscar personas" autocomplete="off"></div><div id="dm-results" style="margin:8px -18px -18px"></div>`, {
    onMount: m => {
      const inp = $('#dm-search', m); let t;
      inp.focus();
      inp.oninput = () => {
        clearTimeout(t);
        t = setTimeout(async () => {
          const q = inp.value.trim(); if (!q) return ($('#dm-results', m).innerHTML = '');
          const { users } = await api('GET', `/api/search?q=${encodeURIComponent(q)}`);
          $('#dm-results', m).innerHTML = users.filter(u => u.id !== state.me.id).map(u => `<div class="user-row" data-href="#/messages/${esc(u.username)}" style="cursor:pointer">
            ${avatar(u, 40)}<div class="who"><div class="name">${esc(u.name)}</div><div class="handle small">@${esc(u.username)}</div></div></div>`).join('') || '<div class="muted small" style="padding:16px 18px">Sin resultados</div>';
        }, 200);
      };
    },
  });
}

// ---------- acciones globales (delegación) ----------
document.addEventListener('click', async e => {
  if (!state.me) return;
  const openMenu = $('.post-menu .menu');
  if (openMenu && !e.target.closest('.post-menu')) openMenu.remove();
  if (!e.target.closest('[data-c=emoji]') && !e.target.closest('.composer .menu')) $$('.composer .menu').forEach(m => m.remove());

  const act = e.target.closest('[data-action]');
  if (act) {
    const a = act.dataset.action, id = Number(act.dataset.id);
    if (a === 'zoom') { e.stopPropagation(); return lightbox(act.src); }
    e.preventDefault(); e.stopPropagation();
    try {
      switch (a) {
        case 'compose': return openComposeModal();
        case 'logout': if (typeof Llamadas !== 'undefined') Llamadas.desconectar(); await api('POST', '/api/logout'); state.me = null; location.hash = ''; return renderAuth();
        case 'call': return Llamadas.iniciar({ id: Number(act.dataset.uid), username: act.dataset.user, name: act.dataset.name, avatar: act.dataset.avatar || null }, act.dataset.video === '1');
        case 'back': return history.length > 1 ? history.back() : (location.hash = '#/');
        case 'open': location.hash = `#/post/${id}?c`; return;
        case 'like': {
          const p = state.posts.get(id);
          if (p) { p.liked = !p.liked; p.like_count += p.liked ? 1 : -1; updatePostEls(p); }
          const { post } = await api('POST', `/api/posts/${id}/like`); updatePostEls(post); return;
        }
        case 'bookmark': {
          const { post } = await api('POST', `/api/posts/${id}/bookmark`); updatePostEls(post);
          toast(post.bookmarked ? 'Guardado en tus guardados' : 'Eliminado de guardados');
          if (!post.bookmarked && location.hash.startsWith('#/bookmarks')) $$(`[data-post-id="${id}"]`).forEach(el => el.remove());
          return;
        }
        case 'share': {
          const url = `${location.origin}/#/post/${id}`;
          if (navigator.share) { try { await navigator.share({ url }); } catch {} return; }
          await navigator.clipboard?.writeText(url); return toast('Enlace copiado');
        }
        case 'menu': {
          const wrap = act.parentElement;
          const old = $('.menu', wrap); if (old) return old.remove();
          $$('.post-menu .menu').forEach(m => m.remove());
          const p = state.posts.get(id); const mine = p.author.id === state.me.id;
          wrap.insertAdjacentHTML('beforeend', `<div class="menu">
            <button data-action="copy-link" data-id="${id}">${icon('link', 'sm')} Copiar enlace</button>
            ${mine ? `<button class="danger" data-action="delete" data-id="${id}">${icon('trash', 'sm')} Eliminar</button>` :
              `<button data-action="follow" data-user="${esc(p.author.username)}">${icon('user', 'sm')} Seguir / dejar de seguir a @${esc(p.author.username)}</button>`}</div>`);
          return;
        }
        case 'copy-link': $('.post-menu .menu')?.remove(); await navigator.clipboard?.writeText(`${location.origin}/#/post/${id}`); return toast('Enlace copiado');
        case 'delete': {
          $('.post-menu .menu')?.remove();
          if (!confirm('¿Eliminar esta publicación? No se puede deshacer.')) return;
          await api('DELETE', `/api/posts/${id}`);
          toast('Publicación eliminada');
          if (location.hash.startsWith('#/post/')) location.hash = '#/';
          else $$(`[data-post-id="${id}"]`).forEach(el => el.remove());
          return;
        }
        case 'del-comment': {
          if (!confirm('¿Eliminar este comentario?')) return;
          await api('DELETE', `/api/comments/${id}`);
          act.closest('.comment').remove();
          const p = [...state.posts.values()].find(x => $(`[data-post-id="${x.id}"].detail`));
          if (p) { p.comment_count--; updatePostEls(p); }
          return;
        }
        case 'follow': {
          $('.post-menu .menu')?.remove();
          const { user } = await api('POST', `/api/users/${encodeURIComponent(act.dataset.user)}/follow`);
          $$(`[data-action="follow"][data-user="${user.username}"]`).forEach(b => {
            b.textContent = user.is_following ? 'Siguiendo' : 'Seguir';
            b.classList.toggle('btn-dark', !user.is_following);
          });
          const fc = $('[data-followers]'); if (fc && location.hash.startsWith(`#/u/${user.username}`)) fc.textContent = fmtNum(user.stats.followers);
          toast(user.is_following ? `Ahora sigues a @${user.username}` : `Dejaste de seguir a @${user.username}`);
          return;
        }
        case 'follow-list': return openFollowList(act.dataset.user, act.dataset.kind);
        case 'edit-profile': return openEditProfile();
        case 'new-dm': return openNewDm();
      }
    } catch (err) { toast(err.message, 'error'); }
    return;
  }
  if (e.target.closest('a[href], [data-stop], button, input, textarea')) return;
  const nav = e.target.closest('[data-href]');
  if (nav) { if (window.getSelection()?.toString()) return; closeModal(); location.hash = nav.dataset.href; }
});

// Hover en "Siguiendo" → "Dejar de seguir"
document.addEventListener('mouseover', e => {
  const b = e.target.closest('[data-action="follow"].btn');
  if (b && b.textContent === 'Siguiendo') { b.textContent = 'Dejar de seguir'; b.classList.add('btn-danger');
    b.addEventListener('mouseleave', () => { if (b.textContent === 'Dejar de seguir') b.textContent = 'Siguiendo'; b.classList.remove('btn-danger'); }, { once: true }); }
});

// ---------- router ----------
async function router() {
  if (!state.me) return;
  clearInterval(state.chatTimer);
  closeModal();
  state.renderId++;
  const raw = (location.hash || '#/').slice(1) || '/';
  const [path, qs] = raw.split('?');
  const q = new URLSearchParams(qs || '');
  const parts = path.split('/').filter(Boolean);
  const view = $('#view');
  if (!view) return;
  setActiveNav();
  document.body.classList.remove('ancho');
  window.scrollTo(0, 0);
  const [first, second] = parts;
  if (!first) return views.home(view, q);
  if (first === 'explore') return views.explore(view, q);
  if (first === 'notifications') return views.notifications(view, q);
  if (first === 'messages') return views.messages(view, q, second);
  if (first === 'bookmarks') return views.bookmarks(view, q);
  if (first === 'settings') return views.settings(view, q);
  if (first === 'estudio' && views.estudio) return views.estudio(view, q, parts.slice(1));
  if (first === 'juegos') return views.juegos(view, q, second);
  if (first === 'lab') return import('/lab/lab.js?v=2').then(m => m.vista(view, parts.slice(1))).catch(e => { view.innerHTML = `<div class="card">${emptyState('x', 'No se pudo abrir el laboratorio', esc(e.message))}</div>`; });
  if (first === 'musica' && views.musica) return views.musica(view, q);
  if (first === 'asistente' && views.asistente) return views.asistente(view, q);
  if (first === 'post' && second) return views.post(view, q, second);
  if (first === 'u' && second) return views.profile(view, q, decodeURIComponent(second));
  view.innerHTML = `<div class="card">${emptyState('explore', 'Página no encontrada', '<a href="#/" style="color:var(--accent)">Volver al inicio</a>')}</div>`;
}
window.addEventListener('hashchange', router);

// ---------- arranque ----------
(async () => {
  try {
    // La sesión puede responder antes de que carguen llamadas.js, musica.js…: sin esperarlos, no entraban llamadas y sus páginas «no existían»
    const cargado = document.readyState !== 'loading' || new Promise(r => document.addEventListener('DOMContentLoaded', r, { once: true }));
    const d = await fetch('/api/me').then(r => r.ok ? r.json() : null);
    if (d?.user) await cargado;
    if (d?.user) { state.me = d.user; state.unreadNotif = d.unread_notifications; state.unreadMsgs = d.unread_messages; startApp(); }
    else renderAuth();
  } catch { renderAuth(); }
})();
