import { guessVisuals } from './script.js';
import { SPEAKERS, ORDER } from './speakers.js';
const BASE = 'https://generativelanguage.googleapis.com/v1beta/models/';
const TEXT_MODELS = ['gemini-3.8-flash', 'gemini-flash-latest', 'gemini-3.6-flash'];
const TTS_MODELS = ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts', 'gemini-3.1-flash-tts-preview'];
export const ICONS = ['crop', 'seed', 'water', 'sun', 'soil', 'pest', 'fertilizer', 'money', 'tractor', 'weather'];

const cfgNow = () => { try { return JSON.parse(localStorage.getItem('pvs') || '{}'); } catch { return {}; } };
// Picture kind "चित्र" (an AI-made picture) is offered to the writer only when an image key is set.
export const imageOn = (cfg = cfgNow()) => (cfg.imgprov === 'openai' ? !!cfg.okey : cfg.imgprov === 'gemini' ? !!cfg.key : false);
const kindsNow = () => (imageOn() ? KINDS : KINDS.filter((k) => k !== 'चित्र'));
const docNow = () => (imageOn() ? BOARD_DOC + IMG_DOC : BOARD_DOC);

// Text written by OpenAI (ChatGPT's API) instead of Gemini. The Gemini-style request is translated and the answer is returned in Gemini's shape.
async function callOpenAI(bodyFor, cfg) {
  if (!cfg.okey) throw new Error('Settings में OpenAI API key डालकर Save करें।');
  const body = bodyFor('openai'), schema = body.generationConfig?.responseSchema;
  const prompt = body.contents.map((c) => c.parts.map((p) => p.text || '').join('')).join('\n');
  const lower = (x) => (Array.isArray(x) ? x.map(lower) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, k === 'type' && typeof v === 'string' ? v.toLowerCase() : lower(v)])) : x);
  const list = schema?.type === 'ARRAY'; // JSON mode needs an object at the top, so a list is wrapped and unwrapped again
  const shape = schema ? lower(list ? { type: 'OBJECT', required: ['items'], properties: { items: schema } } : schema) : null;
  const content = shape ? `${prompt}\n\nReply with JSON only, matching this JSON schema exactly:\n${JSON.stringify(shape)}` : prompt;
  const model = cfg.omodel || 'gpt-5.5';
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + cfg.okey },
    body: JSON.stringify({ model, messages: [{ role: 'user', content }], ...(shape ? { response_format: { type: 'json_object' } } : {}) }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`OpenAI error ${res.status} (${model}): ${data.error?.message || res.statusText}`);
  let text = data.choices?.[0]?.message?.content || '';
  if (list && text) try { text = JSON.stringify(JSON.parse(text).items || []); } catch { /* leave as is */ }
  return { candidates: [{ content: { parts: [{ text }] } }] };
}

