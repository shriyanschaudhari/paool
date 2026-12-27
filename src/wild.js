// Animals, birds and small flying things. The nearer to our own day, the fewer of them are left.
import * as THREE from 'three';
import { Kit, M, shared } from './kit.js';
import { creature, SPECIES } from './beasts.js';
import { bird } from './fowl.js';
import { Actors, VEHICLES, COATS, make } from './actors.js';
import { birds, grass } from './fx.js';
import { rng, hash, clamp } from './geo.js';

const four = (...n) => (k) => creature(k, SPECIES[n[make.coat % n.length]], make.q), two = (...n) => (k) => bird(k, n[make.coat % n.length], make.q);
Object.assign(COATS, { pigeon: 5, sparrow: 2, hen: 3 });
export const ANIMALS = {
  chital: four('chital'), stag: four('stag'), blackbuck: four('blackbuck'), doe: four('doe'), nilgai: four('nilgai'), gaur: four('gaur'), tiger: four('tiger'), leopard: four('leopard'), wolf: four('wolf'), cat: four('tabby'), langur: four('langur'),
  pigeon: two('pigeon', 'pigeon', 'darkPigeon', 'pigeon', 'whitePigeon'), crow: two('crow'), sparrow: two('sparrow', 'henSparrow'), myna: two('myna'), hen: two('hen', 'blackHen', 'whiteHen'), rooster: two('rooster'), egret: two('egret'), peahen: two('peahen'), peafowl: two('peafowl'),
  shekru: (k) => { k.add('ball', 0, .1, 0, .06, .065, .15, '#7a3420', M.skin, .2); k.add('ball', 0, .17, .15, .045, .045, .06, '#a85a3a', M.skin); k.add('ball', 0, .07, .02, .045, .04, .12, '#e6d0a8', M.skin); for (const s of [-1, 1]) { k.ball(s * .03, .215, .13, .014, '#7a3420', M.skin); k.ball(s * .025, .18, .195, .006, '#0b0806', M.gloss); k.rod([s * .04, .07, .09], [s * .05, 0, .13], .014, '#e6d0a8', M.skin); k.rod([s * .04, .07, -.08], [s * .06, 0, -.05], .02, '#7a3420', M.skin); } for (let i = 0; i < 7; i++) k.add('ball', 0, .12 + i * .012 - (i > 4 ? (i - 4) * .04 : 0), -.17 - i * .055, .045, .04, .05, i > 4 ? '#e6d0a8' : '#5a2416', M.skin); },
};
Object.assign(VEHICLES, ANIMALS);

