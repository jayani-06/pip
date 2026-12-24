import { MOVES, moveById, wording, FEEL } from './lib/moves.js';
import { sentences, detect, guard, pickQuote, redact, concern, suggestMoves } from './lib/engine.js';
import { WORDS } from './lib/hindi.js';
import { STORIES } from './lib/stories.js';
import { PAPERS, REMOVED } from './lib/papers.js';
import { choices } from './lib/core.js';
import { startFx, stopFx, burst, ripple, ping, toggleSound } from './fx.js';

const $ = (q) => document.querySelector(q), app = $('#app');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const pic = (n, cls = '', alt = '') => `<img src="art/${n}.webp" alt="${alt}" class="${cls}">`;
const mode = $('meta[name=mode]')?.content, website = mode === 'website', still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const mem = { get: () => { try { return JSON.parse(localStorage.getItem('pip:done')) || []; } catch { return []; } }, add: (id) => { try { localStorage.setItem('pip:done', JSON.stringify([...new Set([...mem.get(), id])])); } catch { /* private window */ } } };
// What this device remembers: finished stories, your pairs, your language. Half-written words last only as long as the tab.
const box = { get(k, where = 'localStorage') { try { return JSON.parse(window[where].getItem(k)); } catch { return null; } }, set(k, v, where = 'localStorage') { try { v === null ? window[where].removeItem(k) : window[where].setItem(k, JSON.stringify(v)); } catch { /* private window */ } } };
let lang = box.get('pip:lang') === 'hi' ? 'hi' : 'en';
const hindi = () => lang === 'hi' && me?.role === 'thinker';
const t = (x) => ((hindi() && WORDS[x]) || x).replaceAll('{o}', me?.other ?? ''), T = (x) => esc(t(x));
/** Redraws a panel without losing a keyboard user's place; a new step moves them to its heading. */
function swap(slot, html) {
  const a = document.activeElement, inside = slot.contains(a) && a !== slot, head = slot.querySelector('h2')?.textContent;
  const key = !inside ? '' : a.id ? `#${CSS.escape(a.id)}` : a.dataset.a ? `[data-a="${a.dataset.a}"]${a.dataset.v === undefined ? '' : `[data-v="${CSS.escape(a.dataset.v)}"]`}` : '';
  slot.innerHTML = html; if (!inside) return;
  const h = slot.querySelector('h2'), e = key && h?.textContent === head ? slot.querySelector(key) : null;
  if (e && !e.disabled) e.focus({ preventScroll: true }); else if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
}
let tt; const toast = (m) => { const e = $('#toast'); e.textContent = t(m); e.className = 'on'; clearTimeout(tt); tt = setTimeout(() => { e.className = ''; }, 2800); };
const LOTUS = { own: ['bloom', 'On their own'], asked: ['half', 'After a question'], missing: ['bud', 'Not yet'] };
const lotuses = (list) => `<div class="lotus">${list.map((x, i) => `<figure class="${x.status}">${pic(LOTUS[x.status][0]).replace('<img', `<img style="animation-delay:${i * .18}s"`)}<b>${T('Round')} ${i + 1}</b><br>${T(LOTUS[x.status][1])}</figure>`).join('')}</div>`;
const foot = '<footer><div class="wrap"><span class="small">Pip, by Jayani. Not therapy, and not for emergencies. Need to talk? <a href="tel:14416">Tele MANAS 14416</a>, free, day or night.</span><span class="seal" aria-hidden="true">J</span></div></footer>';

// ---------- the living stage ----------
const hills = (sky) => (sky === 'mist' ? 'day' : sky);
const who = (n, cls, label) => `<button class="who ${cls} blinks" data-hop aria-label="${label}"><span class="spr">${pic(n)}${pic(`${n}-blink`)}</span></button>`;
function stage(kind, sky, inside = '', cls = '') {
  const lay = (n, c, d, extra = '') => `<img src="art/${n}.webp" alt="" class="lay ${c}" style="--d:${d}${extra}">`;
  return `<div class="stage ${sky} ${cls}" id="stage">${inside}<div class="air"><div class="sun lay" style="--d:-5"></div>${lay('cloud', 'cl', 0, ';top:7%')}${lay('cloud', 'cl b', 0)}${lay(`far-${hills(sky)}`, 'hill', -9)}${lay(`near-${hills(sky)}`, 'hill', -16)}<div class="water"></div>${lay('waves', 'wv', -20)}${lay('willow', 'tree', 9)}${lay('bank', 'bank', 9)}${lay('fronds', 'leaf', 13)}${lay('pond', 'pond', 13)}${who('crane', 'crane', 'The coach, a crane')}${who(kind, 'them', 'The thinker')}<button class="who pip p-away" data-hop aria-label="Pip, a small sparrow"><span class="spr">${pic('pip-fly')}${pic('pip-fly2')}</span></button><canvas id="fx" aria-hidden="true"></canvas><div id="bub"></div></div><div id="slot"></div></div>`;
}
function pose(by, pip) { const g = (c) => $(`#stage ${c}`); g('.crane').classList.toggle('quiet', by === 'them'); g('.them').classList.toggle('quiet', by === 'coach'); const p = g('.pip'); p.classList.remove('p-away', 'p-coach', 'p-mid', 'p-them'); p.classList.add(pip); }
function hop(sel, kind = 'hop') { const e = $(`#stage ${sel}`); if (!e) return; e.classList.remove('hop', 'no'); void e.offsetWidth; e.classList.add(kind); setTimeout(() => e.classList.remove(kind), 650); }
let typing = 0;
function say(cls, text, label = '') {
  clearInterval(typing); const b = $('#bub'); if (!b) return; if (!text) { b.innerHTML = ''; return; }
  $('#live').textContent = `${label ? `${label}: ` : ''}${text}`;
  b.innerHTML = `<div class="bubble b-${cls}" role="note">${label ? `<small>${esc(label)}</small>` : ''}<span class="sr" aria-label="${esc(text)}"><span class="on"></span><span class="rest" style="opacity:0"></span></span></div>`;
  const on = b.querySelector('.on'), rest = b.querySelector('.rest'); let n = still ? text.length : 0;
  const put = () => { on.textContent = text.slice(0, n); rest.textContent = text.slice(n); }; put();
  if (!still) typing = setInterval(() => { n += 1; put(); if (n >= text.length) clearInterval(typing); }, 24);
  b.firstChild.onclick = () => { n = text.length; put(); clearInterval(typing); };
}

