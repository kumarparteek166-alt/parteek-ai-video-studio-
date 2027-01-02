// Full-panel pictures for the board story: comparison, soil cut-away, gas balls, graph, day chart, checklist.
// Everything is drawn inside x 40..1040, y 260..1300.
import { person } from './cast.js';
import { round, circle, textBlock } from './engine.js';
import { PANELS2, DRAW2 } from './leaves.js';
import { PANELS3, DRAW3 } from './anim.js';
import { PANELS4, DRAW4 } from './stems.js';

export const PANELS = [...PANELS2, ...PANELS3, ...PANELS4, 'versus', 'soil', 'balls', 'graph', 'days', 'recap', 'field', 'closeup', 'mol', 'yellow', 'paddy', 'tillers', 'checks', 'timeline', 'reasons', 'tank', 'bottles', 'tiles', 'barrel'];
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


// ---- depth scenes: perspective field, leaf-joint close-up, glossy molecules ----
const shade = (c, x0, x1, stops) => { const g = c.createLinearGradient(x0, 0, x1, 0); stops.forEach(([p, col]) => g.addColorStop(p, col)); return g; };

function blade3(c, x, y, len, bend, w, t, pale) {
  const sway = Math.sin(t * 1.7 + x * 0.05) * len * 0.05, tx = x + bend + sway, ty = y - len;
  const g = shade(c, x - w, x + w, pale ? [[0, '#b7d9c6'], [0.5, '#e8f6ee'], [1, '#9ec4b0']] : [[0, '#1f6b2a'], [0.5, '#5cb34a'], [1, '#2a7d32']]);
  c.fillStyle = g; c.beginPath(); c.moveTo(x - w, y);
  c.quadraticCurveTo(x - w * 0.6 + bend * 0.2, y - len * 0.55, tx, ty);
  c.quadraticCurveTo(x + w * 0.6 + bend * 0.5, y - len * 0.5, x + w, y); c.closePath(); c.fill();
  c.strokeStyle = pale ? '#ffffff90' : '#d4f5b655'; c.lineWidth = Math.max(1, w * 0.12);
  c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + bend * 0.35, y - len * 0.55, tx, ty); c.stroke();
}
const tuft = (c, x, y, s, t, pale) => {
  [[-0.5, 1, -0.55], [-0.15, 1.2, -0.2], [0.2, 1.15, 0.25], [0.55, 0.95, 0.6], [0, 1.3, 0.02]].forEach(([dx, h, b], i) =>
    blade3(c, x + dx * 40 * s, y, 260 * h * s, b * 130 * s, 15 * s, t + i, pale));
};

// items: heading | label for the plant on the left | label for the plant on the right
function field(c, items, local, t) {
  const [head = '', left = '', right = ''] = items, horizon = 640, vx = 540;
  const sky = c.createLinearGradient(0, 260, 0, horizon); sky.addColorStop(0, '#5aa9e6'); sky.addColorStop(1, '#dff1fb');
  c.fillStyle = sky; c.fillRect(40, 260, 1000, horizon - 260);
  for (const [x, y, r] of [[200, 400, 70], [320, 380, 95], [440, 410, 62], [780, 340, 80], [900, 370, 60]]) {
    const drift = (x + t * 8) % 1100;
    circle(c, 40 + drift % 1000, y, r, '#ffffffcc'); circle(c, 40 + (drift + r * 0.8) % 1000, y + 10, r * 0.8, '#ffffffcc');
  }
  c.fillStyle = '#9fb8a0'; c.fillRect(40, horizon - 36, 1000, 40); // far trees
  for (let i = 0; i < 14; i++) circle(c, 70 + i * 74, horizon - 36, 26 + (i % 3) * 8, '#6f9a72');
  const ground = c.createLinearGradient(0, horizon, 0, 1300); ground.addColorStop(0, '#9c7a52'); ground.addColorStop(1, '#4a2f18');
  c.fillStyle = ground; c.fillRect(40, horizon, 1000, 1300 - horizon);
  // furrows and plants shrink toward the vanishing point
  for (let r = -6; r <= 6; r++) {
    const spread = r * 230;
    c.strokeStyle = '#2f1d0e55'; c.lineWidth = 3; c.beginPath(); c.moveTo(vx, horizon); c.lineTo(vx + spread * 4.6, 1300); c.stroke();
    for (let k = 0; k < 9; k++) {
      const d = Math.pow((k + 1) / 9, 1.9), y = horizon + d * 640, x = vx + spread * 4.6 * ((y - horizon) / 660);
      if (x < 50 || x > 1030 || y > 1180) continue;
      tuft(c, x, y, 0.08 + d * 0.5, t + r, false);
    }
  }
  const lk = ease(local / 0.6);
  c.save(); c.globalAlpha = lk;
  tuft(c, 250, 1250, 1.0, t, false); tuft(c, 800, 1250, 1.0, t + 2, true);
  const tag = (txt, x, y, fill) => { chip(c, txt, x, y, 400, fill, fill === '#ffca45' ? '#1c1400' : '#fff', 38, 80); };
  c.strokeStyle = '#fff'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(250, 1000); c.lineTo(250, 870); c.moveTo(800, 1000); c.lineTo(800, 870); c.stroke();
  if (left) tag(left, 250, 830, '#2e7d32'); if (right) tag(right, 800, 830, '#d32f2f');
  c.restore();
  const v = c.createRadialGradient(540, 780, 380, 540, 780, 760); v.addColorStop(0, '#0000'); v.addColorStop(1, '#00000055');
  c.fillStyle = v; c.fillRect(40, 260, 1000, 1040);
  if (head) chip(c, head, 540, 325, 880, '#14532dee', '#fff', 40);
}

