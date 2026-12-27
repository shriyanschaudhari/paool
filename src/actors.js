// People, animals and vehicles. Each kind is one merged shape, drawn many times,
// with walking, wheels and gestures done on the graphics card.
import { crate, deeper, steer } from './space.js';
import { pickLevel } from './quality.js';
import * as THREE from 'three';
import { flesh, tube, blade, strand, PELT } from './flesh.js';
import { creature, lying, SPECIES } from './beasts.js';
import { Kit, M, actorMaterial, actorDepth, kitMaterial } from './kit.js';
import { clamp } from './geo.js';
import { motors, PAINT } from './motors.js';
import { roadster } from './cycle.js';

// ---------- how an animal's body bends, and how its coat takes the light ----------
// aGait for animals: x distance gone, y pace (0 still, 1 walk, 2 trot, 3 gallop), z how far the head is down, w below -5: alive, turned by w+10
const LIMBS = `
  if(l>=11){ float w=clamp((aLimb-float(l))*2.128,0.,1.),pace=A,amp=min(A,1.),tr=clamp(A-1.,0.,1.),ga=clamp(A-2.,0.,1.);float live=step(aGait.w,-5.);
    if(l<=18){ bool low=l>14;int g=low?l-15:l-11;float hip=max(.12,low?aPiv.z:aPiv.x),cyc=d*.645/hip;
      vec4 lag=mix(mix(vec4(.25,.75,0.,.5),vec4(.5,0.,0.,.5),tr),vec4(.42,.55,0.,.12),ga);float q=fract(cyc+(g==0?lag.x:g==1?lag.y:g==2?lag.z:lag.w)),du=mix(.62,.46,tr)-ga*.12;
      float sw=q<du?0.:(q-du)/(1.-du),th=q<du?mix(1.,-1.,q/du):mix(-1.,1.,sw*sw*(3.-2.*sw)),fl=sin(3.14159*sw);
      float ang=-th*(g<2?.36:.38)*(1.+.35*ga)*amp-(g<2?.22:.1)*fl*amp,kn=fl*(g<2?1.15:.72)*(1.+.3*tr)*amp;
      float rest=(1.-amp)*live*smoothstep(.55,.9,sin(uT*.21+d*3.+float(g)*1.7))*(g>1?1.:0.);ang-=rest*.16;kn+=rest*.5;
      if(low){p=rx(p,v.xy,kn*w);p=rx(p,v.zw,ang);}else p=rx(p,v.xy,ang*w); }
    else { float hip=max(.12,.88*(l==21||l==22?aPiv.z:aPiv.x)),beatp=d*.645/hip*12.566,W0=W*step(aGait.w,-5.)+.05*sin(beatp)*amp*(1.-ga)+.13*ga*sin(beatp*.5+1.)+.018*sin(uT*.9+d*3.);float yaw=live*(aGait.w+10.);
      if(l==19){p=rx(p,v.xy,W0*w);float c=cos(yaw*w),s=sin(yaw*w);p=vec3(p.x*c+(p.z-v.y)*s,p.y,v.y+(p.z-v.y)*c-p.x*s);}
      else if(l==20){float fl=uT*2.1+d*3.,k=(.35+.65*smoothstep(-.2,.7,sin(uT*.43+d*5.)));p=rx(p,v.xy,-(.06*sin(uT*.8+d)+.32*tr*amp)*w);p.x+=(1.-isN)*sin(fl+w*-1.1)*w*w*aPiv.z*k*.5;}
      else if(l==21){float sd=sign(position.x);p=rx(p,v.xy,-w*.5*pow(max(0.,sin(uT*1.9+d*7.+sd*1.3)),14.));p.x+=(1.-isN)*w*sd*.02*pow(max(0.,sin(uT*2.6+d*3.+sd)),20.);p=rx(p,v.zw,W0);float c=cos(yaw),s=sin(yaw);p=vec3(p.x*c+(p.z-v.w)*s,p.y,v.w+(p.z-v.w)*c-p.x*s);}
      else if(l==22){float ch=smoothstep(-.1,.3,sin(uT*.31+d*2.))*(1.-amp);p=rx(p,v.xy,(.022+.028*sin(uT*5.2+d))*ch*w);p.x+=(1.-isN)*.006*sin(uT*2.6+d)*ch*w;p=rx(p,v.zw,W0);float c=cos(yaw),s=sin(yaw);p=vec3(p.x*c+(p.z-v.w)*s,p.y,v.w+(p.z-v.w)*c-p.x*s);}
      else if(l==23){p=rx(p,v.xy,(.16*sin(uT*.7+d*2.)+.1)*w+.1*sin(uT*.37+d)*w*w);p.x+=(1.-isN)*.16*sin(uT*.53+d*4.)*w*w;}
      else if(l==24){p=rx(p,v.xy,(W0-.018)*w);float c=cos(yaw*w*.5),s=sin(yaw*w*.5);p=vec3(p.x*c+(p.z-v.y)*s,p.y,v.y+(p.z-v.y)*c-p.x*s);} } }
  if(isN<.5&&aGait.w<-5.&&(l==0||l>18))p.y+=.012*min(A,1.)*sin(d*8.)*(1.+2.*clamp(A-1.,0.,1.));
  if(isN<.5)p.y+=max(0.,aGait.w)*`;
const COAT = `{int cm=int(floor(vMat+.5));if(cm<=-5&&cm>=-8){float pd=length(fwidth(vP))+1e-5,V=clamp(dot(normalize(vViewPosition),normal),0.,1.);vec3 aN=abs(vN);
  float leg=vLimb>10.5&&vLimb<18.5?1.:0.,ac=aN.x>max(aN.y,aN.z)*.8?mix(vP.y,vP.z,leg):vP.x+(aN.z>aN.y?0.:0.),al=mix(vP.z*.8+vP.y*.5,vP.y,leg);if(aN.x<=max(aN.y,aN.z)*.8&&aN.z>aN.y)al=vP.y;
  if(cm==-5){float sh=clamp((vMat+5.)*2.5,0.,1.),wob=vn(vP.zy*7.)*.02*(1.+sh*2.);float a=vn(vec2((ac+wob)*mix(900.,520.,sh),al*mix(70.,40.,sh))),b=vn(vec2((ac+wob)*mix(320.,170.,sh)+7.,al*mix(34.,19.,sh))),e=vn(vec2(ac*22.,al*9.)+3.);float n1=1.-smoothstep(.0006,.0026,pd),n2=1.-smoothstep(.002,.009,pd);
    float h=((a-.5)*n1*.5+(b-.5)*n2*mix(.22,.6,sh))*mix(.7,1.1,sh);diffuseColor.rgb*=1.+h*.8+(e-.5)*.14;vec3 g0=dFdx(vViewPosition),g1=dFdy(vViewPosition);vec2 dh=vec2(dFdx(h),dFdy(h))*mix(.0006,.0016,sh)*(n1+n2);vec3 r1=cross(g1,normal),r2=cross(normal,g0);float dt=dot(g0,r1);normal=normalize(abs(dt)*normal-sign(dt)*(dh.x*r1+dh.y*r2)*1.);
    diffuseColor.rgb*=1.+mix(.15,.4,sh)*pow(1.-V,3.);roughnessFactor=mix(.5,.72,sh)+.15*e;}
  else if(cm==-7){float w1=vn(vP.zy*vec2(24.,60.)+vP.x*31.),w2=vn(vP.zy*vec2(95.,140.)+vP.x*80.),n2=1.-smoothstep(.003,.014,pd);float h=(w1-.5)*.7+(w2-.5)*.6*n2;diffuseColor.rgb*=1.+h*.4;vec3 g0=dFdx(vViewPosition),g1=dFdy(vViewPosition);vec2 dh=vec2(dFdx(h),dFdy(h))*.004*(1.-smoothstep(.004,.03,pd));vec3 r1=cross(g1,normal),r2=cross(normal,g0);float dt=dot(g0,r1);normal=normalize(abs(dt)*normal-sign(dt)*(dh.x*r1+dh.y*r2));roughnessFactor=.5+.25*w1;}
  else if(cm==-6){vec2 q=vec2(vP.z+abs(vP.x)*.3,vP.y+vP.z*.35)/vFine;q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q)-.5;float e=smoothstep(.55,.2,length(vec2(f.x,f.y*.9+.15))),n1=1.-smoothstep(.0015,.007,pd);float bar=vn(vec2((f.x)*26.+q.x,q.y*3.));diffuseColor.rgb*=mix(1.,.7+.36*e+.14*bar,n1);diffuseColor.rgb*=1.+.3*pow(1.-V,3.);roughnessFactor=.45;}
  else {diffuseColor.rgb*=.86+.3*vn(vP.xy*vec2(330.,20.)+vP.z*90.);roughnessFactor=.45;} }}`;
for (const [mat, actor] of [[actorMaterial, true], [kitMaterial, false]]) { const was = mat.onBeforeCompile; if (actor) mat.onBeforeCompile = (s) => { was(s); s.vertexShader = s.vertexShader.replace('if(isN<.5)p.y+=aGait.w*', LIMBS).replace('varying float vMat;', 'varying float vMat;varying float vLimb;varying float vFine;').replace('vMat=aMat;', 'vMat=aMat;vLimb=aLimb;vFine=aLimb>10.5&&aMat<-5.5?max(.006,aPiv.x*.075):.02;'); s.fragmentShader = s.fragmentShader.replace('varying float vMat;', 'varying float vMat;varying float vLimb;varying float vFine;').replace('#include <lights_physical_fragment>', COAT + '\nif(!(dot(normal,normal)>.25&&dot(normal,normal)<4.))normal=vec3(0.,0.,1.);diffuseColor.rgb=clamp(diffuseColor.rgb,0.,1.);\n#include <lights_physical_fragment>').replace('#include <opaque_fragment>', 'if(!(dot(outgoingLight,vec3(1.))<400.))outgoingLight=diffuseColor.rgb*.3; // never let one bad pixel glow\n#include <opaque_fragment>'); }; }
{ const was = actorDepth.onBeforeCompile; actorDepth.onBeforeCompile = (s) => { was(s); s.vertexShader = s.vertexShader.replace('if(isN<.5)p.y+=aGait.w*', LIMBS); }; }
// which coat is being made, and how finely: set while the shapes are built
export const make = { coat: 0, q: 1 };
const one = (k, ...names) => creature(k, SPECIES[names[make.coat % names.length]], make.q);
export const COATS = { cow: 2, cowLie: 3, dog: 3, dogLie: 3, goat: 2, horse: 4, horseman: 4, bullockCart: 1, cat: 1 };

