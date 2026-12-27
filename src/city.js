// Streets, house plots and trees. A plot keeps its place through every age; only what stands on it changes.
import * as THREE from 'three';
import { Kit, M, kitMaterial, shared, detail } from './kit.js';
import { hash, rng, clamp } from './geo.js';
import { shed } from './lighten.js';
import * as H from './houses.js';
import * as L from './landmarks.js';
import { leafDepth } from './fronds.js';
import { TREES } from './trees.js';
import { Marks } from './monuments/lod.js';
import { TOUCH } from './quality.js';
import { env } from './terrain.js';
export { TREES };

// houses per style: [builder, front width, depth, height for the distant version, roof]
const STYLE = {
  hut: { w: 7, d: 6, near: [(k, r) => H.hut(k, 5.4, 5, r), (k, r) => H.hut(k, 5, 5, r, { round: 1 }), (k, r) => H.hut(k, 6, 5, r)], far: [1.8, 1.7, '#a8875a', '#a08a55'] },
  mud: { w: 9, d: 8, near: [(k, r) => H.mudHouse(k, 8, 7, r), (k, r) => H.mudHouse(k, 7.4, 7, r), (k, r) => H.hut(k, 6, 5, r)], far: [2.9, 1.9, '#c3a57c', '#8f5a3a'] },
  wada: { w: 11.6, d: 11, near: [0, 1, 2, 3, 4].map((i) => (k, r) => H.wada(k, 10.8, 10, r, { floors: i % 4 === 3 ? 1 : 2, shop: i % 2, awning: i === 1 })), far: [6.2, 2.4, '#c9b28a', '#8f452b'] },
  raj: { w: 11.6, d: 11, near: [0, 1, 2, 3, 4].map((i) => (k, r) => H.wada(k, 10.8, 10, r, { floors: i === 4 ? 3 : 2, shop: i % 2 || i === 4, awning: 1, iron: 1, toran: 0 })), far: [6.6, 2.4, '#cdb78e', '#8a4a33'] },
  mid: { w: 12, d: 11, near: [0, 1, 2, 3, 4].map((i) => (k, r) => (i < 3 ? H.wada(k, 11, 10, r, { floors: 2, shop: 1, awning: i ? 1 : 'tin', iron: 1, toran: 0 }) : H.flats(k, 11, 10, r, { floors: 3, tank: 0, awning: 1 }))), far: [7.4, 1.8, '#cbbb98', '#8a4a33'] },
  late: { w: 13, d: 12, near: [0, 1, 2, 3, 4].map((i) => (k, r) => (i === 0 ? H.wada(k, 12, 11, r, { floors: 2, shop: 1, awning: 'tin', iron: 1, toran: 0 }) : H.flats(k, 12, 11, r, { floors: 3 + (i % 3), dish: i % 2, awning: 1 }))), far: [11.5, .5, '#cfc3a8', '#a29d94'] },
  now: { w: 13.5, d: 13, near: [0, 1, 2, 3, 4].map((i) => (k, r) => (i === 0 ? H.wada(k, 12.4, 11, r, { floors: 2, shop: 1, awning: 1, iron: 1, toran: 0 }) : H.flats(k, 12.4, 12, r, { floors: 4 + (i % 3) * 2, glass: i % 2, ac: 1, solar: i === 2, dish: i === 3 }))), far: [16, .4, '#d2cbbd', '#9c9a95'] },
};
// houses a little way off: right shape and stuff, few triangles
const MID = (S, i, style) => (k, R) => { const [h, rh, wall, roof] = S.far, d = S.d * .92, w = S.w * .94, old = rh > 1, fl = Math.max(1, Math.round((h - .5) / 3)), fh = (h - .5) / fl, br = i % 2 ? ['#9c5236', M.brick] : [['#d8cdb4', '#cdb78e', '#c9bda0'][i % 3], old ? M.limewash : M.plaster];
  k.box(0, -3, -d / 2, w + .1, 3.5, d + .1, old ? '#6a6a68' : '#8d8a84', old ? M.stone : M.concrete); k.box(0, .5, -d / 2 - .5, w, h - .5, d - 1, br[0], br[1]); for (let f = 0; f < fl; f++) { const y = .5 + f * fh; if (old) { for (let j = 0; j < 5; j++) k.box(-w / 2 + .15 + j * (w - .3) / 4, y, -.12, .16, fh, .16, '#4a3322', M.wood); k.box(0, y + fh - .18, -.1, w + .1, .18, .22, '#4a3322', M.wood); if (f) k.box(0, y + .75, -.1, w, .07, .07, '#4a3322', M.wood); } else { k.box(0, y + .05, .05, w * .86, .14, 1.5, '#b9b3a6', M.concrete); k.box(0, y + .2, .75, w * .86, .85, .07, i % 2 ? '#7d8a92' : '#b7aa92', M.plaster); } for (let j = 0; j < 4; j++) { const x = -w / 2 + (j + .5) * w / 4; k.box(x, y + (f || !old ? .5 : .02), -.98, 1.05, fh * (f ? .56 : .72), .1, old ? (detail.year > 1860 ? ['#3f2c1e', '#31557a', '#46603a'] : ['#3f2c1e', '#4a3524', '#38271b'])[(i + f) % 3] : '#26323a', old ? M.wood : M.glass); k.box(x, y + .8, -d + .02, .9, 1.2, .1, '#2b2a28', M.wood); } }
  if (old) k.add('gable', 0, h, -d / 2 + .2, S.w * 1.02, rh, d + 1.7, roof, style === 'raj' && i % 2 ? M.mangalore : M.tile); else { k.box(0, h, -d / 2, w + .2, .9, d + .1, br[0], br[1]); k.box(w * .2, h + .9, -d * .6, 2, 1.5, 2, '#2a2c2e', M.plain); } };
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _y = new THREE.Vector3(0, 1, 0), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();

