// Maratha fort and wada parts: many-sided bastion, curtain wall, turned timber column, cusped arcade, spiked gate leaves.
import { M } from '../kit.js';
import { F as LEAF, card } from '../fronds.js';
import { S, rgb, mix, mul, h2, n2, fb, sm, face, sheet, plane, pointed, cusped, opening, slit, ashlar, lining, trim, course, band, cut } from './masonry.js';
const PI = Math.PI;
export const DARKSTONE = ['#6a625a', '#766b61', '#615853', '#7f7265', '#705f5b', '#887a68', '#676461'], WARMSTONE = ['#8d7e66', '#99896c', '#7e705a', '#876f60', '#93866f', '#766b5d'], INK = '#0b0908', TEAK = '#6a4529', TEAK2 = '#4b2f1c';
export const LINE = ['#6d6458', '#7a6f60'];

// long dark runs of rain: under slits, below mouldings, uneven along the wall. v is measured up, top is where they start
export const runs = (top, seed, slits = [], age = 1) => (u, v) => {
  if (age < .05) return .12 * fb(u * .7, v * .7); const d = Math.max(0, top - v), c = sm(.42, .74, n2(u * 1.35 + seed * 9, seed)) * (1 - sm(1.5, 7.5 * (.5 + n2(u * .9, seed + 4)), d)); let s = 0;
  for (const q of slits) { const e = Math.abs(u - q.cx + .06 * Math.sin(v * 2.3)); if (v < q.base + .1) s = Math.max(s, sm(.42, .05, e) * (1 - sm(2, 8, q.base - v)) * .95); }
  return Math.min(.95, (Math.max(c * .95, s) + .28 * sm(.45, .8, fb(u * .5 + seed, v * .5)) + .35 * sm(1.1, 0, v)) * age);
};

// R across the flats, h to the string course. Origin on the ground at its centre; facet 0 looks along +z
export function bastion(k, { R = 7, h = 11, n = 16, para = 2.6, age = 1, seed = 1, fine = true, from = 0, to = n, tones = DARKSTONE, win = 2, lean = .035, foot = -1.2 } = {}) {
  const hw = R * Math.tan(PI / n), b = h * lean;
  for (let i = from; i < to; i++) {
    const a = i / n * 2 * PI, s = Math.sin(a), c = Math.cos(a), at = (u, v, d = 0) => { const q = R + b * Math.max(0, 1 - v / h), r = q + d, w = u * q / R; return [s * r + c * w, v, c * r - s * w]; };
    const S1 = [slit(-hw / 2, h - 2.6, .15, 1.35), slit(hw / 2, h - 2.6, .15, 1.35)], sd = seed * 13 + i, dirt = runs(h - .4, sd, S1, age), shade = (u, v) => dirt(u, v);
    ashlar(k, at, { u0: -hw, u1: hw, v0: foot, v1: h - .42, tones, holes: S1, shade, patch: age > .6 ? (u, v) => .75 * sm(.66, .7, fb(u * .55 + sd * 3.3, v * .8)) * sm(4.2, 2.2, v) : null, age, seed: sd, fine, course: .44 }); for (const q of S1) { lining(k, at, q.line, -.01, -.5, '#2a2522'); face(k, [at(q.cx - .08, q.base, -.5), at(q.cx + .08, q.base, -.5), at(q.cx + .08, q.top, -.5), at(q.cx - .08, q.top, -.5)], INK, M.plain); }
    // breastwork: arched look-out in every other face, short slits in the rest
    const P = (u, v, d = 0) => at(u, v, d - .02), hs = (i + 100) % win === 0 ? [opening(0, h + .75, h + 1.35, pointed(.3, .32, 5)), slit(-hw * .66, h + .8, .09, .55), slit(hw * .66, h + .8, .09, .55)] : [slit(-hw * .5, h + .8, .09, .55), slit(0, h + .8, .09, .55), slit(hw * .5, h + .8, .09, .55)];
    ashlar(k, P, { u0: -hw, u1: hw, v0: h + .3, v1: h + para - .28, tones, holes: hs, shade: runs(h + para, sd + 5, [], age), age, seed: sd + 3, fine, course: .4 });
    for (const q of hs) { lining(k, P, q.line, -.01, -.55, mul(tones[1], .62)); if (q.top - q.base < .6) face(k, [P(q.cx - .06, q.base, -.4), P(q.cx + .06, q.base, -.4), P(q.cx + .06, q.top, -.4), P(q.cx - .06, q.top, -.4)], INK, M.plain); } const W = hs.map((q) => ({ ...q })), B = (u, v, d = 0) => { const p = P(-u, v, -.55 - d); return p; };
    ashlar(k, B, { u0: -hw * (R - .55) / R, u1: hw * (R - .55) / R, v0: h, v1: h + para - .28, tones, holes: W.map((q) => ({ ...q, hole: (x, y) => { const g = q.hole(x, y); return g && [-g[2], -g[3], -g[0], -g[1]]; } })), age: age * .5, seed: sd + 7, fine: false, course: .5, len: [.7, 1.4] });
  }
  const C = (i, y) => mul(LINE[0], .72 + .5 * n2(i * .8, y * 2 + seed) * (1.2 - .5 * age));
  band(k, n, [[R - .02, h - .44], [R + .1, h - .4], [R + .13, h - .3], [R + .05, h - .22], [R + .05, h - .12], [R + .2, h - .02], [R + .24, h + .08], [R + .2, h + .16], [R + .02, h + .3]], C, S.hewn, from, to);
  band(k, n, [[R - .05, h + para - .3], [R + .08, h + para - .26], [R + .1, h + para - .14], [R - .02, h + para - .02], [R - .3, h + para + .03], [R - .58, h + para - .04], [R - .6, h + para - .3]], C, S.hewn, from, to);
  k.add('cyl', 0, h - .15, 0, R - .3, .3, R - .3, '#8a8072', S.hewn);
}