// what lives near you in each age: [animal, how many, nearest, farthest, speed]
const LIFE = {
  stone: [['chital', 9, 16, 60, .5], ['stag', 2, 20, 60, .5], ['blackbuck', 3, 34, 90, .6], ['doe', 8, 34, 90, .6], ['nilgai', 4, 40, 110, .5], ['gaur', 3, 55, 120, .4], ['tiger', 1, 70, 120, .7], ['langur', 6, 10, 40, .4], ['peafowl', 2, 10, 36, .3], ['peahen', 3, 10, 36, .3], ['elephantWild', 3, 60, 130, .5], ['egret', 7, 10, 60, .2]],
  village: [['cow', 3, 8, 50, .3], ['buffalo', 2, 14, 50, .3], ['cowLie', 2, 9, 40, 0], ['goat', 5, 6, 40, .4], ['dog', 2, 5, 30, .6], ['hen', 5, 4, 24, .25], ['rooster', 1, 5, 24, .25], ['langur', 4, 14, 44, .4], ['peafowl', 1, 20, 50, .3], ['peahen', 2, 20, 50, .3], ['doe', 5, 80, 130, .6], ['myna', 6, 4, 20, .2], ['egret', 4, 12, 50, .2]],
  jijabai: [['cow', 2, 8, 50, .3], ['buffalo', 2, 14, 50, .3], ['cowLie', 1, 9, 40, 0], ['goat', 6, 6, 40, .4], ['dog', 3, 5, 30, .6], ['hen', 6, 4, 24, .25], ['rooster', 1, 5, 24, .25], ['wolf', 2, 90, 130, .8], ['langur', 3, 20, 50, .4], ['peafowl', 1, 24, 60, .3], ['myna', 6, 4, 20, .2], ['crow', 5, 4, 24, .2]],
  peshwa: [['cow', 2, 8, 50, .3], ['buffalo', 1, 14, 50, .3], ['camel', 2, 18, 60, .35], ['dogLie', 2, 6, 30, 0], ['goat', 4, 6, 40, .4], ['dog', 3, 5, 30, .6], ['hen', 4, 5, 24, .25], ['cat', 2, 5, 24, .4], ['sparrow', 9, 3, 14, .2], ['pigeon', 12, 6, 26, .2], ['crow', 5, 4, 24, .2]],
  poona: [['cow', 2, 8, 50, .3], ['buffalo', 1, 14, 50, .3], ['cowLie', 1, 9, 40, 0], ['dogLie', 2, 6, 30, 0], ['goat', 3, 6, 40, .4], ['dog', 3, 5, 30, .6], ['hen', 3, 5, 24, .25], ['cat', 2, 5, 24, .4], ['sparrow', 10, 3, 14, .2], ['pigeon', 12, 6, 26, .2], ['crow', 6, 4, 24, .2]],
  corporation: [['cow', 2, 8, 50, .3], ['buffalo', 1, 14, 50, .3], ['dogLie', 2, 6, 30, 0], ['goat', 2, 8, 40, .4], ['dog', 3, 5, 30, .6], ['cat', 2, 5, 24, .4], ['sparrow', 9, 3, 14, .2], ['pigeon', 12, 6, 26, .2], ['crow', 6, 4, 24, .2]],
  nineties: [['cow', 1, 8, 50, .3], ['cowLie', 1, 9, 40, 0], ['dogLie', 2, 6, 30, 0], ['dog', 4, 5, 30, .6], ['cat', 1, 5, 24, .4], ['sparrow', 4, 3, 14, .2], ['pigeon', 16, 6, 26, .2], ['crow', 7, 4, 24, .2]],
  today: [['dog', 4, 5, 30, .6], ['dogLie', 3, 5, 30, 0], ['cat', 2, 5, 24, .4], ['pigeon', 24, 6, 26, .2], ['crow', 7, 4, 24, .2]],
};
LIFE.punaka = LIFE.village; LIFE.panshet = [['dog', 2, 6, 30, .7], ['crow', 6, 4, 24, .2]];
const SKY = {
  stone: [['vulture', 5, 80, 60], ['kite', 3, 50, 34], ['egret', 12, 36, 12], ['parakeet', 14, 24, 12]], village: [['vulture', 4, 80, 56], ['kite', 4, 50, 32], ['parakeet', 14, 24, 12], ['egret', 8, 40, 13], ['crow', 8, 26, 12]], jijabai: [['vulture', 5, 80, 56], ['kite', 5, 50, 32], ['parakeet', 10, 24, 12], ['crow', 9, 26, 12]],
  peshwa: [['kite', 6, 50, 34], ['vulture', 3, 90, 60], ['pigeon', 26, 28, 18], ['parakeet', 10, 24, 14], ['crow', 9, 26, 13]], poona: [['kite', 6, 50, 34], ['vulture', 2, 90, 60], ['pigeon', 26, 28, 18], ['parakeet', 8, 24, 14], ['crow', 11, 26, 13]],
  corporation: [['kite', 6, 50, 34], ['pigeon', 26, 28, 18], ['parakeet', 8, 24, 14], ['crow', 12, 26, 13]], nineties: [['kite', 8, 50, 36], ['pigeon', 32, 28, 20], ['crow', 14, 26, 14]], today: [['kite', 9, 50, 38], ['pigeon', 40, 28, 22], ['crow', 14, 26, 15], ['parakeet', 6, 24, 16]],
};
SKY.punaka = SKY.village; SKY.panshet = [['kite', 3, 50, 34], ['crow', 12, 26, 13]];