// items: heading | label for wheat | label for the weed | note. Zoom into the leaf joint.
function closeup(c, items, local, t) {
  const [head = '', left = '', right = '', note = ''] = items;
  const g = c.createRadialGradient(540, 760, 80, 540, 760, 760); g.addColorStop(0, '#d6e8a2'); g.addColorStop(1, '#4f7a2a');
  c.fillStyle = g; c.fillRect(40, 260, 1000, 1040);
  const zoom = 1 + 0.06 * Math.sin(t * 0.8);
  [[300, false], [780, true]].forEach(([x, weed], n) => {
    const k = ease((local - n * 0.5) / 0.7);
    c.save(); c.translate(x, 1230); c.scale(zoom, zoom); c.globalAlpha = k;
    // stem and sheath
    c.fillStyle = shade(c, -95, 95, [[0, '#6f9d3e'], [0.35, '#d9ecb0'], [1, '#5d8a33']]);
    round(c, -95, -560, 190, 560, 50, c.fillStyle);
    c.fillStyle = '#ffffff30'; c.fillRect(-40, -540, 14, 520);
    // blade leaving the collar
    c.fillStyle = shade(c, 0, 330, [[0, '#4f9a3a'], [1, '#2a6e28']]);
    c.beginPath(); c.moveTo(70, -575); c.quadraticCurveTo(250, -700, 360, -930); c.quadraticCurveTo(310, -690, 95, -520); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-70, -575); c.quadraticCurveTo(-250, -690, -330, -880); c.quadraticCurveTo(-300, -660, -95, -520); c.closePath(); c.fill();
    if (weed) { // long white papery tongue, no claws
      c.fillStyle = shade(c, -60, 60, [[0, '#e9e6d8'], [0.5, '#ffffff'], [1, '#e0ddcc']]);
      c.beginPath(); c.moveTo(-70, -548); c.lineTo(-52, -690); c.quadraticCurveTo(0, -722, 52, -690); c.lineTo(70, -548); c.closePath(); c.fill();
      c.strokeStyle = '#cfcab4'; c.lineWidth = 3; c.stroke();
    } else { // small claws hugging the stem
      c.fillStyle = '#3f8a35'; c.strokeStyle = '#2a6e28'; c.lineWidth = 4;
      for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 78, -548); c.quadraticCurveTo(d * 150, -575, d * 128, -640); c.quadraticCurveTo(d * 100, -600, d * 70, -590); c.closePath(); c.fill(); c.stroke(); }
      c.fillStyle = '#e6ecc8'; round(c, -40, -572, 80, 22, 10, '#e6ecc8');
    }
    c.restore();
    c.globalAlpha = k; chip(c, n ? right : left, x, 1255, 420, weed ? '#c62828' : '#2e7d32', '#fff', 38, 84); c.globalAlpha = 1;
  });
  if (head) chip(c, head, 540, 325, 880, '#14532dee', '#fff', 40);
  if (note) { c.globalAlpha = ease((local - 1.2) / 0.5); chip(c, note, 540, 440, 860, '#ffca45', '#1c1400', 38, 84); c.globalAlpha = 1; }
}

