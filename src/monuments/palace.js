// The palace that stood inside Shaniwar Wada until the fire of 1828: stone below, brick and lime above, timber courts
// under tiled roofs, and one part seven storeys high. No plan of it survives. The three courts here follow the plinths
// that were dug out, the storey heights and the fronts follow other Pune wadas of the time (Vishrambag, Nana Wada).
import { M } from '../kit.js';
import { S, mul, h2, n2, fb, sm, mix, rgb, face, sheet, plane, cut, lot } from './masonry.js';
import { column, cuspArch, DARKSTONE } from './fort.js';
import { ridge, wall, lived, ring, plinth, steps, CORNICE, TILES } from './timber.js';
const PI = Math.PI, TEAK = '#553621', TEAK2 = '#3f281a', LIME = '#cfc3a6', BRICK = '#8a5a45', DEEP = 7, F0 = 1, SH = 3.35;
const SIDES = (W, D) => [[0, D / 2, 0, W], [W / 2, 0, PI / 2, D], [0, -D / 2, PI, W], [-W / 2, 0, -PI / 2, D]];

// Lighter tiles, balusters and shutters than timber.js: this palace has some three hundred openings and an acre of roof.
function slope(k, o, U, V, w, run, { inL = 0, inR = 0, pitch = .22, row = .42, seed = 1, age = .6 } = {}) {
  pitch *= k.coarse || 1; row *= k.coarse || 1; const N = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]], nr = Math.max(1, Math.round(run / row)), T = TILES.map(rgb), dk = rgb('#2b2420'), H = pitch * .36;
  for (let r = 0; r < nr; r++) { const v0 = run * r / nr, v1 = run * (r + 1) / nr + .02, t = (v0 + v1) / 2 / run, a = Math.ceil(inL * t / pitch), n = Math.floor((w - inR * t) / pitch) - a; if (n < 1) continue;
    sheet(k, n * 2, 1, (i, j) => { const u = (a + i / 2) * pitch, v = j ? v1 : v0 - (h2(a + (i >> 1), r, seed) - .5) * .05, y = (i % 2 ? H : 0) + (j ? 0 : .05) - .06 * Math.sin(PI * u / w) * Math.sin(PI * t) - .02 * n2(u * .9 + seed, v); return [0, 1, 2].map((q) => o[q] + U[q] * u + V[q] * v + N[q] * y); },
      (i, j) => { const c = a + (i >> 1), id = h2(c * 1.7, r * 3.1, seed), m = sm(.42, .75, fb(c * pitch * .55 + seed, v0 * .7)) * age; return mul(mix(mix(T[Math.floor(id * 6)], T[0], .35), dk, m * .8), (i % 2 ? 1.05 : .42) * (j ? .6 : 1) * (.85 + .3 * h2(id, 2))); }, M.plain); }
}
function rail(k, x, y, z, w, h, { c = TEAK, gap = .2 } = {}) { k.box(x, y, z, w, .07, .09, c, S.teak); k.box(x, y + h - .08, z, w, .08, .11, c, S.teak); const n = Math.max(2, Math.round(w / gap)), q = h - .15; for (let i = 0; i < n; i++) k.lathe([[.02, 0], [.045, .3 * q], [.016, .55 * q], [.036, .78 * q], [.02, q]], 5, x - w / 2 + (i + .5) * w / n, y + .07, z, mul(c, .8 + .35 * h2(i, w)), S.teak); }
function shutters(k, w, h, { open = 0, back = -.35, bars = false, seed = 1 } = {}) {
  const c = mul('#6b4a33', .8 + .4 * h2(seed, 9)), d = back; for (const s of [-1, 1]) k.box(s * (w / 2 - .03), 0, -.05, .1, h, .16, TEAK2, S.teak); k.box(0, h - .06, -.04, w + .14, .12, .2, TEAK2, S.teak); k.box(0, -.06, 0, w + .2, .1, .24, mul(TEAK2, .9), S.teak); face(k, [[-w / 2, 0, d], [w / 2, 0, d], [w / 2, h, d], [-w / 2, h, d]], '#0c0906', M.plain);
  for (const s of [-1, 1]) { face(k, s > 0 ? [[w / 2, 0, 0], [w / 2, 0, d], [w / 2, h, d], [w / 2, h, 0]].reverse() : [[-w / 2, 0, d], [-w / 2, 0, 0], [-w / 2, h, 0], [-w / 2, h, d]].reverse(), '#3a3026', M.plain); k.at(s * (w / 2 - .07), .03, .01, s * open * (.8 + .35 * h2(seed, s + 2)), () => { const L = w / 2 - .08, H = h - .12; k.box(-s * L / 2, 0, 0, L, H, .035, c, S.teak); for (const q of [0, .5, 1]) k.box(-s * L / 2, q * (H - .09), .025, L - .02, .09, .025, mul(c, .8), S.teak); }); }
  if (open && bars) for (let i = 1; i < 5; i++) k.box(-w / 2 + i * w / 5, .04, -.1, .025, h - .1, .025, '#2a211c', S.iron);
}

