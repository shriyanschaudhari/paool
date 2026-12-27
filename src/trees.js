// Trees that grow: a trunk forks into limbs, limbs into twigs, and leafy sprays hang where the light is. Leaves are photographed (see fronds.js).
import * as THREE from 'three';
import { M } from './kit.js';
import { F, card } from './fronds.js';
const v3 = (x, y, z) => new THREE.Vector3(x, y, z), Y = v3(0, 1, 0), C = new THREE.Color();
// one tapering limb through a list of points [Vector3, radius]
function limb(k, P, col, sides, mat = M.bark, lumps = 0) {
  const o = k.p.length / 3, c = C.set(col), n0 = v3(1, 0, .2), t = v3(), a = v3(), b = v3(), q = v3();
  P.forEach(([p, r], i) => {
    t.copy(P[Math.min(i + 1, P.length - 1)][0]).sub(P[Math.max(0, i - 1)][0]).normalize(); a.copy(n0).addScaledVector(t, -n0.dot(t)).normalize(); n0.copy(a); b.crossVectors(t, a);
    for (let j = 0; j <= sides; j++) { const w = j / sides * 6.2832, f = 1 + lumps * (.6 * Math.sin(w * 3 + p.y * .7) + .4 * Math.sin(w * 5 + 1.3)) * Math.max(0, 1 - i / P.length * 1.6), cs = Math.cos(w), sn = Math.sin(w); q.set(0, 0, 0).addScaledVector(a, cs).addScaledVector(b, sn); const s = .82 + .18 * Math.min(1, i / 3); const e = p.clone().addScaledVector(q, r * f).applyMatrix4(k.X); q.transformDirection(k.X); k.p.push(e.x, e.y, e.z); k.n.push(q.x, q.y, q.z); k.c.push(c.r * s, c.g * s, c.b * s); k.m.push(mat); }
  });
  const w = sides + 1; for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < sides; j++) { const s = o + i * w + j; k.i.push(s, s + 1, s + w + 1, s, s + w + 1, s + w); }
}
/* S: height of first fork, trunk radius, crown radius across and up, forks, levels, spread, lean of the whole, leaf kinds, spray size, bark colour */
function grow(k, R, near, S) {
  const mid = v3(0, S.fork + S.up * .55, 0), r = (a, b) => a + (b - a) * R(), tips = [];
  const inside = (p) => { const x = (p.x - mid.x) / S.wide, y = (p.y - mid.y) / S.up, z = (p.z - mid.z) / S.wide; return Math.sqrt(x * x + y * y + z * z); };
  const branch = (from, dir, len, rad, lvl) => {
    const n = near ? (lvl > 1 ? 3 : 5) : 2, P = [[from.clone(), rad]], p = from.clone(), d = dir.clone(); let kids = [];
    for (let i = 1; i <= n; i++) { d.x += r(-.2, .2); d.z += r(-.2, .2); d.y += S.rise * (lvl === 1 ? .07 : .02) - S.droop * lvl * .05; d.normalize(); p.addScaledVector(d, len / n); P.push([p.clone(), Math.max(.012, rad * (1 - .62 * i / n))]); if (i > n * .3) kids.push([p.clone(), d.clone(), i / n]); }
    if (near || lvl < 3) limb(k, P, S.bark, near ? (lvl === 1 ? 9 : lvl === 2 ? 6 : 4) : 4);
    if (lvl >= S.levels || inside(p) > 1.12) { tips.push([p, d]); if (near) for (const [q, e] of kids.slice(0, -1)) if (R() < .7) tips.push([q, e]); return; }
    const m = lvl === 1 ? 4 : 3; for (let i = 0; i < m; i++) { const [q, e] = kids[Math.min(kids.length - 1, i === m - 1 ? kids.length - 1 : R() * kids.length | 0)], a = r(0, 6.28), side = v3(Math.cos(a), r(-.15, .5), Math.sin(a)); side.addScaledVector(e, -side.dot(e)).normalize(); const out = v3(q.x - mid.x, (q.y - mid.y) * .6, q.z - mid.z).normalize(), nd = e.clone().multiplyScalar(i === m - 1 ? .9 : .5).addScaledVector(side, .75).addScaledVector(out, .4).normalize(); branch(q, nd, len * r(.55, .78), rad * (i === m - 1 ? .45 : .34), lvl + 1); }
  };
  const T = [], h = S.fork, lx = r(-.16, .16) * h, lz = r(-.16, .16) * h; for (let i = 0; i <= 7; i++) { const t = i / 7, flare = 1 + .75 * Math.pow(1 - t, 5); T.push([v3(lx * t * t + .06 * Math.sin(t * 5), -.5 + t * (h + .5), lz * t * t + .06 * Math.cos(t * 4)), S.r * flare * (1 - .28 * t)]); } limb(k, near ? T : T.filter((_, i) => i % 3 === 0 || i === 7), S.bark, near ? 14 : 6, M.bark, S.lumps);
  const top = T[7][0]; for (let i = 0; i < S.forks; i++) { const a = i / S.forks * 6.28 + r(-.35, .35), sp = S.spread * r(.6, 1.2); branch(top.clone().add(v3(0, -r(0, .5), 0)), v3(Math.cos(a) * sp, r(.55, 1), Math.sin(a) * sp).normalize(), S.wide * r(.62, .85), S.r * r(.42, .58), 1); }
  // roots that hang from the limbs and take hold, the mark of a banyan
  if (S.roots) for (let i = 0; i < (near ? S.roots : 4); i++) { const [q] = tips[R() * tips.length | 0], f = R() < .4 ? 1 : r(.35, .8), x = q.x * .62, z = q.z * .62, y0 = S.fork + r(.4, 1.4), y1 = f === 1 ? -.4 : y0 * (1 - f); limb(k, [[v3(x, y0, z), .02], [v3(x + r(-.08, .08), (y0 + y1) / 2, z + r(-.08, .08)), f === 1 ? r(.03, .11) : .014], [v3(x + r(-.1, .1), y1, z), f === 1 ? r(.05, .16) : .006]], S.bark, near ? 5 : 3); }
  const want = near ? S.sprays : S.sprays * .2 | 0, big = near ? 1 : 2.05, L = v3(); for (let i = 0; i < want; i++) {
    const [q, d] = tips[(i * 7 + (R() * 3 | 0)) % tips.length], x = q.x + r(-.5, .5) * S.leaf, y = q.y + r(-.45, .4) * S.leaf, z = q.z + r(-.5, .5) * S.leaf; L.set((x - mid.x) / S.wide, (y - mid.y) / S.up * .9 + .35, (z - mid.z) / S.wide); const deep = Math.min(1, inside(v3(x, y, z))), s = S.leaf * big * r(.75, 1.3), kind = S.kinds[R() * S.kinds.length | 0], tilt = r(0, 1);
    // sprays lie flat like roofs or stand on edge; both together make a crown you can see into
    card(k, x, y, z, d.x * .5 + r(-1, 1), tilt > .45 ? r(.7, 1.6) : r(-.3, .5), d.z * .5 + r(-1, 1), s, s, kind, (.2 + .42 * deep * deep + .2 * Math.max(0, L.y) + r(-.05, .07)) * (S.tone || 1), R() * 6.28, false, [L.x + r(-.35, .35), L.y + r(-.3, .3), L.z + r(-.35, .35)]);
  }
}
const palm = (k, R, near) => {
  const P = []; for (let i = 0; i <= 12; i++) { const t = i / 12; P.push([v3(.9 * t * t - .1 * Math.sin(t * 6), -.6 + t * 8.2, .15 * Math.sin(t * 3)), .2 * (1 + 1.1 * Math.pow(1 - t, 7)) * (1 - .38 * t)]); } limb(k, near ? P : P.filter((_, i) => i % 4 === 0), '#8a7d6e', near ? 11 : 5, M.bark, .03);
  if (near) for (let i = 0; i < 44; i++) { const t = .06 + i / 47, p = P[Math.min(12, t * 12 | 0)][0].clone().lerp(P[Math.min(12, (t * 12 | 0) + 1)][0], t * 12 % 1); k.add('ring', p.x, p.y, p.z, .172 * (1 - .38 * t) + .05 * Math.pow(1 - t, 7), .172 * (1 - .38 * t) + .05 * Math.pow(1 - t, 7), .32, '#6f6356', M.bark, 1.5708, 0, 0); }
  const T = P[12][0], n = near ? 24 : 10; for (let i = 0; i < n; i++) {
    const a = i * 2.4 + R() * .3, age = i / n, up = 1.25 - age * 1.9, cs = Math.cos(a), sn = Math.sin(a), len = 2.7 + R() * .5, at = (t) => v3(T.x + cs * t * len * (1 - .12 * t), T.y + up * t * 1.5 - t * t * (1.35 + .7 * age), T.z + sn * t * len * (1 - .12 * t)), dry = age > .88, c = C.set(dry ? '#8a6c3c' : i % 3 ? '#4c6a2a' : '#5f7a30').clone();
    limb(k, [0, .25, .5, .75, 1].map((t) => [at(t), .034 * (1 - t * .85)]), dry ? '#8a7247' : '#8c9447', near ? 5 : 3, M.plain);
    const m = near ? 40 : 11; for (let j = 3; j < m; j++) { const t = j / m, p = at(t), l = (.82 - .75 * Math.abs(t - .42)) * (near ? 1 : 1.15), wd = near ? .021 : .075; for (const s of [-1, 1]) { const fold = .5 + .25 * Math.sin(j * 1.7 + i), o = k.p.length / 3, e = v3(p.x - sn * s * l * .86 + cs * l * .42, p.y - l * fold, p.z + cs * s * l * .86 + sn * l * .42), h = v3().addVectors(p, e).multiplyScalar(.5); h.y += l * .1; const Q = [p.clone().add(v3(-cs * wd * .5, 0, -sn * wd * .5)), p.clone().add(v3(cs * wd * .5, 0, sn * wd * .5)), h.clone().add(v3(cs * wd, 0, sn * wd)), h.clone().add(v3(-cs * wd, 0, -sn * wd)), e]; for (const q of Q) { q.applyMatrix4(k.X); k.p.push(q.x, q.y, q.z); k.n.push(-sn * s * .3, .9, cs * s * .3); const w = .8 + .3 * R(); k.c.push(c.r * w, c.g * w, c.b * w); k.m.push(M.leaf); } k.i.push(o, o + 1, o + 2, o, o + 2, o + 3, o + 3, o + 2, o + 4, o + 2, o + 1, o, o + 3, o + 2, o, o + 4, o + 2, o + 3); } }
  }
  if (near) for (let i = 0; i < 9; i++) { const a = i * 2.4; k.ball(T.x + Math.cos(a) * .24, T.y - .2 - (i % 3) * .12, T.z + Math.sin(a) * .24, .115, i % 3 ? '#6f7d34' : '#a4823c', M.gloss); }
};
export const TREES = [
  (k, R, n) => grow(k, R, n, { fork: 2.7, r: .27, wide: 3, up: 2.7, forks: 4, levels: 3, spread: .75, rise: 1, droop: .5, kinds: [F.neem], leaf: 1.05, sprays: 620, bark: '#6d5b49', lumps: .06 }), // neem
  (k, R, n) => grow(k, R, n, { fork: 2.6, r: .62, wide: 5.4, up: 3.2, forks: 6, levels: 3, spread: 1.35, rise: .8, droop: .35, kinds: [F.banyan, F.banyan, F.mango], leaf: .98, sprays: 1750, tone: .66, bark: '#83776a', lumps: .17, roots: 34 }), // banyan
  palm, // coconut palm
  (k, R, n) => grow(k, R, n, { fork: 2.5, r: .24, wide: 4, up: 1.75, forks: 4, levels: 3, spread: 1.5, rise: .7, droop: .25, kinds: [F.flower, F.feather, F.flower], leaf: 1.2, sprays: 480, bark: '#8a7c6b', lumps: .08 }), // gulmohar, in the city from the 19th century
  (k, R, n) => grow(k, R, 1, { fork: 1.9, r: .23, wide: 2.7, up: 2.5, forks: 4, levels: 3, spread: .9, rise: 1, droop: .1, kinds: [F.neem], leaf: 1, sprays: 0, bark: '#7d7061', lumps: .1 }), // stripped bare by drought
  (k, R, n) => grow(k, R, n, { fork: 2.1, r: .2, wide: 3.5, up: 2.1, forks: 5, levels: 3, spread: 1.2, rise: .95, droop: .2, kinds: [F.mango], leaf: .95, sprays: 1050, tone: .74, bark: '#5f5548', lumps: .09 }), // a low mango
];
