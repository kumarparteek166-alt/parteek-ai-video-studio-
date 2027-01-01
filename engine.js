import { person } from './cast.js';
import { SPEAKERS, castOf } from './speakers.js';
import { drawBoard } from './board.js';
// Deterministic 2D animation: draw(ctx, film, t) paints the frame at time t.
const W = 1080, H = 1920;
const FONT = '"Noto Sans Devanagari", system-ui, sans-serif';
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => 1 - Math.pow(1 - clamp(x), 3);
const pop = (x) => { x = clamp(x); return 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2); };

// Split the timeline by narration length, snapping each cut to a nearby pause.
export function timeScenes(scenes, speech, samples, rate) {
  const total = scenes.reduce((n, s) => n + s.narration.length, 0) || 1;
  const cuts = [0];
  let acc = 0;
  for (let i = 0; i < scenes.length - 1; i++) {
    acc += scenes[i].narration.length;
    let guess = (acc / total) * speech;
    if (samples) guess = nearestPause(samples, rate, guess, speech);
    cuts.push(Math.max(guess, cuts[i] + 1));
  }
  return cuts;
}

function nearestPause(samples, rate, at, speech) {
  const win = Math.floor(rate * 0.12);
  let best = at, bestScore = Infinity;
  for (let t = Math.max(0, at - 2.5); t < Math.min(speech, at + 2.5); t += 0.06) {
    const a = Math.floor(t * rate);
    let sum = 0;
    for (let i = a; i < a + win && i < samples.length; i++) sum += Math.abs(samples[i]);
    const score = sum / win + Math.abs(t - at) * 0.004;
    if (score < bestScore) { bestScore = score; best = t + 0.06; }
  }
  return best;
}

export function round(c, x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill();
}
export function circle(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill();
}
function wrap(c, text, max) {
  const lines = [''];
  for (const word of text.split(/\s+/)) {
    const next = (lines[lines.length - 1] + ' ' + word).trim();
    if (c.measureText(next).width > max && lines[lines.length - 1]) lines.push(word);
    else lines[lines.length - 1] = next;
  }
  return lines;
}
export function textBlock(c, text, x, y, max, size, color, maxLines = 2, weight = 800) {
  let lines;
  do { c.font = `${weight} ${size}px ${FONT}`; lines = wrap(c, text, max); size -= 2; }
  while ((lines.length > maxLines || lines.some((l) => c.measureText(l).width > max)) && size > 24);
  c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle';
  const lh = size * 1.45;
  lines.forEach((l, i) => c.fillText(l, x, y + (i - (lines.length - 1) / 2) * lh));
}

function background(c, t) {
  const sky = c.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#0f4c5c'); sky.addColorStop(0.55, '#7fc8a9'); sky.addColorStop(1, '#e9f5c9');
  c.fillStyle = sky; c.fillRect(0, 0, W, H);
  c.save(); c.translate(900, 330); c.rotate(t * 0.15);
  c.fillStyle = '#ffe08255';
  for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.fillRect(-7, 105, 14, 55); }
  circle(c, 0, 0, 85, '#ffd54a'); c.restore();
  c.fillStyle = '#ffffffbb';
  for (let i = 0; i < 3; i++) {
    const x = ((t * (18 + i * 9) + i * 430) % 1400) - 160, y = 260 + i * 105;
    for (const [dx, dy, r] of [[0, 0, 42], [45, -20, 52], [95, 0, 40]]) circle(c, x + dx, y + dy, r, '#ffffffaa');
  }
  const hill = (y, amp, color, phase) => {
    c.beginPath(); c.moveTo(0, H);
    for (let x = 0; x <= W; x += 40) c.lineTo(x, y + Math.sin(x / 210 + phase) * amp);
    c.lineTo(W, H); c.fillStyle = color; c.fill();
  };
  hill(1400, 55, '#5da65a', 1); hill(1520, 40, '#3f8a46', 3); hill(1640, 25, '#6b4a2b', 5);
  for (let row = 0; row < 2; row++)
    for (let i = 0; i < 12; i++) plant(c, i * 98 + row * 45 + 10, 1700 + row * 80, 0.55 + row * 0.12, Math.sin(t * 2 + i + row) * 0.09);
  tractor(c, ((t * 55) % 1500) - 220, 1615, t);
}

