// Shaniwar Wada: built 1730–32, palace burnt 1828, walls and gates still standing. Measured from photographs of the
// Dilli Darwaza (opening about 4.2 by 6.4 m) and the bastions beside it.
import { M } from '../kit.js';
import { F as LEAF, card, mass } from '../fronds.js';
import { S, rgb, mix, mul, h2, n2, fb, sm, face, sheet, plane, pointed, cusped, opening, slit, ashlar, lining, trim, course, band, cut, lot } from './masonry.js';
import { bastion, curtain, saplings, column, cuspArch, jali, leaf, runs, DARKSTONE, WARMSTONE, LINE, INK, TEAK, TEAK2 } from './fort.js';
const PI = Math.PI, SAF = '#e8761c', GOLD = '#c79a3b';

// looks along +z; ground at y 0, threshold .8
function dilliDarwaza(k, age, year) {
  const zf = 1, IN = opening(0, .8, 5, pointed(2.1, 2.2)), OUT = opening(0, .8, 5, pointed(3.1, 3.2)), A = plane(0, 0, zf), warm = WARMSTONE, W = 4.55, sl = [-3.75, -2.25, -.75, .75, 2.25, 3.75].map((u) => slit(u, 8.95, .11, .75));
  const dirt = runs(10.3, 3, sl, age * .8), shade = (u, v) => Math.min(.95, dirt(u, v) * (v > 5 ? .8 : 1) + .45 * age * sm(4.2, 1.2, v));
  ashlar(k, A, { u0: -W, u1: W, v0: -.2, v1: 10.3, tones: warm, holes: [OUT, ...sl], shade, age, seed: 5, course: .47, len: [.55, 1.25] });
  for (const q of sl) { lining(k, A, q.line, 0, -.5, '#3a3129'); face(k, [A(q.cx - .06, q.base, -.5), A(q.cx + .06, q.base, -.5), A(q.cx + .06, q.top, -.5), A(q.cx - .06, q.top, -.5)], INK); }
  for (const s of [-1, 1]) { // returns beside the projecting bay, darker, joining the bastions; and the two carved bosses
    const B = plane(0, 0, zf - .55); ashlar(k, B, { u0: s < 0 ? -6.4 : W, u1: s < 0 ? -W : 6.4, v0: -.2, v1: 12.3, tones: DARKSTONE, holes: [slit(s * 5.05, 8.7, .11, 1.05)], shade: runs(11, 8 + s, [], age), age, seed: 9 + s });
    { const q = slit(s * 5.05, 8.7, .11, 1.05); lining(k, B, q.line, 0, -.5, '#2a2522'); face(k, [B(q.cx - .06, q.base, -.5), B(q.cx + .06, q.base, -.5), B(q.cx + .06, q.top, -.5), B(q.cx - .06, q.top, -.5)], INK); }
    face(k, s > 0 ? [A(W, -.2, 0), A(W, -.2, -.55), A(W, 10.3, -.55), A(W, 10.3, 0)] : [A(-W, -.2, -.55), A(-W, -.2, 0), A(-W, 10.3, 0), A(-W, 10.3, -.55)], mul(warm[2], .8), S.hewn);
    k.at(s * 2.95, 8.45, zf, 0, () => { for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI; k.add('ball', Math.cos(a) * .19, Math.sin(a) * .19, .03, .125, .04, .07, mul(warm[2], i % 2 ? .75 : .95), S.hewn, 0, 0, a + .35); } k.add('ball', 0, 0, .06, .11, .11, .11, mul(warm[2], .8), S.hewn); k.add('ball', 0, 0, .15, .045, .045, .07, warm[2], S.hewn); });
  }
  // the deep outer arch: its lining still carries dark flowers painted on ochre
  const ochre = rgb('#8f7449'), smoke = rgb('#3f3126'), paint = (p, d) => { if (p[1] < 5) return mul(warm[Math.floor(h2(Math.round(p[1] * 2), Math.sign(p[0])) * 6)], .8 - .3 * age * sm(3, .8, p[1])); return mix(ochre, smoke, sm(.42, .6, n2(p[0] * 5 + d * 7, p[1] * 5)) * .85); };
  const fineLine = (L) => L.flatMap((p, i) => { const q = L[i + 1]; if (!q) return [p]; const n = Math.max(1, Math.round(Math.hypot(p[0] - q[0], p[1] - q[1]) / .24)); return Array.from({ length: n }, (_, j) => [p[0] + (q[0] - p[0]) * j / n, p[1] + (q[1] - p[1]) * j / n]); });
  lining(k, A, fineLine(OUT.line), 0, -1.32, paint, S.hewn, 6); trim(k, A, OUT.line, [[0, 0], [.02, .035], [.09, .035], [.11, 0]], mul(warm[4], .9));
  const D = plane(0, 0, zf - 1.25); ashlar(k, D, { v0: .8, v1: 8.2, span: (v) => OUT.x(v), tones: warm, holes: [IN], shade: (u, v) => Math.min(.9, .5 * age * sm(3.6, .8, v) + .35 * age * fb(u, v * .6)), age, seed: 21, levels: [5], course: .46 });
  lining(k, D, IN.line, 0, -.75, (p) => mul(warm[1], .75 - .25 * age * sm(4, 1, p[1]))); trim(k, D, IN.line, [[0, 0], [.03, .07], [.1, .09], [.16, .05], [.2, .06], [.24, 0]], mul(warm[4], .95));
  for (const s of [-1, 1]) { k.box(s * 3.08, 4.86, zf - .62, .1, .16, 1.3, mul(warm[3], .8), S.hewn); k.box(s * 2.08, 4.86, zf - 1.62, .1, .16, .75, mul(warm[3], .8), S.hewn); } // imposts
  // stone seats either side of the doorway, and the steps
  for (const s of [-1, 1]) { k.box(s * 2.75, .8, zf - .45, .95, .95, 1.1, mul(warm[5], .85), S.hewn); k.box(s * 2.75, 1.72, zf - .42, 1.1, .1, 1.25, warm[5], S.hewn); k.box(s * 2.75, .8, zf - .42, 1.05, .12, 1.2, mul(warm[5], .9), S.hewn); }
  for (let i = 0; i < 5; i++) { const w = 4.7 + i * .16, d = zf + .15 + i * .42; for (let u = -w, j = 0; u < w - .05; j++) { const l = Math.min(w - u, .9 + .7 * h2(i, j)); k.box(u + l / 2, -.25 - i * .16, d - 1.1, l - .012, 1.05, 2.9, mul(DARKSTONE[(i * 3 + j) % 7], .95 + .3 * h2(j, i)), S.hewn); u += l; } }
  k.box(0, .3, zf - 3.4, 5.9, .5, 5.4, '#6a6055', S.hewn);
  // leaves: the left one open inwards, the wicket ajar in the right one
  k.at(-2.1, .8, zf - 2.02, 0, () => leaf(k, 2.1, IN, 1, { open: 1.32 })); k.at(2.1, .8, zf - 2.02, 0, () => leaf(k, 2.1, IN, -1, { wicket: true }));
  // passage: guard recesses, beams overhead, daylight at the far end
  const zb = -9.2, dk = '#4a4037', L = zf - 2.1 - zb; for (const s of [-1, 1]) { const P = plane(s * 3, 0, s < 0 ? zf - 2.1 : zb, s < 0 ? PI / 2 : -PI / 2), a = opening(s < 0 ? L * .42 : L * .58, .8, 3, pointed(1.35, 1.1)); ashlar(k, P, { u0: 0, u1: L, v0: .8, v1: 7.7, tones: [dk, '#54493e', '#433a33'], holes: [a], seed: 31 + s, age: .5, fine: false, course: .5 }); lining(k, P, a.line, 0, -1.6, dk); face(k, [P(a.cx - 1.35, .8, -1.6), P(a.cx + 1.35, .8, -1.6), P(a.cx + 1.35, a.top, -1.6), P(a.cx - 1.35, a.top, -1.6)], '#1d1814'); }
  for (let i = 0; i < 9; i++) k.box(0, 7.35, zf - 2.6 - i * .92, 6.2, .3, .26, '#2c1e14', S.teak); k.box(0, 7.65, (zf + zb) / 2 - 1, 6.4, .1, 8.6, '#221811', M.wood); const lz = -3; k.rod([0, 7.3, lz], [0, 5.3, lz], .015, '#2b2622', S.iron); k.lathe([[0, -.16], [.12, -.12], [.24, 0], [.2, .2], [.02, .3]], 12, 0, 5.1, lz, GOLD, M.metal); k.ball(0, 5.35, lz, .07, '#ffd08a', M.lamp);
  // body of the gatehouse behind, and its arch to the yard
  const YB = opening(0, .5, 4.6, pointed(2.3, 1.9)), R = plane(0, 0, zb, PI); ashlar(k, R, { u0: -9, u1: 9, v0: -.4, v1: 12.2, tones: ['#6a5e50', '#74674f', '#5d544b'], holes: [YB], shade: runs(12, 41, [], age * .8), age, seed: 41, fine: false, course: .48 }); lining(k, R, YB.line, 0, -.8, '#5d5247'); trim(k, R, YB.line, [[0, 0], [.03, .06], [.14, .06], [.18, 0]], '#7b6d5a');
  for (const s of [-1, 1]) { const E = plane(s * 9, 0, s > 0 ? zf - .5 : zb, s > 0 ? PI / 2 : -PI / 2), Q = zf - .5 - zb; sheet(k, 10, 9, (i, j) => E(i * Q / 10, -.4 + j * 1.4, 0), (i, j) => mul('#7f5a47', .7 + .5 * n2(i * .9, j * .9 + s)), M.oldbrick); }
  nagarkhana(k, zf, zb, age, warm);
  // the flag, and what is written over the gate now
  const fy = 16.6; k.rod([0, fy - .2, zf - 3], [0, fy + 9, zf - 3], .055, '#b9b4a6', M.plain); k.ball(0, fy + 9.05, zf - 3, .1, GOLD, M.metal);
  if (year < 1817.88) k.fly?.(0, fy + 8.95, zf - 3, SAF, 1.8); else if (year < 1818) k.fly?.(0, fy + 8.95, zf - 3, 'union', 1.8); else if (year >= 1947.6) k.fly?.(0, fy + 8.95, zf - 3, 'india', 1.8); // saffron until 17 November 1817, then the Union Flag raised that evening (later staff left bare, as we found no record), the national flag since independence
  if (year > 1960) k.sign?.(0, 8.55, zf + .16, 2.5, .62, { style: 'enamel', t: 'शनिवार वाडा', bg: '#2f3590', fg: '#ffffff' });
}

