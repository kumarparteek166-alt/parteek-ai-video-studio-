// Full-panel pictures for the board story: comparison, soil cut-away, gas balls, graph, day chart, checklist.
// Everything is drawn inside x 40..1040, y 260..1300.
import { person } from './cast.js';
import { round, circle, textBlock } from './engine.js';

export const PANELS = ['versus', 'soil', 'balls', 'graph', 'days', 'recap'];
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => 1 - Math.pow(1 - clamp(x), 3);
const chip = (c, text, x, y, w, fill, color = '#fff', size = 36, h = 76) => {
  round(c, x - w / 2, y - h / 2, w, h, h / 2, fill);
  textBlock(c, text, x, y + 2, w - 36, size, color, 1, 900);
};
const dark = (c) => {
  const g = c.createLinearGradient(0, 260, 0, 1300); g.addColorStop(0, '#17553a'); g.addColorStop(1, '#0b2a1c');
  c.fillStyle = g; c.fillRect(40, 260, 1000, 1040);
};
const pair = (s, mark) => { const i = s.indexOf(mark); return i < 0 ? [s, ''] : [s.slice(0, i).trim(), s.slice(i + 1).trim()]; };

// "नाम: पहला कदम > दूसरा कदम" | "नाम: ..." | optional "सही 1" or "सही 2"
function versus(c, items, local, t) {
  dark(c);
  const right = Number(/सही\s*([12१२])/.exec(items[2] || '')?.[1].replace('१', '1').replace('२', '2')) || 0;
  [0, 1].forEach((n) => {
    const [name, plan] = pair(items[n] || '', ':'), [first, second] = pair(plan, '>');
    const x = n ? 790 : 290, k = ease((local - n * 0.5) / 0.5), known = right && local > 2.5, win = known && right === n + 1;
    c.save(); c.globalAlpha = k * (known && !win ? 0.45 : 1); c.translate(0, (1 - k) * 80);
    round(c, x - 215, 320, 430, 950, 36, '#ffffff14');
    c.lineWidth = win ? 14 : 5; c.strokeStyle = win ? '#4ade80' : '#d98e04'; c.beginPath(); c.roundRect(x - 215, 320, 430, 950, 36); c.stroke();
    person(c, n ? 'kisan2' : 'ramu', { x, y: 830, scale: 0.48, t: t + n, pose: 'explain', mood: 'happy' });
    chip(c, name, x, 895, 380, '#d98e04', '#1c1400');
    chip(c, first, x, 1000, 390, '#fff', '#14532d', 40, 90);
    if (second) { textBlock(c, '⬇', x, 1085, 80, 56, '#fff', 1); chip(c, second, x, 1170, 390, '#ffca45', '#1c1400', 40, 90); }
    if (win) { circle(c, x + 175, 355, 52, '#16a34a'); textBlock(c, '✓', x + 175, 360, 80, 70, '#fff', 1, 900); }
    c.restore();
  });
  circle(c, 540, 600, 92 + Math.sin(t * 4) * 5, '#d32f2f');
  textBlock(c, 'सही कौन?', 540, 602, 150, 46, '#fff', 2, 900);
}

function wheat(c, x, y, t) {
  c.lineCap = 'round';
  c.strokeStyle = '#ece5cf'; c.lineWidth = 5;
  for (const [dx, dy] of [[-105, 130], [-55, 210], [-10, 250], [45, 200], [100, 140]]) {
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + dx * 0.35, y + dy * 0.6, x + dx, y + dy); c.stroke();
    c.lineWidth = 3; c.beginPath(); c.moveTo(x + dx * 0.55, y + dy * 0.62); c.lineTo(x + dx * 0.55 + (dx < 0 ? -38 : 38), y + dy * 0.75); c.stroke(); c.lineWidth = 5;
  }
  c.strokeStyle = '#43a047'; c.lineWidth = 12;
  [[-90, -170], [-40, -260], [5, -200], [50, -270], [95, -150]].forEach(([dx, dy], i) => {
    const sway = Math.sin(t * 2 + i + x) * 8;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + dx * 0.3, y + dy * 0.8, x + dx + sway, y + dy); c.stroke();
  });
}