function plant(c, x, y, s, sway) {
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(sway);
  c.strokeStyle = '#2f7d32'; c.lineWidth = 10; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, 40); c.lineTo(0, -80); c.stroke();
  c.fillStyle = '#f4c542';
  for (let i = 0; i < 5; i++)
    for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * 13, -80 - i * 17, 8, 17, d * 0.5, 0, 7); c.fill(); }
  c.restore();
}

function tractor(c, x, y, t) {
  round(c, x, y - 55, 130, 55, 12, '#d84315');
  round(c, x + 10, y - 120, 70, 70, 8, '#bf360c');
  round(c, x + 22, y - 108, 46, 42, 6, '#b3e5fc');
  round(c, x + 108, y - 100, 10, 46, 3, '#37474f');
  for (const [dx, r] of [[30, 45], [125, 30]]) {
    circle(c, x + dx, y, r, '#212121'); circle(c, x + dx, y, r * 0.45, '#ffca28');
    c.strokeStyle = '#212121'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(x + dx, y);
    c.lineTo(x + dx + Math.cos(t * 6) * r * 0.45, y + Math.sin(t * 6) * r * 0.45); c.stroke();
  }
}

function icon(c, name, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  circle(c, 0, 0, 150, '#fff8e1');
  c.lineWidth = 16; c.strokeStyle = '#ffb300'; c.beginPath(); c.arc(0, 0, 150, -1.57, -1.57 + 6.283 * ease(t)); c.stroke();
  const bob = Math.sin(t * 3) * 7;
  c.translate(0, bob);
  if (name === 'water') {
    c.fillStyle = '#1e88e5'; c.beginPath(); c.moveTo(0, -95);
    c.bezierCurveTo(95, 20, 75, 90, 0, 90); c.bezierCurveTo(-75, 90, -95, 20, 0, -95); c.fill();
    circle(c, -25, 35, 14, '#bbdefb');
  } else if (name === 'sun') {
    circle(c, 0, 0, 52, '#fb8c00');
    c.rotate(t); c.fillStyle = '#fb8c00';
    for (let i = 0; i < 8; i++) { c.rotate(Math.PI / 4); c.fillRect(-9, 68, 18, 34); }
  } else if (name === 'weather') {
    circle(c, 28, -38, 46, '#ffb300');
    for (const [a, b, r] of [[-45, 18, 42], [0, -5, 56], [50, 22, 38]]) circle(c, a, b, r, '#78909c');
  } else if (name === 'money') {
    for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#f9a825' : '#fbc02d'; c.beginPath(); c.ellipse(0, 70 - i * 30, 75, 25, 0, 0, 7); c.fill(); }
    c.fillStyle = '#5d4037'; c.font = `900 80px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('₹', 0, -55);
  } else if (name === 'tractor') {
    tractor(c, -78, 45, t);
  } else if (name === 'pest') {
    c.strokeStyle = '#3e2723'; c.lineWidth = 9;
    for (const d of [-1, 1]) for (const dy of [-30, 10, 50]) { c.beginPath(); c.moveTo(0, dy); c.lineTo(d * 95, dy + d * 0 + 15); c.stroke(); }
    circle(c, 0, -55, 30, '#3e2723'); circle(c, 0, 15, 62, '#e53935');
    for (const [a, b] of [[-28, -5], [28, -5], [-22, 40], [22, 40]]) circle(c, a, b, 12, '#3e2723');
  } else if (name === 'fertilizer') {
    round(c, -65, -70, 130, 160, 22, '#43a047'); round(c, -45, -95, 90, 35, 8, '#2e7d32');
    c.fillStyle = '#fff'; c.font = `900 46px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('NPK', 0, 15);
  } else if (name === 'soil') {
    c.fillStyle = '#6d4c41'; c.beginPath(); c.ellipse(0, 55, 100, 48, 0, 0, 7); c.fill();
    plant(c, 0, 15, 0.8, Math.sin(t * 2) * 0.1);
  } else if (name === 'seed') {
    for (const [a, b, r] of [[-40, 20, -0.5], [30, -30, 0.6], [30, 50, 0.1]]) {
      c.fillStyle = '#a1662f'; c.beginPath(); c.ellipse(a, b, 27, 45, r, 0, 7); c.fill();
    }
  } else {
    plant(c, 0, 45, 1.05, Math.sin(t * 2) * 0.1);
  }
  c.restore();
}

