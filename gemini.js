const BASE = 'https://generativelanguage.googleapis.com/v1beta/models/';
const TEXT_MODELS = ['gemini-3.8-flash', 'gemini-flash-latest', 'gemini-3.6-flash'];
const TTS_MODELS = ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts', 'gemini-3.1-flash-tts-preview'];
export const ICONS = ['crop', 'seed', 'water', 'sun', 'soil', 'pest', 'fertilizer', 'money', 'tractor', 'weather'];

async function call(models, key, bodyFor) {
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
      speaker: c.speaker === 'dukandar' ? 'dukandar' : 'ramu',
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

export async function writeStory(topic, key, episode) {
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
- Do not invent statistics, prices or schemes. Do not give pesticide or chemical doses; say to follow the product label and an expert.`;
  const item = SCHEMA.properties.scenes.items;
  const schema = { ...SCHEMA, properties: { title: str, scenes: { type: 'ARRAY', items: {
    ...item, required: [...item.required, 'speaker'], properties: { ...item.properties, speaker: { type: 'STRING', enum: ['ramu', 'dukandar'] } } } } } };
  const data = await call(TEXT_MODELS, key, () => ({
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { responseMimeType: 'application/json', responseSchema: schema },
  }));
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('');
  if (!text) throw new Error('Gemini returned no script. Try a different topic.');
  return cleanScript(JSON.parse(text), 14);
}

export async function speakDialog(turns, voices, key, ctx) {
  const name = { ramu: 'Ramu', dukandar: 'Dukandar' };
  const speakerVoiceConfigs = Object.keys(name).map((k) => ({ speaker: name[k], voiceConfig: { prebuiltVoiceConfig: { voiceName: voices[k] } } }));
  const data = await call(TTS_MODELS, key, (model) => ({
    contents: [{ role: 'user', parts: model.startsWith('gemini-3.8')
      ? turns.map((t) => ({ text: t.narration, speech_metadata: { speaker: name[t.speaker], style: t.speaker === 'ramu' ? 'simple, rural, friendly Hindi farmer' : 'clear, knowledgeable, confident Hindi advisor' } }))
      : [{ text: turns.map((t) => `${name[t.speaker]}: ${t.narration}`).join('\n') }] }],
    generationConfig: { responseModalities: ['AUDIO'], speechConfig: { multiSpeakerVoiceConfig: { speakerVoiceConfigs } } },
  }));
  const part = data.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
  if (!part) throw new Error('Gemini returned no voice audio. Try again.');
  return decodeAudio(part.inlineData, ctx);
}

export async function writeBoard(topic, key) {
  const kinds = ['question', 'leaf', 'compare', 'weather', 'plant', 'steps', 'badges'];
  const prompt = `Write a Hindi explainer dialogue for a vertical farming video by PARTEEK TRADING COMPANY.
ramu is Rampal (रामपाल), a worried farmer. dukandar is Lohan ji (लोहान जी), an honest agriculture shopkeeper.
Topic: ${topic}
Rules:
- Spoken Hindi in Devanagari. Short lines, 12 to 16 turns, 150 to 200 words in total. Start with ramu describing what he sees.
- title: the problem in at most 5 words.
- board: what the screen shows from that line on. Use it on 6 to 9 lines, otherwise omit it. Its items:
  question [the question] | leaf [what is seen on the leaf, naming the spot colour; optional disease name] |
  compare [underside symptom, upper side symptom] | weather [temperature range, fog or humidity, sowing time] |
  plant [healthy label, diseased label] | steps [one action, short detail] (one action per line, 3 lines) | badges [1 to 3 short facts].
- Use only symptoms you are sure belong to this topic. Do not invent figures. No chemical names or doses:
  say to use the product recommended by an expert, following its label.`;
  const schema = { type: 'OBJECT', required: ['title', 'scenes'], properties: { title: str, scenes: { type: 'ARRAY', items: {
    type: 'OBJECT', required: ['speaker', 'narration'], properties: {
      speaker: { type: 'STRING', enum: ['ramu', 'dukandar'] }, narration: str,
      board: { type: 'OBJECT', required: ['type', 'items'], properties: { type: { type: 'STRING', enum: kinds }, items: { type: 'ARRAY', items: str } } } } } } } };
  const data = await call(TEXT_MODELS, key, () => ({
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { responseMimeType: 'application/json', responseSchema: schema },
  }));
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('');
  if (!text) throw new Error('Gemini returned no script. Try a different topic.');
  const raw = JSON.parse(text), script = cleanScript(raw, 18);
  script.scenes.forEach((s, i) => {
    const b = raw.scenes[i].board;
    if (b && kinds.includes(b.type) && Array.isArray(b.items)) s.board = { type: b.type, items: b.items.slice(0, 3).map(String) };
  });
  return { ...script, board: true };
}
