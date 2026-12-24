import { MOVES, moveById, wording } from './lib/moves.js';
import { concern } from './lib/engine.js';
import { WORDS } from './lib/hindi.js';
import { STORIES } from './lib/stories.js';
import { PAPERS, REMOVED } from './lib/papers.js';
import { KINDS, DOORS, SINCE, LOW, NOTES, TOPICS } from './lib/loop.js';
import { core } from './lib/core.js';
import { desk } from './lib/desk.js';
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
const LOTUS = { clear: ['bloom', 'A good place'], clearer: ['half', 'A bit further'], notyet: ['bud', 'Not yet'] };
const lotuses = (list) => `<div class="lotus">${list.map((x, i) => `<figure class="${x.status}">${pic(LOTUS[x.status][0]).replace('<img', `<img style="animation-delay:${i * .18}s"`)}<b>${T('Round')} ${x.n || i + 1}</b><br>${T(LOTUS[x.status][1])}</figure>`).join('')}</div>`;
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
const dots = (n, on = '') => `<span class="scale ${on}" role="img" aria-label="${n} out of 5">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
const demoSteps = (o) => [
  [`You choose what to work on`, `<small>What does ${o} tend to do?</small><b class="chip on">Only sees their own side</b><b class="chip">Is hard on themselves</b><small>Pip may ask</small><p class="tick1">What could you ask them?</p><p class="tick1">What might make their reaction reasonable?</p>`, `<p class="calm">Nothing yet</p>`, 'coach'],
  [`${o} says how they are. You never see it`, `<p class="calm lock">${o} is writing.<br>This part is private.</p>`, `<small>How are you coming in today?</small><b class="chip on">Something’s on my mind</b><b class="chip">I can’t say what’s wrong</b><b class="chip">Empty or numb</b><p class="ink-in">My manager ignored my idea. I’m quitting tomorrow.</p>`, 'coach'],
  [`Pip asks, ${o} taps how it felt, and Pip adjusts`, `<p class="calm lock">Pip is with ${o}</p>`, `<p class="ask">What don’t you know about their side?</p><p class="ink-in">If she even saw my message.</p><b class="chip on">Clearer</b><b class="chip">The same</b><b class="chip">Heavier</b>`, 'them'],
  [`${o} leaves with one small step`, `<small>${o} got somewhere</small><p class="change">${dots(1)}<span>→</span>${dots(4, 'after')}</p><p class="ask got">“I’ll ask her on Monday.”</p><small>Nothing for you to do</small>`, `<small>Your next step</small><p class="ask">“I’ll ask her on Monday.”</p>`, 'coach'],
  [`Next time, Pip asks how it went`, `<p class="calm lock">Pip is with ${o}</p>`, `<small>Last time, you said:</small><p class="ask">“I’ll ask her on Monday.”</p><small>How did it go?</small><b class="chip on">It helped</b><b class="chip">It didn’t help</b><b class="chip">Not yet</b>`, 'them'],
];
function demo(n, moving = true) {
  const box = $('.demo'); if (!box) return; const o = esc($('#n2')?.value.trim() || 'Dev'), d = demoSteps(o), [cap, you, they, side] = d[n]; show.n = n;
  $('.yours .face').innerHTML = you; $('.theirs .face').innerHTML = they; $('.theirs h3').textContent = `${$('#n2')?.value.trim() || 'Dev'}’s screen`; box.dataset.side = side; box.dataset.n = n;
  $('.dots').innerHTML = d.map(([c], i) => `<li><button data-a="demo" data-v="${i}" ${i === n ? 'aria-current="step"' : ''}><i>${i + 1}</i><span>${c}</span></button></li>`).join('');
  clearTimeout(show.t); if (moving && !still && show.auto) show.t = setTimeout(() => demo((n + 1) % 5), 4800);
}
const maker = () => `<form data-a="pair" class="maker"><div><label for="n1">Your name</label><input type="text" id="n1" name="name" maxlength="30" required autocomplete="off"></div><div><label for="n2">Who are you coaching?</label><input type="text" id="n2" name="thinkerName" maxlength="30" required autocomplete="off"></div><button class="main">Make our two links</button></form><p class="small">No sign-up. One link is yours, one is theirs. <button type="button" class="text" data-a="solo">${solo.on() ? 'Carry on trying it alone' : 'Try both sides alone'}</button></p>`;
const alone = () => `<div class="row" style="justify-content:flex-start;margin-top:22px"><button class="main" data-a="solo">${solo.on() ? 'Carry on with your round' : 'Try both sides on this device'}</button></div>`;
const samples = () => { const done = mem.get(); return `<section class="wrap samples" id="examples"><h2>Want to practise first?</h2><p>Six made-up friends. You send one question and see what it does. About a minute each.</p><div class="six">${STORIES.map((s) => `<a href="#${s.id}">${pic(s.kind)}<b>${esc(s.name)}</b><span class="small">${done.includes(s.id) ? 'Done' : esc(s.tag)}</span></a>`).join('')}</div></section>`; };
async function home(at) {
  app.innerHTML = `<div class="hero"><canvas class="wash" aria-hidden="true"></canvas><div class="wrap split"><div class="pitch"><h1><span>Coach a friend</span> <span>without talking to them</span></h1><p class="lead">You choose what to work on. Pip, a small bird, helps them think it through, one question at a time. It works on the days they can’t say what’s wrong, too.</p><div id="maker">${website ? alone() : maker()}</div></div><div class="demo" role="group" aria-label="How the two links work"><div class="pair"><div class="phone yours">${pic('crane', 'top')}<h3>Your screen</h3><div class="face"></div></div><div class="phone theirs">${pic('rabbit', 'top')}<h3>Dev’s screen</h3><div class="face"></div></div><span class="courier" aria-hidden="true">${pic('pip-fly')}${pic('pip-fly2')}</span></div><ol class="dots"></ol></div></div></div>${website ? '' : `<div id="mine">${pairList()}</div>`}${samples()}${foot}`;
  show = { n: 0, auto: true, t: 0 }; paint = wash($('.hero .wash'), { land: 0, water: .34, ground: 1, focus: innerWidth < 900 ? .12 : .8 }); demo(0); if (at === 'examples') $('#examples').scrollIntoView();
  if (website) return; const known = pairs(); api('mine').then(({ list }) => { const lost = list.filter((x) => !known.some((y) => y.token === x.token)); if (lost.length && $('#mine')) { box.set('pip:pairs', [...pairs(), ...lost]); $('#mine').innerHTML = pairList(); freshNews(); } }).catch(() => {}); freshNews(); $('#n2')?.addEventListener('input', () => demo(show.n));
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
  const land = STORIES.indexOf(s) + 1; G = { s, land, k: 1, phase: 'send', tried: [], pick: null, flip: s.id.length % 2 === 0 };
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


const helpLine = () => `<p class="help"><button class="text" data-a="notok">${T('Not okay right now?')}</button> <span class="small mute">${hindi() ? 'टेली-मानस' : 'Tele MANAS'} <a href="tel:14416">14416</a></span></p>`;
const every = (h) => [...Array(wording.count(h)).keys()];
const flip = (set, v) => (set.includes(v) ? set.filter((x) => x !== v) : [...set, v].sort((a, b) => a - b));
const pickOne = (act, on, set, o) => `${[['decide', 'When deciding'], ['hard', 'When it gets hard']].map(([g, name]) => `<h3 class="group">${name}</h3><div class="opts">${MOVES.filter((m) => m.group === g).map((m) => `<button data-a="${act}" data-v="${m.id}" aria-pressed="${on === m.id}">${esc(m.sees)}</button>`).join('')}</div>`).join('')}${on ? `<div class="hint approve"><h3>Pip may ask ${o}</h3><p class="small mute">One of these is asked every round. Untick any you don’t want.</p><div class="ticks">${every(on).map((v) => `<button role="checkbox" aria-checked="${set.includes(v)}" data-a="${act === 'lhabit' ? 'lset' : 'oset'}" data-v="${v}"><i></i><span>${esc(wording(on, v))}</span></button>`).join('')}</div><p class="small whyq">${esc(moveById[on].why)}</p></div>` : ''}`;
// ---------- when it's more than a decision ----------
const tel = (n) => `<strong><a href="tel:${n}">${n}</a></strong>`;
const LINES = {
  en: { talk: `In India, call Tele MANAS on ${tel(14416)}. It’s free, day or night.`, now: `If you are in danger now, call ${tel(112)}.`, women: `Women can call ${tel(181)}.`, child: `If you are under 18, call Childline on ${tel(1098)}.`, away: 'Elsewhere, call your local emergency number.' },
  hi: { talk: `भारत में टेली-मानस को ${tel(14416)} पर कॉल कीजिए। यह मुफ़्त है, दिन हो या रात।`, now: `अगर आप अभी ख़तरे में हैं, तो ${tel(112)} पर कॉल कीजिए।`, women: `महिलाएँ ${tel(181)} पर कॉल कर सकती हैं।`, child: `अगर आप 18 साल से छोटे हैं, तो चाइल्डलाइन को ${tel(1098)} पर कॉल कीजिए।`, away: 'दूसरे देशों में अपने यहाँ का आपातकालीन नंबर मिलाइए।' },
};
const CARDS = {
  en: { self: ['This sounds heavier than a decision', 'We haven’t kept what you just wrote, and nobody has been told. You deserve a real person right now, not a question from a website.'], hurt: ['You deserve to be safe', 'It sounds like someone may be hurting you. If so, it isn’t your fault. We haven’t kept what you just wrote, and nobody has been told.'], other: ['This needs more than a question', 'If you’re worried about someone’s safety, please talk to them yourself or to someone near them. If they may be in danger, stay with them and call for help. We haven’t kept this note.'], told: ['Thank you for telling me', 'That is a lot to carry, and you don’t have to carry it alone. Please talk to someone now: one of these numbers, or a person you trust who can be with you. We haven’t kept your answer, and nobody has been told.'], help: ['You don’t have to sort this out alone', 'What you were writing is still here if you want to come back to it.'], soft: ['Just checking on you', 'Some of those words sounded heavy. Is it a rough day, or is it more than that?'], okay: 'It’s a rough day. Carry on', need: 'It’s more than that', back: 'Go back', home: 'Go to the home page' },
  hi: { self: ['यह बात एक फ़ैसले से बड़ी लगती है', 'आपने अभी जो लिखा, उसे हमने नहीं रखा, और किसी को नहीं बताया। इस समय आपको वेबसाइट के सवाल की नहीं, किसी इंसान के साथ की ज़रूरत है।'], hurt: ['आपका सुरक्षित रहना ज़रूरी है', 'लगता है कि कोई आपको चोट पहुँचा रहा है। अगर ऐसा है, तो इसमें आपकी ग़लती नहीं है। आपने अभी जो लिखा, उसे हमने नहीं रखा, और किसी को नहीं बताया।'], told: ['बताने के लिए शुक्रिया', 'यह बहुत भारी बात है, और इसे अकेले उठाना ज़रूरी नहीं है। अभी किसी से बात कीजिए: इनमें से किसी नंबर पर, या किसी भरोसेमंद इंसान से जो आपके पास रह सके। आपका जवाब हमने नहीं रखा, और किसी को नहीं बताया।'], help: ['यह सब अकेले संभालना ज़रूरी नहीं है', 'आप जो लिख रहे थे, वह यहीं है। जब चाहें, लौट आइए।'], soft: ['बस आपका हाल पूछना था', 'आपकी कुछ बातें भारी लगीं। क्या आज का दिन मुश्किल है, या बात इससे ज़्यादा है?'], okay: 'बस दिन मुश्किल है, आगे बढ़ें', need: 'बात इससे ज़्यादा है', back: 'वापस जाएँ', home: 'होम पेज पर जाएँ' },
};
// The first words back, for each way in that isn't a problem.
const HELLO = {
  fog: ['That’s okay. You don’t need to know', 'Pip can look for it with you.'], much: ['Let’s put some of it down', 'You don’t have to sort it. Just get it out of your head.'],
  flat: ['That sounds hard', 'There’s nothing to solve. We’ll look for one very small thing.'], numb: ['I’m glad you came', 'There’s nothing to solve and nothing to explain. We’ll go gently, and you can stop any time.'], okay: ['Good. Let’s notice why', 'It helps to know what’s working.'],
};
function careCard(kind) {
  const l = hindi() ? 'hi' : 'en', c = CARDS[l], n = LINES[l], [h, p] = c[kind], b = (a, x, m = '') => `<button class="${m}" data-a="${a}">${x}</button>`;
  if (kind === 'soft') return `<h2>${h}</h2><p>${p}</p><div class="row" style="margin-top:16px">${b('imokay', c.okay)}${b('notok', c.need, 'main')}</div>`;
  const list = kind === 'hurt' ? [n.now, n.women, n.child, n.talk] : [n.talk, n.now];
  return `<h2>${h}</h2><p>${p}</p><ul class="lines">${list.map((x) => `<li>${x}</li>`).join('')}</ul><p class="small mute">${n.away}</p><div class="row" style="margin-top:16px">${kind === 'help' ? b('back2', c.back) : `<a class="btn" href="#home">${c.home}</a>`}</div>`;
}
// ---------- why it works ----------
const papers = (part) => `<div class="papers">${PAPERS.filter((p) => (p.part || 'pip') === part).map((p) => `<details><summary>${esc(p.did)}</summary><p>${esc(p.found)}</p><p class="small"><strong>${esc(p.sure)}.</strong> ${esc(p.limit)}</p><p class="small"><a href="${esc(p.url)}">${esc(p.cite)}</a></p></details>`).join('')}</div>`;
const why = () => `<section class="wrap"><h1>Why it works</h1><p style="margin-top:10px">The psychology behind Pip. Tap a card to see what was found, and how far to trust it.</p>
<h2 class="sub">How Pip works</h2>${papers('pip')}<h2 class="sub">Where the questions come from</h2>${papers('ask')}
<div class="removed"><div><h3>${esc(REMOVED.did)}</h3><p>${esc(REMOVED.found)}</p><p class="small">${esc(REMOVED.limit)} <a href="${esc(REMOVED.url)}">${esc(REMOVED.cite)}</a></p></div>${pic('pip-tilt')}</div></section>
<section class="wrap stack"><h2>Who can open what</h2><ul class="plainlist"><li><strong>Links open once.</strong> The first device to open one gets its own key. After that the link is dead, even for the coach who sent it.</li><li><strong>Copying the address does nothing.</strong> The key stays in a cookie the page can’t read, on that device only.</li><li><strong>Shared phone?</strong> Lock your side with a PIN. Five wrong tries and it waits.</li><li><strong>Another device?</strong> You make a link for yourself. It works once, for ten minutes, and you can always see how many devices are in.</li><li><strong>The database is scrambled.</strong> A copy of it can’t be read without a key from someone’s device.</li><li><strong>What this can’t stop:</strong> someone holding your unlocked phone, or someone else opening the invitation before you do. Pip’s server also has to read your words for a moment to answer you.</li></ul></section><section class="wrap two"><div class="stack"><h2>What we don’t know yet</h2><p>These papers support the parts. Nobody has tested Pip itself. We checked every path through its questions, so we know the rules hold. We don’t know yet if they help. The next step is a trial with real pairs.</p></div><div class="stack"><h2>What Pip is not</h2><p>It isn’t therapy. If someone has felt empty for two weeks or more, Pip says it’s time to tell a doctor, and asks plainly if they’ve thought about not wanting to live. If they have, or if they write about hurting themselves, it stops and shows a helpline. Clinicians should shape that part before real use. That check will miss things, so the helpline is on every writing screen.</p></div></section>${foot}`;

// ---------- two devices (server version only) ----------
let token = '', me = null, L = {}, busy = false, okay = false; // okay: they told Pip to carry on, so don't ask again this round
async function server(path, body, as) { const r = await fetch(`api/${path}`, { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json', 'x-token': as, 'x-lang': lang }, body: body && JSON.stringify(body) }); const d = await r.json().catch(() => ({ error: 'No answer from the server.' })); if (!r.ok) throw Object.assign(new Error(d.error), { status: r.status }); return d; }
// Trying it alone: the same rules, kept in this tab. Only the safety check asks the server, which keeps nothing.
const solo = {
  now: null, on: () => Boolean(box.get('pip:solo2', 'sessionStorage')), save() { box.set('pip:solo2', { docs: this.now.store.docs, coach: this.now.coach, thinker: this.now.thinker }, 'sessionStorage'); },
  open() { const was = box.get('pip:solo2', 'sessionStorage'), store = desk(was?.docs || []), svc = core(store); this.now = { store, svc, ...(was ? { coach: was.coach, thinker: was.thinker } : ((p) => ({ coach: p.coach, thinker: svc.act(p.thinker, 'claim', {}).key }))(svc.newPair('your coach', 'your friend'))) }; this.save(); token = this.now.svc.view(this.now.coach).intent && !was?.docs?.some((d) => d.kind === 'pair' && d.rounds.length && !d.open) ? this.now.thinker : this.now.coach; },
  async act(path, body, as) {
    let mind = null; if (as === this.now.thinker && ['draft', 'ask', 'cold'].includes(path) && mode === 'live') mind = await Promise.race([server('read', { texts: [body.text] }, '').catch(() => null), new Promise((r) => { setTimeout(r, 5000, null); })]);
    if (mind && path === 'ask' && body.feel === 'clearer') mind.heavy = mind.p > .75;
    const out = this.now.svc.act(as, path, body, mind); this.save(); if (!out.pause) { if (path === 'intent') token = this.now.thinker; if (path === 'finish') token = this.now.coach; } return out;
  },
};
const api = async (path, body, as = token) => (solo.now && [solo.now.coach, solo.now.thinker].includes(as) ? (body ? solo.act(path, body, as) : solo.now.svc.view(as, lang)) : server(path, body, as));
// Pairs made or opened here, so a closed tab never locks anyone out, and a coach can see everyone at once.
const pairs = () => box.get('pip:pairs') || [];
const keep = () => box.set('pip:pairs', [{ token, role: me.role, name: me.name, other: me.other }, ...pairs().filter((x) => x.token !== token)].slice(0, 40));
const forget = (x) => box.set('pip:pairs', pairs().filter((y) => y.token !== x));
const news = (d) => (d.locked ? 'Locked with a PIN' : d.claim ? 'Not opened yet' : d.role === 'coach' ? (d.stick?.pick === null && d.stick ? 'Two answers are ready to compare' : !d.intent ? 'Pick what to work on' : d.asking ? 'Pip is with them now' : d.advice && d.advice !== 'fine' ? 'Pip needs you to choose something' : d.garden.length ? `${d.garden.length} round${d.garden.length > 1 ? 's' : ''} so far` : 'Waiting for them to write') : d.checkin ? 'Pip has a question about your last step' : d.ready ? 'Your turn' : 'Your coach is still choosing');
let leaving = null; // signing out can't be undone, so it takes two taps
const pairList = () => { const l = pairs(); return l.length ? `<section class="wrap pairs"><h2>Your pairs on this device</h2><ul>${l.map((x, i) => `<li><a href="#${x.token.includes('~') ? 'k' : 'p'}-${esc(x.token)}"><strong>${x.role === 'coach' ? `You coach ${esc(x.other)}` : `${esc(x.other)} coaches you`}</strong><span class="small mute" data-news="${i}">Checking…</span></a><button class="text" data-a="forget" data-v="${esc(x.token)}" aria-label="Sign out of the pair with ${esc(x.other)} on this device">${leaving === x.token ? 'Yes, sign out' : 'Sign out'}</button></li>`).join('')}</ul><p class="small mute">${leaving ? 'If this is your only device, you won’t be able to get back in. Add another device first if you want to keep your side.' : 'Using a shared computer? Sign out when you’re done, or lock your side with a PIN.'}</p></section>` : ''; };
const freshNews = () => pairs().forEach(async (x, i) => { const put = (m) => { const e = $(`[data-news="${i}"]`); if (e) e.textContent = m; }; try { put(news(await api('me', null, x.token))); } catch (e) { put(e.status === 401 ? 'This device can’t open it any more' : 'Couldn’t check just now'); } });
const steps = (n) => `<ol class="steps3">${['Start', me.open && me.open.door !== 'mind' ? 'Sit with Pip' : 'Think with Pip', 'Share'].map((x, i) => `<li class="${i < n ? 'done' : i === n ? 'now' : ''}" ${i === n ? 'aria-current="step"' : ''}>${T(x)}</li>`).join('')}</ol>`;
const tags = (r) => (r.topic ? `<p class="tags"><span>${esc(r.topic)}</span></p>` : '');
// The coach acts only when something needs changing. Most of the time Pip carries on alone.
const TODO = {
  reach: (o) => [`${o} would like to hear from you`, `Not through Pip this time. Call, visit or send a message today. You don’t need to fix anything or ask why. “I’m thinking of you” is enough.`, 'Change what to work on'],
  fine: () => ['Nothing for you to do', 'Pip carries on with the next round. Come back in a week, or whenever you like.', 'Change what to work on', ''],
  wrong: (o) => ['This may not fit', `${o} said one of your questions “isn’t me”. You may have read them wrong, so try working on something else.`, 'Pick something else', 'main'],
  heavy: () => ['It’s feeling heavy', 'Two recent rounds stopped because the questions weighed too much. Untick the harder ones, or check in with them yourself.', 'Make it gentler', 'main'],
  flat: (o) => ['It isn’t getting clearer', `Three rounds in a row ended no clearer for ${o}. Try working on something else.`, 'Pick something else', 'main'],
  steps: () => ['The steps aren’t happening', 'Three small steps in a row weren’t tried. “Goes all in, or does nothing” may fit better.', 'Change what to work on', 'main'],
  grown: (o) => [`${o} is getting there alone`, 'Lately they arrive already clear, before Pip asks anything. Time for something new.', 'Pick something new', 'main'],
};
const todo = (k, o) => { const [h, p, b, c] = TODO[k || 'fine'](o); return `<div class="todo ${k || 'fine'}"><h3>${h}</h3><p>${p}</p><button class="${c || 'text'}" data-a="ledit">${b}</button></div>`; };
function liveCard() {
  const o = esc(me.other), at = (x) => `${location.origin}${location.pathname}#k-${x}`;
  if (me.claim) return me.move
    ? ['', 'p-mid', `<h2>${T('Add this device?')}</h2><p>${T('It will open the same private side as your other device.')}</p>${me.role === 'thinker' ? `<p class="hint">${T('Only carry on if you made this link yourself. If {o} sent it to you, don’t open it: they would be able to read your side.')}</p>` : ''}<div class="go mid"><button class="main" data-a="lclaim">${T('Yes, I made this link')}</button></div>`]
    : ['', 'p-mid', me.role === 'coach' ? `<h2>Open your side on this device</h2><p>Links now open once. After this, only this device can get in, unless you add another.</p><div class="go mid"><button class="main" data-a="lclaim">Open my side</button></div>` : `<h2>${T('{o} would like to coach you')}</h2><p>${T('This link opens once. After you tap, only this device can open your side. Not even {o} can.')}</p><div class="go mid"><button class="main" data-a="lclaim">${T('Open my private side')}</button></div><p class="small mute">${T('Use your own phone or computer, in the browser you normally use.')}</p>`];
  if (me.locked) return ['', 'p-mid', `<h2>${T('Your side is locked')}</h2><label for="lpinbox">${T('Your PIN')}</label><input class="pin" id="lpinbox" data-l="pin" type="password" inputmode="numeric" maxlength="8" autocomplete="off" value="${esc(L.pin)}">${L.wrong ? `<p class="hint">${L.wrong.wait ? T('Too many tries. Wait {n} minutes.').replace('{n}', L.wrong.wait) : T('That isn’t it. Tries left: {n}.').replace('{n}', L.wrong.left)}</p>` : ''}<div class="go mid"><button class="main" data-a="lunlock">${T('Unlock')}</button></div>${helpLine()}`];
  const data = solo.now ? `<div class="row solo"><button data-a="swapside">${me.role === 'coach' ? 'Back to being the friend' : 'See what the coach sees'}</button><a class="btn" href="#home">Do it with a real friend</a></div>` : `<details class="mine" ${L.del || L.move || L.pinning ? 'open' : ''}><summary>${T('Privacy and devices')}</summary>${L.del ? `<p>${T('Delete everything for both of you? This can’t be undone.')}</p><div class="row"><button data-a="ldelno">${T('Keep it')}</button><button class="main" data-a="ldelyes">${T('Yes, delete it')}</button></div>` : L.move ? `<p>${T('Open this on your other device. It works once, for ten minutes.')}</p><button class="link" data-a="copy" data-v="${esc(at(L.move))}"><code>${esc(at(L.move))}</code></button><p class="small mute">${T('Don’t send it to anyone. Whoever opens it can see your side.')}</p><div class="row"><button class="main" data-a="copy" data-v="${esc(at(L.move))}">${T('Copy link')}</button><button data-a="lsafe">${T('Done')}</button></div>` : L.pinning ? `<label for="lpinbox">${T('Choose 4 to 8 numbers')}</label><input class="pin" id="lpinbox" data-l="pin" type="password" inputmode="numeric" maxlength="8" autocomplete="off" value="${esc(L.pin)}"><p class="small mute">${T('Pip asks for it after an hour, or when the browser is closed. Nobody can reset it, so pick one you’ll remember.')}</p><div class="row"><button data-a="lsafe">${T('Cancel')}</button><button class="main" data-a="lsetpin">${T('Lock my side')}</button></div>` : `<p>${me.devices > 1 ? T('{n} devices can open your side. If that’s not right, sign the others out.').replace('{n}', me.devices) : T('Only this device can open your side.')}</p><div class="row">${me.devices > 1 ? `<button class="main" data-a="lothers">${T('Sign out other devices')}</button>` : ''}<button data-a="lmove">${T('Add another device')}</button><button data-a="${me.pin ? 'lnopin' : 'lpinning'}">${T(me.pin ? 'Remove the PIN' : 'Lock with a PIN')}</button><button data-a="remind">${T('Weekly reminder')}</button><button data-a="ldel">${T('Delete this pair')}</button></div>`}</details>`;
  const extra = me.role === 'thinker' && me.devices > 1 && !L.move ? `<p class="hint">${T('Your side is open on {n} devices.').replace('{n}', me.devices)} <button class="text" data-a="lothers">${T('Not all yours? Sign the others out')}</button></p>` : '';
  const tail = me.garden.length ? lotuses(me.garden.slice(-6).map((x, i, a) => ({ ...x, n: me.garden.length - a.length + i + 1 }))) : '';
  if (me.role === 'coach') {
    if (!me.intent || L.edit) {
      L.note ??= me.intent?.note || ''; L.habit ??= me.intent?.habit || ''; L.set ??= me.intent?.set || [];
      return ['coach', 'p-coach', `<h2>What does ${o} tend to do?</h2><p class="mute">Pick one to work on. Pip takes it from there, so ${o} never feels told off.</p>${pickOne('lhabit', L.habit, L.set, o)}<details class="mine" ${L.note ? 'open' : ''}><summary>Add a private note for yourself</summary><textarea class="left" id="lnote" data-l="note" maxlength="800" aria-label="Your private note">${esc(L.note)}</textarea><p class="small mute">${o} never sees this.</p>${helpLine()}</details><div class="go">${me.intent ? '<button data-a="lcancel">Cancel</button>' : ''}<button class="main" data-a="lintent">${me.garden.length || me.asking ? 'Save for the next round' : `Get ${o}’s link`}</button></div>`];
    }
    const r = me.last, k = me.stick, link = `${location.origin}${location.pathname}#k-${me.invite}`, left = k && k.pick !== null && k.of < 3 ? 3 * (2 * k.of + 1) - me.garden.length : 0;
    const hey = encodeURIComponent(`Hi ${me.other}! Open this and write what’s on your mind. I won’t see it. A little bird called Pip will ask you a question or two. The link opens once, so use your own phone.\n${link}`);
    const linkBox = (big) => `<button class="link" data-a="copy" data-v="${esc(link)}" title="Tap to copy"><code>${esc(link)}</code></button><div class="row"><button class="${big ? 'main' : ''}" id="copy" data-a="copy" data-v="${esc(link)}">Copy link</button><a class="btn" href="https://wa.me/?text=${hey}" target="_blank" rel="noopener">Send on WhatsApp</a></div>`;
    if (!r) {
      if (solo.now) return ['coach', 'p-them', `<h2>${me.asking ? 'Pip is with your friend' : 'Pip is waiting for your friend'}</h2><p class="mute">What they write is private. You’ll see how far they got, and only what they choose to show you.</p>${data}`];
      const now = me.asking || !me.invite ? 1 : 0;
      return ['coach', me.asking ? 'p-them' : 'p-mid', `${me.asking ? `<h2>${o} is with Pip</h2><p class="mute">It’s private, so you can’t see it. Pip is asking, one question at a time.</p>` : me.invite ? `<h2>Send this link to ${o}</h2><p class="mute">It opens once. After ${o} opens it, nobody else can use it, not even you.</p>${linkBox(true)}` : `<h2>${o} has opened the link</h2><p class="mute">That link is closed now, even to you. ${me.fresh ? `Wasn’t ${o}? <button class="text" data-a="lreinvite">Make a new link</button>` : ''}</p>`}<ol class="next3">${[`${o} opens it and writes what’s on their mind`, `Pip asks one question at a time, using yours when they fit`, `What ${o} shares shows up here`].map((x, i) => `<li class="${i < now ? 'done' : i === now ? 'now' : ''}">${x}</li>`).join('')}</ol><p class="small mute">This page updates by itself. You can also close it and come back.</p><button class="text" data-a="ledit">Change what to work on</button>${data}`];
    }
    const stick = k ? `<div class="stack compare"><h2>Is ${o} thinking better?</h2><p>${o} answered two new problems without Pip. One is older. Which answer thinks better?</p><div class="ab">${k.answers.map((a, i) => `<button data-a="lpick" data-v="${i}" ${k.pick !== null ? 'disabled' : ''} class="${k.after === String(i) ? 'win' : ''}"><b>${k.pick !== null ? (k.after === String(i) ? 'Later' : 'Earlier') : 'AB'[i]}</b><span class="mute small">${esc(a.problem)}</span><br>${esc(a.text)}</button>`).join('')}</div>${k.pick === null ? '<button class="text" data-a="lpick" data-v="same">I can’t tell them apart</button>' : `<p class="hint">${k.pick === k.after ? 'You picked the later one without knowing. A good sign, not proof.' : 'You didn’t pick the later one. It may not be working yet.'}${k.of > 1 ? ` So far, that’s ${k.right} of ${k.of}.` : ''}</p>${left > 0 ? `<p class="small mute">The next one comes after ${left} more round${left > 1 ? 's' : ''}.</p>` : ''}`}</div>` : '';
    const DID = { helped: 'They tried it, and it helped.', nohelp: 'They tried it, and it didn’t help. Pip went back to your questions.', notyet: 'Not done yet. Pip looked for a smaller step.', changed: 'They moved on to something else.' };
    const say1 = (x) => `${x.lines.map((l) => `<p class="mute">Pip asked: “${esc(l.q)}”</p><p class="say">“${esc(l.a)}”</p>`).join('')}`, stepLine = (x) => (x.step ? `<div class="step"><p class="small mute">Their next step</p><p class="say">“${esc(x.step)}”</p>${x.did ? `<p class="small">${DID[x.did]}</p>` : '<p class="small mute">Pip will ask how it went next time.</p>'}</div>` : x.hasStep ? `<p class="calm lock">${o} chose a next step and kept it private.${x.did ? ` ${DID[x.did]}` : ''}</p>` : '');
    const head = r.old || r.status === 'clear' ? `${o} got somewhere` : r.status === 'clearer' ? `${o} is a little further along` : r.why === 'rest' ? `${o} stopped to rest` : `${o} isn’t there yet`;
    return ['coach', 'p-coach', `<h2>${head}</h2>${r.old ? '' : `<p class="change">${dots(r.start)}<span aria-hidden="true">→</span>${dots(r.end, 'after')}<span class="small mute">after ${r.count} question${r.count > 1 ? 's' : ''}</span></p>`}${r.back ? `<p class="hint">Last step: ${DID[r.back]}</p>` : ''}${r.lines.length ? say1(r) : ''}${r.lines.length && r.step ? '' : stepLine(r)}${!r.lines.length && !r.step && !r.hasStep && !r.old ? `<p class="calm lock">${o} kept the words private.</p>` : ''}${tags(r)}${todo(me.advice, o)}${me.asking ? `<p class="hint">${o} is thinking with Pip right now.</p>` : ''}<div class="grown"><h3>${o}’s rounds</h3>${tail}<p class="small mute">An open flower means ${o} ended the round in a good place, by their own score.</p></div>${me.log.length > 1 ? `<details class="mine"><summary>Earlier rounds</summary><ul class="log">${me.log.slice(1).map((x) => `<li>${pic(LOTUS[x.status][0])}<div>${x.old ? '' : `<p class="change">${dots(x.start)}<span aria-hidden="true">→</span>${dots(x.end, 'after')}</p>`}${x.lines.map((l) => `<p class="small mute">${esc(l.q)}</p><p>“${esc(l.a)}”</p>`).join('') || (x.step ? `<p>“${esc(x.step)}”</p>` : '<p class="mute">Kept private</p>')}${x.did ? `<p class="small mute">${DID[x.did]}</p>` : ''}${tags(x)}</div></li>`).join('')}</ul></details>` : ''}${stick}${data}`];
  }
  const ta = (k, ph) => `<textarea class="left" id="l${k}" data-l="${k}" maxlength="2000" aria-label="${T(ph)}" placeholder="${T(ph)}">${esc(L[k])}</textarea>`, next = (a, v = '', x = 'Next') => `<button class="main" data-a="${a}" data-v="${v}">${T(x)}</button>`;
  const door = me.open?.door || L.door || 'mind', low = door !== 'mind';
  const five = (a, on) => `<div class="five" role="group">${[1, 2, 3, 4, 5].map((n) => `<button data-a="${a}" data-v="${n}" aria-pressed="${on === n}" aria-label="${n}"><i></i></button>`).join('')}</div><p class="ends small mute"><span>${T(low ? 'Heavy' : 'All tangled')}</span><span>${T(low ? 'Light' : 'Clear')}</span></p>`;
  if (L.done) return ['them', 'p-coach', `<h2>${T('All done')}</h2><p>${T({ all: '{o} can read your answers, but never what you wrote first.', step: '{o} can read your next step, and nothing else you wrote.', none: '{o} can see the dots, but nothing you wrote.' }[L.done.share])}</p>${L.done.reach ? `<p class="hint">${T('{o} will see that you’d like to hear from them.')}</p>` : ''}${L.done.step ? `<div class="step"><p class="small mute">${T('Your next step')}</p><p class="say">“${esc(L.done.step)}”</p><p class="small mute">${T('Pip will ask how it went when you come back.')}</p></div>` : ''}${tail}<div class="go mid">${next('lagain', '', 'Start another round')}</div><p class="small mute">${T('You can close this page. Your link keeps working.')}</p>${data}`];
  const q = me.open;
  if (!q && me.checkin && !L.later) return ['them', 'p-them', `<h2>${T('Last time, you said:')}</h2><p class="say">“${esc(me.checkin.step)}”</p><p>${T('How did it go?')}</p><div class="opts two2">${[['helped', 'I did it, and it helped'], ['nohelp', 'I did it, but it didn’t help'], ['notyet', 'I haven’t yet'], ['changed', 'Something else came up']].map(([v, x]) => `<button data-a="lhow" data-v="${v}">${T(x)}</button>`).join('')}</div>${helpLine()}${data}`];
  if (me.cold && !q && !L.skip) return ['them', 'p-away', `<h2>${T('A quick one without Pip')}</h2><p class="mute">${T('It helps show if your thinking is growing. {o} will read this one.')}</p><p class="say t-problem">${esc(me.cold.problem)}</p>${ta('text', 'Think it through here')}${helpLine()}<div class="go"><button class="text" data-a="lskip">${T('Skip for now')}</button>${next('lsend', 'cold', 'Send')}</div>${data}`];
  if (!me.ready) return ['them', 'p-away', `<h2>${T('{o} is still choosing')}</h2><p>${T('Keep this open. It moves on by itself when Pip arrives.')}</p>${data}`];
  if (!q && !L.door) return ['them', 'p-away', `${extra}<h2>${T('How are you coming in today?')}</h2><div class="opts kinds doors">${Object.entries(DOORS).map(([k, x]) => `<button data-a="ldoor" data-v="${k}">${T(x)}</button>`).join('')}</div><p class="calm lock">${T('Your pick isn’t shown to {o}.')}</p>${helpLine()}${data}`];
  if (!q && low) return ['them', 'p-mid', `<h2>${T(HELLO[door][0])}</h2><p class="mute">${T(HELLO[door][1])}</p><h3>${T('How does today feel?')}</h3>${five('lclear', L.clear)}${[...LOW, 'fog'].includes(door) ? `<h3>${T('How long has it been like this?')}</h3><div class="chips">${Object.entries(SINCE).map(([k, x]) => `<button data-a="lsince" data-v="${k}" aria-pressed="${L.since === k}">${T(x)}</button>`).join('')}</div>` : ''}<details class="mine" ${L.text ? 'open' : ''}><summary>${T('Write something, if you want to')}</summary>${ta('text', 'Anything at all')}<p class="calm lock">${T('{o} will never see this.')}</p></details>${helpLine()}<div class="go"><button class="text" data-a="lundoor">${T('Back')}</button>${next('lbegin', '', 'Sit with Pip')}</div>`];
  if (q?.support) return ['them', 'p-them', `<h2>${T('Thank you for saying so')}</h2><p>${T('When it goes on like this, it’s worth telling a doctor or a counsellor. It isn’t weakness, and there is help that works.')}</p><ul class="lines"><li>${LINES[hindi() ? 'hi' : 'en'].talk}</li></ul><h3>${T('Sometimes, when people feel like this, they have thoughts of not wanting to live. Have you had thoughts like that?')}</h3><div class="opts three">${[['yes', 'Yes, sometimes'], ['no', 'No'], ['skip', 'I’d rather not say']].map(([v, x]) => `<button data-a="lheard" data-v="${v}">${T(x)}</button>`).join('')}</div><p class="calm lock">${T('Your answer isn’t kept, and {o} isn’t told.')}</p>`];
  if (!q && !L.wrote) return ['them', 'p-away', `${steps(0)}<h2>${T('What’s on your mind?')}</h2>${ta('text', 'What happened, and what do you want to do?')}<p class="calm lock">${T('{o} will never see this.')}</p>${helpLine()}<div class="go"><button class="text" data-a="lundoor">${T('Back')}</button>${next('lwrote')}</div>${data}`];
  if (!q) return ['them', 'p-mid', `${steps(0)}<h2>${T('What is this, mostly?')}</h2><div class="opts kinds">${Object.entries(KINDS).map(([k, x]) => `<button data-a="lkind" data-v="${k}" aria-pressed="${L.kind === k}">${T(x)}</button>`).join('')}</div><h3>${T('How clear is it in your head?')}</h3>${five('lclear', L.clear)}<div class="go"><button class="text" data-a="lunwrote">${T('Back')}</button>${next('lbegin', '', 'Think with Pip')}</div>`];
  if (!q.end) return ['them', 'p-them', `${steps(1)}${q.back && !q.n ? `<p class="quote">“${esc(q.about)}”</p>` : q.lines.length ? `<p class="small mute">${T('You said:')}</p><p class="quote">“${esc(q.lines.at(-1).a)}”</p>` : ''}<h2 class="q">${esc(q.question)}</h2>${NOTES[q.stage] && (low || q.stage === 'name' || q.stage === 'tiny') ? `<p class="mute">${T(NOTES[q.stage])}</p>` : ''}${q.picks ? `<div class="chips picks">${q.picks.map((x) => `<button data-a="lpickone" data-v="${T(x)}" aria-pressed="${L.answer === t(x)}">${T(x)}</button>`).join('')}</div>${ta('answer', 'Or in your own words')}` : ta('answer', low ? 'Your answer, or leave it empty' : 'Your answer')}<p class="tapq">${T(low ? 'Right now, it feels…' : 'After thinking about that, it feels…')}</p><div class="opts feathers">${[['clearer', 'helped', low ? 'A bit lighter' : 'Clearer'], ['same', 'same', 'The same'], ['heavier', 'much', 'Heavier']].map(([v, f, x]) => `<button data-a="ltap" data-v="${v}">${pic(`feather-${f === 'same' ? 'helped' : f}`, f === 'same' ? 'plain' : '')}${T(x)}</button>`).join('')}</div><div class="row"><button class="text" data-a="ltap" data-v="dunno">${T('I don’t know')}</button>${q.stage === 'wide' ? `<button class="text" data-a="ltap" data-v="notme">${T('This question isn’t me')}</button>` : ''}</div>${helpLine()}<div class="go mid"><button class="text" data-a="lstop">${T('That’s enough for today')}</button></div>`];
  const any = q.lines.length > 0, WAYS = [...(any ? [['all', 'My answers']] : []), ...(q.step ? [['step', 'Only my next step']] : []), ['none', 'Nothing I wrote']];
  return ['them', 'p-them', `${steps(2)}${q.end === 'rest' ? `<p class="hint">${T('That got heavy, so Pip is stopping here. It’s okay to leave it for another day.')}</p>` : ''}${q.step ? `<div class="step"><p class="small mute">${T('Your next step')}</p><p class="say">“${esc(q.step)}”</p></div>` : ''}<h2>${T(low ? 'How does it feel now?' : 'How clear is it now?')}</h2>${five('lclear', L.clear)}<h3>${T('What may {o} see?')}</h3><div class="opts two2 ways">${WAYS.map(([v, x]) => `<button data-a="lways" data-v="${v}" aria-pressed="${L.share === v}">${T(x)}</button>`).join('')}</div><p class="small mute">${T('{o} always sees these dots, before and after, and how the questions felt. Never how you came in, or what you wrote first.')}</p><details class="mine" ${L.topic ? 'open' : ''}><summary>${T('Tell {o} what it was about')}</summary><div class="chips">${TOPICS.map((x) => `<button data-a="ltopic" data-v="${x}" aria-pressed="${L.topic === x}">${T(x)}</button>`).join('')}</div></details><button class="reach" data-a="lreach" aria-pressed="${Boolean(L.reach)}">${T('I’d like {o} to check in on me')}</button>${helpLine()}<div class="go mid">${next('lfinish', '', 'Finish')}</div>`];
}
function live() {
  if (!$('#stage')) { setStage('rabbit', 6); $('#stage').classList.add('linked'); }
  const care = L.pause || (L.help ? 'help' : L.soft ? 'soft' : ''); $('#stage').classList.toggle('pause', Boolean(care));
  if (care) { if (L.pause) stopFx(); swap($('#slot'), `<div class="panel" lang="${hindi() ? 'hi' : 'en'}">${careCard(care)}</div>`); return; }
  let [by, pip, html] = liveCard(); if (solo.now && !html.includes('swapside') && me.intent !== null) html += '<div class="row solo"><a class="text btn" href="#home">Leave practice</a></div>'; const th = me.role === 'thinker', other = lang === 'hi' ? ['en', 'English'] : ['hi', 'हिन्दी'];
  const opened = [...document.querySelectorAll('#slot details[open] > summary')].map((e) => e.textContent);
  swap($('#slot'), `<div class="panel stack" lang="${hindi() ? 'hi' : 'en'}"><p class="mute small">${solo.now ? `${th ? 'Practice: you’re the friend now' : 'Practice: you’re the coach now'}` : th ? T('{o} is coaching you') : `You’re coaching ${esc(me.other)}`}${th ? ` <button class="text tongue" data-a="lang" data-v="${other[0]}" lang="${other[0]}">${other[1]}</button>` : ''}</p>${html}</div>`); document.querySelectorAll('#slot details > summary').forEach((e) => { if (opened.includes(e.textContent)) e.parentElement.open = true; }); requestAnimationFrame(() => pose(by, pip));
}
const refresh = async () => { me = await api('me'); live(); };
async function sendLive(name, body) { const r = await api(name, okay ? { ...body, okay } : body); if (name === 'finish') okay = false; if (r.pause && r.kind === 'soft') { L.soft = [name, body]; live(); return; } L = r.pause ? { pause: r.kind } : name === 'finish' && !solo.now ? { done: { share: body.share, step: me.open?.step, reach: body.reach } } : {}; me = await api('me'); live(); window.scrollTo({ top: 0 }); }

