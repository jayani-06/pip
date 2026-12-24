import test from 'node:test';
import assert from 'node:assert/strict';
import { MOVES, wording } from '../lib/moves.js';
import { STORIES } from '../lib/stories.js';
import { detect, guard, pickQuote, redact, needsPause, sentences, suggestMoves } from '../lib/engine.js';
import { choices } from '../lib/core.js';

test('every built-in question passes the guard', () => { for (const m of MOVES) for (let v = 0; v < 4; v++) assert.equal(guard(wording(m.id, v)), null, wording(m.id, v)); });
test('six stories cover six different habits', () => assert.equal(new Set(STORIES.map((s) => s.habit)).size, 6));
for (const s of STORIES) test(`story: ${s.title}`, () => {
  assert.deepEqual(detect(s.draft, [s.habit]), {}, 'the draft must lack the habit');
  assert.deepEqual(detect(s.before, [s.habit]), {}, 'the early answer must lack it');
  assert.ok(detect(s.after, [s.habit])[s.habit], 'the later answer must show it');
  assert.equal(guard(wording(s.habit), { note: s.note }), null);
  assert.ok(guard(s.note.split(/(?<=[.!?])\s/)[0], { note: s.note }), 'the coach note must not pass');
  assert.match(guard(s.advice), /advice/); assert.notEqual(s.miss.habit, s.habit); assert.ok(s.line && s.miss.reply); assert.equal(guard(wording(s.miss.habit), { note: s.note }), null);
  assert.ok(pickQuote(s.draft, s.habit, []));
  assert.ok(s.answer.split(' ').length >= 6 && !needsPause(s.draft, s.answer));
  assert.ok(choices(s.habit).some((c) => c.id === s.habit) && choices(s.habit).length === 3);
});
test('the guard says why', () => {
  assert.match(guard('You should talk first.'), /advice/); assert.match(guard('Have you considered asking?'), /advice/);
  assert.match(guard('Call me on 98765 43210'), /contact/); assert.match(guard('He is wrong.'), /not a question/);
  assert.match(guard('Why does he only tell his own side of it?', { note: 'He will only tell his own side of it' }), /own words/);
  assert.equal(guard('What else could be true?'), null);
});
test('safety and privacy pieces', () => {
  assert.ok(!/98765|x\.com/.test(redact('a@x.com, +91 98765 43210'))); assert.equal(needsPause('I don’t want to live'), true); assert.equal(needsPause('this deadline is killing me'), false);
  assert.ok(sentences('One two three. Four five six.').length === 2); assert.ok(suggestMoves('He takes a guess and treats it as fact').includes('facts'));
});
