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

function character(c, who, x, talking, mouth, t) {
  const ramu = who === 'ramu';
  c.save(); c.translate(x, 1590 + Math.sin(t * 2 + (ramu ? 0 : 2)) * 5); const s = talking ? 1.08 : 0.96; c.scale(s, s);
  // legs, body, arms
  round(c, -75, -190, 62, 200, 24, ramu ? '#f5f0e1' : '#37474f'); round(c, 13, -190, 62, 200, 24, ramu ? '#f5f0e1' : '#37474f');
  c.lineCap = 'round'; c.lineWidth = 46; c.strokeStyle = ramu ? '#fafafa' : '#1976d2';
  const wave = talking ? Math.sin(t * 6) * 30 : 0;
  c.beginPath(); c.moveTo(-95, -390); c.lineTo(-155, -250); c.moveTo(95, -390); c.lineTo(160, -270 - (talking ? 70 : 0) + wave); c.stroke();
  circle(c, -155, -245, 27, '#c68642'); circle(c, 160, -270 - (talking ? 75 : 0) + wave, 27, '#c68642');
  round(c, -115, -440, 230, 290, 70, ramu ? '#fafafa' : '#1976d2');
  if (ramu) { c.strokeStyle = '#2e7d32'; c.lineWidth = 36; c.beginPath(); c.moveTo(-70, -420); c.lineTo(45, -210); c.stroke(); }
  else { round(c, -75, -340, 150, 190, 24, '#ffb300'); }
  // head
  circle(c, 0, -540, 115, '#c68642');
  if (ramu) {
    c.fillStyle = '#e65100'; c.beginPath(); c.ellipse(0, -628, 130, 62, 0, 0, 7); c.fill(); circle(c, 30, -680, 40, '#fb8c00');
    c.strokeStyle = '#ffb74d'; c.lineWidth = 9; c.beginPath(); c.moveTo(-115, -620); c.quadraticCurveTo(0, -690, 115, -615); c.stroke();
  } else {
    c.fillStyle = '#212121'; c.beginPath(); c.arc(0, -565, 117, Math.PI, 0); c.quadraticCurveTo(0, -620, -117, -565); c.fill();
    c.strokeStyle = '#263238'; c.lineWidth = 8;
    for (const d of [-42, 42]) { c.beginPath(); c.arc(d, -545, 30, 0, 7); c.stroke(); }
    c.beginPath(); c.moveTo(-12, -545); c.lineTo(12, -545); c.stroke();
  }
  const blink = (t + (ramu ? 0 : 1.7)) % 4 < 0.13;
  for (const d of [-42, 42]) { c.fillStyle = '#1b1b1b'; c.beginPath(); c.ellipse(d, -545, 11, blink ? 2 : 14, 0, 0, 7); c.fill(); }
  c.fillStyle = '#5d1a12'; c.beginPath(); c.ellipse(0, -475, 30, 6 + mouth * 26, 0, 0, 7); c.fill();
  c.strokeStyle = ramu ? '#3e2723' : '#212121'; c.lineWidth = 16;
  c.beginPath(); c.moveTo(-52, -486); c.quadraticCurveTo(0, -522, 52, -486); c.stroke();
  round(c, -110, 30, 220, 62, 31, talking ? '#ffb300' : '#0b2118dd');
  textBlock(c, ramu ? 'रामू' : 'दुकानदार', 0, 62, 200, 38, talking ? '#1c1400' : '#fff', 1);
  c.restore();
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
    photoCard(c, scene.photo, 390, 420, 1);
    textBlock(c, scene.name, 540, 850, 900, 52, '#fff', 1, 900);
  } else if (scene.points.length) points(c, scene.points, local, 420);
  else icon(c, scene.icon, 540, 600, 0.85 * pop(local / 0.6) || 0.01, local);
  const talker = t < film.speech ? scene.speaker : '';
  const mouth = film.level ? film.level(t) : 0;
  character(c, 'ramu', 270, talker === 'ramu', talker === 'ramu' ? mouth : 0, t);
  character(c, 'dukandar', 810, talker === 'dukandar', talker === 'dukandar' ? mouth : 0, t);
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

export function draw(c, film, t) {
  const { script, cuts, speech, duration, phone, scale } = film;
  c.setTransform(scale, 0, 0, scale, 0, 0);
  background(c, t);
  if (t >= speech + 0.4) { // end card
    const a = ease((t - speech - 0.4) / 0.8);
    c.globalAlpha = a;
    round(c, 70, 520, 940, 760, 48, '#0b2118f2');
    if (film.logo) logoBadge(c, film.logo, 540, 730, 135);
    else icon(c, 'crop', 540, 730, 0.9, t - speech);
    textBlock(c, 'PARTEEK TRADING COMPANY', 540, 970, 840, 66, '#ffd54a', 2, 900);
    textBlock(c, 'किसान की तरक्की, हमारी प्राथमिकता', 540, 1120, 820, 46, '#fff');
    if (phone) textBlock(c, '📞 ' + phone, 540, 1220, 820, 46, '#fff', 1);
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
  if (film.episode) { round(c, 830, 170, 190, 44, 22, '#e65100'); textBlock(c, 'भाग ' + film.episode, 925, 193, 170, 28, '#fff', 1); }
  c.fillStyle = '#ffb300'; c.fillRect(0, 0, W * clamp(t / duration), 12);
}
