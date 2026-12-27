// Parts of a Pune wada: pot-tile roofs laid tile by tile, plaster walls with real openings, shutters, cusped surrounds,
// moulded strings that turn corners, turned rails, carved bracket heads.
import { M } from '../kit.js';
import { S, rgb, mix, mul, h2, n2, fb, sm, face, sheet, plane, ashlar, cut } from './masonry.js';
import { DARKSTONE } from './fort.js';
const PI = Math.PI, TILES = ['#8e4a30', '#9a5638', '#7b4030', '#a8644a', '#6c3a2c', '#8a5140'], SOOT = '#2b2420';
const add3 = (o, U, a, V, b, N, c) => [o[0] + U[0] * a + V[0] * b + N[0] * c, o[1] + U[1] * a + V[1] * b + N[1] * c, o[2] + U[2] * a + V[2] * b + N[2] * c];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// one slope of half-round tiles. o: left end of the eave seen from outside, U along the eave, V up the slope (unit vectors)
export function slope(k, o, U, V, w, run, { inL = 0, inR = 0, pitch = .2, row = .34, seed = 1, age = .6, sag = .05, tones = TILES, mat = M.plain, plain = false } = {}) {
  pitch *= k.coarse || 1; row *= k.coarse || 1; const N = cross(U, V), nr = Math.max(1, Math.round(run / row)), T = tones.map(rgb), H = pitch * .34, dk = rgb(SOOT), few = plain || k.light, X = few ? [0, .22, .78, 1] : [0, .14, .32, .5, .68, .86, 1], Y = few ? [0, .85, .85, 0] : [0, .55, .92, 1, .92, .55, 0], S6 = X.length - 1;
  for (let r = 0; r < nr; r++) {
    const v0 = run * r / nr, v1 = run * (r + 1) / nr + .03, a = Math.ceil(inL * (v0 + v1) / 2 / run / pitch), b = Math.floor((w - inR * (v0 + v1) / 2 / run) / pitch), n = b - a; if (n < 1) continue;
    const p = (i, j) => { const c = Math.floor(i / S6), s = i % S6, u = (a + c) * pitch + X[s] * pitch, up = j > 0, t = up ? v1 : v0 - (h2(a + c, r, seed) - .5) * .03 * (1 + age), y = Y[s] * H + (up ? 0 : .032) - sag * Math.sin(PI * u / w) * Math.sin(PI * Math.min(1, t / run)) - .02 * age * n2(u * .9 + seed, t); return add3(o, U, u, V, j ? t : t, N, j === 0 ? y - .03 : y); };
    sheet(k, n * S6, 1, p, (i, j) => { const c = a + Math.floor(Math.min(i, n * S6 - 1) / S6), s = i % S6, id = h2(c * 1.7, r * 3.1, seed), q = mix(T[Math.floor(id * 6)], T[0], .35), u = c * pitch, m = sm(.42, .75, fb(u * .55 + seed, v0 * .7)) * age; return mul(mix(q, dk, m * .8), (Y[s] < .1 ? .4 : 1) * (j ? 1 : .7) * (.85 + .3 * h2(id, 2))); }, mat);
  }
}
// a run of ridge or hip tiles from a to b
export function ridge(k, a, b, r = .13, seed = 1, tones = TILES) { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d), n = Math.max(1, Math.round(L / (.4 * (k.coarse || 1)))); for (let i = 0; i < n; i++) { const p = i / n, q = Math.min(1, (i + 1.12) / n), e = (t, y) => [a[0] + d[0] * t, a[1] + d[1] * t + y, a[2] + d[2] * t]; k.rod(e(p, 0), e(q, .012), r * (.95 + .1 * h2(i, seed)), mul(tones[Math.floor(h2(i, seed, 3) * tones.length)], .75 + .3 * h2(i, 7)), M.plain); } }

