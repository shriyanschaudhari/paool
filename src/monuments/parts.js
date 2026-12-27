// Pieces shared by the later temples, palaces and public buildings: round arches, balustrades, finials, stepped and curved spires.
import { M } from '../kit.js';
import { S, rgb, mix, mul, h2, n2, fb, sm, face, sheet, plane, cut, band, trim, lining, opening } from './masonry.js';
import { ribbed, domelet, kalash, bulbProfile } from './shikhar.js';
const PI = Math.PI;
export const round = (hw, n = 9, rise = hw) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * PI / 2; return [i === n ? 0 : hw * Math.cos(t), rise * Math.sin(t)]; });
// weathered stone or lime for whole walls: soot under ledges, runs of rain, lighter where the sun bleaches
export const weather = (c, seed = 1, v0 = 0, v1 = 6, age = .5, dark = '#3d382f') => { const C = rgb(c), D = rgb(dark), L = mul(C, 1.1); return (u, v) => { const run = sm(.52, .86, n2(u * 1.9 + seed * 7, v * .11 + seed)) * sm(-1, 3, v1 - v) , foot = sm(.8, 0, v - v0), top = sm(.9, 0, v1 - v) * sm(.35, .8, n2(u * .9, seed + 2)); return mul(mix(mix(C, L, sm(.5, .8, fb(u * .4 + seed, v * .5))), D, Math.min(.85, (run * .55 + foot * .3 + top * .5) * age)), .93 + .13 * n2(u * 1.7 + seed, v * 1.9)); }; };
// wall with one arched or square opening per hole, in one cut piece: outline W×H from the bottom centre
export function pierced(k, W, H, holes, thick, c, mat = M.wall, z = 0) { cut(k, [[-W / 2, 0], [W / 2, 0], [W / 2, H], [-W / 2, H]], holes.map((o) => o.line.slice(0, o.line.length - (Math.hypot(o.line[0][0] - o.line.at(-1)[0], o.line[0][1] - o.line.at(-1)[1]) < 1e-3 ? 1 : 0)).slice().reverse()), 0, 0, z - thick / 2, thick, c, mat); }
export const arch = (cx, base, spring, hw, rise = hw, n = 9) => opening(cx, base, spring, round(hw, n, rise));
// moulded ring round an arch, d in front of the wall
export const hood = (k, o, c, { out = .16, d = .09, z = 0, mat = M.wall, foot = true } = {}) => trim(k, plane(0, 0, z), foot ? o.line : o.line.slice(1, -1), [[0, 0], [0, d * .7], [out * .4, d], [out, d * .8], [out, 0]], c, mat);
// stone balustrade from -w/2 to w/2 on the wall line z, facing +z
export function balusters(k, x, y, z, w, h, c, { gap = .26, mat = M.wall, thick = .2, ends = true } = {}) {
  const n = Math.max(1, Math.round(w / gap)), q = h * .74; k.box(x, y, z, w, h * .12, thick, c, mat); k.box(x, y + h * .86, z, w, h * .14, thick * 1.15, c, mat);
  if (k.coarse > 2) k.box(x, y + h * .12, z, w, q, thick * .3, mul(c, .5), mat); else for (let i = 0; i < n; i++) k.lathe(k.light ? [[.05, 0], [.075, q * .3], [.035, q * .75], [.05, q]] : [[.06, 0], [.06, q * .06], [.035, q * .12], [.075, q * .32], [.06, q * .5], [.03, q * .72], [.03, q * .84], [.055, q * .92], [.055, q]], k.light ? 5 : 8, x - w / 2 + (i + .5) * w / n, y + h * .12, z, mul(c, .92 + .14 * h2(i, x, y)), mat);
  if (ends) for (const s of [-1, 1]) { k.box(x + s * w / 2, y, z, thick * 1.5, h * 1.06, thick * 1.5, c, mat); k.box(x + s * w / 2, y + h * 1.06, z, thick * 1.9, .07, thick * 1.9, c, mat); }
}
export const urn = (k, x, y, z, h, c, mat = M.wall) => k.lathe([[.16, 0], [.16, .06], [.08, .1], [.07, .16], [.17, .3], [.2, .42], [.14, .56], [.07, .62], [.09, .68], [.05, .8], [0, 1]].map(([a, b]) => [a * h, b * h]), k.light ? 6 : 10, x, y, z, c, mat);
// row of lozenges on a parapet, terracotta and white, facing +z
export function diamonds(k, x, y, z, w, h, a, b, mat = M.wall, thick = .16) { const n = Math.max(1, Math.round(w / (h * .62))), g = w / n; k.box(x, y, z - thick, w, h * .96, thick, b, mat); k.box(x, y + h * .96, z - thick * .5, w, .09, thick * 1.6, a, mat); k.box(x, y - .06, z - thick * .5, w, .1, thick * 1.7, a, mat); if (k.coarse > 2) { k.box(x, y + h * .3, z + .01, w, h * .36, .02, mix(a, b, .4), mat); return; } for (let i = 0; i < n; i++) cut(k, [[g * .42, h * .48], [0, h * .92], [-g * .42, h * .48], [0, h * .04]], null, x - w / 2 + (i + .5) * g, y, z, .07, mul(a, .85 + .25 * h2(i, x)), mat); }
// iron railing with spear heads, following the ground given by f(x)
export function spears(k, x, z, w, h, c = '#17181a', { gap = .14, f = () => 0, post = 2.4 } = {}) {
  const n = Math.round(w / post) || 1; for (let i = 0; i <= n; i++) { const X = x - w / 2 + i * w / n; k.box(X, f(X), z, .06, h + .12, .06, c, S.iron); if (i === n) break; const X2 = X + w / n, a = f(X), b = f(X2); for (const q of [.12, h - .16]) k.rod([X, a + q, z], [X2, b + q, z], .018, c, S.iron); const m = Math.round(w / n / gap * (k.light ? .5 : 1)); for (let j = 1; j < m; j++) { const t = j / m, x1 = X + (X2 - X) * t, y = a + (b - a) * t; k.rod([x1, y + .06, z], [x1, y + h, z], k.light ? .014 : .009, c, S.iron); if (!k.light) k.add('cone', x1, y + h + .05, z, .02, .11, .02, c, S.iron); } }
}
// a tower of stages, N-sided: each stage a ring of arched niches between little shafts, a heavy ledge and domelets on it.
// list: [{ r, h, per, fig }], from the bottom; col: { body, trim, niche, dark, dome }
export function stages(k, x, y, z, N, list, col, { mat = M.wall, age = .4, seed = 1, turn = 0, pins = true } = {}) {
  k.at(x, y, z, turn, () => { let q = 0; const A = weather(col.body, seed, 0, 20, age); for (const [t, s] of list.entries()) {
    const g = 1 / Math.cos(PI / N), side = 2 * s.r * Math.tan(PI / N), nx = list[t + 1], r2 = nx ? nx.r : s.r * .7, led = s.led ?? .3, hh = s.h - led * 1.25, b = side / s.per;
    band(k, N, [[s.r * .985, 0], [s.r * .985, s.h]], (i, v) => A(i * 2, q + v), mat);
    for (let i = 0; i < N; i++) k.at(0, q, 0, i / N * 2 * PI, () => k.at(0, 0, s.r, 0, () => {
      for (let j = 0; j < s.per; j++) { const u = -side / 2 + (j + .5) * b, sh = .9 + .2 * h2(i, j, t + seed); if (k.coarse > 2 && b < .5) continue;
        k.at(u, 0, 0, 0, () => { const o = arch(0, hh * .12, hh * .58, b * .3, b * .34, k.light ? 4 : 6); if (s.per * b > .3) { cut(k, [[-b * .46, 0], [b * .46, 0], [b * .46, hh], [-b * .46, hh]], [o.line.slice(0, -1).reverse()], 0, 0, .03, .12, mul(col.body, sh), mat); face(k, [[-b * .3, hh * .12, .0], [b * .3, hh * .12, .0], [b * .3, hh * .95, .0], [-b * .3, hh * .95, .0]], s.jali ? (k.coarse > 2 ? mul(col.niche, .7) : '#3a3129') : (j + i) % 2 && col.niche2 ? col.niche2 : col.niche, mat); if (!k.light) { hood(k, o, col.trim, { out: b * .09, d: .07, z: .09, mat, foot: false }); if (s.jali) for (let v = 0; v < 6; v++) for (const e of [-1, 1]) k.rod([-b * .28 + v * b * .112, hh * .13, .02], [-b * .28 + v * b * .112 + e * b * .2, hh * .82, .02], .016, col.niche, mat); if (s.fig) figure(k, 0, hh * .13, .06, hh * .5, col.trim, mat, i * 7 + j); } } }); }
      for (let j = 0; j <= s.per; j++) { if (k.coarse > 2 || (j === s.per)) continue; const u = -side / 2 + j * b; k.lathe([[b * .1, 0], [b * .1, hh * .08], [b * .06, hh * .12], [b * .085, hh * .4], [b * .055, hh * .7], [b * .1, hh * .8], [b * .1, hh]], k.light ? 5 : 8, u, 0, .07, col.trim, mat); }
    }));
    k.at(0, q + s.h - led * 1.25, 0, 0, () => band(k, N, [[s.r, 0], [s.r + led * .35, led * .12], [s.r + led * .3, led * .3], [s.r + led * .75, led * .48], [s.r + led * .95, led * .62], [s.r + led * .9, led * .85], [s.r * .5 + r2 * .5, led * 1.25], [r2 * .9, led * 1.3]], (i, v) => (v < led * .4 || v > led * .8 ? col.body : col.trim), mat));
    if (pins && k.coarse < 3) for (let i = 0; i < N; i++) { const a = (i + .5) / N * 2 * PI, R = (s.r + (nx ? 0 : .02)) * g * .97; if (nx && s.r - r2 > .12 || !nx) domelet(k, Math.sin(a) * R, q + s.h - led * .3, Math.cos(a) * R, Math.min(.42, .1 + s.r * .055), col.dome || col.body, mat, age, 8); }
    if (s.petal && k.coarse < 3) for (let i = 0; i < N; i++) k.at(0, q + s.h - led * .4, 0, i / N * 2 * PI, () => { for (let j = 0; j < s.per; j++) { const u = -side / 2 + (j + .5) * b, z = s.big || 1, pc = Array.isArray(s.petal) ? s.petal[Math.floor(h2(i, j, t) * s.petal.length)] : s.petal; k.at(u, 0, s.r + led * .95, 0, () => { for (let p = 0; p < 6; p++) { const a = p / 6 * 2 * PI; k.add('ball2', Math.sin(a) * .19 * z, Math.cos(a) * .19 * z, .02, .1 * z, .16 * z, .03, pc, mat, 0, 0, -a); } k.add('ball2', 0, 0, .05, .09 * z, .09 * z, .05, '#6a1f14', mat); }); } });
    q += s.h; } });
  return y + list.reduce((a, s) => a + s.h, 0);
}
// a small standing or seated plaster figure in relief
export function figure(k, x, y, z, h, c, mat = M.wall, seed = 0) { // a crowned standing figure in plaster: draped legs, narrow waist, bent arms, stepped crown, halo
  const s = h / 1.9, C = mul(c, .85 + .3 * h2(seed, 3)), D = mul(C, .8), g = k.light ? 6 : 10, b = (X, Y, Z, w, q, d, col = C, r = 0) => k.add('ball2', X * s, Y * s, Z * s, w * s, q * s, d * s, col, mat, 0, 0, r), hip = (h2(seed, 5) - .5) * .08;
  k.at(x, y, z, (h2(seed) - .5) * .5, () => { k.lathe([[.17, 0], [.2, .03], [.16, .1], [.15, .4], [.19, .72], [.18, .86], [.12, .94]].map(([a, q]) => [a * s, q * s]), g, 0, 0, 0, D, mat, 1, .72); k.lathe([[.12, .92], [.115, 1.0], [.17, 1.2], [.19, 1.32], [.1, 1.4], [.05, 1.43], [.05, 1.5]].map(([a, q]) => [a * s, q * s]), g, hip * s, 0, 0, C, mat, 1, .62);
    b(hip, 1.58, .015, .085, .115, .095); k.lathe([[.1, 1.63], [.115, 1.66], [.095, 1.7], [.1, 1.74], [.07, 1.8], [.075, 1.83], [.03, 1.89], [0, 1.95]].map(([a, q]) => [a * s, q * s]), g, hip * s, 0, 0, mul(C, 1.12), mat); if (k.light) return; k.add('cyl', hip * s, 1.62 * s, -.07 * s, .2 * s, .025 * s, .2 * s, D, mat, PI / 2);
    for (const e of [-1, 1]) { const up = h2(seed, e, 2) > .45, E = [e * .29 * s, 1.06 * s, .05 * s], S0 = [e * .19 * s, 1.3 * s, 0], W = up ? [e * .26 * s, 1.34 * s, .16 * s] : [e * .16 * s, .95 * s, .17 * s]; k.rod(S0, E, .045 * s, C, mat); k.rod(E, W, .036 * s, C, mat); b(W[0] / s, W[1] / s, W[2] / s, .045, .055, .04); b(e * .19, 1.31, 0, .06, .06, .06); }
    for (const q of [0, 1, 2]) k.add('ring', 0, (.3 + q * .2) * s, .02 * s, .165 * s, .12 * s, .1 * s, mul(D, .85), mat, PI / 2 - .25); }); }