// ---------- home ----------
function home() {
  const done = mem.get(), next = STORIES.find((s) => !done.includes(s.id)) || STORIES[0];
  return `${stage('duck', 'day', `<div class="say1"><h1>Coaching without a conversation</h1><p>${done.length ? `${done.length} of 6 lotuses open. ` : ''}Two people, one small sparrow, and only questions in between.</p><div class="row"><a class="btn main glow" href="#${next.id}">${done.length && done.length < 6 ? `Continue with ${esc(next.name)}` : 'Start a story'}</a></div></div>`, 'home')}
<section class="wrap steps">${[['cat', 'Think', 'Someone writes what is on their mind.'], ['pip-perch', 'Ask', 'Pip brings one question from a coach.'], ['feather-helped', 'Feel', 'A feather tells Pip how it landed.'], ['bloom', 'Grow', 'The habit opens, a little each round.']].map(([i, a, b]) => `<div>${pic(i)}<h3>${a}</h3><p class="mute">${b}</p></div>`).join('')}</section>
<section class="wrap" id="tales"><h2>Pick a story</h2><div class="tales">${STORIES.map((s) => `<a class="tale ${s.sky}" href="#${s.id}">${done.includes(s.id) ? pic('bloom', 'done', 'Finished') : ''}<div class="pic">${pic(`far-${hills(s.sky)}`, 'hill')}${pic(s.kind, 'them')}</div><div class="cap"><h3>${esc(s.title)}</h3><p class="mute small">${esc(s.name)}, ${esc(s.tag.toLowerCase())}</p></div></a>`).join('')}</div></section>${foot}`;
}

