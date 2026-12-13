// Everyone who can speak in a story. Names of the optional characters can be changed on screen.
export const SPEAKERS = {
  ramu: { name: 'रामपाल', voice: 'Puck', farmer: true, tts: 'Ramu', role: 'a curious farmer aged 30-40 who describes his problem and asks questions' },
  kisan2: { name: 'सुरेश', voice: 'Fenrir', farmer: true, tts: 'Suresh', role: 'an older farmer and neighbour who shares what he has seen in his own field' },
  kisan3: { name: 'महेश', voice: 'Enceladus', farmer: true, tts: 'Mahesh', role: 'a young farmer who asks practical follow-up questions' },
  dukandar: { name: 'लोहान जी', voice: 'Charon', tts: 'Lohan', role: 'the friendly, honest agriculture shopkeeper' },
  expert: { name: 'कृषि विशेषज्ञ', voice: 'Orus', tts: 'Expert', role: 'the company representative and agriculture expert who explains the technical part carefully' },
};
export const ORDER = Object.keys(SPEAKERS);
export const castOf = (script) => ORDER.filter((id) => id === 'ramu' || id === 'dukandar' || script.scenes.some((s) => s.speaker === id));

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Returns {id, text} when a line starts with "name:", otherwise null.
export function speakerLine(line) {
  const names = {
    ramu: [SPEAKERS.ramu.name, 'रामू', 'किसान', 'rampal'],
    kisan2: [SPEAKERS.kisan2.name, 'किसान 2', 'किसान२'],
    kisan3: [SPEAKERS.kisan3.name, 'किसान 3', 'किसान३'],
    dukandar: ['लोहान जी', 'लोहान', 'दुकानदार', 'lohan ji', 'lohan'],
    expert: [SPEAKERS.expert.name, 'कृषि विशेषज्ञ', 'विशेषज्ञ', 'expert'],
  };
  for (const [id, list] of Object.entries(names)) {
    const m = new RegExp(`^(?:${list.filter(Boolean).map(esc).join('|')})\\s*[:：-]\\s*(.+)$`, 'i').exec(line);
    if (m) return { id, text: m[1] };
  }
  return null;
}