// ---- story series: field, road, shop ----
const SIZE = 0.8, GROUND = 1610;
function nameTag(c, name, x, talking, w = 280) {
  round(c, x - w / 2, 1622, w, 56, 28, talking ? '#ffb300' : '#0b2118ee');
  textBlock(c, name, x, 1651, w - 26, 34, talking ? '#1c1400' : '#fff', 1);
}
// Where everyone stands in the shop: farmers on the left, shopkeeper and expert behind the counter.
function places(film) {
  const cast = castOf(film.script), farmers = cast.filter((id) => SPEAKERS[id].farmer);
  const [xs, size] = [[[290], SIZE], [[165, 405], 0.66], [[105, 290, 475], 0.55]][farmers.length - 1];
  const at = Object.fromEntries(farmers.map((id, i) => [id, { x: xs[i], scale: size }]));
  const two = cast.includes('expert');
  at.dukandar = { x: two ? 665 : 785, scale: two ? 0.66 : SIZE };
  if (two) at.expert = { x: 915, scale: 0.66 };
  return { at, farmers };
}
// The farmers walking or standing together, led by whoever is first in the list.
function farmersTogether(c, film, o) {
  const talker = o.talker;
  o.ids.forEach((id, i) => person(c, id, { ...o.base, x: o.base.x - i * 200, scale: o.base.scale * (o.ids.length > 1 ? 0.88 : 1), t: o.base.t + i * 0.37, mouth: talker === id ? o.mouth : 0 }));
}

// Rampal in his own field. p runs 0..1; he walks in, stops and then thinks or smiles.
function fieldStage(c, p, now, o) {
  background(c, now);
  for (let row = 0; row < 3; row++)
    for (let i = 0; i < 10; i++) plant(c, 30 + i * 112 + row * 40, 1400 + row * 105, 0.7 + row * 0.12, Math.sin(now * 2 + i + row) * 0.08);
  if (o.sick) for (let i = 0; i < 4; i++) { // yellowing patch he is worried about
    c.save(); c.filter = 'sepia(1) saturate(2.6)'; plant(c, 660 + i * 85, 1640, 1.35, 0.2 + Math.sin(now + i) * 0.05); c.restore();
  }
  const walk = clamp(p / 0.45), walking = walk < 1;
  const ids = o.ids || ['ramu'];
  farmersTogether(c, null, { ids, talker: o.talker || 'ramu', mouth: o.mouth,
    base: { x: -200 + (620 + (ids.length - 1) * 110) * walk, y: GROUND, scale: SIZE, t: now, walking, dir: 1, look: 0.7, pose: o.pose, mood: o.mood } });
  if (!walking && o.pose === 'think' && ids.length === 1) { // thought bubble
    circle(c, 590, 930, 16, '#fff'); circle(c, 640, 880, 28, '#fff'); circle(c, 760, 760, 115, '#fff');
    textBlock(c, '?', 760, 765, 150, 150, '#e65100', 1, 900);
  }
}