// Curtain wall seen from its outer face (+z), running from x=0 to x=L. top(u) is its height: it may step or slope.
export function curtain(k, L, { top = () => 6, base = 2.3, thick = 2.6, age = 1, seed = 1, fine = true, tones = DARKSTONE, brick = '#7c5f50', slits = 1.9, foot = -1.2, line = 1.75, lime = .55 } = {}) {
  const at = plane(0, 0, 0), dirt = runs(base + 2.5, seed, [], age * .8); ashlar(k, (u, v, d = 0) => at(u, v, d + .12), { u0: 0, u1: L, v0: foot, v1: base, tones, shade: dirt, age, seed, fine, course: .4 });
  course(k, at, 0, L, base, [[.13, 0], [.17, .05], [.15, .14], [0, .2]], mul(LINE[1], .8)); face(k, [at(0, -5, .1), at(L, -5, .1), at(L, foot, .1), at(0, foot, .1)], '#4c4741', M.stone);
  // brick above, with the lime coat fallen away in places and an uneven, rain-eaten face
  const us = [], st = fine ? .5 : 1.1, SL = []; if (slits) for (let u = slits * .7; u < L - .6; u += slits) SL.push(u); for (let u = 0; u < L - .02; u += st) us.push(u); us.push(L); for (const u of SL) us.push(u - .055, u + .055); us.sort((a, b) => a - b); const U = us.filter((u, i) => !i || u - us[i - 1] > .03 || SL.some((s) => Math.abs(Math.abs(u - s) - .055) < 1e-6)), nv = fine ? 13 : 7;
  const y0 = base + .18, V = (i, j) => { const t = top(U[i]), a = t - 1.35, b = t - .45; return j === nv ? t : j === nv - 1 ? b : j === nv - 2 ? a : y0 + (a - y0) * j / (nv - 2); }, open = (i) => SL.some((s) => U[i] >= s - .056 && U[i] < s + .05);
  const RB = rgb(brick), LM = rgb('#c9bda4'), GR = rgb('#5d554c'); sheet(k, U.length - 1, nv, (i, j) => { const u = U[i], v = V(i, j), e = fb(u * .8 + seed, v * .9); return at(u, v, (j === nv ? 0 : (e - .5) * .09 * age) - (v > top(u) - .5 ? .02 : 0)); }, (i, j) => { const u = U[i], v = V(i, j), p = sm(.62 - lime * .3, .74 - lime * .2, fb(u * .33 + seed * 3, v * .5 + 2)) * (1 - .5 * age * n2(u, v)); let c = mix(RB, LM, p * .8); c = mix(c, GR, sm(.4, .75, fb(u * .6 + 9, v * .3 + seed)) * .75 * age); return mul(c, .8 + .3 * n2(u * 1.7, v * 1.3) - .3 * dirt(u, v)); }, M.brick, (i, j) => j === nv - 2 && open(i));
  for (const s of SL) { const t = top(s), q = slit(s, t - 1.35, .11, .9); lining(k, at, q.line, .02, -.5, '#1c1512', M.plain); face(k, [at(s - .055, q.base, -.5), at(s + .055, q.base, -.5), at(s + .055, q.top, -.5), at(s - .055, q.top, -.5)], INK, M.plain); }
  let u = 0; while (u < L - .05) { const e = Math.min(L, u + 1.2 + h2(u, seed)), t0 = top(u), t1 = top(e), z = age > .5 && h2(u * 3, seed + 2) > .93 ? -.16 : 0, c = mul(LINE[0], .75 + .4 * h2(u, 5)), a = (x, y, d) => at(x, y + z, d); // coping stones, a few lost
    face(k, [a(u, t0, .1), a(e, t1, .1), a(e, t1 + .16, .06), a(u, t0 + .16, .06)], c, S.hewn); face(k, [a(u, t0 + .16, .06), a(e, t1 + .16, .06), a(e, t1 + .2, -.62), a(u, t0 + .2, -.62)], mul(c, 1.15), S.hewn); face(k, [a(u, t0 + .2, -.62), a(e, t1 + .2, -.62), a(e, t1 - 1.5, -.62), a(u, t0 - 1.5, -.62)], c, M.oldbrick); face(k, [a(u, t0, .0), a(e, t1, .0), a(e, t1, .1), a(u, t0, .1)], mul(c, .6), S.hewn); if (z) for (const [x, s] of [[u, -1], [e, 1]]) face(k, s > 0 ? [a(x, t1, .1), a(x, t1, -.62), a(x, t1 + .2, -.62), a(x, t1 + .16, .06)] : [a(x, t0, -.62), a(x, t0, .1), a(x, t0 + .16, .06), a(x, t0 + .2, -.62)], c, S.hewn); u = e; }
  if (line) for (let q = 0; q < L - .1; q += 2.4) { const e = Math.min(L, q + 2.4), y = Math.min(top(q), top(e)) - line; if (y > base + .9) course(k, at, q, e, y, [[0, 0], [.09, .04], [.09, .14], [0, .2]], mul('#7e6a58', .85)); }
  // walk behind the breastwork, and the yard side
  const nb = Math.max(1, Math.round(L / 6)); for (let i = 0; i < nb; i++) { const a = L * i / nb, b = L * (i + 1) / nb, ta = top(a) - 1.5, tb = top(b) - 1.5; face(k, [at(a, ta, -.6), at(b, tb, -.6), at(b, tb, -thick), at(a, ta, -thick)], '#8d8271', M.earth); face(k, [at(b, -5, -thick), at(a, -5, -thick), at(a, 1.4, -thick), at(b, 1.4, -thick)], '#5f5850', M.stone); face(k, [at(b, 1.4, -thick), at(a, 1.4, -thick), at(a, ta, -thick), at(b, tb, -thick)], brick, M.oldbrick); }
  for (const [x, f] of [[0, 1], [L, 0]]) { const t = top(x), P = [at(x, -2, 0), at(x, t, 0), at(x, t, -thick), at(x, -2, -thick)]; face(k, f ? P : P.reverse(), brick, M.oldbrick); }
}