// items: mode (दाना / गैस / पानी / रेतीली) | heading | note
function soil(c, items, local, t) {
  const [mode = '', head = '', note = ''] = items, gas = /गैस/.test(mode), water = /पानी/.test(mode), sandy = /रेत/.test(mode);
  const ground = 720;
  const sky = c.createLinearGradient(0, 260, 0, ground); sky.addColorStop(0, '#7ec8ee'); sky.addColorStop(1, '#e3f4fb');
  c.fillStyle = sky; c.fillRect(40, 260, 1000, ground - 260);
  const earth = c.createLinearGradient(0, ground, 0, 1300);
  earth.addColorStop(0, sandy ? '#e2c58d' : '#7a4a24'); earth.addColorStop(1, sandy ? '#c9a466' : '#3b2110');
  c.fillStyle = earth; c.fillRect(40, ground, 1000, 1300 - ground);
  for (let i = 0; i < 70; i++) circle(c, 70 + ((i * 137) % 940), ground + 40 + ((i * 89) % 520), 3 + (i % 3) * 2, sandy ? '#a8854f' : '#9a6a3d');
  wheat(c, 250, ground, t); wheat(c, 830, ground, t);
  // urea granules: lying on top, or carried down by water
  const sink = water || sandy ? ease((local - 0.8) / 3) * (sandy ? 300 : 150) : 0;
  if (!gas) for (let i = 0; i < 12; i++) circle(c, 390 + (i % 6) * 62 + (i > 5 ? 28 : 0), ground - 8 + (i > 5 ? 26 : 0) + sink, 14, '#fff');
  else {
    for (let i = 0; i < 16; i++) circle(c, 370 + (i % 8) * 48, ground - 6 + (i % 2) * 8, 9, '#ffffffaa');
    for (let i = 0; i < 8; i++) {
      const k = (local * 0.28 + i / 8) % 1, x = 390 + ((i * 97) % 320) + Math.sin(t * 2 + i) * 18;
      c.globalAlpha = 1 - k; circle(c, x, ground - 20 - k * 330, 36, '#c6e05a'); textBlock(c, 'NH₃', x, ground - 18 - k * 330, 66, 28, '#22330a', 1, 900); c.globalAlpha = 1;
    }
  }
  if (water) for (let i = 0; i < 22; i++) {
    const k = (t * 0.55 + i * 0.137) % 1, x = 90 + ((i * 211) % 900), y = 330 + k * (ground - 320);
    c.fillStyle = '#1e88e5'; c.beginPath(); c.moveTo(x, y - 26); c.quadraticCurveTo(x + 17, y + 6, x, y + 12); c.quadraticCurveTo(x - 17, y + 6, x, y - 26); c.fill();
  }
  if (head) chip(c, head, 540, 325, 860, gas ? '#d32f2f' : water ? '#2e7d32' : sandy ? '#7b4a1c' : '#14532d', '#fff', 40);
  if (note) { c.globalAlpha = ease((local - 1) / 0.5); chip(c, note, 540, 1180, 880, '#ffca45', '#1c1400', 40, 88); c.globalAlpha = 1; }
}

// items: heading | ball text | caption
function balls(c, items, local, t) {
  const [head = '', ball = '', note = ''] = items;
  dark(c);
  chip(c, head, 540, 360, 880, '#ffca45', '#1c1400', 44, 92);
  [[270, 640], [540, 570], [810, 660]].forEach(([x, y], i) => {
    const k = ease((local - 0.4 - i * 0.35) / 0.5), r = 120 * k, by = y + Math.sin(t * 2 + i * 2) * 18;
    if (!r) return;
    circle(c, x, by, r, /\+|⁺/.test(ball) ? '#e09a1f' : '#c6e05a');
    textBlock(c, ball, x, by + 4, r * 1.7, 66 * k, '#1d2a08', 1, 900);
    if (/\+|⁺/.test(ball)) { circle(c, x + r * 0.72, by - r * 0.72, 38 * k, '#d32f2f'); textBlock(c, '+', x + r * 0.72, by - r * 0.72 + 3, 60, 58 * k, '#fff', 1, 900); }
  });
  if (note) { c.globalAlpha = ease((local - 1.5) / 0.5); chip(c, note, 540, 930, 820, '#eef7d0', '#14532d', 48, 104); c.globalAlpha = 1; }
}

