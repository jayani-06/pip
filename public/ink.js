// The painting. A shader lays ink washes on paper; a brush paints the plants stroke by stroke. Nothing here is a picture file.
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const LANDS = 8;
// One column per landscape: sky above, sky below, ink, water, sun or moon.
const PALETTE = [
  ['#efd3bb', '#fbeedb', '#52657a', '#dbe8e2', '#d2432f'], ['#26335a', '#8c9bbd', '#18213f', '#62749f', '#fdf1cd'], ['#bfe0d6', '#faf0dc', '#2f665f', '#bfe0d8', '#ee9a80'],
  ['#33295a', '#ad94bd', '#21173d', '#7a699b', '#ffe6bd'], ['#cbd9da', '#f4f0e5', '#3f5355', '#d9e3df', '#e8b96d'], ['#f0b06f', '#fde6c6', '#83402d', '#f0cfa6', '#cf3a24'],
  ['#b99fd2', '#fbcdbb', '#4d3568', '#d8bcd6', '#f07c5a'], ['#f6e6cf', '#fbf3e4', '#6b6374', '#eee6d6', '#d2432f']];
export const dark = (i) => i === 1 || i === 3;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FRAG = `precision highp float;
uniform vec2 R;uniform float T,C,K,F,G,Z,W;uniform vec4 D[8];uniform sampler2D N,P;
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(N,(i+f+.5)/256.).r;}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+17.7;a*=.5;}return s/.94;}
vec3 pal(float x,float r){return texture2D(P,vec2(x/Z/${LANDS}.,(r+.5)/5.)).rgb;}
void main(){
 vec2 u=gl_FragCoord.xy/R.y;float bl=fb(u*5.+vec2(C*5.,0.));vec2 q=u+(bl-.5)*.016;float x=C+u.x;
 vec3 hi=pal(x,0.),lo=pal(x,1.),ink=pal(x,2.),wa=pal(x,3.),su=pal(x,4.);
 float cl=fb(vec2(x*1.1+T*.012,q.y*3.2));
 vec3 c=mix(lo,hi,smoothstep(.42,1.08,q.y+(cl-.5)*.55));c=mix(c,lo,smoothstep(.56,.74,cl)*.45*smoothstep(W+.1,.8,q.y));
 // sun or moon: pigment gathers at its edge, the way a wet disc dries
 float seg=floor(x/Z),sx=(seg+.70)*Z;vec2 sd=vec2(x-sx,q.y-.76);float d=length(sd)-.082+(fb(u*13.+C*13.)-.5)*.016;
 float disc=smoothstep(.005,-.004,d);c=mix(c,mix(c,su,.55),exp(-max(d,0.)*13.)*.5);c=mix(c,su*(1.-.16*exp(-abs(d)*110.)),disc*(.86+.14*cl));
 for(int i=0;i<4;i++){float fi=float(i)/3.,px=u.x+C*mix(.14,.8,fi)+float(i)*13.7;
  float r=1.-abs(2.*fb(vec2(px*mix(1.05,1.9,fi),float(i)*7.))-1.);float h=W+mix(.13,-.01,fi)+pow(r,2.2)*mix(.44,.17,fi)-.06;
  float dd=h-q.y;if(dd>0.&&q.y>W){float tx=fb(vec2(px*7.+q.y*5.,q.y*24.));float a=(.24+.52*fi)*exp(-dd*mix(4.5,8.,fi))*(.55+.95*tx);
   float st=smoothstep(.56,.70,fb(vec2(px*26.-dd*34.,dd*7.+float(i))))*exp(-dd*7.5)*(.2+.34*fi);float ed=exp(-dd*120.)*(.18+.4*n(vec2(px*30.,3.)));
   c=mix(c,ink*mix(1.35,.82,fi),clamp(a+st+ed,0.,.94)*smoothstep(0.,.005,dd));}}
 c=mix(c,mix(lo,vec3(1.),.35),smoothstep(.12,0.,abs(q.y-W-.012+(cl-.5)*.05))*.72);
 if(q.y<W){float y=W-q.y;vec3 w=mix(lo,wa,smoothstep(0.,.13,y+(cl-.5)*.06));float l=fb(vec2(x*2.4+T*.05,y*78.-T*.05));
  w=mix(w,ink,smoothstep(.62,.72,l)*.3*smoothstep(.0,.05,y));w=mix(w,vec3(1.),smoothstep(.36,.28,l)*.55);
  float gl=smoothstep(.10,.0,abs(x-sx+(l-.5)*.16))*smoothstep(.45,.62,l)*exp(-y*5.);w=mix(w,su,gl*.75);c=w;}
 // a troubled mind: the ink runs dark, and it rains
 float rn=smoothstep(.80,.93,n(vec2((u.x+u.y*.22)*95.,u.y*3.5+T*5.)))*smoothstep(.35,.6,n(vec2(u.x*9.,T*.9)));
 vec3 storm=mix(c,c*vec3(.50,.53,.68)+vec3(.02,.03,.07),.85)+rn*.10;c=mix(storm,c,K);
 c=mix(c,vec3(.984,.964,.918),G*smoothstep(0.,.085,W-.035-q.y+(bl-.5)*.09));
 for(int i=0;i<8;i++){if(D[i].w>0.){float ag=D[i].z;vec2 e=vec2(x-D[i].x,u.y-D[i].y);float an=fb(e*9.+D[i].x*7.+40.)+.5*fb(e*26.+9.);float rr=.17*(1.-exp(-ag*1.5))*D[i].w;
  float m=length(e)*(.55+.62*an)-rr;float k=smoothstep(.012,-.03,m)*exp(-ag*.42);float ring=exp(-abs(m)*70.)*exp(-ag*.42);c=mix(c,mix(ink,su,.35),k*.62+ring*.55*step(.01,rr));}}
 float m=smoothstep(-.16,.12,F-x+(fb(vec2(x*2.3,q.y*3.1))-.5)*1.25+(n(vec2(x*40.,q.y*40.))-.5)*.08);vec3 pp=vec3(.975,.948,.895);
 c=mix(pp,c,m)-m*(1.-m)*.34*(vec3(1.)-ink);
 float g=n(gl_FragCoord.xy*.9)*.5+n(gl_FragCoord.xy*vec2(.12,1.1))*.5;c*=1.-.085*g+.03;gl_FragColor=vec4(c,1.);}`;

