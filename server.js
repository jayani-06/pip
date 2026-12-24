import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { openStore } from './lib/store.js';
import { core, Oops } from './lib/core.js';
import { door, mine, hashPin } from './lib/door.js';
import { readFor, readMind } from './lib/mind.js';

const FILES = { '/': ['index.html', 'text/html'], '/app.js': ['app.js', 'text/javascript'], '/fx.js': ['fx.js', 'text/javascript'], '/ink.js': ['ink.js', 'text/javascript'], '/thread.js': ['thread.js', 'text/javascript'], '/style.css': ['style.css', 'text/css'],
  ...Object.fromEntries(['moves', 'engine', 'stories', 'papers', 'core', 'id', 'care', 'cues', 'hindi', 'loop', 'desk', 'nest', 'practice', 'clue', 'example'].map((f) => [`/lib/${f}.js`, [`../lib/${f}.js`, 'text/javascript']])) };
const HEADERS = {
  'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'x-frame-options': 'DENY',
  'content-security-policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; frame-ancestors 'none'",
};

function limiter(max, ms) {
  const hits = new Map();
  setInterval(() => hits.clear(), ms).unref();
  return (key) => { const n = (hits.get(key) || 0) + 1; hits.set(key, n); return n <= max; };
}

export function createServer({ file = ':memory:' } = {}) {
  const svc = core(openStore(file), hashPin);
  const okWrite = limiter(120, 60_000);
  const okCreate = limiter(20, 60_000);

  async function body(req) {
    let s = '';
    for await (const c of req) { s += c; if (s.length > 40_000) throw new Oops('That is too long to send.', 413); }
    try { const b = JSON.parse(s || '{}'); return b && typeof b === 'object' ? b : {}; } catch { throw new Oops('That could not be read.'); }
  }
  async function api(req, path, d) {
    const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress).split(',')[0];
    if (req.method === 'POST' && !okWrite(ip)) throw new Oops('Too many requests. Wait a minute and try again.', 429);
    const { token } = d;
    if (path === '/api/mine' && req.method === 'GET') return mine(d, (t) => svc.view(t));
    if (path === '/api/me' && req.method === 'GET') return svc.view(token, req.headers['x-lang']);
    if (req.method !== 'POST') throw new Oops('Not found.', 404);
    const b = await body(req);
    if (path === '/api/new') { if (!okCreate(ip)) throw new Oops('Too many new pairs. Wait a minute.', 429); if (b.adult !== true) throw new Oops('Pip is for people aged 18 and over, for now.', 403); return { key: svc.newPair(b.name, b.thinkerName).coach, role: 'coach' }; }
    if (path === '/api/read') return (await readMind([].concat(b.texts || []).slice(0, 4))) || {};
    const mind = await readFor(path.slice(5), b);
    return svc.act(token, path.slice(5), b, mind);
  }

  return http.createServer(async (req, res) => {
    const path = new URL(req.url, 'http://x').pathname;
    const send = (code, type, data) => { res.writeHead(code, { ...HEADERS, 'content-type': `${type}; charset=utf-8`, 'cache-control': 'no-store' }); res.end(data); };
    try {
      if (path === '/healthz') return send(200, 'text/plain', 'ok');
      if (path.startsWith('/api/')) { const d = door(req), { body: out, set } = d.seal(path.slice(5), await api(req, path, d)); if (set.length) res.setHeader('set-cookie', set); return send(200, 'application/json', JSON.stringify(out)); }
      const asset = path.match(/^\/(art|fonts)\/[a-z0-9-]+\.(webp|woff2)$/);
      if (asset) {
        const data = await readFile(new URL(`./public${path}`, import.meta.url)).catch(() => null);
        if (!data) return send(404, 'text/plain', 'Not found');
        res.writeHead(200, { ...HEADERS, 'content-type': asset[2] === 'webp' ? 'image/webp' : 'font/woff2', 'cache-control': 'public, max-age=86400' });
        return res.end(data);
      }
      const f = Object.hasOwn(FILES, path) && FILES[path];
      if (!f) return send(404, 'text/plain', 'Not found');
      return send(200, f[1], await readFile(new URL(`./public/${f[0]}`, import.meta.url)));
    } catch (e) {
      if (!(e instanceof Oops)) console.error(e);
      send(e.status || 500, 'application/json', JSON.stringify({ error: e instanceof Oops ? e.message : 'Something broke on our side. Try again.' }));
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = process.env.PORT || 3000;
  createServer({ file: process.env.DB_FILE || './data/pip.db' }).listen(port, () => console.log(`Pip is running at http://localhost:${port}`));
}