// ---- the shop from outside ----
function sprayer(c, x, y) { // knapsack sprayer standing on the ground (x, y)
  c.lineCap = 'round'; c.strokeStyle = '#263238'; c.lineWidth = 9;
  c.beginPath(); c.moveTo(x + 40, y - 40); c.bezierCurveTo(x + 105, y - 20, x + 90, y - 150, x + 62, y - 170); c.stroke();
  c.strokeStyle = '#90a4ae'; c.beginPath(); c.moveTo(x + 62, y - 170); c.lineTo(x + 45, y - 265); c.stroke();
  circle(c, x + 44, y - 270, 9, '#ffb300');
  round(c, x - 48, y - 160, 96, 160, 28, '#f9a825'); round(c, x - 36, y - 148, 24, 128, 12, '#ffd54f');
  round(c, x - 22, y - 186, 44, 30, 8, '#263238'); round(c, x - 48, y - 30, 96, 30, 10, '#37474f');
  c.strokeStyle = '#263238'; c.lineWidth = 12; c.beginPath(); c.moveTo(x - 30, y - 150); c.quadraticCurveTo(x - 72, y - 90, x - 34, y - 34); c.stroke();
}
function sack(c, x, y, label, color) {
  round(c, x - 62, y - 130, 124, 130, 26, color); round(c, x - 45, y - 150, 90, 30, 10, color);
  round(c, x - 46, y - 100, 92, 58, 8, '#fffdf4');
  textBlock(c, label, x, y - 71, 84, 32, '#1b5e3a', 1, 900);
}
function poster(c, x, y, title, lines, color) {
  round(c, x, y, 180, 292, 12, '#fffdf4'); round(c, x + 8, y + 8, 164, 76, 8, color);
  textBlock(c, title, x + 90, y + 47, 152, 34, '#fff', 1, 900);
  lines.forEach((l, i) => textBlock(c, l, x + 90, y + 120 + i * 47, 154, 30, '#17362a', 1));
}
function shopFront(c, logo, festive) {
  c.fillStyle = '#cfa06b'; c.fillRect(0, 1570, W, 60);
  round(c, 30, 830, 1020, 750, 14, '#f4d9a4');
  c.fillStyle = '#b5563a'; c.fillRect(30, 1540, 1020, 40);
  // signboard
  round(c, 40, 825, 1000, 200, 22, '#ffd54a'); round(c, 52, 837, 976, 176, 16, '#14532d');
  if (logo) logoBadge(c, logo, 130, 895, 56);
  textBlock(c, 'PARTEEK TRADING COMPANY', logo ? 600 : 540, 888, logo ? 800 : 920, 58, '#ffd54a', 1, 900);
  textBlock(c, 'लिब्बरहेड़ी, उत्तराखंड', 540, 948, 900, 36, '#fff', 1);
  textBlock(c, festive ? 'स्प्रेयर • मशीनरी • स्पेयर पार्ट्स • फल बैग' : 'खाद • बीज • कृषि दवाइयाँ • स्प्रेयर', 540, 994, 920, 32, '#b9f6ca', 1);
  // big open gate with stocked shelves inside
  round(c, 236, 1085, 608, 485, 8, '#6d4c41'); c.fillStyle = '#3b2a20'; c.fillRect(254, 1103, 572, 467);
  const colors = ['#43a047', '#1e88e5', '#fb8c00', '#8e24aa', '#e53935', '#eceff1'];
  for (let row = 0; row < 4; row++) {
    const y = 1230 + row * 100;
    for (let i = 0; i < 9; i++) { round(c, 268 + i * 62, y - 62, 44, 62, 9, colors[(i + row) % 6]); round(c, 273 + i * 62, y - 42, 34, 24, 4, '#fffdf4'); }
    c.fillStyle = '#a1703a'; c.fillRect(254, y, 572, 12);
  }
  c.fillStyle = '#90a4ae'; c.fillRect(254, 1103, 572, 52); // rolled-up shutter
  c.fillStyle = '#607d8b'; for (let y = 1112; y < 1155; y += 11) c.fillRect(254, y, 572, 3);
  // striped awning
  for (let i = 0; i < 12; i++) {
    const x = 30 + i * 85, color = i % 2 ? '#fff8e1' : '#e53935';
    c.fillStyle = color; c.fillRect(x, 1025, 85, 52); circle(c, x + 42.5, 1077, 42.5, color);
  }
  if (festive) { // the shop as described on the website: sprayers, machinery, spare parts, fruit bags, soil test
    poster(c, 43, 1150, 'उपलब्ध', ['स्प्रेयर', 'कृषि मशीनरी', 'स्पेयर पार्ट्स', 'फल बैग'], '#2e7d32');
    poster(c, 857, 1150, 'सेवा', ['मिट्टी की जाँच', 'सही सलाह', 'कैश ऑन', 'डिलीवरी'], '#e65100');
    fruitBags(c, 480, 1600); soilJar(c, 610, 1600);
  } else {
    poster(c, 43, 1150, 'उपलब्ध', ['उर्वरक', 'उन्नत बीज', 'कीटनाशक', 'स्प्रेयर'], '#2e7d32');
    poster(c, 857, 1150, 'सेवा', ['सही सलाह', 'सही दवा', 'फसल की', 'देखभाल'], '#e65100');
    sack(c, 505, 1600, 'DAP', '#8bc34a'); sack(c, 615, 1610, 'यूरिया', '#ffb74d');
  }
  sprayer(c, 80, 1610); sprayer(c, 985, 1610);
}
function fruitBags(c, x, y) { // a bundle of white paper fruit-protection bags
  for (let n = 0; n < 3; n++) {
    const bx = x - 70 + n * 52, by = y - n % 2 * 12;
    round(c, bx, by - 120, 56, 120, 6, '#fffdf4'); c.strokeStyle = '#cfd8dc'; c.lineWidth = 3; c.strokeRect(bx + 2, by - 118, 52, 116);
    c.beginPath(); c.moveTo(bx + 10, by - 100); c.lineTo(bx + 46, by - 100); c.moveTo(bx + 10, by - 86); c.lineTo(bx + 46, by - 86); c.stroke();
  }
  round(c, x - 78, y - 32, 170, 40, 8, '#2e7d32'); textBlock(c, 'फल बैग', x + 7, y - 12, 150, 28, '#fff', 1, 900);
}
function soilJar(c, x, y) { // soil-test sample bag with a tag
  round(c, x - 40, y - 120, 80, 120, 14, '#8d6e63'); round(c, x - 30, y - 140, 60, 26, 8, '#6d4c41');
  round(c, x - 34, y - 100, 68, 48, 6, '#fffdf4'); textBlock(c, 'मिट्टी', x, y - 76, 60, 24, '#3e2723', 1, 900);
}

