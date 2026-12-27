// House builders, one family per age. Each stands with its front on z=0, facing +z.
import * as THREE from 'three';
import { M, kitMaterial, detail } from './kit.js';
import { pile, sold, FRUIT } from './produce.js';
import { card, F as LEAF } from './fronds.js';
const MUD = '#a9794f', MUD2 = '#b88a5e', WOOD = '#5a3a22', DARK = '#3d2817', BRICK = '#8f4a32', TILE = '#9c4a2c', THATCH = '#a68a52', BASALT = '#7a7063', LIME = '#ddd0b4';
const pick = (R, a) => a[Math.floor(R() * a.length)];

// Country tiles (kaul): small half-round tiles, a cover lying over two channels, in overlapping rows down each slope. The surface is drawn
// here and joined to the shared material, so every roof given M.tile gets it, near ones with relief and far ones with only their colour.
const KAUL = `
vec4 kaul(vec2 p){p.y+=.025*sin(p.x*1.3)+.05*vn(vec2(p.x*.7,2.));float col=p.x/.128,ci=floor(col),cf=fract(col)-.5,rc=p.y/.19+h21(vec2(ci,3.))*.16,ri=floor(rc),rf=rc-ri;
  float slip=step(.982,h21(vec2(ci+7.,ri))),dx=cf-(h21(vec2(ci,ri))-.5)*.13+slip*.34*(rf-.4),a=abs(dx)/(.27+.05*rf);
  if(a<1.)return vec4(.55+.45*sqrt(1.-a*a)+.34*rf,h21(vec2(ci,ri)+.5),(1.-.5*smoothstep(.16,0.,rf))*(1.12-.62*a*a),h21(vec2(ci,ri)+9.5));
  float c2=floor(col+.5),f2=fract(col+.5)-.5,r2=p.y/.19+.5+h21(vec2(c2,8.))*.16,q=r2-floor(r2);return vec4(.7*f2*f2+.26*q,h21(vec2(c2+50.,floor(r2))),.26+1.1*f2*f2-.1*smoothstep(.2,0.,q)-.15*slip,.3);}
`;
const KAUL_ON = `if(int(vMat+.5)==3){vec3 kn=normalize(vN);
  if(kn.y>.12&&kn.y<.99){vec3 dn=normalize(kn*kn.y-vec3(0.,1.,0.)),ac=cross(kn,dn);vec2 p=vec2(dot(vP,ac),dot(vP,dn));p+=fract(sin(floor(dot(ac,vec3(3.,5.,7.))+.5))*91.)*3.;vec3 seed=vWorld-vP;float px=length(fwidth(p))*.7,nr=1.-smoothstep(.03,.1,px);
    vec4 t=kaul(p);float big=fbm(p*.42+seed.xz*.13),mid=fbm(p*1.7+seed.zx*.1+4.);vec3 b=vColor.rgb;
    vec3 one=b*mix(vec3(.55,1.05,1.75),vec3(1.12,2.5,4.),t.y*t.y);one=mix(one,b*vec3(.3,.75,1.5),step(.85,t.w));one=mix(one,vec3(.34,.25,.17),step(.92,t.y)*.8);one*=t.z;
    vec3 all=b*vec3(.52,1.08,1.75)*(.86+.28*vn(p*vec2(3.1,1.9)));vec3 c=mix(all,one,nr);c*=.72+.55*big;
    c=mix(c,vec3(.042,.041,.032),.75*smoothstep(.5,.66,big*.5+mid*.45+.17*fbm(p*7.)+.1*fbm(p*23.)));c=mix(c,vec3(.17,.175,.115),.6*smoothstep(.55,.72,mid+.12*vn(p*13.))*smoothstep(.5,.68,fbm(p*13.)*1.15));
    diffuseColor.rgb=c;metalnessFactor=0.;roughnessFactor=.93;normal=normalize(vNormal)*(gl_FrontFacing?1.:-1.);
    if(nr>.02){float e=.006,hx=kaul(p+vec2(e,0.)).x-t.x,hy=kaul(p+vec2(0.,e)).x-t.x;vec2 g=clamp(vec2(hx,hy)*.05/e,-1.7,1.7)*nr;
      vec3 e0=dFdx(-vViewPosition),e1=dFdy(-vViewPosition),A=cross(e1,normal),B=cross(normal,e0);vec2 s0=dFdx(p),s1=dFdy(p);float dt=dot(e0,A);if(abs(dt)>1e-12){vec3 G=sign(dt)*(A*(s0.x*g.x+s0.y*g.y)+B*(s1.x*g.x+s1.y*g.y))/abs(dt);normal=normalize(normal-G);}}
  }else if(kn.y<-.12){float l=vP.x*2.6;float ra=smoothstep(.12,.08,abs(fract(l)-.5));diffuseColor.rgb=mix(vec3(.055,.03,.018),vec3(.12,.065,.036),ra)*(.7+.6*vn(vP.xz*7.));}
  else if(abs(kn.y)<=.12){vec2 q=abs(kn.x)>.5?vP.zy:vP.xy;float bd=smoothstep(.03,.07,abs(fract(q.x*4.2)-.5));diffuseColor.rgb=vec3(.13,.072,.042)*(.6+.7*vn(q*vec2(17.,1.6)))*mix(1.,.35,1.-smoothstep(0.,.06,abs(fract(q.x*4.2)-.0)));}
}
`;
{ const was = kitMaterial.onBeforeCompile; kitMaterial.onBeforeCompile = (s, r) => { was(s, r); s.fragmentShader = s.fragmentShader.replace('void main() {', KAUL + 'void main() {').replace('#include <lights_physical_fragment>', KAUL_ON + '#include <lights_physical_fragment>'); }; kitMaterial.customProgramCacheKey = () => 'kit-kaul'; }

// a tiled roof with its ridge along x: a lapped ridge line, eaves that end tile by tile, and a few tiles that have slipped
const half = (() => { const p = [], S = 4, P = (i, z) => { const a = Math.PI * i / S; return [-Math.cos(a), Math.sin(a), z]; }, F = (...f) => { for (let i = 2; i < f.length; i++) p.push(...f[0], ...f[i - 1], ...f[i]); }; for (let i = 0; i < S; i++) F(P(i, 1), P(i, 0), P(i + 1, 0), P(i + 1, 1)); F([-1, 0, 1], ...[1, 2, 3, 4].map((i) => P(i, 1)).reverse()); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g; })();
export function roof(k, w, D, h, y, z, R, mat = M.tile, c = TILE) {
  k.add('gable', 0, y, z, w, h, D, c, mat); const slope = Math.atan2(h, D / 2), big = mat === M.mangalore, step = big ? .24 : .128, n = Math.round(w / step), SH = ['#8f5338', '#7d4a35', '#9c6246', '#664033', '#a5714f', '#54392c'], tone = () => pick(R, SH);
  for (let i = 0; i * .34 < w - .1; i++) k.add(half, -w / 2 + i * .34, y + h - .05, z, .13, .125 + R() * .02, .4, tone(), M.plain, 0, Math.PI / 2 + (R() - .5) * .07, 0);
  for (const s of [1, -1]) k.at(0, y, z, s > 0 ? 0 : Math.PI, () => { for (let i = 0; i < n; i++) if (R() > .02) { const l = R() * R() * .09; k.add(half, -w / 2 + (i + .5) * w / n, .07 - l * .3, D / 2 - .14, step * .4, big ? .035 : .05, .2 + l, tone(), M.plain, slope, (R() - .5) * .1, 0); } for (let i = 0; i < 7; i++) { const u = .1 + R() * .8; k.add(half, (R() - .5) * w * .92, h * (1 - u) + .025, D / 2 * u, .055, .045, .21, tone(), M.plain, slope, (R() - .5) * 1.1, 0); } });
}

export function base(k, w, d, h, c = BASALT) { k.box(0, -2.5, -d / 2, w + .1, 2.5 + h, d + .1, c, M.stone); }

