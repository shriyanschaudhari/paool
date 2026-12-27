// Talking with the people you meet. Look at someone within a few steps and a small word appears beside them; press it and
// they stop, turn to you and speak first. You answer in your own words, chosen from a few, and what you say changes what they
// say next, how they take you, and how they greet you when you come back. Walk off, or say goodbye, and they go on with their day.
// The conversations are in packs/<place>/talk.json: each person has nodes; a node is one thing they say and the replies you can give.
// Nobody in it is a famous person: famous people in a scene are left to their work.
import { DIR } from '../packs/index.js';
import { el, caption } from './ui.js';
const $ = (i) => document.getElementById(i), near0 = 5, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const voiceOf = (w) => (/^girl/.test(w) ? 'c' : /^boy/.test(w) ? 'b' : /^woman/.test(w) ? (/Old/.test(w) ? 'g' : 'f') : /Old/.test(w) ? 'o' : 'm'), WHITE = /#(d6a586|cf9a78|b98768)/i, HATS = /shako|sola|helmet/;
export const british = (o = {}) => WHITE.test(o.skin) && HATS.test(o.head);
const BAND = (y) => (y < -600 ? 'copper' : y < 1000 ? 'prakrit' : y < 1600 ? 'yadava' : y < 1819 ? 'maratha' : y < 1948 ? 'raj' : 'now');

