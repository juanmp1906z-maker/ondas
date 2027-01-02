// Ondas — red social. Servidor Node.js + base de datos libSQL (Turso en la nube, o archivo SQLite local).
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { createClient } = require('@libsql/client');
const { WebSocketServer } = require('ws');

const ROOT = __dirname;
try { process.loadEnvFile(path.join(ROOT, '.env')); } catch {}

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(ROOT, 'public');
const UPLOAD_DIR = path.join(ROOT, 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });
fs.mkdirSync(path.join(ROOT, 'data'), { recursive: true });

// ---------- base de datos ----------
const DB_URL = process.env.TURSO_DATABASE_URL || 'file:data/ondas.db';
const client = createClient({ url: DB_URL, authToken: process.env.TURSO_AUTH_TOKEN || undefined });
const IS_CLOUD = !DB_URL.startsWith('file:');

const toObj = (rs, row) => Object.fromEntries(rs.columns.map((c, i) => [c, typeof row[i] === 'bigint' ? Number(row[i]) : row[i]]));
const db = {
  prepare(sql) {
    return {
      get: async (...args) => { const rs = await client.execute({ sql, args }); return rs.rows[0] ? toObj(rs, rs.rows[0]) : undefined; },
      all: async (...args) => { const rs = await client.execute({ sql, args }); return rs.rows.map(r => toObj(rs, r)); },
      run: async (...args) => { const rs = await client.execute({ sql, args }); return { changes: rs.rowsAffected, lastInsertRowid: Number(rs.lastInsertRowid) }; },
    };
  },
};

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL COLLATE NOCASE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  salt TEXT NOT NULL,
  bio TEXT DEFAULT '',
  location TEXT DEFAULT '',
  website TEXT DEFAULT '',
  avatar TEXT,
  cover TEXT,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL DEFAULT '',
  image TEXT,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS likes (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, post_id)
);
CREATE TABLE IF NOT EXISTS bookmarks (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, post_id)
);
CREATE TABLE IF NOT EXISTS comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS follows (
  follower_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  following_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (follower_id, following_id)
);
CREATE TABLE IF NOT EXISTS notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  actor_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  post_id INTEGER REFERENCES posts(id) ON DELETE CASCADE,
  is_read INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sender_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  receiver_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  is_read INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS images (
  id TEXT PRIMARY KEY,
  mime TEXT NOT NULL,
  data BLOB NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS songs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  artist TEXT NOT NULL DEFAULT '',
  album TEXT NOT NULL DEFAULT '',
  genre TEXT NOT NULL DEFAULT '',
  genre_source TEXT NOT NULL DEFAULT '',
  cover TEXT,
  duration REAL NOT NULL DEFAULT 0,
  size INTEGER NOT NULL,
  mime TEXT NOT NULL,
  chunks INTEGER NOT NULL,
  plays INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS song_chunks (
  song_id INTEGER NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
  idx INTEGER NOT NULL,
  data BLOB NOT NULL,
  PRIMARY KEY (song_id, idx)
);
CREATE INDEX IF NOT EXISTS idx_songs_user ON songs(user_id, id);
CREATE TABLE IF NOT EXISTS ai_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  sources TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_ai_user ON ai_messages(user_id, id);
CREATE TABLE IF NOT EXISTS news_posted (
  hash TEXT PRIMARY KEY,
  post_id INTEGER,
  topic TEXT,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS app_config (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS study_profiles (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  career TEXT NOT NULL,
  exam_date TEXT,
  start_date TEXT NOT NULL,
  hours_per_day REAL NOT NULL DEFAULT 3,
  include_math INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS study_progress (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  topic_id TEXT NOT NULL,
  level_read INTEGER NOT NULL DEFAULT 0,
  best_score REAL,
  last_score REAL,
  attempts INTEGER NOT NULL DEFAULT 0,
  completed INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, topic_id)
);
CREATE TABLE IF NOT EXISTS quiz_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  topic_id TEXT NOT NULL,
  score REAL NOT NULL,
  total REAL NOT NULL,
  detail TEXT,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS futbol_division (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  puntos INTEGER NOT NULL,
  mejor INTEGER NOT NULL,
  pj INTEGER NOT NULL DEFAULT 0,
  pg INTEGER NOT NULL DEFAULT 0,
  pe INTEGER NOT NULL DEFAULT 0,
  pp INTEGER NOT NULL DEFAULT 0,
  racha INTEGER NOT NULL DEFAULT 0,
  racha_max INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS futbol_partidos (
  id TEXT PRIMARY KEY,
  a INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  b INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  inicio INTEGER NOT NULL,
  a_abre INTEGER NOT NULL DEFAULT 0,
  b_abre INTEGER NOT NULL DEFAULT 0,
  a_dice TEXT,
  b_dice TEXT,
  a_hora INTEGER,
  b_hora INTEGER,
  a_fuera INTEGER NOT NULL DEFAULT 0,
  b_fuera INTEGER NOT NULL DEFAULT 0,
  fin TEXT,
  r INTEGER,
  a_antes INTEGER,
  b_antes INTEGER,
  a_mas INTEGER,
  b_mas INTEGER
);
CREATE INDEX IF NOT EXISTS idx_futbol_a ON futbol_partidos(a, fin);
CREATE INDEX IF NOT EXISTS idx_futbol_b ON futbol_partidos(b, fin);
CREATE INDEX IF NOT EXISTS idx_attempts_user ON quiz_attempts(user_id, id);
CREATE INDEX IF NOT EXISTS idx_posts_user ON posts(user_id, id);
CREATE INDEX IF NOT EXISTS idx_comments_post ON comments(post_id);
CREATE INDEX IF NOT EXISTS idx_notif_user ON notifications(user_id, id);
CREATE INDEX IF NOT EXISTS idx_msg_pair ON messages(sender_id, receiver_id, id);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
`;

// ---------- utilidades ----------
const now = () => Date.now();
const SESSION_DAYS = 30;
const hashPassword = (pw, salt) => crypto.scryptSync(pw, salt, 64).toString('hex');
const samePassword = (pw, salt, hash) => {
  const a = Buffer.from(hashPassword(pw, salt), 'hex'), b = Buffer.from(hash, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

async function createUser(username, name, password, extra = {}) {
  const salt = crypto.randomBytes(16).toString('hex');
  const r = await db.prepare(`INSERT INTO users (username, name, password_hash, salt, bio, location, website, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(username, name, hashPassword(password, salt), salt,
    extra.bio || '', extra.location || '', extra.website || '', extra.created_at || now());
  return r.lastInsertRowid;
}

async function notify(userId, actorId, type, postId = null) {
  if (userId === actorId) return;
  await db.prepare('INSERT INTO notifications (user_id, actor_id, type, post_id, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(userId, actorId, type, postId, now());
}

async function notifyMentions(text, actorId, postId) {
  const names = new Set((text.match(/@([a-zA-Z0-9_]{3,20})/g) || []).map(m => m.slice(1).toLowerCase()));
  for (const n of names) {
    const u = await db.prepare('SELECT id FROM users WHERE username = ?').get(n);
    if (u) await notify(u.id, actorId, 'mention', postId);
  }
}

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.json': 'application/json', '.gz': 'application/gzip', '.aac': 'audio/aac' };
const IMG_EXT = { 'image/png': '.png', 'image/jpeg': '.jpg', 'image/gif': '.gif', 'image/webp': '.webp' };

class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }

// Las imágenes se guardan en la base de datos (así no se pierden en servidores con disco temporal, como Render).
async function saveDataUrl(dataUrl) {
  if (!dataUrl) return null;
  const m = /^data:(image\/(?:png|jpeg|gif|webp));base64,(.+)$/.exec(dataUrl);
  if (!m) throw new HttpError(400, 'Formato de imagen no válido');
  const buf = Buffer.from(m[2], 'base64');
  if (buf.length > 5 * 1024 * 1024) throw new HttpError(400, 'La imagen supera 5 MB');
  const id = crypto.randomBytes(12).toString('hex');
  await db.prepare('INSERT INTO images (id, mime, data, created_at) VALUES (?, ?, ?, ?)').run(id, m[1], buf, now());
  return `/uploads/${id}${IMG_EXT[m[1]]}`;
}

async function saveImageBuffer(buf, mime) {
  if (!IMG_EXT[mime] || buf.length > 5 * 1024 * 1024) return null;
  const id = crypto.randomBytes(12).toString('hex');
  await db.prepare('INSERT INTO images (id, mime, data, created_at) VALUES (?, ?, ?, ?)').run(id, mime, buf, now());
  return `/uploads/${id}${IMG_EXT[mime]}`;
}

async function deleteImage(url) {
  if (!url) return;
  const name = path.basename(url);
  await db.prepare('DELETE FROM images WHERE id = ?').run(name.replace(/\.\w+$/, ''));
  fs.rm(path.join(UPLOAD_DIR, name), () => {});
}

// IP real del visitante (detrás del proxy de Render llega en X-Forwarded-For)
const BEHIND_PROXY = !!process.env.RENDER || process.env.TRUST_PROXY === 'true';
const clientIp = req => (BEHIND_PROXY && String(req.headers['x-forwarded-for'] || '').split(',')[0].trim()) || req.socket.remoteAddress;
const isHttps = req => req.headers['x-forwarded-proto'] === 'https';

function send(res, status, data, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...headers });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => {
      size += c.length;
      if (size > 12 * 1024 * 1024) { reject(new HttpError(413, 'Petición demasiado grande')); req.destroy(); }
      else chunks.push(c);
    });
    req.on('end', () => {
      if (!chunks.length) return resolve({});
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); }
      catch { reject(new HttpError(400, 'JSON no válido')); }
    });
    req.on('error', reject);
  });
}

function parseCookies(req) {
  const out = {};
  (req.headers.cookie || '').split(';').forEach(p => {
    const i = p.indexOf('='); if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim());
  });
  return out;
}

async function currentUser(req) {
  const token = parseCookies(req).sid;
  if (!token) return null;
  return (await db.prepare(`SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ? AND s.created_at > ?`)
    .get(token, now() - SESSION_DAYS * 86400e3)) || null;
}

async function publicUser(u, viewerId) {
  if (!u) return null;
  const stats = await db.prepare(`SELECT
    (SELECT COUNT(*) FROM posts WHERE user_id = ?) AS posts,
    (SELECT COUNT(*) FROM follows WHERE following_id = ?) AS followers,
    (SELECT COUNT(*) FROM follows WHERE follower_id = ?) AS following`).get(u.id, u.id, u.id);
  const out = { id: u.id, username: u.username, name: u.name, bio: u.bio, location: u.location, website: u.website,
    avatar: u.avatar, cover: u.cover, created_at: u.created_at, stats };
  if (viewerId && viewerId !== u.id) {
    const rel = await db.prepare(`SELECT
      EXISTS(SELECT 1 FROM follows WHERE follower_id = ? AND following_id = ?) AS is_following,
      EXISTS(SELECT 1 FROM follows WHERE follower_id = ? AND following_id = ?) AS follows_you`).get(viewerId, u.id, u.id, viewerId);
    out.is_following = !!rel.is_following;
    out.follows_you = !!rel.follows_you;
  }
  return out;
}
const publicUsers = (rows, viewerId) => Promise.all(rows.map(r => publicUser(r, viewerId)));

const POST_SELECT = `SELECT p.id, p.content, p.image, p.created_at, p.user_id,
  u.username, u.name, u.avatar,
  (SELECT COUNT(*) FROM likes WHERE post_id = p.id) AS like_count,
  (SELECT COUNT(*) FROM comments WHERE post_id = p.id) AS comment_count,
  EXISTS(SELECT 1 FROM likes WHERE post_id = p.id AND user_id = ?) AS liked,
  EXISTS(SELECT 1 FROM bookmarks WHERE post_id = p.id AND user_id = ?) AS bookmarked
  FROM posts p JOIN users u ON u.id = p.user_id`;

function shapePost(r) {
  return { id: r.id, content: r.content, image: r.image, created_at: r.created_at,
    author: { id: r.user_id, username: r.username, name: r.name, avatar: r.avatar },
    like_count: r.like_count, comment_count: r.comment_count, liked: !!r.liked, bookmarked: !!r.bookmarked };
}

async function queryPosts(viewerId, where, params, before, limit = 20) {
  const conds = [where];
  const args = [viewerId, viewerId, ...params];
  if (before) { conds.push('p.id < ?'); args.push(Number(before)); }
  const sql = `${POST_SELECT} WHERE ${conds.filter(Boolean).join(' AND ') || '1'} ORDER BY p.id DESC LIMIT ${limit}`;
  return (await db.prepare(sql).all(...args)).map(shapePost);
}

async function getPost(id, viewerId) {
  const r = await db.prepare(`${POST_SELECT} WHERE p.id = ?`).get(viewerId, viewerId, id);
  return r ? shapePost(r) : null;
}

async function userByName(username) {
  const u = await db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  if (!u) throw new HttpError(404, 'Usuario no encontrado');
  return u;
}

const cleanText = (s, max) => String(s ?? '').replace(/\r\n/g, '\n').trim().slice(0, max);

// Límite simple de intentos de inicio de sesión / registro por IP (anti fuerza bruta)
const attempts = new Map();
function rateLimit(req, key, max = 10, windowMs = 15 * 60e3) {
  const id = `${key}:${clientIp(req)}`;
  const t = now();
  const list = (attempts.get(id) || []).filter(x => t - x < windowMs);
  if (list.length >= max) throw new HttpError(429, 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.');
  list.push(t); attempts.set(id, list);
}

// ---------- rutas ----------
const routes = [];
const route = (method, pattern, handler, opts = {}) => {
  const keys = [];
  const re = new RegExp('^' + pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; }) + '$');
  routes.push({ method, re, keys, handler, auth: opts.auth !== false, raw: !!opts.raw });
};