// curved northern spire of a stepped plan: many fine ledges, ribbed disc and pot on top. half-width w at the foot, height H
const RATHA = [[-1, -.74], [-.74, -.74], [-.74, -.88], [-.42, -.88], [-.42, -1], [.42, -1], [.42, -.88], [.74, -.88], [.74, -.74]];
export function nagara(k, x, y, z, w, H, c, { mat = S.hewn, grooves = 22, seed = 1, top = '#9a8d7c', age = .5, gold = '#b98f3a' } = {}) {
  if (k.light) grooves = Math.ceil(grooves * (k.coarse > 2 ? .3 : .5)); const P = []; for (let s = 0; s < 4; s++) { const a = s * PI / 2, C = Math.cos(a), D = Math.sin(a); for (const [u, v] of RATHA) P.push([u * .86 * C - v * D, u * .86 * D + v * C]); } const n = P.length, h = H * .82, A = weather(c, seed, 0, H, age), R = (t) => w * (1 - .76 * t ** 1.55 - .06 * t);
  k.at(x, y, z, 0, () => {
    const rows = grooves * 2; sheet(k, n, rows, (i, j) => { const p = P[i % n], t = Math.floor((j + 1) / 2) / grooves, r = R(Math.min(1, t)) * (j % 2 ? 1.035 : .955), e = 1 - .12 * t * (1 - Math.max(Math.abs(p[0]), Math.abs(p[1]))); return [p[0] * r * e, h * t, p[1] * r * e]; }, (i, j) => mul(A(i * .5, h * j / rows), j % 2 ? 1.08 : .62), mat, null, true);
    const r = R(1) * 1.5; k.lathe([[R(1) * .9, 0], [R(1) * .75, r * .3]], 10, 0, h - .02, 0, c, mat); ribbed(k, 0, h + r * .22, 0, [[r * .5, 0], [r * .92, r * .14], [r, r * .34], [r * .9, r * .54], [r * .45, r * .68]], k.light ? 9 : 16, .16, top, mat, age, seed); kalash(k, 0, h + r * .84, 0, (H - h - r * .84) / 1.45, gold, gold === top ? mat : M.metal);
  });
}