/** Starts the washes on a canvas. Without a graphics card the same painting is worked out in plain JavaScript. */
export function wash(cv, now = {}) {
  const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' }); if (!gl) return plainWash(cv, now);
  const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
  const p = gl.createProgram(); gl.attachShader(p, make(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, make(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null; gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); const at = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const tex = (unit, w, h, data, wrap) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap]]) gl.texParameteri(gl.TEXTURE_2D, k, v); };
  const r = seeded(7), noise = new Uint8Array(256 * 256 * 4); for (let i = 0; i < noise.length; i++) noise[i] = r() * 256; tex(0, 256, 256, noise, gl.REPEAT);
  const pal = new Uint8Array(LANDS * 5 * 4); PALETTE.forEach((c, x) => c.forEach((h, y) => { const o = (y * LANDS + x) * 4; pal.set([...rgb(h), 255], o); })); tex(1, LANDS, 5, pal, gl.CLAMP_TO_EDGE);
  const U = (n) => gl.getUniformLocation(p, n), u = Object.fromEntries(['R', 'T', 'C', 'K', 'F', 'G', 'Z', 'W', 'D', 'N', 'P'].map((n) => [n, U(n)])); gl.uniform1i(u.N, 0); gl.uniform1i(u.P, 1);
  const S = { cam: 0, clear: 1, front: 99, ground: 0, land: 1.6, water: .3, ...now }, to = {}, drops = []; let raf = 0, last = 0, t = 40, slow = 0, res = .8, dead = false;
  const draw = (ms) => {
    if (dead) return; raf = requestAnimationFrame(draw); if (document.hidden) return; const dt = Math.min(.06, (ms - last) / 1000 || .016); last = ms; t += dt; S.frame?.(dt);
    // Weak phones get a softer picture instead of a slow one.
    slow = slow * .95 + (dt > .034 ? 1 : 0) * .05; if (slow > .6 && res > .4) { res -= .15; slow = 0; }
    for (const k of Object.keys(to)) { const d = to[k].v - S[k]; S[k] += d * Math.min(1, dt * to[k].s); if (Math.abs(d) < .001) { S[k] = to[k].v; delete to[k]; } }
    const w = Math.round(cv.clientWidth * res), h = Math.round(cv.clientHeight * res); if (!w || !h) return; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
    gl.uniform2f(u.R, w, h); gl.uniform1f(u.T, t); gl.uniform1f(u.C, S.cam); gl.uniform1f(u.K, S.clear); gl.uniform1f(u.F, S.front); gl.uniform1f(u.G, S.ground); gl.uniform1f(u.Z, S.land); gl.uniform1f(u.W, S.water);
    const D = new Float32Array(32); for (let i = drops.length - 1; i >= 0; i--) { drops[i][2] += dt; if (drops[i][2] > 9) drops.splice(i, 1); } drops.slice(-8).forEach((d, i) => D.set(d, i * 4)); gl.uniform4fv(u.D, D); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (still && t > 40.2 && !Object.keys(to).length && !S.frame) { cancelAnimationFrame(raf); raf = 0; }
  };
  raf = requestAnimationFrame(draw);
  return { S, set(o) { Object.assign(S, o); if (!raf && !dead) raf = requestAnimationFrame(draw); }, ease(k, v, s = 1.2) { if (still) this.set({ [k]: v }); else to[k] = { v, s }; }, drop(px, py, size = 1) { if (still) return; const b = cv.getBoundingClientRect(); drops.push([S.cam + (px - b.left) / b.height, 1 - (py - b.top) / b.height, 0, size]); if (drops.length > 8) drops.shift(); }, stop() { dead = true; cancelAnimationFrame(raf); gl.getExtension('WEBGL_lose_context')?.loseContext(); } };
}

