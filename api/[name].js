// Vercel runs this for every /api/... call.
import { createHash } from 'node:crypto';
import { cloud, redis } from '../lib/cloud.js';
import { Oops } from '../lib/core.js';
import { door, mine } from '../lib/door.js';
import { readFor, readMind } from '../lib/mind.js';

const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL, key = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const svc = url && key ? cloud(redis(url, key), readFor) : null;

async function read(req) {
  let b = req.body;
  if (b === undefined) { b = ''; for await (const c of req) { b += c; if (b.length > 40_000) throw new Oops('That is too long to send.', 413); } }
  if (Buffer.isBuffer(b)) b = b.toString();
  if (typeof b === 'string') { try { b = JSON.parse(b || '{}'); } catch { throw new Oops('That could not be read.'); } }
  if (JSON.stringify(b ?? {}).length > 40_000) throw new Oops('That is too long to send.', 413);
  return b && typeof b === 'object' ? b : {};
}
async function answer(req, d) {
  const name = new URL(req.url, 'http://x').pathname.split('/').pop(), { token } = d;
  if (name === 'ready') return { ready: Boolean(svc) };
  if (!svc && name !== 'read') throw new Oops('The shared notebook isn’t connected yet.', 503);
  if (name === 'mine' && req.method === 'GET') return mine(d, (t) => svc.view(t));
  if (name === 'me' && req.method === 'GET') return svc.view(token, req.headers['x-lang']);
  if (req.method !== 'POST') throw new Oops('Not found.', 404);
  const b = await read(req);
  if (name !== 'new' && name !== 'read') return svc.act(token, name, b);
  const who = createHash('sha256').update(String(req.headers['x-forwarded-for'] || '').split(',')[0]).digest('hex').slice(0, 16);
  if (name === 'new' && b.adult !== true) throw new Oops('Pip is for people aged 18 and over, for now.', 403);
  if (name === 'new') return { key: (await svc.newPair(b.name, b.thinkerName, who)).coach, role: 'coach' };
  // "Play both sides": reads the words, answers, and keeps nothing.
  if (svc) await svc.slow('read', who, 60); return (await readMind([].concat(b.texts || []).slice(0, 4))) || {};
}
export default async function handler(req, res) {
  let code = 200, out;
  try { const d = door(req), sealed = d.seal(new URL(req.url, 'http://x').pathname.split('/').pop(), await answer(req, d)); out = sealed.body; if (sealed.set.length) res.setHeader('set-cookie', sealed.set); } catch (e) {
    if (!(e instanceof Oops)) console.error(e.message);
    code = e instanceof Oops ? e.status : 500; out = { error: e instanceof Oops ? e.message : 'Something broke on our side. Try again.' };
  }
  res.statusCode = code; res.setHeader('content-type', 'application/json; charset=utf-8'); res.setHeader('cache-control', 'no-store'); res.end(JSON.stringify(out));
}
