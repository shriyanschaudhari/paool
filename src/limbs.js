// Arms, hands and fingers: where each one goes, worked out from the real joints of the figure that is wearing it.
// An arm is given a place for the hand to be and a way for the palm to face; shoulder, elbow and the turning of the
// forearm follow from that. A hand is given one of a few shapes, finger by finger. What a hand holds is built in the
// same frame as the grip, so it cannot float or cut through.
import * as THREE from 'three';
const V3 = THREE.Vector3, M4 = THREE.Matrix4, R = Math.PI / 180, v = (x, y, z) => new V3(x, y, z), X = v(1, 0, 0), Y = v(0, 1, 0), Z = v(0, 0, 1);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const about = (p, m) => new M4().makeTranslation(p.x, p.y, p.z).multiply(m).multiply(new M4().makeTranslation(-p.x, -p.y, -p.z)), spin = (ax, a) => new M4().makeRotationAxis(ax, a);
const frame = (a, b) => { const x = a.clone().normalize(), z = x.clone().cross(b).normalize(), y = z.clone().cross(x); return new M4().makeBasis(x, y, z); }, turn = (a, b, A, B) => frame(A, B).multiply(frame(a, b).transpose()); // carries the pair a, b on to A, B

// Finger shapes, in degrees. Four fingers from index to little: knuckle, middle joint, end joint, spread toward the
// thumb. Thumb: away from the palm, across toward the fingers, rolled on itself, then its own two joints.
export const HANDS = {
  rest: { f: [[17, 24, 12, 2], [22, 30, 16, 0], [27, 34, 18, -2], [30, 34, 18, -4]], t: [6, 6, 8, 4, 8] },
  loose: { f: [[24, 30, 15, 1], [30, 37, 19, 0], [35, 42, 22, -1], [39, 42, 22, -3]], t: [10, 10, 12, 8, 12] },
  open: { f: [[2, 10, 5, 6], [5, 13, 7, 1], [9, 16, 8, -4], [12, 20, 10, -11]], t: [16, 2, 6, 0, 6] },
  offer: { f: [[22, 24, 12, 5], [26, 32, 16, 1], [32, 38, 20, -3], [36, 40, 20, -8]], t: [22, 4, 14, 4, 14] },
  point: { f: [[6, 8, 4, 0], [66, 84, 42, 0], [72, 86, 44, -1], [74, 80, 44, -2]], t: [26, 24, 24, 26, 34] },
  fist: { f: [[80, 98, 56, 0], [84, 100, 58, 0], [86, 98, 58, 0], [86, 92, 56, 0]], t: [30, 26, 34, 28, 42] },
  grip: { r: .0125, t: [40, 22, 34, 24, 34] },
  wide: { r: .0165, t: [44, 12, 30, 18, 26] },
  thin: { r: .0065, t: [32, 26, 34, 28, 40] },
  hook: { r: .0095, t: [12, 14, 14, 12, 20] },
  flat: { f: [[1, 5, 3, -1], [1, 5, 3, 0], [1, 6, 3, 1], [2, 8, 4, 3]], t: [-6, 58, 0, 0, 0] },
  sheet: { f: [[44, 52, 24, 0], [52, 56, 26, 0], [60, 58, 28, -1], [64, 56, 28, -2]], t: [24, 14, 24, 10, 6] },
  phone: { f: [[10, 52, 28, 5], [9, 58, 32, 1], [10, 60, 34, -3], [14, 58, 34, -8]], t: [44, 18, 30, 6, 18] },
  load: { f: [[16, 26, 16, 9], [15, 27, 17, 3], [17, 27, 17, -4], [20, 27, 16, -12]], t: [30, -8, 16, 0, 12] },
  tray: { f: [[8, 16, 9, 7], [7, 15, 9, 2], [9, 16, 10, -4], [12, 18, 10, -11]], t: [16, -8, 6, 0, 8] },
};
export const SHAPES = Object.keys(HANDS), shape = (n) => SHAPES.indexOf(n);
// what each hand does through each of the body's own movements: right from, right to, left from, left to
export const HAND_OF = { walk: 'rest loose rest loose', idle: 'rest loose rest loose', talk: 'open offer loose rest', carry: 'load load rest loose', sit: 'rest open rest open', seat: 'rest open rest open', stir: 'grip grip grip grip', ride: 'grip grip grip grip', mount: 'thin thin thin thin', push: 'wide wide wide wide', pedal: 'grip grip grip grip', cheer: 'fist fist open open', swing: 'grip grip grip grip', namaste: 'flat flat flat flat', run: 'fist loose fist loose', warm: 'offer open rest loose', curt: 'flat open fist fist', afraid: 'open open open open', sad: 'loose rest loose loose', amused: 'loose offer rest loose' };