function roadStage(c, p, now, mouth, logo, ids = ['ramu'], talker = 'ramu') {
  background(c, now);
  c.fillStyle = '#b98b57'; c.fillRect(0, 1580, W, H - 1580);
  c.save(); c.translate(520 * (1 - ease(p)), 0); shopFront(c, logo); c.restore(); // the shop comes closer
  farmersTogether(c, null, { ids, talker, mouth, base: { x: 100 + (380 + (ids.length - 1) * 120) * ease(p), y: 1665, scale: 0.63, t: now, walking: true, dir: 1, look: 1 } });
}

function shopStage(c, film, o) {
  const { now, talker, mouth, enter, turn } = o;
  const { at, farmers } = places(film);
  shop(c);
  const walk = clamp(enter);
  farmers.forEach((id, i) => {
    const speaking = talker === id, x = -180 - i * 120 + (at[id].x + 180 + i * 120) * walk;
    person(c, id, { x, y: GROUND, scale: at[id].scale, t: now + i * 0.37, walking: walk < 1, dir: 1, look: 0.7,
      pose: speaking ? (o.asking ? 'ask' : o.last ? 'happy' : 'explain') : 'idle', mouth: speaking ? mouth : 0, mood: speaking && o.asking ? 'worried' : 'happy' });
  });
  for (const id of ['dukandar', 'expert']) if (at[id]) person(c, id, { x: at[id].x, y: 1605, scale: at[id].scale, t: now, look: -0.7,
    pose: talker === id ? (turn % 4 < 2 ? 'explain' : 'point') : 'idle', mouth: talker === id ? mouth : 0 });
  round(c, 520, 1320, 530, 320, 14, '#c98d45'); round(c, 505, 1300, 552, 40, 10, '#f2bd70');
  textBlock(c, 'PARTEEK TRADING COMPANY', 785, 1430, 490, 32, '#fff', 1, 900);
  textBlock(c, 'लिब्बरहेड़ी, उत्तराखंड', 785, 1485, 490, 30, '#fff', 1);
  const width = farmers.length > 2 ? 176 : farmers.length > 1 ? 226 : 280;
  if (walk >= 1) farmers.forEach((id) => nameTag(c, SPEAKERS[id].name, at[id].x, talker === id, width));
  for (const id of ['dukandar', 'expert']) if (at[id]) nameTag(c, SPEAKERS[id].name, at[id].x, talker === id, at.expert ? 236 : 280);
}

