// Sun, moon, cloud, rain and the colour of the air, all from the hour and the season.
import * as THREE from 'three';
import { NOISE, shared } from './kit.js';
import { env } from './terrain.js';
import { clamp, lerp, smooth } from './geo.js';
const C = (c) => new THREE.Color(c), mix = (a, b, t) => a.clone().lerp(b, t);
const DAY = { top: C('#1f66b0'), low: C('#bcd3df'), sun: C('#fff1d8'), amb: C('#a9bccb') }, DUSK = { top: C('#4c6a9c'), low: C('#efc193'), sun: C('#ffc88c'), amb: C('#98a0b2') }, NIGHT = { top: C('#05080e'), low: C('#141c2a'), sun: C('#8ea8d8'), amb: C('#33425f') }, RAIN = { top: C('#6f7f88'), low: C('#a9b3b2'), sun: C('#c9cfcc'), amb: C('#98a5a8') };
// Photographed skies (Poly Haven, CC0): the upper half of each, with where its sun stands and the colour of its horizon and of its light.
const PHOTO = {
  fair: { el: 47.9, az: .5952, hor: [.45, .484, .587], amb: [.362, .43, .634], big: 1 }, dry: { el: 40.1, az: .6002, hor: [.626, .692, .754], amb: [.331, .441, .618] },
  green: { el: 43, az: .6004, hor: [.411, .442, .398], amb: [.402, .442, .439], big: 1 }, rain: { el: 60.6, az: .4772, hor: [.261, .246, .231], amb: [.427, .421, .42], big: 1 }, low: { el: 6.1, az: .6001, hor: [.857, .71, .513], amb: [.376, .439, .53], big: 1 },
};
const blank = new THREE.DataTexture(new Uint8Array([120, 135, 150, 255]), 1, 1); blank.needsUpdate = true;
export class Sky {
  constructor(scene, q) {
    this.u = { uTop: { value: C('#000') }, uLow: { value: C('#000') }, uSun: env.uSun, uSunC: { value: C('#fff') }, uT: shared.uT, uNight: shared.uNight, uCloud: env.uCloud, uDist: env.uDist, tA: { value: blank }, tB: { value: blank }, uA: { value: new THREE.Vector4(1, .5, 1, 0) }, uB: { value: new THREE.Vector4(1, .5, 1, 0) }, uMix: { value: 0 }, uDay: { value: 1 }, uEnv: { value: 0 }, uGround: { value: C('#555') } };
    this.res = q.tex ? 8 : q.seg ? 4 : 2; this.pics = {}; this.dome = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: this.u,
      vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position.z=0.;}',
      fragmentShader: `uniform vec3 uTop,uLow,uSun,uSunC,uGround;uniform float uT,uNight,uCloud,uDist,uMix,uDay,uEnv;uniform sampler2D tA,tB;uniform vec4 uA,uB;varying vec3 d;${NOISE}
vec3 pic(sampler2D t,vec4 k,vec3 n,vec2 w){float el=asin(clamp(n.y,0.,1.))/1.5707963;vec2 u=vec2(k.y+(atan(n.z,n.x)-atan(uSun.z,uSun.x))/6.2831853+sin(uT*.011)*.012,1.-pow(max(el,1e-4),k.x))+w;u.x=fract(u.x);u.y=min(u.y,.996);vec3 c=textureLod(t,u,0.).rgb;return c*c*4.;}
float heap(vec2 p){vec2 w=vec2(uT*.006,uT*.002);return fbm(p*1.1+w)*.9+.34*fbm(p*3.3+w*2.)+.12*fbm(p*9.-w);}
void main(){vec3 n=normalize(d);float h=max(n.y,0.);float s=max(dot(n,uSun),0.);vec3 c=mix(uLow,uTop,pow(h,.5));float cl=0.;
if(uNight<.995){vec2 q=n.xz/(h+.25);vec2 w=(vec2(vn(q*2.6+uT*.012),vn(q*2.6+9.-uT*.01))-.5)*vec2(.0035,.005)*smoothstep(.03,.2,h);
vec3 p=pic(tA,uA,n,w);if(uMix>.004)p=mix(p,pic(tB,uB,n,w),uMix);p*=mix(vec3(1.),vec3(.74,1.03,.98),clamp((p.b-p.r)/max(p.b,.01)*1.7,0.,1.));p*=uDay*1.22;p=mix(p,uLow,exp(-h*26.)*.75);p+=uSunC*pow(s,5000.)*14.*(1.-uCloud*.9);c=mix(p,c,uNight);}
if(uNight>.01){vec2 q=n.xz/(h+.16)*1.25;float e0=.76-uCloud*.44;cl=smoothstep(e0,e0+.2,heap(q))*smoothstep(.02,.17,h);c=mix(c,mix(uLow,uTop,.35)*.9,cl*.8*uNight);}
vec2 gg=n.xz/(abs(n.y)+.3)*210.,g=floor(gg);float st=step(.988,h21(g))*(.25+1.3*pow(h21(g+3.),5.))*smoothstep(.24,.04,length(fract(gg)-.5))*(.6+.4*sin(uT*2.+h21(g+9.)*50.));c+=st*uNight*(1.-cl)*smoothstep(.02,.2,h);
c=mix(c,uGround,smoothstep(0.,-.06,n.y));c=mix(c,vec3(.86,.80,.68),smoothstep(300e3,1500e3,uDist));/* as a light, the sky is tempered by all that sunlit walls and earth throw back into the shade, as the eye and a camera see it */ c=mix(c,dot(c,vec3(.25,.6,.15))*vec3(1.05,1.,.93),uEnv*(1.-uNight)*.62);gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` })); this.dome.frustumCulled = false; this.dome.renderOrder = -10; scene.add(this.dome);
    this.sun = new THREE.DirectionalLight('#fff', 3); this.hemi = new THREE.HemisphereLight('#fff', '#8a7355', 1.6); scene.add(this.sun, this.sun.target, this.hemi);
    if (q.shadow) { this.sun.castShadow = true; this.sun.shadow.mapSize.set(q.shadow, q.shadow); this.sun.shadow.bias = -.0005; this.sun.shadow.normalBias = .05; }
    scene.fog = new THREE.FogExp2('#ccd', 1e-4); this.scene = scene;
    const n = 5000, p = new Float32Array(n * 6), k = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const x = Math.random(), y = Math.random(), z = Math.random(); p.set([x, y, z, x, y, z], i * 6); k[i * 2 + 1] = 1; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('k', new THREE.BufferAttribute(k, 1));
    this.rain = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: shared.uT, uC: { value: new THREE.Vector3() }, uA: { value: 0 } }, vertexShader: 'attribute float k;uniform float uT;uniform vec3 uC;void main(){vec3 s=vec3(44.,24.,44.);vec3 p=position*s;p.y-=uT*19.;p.x-=uT*2.;p=mod(p-uC,s)-s*.5+uC;p.y+=k*.6;p.x+=k*.06;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}', fragmentShader: 'uniform float uA;void main(){gl_FragColor=vec4(.56,.65,.7,uA);}' })); this.rain.frustumCulled = false; scene.add(this.rain);
  }
  // the sky as a light source, so shade is cooler, and wet or polished things reflect it
  // what the light was last taken from, and what it should be: they part when a sky picture arrives late or a jump ends in an age whose clock stands still
  get now() { const u = this.u; return this.key + [u.tA.value?.id, u.tB.value?.id]; }
  reflect(R) { this.took = this.now; this.pm ||= new THREE.PMREMGenerator(R); this.es ||= new THREE.Scene().add(new THREE.Mesh(this.dome.geometry, this.dome.material)); const o = this.env; this.u.uEnv.value = 1; this.env = this.pm.fromScene(this.es, .02); this.u.uEnv.value = 0; this.scene.environment = this.env.texture; this.scene.environmentIntensity = 1.25; o?.dispose(); }
  pic(k) { const P = PHOTO[k]; return (this.pics[k] ||= (async () => { const r = this.res === 8 && !P.big ? 4 : this.res, b = await createImageBitmap(await (await fetch(`assets/sky/${k}-${r}.webp`)).blob(), { colorSpaceConversion: 'none' }), t = new THREE.Texture(b); t.flipY = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true; return (this.pics[k].t = t); })()); }
  use(slot, k, up) { const P = PHOTO[k], u = this.u, el = Math.asin(clamp(up, .02, .98)) / (Math.PI / 2); u['u' + slot].value.set(clamp(Math.log(P.el / 90) / Math.log(el), .45, 2.4), P.az, 1, 0); if (this['k' + slot] === k) return; this['k' + slot] = k; const put = (t) => { if (this['k' + slot] === k) { u['t' + slot].value = t; this.late?.(); } }, p = this.pic(k); if (p.t) put(p.t); else p.then(put); }
  // hour 0–24, wet 0–1 (how green), storm 0–1 (how much rain falls now)
  set(hour, wet, storm, cam, tgt, dist) {
    this.key = [Math.round(hour * 8), Math.round(wet * 20), Math.round(storm * 20)].join() + ',';
    const a = (hour - 6) / 12 * Math.PI, up = Math.sin(a), day = smooth(-.08, .28, up), dusk = Math.exp(-Math.pow((up - .06) / .17, 2)), night = 1 - smooth(-.14, .12, up);
    const teal = (c) => { const k = clamp((c.b - c.r) / Math.max(c.b, .01) * 1.7, 0, 1); c.r *= lerp(1, .74, k); c.g *= lerp(1, 1.03, k); c.b *= lerp(1, .98, k); return c.multiplyScalar(1.22); }, f = (k) => mix(mix(mix(NIGHT[k], DAY[k], day), DUSK[k], dusk * .8), RAIN[k], storm * .75 * (1 - night)), m = up < -.05;
    env.uSun.value.set(Math.cos(m ? a + Math.PI : a), Math.max(.14, m ? -up : up), .42).normalize(); shared.uNight.value = clamp(night + storm * .12, 0, 1);
    env.uCloud.value = lerp(.25 + wet * .3, 1, storm); env.uWet.value = wet; const y = env.uSun.value.y, rain = smooth(.12, .55, storm), low = (1 - smooth(.16, .46, y)) * (1 - rain), base = wet > .72 ? 'green' : wet > .22 ? 'fair' : 'dry', second = rain > .01 ? 'rain' : 'low', m2 = Math.max(rain, low);
    this.use('A', base, y); this.use('B', second, y); this.u.uMix.value = m2; const B = this.u.uDay.value = lerp(.04, 1, day) * lerp(1, .72, dusk * (1 - rain)) * lerp(1, .8, storm), ph = (k) => C('#000').setRGB(...PHOTO[base][k].map((v, i) => lerp(v, PHOTO[second][k][i], m2) * B)), hor = mix(teal(ph('hor')), f('low'), shared.uNight.value), amb = mix(teal(ph('amb')), f('amb').multiplyScalar(.5), shared.uNight.value);
    amb.add(hor.clone().multiplyScalar(.55 * dusk * shared.uNight.value)); /* the glow after sunset still falls on the ground */
    this.u.uTop.value.copy(f('top')); this.u.uLow.value.copy(hor); this.u.uSunC.value.copy(f('sun'));
    const I = lerp(.2, 1, day) * (1 - storm * .82) * (1 - .25 * (1 - storm) * smooth(.6, 1, wet)); env.uSunC.value.copy(f('sun')).multiplyScalar(I * 2.05); env.uAmb.value.copy(amb).multiplyScalar(.92); env.uHaze.value.copy(hor);
    this.u.uGround.value.setRGB(.30, .235, .17).multiply(amb.clone().add(f('sun').multiplyScalar(I * 1.5 * Math.max(0, y))));
    env.uHazeD.value = 1 / Math.max(lerp(24000, 6000, storm), Math.min(4e7, dist * lerp(5, 14, smooth(3e3, 3e4, dist)))); this.scene.fog.color.copy(hor); this.scene.fog.density = env.uHazeD.value;
    this.sun.color.copy(f('sun')); this.sun.intensity = 5.6 * I; this.hemi.color.copy(f('amb')); this.hemi.intensity = lerp(2.2, 2.5, day) * (this.env ? .32 * shared.uNight.value : 1);
    const q = clamp(dist * 1.1 + 34, 34, 420); this.sun.target.position.copy(tgt); this.sun.position.copy(tgt).addScaledVector(env.uSun.value, 500); const s = this.sun.shadow.camera; if (Math.abs(s.right - q) > q * .08) { s.left = s.bottom = -q; s.right = s.top = q; s.near = 60; s.far = 1000; s.updateProjectionMatrix(); }
    this.sun.castShadow = this.sun.castShadow && true; this.dome.visible = true; this.rain.visible = storm > .02 && dist < 90; this.rain.material.uniforms.uA.value = storm * .42; this.rain.material.uniforms.uC.value.copy(cam);
  }
}
