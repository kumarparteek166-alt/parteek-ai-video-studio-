import { SPEAKERS, speakerLine } from './speakers.js';
// The user's own script and product. Their words are used as written.
const WORDS = [['water', /पानी|सिंचाई/], ['pest', /कीट|रोग|इल्ली|कीड़/], ['fertilizer', /खाद|उर्वरक|यूरिया|डीएपी/], ['seed', /बीज|बुवाई|बुआई/],
  ['soil', /मिट्टी/], ['weather', /मौसम|बारिश/], ['money', /भाव|कीमत|रुपय|मुनाफ|₹/], ['tractor', /ट्रैक्टर|जुताई/], ['sun', /धूप|गर्मी/]];
const iconFor = (text) => WORDS.find(([, re]) => re.test(text))?.[0] || 'crop';
const isPoint = (l) => /^[-•*]/.test(l);

export function parseScript(text) {
  const scenes = text.split(/\n\s*\n/).map((block) => block.split('\n').map((l) => l.trim()).filter(Boolean)).filter((b) => b.length).map((lines) => {
    const [heading, ...rest] = lines;
    const points = rest.filter(isPoint).map((l) => l.slice(1).trim()).slice(0, 3);
    const narration = rest.filter((l) => !isPoint(l)).join(' ') || [heading, ...points].join('। ');
    return { heading, narration, points, icon: iconFor(heading + ' ' + narration) };
  });
  if (!scenes.length) throw new Error('स्क्रिप्ट खाली है।');
  return { title: scenes[0].heading.slice(0, 80), scenes };
}

export function productScene(name, info, photo) {
  const points = info.split('\n').map((l) => l.replace(/^[-•*]\s*/, '').trim()).filter(Boolean).slice(0, 3);
  return { heading: name, narration: [name, ...points].join('। ') + '।', points, icon: iconFor(info), photo };
}

export function parseStory(text) {
  const scenes = [];
  for (const line of text.split('\n').map((l) => l.trim()).filter(Boolean)) {
    const m = speakerLine(line);
    const last = scenes[scenes.length - 1];
    if (m) scenes.push({ speaker: m.id, narration: m.text, points: [], heading: '' });
    else if (!last) throw new Error('कहानी की पहली लाइन "रामपाल:" या "लोहान जी:" से शुरू करें।');
    else if (isPoint(line)) { if (last.points.length < 2) last.points.push(line.slice(1).trim()); }
    else last.narration += ' ' + line;
  }
  if (!scenes.length) throw new Error('कहानी खाली है।');
  for (const s of scenes) s.icon = iconFor(s.narration);
  return { title: scenes[0].narration.slice(0, 60), scenes };
}

// Turns a generated script into the editable text that parseScript / parseStory read back.
export function toText(script, story) {
  const flat = (s) => s.replace(/\s+/g, ' ').trim();
  const first = script.board ? `शीर्षक: ${flat(script.title)}\n\n` : '';
  const kind = Object.fromEntries(Object.entries(KINDS).map(([k, v]) => [v, k]));
  return first + script.scenes.map((s) => {
    const head = story ? [`${(SPEAKERS[s.speaker] || SPEAKERS.ramu).name}: ${flat(s.narration)}`] : [flat(s.heading) || 'सीन', flat(s.narration)];
    const board = s.board && kind[s.board.type] ? [`* ${kind[s.board.type]} ${s.board.items.map(flat).join(' | ')}`] : [];
    return [...head, ...board, ...(script.board ? [] : s.points.map((p) => '- ' + flat(p)))].join('\n');
  }).join('\n\n');
}

// A greeting or offer: every plain line is spoken by the shopkeeper, "-" lines are shown large.
export function parseAnnounce(text) {
  const scenes = text.split(/\n\s*\n/).map((block) => block.split('\n').map((l) => l.trim()).filter(Boolean)).filter((b) => b.length).map((lines) => {
    const points = lines.filter(isPoint).map((l) => l.slice(1).trim()).slice(0, 3);
    const narration = lines.filter((l) => !isPoint(l)).join(' ') || points.join('। ');
    return { speaker: 'dukandar', heading: '', narration, points, icon: 'crop' };
  });
  if (!scenes.length) throw new Error('शुभकामना या ऑफ़र की बात लिखें।');
  return { title: 'PARTEEK TRADING COMPANY', scenes };
}

