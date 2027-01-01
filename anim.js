// "एनिमेशन" panel: a scripted science animation of a plant cut-away (soil, roots, stem, leaves).
// The script only lists STAGES; the picture is computed from them, so the AI can direct any nutrient story.
//   * एनिमेशन शीर्षक | कण N P K | पानी | सोखें | चढ़ें | पत्ते नई पीली | ज़ूम जड़ | तीर पत्ता यहाँ दिखता है
// Stages run one after another (about 2.4 s each) and keep their effect. Drawn inside x 40..1040, y 260..1300.
import { round, circle, textBlock } from './engine.js';

export const PANELS3 = ['एनिमेशन'];
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => 1 - Math.pow(1 - clamp(x), 3);
const norm = (s) => String(s || '').normalize('NFD').replace(/[\s\u093c]/g, '');
const fract = (x) => x - Math.floor(x);
const hash = (n) => fract(Math.sin(n * 12.9898 + 1.7) * 43758.5453);
const lerp = (a, b, k) => a + (b - a) * k;
const chip = (c, text, x, y, w, fill, color = '#fff', size = 34, h = 64) => { round(c, x - w / 2, y - h / 2, w, h, h / 2, fill); textBlock(c, text, x, y + 2, w - 30, size, color, 1, 900); };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(lerp(v, q[i], k)).toString(16).padStart(2, '0')).join(''); };

const STEP = 2.4, START = 0.4, X0 = 340, GROUND = 700;
const EL = { N: '#2f7de1', P: '#ef8a17', K: '#8e44ad', Zn: '#607d8b', Fe: '#b5532a', S: '#d4b800', Mg: '#2e9e55', Ca: '#8d99a6', B: '#d81b60', Mn: '#a23b8c', Cu: '#b87333', Mo: '#4d8f8f' };
const NAMES = { नाइट्रोजन: 'N', यूरिया: 'N', फॉस्फोरस: 'P', फास्फोरस: 'P', पोटाश: 'K', पोटैशियम: 'K', जिंक: 'Zn', ज़िंक: 'Zn', लोहा: 'Fe', आयरन: 'Fe', सल्फर: 'S', गंधक: 'S', मैग्नीशियम: 'Mg', कैल्शियम: 'Ca', बोरॉन: 'B', मैंगनीज: 'Mn', मैंगनीज़: 'Mn', कॉपर: 'Cu', ताँबा: 'Cu', तांबा: 'Cu', मोलिब्डेनम: 'Mo' };
const SYM = Object.fromEntries(Object.keys(EL).map((k) => [k.toLowerCase(), k]));
const NAMEN = Object.fromEntries(Object.entries(NAMES).map(([k, v]) => [norm(k), v]));
const symbols = (words) => [...new Set(words.map((w) => SYM[w.toLowerCase().replace(/[^a-z]/g, '')] || NAMEN[norm(w)]).filter(Boolean))];

// ---- plant geometry ----
const LEAVES = [[670, -1.25, 86, true], [670, 1.25, 86, true], [592, -1.0, 76, true], [592, 1.0, 76, true], [520, -0.62, 64, false], [520, 0.62, 64, false]]
  .map(([ya, phi, len, old]) => ({ ya, phi, len, wid: len * 0.4, old, x: X0 + Math.sin(phi) * len, y: ya - Math.cos(phi) * len }));
const ROOTS = [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((r) => {
  const a = r * 0.3, ex = X0 + Math.sin(a) * 270, ey = GROUND + 95 + Math.cos(a) * 270 - Math.abs(r) * 14;
  return { a, cx: X0 + Math.sin(a) * 40, cy: GROUND + 130, ex, ey };
});
const quad = (r, t) => ({ x: (1 - t) * (1 - t) * X0 + 2 * (1 - t) * t * r.cx + t * t * r.ex, y: (1 - t) * (1 - t) * (GROUND + 10) + 2 * (1 - t) * t * r.cy + t * t * r.ey });

function leafPath(c, len, wid) {
  c.beginPath(); c.moveTo(0, -len); c.bezierCurveTo(wid * 1.15, -len * 0.5, wid * 0.95, len * 0.45, 0, len);
  c.bezierCurveTo(-wid * 0.95, len * 0.45, -wid * 1.15, -len * 0.5, 0, -len);
}
function along(pts, f) {
  const seg = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); tot += d; }
  let want = clamp(f) * tot;
  for (let i = 0; i < seg.length; i++) { if (want <= seg[i] || i === seg.length - 1) { const k = seg[i] ? want / seg[i] : 0; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; } want -= seg[i]; }
}

