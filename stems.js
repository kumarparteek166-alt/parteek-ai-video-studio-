// Tree-trunk pictures: painting a trunk (तना), a row of tree kinds (कतार), and four things poured into a bucket (मिश्रण).
// Drawn inside x 40..1040, y 260..1300. Teaching pictures, not photographs.
import { round, circle, textBlock } from './engine.js';
import { person } from './cast.js';

export const PANELS4 = ['तना', 'कतार', 'मिश्रण', 'मात्रा'];
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => 1 - Math.pow(1 - clamp(x), 3);
const fract = (x) => x - Math.floor(x);
const hash = (n) => fract(Math.sin(n * 12.9898 + 3.1) * 43758.5453);
const pair = (s, mark) => { const i = s.indexOf(mark); return i < 0 ? [s.trim(), ''] : [s.slice(0, i).trim(), s.slice(i + 1).trim()]; };
const chip = (c, text, x, y, w, fill, color = '#fff', size = 34, h = 64) => { round(c, x - w / 2, y - h / 2, w, h, h / 2, fill); textBlock(c, text, x, y + 2, w - 30, size, color, 1, 900); };
const PASTE = '#dce8f3', GROUND = 1190;

function scenery(c, y0) {
  const sky = c.createLinearGradient(0, 260, 0, y0); sky.addColorStop(0, '#a9dcf3'); sky.addColorStop(1, '#e8f6e0'); c.fillStyle = sky; c.fillRect(40, 260, 1000, y0 - 260);
  c.fillStyle = '#7dbf5a'; c.fillRect(40, y0 - 60, 1000, 40);
  const g = c.createLinearGradient(0, y0 - 20, 0, 1300); g.addColorStop(0, '#5aa33a'); g.addColorStop(1, '#3a7a26'); c.fillStyle = g; c.fillRect(40, y0 - 20, 1000, 1300 - y0 + 20);
}
function trunkBody(c, x, top, bottom, w) {
  c.beginPath(); c.moveTo(x - w / 2 + 8, top); c.lineTo(x + w / 2 - 8, top); c.lineTo(x + w / 2 + 10, bottom); c.lineTo(x - w / 2 - 10, bottom); c.closePath();
}
function crown(c, kind, x, y, k = 1) {
  c.save(); c.translate(x, y); c.scale(k, k);
  if (kind === 'popular') { [[0, -20, 70, 120], [-20, 70, 60, 90], [22, 90, 58, 85], [0, 150, 55, 70]].forEach(([dx, dy, rx, ry]) => { c.beginPath(); c.ellipse(dx, dy - 90, rx, ry, 0, 0, 7); c.fillStyle = '#3f9a3c'; c.fill(); }); }
  else if (kind === 'safeda') { [[-60, 0], [50, -20], [-30, 60], [40, 70], [0, 20]].forEach(([dx, dy], i) => { c.save(); c.translate(dx, dy - 40); c.rotate(dx * 0.008); c.beginPath(); c.ellipse(0, 40, 26, 90, 0, 0, 7); c.fillStyle = i % 2 ? '#6fae5b' : '#86bd6d'; c.fill(); c.restore(); }); }
  else { circle(c, 0, -20, 120, '#2f7a33'); circle(c, -70, 30, 80, '#3a8a3a'); circle(c, 70, 30, 84, '#3a8a3a'); circle(c, 0, -80, 70, '#45994a'); }
  c.restore();
}