const W = '#ece4d2', GOLD = '#c79a3b', IRON = '#3a3835';

// ---------- people ----------
// o: { f (woman), kid, skin, hair, lower, upper, head, c1, c2, c3, face, prop, sit:'chair'|'floor' }
// people on and around vehicles are noted here and drawn with real bodies by the crowd
export const cast = { on: false, list: [] };
export function person(k, o = {}) {
  if (cast.on) { cast.list.push({ m: k.X.clone(), o }); return; }
  const f = !!o.f, skin = o.skin || '#8d5a3b', hair = o.hair || '#17110e', c1 = o.c1 || W, c2 = o.c2 || W, c3 = o.c3 || '#a33b2a';
  const drop = o.sit === 'chair' ? 0.42 : o.sit === 'floor' ? 0.78 : 0;
  const limb = (n, p, fn) => (o.sit ? fn(k) : k.part(n, p, fn));
  const tint = (fn) => { k.tint = 1; fn(); k.tint = 0; };
  const leg = (r1, r2, c, m, end = 0.07, border) => {
    for (const s of [-1, 1]) {
      const L = s < 0;
      if (o.sit === 'chair') {
        k.rod([s * .09, .5, 0], [s * .1, .5, .42], r1, c, m); k.ball(s * .1, .5, .42, r1 * .98, c, m);
        k.rod([s * .1, .5, .42], [s * .1, end, .45], r2, c, m); foot(s * .1, .47); continue;
      }
      if (o.sit === 'floor') {
        k.rod([s * .08, .13, .02], [s * .34, .14, .3], r1, c, m); k.ball(s * .34, .14, .3, r1, c, m);
        k.rod([s * .34, .13, .3], [-s * .06, .08, .36], r2, c, m); continue;
      }
      limb(L ? 3 : 4, [.92, 0], () => { k.rod([s * .085, .95, 0], [s * .092, .5, .005], r1, c, m); });
      limb(L ? 5 : 6, [.5, 0, .92, 0], () => {
        k.ball(s * .092, .5, .005, r1 * .92, c, m);
        if (end > .12) k.rod([s * .092, .5, 0], [s * .092, .08, -.01], .043, skin, M.skin);
        k.rod([s * .092, .5, .003], [s * .092, end, -.008], r2, c, m);
        if (border) k.post(s * .092, end, -.008, r2 * 1.12, .035, border, M.cloth);
        foot(s * .092, .03);
      });
    }
  };
  const foot = (x, z) => { k.add('ball', x, .035, z + .03, .043, .035, .115, o.shoe || skin, o.shoe ? M.gloss : M.skin); if (o.sandal) k.box(x, 0, z + .03, .09, .015, .24, '#4a2f1d', M.wood); };
  const lo = o.lower || 'dhoti';
  if (lo === 'dhoti') { leg(.098, .068, c1, M.cloth, .27); }
  else if (lo === 'short') leg(.095, .06, c1, M.cloth, .44);
  else if (lo === 'kashta') tint(() => leg(.118, .092, '#fff', M.cloth, .09, o.border || GOLD));
  else if (lo === 'trouser') leg(.088, .066, c1, M.cloth, .06);
  else if (lo === 'salwar') tint(() => leg(.115, .07, '#fff', M.cloth, .08));
  else leg(.075, .05, skin, M.skin);

  k.at(0, -drop, 0, 0, () => {
    if (lo === 'dhoti' && !o.sit) { k.box(0, .4, .075, .11, .52, .035, c1, M.cloth); k.add('ball', 0, .93, 0, .15, .1, .115, c1, M.cloth); }
    if (lo === 'kashta') tint(() => { k.add('ball', 0, .92, 0, .178, .16, .14, '#fff', M.cloth); if (!o.sit) { k.box(0, .3, .085, .1, .6, .04, '#fff', M.cloth); k.box(0, .3, -.1, .09, .6, .03, '#fff', M.cloth); } });
    if (lo === 'short' || lo === 'trouser' || lo === 'salwar') k.add('ball', 0, .93, 0, .148, .1, .112, lo === 'salwar' ? c2 : c1, M.cloth);
    if (lo === 'hide') k.lathe([[.15, .98], [.165, .85], [.2, .64]], 14, 0, 0, 0, '#6d4a30', M.earth, 1, .78);
    if (lo === 'wrap') k.lathe([[.145, 1], [.17, .85], [.2, .5], [.2, .46]], 16, 0, 0, 0, c1, M.cloth, 1, .76);
    if (lo === 'sari' && !o.sit) tint(() => k.part(10, [1, 0], () => { k.lathe([[.14, 1.0], [.178, .86], [.19, .55], [.225, .1]], 20, 0, 0, 0, '#fff', M.cloth, 1, .8); k.lathe([[.228, .1], [.232, .05]], 20, 0, 0, 0, o.border || GOLD, M.cloth, 1, .8); k.box(.02, .12, .165, .12, .8, .03, '#fff', M.cloth); }));
    if (lo === 'sari' && o.sit) tint(() => k.add('ball', 0, .9, .16, .24, .14, .3, '#fff', M.cloth));

    // body
    const bare = o.upper === 'bare' || !o.upper, bc = bare ? skin : c2, bm = bare ? M.skin : M.cloth;
    if (!bare && o.tintUpper) k.tint = 1;
    k.lathe(f ? [[0, .9], [.145, .92], [.125, 1.06], [.142, 1.22], [.15, 1.33], [.1, 1.43], [.05, 1.47]] : [[0, .9], [.145, .92], [.14, 1.06], [.166, 1.24], [.172, 1.35], [.11, 1.44], [.052, 1.48]], 16, 0, 0, 0, o.tintUpper ? '#fff' : bc, bm, 1, .64);
    if (f) for (const s of [-1, 1]) k.add('ball', s * .06, 1.26, .078, .056, .054, .045, bc, bm);
    k.tint = 0;
    if (o.upper === 'choli') k.lathe([[.126, 1.04], [.124, 1.12]], 14, 0, 0, 0, skin, M.skin, 1.02, .66);
    if (['angarkha', 'jama', 'kurta', 'coat'].includes(o.upper)) {
      const e = { angarkha: .46, jama: .3, kurta: .56, coat: .66 }[o.upper], w = o.upper === 'jama' ? .3 : .2;
      if (!o.sit) { if (o.tintUpper) k.tint = 1; k.lathe([[.143, 1], [.165, .88], [w, e]], 18, 0, 0, 0, o.tintUpper ? '#fff' : c2, M.cloth, 1, .72); k.tint = 0; }
      if (o.upper === 'coat') { k.box(0, .95, .108, .012, .44, .012, '#1b1b1b', M.plain); for (let i = 0; i < 4; i++) k.ball(.02, 1.0 + i * .1, .114, .009, GOLD, M.gloss); }
      else if (o.upper !== 'kurta') { k.lathe([[.15, .95], [.16, 1.0], [.15, 1.06]], 16, 0, 0, 0, c3, M.cloth, 1.03, .7); k.rod([-.11, 1.38, .075], [.08, 1.08, .112], .009, c3, M.cloth); }
    }
    if (o.upper === 'uparna' || o.shawl) { k.rod([-.15, 1.43, .02], [.12, 1.02, .115], .04, o.shawl || c3, M.cloth); k.rod([-.15, 1.43, -.02], [-.1, .92, -.12], .045, o.shawl || c3, M.cloth); }
    if (o.belt) { k.lathe([[.152, .96], [.156, 1.02]], 16, 0, 0, 0, '#2b1c12', M.gloss, 1.02, .7); k.rod([-.15, 1.4, .06], [.13, .98, .1], .016, '#d9d2bf', M.cloth); }
    if (f && (lo === 'kashta' || lo === 'sari')) tint(() => { k.rod([.13, 1.0, .09], [-.12, 1.4, .07], .055, '#fff', M.cloth); k.part(10, [1.4, -.05], () => { k.box(-.1, .72, -.115, .2, .7, .025, '#fff', M.cloth, .1); k.box(-.1, .7, -.117, .205, .05, .028, o.border || GOLD, M.cloth, .1); }); });
    if (o.upper === 'kameez') { tint(() => k.lathe([[.14, 1], [.165, .86], [.205, .5]], 18, 0, 0, 0, '#fff', M.cloth, 1, .74)); k.rod([-.13, 1.42, .05], [-.15, .8, .1], .03, c3, M.cloth); k.rod([.13, 1.42, .05], [.15, .85, .1], .03, c3, M.cloth); }
    if (o.jewel) { k.add('ring', 0, 1.41, .02, .085, .085, .085, GOLD, M.gloss, 1.25); k.add('ring', 0, 1.36, .035, .1, .1, .1, GOLD, M.gloss, 1.1); }
    if (o.beads) k.add('ring', 0, 1.36, .035, .1, .1, .12, '#c9b48a', M.plain, 1.1);

    // arms
    const sleeve = bare ? 0 : o.upper === 'choli' || o.upper === 'tee' || o.upper === 'shirt' || o.upper === 'blouse' ? 1 : 2, sx = f ? .168 : .192;
    for (const s of [-1, 1]) {
      const up = o.prop === 'headpot' && s > 0, hold = (o.prop && s > 0 && o.prop !== 'headpot') || o.sit;
      const el = up ? [s * .3, 1.55, .02] : [s * (sx + .045), 1.14, hold ? .02 : -.015], ha = up ? [s * .13, 1.83, .03] : hold ? [s * (sx - .01), 1.08, .27] : [s * (sx + .04), .89, .055];
      const draw = () => {
        const sc = sleeve ? c2 : skin; if (sleeve && o.tintUpper) k.tint = 1;
        k.ball(s * sx, 1.385, 0, sleeve ? .054 : .047, sleeve && o.tintUpper ? '#fff' : sc, sleeve ? M.cloth : M.skin);
        k.rod([s * sx, 1.385, 0], el, sleeve ? .046 : .037, sleeve && o.tintUpper ? '#fff' : sc, sleeve ? M.cloth : M.skin);
        if (sleeve === 2) { k.rod(el, ha, .038, o.tintUpper ? '#fff' : sc, M.cloth); k.ball(...el, .043, o.tintUpper ? '#fff' : sc, M.cloth); }
        k.tint = 0;
        if (sleeve < 2) { k.rod(el, ha, .03, skin, M.skin); k.ball(...el, .034, skin, M.skin); }
        k.add('ball', ha[0], ha[1] - (up ? -.04 : .035), ha[2] + .015, .026, .05, .033, skin, M.skin);
        if (f && o.bangle !== 0) for (let i = 0; i < 3; i++) k.add('ring', ha[0] + (el[0] - ha[0]) * (.12 + i * .06), ha[1] + (el[1] - ha[1]) * (.12 + i * .06), ha[2] + (el[2] - ha[2]) * (.12 + i * .06), .036, .036, .036, o.bangle || '#2f7d46', M.gloss, 1.5);
        if (s > 0 && o.prop) prop(k, o.prop, ha);
      };
      if (up || o.sit) draw(); else limb(s < 0 ? 1 : 2, [1.385, 0], draw);
    }

    // head
    k.rod([0, 1.44, -.005], [0, 1.54, .005], .046, skin, M.skin);
    k.add('ball', 0, 1.625, 0, .083, .112, .097, skin, M.skin);
    k.add('ball', 0, 1.565, .03, .056, .05, .06, skin, M.skin);
    k.add('ball', 0, 1.612, .1, .015, .025, .02, skin, M.skin); k.ball(0, 1.6, .113, .013, skin, M.skin, .8);
    for (const s of [-1, 1]) {
      k.add('ball', s * .033, 1.637, .081, .0165, .0095, .012, '#f2ece2', M.gloss); k.ball(s * .033, 1.637, .0905, .0065, '#1c120c', M.gloss);
      k.add('box', s * .034, 1.657, .09, .036, .006, .012, hair, M.plain, 0, 0, -s * .12); k.add('ball', s * .084, 1.625, 0, .013, .027, .02, skin, M.skin);
      if (f && o.jewel) k.ball(s * .087, 1.592, .004, .011, GOLD, M.gloss);
    }
    k.add('ball', 0, 1.563, .087, .025, .007, .01, f ? '#8c3a36' : '#6e3d30', M.skin);
    if (o.face?.includes('m')) { k.add('ball', 0, 1.581, .099, .034, .0085, .013, hair, M.plain); for (const s of [-1, 1]) k.add('ball', s * .036, 1.584, .089, .016, .007, .01, hair, M.plain, 0, 0, s * .45); }
    if (o.face?.includes('b')) k.add('ball', 0, 1.542, .037, .061, .058, .06, o.grey ? '#cfc9bf' : hair, M.plain);
    if (o.face?.includes('d')) k.ball(0, 1.675, .092, .0075, '#b3202a', M.plain);
    if (o.face?.includes('t')) k.box(0, 1.655, .093, .009, .045, .006, '#c43b22', M.plain);
    if (o.face?.includes('g')) for (const s of [-1, 1]) { k.add('ring', s * .034, 1.635, .1, .021, .021, .021, '#1d1d1d', M.gloss); k.rod([s * .054, 1.637, .1], [s * .086, 1.637, 0], .003, '#1d1d1d', M.gloss); }
    head(k, o, hair, c3, f);
  });
}