// Board story: speaker lines as in parseStory, plus "* kind item | item" lines that set the board.
const KINDS = { तना: 'तना', मात्रा: 'मात्रा', कतार: 'कतार', मिश्रण: 'मिश्रण', एनिमेशन: 'एनिमेशन', सवाल: 'question', पत्ती: 'leaf', तुलना: 'compare', मौसम: 'weather', पौधा: 'plant', काम: 'steps', बैज: 'badges', मुकाबला: 'versus', मिट्टी: 'soil', गोले: 'balls', ग्राफ: 'graph', दिन: 'days', याद: 'recap', खेत: 'field', क्लोज़: 'closeup', अणु: 'mol', पीलापन: 'yellow', धान: 'paddy', कल्ले: 'tillers', जाँच: 'checks', समयरेखा: 'timeline', वजहें: 'reasons', टंकी: 'tank', बोतलें: 'bottles', तत्व: 'tiles', बाल्टी: 'barrel', लक्षण: 'लक्षण', चलते: 'चलते', शक: 'शक', पहचान: 'पहचान', जड़: 'जड़', रतुआ: 'रतुआ', घटे: 'घटे', दोजाँच: 'दोजाँच', बारी: 'बारी', रुको: 'रुको', बुलबुला: 'बुलबुला', चित्र: 'चित्र' };
export function parseBoard(text) {
  let title = '', subtitle = '';
  const boards = [], rest = [];
  let turn = -1;
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    const head = /^शीर्षक\s*[:：]\s*(.+)$/.exec(line);
    if (head) { [title, subtitle = ''] = head[1].split('|').map((s) => s.trim()); continue; }
    if (line.startsWith('*')) {
      const [kind, ...words] = line.slice(1).trim().split(/\s+/);
      if (!KINDS[kind]) throw new Error(`बोर्ड की लाइन "${line}" समझ नहीं आई। * के बाद लिखें: ${Object.keys(KINDS).join(', ')}`);
      boards[Math.max(0, turn)] = { type: KINDS[kind], items: words.join(' ').split('|').map((s) => s.trim()) };
      continue;
    }
    if (speakerLine(line)) turn++;
    rest.push(line);
  }
  const script = parseStory(rest.join('\n'));
  script.scenes.forEach((s, i) => { s.board = boards[i]; });
  return { ...script, title: title || script.title, subtitle };
}

// Every video ends by asking for a comment and a follow. Skipped when the script already has it.
export const CLOSING = ['आपके खेत में कौन सी समस्या है? हमें कमेंट में बताएं, हम अगली वीडियो उस पर बनाएंगे।', 'ज़्यादा जानकारी के लिए हमें लाइक, सब्सक्राइब और फॉलो कीजिए।'];
export function addClosing(script, story, board) {
  if (script.scenes.some((s) => /सब्सक्राइब/.test(s.narration))) return script;
  CLOSING.forEach((narration, i) => {
    const scene = story ? { speaker: 'dukandar', narration, points: [], heading: '', icon: 'crop' } : { heading: i ? 'लाइक • सब्सक्राइब • फॉलो' : 'कमेंट में बताएं', narration, points: [], icon: 'crop' };
    if (board) scene.board = { type: 'badges', items: i ? ['ज़्यादा जानकारी के लिए', 'लाइक • सब्सक्राइब', 'फॉलो करें'] : ['आपके खेत में कौन-सी समस्या?', 'कमेंट में बताएं', 'अगली वीडियो आपकी समस्या पर'] };
    script.scenes.push(scene);
  });
  return script;
}

// Offline fallback for "pick pictures": simple keyword rules. Gemini does a better job when a key is set.
const first = (s, n = 42) => { const t = s.split(/[।?!.]/)[0].trim(); return t.length > n ? t.slice(0, n).replace(/\s+\S*$/, '') : t; };
export function guessVisuals(script) {
  const last = script.scenes.length - 1;
  let prev = '';
  script.scenes.forEach((s, i) => {
    if (s.board) { prev = s.board.type; return; }
    const t = s.narration, head = first(t);
    let b = null;
    if (i === last) b = { type: 'recap', items: [head] };
    else if (/नसें|नसों/.test(t)) b = { type: 'yellow', items: ['नसें', head, ''] };
    else if (/नोक/.test(t)) b = { type: 'yellow', items: ['नोक', head, ''] };
    else if (/धान/.test(t)) b = { type: 'paddy', items: [head, ''] };
    else if (/रेतील/.test(t)) b = { type: 'soil', items: ['रेतीली', head, ''] };
    else if (/गैस|उड़/.test(t)) b = { type: 'soil', items: ['गैस', head, ''] };
    else if (/जड़|नीचे ले|बह/.test(t)) b = { type: 'soil', items: ['पानी', head, ''] };
    else if (/वजह|कारण/.test(t) && /,|और/.test(t)) b = { type: 'reasons', items: [head, ...t.split(/[,।]|\sऔर\s/).map((x) => x.trim()).filter((x) => x.length > 3).slice(1, 4)] };
    else if (/\?/.test(t)) b = { type: 'question', items: [head] };
    if (b && b.type !== prev) { s.board = b; prev = b.type; }
  });
  return script;
}