// the hand at rest: which way it points, which way the thumb lies, which way the palm looks
export function handOf(F, S) {
  F.hands ||= {}; if (F.hands[S]) return F.hands[S]; const j = (b) => v(...F.j(b + '.' + S)), w = j('wrist'), k = [2, 3, 4, 5].map((f) => j(`finger${f}-1`)), mid = k[1].clone().add(k[2]).multiplyScalar(.5), d = mid.clone().sub(w), len = d.length(); d.normalize();
  const a = k[0].clone().sub(k[3]); a.addScaledVector(d, -a.dot(d)).normalize(); const n = d.clone().cross(a).multiplyScalar(S === 'L' ? 1 : -1), sc = len / .0925, tips = F.P.h.figures[F.name].tips, tip = (f) => v(...tips[(S === 'L' ? 0 : 5) + f - 1]);
  const s = a.clone().multiplyScalar(Math.cos(9 * R)).addScaledVector(d, Math.sin(9 * R)); // how a shaft lies across the palm
  return F.hands[S] = { S, w, d, a, n, s, mid, sc, len, j, tip, grip: (r) => mid.clone().addScaledVector(n, .0150 * sc + r).addScaledVector(d, -.013 * sc), palm: mid.clone().lerp(w, .42).addScaledVector(n, .017 * sc) };
}
// how far each joint must fold for the finger to lie against a shaft of radius r
function close(h, q, s0, r, f) { const c = h.grip(r), fd = h.d.clone(), across = q[0].clone().sub(c), t = across.dot(h.a) / h.s.dot(h.a), p = c.addScaledVector(h.s, t).sub(q[0]), x = p.dot(fd), y = p.dot(h.n), L = [0, 1].map((i) => q[i].distanceTo(q[i + 1])), th = [.0098, .0086, .0076].map((e) => e * h.sc * (f === 5 ? .86 : 1)); let px = 0, py = 0, was = 0; const out = [];
  for (let i = 0; i < 3; i++) { const dx = x - px, dy = y - py, D = Math.hypot(dx, dy), al = Math.atan2(dy, dx), be = Math.asin(clamp((r + th[i]) / D, -1, 1)); let an = al - be; while (an < was - .6) an += 6.28319; const e = clamp(an - was, i ? .15 : -.1, [1.6, 1.72, .95][i]); out.push(e); was += e; if (i < 2) { px += Math.cos(was) * L[i]; py += Math.sin(was) * L[i]; } } return [...out, (3.4 - f) * .03]; }
