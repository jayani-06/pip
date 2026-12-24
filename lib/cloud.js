// The same two-person rules, for hosts that keep no files: each pair is one record in Redis.
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { core, Oops } from './core.js';
import { hashPin } from './door.js';
import { desk } from './desk.js';

const DAYS = 90, BIG = 400_000;
// Saves only if nobody else saved since we read, so two people acting at once can't erase each other.
const SAVE = "if (redis.call('HGET',KEYS[1],'v') or '0')~=ARGV[1] then return 0 end redis.call('HSET',KEYS[1],'v',ARGV[2],'d',ARGV[3]) redis.call('EXPIRE',KEYS[1],ARGV[4]) return 1";

// Each pair is scrambled with its own key. That key is stored only wrapped, once per link or device, and unwrapping it takes the
// secret that person holds. So a copy of the database, by itself, can't be read by anyone, including whoever runs Pip.
const sha = (what, t) => createHash('sha256').update(`pip:${what}:${t}`).digest(), tag = (t) => sha('name', t).toString('base64url').slice(0, 22);
const shut = (key, buf) => { const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', key, iv); return Buffer.concat([iv, c.update(buf), c.final(), c.getAuthTag()]).toString('base64'); };
const undo = (key, s) => { const b = Buffer.from(s, 'base64'), c = createDecipheriv('aes-256-gcm', key, b.subarray(0, 12)); c.setAuthTag(b.subarray(-16)); return Buffer.concat([c.update(b.subarray(12, -16)), c.final()]); };
const pack = (docs, key) => JSON.stringify({ keys: Object.fromEntries(docs.filter((d) => d.token).map((d) => [tag(d.token), shut(sha('wrap', d.token), key)])), box: shut(key, Buffer.from(JSON.stringify(docs))) });
function unpack(d, token) {
  const o = JSON.parse(d); if (Array.isArray(o)) return { docs: o, key: randomBytes(32) }; // from before scrambling; the next save scrambles it
  const w = o.keys[tag(token)]; if (!w) return { docs: [] }; const key = undo(sha('wrap', token), w); return { docs: JSON.parse(undo(key, o.box)), key };
}

export function redis(url, token) {
  return async (...cmd) => {
    const r = await fetch(url, { method: 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: JSON.stringify(cmd), signal: AbortSignal.timeout(8000) });
    const d = await r.json();
    if (!r.ok || d.error) throw new Error(`Redis: ${d.error || r.status}`);
    return d.result;
  };
}

export function cloud(db, reader = null) {
  const name = (id) => `pip:pair:${id}`;
  async function open(full) {
    const token = String(full || '').split('!')[0], id = /^([\w-]{8,24})~[\w-]{16,48}$/.exec(token)?.[1], [v, d] = id ? await db('HMGET', name(id), 'v', 'd') : [];
    const { docs, key } = d ? unpack(d, token) : { docs: [] };
    return { id, v: v || '0', key, role: docs.find((x) => x.token === token)?.role, store: desk(docs) };
  }
  async function put(id, v, store, key) {
    const d = pack(store.docs, key); if (d.length > BIG) throw new Oops('This pair has filled its notebook. Start a new pair.', 413);
    return Number(await db('EVAL', SAVE, '1', name(id), v, String(Number(v) + 1), d, String(DAYS * 86400))) === 1;
  }
  return {
    async slow(what, who, max) { const k = `pip:${what}:${who}`, n = Number(await db('INCR', k)); if (n === 1) await db('EXPIRE', k, '60'); if (n > max) throw new Oops(what === 'new' ? 'Too many new pairs. Wait a minute.' : 'Too many requests. Wait a minute.', 429); },
    async newPair(a, b, who) {
      await this.slow('new', who, 20);
      const store = desk(), links = core(store).newPair(a, b); await put(store.docs[0].id, '0', store, randomBytes(32)); return links;
    },
    async view(token, lang) { return core((await open(token)).store, hashPin).view(token, lang); },
    async act(token, action, body) {
      let mind;
      for (let i = 0; i < 4; i++) {
        const { id, v, key, role, store } = await open(token); if (mind === undefined) mind = reader && role === 'thinker' ? await reader(action, body) : null;
        const out = core(store, hashPin).act(token, action, body, mind);
        if (store.wiped) { await db('DEL', name(id)); return out; }
        if (!store.dirty || await put(id, v, store, key)) return out;
      }
      throw new Oops('You both moved at the same moment. Try again.', 409);
    },
  };
}
