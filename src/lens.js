// What happens between the world and the eye: shade gathers in corners, dust catches the sun, bright things glow,
// distance fades into haze. The scene is drawn once into a deep-colour picture, then these passes work on it.
import * as THREE from 'three';
import { NOISE, shared } from './kit.js';
import { env } from './terrain.js';
import { smooth } from './geo.js';

const VERT = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const DEPTH = `uniform sampler2D tD;uniform mat4 uInv;uniform vec2 uNF;
float raw(vec2 p){return texture2D(tD,p).x;}
float lin(float d){return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x));}
vec3 view(vec2 p,float d){vec4 q=uInv*vec4(p*2.-1.,d*2.-1.,1.);return q.xyz/q.w;}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}`;

// shade: how much of the sky each point can see, near and a little wider
const SHADE = `varying vec2 v;uniform vec2 uPx;uniform float uScale;${DEPTH}
void main(){float d=raw(v);vec3 P=view(v,d);if(d>=1.||-P.z>140.){gl_FragColor=vec4(1.,min(-P.z,4e4)*.002,0.,1.);return;}
vec3 a=view(v+vec2(uPx.x,0.),raw(v+vec2(uPx.x,0.)))-P,b=P-view(v-vec2(uPx.x,0.),raw(v-vec2(uPx.x,0.))),c=view(v+vec2(0.,uPx.y),raw(v+vec2(0.,uPx.y)))-P,e=P-view(v-vec2(0.,uPx.y),raw(v-vec2(0.,uPx.y)));
vec3 N=cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e);float nl=length(N);if(!(nl>1e-12)){gl_FragColor=vec4(1.,-P.z*.002,0.,1.);return;}N/=nl;
float R=clamp(1.-P.z*.03,1.,3.2),px=R*uScale/-P.z,t=ign(gl_FragCoord.xy)*6.2832,o=0.;px=min(px,.22);
for(int i=0;i<TAPS;i++){float f=(float(i)+.5)/float(TAPS),r=f*f*.96+.02,g=t+float(i)*2.39996;vec2 q=v+vec2(cos(g)*uPx.x/uPx.y,sin(g))*r*px;vec3 D=view(q,raw(q))-P;float l=dot(D,D);
o+=max(0.,dot(D,N)-.012+P.z*.0011)/(l+.02)*smoothstep(R*R,R*R*.15,l)*(.35+r);}
float s=1.-min(1.,o*4.4/float(TAPS)*R);s=mix(mix(.34,.12,smoothstep(2.,14.,-P.z)),1.,s);s=mix(s,1.,smoothstep(70.,140.,-P.z));gl_FragColor=vec4(s,-P.z*.002,0.,1.);}`;
const SOFT = `varying vec2 v;uniform sampler2D tA;uniform vec2 uDir;void main(){vec2 c=texture2D(tA,v).rg;float s=c.r,w=1.;for(int i=-3;i<=3;i++){if(i==0)continue;vec2 q=texture2D(tA,v+uDir*float(i)).rg;float k=exp(-abs(q.g-c.g)/(c.g*.05+.00005))*(1.-abs(float(i))*.2);s+=q.r*k;w+=k;}gl_FragColor=vec4(s/w,c.g,0.,1.);}`;

// shafts: walk along each line of sight and ask the sun's own shadow map whether that bit of dusty air is lit
const SHAFT = `varying vec2 v;uniform mat4 uCam,uSunM;uniform sampler2D tS;uniform vec3 uSunV;uniform float uT,uReach,uHas;${DEPTH}${NOISE}
#include <packing>
void main(){float d=raw(v);vec3 P=view(v,min(d,.99999)),r=normalize(P);float L=min(length(P),uReach),j=ign(gl_FragCoord.xy+fract(uT)*0.),st=L/float(STEPS),s=0.;vec3 eye=uCam[3].xyz,dir=mat3(uCam)*r;
for(int i=0;i<STEPS;i++){float t=(float(i)+j)*st;vec3 w=eye+dir*t;vec4 q=uSunM*vec4(w,1.);vec3 c=q.xyz/q.w;float lit=1.;if(uHas>.5&&c.x>0.&&c.x<1.&&c.y>0.&&c.y<1.&&c.z<1.)lit=step(c.z-.0012,unpackRGBAToDepth(texture2D(tS,c.xy)));
float dust=.55+.9*vn(w.xz*.22+vec2(uT*.07,w.y*.5))*vn(w.xy*.31-vec2(uT*.05,0.));s+=lit*dust;}
float g=.62,mu=dot(r,uSunV),ph=(1.-g*g)/pow(1.+g*g-2.*g*mu,1.5)*.16+.10;gl_FragColor=vec4(s*st*ph,length(P)*.002,0.,1.);}`;

