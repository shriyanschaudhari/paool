// Leaves, flowers and grass, painted once at start-up onto a sheet of eight pictures and cut out by the shared shader.
import * as THREE from 'three';
import { rng } from './geo.js';
export const F = { neem: 21, banyan: 22, flower: 23, feather: 24, grass: 25, shrub: 26, mango: 27, reed: 28 };
const N = 512;
function paint() {
  const cv = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(N * 4, N * 2) : Object.assign(document.createElement('canvas'), { width: N * 4, height: N * 2 }), g = cv.getContext('2d'), R = rng(77);
  const leaf = (x, y, a, l, w, c) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * .3, -w, l * .75, -w * .8, l, 0); g.bezierCurveTo(l * .75, w * .8, l * .3, w, 0, 0); g.fill(); g.strokeStyle = '#ffffff30'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, 0); g.lineTo(l * .92, 0); g.stroke(); g.restore(); };
  const tone = (r, gr, b, k = .3) => { const t = 1 - k + R() * k * 2; return `rgb(${r * t | 0},${gr * t | 0},${b * t | 0})`; }, cell = (i, fn) => { g.save(); g.beginPath(); g.rect((i % 4) * N, (i >> 2) * N, N, N); g.clip(); g.translate((i % 4) * N + N / 2, (i >> 2) * N + N / 2); fn(); g.restore(); };
  // a twig from the middle outwards with leaves in pairs
  const twig = (a, L, step, fn) => { g.strokeStyle = '#4a3b28'; g.lineWidth = 3; g.beginPath(); let x = 0, y = 0, b = a; g.moveTo(0, 0); const P = []; for (let s = 0; s < L; s += step) { x += Math.cos(b) * step; y += Math.sin(b) * step; b += (R() - .5) * .25; g.lineTo(x, y); P.push([x, y, b, s / L]); } g.stroke(); P.forEach(fn); };
  cell(0, () => { for (let i = 0; i < 17; i++) twig(i * .37 + R() * .4, 120 + R() * 110, 15, ([x, y, b, t]) => { for (const s of [-1, 1]) leaf(x, y, b + s * (1 + R() * .4), 34 * (1 - t * .35), 7, tone(98, 128, 52)); }); });
  cell(1, () => { for (let i = 0; i < 15; i++) twig(i * .43 + R() * .4, 90 + R() * 110, 34, ([x, y, b]) => { for (const s of [-1, 1]) leaf(x, y, b + s * (.6 + R() * .7), 58 + R() * 16, 19, tone(64, 98, 42)); }); });
  cell(2, () => { for (let i = 0; i < 12; i++) twig(i * .53, 130 + R() * 80, 20, ([x, y, b, t]) => { for (const s of [-1, 1]) leaf(x, y, b + s * 1.2, 26, 5, tone(88, 124, 58)); if (t > .3) for (let q = 0; q < 5; q++) leaf(x, y, R() * 6.3, 22, 9, tone(206, 52, 26)); }); });
  cell(3, () => { for (let i = 0; i < 16; i++) twig(i * .4 + R() * .3, 150 + R() * 80, 9, ([x, y, b, t]) => { for (const s of [-1, 1]) leaf(x, y, b + s * 1.35, 30 * (1 - t * .5), 3.6, tone(96, 130, 60)); }); });
  const blades = (n, w, h, c) => { for (let i = 0; i < n; i++) { const x = (R() - .5) * w, b = x / w * 1.3 + (R() - .5) * .5, l = h * (.45 + R() * .55), tx = x + b * l * .75; g.fillStyle = c(); g.beginPath(); g.moveTo(x - 4.5, N / 2); g.quadraticCurveTo(x + b * l * .22, N / 2 - l * .6, tx, N / 2 - l); g.quadraticCurveTo(x + b * l * .22 + 5, N / 2 - l * .6, x + 4.5, N / 2); g.fill(); } };
  cell(4, () => blades(85, 280, 480, () => tone(200, 200, 200, .28)));
  cell(5, () => { for (let i = 0; i < 26; i++) { g.save(); g.translate((R() - .5) * 90, N / 2 - 10); twig(-1.57 + (R() - .5) * 1.7, 220 + R() * 210, 22, ([x, y, b]) => { for (const s of [-1, 1]) leaf(x, y, b + s * (.8 + R() * .5), 34, 10, tone(94, 116, 56)); }); g.restore(); } });
  cell(6, () => { for (let i = 0; i < 15; i++) twig(i * .43 + R() * .4, 80 + R() * 90, 26, ([x, y, b]) => { for (let q = 0; q < 3; q++) leaf(x, y, b + (R() - .5) * 2.4, 88 + R() * 24, 13, tone(58, 92, 40)); }); });
  cell(7, () => { blades(40, 200, 490, () => tone(150, 160, 90)); });
  // spread leaf colour into the empty pixels so edges do not turn dark
  const im = g.getImageData(0, 0, N * 4, N * 2), d = im.data, av = Array.from({ length: 8 }, () => [0, 0, 0, 0]); for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { const p = i >> 2, a = av[((p % (N * 4)) / N | 0) + 4 * (p / (N * 4) / N | 0)]; a[0] += d[i]; a[1] += d[i + 1]; a[2] += d[i + 2]; a[3]++; } for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 200) { const p = i >> 2, a = av[((p % (N * 4)) / N | 0) + 4 * (p / (N * 4) / N | 0)], t = d[i + 3] / 255; for (let q = 0; q < 3; q++) d[i + q] = d[i + q] * t + a[q] / a[3] * (1 - t); }
  const t = new THREE.DataTexture(new Uint8Array(d.buffer), N * 4, N * 2); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t;
}
// painted leaves stand in for the moment the photographs take to arrive
export const leafU = { get value() { return (this.t ||= paint()); }, set value(t) { this.t = t; } };
export const loadLeaves = (size) => new THREE.TextureLoader().load(`${new URL('../assets/leaf/', import.meta.url)}leaves-${size}.webp`, (t) => { t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; leafU.t?.dispose(); leafU.t = t; });
const a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3(), v = new THREE.Vector3();
// one card: centre, facing, size; both sides; shade 0–1 goes in the third colour channel, picture position in the first two
export function card(k, x, y, z, nx, ny, nz, w, h, kind, shade, spin = 0, up = false, light = null) {
  n.set(nx, ny, nz).normalize(); a.set(0, 1, 0); if (Math.abs(n.y) > .95) a.set(1, 0, 0); b.crossVectors(a, n).normalize(); a.crossVectors(n, b); const c = Math.cos(spin), s = Math.sin(spin), o = k.p.length / 3, L = light || [nx, ny, nz];
  for (const [i, j] of [[-1, up ? 0 : -1], [1, up ? 0 : -1], [1, 1], [-1, 1]]) { const p = i * w / 2, q = up ? j * h : j * h / 2, P = p * c - q * s, Q = p * s + q * c; v.set(x + b.x * P + a.x * Q, y + b.y * P + a.y * Q, z + b.z * P + a.z * Q).applyMatrix4(k.X); k.p.push(v.x, v.y, v.z); v.set(...L).normalize(); k.n.push(v.x, v.y, v.z); k.c.push(.02 + .96 * (i + 1) / 2, .02 + .96 * (up ? 1 - j : (1 - j) / 2), shade); k.m.push(kind); }
  k.i.push(o, o + 1, o + 2, o, o + 2, o + 3, o + 2, o + 1, o, o + 3, o + 2, o);
}
// a mass of foliage
export function mass(k, R, x, y, z, r, h, kind, cards) {
  for (let i = 0; i < cards; i++) { const u = R() * 2 - 1, t = R() * 6.283, q = Math.sqrt(1 - u * u), dx = q * Math.cos(t), dy = u, dz = q * Math.sin(t), e = .35 + .6 * Math.sqrt(R()), s = r * (1.15 + R() * .5); card(k, x + dx * r * e, y + dy * h * e, z + dz * r * e, dx + (R() - .5) * 1.5, dy + (R() - .5) * 1.5 + .2, dz + (R() - .5) * 1.5, s, s, kind, .34 + .4 * e + .24 * dy, R() * 6.28, false, [dx * .8, dy * .7 + .55, dz * .8]); }
}
export const LEAF_GLSL = `if(vMat>20.5&&vMat<29.){int fk=int(vMat+.5)-21;vec2 fuv=(clamp(vColor.rg,.004,.996)+vec2(float(fk-4*(fk/4)),float(fk/4)))/vec2(4.,2.);vec4 fl=texture2D(uLeaf,fuv);float fw=length(fwidth(fuv))*512.;if(fl.a<mix(.5,.16,smoothstep(1.,9.,fw)))discard;`;
export const leafDepth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
leafDepth.onBeforeCompile = (s) => { s.uniforms.uLeaf = leafU; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aMat;attribute vec3 color;varying float vMat;varying vec3 vColor;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMat=aMat;vColor=color;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uLeaf;varying float vMat;varying vec3 vColor;').replace('#include <map_fragment>', LEAF_GLSL + '}'); };
