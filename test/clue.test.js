// The clue: what the friend chooses to tell, what the coach may do with it, and what never crosses.
import test from 'node:test';
import assert from 'node:assert/strict';
import { core } from '../lib/core.js';
import { desk } from '../lib/desk.js';
import { options, learned, pipPick } from '../lib/clue.js';
import { KINDS } from '../lib/loop.js';
import { guard } from '../lib/engine.js';
import { fill, crowd } from '../lib/example.js';

const pair = (every) => { const svc = core(desk(), String, every), p = svc.newPair('A', 'B'); p.thinker = svc.act(p.thinker, 'claim', { adult: true }).key; return { svc, ...p, a: (n, b = {}) => svc.act(p.coach, n, b), b: (n, b = {}) => svc.act(p.thinker, n, b), boss: () => svc.view(p.coach), me: () => svc.view(p.thinker) }; };
const start = () => { const x = pair(); x.a('intent', { habit: 'view', set: [0, 1, 2], mark: 1 }); return x; };
const D = { text: 'Kumquat ignored me at lunch again and I am done with him.', kind: 'person', clear: 2 };
test('only the kind and the one line cross, and only if they ask', () => {
  const x = start(); assert.equal(x.boss().clue, null); x.b('clue', { ...D, line: 'A friend ignored me. Call 98765 43210' }); const c = x.boss().clue, s = JSON.stringify(x.boss()); assert.equal(c.kind, 'person'); assert.ok(c.line.startsWith('A friend ignored me')); assert.ok(!/98765|Kumquat/.test(s)); assert.throws(() => x.b('clue', D));
  x.b('unclue'); assert.equal(x.boss().clue, null); assert.throws(() => x.a('answer', { i: 0, id: c.id }), 'taken back means gone');
  const y = start(); y.b('clue', D); assert.equal(y.boss().clue.line, ''); assert.throws(() => y.b('clue', { ...D, line: 'x'.repeat(141) }));
});
test('the coach can only answer from the list, once', () => {
  const x = start(); x.b('clue', D); const c = x.boss().clue; assert.ok(c.options.length >= 3 && c.options.length <= 5); assert.throws(() => x.a('answer', { i: 9, id: c.id })); assert.throws(() => x.a('answer', { i: 0, id: 'nope' })); assert.throws(() => x.b('answer', { i: 0, id: c.id }), { status: 403 });
  x.a('answer', { i: 1, id: c.id, text: 'Hello from me' }); assert.throws(() => x.a('answer', { i: 0, id: c.id })); assert.equal(x.me().clue.ready, true); assert.ok(!JSON.stringify(x.me()).includes('Hello')); x.b('led'); assert.equal(x.me().open.question, c.options[1].q, 'word for word');
});
test('the coach learns how it landed when the visit ends, and never the words', () => {
  const x = start(); x.b('clue', D); x.a('answer', { i: 0, id: x.boss().clue.id }); x.b('led'); const q = x.me().open.question; x.b('ask', { n: 0, text: 'Papaya maybe he was tired', feel: 'heavier' }); assert.equal(x.boss().back, null, 'not while they think');
  while (!x.me().open.end) x.b('ask', { n: x.me().open.n, text: 'Mango I will ask him', feel: 'clearer' }); x.b('finish', { clear: 4, share: 'none' }); const s = x.boss(); assert.deepEqual([s.back.kind, s.back.feel, s.back.q], ['person', 'heavier', q]); assert.ok(!/Papaya|Mango|Kumquat/.test(JSON.stringify(s))); assert.equal(s.learned[0].rows[0].feels[0], 'heavier'); x.a('heardback'); assert.equal(x.boss().back, null);
  if (x.me().checkin) x.b('checkin', { how: 'helped' }); x.b('clue', D); assert.equal(x.boss().clue.before.length, 1); assert.notEqual(x.boss().clue.options[0].q, q, 'something that was tried goes last'); assert.equal(x.boss().cards.length, 0, 'it is not counted twice');
});
test('nobody has to wait, and an empty reply stays empty', () => {
  const x = start(); x.b('clue', D); x.b('now'); assert.equal(x.me().open.led, false); assert.equal(x.me().open.stage, 'see'); x.b('stop'); x.b('finish', { clear: 3 }); x.a('answer', { i: 0, id: x.boss().clue.id }); x.b('led'); x.b('stop'); x.b('finish', { clear: 3 }); assert.equal(x.boss().back.feel, null); assert.deepEqual(x.boss().learned, []);
});
test('danger in the line or the thought stops it, and nothing reaches the coach', () => { for (const b of [{ ...D, line: 'I want to die' }, { ...D, text: 'I messed up everything and I want to kill myself tonight.' }]) { const x = start(); assert.equal(x.b('clue', b).pause, true); assert.equal(x.boss().clue, null); } });
test('every kind has fitting questions, all of them safe to carry', () => { for (const k of Object.keys(KINDS)) for (const own of ['view', 'harsh', 'test']) { const o = options(k, own); assert.ok(o.length >= 4, k); assert.equal(new Set(o.map((x) => x.habit)).size, o.length); for (const q of o) assert.equal(guard(q.q), null); } assert.deepEqual(learned([]), []); });
test('the example pair follows the real rules', () => {
  const x = pair(3); fill(x.svc, x.coach, x.thinker); const c = x.boss(); assert.equal(c.cards.length, 1); assert.equal(c.cards[0].dots.length, 3, 'the panic visit is not there'); assert.ok(c.cards[0].results.some((r) => r.feels.includes('heavier'))); assert.equal(c.clue.kind, 'person'); assert.equal(c.clue.picked, null); assert.equal(c.learned.length, 1); assert.ok(c.stick); assert.ok(!/panic|laptop|Riya/.test(JSON.stringify({ ...c, packed: 0 })));
});
test('Pip notes its own pick, and says it only after the coach’s has landed', () => {
  const x = start(); x.b('clue', D); const c = x.boss().clue; assert.ok(!JSON.stringify(c).includes('pip')); x.a('answer', { i: 1, id: c.id }); assert.equal(x.boss().back, null); assert.ok(!/"pip"/.test(JSON.stringify(x.boss()))); x.b('led'); assert.ok(!/"pip"/.test(JSON.stringify(x.me())), 'the friend never sees it');
  x.b('ask', { n: 0, text: 'one two three', feel: 'clearer' }); x.b('stop'); x.b('finish', { clear: 4 }); const b = x.boss(); assert.equal(typeof b.back.pip.same, 'boolean'); assert.ok(c.options.some((o) => o.q === b.back.pip.q), 'from the same list'); assert.equal(b.agree.of, 1);
  const l = options('person', 'view'), first = pipPick('person', l); assert.notDeepEqual(pipPick('person', l, [{ kind: 'person', ...first, feel: 'heavier' }]), first, 'it moves on from what felt heavy'); assert.notEqual(pipPick('person', l).habit, undefined);
});
test('one coach, many people: each is a real pair, and a hard night shows as nothing new', () => {
  const svc = core(desk()), all = crowd(svc).map((x) => ({ ...x, v: svc.view(x.coach) })); assert.equal(all.length, 8); assert.equal(all.filter((x) => x.v.clue).length, 2); assert.equal(all.filter((x) => x.v.back).length, 2);
  const anu = all.find((x) => x.name === 'Anu').v; assert.equal(anu.clue, null); assert.equal(anu.back, null); assert.equal(anu.cards.length, 0); assert.deepEqual(anu.thanks, []); for (const x of all) assert.ok(!/viva|savings|ruined|laptop/.test(JSON.stringify(x.v)), x.name); assert.throws(() => svc.act(all[0].coach, 'answer', { i: 0, id: all[1].v.clue.id }), 'one person’s clue can’t be answered from another');
});
