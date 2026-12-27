// Lighter copies of things for when they are far off. A Kit with `light` set to a size in metres draws every piece with
// no more detail than that size can show; long thin pieces keep their length, so poles and cords never vanish.
import * as THREE from 'three';
const store = {}, make = (k, f) => (store[k] ||= f());
const round = {
  ball: (n) => make('b' + n, () => (n < 2 ? new THREE.OctahedronGeometry(1) : new THREE.SphereGeometry(1, n < 4 ? 6 : 10, n < 4 ? 4 : 7))),
  cyl: (n) => make('c' + n, () => new THREE.CylinderGeometry(1, 1, 1, n < 2 ? 3 : n < 4 ? 5 : 9, 1, n < 2)),
  taper: (n) => make('t' + n, () => new THREE.CylinderGeometry(.72, 1, 1, n < 2 ? 4 : n < 4 ? 6 : 9)),
  cone: (n) => make('k' + n, () => new THREE.ConeGeometry(1, 1, n < 4 ? 5 : 9)),
  ring: (n) => make('r' + n, () => new THREE.TorusGeometry(1, .05, 3, n < 4 ? 8 : 16)),
  thick: (n) => make('h' + n, () => new THREE.TorusGeometry(1, .3, 4, n < 4 ? 7 : 11)),
  dome: (n) => make('d' + n, () => new THREE.SphereGeometry(1, n < 4 ? 6 : 10, n < 4 ? 3 : 5, 0, Math.PI * 2, 0, Math.PI / 2)),
};
Object.assign(round, { ball2: round.ball, blob: round.ball, cyl6: round.cyl, thread: round.cyl });

const kept = new WeakMap();
// vertices of one piece that fall in one small cell and face the same way become one; no side is ever cut into fewer than two steps
function melt(g, step) {
  const key = step.map((v) => v.toPrecision(2)).join(), had = kept.get(g) || kept.set(g, new Map()).get(g); if (had.has(key)) return had.get(key);
  const P = g.attributes.position, N = g.attributes.normal, seen = new Map(), rep = [], p = [], n = [], ix = [], I = g.index;
  for (let i = 0; i < P.count; i++) { let a = N.getX(i), b = N.getY(i), c = N.getZ(i); if (a * a + b * b + c * c < .01) b = 1; const u = Math.abs(a), v = Math.abs(b), w = Math.abs(c), f = v >= u && v >= w ? (b > 0 ? 0 : 1) : u >= w ? (a > 0 ? 2 : 3) : c > 0 ? 4 : 5, k = ((Math.round(P.getX(i) / step[0]) + 512) * 1024 + Math.round(P.getY(i) / step[1]) + 512) * 8192 + (Math.round(P.getZ(i) / step[2]) + 512) * 8 + f; let r = seen.get(k); if (r === undefined) { r = p.length / 3; seen.set(k, r); p.push(P.getX(i), P.getY(i), P.getZ(i)); n.push(a, b, c); } rep.push(r); }
  for (let i = 0, L = I ? I.count : P.count; i < L; i += 3) { const q = (j) => rep[I ? I.getX(i + j) : i + j], a = q(0), b = q(1), c = q(2); if (a !== b && b !== c && a !== c) ix.push(a, b, c); }
  const o = ix.length ? new THREE.BufferGeometry() : g; if (o !== g) { o.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); o.setIndex(ix); }
  had.set(key, o); return o;
}
// what to draw in place of shape `g` (called `name` if it is a plain one) under the matrix T; null for nothing at all
export function lighter(name, g, T, size) {
  if (!g.boundingBox) g.computeBoundingBox(); const e = T.elements, b = g.boundingBox, s = [Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10])], x = [b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z], d = x.map((v, i) => v * s[i]), L = Math.max(...d);
  if (size > .1 && L < size * .6) return null;
  if (name === 'box' || name === 'gable' || name === 'hip' || name === 'shed') return g;
  if (round[name]) { const n = (name === 'thread' || /cyl|taper|cone/.test(name) ? Math.max(d[0], d[2]) : L) / size; return n > 12 ? g : round[name](n); }
  const count = (g.index ? g.index.count : g.attributes.position.count) / 3; if (count < 16) return g;
  return melt(g, x.map((v, i) => Math.max(1e-5, Math.min(size / (s[i] || 1), v > 1e-5 ? v / 2 : 1))));
}

