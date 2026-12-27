// People of Maharashtra: a gallery of lives. Pick one and their life plays as a short film made of living scenes.
import { tie, el, both, head, mrNum } from './ui.js';
import { shot, yearOf } from './filmset.js';
const $ = (i) => document.getElementById(i), DIR = 'packs/people/';
const ERA = { saints: ['संत', 'Saints and poets of the people'], 'makers-of-swarajya': ['स्वराज्याचे शिल्पकार', 'Makers of swarajya'], reformers: ['समाजसुधारक', 'Reformers'], freedom: ['स्वातंत्र्याची लढाई', 'The struggle for freedom'], letters: ['साहित्य आणि विचार', 'Letters and ideas'], 'stage-and-song': ['रंगभूमी, चित्रपट, संगीत', 'Stage, cinema and song'], science: ['विज्ञान', 'Science'], sport: ['खेळ', 'Sport'], service: ['सेवा', 'Service'] };
const WOMEN = new Set('janabai bahinabai jijabai tarabai ahilyabai lakshmibai savitribai fatima tarabai-shinde ramabai anandi lata sindhutai smita-patil ramabai-ranade irawati durga-khote'.split(' '));
const MON = { January: 'जानेवारी', February: 'फेब्रुवारी', March: 'मार्च', April: 'एप्रिल', May: 'मे', June: 'जून', July: 'जुलै', August: 'ऑगस्ट', September: 'सप्टेंबर', October: 'ऑक्टोबर', November: 'नोव्हेंबर', December: 'डिसेंबर' };
const digits = (s) => s.replace(/\d+/g, (n) => mrNum(+n)), yMr = (s) => (s === '?' ? 'माहीत नाही' : /th c\.$/.test(s) ? mrNum(parseInt(s)) + 'वे शतक' : digits(String(s).replace(/[A-Z][a-z]+/g, (m) => MON[m] || m).replace(/ to /g, ' ते ').replace(/^c\. /, 'सुमारे ').replace(/^after /, 'नंतर ').replace(/ or /g, ' किंवा '))), yEn = (s) => (s === '?' ? 'unknown' : String(s).replace(/th c\.$/, 'th century').replace(/^c\. /, 'about '));
const span = (p, f, now) => (p.died ? `${f(p.born)} ते ${f(p.died)}` : `जन्म ${f(p.born)}`), spanEn = (p) => (p.died ? `${yEn(p.born)} to ${yEn(p.died)}` : `born ${yEn(p.born)}`);
let data; const load = () => (data ||= fetch(DIR + 'people.json').then((r) => r.json()).then((d) => d.people));
const face = (p, c = '') => { const f = el('figure', 'face ' + c); if (p.img) { const i = new Image(); i.src = DIR + p.img.src; i.width = p.img.w; i.height = p.img.h; i.loading = 'lazy'; i.decoding = 'async'; i.alt = p.name.mr + ', ' + p.name.en; if (p.img.w < 300) { f.classList.add('small'); f.style.setProperty('--w', Math.round(p.img.w / 1.5) + 'px'); } /* never drawn larger than its detail allows */ f.append(i); } else { const s = el('span', 'noface', p.name.mr.replace(/^(संत|डॉ\.|छत्रपती|महाराणी|राणी|पंडिता|महात्मा)\s+/, '')); s.lang = 'mr'; f.append(s); } return f; };
export async function open(ui, app) {
  const all = await load(); ui.tab = 'who'; ui.open('महाराष्ट्राची माणसं', 'People of Maharashtra', (box) => {
    both({ mr: 'एखादं नाव निवडा. त्यांचं आयुष्य छोट्या चित्रपटासारखं उलगडेल.', en: 'Pick a name and that life unfolds as a short film.' }, box);
    const find = document.createElement('input'); find.type = 'search'; find.className = 'find'; find.placeholder = 'नाव शोधा. Find a name'; find.setAttribute('aria-label', 'नाव शोधा, find a name'); box.append(find); const G = [];
    for (const [id, [mr, en]] of Object.entries(ERA)) { const L = all.filter((p) => p.era === id); if (!L.length) continue; const h = head(mr, en), g = el('div', 'faces'); for (const p of L) { const b = el('button', 'who', face(p), el('b', '', p.name.mr), el('span', '', p.name.en), el('span', 'yr', span(p, yMr))); b.onclick = () => { ui.close(); play(p, ui, app); }; b.dataset.k = (p.name.mr + ' ' + p.name.en).toLowerCase(); g.append(b); } box.append(h, g); G.push([h, g]); }
    find.oninput = () => { const q = find.value.trim().toLowerCase(); for (const [h, g] of G) { let n = 0; for (const b of g.children) { b.hidden = !!q && !b.dataset.k.includes(q); if (!b.hidden) n++; } h.hidden = !n; } };
    both({ mr: 'ही यादी पूर्ण नाही. नवी नावं packs/people/people.json मध्ये जोडता येतात. जिथे मुक्त परवान्याचं चित्र सापडलं नाही, तिथे फक्त नाव आहे.', en: 'This list is not complete. New names can be added in packs/people/people.json. Where no freely licensed picture was found, only the name is shown.' }, box);
  });
}
export function about(p, ui, app) { ui.open(p.name.mr, p.name.en, (box) => {
  box.append(face(p, 'big')); if (p.img) { const a = el('a', '', p.img.credit); a.href = p.img.url; a.target = '_blank'; a.rel = 'noopener'; box.append(el('small', '', 'चित्र. Picture: ', a)); } else both({ mr: 'मुक्त परवान्याचं चित्र सापडलं नाही.', en: 'No freely licensed picture was found.' }, box); if (p.note) both(p.note, box);
  box.append(el('p', '', span(p, yMr) + '. ' + p.place.mr), el('p', 'en', spanEn(p) + '. ' + p.place.en)); both(p.deed, box); const b = el('button', 'big go', 'जीवनपट पाहा. Play the film'); b.onclick = () => { ui.close(); play(p, ui, app); }; box.append(b);
  box.append(head('आयुष्य', 'The life')); for (const f of p.film) { box.append(el('p', 'yr', yMr(f.y) + ', ' + yEn(f.y))); both(f, box); }
  both({ mr: 'चित्रपटातली दृश्यं त्या काळच्या जागांसारखी मांडली आहेत. त्यातली माणसं म्हणजे ही व्यक्ती नव्हे.', en: 'The scenes are staged to look like places of that time. The figures in them do not depict this person.' }, box); box.append(head('स्रोत', 'Sources')); ui.links(box, p.sources);
}); }
// the film: portrait, then one living scene for each turn in the life
export async function play(p, ui, app) {
  const { S } = app, wait = (ms) => new Promise((r) => setTimeout(r, ms)), card = $('reel') || document.body.appendChild(el('div')); card.id = 'reel'; let i = -1, dead = false, timer, turn = 0, T0 = 0, E0 = null, paused = false; const ready = {};
  const prep = (n) => (n < p.film.length && !ready[n] ? (ready[n] = app.prep(shot(p, n, WOMEN.has(p.id)))) : ready[n]);
  const show = (cls, ...k) => { card.className = cls; card.replaceChildren(...k); };
  const reel = {
    p, about: () => about(p, ui, app), stop() { dead = true; clearTimeout(timer); card.remove(); document.body.classList.remove('film'); for (const k in ready) if (+k !== i) ready[k]?.then?.((s) => s !== app.stage && s.dispose()).catch(() => {}); ui.reel = null; },
    async step(d) { const n = i + d, me = ++turn; if (dead || n < 0) return; clearTimeout(timer); if (n >= p.film.length) return end(); const f = p.film[n]; try { const next = prep(n); const st = await app.cut(shot(p, n, WOMEN.has(p.id)), next); if (dead || me !== turn) return; ready[n] = null; delete ready[n]; i = n; E0 = { ...st.eye }; T0 = performance.now(); } catch (e) { console.error(e); if (dead || me !== turn) return; i = n; }
      show(n ? 'mini' : 'mini', face(p), el('b', '', p.name.mr), el('span', 'yr', yMr(f.y))); $('when').textContent = p.name.mr; $('where').textContent = p.name.en + ', ' + yEn(f.y) + '.'; say(f); const last = n === p.film.length - 1; $('capPrev').style.visibility = n ? '' : 'hidden'; $('capNext').style.visibility = ''; timer = setTimeout(() => reel.step(1), 5200 + f.en.length * 52); if (!last) setTimeout(() => !dead && prep(n + 1), 900); },
  };
  const say = (f) => { $('capMr').textContent = tie(f.mr); $('capEn').textContent = tie(f.en); };
  const end = () => { clearTimeout(timer); i = p.film.length; const a = el('button', 'big', 'पुन्हा पाहा. Play again'), b = el('button', 'big', 'दुसरं आयुष्य. Another life'); a.onclick = () => { i = -1; title(); }; b.onclick = () => { app.leave(); open(ui, app); }; show('title', face(p, 'big'), el('div', '', el('h2', '', p.name.mr), el('p', '', p.name.en), el('p', 'yr', span(p, yMr)), el('div', 'acts', a, b))); say(p.deed); $('capNext').style.visibility = 'hidden'; };
  const title = async () => { const me = ++turn; show('title', face(p, 'big'), el('div', '', el('h2', '', p.name.mr), el('p', '', p.name.en), el('p', 'yr', span(p, yMr)), el('p', 'yr', spanEn(p)))); say(p.deed); $('capPrev').style.visibility = 'hidden'; $('capNext').style.visibility = ''; prep(0); if (!app.stage || i < 0) app.dim(1); await wait(5200); if (!dead && me === turn) reel.step(1); };
  ui.stop(); ui.reel = reel; $('cap').hidden = false; document.body.classList.add('living', 'film'); $('when').textContent = p.name.mr; $('where').textContent = p.name.en + '.'; await app.away(p); if (dead) return;
  // the camera is never quite still
  const drift = (now) => { if (dead) return; if (E0 && !app.calm && i >= 0 && i < p.film.length && app.stage) { const t = (now - T0) / 1000, k = Math.min(1, t / 13), e = k * k * (3 - 2 * k), s = i % 2 ? -1 : 1, r = 1.1 * e, a = E0.yaw + s * .14 * (e - .5), x = E0.x - Math.sin(E0.yaw) * r + Math.cos(E0.yaw) * s * .5 * (e - .5), z = E0.z - Math.cos(E0.yaw) * r - Math.sin(E0.yaw) * s * .5 * (e - .5); if (!reel.free) { S.yaw = a; if (!app.stage.blocked(x, z)) { S.x = x; S.z = z; } } } requestAnimationFrame(drift); }; requestAnimationFrame(drift);
  title();
}
