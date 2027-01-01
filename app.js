import { makeImage } from './images.js';
import { imageOn, writeScript, writeStory, writeBoard, speak, speakGroups, pairUp, cleanScript, autoVisuals } from './gemini.js';
import { parseScript, parseStory, parseBoard, parseAnnounce, productScene, toText, addClosing } from './script.js';
import { SPEAKERS } from './speakers.js';
import { speakSarvam, SARVAM_VOICES } from './sarvam.js';
import { draw, timeScenes } from './engine.js';
import { fixMp4, codecsOf } from './mp4fix.js';
import { UREA_SAMPLE } from './sample.js';

const $ = (id) => document.getElementById(id);
const settings = () => JSON.parse(localStorage.getItem('pvs') || '{}');
const say = (msg, p) => { $('status').textContent = msg; $('bar').hidden = p === undefined; if (p !== undefined) $('bar').value = p; };

// ---- settings ----
for (const [k, v] of Object.entries(settings())) if ($(k)) $(k).value = v;
if (!settings().key && !settings().skey && !settings().okey) $('settings').open = true;
const textKeyOf = (cfg) => (cfg.provider === 'openai' ? cfg.okey : cfg.key);
$('save').onclick = () => {
  localStorage.setItem('pvs', JSON.stringify({ key: $('key').value.trim(), voice: $('voice').value, tts: $('tts').value, skey: $('skey').value.trim(), svoice: $('svoice').value, phone: $('phone').value.trim(), provider: $('provider').value, okey: $('okey').value.trim(), omodel: $('omodel').value.trim(), imgprov: $('imgprov').value, imodel: $('imodel').value.trim(), res: $('res').value }));
  $('settings').open = false; say('Settings saved on this phone.');
};
$('forget').onclick = () => { $('key').value = $('skey').value = $('okey').value = ''; $('save').onclick(); say('API keys deleted from this phone.'); };

// ---- remember what was typed ----
for (const id of ['own', 'announce']) {
  $(id).value = localStorage.getItem('pvs-' + id) || '';
  $(id).oninput = () => localStorage.setItem('pvs-' + id, $(id).value);
}

// ---- products (names and points are remembered; photos are picked each time) ----
const MAX_PRODUCTS = 5;
const rows = () => [...$('products').children];
const saveProducts = () => localStorage.setItem('pvs-products', JSON.stringify(rows().map((r) => [r.querySelector('.pname').value, r.querySelector('.pinfo').value])));
function addProduct(name = '', info = '') {
  const row = document.createElement('div');
  row.innerHTML = `<label>प्रोडक्ट का नाम<input class="pname"></label>
    <label>जानकारी (हर लाइन एक पॉइंट, 3 तक)<textarea class="pinfo" rows="3"></textarea></label>
    <label>फोटो<input class="pphoto" type="file" accept="image/*"></label>
    <div class="row"><button type="button">यह प्रोडक्ट हटाएँ</button></div><hr>`;
  row.querySelector('.pname').value = name; row.querySelector('.pinfo').value = info;
  row.oninput = saveProducts;
  row.querySelector('button').onclick = () => { row.remove(); if (!rows().length) addProduct(); saveProducts(); $('addproduct').disabled = false; };
  $('products').append(row);
  $('addproduct').disabled = rows().length >= MAX_PRODUCTS;
}
let saved = JSON.parse(localStorage.getItem('pvs-products') || '[]');
if (!saved.length) saved = [[localStorage.getItem('pvs-pname') || '', localStorage.getItem('pvs-pinfo') || '']]; // from the single-product version
saved.slice(0, MAX_PRODUCTS).forEach(([n, i]) => addProduct(n, i));
$('addproduct').onclick = () => addProduct();

