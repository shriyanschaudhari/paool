// Real-world coordinates, elevation, rivers and the year each spot was built.
// Local units are metres. +x is east, +z is south, y is up. The pack's origin sits at 0,0,0.

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hash(i, j, k = 0) {
  let h = Math.imul(i | 0, 374761393) ^ Math.imul(j | 0, 668265263) ^ Math.imul(k | 0, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

async function pixels(url) {
  const img = new Image();
  img.src = url;
  await new Promise((ok, no) => { if (img.complete && img.naturalWidth) ok(); else { img.onload = ok; img.onerror = no; } });
  const c = document.createElement('canvas');
  c.width = img.width; c.height = img.height;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  return g.getImageData(0, 0, c.width, c.height);
}

export async function loadGeo(pack, base, step) {
  const f = (n) => base + n;
  const [el, st, map, years, growth] = await Promise.all([
    pixels(f('elevation.png')).then((v) => (step(), v)),
    pixels(f('settlement.png')).then((v) => (step(), v)),
    fetch(f('map.json')).then((r) => r.json()).then((v) => (step(), v)),
    fetch(f('recon_years.json')).then((r) => r.json()),
    fetch(f('growth.json')).then((r) => r.json()),
  ]);
  return new Geo(pack, el, st, map, years, growth);
}

export const PATCH = 1500; // half-width of the finely modelled old city, metres
const FN = 301; // fine grid points per side

export class Geo {
  constructor(pack, el, st, map, years, growth) {
    const { west, east, south, north } = pack.bounds;
    this.pack = pack; this.map = map; this.growth = growth;
    this.kx = 111320 * Math.cos((pack.origin.lat * Math.PI) / 180);
    this.ky = 110700;
    const [x0, z0] = this.xz(west, north), [x1, z1] = this.xz(east, south);
    this.b = { x0, z0, x1, z1, w: x1 - x0, d: z1 - z0 };

    // elevation, stored as decimetres above 500 m in two colour channels
    this.ew = el.width; this.eh = el.height;
    this.E = new Float32Array(el.width * el.height);
    for (let i = 0; i < this.E.length; i++) this.E[i] = (el.data[i * 4] * 256 + el.data[i * 4 + 1]) / 10;
    this.B = blur(this.E, this.ew, this.eh, 3);
    this.zero = this.#bil(this.B, 0, 0);

    // year built: satellite years from 1985, reconstructed years before that
    this.yw = st.width; this.yh = st.height;
    this.Y = new Float32Array(st.width * st.height);
    for (let i = 0; i < this.Y.length; i++) {
      const c = st.data[i * 4];
      this.Y[i] = c === 0 ? 0 : c === 40 ? 2019 : c === 1 ? years[st.data[i * 4 + 1]] : 1984 + c;
    }

    // river pieces close enough to the old city to carve into the ground
    this.segs = [];
    for (const [name, lines] of Object.entries(map.rivers)) {
      if (!/^(Mutha|Mula|Mula-Mutha)$/.test(name)) continue;
      for (const l of lines) for (let i = 1; i < l.length; i++) {
        const a = this.xz(...l[i - 1]), b = this.xz(...l[i]);
        if (Math.min(Math.hypot(...a), Math.hypot(...b)) < 3200) this.segs.push([...a, ...b]);
      }
    }
    this.fine = new Float32Array(FN * FN);
    this.level = new Float32Array(FN * FN); // river surface nearest to each point
    this.rd = new Float32Array(FN * FN); // distance to the river
    const s = (PATCH * 2) / (FN - 1);
    for (let j = 0; j < FN; j++) for (let i = 0; i < FN; i++) {
      const x = -PATCH + i * s, z = -PATCH + j * s, k = j * FN + i;
      const r = this.river(x, z);
      this.rd[k] = r.d;
      this.level[k] = this.water(r.x, r.z);
      const g = this.open(x, z), e = this.edge(x, z);
      const bed = this.level[k] - 2.2;
      this.fine[k] = lerp(g, Math.min(g, lerp(bed, g, smooth(38, 95, r.d))), e);
    }
  }
  xz(lon, lat) { return [(lon - this.pack.origin.lon) * this.kx, -(lat - this.pack.origin.lat) * this.ky]; }
  lonlat(x, z) { return [this.pack.origin.lon + x / this.kx, this.pack.origin.lat - z / this.ky]; }

  #bil(A, x, z) {
    const u = clamp(((x - this.b.x0) / this.b.w) * this.ew - 0.5, 0, this.ew - 1.001);
    const v = clamp(((z - this.b.z0) / this.b.d) * this.eh - 0.5, 0, this.eh - 1.001);
    const i = u | 0, j = v | 0, a = u - i, b = v - j, w = this.ew, k = j * w + i;
    return lerp(lerp(A[k], A[k + 1], a), lerp(A[k + w], A[k + w + 1], a), b);
  }
  // ground without river channels; radar heights include roofs, so the old city is smoothed
  open(x, z) {
    const k = Math.exp(-((x * x + z * z) / (1700 * 1700)));
    return lerp(this.#bil(this.E, x, z), this.#bil(this.B, x, z), k) - this.zero;
  }
  edge(x, z) { return 1 - smooth(PATCH - 350, PATCH - 60, Math.max(Math.abs(x), Math.abs(z))); }
  water(x, z) { return this.open(x, z) + lerp(1.2, -2.6, this.edge(x, z)); }
  river(x, z) {
    let d = 1e9, px = x, pz = z;
    for (const [ax, az, bx, bz] of this.segs) {
      const vx = bx - ax, vz = bz - az;
      const t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz + 1e-9), 0, 1);
      const qx = ax + vx * t, qz = az + vz * t, q = Math.hypot(x - qx, z - qz);
      if (q < d) { d = q; px = qx; pz = qz; }
    }
    return { d, x: px, z: pz };
  }
  grid(A, x, z) {
    const s = (PATCH * 2) / (FN - 1);
    const u = clamp((x + PATCH) / s, 0, FN - 1.001), v = clamp((z + PATCH) / s, 0, FN - 1.001);
    const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * FN + i;
    return lerp(lerp(A[k], A[k + 1], a), lerp(A[k + FN], A[k + FN + 1], a), b);
  }
  inPatch(x, z) { return Math.abs(x) < PATCH && Math.abs(z) < PATCH; }
  height(x, z) { return this.inPatch(x, z) ? this.grid(this.fine, x, z) : this.open(x, z); }
  riverDist(x, z) { return this.inPatch(x, z) ? this.grid(this.rd, x, z) : this.river(x, z).d; }
  cell(x, z) {
    const i = Math.floor(((x - this.b.x0) / this.b.w) * this.yw), j = Math.floor(((z - this.b.z0) / this.b.d) * this.yh);
    return i < 0 || j < 0 || i >= this.yw || j >= this.yh ? 0 : this.Y[j * this.yw + i];
  }
  get fineN() { return FN; }
  // square kilometres built by a given year
  area(year) {
    this.cum ||= (() => { const m = new Map(); for (const y of this.Y) if (y) m.set(y, (m.get(y) || 0) + 1); return [...m].sort((a, b) => a[0] - b[0]); })();
    const px = (this.b.w / this.yw) * (this.b.d / this.yh) / 1e6;
    let n = 0; for (const [y, c] of this.cum) if (y <= year) n += c;
    return n * px;
  }
}

function blur(A, w, h, r) {
  let a = A;
  for (let pass = 0; pass < 2; pass++) for (const [dx, dy] of [[1, 0], [0, 1]]) {
    const o = new Float32Array(a.length);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      let s = 0;
      for (let k = -r; k <= r; k++) s += a[clamp(j + dy * k, 0, h - 1) * w + clamp(i + dx * k, 0, w - 1)];
      o[j * w + i] = s / (2 * r + 1);
    }
    a = o;
  }
  return a;
}