function sphere(c, x, y, r, col) {
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, col); g.addColorStop(1, '#00000088');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.fillStyle = '#ffffff66'; c.beginPath(); c.ellipse(x - r * 0.3, y - r * 0.45, r * 0.22, r * 0.12, -0.6, 0, 7); c.fill();
}

// items: heading | big ball label | small ball label | note. Small balls orbit the big one.
function mol(c, items, local, t) {
  const [head = '', big = '', small = '', note = ''] = items;
  const g = c.createRadialGradient(540, 780, 60, 540, 780, 800); g.addColorStop(0, '#16345c'); g.addColorStop(1, '#050d1c');
  c.fillStyle = g; c.fillRect(40, 260, 1000, 1040);
  for (let i = 0; i < 60; i++) circle(c, 60 + (i * 211) % 960, 290 + (i * 137) % 1000, 1.5 + (i % 3), '#ffffff40');
  const k = ease(local / 0.6), cx = 540, cy = 780, n = 4;
  const orbit = [...Array(n)].map((_, i) => { const a = t * 0.9 + (i * Math.PI * 2) / n; return { a, x: cx + Math.cos(a) * 330, y: cy + Math.sin(a) * 120 - 40 * Math.sin(a * 2), z: Math.sin(a) }; }).sort((p, q) => p.z - q.z);
  for (const o of orbit.filter((o) => o.z < 0)) { c.strokeStyle = '#9fd0ff88'; c.lineWidth = 10; c.beginPath(); c.moveTo(cx, cy); c.lineTo(o.x, o.y); c.stroke(); sphere(c, o.x, o.y, (74 + o.z * 14) * k, '#7cc4ff'); textBlock(c, small, o.x, o.y + 3, 110, 34 * k, '#06223f', 1, 900); }
  sphere(c, cx, cy, 150 * k, '#d98e04'); textBlock(c, big, cx, cy + 4, 230, 62 * k, '#2a1700', 1, 900);
  for (const o of orbit.filter((o) => o.z >= 0)) { c.strokeStyle = '#9fd0ff88'; c.lineWidth = 10; c.beginPath(); c.moveTo(cx, cy); c.lineTo(o.x, o.y); c.stroke(); sphere(c, o.x, o.y, (74 + o.z * 14) * k, '#7cc4ff'); textBlock(c, small, o.x, o.y + 3, 110, 34 * k, '#06223f', 1, 900); }
  if (head) chip(c, head, 540, 360, 880, '#ffffff22', '#ffca45', 44, 96);
  if (note) { c.globalAlpha = ease((local - 1.2) / 0.5); chip(c, note, 540, 1140, 840, '#eef7d0', '#14532d', 44, 100); c.globalAlpha = 1; }
}