function points(c, list, local, y0) {
  list.forEach((p, n) => {
    const a = ease((local - 0.3 - n * 0.5) / 0.5), y = y0 + n * 140;
    c.globalAlpha = a;
    round(c, 90, y, 900, 118, 30, '#fffdf4');
    textBlock(c, p, 540, y + 60, 830, 46, '#17362a');
    c.globalAlpha = 1;
  });
}

export function photoCard(c, img, y, h, grow) {
  const fit = Math.min(780 / img.width, (h - 35) / img.height) * grow;
  round(c, 120, y, 840, h, 36, '#fffdf4');
  c.drawImage(img, 540 - img.width * fit / 2, y + h / 2 - img.height * fit / 2, img.width * fit, img.height * fit);
}

// The first farmer line starts in the field and continues while he walks to the shop.
function storyScene(c, film, i, local, length, t, now) {
  const scene = film.script.scenes[i];
  const talking = t >= 0 && t < film.speech;
  const mouth = talking && film.level ? film.level(t) : 0;
  const ids = places(film).farmers;
  const hasField = film.script.scenes[0].speaker === 'ramu' && film.script.scenes.length > 2;
  const p = clamp(local / length);
  let inShop = false;
  if (hasField && i === 0 && p < 0.55) fieldStage(c, p / 0.55, now, { sick: true, pose: 'think', mood: 'worried', mouth, ids });
  else if (hasField && i === 0 && p < 0.82) roadStage(c, (p - 0.55) / 0.27, now, mouth, film.logo, ids);
  else {
    inShop = true;
    const enter = !hasField ? (local + (i ? 9 : 0)) / 1.6 : i === 0 ? (p - 0.82) / 0.16 : 1;
    c.save(); camera(c, film, t);
    shopStage(c, film, { now, mouth, enter, turn: i, talker: talking ? scene.speaker : '', asking: i === (hasField ? 1 : 0), last: i === film.script.scenes.length - 1 });
    c.restore();
  }
  round(c, 60, 215, 960, 150, 40, '#0b2118f2');
  textBlock(c, scene.heading || film.script.title, 540, 292, 880, 54, '#fff');
  if (!inShop) return;
  if (scene.photo) {
    photoCard(c, scene.photo, 390, 360, 1);
    textBlock(c, scene.name, 540, 790, 900, 48, '#17362a', 1, 900);
  } else if (scene.points.length) points(c, scene.points, local, 420);
}

// The shopkeeper steps out of his shop to greet farmers or announce an offer.
function announceScene(c, film, scene, i, local, t, now) {
  background(c, now);
  c.fillStyle = '#b98b57'; c.fillRect(0, 1580, W, H - 1580);
  shopFront(c, film.logo, true);
  for (let n = 0; n <= 24; n++) { // marigold garland over the gate
    const x = 236 + n * 608 / 24, y = 1098 + Math.sin((n / 24) * Math.PI * 4) ** 2 * 42;
    circle(c, x, y, 16, n % 2 ? '#ff9800' : '#ffd600');
  }
  const flags = ['#e53935', '#fdd835', '#1e88e5', '#43a047', '#fb8c00'];
  for (let n = 0; n < 16; n++) { // festive bunting
    const x = n * 72, y = 790 + Math.sin(n * 0.8 + now * 2) * 8;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 64, y); c.lineTo(x + 32, y + 60); c.fillStyle = flags[n % 5]; c.fill();
  }
  const talking = t >= 0 && t < film.speech, mouth = talking && film.level ? film.level(t) : 0;
  const out = clamp(now / 3); // he walks from the doorway to the front
  person(c, 'ramu', { x: 1300 - 575 * clamp(now / 2.6), y: 1665, scale: 0.63, t: now, walking: now < 2.6, dir: -1, look: -0.7, pose: i ? 'happy' : 'namaste' });
  person(c, 'dukandar', { x: 540 - 175 * out, y: 1565 + 100 * out, scale: 0.5 + 0.14 * out, t: now, walking: out < 1, dir: -1,
    look: out < 1 ? 0 : 0.4, mouth, pose: i === 0 || i === film.script.scenes.length - 1 ? 'namaste' : i % 2 ? 'explain' : 'ask' });
  round(c, 60, 215, 960, 150, 40, '#7a1f12f2');
  textBlock(c, film.script.title, 540, 292, 880, 60, '#ffd54a', 2, 900);
  if (scene.photo) {
    photoCard(c, scene.photo, 390, 340, 1);
    textBlock(c, scene.name, 540, 775, 900, 48, '#fff', 1, 900);
  } else if (scene.points.length) points(c, scene.points, local, 400);
  for (let n = 0; n < 40; n++) { // falling petals
    const y = (now * (90 + (n % 5) * 22) + n * 137) % 1500 + 200, x = (n * 263) % W + Math.sin(now * 2 + n) * 30;
    c.beginPath(); c.ellipse(x, y, 9, 15, now * 2 + n, 0, 7); c.fillStyle = flags[n % 5]; c.fill();
  }
}

