// Buildings that really stood here. Positions are real; missing detail is reconstructed.
import { M } from './kit.js';
import { door, post } from './houses.js';
import { lot, S, rgb, ashlar, plane, slit } from './monuments/masonry.js';
import { DARKSTONE } from './monuments/fort.js';
import { ring } from './monuments/timber.js';
import { shikhar, MARATHA } from './monuments/shikhar.js';
import { shaniwar, garden } from './monuments/shaniwar.js';
import { palace } from './monuments/palace.js';
import { plaza } from './monuments/plaza.js';
import { lalmahal } from './monuments/lalmahal.js';
import { kasba } from './monuments/kasba.js';
import { mandai } from './monuments/mandai.js';
import { parvati } from './monuments/parvati.js';
import { pataleshwar } from './monuments/pataleshwar.js';
import { vishrambaug } from './monuments/vishrambaug.js';
import { shinde } from './monuments/shinde.js';
import { omkareshwar, tulshibaug, dagdusheth, deepmala } from './monuments/temples.js';
import { darwaza, bandhara, nala } from './monuments/hills.js';
import { agaKhan, station, fergusson, fitzgerald, sangam, lakdi, lakdiWood } from './monuments/raj.js';
import { nanaWada, bhideWada } from './monuments/wadas.js';
const BASALT = '#5f5b55', BRICK = '#8f4a32', WOOD = '#5a3a22', DARK = '#352214', TILE = '#9c4a2c', LIME = '#e2d6bb', GOLD = '#c79a3b';