class Scatter { // near shapes in full detail, far shapes in a few triangles
  constructor(near, far, capNear, capFar, shadow, mid = [], capMid = 0, tiny = null, leafy = false) {
    this.group = new THREE.Group(); this.items = []; const mk = (g, n, sh) => { const m = new THREE.InstancedMesh(g, kitMaterial, n); m.count = 0; m.frustumCulled = false; m.castShadow = sh; m.receiveShadow = true; m.setColorAt(0, _c.set('#fff')); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.instanceColor.setUsage(THREE.DynamicDrawUsage); if (leafy) m.customDepthMaterial = leafDepth; m.onBeforeShadow = () => { m.whole = m.count; m.count = m.close || 0; }; m.onAfterShadow = () => { m.count = m.whole; }; /* what is far off is not drawn into the shadow picture, which only covers the ground near the walker */ this.group.add(m); return m; };
    this.near = near.map((g) => mk(g, capNear, shadow)); this.far = far.map((g) => mk(g, capFar, shadow)); this.mid = mid.map((g) => mk(g, capMid, shadow)); this.tiny = tiny && mk(tiny, capFar, false); this.sets = [...this.near, ...this.mid, ...this.far, ...(tiny ? [this.tiny] : [])];
  }
  place(m, a) { if (m.count >= m.instanceMatrix.count) return; _m.compose(_p.set(a.x, a.y, a.z), _q.setFromAxisAngle(_y, a.ry), _s.set(a.sx || a.s, a.s, a.s)); m.setMatrixAt(m.count, _m); m.setColorAt(m.count++, _c.set(a.c || '#fff')); if (a.d < 95) m.close = m.count; }
  update(x, z, r, cone, rn = r) { /* rn: how far the full shape is used; from the air it is not used at all */
    for (const m of this.sets) m.count = m.close = 0;
    for (const a of this.items) a.d = Math.hypot(a.x - x, a.z - z); if (this.items.some((a) => a.d < r)) this.items.sort((a, b) => a.d - b.d); // the closest get the full shape first
    for (const a of this.items) { const d = a.d; if (cone && d > r * .6 && (a.x - x) * cone[0] + (a.z - z) * cone[1] < d * .08) continue; if (d < rn && this.near[a.v % this.near.length].count < this.near[0].instanceMatrix.count) this.place(this.near[a.v % this.near.length], a); else if (this.mid.length && d < r * 3.4 && this.mid[a.v % this.mid.length].count < this.mid[0].instanceMatrix.count) this.place(this.mid[a.v % this.mid.length], a); else this.place(this.tiny && d > r * 5 ? this.tiny : this.far[a.v % this.far.length], a); }
    for (const m of this.sets) { m.visible = m.count > 0; if (m.visible) for (const b of [m.instanceMatrix, m.instanceColor]) { b.clearUpdateRanges(); b.addUpdateRange(0, m.count * b.itemSize); b.needsUpdate = true; } } // only the part in use goes to the graphics card
  }
  dispose() { for (const m of this.sets) { m.geometry.dispose(); m.dispose(); } }
}
const build = (fn, i) => { const k = new Kit(); fn(k, rng(i * 97 + 5)); const g = k.geometry(); g.userData.bays = k.bays; g.userData.lit = k.lit; return shed(g); };