// ---- leaf yellowing and the flooded paddy field ----
// items: नोक | नसें , heading , note. A big blade; the yellow starts at the tip, or fills the leaf while the veins stay green.
function yellow(c, items, local, t) {
  const [mode = '', head = '', note = ''] = items, veins = /नस/.test(mode);
  const sky = c.createLinearGradient(0, 260, 0, 1300); sky.addColorStop(0, '#dff1fb'); sky.addColorStop(0.55, '#a8cf7a'); sky.addColorStop(1, '#5d7f35');
  c.fillStyle = sky; c.fillRect(40, 260, 1000, 1040);
  for (const [x, h, b] of [[190, 760, -120], [900, 820, 100], [330, 600, -60]]) blade3(c, x, 1300, h, b, 60, t, false);
  const bx = 540, by = 1260, tx = 650, ty = 470, cx = 440, cy = 880, W = 120, k = ease(local / 1.6);
  const P = (u) => [(1 - u) * (1 - u) * bx + 2 * u * (1 - u) * cx + u * u * tx, (1 - u) * (1 - u) * by + 2 * u * (1 - u) * cy + u * u * ty];
  const N = (u) => { const [x1, y1] = P(Math.min(1, u + 0.01)), [x0, y0] = P(Math.max(0, u - 0.01)), d = Math.hypot(x1 - x0, y1 - y0) || 1; return [-(y1 - y0) / d, (x1 - x0) / d]; };
  const wid = (u) => W * Math.pow(1 - u, 0.7) + 3;
  const at = (u, f) => { const [x, y] = P(u), [nx, ny] = N(u), w = wid(u) * f; return [x + nx * w, y + ny * w]; };
  const outline = () => { c.beginPath(); for (let i = 0; i <= 40; i++) { const [x, y] = at(i / 40, -1); i ? c.lineTo(x, y) : c.moveTo(x, y); } for (let i = 40; i >= 0; i--) { const [x, y] = at(i / 40, 1); c.lineTo(x, y); } c.closePath(); };
  c.save(); c.translate(Math.sin(t * 1.4) * 6, 0);
  outline(); c.fillStyle = shade(c, bx - W, bx + W, [[0, '#2c7a2e'], [0.5, '#62b84d'], [1, '#2a7530']]); c.fill();
  c.save(); outline(); c.clip();
  if (veins) {
    c.globalAlpha = k; c.fillStyle = '#d9d34a'; c.fillRect(40, 260, 1000, 1040); c.globalAlpha = 1;
    c.strokeStyle = '#2e8b32'; c.lineWidth = 7; c.lineCap = 'round';
    for (let f = -0.8; f <= 0.81; f += 0.2) { c.beginPath(); for (let i = 0; i <= 30; i++) { const [x, y] = at(0.02 + (i / 30) * 0.9, f * (1 - 0.25 * Math.abs(f))); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
  } else {
    // yellow comes down from the tip, reaching furthest along the middle
    const a = 1 - 0.62 * k;
    c.beginPath(); for (let i = 0; i <= 20; i++) { const f = -1 + i / 10, [x, y] = at(Math.min(1, a + 0.28 * Math.abs(f)), f); i ? c.lineTo(x, y) : c.moveTo(x, y); }
    const [x1, y1] = at(1, 1), [x2, y2] = at(1, -1); c.lineTo(x1 + 40, y1 - 60); c.lineTo(x2 - 40, y2 - 60); c.closePath();
    c.fillStyle = '#e3d44a'; c.fill();
  }
  c.restore();
  c.strokeStyle = '#ffffff40'; c.lineWidth = 4; c.beginPath(); for (let i = 0; i <= 30; i++) { const [x, y] = P(i / 30); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
  c.restore();
  if (head) chip(c, head, 540, 330, 880, veins ? '#9a8a00' : '#c77700', '#fff', 42, 90);
  if (note) { c.globalAlpha = ease((local - 1.2) / 0.5); chip(c, note, 540, 1190, 840, '#fffbef', '#14532d', 44, 100); c.globalAlpha = 1; }
}

// items: heading | note. Flooded rice field: the pink dots (manganese) leave the soil and get carried away.
function paddy(c, items, local, t) {
  const [head = '', note = ''] = items, water = 700;
  const sky = c.createLinearGradient(0, 260, 0, water); sky.addColorStop(0, '#6fb6ea'); sky.addColorStop(1, '#dff1fb');
  c.fillStyle = sky; c.fillRect(40, 260, 1000, water - 260);
  for (let i = 0; i < 7; i++) tuft(c, 120 + i * 140, water + 60, 0.9, t + i, false);
  const w = c.createLinearGradient(0, water, 0, 900); w.addColorStop(0, '#7cc3f0cc'); w.addColorStop(1, '#3f8fd0cc');
  c.fillStyle = w; c.fillRect(40, water, 1000, 200);
  for (let i = 0; i < 9; i++) { c.strokeStyle = '#ffffff55'; c.lineWidth = 3; c.beginPath(); c.moveTo(80 + i * 110, water + 20 + (i % 3) * 18); c.quadraticCurveTo(120 + i * 110, water + 8, 160 + i * 110, water + 20 + (i % 3) * 18); c.stroke(); }
  const soil = c.createLinearGradient(0, 900, 0, 1300); soil.addColorStop(0, '#8a6038'); soil.addColorStop(1, '#4a2f18');
  c.fillStyle = soil; c.fillRect(40, 900, 1000, 400);
  for (let i = 0; i < 60; i++) circle(c, 60 + ((i * 137) % 960), 930 + ((i * 89) % 340), 3 + (i % 3) * 2, '#b98a5a');
  c.strokeStyle = '#fff'; c.lineCap = 'round';
  for (let i = 0; i < 7; i++) for (let j = -3; j <= 3; j++) { c.lineWidth = 3; c.beginPath(); c.moveTo(120 + i * 140, 900); c.quadraticCurveTo(120 + i * 140 + j * 18, 1040, 120 + i * 140 + j * 34, 1000 + Math.abs(j) * 60); c.stroke(); }
  // manganese dots leave the soil one after another
  for (let i = 0; i < 44; i++) {
    const x0 = 70 + ((i * 223) % 940), y0 = 960 + ((i * 97) % 300), k = Math.max(0, Math.min(1, (local - 0.5 - (i % 11) * 0.18) / 3.2));
    const x = x0 + k * (60 + (i % 5) * 40) * (i % 2 ? 1 : -1) + Math.sin(t * 2 + i) * 6, y = y0 - k * (y0 - water - 30 - (i % 4) * 30);
    c.globalAlpha = k > 0.85 ? (1 - k) / 0.15 : 1; circle(c, x, y, 11, '#e96bd0'); c.globalAlpha = 1;
  }
  if (local > 1.2) { c.globalAlpha = ease((local - 1.2) / 0.4); chip(c, 'Mn घुला', 800, 1010, 250, '#c2188f', '#fff', 40, 76); c.globalAlpha = 1; }
  if (head) chip(c, head, 540, 330, 880, '#14532dee', '#fff', 42, 90);
  if (note) { c.globalAlpha = ease((local - 2) / 0.5); chip(c, note, 540, 1180, 880, '#fffbef', '#14532d', 40, 96); c.globalAlpha = 1; }
}


// ---- chalkboard diagrams: tillers, tick/cross row, timeline, reasons list ----
const num = (v) => parseFloat(String(v).replace(/[०-९]/g, (d) => d.charCodeAt(0) - 2406).replace(/[^\d.]/g, '')) || 0;
const board = (c) => { c.fillStyle = '#17482f'; c.fillRect(40, 260, 1000, 1040); c.fillStyle = '#5a3a1c'; c.fillRect(40, 1130, 1000, 170); c.fillStyle = '#6d4724'; c.fillRect(40, 1130, 1000, 14); };
const stalk = (c, x, y, h, bend, col, w = 9) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + bend * 0.2, y - h * 0.6, x + bend, y - h); c.stroke(); };
const ear = (c, x, y, s = 1) => { c.fillStyle = '#e8b923'; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(x - 9 * s, y + i * 16 * s, 8 * s, 14 * s, -0.5, 0, 7); c.fill(); c.beginPath(); c.ellipse(x + 9 * s, y + i * 16 * s + 6, 8 * s, 14 * s, 0.5, 0, 7); c.fill(); } };

