// The loop. Plain rules, no AI: Pip never has to understand the problem, because the person says how each question landed.
//
//   see it  ->  look wider (the coach's questions)  ->  one small step  ->  next visit: how did the step go?
//
// Not everyone arrives with a problem. There are six ways in, and each has its own path: someone who feels empty is never
// asked to argue the other side, and someone who can't say what's wrong gets something to point at instead of a blank box.
//
// After every answer the person taps one of four things, and that tap decides what comes next:
//   clearer: move on.   same: try another way in, once, then move on.
//   heavier: ease off; if it happens twice, stop (once, for someone who came in empty).   dunno: something to point at.
//   notme: that question doesn't fit, tell the coach and try another.
import { moveById, wording } from './moves.js';
import { isNest, nextHard } from './nest.js';

export const MOST = 5; // questions in one round, at the very most
export const KINDS = { ahead: 'Something I have to decide', person: 'Something someone did', past: 'Something that happened', self: 'How I see myself', loop: 'A worry that won’t stop' };
export const TAPS = ['clearer', 'same', 'heavier', 'notme', 'dunno'];
export const HOW = ['helped', 'nohelp', 'notyet', 'changed'];
export const TOPICS = ['Work', 'Study', 'Friends', 'Family', 'Love', 'Money', 'Health', 'Something else'];