// upstairs columns: the same turned shape, fewer facets
function post(k, x, y, z, H, c) { k.box(x, y, z, .3, .22, .3, c, S.teak); k.lathe([[.13, .22], [.2, .36], [.12, .56], [.115, H * .55], [.09, H * .68], [.17, H * .76], [.12, H * .8]], 8, x, y, z, c, S.teak); k.box(x, y + H * .79, z, .22, H * .21, .22, mul(c, .92), S.teak); k.box(x, y + H - .16, z, .7, .16, .14, c, S.teak); }

// an open way through the range, from the front to the arcade of the yard, its leaves folded back
function passage(k, w, h) { const d = DEEP - 2.4, a = w / 2; for (const s of [-1, 1]) { face(k, s > 0 ? [[a, 0, -d], [a, 0, 0], [a, h, 0], [a, h, -d]].reverse() : [[-a, 0, 0], [-a, 0, -d], [-a, h, -d], [-a, h, 0]].reverse(), '#8d7e62', M.wall); k.box(s * (a - .05), 0, -.1, .14, h, .3, TEAK2, S.teak); k.box(s * (a - .1), .03, -.75, .06, h - .15, .9, TEAK, S.teak); for (let q = 0; q < 5; q++) for (const r of [0, 1, 2]) k.add('ball2', s * (a - .14), .35 + q * .5, -.45 - r * .3, .03, .03, .03, '#2b2826', S.iron); } k.box(0, h - .08, -.1, w + .3, .2, .32, TEAK2, S.teak); face(k, [[-a, h, 0], [a, h, 0], [a, h, -d], [-a, h, -d]], TEAK2, S.teak); face(k, [[-a, h, 0], [a, h, 0], [a, h, -d], [-a, h, -d]].reverse(), TEAK2, S.teak); for (let i = 1; i < 7; i++) k.box(0, h - .14, -i * d / 7, w, .14, .12, mul(TEAK2, 1.2), S.teak); }