function head(k, o, hair, c, f) {
  const h = o.head || 'hair', H = (s = 1) => k.add('dome', 0, 1.628, -.013, .091 * s, .112 * s, .104 * s, hair, M.plain, -.22);
  if (h === 'bald') { k.rod([0, 1.7, -.07], [0, 1.6, -.12], .013, hair, M.plain); return; }
  if (h !== 'jire' && h !== 'helmet') { H(); k.add('ball', 0, 1.62, -.035, .083, .1, .083, hair, M.plain); }
  if (h === 'wild') { k.add('blob', 0, 1.65, -.035, .115, .125, .11, hair, M.leaf); }
  if (f && h !== 'veil' && h !== 'short' && h !== 'wild') {
    if (h === 'plait') { for (let i = 0; i < 6; i++) k.ball(0, 1.56 - i * .075, -.115 - (i ? .012 : 0), .03 - i * .002, hair, M.plain); }
    else { k.ball(0, 1.6, -.125, .05, hair, M.plain); if (o.gajra !== 0) k.add('thick', 0, 1.6, -.12, .047, .047, .035, '#f4f0e2', M.leaf, .15); }
  }
  if (h === 'veil') { k.tint = 1; k.add('ball', 0, 1.64, -.03, .103, .124, .115, '#fff', M.cloth); k.box(0, 1.3, -.115, .2, .33, .03, '#fff', M.cloth); k.tint = 0; k.add('ball', 0, 1.622, .02, .081, .1, .088, o.skin || '#8d5a3b', M.skin); }
  if (h === 'pheta') { for (let i = 0; i < 4; i++) k.add('thick', 0, 1.688 + i * .022, -.012, .092 - i * .013, .101 - i * .013, .075, c, M.cloth, 1.57 + (i % 2 ? .13 : -.13), 0, i * .4); k.ball(0, 1.765, -.012, .05, c, M.cloth, .6); k.part(10, [1.7, -.1], () => k.box(.03, 1.4, -.13, .055, .32, .012, c, M.cloth)); }
  if (h === 'pagdi') { k.add('ball', 0, 1.735, -.015, .105, .05, .115, c, M.cloth); for (let i = 0; i < 3; i++) k.add('thick', 0, 1.705 + i * .017, -.012, .1 - i * .005, .112 - i * .006, .05, c, M.cloth, 1.57 + .08 * (i - 1), 0, i); k.add('ball', .055, 1.775, .045, .03, .035, .03, c, M.cloth); k.rod([-.08, 1.72, .08], [.07, 1.76, .075], .01, GOLD, M.gloss); }
  if (h === 'turban') { for (let i = 0; i < 3; i++) k.add('thick', 0, 1.69 + i * .03, -.02, .098 - i * .012, .106 - i * .012, .1, c, M.cloth, 1.45 + i * .1, 0, i); k.ball(0, 1.77, -.04, .06, c, M.cloth); }
  if (h === 'jire') { H(); k.add('thick', 0, 1.695, -.01, .092, .102, .09, c, M.cloth, 1.57); k.add('cone', 0, 1.79, -.03, .083, .19, .09, c, M.cloth, -.35); k.add('ring', 0, 1.715, -.005, .102, .112, .102, '#f3ecd8', M.gloss, 1.57); for (let i = 0; i < 6; i++) k.ball(.085, 1.7 - i * .02, .06, .008, '#f7f2e4', M.gloss); k.rod([.03, 1.73, .09], [.035, 1.84, .06], .006, GOLD, M.gloss); }
  if (h === 'gandhi') { k.add('taper', 0, 1.735, -.012, .094, .075, .118, '#f3efe4', M.cloth); }
  if (h === 'cap') { k.add('dome', 0, 1.655, -.01, .1, .09, .108, c, M.cloth); k.add('ball', 0, 1.67, .12, .06, .008, .05, c, M.cloth); }
  if (h === 'topi') k.add('taper', 0, 1.72, -.012, .09, .07, .1, c, M.cloth);
  if (h === 'sola' && !o.cork) { k.add('dome', 0, 1.67, -.01, .115, .115, .13, '#d8cba6', M.cloth); k.add('cyl', 0, 1.672, -.005, .165, .012, .19, '#d8cba6', M.cloth); k.add('thick', 0, 1.69, -.01, .115, .13, .02, '#8a7a55', M.cloth, 1.57); }
  if (h === 'sola' && o.cork) { k.add('dome', 0, 1.665, -.012, .106, .135, .122, '#cfc6ae', M.cloth); k.add('cyl', 0, 1.662, -.018, .142, .010, .172, '#c6bca2', M.cloth); k.add('thick', 0, 1.690, -.012, .108, .124, .02, '#b3a88a', M.cloth, 1.57); k.ball(0, 1.802, -.012, .012, '#b3a88a', M.cloth); }
  if (h === 'shako') { k.post(0, 1.68, -.01, .1, .2, '#17171b', M.cloth, 'cyl'); k.add('ball', 0, 1.69, .11, .06, .008, .04, '#111', M.gloss); k.ball(0, 1.82, .1, .024, GOLD, M.gloss); }
  if (h === 'helmet') { k.add('ball', 0, 1.66, -.01, .125, .135, .14, c, M.gloss); k.add('box', 0, 1.635, .115, .16, .07, .05, '#20262b', M.glass); }
  if (h === 'steel') { k.add('dome', 0, 1.65, -.01, .1, .13, .11, '#8b8d8e', M.metal); k.post(0, 1.77, -.01, .008, .08, '#8b8d8e', M.metal); k.lathe([[.098, 1.66], [.105, 1.52]], 14, 0, 0, -.03, '#6f7172', M.metal, 1, .95); }
}

