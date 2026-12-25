// Two people, two devices. The two view functions are the wall:
// nothing reaches the other side unless it is listed there.
import { moveById, wording } from './moves.js';
import { guard, redact, concern } from './engine.js';
import { HI } from './hindi.js';
import { next, words, picks, stepOf, outcome, cards, flat, calm, deeper, DEEP, KINDS, DOORS, SINCE, LOW, PRIVATE, TAPS, HOW, TOPICS } from './loop.js';
import { TRY, ORDER, isHard, isNest, empty, bag, learn, keep, card, close, looking, lookBack, LOOK } from './nest.js';
import { options, learned, pipPick, agree, LINE } from './clue.js';
import { newId } from './id.js';

export class Oops extends Error { constructor(msg, status = 400) { super(msg); this.status = status; } }
export const ROUNDS_BEFORE_CHECK = 3, VISITS_PER_CARD = 3;
/** What a friend can tell their coach about being helped. A fixed list, so it never turns into a chat. */
export const KNOW = { ask: 'Ask me, don’t fix me', small: 'Give me smaller steps', time: 'I need time before I can talk', more: 'Check on me more often', less: 'Check on me less', good: 'Your questions help more than you think', easy: 'Easier questions, please', same: 'I like it the way it is' };
const DAY = 864e5, unseen = (door) => isHard(door) || PRIVATE.includes(door);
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
  p.nest ??= empty(); p.clues ??= [];
  if (p.clues.some((x) => !x.feel)) { p.clueRead = p.clues.slice(0, p.clueRead || 0).filter((x) => x.feel).length; p.clues = p.clues.filter((x) => x.feel); } // before stopping became private
  p.order ??= [p.firstCold, ...['cafe', 'app'].filter((k) => k !== p.firstCold), 'dance', 'club', 'shop', 'channel'];
  p.flips ??= [p.flip, p.id.charCodeAt(0) % 2 === 0, p.id.charCodeAt(1) % 2 === 0]; p.picks ??= p.pick === null || p.pick === undefined ? [] : [p.pick];
  for (const i of p.intents) i.set ??= [...Array(wording.count(i.habit)).keys()]; // before Pip chose, a coach sent one question
  if (p.open && !p.open.asks) p.open = null; for (const r of p.rounds) r.status = { own: 'clear', asked: 'clearer', missing: 'notyet' }[r.status] || r.status; // rounds from before the loop
  return p;
};

// Links are invitations, not keys. Each opens once, for one device, which then gets its own key.
const MOVE_FOR = 10 * 60_000, UNLOCKED_FOR = 60 * 60_000, TRIES = 5, GONE = 'This link has already been opened, or it has run out. Each one works once. Ask for a new one.';