// items: heading | number of tillers (your own number) | note. One plant sends out new shoots, each with an ear.
function tillers(c, items, local, t) {
  const [head = '', count = '', note = ''] = items, n = Math.max(2, Math.min(12, Math.round(num(count)) || 6));
  board(c);
  const cx = 540, base = 1135;
  for (let i = 0; i < n; i++) {
    const k = ease((local - 0.4 - i * 0.28) / 0.7), spread = (i - (n - 1) / 2) / Math.max(1, (n - 1) / 2), h = (300 + (1 - Math.abs(spread)) * 140) * k;
    if (k <= 0) continue;
    const x = cx + spread * 330 * Math.min(1, 0.5 + n / 14), sway = Math.sin(t * 1.5 + i) * 6;
    stalk(c, cx + spread * 40, base, h, spread * 140 + sway, '#6fd35f');
    if (k > 0.95) ear(c, cx + spread * 40 + spread * 140 + sway, base - h - 30, 0.8 + (1 - Math.abs(spread)) * 0.3);
  }
  if (head) chip(c, head, 540, 330, 880, '#f4c63d', '#1c1400', 42, 90);
  const shown = Math.min(n, Math.floor(Math.max(0, local - 0.4) / 0.28) + 1);
  if (count) { round(c, 70, 420, 220, 120, 24, '#33d36b'); textBlock(c, 'कल्ले', 180, 458, 190, 32, '#06361a', 1, 900); textBlock(c, String(shown), 180, 508, 190, 54, '#06361a', 1, 900); }
  if (note) { c.globalAlpha = ease((local - 0.8 - n * 0.28) / 0.5); chip(c, note, 540, 1215, 880, '#ffca45', '#1c1400', 40, 88); c.globalAlpha = 1; }
}