export class City {
  constructor(geo, pack, era, q) { detail.year = era.year;
    Object.assign(this, { geo, era, q, group: new THREE.Group(), solids: [], doors: [], known: new Map(), grown: new Map() });
    const S = this.S = STYLE[era.house], y = era.year; this.lanes = (era.lanes === false ? [] : pack.lanes).filter((l) => y >= l.from && y <= (l.to || 9999));
    this.marks = pack.landmarks.filter((m) => y >= m.from && y <= (m.to || 9999)); this.blocks = this.marks.filter((m) => m.w).map((m) => ({ x: m.x, z: m.z, w: m.w + 5, d: m.d + 5 }));
    this.mown = this.marks.filter((m) => m.w && y >= m.mown).map((m) => ({ x: m.x, z: m.z, w: m.w, d: m.d }));
    this.yards = this.marks.filter((m) => m.yard).map((m) => ({ x: m.x, z: m.z, w: m.yard, d: m.yard })); // open land kept free of houses
    { const b = [...this.yards].sort((p, q) => q.w - p.w)[0]; b ? env.uYard.value.set(b.x, b.z, b.w / 2, 1) : env.uYard.value.set(0, 0, 0, 0); } // the ground there is hillside, not lanes
    this.stones = new Marks(this, L, shared.uNight, q); for (const m of this.marks) if (m.w && !m.open) this.solids.push({ x: m.x, z: m.z, w: m.w, d: m.d });
    this.lift = y < 1880 ? .015 : .085; if (y >= 1880) this.#paving(); this.occ = new Map(); this.front = [];
    if (S) {
      const [h, rh, wall, roof] = S.far, old = rh > 1, f = (i) => (k) => { k.box(0, -3, -S.d / 2, S.w * .92, h + 3, S.d * .88, i ? '#9c5a40' : wall, i ? M.brick : old ? M.limewash : M.plaster); if (old) k.add('gable', 0, h, -S.d / 2, S.w * 1.02, rh, S.d * 1.12, roof, M.tile); else k.box(0, h, -S.d / 2, S.w * .94, rh + .5, S.d * .92, roof, M.concrete); for (let j = .6; j < h - 1; j += 3) for (let q = 0; q < 3; q++) for (const s of [0, 1]) k.box((q - 1) * S.w * .28, j, s ? -S.d * .945 : -.55, 1.2, 1.9, .12, old ? '#35261b' : '#26323a', old ? M.wood : M.glass); };
      const small = S === STYLE.hut || S === STYLE.mud; this.homes = new Scatter(S.near.map(build), small ? [build(f(0), 0)] : [build(f(0), 0), build(f(1), 1)], 60, q.houses, !!q.shadow, small ? S.near.map(build) : [0, 1, 2, 3].map((i) => build(MID(S, i, era.house), i)), small ? 40 : q.houses > 9000 ? 260 : 90, build((k) => { k.box(0, -2, -S.d / 2, S.w * .92, h + 2, S.d * .88, wall, M.plain); if (old) k.add('gable', 0, h, -S.d / 2, S.w * 1.02, rh, S.d * 1.12, roof, M.tile); }, 0)); this.group.add(this.homes.group); if (this.lanes.length) this.#plots();
    }
    this.trees = new Scatter(TREES.map((t, i) => build((k, r) => t(k, r, true), i)), TREES.map((t, i) => build((k, r) => t(k, r, false), i)), q.houses > 9000 ? 40 : 16, q.trees, !!q.shadow, [], 0, null, true); this.group.add(this.trees.group);
    this.fixed = [...(this.homes?.items || [])]; this.at = [1e9, 1e9];
  }
  #paving() { // lanes lie on the ground, following its shape
    const { geo } = this, y = this.era.year, c = y < 1880 ? '#a88a62' : y < 1945 ? '#8f7d66' : '#6a6459', k = new Kit(), P = [], C = [], A = [], I = [], col = new THREE.Color(c);
    for (const l of this.lanes) if (!l.foot) for (let i = 1; i < l.pts.length; i++) { const [ax, az] = l.pts[i - 1], [bx, bz] = l.pts[i], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 5), q = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / q, nz = (bx - ax) / q; for (let j = 0; j <= n; j++) { const o = P.length / 3; for (let w = 0; w <= 4; w++) { const s = (w / 4 - .5) * l.w, x = ax + (bx - ax) * j / n + nx * s, z = az + (bz - az) * j / n + nz * s; P.push(x, geo.height(x, z) + .07 + (l.w > 20 ? 0 : .02), z); C.push(col.r, col.g, col.b); A.push(y < 1945 ? M.road : M.asphalt); if (j && w) I.push(o + w - 6, o + w - 5, o + w - 1, o + w - 1, o + w - 5, o + w); } } }
    if (!P.length) return; const g = new THREE.BufferGeometry(), at = (n, a, s) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); at('position', P, 3); at('color', C, 3); at('aMat', A, 1); g.setIndex(I); g.computeVertexNormals(); const n = g.attributes.normal; if (n.getY(0) < 0) { for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; g.setIndex(I); g.computeVertexNormals(); }
    const o = new THREE.Mesh(g, kitMaterial); o.receiveShadow = true; this.group.add(o);
  }
  laneDist(x, z) { let d = 1e9; for (const l of this.lanes) for (let i = 1; i < l.pts.length; i++) { const [ax, az] = l.pts[i - 1], [bx, bz] = l.pts[i], vx = bx - ax, vz = bz - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz), 0, 1); d = Math.min(d, Math.hypot(x - ax - vx * t, z - az - vz * t) - l.w / 2); } return d; }
  free(x, z, r) { if (this.geo.riverDist(x, z) < 92 + r) return false; for (const b of this.blocks) if (Math.abs(x - b.x) < b.w / 2 + r && Math.abs(z - b.z) < b.d / 2 + r) return false; const i = Math.floor(x / 14), j = Math.floor(z / 14); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const p of this.occ.get((i + a) + ',' + (j + b)) || []) if (Math.hypot(p[0] - x, p[1] - z) < p[2] + r - .2) return false; return true; }
  take(x, z, r) { const k = Math.floor(x / 14) + ',' + Math.floor(z / 14); (this.occ.get(k) || this.occ.set(k, []).get(k)).push([x, z, r]); }
  #plots() {
    const { S, geo } = this; for (const l of this.lanes) if (!l.foot) for (let i = 1; i < l.pts.length; i++) {
      const [ax, az] = l.pts[i - 1], [bx, bz] = l.pts[i], q = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / q, uz = (bz - az) / q;
      for (const s of [-1, 1]) for (let t = S.w / 2 + 1; t < q - S.w / 2; t += S.w + .5) {
        const px = ax + ux * t, pz = az + uz * t, nx = -uz * s, nz = ux * s, f = l.w / 2 + 2.7, x = px + nx * f, z = pz + nz * f, cx = x + nx * S.d / 2, cz = z + nz * S.d / 2;
        if (this.laneDist(cx, cz) < S.d / 2 + 1.5 || !this.free(cx, cz, S.w / 2 - .4) || hash(x, z, 4) > (this.era.full ?? .94)) continue;
        const ry = Math.atan2(-nx, -nz), v = Math.floor(hash(Math.round(x), Math.round(z), 1) * 60), a = { x, z, y: Math.max(geo.height(x, z), geo.height(px, pz)) - .05, ry, s: 1, v, c: this.tone(x, z) }; this.homes.items.push(a); this.take(cx, cz, S.w / 2 - .4); this.solids.push({ x: cx, z: cz, w: Math.abs(nx) > .5 ? S.d : S.w, d: Math.abs(nx) > .5 ? S.w : S.d }); this.front.push(a);
      }
    }
  }
  // the ground, or a landmark's own floor where that is higher: a terrace, a temple court, the deck of a bridge
  height(x, z) { const g = this.geo.height(x, z), d = this.stones.deck?.(x, z) ?? null; return d === null ? g : Math.max(g, d); }
  lawn(x, z) { return this.mown.some((b) => Math.abs(x - b.x) < b.w / 2 && Math.abs(z - b.z) < b.d / 2); } // kept short, so no wild grass
  tone(x, z) { const h = hash(Math.round(x), Math.round(z), 7), g = .84 + h * .22; return new THREE.Color(g, g * (.97 + .04 * hash(x, z, 8)), g * (.93 + .08 * hash(x, z, 9))); }
  // everything beyond the main lanes is laid out as the walker approaches, always the same way: worked out once, then remembered
  house(i, j, s, X, Z, cz) { const { geo, era, S } = this, y = era.year; const yb = geo.cell(X, cz); if (!yb || yb > y || hash(i, j, 11 + s) > (era.fill ?? .9) || this.yards.some((b) => Math.abs(X - b.x) < b.w / 2 && Math.abs(cz - b.z) < b.d / 2) || (geo.inPatch(X, cz) && (this.laneDist(X, cz) < S.d / 2 + 2 || !this.free(X, cz, S.w / 2 - .3)))) return null; return { x: X, cz, z: s ? Z : Z - S.d, y: geo.height(X, cz) - .1, ry: s ? 0 : Math.PI, s: .88 + hash(i, j, s) * .3, sx: .94 + hash(i, j, 5) * .1, v: Math.floor(hash(i, j, 20 + s) * 60), c: this.tone(X, Z) }; }
  tree(i, j, g) { const { geo, era } = this, y = era.year; const h = hash(i, j, 31), G = era.green ?? .3; if (h > G * 4.5) return null; const X = (i + hash(i, j, 32)) * g, Z = (j + hash(i, j, 33)) * g; const hill = this.yards.some((b) => Math.abs(X - b.x) < b.w / 2 && Math.abs(Z - b.z) < b.d / 2); if (h > G * (y > 1900 && hill ? 4.5 : 1)) return null; const yb = geo.cell(X, Z); if (!hill && yb && yb <= y && h > .07) return null; if (this.blocks.some((b) => Math.abs(X - b.x) < b.w / 2 && Math.abs(Z - b.z) < b.d / 2)) return null; if (this.lanes.some((l) => l.foot && Math.hypot(X - l.pts[0][0], Z - l.pts[0][1]) < 400) && this.laneDist(X, Z) < 5 || this.depth(X, Z) > -.3) return null; if (geo.inPatch(X, Z) && (geo.riverDist(X, Z) < 66 || this.laneDist(X, Z) < 1.6 || !this.free(X, Z, 1.4))) return null; let v = hash(i, j, 34); v = v < .15 ? 5 : v < .56 ? 0 : v < .68 ? (y < 0 || (y < 1000 && v > .58) ? 0 : 1) : v < .8 ? 2 : y > 1850 ? 3 : 0; return { x: X, z: Z, y: geo.height(X, Z), ry: h * 90, s: .75 + hash(i, j, 35) * .75, v, c: this.tone(X, Z) }; }
  #homes(x, z, R, items) { const { S } = this, W = S.w + 1, D = S.d * 2 + 7, i0 = Math.floor((x - R) / W), i1 = Math.ceil((x + R) / W), j0 = Math.floor((z - R) / D), j1 = Math.ceil((z + R) / D); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) for (const s of [0, 1]) { const X = i * W + (hash(j, 3) - .5) * 9, Z = j * D + (s ? S.d * .98 + 2.6 : -2.6 - .02), cz = Z - S.d / 2; if (Math.hypot(X - x, Z - z) > R) continue; const key = (i * 40000 + j) * 2 + s; let a = this.known.get(key); if (a === undefined) this.known.set(key, a = this.house(i, j, s, X, Z, cz) || null); if (a) items.push(a); } return items; }
  #wood(x, z, R, T = []) { const g = 17; for (let j = Math.floor((z - R) / g); j < (z + R) / g; j++) for (let i = Math.floor((x - R) / g); i < (x + R) / g; i++) { const key = i * 40000 + j; let a = this.grown.get(key); if (a === undefined) this.grown.set(key, a = this.tree(i, j, g) || null); if (a) T.push(a); } return T; }
  // what stands around a place nobody has walked to yet: a test for open ground, with room for the crown of a tree
  survey(x, z, R) { const { S } = this, H = S ? this.#homes(x, z, R, []) : [], T = this.#wood(x, z, R), N = this.solids.filter((b) => Math.abs(b.x - x) < R + b.w && Math.abs(b.z - z) < R + b.d); return (px, pz) => N.some((b) => Math.abs(px - b.x) < b.w / 2 + .6 && Math.abs(pz - b.z) < b.d / 2 + .6) || H.some((h) => Math.abs(px - h.x) < S.w * h.sx * h.s / 2 + 1.6 && Math.abs(pz - h.cz) < S.d * h.s / 2 + 2.6) || T.some((t) => Math.hypot(px - t.x, pz - t.z) < 2.6 * t.s) || this.depth(px, pz) > .15; }
  // how deep the river stands over the ground; below nought on dry land
  depth(x, z) { const { geo } = this, g = this.stones?.deck ? this.height(x, z) : geo.height(x, z), p = this.stones?.pool?.(x, z) ?? null; return Math.max(p === null ? -9 : p - g, geo.inPatch(x, z) && geo.riverDist(x, z) < 110 ? geo.grid(geo.level, x, z) + .3 - g : -9); }
  update(x, z, dist, yaw = 0) {
    this.stones.update(x, z, dist); const r = clamp(70 + dist * .4, 70, 130), cone = dist < 25 ? [-Math.sin(yaw), -Math.cos(yaw)] : null, rn = this.rn = (TOUCH ? .62 : 1) * (dist < 30 ? r : dist < 90 ? 60 : 0), turned = Math.abs(Math.atan2(Math.sin(yaw - this.ly), Math.cos(yaw - this.ly))) > .32; if (Math.hypot(x - this.at[0], z - this.at[1]) < 14 + dist * .12 && Math.abs(dist - (this.ld || 0)) < 25 + dist * .3) { if (cone && turned) { this.ly = yaw; this.homes?.update(this.at[0], this.at[1], r, cone, rn); this.trees.update(this.at[0], this.at[1], r, cone, rn); } return; } this.ly = yaw; this.at = [x, z]; this.ld = dist;
    const { geo, era, S, q } = this, R = Math.min(q.far + dist, q.far * 1.9), y = era.year, near0 = this.near = []; // houses and trunks close by, so nobody walks through them
    if (S) {
      const items = this.homes.items = [...this.fixed];
      this.#homes(x, z, R, items);
      for (const h of items) if (h.cz !== undefined && Math.hypot(h.x - x, h.cz - z) < 140) near0.push({ x: h.x, z: h.cz, w: S.w * h.sx * h.s, d: S.d * h.s });
      this.homes.update(x, z, r, cone, rn);
    }
    const T = this.trees.items = this.#wood(x, z, Math.min(R, 900));
    for (const t of T) if (Math.hypot(t.x - x, t.z - z) < 60) near0.push({ x: t.x, z: t.z, w: .5 * t.s, d: .5 * t.s });
    this.trees.update(x, z, r, cone, rn);
  }
  blocked(x, z) { for (const L of [this.solids, this.near || []]) for (const b of L) if (Math.abs(x - b.x) < b.w / 2 + .3 && Math.abs(z - b.z) < b.d / 2 + .3) return true; return false; }
  dispose() { this.stones.dispose(); this.homes?.dispose(); this.trees.dispose(); this.group.traverse((o) => o.geometry?.dispose()); }
}
