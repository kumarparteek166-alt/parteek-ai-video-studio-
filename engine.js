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

function round(c, x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill();
}
function circle(c, x, y, r, fill) {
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
function textBlock(c, text, x, y, max, size, color, maxLines = 2, weight = 800) {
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

// The two series characters are fixed artwork from the reference poster, so they never change.
// Mouth outlines in each artwork's own pixels, for lip movement.
const at = (ox, oy, pts) => pts.map(([x, y]) => [ox + x / 5, oy + y / 5]);
const MOUTHS = {
  ramu: { skin: '#fbb274', pts: at(360, 330, [[275, 245], [500, 262], [770, 245], [735, 335], [660, 425], [560, 450], [465, 442], [385, 400], [318, 322]]) },
  dukandar: { skin: '#fdbf86', pts: at(260, 190, [[298, 200], [500, 245], [765, 262], [722, 332], [625, 408], [505, 428], [418, 402], [345, 318]]) },
};

function lips(c, img, mouth, open) {
  const path = () => { c.beginPath(); mouth.pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
  const top = Math.min(...mouth.pts.map((p) => p[1]));
  c.save(); // paint skin over the drawn mouth, without touching the moustache above it
  c.beginPath(); c.rect(0, top, img.width, img.height); c.clip();
  path(); c.fillStyle = c.strokeStyle = mouth.skin; c.lineWidth = 7; c.lineJoin = 'round'; c.fill(); c.stroke();
  c.restore();
  c.save(); // then draw the same mouth again, only as open as the voice is loud
  c.translate(0, top); c.scale(1, open); c.translate(0, -top);
  path(); c.lineWidth = 3; c.strokeStyle = '#4a1c10'; c.stroke(); c.clip(); c.drawImage(img, 0, 0);
  c.restore();
}

// Joints in artwork pixels, and how far each part turns.
const RIGS = {
  ramu: { elbow: [70, 746], neck: [430, 456], swing: 0.09, eyes: [[403, 282, 31, 27], [511, 280, 29, 26]], lid: '#fbb274', blink: 0 },
  dukandar: { elbow: [140, 640], neck: [410, 300], swing: 0.11, eyes: [[318, 130, 22, 18], [423, 145, 22, 18]], lid: '#fdbf86', blink: 1.7 },
};
function joint(c, [x, y], angle, paint) {
  c.save(); c.translate(x, y); c.rotate(angle); c.translate(-x, -y); paint(); c.restore();
}

function character(c, art, rig, mouth, x, bottom, width, talking, level, t) {
  const img = art.base;
  const h = img.height * (width / img.width);
  c.save(); c.translate(x, bottom);
  if (talking) { c.translate(0, -level * 16); c.rotate(Math.sin(t * 5) * 0.012); c.scale(1.04, 1.04 + level * 0.012); }
  else c.scale(0.95, 0.95 + Math.sin(t * 2 + x) * 0.003);
  c.translate(-width / 2, -h); c.scale(width / img.width, width / img.width);
  c.drawImage(img, 0, 0);
  // Hands beat time while speaking; the head nods while speaking or listening.
  const hand = talking ? Math.sin(t * 4.2) * rig.swing + Math.sin(t * 7.3) * rig.swing * 0.35 : Math.sin(t * 1.4) * 0.015;
  const head = talking ? Math.sin(t * 2.7) * 0.035 + level * 0.02 : Math.max(0, Math.sin(t * 1.9)) ** 6 * 0.03;
  joint(c, rig.elbow, hand, () => c.drawImage(art.hand, 0, 0));
  joint(c, rig.neck, head, () => {
    c.drawImage(art.head, 0, 0);
    lips(c, art.head, mouth, talking ? Math.max(0.15, Math.min(1.1, 0.12 + level)) : 0.15);
    if ((t + rig.blink) % 3.6 < 0.14) for (const [ex, ey, rx, ry] of rig.eyes) {
      c.fillStyle = rig.lid; c.beginPath(); c.ellipse(ex, ey, rx, ry, 0, 0, 7); c.fill();
      c.strokeStyle = '#3a1d10'; c.lineWidth = 5; c.beginPath(); c.moveTo(ex - rx + 3, ey + 3); c.quadraticCurveTo(ex, ey + ry * 0.7, ex + rx - 3, ey + 3); c.stroke();
    }
  });
  c.restore();
}

function nameTag(c, name, x, talking) {
  round(c, x - 140, 1628, 280, 66, 33, talking ? '#ffb300' : '#0b2118ee');
  textBlock(c, name, x, 1662, 250, 38, talking ? '#1c1400' : '#fff', 1);
}

function cast(c, film, talker, level, t) {
  const walk = film.lead ? clamp(t / film.lead) : 1; // Rampal walks into the shop
  const rx = -280 + 555 * walk, bounce = walk < 1 ? Math.abs(Math.sin(t * 9)) * 22 : 0;
  const r = talker === 'ramu', d = talker === 'dukandar';
  character(c, film.cast.ramu, RIGS.ramu, MOUTHS.ramu, rx, 1692 - bounce, 530, r, r ? level : 0, t);
  character(c, film.cast.dukandar, RIGS.dukandar, MOUTHS.dukandar, 805, 1482, 540, d, d ? level : 0, t);
  round(c, 540, 1470, 540, 222, 14, '#c98d45'); round(c, 525, 1466, 570, 34, 10, '#f2bd70');
  textBlock(c, 'PARTEEK TRADING COMPANY', 810, 1545, 490, 32, '#fff', 1, 900);
  textBlock(c, 'लिब्बरहेड़ी, उत्तराखंड', 810, 1593, 490, 30, '#fff', 1);
  if (walk >= 1) nameTag(c, 'रामपाल', 275, r); nameTag(c, 'लोहान जी', 810, d);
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

function photoCard(c, img, y, h, grow) {
  const fit = Math.min(780 / img.width, (h - 35) / img.height) * grow;
  round(c, 120, y, 840, h, 36, '#fffdf4');
  c.drawImage(img, 540 - img.width * fit / 2, y + h / 2 - img.height * fit / 2, img.width * fit, img.height * fit);
}

function storyScene(c, film, scene, local, t) {
  round(c, 60, 215, 960, 150, 40, '#0b2118f2');
  textBlock(c, scene.heading || film.script.title, 540, 292, 880, 54, '#fff');
  if (scene.photo) {
    photoCard(c, scene.photo, 390, 360, 1);
    textBlock(c, scene.name, 540, 790, 900, 48, '#fff', 1, 900);
  } else if (scene.points.length) points(c, scene.points, local, 420);
  else icon(c, scene.icon, 540, 600, 0.85 * pop(local / 0.6) || 0.01, local);
  c.save(); camera(c, film, t);
  cast(c, film, t >= 0 && t < film.speech ? scene.speaker : '', t >= 0 && film.level ? film.level(t) : 0, t + (film.lead || 0));
  c.restore();
}

function logoBadge(c, img, x, y, r) {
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
  const focus = (n) => (script.scenes[n].speaker === 'ramu' ? 330 : 750);
  const from = i ? focus(i - 1) : 540;
  const x = from + (focus(i) - from) * ease((t - cuts[i]) / 0.9);
  c.translate(x, 1300); c.scale(1.07, 1.07); c.translate(-x, -1300);
}

export function draw(c, film, now) {
  const { script, cuts, speech, duration, phone, scale } = film;
  const t = now - (film.lead || 0); // time on the voice track
  c.setTransform(scale, 0, 0, scale, 0, 0);
  if (film.story) { c.save(); camera(c, film, t); shop(c); c.restore(); } else background(c, now);
  if (t >= speech + 0.4) { // end card
    const a = ease((t - speech - 0.4) / 0.8);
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
    if (film.story) {
      storyScene(c, film, scene, local, t);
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