function bastion(k, x, z, h) {
  k.lathe([[7.2, -5], [6.6, 2.4]], 20, x, 0, z, BASALT, M.stone); k.lathe([[6.5, 2.4], [6.1, h]], 20, x, 0, z, BRICK, M.brick); k.add('cyl', x, h, z, 6.3, .3, 6.3, BASALT, M.stone);
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; k.box(x + Math.cos(a) * 5.9, h, z + Math.sin(a) * 5.9, 1.5, 1.35, .55, BRICK, M.brick, -a + 1.571); }
}
function wall(k, x0, z0, x1, z1, h) {
  const L = Math.hypot(x1 - x0, z1 - z0), a = -Math.atan2(z1 - z0, x1 - x0);
  k.at((x0 + x1) / 2, 0, (z0 + z1) / 2, a, () => { k.box(0, -5, 0, L, 7.4, 3, BASALT, M.stone); k.box(0, 2.4, 0, L, h - 2.4, 2.5, BRICK, M.brick); k.box(0, h - .1, 0, L, .25, 2.8, BASALT, M.stone); const n = Math.floor(L / 2.1); for (let i = 0; i < n; i++) for (const s of [-1, 1]) k.box(-L / 2 + (i + .5) * L / n, h + .15, s * .95, 1.35, 1.25, .5, BRICK, M.brick); });
}
function pavilion(k, w, d, n, h) { // open timber hall with a tiled roof
  k.box(0, 0, 0, w, .25, d, WOOD, M.wood); for (let i = 0; i <= n; i++) for (const s of [-1, 1]) post(k, -w / 2 + .3 + i * (w - .6) / n, .25, h, s * (d / 2 - .3));
  for (const s of [-1, 1]) { k.box(0, .95, s * (d / 2 - .3), w, .1, .12, WOOD, M.wood); for (let i = 0; i < n * 5; i++) k.box(-w / 2 + .3 + i * (w - .6) / (n * 5), .3, s * (d / 2 - .3), .05, .65, .05, WOOD, M.wood); }
  k.box(0, h + .1, 0, w + .3, .2, d + .3, WOOD, M.wood); k.add('hip', 0, h + .3, 0, w + 2, 2.4, d + 2.2, TILE, M.tile);
}
// the yard side of a range: turned teak columns, cusped arches, painted panels, galleries above
function carved(k, L, fl) {
  const n = Math.max(3, Math.round(L / 3.1)), b = L / n, z = -8.7, T = '#6b3f22', T2 = '#7d4c2a'; k.box(0, 0, -8.3, L, 1, 1.7, BASALT, M.stone);
  for (let f = 0; f < fl; f++) { const y = 1 + f * 3.4; k.box(0, y + 3.12, -8.2, L, .28, 1.5, T, M.wood); if (f) { k.box(0, y + .86, z, L, .09, .1, T2, M.wood); for (let i = 0; i < n * 7; i++) k.box(-L / 2 + (i + .5) * L / (n * 7), y, z, .05, .86, .05, T2, M.wood); }
    for (let i = 0; i <= n; i++) k.lathe(f ? [[.13, 0], [.09, .5], [.12, 2.3], [.2, 2.7], [.2, 3.1]] : [[.26, 0], [.26, .2], [.15, .34], [.2, .7], [.11, 1.5], [.13, 2.2], [.26, 2.5], [.16, 2.62], [.24, 3.1]], f ? 7 : 11, -L / 2 + i * b, y, z, T, M.wood);
    for (let i = 0; i < n; i++) { const X = -L / 2 + (i + .5) * b; for (let j = 0; j < 9; j++) { const u = (j + .5) / 9 * 2 - 1, q = Math.sqrt(1 - .95 * u * u) * .8 + .18 * Math.abs(Math.cos(3.5 * Math.PI * u)), h = 1 - Math.min(1, q); k.box(X + u * (b / 2 - .12), y + 3.12 - .16 - h * 1.1, z, (b - .24) / 9 + .01, .18 + h * 1.1, .1, T2, M.wood); }
      if (f) { k.box(X, y + .5, -7.56, 1.1, 1.9, .08, '#2b2016', M.plain); for (const q of [-1, 1]) k.box(X + q * .82, y + .5, -7.62, .52, 1.9, .06, '#3f5a4a', M.wood); continue; }
      if (i % 4 === 2) { k.box(X, y, -7.58, 1.5, 2.5, .1, DARK, M.wood); for (let q = 0; q < 4; q++) for (const c of [-1, 1]) k.ball(X + c * .36, y + .4 + q * .56, -7.66, .06, GOLD, M.metal); continue; }
      k.box(X, y + .35, -7.54, b - .5, 2.3, .06, '#a5302a', M.earth); k.box(X, y + .47, -7.58, b - .76, 2.06, .06, '#eadfbf', M.earth); k.rod([X, y + .6, -7.64], [X, y + 1.9, -7.64], .02, '#3f6b3a', M.earth); for (let q = 0; q < 3; q++) for (const c of [-1, 1]) k.add('ball', X + c * (.18 + q * .07), y + .85 + q * .34, -7.64, .13, .05, .02, '#3f6b3a', M.earth, 0, 0, c * .7); k.add('ball', X, y + 1.98, -7.65, .22, .2, .03, '#c2304a', M.earth); k.add('ball', X, y + 1.98, -7.67, .08, .08, .03, '#e8b03a', M.earth); if (i % 2) { k.rod([X, y + 2.3, -8.3], [X, y + 3.1, -8.3], .012, GOLD, M.metal); k.ball(X, y + 2.2, -8.3, .13, '#ffd9a0', M.lamp); } } }
}
export function shaniwarWada(k, year) {
  const whole = year < 1828; shaniwar(k, year);
  if (whole) {
    const q = k.coarse; if (!k.solid) k.coarse = 2; palace(k, year); k.coarse = q; // event sets see it only over the wall
    if (year >= 1774) lot(k, () => k.at(0, .1, -58, 0, () => { k.add('cyl', 0, .3, 0, 7, .8, 7, BASALT, M.stone); k.add('cyl', 0, .74, 0, 6.3, .05, 6.3, '#2f6a74', M.gloss); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; k.add('ball', Math.cos(a) * 5.2, .9, Math.sin(a) * 5.2, .5, .35, .5, '#d9c9a4', M.stone); k.rod([Math.cos(a) * 4.8, 1, Math.sin(a) * 4.8], [Math.cos(a) * 2.6, 2.3, Math.sin(a) * 2.6], .035, '#cfe6ea', M.gloss); } }));
  } else garden(k, year);
}
// its own landmark, 125 m north of the fort's middle, so that it keeps its own height and its own clear ground
export const katrajDam = (k) => bandhara(k, 168, 8, { seed: 5 });
export const clear = () => {}; // draws nothing: its box in the pack only keeps trees off stairs, courts and water
export function shaniwarPlaza(k, year) {
  const { ground: g, solid: s, deck: d } = k; if (g) k.ground = (x, z) => g(x, z + 125); if (s) k.solid = (x, z, w, q) => s(x, z + 125, w, q); if (d) k.deck = (f) => d((x, z) => f(x, z - 125));
  k.at(0, 0, 125, 0, () => plaza(k, year)); k.ground = g; k.solid = s; k.deck = d;
}
const band4 = (k, W, y) => ring(k, 0, y, 0, W, W, [[.06, 0], [.34, .1], [.42, .22], [.12, .34], [-.5, .4]], () => rgb(DARKSTONE[3]), S.hewn);
export function temple(k, o = {}) { // Maratha shrine: hall in front, stepped plaster tower behind
  const w = o.w || 7, c = o.c || LIME; k.box(0, -4, -4, w + 5, 4.7, 17, BASALT, M.stone); for (let i = 0; i < 3; i++) k.box(0, -.5, 5 + i * .45, 4, .5 + .55 - i * .2, .5, BASALT, M.stone);
  k.at(0, .7, 0, 0, () => pavilion(k, w + 1, 7, 3, 3.1)); k.box(0, .7, -8, w - .6, 5, w - .6, o.stone ? BASALT : c, o.stone ? M.stone : M.earth); k.box(0, .7, -4.8, 1.8, 2.6, .3, '#1a0f08', M.plain); k.ball(0, 1.7, -4.55, .3, '#e8601c', M.gloss); k.ball(0, 2.9, -4.4, .08, '#ffc266', M.lamp);
  k.at(0, .7, -8, 0, () => { const W = w - .6; for (let s = 0; s < 4; s++) k.at(0, 0, 0, s * Math.PI / 2, () => ashlar(k, plane(0, 0, W / 2 + .06), { u0: -W / 2 - .06, u1: W / 2 + .06, v0: 0, v1: 5, course: .42, tones: DARKSTONE, seed: s, age: .6, holes: s ? [] : [slit(0, 0, 1.8, 2.6)] })); band4(k, W, 5); const bare = o.stone || o.top; shikhar(k, 0, 5.25, 0, W * .96, W * 1.55, { ...(bare ? MARATHA.stone : MARATHA.lime), age: bare ? .7 : .4, seed: 3 }); k.fly ? k.fly(.9, 5.2 + W * 1.55 + 1.6, 0, '#e8761c', 1) : 0; k.rod([.9, 4 + W * 1.55, 0], [.9, 7 + W * 1.55, 0], .035, WOOD, M.wood); });
  for (const s of [-1, 1]) k.at(s * (w / 2 + 3.6), 0, 7.5, 0, () => deepmala(k, 6));
}
export { kasba };
export const lalMahal = (k, modern) => lalmahal(k, modern);
export { darwaza, bandhara, nala, mandai, parvati, pataleshwar, vishrambaug, shinde, omkareshwar, tulshibaug, dagdusheth, agaKhan, station, fergusson, fitzgerald, sangam, lakdi, lakdiWood, nanaWada, bhideWada };
export function bridge(k, L, w, o = {}) { // along x
  const n = Math.round(L / 13), c = o.wood ? WOOD : o.modern ? '#a8a7a2' : BASALT, m = o.wood ? M.wood : o.modern ? M.plain : M.stone; k.box(0, 0, 0, L, .9, w, c, m); for (const s of [-1, 1]) { k.box(0, .9, s * (w / 2 - .2), L, 1, .35, c, m); if (o.lamps) for (let i = 0; i < n; i++) { const x = -L / 2 + (i + .5) * L / n; k.rod([x, 1.9, s * w / 2], [x, 5.6, s * w / 2], .06, '#26302b', M.metal); k.ball(x, 5.7, s * w / 2, .24, '#ffdf9a', M.lamp); } }
  for (let i = 0; i <= n; i++) { const x = -L / 2 + i * L / n; if (o.wood) for (const s of [-1, 0, 1]) k.rod([x, 0, s * w * .35], [x + s * .4, -9, s * w * .42], .28, c, m); else { k.box(x, -10, 0, 2.4, 10, w + .6, c, m); if (i < n) for (let q = 0; q < 5; q++) { const a = (q + .5) / 5 * Math.PI; k.box(x + L / n / 2 - Math.cos(a) * (L / n / 2 - 1), -.4 - (1 - Math.sin(a)) * 3, 0, 1.6, .7 + (1 - Math.sin(a)) * 2, w, c, m); } } }
}
export function haud(k) { // stone cistern fed by the Katraj aqueduct
  k.box(0, -2, 0, 8, 2.9, 6, BASALT, M.stone); k.box(0, .85, 0, 7, .08, 5, '#2f6a74', M.gloss); for (const s of [-1, 1]) k.box(0, .9, s * 2.75, 8, .25, .5, BASALT, M.stone); k.box(0, .9, -3.4, 3, 2.6, .8, BASALT, M.stone); k.add('dome', 0, 3.5, -3.4, 1.5, .7, .4, BASALT, M.stone); k.rod([0, 2, -2.9], [0, 1.2, -2.2], .07, '#bfe0e6', M.gloss);
}
export function ghat(k, L) { for (let i = 0; i < 14; i++) k.box(0, -3 - i * .42, i * .75, L, 3, .8, BASALT, M.stone); for (let i = 0; i < 5; i++) k.at(-L / 2 + 4 + i * (L - 8) / 4, 0, -1.5, 0, () => { k.box(0, -1, 0, 1.6, 2.1, 1.6, BASALT, M.stone); k.add('dome', 0, 1.1, 0, .7, .7, .7, LIME, M.earth); }); }
export function metro(k, L) { for (let i = 0; i <= L / 26; i++) { const x = -L / 2 + i * 26; k.post(x, -2, 0, 1.05, 11.5, '#b8b7b2', M.wall, 'cyl'); k.box(x, 9.2, 0, 2.4, 1.5, 8, '#b8b7b2', M.wall); } k.box(0, 10.7, 0, L, 1.5, 8.6, '#c3c2bd', M.wall); for (const s of [-1, 1]) k.box(0, 12.2, s * 4.2, L, 1.1, .25, '#c3c2bd', M.wall); }
export function metroTrain(k) { for (let c = 0; c < 3; c++) k.at(0, 0, (c - 1) * 21.6, 0, () => { k.box(0, .4, 0, 2.9, 3.4, 21, '#e9ebee', M.gloss); k.box(0, 1.6, 0, 2.96, 1.15, 20, '#20303a', M.glass); k.box(0, .75, 0, 2.97, .35, 21, '#6a2c91', M.gloss); k.box(0, 3.8, 0, 2.6, .3, 20, '#b9bdc2', M.metal); }); }
