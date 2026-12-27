// Vegetables, fruit and flowers as they are really shaped and coloured, heaped in baskets. `from` is the first year each
// could be on sale in Pune: tomatoes, potatoes, chillies, cauliflower and cabbage all came with Europeans.
import * as THREE from 'three';
import { M, detail } from './kit.js';
import { rng } from './geo.js';
// the two tips of a turned shape have no direction of their own: they face along the stalk; the seam is smoothed
const facing = (g) => { g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, K = new Map(), key = (i) => [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v * 1e4)).join(), sum = (i) => K.get(key(i)) || K.set(key(i), [0, 0, 0]).get(key(i)); for (let i = 0; i < p.count; i++) { const q = sum(i); q[0] += n.getX(i); q[1] += n.getY(i); q[2] += n.getZ(i); } for (let i = 0; i < p.count; i++) { const [x, y, z] = sum(i), l = Math.hypot(x, y, z); l > 1e-4 ? n.setXYZ(i, x / l, y / l, z / l) : n.setXYZ(i, 0, p.getY(i) < 0 ? -1 : 1, 0); } return g; };
const turn = (p, n = 12) => { const g = new THREE.LatheGeometry(p.map(([r, h]) => new THREE.Vector2(r, h)), n); return facing(g); };
const bend = (g, a) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + a * p.getY(i) ** 2); return facing(g); };
const lump = (g, a, f) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + a * Math.sin(x * f + 1) * Math.sin(y * f * .8 + 2) + a * .6 * Math.sin(z * f * 1.3); p.setXYZ(i, x * k, y * k, z * k); } return facing(g); };
const leaf = (() => { const p = [], ix = [], W = [.1, .62, 1, .82, .06]; for (let i = 0; i < 5; i++) { const t = i / 4, y = t * 2 - 1, z = .5 * t * t; p.push(-W[i] * .5, y, z + .1 * W[i], 0, y, z, W[i] * .5, y, z + .1 * W[i]); if (i) for (const c of [0, 1]) { const a = i * 3 + c, b = a - 3; ix.push(b, b + 1, a + 1, b, a + 1, a, b, a + 1, b + 1, b, a, a + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); const n = []; for (let i = 0; i < p.length / 3; i++) n.push(0, .5, .86); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); return g; })();
const star = turn([[0, .16], [.62, .03], [.18, .2], [.12, .5], [0, .52]], 5), petals = lump(new THREE.IcosahedronGeometry(1, 2), .16, 9);
// a double marigold: ring over ring of frilled petals, tightest at the crown
export const bloom = (k) => (k.light > .03 ? bud : pompon);
export const pompon = (() => { const p = [], ix = [], n = 18, rows = 9; for (let j = 0; j <= rows; j++) { const lip = j % 2, a = .12 + j / rows * 2.75; for (let i = 0; i < n; i++) { const t = (i + (j >> 1) * .5) / n * 6.28319, f = lip ? 1 + .035 * Math.sin(i * 2.6 + j * 1.7) : .84, r = f * (1 - .03 * Math.sin(i * 2.3 + j)), up = lip ? .05 * Math.sin(i * 3.1 + j * 2.2) : 0; /* the lip of each ring is ruffled, not pointed */ p.push(Math.sin(a) * r * Math.sin(t), Math.cos(a) * .86 * (lip ? 1 : .86) + up * Math.sin(a), Math.sin(a) * r * Math.cos(t)); if (j) { const b = (j - 1) * n, c = j * n, k = (i + 1) % n; ix.push(b + i, c + i, c + k, b + i, c + k, b + k); } } } p.push(0, .7, 0); const top = p.length / 3 - 1; for (let i = 0; i < n; i++) ix.push(top, i, (i + 1) % n); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; })();
// g: shape, one unit wide from the middle; s: half width in metres; lie: lies on its side; cap: a green top
const KIND = {
  brinjal: { g: bend(turn([[0, -1.45], [.5, -1.34], [.9, -.9], [1, -.4], [.86, .2], [.55, .75], [.34, 1.05], [0, 1.1]]), .05), s: .03, lie: 1, c: ['#2b1430', '#371a3c', '#45224a'], m: M.gloss, cap: [1.02, '#5d7038'], from: 0 },
  onion: { g: turn([[0, -.86], [.12, -.9], [.6, -.72], [.97, -.2], [.98, .16], [.7, .56], [.28, .84], [.1, 1.05], [.05, 1.6]]), s: .031, c: ['#a4586a', '#b56c72', '#94485a', '#c08a78'], from: 0 },
  lemon: { g: turn([[0, -1.22], [.12, -1.1], [.6, -.78], [.96, -.22], [.96, .22], [.6, .78], [.12, 1.1], [0, 1.22]]), s: .02, lie: 1, c: ['#c9b63c', '#b9b042', '#d2be4c'], from: 0 },
  radish: { g: turn([[0, -7], [.14, -5.6], [.5, -3.2], [.86, -1.2], [1, .1], [.8, .8], [.3, 1.1]], 9), s: .017, lie: 2, c: ['#dedbc8', '#d6d0b8', '#e4e2d4'], tuft: '#4d6b2c', from: 0 },
  cucumber: { g: bend(turn([[0, -4.2], [.5, -4], [.9, -3], [1, -1], [1, 1.4], [.86, 3], [.5, 3.9], [0, 4.1]], 10), .03), s: .02, lie: 2, c: ['#5b7434', '#728a48', '#4c652c'], from: 0 },
  okra: { g: turn([[0, -4.6], [.3, -3.2], [.75, -1], [1, 1.3], [.8, 2.2], [.95, 2.4], [.3, 2.9], [.2, 3.6]], 6), s: .009, lie: 2, c: ['#5f7b35', '#6d893f'], from: 0, n: 1.6 },
  greens: { leaf: 1, s: .05, c: ['#3c5c22', '#4a6b2a', '#56782f', '#345220'], from: 0 },
  tomato: { g: lump(turn([[0, -.78], [.4, -.76], [.88, -.4], [1, 0], [.88, .42], [.46, .68], [.1, .6], [0, .58]]), .03, 5), s: .031, c: ['#a62b1c', '#b8391f', '#95281c', '#b9602c'], m: M.gloss, cap: [.56, '#55702f'], from: 1850 },
  potato: { g: lump(turn([[0, -1.3], [.6, -1.14], [.96, -.5], [1, .2], [.76, .92], [.3, 1.25], [0, 1.28]]), .09, 4), s: .029, lie: 1, c: ['#a58a5c', '#b0966a', '#947a50'], from: 1830 },
  carrot: { g: turn([[0, -6], [.2, -5], [.6, -2.4], [.94, 0], [1, .8], [.7, 1.3], [.2, 1.4]], 9), s: .015, lie: 2, c: ['#b5532a', '#a8452c', '#c26433'], tuft: '#55762e', from: 1850 },
  chilli: { g: bend(turn([[0, -5], [.4, -3.6], [.85, -1.4], [1, .8], [.8, 1.8], [.2, 2], [.16, 3]], 6), .06), s: .007, lie: 2, c: ['#3f6b25', '#4c7a2c', '#38611f'], m: M.gloss, from: 1680, n: 1.7 },
  cauliflower: { g: lump(new THREE.SphereGeometry(1, 16, 10), .1, 11), s: .075, c: ['#d9d3b4', '#e0dabd'], wrap: '#66813c', from: 1880 },
  cabbage: { g: lump(new THREE.SphereGeometry(1, 14, 9), .05, 5), s: .075, c: ['#8fa85e', '#9cb36c'], wrap: '#6f8c46', from: 1850 },
  mango: { g: bend(turn([[0, -1.4], [.55, -1.2], [.95, -.55], [1, .1], [.84, .75], [.4, 1.15], [0, 1.22]]), .1), s: .034, lie: 1, c: ['#c98a2a', '#b99a38', '#c2702c', '#96953e'], from: 0 },
  guava: { g: turn([[0, -1.05], [.6, -.9], [1, -.2], [.92, .4], [.55, .9], [.16, 1.15], [0, 1.15]]), s: .03, c: ['#a3ae58', '#b5b768', '#8fa04c'], from: 1650 },
  pomegranate: { g: turn([[0, -.95], [.6, -.8], [1, -.1], [.9, .5], [.45, .85], [.2, .92], [.3, 1.3], [.16, 1.24], [0, .95]]), s: .037, c: ['#96392e', '#a84a36', '#b0664a'], from: 0 },
  orange: { g: turn([[0, -.88], [.55, -.76], [.98, -.1], [.92, .4], [.5, .78], [.1, .84], [0, .8]]), s: .034, c: ['#c96f22', '#b9782c', '#d07f2a'], from: 0 },
  marigold: { g: petals, s: .022, c: ['#c9691a', '#d98a1e', '#c25c18'], from: 1650, n: 1.4 }, yellow: { g: petals, s: .022, c: ['#d3a522', '#c79a26'], from: 0, n: 1.4 }, white: { g: petals, s: .013, c: ['#e2dec8', '#d8d3b8'], from: 0, n: 1.5 }, rose: { g: petals, s: .02, c: ['#8e2438', '#a13448'], from: 0, n: 1.4 },
};
export const VEG = ['brinjal', 'onion', 'greens', 'lemon', 'radish', 'okra', 'cucumber', 'tomato', 'potato', 'carrot', 'chilli', 'cauliflower', 'cabbage'], FRUIT = ['mango', 'guava', 'pomegranate', 'orange', 'lemon'], FLOWER = ['marigold', 'yellow', 'white', 'rose'];
export const sold = (list) => list.filter((n) => KIND[n].from <= detail.year);
// the same shapes with a fraction of the corners, for a stall across the street
const bud = new THREE.IcosahedronGeometry(1, 0), plain = new Map(), rough = (o) => plain.get(o) || plain.set(o, (() => { o.g.computeBoundingBox(); const b = o.g.boundingBox, c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()).multiplyScalar(.53); return bud.clone().scale(s.x, s.y, s.z).translate(c.x, c.y, c.z); })()).get(o);
// a heap r wide standing on y
export function pile(k, name, x, y, z, r, R) {
  const o = KIND[name], s = o.s, H = r * .5, n = Math.min(110, Math.max(3, Math.floor((o.lie > 1 ? .55 : 1.15) * (o.n || 1) * (r / s) ** 2 * (s > .06 ? .8 : 1)))), pick = () => o.c[Math.floor(R() * o.c.length)];
  k.add('dome', x, y - .01, z, r * .93, H * .86, r * .93, o.leaf ? '#2c4419' : o.c[2] || o.c[0], M.earth); R = rng(1 + Math.floor(R() * 1e6)); // its own dice, so near and far heaps lie the same way
  const far = k.light > .2 ? 9 : k.light > .05 ? 2 : k.light ? 1 : 0; if (far > 2) return; const step = far > 1 ? 2 : 1, big = far > 1 ? 1.45 : 1, shape = far && o.g ? rough(o) : o.g;
  for (let i = 0; i < n; i += step) {
    const a = i * 2.39996 + R() * .2, q = Math.sqrt((i + .4) / n) * r * .97, u = q / r, X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q, Y = y + H * (1 - u * u) + s * .2, j = s * big * (.86 + R() * .28);
    if (o.leaf) { for (let e = 0; e < (far ? 5 - far * 2 : 5); e++) k.add(leaf, X, Y + .012, Z, .05 + R() * .03, .07 + R() * .04, .05, pick(), M.leaf, -.9 - u * .5, a + (R() - .5) * 1.8, (R() - .5) * .7); continue; }
    k.at(X, Y, Z, a + (o.lie ? R() * (o.lie > 1 ? .9 : 6) : 0), () => {
      const rx = o.lie ? 1.35 + R() * .4 : (R() - .5) * .9 + u * .5, rz = (R() - .5) * (o.lie ? .4 : .9); k.add(shape, 0, 0, 0, j, j, j, pick(), o.m ?? M.plain, rx, 0, rz); if (far > 1) return;
      const up = new THREE.Vector3(0, 1, 0).applyEuler(new THREE.Euler(rx, 0, rz)), on = (h) => [up.x * h * j, up.y * h * j, up.z * h * j];
      if (o.cap) k.add(far ? 'cone' : star, ...on(o.cap[0] - .1), j * 1.15, j * 1.3, j * 1.15, o.cap[1], M.plain, rx, 0, rz);
      if (o.tuft) for (let e = 0; e < 3; e++) k.add(leaf, ...on(3.6 + e * .5), .022, .05, .03, o.tuft, M.leaf, rx + (e - 1) * .25, 0, rz + (e - 1) * .3);
      if (o.wrap) for (let e = 0; e < 6; e++) { const b = e * 1.05; k.add(leaf, Math.sin(b) * j * .82, -.01, Math.cos(b) * j * .82, .1, j * .95, .06, o.wrap, M.leaf, -.35, b, 0); }
    });
  }
}
// a shallow split-bamboo basket, woven, with something in it
export function crate(k, x, y, z, r, name, R, c = '#8f7046') {
  k.lathe([[0, .012], [r * .7, .004], [r * .92, r * .2], [r, r * .4], [r * 1.03, r * .43], [r * .99, r * .45], [r * .93, r * .4], [r * .66, .03], [0, .026]], 22, x, y, z, c, M.thatch);
  for (const h of [.17, .3, .42]) k.add('ring', x, y + r * h, z, r * (.88 + h * .3), r * (.88 + h * .3), .3, c, M.thatch, Math.PI / 2); if (name) pile(k, name, x, y + r * .33, z, r * .9, R);
}