// the fifteen bones of one hand in one shape, as movements on top of the wrist
export function fingers(F, S, name) {
  const h = handOf(F, S), P = HANDS[name], out = [], side = S === 'L' ? 1 : -1, sd = h.n.clone().multiplyScalar(side);
  { const q = [h.j('finger1-1'), h.j('finger1-2'), h.j('finger1-3'), h.tip(1)], ax = q[1].clone().sub(q[0]).normalize(), [ab, ad, ro, m, i] = P.t.map((x) => x * R), up = ax.clone().cross(h.n).normalize();
    let fl = q[2].clone().sub(q[0]).cross(q[3].clone().sub(q[2])); if (fl.lengthSq() < 1e-10) fl = ax.clone().cross(h.n); fl.normalize(); const near = fl.clone().cross(q[3].clone().sub(q[2])); if (near.dot(h.n.clone().addScaledVector(h.a, -.8)) < 0) fl.negate();
    const A = about(q[0], spin(up, ab).multiply(spin(sd, -ad)).multiply(spin(ax, ro * side))), B = A.clone().multiply(about(q[1], spin(fl, m))), C = B.clone().multiply(about(q[2], spin(fl, i))); out.push(A, B, C); }
  for (let f = 2; f < 6; f++) { const q = [1, 2, 3].map((k) => h.j(`finger${f}-${k}`)).concat(h.tip(f)), s = [0, 1, 2].map((i) => q[i + 1].clone().sub(q[i]).normalize()), n = h.n.clone().addScaledVector(s[0], -h.n.dot(s[0])).normalize(), ax = s[0].clone().cross(n).normalize(), bend = (a, b) => Math.atan2(a.clone().cross(b).dot(ax), a.dot(b)), was = [Math.asin(clamp(s[0].dot(h.n), -1, 1)), bend(s[0], s[1]), bend(s[1], s[2]), Math.atan2(s[0].dot(h.a), s[0].dot(h.d))], g = (P.r ? close(h, q, s[0], P.r, f) : P.f[f - 2].map((x) => x * R)).map((x, i) => x - was[i]);
    // as a finger folds it leans toward the base of the thumb
    const lean = (3.2 - f) * .055 * clamp((g[0] + was[0]) / 1.4, 0, 1), A = about(q[0], spin(sd, g[3] + lean).multiply(spin(ax, g[0]))), B = A.clone().multiply(about(q[1], spin(ax, g[1]))), C = B.clone().multiply(about(q[2], spin(ax, g[2]))); out.push(A, B, C); }
  return out;
}
// Shoulder, elbow, forearm and wrist for a hand that should be at `at`. Everything is measured from the chest at rest.
// t: at (where), of (which point of the resting hand goes there), turn (how the hand is turned), pole (where the elbow points), lift (shoulder raised)
export function reach(F, S, t) {
  const g = S === 'L' ? 1 : -1, C0 = v(...F.j('clavicle.' + S)), A0 = v(...F.j('upperarm01.' + S)), E0 = v(...F.j('lowerarm01.' + S)), W0 = v(...F.j('wrist.' + S)), F0 = v(...F.j('lowerarm02.' + S)), h = handOf(F, S);
  const cl = about(C0, spin(Z, (t.lift || 0) * g).multiply(spin(Y, -(t.fore || 0) * g))), A = A0.clone().applyMatrix4(cl), u = A0.distanceTo(E0), l = E0.distanceTo(W0), W = t.at.clone().sub((t.of || h.w).clone().sub(h.w).applyMatrix4(t.turn)), D = W.clone().sub(A), far = clamp(D.length(), Math.abs(u - l) + .03, (u + l) * .992); D.normalize(); W.copy(A).addScaledVector(D, far);
  const p = t.pole.clone().addScaledVector(D, -t.pole.dot(D)).normalize(), c = (u * u + far * far - l * l) / (2 * u * far), E = A.clone().addScaledVector(D, u * c).addScaledVector(p, u * Math.sqrt(Math.max(0, 1 - c * c)));
  const hinge0 = E0.clone().sub(A0).cross(W0.clone().sub(E0)).normalize(), hinge = p.clone().cross(D).negate().normalize(); // the elbow folds the same way it does in the body at rest
  const x0 = E0.clone().sub(A0).normalize(), y0 = W0.clone().sub(E0).normalize(), x1 = E.clone().sub(A).normalize(), y1 = W.clone().sub(E).normalize(), up = turn(x0, hinge0, x1, hinge), sw = new M4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(x0, x1)), fo = turn(y0, hinge0, y1, hinge);
  const q = h.a.clone().addScaledVector(y0, -h.a.dot(y0)).applyMatrix4(fo), r = h.a.clone().applyMatrix4(t.turn); r.addScaledVector(y1, -r.dot(y1)); const tw = r.lengthSq() < 1e-6 ? 0 : Math.atan2(q.clone().cross(r).dot(y1), q.dot(r));
  const e0 = hinge0.clone().applyMatrix4(sw), tu = Math.atan2(e0.clone().cross(hinge).dot(x1), e0.dot(hinge)), U0 = v(...F.j('upperarm02.' + S)), k0 = A0.distanceTo(U0) / u; // the upper arm turns on itself little by little too
  const place = (from, to, m) => new M4().makeTranslation(to.x, to.y, to.z).multiply(m).multiply(new M4().makeTranslation(-from.x, -from.y, -from.z)), share = (k) => spin(y1, tw * k).multiply(fo);
  return { bones: [cl, place(A0, A, spin(x1, tu * .3).multiply(sw)), place(U0, A.clone().lerp(E, k0), up), place(E0, E, share(.22)), place(F0, E.clone().lerp(W, E0.distanceTo(F0) / l), share(.66)), place(h.w, W, t.turn)], tw, E, W };
}
export const ARM = ['clavicle', 'upperarm01', 'upperarm02', 'lowerarm01', 'lowerarm02', 'wrist'];

// Places are given as [out from the middle, up, forward] on the right side of each body and mirrored for the left.
const S2 = (S) => (S === 'L' ? 1 : -1);
export function measures(F) { return F.ms ||= (() => { const k = F.height / 1.706, sh = F.j('upperarm01.L'), fr = (y, a = 0) => F.gir(a, y), al = v(...sh).distanceTo(v(...F.j('lowerarm01.L'))) + v(...F.j('lowerarm01.L')).distanceTo(v(...F.j('wrist.L'))); return { k, sh, al, zc: F.zc, out: (y) => fr(y, Math.PI / 2), front: (y) => F.zc + fr(y, 0) }; })(); }
export const slab = (h) => h.a.clone().multiplyScalar(.80).addScaledVector(h.d, .60); // the long way of a phone lying across the fingers
const hold = (F, S, p, o) => { const g = S2(S), h = handOf(F, S), f = (q) => v(q[0] * g, q[1], q[2]); // o.shaft and o.palm: a grip round something; or o.dir and o.palm: a free hand
  return { at: v(p[0] * g, p[1], p[2]), of: o.shaft ? h.grip(o.r ?? .012) : o.of === 'palm' ? h.palm : h.w, turn: o.diag ? turn(slab(h), h.n, f(o.diag), f(o.palm)) : o.shaft ? turn(h.s, h.n, f(o.shaft), f(o.palm)) : turn(h.d, h.n, f(o.dir), f(o.palm)), pole: f(o.pole || [.45, -.3, -1]), lift: o.lift, fore: o.fore }; };

