// Hard moments, getting started, and what Pip remembers.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HARD, START, ORDER, TRY, TRY_HI, MEAN, LOOK, empty, bag, learn, keep, close, looking, lookBack, nextHard } from '../lib/nest.js';
import { PRACTICE } from '../lib/practice.js';
import { ASK, TAPS } from '../lib/loop.js';
import { MOVES } from '../lib/moves.js';
import { HI, WORDS } from '../lib/hindi.js';
import { guard } from '../lib/engine.js';
import { core, KNOW } from '../lib/core.js';
import { desk } from '../lib/desk.js';

test('every hard moment and every hurdle: all paths end, nothing repeats, two heavier stop it', () => {
  let n = 0; const go = (o) => { const q = nextHard(o); if (q.end) { n += 1; const h = o.asks.filter((a) => a.feel === 'heavier').length; assert.ok(h <= 2 && o.asks.length <= 4); if (h === 2) assert.equal(q.end, 'rest'); if (['panic', 'sleep'].includes(o.door)) assert.ok(!o.asks.some((a) => a.stage === 'mean'), 'nobody reflects in a panic'); return; }
    assert.ok(!o.asks.some((a) => a.stage === q.stage && a.v === q.v)); if (q.stage === 'try') assert.ok(TRY[q.v]); else assert.ok(ASK[q.stage][q.v]); for (const feel of TAPS.filter((x) => x !== 'notme')) go({ ...o, asks: [...o.asks, { ...q, feel }] }); };
  for (const door of [...Object.keys(HARD), ...Object.keys(START)]) for (const back of [null, 'notyet', 'nohelp']) go({ door, bag: bag(empty(), door), turn: n, back, asks: [] }); assert.ok(n > 500);
});
test('everything exists in Hindi, and nothing is advice', () => {
  for (const [d, l] of Object.entries(ORDER)) { assert.ok(WORDS[{ ...HARD, ...START }[d]], d); for (const id of l) { assert.ok(TRY[id], id); assert.equal(TRY_HI[id].length, 2); } } for (const x of [...Object.values(LOOK), ...Object.values(KNOW)]) assert.ok(WORDS[x], x); for (const [d, l] of Object.entries(MEAN)) for (const v of l) assert.ok(ASK.mean[v] && HI.loop.mean[v], d);
});
test('what helped comes first, what felt heavier goes back', () => {
  const n = empty(); assert.equal(bag(n, 'panic')[0], 'breathe'); n.packed.panic = 'wave'; assert.equal(bag(n, 'panic')[0], 'wave'); keep(n, 'panic', 'You passed last time'); assert.equal(bag(n, 'panic')[0], 'own1'); learn(n, 'panic', 'own1', 'same'); learn(n, 'panic', 'wave', 'heavier'); learn(n, 'panic', 'look', 'clearer');
  assert.equal(bag(n, 'panic')[0], 'look'); assert.ok(!bag(n, 'panic').includes('wave'), 'not while there is anything else'); assert.equal(bag(n, 'anger')[0], 'breathe', 'each feeling has its own memory');
});
test('running away feels lighter, and does not stay on top', () => {
  const n = empty(), t = Date.now(); n.packed.anger = 'step';
  for (let i = 0; i < 3; i++) { learn(n, 'anger', 'step', 'clearer'); close(n, 'anger', [{ stage: 'try', v: 'step', feel: 'clearer' }], t); if (i < 2) assert.equal(bag(n, 'anger')[0], 'step'); }
  assert.notEqual(bag(n, 'anger')[0], 'step', 'the same escape three times gives something else a turn'); const m = empty(); learn(m, 'anger', 'step', 'clearer'); close(m, 'anger', [{ stage: 'try', v: 'step', feel: 'clearer' }], t); assert.equal(bag(m, 'anger')[0], 'step'); assert.equal(looking(m, t).id, 'step'); lookBack(m, 'harder'); assert.notEqual(bag(m, 'anger')[0], 'step'); assert.equal(looking(m, t), null);
  const g = empty(); learn(g, 'panic', 'look', 'clearer'); learn(g, 'panic', 'breathe', 'clearer'); close(g, 'panic', [{ stage: 'try', v: 'look', feel: 'clearer' }], t); lookBack(g, 'helped'); assert.equal(bag(g, 'panic')[0], 'look'); close(g, 'panic', [{ stage: 'try', v: 'look', feel: 'clearer' }], t - 31 * 864e5); assert.equal(looking(g, t), null, 'nobody remembers a month ago');
});
test('a favourite that stops working lets the next one go first', () => { const n = empty(); learn(n, 'panic', 'breathe', 'clearer'); learn(n, 'panic', 'breathe', 'clearer'); lookBack(n, 'helped'); learn(n, 'panic', 'breathe', 'same'); assert.equal(bag(n, 'panic')[0], 'breathe'); learn(n, 'panic', 'breathe', 'same'); assert.notEqual(bag(n, 'panic')[0], 'breathe'); });