// Looks for news while someone waits, and never while they are writing or choosing.
const waiting = () => me && !me.claim && !me.locked && !solo.now && !L.move && !L.pinning && !L.pause && !L.help && !L.soft && !L.del && !busy && (me.role === 'coach' ? me.intent && !L.edit : !me.ready && !me.cold);
let tick = 0;
setInterval(async () => {
  tick += 1; if (!waiting() || (document.hidden && tick % 10)) return; // once a minute from a background tab
  const t = token, was = JSON.stringify(me);
  try { const d = await api('me'); if (t !== token || !waiting() || JSON.stringify(d) === was) return; me = d; live(); ping(5); $('#live').textContent = t('Pip is back with news'); if (document.hidden) document.title = '● Pip has news'; } catch { /* try again next time */ }
}, 6000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) document.title = 'Pip'; });
// Half-written words survive a refresh in this tab, but not a pause.
function saveDraft() {
  if (me && !me.claim && !me.locked) { const { note, habit, set, text, answer, kind, clear, wrote, topic, share, skip, later, edit, door, since, reach } = L; box.set(`pip:draft:${token}`, L.pause ? null : { note, habit, set, text, answer, kind, clear, wrote, topic, share, skip, later, edit, door, since, reach }, 'sessionStorage'); }
}