export function logoBadge(c, img, x, y, r) {
  c.save(); circle(c, x, y, r, '#fff'); c.beginPath(); c.arc(x, y, r - 4, 0, 7); c.clip();
  const fit = Math.min((r * 1.6) / img.width, (r * 1.6) / img.height);
  c.drawImage(img, x - img.width * fit / 2, y - img.height * fit / 2, img.width * fit, img.height * fit);
  c.restore();
}

function caption(c, scene, local, length, y) {
  const words = scene.narration.split(/\s+/), size = 8;
  const chunk = Math.max(0, Math.min(Math.ceil(words.length / size) - 1, Math.floor((local / length) * words.length / size)));
  round(c, 60, y, 960, 150, 28, '#000000c4');
  textBlock(c, words.slice(chunk * size, chunk * size + size).join(' '), 540, y + 75, 890, 44, '#fff', 2, 600);
}

function brand(c, phone, logo) {
  round(c, 60, 60, 960, 110, 55, '#0b2118ee');
  textBlock(c, 'PARTEEK TRADING COMPANY', logo ? 590 : 540, 115, logo ? 780 : 880, 48, '#ffd54a', 1, 900);
  if (logo) logoBadge(c, logo, 125, 115, 62);
  if (phone) textBlock(c, phone, 540, 1885, 800, 36, '#fff', 1);
}

function shop(c) {
  c.fillStyle = '#f6e2b8'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#1b5e3a'; c.fillRect(0, 0, W, 200);
  const colors = ['#43a047', '#1e88e5', '#fb8c00', '#8e24aa', '#e53935', '#fafafa'];
  for (let row = 0; row < 5; row++) {
    const y = 560 + row * 220;
    for (let i = 0; i < 9; i++) {
      const x = 40 + i * 116, color = colors[(i + row * 2) % colors.length];
      round(c, x + 22, y - 150, 44, 34, 6, '#455a64');
      round(c, x, y - 122, 88, 122, 16, color);
      round(c, x + 10, y - 86, 68, 50, 6, '#fffdf4');
      circle(c, x + 44, y - 61, 14, '#2e7d32');
    }
    c.fillStyle = '#9c6b30'; c.fillRect(0, y, W, 24);
  }
  c.fillStyle = '#ffffff55'; c.fillRect(0, 200, W, H);
  c.fillStyle = '#a1785a'; c.fillRect(0, 1640, W, H - 1640);
  c.fillStyle = '#8d6549'; for (let x = 0; x < W; x += 180) c.fillRect(x, 1640, 6, H - 1640);
}

function camera(c, film, t) {
  const { cuts, script } = film;
  let i = cuts.length - 1;
  while (i > 0 && t < cuts[i]) i--;
  const { at } = places(film);
  const focus = (n) => Math.max(330, Math.min(750, at[script.scenes[n].speaker]?.x ?? 540));
  const from = i ? focus(i - 1) : 540;
  const x = from + (focus(i) - from) * ease((t - cuts[i]) / 0.9);
  const zoom = Object.keys(at).length > 3 ? 1.02 : 1.07;
  c.translate(x, 1300); c.scale(zoom, zoom); c.translate(-x, -1300);
}

