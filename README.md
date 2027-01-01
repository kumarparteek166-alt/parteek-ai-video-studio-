# Parteek AI Video Studio

A phone-only web app (PWA). Type a topic, and it makes a vertical Hindi agriculture video.
Gemini writes the script and voice. Chrome on your phone draws and records the video.
There is no server, so there is nothing to host except these files.

## Put it online (GitHub Pages, from your phone)
1. Download the ZIP, open it in the Files app and tap Extract.
2. In Chrome, open github.com and sign in. Tap + > New repository.
   Name: parteek-ai-video-studio. Choose Public. Create.
   (The code has no API key in it, so public is safe.)
3. Tap "uploading an existing file" (or Add file > Upload files). Select ALL the extracted files. Commit changes.
4. In the repository: Settings > Pages. Source: Deploy from a branch. Branch: main, folder: / (root). Save.
5. Wait a few minutes. Your address is https://YOUR-USERNAME.github.io/parteek-ai-video-studio/

## Install on Android
Open that address in Chrome, tap the three dots, then "Add to Home screen" > Install.

## Add your Gemini key
1. Open aistudio.google.com/apikey, sign in and tap Create API key. Copy it.
2. In the app: Settings > paste the key > Save.
Never put the key in a GitHub file or send it in a chat.

## Sarvam AI voice (optional)
1. Sign up at dashboard.sarvam.ai and copy your API key.
2. In the app: Settings > आवाज़ किससे बने > Sarvam AI, paste the key, Save.
Gemini still writes the script. With your own script, no Gemini key is needed.
Sarvam charges per character; check current prices and free credit on sarvam.ai.

## Check it works
1. Tap "Test render without API key". Wait about one minute. A silent video should appear in My videos.
2. Type a topic and tap Generate video. Listen to it fully before posting and check the farming advice.

## Your own script and product
- Script box: a blank line starts a new scene. The first line of a scene is its heading. Lines starting with "-" are shown on screen.
  The other lines are spoken. About 150 words gives a 60 s video.
- Products: add up to 5, each with a name, up to 3 points and a photo. Each gets its own scene and is spoken aloud.
  Every product makes the video longer (about 8 s each).

## Check the script before making the video
Type a topic and tap "पहले स्क्रिप्ट दिखाएँ". Edit the text in the script box, then tap Generate video.
The box keeps the script, so clear it before using a new topic with Generate video directly.

## Festival greetings and offers
Choose "त्योहार शुभकामनाएँ / दुकान का ऑफ़र", type a heading and what Lohan ji should say. He walks out of the shop and says it.

## More characters
In the story and board modes you can add two more farmers and an agriculture expert. In your own script write their name before the line.
Gemini makes two voices per request, so extra characters mean extra voice requests.