export function door(k, x, y, w = 1.1, h = 2, c = DARK, z = .02) {
  k.box(x, y, z, w + .28, h + .16, .1, WOOD, M.wood);
  for (const s of [-1, 1]) {
    k.box(x + s * w / 4, y, z + .05, w / 2 - .02, h, .05, c, M.wood);
    for (let i = 0; i < 3; i++) k.box(x + s * w / 4, y + .25 + i * h / 3.2, z + .08, w / 2 - .14, h / 4.6, .02, '#6b4527', M.wood);
  }
  k.ball(x + .06, y + h / 2, z + .1, .035, '#b98a35', M.metal);
}

export function shutter(k, x, y, w, h, R, open = true) {
  k.box(x, y, .02, w + .16, h + .16, .08, WOOD, M.wood); k.box(x, y + .08, .045, w, h, .03, '#0f0b08', M.plain); /* no glass: old houses had bars and boards, and a dark room behind */
  for (let i = 0; i < 5; i++) k.box(x - w / 2 + (i + .5) * w / 5, y + .08, .08, .025, h, .025, DARK, M.wood);
  if (open) for (const s of [-1, 1]) k.at(x + s * (w / 2 + .05), y + .08, .08, s * -.55, () => k.box(s * w / 4, 0, 0, w / 2, h, .035, pick(R, detail.year > 1860 ? ['#4f6b55', '#6b4527', '#3f5f73', '#7a4a2a'] : ['#6b4527', '#5c3a20', '#7a4a2a', '#66482f']), M.wood));
}

export function post(k, x, y, h, z, c = WOOD) {
  k.box(x, y, z, .28, .2, .28, BASALT, M.stone); const q = h - .62; if (h > 2.3) { k.box(x, y + .2, z, .19, .3, .19, c, M.wood); k.lathe([[.075, 0], [.1, .05], [.1, .12], [.088, .3], [.066, q - .5], [.06, q - .46], [.09, q - .42], [.09, q - .37], [.075, q - .3]], 10, x, y + .5, z, c, M.wood); } else k.box(x, y + .2, z, .15, q + .02, .15, c, M.wood); k.box(x, y + h - .4, z, .22, .1, .22, c, M.wood);
  for (const s of [-1, 1]) { k.add('box', x + s * .19, y + h - .2, z, .34, .1, .12, c, M.wood, 0, 0, s * .6); k.add('ball2', x + s * .33, y + h - .17, z, .05, .055, .06, c, M.wood); k.add('ball2', x + s * .2, y + h - .29, z, .035, .05, .05, c, M.wood); }
  k.box(x, y + h - .12, z, .5, .12, .2, c, M.wood);
}

export const pot = (k, x, y, z, r, c = '#a5552f') => { k.lathe([[0, 0], [r * .5, .02 * r], [r * .88, r * .42], [r, r * .8], [r * .9, r * 1.2], [r * .6, r * 1.5], [r * .45, r * 1.62], [r * .47, r * 1.72], [r * .6, r * 1.86], [r * .56, r * 1.88], [r * .42, r * 1.72]], 14, x, y, z, c, M.plain); k.add('cyl', x, y + r * 1.7, z, r * .43, .008, r * .43, '#1a100b', M.gloss); };
// a small barred window for the blind sides of a house
const slit = (k, x, y, w, h, c = WOOD) => { k.box(x, y, .02, w + .16, h + .16, .06, c, M.wood); k.box(x, y + .08, .04, w, h, .04, detail.year > 1930 ? '#15100c' : '#0f0b08', detail.year > 1930 ? M.glass : M.plain); for (let i = 0; i < 3; i++) k.box(x + (i - 1) * w * .28, y + .08, .066, .025, h, .02, DARK, M.wood); k.box(x, y + h + .16, .12, w + .34, .06, .3, BASALT, M.stone); };
export function flanks(k, w, d, R, ys, c) { for (const [ry, L, W] of [[Math.PI / 2, w / 2, d], [-Math.PI / 2, w / 2, d], [Math.PI, d / 2, w]]) k.at(Math.sin(ry) * L, 0, -d / 2 + Math.cos(ry) * L, ry, () => { const n = Math.max(1, Math.round(W / 3.6)); for (const y of ys) for (let i = 0; i < n; i++) if (R() < .72) slit(k, ((i + .5) / n - .5) * W + (R() - .5) * .5, y + R() * .12, .55 + R() * .25, .8 + R() * .2, c); }); }

export function hut(k, w, d, R, o = {}) {
  const c = pick(R, [MUD, MUD2, '#9b6f48']), h = 1.75;
  if (o.round) {
    k.lathe([[w / 2, -1.5], [w / 2, h]], 18, 0, 0, -w / 2, c, M.limewash); k.add('cone', 0, h + .85, -w / 2, w * .72, 2.1, w * .72, THATCH, M.thatch);
    k.box(0, 0, .02, .8, 1.5, .16, '#1b120c', M.gloss); k.box(0, 1.5, .06, 1.1, .1, .18, WOOD, M.wood);
  } else {
    k.box(0, -1.5, -d / 2, w, h + 1.5, d, c, M.limewash); k.box(0, 0, .0, w - .02, .42, .05, '#8a5a38', M.limewash); if (R() < .7) for (let j = 0; j < 26; j++) k.box(-w / 2 + .3 + j * (w - .6) / 25, .5 + (j % 2) * .07, .02, .03, .055, .012, '#cbbd9e', M.plain, 0); k.add('cyl', 0, h + 1.56, -d / 2, .11, w + 1, .11, '#8f7442', M.thatch, 0, 0, 1.57); k.add('gable', 0, h - .12, -d / 2, w + 1, 1.7, d + 1.1, THATCH, M.thatch);
    for (const s of [-1, 1]) k.rod([s * (w / 2 - .1), -.2, .5], [s * (w / 2 - .1), h, .48], .06, WOOD, M.wood);
    k.box(0, 0, .01, .85, 1.5, .06, '#1b120c', M.gloss); k.box(0, 1.5, .04, 1.15, .1, .1, WOOD, M.wood); k.box(w * .32, .85, .02, .35, .3, .05, '#1b120c', M.gloss);
  }
  for (let i = 0; i < 44; i++) { const e = (i / 43 - .5) * (w + .9); if (!o.round) k.add('box', e, h - .2 - R() * .06, .53, .1, .22 + R() * .12, .03, pick(R, [THATCH, '#8f7442', '#b89a5e']), M.thatch, .28, 0, (R() - .5) * .25); }
  const mz = o.round ? .1 : .05; k.box(-.12, .02, mz, .56, 1.4, .04, '#8a6a42', M.thatch); for (let i = 0; i < 4; i++) k.box(-.12, .14 + i * .38, mz + .025, .58, .035, .02, WOOD, M.wood);
  k.box(0, -.4, .55, w * .8, .55, 1, c, M.mud);
  for (let i = 0; i < 3; i++) if (R() < .7) pot(k, -w * .36 + i * .42, .15, .75, .13 + R() * .1);
  if (R() < .5) k.at(w * .55, 0, 1.3, R() * 3, () => {
    for (const x of [0, 1.8]) k.rod([x, 0, 0], [x, 1.4, 0], .04, WOOD, M.wood);
    k.rod([0, 1.35, 0], [1.8, 1.35, 0], .02, WOOD, M.wood); k.box(.9, .65, 0, 1.1, .7, .02, pick(R, ['#c9b48a', '#a5522f', '#dccfae']), M.cloth);
  });
}

