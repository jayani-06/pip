// The thread above their head: a ball of loops when they're stuck, a lotus drawn in one line when it comes clear.
const N = 360, mix = (a, b, u) => a + (b - a) * u;
const PETALS = [[14, 52, 20, 80, 18, 34], [31, 25, 26, 62, 42, 34], [60, 9, 42, 48, 78, 48], [89, 25, 78, 34, 94, 62], [106, 52, 102, 34, 100, 80]]; // tip, then the bend on the way up and on the way down
const lotusAt = (u) => { const q = Math.min(4.9999, u * 5), [tx, ty, ax, ay, bx, by] = PETALS[Math.floor(q)], v = (q % 1) * 2, up = v < 1, w = up ? v : v - 1, [x0, y0, cx, cy, x1, y1] = up ? [60, 84, ax, ay, tx, ty] : [tx, ty, bx, by, 60, 84]; return [mix(mix(x0, cx, w), mix(cx, x1, w), w), mix(mix(y0, cy, w), mix(cy, y1, w), w)]; };
const ballAt = (u) => { const a = u * Math.PI * 2 * 9, tilt = u * Math.PI * 3.1, R1 = 33 + 5 * Math.sin(u * 19), R2 = 13 + 9 * Math.sin(u * 11 + 1), x = Math.cos(a) * R1, y = Math.sin(a) * R2; return [60 + x * Math.cos(tilt) - y * Math.sin(tilt), 48 + (x * Math.sin(tilt) + y * Math.cos(tilt)) * .92]; };
export const knotAt = (k) => Array.from({ length: N }, (_, i) => { const u = i / (N - 1), a = ballAt(u), b = lotusAt(u); return [mix(b[0], a[0], k), mix(b[1], a[1], k)]; });
export const line = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
