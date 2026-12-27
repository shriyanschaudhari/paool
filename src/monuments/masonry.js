// Stone by stone. Walls are laid in courses of separate blocks, each with its own colour, set-back and worn edge;
// openings are real holes with thickness. Everything goes into the same merged mesh as the rest of the scene.
import * as THREE from 'three';
import { M } from '../kit.js';

// surfaces used by the monuments; the better ones are picked up as soon as the shared shader has them
export const S = { get hewn() { return M.hewn ?? M.plain; }, get teak() { return M.teak ?? M.wood; }, get iron() { return M.iron ?? M.plain; } };
// A part of a large building that can be made by itself, so that only what you stand beside is drawn in full (lod.js).
// Everything a builder draws must be inside some lot, or it is drawn once for each; a builder without lots is one lot.
export const lot = (k, fn) => { const L = k.lots; if (!L) return fn(); const i = L.n++; if (L.one === undefined) { const a = k.p.length; fn(); L.ends.push([a, k.p.length]); } else if (L.one === i) fn(); };
const PI = Math.PI, hues = new Map(), _c = new THREE.Color(), _v = new THREE.Vector3(), _n = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _m = new THREE.Matrix3();
// linear colour as a triple that THREE.Color.set also accepts
const mk = (r, g, b) => { const a = [r, g, b]; a.isColor = true; a.r = r; a.g = g; a.b = b; return a; };
export const rgb = (h) => { if (Array.isArray(h)) return h; let c = hues.get(h); if (!c) { _c.set(h); hues.set(h, (c = mk(_c.r, _c.g, _c.b))); } return c; };
export const mix = (a, b, t) => { a = rgb(a); b = rgb(b); return mk(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t); };
export const mul = (a, f) => { a = rgb(a); return mk(a[0] * f, a[1] * f, a[2] * f); };
export const h2 = (x, y = 0, z = 0) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
export const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const a = h2(i, j), b = h2(i + 1, j), c = h2(i, j + 1), d = h2(i + 1, j + 1); return a + (b - a) * f + (c - a) * g + (a - b - c + d) * f * g; };
export const fb = (x, y) => .55 * n2(x, y) + .3 * n2(x * 2.1 + 5, y * 2.1 + 3) + .15 * n2(x * 4.3 + 1, y * 4.3 + 8);
export const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

// one flat face through 3 or 4 points, anticlockwise from outside; c is one colour or one per corner
export function face(k, pts, c, mat = 0) {
  const o = k.p.length / 3, P = pts.map((p) => _v.set(p[0], p[1], p[2]).applyMatrix4(k.X).toArray()), n = P.length;
  _a.set(P[n > 3 ? 2 : 1][0] - P[0][0], P[n > 3 ? 2 : 1][1] - P[0][1], P[n > 3 ? 2 : 1][2] - P[0][2]); _b.set(P[n - 1][0] - P[n > 3 ? 1 : 0][0], P[n - 1][1] - P[n > 3 ? 1 : 0][1], P[n - 1][2] - P[n > 3 ? 1 : 0][2]); _n.crossVectors(_a, _b).normalize();
  const each = Array.isArray(c) && Array.isArray(c[0]), one = each ? null : rgb(c);
  for (let i = 0; i < n; i++) { const q = each ? c[i] : one; k.p.push(P[i][0], P[i][1], P[i][2]); k.n.push(_n.x, _n.y, _n.z); k.c.push(q[0], q[1], q[2]); k.m.push(mat); }
  for (let i = 2; i < n; i++) k.i.push(o, o + i - 1, o + i);
}
// a smooth sheet: pos(i,j) over a grid, with colours; skip(i,j) leaves cells open
export function sheet(k, nu, nv, pos, col, mat = 0, skip, flip = false) {
  const o = k.p.length / 3, P = [], w = nu + 1; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(_v.set(...pos(i, j)).applyMatrix4(k.X).toArray());
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const L = P[j * w + Math.max(0, i - 1)], R = P[j * w + Math.min(nu, i + 1)], D = P[Math.max(0, j - 1) * w + i], U = P[Math.min(nv, j + 1) * w + i], p = P[j * w + i], c = rgb(col(i, j));
    _a.set(R[0] - L[0], R[1] - L[1], R[2] - L[2]); _b.set(U[0] - D[0], U[1] - D[1], U[2] - D[2]); _n.crossVectors(_a, _b); if (_n.lengthSq() < 1e-14) { const q = k.n.length - w * 3; if (q >= 0) _n.fromArray(k.n, q); else _n.set(0, 1, 0); } else { _n.normalize(); if (flip) _n.negate(); }
    k.p.push(p[0], p[1], p[2]); k.n.push(_n.x, _n.y, _n.z); k.c.push(c[0], c[1], c[2]); k.m.push(mat);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { if (skip?.(i, j)) continue; const a = o + j * w + i, b = a + 1, c = a + w + 1, d = a + w; flip ? k.i.push(a, c, b, a, d, c) : k.i.push(a, b, c, a, c, d); }
}
// a flat wall frame: u to the right, v up, d outwards; lean is the batter in metres per metre
export const plane = (x, y, z, ry = 0, lean = 0) => { const c = Math.cos(ry), s = Math.sin(ry); return (u, v, d = 0) => { const q = d - v * lean; return [x + u * c + q * s, y + v, z - u * s + q * c]; }; };