export function mudHouse(k, w, d, R) {
  const c = pick(R, [LIME, MUD2, '#c7a57a']), h = 2.5, tiled = R() < .65; base(k, w, d, .45); k.box(0, .45, -d / 2, w, h, d, c, M.limewash); k.box(0, .45, .0, w - .02, .5, .05, pick(R, ['#8a4a30', '#7d5534', '#6d6a58']), M.limewash); flanks(k, w, d, R, [1.45]);
  k.box(0, -.5, .7, w, .95, 1.5, BASALT, M.stone); for (let i = 0; i <= 2; i++) post(k, -w / 2 + .25 + i * (w - .5) / 2, .45, h - .1, 1.2);
  k.box(0, .45 + h - .12, 1.2, w, .16, .18, WOOD, M.wood);
  if (tiled) roof(k, w + .7, d + 2.3, 1.9, .45 + h - .1, -d / 2 + .35, R); else k.add('gable', 0, .45 + h - .1, -d / 2 + .35, w + .7, 1.9, d + 2.3, THATCH, M.thatch);
  door(k, 0, .45, 1, 1.85); shutter(k, w * .32, 1.2, .6, .7, R, false); k.box(-w * .3, 1.35, .03, .24, .34, .06, '#2a1a10', M.gloss); k.ball(-w * .3, 1.43, .07, .04, '#ffb35c', M.lamp);
  if (R() < .5) pot(k, w * .4, .45, .8, .2);
}