// pipal and grass that have rooted in the joints
export function saplings(k, at, L, y, n, seed, big = 1) { for (let i = 0; i < n; i++) { const u = L * h2(i * 3.1, seed), v = y(u), s = big * (.35 + .8 * h2(i, seed + 1)), p = at(u, v, -.1); for (let j = 0; j < 7; j++) { const a = h2(i, j, seed) * 6.28, r = s * .4 * h2(j, i, 2); card(k, p[0] + Math.cos(a) * r, p[1] + s * .35 * h2(j, i), p[2] + Math.sin(a) * r, Math.cos(a), .5, Math.sin(a), s * .8, s * .8, i % 3 ? LEAF.banyan : LEAF.shrub, .5 + .3 * h2(j, 3), a); } } }

// turned teak column on a lotus foot, fluted shaft, bell capital, block and bracket: total height H, spacing free
export function column(k, x, y, z, H, { r = .13, c = TEAK, square = .17, bracket = 0, side = 0, seg = 16 } = {}) {
  if (k.light) seg = 5;
  const q = H / 2.6, mat = S.teak, f = .92 + .2 * h2(x, z, y), C = mul(c, f); k.box(x, y, z, square * 2.1, .13 * q, square * 2.1, C, mat); k.box(x, y + .13 * q, z, square * 1.8, .1 * q, square * 1.8, mul(C, .85), mat);
  k.lathe([[square * .8, .23 * q], [r * 1.5, .3 * q], [r * 1.75, .38 * q], [r * 1.3, .5 * q], [r * .92, .56 * q], [r * 1.12, .6 * q], [r * 1.12, .63 * q], [r * .95, .67 * q]], seg, x, y, z, C, mat);
  const n = seg, o = [.68 * q, 1.62 * q], R = (t) => r * (1 - .3 * t); const nj = k.light ? 1 : 4; sheet(k, n * 2, nj, (i, j) => { const t = j / nj, a = i / (n * 2) * 2 * PI, e = R(t) * (i % 2 ? .86 : 1); return [x + Math.sin(a) * e, y + o[0] + (o[1] - o[0]) * t, z + Math.cos(a) * e]; }, (i, j) => mul(C, i % 2 ? .68 : 1.05), mat);
  k.lathe([[r * .72, 1.6 * q], [r * .98, 1.64 * q], [r * .98, 1.67 * q], [r * .74, 1.71 * q], [r * .8, 1.76 * q], [r * 1.35, 1.88 * q], [r * 1.5, 1.94 * q], [r * 1.2, 1.99 * q]], seg, x, y, z, C, mat); k.box(x, y + 1.98 * q, z, square * 1.9, .1 * q, square * 1.9, C, mat); k.box(x, y + 2.08 * q, z, square * 1.35, H - 2.08 * q, square * 1.35, mul(C, .92), mat);
  for (const s of side ? [side] : bracket ? [-1, 1] : []) k.at(x, y + 2.08 * q, z, s > 0 ? 0 : PI, () => cut(k, [[square * .6, 0], [square * 1.25, .04], [square * 1.5, .12], [square * 1.35, .17], [square * 1.8, .2], [square * 2.1, .28], [square * 2.05, .34], [square * .6, .42]].map(([a, b]) => [a, b * q]), null, 0, 0, 0, .09, C, mat));
}
// cusped timber arch filling a bay of width w between columns, crown at height h below its beam
export function cuspArch(k, x, y, z, w, h, { c = TEAK, thick = .07, cusps = 5, deep = .14, mat = S.teak, above = .16, ry = 0 } = {}) {
  const half = cusped(w / 2, h, cusps, deep), R = half.map(([a, b]) => [a, b]), Lf = half.slice(0, -1).reverse().map(([a, b]) => [-a, b]), T = h * 1.1 + above; cut(k, [[w / 2 + .02, 0], [w / 2 + .02, T], [-w / 2 - .02, T], [-w / 2 - .02, 0], ...Lf.reverse().map((p) => p), ...R.slice().reverse()], null, x, y, z, thick, c, mat, ry);
}
// lattice rail
export function jali(k, x, y, z, w, h, c = TEAK, ry = 0) { k.at(x, y, z, ry, () => { k.box(0, 0, 0, w, .06, .08, c, S.teak); k.box(0, h - .06, 0, w, .06, .09, c, S.teak); const n = Math.round(w / .13), H = h - .12; for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const u = -w / 2 + (i + .5) * w / n, a = Math.atan2(w / n * 1.9, H) * s; k.add('box', u, h / 2, s * .008, .022, H / Math.cos(a) * .98, .016, mul(c, s > 0 ? 1 : .8), S.teak, 0, 0, a); } }); }

