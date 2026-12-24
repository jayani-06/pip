// ---------- Kuruvi, the go-between. Origin is the middle of the body; about 260 units wide. ----------
function twig(X, x, y, s, rot = 0) {
  X.save(); X.translate(x, y); X.rotate(rot); X.scale(s, s);
  brush(X, [[-26, -30], [-20, -56], [6, -66], [30, -50], [30, -24], [10, -4], [2, 14], [2, 32]], { w: 12, c: '178,48,31', a: .96, tin: .06, tout: .1, wob: .3 });
  fill(X, ell(2, 54, 7.5, 7.5), 'rgb(178,48,31)');
  X.save(); X.translate(30, -48); X.rotate(-.5); wash(X, [[0, 0], [14, -11], [32, -4], [14, 6]], '74,104,66', { a: .85, spread: 1.5 }); brush(X, [[0, 0], [16, -3], [30, -4]], { w: 2.4 }); X.restore();
  X.restore();
}
function kuruvi(X, { pose = 'perch', flap = 0 } = {}) {
  reseed(11); const fly = pose === 'fly', body = [[-104, 8], [-92, -50], [-46, -94], [14, -104], [72, -84], [104, -36], [106, 22], [74, 74], [16, 96], [-46, 88], [-88, 56]];
  // tail
  const tail = fly ? [[-84, 20], [-140, 34], [-186, 26]] : [[-78, 46], [-128, 78], [-164, 88]];
  [-12, 2, 16].forEach((d, i) => { const t = tail.map((p, k) => [p[0], p[1] + d * (k * .75)]); brush(X, t, { w: 27, c: ['92,58,42', '122,78,54', '74,48,40'][i], a: .95, tin: .05, tout: .18, wob: .15 }); });
  [-18, 6, 24].forEach((d) => brush(X, tail.map((p, k) => [p[0], p[1] + d * (.35 + k * .4)]), { w: 4, tout: .2 }));
  const folded = (up) => {
    X.save(); if (up) { X.translate(-70, 0); X.rotate(.95); X.translate(70, 0); }
    const w = [[-88, -6], [-60, -22], [-20, -6], [-12, 30], [-42, 60], [-82, 66], [-100, 40]];
    fill(X, w, '#c99a6e'); clip(X, w, () => { wash(X, w, '134,80,50', { a: .62, spread: 14 }); wash(X, ell(-84, 60, 48, 26, -.3), '60,40,38', { a: .55, spread: 10 }); brush(X, [[-86, 6], [-54, -4], [-20, 12]], { w: 11, c: '251,240,220', a: .85, dry: .15 }); });
    [[[-54, 22], [-70, 40], [-92, 50]], [[-34, 26], [-50, 48], [-74, 60]]].forEach((f) => brush(X, f, { w: 5, tout: .4 })); brush(X, w, { w: 7.5, closed: true }); X.restore();
  };
  // open wings: long flight feathers fanned out sideways, a soft shoulder over them
  const spread = (dir) => {
    X.save(); X.translate(dir < 0 ? -70 : 82, dir < 0 ? -34 : -40); X.scale(dir * (dir < 0 ? 1 : .82), dir < 0 ? 1 : .86); X.rotate(flap);
    [[.34, 104], [.12, 126], [-.1, 146], [-.32, 158], [-.54, 160], [-.76, 146]].forEach(([a, l], k) => { X.save(); X.rotate(a); const p = [[0, -13], [l * .55, -19], [l * .92, -13], [l, 0], [l * .9, 12], [l * .5, 15], [0, 13]]; fill(X, p, '#b98a62'); clip(X, p, () => { wash(X, p, '126,76,50', { a: .6, spread: 6 }); wash(X, ell(l * .95, 0, l * .38, 24), '56,38,38', { a: .62, spread: 8 }); }); brush(X, p, { w: 6, closed: true }); X.restore(); });
    const c = [[-16, 26], [10, 34], [52, 16], [84, -26], [82, -62], [52, -58], [14, -36], [-14, -10]]; fill(X, c, '#a9704a'); clip(X, c, () => { wash(X, c, '146,86,52', { a: .6, spread: 8 }); brush(X, [[24, 26], [62, 0], [84, -38]], { w: 11, c: '251,240,220', a: .9, dry: .12 }); }); brush(X, c, { w: 7, closed: true }); X.restore();
  };
  if (fly) { spread(-1); spread(1); }
  if (!fly) [[-14, 90], [34, 90]].forEach(([x, y]) => { brush(X, [[x, y], [x + 2, y + 26]], { w: 7, c: '120,72,52', tin: .01, tout: .01 }); [[-16, 34], [4, 38], [20, 32]].forEach(([dx, dy]) => brush(X, [[x + 2, y + 24], [x + dx, y + dy]], { w: 5.5, c: '120,72,52', tin: .05 })); });
  else [[-24, 86], [16, 92]].forEach(([x, y]) => brush(X, [[x, y], [x - 16, y + 16], [x - 30, y + 14]], { w: 6, c: '120,72,52', tin: .02 }));
  fill(X, body, PAPER);
  clip(X, body, () => {
    wash(X, [[-120, 70], [-120, -120], [30, -130], [-14, -58], [-44, 0], [-66, 60]], '146,86,52', { a: .8, spread: 12 });
    wash(X, ell(34, -104, 62, 38, .06), '112,108,116', { a: .85, spread: 7 });
    wash(X, ell(20, 104, 100, 34), '222,164,124', { a: .42, spread: 12 });
    for (let i = 0; i < 9; i++) { const x = -78 + R() * 34, y = -60 + R() * 90; brush(X, [[x, y], [x + 7, y + 9]], { w: 5, a: .5 }); }
  });
  // bib, then face
  wash(X, [[20, 14], [32, 18], [46, 17], [60, 18], [72, 13], [73, 30], [62, 46], [46, 53], [30, 46], [19, 31]], '48,38,44', { a: .94, spread: 2 });
  blush(X, -8, 8, 25); blush(X, 92, 6, 21);
  const mode = { happy: 'smile', sleep: 'shut' }[pose]; eye(X, 10, -18, 14.5, mode); eye(X, 78, -20, 13.5, mode);
  if (pose === 'tilt') brush(X, [[-6, -46], [8, -53], [22, -48]], { w: 4.5 });
  if (pose === 'happy') { const m = [[32, 0], [46, 4], [60, 0], [56, 20], [46, 27], [36, 20]]; fill(X, m, '#c8493c'); brush(X, m, { w: 5, closed: true }); }
  const beak = [[28, -4], [45, -13], [64, -4], [47, 15]]; fill(X, beak, '#e4a13a'); brush(X, beak, { w: 5, closed: true, wob: .2 }); brush(X, [[31, -1], [46, 3], [62, -1]], { w: 3 });
  brush(X, body, { w: 9, closed: true });
  brush(X, [[14, -102], [8, -124], [20, -132]], { w: 6 }); brush(X, [[24, -103], [28, -120], [40, -124]], { w: 5 });
  if (!fly) folded(pose === 'happy');
}
// ---------- The crane, for the coach. Faces right. Feet at y = 330. ----------
function crane(X) {
  reseed(23);
  const leg = '58,48,52';
  brush(X, [[-20, 60], [-34, 178], [-30, 196], [-40, 328]], { w: 12, c: leg, tin: .02, tout: .02, wob: .2 }); fill(X, ell(-32, 190, 9, 10), `rgb(${leg})`);
  brush(X, [[-40, 326], [-8, 330]], { w: 8, c: leg }); brush(X, [[-40, 326], [-66, 332]], { w: 7, c: leg });
  brush(X, [[26, 56], [62, 158], [66, 174], [104, 296]], { w: 12, c: leg, tin: .02, tout: .02, wob: .2 }); fill(X, ell(64, 168, 9, 10), `rgb(${leg})`);
  brush(X, [[104, 294], [126, 306]], { w: 7, c: leg }); brush(X, [[104, 294], [110, 316]], { w: 6, c: leg });
  // tail plumes
  [[-250, 96, 28], [-236, 126, 30], [-206, 150, 30], [-168, 160, 27], [-262, 62, 22]].forEach(([x, y, w], i) => brush(X, [[-86, 4 + i * 5], [lerp(-86, x, .6), lerp(4, y, .38)], [x, y]], { w, a: .95, dry: i > 2 ? .4 : .18, tin: .1, tout: .4 }));
  const body = [[-150, 22], [-112, -34], [-40, -66], [40, -62], [96, -30], [108, 14], [70, 58], [6, 80], [-72, 74], [-126, 52]];
  fill(X, body, PAPER); clip(X, body, () => { wash(X, [[-160, 40], [-60, 48], [80, 40], [100, 100], [-160, 110]], '150,150,164', { a: .42, spread: 14 }); });
  [[[-20, -44], [-74, -14], [-130, 26]], [[14, -34], [-40, 6], [-104, 46]], [[44, -16], [-6, 24], [-70, 62]], [[60, 8], [24, 36], [-24, 64]]].forEach((s) => brush(X, s, { w: 6, a: .62, dry: .25 }));
  brush(X, body, { w: 9, closed: true });
  // neck
  const L = [[62, -44], [92, -96], [74, -158], [66, -214], [92, -262]], q = [[104, -10], [134, -78], [118, -150], [108, -206], [122, -246]];
  const neck = [...L, ...q.slice().reverse()];
  fill(X, neck, PAPER); clip(X, neck, () => { wash(X, [[84, -130], [60, -190], [70, -270], [140, -270], [126, -180], [124, -120], [104, -100]], '40,34,42', { a: .95, spread: 7 }); [0, 1, 2, 3, 4].forEach((i) => brush(X, [[88 + i * 8, -122], [92 + i * 7, -98 + (i % 2) * 14]], { w: 7, a: .85, dry: .3 })); });
  brush(X, L, { w: 8, tin: .03, tout: .03 }); brush(X, q, { w: 8, tin: .03, tout: .03 });
  // head, a little large
  const head = ell(116, -286, 58, 50, .05);
  brush(X, [[164, -290], [214, -276], [262, -262]], { w: 19, c: '196,150,74', tin: .02, tout: .6, wob: .1 }); brush(X, [[164, -299], [214, -284], [264, -262]], { w: 5 }); brush(X, [[164, -277], [212, -268], [262, -260]], { w: 5 }); brush(X, [[168, -287], [210, -276]], { w: 3 });
  fill(X, head, PAPER); clip(X, head, () => { wash(X, ell(112, -338, 54, 30), '196,44,30', { a: .95, spread: 5 }); wash(X, ell(66, -262, 26, 40), '40,34,42', { a: .85, spread: 6 }); });
  brush(X, head, { w: 8, closed: true }); blush(X, 112, -262, 20); eye(X, 134, -288, 12.5);
}
// ---------- The duckling, for the thinker. Faces left. Sits on y = 70. ----------
function duck(X) {
  reseed(37);
  const body = [[-84, 22], [-60, -8], [0, -10], [62, -22], [112, -58], [122, -18], [104, 40], [60, 72], [-10, 80], [-62, 66]], head = ell(-46, -66, 74, 68, -.05);
  fill(X, body, '#f7d777'); clip(X, body, () => { wash(X, [[-90, 50], [0, 44], [120, 10], [120, 90], [-90, 90]], '214,142,48', { a: .55, spread: 10 }); });
  brush(X, body, { w: 9, closed: true });
  const wing = [[2, 14], [40, 2], [84, 4], [96, 16], [70, 44], [28, 48]]; fill(X, wing, '#f3c95c'); clip(X, wing, () => wash(X, ell(66, 44, 48, 20), '204,126,40', { a: .55, spread: 7 })); brush(X, [[90, 10], [84, 32], [54, 48], [20, 42], [2, 16]], { w: 7 }); brush(X, [[70, 14], [62, 28], [44, 34]], { w: 4.5 });
  fill(X, head, '#fbe08a'); clip(X, head, () => wash(X, ell(-20, -16, 74, 26), '224,160,62', { a: .42, spread: 9 }));
  brush(X, head, { w: 9, closed: true });
  brush(X, [[-40, -132], [-46, -156], [-30, -164]], { w: 7 }); brush(X, [[-32, -132], [-26, -150], [-10, -152]], { w: 6 });
  blush(X, -96, -46, 18); blush(X, -14, -44, 24); eye(X, -88, -70, 12.5); eye(X, -26, -70, 14);
  const beak = [[-84, -48], [-62, -58], [-40, -49], [-46, -36], [-64, -30], [-80, -36]]; fill(X, beak, '#e58a35'); brush(X, beak, { w: 5.5, closed: true }); brush(X, [[-82, -45], [-62, -42], [-42, -45]], { w: 3.2 });
}
// ---------- Lotus. o: 0 bud, .5 half open, 1 full. Sits on its stem at 0,0. ----------
function lotus(X, o, { s = 5, stem = 70 } = {}) {
  reseed(s); if (stem) brush(X, [[2, stem], [-3, stem * .5], [0, 0]], { w: 9, c: '64,84,60', a: .95, tin: .03, tout: .03 });
  const petal = (ang, len, wid, deep) => { X.save(); X.rotate(ang); const p = [[0, 6], [-wid * .8, -len * .28], [-wid, -len * .55], [-wid * .52, -len * .86], [0, -len], [wid * .52, -len * .86], [wid, -len * .55], [wid * .8, -len * .28]]; fill(X, p, PAPER); clip(X, p, () => { wash(X, ell(0, -len, wid * 1.2, len * .5), '205,60,112', { a: deep, spread: 9 }); for (let i = -2; i <= 2; i++) brush(X, [[i * 2, -4], [i * wid * .3, -len * .45], [i * wid * .2, -len * .82]], { w: 1.8, c: '150,40,86', a: .5 }); }); brush(X, p, { w: 5, closed: true }); X.restore(); };
  if (o < .25) { petal(-.2, 88, 25, .75); petal(.2, 88, 25, .75); petal(0, 98, 28, .8); return; }
  const f = o > .75 ? 1 : .55;
  [-1.35, 1.35, -.95, .95].forEach((a) => petal(a * f, 98, 25, .6)); [-.62, .62, -.3, .3].forEach((a) => petal(a * f, 108, 27, .66)); 
  if (o > .75) { fill(X, ell(0, -30, 24, 17), '#e3b647'); brush(X, ell(0, -30, 24, 17), { w: 4, closed: true }); for (let i = 0; i < 7; i++) fill(X, ell(-15 + i * 5, -32 + (i % 2) * 6, 2, 2), `rgb(${INK})`); [-1.05, 1.05, -.5, .5, 0].forEach((a) => petal(a, a ? 62 : 54, 23, .5)); } else petal(0, 96, 27, .72);
}
function pad(X, x, y, rx, ry, k = 1) { const p = ell(x, y, rx, ry, 0, 16); wash(X, p, '52,74,62', { a: .72 * k, spread: rx * .06 }); clip(X, p, () => { wash(X, ell(x - rx * .3, y - ry * .2, rx * .6, ry * .5), '30,40,40', { a: .4 * k, spread: 8 }); for (let i = 0; i < 9; i++) { const t = i / 9 * TAU + .3; brush(X, [[x, y], [x + Math.cos(t) * rx * .92, y + Math.sin(t) * ry * .92]], { w: 2.6, a: .55 * k, dry: .3 }); } }); brush(X, p, { w: 3.4, closed: true, a: .6 * k }); }
// ---------- The lake ----------
function mountain(X, W, base, pts, c, a, fade) {
  const C = document.createElement('canvas'); C.width = X.canvas.width; C.height = X.canvas.height; const g = C.getContext('2d'); const n1 = noise1(.02), n2 = noise1(.09);
  const ridge = spline(pts, 5).map((p, i) => [p[0], p[1] + (n1(i) - .5) * 26 + (n2(i) - .5) * 9]);
  g.fillStyle = `rgba(${c},${a})`; g.beginPath(); g.moveTo(ridge[0][0], base); ridge.forEach((p) => g.lineTo(p[0], p[1])); g.lineTo(ridge.at(-1)[0], base); g.fill(); g.save(); g.clip();
  for (let i = 0; i < 80; i++) { const k = Math.floor(R() * (ridge.length - 12)), p = ridge[k], d = Math.sign(ridge[k + 11][1] - p[1]) || 1, y = p[1] + 6 + R() * 90; brush(g, [[p[0], y], [p[0] + d * (14 + R() * 26), y + 34 + R() * 34], [p[0] + d * (26 + R() * 50), y + 80 + R() * 70]], { w: 16 + R() * 26, c, a: a * (.16 + R() * .2), dry: .35, tin: .35, tout: .7 }); } g.restore();
  brush(g, ridge.filter((_, i) => i % 9 === 0), { w: 6, c, a: Math.min(1, a * 1.5), dry: .4 });
  g.globalCompositeOperation = 'destination-in'; const top = Math.min(...ridge.map((p) => p[1])), gr = g.createLinearGradient(0, top, 0, base); gr.addColorStop(0, '#000'); gr.addColorStop(fade, 'rgba(0,0,0,.65)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, C.width, C.height); X.drawImage(C, 0, 0);
}
function lake(X, W, H, time = 'day') {
  reseed(91);
  if (time === 'dusk') { const g = X.createLinearGradient(0, 0, 0, 1200); g.addColorStop(0, '#f1c9a5'); g.addColorStop(.42, '#f3d9bb'); g.addColorStop(.7, '#e9cdb9'); g.addColorStop(1, '#cfb9b4'); X.fillStyle = g; X.fillRect(0, 0, W, H); }
  if (time === 'night') { const g = X.createLinearGradient(0, 0, 0, 1200); g.addColorStop(0, '#2c3750'); g.addColorStop(.5, '#56617a'); g.addColorStop(.72, '#7c8598'); g.addColorStop(1, '#4b566e'); X.fillStyle = g; X.fillRect(0, 0, W, H); for (let i = 0; i < 90; i++) { X.fillStyle = `rgba(250,240,215,${.3 + R() * .6})`; X.beginPath(); X.arc(R() * W, R() * 420, 1.2 + R() * 2.4, 0, TAU); X.fill(); } }
  if (time === 'night') { fill(X, ell(1560, 240, 92, 92, 0, 18), '#f7ecd0'); wash(X, ell(1590, 262, 40, 34), '214,196,160', { a: .4, spread: 8 }); } else wash(X, ell(1560, time === 'dusk' ? 420 : 300, 104, 104, 0, 18), '204,54,34', { a: .9, spread: 5 });
  mountain(X, W, 720, [[-40, 560], [220, 440], [420, 500], [640, 340], [830, 450], [1040, 400], [1280, 500], [1500, 430], [1760, 330], [1990, 440], [2240, 380], [2460, 500]], '120,130,146', .34, .45);
  mountain(X, W, 780, [[-40, 420], [160, 330], [330, 440], [560, 560], [800, 640], [1050, 600], [1300, 660], [1600, 620], [1860, 520], [2080, 400], [2260, 470], [2460, 380]], '78,88,106', .46, .5);
  mountain(X, W, 810, [[1640, 812], [1760, 768], [1900, 700], [2080, 610], [2250, 560], [2460, 520]], '48,52,66', .6, .5);
  mountain(X, W, 810, [[-40, 560], [120, 610], [300, 690], [440, 752], [600, 812]], '48,52,66', .6, .5);
  for (let i = 0; i < 70; i++) { const y = 800 + Math.pow(R(), 1.3) * 380, x = R() * W, l = 60 + R() * 260 * (y / 1000); brush(X, [[x, y], [x + l * .5, y + R() * 5 - 2], [x + l, y]], { w: 2 + R() * 5, c: '78,96,116', a: .3 + R() * .22, dry: .42, tin: .3, tout: .4 }); }
  // left bank
  { const bank = [[-60, 1004], [120, 962], [330, 976], [520, 1020], [640, 1062], [520, 1088], [330, 1112], [120, 1158], [-60, 1176]];
    wash(X, bank, '104,112,88', { a: .55, spread: 26, edge: 0 }); clip(X, bank, () => { wash(X, [[-60, 1090], [240, 1070], [620, 1062], [380, 1130], [-60, 1190]], '54,56,58', { a: .5, spread: 30, edge: 0 }); for (let i = 0; i < 46; i++) { const x = R() * 560 - 30, y = 985 + R() * 150; brush(X, [[x, y], [x + 40 + R() * 60, y + 6 + R() * 10], [x + 100 + R() * 80, y + 18]], { w: 5 + R() * 9, c: '52,58,54', a: .28, dry: .5 }); } });
    [[60, 1140, 58, 24], [210, 1122, 44, 20], [470, 1086, 36, 15]].forEach(([x, y, a, c]) => { const r = ell(x, y, a, c, .06, 9); fill(X, r, '#cfc8ba'); clip(X, r, () => wash(X, ell(x + 8, y + c * .7, a, c * .8), '70,66,72', { a: .6, spread: 6 })); brush(X, r, { w: 5, closed: true }); });
    brush(X, [[-20, 976], [150, 958], [340, 976], [520, 1020], [644, 1062]], { w: 8, dry: .35 }); }
  for (let i = 0; i < 34; i++) { const x = R() * 440, y = 966 + x * .05 + R() * 12, h = 26 + R() * 50, b = (R() - .5) * 40; brush(X, [[x, y], [x + b * .4, y - h * .6], [x + b, y - h]], { w: 4 + R() * 4, c: R() < .5 ? '52,70,56' : INK, a: .8, tin: .02, tout: .8 }); }
  // willow
  { const t = [[20, 996], [46, 760], [10, 520], [70, 300], [40, 60], [70, -40], [110, -40], [80, 60], [110, 300], [50, 520], [86, 760], [60, 996]]; fill(X, t, '#6e615c'); }
  [[[76, 350], [120, 240], [190, 180]], [[70, 190], [120, 100], [220, 40]]].forEach((b) => brush(X, b, { w: 40, c: '92,80,76', a: 1, tin: .01, tout: .8, wob: .1 }));
  brush(X, [[40, 1000], [66, 760], [30, 520], [90, 300], [60, 60], [90, -40]], { w: 62, c: '58,48,48', a: .8, dry: .28, tin: .02, tout: .05 }); brush(X, [[72, 330], [190, 180], [360, 110], [560, 90]], { w: 22, c: '58,48,48', a: .85, dry: .22 }); brush(X, [[66, 160], [220, 40], [420, -10]], { w: 18, c: '58,48,48', a: .85, dry: .2 });
  const fronds = [[150, 214, 330], [214, 164, 420], [276, 138, 300], [330, 118, 450], [396, 104, 330], [450, 96, 400], [508, 92, 270], [556, 90, 340], [260, 22, 180], [350, 4, 210], [606, 100, 190], [120, 250, 260]];
  fronds.forEach(([x, y, l]) => { const b = 16 + R() * 34, P = [[x, y], [x + b * .5, y + l * .35], [x + b, y + l * .7], [x + b * .8, y + l]]; brush(X, P, { w: 3.4, c: '66,82,58', a: .9 }); spline(P, 13).forEach((p, i) => { if (i < 2) return; const d = i % 2 ? 1 : -1, q = 17 + R() * 13; brush(X, [[p[0], p[1]], [p[0] + d * q * .5, p[1] + q * .55], [p[0] + d * q * .62, p[1] + q * 1.25]], { w: 6.5, c: R() < .3 ? '48,60,48' : '88,112,70', a: .82, tin: .25, tout: .7 }); }); });
  // reeds and lotus, right
  [[2300, 1010], [2340, 1030], [2268, 1040], [2376, 1000]].forEach(([x, y], i) => { const h = 270 + i * 46; brush(X, [[x, y], [x - 8, y - h * .5], [x - 24 + i * 12, y - h]], { w: 7, c: '66,78,56', tin: .02, tout: .1 }); brush(X, [[x - 24 + i * 12, y - h + 4], [x - 28 + i * 13, y - h - 74]], { w: 22, c: '112,70,46', tin: .1, tout: .12, wob: .15 }); brush(X, [[x, y], [x + 40, y - 130], [x + 90 - i * 30, y - 210]], { w: 13, c: '80,102,66', tin: .02, tout: .8 }); });
  pad(X, 2170, 1080, 170, 46); pad(X, 1900, 1160, 110, 26); pad(X, 2330, 1150, 140, 36); pad(X, 1420, 985, 70, 16, .7); pad(X, 1210, 930, 48, 10, .5);
  X.save(); X.translate(2210, 984); X.scale(1.18, 1.18); lotus(X, 1, { stem: 90 }); X.restore(); X.save(); X.translate(2085, 1010); X.scale(.8, .8); lotus(X, .5, { s: 8, stem: 76 }); X.restore(); X.save(); X.translate(1890, 1080); X.scale(.62, .62); lotus(X, 0, { s: 9, stem: 120 }); X.restore();
}

function paper(X, n) { reseed(5); X.fillStyle = '#faf6ed'; X.fillRect(0, 0, n, n); for (let i = 0; i < 2600; i++) { X.fillStyle = `rgba(110,120,120,${R() * .07})`; X.fillRect(R() * n, R() * n, 1 + R() * 1.5, 1 + R() * 1.5); } X.lineWidth = .8; for (let i = 0; i < 200; i++) { const x = 20 + R() * (n - 40), y = 20 + R() * (n - 40); X.strokeStyle = 'rgba(110,130,130,.08)'; X.beginPath(); X.moveTo(x, y); X.quadraticCurveTo(x + R() * 16 - 8, y + R() * 16 - 8, x + R() * 30 - 15, y + R() * 30 - 15); X.stroke(); } }

// ---------- Six thinkers share one small body: a big head, a round tummy, two paws. Feet at y = 118. ----------
function critter(X, kind) {
  if (kind === 'duck') { duck(X); return; }
  reseed({ rabbit: 41, fox: 43, panda: 47, cat: 53, hedgehog: 59 }[kind]);
  const C = { rabbit: ['#fbf2e4', '196,170,160'], fox: ['#e79452', '182,84,34'], panda: ['#fbf5e8', '176,170,176'], cat: ['#cfc6c0', '120,108,112'], hedgehog: ['#f3ddb8', '196,146,92'] }[kind];
  const head = ell(0, -44, 86, 74, 0, 14), body = [[-54, 14], [-64, 62], [-46, 106], [0, 116], [46, 106], [64, 62], [54, 14], [0, 0]];
  const line = (p, w = 8) => brush(X, p, { w, closed: true });
  // behind: tails, spines
  if (kind === 'fox') { const t = [[44, 92], [96, 96], [134, 56], [128, 6], [104, 20], [88, 54], [52, 66]]; fill(X, t, C[0]); clip(X, t, () => { wash(X, t, C[1], { a: .35 }); fill(X, ell(124, 14, 34, 34), '#fdf6e6'); }); line(t); }
  if (kind === 'cat') { brush(X, [[46, 96], [98, 92], [116, 50], [96, 18]], { w: 27, tin: .02, tout: .05, wob: .1 }); brush(X, [[46, 96], [98, 92], [116, 50], [97, 21]], { w: 13, c: '190,180,174', a: 1, tin: .02, tout: .05, wob: .1 }); }
  if (kind === 'hedgehog') { const sp = []; for (let i = 0; i < 38; i++) { const a = Math.PI * (.68 + 1.64 * i / 37), out = i % 2, low = Math.max(0, Math.sin(a)); sp.push([Math.cos(a) * (out ? 134 : 101) * (1 - low * .12), 0 + Math.sin(a) * (out ? 128 : 100)]); }
    X.beginPath(); sp.forEach((p) => X.lineTo(p[0], p[1])); X.closePath(); X.fillStyle = '#8a6448'; X.fill(); X.save(); X.clip(); wash(X, ell(0, 0, 130, 120), '92,60,44', { a: .45, spread: 14 }); X.restore(); for (let i = 0; i + 1 < sp.length; i++) brush(X, [sp[i], sp[i + 1]], { w: 7, tin: .02, tout: .1, wob: .2 }); }
  // ears
  const ear = (sx) => { X.save(); X.scale(sx, 1);
    if (kind === 'rabbit') { const e = [[18, -96], [12, -160], [30, -212], [54, -206], [62, -150], [52, -92]]; fill(X, e, C[0]); clip(X, e, () => wash(X, [[30, -100], [26, -160], [36, -196], [48, -160], [44, -100]], '226,132,126', { a: .6, spread: 4 })); line(e); }
    if (kind === 'fox' || kind === 'cat') { const e = [[20, -104], [44, -134], [70, -160], [80, -126], [82, -76]]; fill(X, e, C[0]); clip(X, e, () => { wash(X, e, C[1], { a: .4 }); wash(X, [[42, -104], [66, -136], [72, -92]], kind === 'fox' ? '60,40,38' : '226,132,126', { a: .6, spread: 3 }); }); line(e); }
    if (kind === 'panda') { const e = ell(64, -104, 27, 27); fill(X, e, '#3a3038'); line(e); }
    if (kind === 'hedgehog') { const e = ell(58, -96, 18, 18); fill(X, e, C[0]); clip(X, e, () => wash(X, ell(58, -92, 10, 10), '226,132,126', { a: .6, spread: 2 })); line(e, 7); }
    X.restore(); };
  ear(1); ear(-1);
  // body
  fill(X, body, kind === 'panda' ? '#fbf5e8' : C[0]); clip(X, body, () => { wash(X, [[-70, 80], [70, 80], [70, 130], [-70, 130]], C[1], { a: .4 }); if (kind !== 'panda') fill(X, ell(0, 74, 34, 40), '#fdf6e6'); if (kind === 'panda') { fill(X, [[-70, 0], [70, 0], [70, 40], [-70, 40]], '#3a3038'); } if (kind === 'cat') [-1, 1].forEach((d) => [46, 66].forEach((y) => brush(X, [[d * 66, y], [d * 40, y + 5]], { w: 8, c: '110,98,102', a: .75 }))); }); line(body);
  [-1, 1].forEach((d) => { const f = ell(d * 30, 112, 22, 13); fill(X, f, kind === 'panda' ? '#3a3038' : kind === 'fox' ? '#5b3a33' : C[0]); line(f, 6.5); });
  // paws, small and round, resting on the tummy
  [-1, 1].forEach((d) => { const a = [[d * 58, 34], [d * 60, 56], [d * 42, 74], [d * 22, 72], [d * 20, 58], [d * 38, 48], [d * 44, 30]]; fill(X, a, kind === 'panda' ? '#3a3038' : kind === 'fox' ? '#5b3a33' : C[0]); brush(X, a, { w: 6.5, closed: true }); });
  // head and markings
  fill(X, head, C[0]); clip(X, head, () => {
    wash(X, ell(0, 28, 90, 26), C[1], { a: .32 });
    if (kind === 'fox') { fill(X, [[-100, -30], [-52, -34], [-14, -26], [0, -44], [14, -26], [52, -34], [100, -30], [80, 40], [-80, 40]], '#fdf6e6'); }
    if (kind === 'panda') [-1, 1].forEach((d) => fill(X, ell(d * 38, -44, 25, 29, d * .5), '#3a3038'));
    if (kind === 'cat') { [[-16, -112, -12, -88], [0, -116, 0, -86], [16, -112, 12, -88]].forEach((q) => brush(X, [[q[0], q[1]], [q[2], q[3]]], { w: 9, c: '110,98,102', a: .8 })); fill(X, ell(0, -14, 38, 26), '#f7f0e6'); }
    if (kind === 'hedgehog') { fill(X, [[-100, -150], [100, -150], [90, -62], [44, -92], [0, -72], [-44, -92], [-90, -62]], '#8a6448'); for (let i = 0; i < 12; i++) { const x = -66 + i * 12; brush(X, [[x, -112 + Math.abs(x) * .2], [x + (x > 0 ? 7 : -7), -92 + Math.abs(x) * .12]], { w: 5, a: .65 }); } }
  }); line(head, 9);
  const ex = kind === 'panda' ? 36 : 37; [-1, 1].forEach((d) => { if (kind === 'panda') { fill(X, ell(d * ex, -44, 12, 13), '#fdf6e6'); eye(X, d * ex, -44, 10); } else eye(X, d * ex, -44, 13.5); blush(X, d * 58, -20, 22); });
  const n = [[-9, -26], [0, -29], [9, -26], [0, -15]]; fill(X, n, kind === 'rabbit' ? '#e08a84' : `rgb(${INK})`); if (kind === 'rabbit') brush(X, n, { w: 4, closed: true });
  brush(X, [[-14, -8], [-7, -3], [0, -9]], { w: 4.5, tin: .2, tout: .2 }); brush(X, [[0, -9], [7, -3], [14, -8]], { w: 4.5, tin: .2, tout: .2 });
  if (kind === 'cat' || kind === 'fox') [-1, 1].forEach((d) => [[-20, -26], [-10, -12]].forEach(([y, z]) => brush(X, [[d * 62, y], [d * 98, z - 8]], { w: 3, a: .7 })));
}

// ---------- The lake in layers, in calm colours, so each layer can move by itself. Drawn on a 2400-wide plan. ----------
const HILLS = { day: ['142,176,180', '112,152,156', '92,132,128'], dusk: ['190,166,196', '158,138,178', '134,116,156'], night: ['112,132,172', '84,106,150', '62,82,124'] };
function far(X, t) { reseed(91); const [a, b] = HILLS[t]; mountain(X, 2400, 520, [[-40, 340], [220, 220], [420, 280], [640, 120], [830, 230], [1040, 180], [1280, 280], [1500, 210], [1760, 110], [1990, 220], [2240, 160], [2460, 280]], a, .42, .5); mountain(X, 2400, 560, [[-40, 200], [160, 110], [330, 220], [560, 340], [800, 420], [1050, 380], [1300, 440], [1600, 400], [1860, 300], [2080, 180], [2260, 250], [2460, 160]], b, .5, .55); }
function near(X, t) { reseed(97); const c = HILLS[t][2]; mountain(X, 2400, 420, [[1500, 430], [1700, 372], [1900, 290], [2080, 200], [2250, 150], [2460, 110]], c, .62, .6); mountain(X, 2400, 420, [[-40, 150], [120, 200], [320, 290], [520, 366], [760, 430]], c, .62, .6); }
function waves(X) { reseed(55); for (let i = 0; i < 60; i++) { const y = 20 + Math.pow(R(), 1.2) * 460, x = R() * 2300, l = 60 + R() * 220 * (.5 + y / 480); brush(X, [[x, y], [x + l * .5, y + R() * 5 - 2], [x + l, y]], { w: 2.5 + R() * 5, c: '255,255,255', a: .35 + R() * .35, dry: .35, tin: .3, tout: .4 }); } for (let i = 0; i < 26; i++) { const y = 20 + R() * 440, x = R() * 2300, l = 50 + R() * 160; brush(X, [[x, y], [x + l, y]], { w: 2.5, c: '92,124,140', a: .28, dry: .4, tin: .3, tout: .4 }); } }
function willow(X) { reseed(61); const t = [[20, 1000], [46, 760], [10, 520], [70, 300], [40, 60], [70, -60], [110, -60], [80, 60], [110, 300], [50, 520], [86, 760], [60, 1000]]; fill(X, t, '#8a7a78');
  [[[76, 350], [120, 240], [190, 180]], [[70, 190], [120, 100], [220, 40]]].forEach((b) => brush(X, b, { w: 40, c: '138,122,120', a: 1, tin: .01, tout: .8, wob: .1 }));
  brush(X, [[40, 1010], [66, 760], [30, 520], [90, 300], [60, 60], [90, -60]], { w: 62, c: '104,88,94', a: .7, dry: .3, tin: .02, tout: .05 }); brush(X, [[72, 330], [190, 180], [360, 110], [560, 90]], { w: 22, c: '104,88,94', a: .9, dry: .2 }); brush(X, [[66, 160], [220, 40], [420, -10]], { w: 18, c: '104,88,94', a: .9, dry: .2 }); }
function fronds(X) { reseed(63); [[150, 214, 330], [214, 164, 420], [276, 138, 300], [330, 118, 450], [396, 104, 330], [450, 96, 400], [508, 92, 270], [556, 90, 340], [260, 22, 180], [350, 4, 210], [120, 250, 260]].forEach(([x, y, l]) => { const b = 16 + R() * 34, P = [[x, y], [x + b * .5, y + l * .35], [x + b, y + l * .7], [x + b * .8, y + l]]; brush(X, P, { w: 3.4, c: '104,136,112', a: .9 }); spline(P, 13).forEach((p, i) => { if (i < 2) return; const d = i % 2 ? 1 : -1, q = 17 + R() * 13; brush(X, [[p[0], p[1]], [p[0] + d * q * .5, p[1] + q * .55], [p[0] + d * q * .62, p[1] + q * 1.25]], { w: 6.5, c: R() < .3 ? '92,130,112' : '138,172,132', a: .88, tin: .25, tout: .7 }); }); }); }
function bank(X) { reseed(65); const b = [[-60, 64], [120, 22], [330, 36], [520, 80], [640, 122], [520, 150], [330, 176], [120, 220], [-60, 240]]; fill(X, b, '#b9d0b4'); wash(X, b, '150,184,146', { a: .5, spread: 16, edge: 0 }); clip(X, b, () => { wash(X, [[-60, 150], [240, 130], [620, 122], [380, 190], [-60, 250]], '96,132,122', { a: .5, spread: 26, edge: 0 }); });
  [[70, 200, 58, 24], [220, 182, 44, 20], [470, 146, 36, 15]].forEach(([x, y, a, c]) => { const r = ell(x, y, a, c, .06, 9); fill(X, r, '#ece6dc'); clip(X, r, () => wash(X, ell(x + 8, y + c * .7, a, c * .8), '140,140,156', { a: .5, spread: 6 })); brush(X, r, { w: 4.5, closed: true, c: '84,84,104' }); });
  brush(X, [[-20, 36], [150, 18], [340, 36], [520, 80], [644, 122]], { w: 7, dry: .35, c: '84,108,100' }); for (let i = 0; i < 34; i++) { const x = R() * 440, y = 26 + x * .05 + R() * 12, h = 26 + R() * 44, d = (R() - .5) * 40; brush(X, [[x, y], [x + d * .4, y - h * .6], [x + d, y - h]], { w: 4 + R() * 4, c: R() < .5 ? '104,142,114' : '84,116,104', a: .85, tin: .02, tout: .8 }); } }
function pond(X) { reseed(67); [[520, 330], [560, 350], [488, 360], [596, 320]].forEach(([x, y], i) => { const h = 270 + i * 46; brush(X, [[x, y], [x - 8, y - h * .5], [x - 24 + i * 12, y - h]], { w: 7, c: '112,142,112', tin: .02, tout: .1 }); brush(X, [[x - 24 + i * 12, y - h + 4], [x - 28 + i * 13, y - h - 74]], { w: 22, c: '166,124,104', tin: .1, tout: .12, wob: .15 }); brush(X, [[x, y], [x + 40, y - 130], [x + 90 - i * 30, y - 210]], { w: 13, c: '132,166,122', tin: .02, tout: .8 }); });
  const p = (x, y, a, c) => { const e = ell(x, y, a, c, 0, 16); fill(X, e, '#9cc3ae'); wash(X, e, '104,152,136', { a: .5, spread: a * .05 }); clip(X, e, () => { for (let i = 0; i < 9; i++) { const t = i / 9 * TAU + .3; brush(X, [[x, y], [x + Math.cos(t) * a * .92, y + Math.sin(t) * c * .92]], { w: 2.4, a: .6, dry: .2, c: '78,122,110' }); } }); brush(X, e, { w: 3.2, closed: true, c: '78,122,110', a: .7 }); };
  p(390, 400, 170, 46); p(560, 470, 140, 36); p(130, 480, 110, 26); X.save(); X.translate(430, 304); X.scale(1.18, 1.18); lotus(X, 1, { stem: 90 }); X.restore(); X.save(); X.translate(305, 330); X.scale(.8, .8); lotus(X, .5, { s: 8, stem: 76 }); X.restore(); X.save(); X.translate(120, 400); X.scale(.62, .62); lotus(X, 0, { s: 9, stem: 120 }); X.restore(); }
function cloud(X) { reseed(71); [[190, 120, 150, 40], [330, 90, 130, 52], [450, 122, 130, 36]].forEach(([x, y, a, b]) => wash(X, ell(x, y, a, b), '255,255,255', { a: .62, spread: 16, edge: 0 })); brush(X, [[70, 136], [200, 150], [360, 142], [560, 146]], { w: 7, c: '160,176,196', a: .35, dry: .5, tin: .3, tout: .5 }); }
// ---------- Pip's feathers: how a question felt, with no words. ----------
function feather(X, c, base, tilt) {
  reseed(83); X.save(); X.rotate(tilt); const v = [[0, 96], [-26, 62], [-44, 10], [-40, -48], [-14, -98], [6, -116], [26, -84], [40, -30], [36, 26], [20, 72]];
  fill(X, v, base); clip(X, v, () => { wash(X, v, c, { a: .45, spread: 8 }); wash(X, ell(-4, -84, 46, 46), c, { a: .5, spread: 10 }); for (let i = 0; i < 13; i++) { const y = 78 - i * 14; brush(X, [[0, y], [-22, y - 16], [-46, y - 26]], { w: 2.6, c, a: .85, tin: .05, tout: .5 }); brush(X, [[2, y - 4], [22, y - 20], [44, y - 32]], { w: 2.6, c, a: .85, tin: .05, tout: .5 }); } });
  brush(X, v, { w: 6, closed: true }); brush(X, [[4, 134], [0, 60], [-2, -20], [4, -92]], { w: 6.5, tin: .03, tout: .5 });
  brush(X, [[-42, 14], [-22, 6]], { w: 5 }); brush(X, [[39, -20], [22, -20]], { w: 5 }); X.restore();
}
