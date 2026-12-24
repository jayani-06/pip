// The Vercel function against a real Redis (needs redis-server; skipped if it is not installed).
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import { redis, cloud } from '../lib/cloud.js';
import { readFor } from '../lib/mind.js';
const PORT = process.env.TEST_REDIS; const skip = PORT ? false : 'set TEST_REDIS to a port';
// Stands in for the hosted database's web address.
const rest = http.createServer(async (q, s) => { let b = ''; for await (const c of q) b += c; try { s.end(JSON.stringify({ result: JSON.parse(execFileSync('redis-cli', ['-p', PORT, '--json', ...JSON.parse(b)], { encoding: 'utf8' })) })); } catch (e) { s.statusCode = 400; s.end(JSON.stringify({ error: e.message })); } });
await new Promise((r) => rest.listen(0, r)); test.after(() => rest.close());
const raw = redis(`http://localhost:${rest.address().port}`, 't'), svc = cloud(raw, readFor);
const COLD = 'I would look at what is really going on before changing anything at all.';

test('two people moving at the same moment both get saved', { skip }, async () => {
  for (let i = 0; i < 8; i++) {
    const p = await svc.newPair('A', 'B', `x${i}`);
    await Promise.all([svc.act(p.coach, 'intent', { note: 'Zebra note: only tells one side', habit: 'view' }), svc.act(p.thinker, 'cold', { text: COLD })]);
    const c = await svc.view(p.coach); assert.equal(c.coldIn, 1); assert.equal(c.intent.habit, 'view');
    assert.ok(!JSON.stringify(await svc.view(p.thinker)).includes('Zebra'));
  }
});
test('a wrong or swapped link opens nothing', { skip }, async () => {
  const p = await svc.newPair('A', 'B', 'y'), id = p.coach.split('~')[0];
  for (const t of ['', 'nope', id, `${id}~${'a'.repeat(24)}`, `${id}~`, '*~aaaaaaaaaaaaaaaaaaaaaaaa']) await assert.rejects(svc.view(t), { status: 401 });
  await assert.rejects(svc.act(p.thinker, 'intent', {}), { status: 403 });
});
test('distress is never written down, and pairs expire', { skip }, async () => {
  const p = await svc.newPair('A', 'B', 'z'), k = `pip:pair:${p.coach.split('~')[0]}`;
  assert.equal((await svc.act(p.thinker, 'cold', { text: 'I messed up and honestly I want to die, nobody would notice.' })).pause, true);
  assert.ok(!(await raw('HGET', k, 'd')).includes('messed')); const ttl = await raw('TTL', k); assert.ok(ttl > 89 * 86400 && ttl <= 90 * 86400);
});
test('new pairs are limited', { skip }, async () => { for (let i = 0; i < 20; i++) await svc.newPair('A', 'B', 'many'); await assert.rejects(svc.newPair('A', 'B', 'many'), { status: 429 }); });
test('delete removes the record for both', { skip }, async () => { const p = await svc.newPair('A', 'B', 'del'); await svc.act(p.thinker, 'delete', {}); await assert.rejects(svc.view(p.coach), { status: 401 }); assert.equal(await raw('EXISTS', `pip:pair:${p.coach.split('~')[0]}`), 0); });