// the drum gallery above the gate
function nagarkhana(k, zf, zb, age, warm) {
  const A = plane(0, 0, zf), W = 4.55, tone = (u, v) => mul(warm[Math.floor(h2(Math.round(u), Math.round(v * 3)) * 6)], 1 - .35 * age * n2(u * 2, v * 3)), old = mix(TEAK, '#6b5e50', age * .55), old2 = mix(TEAK2, '#463d35', age * .5);
  course(k, A, -W, W, 10.25, [[.02, 0], [.1, .03], [.14, .1], [.06, .16], [.05, .3], [.18, .36], [.22, .44], [.12, .5]], tone);
  // ten carved brackets with a hanging bud between each pair
  ashlar(k, A, { u0: -W, u1: W, v0: 10.7, v1: 11.8, tones: warm, shade: (u, v) => Math.min(.95, .5 * age + .3 * n2(u * 3, v * 2) * age), seed: 51, age, fine: false, course: .5 });
  const N = 10, gap = (2 * W - .4) / (N - 1), prof = [[0, 0], [.1, .02], [.16, .1], [.12, .2], [.22, .24], [.3, .34], [.26, .46], [.36, .5], [.46, .62], [.42, .74], [.52, .78], [.6, .9], [.6, 1.06], [0, 1.06]];
  for (let i = 0; i < N; i++) { const x = -W + .2 + i * gap; k.at(x, 10.74, zf, -PI / 2, () => cut(k, prof, null, 0, 0, 0, .24, tone(x, 11), S.hewn)); for (const [d, y] of [[.13, .1], [.27, .35], [.43, .62], [.57, .92]]) k.add('cyl', x, 10.74 + y, zf + d, .075, .27, .075, mul(tone(x, y), .9), S.hewn, 0, 0, PI / 2);
    if (i < N - 1) { const c = x + gap / 2, half = cusped((gap - .24) / 2, .34, 3, .1), Q = [...half, ...half.slice(0, -1).reverse().map(([a, b]) => [-a, b])]; cut(k, [[gap / 2 - .1, 0], [gap / 2 - .1, .48], [-gap / 2 + .1, .48], [-gap / 2 + .1, 0], ...Q.slice().reverse()], null, c, 11.34, zf + .5, .12, tone(c, 11), S.hewn); k.lathe([[0, -.13], [.05, -.1], [.075, -.03], [.05, .05], [.03, .09]], 10, c, 11.62, zf + .56, mul(warm[1], .7), S.hewn); } }
  // two bands of overlapping leaves under the floor
  k.box(0, 11.8, zf - .2, 2 * W + .2, .14, 1.75, mul(warm[1], .75), S.hewn); for (const [y, d, h, c] of [[11.92, .66, .2, 1], [12.2, .78, .2, .82]]) { k.box(0, y, zf + d / 2 - .55, 2 * W + d * .3, h + .06, d + 1.1, mul(warm[5], .7), S.hewn); const n = 44, w = (2 * W + d * .3) / n; for (let i = 0; i < n; i++) { const x = -W - d * .15 + (i + .5) * w; k.add('ball', x, y + h * .55, zf + d + .005, w * .54, h * .56, .035, mul(warm[i % 3], c * (.75 + .25 * h2(i, y))), S.hewn); } k.box(0, y + h, zf + d / 2 - .5, 2 * W + d * .3 + .12, .06, d + 1.24, mul(warm[0], .85 * c), S.hewn); }
  const y0 = 12.46, H = 2.75, zc = zf + .62, bay = (2 * W - .1) / 5, xs = Array.from({ length: 6 }, (_, i) => -W + .05 + i * bay);
  for (const x of xs) { column(k, x, y0, zc, H, { c: old, bracket: 1 }); for (const z of [zc - 2.6, zc - 5.2]) k.box(x, y0, z, .2, H + .1, .2, old2, S.teak); }
  for (let i = 0; i < 5; i++) { const c = xs[i] + bay / 2; cuspArch(k, c, y0 + H * .69, zc, bay - .24, .52, { c: old, cusps: 4, deep: .1, above: .22 }); jali(k, c, y0, zc, bay - .3, .42, mix(old, '#7a7468', .4 * age)); }
  k.box(0, y0 + H - .02, zc, 2 * W + .5, .2, .24, old2, S.teak); k.box(0, y0 + H + .18, zc + .02, 2 * W + .6, .1, .3, old, S.teak);
  // side rooms: cream panels in a timber frame, a cusped window in each
  const zs = zf - .35, cream = mix('#d2c6a8', '#a69b84', age * .4); for (const s of [-1, 1]) { const x0 = W + .1, x1 = 8.6; for (const x of [x0, x0 + 1.55, x1 - .1]) k.box(s * x, y0 - .1, zs, .18, H + .1, .2, old2, S.teak); k.box(s * (x0 + x1) / 2, y0 - .14, zs, x1 - x0, .16, .26, old2, S.teak); k.box(s * (x0 + x1) / 2, y0 + H - .1, zs, x1 - x0 + .2, .2, .26, old2, S.teak);
    const wx = x0 + .77, half = cusped(.42, .3, 3, .1), hole = [[.42, .7], [.42, 1.75], ...half.map(([a, b]) => [a, 1.75 + b]), ...half.slice(0, -1).reverse().map(([a, b]) => [-a, 1.75 + b]), [-.42, .7]]; k.at(s * wx, y0, zs, 0, () => { cut(k, [[-.7, 0], [.7, 0], [.7, H - .1], [-.7, H - .1]], [hole], 0, 0, 0, .1, cream, M.limewash); k.box(0, .7, -.25, .84, 1.4, .04, INK); jali(k, 0, .7, .03, .84, .4, old); }); k.box(s * (x0 + 1.55 + x1) / 2, y0, zs, x1 - x0 - 1.6, H - .1, .1, cream, M.limewash); k.box(s * ((x0 + 1.55 + x1) / 2), y0 + .5, zs + .06, .95, 1.7, .04, mul(cream, .86), M.limewash);
    for (let i = 0; i < 3; i++) k.box(s * x1, y0, zs - 1.2 - i * 2.6, .16, H, .18, old2, S.teak); k.box(s * (x1 - .02), y0, (zs + zb) / 2, .1, H, zs - zb, cream, M.limewash); }
  k.box(0, y0 - .3, (zf + zb) / 2 + .1, 17.6, .3, zf - zb - .5, '#4a3524', M.wood); for (const s of [-1, 1]) k.box(s * 6.65, y0, zb + .15, 3.9, H, .12, mul(cream, .8), M.limewash); { const a = [-3, 0, 3].map((c) => opening(c, .05, 1.35, cusped(.95, .5, 4, .07))); cut(k, [[-4.72, 0], [4.72, 0], [4.72, H], [-4.72, H]], a.map((q) => q.line.slice()), 0, y0, zb + .15, .14, '#2b2018', M.plain); for (const c of [-3, 0, 3]) jali(k, c, y0, zb + .15, 1.9, .5, old2); } for (let i = 0; i < 7; i++) k.box(-7.8 + i * 2.6, y0, zb, .2, H, .2, old2, S.teak); k.box(0, y0 + .01, (zc + zb) / 2 - .4, 9.3, .03, zc - zb - 1, '#2a1e15', S.teak); k.box(0, y0 + H - .06, (zc + zb) / 2, 9.3, .05, zc - zb - .3, '#120c08', M.plain); for (let i = 0; i < 9; i++) k.box(0, y0 + H - .2, zc - .5 - i * (zc - zb - 1) / 9, 9.3, .14, .1, '#24170f', S.teak); for (const s of [-1, 1]) k.box(s * 4.72, y0, (zc + zb) / 2 - .2, .08, H, zc - zb - .5, '#1f1711', M.plain);
  // drums kept inside, the reason for the room
  for (const [x, r] of [[-2.7, .52], [-1.5, .42], [1.6, .5], [2.8, .38]]) { k.lathe([[.08, 0], [r * .7, .12], [r, r * .9], [r * 1.02, r * 1.05]], 18, x, y0, zc - 1.5, '#8c5a2c', M.metal); k.add('cyl', x, y0 + r * 1.06, zc - 1.5, r * 1.02, .03, r * 1.02, '#c9b892', M.cloth); }
  // broad eaves over boarded soffits: a higher roof on the gallery, a lower one on the rooms
  const eave = (x0, x1, z0, z1, y, up, t) => { const n = 26, xm = (x0 + x1) / 2, zm = (z0 + z1) / 2, X = (i) => x0 + (x1 - x0) * i / n, ht = (x, z) => y + up * Math.max(0, 1 - Math.max(Math.abs(x - xm) / ((x1 - x0) / 2) * .9, Math.abs(z - zm) / ((z1 - z0) / 2))) + .03 * (n2(x * .7, z * .6) - .5) * age * 2; sheet(k, n, 12, (i, j) => { const x = X(i), z = z1 + (z0 - z1) * j / 12; return [x, ht(x, z) + t, z]; }, (i, j) => mix('#8d8574', '#4c4a42', age * (.25 + .7 * fb(i * .4, j * .5))), S.hewn); sheet(k, n, 12, (i, j) => { const x = X(i), z = z0 + (z1 - z0) * j / 12; return [x, ht(x, z), z]; }, (i, j) => mul(old2, .7 + .4 * h2(i, 3)), M.wood);
    for (const [a, b, c, d] of [[x0, z1, x1, z1], [x1, z1, x1, z0], [x1, z0, x0, z0], [x0, z0, x0, z1]]) { const m = 16; for (let i = 0; i < m; i++) { const P = (q) => [a + (c - a) * q / m, b + (d - b) * q / m], [p, q] = P(i), [r, s] = P(i + 1); face(k, [[p, ht(p, q) - .1, q], [r, ht(r, s) - .1, s], [r, ht(r, s) + t + .02, s], [p, ht(p, q) + t + .02, q]], mul(old2, .8), S.teak); } }
    const m = Math.round((x1 - x0) / .42); for (let i = 0; i <= m; i++) { const x = x0 + .1 + i * (x1 - x0 - .2) / m; k.add('box', x, ht(x, z1 - .95) - .06, z1 - .95, .07, .1, 1.9, mul(old, .75), S.teak, Math.atan2(ht(x, z1 - 1.9) - ht(x, z1), 1.9)); } };
  eave(-10.2, 10.2, zb - 1.1, zf + 1.05, y0 + H + .12, .5, .1); eave(-6.3, 6.3, zb + 1, zf + 2.35, y0 + H + .42, .62, .12);
  for (const s of [-1, 1]) { k.rod([s * 6.25, y0 + H + .36, zf + 2.3], [s * 6.25, y0 + H + .16, zf + 2.3], .02, old2, S.teak); k.ball(s * 6.25, y0 + H + .1, zf + 2.3, .06, old2, S.teak); }
}

