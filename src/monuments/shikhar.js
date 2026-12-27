// The Maratha temple tower in brick and lime: square storey of niches, corner turrets, round-shouldered drums ringed with
// little domes, and a ribbed bulb with its finial. Used for every Peshwa-period temple, in stone, limewash or later paint.
import { M } from '../kit.js';
import { S, rgb, mix, mul, h2, n2, fb, sm, face, sheet, plane, cusped, cut, band } from './masonry.js';
import { ring } from './timber.js';
const PI = Math.PI;
export const MARATHA = {
  lime: { body: '#cfc5af', trim: '#bcae93', niche: '#b7a98e', line: '#a89a80', gold: '#cabd9f', goldMat: M.wall, dome: '#cabd9f' },
  stone: { body: '#6f675d', trim: '#625a50', niche: '#575047', line: '#544c44', gold: '#b98f3a', goldMat: M.metal, dome: '#7a7166', mat: 'hewn' },
  paint: { body: '#cf921c', trim: '#b4501a', niche: '#d6a126', line: '#5a606c', gold: '#a8842c', goldMat: M.gloss, dome: '#cf981f' },
  rose: { body: '#c96a4a', trim: '#b0402c', niche: '#d9a27c', line: '#d9c39a', gold: '#c0953a', goldMat: M.gloss, dome: '#d98a5a' },
};
const aged = (c, age, seed) => (u, v) => mul(mix(rgb(c), '#4a443b', age * .75 * sm(.5, .8, fb(u * 1.1 + seed, v * .5 + seed))), .9 + .18 * n2(u * 2 + seed, v * 2));

