import { MOVES, moveById, wording, FEEL } from './lib/moves.js';
import { sentences, detect, pickQuote, redact, concern } from './lib/engine.js';
import { WORDS } from './lib/hindi.js';
import { STORIES } from './lib/stories.js';
import { PAPERS, REMOVED } from './lib/papers.js';
import { choose, follow, FOLLOW, TOPICS, FEELINGS } from './lib/choose.js';
import { wash, sheet, grow as plant } from './ink.js';
import { knotAt, line } from './thread.js';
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
const who = (n, cls, label) => `<button class="who ${cls} blinks" data-hop aria-label="${label}"><span class="spr">${pic(n)}${pic(`${n}-blink`)}</span></button>`;
function stage(kind) {
  return `<div class="stage painted" id="stage"><canvas class="wash" aria-hidden="true"></canvas><div class="air"><div class="plants" aria-hidden="true"></div>${who('crane', 'crane', 'The coach, a crane')}${who(kind, 'them', 'The thinker')}<button class="who pip p-away" data-hop aria-label="Pip, a small sparrow"><span class="spr">${pic('pip-fly')}${pic('pip-fly2')}</span></button><canvas id="fx" aria-hidden="true"></canvas><div id="bub"></div></div><div id="slot"></div></div>`;
}
let paint = null, plants = null;
const stopPaint = () => { paint?.stop(); paint = null; plants = null; };
/** Sets a scene in one of the eight landscapes. A storm is how a stuck mind looks from outside. */
function setStage(kind, land, storm = false) {
  stopPaint(); app.innerHTML = stage(kind); const st = $('#stage'), air = $('.air'), cv = $('#stage .wash');
  paint = wash(cv, { land, clear: storm ? 0 : 1, ground: 1, focus: .5 });
  const grow = () => { const w = air.clientWidth, h = air.clientHeight; plants = sheet(w, h, plant(land, w, h, true), 2.2); $('.plants').replaceChildren(plants.cv); for (let i = 0; still && i < 3; i++) plants.step(1); }; grow();
  let W = st.clientWidth; paint.S.frame = (dt) => { if (st.clientWidth !== W) { W = st.clientWidth; grow(); } if (paint) paint.S.water += (1 - air.clientHeight * .74 / st.clientHeight - paint.S.water) * Math.min(1, dt * 6); plants?.step(dt); };
  startFx($('#fx'), [1, 3].includes(land) ? 'night' : 'day');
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

// ---------- home: what it is, two names, one button ----------
let show = null;
const demoSteps = (o) => [
  [`You choose what to work on`, `<small>What does ${o} tend to do?</small><b class="chip on">Jumps to one answer</b><b class="chip">Is hard on themselves</b><small>Pip may ask</small><p class="tick1">What else was on the table?</p><p class="tick1">If that choice vanished tomorrow, what would you do?</p>`, `<p class="calm">Nothing yet</p>`, 'coach'],
  [`${o} writes what’s going on. You never see it`, `<p class="calm lock">${o} is writing.<br>This part is private.</p>`, `<small>What’s on your mind?</small><p class="ink-in">My manager ignored my idea. I’m quitting tomorrow.</p>`, 'coach'],
  [`Pip asks what fits best, then one follow-up`, `<p class="calm lock">Pip is with ${o}</p>`, `<p class="ask">If that choice vanished tomorrow, what would you do instead?</p><p class="ink-in">I’d ask her why she skipped it.</p><p class="ask">What matters most to you in this?</p><p class="ink-in">Being heard.</p>`, 'them'],
  [`You see only what ${o} shares`, `<small>${o} shared</small><p class="ask got">“I’d ask her why she skipped it.”</p><p class="tags"><span>Work</span><span>Feeling: angry</span></p><small>Nothing for you to do. Pip carries on.</small>`, `<small>Let your coach read this?</small><b class="chip on">Yes, share it</b><b class="chip">Keep it private</b>`, 'coach'],
];
function demo(n, moving = true) {
  const box = $('.demo'); if (!box) return; const o = esc($('#n2')?.value.trim() || 'Dev'), d = demoSteps(o), [cap, you, they, side] = d[n]; show.n = n;
  $('.yours .face').innerHTML = you; $('.theirs .face').innerHTML = they; $('.theirs h3').textContent = `${$('#n2')?.value.trim() || 'Dev'}’s screen`; box.dataset.side = side; box.dataset.n = n;
  $('.dots').innerHTML = d.map(([c], i) => `<li><button data-a="demo" data-v="${i}" ${i === n ? 'aria-current="step"' : ''}><i>${i + 1}</i><span>${c}</span></button></li>`).join('');
  clearTimeout(show.t); if (moving && !still && show.auto) show.t = setTimeout(() => demo((n + 1) % 4), 4600);
}
const maker = () => `<form data-a="pair" class="maker"><div><label for="n1">Your name</label><input type="text" id="n1" name="name" maxlength="30" required autocomplete="off"></div><div><label for="n2">Who are you coaching?</label><input type="text" id="n2" name="thinkerName" maxlength="30" required autocomplete="off"></div><button class="main">Make our two links</button></form><p class="small">No sign-up. One link is yours, one is theirs. <button type="button" class="text" data-a="solo">${halfway() ? 'Carry on trying it alone' : 'Try both sides alone'}</button></p>`;
const alone = () => `<div class="row" style="justify-content:flex-start;margin-top:22px"><button class="main" data-a="solo">${halfway() ? 'Carry on with your round' : 'Try both sides on this device'}</button></div>`;
const samples = () => { const done = mem.get(); return `<section class="wrap samples" id="examples"><h2>Want to practise first?</h2><p>Six made-up friends. You send one question and see what it does. About a minute each.</p><div class="six">${STORIES.map((s) => `<a href="#${s.id}">${pic(s.kind)}<b>${esc(s.name)}</b><span class="small">${done.includes(s.id) ? 'Done' : esc(s.tag)}</span></a>`).join('')}</div></section>`; };
async function home(at) {
  R = null; app.innerHTML = `<div class="hero"><canvas class="wash" aria-hidden="true"></canvas><div class="wrap split"><div class="pitch"><h1><span>Coach a friend</span> <span>without talking to them</span></h1><p class="lead">You choose what to work on. Pip, a small bird, brings them the right question at the right moment.</p><div id="maker">${website ? alone() : maker()}</div></div><div class="demo" role="group" aria-label="How the two links work"><div class="pair"><div class="phone yours">${pic('crane', 'top')}<h3>Your screen</h3><div class="face"></div></div><div class="phone theirs">${pic('rabbit', 'top')}<h3>Dev’s screen</h3><div class="face"></div></div><span class="courier" aria-hidden="true">${pic('pip-fly')}${pic('pip-fly2')}</span></div><ol class="dots"></ol></div></div></div>${website ? '' : `<div id="mine">${pairList()}</div>`}${samples()}${foot}`;
  show = { n: 0, auto: true, t: 0 }; paint = wash($('.hero .wash'), { land: 0, water: .34, ground: 1, focus: innerWidth < 900 ? .12 : .8 }); demo(0); if (at === 'examples') $('#examples').scrollIntoView();
  if (website) return; freshNews(); $('#n2')?.addEventListener('input', () => demo(show.n));
  if (mode === 'live' && !(await api('ready').catch(() => ({}))).ready && $('#maker')) { $('#maker').innerHTML = alone(); $('#mine').innerHTML = ''; }
}

// ---------- stories: you are the coach, and you can only send Pip ----------
let G = null, skip = null;
const wait = (ms) => new Promise((ok) => { const id = setTimeout(ok, still ? Math.min(ms, 900) : ms); skip = () => { clearTimeout(id); ok(); }; });
const KNOT = '<svg class="knot" viewBox="0 0 120 96" aria-hidden="true"><path class="ink"/><path/></svg>';
const tie = () => { $('.them .spr').insertAdjacentHTML('beforeend', KNOT); document.querySelectorAll('.knot path').forEach((e) => e.setAttribute('d', line(knotAt(1)))); };
function knot(to, ms = 1700) {
  const from = G.k, g = G, t0 = performance.now(); G.k = to;
  const draw = (k) => document.querySelectorAll('.knot path').forEach((e) => e.setAttribute('d', line(knotAt(k))));
  if (still || from === to) { draw(to); return; }
  const step = (now) => { if (G !== g) return; const u = Math.min(1, (now - t0) / ms), e = u < .5 ? 2 * u * u : 1 - ((-2 * u + 2) ** 2) / 2; draw(from + (to - from) * e); if (u < 1) requestAnimationFrame(step); }; requestAnimationFrame(step);
}
const mid = (el) => { const b = el.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; };
/** A slip of paper travels between two points on screen. */
function slip(text, a, b, cls = '') {
  const e = document.createElement('div'); e.className = `slip ${cls}`; e.textContent = text; e.style.left = `${a[0]}px`; e.style.top = `${a[1]}px`; document.body.append(e);
  const drop = cls === 'heavy', run = e.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(calc(-50% + ${(b[0] - a[0]) * (drop ? .4 : .5)}px),calc(-50% + ${(b[1] - a[1]) * .5 - (drop ? 0 : 60)}px)) scale(${drop ? .5 : .7}) rotate(${drop ? 40 : -6}deg)`, opacity: 1, offset: .5 }, { transform: `translate(calc(-50% + ${b[0] - a[0]}px),calc(-50% + ${b[1] - a[1]}px)) scale(${drop ? .4 : .22}) rotate(${drop ? 110 : 0}deg)`, opacity: drop ? 0 : .5 }], { duration: still ? 1 : drop ? 950 : 620, easing: drop ? 'ease-in' : 'ease-in-out' });
  return run.finished.catch(() => {}).then(() => e.remove());
}
function startTale(s) {
  const land = STORIES.indexOf(s) + 1; R = null; G = { s, land, k: 1, phase: 'send', tried: [], pick: null, flip: s.id.length % 2 === 0 };
  setStage(s.kind, land, true);
  tie();
  G.cards = [['advice', s.advice], ['miss', wording(s.miss.habit)], ['right', wording(s.habit)]]; const n = s.id.length % 3; G.cards = [...G.cards.slice(n), ...G.cards.slice(0, n)];
  tell(); G.h = $('.panel').offsetHeight; $('#slot').style.setProperty('--ph', `${G.h}px`); say('them', s.draft, `${s.name} is stuck`); requestAnimationFrame(() => pose('', 'p-mid'));
}
const her = () => (G.s.they === 'she' ? ['she', 'her'] : ['he', 'him']);
function tell() {
  const { s, phase, tried } = G, [they, them] = her(), first = !mem.get().length && !tried.length;
  const html = {
    send: () => `<h2>${tried.at(-1) === 'miss' ? 'That one didn’t help. Try another' : tried.at(-1) === 'advice' ? 'Pip can’t carry advice. Try another' : `What should Pip carry to ${esc(s.name)}?`}</h2><p class="mute">${tried.at(-1) === 'advice' ? `Advice gives ${them} your answer. ${they === 'she' ? 'She' : 'He'} needs ${they === 'she' ? 'her' : 'his'} own.` : tried.at(-1) === 'miss' ? 'A good question, but not for this knot.' : first ? `This is practice with a made-up friend. Tap one to give it to Pip.` : `Tap one to give it to Pip.`}</p><div class="opts cards">${G.cards.map(([k, t]) => `<button data-a="carry" data-v="${k}" ${tried.includes(k) ? 'disabled class="gone"' : ''}>${esc(t)}</button>`).join('')}</div>`,
    fly: () => `<h2>${esc(G.now)}</h2><p><button class="text" data-a="hurry">Skip ahead</button></p>`,
    after: () => `<div class="fin">${pic('bloom')}<div><h2>${esc(s.name)} worked it out</h2><p>You never told ${them} what to do. You sent one question.</p></div></div><div class="go"><button class="text" data-a="week">See ${them} a week later</button><a class="btn main" href="#home">Now coach someone real</a></div>`,
    week: () => { const L = G.flip ? [s.after, s.before] : [s.before, s.after], late = G.flip ? 0 : 1, done = G.pick !== null, next = STORIES.find((x) => !mem.get().includes(x.id)); return `<h2>${done ? (G.pick === late ? 'Yes. The question stuck' : 'That was the old thinking') : `Which one is ${esc(s.name)} now?`}</h2>${done ? `<p>${G.pick === late ? `Nobody asked ${them} this time. ${they === 'she' ? 'She' : 'He'} asked ${they === 'she' ? 'herself' : 'himself'}.` : `The other answer is the new ${esc(s.name)}. In real coaching, a miss like this means the habit needs more time.`}</p>` : '<p class="mute">You weren’t there. One answer is from before your question, one from after.</p>'}<div class="ab">${L.map((t, i) => `<button data-a="later" data-v="${i}" ${done ? 'disabled' : ''} class="${done && i === late ? 'win' : ''}">${done ? `<b>${i === late ? 'After' : 'Before'}</b>` : ''}${esc(t)}</button>`).join('')}</div>${done ? `<div class="go"><a class="text btn" href="#${next ? next.id : 'examples'}">${next ? `Practise with ${esc(next.name)}` : 'All six are done'}</a><a class="btn main" href="#home">Now coach someone real</a></div>` : ''}`; },
  }[phase]();
  const old = $('.panel')?.dataset.step, key = phase + tried.length; swap($('#slot'), `<div class="panel tale-panel" data-step="${key}" ${old === key ? 'style="animation:none"' : ''}>${html}</div>`);
}
async function carry(kind, from) {
  const g = G, { s } = G, text = G.cards.find((c) => c[0] === kind)[1], gone = () => G !== g; G.phase = 'fly'; G.now = kind === 'advice' ? 'Pip tries to lift it…' : `Pip is off to ${s.name}…`;
  const at = mid(from); tell(); say('', ''); ping(3); await slip(text, at, mid($('.pip'))); if (gone()) return; hop('.pip');
  if (kind === 'advice') {
    await wait(350); if (gone()) return; hop('.pip', 'no'); ping(0); const a = mid($('.pip')), b = [a[0] + 30, a[1] + 150]; await slip(text, a, b, 'heavy'); if (gone()) return;
    const q = $('.air').getBoundingClientRect(); ripple(b[0] - q.left, b[1] - q.top); say('pipb', 'Oof, too heavy! That’s advice. I only carry questions.', 'Pip'); G.tried.push(kind); G.phase = 'send'; tell(); return;
  }
  pose('coach', 'p-them'); await wait(1300); if (gone()) return; say('pipb', text, `Pip asks ${s.name}`); G.now = `${s.name} is thinking…`; tell(); await wait(Math.max(2600, text.length * 48)); if (gone()) return;
  $('.them').classList.add('ponder'); say('them', '…', s.name); await wait(1300); if (gone()) return; $('.them').classList.remove('ponder');
  if (kind === 'miss') { say('them', s.miss.reply, s.name); hop('.them', 'no'); ping(1); knot(1.18, 500); await wait(600); if (gone()) return; knot(1, 700); pose('', 'p-mid'); G.tried.push(kind); G.phase = 'send'; tell(); return; }
  say('them', s.answer, `${s.name} looks again`); $('.them').classList.add('glad'); $('#stage').classList.add('lit'); knot(0); hop('.them'); burst(50); paint?.ease('clear', 1, 1.1); if (paint) { const b = $('.knot').getBoundingClientRect(); paint.drop(b.left + b.width / 2, b.top + b.height / 2, 1.3); if (s.sky === 'night') paint.ease('dawn', 1, .55); } [2, 4, 6].forEach((n, i) => setTimeout(() => ping(n), i * 200)); mem.add(s.id); await wait(1500); if (gone()) return;
  pose('', 'p-coach'); G.phase = 'after'; tell();
}


// ---------- stories: one tap at a time ----------
let R = null;
const blank = { set: [], reply: '', fol: 'more', id: 'own', kind: 'rabbit', name: 'You', sky: 'dusk', own: true, draft: '', habit: '', answer: '' };
function begin(s) { G = null; R = { ...s, step: 0, variant: 0, share: null, feel: null, tip: false, pause: false, soft: false, help: false, okay: false, mind: {}, read: '', claim: null, claiming: false }; }
const own = () => (R.habit ? detect(R.draft, [R.habit])[R.habit] || R.mind?.[R.habit] || R.claim : null);
const helpLine = () => `<p class="help"><button class="text" data-a="notok">${T('Not okay right now?')}</button> <span class="small mute">${hindi() ? 'टेली-मानस' : 'Tele MANAS'} <a href="tel:14416">14416</a></span></p>`;
const status = () => (own() ? 'own' : R.answer.trim().split(/\s+/).length >= 6 ? 'asked' : 'missing');
const question = () => wording(R.habit, R.variant);
const opts = (act, list, on) => `<div class="opts">${list.map(([v, t, c = '']) => `<button data-a="${act}" data-v="${esc(v)}" aria-pressed="${on === v}" class="${c}">${esc(t)}</button>`).join('')}</div>`;
const featherRow = (f, extra = '') => (f ? `<div class="plume">${pic(`feather-${f}`)}<p><strong>${FEEL[f].name}.</strong> ${FEEL[f].coach}${extra}</p></div>` : '');
const result = () => { const st = status(); return `<div class="fin">${pic(LOTUS[st][0])}<div><h3>${LOTUS[st][1]}</h3><p class="mute">${esc(MEANS[st])}</p></div></div>${own() ? '' : featherRow(R.feel)}`; };
const MEANS = { own: 'They thought of it before Pip asked. That’s the goal.', asked: 'Pip’s question got them there.', missing: 'No answer this time. That’s fine.' };
const STARTERS = ['Someone upset me when ', "I can't decide between ", 'I messed up when ', "I've decided to "];
const side = (x) => `<p class="mute small">${x === 'you' ? 'You’re the coach now' : 'You’re the friend now'}</p>`;
const every = (h) => [...Array(wording.count(h)).keys()];
const flip = (set, v) => (set.includes(v) ? set.filter((x) => x !== v) : [...set, v].sort((a, b) => a - b));
const pickOne = (act, on, set, o) => `${[['decide', 'When deciding'], ['hard', 'When it gets hard']].map(([g, name]) => `<h3 class="group">${name}</h3><div class="opts">${MOVES.filter((m) => m.group === g).map((m) => `<button data-a="${act}" data-v="${m.id}" aria-pressed="${on === m.id}">${esc(m.sees)}</button>`).join('')}</div>`).join('')}${on ? `<div class="hint approve"><h3>Pip may ask ${o}</h3><p class="small mute">Pip reads what they write and picks the best fit. Untick any you don’t want.</p><div class="ticks">${every(on).map((v) => `<button role="checkbox" aria-checked="${set.includes(v)}" data-a="${act === 'lhabit' ? 'lset' : 'oset'}" data-v="${v}"><i></i><span>${esc(wording(on, v))}</span></button>`).join('')}</div><p class="small whyq">${esc(moveById[on].why)}</p><p class="small mute">Then one short follow-up, like “${FOLLOW.more}”</p></div>` : ''}`;
const OWN = [
  { by: 'them', pip: 'p-away', html: () => `${side()}<h2>What’s on your mind?</h2><div class="row" style="margin-top:10px">${STARTERS.map((t) => `<button data-a="starter" data-v="${esc(t)}" style="min-height:44px;padding:8px 14px;font-weight:400">${esc(t.trim())}…</button>`).join('')}</div><textarea id="draft" class="left" data-k="draft" maxlength="2000" aria-label="What’s on your mind" placeholder="Tap a starter, or just write">${esc(R.draft)}</textarea><p class="mute small">The coach will never see this.${mode === 'live' ? ' Pip’s server reads it for signs you may need support, and doesn’t keep it.' : ''}</p>${helpLine()}`, ok: () => R.draft.trim().length >= 30 || 'Write a sentence or two first.', next: 'Pass to the coach' },
  { by: 'coach', pip: 'p-coach', html: () => `${side('you')}<h2>What does your friend tend to do?</h2>${pickOne('ownhabit', R.habit, R.set, 'them')}`, ok: () => (R.habit && R.set.length ? true : R.habit ? 'Leave at least one question ticked.' : 'Pick one first.'), next: 'Send Pip' },
  { by: 'them', pip: 'p-them', skip: () => own(), bubble: () => ['pipb', question(), pickQuote(R.draft, R.habit, []) ? `You wrote: “${pickQuote(R.draft, R.habit, [])}”` : 'Pip asks'], html: () => R.claiming ? `<h2>Which sentence did it?</h2>${opts('claimat', sentences(R.draft).map((x, i) => [String(i), x]))}<button class="text" data-a="claim">Never mind</button>` : `${side()}<h2>Your answer to Pip</h2><textarea id="answer" class="left" data-k="answer" maxlength="2000" aria-label="Your answer">${esc(R.answer)}</textarea>${R.tip ? '<p class="hint">Imagine a friend told you this exact story. What would you see that they can’t?</p>' : '<button class="text" data-a="tip">Stuck? Get a nudge</button>'} <button class="text" data-a="claim">I already thought of that</button>${helpLine()}` },
  { by: 'them', pip: 'p-them', skip: () => !own() && status() === 'missing', bubble: () => ['pipb', FOLLOW[R.fol], own() ? 'You already did it yourself. One more from Pip' : 'One more from Pip'], html: () => `${side()}<h2>One last thought</h2><textarea id="reply" class="left" data-k="reply" maxlength="2000" aria-label="Your second answer" placeholder="You can leave this empty">${esc(R.reply)}</textarea>${helpLine()}` },
  { by: 'them', pip: 'p-them', skip: () => own(), html: () => `${side()}<h2>How was that question?</h2><div class="opts feathers">${Object.entries(FEEL).map(([k, f]) => `<button data-a="feel" data-v="${k}" aria-pressed="${R.feel === k}">${pic(`feather-${k}`)}${f.name}</button>`).join('')}</div>`, ok: () => Boolean(R.feel) || 'Pick a feather first.' },
  { by: 'coach', pip: 'p-coach', bubble: () => (R.share === null ? null : status() === 'missing' ? ['coach', 'Pip came back with no answer. That’s fine, it can ask another day.'] : R.share ? ['coach', `“${redact([own() || R.answer.trim(), R.reply.trim()].filter(Boolean).join(' … '))}”`, 'The coach sees only this'] : ['coach', 'They kept their words private.', 'The coach sees']), html: () => (R.share === null ? `${side()}<h2>Let your coach read your answer?</h2><p class="mute">Everything else stays private either way.</p>${opts('share', status() === 'missing' ? [['no', 'Send Pip back']] : [['yes', 'Yes, share it'], ['no', 'Keep it private']])}` : `${side('you')}${result()}`), ok: () => R.share !== null },
];
const FR = () => OWN, seen = () => FR().map((f, i) => i).filter((i) => !FR()[i].skip?.());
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
  if (fresh || !$('#stage')) { setStage(R.kind, 6); shown = null; }
  const slot = $('#slot');
  const care = R.pause || (R.help ? 'help' : R.soft ? 'soft' : '');
  $('#stage').classList.toggle('pause', Boolean(care));
  if (care) { if (R.pause) stopFx(); say('', ''); shown = null; swap(slot, `<div class="panel">${careCard(care)}</div>`); return; }
  const list = seen(); if (!list.includes(R.step)) R.step = list.find((i) => i > R.step) ?? list.at(-1);
  const f = FR()[R.step], at = list.indexOf(R.step), last = at === list.length - 1, ready = R.own || !f.ok || f.ok(), same = $('.panel')?.dataset.step === String(R.step);
  const pc = Math.round(100 * at / (list.length - 1));
  const go = last ? (f.ok && !f.ok() ? '' : '<a class="btn main" href="#home">Now do it with a friend</a>') : ready ? `<button class="main ${R.own ? '' : 'glow'}" data-a="next">${f.next || 'Next'}</button>` : '';
  swap(slot, `<div class="panel" data-step="${R.step}" ${same ? 'style="animation:none"' : ''}><div class="track" role="img" aria-label="Step ${at + 1} of ${list.length}"><i style="width:${pc}%"></i><img src="art/pip-perch.webp" alt="" style="left:${pc}%"></div>${f.html()}<div class="go">${at ? '<button class="text" data-a="back">Back</button>' : '<a class="text btn" href="#home">Back</a>'}${go}</div></div>`);
  if (same) slot.querySelectorAll('.opts button').forEach((b) => { b.style.animation = 'none'; });
  const b = f.bubble?.() || null, key = JSON.stringify(b); if (key !== shown) { shown = key; b ? say(...b) : say('', ''); }
  requestAnimationFrame(() => pose(f.by, f.pip));
}
function turn(step) { R.step = step; play(); ping(step); window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); }

// ---------- why it works ----------
const papers = (part) => `<div class="papers">${PAPERS.filter((p) => (p.part || 'pip') === part).map((p) => `<details><summary>${esc(p.did)}</summary><p>${esc(p.found)}</p><p class="small"><strong>${esc(p.sure)}.</strong> ${esc(p.limit)}</p><p class="small"><a href="${esc(p.url)}">${esc(p.cite)}</a></p></details>`).join('')}</div>`;
const why = () => `<section class="wrap"><h1>Why it works</h1><p style="margin-top:10px">The psychology behind Pip. Tap a card to see what was found, and how far to trust it.</p>
<h2 class="sub">How Pip works</h2>${papers('pip')}<h2 class="sub">Where the questions come from</h2>${papers('ask')}
<div class="removed"><div><h3>${esc(REMOVED.did)}</h3><p>${esc(REMOVED.found)}</p><p class="small">${esc(REMOVED.limit)} <a href="${esc(REMOVED.url)}">${esc(REMOVED.cite)}</a></p></div>${pic('pip-tilt')}</div></section>
<section class="wrap two"><div class="stack"><h2>What we don’t know yet</h2><p>These papers support the parts. Nobody has tested Pip itself, or how well it picks a question for a real person. The next step is a trial with real pairs.</p></div><div class="stack"><h2>What Pip is not</h2><p>It isn’t therapy. If someone writes about hurting themselves, Pip stops and shows a helpline. That check will miss things, so the helpline is on every writing screen.</p></div></section>${foot}`;

// ---------- two devices (server version only) ----------
let token = '', me = null, L = {}, busy = false, okay = false; // okay: they told Pip to carry on, so don't ask again this round
async function api(path, body, as = token) { const r = await fetch(`api/${path}`, { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json', 'x-token': as, 'x-lang': lang }, body: body && JSON.stringify(body) }); const d = await r.json().catch(() => ({ error: 'No answer from the server.' })); if (!r.ok) throw Object.assign(new Error(d.error), { status: r.status }); return d; }
// Pairs made or opened here, so a closed tab never locks anyone out, and a coach can see everyone at once.
const pairs = () => box.get('pip:pairs') || [];
const keep = () => box.set('pip:pairs', [{ token, role: me.role, name: me.name, other: me.other }, ...pairs().filter((x) => x.token !== token)].slice(0, 40));
const forget = (x) => box.set('pip:pairs', pairs().filter((y) => y.token !== x));
const news = (d) => (d.role === 'coach' ? (d.stick?.pick === null && d.stick ? 'Two answers are ready to compare' : !d.intent ? 'Pick what to work on' : d.asking ? 'Pip is with them now' : d.advice && d.advice !== 'fine' ? 'Pip needs you to choose something' : d.garden.length ? `${d.garden.length} round${d.garden.length > 1 ? 's' : ''} so far` : 'Waiting for them to write') : d.ready ? 'Your turn' : 'Your coach is still choosing');
const pairList = () => { const l = pairs(); return l.length ? `<section class="wrap pairs"><h2>Your links on this device</h2><ul>${l.map((x, i) => `<li><a href="#k-${esc(x.token)}"><strong>${x.role === 'coach' ? `You coach ${esc(x.other)}` : `${esc(x.other)} coaches you`}</strong><span class="small mute" data-news="${i}">Checking…</span></a><button class="text" data-a="forget" data-v="${esc(x.token)}" aria-label="Forget the pair with ${esc(x.other)} on this device">Forget</button></li>`).join('')}</ul><p class="small mute">Using a shared computer? Tap Forget when you’re done. It doesn’t delete anything.</p></section>` : ''; };
const freshNews = () => pairs().forEach(async (x, i) => { const put = (m) => { const e = $(`[data-news="${i}"]`); if (e) e.textContent = m; }; try { put(news(await api('me', null, x.token))); } catch (e) { put(e.status === 401 ? 'This pair was deleted' : 'Couldn’t check just now'); } });
const steps = (n) => `<ol class="steps3">${['Write', 'Answer Pip', 'Share'].map((x, i) => `<li class="${i < n ? 'done' : i === n ? 'now' : ''}" ${i === n ? 'aria-current="step"' : ''}>${T(x)}</li>`).join('')}</ol>`;
const tags = (r) => (r.topic || r.feeling ? `<p class="tags">${[r.topic, r.feeling && `Feeling: ${r.feeling.toLowerCase()}`].filter(Boolean).map((x) => `<span>${esc(x)}</span>`).join('')}</p>` : '');
// The coach acts only when something needs changing. Most of the time Pip carries on alone.
const TODO = {
  fine: () => ['Nothing for you to do', 'Pip carries on with the next round. Come back in a week, or whenever you like.', 'Change what to work on', ''],
  wrong: (o) => ['This may not fit', `${o} said “this isn’t me”. You may have read them wrong, so try working on something else.`, 'Pick something else', 'main'],
  grown: (o) => [`${o} does this alone now`, 'Three of the last four times, they thought of it before Pip asked. Time for something new.', 'Pick something new', 'main'],
  heavy: () => ['It’s feeling like too much', 'Two recent questions were too heavy. Untick the harder ones, or work on something else.', 'Make it gentler', 'main'],
  quiet: (o) => [`${o} hasn’t had answers lately`, 'Three rounds in a row came back empty. A different direction may help.', 'Pick something else', 'main'],
};
const todo = (k, o) => { const [h, p, b, c] = TODO[k || 'fine'](o); return `<div class="todo ${k || 'fine'}"><h3>${h}</h3><p>${p}</p><button class="${c || 'text'}" data-a="ledit">${b}</button></div>`; };
function liveCard() {
  const o = esc(me.other), mine = `${location.origin}${location.pathname}#k-${token}`;
  const data = `<details class="mine" ${L.del ? 'open' : ''}><summary>${T('Your link and data')}</summary>${L.del ? `<p>${T('Delete everything for both of you? This can’t be undone.')}</p><div class="row"><button data-a="ldelno">${T('Keep it')}</button><button class="main" data-a="ldelyes">${T('Yes, delete it')}</button></div>` : `<p class="small">${T('Save your own link too. It is the only way back in on another device.')}</p><div class="row"><button data-a="copy" data-v="${esc(mine)}">${T('Copy my own link')}</button><button data-a="remind">${T('Weekly reminder')}</button><button data-a="ldel">${T('Delete this pair')}</button></div>`}</details>`;
  const tail = me.garden.length ? lotuses(me.garden) : '';
  if (me.role === 'coach') {
    if (!me.intent || L.edit) {
      L.note ??= me.intent?.note || ''; L.habit ??= me.intent?.habit || ''; L.set ??= me.intent?.set || [];
      return ['coach', 'p-coach', `<h2>What does ${o} tend to do?</h2><p class="mute">Pick one to work on. Pip takes it from there, so ${o} never feels told off.</p>${pickOne('lhabit', L.habit, L.set, o)}<details class="mine" ${L.note ? 'open' : ''}><summary>Add a private note for yourself</summary><textarea class="left" id="lnote" data-l="note" maxlength="800" aria-label="Your private note">${esc(L.note)}</textarea><p class="small mute">${o} never sees this.</p>${helpLine()}</details><div class="go">${me.intent ? '<button data-a="lcancel">Cancel</button>' : ''}<button class="main" data-a="lintent">${me.garden.length || me.asking ? 'Save for the next round' : `Get ${o}’s link`}</button></div>`];
    }
    const r = me.last, k = me.stick, link = `${location.origin}${location.pathname}#k-${me.invite}`, left = k && k.pick !== null && k.of < 3 ? 3 * (2 * k.of + 1) - me.garden.length : 0;
    const hey = encodeURIComponent(`Hi ${me.other}! Open this and write what’s on your mind. I won’t see it. A little bird called Pip will ask you a question or two.\n${link}`);
    const linkBox = (big) => `<button class="link" data-a="copy" data-v="${esc(link)}" title="Tap to copy"><code>${esc(link)}</code></button><div class="row"><button class="${big ? 'main' : ''}" id="copy" data-a="copy" data-v="${esc(link)}">Copy link</button><a class="btn" href="https://wa.me/?text=${hey}" target="_blank" rel="noopener">Send on WhatsApp</a></div>`;
    if (!r) {
      const at = me.asking ? 1 : 0;
      return ['coach', me.asking ? 'p-them' : 'p-mid', `${me.asking ? `<h2>${o} wrote something</h2><p class="mute">It’s private, so you can’t see it. Pip is choosing from your questions now.</p>` : `<h2>Send this link to ${o}</h2><p class="mute">It’s only for ${o}. Yours is this page.</p>${linkBox(true)}`}<ol class="next3">${[`${o} opens it and writes what’s on their mind`, `Pip asks the best fit from your questions, then one follow-up`, `What ${o} shares shows up here`].map((x, i) => `<li class="${i < at ? 'done' : i === at ? 'now' : ''}">${x}</li>`).join('')}</ol><p class="small mute">This page updates by itself. You can also close it and come back.</p><button class="text" data-a="ledit">Change what to work on</button>${data}`];
    }
    const stick = k ? `<div class="stack compare"><h2>Is ${o} thinking better?</h2><p>${o} answered two new problems without Pip. One is older. Which answer thinks better?</p><div class="ab">${k.answers.map((a, i) => `<button data-a="lpick" data-v="${i}" ${k.pick !== null ? 'disabled' : ''} class="${k.after === String(i) ? 'win' : ''}"><b>${k.pick !== null ? (k.after === String(i) ? 'Later' : 'Earlier') : 'AB'[i]}</b><span class="mute small">${esc(a.problem)}</span><br>${esc(a.text)}</button>`).join('')}</div>${k.pick === null ? '<button class="text" data-a="lpick" data-v="same">I can’t tell them apart</button>' : `<p class="hint">${k.pick === k.after ? 'You picked the later one without knowing. A good sign, not proof.' : 'You didn’t pick the later one. It may not be working yet.'}${k.of > 1 ? ` So far, that’s ${k.right} of ${k.of}.` : ''}</p>${left > 0 ? `<p class="small mute">The next one comes after ${left} more round${left > 1 ? 's' : ''}.</p>` : ''}`}</div>` : '';
    const [head, said] = r.status === 'own' ? [`${o} got there without Pip`, 'They thought of it before being asked. That’s the goal.'] : r.status === 'asked' ? [`${o} answered`, ''] : [`${o} had no answer today`, 'That’s fine. Pip will try another question next time.'];
    return ['coach', 'p-coach', `<h2>${head}</h2>${r.asked ? `<p class="mute">Pip asked: “${esc(r.asked)}”</p>` : ''}${r.shared ? `<p class="say">“${esc(r.shared)}”</p>` : r.status === 'missing' ? '' : `<p class="calm lock">${o} kept the words private.</p>`}${said ? `<p>${said}</p>` : ''}${r.more ? `<p class="mute">Then Pip asked: “${esc(r.follow)}”</p><p class="say">“${esc(r.more)}”</p>` : ''}${tags(r)}${['wrong', 'heavy'].includes(me.advice) ? '' : featherRow(r.feel)}${todo(me.advice, o)}${me.asking ? `<p class="hint">${o} has started another round. Pip is with them now.</p>` : ''}<div class="grown"><h3>${o}’s rounds</h3>${lotuses(me.garden)}<p class="small mute">An open flower means ${o} thought of it before Pip asked. Those are the ones to hope for.</p></div>${me.log.length > 1 ? `<details class="mine"><summary>Earlier rounds</summary><ul class="log">${me.log.slice(1).map((x) => `<li>${pic(LOTUS[x.status][0])}<div>${x.asked ? `<p class="small mute">${esc(x.asked)}</p>` : '<p class="small mute">Thought of it before Pip asked</p>'}${x.shared ? `<p>“${esc(x.shared)}”</p>` : '<p class="mute">Kept private</p>'}${tags(x)}</div></li>`).join('')}</ul></details>` : ''}${stick}<details class="mine"><summary>${o}’s link</summary>${linkBox(false)}</details>${data}`];
  }
  const ta = (k, ph) => `<textarea class="left" id="l${k}" data-l="${k}" maxlength="2000" aria-label="${T(ph)}" placeholder="${T(ph)}">${esc(L[k])}</textarea>`, next = (a, v = '', x = 'Next') => `<button class="main" data-a="${a}" data-v="${v}">${T(x)}</button>`;
  if (L.done) return ['them', 'p-coach', `<h2>${T('All done')}</h2><p>${T(L.done.shared ? '{o} can read what you shared, and nothing else.' : '{o} can see that you finished, but not what you wrote.')}</p>${tail}<div class="go mid">${next('lagain', '', 'Write about something else')}</div><p class="small mute">${T('You can close this page. Your link keeps working.')}</p>${data}`];
  if (me.cold && !me.open && !L.skip) return ['them', 'p-away', `<h2>${T('A quick one without Pip')}</h2><p class="mute">${T('It helps show if your thinking is growing. {o} will read this one.')}</p><p class="say t-problem">${esc(me.cold.problem)}</p>${ta('text', 'Think it through here')}${helpLine()}<div class="go"><button class="text" data-a="lskip">${T('Skip for now')}</button>${next('lsend', 'cold', 'Send')}</div>${data}`];
  if (!me.ready) return ['them', 'p-away', `<h2>${T('{o} is still choosing')}</h2><p>${T('Keep this open. It moves on by itself when Pip arrives.')}</p>${data}`];
  if (!me.open) return ['them', 'p-away', `${steps(0)}<h2>${T('What’s on your mind?')}</h2>${ta('text', 'What happened, and what do you want to do?')}<p class="calm lock">${T('{o} will never see this.')}</p>${helpLine()}<div class="go">${next('lsend', 'draft')}</div>${data}`];
  const q = me.open;
  if (!q.own && L.claim) return ['them', 'p-them', `<h2>${T('Which sentence did it?')}</h2><div class="opts">${q.lines.map((x, i) => `<button data-a="lclaimat" data-v="${i}">${esc(x)}</button>`).join('')}</div><button class="text" data-a="lclaim">${T('Never mind')}</button>`];
  if (!q.own && !q.answered) return ['them', 'p-them', `${steps(1)}${q.quote ? `<p class="quote">${T('You wrote:')} “${esc(q.quote)}”</p>` : ''}<h2 class="q">${esc(q.question)}</h2>${ta('answer', 'Your answer')}${L.tip ? `<p class="hint">${T('Imagine a friend told you this exact story. What would you see that they can’t?')}</p>` : `<button class="text" data-a="ltip">${T('Stuck? Get a nudge')}</button>`} <button class="text" data-a="lclaim">${T('I already thought of that')}</button>${helpLine()}<div class="go"><button class="text" data-a="lnone">${T('No answer today')}</button>${next('lanswer')}</div>`];
  if (q.follow && !L.past) return ['them', 'p-them', `${steps(1)}${q.own ? `<p>${T('You already did it yourself, before Pip asked:')}</p>` : `<p class="small mute">${T('You said:')}</p>`}<p class="quote">“${esc(q.own ? q.line : q.answer)}”</p><h2 class="q">${esc(q.follow)}</h2>${ta('reply', 'Your answer')}${helpLine()}<div class="go"><button class="text" data-a="lenough">${T('That’s enough for today')}</button>${next('lreply')}</div>`];
  const line = q.own ? q.line : q.answer, chips = (a, list, on) => `<div class="chips">${list.map((x) => `<button data-a="${a}" data-v="${x}" aria-pressed="${on === x}">${T(x)}</button>`).join('')}</div>`;
  return ['them', 'p-them', `${steps(2)}${line ? `<h2>${T('Let {o} read this?')}</h2><p class="say">“${esc(line)}”</p>${L.reply ? `<p class="say">“${esc(L.reply)}”</p>` : ''}<div class="opts two2">${[['yes', 'Yes, share it'], ['no', 'Keep it private']].map(([v, x]) => `<button data-a="lshare" data-v="${v}" aria-pressed="${L.share === (v === 'yes')}">${T(x)}</button>`).join('')}</div>` : ''}${q.own ? '' : `<h3>${T('How was the question?')}</h3><div class="opts feathers">${Object.entries(FEEL).map(([k, f]) => `<button data-a="lfeel" data-v="${k}" aria-pressed="${L.feel === k}">${pic(`feather-${k}`)}${T(f.name)}</button>`).join('')}</div>`}<h3>${T('Give {o} a hint? Only if you want')}</h3>${chips('ltopic', TOPICS, L.topic)}${chips('lfeeling', FEELINGS, L.feeling)}<p class="small mute">${T('{o} sees Pip’s question, your feather and any hint you pick.')}</p>${helpLine()}<div class="go">${q.follow ? `<button data-a="lback">${T('Back')}</button>` : ''}${next('lfinish', '', 'Finish')}</div>`];
}
function live() {
  if (!$('#stage')) { setStage('rabbit', 6); $('#stage').classList.add('linked'); }
  const care = L.pause || (L.help ? 'help' : L.soft ? 'soft' : ''); $('#stage').classList.toggle('pause', Boolean(care));
  if (care) { if (L.pause) stopFx(); swap($('#slot'), `<div class="panel" lang="${hindi() ? 'hi' : 'en'}">${careCard(care)}</div>`); return; }
  const [by, pip, html] = liveCard(), th = me.role === 'thinker', other = lang === 'hi' ? ['en', 'English'] : ['hi', 'हिन्दी'];
  const opened = [...document.querySelectorAll('#slot details[open] > summary')].map((e) => e.textContent);
  swap($('#slot'), `<div class="panel stack" lang="${hindi() ? 'hi' : 'en'}"><p class="mute small">${th ? T('{o} is coaching you') : `You’re coaching ${esc(me.other)}`}${th ? ` <button class="text tongue" data-a="lang" data-v="${other[0]}" lang="${other[0]}">${other[1]}</button>` : ''}</p>${html}</div>`); document.querySelectorAll('#slot details > summary').forEach((e) => { if (opened.includes(e.textContent)) e.parentElement.open = true; }); requestAnimationFrame(() => pose(by, pip));
}
async function sendLive(name, body) { const r = await api(name, okay ? { ...body, okay } : body); if (name === 'finish') okay = false; if (r.pause && r.kind === 'soft') { L.soft = [name, body]; live(); return; } L = r.pause ? { pause: r.kind } : name === 'finish' ? { done: { shared: body.share } } : {}; me = await api('me'); live(); window.scrollTo({ top: 0 }); }

// Looks for news while someone waits, and never while they are writing or choosing.
const waiting = () => me && !L.pause && !L.help && !L.soft && !L.del && !busy && (me.role === 'coach' ? me.intent && !L.edit : !me.ready && !me.cold);
let tick = 0;
setInterval(async () => {
  tick += 1; if (!waiting() || (document.hidden && tick % 10)) return; // once a minute from a background tab
  const t = token, was = JSON.stringify(me);
  try { const d = await api('me'); if (t !== token || !waiting() || JSON.stringify(d) === was) return; me = d; live(); ping(5); $('#live').textContent = t('Pip is back with news'); if (document.hidden) document.title = '● Pip has news'; } catch { /* try again next time */ }
}, 6000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) document.title = 'Pip'; });
// Half-written words survive a refresh in this tab, but not a pause.
function saveDraft() {
  if (me) { const { note, habit, set, text, answer, reply, past, topic, feeling, feel, share, skip, edit } = L; box.set(`pip:draft:${token}`, L.pause ? null : { note, habit, set, text, answer, reply, past, topic, feeling, feel, share, skip, edit }, 'sessionStorage'); }
  else if (R?.own && $('#stage')) box.set('pip:own', R.pause ? null : R, 'sessionStorage');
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
  const texts = [R.draft, R.answer, R.reply], key = JSON.stringify(texts); if (R.read === key) return false;
  const here = R, d = await Promise.race([api('read', { texts }).catch(() => null), new Promise((r) => { setTimeout(r, 6000, null); })]); if (here !== R || !d) return false;
  R.read = key; if (R.answer) R.shows = Boolean(d.habits?.[R.habit]); else { R.mind = d.habits || {}; R.kinds = d.kinds; } return Boolean(d.heavy);
}
function solo() { const s = halfway(); begin(blank); if (s) Object.assign(R, s, { help: false, soft: false }); play(true); }