function prop(k, n, [x, y, z]) {
  if (n === 'headpot') { k.add('thick', 0, 1.755, 0, .06, .06, .06, '#8a6b45', M.cloth, 1.57); k.lathe([[0, 0], [.09, .02], [.13, .1], [.11, .19], [.05, .23], [.075, .26]], 14, 0, 1.76, 0, '#b0713a', M.metal); }
  if (n === 'stick') k.rod([x, y + .35, z + .02], [x + .03, y - 1.02, z + .05], .014, '#6b4a2c', M.wood);
  if (n === 'spear') { k.rod([x, y + 1.05, z], [x, y - 1.0, z], .014, '#6b4a2c', M.wood); k.add('cone', x, y + 1.13, z, .024, .18, .012, '#a9adb0', M.metal); }
  if (n === 'sword') { k.box(x, y - .03, z + .4, .012, .045, .72, '#c3c7ca', M.metal); k.add('ball', x, y - .01, z + .03, .05, .055, .02, GOLD, M.metal); }
  if (n === 'gun') { k.rod([x, y - .02, z - .3], [x - .03, y + .25, z + .85], .016, IRON, M.metal); k.box(x, y - .12, z - .38, .035, .12, .32, '#54321c', M.wood); }
  if (n === 'torch') { k.rod([x, y - .15, z], [x, y + .5, z + .06], .018, '#54321c', M.wood); k.add('blob', x, y + .6, z + .07, .06, .12, .06, '#ff9a3d', M.lamp); }
  if (n === 'umbrella') { k.rod([x, y, z], [x, y + 1.02, z], .008, IRON, M.metal); k.add('dome', x, y + .82, z, .48, .22, .48, '#1b1c20', M.cloth); }
  if (n === 'basket') { k.lathe([[.12, 0], [.19, .13]], 14, x - .19, y - .03, z + .06, '#a8803f', M.thatch); for (let i = 0; i < 6; i++) k.ball(x - .19 + .08 * Math.cos(i), y + .09, z + .06 + .08 * Math.sin(i), .05, ['#c8452c', '#e0a236', '#5c8f36'][i % 3], M.gloss); }
  if (n === 'phone') k.box(x - .02, y + .01, z + .06, .07, .14, .009, '#11151a', M.gloss, .2);
  if (n === 'bag') { k.rod([x, y, z], [x, y - .12, z], .006, '#333', M.cloth); k.box(x, y - .47, z, .08, .34, .26, '#e7dfc7', M.cloth); }
  if (n === 'paper') k.box(x - .16, y - .02, z + .08, .36, .3, .008, '#e9e2cd', M.plain);
  if (n === 'stone') k.add('blob', x, y - .02, z + .05, .045, .075, .03, '#5a5650', M.stone);
  if (n === 'hammer') { k.rod([x, y, z - .05], [x, y + .06, z + .26], .012, '#6b4a2c', M.wood); k.box(x, y + .02, z + .24, .04, .09, .04, IRON, M.metal); }
  if (n === 'broom') { k.rod([x, y, z], [x, y - .55, z + .25], .018, '#a8803f', M.thatch); k.add('cone', x, y - .72, z + .33, .1, .35, .06, '#b99550', M.thatch); }
  if (n === 'flag') { k.rod([x, y - .7, z], [x, y + 1.5, z], .014, '#6b4a2c', M.wood); k.part(10, [y + 1.2, z], () => { k.add('box', x + .3, y + 1.32, z, .6, .2, .01, '#e07a1c', M.cloth, 0, 0, -.16); k.add('box', x + .22, y + 1.12, z, .44, .2, .01, '#e07a1c', M.cloth, 0, 0, .16); }); }
  if (n === 'taal') { k.add('cyl', x - .1, y, z + .02, .06, .012, .06, GOLD, M.metal, 1.57); k.add('cyl', x - .1, y, z + .06, .06, .012, .06, GOLD, M.metal, 1.57); }
  if (n === 'drum') { k.add('cyl', x - .19, y - .1, z + .02, .19, .42, .19, '#b5482c', M.wood, 0, 0, 1.57); for (const s of [-1, 1]) k.add('cyl', x - .19 + s * .215, y - .1, z + .02, .2, .02, .2, '#eadfc4', M.cloth, 0, 0, 1.57); }
}

// ---------- animals ----------
export function quad(k, o) {
  const { h = 1, l = 1.4, w = .28, c = '#d9d0bf', m = M.earth } = o, y = h * .78, r = l / 2;
  k.add('ball', 0, y, 0, w, w * 1.02, r * .86, c, m); k.add('ball', 0, y + w * .1, r * .5, w * .92, w * 1.05, r * .42, c, m); k.add('ball', 0, y + .02, -r * .55, w * .94, w * .98, r * .4, c, m);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.part(sx * sz > 0 ? 8 : 9, [y - w * .3, sz * r * .62], () => {
    const x = sx * w * .58, z = sz * r * .62;
    k.rod([x, y - w * .2, z], [x, y * .5, z + sz * .02], w * .3, c, m); k.rod([x, y * .5, z + sz * .02], [x, .05, z], w * .17, c, m); k.post(x, 0, z + .01, w * .2, .07, '#2a221b', M.plain);
  });
  const nz = r * .8, hz = nz + (o.neck || .34), hy = y + (o.up ?? .3);
  k.rod([0, y + w * .2, nz * .85], [0, hy, hz], w * .48, c, m);
  k.add('ball', 0, hy, hz + .06, w * .43, w * .46, w * .62, c, m); k.add('ball', 0, hy - .07 - (o.snout || 0) * .3, hz + .2 + (o.snout || 0), w * .28, w * .28, w * .55, o.muzzle || c, m);
  for (const s of [-1, 1]) { k.add('ball', s * w * .52, hy + .04, hz, .1, .035, .05, c, m, 0, 0, s * .5); k.ball(s * w * .36, hy + .03, hz + .17, .016, '#0f0b08', M.gloss); }
  if (o.horn) for (const s of [-1, 1]) { k.rod([s * .07, hy + .1, hz], [s * .17, hy + .3 * o.horn, hz - .03], .02, '#4b4239', M.plain); k.rod([s * .17, hy + .3 * o.horn, hz - .03], [s * .13, hy + .52 * o.horn, hz + .03], .013, '#3a322a', M.plain); }
  if (o.hump) k.add('ball', 0, y + w * 1.02, r * .42, w * .4, w * .5, w * .62, c, m);
  if (o.mane) { for (let i = 0; i < 6; i++) k.add('ball', 0, y + .28 + (hy - y - .1) * i / 5, nz * .8 + (hz - nz * .8) * i / 5 - .1, .03, .11, .07, o.mane, M.plain); }
  k.part(10, [y, -r * .85], () => { k.rod([0, y + .05, -r * .88], [0, y * .5, -r * 1.05], .022, o.mane || c, m); k.add('ball', 0, y * .45, -r * 1.06, .045, .14, .045, o.mane || '#2a221b', M.plain); });
}
const rope = (k, pts, c = '#8a744c', r = .009, x = {}) => tube(k, pts.map((p) => [...p, r]), c, M.cloth, { sides: 5, smooth: 4, ...x }), HEADP = (S) => [S.nod[0] * S.H, S.nod[1] * S.H, S.hind[0][0] * S.H, 0], onHead = (S) => ({ limb: 19, piv: HEADP(S), wt: [1, 1] });
// a working bullock: nose rope, painted and brass-tipped horns, a string of bells
const bullock = (k, c = 0) => { const S = c ? SPECIES.khillar2 : SPECIES.khillar, N = { ...S, nod: S.nod || [S.neck[0][0], S.neck[0][1]] }, H = S.H, h = onHead(N), q = make.q; creature(k, S, q); if (q > 1) return; for (const s of [-1, 1]) { tube(k, S.horn.slice(0, 3).map(([x, y, z, r]) => [s * x * H, y * H, z * H, r * H * 1.05]), c ? '#a8332a' : '#2f6a4a', M.gloss, { sides: 10, smooth: 5, ...h }); const t = S.horn.at(-1); k.part(19.47, HEADP(N), () => k.ball(s * t[0] * H, t[1] * H, t[2] * H, .016, GOLD, M.metal)); rope(k, [[s * .03, .85 * H, 1.03 * H], [s * .085, .93 * H, .9 * H], [s * .1, 1.05 * H, .74 * H], [s * .06, 1.11 * H, .7 * H]], '#c9b27c', .007, h); }
  rope(k, [[-.1, 1.02 * H, .56 * H], [-.12, .8 * H, .53 * H], [0, .665 * H, .56 * H], [.12, .8 * H, .53 * H], [.1, 1.02 * H, .56 * H]], '#7a2a1c', .013, { limb: 19, piv: HEADP(N), wt: [.5, .5] }); k.part(19.24, HEADP(N), () => { for (let i = -3; i <= 3; i++) k.ball(i * .032, (.672 + i * i * .009) * H, .57 * H, .015, GOLD, M.metal); }); };
