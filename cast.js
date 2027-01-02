// Full-body 2D characters drawn in code. Origin is between the feet; a character is about 900 units tall.
const INK = '#2a1a12';

function shape(c, fill, path, line = 6) {
  c.beginPath(); path(); c.closePath(); c.fillStyle = fill; c.fill();
  if (line) { c.lineWidth = line; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); }
}
const dot = (c, x, y, r, fill, line = 0) => shape(c, fill, () => c.arc(x, y, r, 0, 7), line);
const oval = (c, x, y, rx, ry, fill, line = 0, rot = 0) => shape(c, fill, () => c.ellipse(x, y, rx, ry, rot, 0, 7), line);
function stroke(c, color, width, points) {
  c.beginPath(); points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.lineCap = c.lineJoin = 'round'; c.lineWidth = width; c.strokeStyle = color; c.stroke();
}
function curve(c, color, width, x1, y1, cx, cy, x2, y2) {
  c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(cx, cy, x2, y2);
  c.lineCap = 'round'; c.lineWidth = width; c.strokeStyle = color; c.stroke();
}
// A joint chain: angles are measured from straight down, positive towards screen right.
const step = ([x, y], angle, length) => [x + Math.sin(angle) * length, y + Math.cos(angle) * length];

const STYLE = {
  ramu: { skin: '#f4ac6c', shade: '#dd9055', sleeve: '#fbfaf6', top: '#fbfaf6', vest: '#2f6b25', leg: '#f1ede2', shoe: '#8a4b22',
    turban: ['#2f8f27', '#37a22d', '#1d6318'], hair: '#1b1512', stripe: '#b9b52a', kurta: true },
  kisan2: { skin: '#d9925c', shade: '#c07a46', sleeve: '#fff3d6', top: '#fff3d6', vest: '#6d4320', leg: '#e9e2d0', shoe: '#4e342e',
    turban: ['#e65100', '#f57c00', '#a33900'], hair: '#b8b8b8', stripe: '#c62828', kurta: true },
  kisan3: { skin: '#eaa46a', shade: '#d08a52', sleeve: '#cfe8b0', top: '#cfe8b0', vest: '#8e2430', leg: '#f1ede2', shoe: '#6d3b1a',
    hair: '#1b1512', stripe: '#c62828', kurta: true },
  dukandar: { skin: '#f8bd83', shade: '#e2a069', sleeve: '#9ec8f5', top: '#9ec8f5', vest: '#5a3a2c', leg: '#3d4450', shoe: '#1f1f1f',
    hair: '#1b1512', glasses: true, badge: ['PARTEEK', 'TRADING', 'COMPANY'] },
  expert: { skin: '#f3b57d', shade: '#dc9a62', sleeve: '#ffffff', top: '#ffffff', vest: '#14532d', leg: '#37415c', shoe: '#222222',
    hair: '#241a14', clean: true, badge: ['कृषि', 'विशेषज्ञ'] },
};

function leg(c, s, hip, a, b) {
  const knee = step(hip, a, 170), foot = step(knee, b, 165);
  stroke(c, INK, 80, [hip, knee, foot]); stroke(c, s.leg, 68, [hip, knee, foot]);
  return foot;
}
function shoe(c, s, [x, y], dir) { oval(c, x + dir * 20, y + 8, 55, 26, s.shoe, 6); }

function arm(c, s, shoulder, a, b, hand) {
  const elbow = step(shoulder, a, 125), wrist = step(elbow, b, 112), palm = step(wrist, b, 24);
  stroke(c, INK, 62, [shoulder, elbow, wrist]); stroke(c, s.sleeve, 50, [shoulder, elbow, wrist]);
  dot(c, palm[0], palm[1], 29, s.skin, 6);
  if (hand === 'thumb') { stroke(c, INK, 30, [palm, [palm[0], palm[1] - 46]]); stroke(c, s.skin, 18, [palm, [palm[0], palm[1] - 46]]); }
  if (hand === 'point') { const tip = step(palm, b, 52); stroke(c, INK, 27, [palm, tip]); stroke(c, s.skin, 15, [palm, tip]); }
  if (hand === 'open') for (const d of [-0.45, 0, 0.45]) { const tip = step(palm, b + d, 44); stroke(c, INK, 24, [palm, tip]); stroke(c, s.skin, 12, [palm, tip]); }
}

// Arm angles for each gesture: [left upper, left fore, right upper, right fore, left hand, right hand]
function gesture(pose, t) {
  const w = Math.sin(t * 4.5), v = Math.sin(t * 6.3);
  return {
    idle: [-0.18, -0.08, 0.18, 0.08],
    explain: [-0.3, -0.35 - v * 0.08, 0.55 + w * 0.12, 1.95 + v * 0.3, '', 'open'],
    point: [-0.18, -0.08, 0.75, 2.55 + w * 0.12, '', 'point'],
    ask: [-0.55 - w * 0.1, -1.75 - v * 0.2, 0.55 + v * 0.1, 1.75 + w * 0.2, 'open', 'open'],
    think: [-0.3, 0.9, 0.4, -2.55, '', 'point'],
    happy: [-0.45, 0.85, 0.65, 2.75 + w * 0.08, '', 'thumb'],
    namaste: [-0.25, 1.85, 0.25, -1.85],
  }[pose] || [-0.18, -0.08, 0.18, 0.08];
}