// ---------- what buttons do ----------
const acts = {
  demo(e) { show.auto = false; demo(Number(e.dataset.v)); },
  carry: (e) => { carry(e.dataset.v, e); }, hurry() { $('.bubble')?.click(); skip?.(); },
  week() { G.phase = 'week'; pose('', 'p-away'); say('none', G.s.problem, 'A week later'); tell(); window.scrollTo({ top: 0 }); },
  later(e) { G.pick = Number(e.dataset.v); const ok = G.pick === (G.flip ? 0 : 1); tell(); if (ok) { burst(46); [2, 4, 6].forEach((n, i) => setTimeout(() => ping(n), i * 170)); hop('.them'); hop('.crane'); } else { hop('.crane', 'no'); ping(1); } },
  async next() { const f = FR()[R.step], ok = f.ok ? f.ok() : true; if (ok !== true && R.own) { toast(typeof ok === 'string' ? ok : 'Choose one first.'); return; } if (R.own) { const mine = concern(R.draft, R.answer, R.reply), hard = mine && mine !== 'soft' ? mine : null; if (hard) { R.draft = R.answer = R.reply = ''; R.pause = hard; play(); return; } const heavy = !mine && mode === 'live' && await readOwn(); if ((mine || heavy) && !R.okay) { R.soft = true; play(); return; } } if (R.step === 1) R.variant = choose({ habit: R.habit, set: R.set, draft: R.draft, kinds: R.kinds }); const mineNow = own(); R.fol = follow(mineNow || R.answer, Boolean(mineNow || detect(R.answer, [R.habit])[R.habit] || R.shows)); turn(seen().find((i) => i > R.step)); },
  notok() { const x = me ? L : R; if (x.soft) { x.soft = null; } x.help = true; me ? live() : play(); }, back2() { (me ? L : R).help = false; me ? live() : play(); },
  imokay() { if (!me) { R.soft = false; R.okay = true; play(); return acts.next(); } const [name, body] = L.soft; L.soft = null; okay = true; return sendLive(name, body); },
  claim() { R.claiming = !R.claiming; play(); }, claimat(e) { R.claim = sentences(R.draft)[Number(e.dataset.v)]; R.claiming = false; ping(5); hop('.them'); play(); },
  lclaim() { L.claim = !L.claim; live(); }, lclaimat: (e) => sendLive('claim', { at: Number(e.dataset.v) }),
  async lang(e) { lang = e.dataset.v; box.set('pip:lang', lang); me = await api('me'); live(); },
  forget(e) { forget(e.dataset.v); $('#mine').innerHTML = pairList(); freshNews(); toast('Forgotten on this device'); },
  ldel() { L.del = true; live(); }, ldelno() { L.del = false; live(); },
  async ldelyes() { await api('delete', {}); box.set(`pip:draft:${token}`, null, 'sessionStorage'); forget(token); me = null; L = {}; location.hash = 'home'; toast('Deleted for both of you'); },
  remind() {
    const d = new Date(Date.now() + 864e5), day = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`, stamp = `${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`;
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Pip//EN', 'BEGIN:VEVENT', `UID:pip-${stamp}@pip`, `DTSTAMP:${stamp}`, `DTSTART:${day}T190000`, 'DURATION:PT10M', 'RRULE:FREQ=WEEKLY;COUNT=12', 'SUMMARY:Ten minutes with Pip', `DESCRIPTION:Your pairs are listed at ${location.origin}${location.pathname}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Ten minutes with Pip', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })), download: 'pip-reminder.ics' }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('Open the file to add it to your calendar');
  },
  back() { turn(seen().filter((i) => i < R.step).at(-1)); },
  feel(e) { R.feel = e.dataset.v; hop('.pip', R.feel === 'notme' ? 'no' : 'hop'); ping({ helped: 5, much: 2, notme: 1 }[R.feel]); play(); },
  lfeel(e) { L.feel = e.dataset.v; live(); },
  share(e) { R.share = e.dataset.v === 'yes'; hop('.crane'); ping(5); play(); if (status() !== 'missing') burst(18); if (R.own) mem.add('own'); },
  ownhabit(e) { R.habit = e.dataset.v; R.set = every(R.habit); ping(3); play(); }, oset(e) { R.set = flip(R.set, Number(e.dataset.v)); play(); },
  starter(e) { R.draft = e.dataset.v; play(); const t = $('#draft'); t.focus(); t.setSelectionRange(t.value.length, t.value.length); },
  tip() { R.tip = true; play(); },
  solo() { stopPaint(); clearTimeout(show?.t); solo(); window.scrollTo({ top: 0 }); },
  async pair(e) { const p = await api('new', Object.fromEntries(new FormData(e))); location.hash = `k-${p.coach}`; },
  async copy(e) {
    if (!(await copyText(e.dataset.v))) { const l = $('.link'); if (l && e.dataset.v === l.dataset.v) { getSelection().selectAllChildren(l); toast('Your browser blocked copying. The link is selected, so press Ctrl+C.'); } else toast('Your browser blocked copying. Copy it from the address bar instead.'); return; }
    const b = e.classList.contains('link') ? $('#copy') : e, was = b.dataset.was ??= b.textContent; b.textContent = t('Copied'); ping(5); toast('Link copied'); setTimeout(() => { if (b.isConnected) b.textContent = was; }, 2500);
  },
  lhabit(e) { L.habit = e.dataset.v; L.set = every(L.habit); live(); }, lset(e) { L.set = flip(L.set, Number(e.dataset.v)); live(); }, ledit() { L = { edit: true }; live(); }, lcancel() { L = {}; live(); },
  lintent: () => sendLive('intent', { note: L.note, habit: L.habit, set: L.set }), lpick: (e) => sendLive('pick', { choice: e.dataset.v }),
  lsend: (e) => sendLive(e.dataset.v, { text: L.text }), ltip() { L.tip = true; live(); }, lnone: () => sendLive('answer', { text: '' }), lskip() { L = { skip: true }; live(); }, lagain() { L = {}; live(); },
  lanswer() { if ((L.answer || '').trim().split(/\s+/).length < 6) throw new Error('Write a few more words, or tap “No answer today”.'); return sendLive('answer', { text: L.answer }); },
  lreply() { if ((L.reply || '').trim().length < 6) throw new Error('Write a little, or tap “That’s enough for today”.'); L.past = true; live(); }, lenough() { L.reply = ''; L.past = true; live(); }, lback() { L.past = false; live(); },
  ltopic(e) { L.topic = L.topic === e.dataset.v ? null : e.dataset.v; live(); }, lfeeling(e) { L.feeling = L.feeling === e.dataset.v ? null : e.dataset.v; live(); },
  lshare(e) { L.share = e.dataset.v === 'yes'; live(); },
  lfinish: () => { const q = me.open, line = q.own || q.answer; if (line && typeof L.share !== 'boolean') throw new Error('Choose what to share first.'); if (!q.own && !L.feel) throw new Error('Pick a feather for Pip.'); return sendLive('finish', { reply: L.reply || '', feel: L.feel, share: Boolean(L.share), topic: L.topic, feeling: L.feeling }); },
};
async function run(e) { if (busy) return; busy = true; try { await acts[e.dataset.a](e); } catch (x) { toast(x.message); } finally { busy = false; saveDraft(); } }
app.addEventListener('click', (e) => {
  const h = e.target.closest('[data-hop]'); if (h) { hop(`.${['crane', 'them', 'pip'].find((c) => h.classList.contains(c))}`); ping(h.classList.contains('crane') ? 1 : h.classList.contains('pip') ? 6 : 3); return; }
  const b = e.target.closest('button[data-a]'); if (b) { run(b); return; }
  const air = e.target.closest('.air'); if (air && !e.target.closest('.bubble')) { paint?.drop(e.clientX, e.clientY, .8); ping(2); }
});
app.addEventListener('submit', (e) => { e.preventDefault(); run(e.target); });
app.addEventListener('input', (e) => { const { k, l } = e.target.dataset; if (l) L[l] = e.target.value; if (k) R[k] = e.target.value; saveDraft(); });
addEventListener('keydown', (e) => { if (!R || !$('.panel') || me || e.target.matches('input,textarea')) return; if (e.key === 'ArrowRight') $('[data-a=next]')?.click(); if (e.key === 'ArrowLeft') $('[data-a=back]')?.click(); });
$('#snd').onclick = (e) => { const on = toggleSound(); e.target.textContent = on ? 'Sound on' : 'Sound off'; e.target.setAttribute('aria-pressed', on); };

// ---------- pages ----------
async function route() {
  const h = location.hash.slice(1) || 'home', s = STORIES.find((x) => x.id === h); me = null; clearInterval(typing); stopFx(); stopPaint(); clearTimeout(show?.t);
  const tab = h === 'why' ? 'why' : h === 'examples' || s ? 'examples' : 'home';
  document.querySelectorAll('nav a').forEach((a) => (a.hash === `#${tab}` ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  window.scrollTo(0, 0);
  const goHome = () => home(h);
  G = null; if (s) startTale(s); else if (h === 'why') app.innerHTML = why();
  else if (h.startsWith('k-') && !website) { token = h.slice(2); okay = false; L = box.get(`pip:draft:${token}`, 'sessionStorage') || {}; try { me = await api('me'); keep(); app.innerHTML = ''; live(); } catch (e) { goHome(); toast(e.message); } } else goHome();
}
addEventListener('hashchange', route);
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ R, h: location.hash }));
const start = async (d) => { await route(); if (d?.R?.own && d.h === location.hash && $('#stage')) { R = d.R; play(true); } };
hot?.ready ? hot.ready(start) : start(hot?.data);