// half outline of a pointed arch, from the springing (hw,0) to the crown (0,rise). a: size of the round shoulder
export function pointed(hw, rise, n = 12, tip = .2) { const P = [], T = rise * tip; for (let i = 0; i <= n; i++) { const t = i / n * PI / 2, c = Math.cos(t); P.push([hw * c, (rise - T) * Math.sin(t) + T * (1 - c) ** 1.5]); } P[n][0] = 0; return P; }
// half outline with cusps, for timber and plaster arches
export function cusped(hw, rise, n = 5, deep = .12) {
  const P = [], N = n * 7; for (let i = 0; i <= N; i++) { const f = i / N, t = f * PI / 2, b = [hw * Math.cos(t), rise * Math.sin(t)], c = 1 - deep * (1 - Math.abs(Math.sin(f * n * PI / 1))), tip = 1 + .1 * Math.max(0, f - .85) / .15; P.push([b[0] * c, b[1] * c * tip]); } P[N][0] = 0; return P;
}
const wide = (half, y) => { if (y <= 0) return half[0][0]; for (let i = 1; i < half.length; i++) if (y <= half[i][1]) { const [x0, y0] = half[i - 1], [x1, y1] = half[i]; return x0 + (x1 - x0) * (y - y0) / (y1 - y0 || 1); } return 0; };
// an arched opening in a wall: use for cutting courses, for its lining and for trims
export function opening(cx, base, spring, half) {
  const top = spring + half[half.length - 1][1], line = [[cx + half[0][0], base], ...half.map(([x, y]) => [cx + x, spring + y])], left = line.slice(0, -1).reverse().map(([x, y]) => [2 * cx - x, y]);
  return { cx, base, spring, top, half, line: [...line, ...left], levels: [base, spring, top], x: (v) => wide(half, v - spring), hole(a, b) { if (b <= base + 1e-4 || a >= top - 1e-4) return null; const p = this.x(a), q = b >= top - 1e-4 ? 0 : this.x(b); return [cx - p, cx - q, cx + p, cx + q]; } };
}
export const slit = (u, v, w, h) => ({ cx: u, base: v, top: v + h, levels: [v, v + h], line: [[u + w / 2, v], [u + w / 2, v + h], [u - w / 2, v + h], [u - w / 2, v], [u + w / 2, v]], hole: (a, b) => (b <= v + 1e-4 || a >= v + h - 1e-4 ? null : [u - w / 2, u - w / 2, u + w / 2, u + w / 2]) });

