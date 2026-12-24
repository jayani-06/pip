// Two people, two devices. The two view functions are the wall:
// nothing reaches the other side unless it is listed there.
import { MOVES, moveById, wording, FEEL } from './moves.js';
import { detect, guard, pickQuote, redact, needsPause } from './engine.js';
import { newId } from './id.js';

export class Oops extends Error { constructor(msg, status = 400) { super(msg); this.status = status; } }
export const ROUNDS_BEFORE_CHECK = 3;
export const COLD = {
  cafe: 'A friend runs a café. Weekday customers have dropped for two months, so she will cut every price by 20% from Monday. What would you tell her, and how would you think it through?',
  app: 'A friend runs a study app. New sign-ups have dropped for two months, so he will redesign the whole home page from Monday. What would you tell him, and how would you think it through?',
};
const text = (v, label, min, max) => {
  const s = typeof v === 'string' ? v.trim() : '';
  if (s.length < min) throw new Oops(min < 3 ? `${label} can't be empty.` : `${label} needs a little more.`);
  if (s.length > max) throw new Oops(`${label} is too long.`);
  return s;
};
const words = (s) => (s.match(/\S+/g) || []).length;
const PAUSE = { pause: true };

export function core(store) {
  const newPair = (name, thinkerName) => {
    const pair = store.add('pair', null, { coach: text(name, 'Your name', 1, 30), thinker: text(thinkerName, 'Their name', 1, 30), firstCold: Math.random() < .5 ? 'cafe' : 'app', flip: Math.random() < .5, intents: [], rounds: [], cold: [], pick: null, open: null });
    // The pair's id leads each link so one lookup finds it; the secret after "~" is what opens a side.
    const key = (role) => store.add('key', pair.id, { role }, { token: `${pair.id}~${newId(18)}` }).token;
    return { coach: key('coach'), thinker: key('thinker') };
  };
  const live = (p) => p.intents.at(-1) || null;
  const coldDue = (p) => p.cold.length === 0 || (p.cold.length === 1 && p.rounds.length >= ROUNDS_BEFORE_CHECK);
  const coldKey = (p) => (p.cold.length === 0 ? p.firstCold : p.firstCold === 'cafe' ? 'app' : 'cafe');

  const actions = {
    coach: {
      intent(p, b) {
        if (!Object.hasOwn(moveById, b.habit)) throw new Oops('Pick one habit.');
        const it = { note: text(b.note, 'Your note', 15, 800), habit: b.habit, variant: Number.isInteger(b.variant) ? b.variant : 0 };
        if (guard(wording(it.habit, it.variant), { note: it.note })) throw new Oops('Pip can’t carry that wording. Try another.');
        p.intents.push(it); store.save(p); return { ok: true };
      },
      pick(p, b) {
        if (p.cold.length < 2 || p.pick !== null) throw new Oops('There is nothing to pick right now.');
        if (!['0', '1', 'same'].includes(String(b.choice))) throw new Oops('Pick one of the three.');
        p.pick = String(b.choice); store.save(p); return { ok: true };
      },
    },
    thinker: {
      cold(p, b) {
        if (!coldDue(p)) throw new Oops('There is no new problem right now.');
        const a = text(b.text, 'Your answer', 30, 3000); if (needsPause(a)) return PAUSE;
        p.cold.push({ key: coldKey(p), text: a }); store.save(p); return { ok: true };
      },
      draft(p, b) {
        const it = live(p); if (!it) throw new Oops('Your coach is still setting up.');
        if (p.open) return { ok: true };
        const d = text(b.text, 'Your thought', 30, 3000); if (needsPause(d)) return PAUSE;
        const own = detect(d, [it.habit])[it.habit] || null;
        p.open = { draft: d, habit: it.habit, variant: it.variant, intent: p.intents.length - 1, own, quote: own ? '' : pickQuote(d, it.habit, []) };
        store.save(p); return { ok: true };
      },
      finish(p, b) {
        const o = p.open; if (!o) throw new Oops('Start with a thought first.');
        const answer = String(b.answer || '').trim().slice(0, 2000), iff = text(b.iff, 'The “if”', 3, 200), then = text(b.then, 'The “then”', 3, 200);
        if (needsPause(answer, iff, then)) return PAUSE;
        const status = o.own ? 'own' : words(answer) >= 6 ? 'asked' : 'missing';
        const line = o.own || answer;
        p.rounds.push({ ...o, answer, iff, then, status, guess: Object.hasOwn(moveById, b.guess) ? b.guess : null, feel: !o.own && Object.hasOwn(FEEL, b.feel) ? b.feel : null, shared: b.share && line && status !== 'missing' ? line : null });
        p.open = null;
        // "Too much" changes the wording by itself. "This isn't me" is left for the coach to decide.
        const it = live(p); if (b.feel === 'much' && !o.own && it.habit === o.habit && it.variant === o.variant) p.intents.push({ ...it, variant: it.variant + 1 });
        store.save(p); return { ok: true };
      },
    },
  };

  const garden = (p) => p.rounds.map((r) => ({ habit: moveById[r.habit].short, status: r.status }));
  function view(token) {
    const k = store.byToken(token); if (!k || k.kind !== 'key') throw new Oops('This link doesn’t work any more. Start again from the home page.', 401);
    const p = store.get(k.parent), it = live(p);
    if (k.role === 'thinker') {
      return { role: 'thinker', name: p.thinker, other: p.coach, ready: Boolean(it), needed: ROUNDS_BEFORE_CHECK, garden: garden(p),
        cold: coldDue(p) ? { first: p.cold.length === 0, problem: COLD[coldKey(p)] } : null,
        open: p.open && { draft: p.open.draft, own: Boolean(p.open.own), quote: p.open.quote, question: wording(p.open.habit, p.open.variant), choices: choices(p.open.habit) },
        rounds: p.rounds.map((r) => ({ draft: r.draft, iff: r.iff, then: r.then, status: r.status })) };
    }
    const order = p.flip ? [1, 0] : [0, 1], both = p.cold.length === 2;
    return { role: 'coach', name: p.coach, other: p.thinker, invite: store.list('key', p.id).find((x) => x.role === 'thinker').token, needed: ROUNDS_BEFORE_CHECK, garden: garden(p), intent: it, coldIn: p.cold.length,
      last: p.rounds.length ? ((r) => ({ habit: r.habit, status: r.status, asked: r.own ? null : wording(r.habit, r.variant), shared: r.shared && redact(r.shared), guess: r.guess, guessRight: r.guess === r.habit, feel: r.feel || null }))(p.rounds.at(-1)) : null,
      stick: both ? { answers: order.map((i) => ({ problem: COLD[p.cold[i].key], text: redact(p.cold[i].text) })), pick: p.pick, after: p.pick === null ? null : String(order.indexOf(1)) } : null };
  }
  function act(token, name, body) {
    const k = store.byToken(token); if (!k || k.kind !== 'key') throw new Oops('This link doesn’t work any more.', 401);
    if (!Object.hasOwn(actions[k.role], name)) throw new Oops('That belongs to the other side.', 403);
    return actions[k.role][name](store.get(k.parent), body);
  }
  return { newPair, view, act, store };
}
/** The right habit and two others, in a steady order that doesn't give it away. */
export function choices(habit) {
  const ids = MOVES.map((m) => m.id), i = ids.indexOf(habit), set = [habit, ids[(i + 2) % 6], ids[(i + 4) % 6]];
  return ids.filter((x) => set.includes(x)).map((x) => ({ id: x, name: moveById[x].short }));
}