const D = 'Sam ignored me at lunch again and I am done with him.', start = () => { const svc = core(desk()), p = svc.newPair('A', 'B'); p.thinker = svc.act(p.thinker, 'claim', { adult: true }).key; svc.act(p.coach, 'intent', { habit: 'view', set: [0, 1, 2], mark: 1 }); return { act: (n, b = {}) => svc.act(p.thinker, n, b), me: () => svc.view(p.thinker), boss: () => svc.view(p.coach), coach: (n, b = {}) => svc.act(p.coach, n, b) }; };
const tap = (x, feel, text = 'one two three four') => x.act('ask', { text, feel, n: x.me().open.n });
test('a hard moment leaves no trace on the coach’s side, not even that it happened', () => {
  const x = start(); x.coach('pack', { w: 'panic', p: 'look' }); const before = JSON.stringify(x.boss()); x.act('draft', { door: 'panic', clear: 1 }); assert.equal(x.me().open.card.from, 'coach'); assert.equal(JSON.stringify(x.boss()), before); tap(x, 'clearer'); x.act('stop'); x.act('finish', { clear: 3, share: 'all' });
  assert.equal(JSON.stringify(x.boss()), before); assert.equal(x.me().look.name, TRY.look.name); x.act('look', { a: 'helped' }); assert.equal(x.me().look, null); assert.deepEqual(x.me().nest.helped, [TRY.look.name]);
  x.act('draft', { door: 'panic', clear: 1 }); tap(x, 'clearer'); x.act('stop'); assert.equal(x.me().open.gift, true); x.act('finish', { clear: 3, thanks: true }); assert.deepEqual(x.boss().thanks, ['look'], 'only when they say so');
});
test('getting started: one small thing, a first step, and a smaller one if it did not happen', () => {
  const x = start(); x.act('draft', { door: 'big', clear: 2 }); assert.equal(x.me().open.card.name, TRY.corner.name); tap(x, 'clearer', ''); assert.equal(x.me().open.stage, 'go'); tap(x, 'clearer', 'One page after dinner'); assert.equal(x.me().open.end, 'done'); x.act('finish', { clear: 4, share: 'none' });
  assert.equal(x.me().checkin.step, 'One page after dinner'); x.act('checkin', { how: 'notyet', smaller: true }); assert.equal(x.me().open.question, ASK.smaller[0]); tap(x, 'clearer', 'Half a page tonight'); assert.equal(x.me().open.step, 'Half a page tonight');
  const y = start(); y.act('draft', { door: 'tired', clear: 2 }); tap(y, 'clearer', ''); assert.equal(y.me().open.end, 'done', 'rest does not come with homework');
});
test('two answers that are not lighter bring an offer to switch, once', () => {
  const x = start(); x.act('draft', { text: D, kind: 'person', clear: 2 }); tap(x, 'same'); assert.equal(x.me().open.offer, false); tap(x, 'same'); assert.equal(x.me().open.offer, true); x.act('stay'); assert.equal(x.me().open.offer, false); tap(x, 'same'); assert.equal(x.me().open?.offer ?? false, false);
  const y = start(); y.act('draft', { door: 'numb', clear: 1 }); tap(y, 'same'); tap(y, 'same'); assert.equal(y.me().open.offer, false, 'nobody empty is asked to choose again');
});
test('thinking in circles is noticed', () => { const x = start(); for (let i = 0; i < 3; i++) { assert.equal(x.me().circling, false); x.act('draft', { text: D, kind: 'person', clear: 2 }); x.act('stop'); x.act('finish', { clear: 2 }); } assert.equal(x.me().circling, true); });
test('the coach guesses, finds out after three visits, and can change it', () => {
  const x = start(), visit = (feel) => { x.act('draft', { text: D, kind: 'person', clear: 2 }); while (!x.me().open.end) tap(x, x.me().open.stage === 'wide' ? feel : 'clearer'); x.act('finish', { clear: 4 }); if (x.me().checkin) x.act('checkin', { how: 'changed' }); };
  visit('heavier'); visit('clearer'); assert.equal(x.boss().cards.length, 0); assert.equal(x.boss().isNew, false); visit('clearer'); const c = x.boss(); assert.equal(c.isNew, true); assert.equal(c.cards[0].mark.v, 1); assert.ok(c.cards[0].results.find((r) => r.v === 1).feels.includes('heavier'), 'the guess is asked early, so it gets an answer'); x.coach('gotit'); assert.equal(x.boss().isNew, false);
  x.coach('swap', { v: 1 }); assert.deepEqual(x.boss().intent.set, [0, 2, 3]); assert.equal(x.boss().intent.mark, null); x.coach('mark', { v: 3 }); assert.equal(x.boss().intent.mark, 3); assert.throws(() => x.coach('mark', { v: 1 })); assert.equal(x.boss().cards[0].results.some((r) => r.v === 1), true, 'old results stay');
});
test('petals, a line for the coach, and switching the dots off', () => {
  const x = start(), okay = (b) => { x.act('draft', { door: 'okay', clear: 4 }); x.act('stop'); x.act('finish', { clear: 4, ...b }); }; okay({ petal: true, know: ['small', 'nonsense', 'ask', 'time'] }); assert.equal(x.boss().petals, 1); assert.deepEqual(x.boss().know, ['small', 'ask']); okay({ petal: true }); assert.equal(x.boss().petals, 1, 'not every time'); x.act('quiet', { on: true }); okay({}); okay({}); assert.equal(x.boss().cards.length, 0); x.act('quiet', { on: false }); okay({}); assert.equal(x.boss().cards.length, 1);
});
test('adults only, for now', () => { const svc = core(desk()), p = svc.newPair('A', 'B'); assert.throws(() => svc.act(p.thinker, 'claim', {}), { status: 403 }); assert.equal(svc.view(p.thinker).claim, true, 'the link stays unopened'); });
test('practice rounds use real questions, with a reason for each, and a mix of answers', () => {
  const real = new Set(MOVES.flatMap((m) => [...m.ask.gentle, ...m.ask.direct])); const all = PRACTICE.flatMap((r) => { assert.equal(r.qs.length, 3); return r.qs; }); for (const [q, f, why] of all) { assert.ok(real.has(q), q); assert.equal(guard(q), null); assert.ok(['clearer', 'same', 'heavier'].includes(f)); assert.ok(why.length > 20); }
  const most = Math.max(...['clearer', 'same', 'heavier'].map((f) => all.filter((x) => x[1] === f).length)); assert.ok(most <= all.length / 2, 'always tapping one answer cannot win');
});
