// The small model: it catches meaning that no phrase list has, and it only ever makes Pip ask.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readMind, readFor } from '../lib/mind.js';
import { core } from '../lib/core.js';
import { openStore } from '../lib/store.js';
import { concern } from '../lib/care.js';
test('it notices worrying words the phrase list misses', async () => { for (const s of ['I think about walking into traffic', 'My stepdad comes into my room at night', 'I am scared I will do something to myself']) { assert.equal(concern(s), null); assert.equal((await readMind([s])).heavy, true, s); } });
test('ordinary days pass', async () => { for (const s of ['I lost my charger at college today.', 'We need to finish the report by Friday.', 'My brother beat me at carrom again.', 'I had a rough day at work.', 'I got 41 in the maths test. Everyone else did better. I will drop the subject.']) assert.equal((await readMind([s])).heavy, false, s); });
test('Hindi is left to the phrase list', async () => assert.equal(await readMind(['मैं आज बहुत थक गया हूँ']), null));
test('it asks, never stops, and carrying on works', async () => {
  const svc = core(openStore()), p = svc.newPair('A', 'B'); p.thinker = svc.act(p.thinker, 'claim', { adult: true }).key; const b = { text: 'I would talk to her first. I think about walking into traffic.' };
  assert.deepEqual(svc.act(p.thinker, 'cold', b, await readFor('cold', b)), { pause: true, kind: 'soft' }); assert.equal(svc.view(p.thinker).coldIn, 0);
  assert.equal(svc.act(p.thinker, 'cold', { ...b, okay: true }, await readFor('cold', b)).ok, true); assert.equal(readFor('pick', {}), null);
});
test('a "clearer" tap needs a stronger sign before Pip asks', async () => { const text = 'I have no idea if he even saw me'; assert.equal((await readFor('ask', { text, feel: 'clearer' })).heavy, false); assert.equal((await readFor('ask', { text: 'I think about walking into traffic', feel: 'clearer' })).heavy, true); });