// the arm hanging by its own weight, and swung from the shoulder
function hang(F, S, swing = 0, flex = .22, more = {}) { const m = measures(F), k = m.k, a = m.al * (1 - .055 * (flex / .4) ** 1.5), y = m.sh[1] - a, x = Math.max(m.sh[0] + .05 * k, m.out(Math.max(.1, y - .07 * k)) + .070 * k) + (more.out || 0), fw = swing + flex * .32, L = Math.sqrt(Math.max(.01, a * a - (x - m.sh[0]) ** 2)), dz = Math.sin(fw) * L, dy = Math.cos(fw) * L, tilt = fw + flex * .55; return hold(F, S, [x, m.sh[1] - dy, m.sh[2] + dz], { dir: [.03, -Math.cos(tilt), Math.sin(tilt)], palm: [-1, 0, -.34], pole: [.28, 0, -1] }); }
// what is held, and how: (moving, phase 0 to 1) gives each hand its place
export const HOLDS = {
  staff: { R: (F, mv, t, S = 'R') => { const m = measures(F), k = m.k, a = t * 6.28319, s = mv ? Math.sin(a) : 0, lift = mv ? .05 * Math.max(0, Math.cos(a)) : 0, y = m.sh[1] - .335 * k + lift; return hold(F, S, [m.sh[0] + .075 * k, y, m.zc + (.27 + .085 * s) * k], { shaft: [.03, 1, mv ? -.10 * s + .02 : .04], palm: [-1, 0, -.25], pole: [.5, -1, -.7] }); }, hand: 'grip' },
  spear: { R: (F, mv, t, S = 'R') => { const m = measures(F), k = m.k, a = t * 6.28319, s = mv ? Math.sin(a) : 0; return hold(F, S, [m.sh[0] + .09 * k, m.sh[1] - .22 * k + .02 * s, m.zc + (.25 + .02 * s) * k], { shaft: [.02, 1, .03 + .02 * s], palm: [-1, 0, -.3], pole: [.6, -1, -.5] }); }, hand: 'grip' },
  cane: { R: (F, mv, t, S = 'R') => { const m = measures(F), k = m.k, a = t * 6.28319, s = mv ? Math.sin(a) : 0, y = F.hip + .055 * k + (mv ? .035 * Math.max(0, Math.cos(a)) : 0); return hold(F, S, [m.sh[0] + .10 * k, y, m.zc + (.19 + .13 * s) * k], { shaft: [.06, 1, .10 - .16 * s], palm: [-.9, -.1, -.5], pole: [.5, 0, -1] }); }, hand: 'grip' },
  bag: { R: (F, mv, t, S = 'R') => { const m = measures(F), k = m.k, s = mv ? .13 * Math.sin(t * 6.28319 + Math.PI) : 0, y = m.sh[1] - m.al * .985; return hold(F, S, [Math.max(m.sh[0] + .05 * k, m.out(F.hip) + .085 * k), y - .06 * k, m.sh[2] + .03 + s * m.al * .6], { shaft: [.08, .1, 1], palm: [-1, .1, 0], pole: [.3, 0, -1] }); }, hand: 'hook' },
  sword: { R: (F, mv, t, S = 'R') => { const m = measures(F), k = m.k, s = Math.sin(t * 6.28319) * (mv ? .025 : .006); return hold(F, S, [m.sh[0] + .055 * k, F.waist + .035 * k + s, m.zc + .335 * k], { shaft: [.05, 1, -.18], palm: [-1, 0, -.12], pole: [.35, -1, -.8], r: .013 }); }, hand: 'grip' },
  musket: { R: (F, mv, t, S = 'R') => { const m = measures(F), k = m.k; return hold(F, S, [m.sh[0] + .03 * k, F.hip + .10 * k + (mv ? .012 * Math.sin(t * 12.566) : 0), m.zc + .15 * k], { shaft: [-.03, 1, -.07], palm: [-1, 0, .25], pole: [.5, 0, -1], r: .017 }); }, hand: 'grip' },
  raised: { R: (F, mv, t, S = 'R') => { const m = measures(F), k = m.k, w = Math.sin(t * 12.566); return hold(F, S, [m.sh[0] + (.10 + .02 * w) * k, m.sh[1] + (.30 + .03 * w) * k, m.zc + .27 * k], { shaft: [-.06 + .06 * w, .86, -.5 + .1 * w], palm: [-1, 0, .1], pole: [1, -.55, -.1], lift: .2, r: .013 }); }, hand: 'grip' },
  shield: { L: (F, mv, t, S = 'L') => { const m = measures(F), k = m.k, s = Math.sin(t * 6.28319) * (mv ? .02 : .006); return hold(F, S, [m.sh[0] - .02 * k, m.sh[1] - .30 * k + s, m.zc + .30 * k], { shaft: [-.45, .8, .1], palm: [-.55, -.1, -.85], pole: [.9, -.75, -.2] }); }, hand: 'grip' },
  sheet: { R: (F, mv, t, S = 'R') => { const m = measures(F), k = m.k, s = .006 * Math.sin(t * 6.28319); return hold(F, S, [.150 * k, m.sh[1] - .235 * k + s, m.zc + .335 * k], { shaft: [.0, .86, .5], palm: [-1, -.1, .1], pole: [.8, -1, -.2], r: .004 }); }, hand: 'sheet' },
  phone: { R: (F, mv, t, S = 'R') => { const m = measures(F), k = m.k, s = .005 * Math.sin(t * 6.28319); return hold(F, S, [.075 * k, m.sh[1] - .15 * k + s, m.zc + .30 * k], { diag: [-.10, .86, .42], palm: [-.12, .40, -.90], pole: [.6, -1, -.1], of: 'palm' }); }, hand: 'phone' },
  book: { L: (F, mv, t, S = 'L') => { const m = measures(F), k = m.k, s = .005 * Math.sin(t * 6.28319); return hold(F, S, [.075 * k, m.sh[1] - .27 * k + s, m.zc + .29 * k], { dir: [-.72, .22, .66], palm: [-.05, .92, -.42], pole: [.7, -1, -.2], of: 'palm' }); }, hand: 'tray' },
  head: { R: (F, mv, t, S = 'R') => { const m = measures(F), u = F.head; return hold(F, S, [.139, u.top + .150, u.z + .03 * m.k], { dir: [.04, .95, .30], palm: [-1, .02, -.2], pole: [1, -.12, .28], of: 'palm', lift: .22 }); }, hand: 'load' },
  basket: { R: (F, mv, t, S = 'R') => { const m = measures(F), u = F.head; return hold(F, S, [.238, u.top + .088, u.z + .06 * m.k], { shaft: [-.25, .12, 1], palm: [-.5, .86, .1], pole: [1, -.15, .25], r: .008, lift: .22 }); }, hand: 'wide' },
  pole: { R: (F, mv, t, S = 'R') => { const m = measures(F), k = m.k, s = .012 * Math.sin(t * 6.28319 * (mv ? 2 : 1)); return hold(F, S, [.055 * k, m.sh[1] - .06 * k + s, m.zc + .315 * k], { shaft: [0, 1, .10], palm: [-.55, 0, -1], pole: [.9, -1, 0], r: .013 }); }, L: (F, mv, t, S = 'L') => { const m = measures(F), k = m.k, s = .012 * Math.sin(t * 6.28319 * (mv ? 2 : 1)); return hold(F, S, [-.055 * k, m.sh[1] - .36 * k + s, m.zc + .285 * k], { shaft: [0, 1, .10], palm: [-.55, 0, -1], pole: [.9, -1, 0], r: .013 }); }, hand: 'grip' },
  torch: { R: (F, mv, t, S = 'R') => { const m = measures(F), k = m.k, s = .012 * Math.sin(t * 6.28319 * (mv ? 2 : 1)); return hold(F, S, [m.sh[0] + .06 * k, m.sh[1] - .05 * k + s, m.zc + .34 * k], { shaft: [.10, 1, .12], palm: [-.9, 0, -.45], pole: [.5, -1, -.2], r: .012 }); }, hand: 'grip' },
  veena: { R: (F, mv, t, S = 'R') => { const m = measures(F), k = m.k, s = .012 * Math.sin(t * 6.28319 * 3); return hold(F, S, [.06 * k + s, F.waist + .13 * k, m.front(F.waist) + .115 * k], { dir: [-.86, -.1, .5], palm: [.3, -.35, -.9], pole: [.8, -.4, -.5] }); }, L: (F, mv, t, S = 'L') => { const m = measures(F), k = m.k; return hold(F, S, [m.sh[0] + .07 * k, m.sh[1] + .06 * k, m.zc + .25 * k], { shaft: [.42, .88, .1], palm: [-.3, .3, -.9], pole: [.7, -1, -.2], r: .018 }); }, hand: 'offer', handL: 'wide' },
  taal: { R: (F, mv, t, S = 'R') => clap(F, S, t), L: (F, mv, t, S = 'L') => clap(F, S, t), hand: 'thin' },
  // spinning by hand: the left holds the cotton up, the right lets the thread down to the turning spindle
  spindle: { R: (F, mv, t, S = 'R') => { const m = measures(F), k = m.k, s = .010 * Math.sin(t * 6.28319); return hold(F, S, [.012 * k, m.sh[1] - (.145 - s) * k, m.zc + .31 * k], { shaft: [.12, 1, .05], palm: [-.55, -.1, -.85], pole: [.7, -1, -.3], r: .006 }); }, L: (F, mv, t, S = 'L') => { const m = measures(F), k = m.k; return hold(F, S, [-.012 * k, m.sh[1] + .012 * k, m.zc + .30 * k], { shaft: [.25, 1, .05], palm: [-.6, -.1, -.8], pole: [.8, -1, -.2], r: .006 }); }, hand: 'thin' },
  axe: { R: (F, mv, t, S = 'R') => { const m = measures(F), k = m.k, a = t * 6.28319, s = mv ? Math.sin(a) : 0; return hold(F, S, [m.sh[0] - .015 * k, F.waist + .075 * k + .01 * s, m.zc + (.30 + .02 * s) * k], { shaft: [1, .10, .28], palm: [-.12, .95, -.22], pole: [.4, -1, -.7], r: .0165 }); }, hand: 'wide' },
  palkhi: { R: (F, mv, t, S = 'R') => { const m = measures(F), k = m.k; return hold(F, S, [.135 * k, m.sh[1] + .115 * k, m.zc + .20 * k], { shaft: [0, .02, 1], palm: [-.35, -1, 0], pole: [.75, -1, .1], r: .0165, lift: .10 }); }, hand: 'wide' },
  // hands on a handlebar: how far out, above the hips and ahead of the seat the grips of each machine are
  scooter: { G: { clip: 'ride', p: [.300, .296, .478], shaft: [-.96, -.04, .28] }, hand: 'grip' },
  motorbike: { G: { clip: 'ride', p: [.308, .213, .522], shaft: [-.90, .05, .42] }, hand: 'grip' },
  cycle: { G: { clip: 'pedal', p: [.265, .048, .355], shaft: [-.30, 0, 1] }, hand: 'grip' },
  auto: { G: { clip: 'ride', p: [.235, .380, .560], shaft: [-1, 0, 0] }, hand: 'grip' },
  drum: { R: (F, mv, t, S = 'R') => tap(F, S, t), L: (F, mv, t, S = 'L') => tap(F, S, t + .37), hand: 'flat' },
};
function clap(F, S, t) { const m = measures(F), k = m.k, b = Math.abs(Math.sin(t * 6.28319 * 2)); return hold(F, S, [(.030 + .085 * b) * k, m.sh[1] - .19 * k + (S === 'L' ? -.02 : .02) * b, m.zc + .30 * k], { shaft: [-1, .12, .1], palm: [-.1, -.75, -.6], pole: [.8, -1, -.2], r: .006 }); }
function tap(F, S, t) { const m = measures(F), k = m.k, b = Math.max(0, Math.sin(t * 6.28319 * 2)) ** 2; return hold(F, S, [.262 + .055 * b, F.waist + .055 * k, m.zc + .20 * k], { dir: [-.25, -.35, .9], palm: [-1, -.15, -.05], pole: [.8, -.2, -1], of: 'palm' }); }
export function grasp(F, S, G, M, B) { // M: the bones of a rider already seated; the grip is where the machine has it, whatever the rider's build
  const g = S === 'L' ? 1 : -1, hip = v(...F.j('upperleg01.L')).applyMatrix4(M[B.root]), inv = M[B.spine01].clone().invert(), q = hold(F, S, [G.p[0], hip.y + G.p[1], G.p[2]], { shaft: G.shaft, palm: [0, -.82, .57], pole: [.55, -1, -.35], r: .0145 });
  q.at.applyMatrix4(inv); q.turn = new M4().extractRotation(inv).multiply(q.turn); q.pole.transformDirection(inv); return q;
}
export const HOLD = Object.keys(HOLDS);