## Board story (explainer)
A board above Rampal and Lohan ji shows leaves, weather and action steps. In your own script, a line starting with "*" changes the board:
`* सवाल ...`, `* पत्ती सफ़ेद दाने | रोग का नाम`, `* तुलना नीचे ... | ऊपर ...`, `* मौसम 18–20°C | कोहरा | देर से बुवाई`,
`* पौधा स्वस्थ | रोगी`, `* काम क्या करें | छोटी जानकारी`, `* बैज बात 1 | बात 2`. Add `शीर्षक: नाम | उपशीर्षक` on top.
If the title or line names wheat, paddy, sugarcane or maize, a long narrow leaf is drawn; stripes are used for rust.
Full-size pictures:
`* मुकाबला दुकानदार: पहले पानी > फिर यूरिया | पड़ोसी: पहले यूरिया > फिर पानी | सही 1`,
`* मिट्टी दाना|गैस|पानी|रेतीली | ऊपर की पट्टी | नीचे की बात`, `* गोले शीर्षक | NH₃ | अमोनिया गैस`,
`* ग्राफ शीर्षक | नाम=संख्या | नाम=संख्या` (only your own numbers), `* दिन शीर्षक | पहला पानी=20–25 दिन | नोट`, `* याद बात 1 | बात 2 | बात 3`,
`* खेत शीर्षक | बाएँ पौधे का नाम | दाएँ पौधे का नाम`, `* क्लोज़ शीर्षक | गेहूं का नाम | खरपतवार का नाम | नोट`, `* अणु शीर्षक | बड़ा गोला | छोटा गोला | नोट`,
`* पीलापन नोक|नसें | शीर्षक | नोट`, `* धान शीर्षक | नोट`,
`* कल्ले शीर्षक | संख्या | नोट`, `* जाँच शीर्षक | कुल | मरे | नोट`, `* समयरेखा शीर्षक | बुवाई=बात | पहला पानी=बात | नोट`, `* वजहें शीर्षक | वजह 1 | वजह 2 | वजह 3`,
`* तत्व शीर्षक | C=कार्बन=1 | N=नाइट्रोजन=2 | …`, `* बाल्टी शीर्षक | N | P | K | Zn | कम: Zn`, `* लक्षण नाम | चिह्न | नीचे, पुराना (या ऊपर, नया / बीच का) | पीला>नोकपीला | लक्षण | !लाल चेतावनी` (पत्ते के लक्षण का कार्ड, नीचे तत्वों की पट्टी), `* चलते शीर्षक | सभी (या कमी / बंद) | टिप्पणी`, `* शक शीर्षक | नीचे से पीला=नाइट्रोजन | ऊपर से पीला=सल्फर`, `* पहचान शीर्षक | उप-शीर्षक | सल्फर=हल्का | लोहा=नसें | …` (पत्ते के दृश्य: पीला, गहरा, बैंगनी, किनारे, नसें, हल्का, सफ़ेद, मुड़ी, नोक, सफेदनोक, नोकपीला, ज़ंग, झाड़ी, धब्बे, धारी, गोभी, पतली), `* जड़ शीर्षक | प्रश्न | टिप्पणी`, `* रतुआ शीर्षक | हाथ का लेबल | टिप्पणी`, `* घटे शीर्षक | पंक्ति`, `* दोजाँच शीर्षक | जाँच 1 | जाँच 2 | बैनर | उप-पंक्ति`, `* बारी प्रश्न | ऊपर? | नीचे?`, `* रुको शीर्षक | उप-पंक्ति | बैग: यूरिया | लाल चिंता-पंक्ति`, `* बुलबुला पंक्ति | दूसरी पंक्ति`, `* चित्र तस्वीर का अंग्रेज़ी वर्णन | हिंदी कैप्शन` (AI से बनी तस्वीर; Settings में OpenAI या Gemini की key और "AI तस्वीरें" चालू हों)। Settings में "स्क्रिप्ट कौन लिखे" से Gemini या OpenAI चुन सकते हैं। OpenAI की key platform.openai.com से, ChatGPT Plus से अलग,
`* टंकी शीर्षक | पहला | दूसरा | …` (भरने का क्रम; पहली चीज़ `गाँठें` हो तो गाँठें दिखती हैं), `* बोतलें शीर्षक | परत | गाँठें | तली में बैठा`.
The "चित्र अपने-आप लगाएँ" button (or just pressing Generate with your own script that has no `*` lines) picks the pictures for you.
The "नमूना स्क्रिप्ट" button in the app fills in a ready example.
You can pick up to two real photos; they replace the drawn leaves. Use your own photos or ones you have permission to use.

## Story series and logo
- Choose the story mode. Rampal (farmer) is drawn in his field, walks to the shop and asks Lohan ji (shopkeeper).
  Both are full-body 2D characters drawn by cast.js, based on character-reference.png.
- With your own story, Rampal's first line is spoken in the field and on the way. His second line is the question in the shop.
- Your own story: start every line with "रामपाल:" or "लोहान जी:".
- Add your shop logo in Settings. It is remembered on this phone.

## Sharing
Videos are rewritten as ordinary MP4 (mp4fix.js) so WhatsApp, YouTube and Instagram see the full length.
Videos made earlier are repaired when you tap Share or Download again.

## Good to know
- Recording takes as long as the video (60-90 s). Keep the app open and the screen on.
- Videos are stored only on this phone. Clearing Chrome's site data deletes them, so use Download or Share
  (for example, Share > Drive) to keep a copy.
- Gemini's free tier has daily limits, especially for voice. Error 429 means the limit was reached.
- The key is stored in this phone's browser. Other sites you publish under the same username.github.io
  address could read it, so only publish code you trust there. Set a spending limit if billing is on.

## Files
index.html (screen), app.js (recording, library), engine.js (animation), gemini.js (script and voice), sarvam.js (Sarvam voice),
sw.js + manifest.webmanifest + icons (installable app).

### `* एनिमेशन` (scripted science animation)
`* एनिमेशन शीर्षक | कण N P K | पानी | सोखें | ज़ूम जड़ | चढ़ें | पत्ते नई पीली | ज़ूम पत्ता | तीर तना छोटा हिंदी लेबल`
A cut-away plant (soil, roots, stem, leaves). Each item after the title is a stage (~2.4 s) and keeps its effect: कण (elements in soil), पानी, पीएच 6.5, सोखें, चढ़ें, बंद, पत्ते पीले / नई पीली, ज़ूम जड़|तना|पत्ता (magnifier), तीर जड़|तना|पत्ता label. The AI writer picks it for "how nutrients reach the plant" stories.
