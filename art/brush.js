// Ink and wash brushes for canvas. Everything is seeded, so a painting comes out the same every time.
const TAU = Math.PI * 2;
let seed = 7;
const R = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const reseed = (s) => { seed = s; };
const lerp = (a, b, k) => a + (b - a) * k;
const INK = '58,52,78';
function noise1(s) { const p = Array.from({ length: 64 }, R); return (x) => { x *= s; const i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f); return lerp(p[i & 63], p[(i + 1) & 63], k); }; }
function spline(p, step = 3, closed = false) {
  const o = [], n = p.length, g = (i) => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)], m = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let j = 0; j < m; j++) { const t = j / m, t2 = t * t, t3 = t2 * t; o.push([0, 1].map((k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3))); }
  }
  if (!closed) o.push(p[n - 1]); return o;
}
// One stroke of a loaded brush: swells, thins, and goes dry where dry > 0.
function brush(X, pts, { w = 8, c = INK, a = .92, dry = 0, tin = .12, tout = .3, closed = false, wob = .35 } = {}) {
  const s = spline(pts, 2.5, closed); if (closed) s.push(s[0]);
  const n = s.length, nz = noise1(.03), nw = noise1(.09), W = (i) => { const t = i / n; let k = lerp(1 - wob, 1 + wob * .6, nz(i)) * (1 - .12 * nw(i)); if (!closed) k *= Math.min(1, .12 + t / tin) * Math.min(1, .06 + (1 - t) / tout); return w * .5 * k; };
  const nrm = s.map((p, i) => { const q = s[Math.min(n - 1, i + 1)], r = s[Math.max(0, i - 1)], d = Math.hypot(q[0] - r[0], q[1] - r[1]) || 1; return [-(q[1] - r[1]) / d, (q[0] - r[0]) / d]; });
  X.save(); X.lineCap = 'round'; X.lineJoin = 'round';
  if (dry < .5) { X.fillStyle = `rgba(${c},${a * (1 - dry)})`; X.beginPath(); s.forEach((p, i) => X.lineTo(p[0] + nrm[i][0] * W(i), p[1] + nrm[i][1] * W(i))); for (let i = n - 1; i >= 0; i--) X.lineTo(s[i][0] - nrm[i][0] * W(i), s[i][1] - nrm[i][1] * W(i)); X.fill('nonzero'); }
  const hairs = Math.max(3, Math.round(w * (dry ? 1.1 : .5)));
  for (let h = 0; h < hairs; h++) {
    const o = hairs === 1 ? 0 : (h / (hairs - 1)) * 2 - 1, nb = noise1(.035), al = a * (.35 + R() * .65); X.strokeStyle = `rgba(${c},${al * (dry ? .8 : .5)})`; X.lineWidth = Math.max(.7, w / hairs * 1.1); X.beginPath(); let on = false;
    for (let i = 0; i < n; i++) { const t = i / n, ok = nb(i) > dry * (.35 + t * .75) * (.6 + Math.abs(o) * .5), x = s[i][0] + nrm[i][0] * W(i) * o, y = s[i][1] + nrm[i][1] * W(i) * o; if (ok) { on ? X.lineTo(x, y) : X.moveTo(x, y); } on = ok; } X.stroke();
  }
  X.restore();
}
const path = (X, pts) => { X.beginPath(); spline(pts, 4, true).forEach((p) => X.lineTo(p[0], p[1])); X.closePath(); };
// Watercolour: many thin, slightly different copies of a shape, darker at the edge.
function wash(X, pts, c, { a = .5, layers = 22, spread = 9, edge = .25, solid = false } = {}) {
  const s = spline(pts, 14, true); X.save();
  for (let l = 0; l < layers; l++) { const n1 = noise1(.35), n2 = noise1(.12); X.fillStyle = `rgba(${c},${1 - Math.pow(1 - a, 1 / layers * 1.4)})`; X.beginPath(); s.forEach((p, i) => { const q = s[(i + 1) % s.length], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, k = ((n1(i) - .5) * 1.1 + (n2(i) - .5) * 1.4) * spread; X.lineTo(p[0] - (q[1] - p[1]) / d * k, p[1] + (q[0] - p[0]) / d * k); }); X.closePath(); X.fill(); }
  if (edge) { X.strokeStyle = `rgba(${c},${a * edge})`; X.lineWidth = 2.2; X.beginPath(); s.forEach((p) => X.lineTo(p[0], p[1])); X.closePath(); X.stroke(); }
  X.restore();
}
const fill = (X, pts, col) => { path(X, pts); X.fillStyle = col; X.fill(); };
const clip = (X, pts, fn) => { X.save(); path(X, pts); X.clip(); fn(); X.restore(); };
const ell = (x, y, rx, ry, rot = 0, n = 12) => Array.from({ length: n }, (_, i) => { const t = i / n * TAU, a = Math.cos(t) * rx, b = Math.sin(t) * ry; return [x + a * Math.cos(rot) - b * Math.sin(rot), y + a * Math.sin(rot) + b * Math.cos(rot)]; });
let BLINK = false;
function eye(X, x, y, r, closed) {
  if (BLINK && !closed) closed = 'shut';
  if (closed) { const d = closed === 'smile' ? -1 : 1; brush(X, [[x - r, y - d * r * .1], [x, y + d * r * .8], [x + r, y - d * r * .1]], { w: r * .5, tin: .2, tout: .2, wob: .1 }); return; }
  fill(X, ell(x, y, r * .92, r * 1.08), `rgb(${INK})`); X.fillStyle = '#fffaf0'; X.beginPath(); X.arc(x + r * .3, y - r * .4, r * .36, 0, TAU); X.arc(x - r * .3, y + r * .38, r * .16, 0, TAU); X.fill();
}
function blush(X, x, y, r) { const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(226,96,88,.6)'); g.addColorStop(.5, 'rgba(226,96,88,.36)'); g.addColorStop(1, 'rgba(226,96,88,0)'); X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); }
const PAPER = '#fbf5e8';