export const DOORS = { mind: 'Something’s on my mind', fog: 'Something’s off, but I can’t say what', much: 'It’s all too much', flat: 'I can’t get myself to do anything', numb: 'I feel empty or numb', okay: 'I’m doing okay' };
export const LOW = ['flat', 'numb'], SINCE = { today: 'Just today', days: 'A few days', long: 'Two weeks or more', unsure: 'I’m not sure' };
// path: the stages, in order. most: questions at the very most. earn: the coach's questions wait until something feels clearer. soft: stop at the first "heavier".
export const ROUTES = {
  mind: { path: ['see', 'wide', 'step'], most: MOST }, fog: { path: ['name', 'wide', 'step'], most: MOST, earn: true }, much: { path: ['unload', 'wide', 'step'], most: MOST, earn: true },
  flat: { path: ['spark', 'tiny'], most: 4 }, numb: { path: ['gentle', 'tiny'], most: 3, soft: true }, okay: { path: ['good', 'keep', 'later'], most: 4 },
};
// Questions that hold for any problem. The number of each is what gets stored, so only ever add to the end.
export const ASK = {
  see: ['What happened, step by step, the way a camera would show it?', 'What do you know for sure here, and what are you filling in?', 'What is the hardest part of this for you?', 'What exactly needs deciding, and by when?', 'What set this off today?'],
  step: ['What is one small thing you could do about it, and when?', 'If you only had ten minutes for this, what would you do first?', 'What is the easiest part to start with?', 'What can you leave alone for now, so you can do one thing?'],
  name: ['Which is closest, even if it isn’t quite right?', 'What has today been like, from waking up until now?', 'When did you last feel like yourself? What was different then?', 'If someone who loves you walked in now, what would they notice first?'],
  unload: ['What is on your plate? Tip it all out, in any order.', 'Which one thing, if it moved, would make the rest feel lighter?', 'What can wait until next week?'],
  spark: ['What used to feel good, even a little?', 'What gets in the way most right now?', 'When did you last get going on something? What helped you start?'],
  gentle: ['What would be kindest to your body right now?', 'What feels safe to be near today?', 'What is one thing you can see, hear or feel where you are?'],
  tiny: ['What is the smallest thing you could do in the next ten minutes?', 'Which of these is closest to possible today?', 'What could you do for just two minutes?'],
  good: ['What went right lately, even a little?', 'What did you do that helped it happen?'],
  keep: ['What do you want to do again this week?', 'Who could you share this with?'],
  later: ['What would you like to tell yourself on a hard day?'],
  mean: ['What do you wish they understood?', 'What felt unfair about it?', 'What do you miss most today?', 'What would they have said about today?', 'When did you last feel close to someone? What were you doing?', 'Who might be glad to hear from you?', 'What were you needing when it happened?', 'What would you say to someone you love who had done the same?'],
  after: ['What do you want to remember the next time this comes?'],
  go: ['What will you do first, and when?'],
  smaller: ['What would half of that look like?'],
  ease: ['What would help you feel a little steadier right now?', 'Who could you talk to about this today?'],
  back: { nohelp: 'What did trying it show you?', notyet: 'What got in the way?' },
};
// For days when words are hard: answers to point at. "Rest" is a real answer, and it is never turned into a task.
export const REST = 'Nothing, just rest', RESTS = [REST, 'कुछ नहीं, बस आराम'];
export const PICKS = {
  name: { 0: ['Scared of something', 'Hurt or angry', 'Lonely', 'Worn out', 'Let down by myself'] },
  spark: { 0: ['Music', 'Moving my body', 'Making something', 'Being with someone', 'Being outside'], 1: ['I’m tired', 'It feels pointless', 'I’m scared I’ll fail', 'I don’t know where to begin'] },
  gentle: { 0: ['Lying down', 'A glass of water', 'Fresh air', 'A warm wash', 'A blanket'], 1: ['A person', 'A pet', 'A place', 'Music', 'Nothing right now'] },
  tiny: { 0: ['Open a window', 'Wash my face', 'Sit outside for two minutes', 'Message one person', REST], 1: ['Put on one song', 'Step outside', 'Tidy one small thing', 'Tell someone how today is', REST] },
  ease: { 0: ['Slow breaths', 'A glass of water', 'Stepping away for a bit', 'Hearing a friendly voice'] },
};
export const NOTES = { name: 'A rough guess is fine.', unload: 'Messy is fine.', gentle: 'There’s no right answer. Tapping one is enough.', tiny: 'You don’t have to feel like it first. The feeling can come after you start.' };
const SUITS = {
  see: [['past', 'person'], ['person', 'loop'], ['self', 'loop'], ['ahead'], ['loop', 'self']],
  step: [['ahead', 'person', 'past'], ['loop'], ['self', 'past'], ['loop', 'ahead']],
  ease: [['self', 'loop'], ['person', 'past']],
  options: [['ahead'], ['ahead', 'past'], ['person', 'ahead', 'past'], ['loop', 'self', 'ahead']],
  facts: [['person', 'loop'], ['self', 'person'], ['ahead', 'loop'], ['past', 'self', 'person'], ['loop', 'self', 'person']],
  view: [['past', 'person'], ['person', 'past'], ['self', 'ahead'], ['person', 'ahead'], ['person', 'loop'], ['ahead', 'past', 'person']],
  wrong: [['ahead', 'loop'], ['ahead'], ['person', 'self'], ['ahead'], ['person', 'self', 'past']],
  cost: [['ahead'], ['loop', 'ahead'], ['person', 'ahead'], ['past', 'self'], ['ahead']],
  test: [['ahead'], ['person', 'loop'], ['loop', 'ahead'], ['past', 'person'], ['self', 'ahead']],
  stuck: [['past', 'self'], ['loop', 'person'], ['ahead', 'loop'], ['self', 'past']],
  harsh: [['self'], ['past', 'person'], ['ahead', 'loop'], ['past', 'self']],
  spiral: [['past', 'person'], ['self', 'past'], ['loop', 'ahead'], ['past']],
};
export const suits = SUITS;
// The coach's questions that still make sense when nobody can say what the problem is. "What might make their reaction reasonable?" needs a "they".
export const OPEN = { stuck: [0, 1, 2, 3], harsh: [0, 1, 2], spiral: [1, 2] };
const every = (stage, habit) => [...Array(stage === 'wide' ? wording.count(habit) : ASK[stage].length).keys()];

