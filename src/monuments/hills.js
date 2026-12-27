// In the hills south of the city: the gates of Sinhagad (Kondhana) and the old masonry dam at Katraj.
// Gate: read from photographs of the Pune Darwaza against the people in them (doorway about 2.1 m by 2.9 m). The Kalyan Darwaza is given the
// same make. Dam: the length is the mapped north end of the lake; its section and sluice are a careful guess at Peshwa work of about 1750.
import { M } from '../kit.js';
import { S, rgb, mix, mul, h2, n2, fb, sm, face, sheet, plane, pointed, ashlar, opening, slit, course, lining, trim, lot } from './masonry.js';
import { DARKSTONE, saplings, leaf } from './fort.js';
import { mass, F } from '../fronds.js';
import { rng } from '../geo.js';
const PI = Math.PI, TRAP = ['#5f5850', '#6b6259', '#574f48', '#746a5f', '#665a52', '#7b7166', '#5b5854'], RED = ['#6a5648', '#735e4e', '#604e42', '#7a6654'];
// rough blocks, green and ochre with moss where rain lies, white with lichen in spots
const moss = (seed, top) => (u, v) => sm(.56, .8, fb(u * .5 + seed, v * .7 + seed)) * .5 * (.5 + .5 * sm(0, top, v));
function tower(k, x, z, r, H, seed) { // a round bastion that leans in and rounds over at the top
  const R = (v) => r + .5 * sm(H, 0, v) - .5 * sm(H - 2.2, H, v) ** 2, at = (u, v, d = 0) => { const a = u / r, q = R(v) + d; return [x + Math.sin(a) * q, v, z + Math.cos(a) * q]; }, W = r * PI;
  { const H4 = [-.75, -.25, .25, .75].map((q) => slit(q * W + .3, H - 1.05, .16, .34)), u0 = -W, u1 = W, i = 0, dirt = (u, v) => .5 * fb(u * .35 + seed, v * .25) + .35 * sm(2.4, 0, v) + .3 * sm(.6, .85, n2(u * 1.7, v * .12 + seed));
    ashlar(k, at, { u0, u1, v0: -1.6, v1: H - 1.5, course: .3, len: [.24, .6], tones: ['#544c43', '#5e554a', '#4b443d', '#675d50', '#5a4f45', '#6d6455', '#4f4b46'], seed: seed + i, age: 1.5, wob: .024, joint: .026, shade: dirt, patch: (u, v) => .7 * sm(.7, .74, fb(u * 1.4 + seed * 3, v * 1.6)) * sm(H, 1, v) });
    ashlar(k, at, { u0, u1, v0: H - 1.5, v1: H, course: .22, len: [.25, .55], tones: ['#77736b', '#827d74', '#6d6962', '#8a857b'], seed: seed + 9 + i, age: 1.2, wob: .014, joint: .018, holes: H4, shade: (u, v) => .35 * fb(u, v) }); for (const q of H4) { lining(k, at, q.line, 0, -.34, '#2a2521'); face(k, [at(q.cx - .12, H - 1.1, -.35), at(q.cx + .12, H - 1.1, -.35), at(q.cx + .12, H - .65, -.35), at(q.cx - .12, H - .65, -.35)], '#0b0908', M.plain); } }
  k.lathe([-1.6, 0, 1.5, 3, 4.5, H - 2.2, H - 1.4, H - .8, H - .05].map((v) => [R(v) - .13, v]), 40, x, 0, z, '#2f2a25', S.hewn); // dark core, so no joint lets light through
  k.lathe([[r - .02, 0], [r - .25, .12], [r - .6, .1], [r - .62, -.8], [0, -.8]].map(([a, b]) => [a - .5, H + b - .02]), 28, x, 0, z, '#716a5f', S.hewn);
}
const rosette = (k, x, y, z, r, n, c) => { k.add('cyl', x, y, z, r * 1.12, .05, r * 1.12, mul(c, .8), S.hewn, PI / 2); for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; k.add('ball2', x + Math.cos(a) * r * .6, y + Math.sin(a) * r * .6, z + .035, r * .36, r * .8 / n * 2.2, .035, c, S.hewn, 0, 0, a); } k.ball(x, y, z + .05, r * .24, mul(c, 1.1), S.hewn, 1, .6); };
// faces +z; stands at the top of its steps, which run down to y = -down
export function darwaza(k, { doors = true, down = 1.4 } = {}) {
  lot(k, () => tower(k, -7.0, 3.1, 4.5, 7.6, 3)); lot(k, () => tower(k, 7.0, 3.1, 4.5, 7.2, 8));
  lot(k, () => { // the wall between them
    const W = 2.55, door = { cx: 0, base: 0, top: 2.9, levels: [0, 2.9], line: [[1.05, 0], [1.05, 2.9], [-1.05, 2.9], [-1.05, 0]], hole: (a, b) => (b <= 1e-4 || a >= 2.9 - 1e-4 ? null : [-1.05, -1.05, 1.05, 1.05]) }, at = plane(0, 0, 0), wet = (u, v) => .5 * fb(u * .8 + 3, v * .7) + .3 * sm(1.2, 0, v);
    ashlar(k, at, { u0: -W, u1: W, v0: -1.4, v1: 3.3, course: .36, len: [.35, .8], tones: TRAP, holes: [door], seed: 21, age: 1.2, wob: .02, shade: wet });
    lining(k, at, door.line, 0, -.9, (p) => mul('#5a5048', .8 + .3 * n2(p[1] * 3, 1)), S.hewn, 2);
    // door frame in three steps, with a small boss at each upper corner
    for (const [e, d, c] of [[.34, .1, '#665b51'], [.2, .16, '#6f6358'], [.08, .06, '#5a5047']]) trim(k, at, door.line, [[0, 0], [0, d], [e, d], [e, 0]], (u, v) => mul(c, .8 + .4 * n2(u * 4, v * 3)), S.hewn);
    for (const s of [-1, 1]) rosette(k, s * 1.24, 3.08, .16, .1, 6, '#75695c');
    k.box(0, 2.92, .02, 2.5, .24, .26, '#6d6257', S.hewn);
    course(k, at, -W, W, 3.32, [[0, 0], [.1, .04], [.26, .1], [.3, .2], [.12, .26], [0, .28]], '#74604e', S.hewn, .8);
    // red-brown panel with the blind arch and its flowers
    const A = pointed(1.2, .74, 10, .14), o = opening(0, 3.62, 3.72, A);
    ashlar(k, at, { u0: -W, u1: W, v0: 3.6, v1: 4.72, course: .56, len: [.6, 1.1], tones: RED, holes: [o], seed: 33, age: .8, wob: .01, shade: wet, patch: (u, v) => .3 * sm(.55, .8, fb(u * 2, v * 2)) });
    lining(k, at, o.line, 0, -.16, '#5a4a3e'); face(k, [at(-1.2, 3.62, -.15), at(1.2, 3.62, -.15), ...A.map(([a, b]) => at(a, 3.72 + b, -.15)), ...A.slice(0, -1).reverse().map(([a, b]) => at(-a, 3.72 + b, -.15))], '#69564a', S.hewn); trim(k, at, o.line.slice(1, -1), [[0, 0], [.02, .07], [.12, .09], [.16, 0]], '#7b6857', S.hewn);
    rosette(k, 0, 4.02, -.13, .29, 10, '#7f6d5c'); for (const s of [-1, 1]) { rosette(k, s * .58, 4.2, -.13, .13, 8, '#7f6d5c'); rosette(k, s * 1.75, 4.42, .02, .13, 8, '#7a6756'); }
    for (let i = 0; i < 13; i++) { const x = -2.4 + i * .4; k.add('thick', x, 4.8, .06, .15, .13, .1, mul('#776453', .85 + .3 * h2(i)), S.hewn); k.ball(x + .2, 4.76, .07, .055, '#806d5b', S.hewn, 1, .7); } // hanging loops under the cornice
    course(k, at, -W, W, 4.9, [[0, -.02], [.14, .02], [.2, .08], [.05, .14], [0, .14]], '#80705d', S.hewn, .7);
    // four rounded battlements with a loophole between each pair
    for (let i = 0; i < 4; i++) { const x = -1.83 + i * 1.22, N = 8, line = Array.from({ length: N + 1 }, (_, j) => { const t = j / N * 2 - 1; return [t * .56, 5.6 + .4 * (.55 * (1 - Math.abs(t)) + .45 * (1 - Math.abs(t) ** 5)) + .03 * h2(i, j, 3)]; }), F0 = (z) => [[x - .56, 5.42, z], [x + .56, 5.42, z], ...line.slice().reverse().map(([a, b]) => [x + a, b, z])], c = mul('#7f796f', .85 + .3 * h2(i, 7)); face(k, F0(0), c, S.hewn); face(k, F0(-.62).reverse(), mul(c, .8), S.hewn); for (let j = 0; j < N; j++) face(k, [[x + line[j][0], line[j][1], 0], [x + line[j + 1][0], line[j + 1][1], 0], [x + line[j + 1][0], line[j + 1][1], -.62], [x + line[j][0], line[j][1], -.62]], mul(c, 1.1), S.hewn); for (const s of [-1, 1]) { const p = [[x + s * .56, 5.42, 0], [x + s * .56, 5.42, -.62], [x + s * .56, 5.63, -.62], [x + s * .56, 5.63, 0]]; face(k, s > 0 ? p : p.reverse(), mul(c, .7), S.hewn); } }
    const L = [-1.22, 0, 1.22].map((x) => slit(x, 5.08, .17, .34)); for (const [z, ry] of [[0, 0], [-.62, PI]]) ashlar(k, plane(0, 0, z, ry), { u0: -W, u1: W, v0: 5.04, v1: 5.43, course: .13, len: [.25, .6], tones: ['#7a756c', '#868076', '#6f6a62'], holes: L, seed: 41, age: 1, wob: .02 }); for (const q of L) lining(k, at, q.line, 0, -.62, '#4b463f'); k.box(0, 4.6, -.75, 5.1, .44, 1.6, '#6a6358', S.hewn);
    // the piers in the corners between wall and bastions
    for (const s of [-1, 1]) for (const [ry, X, Z, w] of [[0, s * 2.75, .7, .5], [-s * PI / 2, s * 2.5, .35, .7]]) ashlar(k, plane(X, 0, Z, ry), { u0: -w / 2, u1: w / 2, v0: -1.4, v1: 5.4, course: .4, len: [.4, .8], tones: TRAP, seed: 50 + s + w * 10, age: 1.2, wob: .02, shade: wet }); for (const s of [-1, 1]) k.box(s * 2.75, 5.36, .3, .56, .14, .84, '#746d62', S.hewn);
  });
  lot(k, () => { // the vaulted passage behind, and its inner arch
    const o = opening(0, 0, 2.5, pointed(1.5, 1.5, 9, .25)), c = (p, d) => mul('#5b534a', .62 + .35 * n2(p[1] * 2 + d, p[0] * 2)); lining(k, plane(0, 0, 0), o.line, -.9, -5, c, S.hewn, 5); ashlar(k, plane(0, 0, -5, PI), { u0: -2.55, u1: 2.55, v0: -1, v1: 5.05, course: .4, tones: TRAP, holes: [o], seed: 61, age: 1, wob: .02 }); ashlar(k, plane(0, 0, -.9, PI), { u0: -1.5, u1: 1.5, v0: 2.9, v1: 4.0, course: .4, tones: TRAP, seed: 62, age: 1 });
    k.box(0, 4.3, -2.9, 5.1, .75, 4.2, '#655e53', S.hewn); for (const s of [-1, 1]) k.box(s * 2.1, -1, -2.95, 1.16, 5.6, 4.06, '#5a524a', S.hewn); for (let i = 0; i < 14; i++) k.box(-1 + (i % 3) + .2 * h2(i), -.14, -.6 - Math.floor(i / 3) * .95, .96, .14, .9, mul('#6f675c', .8 + .4 * h2(i, 3)), S.hewn, .04 * h2(i, 2));
    if (doors) for (const s of [-1, 1]) k.at(s * 1.04, .02, -1.0, 0, () => leaf(k, 1.02, opening(0, 0, 2.8, [[1.02, 0], [0, .02]]), -s, { open: 1.45 }));
  });
  lot(k, () => { // worn steps with rock breaking through them, and a hump of living rock under one bastion
    const n = Math.round(down / .2), R = rng(5); for (let i = 0; i < n; i++) { const w = 4.7 + i * .32, z = .75 + i * .62; let x = -w / 2; for (let q = 0; x < w / 2 - .2; q++) { const b = Math.min(w / 2 - x, .7 + .9 * h2(i, q, 4)); k.box(x + b / 2, -(i + 1) * .2 - .5 + .03 * h2(q, i), z + .05 * h2(q, i, 2), b - .02, .7, .74 + .1 * h2(q, i, 7), mul('#8b7f6e', .78 + .36 * h2(i, q, 9)), S.hewn, .02 * (h2(i, q) - .5)); x += b; } }
    sheet(k, 16, 9, (i, j) => { const a = -.5 + i / 16 * 3.2, t = j / 9, r = 3.2 * (1 - t) ** .7 * (.8 + .5 * n2(i * .6, j * .5)); return [-4.4 + Math.sin(a) * r * .9, -down - .3 + (1.7 + down) * t * (.8 + .4 * n2(i * .5 + 3, j * .7)), 5.2 + Math.cos(a) * r]; }, (i, j) => mix(mul('#5c554c', .8 + .5 * n2(i * .8, j)), '#746e3a', .5 * sm(.55, .8, fb(i * .4, j * .5))), S.hewn);
    for (const [x, z, s] of [[-7, 3.1, 3], [7, 3.1, 8]]) for (let i = 0; i < (k.light ? 14 : 46); i++) { const a = (h2(i, s) - .5) * 3.6, y = 1 + 6.2 * h2(i, s, 2) ** .6, r = 4.62 + .1 * (1 - y / 7); mass(k, R, x + Math.sin(a) * r, y, z + Math.cos(a) * r, .12 + .2 * h2(i, 3) ** 2, .16, i % 4 ? F.shrub : F.grass, k.light ? 4 : 9); }
    k.solid?.(-7, 3.1, 9, 9); k.solid?.(7, 3.1, 9, 9); for (const s of [-1, 1]) k.solid?.(s * 1.9, -2.5, 1.6, 5);
  });
}
// the open stone channel that led the water away: two low walls with worn coping, the first length roofed with slabs. Runs along -z
export function nala(k, z0 = 2.1, L = 9, roofed = 3.8) {
  for (const s of [-1, 1]) { for (const [x, ry] of [[s * .82, s * PI / 2], [s * .42, -s * PI / 2]]) ashlar(k, plane(x, 0, z0 - L / 2, ry), { u0: -L / 2, u1: L / 2, v0: -.5, v1: .42, course: .23, len: [.3, .75], tones: DARKSTONE, seed: 70 + s + x * 5, age: 1.2, wob: .012, shade: (u, v) => .6 * sm(.36, .05, v) }); let z = z0; for (let i = 0; z > z0 - L + .1; i++) { const d = Math.min(z - z0 + L, .55 + .6 * h2(i, s + 3)); k.box(s * .62 + .015 * h2(i, 5), .4 + .012 * h2(i, 6), z - d / 2, .5, .13, d - .015, mul('#7d7466', .8 + .35 * h2(i, s + 8)), S.hewn, .02 * (h2(i, 7) - .5)); z -= d; } k.box(s * .62, 0, z0 - .04, .38, .4, .1, '#6a6256', S.hewn); }
  k.box(0, -.02, z0 - L / 2, .9, .06, L, '#3f3b33', S.hewn); let z = z0 - L; for (let i = 0; z < z0 - L + roofed; i++) { const d = .5 + .35 * h2(i, 21); k.box(.03 * h2(i, 4), .53, z + d / 2, 1.62 + .12 * h2(i, 2), .13 + .03 * h2(i, 9), d - .02, mul('#807768', .78 + .36 * h2(i, 11)), S.hewn, .05 * (h2(i, 12) - .5)); z += d; }
}
// a masonry dam along x, the dry side towards +z. H is the crest above y = 0
export function bandhara(k, L, H, { water = 1.1, seed = 1, foot = -2, sluice = true, lake = false } = {}) {
  const B = .22, at = (z0 = 0) => (u, v, d = 0) => [u, v, z0 + (H - v) * B + d], n = Math.max(1, Math.round(L / 24)), w = L / n, o = opening(0, .3, 1.1, pointed(.55, .45, 6));
  for (let i = 0; i < n; i++) lot(k, () => { const u0 = -L / 2 + i * w, u1 = u0 + w, A = at(), has = sluice && !lake && i === n >> 1, h = has ? { ...opening(u0 + w / 2, .3, 1.1, pointed(.55, .45, 6)) } : null, seep = (u, v) => .45 * sm(H * .75, 0, v) + .5 * sm(.52, .82, n2(u * .9 + seed, v * .1)) * sm(H, H * .4, v) + .25 * fb(u * .3, v * .4) + (lake ? .5 * sm(H * .55, H * .3, v) : 0);
    ashlar(k, A, { u0, u1, v0: foot, v1: H, course: .5, len: [.6, 1.5], tones: DARKSTONE, holes: h ? [h] : [], seed: seed + i, age: 1.2, wob: .03, joint: .022, shade: seep, patch: (u, v) => .5 * sm(.66, .74, fb(u * .8 + 4, v * .5)) }); if (h) { lining(k, A, h.line, 0, -1.6, '#3f3a34', S.hewn, 2); face(k, [A(h.cx - .6, .2, -1.55), A(h.cx + .6, .2, -1.55), A(h.cx + .6, 1.7, -1.55), A(h.cx - .6, 1.7, -1.55)], '#0d0c0a', M.plain); trim(k, A, h.line, [[0, 0], [.02, .1], [.24, .1], [.26, 0]], '#7a7165', S.hewn); }
    course(k, plane(0, 0, 0), u0, u1, H, [[0, 0], [.16, .06], [.2, .24], [.06, .32], [-.4, .34]], '#7c7468', S.hewn, 1.3); k.box(u0 + w / 2, H - .1, -1.3, w, .3, 2.7, mul('#7d7366', .9 + .2 * h2(i, seed)), S.hewn); ashlar(k, plane(0, 0, -2.6, PI), { u0: -u1, u1: -u0, v0: H - water - 1.6, v1: H + .2, course: .5, len: [.7, 1.5], tones: DARKSTONE, seed: seed + 40 + i, age: 1.2, shade: (u, v) => .7 * sm(H - water + .4, H - water - .1, v) });
    if (i && !lake) k.at(u0, 0, 0, 0, () => { const D = H * B; for (const s of [-1, 1]) ashlar(k, (u, v, d = 0) => [s * (.8 + d), v, s > 0 ? D * 2 * (1 - v / H) + .9 - u : D * 2 * (1 - v / H) - .3 + u - .0], { u0: 0, u1: 1.2, v0: foot, v1: H - .8, course: .5, len: [.5, .9], tones: DARKSTONE, seed: seed + s + i, age: 1.2 }); ashlar(k, (u, v, d = 0) => [u, v, D * 2 * (1 - v / H) + .9 + d], { u0: -.8, u1: .8, v0: foot, v1: H - .8, course: .5, len: [.5, .9], tones: DARKSTONE, seed: seed + 7 + i, age: 1.2, shade: seep }); k.box(0, H - .9, .5, 1.7, .16, 1.5, '#7a7266', S.hewn, 0); });
    const R = rng(i + 3); for (let q = 0; q < (k.light ? 3 : 8); q++) { const u = u0 + w * R(), v = H * (.15 + .7 * R()), p = A(u, v, .1); mass(k, R, ...p, .14 + .2 * R(), .18, F.shrub, k.light ? 3 : 8); }
  });
  for (let i = 0; i < 4; i++) k.solid?.(-L / 2 + (i + .5) * L / 4, -.6, L / 4, 4.6);
}
