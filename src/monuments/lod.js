// Landmarks by distance, in three grades. Far off: one light copy of the whole. From the street: the building in `lots`
// (see masonry.js), each made with cheaper pieces. Close to a lot: that lot in full. A new grade is made one lot at a time,
// spread over frames, and takes over only once the graphics card has it, so nothing blinks and the walk does not stop.
import * as THREE from 'three';
import { Kit, kitMaterial } from '../kit.js';
import { pack } from '../lighten.js';
import { Signs } from '../signs.js';
import { fly } from '../flags.js';

const RANGE = { full: [[30, 42], [200, 260]], medium: [[13, 21], [110, 150]], low: [[8, 14], [70, 100]] }; // metres from the walls: made and shown inside the first, let go beyond the second
function thin(k, s) {
  const { p, n, c, m, i: I } = k, N = p.length / 3, rep = new Int32Array(N), seen = new Map(), P = [], Q = [], C = [], A = [], out = [];
  for (let i = 0; i < N; i++) { const x = Math.round(p[i * 3] / s) + 2048, y = Math.round(p[i * 3 + 1] / s) + 512, z = Math.round(p[i * 3 + 2] / s) + 2048, a = n[i * 3], b = n[i * 3 + 1], d = n[i * 3 + 2], u = Math.abs(a), v = Math.abs(b), w = Math.abs(d), f = v >= u && v >= w ? (b > 0 ? 0 : 1) : u >= w ? (a > 0 ? 2 : 3) : (d > 0 ? 4 : 5), key = ((x * 4096 + z) * 2048 + y) * 6 + f; let r = seen.get(key); if (r === undefined) { r = P.length / 3; seen.set(key, r); P.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); Q.push(a, b, d); C.push(c[i * 3], c[i * 3 + 1], c[i * 3 + 2]); A.push(m[i]); } rep[i] = r; }
  for (let i = 0; i < I.length; i += 3) { const a = rep[I[i]], b = rep[I[i + 1]], d = rep[I[i + 2]]; if (a !== b && b !== d && a !== d) out.push(a, b, d); }
  return pack({ p: P, n: Q, c: C, m: A, i: out });
}
const mesh = (g, o) => { const m = new THREE.Mesh(g, kitMaterial); m.castShadow = m.receiveShadow = true; m.position.copy(o.at.position); m.rotation.copy(o.at.rotation); return m; };
const away = (x, z, b) => Math.hypot(Math.max(0, b[0] - x, x - b[1]), Math.max(0, b[2] - z, z - b[3])); // to the edge of a box on the ground