const BRIGHT = ['#a93c31', '#c9973a', '#35705a', '#6b335f', '#37577f', '#ddd2b8', '#b2622f', '#8c8478', '#c08a92'];
const OLD = ['cloth', 'grain', 'pots', 'fruit', 'brass', 'bangles', 'sweets', 'baskets'], RAJ = [...OLD, 'books', 'tins', 'cloth'], NEW = ['kirana', 'medical', 'phones', 'clothes', 'closed', 'books', 'fruit', 'sweets', 'kirana', 'closed'], LATE = NEW.map((n, i) => (n === 'phones' ? 'tv' : i === 4 ? 'std' : n)), MID = ['kirana', 'medical', 'cloth', 'radio', 'closed', 'books', 'fruit', 'sweets', 'tins', 'clothes'], modernShops = () => (detail.year < 1975 ? MID : detail.year < 2000 ? LATE : NEW); // mobile calls began in India on 31 July 1995
const sack = (k, x, y, z, r, h, fill, c = '#b09a6c') => { k.lathe([[r * .8, 0], [r, h * .25], [r * .96, h * .8], [r * 1.06, h * .92], [r * 1.02, h], [r * .84, h * .93]], 11, x, y, z, c, M.cloth); k.add('ball2', x, y + h * .92, z, r * .9, h * .16, r * .9, fill, M.plain); };
const heap = (k, x, y, z, r, c, R) => { k.lathe([[r * .7, 0], [r, .09], [r * .96, .1], [r * .66, .02]], 11, x, y, z, '#a58750', M.thatch); for (let i = 0; i < 11; i++) { const a = i * 2.4, q = i < 7 ? r * .62 : r * .3; k.add('ball2', x + Math.cos(a) * q, y + (i < 7 ? .11 : .2) + (i > 9 ? .06 : 0), z + Math.sin(a) * q, r * .34, r * .32, r * .34, c, M.gloss); } };
// a glass jar of sweets: what is inside presses against the glass, and there is a tin lid on top. Before glass was cheap, a brass box instead
const jar = (k, x, y, z, r, h, fill, lid = '#8d9396') => {
  if (detail.year < 1900) { k.lathe([[r * .9, 0], [r, .01], [r, h * .72], [r * 1.05, h * .73], [r * 1.05, h * .78], [r * .8, h * .88], [r * .16, h * .93], [r * .2, h * 1.0], [0, h * 1.02]], 16, x, y, z, '#a57c34', M.metal); return; }
  const g = new THREE.CylinderGeometry(1, 1, 1, 18, 11, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), v = p.getY(i) + .5, b = 1 + .055 * Math.sin(a * 7 + Math.floor(v * 5.5) * 2.1) * Math.sin(v * 34) - .06 * (v > .97) ; p.setXYZ(i, Math.cos(a) * r * b, v * h * .7, Math.sin(a) * r * b); } g.computeVertexNormals(); k.add(g, x, y + .006, z, 1, 1, 1, fill, M.gloss);
  k.lathe([[r * .96, h * .69], [r * 1.03, h * .7], [r * 1.03, h * .78], [r * .94, h * .86], [r * .7, h * .9]], 16, x, y, z, '#b9c4c0', M.pane); k.lathe([[r * .74, h * .89], [r * .74, h * .985], [r * .68, h], [0, h]], 16, x, y, z, lid, M.metal);
};
// a stem of bananas hung upside down from the beam, as it is cut: hand below hand, every finger curling up
const FINGER = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, 0], [.045, .004, 0], [.085, .035, 0], [.1, .085, 0]].map((p) => new THREE.Vector3(...p))), 5, .0165, 6); { const p = FINGER.attributes.position, c = new THREE.Vector3(); for (let i = 0; i <= 5; i++) { c.set(0, 0, 0); for (let j = 0; j < 6; j++) c.add(new THREE.Vector3().fromBufferAttribute(p, i * 7 + j)); c.divideScalar(6); const w = [.5, .95, 1.08, 1.05, .8, .28][i]; for (let j = 0; j < 7; j++) { const q = new THREE.Vector3().fromBufferAttribute(p, i * 7 + j).sub(c).multiplyScalar(w).add(c); p.setXYZ(i * 7 + j, q.x, q.y, q.z); } } FINGER.computeVertexNormals(); }
const bananas = (k, x, y, z, c) => { k.rod([x, y + .1, z], [x, y - .52, z], .014, '#6f7a3c', M.leaf); for (let h = 0; h < 5; h++) { const n = 9 - (h > 3), s = 1.12 - h * .09, a0 = h * 1.9; for (let i = 0; i < n; i++) { const a = a0 + (i - n / 2) * .52; k.add(FINGER, x + Math.cos(a) * .014, y - .08 - h * .1, z - Math.sin(a) * .014, s, s, s, i % 4 ? c : '#b9a03a', M.gloss, 0, a, 0); } } };
// a shop: a dark bay fitted with shelves, a low counter, and goods stacked, heaped and hung
export function shop(k, x, y, w, R, o) {
  let c = o.goods || pick(R, o.modern ? modernShops() : o.iron ? RAJ : OLD); if (Math.floor(detail.year) === 1961) c = 'closed'; const seen = (k.shops ||= []); for (let i = 0; i < 5 && !o.goods && Math.floor(detail.year) !== 1961 && seen.slice(-3).includes(c); i++) c = pick(R, o.modern ? modernShops() : o.iron ? RAJ : OLD); seen.push(c); (k.bays ||= []).push([c, new THREE.Vector3(x, y, 0).applyMatrix4(k.X).x, w]); const now = o.modern, L = x - w / 2, steel = o.modern && detail.year > 2000 && w > 0 && R() < .8, WD = steel ? M.gloss : M.wood, wood = steel ? pick(R, ['#8d9396', '#e2e1dc', '#2b2f33', '#5d6468']) : pick(R, ['#7a5632', '#6b4a2c', '#8a653c']), back = c === 'medical' ? '#cfd8d6' : now ? pick(R, ['#8fa39a', '#b9a98a', '#7d8f9c', '#a58f74']) : '#33231a';
  if (c === 'closed' && detail.year < 1970) { // the day the dams broke: plank shutters slotted in, a bar across, nothing left out to sell
    const P = pick(R, ['#5f6b52', '#6a4a30', '#4d5f66', '#74583a']), n = Math.max(6, Math.round(w / .27)); for (let i = 0; i < n; i++) k.box(L + (i + .5) * w / n, y, .08 + (i % 2) * .012, w / n - .012, 2.3, .035, P, M.wood); for (const h of [.75, 1.6]) k.box(x, y + h, .13, w, .07, .03, '#3a3f42', M.iron); k.box(x + .1, y + .72, .17, .09, .13, .05, '#8d8a80', M.metal); k.box(x, y + 2.3, .12, w, .12, .2, '#5b432c', M.wood); return;
  }
  if (c === 'closed') { const s = pick(R, ['#7f8b8e', '#5f7f86', '#8b8577', '#6d7b62']); k.box(x, y, .06, w, 2.35, .06, s, M.metal); for (let i = 0; i < 15; i++) k.box(x, y + .06 + i * .15, .1, w - .06, .05, .03, s, M.metal); k.add('cyl', x, y + 2.42, .14, .15, w, .15, s, M.metal, 0, 0, 1.57); k.box(x, y + .02, .13, .3, .07, .05, '#2a2a2a', M.metal); k.box(x, y + 1.05, .118, w * .6, .5, .004, pick(R, ['#c9a12c', '#b8402c', '#2c5f94']), M.gloss); return; }
  k.box(x, y, .03, w, 2.4, .04, back, now ? M.limewash : M.wood); for (const s of [-1, 1]) k.box(x + s * (w / 2 - .03), y, .27, .07, 2.4, .5, wood, WD); k.box(x, y + 2.3, .42, w, .1, .8, wood, WD);
  const shelf = (n, y0, step, fn, d = .3) => { for (let r = 0; r < n; r++) { k.box(x, y + y0 + r * step - .03, .05 + d / 2, w - .12, .03, d, wood, WD); fn(r, y + y0 + r * step); } }, row = (n, fn) => { for (let i = 0; i < n; i++) fn(L + .14 + (i + .5) * (w - .28) / n, i); }, hang = (n, len, cs, wd = .06, m = M.gloss) => row(n, (X, i) => { const l = len * (.75 + R() * .35), q = pick(R, cs); for (let j = 0; j < 4; j++) k.box(X, y + 2.26 - l * (j + 1) / 4, .76 + .01 * (j % 2), wd, l / 4 - .012, .014, q, m); });
  // the counter, or the low cloth-covered seat a trader sat on
  if (now) { k.box(x + .15, y, .82, w - .5, .86, .4, steel ? pick(R, ['#d8d6cf', '#9c9a92', '#5f6f78']) : pick(R, ['#8a6a48', '#9c9a92', '#5f6f78']), WD); k.box(x + .15, y + .86, .82, w - .44, .04, .46, '#b9b7b0', M.gloss); k.box(x + .15, y + .3, 1.025, w - .7, .5, .01, '#5a6a70', M.glass); }
  else { k.box(x, y, .5, w - .14, .34, .74, wood, M.wood); if (/cloth|bangles|brass|books/.test(c)) { k.box(x, y + .34, .5, w - .2, .05, .7, '#e4dcc6', M.cloth); k.add('cyl', x - w * .26, y + .47, .3, .1, .46, .1, '#ece6d6', M.cloth, 0, 0, 1.57); } }
  const top = y + (now ? .9 : .36);
  if (c === 'cloth' || c === 'clothes') { shelf(3, .85, .46, (r, Y) => row(7, (X) => { const m = 2 + Math.floor(R() * 3); for (let j = 0; j < m; j++) k.box(X, Y + j * .105, .19, w / 8.6, .095, .24, pick(R, BRIGHT), M.cloth); })); row(4, (X) => { const l = .7 + R() * .5, q = pick(R, BRIGHT); k.box(X, y + 2.28 - l, .78, w / 5.4, l, .02, q, M.cloth); k.box(X, y + 2.28 - l, .795, w / 5.4, .09, .008, pick(R, BRIGHT), M.cloth); }); if (!now) for (let j = 0; j < 4; j++) k.box(x + w * .2, top + .04 + j * .06, .52, .5, .055, .34, pick(R, BRIGHT), M.cloth); }
  if (c === 'grain') { shelf(2, 1.15, .5, (r, Y) => row(5, (X) => k.lathe([[.06, 0], [.12, .08], [.11, .22], [.07, .27], [.08, .3]], 9, X, Y, .2, pick(R, ['#8f4a2b', '#a5552f', '#6b3a26']), M.plain))); row(3, (X) => sack(k, X, top, .36, .19, .4, pick(R, ['#d8b45a', '#a5642c', '#e2d8bc', '#a8361f', '#8f9a4a']))); row(3, (X) => sack(k, X + .05, y, 1.02, .19, .46, pick(R, ['#d8b45a', '#a5642c', '#e2d8bc', '#c9992c', '#7d5a34']))); }
  if (c === 'pots') { shelf(2, 1.0, .58, (r, Y) => row(5, (X) => pot(k, X, Y, .22, .13 + R() * .04, pick(R, ['#a5552f', '#8f4a2b', '#b0623a', '#4a3128'])))); row(4, (X, i) => { pot(k, X, top, .4, .17, pick(R, ['#a5552f', '#9c5230'])); if (i % 2) pot(k, X, top + .3, .4, .12, '#b0623a'); }); row(5, (X) => k.lathe([[.05, 0], [.1, .04], [.11, .05], [.08, .03]], 9, X, top, .74, '#a5552f', M.plain)); }
  if (c === 'fruit') { const F = sold(FRUIT), o = Math.floor(R() * F.length), was = k.light; k.light = .015; row(4, (X, i) => pile(k, F[(i + o) % F.length], X, top, .74 + (now ? .06 : 0), .18, R)); k.light = .02; row(4, (X, i) => pile(k, F[(i + o + 2) % F.length], X, top + (now ? 0 : .14), .34, .17, R)); k.light = was; for (const i of [0, 1]) bananas(k, L + w * (.3 + i * .4), y + 2.2, .74, i ? '#8f9a3a' : '#d3ae35'); }
  if (c === 'brass') { const v = (X, Y, Z, r, q) => k.lathe([[0, 0], [r * .7, .02], [r, r * .8], [r * .6, r * 1.4], [r * .5, r * 1.6], [r * .75, r * 1.8]], 11, X, Y, Z, q, M.metal); shelf(3, .82, .46, (r, Y) => row(6, (X) => v(X, Y, .2, .09 + R() * .03, pick(R, ['#b98f3c', '#a8622f', '#c29a48'])))); row(4, (X) => v(X, top + .04, .55, .13 + R() * .05, pick(R, ['#b98f3c', '#a8622f']))); row(5, (X, i) => k.lathe([[0, 0], [.1, .01], [.14, .04]], 11, X, y + 2.02, .74, i % 2 ? '#b98f3c' : '#a8622f', M.metal)); }
  if (c === 'bangles') { shelf(3, .85, .42, (r, Y) => { k.rod([L + .1, Y + .12, .2], [L + w - .1, Y + .12, .2], .012, wood, M.wood); row(9, (X) => { const q = pick(R, ['#2f7d4c', '#a8203a', '#c9962c', '#2c4f94', '#7a2c6b']); k.add('cyl', X, Y + .12, .2, .055, w / 12, .055, q, M.gloss, 0, 0, 1.57); }); }); hang(7, .5, ['#a8203a', '#c9962c', '#2f7d4c', '#e4dcc6'], .03); }
  if (c === 'sweets') { shelf(2, 1.1, .5, (r, Y) => row(5, (X) => jar(k, X, Y, .2, .078, .24, pick(R, ['#c9922c', '#8f4a24', '#d8c9a0', '#a8402c', '#7d8f34'])))); row(4, (X, i) => { k.lathe([[0, .012], [.17, .012], [.195, .045], [.205, .045], [.18, 0], [0, 0]], 24, X, top, .72, now ? '#b9bcbe' : '#b98f3c', M.metal); const q = ['#d98f2c', '#e6dcc0', '#8f4a24', '#d9b04a'][i]; for (let j = 0; j < 14; j++) { const a = j * 2.4, e = j < 8 ? .11 : j < 13 ? .06 : 0; k.add('ball2', X + Math.cos(a) * e, top + (j < 8 ? .05 : j < 13 ? .1 : .15), .72 + Math.sin(a) * e, .036, .034, .036, q, M.gloss); } }); }
  if (c === 'baskets') { shelf(2, 1.0, .55, (r, Y) => row(4, (X) => k.lathe([[.1, 0], [.17, .2], [.18, .21], [.15, .19]], 11, X, Y, .23, pick(R, ['#b0904e', '#a07f42', '#c0a25e']), M.thatch))); for (let j = 0; j < 5; j++) k.lathe([[.16, 0], [.24, .2], [.25, .21], [.22, .19]], 12, x - w * .25, top + j * .07, .5, '#b0904e', M.thatch); for (let i = 0; i < 6; i++) k.rod([x + .1 + i * .07, top, .5], [x + .16 + i * .08, top + 1.1, .3], .016, '#a07f42', M.thatch); row(4, (X) => k.add('dome', X, y + 1.98, .7, .15, .05, .15, '#c0a25e', M.thatch, 1.57)); }
  if (c === 'books') { shelf(4, .82, .37, (r, Y) => row(17, (X) => k.box(X, Y, .17, w / 21, .2 + R() * .1, .2, pick(R, ['#7a2c2c', '#2c4f6b', '#3f5f3a', '#c9b98a', '#8f5a2c', '#d8d0bc', '#4a3a5a']), M.plain))); row(5, (X) => { for (let j = 0; j < 4; j++) k.box(X + (R() - .5) * .03, top + .05 + j * .035, .6, .2, .03, .26, pick(R, ['#d8d0bc', '#c9b98a', '#a85a3a', '#5a7a8a']), M.plain); }); }
  if (c === 'tins') { shelf(3, .84, .46, (r, Y) => row(8, (X) => k.add('cyl', X, Y + .11, .19, .075, .22, .075, pick(R, ['#a8402c', '#c9a12c', '#3f6f5c', '#2c4f7a', '#c9c2ae']), M.metal))); row(4, (X) => k.box(X, top, .5, .24, .3, .24, pick(R, ['#a9adb0', '#c9a12c', '#8f9a96']), M.metal)); hang(4, .5, ['#c9b98a', '#a8402c'], .08); }
  if (c === 'kirana') { shelf(4, .8, .38, (r, Y) => stocked(k, x, w - .16, Y, .2, .3, R)); if (detail.year > 1983) hang(11, .85, ['#a8443c', '#3f6288', '#cda53f', '#4d7f58', '#b9bcc4', '#6d4a72'], .1); row(6, (X, i) => jar(k, X, top, .8, .08, .25, ['#d9b04a', '#b8402c', '#cfe0e4', '#8f5a2c', '#e6dcc0', '#d98f2c'][i], i % 2 ? '#b3202f' : '#1f4f8f')); }
  if (c === 'medical') { shelf(5, .72, .32, (r, Y) => row(16, (X) => k.box(X, Y, .16, w / 19, .09 + R() * .15, .14, pick(R, ['#e8ecec', '#dfe8ee', '#8fb4cc', '#c9dcc4', '#d98f8f', '#e6dca8']), M.gloss))); for (const [a, b] of [[.34, .1], [.1, .34]]) k.box(x + w * .3, y + 1.98 + (.34 - b) / 2, .8, a, b, .03, '#c4283a', M.gloss); }
  if (c === 'radio') { shelf(3, .84, .48, (r, Y) => row(4, (X) => { const W0 = w / 5.2, q = pick(R, ['#6b3f22', '#8a5a30', '#4a2a18']); k.box(X, Y, .2, W0, .3, .22, q, M.gloss); k.box(X - W0 * .1, Y + .09, .312, W0 * .62, .17, .008, '#b79a66', M.cloth); k.box(X, Y + .03, .312, W0 * .8, .04, .008, '#e6d9ae', M.gloss); for (const s of [-1, 1]) k.add('cyl', X + s * W0 * .4, Y + .16, .32, .02, .03, .02, '#e8dfc8', M.gloss, 1.57); })); row(3, (X) => { k.box(X, top, .82, .34, .26, .22, '#6b3f22', M.gloss); k.box(X - .03, top + .07, .932, .2, .15, .008, '#b79a66', M.cloth); }); }
  if (c === 'tv') { shelf(2, .9, .62, (r, Y) => row(4, (X) => { const W0 = w / 5; k.box(X, Y, .22, W0, .44, .34, pick(R, ['#2a2b2d', '#4a3524', '#1c1d1f']), M.gloss); k.add('box', X - W0 * .08, Y + .24, .395, W0 * .72, .33, .012, '#4b565a', M.glass); for (let i = 0; i < 3; i++) k.add('cyl', X + W0 * .4, Y + .34 - i * .09, .395, .016, .02, .016, '#b9bcbe', M.metal, 1.57); })); row(12, (X) => { for (let j = 0; j < 5; j++) k.box(X, top + .005 + j * .018, .82, w / 15, .016, .07, pick(R, ['#c4283a', '#1f5fa8', '#e0b81c', '#2f8a4c', '#e8e4da', '#7a2c8f']), M.gloss); }); }
  if (c === 'std') { const B = '#e0b01c'; for (const s of [-1, 1]) { k.box(x + s * w * .23, y, .14, w * .44, 2.2, .06, B, M.gloss); k.box(x + s * w * .23, y + 1.0, .3, w * .34, .04, .24, '#7a5632', M.wood); k.box(x + s * w * .23, y + 1.04, .3, .2, .09, .18, s > 0 ? '#c4283a' : '#2b2d30', M.gloss); k.add('box', x + s * w * .23, y + 1.16, .3, .22, .035, .05, '#17181a', M.gloss); k.box(x + s * w * .23, y + 1.42, .172, w * .3, .3, .008, '#f1ead6', M.plain); } k.box(x, y, .3, .05, 2.2, .5, '#8fa3a8', M.glass); k.box(x + .1, top, .8, .3, .16, .2, '#d9d5c8', M.gloss); k.box(x + .1, top + .06, .905, .2, .06, .006, '#2c1512', M.gloss); }
  if (c === 'phones') { shelf(3, 1.0, .4, (r, Y) => row(9, (X) => k.box(X, Y, .14, w / 12, .22, .05, pick(R, ['#1c2226', '#26323a', '#e8e8e6', '#2c5f94']), M.gloss))); hang(9, .7, ['#1c1c1c', '#e0b81c', '#e8e8e6', '#c4283a'], .07); row(8, (X) => k.box(X, top + .005, .8, .075, .012, .15, '#11161a', M.glass)); }
  if (o.awning && Math.floor(detail.year) !== 1961) {
    const tin = o.awning === 'tin', q = tin ? '#8f9698' : pick(R, ['#9c4a34', '#3f6b62', '#b8934a', '#d8cbb0', '#6a7a8a']); k.add('shed', x, y + 2.42, .42, w + .2, .42, 1.35, q, tin ? M.metal : M.cloth);
    if (!tin) for (let i = 0; i < 9; i++) k.box(L - .1 + (i + .5) * (w + .2) / 9, y + 2.27, 1.76, (w + .2) / 9 - .015, .16 + .03 * (i % 2), .012, i % 2 ? '#e4dcc6' : q, M.cloth);
    for (const s of [-1, 1]) k.rod([x + s * w / 2, y - .6, 1.75], [x + s * w / 2, y + 2.42, 1.75], .022, now ? '#6a6e70' : WOOD, now ? M.metal : M.wood);
  }
  if (now && detail.year > 1965) k.add('cyl', x, y + 2.22, .5, .02, w * .5, .02, '#f4f6f2', M.lamp, 0, 0, 1.57); else if (detail.year < 1920) { /* before the electric supply: a brass oil lamp on a chain, its wick at the lip */ k.rod([x, y + 2.34, .66], [x, y + 2.02, .66], .004, '#8a6a30', M.metal); k.lathe([[0, 0], [.035, .006], [.075, .03], [.082, .042], [.06, .036], [0, .02]], 14, x, y + 1.95, .66, '#a57c34', M.metal); for (const a of [0, 2.09, 4.19]) k.rod([x, y + 2.06, .66], [x + Math.cos(a) * .078, y + 1.99, .66 + Math.sin(a) * .078], .0025, '#8a6a30', M.metal); k.add('ball2', x, y + 2.004, .735, .008, .02, .008, '#ffb35c', M.lamp); } else { k.rod([x, y + 2.3, .66], [x, y + 2.05, .66], .004, '#333', M.metal); k.ball(x, y + 2.0, .66, .035, '#ffd28a', M.lamp, 1.3); }
}

