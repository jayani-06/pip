// Two people, one server: what crosses, and what must not.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from '../server.js';
const srv = createServer(); await new Promise((r) => srv.listen(0, r)); test.after(() => srv.close());
const call = async (path, token, body) => { const r = await fetch(`http://localhost:${srv.address().port}/api/${path}`, { method: body ? 'POST' : 'GET', headers: { 'x-token': token || '' }, body: body && JSON.stringify(body) }); return { status: r.status, ...(await r.json()) }; };
const pair = async () => { const p = await call('new', '', { name: 'A', thinkerName: 'B' }); await call('intent', p.coach, { note: 'Zebra note: only ever tells one side', habit: 'view' }); return p; };
const COLD = 'I would look at what is really going on before changing anything at all.';

test('private words stay on their own side', async () => {
  const p = await pair(); let b = JSON.stringify(await call('me', p.thinker)); assert.ok(!b.includes('Zebra')); assert.ok(!b.includes('See their side'), 'the habit is not named early');
  await call('cold', p.thinker, { text: COLD }); await call('draft', p.thinker, { text: 'Kumquat is selfish and I am going to leave the group today.' });
  assert.ok(!JSON.stringify(await call('me', p.coach)).includes('Kumquat'));
  await call('finish', p.thinker, { answer: 'Papaya maybe she was busy with her own exams', iff: 'Mango I see her', then: 'I will ask', guess: 'view', share: true });
  const c = await call('me', p.coach), s = JSON.stringify(c); assert.ok(s.includes('Papaya')); for (const w of ['Kumquat', 'Mango', COLD]) assert.ok(!s.includes(w), w); assert.equal(c.last.guessRight, true); assert.equal(c.last.status, 'asked');
});
test('not sharing means not sharing', async () => { const p = await pair(); await call('cold', p.thinker, { text: COLD }); await call('draft', p.thinker, { text: 'She is selfish and I am going to leave the group today.' }); await call('finish', p.thinker, { answer: 'Papaya maybe she was busy with her own exams', iff: 'I see her', then: 'I will ask', guess: 'cost', share: false }); const c = await call('me', p.coach); assert.ok(!JSON.stringify(c).includes('Papaya')); assert.equal(c.last.guessRight, false); });
test('the order stays hidden until the coach picks', async () => {
  const p = await pair(); await call('cold', p.thinker, { text: COLD });
  assert.equal((await call('cold', p.thinker, { text: COLD })).status, 400);
  for (let i = 0; i < 3; i++) { await call('draft', p.thinker, { text: 'She might feel left out, so I will talk to her about it first.' }); await call('finish', p.thinker, { iff: 'I see her', then: 'I will ask' }); }
  await call('cold', p.thinker, { text: `${COLD} Again.` }); let c = await call('me', p.coach); assert.deepEqual([c.garden[0].status, c.stick.after], ['own', null]);
  await call('pick', p.coach, { choice: '0' }); c = await call('me', p.coach); assert.match(c.stick.after, /^[01]$/); assert.equal((await call('pick', p.coach, { choice: '1' })).status, 400);
});
test('links only open their own side, and distress is not stored', async () => {
  const p = await pair(); assert.equal((await call('intent', p.thinker, {})).status, 403); assert.equal((await call('me', 'nope')).status, 401);
  assert.equal((await call('cold', p.thinker, { text: 'I messed up and honestly I want to die, nobody would notice me.' })).pause, true); assert.equal((await call('me', p.coach)).coldIn, 0);
});
test('a feather crosses without words, and "too much" changes the question', async () => {
  const p = await pair(); await call('cold', p.thinker, { text: COLD }); await call('draft', p.thinker, { text: 'Kumquat is selfish and I am going to leave the group today.' });
  const q1 = (await call('me', p.thinker)).open.question; await call('finish', p.thinker, { answer: 'Papaya maybe she was busy with her exams', iff: 'I see her', then: 'I will ask', guess: 'view', feel: 'much', share: false });
  const c = await call('me', p.coach); assert.equal(c.last.feel, 'much'); assert.ok(!/Papaya|Kumquat/.test(JSON.stringify(c)));
  await call('draft', p.thinker, { text: 'Kumquat did it again and I am leaving the group for good.' }); assert.notEqual((await call('me', p.thinker)).open.question, q1);
  await call('finish', p.thinker, { answer: '', iff: 'I see her', then: 'I will ask', guess: 'view', feel: 'nonsense' }); assert.equal((await call('me', p.coach)).last.feel, null);
});