const horse = (k, coat) => { const S = SPECIES[coat || ['bay', 'grey', 'chestnut', 'dark'][make.coat % 4]]; creature(k, S, make.q); return S; };
// bridle, breast strap, girth and a quilted saddle; the cavalry kind is leather with a cloth beneath
function tack(k, S, { cloth = '#8c2b22', trim = GOLD, leather = '#4a2a18', army = 0, harness = 0 } = {}) {
  k.meta = { ...k.meta, graze: 0, look: .05, kind: 'ridden' }; const H = S.H, h = { limb: 19, piv: HEADP(S), wt: [1, 1] }, L = (pts, r = .011, x = {}, c = leather) => tube(k, pts.map(([X, y, z]) => [X * H, y * H, z * H, r]), c, M.gloss, { sides: 6, smooth: 4, flat: .4, ...x }), q = make.q; if (q > 1) { if (!harness) k.add('ball', 0, .83 * H, -.06 * H, .3, .2, .3, cloth, M.cloth); return; }
  for (const s of [-1, 1]) { L([[s * .03, 1.0, .985], [s * .052, 1.09, .87], [s * .066, 1.17, .775], [s * .058, 1.255, .69], [0, 1.29, .67]], .01, h); L([[0, 1.275, .775], [s * .045, 1.25, .765], [s * .066, 1.17, .77]], .01, h); k.part(19.47, m4(HEADP(S)), () => { k.add('ring', s * .047 * H, 1.0 * H, .975 * H, .02, .02, .02, '#b9b4a8', M.metal, 0, 1.57); k.ball(s * .06 * H, 1.24 * H, .755 * H, .014, trim, M.metal); }); }
  L([[-.048, 1.09, .885], [-.03, 1.125, .925], [0, 1.135, .935], [.03, 1.125, .925], [.048, 1.09, .885]], .01, h);
  if (!harness) for (const s of [-1, 1]) L([[s * .04, 1.0, .97], [s * .1, 1.0, .72], [s * .11, 1.03, .45], [s * .05, 1.1, .16]], .008, { ...h, wt: [1, 0] });
  if (!harness) { drape(k, .21 * H, -.36 * H, (z) => (.735 + .06 * Math.max(0, z / H)) * H, .186 * H, .232 * H, 1.5, cloth, trim);
    k.add('ball', 0, .955 * H, -.1 * H, .15, .045, .27, army ? leather : '#5d241c', army ? M.gloss : M.cloth); k.add('ball', 0, .985 * H, .075 * H, .11, .07, .05, army ? leather : trim, army ? M.gloss : M.cloth); k.add('ball', 0, .99 * H, -.27 * H, .14, .075, .05, army ? leather : trim, army ? M.gloss : M.cloth); L([[-.17, .72, .02], [-.13, .54, .03], [0, .495, .03], [.13, .54, .03], [.17, .72, .02]], .02);
    for (const s of [-1, 1]) { L([[s * .15, .93, -.02], [s * .205, .7, .0], [s * .2, .5, .03]], .009); k.add('ring', s * .2 * H, .455 * H, .03 * H, .05, .062, .05, '#a8a298', M.metal, 0, 1.2); k.box(s * .2 * H, .41 * H, .03 * H, .07, .012, .1, '#a8a298', M.metal); } }
  L([[-.17, .76, .16], [-.16, .72, .36], [-.09, .69, .485], [0, .685, .51], [.09, .69, .485], [.16, .72, .36], [.17, .76, .16]], harness ? .022 : .012); if (!army && !harness) for (let i = -3; i <= 3; i++) { strand(k, [i * .034 * H, .68 * H, (.51 - i * i * .009) * H], [0, -1, .1], .09, .011, i % 2 ? '#c79a3b' : '#a42a22', { n: { x: 0, y: 0, z: 1 }, droop: 0, seg: 2 }); }
}
const m4 = (a) => [...a];
// a cloth lying over a back: front z, back z, middle height, half width, half height, how far round it hangs
function drape(k, z0, z1, yc, rx, ry, ang, cloth, trim, { nz = 14, nx = 20, wave = .012, thick = 2 } = {}) { const o = k.p.length / 3, c = new THREE.Color(cloth), t = new THREE.Color(trim), v = new THREE.Vector3(), n3 = new THREE.Matrix3().getNormalMatrix(k.X); for (let i = 0; i <= nz; i++) for (let j = 0; j <= nx; j++) { const a = (j / nx - .5) * 2, w = Math.abs(a), z = z0 + (z1 - z0) * i / nz, A = a * ang, y = yc(z), f = wave * sq(w) * Math.sin(z * 19 + a * 3), hem = w > .93 || i < 1 || i >= nz, band = w > .8 && w < .87 || i === thick || i === nz - thick; v.set(Math.sin(A) * rx + Math.sign(a) * f, y + Math.cos(Math.min(1.45, w * ang)) * ry - Math.max(0, w * ang - 1.45) * ry, z); if (w * ang > 1.3) v.x = Math.sign(a) * (rx * Math.sin(1.3) + f + (w * ang - 1.3) * rx * .06); v.applyMatrix4(k.X); k.p.push(v.x, v.y, v.z); v.set(Math.sin(A), Math.max(0, Math.cos(A)), Math.cos(z * 19 + a * 3) * wave * 14 * w * w).normalize().applyMatrix3(n3); k.n.push(v.x, v.y, v.z); const cc = hem || band ? t : c, h = .82 + .2 * Math.cos(A) + .1 * Math.cos(z * 19 + a * 3) * w; k.c.push(cc.r * h, cc.g * h, cc.b * h); k.m.push(M.cloth); if (k.actor) { k.l.push(0); k.v.push(0, 0, 0, 0); k.t.push(0); } } for (let i = 0; i < nz; i++) for (let j = 0; j < nx; j++) { const a = o + i * (nx + 1) + j, b = a + nx + 1; z1 < z0 ? k.i.push(a, a + 1, b, a + 1, b + 1, b, a, b, a + 1, a + 1, b, b + 1) : k.i.push(a, b, a + 1, a + 1, b, b + 1); } }
const sq = (x) => x * x;
export function elephant(k, o = {}) {
  const q = make.q, c = '#6f675f', nk = [2.2, 1.0, 1.5, 0], tr = [2.1, 1.95, 1.5, 0], P = [], B = (a, b, r, s2, x = {}) => P.push({ a, b, r, s: s2, tag: 'body', ...x }), head = { limb: 19, piv: nk, wt: [1, 1], tag: 'head' };
  B([0, 1.72, .92], [0, 1.78, .35], .6, .77, { q: [.86, 1] }); B([0, 1.78, .35], [0, 1.76, -.3], .77, .83, { q: [.93, 1] }); B([0, 1.76, -.3], [0, 1.7, -.85], .83, .68, { q: [.93, 1] }); B([0, 1.7, -.85], [0, 1.56, -1.2], .68, .44, { q: [.92, 1] }); B([0, 2.5, .5], [0, 2.54, -.35], .12, .13); B([0, 2.54, -.35], [0, 2.2, -1.12], .13, .1);
  B([0, 2.02, .85], [0, 2.3, 1.35], .52, .42, { limb: 19, piv: nk, wt: [0, 1], q: [.84, 1] }); for (const x of [-1, 1]) { P.push({ a: [x * .15, 2.68, 1.38], r: .25, k: .1, ...head }, { a: [x * .23, 2.22, 1.5], b: [x * .15, 2.0, 1.72], r: .2, s: .13, k: .12, ...head }, { a: [x * .27, 2.46, 1.6], r: .085, k: .1, ...head }); } P.push({ a: [0, 2.5, 1.62], b: [0, 2.12, 1.88], r: .29, s: .2, k: .14, ...head }, { a: [0, 1.96, 1.5], b: [0, 1.76, 1.72], r: .15, s: .06, k: .1, ...head });
  const T = [[2.16, 1.9, .2], [1.85, 2.03, .175], [1.5, 2.09, .15], [1.1, 2.1, .125], [.75, 2.07, .102], [.45, 2.05, .084], [.24, 2.12, .068], [.19, 2.24, .056]]; for (let i = 0; i < T.length - 1; i++) P.push({ a: [0, ...T[i]].slice(0, 3), b: [0, ...T[i + 1]].slice(0, 3), r: T[i][2], s: T[i + 1][2], limb: 23, piv: tr, wt: [i / 7, (i + 1) / 7], tag: 'trunk', k: .07 });
  for (const x of [-1, 1]) for (const f of [1, 0]) { const U = 11 + (f ? 0 : 2) + (x > 0 ? 1 : 0), h = f ? [1.62, .82] : [1.6, -.92], n = f ? [.84, .86] : [.8, -.86], u = { limb: U, piv: h }, d = { limb: U + 4, piv: [...n, ...h] }; P.push({ a: [x * .36, h[0] - .1, h[1]], b: [x * .42, n[0] + .1, n[1]], r: f ? .36 : .44, s: .235, wt: [0, 1], tag: 'leg', ...u }, { a: [x * .42, n[0] + .1, n[1]], b: [x * .42, n[0] - .08, n[1]], r: .235, s: .205, wt: [1, 1], tag: 'leg', ...u }, { a: [x * .42, n[0], n[1]], b: [x * .42, .2, f ? .86 : -.95], r: .2, s: .185, wt: [.4, 1], tag: 'leg', ...d }, { a: [x * .42, .13, f ? .89 : -.92], r: .235, q: [1, .72], wt: [1, 1], tag: 'foot', ...d, k: .06 }); }
  if (!k.actor) k.tint = 0; const pink = new THREE.Color('#b98a7c'), dust = new THREE.Color('#8c7a66'), spot = (x, y, z) => { const v = Math.sin(x * 61 + y * 37) * Math.sin(z * 53 + y * 71) * Math.sin(y * 97 - z * 41); return v; };
  flesh(k, P, { step: [.055, .085, .13][q], blend: .16, color: c, mat: PELT.hide, tint: 1, tone: (x, y, z, tag, N) => .86 + .14 * N.y + (tag === 'trunk' ? .12 * Math.sin(y * 74) : .05 * Math.sin(y * 31 + 3 * Math.sin(z * 7))) - (tag === 'body' && y < 1.2 ? .08 : 0), paint: (C, x, y, z, tag) => { if ((tag === 'trunk' && y > 1.2) || tag === 'head' && z > 1.6) C.lerp(pink, spot(x, y, z) > .1 ? .3 : .05); if (y > 2.35 && tag === 'body') C.lerp(dust, .5); if (tag === 'foot') C.lerp(dust, .4); }, fine: { 1: [-1, 9], 2: [1.3, 9], k: .7 } });
  for (const x of [-1, 1]) { const h = { limb: 19, piv: nk, wt: [1, 1] }; tube(k, [[x * .15, 1.98, 1.84, .068], [x * .21, 1.72, 2.05, .062], [x * .24, 1.58, 2.36, .05], [x * .2, 1.62, 2.68, .03], [x * .17, 1.7, 2.84, .008]], '#e9dfc6', M.gloss, { sides: 12, smooth: 5, ...h, tone: (t) => .82 + .22 * t }); blade(k, [x * .38, 2.62, 1.26], [x * .2, -1, -.12], [x * .75, 0, 1], .98, .37, '#6b635b', PELT.hide, { limb: 21, piv: [2.5, 1.3, nk[0], nk[1]], wt: [.4, 1], cup: .5, tip: .38, root: .8, bend: -.1, inner: '#8a6f64', seg: q ? 5 : 10, tint: 1 }); k.part(19.47, nk, () => { k.ball(x * .315, 2.36, 1.7, .03, '#4a2c12', M.gloss); k.ball(x * .327, 2.36, 1.715, .02, '#0a0705', M.gloss); k.add('dome', x * .305, 2.372, 1.695, .043, .036, .05, '#5f574f', M.skin, 0, 0, -x * .5); }); }
  if (q < 2) for (const x of [-1, 1]) for (const f of [1, 0]) for (let i = -2; i <= 2; i++) k.part(15.47 + (f ? 0 : 2) + (x > 0 ? 1 : 0), f ? [.84, .86, 1.62, .82] : [.8, -.86, 1.6, -.92], () => k.add('ball', x * .42 + Math.sin(i * .5) * .235, .055, (f ? .89 : -.92) + Math.cos(i * .5) * .225, .045, .05, .025, '#b7a68c', M.gloss, 0, i * .5));
  const tp = [1.9, -1.5, .5, 1.6]; tube(k, [[0, 1.98, -1.5, .07], [0, 1.7, -1.62, .05], [0, 1.2, -1.66, .036], [0, .78, -1.64, .028]], c, PELT.hide, { sides: 8, limb: 20, piv: tp, wt: [0, 1], tint: 1 }); for (let i = 0; i < (q ? 12 : 44); i++) { const a = i * 2.4; strand(k, [Math.cos(a) * .02, .84 - (i % 7) * .014, -1.64 + Math.sin(a) * .02], [Math.cos(a) * .18, -1, Math.sin(a) * .18], .24, .006 + q * .006, '#1b1613', { limb: 20, piv: tp, wt: [.95, 1], droop: .2 }); }
  if (o.wild) { k.meta = { graze: 0, look: .06, kind: 'elephant' }; return; }
  drape(k, .72, -1.12, () => 1.76, .83, .9, 1.62, '#a62a22', GOLD, { nz: 26, nx: 34, wave: .03, thick: 2 }); for (let i = 0; i < (q ? 0 : 44); i++) for (const x of [-1, 1]) strand(k, [x * .87, 1.52, .7 - i * .0425], [0, -1, 0], .12, .012, i % 2 ? GOLD : '#7a1a18', { n: { x, y: 0, z: 0 }, droop: 0, seg: 2 });
  k.part(19.47, nk, () => { drape(k, 1.86, 1.36, (z) => 2.18 + (1.86 - z) * .45, .36, .42, 1.1, '#a62a22', GOLD, { nz: 9, nx: 12, wave: 0, thick: 1 }); k.ball(0, 2.62, 1.86, .05, GOLD, M.metal); for (let i = -2; i <= 2; i++) k.ball(i * .1, 2.42 - Math.abs(i) * .03, 1.915 - Math.abs(i) * .02, .026, GOLD, M.metal); });
  for (const x of [-1, 1]) { rope(k, Array.from({ length: 9 }, (_, i) => { const a = .35 + i * .35; return [x * Math.sin(Math.min(a, 3.14)) * .845, 1.775 + Math.cos(Math.min(a, 3.14)) * .86, .42]; }), '#d6c39a', .025); rope(k, Array.from({ length: 9 }, (_, i) => { const a = .35 + i * .35; return [x * Math.sin(Math.min(a, 3.14)) * .8, 1.72 + Math.cos(Math.min(a, 3.14)) * .84, -.7]; }), '#d6c39a', .025); tube(k, [[x * .42, 2.2, .98, .02], [x * .5, 1.7, 1.12, .02], [0, 1.28, 1.36, .02]], GOLD, M.metal, { sides: 6 }); k.ball(x * .3, 1.45, 1.28, .06, GOLD, M.metal); }
  k.box(0, 2.66, -.15, 1.05, .22, 1.2, '#8c2b22', M.cloth); k.box(0, 2.85, -.15, 1.05, .14, 1.2, '#6d4524', M.wood);
  for (const x of [-.5, .5]) for (const z of [-.7, .4]) k.rod([x, 2.95, z], [x, 4.0, z], .03, GOLD, M.metal);
  for (const x of [-.53, .53]) { k.box(x, 2.99, -.15, .04, .05, 1.22, GOLD, M.metal); k.box(x, 3.26, -.15, .05, .05, 1.22, GOLD, M.metal); for (let i = 0; i < 9; i++) k.post(x, 3.03, -.7 + i * .138, .016, .24, GOLD, M.metal); } for (const z of [-.75, .45]) { k.box(0, 2.99, z, 1.08, .05, .04, GOLD, M.metal); k.box(0, 3.26, z, 1.08, .05, .05, GOLD, M.metal); for (let i = 0; i < 8; i++) k.post(-.47 + i * .134, 3.03, z, .016, .24, GOLD, M.metal); }
  k.add('dome', 0, 4.0, -.15, .72, .48, .8, '#b3281f', M.cloth); k.add('ring', 0, 4.0, -.15, .72, .8, 1, GOLD, M.cloth, 1.57); k.rod([0, 4.4, -.15], [0, 4.75, -.15], .02, GOLD, M.metal); k.ball(0, 4.6, -.15, .05, GOLD, M.metal); k.meta = { graze: 0, look: .05, kind: 'elephant' };
  k.still = true; k.at(0, 2.7, -.1, 0, () => person(k, { sit: 'chair', lower: 'trouser', upper: 'angarkha', c2: '#f1e6cc', c3: '#b3281f', head: 'pagdi', face: 'm', ...o.rider })); k.at(0, 2.35, 1.05, 0, () => person(k, { sit: 'floor', lower: 'short', upper: 'bare', head: 'pheta', c3: '#d9c7a0' })); k.still = false;
}

