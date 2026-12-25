// The loop, checked on every path a person could take through it, not on a few examples.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MOVES, wording } from '../lib/moves.js';
import { ASK, KINDS, MOST, TAPS, DOORS, ROUTES, OPEN, PICKS, NOTES, LOW, SINCE, suits, next, DEEP, CHANGED, deeper, words, picks, outcome, cards, flat, PRIVATE } from '../lib/loop.js';
import { guard } from '../lib/engine.js';
import { HI, WORDS } from '../lib/hindi.js';
import { core } from '../lib/core.js';
import { desk } from '../lib/desk.js';

const all = (h) => [...Array(wording.count(h)).keys()];
/** Walks every possible run of taps from one starting point. */
function walk(o, seen) {
  const q = next(o); if (q.end) { seen(o, q.end); return; }
  if (q.stage === 'wide' && ROUTES[o.door || 'mind'].earn) assert.ok(OPEN[o.habit].includes(q.v), 'only questions that make sense without a named problem'); const line = words(q, o.habit); assert.ok(line, 'there is always a real question'); assert.ok(!o.asks.some((a) => words(a, o.habit) === line), `asked twice: ${line}`);
  if (q.stage === 'wide') assert.ok(o.set.includes(q.v), 'only what the coach approved');
  for (const feel of TAPS) if (feel !== 'notme' || q.stage === 'wide') walk({ ...o, asks: [...o.asks, { ...q, feel }] }, seen);
}
test('every path ends, stays short, keeps the coach’s question in, and never pushes someone who is hurting', () => {
  let paths = 0; const long = {};
  for (const m of MOVES) for (const set of [all(m.id), ...all(m.id).map((v) => [v])]) for (const kind of Object.keys(KINDS)) for (const start of [1, 2, 3, 4, 5]) for (const back of [null, 'nohelp', 'notyet']) {
    if (back && start > 3) continue;
    walk({ habit: m.id, set, kind, start, back, gentle: false, asks: [] }, (o, end) => {
      paths += 1; const n = o.asks.length, heavy = o.asks.filter((a) => a.feel === 'heavier').length, at = (s) => o.asks.some((a) => a.stage === s); long[n] = (long[n] || 0) + 1;
      assert.ok(n >= 1 && n <= MOST); assert.ok(heavy <= 2); if (heavy === 2) { assert.equal(end, 'rest'); assert.equal(o.asks.at(-1).feel, 'heavier', 'it stops at once'); }
      if (heavy < 2) { assert.ok(at('step') || at('tiny'), 'it always reaches a small step'); if (back !== 'notyet') assert.ok(at('wide'), 'the coach’s question is always asked'); }
      if (o.asks.every((a) => a.feel === 'clearer')) assert.ok(n <= 3, 'when it is working, it is quick');
    });
  }
  console.log(`# ${paths.toLocaleString('en')} paths checked; questions asked: ${JSON.stringify(long)}`); assert.ok(paths > 50_000);
});
test('the other ways in: no blank walls, no coach’s question before it is earned, and gentle where it has to be', () => {
  let paths = 0;
  for (const door of Object.keys(DOORS).filter((d) => d !== 'mind')) for (const m of MOVES) for (const start of [1, 3, 5]) for (const back of ['fog', 'much'].includes(door) ? [null, 'nohelp', 'notyet'] : [null]) walk({ door, habit: m.id, set: all(m.id), kind: null, start, back, gentle: false, asks: [] }, (o, end) => {
    paths += 1; const n = o.asks.length, heavy = o.asks.filter((a) => a.feel === 'heavier').length, at = (s) => o.asks.findIndex((a) => a.stage === s), w = at('wide');
    assert.ok(n >= 1 && n <= ROUTES[door].most);
    if (LOW.includes(door) || door === 'okay') assert.equal(w, -1, 'nobody who feels empty is asked to argue the other side'); else if (w >= 0 && !back) assert.ok(o.asks.slice(0, w).some((a) => a.feel === 'clearer'), 'only once something feels lighter');
    if (door === 'numb') { assert.ok(n <= 3 && heavy <= 1); if (heavy) assert.equal(end, 'rest'); }
    if (end !== 'rest') assert.ok(at(ROUTES[door].path.at(-1)) >= 0 || at('tiny') >= 0, 'it always ends on something small');
  });
  console.log(`# ${paths.toLocaleString('en')} more paths for the other ways in`); assert.ok(paths > 5000);
});
test('“I don’t know” is an answer: the next question is easier, never the end', () => {
  const o = { door: 'mind', habit: 'view', set: all('view'), kind: 'person', start: 2, back: null, asks: [] }, a = next(o), b = next({ ...o, asks: [{ ...a, feel: 'dunno' }] }); assert.equal(b.stage, 'name'); assert.ok(picks(b).length > 3, 'something to point at');
  const c = next({ ...o, asks: [{ stage: 'see', v: 0, feel: 'clearer' }, { stage: 'wide', v: 0, feel: 'clearer' }, { stage: 'step', v: 0, feel: 'dunno' }] }); assert.equal(c.stage, 'tiny'); assert.ok(picks(c));
});
test('every question is a question, suits something, and exists in Hindi', () => {
  for (const s of Object.keys(ASK).filter((k) => k !== 'back')) { if (suits[s]) assert.equal(suits[s].length, ASK[s].length); assert.equal(HI.loop[s].length, ASK[s].length); for (const q of ASK[s]) assert.equal(guard(q), null, q); }
  for (const k of ['nohelp', 'notyet']) { assert.equal(guard(ASK.back[k]), null); assert.ok(HI.loop.back[k]); }
  for (const m of MOVES) { assert.equal(suits[m.id].length, wording.count(m.id)); assert.equal(HI.ask[m.id].length, wording.count(m.id)); }
  for (const x of [...Object.values(PICKS).flatMap((p) => Object.values(p).flat()), ...Object.values(DOORS), ...Object.values(SINCE), ...Object.values(NOTES), ...Object.values(DEEP), ...Object.values(CHANGED)]) assert.ok(WORDS[x], `no Hindi for: ${x}`);
  for (const s of Object.values(suits).flat()) assert.ok(s.every((k) => KINDS[k]));
});
test('it changes with the person', () => {
  const o = (x) => ({ habit: 'view', set: all('view'), kind: 'person', start: 2, back: null, asks: [], ...x }), stage = (x) => next(o(x)).stage;
  assert.equal(stage({}), 'see'); assert.equal(stage({ start: 5 }), 'wide', 'someone already clear skips ahead');
  const see = { stage: 'see', v: 1 }; assert.equal(stage({ asks: [{ ...see, feel: 'clearer' }] }), 'wide'); assert.equal(stage({ asks: [{ ...see, feel: 'same' }] }), 'see'); assert.equal(stage({ asks: [{ ...see, feel: 'heavier' }] }), 'ease');
  assert.notEqual(next(o({ kind: 'ahead' })).v, next(o({ kind: 'person' })).v, 'a different kind of moment gets a different question');
});
test('rounds do not repeat the same question while there are others', () => { const past = [], got = []; for (let i = 0; i < 5; i++) { const o = { habit: 'view', set: all('view'), kind: 'person', start: 5, back: null, asks: [] }, q = next(o, past); got.push(q.v); past.push({ habit: 'view', asks: [{ ...q, feel: 'clearer' }] }); } assert.equal(new Set(got).size, 5); });
test('the person’s own numbers decide the flower', () => { assert.equal(outcome(1, 4), 'clear'); assert.equal(outcome(1, 2), 'clearer'); assert.equal(outcome(3, 3), 'notyet'); assert.equal(outcome(3, 1), 'notyet'); assert.equal(outcome(5, 5), 'clear'); });
test('results come in threes, without order, and never from a hard day', () => {
  const r = (x) => ({ door: 'mind', habit: 'view', mark: 0, start: 2, end: 4, asks: [{ stage: 'wide', v: 0, feel: 'clearer' }], ...x }), c = (l) => cards(l, 3, (d) => PRIVATE.includes(d) || d === 'panic');
  assert.equal(c([r(), r()]).length, 0); assert.equal(c([r(), r(), r({ door: 'numb' }), r({ door: 'panic' }), r({ quiet: true })]).length, 0); const a = r({ start: 1, end: 5 }), b = r({ start: 3, end: 3, asks: [{ stage: 'wide', v: 0, feel: 'heavier' }] }), d = r({ start: 1, end: 2, asks: [{ stage: 'wide', v: 1, feel: 'dunno' }] });
  assert.deepEqual(c([a, b, d]), c([d, a, b])); assert.deepEqual(c([a, b, d])[0].results, [{ habit: 'view', v: 0, feels: ['clearer', 'heavier'] }]); assert.deepEqual(c([a, b, d])[0].mark, { habit: 'view', v: 0 });
  const bad = r({ asks: [{ stage: 'wide', v: 2, feel: 'same' }] }); assert.deepEqual(flat(c([bad, bad, r()]), 'view').swap, [2]); assert.equal(flat(c(Array(6).fill(bad)), 'view').pack, true); assert.deepEqual(flat(c([bad, bad, r()]), 'cost').swap, []);
});