// ---- story mode and shop logo ----
const showMode = () => {
  const announce = $('mode').value === 'announce';
  $('storybox').hidden = !['story', 'board'].includes($('mode').value);
  $('realbox').hidden = $('mode').value !== 'board';
  $('announcebox').hidden = !announce; $('ownbox').hidden = announce;
  $('topiclabel').textContent = announce ? 'शीर्षक (जैसे: लोहड़ी की शुभकामनाएँ)' : 'Topic (Hindi or English)';
};
for (const id of ['mode', 'episode']) {
  $(id).value = localStorage.getItem('pvs-' + id) || $(id).value;
  $(id).onchange = () => { localStorage.setItem('pvs-' + id, $(id).value); showMode(); };
}
showMode();
const logoState = () => { $('logostate').textContent = localStorage.getItem('pvs-logo') ? 'लोगो सेव है ✓' : 'अभी कोई लोगो नहीं है।'; };
$('logo').onchange = async () => {
  try {
    const img = await createImageBitmap($('logo').files[0]);
    const fit = Math.min(1, 320 / Math.max(img.width, img.height));
    const c = Object.assign(document.createElement('canvas'), { width: Math.round(img.width * fit), height: Math.round(img.height * fit) });
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    localStorage.setItem('pvs-logo', c.toDataURL('image/png'));
  } catch { say('यह फोटो नहीं खुली। JPG या PNG चुनें।'); }
  logoState();
};
$('nologo').onclick = () => { localStorage.removeItem('pvs-logo'); $('logo').value = ''; logoState(); };
logoState();

// ---- extra characters ----
const EXTRAS = ['kisan2', 'kisan3', 'expert'];
for (const id of EXTRAS) {
  const box = $('use-' + id), name = $('name-' + id), fallback = SPEAKERS[id].name;
  box.checked = localStorage.getItem('pvs-use-' + id) === '1';
  name.value = localStorage.getItem('pvs-name-' + id) || fallback;
  const save = () => {
    SPEAKERS[id].name = name.value.trim() || fallback;
    localStorage.setItem('pvs-use-' + id, box.checked ? '1' : ''); localStorage.setItem('pvs-name-' + id, SPEAKERS[id].name);
  };
  box.onchange = name.oninput = save; save();
}
const extras = () => EXTRAS.filter((id) => $('use-' + id).checked);