// hipped roof over W×D (walls), eaves at height y projecting `over`, with rafters, boards and fascia. hip=0 gives gables
export function roof(k, x, y, z, W, D, { rise = 2.6, over = 1.1, hip = 1, soffit = '#3a2416', seed = 1, age = .6, pitch = .2, rafters = .5, fascia = .16, tones = TILES, plain = false } = {}) {
  k.at(x, y, z, 0, () => {
    const w = W + over * 2, d = D + over * 2, half = d / 2, g = hip ? Math.min(half * hip, w / 2 - .3) : 0, run = Math.hypot(half, rise), c = half / run, s = rise / run, o = { pitch, seed, age, tones, plain };
    slope(k, [-w / 2, 0, d / 2], [1, 0, 0], [0, s, -c], w, run, { ...o, inL: g, inR: g }); slope(k, [w / 2, 0, -d / 2], [-1, 0, 0], [0, s, c], w, run, { ...o, inL: g, inR: g, seed: seed + 1 });
    if (hip) { const r2 = Math.hypot(g, rise), c2 = g / r2, s2 = rise / r2; slope(k, [w / 2, 0, d / 2], [0, 0, -1], [-c2, s2, 0], d, r2, { ...o, inL: half, inR: half, seed: seed + 2 }); slope(k, [-w / 2, 0, -d / 2], [0, 0, 1], [c2, s2, 0], d, r2, { ...o, inL: half, inR: half, seed: seed + 3 }); for (const a of [-1, 1]) for (const b of [-1, 1]) ridge(k, [a * w / 2, .06, b * d / 2], [a * (w / 2 - g), rise + .05, 0], .12, seed + a, tones); }
    ridge(k, [-w / 2 + g, rise + .06, 0], [w / 2 - g, rise + .06, 0], .15, seed + 9, tones);
    // underside
    const u = -.09, B = mul(soffit, .8); const P = (a, b, h) => [a, h, b]; face(k, [P(-w / 2, d / 2, u), P(-w / 2 + g, 0, rise + u), P(w / 2 - g, 0, rise + u), P(w / 2, d / 2, u)], B, S.teak); face(k, [P(w / 2, -d / 2, u), P(w / 2 - g, 0, rise + u), P(-w / 2 + g, 0, rise + u), P(-w / 2, -d / 2, u)], B, S.teak);
    if (hip) { face(k, [P(w / 2, d / 2, u), P(w / 2 - g, 0, rise + u), P(w / 2, -d / 2, u)], B, S.teak); face(k, [P(-w / 2, -d / 2, u), P(-w / 2 + g, 0, rise + u), P(-w / 2, d / 2, u)], B, S.teak); }
    if (rafters) { const e = over + .3, dy = e * rise / half; for (const b of [-1, 1]) for (let i = 0, n = Math.round(w / rafters); i <= n; i++) { const a = -w / 2 + .08 + i * (w - .16) / n, t = hip ? Math.min(1, (w / 2 - Math.abs(a)) / g * half / e) : 1; k.rod([a, u - .05, b * (d / 2 - .02)], [a, u - .05 + dy * t, b * (d / 2 - e * t)], .035, mul(soffit, 1.25), S.teak); } if (hip) for (const a of [-1, 1]) for (let i = 0, n = Math.round(d / rafters); i <= n; i++) { const b = -d / 2 + .08 + i * (d - .16) / n, q = e * rise / g, t = Math.min(1, (1 - Math.abs(b) / half) * g / e); k.rod([a * (w / 2 - .02), u - .05, b], [a * (w / 2 - e * t), u - .05 + q * t, b], .035, mul(soffit, 1.25), S.teak); } }
    if (fascia) for (const b of [-1, 1]) { k.box(0, u - fascia + .03, b * d / 2, w, fascia, .035, mul(soffit, 1.5), S.teak); k.box(b * w / 2, u - fascia + .03, 0, .035, fascia, d, mul(soffit, 1.5), S.teak); }
    if (!hip) for (const a of [-1, 1]) { const q = a * W / 2, t = [[q, 0, D / 2], [q, 0, -D / 2], [q, rise * (1 - 0) - rise * 0 - .12, 0]]; face(k, a > 0 ? t : [t[1], t[0], t[2]], '#8d5a48', M.brick); k.rod([a * w / 2, u, d / 2], [a * w / 2, rise + u, 0], .06, soffit, S.teak); k.rod([a * w / 2, u, -d / 2], [a * w / 2, rise + u, 0], .06, soffit, S.teak); }
  });
}

