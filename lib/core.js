// Two people, two devices. The two view functions are the wall:
// nothing reaches the other side unless it is listed there.
import { MOVES, moveById, wording, FEEL } from './moves.js';
import { sentences, detect, guard, pickQuote, redact, concern } from './engine.js';
import { HI } from './hindi.js';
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
const words = (s) => (s.match(/\S+/g) || []).length;
// Stops before anything is saved. "soft" asks first, and `okay` means they said to carry on.
const worry = (okay, mind, ...texts) => { const kind = concern(...texts) || (mind?.heavy ? 'soft' : null); return kind && !(kind === 'soft' && okay) ? { pause: true, kind } : null; };
/** Pairs made before repeat checks existed had one pick and two problems. */
const upgrade = (p) => {
  p.order ??= [p.firstCold, ...['cafe', 'app'].filter((k) => k !== p.firstCold), 'dance', 'club', 'shop', 'channel'];
  p.flips ??= [p.flip, p.id.charCodeAt(0) % 2 === 0, p.id.charCodeAt(1) % 2 === 0]; p.picks ??= p.pick === null || p.pick === undefined ? [] : [p.pick]; return p;
};

export function core(store) {
  const newPair = (name, thinkerName) => {
    const pair = store.add('pair', null, { coach: text(name, 'Your name', 1, 30), thinker: text(thinkerName, 'Their name', 1, 30), order: shuffled(Object.keys(COLD)), flips: [0, 1, 2].map(() => Math.random() < .5), intents: [], rounds: [], cold: [], picks: [], open: null });
    // The pair's id leads each link so one lookup finds it; the secret after "~" is what opens a side.
    const key = (role) => store.add('key', pair.id, { role }, { token: `${pair.id}~${newId(18)}` }).token;
    return { coach: key('coach'), thinker: key('thinker') };
  };
  const live = (p) => p.intents.at(-1) || null;
  const coldDue = (p) => p.cold.length < p.order.length && p.rounds.length >= p.cold.length * ROUNDS_BEFORE_CHECK;
  const coldKey = (p) => p.order[p.cold.length];
  const checkReady = (p) => p.cold.length >= 2 * p.picks.length + 2;

  const actions = {
    coach: {
      intent(p, b) {
        if (!Object.hasOwn(moveById, b.habit)) throw new Oops('Pick one habit.');
        const it = { note: text(b.note, 'Your note', 15, 800), habit: b.habit, variant: Number.isInteger(b.variant) ? b.variant : 0 };
        const w = worry(b.okay, null, it.note); if (w) return w.kind === 'soft' ? w : { pause: true, kind: 'other' };
        if (guard(wording(it.habit, it.variant), { note: it.note })) throw new Oops('Pip can’t carry that wording. Try another.');
        p.intents.push(it); store.save(p); return { ok: true };
      },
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
      draft(p, b, mind) {
        const it = live(p); if (!it) throw new Oops('Your coach is still setting up.');
        if (p.open) return { ok: true };
        const d = text(b.text, 'Your thought', 30, 3000); const w = worry(b.okay, mind, d); if (w) return w;
        const own = detect(d, [it.habit])[it.habit] || mind?.habits?.[it.habit] || null;
        p.open = { draft: d, habit: it.habit, variant: it.variant, intent: p.intents.length - 1, own, quote: own ? '' : pickQuote(d, it.habit, []) };
        store.save(p); return { ok: true };
      },
      // Pip misses things. The thinker can point at the sentence where they already did it.
      claim(p, b) {
        const o = p.open; if (!o || o.own) throw new Oops('Start with a thought first.');
        const line = sentences(o.draft)[Number(b.at)]; if (!line) throw new Oops('Pick one of your sentences.');
        o.claimed = line; store.save(p); return { ok: true };
      },
      finish(p, b, mind) {
        const o = p.open; if (!o) throw new Oops('Start with a thought first.');
        const answer = String(b.answer || '').trim().slice(0, 2000), iff = text(b.iff, 'The “if”', 3, 200), then = text(b.then, 'The “then”', 3, 200);
        const w = worry(b.okay, mind, answer, iff, then); if (w) return w;
        const status = o.own || o.claimed ? 'own' : words(answer) >= 6 ? 'asked' : 'missing';
        const line = o.own || o.claimed || answer;
        p.rounds.push({ ...o, answer, iff, then, status, guess: Object.hasOwn(moveById, b.guess) ? b.guess : null, feel: !o.own && !o.claimed && Object.hasOwn(FEEL, b.feel) ? b.feel : null, shared: b.share && line && status !== 'missing' ? line : null });
        p.open = null;
        // "Too much" changes the wording by itself. "This isn't me" is left for the coach to decide.
        const it = live(p); if (b.feel === 'much' && !o.own && !o.claimed && it.habit === o.habit && it.variant === o.variant) p.intents.push({ ...it, variant: it.variant + 1 });
        store.save(p); return { ok: true };
      },
    },
  };

  const garden = (p) => p.rounds.map((r) => ({ habit: moveById[r.habit].short, status: r.status }));
  function view(token, lang) {
    const hi = lang === 'hi';
    const k = store.byToken(token); if (!k || k.kind !== 'key') throw new Oops('This link doesn’t work. The pair may have been deleted, or part of the link is missing.', 401);
    const p = upgrade(store.get(k.parent)), it = live(p);
    if (k.role === 'thinker') {
      return { role: 'thinker', name: p.thinker, other: p.coach, ready: Boolean(it), needed: ROUNDS_BEFORE_CHECK, garden: garden(p),
        cold: coldDue(p) ? { first: p.cold.length === 0, problem: hi ? HI.cold[coldKey(p)] : COLD[coldKey(p)] } : null,
        open: p.open && { draft: p.open.draft, own: Boolean(p.open.own || p.open.claimed), lines: sentences(p.open.draft), quote: p.open.quote, question: hi ? HI.ask[p.open.habit][p.open.variant % 4] : wording(p.open.habit, p.open.variant), choices: choices(p.open.habit).map((c) => (hi ? { ...c, name: HI.habit[c.id] } : c)) },
        rounds: p.rounds.map((r) => ({ draft: r.draft, iff: r.iff, then: r.then, status: r.status })) };
    }
    const c = checkReady(p) ? p.picks.length : p.picks.length - 1, order = p.flips[c] ? [1, 0] : [0, 1], picked = p.picks[c] ?? null;
    const right = p.picks.filter((x, i) => x === String((p.flips[i] ? [1, 0] : [0, 1]).indexOf(1))).length;
    return { role: 'coach', name: p.coach, other: p.thinker, invite: store.list('key', p.id).find((x) => x.role === 'thinker').token, needed: ROUNDS_BEFORE_CHECK, garden: garden(p), intent: it, coldIn: p.cold.length,
      last: p.rounds.length ? ((r) => ({ habit: r.habit, status: r.status, claimed: Boolean(r.claimed), asked: r.own ? null : wording(r.habit, r.variant), shared: r.shared && redact(r.shared), guess: r.guess, guessRight: r.guess === r.habit, feel: r.feel || null }))(p.rounds.at(-1)) : null,
stick: c >= 0 ? { check: c + 1, right, of: p.picks.length, answers: order.map((i) => ({ problem: COLD[p.cold[2 * c + i].key], text: redact(p.cold[2 * c + i].text) })), pick: picked, after: picked === null ? null : String(order.indexOf(1)) } : null };
  }
  function act(token, name, body, mind = null) {
    const k = store.byToken(token); if (!k || k.kind !== 'key') throw new Oops('This link doesn’t work any more.', 401);
    // Either person can wipe the pair. It holds both people's words, so it goes for both.
    if (name === 'delete') { store.wipe(k.parent); return { gone: true }; }
    if (!Object.hasOwn(actions[k.role], name)) throw new Oops('That belongs to the other side.', 403);
    return actions[k.role][name](upgrade(store.get(k.parent)), body, mind);
  }
  return { newPair, view, act, store };
}
/** The right habit and two others, in a steady order that doesn't give it away. */
export function choices(habit) {
  const ids = MOVES.map((m) => m.id), i = ids.indexOf(habit), set = [habit, ids[(i + 2) % 6], ids[(i + 4) % 6]];
  return ids.filter((x) => set.includes(x)).map((x) => ({ id: x, name: moveById[x].short }));
}