// ---- library (IndexedDB) ----
const db = new Promise((ok, no) => {
  const r = indexedDB.open('pvs', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('videos', { keyPath: 'id' });
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
const tx = async (mode, fn) => {
  const d = await db;
  return new Promise((ok, no) => {
    const t = d.transaction('videos', mode), r = fn(t.objectStore('videos'));
    t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error);
  });
};
let urls = [];
async function showLibrary() {
  const all = (await tx('readonly', (s) => s.getAll())).sort((a, b) => b.id - a.id);
  urls.forEach(URL.revokeObjectURL); urls = [];
  $('library').textContent = all.length ? '' : 'No videos yet.';
  for (const item of all) {
    const box = document.createElement('div');
    const url = URL.createObjectURL(item.blob); urls.push(url);
    const ext = item.blob.type.includes('mp4') ? 'mp4' : 'webm';
    const name = `parteek-${item.id}.${ext}`;
    const title = document.createElement('p');
    title.textContent = `${item.title} · ${Math.round(item.duration)}s · ${(item.blob.size / 1e6).toFixed(1)} MB · ${ext.toUpperCase()}`;
    const video = Object.assign(document.createElement('video'), { src: url, controls: true, playsInline: true, preload: 'metadata' });
    const row = Object.assign(document.createElement('div'), { className: 'row' });
    const button = (label, fn) => row.append(Object.assign(document.createElement('button'), { textContent: label, onclick: fn }));
    const fixed = fixMp4(item.blob), codecs = await codecsOf(item.blob);
    if (codecs) title.textContent += ` (${codecs})`;
    fixed.then((f) => { title.textContent += f.fixError ? ` ⚠ फ़ाइल सुधार नहीं हुआ: ${f.fixError}` : f.type.includes('mp4') ? ' ✓ शेयर के लिए तैयार' : ' ⚠ WEBM'; });
    button('Share', async () => {
      const file = new File([await fixed], name, { type: item.blob.type.split(';')[0] });
      if (!navigator.canShare?.({ files: [file] })) return say('Sharing is not supported here. Use Download.');
      await navigator.share({ files: [file], title: item.title }).catch(() => {});
    });
    button('Download', async () => {
      const good = URL.createObjectURL(await fixed); urls.push(good);
      Object.assign(document.createElement('a'), { href: good, download: name }).click();
    });
    button('Delete', async () => { if (confirm('Delete this video?')) { await tx('readwrite', (s) => s.delete(item.id)); showLibrary(); } });
    box.append(title, video, row); $('library').append(box);
  }
}

// ---- recording ----
function pickType() {
  return ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1.4d0028,mp4a.40.2', 'video/mp4;codecs=avc1.42e028,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm']
    .find((t) => MediaRecorder.isTypeSupported(t));
}

async function record(film, voice, audio) {
  const canvas = $('stage');
  canvas.width = Math.round(1080 * film.scale); canvas.height = Math.round(1920 * film.scale);
  canvas.hidden = false;
  const c = canvas.getContext('2d');
  draw(c, film, 0);
  const out = audio.createMediaStreamDestination();
  // A silent source keeps the audio track alive for the whole video.
  const silence = audio.createConstantSource(), mute = audio.createGain();
  mute.gain.value = 0; silence.connect(mute).connect(out); silence.start();
  const stream = new MediaStream([...canvas.captureStream(30).getVideoTracks(), ...out.stream.getAudioTracks()]);
  const type = pickType();
  const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 6e6, audioBitsPerSecond: 128e3 });
  const chunks = [];
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const stopped = new Promise((ok, no) => { rec.onstop = ok; rec.onerror = (e) => no(e.error); });
  await audio.resume();
  rec.start(1000);
  const start = audio.currentTime + 0.1;
  if (voice) { const src = audio.createBufferSource(); src.buffer = voice; src.connect(out); src.start(start + (film.lead || 0)); }
  let failed = null;
  const onHide = () => { if (document.hidden) failed = 'Recording stopped because the app went to the background. Keep it open and try again.'; };
  document.addEventListener('visibilitychange', onHide);
  await new Promise((done) => {
    const timer = setInterval(() => {
      const t = Math.max(0, audio.currentTime - start);
      if (failed || t >= film.duration) { clearInterval(timer); done(); return; }
      draw(c, film, t);
      say(`Recording ${Math.floor(t)} / ${Math.round(film.duration)} s. Keep this screen open.`, t / film.duration);
    }, 1000 / 30);
  });
  rec.stop(); await stopped;
  silence.stop(); stream.getTracks().forEach((x) => x.stop());
  document.removeEventListener('visibilitychange', onHide);
  canvas.hidden = true;
  if (failed) throw new Error(failed);
  return fixMp4(new Blob(chunks, { type }));
}

const DEMO = {
  title: 'Test video (no voice)',
  scenes: [
    ['गेहूं की पहली सिंचाई', 'water', ['सही समय चुनें', 'खेत की नमी देखें']],
    ['मिट्टी की जांच', 'soil', ['नमूना लें', 'रिपोर्ट के अनुसार काम करें']],
    ['मौसम पर नज़र', 'weather', ['बारिश का अनुमान देखें', 'तेज़ हवा में सिंचाई टालें']],
    ['पानी की बचत', 'water', ['हल्की सिंचाई करें', 'जलभराव से बचें']],
    ['कीट निगरानी', 'pest', ['खेत रोज़ देखें', 'विशेषज्ञ से पूछें']],
    ['सलाह ज़रूर लें', 'crop', ['कृषि विशेषज्ञ से संपर्क करें', 'लेबल पढ़ें']],
  ].map(([heading, icon, points]) => ({ heading, icon, points, narration: points.join('। ') + '। यह केवल परीक्षण वीडियो है।' })),
};

