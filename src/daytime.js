// The day moves on while you walk, and after dark the lamps that stand in the street really light what is near them.
import * as THREE from 'three';
import { shared, LAMPS } from './kit.js';
import { clamp, smooth } from './geo.js';

export const TIMES = [['पहाट', 'Dawn', 6.35], ['सकाळ', 'Morning', 9], ['दुपार', 'Midday', 12.6], ['संध्याकाळ', 'Evening', 18.1], ['रात्र', 'Night', 20.6]];
const HOUR = 130, LAST = 20.9; // seconds of walking to an hour of the day; the day rests here, before the streets would be empty
// what each kind of lamp gives: colour, strength, reach in metres, and how much the flame wavers
const OIL = [1, .52, .2, 2.1, 6, .3], KEROSENE = [1, .63, .3, 7, 10, .12], FIRE = [1, .45, .15, 8, 11, .35], BULB = [1, .72, .42, 7, 9, 0], TUBE = [.84, .93, 1, 9, 10, 0];
const kind = (y, up, flame) => (up > 4.5 ? (y < 1980 ? [1, .74, .46, 62, 19, 0] : y < 2015 ? [1, .62, .28, 120, 23, 0] : [1, .93, .8, 120, 23, 0]) : flame > .3 ? FIRE : y < 1920 ? (up > 2.6 ? KEROSENE : OIL) : y < 1965 ? BULB : TUBE);
const _v = new THREE.Vector3();

export class Day {
  constructor(S, calm) { this.S = S; this.calm = calm; this.run = !calm; this.slots = Array.from({ length: LAMPS }, () => ({ src: null, lv: 0, p: new THREE.Vector3() })); this.next = 0; this.want = []; this.seen = S.hour; }
  // pick an hour: the light runs there in a moment
  to(h) { this.goal = h; }
  clock(dt, free, sky, R) {
    const S = this.S; if (!free) this.goal = null; else if (this.goal != null) { const d = this.goal - S.hour, m = dt * (this.calm ? 1e3 : 5.5); if (Math.abs(d) <= m) { S.hour = this.goal; this.goal = null; this.seen = -1; } else S.hour += Math.sign(d) * m; } else if (this.run && S.hour < LAST) S.hour = Math.min(LAST, S.hour + dt / HOUR);
    if (free && Math.abs(S.hour - this.seen) > (this.goal != null ? .7 : .12)) { this.seen = S.hour; sky.set(S.hour, S.wet, S.storm, _v.set(S.x, 2, S.z), { x: S.x, y: 0, z: S.z, isVector3: true }, S.dist); sky.reflect(R); }
  }
  // share of the people still out at this hour
  static out(h, y) { return 1 - (y > 1980 ? .25 : y > 1900 ? .4 : .6) * smooth(18.9, 20.6, h) - .35 * smooth(6.8, 6.1, h); }
  // every lamp near the walker, wherever it was built
  gather(city, street) {
    const { S } = this, y = city.era.year, out = [], add = (x, Y, z, f) => { const d = Math.hypot(x - S.x, z - S.z); if (d > 75) return; const L = kind(y, Y - city.geo.height(x, z), f), near = out.find((o) => Math.hypot(o.x - x, o.z - z, o.y - Y) < .7); if (near) return; const ahead = (x - S.x) * -Math.sin(S.yaw) + (z - S.z) * -Math.cos(S.yaw); out.push({ x, y: Y, z, L, id: Math.round(x * 4) + ',' + Math.round(z * 4) + ',' + Math.round(Y * 4), w: Math.sqrt(L[3]) * L[4] / (d + 5) * (ahead > -3 ? 1 : .3) }); };
    const H = city.homes; if (H) for (const a of H.items) { if (Math.abs(a.x - S.x) > 60 || Math.abs(a.z - S.z) > 60) continue; const lit = H.near[a.v % H.near.length].geometry.userData.lit; if (!lit) continue; const c = Math.cos(a.ry), s = Math.sin(a.ry), sx = a.sx || a.s; for (const [lx, ly, lz, f] of lit) add(a.x + lx * sx * c + lz * a.s * s, a.y + ly * a.s, a.z - lx * sx * s + lz * a.s * c, f); }
    for (const o of [...(street?.lots || []), ...(street?.lit || [])]) if (o.lit && Math.abs(o.x - S.x) < 120 && Math.abs(o.z - S.z) < 120) for (const [x, Y, z, f] of o.lit) add(x, Y, z, f);
    return out.sort((a, b) => b.w - a.w).slice(0, LAMPS);
  }
  lamps(dt, city, street, cam, on) {
    const V = shared.uLampV.value, W = shared.uLampW.value, C = shared.uLampC.value, night = on ? smooth(.3, .85, shared.uNight.value) : 0;
    if (night <= 0) { if (this.lit) { for (const v of V) v.w = 0; for (const v of W) v.w = 0; for (const s of this.slots) { s.src = null; s.lv = 0; } this.lit = false; } return; }
    this.lit = true; if ((this.next -= dt) < 0 || !this.want) { this.next = .35; this.want = this.gather(city, street); }
    const ids = new Set(this.want.map((o) => o.id)), have = new Set(this.slots.filter((s) => s.src).map((s) => s.src.id)), wait = this.want.filter((o) => !have.has(o.id)), t = shared.uT.value;
    this.slots.forEach((s, i) => { const stay = s.src && ids.has(s.src.id); s.lv = clamp(s.lv + (stay ? dt * 2.2 : -dt * 3), 0, 1); if (!s.src || (!stay && s.lv <= 0)) { s.src = wait.shift() || null; s.lv = 0; }
      if (!s.src) { V[i].w = W[i].w = 0; return; } const L = s.src.L, f = L[5] ? 1 - L[5] * (.5 + .5 * Math.sin(t * 9.1 + i * 2.7) * Math.sin(t * 5.3 + i)) : 1, k = L[3] * s.lv * night * f; W[i].set(s.src.x, s.src.y, s.src.z, k); _v.set(s.src.x, s.src.y, s.src.z).applyMatrix4(cam.matrixWorldInverse); V[i].set(_v.x, _v.y, _v.z, k); C[i].set(L[0], L[1], L[2], 1 / (L[4] * L[4])); });
  }
}

