// The black roadster bicycle: 28-inch wheels, double-bar steel frame, rod brakes, full chaincase, sprung leather saddle, carrier.
// This pattern came from England and has been made in India since the 1950s with very little change. Faces +z; chain on the rider's right (-x).
import * as THREE from 'three';
import { M } from './kit.js';
import { skin, wire, both, tyreOf } from './motors.js';
const PI = Math.PI, CHROME = '#c9ccce';
export function roadster(k, c = '#16181a', o = {}) {
  const r = .352, F = .575, B = -.55, bb = [.29, -.02], old = o.old, bright = old ? '#8d8a82' : CHROME, thin = k.thin; k.thin = o.near ? 0 : 1;
  for (const z of [B, F]) tyreOf(k, 0, r, z, r, .04, 'spoke', .312);
  const P = (a, b, w = .0145) => k.rod(a, b, w, c, M.gloss), seat = [0, .82, -.205], head = [0, .9, .405], low = [0, .7, .44];
  P([0, bb[0], bb[1]], seat, .0155); P([0, .8, -.2], [0, .865, .41]); if (o.double !== 0) P([0, .72, -.17], [0, .76, .43], .013); P([0, bb[0], bb[1]], low, .016); P(head, low, .019); P([0, .935, .392], [0, .885, .408], .021);
  both((s) => { P([s * .05, r, B], [s * .02, .79, -.195], .008); P([s * .055, r, B], [s * .035, bb[0], bb[1]], .0095); wire(k, [[s * .022, .7, .442], [s * .045, .66, .455], [s * .048, .5, .51], [s * .046, r, F]], .0105, c, M.gloss); k.add('cyl', s * .062, r, B, .013, .02, .013, bright, M.metal, 0, 0, PI / 2); k.add('cyl', s * .056, r, F, .011, .02, .011, bright, M.metal, 0, 0, PI / 2); });
  // mudguards with a pale tail patch
  for (const [z, a, b, col] of [[F, .55, 2.75, c], [B, .1, 2.72, c]]) { skin(k, 22, 4, (u, v) => { const t = a + (b - a) * u, q = v * 2 - 1, R = r + .026 - .016 * q * q; return [q * .028, r + R * Math.sin(t), z + R * Math.cos(z > 0 ? t : PI - t)]; }, col, M.gloss, (p) => [0, p.y - r, p.z - z]); for (const t of [z > 0 ? 2.6 : 2.55, 1.5]) both((s) => { const y = r + (r + .02) * Math.sin(t), q = z + (r + .02) * Math.cos(z > 0 ? t : PI - t) * 1; k.rod([s * .05, r, z], [s * .024, y, q], .0022, bright, M.metal); }); }
  k.box(0, .3, B - r - .045, .045, .1, .006, '#dcd8c8', M.plain); k.box(0, .5, B - r - .02, .04, .045, .018, '#8e1512', M.gloss);
  // the chaincase, a flat tin box round chain and chainwheel
  { const x = -.062, A = [bb[0], bb[1], .108], Z = [r, B, .062], O = []; for (let i = 0; i <= 12; i++) { const t = -PI / 2 + i / 12 * PI; O.push([A[0] + A[2] * Math.sin(t), A[1] + A[2] * Math.cos(t)]); } for (let i = 0; i <= 10; i++) { const t = PI / 2 + i / 10 * PI; O.push([Z[0] + Z[2] * Math.sin(t), Z[1] + Z[2] * Math.cos(t)]); } O.push(O[0]); const n = O.length - 1, cy = (A[0] + Z[0]) / 2, cz = (A[1] + Z[1]) / 2; for (const s of [-1, 1]) skin(k, n, 3, (u, v, i) => { const e = [1, .985, .94, 0][v * 3 | 0] ?? 0; return [x + s * (.014 + .004 * v), e ? O[i][0] + (cy - O[i][0]) * (1 - e) : cy, e ? O[i][1] + (cz - O[i][1]) * (1 - e) : cz]; }, c, M.gloss, [s, 0, 0]); skin(k, n, 1, (u, v, i) => [x + (v * 2 - 1) * .014, O[i][0], O[i][1]], c, M.gloss, (p) => [0, p.y - cy, p.z - cz]); }
  // cranks, pedals
  const crank = () => { for (const s of [-1, 1]) { k.rod([s * .075, bb[0], bb[1]], [s * .092, bb[0] + s * .165, bb[1] + s * .03], .0085, bright, M.metal); k.box(s * .145, bb[0] + s * .165 - .012, bb[1] + s * .03, .09, .024, .062, '#17181a', M.rubber); } k.add('cyl', 0, bb[0], bb[1], .02, .15, .02, bright, M.metal, 0, 0, PI / 2); }; if (o.ridden) k.part(7, [bb[0], bb[1], r * 2.4], crank); else crank();
  // handlebar swept back, rod brakes, bell
  k.rod([0, .9, .4], [0, 1.0, .375], .0125, bright, M.metal); both((s) => { wire(k, [[0, 1.0, .385], [s * .1, 1.005, .4], [s * .2, 1.02, .37], [s * .255, 1.03, .28], [s * .265, 1.025, .19]], .011, bright, M.metal); k.rod([s * .262, 1.028, .27], [s * .267, 1.024, .15], .0165, '#141414', M.rubber); wire(k, [[s * .235, .985, .3], [s * .2, .985, .375], [s * .09, .97, .405], [s * .03, .96, .42]], .005, bright, M.metal); }); k.rod([.02, .96, .42], [.03, .68, .5], .004, bright, M.metal); both((s) => k.rod([s * .03, .7, .5], [s * .034, .56, .522], .0035, bright, M.metal)); k.add('dome', .13, 1.02, .39, .026, .024, .026, bright, M.metal);
  // sprung saddle
  k.rod([0, .8, -.2], [0, .875, -.222], .0125, bright, M.metal); skin(k, 14, 12, (u, v) => { const a = u * PI, z = -.06 - .29 * v, w = .022 + .085 * Math.pow(Math.max(0, (v - .3) / .7), 1.2), h = .905 + .016 * Math.cos(v * PI * 2) - .012 * v; return [-w * Math.cos(a) * (v > .97 ? .86 : 1), h + .018 * Math.sin(a) - .035 * (1 - Math.sin(a)) * (.4 + v * .6), z]; }, '#3b2114', M.gloss, [0, 1, 0]); both((s) => { for (let i = 0; i < 5; i++) k.add('ring', s * .062, .84 + i * .011, -.31, .017, .017, .28, bright, M.metal, PI / 2); k.rod([s * .062, .835, -.31], [s * .02, .85, -.21], .004, bright, M.metal); });
  // carrier with its spring clip
  both((s) => { wire(k, [[s * .03, .73, -.27], [s * .065, .745, -.34], [s * .065, .745, -.73], [s * .03, .745, -.76]], .0055, '#1b1c1d', M.metal); k.rod([s * .065, .745, -.68], [s * .055, r, B], .0045, '#1b1c1d', M.metal); k.rod([s * .03, .765, -.3], [s * .03, .76, -.7], .0035, bright, M.metal); }); for (const z of [-.4, -.52, -.64]) k.rod([-.065, .745, z], [.065, .745, z], .004, '#1b1c1d', M.metal);
  if (o.lamp) { k.add('cyl', 0, .88, .5, .034, .05, .034, bright, M.metal, PI / 2); k.add('ball', 0, .88, .527, .031, .031, .012, '#e7e2d2', M.pane); }
  if (!o.ridden) k.rod([.05, .33, -.42], [.2, .0, -.36], .008, bright, M.metal); if (o.bag) { k.box(0, .62, .02, .02, .13, .3, '#6b4a2c', M.cloth); }
  k.thin = thin;
}
// leaning on its stand
export const leaning = (k, c, o) => { k.stack.push(k.X.clone()); k.X.multiply(new THREE.Matrix4().makeRotationZ(-.12)); roadster(k, c, o); k.X = k.stack.pop(); };
