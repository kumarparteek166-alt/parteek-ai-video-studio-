// "Board" story: an explainer board above Rampal and Lohan ji, captions and a title strip below.
import { person } from './cast.js';
import { PANELS, paintPanel } from './visuals.js';
import { SPEAKERS, castOf } from './speakers.js';
import { round, circle, textBlock, logoBadge, photoCard } from './engine.js';

const GREEN = '#14532d', GOLD = '#d98e04', CREAM = '#fffbef';
const ease = (x) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
const SPOTS = [[/सफ़ेद|सफेद|white/i, '#ffffff'], [/कत्थई|भूर|brown/i, '#8d3b12'], [/पील|yellow/i, '#fdd835'], [/काल|black/i, '#1f1f1f']];
const spotColor = (text) => SPOTS.find(([re]) => re.test(text))?.[1];

const GRASS = /गेहूं|गेहूँ|धान|गन्ना|गन्ने|मक्का|मक्की|जौ(?![\u0900-\u097F])|बाजरा|बाजरे|ज्वार|wheat|paddy|rice|maize/i;
// Long narrow blade for wheat, paddy, sugarcane and maize; stripes for rust-like symptoms.
function blade(c, x, y, s, spots, stripes) {
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(0.22);
  const outline = () => { c.beginPath(); c.moveTo(8, -180); c.bezierCurveTo(62, -90, 58, 60, 20, 180); c.lineTo(-20, 180); c.bezierCurveTo(-55, 40, -38, -90, 8, -180); };
  outline(); c.fillStyle = '#7cb342'; c.fill();
  c.save(); outline(); c.clip();
  c.strokeStyle = '#558b2f'; c.lineWidth = 3;
  for (const dx of [-26, -9, 9, 26]) { c.beginPath(); c.moveTo(dx, 180); c.quadraticCurveTo(dx * 1.3, 0, 8, -175); c.stroke(); }
  if (spots && stripes) {
    c.strokeStyle = spots; c.lineWidth = 9; c.lineCap = 'round'; c.setLineDash([16, 9]);
    for (const [dx, a, b] of [[-18, -90, 90], [2, -130, 140], [22, -60, 120]]) { c.beginPath(); c.moveTo(dx, a); c.lineTo(dx, b); c.stroke(); }
  } else if (spots) for (let i = 0; i < 16; i++) circle(c, Math.sin(i * 2.4) * (8 + (i % 4) * 8), -115 + i * 16, 7 + (i % 3) * 3, spots);
  c.restore();
  outline(); c.lineWidth = 6; c.strokeStyle = '#33691e'; c.stroke();
  c.restore();
}

function leaf(c, x, y, s, spots, crop = '') {
  if (GRASS.test(crop)) return blade(c, x, y, s, spots, /धारी|धारिया|धारियाँ|रतुआ|stripe/i.test(crop));
  c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.moveTo(0, -170); c.bezierCurveTo(150, -110, 130, 90, 0, 150); c.bezierCurveTo(-130, 90, -150, -110, 0, -170);
  c.fillStyle = '#7cb342'; c.fill(); c.lineWidth = 7; c.strokeStyle = '#33691e'; c.stroke();
  c.beginPath(); c.moveTo(0, -140); c.lineTo(0, 185);
  for (let i = -2; i <= 2; i++) { c.moveTo(0, i * 45); c.lineTo(72, i * 45 - 45); c.moveTo(0, i * 45); c.lineTo(-72, i * 45 - 45); }
  c.lineWidth = 5; c.stroke();
  if (spots) for (let i = 0; i < 17; i++) circle(c, Math.sin(i * 2.4) * (18 + (i % 5) * 13), -105 + i * 13, 9 + (i % 3) * 4, spots);
  c.restore();
}
function plant(c, x, y, sick) {
  c.strokeStyle = sick ? '#b09a55' : '#558b2f'; c.lineCap = 'round'; c.lineWidth = 14;
  c.beginPath(); c.moveTo(x, y);
  if (sick) { c.bezierCurveTo(x + 40, y - 70, x - 45, y - 130, x + 10, y - 190); }
  else c.lineTo(x, y - 230);
  c.stroke(); c.lineWidth = 9;
  for (let i = 1; i <= 3; i++) for (const d of [-1, 1]) {
    c.beginPath(); c.moveTo(x, y - i * 52);
    c.quadraticCurveTo(x + d * 45, y - i * 52 - 15, x + d * (sick ? 40 : 75), y - i * 52 - (sick ? -20 : 55)); c.stroke();
  }
  if (!sick) circle(c, x, y - 232, 24, '#fdd835');
}
function pill(c, text, x, y, w, fill, color = '#fff', size = 34) {
  round(c, x - w / 2, y - 34, w, 68, 34, fill);
  textBlock(c, text, x, y + 2, w - 30, size, color, 1);
}

