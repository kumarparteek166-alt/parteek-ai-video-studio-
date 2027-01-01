// AI pictures for the "चित्र" scene: OpenAI or Gemini draws one image per scene. Keys stay on this phone.
const STYLE = 'A flat, friendly 2D educational illustration for Indian farmers: bright clean colours, simple shapes, plain background. Draw no text, no letters, no numbers and no watermark. Subject: ';
export const OPENAI_IMAGE = 'gpt-image-2.5-flare', GEMINI_IMAGE = 'gemini-3.1-flash-image';
const toBitmap = (b64, mime = 'image/png') => {
  const bin = atob(b64), bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return createImageBitmap(new Blob([bytes], { type: mime }));
};
export async function makeImage(prompt, cfg) {
  const signal = AbortSignal.timeout(150000);
  if (cfg.imgprov === 'openai') {
    const model = cfg.imodel || OPENAI_IMAGE;
    const res = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST', signal, headers: { 'content-type': 'application/json', authorization: 'Bearer ' + cfg.okey },
      body: JSON.stringify({ model, prompt: STYLE + prompt, n: 1, size: '1024x1024' }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`OpenAI image error ${res.status} (${model}): ${data.error?.message || res.statusText}`);
    const b64 = data.data?.[0]?.b64_json;
    if (!b64) throw new Error('OpenAI ने तस्वीर नहीं दी।');
    return toBitmap(b64);
  }
  const model = cfg.imodel || GEMINI_IMAGE;
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST', signal, headers: { 'content-type': 'application/json', 'x-goog-api-key': cfg.key },
    body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: STYLE + prompt }] }], generationConfig: { responseModalities: ['TEXT', 'IMAGE'] } }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Gemini image error ${res.status} (${model}): ${data.error?.message || res.statusText}`);
  const part = data.candidates?.[0]?.content?.parts?.find((p) => (p.inlineData || p.inline_data)?.data);
  const inline = part && (part.inlineData || part.inline_data);
  if (!inline) throw new Error('Gemini ने तस्वीर नहीं दी।');
  return toBitmap(inline.data, inline.mimeType || inline.mime_type || 'image/png');
}