// one outer front of a range, z=0 is the wall face; doors: list of bay centres that are doorways on the ground floor
function front(k, L, fl, seed, doors, wing) {
  const n = Math.round((L / 3.5 - 1) / 2) * 2 + 1, b = L / n, near = !k.coarse || k.coarse < 2, hole = [], win = [];
  for (let f = 0; f < fl; f++) for (let i = 0; i < n; i++) { const u = -L / 2 + (i + .5) * b, y = F0 + f * SH, door = !f && doors.some((d) => Math.abs(d - u) < b / 2); const w = door ? 1.9 : f ? 1.15 : .8, a = door ? 0 : f ? .75 : 1.35, h = door ? 2.65 : f ? 1.75 : .95; hole.push([u - w / 2, y + a, u + w / 2, y + a + h]); win.push([u, y + a, w, h, f, i, door]); }
  const P = plane(0, 0, 0), low = (u, v) => mul(mix(BRICK, '#a57a5c', fb(u * .7 + seed, v)), .75 + .35 * n2(u * 2.1, v * 3 + seed)), up = lived(LIME, seed, F0 + SH, F0 + fl * SH, .5);
  wall(k, P, -L / 2, L / 2, F0, F0 + SH, hole.filter((q) => q[1] < F0 + SH), low, M.oldbrick, 1.2); wall(k, P, -L / 2, L / 2, F0 + SH, F0 + fl * SH, hole.filter((q) => q[1] > F0 + SH), up, M.wall, .9);
  for (const [u, y, w, h, f, i, door] of win) { k.at(u, y, 0, 0, () => door ? passage(k, w, h) : near ? shutters(k, w, h, { open: h2(i, f, seed) > .45 ? 1.25 : 0, seed: seed + i * 7 + f, bars: f < 1, panels: 2 }) : face(k, [[-w / 2, 0, -.05], [w / 2, 0, -.05], [w / 2, h, -.05], [-w / 2, h, -.05]], '#2a1c13', S.teak)); if (door && near) steps(k, u, .1, 2.6, F0, 5, { run: .3, seed: seed + i }); }
  if (wing) { // a carved balcony on brackets over the middle of the front
    const w = b * 3, y = F0 + SH; k.box(0, y - .16, .75, w, .16, 1.5, TEAK2, S.teak); for (let i = 0; i <= 3; i++) { const u = -w / 2 + i * w / 3; column(k, u, y, 1.36, SH - .5, { seg: near ? 10 : 6, bracket: 1 }); if (near) for (let q = 0; q < 5; q++) k.box(u, y - .3 - q * .13, .55 - q * .11, .2, .13, 1.1 - q * .22, mul(TEAK2, .9 + .05 * q), S.teak); }
    for (let i = 0; i < 3; i++) { const u = -w / 2 + (i + .5) * w / 3; if (near) rail(k, u, y, 1.36, w / 3 - .2, .85, { gap: .2 }); else k.box(u, y + .1, 1.36, w / 3, .7, .06, TEAK, S.teak); cuspArch(k, u, y + 1.75, 1.36, w / 3 - .25, .85, { c: TEAK }); } k.box(0, y + SH - .5, .75, w + .3, .2, 1.7, TEAK, S.teak);
    for (let i = 0, m = Math.round((w + .8) / .24); i < m && near; i++) k.box(-w / 2 - .3 + i * .24, y + SH - .36, .98, .23, .05, 2, mul('#8e4a30', .75 + .4 * h2(i, seed)), M.plain, 0); k.box(0, y + SH - .4, .98, w + .8, .05, 2, TEAK2, S.teak);
  }
}
// the side towards the court, z=0 is the line of columns; floors above stand on them
function yardSide(k, L, fl, seed, way) {
  const n = Math.round((L / 3.3 - 1) / 2) * 2 + 1, b = L / n, near = !k.coarse || k.coarse < 2, back = -2.4, P = plane(0, 0, back), H = SH - .34;
  const holes = []; for (let i = 0; i < n; i++) if (way && i === (n - 1) / 2) holes.push([-.95, F0, .95, F0 + 2.65]); else if (i % 2 !== (n - 1) / 2 % 2) holes.push([-L / 2 + (i + .5) * b - .55, F0, -L / 2 + (i + .5) * b + .55, F0 + 2.1]);
  wall(k, P, -L / 2 + back, L / 2 - back, F0, F0 + H, holes, lived('#b9a27c', seed, F0, F0 + H, .5), M.wall, 1.1); if (near) for (const q of holes) if (q[2] - q[0] < 1.5) k.at((q[0] + q[2]) / 2, F0, back, 0, () => shutters(k, 1.1, 2.1, { open: h2(q[0], seed) > .6 ? 1.1 : 0, seed: seed + q[0], panels: 2 })); else for (const q of holes) face(k, [P(q[0], q[1], -.05), P(q[2], q[1], -.05), P(q[2], q[3], -.05), P(q[0], q[3], -.05)], '#1a110b');
  face(k, [[-L / 2, F0 + H, 0], [L / 2, F0 + H, 0], [L / 2, F0 + H, back], [-L / 2, F0 + H, back]].reverse(), TEAK2, S.teak); if (near) for (let i = 0, m = Math.round(L / .65); i <= m; i++) k.box(-L / 2 + i * L / m, F0 + H - .14, back / 2, .1, .14, -back, mul(TEAK2, .8 + .3 * h2(i, seed)), S.teak);
  for (let f = 0; f < fl; f++) { const y = F0 + f * SH;
    for (let i = 0; i <= n; i++) { const u = -L / 2 + i * b; if (near && !f) column(k, u, y, 0, H, { r: .15, square: .19, bracket: 1, seg: 10, c: mul(TEAK, .9 + .2 * h2(i, f, seed)) }); else if (near) post(k, u, y, 0, H, mul(TEAK, .9 + .2 * h2(i, f, seed))); else k.box(u, y, 0, .3, H, .3, TEAK, S.teak); }
    k.box(0, y + H, .02, L + .3, .34, .3, TEAK, S.teak); if (near) for (let i = 0, m = Math.round(L / .42); i < m; i++) k.box(-L / 2 + (i + .5) * L / m, y + H + .02, .2, .13, .13, .12, mul(TEAK2, .9 + .3 * h2(i, 1)), S.teak);
    for (let i = 0; i < n; i++) { const u = -L / 2 + (i + .5) * b; if (f < 2) cuspArch(k, u, y + H - 1.05, 0, b - .34, .82, { c: mul(TEAK, .95), cusps: near ? 5 : 3 });
      if (f) { if (near) rail(k, u, y, .02, b - .3, .8, { gap: .19 }); else k.box(u, y + .1, .02, b - .3, .65, .06, TEAK, S.teak); const l = u - b / 2 - (i ? 0 : 1.1), r = u + b / 2 + (i < n - 1 ? 0 : 1.1); face(k, [[l, y, -1.1], [r, y, -1.1], [r, y + H, -1.1], [l, y + H, -1.1]], mul(LIME, .5 + .12 * h2(i, f)), M.wall); if (near && i % 2 === f % 2) k.at(u, y, -1.08, 0, () => shutters(k, 1.1, 2, { open: h2(i, f) > .5 ? 1 : 0, back: -.02, panels: 2, seed: i + f })); face(k, [[l, y + H, .1], [r, y + H, .1], [r, y + H, -1.1], [l, y + H, -1.1]].reverse(), TEAK2, S.teak); } }
  }
}
// how high a court sits: its yard just clears the highest ground inside it
const seat = (k, x, z, W, D) => { let m = -9; for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) m = Math.max(m, k.ground?.(x + a * (W / 2 - DEEP), z + b * (D / 2 - DEEP)) ?? 0); return m - F0 + .42 + .06; };
// four ranges round a yard, roofed in one ring
function court(k, x, z, W, D, fl, seed, { doors = {}, wing = [] } = {}) {
  k.at(x, seat(k, x, z, W, D), z, 0, () => {
    const near = !k.coarse || k.coarse < 2, w = W - DEEP * 2, d = D - DEEP * 2, top = F0 + fl * SH, over = 1.05, half = DEEP / 2 + over, rise = 2.5, run = Math.hypot(half, rise), c = half / run, s = rise / run;
    for (const [px, pz, ry, L] of SIDES(W, D)) lot(k, () => k.at(px, 0, pz, ry, () => { const at = plane(0, 0, 0); front(k, L, fl, seed + ry * 3, doors[Math.round(ry / PI * 2)] || [], wing.includes(Math.round(ry / PI * 2))); const e = L + over * 2;
      slope(k, [-e / 2, top - .1, over], [1, 0, 0], [0, s, -c], e, run, { inL: half, inR: half, seed: seed + ry, pitch: .23, row: .42, age: .5 });
      face(k, [[-e / 2, top - .2, over], [-e / 2 + half, top + rise - .2, over - half], [e / 2 - half, top + rise - .2, over - half], [e / 2, top - .2, over]], TEAK2, S.teak); k.box(0, top - .32, over, e, .17, .04, TEAK, S.teak);
      if (near) for (let i = 0, m = Math.round(e / .8); i <= m; i++) if (Math.abs(i - m / 2) * e / m < e / 2 - 1.3) k.rod([-e / 2 + i * e / m, top - .27, over - .02], [-e / 2 + i * e / m, top - .27 + 1.2 * s / c, over - 1.2], .04, TEAK2, S.teak);
      ridge(k, [-L / 2 + DEEP / 2, top + rise - .04, -DEEP / 2], [L / 2 - DEEP / 2, top + rise - .04, -DEEP / 2], .15, seed + ry); ridge(k, [-e / 2, top - .04, over], [-e / 2 + half, top + rise - .04, over - half], .13, seed + 5); }));
    for (const [px, pz, ry, L] of SIDES(w, d)) lot(k, () => k.at(px, 0, pz, ry + PI, () => { const side = Math.round(ry / PI * 2); yardSide(k, L, fl, seed + 40 + ry * 3, !!doors[side]); const e = L - over * 2; // seen from the yard: the walls stand behind, the roof falls towards us
      slope(k, [-e / 2, top - .1, over], [1, 0, 0], [0, s, -c], e, run, { inL: -half, inR: -half, seed: seed + 9 + ry, pitch: .23, row: .42, age: .7 }); face(k, [[-e / 2, top - .2, over], [-e / 2 - half, top + rise - .2, over - half], [e / 2 + half, top + rise - .2, over - half], [e / 2, top - .2, over]], TEAK2, S.teak); k.box(0, top - .32, over, e, .17, .04, TEAK, S.teak); }));
    lot(k, () => { plinth(k, 0, 0, W, D, F0, { seed, age: .4, fine: false, fill: false }); for (const [px, pz, a, b] of [[0, D / 2 - DEEP / 2, W, DEEP], [0, -D / 2 + DEEP / 2, W, DEEP], [W / 2 - DEEP / 2, 0, DEEP, d], [-W / 2 + DEEP / 2, 0, DEEP, d]]) k.box(px, F0 - .12, pz, a - .1, .12, b, '#6f665a', S.hewn); for (let f = 1; f <= fl; f++) ring(k, 0, F0 + f * SH - (f === fl ? .5 : .24), 0, W, D, f === fl ? CORNICE : [[0, 0], [.05, .03], [.09, .1], [.09, .17], [.02, .24]], f === fl ? '#a08a66' : TEAK, f === fl ? M.wall : S.teak);
    // the yard: flagstones a step below the arcade
    const st = .42, q = 1.35, nx = Math.round(w / q), nz = Math.round(d / q); if (near) for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const id = h2(i, j, seed); k.box(-w / 2 + (i + .5) * w / nx, F0 - st - .1 + id * .015, -d / 2 + (j + .5) * d / nz, w / nx - .035, .12, d / nz - .035, mul(mix('#77705f', DARKSTONE[Math.floor(id * 7) % 7], .4), .78 + .34 * h2(j, i)), S.hewn); } if (near) k.box(0, F0 - st - .5, 0, w, .44, d, '#2e2820', M.earth); else k.box(0, F0 - st - .1, 0, w, .12, d, '#7b7266', S.hewn);
    for (const [px, pz, ry, L] of SIDES(w, d)) k.at(px, 0, pz, ry + PI, () => { k.box(0, F0 - st - .1, -.05, L, st + .1, .3, DARKSTONE[3], S.hewn); k.box(0, F0 - st, .3, 3.4, st / 2, .4, DARKSTONE[1], S.hewn); }); });
  });
}
// the holy basil in its pedestal
function tulsi(k, x, y, z) { k.at(x, y, z, 0, () => { const c = '#b9a683'; k.box(0, 0, 0, 2, .18, 2, DARKSTONE[1], S.hewn); k.box(0, .18, 0, 1.6, .16, 1.6, DARKSTONE[3], S.hewn); ring(k, 0, .34, 0, .9, .9, [[.2, 0], [.18, .08], [.05, .14], [0, .2], [0, .8], [.05, .86], [.14, .92], [.17, 1.02], [.1, 1.06], [-.1, 1.06]], c, M.wall); for (const [px, pz, ry] of SIDES(.9, .9)) k.at(px, .62, pz, ry, () => cut(k, [[-.14, 0], [.14, 0], [.14, .2], [.08, .3], [0, .36], [-.08, .3], [-.14, .2]], null, 0, 0, .012, .02, '#3a2418', M.wall)); k.box(0, 1.3, 0, .7, .06, .7, '#4a3a2a', M.earth); for (let i = 0; i < 46; i++) { const a = i * 2.4, r = .28 * Math.sqrt(h2(i, 2)), h = 1.45 + .55 * h2(i, 3); k.rod([0, 1.34, 0], [Math.cos(a) * r * .7, h - .08, Math.sin(a) * r * .7], .008, '#5a4a30', M.wood); for (let q = 0; q < 3; q++) k.add('ball2', Math.cos(a + q) * r, h - q * .07, Math.sin(a + q) * r, .055, .03, .045, mul('#3f5f26', .7 + .6 * h2(i, q)), M.leaf); } }); }