// the courtyard house of the Maratha and Peshwa city
export function wada(k, w, d, R, o = {}) {
  const st = o.floors || (R() < .75 ? 2 : 1), p = .55, g = 2.95, u = 2.7, brick = pick(R, [BRICK, '#9c5236', '#84452f']);
  const plaster = o.paint || pick(R, [LIME, '#d9c39a', '#cfb993', brick]), pm = plaster === brick ? M.brick : M.limewash, n = Math.max(2, Math.round(w / 2.4)), sp = (w - .5) / n;
  const skin = o.skin ?? Math.floor(R() * 3), wall = skin ? pick(R, skin === 1 ? [LIME, '#d8c8a2', '#cfd0bd', '#d6b98a'] : ['#b88a5e', '#a9794f', '#c29a6c']) : brick; base(k, w, d, p); k.box(0, p, -d / 2, w, g, d, brick, M.brick); if (skin) { k.box(0, p, -.02, w - .02, g, .07, wall, M.limewash); k.box(0, p, -.005, w - .02, .62, .06, skin === 1 ? pick(R, ['#8a3f2a', '#7d4a2c', '#5f6a5a']) : '#7d5534', M.limewash); k.box(0, p + .62, .0, w - .02, .035, .06, skin === 1 ? '#3d2a1e' : '#e6dcc4', M.plain); }
  k.box(0, -.6, .75, w, .6 + p, 1.6, BASALT, M.stone); k.box(0, -.5, 1.75, 1.8, .5 + p * .5, .5, BASALT, M.stone);
  for (let i = 0; i <= n; i++) post(k, -w / 2 + .25 + i * sp, p, g, 1.3);
  k.box(0, p + g - .1, 1.3, w + .1, .22, .2, WOOD, M.wood);
  const dx = Math.floor(n / 2);
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + .25 + (i + .5) * sp;
    if (i === dx) {
      door(k, x, p, 1.25, 2.15); k.box(x, p + 2.3, .07, 1.62, .34, .1, WOOD, M.wood); for (let j = -3; j <= 3; j++) if (j) { k.add('ball2', x + j * .21, p + 2.47, .125, .055, .055, .02, '#6b4527', M.wood); k.ball(x + j * .21, p + 2.47, .145, .018, '#8a5c34', M.wood); } k.box(x, p + 2.36, .12, .2, .23, .03, '#2a180e', M.wood); k.ball(x, p + 2.44, .14, .05, '#c9501f', M.gloss, 1.1); k.ball(x, p + 2.52, .145, .034, '#d15a24', M.gloss); k.rod([x, p + 2.5, .17], [x + .02, p + 2.41, .18], .011, '#c9501f', M.gloss);
      if (o.toran !== 0) for (let j = -9; j <= 9; j++) { const Y = p + 2.27 - .07 * Math.cos(j * .17); if (j % 3 === 0) for (let i = 0; i < 3; i++) k.ball(x + j * .078, Y - i * .045, .17, .025, i === 1 ? '#c9781c' : '#d99a24', M.leaf); else k.add('ball2', x + j * .078, Y - .06, .165, .022, .075, .008, ['#4d5f2c', '#5c6a34', '#6a6a38'][(j + 9) % 3], M.leaf, .15, j, j * .03); }
    } else if (o.shop) shop(k, x, p, sp - .3, R, o);
    else { shutter(k, x, p + .7, .8, 1.15, R); if (skin) { k.box(x, p + .62, .09, 1.05, .07, .16, WOOD, M.wood); k.add('gable', x, p + 2.08, .06, 1.1, .16, .14, wall, M.limewash); } const nx = x + sp * .42; k.box(nx, p + 1.3, .035, .26, .4, .03, skin ? '#e6dcc4' : '#5a3a22', M.plain); k.box(nx, p + 1.34, .045, .18, .24, .03, '#1c120c', M.gloss); k.add('ball2', nx, p + 1.58, .045, .09, .08, .015, '#1c120c', M.gloss); k.add('ball2', nx, p + 1.365, .07, .035, .014, .03, '#8a4a2a', M.plain); k.ball(nx, p + 1.4, .075, .012, '#ffb35c', M.lamp, 1.9); if (skin === 2) for (let j = 0; j < 9; j++) { const a = j * .7; k.add('ball2', x - sp * .42 + Math.cos(a) * .1, p + 1.45 + Math.sin(a) * .1, .022, .02, .02, .008, '#ece4d0', M.plain); } }
  }
  if (st > 1 && o.arch !== 0) for (let i = 0; i < n; i++) { const x = -w / 2 + .25 + (i + .5) * sp, r = sp / 2 - .14; for (let j = 0; j < 10; j++) { const a = (j + .5) / 10 * Math.PI, X = x + Math.cos(a) * r, Y = p + g - .52 + Math.sin(a) * .36; k.add('box', X, Y + .06, 1.3, r * .34, .13, .06, WOOD, M.wood, 0, 0, a - Math.PI / 2); k.add('box', X * .97 + x * .03, Y - .015, 1.3, .08, .08, .05, WOOD, M.wood, 0, 0, a + .785); } }
  let y = p + g;
  for (let f = 1; f < st; f++) {
    k.box(0, y, -d / 2 + .35, w, u, d + .7, plaster, pm);
    for (let i = 0; i <= n * 2; i++) k.box(-w / 2 + .15 + i * (w - .3) / (n * 2), y - .18, 1.05, .11, .15, .95, DARK, M.wood);
    k.box(0, y, 1.12, w, .1, .9, WOOD, M.wood);
    for (let i = 0; i <= n; i++) {
      const x = -w / 2 + .12 + i * (w - .24) / n; k.box(x, y + .1, 1.48, .11, u - .35, .11, WOOD, M.wood);
      for (const s of [-1, 1]) if (i + s >= 0 && i + s <= n) k.add('box', x + s * .24, y + u - .52, 1.48, .46, .08, .08, WOOD, M.wood, 0, 0, s * .55);
    }
    k.box(0, y + .88, 1.48, w, .08, .1, WOOD, M.wood); k.box(0, y + .3, 1.48, w, .05, .06, WOOD, M.wood);
    for (let i = 0; i < n * 7; i++) k.box(-w / 2 + .15 + i * (w - .3) / (n * 7 - 1), y + .32, 1.48, .035, .56, .035, o.iron ? '#26302b' : '#6b4527', o.iron ? M.metal : M.wood);
    k.at(0, 0, .7, 0, () => { for (let i = 0; i < n; i++) shutter(k, -w / 2 + .25 + (i + .5) * sp, y + .35, .85, 1.65, R); });
    k.box(0, y + u - .22, 1.48, w + .1, .18, .16, WOOD, M.wood); y += u;
  }
  flanks(k, w, d, R, Array.from({ length: st }, (_, f) => p + .95 + f * u + (f ? .2 : 0)));
  roof(k, w + .8, d + (st > 1 ? 3 : 3.5), Math.min(2.5, d * .24), y - .05, -d / 2 + .55, R, o.toran === 0 && R() < (detail.year < 1900 ? .04 : .55) ? M.mangalore : M.tile); // the 1885 Gazetteer saw a city all brown with flat Deccan tiles
  for (let i = 0; i < 9; i++) k.box(-w / 2 + i * w / 8, y - .12, st > 1 ? 1.75 : 1.95, .07, .09, .5, DARK, M.wood);
  if (o.sign && o.S) o.S.put(k, 0, st > 1 ? p + g + .02 : p + g - .32, st > 1 ? 1.62 : 1.45, Math.min(w * .82, 5), .78, o.sign);
  if (o.poster && o.S) o.S.put(k, -w / 2 + .85, p + 1.55, .06, .95, 1.4, o.poster);
}