// smaller gates in the other walls: arch in a stone panel
function postern(k, hw, age, seed) {
  const op = opening(0, .3, 2.5, pointed(hw, hw * .95)), A = plane(0, 0, .5), w = hw + 1.3, top = Math.max(5.9, op.top + 1); ashlar(k, A, { u0: -w, u1: w, v0: -1, v1: top, tones: WARMSTONE, holes: [op], shade: runs(top, seed, [], age), age, seed }); lining(k, A, op.line, 0, -3, '#5a5046'); trim(k, A, op.line, [[0, 0], [.03, .06], [.12, .06], [.16, 0]], WARMSTONE[4]); course(k, A, -w, w, top, [[.02, 0], [.14, .05], [.16, .2], [-.3, .28]], LINE[1]);
  for (const s of [-1, 1]) { face(k, s > 0 ? [A(w, -1, 0), A(w, -1, -.7), A(w, top, -.7), A(w, top, 0)] : [A(-w, -1, -.7), A(-w, -1, 0), A(-w, top, 0), A(-w, top, -.7)], WARMSTONE[2], S.hewn); k.at(s * hw, .3, -.35, 0, () => leaf(k, hw, op, -s, { spikes: false, wicket: s > 0 && hw > 1.5 })); } k.box(0, -.7, 0, 2 * w, 1, 3.4, '#6a6055', S.hewn);
}