function face(c, who, s, o, t) {
  const { mouth = 0, mood = 'happy', look = 0 } = o;
  const lx = look * 16;
  // ears, head
  for (const d of [-1, 1]) { oval(c, d * 104, 2, 24, 34, s.skin, 6); oval(c, d * 106, 4, 10, 18, s.shade); }
  if (s.turban) oval(c, 0, -12, 112, 112, s.hair, 6);
  shape(c, s.skin, () => { c.moveTo(-100, -40); c.bezierCurveTo(-108, 70, -60, 125, 0, 128); c.bezierCurveTo(60, 125, 108, 70, 100, -40); c.bezierCurveTo(70, -120, -70, -120, -100, -40); });
  // eyes and brows
  const blink = (t + (who === 'ramu' ? 0 : who.length * 0.7)) % 3.6 < 0.14;
  for (const d of [-1, 1]) {
    const x = d * 40 + lx;
    if (blink) curve(c, INK, 7, x - 22, 0, x, 12, x + 22, 0);
    else {
      oval(c, x, -2, 24, 26, '#fff', 4);
      dot(c, x + look * 6, 0, 14, '#3a2012'); dot(c, x + look * 6 - 5, -6, 4.5, '#fff');
    }
    const inner = mood === 'worried' ? -18 : mood === 'think' && d > 0 ? -16 : 0;
    curve(c, s.hair, 15, x - d * 26, -44 + inner, x, -60 + inner / 2, x + d * 28, -42 - (inner ? -8 : 0));
  }
  curve(c, s.shade, 8, lx - 4, 4, lx + 26 * (look || 0.6), 42, lx - 6, 46);
  // mouth
  const mx = lx * 0.8, open = mouth * 40;
  if (mouth > 0.08) {
    shape(c, '#5a1712', () => { c.moveTo(mx - 40, 66); c.quadraticCurveTo(mx, 62, mx + 40, 66); c.bezierCurveTo(mx + 30, 80 + open, mx - 30, 80 + open, mx - 40, 66); });
    shape(c, '#fff', () => { c.moveTo(mx - 28, 68); c.quadraticCurveTo(mx, 66, mx + 28, 68); c.quadraticCurveTo(mx, 84, mx - 28, 68); }, 0);
    if (open > 14) oval(c, mx, 68 + open * 0.68, 18, open * 0.14, '#d9574a');
  } else if (mood === 'worried') curve(c, '#5a1712', 8, mx - 30, 84, mx, 68, mx + 30, 84);
  else curve(c, '#5a1712', 8, mx - 32, 72, mx, 94, mx + 32, 72);
  if (!s.clean) shape(c, s.hair, () => { // moustache
    c.moveTo(mx, 48); c.bezierCurveTo(mx + 30, 36, mx + 55, 52, mx + 78, 40);
    c.bezierCurveTo(mx + 70, 70, mx + 30, 78, mx, 62); c.bezierCurveTo(mx - 30, 78, mx - 70, 70, mx - 78, 40);
    c.bezierCurveTo(mx - 55, 52, mx - 30, 36, mx, 48);
  }, 3);
  if (s.turban) {
    const [base, knot, fold] = s.turban;
    shape(c, base, () => { c.moveTo(-118, -48); c.bezierCurveTo(-160, -150, -70, -218, 5, -208); c.bezierCurveTo(95, -218, 160, -140, 118, -48); c.bezierCurveTo(60, -100, -60, -100, -118, -48); });
    oval(c, 40, -212, 52, 32, knot, 6, 0.3);
    for (const [a, b, e, f, g, h] of [[-122, -80, -40, -170, 90, -188], [-108, -112, -30, -190, 50, -205], [-60, -92, 30, -130, 126, -92], [-112, -58, -20, -130, 60, -130]]) curve(c, fold, 7, a, b, e, f, g, h);
  } else { // side-parted hair
    shape(c, s.hair, () => { c.moveTo(-110, 0); c.bezierCurveTo(-140, -150, -20, -165, 40, -138); c.bezierCurveTo(130, -140, 130, -60, 108, 6); c.lineTo(88, -52); c.bezierCurveTo(40, -96, -10, -60, -86, -72); c.lineTo(-92, -10); });
  }
  if (s.glasses) {
    c.strokeStyle = '#111'; c.lineWidth = 9;
    for (const d of [-1, 1]) { c.beginPath(); c.roundRect(d * 40 + lx - 34, -30, 68, 54, 14); c.stroke(); }
    stroke(c, '#111', 8, [[lx - 8, -12], [lx + 8, -12]]);
    stroke(c, '#111', 8, [[lx - 74, -12], [-104, -16]]); stroke(c, '#111', 8, [[lx + 74, -12], [104, -16]]);
  }
}

