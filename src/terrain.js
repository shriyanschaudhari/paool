// The ground at every scale: the subcontinent, the Pune region and the old city, joined into one zoom.
import * as THREE from 'three';
import { NOISE, shared, surf, LAMPS, LAMP_GLSL } from './kit.js';
import { PATCH, clamp, lerp, smooth } from './geo.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), C = (c) => new THREE.Color(c);
// everything the ground, water and sky agree on
// what feet and wheels have worn bare near the walker (red), and how close a wall stands (green); drawn by litter.js
export const trod = { uTrod: { value: null }, uTrodBox: { value: new THREE.Vector4(0, 0, 1, 0) } };
export const env = {
  uT: shared.uT, uNight: shared.uNight,
  uSun: { value: V(.45, .7, .35) }, uSunC: { value: C('#fff0d6') }, uAmb: { value: C('#8fa6bd') },
  uHaze: { value: C('#cfd6d2') }, uHazeD: { value: 2e-5 },
  uYear: { value: 2026 }, uYard: { value: new THREE.Vector4() }, uWet: { value: 0 }, uPx: { value: .001 }, uDist: { value: 1000 },
  uLampW: shared.uLampW, uLampC: shared.uLampC, uNear: { value: 1 }, uFlood: { value: 0 }, uCloud: { value: .4 }, uLens: { value: new THREE.Vector4(0, 0, 0, 0) },
};
const HEAD = `uniform float uT,uNight,uHazeD,uYear,uWet,uPx,uDist,uNear,uFlood,uCloud;uniform vec4 uLens,uYard;uniform vec3 uSun,uSunC,uAmb,uHaze;`, LENS = `\n#define uNow (distance(gl_FragCoord.xy,uLens.xy)<uLens.z?uLens.w:uYear)\n`;
const LIGHT = `${NOISE}
uniform vec4 uLampW[${LAMPS}],uLampC[${LAMPS}];${LAMP_GLSL}
vec3 lit(vec3 c,vec3 n,float shade){float d=max(dot(n,uSun),0.);return c*(uAmb*(.55+.45*n.y)+uSunC*d*shade);}
vec3 haze(vec3 c,float d){float f=1.-exp(-uHazeD*uHazeD*d*d);return mix(c,uHaze,clamp(f,0.,1.));}
float dither(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}`;
const END = `
#include <tonemapping_fragment>
#include <colorspace_fragment>
`;
const mat = (o) => new THREE.ShaderMaterial({ ...o, uniforms: { ...env, ...o.uniforms } });
const half = (A, w, h, filter) => {
  const a = new Uint16Array(A.length); for (let i = 0; i < a.length; i++) a[i] = THREE.DataUtils.toHalfFloat(A[i]);
  const t = new THREE.DataTexture(a, w, h, THREE.RedFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = filter; t.needsUpdate = true; return t;
};

function grid(nx, nz, at, skip) {
  const p = new Float32Array(nx * nz * 3), I = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) p.set(at(i, j), (j * nx + i) * 3);
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; if (skip?.(p, a, d)) continue; I.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}

const MASK = `float inside(vec2 u){vec2 e=min(u,1.-u);float n=vn(u*7.)*.6+vn(u*19.+4.)*.28+vn(u*53.)*.12;return smoothstep(.0,.05,min(min(e.x,e.y),.72-length(u-.5)*1.05)-.015-n*.12);}`;

