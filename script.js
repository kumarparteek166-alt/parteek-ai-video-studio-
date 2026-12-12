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
    const m = /^(रामपाल|रामू|किसान|rampal|दुकानदार|लोहान(?:\s*जी)?|lohan(?:\s*ji)?)\s*[:：-]\s*(.+)$/i.exec(line);
    const last = scenes[scenes.length - 1];
    if (m) scenes.push({ speaker: /दुकान|लोहान|lohan/i.test(m[1]) ? 'dukandar' : 'ramu', narration: m[2], points: [], heading: '' });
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
    const head = story ? [`${s.speaker === 'dukandar' ? 'लोहान जी' : 'रामपाल'}: ${flat(s.narration)}`] : [flat(s.heading) || 'सीन', flat(s.narration)];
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
const KINDS = { सवाल: 'question', पत्ती: 'leaf', तुलना: 'compare', मौसम: 'weather', पौधा: 'plant', काम: 'steps', बैज: 'badges' };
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
    if (/^(रामपाल|रामू|किसान|rampal|दुकानदार|लोहान(?:\s*जी)?|lohan(?:\s*ji)?)\s*[:：-]/i.test(line)) turn++;
    rest.push(line);
  }
  const script = parseStory(rest.join('\n'));
  script.scenes.forEach((s, i) => { s.board = boards[i]; });
  return { ...script, title: title || script.title, subtitle };
}