// fluted bulb: prof [[r,y],…] from the bottom up, n ribs of depth e
export function ribbed(k, x, y, z, prof, n, e, c, mat = M.wall, age = 0, seed = 1) { const N = n * 4, A = aged(c, age, seed); sheet(k, N, prof.length - 1, (i, j) => { const a = i / N * 2 * PI, [r, h] = prof[j], q = r * (1 - e * (1 - Math.abs(Math.sin(a * n / 2)))); return [x + Math.sin(a) * q, y + h, z + Math.cos(a) * q]; }, (i, j) => mul(A(i / N * 6, prof[j][1]), .72 + .34 * Math.abs(Math.sin(i / N * PI * n))), mat); }
// small ribbed dome with a spike, radius r
export function domelet(k, x, y, z, r, c, mat = M.wall, age = 0, ribs = 10) { ribbed(k, x, y, z, [[r * .7, 0], [r * .98, r * .22], [r, r * .5], [r * .8, r * .85], [r * .42, r * 1.12], [r * .1, r * 1.28], [r * .1, r * 1.45], [0, r * 1.95]], ribs, .16, c, mat, age, x + z); }
export const bulbProfile = (r) => [[r * .72, 0], [r * .62, r * .1], [r * .66, r * .22], [r * .9, r * .3], [r * .7, r * .38], [r * .92, r * .6], [r * 1.02, r * .95], [r * .98, r * 1.28], [r * .78, r * 1.6], [r * .45, r * 1.82], [r * .2, r * 1.92]];
export function kalash(k, x, y, z, r, c, mat) { k.lathe([[r * .2, 0], [r * .3, r * .06], [r * .13, r * .16], [r * .24, r * .34], [r * .2, r * .5], [r * .08, r * .58], [r * .13, r * .68], [r * .11, r * .9], [0, r * 1.45]], 14, x, y, z, c, mat); }
// a pilaster of stacked pots between niches
const pots = (k, x, y, z, h, r, c, c2, mat, age) => { k.box(x, y, z, r * 2.1, h * .07, r * 2.1, c2, mat); const n = 4; for (let i = 0; i < n; i++) { const q = h * .8 / n; k.lathe([[r * .5, 0], [r * .95, q * .3], [r, q * .5], [r * .85, q * .75], [r * .5, q * .92], [r * .6, q]], 9, x, y + h * .07 + i * q, z, mul(c, .88 + .2 * h2(i, x, z)), mat); } k.box(x, y + h * .87, z, r * 2.2, h * .06, r * 2.2, c2, mat); domelet(k, x, y + h * .93, z, r * .95, c, mat, age, 8); };
// niche with a lobed head, slightly sunk, framed and hooded: origin bottom centre, wall at z=0
function niche(k, w, h, o, round) {
  const m = o.m, q = cusped(w * .3, h * .2, 3, .12), P = [[w * .3, h * .16], ...q.map(([a, b]) => [a, h * .56 + b]), ...q.slice(0, -1).reverse().map(([a, b]) => [-a, h * .56 + b]), [-w * .3, h * .16]], hd = round ? [[w * .47, .02], [w * .47, h * .62], ...Array.from({ length: 8 }, (_, i) => { const t = i / 7 * PI; return [Math.cos(t) * w * .47, h * .62 + Math.sin(t) * h * .34]; }), [-w * .47, h * .62], [-w * .47, .02]] : [[w * .47, .02], [w * .47, h * .9], [-w * .47, h * .9], [-w * .47, .02]];
  cut(k, hd, [P.slice().reverse()], 0, 0, 0, .1, mul(o.trim, .92 + .16 * h2(w, h)), m); face(k, [[-w * .31, h * .14, .0], [w * .31, h * .14, .0], [w * .31, h * .8, .0], [-w * .31, h * .8, .0]], o.niche, m); k.box(0, h * .1, .06, w * .74, h * .05, .1, o.body, m);
  if (round) { const n = 9; for (let i = 0; i < n; i++) { const a = i / (n - 1) * PI, b = Math.min(PI, (i + 1) / (n - 1) * PI), p = (t, r, z) => [Math.cos(t) * w * r, h * .62 + Math.sin(t) * h * r * .74, z]; if (i < n - 1) { face(k, [p(a, .47, .05), p(a, .54, .16), p(b, .54, .16), p(b, .47, .05)], o.body, m); face(k, [p(a, .54, .16), p(a, .56, -.05), p(b, .56, -.05), p(b, .54, .16)], mul(o.body, 1.05), m); } } }
}
// tower standing on y, square base of side w, total height H to the tip
export function shikhar(k, x, y, z, w, H, opt = {}) {
  const o = { age: .5, seed: 1, turrets: true, n: 5, ...opt }, m = o.m = o.mat === 'hewn' ? S.hewn : M.wall, a = o.age, c = (n) => mul(mix(rgb(o[n]), '#5a5247', a * .25), 1), B = c('body'), T = c('trim'), L = c('line'), G = o.gold; o.body = B; o.trim = T; o.niche = c('niche');
  k.at(x, y, z, 0, () => {
    const u = H / 10.4, h1 = 1.55 * u; let q = 0; // plain base, then the square storey
    ring(k, 0, 0, 0, w, w, [[.0, 0], [.0, .42 * u], [.05, .46 * u], [.05, .56 * u], [-.08, .72 * u]], (j) => (j === 1 ? B : L), m); q = .7 * u; const w1 = w * .9, n = o.n, b = w1 / n;
    for (let s = 0; s < 4; s++) k.at(0, q, 0, s * PI / 2, () => { k.box(0, 0, w1 / 2 - .2, w1, h1, .3, mul(T, .8), m); k.at(0, 0, w1 / 2, 0, () => { for (let i = 0; i < n; i++) k.at(-w1 / 2 + (i + .5) * b, 0, 0, 0, () => { niche(k, b * .92, h1 * .86, o); sheet(k, 8, 3, (p, r) => { const t = p / 8 * PI; return [Math.cos(PI - t) * b * .4 * (1 - r * .28), h1 * .86 + r * .09 * h1 + Math.sin(t) * .02, .16 * (1 - r / 3) - .05]; }, () => o.dome, m); k.add('cone', 0, h1 * 1.12, 0, .035 * u, .16 * u, .035 * u, B, m); }); for (let i = 0; i <= n; i++) if (i < n) pots(k, -w1 / 2 + i * b, 0, .05, h1 * 1.02, b * .13, B, T, m, a); }); });
    k.box(0, q, 0, w1 - .3, h1 * 1.02, w1 - .3, mul(T, .7), m); q += h1 * .98; ring(k, 0, q, 0, w1 * .94, w1 * .94, [[0, 0], [.03, .05 * u], [.0, .16 * u], [.07, .2 * u], [.07, .27 * u], [-.4, .3 * u]], (j) => (j % 2 ? L : T), m); q += .28 * u; const base = q;
    // two drums, the upper one smaller, each ringed by hooded niches and domes
    for (const [r, h, N] of [[w * .335, 1.85 * u, 12], [w * .255, 1.4 * u, 12]]) { band(k, N, [[r * 1.03, 0], [r * 1.06, .06 * u], [r * 1.02, .16 * u], [r * 1.02, .3 * u]], L, m); const y0 = q + .28 * u, bw = 2 * r * Math.tan(PI / N); k.at(0, q, 0, 0, () => k.lathe([[r * .97, 0], [r * .97, h], [r * .6, h + .5 * u]], 24, 0, 0, 0, mul(T, .75), m)); k.at(0, q, 0, 0, () => band(k, N, [[r * 1.02, 0], [r * 1.07, .07 * u], [r * 1.02, .14 * u], [r * 1.02, .28 * u], [r * .98, .3 * u]], L, m)); for (let i = 0; i < N; i++) { const t = i / N * 2 * PI; k.at(Math.sin(t) * r, y0, Math.cos(t) * r, t, () => { niche(k, bw, h * .92, o, true); domelet(k, 0, h * .9, -.12, bw * .3, o.dome, m, a); }); const t2 = t + PI / N; k.at(Math.sin(t2) * r * 1.06, y0, Math.cos(t2) * r * 1.06, t2, () => pots(k, 0, 0, 0, h * .78, bw * .12, B, T, m, a)); } q = y0 + h * 1.0; }
    const R = w * .155; k.lathe([[w * .235, -.35 * u], [w * .2, .05 * u], [R * .8, .22 * u]], 24, 0, q, 0, L, m); q += .12 * u; ribbed(k, 0, q, 0, bulbProfile(R * 1.05), 22, .07, G, o.goldMat, o.goldMat === M.wall ? a : 0, o.seed); kalash(k, 0, q + R * 2, 0, R * 1.05, G, o.goldMat);
    if (o.turrets) for (const s of [-1, 1]) for (const p of [-1, 1]) k.at(s * w1 * .385, base, p * w1 * .385, 0, () => { const r = w * .082, h = 2.3 * u; band(k, 8, [[r * 1.18, 0], [r * 1.22, .08 * u], [r, .14 * u], [r, h * .5], [r * 1.12, h * .53], [r * 1.12, h * .57], [r, h * .6], [r, h * .82], [r * 1.18, h * .86], [r * 1.22, h * .92], [r * .8, h * .97]], (i) => T, m); for (let i = 0; i < 8; i++) k.at(0, 0, 0, i * PI / 4, () => { k.box(0, h * .1, r, r * .5, h * .37, .02, B, m); k.box(0, h * .63, r, r * .5, h * .17, .03, B, m); k.box(0, h * .66, r + .012, r * .22, h * .11, .03, T, m); }); ribbed(k, 0, h * .95, 0, bulbProfile(r * 1.05), 14, .08, G, o.goldMat, a * .5, s + p); kalash(k, 0, h * .95 + r * 2, 0, r * 1.05, G, o.goldMat); });
  });
}