export class Land {
  constructor(geo, india) {
    this.geo = geo; this.india = india; this.region = new THREE.Group(); this.sub = new THREE.Group(); this.group = new THREE.Group(); this.group.add(this.region, this.sub);
    const b = geo.b; this.box = new THREE.Vector4(b.x0, b.z0, b.w, b.d);
    this.#ground(); this.#water(); this.#lines(); this.#subcontinent();
  }
  #ground() {
    const { geo } = this, b = geo.b, year = half(geo.Y, geo.yw, geo.yh, THREE.NearestFilter);
    const m = this.groundMat = mat({
      uniforms: { uSurf: surf.uSurf, uSlope: surf.uSlope, uHas: surf.uHas, uMean9: { get value() { return surf.uMean.value[9]; } }, tYear: { value: year }, uBox: { value: this.box }, uYs: { value: new THREE.Vector2(geo.yw, geo.yh) }, ...trod },
      vertexShader: `varying vec3 vP,vN;varying float vD;void main(){vP=position;vN=normal;vec4 w=modelMatrix*vec4(position,1.);vec4 v=viewMatrix*w;vD=length(v.xyz);gl_Position=projectionMatrix*v;}`,
      fragmentShader: `${HEAD}${LENS}uniform highp sampler2DArray uSurf,uSlope;uniform float uHas;uniform vec3 uMean9;uniform sampler2D tYear;uniform vec4 uBox;uniform vec2 uYs;uniform sampler2D uTrod;uniform vec4 uTrodBox;varying vec3 vP,vN;varying float vD;${LIGHT}${MASK}
float on(vec2 i){float y=texture2D(tYear,(i+.5)/uYs).r;return y>1.&&y<=uNow?1.:0.;}
float built(vec2 u){vec2 p=u*uYs-.5,i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(on(i),on(i+vec2(1,0)),f.x),mix(on(i+vec2(0,1)),on(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec2 u=(vP.xz-uBox.xy)/uBox.zw;float ins=inside(u);
  float kp=ins*uNear;if(kp<.999&&kp<dither(gl_FragCoord.xy)+.002)discard;
  vec3 n=normalize(vN);float slope=1.-n.y,px=max(length(fwidth(vP.xz)),.001);
  float big=fbm(vP.xz*.0011),mid=fbm(vP.xz*.013+4.),fine=fbm(vP.xz*.33),near=1.-smoothstep(.1,1.2,px);
  vec3 dry=mix(vec3(.50,.41,.24),vec3(.60,.50,.31),mid),wet=mix(vec3(.17,.30,.10),vec3(.27,.42,.15),mid);
  float wood=smoothstep(.5,.72,big+slope*1.6+clamp(vP.y,0.,350.)*.0007)*(1.-.55*smoothstep(1850.,2015.,uNow));
  vec3 c=mix(mix(dry,wet,uWet),mix(vec3(.22,.25,.12),vec3(.09,.20,.07),uWet)*(.7+.6*mid),wood);
  // ploughed fields on flat land, once there are farmers
  vec2 yq=abs(vP.xz-uYard.xy);float hill=uYard.w*(1.-smoothstep(uYard.z-22.,uYard.z+6.,max(yq.x,yq.y)+14.*(vn(vP.xz*.05)-.5)));
  float farm=(1.-hill)*smoothstep(.03,.012,slope)*(1.-wood)*smoothstep(-500.,700.,uNow)*smoothstep(.38,.55,fbm(vP.xz*.0006+9.));
  vec2 fq=vP.xz/vec2(74.,46.);fq.x+=.5*mod(floor(fq.y),2.);float fh=h21(floor(fq));vec2 fg=abs(fract(fq)-.5);
  vec3 crop=mix(mix(vec3(.45,.33,.20),vec3(.63,.52,.27),fh),mix(vec3(.18,.36,.10),vec3(.36,.47,.16),fh),clamp(uWet+.25*step(.8,fh),0.,1.));
  crop*=mix(1.,.86+.16*sin(vP.x*4.),near*.7);crop=mix(crop,vec3(.20,.24,.10),smoothstep(.46,.49,max(fg.x,fg.y))*(1.-smoothstep(4.,40.,px)));
  c=mix(c,crop,farm*.8);c=mix(c,vec3(.31,.27,.23)*(.7+.6*mid),smoothstep(.16,.42,slope)*.75);
  c*=.9+.2*fine;c*=mix(1.,.8+.4*vn(vP.xz*7.),near);
  // the built city: roofs and lanes from above, trodden earth underfoot
  float k=built(u);k*=1.-hill;vec2 rq=vP.xz/vec2(13.,16.);rq.x+=.4*mod(floor(rq.y),2.);float rh=h21(floor(rq));vec2 rg=abs(fract(rq)-.5);
  float modern=smoothstep(1925.,1990.,uNow);
  vec3 roof=mix(mix(vec3(.36,.17,.10),vec3(.46,.26,.15),rh),mix(vec3(.52,.50,.47),vec3(.72,.67,.58),rh),step(rh*.95,modern));
  roof=mix(roof*mix(vec3(1.),vec3(.76,.70,.74),modern*(1.-smoothstep(5000.,12000.,uDist))),vec3(.17,.23,.11),step(.9-.06*uWet,h21(floor(rq)+3.)));roof*=.72+.5*vn(vP.xz*.021);
  vec3 lane=mix(vec3(.33,.255,.175),mix(vec3(.27,.26,.25),vec3(.375,.325,.262),1.-smoothstep(.05,.8,px)),modern);
  vec3 town=mix(roof,lane,smoothstep(.37,.43,max(rg.x,rg.y))*(1.-smoothstep(3.,14.,px))+.22*smoothstep(3.,14.,px));
  float far=smoothstep(350.,1300.,uDist);town=mix(lane*(.86+.28*fine)*(1.-.25*uWet),town,far);town=mix(town,mix(vec3(.50,.20,.11),vec3(.50,.47,.46),modern)*(.78+.44*vn(vP.xz*.012)),smoothstep(5000.,16000.,uDist)*.7);
  c=mix(c,town,smoothstep(.25,.75,k)*.94);
  // close to, grass is a broken turf over brown earth, worn away where people walk, and damp at the foot of walls
  float cn=1.-smoothstep(.03,.4,px),bare=0.,foot=0.;vec2 tu=(vP.xz-uTrodBox.xy)/uTrodBox.z;if(uTrodBox.w>.5&&max(abs(tu.x-.5),abs(tu.y-.5))<.5){vec4 tr=texture2D(uTrod,tu);float tf=smoothstep(.5,.4,length(tu-.5));bare=tr.r*tf;foot=tr.g*tf;}
  if(cn>0.||bare>0.){float g0=1.-smoothstep(.25,.75,k)*.94,tn=fbm(vP.xz*.8+3.)+.3*vn(vP.xz*5.3)-.15,turf=smoothstep(.36,.6,tn+.12*uWet-bare*.75);vec3 soil=mix(vec3(.31,.232,.150),vec3(.19,.135,.083),uWet*.85)*(.86+.28*fine),blade=mix(vec3(.31,.27,.12),vec3(.115,.15,.045),smoothstep(.15,.75,uWet))*(.7+.6*mid)*(.62+.6*vn(mat2(.8,.6,-.6,.8)*vP.xz*vec2(46.,7.)))*(.75+.5*vn(vP.xz*17.));c=mix(c,mix(soil,blade,turf),g0*max(cn,bare)*.92);c*=1.-.42*foot*(.6+.6*fine);}
  // photographed soil underfoot: trodden earth, loose grit where feet and wheels have not packed it, dust in the hollows, all blended by height
  if(uHas>.5&&cn>0.){vec2 p=vP.xz,pa=p*.45,pb=mat2(.8,.6,-.6,.8)*p*.31+.37,pg=mat2(.6,.8,-.8,.6)*p*.62;float mx=smoothstep(.35,.65,vn(p*.21));
    vec4 sa=texture(uSlope,vec3(pa,9.)),sb=texture(uSlope,vec3(pb,9.)),sg=texture(uSlope,vec3(pg,14.));vec4 s0=mix(sa,sb,mx);vec3 t0=mix(texture(uSurf,vec3(pa,9.)).rgb,texture(uSurf,vec3(pb,9.)).rgb,mx)/max(uMean9,vec3(.02)),tg=texture(uSurf,vec3(pg,14.)).rgb/vec3(.257,.163,.094);
    float loose=smoothstep(-.14,.14,fbm(p*.37+8.)*1.4-.60-.25*bare+(sg.w-s0.w)*.4);vec3 t=mix(t0,tg,loose);vec4 sl=mix(s0,sg,loose);float h=sl.w;
    c*=mix(vec3(1.),t,cn*.95);c*=mix(1.,mix(.55,1.14,smoothstep(0.,.7,h)),cn);
    float tone=fbm(p*.11+20.),dust=smoothstep(.42,.7,fbm(p*.19+31.))*(1.-uWet);c*=mix(1.,.74+.56*tone,cn);c=mix(c,vec3(.40,.315,.215),dust*.38*cn*(1.-.5*h));
    float damp=smoothstep(.62,.8,fbm(p*.083+50.)+.22*uWet);c*=1.-.45*damp*cn;
    vec2 d=(sl.xy*2.-1.)*1.25;d+=(vec2(vn(p*1.3+.2)-vn(p*1.3-.2),vn(p.yx*1.3+3.2)-vn(p.yx*1.3+2.8)))*.5;d*=1.-.55*modern*smoothstep(.25,.75,k);n=normalize(n+vec3(d.x,0.,-d.y)*cn*(1.-smoothstep(.01,.12,px)));}
  float cl=smoothstep(.45,.75,fbm(vP.xz*.00042+vec2(uT*.006,uT*.002)));
  vec3 o=lit(c,n,1.-uCloud*.55*cl);
  if(uDist<60.)for(int i=0;i<${LAMPS};i++)if(uLampW[i].w>0.)o+=c*.3183*lampAt(uLampW[i],uLampC[i],vP,n);
  o.b-=max(0.,o.b-o.r)*.85*cn*(1.-uNight)*(1.-uWet*.6); // dust throws back warm light, so bare earth never looks blue by day
  // lamps: a few oil flames once, a glowing grid today
  float grid=smoothstep(1890.,1965.,uNow),lh=h21(floor(vP.xz/mix(34.,15.,grid)));
  float tw=.8+.2*sin(uT*(3.+lh*5.)+lh*40.);o+=vec3(1.,.66,.30)*uNight*k*far*tw*step(mix(.93,.62,grid),lh)*mix(.35,1.1,grid);
  gl_FragColor=vec4(haze(o,vD),1.);${END}}`,
    });
    const nx = geo.ew, nz = geo.eh, L = PATCH - 130;
    const outer = grid(nx, nz, (i, j) => { const x = b.x0 + (i / (nx - 1)) * b.w, z = b.z0 + (j / (nz - 1)) * b.d; return [x, geo.height(x, z) - (geo.inPatch(x, z) ? 4 : 0), z]; },
      (p, a, d) => Math.abs(p[a * 3]) < L && Math.abs(p[a * 3 + 2]) < L && Math.abs(p[d * 3]) < L && Math.abs(p[d * 3 + 2]) < L);
    const n = geo.fineN, s = (PATCH * 2) / (n - 1), inner = grid(n, n, (i, j) => [-PATCH + i * s, geo.fine[j * n + i], -PATCH + j * s]);
    for (const g of [outer, inner]) { const o = new THREE.Mesh(g, m); o.frustumCulled = false; this.region.add(o); }
    // the shader ground cannot take shadow maps, so a thin catcher lies on it near the walker
    this.rows = n - 1; const under = new THREE.BufferGeometry(); for (const k of ['position', 'normal']) under.setAttribute(k, inner.attributes[k]); under.setIndex(inner.index); this.catcher = new THREE.Mesh(under, new THREE.ShadowMaterial({ opacity: .7, color: '#0d0d13', polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })); this.catcher.receiveShadow = true; this.catcher.frustumCulled = false; this.region.add(this.catcher);
  }
  #water() {
    const { geo } = this, n = geo.fineN, s = (PATCH * 2) / (n - 1), dry = (i) => geo.level[i] + 7 < geo.fine[i], g = grid(n, n, (i, j) => [-PATCH + i * s, geo.level[j * n + i], -PATCH + j * s], (p, a, d) => dry(a) && dry(a + 1) && dry(d) && dry(d - 1)); /* no water is drawn on ground that even the 1961 flood never reached */
    g.setAttribute('aD', new THREE.BufferAttribute(geo.rd, 1));
    const m = mat({
      transparent: true, uniforms: { uMud: { value: 0 } },
      vertexShader: `${HEAD}attribute float aD;varying vec3 vP;varying float vD,vR;void main(){vec3 p=position;float f=smoothstep(0.,1.5,uFlood);p.y+=uFlood+uWet*.7-max(0.,aD-85.)*.035*(1.-f);p.y+=.025*sin(p.x*.4+uT*1.3)+.02*sin(p.z*.55-uT*1.1);vP=p;vR=aD;vec4 v=modelViewMatrix*vec4(p,1.);vD=length(v.xyz);gl_Position=projectionMatrix*v;}`,
      fragmentShader: `${HEAD}varying vec3 vP;varying float vD,vR;${LIGHT}
void main(){if(uNear<.02)discard;float e=max(abs(vP.x),abs(vP.z));
  vec2 q=vP.xz;float sp=.35+uFlood*.5;vec2 a=q*.55+vec2(uT*sp,uT*.2),b=q*1.3-vec2(uT*.25,uT*sp*.8);
  float fx=vn(a+vec2(.2,0))-vn(a-vec2(.2,0))+.5*(vn(b+vec2(.2,0))-vn(b-vec2(.2,0))),fz=vn(a+vec2(0,.2))-vn(a-vec2(0,.2))+.5*(vn(b+vec2(0,.2))-vn(b-vec2(0,.2)));
  vec3 n=normalize(vec3(fx*.55+uFlood*.05*(vn(q*4.1+uT*1.7)-.5),1.,fz*.55+uFlood*.05*(vn(q*3.7-uT*1.9)-.5))),v=normalize(cameraPosition-vP);float fr=.04+.96*pow(1.-max(dot(n,v),0.),5.);
  float foul=smoothstep(1955.,2010.,uYear),mud=clamp(uWet*.75+uFlood*.4,0.,1.);
  vec3 deep=mix(mix(vec3(.06,.17,.15),vec3(.13,.15,.10),foul),mix(vec3(.36,.25,.14),vec3(.20,.135,.075),min(uFlood*.4,1.)),mud);
  vec3 o=lit(deep,n,1.);o=mix(o,mix(uHaze,uAmb,.35),fr*.85);
  o+=uSunC*pow(max(dot(reflect(-v,n),uSun),0.),180.)*1.6*(1.-uCloud*.5);
  float foam=smoothstep(.73,.82,fbm(q*.22+vec2(uT*.1,0.)))*max(foul*.45,min(uFlood,1.)*.8);o=mix(o,lit(vec3(.8,.78,.72),n,1.),foam*.6);
  gl_FragColor=vec4(haze(o,vD),(.9+.1*mud)*(1.-smoothstep(${(PATCH - 60).toFixed(1)},${PATCH.toFixed(1)},e)));${END}}`,
    });
    this.water = new THREE.Mesh(g, m); this.water.frustumCulled = false; this.water.renderOrder = 2; this.region.add(this.water);
  }
  // rivers, roads and rails: ribbons with a true width up close and a readable width from far away
  ribbon(set, parent, minPx) {
    const P = [], S = [], N = [], K = [], I = [];
    for (const { pts, w, kind, from, to } of set) {
      let run = 0;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[2] - a[2], q = Math.hypot(dx, dz) || 1, o = P.length / 3;
        if (i) run += Math.hypot(pts[i][0] - a[0], pts[i][2] - a[2]);
        for (const s of [-1, 1]) { P.push(...pts[i]); S.push(s, w, run); N.push(-dz / q, dx / q); K.push(kind, from, to); }
        if (i) I.push(o - 2, o - 1, o, o, o - 1, o + 1);
      }
    }
    const g = new THREE.BufferGeometry(), at = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); at('position', P, 3); at('aS', S, 3); at('aN', N, 2); at('aK', K, 3); g.setIndex(I);
    const m = mat({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uMin: { value: minPx }, uShow: { value: 1 } },
      vertexShader: `${HEAD}attribute vec3 aS,aK;attribute vec2 aN;uniform float uMin;varying vec3 vS,vK,vP;varying float vD,vW;void main(){vec3 p=position;float d=distance((modelMatrix*vec4(p,1.)).xyz,cameraPosition);float k=aK.x>2.5?.55:aK.x>.5?.7:1.;vW=max(aS.y,d*uPx*uMin*k);p.xz+=aN*aS.x*vW;vP=p;vS=aS;vK=aK;vD=d;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_Position.z-=.0006*gl_Position.w;}`,
      fragmentShader: `${HEAD}${LENS}uniform float uShow;varying vec3 vS,vK,vP;varying float vD,vW;${LIGHT}
void main(){if(uNow<vK.y||uNow>vK.z||uShow<.01)discard;bool city=max(abs(vP.x),abs(vP.z))<${(PATCH - 40).toFixed(1)};
  float a=1.-smoothstep(.75,1.,abs(vS.x));vec3 c;
  if(vK.x<.5||vK.x>.5&&vK.x<1.5){if(city&&uDist<5000.)discard;float f=vn(vec2(vS.z/vW*.25-uT*.5,vS.x*2.));c=mix(mix(vec3(.10,.24,.29),vec3(.35,.26,.16),uWet*.6),vec3(.20,.19,.12),(1.-smoothstep(5000.,14000.,uDist))*smoothstep(1955.,2010.,uNow)*.85)*(.85+.4*f);c=lit(c,vec3(0,1,0),1.)+uSunC*.12*step(.8,f);if(vK.x>.5)a*=.45+.5*uWet;}
  else if(vK.x<2.5){c=lit(vec3(.16,.13,.11),vec3(0,1,0),1.)+vec3(.25)*step(.5,fract(vS.z/vW*.22))*step(abs(vS.x),.5);}
  else{if(city&&uDist<1600.)discard;c=lit(mix(vec3(.62,.50,.34),vec3(.24,.24,.25),smoothstep(1915.,1965.,uNow)),vec3(0,1,0),1.);a*=.8;
    float car=smoothstep(.93,1.,fract(vS.z*.004+uT*.09*(vS.x>0.?1.:-1.)));c+=vec3(1.,.8,.5)*car*uNight*smoothstep(1950.,2000.,uNow)*1.6;}
  gl_FragColor=vec4(haze(c,vD),a*uShow);${END}}`,
    });
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 1; parent.add(o); return o;
  }
  #lines() {
    const { geo } = this, life = geo.pack.lifespans || {}, set = [];
    const line = (l) => { const o = []; for (let i = 0; i < l.length; i++) { const [x, z] = geo.xz(...l[i]); if (i) { const p = o.at(-1), n = Math.ceil(Math.hypot(x - p[0], z - p[2]) / 90); for (let k = 1; k < n; k++) { const X = lerp(p[0], x, k / n), Z = lerp(p[2], z, k / n); o.push([X, geo.height(X, Z) + 1.2, Z]); } } o.push([x, geo.height(x, z) + 1.2, z]); } return o; };
    const put = (o, kind, w, y) => { for (const [name, ls] of Object.entries(o)) for (const l of ls) if (l.length > 1) { const [from, to] = life[name] || y; set.push({ pts: line(l), kind, w: typeof w === 'function' ? w(name) : w, from, to }); } };
    put(geo.map.streams, 1, 7, [-1e6, 9999]); put(geo.map.rivers, 0, (n) => (/Mutha|Mula/.test(n) ? 38 : 26), [-1e6, 9999]); put(geo.map.rail, 2, 4, [1858, 9999]);
    for (const l of geo.map.roads) { if (l.length < 2) continue; let y = 9999; for (const p of l) { const c = geo.cell(...geo.xz(...p)); if (c) y = Math.min(y, c); } set.push({ pts: line(l), kind: 3, w: 7, from: y === 9999 ? 1995 : Math.max(y, 1700), to: 9999 }); }
    this.lines = this.ribbon(set, this.region, 1.5);
    this.lakes = [];
    for (const [name, ls] of Object.entries(geo.map.lakes)) for (const l of ls) {
      const s = new THREE.Shape(l.map((p) => { const [x, z] = geo.xz(...p); return new THREE.Vector2(x, -z); })), g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2);
      const y = Math.min(...l.map((p) => geo.height(...geo.xz(...p)))) + 3, o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#2b4f58', roughness: .12, metalness: .1, transparent: true, opacity: .93 })); o.position.y = y; o.renderOrder = 1; this.region.add(o); this.lakes.push({ o, life: life[name] || [-1e6, 9999] });
    }
  }
  #subcontinent() {
    const { geo, india } = this, { w, h, H, land, realms, rw, rh, frames, bounds: [W, S, E, N] } = india, [x0, z0] = geo.xz(W, N), [x1, z1] = geo.xz(E, S), base = 560;
    const at = (x, z) => { const i = clamp(Math.round(((x - x0) / (x1 - x0)) * w - .5), 0, w - 1), j = clamp(Math.round(((z - z0) / (z1 - z0)) * h - .5), 0, h - 1); return H[j * w + i]; };
    this.subHeight = (x, z) => at(x, z) - base;
    const nx = 381, nz = 341, g = grid(nx, nz, (i, j) => { const x = lerp(x0, x1, i / (nx - 1)), z = lerp(z0, z1, j / (nz - 1)); return [x, at(x, z) - base, z]; });
    const rt = new THREE.DataTexture(realms, rw, rh * frames, THREE.RGBAFormat); rt.minFilter = rt.magFilter = THREE.LinearFilter; rt.needsUpdate = true;
    const lt = new THREE.DataTexture(land, w, h, THREE.RedFormat); lt.minFilter = lt.magFilter = THREE.LinearFilter; lt.unpackAlignment = 1; lt.needsUpdate = true;
    const kt = new THREE.DataTexture(india.state, india.sw, india.sh, THREE.RedFormat); kt.minFilter = kt.magFilter = THREE.LinearFilter; kt.unpackAlignment = 1; kt.needsUpdate = true;
    this.subMat = mat({
      uniforms: { tH: { value: half(H, w, h, THREE.LinearFilter) }, tL: { value: lt }, tR: { value: rt }, tK: { value: kt }, uBox: { value: new THREE.Vector4(x0, z0, x1 - x0, z1 - z0) }, uReg: { value: this.box }, uSz: { value: new THREE.Vector2(w, h) }, uF: { value: new THREE.Vector4(0, 0, 0, frames) }, uTint: { value: C('#f07a1c') }, uKeep: { value: india.outline }, uShow: { value: 1 }, uFront: { value: 0 } },
      vertexShader: `varying vec3 vP;varying float vD;void main(){vP=position;vec4 v=modelViewMatrix*vec4(position,1.);vD=length(v.xyz);gl_Position=projectionMatrix*v;}`,
      fragmentShader: `${HEAD}uniform sampler2D tH,tL,tR,tK;uniform vec4 uBox,uReg,uF;uniform vec2 uSz;uniform vec3 uTint;uniform float uKeep,uShow,uFront;varying vec3 vP;varying float vD;${LIGHT}${MASK}
vec2 cell(vec2 p,float f){float r=${rh.toFixed(1)};return texture2D(tR,vec2(p.x/${rw.toFixed(1)},(f*r+clamp(p.y,.5,r-.5))/(r*uF.w))).rg;}
// old borders are drawn coarsely, so they are read through a smooth curve; the modern state has a fine drawing of its own
vec2 realm(vec2 u,float f){if(abs(f-uKeep)<.5)return texture2D(tK,u).rr;vec2 p=u*vec2(${rw.toFixed(1)},${rh.toFixed(1)})-.5,q=fract(p),q2=q*q,q3=q2*q;p-=q;
  vec2 a=(1.-3.*q+3.*q2-q3)/6.,b=(4.-6.*q2+3.*q3)/6.,d=q3/6.,c=1.-a-b-d,g0=a+b,g1=c+d,o0=p-.5+b/g0,o1=p+1.5+d/g1;
  return g0.y*(g0.x*cell(vec2(o0.x,o0.y),f)+g1.x*cell(vec2(o1.x,o0.y),f))+g1.y*(g0.x*cell(vec2(o0.x,o1.y),f)+g1.x*cell(vec2(o1.x,o1.y),f));}
float line(float s,float w){float a=length(vec2(dFdx(s),dFdy(s)))*w*1.25+1e-5;return 1.-smoothstep(a*.6,a*1.4,abs(s-.502));}
void main(){vec2 u=(vP.xz-uBox.xy)/uBox.zw,r=(vP.xz-uReg.xy)/uReg.zw;
  if(uNear*inside(r)>dither(gl_FragCoord.xy))discard;
  vec2 t=1./uSz;float h=texture2D(tH,u).r,l=smoothstep(.35,.65,texture2D(tL,u).r);
  float dx=texture2D(tH,u+vec2(t.x,0)).r-texture2D(tH,u-vec2(t.x,0)).r,dz=texture2D(tH,u+vec2(0,t.y)).r-texture2D(tH,u-vec2(0,t.y)).r;
  vec3 n=normalize(vec3(-dx*.0021,1.,-dz*.0021));float g=fbm(vP.xz*.000012),m=fbm(vP.xz*.00006+3.);
  float ghat=exp(-pow((u.x-.355-.09*(u.y-.5))/.03,2.))*smoothstep(.46,.56,u.y),lon=u.x*38.+60.,lat=38.-u.y*34.;
  float arid=smoothstep(76.,70.,lon)*smoothstep(22.,27.,lat)+smoothstep(66.,62.,lon),wetland=smoothstep(80.,90.,lon)*(1.-smoothstep(28.,31.,lat));
  vec3 c=mix(vec3(.55,.45,.27),vec3(.30,.36,.17),clamp(g*.9+wetland*.6-arid*.9+uWet*(.75-arid*.6),0.,1.));c=mix(c,vec3(.66,.55,.36),clamp(arid,0.,1.)*.8);
  c=mix(c,vec3(.10,.22,.09),clamp(ghat*.9+smoothstep(.55,.8,m)*.35*(1.-arid),0.,1.));c=mix(c,vec3(.44,.37,.30),smoothstep(1200.,3200.,h));c=mix(c,vec3(.92,.94,.97),smoothstep(4300.,5600.,h+900.*m));
  // close to Pune the map takes on the same fields and woods as the ground below it
  float close=1.-smoothstep(50e3,300e3,uDist);if(close>0.){float sl=1.-n.y,mm=fbm(vP.xz*.0011+7.),dd=vn(vP.xz*.013);vec3 q=mix(mix(vec3(.50,.42,.25),vec3(.60,.51,.32),dd),mix(vec3(.34,.38,.19),vec3(.44,.46,.24),dd),uWet);q=mix(q,mix(vec3(.52,.43,.27),vec3(.47,.47,.25),uWet),.5);q=mix(q,mix(vec3(.22,.25,.12),vec3(.10,.21,.08),uWet),smoothstep(.6,.76,mm+sl*.9+ghat*.12));c=mix(c,q,close);}
  float shore=texture2D(tL,u+t*2.).r+texture2D(tL,u-t*2.).r+texture2D(tL,u+vec2(t.x,-t.y)*3.).r+texture2D(tL,u-vec2(t.x,-t.y)*3.).r;
  float wave=vn(vP.xz*.00005+vec2(uT*.12,uT*.05))+.5*vn(vP.xz*.00016-vec2(uT*.1,uT*.16));
  vec3 sea=mix(vec3(.025,.10,.17),vec3(.08,.30,.34),clamp(shore*.3,0.,1.))*(.8+.28*wave);sea+=vec3(.5)*smoothstep(.93,1.,fract(shore*1.7-uT*.12))*clamp(shore*.5,0.,1.)*.12;
  vec3 o=mix(lit(sea,vec3(0,1,0),1.),lit(c,n,1.),l);
  vec2 s=mix(realm(u,uF.x),realm(u,uF.y),uF.z);float core=smoothstep(.485,.52,s.x)*l,reach=smoothstep(.485,.52,s.y)*l*(1.-core);
  float tn=mix(.06,1.,smoothstep(40e3,240e3,uDist));
  float hatch=smoothstep(.35,.65,abs(fract((vP.x+vP.z)*.00002-uT*.05)-.5)*2.),glow=.9+.1*sin(uT*1.4-length(vP.xz)*.000008);
  o=mix(o,uTint*(.35+.65*dot(o,vec3(.6)))*1.7*glow,core*.62*uShow*tn);o=mix(o,uTint*(.3+dot(o,vec3(.5))),reach*(.2+.3*hatch)*uShow*tn);
  o=mix(o,vec3(1.,.93,.72),max(line(s.x,2.2),line(s.y,1.1)*.6)*l*uShow);
  float mh=realm(u,uKeep).x;float dash=step(.4,fract((vP.x-vP.z)*.000016+uT*.12));o=mix(o,vec3(1.),line(mh,1.8)*dash*.9*step(.2,uShow)*step(.5,abs(mix(uF.x,uF.y,uF.z)-uKeep)));
  // cloud and the monsoon front, which climbs from Kerala each June
  float cl=smoothstep(.5,.85,fbm(vP.xz*.0000042+vec2(uT*.011,uT*.004))+.35*(uCloud-.5));float fr=smoothstep(.0,.25,u.y-(1.-uFront*1.05)+.12*g);cl=max(cl*.7,uFront>.01?fr*smoothstep(.34,.72,fbm(vP.xz*.0000075-vec2(uT*.03,-uT*.02)))*.9:0.);
  o=mix(o,uSunC*.9+uAmb*.4,cl*.6);
  o=mix(o*mix(1.,.35,uNight),uHaze,(1.-smoothstep(300e3,1500e3,uDist))*smoothstep(.0,.06,max(abs(u.x-.5),abs(u.y-.5))-.44)*.9);
  {vec2 ed=abs(u-.5);float rag=vn(u*22.)*.03+vn(u*70.)*.012;o=mix(o,vec3(.86,.80,.68),smoothstep(300e3,1500e3,uDist)*smoothstep(.0,.035,max(ed.x,ed.y)-.44+rag));}
  gl_FragColor=vec4(o,1.);${END}}`,
    });
    const o = new THREE.Mesh(g, this.subMat); o.frustumCulled = false; this.sub.add(o);
    const set = [], inside = ([lon, lat]) => Math.max(Math.abs((lon - W) / (E - W) - .5), Math.abs((lat - S) / (N - S) - .5)) < .42 ? 1 : 0, runs = (l) => { const o = [[]]; for (const p of l) if (inside(p)) o.at(-1).push(p); else if (o.at(-1).length) o.push([]); return o.filter((q) => q.length > 1); }; /* rivers end where the painted land fades out */ for (const ls of Object.values(india.rivers)) for (const l of ls.flatMap(runs)) set.push({ pts: l.map((p) => { const [x, z] = geo.xz(...p); return [x, at(x, z) - base + 90, z]; }), kind: 0, w: 900, from: -1e6, to: 9999 });
    this.subRivers = this.ribbon(set, this.sub, 1.1);
  }
  // blend: 0 = date a, 1 = date b
  setRealm(a, b, blend, show) { this.subMat.uniforms.uF.value.set(a, b, blend, this.india.frames); this.subMat.uniforms.uShow.value = show; }
  update(dist, year, z) {
    env.uDist.value = dist; env.uYear.value = year; const near = env.uNear.value = 1 - smooth(70e3, 150e3, dist);
    this.region.visible = near > .01; this.region.scale.y = lerp(1, 2.6, smooth(1500, 26e3, dist)); this.sub.visible = dist > 9e3; this.sub.scale.y = lerp(2.6, 24, smooth(60e3, 1.4e6, dist));
    this.water.visible = near > .5 && dist < 16e3; this.catcher.visible = dist < 1200; if (this.catcher.visible && z !== undefined) { const u = PATCH * 2 / this.rows, a = Math.max(0, Math.floor((z - dist * 1.3 - 60 + PATCH) / u)), b = Math.min(this.rows, Math.ceil((z + dist * 1.3 + 60 + PATCH) / u)); this.catcher.geometry.setDrawRange(a * this.rows * 6, Math.max(0, b - a) * this.rows * 6); } this.lines.material.uniforms.uShow.value = near; this.subRivers.material.uniforms.uShow.value = 1 - near;
    for (const l of this.lakes) l.o.visible = year >= l.life[0] && year <= l.life[1] && near > .5;
  }
}

