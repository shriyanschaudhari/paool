// Flags, drawn to their own rules and flown as cloth.
// National Flag of India: Flag Code sizes (900 x 600 mm carries a 185 mm wheel), length to height 3:2, three equal bands, India saffron on top,
// navy-blue Ashoka Chakra with 24 equally spaced spokes, the same on both faces.
import * as THREE from 'three';
import { shared } from './kit.js';
const INDIA = { saffron: '#ff671f', white: '#ffffff', green: '#046a38', navy: '#06038d' };
const sheet = (w, h, fn) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d'); fn(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const bands = (g, w, h, C) => C.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, Math.round(i * h / 3), w, Math.round(h / 3)); });
function chakra(g, x, y, r) { // rim, hub, 24 spindle-shaped spokes, and a half-round between each pair at the rim
  g.save(); g.translate(x, y); g.scale(r / 20, r / 20); g.fillStyle = g.strokeStyle = INDIA.navy; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 18.75, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 3.5, 0, 7); g.fill();
  for (let i = 0; i < 24; i++) { g.save(); g.rotate(i * Math.PI / 12); g.beginPath(); g.moveTo(0, -17.7); g.lineTo(.62, -7); g.quadraticCurveTo(.55, -3, 0, -2); g.quadraticCurveTo(-.55, -3, -.62, -7); g.closePath(); g.fill(); g.rotate(Math.PI / 24); g.beginPath(); g.arc(0, -17.5, .9, 0, 7); g.fill(); g.restore(); } g.restore();
}
function wheel(g, x, y, s) { // the spinning wheel of the Congress flag
  g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = g.fillStyle = '#1d2f73'; const L = (a, b, c, d, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }; g.lineWidth = 3.4; for (const r of [27, 22]) { g.beginPath(); g.arc(-22, -4, r, 0, 7); g.stroke(); } for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .2; L(-22, -4, -22 + Math.cos(a) * 27, -4 + Math.sin(a) * 27, 2.6); } g.beginPath(); g.arc(-22, -4, 5, 0, 7); g.fill();
  L(-56, 32, 60, 32, 6); L(-22, 32, -22, -4, 4); L(-46, 32, -46, 38, 6); L(46, 32, 46, 38, 6); L(44, 32, 44, 4, 4); L(52, 32, 52, 8, 3); L(34, 8, 62, 8, 2.6); L(-22, -31, 44, 6, 1.6); L(-22, 23, 44, 10, 1.6); g.restore();
}
const union = (saltire) => (g, w) => { const u = w / 60, B = '#1b2b62', RD = '#b81c2e', WH = '#efece4', L = (a, b, c, d, t, f) => { g.strokeStyle = f; g.lineWidth = t; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }; g.save(); g.scale(u, u); g.fillStyle = B; g.fillRect(0, 0, 60, 30); L(0, 0, 60, 30, 6, WH); L(60, 0, 0, 30, 6, WH);
  // St Patrick's red saltire joined in 1801; its arms are set off-centre, white broader on top at the hoist
  if (saltire) for (const T of [[[0, 0], [30, 15], [0, 15]], [[60, 30], [30, 15], [60, 15]], [[60, 0], [30, 15], [30, 0]], [[0, 30], [30, 15], [30, 30]]]) { g.save(); g.beginPath(); T.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.closePath(); g.clip(); L(0, 0, 60, 30, 4, RD); L(60, 0, 0, 30, 4, RD); g.restore(); }
  L(30, 0, 30, 30, 10, WH); L(0, 15, 60, 15, 10, WH); L(30, 0, 30, 30, 6, RD); L(0, 15, 60, 15, 6, RD); g.restore(); };
