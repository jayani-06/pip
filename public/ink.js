// The painting: a finished ink landscape, with moving water, rain, ink drops and the painted plants on top.
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const LANDS = 8, dark = (i) => i === 1 || i === 3;
const SEA = .7, PAPER = '248,241,228', pics = []; // SEA: how far down each landscape the water starts
const land = (i) => { pics[i] ??= Object.assign(new Image(), { src: `art/land-${i}.webp` }); return pics[i].complete && pics[i].naturalWidth ? pics[i] : null; };
/** Paints a landscape on a canvas. water: share of the height below the shore. clear: 0 is a storm. dawn: 1 is the next landscape. */
export function wash(cv, now = {}) {
  const x = cv.getContext('2d'), S = { land: 0, clear: 1, water: .5, dawn: 0, ground: 0, focus: .5, ...now }, to = {}, drops = [], r = seeded(11), many = (n) => Array.from({ length: n }, () => [r(), r(), .5 + r()]), blots = many(16), rain = many(60), waves = many(16);
  land(S.land); let raf = 0, last = 0, t = 0, front = still ? 9 : -.2, dead = false;
  const soft = (X, Y, R, c, a) => { const g = x.createRadialGradient(X, Y, 0, X, Y, R); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(.6, `rgba(${c},${a * .85})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(X - R, Y - R, R * 2, R * 2); };
  const draw = (ms) => {
    if (dead) return; raf = requestAnimationFrame(draw); const calm = front >= 1.4 && S.clear >= 1 && !drops.length && !Object.keys(to).length && !(S.frame && t < 6); if (document.hidden || (calm && ms - last < 60)) return; // still water needs few frames
    const gap = last ? (ms - last) / 1000 : .016, dt = Math.min(.25, gap); last = ms; t += still ? 0 : dt; S.frame?.(dt);
    for (const k of Object.keys(to)) { const d = to[k].v - S[k]; S[k] += d * Math.min(1, dt * to[k].s); if (Math.abs(d) < .001) { S[k] = to[k].v; delete to[k]; } }
    const w = Math.round(cv.clientWidth), h = Math.round(cv.clientHeight); if (!w || !h) return; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    x.fillStyle = `rgb(${PAPER})`; x.fillRect(0, 0, w, h); const shore = (1 - S.water) * h, H = Math.max(shore / SEA, w / 1.6, S.ground ? 0 : (h - shore) / (1 - SEA)), W = H * 1.6, X0 = (w - W) * S.focus, a = land(S.land), b = S.dawn > 0 && land((S.land + 1) % LANDS);
    if (!a) return; if (front < 2) front += Math.min(1.5, gap) * 1.1;
    x.drawImage(a, X0, shore - SEA * H, W, H); if (b) { x.globalAlpha = S.dawn; x.drawImage(b, X0, shore - SEA * H, W, H); x.globalAlpha = 1; }
    x.lineCap = 'round'; for (const [p, q, v] of waves) { const len = w * .07 * v, Y = shore + 8 + q * q * (h - shore) * .8, X = ((p + t * .008 * v) % 1.2 - .1) * w; x.strokeStyle = `rgba(255,253,244,${.2 + .16 * Math.sin(t * .8 + p * 40)})`; x.lineWidth = 1 + q * 3; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + len / 2, Y - 2, X + len, Y); x.stroke(); }
    if (S.clear < 1) { const k = 1 - S.clear; x.globalCompositeOperation = 'multiply'; x.fillStyle = `rgba(118,126,166,${k * .92})`; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over'; x.strokeStyle = `rgba(230,236,255,${k * .26})`; x.lineWidth = 1.4; x.beginPath(); for (const [p, q, v] of rain) { const Y = ((q + t * v * 1.5) % 1.15 - .1) * h, X = p * w * 1.15 - Y * .12; x.moveTo(X, Y); x.lineTo(X - h * .011, Y + h * .085); } x.stroke(); }
    if (S.ground) { const y0 = shore + h * .025, g = x.createLinearGradient(0, y0, 0, y0 + h * .1); g.addColorStop(0, 'rgba(251,246,234,0)'); g.addColorStop(1, 'rgba(251,246,234,1)'); x.fillStyle = g; x.fillRect(0, y0, w, h - y0); }
    for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; d[2] += dt; if (d[2] > 6) { drops.splice(i, 1); continue; } const R = h * .17 * (1 - Math.exp(-d[2] * 1.5)) * d[3] + 1, k = Math.exp(-d[2] * .55), g = x.createRadialGradient(d[0], d[1], R * .1, d[0], d[1], R); g.addColorStop(0, `rgba(74,58,96,${k * .3})`); g.addColorStop(.82, `rgba(74,58,96,${k * .38})`); g.addColorStop(.93, `rgba(74,58,96,${k * .55})`); g.addColorStop(1, 'rgba(74,58,96,0)'); x.fillStyle = g; x.beginPath(); for (let j = 0; j <= 40; j++) { const an = j / 40 * 6.283, q = R * (.86 + .14 * Math.sin(an * 3 + d[0]) * Math.sin(an * 5 + d[1])); x.lineTo(d[0] + Math.cos(an) * q, d[1] + Math.sin(an) * q); } x.fill(); }
    if (front < 1.4) { const F = front * w; x.fillStyle = `rgb(${PAPER})`; x.fillRect(F + h * .1, 0, w, h); for (const [p, q, v] of blots) soft(F + p * h * .3, q * h, h * .2 * v, PAPER, 1); }
  };
  raf = requestAnimationFrame(draw);
  return { S, ease(k, v, s = 1.2) { if (still) S[k] = v; else to[k] = { v, s }; }, drop(px, py, size = 1) { if (still) return; const b = cv.getBoundingClientRect(); drops.push([px - b.left, py - b.top, 0, size]); if (drops.length > 8) drops.shift(); }, stop() { dead = true; cancelAnimationFrame(raf); } };
}

// ---------- what grows on the banks ----------
export function seeded(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const SHAPES = [['p', .51], ['t', .815], ['l', 1.85]], held = {};
/** The painted plants (or bridge) of landscape i. They grow in from both banks. Call step(dt) until it returns true. */
export function plants(i, w, h) {
  const near = SHAPES.reduce((a, b) => Math.abs(Math.log(b[1] * h / w)) < Math.abs(Math.log(a[1] * h / w)) ? b : a)[0], src = `art/grow-${i}-${near}.webp?v=2`, pic = held[src] ??= Object.assign(new Image(), { src });
  const cv = document.createElement('canvas'), d = Math.min(devicePixelRatio || 1, 1.6), W = cv.width = Math.round(w * d), H = cv.height = Math.round(h * d), x = cv.getContext('2d'), r = seeded(i + 5), far = Math.hypot(W * .5, H) * 1.12, LAST = 2.6; let t = 0, done = false, fit = null; const mask = document.createElement('canvas'), z8 = 1 / 8, y8 = mask.getContext('2d'); mask.width = Math.ceil(W * z8); mask.height = Math.ceil(H * z8); // the wet patches are soft, so a small copy is enough
  // On a very wide screen the two banks move apart instead of stretching.
  const fitted = () => { const f = document.createElement('canvas'), y = f.getContext('2d'), m = pic.naturalWidth / 2, n = pic.naturalHeight, half = Math.min(W, H * m * 2 / n * 1.6) / 2; f.width = W; f.height = H; y.drawImage(pic, 0, 0, m, n, 0, 0, half, H); y.drawImage(pic, m, 0, m, n, W - half, 0, half, H); return f; };
  cv.style.cssText = `width:${w}px;height:${h}px`; if (i !== 6) cv.className = 'sway'; // a bridge does not move in the wind
  const spots = Array.from({ length: 90 }, () => { const side = r() < .5 ? 0 : 1, a = r() * 1.57, k = Math.sqrt(r()); return [side ? W - Math.cos(a) * k * far : Math.cos(a) * k * far, H - Math.sin(a) * k * far, k, .11 + r() * .09]; });
  return { cv, step(dt) {
    if (done) return true; if (!pic.complete || !pic.naturalWidth) return false; t += still ? LAST : Math.min(dt, .5);
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, W, H); done = t >= LAST;
    if (!done) { // wet patches spread outward from each bank, and the picture shows where they have reached
      y8.setTransform(z8, 0, 0, z8, 0, 0); y8.clearRect(0, 0, W, H);
      for (const [X, Y, k, z] of spots) { const g = Math.max(0, Math.min(1, (t - k * 1.7) / .8)), R = far * z * 1.5 * (1 - (1 - g) ** 2); if (R < 1) continue; const c = y8.createRadialGradient(X, Y, 0, X, Y, R); c.addColorStop(0, 'rgba(0,0,0,1)'); c.addColorStop(.6, 'rgba(0,0,0,.9)'); c.addColorStop(1, 'rgba(0,0,0,0)'); y8.fillStyle = c; y8.fillRect(X - R, Y - R, R * 2, R * 2); }
      const e = Math.max(0, (t - 1.9) / .7); if (e) { y8.fillStyle = `rgba(0,0,0,${e})`; y8.fillRect(0, 0, W, H); } x.drawImage(mask, 0, 0, W, H); x.globalCompositeOperation = 'source-in'; }
    x.drawImage(fit ??= fitted(), 0, 0); return done; } };
}