export function draw(c, film, now) {
  const { script, cuts, speech, duration, phone, scale } = film;
  const t = now - (film.lead || 0); // time on the voice track
  c.setTransform(scale, 0, 0, scale, 0, 0);
  if (film.board) return drawBoard(c, film, now);
  const endAt = speech + (film.story ? 3 : 0.4);
  if (!film.story) background(c, now); // the announcement draws its own scene below
  if (film.story && t >= speech + 0.2 && t < endAt) { // back to the field, happy
    fieldStage(c, (t - speech - 0.2) / 2.2, now, { pose: 'happy', mouth: 0, ids: places(film).farmers });
  } else if (t >= endAt) { // end card
    if (film.story) shop(c);
    const a = ease((t - endAt) / 0.8);
    c.globalAlpha = a;
    round(c, 70, 520, 940, 760, 48, '#0b2118f2');
    if (film.logo) logoBadge(c, film.logo, 540, 730, 135);
    else icon(c, 'crop', 540, 730, 0.9, t - speech);
    textBlock(c, 'PARTEEK TRADING COMPANY', 540, 970, 840, 66, '#ffd54a', 2, 900);
    textBlock(c, 'किसान की तरक्की, हमारी प्राथमिकता', 540, 1120, 820, 46, '#fff');
    textBlock(c, 'लिब्बरहेड़ी, उत्तराखंड', 540, 1190, 820, 40, '#ffd54a', 1);
    if (phone) textBlock(c, '📞 ' + phone, 540, 1250, 820, 42, '#fff', 1);
    c.globalAlpha = 1;
  } else {
    let i = cuts.length - 1;
    while (i > 0 && t < cuts[i]) i--;
    const scene = script.scenes[i], local = t - cuts[i];
    const end = i + 1 < cuts.length ? cuts[i + 1] : speech;
    if (film.announce) {
      announceScene(c, film, scene, i, local, t, now);
      caption(c, scene, local, end - cuts[i], 1715);
    } else if (film.story) {
      storyScene(c, film, i, local, end - cuts[i], t, now);
      caption(c, scene, local, end - cuts[i], 1710);
    } else {
    const slide = (1 - ease(local / 0.6)) * W;
    c.save(); c.translate(slide, 0);
    round(c, 60, 215, 960, 260, 40, '#0b2118f2');
    textBlock(c, scene.heading, 540, 345, 880, 70, '#fff');
    c.restore();
    const s = pop(local / 0.7);
    if (scene.photo) {
      const img = scene.photo, fit = Math.min(780 / img.width, 340 / img.height) * Math.min(s, 1.05);
      c.globalAlpha = ease(local / 0.4);
      round(c, 120, 495, 840, 375, 36, '#fffdf4');
      c.drawImage(img, 540 - img.width * fit / 2, 682 - img.height * fit / 2, img.width * fit, img.height * fit);
      c.globalAlpha = 1;
    } else if (s > 0.01) icon(c, scene.icon, 540, 670, s, local);
    scene.points.forEach((p, n) => {
      const a = ease((local - 0.8 - n * 0.7) / 0.5);
      const y = 890 + n * 170;
      c.globalAlpha = a;
      round(c, 80 - (1 - a) * 300, y, 920, 145, 32, '#fffdf4');
      circle(c, 165 - (1 - a) * 300, y + 72, 40, '#2e7d32');
      textBlock(c, String(n + 1), 165 - (1 - a) * 300, y + 74, 70, 44, '#fff', 1);
      textBlock(c, p, 590 - (1 - a) * 300, y + 74, 730, 48, '#17362a');
      c.globalAlpha = 1;
    });
    caption(c, scene, local, end - cuts[i], 1415);
    }
  }
  brand(c, phone, film.logo);
  if (film.episode) { round(c, 590, 170, 430, 44, 22, '#e65100'); textBlock(c, 'किसान ज्ञान श्रृंखला · भाग ' + film.episode, 805, 193, 400, 27, '#fff', 1); }
  c.fillStyle = '#ffb300'; c.fillRect(0, 0, W * clamp(now / duration), 12);
}