async function newSessionCookie(userId, req) {
  const token = crypto.randomBytes(32).toString('hex');
  await db.prepare('INSERT INTO sessions (token, user_id, created_at) VALUES (?, ?, ?)').run(token, userId, now());
  return `sid=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}${isHttps(req) ? '; Secure' : ''}`;
}

route('POST', '/api/register', async ({ req, body, res }) => {
  rateLimit(req, 'register', 10, 60 * 60e3);
  const username = cleanText(body.username, 20).toLowerCase().replace(/^@/, '');
  const name = cleanText(body.name, 50);
  const password = String(body.password || '');
  if (!name) throw new HttpError(400, 'Escribe tu nombre');
  if (!/^[a-z0-9_]{3,20}$/.test(username)) throw new HttpError(400, 'El usuario debe tener 3-20 caracteres: letras, números o _');
  if (password.length < 8) throw new HttpError(400, 'La contraseña debe tener al menos 8 caracteres');
  if (!/[a-zA-Z]/.test(password) || !/\d/.test(password)) throw new HttpError(400, 'La contraseña debe tener letras y números');
  if (body.password_confirm !== undefined && body.password_confirm !== password) throw new HttpError(400, 'Las contraseñas no coinciden');
  if (await db.prepare('SELECT 1 FROM users WHERE username = ?').get(username)) throw new HttpError(409, 'Ese nombre de usuario ya está en uso');
  const id = await createUser(username, name, password);
  const bot = await db.prepare('SELECT id FROM users WHERE username = ?').get('ondas');
  if (bot) await db.prepare('INSERT OR IGNORE INTO follows (follower_id, following_id, created_at) VALUES (?, ?, ?)').run(id, bot.id, now());
  const u = await db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  send(res, 201, { user: await publicUser(u) }, { 'Set-Cookie': await newSessionCookie(id, req) });
}, { auth: false });

route('GET', '/api/username-available', async ({ query, res }) => {
  const username = cleanText(query.get('u'), 20).toLowerCase();
  const valid = /^[a-z0-9_]{3,20}$/.test(username);
  const taken = valid && !!(await db.prepare('SELECT 1 FROM users WHERE username = ?').get(username));
  send(res, 200, { valid, available: valid && !taken });
}, { auth: false });

route('POST', '/api/login', async ({ req, body, res }) => {
  rateLimit(req, 'login', 10);
  const u = await db.prepare('SELECT * FROM users WHERE username = ?').get(cleanText(body.username, 20).replace(/^@/, ''));
  if (!u || !samePassword(String(body.password || ''), u.salt, u.password_hash))
    throw new HttpError(401, 'Usuario o contraseña incorrectos');
  attempts.delete(`login:${clientIp(req)}`);
  send(res, 200, { user: await publicUser(u) }, { 'Set-Cookie': await newSessionCookie(u.id, req) });
}, { auth: false });

route('POST', '/api/logout', async ({ req, res }) => {
  const token = parseCookies(req).sid;
  if (token) await db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
  send(res, 200, { ok: true }, { 'Set-Cookie': 'sid=; HttpOnly; Path=/; Max-Age=0' });
}, { auth: false });

route('GET', '/api/me', async ({ user, res }) => {
  const c = await db.prepare(`SELECT
    (SELECT COUNT(*) FROM notifications WHERE user_id = ? AND is_read = 0) AS n,
    (SELECT COUNT(*) FROM messages WHERE receiver_id = ? AND is_read = 0) AS m`).get(user.id, user.id);
  send(res, 200, { user: await publicUser(user), unread_notifications: c.n, unread_messages: c.m });
});