export function shaniwar(k, year) {
  const gy = (x, z) => k.ground?.(x, z) ?? 0;
  const X = 90, Z = 85, age = year < 1800 ? .22 : year < 1828 ? .32 : year < 1900 ? .75 : 1, whole = year < 1828, h = 5.7;
  for (const [x, z, i] of [[-X, -Z, 1], [X, -Z, 2], [-X, Z, 3], [X, Z, 4], [-X, 0, 5], [X, 0, 6], [0, Z, 7]]) lot(k, () => k.at(x, gy(x, z) * .85, z, 0, () => bastion(k, { R: 6, h: 6.6, para: 2.2, age, seed: i * 3, fine: i < 3, foot: -4 })));
  k.at(0, gy(0, -Z - 9), -Z, PI, () => {
    for (const s of [-1, 1]) lot(k, () => k.at(s * 12.75, 0, 1.4, 0, () => bastion(k, { age, seed: s + 5, tones: DARKSTONE, foot: -1.5 })));
    lot(k, () => { dilliDarwaza(k, age, year);
    if (year > 1920) k.at(-12.75, 0, 1.4, 0, () => { band(k, 16, [[8.5, -1], [8.4, .62], [8.52, .66], [8.52, .8], [7.1, .84]], (i) => DARKSTONE[(i + 32) % 7], S.hewn, -4, 3); }); }); // the ledge people sit on
    const L = X - 19.2; lot(k, () => k.at(19.2, 0, .6, 0, () => curtain(k, L, { top: (u) => h + 3.4 * sm(7, 0, u), age, seed: 61 })));
    for (const [x0, l] of [[-X, X - 55 - 3.1], [-55 + 3.1, 55 - 3.1 - 19.2]]) lot(k, () => k.at(x0, 0, .6, 0, () => curtain(k, l, { top: (u) => h + .5 + 3.2 * sm(-36, -30, u + x0), age, seed: 71 + x0 })));
    lot(k, () => { k.at(-55, 0, .6, 0, () => postern(k, 1.8, age, 111)); // the smaller north gate, called Mastani's
    if (year > 1850) { saplings(k, plane(-X, 0, .7), L - 20, () => h + .45, 5, 5); saplings(k, plane(28, 0, .7), L - 10, () => h, 5, 8); for (const s of [-1, 1]) saplings(k, plane(s * 12.75 - 3, 0, 8.1), 6, () => 11.3, 2, 11 + s, .8); } });
  });
  lot(k, () => { for (const s of [-1, 1]) { k.solid?.(s * (X / 2 + 4.6), -Z, X - 4.6, 3.4); k.solid?.(s * 10.6, -Z - 1.6, 16.6, 15); k.solid?.(s * X, 0, 3.4, 2 * Z); k.solid?.(s * X, -Z, 12, 12); k.solid?.(s * X, Z, 12, 12); } k.solid?.(0, Z, 2 * X, 3.4); });
  const side = (x, z, ry, L, gates, seed, y = 0) => lot(k, () => k.at(x, y, z, ry, () => { let a = 0; for (const [g, hw] of [...gates, [L, 0]]) { const w = hw ? hw + 1.3 : 0, e = g - w, a0 = a; if (e > a) k.at(a, 0, 0, 0, () => curtain(k, e - a0, { age, seed: seed + a0, fine: false, slits: 2.6, foot: -4, top: (u) => h - (whole ? 0 : .5 * sm(.6, .75, n2((u + a0) * .06, seed))) })); if (hw) k.at(g, 0, 0, 0, () => postern(k, hw, age, seed + g)); a = g + w; } }));
  side(X, Z, PI / 2, 2 * Z, [[45, 1.3], [118, 1.9]], 81); side(-X, Z, 0, 2 * X, [[52, 1.4]], 91, gy(0, Z + 5)); side(-X, -Z, -PI / 2, 2 * Z, [], 101);
}