async function call(models, key, bodyFor) {
  if (models === TEXT_MODELS && cfgNow().provider === 'openai') return callOpenAI(bodyFor, cfgNow());
  let last;
  for (const model of models) {
    const res = await fetch(`${BASE}${model}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify(bodyFor(model)),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) return data;
    last = `Gemini error ${res.status} (${model}): ${data.error?.message || res.statusText}`;
    // A bad key fails on every model, so stop. Otherwise try the next model.
    if (res.status === 401 || res.status === 403 || /api key/i.test(data.error?.message || '')) break;
  }
  throw new Error(last);
}

const str = { type: 'STRING' };
const SCHEMA = {
  type: 'OBJECT', required: ['title', 'scenes'],
  properties: {
    title: str,
    scenes: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT', required: ['heading', 'narration', 'icon', 'points'],
        properties: { heading: str, narration: str, icon: { type: 'STRING', enum: ICONS }, points: { type: 'ARRAY', items: str } },
      },
    },
  },
};

export function cleanScript(s, max = 9) {
  if (!s || !Array.isArray(s.scenes) || s.scenes.length < 3) throw new Error('Gemini returned an incomplete script. Try again.');
  return {
    title: String(s.title || '').slice(0, 80),
    scenes: s.scenes.slice(0, max).map((c) => ({
      speaker: ORDER.includes(c.speaker) ? c.speaker : 'ramu',
      heading: String(c.heading || '').slice(0, 60),
      narration: String(c.narration || '').trim(),
      icon: ICONS.includes(c.icon) ? c.icon : 'crop',
      points: (Array.isArray(c.points) ? c.points : []).slice(0, 3).map((p) => String(p).slice(0, 60)),
    })),
  };
}

export async function writeScript(topic, key) {
  const prompt = `You write scripts for Indian farmers, for a vertical infographic video by PARTEEK TRADING COMPANY.
Topic: ${topic}
Rules:
- Simple spoken Hindi in Devanagari script.
- 7 scenes. Narration totals 140 to 170 words, so speech lasts 60 to 80 seconds.
- Scene 1 is a hook. Scene 7 is a summary that tells the farmer to consult a local agriculture expert.
- Each scene: heading of at most 5 words, 2 or 3 on-screen points of at most 6 words each.
- Do not invent statistics, prices or government schemes. Do not give pesticide or chemical doses; say to follow the product label and an expert.`;
  const data = await call(TEXT_MODELS, key, () => ({
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { responseMimeType: 'application/json', responseSchema: SCHEMA },
  }));
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('');
  if (!text) throw new Error('Gemini returned no script. Try a different topic.');
  return cleanScript(JSON.parse(text));
}

// Returns an AudioBuffer. One request for the whole narration to save quota.
export async function speak(text, voice, key, ctx) {
  const data = await call(TTS_MODELS, key, (model) => ({
    contents: [{ role: 'user', parts: [{ text }] }],
    generationConfig: {
      responseModalities: ['AUDIO'],
      speechConfig: { voiceConfig: model.startsWith('gemini-3.8') ? { voice } : { prebuiltVoiceConfig: { voiceName: voice } } },
    },
  }));
  const part = data.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
  if (!part) throw new Error('Gemini returned no voice audio. Try again.');
  return decodeAudio(part.inlineData, ctx);
}

export async function decodeAudio({ data, mimeType = '' }, ctx) {
  const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
  if (String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF') return ctx.decodeAudioData(bytes.buffer);
  const rate = Number(/rate=(\d+)/.exec(mimeType)?.[1]) || 24000;
  const view = new DataView(bytes.buffer);
  const buf = ctx.createBuffer(1, bytes.length >> 1, rate);
  const out = buf.getChannelData(0);
  for (let i = 0; i < out.length; i++) out[i] = view.getInt16(i * 2, true) / 32768;
  return buf;
}

export async function writeStory(topic, key, episode, extras = []) {
  const prompt = `Write episode ${episode} of a Hindi series by PARTEEK TRADING COMPANY. Two recurring characters talk:
speaker "ramu" is Rampal (रामपाल), a curious farmer aged 30-40 who asks about his problems;
speaker "dukandar" is Lohan ji (लोहान जी), the friendly, honest agriculture shopkeeper who explains medicines, fertiliser, pests and farming methods.
Topic: ${topic}
Rules:
- Natural spoken Hindi in Devanagari script.
- Turn 1: ramu is alone in his field. He says what problem he sees (25 to 35 words) and decides to ask Lohan ji. No greeting yet.
- Turn 2: ramu, now in the shop, greets Lohan ji and asks ONE clear question about the topic.
- Lohan ji then answers step by step. Rampal may ask one short follow-up and thanks him near the end.
- 7 to 9 turns. All turns total 140 to 170 words.
- The last turn is by dukandar and advises consulting a local agriculture expert.
- Each turn: narration is exactly what that character says (no name prefix), heading is the topic of the moment in at most 4 words,
  points has 0 to 2 key takeaways of at most 6 words.
- Do not invent statistics, prices or schemes. Do not give pesticide or chemical doses; say to follow the product label and an expert.${others(extras)}`;
  const item = SCHEMA.properties.scenes.items;
  const schema = { ...SCHEMA, properties: { title: str, scenes: { type: 'ARRAY', items: {
    ...item, required: [...item.required, 'speaker'], properties: { ...item.properties, speaker: { type: 'STRING', enum: ['ramu', 'dukandar', ...extras] } } } } } };
  const data = await call(TEXT_MODELS, key, () => ({
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { responseMimeType: 'application/json', responseSchema: schema },
  }));
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('');
  if (!text) throw new Error('Gemini returned no script. Try a different topic.');
  return cleanScript(JSON.parse(text), 14);
}

// Gemini speaks at most two voices per request, so split the talk where a third voice joins.
export function pairUp(turns) {
  const groups = [];
  for (const turn of turns) {
    const last = groups[groups.length - 1];
    const who = last && new Set([...last.map((t) => t.speaker), turn.speaker]);
    if (last && who.size <= 2) last.push(turn); else groups.push([turn]);
  }
  return groups;
}

async function speakPair(turns, voiceOf, key, ctx) {
  const who = [...new Set(turns.map((t) => t.speaker))];
  if (who.length === 1) return speak(turns.map((t) => t.narration).join('\n\n'), voiceOf(who[0]), key, ctx);
  const name = (id) => SPEAKERS[id].tts;
  const speakerVoiceConfigs = who.map((id) => ({ speaker: name(id), voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceOf(id) } } }));
  const data = await call(TTS_MODELS, key, (model) => ({
    contents: [{ role: 'user', parts: model.startsWith('gemini-3.8')
      ? turns.map((t) => ({ text: t.narration, speech_metadata: { speaker: name(t.speaker), style: SPEAKERS[t.speaker].farmer ? 'simple, rural, friendly Hindi farmer' : 'clear, knowledgeable, confident Hindi advisor' } }))
      : [{ text: turns.map((t) => `${name(t.speaker)}: ${t.narration}`).join('\n') }] }],
    generationConfig: { responseModalities: ['AUDIO'], speechConfig: { multiSpeakerVoiceConfig: { speakerVoiceConfigs } } },
  }));
  const part = data.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
  if (!part) throw new Error('Gemini returned no voice audio. Try again.');
  return decodeAudio(part.inlineData, ctx);
}

// Returns one AudioBuffer per group, in order. Waits and retries when the free quota says "too fast".
export async function speakGroups(groups, voiceOf, key, ctx, progress) {
  const out = [];
  for (const [n, turns] of groups.entries()) {
    for (let attempt = 0; ; attempt++) {
      progress(n + 1, groups.length, attempt > 0);
      try { out.push(await speakPair(turns, voiceOf, key, ctx)); break; }
      catch (e) {
        if (attempt >= 2 || !/error 429/.test(e.message)) throw e;
        await new Promise((ok) => setTimeout(ok, 30000));
      }
    }
  }
  return out;
}

const KINDS = ['मात्रा', 'तना', 'कतार', 'मिश्रण', 'एनिमेशन', 'question', 'leaf', 'compare', 'weather', 'plant', 'steps', 'badges', 'versus', 'soil', 'balls', 'days', 'recap', 'field', 'closeup', 'mol', 'yellow', 'paddy', 'tillers', 'checks', 'timeline', 'reasons', 'tank', 'bottles', 'tiles', 'barrel', 'लक्षण', 'चलते', 'शक', 'पहचान', 'जड़', 'रतुआ', 'घटे', 'दोजाँच', 'बारी', 'रुको', 'बुलबुला', 'चित्र']; // no graph: its numbers must come from the user
const BOARD_DOC = `  question [the question] | leaf [what is seen on the leaf, naming the spot colour; optional disease name] |
  compare [underside symptom, upper side symptom] | weather [temperature range, fog or humidity, sowing time] |
  plant [healthy label, diseased label] | steps [one action, short detail] (one action per line, 3 lines) | badges [1 to 3 short facts] |
  versus ["name: first step > second step", "other name: first step > second step", "सही 1" or "सही 2"] (two people disagree; good opening) |
  soil [one of दाना / गैस / पानी / रेतीली, heading, short note] (soil cut-away with roots: fertiliser on top, gas escaping, water carrying it down, sandy soil) |
  balls [heading, a very short formula such as NH₃ or NH₄⁺, what it is called] |
  days [heading, "stage=days", "stage=days", short note] (only widely accepted crop stages) |
  field [heading, label of left plant, label of right plant] (deep perspective field, two plants in front) |
  closeup [heading, label of crop, label of weed or other plant, note] (leaf-joint close-up; only describe differences you are sure of) |
  yellow ["नोक" or "नसें", heading, note] (a big leaf: yellow from the tip, or yellow with green veins) |
  tillers [heading, number of tillers/shoots, note] (a plant sending out shoots; only a number that is in the script) |
  checks [heading, total plants, how many are lost, note] (row of plants with ticks and crosses; only numbers from the script) |
  timeline [heading, "stage=detail", "stage=detail", up to 4 stages, short note] (steps along a line; detail only from the script) |
  reasons [heading, reason, reason, reason] (a list of 2 to 4 causes) |
  tank [heading, step 1..6] (spray tank filled layer by layer in the order given; first item may be the word गाँठें to show lumps) |
  bottles [heading, label, label, label] (three jars: layers on top, lumps, sediment) |
  tiles [heading, "symbol=name=group 1/2/3" up to 17, optional note] (coloured element tiles, e.g. C=कार्बन=1) |
  barrel [heading, up to 8 stave labels, "कम: label" for the shortest stave] (Liebig barrel: the lowest stave sets the level) |
  एनिमेशन [title, then up to 7 stages, each one short command] (a scientific cut-away animation of a plant: soil, roots, stem, leaves. Stages run in order and keep their effect. Commands: "कण N P K" = elements dissolved in the soil (symbols N P K Zn Fe S Mg Ca B Mn Cu, max 4); "पानी" = water carries them; "पीएच 6.5" = soil pH ruler (4 to 9); "सोखें" = roots take them up (optionally name elements); "चढ़ें" = they rise through the stem to the leaves; "बंद N" = path blocked (cold, waterlogging, wrong pH); "पत्ते पीले" = old lower leaves turn yellow, "पत्ते नई पीली" = new top leaves turn yellow (also हरे / बैंगनी / सफेद / भूरे); "ज़ूम जड़" or "ज़ूम तना" or "ज़ूम पत्ता" = magnifier showing the inside; "तीर जड़|तना|पत्ता short Hindi label" = arrow with label. Use it for any story about how nutrients move from soil into the plant. Show only what the script says.) |
  तना [heading, label before, label after, note] (a tree trunk with cracks and insects, then a brush paints a protective paste on it) |
  मात्रा [heading, paste amount, water amount, how many trees, how often] (a tub plus water jug, a grid of trees filling up, and a frequency chip; use only amounts stated in the script) |
  कतार [heading, up to 3 tree names such as पॉपलर / सफेदा / आम] (trees whose lower trunks get painted, one by one) |
  मिश्रण [heading, up to 4 of "name=what it does"] (four ingredients fall into a bucket and become a paste; only ingredients named in the script) |
  लक्षण [element name, symbol like N or Mg, place "नीचे, पुराना" / "ऊपर, नया" / "बीच का", leaf look, up to 4 short symptoms; "!" in front = red warning] (leaf-symptom card. leaf look is one of पीला, गहरा, बैंगनी, किनारे, नसें, हल्का, सफ़ेद, मुड़ी, नोक, सफ़ेदनोक, ज़ंग, झाड़ी, धब्बे, गोभी, पतली; "गहरा>बैंगनी" changes during the scene) |
  चलते [heading, one of सभी / कमी / बंद, note] (plant: सभी = nutrients move in the plant, कमी = moved from old leaf to new, बंद = cannot move, new leaves show it) |
  शक [heading, "नीचे से पीला=नाइट्रोजन", "ऊपर से पीला=सल्फर"] (two look-alike plants, the suspected nutrient for each) |
  पहचान [heading, sub line, up to 6 of "name=leaf look"] (grid of leaf cards with names) |
  जड़ [heading, question chip, note] (waterlogged field, roots turning brown) |
  रतुआ [heading, hand label, note] (yellow stripes on wheat, yellow powder on the hand) |
  घटे [heading, line on the bars] (a leaf and falling yield bars; no numbers) |
  दोजाँच [heading, first test, second test, banner, banner sub line] (two test cards and a green banner) |
  बारी [question, label for the top, label for the bottom] (a plant whose top or bottom leaves flash yellow; end of video) |
  रुको [title, sub line, optional "बैग: यूरिया", optional red worry line] (yellow leaf and the fertiliser bag) |
  बुलबुला [main line, second line] (a leaf with a speech bubble) |
  paddy [heading, note] (flooded rice field, nutrient dissolving from the soil) |
  mol [heading, big ball label, small ball label, note] (glossy orbiting molecule balls) |
  recap [2 to 4 things to remember] (use near the end).`;
const IMG_DOC = `
  चित्र [what the picture shows, in plain English, one sentence; short Hindi caption] (an AI-drawn picture: use only when no other type fits the topic, and NEVER for disease, pest or nutrient-deficiency symptoms, which must use the drawn types above).`;

export async function writeBoard(topic, key, extras = []) {
  const prompt = `Write a Hindi explainer dialogue for a vertical farming video by PARTEEK TRADING COMPANY.
ramu is Rampal (रामपाल), a worried farmer. dukandar is Lohan ji (लोहान जी), an honest agriculture shopkeeper.
Topic: ${topic}
Rules:
- Spoken Hindi in Devanagari. Short lines, 12 to 16 turns, 150 to 200 words in total. Start with ramu describing what he sees.
- title: the problem in at most 5 words.
- board: what the screen shows from that line on. Use it on 7 to 10 lines, otherwise omit it. Its items:
${docNow()}
  Prefer the picture types that fit the topic: versus, soil, balls, days, recap.
- Use only symptoms you are sure belong to this topic. Do not invent figures. No chemical names or doses:
  say to use the product recommended by an expert, following its label.${others(extras)}`;
  const schema = { type: 'OBJECT', required: ['title', 'scenes'], properties: { title: str, scenes: { type: 'ARRAY', items: {
    type: 'OBJECT', required: ['speaker', 'narration'], properties: {
      speaker: { type: 'STRING', enum: ['ramu', 'dukandar', ...extras] }, narration: str,
      board: { type: 'OBJECT', required: ['type', 'items'], properties: { type: { type: 'STRING', enum: kindsNow() }, items: { type: 'ARRAY', items: str } } } } } } } };
  const data = await call(TEXT_MODELS, key, () => ({
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { responseMimeType: 'application/json', responseSchema: schema },
  }));
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('');
  if (!text) throw new Error('Gemini returned no script. Try a different topic.');
  const raw = JSON.parse(text), script = cleanScript(raw, 18);
  script.scenes.forEach((s, i) => {
    const b = raw.scenes[i].board;
    if (b && KINDS.includes(b.type) && Array.isArray(b.items)) s.board = { type: b.type, items: b.items.slice(0, 8).map(String) };
  });
  return { ...script, board: true };
}

// Tells Gemini who else is in the episode.
function others(extras) {
  if (!extras.length) return '';
  return `\nAlso in this episode, each speaking at least twice:\n` + extras.map((id) => `- speaker "${id}" is ${SPEAKERS[id].name}, ${SPEAKERS[id].role}.`).join('\n') +
    `\nUse 2 to 4 more turns for them, at most 220 words in total. Keep one speaker pair talking for several turns before changing.`;
}

// Picks a picture for every line of the user's own script that has none. The words are never changed.
export async function autoVisuals(script, key) {
  const free = script.scenes.map((s, i) => [s, i]).filter(([s]) => !s.board);
  if (!free.length) return script;
  if (key) try {
    const lines = script.scenes.map((s, i) => `${i}. ${(SPEAKERS[s.speaker] || SPEAKERS.ramu).name}: ${s.narration}${s.board ? ' [already has a picture]' : ''}`).join('\n');
    const prompt = `Below is a finished Hindi farming video script, one numbered line per scene. Its words are fixed: do not change, add or remove anything.
Choose the best picture for each line that has none. Give a picture to 6 to 10 lines, the ones that show something; the picture stays on screen until the next one.
Rules: use only facts, names and numbers that are in the script itself; no new claims, figures, chemical names or doses. Do not use the same picture type twice in a row. The last line should get a recap if it sums things up.
Picture types and their items:
${docNow()}
Title of the video: ${script.title}
Script:
${lines}`;
    const schema = { type: 'ARRAY', items: { type: 'OBJECT', required: ['line', 'type', 'items'], properties: { line: { type: 'INTEGER' }, type: { type: 'STRING', enum: kindsNow().filter((k) => k !== 'graph') }, items: { type: 'ARRAY', items: str } } } };
    const data = await call(TEXT_MODELS, key, () => ({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', responseSchema: schema } }));
    const picks = JSON.parse(data.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '[]');
    let n = 0;
    for (const p of picks) {
      const s = script.scenes[p.line];
      if (s && !s.board && KINDS.includes(p.type) && Array.isArray(p.items) && p.items.length) { s.board = { type: p.type, items: p.items.slice(0, 8).map(String) }; n++; }
    }
    if (n >= 3) return script;
  } catch { /* fall back to the offline rules below */ }
  return guessVisuals(script);
}