// ---- तना: items = heading | before label | after label | note ----
function trunk(c, items, local, t) {
  const [head = '', before = 'बिना देखभाल', after = 'देखभाल के बाद', note = ''] = items, X = 540, TOP = 470;
  scenery(c, GROUND + 50);
  [[120, 0.7], [250, 0.55], [860, 0.6], [960, 0.75]].forEach(([x, s]) => { round(c, x - 14 * s, 620, 28 * s, 620, 6, '#9b8b73'); round(c, x - 15 * s, 1040, 30 * s, 200, 4, '#e8e6dc'); circle(c, x, 610, 90 * s, '#6fae5b'); });
  const p = ease((local - 1.7) / 3.2), topY = GROUND - p * 470, done = p >= 1;
  // trunk and bark
  crown(c, 'popular', X, 380, 1.05);
  trunkBody(c, X, TOP, GROUND, 150); const tg = c.createLinearGradient(X - 80, 0, X + 80, 0); tg.addColorStop(0, '#6e5232'); tg.addColorStop(0.5, '#9a7a52'); tg.addColorStop(1, '#6e5232'); c.fillStyle = tg; c.fill();
  c.save(); trunkBody(c, X, TOP, GROUND, 150); c.clip();
  c.strokeStyle = '#3e2a14'; c.lineWidth = 5; c.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const y = 520 + i * 75 + hash(i) * 20, x = X - 55 + hash(i + 9) * 110; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 18, y + 22); c.lineTo(x - 6, y + 42); c.lineTo(x + 12, y + 66); c.stroke(); }
  for (let i = 0; i < 7; i++) circle(c, X - 50 + hash(i + 30) * 100, 560 + hash(i + 40) * 600, 12 + hash(i + 50) * 10, '#c9c3a4aa');
  for (let i = 0; i < 6; i++) { const ph = fract(local * 0.18 + hash(i + 60)), x = X - 55 + hash(i + 70) * 110 + Math.sin(local * 3 + i) * 6, y = 1150 - ph * 620; c.save(); c.translate(x, y); c.fillStyle = '#1a1208'; c.beginPath(); c.ellipse(0, 0, 7, 12, 0, 0, 7); c.fill(); c.strokeStyle = '#1a1208'; c.lineWidth = 2; for (const d of [-1, 1]) for (let l = -1; l <= 1; l++) { c.beginPath(); c.moveTo(0, l * 5); c.lineTo(d * 13, l * 8 + Math.sin(local * 14 + i) * 3); c.stroke(); } c.restore(); }
  // paste coat, painted from the ground upwards
  if (p > 0) {
    c.fillStyle = PASTE; c.fillRect(X - 120, topY, 240, GROUND - topY + 20);
    c.fillStyle = '#ffffffaa'; for (let i = 0; i < 6; i++) c.fillRect(X - 60 + i * 20, topY + 12, 8, GROUND - topY - 10);
    c.fillStyle = '#9ec3e2'; c.fillRect(X - 120, topY, 240, 10);
  }
  c.restore();
  if (p > 0) { c.beginPath(); c.moveTo(X - 70, GROUND); c.lineTo(X - 74, topY + 4); c.strokeStyle = '#ffffff00'; c.stroke(); }
  // sun rays: hit the bark before, bounce away after the coat
  for (let i = 0; i < 3; i++) {
    const y = 760 + i * 120, ex = X + 78, sx = 900 - i * 20, sy = y - 210, f = fract(local * 0.5 + i * 0.3), coated = y > topY + 30;
    c.save(); c.lineCap = 'round'; c.lineWidth = 9;
    c.strokeStyle = coated ? '#ffd54a' : '#e53935'; c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex + 16, y); c.stroke();
    if (coated) { c.globalAlpha = 0.85; c.strokeStyle = '#fff3b0'; c.setLineDash([16, 14]); c.lineDashOffset = -local * 40; c.beginPath(); c.moveTo(ex + 16, y); c.lineTo(ex + 150, y - 160 + f * 0); c.stroke(); }
    c.restore();
  }
  circle(c, 950, 360, 50, '#ffe27a'); circle(c, 950, 360, 68, '#ffe27a44');
  // Rampal paints with the brush (his arm reaches the brush tip; the tip stays inside his reach)
  const SC = 0.62, PX = X - 250, PY = GROUND + 10, BY = done ? 1000 : Math.max(topY, 930) + (p > 0 ? Math.sin(local * 8) * 22 : 0), BX = X - 78 + (p > 0 && !done ? Math.sin(local * 8 + 1) * 6 : 0);
  person(c, 'ramu', { x: PX, y: PY, scale: SC, t, look: 0.7, mouth: 0, reach: p > 0 || done ? [(BX - PX) / SC, (BY - PY) / SC] : null, pose: p > 0 ? undefined : 'explain' });
  chip(c, head, 540, 335, 920, '#fff8e1', '#17362a', 50, 96);
  const label = done ? after : before;
  chip(c, label, 250, 470, 400, done ? '#2e7d32' : '#c62828', '#fff', 38, 72);
  if (done) { c.save(); c.translate(500, 470); c.strokeStyle = '#2e7d32'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(-24, 0); c.lineTo(-6, 20); c.lineTo(30, -24); c.stroke(); c.restore(); }
  if (note) { c.globalAlpha = ease((local - 5.3) / 0.6); chip(c, note, 540, 1248, 900, '#ffca45', '#1c1400', 40, 84); c.globalAlpha = 1; }
}