// ---- reading the stages ----
function parse(items) {
  const title = items[0] || '', stages = [];
  for (const raw of items.slice(1)) {
    const words = String(raw).trim().split(/\s+/), head = norm(words[0]), rest = words.slice(1);
    const has = (s) => head.startsWith(norm(s));
    let kind = null;
    if (has('कण') || has('तत्व')) kind = 'कण';
    else if (has('सोख')) kind = 'सोख';
    else if (has('चढ') || has('ऊपर') || has('पहुँच')) kind = 'चढ';
    else if (has('पत्त')) kind = 'पत्ते';
    else if (has('बंद') || has('रुक')) kind = 'बंद';
    else if (has('ज़ूम') || has('जूम') || has('zoom')) kind = 'ज़ूम';
    else if (has('तीर')) kind = 'तीर';
    else if (has('पानी') || has('सिंचाई') || has('बारिश')) kind = 'पानी';
    else if (has('पीएच') || has('ph')) kind = 'पीएच';
    if (kind) stages.push({ kind, rest, els: symbols(rest), text: rest.join(' ') });
  }
  return { title, stages };
}
const where = (w) => { const n = norm(w || ''); return n.startsWith(norm('जड़')) ? 'root' : n.startsWith(norm('तन')) ? 'stem' : 'leaf'; };
const COLORS = [['पीला', '#e6d94a'], ['पीले', '#e6d94a'], ['पीली', '#e6d94a'], ['बैंगनी', '#7b3f8c'], ['सफेद', '#e9efd0'], ['सफ़ेद', '#e9efd0'], ['भूरे', '#a0682a'], ['भूरा', '#a0682a'], ['हरे', '#3f9c42'], ['हरा', '#3f9c42'], ['हरी', '#3f9c42']];
const GREEN = '#3f9c42';