// washing over a railing: thin cloth that sags, folds and ends in an uneven hem
const drape = (k, x, y, z, w, h, c, R) => { const n = 8, m = 5, o = k.p.length / 3, a = R() * 6, f = 1.5 + R() * 1.5, q = new THREE.Vector3(), col = new THREE.Color(c), N = new THREE.Matrix3().getNormalMatrix(k.X);
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const u = i / n - .5, t = j / m, g = .004 + .022 * t, th = u * 6.28 * f + a; q.set(x + u * w * (1 - .1 * t), y - t * h * (1 + .05 * Math.sin(u * 5 + a)) - .02 * Math.cos(u * 3.1), z + g * Math.sin(th) + .02 * t).applyMatrix4(k.X); k.p.push(q.x, q.y, q.z); q.set(-g * 6.28 * f / w * Math.cos(th), 0, 1).applyMatrix3(N).normalize(); k.n.push(q.x, q.y, q.z); const d = (j === m || j === 0 ? .8 : 1) * (.93 + .07 * Math.sin(th)); k.c.push(col.r * d, col.g * d, col.b * d); k.m.push(M.cloth); if (i && j) { const e = o + j * (n + 1) + i; k.i.push(e - n - 2, e - 1, e, e - n - 2, e, e - n - 1, e, e - 1, e - n - 2, e - n - 1, e, e - n - 2); } } };
// a pot with something growing in it: tulsi, croton, a money plant trailing over the edge
const grown = (k, x, y, z, r, R) => { k.lathe([[r * .62, 0], [r * .95, r * 1.5], [r * 1.08, r * 1.5], [r * 1.08, r * 1.78], [r * .9, r * 1.78], [r * .82, r * 1.5]], 14, x, y, z, pick(R, ['#a5552f', '#96502f', '#b0643c', '#5d5a55', '#8b3f2c']), M.plain); k.add('cyl', x, y + r * 1.52, z, r * .86, .01, r * .86, '#3f2e20', M.plain); const s = r / .13, kind = pick(R, [LEAF.shrub, LEAF.neem, LEAF.mango, LEAF.shrub]), tall = .28 + R() * .3; for (let i = 0; i < 9; i++) { const a = R() * 6.283; card(k, x + (R() - .5) * .08, y + r * 1.3, z + (R() - .5) * .08, Math.cos(a), .2, Math.sin(a), (.28 + R() * .16) * s, tall * (.7 + R() * .6) * s, kind, .38 + R() * .45, 0, true, [0, 1, 0]); } if (R() < .4) for (let i = 0; i < 4; i++) { const a = -.8 + i * .5; card(k, x + Math.sin(a) * r, y + r * 1.2, z + r * .9, Math.sin(a) * .4, .1, 1, .16 * s, -.4 * s, LEAF.shrub, .5 + R() * .3, 0, true, [0, .6, .8]); } };
// goods as a shopkeeper sets them out: each thing in a run of two to five, packets, tins, bottles and pouches, with labels
const PACKS = [['#b5443c', '#ead9b0'], ['#35567f', '#dfe4e6'], ['#d1a63c', '#8c2f28'], ['#4a7a54', '#efe6c8'], ['#ded8c8', '#a8423a'], ['#ded8c8', '#3d6a8c'], ['#b9683a', '#f0e2c0'], ['#6b4766', '#e6d8c4'], ['#8a5a38', '#e3cf9c'], ['#c7c9c6', '#4a5a66'], ['#e0c98a', '#5b3a2a'], ['#7e9aa8', '#f1efe6']];
const stocked = (k, x, w, y, z, hi, R) => { let X = x - w / 2 + .05; const end = x + w / 2 - .05; while (X < end - .06) { const [a, b] = pick(R, PACKS), t = R(), W = t < .45 ? .07 + R() * .08 : .06 + R() * .035, H = Math.min(hi, t < .45 ? .13 + R() * .15 : t < .62 ? .1 + R() * .07 : t < .82 ? .19 + R() * .09 : .13 + R() * .07), n = 2 + Math.floor(R() * 4); for (let i = 0; i < n && X + W < end; i++, X += W + .006 + R() * .006) { const c = X + W / 2, q = z + (R() - .5) * .02, e = (R() - .5) * .16; if (R() < .06) continue; /* one already sold */
  if (t < .45) k.at(c, y, q, e, () => { k.box(0, 0, 0, W, H, .1, a, M.gloss); k.box(0, H * .3, .0505, W * .82, H * .36, .002, b, M.plain); k.box(0, H * .74, .0505, W * .6, H * .1, .002, b, M.plain); });
  else if (t < .62) { k.add('cyl', c, y + H / 2, q, W / 2, H, W / 2, b, M.gloss); k.add('cyl', c, y + H * .5, q, W / 2 + .001, H * .62, W / 2 + .001, a, M.gloss); k.add('cyl', c, y + H + .002, q, W * .46, .006, W * .46, '#b9bcbe', M.metal); }
  else if (t < .82) { const r = W * .44; k.lathe([[0, 0], [r, .004], [r, H * .6], [r * .42, H * .78], [r * .36, H * .93], [r * .5, H * .94], [r * .5, H], [0, H]], 9, c, y, q, a, M.gloss); k.add('cyl', c, y + H * .32, q, r + .001, H * .34, r + .001, b, M.plain); }
  else k.at(c, y, q, e, () => { k.box(0, 0, 0, W, H * .94, .045, a, M.gloss); k.box(0, H * .94, 0, W, H * .06, .008, a, M.gloss); k.box(0, H * .3, .0235, W * .7, H * .34, .002, b, M.plain); }); } X += .012; } };