// what stood on after the fire of 1828: stone plinths and dry fountains; a public garden in the 20th century
export const garden = (k, year) => lot(k, () => grounds(k, year));
function grounds(k, year) {
  const kept = year > 1925, st = ['#6f675c', '#7b7264', '#655d53', '#837661'], age = kept ? .7 : 1, green = kept ? '#3a5320' : '#6b6236', turf = kept ? M.leaf : M.earth;
  const G = (x, z) => k.ground?.(x, z) ?? 0; // the site falls about 1.7 m towards the river, so lawns, walks and plinths follow it
  const lawn = (x0, x1, z0, z1, y, c = green) => { const at = y < .1 ? (x, z) => G(x, z) + y + .03 : () => y; const n = Math.max(2, Math.round((x1 - x0) / 3)), m = Math.max(2, Math.round((z1 - z0) / 4)); sheet(k, n, m, (i, j) => { const x = x0 + (x1 - x0) * i / n, z = z1 + (z0 - z1) * j / m; return [x, at(x, z) + .05 * n2(i * .9, j * .9 + x0), z]; }, (i, j) => mix(c, '#6a5c3c', kept ? .3 * sm(.55, .85, fb(i * .4 + x0, j * .4)) : .3 + .6 * fb(i * .5, j * .5 + x0)), turf);
    const q = Math.round((x1 - x0) * (z1 - z0) / (kept ? 1e9 : 9)); for (let i = 0; i < q; i++) { const u = h2(i, x0, z0), v = h2(i, z0, x1), a = 6.28 * h2(i, 3); card(k, x0 + .3 + (x1 - x0 - .6) * u, at(x0 + .3 + (x1 - x0 - .6) * u, z0 + .3 + (z1 - z0 - .6) * v), z0 + .3 + (z1 - z0 - .6) * v, Math.cos(a), .2, Math.sin(a), kept ? .62 : .8, kept ? .1 : .45, LEAF.grass, .55 + .3 * u, 0, true); } };
  const block = (x0, x1, z0, z1, h, seed) => { const w = x1 - x0, d = z1 - z0; k.solid?.((x0 + x1) / 2, (z0 + z1) / 2, w - .4, d - .4); for (const [x, z, ry, L] of [[x0, z1, 0, w], [x1, z1, PI / 2, d], [x1, z0, PI, w], [x0, z0, -PI / 2, d]]) { const P = plane(x, 0, z, ry); ashlar(k, P, { u0: 0, u1: L, v0: -1.1, v1: h - .18, tones: st, shade: (u, v) => Math.min(.9, age * (.55 * sm(.7, 0, v) + .4 * fb(u * .5 + seed, v))), age, seed: seed + ry, fine: false, course: .38 }); course(k, P, 0, L, h - .18, [[.01, 0], [.1, .04], [.12, .16], [.02, .2], [-.5, .2]], st[1]); } lawn(x0 + .45, x1 - .45, z0 + .45, z1 - .45, h - .02); };
  const steps = (x, z, h, ry, w = 3.4) => k.at(x, 0, z, ry, () => { const n = Math.round(h / .17); for (let i = 0; i < n; i++) k.box(0, 0, (n - i) * .32 - .16, w, h - h * (n - i - .2) / n * 1 + 0.001 > 0 ? h * (i + 1) / n : .1, .34, st[i % 4], S.hewn); });
  // paved walk from the gate to the south wall
  for (let z = -73, i = 0; z < 74; z += 1.25, i++) if (Math.abs(((z + 200) % 200) - 0) > -1) for (let j = 0; j < 3; j++) if (![[-41, -13], [1, 27]].some(([a, b]) => z > a && z < b)) k.box((j - 1) * 1.36, G(0, z) - .02, z, 1.3, .12 + .015 * h2(i, j), 1.19, mul('#7f7566', .8 + .3 * h2(i * 3, j)), S.hewn);
  const L0 = kept ? .04 : .02; lawn(-83, -2.4, -72, -41, L0); lawn(2.4, 83, -72, -41, L0); lawn(-83, 83, 28, 80, L0); lawn(-83, -67, -41, 28, L0); lawn(67, 83, -41, 28, L0); lawn(-50, -2.4, -29.5, -24, L0); lawn(2.4, 50, -29.5, -24, L0); lawn(-66, -2.4, -11.5, 1.5, L0); lawn(2.4, 66, -11.5, 1.5, L0); lawn(-66, -2.4, 12.5, 16.5, L0); lawn(2.4, 66, 12.5, 16.5, L0);
  // plinths of the halls round the first and second courts
  for (const [a, b, c, d, h, q] of [[-62, -6, -40, -30, 1.15, 1], [6, 62, -40, -30, 1.15, 2], [-62, -52, -29.5, -12, 1.15, 3], [52, 62, -29.5, -12, 1.15, 4], [-50, -4, -24, -14, .8, 5], [4, 50, -24, -14, .8, 6], [-66, -8, 2, 12, 1.3, 7], [8, 66, 2, 12, 1.3, 8], [-40, 40, 17, 26, 1.6, 9], [-66, -44, 17, 26, .9, 10], [44, 66, 17, 26, .9, 11]]) k.at(0, G((a + b) / 2, (c + d) / 2), 0, 0, () => block(a, b, c, d, h, q));
  for (const [x, z, h] of [[-20, -40, 1.15], [20, -40, 1.15], [-24, 2, 1.3], [24, 2, 1.3], [0, 17, 1.6]]) k.at(0, G(x, z + 5), 0, 0, () => steps(x, z, h, PI));
  // stone footings that once carried timber columns
  for (const [x0, x1, z, Y, cx, cz] of [[-58, -10, -35, 1.15, -34, -35], [10, 58, -35, 1.15, 34, -35], [-62, -12, 7, 1.3, -37, 7], [12, 62, 7, 1.3, 37, 7], [-36, 36, 21, 1.6, 0, 21.5]]) for (let x = x0; x <= x1; x += 4) for (const s of [-1, 1]) { const g = h2(x, z, s) > .8, y = Y + G(cx, cz); k.box(x, y - .05, z + s * 3, .75, g ? .2 : .35, .75, mul(st[2], .9 + .3 * h2(x, s)), S.hewn); if (!g) k.add('cyl', x, y + .36, z + s * 3, .26, .14, .26, st[1], S.hewn); }
  // two sunk cisterns with railings, and the sixteen-petalled fountain
  for (const s of [-1, 1]) k.at(s * 22, G(s * 22, -57), -57, 0, () => { for (const [x, z, w, d] of [[0, -3.7, 9, .8], [0, 3.7, 9, .8], [-4.1, 0, .8, 6.6], [4.1, 0, .8, 6.6]]) k.box(x, -.5, z, w, .78, d, st[0], S.hewn); k.box(0, -.5, 0, 7.6, .55, 6.7, '#3f4335', S.hewn); k.lathe([[1.4, 0], [1.5, .3], [1.2, .42], [.3, .45], [.2, .9], [.5, 1.05], [0, 1.1]], 20, 0, 0, 0, st[3], S.hewn); if (kept) for (const [x, z, L, r] of [[0, -4.2, 9.2, 0], [0, 4.2, 9.2, 0], [-4.6, 0, 8.4, PI / 2], [4.6, 0, 8.4, PI / 2]]) k.at(x, 0, z, r, () => { k.box(0, 1.02, 0, L, .07, .08, '#33312e', S.iron); k.box(0, .28, 0, L, .05, .06, '#33312e', S.iron); for (let i = 0; i <= L / .2; i++) k.box(-L / 2 + i * .2, .05, 0, i % 10 ? .025 : .08, i % 10 ? 1 : 1.15, i % 10 ? .025 : .08, '#33312e', S.iron); }); });
  k.at(-46, G(-46, -57) + .12, -57, 0, () => { const C = '#8d8068'; k.lathe([[7.2, -.3], [7.2, .35], [7, .42], [6.6, .42], [6.5, .1], [0, .05]], 48, 0, 0, 0, C, S.hewn); for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI; k.at(0, 0, 0, a, () => { k.add('ball', 0, .34, 4.9, .82, .16, 1.5, mul(C, i % 2 ? .85 : 1.02), S.hewn, -.16); k.box(0, .3, 4.2, .05, .26, 2.6, mul(C, .7), S.hewn, 0); }); } k.lathe([[2.6, .05], [2.7, .4], [2.3, .55], [.9, .5], [.6, .8], [1, 1], [.9, 1.08], [0, 1]], 32, 0, 0, 0, C, S.hewn); });
  const R = (() => { let n = 7; return () => h2(n++, 4.7); })();
  if (kept) for (let i = 0; i < 34; i++) { const s = i % 2 ? 1 : -1, x = s * (3.6 + (i % 5) * 7), z = -68 + Math.floor(i / 5) * 21; if (Math.abs(z + 57) < 7 && Math.abs(Math.abs(x) - 22) < 6) continue; const y = [[-40, -30, 6, 62, 1.15], [2, 12, 8, 66, 1.3]].some(([a, b, c, d]) => z > a && z < b && Math.abs(x) > c && Math.abs(x) < d) ? 1.1 : 0; mass(k, R, x, y + G(x, z) + .55, z, .5, .55, LEAF.shrub, 26); }
  const tree = (x, z, h, kind) => { const w = '#55432f', r = h * .035; k.rod([x, -.3, z], [x + .2, h * .35, z + .1], r, w, M.wood); for (let i = 0; i < 5; i++) { const a = i * 1.26 + x; k.rod([x + .2, h * .33, z + .1], [x + Math.cos(a) * h * .22, h * .62 + (i % 2) * .6, z + Math.sin(a) * h * .22], r * .5, w, M.wood); } for (let i = 0; i < 11; i++) { const a = i * 2.4, q = i ? h * (.1 + (i % 4) * .055) : 0; mass(k, R, x + Math.cos(a) * q, h * (.62 + (i % 4) * .09), z + Math.sin(a) * q, h * .13, 1.2, kind, 20); } };
  for (let i = 0; i < (kept ? 22 : 9); i++) { const e = i / (kept ? 22 : 9), s = i % 3; const [x, z] = s === 0 ? [-80, -60 + e * 125] : s === 1 ? [80, -60 + e * 125] : [-70 + e * 140, 68]; const tx = x + 3 * h2(i, 1); k.at(0, G(tx, z), 0, 0, () => tree(tx, z, 6.5 + 4.5 * h2(i, 2), i % 4 ? LEAF.neem : LEAF.banyan)); }
  if (!kept) for (let i = 0; i < 60; i++) { const x = (h2(i, 5) - .5) * 140, z = (h2(i, 6) - .5) * 130; k.add('blob', x, G(x, z) + .06, z, .3 + .5 * h2(i, 7), .22, .3 + .4 * h2(i, 8), st[i % 4], S.hewn, 0, i); if (i % 3 === 0) mass(k, R, x + 1, G(x, z) + .5, z, .6, .8, LEAF.shrub, 14); }
}