export function animPanel(c, items, local, t) {
  const { title, stages } = parse(items), D = STEP;
  const st = stages.map((s, k) => ({ ...s, a: clamp((local - START - k * D) / D) }));
  const cur = Math.max(0, Math.min(stages.length - 1, Math.floor((local - START) / D)));

  // world state from the stages
  const present = []; const appear = {}; const upt = {}; const rise = {}; const block = {};
  let water = 0, ph = null, zoom = null, arrow = null;
  const leafCol = LEAVES.map(() => GREEN);
  st.forEach((s) => {
    if (s.a <= 0) return;
    if (s.kind === 'कण') s.els.forEach((e) => { if (!present.includes(e)) { present.push(e); appear[e] = ease(s.a * 2); } });
    else if (s.kind === 'पानी') water = Math.max(water, s.a);
    else if (s.kind === 'पीएच') { const v = parseFloat(s.rest.find((w) => /[0-9]/.test(w))); if (!isNaN(v)) ph = { v: Math.max(4, Math.min(9, v)), a: s.a }; }
    else if (s.kind === 'ज़ूम') zoom = { at: where(s.rest[0]), a: s.a };
    else if (s.kind === 'तीर') arrow = { at: where(s.rest[0]), label: s.rest.slice(1).join(' '), a: s.a, idx: st.indexOf(s) };
  });
  const everyone = () => (present.length ? present : ['N', 'P', 'K']);
  st.forEach((s) => {
    if (s.a <= 0) return;
    const list = s.els.length ? s.els : present;
    if (s.kind === 'सोख') list.forEach((e) => { upt[e] = Math.max(upt[e] || 0, s.a); });
    if (s.kind === 'चढ') list.forEach((e) => { rise[e] = Math.max(rise[e] || 0, s.a); });
    if (s.kind === 'बंद') list.forEach((e) => { block[e] = Math.max(block[e] || 0, s.a); });
    if (s.kind === 'पत्ते') {
      const w = norm(s.text), young = /नई|नए|ऊपर|नये/.test(s.text) || w.includes(norm('नई')), hit = COLORS.find(([n]) => w.includes(norm(n)));
      if (hit) LEAVES.forEach((l, i) => { if (l.old !== young) leafCol[i] = mix(leafCol[i], hit[1], ease(s.a)); });
    }
  });
  const anyUp = Object.values(upt).some((v) => v > 0.02) && !Object.values(block).some((v) => v > 0.5);
  const anyRise = Object.values(rise).some((v) => v > 0.02);
  const anyBlock = Object.values(block).some((v) => v > 0.05);

  // ---------- sky, ground ----------
  const sky = c.createLinearGradient(0, 260, 0, GROUND); sky.addColorStop(0, '#a9dcf3'); sky.addColorStop(1, '#e6f5fb'); c.fillStyle = sky; c.fillRect(40, 260, 1000, GROUND - 260);
  circle(c, 930, 400, 48, '#ffe27a'); circle(c, 930, 400, 64, '#ffe27a44');
  const dark = 1 - 0.3 * water, soil = c.createLinearGradient(0, GROUND, 0, 1300); soil.addColorStop(0, mix('#8a5a2e', '#4a2a12', 1 - dark * 1)); soil.addColorStop(1, mix('#3b2110', '#24130a', 1 - dark)); c.fillStyle = soil; c.fillRect(40, GROUND, 1000, 600);
  c.fillStyle = '#5dab3f'; c.fillRect(40, GROUND - 14, 1000, 22);
  for (let i = 0; i < 40; i++) { circle(c, 60 + hash(i) * 960, GROUND + 40 + hash(i + 50) * 540, 3 + hash(i + 90) * 4, '#00000022'); }

  // water drops falling, soil getting wet
  if (water > 0) {
    c.fillStyle = '#4aa6e6cc';
    for (let i = 0; i < 26; i++) { const x = 70 + hash(i + 200) * 940, ph0 = fract(local * 0.7 + hash(i + 300)), y = 290 + ph0 * (GROUND - 290 + 60 * water); if (y < GROUND + 40 + hash(i) * 120) { c.beginPath(); c.ellipse(x, y, 7, 12, 0, 0, 7); c.fill(); } }
  }

  // ---------- plant ----------
  c.lineCap = 'round';
  c.strokeStyle = '#3e8a35'; c.lineWidth = 16; c.beginPath(); c.moveTo(X0, GROUND + 4); c.lineTo(X0, 470); c.stroke();
  c.strokeStyle = '#7ac96a55'; c.lineWidth = 6; c.beginPath(); c.moveTo(X0 - 3, GROUND); c.lineTo(X0 - 3, 480); c.stroke();
  LEAVES.forEach((l, i) => {
    c.save(); c.translate(X0, l.ya); c.rotate(l.phi); c.translate(0, -l.len);
    leafPath(c, l.len, l.wid); c.fillStyle = leafCol[i]; c.fill(); c.lineWidth = 5; c.strokeStyle = mix(leafCol[i], '#0b2a1c', 0.45); c.stroke();
    c.save(); leafPath(c, l.len, l.wid); c.clip(); c.strokeStyle = mix(leafCol[i], '#ffffff', 0.45); c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, -l.len * 0.9); c.lineTo(0, l.len); for (let k = -2; k <= 2; k++) { c.moveTo(0, k * l.len * 0.3); c.lineTo(l.wid * 0.7, k * l.len * 0.3 - l.len * 0.2); c.moveTo(0, k * l.len * 0.3); c.lineTo(-l.wid * 0.7, k * l.len * 0.3 - l.len * 0.2); } c.stroke(); c.restore();
    c.restore();
  });
  circle(c, X0, 466, 12, '#7ac96a');

  // ---------- roots ----------
  c.strokeStyle = '#f2e5c6'; c.lineWidth = 9;
  ROOTS.forEach((r) => {
    c.lineWidth = 9; c.beginPath(); c.moveTo(X0, GROUND + 10); c.quadraticCurveTo(r.cx, r.cy, r.ex, r.ey); c.stroke();
    c.lineWidth = 4.5; [0.55, 0.8].forEach((u, j) => { const p = quad(r, u); [-1, 1].forEach((d) => { c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x + d * (34 + j * 8), p.y + 22 + j * 6); c.stroke(); }); });
    c.lineWidth = 2.5; for (let h = 0; h < 6; h++) { const p = quad(r, 0.62 + h * 0.07); c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x + (h % 2 ? 13 : -13), p.y + 7); c.stroke(); }
  });

  // ---------- nutrient particles ----------
  const list = present.flatMap((e, ei) => Array.from({ length: 6 }, (_, n) => ({ e, i: ei * 6 + n, n })));
  const wob = 10 + 12 * water;
  const partPos = (p) => {
    const sx = 100 + hash(p.i * 3 + 1) * 640, sy = 790 + hash(p.i * 3 + 2) * 420, d = hash(p.i * 5 + 3) * 0.4;
    const home = [sx + Math.sin(local * 1.3 + p.i) * wob, sy + Math.cos(local * 1.1 + p.i * 2) * wob];
    const r = ROOTS[p.i % ROOTS.length], tip = quad(r, 0.78 + hash(p.i) * 0.2), tgt = [tip.x, tip.y];
    const u = upt[p.e] || 0, b = block[p.e] || 0, pu = ease((u - d) / 0.6);
    let pos = [lerp(home[0], tgt[0], pu), lerp(home[1], tgt[1], pu)];
    if (b > 0) { const stop = 0.55 * ease(b * 2); pos = [lerp(home[0], tgt[0], stop) + Math.sin(local * 9 + p.i) * 4, lerp(home[1], tgt[1], stop)]; return { pos, inside: false }; }
    const rr = clamp(((rise[p.e] || 0) - d) / 0.6), lf = LEAVES[p.i % LEAVES.length], off = (hash(p.i + 9) - 0.5) * 8;
    if (rr > 0 && pu >= 1) { const path = [tgt, [X0 + off, GROUND + 20], [X0 + off, lf.ya], [lf.x + (hash(p.i + 4) - 0.5) * 30, lf.y + (hash(p.i + 5) - 0.5) * 30]]; pos = along(path, ease(rr)); }
    return { pos, inside: pu >= 1 };
  };
  list.forEach((p) => {
    const { pos } = partPos(p), k = appear[p.e] ?? 1, col = EL[p.e] || '#888', r = 16 * k;
    if (r <= 0.5) return;
    circle(c, pos[0], pos[1], r + 4, '#ffffff66'); circle(c, pos[0], pos[1], r, col);
    if (r > 12) textBlock(c, p.e, pos[0], pos[1] + 1, 34, 17, '#fff', 1, 900);
  });
  if (anyBlock) { const k = Math.abs(Math.sin(local * 5)); c.strokeStyle = `rgba(220,40,40,${0.6 + 0.4 * k})`; c.lineWidth = 16; c.beginPath(); c.moveTo(X0 - 60, 1000); c.lineTo(X0 + 60, 1100); c.moveTo(X0 + 60, 1000); c.lineTo(X0 - 60, 1100); c.stroke(); }

  // ---------- pH ruler ----------
  if (ph) {
    const x = 620, w = 380, y = 470, g = c.createLinearGradient(x, 0, x + w, 0); ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#5e35b1'].forEach((col, i) => g.addColorStop(i / 5, col));
    c.globalAlpha = ease(ph.a * 3); round(c, x, y, w, 26, 13, g);
    const px = x + ((ph.v - 4) / 5) * w * ease(ph.a); circle(c, px, y + 13, 20, '#fff'); circle(c, px, y + 13, 12, '#17362a');
    textBlock(c, 'मिट्टी का pH ' + ph.v, x + w / 2, y - 34, w, 34, '#17362a', 1, 900); textBlock(c, 'अम्लीय  ◄  ►  क्षारीय', x + w / 2, y + 52, w, 26, '#17362a', 1, 800); c.globalAlpha = 1;
  }

  // ---------- magnifier lens ----------
  if (zoom) {
    const cx = 800, cy = 1000, R = 190, lk = ease(zoom.a * 3), focus = zoom.at === 'root' ? [X0 + 130, 1010] : zoom.at === 'stem' ? [X0, 620] : [LEAVES[0].x, LEAVES[0].y];
    c.save(); c.globalAlpha = lk;
    c.strokeStyle = '#ffd54a'; c.lineWidth = 6; c.setLineDash([14, 10]); c.beginPath(); c.moveTo(focus[0], focus[1]); c.lineTo(cx - R * 0.8, cy - R * 0.5); c.stroke(); c.setLineDash([]);
    c.beginPath(); c.arc(focus[0], focus[1], 34 + Math.sin(local * 5) * 3, 0, 7); c.lineWidth = 7; c.stroke();
    c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fillStyle = '#fff'; c.fill(); c.save(); c.clip(); c.translate(cx, cy);
    lens(c, zoom.at, local, { present, anyUp, anyRise, anyBlock, leafCol });
    c.restore(); c.beginPath(); c.arc(cx, cy, R, 0, 7); c.lineWidth = 12; c.strokeStyle = '#ffd54a'; c.stroke();
    chip(c, zoom.at === 'root' ? 'जड़ का बाल — बड़ा करके' : zoom.at === 'stem' ? 'तना — पानी की नली' : 'पत्ता — हरे कण (क्लोरोफ़िल)', cx, cy - R - 34, 400, '#17362a', '#ffd54a', 30, 54);
    c.restore();
  }

  // ---------- arrow and captions ----------
  const AUTO = { कण: 'मिट्टी में घुले तत्व', सोख: 'जड़ें तत्व सोखती हैं', चढ: 'तना तत्वों को पत्तों तक पहुँचाता है', पत्ते: 'पत्तों पर असर दिखता है', बंद: 'रास्ता बंद: तत्व पौधे तक नहीं पहुँचता', पानी: 'तत्व पानी में घुलकर ही चलते हैं', पीएच: 'pH तय करता है कौन सा तत्व मिलेगा', ज़ूम: 'अब इसे बड़ा करके देखें', तीर: '' };
  if (arrow) {
    const fp = arrow.at === 'root' ? [X0 + 40, 930] : arrow.at === 'stem' ? [X0 + 12, 610] : [LEAVES[arrow.idx >= 0 && /नई|ऊपर/.test(st[arrow.idx].text) ? 4 : 0].x, LEAVES[arrow.idx >= 0 && /नई|ऊपर/.test(st[arrow.idx].text) ? 4 : 0].y];
    const bob = Math.sin(local * 6) * 8, ax = fp[0] + 130 + bob, ay = fp[1] - 70 - bob * 0.4, ang = Math.atan2(fp[1] - ay, fp[0] - ax);
    c.save(); c.globalAlpha = ease(arrow.a * 3); c.strokeStyle = '#ffb300'; c.fillStyle = '#ffb300'; c.lineWidth = 16; c.lineCap = 'round';
    const hx = fp[0] + 26 * Math.cos(ang + Math.PI), hy = fp[1] + 26 * Math.sin(ang + Math.PI);
    c.beginPath(); c.moveTo(ax + 90 * Math.cos(ang + Math.PI), ay + 90 * Math.sin(ang + Math.PI)); c.lineTo(hx, hy); c.stroke();
    c.beginPath(); c.moveTo(fp[0] + 14 * Math.cos(ang), fp[1] + 14 * Math.sin(ang)); c.lineTo(hx + 34 * Math.cos(ang + 2.5), hy + 34 * Math.sin(ang + 2.5)); c.lineTo(hx + 34 * Math.cos(ang - 2.5), hy + 34 * Math.sin(ang - 2.5)); c.closePath(); c.fill(); c.restore();
  }
  const curS = stages[cur], label = curS ? (curS.kind === 'तीर' ? curS.rest.slice(1).join(' ') : curS.kind === 'कण' && curS.els.length ? 'मिट्टी में तत्व: ' + curS.els.join(', ') : AUTO[curS.kind]) : '';
  const shown = label || (arrow && arrow.label) || '';
  if (shown) chip(c, shown, 540, 1248, 940, '#ffca45', '#1c1400', 40, 84);
  chip(c, title, 540, 335, 920, '#fff8e1', '#17362a', 50, 96);
}