const D = 'Sam ignored me at lunch again and I am done with him.', start = () => { const svc = core(desk()), p = svc.newPair('A', 'B'); p.thinker = svc.act(p.thinker, 'claim', { adult: true }).key; svc.act(p.coach, 'intent', { habit: 'view' }); return { ...p, act: (n, b) => svc.act(p.thinker, n, b), me: () => svc.view(p.thinker), boss: () => svc.view(p.coach), coach: (n, b) => svc.act(p.coach, n, b) }; };
const answer = (x, text, feel = 'clearer') => x.act('ask', { text, feel, n: x.me().open.n });
function round(x, share = 'none') { x.act('draft', { text: D, kind: 'person', clear: 2 }); answer(x, 'Papaya he walked past me'); answer(x, 'Mango maybe he was tired'); answer(x, 'Walnut I will ask him on Friday'); assert.equal(x.me().open.end, 'done'); x.act('finish', { clear: 4, share, topic: 'Friends' }); }
test('a full round, then the step comes back next time', () => {
  const x = start(); round(x, 'step'); const c = x.boss(); assert.match(c.sent[0].step, /Walnut/); assert.equal(c.cards.length, 0); assert.ok(!/Papaya|Mango|ignored/.test(JSON.stringify(c)));
  assert.match(x.me().checkin.step, /Walnut/); x.act('checkin', { how: 'notyet', smaller: true }); assert.equal(x.me().open.question, ASK.back.notyet); answer(x, 'I was scared he would laugh'); assert.equal(x.me().open.stage, 'step', 'not done yet means a smaller step, not a new lecture');
  answer(x, 'I will send him one text tonight'); x.act('finish', { clear: 4, share: 'none' }); x.act('checkin', { how: 'helped' }); assert.equal(x.me().checkin, null); assert.equal(x.me().open, null); round(x);
  const k = x.boss().cards[0]; assert.equal(k.dots.length, 3); assert.ok(k.results.length); assert.ok(!/did|notyet|helped|"at"|status/.test(JSON.stringify(x.boss().cards)));
});
test('a step that did not help goes back to the coach’s questions', () => { const x = start(); round(x); x.act('checkin', { how: 'nohelp' }); assert.equal(x.me().open.question, ASK.back.nohelp); answer(x, 'He still said nothing'); assert.equal(x.me().open.stage, 'wide'); });
test('private means private, and sharing all shares answers but never the first message', () => { const x = start(); round(x, 'none'); assert.ok(!/Papaya|Mango|Walnut|ignored/.test(JSON.stringify(x.boss()))); const y = start(); round(y, 'all'); const s = JSON.stringify(y.boss()); assert.ok(/Papaya/.test(s) && /Mango/.test(s) && !/ignored/.test(s)); });
test('stopping early, double taps and distress are all safe', () => {
  const x = start(); x.act('draft', { text: D, kind: 'person', clear: 1 }); x.act('ask', { text: 'one two three', feel: 'same', n: 0 }); x.act('ask', { text: 'again', feel: 'same', n: 0 }); assert.equal(x.me().open.n, 1);
  assert.equal(x.act('ask', { text: 'I want to die', feel: 'same', n: 1 }).kind, 'self'); assert.equal(x.me().open.n, 1); assert.throws(() => x.act('finish', { clear: 3 })); x.act('stop', {}); x.act('finish', { clear: 1 }); assert.equal(x.me().checkin, null);
  assert.throws(() => x.act('draft', { text: D, kind: 'nonsense', clear: 2 })); assert.throws(() => x.act('draft', { text: D, kind: 'past', clear: 9 }));
});