// what shows through a glass shopfront: a lit back wall, shelves, a rail of clothes, dressed figures or screens
const glazed = (k, x, y, w, R) => {
  const wall = pick(R, ['#d8d4c8', '#c9d2d4', '#dccbb0', '#b9c4bc']), kind = Math.floor(R() * 4), L = (k.bays ||= []).push([['clothes', 'clothes', 'phones', 'kirana'][kind], new THREE.Vector3(x, y, 0).applyMatrix4(k.X).x, w]) && x - w / 2, row = (n, f) => { for (let i = 0; i < n; i++) f(L + .12 + (i + .5) * (w - .24) / n, i); };
  k.box(x, y, .02, w, 2.7, .04, wall, M.gloss); for (const s of [-1, 1]) k.box(x + s * (w / 2 - .03), y, .3, .06, 2.7, .56, wall, M.gloss); k.box(x, y + 2.1, .3, w, .05, .56, '#e4e4de', M.gloss); k.add('cyl', x, y + 2.06, .3, .02, w * .8, .02, '#fbfaf2', M.lamp, 0, 0, 1.57); k.box(x, y, .3, w, .1, .56, '#8f8a80', M.gloss);
  if (kind === 0) { k.rod([L + .1, y + 1.55, .22], [L + w - .1, y + 1.55, .22], .012, '#b9bcbe', M.metal); row(15, (X) => k.box(X, y + 1.52 - (.6 + R() * .3), .22, .045, .62 + R() * .2, .26, pick(R, BRIGHT), M.cloth)); row(8, (X) => k.box(X, y + 1.7, .2, w / 10, .12 + R() * .12, .22, pick(R, BRIGHT), M.cloth)); }
  else if (kind === 1) { row(3, (X) => { const c = pick(R, BRIGHT), b = pick(R, BRIGHT); k.lathe([[.1, .1], [.17, .14], [.13, .75], [.12, .95]], 10, X, y, .3, b, M.cloth); k.lathe([[.125, .9], [.12, 1.08], [.17, 1.32], [.13, 1.42], [.045, 1.46]], 10, X, y, .3, c, M.cloth); k.ball(X, y + 1.6, .3, .075, '#e6dccb', M.gloss, 1.3); for (const s of [-1, 1]) k.rod([X + s * .17, y + 1.34, .3], [X + s * .22, y + .9, .33], .032, c, M.cloth); }); k.box(x, y + 1.78, .05, w * .7, .22, .02, pick(R, BRIGHT), M.gloss); }
  else if (kind === 2) { for (let r = 0; r < 3; r++) { k.box(x, y + .72 + r * .42, .16, w - .14, .025, .24, '#f0efe8', M.gloss); row(8, (X) => k.box(X, y + .745 + r * .42, .16, w / 12, .24, .03, pick(R, ['#14181b', '#1c2430', '#2c5f94', '#e8e8e6']), M.gloss)); } k.box(x, y + .1, .42, w - .3, .5, .24, '#f0efe8', M.gloss); }
  else { for (let r = 0; r < 4; r++) { k.box(x, y + .3 + r * .43, .17, w - .14, .025, .26, '#e4e0d4', M.gloss); stocked(k, x, w - .16, y + .325 + r * .43, .2, .33, R); } }
};
// concrete flats, from the 1950s on
export function flats(k, w, d, R, o = {}) {
  const f = o.floors || 3, H = 3.05, y0 = .3, slab = '#b5ada0', iron = '#3a3f42', c = o.paint || pick(R, ['#d8cdb4', '#c9b7a0', '#e2d3a8', '#b9c4b4', '#d9b9a0', '#cfd3d2']);
  base(k, w, d, y0, '#7d7a74'); const skin = detail.year > 2000 && R() < .65 ? -1 : M.plain; k.box(0, y0, -d / 2, w, H * f, d, c, skin); // most of today's fronts have been painted lately
  for (const s of [-1, 1]) { k.rod([s * (w / 2 - .12), y0 + .1, .07], [s * (w / 2 - .12), y0 + H * f, .07], .045, '#8f8d86', M.plain); for (let i = 1; i < f; i++) k.rod([s * (w / 2 - .12), y0 + i * H + .3, .07], [s * (w / 2 - .42), y0 + i * H + .42, .07], .03, '#8f8d86', M.plain); } k.box(0, -.7, .58, w, .7 + y0, 1.2, '#8d8980', M.concrete); k.box(0, -.7, 1.34, w * .5, .7 + y0 * .5, .34, '#858178', M.concrete); flanks(k, w, d, R, Array.from({ length: f }, (_, i) => y0 + .95 + i * H), '#8a8f90');
  const n = Math.max(2, Math.round(w / 3)), sp = w / n;
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (i + .5) * sp;
    if (!o.glass) { shop(k, x, y0, sp - .3, R, { ...o, modern: 1 }); continue; }
    // a lit room behind the frame, so the front is not one grey sheet
    glazed(k, x, y0, sp - .25, R); k.at(0, 0, .5, 0, () => { k.box(x, y0, .12, .05, 2.7, .05, '#c9ccce', M.metal); for (const e of [-1, 1]) k.box(x + e * (sp / 2 - .15), y0, .12, .06, 2.7, .08, '#8f9598', M.metal); k.box(x, y0 + 2.12, .13, sp - .25, .06, .06, '#8f9598', M.metal); k.box(x, y0, .12, sp - .25, .16, .06, '#8f9598', M.metal); const tc = pick(R, ['#7d2f2c', '#2c566a', '#a8843c', '#3a5f4a', '#cfcabd', '#4b4f52']); k.box(x, y0 + 2.2, .125, sp - .3, .48, .02, tc, M.gloss); k.box(x + .09, y0 + .9, .16, .02, .4, .03, '#d8dadb', M.metal); if (R() < .5) for (let q = 0; q < 3; q++) k.box(x + sp * .36, y0 + 1.2 + q * .15, .13, .09 + (q % 2) * .03, .11, .004, ['#dcd9cf', '#3d5f80', '#dcd9cf'][q], M.gloss); /* payment and delivery stickers */ });
  }
  k.box(0, y0 + 2.72, .75, w + .1, .14, 1.6, slab, M.plain);
  for (let i = 1; i < f; i++) for (let j = 0; j < n; j++) {
    const x = -w / 2 + (j + .5) * sp, y = y0 + i * H;
    k.box(x, y + .85, .01, sp * .58, 1.35, .05, '#1a2226', M.pane); { // sliding window: frame, two leaves, and the bars nearly every flat has
      const W0 = sp * .58, fr = detail.year > 1985 ? '#b9bcbe' : '#5d4a36', fm = detail.year > 1985 ? M.metal : M.wood; for (const s of [-1, 1]) k.box(x + s * W0 / 2, y + .83, .05, .05, 1.39, .07, fr, fm); for (const h of [.83, 2.17]) k.box(x, y + h, .05, W0 + .05, .05, .07, fr, fm); k.box(x + .02, y + .86, .05, .045, 1.32, .05, fr, fm); if ((i * 7 + j * 3) % 5) k.box(x - W0 * .24, y + .88, .025, W0 * .4, 1.28, .012, pick(R, ['#d8d0bc', '#b9a58a', '#8fa3a8', '#c9b7a0', '#a86a5a']), M.cloth); k.box(x, y + .78, .12, W0 + .2, .06, .2, slab, M.plain); for (let q = 0; q <= 7; q++) k.rod([x - W0 / 2 + q * W0 / 7, y + .86, .15], [x - W0 / 2 + q * W0 / 7, y + 2.2, .15], .008, iron, M.metal); for (const h of [1.1, 1.5, 1.95]) k.rod([x - W0 / 2, y + h, .15], [x + W0 / 2, y + h, .15], .009, iron, M.metal); }
    k.box(x, y + 2.3, .28, sp * .74, .08, .6, c, M.plain);
    if ((j + i) % 2 === 0) {
      k.box(x, y - .05, .6, sp * .82, .12, 1.25, slab, M.plain); k.box(x, y + 1.0, 1.18, sp * .82, .05, .05, iron, M.metal);
      for (let q = 0; q < 9; q++) k.rod([x - sp * .4 + q * sp * .1, y + .05, 1.18], [x - sp * .4 + q * sp * .1, y + 1.0, 1.18], .012, iron, M.metal);
      if (R() < .6) { let q = x - sp * .36; while (q < x + sp * .3) { const W1 = .28 + R() * .5, c1 = pick(R, ['#a34a3e', '#ded9cc', '#4a6f82', '#c49a4c', '#6b5676', '#d6d2c6', '#7f8f76', '#b98a8a', '#54606c']); if (q + W1 > x + sp * .4) break; drape(k, q + W1 / 2, y + 1.045, 1.215, W1, .4 + R() * .5, c1, R); q += W1 + .03 + R() * .3; } }
      if (R() < .6) for (let q = 0, m = 1 + Math.floor(R() * 3); q < m; q++) grown(k, x + sp * (.33 - q * .13), y + .05, 1.0 - R() * .08, .1 + R() * .045, R);
    } else {
      if (o.ac && R() < .7) { k.box(x + sp * .22, y + .25, .28, .8, .55, .32, '#e2e2de', M.metal); k.add('cyl', x + sp * .22, y + .52, .45, .2, .02, .2, '#55595b', M.metal, 1.57); }
    }
  }
  const t = y0 + f * H; k.box(0, t, .05, w, .85, .14, c, M.plain); for (const s of [-1, 1]) k.box(s * (w / 2 - .07), t, -d / 2, .14, .85, d, c, M.plain);
  if (o.tank !== 0) { k.post(w * .25, t, -d * .5, .75, 1.35, '#17191a', M.plain, 'cyl'); k.add('dome', w * .25, t + 1.35, -d * .5, .75, .3, .75, '#17191a', M.plain); }
  if (o.dish) { k.rod([-w * .3, t, -1], [-w * .3, t + 1.5, -1], .03, '#777', M.metal); k.add('dome', -w * .3, t + 1.5, -.9, .55, .2, .55, '#c9cdd0', M.metal, 2.1); }
  if (o.solar) for (let i = 0; i < 3; i++) k.add('box', -w * .25 + i * 1.3, t + .8, -d * .45, 1.15, .05, 1.9, '#14233c', M.glass, .4);
  if (o.sign && o.S) o.S.put(k, 0, y0 + 3.15, 1.6, Math.min(w * .85, 6), .85, o.sign);
  if (o.big && o.S) { o.S.put(k, 0, t + 2.6, .1, Math.min(w, 7), 3.4, o.big); for (const s of [-1, 1]) k.rod([s * w * .35, t, 0], [s * w * .35, t + 4, 0], .05, '#666', M.metal); }
}