const KINDS = {
  india: [1.5, () => sheet(1536, 1024, (g, w, h) => { bands(g, w, h - 1, [INDIA.saffron, INDIA.white, INDIA.green]); g.fillStyle = INDIA.green; g.fillRect(0, h - 3, w, 3); chakra(g, w / 2, h / 2, h * 185 / 600 / 2); })],
  swaraj: [1.5, () => sheet(1024, 682, (g, w, h) => { bands(g, w, h, ['#e8711f', '#f4f0e6', '#1f6b3c']); wheel(g, w / 2, h / 2 - 4, 2); })], // adopted by the Congress in August 1931
  swaraj21: [1.5, () => sheet(1024, 682, (g, w, h) => { bands(g, w, h, ['#f4f0e6', '#1f6b3c', '#b3261e']); wheel(g, w / 2, h / 2, 5); })],
  union: [2, () => sheet(1200, 600, union(true))], union1707: [2, () => sheet(1200, 600, union(false))],
  buddhist: [1.5, () => sheet(1020, 680, (g, w, h) => { const C = ['#1f3f94', '#f2c51f', '#b51f24', '#f4f1e8', '#e8731c']; C.forEach((f, i) => { g.fillStyle = f; g.fillRect(i * w / 6, 0, w / 6 + 1, h); g.fillRect(w * 5 / 6, i * h / 5, w / 6 + 1, h / 5 + 1); }); })],
};
const kept = {}, shapes = {};
const shape = (tail) => (shapes[tail] ||= (() => { // u along the length, v up; a swallow tail cuts into the fly end
  const n = 48, m = 24, P = [], U = [], I = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const v = j / m, u = i / n * (1 - tail * (1 - Math.abs(v * 2 - 1))); P.push(u, v, 0); U.push(u, v); if (i && j) { const a = j * (n + 1) + i; I.push(a - n - 2, a - n - 1, a, a - n - 2, a, a - 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g; })());
const WAVE = `uniform float uT,uAt;uniform vec2 uSz;
vec3 fly(vec2 q){float u=q.x,v=q.y,t=uT*3.3+uAt*7.,g=.72+.28*sin(uT*.43+uAt*3.)+.14*sin(uT*1.1+uAt),e=u*(.35+.65*u);float L=uSz.x,H=uSz.y;
float z=e*g*H*(.17*sin(u*7.2-t+v*.9)+.075*sin(u*13.-t*1.7-v*1.6+1.)+.03*sin(u*4.+v*7.-t*1.3))+u*H*.10*sin(uT*.31+uAt*2.);
return vec3(L*(u-.045*u*g),v*H-H*(.24-.12*g)*u*u-.03*H*u*sin(t*.5+v*2.),z);}`;
function material(o, at, size) {
  const m = new THREE.MeshStandardMaterial({ ...o, side: THREE.DoubleSide, roughness: .82 }); m.onBeforeCompile = (s) => { s.uniforms.uT = shared.uT; s.uniforms.uAt = { value: at }; s.uniforms.uSz = { value: size };
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${WAVE}`).replace('#include <beginnormal_vertex>', 'vec2 fq=position.xy;vec3 f0=fly(fq),fu=fly(fq+vec2(.01,0.))-f0,fv=fly(fq+vec2(0.,.01))-f0;vec3 objectNormal=normalize(cross(fu,fv));').replace('#include <begin_vertex>', 'vec3 transformed=f0;');
    // fine weave, deep dye (the film curve would wash it out), and sun glowing through thin cloth
    s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n{float fl=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));vec3 fs=max(mix(vec3(fl),diffuseColor.rgb,1.75),0.);float sat=clamp((max(fs.r,max(fs.g,fs.b))-min(fs.r,min(fs.g,fs.b)))*2.,0.,1.);diffuseColor.rgb=fs*mix(.66,.6,sat);}').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS>0\nreflectedLight.directDiffuse+=directLight.color*diffuseColor.rgb*.13*max(0.,-dot(normal,directLight.direction));\n#endif'); };
  m.customProgramCacheKey = () => 'flag'; return m;
}
const depth = (at, size) => { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); m.onBeforeCompile = (s) => { s.uniforms.uT = shared.uT; s.uniforms.uAt = { value: at }; s.uniforms.uSz = { value: size }; s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${WAVE}`).replace('#include <begin_vertex>', 'vec3 transformed=fly(position.xy);'); }; return m; };
// what flew when: pass old colour lists or a kind; year settles which design was in use
export function kindOf(c, year = 1900) { const s = [].concat(c).join().toLowerCase(); if (KINDS[c]) return c; if (s === '#a32222,#e6e2d6,#223a6b') return year < 1801 ? 'union1707' : 'union'; if (s === '#e8862a,#efece2,#2f8a4c') return year >= 1947.55 ? 'india' : year >= 1931.6 ? 'swaraj' : 'swaraj21'; if ([].concat(c).length === 5) return 'buddhist'; return null; }
// a flying flag; its top corner at the pole is the origin. hoist is its height in metres
export function fly(c, hoist = 1.4, year = 1900) {
  const kind = kindOf(c, year), plain = !kind, ratio = plain ? 1.6 : KINDS[kind][0], size = new THREE.Vector2(hoist * ratio, hoist), at = Math.random() * 6; const map = plain ? null : (kept[kind] ||= KINDS[kind][1]());
  const m = new THREE.Mesh(shape(plain ? .42 : 0), material(plain ? { color: [].concat(c)[0] } : { map }, at, size)); m.customDepthMaterial = depth(at, size); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.name = 'flag-' + (kind || 'plain'); const g = new THREE.Group(); m.position.set(.05, -hoist, 0); g.add(m); g.userData.flag = kind || 'plain'; return g;
}