test('someone who comes in empty: nothing to write, no door shown to the coach, and rest is not a task', () => {
  const x = start(); x.act('draft', { door: 'numb', clear: 1, since: 'days' }); const q = x.me().open; assert.equal(q.stage, 'gentle'); assert.ok(q.picks); answer(x, 'Lying down', 'same'); while (x.me().open.stage !== 'tiny') answer(x, '', 'same'); answer(x, 'Nothing, just rest', 'clearer'); assert.equal(x.me().open.step, null);
  x.act('finish', { clear: 2, share: 'none' }); assert.equal(x.me().checkin, null); assert.ok(!/numb|gentle|"door"|days|Lying|support|checked/.test(JSON.stringify(x.boss()))); assert.equal(x.boss().reach, false);
  x.act('draft', { door: 'flat', clear: 1 }); answer(x, 'Music'); answer(x, 'Open a window'); x.act('finish', { clear: 2, share: 'step', reach: true }); assert.equal(x.boss().reach, true); assert.equal(x.boss().sent.length, 0, 'nothing from a low day, even by accident'); x.coach('reached', {}); assert.equal(x.boss().reach, false);
  x.act('checkin', { how: 'notyet' }); assert.equal(x.me().open, null, 'nobody is asked why they could not');
});
test('two weeks, or three low visits in a row, is met with help and one plain question', () => {
  const x = start(), low = (since) => x.act('draft', { door: 'numb', clear: 1, since }), end = () => { x.act('stop', {}); x.act('finish', { clear: 1 }); };
  low('long'); assert.equal(x.me().open.support, true); assert.throws(() => answer(x, 'Lying down')); assert.equal(x.act('heard', { reply: 'yes' }).kind, 'told'); assert.equal(x.me().open, null); assert.equal(x.me().garden.length, 0, 'nothing kept');
  low('long'); x.act('heard', { reply: 'no' }); assert.equal(x.me().open.support, false); end(); low('long'); assert.equal(x.me().open.support, false, 'not every single time'); end(); low('today'); end(); low('today'); assert.equal(x.me().open.support, true); x.act('heard', { reply: 'skip' }); assert.ok(x.me().open.question);
  const y = start(); y.act('draft', { door: 'okay', clear: 4, since: 'long' }); assert.equal(y.me().open.support, false); assert.equal(y.act('draft', {}).ok, true);
  const z = start(); assert.equal(z.act('draft', { door: 'numb', clear: 1, text: 'I want to die' }).kind, 'self'); assert.equal(z.me().open, null);
});