// ---- the magnifier pictures, drawn around (0,0), radius 190 ----
function lens(c, at, local, s) {
  const syms = (s.present.length ? s.present : ['N', 'K']).slice(0, 4);
  if (at === 'root') {
    c.fillStyle = '#6b4020'; c.fillRect(-200, -200, 220, 400);
    for (let i = 0; i < 30; i++) circle(c, -190 + hash(i) * 200, -190 + hash(i + 40) * 380, 4 + hash(i + 80) * 8, '#00000030');
    c.fillStyle = '#f6efd8'; c.fillRect(20, -200, 200, 400);
    circle(c, 120, -20, 42, '#b59cd6'); circle(c, 120, -20, 16, '#8461b4'); circle(c, 140, 110, 24, '#cfe8c8'); circle(c, 80, 90, 14, '#cfe8c8');
    c.fillStyle = '#c9a86a'; [[-200, -110], [-70, 60], [70, 200]].forEach(([a, b]) => c.fillRect(4, a, 18, b - a));
    const gates = [-100, 0, 100];
    gates.forEach((gy) => { round(c, 2, gy - 22, 22, 44, 8, s.anyBlock ? '#c62828' : '#3fae5a'); });
    if (s.anyBlock) { c.strokeStyle = '#d32f2f'; c.lineWidth = 12; c.beginPath(); c.moveTo(-40, -30); c.lineTo(10, 30); c.moveTo(10, -30); c.lineTo(-40, 30); c.stroke(); }
    syms.forEach((e, k) => [0, 1].forEach((m) => {
      const id = k * 2 + m, lane = gates[id % 3], ph0 = fract(local * 0.4 + id * 0.125);
      let x, y;
      if (s.anyUp && !s.anyBlock) { x = -170 + ph0 * 320; y = lane + Math.sin(ph0 * 6) * (x < 10 ? 16 : 6) + (x > 10 ? Math.sin(id) * 20 : 0); }
      else { x = (s.anyBlock ? -60 : -110) + Math.sin(local * 1.5 + id) * (s.anyBlock ? 14 : 50); y = -140 + (id / 8) * 280 + Math.cos(local * 1.2 + id) * 14; }
      circle(c, x, y, 21, EL[e]); textBlock(c, e, x, y + 1, 40, 19, '#fff', 1, 900);
    }));
    textBlock(c, 'मिट्टी', -100, 138, 140, 28, '#ffe9c4', 1, 900); textBlock(c, 'जड़ के अंदर', 125, 138, 150, 28, '#4a3a1a', 1, 900);
  } else if (at === 'stem') {
    c.fillStyle = '#e8f3e4'; c.fillRect(-200, -200, 400, 400);
    [-70, 70].forEach((tx) => { round(c, tx - 42, -210, 84, 420, 24, '#7fb5d8'); round(c, tx - 32, -210, 64, 420, 18, '#d6ecf8'); });
    syms.forEach((e, k) => [0, 1].forEach((m) => {
      const id = k * 2 + m, ph0 = fract(local * 0.3 + id * 0.125), x = id % 2 ? 70 : -70, y = s.anyRise ? 190 - ph0 * 380 : 150 - (id % 4) * 6;
      circle(c, x + Math.sin(ph0 * 12 + id) * 8, y, 21, EL[e]); textBlock(c, e, x + Math.sin(ph0 * 12 + id) * 8, y + 1, 40, 19, '#fff', 1, 900);
    }));
    textBlock(c, '▲  ऊपर की ओर', 0, 150, 300, 28, '#1d5a84', 1, 900);
  } else {
    const col = s.leafCol.reduce((best, x) => (mix(GREEN, x, 1) !== GREEN && x !== GREEN ? x : best), GREEN), pale = col === GREEN ? 0 : 1, cell = mix(col, '#ffffff', 0.12), chlo = mix('#1e6a2c', '#d8cf50', pale * 0.85);
    c.fillStyle = mix(col, '#0b2a1c', 0.3); c.fillRect(-200, -200, 400, 400);
    for (let row = -3; row <= 3; row++) for (let cl = -3; cl <= 3; cl++) {
      const x = cl * 64 + (row % 2) * 32, y = row * 58; round(c, x - 28, y - 25, 56, 50, 16, cell);
      for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(x - 10 + k * 10 + ((row + cl + k) % 2) * 2, y + ((k + cl) % 2 ? 8 : -8), 6, 4, 0.5, 0, 7); c.fillStyle = chlo; c.fill(); }
    }
    if (s.anyRise) syms.forEach((e, k) => { const ph0 = fract(local * 0.3 + k * 0.25), y = -180 + ph0 * 360; circle(c, -140 + k * 90, y, 19, EL[e]); textBlock(c, e, -140 + k * 90, y + 1, 36, 17, '#fff', 1, 900); });
    textBlock(c, pale ? 'हरे कण कम = रंग हल्का' : 'हरे कण = भोजन बनाने की फ़ैक्टरी', 0, 148, 300, 26, '#ffffff', 1, 900);
  }
}

export const DRAW3 = { 'एनिमेशन': animPanel };
