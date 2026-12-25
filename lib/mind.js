// Safety only. A small open model (Universal Sentence Encoder, English) runs on Pip's own server, so no words go to an
// AI company. It looks for heavy or worrying words that the phrase lists miss. It plays no part in the coaching, and
// because it can be wrong, it only ever makes Pip ask, never stop someone.
import { sentences } from './engine.js';
import { WORRY } from './weights.js';

// Someone who has just tapped "clearer" is probably not in danger, so that needs a stronger sign. The phrase lists stop either way.
export const HEAVY_AT = .65, HEAVY_IF_CLEARER = .75;
let loading = null;
const model = () => (loading ??= Promise.all([import('@energetic-ai/embeddings'), import('@energetic-ai/model-embeddings-en')])
  .then(([e, m]) => (e.initModel ?? e.default.initModel)(m.modelSource ?? m.default.modelSource)).catch((e) => { console.error('Reading by phrases only:', e.message); return null; }));
const prep = (s) => s.toLowerCase().replace(/[’‘'`]/g, '').replace(/[^\p{L}\p{N}\s?]/gu, ' ').replace(/\s+/g, ' ').trim();
const score = (c, v, len) => { let z = c.b; for (let i = 0; i < v.length; i++) z += c.w[i] * v[i] / len; return 1 / (1 + Math.exp(-z)); };
const english = (s) => !/[^\u0000-\u024F\u2000-\u206F]/.test(s);

/** { heavy, p }, or null when there is nothing it can read. */
export async function readMind(texts) {
  const list = texts.flatMap((t) => sentences(String(t || '').slice(0, 3000))).filter(english).slice(0, 40); if (!list.length) return null;
  const m = await model(); if (!m) return null;
  const p = Math.max(...(await m.embed(list.map(prep))).map((v) => score(WORRY, v, Math.hypot(...v)))); return { heavy: p > HEAVY_AT, p };
}
/** What to read for each thing a thinker sends. The coach's notes are checked by phrases only. */
export const readFor = (action, b) => (['cold', 'draft', 'ask', 'clue'].includes(action) || (action === 'finish' && b.deep) ? readMind([b.text, b.line, b.deep]).then((m) => m && { ...m, heavy: m.p > (action === 'ask' && b.feel === 'clearer' ? HEAVY_IF_CLEARER : HEAVY_AT) }) : null);
