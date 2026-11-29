'use strict';
/* Ondas — Onda IA: asistente con Gemini, noticias recientes y el contexto de la app en tiempo real. */

const SUGERENCIAS_IA = [
  ['📰', '¿Cuáles son las noticias más importantes de hoy en Ecuador?'],
  ['🗳️', '¿Qué se sabe de las próximas elecciones en Ecuador?'],
  ['💬', 'Resume lo que se está publicando hoy en Ondas'],
  ['🎓', '¿Cómo voy en mi preparación para el examen de la ULEAM?'],
  ['🎵', 'Recomiéndame algo de la música que hay en Ondas'],
  ['💡', 'Explícame la fotosíntesis como si tuviera 15 años'],
];
const avatarIA = (size = 36) => `<span class="ia-avatar" style="width:${size}px;height:${size}px">${icon('sparkle', size < 30 ? 'sm' : '')}</span>`;

function burbujaIA(m) {
  if (m.role === 'user') return `<div class="ia-msg mine"><div class="ia-bubble">${esc(m.content).replace(/\n/g, '<br>')}</div></div>`;
  const fuentes = (m.sources || []).filter(s => s.url);
  return `<div class="ia-msg">${avatarIA(32)}<div style="min-width:0;flex:1">
    <div class="ia-bubble md">${typeof md === 'function' ? md(m.content) : esc(m.content)}</div>
    ${fuentes.length ? `<div class="ia-sources">${fuentes.slice(0, 6).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" class="ia-source">${s.n ? `<b>[${s.n}]</b> ` : ''}${esc((s.source ? s.source + ': ' : '') + (s.title || s.url)).slice(0, 90)}</a>`).join('')}</div>` : ''}
  </div></div>`;
}

views.asistente = async view => {
  const rid = state.renderId;
  view.innerHTML = `<div class="ia-page">
    <div class="page-head ia-head">${avatarIA(38)}<div><h1 style="font-size:19px">Onda IA</h1><div class="muted small">Tu asistente: noticias, la app en tiempo real y cualquier tema</div></div>
      <span class="spacer"></span><button class="btn btn-sm" id="ia-new" title="Borrar la conversación">Nueva conversación</button></div>
    <div class="ia-chat" id="ia-chat"><div class="muted small" style="padding:20px">Cargando…</div></div>
    <form class="ia-composer card" id="ia-form">
      <textarea class="textarea" name="m" rows="1" maxlength="2000" placeholder="Pregúntale a Onda IA…"></textarea>
      <button class="ia-send" type="submit" aria-label="Enviar">${icon('send', 'sm')}</button>
    </form>
    <div class="muted small" style="text-align:center;margin-top:6px">Onda IA usa Gemini y noticias de Google Noticias. Puede equivocarse: verifica la información importante.</div>
  </div>`;
  const chat = $('#ia-chat'), form = $('#ia-form'), ta = form.m;
  let mensajes = [], enviando = false;
  const pintar = () => {
    if (!mensajes.length) {
      chat.innerHTML = `<div class="ia-empty">${avatarIA(64)}<h2>Hola, ${esc(state.me.name.split(' ')[0])} 👋</h2>
        <p class="muted">Soy Onda IA. Conozco lo que pasa en Ondas en este momento, las noticias más recientes y puedo ayudarte con lo que necesites.</p>
        <div class="ia-sugs">${SUGERENCIAS_IA.map(([e, t]) => `<button class="ia-sug" data-sug="${esc(t)}"><span>${e}</span>${esc(t)}</button>`).join('')}</div></div>`;
      $$('[data-sug]', chat).forEach(b => b.onclick = () => enviar(b.dataset.sug));
    } else chat.innerHTML = mensajes.map(burbujaIA).join('');
    chat.scrollTop = chat.scrollHeight;
  };
  async function enviar(texto) {
    texto = String(texto || '').trim();
    if (!texto || enviando) return;
    enviando = true; ta.value = ''; ta.style.height = 'auto';
    mensajes.push({ role: 'user', content: texto }); pintar();
    chat.insertAdjacentHTML('beforeend', `<div class="ia-msg" id="ia-typing">${avatarIA(32)}<div class="ia-bubble ia-typing"><i></i><i></i><i></i></div></div>`);
    chat.scrollTop = chat.scrollHeight;
    try {
      const { message } = await api('POST', '/api/ai', { message: texto });
      if (rid !== state.renderId) return;
      mensajes.push(message);
    } catch (e) {
      mensajes.push({ role: 'assistant', content: `⚠️ ${e.message}` });
    }
    enviando = false; pintar(); ta.focus();
  }
  form.onsubmit = e => { e.preventDefault(); enviar(ta.value); };
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); enviar(ta.value); } });
  ta.addEventListener('input', () => { ta.style.height = 'auto'; ta.style.height = Math.min(160, ta.scrollHeight) + 'px'; });
  $('#ia-new').onclick = async () => {
    if (mensajes.length && !confirm('¿Borrar esta conversación con Onda IA?')) return;
    try { await api('DELETE', '/api/ai'); mensajes = []; pintar(); } catch (e) { toast(e.message, 'error'); }
  };
  try { const d = await api('GET', '/api/ai'); if (rid !== state.renderId) return; mensajes = d.messages; } catch {}
  pintar();
  const pre = new URLSearchParams((location.hash.split('?')[1]) || '').get('q');
  if (pre) enviar(pre); else ta.focus();
};

// Burbuja flotante para abrir Onda IA desde cualquier sección
(function burbujaFlotante() {
  const b = document.createElement('a');
  b.href = '#/asistente'; b.id = 'ia-fab'; b.title = 'Pregúntale a Onda IA'; b.setAttribute('aria-label', 'Abrir Onda IA');
  b.innerHTML = icon('sparkle');
  const sync = () => { b.hidden = !state.me || location.hash.startsWith('#/asistente') || location.hash.startsWith('#/juegos/'); };
  window.addEventListener('hashchange', sync);
  setInterval(sync, 1500);
  document.body.append(b); sync();
})();