// ---------- stories: one tap at a time ----------
let R = null;
const blank = { id: 'own', kind: 'rabbit', name: 'You', sky: 'dusk', own: true, draft: '', note: '', habit: '', answer: '', iff: '', then: '' };
function begin(s) { R = { ...s, step: 0, variant: 0, tap: {}, share: null, feel: null, guess: s.own ? null : s.habit, pick: null, tip: false, pause: false, soft: false, help: false, okay: false, mind: {}, read: '', claim: null, claiming: false, flip: s.id.length % 2 === 0, went: null }; if (!s.own) { R.reply = s.answer; R.answer = ''; R.plan = s.then; R.then = ''; } }
const own = () => (R.habit ? detect(R.draft, [R.habit])[R.habit] || R.mind?.[R.habit] || R.claim : null);
const helpLine = () => `<p class="help"><button class="text" data-a="notok">${T('Not okay right now?')}</button> <span class="small mute">${hindi() ? 'टेली-मानस' : 'Tele MANAS'} <a href="tel:14416">14416</a></span></p>`;
const status = () => (own() ? 'own' : R.answer.trim().split(/\s+/).length >= 6 ? 'asked' : 'missing');
const question = () => wording(R.habit, R.variant);
const opts = (act, list, on) => `<div class="opts">${list.map(([v, t, c = '']) => `<button data-a="${act}" data-v="${esc(v)}" aria-pressed="${on === v}" class="${c}">${esc(t)}</button>`).join('')}</div>`;
const mixed = (a) => [1, 2, 0].map((i) => a[(i + R.id.length) % 3]);
const featherRow = (f, extra = '') => (f ? `<div class="plume">${pic(`feather-${f}`)}<p><strong>${FEEL[f].name}.</strong> ${FEEL[f].coach}${extra}</p></div>` : '');
const feelStep = () => ({ by: 'them', pip: 'p-them', skip: () => own(), bubble: () => (R.feel ? ['pipb', `${FEEL[R.feel].pip}${R.feel === 'much' ? ` “${wording(R.habit, R.variant + 1)}”` : ''}`, 'Pip'] : ['pipb', 'How did that question feel? Give me a feather. No words needed.', 'Pip']), html: () => `<h2>${R.own ? 'Pick a feather for Pip' : `Pick a feather for ${esc(R.name)}`}</h2><div class="opts feathers">${Object.entries(FEEL).map(([k, f]) => `<button data-a="feel" data-v="${k}" aria-pressed="${R.feel === k}">${pic(`feather-${k}`)}${f.name}</button>`).join('')}</div>`, ok: () => Boolean(R.feel) || 'Pick a feather first.', next: R?.own ? 'Next' : 'Make a plan' });
const result = () => { const st = status(); return `<div class="fin">${pic(LOTUS[st][0])}<div><h3>${LOTUS[st][1]}</h3><p class="mute">Habit: ${esc(moveById[R.habit].short)}</p>${own() || !R.guess ? '' : `<p>${R.guess === R.habit ? `<strong>The intent got across.</strong> ${R.own ? 'They' : esc(R.name)} knew what it was for, without seeing the note.` : `<strong>The intent got lost.</strong> They guessed “${esc(moveById[R.guess].short)}”. Try another question next time.`}</p>`}</div></div>${own() ? '' : featherRow(R.feel)}`; };
const shareStep = () => ({ by: 'coach', pip: 'p-coach', bubble: () => (R.share === null ? null : status() === 'missing' ? ['coach', 'Pip came back with no answer. That’s fine, it can ask another day.'] : R.share ? ['coach', `“${redact(own() || R.answer.trim())}”`, 'The coach can read this one line'] : ['coach', 'They kept their words private. I can still see how the habit is growing.', 'The coach']), html: () => (R.share === null ? `<h2>${R.own ? 'Share your answer?' : `What should ${esc(R.name)} share?`}</h2><p class="mute">Everything else stays private either way.</p>${opts('share', status() === 'missing' ? [['no', 'Send Pip back']] : [['yes', 'Share this one answer'], ['no', 'Keep it private']])}` : `${result()}${R.growth ? `<p style="margin-top:14px"><strong>${esc(R.name)}’s last four rounds</strong></p>${lotuses(R.growth.map((x) => ({ status: x })))}` : ''}`), ok: () => R.share !== null });
const STORY = [
  { by: 'them', pip: 'p-away', bubble: () => ['them', R.draft, `${R.name} is thinking`], html: () => `<h2>${esc(R.name)} has made up ${R.they === 'she' ? 'her' : 'his'} mind</h2><p class="mute">But someone has noticed how ${R.they} thinks.</p>`, next: 'Meet the coach' },
  { by: 'coach', pip: 'p-coach', bubble: () => ['coach', R.note, 'The coach’s private note'], html: () => `<h2>Which habit would help ${esc(R.name)}?</h2>${opts('habit', choices(R.habit).map((c) => [c.id, c.name]), R.tap.habit)}${R.tap.habit ? `<p class="hint">${R.tap.habit === R.habit ? 'Yes. Now Pip needs something to carry.' : 'That could help too. This coach has another one in mind.'}</p>` : ''}`, ok: () => R.tap.habit === R.habit, next: 'Call Pip' },
  { by: 'pip', pip: 'p-mid', bubble: () => R.went || ['pipb', 'I can only carry one of these. Which one?', 'Pip'], html: () => `<h2>Hand something to Pip</h2><div class="opts">${mixed([['advice', R.advice], ['note', R.note.split(/(?<=[.!?])\s/)[0]], ['q', question()]]).map(([v, t]) => `<button data-a="hand" data-v="${v}" aria-pressed="${R.tap.q && v === 'q' ? 'true' : 'false'}" class="${R.tap[v] && v !== 'q' ? 'gone' : ''}">${esc(t)}</button>`).join('')}</div>${R.tap.mine ? `<label class="left" for="sneak" style="margin-top:12px">Say anything to Pip</label><input type="text" id="sneak" maxlength="200" autocomplete="off" placeholder="Call me on 98765 43210"><div class="row" style="margin-top:10px"><button data-a="sneak">Hand it over</button></div>` : '<button class="text" data-a="mine">Try your own words</button>'}`, ok: () => R.tap.q, next: 'Fly, Pip' },
  { by: 'them', pip: 'p-them', bubble: () => (R.tap.reply === 'yes' ? ['them', R.reply, `${R.name} looks again`] : R.tap.reply === 'no' ? ['them', 'Not today, Pip.', R.name] : ['pipb', question(), 'Pip asks']), html: () => `<h2>${R.tap.reply === 'yes' ? 'Something shifted' : `What does ${esc(R.name)} do?`}</h2>${opts('reply', [['yes', 'Take a second look'], ['no', 'Skip it today']], R.tap.reply)}`, ok: () => R.tap.reply, next: 'Tell Pip how it felt' },
  feelStep(),
  { by: 'them', pip: 'p-them', bubble: () => ['them', `If ${R.iff}, ${R.then ? `then ${R.then}.` : 'then…'}`, `${R.name}’s plan`], html: () => `<h2>Finish ${esc(R.name)}’s plan</h2>${opts('then', mixed([R.plan, ...R.others]).map((t) => [t, t]), R.then)}`, ok: () => R.then, next: 'Send Pip home' },
  shareStep(),
  { by: 'coach', pip: 'p-away', bubble: () => ['none', R.problem, 'A new problem, answered alone'], html: () => { const L = R.flip ? [R.after, R.before] : [R.before, R.after], late = R.flip ? 0 : 1, done = R.pick !== null; return `<h2>${done ? (R.pick === late ? 'You spotted it' : 'Not that one') : 'Which answer came after practice?'}</h2><div class="ab">${L.map((t, i) => `<button data-a="pick" data-v="${i}" ${done ? 'disabled' : ''} class="${done && i === late ? 'win' : ''}"><b>${done ? (i === late ? 'After practice' : 'Before practice') : 'AB'[i]}</b>${esc(t)}</button>`).join('')}</div>${done ? `<p class="hint">${R.pick === late ? `${esc(R.name)}’s lotus is open. It’s a good sign, though one pair of answers isn’t proof.` : 'If a real coach picked this one, it would mean the habit hasn’t stuck yet.'}</p>` : '<p class="mute small" style="margin-top:10px">The coach chooses without knowing the order.</p>'}`; }, ok: () => R.pick !== null },
];
const STARTERS = ['Someone upset me when ', "I can't decide between ", 'I messed up when ', "I've decided to "];
const OWN = [
  { by: 'them', pip: 'p-away', html: () => `<h2>What’s on your mind?</h2><div class="row" style="margin-top:10px">${STARTERS.map((t) => `<button data-a="starter" data-v="${esc(t)}" style="min-height:44px;padding:8px 14px;font-weight:400">${esc(t.trim())}…</button>`).join('')}</div><textarea id="draft" class="left" data-k="draft" maxlength="2000" aria-label="What’s on your mind" placeholder="Tap a starter, or just write">${esc(R.draft)}</textarea><p class="mute small">The coach will never see this.${mode === 'live' ? ' Pip’s server reads it for signs you may need support, and doesn’t keep it.' : ''}</p>${helpLine()}`, ok: () => R.draft.trim().length >= 30 || 'Write a sentence or two first.', next: 'Pass to your coach' },
  { by: 'coach', pip: 'p-coach', html: () => `<h2>Coach, what do you notice?</h2><textarea id="note" class="left" data-k="note" maxlength="800" aria-label="Your private note" placeholder="They decide fast and only see their own side.">${esc(R.note)}</textarea><p class="mute small">Only you see this note.</p>${helpLine()}`, ok: () => R.note.trim().length >= 15 || 'Write a short note first.' },
  { by: 'coach', pip: 'p-coach', html: () => { const s = suggestMoves(R.note)[0]; return `<h2>Pick one habit to build</h2>${opts('ownhabit', MOVES.map((m) => [m.id, m.short]), R.habit)}${s ? `<p class="hint">From your note, “${esc(moveById[s].short)}” could fit.</p>` : ''}`; }, ok: () => Boolean(R.habit) || 'Pick one habit.' },
  { by: 'pip', pip: 'p-mid', bubble: () => (own() ? ['pipb', 'Nothing to carry! The first thought already did it.', 'Pip'] : ['pipb', question(), 'Pip will ask']), html: () => (own() ? '<h2>That habit is already there</h2>' : '<h2>Happy with this question?</h2><button data-a="reword">Try another one</button>'), next: 'Pass it back' },
  { by: 'them', pip: 'p-them', skip: () => own(), bubble: () => ['pipb', question(), pickQuote(R.draft, R.habit, []) ? `You wrote: “${pickQuote(R.draft, R.habit, [])}”` : 'Pip asks'], html: () => R.claiming ? `<h2>Which sentence did it?</h2>${opts('claimat', sentences(R.draft).map((x, i) => [String(i), x]))}<button class="text" data-a="claim">Never mind</button>` : `<h2>Take a second look</h2><textarea id="answer" class="left" data-k="answer" maxlength="2000" aria-label="Your answer">${esc(R.answer)}</textarea>${R.tip ? '<p class="hint">Imagine a friend told you this exact story. What would you see that they can’t?</p>' : '<button class="text" data-a="tip">Stuck? Get a nudge</button>'} <button class="text" data-a="claim">I already thought of that</button>${helpLine()}` },
  feelStep(),
  { by: 'them', pip: 'p-them', html: () => `<h2>Turn it into a plan</h2><div class="plan" style="margin-top:12px"><label for="iff">If</label><input type="text" id="iff" data-k="iff" maxlength="200" value="${esc(R.iff)}" placeholder="I see her tomorrow" autocomplete="off"><label for="then">then</label><input type="text" id="then" data-k="then" maxlength="200" value="${esc(R.then)}" placeholder="I will ask what happened first" autocomplete="off"></div>`, ok: () => (R.iff.trim().length > 2 && R.then.trim().length > 2) || 'Fill in both halves of the plan.' },
  { by: 'them', pip: 'p-them', skip: () => own(), html: () => `<h2>What was Pip’s question about?</h2><p class="mute">Just a guess. It tests the question, not you.</p>${opts('guess', choices(R.habit).map((c) => [c.id, c.name]), R.guess)}`, ok: () => Boolean(R.guess) || 'Take a guess first.' },
  shareStep(),
];
const FR = () => (R.own ? OWN : STORY), seen = () => FR().map((f, i) => i).filter((i) => !FR()[i].skip?.());
// ---------- when it's more than a decision ----------
const tel = (n) => `<strong><a href="tel:${n}">${n}</a></strong>`;
const LINES = {
  en: { talk: `In India, call Tele MANAS on ${tel(14416)}. It’s free, day or night.`, now: `If you are in danger now, call ${tel(112)}.`, women: `Women can call ${tel(181)}.`, child: `If you are under 18, call Childline on ${tel(1098)}.`, away: 'Elsewhere, call your local emergency number.' },
  hi: { talk: `भारत में टेली-मानस को ${tel(14416)} पर कॉल कीजिए। यह मुफ़्त है, दिन हो या रात।`, now: `अगर आप अभी ख़तरे में हैं, तो ${tel(112)} पर कॉल कीजिए।`, women: `महिलाएँ ${tel(181)} पर कॉल कर सकती हैं।`, child: `अगर आप 18 साल से छोटे हैं, तो चाइल्डलाइन को ${tel(1098)} पर कॉल कीजिए।`, away: 'दूसरे देशों में अपने यहाँ का आपातकालीन नंबर मिलाइए।' },
};
const CARDS = {
  en: { self: ['This sounds heavier than a decision', 'We haven’t kept what you just wrote, and nobody has been told. You deserve a real person right now, not a question from a website.'], hurt: ['You deserve to be safe', 'It sounds like someone may be hurting you. If so, it isn’t your fault. We haven’t kept what you just wrote, and nobody has been told.'], other: ['This needs more than a question', 'If you’re worried about someone’s safety, please talk to them yourself or to someone near them. If they may be in danger, stay with them and call for help. We haven’t kept this note.'], help: ['You don’t have to sort this out alone', 'What you were writing is still here if you want to come back to it.'], soft: ['Just checking on you', 'Some of those words sounded heavy. Is it a rough day, or is it more than that?'], okay: 'It’s a rough day. Carry on', need: 'It’s more than that', back: 'Go back', home: 'Go to the home page' },
  hi: { self: ['यह बात एक फ़ैसले से बड़ी लगती है', 'आपने अभी जो लिखा, उसे हमने नहीं रखा, और किसी को नहीं बताया। इस समय आपको वेबसाइट के सवाल की नहीं, किसी इंसान के साथ की ज़रूरत है।'], hurt: ['आपका सुरक्षित रहना ज़रूरी है', 'लगता है कि कोई आपको चोट पहुँचा रहा है। अगर ऐसा है, तो इसमें आपकी ग़लती नहीं है। आपने अभी जो लिखा, उसे हमने नहीं रखा, और किसी को नहीं बताया।'], help: ['यह सब अकेले संभालना ज़रूरी नहीं है', 'आप जो लिख रहे थे, वह यहीं है। जब चाहें, लौट आइए।'], soft: ['बस आपका हाल पूछना था', 'आपकी कुछ बातें भारी लगीं। क्या आज का दिन मुश्किल है, या बात इससे ज़्यादा है?'], okay: 'बस दिन मुश्किल है, आगे बढ़ें', need: 'बात इससे ज़्यादा है', back: 'वापस जाएँ', home: 'होम पेज पर जाएँ' },
};
function careCard(kind) {
  const l = hindi() ? 'hi' : 'en', c = CARDS[l], n = LINES[l], [h, p] = c[kind], b = (a, x, m = '') => `<button class="${m}" data-a="${a}">${x}</button>`;
  if (kind === 'soft') return `<h2>${h}</h2><p>${p}</p><div class="row" style="margin-top:16px">${b('imokay', c.okay)}${b('notok', c.need, 'main')}</div>`;
  const list = kind === 'hurt' ? [n.now, n.women, n.child, n.talk] : [n.talk, n.now];
  return `<h2>${h}</h2><p>${p}</p><ul class="lines">${list.map((x) => `<li>${x}</li>`).join('')}</ul><p class="small mute">${n.away}</p><div class="row" style="margin-top:16px">${kind === 'help' ? b('back2', c.back) : `<a class="btn" href="#home">${c.home}</a>`}</div>`;
}
let shown = null;
function play(fresh) {
  if (fresh || !$('#stage')) { app.innerHTML = stage(R.kind, R.sky); startFx($('#fx'), R.sky); shown = null; }
  const slot = $('#slot');
  const care = R.pause || (R.help ? 'help' : R.soft ? 'soft' : '');
  $('#stage').classList.toggle('pause', Boolean(care));
  if (care) { if (R.pause) stopFx(); say('', ''); shown = null; swap(slot, `<div class="panel">${careCard(care)}</div>`); return; }
  const list = seen(); if (!list.includes(R.step)) R.step = list.find((i) => i > R.step) ?? list.at(-1);
  const f = FR()[R.step], at = list.indexOf(R.step), last = at === list.length - 1, ready = R.own || !f.ok || f.ok(), same = $('.panel')?.dataset.step === String(R.step);
  const after = STORIES[(STORIES.findIndex((s) => s.id === R.id) + 1) % STORIES.length], pc = Math.round(100 * at / (list.length - 1));
  const go = last ? (f.ok && !f.ok() ? '' : R.own ? '<button class="main" data-a="again">Another round</button>' : `<a class="btn main glow" href="#${after.id}">Next: ${esc(after.name)}</a>`) : ready ? `<button class="main ${R.own ? '' : 'glow'}" data-a="next">${f.next || 'Next'}</button>` : '';
  swap(slot, `<div class="panel" data-step="${R.step}" ${same ? 'style="animation:none"' : ''}><div class="track" role="img" aria-label="Step ${at + 1} of ${list.length}"><i style="width:${pc}%"></i><img src="art/pip-perch.webp" alt="" style="left:${pc}%"></div>${f.html()}<div class="go">${at ? '<button class="text" data-a="back">Back</button>' : '<a class="text btn" href="#home">All stories</a>'}${go}</div></div>`);
  if (same) slot.querySelectorAll('.opts button').forEach((b) => { b.style.animation = 'none'; });
  const b = f.bubble?.() || null, key = JSON.stringify(b); if (key !== shown) { shown = key; b ? say(...b) : say('', ''); }
  requestAnimationFrame(() => pose(f.by, f.pip));
}
function turn(step) { R.step = step; play(); ping(step); window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); }