// wall face with rectangular holes [u0,v0,u1,v1]; tone(u,v) → colour. Fine enough for stains to read
export function wall(k, at, u0, u1, v0, v1, holes, tone, mat = M.wall, step = .7, d = 0) {
  if (k.light) step *= 2.2;
  const line = (a, b, H) => { const A = [a, b, ...H.filter((q) => q > a + .01 && q < b - .01)], n = Math.ceil((b - a) / step); for (let i = 1; i < n; i++) { const q = a + (b - a) * i / n; if (!A.some((e) => Math.abs(e - q) < step * .3)) A.push(q); } return A.sort((p, q) => p - q).filter((q, i, S) => !i || q - S[i - 1] > 1e-4); };
  const X = line(u0, u1, holes.flatMap((h) => [h[0], h[2]])), Y = line(v0, v1, holes.flatMap((h) => [h[1], h[3]]));
  sheet(k, X.length - 1, Y.length - 1, (i, j) => at(X[i], Y[j], d), (i, j) => tone(X[i], Y[j]), mat, (i, j) => { const a = (X[i] + X[i + 1]) / 2, b = (Y[j] + Y[j + 1]) / 2; return holes.some((h) => a > h[0] && a < h[2] && b > h[1] && b < h[3]); });
}
// lived-in plaster: damp at the foot, drips under the string, patches that were made good
export const lived = (c, seed = 1, v0 = 0, v1 = 4, dirt = .5, damp = '#8d8068') => { const C = rgb(c), D = mix(rgb(damp), C, .25), L = mul(C, 1.08); return (u, v) => { const a = sm(.9, 0, v - v0) * (.35 + .65 * n2(u * 1.7, seed)), b = sm(1.3, 0, v1 - v) * sm(.45, .8, n2(u * 2.3, seed + 3)), p = sm(.6, .72, fb(u * .5 + seed, v * .6)); return mul(mix(mix(C, L, p), D, Math.min(1, (a * .8 + b * .6 + .25 * fb(u * .8, v * .7 + seed)) * dirt)), .92 + .14 * n2(u * 1.3, v * 1.1)); }; };

// mitred moulding round a rectangle W×D; prof [[out, height],…] from the bottom up
export function ring(k, x, y, z, W, D, prof, c, mat = M.wall, sides = 15) {
  const f = typeof c === 'function' ? c : () => rgb(c), Q = [[1, 1], [1, -1], [-1, -1], [-1, 1]];
  for (let s = 0; s < 4; s++) { if (!(sides >> s & 1)) continue; const [a, b] = [[3, 0], [0, 1], [1, 2], [2, 3]][s], P = (q, [o, h]) => [x + Q[q][0] * (W / 2 + o), y + h, z + Q[q][1] * (D / 2 + o)], L = s % 2 ? D : W, n = Math.max(1, Math.round(L / 1.6)), mid = (p, q, t) => p.map((e, i) => e + (q[i] - e) * t);
    for (let j = 1; j < prof.length; j++) for (let i = 0; i < n; i++) { const A0 = P(a, prof[j - 1]), B0 = P(b, prof[j - 1]), A1 = P(a, prof[j]), B1 = P(b, prof[j]), t0 = i / n, t1 = (i + 1) / n, g = (t) => mul(f(j), .88 + .22 * n2(t * L * .8 + s * 7, y + j * .3)); face(k, [mid(A0, B0, t0), mid(A0, B0, t1), mid(A1, B1, t1), mid(A1, B1, t0)], [g(t0), g(t1), g(t1), g(t0)], mat); } }
}
export const CORNICE = [[0, 0], [.05, .02], [.08, .08], [.05, .12], [.16, .17], [.2, .26], [.17, .31], [.28, .36], [.3, .46], [0, .5]];

// lobed head of a plaster niche: straight jambs, a pinched neck, then a many-cusped bulb. Origin bottom centre
export const bulb = (w, h) => { const R = [[.5, 0], [.5, .6], [.485, .625], [.43, .65], [.415, .69], [.45, .725], [.495, .765], [.5, .81], [.47, .85], [.41, .87], [.4, .895], [.34, .925], [.27, .935], [.25, .96], [.15, .985], [0, 1]].map(([a, b]) => [a * w, b * h]); return [...R, ...R.slice(0, -1).reverse().map(([a, b]) => [-a, b])]; };

