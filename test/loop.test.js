// The loop, checked on every path a person could take through it, not on a few examples.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MOVES, wording } from '../lib/moves.js';
import { ASK, KINDS, MOST, TAPS, suits, next, words, outcome, advice } from '../lib/loop.js';
import { guard } from '../lib/engine.js';
import { HI } from '../lib/hindi.js';
import { core } from '../lib/core.js';
import { desk } from '../lib/desk.js';

const all = (h) => [...Array(wording.count(h)).keys()];
/** Walks every possible run of taps from one starting point. */
function walk(o, seen) {
  const q = next(o); if (q.end) { seen(o, q.end); return; }
  const line = words(q, o.habit); assert.ok(line, 'there is always a real question'); assert.ok(!o.asks.some((a) => words(a, o.habit) === line), `asked twice: ${line}`);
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
      if (heavy < 2) { assert.ok(at('step'), 'it always reaches a small step'); if (back !== 'notyet') assert.ok(at('wide'), 'the coach’s question is always asked'); }
      if (o.asks.every((a) => a.feel === 'clearer')) assert.ok(n <= 3, 'when it is working, it is quick');
    });
  }
  console.log(`# ${paths.toLocaleString('en')} paths checked; questions asked: ${JSON.stringify(long)}`); assert.ok(paths > 50_000);
});
test('every question is a question, suits something, and exists in Hindi', () => {
  for (const s of ['see', 'step', 'ease']) { assert.equal(suits[s].length, ASK[s].length); assert.equal(HI.loop[s].length, ASK[s].length); for (const q of ASK[s]) assert.equal(guard(q), null, q); }
  for (const k of ['nohelp', 'notyet']) { assert.equal(guard(ASK.back[k]), null); assert.ok(HI.loop.back[k]); }
  for (const m of MOVES) { assert.equal(suits[m.id].length, wording.count(m.id)); assert.equal(HI.ask[m.id].length, wording.count(m.id)); }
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
test('the coach is called only when something needs changing', () => {
  const r = (x) => ({ habit: 'view', start: 2, end: 4, status: 'clear', why: 'done', did: 'helped', asks: [{ stage: 'wide', v: 0, feel: 'clearer' }], ...x }), a = (...l) => advice(l, 'view'), no = r({ status: 'notyet' }), rest = r({ why: 'rest' }), late = r({ did: 'notyet' });
  assert.equal(a(), 'fine'); assert.equal(a(r()), 'fine'); assert.equal(a(r({ asks: [{ stage: 'wide', v: 0, feel: 'notme' }] })), 'wrong'); assert.equal(a(rest, rest), 'heavy'); assert.equal(a(no, no), 'fine'); assert.equal(a(no, no, no), 'flat'); assert.equal(a(late, late, late), 'steps'); assert.equal(a(r({ start: 4 }), r({ start: 5 }), r({ start: 4 })), 'grown'); assert.equal(advice([no, no, no], 'cost'), 'fine');
});

const D = 'Sam ignored me at lunch again and I am done with him.', start = () => { const svc = core(desk()), p = svc.newPair('A', 'B'); svc.act(p.coach, 'intent', { habit: 'view' }); return { ...p, act: (n, b) => svc.act(p.thinker, n, b), me: () => svc.view(p.thinker), boss: () => svc.view(p.coach), coach: (n, b) => svc.act(p.coach, n, b) }; };
const answer = (x, text, feel = 'clearer') => x.act('ask', { text, feel, n: x.me().open.n });
function round(x, share = 'none') { x.act('draft', { text: D, kind: 'person', clear: 2 }); answer(x, 'Papaya he walked past me'); answer(x, 'Mango maybe he was tired'); answer(x, 'Walnut I will ask him on Friday'); assert.equal(x.me().open.end, 'done'); x.act('finish', { clear: 4, share, topic: 'Friends' }); }
test('a full round, then the step comes back next time', () => {
  const x = start(); round(x, 'step'); const c = x.boss().last; assert.deepEqual([c.start, c.end, c.count, c.status], [2, 4, 3, 'clear']); assert.match(c.step, /Walnut/); assert.ok(!/Papaya|Mango|ignored/.test(JSON.stringify(x.boss())));
  assert.match(x.me().checkin.step, /Walnut/); x.act('checkin', { how: 'notyet' }); assert.equal(x.me().open.question, ASK.back.notyet); answer(x, 'I was scared he would laugh'); assert.equal(x.me().open.stage, 'step', 'not done yet means a smaller step, not a new lecture');
  answer(x, 'I will send him one text tonight'); x.act('finish', { clear: 4, share: 'none' }); assert.equal(x.boss().log[1].did, 'notyet'); x.act('checkin', { how: 'helped' }); assert.equal(x.me().checkin, null); assert.equal(x.me().open, null);
});
test('a step that did not help goes back to the coach’s questions', () => { const x = start(); round(x); x.act('checkin', { how: 'nohelp' }); assert.equal(x.me().open.question, ASK.back.nohelp); answer(x, 'He still said nothing'); assert.equal(x.me().open.stage, 'wide'); });
test('private means private, and sharing all shares answers but never the first message', () => { const x = start(); round(x, 'none'); assert.ok(!/Papaya|Mango|Walnut|ignored/.test(JSON.stringify(x.boss()))); assert.equal(x.boss().last.hasStep, true); const y = start(); round(y, 'all'); const s = JSON.stringify(y.boss()); assert.ok(/Papaya/.test(s) && /Mango/.test(s) && !/ignored/.test(s)); });
test('stopping early, double taps and distress are all safe', () => {
  const x = start(); x.act('draft', { text: D, kind: 'person', clear: 1 }); x.act('ask', { text: 'one two three', feel: 'same', n: 0 }); x.act('ask', { text: 'again', feel: 'same', n: 0 }); assert.equal(x.me().open.n, 1);
  assert.equal(x.act('ask', { text: 'I want to die', feel: 'same', n: 1 }).kind, 'self'); assert.equal(x.me().open.n, 1); assert.throws(() => x.act('finish', { clear: 3 })); x.act('stop', {}); x.act('finish', { clear: 1 }); assert.equal(x.boss().last.status, 'notyet'); assert.equal(x.me().checkin, null);
  assert.throws(() => x.act('draft', { text: D, kind: 'nonsense', clear: 2 })); assert.throws(() => x.act('draft', { text: D, kind: 'past', clear: 9 }));
});
