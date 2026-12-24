// Petals, fireflies, ripples and a soft sound. Everything rests when the page is hidden or motion is reduced.
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
let raf = 0, cv = null, X = null, bits = [], rings = [], night = false, last = 0;
const rnd = (a, b) => a + Math.random() * (b - a);
const petal = (y = -20) => ({ x: rnd(0, cv.clientWidth), y, r: rnd(5, 10), v: rnd(12, 26), a: rnd(0, 6), s: rnd(.4, 1.1), c: ['#eda6bf', '#f4c3d2', '#f7d9c9'][Math.floor(rnd(0, 3))] });
const fly = () => ({ x: rnd(0, cv.clientWidth), y: rnd(cv.clientHeight * .25, cv.clientHeight), a: rnd(0, 6), s: rnd(.3, .9), f: true });
export function startFx(el, sky) {
  stopFx(); cv = el; if (still || !cv) return; X = cv.getContext('2d'); night = sky === 'night'; rings = [];
  bits = Array.from({ length: night ? 26 : 13 }, () => (night ? fly() : petal(rnd(0, cv.clientHeight)))); last = performance.now(); raf = requestAnimationFrame(tick);
}
export function stopFx() { cancelAnimationFrame(raf); raf = 0; }
export function ripple(x, y) { if (cv && !still) for (let i = 0; i < 3; i++) rings.push({ x, y, t: -i * .28 }); }
export function burst(n) { if (!cv || still || !raf) return; for (let i = 0; i < n; i++) bits.push({ ...petal(), x: cv.clientWidth * rnd(.3, .7), y: cv.clientHeight * rnd(.35, .6), vx: rnd(-150, 150), vy: rnd(-230, -60), once: true }); }
function tick(now) {
  raf = requestAnimationFrame(tick); const dt = Math.min(.05, (now - last) / 1000); last = now; if (document.hidden) return;
  const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
  if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
  X.setTransform(d, 0, 0, d, 0, 0); X.clearRect(0, 0, w, h);
  bits = bits.filter((b) => !(b.once && b.y > h + 20));
  for (const b of bits) {
    b.a += dt * b.s;
    if (b.f) { b.x += Math.cos(b.a * 1.3) * 9 * dt; b.y += Math.sin(b.a) * 9 * dt; const g = .35 + .65 * Math.max(0, Math.sin(b.a * 2.2)); X.fillStyle = `rgba(255,240,180,${g * .25})`; X.beginPath(); X.arc(b.x, b.y, 9, 0, 7); X.fill(); X.fillStyle = `rgba(255,248,214,${g})`; X.beginPath(); X.arc(b.x, b.y, 2.4, 0, 7); X.fill(); continue; }
    if (b.vx !== undefined) { b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= .985; b.vy += 90 * dt; if (b.vy > 40) b.vy = 40; }
    else { b.y += b.v * dt; b.x += Math.sin(b.a) * 16 * dt + 7 * dt; if (b.y > h + 14 || b.x > w + 20) Object.assign(b, petal()); }
    X.save(); X.translate(b.x, b.y); X.rotate(b.a); X.scale(1, .55 + .4 * Math.sin(b.a * 1.7)); X.fillStyle = b.c; X.globalAlpha = .88; X.beginPath(); X.moveTo(0, -b.r); X.quadraticCurveTo(b.r, -b.r * .3, 0, b.r); X.quadraticCurveTo(-b.r, -b.r * .3, 0, -b.r); X.fill(); X.restore();
  }
  rings = rings.filter((r) => r.t < 2.2);
  for (const r of rings) { r.t += dt; if (r.t <= 0) continue; X.strokeStyle = `rgba(255,255,255,${.85 * (1 - r.t / 2.2)})`; X.lineWidth = 2.5; X.beginPath(); X.ellipse(r.x, r.y, 8 + r.t * 62, 3 + r.t * 17, 0, 0, 7); X.stroke(); }
}
let ac = null, on = false, air = null;
const NOTES = [220, 261.6, 293.7, 329.6, 392, 440, 523.3];
export function toggleSound() {
  on = !on; if (on && !ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) { on = false; return on; } ac = new A(); const n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), ch = b.getChannelData(0); let v = 0; for (let i = 0; i < ch.length; i++) { v = (v + (Math.random() * 2 - 1) * .02) / 1.02; ch[i] = v * 3 * Math.min(1, i / 8000, (ch.length - i) / 8000); } n.buffer = b; n.loop = true; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520; air = ac.createGain(); air.gain.value = 0; n.connect(f).connect(air).connect(ac.destination); n.start(); }
  if (ac) { ac.resume(); air.gain.setTargetAtTime(on ? .22 : 0, ac.currentTime, .6); } if (on) ping(4); return on;
}
export function ping(n = 3) { if (!on || !ac) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = NOTES[Math.abs(n) % 7]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .02); g.gain.exponentialRampToValueAtTime(.0008, t + 1.5); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 1.6); }