const free = function () { this.array = null; }; // the graphics card has it now; the copy in memory can go
export function pack(k) { // the same picture in less than half the memory
  const { p, n, c, m, i: I } = k, N = p.length / 3, g = new THREE.BufferGeometry(), nn = new Int8Array(N * 4), cc = new Uint16Array(N * 4), put = (name, a, s, norm) => { const b = new THREE.BufferAttribute(a, s, norm); g.setAttribute(name, b); return b; };
  for (let i = 0; i < N; i++) { for (let j = 0; j < 3; j++) { nn[i * 4 + j] = Math.round(Math.max(-1, Math.min(1, n[i * 3 + j])) * 127); cc[i * 4 + j] = Math.round(Math.max(0, Math.min(1, c[i * 3 + j])) * 65535); } cc[i * 4 + 3] = 65535; }
  put('position', new Float32Array(p), 3); put('normal', nn, 4, true); put('color', cc, 4, true); put('aMat', new Float32Array(m), 1); g.setIndex(new THREE.BufferAttribute(N > 65535 ? new Uint32Array(I) : new Uint16Array(I), 1)); g.computeBoundingSphere(); g.computeBoundingBox();
  for (const a of Object.values(g.attributes)) a.onUpload(free); return g;
}
// shapes that never change after they are built: once drawn, only the graphics card needs to hold them
export function shed(g) { if (!g.boundingBox) g.computeBoundingBox(); if (!g.boundingSphere) g.computeBoundingSphere(); for (const a of [...Object.values(g.attributes), g.index]) if (a && !a.isInstancedBufferAttribute && a.usage === 35044 /* never rewritten */) a.onUpload(free); return g; }
// a finished shape with every group of corners closer than `cell` drawn as one, where they face the same way and are of the same stuff
export function weld(g, cell) {
  const A = Object.entries(g.attributes).filter(([, a]) => !a.isInstancedBufferAttribute), P = g.attributes.position, N = g.attributes.normal, seen = new Map(), rep = new Uint32Array(P.count), first = [], sum = [], rest = A.filter(([k]) => k !== 'position' && k !== 'normal').map(([, a]) => a);
  for (let i = 0; i < P.count; i++) {
    let k = `${Math.round(P.getX(i) / cell)},${Math.round(P.getY(i) / cell)},${Math.round(P.getZ(i) / cell)},${Math.round(N.getX(i) * 1.4)},${Math.round(N.getY(i) * 1.4)},${Math.round(N.getZ(i) * 1.4)}`; for (const a of rest) for (let c = 0; c < a.itemSize; c++) k += ',' + a.getComponent(i, c).toFixed(2);
    let r = seen.get(k); if (r === undefined) { seen.set(k, (r = first.length)); first.push(i); sum.push([0, 0, 0, 0]); } const s = sum[r]; s[0] += P.getX(i); s[1] += P.getY(i); s[2] += P.getZ(i); s[3]++; rep[i] = r;
  }
  const f = [], I = g.index, L = I ? I.count : P.count; for (let i = 0; i < L; i += 3) { const [a, b, c] = [0, 1, 2].map((j) => rep[I ? I.getX(i + j) : i + j]); if (a !== b && b !== c && a !== c) f.push(a, b, c); }
  const o = new THREE.BufferGeometry(); for (const [k, a] of A) { const d = new a.array.constructor(first.length * a.itemSize); first.forEach((v, i) => { for (let c = 0; c < a.itemSize; c++) d[i * a.itemSize + c] = k === 'position' ? sum[i][c] / sum[i][3] : a.array[v * a.itemSize + c]; }); o.setAttribute(k, new THREE.BufferAttribute(d, a.itemSize, a.normalized)); }
  o.setIndex(f); return o;
}