// items: heading | total | lost | note. Row of plants: the first <lost> get a red cross. Numbers are yours only.
function checks(c, items, local, t) {
  const [head = '', total = '', lost = '', note = ''] = items, n = Math.max(2, Math.min(12, Math.round(num(total)) || 10)), m = Math.max(0, Math.min(n, Math.round(num(lost))));
  board(c);
  const gap = 900 / n, base = 1000;
  c.fillStyle = '#7a4f28'; c.fillRect(40, base, 1000, 12);
  for (let i = 0; i < n; i++) {
    const x = 90 + gap * (i + 0.5), dead = (i * 7) % n < m, k = ease((local - i * 0.15) / 0.5);
    const gone = dead && local > n * 0.15 + 0.8;
    stalk(c, x, base, 300 * k * (gone ? 0.55 : 1), gone ? 40 : 0, gone ? '#b99a4a' : '#6fd35f', 10);
    if (!gone) ear(c, x, base - 300 * k - 20, 0.6);
    if (local > n * 0.15 + 0.4) { textBlock(c, gone ? '✗' : '✓', x, base + 70, 60, 54, gone ? '#ff5a4d' : '#6ee07a', 1, 900); }
  }
  if (head) chip(c, head, 540, 330, 880, '#f4c63d', '#1c1400', 42, 90);
  if (note && m) { c.globalAlpha = ease((local - n * 0.15 - 1) / 0.5); chip(c, note, 540, 1215, 880, '#d32f2f', '#fff', 42, 90); c.globalAlpha = 1; }
}

// items: heading | "label=detail" ... | note. Points along a line, left to right. Text is yours only.
function timeline(c, items, local, t) {
  const [head = '', ...rest] = items;
  board(c);
  const pts = rest.filter((s) => s.includes('=')).slice(0, 4), note = rest.find((s) => !s.includes('='));
  chip(c, head, 540, 330, 900, '#f4c63d', '#1c1400', 42, 90);
  const y = 760, x0 = 210, x1 = 870, n = pts.length;
  c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + (x1 - x0) * Math.min(1, local / (n * 0.9 + 0.5)), y); c.stroke();
  pts.forEach((p, i) => {
    const [label, detail] = pair(p, '='), x = n === 1 ? 540 : x0 + ((x1 - x0) * i) / (n - 1), k = ease((local - 0.2 - i * 0.9) / 0.5);
    c.globalAlpha = k;
    circle(c, x, y, 40, '#1f7a46'); circle(c, x, y, 40, '#0000'); c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, 40, 0, 7); c.stroke();
    textBlock(c, String(i + 1), x, y + 3, 50, 40, '#fff', 1, 900);
    chip(c, label, x, y + 120, Math.min(290, 620 / Math.max(1, n - 1)), '#fffbef', '#14532d', 34, 80);
    if (detail) chip(c, detail, x, y - 120 - (i % 2) * 80, Math.min(290, 620 / Math.max(1, n - 1)), '#3f8fe0', '#fff', 34, 84);
    c.globalAlpha = 1;
  });
  if (note) { c.globalAlpha = ease((local - n * 0.9) / 0.5); chip(c, note, 540, 1180, 880, '#d98e04', '#1c1400', 40, 88); c.globalAlpha = 1; }
}

// items: heading | reason | reason | reason (up to 4). Cards with a picture picked from the words.
const symbol = (t) => (/पानी|सिंचाई|नमी/.test(t) ? '💧' : /नाइट्रोजन|यूरिया|खाद|पोषक/.test(t) ? '🧪' : /छाया|रोशनी|धूप|घनी/.test(t) ? '⛅' : /बीज|बुवाई/.test(t) ? '🌱' : /कीट|रोग|खरपतवार/.test(t) ? '🐛' : /ठंड|पाला|गर्मी|तापमान/.test(t) ? '🌡' : '➡');
function reasons(c, items, local) {
  const [head = '', ...rest] = items, rows = rest.slice(0, 4);
  board(c);
  chip(c, head, 540, 330, 880, '#d32f2f', '#fff', 42, 90);
  rows.forEach((r, i) => {
    const k = ease((local - 0.3 - i * 0.8) / 0.5), y = 430 + i * 170;
    c.globalAlpha = k;
    round(c, 100 - (1 - k) * 200, y, 880, 140, 28, '#ffffff12');
    c.strokeStyle = '#4fd1a0'; c.lineWidth = 5; c.beginPath(); c.roundRect(100 - (1 - k) * 200, y, 880, 140, 28); c.stroke();
    textBlock(c, symbol(r), 190 - (1 - k) * 200, y + 74, 100, 64, '#fff', 1);
    textBlock(c, r, 600 - (1 - k) * 200, y + 72, 640, 42, '#fff', 2);
    c.globalAlpha = 1;
  });
}