const ELSE = { m: 'o', o: 'm', f: 'g', g: 'f', b: 'c', c: 'b' }, pick = (L, v) => L?.find((q) => q.v === v) || L?.find((q) => q.v === ELSE[v]) || null;
export class Talk {
  constructor(ui, app) {
    Object.assign(this, { ui, app, a: null, near: null, over: null, n: 0, met: new WeakMap(), mem: new WeakMap(), none: new WeakSet(), used: new Map(), back: [], calm: app.calm });
    this.data = fetch(DIR + 'talk.json').then((r) => r.json()).then((d) => (this.D = d)).catch((e) => console.warn('talk.json', e));
    const key = el('kbd', '', 'E'); key.setAttribute('aria-hidden', true); this.hint = el('button', '', el('b', '', 'बोला', el('span', '', 'Talk')), key); this.hint.id = 'hail'; this.hint.hidden = true; this.hint.onclick = () => this.hail();
    const box = (this.box = el('section')); box.id = 'talk'; box.hidden = true; box.setAttribute('aria-labelledby', 'tkWho'); const h = el('h2'); h.id = 'tkWho'; const out = el('button', '', 'निघतो', el('span', '', 'Leave')); out.id = 'tkOut'; out.onclick = () => this.end('bye'); this.mr = el('p'); this.en = el('p'); this.mr.id = 'tkMr'; this.en.id = 'tkEn'; const tx = el('div', '', this.mr, this.en); tx.id = 'tkTx'; tx.setAttribute('aria-live', 'polite'); tx.onclick = () => this.skip(); this.tx = tx; this.list = el('div'); this.list.id = 'tkQ'; const fold = (this.fold = el('div', '', this.list)); fold.id = 'tkF'; box.append(el('div', 'tkH', h, out), tx, fold); $('hud').append(this.hint, box);
    new ResizeObserver(() => { document.body.style.setProperty('--tk', box.offsetHeight + 'px'); if (this.a) this.look = Math.max(this.look || 0, 1.6); /* the box has grown: bring the face clear of it */ }).observe(box);
    // before anything else on the page hears the key
    addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || e.target.closest?.('input,textarea,select')) return; const eat = () => { e.preventDefault(); e.stopImmediatePropagation(); }; if (this.a) { if (e.key === 'Escape') { eat(); this.end('bye'); } else if (/^(Digit|Numpad)[1-9]$/.test(e.code)) { eat(); this.ask(+e.code.at(-1) - 1); } else if (this.hush && (e.code === 'Space' || e.key === 'Enter') && !e.target.closest?.('#tkOut')) { eat(); this.skip(); } } else if (e.code === 'KeyE' && this.near && !this.hint.hidden) { eat(); this.hail(); } }, true);
  }
  get folk() { const { stage, crowd } = this.app; return (stage ? stage.troupe?.all : crowd?.folk) || []; }
  can() { const { S } = this.app; return !!this.D && !S.busy && !S.fly && S.dist < 3 && S.goal < 3 && $('panel').hidden && !this.ui.reel && !document.body.classList.contains('film') && $('gate').classList.contains('out'); }
  // who this person is: the same one every time you come back to them
  entry(a) {
    { const p = this.met.get(a); if (p && (this.app.stage || this.due(p))) return p; } const { stage, crowd, S, ERAS, ev } = this.app, K = (stage ? stage.troupe.kinds : crowd.kinds)[a.k]; if (!K || a.car || a.off) return null; const o = K.o || {}, v = voiceOf(K.who), white = british(o); let p = null;
    if (stage) {
      const E = this.D.events[ev?.id], y = ev?.year ?? 1700; if (a.says && E) p = [].concat(E).find((q) => q.by === a.says) || null; if (!p) { if (a.key && !a.says) return null; p = pick(y < -3000 ? this.D.ages.stone : this.D.bands[white ? 'english' : BAND(y)], white ? 'm' : v); }
    } else {
      const all = (this.D.ages[ERAS[S.era].id] || []).filter((q) => this.due(q)), fits = (fig, loose) => (q) => (white ? q.lang === 'en' : q.lang !== 'en') && q.v === v && (!fig || !q.fig || q.fig.split(',').includes(K.who)) && Object.entries(q.need || {}).every(([k, w]) => loose && k === 'head' || (k === 'sit' ? /sit/.test(a.pose || '') === !!w : w.split(',').includes(String(o[k] || '')))); let L = all.filter(fits(1)); if (!L.length) L = all.filter(fits(0)); if (!L.length) L = all.filter(fits(1, 1)); if (!L.length) L = all.filter(fits(0, 1)); const worth = (q) => Object.keys(q.need || {}).length * 6 + Object.entries(q.like || {}).reduce((s, [k, w]) => s + (k === 'sit' ? /sit/.test(a.pose || '') === !!w : w.split(',').includes(String(o[k] || ''))) * 2, 0) - (this.used.get(q.id) || 0) * 7 + ((a.seed * 97 + q.id.length * .37) % 1);
      p = L.sort((x, y) => worth(y) - worth(x))[0] || (S.era > 0 ? pick(this.D.bands[white ? 'english' : BAND(ERAS[S.era].year)], white ? 'm' : v) : null); if (p) this.used.set(p.id, (this.used.get(p.id) || 0) + 1);
    }
    if (p) this.met.set(a, p); else if (stage) this.none.add(a); return p;
  }
  // some things are only said at their own hour: nobody waits at the door for a child from school at night
  due(p) { const h = this.app.S.hour; return !p.hrs || (h >= p.hrs[0] && h <= p.hrs[1]); }
  // would anyone answer? asked often, so it settles nothing
  open(a) { if (a.x == null || a.car || a.off || this.none.has(a)) return false; const { stage } = this.app; return !(stage && a.key && !a.says); }
  sits(a) { return /sit|ride|mount|pedal/.test(this.app.stage ? a.clip || '' : a.pose || ''); }
  pick() {
    if (this.a || this.wait || !this.can()) return (this.near = null); const { S } = this.app, sx = -Math.sin(S.yaw), sz = -Math.cos(S.yaw), wide = innerWidth < innerHeight ? .93 : .955; let best = 1e9, a = null;
    for (const q of this.folk) { if (!this.open(q)) continue; const dx = q.x - S.x, dz = q.z - S.z, d = Math.hypot(dx, dz); if (d > near0 || d < .4) continue; const c = (dx * sx + dz * sz) / d, on = q === this.over; if (c < (q === this.near ? wide - .04 : wide) && !on) continue; const s = Math.acos(clamp(c, -1, 1)) * 5 + d * .22 - (q === this.near ? .5 : 0) - (on ? 3 : 0) - (q.says ? .35 : 0); if (s < best && ![.35, .6, .85].some((t) => this.h.shut(S.x + dx * t, S.z + dz * t))) { best = s; a = q; } } this.near = a;
  }
  // once a frame, after the camera has moved
  frame(h) {
    this.h = h; const now = performance.now(), dt = Math.min(.05, (now - (this.t0 || now)) / 1000), { S, cam } = this.app; this.t0 = now; if (++this.n % 6 === 0) this.pick(); { const w = this.a || this.wait || null; if (this.app.crowd) this.app.crowd.with = this.app.stage ? null : w; if (this.app.stage?.troupe) this.app.stage.troupe.with = w; }
    if (this.wait) { if (S.walk?.a === this.wait || now - this.waitAt < 120) this.hold(this.wait, dt); else if (!this.a) this.free(); }
    if (this.a) { const a = this.a, d = Math.hypot(a.x - S.x, a.z - S.z); if (S.busy || S.dist > 4 || this.stage !== this.app.stage || !this.folk.includes(a)) this.end('cut'); else if (d > 4.6) this.end('bye'); else { this.hold(a, dt); this.gaze(a, d, dt); } }
    this.back = this.back.filter((b) => { const e = wrap(b.ry - b.a.ry); b.a.ry += e * Math.min(1, dt * 2.2); return Math.abs(e) > .02 && b.a !== this.a; });
    const a = this.near, H = this.hint; if (!a || this.a || !this.can()) { if (!H.hidden) H.hidden = true; this.at = null; return; }
    const v = this.v3 ||= cam.position.clone(), y = h.base(a) + (this.sits(a) ? .78 : 1.36), dx = a.x - S.x, dz = a.z - S.z, d = Math.hypot(dx, dz) || 1; v.set(a.x - dz / d * .36, y, a.z + dx / d * .36).project(cam); if (v.z > 1) { H.hidden = true; return; } if (this.n % 20 === 0 || !this.lim) { const g = $('note'), o = +g.style.opacity ? g.getBoundingClientRect().top : innerHeight, q = $('rail')?.getBoundingClientRect(); this.lim = [q?.width && innerWidth < 900 ? q.left - 132 : innerWidth - 128, Math.min(innerHeight - 190, o - 54)]; } /* clear of the note and the zoom rail */ const X = clamp((v.x + 1) / 2 * innerWidth, 8, this.lim[0]), Y = clamp((1 - v.y) / 2 * innerHeight, 84, Math.max(84, this.lim[1])); if (!this.at || this.at.a !== a) this.at = { a, X, Y }; const k = Math.min(1, dt * 12); this.at.X += (X - this.at.X) * k; this.at.Y += (Y - this.at.Y) * k; H.style.transform = `translate(${this.at.X.toFixed(1)}px,${this.at.Y.toFixed(1)}px)`; H.hidden = false;
  }
  // they stand still and turn; someone seated only looks round
  hold(a, dt) {
    const { S, stage } = this.app; if (this.held !== a) { this.held = a; this.was = { ry: a.ry || 0, v: a.v, clip: a.clip, look: a.look }; this.ry = a.ry || 0; this.w = 0; } const sit = this.sits(a), to = Math.atan2(S.x - a.x, S.z - a.z), want = sit ? this.was.ry + clamp(wrap(to - this.was.ry), -.55, .55) : to, e = wrap(want - this.ry); this.w += (e * 16 - this.w * 8) * dt; this.ry += this.w * dt; a.ry = this.ry;
    if (stage) { if (a.line) { a.v = 0; a.go = 0; a.r0 = this.ry; } else if (/^(idle|talk)$/.test(this.was.clip || 'idle')) a.clip = this.speaking ? 'talk' : 'idle'; } else { a.still = 2; a.wait = 9; if (a.l < 0) a.look = !sit && this.speaking; }
  }
  free() { const a = this.held; this.held = this.wait = null; if (!a) return; const { v, clip, look, ry } = this.was; if (a.line) a.v = v; if (a.l == null || a.line) a.clip = clip; if (a.l < 0) a.look = look; if (!a.line && !(a.l >= 0)) this.back.push({ a, ry }); }
  // the eye turns gently to their face, and leaves room for the words below
  gaze(a, d, dt) { const { S, cam } = this.app; if (this.look <= 0 || (S.mine || 0) > this.since) return; this.look -= dt; /* too close to see the face whole: step back, if there is room behind */ const room = innerWidth < innerHeight ? 1.45 : 1.3; if (d < room) { const bx = (S.x - a.x) / Math.max(d, .05), bz = (S.z - a.z) / Math.max(d, .05), k = Math.min(room - d, this.calm ? 9 : dt * 1.5); if (!this.h.shut(S.x + bx * (k + .35), S.z + bz * (k + .35))) { S.x += bx * k; S.z += bz * k; d += k; } } const head = this.h.base(a) + (this.sits(a) ? .84 : 1.56), eye = cam.position.y, f = innerHeight < 520 && innerWidth > innerHeight ? .36 : clamp(.5 * (1 - this.box.offsetHeight / innerHeight) + .02, .26, .42), side = innerHeight < 520 && innerWidth > innerHeight, to = Math.atan2(-(a.x - S.x), -(a.z - S.z)) - (side ? Math.atan(.5 * Math.tan(cam.fov * Math.PI / 360) * cam.aspect) : 0), ty = clamp(Math.atan2(eye - head, d) + Math.atan((.5 - f) * 2 * Math.tan(cam.fov * Math.PI / 360)), -.5, .8), ey = wrap(to - S.yaw), et = ty - S.tilt; if (this.calm) { S.yaw += ey; S.tilt += et; this.look = 0; return; } this.vy += (ey * 13 - this.vy * 7.2) * dt; this.vt += (et * 13 - this.vt * 7.2) * dt; S.yaw += this.vy * dt; S.tilt += this.vt * dt; }
  hail(a = this.near) { if (!a || !this.can()) return; this.wait = a; this.waitAt = performance.now(); this.near = null; this.hint.hidden = true; this.h.meet(a); }
  start(a) {
    if (this.a === a) return true; if (!this.can() || !this.open(a)) return false; const p = this.entry(a); if (!p) return false; if (this.a) this.end('cut'); const { S } = this.app; if (this.held && this.held !== a) this.free(); this.wait = null; Object.assign(this, { a, p, stage: this.app.stage, look: 3.2, vy: 0, vt: 0, since: performance.now() }); S.walk = S.glide = S.face = null; clearTimeout(this.ui.t); this.app.hush(); $('note').style.opacity = 0; this.near = null; this.hint.hidden = true;
    let m = this.mem.get(a); if (!m) this.mem.set(a, (m = { n: 0, set: new Set(), been: new Set(), cross: false })); this.m = m; const at = !m.n ? p.hi : (m.cross ? p.againRude : p.again) || this.back2(p, m); m.n++; m.cross = false;
    $('tkWho').replaceChildren(p.who.mr, el('span', '', p.who.en)); this.box.hidden = false; document.body.classList.add('talking'); this.go(at); return true;
  }
  // they know you again: a look and no words, then what you have not asked them yet
  back2(p, m) { const R = p.nodes[p.hi].r || [], r = R.filter((q) => !m.been.has(q.to)); return { mood: m.cross ? 'curt' : null, say: m.cross ? { lang: 'none', mr: 'तुम्हाला बघून मान फिरवतात... आणि मग पुन्हा बघतात.', en: 'They see you and look away... and then look back.' } : { lang: 'none', mr: 'तुम्हाला ओळखतात, आणि मान हलवतात.', en: 'They know you again, and nod.' }, r: r.length > 1 ? r : R }; }
  // they speak: the replies are laid out at once but stay folded away until the last word
  go(id) {
    const n = (this.node = typeof id === 'string' ? this.p.nodes[id] : id), a = this.a; if (typeof id === 'string') this.m.been.add(id); const en = this.p.lang === 'en'; a.mood = n.mood || null; if (n.mood === 'curt' && id !== this.p.hi) this.m.cross = true; else if (n.mood === 'warm') this.m.cross = false; this.tx.classList.remove('me'); this.fold.classList.add('shut'); this.list.inert = true;
    this.list.replaceChildren(...(n.r || []).map((r, i) => { const b = el('button', '', el('i', '', String(i + 1)), el('b', '', en ? r.en : r.mr), el('span', '', en ? r.mr : r.en)); b.children[1].lang = en ? 'en' : 'mr'; b.children[2].lang = en ? 'mr' : 'en'; b.children[0].setAttribute('aria-hidden', true); b.onclick = () => this.ask(i); return b; })); this.tell(n.say);
  }
  // the last word is out, or you did not wait for it
  open4you() { clearTimeout(this.st); this.speaking = this.hush = false; const n = this.node; if (!this.a || !n) return; if (!n.r) { this.st = setTimeout(() => this.end('done'), 1500); return; } this.fold.classList.remove('shut'); this.list.inert = false; const f = document.activeElement; if (!f || f === document.body || f === $('view') || this.box.contains(f)) this.list.firstChild?.focus({ preventScroll: true }); }
  skip() { if (this.mine) { clearTimeout(this.st); const f = this.mine; this.mine = null; f(); } else if (this.hush) { this.turn++; this.app.hush(); this.open4you(); } else if (this.node && !this.node.r) this.end('done'); }
  // what you say, shown as your own line for a breath, and then their answer
  ask(i) { const r = this.node?.r?.[i]; if (!r || !this.a || this.list.inert) return; const en = this.p.lang === 'en'; if (r.set) this.m.set.add(r.set); let to = r.to; for (const k in r.when || {}) if (this.m.set.has(k)) to = r.when[k]; this.turn++; this.app.hush(); this.list.inert = true; this.fold.classList.add('shut'); this.tx.classList.add('me'); caption({ mr: r.mr, en: r.en, lang: en ? 'en' : 'mr' }, this.mr, this.en); this.box.scrollTop = 0; this.hush = true; this.mine = () => this.go(to); this.st = setTimeout(() => this.skip(), 620 + (en ? r.en : r.mr).length * 24); }
  async tell(l) { const me = (this.turn = (this.turn || 0) + 1), a = this.a; caption(l, this.mr, this.en); this.box.scrollTop = 0; a.told = performance.now(); this.speaking = this.hush = true; clearTimeout(this.st); const read = l.lang === 'none' ? 2400 : 900 + (l.mr?.length || 20) * 46, s = await this.app.voice?.(l, a); if (me !== this.turn) return; this.st = setTimeout(() => this.open4you(), s ? s * 1000 + 120 : read); }
  end(why) {
    const { a, p } = this; if (!a) return; this.turn++; clearTimeout(this.st); this.speaking = this.hush = false; this.mine = null; this.app.hush(); this.a = this.p = this.node = null; a.mood = null; this.free(); const had = this.box.contains(document.activeElement); this.box.hidden = true; document.body.classList.remove('talking'); if (had) $('view').focus({ preventScroll: true }); this.ui.next = performance.now() + 9000; const bye = why === 'bye' && !this.m.cross && p.nodes[p.bye]?.say; if (bye) { a.told = performance.now(); this.app.voice?.(bye, a); if (!this.app.stage) { const [x, y] = caption(bye); this.app.say(x, y, 3, 1); } }
    if (this.app.stage && this.ui.lines && this.ui.i < this.ui.lines.length - 1) this.ui.t = setTimeout(() => this.ui.step(1), 1900);
  }
}