export async function loadIndia(base, step) {
  const px = async (n) => { const i = new Image(); i.src = base + n; await new Promise((ok, no) => { i.onload = ok; i.onerror = no; }); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0); step?.(); return g.getImageData(0, 0, c.width, c.height); };
  const [a, r, st, j, k] = await Promise.all([px('data/subcontinent.png'), px('data/realms.png'), px('data/state.png'), fetch(base + 'data/subcontinent.json').then((x) => x.json()), fetch(base + 'realms.json').then((x) => x.json())]);
  const n = a.width * a.height, H = new Float32Array(n), land = new Uint8Array(n); for (let i = 0; i < n; i++) { H[i] = a.data[i * 4] * 256 + a.data[i * 4 + 1]; land[i] = a.data[i * 4 + 2]; }
  const state = new Uint8Array(st.width * st.height); for (let i = 0; i < state.length; i++) state[i] = st.data[i * 4];
  return { w: a.width, h: a.height, H, land, state, sw: st.width, sh: st.height, realms: new Uint8Array(r.data.buffer), rw: r.width, rh: r.height / k.frames.length, frames: k.frames.length, outline: k.frames.findIndex((f) => f.year === 1960), list: k.frames, enclaves: k.enclaves, places: k.places, note: k.note, ...j };
}