// ---------- one deeper thought, only when there's room for it ----------
const go = (x, kind = 'person', feel = 'clearer', clear = 2) => { x.act('draft', { text: D, kind, clear }); while (!x.me().open.end) answer(x, 'Papaya I will ask him on Friday', x.me().open.stage === 'wide' ? feel : 'clearer'); };
test('the deeper question fits the visit: words for what changed, or a reason for the step', () => {
  const always = ['guess', 'new', 'unsure']; assert.deepEqual(deeper('person', 2, null, 'x'), [], 'not before they say how clear it is'); assert.deepEqual(deeper('person', 2, 4, 'x'), ['now', ...always]); assert.deepEqual(deeper('ahead', 2, 4, 'x'), ['why', ...always]); assert.deepEqual(deeper('person', 3, 3, 'x'), ['why', ...always]); assert.deepEqual(deeper('person', 3, 2, null), always, 'less clear can still mean better thinking');
});
test('it is optional, never twice running, and never after a heavy, low or hard visit', () => {
  const x = start(); go(x); assert.equal(x.me().open.calm, true); const n = x.me().open.n; assert.ok(n <= MOST); x.act('finish', { clear: 4 }); assert.equal(x.me().open, null, 'empty is fine'); x.act('checkin', { how: 'helped' }); go(x); assert.equal(x.me().open.calm, false, 'not two visits in a row'); x.act('finish', { clear: 4 }); x.act('checkin', { how: 'helped' }); go(x, 'person', 'heavier'); assert.equal(x.me().open.calm, false, 'nothing extra after something heavy');
  for (const door of ['numb', 'flat', 'much', 'fog', 'okay', 'panic', 'big']) { const y = start(); y.act('draft', { door, clear: 1 }); y.act('stop'); assert.equal(y.me().open.calm, false, door); }
});
test('how it felt and what changed are kept apart: less clear can still come with a changed mind', () => {
  const x = start(); go(x, 'person', 'same', 3); const plain = start(); go(plain, 'person', 'same', 3); plain.act('finish', { clear: 2 }); x.act('finish', { clear: 2, deepk: 'guess', deep: 'Kumquat I assumed he ignored me' });
  assert.equal(x.me().found[0].k, 'guess'); assert.equal(x.me().found[0].first, D); assert.deepEqual(x.me().garden, plain.me().garden, 'writing it never improves the score'); assert.equal(JSON.stringify(x.boss().cards), JSON.stringify(plain.boss().cards));
  const y = start(); go(y); y.act('finish', { clear: 4, deepk: 'nonsense', deep: 'Kumquat' }); assert.deepEqual(y.me().found, []);
});
test('what they worked out is theirs: checked for danger, shared only with their answers, and removable', () => {
  const x = start(), b = { clear: 4, deepk: 'now', deep: 'Kumquat was busy, not angry. Call 98765 43210' }; go(x); assert.equal(x.act('finish', { clear: 4, deepk: 'unsure', deep: 'I want to die' }).kind, 'self'); assert.ok(x.me().open, 'nothing saved'); x.act('finish', b); assert.match(x.me().found[0].text, /Kumquat/); assert.ok(!/Kumquat|deep/.test(JSON.stringify(x.boss()))); x.act('forget', { i: x.me().found[0].i }); assert.deepEqual(x.me().found, []);
  const y = start(); go(y); y.act('finish', { ...b, share: 'all' }); const l = y.boss().sent[0].lines.at(-1); assert.equal(l.q, DEEP.now); assert.match(l.a, /Kumquat/); assert.ok(!/98765/.test(l.a)); const z = start(); go(z); z.act('finish', { ...b, share: 'step' }); assert.ok(!/Kumquat/.test(JSON.stringify(z.boss())));
});