// the choice of hour, in the "More" list
export function pick(ui, app) {
  ui.open('वेळ', 'Time of day', (box) => {
    const D = app.day, p = (mr, en) => { const a = document.createElement('p'), b = document.createElement('p'); a.lang = 'mr'; a.textContent = mr; b.lang = 'en'; b.className = 'en'; b.textContent = en; box.append(a, b); };
    if (app.ev || app.fixed) return p(app.ev ? 'घटनेची वेळ तिच्या नोंदीप्रमाणे ठेवली आहे. बाहेर पडल्यावर वेळ बदलता येईल.' : 'ही १२ जुलै १९६१ ची पुराची सकाळ आहे. इथे वेळ बदलत नाही.', app.ev ? 'An event keeps its own hour. Leave it to change the time.' : 'This is the flood morning of 12 July 1961, so the hour stays as it was.');
    for (const [mr, en, h] of TIMES) { const b = document.createElement('button'), i = document.createElement('i'), s = document.createElement('span'); b.className = 'row'; b.style.gridTemplateColumns = '0 1fr'; i.textContent = mr; s.textContent = en; b.append(document.createElement('b'), i, s); b.onclick = () => { D.to(h); ui.close(); }; box.append(b); }
    const b = document.createElement('button'); b.className = 'big'; const say = () => { b.textContent = D.run ? 'दिवस इथेच थांबवा. Hold the day here' : 'दिवस पुढे सरकू द्या. Let the day move on'; b.setAttribute('aria-pressed', !D.run); }; say(); b.onclick = () => { D.run = !D.run; say(); }; box.append(b);
  });
}