// ---- spray tank and bottle test ----
function jar(c, x, y, w, h, fill, level, t, lumps) {
  c.fillStyle = '#0a2a1b'; round(c, x - w / 2, y, w, h, 28, '#0a2a1b');
  const top = y + h * (1 - level);
  c.save(); c.beginPath(); c.roundRect(x - w / 2 + 6, y + 6, w - 12, h - 12, 24); c.clip();
  fill.forEach(([col, a0, a1]) => { c.fillStyle = col; c.fillRect(x - w / 2, y + h * (1 - a1), w, h * (a1 - a0)); });
  c.fillStyle = '#ffffff55'; c.fillRect(x - w / 2, top, w, 5);
  if (lumps) for (let i = 0; i < lumps; i++) { const px = x - w / 2 + 40 + ((i * 97) % (w - 80)), py = top + 30 + ((i * 53 + Math.sin(t * 2 + i) * 6) % Math.max(40, y + h - top - 70)); circle(c, px, py, 16 + (i % 3) * 5, '#fff7e0'); }
  c.restore();
  c.strokeStyle = '#d7efe2'; c.lineWidth = 7; c.beginPath(); c.roundRect(x - w / 2, y, w, h, 28); c.stroke();
  round(c, x - 50, y - 26, 100, 34, 10, '#3b82f6');
}

// items: heading | step | step ... up to 6, in the order to pour. Optional first item "गाँठें" shows lumps instead.
function tank(c, items, local, t) {
  const lumps = items[0] === 'गाँठें', [head = '', ...rest] = lumps ? items.slice(1) : items, steps = rest.slice(0, 6);
  dark(c); chip(c, head, 540, 325, 900, '#ffffff22', '#ffca45', 42, 90);
  const cols = ['#4aa3df', '#8b6b3a', '#6b8e3a', '#c9b45a', '#e9e3d0', '#9b7ad9'];
  const shown = Math.min(steps.length, Math.floor(Math.max(0, local - 0.3) / 1.1) + 1);
  const layers = []; let lv = 0;
  steps.slice(0, shown).forEach((st, i) => { const a0 = lv, a1 = lv + (i ? 0.1 : 0.5); lv = a1; layers.push([cols[i], a0, a1]); });
  jar(c, 540, 400, 330, 470, layers, Math.min(0.95, lv), t, lumps ? 14 : 0);
  steps.forEach((st, i) => {
    const on = i < shown, y = 930 + i * 58 - Math.max(0, steps.length - 5) * 0;
    c.globalAlpha = on ? 1 : 0.25;
    round(c, 90, y, 900, 50, 25, i === shown - 1 ? cols[i] : '#ffffff14');
    circle(c, 125, y + 25, 19, cols[i]); textBlock(c, String(i + 1), 125, y + 27, 30, 26, '#fff', 1, 900);
    textBlock(c, st, 560, y + 26, 780, 28, i === shown - 1 ? '#fff' : '#e8f4ec', 1, 900);
    c.globalAlpha = 1;
  });
}

// items: heading | label | label | label. Three bottles: layers on top, lumps, sediment. The labels are yours.
function bottles(c, items, local, t) {
  const [head = '', ...rest] = items; dark(c);
  chip(c, head, 540, 325, 900, '#ffffff22', '#ffca45', 42, 90);
  [0, 1, 2].forEach((i) => {
    const x = 220 + i * 320, k = ease((local - 0.3 - i * 0.7) / 0.6);
    c.globalAlpha = k;
    const fill = [[['#4aa3df', 0, 0.55], ['#d9b84a', 0.55, 0.72]], [['#bcd9ea', 0, 0.72]], [['#4aa3df', 0, 0.62], ['#7a5530', 0, 0.14]]][i];
    jar(c, x, 520, 220, 520, fill, 0.72, t, i === 1 ? 9 : 0);
    if (rest[i]) chip(c, rest[i], x, 1150, 290, ['#d98e04', '#d32f2f', '#8a5a2b'][i], '#fff', 34, 84);
    c.globalAlpha = 1;
  });
}