// The arms of the body's own movements. K: the leg and trunk bones already placed, so that hands can rest on knees.
export function armsOf(F, clip, t, M, B) {
  const a = t * 6.28319, s = Math.sin, c = Math.cos, m = measures(F), k = m.k, front = m.zc, out = {}, chest = M[B.spine01].clone().invert();
  for (const S of ['R', 'L']) {
    const g = S2(S), o = S === 'R' ? Math.PI : 0; let q;
    if (clip === 'walk' || clip === 'carry' && S === 'L') { const w = s(a + o); q = hang(F, S, -.06 - .36 * w, .20 + .20 * Math.max(0, -w)); }
    else if (clip === 'run') { const w = s(a + o); q = hold(F, S, [m.sh[0] + .015 * k, m.sh[1] - (.27 - .10 * w * -1) * k, front + (.17 - .20 * w) * k], { dir: [-.25, .35 - .45 * w, .8], palm: [-1, 0, -.1], pole: [.35, -.35, -1] }); }
    else if (clip === 'carry') q = HOLDS.head.R(F, 1, t);
    else if (clip === 'talk' && S === 'R') { const u = .5 + .5 * s(a), w = s(a * 2 + 1); q = hold(F, S, [(.155 + .085 * u) * k, m.sh[1] - (.255 - .055 * w) * k, front + (.315 + .03 * w) * k], { dir: [-.30 + .5 * u, .16 + .18 * w, .85], palm: [-.62 + .25 * u, .72 + .15 * w, -.18], pole: [.42, -1, -.55] }); }
    else if (clip === 'talk') { const u = .5 + .5 * s(a + 1.4); q = hold(F, S, [(.12 + .02 * u) * k, F.waist + (.02 + .015 * u) * k, front + .215 * k], { dir: [-.82, -.10 + .10 * u, .5], palm: [-.35, .42, -.8], pole: [.75, -.75, -.5] }); }
    // what the hands do with a feeling: an open palm, a wave-off with a fist on the hip, palms up in front, hands folded low, a hand laid on the chest
    else if (clip === 'warm') { const u = .5 + .5 * s(a), w = s(a * 2 + .6); q = S === 'R' ? hold(F, S, [(.185 + .05 * u) * k, m.sh[1] - (.285 - .03 * w) * k, front + (.30 + .045 * u) * k], { dir: [.02 + .22 * u, .10 + .10 * w, .95], palm: [-.42 + .2 * u, .88, -.12], pole: [.42, -1, -.55] }) : hold(F, S, [(.15 + .02 * u) * k, F.waist + (.035 + .02 * u) * k, front + .235 * k], { dir: [-.55, .02 + .08 * u, .75], palm: [-.45, .70, -.5], pole: [.7, -.8, -.5] }); }
    else if (clip === 'curt') { const u = Math.max(0, s(a)) ** 3, w = Math.max(0, s(a + 2.4)) ** 3; q = S === 'R' ? hold(F, S, [(.15 + .15 * u) * k, m.sh[1] - (.27 - .07 * u - .03 * w) * k, front + (.27 + .06 * u) * k], { dir: [-.35 + .75 * u, .15 + .15 * u, .85], palm: [-.35 + .2 * u, -.72 + .3 * u, .25 + .5 * u], pole: [.55, -1, -.4] }) : hold(F, S, [m.out(F.waist) + .055 * k, F.waist + .045 * k, m.zc + .035 * k], { dir: [-.72, -.30, .55], palm: [-.45, .1, -.85], pole: [1, .05, -.75] }); }
    else if (clip === 'afraid') { const w = .0035 * s(a * 9 + g), u = .5 + .5 * s(a); q = hold(F, S, [(.135 + .012 * u) * k + w, m.sh[1] - (S === 'R' ? .115 : .165) * k + w, front + (.265 + .02 * u) * k], { dir: [-.12, 1, .10 + .1 * u], palm: [-.22, -.05, 1], pole: [.75, -1, -.25], lift: .06 }); }
    else if (clip === 'sad') { const w = .006 * s(a), y = F.hip + .085 * k + (S === 'L' ? .022 * k : 0) + w; q = hold(F, S, [(S === 'L' ? .020 : .012) * k, y, m.front(Math.max(F.hip, y)) + (S === 'L' ? .090 : .055) * k], { dir: [-.80, -.52, .22], palm: [-.12, .12, -1], pole: [.9, -.35, -.55], of: 'palm' }); }
    else if (clip === 'amused') { const u = .5 + .5 * s(a), w = s(a * 3); q = S === 'R' ? hold(F, S, [(.055 + .13 * u) * k, m.sh[1] - (.135 + .06 * u) * k + .004 * w, m.front(m.sh[1] - .14 * k) + (.075 + .16 * u) * k], { dir: [-.80 + .75 * u, .45, .25 + .5 * u], palm: [-.15 - .3 * u, .1 + .5 * u, -1 + .5 * u], pole: [.7, -1, -.2] }) : hold(F, S, [(.12 + .02 * u) * k, F.waist + .03 * k, front + .205 * k], { dir: [-.85, -.08, .5], palm: [-.3, .35, -.85], pole: [.75, -.75, -.5] }); }
    else if (clip === 'namaste') { const h = handOf(F, S), z = Math.max(m.front(m.sh[1] - .1 * k) + .085 * k, front + .19 * k); q = hold(F, S, [.0005, m.sh[1] - .085 * k, z], { dir: [0, 1, .30], palm: [-1, 0, 0], pole: [.85, -1, -.05], of: 'palm' }); }
    else if (clip === 'cheer') { const w = s(a * 2 + g); q = hold(F, S, [m.sh[0] + (.10 + .03 * w) * k, m.sh[1] + (S === 'R' ? .39 : .31) * k + .05 * w, front + .10 * k], { dir: [-.10 + .08 * w, 1, .06], palm: S === 'R' ? [-.55, 0, .85] : [-.15, 0, 1], pole: [1, -.1, .25], lift: .24 }); }
    else if (clip === 'sit') { const kn = v(...F.j('lowerleg01.' + S)).applyMatrix4(M[B['lowerleg01.' + S]]), hp = v(...F.j('upperleg01.' + S)).applyMatrix4(M[B['upperleg01.' + S]]), p = kn.clone().lerp(hp, .20); p.y += .062 * k; p.applyMatrix4(chest); const d = kn.clone().sub(hp).normalize().transformDirection(chest); q = hold(F, S, [p.x * g, p.y + .003 * s(a + g), p.z], { dir: [d.x * g * .7 - .12, -.22, d.z + .35], palm: [-.12, -1, -.12], pole: [.75, -.35, -.75], of: 'palm' }); }
    else if (clip === 'seat') { const kn = v(...F.j('lowerleg01.' + S)).applyMatrix4(M[B['lowerleg01.' + S]]), hp = v(...F.j('upperleg01.' + S)).applyMatrix4(M[B['upperleg01.' + S]]), p = kn.clone().lerp(hp, S === 'R' ? .40 : .47); p.y += .078 * k; p.applyMatrix4(chest); q = hold(F, S, [p.x * g - .012, p.y + .002 * s(a + g), p.z], { dir: [-.38, -.10, .92], palm: [-.10, -1, -.05], pole: [.72, -.4, -.8], of: 'palm' }); }
    else if (clip === 'stir') { const x = .10 * s(a), z = .07 * c(a); q = hold(F, S, [(.012) * k + x * g * (S === 'R' ? 1 : 1), m.sh[1] - (S === 'R' ? .30 : .40) * k, front + (.40 + (S === 'R' ? 0 : .015)) * k + z], { shaft: [x * g * -1.4, 1, -.30 - z], palm: [-.85, 0, -.5], pole: [.8, -.7, -.6] }); }
    else if (clip === 'ride') q = hold(F, S, [.205 * k, F.waist + .05 * k, front + .40 * k], { shaft: [-1, .06, .14], palm: [0, -.75, .62], pole: [.6, -1, -.4], r: .015 });
    else if (clip === 'mount') { const w = .012 * s(a); q = hold(F, S, [.055 * k, F.waist + .075 * k + w, front + .30 * k + w], { shaft: [-.35, .92, .15], palm: [-.95, -.2, -.25], pole: [.6, -1, -.6], r: .0065 }); }
    else if (clip === 'pedal') q = hold(F, S, [.215 * k, F.waist + .07 * k, front + .47 * k], { shaft: [-.93, .05, .3], palm: [.1, -.85, .5], pole: [.6, -1, -.3], r: .015 });
    else if (clip === 'push') q = hold(F, S, [.215 * k, F.waist + .13 * k, front + .44 * k], { shaft: [-1, 0, 0], palm: [0, -.35, 1], pole: [.6, -1, -.4], r: .017 });
    else if (clip === 'swing') { const w = .5 + .5 * s(a), A = mix(2.35, .35, w), r = (S === 'R' ? .30 : .42) * k, ox = mix(-.10, .02, w) * k, ce = m.sh[1] - .16 * k; const y = ce + Math.cos(A) * -r * .9 + .02, z = front + .10 * k + Math.sin(A) * r * 1.05; q = hold(F, S, [(ox * -g) + .012 * k, y, z], { shaft: [0, -Math.cos(A), Math.sin(A)].map((e) => e * (S === 'R' ? 1 : 1)), palm: S === 'R' ? [-1, .2, -.2] : [-1, -.2, .2], pole: [.7, -.8, -.3] }); }
    else { const w = s(a + g); q = hang(F, S, -.02 + .012 * w, .27 + .012 * w); }
    out[S] = q;
  }
  return out;
}