// items: heading | label=value | label=value . Only the numbers the writer typed are shown.
function graph(c, items, local) {
  const [head = '', ...rest] = items;
  dark(c);
  chip(c, head, 540, 355, 900, '#ffffff1f', '#ffca45', 42, 96);
  const bars = rest.map((s) => pair(s, '=')).map(([label, value]) => ({ label, value, n: parseFloat(value.replace(/[०-९]/g, (d) => d.charCodeAt(0) - 2406).replace(/[^\d.]/g, '')) || 0 })).slice(0, 3);
  const top = Math.max(...bars.map((b) => b.n), 1), w = 200, gap = 840 / Math.max(1, bars.length);
  c.fillStyle = '#ffffff66'; c.fillRect(100, 1150, 880, 5);
  bars.forEach((b, i) => {
    const k = ease((local - 0.5 - i * 0.9) / 0.9), x = 120 + gap * (i + 0.5), h = 560 * (b.n / top) * k;
    round(c, x - w / 2, 1150 - h, w, h, 14, b.n === top ? '#3ddc6d' : '#9ea7a1');
    if (k > 0.9) textBlock(c, b.value, x, 1100 - h, 300, 50, b.n === top ? '#ffca45' : '#fff', 1, 900);
    textBlock(c, b.label, x, 1210, gap - 20, 36, '#fff', 2);
  });
}

// items: heading | name=days | name=days | note
function days(c, items, local) {
  const [head = '', ...rest] = items;
  dark(c);
  textBlock(c, '⏰ ' + head, 540, 350, 900, 62, '#ffca45', 1, 900);
  const rows = rest.filter((s) => s.includes('=')).slice(0, 3), note = rest.find((s) => !s.includes('='));
  rows.forEach((s, i) => {
    const [name, when] = pair(s, '='), k = ease((local - 0.3 - i * 1) / 0.5), y = 440 + i * 235, edge = ['#ffca45', '#4ade80', '#60a5fa'][i];
    c.globalAlpha = k;
    round(c, 110 - (1 - k) * 200, y, 860, 195, 30, '#ffffff14');
    c.strokeStyle = edge; c.lineWidth = 6; c.beginPath(); c.roundRect(110 - (1 - k) * 200, y, 860, 195, 30); c.stroke();
    textBlock(c, '💧 ' + name, 540, y + 55, 800, 40, '#fff', 1);
    textBlock(c, when, 540, y + 135, 800, 76, edge, 1, 900);
    c.globalAlpha = 1;
  });
  if (note) { c.globalAlpha = ease((local - 0.5 - rows.length) / 0.5); chip(c, note, 540, 1210, 880, '#d98e04', '#1c1400', 40, 88); c.globalAlpha = 1; }
}

// items: up to 4 things to remember
function recap(c, items, local, t) {
  dark(c);
  textBlock(c, '📝 याद रखें', 540, 345, 800, 62, '#ffca45', 1, 900);
  items.slice(0, 4).forEach((item, i) => {
    const k = ease((local - 0.3 - i * 0.6) / 0.5), y = 420 + i * 122;
    c.globalAlpha = k;
    round(c, 90 - (1 - k) * 200, y, 900, 104, 24, '#fffbef');
    circle(c, 152 - (1 - k) * 200, y + 52, 32, '#16a34a'); textBlock(c, '✓', 152 - (1 - k) * 200, y + 55, 50, 42, '#fff', 1, 900);
    textBlock(c, item, 570 - (1 - k) * 200, y + 54, 750, 40, '#14532d', 2);
    c.globalAlpha = 1;
  });
  person(c, 'ramu', { x: 310, y: 1280, scale: 0.41, t, pose: 'happy', mood: 'happy' });
  person(c, 'dukandar', { x: 770, y: 1280, scale: 0.41, t: t + 1, pose: 'namaste', mood: 'happy' });
}

const DRAW = { versus, soil, balls, graph, days, recap };
export const paintPanel = (c, board, local, t) => DRAW[board.type](c, board.items, Math.max(0, local), t);
