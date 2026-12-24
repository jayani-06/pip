// Paints the eight ink landscapes, pixel by pixel. art/landscape.py saves them for the site, so nobody waits for the paint to dry.
// One column per landscape: sky above, sky below, ink, water, sun or moon.
const PALETTE = [
  ['#efd3bb', '#fbeedb', '#52657a', '#dbe8e2', '#d2432f'], ['#26335a', '#8c9bbd', '#18213f', '#62749f', '#fdf1cd'], ['#bfe0d6', '#faf0dc', '#2f665f', '#bfe0d8', '#ee9a80'],
  ['#33295a', '#ad94bd', '#21173d', '#7a699b', '#ffe6bd'], ['#cbd9da', '#f4f0e5', '#3f5355', '#d9e3df', '#e8b96d'], ['#f0b06f', '#fde6c6', '#83402d', '#f0cfa6', '#cf3a24'],
  ['#b99fd2', '#fbcdbb', '#4d3568', '#d8bcd6', '#f07c5a'], ['#f6e6cf', '#fbf3e4', '#6b6374', '#eee6d6', '#d2432f']];
const LANDS = 8, rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function seeded(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); }, mix = (a, b, t) => a + (b - a) * t;
let table = null;
const nz = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const p = (a, b) => table[((b & 255) << 8) | (a & 255)]; return mix(mix(p(i, j), p(i + 1, j), f), mix(p(i, j + 1), p(i + 1, j + 1), f), g); };
const fb = (x, y) => { let a = .5, s = 0; for (let i = 0; i < 4; i++) { s += a * nz(x, y); x = x * 2.03 + 17.7; y = y * 2.03 + 17.7; a *= .5; } return s / .94; };
/** Paints one landscape a few rows at a time, so the page never freezes. Slightly wider than the land, so neighbours blend. */
function tile(land, Z, H) {
  if (!table) { const r = seeded(7); table = Float32Array.from({ length: 65536 }, () => r()); }
  const over = 0, w = Math.ceil((Z + over * 2) * H), cv = document.createElement('canvas'); cv.width = w; cv.height = H; const x2 = cv.getContext('2d'), row = x2.createImageData(w, 1), pal = PALETTE.map((c) => c.map((h) => rgb(h).map((v) => v / 255))), W = .3; let py = 0;
  const at = (x, k, c) => { const q = clamp(x / Z - .5, 0, LANDS - 1), i = Math.min(LANDS - 2, Math.floor(q)), t = q - i; return mix(pal[i][k][c], pal[i + 1][k][c], t); };
  return { cv, over, done: false, step(ms) {
    const until = performance.now() + ms; while (py < H && performance.now() < until) {
      const uy = 1 - (py + .5) / H; for (let px = 0; px < w; px++) {
        const x = land * Z - over + px / H, bl = fb(x * 5, uy * 5), y = uy + (bl - .5) * .016, cl = fb(x * 1.1, y * 3.2), C = [0, 1, 2], lo = C.map((c) => at(x, 1, c)), ink = C.map((c) => at(x, 2, c)), su = C.map((c) => at(x, 4, c)), k = smooth(.42, 1.08, y + (cl - .5) * .55); let c = C.map((i) => mix(lo[i], at(x, 0, i), k));
        const sx = (Math.floor(x / Z) + .7) * Z, d = Math.hypot(x - sx, y - .76) - .082 + (fb(x * 13, uy * 13) - .5) * .016, halo = Math.exp(-Math.max(d, 0) * 13) * .27, disc = smooth(.005, -.004, d) * (.86 + .14 * cl), rim = 1 - .16 * Math.exp(-Math.abs(d) * 110); c = c.map((v, i) => mix(mix(v, su[i], halo), su[i] * rim, disc));
        if (y > W) for (let i = 0; i < 4; i++) { const f = i / 3, qx = x * mix(.75, 1, f) + i * 13.7, r = 1 - Math.abs(2 * fb(qx * mix(1.05, 1.9, f), i * 7) - 1), h = W + mix(.13, -.01, f) + r ** 2.2 * mix(.44, .17, f) - .06, dd = h - y; if (dd <= 0) continue;
          const tx = fb(qx * 7 + y * 5, y * 24), a = (.24 + .52 * f) * Math.exp(-dd * mix(4.5, 8, f)) * (.55 + .95 * tx), st = smooth(.56, .7, fb(qx * 26 - dd * 34, dd * 7 + i)) * Math.exp(-dd * 7.5) * (.2 + .34 * f), ed = Math.exp(-dd * 120) * (.18 + .4 * nz(qx * 30, 3)), m = clamp(a + st + ed, 0, .94) * smooth(0, .005, dd), g = mix(1.35, .82, f); c = c.map((v, j) => mix(v, ink[j] * g, m)); }
        const mist = smooth(.12, 0, Math.abs(y - W - .012 + (cl - .5) * .05)) * .72; c = c.map((v, i) => mix(v, mix(lo[i], 1, .35), mist));
        if (y < W) { const q = W - y, l = fb(x * 2.4 + 2, q * 78), wk = smooth(0, .13, q + (cl - .5) * .06), s1 = smooth(.62, .72, l) * .3 * smooth(0, .05, q), s2 = smooth(.36, .28, l) * .55, gl = smooth(.1, 0, Math.abs(x - sx + (l - .5) * .16)) * smooth(.45, .62, l) * Math.exp(-q * 5) * .75; c = C.map((i) => mix(mix(mix(mix(lo[i], at(x, 3, i), wk), ink[i], s1), 1, s2), su[i], gl)); }
        const gr = 1.03 - .085 * (nz(px * 1.7, py * 1.7) * .5 + nz(px * .22, py * 2) * .5), o = px * 4; for (let i = 0; i < 3; i++) row.data[o + i] = c[i] * gr * 255; row.data[o + 3] = 255;
      } x2.putImageData(row, 0, py); py += 1; } this.done = py >= H; return this.done; } };
}
window.paintLand = (i, H) => { const q = tile(i, 1.6, H); q.step(1e9); return q.cv.toDataURL('image/webp', .84); };
