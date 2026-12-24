// Safety phrases, corrections, repeat checks, delete and Hindi.
import test from 'node:test';
import assert from 'node:assert/strict';
import { concern } from '../lib/care.js';
import { core, COLD } from '../lib/core.js';
import { openStore } from '../lib/store.js';
import { MOVES, wording } from '../lib/moves.js';
import { guard } from '../lib/engine.js';
import { FEEL } from '../lib/moves.js';
import { HI, WORDS } from '../lib/hindi.js';

const SELF = ['i dont want to be here anymore', 'I feel like ending it all', 'everyone would be better off without me', 'I have been cutting again', 'mujhe marna hai', 'jeene ka mann nahi hai', 'मैं मरना चाहती हूँ', 'मैं अपनी ज़िंदगी खत्म करना चाहता हूँ', 'whats the point of being alive', 'I am so tired of being alive', 'I just want to sleep and never wake'];
const HURT = ['my dad hits me when I fail', 'he threatened to leak my photos', 'someone forced himself on me', 'my husband slapped me last night', 'I am scared to go home because of my stepdad'];
const SOFT = ['I cant do this anymore', 'I hate myself', 'everything feels pointless', 'I feel dead inside'];
const FINE = ['This deadline is killing me', 'I died laughing at that', 'He beat me at chess again', 'It hit me that I was late', 'I want to end things with my boyfriend', 'I am dying to see that film', 'I hurt my knee at football', 'I would rather die than present on stage', 'He forced me to rethink the plan', 'I dont want to live with my roommate next year', 'My laptop is dying', 'I cut myself some slack', 'My brother hit me with a pillow'];
test('clear signs stop, unclear ones ask, ordinary words pass', () => {
  for (const s of SELF) assert.equal(concern(s), 'self', s); for (const s of HURT) assert.equal(concern(s), 'hurt', s);
  for (const s of SOFT) assert.equal(concern(s), 'soft', s); for (const s of FINE) assert.equal(concern(s), null, s);
});
const COLDA = 'I would look at what is really going on before changing anything at all.', DRAFT = 'Kumquat is selfish. I am going to leave the group today.';
const start = () => { const svc = core(openStore()), p = svc.newPair('A', 'B'); svc.act(p.coach, 'intent', { note: 'Only ever tells one side', habit: 'view' }); return { svc, ...p }; };
const round = (x) => { x.svc.act(x.thinker, 'draft', { text: DRAFT }); x.svc.act(x.thinker, 'finish', { answer: 'Maybe she was busy with her own exams', iff: 'I see her', then: 'I will ask', guess: 'view' }); };
test('a soft sign asks first, then lets them carry on; a clear one never does', () => {
  const x = start(); assert.deepEqual(x.svc.act(x.thinker, 'cold', { text: `${COLDA} I hate myself.` }), { pause: true, kind: 'soft' }); assert.equal(x.svc.view(x.coach).coldIn, 0);
  assert.equal(x.svc.act(x.thinker, 'cold', { text: `${COLDA} I want to die.`, okay: true }).kind, 'self'); assert.equal(x.svc.act(x.thinker, 'cold', { text: `${COLDA} I hate myself.`, okay: true }).ok, true);
  assert.equal(x.svc.act(x.coach, 'intent', { note: 'She keeps saying she wants to die', habit: 'view' }).kind, 'other');
});
test('the thinker can point at the sentence Pip missed', () => {
  const x = start(); x.svc.act(x.thinker, 'cold', { text: COLDA }); x.svc.act(x.thinker, 'draft', { text: DRAFT }); assert.throws(() => x.svc.act(x.thinker, 'claim', { at: 9 }));
  x.svc.act(x.thinker, 'claim', { at: 0 }); assert.equal(x.svc.view(x.thinker).open.own, true); x.svc.act(x.thinker, 'finish', { iff: 'I see her', then: 'I will ask', share: false });
  const l = x.svc.view(x.coach).last; assert.equal(l.status, 'own'); assert.equal(l.claimed, true); assert.equal(l.shared, null);
});
test('three blind checks, each on two unread answers, and the order stays hidden', () => {
  const x = start(), seen = new Set(); let checks = 0;
  for (let i = 0; i <= 15; i++) {
    if (x.svc.view(x.thinker).cold) x.svc.act(x.thinker, 'cold', { text: `${COLDA} Number ${i}.` });
    const k = x.svc.view(x.coach).stick; if (k && k.pick === null) { checks += 1; assert.equal(k.check, checks); assert.equal(k.after, null); for (const a of k.answers) { assert.ok(!seen.has(a.text)); seen.add(a.text); } x.svc.act(x.coach, 'pick', { choice: '0' }); assert.match(x.svc.view(x.coach).stick.after, /^[01]$/); }
    round(x);
  }
  assert.equal(checks, 3); assert.equal(x.svc.view(x.coach).stick.of, 3); assert.equal(x.svc.view(x.thinker).cold, null);
});
test('pairs from before repeat checks still work', () => {
  const store = openStore(), svc = core(store), pair = store.add('pair', null, { coach: 'A', thinker: 'B', firstCold: 'app', flip: true, intents: [{ note: 'n', habit: 'view', variant: 0 }], rounds: [], cold: [{ key: 'app', text: 'old one' }, { key: 'cafe', text: 'new one' }], pick: '0', open: null });
  const c = store.add('key', pair.id, { role: 'coach' }, { token: 'c' }), t = store.add('key', pair.id, { role: 'thinker' }, { token: 't' }); const k = svc.view(c.token).stick; assert.deepEqual([k.check, k.pick, k.after, k.of], [1, '0', '0', 1]); assert.equal(svc.view(t.token).role, 'thinker');
});
test('either person can delete the pair', () => { for (const side of ['coach', 'thinker']) { const x = start(); assert.equal(x.svc.act(x[side], 'delete', {}).gone, true); for (const s of ['coach', 'thinker']) assert.throws(() => x.svc.view(x[s]), { status: 401 }); } });
test('Hindi covers every question, habit, problem and feather', () => {
  for (const m of MOVES) { assert.ok(HI.habit[m.id]); for (let v = 0; v < 4; v++) { assert.equal(guard(HI.ask[m.id][v]), null); assert.notEqual(HI.ask[m.id][v], wording(m.id, v)); } }
  assert.deepEqual(Object.keys(HI.cold).sort(), Object.keys(COLD).sort()); for (const f of Object.values(FEEL)) assert.ok(WORDS[f.name]);
  const x = start(); assert.match(x.svc.view(x.thinker, 'hi').cold.problem, /दोस्त/); assert.match(x.svc.view(x.thinker).cold.problem, /friend/);
});