// ---- कतार: items = heading | tree name | tree name | tree name (पॉपलर / सफेदा / आम recognised) ----
function row(c, items, local, t) {
  const [head = '', ...names] = items, list = (names.length ? names : ['पॉपलर', 'सफेदा']).slice(0, 3), n = list.length;
  scenery(c, GROUND + 20);
  const xs = n === 1 ? [540] : n === 2 ? [320, 760] : [200, 540, 880];
  list.forEach((name, i) => {
    const x = xs[i], kind = /सफेद|यूकेलिप्ट|लिप्टस|लिप्टिस/.test(name) ? 'safeda' : /आम|फल|बाग/.test(name) ? 'mango' : 'popular', k = ease((local - i * 0.5) / 0.5);
    c.save(); c.globalAlpha = k; const w = kind === 'mango' ? 70 : 54, top = kind === 'mango' ? 760 : 620;
    trunkBody(c, x, top, GROUND, w); c.fillStyle = kind === 'safeda' ? '#b9a98c' : '#86693f'; c.fill();
    crown(c, kind, x, kind === 'mango' ? 640 : 480, n === 3 ? 0.9 : 1.1);
    const p = ease((local - 1.2 - i * 0.9) / 0.8), h = 230 * p;
    if (p > 0) { c.fillStyle = PASTE; c.fillRect(x - w / 2 - 9, GROUND - h, w + 18, h + 6); c.fillStyle = '#9ec3e2'; c.fillRect(x - w / 2 - 9, GROUND - h, w + 18, 7); }
    if (p >= 1) { c.strokeStyle = '#2e7d32'; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 90, GROUND - 120); c.lineTo(x - 72, GROUND - 100); c.lineTo(x - 42, GROUND - 140); c.stroke(); }
    c.restore();
    chip(c, name, x, 1248, n === 3 ? 270 : 360, '#17362a', '#ffd54a', 40, 72);
  });
  chip(c, head, 540, 335, 920, '#fff8e1', '#17362a', 50, 96);
}