const DOWN = `varying vec2 v;uniform sampler2D tA;uniform vec2 uPx;uniform float uCut;void main(){vec3 c=texture2D(tA,v).rgb*.5;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,mod(float(i),2.)<.5?-1.:1.);c+=texture2D(tA,v+o*uPx).rgb*.125;}c=min(c,vec3(30.));if(uCut>0.){float m=max(c.r,max(c.g,c.b));c*=smoothstep(uCut,uCut*2.4,m);}gl_FragColor=vec4(c,1.);}`;
const UP = `varying vec2 v;uniform sampler2D tA;uniform vec2 uPx;void main(){vec3 c=texture2D(tA,v).rgb*.25;for(int i=0;i<4;i++){float a=float(i)*1.5708;c+=texture2D(tA,v+vec2(cos(a),sin(a))*uPx).rgb*.125+texture2D(tA,v+vec2(cos(a+.7854),sin(a+.7854))*uPx*1.4).rgb*.0625;}gl_FragColor=vec4(c,1.);}`;

// the eye opens in shade and narrows in glare: one pixel that remembers how bright the view has been
const METER = `varying vec2 v;uniform sampler2D tC,tA,tD;uniform float uK;void main(){float s=0.,w=0.;for(int j=0;j<9;j++)for(int i=0;i<14;i++){vec2 p=(vec2(float(i),float(j))+.5)/vec2(14.,9.);vec3 c=texture2D(tC,p).rgb;float l=dot(c,vec3(.25,.65,.1));if(!(l<2e4))continue;vec2 q=p-vec2(.5,.45);float k=exp(-dot(q,q)*5.)*(texture2D(tD,p).x>=.9999999?.22:1.);s+=log(clamp(l,.004,6.))*k;w+=k;}float n=s/max(w,.001),o=texture2D(tA,vec2(.5)).r;gl_FragColor=vec4(uK>=1.?n:mix(o,n,uK),0.,0.,1.);}`;

const LAST = `varying vec2 v;uniform sampler2D tC,tA,tF,tB,tE;uniform vec2 uHalf;uniform vec3 uSunC,uAir,uSunV;uniform float uT,uNear,uNight,uShaft,uMist,uGlow;${DEPTH}
vec2 join(sampler2D t,float z){vec2 f=v/uHalf-.5,i=floor(f),k=f-i;float s=0.,w=0.,e=0.;for(int n=0;n<4;n++){vec2 o=vec2(mod(float(n),2.),floor(float(n)*.5));vec2 q=texture2D(t,(i+o+.5)*uHalf).rg;float b=(o.x<.5?1.-k.x:k.x)*(o.y<.5?1.-k.y:k.y)+.002,g=b/(abs(q.g-z)+z*.02+.0001);s+=q.r*g;w+=g;}return vec2(s/w,e);}
void main(){vec3 c=texture2D(tC,v).rgb;if(!(c.r+c.g+c.b<2e4)){c=vec3(0.);float w=0.;for(int i=0;i<8;i++){float a=float(i)*.785;vec3 q=texture2D(tC,v+vec2(cos(a),sin(a))*uHalf*(i<4?1.:2.)).rgb;if(q.r+q.g+q.b<2e4){c+=q;w+=1.;}}c/=max(w,1.);}float d=raw(v);vec3 P=view(v,d);float D=length(P),sky=step(.9999999,d);vec3 r=P/D;
#ifdef FULL
float a=mix(1.,join(tA,-P.z*.002).r,uNear*(1.-sky));vec3 al=clamp(c*1.4,0.,.85);c*=a*(1.+al*(1.-a)*.9);
#endif
float mu=max(0.,dot(r,uSunV)),far=1.-exp(-max(0.,D-9.)*uMist);far*=1.-sky*.86;vec3 air=mix(uAir,uSunC*.62+uAir*.45,pow(mu,6.)*.2);c=mix(c,air,min(far,.86)*uNear);
#ifdef FULL
c+=uSunC*join(tF,D*.002).r*uShaft*uNear;
#endif
c+=texture2D(tB,v).rgb*uGlow;c*=mix(1.,clamp(exp((KEY-texture2D(tE,vec2(.5)).r)*.58),.7,2.7),uNear*(1.-uNight*.8));
gl_FragColor=vec4(max(c,0.),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
vec3 g=max(gl_FragColor.rgb-.055*uNear,0.)/(1.-.055*uNear);float l=dot(g,vec3(.299,.587,.114));vec3 h=g*g*(3.-2.*g);g=mix(g,h,mix(.3,.62,uNear));g=mix(vec3(dot(g,vec3(.299,.587,.114))),g,1.22+.14*uNear);
g+=uNear*(1.-uNight)*(vec3(-.012,.002,.018)*(1.-smoothstep(0.,.45,l))+vec3(.022,.008,-.02)*smoothstep(.45,1.,l));
{float w=smoothstep(0.,.14,g.r-g.b),z=dot(g,vec3(.299,.587,.114));g=mix(g,z*vec3(.84,.97,1.18),uNight*uNear*.62*(1.-w)*(1.-smoothstep(.28,.6,z)));}
vec2 q=v-.5;g*=1.-dot(q,q)*.52*uNear;g+=(ign(gl_FragCoord.xy+floor(fract(uT*7.)*64.)*5.588)-.5)*.012;gl_FragColor=vec4(g,1.);}`;

