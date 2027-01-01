// Leaf-symptom pictures for the board story (deficiency guide): symptom card, moving nutrients, look-alike compare, grids, roots, rust, loss bars, tests.
// Everything is drawn inside x 40..1040, y 260..1300. These are teaching pictures, not photographs.
import { round, circle, textBlock } from './engine.js';

export const PANELS2 = ['लक्षण', 'चलते', 'शक', 'पहचान', 'जड़', 'रतुआ', 'घटे', 'दोजाँच', 'बारी', 'रुको', 'बुलबुला', 'चित्र'];
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => 1 - Math.pow(1 - clamp(x), 3);
const norm = (s) => String(s || '').normalize('NFD').replace(/[\s\u093c]/g, '');
const pair = (s, mark) => { const i = s.indexOf(mark); return i < 0 ? [s, ''] : [s.slice(0, i).trim(), s.slice(i + 1).trim()]; };
const chip = (c, text, x, y, w, fill, color = '#fff', size = 34, h = 64) => { round(c, x - w / 2, y - h / 2, w, h, h / 2, fill); textBlock(c, text, x, y + 2, w - 30, size, color, 1, 900); };
const DEEP = '#0b2a1c', ORANGE = '#e0a020', INK = '#17362a';

// ---- leaf drawings (origin = leaf centre, about 150 tall) ----
function leafPath(c, len, wid) {
  c.beginPath(); c.moveTo(0, -len); c.bezierCurveTo(wid * 1.15, -len * 0.5, wid * 0.95, len * 0.45, 0, len);
  c.bezierCurveTo(-wid * 0.95, len * 0.45, -wid * 1.15, -len * 0.5, 0, -len);
}
function veins(c, len, wid, color, w) {
  c.save(); leafPath(c, len, wid); c.clip();
  c.strokeStyle = color; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, -len * 0.92); c.lineTo(0, len * 1.05);
  for (let i = -3; i <= 3; i++) { const y = i * len * 0.26; c.moveTo(0, y + 10); c.lineTo(wid * 0.7, y - len * 0.2); c.moveTo(0, y + 10); c.lineTo(-wid * 0.7, y - len * 0.2); }
  c.stroke(); c.restore();
}
const SOLID = { हरा: '#4caf50', पीला: '#f2e55c', गहरा: '#1f5e35', बैंगनी: '#6a2c70', हल्का: '#e8efa2', सफेद: '#f4f6e4', नसें: '#e3d95a' };
function broad(c, kind, t) {
  const len = 150, wid = 100;
  leafPath(c, len, wid);
  if (kind === 'किनारे') {
    const g = c.createRadialGradient(0, 0, 20, 0, 0, 150); g.addColorStop(0, '#4caf50'); g.addColorStop(0.55, '#a8c93c'); g.addColorStop(1, '#f2d84a'); c.fillStyle = g;
  } else c.fillStyle = SOLID[kind] || SOLID.हरा;
  c.fill(); c.lineWidth = 6; c.strokeStyle = kind === 'बैंगनी' ? '#3f1744' : '#2d7a36'; c.stroke();
  if (kind === 'किनारे') { c.save(); leafPath(c, len, wid); c.clip(); c.strokeStyle = '#8d5a1b'; c.lineWidth = 16; c.setLineDash([26, 14]); leafPath(c, len, wid); c.stroke(); c.restore(); }
  const thick = kind === 'नसें' || kind === 'सफेद';
  veins(c, len, wid, thick ? '#3e9a45' : kind === 'गहरा' ? '#ffffff55' : kind === 'बैंगनी' ? '#c58bcb' : '#ffffff88', thick ? 7 : 4);
}
function blade(c, ang, len, wid, mode, seed) {
  c.save(); c.rotate(ang); c.translate(0, 0);
  c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(wid, -len * 0.3, wid * 0.7, -len * 0.75, 0, -len); c.bezierCurveTo(-wid * 0.7, -len * 0.75, -wid, -len * 0.3, 0, 0);
  c.fillStyle = '#5aa63c'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#2f6e25'; c.stroke();
  c.save(); c.clip();
  c.strokeStyle = '#c7e3a2'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -4); c.lineTo(0, -len); c.stroke();
  if (mode === 'नोकपीला') { const g = c.createLinearGradient(0, -len, 0, -len * 0.1); g.addColorStop(0, '#f0dc2e'); g.addColorStop(0.55, '#f0dc2ee6'); g.addColorStop(1, '#f0dc2e00'); c.fillStyle = g; c.fillRect(-wid, -len, wid * 2, len * 0.9); }
  if (mode === 'सफेदनोक') { c.fillStyle = '#eef3d6'; c.fillRect(-wid, -len, wid * 2, len * 0.42); }
  if (mode === 'ज़ंग') for (let i = 0; i < 26; i++) { const y = -18 - ((i * 37 + seed * 11) % (len - 30)), x = Math.sin(i * 2.1 + seed) * wid * 0.45; c.fillStyle = i % 3 ? '#b5541f' : '#8d3b12'; c.beginPath(); c.ellipse(x, y, 7, 11, 0.3, 0, 7); c.fill(); }
  if (mode === 'धब्बे') for (let i = 0; i < 14; i++) { const y = -24 - ((i * 43 + seed * 17) % (len - 40)), x = Math.sin(i * 1.7 + seed) * wid * 0.38; c.fillStyle = '#b98f8a'; c.beginPath(); c.ellipse(x, y, 6, 13, 0, 0, 7); c.fill(); c.fillStyle = '#8f6a72'; c.beginPath(); c.ellipse(x, y, 2.5, 7, 0, 0, 7); c.fill(); }
  if (mode === 'धारी') { c.strokeStyle = '#f6d22c'; c.lineWidth = 7; c.setLineDash([9, 7]); for (const dx of [-wid * 0.36, -wid * 0.12, wid * 0.12, wid * 0.36]) { c.beginPath(); c.moveTo(dx * 0.6, -6); c.lineTo(dx * 0.6, -len + 20); c.stroke(); } }
  c.restore(); c.restore();
}
function grass(c, mode, s = 1) {
  c.save(); c.scale(s, s); c.translate(0, 130);
  if (mode === 'झाड़ी') { c.translate(0, -25); [-50, -32, -15, 0, 15, 32, 50].forEach((a, i) => blade(c, a * 0.013, 150 + (i % 3) * 22, 34, 'झाड़ी', i)); }
  else [-0.3, 0, 0.3].forEach((a, i) => blade(c, a, 270, 42, mode, i));
  c.restore();
}
function cauli(c, whip) {
  if (whip) { c.beginPath(); c.moveTo(0, 150); for (let i = 0; i <= 10; i++) c.lineTo((i % 2 ? 22 : 10) * 1.2, 150 - i * 30); c.lineTo(0, -160); for (let i = 10; i >= 0; i--) c.lineTo(-(i % 2 ? 22 : 10) * 1.2, 150 - i * 30); c.closePath(); c.fillStyle = '#78a486'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#3f6b52'; c.stroke(); c.strokeStyle = '#e8f3e6'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 140); c.lineTo(0, -150); c.stroke(); return; }
  [[-70, 20, -0.5], [70, 20, 0.5], [0, -30, 0]].forEach(([x, y, r]) => { c.save(); c.translate(x, y); c.rotate(r); leafPath(c, 140, 86); c.fillStyle = '#6e9d7c'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#3f6b52'; c.stroke(); veins(c, 140, 86, '#e8f3e6', 4); c.restore(); });
}
function shoot(c, kind, t) { // calcium curl or boron dead tip
  c.strokeStyle = '#4e9a3b'; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 170); c.lineTo(0, 20); c.stroke();
  const list = kind === 'मुड़ी' ? [[-1, 0], [1, 0], [0, -1]] : [[-1, 0], [1, 0], [-1, 1], [1, 1]];
  list.forEach(([d, r], i) => { c.save(); c.translate(0, kind === 'मुड़ी' ? 20 : 110 - r * 70); c.rotate(d * 0.9 + (kind === 'मुड़ी' ? d * 0.25 : 0)); c.translate(0, -70); leafPath(c, 75, 42); c.fillStyle = kind === 'मुड़ी' ? '#8fc35a' : '#4e9a3b'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#2f6e25'; c.stroke(); veins(c, 75, 42, '#ffffff77', 3); if (kind === 'मुड़ी') circle(c, 0, -74, 13, '#7a3f14'); c.restore(); });
  if (kind === 'नोक') { c.strokeStyle = '#3b1f14'; c.lineWidth = 12; c.beginPath(); c.moveTo(0, 22); c.quadraticCurveTo(-18, -10, 6, -36); c.stroke(); circle(c, 6, -42, 16, '#2a130c'); }
  if (kind === 'मुड़ी') for (const d of [-1, 1]) pulse(c, d * 62, -54, 30, t);
  if (kind === 'नोक') pulse(c, 6, -42, 44, t);
}
function pulse(c, x, y, r, t) { c.save(); c.strokeStyle = '#d32f2f'; c.lineWidth = 5; c.setLineDash([11, 8]); c.lineDashOffset = -t * 20; c.beginPath(); c.arc(x, y, r + Math.sin(t * 5) * 3, 0, 7); c.stroke(); c.restore(); }
const KEYS = ['नोकपीला', 'सफेदनोक', 'ज़ंग', 'झाड़ी', 'धब्बे', 'धारी', 'गोभी', 'पतली', 'मुड़ी', 'नोक', 'किनारे', 'नसें', 'हल्का', 'सफेद', 'गहरा', 'बैंगनी', 'पीला', 'हरा'].map((k) => [norm(k), k]);
const GRASSY = ['नोकपीला', 'सफेदनोक', 'ज़ंग', 'झाड़ी', 'धब्बे', 'धारी'];
function kindOf(s) { const n = norm(s); return (KEYS.find(([a]) => n.startsWith(a)) || [0, 'हरा'])[1]; }
// One symptom picture; s scales it (1 = about 300 px tall).
function symptom(c, kind, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (GRASSY.includes(kind) || kind === 'ज़ंग') grass(c, kind === 'ज़ंग' ? 'ज़ंग' : kind, 1);
  else if (kind === 'मुड़ी' || kind === 'नोक') shoot(c, kind, t);
  else if (kind === 'गोभी') cauli(c, false);
  else if (kind === 'पतली') cauli(c, true);
  else broad(c, kind, t);
  c.restore();
}

// ---- the plant with leaf pairs ----
const PAIRS = { top: [-330, 62, 32], mid: [-205, 88, 62], low: [-85, 108, 74] };
function plantD(c, x, y, s, o = {}) {
  const v = o.tall || 1;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = '#3e8e3a'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -345 * v); c.stroke();
  for (const [name, [py, len, ang]] of Object.entries(PAIRS)) for (const d of [-1, 1]) {
    c.save(); c.translate(0, py * v); c.rotate(d * ang * Math.PI / 180); c.translate(0, -len);
    const yel = (o.yellow === name), hi = o.hi === name;
    leafPath(c, len, len * 0.46);
    c.fillStyle = yel ? '#eccb2b' : hi ? '#f2b23a' : '#3fa04a'; c.fill(); c.lineWidth = hi || (yel && o.outline) ? 9 : 5; c.strokeStyle = yel && o.outline ? '#d93b2b' : hi ? '#e35d1c' : '#1f6b30'; c.stroke();
    veins(c, len, len * 0.46, '#ffffff66', 3); c.restore();
  }
  if (o.locks) for (const d of [-1, 1]) lock(c, d * 85, -40 * v - 70, 1);
  if (o.dots) {
    const pts = [[0, -20], [0, -120], [0, -230], [0, -320]];
    if (o.dots === 'flow') for (let i = 0; i < 9; i++) { const k = (o.t * 0.35 + i / 9) % 1, a = k * 3, seg = Math.min(2, Math.floor(a)), f = a - seg, P = [[-95, -85 * v - 20], [0, -150 * v], [0, -240 * v], [-20, -330 * v]]; const px = P[seg][0] + (P[seg + 1][0] - P[seg][0]) * f, py = P[seg][1] + (P[seg + 1][1] - P[seg][1]) * f; circle(c, px, py, 9, ORANGE); }
    else { for (const d of [-1, 1]) for (const [name, [py, len, ang]] of Object.entries(PAIRS)) circle(c, d * len * 0.55 * Math.sin(ang * Math.PI / 180) * 1.1, py * v - len * 0.5 * Math.cos(ang * Math.PI / 180), 8, ORANGE); for (let i = 0; i < 5; i++) circle(c, 0, -30 - i * 64 * v, 8, ORANGE); }
  }
  c.restore();
}
function lock(c, x, y, k) { c.save(); c.translate(x, y); c.scale(k, k); c.strokeStyle = '#8a6a10'; c.lineWidth = 9; c.beginPath(); c.arc(0, -8, 16, Math.PI, 0); c.stroke(); round(c, -22, -6, 44, 36, 8, '#f5b400'); circle(c, 0, 12, 5, '#5a3d00'); c.restore(); }

const ORDER = ['N', 'P', 'K', 'Mg', 'S', 'Fe', 'Ca', 'B', 'Cu', 'Zn', 'Mn', 'Mo'];
function strip(c, sym, y0 = 1190) {
  c.fillStyle = DEEP; c.fillRect(40, y0 - 12, 1000, 1300 - y0 + 12);
  const upto = ORDER.indexOf(sym);
  ORDER.forEach((e, i) => { const x = 170 + (i % 6) * 148, y = y0 + 30 + Math.floor(i / 6) * 54, on = upto >= 0 && i <= upto; circle(c, x, y, 22, on ? ORANGE : '#1c4a35'); textBlock(c, e, x, y + 2, 40, 20, on ? '#2a1c00' : '#6e9b82', 1, 900); });
}

// items: नाम | चिह्न | जगह (नीचे, पुराना / ऊपर, नया / बीच का) | दृश्य or "दृश्य>बाद का दृश्य" | chip... (! = red, + = green)
function symptomCard(c, items, local, t) {
  const [name = '', sym = '', where = '', look = '', ...chips] = items;
  c.fillStyle = '#e4f2dc'; c.fillRect(40, 260, 1000, 1040);
  c.fillStyle = DEEP; c.fillRect(40, 260, 1000, 104);
  const grp = ['N', 'P', 'K', 'Mg', 'S'].includes(sym) ? '#2e9b47' : ['Fe', 'Ca', 'B', 'Cu', 'Zn', 'Mn', 'Mo'].includes(sym) ? '#7b3fa8' : '#d98e04';
  circle(c, 110, 312, 40, grp); textBlock(c, sym, 110, 314, 64, 34, '#fff', 1, 900); textBlock(c, name, 160 + 300, 314, 600, 52, '#fff', 1, 900);
  const text = norm(where), hi = /नीचे|पुराना/.test(text) ? 'low' : /ऊपर|नया/.test(text) ? 'top' : /बीच/.test(text) ? 'mid' : '';
  round(c, 60, 388, 180, 410, 20, DEEP);
  textBlock(c, 'कहाँ देखें?', 150, 418, 160, 26, '#fff', 1, 900);
  plantD(c, 150, 700, 0.43, { hi, tall: 1.15 });
  if (where) { round(c, 72, 728, 156, 48, 24, ORANGE); textBlock(c, where, 150, 753, 140, 22, '#2a1c00', 1, 900); }
  const [a, b] = pair(look, '>'), kind = b && local > 2.6 ? kindOf(b) : kindOf(a);
  c.save(); c.globalAlpha = ease(local / 0.5); symptom(c, kind, 650, 585, GRASSY.includes(kind) || kind === 'मुड़ी' || kind === 'नोक' ? 1.15 : 1.25, t); c.restore();
  chips.slice(0, 4).forEach((raw, i) => {
    const k = ease((local - 0.9 - i * 0.9) / 0.4), bad = raw.startsWith('!'), good = raw.startsWith('+'), text2 = raw.replace(/^[!+]\s*/, ''), y = 838 + i * 78;
    if (!k) return;
    c.globalAlpha = k; round(c, 90, y - 32 + (1 - k) * 20, 900, 64, 32, '#fffdf4'); c.lineWidth = 4; c.strokeStyle = bad ? '#d32f2f' : good ? '#2e9b47' : ORANGE; c.beginPath(); c.roundRect(90, y - 32 + (1 - k) * 20, 900, 64, 32); c.stroke();
    textBlock(c, text2, 540, y + 3 + (1 - k) * 20, 840, 34, bad ? '#c62828' : INK, 1, 900); c.globalAlpha = 1;
  });
  strip(c, sym);
}

// items: heading | mode (सभी / कमी / बंद) | note
function moving(c, items, local, t) {
  const [head = '', mode = '', note = ''] = items, m = norm(mode);
  c.fillStyle = '#e4f2dc'; c.fillRect(40, 260, 1000, 1040);
  const flow = /कमी/.test(m), lockd = /बंद/.test(m);
  const fade = flow ? clamp((local - 1.5) / 1.5) : 0;
  plantD(c, 540, 1180, 1.25, { dots: lockd ? '' : flow ? 'flow' : 'all', t, locks: lockd, tall: 1.05, yellow: flow && fade > 0.5 ? 'low' : lockd && local > 1.2 ? 'top' : '', outline: lockd });
  const col = flow ? '#d32f2f' : lockd ? '#6a3fb0' : ORANGE;
  chip(c, head, 540, 330, 880, col, flow || lockd ? '#fff' : '#2a1c00', 42, 84);
  if (note) { c.globalAlpha = ease((local - 0.8) / 0.5); chip(c, note, 540, 425, 880, lockd ? '#ffd54a' : DEEP, lockd ? '#2a1c00' : '#fff', 36, 72); c.globalAlpha = 1; }
}

// items: heading | "पहला=शक" | "दूसरा=शक" (first plant yellow at the bottom, second at the top)
function suspect(c, items, local, t) {
  const [head = '', a = '', b = ''] = items;
  c.fillStyle = '#e4f2dc'; c.fillRect(40, 260, 1000, 1040);
  chip(c, '⚠️ ' + head, 540, 330, 900, '#fff8e1', '#c62828', 46, 88);
  [[a, 300, 'low', '#2e9b47'], [b, 780, 'top', '#c79a00']].forEach(([txt, x, yel, col], i) => {
    const k = ease((local - 0.3 - i * 1.2) / 0.5); if (!k) return;
    const [lab, who] = pair(txt, '=');
    c.save(); c.globalAlpha = k; c.translate(0, (1 - k) * 60);
    round(c, x - 220, 400, 440, 860, 30, '#fffdf4'); c.lineWidth = 4; c.strokeStyle = ORANGE; c.beginPath(); c.roundRect(x - 220, 400, 440, 860, 30); c.stroke();
    plantD(c, x, 930, 0.95, { yellow: yel, outline: true, tall: 1.05 });
    textBlock(c, lab, x, 990, 400, 40, INK, 1, 900); textBlock(c, '⬇ शक', x, 1046, 300, 32, '#6a6a6a', 1, 800);
    chip(c, who, x, 1150, 360, col, '#fff', 42, 84); c.restore();
  });
}

// items: heading | sub | "नाम=दृश्य" x up to 6
function lookGrid(c, items, local, t) {
  const [head = '', sub = '', ...cards] = items, list = cards.slice(0, 6), wide = list.length <= 3;
  const g = c.createLinearGradient(0, 260, 0, 1300); g.addColorStop(0, '#17553a'); g.addColorStop(1, DEEP); c.fillStyle = g; c.fillRect(40, 260, 1000, 1040);
  textBlock(c, head, 540, 345, 900, 62, '#ffd54a', 1, 900); if (sub) textBlock(c, sub, 540, 415, 880, 34, '#ffffffcc', 1, 700);
  list.forEach((raw, i) => {
    const [nm, look] = pair(raw, '='), k = ease((local - 0.4 - i * 0.45) / 0.4); if (!k) return;
    const kind = kindOf(look);
    c.save(); c.globalAlpha = k;
    if (wide) {
      const y = 480 + i * 260; round(c, 90, y, 900, 230, 28, '#eaf5e2'); c.lineWidth = 4; c.strokeStyle = ORANGE; c.beginPath(); c.roundRect(90, y, 900, 230, 28); c.stroke();
      c.save(); c.beginPath(); c.roundRect(110, y + 12, 250, 206, 20); c.clip(); symptom(c, kind, 235, y + 125, GRASSY.includes(kind) ? 0.42 : kind === 'मुड़ी' || kind === 'नोक' ? 0.55 : 0.62, t); c.restore();
      textBlock(c, nm, 650, y + 118, 560, 64, INK, 1, 900);
    } else {
      const col = i % 3, row = Math.floor(i / 3), inRow = Math.min(3, list.length - row * 3), x = 540 + (col - (inRow - 1) / 2) * 300, y = 640 + row * 350;
      round(c, x - 130, y - 150, 260, 300, 26, '#eaf5e2'); c.lineWidth = 4; c.strokeStyle = ORANGE; c.beginPath(); c.roundRect(x - 130, y - 150, 260, 300, 26); c.stroke();
      c.save(); c.beginPath(); c.roundRect(x - 120, y - 140, 240, 220, 20); c.clip(); symptom(c, kind, x, y - 35, GRASSY.includes(kind) ? 0.45 : kind === 'मुड़ी' || kind === 'नोक' ? 0.62 : 0.7, t); c.restore();
      textBlock(c, nm, x, y + 112, 240, 38, INK, 1, 900);
    }
    c.restore();
  });
}

// items: heading (e.g. खेत में पानी) | question chip (e.g. जड़ भूरी?) | note
function roots(c, items, local, t) {
  const [head = '', q = '', note = ''] = items, water = 590, brown = ease((local - 1.6) / 1.2);
  const sky = c.createLinearGradient(0, 260, 0, water); sky.addColorStop(0, '#9bd3f0'); sky.addColorStop(1, '#d9eefb'); c.fillStyle = sky; c.fillRect(40, 260, 1000, water - 260);
  c.fillStyle = '#4aa6e6'; c.fillRect(40, water, 1000, 90); c.fillStyle = '#ffffff66'; c.fillRect(40, water + 6, 1000, 5);
  const soil = c.createLinearGradient(0, water + 90, 0, 1300); soil.addColorStop(0, '#7a4a24'); soil.addColorStop(1, '#3b2110'); c.fillStyle = soil; c.fillRect(40, water + 90, 1000, 1300 - water - 90);
  [220, 540, 860].forEach((x, i) => {
    c.save(); c.translate(x, water + 20);
    for (const d of [-1, 1]) { c.save(); c.rotate(d * 0.5); c.translate(0, -60); leafPath(c, 70, 40); c.fillStyle = '#eccb2b'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#b89a12'; c.stroke(); c.restore(); }
    c.strokeStyle = '#9bbf4a'; c.lineWidth = 10; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 70); c.stroke();
    const rc = brown ? `rgb(${Math.round(245 - 150 * brown)},${Math.round(235 - 170 * brown)},${Math.round(215 - 170 * brown)})` : '#f5ebd7';
    c.strokeStyle = rc; c.lineWidth = 7; c.lineCap = 'round';
    for (let r = 0; r < 6; r++) { const a = -1.2 + r * 0.48; c.beginPath(); c.moveTo(0, 90); c.quadraticCurveTo(Math.sin(a) * 60, 200, Math.sin(a) * 120, 260 + Math.abs(Math.cos(a)) * 70); c.stroke(); }
    c.restore();
  });
  if (brown > 0.6) pulse(c, 540, water + 290, 105, t);
  chip(c, '💧 ' + head, 290, 330, 440, '#2a8ad4', '#fff', 36, 70);
  if (q) { c.globalAlpha = ease((local - 1) / 0.5); chip(c, q, 790, 330, 340, '#5d3a1a', '#fff', 36, 70); c.globalAlpha = 1; }
  if (note) { c.globalAlpha = ease((local - 2.4) / 0.6); chip(c, note, 540, 1210, 900, '#ffca45', '#1c1400', 40, 88); c.globalAlpha = 1; }
}

// items: heading | hand label | note  (yellow stripes on wheat, yellow powder on the hand)
function rustHand(c, items, local, t) {
  const [head = '', hand = '', note = ''] = items;
  c.fillStyle = '#e4f2dc'; c.fillRect(40, 260, 1000, 1040);
  chip(c, head, 540, 335, 920, '#fff8e1', '#17362a', 50, 96);
  c.save(); c.translate(330, 870); grass(c, 'धारी', 1.55); c.restore();
  const k = ease((local - 1.4) / 0.6);
  if (k) {
    c.save(); c.globalAlpha = k; c.translate(790, 760 - (1 - k) * 60);
    round(c, -38, 60, 76, 280, 30, '#f0c29a'); [[-72, -70, 0.4], [-30, -110, 0.15], [14, -120, 0], [56, -94, -0.2]].forEach(([x, y, r]) => { c.save(); c.translate(x * 0.9, y + 60); c.rotate(r); round(c, -18, 0, 36, 120, 18, '#f0c29a'); c.restore(); });
    round(c, -82, 50, 164, 110, 30, '#f0c29a'); c.rotate(-0.5); round(c, -116, 20, 40, 100, 20, '#f0c29a');
    c.restore();
    for (let i = 0; i < 40; i++) { const a = (t * 0.6 + i * 0.37) % 1; c.globalAlpha = k * (1 - a) * 0.9; circle(c, 790 + Math.sin(i * 7) * 70, 840 - a * 180 + (i % 5) * 6, 5 + (i % 3), '#f6d22c'); }
    c.globalAlpha = k * 0.85; for (let i = 0; i < 26; i++) circle(c, 740 + ((i * 53) % 110), 780 + ((i * 31) % 80), 6, '#f6d22c'); c.globalAlpha = 1;
    if (hand) chip(c, hand, 790, 1150, 400, '#ffd54a', '#2a1c00', 32, 66);
  }
  if (note) { c.globalAlpha = ease((local - 2.4) / 0.6); chip(c, note, 540, 1240, 900, DEEP, '#fff', 38, 80); c.globalAlpha = 1; }
}

// items: heading | line on the bars | (leaf left, falling bars right)
function lossBars(c, items, local, t) {
  const [head = '', tag = ''] = items;
  const g = c.createLinearGradient(0, 260, 0, 1300); g.addColorStop(0, '#17553a'); g.addColorStop(1, DEEP); c.fillStyle = g; c.fillRect(40, 260, 1000, 1040);
  textBlock(c, head, 540, 370, 900, 60, '#ffd54a', 2, 900);
  c.save(); c.globalAlpha = ease(local / 0.5); symptom(c, 'हरा', 250, 800, 1.35, t); c.restore();
  const k = ease((local - 0.8) / 0.8); round(c, 470, 520, 540, 600, 30, '#fffdf4');
  textBlock(c, tag, 740, 585, 480, 40, '#c62828', 2, 900);
  [['#2e9b47', 330], ['#e0921b', 250], ['#d93b2b', 190]].forEach(([col, h], i) => { const hh = h * 1.2 * ease((local - 0.9 - i * 0.35) / 0.5); round(c, 540 + i * 140, 1070 - hh, 100, hh, 10, col); });
  c.globalAlpha = 1;
}

// items: heading | card 1 | card 2 | "banner title" | banner sub
function twoTests(c, items, local, t) {
  const [head = '', a = '', b = '', ban = '', sub = ''] = items;
  const g = c.createLinearGradient(0, 260, 0, 1300); g.addColorStop(0, '#17553a'); g.addColorStop(1, DEEP); c.fillStyle = g; c.fillRect(40, 260, 1000, 1040);
  textBlock(c, head, 540, 370, 900, 66, '#ffd54a', 1, 900);
  [[a, 300, 0], [b, 780, 1]].forEach(([txt, x, n]) => {
    const k = ease((local - 0.4 - n * 0.6) / 0.5); if (!k) return;
    c.save(); c.globalAlpha = k; c.translate(0, (1 - k) * 50); round(c, x - 210, 470, 420, 470, 30, '#fffdf4'); c.lineWidth = 4; c.strokeStyle = ORANGE; c.beginPath(); c.roundRect(x - 210, 470, 420, 470, 30); c.stroke();
    if (!n) { c.save(); c.translate(x, 690); c.rotate(0.6); round(c, -28, -120, 56, 230, 28, '#7fe0d0'); round(c, -34, -130, 68, 24, 10, '#dfe9e6'); circle(c, 40, -150 + Math.sin(t * 3) * 6, 9, '#7fe0d0'); c.restore(); }
    else { c.save(); c.translate(x, 680); c.scale(1.05, 1.05); broad(c, 'हरा', t); c.restore(); }
    textBlock(c, txt, x, 880, 390, 44, INK, 1, 900); c.restore();
  });
  const k = ease((local - 1.8) / 0.5);
  if (ban && k) { c.globalAlpha = k; round(c, 90, 990, 900, 200, 36, '#2e9b47'); textBlock(c, '✅ ' + ban, 540, 1055, 840, 56, '#fff', 1, 900); if (sub) textBlock(c, sub, 540, 1130, 840, 38, '#fff', 1, 700); c.globalAlpha = 1; }
}

// items: question | label for the top | label for the bottom  (a plant whose top or bottom leaves flash yellow)
function yourTurn(c, items, local, t) {
  const [head = '', up = '', down = ''] = items;
  const g = c.createLinearGradient(0, 260, 0, 1300); g.addColorStop(0, '#17553a'); g.addColorStop(1, DEEP); c.fillStyle = g; c.fillRect(40, 260, 1000, 1040);
  textBlock(c, head, 540, 400, 860, 80, '#ffd54a', 2, 900);
  const on = local > 1.4, phase = Math.floor((local - 1.4) / 1.3) % 2;
  plantD(c, 540, 1230, 1.5, { yellow: on ? (phase ? 'low' : 'top') : '', tall: 0.85 });
  if (on && up && !phase) chip(c, up, 820, 700, 220, '#ffd54a', '#2a1c00', 40, 72);
  if (on && down && phase) chip(c, down, 170, 1150, 240, '#ffd54a', '#2a1c00', 40, 72);
}

// items: title | sub | "बैग: यूरिया" (optional) | top red bubble (optional)
function hookLeaf(c, items, local, t) {
  const [head = '', sub = '', bag = '', worry = ''] = items;
  const ground = 1050, sky = c.createLinearGradient(0, 260, 0, ground); sky.addColorStop(0, '#9fd6f2'); sky.addColorStop(1, '#e6f5fb'); c.fillStyle = sky; c.fillRect(40, 260, 1000, ground - 260);
  c.fillStyle = '#6b4022'; c.fillRect(40, ground, 1000, 250);
  for (let i = 0; i < 12; i++) { c.save(); c.translate(90 + i * 85, ground + 5); leafPath(c, 42, 28); c.fillStyle = '#efe78a'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#b7a83a'; c.stroke(); c.restore(); }
  c.save(); c.translate(300, 760); c.scale(1.35, 1.35); broad(c, 'हल्का', t); c.restore();
  c.strokeStyle = '#4e9a3b'; c.lineWidth = 10; c.beginPath(); c.moveTo(300, 930); c.lineTo(300, ground); c.stroke();
  if (worry) { chip(c, worry, 540, 340, 900, '#d32f2f', '#fff', 40, 120); }
  else { textBlock(c, head, 540, 350, 900, 76, '#14532d', 1, 900); if (sub) textBlock(c, sub, 540, 440, 900, 50, '#c62828', 1, 900); }
  if (bag) {
    const [, nm] = pair(bag, ':'), k = ease((local - 0.6) / 0.6);
    c.save(); c.translate(760, 650); c.rotate(0.35 * k - 0.1); c.globalAlpha = k; round(c, -120, -150, 240, 300, 16, '#fbfbf3'); round(c, -90, -70, 180, 90, 10, '#2e7d32'); textBlock(c, nm, 0, -26, 160, 48, '#fff', 1, 900); c.restore();
    c.globalAlpha = 1; for (let i = 0; i < 14; i++) { const a = (t * 0.7 + i / 14) % 1; c.globalAlpha = k * (1 - a * 0.6); circle(c, 590 + Math.sin(i * 5) * 55, 800 + a * 200, 6, '#fff'); } c.globalAlpha = 1;
  }
}

// items: main bubble text | second line in red/orange
function bubbleLeaf(c, items, local, t) {
  const [a = '', b = ''] = items, ground = 1100;
  const sky = c.createLinearGradient(0, 260, 0, ground); sky.addColorStop(0, '#9fd6f2'); sky.addColorStop(1, '#e6f5fb'); c.fillStyle = sky; c.fillRect(40, 260, 1000, ground - 260);
  c.fillStyle = '#6b4022'; c.fillRect(40, ground, 1000, 200);
  for (let i = 0; i < 12; i++) { c.save(); c.translate(90 + i * 85, ground + 5); leafPath(c, 42, 28); c.fillStyle = '#efe78a'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#b7a83a'; c.stroke(); c.restore(); }
  c.strokeStyle = '#4e9a3b'; c.lineWidth = 10; c.beginPath(); c.moveTo(540, 890); c.lineTo(540, ground); c.stroke();
  const wob = Math.sin(t * 2) * 0.03; c.save(); c.translate(540, 760); c.rotate(wob); c.scale(1.4, 1.4); broad(c, 'हल्का', t); c.restore();
  const k = ease(local / 0.5);
  c.save(); c.translate(540, 420); c.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k); c.globalAlpha = k;
  round(c, -440, -110, 880, 210, 36, '#fffdf4'); c.lineWidth = 5; c.strokeStyle = ORANGE; c.beginPath(); c.roundRect(-440, -110, 880, 210, 36); c.stroke();
  c.fillStyle = '#fffdf4'; c.beginPath(); c.moveTo(-36, 98); c.lineTo(0, 170); c.lineTo(36, 98); c.fill(); c.strokeStyle = ORANGE; c.beginPath(); c.moveTo(-36, 100); c.lineTo(0, 170); c.lineTo(36, 100); c.stroke();
  textBlock(c, a, 0, -30, 800, 52, INK, 1, 900); if (b) textBlock(c, b, 0, 50, 800, 44, '#d84315', 1, 900);
  c.restore();
}

// items: what the picture shows | short Hindi caption. board.img is filled by the app before recording (AI-made picture).
function aiPicture(c, items, local, t, board) {
  const [, cap = ''] = items, img = board?.img;
  if (!img) {
    const g = c.createLinearGradient(0, 260, 0, 1300); g.addColorStop(0, '#17553a'); g.addColorStop(1, DEEP); c.fillStyle = g; c.fillRect(40, 260, 1000, 1040);
    textBlock(c, cap || 'चित्र', 540, 780, 860, 60, '#ffd54a', 2, 900); return;
  }
  const zoom = 1.04 + Math.min(local, 12) * 0.008, s = Math.max(1000 / img.width, 1040 / img.height) * zoom;
  c.save(); c.translate(540, 780); c.scale(s, s); c.drawImage(img, -img.width / 2, -img.height / 2); c.restore();
  if (cap) { const g = c.createLinearGradient(0, 1080, 0, 1300); g.addColorStop(0, '#00000000'); g.addColorStop(1, '#000000aa'); c.fillStyle = g; c.fillRect(40, 1080, 1000, 220); c.globalAlpha = ease(local / 0.5); chip(c, cap, 540, 1235, 900, '#ffca45', '#1c1400', 42, 88); c.globalAlpha = 1; }
}

export const DRAW2 = { 'चित्र': aiPicture, 'लक्षण': symptomCard, 'चलते': moving, 'शक': suspect, 'पहचान': lookGrid, 'जड़': roots, 'रतुआ': rustHand, 'घटे': lossBars, 'दोजाँच': twoTests, 'बारी': yourTurn, 'रुको': hookLeaf, 'बुलबुला': bubbleLeaf };
