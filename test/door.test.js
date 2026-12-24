// Every way someone might try to get into a side that isn't theirs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { core } from '../lib/core.js';
import { desk } from '../lib/desk.js';
import { hashPin } from '../lib/door.js';
import { createServer } from '../server.js';

const start = () => { const store = desk(), svc = core(store, hashPin), p = svc.newPair('Asha', 'Dev'); return { store, svc, ...p }; }, D = 'Kumquat did it again and I am leaving for good.';
const open = (x, link = x.thinker) => x.svc.act(link, 'claim', {}).key, shut = (f) => assert.throws(f, { status: 401 });
test('looking at a link does not use it up; opening it does, for everyone else, including the coach who sent it', () => {
  const x = start(), v = x.svc.view(x.thinker); assert.deepEqual(v, { claim: true, move: false, role: 'thinker', name: 'Dev', other: 'Asha' }); x.svc.view(x.thinker); assert.throws(() => x.svc.act(x.thinker, 'draft', { text: D }), { status: 403 });
  const dev = open(x); shut(() => x.svc.view(x.thinker)); shut(() => open(x)); assert.equal(x.svc.view(x.coach).invite, null); assert.ok(!JSON.stringify(x.svc.view(x.coach)).includes(dev)); assert.equal(x.svc.view(dev).role, 'thinker');
});
test('a coach who opens it first is found out, and can only start again while nothing is written', () => {
  const x = start(), wrong = open(x); assert.equal(x.svc.view(x.coach).fresh, true); x.svc.act(x.coach, 'reinvite', {}); shut(() => x.svc.view(wrong)); const right = open(x, x.svc.view(x.coach).invite);
  x.svc.act(x.coach, 'intent', { habit: 'view' }); x.svc.act(right, 'draft', { text: D, kind: 'person', clear: 2 }); assert.throws(() => x.svc.act(x.coach, 'reinvite', {}), { status: 400 }); assert.throws(() => x.svc.act(right, 'reinvite', {}), { status: 403 }); assert.equal(x.svc.view(right).open.n, 0);
});
test('a second device: one link, ten minutes, shown on both, and either can be signed out', () => {
  const x = start(), a = open(x), m = x.svc.act(a, 'move', {}).link; assert.equal(x.svc.view(m).move, true); assert.equal(x.svc.view(x.coach).invite, null, 'the coach never sees it'); const m2 = x.svc.act(a, 'move', {}).link; shut(() => x.svc.view(m)); const b = open(x, m2); shut(() => open(x, m2)); assert.equal(x.svc.view(a).devices, 2);
  const late = x.svc.act(a, 'move', {}).link, k = x.store.byToken(late); k.until = Date.now() - 1; x.store.save(k); shut(() => x.svc.view(late)); shut(() => open(x, late));
  x.svc.act(a, 'others', {}); shut(() => x.svc.view(b)); assert.equal(x.svc.view(a).devices, 1); assert.equal(x.svc.view(x.coach).devices, 1); x.svc.act(a, 'leave', {}); shut(() => x.svc.view(a));
});
test('a PIN: nothing without it, five tries, then a wait that grows', () => {
  const x = start(), a = open(x), { pass } = x.svc.act(a, 'pin', { pin: '4821' }); assert.throws(() => x.svc.act(`${a}!${pass}`, 'pin', { pin: '12' })); assert.equal(x.svc.view(`${a}!${pass}`).pin, true); assert.deepEqual(Object.keys(x.svc.view(a)).sort(), ['locked', 'move', 'name', 'other', 'role']); assert.equal(x.svc.view(`${a}!nope`).locked, true); assert.ok(!JSON.stringify(x.store.docs).includes('4821'));
  for (const n of ['draft', 'move', 'delete', 'pin', 'leave', 'others']) assert.throws(() => x.svc.act(a, n, { pin: '' }), { status: 423 });
  for (let i = 4; i >= 1; i--) assert.equal(x.svc.act(a, 'unlock', { pin: '0000' }).left, i); assert.equal(x.svc.act(a, 'unlock', { pin: '0000' }).wait, 15); assert.equal(x.svc.act(a, 'unlock', { pin: '4821' }).wrong, true, 'even the right one waits');
  const k = x.store.byToken(a); k.wait = 0; x.store.save(k); const p2 = x.svc.act(a, 'unlock', { pin: '4821' }).pass; assert.equal(x.svc.view(`${a}!${p2}`).pin, true); x.svc.act(`${a}!${p2}`, 'pin', { pin: '' }); assert.equal(x.svc.view(a).pin, false);
});
test('in a real browser: the address opens nothing on another device, and the list comes back from cookies', async () => {
  const srv = createServer(); await new Promise((r) => srv.listen(0, r)); const base = `http://localhost:${srv.address().port}/api/`;
  const go = async (path, at, body, cookie = '') => { const r = await fetch(base + path, { method: body ? 'POST' : 'GET', headers: { 'x-token': at, cookie }, body: body && JSON.stringify(body) }); return { status: r.status, set: r.headers.getSetCookie().map((c) => c.split(';')[0]).join('; '), ...(await r.json()) }; };
  const c = await go('new', '', { name: 'Asha', thinkerName: 'Dev' }), inv = (await go('me', c.at, null, c.set)).invite, d = await go('claim', inv, {}); assert.match(d.at, /\.thinker$/); assert.equal((await go('me', d.at, null, d.set)).name, 'Dev');
  assert.equal((await go('me', d.at)).status, 401, 'copied address, no cookie'); assert.equal((await go('me', d.at, null, c.set)).status, 401, 'the coach’s cookies do not open the friend’s side'); assert.equal((await go('me', inv)).status, 401);
  assert.deepEqual((await go('mine', '', null, d.set)).list, [{ token: d.at, role: 'thinker', name: 'Dev', other: 'Asha' }]); assert.deepEqual((await go('mine', '')).list, []); await go('leave', d.at, {}, d.set); assert.equal((await go('me', d.at, null, d.set)).status, 401); srv.close();
});
