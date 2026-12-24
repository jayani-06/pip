// How Pip coaches between the coach's visits. The coach sets a direction and approves questions; Pip only ever
// asks those. It reads what kind of moment the thinker is in and picks the best fit, then asks one follow-up.
import { moveById, wording } from './moves.js';

export const KINDS = ['ahead', 'person', 'past', 'self', 'loop'];
// Which moments each question suits, best first. Same order as the questions in moves.js.
export const SUITS = {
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
// A rough reading by phrases, for Hindi and for when the small model isn't there.
const SIGNS = {
  ahead: /\b(going to|gonna|will|i'?ll|want to|plan(ning)? to|decid\w+|should i|thinking (of|about)|tomorrow|next (week|month|year)|about to)\b|(ूँगा|ूँगी|ूंगा|ूंगी)|कल |सोच रह|\w(unga|ungi|oonga|oongi)\b/iu,
  person: /\b(he|she|they|him|her|them|my (friend|boss|manager|mom|mum|dad|father|mother|sister|brother|teacher|roommate|partner))\b|उसन|उसे|उनक|दोस्त|\b(usne|usko|uska|dost)\b/iu,
  past: /\b(was|were|did|didn'?t|went|got|failed|lost|forgot|said|told|happened|yesterday|last (night|week|month)|today)\b|हुआ|किया था|\b(hua|gaya|gayi)\b/iu,
  self: /\b(i'?m|i am) (just |so |such |not )?(an? )?(\w+ )?(stupid|useless|bad|failure|idiot|lazy|weak|dumb|smart|good enough|loser)\b|\bmy fault\b|\bi (always|never)\b|\bi (ruin|mess)\w*|मेरी (ग़लती|गलती)|\bmeri galti\b/iu,
  loop: /\b(what if|keep (thinking|worrying)|can'?t (stop|decide|sleep)|worr\w+|overwhelm\w*|don'?t know what|so much|too much|anxious|nervous|scared)\b|चिंता|डर लग|समझ नहीं|\b(tension|samajh nahi)\b/iu,
};
export const kindsByWords = (text) => Object.fromEntries(KINDS.map((k) => [k, ((String(text).match(new RegExp(SIGNS[k].source, 'giu')) || []).length ? .5 + .1 * Math.min(3, String(text).match(new RegExp(SIGNS[k].source, 'giu')).length) : 0) * (k === 'self' || k === 'loop' ? 1.3 : 1)]));

export const allOf = (habit) => wording.count(habit);
/** Which approved question to ask. used: variants already asked for this habit, newest last. soft: the last one was too much. */
export function choose({ habit, set, draft, kinds, used = [], soft = false }) {
  const list = (set?.length ? set : [...Array(allOf(habit)).keys()]).filter((v) => v >= 0 && v < allOf(habit)), k = kinds || kindsByWords(draft), gentle = moveById[habit].ask.gentle.length;
  const score = (v) => {
    const fit = Math.max(0, ...SUITS[habit][v].map((x, i) => (k[x] || 0) * (1 - i * .2)));
    const last = used.lastIndexOf(v), ago = last < 0 ? 0 : 1 / (used.length - last);
    return fit + (v === moveById[habit].start ? .06 : 0) - ago * .9 - (soft && v >= gentle ? .4 : 0);
  };
  return list.map((v) => [score(v), v]).sort((a, b) => b[0] - a[0] || a[1] - b[1])[0][1];
}

// One follow-up, chosen by what the answer is missing. Also fixed, so the coach knows every word Pip can say.
export const FOLLOW = { more: 'What makes you say that?', step: 'What is one small thing you could do about it this week?', heart: 'What matters most to you in this?' };
const ACTS = /\b(i (could|can|will|would|might|should)|i'?ll|i'?d|let me|try|ask|talk|call|write|plan)\b/i;
export const follow = (answer, shows) => (String(answer).trim().split(/\s+/).length < 12 && !shows ? 'more' : ACTS.test(answer) ? 'heart' : 'step');

export const TOPICS = ['Work', 'Study', 'Friends', 'Family', 'Love', 'Money', 'Health', 'Something else'];
export const FEELINGS = ['Angry', 'Sad', 'Worried', 'Ashamed', 'Too much', 'Okay'];

/** What the coach needs to do next, if anything. Most rounds, the answer is nothing. */
export function advice(rounds, habit) {
  const mine = rounds.filter((r) => r.habit === habit), last = mine.slice(-4), n = (f) => last.filter(f).length;
  if (mine.length && mine.at(-1).feel === 'notme') return 'wrong';
  if (n((r) => r.status === 'own') >= 3) return 'grown';
  if (n((r) => r.feel === 'much') >= 2) return 'heavy';
  if (last.length >= 3 && last.slice(-3).every((r) => r.status === 'missing')) return 'quiet';
  return 'fine';
}