export class Lens {
  constructor(R, q) {
    this.R = R; this.on = q.lens > 0; this.full = true; if (!this.on) return; const T = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }, P = { ...T, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };
    this.deep = new THREE.DepthTexture(4, 4, THREE.FloatType); this.main = new THREE.WebGLRenderTarget(4, 4, { ...T, depthBuffer: true, samples: q.lens > 1 ? 4 : 2 }); this.main.depthTexture = this.deep;
    this.a = new THREE.WebGLRenderTarget(4, 4, P); this.b = new THREE.WebGLRenderTarget(4, 4, P); this.f = new THREE.WebGLRenderTarget(4, 4, P); this.g = new THREE.WebGLRenderTarget(4, 4, P); this.mips = Array.from({ length: 6 }, () => new THREE.WebGLRenderTarget(4, 4, T));
    const D = this.D = { tD: { value: this.deep }, uInv: { value: new THREE.Matrix4() }, uNF: { value: new THREE.Vector2(.1, 1e4) } }, mk = (fragmentShader, uniforms, defines = {}, x = {}) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms, defines, depthTest: false, depthWrite: false, ...x }), px = () => ({ value: new THREE.Vector2() });
    this.shade = mk(SHADE, { ...D, uPx: px(), uScale: { value: 1 } }, { TAPS: [0, 9, 14, 20][q.lens] }); this.soft = mk(SOFT, { tA: { value: null }, uDir: px() });
    this.shaft = mk(SHAFT, { ...D, uCam: { value: new THREE.Matrix4() }, uSunM: { value: new THREE.Matrix4() }, tS: { value: null }, uHas: { value: 0 }, uSunV: { value: new THREE.Vector3() }, uT: shared.uT, uReach: { value: 60 } }, { STEPS: [0, 10, 16, 26][q.lens] });
    this.down = mk(DOWN, { tA: { value: null }, uPx: px(), uCut: { value: 0 } }); this.up = mk(UP, { tA: { value: null }, uPx: px() }, {}, { blending: THREE.AdditiveBlending, transparent: true });
    this.last = mk(LAST, { ...D, tC: { value: this.main.texture }, tA: { value: this.a.texture }, tF: { value: this.f.texture }, tB: { value: this.mips[0].texture }, tE: { value: null }, uHalf: px(), uSunC: env.uSunC, uAir: { value: new THREE.Color() }, uSunV: this.shaft.uniforms.uSunV, uT: shared.uT, uNear: { value: 1 }, uNight: shared.uNight, uShaft: { value: 1 }, uMist: { value: .001 }, uGlow: { value: .06 } }, this.full ? { FULL: 1, KEY: '-2.05' } : { KEY: '-2.05' }); this.e = [0, 1].map(() => new THREE.WebGLRenderTarget(1, 1, P)); this.meter = mk(METER, { tC: { value: this.main.texture }, tA: { value: null }, tD: { value: this.deep }, uK: { value: 1 } }); this.at = 0;
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.last); this.quad.frustumCulled = false; this.flat = new THREE.Scene().add(this.quad); this.eye = new THREE.Camera();
  }
  size() { if (!this.on) return; const s = this.R.getDrawingBufferSize(new THREE.Vector2()), w = Math.max(8, s.x), h = Math.max(8, s.y), W = Math.ceil(w / 2), H = Math.ceil(h / 2); this.w = w; this.h = h; this.main.setSize(w, h); for (const t of [this.a, this.b, this.f, this.g]) t.setSize(W, H); this.mips.forEach((m, i) => m.setSize(Math.max(2, W >> i), Math.max(2, H >> i))); this.last.uniforms.uHalf.value.set(1 / W, 1 / H); this.shade.uniforms.uPx.value.set(1 / W, 1 / H); }
  pass(m, t) { this.quad.material = m; this.R.setRenderTarget(t); this.R.render(this.flat, this.eye); }
  // dist: how far out the eye is; storm, indoor: how the air is; sun: the light that casts the shadows
  draw(scene, cam, sun, { dist = 0, storm = 0, indoor = false, wet = .4, up = .5 } = {}) {
    const { R } = this; if (!this.on) return R.render(scene, cam); const near = 1 - smooth(60, 1500, dist), au = R.shadowMap.autoUpdate; this.D.uInv.value.copy(cam.projectionMatrixInverse); this.D.uNF.value.set(cam.near, cam.far);
    R.setRenderTarget(this.main); R.clear(); R.render(scene, cam); R.shadowMap.autoUpdate = false; const ac = R.autoClear; R.autoClear = false;
    if (this.full && near > 0) {
      this.shade.uniforms.uScale.value = .5 / Math.tan(cam.fov * Math.PI / 360); this.pass(this.shade, this.a); const d = this.soft.uniforms, W = this.a.width, H = this.a.height;
      for (const [s, t, x, y] of [[this.a, this.b, 1, 0], [this.b, this.a, 0, 1]]) { d.tA.value = s.texture; d.uDir.value.set(x / W, y / H); this.pass(this.soft, t); }
      const u = this.shaft.uniforms, m = sun.shadow.map; u.uHas.value = m ? 1 : 0; u.tS.value = m?.texture || null; u.uSunM.value.copy(sun.shadow.matrix); u.uCam.value.copy(cam.matrixWorld); u.uSunV.value.copy(env.uSun.value).transformDirection(cam.matrixWorldInverse); this.pass(this.shaft, this.f);
      for (const [s, t, x, y] of [[this.f, this.g, 1, 0], [this.g, this.f, 0, 1]]) { d.tA.value = s.texture; d.uDir.value.set(x / W, y / H); this.pass(this.soft, t); }
    } else this.shaft.uniforms.uSunV.value.copy(env.uSun.value).transformDirection(cam.matrixWorldInverse);
    const d = this.down.uniforms; let src = this.main.texture, w = this.w, h = this.h; this.mips.forEach((m, i) => { d.tA.value = src; d.uPx.value.set(1 / w, 1 / h); d.uCut.value = i ? 0 : .85; this.pass(this.down, m); src = m.texture; w = m.width; h = m.height; });
    const p = this.up.uniforms; for (let i = this.mips.length - 1; i > 0; i--) { p.tA.value = this.mips[i].texture; p.uPx.value.set(1 / this.mips[i].width, 1 / this.mips[i].height); this.pass(this.up, this.mips[i - 1]); }
    const o = this.last.uniforms, low = 1 - smooth(.25, .9, up); o.uNear.value = near; o.uAir.value.copy(env.uHaze.value).multiplyScalar(.82 - .5 * shared.uNight.value); o.uMist.value = indoor ? 0 : (.0011 + .0016 * low + .0012 * wet * low + .006 * storm) * .2 / (1 + dist / 55) * (1 - .4 * shared.uNight.value); o.uShaft.value = (indoor ? .06 : (.0009 + .0021 * low) / (1 + (dist / 9) ** 1.5)) * (1 - storm * .9) * (1 - .7 * shared.uNight.value); o.uGlow.value = .055 + .05 * shared.uNight.value;
    const t = performance.now() / 1000, dt = t - this.at, e = this.meter.uniforms; this.at = t; e.uK.value = dt > .6 || this.cut ? 1 : 1 - Math.exp(-dt * 2.2); this.cut = false; e.tA.value = this.e[0].texture; this.pass(this.meter, this.e[1]); this.e.reverse(); o.tE.value = this.e[0].texture;
    this.pass(this.last, null); R.autoClear = ac; R.shadowMap.autoUpdate = au;
  }
}