export class Marks {
  constructor(city, L, night, q) { const [near, street] = RANGE[q?.shadow === 0 ? 'low' : q?.shadow === 1024 ? 'medium' : 'full']; Object.assign(this, { near, street }); // `city` gives geo, era, group and solids
    Object.assign(this, { city, L, night, t: 0, list: city.marks.map((m) => ({ m, box: [m.x - (m.w || 20) / 2, m.x + (m.w || 20) / 2, m.z - (m.d || 20) / 2, m.z + (m.d || 20) / 2] })) });
    for (const o of this.list) { o.at = new THREE.Object3D(); const { m } = o; o.at.position.set(m.x, m.y ?? city.geo.height(m.x, m.z) + (m.lift || 0), m.z); o.at.rotation.y = m.ry || 0; o.at.updateMatrix(); }
  }
  // grade 3 far, 2 street, 1 full. `lot` is the number of the one lot to draw; `keep` takes its boards and flags, once
  #kit(o, grade, lot, keep) {
    const { geo, era, solids } = this.city, { m, at } = o, k = new Kit(), cs = Math.cos(m.ry || 0), sn = Math.sin(m.ry || 0), turn = Math.abs(sn) > .7, X = (x, z) => m.x + x * cs + z * sn, Z = (x, z) => m.z - x * sn + z * cs; k.coarse = grade; if (grade > 1) k.light = grade > 2 ? .12 : .05; k.lots = { n: 0, one: lot, ends: [] };
    k.ground = (x, z) => geo.height(X(x, z), Z(x, z)) - at.position.y; k.solid = (x, z, w, d) => { if (!keep) return; if (Math.min(Math.abs(cs), Math.abs(sn)) < .12) { solids.push({ x: X(x, z), z: Z(x, z), w: turn ? d : w, d: turn ? w : d, of: keep }); return; } const s = Math.max(.8, Math.min(w, d)), nx = Math.max(1, Math.round(w / s)), nz = Math.max(1, Math.round(d / s)); // a slanting wall is a row of small blocks
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = x + ((i + .5) / nx - .5) * w, b = z + ((j + .5) / nz - .5) * d; solids.push({ x: X(a, b), z: Z(a, b), w: w / nx, d: d / nz, of: keep }); } };
    k.sign = (x, y, z, w, h, s, ry = 0) => { if (!keep) return; keep.boards ||= new Signs(1024); const M = k.X; k.X = at.matrix.clone().multiply(M); keep.boards.put(k, x, y, z, w, h, s, ry); k.X = M; };
    k.fly = (x, y, z, kind, hoist, ry = 0) => { if (!keep) return; const f = fly(kind, hoist, era.year), p = new THREE.Vector3(x, y, z).applyMatrix4(k.X).applyMatrix4(at.matrix); f.position.copy(p); f.rotation.y = (m.ry || 0) + ry; keep.group.add(f); };
    k.pool = (y, w, d) => { o.pool = [y + at.position.y, w, d]; }; // still water round it: its height, and how far it reaches east and north
    k.deck = (f) => { if (grade > 2) (o.decks ||= []).push(f); }; // a floor to walk on: local x, z to local height, or null outside it
    this.L[m.fn](k, ...(m.args || []).map((a) => (a === 'year' ? era.year : a))); return k;
  }
  // height of a landmark's own floor (terrace, bridge deck, court) at x, z, or null where there is none
  deck(x, z) {
    let best = null; for (const o of this.list) if (o.decks) { const { m, at } = o, dx = x - m.x, dz = z - m.z, c = Math.cos(m.ry || 0), s = Math.sin(m.ry || 0), a = dx * c - dz * s, b = dx * s + dz * c; for (const f of o.decks) { const y = f(a, b); if (y !== null && y !== undefined && (best === null || y + at.position.y > best)) best = y + at.position.y; } }
    return best;
  }
  pool(x, z) { for (const o of this.list) if (o.pool && Math.abs(x - o.m.x) < o.pool[1] && Math.abs(z - o.m.z) < o.pool[2]) return o.pool[0]; return null; }
  #far(o) { // also tells how many lots there are, and where each stands
    const k = this.#kit(o, 3), E = k.lots.ends.length ? k.lots.ends : [[0, k.p.length]], v = new THREE.Vector3(); o.far = mesh(thin(k, .4), o); this.city.group.add(o.far);
    o.lots = E.map(([a, b], i) => { const q = [1e9, -1e9, 1e9, -1e9]; for (let j = a; j < b; j += 3) { v.set(k.p[j], 0, k.p[j + 2]).applyMatrix4(o.at.matrix); q[0] = Math.min(q[0], v.x); q[1] = Math.max(q[1], v.x); q[2] = Math.min(q[2], v.z); q[3] = Math.max(q[3], v.z); } return { i, box: a === b ? o.box : q, group: null, boards: null, grade: [] }; }); this.#spent(k);
  }
  #make(o, l, g, now) { // first drawn as nothing for a frame, which sends it to the card
    const first = !l.group, keep = first ? l : null; if (first) this.city.group.add((l.group = new THREE.Group())); const k = this.#kit(o, g, l.i, keep), b = (l.grade[g] = mesh(pack(k), o)); b.userData.n = b.geometry.index.count; if (!now) { b.geometry.setDrawRange(0, 0); b.frustumCulled = false; b.userData.new = 2; } l.group.add(b);
    if (first && l.boards) l.group.add(l.boards.mesh(8, this.night)); if (first) l.group.visible = !!now; this.#spent(k);
  }
  #spent(k) { k.p = []; k.n = []; k.c = []; k.m = []; k.i = []; } // floors remember their builder, so its lists are let go once the shape is made
  #free(l, g) { const b = l.grade[g]; if (!b) return; l.group.remove(b); b.geometry.dispose(); l.grade[g] = null; }
  #drop(l) { if (!l.group) return; this.city.group.remove(l.group); l.group.traverse((q) => q.geometry?.dispose()); l.boards?.dispose(); const s = this.city.solids; for (let i = s.length; i--;) if (s[i].of === l) s.splice(i, 1); l.group = l.boards = null; l.grade = []; }
  update(x, z, dist) {
    const first = !this.t++; let best = null, rank = 1e9; const want = (r, f) => { if (r < rank) { rank = r; best = f; } };
    for (const o of this.list) {
      const up = dist * .8, e = Math.max(away(x, z, o.box), up); if (!o.lots) { if (first) this.#far(o); else { want(e, () => this.#far(o)); continue; } }
      const near = e < this.street[o.near ? 1 : 0]; if (!near && o.near) for (const l of o.lots) this.#drop(l); o.near = near; if (!near) { o.far.visible = true; continue; }
      let whole = true; for (const l of o.lots) {
        const d = Math.max(away(x, z, l.box), up), full = d < this.near[l.grade[1] ? 1 : 0]; for (const b of l.grade) if (b?.userData.new) b.userData.new--;
        const ready = (g) => l.grade[g] && !l.grade[g].userData.new;
        if (first) this.#make(o, l, full ? 1 : 2, true); else if (full && !l.grade[1] && (l.grade[2] || d < 12)) want(d + 1, () => this.#make(o, l, 1)); else if (!l.grade[2] && !(full && l.grade[1])) want(d + (full ? 0 : 60), () => this.#make(o, l, 2));
        l.show = full && ready(1) ? 1 : ready(2) ? 2 : ready(1) ? 1 : 0; if (!l.show) whole = false; if (!full && l.grade[1] && ready(2)) this.#free(l, 1);
      }
      o.far.visible = !whole; for (const l of o.lots) if (l.group) { l.group.visible = true; for (const [g, b] of l.grade.entries()) if (b) { const on = whole && l.show === g; if (b.userData.new) continue; b.visible = on; b.frustumCulled = true; b.geometry.setDrawRange(0, b.userData.n); } }
    }
    if (best && !first && this.t % 2) best();
  }
  dispose() { for (const o of this.list) for (const l of o.lots || []) l.boards?.dispose(); }
}
