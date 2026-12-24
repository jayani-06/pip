// Home: one long handscroll. Eight landscapes, six knots, one red thread. It paints itself as it is unrolled.
import { wash, sheet, grow, LANDS, dark } from './ink.js';
import { knotAt, line } from './thread.js';
const still = matchMedia('(prefers-reduced-motion:reduce)').matches, PLACE = [[36, 12], [9, 13], [9, 11], [27, 12], [34, 15], [33, 40], [32, 13], [12, 14]];

export function handscroll(root, { friends, title, end, at = 0, moved = () => {} }) {
  const face = (f, i) => `<section class="land ${dark(i) ? 'dark' : ''}" data-i="${i}" style="--x:${PLACE[i][0]}%;--y:${PLACE[i][1]}%"><div class="verse"><p class="line">${f.done ? 'I worked it out.' : f.line}</p><p class="who-is">${f.name} <span>${f.tag}</span></p><a class="ribbon" href="#${f.id}">${f.done ? `Visit ${f.name} again` : `Untie ${f.name}’s knot`}</a></div><img class="friend-pic ${f.done ? 'glad' : ''}" src="art/${f.kind}.webp" alt=""></section>`;
  root.innerHTML = `<div class="hand"><canvas class="wash" aria-hidden="true"></canvas><canvas class="ink" aria-hidden="true"></canvas><div class="hold" tabindex="0" role="region" aria-label="A painted scroll. Use the arrow keys to unroll it."><div class="world"><section class="land" data-i="0" style="--x:${PLACE[0][0]}%;--y:${PLACE[0][1]}%"><div class="verse title">${title}</div><img class="crane-pic" src="art/crane.webp" alt=""></section>${friends.map((f, i) => face(f, i + 1)).join('')}<section class="land" data-i="7" style="--x:${PLACE[7][0]}%;--y:${PLACE[7][1]}%"><div class="verse end">${end}</div><img class="perch" src="art/pip-perch.webp" alt=""></section></div></div><span class="flyer" aria-hidden="true"><img src="art/pip-fly.webp" alt=""><img src="art/pip-fly2.webp" alt=""></span><nav class="map" aria-label="Places on the scroll">${['Start', ...friends.map((f) => f.name), 'End'].map((n, i) => `<button data-go="${i}" class="${friends[i - 1]?.done ? 'open' : ''}"><span>${n}</span></button>`).join('')}</nav></div>`;
  const $ = (q) => root.querySelector(q), hand = $('.hand'), hold = $('.hold'), world = $('.world'), ink = $('.ink'), x = ink.getContext('2d'), flyer = $('.flyer'), lands = [...root.querySelectorAll('.land')], map = [...root.querySelectorAll('.map button')];
  let W = 0, H = 0, L = 0, d = 1, target = 0, driving = false, front = 0, time = 0, sheets = [], px = .4, py = .3, mouse = null, dead = false, raf = 0, here = -1; const pip = [0, 0];
  const lens = { cam: 0, land: 1.6, front: 0, water: .3 }, paint = wash($('.wash'), lens); if (!paint) hand.classList.add('flat');
  function size() {
    const keep = L ? hold.scrollLeft / L : at; W = hand.clientWidth; H = hand.clientHeight; L = Math.round(Math.max(W * (W < 700 ? 1 : .94), H * (W < 700 ? 0 : 1.12))); d = Math.min(devicePixelRatio || 1, 2); ink.width = W * d; ink.height = H * d; world.style.width = `${L * LANDS}px`; hand.style.setProperty('--L', `${L}px`); hand.style.setProperty('--H', `${H}px`);
    sheets = Array(LANDS).fill(null); target = keep * L; hold.scrollLeft = target; if (!front) front = still ? 99 : target / H - .25;
  }
  // The thread runs from the crane to the end of the scroll, through every knot.
  const spot = (i) => (i === 0 ? [L * .2, H * .60] : i === 7 ? [L * 7 + (W < 700 ? L * .5 : L * .66), H * (W < 700 ? .8 : .86)] : [L * (i + (W < 700 ? .66 : .69)), H * (W < 700 ? .55 : .5)]);
  const wind = (X) => Math.sin(X * .006 + time * .7) * H * .012 + Math.sin(X * .0023 - time * .4) * H * .02;
  function thread(from, to) {
    for (const [w, c] of [[5.6, 'rgba(52,24,44,.8)'], [3.2, '#e2557f']]) { x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round';
      for (let i = 0; i < 7; i++) { const [ax, ay] = spot(i), [bx, by] = spot(i + 1); if (bx < from || ax > to) continue; const r0 = i ? 6 : 0, r1 = i < 6 ? 6 : 0; x.beginPath(); let first = true; for (let X = Math.max(ax + r0, from - 20); X <= Math.min(bx - r1, to + 20, front * H - H * .1); X += 9) { const u = (X - ax) / (bx - ax), y = ay + (by - ay) * u + H * .23 * 4 * u * (1 - u) + wind(X) * Math.sin(u * Math.PI); first ? x.moveTo(X - from, y) : x.lineTo(X - from, y); first = false; } x.stroke(); }
      for (let i = 1; i < 7; i++) { const [kx, ky] = spot(i); if (kx < from - 200 || kx > to + 200 || front * H < kx) continue; const s = H * .00175, sway = Math.sin(time * 1.6 + i) * .06; x.save(); x.translate(kx - from, ky); x.rotate(sway); x.scale(s, s); x.translate(-60, -48); x.lineWidth = w / s * .86; const p = friends[i - 1].done ? LOTUS : BALL; x.stroke(p); x.restore(); } }
  }
  const BALL = new Path2D(line(knotAt(1))), LOTUS = new Path2D(line(knotAt(0)));
  function frame(dt) {
    if (dead) return; time += still ? 0 : dt; if (driving) { const s = hold.scrollLeft, n = s + (target - s) * (still ? 1 : Math.min(1, dt * 7)); hold.scrollLeft = n; if (Math.abs(target - n) < 1.2) driving = false; }
    const from = hold.scrollLeft, goal = (from + W) / H + .5; if (front < goal) front += Math.min(goal - front, dt * (.75 + (goal - front) * .9)); Object.assign(paint ? paint.S : lens, { cam: from / H, land: L / H, front });
    x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H);
    for (let i = 0; i < LANDS; i++) { const X = i * L - from; if (X > W * 1.2 || X + L * 1.2 < 0) continue; if (front > (i + .08) * L / H) { if (!sheets[i]) { const g = grow(i, L, H); if (W < 700) for (const s of g) if ((s.dot || s.pts[1])[1] < H * .4) s.a *= .34; sheets[i] = sheet(L, H, g, 1.5, L * .12); } sheets[i].step(dt); x.drawImage(sheets[i].cv, X - L * .12, 0, L * 1.24, H); } if (front > (i + .3) * L / H) lands[i].classList.add('in'); }
    thread(from, from + W);
    const near = Math.max(0, Math.min(7, Math.round((from + W * .5) / L - .5))); if (near !== here) { here = near; map.forEach((b, i) => (i === near ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'))); hand.classList.toggle('night', dark(near)); hand.classList.toggle('landed', near === 7); sheets = sheets.map((s, i) => (Math.abs(i - near) > 2 ? null : s)); moved(from / L); }
    const [kx, ky] = spot(near), idle = near === 0 ? [W * .8, H * (W < 700 ? .56 : .5)] : near === 7 ? [W * .6, H * .7] : [Math.min(W * .92, kx - from + (W < 700 ? W * .2 : 105)), ky - H * .1], tx = mouse ? mouse[0] + 62 : idle[0], ty = mouse ? mouse[1] - 46 : idle[1]; px += (tx - px) * Math.min(1, dt * 2.2); py += (ty - py) * Math.min(1, dt * 2.2); const lean = Math.max(-18, Math.min(18, (tx - px) * .06)); flyer.style.transform = `translate(${px}px,${py + Math.sin(time * 2.4) * 9}px) translate(-50%,-50%) rotate(${lean}deg)`;
  }
  if (paint) paint.S.frame = frame; else { let last = performance.now(); const go = (ms) => { if (dead) return; raf = requestAnimationFrame(go); frame(Math.min(.06, (ms - last) / 1000)); last = ms; }; raf = requestAnimationFrame(go); }
  const go = (v) => { target = Math.max(0, Math.min(L * LANDS - W, v)); driving = true; hand.classList.add('used'); };
  hold.addEventListener('wheel', (e) => { if (e.ctrlKey) return; e.preventDefault(); go((driving ? target : hold.scrollLeft) + (Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * (e.deltaMode ? 32 : 1) * 1.25); }, { passive: false });
  hold.addEventListener('scroll', () => { if (!driving) { target = hold.scrollLeft; if (target > 8) hand.classList.add('used'); } }, { passive: true });
  hold.addEventListener('keydown', (e) => { const k = { ArrowRight: .35, ArrowDown: .35, ArrowLeft: -.35, ArrowUp: -.35, PageDown: 1, PageUp: -1, ' ': 1 }[e.key]; if (e.target !== hold) return; if (k) { e.preventDefault(); go((driving ? target : hold.scrollLeft) + k * L); } else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); go(e.key === 'Home' ? 0 : L * LANDS); } });
  let grab = null; hold.addEventListener('pointerdown', (e) => { if (e.target.closest('a,button')) return; paint?.drop(e.clientX, e.clientY); grab = [e.clientX, e.clientY, hold.scrollLeft, e.pointerType]; });
  addEventListener('pointermove', move); addEventListener('pointerup', drop); addEventListener('pointercancel', drop); addEventListener('resize', size);
  function move(e) { const b = hand.getBoundingClientRect(); if (e.pointerType === 'mouse') mouse = [e.clientX - b.left, e.clientY - b.top]; if (!grab) return; const dx = e.clientX - grab[0], dy = e.clientY - grab[1]; if (grab[3] === 'mouse') { hand.classList.add('held'); go(grab[2] - dx * 1.3); } else if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) go(grab[2] - dy * 1.6); }
  function drop() { grab = null; hand.classList.remove('held'); }
  $('.map').addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) go(Number(b.dataset.go) * L + (L - W) / 2); });
  size(); px = W * .5; py = H * .3;
  return { paint, go: (i) => go(i * L), stop() { dead = true; cancelAnimationFrame(raf); paint?.stop(); removeEventListener('pointermove', move); removeEventListener('pointerup', drop); removeEventListener('pointercancel', drop); removeEventListener('resize', size); } };
}