// butterflies by day (one in three is the Blue Mormon, the state butterfly), fireflies by night
export function flutter(n = 26) {
  // each wing is one flat card; the outline, veins and markings are worked out in the shader
  const p = [], a = [], w = [], c = [], R = rng(11), SIZE = [.068, .034, .038];
  for (let i = 0; i < n; i++) { const kind = i % 3, z = SIZE[kind] * (.88 + R() * .24), A = [R() * 40, R() * 1.6 + .4, R() * 40, R() * 50]; for (const s of [-1, 1]) for (const [x, y] of [[0, -1], [1, -1], [1, 1], [0, -1], [1, 1], [0, 1]]) { p.push(s * x * z, 0, y * z); w.push(s * x); a.push(...A); c.push(x, y, kind); } }
  const g = new THREE.BufferGeometry(); for (const [k, d, s] of [['position', p, 3], ['w', w, 1], ['a', a, 4], ['c', c, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(d, s));
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uT: shared.uT, uN: shared.uNight, uC: { value: new THREE.Vector3() }, uF: { value: 1 } }, vertexShader: `attribute float w;attribute vec4 a;attribute vec3 c;uniform float uT,uN,uF;uniform vec3 uC;varying vec3 q;varying float vL;
void main(){float t=uT*.5+a.w,fl=smoothstep(-.35,-.1,sin(uT*.8+a.w)),f=sin(uT*24.+a.w*9.)*fl;vec3 o=vec3(a.x+4.*sin(t*.7)+sin(t*2.3),a.y+.35*sin(t*3.1)+.12*sin(uT*9.+a.w),a.z+4.*cos(t*.6)+cos(t*2.));vec2 v=mod(o.xz-uC.xz,40.)-20.;float h=t*.7+sin(t),an=.25+.95*f,L=abs(position.x);vec3 p=position;p.x=sign(w)*L*cos(an);p.y=L*sin(an);p.xz=mat2(cos(h),-sin(h),sin(h),cos(h))*p.xz;p*=uF*(1.-step(.35,uN))*smoothstep(1.6,3.,length(v));q=c;vL=.72+.28*cos(an)+.12*w*sin(an);gl_Position=projectionMatrix*viewMatrix*vec4(p+vec3(uC.x+v.x,uC.y+o.y,uC.z+v.y),1.);}`, fragmentShader: `varying vec3 q;varying float vL;
float el(vec2 p,vec2 c,float an,vec2 r){p-=c;p=mat2(cos(an),-sin(an),sin(an),cos(an))*p;return length(p/r);}
void main(){vec2 p=q.xy;float k=q.z,fw=el(p,vec2(.47,.4),.68,vec2(.62,.33)),an=atan(p.y+.34,p.x-.36),hw=el(p,vec2(.34,-.36),-.5,vec2(.43,.4))*(1.+.035*sin(an*11.));float body=el(p,vec2(0.,-.02),0.,vec2(.055,.42));if(fw>1.&&hw>1.&&body>1.)discard;
float d=length(p-vec2(.03,.05)),vein=smoothstep(.86,1.,abs(sin(atan(p.y-.05,p.x+.02)*13.)));vec3 c;bool F=fw<=1.;
if(k<.5){c=vec3(.012,.013,.02);if(F)c=mix(c,vec3(.16,.2,.27),(1.-vein)*smoothstep(.45,.75,d)*(1.-smoothstep(.8,.97,fw))*.6);else{float b=smoothstep(.2,.36,d)*(1.-smoothstep(.72,.8,hw));c=mix(c,vec3(.2,.42,.78),b*(1.-.35*vein));float sp=length(vec2(fract(an*2.4)-.5,(hw-.68)*3.2));c=mix(c,vec3(.012,.013,.02),(1.-smoothstep(.2,.27,sp))*step(.5,hw));}}
else if(k<1.5){c=mix(vec3(.86,.84,.5),vec3(.8,.82,.68),smoothstep(.2,.8,d));if(F)c=mix(c,vec3(.05),smoothstep(.93,.98,fw)*step(.35,p.x));c*=1.-.12*vein;}
else{c=vec3(.72,.25,.04)*(1.-.18*vein);if(F){float tip=smoothstep(.62,.7,p.x*.8+p.y*.45);c=mix(c,vec3(.02),tip);c=mix(c,vec3(.85),tip*(1.-smoothstep(.035,.055,abs(p.x*.8+p.y*.45-.8))));}c=mix(c,vec3(.02),smoothstep(.9,.95,F?fw:hw));}
if(body<1.)c=vec3(.03,.025,.022);gl_FragColor=vec4(c*vL,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` }));
  const N = 90, fp = [], fa = []; for (let i = 0; i < N; i++) { fp.push(R() * 60, R() * 2.6 + .3, R() * 60); fa.push(R() * 40); } const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3)); fg.setAttribute('a', new THREE.Float32BufferAttribute(fa, 1));
  const f = new THREE.Points(fg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: shared.uT, uN: shared.uNight, uC: m.material.uniforms.uC, uF: { value: 1 } }, vertexShader: 'attribute float a;uniform float uT,uN,uF;uniform vec3 uC;varying float g;void main(){vec3 o=position+vec3(sin(uT*.3+a)*2.,sin(uT*.5+a*2.)*.4,cos(uT*.27+a)*2.);vec2 v=mod(o.xz-uC.xz,60.)-30.;vec4 m=viewMatrix*vec4(uC.x+v.x,uC.y+o.y,uC.z+v.y,1.);g=pow(max(0.,sin(uT*1.6+a*3.)),6.)*smoothstep(.4,.8,uN)*uF;gl_Position=projectionMatrix*m;gl_PointSize=min(14.,60./-m.z);}', fragmentShader: 'varying float g;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(.75,1.,.25)*exp(-d*d*5.)*g*(1.-smoothstep(.8,1.,d)),1.);}' }));
  const o = new THREE.Group(); o.add(m, f); m.frustumCulled = f.frustumCulled = false; o.at = (x, y, z, day = 1, night = 1) => { m.material.uniforms.uC.value.set(x, y, z); m.material.uniforms.uF.value = day; f.material.uniforms.uF.value = night; }; return o;
}

