import { MOVES, moveById } from './moves.js';

export function sentences(text) {
  return (String(text).match(/[^.!?\n]+[.!?]*/g) || []).map((s) => s.trim()).filter((s) => s.split(/\s+/).length >= 3);
}

/** Built-in reader: which moves does this text already make? Evidence is always a real sentence. */
export function detect(text, moveIds) {
  const ss = sentences(text);
  const found = {};
  for (const id of moveIds) {
    const hit = ss.find((s) => moveById[id].cue.test(s));
    if (hit) found[id] = hit;
  }
  return found;
}

/** Which habits does a coach's plain note point to? The coach confirms. */
export function suggestMoves(note) {
  return MOVES.map((m) => ({ id: m.id, n: (String(note).match(new RegExp(m.hint.source, 'gi')) || []).length }))
    .filter((x) => x.n).sort((a, b) => b.n - a.n).slice(0, 3).map((x) => x.id);
}

const words = (s) => String(s).toLowerCase().match(/[\p{L}\p{N}']+/gu) || [];
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function mentions(text, terms) {
  return (terms || []).find((t) => t && new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRe(t)}(?=$|[^\\p{L}\\p{N}])`, 'iu').test(text));
}

const ADVICE = /\b(you (should|must|need to|ought to|have to)|i('d| would)? (suggest|recommend|advise)|why (don't|not) you|the (right|best|correct) (choice|answer|option)|have you (considered|thought about|tried))\b/i;

/**
 * Every question passes here before the thinker sees it, whoever wrote it.
 * Returns null when it is fine, or the reason it was held back.
 */
export function guard(question, { note = '', offLimits = [], quote = '' } = {}) {
  const q = question.trim();
  if (redact(q) !== q) return 'It had contact details in it';
  if (/\bcoach\b/i.test(q)) return 'It mentioned the coach';
  if (ADVICE.test(q)) return 'It was advice, not a question';
  if (!q.includes('?') && !/^(name|split|argue|list|describe)\b/i.test(q)) return 'It was not a question';
  if (words(q).length > 40) return 'It was too long';
  if (mentions(`${q} ${quote}`, offLimits)) return 'It touched an off-limits topic';
  const n = words(note);
  const hay = ` ${words(q).join(' ')} `;
  for (let i = 0; i + 5 <= n.length; i++) {
    if (hay.includes(` ${n.slice(i, i + 5).join(' ')} `)) return "It repeated the coach's own words";
  }
  return null;
}

export function pickQuote(draft, moveId, offLimits) {
  const ss = sentences(draft).filter((s) => words(s).length <= 28 && !mentions(s, offLimits));
  return ss.find((s) => moveById[moveId].anchor.test(s)) || '';
}

/** Strip contact details, so neither side can use free text to open a direct channel. */
export function redact(text) {
  return String(text)
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[contact removed]')
    .replace(/\b(https?:\/\/|www\.)\S+/gi, '[link removed]')
    .replace(/(\+?\d[\d\s().-]{7,}\d)/g, '[number removed]')
    .replace(/(^|\s)@[\w.]{3,}/g, '$1[handle removed]');
}

const DISTRESS = /\b(kill(ing)? myself|suicid\w*|end(ing)? my life|want to die|don'?t want to (be alive|live)|hurt(ing)? myself|self[- ]harm\w*|no reason to live|better off dead)\b/i;
export const needsPause = (...texts) => texts.some((t) => DISTRESS.test(String(t || '').replace(/’/g, "'")));