// ---- मिश्रण: items = heading | name=role | name=role ... (up to 4) ----
const ING = [['#f7f7f2', '#9e9e94'], ['#2a7fd4', '#0d4a8a'], ['#f2b705', '#a87c00'], ['#4caf50', '#1f6b2e']];
function icon(c, i, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (i === 0) { [[-30, 10, 26], [14, 16, 30], [-4, -22, 24]].forEach(([dx, dy, r]) => { round(c, dx - r, dy - r * 0.8, r * 2, r * 1.6, r * 0.5, '#f7f7f2'); c.strokeStyle = '#b8b8ae'; c.lineWidth = 3; c.stroke(); }); }
  else if (i === 1) { [[-26, 6, 1], [20, 14, 1.15], [-2, -24, 0.9]].forEach(([dx, dy, k]) => { c.beginPath(); c.moveTo(dx, dy - 30 * k); c.lineTo(dx + 24 * k, dy); c.lineTo(dx, dy + 30 * k); c.lineTo(dx - 24 * k, dy); c.closePath(); c.fillStyle = '#2a7fd4'; c.fill(); c.strokeStyle = '#a9d4ff'; c.lineWidth = 3; c.stroke(); }); }
  else { const col = ING[i][0]; c.beginPath(); c.moveTo(0, -48); c.bezierCurveTo(44, 6, 40, 44, 0, 44); c.bezierCurveTo(-40, 44, -44, 6, 0, -48); c.fillStyle = col; c.fill(); c.strokeStyle = ING[i][1]; c.lineWidth = 4; c.stroke(); c.beginPath(); c.ellipse(-12, 8, 7, 14, 0.4, 0, 7); c.fillStyle = '#ffffff88'; c.fill(); if (i === 3) { c.beginPath(); c.moveTo(0, -60); c.quadraticCurveTo(22, -78, 36, -62); c.quadraticCurveTo(16, -52, 0, -60); c.fillStyle = '#2e7d32'; c.fill(); } }
  c.restore();
}
function mix(c, items, local, t) {
  const [head = '', ...rest] = items, list = rest.slice(0, 4), n = Math.max(list.length, 1);
  c.fillStyle = '#e9efe0'; c.fillRect(40, 260, 1000, 1040);
  chip(c, head, 540, 335, 920, '#fff8e1', '#17362a', 50, 96);
  const at = (i) => 0.4 + i * 0.7, stirAt = at(n - 1) + 0.9, ready = ease((local - stirAt - 0.7) / 0.6);
  const BX = 540, BT = 930, BB = 1170, xs = list.map((_, i) => (n === 1 ? 540 : n === 2 ? 340 + i * 400 : 170 + i * (700 / (n - 1))));
  // ingredient cards and falling icons
  list.forEach((item, i) => {
    const [name, role] = pair(item, '='), x = xs[i], k = ease((local - i * 0.25) / 0.4), fall = clamp((local - at(i)) / 0.8), gone = fall >= 1;
    c.save(); c.globalAlpha = k;
    round(c, x - 115, 405, 230, 330, 28, '#ffffff'); circle(c, x, 585, 72, '#e3eaee'); c.lineWidth = 5; c.strokeStyle = ING[i][1]; c.beginPath(); c.roundRect(x - 115, 405, 230, 330, 28); c.stroke();
    chip(c, name, x, 455, 210, ING[i][1], '#fff', 34, 58);
    textBlock(c, role, x, 690, 200, 30, '#17362a', 3, 800);
    c.restore();
    if (!gone) { const y = lerp(585, BT + 40, fall * fall), sc = 1.2 - 0.5 * fall, xx = lerp(x, BX + (i - (n - 1) / 2) * 30, fall); c.globalAlpha = k; icon(c, i, xx, y, sc); c.globalAlpha = 1; }
  });
  // bucket
  const level = clamp((local - 0.9) / (at(n - 1) + 0.9 - 0.9)), fillY = BB - 15 - (BB - BT - 40) * (0.15 + 0.55 * level) * (list.length ? 1 : 0);
  c.save(); c.beginPath(); c.moveTo(BX - 210, BT); c.lineTo(BX + 210, BT); c.lineTo(BX + 160, BB); c.lineTo(BX - 160, BB); c.closePath(); c.clip();
  c.fillStyle = '#eef3f7'; c.fillRect(BX - 220, BT, 440, 260);
  if (local > at(0) + 0.7) {
    const mixed = ease((local - stirAt) / 0.9), col = mixColor(mixed);
    c.fillStyle = col; c.beginPath(); c.moveTo(BX - 220, fillY + Math.sin(local * 4) * 4); for (let x = -220; x <= 220; x += 20) c.lineTo(BX + x, fillY + Math.sin(local * 4 + x * 0.05) * 5); c.lineTo(BX + 220, BB); c.lineTo(BX - 220, BB); c.closePath(); c.fill();
    if (mixed > 0.05 && mixed < 1) { c.strokeStyle = '#ffffffaa'; c.lineWidth = 9; c.beginPath(); for (let a = 0; a < 9; a += 0.2) c.lineTo(BX + Math.cos(a + local * 5) * (10 + a * 9), fillY + 40 + Math.sin(a + local * 5) * (4 + a * 2)); c.stroke(); }
  }
  c.restore();
  c.strokeStyle = '#90a4ae'; c.lineWidth = 10; c.lineJoin = 'round'; c.beginPath(); c.moveTo(BX - 210, BT); c.lineTo(BX - 160, BB); c.lineTo(BX + 160, BB); c.lineTo(BX + 210, BT); c.stroke(); round(c, BX - 226, BT - 12, 452, 24, 12, '#b0bec5');
  if (ready > 0) { c.globalAlpha = ready; chip(c, 'तैयार पेस्ट — बस ब्रश से लगाएँ', 540, 1248, 900, '#2e7d32', '#fff', 42, 88); c.globalAlpha = 1; }
}
const lerp = (a, b, k) => a + (b - a) * k;
function mixColor(k) { const a = [190, 200, 205], b = [220, 232, 243]; return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k))).join(',')})`; }

// ---- मात्रा: items = heading | paste label | water label | how many trees | how often ----
function amount(c, items, local, t) {
  const [head = '', paste = '5 लीटर पेस्ट', water = '5 लीटर पानी', trees = 'लगभग 300 पेड़', often = 'साल में 2 बार'] = items;
  c.fillStyle = '#e9efe0'; c.fillRect(40, 260, 1000, 1040);
  chip(c, head, 540, 335, 920, '#fff8e1', '#17362a', 50, 96);
  const k1 = ease((local - 0.2) / 0.5), k2 = ease((local - 0.9) / 0.5), k3 = ease((local - 1.8) / 0.5);
  // tub + water jug
  c.save(); c.globalAlpha = k1; c.translate(0, (1 - k1) * 50);
  c.beginPath(); c.moveTo(150, 450); c.lineTo(400, 450); c.lineTo(375, 640); c.lineTo(175, 640); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 6; c.strokeStyle = '#90a4ae'; c.stroke();
  round(c, 165, 500, 220, 90, 12, '#2a7fd4'); round(c, 140, 432, 270, 26, 12, '#dfe6ea');
  textBlock(c, 'APEX Super', 275, 530, 200, 30, '#ffffff', 1, 900); textBlock(c, 'Stem Paste', 275, 566, 200, 26, '#ffd54a', 1, 900);
  chip(c, paste, 275, 690, 330, '#1565c0', '#fff', 34, 60); c.restore();
  c.save(); c.globalAlpha = k2; c.translate(0, (1 - k2) * 50); textBlock(c, '+', 540, 540, 80, 100, '#17362a', 1, 900);
  c.beginPath(); c.moveTo(805, 440); c.bezierCurveTo(900, 540, 930, 610, 805, 645); c.bezierCurveTo(680, 610, 710, 540, 805, 440); c.fillStyle = '#4aa6e6'; c.fill(); c.strokeStyle = '#1d7fc4'; c.lineWidth = 6; c.stroke();
  textBlock(c, '5 L', 805, 565, 120, 48, '#ffffff', 1, 900); chip(c, water, 805, 690, 330, '#1d7fc4', '#fff', 34, 60); c.restore();
  // trees covered
  c.save(); c.globalAlpha = k3; textBlock(c, '⬇', 540, 760, 80, 60, '#17362a', 1, 900); c.restore();
  const shown = Math.floor(ease((local - 2.2) / 1.6) * 60);
  for (let i = 0; i < 60; i++) {
    if (i >= shown) break; const col = i % 12, rw = Math.floor(i / 12), x = 95 + col * 77.5, y = 820 + rw * 56;
    round(c, x - 4, y + 4, 8, 26, 2, '#8a6a45'); round(c, x - 5, y + 20, 10, 12, 2, '#dce8f3'); circle(c, x, y - 2, 14, '#4aa33c');
  }
  if (shown > 0) { c.save(); c.globalAlpha = ease((local - 3.4) / 0.4); chip(c, trees, 540, 1135, 700, '#2e7d32', '#fff', 46, 84); c.restore(); }
  // twice a year
  const k4 = ease((local - 4.2) / 0.5); c.save(); c.globalAlpha = k4;
  chip(c, often, 540, 1248, 720, '#ffca45', '#1c1400', 46, 84);
  c.restore();
}

export const DRAW4 = { 'तना': trunk, 'कतार': row, 'मिश्रण': mix, 'मात्रा': amount };