// ---------- vehicles ----------
function wheel(k, x, y, z, r, c, spokes = 10, th = .05) {
  k.part(7, [y, z, r], () => {
    k.add('ring', x, y, z, r * .95, r * .95, th * 12, c, M.wood, 0, 1.5708); k.add('cyl', x, y, z, r * .16, .16, r * .16, c, M.wood, 0, 0, 1.5708);
    for (let i = 0; i < spokes / 2; i++) { const a = (i / spokes) * Math.PI * 2, s = Math.sin(a) * r * .93, q = Math.cos(a) * r * .93; k.rod([x, y - s, z - q], [x, y + s, z + q], th * .35, c, M.wood); }
  });
}
function tyre(k, x, y, z, r, w = .16) { k.part(7, [y, z, r], () => { k.add('cyl', x, y, z, r, w, r, '#17181a', M.plain, 0, 0, 1.5708); k.add('cyl', x, y, z, r * .6, w + .015, r * .6, '#a5a8aa', M.metal, 0, 0, 1.5708); for (let i = 0; i < 3; i++) { const a = i * 1.047; k.rod([x, y - Math.sin(a) * r * .55, z - Math.cos(a) * r * .55], [x, y + Math.sin(a) * r * .55, z + Math.cos(a) * r * .55], w * .56, '#6e7173', M.metal); } }); }
const seated = (k, x, y, z, o) => { k.still = true; k.at(x, y, z, 0, () => person(k, { sit: 'chair', ...o })); k.still = false; };

// Who rides where, how they sit and what their hands do. The bus takes its passengers from the street.
export function crew(name, list) {
  let i = 0; return list.map(({ m, o: w }) => {
    const n = i++, lead = n === 0, who = w.f ? (n % 2 ? 'woman' : 'womanLean') : w.upper === 'coat' ? 'manBroad' : n % 2 ? 'manLean' : 'man', mount = /horse|redcoat/.test(name);
    const hold = !lead ? 0 : /^(scooter|activa)$/.test(name) ? 'scooter' : /^(motorbike|rider)$/.test(name) ? 'motorbike' : /^(cycle|penny)$/.test(name) ? 'cycle' : name === 'rickshaw' ? 'auto' : 0;
    const clip = w.sit === 'floor' ? 'sit' : w.sit ? (mount ? 'mount' : hold === 'cycle' ? 'pedal' : hold ? 'ride' : 'seat') : name === 'handcart' ? 'push' : name === 'palanquin' ? 'walk' : 'carry', aside = name === 'scooter' && !lead && w.lower === 'sari' ? Math.PI / 2 : 0; // in a sari she sits sideways behind him
    return { who, clip, chair: w.sit === 'chair', bus: /^(bus|pmpml)/.test(name), o: { ...w, head: w.head || 'hair', sit: 0, ...(clip === 'sit' ? { pose: 'sit' } : {}), prop: /stick|spear/.test(w.prop) ? w.prop : 0, ...(hold ? { hold } : {}), ...(name === 'palanquin' && !w.sit ? { hold: 'palkhi', side: m.elements[12] > 0 ? 'R' : 'L' } : {}) }, x: m.elements[12], y: m.elements[13], z: m.elements[14] - (clip === 'pedal' ? .065 : 0), ry: Math.atan2(m.elements[8], m.elements[10]) + aside };
  });
}

