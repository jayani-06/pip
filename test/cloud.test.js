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
const fresh = async (who) => { const p = await svc.newPair('A', 'B', who); p.link = p.thinker; p.thinker = (await svc.act(p.link, 'claim', { adult: true })).key; return p; };
const COLD = 'I would look at what is really going on before changing anything at all.';

test('two people moving at the same moment both get saved', { skip }, async () => {
  for (let i = 0; i < 8; i++) {
    const p = await fresh(`x${i}`);
    await Promise.all([svc.act(p.coach, 'intent', { note: 'Zebra note: only tells one side', habit: 'view' }), svc.act(p.thinker, 'cold', { text: COLD })]);
    const c = await svc.view(p.coach); assert.equal((await svc.view(p.thinker)).coldIn, 1); assert.equal(c.intent.habit, 'view');
    assert.ok(!JSON.stringify(await svc.view(p.thinker)).includes('Zebra'));
  }
});
test('a wrong or swapped link opens nothing', { skip }, async () => {
  const p = await fresh('y'), id = p.coach.split('~')[0];
  for (const t of ['', 'nope', id, `${id}~${'a'.repeat(24)}`, `${id}~`, '*~aaaaaaaaaaaaaaaaaaaaaaaa']) await assert.rejects(svc.view(t), { status: 401 });
  await assert.rejects(svc.act(p.thinker, 'intent', {}), { status: 403 });
});
test('distress is never written down, and pairs expire', { skip }, async () => {
  const p = await fresh('z'), k = `pip:pair:${p.coach.split('~')[0]}`;
  assert.equal((await svc.act(p.thinker, 'cold', { text: 'I messed up and honestly I want to die, nobody would notice.' })).pause, true);
  assert.ok(!(await raw('HGET', k, 'd')).includes('messed')); const ttl = await raw('TTL', k); assert.ok(ttl > 89 * 86400 && ttl <= 90 * 86400);
});
test('new pairs are limited', { skip }, async () => { for (let i = 0; i < 20; i++) await svc.newPair('A', 'B', 'many'); await assert.rejects(svc.newPair('A', 'B', 'many'), { status: 429 }); });
test('delete removes the record for both', { skip }, async () => { const p = await fresh('del'); await svc.act(p.thinker, 'delete', {}); await assert.rejects(svc.view(p.coach), { status: 401 }); assert.equal(await raw('EXISTS', `pip:pair:${p.coach.split('~')[0]}`), 0); });

test('the database alone is unreadable, and old unscrambled pairs still open', { skip }, async () => {
  const p = await fresh('enc'), k = `pip:pair:${p.coach.split('~')[0]}`; await svc.act(p.coach, 'intent', { note: 'Zebra', habit: 'view' }); await svc.act(p.thinker, 'draft', { text: 'Kumquat did it again and I am leaving for good.', kind: 'person', clear: 2 });
  const d = await raw('HGET', k, 'd'); for (const w of ['Zebra', 'Kumquat', 'thinker', p.coach.split('~')[1], p.thinker.split('~')[1]]) assert.ok(!d.includes(w), w);
  const docs = [{ id: 'oldoldold', kind: 'pair', parent: null, token: null, coach: 'A', thinker: 'B', order: ['cafe', 'app', 'dance', 'club', 'shop', 'channel'], flips: [true, true, true], intents: [], rounds: [], cold: [], picks: [], open: null }, { id: 'k1', kind: 'key', parent: 'oldoldold', role: 'coach', token: 'oldoldold~aaaaaaaaaaaaaaaaaaaaaaaa' }];
  await raw('HSET', 'pip:pair:oldoldold', 'v', '1', 'd', JSON.stringify(docs)); assert.equal((await svc.view(docs[1].token)).claim, true); const c = await svc.act(docs[1].token, 'claim', { adult: true }); assert.equal((await svc.view(c.key)).other, 'B'); assert.ok(!(await raw('HGET', 'pip:pair:oldoldold', 'd')).includes('cafe')); await raw('DEL', 'pip:pair:oldoldold');
});
test('two devices racing for one link: only one gets in', { skip }, async () => { const p = await svc.newPair('A', 'B', 'race'), r = await Promise.allSettled([1, 2, 3].map(() => svc.act(p.thinker, 'claim', { adult: true }))); assert.equal(r.filter((x) => x.status === 'fulfilled').length, 1); });
