// The same two-person rules, for hosts that keep no files: each pair is one record in Redis.
import { core, Oops } from './core.js';
import { newId } from './id.js';

const DAYS = 90, BIG = 400_000;
// Saves only if nobody else saved since we read, so two people acting at once can't erase each other.
const SAVE = "if (redis.call('HGET',KEYS[1],'v') or '0')~=ARGV[1] then return 0 end redis.call('HSET',KEYS[1],'v',ARGV[2],'d',ARGV[3]) redis.call('EXPIRE',KEYS[1],ARGV[4]) return 1";

export function redis(url, token) {
  return async (...cmd) => {
    const r = await fetch(url, { method: 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: JSON.stringify(cmd), signal: AbortSignal.timeout(8000) });
    const d = await r.json();
    if (!r.ok || d.error) throw new Error(`Redis: ${d.error || r.status}`);
    return d.result;
  };
}

/** A tiny in-memory store holding one pair, with the shape core.js expects. */
function desk(docs = []) {
  const copy = (d) => (d ? structuredClone(d) : null), d = { docs, dirty: false };
  return Object.assign(d, {
    add(kind, parent, data, { token = null } = {}) { const doc = { ...data, id: newId(), kind, parent, token, created: Date.now() }; docs.push(doc); d.dirty = true; return copy(doc); },
    save(doc) { docs[docs.findIndex((x) => x.id === doc.id)] = copy(doc); d.dirty = true; return doc; },
    wipe() { d.wiped = true; },
    get: (id) => copy(docs.find((x) => x.id === id)),
    byToken: (t) => copy(docs.find((x) => x.token && x.token === t)),
    list: (kind, parent) => docs.filter((x) => x.kind === kind && x.parent === parent).map(copy),
  });
}

export function cloud(db, reader = null) {
  const name = (id) => `pip:pair:${id}`;
  async function open(token) {
    const id = /^([\w-]{8,24})~[\w-]{16,48}$/.exec(token)?.[1], [v, d] = id ? await db('HMGET', name(id), 'v', 'd') : [];
    return { id, v: v || '0', store: desk(d ? JSON.parse(d) : []) };
  }
  async function put(id, v, store) {
    const d = JSON.stringify(store.docs); if (d.length > BIG) throw new Oops('This pair has filled its notebook. Start a new pair.', 413);
    return Number(await db('EVAL', SAVE, '1', name(id), v, String(Number(v) + 1), d, String(DAYS * 86400))) === 1;
  }
  return {
    async slow(what, who, max) { const k = `pip:${what}:${who}`, n = Number(await db('INCR', k)); if (n === 1) await db('EXPIRE', k, '60'); if (n > max) throw new Oops(what === 'new' ? 'Too many new pairs. Wait a minute.' : 'Too many requests. Wait a minute.', 429); },
    async newPair(a, b, who) {
      await this.slow('new', who, 20);
      const store = desk(), links = core(store).newPair(a, b); await put(store.docs[0].id, '0', store); return links;
    },
    async view(token, lang) { return core((await open(token)).store).view(token, lang); },
    async act(token, action, body) {
      let mind;
      for (let i = 0; i < 4; i++) {
        const { id, v, store } = await open(token); if (mind === undefined) mind = reader && store.byToken(token)?.role === 'thinker' ? await reader(action, body) : null;
        const out = core(store).act(token, action, body, mind);
        if (store.wiped) { await db('DEL', name(id)); return out; }
        if (!store.dirty || await put(id, v, store)) return out;
      }
      throw new Oops('You both moved at the same moment. Try again.', 409);
    },
  };
}