let busy = false;
async function make(demo) {
  if (busy) return;
  const cfg = settings(), topic = $('topic').value.trim();
  const announce = !demo && $('mode').value === 'announce';
  const own = $(announce ? 'announce' : 'own').value.trim();
  const products = rows().map((r) => ({ name: r.querySelector('.pname').value.trim(), info: r.querySelector('.pinfo').value, file: r.querySelector('.pphoto').files[0] })).filter((p) => p.name);
  const sarvam = cfg.tts === 'sarvam';
  // With your own script and a Sarvam voice, Gemini is not needed at all.
  const textKey = textKeyOf(cfg);
  if (!demo && !sarvam && !cfg.key) { $('settings').open = true; return say('Gemini की आवाज़ के लिए Settings में Gemini API key डालकर Save करें (या Sarvam आवाज़ चुनें)।'); }
  if (!demo && !own && !textKey) { $('settings').open = true; return say(cfg.provider === 'openai' ? 'Settings में OpenAI API key डालकर Save करें।' : 'Add your Gemini API key in Settings, then press Save.'); }
  if (!demo && sarvam && !cfg.skey) { $('settings').open = true; return say('Settings में Sarvam API key डालकर Save करें।'); }
  if (announce && !own) return say('लोहान जी क्या बोलेंगे, वह लिखें।');
  if (!demo && !topic && !own) return say('Type a topic or your own script first.');
  busy = true; $('generate').disabled = $('demo').disabled = true;
  const audio = new AudioContext(); // created during the tap so Android allows sound
  let lock;
  const board = !demo && $('mode').value === 'board';
  const story = !demo && ($('mode').value === 'story' || board), episode = Math.max(1, Number($('episode').value) || 1);
  try {
    lock = await navigator.wakeLock?.request('screen').catch(() => null);
    say('1/3 Writing the Hindi script…');
    const script = demo ? cleanScript(DEMO)
      : announce ? parseAnnounce(own)
      : board ? (own ? parseBoard(own) : await writeBoard(topic, textKey, extras()))
      : story ? (own ? parseStory(own) : await writeStory(topic, textKey, episode, extras()))
      : own ? parseScript(own) : await writeScript(topic, textKey);
    // your own script with no pictures marked: the app chooses the best ones
    if (board && own && script.scenes.filter((s) => s.board).length < script.scenes.length * 0.4) { say('1/3 आपकी स्क्रिप्ट के हिसाब से चित्र चुने जा रहे हैं…'); await autoVisuals(script, textKey); }
    if (!demo && products.length) {
      const items = [];
      for (const [n, p] of products.entries()) {
        const item = productScene(p.name, p.info, p.file ? await createImageBitmap(p.file) : null);
        if (story) Object.assign(item, { speaker: 'dukandar', name: p.name, narration: (n ? 'साथ में ' : 'हमारे पास ') + item.narration });
        if (board) item.board = item.photo ? { type: 'photo', photo: item.photo, items: [p.name] } : { type: 'badges', items: [p.name, ...item.points].slice(0, 3) };
        items.push(item);
      }
      const at = own ? script.scenes.length : script.scenes.length - 1; // before Gemini's closing advice
      for (const item of items) item.speaker = item.speaker || 'dukandar';
      script.scenes.splice(at, 0, ...items);
    }
    if (own && topic && !demo && !board) script.title = topic; // shown as the heading
    if (!demo && !announce) addClosing(script, story, board);
    let picNote = '';
    const pics = demo ? [] : script.scenes.filter((s) => s.board?.type === 'चित्र');
    for (const [n, s] of pics.entries()) {
      const [what = '', cap = ''] = s.board.items, plain = () => { s.board = { type: 'badges', items: [cap || what.slice(0, 40)] }; };
      if (!imageOn(cfg)) { plain(); picNote = ' चित्र की key न होने से AI तस्वीर नहीं बनी।'; continue; }
      say(`1/3 AI तस्वीर बन रही है ${n + 1}/${pics.length}… (1 मिनट तक लग सकता है)`);
      try { s.board.img = await makeImage(what, cfg); } catch (e) { plain(); picNote = ' कुछ AI तस्वीरें नहीं बनीं: ' + e.message; }
    }
    let voice = null, storyCuts = null;
    if (!demo && (sarvam || story)) {
      // Sarvam speaks one line at a time, so every scene change is exact. Gemini takes two speakers per request.
      const groups = sarvam ? script.scenes.map((s) => [s]) : pairUp(script.scenes);
      let parts;
      if (sarvam) {
        const shopVoice = cfg.svoice || 'shubh';
        const who = (s) => (story ? s.speaker : 'dukandar');
        parts = await speakSarvam(script.scenes.map((s) => s.narration), script.scenes.map((s) => SARVAM_VOICES[who(s)] || shopVoice), cfg.skey, audio, (n, of) => say(`2/3 Sarvam से हिंदी आवाज़ बन रही है ${n}/${of}…`));
      } else {
        // the shopkeeper keeps the voice chosen in Settings; nobody else may share it
        const shopVoice = cfg.voice || 'Charon';
        const voiceOf = (id) => (id === 'dukandar' ? shopVoice : SPEAKERS[id].voice === shopVoice ? 'Charon' : SPEAKERS[id].voice);
        parts = await speakGroups(groups, voiceOf, cfg.key, audio, (n, of, waiting) => say(`2/3 Creating the Hindi voices ${n}/${of}…${waiting ? ' (waiting for the free limit)' : ''}`));
      }
      const rate = parts[0].sampleRate, gap = Math.round(rate * 0.25);
      voice = audio.createBuffer(1, parts.reduce((n, p) => n + p.length + gap, -gap), rate);
      const data = voice.getChannelData(0);
      storyCuts = [];
      let at = 0;
      parts.forEach((part, i) => {
        data.set(part.getChannelData(0), at);
        storyCuts.push(...timeScenes(groups[i], part.duration, part.getChannelData(0), rate).map((t) => t + at / rate));
        at += part.length + gap;
      });
    } else if (!demo) {
      say('2/3 Creating the Hindi voice… (can take a minute)');
      voice = await speak(script.scenes.map((s) => s.narration).join('\n\n'), cfg.voice || 'Charon', cfg.key, audio);
    }
    if (voice && voice.duration > (own ? 180 : 130 + products.length * 10)) throw new Error(`The voice came out ${Math.round(voice.duration)} s, too long. ${own ? 'Shorten your script.' : 'Try again.'}`);
    const speech = voice ? voice.duration : 56;
    // Your own script keeps its natural length; topic videos are held to at least 60 s.
    const duration = own && !demo ? speech + 4 : Math.min(Math.max(speech + 4, 61), Math.max(90, speech + 1));
    const cuts = storyCuts || timeScenes(script.scenes, speech, voice?.getChannelData(0), voice?.sampleRate);
    const film = { script, cuts, speech, duration, phone: cfg.phone || '', scale: Number(cfg.res) || 1, story, episode: story ? episode : 0 };
    const logo = localStorage.getItem('pvs-logo');
    if (logo) { film.logo = new Image(); film.logo.src = logo; await film.logo.decode(); }
    if (voice) { // mouth movement follows the loudness of the voice
      const data = voice.getChannelData(0), n = Math.floor(voice.sampleRate * 0.05);
      film.level = (t) => {
        const a = Math.floor(t * voice.sampleRate); let sum = 0;
        for (let i = a; i < a + n && i < data.length; i++) sum += Math.abs(data[i]);
        return Math.min(1, (sum / n) * 7);
      };
    }
    if (board) {
      film.board = true; film.duration = speech + 4;
      film.photos = await Promise.all([...$('real').files].slice(0, 2).map((f) => createImageBitmap(f)));
      // A script with no leaf line would never show the photo, so put it on the first line.
      if (film.photos.length && !script.scenes.some((s) => ['leaf', 'question', 'compare'].includes(s.board?.type))) script.scenes[0].board = { type: 'question', items: [script.title] };
    }
    else if (story) { film.lead = 0.8; film.duration = Math.max(61, speech + film.lead + 7); }
    if (announce) { film.announce = true; film.lead = 2; film.duration = speech + film.lead + 5; }
    await document.fonts.ready;
    const blob = await record(film, voice, audio);
    await navigator.storage?.persist?.();
    await tx('readwrite', (s) => s.put({ id: Date.now(), title: (story ? `भाग ${episode}: ` : '') + (script.title || topic), duration: film.duration, blob }));
    
    await showLibrary();
    if (story) { $('episode').value = episode + 1; $('episode').onchange(); }
    say('Done. Your video is in "My videos" below.' + picNote +
      (film.duration > 95 ? ' Note: it is longer than 90 s.' : '') +
      (/avc1\+mp4a|mp4a\+avc1/.test(await codecsOf(blob)) ? '' : ' चेतावनी: इस फोन के Chrome ने H.264/AAC MP4 नहीं बनाया, WhatsApp पर न चले तो Chrome अपडेट करें।'));
  } catch (e) {
    say('Failed: ' + e.message);
  } finally {
    lock?.release?.(); audio.close(); $('stage').hidden = true;
    busy = false; $('generate').disabled = $('demo').disabled = false;
  }
}
async function preview() {
  if (busy) return;
  const cfg = settings(), topic = $('topic').value.trim();
  const textKey = textKeyOf(cfg);
  if (!textKey) { $('settings').open = true; return say(cfg.provider === 'openai' ? 'Settings में OpenAI API key डालकर Save करें।' : 'Settings में Gemini API key डालकर Save करें।'); }
  if (!topic) return say('पहले ऊपर topic लिखें।');
  if ($('own').value.trim() && !confirm('बॉक्स में पहले से स्क्रिप्ट है। उसे हटाकर नई लिखें?')) return;
  busy = true; $('generate').disabled = $('demo').disabled = $('preview').disabled = true;
  try {
    say('स्क्रिप्ट लिखी जा रही है…');
    const mode = $('mode').value, story = mode === 'story' || mode === 'board';
    const script = mode === 'board' ? await writeBoard(topic, textKey, extras()) : story ? await writeStory(topic, textKey, Math.max(1, Number($('episode').value) || 1), extras()) : await writeScript(topic, textKey);
    addClosing(script, story, mode === 'board');
    $('own').value = toText(script, story);
    $('own').oninput();
    $('own').rows = 16;
    $('own').scrollIntoView({ behavior: 'smooth' });
    say('स्क्रिप्ट नीचे बॉक्स में है। पढ़ें, बदलें, फिर "Generate video" दबाएँ।');
  } catch (e) {
    say('Failed: ' + e.message);
  } finally {
    busy = false; $('generate').disabled = $('demo').disabled = $('preview').disabled = false;
  }
}
$('preview').onclick = preview;
$('autopic').onclick = async () => {
  if (busy) return;
  if ($('mode').value !== 'board') return say('यह "चित्रों वाली कहानी" में काम करता है। ऊपर वही तरीका चुनें।');
  if (!$('own').value.trim()) return say('पहले अपनी स्क्रिप्ट बॉक्स में लिखें।');
  busy = true; $('autopic').disabled = true;
  try {
    say('चित्र चुने जा रहे हैं…');
    const script = parseBoard($('own').value);
    await autoVisuals(script, textKeyOf(settings()));
    $('own').value = toText(script, true); $('own').oninput(); $('own').rows = 16;
    say('चित्र लग गए। बॉक्स में * वाली लाइनें देखें, चाहें तो बदलें, फिर "Generate video" दबाएँ।');
  } catch (e) { say('Failed: ' + e.message); } finally { busy = false; $('autopic').disabled = false; }
};
$('sample').onclick = () => {
  if ($('own').value.trim() && !confirm('बॉक्स में पहले से स्क्रिप्ट है। उसे हटाकर नमूना भरें?')) return;
  $('own').value = UREA_SAMPLE; $('own').oninput(); $('own').rows = 16;
  $('own').scrollIntoView({ behavior: 'smooth' });
};
$('generate').onclick = () => make(false);
$('demo').onclick = () => make(true);
showLibrary().catch((e) => say('Could not open the video library: ' + e.message));
navigator.serviceWorker?.register('sw.js');