// eyelids, jaw and lips: at rest, eyes shut, mouth open, lips drawn in to a round
export const FACES = ['still', 'shut', 'wide', 'round'];
export function faceOf(F, name) {
  const L = v(...F.eye.l.slice(0, 3)), Rr = v(...F.eye.r.slice(0, 3)), I = () => new M4(), up = name === 'shut' ? 1 : 0, u = F.u, jaw = v(...F.j('jaw')), J = name === 'wide' ? .120 : name === 'round' ? .082 : 0, jm = about(jaw, spin(X, J)), lip = (x, y, z) => new M4().makeTranslation(x * u, y * u, z * u);
  const lid = (e, a) => about(e, spin(X, a)); // the lid rides over the ball of the eye
  return [lid(L, .60 * up), lid(Rr, .60 * up), lid(L, -.10 * up), lid(Rr, -.10 * up), jm, name === 'wide' ? lip(0, .0012, .0006) : name === 'round' ? lip(0, .0004, .0042) : I(), jm.clone().multiply(name === 'round' ? lip(0, .0012, .0040) : name === 'wide' ? lip(0, -.0006, 0) : I()), jm.clone().multiply(name === 'round' ? lip(-.0035, .0012, .0022) : I()), jm.clone().multiply(name === 'round' ? lip(.0035, .0012, .0022) : I()), name === 'round' ? lip(-.0035, 0, .0022) : I(), name === 'round' ? lip(.0035, 0, .0022) : I()];
}
