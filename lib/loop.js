// The loop. Plain rules, no AI: Pip never has to understand the problem, because the person says how each question landed.
//
//   see it  ->  look wider (the coach's questions)  ->  one small step  ->  next visit: how did the step go?
//
// After every answer the person taps one of four things, and that tap decides what comes next:
//   clearer: move on.   same: try another way in, once, then move on.
//   heavier: ease off; if it happens twice, stop.   notme: that question doesn't fit, tell the coach and try another.
import { moveById, wording } from './moves.js';

export const MOST = 5; // questions in one round, at the very most
export const KINDS = { ahead: 'Something I have to decide', person: 'Something someone did', past: 'Something that happened', self: 'How I see myself', loop: 'A worry that won’t stop' };
export const TAPS = ['clearer', 'same', 'heavier', 'notme'];
export const HOW = ['helped', 'nohelp', 'notyet', 'changed'];
export const TOPICS = ['Work', 'Study', 'Friends', 'Family', 'Love', 'Money', 'Health', 'Something else'];

// Questions that hold for any problem. The number of each is what gets stored, so only ever add to the end.
export const ASK = {
  see: ['What happened, step by step, the way a camera would show it?', 'What do you know for sure here, and what are you filling in?', 'What is the hardest part of this for you?', 'What exactly needs deciding, and by when?', 'What set this off today?'],
  step: ['What is one small thing you could do about it, and when?', 'If you only had ten minutes for this, what would you do first?', 'What is the easiest part to start with?', 'What can you leave alone for now, so you can do one thing?'],
  ease: ['What would help you feel a little steadier right now?', 'Who could you talk to about this today?'],
  back: { nohelp: 'What did trying it show you?', notyet: 'What got in the way?' },
};
const SUITS = {
  see: [['past', 'person'], ['person', 'loop'], ['self', 'loop'], ['ahead'], ['loop', 'self']],
  step: [['ahead', 'person', 'past'], ['loop'], ['self', 'past'], ['loop', 'ahead']],
  ease: [['self', 'loop'], ['person', 'past']],
  options: [['ahead'], ['ahead', 'past'], ['person', 'ahead', 'past'], ['loop', 'self', 'ahead']],
  facts: [['person', 'loop'], ['self', 'person'], ['loop', 'ahead'], ['past', 'self', 'person']],
  view: [['past', 'person'], ['person', 'past'], ['ahead', 'self'], ['ahead'], ['person', 'loop']],
  wrong: [['ahead', 'loop'], ['ahead'], ['person', 'self'], ['ahead'], ['person', 'self', 'past']],
  cost: [['ahead'], ['loop', 'ahead'], ['person', 'ahead'], ['past', 'self'], ['ahead']],
  test: [['ahead'], ['person', 'loop'], ['loop', 'ahead'], ['past', 'person'], ['self', 'ahead']],
  stuck: [['past', 'self'], ['loop', 'person'], ['ahead', 'loop'], ['self', 'past']],
  harsh: [['self'], ['past', 'person'], ['ahead', 'loop'], ['past', 'self']],
  spiral: [['past', 'person'], ['self', 'past'], ['loop', 'ahead'], ['past']],
};
export const suits = SUITS;
const every = (stage, habit) => [...Array(stage === 'wide' ? wording.count(habit) : ASK[stage].length).keys()];

// Opening questions too close to one the coach has chosen are left for the coach's turn.
const kept = (o, v) => (o.set?.length ? o.set : every('wide', o.habit)).some((w) => wording(o.habit, w) === ASK.see[v]) || (o.habit === 'facts' && v === 1);
/** The best question still unasked in this stage, or null. Fits the kind of moment, and prefers what hasn't been asked lately. */
function pick(stage, o, past) {
  const ids = (stage === 'wide' && o.set?.length ? o.set : every(stage, o.habit)).filter((v) => !o.asks.some((a) => a.stage === stage && a.v === v) && !(stage === 'see' && kept(o, v))); if (!ids.length) return null;
  const s = SUITS[stage === 'wide' ? o.habit : stage], old = past.flatMap((r) => (r.asks || []).filter((a) => a.stage === stage && (stage !== 'wide' || r.habit === o.habit)).map((a) => a.v));
  const score = (v) => { const i = s[v].indexOf(o.kind), last = old.lastIndexOf(v); return (i < 0 ? 0 : 1 - i * .2) + (stage === 'wide' && v === moveById[o.habit].start ? .1 : 0) - (last < 0 ? 0 : 1.5 + 1 / (old.length - last)) - (o.gentle && stage === 'wide' && v >= moveById[o.habit].ask.gentle.length ? .5 : 0); };
  return ids.map((v) => [score(v), v]).sort((a, b) => b[0] - a[0] || a[1] - b[1])[0][1];
}

/**
 * What Pip does next. o: { habit, set, kind, start (1-5), back, gentle, asks: [{ stage, v, feel }] }. past: earlier rounds.
 * Returns { stage, v } for a question, or { end } with the reason: 'done', 'rest' or 'most'.
 */
export function next(o, past = []) {
  const n = o.asks.length, last = o.asks[n - 1], did = (s) => o.asks.some((a) => a.stage === s), times = (s) => o.asks.filter((a) => a.stage === s).length;
  if (o.asks.filter((a) => a.feel === 'heavier').length >= 2) return { end: 'rest' };
  if (n >= MOST) return { end: 'most' };
  const wide = o.back !== 'notyet', owed = (wide && !did('wide') ? 1 : 0) + (did('step') ? 0 : 1), spare = MOST - n > owed;
  const order = ['wide', 'step'].filter((s) => s !== 'wide' || wide), onward = () => order.find((s) => !did(s)) || null;
  let stage;
  if (!last) stage = o.back ? 'back' : o.start >= 4 ? 'wide' : 'see';
  else if (last.feel === 'heavier') stage = did('ease') || !spare ? onward() : 'ease';
  else if ((last.feel === 'same' || last.feel === 'notme') && spare && times(last.stage) < 2 && ['see', 'wide', 'step'].includes(last.stage)) stage = last.stage;
  else stage = onward();
  while (stage) {
    if (stage === 'back') return { stage, v: o.back };
    const v = pick(stage, o, past); if (v !== null) return { stage, v };
    const rest = order.filter((s) => s !== stage && !did(s)); stage = rest[0] || null; // nothing left to ask here
  }
  return { end: 'done' };
}
export const words = (q, habit) => (q.stage === 'wide' ? wording(habit, q.v) : ASK[q.stage][q.v]);

/** Where a round ended: clear, clearer, or not yet. The person's own numbers, nobody's guess. */
export const outcome = (start, end) => (end >= 4 ? 'clear' : end > start ? 'clearer' : 'notyet');

/** What the coach needs to do, if anything. Most rounds, the answer is nothing. */
export function advice(rounds, habit) {
  const mine = rounds.filter((r) => r.habit === habit && r.asks), last = mine.slice(-4), three = mine.slice(-3), full = three.length === 3;
  if (mine.at(-1)?.asks.some((a) => a.feel === 'notme')) return 'wrong';
  if (last.filter((r) => r.why === 'rest').length >= 2) return 'heavy';
  if (full && three.every((r) => r.status === 'notyet')) return 'flat';
  if (full && three.every((r) => r.did === 'notyet')) return 'steps';
  if (last.filter((r) => r.start >= 4).length >= 3) return 'grown';
  return 'fine';
}
