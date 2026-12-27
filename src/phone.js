// Phones: a word about turning the phone on its side, a full-screen start where the browser allows one, and a way back if the
// phone runs out of memory.
import { saveLevel } from './quality.js';
const $ = (i) => document.getElementById(i), up = matchMedia('(orientation:portrait)'), KEY = 'paool.turn';
export const touch = matchMedia('(pointer:coarse)').matches;
const seen = () => { try { return sessionStorage.getItem(KEY); } catch { return null; } }, keep = () => { try { sessionStorage.setItem(KEY, 1); } catch {} };
const p = (lang, t) => { const e = document.createElement('p'); e.lang = lang; e.textContent = t; return e; };

export function turn() {
  if (!touch || Math.min(screen.width, screen.height) > 600 || seen()) return; const box = document.createElement('section'); box.id = 'turn'; box.setAttribute('aria-label', 'फोन आडवा धरा. Turn your phone sideways');
  box.innerHTML = '<svg viewBox="0 0 58 58" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.6"><rect x="17" y="6" width="24" height="46" rx="4.5"/><path d="M26 11h6" stroke-linecap="round"/><path d="M21 43l5-9 4 5 3-4 4 8z" fill="currentColor" stroke="none"/></g></svg>';
  const t = document.createElement('div'); const a = p('mr', 'फोन आडवा धरा'), b = p('en', 'Turn your phone sideways'), more = (e, w) => { const i = document.createElement('span'); i.textContent = w; e.append(i); }; more(a, ', पुणे जास्त मोठं दिसेल.'); more(b, ' to see more of Pune.'); t.append(a, b); const x = document.createElement('button'); x.className = 'x'; x.textContent = '×'; x.setAttribute('aria-label', 'बंद. Close, keep it upright'); box.append(t, x);
  const done = () => { keep(); box.remove(); up.removeEventListener('change', turned); }, turned = () => { if (!up.matches) done(); }; x.onclick = done; up.addEventListener('change', turned);
  // Android can fill the screen and turn the picture itself; an iPhone cannot, so there the words are enough
  const root = document.documentElement; if (root.requestFullscreen && document.fullscreenEnabled && screen.orientation?.lock) { const b = document.createElement('button'); b.className = 'go'; b.textContent = 'पूर्ण पडदा, आडवा. Full screen, sideways'; b.onclick = async () => { try { await root.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); done(); } catch { b.remove(); } }; box.append(b); }
  if (!up.matches) { up.addEventListener('change', () => up.matches && !seen() && $('hud').append(box), { once: true }); return; }
  ($('gate').hidden || $('gate').classList.contains('out') ? $('hud') : $('gGo')).append(box);
  // still upright once you are in the street: leave it there a while, then let it go
  const o = new MutationObserver(() => { if (!$('gate').classList.contains('out')) return; o.disconnect(); if (box.isConnected) { $('hud').append(box); setTimeout(() => box.isConnected && done(), 14000); } }); o.observe($('gate'), { attributes: true, attributeFilter: ['class'] });
}

// the card can be taken away by the phone when memory is short: say so plainly and come back lighter
export function guard(canvas, level) {
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (level !== 'low') saveLevel(level === 'medium' ? 'low' : 'medium'); const d = document.createElement('div'); d.id = 'lost'; d.setAttribute('role', 'alert'); d.style.cssText = 'position:fixed;inset:0;z-index:9;background:var(--paper);display:grid;place-content:center;gap:12px;padding:24px;text-align:center'; const b = document.createElement('button'); b.className = 'big'; b.textContent = 'पुन्हा सुरू करा. Start again'; b.onclick = () => location.reload(); d.append(p('mr', 'फोनची मेमरी कमी पडली. कमी तपशिलात पुन्हा सुरू करता येईल.'), p('en', 'The device ran short of memory. It can start again with less detail.'), b); document.body.append(d); });
}