export class Wild {
  constructor(geo, city, era, q) {
    Object.assign(this, { geo, city, era, group: new THREE.Group(), at: [1e9, 1e9], R: rng(era.year + 9e5) }); this.lawn = new Meadow(geo, city, era, q); this.group.add(this.lawn.mesh); const share = Math.min(1, .35 + q.people * .75);
    this.herd = new Actors(geo); this.list = []; for (const [key, n, a, b, v] of LIFE[era.id] || []) { this.herd.kind(key, (k) => VEHICLES[key](k, {})); for (let i = 0; i < Math.max(1, Math.round(n * share)); i++) this.list.push(this.herd.put(key, { x: 0, z: 0, near: a, far: b, speed: v * (.7 + this.R() * .6), scale: .88 + this.R() * .24, path: { pts: [[0, 0], [0, 1]] } })); }
    this.herd.build(!!q.shadow); this.group.add(this.herd.group); this.sky = birds(SKY[era.id] || []); this.group.add(this.sky); this.tiny = flutter(era.year > 1980 ? 6 : 26); this.group.add(this.tiny);
    if (/stone|village|punaka|jijabai/.test(era.id)) { this.herd2 = new Actors(geo); this.herd2.kind('shekru', ANIMALS.shekru); this.sq = [0, 1, 2].map((i) => this.herd2.put('shekru', { x: 0, z: 0, i, y: 0 })); this.herd2.build(!!q.shadow); this.group.add(this.herd2.group); }
  }
  ok(x, z) { return !this.city.blocked(x, z) && this.geo.riverDist(x, z) > 60; }
  settle(me) { // give every animal somewhere to wander near the explorer
    const { R } = this; this.at = [me.x, me.z]; const lead = {};
    for (const a of this.list) { let x, z, n = 0, L = lead[a.kind]; do { if (L && n < 9 && !/dog|cat|cow|camel/.test(a.kind)) { const q = 1.5 + R() * 7; const w = R() * 6.28; x = L[0] + Math.cos(w) * q; z = L[1] + Math.sin(w) * q; } else { const w = n < 14 ? me.yaw + Math.PI + (R() - .5) * 2.6 : R() * 6.28, q = a.near + R() * (a.far - a.near); x = me.x + Math.sin(w) * q; z = me.z + Math.cos(w) * q; } } while (!this.ok(x, z) && ++n < 40); lead[a.kind] ||= [x, z];
      const pts = [[x, z]]; for (let i = 0; i < 4; i++) { const w = R() * 6.28, q = (1.5 + R() * 6) * (a.speed > .4 ? 1.6 : 1), X = pts.at(-1)[0] + Math.cos(w) * q, Z = pts.at(-1)[1] + Math.sin(w) * q; if (this.ok(X, Z) && this.ok((X + pts.at(-1)[0]) / 2, (Z + pts.at(-1)[1]) / 2)) pts.push([X, Z]); } if (pts.length < 2) pts.push([x + .4, z + .4]);
      a.path.pts = pts; a.len = [0]; for (let i = 1; i < pts.length; i++) a.len.push(a.len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); a.s = R() * a.len.at(-1); a.rest = R() * 6; a.v0 = a.speed; }
    if (this.sq) { const T = (this.city.trees.items || []).map((t) => [Math.hypot(t.x - me.x, t.z - me.z), t]).filter((t) => t[0] > 4).sort((a, b) => a[0] - b[0]); for (const s of this.sq) { const t = T[s.i]?.[1]; if (t) Object.assign(s, { x: t.x + .1, z: t.z, y: 2.6 * (t.s || 1), face: R() * 6, ry: 0 }); } }
  }
  update(dt, me, dist) {
    this.group.visible = dist < 260; if (!this.group.visible) return; this.lawn.update(me, dist); if (Math.hypot(me.x - this.at[0], me.z - this.at[1]) > 110) this.settle(me);
    for (const a of this.list) { a.rest -= dt; if (a.rest < 0) { a.still = !a.still; a.rest = a.still ? 2 + Math.random() * 9 : 3 + Math.random() * 7; } const d = Math.hypot(a.x - me.x, a.z - me.z), shy = !/dog|cow|buffalo|cat|camel/.test(a.kind) && dist < 6 && d < (a.near > 15 ? 14 : /pigeon|crow|sparrow|myna|egret/.test(a.kind) ? 4.4 : 3); a.speed = shy ? a.v0 * 5 + 1.4 : a.still ? 0 : a.v0; if (/pigeon|crow|sparrow|myna|egret|peacock/.test(a.kind)) { const roost = shared.uNight.value > .6; if (!!a.roost !== roost && d > 12) { a.roost = roost; a.y = roost ? -40 : 0; } } } this.sky.visible = shared.uNight.value < .6; /* day birds have gone to roost */
    this.herd.update(dt, { x: 1e6, z: 1e6 }, null, me); this.herd2?.update(dt, { x: 1e6, z: 1e6 }, null, me); const y = this.geo.height(me.x, me.z); this.sky.material.uniforms.uC.value.set(me.x, y, me.z); this.tiny.at(me.x, y, me.z, this.era.storm > .12 ? 0 : 1, this.era.wet > .35 ? 1 : .3);
  }
  dispose() { this.lawn.dispose(); this.herd.dispose(); this.herd2?.dispose(); this.group.traverse((o) => o.geometry?.dispose()); }
}