// A real photo, cropped to fill its frame.
function snap(c, img, x, y, w, h) {
  const fit = Math.max(w / img.width, h / img.height), sw = w / fit, sh = h / fit;
  c.save(); c.beginPath(); c.roundRect(x, y, w, h, 24); c.clip();
  c.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h);
  c.restore();
  c.lineWidth = 7; c.strokeStyle = GREEN; c.beginPath(); c.roundRect(x, y, w, h, 24); c.stroke();
}

// Everything on the board sits inside x 80..1000, y 290..690.
function paintBoard(c, board, local, steps, title, photos = []) {
  const [a = '', b = '', d = ''] = board.items;
  const crop = [title, ...board.items].join(' ');
  if (photos[0] && ['leaf', 'question', 'compare'].includes(board.type)) {
    if (board.type === 'compare') {
      snap(c, photos[0], 100, 355, 420, 250);
      if (photos[1]) snap(c, photos[1], 560, 355, 420, 250); else leaf(c, 770, 485, 0.75, spotColor(b) || '#8d3b12', crop);
      pill(c, a, 310, 648, 430, '#fff', GREEN); pill(c, b, 770, 648, 430, '#8d3b12');
      if (d) pill(c, d, 540, 320, 380, '#37474f');
    } else {
      const text = board.type === 'question' ? a : [a, b].filter(Boolean).join(' • ');
      snap(c, photos[0], 230, 305, 620, 290); pill(c, text, 540, 645, 860, GREEN);
    }
  } else if (board.type === 'leaf') {
    leaf(c, b ? 300 : 540, 455, 1, spotColor(a) || '#ffffff', crop);
    if (b) { pill(c, b, 730, 420, 500, GREEN); pill(c, a, 300, 655, 420, '#fff', GREEN); }
    else pill(c, a, 540, 655, 700, '#fff', GREEN);
  } else if (board.type === 'compare') {
    leaf(c, 310, 485, 0.8, spotColor(a) || '#ffffff', crop); leaf(c, 770, 485, 0.8, spotColor(b) || '#8d3b12', crop);
    pill(c, a, 310, 648, 430, '#fff', GREEN); pill(c, b, 770, 648, 430, '#8d3b12');
    if (d) pill(c, d, 540, 312, 380, '#37474f');
  } else if (board.type === 'weather') {
    pill(c, 'मौसम', 540, 335, 300, '#00796b');
    round(c, 225, 400, 40, 180, 20, '#fff'); c.strokeStyle = '#37474f'; c.lineWidth = 6; c.stroke();
    round(c, 235, 480 + Math.sin(local * 2) * 8, 20, 100, 10, '#1e88e5'); circle(c, 245, 580, 38, '#1e88e5');
    for (const [x, y, r] of [[500, 520, 55], [560, 480, 70], [620, 525, 50]]) circle(c, x + Math.sin(local) * 10, y, r, '#cfd8dc');
    round(c, 765, 420, 170, 170, 18, '#fff'); round(c, 765, 420, 170, 48, 12, '#d32f2f');
    textBlock(c, d, 850, 530, 155, 40, '#17362a', 2);
    pill(c, a, 245, 655, 280, '#1e88e5'); pill(c, b, 560, 655, 280, '#607d8b'); if (d) pill(c, 'समय', 850, 655, 240, '#c62828');
  } else if (board.type === 'plant') {
    plant(c, 300, 590, false); plant(c, 780, 590, true);
    pill(c, a || 'स्वस्थ', 300, 650, 360, '#2e7d32'); pill(c, b || 'रोगी', 780, 650, 360, '#8d3b12');
  } else if (board.type === 'steps') {
    textBlock(c, steps.length > 1 ? `${steps.length} काम ✅` : 'क्या करें ✅', 540, 330, 800, 44, GREEN, 1, 900);
    steps.slice(-3).forEach(([title, sub], i, list) => {
      const k = i === list.length - 1 ? ease(local / 0.5) : 1, y = 375 + i * 105, n = steps.length - list.length + i + 1;
      c.globalAlpha = k;
      round(c, 100 - (1 - k) * 200, y, 880, 94, 22, ['#c77700', '#7b3f10', '#1b8a3e'][(n - 1) % 3]);
      circle(c, 160, y + 47, 30, '#fff'); textBlock(c, String(n), 160, y + 49, 50, 34, GREEN, 1, 900);
      textBlock(c, title, 580, y + (sub ? 32 : 49), 760, 36, '#fff', 1);
      if (sub) textBlock(c, sub, 580, y + 70, 760, 27, '#fff', 1, 600);
      c.globalAlpha = 1;
    });
  } else if (board.type === 'photo') {
    photoCard(c, board.photo, 310, 290, 1); textBlock(c, a, 540, 650, 850, 46, GREEN, 1, 900);
  } else if (board.type === 'question') {
    textBlock(c, a, 540, 350, 840, 50, GREEN, 2, 900);
    leaf(c, 480, 535, 0.82, spotColor(a), crop); textBlock(c, '?', 690, 500 + Math.sin(local * 4) * 10, 120, 150, GOLD, 1, 900);
  } else { // badges
    board.items.slice(0, 3).forEach((item, i) => {
      const k = ease((local - i * 0.4) / 0.4);
      c.globalAlpha = k; pill(c, item, 540, 370 + i * 115, 820 * (0.9 + 0.1 * k), [GREEN, '#c62828', '#00695c'][i], '#fff', 42); c.globalAlpha = 1;
    });
  }
}