// heights of the courses between v0 and v1, broken at every level an opening needs
function courses(v0, v1, size, levels, seed) {
  const cut = [v0, ...levels.filter((l) => l > v0 + .03 && l < v1 - .03).sort((a, b) => a - b), v1].filter((l, i, a) => !i || l - a[i - 1] > .03), R = [];
  for (let i = 1; i < cut.length; i++) { const a = cut[i - 1], b = cut[i], n = Math.max(1, Math.round((b - a) / size)); let y = a; const g = Array.from({ length: n }, (_, j) => .86 + .28 * h2(j, i, seed)), t = g.reduce((p, q) => p + q, 0); for (let j = 0; j < n; j++) { const z = j === n - 1 ? b : y + g[j] / t * (b - a); R.push([y, z]); y = z; } }
  return R;
}
// Dressed stone in courses. o: u0,u1,v0,v1 · course,len · tones[] · holes[] · span(v) outer limits · shade(u,v) 0–1 dirt · age 0–1
export function ashlar(k, at, o) {
  const { u0 = 0, u1 = 1, v0, v1, course = .42, len = [.5, 1.1], tones, holes = [], span, shade, patch, age = 1, seed = 1, fine = !k.coarse || k.coarse < 2, mat = S.hewn, joint = .016, wob = .012, wash = [.1, .09, .08] } = o, rows = courses(v0, v1, course, [...holes.flatMap((h) => h.levels), ...(o.levels || [])], seed), T = tones.map(rgb), dk = rgb(wash);
  const PT = rgb('#a59d8d'), col = (c, u, v) => { if (patch) c = mix(c, PT, patch(u, v)); const s = shade ? shade(u, v) : 0; return [c[0] + (dk[0] * c[0] * 3 - c[0]) * s, c[1] + (dk[1] * c[1] * 3 - c[1]) * s, c[2] + (dk[2] * c[2] * 3 - c[2]) * s]; };
  const flat = k.coarse >= 2 || k.light; rows.forEach(([a, b], r) => {
    let I = [span ? [-span(a), -span(b), span(a), span(b)] : [u0, u0, u1, u1]];
    for (const h of holes) { const q = h.hole(a, b); if (!q) continue; I = I.flatMap((i) => (q[2] <= Math.min(i[0], i[1]) || q[0] >= Math.max(i[2], i[3]) ? [i] : [[i[0], i[1], q[0], q[1]], [q[2], q[3], i[2], i[3]]])); }
    for (const [l0, l1, r0, r1] of I) {
      const W = Math.max(r0, r1) - Math.min(l0, l1); if (W < .02 || (r0 - l0 < .015 && r1 - l1 < .015)) continue;
      const lo = Math.max(l0, l1), hi = Math.min(r0, r1), cuts = []; let u = lo + (len[0] + (len[1] - len[0]) * h2(r, lo * 3.1, seed)) * (r % 2 ? .55 : 1); while (u < hi - len[0] * .6) { cuts.push(u); u += len[0] + (len[1] - len[0]) * h2(u * 7.3, r, seed); }
      { const q = joint * 2.6, a2 = a - .012, b2 = b + .012; face(k, [at(l0, a2, -q), at(r0, a2, -q), at(r1, b2, -q), at(l1, b2, -q)], mul(T[0], .3), mat); } // mortar behind, so no joint lets light through
      const E = [[l0, l1], ...cuts.map((c) => [c, c]), [r0, r1]];
      for (let i = 1; i < E.length; i++) {
        const [p0, p1] = E[i - 1], [q0, q1] = E[i], id = h2(p0 * 5.7 + i, r * 1.3, seed), base = mul(mix(T[Math.floor(id * 977) % T.length], T[0], .45), .88 + .24 * h2(id * 91, r)), z = (h2(id * 53, 2) - .5) * 2 * wob, j = joint * (1 + age * .6);
        const in0 = Math.min(j, (q0 - p0) * .45), in1 = Math.min(j, (q1 - p1) * .45), jy = Math.min(j, (b - a) * .4), w = () => (fine ? 1 + age * 2.2 * h2(id * 17, w.i = (w.i || 0) + 1) ** 6 : 1);
        const F = [[p0 + Math.max(0, in0) * w(), a + jy * w()], [q0 - Math.max(0, in0) * w(), a + jy * w()], [q1 - Math.max(0, in1) * w(), b - jy * w()], [p1 + Math.max(0, in1) * w(), b - jy * w()]], B = [[p0, a], [q0, a], [q1, b], [p1, b]], C = F.map(([x, y]) => col(base, x, y)), f3 = F.map(([x, y]) => at(x, y, z)), b3 = B.map(([x, y]) => at(x, y, -j * 1.1)), dark = C.map((c) => mul(c, .42));
        if (flat) { face(k, f3, C, mat); continue; } // from the street the dark bed behind shows as the joint
        const mb = [(F[0][0] + F[1][0]) / 2, (F[0][1] + F[1][1]) / 2], mt = [(F[2][0] + F[3][0]) / 2, (F[2][1] + F[3][1]) / 2];
        if (fine && q0 - p0 > .45) { const bow = z + .006 * h2(id * 7, 3), m0 = at(mb[0], mb[1], bow), m1 = at(mt[0], mt[1], bow), c0 = col(base, ...mb), c1 = col(base, ...mt); face(k, [f3[0], m0, m1, f3[3]], [C[0], c0, c1, C[3]], mat); face(k, [m0, f3[1], f3[2], m1], [c0, C[1], C[2], c1], mat); } else face(k, f3, C, mat);
        for (let e = 0; e < 4; e++) { const g = (e + 1) % 4; face(k, [b3[e], b3[g], f3[g], f3[e]], [dark[e], dark[g], C[g], C[e]], mat); }
      }
    }
  });
}
// the thickness of an opening: its lining from depth d0 back to d1. line runs anticlockwise seen from outside, starting bottom right
export function lining(k, at, line, d0, d1, c, mat = S.hewn, steps = 1) {
  const f = typeof c === 'function' ? c : () => rgb(c), N = line.length - 1;
  for (let i = 0; i < N; i++) { const a = line[i], b = line[i + 1]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-4) continue; for (let s = 0; s < steps; s++) { const p = d0 + (d1 - d0) * s / steps, q = d0 + (d1 - d0) * (s + 1) / steps; face(k, [at(a[0], a[1], p), at(a[0], a[1], q), at(b[0], b[1], q), at(b[0], b[1], p)].reverse(), [f(a, p), f(a, q), f(b, q), f(b, p)].reverse(), mat); } }
}
// a moulding that follows a line: profile is [[outwards from the edge, depth],…]
export function trim(k, at, line, prof, c, mat = S.hewn, shut = false) {
  const N = line.length, P = line.map((p, i) => { const a = line[shut ? (i + N - 1) % N : Math.max(0, i - 1)], b = line[shut ? (i + 1) % N : Math.min(N - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [p[0], p[1], y / l, -x / l]; }), M2 = prof.length - 1, f = typeof c === 'function' ? c : () => rgb(c);
  for (let i = 0; i < N - (shut ? 0 : 1); i++) { const a = P[i], b = P[(i + 1) % N], X = (p, [e, d]) => at(p[0] + p[2] * e, p[1] + p[3] * e, d); for (let j = 0; j < M2; j++) face(k, [X(a, prof[j]), X(a, prof[j + 1]), X(b, prof[j + 1]), X(b, prof[j])], f(a[0], a[1], j), mat); }
}
// a straight moulding from u0 to u1; profile is [[depth, height],…] from the bottom up; ends are closed
export function course(k, at, u0, u1, v, prof, c, mat = S.hewn, bit = 1.4) {
  const n = Math.max(1, Math.round((u1 - u0) / bit)), f = typeof c === 'function' ? c : () => rgb(c); for (let i = 0; i < n; i++) { const a = u0 + (u1 - u0) * i / n + (i ? .004 : 0), b = u0 + (u1 - u0) * (i + 1) / n - (i < n - 1 ? .004 : 0), q = .86 + .26 * h2(i, v * 3, u0); for (let j = 1; j < prof.length; j++) { const [d0, y0] = prof[j - 1], [d1, y1] = prof[j]; face(k, [at(a, v + y0, d0), at(b, v + y0, d0), at(b, v + y1, d1), at(a, v + y1, d1)], [mul(f(a, v + y0), q), mul(f(b, v + y0), q), mul(f(b, v + y1), q), mul(f(a, v + y1), q)], mat); } }
  for (const [u, s] of [[u0, -1], [u1, 1]]) for (let j = 1; j < prof.length; j++) { const [d0, y0] = prof[j - 1], [d1, y1] = prof[j], P = [at(u, v + y0, d0), at(u, v + y0, -.02), at(u, v + y1, -.02), at(u, v + y1, d1)]; face(k, s < 0 ? P.reverse() : P, mul(f(u, v), .8), mat); }
}
// many-sided ring of mouldings round a tower: profile [[radius, height],…] from the bottom up
export function band(k, n, prof, c, mat = S.hewn, from = 0, to = n) {
  const f = typeof c === 'function' ? c : () => rgb(c); for (let i = from; i < to; i++) { const a = (i - .5) / n * 2 * PI, b = (i + .5) / n * 2 * PI, q = .88 + .22 * h2(i, prof[0][1]), g = 1 / Math.cos(PI / n); for (let j = 1; j < prof.length; j++) { const [r0, y0] = prof[j - 1], [r1, y1] = prof[j], X = (t, r, y) => [Math.sin(t) * r * g, y, Math.cos(t) * r * g]; face(k, [X(a, r0, y0), X(b, r0, y0), X(b, r1, y1), X(a, r1, y1)], mul(f(i, y0), q), mat); } }
}
// flat cut-out with thickness, drawn from outline points (anticlockwise), standing in the x–y plane
const plain = (P, e) => { if (P.length < 4) return P; let far = 0, at = 0; const [a, b] = P[0], [c, d] = P[P.length - 1], L = Math.hypot(c - a, d - b) || 1; for (let i = 1; i < P.length - 1; i++) { const q = L < 1e-3 ? Math.hypot(P[i][0] - a, P[i][1] - b) : Math.abs((c - a) * (P[i][1] - b) - (d - b) * (P[i][0] - a)) / L; if (q > far) { far = q; at = i; } } return far < e ? [P[0], P[P.length - 1]] : [...plain(P.slice(0, at + 1), e).slice(0, -1), ...plain(P.slice(at), e)]; };
export function cut(k, outline, holes, x, y, z, thick, c, mat, ry = 0) {
  if (k.light) { outline = plain(outline, k.light * .5); holes = [...(holes || [])].map((h) => plain(h, k.light * .5)); }
  const s = new THREE.Shape(outline.map(([a, b]) => new THREE.Vector2(a, b))); for (const h of holes || []) s.holes.push(new THREE.Path(h.map(([a, b]) => new THREE.Vector2(a, b))));
  k.add(new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false }).translate(0, 0, -thick / 2), x, y, z, 1, 1, 1, c, mat, 0, ry);
}
