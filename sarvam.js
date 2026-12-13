// Hindi voice from Sarvam AI (Bulbul). One voice per request, up to 2500 characters.
import { decodeAudio } from './gemini.js';

const URL_TTS = 'https://api.sarvam.ai/text-to-speech';
const LIMIT = 2500;
// Male voices. The shopkeeper's voice is chosen in Settings from a different set.
export const SARVAM_VOICES = { ramu: 'rahul', kisan2: 'mohit', kisan3: 'rohan', expert: 'aditya' };

// Splits long text after full stops or line ends so each piece fits one request.
export function pieces(text) {
  const out = [];
  let rest = text.trim();
  while (rest.length > LIMIT) {
    const head = rest.slice(0, LIMIT);
    let cut = Math.max(...['।', '.', '?', '!', '\n'].map((m) => head.lastIndexOf(m))) + 1;
    if (cut < 1) cut = head.lastIndexOf(' ') + 1 || LIMIT;
    out.push(rest.slice(0, cut).trim()); rest = rest.slice(cut).trim();
  }
  if (rest) out.push(rest);
  return out;
}

async function request(text, speaker, key, ctx) {
  for (let attempt = 0; ; attempt++) {
    let res;
    try {
      res = await fetch(URL_TTS, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'api-subscription-key': key },
        body: JSON.stringify({ text, speaker, model: 'bulbul:v3', language_code: 'hi-IN', speech_sample_rate: 24000, output_audio_codec: 'wav' }),
      });
    } catch {
      throw new Error('Sarvam से संपर्क नहीं हो पाया। इंटरनेट देखें; फिर भी न चले तो Settings में आवाज़ "Gemini" चुनें।');
    }
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      if (!data.audios?.[0]) throw new Error('Sarvam returned no voice audio. Try again.');
      return decodeAudio({ data: data.audios[0] }, ctx);
    }
    const why = data.error?.message || data.message || res.statusText;
    // Wait and retry only when we were too fast, not when the credit is used up.
    if (res.status !== 429 || attempt >= 2 || /credit|quota/i.test(why)) throw new Error(`Sarvam error ${res.status}: ${why}`);
    await new Promise((ok) => setTimeout(ok, 10000));
  }
}

// Returns one AudioBuffer per text, in order.
export async function speakSarvam(texts, voices, key, ctx, progress) {
  const out = [];
  for (const [n, text] of texts.entries()) {
    progress(n + 1, texts.length);
    const parts = [];
    for (const piece of pieces(text)) parts.push(await request(piece, voices[n], key, ctx));
    if (parts.length === 1) { out.push(parts[0]); continue; }
    const whole = ctx.createBuffer(1, parts.reduce((sum, p) => sum + p.length, 0), parts[0].sampleRate);
    parts.reduce((at, p) => { whole.getChannelData(0).set(p.getChannelData(0), at); return at + p.length; }, 0);
    out.push(whole);
  }
  return out;
}
