// Pip's own judgement: it asks only what the coach approved, fits the moment, follows up once, and calls the coach only when needed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MOVES, wording } from '../lib/moves.js';
import { SUITS, KINDS, FOLLOW, choose, follow, advice, TOPICS } from '../lib/choose.js';
import { guard } from '../lib/engine.js';
import { core } from '../lib/core.js';
import { openStore } from '../lib/store.js';
import { readFor } from '../lib/mind.js';
import { HI } from '../lib/hindi.js';
const start = (set) => { const svc = core(openStore()), p = svc.newPair('A', 'B'); svc.act(p.coach, 'intent', { habit: 'cost', set }); return { svc, ...p }; };
const go = (x, text, ...rest) => { const [answer, finish] = rest; x.svc.act(x.thinker, 'draft', { text }); const q = x.svc.view(x.thinker).open; if (!q.own) x.svc.act(x.thinker, 'answer', { text: answer }); x.svc.act(x.thinker, 'finish', finish || {}); return q; };
const PLAN = 'I am going to quit my job on Friday and tell nobody.', SAID = 'My manager would be shocked and the team would panic a bit.';
test('every question has moments it suits, in both languages, and every follow-up passes the guard', () => {
  for (const m of MOVES) { const n = wording.count(m.id); assert.equal(SUITS[m.id].length, n, m.id); assert.equal(HI.ask[m.id].length, n, m.id); assert.ok(m.start < n); for (const s of SUITS[m.id]) assert.ok(s.every((k) => KINDS.includes(k))); }
  for (const [k, q] of Object.entries(FOLLOW)) { assert.equal(guard(q), null); assert.ok(HI.follow[k]); }
});
test('Pip only asks what the coach approved', () => { for (let v = 0; v < 5; v++) for (const draft of [PLAN, 'She ignored me.', 'I am so stupid.']) assert.equal(choose({ habit: 'cost', set: [v], draft }), v); assert.throws(() => start([])); assert.throws(() => start([99])); });
test('it fits the moment, and does not repeat itself', async () => {
  const k = async (s) => (await readFor('draft', { text: s })).kinds;
  assert.match(wording('spiral', choose({ habit: 'spiral', draft: '', kinds: await k('He walked past me and did not say hi.') })), /camera/);
  assert.match(wording('spiral', choose({ habit: 'spiral', draft: '', kinds: await k('There are ten things due and I am frozen.') })), /very next thing/);
  assert.match(wording('harsh', choose({ habit: 'harsh', draft: '', kinds: await k('I am so stupid.') })), /friend wrote/);
  const x = start(), asked = [0, 1, 2, 3].map(() => go(x, PLAN, SAID, { feel: 'helped' }).question); assert.equal(new Set(asked).size, 4);
});
test('after "too much" it turns gentle', () => { const kinds = { person: 1 }; assert.ok(choose({ habit: 'cost', draft: '', kinds }) >= 2); assert.ok(choose({ habit: 'cost', draft: '', kinds: { ahead: .5 }, soft: true }) < 2); });
test('one follow-up, chosen by the answer', () => {
  assert.equal(follow('He was busy maybe', false), 'more'); assert.equal(follow('He had been up all night with the baby and the report was late as well', true), 'step'); assert.equal(follow('He had been up all night so I will ask him how he is before anything else', true), 'heart');
  const x = start(); x.svc.act(x.thinker, 'draft', { text: PLAN }); x.svc.act(x.thinker, 'answer', { text: SAID }); assert.ok(Object.values(FOLLOW).includes(x.svc.view(x.thinker).open.follow));
  x.svc.act(x.thinker, 'finish', { reply: 'Walnut is what matters to me', share: true, feel: 'helped', topic: 'Work', feeling: 'nonsense' }); const r = x.svc.view(x.coach).last; assert.match(r.more, /Walnut/); assert.equal(r.topic, 'Work'); assert.equal(r.feeling, null);
});
test('keeping it private hides both answers', () => { const x = start(); go(x, `${PLAN} Kumquat.`, `Papaya ${SAID}`, { reply: 'Walnut matters', share: false, feel: 'helped' }); assert.ok(!/Kumquat|Papaya|Walnut/.test(JSON.stringify(x.svc.view(x.coach)))); });
test('"not today" is allowed, and gets no follow-up', () => { const x = start(); x.svc.act(x.thinker, 'draft', { text: PLAN }); x.svc.act(x.thinker, 'answer', { text: '' }); assert.equal(x.svc.view(x.thinker).open.follow, null); x.svc.act(x.thinker, 'finish', { share: true }); assert.equal(x.svc.view(x.coach).last.status, 'missing'); });
test('distress in a follow-up stops it too', () => { const x = start(); x.svc.act(x.thinker, 'draft', { text: PLAN }); assert.equal(x.svc.act(x.thinker, 'answer', { text: 'Honestly I want to die and nobody would notice it.' }).kind, 'self'); x.svc.act(x.thinker, 'answer', { text: SAID }); assert.equal(x.svc.act(x.thinker, 'finish', { reply: 'I want to die' }).kind, 'self'); assert.equal(x.svc.view(x.coach).last, null); });
test('the coach is called only when something needs changing', () => {
  const r = (status, feel = null) => ({ habit: 'view', status, feel }), a = (...l) => advice(l, 'view');
  assert.equal(a(), 'fine'); assert.equal(a(r('asked', 'helped')), 'fine'); assert.equal(a(r('asked', 'notme')), 'wrong'); assert.equal(a(r('asked', 'notme'), r('asked', 'helped')), 'fine'); assert.equal(a(r('own'), r('own'), r('asked'), r('own')), 'grown'); assert.equal(a(r('asked', 'much'), r('asked', 'much')), 'heavy'); assert.equal(a(r('missing'), r('missing'), r('missing')), 'quiet'); assert.equal(advice([r('asked', 'notme')], 'cost'), 'fine', 'a new direction starts fresh'); assert.equal(TOPICS.length, 8);
});
