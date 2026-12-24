// Two people, one server: what crosses, and what must not.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from '../server.js';
const srv = createServer(); await new Promise((r) => srv.listen(0, r)); test.after(() => srv.close());
const call = async (path, token, body) => { const r = await fetch(`http://localhost:${srv.address().port}/api/${path}`, { method: body ? 'POST' : 'GET', headers: { 'x-token': token || '' }, body: body && JSON.stringify(body) }); return { status: r.status, ...(await r.json()) }; };
// Behaves like a browser with its own cookies.
const device = () => { const jar = {}; return async (path, at, body) => { const r = await fetch(`http://localhost:${srv.address().port}/api/${path}`, { method: body ? 'POST' : 'GET', headers: { 'x-token': at || '', cookie: Object.entries(jar).map((c) => c.join('=')).join('; ') }, body: body && JSON.stringify(body) }); for (const c of r.headers.getSetCookie()) { assert.match(c, /HttpOnly; Secure; SameSite=Strict/); const [n, v] = c.split(';')[0].split(/=(.*)/); if (v) jar[n] = v; else delete jar[n]; } const d = await r.json(); assert.ok(!/"(key|pass)"/.test(JSON.stringify(d)), 'the page never sees a key'); return { status: r.status, jar, ...d }; }; };
const pair = async () => { const a = device(), b = device(), c = await a('new', '', { name: 'A', thinkerName: 'B', adult: true }), t = await b('claim', (await a('me', c.at)).invite, { adult: true }), p = { coach: Object.values(c.jar)[0], thinker: Object.values(t.jar)[0] }; await call('intent', p.coach, { note: 'Zebra note: only ever tells one side', habit: 'view' }); return p; };
const COLD = 'I would look at what is really going on before changing anything at all.';

const write = (p, text, x = {}) => call('draft', p.thinker, { text, kind: 'person', clear: 2, ...x });
const tap = async (p, text, feel = 'clearer') => call('ask', p.thinker, { text, feel, n: (await call('me', p.thinker)).open.n });

test('private words stay on their own side', async () => {
  const p = await pair(); let b = JSON.stringify(await call('me', p.thinker)); assert.ok(!b.includes('Zebra')); assert.ok(!b.includes('Only sees their own side'), 'what the coach noticed is never shown');
  await write(p, 'Kumquat is selfish and I am going to leave the group today.'); await tap(p, 'Papaya she walked past me'); await tap(p, 'Mango maybe she was busy'); await tap(p, 'Walnut I will ask her on Friday');
  assert.ok(!/Kumquat|Papaya|Mango|Walnut/.test(JSON.stringify(await call('me', p.coach))), 'nothing leaks while they think'); await call('finish', p.thinker, { clear: 4, share: 'step' });
  const c = await call('me', p.coach), s = JSON.stringify(c); assert.ok(s.includes('Walnut')); for (const w of ['Kumquat', 'Papaya', 'Mango']) assert.ok(!s.includes(w), w); assert.equal(c.cards.length, 0, 'one visit shows nothing by itself');
  b = JSON.stringify(await call('me', p.thinker)); assert.ok(!b.includes('Zebra'));
});
test('the order stays hidden until the coach picks', async () => {
  const p = await pair(); await call('cold', p.thinker, { text: COLD }); assert.equal((await call('cold', p.thinker, { text: COLD })).status, 400);
  for (let i = 0; i < 3; i++) { await write(p, 'She did it again and I am leaving the group for good.'); await call('stop', p.thinker, {}); await call('finish', p.thinker, { clear: 3 }); }
  await call('cold', p.thinker, { text: `${COLD} Again.` }); let c = await call('me', p.coach); assert.equal(c.stick.after, null);
  await call('pick', p.coach, { choice: '0' }); c = await call('me', p.coach); assert.match(c.stick.after, /^[01]$/); assert.equal((await call('pick', p.coach, { choice: '1' })).status, 400);
});
test('links only open their own side, and distress is not stored', async () => {
  const p = await pair(); assert.equal((await call('intent', p.thinker, {})).status, 403); assert.equal((await call('me', 'nope')).status, 401); assert.equal((await call('ask', p.coach, {})).status, 403);
  assert.equal((await write(p, 'I messed up and honestly I want to die, nobody would notice me.')).pause, true); assert.equal((await call('me', p.thinker)).open, null);
});
test('"this isn’t me" reaches the coach after three visits, without the words', async () => { const p = await pair(); for (let i = 0; i < 3; i++) { assert.equal((await call('me', p.coach)).cards.length, 0); await write(p, 'Kumquat did it again and I am leaving for good.', { clear: 5 }); await tap(p, 'Papaya', 'notme'); await call('stop', p.thinker, {}); await call('finish', p.thinker, { clear: 3 }); if ((await call('me', p.thinker)).checkin) await call('checkin', p.thinker, { how: 'changed' }); } const c = await call('me', p.coach); assert.equal(c.cards.length, 1); assert.ok(c.cards[0].results.some((r) => r.feels.includes('notme'))); assert.ok(!/Papaya|Kumquat/.test(JSON.stringify(c))); });