route('PUT', '/api/me', async ({ req, user, body, res }) => {
  const name = body.name !== undefined ? cleanText(body.name, 50) : user.name;
  if (!name) throw new HttpError(400, 'El nombre no puede estar vacío');
  const bio = body.bio !== undefined ? cleanText(body.bio, 160) : user.bio;
  const location = body.location !== undefined ? cleanText(body.location, 40) : user.location;
  let website = body.website !== undefined ? cleanText(body.website, 100) : user.website;
  if (website && !/^https?:\/\//i.test(website)) website = 'https://' + website;
  if (body.new_password) {
    if (!samePassword(String(body.current_password || ''), user.salt, user.password_hash))
      throw new HttpError(400, 'La contraseña actual no es correcta');
    const np = String(body.new_password);
    if (np.length < 8 || !/[a-zA-Z]/.test(np) || !/\d/.test(np)) throw new HttpError(400, 'La nueva contraseña debe tener al menos 8 caracteres, con letras y números');
    const salt = crypto.randomBytes(16).toString('hex');
    await db.prepare('UPDATE users SET password_hash = ?, salt = ? WHERE id = ?').run(hashPassword(np, salt), salt, user.id);
    // cierra las demás sesiones
    await db.prepare('DELETE FROM sessions WHERE user_id = ? AND token != ?').run(user.id, parseCookies(req).sid);
  }
  const avatar = body.avatar === null ? null : body.avatar?.startsWith('data:') ? await saveDataUrl(body.avatar) : user.avatar;
  const cover = body.cover === null ? null : body.cover?.startsWith('data:') ? await saveDataUrl(body.cover) : user.cover;
  if (avatar !== user.avatar) await deleteImage(user.avatar);
  if (cover !== user.cover) await deleteImage(user.cover);
  await db.prepare('UPDATE users SET name = ?, bio = ?, location = ?, website = ?, avatar = ?, cover = ? WHERE id = ?')
    .run(name, bio, location, website, avatar, cover, user.id);
  send(res, 200, { user: await publicUser(await db.prepare('SELECT * FROM users WHERE id = ?').get(user.id)) });
});

route('GET', '/api/feed', async ({ user, query, res }) => {
  const scope = query.get('scope') || 'following';
  const posts = scope === 'all'
    ? await queryPosts(user.id, '', [], query.get('before'))
    : await queryPosts(user.id, '(p.user_id = ? OR p.user_id IN (SELECT following_id FROM follows WHERE follower_id = ?))',
      [user.id, user.id], query.get('before'));
  send(res, 200, { posts });
});

route('GET', '/api/explore', async ({ user, query, res }) => {
  const tag = cleanText(query.get('tag'), 50).replace(/^#/, '');
  const q = cleanText(query.get('q'), 100);
  let posts;
  if (tag) posts = await queryPosts(user.id, "(' ' || p.content || ' ') LIKE ?", [`%#${tag}%`], query.get('before'));
  else if (q) posts = await queryPosts(user.id, 'p.content LIKE ?', [`%${q}%`], query.get('before'));
  else posts = (await db.prepare(`${POST_SELECT} ORDER BY (like_count * 2 + comment_count * 3) DESC, p.id DESC LIMIT 30`)
    .all(user.id, user.id)).map(shapePost);
  send(res, 200, { posts });
});

route('GET', '/api/bookmarks', async ({ user, res }) => {
  const posts = (await db.prepare(`${POST_SELECT} JOIN bookmarks b ON b.post_id = p.id AND b.user_id = ? ORDER BY b.created_at DESC LIMIT 100`)
    .all(user.id, user.id, user.id)).map(shapePost);
  send(res, 200, { posts });
});

route('POST', '/api/posts', async ({ user, body, res }) => {
  const content = cleanText(body.content, 500);
  if (!content && !body.image) throw new HttpError(400, 'La publicación está vacía');
  const image = await saveDataUrl(body.image);
  const r = await db.prepare('INSERT INTO posts (user_id, content, image, created_at) VALUES (?, ?, ?, ?)').run(user.id, content, image, now());
  await notifyMentions(content, user.id, r.lastInsertRowid);
  send(res, 201, { post: await getPost(r.lastInsertRowid, user.id) });
});

route('GET', '/api/posts/:id', async ({ user, params, res }) => {
  const post = await getPost(Number(params.id), user.id);
  if (!post) throw new HttpError(404, 'Publicación no encontrada');
  send(res, 200, { post });
});

route('DELETE', '/api/posts/:id', async ({ user, params, res }) => {
  const p = await db.prepare('SELECT * FROM posts WHERE id = ?').get(Number(params.id));
  if (!p) throw new HttpError(404, 'Publicación no encontrada');
  if (p.user_id !== user.id) throw new HttpError(403, 'No puedes borrar esta publicación');
  await client.batch([
    { sql: 'DELETE FROM likes WHERE post_id = ?', args: [p.id] },
    { sql: 'DELETE FROM bookmarks WHERE post_id = ?', args: [p.id] },
    { sql: 'DELETE FROM comments WHERE post_id = ?', args: [p.id] },
    { sql: 'DELETE FROM notifications WHERE post_id = ?', args: [p.id] },
    { sql: 'DELETE FROM posts WHERE id = ?', args: [p.id] },
  ], 'write');
  await deleteImage(p.image);
  send(res, 200, { ok: true });
});

route('POST', '/api/posts/:id/like', async ({ user, params, res }) => {
  const p = await db.prepare('SELECT id, user_id FROM posts WHERE id = ?').get(Number(params.id));
  if (!p) throw new HttpError(404, 'Publicación no encontrada');
  const exists = await db.prepare('SELECT 1 FROM likes WHERE user_id = ? AND post_id = ?').get(user.id, p.id);
  if (exists) await db.prepare('DELETE FROM likes WHERE user_id = ? AND post_id = ?').run(user.id, p.id);
  else {
    await db.prepare('INSERT OR IGNORE INTO likes (user_id, post_id, created_at) VALUES (?, ?, ?)').run(user.id, p.id, now());
    await notify(p.user_id, user.id, 'like', p.id);
  }
  send(res, 200, { post: await getPost(p.id, user.id) });
});

route('POST', '/api/posts/:id/bookmark', async ({ user, params, res }) => {
  const id = Number(params.id);
  if (!(await db.prepare('SELECT 1 FROM posts WHERE id = ?').get(id))) throw new HttpError(404, 'Publicación no encontrada');
  const exists = await db.prepare('SELECT 1 FROM bookmarks WHERE user_id = ? AND post_id = ?').get(user.id, id);
  if (exists) await db.prepare('DELETE FROM bookmarks WHERE user_id = ? AND post_id = ?').run(user.id, id);
  else await db.prepare('INSERT OR IGNORE INTO bookmarks (user_id, post_id, created_at) VALUES (?, ?, ?)').run(user.id, id, now());
  send(res, 200, { post: await getPost(id, user.id) });
});

route('GET', '/api/posts/:id/comments', async ({ params, res }) => {
  const rows = await db.prepare(`SELECT c.id, c.content, c.created_at, u.id AS uid, u.username, u.name, u.avatar
    FROM comments c JOIN users u ON u.id = c.user_id WHERE c.post_id = ? ORDER BY c.id ASC`).all(Number(params.id));
  send(res, 200, { comments: rows.map(c => ({ id: c.id, content: c.content, created_at: c.created_at,
    author: { id: c.uid, username: c.username, name: c.name, avatar: c.avatar } })) });
});

route('POST', '/api/posts/:id/comments', async ({ user, params, body, res }) => {
  const p = await db.prepare('SELECT id, user_id FROM posts WHERE id = ?').get(Number(params.id));
  if (!p) throw new HttpError(404, 'Publicación no encontrada');
  const content = cleanText(body.content, 300);
  if (!content) throw new HttpError(400, 'El comentario está vacío');
  const r = await db.prepare('INSERT INTO comments (post_id, user_id, content, created_at) VALUES (?, ?, ?, ?)').run(p.id, user.id, content, now());
  await notify(p.user_id, user.id, 'comment', p.id);
  await notifyMentions(content, user.id, p.id);
  send(res, 201, { comment: { id: r.lastInsertRowid, content, created_at: now(),
    author: { id: user.id, username: user.username, name: user.name, avatar: user.avatar } } });
});

route('DELETE', '/api/comments/:id', async ({ user, params, res }) => {
  const c = await db.prepare('SELECT c.*, p.user_id AS post_owner FROM comments c JOIN posts p ON p.id = c.post_id WHERE c.id = ?').get(Number(params.id));
  if (!c) throw new HttpError(404, 'Comentario no encontrado');
  if (c.user_id !== user.id && c.post_owner !== user.id) throw new HttpError(403, 'No puedes borrar este comentario');
  await db.prepare('DELETE FROM comments WHERE id = ?').run(c.id);
  send(res, 200, { ok: true });
});

route('GET', '/api/users/:username', async ({ user, params, res }) => {
  send(res, 200, { user: await publicUser(await userByName(params.username), user.id) });
});

route('GET', '/api/users/:username/posts', async ({ user, params, query, res }) => {
  const u = await userByName(params.username);
  const tab = query.get('tab');
  let posts;
  if (tab === 'likes') posts = (await db.prepare(`${POST_SELECT} JOIN likes l ON l.post_id = p.id AND l.user_id = ? ORDER BY l.created_at DESC LIMIT 50`)
    .all(user.id, user.id, u.id)).map(shapePost);
  else if (tab === 'media') posts = await queryPosts(user.id, 'p.user_id = ? AND p.image IS NOT NULL', [u.id], query.get('before'), 30);
  else posts = await queryPosts(user.id, 'p.user_id = ?', [u.id], query.get('before'));
  send(res, 200, { posts });
});

route('GET', '/api/users/:username/:kind', async ({ user, params, res }) => {
  const u = await userByName(params.username);
  let rows;
  if (params.kind === 'followers') rows = await db.prepare('SELECT u.* FROM follows f JOIN users u ON u.id = f.follower_id WHERE f.following_id = ? ORDER BY f.created_at DESC').all(u.id);
  else if (params.kind === 'following') rows = await db.prepare('SELECT u.* FROM follows f JOIN users u ON u.id = f.following_id WHERE f.follower_id = ? ORDER BY f.created_at DESC').all(u.id);
  else throw new HttpError(404, 'No encontrado');
  send(res, 200, { users: await publicUsers(rows, user.id) });
});

route('POST', '/api/users/:username/follow', async ({ user, params, res }) => {
  const u = await userByName(params.username);
  if (u.id === user.id) throw new HttpError(400, 'No puedes seguirte a ti mismo');
  const exists = await db.prepare('SELECT 1 FROM follows WHERE follower_id = ? AND following_id = ?').get(user.id, u.id);
  if (exists) await db.prepare('DELETE FROM follows WHERE follower_id = ? AND following_id = ?').run(user.id, u.id);
  else {
    await db.prepare('INSERT OR IGNORE INTO follows (follower_id, following_id, created_at) VALUES (?, ?, ?)').run(user.id, u.id, now());
    await notify(u.id, user.id, 'follow');
  }
  send(res, 200, { user: await publicUser(u, user.id) });
});

route('GET', '/api/search', async ({ user, query, res }) => {
  const q = cleanText(query.get('q'), 50);
  if (!q) return send(res, 200, { users: [] });
  const rows = await db.prepare('SELECT * FROM users WHERE username LIKE ? OR name LIKE ? LIMIT 20').all(`%${q}%`, `%${q}%`);
  send(res, 200, { users: await publicUsers(rows, user.id) });
});

route('GET', '/api/suggestions', async ({ user, res }) => {
  const rows = await db.prepare(`SELECT u.*, (SELECT COUNT(*) FROM follows WHERE following_id = u.id) AS fc FROM users u
    WHERE u.id != ? AND u.id NOT IN (SELECT following_id FROM follows WHERE follower_id = ?)
    ORDER BY fc DESC, RANDOM() LIMIT 4`).all(user.id, user.id);
  send(res, 200, { users: await publicUsers(rows, user.id) });
});

route('GET', '/api/trending', async ({ res }) => {
  const rows = await db.prepare('SELECT content FROM posts ORDER BY id DESC LIMIT 500').all();
  const counts = {};
  for (const r of rows) for (const m of new Set((r.content.match(/#[\p{L}\p{N}_]+/gu) || []).map(t => t.toLowerCase())))
    counts[m] = (counts[m] || 0) + 1;
  const tags = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([tag, count]) => ({ tag, count }));
  send(res, 200, { tags });
});

route('GET', '/api/notifications', async ({ user, res }) => {
  const rows = await db.prepare(`SELECT n.*, u.username, u.name, u.avatar, p.content AS post_content FROM notifications n
    JOIN users u ON u.id = n.actor_id LEFT JOIN posts p ON p.id = n.post_id
    WHERE n.user_id = ? ORDER BY n.id DESC LIMIT 60`).all(user.id);
  send(res, 200, { notifications: rows.map(n => ({ id: n.id, type: n.type, post_id: n.post_id, is_read: !!n.is_read,
    created_at: n.created_at, post_content: n.post_content, actor: { username: n.username, name: n.name, avatar: n.avatar } })) });
});

route('POST', '/api/notifications/read', async ({ user, res }) => {
  await db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(user.id);
  send(res, 200, { ok: true });
});

route('GET', '/api/conversations', async ({ user, res }) => {
  const rows = await db.prepare(`
    SELECT x.other_id, x.last_id, u.username, u.name, u.avatar, m.content, m.created_at, m.sender_id,
      (SELECT COUNT(*) FROM messages WHERE sender_id = x.other_id AND receiver_id = ? AND is_read = 0) AS unread
    FROM (
      SELECT other_id, MAX(id) AS last_id FROM (
        SELECT id, CASE WHEN sender_id = ? THEN receiver_id ELSE sender_id END AS other_id
        FROM messages WHERE sender_id = ? OR receiver_id = ?
      ) GROUP BY other_id
    ) x JOIN users u ON u.id = x.other_id JOIN messages m ON m.id = x.last_id
    ORDER BY x.last_id DESC`).all(user.id, user.id, user.id, user.id);
  send(res, 200, { conversations: rows.map(r => ({
    user: { id: r.other_id, username: r.username, name: r.name, avatar: r.avatar },
    last: { content: r.content, created_at: r.created_at, mine: r.sender_id === user.id }, unread: r.unread })) });
});

route('GET', '/api/messages/:username', async ({ user, params, query, res }) => {
  const u = await userByName(params.username);
  const after = Number(query.get('after') || 0);
  const messages = (await db.prepare(`SELECT id, sender_id, content, created_at FROM messages
    WHERE ((sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)) AND id > ?
    ORDER BY id ASC LIMIT 300`).all(user.id, u.id, u.id, user.id, after))
    .map(m => ({ id: m.id, content: m.content, created_at: m.created_at, mine: m.sender_id === user.id }));
  if (messages.some(m => !m.mine)) await db.prepare('UPDATE messages SET is_read = 1 WHERE sender_id = ? AND receiver_id = ? AND is_read = 0').run(u.id, user.id);
  send(res, 200, { messages });
});

route('POST', '/api/messages/:username', async ({ user, params, body, res }) => {
  const u = await userByName(params.username);
  if (u.id === user.id) throw new HttpError(400, 'No puedes enviarte mensajes a ti mismo');
  const content = cleanText(body.content, 1000);
  if (!content) throw new HttpError(400, 'El mensaje está vacío');
  const r = await db.prepare('INSERT INTO messages (sender_id, receiver_id, content, created_at) VALUES (?, ?, ?, ?)').run(user.id, u.id, content, now());
  send(res, 201, { message: { id: r.lastInsertRowid, content, created_at: now(), mine: true } });
});

// ---------- simulador de estudio (ULEAM) ----------
const CAREERS = ['medicina', 'enfermeria', 'odontologia', 'laboratorio_clinico', 'fisioterapia', 'fonoaudiologia',
  'nutricion', 'psicologia', 'terapia_ocupacional'];
const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !isNaN(Date.parse(s));
const isTopic = s => /^[a-z0-9-]{2,40}$/.test(s || '');

route('GET', '/api/study', async ({ user, res }) => {
  const profile = await db.prepare('SELECT role, career, exam_date, start_date, hours_per_day, include_math, created_at FROM study_profiles WHERE user_id = ?').get(user.id);
  const progress = await db.prepare('SELECT topic_id, level_read, best_score, last_score, attempts, completed, updated_at FROM study_progress WHERE user_id = ?').all(user.id);
  const attempts = await db.prepare('SELECT id, topic_id, score, total, created_at FROM quiz_attempts WHERE user_id = ? ORDER BY id DESC LIMIT 60').all(user.id);
  send(res, 200, { profile: profile || null, progress, attempts });
});

route('PUT', '/api/study/profile', async ({ user, body, res }) => {
  const role = body.role === 'estudiante' ? 'estudiante' : null;
  if (!role) throw new HttpError(400, 'Perfil no válido');
  const career = String(body.career || '');
  if (!CAREERS.includes(career)) throw new HttpError(400, 'Carrera no disponible todavía');
  const exam = body.exam_date ? String(body.exam_date) : null;
  if (exam && !isDate(exam)) throw new HttpError(400, 'Fecha de examen no válida');
  const hours = Math.min(12, Math.max(0.5, Number(body.hours_per_day) || 3));
  const includeMath = body.include_math === false ? 0 : 1;
  const old = await db.prepare('SELECT start_date FROM study_profiles WHERE user_id = ?').get(user.id);
  const today = new Date().toISOString().slice(0, 10);
  const start = body.reset_plan || !old ? today : old.start_date;
  await db.prepare(`INSERT INTO study_profiles (user_id, role, career, exam_date, start_date, hours_per_day, include_math, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(user_id) DO UPDATE SET role = excluded.role, career = excluded.career, exam_date = excluded.exam_date,
      start_date = excluded.start_date, hours_per_day = excluded.hours_per_day, include_math = excluded.include_math, updated_at = excluded.updated_at`)
    .run(user.id, role, career, exam, start, hours, includeMath, now(), now());
  send(res, 200, { ok: true });
});

route('POST', '/api/study/progress', async ({ user, body, res }) => {
  if (!isTopic(body.topic_id)) throw new HttpError(400, 'Tema no válido');
  const level = Math.min(4, Math.max(0, Math.floor(Number(body.level) || 0)));
  await db.prepare(`INSERT INTO study_progress (user_id, topic_id, level_read, updated_at) VALUES (?, ?, ?, ?)
    ON CONFLICT(user_id, topic_id) DO UPDATE SET level_read = MAX(level_read, excluded.level_read), updated_at = excluded.updated_at`)
    .run(user.id, body.topic_id, level, now());
  send(res, 200, { ok: true });
});

route('POST', '/api/study/attempt', async ({ user, body, res }) => {
  const topic = String(body.topic_id || '');
  if (!isTopic(topic)) throw new HttpError(400, 'Tema no válido');
  const score = Number(body.score), total = Number(body.total);
  if (!(total > 0) || !(score >= 0) || score > total) throw new HttpError(400, 'Puntaje no válido');
  const detail = body.detail ? JSON.stringify(body.detail).slice(0, 20000) : null;
  await db.prepare('INSERT INTO quiz_attempts (user_id, topic_id, score, total, detail, created_at) VALUES (?, ?, ?, ?, ?, ?)')
    .run(user.id, topic, score, total, detail, now());
  if (topic !== 'simulacro') {
    const pct = Math.round((score / total) * 100);
    await db.prepare(`INSERT INTO study_progress (user_id, topic_id, best_score, last_score, attempts, completed, updated_at)
      VALUES (?, ?, ?, ?, 1, ?, ?)
      ON CONFLICT(user_id, topic_id) DO UPDATE SET best_score = MAX(COALESCE(best_score, 0), excluded.best_score),
        last_score = excluded.last_score, attempts = attempts + 1, completed = MAX(completed, excluded.completed), updated_at = excluded.updated_at`)
      .run(user.id, topic, pct, pct, pct >= 70 ? 1 : 0, now());
  }
  send(res, 201, { ok: true });
});

// ---------- Juegos: intermediario de IA para "Fragmentos del Alba" ----------
// El juego ya no lleva claves: envía "srv:GRUPO:n" y aquí se cambia por la clave real guardada en ALBA_KEYS (.env).
// Origen de las claves: variable ALBA_KEYS (si existe se copia a la base de datos) o, si no, la tabla app_config de Turso.
let ALBA = {};
try { ALBA = JSON.parse(process.env.ALBA_KEYS || '{}'); } catch { console.error('ALBA_KEYS no es un JSON válido'); }
let albaCargado = 0;
async function sincronizarClavesJuego() {
  try {
    if (Object.keys(ALBA).length) {
      await db.prepare(`INSERT INTO app_config (key, value, updated_at) VALUES ('ALBA_KEYS', ?, ?)
        ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`).run(JSON.stringify(ALBA), now());
    } else {
      const row = await db.prepare("SELECT value FROM app_config WHERE key = 'ALBA_KEYS'").get();
      if (row) ALBA = JSON.parse(row.value);
    }
    albaCargado = now();
  } catch (e) { console.error('No se pudieron cargar las claves del juego:', e.message); }
}
async function clavesJuego() {
  if (!Object.keys(ALBA).length && now() - albaCargado > 60e3) await sincronizarClavesJuego();
  return ALBA;
}
const juegoHits = new Map();
function juegoLimit(userId, kind, max) {
  const id = `${kind}:${userId}`, t = now();
  const list = (juegoHits.get(id) || []).filter(x => t - x < 60e3);
  if (list.length >= max) throw new HttpError(429, 'Demasiadas peticiones del juego. Espera un momento.');
  list.push(t); juegoHits.set(id, list);
}
function claveJuego(k, prov) {
  const m = /^srv:([A-Z]+):(\d+)$/.exec(String(k || ''));
  if (m) {
    const v = (ALBA[m[1]] || [])[Number(m[2])];
    if (!v) throw new HttpError(400, 'Clave del juego no configurada en el servidor');
    return v;
  }
  // Claves propias que el jugador pegó en el menú del juego (se usan solo para su petición).
  if (prov === 'groq' && /^gsk_[A-Za-z0-9]{20,}$/.test(k)) return k;
  if (prov === 'gemini' && /^(AIza[0-9A-Za-z_-]{30,}|AQ\.[A-Za-z0-9_.-]{20,})$/.test(k)) return k;
  throw new HttpError(400, 'Clave no válida');
}
async function reenviar(res, r) {
  const text = await r.text();
  const headers = { 'Content-Type': r.headers.get('content-type') || 'application/json; charset=utf-8' };
  const ra = r.headers.get('retry-after'); if (ra) headers['Retry-After'] = ra;
  res.writeHead(r.status, headers); res.end(text);
}

route('POST', '/api/juego/ia', async ({ user, body, res }) => {
  juegoLimit(user.id, 'ia', 60);
  const prov = body.prov, model = String(body.model || '');
  if (!['groq', 'gemini'].includes(prov) || !/^[a-z0-9./_-]{3,60}$/i.test(model)) throw new HttpError(400, 'Petición no válida');
  if (JSON.stringify(body.payload || {}).length > 200000) throw new HttpError(413, 'Petición demasiado grande');
  await clavesJuego();
  const key = claveJuego(body.key, prov);
  const ac = new AbortController(), to = setTimeout(() => ac.abort(), 45000);
  try {
    const r = prov === 'groq'
      ? await fetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', signal: ac.signal,
          headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key }, body: JSON.stringify({ ...body.payload, model }) })
      : await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, { method: 'POST', signal: ac.signal,
          headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(body.payload || {}) });
    await reenviar(res, r);
  } catch (e) {
    if (e instanceof HttpError) throw e;
    throw new HttpError(502, e.name === 'AbortError' ? 'La IA tardó demasiado' : 'No se pudo conectar con la IA');
  } finally { clearTimeout(to); }
});

async function hojaJuego(req, res, user, body, query) {
  juegoLimit(user.id, 'sheet', 40);
  await clavesJuego();
  if (!ALBA.SHEET) throw new HttpError(503, 'La hoja del juego no está configurada');
  const url = new URL(ALBA.SHEET);
  for (const [k, v] of query) url.searchParams.set(k, v);
  const ac = new AbortController(), to = setTimeout(() => ac.abort(), 30000);
  try {
    const r = req.method === 'GET'
      ? await fetch(url, { signal: ac.signal, redirect: 'follow' })
      : await fetch(url, { method: 'POST', signal: ac.signal, redirect: 'follow', headers: { 'content-type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
    await reenviar(res, r);
  } catch (e) { throw new HttpError(502, 'No se pudo conectar con la hoja del juego'); }
  finally { clearTimeout(to); }
}
route('GET', '/api/juego/sheet', ({ req, res, user, body, query }) => hojaJuego(req, res, user, body, query));
route('POST', '/api/juego/sheet', ({ req, res, user, body, query }) => hojaJuego(req, res, user, body, query));

// ---------- Secretos de la app (Gemini): .env → se copian a Turso; en Render se leen de Turso ----------
const SECRETOS = { GEMINI_API_KEY: process.env.GEMINI_API_KEY || '', BOT_GEMINI_KEYS: process.env.BOT_GEMINI_KEYS || '',
  EDU_GEMINI_KEYS: process.env.EDU_GEMINI_KEYS || '', SCI_GEMINI_KEYS: process.env.SCI_GEMINI_KEYS || '' };
async function sincronizarSecretos() {
  for (const name of Object.keys(SECRETOS)) {
    try {
      if (SECRETOS[name]) await db.prepare(`INSERT INTO app_config (key, value, updated_at) VALUES (?, ?, ?)
        ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`).run(name, SECRETOS[name], now());
      else { const row = await db.prepare('SELECT value FROM app_config WHERE key = ?').get(name); if (row) SECRETOS[name] = row.value; }
    } catch (e) { console.error('No se pudo sincronizar', name, e.message); }
  }
}

// ---------- Gemini ----------
const GEMINI_MODELS = ['gemini-flash-latest', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];
let busquedaGeminiHasta = 0; // si la búsqueda de Google da 429 (plan gratuito), se desactiva un tiempo
async function gemini({ system, contents, search = false, max = 1400, temperature = 0.7, models = GEMINI_MODELS, timeout = 30000, key: claveFija }) {
  if (!claveFija && !SECRETOS.GEMINI_API_KEY) await sincronizarSecretos();
  const key = claveFija || SECRETOS.GEMINI_API_KEY;
  if (!key) throw new HttpError(503, 'El asistente IA no está configurado en el servidor');
  let lastErr;
  for (const model of models) {
    const modos = search && now() > busquedaGeminiHasta ? [true, false] : [false];
    for (const conBusqueda of modos) {
      const body = { contents, generationConfig: { temperature, maxOutputTokens: max } };
      if (system) body.systemInstruction = { parts: [{ text: system }] };
      if (conBusqueda) body.tools = [{ google_search: {} }];
      const ac = new AbortController(), to = setTimeout(() => ac.abort(), timeout);
      try {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
          method: 'POST', signal: ac.signal, headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(body) });
        const j = await r.json().catch(() => ({}));
        if (r.ok) {
          const c = j.candidates?.[0];
          const text = (c?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('').trim();
          if (!text) { lastErr = new Error('respuesta vacía'); continue; }
          const sources = (c?.groundingMetadata?.groundingChunks || []).map(g => g.web).filter(Boolean).map(w => ({ title: w.title, url: w.uri }));
          return { text, sources, model, searched: conBusqueda };
        }
        if (conBusqueda && r.status === 429) { busquedaGeminiHasta = now() + 6 * 3600e3; continue; }
        lastErr = new Error(`Gemini ${r.status}: ${(j.error?.message || '').slice(0, 120)}`);
        break; // probar el siguiente modelo
      } catch (e) { lastErr = e.name === 'AbortError' ? new Error('Gemini tardó demasiado') : e; break; }
      finally { clearTimeout(to); }
    }
  }
  throw new HttpError(502, 'La IA no está disponible ahora mismo. ' + (lastErr?.message || ''));
}

// ---------- Noticias en tiempo real (Google Noticias, Ecuador) ----------
const noticiasCache = new Map();
const desentidad = s => s.replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
async function noticias(q, n = 8) {
  const url = q ? `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=es-419&gl=EC&ceid=EC:es-419`
                : 'https://news.google.com/rss?hl=es-419&gl=EC&ceid=EC:es-419';
  const hit = noticiasCache.get(url);
  if (hit && now() - hit.t < 10 * 60e3) return hit.items.slice(0, n);
  try {
    const ac = new AbortController(), to = setTimeout(() => ac.abort(), 12000);
    const xml = await fetch(url, { signal: ac.signal, headers: { 'user-agent': 'Mozilla/5.0 (Ondas)' } }).then(r => r.text()).finally(() => clearTimeout(to));
    const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(m => {
      const x = m[1], get = tag => desentidad((new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`).exec(x) || [])[1] || '').trim();
      const fuente = get('source');
      return { title: get('title').replace(new RegExp(`\\s+-\\s+${fuente.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`), ''), url: get('link'), source: fuente, date: get('pubDate') };
    }).filter(i => i.title && i.url);
    noticiasCache.set(url, { t: now(), items });
    return items.slice(0, n);
  } catch { return hit ? hit.items.slice(0, n) : []; }
}

// ---------- Música ----------
const MAX_SONG = 25 * 1024 * 1024, CHUNK = 1024 * 1024;
const GENEROS = ['Pop', 'Rock', 'Reguetón', 'Trap', 'Hip hop / Rap', 'Salsa', 'Bachata', 'Merengue', 'Cumbia', 'Vallenato', 'Pasillo',
  'Música andina', 'Balada', 'Bolero', 'Electrónica', 'Jazz', 'Blues', 'Clásica', 'Indie', 'Metal', 'Reggae', 'Country', 'R&B / Soul', 'Banda sonora', 'Podcast / Voz', 'Otro'];
function readRaw(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = []; let size = 0;
    req.on('data', c => { size += c.length; if (size > limit) { reject(new HttpError(413, 'El archivo supera los 25 MB')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}
function tipoAudio(b) {
  if (b.length < 16) return null;
  if (b.slice(0, 3).toString('latin1') === 'ID3') return 'audio/mpeg';
  if (b[0] === 0xff && (b[1] & 0xe0) === 0xe0) return 'audio/mpeg';
  if (b.slice(4, 8).toString('latin1') === 'ftyp') return 'audio/mp4';
  if (b.slice(0, 4).toString('latin1') === 'OggS') return 'audio/ogg';
  if (b.slice(0, 4).toString('latin1') === 'RIFF' && b.slice(8, 12).toString('latin1') === 'WAVE') return 'audio/wav';
  return null;
}
const SONG_SELECT = `SELECT s.id, s.title, s.artist, s.album, s.genre, s.genre_source, s.cover, s.duration, s.size, s.plays, s.created_at, s.user_id,
  u.username, u.name FROM songs s JOIN users u ON u.id = s.user_id`;
const shapeSong = s => ({ id: s.id, title: s.title, artist: s.artist, album: s.album, genre: s.genre, genre_source: s.genre_source, cover: s.cover,
  duration: s.duration, size: s.size, plays: s.plays, created_at: s.created_at, uploader: { id: s.user_id, username: s.username, name: s.name } });

const clasificando = new Map(); // id → momento del último intento
async function clasificarGenero(id, title, artist, album) {
  if (now() - (clasificando.get(id) || 0) < 60e3) return;
  clasificando.set(id, now());
  try {
    const { text } = await gemini({
      system: 'Eres un experto en música. Respondes con UNA sola etiqueta de la lista, sin nada más.',
      contents: [{ role: 'user', parts: [{ text: `Canción: "${title}"${artist ? ` de ${artist}` : ''}${album ? ` (álbum: ${album})` : ''}.\nElige su género principal de esta lista exacta: ${GENEROS.join(' | ')}.` }] }],
      max: 600, temperature: 0.2, timeout: 20000, models: ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-flash-latest'] });
    const g = GENEROS.find(x => text.toLowerCase().includes(x.toLowerCase())) || 'Otro';
    await db.prepare("UPDATE songs SET genre = ?, genre_source = 'ia' WHERE id = ? AND genre = ''").run(g, id);
  } catch (e) { console.warn('No se pudo clasificar el género:', e.message); }
}

route('POST', '/api/music', async ({ req, user, query, res }) => {
  juegoLimit(user.id, 'upload', 10);
  const title = cleanText(query.get('title'), 120);
  if (!title) throw new HttpError(400, 'Escribe el nombre de la canción');
  const artist = cleanText(query.get('artist'), 120), album = cleanText(query.get('album'), 120);
  let genre = cleanText(query.get('genre'), 40); if (genre && !GENEROS.includes(genre)) genre = '';
  const duration = Math.max(0, Math.min(36000, Number(query.get('duration')) || 0));
  const buf = await readRaw(req, MAX_SONG);
  const mime = tipoAudio(buf);
  if (!mime) throw new HttpError(400, 'El archivo no parece ser música (MP3, M4A, OGG o WAV)');
  const n = Math.ceil(buf.length / CHUNK);
  const r = await db.prepare(`INSERT INTO songs (user_id, title, artist, album, genre, genre_source, duration, size, mime, chunks, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(user.id, title, artist, album, genre, genre ? 'usuario' : '', duration, buf.length, mime, n, now());
  const id = r.lastInsertRowid;
  try {
    for (let i = 0; i < n; i++) await db.prepare('INSERT INTO song_chunks (song_id, idx, data) VALUES (?, ?, ?)').run(id, i, buf.subarray(i * CHUNK, (i + 1) * CHUNK));
  } catch (e) {
    await client.batch([{ sql: 'DELETE FROM song_chunks WHERE song_id = ?', args: [id] }, { sql: 'DELETE FROM songs WHERE id = ?', args: [id] }], 'write');
    throw new HttpError(500, 'No se pudo guardar el audio');
  }
  if (!genre) clasificarGenero(id, title, artist, album); // en segundo plano
  send(res, 201, { song: shapeSong(await db.prepare(`${SONG_SELECT} WHERE s.id = ?`).get(id)) });
}, { raw: true });

route('PUT', '/api/music/:id', async ({ user, params, body, res }) => {
  const s = await db.prepare('SELECT * FROM songs WHERE id = ?').get(Number(params.id));
  if (!s) throw new HttpError(404, 'Canción no encontrada');
  if (s.user_id !== user.id) throw new HttpError(403, 'Solo quien subió la canción puede editarla');
  const title = body.title !== undefined ? cleanText(body.title, 120) : s.title;
  if (!title) throw new HttpError(400, 'El nombre no puede quedar vacío');
  const artist = body.artist !== undefined ? cleanText(body.artist, 120) : s.artist;
  const album = body.album !== undefined ? cleanText(body.album, 120) : s.album;
  let genre = s.genre, gsrc = s.genre_source;
  if (body.genre !== undefined) { const g = cleanText(body.genre, 40); if (g && GENEROS.includes(g)) { genre = g; gsrc = 'usuario'; } }
  let cover = s.cover;
  if (body.cover === null) { await deleteImage(s.cover); cover = null; }
  else if (typeof body.cover === 'string' && body.cover.startsWith('data:')) { const nuevo = await saveDataUrl(body.cover); await deleteImage(s.cover); cover = nuevo; }
  await db.prepare('UPDATE songs SET title = ?, artist = ?, album = ?, genre = ?, genre_source = ?, cover = ? WHERE id = ?').run(title, artist, album, genre, gsrc, cover, s.id);
  send(res, 200, { song: shapeSong(await db.prepare(`${SONG_SELECT} WHERE s.id = ?`).get(s.id)) });
});

route('GET', '/api/music', async ({ user, query, res }) => {
  const conds = [], args = [];
  if (query.get('scope') === 'mine') { conds.push('s.user_id = ?'); args.push(user.id); }
  const genre = cleanText(query.get('genre'), 40); if (genre) { conds.push('s.genre = ?'); args.push(genre); }
  const q = cleanText(query.get('q'), 80); if (q) { conds.push('(s.title LIKE ? OR s.artist LIKE ? OR s.album LIKE ?)'); args.push(`%${q}%`, `%${q}%`, `%${q}%`); }
  const order = query.get('sort') === 'plays' ? 's.plays DESC, s.id DESC' : 's.id DESC';
  const rows = await db.prepare(`${SONG_SELECT} ${conds.length ? 'WHERE ' + conds.join(' AND ') : ''} ORDER BY ${order} LIMIT 200`).all(...args);
  // Reintenta en segundo plano el género de las canciones que se quedaron sin clasificar.
  rows.filter(s => !s.genre).slice(0, 3).forEach(s => clasificarGenero(s.id, s.title, s.artist, s.album));
  send(res, 200, { songs: rows.map(shapeSong), genres: GENEROS });
});

route('GET', '/api/music/:id/audio', async ({ req, params, res }) => {
  const s = await db.prepare('SELECT id, size, mime, chunks FROM songs WHERE id = ?').get(Number(params.id));
  if (!s) throw new HttpError(404, 'Canción no encontrada');
  const total = s.size;
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
  const base = { 'Content-Type': s.mime, 'Accept-Ranges': 'bytes', 'Cache-Control': 'private, max-age=86400' };
  if (!m) {
    res.writeHead(200, { ...base, 'Content-Length': total });
    for (let i = 0; i < s.chunks; i++) {
      const c = await db.prepare('SELECT data FROM song_chunks WHERE song_id = ? AND idx = ?').get(s.id, i);
      if (!c) break;
      if (!res.write(Buffer.from(c.data))) await new Promise(r => res.once('drain', r));
    }
    return res.end();
  }
  let start = m[1] === '' ? Math.max(0, total - Number(m[2] || 0)) : Number(m[1]);
  let end = m[1] !== '' && m[2] !== '' ? Math.min(Number(m[2]), total - 1) : total - 1;
  if (start >= total || start > end) { res.writeHead(416, { 'Content-Range': `bytes */${total}` }); return res.end(); }
  end = Math.min(end, start + 2 * CHUNK - 1); // máximo 2 MB por respuesta
  const c0 = Math.floor(start / CHUNK), c1 = Math.floor(end / CHUNK);
  const rows = await db.prepare('SELECT data FROM song_chunks WHERE song_id = ? AND idx BETWEEN ? AND ? ORDER BY idx').all(s.id, c0, c1);
  const buf = Buffer.concat(rows.map(r => Buffer.from(r.data))).subarray(start - c0 * CHUNK, end - c0 * CHUNK + 1);
  res.writeHead(206, { ...base, 'Content-Length': buf.length, 'Content-Range': `bytes ${start}-${start + buf.length - 1}/${total}` });
  res.end(buf);
});

route('POST', '/api/music/:id/play', async ({ params, res }) => {
  await db.prepare('UPDATE songs SET plays = plays + 1 WHERE id = ?').run(Number(params.id));
  send(res, 200, { ok: true });
});

route('DELETE', '/api/music/:id', async ({ user, params, res }) => {
  const s = await db.prepare('SELECT * FROM songs WHERE id = ?').get(Number(params.id));
  if (!s) throw new HttpError(404, 'Canción no encontrada');
  if (s.user_id !== user.id) throw new HttpError(403, 'Solo quien subió la canción puede borrarla');
  await client.batch([{ sql: 'DELETE FROM song_chunks WHERE song_id = ?', args: [s.id] }, { sql: 'DELETE FROM songs WHERE id = ?', args: [s.id] }], 'write');
  await deleteImage(s.cover);
  send(res, 200, { ok: true });
});

// ---------- Asistente IA (Onda IA) ----------
const fechaEc = () => new Date().toLocaleString('es-EC', { timeZone: 'America/Guayaquil', dateStyle: 'full', timeStyle: 'short' });
const hace = ts => { const m = Math.round((now() - ts) / 60000); return m < 60 ? `hace ${m} min` : m < 1440 ? `hace ${Math.round(m / 60)} h` : `hace ${Math.round(m / 1440)} d`; };
async function contextoApp(user) {
  const [perfil, posts, songs, misSongs, notif, msgs, study, prog, sim, tags] = await Promise.all([
    publicUser(user),
    db.prepare(`SELECT p.content, p.created_at, u.username, (SELECT COUNT(*) FROM likes WHERE post_id = p.id) AS likes,
      (SELECT COUNT(*) FROM comments WHERE post_id = p.id) AS comments FROM posts p JOIN users u ON u.id = p.user_id ORDER BY p.id DESC LIMIT 15`).all(),
    db.prepare('SELECT s.title, s.artist, s.genre, s.plays, u.username FROM songs s JOIN users u ON u.id = s.user_id ORDER BY s.plays DESC, s.id DESC LIMIT 15').all(),
    db.prepare('SELECT COUNT(*) AS n FROM songs WHERE user_id = ?').get(user.id),
    db.prepare('SELECT COUNT(*) AS n FROM notifications WHERE user_id = ? AND is_read = 0').get(user.id),
    db.prepare('SELECT COUNT(*) AS n FROM messages WHERE receiver_id = ? AND is_read = 0').get(user.id),
    db.prepare('SELECT career, exam_date, hours_per_day FROM study_profiles WHERE user_id = ?').get(user.id),
    db.prepare('SELECT COUNT(*) AS temas, SUM(completed) AS aprobados, ROUND(AVG(best_score)) AS promedio FROM study_progress WHERE user_id = ? AND attempts > 0').get(user.id),
    db.prepare("SELECT score, created_at FROM quiz_attempts WHERE user_id = ? AND topic_id = 'simulacro' ORDER BY id DESC LIMIT 1").get(user.id),
    db.prepare('SELECT content FROM posts ORDER BY id DESC LIMIT 300').all(),
  ]);
  const cuenta = {};
  for (const r of tags) for (const t of new Set((r.content.match(/#[\p{L}\p{N}_]+/gu) || []).map(x => x.toLowerCase()))) cuenta[t] = (cuenta[t] || 0) + 1;
  const trending = Object.entries(cuenta).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([t, n]) => `${t} (${n})`).join(', ');
  return [
    `FECHA Y HORA ACTUAL (Ecuador): ${fechaEc()}`,
    `USUARIO CON EL QUE HABLAS: ${perfil.name} (@${perfil.username}). Bio: ${perfil.bio || '—'}. Publicaciones: ${perfil.stats.posts}, seguidores: ${perfil.stats.followers}, siguiendo: ${perfil.stats.following}. Notificaciones sin leer: ${notif.n}. Mensajes sin leer: ${msgs.n}.`,
    study ? `ESTUDIO: prepara el ingreso a ${study.career} en la ULEAM; examen: ${study.exam_date || 'sin fecha'}; ${study.hours_per_day} h/día. Temas con cuestionario: ${prog?.temas || 0}, aprobados: ${prog?.aprobados || 0}, promedio de mejores notas: ${prog?.promedio ?? '—'}%. Último simulacro: ${sim ? Math.round(sim.score) + '/1000, ' + hace(sim.created_at) : 'ninguno'}.` : 'ESTUDIO: aún no creó su perfil de estudio (sección Estudiar).',
    `TENDENCIAS EN ONDAS: ${trending || 'ninguna'}`,
    `ÚLTIMAS PUBLICACIONES EN ONDAS:\n${posts.map(p => `- @${p.username} (${hace(p.created_at)}, ${p.likes} me gusta, ${p.comments} comentarios): ${p.content.slice(0, 200).replace(/\n/g, ' ')}`).join('\n') || '(ninguna)'}`,
    `MÚSICA EN ONDAS (más escuchadas): ${songs.map(s => `"${s.title}"${s.artist ? ' de ' + s.artist : ''} [${s.genre || 'sin género'}, ${s.plays} reproducciones, subida por @${s.username}]`).join('; ') || 'todavía no hay canciones'}. Canciones subidas por este usuario: ${misSongs.n}.`,
  ].join('\n\n');
}
const SISTEMA_IA = `Eres "Onda IA", el asistente inteligente de la red social Ondas (como Meta AI en Facebook). Respondes siempre en español, de forma clara, cercana y útil.
Qué es Ondas: red social con Inicio (publicaciones de quienes sigues y "Para ti"), Explorar, Notificaciones, Mensajes, Guardados, Perfil, Estudiar (simulador para el examen de ingreso a la ULEAM: temario oficial, 4 niveles por tema, cuestionarios, cronograma, simulacro de 80 preguntas, biblioteca y preguntas de exámenes oficiales), Juegos (Fragmentos del Alba) y Música (subir y escuchar MP3 con portada, artista y género).
Reglas:
- Usa el CONTEXTO DE LA APP (datos en tiempo real) para responder sobre Ondas, el usuario, publicaciones, tendencias, música y su progreso de estudio. No inventes datos de la app que no estén en el contexto.
- Para noticias y hechos actuales usa las NOTICIAS RECIENTES proporcionadas (y la búsqueda si está disponible). Menciona la fuente y la fecha. Si no tienes información suficiente o reciente, dilo con honestidad.
- Política y elecciones: da información verificada, equilibrada y neutral (fechas, candidatos, cómo votar, resultados oficiales). No recomiendes por quién votar ni des opiniones partidistas. Remite al CNE para información oficial en Ecuador.
- Salud, medicina, derecho o finanzas: orienta con información general y recomienda consultar a un profesional cuando corresponda.
- Puedes asesorar en cualquier tema: estudios, tareas, programación, escritura, emociones (con empatía; ante una crisis, sugiere buscar ayuda profesional o llamar al 911 en Ecuador).
- Formato: respuestas breves por defecto; usa listas con guiones y **negritas** cuando ayuden.`;

route('GET', '/api/ai', async ({ user, res }) => {
  const rows = await db.prepare('SELECT id, role, content, sources, created_at FROM ai_messages WHERE user_id = ? ORDER BY id DESC LIMIT 60').all(user.id);
  send(res, 200, { messages: rows.reverse().map(r => ({ ...r, sources: r.sources ? JSON.parse(r.sources) : [] })) });
});

route('POST', '/api/ai', async ({ user, body, res }) => {
  juegoLimit(user.id, 'ai', 12);
  const message = cleanText(body.message, 2000);
  if (!message) throw new HttpError(400, 'Escribe un mensaje');
  await db.prepare('INSERT INTO ai_messages (user_id, role, content, created_at) VALUES (?, ?, ?, ?)').run(user.id, 'user', message, now());
  const historial = (await db.prepare('SELECT role, content FROM ai_messages WHERE user_id = ? ORDER BY id DESC LIMIT 14').all(user.id)).reverse();
  // Palabras clave de la pregunta (sin palabras vacías) para buscar noticias relacionadas.
  const VACIAS = new Set('el la los las un una unos unas de del al a en y o que qué cual cuál cuales cuáles como cómo para por con sin sobre me mi mis tu tus su sus es son hay dime dame quiero puedes podrías hoy ahora noticias noticia importantes importante últimas ultimas recientes se lo le les esto esta este eso más mas muy cuáles 3 tres dos cinco'.split(' '));
  const claves = message.toLowerCase().replace(/[¿?¡!.,;:()"']/g, ' ').split(/\s+/).filter(w => w.length > 2 && !VACIAS.has(w)).slice(0, 7).join(' ');
  const [ctx, portada, busqueda] = await Promise.all([contextoApp(user), noticias('Ecuador', 7), claves ? noticias(claves, 6) : []]);
  const vistos = new Set(), lista = [...busqueda, ...portada].filter(n => !vistos.has(n.url) && vistos.add(n.url));
  const bloqueNoticias = lista.map((n, i) => `[${i + 1}] ${n.title} — ${n.source} (${n.date ? new Date(n.date).toLocaleDateString('es-EC', { timeZone: 'America/Guayaquil' }) : 's/f'})`).join('\n');
  const contents = historial.map(m => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.content }] }));
  const system = `${SISTEMA_IA}\n\n=== CONTEXTO DE LA APP (tiempo real) ===\n${ctx}\n\n=== NOTICIAS RECIENTES (Google Noticias, Ecuador) ===\n${bloqueNoticias || '(no disponibles ahora)'}\nCuando uses una noticia, cítala con su número entre corchetes, por ejemplo [2].`;
  const r = await gemini({ system, contents, search: true, timeout: 20000, models: ['gemini-flash-latest', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'] });
  const citadas = [...new Set([...r.text.matchAll(/\[(\d{1,2}(?:\s*[,y]\s*\d{1,2})*)\]/g)].flatMap(m => m[1].split(/\s*[,y]\s*/).map(Number)))]
    .filter(i => i >= 1 && i <= lista.length).sort((a, b) => a - b);
  const sources = r.sources.length ? r.sources : citadas.map(i => ({ n: i, title: lista[i - 1].title, url: lista[i - 1].url, source: lista[i - 1].source }));
  const ins = await db.prepare('INSERT INTO ai_messages (user_id, role, content, sources, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(user.id, 'assistant', r.text, JSON.stringify(sources), now());
  send(res, 200, { message: { id: ins.lastInsertRowid, role: 'assistant', content: r.text, sources, created_at: now() } });
});

route('DELETE', '/api/ai', async ({ user, res }) => {
  await db.prepare('DELETE FROM ai_messages WHERE user_id = ?').run(user.id);
  send(res, 200, { ok: true });
});

// ---------- Llamadas y videollamadas (señalización WebRTC por Server-Sent Events) ----------
// El audio y el video viajan directo entre los navegadores (WebRTC); el servidor solo pasa los mensajes de conexión.
const rtcClientes = new Map(); // userId → Set(res)
// Lo enviado en el último minuto se guarda: un teléfono que se reconecta, o un juego que aún estaba cargando, lo recibe al llegar.
const RTC_GUARDA = 60e3, rtcCola = new Map(), rtcVisto = new Map(); // userId → [{ id, t, ev, n }] · userId → última vez conectado
let rtcId = 0;
const rtcCerca = u => rtcClientes.has(u) || now() - (rtcVisto.get(u) || 0) < 90e3; // conectado, o acaba de irse y puede volver
const rtcSSE = m => `id: ${m.id}\ndata: ${JSON.stringify(m.ev)}\n\n`;
const rtcInvita = ev => ev.type === 'offer' || (ev.type === 'juego' && ev.data?.k === 'invita');
function rtcEnviar(userId, ev) {
  if (!rtcCerca(userId)) return 0;
  const t = now(), m = { id: rtcId = Math.max(rtcId + 1, t), t, ev, n: JSON.stringify(ev).length }, set = rtcClientes.get(userId);
  const cola = (rtcCola.get(userId) || []).filter(x => t - x.t < RTC_GUARDA).slice(-199); cola.push(m);
  let total = 0; for (const x of cola) total += x.n; while (total > 200e3) total -= cola.shift().n; // tope de memoria por persona
  rtcCola.set(userId, cola);
  if (!set) return 0;
  for (const r of set) { try { r.write(rtcSSE(m)); } catch {} }
  return set.size;
}
// Una invitación contestada o cancelada ya no se vuelve a entregar.
function rtcOlvida(userId, callId) { const c = rtcCola.get(userId); if (c) rtcCola.set(userId, c.filter(x => x.ev.callId !== callId)); }
function rtcPendientes(userId, desde) {
  const t = now(), cola = (rtcCola.get(userId) || []).filter(x => t - x.t < RTC_GUARDA);
  if (desde) return cola.filter(x => x.id > desde);
  const vivas = new Set(cola.filter(x => rtcInvita(x.ev)).map(x => x.ev.callId));
  return cola.filter(x => vivas.has(x.ev.callId));
}
setInterval(() => {
  const t = now();
  for (const [u, c] of rtcCola) if (!c.length || t - c[c.length - 1].t > RTC_GUARDA) rtcCola.delete(u);
  for (const [u, x] of rtcVisto) if (t - x > 5 * 60e3) rtcVisto.delete(u);
}, 60e3).unref();
async function sonContactos(a, b) {
  const r = await db.prepare(`SELECT
    EXISTS(SELECT 1 FROM follows WHERE (follower_id = ? AND following_id = ?) OR (follower_id = ? AND following_id = ?)) AS f,
    EXISTS(SELECT 1 FROM messages WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)) AS m`).get(a, b, b, a, a, b, b, a);
  return !!(r.f || r.m);
}
route('GET', '/api/rtc/events', async ({ req, user, query, res }) => {
  res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache, no-transform', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
  res.write('retry: 3000\n\n');
  for (const m of rtcPendientes(user.id, Number(req.headers['last-event-id'] || query.get('desde')) || 0)) res.write(rtcSSE(m));
  if (!rtcClientes.has(user.id)) rtcClientes.set(user.id, new Set());
  rtcClientes.get(user.id).add(res); rtcVisto.set(user.id, now());
  // El latido llega a la página como evento: si deja de oírlo, sabe que su conexión murió y abre otra (pasa al bloquear el teléfono).
  const latido = setInterval(() => { try { res.write('event: latido\ndata: 1\n\n'); } catch {} }, 10000);
  req.on('close', () => { clearInterval(latido); rtcVisto.set(user.id, now()); const s = rtcClientes.get(user.id); if (s) { s.delete(res); if (!s.size) rtcClientes.delete(user.id); } });
});
route('POST', '/api/rtc/signal', async ({ user, body, res }) => {
  const to = Number(body.to), type = String(body.type || ''), reto = type === 'juego' && body.data?.k === 'invita';
  if (!['offer', 'answer', 'ice', 'hangup', 'reject', 'busy', 'ringing', 'juego'].includes(type)) throw new HttpError(400, 'Señal no válida');
  if (!to || to === user.id) throw new HttpError(400, 'Destino no válido');
  if (type === 'offer' || reto) {
    juegoLimit(user.id, 'llamadas', 10);
    if (!(await sonContactos(user.id, to))) throw new HttpError(403, 'Solo puedes llamar a tus contactos (personas que sigues, que te siguen o con quienes conversaste)');
  }
  if (JSON.stringify(body.data || '').length > 20000) throw new HttpError(413, 'Señal demasiado grande');
  const callId = String(body.callId || '').slice(0, 40), k = body.data?.k;
  if ((type === 'offer' || reto) && !rtcCerca(to)) throw new HttpError(409, 'Esta persona no está conectada a Ondas en este momento');
  if (['answer', 'reject', 'busy', 'hangup'].includes(type) || (type === 'juego' && ['acepta', 'rechaza', 'ocupado', 'cancela'].includes(k))) rtcOlvida(user.id, callId);
  if (type === 'hangup' || (type === 'juego' && k === 'cancela')) rtcOlvida(to, callId);
  const n = rtcEnviar(to, { type, callId, video: !!body.video, data: body.data ?? null,
    from: { id: user.id, username: user.username, name: user.name, avatar: user.avatar } });
  send(res, 200, { delivered: n });
});

// ---------- Relevo: cuando las dos redes no dejan la conexión directa, el partido y la voz pasan por aquí ----------
// Cada sala es de dos personas que son contactos; el servidor solo reenvía, no guarda nada. Los avisos propios empiezan por «!».
const relevo = new WebSocketServer({ noServer: true, maxPayload: 32 * 1024, perMessageDeflate: false }), salas = new Map(); // sala → Map(userId → ws)
async function abrirRelevo(req, socket, head) {
  const niega = c => { socket.end(`HTTP/1.1 ${c}\r\nConnection: close\r\nContent-Length: 0\r\n\r\n`); };
  socket.on('error', () => socket.destroy());
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname !== '/api/rtc/relevo') return niega('404 Not Found');
    let origen = ''; try { origen = new URL(req.headers.origin).host; } catch {}
    if (!origen || origen !== req.headers.host) return niega('403 Forbidden');
    const user = await currentUser(req); if (!user) return niega('401 Unauthorized');
    const con = Number(url.searchParams.get('con')), id = url.searchParams.get('id') || '';
    if (!con || con === user.id || !/^[a-z0-9]{6,40}$/.test(id)) return niega('400 Bad Request');
    if (!(await sonContactos(user.id, con))) return niega('403 Forbidden');
    if ([...salas.values()].filter(s => s.has(user.id)).length >= 3) return niega('429 Too Many Requests');
    relevo.handleUpgrade(req, socket, head, ws => unirRelevo(ws, [user.id, con].sort((a, b) => a - b).join('-') + ':' + id, user.id, con));
  } catch (e) { console.error('relevo:', e.message); niega('500 Internal Server Error'); }
}
function unirRelevo(ws, clave, yo, con) {
  const sala = salas.get(clave) || new Map(); salas.set(clave, sala);
  const previo = sala.get(yo); sala.set(yo, ws); if (previo) previo.close(4000, 'reemplazada');
  const avisa = (w, t) => { if (w && w.readyState === 1) w.send(t); };
  let t0 = now(), cuenta = 0, bytes = 0; ws.vivo = true;
  ws.on('pong', () => { ws.vivo = true; }); ws.on('error', () => {});
  ws.on('message', (d, binario) => {
    const t = now(); if (t - t0 > 1000) { t0 = t; cuenta = bytes = 0; }
    if (++cuenta > 250 || (bytes += d.length) > 160 * 1024) return; // nadie necesita tanto para un partido
    const otro = sala.get(con); if (!otro || otro.readyState !== 1 || (!binario && d[0] === 33)) return;
    if (binario && otro.bufferedAmount > 48 * 1024) return; // si va atrasado, mejor saltar posiciones viejas que acumularlas
    otro.send(d, { binary: binario });
  });
  ws.on('close', () => { if (sala.get(yo) !== ws) return; sala.delete(yo); if (sala.size) avisa(sala.get(con), '!solo'); else salas.delete(clave); });
  const listo = sala.get(con)?.readyState === 1; avisa(ws, listo ? '!listo' : '!solo'); if (listo) avisa(sala.get(con), '!listo');
}
setInterval(() => { for (const s of salas.values()) for (const w of s.values()) { if (!w.vivo) { w.terminate(); continue; } w.vivo = false; try { w.ping(); } catch {} } }, 15e3).unref();
// Repetidor cercano propio (carpeta repetidor/, en Cloudflare): hace lo mismo que el relevo de arriba, pero más cerca de los jugadores.
// Ondas decide quién entra: firma un pase de un minuto para una sola sala, sin decir quiénes son. La llave se estrena en cada arranque y no sale de aquí.
const RELEVO_URL = (process.env.RELEVO_URL ?? (process.env.RENDER ? 'wss://ondas-entrada.pages.dev' : '')).replace(/\/+$/, ''), llavePase = crypto.generateKeyPairSync('ed25519'), paseX = llavePase.publicKey.export({ format: 'jwk' }).x, paseKid = paseX.slice(0, 12);
route('GET', '/api/rtc/llave', async ({ res }) => send(res, 200, { kid: paseKid, x: paseX }), { auth: false });
route('GET', '/api/rtc/pase', async ({ user, query, res }) => {
  const con = Number(query.get('con')), id = query.get('id') || ''; res.setHeader('Cache-Control', 'no-store');
  if (!con || con === user.id || !/^[a-z0-9]{6,40}$/.test(id)) throw new HttpError(400, 'Sala no válida');
  if (!RELEVO_URL) return send(res, 200, { url: null });
  if (!(await sonContactos(user.id, con))) throw new HttpError(403, 'Solo puedes jugar con tus contactos');
  const s = crypto.createHash('sha256').update([user.id, con].sort((a, b) => a - b).join('-') + ':' + id).digest('hex').slice(0, 32);
  const c = Buffer.from(JSON.stringify({ k: paseKid, s, l: user.id < con ? 0 : 1, v: now() + 60e3 })).toString('base64url'), f = crypto.sign(null, Buffer.from(c), llavePase.privateKey).toString('base64url');
  send(res, 200, { url: `${RELEVO_URL}/sala?p=${c}.${f}` });
});
// Servidores para conectar a dos personas. Con la clave de un repetidor (Turnix: gratis hasta 10 GB al mes y sin tarjeta; o Cloudflare) se añade uno cercano;
// la clave se queda aquí: a la página solo le llega un permiso personal que caduca. Si falla o se acaba el cupo, se sigue como siempre, pasando por Ondas.
const ICE_BASE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }], iceCache = new Map(); // userId → { t, ice }
const pideRepetidor = () => {
  const e = process.env, pide = (u, clave, cuerpo) => fetch(u, { method: 'POST', headers: { Authorization: 'Bearer ' + clave, 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo), signal: AbortSignal.timeout(4000) });
  if (e.TURNIX_TOKEN) return pide('https://turnix.io/api/v1/credentials/ice', e.TURNIX_TOKEN.trim(), { ttl: 4 * 3600, preferred_region: e.TURNIX_REGION || 'us-east' });
  if (e.CF_TURN_ID && e.CF_TURN_TOKEN) return pide(`https://rtc.live.cloudflare.com/v1/turn/keys/${encodeURIComponent(e.CF_TURN_ID.trim())}/credentials/generate-ice-servers`, e.CF_TURN_TOKEN.trim(), { ttl: 4 * 3600 });
  return null;
};
// Del repetidor solo se toma lo suyo: para la conexión directa se mantienen los servidores de siempre.
// "turns" por UDP casi ningún navegador lo entiende, y una dirección que no entiende puede impedir la conexión entera
const limpiaIce = l => l.map(x => ({ ...x, urls: [].concat(x.urls || []).filter(u => /^turns?:/.test(u) && !/^turns:.*transport=udp/.test(u)) })).filter(x => x.urls.length);
route('GET', '/api/rtc/ice', async ({ user, res }) => {
  let c = iceCache.get(user.id);
  if (!c || now() - c.t > 3600e3) {
    try {
      const r = await pideRepetidor();
      if (r) { const d = r.ok ? await r.json() : null, ice = d && Array.isArray(d.iceServers) ? limpiaIce(d.iceServers) : []; if (ice.length) { c = { t: now(), ice: [...ICE_BASE, ...ice] }; if (iceCache.size > 2000) iceCache.clear(); iceCache.set(user.id, c); } else console.error('repetidor: respuesta', r.status); }
    } catch (e) { console.error('repetidor:', e.message); }
    if (c && now() - c.t > 3 * 3600e3) { iceCache.delete(user.id); c = null; } // el permiso dura cuatro horas: no dar uno a punto de caducar
  }
  res.setHeader('Cache-Control', 'no-store'); send(res, 200, { iceServers: c ? c.ice : ICE_BASE });
});
route('GET', '/api/rtc/online', async ({ query, res }) => {
  const ids = String(query.get('ids') || '').split(',').map(Number).filter(Boolean).slice(0, 100);
  send(res, 200, { online: ids.filter(id => rtcClientes.has(id)) });
});

// ---------- Mundial Ondas: divisiones en línea ----------
// Cada aparato cuenta por su lado cómo acabó el partido; los puntos solo se mueven cuando lo dicho por los dos coincide (o uno se fue). Las reglas están en lib/divisiones.js.
const DIV = require('./lib/divisiones.js');
const fichaDiv = f => { const p = f ? f.puntos : DIV.INICIO; return { puntos: p, div: DIV.division(p), mejor: f ? f.mejor : p, pj: f?.pj || 0, pg: f?.pg || 0, pe: f?.pe || 0, pp: f?.pp || 0, racha: f?.racha || 0, racha_max: f?.racha_max || 0 }; };
const puntosDe = async ids => new Map((await db.prepare(`SELECT * FROM futbol_division WHERE user_id IN (${ids.map(() => '?').join()})`).all(...ids)).map(f => [f.user_id, f]));
const partidoDiv = id => db.prepare('SELECT * FROM futbol_partidos WHERE id = ?').get(id);
// Si ya se puede decidir, apunta el resultado y mueve los puntos. Va todo en una sola operación y solo la primera vez: aunque los dos avisos lleguen a la vez, no se suma doble.
async function cierraPartido(p) {
  let v = p.fin ? null : DIV.veredicto(p, now()); if (!v) return p;
  // se quedó sin internet cuando iba perdiendo: se perdona uno al día («caida:a» o «caida:b»); el siguiente es derrota
  if (v.culpa && await db.prepare("SELECT 1 AS si FROM futbol_partidos WHERE (a = ? AND fin = 'caida:a' OR b = ? AND fin = 'caida:b') AND inicio > ? LIMIT 1").get(p[v.culpa], p[v.culpa], p.inicio - DIV.PERDON)) v = DIV.castiga(v);
  const t = now(), m = await puntosDe([p.a, p.b]), pa = fichaDiv(m.get(p.a)).puntos, pb = fichaDiv(m.get(p.b)).puntos, abierto = '(SELECT fin FROM futbol_partidos WHERE id = ?) IS NULL', l = [], mas = {};
  for (const [k, u, mio, suyo, r] of [['a', p.a, pa, pb, v.r], ['b', p.b, pb, pa, v.r === null ? null : -v.r]]) {
    const cuenta = r !== null && !(v.pronto && r > 0), n = mas[k] = cuenta ? DIV.cambio(mio, suyo, r) : 0; if (!cuenta) continue;
    l.push({ sql: 'INSERT OR IGNORE INTO futbol_division (user_id, puntos, mejor, updated_at) VALUES (?, ?, ?, ?)', args: [u, DIV.INICIO, DIV.INICIO, t] });
    l.push({ sql: `UPDATE futbol_division SET puntos = MAX(0, puntos + ?), mejor = MAX(mejor, puntos + ?), pj = pj + 1, pg = pg + ?, pe = pe + ?, pp = pp + ?,
      racha = CASE WHEN ? THEN racha + 1 ELSE 0 END, racha_max = MAX(racha_max, CASE WHEN ? THEN racha + 1 ELSE 0 END), updated_at = ? WHERE user_id = ? AND ${abierto}`,
      args: [n, n, +(r > 0), +(r === 0), +(r < 0), +(r > 0), +(r > 0), t, u, p.id] });
  }
  l.push({ sql: 'UPDATE futbol_partidos SET fin = ?, r = ?, a_antes = ?, b_antes = ?, a_mas = ?, b_mas = ? WHERE id = ? AND fin IS NULL', args: [v.motivo + (v.culpa ? ':' + v.culpa : v.r !== null && v.pronto ? ':pronto' : ''), v.r, pa, pb, mas.a, mas.b, p.id] });
  await client.batch(l, 'write');
  return partidoDiv(p.id);
}
// Lo que ve cada uno de su partido: si ya contó, cuántos puntos fueron; si no, a quién se espera.
function verPartido(p, k) {
  const o = k === 'a' ? 'b' : 'a'; if (!p.fin) return { cerrado: false, dije: !!p[k + '_dice'], dijo: !!p[o + '_dice'] };
  const [motivo, mas] = p.fin.split(':'), antes = p[k + '_antes'], ahora = antes + p[k + '_mas'];
  return { cerrado: true, motivo, pronto: mas === 'pronto', perdon: mas === k ? 'yo' : mas === o ? 'rival' : '', r: p.r === null ? null : p.r * (k === 'a' ? 1 : -1) || 0, mas: p[k + '_mas'], antes, ahora, div0: DIV.division(antes), div: DIV.division(ahora) };
}
function datosPartido(user, q) {
  const con = Number(q.con), np = Number(q.np), sala = String(q.sala || '');
  if (!Number.isInteger(con) || con < 1 || con === user.id || !/^[a-z0-9]{6,40}$/.test(sala) || !Number.isInteger(np) || np < 1 || np > 9999) throw new HttpError(400, 'Partido no válido');
  const a = Math.min(user.id, con), b = Math.max(user.id, con); return { a, b, con, k: user.id === a ? 'a' : 'b', id: `${a}-${b}:${sala}:${np}` };
}
route('POST', '/api/futbol/partido', async ({ user, body, res }) => {
  juegoLimit(user.id, 'futbol', 90);
  const { a, b, con, k, id } = datosPartido(user, body), que = String(body.que || ''), t = now();
  if (!['abre', 'final', 'abandono', 'caida', 'fuera', 'vuelve'].includes(que)) throw new HttpError(400, 'Aviso no válido');
  let dice = null, fuera = 0;
  if (que === 'final' || que === 'caida' && body.mios !== undefined) { const g = [body.mios, body.suyos].map(Number); if (!g.every(x => Number.isInteger(x) && x >= 0 && x < 100)) throw new HttpError(400, 'Marcador no válido'); if (k === 'b') g.reverse(); dice = que === 'final' ? g.join('-') : `caida:${g.join('-')}${body.sin ? ':sin' : ''}`; }
  else if (que === 'abandono' || que === 'caida') dice = que;
  else if (que !== 'abre') { fuera = Number(body.n); if (!Number.isInteger(fuera) || fuera < 1 || fuera > 99999 || (fuera & 1) !== +(que === 'fuera')) throw new HttpError(400, 'Aviso no válido'); }
  if (!(await partidoDiv(id))) {
    if (!(await sonContactos(user.id, con))) throw new HttpError(403, 'Solo puedes jugar con tus contactos');
    await db.prepare('INSERT OR IGNORE INTO futbol_partidos (id, a, b, inicio) VALUES (?, ?, ?, ?)').run(id, a, b, t);
  }
  // Lo primero que dice cada uno es lo que vale: luego no se puede cambiar. Los avisos de salir y volver van numerados, porque pueden llegar desordenados.
  await db.prepare(`UPDATE futbol_partidos SET ${k}_abre = 1, ${k}_hora = CASE WHEN ${k}_dice IS NULL AND ? IS NOT NULL THEN ? ELSE ${k}_hora END, ${k}_dice = COALESCE(${k}_dice, ?), ${k}_fuera = MAX(${k}_fuera, ?) WHERE id = ? AND fin IS NULL`).run(dice, t, dice, fuera, id);
  send(res, 200, verPartido(await cierraPartido(await partidoDiv(id)), k));
});
route('GET', '/api/futbol/partido', async ({ user, query, res }) => {
  juegoLimit(user.id, 'futbol', 90);
  const { k, id } = datosPartido(user, Object.fromEntries(query)), p = await partidoDiv(id); if (!p) throw new HttpError(404, 'Ese partido no existe');
  send(res, 200, verPartido(await cierraPartido(p), k));
});
route('GET', '/api/futbol/division', async ({ user, query, res }) => {
  const ids = [...new Set(String(query.get('ids') || '').split(',').map(Number).filter(n => Number.isInteger(n) && n > 0))].slice(0, 100);
  // un partido que se quedó a medias puede poder cerrarse ya
  for (const p of await db.prepare('SELECT * FROM futbol_partidos WHERE (a = ? OR b = ?) AND fin IS NULL ORDER BY inicio DESC LIMIT 5').all(user.id, user.id)) await cierraPartido(p);
  const m = await puntosDe([user.id, ...ids]);
  send(res, 200, { divisiones: DIV.DIVISIONES, yo: fichaDiv(m.get(user.id)), otros: Object.fromEntries(ids.map(i => [i, fichaDiv(m.get(i))])) });
});
route('GET', '/api/futbol/tabla', async ({ user, res }) => {
  const l = await db.prepare('SELECT d.*, u.username, u.name, u.avatar FROM futbol_division d JOIN users u ON u.id = d.user_id WHERE d.pj > 0 ORDER BY d.puntos DESC, d.pg DESC, d.pj, d.updated_at LIMIT 30').all();
  const f = (await puntosDe([user.id])).get(user.id), i = l.findIndex(x => x.user_id === user.id);
  const puesto = i >= 0 ? i + 1 : f?.pj ? 1 + (await db.prepare('SELECT COUNT(*) AS n FROM futbol_division WHERE pj > 0 AND puntos > ?').get(f.puntos)).n : 0;
  send(res, 200, { divisiones: DIV.DIVISIONES, yo: fichaDiv(f), puesto, tabla: l.map(x => ({ id: x.user_id, username: x.username, name: x.name, avatar: x.avatar, ...fichaDiv(x) })) });
});

// ---------- Cuenta oficial ONDAS: noticias automáticas con IA ----------
const BOT_USER = 'ondas';
const BOT_INTERVALO = Math.max(1, Number(process.env.BOT_INTERVAL_MIN) || 2) * 60e3;
// Temas y fuentes (feeds RSS de los propios medios, con imagen) en lib/noticias.js.
const FUENTES = require('./lib/noticias.js');
const BOT_TEMAS = FUENTES.TEMAS;
const hashTexto = s => crypto.createHash('sha1').update(String(s).toLowerCase().replace(/[^a-z0-9áéíóúñ]+/gi, ' ').trim()).digest('hex');
let botOcupado = false;
const BOT_BIO = 'Cuenta oficial de Ondas 📰 Noticias de Portoviejo, Manabí y Ecuador (incluida la política local), tecnología, medicina, anime, mundo geek y cultura pop, redactadas automáticamente con IA a partir de medios verificables.';
async function cuentaBot() {
  let u = await db.prepare('SELECT * FROM users WHERE username = ?').get(BOT_USER);
  if (!u) {
    const id = await createUser(BOT_USER, 'ONDAS Noticias', crypto.randomBytes(24).toString('hex'), { bio: BOT_BIO, location: 'Portoviejo, Manabí' });
    await db.prepare('UPDATE users SET avatar = ? WHERE id = ?').run('/favicon.svg', id);
    u = await db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  } else if (u.bio !== BOT_BIO) {
    await db.prepare('UPDATE users SET bio = ? WHERE id = ?').run(BOT_BIO, u.id);
  }
  // Todos siguen a la cuenta oficial para ver sus noticias en "Siguiendo".
  await db.prepare(`INSERT OR IGNORE INTO follows (follower_id, following_id, created_at) SELECT id, ?, ? FROM users WHERE id != ?`).run(u.id, now(), u.id);
  return u;
}
async function botLeer(key) {
  try { return (await db.prepare('SELECT value FROM app_config WHERE key = ?').get(key))?.value; } catch { return null; }
}
async function botGuardar(key, value) {
  await db.prepare(`INSERT INTO app_config (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`).run(key, String(value), now());
}
async function redactarNoticia(tema, n, claves) {
  const prompt = `Redacta una publicación para la cuenta oficial de noticias de la red social ONDAS (Ecuador).
Titular: "${n.title}"
Resumen del medio: "${(n.summary || '').slice(0, 500)}"
Medio: ${n.source}. Fecha: ${n.ts ? new Date(n.ts).toLocaleString('es-EC', { timeZone: 'America/Guayaquil', dateStyle: 'medium', timeStyle: 'short' }) : 'reciente'}.
Sección: ${tema.nombre}.
Reglas:
- Español neutro, tono informativo y cercano, en 2 a 4 frases (máximo 420 caracteres).
- Si la noticia está en inglés, tradúcela al español; deja en su idioma original los títulos de obras y nombres propios.
- Empieza con un emoji relacionado y un titular breve en mayúsculas iniciales, seguido de dos puntos.
- Usa SOLO la información del titular y del resumen. No inventes cifras, nombres, citas, fechas ni detalles que no estén ahí.
- Sin sensacionalismo. No incluyas enlaces ni hashtags (los agrego yo).${tema.sci ? `
- Es la sección de ciencia (${tema.nombre}) para estudiantes de ingeniería, biotecnología y medicina.
- FILTRO: si la noticia NO trata de un avance, descubrimiento, investigación o invento real de ingeniería, biotecnología, medicina o ciencia (por ejemplo: ofertas, descuentos, productos de consumo, arqueología, curiosidades sin estudio detrás, consejos de estilo de vida), responde EXACTAMENTE la palabra DESCARTAR y nada más.
- Si es un estudio, di quién lo hizo y aclara que son resultados de investigación (no recomiendes tratamientos).` : ''}${tema.edu ? `
- Es la sección de educación superior para estudiantes y aspirantes de Ecuador (Manabí) que quieren estudiar en universidades públicas de Ecuador o de Argentina.
- FILTRO: si la noticia NO es útil para un estudiante o aspirante (admisión, examen de acceso, cupos, inscripciones, becas, carreras u oferta académica, calendario académico, requisitos de ingreso, ingreso de extranjeros, logros académicos o investigaciones de la universidad), responde EXACTAMENTE la palabra DESCARTAR y nada más. Descarta deportes, licitaciones, contrataciones, elecciones internas y actos protocolares.` : ''}${tema.politica ? '\n- Es política: sé estrictamente neutral. Atribuye cada afirmación al medio o a quien la dijo, no opines, no califiques a personas ni partidos y no tomes partido.' : '\n- Sin opiniones políticas.'}
Devuelve solo el texto de la publicación.`;
  let err;
  for (const key of claves) {
    try {
      const { text } = await gemini({ key, contents: [{ role: 'user', parts: [{ text: prompt }] }], max: 700, temperature: 0.6, timeout: 25000,
        models: ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-flash-latest'] });
      return text.replace(/https?:\/\/\S+/g, '').replace(/^["“]|["”]$/g, '').trim().slice(0, 600);
    } catch (e) { err = e; }
  }
  throw err || new Error('sin claves');
}
async function botPublicar({ forzar = false } = {}) {
  if (botOcupado) return { ok: false, motivo: 'ocupado' };
  botOcupado = true;
  try {
    if (!SECRETOS.BOT_GEMINI_KEYS) await sincronizarSecretos();
    const lista = s => (s || '').split(',').map(x => x.trim()).filter(Boolean);
    const claves = lista(SECRETOS.BOT_GEMINI_KEYS), clavesEdu = lista(SECRETOS.EDU_GEMINI_KEYS), clavesSci = lista(SECRETOS.SCI_GEMINI_KEYS);
    if (!claves.length && !clavesEdu.length && !clavesSci.length) return { ok: false, motivo: 'sin claves del bot' };
    const ultimo = Number(await botLeer('BOT_LAST_RUN')) || 0;
    if (!forzar && now() - ultimo < BOT_INTERVALO - 15e3) return { ok: false, motivo: 'aún no toca', proximo_en_min: Math.ceil((BOT_INTERVALO - (now() - ultimo)) / 60e3) };
    await botGuardar('BOT_LAST_RUN', now());
    const bot = await cuentaBot();
    let idx = Number(await botLeer('BOT_TOPIC_IDX')) || 0;
    // Prueba hasta 5 temas seguidos hasta encontrar una noticia nueva, reciente y con imagen.
    for (let intento = 0; intento < 5; intento++, idx++) {
      const tema = BOT_TEMAS[idx % BOT_TEMAS.length];
      const items = await FUENTES.candidatas(tema);
      let sinImagen = 0, descartadas = 0;
      for (const n of items) {
        if (n.ts && now() - n.ts > tema.h * 3600e3) continue;
        const hu = hashTexto(n.url), ht = hashTexto(n.title);
        const visto = await db.prepare('SELECT 1 FROM news_posted WHERE hash IN (?, ?)').get(hu, ht);
        if (visto) continue;
        // Imagen de portada: la del feed o, si no sirve, la que el medio publica para vistas previas (og:image).
        let img = n.image ? await FUENTES.descargarImagen(n.image) : null;
        if (!img) img = await FUENTES.descargarImagen(await FUENTES.imagenDeArticulo(n.url));
        if (!img) { if (++sinImagen >= 4) break; continue; }
        await db.prepare('INSERT OR IGNORE INTO news_posted (hash, topic, created_at) VALUES (?, ?, ?)').run(ht, tema.k, now());
        await db.prepare('INSERT OR IGNORE INTO news_posted (hash, topic, created_at) VALUES (?, ?, ?)').run(hu, tema.k, now());
        // Todas las claves del bot (generales + educación) se reparten por igual en orden aleatorio;
        // la del asistente Onda IA queda al final, solo de respaldo, para no agotarle la cuota.
        // La clave de ciencia (SCI) se dedica solo a ingeniería, biotecnología, medicina y ciencia; esas secciones la usan primero.
        const general = [...new Set([...claves, ...clavesEdu])].filter(k => !clavesSci.includes(k)).sort(() => Math.random() - .5);
        const usar = tema.sci ? [...clavesSci, ...general] : general;
        if (SECRETOS.GEMINI_API_KEY && !usar.includes(SECRETOS.GEMINI_API_KEY)) usar.push(SECRETOS.GEMINI_API_KEY);
        const texto = await redactarNoticia(tema, n, usar);
        if (/^\W*DESCARTAR\W*$/i.test(texto) || texto.length < 40) {
          console.log(`[ONDAS bot] descartada (${tema.k}): ${n.title.slice(0, 80)}`);
          if (++descartadas >= 4) break; // no gastar demasiadas llamadas a la IA en un solo tema
          continue;
        }
        const imagen = await saveImageBuffer(img.buf, img.mime);
        const contenido = `${texto}\n\n${tema.tags} #ONDASNoticias\n📰 Fuente: ${n.source}\n${n.url}`;
        const r = await db.prepare('INSERT INTO posts (user_id, content, image, created_at) VALUES (?, ?, ?, ?)').run(bot.id, contenido, imagen, now());
        await db.prepare('UPDATE news_posted SET post_id = ? WHERE hash IN (?, ?)').run(r.lastInsertRowid, hu, ht);
        await botGuardar('BOT_TOPIC_IDX', idx + 1);
        console.log(`[ONDAS bot] publicado (${tema.k}): ${n.title.slice(0, 80)}`);
        return { ok: true, tema: tema.k, titulo: n.title, post_id: r.lastInsertRowid };
      }
    }
    await botGuardar('BOT_TOPIC_IDX', idx);
    return { ok: false, motivo: 'no hay noticias nuevas en este momento' };
  } catch (e) {
    console.warn('[ONDAS bot] error:', e.message);
    return { ok: false, motivo: e.message };
  } finally { botOcupado = false; }
}
// Lo puede llamar un programador externo (GitHub Actions) cada 15 min: solo publica si ya pasó el intervalo.
route('GET', '/api/bot/tick', async ({ res }) => send(res, 200, await botPublicar()), { auth: false });
setInterval(() => botPublicar().catch(() => {}), 60e3); // mientras el servidor esté despierto

// ---------- servidor ----------
function serveStatic(req, res, pathname) {
  let base = PUBLIC_DIR, rel = pathname;
  if (pathname.startsWith('/uploads/')) { base = UPLOAD_DIR; rel = pathname.slice('/uploads'.length); }
  let file;
  try { file = path.normalize(path.join(base, decodeURIComponent(rel))); } catch { res.writeHead(400); return res.end(); }
  if (!file.startsWith(base)) { res.writeHead(403); return res.end(); }
  fs.stat(file, async (err, st) => {
    if (err || !st.isFile()) {
      if (base === UPLOAD_DIR) {
        try {
          const img = await db.prepare('SELECT mime, data FROM images WHERE id = ?').get(path.basename(file).replace(/\.\w+$/, ''));
          if (!img) { res.writeHead(404); return res.end(); }
          res.writeHead(200, { 'Content-Type': img.mime, 'Cache-Control': 'public, max-age=31536000, immutable' });
          return res.end(Buffer.from(img.data));
        } catch { res.writeHead(500); return res.end(); }
      }
      return serveStatic(req, res, '/index.html'); // SPA fallback
    }
    // Los modelos 3D del atlas y la voz del narrador se versionan con ?v=: se guardan en caché una semana.
    const modelo3d = pathname.startsWith('/anatomia/modelos/') || pathname.startsWith('/juegos/futbol/voz/');
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'Content-Length': st.size,
      'Cache-Control': base === UPLOAD_DIR ? 'public, max-age=31536000' : modelo3d ? 'public, max-age=604800' : 'no-cache' });
    fs.createReadStream(file).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN'); // el juego se muestra dentro de la red social
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (isHttps(req)) res.setHeader('Strict-Transport-Security', 'max-age=31536000');
  if (req.url === '/healthz') { res.writeHead(200); return res.end('ok'); }
  const url = new URL(req.url, 'http://localhost');
  if (!url.pathname.startsWith('/api/')) return serveStatic(req, res, url.pathname === '/' ? '/index.html' : url.pathname);
  try {
    for (const r of routes) {
      if (r.method !== req.method) continue;
      const m = r.re.exec(url.pathname);
      if (!m) continue;
      const params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
      const user = await currentUser(req);
      if (r.auth && !user) throw new HttpError(401, 'Inicia sesión para continuar');
      const body = ['POST', 'PUT'].includes(req.method) && !r.raw ? await readBody(req) : {};
      return await r.handler({ req, res, user, params, body, query: url.searchParams });
    }
    throw new HttpError(404, 'Ruta no encontrada');
  } catch (e) {
    if (!(e instanceof HttpError)) console.error(e);
    if (!res.headersSent) send(res, e.status || 500, { error: e instanceof HttpError ? e.message : 'Error interno del servidor' });
  }
});
server.on('upgrade', abrirRelevo);

// ---------- datos de ejemplo ----------
async function seed() {
  if ((await db.prepare('SELECT COUNT(*) AS n FROM users').get()).n > 0) return;
  if (process.env.SEED_DEMO === 'false') return;
  console.log('Creando datos de ejemplo…');
  const H = 3600e3, D = 24 * H, t = now();
  const people = [
    ['lucia', 'Lucía Fernández', 'Fotógrafa de viajes 📷 · Café y montañas', 'Madrid'],
    ['mateo', 'Mateo Ruiz', 'Dev frontend. Hablo de CSS más de lo que debería.', 'Buenos Aires'],
    ['valen', 'Valentina Gómez', 'Diseño UX/UI ✏️ Me encantan las tipografías.', 'Bogotá'],
    ['diego', 'Diego Herrera', 'Corredor amateur 🏃 y cocinero de domingo.', 'CDMX'],
    ['sofia', 'Sofía Martínez', 'Leo, escribo y recomiendo libros 📚', 'Santiago'],
    ['demo', 'Usuario Demo', 'Cuenta de prueba de Ondas 👋', 'Internet'],
  ];
  const ids = {};
  for (const [u, n, bio, loc] of people) ids[u] = await createUser(u, n, 'demo1234', { bio, location: loc, created_at: t - 60 * D });
  const posts = [
    ['lucia', 'Amanecer en los Picos de Europa. Valió la pena levantarse a las 5 ☀️ #fotografia #viajes', 50 * H],
    ['mateo', 'Hoy descubrí que `:has()` ya funciona en todos los navegadores. El CSS es otro mundo. #css #webdev', 40 * H],
    ['valen', 'Tip de diseño: si dudas entre dos tamaños de fuente, elige el más grande. La legibilidad siempre gana. #diseño', 30 * H],
    ['diego', 'Primeros 10K por debajo de 50 minutos 🎉 Gracias @lucia por acompañarme en los entrenos. #running', 26 * H],
    ['sofia', 'Recomendación del mes: "Cien años de soledad". Releerlo de adulta es otra experiencia. #libros', 20 * H],
    ['mateo', '¿Tabs o espacios? Respondan con respeto 😅 #webdev', 12 * H],
    ['lucia', 'Nueva serie de fotos de la costa cantábrica llegando pronto 🌊 #fotografia', 6 * H],
    ['valen', 'Trabajando en un sistema de diseño desde cero. Los tokens de color son lo más difícil. @mateo ¿me ayudas con las variables? #diseño #css', 3 * H],
    ['diego', 'Receta del domingo: pasta al limón con parmesano. 15 minutos y queda increíble 🍋', 90 * 60e3],
    ['demo', '¡Hola, Ondas! Mi primera publicación 👋 #hola', 30 * 60e3],
  ];
  const postIds = [];
  for (const [u, c, ago] of posts) postIds.push((await db.prepare('INSERT INTO posts (user_id, content, created_at) VALUES (?, ?, ?)').run(ids[u], c, t - ago)).lastInsertRowid);

  const stmts = [];
  const add = (sql, ...args) => stmts.push({ sql, args });
  for (const a of Object.keys(ids)) for (const b of Object.keys(ids))
    if (a !== b && (a === 'demo' ? b !== 'sofia' : Math.random() < 0.6))
      add('INSERT OR IGNORE INTO follows (follower_id, following_id, created_at) VALUES (?, ?, ?)', ids[a], ids[b], t - 10 * D);
  [['mateo', 0], ['valen', 0], ['diego', 0], ['sofia', 0], ['lucia', 3], ['valen', 3], ['mateo', 2], ['lucia', 2], ['sofia', 5],
   ['diego', 5], ['valen', 1], ['lucia', 4], ['mateo', 7], ['lucia', 9], ['mateo', 9]]
    .forEach(([u, i]) => add('INSERT OR IGNORE INTO likes (user_id, post_id, created_at) VALUES (?, ?, ?)', ids[u], postIds[i], t - H));
  [['mateo', 0, '¡Qué colores! 😍'], ['diego', 3, '¡Gracias a ti por el empujón!'], ['lucia', 3, '¡Enhorabuena, crack! 👏'],
   ['valen', 5, 'Tabs, obviamente.'], ['sofia', 5, 'Espacios, y no hay más que hablar.'], ['mateo', 7, '¡Claro! Pásame lo que tengas.'],
   ['lucia', 9, '¡Bienvenido! 🎉']]
    .forEach(([u, i, c]) => add('INSERT INTO comments (post_id, user_id, content, created_at) VALUES (?, ?, ?, ?)', postIds[i], ids[u], c, t - H / 2));
  [['lucia', 'like'], ['mateo', 'like'], ['lucia', 'comment']]
    .forEach(([u, type]) => add('INSERT INTO notifications (user_id, actor_id, type, post_id, created_at) VALUES (?, ?, ?, ?, ?)', ids.demo, ids[u], type, postIds[9], t - H / 2));
  [['lucia', 'demo', '¡Hola! Bienvenido a Ondas 😊', 25], ['demo', 'lucia', '¡Gracias, Lucía! Me encantan tus fotos.', 20], ['lucia', 'demo', 'Pronto subo más, ¡atento!', 18]]
    .forEach(([a, b, c, mins]) => add('INSERT INTO messages (sender_id, receiver_id, content, created_at) VALUES (?, ?, ?, ?)', ids[a], ids[b], c, t - mins * 60e3));
  await client.batch(stmts, 'write');
}

(async () => {
  try {
    await client.executeMultiple(SCHEMA);
    await seed();
    await sincronizarClavesJuego();
    await sincronizarSecretos();
    await cuentaBot().catch(e => console.warn('No se pudo preparar la cuenta ONDAS:', e.message));
    await db.prepare('DELETE FROM sessions WHERE created_at < ?').run(now() - SESSION_DAYS * 86400e3);
    await db.prepare('DELETE FROM futbol_partidos WHERE fin IS NULL AND inicio < ?').run(now() - 2 * 86400e3); // partidos que nunca se confirmaron
  } catch (e) {
    console.error('\n❌ No se pudo conectar con la base de datos:', e.message);
    console.error(IS_CLOUD ? '   Revisa TURSO_DATABASE_URL y TURSO_AUTH_TOKEN en el archivo .env\n' : '');
    process.exit(1);
  }
  server.listen(PORT, () => {
    console.log(`Ondas funcionando en http://localhost:${PORT}`);
    console.log(IS_CLOUD ? `Base de datos: Turso (nube) → ${DB_URL.replace(/\?.*$/, '')}` : `Base de datos: archivo local ${DB_URL.slice(5)} (configura .env para usar Turso)`);
  });
})();
