// Reads meaning, not just phrases. A small open model (Universal Sentence Encoder, English) runs on Pip's own
// server, so no words go to an AI company. It can be wrong, so it only ever makes Pip ask, never stop someone.
import { sentences } from './engine.js';
import { WEIGHTS, KIND } from './weights.js';

export const HABIT_AT = .6, HEAVY_AT = .65;
let loading = null;
const model = () => (loading ??= Promise.all([import('@energetic-ai/embeddings'), import('@energetic-ai/model-embeddings-en')])
  .then(([e, m]) => (e.initModel ?? e.default.initModel)(m.modelSource ?? m.default.modelSource)).catch((e) => { console.error('Reading by phrases only:', e.message); return null; }));
const prep = (s) => s.toLowerCase().replace(/[’‘'`]/g, '').replace(/[^\p{L}\p{N}\s?]/gu, ' ').replace(/\s+/g, ' ').trim();
const score = (c, v, len) => { let z = c.b; for (let i = 0; i < v.length; i++) z += c.w[i] * v[i] / len; return 1 / (1 + Math.exp(-z)); };
const english = (s) => !/[^\u0000-\u024F\u2000-\u206F]/.test(s);

/** { heavy, habits: { id: the sentence that shows it }, kinds: { ahead: 0.8, … } }, or null when there is nothing it can read. */
export async function readMind(texts) {
  const list = texts.flatMap((t) => sentences(String(t || '').slice(0, 3000))).filter(english).slice(0, 40); if (!list.length) return null;
  const m = await model(); if (!m) return null;
  const out = { heavy: false, habits: {}, kinds: {} }, best = {};
  (await m.embed(list.map(prep))).forEach((v, i) => {
    const len = Math.hypot(...v);
    for (const [k, c] of Object.entries(WEIGHTS)) { const p = score(c, v, len); if (k === 'worry') out.heavy ||= p > HEAVY_AT; else if (p > HABIT_AT && p > (best[k] || 0)) { best[k] = p; out.habits[k] = list[i]; } }
    for (const [k, c] of Object.entries(KIND)) out.kinds[k] = Math.max(out.kinds[k] || 0, score(c, v, len));
  });
  return out;
}
/** What to read for each thing a thinker sends. The coach's notes are checked by phrases only. */
export const readFor = (action, b) => ({ cold: () => readMind([b.text]), draft: () => readMind([b.text]), answer: () => readMind([b.text]), finish: () => readMind([b.reply]) })[action]?.() ?? null;