/** o: {x, y, scale, t, walking, dir, pose, mood, mouth, look} */
export function person(c, who, o) {
  const s = STYLE[who], t = o.t || 0, walking = !!o.walking, dir = o.dir || 1, phase = t * 7.5;
  const bob = walking ? Math.abs(Math.sin(phase)) * 16 : Math.sin(t * 2 + (who === 'ramu' ? 0 : 2)) * 4;
  c.save(); c.translate(o.x, o.y); c.scale(o.scale || 1, o.scale || 1);
  oval(c, 0, 6, 150, 24, '#00000030');
  // legs
  const feet = [-1, 1].map((d) => {
    const swing = walking ? Math.sin(phase + (d > 0 ? Math.PI : 0)) : 0;
    const bend = walking ? Math.max(0, Math.cos(phase + (d > 0 ? Math.PI : 0))) * 0.75 : 0;
    const a = walking ? swing * 0.42 * dir : d * 0.04;
    return leg(c, s, [d * 45, -345 - bob], a, a - bend * dir);
  });
  feet.forEach((f, i) => shoe(c, s, f, walking ? dir : i ? 1 : -1));
  c.translate(0, -bob);
  let [la, lb, ra, rb, lh, rh] = walking
    ? [-0.2 + Math.sin(phase) * 0.2, -0.1 + Math.sin(phase) * 0.3, 0.2 + Math.sin(phase) * 0.2, 0.1 + Math.sin(phase) * 0.3]
    : gesture(o.pose, t);
  let brush = null;
  if (o.reach) { // right arm reaches the brush tip to o.reach = [x, y] (this person's own coordinates)
    const S = [108, -605], T = [o.reach[0] - 64, o.reach[1]], L1 = 125, L2 = 136, dx = T[0] - S[0], dy = T[1] - S[1];
    const d = Math.max(Math.abs(L1 - L2) + 2, Math.min(L1 + L2 - 2, Math.hypot(dx, dy))), phi = Math.atan2(dx, dy), al = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d));
    ra = phi - al; const E = step(S, ra, L1); rb = Math.atan2(T[0] - E[0], T[1] - E[1]); rh = '';
    brush = [step(step(E, rb, 112), rb, 24), o.reach];
  }
  // torso: kurta or shirt, then vest or jacket
  const long = s.kurta ? -235 : -335;
  shape(c, s.top, () => { c.moveTo(-70, -642); c.quadraticCurveTo(-128, -630, -122, -560); c.lineTo(-112, long); c.quadraticCurveTo(0, long + 22, 112, long); c.lineTo(122, -560); c.quadraticCurveTo(128, -630, 70, -642); });
  for (const d of [-1, 1]) shape(c, s.vest, () => { c.moveTo(d * 40, -646); c.quadraticCurveTo(d * 128, -632, d * 120, -555); c.lineTo(d * 112, -345); c.lineTo(d * 24, -338); c.lineTo(d * 22, -540); });
  for (let y = -555; y <= -380; y += 58) dot(c, -38, y, 8, '#1c1c1c');
  for (const d of [-1, 1]) shape(c, s.top, () => { c.moveTo(d * 6, -628); c.lineTo(d * 48, -656); c.lineTo(d * 44, -608); }, 5);
  for (const d of [-1, 1]) stroke(c, INK, 4, [[d * 90, -425], [d * 48, -425]]);
  if (s.stripe) { // gamchha over the shoulder
    shape(c, '#fffdf2', () => { c.moveTo(45, -648); c.lineTo(108, -628); c.lineTo(110, -425); c.lineTo(52, -418); });
    stroke(c, s.stripe, 9, [[55, -460], [107, -466]]); stroke(c, s.stripe, 9, [[55, -440], [107, -446]]);
  }
  if (s.badge) {
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    s.badge.forEach((w, i) => { c.font = `900 ${s.badge.length === 2 ? 24 : i ? 17 : 22}px "Noto Sans Devanagari", system-ui`; c.fillText(w, 70, -550 + i * 28); });
  }
  // head and neck
  shape(c, s.shade, () => c.rect(-32, -690, 64, 62), 0);
  c.save(); c.translate(0, -662);
  c.rotate(o.mouth > 0.08 ? Math.sin(t * 2.8) * 0.045 : o.pose === 'think' ? 0.08 : Math.sin(t * 1.3) * 0.015);
  c.translate(0, -112); face(c, who, s, o, t); c.restore();
  // arms go last so a raised hand stays in front of the face
  arm(c, s, [-108, -605], la, lb, lh); arm(c, s, [108, -605], ra, rb, rh);
  if (brush) { // handle, ferrule and bristles from the hand to the tip
    const [p, q] = brush, a = Math.atan2(q[0] - p[0], q[1] - p[1]);
    stroke(c, '#5a3514', 16, [[p[0] - Math.sin(a) * 30, p[1] - Math.cos(a) * 30], p]); stroke(c, '#b0b0b0', 26, [p, step(p, a, 26)]); stroke(c, "#f4f4f4", 42, [step(p, a, 26), q]); stroke(c, "#9ec3e2", 42, [step(p, a, 50), q]);
  }
  c.restore();
}