// one leaf of an elephant-proof gate: iron-bound, spiked, its head cut to the arch. Hinge at x=0; dir is the way it runs
export function leaf(k, w, op, dir, { spikes = true, wicket = false, open = 0 } = {}) {
  const H0 = op.spring - op.base, X = (y) => Math.max(.02, w - .04), cap = (x) => { const d = w - x; let y = 0; const f = op.half; for (let i = 1; i < f.length; i++) if (d <= f[i - 1][0] && d >= f[i][0]) { const t = (f[i - 1][0] - d) / (f[i - 1][0] - f[i][0] || 1); y = f[i - 1][1] + (f[i][1] - f[i - 1][1]) * t; } return H0 + (d <= 0 ? f[f.length - 1][1] : y); };
  const n = 12, IR = '#3b2f2c', IR2 = '#2c2422', P = []; P.push([0, .04]); P.push([w - .03, .04]); for (let i = 0; i <= n; i++) { const x = (w - .03) * (1 - i / n); P.push([x, cap(x) - .05]); } const wk = wicket && [[w * .3, .32], [w * .3, 1.95], [w * .3 + .85, 1.95], [w * .3 + .85, .32]];
  k.at(0, 0, 0, dir > 0 ? open : -open, () => {
    const m = (x) => dir * x, out = dir > 0 ? P : P.map(([a, b]) => [-a, b]).reverse(); cut(k, out, wk && [wk.map(([a, b]) => [m(a), b])], 0, 0, 0, .14, IR, S.iron);
    if (wk) { k.box(m(w * .3 + .425), .3, -.05, .85, 1.66, .03, '#050404', M.plain); for (const [a, b, c, d] of [[w * .3 - .05, .27, .1, 1.76], [w * .3 + .9, .27, .1, 1.76]]) k.box(m(a), b, .08, c, d, .05, IR2, S.iron); k.box(m(w * .3 + .425), 1.95, .08, 1.04, .1, .05, IR2, S.iron); k.at(m(w * .3), .34, 0, dir * 1.25, () => k.box(m(.41), 0, 0, .8, 1.58, .06, IR, S.iron)); }
    const free = (x, y) => !wk || x < w * .3 - .12 || x > w * .3 + .97 || y > 2.12;
    for (let y = .22, r = 0; y < H0 + op.half.at(-1)[1] - .3; y += .29, r++) { // overlapping plates, each lap held by a row of studs
      let e = w - .12; while (e > .2 && cap(w - e) < y + .12) e -= .06; const a = w - .1 - e + .04; if (y > 2.15 || !wk) k.box(m((w - .16 + a) / 2), y, .075, w - .16 - a, .035, .02, IR2, S.iron); const s = Math.floor((w - .3 - a) / .19); for (let i = 0; i <= s; i++) { const x = a + .08 + i * .19; if (free(x, y)) k.add('ball2', m(x), y + .017, .09, .026, .026, .022, '#5a4c46', S.iron); } }
    if (spikes) for (let r = 0; r < 8; r++) for (let i = 0; i < 9; i++) { const x = .3 + i * (w - .62) / 8, y = 2.32 + r * .25, z = .09; k.add('ball2', m(x), y, z, .05, .05, .025, IR2, S.iron); k.add('cone', m(x), y - .02, z + .155, .024, .32, .024, '#4a403c', S.iron, PI / 2 + .1); }
    for (let y = .15; y < H0 + op.half.at(-1)[1] - .35; y += .3) { k.add('ball2', m(w - .1), y, .1, .085, .085, .05, IR2, S.iron); k.add('cone', m(w - .1), y, .17, .03, .1, .03, '#5a4c46', S.iron, PI / 2); } k.box(m(w - .1), .04, .08, .15, H0 + op.half.at(-1)[1] - .3, .03, IR, S.iron);
    for (let y = .15; y < H0 - .1; y += .26) k.add('ball2', m(.09), y, .1, .06, .06, .04, IR2, S.iron); for (let i = 1; i < 10; i++) { const x = (w - .15) * i / 10; k.add('ball2', m(x), cap(x) - .16, .1, .055, .055, .04, IR2, S.iron); } k.add('ring', m(w * .82), 1.35, .14, .11, .11, .2, '#6b5b52', S.iron);
  });
}