// The old way first: it needs no permission, so it works in browsers that block the clipboard.
async function copyText(t) {
  const a = Object.assign(document.createElement('textarea'), { value: t, readOnly: true }), had = document.activeElement; a.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
  document.body.append(a); a.focus({ preventScroll: true }); a.select(); a.setSelectionRange(0, t.length);
  let ok = false; try { ok = document.execCommand('copy'); } catch { /* not allowed here */ } a.remove(); had?.focus?.({ preventScroll: true });
  if (ok) return true;
  return Promise.race([Promise.resolve().then(() => navigator.clipboard.writeText(t)).then(() => true, () => false), new Promise((r) => { setTimeout(r, 1500, false); })]);
}

// ---------- what buttons do ----------
const acts = {
  demo(e) { show.auto = false; demo(Number(e.dataset.v)); },
  carry: (e) => { carry(e.dataset.v, e); }, hurry() { $('.bubble')?.click(); skip?.(); },
  week() { G.phase = 'week'; pose('', 'p-away'); say('none', G.s.problem, 'A week later'); tell(); window.scrollTo({ top: 0 }); },
  later(e) { G.pick = Number(e.dataset.v); const ok = G.pick === (G.flip ? 0 : 1); tell(); if (ok) { burst(46); [2, 4, 6].forEach((n, i) => setTimeout(() => ping(n), i * 170)); hop('.them'); hop('.crane'); } else { hop('.crane', 'no'); ping(1); } },
  notok() { L.soft = null; L.help = true; live(); }, back2() { L.help = false; live(); },
  imokay() { const [name, body] = L.soft; L.soft = null; okay = true; return sendLive(name, body); },
  async lang(e) { lang = e.dataset.v; box.set('pip:lang', lang); me = await api('me'); live(); },
  async forget(e) {
    const x = e.dataset.v; if (leaving !== x) { leaving = x; $('#mine').innerHTML = pairList(); freshNews(); return; }
    leaving = null; if (!x.includes('~')) { try { await api('leave', {}, x); } catch (err) { if (err.status !== 401) throw err; } } forget(x); $('#mine').innerHTML = pairList(); freshNews(); toast('Signed out on this device');
  },
  async lclaim() { const old = token, r = await api('claim', {}); forget(old); L = {}; me = null; history.replaceState(null, '', `#p-${r.at}`); return route(); },
  async lunlock() { const r = await api('unlock', { pin: L.pin || '' }); if (r.wrong) { L = { wrong: r }; live(); return; } return route(); },
  async lmove() { L.move = (await api('move', {})).link; live(); }, lsafe() { L.move = null; L.pinning = false; L.pin = ''; return refresh(); }, lpinning() { L.pinning = true; L.pin = ''; live(); },
  async lsetpin() { if (!/^\d{4,8}$/.test(L.pin || '')) throw new Error(t('Use 4 to 8 numbers.')); await api('pin', { pin: L.pin }); L.pinning = false; L.pin = ''; await refresh(); toast(t('Locked')); },
  async lnopin() { await api('pin', { pin: '' }); await refresh(); toast(t('PIN removed')); }, async lothers() { await api('others', {}); await refresh(); toast(t('Only this device can open your side now')); },
  async lreinvite() { await api('reinvite', {}); await refresh(); toast('The old link is closed. Send this one'); },
  ldel() { L.del = true; live(); }, ldelno() { L.del = false; live(); },
  async ldelyes() { await api('delete', {}); box.set(`pip:draft:${token}`, null, 'sessionStorage'); forget(token); me = null; L = {}; location.hash = 'home'; toast('Deleted for both of you'); },
  remind() {
    const d = new Date(Date.now() + 864e5), day = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`, stamp = `${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`;
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Pip//EN', 'BEGIN:VEVENT', `UID:pip-${stamp}@pip`, `DTSTAMP:${stamp}`, `DTSTART:${day}T190000`, 'DURATION:PT10M', 'RRULE:FREQ=WEEKLY;COUNT=12', 'SUMMARY:Ten minutes with Pip', `DESCRIPTION:Your pairs are listed at ${location.origin}${location.pathname}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Ten minutes with Pip', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })), download: 'pip-reminder.ics' }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('Open the file to add it to your calendar');
  },
  solo() { location.hash = 'try'; }, async swapside() { token = token === solo.now.coach ? solo.now.thinker : solo.now.coach; L = {}; me = await api('me'); live(); window.scrollTo({ top: 0 }); },
  async pair(e) { const p = await api('new', Object.fromEntries(new FormData(e))); location.hash = `p-${p.at}`; },
  async copy(e) {
    if (!(await copyText(e.dataset.v))) { const l = $('.link'); if (l && e.dataset.v === l.dataset.v) { getSelection().selectAllChildren(l); toast('Your browser blocked copying. The link is selected, so press Ctrl+C.'); } else toast('Your browser blocked copying. Copy it from the address bar instead.'); return; }
    const b = e.classList.contains('link') ? $('#copy') : e, was = b.dataset.was ??= b.textContent; b.textContent = t('Copied'); ping(5); toast('Link copied'); setTimeout(() => { if (b.isConnected) b.textContent = was; }, 2500);
  },
  lhabit(e) { L.habit = e.dataset.v; L.set = every(L.habit); live(); }, lset(e) { L.set = flip(L.set, Number(e.dataset.v)); live(); }, ledit() { L = { edit: true }; live(); }, lcancel() { L = {}; live(); },
  lintent: () => sendLive('intent', { note: L.note, habit: L.habit, set: L.set }), lpick: (e) => sendLive('pick', { choice: e.dataset.v }),
  lsend: (e) => sendLive(e.dataset.v, { text: L.text }), lskip() { L.skip = true; L.text = ''; live(); }, lagain() { L = { later: true }; live(); },
  lwrote() { if ((L.text || '').trim().length < 30) throw new Error('Write a sentence or two first.'); const w = concern(L.text); if (w && w !== 'soft') { L = { pause: w }; live(); return; } L.wrote = true; live(); }, lunwrote() { L.wrote = false; live(); },
  ldoor(e) { L.door = e.dataset.v; ping(3); live(); window.scrollTo({ top: 0 }); }, lundoor() { L.door = null; L.clear = null; live(); }, lsince(e) { L.since = e.dataset.v; ping(3); live(); },
  lpickone(e) { L.answer = L.answer === e.dataset.v ? '' : e.dataset.v; ping(3); live(); }, lreach() { L.reach = !L.reach; live(); },
  lheard(e) { if (e.dataset.v === 'no') okay = true; return sendLive('heard', { reply: e.dataset.v }); },
  lkind(e) { L.kind = e.dataset.v; ping(3); live(); }, lclear(e) { L.clear = Number(e.dataset.v); ping(L.clear); live(); },
  lbegin() { if (L.door !== 'mind') { const w = concern(L.text || ''); if (w && w !== 'soft') { L = { pause: w }; live(); return; } if (!L.clear) throw new Error('Pick how today feels.'); return sendLive('draft', { door: L.door, text: L.text || '', clear: L.clear, since: L.since }); } if (!L.kind) throw new Error('Pick what this is, mostly.'); if (!L.clear) throw new Error('Pick how clear it is.'); return sendLive('draft', { text: L.text, kind: L.kind, clear: L.clear }); },
  lhow: (e) => sendLive('checkin', { how: e.dataset.v }),
  ltap(e) { const v = e.dataset.v, a = (L.answer || '').trim(); if (v === 'clearer' && !me.open.picks && me.open.door === 'mind' && a.split(/\s+/).length < 3) throw new Error('Write a few words first.'); hop('.pip', v === 'notme' ? 'no' : 'hop'); ping({ clearer: 5, same: 3 }[v] ?? 1); return sendLive('ask', { text: a, feel: v, n: me.open.n }); },
  lstop: () => sendLive('stop', {}), lways(e) { L.share = e.dataset.v; live(); }, ltopic(e) { L.topic = L.topic === e.dataset.v ? null : e.dataset.v; live(); },
  lfinish() { if (!L.clear) throw new Error('Pick how clear it is.'); if (!L.share) throw new Error('Choose what to share first.'); if (L.clear >= 4) burst(40); return sendLive('finish', { clear: L.clear, share: L.share, topic: L.topic, reach: Boolean(L.reach) }); },
};
async function run(e) { if (busy) return; busy = true; try { await acts[e.dataset.a](e); } catch (x) { if (x.status === 423) { L = {}; me = await api('me').catch(() => me); live(); } toast(x.message); } finally { busy = false; saveDraft(); } }
app.addEventListener('click', (e) => {
  const h = e.target.closest('[data-hop]'); if (h) { hop(`.${['crane', 'them', 'pip'].find((c) => h.classList.contains(c))}`); ping(h.classList.contains('crane') ? 1 : h.classList.contains('pip') ? 6 : 3); return; }
  const b = e.target.closest('button[data-a]'); if (b) { run(b); return; }
  const air = e.target.closest('.air'); if (air && !e.target.closest('.bubble')) { paint?.drop(e.clientX, e.clientY, .8); ping(2); }
});
app.addEventListener('submit', (e) => { e.preventDefault(); run(e.target); });
app.addEventListener('input', (e) => { const { l } = e.target.dataset; if (l) L[l] = e.target.value; saveDraft(); });
$('#snd').onclick = (e) => { const on = toggleSound(); e.target.textContent = on ? 'Sound on' : 'Sound off'; e.target.setAttribute('aria-pressed', on); };

// ---------- pages ----------
async function route() {
  const h = location.hash.slice(1) || 'home', s = STORIES.find((x) => x.id === h); me = null; clearInterval(typing); stopFx(); stopPaint(); clearTimeout(show?.t);
  const tab = h === 'why' ? 'why' : h === 'examples' || s ? 'examples' : 'home';
  document.querySelectorAll('nav a').forEach((a) => (a.hash === `#${tab}` ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  window.scrollTo(0, 0);
  const goHome = () => home(h);
  G = null; if (h !== 'try') solo.now = null; if (s) startTale(s); else if (h === 'why') app.innerHTML = why();
  else if (h === 'try') { solo.open(); okay = false; L = {}; me = await api('me'); app.innerHTML = ''; live(); }
  else if (/^[kp]-/.test(h) && !website) { token = h.slice(2); okay = false; L = box.get(`pip:draft:${token}`, 'sessionStorage') || {}; try { me = await api('me'); if (!me.claim) keep(); app.innerHTML = ''; live(); } catch (e) { goHome(); toast(h.startsWith('p-') && e.status === 401 ? 'This device can’t open that side. It only opens where its owner opened it.' : e.message); } } else goHome();
}
addEventListener('hashchange', route);
route();