// pair of battened shutters in a frame, set in a hole w×h: origin at the middle of the sill, wall face at z=0
export function shutters(k, w, h, { open = 0, c = '#5f432f', frame = '#4d3424', back = -.3, panels = 3, bars = false, seed = 1 } = {}) {
  for (const s of [-1, 1]) k.box(s * (w / 2 - .035), 0, -.06, .09, h, .16, frame, S.teak); k.box(0, h - .05, -.06, w + .12, .1, .18, frame, S.teak); k.box(0, -.05, -.02, w + .22, .1, .26, mul(frame, .9), S.teak);
  face(k, [[-w / 2, 0, back], [w / 2, 0, back], [w / 2, h, back], [-w / 2, h, back]], '#0c0906', M.plain);
  for (const s of [-1, 1]) face(k, s > 0 ? [[w / 2, 0, back], [w / 2, 0, 0], [w / 2, h, 0], [w / 2, h, back]].reverse() : [[-w / 2, 0, back], [-w / 2, 0, 0], [-w / 2, h, 0], [-w / 2, h, back]], '#3a3026', M.plain);
  if (open && bars) for (let i = 1; i < 6; i++) k.rod([-w / 2 + i * w / 6, .05, -.1], [-w / 2 + i * w / 6, h - .05, -.1], .014, '#2a211c', S.iron);
  const L = w / 2 - .09, H = h - .13;
  for (const s of [-1, 1]) k.at(s * (w / 2 - .08), .03, .005, s > 0 ? open * (.85 + .3 * h2(seed, 4)) : -open * (.8 + .3 * h2(seed, 5)), () => { const t = mul(c, .85 + .3 * h2(seed, s)); for (let i = 0; i < 3; i++) k.box(-s * (i + .5) * L / 3, 0, 0, L / 3 - .008, H, .032, mul(t, .9 + .2 * h2(i, seed, s)), S.teak); for (let i = 0; i <= panels; i++) k.box(-s * L / 2, i * (H - .09) / panels, .024, L - .02, .09, .022, mul(t, .82), S.teak); for (const e of [.05, L - .05]) k.box(-s * e, 0, .022, .07, H, .02, mul(t, .88), S.teak); k.add('ring', -s * (L - .1), H * .48, .05, .035, .035, .08, '#3a322c', S.iron); });
}
// turned balusters under a rail, length w centred on x, along +z face
export function rail(k, x, y, z, w, h, { c = '#5b3420', gap = .14, thick = .085, post = false } = {}) {
  k.box(x, y, z, w, .07, thick, c, S.teak); k.box(x, y + h - .07, z, w, .07, thick * 1.2, c, S.teak); const n = Math.max(2, Math.round(w / gap)), q = h - .14; for (let i = 0; i < n; i++) k.lathe([[.022, 0], [.03, .03 * q], [.018, .1 * q], [.036, .3 * q], [.03, .42 * q], [.014, .55 * q], [.02, .6 * q], [.03, .72 * q], [.016, .86 * q], [.028, .95 * q], [.02, q]], 7, x - w / 2 + (i + .5) * w / n, y + .07, z, mul(c, .8 + .35 * h2(i, x, y)), S.teak);
  if (post) for (const s of [-1, 1]) { k.box(x + s * w / 2, y, z, .09, h + .08, .1, c, S.teak); k.ball(x + s * w / 2, y + h + .13, z, .055, c, S.teak); }
}
// carved bracket head: a maned lion mask between scrolls, set on a wall at z=0
export function mask(k, x, y, z, s = 1, c = '#4a2f20') {
  k.at(x, y, z, 0, () => { const m = S.teak; k.box(0, -.3, .06, .42, .62, .12, mul(c, .9), m); k.ball(0, .02, .2, .17, c, m, 1.05, .9); k.ball(0, -.09, .33, .085, c, m, .75, .9); for (const a of [-1, 1]) { k.ball(a * .075, .065, .33, .036, mul(c, 1.3), m); k.ball(a * .08, .13, .31, .05, c, m, .5, .8); k.ball(a * .17, .16, .2, .06, c, m, 1.2, .5); k.add('ring', a * .24, -.2, .15, .09, .09, .5, c, m); } k.box(0, -.165, .33, .12, .035, .06, '#120b07', M.plain); for (let i = 0; i < 13; i++) { const a = -.5 + i / 12 * (PI + 1); k.add('ball2', Math.cos(a) * .22, .02 + Math.sin(a) * .22, .14, .062, .062, .08, mul(c, i % 2 ? .75 : 1.1), m); } k.add('taper', 0, -.38, .1, .12, .2, .1, c, m, PI); }, s);
}
// dressed plinth in basalt with a rounded top course, W×D, from y=-3 up to h
export function plinth(k, x, z, W, D, h, { seed = 1, age = .7, tones = DARKSTONE, fine = true, fill = true } = {}) {
  for (const [L, a, dx, dz] of [[W, 0, 0, D / 2], [D, PI / 2, W / 2, 0], [W, PI, 0, -D / 2], [D, -PI / 2, -W / 2, 0]]) { const at = plane(x + dx, 0, z + dz, a); ashlar(k, at, { u0: -L / 2, u1: L / 2, v0: -.6, v1: h - .14, tones, seed: seed + a, age, fine, course: .34, shade: (u, v) => .35 * fb(u, v * 2) + .4 * sm(.5, 0, v) }); face(k, [at(-L / 2, -4, -.03), at(L / 2, -4, -.03), at(L / 2, -.6, -.03), at(-L / 2, -.6, -.03)], '#4c4741', M.stone); }
  ring(k, x, h - .15, z, W, D, [[-.02, 0], [.06, .02], [.1, .07], [.08, .13], [-.3, .15]], (j) => mul(tones[2], 1.15), S.hewn); if (fill) k.box(x, h - .12, z, W - .3, .12, D - .3, '#7b7266', S.hewn);
}
// flight of worn steps rising towards -z, top step level with h at z
export function steps(k, x, z, w, h, n, { run = .32, tones = DARKSTONE, seed = 1, spread = 0 } = {}) {
  for (let i = 0; i < n; i++) { const y = h * (n - i) / n, W = w + spread * i * 2, m = Math.max(2, Math.round(W / 1.1)); for (let q = 0; q < m; q++) { const g = W / m, id = h2(i, q, seed); k.box(x - W / 2 + (q + .5) * g, y - h / n - .02 - (i === n - 1 ? .5 : 0), z + run * (i + .5), g - .012, h / n + (i === n - 1 ? .5 : 0) + (id - .5) * .012, run + .02, mul(tones[Math.floor(id * 7) % tones.length], 1.1), S.hewn); if (i < n - 1) k.box(x - W / 2 + (q + .5) * g, y - h / n - .3, z + run * .4, g, .3, run * .8, '#4c4741', M.stone); } }
}
// the inside of a room seen through its open door: +z is the doorway; walls, ceiling, floor and a further dark door
export function inside(k, w, h, d, { c = '#a89a80', roofc = '#3a281b', floor = '#5d544a' } = {}) {
  const a = w / 2, dim = (f) => mul(c, f), F = (p, q, m = M.wall) => face(k, p, q, m); F([[-a, 0, -d], [a, 0, -d], [a, h, -d], [-a, h, -d]], dim(.5)); F([[-a, 0, 0], [-a, 0, -d], [-a, h, -d], [-a, h, 0]], dim(.6)); F([[a, 0, -d], [a, 0, 0], [a, h, 0], [a, h, -d]], dim(.6)); F([[-a, h, 0], [-a, h, -d], [a, h, -d], [a, h, 0]].reverse(), roofc, S.teak); F([[-a, h, 0], [a, h, 0], [a, h, -d], [-a, h, -d]].reverse(), roofc, S.teak); k.box(0, -.1, -d / 2, w, .11, d, floor, S.hewn);
  for (let z = -.5; z > -d; z -= .7) k.box(0, h - .16, z, w, .16, .12, roofc, S.teak); k.box(0, 0, -d + .04, 1.3, 2.1, .06, '#0b0806', M.plain); for (const s of [-1, 1]) k.box(s * .72, 0, -d + .07, .16, 2.25, .12, '#3c281a', S.teak); k.box(0, 2.1, -d + .07, 1.6, .18, .12, '#3c281a', S.teak);
}
export { TILES };