// ---------- the same painting without a graphics card ----------
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); }, mix = (a, b, t) => a + (b - a) * t;
let table = null;
const nz = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const p = (a, b) => table[((b & 255) << 8) | (a & 255)]; return mix(mix(p(i, j), p(i + 1, j), f), mix(p(i, j + 1), p(i + 1, j + 1), f), g); };
const fb = (x, y) => { let a = .5, s = 0; for (let i = 0; i < 4; i++) { s += a * nz(x, y); x = x * 2.03 + 17.7; y = y * 2.03 + 17.7; a *= .5; } return s / .94; };
/** Paints one landscape a few rows at a time, so the page never freezes. Slightly wider than the land, so neighbours blend. */
function tile(land, Z, H) {
  if (!table) { const r = seeded(7); table = Float32Array.from({ length: 65536 }, () => r()); }
  const over = .02, w = Math.ceil((Z + over * 2) * H), cv = document.createElement('canvas'); cv.width = w; cv.height = H; const x2 = cv.getContext('2d'), row = x2.createImageData(w, 1), pal = PALETTE.map((c) => c.map((h) => rgb(h).map((v) => v / 255))), W = .3; let py = 0;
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
const kept = new Map();
function plainWash(cv, now) {
  const x = cv.getContext('2d'); if (!x) return null; const S = { cam: 0, clear: 1, front: 99, ground: 0, land: 1.6, water: .3, ...now }, to = {}, drops = [], r = seeded(11), blots = Array.from({ length: 15 }, () => [r(), r(), .5 + r()]), rain = Array.from({ length: 60 }, () => [r(), r(), .6 + r() * .8]); let raf = 0, last = 0, t = 0, dead = false;
  const draw = (ms) => {
    if (dead) return; raf = requestAnimationFrame(draw); if (document.hidden) return; const dt = Math.min(.06, (ms - last) / 1000 || .016); last = ms; t += dt; S.frame?.(dt);
    for (const k of Object.keys(to)) { const d = to[k].v - S[k]; S[k] += d * Math.min(1, dt * to[k].s); if (Math.abs(d) < .001) { S[k] = to[k].v; delete to[k]; } }
    const w = Math.round(cv.clientWidth), h = Math.round(cv.clientHeight); if (!w || !h) return; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const Z = Math.round(S.land * 20) / 20, H = 300, lift = (S.water - .3) * h;
    x.fillStyle = '#f8f1e4'; x.fillRect(0, 0, w, h); let busy = false;
    for (let i = Math.max(0, Math.floor(S.cam / S.land)); i < LANDS && i * S.land < S.cam + w / h; i++) { const key = `${i}:${Z}`; if (!kept.has(key)) { if (kept.size > 9) kept.delete(kept.keys().next().value); kept.set(key, tile(i, Z, H)); } const q = kept.get(key); if (!q.done && !busy) { busy = true; q.step(still ? 400 : 12); } const X = (i * S.land - S.cam) * h, ww = S.land * h * (1 + q.over * 2 / Z), dx = X - S.land * h * q.over / Z; if (lift > 0) x.drawImage(q.cv, 0, 0, q.cv.width, 2, dx, 0, ww, h); x.drawImage(q.cv, dx, -lift, ww, h); }
    if (S.clear < 1) { const a = 1 - S.clear; x.globalCompositeOperation = 'multiply'; x.fillStyle = `rgba(118,126,166,${a * .92})`; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over'; x.strokeStyle = `rgba(230,236,255,${a * .26})`; x.lineWidth = 1.4; x.beginPath(); for (const [a0, b0, v] of rain) { const Y = ((b0 + (still ? 0 : t * v * 1.5)) % 1.15 - .1) * h, X = a0 * w * 1.15 - Y * .12; x.moveTo(X, Y); x.lineTo(X - h * .011, Y + h * .085); } x.stroke(); }
    if (S.ground) { const y0 = (1 - S.water + .025) * h, g = x.createLinearGradient(0, y0, 0, y0 + h * .1); g.addColorStop(0, 'rgba(251,246,234,0)'); g.addColorStop(1, 'rgba(251,246,234,1)'); x.fillStyle = g; x.fillRect(0, y0, w, h - y0); }
    for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; d[2] += dt; if (d[2] > 6) { drops.splice(i, 1); continue; } const R = h * .17 * (1 - Math.exp(-d[2] * 1.5)) * d[3] + 1, X = (d[0] - S.cam) * h, Y = (1 - d[1]) * h, a = Math.exp(-d[2] * .55), g = x.createRadialGradient(X, Y, R * .1, X, Y, R); g.addColorStop(0, `rgba(74,58,96,${a * .3})`); g.addColorStop(.82, `rgba(74,58,96,${a * .38})`); g.addColorStop(.93, `rgba(74,58,96,${a * .55})`); g.addColorStop(1, 'rgba(74,58,96,0)'); x.fillStyle = g; x.beginPath(); for (let k = 0; k <= 40; k++) { const an = k / 40 * 6.283, rr = R * (.86 + .14 * Math.sin(an * 3 + d[0] * 9) * Math.sin(an * 5 + d[1] * 7)); x.lineTo(X + Math.cos(an) * rr, Y + Math.sin(an) * rr); } x.fill(); }
    const F = (S.front - S.cam) * h; if (F < w + h * .4) { x.fillStyle = '#f8f1e4'; x.fillRect(Math.max(0, F + h * .1), 0, w, h); for (const [a0, b0, z] of blots) { const X = F + (a0 - .2) * h * .3, Y = b0 * h, R = h * .2 * z, g = x.createRadialGradient(X, Y, 0, X, Y, R); g.addColorStop(0, 'rgba(248,241,228,1)'); g.addColorStop(.6, 'rgba(248,241,228,.85)'); g.addColorStop(1, 'rgba(248,241,228,0)'); x.fillStyle = g; x.fillRect(X - R, Y - R, R * 2, R * 2); } }
  };
  raf = requestAnimationFrame(draw);
  return { S, plain: true, set(o) { Object.assign(S, o); }, ease(k, v, s = 1.2) { if (still) S[k] = v; else to[k] = { v, s }; }, drop(px, py, size = 1) { if (still) return; const b = cv.getBoundingClientRect(); drops.push([S.cam + (px - b.left) / b.height, 1 - (py - b.top) / b.height, 0, size]); if (drops.length > 8) drops.shift(); }, stop() { dead = true; cancelAnimationFrame(raf); } };
}

// ---------- the brush ----------
export function seeded(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const curve = (p, n) => Array.from({ length: n + 1 }, (_, i) => { const q = i / n * (p.length - 1), k = Math.min(p.length - 2, Math.floor(q)), f = q - k, a = p[Math.max(0, k - 1)], b = p[k], c = p[k + 1], d = p[Math.min(p.length - 1, k + 2)]; return [0, 1].map((j) => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f)); });
const FORM = { line: (t) => .55 + .45 * Math.sin(Math.min(1, t * 5) * 1.57) - .35 * t, leaf: (t) => Math.sin(Math.PI * Math.min(1, t * 1.02) ** .62), even: (t) => Math.min(1, t * 9, (1 - t) * 9 + .35), tip: (t) => (1 - t) ** .7 };
/** One brush stroke. Bristles run dry along the way and leave the paper showing. */
export const stroke = (pts, w, c, o = {}) => ({ pts, w, c, a: .8, dry: .3, form: 'line', dur: .5, ...o });
function lay(x, s, from, to, r) {
  if (s.dot) { const g = x.createRadialGradient(...s.dot, s.w * .1, ...s.dot, s.w); g.addColorStop(0, `rgba(${s.c},${s.a * .55})`); g.addColorStop(.8, `rgba(${s.c},${s.a * .7})`); g.addColorStop(.93, `rgba(${s.c},${s.a})`); g.addColorStop(1, `rgba(${s.c},0)`); x.fillStyle = g; x.save(); x.translate(...s.dot); x.scale(1, s.flat || 1); x.translate(-s.dot[0], -s.dot[1]); x.beginPath(); x.arc(...s.dot, s.w, 0, 7); x.fill(); x.restore(); return; }
  s.path ??= curve(s.pts, Math.max(10, Math.ceil(s.pts.length * 12))); const n = s.path.length - 1, f = FORM[s.form], i0 = Math.floor(from * n), i1 = to >= 1 ? n : Math.floor(to * n);
  // Each hair of the brush is one line: it starts and stops a little apart from the others, and runs dry in its own places.
  s.hair ??= s.w < 4 ? [[0, 1, .5, 0, 1]] : Array.from({ length: Math.min(96, Math.round(6 + s.w * .85)) }, (_, k, m = Math.min(96, Math.round(6 + s.w * .85))) => [(k + .5) / m * 2 - 1 + (r() - .5) * .06, .7 + r() * .9, r(), r() * .035, 1 - r() * .06]);
  x.lineCap = 'butt'; x.lineJoin = 'round';
  for (const [o, th, z, a0, a1] of s.hair) {
    let on = false; const flush = () => { if (on) { x.stroke(); on = false; } };
    x.strokeStyle = `rgba(${s.c},${Math.min(1, s.a * (.62 + .5 * z))})`;
    for (let i = i0; i < i1; i++) {
      const u = i / n, wet = Math.sin(u * 23 + z * 61) * .5 + Math.sin(u * 61 + z * 17) * .3 + Math.sin(u * 9 + o * 7) * .4;
      if (s.w >= 4 && (u < a0 || u > a1 || wet < -1.15 + s.dry * (.9 + 1.5 * u) * (.7 + .6 * Math.abs(o)))) { flush(); continue; }
      const [ax, ay] = s.path[i], [bx, by] = s.path[i + 1], [px, py] = s.path[Math.max(0, i - 1)], [qx, qy] = s.path[Math.min(n, i + 2)], la = Math.hypot(bx - px, by - py) || 1, lb = Math.hypot(qx - ax, qy - ay) || 1, w0 = s.w * f(u) / 2, w1 = s.w * f((i + 1) / n) / 2;
      const X0 = ax - (by - py) / la * w0 * o, Y0 = ay + (bx - px) / la * w0 * o, X1 = bx - (qy - ay) / lb * w1 * o, Y1 = by + (qx - ax) / lb * w1 * o, lw = s.w < 4 ? Math.max(.7, w0 + w1) : Math.max(.6, (w0 + w1) / s.hair.length * 2.1 * th);
      if (on && s.w >= 4 && Math.abs(on - lw) < .5) { x.lineTo(X1, Y1); continue; } flush(); x.lineWidth = lw; x.beginPath(); x.moveTo(X0, Y0); x.lineTo(X1, Y1); on = lw; if (s.w < 4) flush();
    } flush();
  }
}
/** A sheet the brush paints on over time. Call step(dt) until it returns true. */
export function sheet(w, h, strokes, speed = 1, pad = 0) {
  const cv = document.createElement('canvas'), d = Math.min(devicePixelRatio || 1, 1.6); cv.width = (w + pad * 2) * d; cv.height = h * d; const x = cv.getContext('2d'); x.scale(d, d); x.translate(pad, 0); const r = seeded(5); let t = 0, first = 0, at = 0;
  for (const s of strokes) { s.t0 = s.at ?? at; at = s.t0 + s.dur * (s.over ?? .3); s.done = 0; } const end = Math.max(...strokes.map((s) => s.t0 + s.dur));
  return { cv, w, h, pad, step(dt) { if (first >= strokes.length) return true; t += still ? end + 1 : dt * speed; for (let i = first; i < strokes.length; i++) { const s = strokes[i]; if (s.t0 > t && s.at === undefined) break; const p = Math.max(0, Math.min(1, (t - s.t0) / s.dur)); if (p > s.done) { lay(x, s, s.done, p, r); s.done = p; } } while (first < strokes.length && strokes[first].done >= 1) first += 1; return first >= strokes.length; } };
}

// ---------- what grows in each landscape (x and y are shares of the sheet) ----------
const INK = '38,34,50', BROWN = '74,52,48', GREEN = '52,94,82', MOSS = '92,122,78', RED = '190,54,38', ROSE = '205,82,122', NIGHT = '20,24,46';
const needle = (r, cx, cy, s, c, n = 16) => Array.from({ length: n }, (_, i) => { const a = Math.PI * (1.02 + .96 * i / (n - 1)) + (r() - .5) * .16, l = s * (.7 + r() * .45); return stroke([[cx, cy], [cx + Math.cos(a) * l * .5, cy + Math.sin(a) * l * .46], [cx + Math.cos(a) * l, cy + Math.sin(a) * l]], 2.6, c, { form: 'tip', a: .72, dur: .09, over: .22 }); });
const blade = (x, y, a, l, w, c, o = {}) => stroke([[x, y], [x + Math.cos(a) * l * .5 + Math.sin(a) * l * .07, y + Math.sin(a) * l * .5 - Math.cos(a) * l * .07], [x + Math.cos(a) * l, y + Math.sin(a) * l]], w, c, { form: 'leaf', a: .82, dur: .14, over: .3, ...o });
let onStage = false; // scenes put the ground under the two characters instead
const shore = (w, h, x0, x1, y, c, r, own) => onStage && !own ? [...shore(w, h, -.04, .34, .895, c, r, 1), ...shore(w, h, .67, 1.04, .895, c, r, 1)] : [...[0, 1, 2, 3, 4].map((i) => { const a = x0 + (r() * .07 + i * .012) * (x1 > 1 ? 1 : -.4), b = x1 - (x1 > 1 ? 0 : r() * .08 + i * .012); return stroke([[a * w, (y + .012 + i * .017) * h], [(a * .7 + b * .3) * w, (y - .016 + i * .018 + r() * .008) * h], [(a * .3 + b * .7) * w, (y - .012 + i * .019) * h], [b * w, (y + .006 + i * .017) * h]], h * (.034 + r() * .014), c, { form: 'leaf', a: .46, dry: .62, dur: .4, over: .3 }); }), ...Array.from({ length: 16 }, () => { const u = x0 + (x1 - x0) * (.12 + r() * .76), l = (.018 + r() * .03) * h; return stroke([[u * w, (y - .002) * h], [u * w + (r() - .5) * 9, (y - .004) * h - l]], 2.4, c, { form: 'tip', a: .85, dur: .05, over: .3 }); })];
const LAND = [
  (w, h, r) => { const s = [stroke([[-.02 * w, .98 * h], [.05 * w, .74 * h], [.035 * w, .5 * h], [.12 * w, .27 * h], [.27 * w, .16 * h]], h * .055, BROWN, { dur: 1.1, dry: .42, over: .5 }), stroke([[.045 * w, .46 * h], [.0, .28 * h], [-.02 * w, .12 * h]], h * .03, BROWN, { dur: .5 }), ...shore(w, h, -.05, .42, .86, MOSS, r)]; for (let i = 0; i < 15; i++) { const x0 = (.02 + i * .0185 + r() * .01) * w, y0 = (.3 - i * .009 + r() * .02) * h, l = (.2 + r() * .26) * h; s.push(stroke([[x0, y0], [x0 + 9, y0 + l * .5], [x0 + (r() - .3) * 26, y0 + l]], 2, MOSS, { a: .7, dur: .4, over: .12 })); for (let k = 2; k < 13; k++) { const u = k / 13; s.push(blade(x0 + 9 * Math.sin(u * 2), y0 + l * u, 1.57 + (k % 2 ? .55 : -.55) + r() * .2, 13 + r() * 8, 4.6, r() < .5 ? GREEN : MOSS, { dur: .05, over: .3 })); } } return s; },
  (w, h, r) => { const s = shore(w, h, .5, .98, .87, '58,84,96', r); for (let i = 0; i < 17; i++) { const x = (.84 + r() * .17) * w, l = (.2 + r() * .3) * h, b = (r() - .5) * 70; s.push(stroke([[x, .9 * h], [x + b * .3, .9 * h - l * .6], [x + b, .9 * h - l]], 5, NIGHT, { form: 'tip', a: .85, dur: .28, over: .2 })); if (i % 3 === 0) s.push(stroke([[x + b * .9, .9 * h - l * .93], [x + b * 1.12, .9 * h - l * 1.13]], 11, BROWN, { form: 'even', a: .95, dur: .12 })); }
    if (onStage) return s; const bx = .2 * w, by = .8 * h; s.push(stroke([[bx - .075 * w, by - 9], [bx, by + 13], [bx + .085 * w, by - 13]], 21, NIGHT, { form: 'leaf', a: .95, dur: .5, dry: .15 }), stroke([[bx + 4, by + 2], [bx + 7, by - .2 * h]], 4, NIGHT, { a: .95, dur: .3 }), blade(bx + 8, by - .195 * h, 1.15, .15 * h, 34, '214,196,170', { a: .8, dur: .4 })); return s; },
  (w, h, r) => { const s = shore(w, h, .55, .98, .88, MOSS, r); for (const [x, y, z] of [[.1, .84, .085], [.27, .92, .11], [.42, .82, .065], [.93, .95, .1]]) { const cx = x * w, cy = y * h, q = z * h * 1.5; s.push({ dot: [cx, cy], w: q, flat: .38, c: GREEN, a: .7, dur: .25, over: .8 }); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + .2; s.push(stroke([[cx, cy], [cx + Math.cos(a) * q * .8, cy + Math.sin(a) * q * .31]], 2, '30,66,60', { a: .5, dur: .08 })); } }
    for (const [x, y, z] of [[.17, .74, 1], [.36, .69, .72]]) { const cx = x * w, cy = y * h, l = .12 * h * z; s.push(stroke([[cx + 10, .93 * h], [cx - 4, cy + 40], [cx, cy]], 6, GREEN, { a: .85, dur: .35 })); for (const a of [-2.75, -.4, -2.35, -.8, -1.95, -1.2, -1.57]) s.push(blade(cx, cy, a, l * (1.02 + .12 * Math.cos(a + 1.57)), l * .46, ROSE, { a: .62, dur: .2, dry: .2 })); for (const a of [-2.75, -.4, -1.95, -1.2]) s.push(stroke([[cx, cy], [cx + Math.cos(a - .1) * l * .6, cy + Math.sin(a - .1) * l * .6], [cx + Math.cos(a) * l, cy + Math.sin(a) * l]], 2, '142,38,84', { a: .75, dur: .1 })); } return s; },
  (w, h, r) => { const s = shore(w, h, .5, .98, .87, '66,62,98', r); for (const [x, t, lean] of [[.05, 20, .03], [.12, 15, -.02], [.2, 11, .04], [.95, 17, -.03]]) { const seg = 8; for (let i = 0; i < seg; i++) { const y0 = (1.0 - i * .135) * h, y1 = y0 - .126 * h, q = (k) => (x + lean * k * k / 30) * w; s.push(stroke([[q(i), y0], [q(i + 1), y1]], t, '32,62,66', { form: 'even', a: .82, dry: .36, dur: .16, over: .7 }), stroke([[q(i + 1) - t * .7, y1 - 1], [q(i + 1) + t * .7, y1 - 1]], 4, NIGHT, { a: .9, dur: .05 })); if (i > 2) for (let k = 0; k < 6; k++) { const a = (r() < .5 ? .35 : 2.75) + (r() - .5) * 1.1; s.push(blade(q(i + 1), y1, a, (.09 + r() * .08) * h, 12, r() < .6 ? '34,78,74' : NIGHT, { dur: .08, a: .85 })); } } } return s; },
  (w, h, r) => { const s = [stroke([[-.13 * w, .78 * h], [-.02 * w, .72 * h], [.12 * w, .705 * h], [.25 * w, .75 * h]], h * .1, '70,84,84', { form: 'leaf', a: .8, dry: .4, dur: .6 }), stroke([[.17 * w, .745 * h], [.12 * w, .86 * h], [.13 * w, 1.04 * h]], h * .17, '70,84,84', { a: .5, dry: .6, dur: .5 }), stroke([[-.02 * w, .75 * h], [.02 * w, .88 * h], [.0, 1.04 * h]], h * .15, '70,84,84', { a: .42, dry: .65, dur: .5 }), stroke([[.1 * w, .69 * h], [.07 * w, .55 * h], [.14 * w, .42 * h], [.12 * w, .27 * h], [.21 * w, .15 * h]], h * .05, BROWN, { dur: .9, dry: .45 })]; for (const [x0, y0, x1, y1] of [[.1, .5, .3, .43], [.13, .38, -.02, .3], [.125, .3, .29, .25], [.19, .17, .31, .12], [.17, .2, .06, .13]]) { s.push(stroke([[x0 * w, y0 * h], [(x0 + x1) / 2 * w, (Math.min(y0, y1) - .015) * h], [x1 * w, y1 * h]], h * .019, BROWN, { dur: .3 })); for (let i = 0; i < 4; i++) { const u = .4 + i * .2; s.push(...needle(r, (x0 + (x1 - x0) * u) * w, (y0 + (y1 - y0) * u) * h, h * .068, r() < .5 ? '42,84,72' : '62,104,80')); } } s.push(...shore(w, h, .52, .98, .88, '98,118,104', r)); return s; },
  (w, h, r) => { const s = [stroke([[-.13 * w, -.05 * h], [-.03 * w, .17 * h], [.1 * w, .23 * h], [.24 * w, .16 * h], [.42 * w, .2 * h]], h * .04, BROWN, { dur: .9, dry: .4 }), stroke([[.13 * w, .225 * h], [.2 * w, .33 * h], [.31 * w, .37 * h]], h * .02, BROWN, { dur: .4 }), stroke([[.24 * w, .165 * h], [.32 * w, .08 * h], [.4 * w, .05 * h]], h * .016, BROWN, { dur: .3 }), stroke([[.03 * w, .21 * h], [.07 * w, .35 * h], [.05 * w, .46 * h]], h * .016, BROWN, { dur: .3 })]; const spots = [[.31, .37], [.26, .35], [.2, .33], [.42, .2], [.36, .185], [.3, .17], [.4, .05], [.34, .07], [.05, .46], [.065, .39], [.07, .33], [.12, .22], [.18, .18], [.24, .15], [.02, .19]]; for (const [x, y] of spots) for (let k = 0; k < 2; k++) { const cx = x * w + (r() - .5) * 46, cy = y * h + (r() - .2) * 40, b = r() * 6, c = [RED, '214,106,40', '226,152,58', '160,38,38'][Math.floor(r() * 4)], z = 17 + r() * 12; for (let i = 0; i < 5; i++) s.push(blade(cx, cy, b + (i - 2) * .62, z * (i === 2 ? 1.2 : i % 4 ? 1 : .74), 9, c, { dur: .05, over: .2, a: .85, dry: .12 })); } s.push(...shore(w, h, .52, .98, .88, '150,104,66', r)); return s; },
  (w, h, r) => { const s = [], arc = (o, y) => [0, .25, .5, .75, 1].map((u) => [(-.03 + u * .42) * w, (y - Math.sin(u * Math.PI) * .16 + o) * h]); s.push(stroke(arc(0, .86), h * .05, '92,62,92', { form: 'even', dur: .8, dry: .4, a: .75 }), stroke(arc(-.085, .86), h * .014, RED, { form: 'even', dur: .7, a: .92 }), stroke(arc(-.05, .86), h * .009, RED, { form: 'even', dur: .6, a: .85 })); for (let i = 0; i < 9; i++) { const u = .04 + i * .115, x = (-.03 + u * .42) * w, y = (.86 - Math.sin(u * Math.PI) * .16) * h; s.push(stroke([[x, y], [x, y - .1 * h]], 7, RED, { form: 'even', dur: .1, a: .95 })); } for (const [x, l] of [[.05, .1], [.14, .16], [.235, .12]]) s.push(stroke([[x * w, -4], [x * w, l * h]], 2, INK, { dur: .15 }), { dot: [x * w, (l + .035) * h], w: h * .034, flat: 1.12, c: '226,82,48', a: .9, dur: .1, over: 1 }, { dot: [x * w, (l + .035) * h], w: h * .02, c: '255,214,130', a: .7, dur: .1, over: 1 }); s.push(...shore(w, h, .52, .98, .88, '112,92,120', r)); return s; },
  (w, h, r) => { const s = [stroke([[1.1 * w, -.05 * h], [1.0 * w, .24 * h], [.86 * w, .27 * h], [.75 * w, .36 * h], [.58 * w, .33 * h]], h * .035, BROWN, { dur: .9, dry: .4 }), stroke([[.84 * w, .275 * h], [.78 * w, .16 * h], [.67 * w, .12 * h]], h * .018, BROWN, { dur: .4 }), stroke([[.76 * w, .355 * h], [.7 * w, .46 * h]], h * .013, BROWN, { dur: .3 })]; for (const [x, y] of [[.58, .33], [.63, .34], [.67, .12], [.72, .135], [.78, .17], [.7, .46], [.73, .41], [.82, .265], [.9, .28], [.76, .35], [.96, .29]]) { const cx = x * w + (r() - .5) * 16, cy = y * h - 6, z = 12 + r() * 5; for (let i = 0; i < 5; i++) s.push({ dot: [cx + Math.cos(i * 1.257 + x * 9) * z * .8, cy + Math.sin(i * 1.257 + x * 9) * z * .8], w: z * .78, c: ROSE, a: .6, dur: .04, over: .6 }); s.push({ dot: [cx, cy], w: 4, c: '244,196,96', a: 1, dur: .04 }); } return s; },
];
/** Everything that grows in landscape i. */
export function grow(i, w, h, stage = false) { onStage = stage; const g = LAND[i](w, h, seeded(i + 3)); onStage = false; return g; }