export function core(store, hash = String, every = VISITS_PER_CARD) {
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
  const begin = (p, it, o) => { p.open = { ...o, habit: it.habit, set: it.set, mark: it.mark ?? null, offered: false, gentle: p.rounds.at(-1)?.why === 'rest', asks: [], ...(isNest(o.door) ? { bag: bag(p.nest, o.door), turn: p.rounds.filter((r) => r.door === o.door).length } : {}) }; p.open.now = next(p.open, p.rounds); };
  // How the coach's own pick landed. No words, and it waits until the visit is over. If there is no answer, nothing crosses, and the coach's side looks just as it did before.
  const landed = (p, o) => { const feel = o.led && o.asks.find((a) => a.stage === 'wide' && a.feel !== 'dunno')?.feel; if (feel) { p.clues.push({ kind: o.kind, habit: o.habit, v: o.set[0], pip: o.pip || null, feel, ...(o.hope ? { hope: o.hope } : {}) }); p.gave = null; } };
  const petalDue = (p) => p.petalAt === undefined || p.rounds.length - p.petalAt >= 3;
  // Three visits spent thinking in one week, and not one step tried.
  const circling = (p) => { const l = p.rounds.filter((r) => !r.stopped && (r.door || 'mind') === 'mind').slice(-3); return l.length === 3 && l.every((r) => Date.now() - (r.at || 0) < 7 * DAY && !['helped', 'nohelp'].includes(r.did)); };
  const packedHelped = (p, o) => (isNest(o.door) && o.asks.some((a) => a.stage === 'try' && a.feel === 'clearer' && a.v === p.nest.packed[o.door]) ? p.nest.packed[o.door] : null);
  const coldDue = (p) => p.cold.length < p.order.length && p.rounds.filter((r) => !r.stopped).length >= p.cold.length * ROUNDS_BEFORE_CHECK && !p.rounds.at(-1)?.stopped;
  const coldKey = (p) => p.order[p.cold.length];
  const checkReady = (p) => p.cold.length >= 2 * p.picks.length + 2;

  const actions = {
    coach: {
      intent(p, b) {
        if (!Object.hasOwn(moveById, b.habit)) throw new Oops('Pick one habit.');
        const all = [...Array(wording.count(b.habit)).keys()], set = Array.isArray(b.set) ? all.filter((v) => b.set.includes(v)) : all; if (!set.length) throw new Oops('Leave at least one question ticked.');
        const mark = Number.isInteger(b.mark) && set.includes(b.mark) ? b.mark : null, it = { note: text(b.note || '', 'Your note', 0, 800), habit: b.habit, set, mark };
        const w = worry(b.okay, null, it.note); if (w) return w.kind === 'soft' ? w : { pause: true, kind: 'other' };
        if (set.some((v) => guard(wording(it.habit, v), { note: it.note }))) throw new Oops('Pip can’t carry one of those. Untick it or change your note.');
        p.intents.push(it); store.save(p); return { ok: true };
      },
      // The wrong person opened it? Before anything is written, the coach can close that door and make a new link. After that, nobody can.
      reinvite(p) { if (!untouched(p)) throw new Oops('They’ve already started, so their side is closed to everyone else. Start a new pair instead.'); for (const x of keys(p.id, 'thinker')) store.drop(x.id); addKey(p.id, 'thinker'); return { ok: true }; },
      // They looked at the newest card.
      gotit(p) { p.read = cards(p.rounds, every, unseen).length; store.save(p); return { ok: true }; },
      // One question out, another from the same habit in. The old results stay.
      swap(p, b) {
        const it = live(p), v = Number(b.v); if (!it || !it.set.includes(v)) throw new Oops('That question isn’t in use any more.');
        const spare = [...Array(wording.count(it.habit)).keys()].filter((x) => !it.set.includes(x)), set = [...it.set.filter((x) => x !== v), ...spare.slice(0, 1)].sort((x, y) => x - y); if (!set.length) throw new Oops('That was the only one. Pick something else to work on.');
        p.intents.push({ ...it, set, mark: it.mark === v ? null : it.mark }); store.save(p); return { ok: true };
      },
      mark(p, b) { const it = live(p); if (!it || !it.set.includes(Number(b.v))) throw new Oops('Pick one of your questions.'); p.intents.push({ ...it, mark: Number(b.v) }); store.save(p); return { ok: true }; },
      // They have called, visited or written, outside Pip.
      reached(p) { p.reach = false; store.save(p); return { ok: true }; },
      // One small thing for one kind of hard moment. The coach picks from the list and never writes, so it can't turn into a chat.
      pack(p, b) { if (!isNest(b.w) || (b.p && !ORDER[b.w].includes(b.p))) throw new Oops('Pick one from the list.'); if (b.p && p.nest.packed[b.w] !== b.p) p.nest.packed[b.w] = b.p; else delete p.nest.packed[b.w]; store.save(p); return { ok: true }; },
      // Their guess, for one real problem. They can only pick from the list, so it can't turn into a chat.
      answer(p, b) {
        const c = p.clue; if (!c || c.id !== b.id) throw new Oops('They took that one back, or started without it.'); if (c.pick) throw new Oops('You’ve already picked a question for this one.');
        const list = options(c.kind, live(p)?.habit, p.clues), q = list[Number(b.i)]; if (!q) throw new Oops('Pick one of these questions.');
        // What they hope it will do. It stays on their own side, and comes back beside how the question felt.
        const hope = text(b.hope || '', 'That line', 0, LINE), w = worry(b.okay, null, hope); if (w) return w.kind === 'soft' ? w : { pause: true, kind: 'other' };
        c.pick = { habit: q.habit, v: q.v, pip: pipPick(c.kind, list, p.clues) }; p.gave = { habit: q.habit, v: q.v, at: Date.now() }; if (hope) c.pick.hope = hope; store.save(p); return { ok: true };
      },
      heardback(p) { p.clueRead = p.clues.length; store.save(p); return { ok: true }; },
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
        const door = Object.hasOwn(DOORS, b.door) || isNest(b.door) ? b.door : 'mind', d = text(b.text || '', 'Your thought', door === 'mind' ? 30 : 0, 3000); const w = worry(b.okay, mind, d); if (w) return w;
        if (door === 'mind' && !Object.hasOwn(KINDS, b.kind)) throw new Oops('Pick what this is, mostly.');
        const since = Object.hasOwn(SINCE, b.since) ? b.since : null, run = [...p.rounds].reverse().findIndex((r) => !LOW.includes(r.door)), lows = run < 0 ? p.rounds.length : run;
        const before = p.rounds.slice(-6).filter((r) => r.door === door).length, tell = (door === 'sleep' && since === 'long') || (['panic', 'sleep'].includes(door) && before >= 2); // worth a doctor, whatever the cause
        begin(p, it, { door, tell, draft: d, kind: door === 'mind' ? b.kind : null, start: scale(b.clear), back: null, support: !p.rounds.slice(-2).some((r) => r.checked) && (tell || (LOW.includes(door) || ['fog', 'lonely', 'shame'].includes(door)) && since === 'long' || LOW.includes(door) && lows >= 2) }); store.save(p); return { ok: true };
      },
      // "Ask my coach to pick a question for this one." Only the kind of thing and one line go across. The rest stays here.
      clue(p, b, mind) {
        if (!live(p)) throw new Oops('Your coach is still setting up.'); if (p.open) throw new Oops('Finish with Pip first.'); if (p.clue) throw new Oops('You’ve already asked about something. Take it back first.');
        const d = text(b.text || '', 'Your thought', 30, 3000), line = text(b.line || '', 'That line', 0, LINE), w = worry(b.okay, mind, d, line); if (w) return w; if (!Object.hasOwn(KINDS, b.kind)) throw new Oops('Pick what this is, mostly.');
        p.clue = { id: newId(6), kind: b.kind, line, draft: d, start: scale(b.clear), pick: null }; store.save(p); return { ok: true };
      },
      unclue(p) { p.clue = null; store.save(p); return { ok: true }; },
      // They don't have to wait: Pip can think it through with them meanwhile, and the coach's question can still come later.
      now(p) { const c = p.clue; if (!c || p.open) throw new Oops('There is nothing to start.'); begin(p, live(p), { door: 'mind', draft: c.draft, kind: c.kind, start: c.start, back: null }); store.save(p); return { ok: true }; },
      led(p) {
        const c = p.clue; if (!c?.pick || p.open) throw new Oops('There is no question waiting.'); begin(p, { habit: c.pick.habit, set: [c.pick.v] }, { door: 'mind', draft: c.draft, kind: c.kind, start: c.start, back: null, led: true });
        Object.assign(p.open, { now: { stage: 'wide', v: c.pick.v }, offered: true, pip: c.pick.pip || null, hope: c.pick.hope || null }); p.clue = null; store.save(p); return { ok: true };
      },
      // Two weeks of this, or three low visits in a row, is more than a question can hold. Pip says so, and asks plainly. The reply is never kept.
      heard(p, b) {
        const o = p.open; if (!o?.support) return { ok: true }; if (b.reply === 'yes') { p.open = null; store.save(p); return { pause: true, kind: 'told' }; }
        o.support = false; o.checked = true; store.save(p); return { ok: true };
      },
      // The second look, days later.
      look(p, b) { if (!Object.hasOwn(LOOK, b.a) && b.a !== 'skip') throw new Oops('Pick one of the four.'); lookBack(p.nest, b.a); store.save(p); return { ok: true }; },
      // "This may need something different." Staying is always one of the choices.
      stay(p) { if (p.open) { p.open.offered = true; p.open.offer = false; store.save(p); } return { ok: true }; },
      turn(p) { if (p.open) landed(p, p.open); p.open = null; store.save(p); return { ok: true }; },
      quiet(p, b) { p.quiet = b.on === true; store.save(p); return { ok: true }; },
      // "How did it go?" A step that helped closes. One that didn't becomes the next round. One that hasn't happened is fine, unless they ask for a smaller one. Nobody has to answer.
      checkin(p, b) {
        const r = waiting(p); if (!r || p.open) throw new Oops('There is no step to look back on.'); if (!HOW.includes(b.how) && b.how !== 'skip') throw new Oops('Pick one of the four.');
        r.did = b.how; const it = live(p);
        // On an empty day an undone step is just noted. Nobody gets asked why they couldn't.
        if ((b.how === 'nohelp' || (b.how === 'notyet' && b.smaller === true)) && !LOW.includes(r.door) && !isHard(r.door) && r.door !== 'okay') begin(p, it, { door: r.door || 'mind', draft: r.draft, kind: r.kind, start: Math.min(3, r.end), back: b.how, about: r.step });
        store.save(p); return { ok: true };
      },
      ask(p, b, mind) {
        const o = p.open; if (!o || o.now.end || o.support) throw new Oops('Start with a thought first.'); if (Number(b.n) !== o.asks.length) return { ok: true }; // a double tap
        if (!TAPS.includes(b.feel) || (b.feel === 'notme' && o.now.stage !== 'wide')) throw new Oops('Tap how that question felt.');
        const a = String(b.text || '').trim().slice(0, 2000), w = worry(b.okay, mind, a); if (w) return w;
        const { stage, v } = o.now, mine = ['after', 'later'].includes(stage); if (stage === 'try') learn(p.nest, o.door, v, b.feel); if (mine && a && b.feel !== 'heavier') keep(p.nest, stage === 'later' ? '*' : o.door, a);
        o.asks.push({ ...o.now, answer: stage === 'try' || mine ? '' : a, feel: b.feel }); // what they write while trying something is never kept
        o.now = next(o, p.rounds);
        o.offer = !o.offered && !o.now.end && !LOW.includes(o.door) && !o.back && o.asks.filter((x) => x.feel !== 'clearer').length >= 2; store.save(p); return { ok: true };
      },
      // What they worked out, in their own words. Theirs to keep or remove.
      forget(p, b) { const r = p.rounds[Number(b.i)]; if (r?.deep) delete r.deep; store.save(p); return { ok: true }; },
      unkeep(p, b) { p.nest.own = p.nest.own.filter((x) => x.id !== b.id); store.save(p); return { ok: true }; },
      stop(p) { const o = p.open; if (!o || o.now.end) throw new Oops('Start with a thought first.'); o.now = { end: 'stop' }; store.save(p); return { ok: true }; },
      // "That's enough for today." One tap, nothing to fill in, and the coach isn't told: no dots, no feeling, no sign that a visit happened.
      // It is kept on their own side only, so the safety questions still work.
      enough(p) {
        const o = p.open; if (!o || o.support) throw new Oops('Start with a thought first.');
        if (isNest(o.door)) close(p.nest, o.door, o.asks);
        p.rounds.push({ stopped: true, led: Boolean(o.led), at: Date.now(), mark: null, quiet: true, door: o.door, reach: false, checked: Boolean(o.checked), draft: o.draft, kind: o.kind, habit: o.habit, start: o.start, end: o.start, back: o.back, asks: o.asks, why: o.now.end || 'stop', step: stepOf(o.asks), status: 'notyet', share: 'none', topic: null, did: null }); p.open = null; store.save(p); return { ok: true };
      },
      // Asking to be checked on is its own thing, and never says why.
      reach(p) { p.reach = true; store.save(p); return { ok: true }; },
      finish(p, b, mind) {
        const o = p.open; if (!o || !o.now.end) throw new Oops('Finish with Pip first.'); const end = scale(b.clear), step = stepOf(o.asks), can = calm(o, p.rounds.at(-1)) ? deeper(o.kind, o.start, end, step) : [], ok = can.includes(b.deepk) ? b.deepk : null, said = ok ? text(b.deep || '', 'Your answer', 0, 2000) : '', w = worry(b.okay, mind, said); if (w) return w;
        const share = ['all', 'step'].includes(b.share) && !unseen(o.door) ? b.share : 'none';
        const gift = packedHelped(p, o); if (b.thanks === true && gift && !p.nest.thanks.includes(gift)) p.nest.thanks.push(gift);
        if (isNest(o.door)) close(p.nest, o.door, o.asks);
        if (b.reach === true) p.reach = true; if (b.petal === true && petalDue(p) && !unseen(o.door)) { p.petals = (p.petals || 0) + 1; p.petalAt = p.rounds.length; }
        if (o.door === 'okay' && Array.isArray(b.know)) { const k = b.know.filter((x) => Object.hasOwn(KNOW, x)).slice(0, 2); if (k.length) p.know = k; }
        landed(p, o); p.rounds.push({ ...(can.length ? { deepAsked: true } : {}), ...(said ? { deep: { k: ok, text: said } } : {}), led: Boolean(o.led), at: Date.now(), mark: o.mark ?? null, quiet: Boolean(p.quiet), door: o.door, reach: b.reach === true, checked: Boolean(o.checked), draft: o.draft, kind: o.kind, habit: o.habit, start: o.start, end, back: o.back, asks: o.asks, why: o.now.end, step, status: outcome(o.start, end), share, topic: TOPICS.includes(b.topic) ? b.topic : null, did: null }); p.open = null; store.save(p); return { ok: true };
      },
    },
  };

  // What someone chose to send, word for word. Nothing else about that visit comes with it.
  const sent = (r) => (r.asks ? { lines: r.share === 'all' ? r.asks.filter((a) => a.answer).map((a) => ({ q: words(a, r.habit), a: redact(a.answer) })).concat(r.deep ? [{ q: DEEP[r.deep.k], a: redact(r.deep.text) }] : []) : [], step: r.step && r.share !== 'none' ? redact(r.step) : null, topic: r.topic } : { lines: r.shared ? [{ q: wording(r.habit, r.variant || 0), a: redact(r.shared) }] : [], step: null, topic: r.topic || null });
  const garden = (p) => p.rounds.filter((r) => !r.stopped).map((r) => ({ status: r.status }));
  function view(token, lang) {
    const hi = lang === 'hi';
    const { k, locked } = enter(token), p = upgrade(store.get(k.parent)), it = live(p);
    if (!k.dev || locked) return { [k.dev ? 'locked' : 'claim']: true, move: Boolean(k.until), role: k.role, name: p[k.role], other: p[k.role === 'coach' ? 'thinker' : 'coach'] };
    const way = { devices: keys(p.id, k.role).filter((x) => x.dev).length, pin: Boolean(k.pin) };
    const say = (q, habit) => (hi ? (q.stage === 'wide' ? HI.ask[habit][q.v % HI.ask[habit].length] : HI.loop[q.stage][q.v]) : words(q, habit));
    if (k.role === 'thinker') {
      return { ...way, role: 'thinker', name: p.thinker, other: p.coach, ready: Boolean(it), needed: ROUNDS_BEFORE_CHECK, garden: garden(p),
        cold: p.rounds.length && coldDue(p) && !LOW.includes(p.rounds.at(-1).door) && !isHard(p.rounds.at(-1).door) ? { first: p.cold.length === 0, problem: hi ? HI.cold[coldKey(p)] : COLD[coldKey(p)] } : null,
        found: p.rounds.map((r, i) => ({ i, k: r.deep?.k, text: r.deep?.text, first: r.draft })).filter((x) => x.k && x.k !== 'why').slice(-3).reverse(), coldIn: p.cold.length, quiet: Boolean(p.quiet), petal: petalDue(p), circling: !p.open && circling(p), look: !p.open && looking(p.nest) ? { name: card(p.nest, looking(p.nest).door, looking(p.nest).id, hi).name } : null,
        clue: p.clue && !p.open ? { kind: p.clue.kind, line: p.clue.line, ready: Boolean(p.clue.pick) } : null, checkin: !p.open && waiting(p) ? { step: waiting(p).step } : null,
        nest: { own: p.nest.own.map(({ id, text }) => ({ id, text })), helped: [...new Set(Object.entries(p.nest.stats).filter(([k, x]) => x.l > x.h && TRY[k.split(':')[1]]).map(([k]) => k.split(':')[1]))].map((id) => card(p.nest, '', id, hi).name) },
        open: p.open && ((o) => ({ first: o.draft || '', calm: calm(o, p.rounds.at(-1)), kind: o.kind || null, led: Boolean(o.led), tell: Boolean(o.tell), offer: Boolean(o.offer), unseen: unseen(o.door || 'mind'), card: o.now.stage === 'try' ? card(p.nest, o.door, o.now.v, hi) : null, gift: Boolean(packedHelped(p, o)), door: o.door || 'mind', support: Boolean(o.support), picks: o.now.end ? null : picks(o.now), n: o.asks.length, back: o.back, about: o.about || null, end: o.now.end || null, stage: o.now.stage || null, question: o.now.end || o.now.stage === 'try' ? null : say(o.now, o.habit), start: o.start, step: stepOf(o.asks), lines: o.asks.filter((a) => a.answer).map((a) => ({ q: say(a, o.habit), a: a.answer, sent: redact(a.answer) })), sentStep: redact(stepOf(o.asks) || ''), ledFeel: Boolean(o.led && o.asks.some((x) => x.stage === 'wide' && x.feel !== 'dunno')) }))(p.open) };
    }
    const c = checkReady(p) ? p.picks.length : p.picks.length - 1, order = p.flips[c] ? [1, 0] : [0, 1], picked = p.picks[c] ?? null;
    const right = p.picks.filter((x, i) => x === String((p.flips[i] ? [1, 0] : [0, 1]).indexOf(1))).length;
    // The wall. Nothing here moves when the other person visits, except what they sent, and a card after every few ordinary visits.
    const list = cards(p.rounds, every, unseen), say2 = (x) => ({ ...x, q: wording(x.habit, x.v) });
    const cl = p.clue, qa = (x) => ({ kind: x.kind, feel: x.feel, hope: x.hope || null, q: wording(x.habit, x.v) });
    // Once a question is sent, this side stays the same whether it is opened, stopped, refused or left alone.
    const g = p.gave || (cl?.pick && { ...cl.pick, at: Date.now() });
    return { ...way, gave: g && Date.now() - g.at < 14 * DAY && !(cl && !cl.pick) ? wording(g.habit, g.v) : null, clue: cl && !cl.pick ? { id: cl.id, kind: cl.kind, line: redact(cl.line), options: options(cl.kind, it?.habit, p.clues).map(({ short, q, aim }) => ({ short, q, aim })), before: p.clues.filter((x) => x.kind === cl.kind && x.feel).slice(-2).map(qa) } : null, back: p.clues.length > (p.clueRead || 0) ? ((x) => ({ ...qa(x), pip: x.pip ? { same: x.pip.habit === x.habit && x.pip.v === x.v, q: wording(x.pip.habit, x.pip.v) } : null }))(p.clues.at(-1)) : null, agree: agree(p.clues), picks: p.clues.filter((x) => x.feel).map((x) => x.feel), learned: learned(p.clues),
      role: 'coach', name: p.coach, other: p.thinker, every, invite: keys(p.id, 'thinker').find((x) => !x.dev && !x.until)?.token || null, intent: it,
      cards: list.slice(-4).map((x) => ({ ...x, results: x.results.map(say2), mark: x.mark && say2(x.mark) })), isNew: list.length > (p.read || 0), ...(it ? flat(list, it.habit) : { swap: [], pack: false }),
      sent: p.rounds.map(sent).filter((x) => x.lines.length || x.step || x.topic).slice(-4).reverse(), reach: Boolean(p.reach), petals: p.petals || 0, know: p.know || [], packed: p.nest.packed, thanks: p.nest.thanks,
stick: c >= 0 ? { check: c + 1, right, of: p.picks.length, answers: order.map((i) => ({ problem: COLD[p.cold[2 * c + i].key], text: redact(p.cold[2 * c + i].text) })), pick: picked, after: picked === null ? null : String(order.indexOf(1)) } : null };
  }
  function act(token, name, body, mind = null) {
    const { k, locked } = enter(token);
    if (!k.dev) { if (name !== 'claim') throw new Oops('Open this link first.', 403); if (!k.until && k.role === 'thinker' && body.adult !== true) throw new Oops('Pip is for people aged 18 and over, for now.', 403); store.drop(k.id); return { key: addKey(k.parent, k.role, { dev: true }), role: k.role }; }
    if (name === 'unlock') return doors.unlock(k, body); if (locked) throw new Oops('Unlock Pip with your PIN first.', 423);
    if (Object.hasOwn(doors, name)) return doors[name](k, body);
    // Either person can wipe the pair. It holds both people's words, so it goes for both.
    if (name === 'delete') { store.wipe(k.parent); return { gone: true }; }
    if (!Object.hasOwn(actions[k.role], name)) throw new Oops('That belongs to the other side.', 403);
    return actions[k.role][name](upgrade(store.get(k.parent)), body, mind);
  }
  // Which of the coach's questions is being asked. Only the made-up example uses this.
  const asking = (token) => store.get(enter(token).k.parent).open?.now.v;
  return { newPair, view, act, store, asking };
}