// grass that grows ahead of you wherever nobody treads
export class Meadow {
  constructor(geo, city, era, q) { Object.assign(this, { geo, city, era }); const wild = /stone/.test(era.id), n = this.n = Math.round((wild ? 11000 : era.year < 1000 ? 3600 : era.year < 1700 ? 2400 : 1300) * Math.min(1, q.people)); this.r = wild ? 46 : 38; this.mesh = grass(Math.ceil(n / 2.4) + 2, 1, wild ? .86 : era.wet, () => 0, null, undefined, wild ? 9 : 5, wild ? 1.5 : .6); this.mesh.count = 0; this.n = Math.min(n, this.mesh.instanceMatrix.count); this.at = [1e9, 1e9]; this.X = new THREE.Matrix4(); this.group = this.mesh; }
  update(me, dist) { this.mesh.visible = dist < 60; if (!this.mesh.visible || Math.hypot(me.x - this.at[0], me.z - this.at[1]) < 7) return; this.at = [me.x, me.z]; const { city, geo, r, era } = this, step = Math.sqrt(4 * r * r / this.n), i0 = Math.floor((me.x - r) / step), j0 = Math.floor((me.z - r) / step), m = Math.ceil(2 * r / step), lanes = city.lanes.filter((l) => l.pts.some((p, i) => i && Math.min(p[0], l.pts[i - 1][0]) - r - 20 < me.x && Math.max(p[0], l.pts[i - 1][0]) + r + 20 > me.x && Math.min(p[1], l.pts[i - 1][1]) - r - 20 < me.z && Math.max(p[1], l.pts[i - 1][1]) + r + 20 > me.z)); let c = 0;
    const q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), S = new THREE.Vector3(); for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { if (c >= this.n) break; const a = hash(i0 + i, j0 + j, 31), b = hash(i0 + i, j0 + j, 32), x = (i0 + i + (a - .5) * 2.6) * step, z = (j0 + j + (b - .5) * 2.6) * step, d = Math.hypot(x - me.x, z - me.z); if (d > r || d < .9) continue; const pat = Math.sin(x * .21 + 1.7 * Math.sin(z * .13)) + Math.sin(z * .27 + 2.1 * Math.sin(x * .11)); if (pat < (era.id === 'stone' ? -1.1 : era.year < 1000 ? -.1 : .35)) continue; let ok = true; for (const l of lanes) for (let k = 1; ok && k < l.pts.length; k++) { const [ax, az] = l.pts[k - 1], [bx, bz] = l.pts[k], vx = bx - ax, vz = bz - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz), 0, 1); if (Math.hypot(x - ax - vx * t, z - az - vz * t) < l.w / 2 + (era.year > 1700 ? 1.6 : .4)) ok = false; } if (!ok || city.blocked(x, z) || city.lawn(x, z)) continue; this.X.compose(P.set(x, geo.height(x, z) - .03, z), q.setFromAxisAngle(Y, a * 6.28), S.setScalar((.35 + hash(i0 + i, j0 + j, 33) * .75 + Math.max(0, pat) * .28) * Math.min(1, (r - d) / 8) * (era.id === 'stone' ? .95 : .8))); this.mesh.setMatrixAt(c++, this.X); } this.mesh.count = c; this.mesh.instanceMatrix.needsUpdate = true; }
  dispose() { this.mesh.geometry.dispose(); this.mesh.dispose(); }
}
