// Two people, two devices. The two view functions are the wall:
// nothing reaches the other side unless it is listed there.
import { moveById, wording } from './moves.js';
import { guard, redact, concern } from './engine.js';
import { HI } from './hindi.js';
import { next, words, picks, stepOf, outcome, advice, KINDS, DOORS, SINCE, LOW, TAPS, HOW, TOPICS } from './loop.js';
import { newId } from './id.js';

export class Oops extends Error { constructor(msg, status = 400) { super(msg); this.status = status; } }
export const ROUNDS_BEFORE_CHECK = 3;
// Six problems with the same shape. Each blind check uses two that the coach hasn't read yet.
export const COLD = {
  cafe: 'A friend runs a café. Weekday customers have dropped for two months, so she will cut every price by 20% from Monday. What would you tell her, and how would you think it through?',
  app: 'A friend runs a study app. New sign-ups have dropped for two months, so he will redesign the whole home page from Monday. What would you tell him, and how would you think it through?',
  dance: 'A friend teaches dance. Fewer students have come for two months, so she will move every class online from Monday. What would you tell her, and how would you think it through?',
  club: 'A friend leads a college club. Fewer people have come to meetings for two months, so he will replace the whole committee from Monday. What would you tell him, and how would you think it through?',
  shop: 'A friend sells handmade bags. Orders have dropped for two months, so she will stop making every old design from Monday. What would you tell her, and how would you think it through?',
  channel: 'A friend makes cooking videos. Views have dropped for two months, so he will switch to a new topic from Monday. What would you tell him, and how would you think it through?',
};
const shuffled = (a) => a.map((x) => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
const text = (v, label, min, max) => {
  const s = typeof v === 'string' ? v.trim() : '';
  if (s.length < min) throw new Oops(min < 3 ? `${label} can't be empty.` : `${label} needs a little more.`);
  if (s.length > max) throw new Oops(`${label} is too long.`);
  return s;
};
// Stops before anything is saved. "soft" asks first, and `okay` means they said to carry on.
const worry = (okay, mind, ...texts) => { const kind = concern(...texts) || (mind?.heavy ? 'soft' : null); return kind && !(kind === 'soft' && okay) ? { pause: true, kind } : null; };
/** Pairs made before repeat checks existed had one pick and two problems. */
const upgrade = (p) => {
  p.order ??= [p.firstCold, ...['cafe', 'app'].filter((k) => k !== p.firstCold), 'dance', 'club', 'shop', 'channel'];
  p.flips ??= [p.flip, p.id.charCodeAt(0) % 2 === 0, p.id.charCodeAt(1) % 2 === 0]; p.picks ??= p.pick === null || p.pick === undefined ? [] : [p.pick];
  for (const i of p.intents) i.set ??= [...Array(wording.count(i.habit)).keys()]; // before Pip chose, a coach sent one question
  if (p.open && !p.open.asks) p.open = null; for (const r of p.rounds) r.status = { own: 'clear', asked: 'clearer', missing: 'notyet' }[r.status] || r.status; // rounds from before the loop
  return p;
};

// Links are invitations, not keys. Each opens once, for one device, which then gets its own key.
const MOVE_FOR = 10 * 60_000, UNLOCKED_FOR = 60 * 60_000, TRIES = 5, GONE = 'This link has already been opened, or it has run out. Each one works once. Ask for a new one.';

export function core(store, hash = String) {
  const newPair = (name, thinkerName) => {
    const pair = store.add('pair', null, { coach: text(name, 'Your name', 1, 30), thinker: text(thinkerName, 'Their name', 1, 30), order: shuffled(Object.keys(COLD)), flips: [0, 1, 2].map(() => Math.random() < .5), intents: [], rounds: [], cold: [], picks: [], open: null });
    // The pair's id leads each link so one lookup finds it; the secret after "~" is what counts.
    return { coach: addKey(pair.id, 'coach', { dev: true }), thinker: addKey(pair.id, 'thinker') };
  };
  const addKey = (id, role, more = {}) => store.add('key', id, { role, ...more }, { token: `${id}~${newId(18)}` }).token;
  const keys = (id, role) => store.list('key', id).filter((k) => k.role === role);
  /** Finds who is asking. dev: a device's own key. Anything else is a link that hasn't been opened yet. */
  const enter = (token) => {
    const [t, pass] = String(token || '').split('!'), k = store.byToken(t); if (!k || k.kind !== 'key' || (!k.dev && k.until && k.until < Date.now())) throw new Oops(GONE, 401);
    return { k, locked: Boolean(k.pin && !(pass && pass === k.pass && k.passUntil > Date.now())) };
  };
  const untouched = (p) => !p.rounds.length && !p.open && !p.cold.length;
  // What either person can do about their own way in.
  const doors = {
    move: (k) => { for (const x of keys(k.parent, k.role)) if (!x.dev && x.until) store.drop(x.id); return { link: addKey(k.parent, k.role, { until: Date.now() + MOVE_FOR }) }; },
    others: (k) => { for (const x of keys(k.parent, k.role)) if (x.id !== k.id) store.drop(x.id); return { ok: true }; },
    leave: (k) => { store.drop(k.id); return { ok: true }; },
    pin: (k, b) => {
      const pin = String(b.pin || ''); if (pin && !/^\d{4,8}$/.test(pin)) throw new Oops('Use 4 to 8 numbers.');
      Object.assign(k, { pin: pin ? hash(pin, k.id) : null, pass: pin ? newId(18) : null, passUntil: Date.now() + UNLOCKED_FOR, tries: 0, waits: 0, wait: 0 }); store.save(k); return { ok: true, ...(pin ? { pass: k.pass } : {}) };
    },
    unlock: (k, b) => {
      if (!k.pin) return { ok: true }; if (k.wait > Date.now()) return { wrong: true, wait: Math.ceil((k.wait - Date.now()) / 60_000) };
      if (hash(String(b.pin || ''), k.id) === k.pin) { Object.assign(k, { pass: newId(18), passUntil: Date.now() + UNLOCKED_FOR, tries: 0, waits: 0 }); store.save(k); return { ok: true, pass: k.pass }; }
      k.tries = (k.tries || 0) + 1; if (k.tries >= TRIES) { k.tries = 0; k.waits = (k.waits || 0) + 1; k.wait = Date.now() + 15 * 60_000 * 2 ** Math.min(k.waits - 1, 6); }
      store.save(k); return { wrong: true, left: TRIES - k.tries, wait: k.wait > Date.now() ? Math.ceil((k.wait - Date.now()) / 60_000) : 0 };
    },
  };
  const live = (p) => p.intents.at(-1) || null;
  // The first problem comes after a round, not before: nobody should open their link to homework.
  const scale = (n) => { const x = Number(n); if (!Number.isInteger(x) || x < 1 || x > 5) throw new Oops('Pick how clear it is.'); return x; };
  // The newest of the last three rounds with a step nobody has looked back on yet.
  const waiting = (p) => p.rounds.slice(-3).filter((r) => r.step && !r.did).at(-1) || null;
  const begin = (p, it, o) => { p.open = { ...o, habit: it.habit, set: it.set, gentle: p.rounds.at(-1)?.why === 'rest', asks: [] }; p.open.now = next(p.open, p.rounds); };
  const coldDue = (p) => p.cold.length < p.order.length && p.rounds.length >= p.cold.length * ROUNDS_BEFORE_CHECK;
  const coldKey = (p) => p.order[p.cold.length];
  const checkReady = (p) => p.cold.length >= 2 * p.picks.length + 2;

  const actions = {
    coach: {
      intent(p, b) {
        if (!Object.hasOwn(moveById, b.habit)) throw new Oops('Pick one habit.');
        const all = [...Array(wording.count(b.habit)).keys()], set = Array.isArray(b.set) ? all.filter((v) => b.set.includes(v)) : all; if (!set.length) throw new Oops('Leave at least one question ticked.');
        const it = { note: text(b.note || '', 'Your note', 0, 800), habit: b.habit, set };
        const w = worry(b.okay, null, it.note); if (w) return w.kind === 'soft' ? w : { pause: true, kind: 'other' };
        if (set.some((v) => guard(wording(it.habit, v), { note: it.note }))) throw new Oops('Pip can’t carry one of those. Untick it or change your note.');
        p.intents.push(it); store.save(p); return { ok: true };
      },
      // The wrong person opened it? Before anything is written, the coach can close that door and make a new link. After that, nobody can.
      reinvite(p) { if (!untouched(p)) throw new Oops('They’ve already started, so their side is closed to everyone else. Start a new pair instead.'); for (const x of keys(p.id, 'thinker')) store.drop(x.id); addKey(p.id, 'thinker'); return { ok: true }; },
      pick(p, b) {
        if (!checkReady(p)) throw new Oops('There is nothing to pick right now.');
        if (!['0', '1', 'same'].includes(String(b.choice))) throw new Oops('Pick one of the three.');
        p.picks.push(String(b.choice)); store.save(p); return { ok: true };
      },
    },
    thinker: {
      cold(p, b, mind) {
        if (!coldDue(p)) throw new Oops('There is no new problem right now.');
        const a = text(b.text, 'Your answer', 30, 3000); const w = worry(b.okay, mind, a); if (w) return w;
        p.cold.push({ key: coldKey(p), text: a }); store.save(p); return { ok: true };
      },
      // They write, say what kind of thing it is, and how clear it is in their head. Pip takes nothing else from the words.
      draft(p, b, mind) {
        const it = live(p); if (!it) throw new Oops('Your coach is still setting up.');
        if (p.open) return { ok: true };
        const door = Object.hasOwn(DOORS, b.door) ? b.door : 'mind', d = text(b.text || '', 'Your thought', door === 'mind' ? 30 : 0, 3000); const w = worry(b.okay, mind, d); if (w) return w;
        if (door === 'mind' && !Object.hasOwn(KINDS, b.kind)) throw new Oops('Pick what this is, mostly.');
        const since = Object.hasOwn(SINCE, b.since) ? b.since : null, run = [...p.rounds].reverse().findIndex((r) => !LOW.includes(r.door)), lows = run < 0 ? p.rounds.length : run;
        begin(p, it, { door, draft: d, kind: door === 'mind' ? b.kind : null, start: scale(b.clear), back: null, support: !p.rounds.slice(-2).some((r) => r.checked) && ((LOW.includes(door) || door === 'fog') && since === 'long' || LOW.includes(door) && lows >= 2) }); store.save(p); return { ok: true };
      },
      // Two weeks of this, or three low visits in a row, is more than a question can hold. Pip says so, and asks plainly. The reply is never kept.
      heard(p, b) {
        const o = p.open; if (!o?.support) return { ok: true }; if (b.reply === 'yes') { p.open = null; store.save(p); return { pause: true, kind: 'told' }; }
        o.support = false; o.checked = true; store.save(p); return { ok: true };
      },
      // "How did it go?" A step that helped closes. One that didn't, or hasn't happened, becomes the next round.
      checkin(p, b) {
        const r = waiting(p); if (!r || p.open) throw new Oops('There is no step to look back on.'); if (!HOW.includes(b.how)) throw new Oops('Pick one of the four.');
        r.did = b.how; const it = live(p);
        // On an empty day an undone step is just noted. Nobody gets asked why they couldn't.
        if ((b.how === 'nohelp' || b.how === 'notyet') && !LOW.includes(r.door) && r.door !== 'okay') begin(p, it, { door: r.door || 'mind', draft: r.draft, kind: r.kind, start: Math.min(3, r.end), back: b.how, about: r.step });
        store.save(p); return { ok: true };
      },
      ask(p, b, mind) {
        const o = p.open; if (!o || o.now.end || o.support) throw new Oops('Start with a thought first.'); if (Number(b.n) !== o.asks.length) return { ok: true }; // a double tap
        if (!TAPS.includes(b.feel) || (b.feel === 'notme' && o.now.stage !== 'wide')) throw new Oops('Tap how that question felt.');
        const a = String(b.text || '').trim().slice(0, 2000), w = worry(b.okay, mind, a); if (w) return w;
        o.asks.push({ ...o.now, answer: a, feel: b.feel }); o.now = next(o, p.rounds); store.save(p); return { ok: true };
      },
      stop(p) { const o = p.open; if (!o || o.now.end) throw new Oops('Start with a thought first.'); o.now = { end: 'stop' }; store.save(p); return { ok: true }; },
      finish(p, b) {
        const o = p.open; if (!o || !o.now.end) throw new Oops('Finish with Pip first.'); const end = scale(b.clear), step = stepOf(o.asks), share = ['all', 'step'].includes(b.share) ? b.share : 'none';
        p.rounds.push({ door: o.door, reach: b.reach === true, checked: Boolean(o.checked), draft: o.draft, kind: o.kind, habit: o.habit, start: o.start, end, back: o.back, asks: o.asks, why: o.now.end, step, status: outcome(o.start, end), share, topic: TOPICS.includes(b.topic) ? b.topic : null, did: null }); p.open = null; store.save(p); return { ok: true };
      },
    },
  };

  // Everything a coach may know about one round. The draft is not here, and never should be.
  const seen = (r) => {
    const all = r.share === 'all', old = !r.asks;
    if (old) return { old, habit: r.habit, status: r.status, lines: r.shared ? [{ q: wording(r.habit, r.variant || 0), a: redact(r.shared) }] : [], topic: r.topic || null };
    return { habit: r.habit, status: r.status, start: r.start, end: r.end, count: r.asks.length, back: r.back, why: r.why, reach: Boolean(r.reach), notme: r.asks.filter((a) => a.feel === 'notme').map((a) => words(a, r.habit)), heavier: r.asks.filter((a) => a.feel === 'heavier').length,
      lines: all ? r.asks.filter((a) => a.answer).map((a) => ({ q: words(a, r.habit), a: redact(a.answer) })) : [], hasStep: Boolean(r.step), step: r.step && r.share !== 'none' ? redact(r.step) : null, did: r.did, topic: r.topic };
  };
  const garden = (p) => p.rounds.map((r) => ({ status: r.status }));
  function view(token, lang) {
    const hi = lang === 'hi';
    const { k, locked } = enter(token), p = upgrade(store.get(k.parent)), it = live(p);
    if (!k.dev || locked) return { [k.dev ? 'locked' : 'claim']: true, move: Boolean(k.until), role: k.role, name: p[k.role], other: p[k.role === 'coach' ? 'thinker' : 'coach'] };
    const way = { devices: keys(p.id, k.role).filter((x) => x.dev).length, pin: Boolean(k.pin) };
    const say = (q, habit) => (hi ? (q.stage === 'wide' ? HI.ask[habit][q.v % HI.ask[habit].length] : HI.loop[q.stage][q.v]) : words(q, habit));
    if (k.role === 'thinker') {
      return { ...way, role: 'thinker', name: p.thinker, other: p.coach, ready: Boolean(it), needed: ROUNDS_BEFORE_CHECK, garden: garden(p),
        cold: p.rounds.length && coldDue(p) && !LOW.includes(p.rounds.at(-1).door) ? { first: p.cold.length === 0, problem: hi ? HI.cold[coldKey(p)] : COLD[coldKey(p)] } : null,
        checkin: !p.open && waiting(p) ? { step: waiting(p).step } : null,
        open: p.open && ((o) => ({ door: o.door || 'mind', support: Boolean(o.support), picks: o.now.end ? null : picks(o.now), n: o.asks.length, back: o.back, about: o.about || null, end: o.now.end || null, stage: o.now.stage || null, question: o.now.end ? null : say(o.now, o.habit), start: o.start, step: stepOf(o.asks), lines: o.asks.filter((a) => a.answer).map((a) => ({ q: say(a, o.habit), a: a.answer })) }))(p.open) };
    }
    const c = checkReady(p) ? p.picks.length : p.picks.length - 1, order = p.flips[c] ? [1, 0] : [0, 1], picked = p.picks[c] ?? null;
    const right = p.picks.filter((x, i) => x === String((p.flips[i] ? [1, 0] : [0, 1]).indexOf(1))).length;
    return { ...way, role: 'coach', name: p.coach, other: p.thinker, asking: Boolean(p.open), invite: keys(p.id, 'thinker').find((x) => !x.dev && !x.until)?.token || null, fresh: untouched(p), needed: ROUNDS_BEFORE_CHECK, garden: garden(p), intent: it, advice: it ? advice(p.rounds, it.habit) : null, log: p.rounds.slice(-6).reverse().map(seen), coldIn: p.cold.length,
      last: p.rounds.length ? seen(p.rounds.at(-1)) : null,
stick: c >= 0 ? { check: c + 1, right, of: p.picks.length, answers: order.map((i) => ({ problem: COLD[p.cold[2 * c + i].key], text: redact(p.cold[2 * c + i].text) })), pick: picked, after: picked === null ? null : String(order.indexOf(1)) } : null };
  }
  function act(token, name, body, mind = null) {
    const { k, locked } = enter(token);
    if (!k.dev) { if (name !== 'claim') throw new Oops('Open this link first.', 403); store.drop(k.id); return { key: addKey(k.parent, k.role, { dev: true }), role: k.role }; }
    if (name === 'unlock') return doors.unlock(k, body); if (locked) throw new Oops('Unlock Pip with your PIN first.', 423);
    if (Object.hasOwn(doors, name)) return doors[name](k, body);
    // Either person can wipe the pair. It holds both people's words, so it goes for both.
    if (name === 'delete') { store.wipe(k.parent); return { gone: true }; }
    if (!Object.hasOwn(actions[k.role], name)) throw new Oops('That belongs to the other side.', 403);
    return actions[k.role][name](upgrade(store.get(k.parent)), body, mind);
  }
  return { newPair, view, act, store };
}