export function palace(k, year) {
  // beaten earth of the outer yard, and what stops the feet: ranges, with the ways through them left open
  lot(k, () => { sheet(k, 44, 40, (i, j) => { const x = -86 + 172 * i / 44, z = 80 - 154 * j / 40; return [x, (k.ground?.(x, z) ?? 0) + .05, z]; }, (i, j) => mul('#8f7a5c', .8 + .35 * fb(i * .7, j * .7)), M.earth, (i, j) => { const x = -84 + 172 * i / 44, z = 78 - 154 * j / 40; return [[-32, -22, 38, 30], [34, -18, 36, 34], [0, 42, 50, 32]].some(([a, b, w, d]) => Math.abs(x - a) < w / 2 + 1.5 && Math.abs(z - b) < d / 2 + 1.5); });
  for (const [x, z, W, D] of [[-32, -22, 52, 44], [34, -18, 50, 48], [0, 42, 64, 46]]) { const q = DEEP - 2.4; for (const s of [-1, 1]) { k.solid?.(x + s * (W - q) / 2, z, q, D); for (const e of [-1, 1]) k.solid?.(x + e * (W / 4 + .4), z + s * (D - q) / 2, W / 2 - .9, q); } } });
  court(k, -32, -22, 52, 44, 3, 11, { doors: { 2: [0], 0: [0] }, wing: [2] });
  court(k, 34, -18, 50, 48, 3, 23, { doors: { 2: [0], 0: [0] }, wing: [2] });
  court(k, 0, 42, 64, 46, 4, 37, { doors: { 2: [0], 0: [0] }, wing: [2, 0] });
  const y = F0 - .41, up = seat(k, 0, 42, 64, 46); lot(k, () => { tulsi(k, -32, y + seat(k, -32, -22, 52, 44), -22);
  k.at(34, y + seat(k, 34, -18, 50, 48), -18, 0, () => { // a stone tank with a single low jet; the lotus of a thousand jets came later
    k.lathe([[3.5, 0], [3.5, .34], [3.62, .38], [3.62, .5], [3.2, .52], [3.15, .4], [3.1, .1], [0, .08]], 8, 0, 0, 0, DARKSTONE[1], S.hewn); k.lathe([[3.12, .4], [0, .4]], 8, 0, 0, 0, '#27423c', M.gloss); k.lathe([[.35, .1], [.3, .5], [.14, .6], [.12, .85], [.4, 1.02], [.42, 1.08], [.1, 1.05], [0, 1.05]], 16, 0, 0, 0, DARKSTONE[3], S.hewn); }); });
  // the seven-storey part: three more floors, each set back, over the north range of the great court
  const near = !k.coarse || k.coarse < 2, base = up + F0 + 4 * SH, X = 0, Z = 42 - 23 + 3.5 + 1.2;
  lot(k, () => { for (let f = 0; f < 3; f++) { const w = 17 - f * 3.4, d = 9.4 - f * 1.5, h = 3.15, b = base + f * h + (f ? .25 : -.4) , H = h + (f ? 0 : .65);
    if (f < 2) { for (const [px, pz, ry, L] of SIDES(w, d)) k.at(X + px, b, Z + pz, ry, () => { const n = Math.round(L / 2.4), g = L / n, holes = []; for (let i = 0; i < n; i++) { const u = -L / 2 + (i + .5) * g; holes.push([u - .5, H - 2.35, u + .5, H - .65]); } wall(k, plane(0, 0, 0), -L / 2, L / 2, 0, H, holes, lived(LIME, 60 + f + ry, 0, H, .55), M.wall, .8); for (const q of holes) k.at((q[0] + q[2]) / 2, q[1], 0, 0, () => near ? shutters(k, 1, 1.7, { open: h2(q[0], f) > .5 ? 1.2 : 0, seed: q[0] + f, panels: 2 }) : face(k, [[-.5, 0, -.05], [.5, 0, -.05], [.5, 1.7, -.05], [-.5, 1.7, -.05]], '#2a1c13')); });
      ring(k, X, b + H - .3, Z, w, d, CORNICE, '#a08a66', M.wall); k.box(X, b + H - .05, Z, w + .4, .25, d + .4, '#9c8f78', M.wall); for (const [px, pz, ry, L] of SIDES(w, d)) k.at(X + px, b + H + .2, Z + pz, ry, () => near ? rail(k, 0, 0, .02, L, .75, { gap: .22, post: true }) : k.box(0, .1, 0, L, .6, .06, TEAK, S.teak)); }
    else { // the open pavilion on top, from which the spires of Alandi were said to be seen
      const n = 4, m = 3; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) if (!i || i === n || !j || j === m) column(k, X - w / 2 + .3 + i * (w - .6) / n, b, Z - d / 2 + .3 + j * (d - .6) / m, 2.5, { seg: near ? 12 : 6, bracket: 1 });
      for (const [px, pz, ry, L] of SIDES(w - .6, d - .6)) k.at(X + px, b, Z + pz, ry, () => { const q = ry % PI ? m : n; for (let i = 0; i < q; i++) { const u = -L / 2 + (i + .5) * L / q; cuspArch(k, u, 1.55, 0, L / q - .3, .7, { c: TEAK }); } k.box(0, 2.5, 0, L + .3, .26, .26, TEAK, S.teak); });
      const e = 1, hw = w / 2 + e, hd = d / 2 + e, r = 1.9, T = b + 2.76; for (const [px, pz, ry, L, D2] of [[0, hd, 0, w + e * 2, hd], [hw, 0, PI / 2, d + e * 2, hd], [0, -hd, PI, w + e * 2, hd], [-hw, 0, -PI / 2, d + e * 2, hd]]) k.at(X + px, T, Z + pz, ry, () => { const R = Math.hypot(D2, r); slope(k, [-L / 2, 0, 0], [1, 0, 0], [0, r / R, -D2 / R], L, R, { inL: hd, inR: hd, pitch: .2, row: .36, seed: 90 + ry, age: .5 }); face(k, [[-L / 2, -.1, 0], [-L / 2 + hd, r - .1, -D2], [L / 2 - hd, r - .1, -D2], [L / 2, -.1, 0]], TEAK2, S.teak); k.box(0, -.22, 0, L, .16, .04, TEAK, S.teak); });
      ridge(k, [X - hw + hd, T + r + .05, Z], [X + hw - hd, T + r + .05, Z], .15, 3); for (const s of [-1, 1]) k.lathe([[.16, 0], [.2, .12], [.1, .22], [.16, .36], [.07, .52], [.02, .8], [0, .95]], 12, X + s * (hw - hd), T + r + .1, Z, '#b8892f', M.metal); }
  } });
}