// Opening questions too close to one the coach has chosen are left for the coach's turn.
const kept = (o, v) => (o.set?.length ? o.set : every('wide', o.habit)).some((w) => wording(o.habit, w) === ASK.see[v]) || (o.habit === 'facts' && v === 1);
/** The best question still unasked in this stage, or null. Fits the kind of moment, and prefers what hasn't been asked lately. */
function pick(stage, o, past) {
  const vague = stage === 'wide' && ROUTES[o.door || 'mind'].earn, ids = (stage === 'wide' && o.set?.length ? o.set : every(stage, o.habit)).filter((v) => (!vague || OPEN[o.habit]?.includes(v)) && !o.asks.some((a) => a.stage === stage && a.v === v) && !(stage === 'see' && kept(o, v))); if (!ids.length) return null;
  const s = SUITS[stage === 'wide' ? o.habit : stage], old = stage === 'name' ? [] : past.flatMap((r) => (r.asks || []).filter((a) => a.stage === stage && (stage !== 'wide' || r.habit === o.habit)).map((a) => a.v));
  const score = (v) => { const i = s ? s[v].indexOf(o.kind) : -1, last = old.lastIndexOf(v); return (i < 0 ? 0 : 1 - i * .2) + (stage === 'wide' && v === moveById[o.habit].start ? .1 : 0) + (stage === 'wide' && v === o.mark ? .45 : 0) - (last < 0 ? 0 : 1.5 + 1 / (old.length - last)) - (o.gentle && stage === 'wide' && v >= moveById[o.habit].ask.gentle.length ? .5 : 0); };
  return ids.map((v) => [score(v), v]).sort((a, b) => b[0] - a[0] || a[1] - b[1])[0][1];
}

/**
 * What Pip does next. o: { door, habit, set, kind, start (1-5), back, gentle, asks: [{ stage, v, feel }] }. past: earlier rounds.
 * Returns { stage, v } for a question, or { end } with the reason: 'done', 'rest' or 'most'.
 */
export function next(o, past = []) {
  if (isNest(o.door)) return nextHard(o);
  const r = ROUTES[o.door || 'mind'], n = o.asks.length, last = o.asks[n - 1], did = (s) => o.asks.some((a) => a.stage === s), times = (s) => o.asks.filter((a) => a.stage === s).length;
  if (o.asks.filter((a) => a.feel === 'heavier').length >= (r.soft ? 1 : 2)) return { end: 'rest' };
  if (n >= r.most) return { end: 'most' };
  // What still has to happen before the end. Looking back on an undone step goes straight to a smaller one.
  const path = o.back === 'notyet' ? r.path.slice(-1) : o.led || (o.back && r.path.includes('wide')) || (!r.earn && o.start >= 4 && r.path.includes('wide')) ? r.path.slice(1) : r.path;
  // Until something feels lighter, there is no "it" to act on, so the step is just something tiny.
  const earned = !r.earn || o.back || o.asks.some((a) => a.feel === 'clearer'), order = did('tiny') ? ['tiny'] : earned ? path : path.filter((s) => s !== 'wide').map((s) => (s === 'step' ? 'tiny' : s)), onward = () => order.find((s) => !did(s)) || null;
  const owed = did('tiny') ? 0 : path.filter((s) => !did(s)).length, spare = r.most - n > owed;
  let stage;
  if (!last) stage = o.back ? 'back' : order[0];
  else if (last.feel === 'heavier') stage = did('ease') || !spare ? onward() : 'ease';
  else if (last.feel === 'dunno' && last.stage === 'step' && spare && !did('tiny')) stage = 'tiny'; // too big a question: offer something to point at
  else if (last.feel === 'dunno' && last.stage !== 'step' && last.stage !== 'tiny' && spare && !did('name') && r.path.includes('step')) stage = 'name';
  else if (last.feel !== 'clearer' && spare && times(last.stage) < 2 && !['ease', 'back'].includes(last.stage)) stage = last.stage;
  else stage = onward();
  while (stage) {
    if (stage === 'back') return { stage, v: o.back };
    const v = pick(stage, o, past); if (v !== null) return { stage, v };
    const was = stage; stage = order.find((s) => s !== was && !did(s)) || null; // nothing left to ask here
  }
  return { end: 'done' };
}
// One deeper thought, at the end. It is never an extra question in the round: it's optional, they pick one or none, and only on a visit that
// went gently, with a named problem. Someone who came in overwhelmed, or felt anything heavier, is never asked.
export const DEEP = { now: 'What do you understand differently now?', why: 'What makes this a good first step?', guess: 'What did you assume, that you’re not so sure of now?', new: 'What possibility hadn’t you considered?', unsure: 'What are you still unsure about?' };
/** The same five, short enough to tap. */
export const CHANGED = { now: 'I see it differently', why: 'I know why this step', guess: 'I questioned something I’d assumed', new: 'I found another possibility', unsure: 'I’m still unsure' };
/** Whether this visit is one that could take it. Two visits in a row never are. */
export const calm = (o, last) => (o.door || 'mind') === 'mind' && !o.back && ['done', 'most'].includes(o.now?.end) && !o.asks.some((a) => a.feel === 'heavier') && !last?.deepAsked;
/**
 * What they can pick from, once they've said how clear it is. Three are always there, even when nothing feels clearer: someone can doubt
 * an assumption and feel less sure than before. How it felt and how the thinking changed are two different things.
 */
