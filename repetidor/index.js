/* Repetidor de Mundial Ondas en Cloudflare: cuando las dos redes no dejan la conexión directa, el partido y la voz pasan por aquí, más cerca de los jugadores
   que el servidor de Ondas. Habla igual que el relevo de Ondas (server.js): solo reenvía, no guarda nada, y los avisos propios empiezan por «!».
   Nadie entra sin un pase firmado por Ondas, que vale un minuto y para una sola sala. La llave pública se le pide a Ondas: aquí no hay claves secretas. */
import { DurableObject } from 'cloudflare:workers';
const b64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), llaves = new Map(); let pedida = 0;
async function llave(kid, env) {
  if (!llaves.has(kid) && Date.now() - pedida > 2000) { // Ondas estrena llave cada vez que se reinicia
    pedida = Date.now(); const r = await fetch(env.ONDAS + '/api/rtc/llave', { signal: AbortSignal.timeout(5000) });
    if (r.ok) { const d = await r.json(); if (llaves.size > 20) llaves.clear(); llaves.set(d.kid, await crypto.subtle.importKey('raw', b64(d.x), { name: 'Ed25519' }, false, ['verify'])); } else pedida = 0;
  }
  return llaves.get(kid);
}
async function lee(pase, env) {
  const [c, f] = pase.split('.'), d = JSON.parse(new TextDecoder().decode(b64(c))), k = await llave(String(d.k), env);
  if (!k || !await crypto.subtle.verify({ name: 'Ed25519' }, k, b64(f), new TextEncoder().encode(c))) return null;
  return d.v > Date.now() && /^[a-f0-9]{32}$/.test(d.s) && (d.l === 0 || d.l === 1) ? d : null;
}
export default {
  async fetch(req, env) {
    const url = new URL(req.url); if (url.pathname === '/') return new Response('ok');
    if (url.pathname !== '/sala') return new Response('No existe', { status: 404 });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('Solo para el juego', { status: 426 });
    let d = null; try { d = await lee(url.searchParams.get('p') || '', env); } catch {}
    if (!d) return new Response('Pase no válido', { status: 403 });
    const r = new Request('https://sala/' + d.l, { headers: { Upgrade: 'websocket' } });
    return env.SALA.get(env.SALA.idFromName(d.s)).fetch(r);
  },
};
export class Sala extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.gasto = new WeakMap(); }
  de(lado, menos) { return this.ctx.getWebSockets(lado).find(w => w !== menos && w.readyState === 1); }
  avisa(w, t) { try { w && w.send(t); } catch {} }
  async fetch(req) {
    const yo = new URL(req.url).pathname.slice(1), [cliente, mio] = Object.values(new WebSocketPair());
    const previos = this.ctx.getWebSockets(yo); this.ctx.acceptWebSocket(mio, [yo]); for (const w of previos) try { w.close(4000, 'reemplazada'); } catch {}
    const otro = this.de(yo === '0' ? '1' : '0'); this.avisa(mio, otro ? '!listo' : '!solo'); this.avisa(otro, '!listo');
    return new Response(null, { status: 101, webSocket: cliente });
  }
  otro(ws) { return this.ctx.getTags(ws)[0] === '0' ? '1' : '0'; }
  webSocketMessage(ws, d) {
    const t = Date.now(), n = d.byteLength ?? d.length, g = this.gasto.get(ws) || { t, c: 0, b: 0 }; this.gasto.set(ws, g); if (t - g.t > 1000) { g.t = t; g.c = g.b = 0; }
    if (n > 32768) return ws.close(1009, 'demasiado grande'); if (++g.c > 250 || (g.b += n) > 163840) return; // nadie necesita tanto para un partido
    if (typeof d === 'string' && d[0] === '!') return; this.avisa(this.de(this.otro(ws)), d);
  }
  fuera(ws) { const yo = this.ctx.getTags(ws)[0]; if (!this.de(yo, ws)) this.avisa(this.de(this.otro(ws)), '!solo'); }
  webSocketClose(ws, c) { try { ws.close(c === 1005 || c === 1006 ? 1000 : c); } catch {} this.fuera(ws); }
  webSocketError(ws) { this.fuera(ws); }
}
