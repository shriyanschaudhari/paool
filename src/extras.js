// What the "More" list offers.
import { el, both, head } from './ui.js';
export default (ui, app) => [
  { mr: 'वेळ', en: 'Time of day: dawn, midday, night', go: async () => (await import('./daytime.js')).pick(ui, app) },
  { mr: 'आपण कोण?', en: 'Who are we? Maharashtra and its people', go: async () => (await import('./dharma.js')).open(ui, app) },
  { mr: 'एकच उंबरठा', en: 'One doorstep through every age', go: async () => (await import('./evidence.js')).doorstep(ui, app) },
  { mr: 'काळाचं भिंग', en: 'Time lens: see another year on the map', go: async () => (await import('./evidence.js')).lens(ui, app) },
  { mr: 'कशावरून?', en: 'How do we know? Evidence and the growth experiment', go: async () => (await import('./evidence.js')).evidence(ui, app) },
  { mr: 'कसं फिरायचं?', en: 'How to get about: mouse, touch and keys', go: () => keys(ui) },
  { mr: 'आवाज', en: 'Sound', go: () => sound(ui, app) },
  { mr: 'दर्जा', en: 'Detail level', go: () => { document.getElementById('set').hidden = !document.getElementById('set').hidden; ui.close(); } },
];
const TAPS = [['एक बोट. Tap', 'जमिनीवर: तिथे चालत जा. माणसावर: बोला.', 'On the ground: walk there. On a person: talk.'], ['सरकवा. Drag', 'आजूबाजूला बघा; वरून पाहताना पुढे-मागे सरका.', 'Look round; from the air, glide over the land.'], ['दोन बोटं. Pinch', 'जवळ या किंवा दूर जा.', 'Come closer or go higher.'], ['डावा गोल. Round pad', 'चाला. जितका लांब ओढाल तितकं जलद.', 'Walk. Push further to go faster.'], ['दोनदा. Double-tap', 'वरून पाहताना: तिथे उतरा.', 'From the air: land there.']], phone = matchMedia('(pointer:coarse)').matches;
const KEYS = phone ? TAPS : [['क्लिक. Click', 'जमिनीवर: तिथे चालत जा. माणसावर: बोला.', 'On the ground: walk there. On a person: talk.'], ['ओढा. Drag', 'आजूबाजूला बघा; वरून पाहताना पुढे-मागे सरका.', 'Look round; from the air, glide over the land.'], ['चाक. Scroll', 'जवळ या किंवा दूर जा.', 'Come closer or go higher.'], ['W A S D, ↑ ↓', 'चाला. Shift धरून धावा.', 'Walk. Hold Shift to run.'], ['Q E, ← →', 'वळा.', 'Turn.'], ['E', 'जवळच्या माणसाशी बोला.', 'Talk to the person beside you.'], ['1 – 4', 'बोलताना: उत्तर निवडा. Space ने पुढे जा.', 'While talking: pick your reply. Space skips ahead.'], ['1  2  3', 'पायी, पक्षी-नजर, नकाशा.', 'On foot, bird’s-eye, map.'], ['[  ]', 'आधीचा किंवा नंतरचा काळ.', 'Earlier or later age.'], ['F', 'माउसने मोकळं बघा. Esc ने कर्सर परत.', 'Free look with the mouse. Esc brings the cursor back.'], ['Esc', 'यादी बंद करा किंवा घटनेतून बाहेर पडा.', 'Close a list, or leave an event.']];
function keys(ui) { ui.open('कसं फिरायचं?', 'Getting about', (box) => { const g = el('div', 'keys'); for (const [k, mr, en] of KEYS) g.append(el('kbd', '', k), both({ mr, en })); if (phone) return box.append(g, both({ mr: 'फोन आडवा धरला की पुणे जास्त मोठं दिसतं. तो वळत नसेल तर फोनचं ‘रोटेशन लॉक’ बंद करा.', en: 'Held sideways, the phone shows more of Pune. If the picture does not turn, switch off the phone’s rotation lock.' })); box.append(g, both({ mr: 'फोनवर: एका बोटाने बघा, दोन बोटांनी जवळ-दूर करा, डावीकडच्या गोलाने चाला.', en: 'On a phone: one finger looks, two fingers zoom, the round pad on the left walks.' })); }); }
function sound(ui, app) {
  ui.open('आवाज', 'Sound', (box) => {
    both({ mr: 'हेडफोन लावा. कावळा कुठे ओरडतोय, घंटा कुठे वाजते, हे दिशेनुसार ऐकू येईल.', en: 'Wear headphones. You will hear which side the crow, the bell or the cannon is on.' }, box);
    const l = el('label', 'vol', 'आवाजाची पातळी. Volume'), r = document.createElement('input'); r.type = 'range'; r.min = 0; r.max = 1; r.step = .05; r.value = app.snd.vol; r.oninput = () => { app.snd.start(); app.snd.set(+r.value); }; l.append(r); box.append(l);
    const b = el('button', 'big', app.snd.vol ? 'आवाज बंद करा. Mute' : 'आवाज सुरू करा. Unmute'); b.onclick = () => { app.snd.start(); app.snd.set(app.snd.vol ? 0 : .75); sound(ui, app); }; box.append(b);
    both({ mr: 'माणसांचे मराठी बोल संगणकाने तयार केलेल्या आवाजात आहेत. कुठल्याही खऱ्या व्यक्तीचा आवाज वापरलेला नाही. बाकीचे सगळे आवाज इथेच, ब्राउझरमध्ये तयार होतात.', en: 'The Marathi you hear is spoken by computer-made voices. No real person’s voice is copied. Every other sound is made here in your browser.' }, box);
  });
}