export const deeper = (kind, start, end, step) => (!end ? [] : [step && (kind === 'ahead' || end <= start) ? 'why' : end > start ? 'now' : null, 'guess', 'new', 'unsure'].filter(Boolean));
export const picks = (q) => PICKS[q.stage]?.[q.v] || null;
/** The step they leave with, in their own words. Rest is allowed to be just rest. */
export const stepOf = (asks) => asks.filter((a) => ['step', 'tiny', 'keep', 'go', 'smaller'].includes(a.stage) && a.answer && !RESTS.includes(a.answer) && (a.stage !== 'step' || a.answer.split(/\s+/).length >= 3)).at(-1)?.answer || null;
export const words = (q, habit) => (q.stage === 'wide' ? wording(habit, q.v) : ASK[q.stage][q.v]);

/** Where a round ended: clear, clearer, or not yet. The person's own numbers, nobody's guess. */
export const outcome = (start, end) => (end >= 4 ? 'clear' : end > start ? 'clearer' : 'notyet');

/** Days when someone was struggling. The coach never learns that they happened. */
export const PRIVATE = [...LOW, 'much'];
/** What the coach gets back: one card for every few ordinary visits, so nothing can be matched to a day. No words, no dates, no order. */
export function cards(rounds, every, hidden) {
  const plain = rounds.filter((r) => r.asks && !r.stopped && !r.led && !r.quiet && !hidden(r.door || 'mind')), out = [];
  for (let i = 0; i + every <= plain.length; i += every) {
    const g = plain.slice(i, i + every), hit = {}; for (const r of g) for (const a of r.asks) if (a.stage === 'wide' && a.feel !== 'dunno') (hit[`${r.habit}:${a.v}`] ??= { habit: r.habit, v: a.v, feels: [] }).feels.push(a.feel);
    const results = Object.values(hit).map((x) => ({ ...x, feels: x.feels.sort() })).sort((a, b) => a.habit.localeCompare(b.habit) || a.v - b.v), m = g.filter((r) => Number.isInteger(r.mark)).at(-1);
    out.push({ n: out.length + 1, dots: g.map((r) => [r.start, r.end]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), results, mark: m ? { habit: m.habit, v: m.mark } : null });
  }
  return out;
}
/** Which of the coach's questions have fallen flat twice, and whether to try packing instead of asking for a while. */
export function flat(list, habit) {
  const n = {}; for (const c of list) for (const r of c.results) if (r.habit === habit) for (const f of r.feels) n[r.v] = (n[r.v] || 0) + (f === 'clearer' ? -1 : 1);
  const two = list.slice(-2); return { swap: Object.keys(n).filter((v) => n[v] >= 2).map(Number), pack: two.length === 2 && two.every((c) => c.results.length && !c.results.some((r) => r.feels.includes('clearer'))) };
}