function field(c, now) {
  c.fillStyle = '#bfe3f2'; c.fillRect(40, 260, 1000, 560);
  c.fillStyle = '#e8cfa0'; c.fillRect(40, 800, 1000, 500);
  for (const d of [-1, 1]) for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 7; i++) {
      const k = i / 6, x = 540 + d * (120 + row * 125 + k * (90 + row * 150)), y = 815 + k * 430, s = 20 + k * 55;
      c.strokeStyle = '#2e7d32'; c.lineWidth = 4 + k * 8; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, y + 10); c.quadraticCurveTo(x, y - s / 2, x + Math.sin(now * 2 + i + row) * 6, y - s); c.stroke();
      circle(c, x + Math.sin(now * 2 + i + row) * 6, y - s, 4 + k * 9, '#fdd835');
    }
  }
}

function captions(c, scene, local, length) {
  const who = SPEAKERS[scene.speaker] || SPEAKERS.ramu, farmer = !!who.farmer, size = 6;
  const words = scene.narration.split(/\s+/);
  const at = Math.max(0, Math.min(words.length - 1, Math.floor((local / length) * words.length)));
  const chunk = words.slice(at - (at % size), at - (at % size) + size);
  round(c, 40, 1325, 1000, 210, 28, farmer ? '#ffffff' : '#173d24');
  c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillStyle = farmer ? GOLD : '#ffca45'; c.font = '800 32px system-ui'; c.fillText(who.name, 80, 1368);
  // lay the words out in up to two lines, the spoken one highlighted
  let px = 60, lines;
  do {
    c.font = `900 ${px}px "Noto Sans Devanagari", system-ui`;
    lines = [[]]; let w = 0;
    chunk.forEach((word, i) => {
      const ww = c.measureText(word + ' ').width;
      if (w + ww > 920 && lines[lines.length - 1].length) { lines.push([]); w = 0; }
      lines[lines.length - 1].push([word, ww, i === at % size]); w += ww;
    });
    px -= 2;
  } while (lines.length > 2 && px > 28);
  lines.forEach((line, n) => {
    let x = 80;
    for (const [word, ww, now] of line) {
      c.fillStyle = now ? (farmer ? GOLD : '#ffca45') : farmer ? '#1f2a22' : '#fff';
      c.fillText(word, x, 1432 + n * 62); x += ww;
    }
  });
}

