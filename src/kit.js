// A small modelling kit. Everything in the world is built from these shapes, merged into
// one mesh per scene, and given its surface (brick, wood, tile...) by a shared shader.
import * as THREE from 'three';
import { lighter } from './lighten.js';
import { leafU, LEAF_GLSL } from './fronds.js';

export const M = { plain: 0, brick: 1, wood: 2, tile: 3, thatch: 4, stone: 5, glass: 6, leaf: 7, earth: 8, cloth: 9, lamp: 10, road: 11, gloss: 12, skin: 13, metal: 14, asphalt: 15, limewash: 16, mangalore: 17, oldbrick: 18, concrete: 19, mud: 20, wall: -2, hewn: 30, teak: 31, iron: 32, bark: 33, paint: 34, pane: 35, rubber: 36 };

// the few lamps nearest the walker: where each is (seen from the eye, and in the world) with its strength, then its colour and reach
export const LAMPS = 10; const four = () => ({ value: Array.from({ length: LAMPS }, () => new THREE.Vector4()) });
export const shared = { uT: { value: 0 }, uNight: { value: 0 }, uLampV: four(), uLampW: four(), uLampC: four() };
export const LAMP_GLSL = `vec3 lampAt(vec4 L,vec4 K,vec3 p,vec3 n){vec3 d=L.xyz-p;float r2=dot(d,d),w=1.-r2*K.w;if(w<=0.)return vec3(0.);return K.rgb*(L.w*w*w*max(0.,.88*dot(n,d)*inversesqrt(r2)+.12)/(r2+.35));}`;
THREE.ShaderChunk.lights_pars_begin += `\nuniform vec4 uLampV[${LAMPS}],uLampC[${LAMPS}];\n${LAMP_GLSL}\n`;
THREE.ShaderChunk.lights_fragment_end += `\nfor(int i=0;i<${LAMPS};i++)if(uLampV[i].w>0.)reflectedLight.directDiffuse+=material.diffuseColor*.3183*lampAt(uLampV[i],uLampC[i],geometryPosition,normal);\n`;

// Photographed materials (Poly Haven, CC0), one layer each. Until they load, surfaces are drawn by formula.
const LAYERS = 19, flat = (v) => { const d = new Uint8Array(LAYERS * 4); for (let i = 0; i < LAYERS; i++) d.set(v, i * 4); const t = new THREE.DataArrayTexture(d, 1, 1, LAYERS); t.needsUpdate = true; return t; };
export const surf = { uSurf: { value: flat([128, 128, 128, 255]) }, uSlope: { value: flat([128, 128, 220, 255]) }, uMean: { value: Array.from({ length: LAYERS }, () => new THREE.Color(1, 1, 1)) }, uHas: { value: 0 } };
export async function loadSurfaces(base, size = 1024, aniso = 8) {
  const info = await (await fetch(base + 'textures.json')).json(), n = info.layers.length, cv = new OffscreenCanvas(size, size), g = cv.getContext('2d', { willReadFrequently: true });
  const stack = async (kind, srgb, extra) => {
    const d = new Uint8Array(size * size * 4 * n), pics = await Promise.all(info.layers.map(async (k) => createImageBitmap(await (await fetch(`${base}${size}/${k}_${kind}.webp`)).blob(), { colorSpaceConversion: 'none' })));
    pics.forEach((p, i) => { g.drawImage(p, 0, 0, size, size); d.set(g.getImageData(0, 0, size, size).data, i * size * size * 4); p.close(); });
    if (extra) (await Promise.all(info.layers.map(async (k) => createImageBitmap(await (await fetch(`${base}${size}/${k}_${extra}.webp`)).blob(), { colorSpaceConversion: 'none' })))).forEach((p, i) => { g.drawImage(p, 0, 0, size, size); const h = g.getImageData(0, 0, size, size).data, o = i * size * size * 4; for (let j = 0; j < h.length; j += 4) d[o + j + 3] = h[j]; p.close(); }); // height rides in the fourth channel
    const t = new THREE.DataArrayTexture(d, size, size, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = aniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; }; /* the graphics card has it now; the copy in memory can go */ return t;
  };
  const c = await stack('c', true), s = await stack('n', false, 'h');
  info.layers.forEach((k, i) => surf.uMean.value[i].setRGB(...info.mean[k], THREE.SRGBColorSpace)); surf.uSurf.value = c; surf.uSlope.value = s; surf.uHas.value = 1;
}