export const VEHICLES = {
  ...motors((k, x, y, z, o) => seated(k, x, y, z, o)),
  cow: (k) => one(k, 'dangi', 'gir'), cowWhite: (k) => bullock(k), buffalo: (k) => one(k, 'buffalo'), cowLie: (k) => creature(k, lying(SPECIES[['dangi', 'khillar', 'gir'][make.coat % 3]]), make.q), buffaloLie: (k) => creature(k, lying(SPECIES.buffalo), make.q),
  dog: (k) => one(k, 'dog', 'pied', 'blackdog'), dogLie: (k) => creature(k, lying(SPECIES[['dog', 'pied', 'blackdog'][make.coat % 3]]), make.q), goat: (k) => one(k, 'goat', 'brownGoat'), horse: (k) => { horse(k); }, donkey: (k) => one(k, 'donkey'),
  donkeyYoke: (k) => { one(k, 'donkey'); if (make.q > 1) return; const S = SPECIES.donkey, H = S.H; rope(k, [[-.12, .98 * H, .30 * H], [-.17, .80 * H, .36 * H], [0, .655 * H, .43 * H], [.17, .80 * H, .36 * H], [.12, .98 * H, .30 * H], [0, 1.03 * H, .28 * H], [-.12, .98 * H, .30 * H]], '#8a6f46', .02); for (const s of [-1, 1]) rope(k, [[s * .17, .80 * H, .34 * H], [s * .235, .70 * H, -.1 * H], [s * .23, .56 * H, -.62 * H]], '#8a6f46', .009); },
  elephant, elephantWild: (k) => elephant(k, { wild: 1 }),
  camel: (k) => { one(k, 'camel'); if (make.q < 2) { for (const s of [-1, 1]) { k.add('ball', s * .42, 1.5, -.08, .2, .34, .42, s > 0 ? '#9a7b4a' : '#8a6a3e', M.cloth); for (const z of [-.24, .02, .2]) rope(k, Array.from({ length: 7 }, (_, i) => { const a = i * .5, f = Math.sqrt(1 - (z / .43) ** 2); return [s * (.42 + Math.sin(a) * .207 * f), 1.5 + Math.cos(a) * .345 * f, z - .08]; }), '#6b5636', .01); } drape(k, .3, -.62, () => 1.44, .33, .42, 1.0, '#7c2a22', GOLD); } },
  horseman: (k) => { const S = horse(k), i = make.coat % 4; tack(k, S, { cloth: ['#8c2b22', '#1f4a45', '#3c2a5a', '#b06a1e'][i] }); seated(k, 0, .92, -.12, { lower: 'trouser', upper: 'angarkha', c1: '#d8ccb0', c2: '#e8dcc0', c3: '#a8301f', head: 'pheta', face: 'm', prop: 'spear' }); },
  redcoat: (k) => { tack(k, horse(k, 'dark'), { cloth: '#23315c', trim: '#d8cfae', leather: '#241812', army: 1 }); seated(k, 0, .92, -.12, { lower: 'trouser', upper: 'coat', c1: '#e6e2d6', c2: '#a32222', skin: '#d6a586', hair: '#5b3d24', head: 'sola', cork: 1, tunic: 1, belt: 1, shoe: '#111', prop: 'sword' }); },
  bullockCart: (k) => {
    for (const s of [-1, 1]) k.at(s * .5, 0, 1.55, 0, () => bullock(k, s > 0 ? 0 : 1));
    k.box(0, 1.28, 2.05, 1.6, .1, .1, '#6b4a2c', M.wood); k.rod([0, .95, -.4], [0, 1.3, 2.05], .05, '#6b4a2c', M.wood);
    for (const s of [-1, 1]) wheel(k, s * .72, .72, -1, .72, '#5e3f25', 12, .07);
    k.box(0, .9, -1, 1.2, .1, 2, '#7a5632', M.wood); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) k.rod([s * .6, .95, -1.9 + i * .36], [s * .68, 1.45, -1.9 + i * .36], .02, '#7a5632', M.wood);
    for (let i = 0; i < 5; i++) k.add('ball', (i % 2 - .5) * .5, 1.18, -1.7 + i * .32, .3, .25, .24, '#c9b487', M.cloth);
    seated(k, 0, .62, -.1, { lower: 'dhoti', head: 'pheta', face: 'm', prop: 'stick' });
  },
  palanquin: (k) => {
    tube(k, [[0, 1.43, -2.35, .042], [0, 1.43, -1.1, .046], [0, 1.52, -.62, .05], [0, 1.70, -.2, .05], [0, 1.72, .12, .05], [0, 1.58, .55, .05], [0, 1.43, 1.1, .046], [0, 1.43, 2.35, .042]], '#5b371c', M.wood, { sides: 12, smooth: 6 }); for (const z of [-2.35, 2.35]) k.ball(0, 1.43, z, .058, GOLD, M.metal);
    k.box(0, .24, 0, .84, .08, 1.62, '#6d2418', M.wood); k.box(0, .32, 0, .78, .09, 1.54, '#b3392c', M.cloth); k.add('cyl', 0, .52, -.66, .105, .7, .105, '#c9a04a', M.cloth, 0, 0, 1.5708); for (const x of [-.4, .4]) { k.rod([x, .52, -.78], [x, .52, .78], .016, '#6d2418', M.wood); for (let i = 0; i <= 10; i++) k.rod([x, .3, -.78 + i * .156], [x, .52, -.78 + i * .156], .009, '#8a5a2c', M.wood); }
    for (const x of [-.4, .4]) for (const z of [-.76, .76]) rope(k, [[x, .3, z], [x * .62, .9, z * .92], [x * .06, 1.47, z * 1.02]], '#8c2b22', .014);
    seated(k, 0, .40, -.2, { sit: 'floor', upper: 'angarkha', c2: '#f3ead2', c3: '#7a1f33', head: 'pagdi', face: 'm' });
    for (const [x, z] of [[.12, 1.95], [-.12, 1.35], [.12, -1.35], [-.12, -1.95]]) k.at(x * 1.15, 0, z, 0, () => person(k, { lower: 'dhoti', head: 'pheta', face: 'm', skin: '#74472d' }));
  },
  tonga: (k) => {
    k.at(0, 0, 1.6, 0, () => tack(k, horse(k, 'bay'), { harness: 1 })); for (const s of [-1, 1]) { k.rod([s * .4, .95, -.4], [s * .36, 1.05, 2.1], .03, '#5e3f25', M.wood); wheel(k, s * .74, .66, -.6, .66, '#a83a24', 14, .05); }
    k.box(0, .82, -.7, 1.25, .1, 1.3, '#20201f', M.gloss); k.box(0, .92, -.7, 1.2, .3, .3, '#7c2020', M.cloth); k.box(0, 1.2, -.7, 1.2, .35, .08, '#7c2020', M.cloth);
    for (const x of [-.6, .6]) for (const z of [-1.25, -.15]) k.rod([x, .9, z], [x, 2.05, z], .018, IRON, M.metal); k.add('ball', 0, 2.05, -.7, .74, .12, .75, '#2a2a28', M.cloth);
    seated(k, -.3, .72, -.35, { lower: 'dhoti', upper: 'shirt', c2: '#c8c0ad', head: 'pheta', c3: '#b3402a', face: 'm', prop: 'stick' }); k.at(.25, 0, -1.4, Math.PI, () => seated(k, 0, .72, -.35, { f: 1, lower: 'sari', upper: 'blouse', c2: '#7a2c4b' }));
    for (const s of [-1, 1]) k.box(s * .64, 1.1, -.1, .1, .18, .1, '#ffcf7a', M.lamp);
  },
  cycle: (k) => { bike(k, .34, '#1c2a1f'); seated(k, 0, .48, -.12, { lower: 'trouser', c1: '#8a7a5c', upper: 'shirt', c2: '#e9e4d6', head: 'gandhi', face: 'm', shoe: '#2b1c12' }); },
  penny: (k) => { bike(k, .36, '#111'); seated(k, 0, .5, -.12, { lower: 'trouser', c1: '#3f3a34', upper: 'coat', c2: '#4c463d', skin: '#d6a586', hair: '#5b3d24', head: 'sola', face: 'm', shoe: '#111' }); },
  handcart: (k) => { for (const s of [-1, 1]) for (const z of [-.5, .5]) wheel(k, s * .52, .32, z, .32, '#4a4a48', 8, .035); k.box(0, .72, 0, 1.15, .08, 1.7, '#7a5632', M.wood); for (let i = 0; i < 28; i++) k.ball(-.42 + (i % 4) * .28, .88 + (i > 15 ? .1 : 0), -.7 + Math.floor(i / 4) * .23, .1, ['#dd8a1e', '#c9402b', '#7fa23a', '#e8c84a'][Math.floor(i / 7)], M.gloss); k.at(0, 0, -1.25, 0, () => person(k, { lower: 'trouser', c1: '#6f6652', upper: 'shirt', c2: '#cdbf9b', face: 'm' })); },
  steamTrain: (k) => { k.add('cyl', 0, 1.9, 2.6, .8, 5, .8, '#1d2a20', M.gloss, 1.5708); k.post(0, 2.6, 4.3, .22, 1.1, '#141414', M.metal, 'cyl'); k.add('dome', 0, 2.6, 2.6, .35, .5, .35, '#b98a35', M.metal); k.box(0, 1.2, -1, 2.4, 2.5, 2.2, '#1d2a20', M.gloss); k.box(0, 3.7, -1, 2.7, .12, 2.6, '#141414', M.metal); k.box(0, .9, 1.5, 2.3, .25, 7.6, '#6e1f1a', M.metal); for (const s of [-1, 1]) for (const z of [0, 1.6, 3.2]) wheel(k, s * .95, .75, z, .75, '#8c2b22', 12, .08); for (const s of [-1, 1]) wheel(k, s * .95, .45, 4.7, .45, '#8c2b22', 8, .07); for (let c = 0; c < 3; c++) { const z = -6.5 - c * 9.2; k.box(0, 1.05, z, 2.7, 2.5, 8.6, '#6b2a20', M.wood); k.add('ball', 0, 3.55, z, 1.42, .32, 4.4, '#cfc7b4', M.plain); for (const s of [-1, 1]) for (let i = 0; i < 8; i++) k.box(s * 1.36, 2.1, z - 3.6 + i * 1.02, .03, .85, .66, '#f0d9a0', M.glass); for (const s of [-1, 1]) for (const q of [-3, 3]) wheel(k, s * .95, .45, z + q, .45, '#333', 8, .07); } },
};
const bike = (k, r, c) => roadster(k, c, { ridden: 1, double: 0, lamp: 1 });

export function actorGeometry(fn) { const k = new Kit(true); fn(k); const g = k.geometry(); g.userData = k.meta ? { ...k.meta } : {}; return g; }
// the shape of one kind in one coat at one level, made once and kept
const kept = new Map(); export function shapeOf(key, fn, coat = 0, q = 2) { const id = `${key}|${coat}|${q}`; let g = kept.get(id); if (!g) { const a = make.coat, b = make.q; make.coat = coat; make.q = q; try { g = actorGeometry(fn); } finally { make.coat = a; make.q = b; } kept.set(id, g); if (kept.size > 90) kept.delete(kept.keys().next().value); }
  const o = new THREE.BufferGeometry(); for (const [n, A] of Object.entries(g.attributes)) o.setAttribute(n, new THREE.BufferAttribute(A.array, A.itemSize, A.normalized)); o.setIndex(new THREE.BufferAttribute(g.index.array, 1)); o.boundingSphere = g.boundingSphere.clone(); o.userData = g.userData; o.alive = g.attributes.aLimb && g.attributes.aLimb.array.some((v) => v > 10.6); o.wheels = g.attributes.aLimb && g.attributes.aLimb.array.some((v) => v === 7); return o; }
const TINTS = { graze: ['#ffffff', '#f3e9dc', '#e6d7c4', '#ddd6cf', '#fff6ea'], dog: ['#ffffff', '#e7c9a4', '#c9a184', '#ffeccf', '#d8c2ae'], cat: ['#ffffff', '#ffd2a0', '#c9c4c0', '#a59a94'] };