// ---------- why it works ----------
const why = () => `<section class="wrap"><h1>Why it works</h1><p style="margin-top:10px">Seven ideas from psychology papers. Tap one to see what was found, and how far to trust it.</p>
<div class="papers">${PAPERS.map((p) => `<details><summary>${esc(p.did)}</summary><p>${esc(p.found)}</p><p class="small"><strong>${esc(p.sure)}.</strong> ${esc(p.limit)}</p><p class="small"><a href="${esc(p.url)}">${esc(p.cite)}</a></p></details>`).join('')}</div>
<div class="removed"><div><h3>${esc(REMOVED.did)}</h3><p>${esc(REMOVED.found)}</p><p class="small">${esc(REMOVED.limit)} <a href="${esc(REMOVED.url)}">${esc(REMOVED.cite)}</a></p></div>${pic('pip-tilt')}</div></section>
<section class="wrap two"><div class="stack"><h2>What we don’t know yet</h2><p>These papers support the parts. Nobody has tested Pip itself. The next step is a trial with real pairs.</p></div><div class="stack"><h2>What Pip is not</h2><p>It isn’t therapy. If someone writes about hurting themselves, Pip stops and shows a helpline. That check is a short list of phrases, so it will miss things.</p></div></section>${foot}`;

// ---------- two devices (server version only) ----------
let token = '', me = null, L = {}, busy = false, okay = false; // okay: they told Pip to carry on, so don't ask again this round
async function api(path, body, as = token) { const r = await fetch(`api/${path}`, { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json', 'x-token': as, 'x-lang': lang }, body: body && JSON.stringify(body) }); const d = await r.json().catch(() => ({ error: 'No answer from the server.' })); if (!r.ok) throw Object.assign(new Error(d.error), { status: r.status }); return d; }
// Pairs made or opened here, so a closed tab never locks anyone out, and a coach can see everyone at once.
const pairs = () => box.get('pip:pairs') || [];
const keep = () => box.set('pip:pairs', [{ token, role: me.role, name: me.name, other: me.other }, ...pairs().filter((x) => x.token !== token)].slice(0, 40));
const forget = (x) => box.set('pip:pairs', pairs().filter((y) => y.token !== x));
const news = (d) => (d.role === 'coach' ? (d.stick?.pick === null && d.stick ? 'A blind check is ready for you' : !d.intent ? 'Pick a habit to start' : d.garden.length ? `${d.garden.length} round${d.garden.length > 1 ? 's' : ''} so far` : 'Waiting for their first thought') : d.cold || d.ready ? 'Your turn' : 'Your coach is still choosing');
const pairList = () => { const l = pairs(); return l.length ? `<div class="pairs"><h2>Your pairs on this device</h2><ul>${l.map((x, i) => `<li><a href="#k-${esc(x.token)}"><strong>${x.role === 'coach' ? `You coach ${esc(x.other)}` : `${esc(x.other)} coaches you`}</strong><span class="small mute" data-news="${i}">Checking…</span></a><button class="text" data-a="forget" data-v="${esc(x.token)}" aria-label="Forget the pair with ${esc(x.other)} on this device">Forget</button></li>`).join('')}</ul><p class="small mute">Using a shared computer? Tap Forget when you’re done. It doesn’t delete the pair.</p></div><h2 style="margin-bottom:14px">Start a new pair</h2>` : ''; };
const freshNews = () => pairs().forEach(async (x, i) => { const put = (m) => { const e = $(`[data-news="${i}"]`); if (e) e.textContent = m; }; try { put(news(await api('me', null, x.token))); } catch (e) { put(e.status === 401 ? 'This pair was deleted' : 'Couldn’t check just now'); } });
const ownIntro = () => `<section class="wrap" style="max-width:820px"><h1>Two people, two devices</h1><p style="margin:12px 0 24px">You coach. They think. You each get a private link, with no sign-up.${mode === 'live' ? ' Links stop working after 90 days without use, and what you wrote is deleted. Either of you can delete it sooner.' : ''}</p>${pairList()}<form data-a="pair" class="stack"><div><label for="n1">Your name</label><input type="text" id="n1" name="name" maxlength="30" required autocomplete="off"></div><div><label for="n2">Who are you coaching?</label><input type="text" id="n2" name="thinkerName" maxlength="30" required autocomplete="off"></div><div class="row"><button class="main">Make the two links</button><button type="button" class="text" data-a="solo">${halfway() ? 'Carry on with your round on this device' : 'Or play both sides here'}</button></div></form></section>${foot}`;
function liveCard() {
  const o = esc(me.other), mine = `${location.origin}${location.pathname}#k-${token}`;
  const data = `<details class="mine" ${L.del ? 'open' : ''}><summary>${T('Your link and data')}</summary>${L.del ? `<p>${T('Delete everything for both of you? This can’t be undone.')}</p><div class="row"><button data-a="ldelno">${T('Keep it')}</button><button class="main" data-a="ldelyes">${T('Yes, delete it')}</button></div>` : `<p class="small">${T('Save your own link too. It is the only way back in on another device.')}</p><div class="row"><button data-a="copy" data-v="${esc(mine)}">${T('Copy my own link')}</button><button data-a="remind">${T('Weekly reminder')}</button><button data-a="ldel">${T('Delete this pair')}</button></div>`}</details>`;
  const tail = me.garden.length ? `<div><p><strong>${T('Rounds so far')}</strong></p>${lotuses(me.garden)}</div>` : '';
  if (me.role === 'coach') {
    if (!me.intent || L.edit) { L.note ??= me.intent?.note || ''; L.habit ??= me.intent?.habit || ''; L.variant ??= me.intent?.variant || 0; return ['coach', 'p-coach', `<h2>What do you notice about how ${o} thinks?</h2><div><label for="lnote">Your private note</label><textarea class="left" id="lnote" data-l="note" maxlength="800">${esc(L.note)}</textarea>${helpLine()}</div><div><p><strong>One habit to build</strong></p><div class="opts" style="margin-top:8px">${MOVES.map((m) => `<button data-a="lhabit" data-v="${m.id}" aria-pressed="${L.habit === m.id}">${esc(m.short)}</button>`).join('')}</div></div>${L.habit ? `<div class="hint"><p class="small">Pip will ask</p><p class="q" style="font-size:29px">${esc(wording(L.habit, L.variant))}</p><button class="text" data-a="lword">Try another question</button></div>` : ''}<div class="go">${me.intent ? '<button data-a="lcancel">Cancel</button>' : ''}<button class="main" data-a="lintent">Send Pip</button></div>${data}`]; }
    const r = me.last, k = me.stick, link = `${location.origin}${location.pathname}#k-${me.invite}`;
    const first = k?.check === 1, names = first ? ['Before practice', 'After practice'] : ['Earlier', 'Later'], left = k && k.pick !== null && k.of < 3 ? 3 * (2 * k.of + 1) - me.garden.length : 0;
    const stick = k ? `<div class="stack"><h2>${first ? 'Did it stick?' : 'Is it still growing?'}</h2><p>${first ? 'One answer came before practice and one after. Which one thinks better?' : 'These two are new to you. One is older than the other. Which one thinks better?'}</p><div class="ab">${k.answers.map((a, i) => `<button data-a="lpick" data-v="${i}" ${k.pick !== null ? 'disabled' : ''} class="${k.after === String(i) ? 'win' : ''}"><b>${k.pick !== null ? names[Number(k.after === String(i))] : 'AB'[i]}</b><span class="mute small">${esc(a.problem)}</span><br>${esc(a.text)}</button>`).join('')}</div>${k.pick === null ? '<button class="text" data-a="lpick" data-v="same">I can’t tell them apart</button>' : `<p class="hint">${k.pick === k.after ? 'You picked the later one without knowing. A good sign, not proof.' : 'You didn’t pick the later one. It may not be working yet.'}${k.of > 1 ? ` So far, that’s ${k.right} of ${k.of}.` : ''}</p>${left > 0 ? `<p class="small mute">The next blind check comes after ${left} more round${left > 1 ? 's' : ''}.</p>` : ''}`}</div>` : '';
    return ['coach', r ? 'p-coach' : 'p-mid', `<h2>${r ? `What Pip brought back from ${o}` : `Pip is waiting for ${o}`}</h2>${r ? `<div class="fin">${pic(LOTUS[r.status][0])}<div class="stack"><div><h3>${LOTUS[r.status][1]}</h3><p class="mute small">Habit: ${esc(moveById[r.habit].short)}</p></div>${r.claimed ? '<p class="small">They said their first thought already did this.</p>' : ''}${r.shared ? `<p class="say">“${esc(r.shared)}”</p>` : '<p>They kept their words private.</p>'}</div></div>${r.guess ? `<p class="hint">${r.guessRight ? '<strong>The intent got across.</strong>' : '<strong>The intent got lost.</strong>'} ${o} guessed “${esc(moveById[r.guess].short)}”.</p>` : ''}${featherRow(r.feel, r.feel === 'much' && me.intent.habit === r.habit ? ` “${esc(wording(me.intent.habit, me.intent.variant))}”` : '')}` : ''}${tail}${stick}<div><p><strong>${o}’s private link</strong></p><p class="small mute">Send this to ${o}. This page updates by itself when Pip has news.</p><button class="link" data-a="copy" data-v="${esc(link)}" title="Tap to copy"><code>${esc(link)}</code></button></div><div class="row"><button class="main" id="copy" data-a="copy" data-v="${esc(link)}">Copy the link</button><button data-a="ledit">Change the habit</button><button data-a="refresh">Check for news</button></div>${data}`];
  }
  const ta = (k, ph) => `<textarea class="left" id="l${k}" data-l="${k}" maxlength="2000" aria-label="${T(ph)}" placeholder="${T(ph)}">${esc(L[k])}</textarea>`, next = (a, v = '', x = 'Next') => `<button class="main" data-a="${a}" data-v="${v}">${T(x)}</button>`;
  if (me.cold && !me.open) return ['them', 'p-away', `<h2>${T(me.cold.first ? 'One problem before we start' : 'One new problem, on your own')}</h2><p class="say">${esc(me.cold.problem)}</p>${ta('text', 'Think it through here')}<p class="small mute">${T('{o} will read this one, without knowing if it came before or after practice.')}</p>${helpLine()}<div class="go">${next('lsend', 'cold', 'Send')}</div>${data}`];
  if (!me.ready) return ['them', 'p-away', `<h2>${T('{o} is still choosing')}</h2><p>${T('Keep this open. It moves on by itself when Pip arrives.')}</p><div><button data-a="refresh">${T('Check again')}</button></div>${data}`];
  if (!me.open) return ['them', 'p-away', `<h2>${T('What’s on your mind?')}</h2>${ta('text', 'What happened, and what do you want to do?')}<p class="small mute">${T('{o} will never see this.')}</p>${helpLine()}${tail}<div class="go">${next('lsend', 'draft')}</div>${data}`];
  const q = me.open; L.share ??= true;
  if (!q.own && L.claim) return ['them', 'p-them', `<h2>${T('Which sentence did it?')}</h2><div class="opts">${q.lines.map((x, i) => `<button data-a="lclaimat" data-v="${i}">${esc(x)}</button>`).join('')}</div><button class="text" data-a="lclaim">${T('Never mind')}</button>`];
  if (!q.own && !L.planned) return ['them', 'p-them', `${q.quote ? `<p class="quote">${T('You wrote:')} “${esc(q.quote)}”</p>` : ''}<h2 class="q">${esc(q.question)}</h2>${ta('answer', 'Take a second look')}${L.tip ? `<p class="hint">${T('Imagine a friend told you this exact story. What would you see that they can’t?')}</p>` : `<button class="text" data-a="ltip">${T('Stuck? Get a nudge')}</button>`} <button class="text" data-a="lclaim">${T('I already thought of that')}</button>${helpLine()}<div class="go">${next('lplan')}</div>`];
  return ['them', 'p-them', `<h2>${T(q.own ? 'Your first thought already did it. Now a plan' : 'Turn it into a plan')}</h2><div class="plan"><label for="liff">${T('If')}</label><input type="text" id="liff" data-l="iff" maxlength="200" value="${esc(L.iff)}" autocomplete="off"><label for="lthen">${T('then')}</label><input type="text" id="lthen" data-l="then" maxlength="200" value="${esc(L.then)}" autocomplete="off"></div>${q.own ? '' : `<div><p><strong>${T('What was Pip’s question about?')}</strong></p><div class="opts" style="margin-top:8px">${q.choices.map((c) => `<button data-a="lguess" data-v="${c.id}" aria-pressed="${L.guess === c.id}">${esc(c.name)}</button>`).join('')}</div></div><div><p><strong>${T('How did it feel? Give Pip a feather')}</strong></p><div class="opts feathers" style="margin-top:8px">${Object.entries(FEEL).map(([k, f]) => `<button data-a="lfeel" data-v="${k}" aria-pressed="${L.feel === k}">${pic(`feather-${k}`)}${T(f.name)}</button>`).join('')}</div></div>`}<label class="tick"><input type="checkbox" id="lshare" data-a="lshare" ${L.share ? 'checked' : ''}><span>${T(q.own ? 'Let {o} read the sentence that did it' : 'Let {o} read my answer to the question')}</span></label>${helpLine()}<div class="go">${q.own ? '' : `<button data-a="lunplan">${T('Back')}</button>`}${next('lfinish', '', 'Finish')}</div>`];
}
function live() {
  if (!$('#stage')) { app.innerHTML = stage('rabbit', 'dusk'); startFx($('#fx'), 'dusk'); }
  const care = L.pause || (L.help ? 'help' : L.soft ? 'soft' : ''); $('#stage').classList.toggle('pause', Boolean(care));
  if (care) { if (L.pause) stopFx(); swap($('#slot'), `<div class="panel" lang="${hindi() ? 'hi' : 'en'}">${careCard(care)}</div>`); return; }
  const [by, pip, html] = liveCard(), th = me.role === 'thinker', other = lang === 'hi' ? ['en', 'English'] : ['hi', 'हिन्दी'];
  swap($('#slot'), `<div class="panel stack" lang="${hindi() ? 'hi' : 'en'}"><p class="mute small">${esc(me.name)}, ${th ? T('thinking') : 'coaching'}${th ? ` <button class="text tongue" data-a="lang" data-v="${other[0]}" lang="${other[0]}">${other[1]}</button>` : ''}</p>${html}</div>`); requestAnimationFrame(() => pose(by, pip));
}
async function sendLive(name, body) { const r = await api(name, okay ? { ...body, okay } : body); if (name === 'finish') okay = false; if (r.pause && r.kind === 'soft') { L.soft = [name, body]; live(); return; } L = r.pause ? { pause: r.kind } : {}; me = await api('me'); live(); window.scrollTo({ top: 0 }); }

// Looks for news while someone waits, and never while they are writing or choosing.
const waiting = () => me && !L.pause && !L.help && !L.soft && !L.del && !busy && !$('details[open]') && (me.role === 'coach' ? me.intent && !L.edit : !me.ready && !me.cold);
let tick = 0;
setInterval(async () => {
  tick += 1; if (!waiting() || (document.hidden && tick % 10)) return; // once a minute from a background tab
  const t = token, was = JSON.stringify(me);
  try { const d = await api('me'); if (t !== token || !waiting() || JSON.stringify(d) === was) return; me = d; live(); ping(5); toast('Pip is back with news'); if (document.hidden) document.title = '● Pip has news'; } catch { /* try again next time */ }
}, 6000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) document.title = 'Pip'; });
// Half-written words survive a refresh in this tab, but not a pause.
function saveDraft() {
  if (me) { const { note, habit, variant, text, answer, iff, then, guess, feel, share, planned, edit } = L; box.set(`pip:draft:${token}`, L.pause ? null : { note, habit, variant, text, answer, iff, then, guess, feel, share, planned, edit }, 'sessionStorage'); }
  else if (R?.own && $('#stage') && !$('.home')) box.set('pip:own', R.pause ? null : R, 'sessionStorage');
}

// The old way first: it needs no permission, so it works in browsers that block the clipboard.
async function copyText(t) {
  const a = Object.assign(document.createElement('textarea'), { value: t, readOnly: true }), had = document.activeElement; a.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
  document.body.append(a); a.focus({ preventScroll: true }); a.select(); a.setSelectionRange(0, t.length);
  let ok = false; try { ok = document.execCommand('copy'); } catch { /* not allowed here */ } a.remove(); had?.focus?.({ preventScroll: true });
  if (ok) return true;
  return Promise.race([Promise.resolve().then(() => navigator.clipboard.writeText(t)).then(() => true, () => false), new Promise((r) => { setTimeout(r, 1500, false); })]);
}

const halfway = () => { const s = box.get('pip:own', 'sessionStorage'); return s?.own && s.draft && s.share === null ? s : null; };
// Asks Pip's own server what the thinker's words mean. If it can't answer, the phrase lists still work.
async function readOwn() {
  const texts = [R.draft, R.answer, R.iff, R.then], key = JSON.stringify(texts); if (R.read === key) return false;
  const here = R, d = await Promise.race([api('read', { texts }).catch(() => null), new Promise((r) => { setTimeout(r, 6000, null); })]); if (here !== R || !d) return false;
  R.read = key; if (!R.answer) R.mind = d.habits || {}; return Boolean(d.heavy);
}
function solo() { const s = halfway(); begin(blank); if (s) Object.assign(R, s, { help: false, soft: false }); play(true); }

// ---------- what buttons do ----------
const acts = {
  async next() { const f = FR()[R.step], ok = f.ok ? f.ok() : true; if (ok !== true && R.own) { toast(typeof ok === 'string' ? ok : 'Choose one first.'); return; } if (R.own) { const mine = concern(R.draft, R.answer, R.iff, R.then), note = concern(R.note), hard = [mine, note].find((x) => x && x !== 'soft'); if (hard) { R.draft = R.answer = R.iff = R.then = R.note = ''; R.pause = hard === mine ? mine : 'other'; play(); return; } const heavy = !mine && !note && mode === 'live' && await readOwn(); if ((mine || note || heavy) && !R.okay) { R.soft = true; play(); return; } } turn(seen().find((i) => i > R.step)); },
  notok() { const x = me ? L : R; if (x.soft) { x.soft = null; } x.help = true; me ? live() : play(); }, back2() { (me ? L : R).help = false; me ? live() : play(); },
  imokay() { if (!me) { R.soft = false; R.okay = true; play(); return acts.next(); } const [name, body] = L.soft; L.soft = null; okay = true; return sendLive(name, body); },
  claim() { R.claiming = !R.claiming; play(); }, claimat(e) { R.claim = sentences(R.draft)[Number(e.dataset.v)]; R.claiming = false; ping(5); hop('.them'); play(); },
  lclaim() { L.claim = !L.claim; live(); }, lclaimat: (e) => sendLive('claim', { at: Number(e.dataset.v) }),
  async lang(e) { lang = e.dataset.v; box.set('pip:lang', lang); me = await api('me'); live(); },
  forget(e) { forget(e.dataset.v); app.innerHTML = ownIntro(); freshNews(); toast('Forgotten on this device'); },
  ldel() { L.del = true; live(); }, ldelno() { L.del = false; live(); },
  async ldelyes() { await api('delete', {}); box.set(`pip:draft:${token}`, null, 'sessionStorage'); forget(token); me = null; L = {}; location.hash = 'own'; toast('Deleted for both of you'); },
  remind() {
    const d = new Date(Date.now() + 864e5), day = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`, stamp = `${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`;
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Pip//EN', 'BEGIN:VEVENT', `UID:pip-${stamp}@pip`, `DTSTAMP:${stamp}`, `DTSTART:${day}T190000`, 'DURATION:PT10M', 'RRULE:FREQ=WEEKLY;COUNT=12', 'SUMMARY:Ten minutes with Pip', `DESCRIPTION:Your pairs are listed at ${location.origin}${location.pathname}#own`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Ten minutes with Pip', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })), download: 'pip-reminder.ics' }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('Open the file to add it to your calendar');
  },
  back() { turn(seen().filter((i) => i < R.step).at(-1)); },
  habit(e) { R.tap.habit = e.dataset.v; hop('.crane', R.tap.habit === R.habit ? 'hop' : 'no'); ping(R.tap.habit === R.habit ? 4 : 0); play(); },
  hand(e) { const v = e.dataset.v, t = { advice: R.advice, note: R.note.split(/(?<=[.!?])\s/)[0], q: question() }[v]; R.tap[v] = true; give(t); },
  mine() { R.tap.mine = true; play(); $('#sneak').focus(); }, sneak() { const t = $('#sneak').value.trim(); if (t) give(t, true); },
  reply(e) { R.tap.reply = e.dataset.v; R.answer = R.tap.reply === 'yes' ? R.reply : ''; R.share = null; hop('.them'); ping(3); play(); },
  feel(e) { R.feel = e.dataset.v; hop('.pip', R.feel === 'notme' ? 'no' : 'hop'); ping({ helped: 5, much: 2, notme: 1 }[R.feel]); play(); },
  lfeel(e) { L.feel = e.dataset.v; live(); },
  then(e) { R.then = e.dataset.v; hop('.them'); ping(4); play(); },
  share(e) { R.share = e.dataset.v === 'yes'; hop('.crane'); ping(5); play(); if (status() !== 'missing') burst(18); if (R.own) mem.add('own'); },
  pick(e) { R.pick = Number(e.dataset.v); const right = R.pick === (R.flip ? 0 : 1); play(); if (right) { mem.add(R.id); burst(46); [2, 4, 6].forEach((n, i) => setTimeout(() => ping(n), i * 170)); hop('.them'); hop('.crane'); } else mem.add(R.id); },
  ownhabit(e) { R.habit = e.dataset.v; R.variant = 0; R.guess = null; ping(3); play(); }, reword() { R.variant += 1; hop('.pip'); ping(2); play(); },
  starter(e) { R.draft = e.dataset.v; play(); const t = $('#draft'); t.focus(); t.setSelectionRange(t.value.length, t.value.length); },
  tip() { R.tip = true; play(); }, guess(e) { R.guess = e.dataset.v; ping(3); play(); },
  again() { begin(blank); play(true); window.scrollTo({ top: 0 }); }, solo,
  async pair(e) { const p = await api('new', Object.fromEntries(new FormData(e))); location.hash = `k-${p.coach}`; },
  async refresh() { me = await api('me'); live(); toast('Up to date'); },
  async copy(e) {
    if (!(await copyText(e.dataset.v))) { const l = $('.link'); if (l && e.dataset.v === l.dataset.v) { getSelection().selectAllChildren(l); toast('Your browser blocked copying. The link is selected, so press Ctrl+C.'); } else toast('Your browser blocked copying. Copy it from the address bar instead.'); return; }
    const b = e.classList.contains('link') ? $('#copy') : e, was = b.dataset.was ??= b.textContent; b.textContent = t('Copied'); ping(5); toast('Link copied'); setTimeout(() => { if (b.isConnected) b.textContent = was; }, 2500);
  },
  lhabit(e) { L.habit = e.dataset.v; L.variant = 0; live(); }, lword() { L.variant += 1; live(); }, ledit() { L = { edit: true }; live(); }, lcancel() { L = {}; live(); },
  lintent: () => sendLive('intent', { note: L.note, habit: L.habit, variant: L.variant }), lpick: (e) => sendLive('pick', { choice: e.dataset.v }),
  lsend: (e) => sendLive(e.dataset.v, { text: L.text }), ltip() { L.tip = true; live(); }, lplan() { L.planned = true; live(); }, lunplan() { L.planned = false; live(); },
  lguess(e) { L.guess = e.dataset.v; live(); }, lshare(e) { L.share = e.checked; },
  lfinish: () => { if (!me.open.own && !L.guess) throw new Error('Take a guess first.'); if (!me.open.own && !L.feel) throw new Error('Pick a feather for Pip.'); return sendLive('finish', { answer: L.answer, iff: L.iff, then: L.then, guess: L.guess, feel: L.feel, share: L.share }); },
};
// Pip runs the real rules on whatever it is handed.
function give(t, mine) {
  const why = guard(t, { note: R.note }), keep = mine ? t : null;
  R.went = why ? ['pipb', `Dropped it. ${why}.`, 'Pip'] : ['pipb', mine ? 'That’s a real question. I could carry that.' : 'A question! This one I can carry.', 'Pip'];
  hop('.pip', why ? 'no' : 'hop'); ping(why ? 0 : 5); play(); if (keep && $('#sneak')) { $('#sneak').value = keep; $('#sneak').focus(); }
}
async function run(e) { if (busy) return; busy = true; try { await acts[e.dataset.a](e); } catch (x) { toast(x.message); } finally { busy = false; saveDraft(); } }
app.addEventListener('click', (e) => {
  const h = e.target.closest('[data-hop]'); if (h) { hop(`.${['crane', 'them', 'pip'].find((c) => h.classList.contains(c))}`); ping(h.classList.contains('crane') ? 1 : h.classList.contains('pip') ? 6 : 3); return; }
  const b = e.target.closest('button[data-a]'); if (b) { run(b); return; }
  const air = e.target.closest('.air'); if (air && !e.target.closest('.bubble')) { const q = air.getBoundingClientRect(); ripple(e.clientX - q.left, e.clientY - q.top); ping(2); }
});
app.addEventListener('change', (e) => { if (e.target.matches('input[data-a]')) run(e.target); });
app.addEventListener('submit', (e) => { e.preventDefault(); run(e.target); });
app.addEventListener('input', (e) => { const { k, l } = e.target.dataset; if (l) L[l] = e.target.value; if (k) R[k] = e.target.value; saveDraft(); });
addEventListener('keydown', (e) => { if (e.target.id === 'sneak' && e.key === 'Enter') { acts.sneak(); return; } if (!R || !$('.panel') || me || e.target.matches('input,textarea')) return; if (e.key === 'ArrowRight') $('[data-a=next]')?.click(); if (e.key === 'ArrowLeft') $('[data-a=back]')?.click(); });
if (!still) addEventListener('pointermove', (e) => { const s = $('#stage'); if (s && e.pointerType === 'mouse') s.style.setProperty('--px', ((e.clientX / innerWidth) - .5).toFixed(3)); }, { passive: true });
$('#snd').onclick = (e) => { const on = toggleSound(); e.target.textContent = on ? 'Sound on' : 'Sound off'; e.target.setAttribute('aria-pressed', on); };

// ---------- pages ----------
async function route() {
  const h = location.hash.slice(1) || 'home', s = STORIES.find((x) => x.id === h); me = null; clearInterval(typing); stopFx();
  const tab = h === 'why' ? 'why' : h === 'own' || h.startsWith('k-') ? 'own' : 'home';
  document.querySelectorAll('nav a').forEach((a) => (a.hash === `#${tab}` ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  window.scrollTo(0, 0);
  const goHome = () => { app.innerHTML = home(); $('#stage .pip').classList.remove('p-away'); startFx($('#fx'), 'day'); };
  if (s) { begin(s); play(true); } else if (h === 'why') app.innerHTML = why();
  else if (h === 'own') { const alone = website || (mode === 'live' && !(await api('ready').catch(() => ({}))).ready); if (location.hash !== '#own') return; if (alone) solo(); else { app.innerHTML = ownIntro(); freshNews(); } }
  else if (h.startsWith('k-') && !website) { token = h.slice(2); okay = false; L = box.get(`pip:draft:${token}`, 'sessionStorage') || {}; try { me = await api('me'); keep(); app.innerHTML = ''; live(); } catch (e) { goHome(); toast(e.message); } } else goHome();
}
addEventListener('hashchange', route);
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ R, h: location.hash }));
const start = async (d) => { await route(); if (d?.R && d.h === location.hash && $('#stage') && !$('.home')) { R = d.R; play(true); } };
hot?.ready ? hot.ready(start) : start(hot?.data);
