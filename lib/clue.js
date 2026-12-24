// A small clue. The friend may share what kind of thing it is, and one line if they like, for one problem at a time.
// The coach then guesses knowing something real, but can only answer with a question from Pip's list, so it never becomes a chat.
import { MOVES, moveById, wording } from './moves.js';
import { suits } from './loop.js';

export const LINE = 140;
const same = (a, b) => a.habit === b.habit && a.v === b.v;
/** Up to five questions that fit this kind of thing, each a different way of thinking. Ones already tried on this kind go last. */
export function options(kind, own, past = []) {
  const used = past.filter((x) => x.kind === kind), tried = (q) => used.some((x) => same(x, q));
  return MOVES.map((m) => {
    const fits = suits[m.id].map((l, v) => ({ habit: m.id, v, fit: l.indexOf(kind) })).filter((q) => q.fit >= 0).sort((a, b) => tried(a) - tried(b) || a.fit - b.fit || (b.v === m.start) - (a.v === m.start) || a.v - b.v);
    return fits[0] && { ...fits[0], rank: fits[0].fit + (tried(fits[0]) ? 1.5 : 0) - (m.id === own ? 3 : 0) };
  }).filter(Boolean).sort((a, b) => a.rank - b.rank).slice(0, 5).map(({ habit, v }) => ({ habit, v, short: moveById[habit].short, why: moveById[habit].why, q: wording(habit, v) }));
}
/** What the coach has learned about this one person: for each kind of thing, which ways of thinking landed. */
export function learned(past) {
  const by = {};
  for (const x of past) if (x.feel) { const k = (by[x.kind] ??= {}); (k[x.habit] ??= []).push(x.feel); }
  return Object.entries(by).map(([kind, h]) => ({ kind, rows: Object.entries(h).map(([habit, feels]) => ({ short: moveById[habit].short, feels })) }));
}