// ---------- moving everyone ----------
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _y = new THREE.Vector3(0, 1, 0), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
const FINE = /^(low|medium)$/.test(pickLevel()) ? .5 : 1; // the lighter shapes take over sooner on phones
export class Actors {
  constructor(geo) { this.geo = geo; this.kinds = new Map(); this.all = []; this.group = new THREE.Group(); }
  kind(key, fn, vehicle = false) { if (!this.kinds.has(key)) this.kinds.set(key, { fn, vehicle, list: [] }); return this; }
  // a: { x,z,ry, path:{pts,off}, speed, work, tint, scale, line... }
  put(key, a) {
    const K = this.kinds.get(key); a.kind = key; a.vehicle = K.vehicle; a.d = Math.random() * 20; a.scale ||= 1; a.walk = 0; a.ry ||= 0; a.work ||= 0;
    if (a.path) { const P = a.path.pts; a.len = [0]; for (let i = 1; i < P.length; i++) a.len.push(a.len[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); a.s ??= Math.random() * a.len.at(-1); a.dir ||= Math.random() < .5 ? 1 : -1; a.v = a.speed; }
    K.list.push(a); this.all.push(a); return a;
  }
  build(shadow) {
    for (const [key, K] of this.kinds) {
      if (!K.list.length) continue; const n = COATS[key] || 1; K.sets = [];
      K.list.forEach((a, i) => { a.coat ??= (i + Math.floor(Math.random() * n)) % n; a.d = Math.random() * 20; });
      for (let c = 0; c < n; c++) { const L = K.list.filter((a) => a.coat === c); if (!L.length) continue; const far = shapeOf(key, K.fn, c, 2), lod = [null, null, null], S = { list: L, lod, meta: far.userData, alive: far.alive, wheels: far.wheels }; const mk = S.mk = (q) => { const g = q === 2 ? far : shapeOf(key, K.fn, c, q), cap = L.length, m = new THREE.InstancedMesh(g, actorMaterial, cap); m.gait = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('aGait', m.gait); m.setColorAt(0, _c.set('#fff')); m.frustumCulled = false; m.castShadow = shadow && (q < 2 || !far.alive); m.receiveShadow = true; m.customDepthMaterial = actorDepth; m.name = key; this.group.add(m); lod[q] = m; }; if (far.alive) { mk(2); mk(1); } else mk(0); K.sets.push(S); }
      const T = PAINT[key] || TINTS[K.sets[0].meta?.kind]; for (const a of K.list) a.hue = a.tint || (T ? T[Math.floor(Math.random() * T.length)] : '#ffffff'); K.mesh = K.sets[0].lod.find(Boolean);
    }
    this.update(0, { x: 1e6, z: 1e6 });
  }
  // the ground an animal or a cart covers
  box(a) { const S = this.kinds.get(a.kind).sets?.find((q) => q.list.includes(a)); if (!S) return null; if (!a.shape) { const g = S.lod.find(Boolean).geometry; g.boundingBox || g.computeBoundingBox(); const { min, max } = g.boundingBox, k = a.scale; a.shape = [min.x * k, max.x * k, min.z * k, max.z * k]; } return crate(a.x, a.z, a.ry, a.shape, a.path ? a.v : 0, a); }
  // nobody is ridden over: it stops, and waits until they have moved
  held(a, x, z) { const F = this.folk; if (!F) return false; const b = this.box(a), was = b && { ...b, x, z }; return !!b && F.some((p) => p.x != null && !p.on && !p.lay && !p.off && !(p.y > .5) && deeper(b, was, p.x, p.z, .15)); }
  place(a) {
    const P = a.path.pts, L = a.len; let i = 1; while (i < L.length - 1 && L[i] < a.s) i++;
    const t = clamp((a.s - L[i - 1]) / (L[i] - L[i - 1] || 1), 0, 1), dx = P[i][0] - P[i - 1][0], dz = P[i][1] - P[i - 1][1], q = Math.hypot(dx, dz) || 1, o = (a.path.off || 0) * a.dir, w = a.dodge || 0; (a.way ||= [0, 0, 0, 0])[2] = dx / q; a.way[3] = dz / q;
    a.way[0] = P[i - 1][0] + dx * t - (dz / q) * o; a.way[1] = P[i - 1][1] + dz * t + (dx / q) * o; a.x = a.way[0] - (dz / q) * w; a.z = a.way[1] + (dx / q) * w; a.want = Math.atan2(dx * a.dir, dz * a.dir);
  }
  // what an animal does when it stands: lowers its head to eat, looks up, looks round
  live(a, S, dt, me) { const M = S.meta; a.bob = (a.bob ?? Math.random() * 5) - dt; if (a.bob < 0) { a.bob = 2 + Math.random() * 7; const r = Math.random(), g = M.graze || 0; a.down = a.v > .15 && a.path ? (Math.random() < .3 ? g * .35 : 0) : r < .5 ? g * (.88 + Math.random() * .12) : r < .62 ? g * .4 : -(M.look || 0) * Math.random(); a.turn = (Math.random() - .5) * (r < .5 ? .5 : 1.5) * (M.kind === 'bird' ? 1.4 : M.kind === 'ridden' ? .25 : 1); if (M.kind === 'bird' && r < .55) a.bob = .35 + Math.random() * .5; } if (a.v > .7) a.down = Math.min(a.down || 0, .1); if (S.still) a.down = 0; const k = 1 - Math.exp(-dt * (M.kind === 'bird' ? 14 : 2.6)); a.pitch = (a.pitch || 0) + ((a.down || 0) - (a.pitch || 0)) * k; a.yaw = (a.yaw || 0) + (clamp(a.turn || 0, -.8, .8) - (a.yaw || 0)) * k * .7; }
  update(dt, me, talk, eye = me) {
    this.wait = (this.wait || 0) - dt; for (const K of this.kinds.values()) {
      if (!K.sets) continue;
      for (const S of K.sets) { const used = S.lod.map(() => 0); for (const a of S.list) {
        const near = Math.hypot(a.x - me.x, a.z - me.z);
        if (a.path) {
          const ahead = near < (a.vehicle ? 7 : 1.7) && Math.sin(a.ry) * (me.x - a.x) + Math.cos(a.ry) * (me.z - a.z) > 0;
          const stop = ahead || a === talk; a.v += ((stop ? 0 : a.speed) - a.v) * Math.min(1, dt * 4);
          if (this.folk && a.way && this.pass && dt) { const b = this.box(a); if (b) { a.now = Math.max(a.v, 1.2); steer(a, this.folk.filter((p) => p.x != null && !p.on && !p.lay && !p.off && !(p.y > .5) && Math.abs(p.x - a.x) < 16 && Math.abs(p.z - a.z) < 16), null, null, dt, 7, () => true, this.pass, [(b.x1 - b.x0) / 2, Math.max(-b.z0, b.z1)]); } } const w0 = a.dodge && a.dodge - (a.drift || 0), s0 = a.s, d0 = a.dir, x0 = a.x, z0 = a.z; a.s += a.v * dt * a.dir;
          if (a.s > a.len.at(-1)) { if (a.loop) a.s = 0; else { a.s = a.len.at(-1); a.dir = -1; } } if (a.s < 0) { if (a.loop) a.s = a.len.at(-1); else { a.s = 0; a.dir = 1; } }
          this.place(a); if (dt && this.folk && a.dir === d0 && Math.abs(a.x - x0) + Math.abs(a.z - z0) < 2 && this.held(a, x0, z0)) { a.s = s0; a.x = x0; a.z = z0; a.v = 0; a.dodge = w0; a.kept = (a.kept || 0) + dt; } else a.kept = Math.max(0, (a.kept || 0) - dt * .5);
        }
        // longer strides at a trot and a gallop; each pace has its own order of footfalls
        const v = a.path ? a.v : 0, leg = S.meta?.leg || 1, fr = v / Math.sqrt(leg), pace = !S.alive ? clamp(v / (a.vehicle ? 1.2 : .9), 0, 1.25) : fr < .5 ? Math.min(1, fr / .32) : fr < 2.2 ? 1 + clamp((fr - 1.5) / .5, 0, 1) : fr < 4.4 || S.wheels ? 2 : 2 + clamp((fr - 4.4) / 1.2, 0, 1); a.pace = (a.pace ?? pace) + (pace - (a.pace ?? pace)) * Math.min(1, dt * 2.5); a.d += v * dt / (S.alive && !S.wheels ? 1 + .45 * clamp(a.pace - 1, 0, 1) + .7 * clamp(a.pace - 2, 0, 1) : 1) / (S.alive ? a.scale : 1);
        let w = a.path ? a.want : a.face ?? (a.face = a.ry); if (a === talk && !a.vehicle) w = Math.atan2(me.x - a.x, me.z - a.z);
        const e = Math.atan2(Math.sin(w - a.ry), Math.cos(w - a.ry)); a.ry += e * Math.min(1, dt * 5) || 0; if (!dt) a.ry = w;
        const y = (a.y || 0) + this.geo.height(a.x, a.z), far = Math.hypot(a.x - eye.x, a.z - eye.z) / (S.meta?.size || 1.4), q0 = !S.alive ? 0 : far < 6.5 ? 0 : far < 24 * FINE ? 1 : 2, q = S.lod[q0] ? q0 : 1, m = S.lod[q], i = used[q]++, _ = S.alive && !S.lod[0] && far < 11 && this.wait < 0 && ((this.wait = .35), S.mk(0)), own = S.alive && !S.wheels && S.meta?.kind; if (own) this.live(a, S, dt, me);
        _m.compose(_p.set(a.x, y, a.z), _q.setFromAxisAngle(_y, a.ry), _s.setScalar(a.scale)); m.setMatrixAt(i, _m); m.setColorAt(i, _c.set(a.hue));
        m.gait.setXYZW(i, a.d, a.pace, own ? a.pitch : a.work, own ? -10 + a.yaw : a.vehicle || S.alive ? 0 : 1);
      } S.lod.forEach((m, q) => { if (!m) return; m.count = used[q]; m.visible = m.count > 0; m.instanceMatrix.needsUpdate = m.gait.needsUpdate = m.instanceColor.needsUpdate = true; }); }
    }
  }
  dispose() { for (const K of this.kinds.values()) for (const S of K.sets || []) for (const m of S.lod) if (m) { m.geometry.dispose(); m.dispose(); } }
}