const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return .5*vn(p)+.25*vn(p*2.03+7.1)+.125*vn(p*4.1+3.3)+.0625*vn(p*8.3+1.7);}
`;
export { NOISE };

const PATTERN = `
{
  vec3 an=abs(vN);
  vec2 q=an.y>.72?vP.xz:(an.x>an.z?vP.zy:vP.xy);
  float n=fbm(q*2.3),f=vn(q*37.);
  float px=length(fwidth(q))+1e-5, near=1.-smoothstep(.02,.12,px);
  vec3 c=diffuseColor.rgb;
  int m=int(vMat+.5);
  if(m==1){vec2 b=q/vec2(.24,.075);b.x+=.5*mod(floor(b.y),2.);vec2 g=fract(b);float j=step(.06,g.x)*step(.14,g.y);
    c*=mix(1.,mix(.72,.88+.28*h21(floor(b)),j),near);c*=.86+.24*n;}
  else if(m==2){float g=vn(vec2(q.x*(an.y>.72?3.:26.),q.y*2.2));c*=.74+.4*g;c*=.94+.1*f*near;}
  else if(m==3){float r=abs(sin(q.x*13.));float row=fract((an.y>.72?vP.z:vP.y)*3.4);c*=mix(.88,.55+.5*r,near)*(.84+.22*step(.12,row))*(.78+.42*n);}
  else if(m==4){float g=vn(vec2(q.x*42.,q.y*3.));c*=.62+.62*g;c*=.86+.24*n;}
  else if(m==5){vec2 b=q/vec2(.82,.42);b.x+=.5*mod(floor(b.y),2.);vec2 g=fract(b);float j=step(.03,g.x)*step(.05,g.y);
    c*=mix(1.,mix(.6,.84+.3*h21(floor(b)),j),near);c*=.8+.4*n;}
  else if(m==6){float on=step(.42,h21(floor(vP.xz*.5)+floor(vP.y*.4)));vec3 v=normalize(cameraPosition-vWorld);float fr=pow(1.-abs(dot(v,vN)),2.);
    c=mix(c,vec3(.62,.74,.84),.18+.6*fr);totalEmissiveRadiance+=vec3(1.,.5,.17)*uNight*on*.4;}
  else if(m==7){float g=vn(q*5.)*.6+vn(q*17.)*.4;c*=.42+1.05*g;}
  else if(m==8){c*=.76+.42*n;c*=.94+.12*f*near;}
  else if(m==9){c*=.9+.14*vn(q*vec2(70.,9.));c*=.95+.1*n;}
  else if(m==10){totalEmissiveRadiance+=c*(.12+2.4*uNight)*(.84+.1*sin(uTf*7.+vWorld.x*3.)+.06*sin(uTf*17.+vWorld.z*5.));}
  else if(m==11){c*=.8+.34*n;c*=.88+.2*f*near;}
  else if(m==12){c*=.97+.05*n;vec3 v=normalize(cameraPosition-vWorld);c+=.16*pow(1.-abs(dot(v,vN)),3.);}
  else if(m==13){c*=.95+.09*n;}
  else if(m==14){float br=vn(q*vec2(4.,60.));c*=.86+.2*br;metalnessFactor=.88;roughnessFactor=.3+.22*br+.2*n;}
  else if(m==34){float up=smoothstep(.62,.05,vP.y),du=up*(.4+.6*fbm(q*3.1));c=mix(c*(.96+.06*n),vec3(.19,.145,.1),du*.5+.05*n);roughnessFactor=.17+.5*du;} // lacquer, with road dust low down
  else if(m==35){roughnessFactor=.045;}
  else if(m==36){c=mix(c*(.75+.5*n),vec3(.17,.13,.09),.28*f*near+.12);roughnessFactor=.78;}
  else if(m>20){}
  else c*=.88+.2*n;
  // layer, metres per repeat, how much of the photograph's own colour, depth of relief
  vec4 L=m==-1?vec4(2.,3.4,0.,.35):m==0?vec4(2.,3.4,.1,.5):m==1?vec4(0.,2.1,.5,1.1):m==2?vec4(5.,1.5,.25,1.):m==3?vec4(6.,2.4,.55,1.5):m==4?vec4(11.,2.2,.35,1.6):m==5?vec4(8.,3.,.45,1.4):m==8?vec4(9.,2.4,.5,1.2):m==9?vec4(12.,.35,0.,.7):m==11?vec4(9.,2.2,.4,1.2):m==15?vec4(13.,3.6,.6,.9):m==16?vec4(2.,3.6,.45,.8):m==17?vec4(7.,2.2,.65,1.5):m==18?vec4(1.,2.4,.65,1.3):m==19?vec4(4.,3.2,.5,.8):m==20?vec4(10.,2.8,.5,1.):m==30?vec4(15.,1.6,.15,1.2):m==31?vec4(16.,1.1,.35,.8):m==32?vec4(17.,1.5,.06,.5):m==33?vec4(18.,1.3,.45,1.7):vec4(-1.,1.,0.,0.);
  vec2 r=q;
  if(m==3||m==4||m==17)r=an.y>.3?(an.x>an.z?vP.zx:vP.xz):q;
  else if(m==2&&an.y<.72)r=q.yx;else if(m==31)r=an.y>.72?vP.xz:vec2(an.x>an.z?vP.z:vP.x,vP.y).yx;
  vec3 uvw=vec3(r/L.y,max(L.x,0.));vec3 tc=texture(uSurf,uvw).rgb;vec4 th=texture(uSlope,uvw);vec3 tn=th.xyz;float hi=th.w;
  if(m==8||m==11||m==15||m==20||m==16||m==19||m==30){ // a second, turned copy hides the repeat
    vec3 w2=vec3(mat2(.829,.559,-.559,.829)*uvw.xy*.61+.37,uvw.z);float k=smoothstep(.38,.6,fbm(r*.55+2.));tc=mix(tc,texture(uSurf,w2).rgb,k);vec4 t2=texture(uSlope,w2);tn=mix(tn,t2.xyz,k);hi=mix(hi,t2.w,k);
    if(m==8||m==11){vec3 w3=vec3(mat2(.6,.8,-.8,.6)*r/1.7,14.);vec4 g=texture(uSlope,w3);float gk=smoothstep(-.12,.12,fbm(r*.42+8.)*1.5-.62+(g.w-hi)*.45);tc=mix(tc,texture(uSurf,w3).rgb*uMean[9]/uMean[14]*.94,gk);tn=mix(tn,g.xyz,gk);hi=mix(hi,g.w,gk);}}
  if(m==-1)tc=mix(uMean[2],tc,.28);
  if(m==16||m==0){ // damp gathers in some places only, so a tall wall never shows the same stain in rows
    float dg=smoothstep(.4,.7,fbm(r*.17+21.)*.75+.25*vn(vec2(r.x*.4,r.y*.09)+9.));dg=max(dg,.55*smoothstep(1.6,.1,vP.y));tc=mix(uMean[int(L.x+.5)],tc,.2+.8*dg);hi=mix(.75,hi,.35+.65*dg);}
  if(m==8){float fa=smoothstep(.025,.16,px);if(fa>0.)tc=mix(tc,mix(texture(uSurf,vec3(uvw.xy*.13,uvw.z)).rgb,texture(uSurf,vec3(uvw.yx*.031,uvw.z)).rgb,.5),fa);}
  if(L.x>=0.&&uHas>.5){
    float broad=fbm(r*.31+11.),wall=step(an.y,.72);
    vec3 base=diffuseColor.rgb;c=mix(base*tc/uMean[int(L.x+.5)],tc,L.z)*(.74+.55*broad);
    c*=mix(1.,mix(.62,1.12,smoothstep(0.,.75,hi)),near*.8);
    if(m==0||m==1||m==5||m==16||m==18||m==19||m==30){ // splashed earth at the foot, rain streaks from above
      float foot=smoothstep(1.3,0.,vP.y)*smoothstep(.2,.7,fbm(r*1.7)+.35*smoothstep(.5,0.,vP.y));c=mix(c,vec3(.17,.115,.07),foot*.5*wall);
      float run=smoothstep(.5,.85,vn(vec2(r.x*3.1,r.y*.22)))*smoothstep(.35,.7,vn(r*.6+4.));c*=1.-.3*run*wall;}
    if(m==32){float ru=smoothstep(.6,.86,fbm(r*3.1+5.)+.18*(hi-.5));c=mix(diffuseColor.rgb*(.8+.3*broad),c,.45);c=mix(c,vec3(.10,.045,.028)*(.7+.6*f),ru*.4);metalnessFactor=.3*(1.-ru);}
    if(m==3||m==17)c=mix(c,vec3(.07,.075,.05),.55*smoothstep(.5,.72,fbm(r*.8+5.))); // monsoon moss gone black
    if(m==8){float st=smoothstep(.86,.6,an.y);if(st>0.)c*=mix(1.,.62+.55*vn(vec2(vP.y*.42+1.6*fbm(q*.05),1.7))+.25*vn(vec2(q.x*.35,vP.y*.06)),st);float sc=smoothstep(.5,.62,vn(q*.19)*.55+fbm(q*.021+3.)*.8)*smoothstep(.02,.1,px)*smoothstep(.45,.8,an.y);c=mix(c,vec3(.075,.092,.036)*(.7+.6*vn(q*.6)),sc*.62);}
    vec3 e0=dFdx(-vViewPosition),e1=dFdy(-vViewPosition),A=cross(e1,normal),B=cross(normal,e0);vec2 s0=dFdx(r),s1=dFdy(r);
    vec3 T=A*s0.x+B*s1.x,U=A*s0.y+B*s1.y;float k=max(dot(T,T),dot(U,U));k=k>0.?inversesqrt(k):0.;
    vec2 d=(tn.xy*2.-1.)*L.w;normal=normalize(T*k*d.x+U*k*d.y+normal*sqrt(max(.05,1.-dot(d,d))));
    roughnessFactor=clamp(tn.z*1.08,.25,1.);
  }
  diffuseColor.rgb=c;
}`;

const ACT_HEAD = `
attribute float aLimb;attribute vec4 aPiv;attribute float aTint;attribute vec4 aGait;
vec3 rx(vec3 p,vec2 o,float a){float s=sin(a),c=cos(a);p.yz-=o;p.yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c);p.yz+=o;return p;}
vec3 act(vec3 p,float isN){
  float d=aGait.x,A=aGait.y,W=aGait.z,ph=d*4.4;int l=int(aLimb+.5);vec4 v=aPiv*(1.-isN);
  float idle=.03*sin(uT*1.4+d*9.+float(l));
  if(l==1)p=rx(p,v.xy,sin(ph)*.55*A+idle);
  else if(l==2)p=rx(p,v.xy,-sin(ph)*.55*A+idle-W*(.75+.55*sin(uT*4.6+d*7.)));
  else if(l==3)p=rx(p,v.xy,-sin(ph)*.52*A);
  else if(l==4)p=rx(p,v.xy,sin(ph)*.52*A);
  else if(l==5){p=rx(p,v.xy,max(0.,cos(ph))*.95*A);p=rx(p,v.zw,-sin(ph)*.52*A);}
  else if(l==6){p=rx(p,v.xy,max(0.,-cos(ph))*.95*A);p=rx(p,v.zw,sin(ph)*.52*A);}
  else if(l==7)p=rx(p,v.xy,d/max(aPiv.z,.05));
  else if(l==8)p=rx(p,v.xy,-sin(d*2.9)*.42*A);
  else if(l==9)p=rx(p,v.xy,sin(d*2.9)*.42*A);
  else if(l==10)p=rx(p,v.xy,.12*sin(uT*1.1+d));
  if(isN<.5)p.y+=aGait.w*(abs(sin(ph))*.035*A+.004*sin(uT*1.7+d*5.));
  return p;
}`;

function patch(mat, actor) {
  mat.onBeforeCompile = (s) => {
    s.uniforms.uT = s.uniforms.uTf = shared.uT; s.uniforms.uNight = shared.uNight; s.uniforms.uLampV = shared.uLampV; s.uniforms.uLampC = shared.uLampC; Object.assign(s.uniforms, surf); s.uniforms.uLeaf = leafU;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
attribute float aMat;varying float vMat;varying vec3 vP;varying vec3 vN;varying vec3 vWorld;uniform float uT;${actor ? ACT_HEAD : ''}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
vN=objectNormal;${actor ? 'objectNormal=act(objectNormal,1.);' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vMat=aMat;vP=position;${actor ? 'transformed=act(transformed,0.);' : `
{vec3 o3=position;
#ifdef USE_INSTANCING
o3+=instanceMatrix[3].xyz;
#endif
float gust=.6+.4*sin(uT*.37+o3.x*.03+o3.z*.02);
if(vMat>20.5&&vMat<24.5||vMat>25.5&&vMat<29.||vMat>6.5&&vMat<7.5){float k=min(max(position.y,0.)*.012,.11)*gust;transformed.x+=k*sin(uT*1.5+o3.x*.7+o3.y*.5);transformed.z+=k*.8*sin(uT*1.2+o3.z*.8);transformed.y+=k*.25*sin(uT*3.1+o3.x*2.);}
else if(vMat>24.5&&vMat<25.5){float k=(1.-color.g)*.07*gust;transformed.x+=k*sin(uT*1.9+o3.x*.6+o3.z*.35);transformed.z+=k*.6*sin(uT*1.5+o3.z*.7);}
else if(vMat>8.5&&vMat<9.5){float k=.022*gust;transformed.x+=k*sin(uT*2.3+o3.y*4.+o3.z);transformed.z+=k*1.6*sin(uT*2.7+o3.y*3.+o3.x*2.);}}`}
{vec4 w4=vec4(transformed,1.);
#ifdef USE_INSTANCING
w4=instanceMatrix*w4;
#endif
vWorld=(modelMatrix*w4).xyz;}`);
    if (actor) s.vertexShader = s.vertexShader.replace('#include <color_vertex>', `
#if defined(USE_COLOR)||defined(USE_INSTANCING_COLOR)
vColor=vec3(1.);
#endif
#ifdef USE_COLOR
vColor*=color;
#endif
#ifdef USE_INSTANCING_COLOR
vColor*=mix(vec3(1.),instanceColor.xyz,aTint);
#endif`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
uniform highp sampler2DArray uSurf,uSlope;uniform vec3 uMean[19];uniform float uHas;
uniform sampler2D uLeaf;uniform float uNight,uTf;varying float vMat;varying vec3 vP;varying vec3 vN;varying vec3 vWorld;float leafy=0.;vec3 leafC;${NOISE}`)
      .replace('#include <color_fragment>', `${LEAF_GLSL}vec3 lc=fl.rgb;float sh=vColor.b;if(fk==4||fk==7){float lu=dot(lc,vec3(.3,.6,.1));lc=mix(lu*vec3(2.1,1.62,.86),lc*vec3(1.05,1.,.9),smoothstep(.1,.75,sh+.25*(h21(floor(vWorld.xz*.9))-.5)));sh=.3+.5*(1.-vColor.g);}leafy=1.;leafC=lc;diffuseColor.rgb=lc*(.3+1.05*sh)*(.84+.32*h21(floor(vWorld.xz*.31)));}else{
#include <color_fragment>
}`)
      .replace('#include <emissivemap_fragment>', PATTERN)
      // sun coming through a leaf from behind: warmer and greener than what bounces off its face
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
#if NUM_DIR_LIGHTS>0
if(leafy>.5){float thru=pow(max(dot(-geometryViewDir,directLight.direction),0.),2.)*.75+.25;float back=max(0.,.55-.45*dot(normal,directLight.direction));reflectedLight.directDiffuse+=directLight.color*leafC*vec3(1.05,1.1,.45)*thru*back*.2*(.3+vColor.b);}
#endif`);
  };
  mat.customProgramCacheKey = () => (actor ? 'kit-actor' : 'kit');
  return mat;
}
export const kitMaterial = patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, metalness: 0 }), false);
export const actorMaterial = patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0 }), true);
export const actorDepth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
actorDepth.onBeforeCompile = (s) => {
  s.uniforms.uT = shared.uT;
  s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform float uT;${ACT_HEAD}`)
    .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed=act(transformed,0.);');
};

const cache = {};
// 0 = coarse, 1 = normal, 2 = fine. Set once, before anything is built.
export const detail = { seg: 1, year: 1700 }; // year: what is being built now, so nothing appears before its time
const seg = (a, b, c) => [a, b, c][detail.seg];
const base = {
  box: () => new THREE.BoxGeometry(1, 1, 1),
  ball: () => new THREE.SphereGeometry(1, seg(8, 14, 22), seg(6, 10, 16)),
  ball2: () => new THREE.SphereGeometry(1, 8, 6),
  cyl: () => new THREE.CylinderGeometry(1, 1, 1, seg(8, 14, 24)),
  cyl6: () => new THREE.CylinderGeometry(1, 1, 1, seg(5, 7, 12)),
  thread: () => new THREE.CylinderGeometry(1, 1, 1, 5, 1, true), // spokes, cords, wires
  cone: () => new THREE.ConeGeometry(1, 1, 16),
  taper: () => new THREE.CylinderGeometry(0.72, 1, 1, 12),
  dome: () => new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2),
  ring: () => new THREE.TorusGeometry(1, 0.05, seg(4, 6, 8), seg(12, 22, 36)),
  thick: () => new THREE.TorusGeometry(1, 0.3, 8, 18),
  blob: () => { const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.16 * Math.sin(x * 5 + y * 3) + 0.12 * Math.sin(z * 6 - y * 4); p.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); return g; },
  // a roof: ridge along x, 1 wide, 1 high, 1 deep
  gable: () => tri([[-.5, 0, .5], [.5, 0, .5], [.5, 1, 0], [-.5, 1, 0]], [[.5, 0, -.5], [-.5, 0, -.5], [-.5, 1, 0], [.5, 1, 0]], [[.5, 0, .5], [.5, 0, -.5], [.5, 1, 0]], [[-.5, 0, -.5], [-.5, 0, .5], [-.5, 1, 0]], [[-.5, 0, -.5], [.5, 0, -.5], [.5, 0, .5], [-.5, 0, .5]]),
  hip: () => tri([[-.5, 0, .5], [.5, 0, .5], [.25, 1, 0], [-.25, 1, 0]], [[.5, 0, -.5], [-.5, 0, -.5], [-.25, 1, 0], [.25, 1, 0]], [[.5, 0, .5], [.5, 0, -.5], [.25, 1, 0]], [[-.5, 0, -.5], [-.5, 0, .5], [-.25, 1, 0]], [[-.5, 0, -.5], [.5, 0, -.5], [.5, 0, .5], [-.5, 0, .5]]),
  // lean-to: high at the back (z=0), low at the front (z=1)
  shed: () => tri([[-.5, 0, 1], [.5, 0, 1], [.5, 1, 0], [-.5, 1, 0]], [[-.5, .9, 0], [.5, .9, 0], [.5, -.1, 1], [-.5, -.1, 1]], [[-.5, -.1, 1], [.5, -.1, 1], [.5, 0, 1], [-.5, 0, 1]]),
};
function tri(...faces) {
  const p = [];
  for (const f of faces) for (let i = 2; i < f.length; i++) p.push(...f[0], ...f[i - 1], ...f[i]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  return g;
}
const shape = (n) => (cache[n] ||= base[n]());

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _n = new THREE.Matrix3(), _v = new THREE.Vector3(), _c = new THREE.Color();

export class Kit {
  constructor(actor = false) {
    this.actor = actor;
    this.p = []; this.n = []; this.c = []; this.m = []; this.i = []; this.l = []; this.v = []; this.t = [];
    this.X = new THREE.Matrix4(); this.stack = [];
    this.limb = 0; this.piv = [0, 0, 0, 0]; this.tint = 0;
  }
  // nested placement: k.at(x,y,z,turn, () => { ...draw in local space... })
  at(x, y, z, ry, fn, s = 1) {
    this.stack.push(this.X.clone());
    this.X.multiply(_m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(0, ry, 0)), _s.set(s, s, s)));
    fn(this);
    this.X = this.stack.pop();
    return this;
  }
  // a moving part; pivots are given in local space as [y, z, (y2, z2) or (wheel radius)]
  part(limb, piv, fn) {
    if (this.still) { fn(this); return this; }
    const a = this.limb, b = this.piv, w = (y, z) => { const v = new THREE.Vector3(0, y, z).applyMatrix4(this.X); return [v.y, v.z]; };
    this.limb = limb;
    this.piv = [...w(piv[0], piv[1] || 0), ...(limb === 7 ? [piv[2], 0] : piv.length > 2 ? w(piv[2], piv[3]) : [0, 0])];
    fn(this); this.limb = a; this.piv = b; return this;
  }
  add(name, x, y, z, w, h, d, color, mat = 0, rx = 0, ry = 0, rz = 0) {
    let g = typeof name === 'string' ? shape(name) : name;
    const T = new THREE.Matrix4().compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(w, h, d)).premultiply(this.X);
    if (mat === M.lamp && !this.actor) (this.lit ||= []).push([T.elements[12], T.elements[13], T.elements[14], h]);
    if (this.light && !(g = lighter(name, g, T, this.light))) return this; // seen from far off
    _n.getNormalMatrix(T); _c.set(color);
    const P = g.attributes.position, N = g.attributes.normal, o = this.p.length / 3;
    for (let i = 0; i < P.count; i++) {
      _v.fromBufferAttribute(P, i).applyMatrix4(T); this.p.push(_v.x, _v.y, _v.z);
      _v.fromBufferAttribute(N, i).applyMatrix3(_n).normalize(); this.n.push(_v.x, _v.y, _v.z);
      this.c.push(_c.r, _c.g, _c.b); this.m.push(mat);
      if (this.actor) { this.l.push(this.limb); this.v.push(...this.piv); this.t.push(this.tint); }
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.i.push(o + g.index.getX(i));
    else for (let i = 0; i < P.count; i++) this.i.push(o + i);
    return this;
  }
  // y is the BOTTOM of a box or post
  box(x, y, z, w, h, d, c, m = 0, ry = 0) { return this.add('box', x, y + h / 2, z, w, h, d, c, m, 0, ry); }
  post(x, y, z, r, h, c, m = 0, s = 'cyl6') { return this.add(s, x, y + h / 2, z, r, h, r, c, m); }
  ball(x, y, z, r, c, m = 0, sy = 1, sz = 1) { return this.add('ball', x, y, z, r, r * sy, r * sz, c, m); }
  // a straight rod between two points
  rod(a, b, r, c, m = 0) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B);
    const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()));
    return this.add(r < .0065 ? 'thread' : 'cyl6', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, r, L, r, c, m, e.x, e.y, e.z);
  }
  lathe(points, seg, x, y, z, c, m = 0, sx = 1, sz = 1) {
    return this.add(new THREE.LatheGeometry(points.map(([r, h]) => new THREE.Vector2(r, h)), seg), x, y, z, sx, 1, sz, c, m);
  }
  geometry() {
    const g = new THREE.BufferGeometry(), f = (n, a, s) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, s));
    f('position', this.p, 3); f('normal', this.n, 3); f('color', this.c, 3); f('aMat', this.m, 1);
    if (this.actor) { f('aLimb', this.l, 1); f('aPiv', this.v, 4); f('aTint', this.t, 1); }
    g.setIndex(this.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1));
    g.computeBoundingSphere();
    return g;
  }
  mesh() {
    const m = new THREE.Mesh(this.geometry(), kitMaterial);
    m.castShadow = m.receiveShadow = true;
    return m;
  }
  get triangles() { return this.i.length / 3; }
}