export function drawBoard(c, film, now) {
  const { script, cuts, speech, duration, phone } = film;
  const done = now >= speech;
  let i = cuts.length - 1;
  while (i > 0 && now < cuts[i]) i--;
  const scene = script.scenes[i], local = now - cuts[i];
  // The board stays up until a later line changes it; "steps" lines pile up.
  let at = i; while (at > 0 && !script.scenes[at].board) at--;
  const board = done ? { type: 'badges', items: ['आपके खेत में भी ऐसा है?', 'कमेंट करें', phone || 'दुकान पर आएँ'] }
    : script.scenes[at].board || { type: 'badges', items: [script.title] };
  const steps = script.scenes.slice(0, i + 1).filter((s) => s.board?.type === 'steps').map((s) => s.board.items);

  c.fillStyle = '#ece4cb'; c.fillRect(0, 0, 1080, 1920);
  c.fillStyle = '#fff'; c.fillRect(0, 0, 1080, 232);
  if (film.logo) logoBadge(c, film.logo, 120, 122, 78);
  else { circle(c, 120, 122, 78, GREEN); textBlock(c, 'PTC', 120, 125, 130, 50, '#ffd54a', 1, 900); }
  textBlock(c, 'PARTEEK TRADING COMPANY', 640, 90, 800, 50, GREEN, 1, 900);
  textBlock(c, 'किसान ज्ञान श्रृंखला • रामपाल × लोहान जी', 560, 165, 620, 32, GOLD, 1);
  round(c, 890, 140, 150, 54, 27, GREEN); textBlock(c, 'भाग ' + film.episode, 965, 169, 130, 30, '#fff', 1);

  const panel = !done && PANELS.includes(board.type); // a full-size picture instead of the field and board card
  c.save(); c.beginPath(); c.roundRect(40, 260, 1000, 1040, 40); c.clip();
  if (panel) paintPanel(c, board, now - cuts[at], now);
  else field(c, now);
  const talking = !done ? scene.speaker : '', mouth = !done && film.level ? film.level(now) : 0;
  const all = castOf(script), farmers = all.filter((id) => SPEAKERS[id].farmer), others = all.filter((id) => !SPEAKERS[id].farmer);
  const lineUp = [...others, ...farmers], crowd = lineUp.length;
  if (!panel) lineUp.forEach((id, n) => {
    const speaking = talking === id, farmer = !!SPEAKERS[id].farmer;
    const x = crowd === 2 ? [270, 810][n] : 40 + (1000 * (n + 0.5)) / crowd;
    person(c, id, { x, y: 1265, scale: [0.55, 0.55, 0.52, 0.48, 0.42][crowd - 1], t: now + n * 0.31, look: farmer ? -0.7 : 0.7, mouth: speaking ? mouth : 0,
      pose: speaking ? (farmer ? (i < 2 ? 'ask' : 'explain') : ['explain', 'point'][i % 2]) : done ? (farmer ? 'happy' : 'namaste') : farmer ? 'think' : 'idle',
      mood: farmer && i < 3 && !done ? 'worried' : 'happy' });
  });
  c.restore();
  c.strokeStyle = GOLD; c.lineWidth = 8; c.beginPath(); c.roundRect(40, 260, 1000, 1040, 40); c.stroke();
  if (!panel) {
    round(c, 70, 285, 940, 420, 30, CREAM);
    paintBoard(c, board, done ? now - speech : now - cuts[at], steps, script.title, film.photos);
  }

  if (!done) captions(c, scene, local, (i + 1 < cuts.length ? cuts[i + 1] : speech) - cuts[i]);
  round(c, 60, 1560, 960, 180, 44, GOLD); round(c, 68, 1568, 944, 164, 38, '#173d24');
  textBlock(c, script.title, 540, 1628, 880, 56, '#fff', 1, 900);
  textBlock(c, script.subtitle || 'पहचान, कारण और बचाव', 540, 1697, 880, 34, '#ffca45', 1);
  round(c, 60, 1768, 960, 10, 5, '#00000022'); round(c, 60, 1768, 960 * Math.min(1, now / duration), 10, 5, GREEN);
  c.fillStyle = GREEN; c.fillRect(0, 1805, 1080, 115);
  textBlock(c, 'PARTEEK TRADING COMPANY • लिब्बरहेड़ी' + (phone ? ' • ' + phone : ''), 540, 1864, 1020, 34, '#fff', 1);
}