// ---- element tiles and the barrel ----
// items: heading | "C=कार्बन=1" ... up to 17 (third part = group 1, 2 or 3 sets the colour; optional) | optional note
function tiles(c, items, local, t) {
  const [head = '', ...rest] = items, list = rest.filter((x) => x.includes('=')).slice(0, 17), note = rest.find((x) => !x.includes('='));
  dark(c); chip(c, head, 540, 325, 900, '#ffffff22', '#ffca45', 42, 90);
  const cols = ['#2d7fd3', '#2f9e55', '#a8662a'], cw = 180, ch = 160, per = list.length > 12 ? 5 : 4;
  list.forEach((it, i) => {
    const [sym, name, g] = it.split('=').map((x) => x.trim()), k = ease((local - 0.15 - i * 0.18) / 0.4), col = cols[(Number(g) || 1) - 1] || cols[0];
    const rowN = Math.min(per, list.length - Math.floor(i / per) * per), x = 540 + ((i % per) - (rowN - 1) / 2) * (cw + 14), y = 440 + Math.floor(i / per) * (ch + 16);
    c.save(); c.globalAlpha = k; c.translate(x, y + ch / 2); c.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k);
    round(c, -cw / 2, -ch / 2, cw, ch, 22, col);
    c.strokeStyle = '#ffffff90'; c.lineWidth = 3; c.beginPath(); c.roundRect(-cw / 2, -ch / 2, cw, ch, 22); c.stroke();
    textBlock(c, sym, 0, -10, cw - 20, 66, '#fff', 1, 900); textBlock(c, name, 0, 52, cw - 14, 28, '#ffffffee', 1);
    c.restore();
  });
  if (note) { c.globalAlpha = ease((local - 0.5 - list.length * 0.18) / 0.5); chip(c, note, 540, 1230, 900, '#ffca45', '#1c1400', 40, 84); c.globalAlpha = 1; }
}

// items: heading | label x up to 8 | last item "कम: label" marks the short stave. Water rises to the shortest. A picture, not measured data.
function barrel(c, items, local, t) {
  const [head = '', ...rest] = items, low = rest.find((x) => x.startsWith('कम:')), labels = rest.filter((x) => !x.startsWith('कम:')).slice(0, 8);
  const shortName = low ? low.slice(3).trim() : '', n = Math.max(3, labels.length);
  dark(c); chip(c, head, 540, 325, 900, '#d32f2f', '#fff', 42, 90);
  const x0 = 120, W = 840, w = W / n, base = 1090, tall = 560, level = 240 * ease(local / 1.5);
  labels.forEach((lb, i) => {
    const sh = lb === shortName, h = sh ? 300 : tall;
    round(c, x0 + i * w + 3, base - h, w - 6, h, 8, sh ? '#d98e04' : '#a8662a');
    c.strokeStyle = '#5a3412'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0 + i * w + w / 2, base - h + 10); c.lineTo(x0 + i * w + w / 2, base - 8); c.stroke();
    textBlock(c, lb, x0 + i * w + w / 2, base - h + 44, w - 8, 30, '#fff', 1, 900);
  });
  const rise = Math.min(285, level * 1.2); c.fillStyle = '#3fa0e6bb'; c.fillRect(x0 + 3, base - rise, W - 6, rise);
  c.fillStyle = '#6a6a72'; c.fillRect(x0 - 8, base - 330, W + 16, 14); c.fillRect(x0 - 8, base - 140, W + 16, 14);
  if (low) { const k = ease((local - 2) / 0.6); c.globalAlpha = k; for (let i = 0; i < 6; i++) { const dx = x0 + labels.indexOf(shortName) * w + w / 2 + (i - 2.5) * 16, dy = base - 300 + ((t * 120 + i * 40) % 160); circle(c, dx, dy, 8, '#3fa0e6'); } chip(c, 'सबसे छोटी पट्टी = पानी यहीं से बह जाता है', 540, 1215, 920, '#ffca45', '#1c1400', 36, 84); c.globalAlpha = 1; }
}

const DRAW = { ...DRAW2, ...DRAW3, ...DRAW4, versus, soil, balls, graph, days, recap, field, closeup, mol, yellow, paddy, tillers, checks, timeline, reasons, tank, bottles, tiles, barrel };
export const paintPanel = (c, board, local, t) => DRAW[board.type](c, board.items, Math.max(0, local), t, board);
