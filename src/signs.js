// Painted boards, posters and notices, drawn once into a single sharp picture per scene.
import * as THREE from 'three';

export const FONTS = ['700 40px "Baloo 2"', '400 40px "Tiro Devanagari Marathi"', '600 40px "Mukta"'];
const fit = (g, t, font, size, max) => { let s = size; do { g.font = font.replace('$', s); s -= 2; } while (g.measureText(t).width > max && s > 10); };

function lines(g, w, h, s, font, y0 = 0) {
  const L = [s.t, ...(s.sub ? [].concat(s.sub) : [])], big = L.length === 1 ? .56 : L.length === 2 ? .42 : .3;
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = s.fg || '#f3e3b0';
  const rest = (1 - big * 1.25) / Math.max(1, L.length - 1);
  L.forEach((t, i) => {
    fit(g, t, i ? '600 $px "Mukta"' : font, h * (i ? Math.min(.22, rest * .82) : big), w * .88);
    g.fillText(t, w / 2, y0 + h * (i ? big * 1.2 + rest * (i - .5) : L.length === 1 ? .54 : big * .66 + .04));
  });
}

const STYLE = {
  board(g, w, h, s) { g.fillStyle = s.bg || '#1f4d3a'; g.fillRect(0, 0, w, h); g.strokeStyle = s.fg || '#f3e3b0'; g.lineWidth = h * .025; g.strokeRect(h * .06, h * .06, w - h * .12, h - h * .12); lines(g, w, h, s, '400 $px "Tiro Devanagari Marathi"'); },
  enamel(g, w, h, s) { g.fillStyle = s.bg || '#163a7a'; g.beginPath(); g.roundRect(0, 0, w, h, h * .1); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = h * .03; g.beginPath(); g.roundRect(h * .05, h * .05, w - h * .1, h - h * .1, h * .08); g.stroke(); lines(g, w, h, { fg: '#fff', ...s }, '700 $px "Baloo 2"'); },
  led(g, w, h, s) { g.fillStyle = s.bg || '#0d0f12'; g.fillRect(0, 0, w, h); g.shadowColor = s.fg || '#ffb347'; g.shadowBlur = h * .08; lines(g, w, h, { fg: '#ffd9a0', ...s }, '700 $px "Baloo 2"'); g.shadowBlur = 0; },
  flex(g, w, h, s) {
    const a = g.createLinearGradient(0, 0, w, h); a.addColorStop(0, s.bg || '#e86a17'); a.addColorStop(1, s.bg2 || '#c21f3a'); g.fillStyle = a; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffffff22'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(w * .9, h * .1, h * (.2 + i * .16), 0, 7); g.fill(); }
    lines(g, w, h, { fg: '#fff', ...s }, '700 $px "Baloo 2"');
  },
  // the first number of the Kesari hung up to dry. The masthead is plain lettering of ours, and the columns are not real text.
  kesari(g, w, h, s) {
    g.fillStyle = '#e4d9ba'; g.fillRect(0, 0, w, h); const m = w * .06; g.fillStyle = g.strokeStyle = '#2a2018'; g.textAlign = 'center'; g.textBaseline = 'middle'; fit(g, s.t, '400 $px "Tiro Devanagari Marathi"', h * .13, w * .6); g.fillText(s.t, w / 2, h * .1);
    g.lineWidth = Math.max(1, h * .003); for (const y of [.175, .215]) { g.beginPath(); g.moveTo(m, h * y); g.lineTo(w - m, h * y); g.stroke(); } fit(g, 'पुणें, मंगळवार, तारीख ४ जानेवारी १८८१', '400 $px "Tiro Devanagari Marathi"', h * .026, w * .84); g.fillText('पुणें, मंगळवार, तारीख ४ जानेवारी १८८१', w / 2, h * .197);
    const cw = (w - m * 2 - w * .06) / 3; let z = 7; const r = () => (z = (z * 16807) % 2147483647) / 2147483647; for (let c = 0; c < 3; c++) { const x0 = m + c * (cw + w * .03); if (c) g.fillRect(x0 - w * .015, h * .235, 1, h * .72); for (let y = h * .245, i = 0; y < h * .95; y += h * .0125, i++) { if (i % 17 === 0) { g.fillRect(x0 + cw * .2, y, cw * .6, h * .006); y += h * .008; continue; } let x = x0 + (i % 17 === 1 ? cw * .1 : 0); while (x < x0 + cw * (i % 17 === 16 ? .55 : .97)) { const n = Math.min(cw * (.07 + r() * .17), x0 + cw - x); g.globalAlpha = .75; g.fillRect(x, y, n, Math.max(1, h * .0016)); g.globalAlpha = .55; for (let q = 0; q < n; q += h * .0045) g.fillRect(x + q, y, Math.max(1, h * .0013), h * (.004 + r() * .003)); x += n + cw * .03; } } } g.globalAlpha = 1;
  },
  paper(g, w, h, s) { g.fillStyle = s.bg || '#e9dfc4'; g.fillRect(0, 0, w, h); g.fillStyle = '#00000010'; for (let i = 0; i < 40; i++) g.fillRect((i * 97) % w, (i * 53) % h, 6 + (i % 5) * 9, 2); lines(g, w, h, { fg: '#2a2018', ...s }, '600 $px "Mukta"'); },
  poster(g, w, h, s) {
    const a = g.createLinearGradient(0, 0, 0, h); a.addColorStop(0, s.bg || '#f0b43c'); a.addColorStop(1, s.bg2 || '#b8322a'); g.fillStyle = a; g.fillRect(0, 0, w, h);
    g.save(); g.translate(w / 2, h * .47);
    for (let i = 0; i < 24; i++) { g.rotate(Math.PI / 12); g.fillStyle = i % 2 ? '#ffffff18' : '#00000012'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-w * .12, h); g.lineTo(w * .12, h); g.fill(); }
    g.restore();
    const oval = (x, y, rx, ry, c, from = 0, to = 7) => { g.fillStyle = c; g.beginPath(); g.ellipse(w * x, h * y, w * rx, h * ry, 0, from, to); g.fill(); };
    for (const [x, c, man] of [[.36, '#3b1f1a', true], [.63, '#5a2a2a', false]]) {
      const q = man ? 1 : .92;
      oval(x, .68, .21 * q, .2, c, Math.PI, 0); oval(x, .41, .1 * q, .095, '#b97a52'); oval(x, .35, .115 * q, .06, man ? '#c2331f' : '#17100c', Math.PI, 0);
      for (const e of [-.035, .035]) oval(x + e, .405, .011, .006, '#1a0f0a');
      oval(x, man ? .44 : .452, .035, .007, man ? '#1a0f0a' : '#a5282c');
    }
    g.fillStyle = '#1c0f0c'; g.fillRect(0, h * .7, w, h * .3); lines(g, w, h * .28, { fg: '#ffdf7a', ...s }, '400 $px "Tiro Devanagari Marathi"', h * .71);
    if (s.top) { g.fillStyle = '#fff6dc'; fit(g, s.top, '600 $px "Mukta"', h * .055, w * .9); g.textAlign = 'center'; g.fillText(s.top, w / 2, h * .09); }
  },
  // a painted theatre backdrop: hills, a palace arcade, a tree
  scene(g, w, h, s) {
    const a = g.createLinearGradient(0, 0, 0, h); a.addColorStop(0, s.bg2 || '#4c6b74'); a.addColorStop(.55, '#d9b98a'); a.addColorStop(1, s.bg || '#c98f56'); g.fillStyle = a; g.fillRect(0, 0, w, h);
    for (let j = 0; j < 3; j++) { g.fillStyle = ['#7d8f86', '#5f7560', '#4b5f45'][j]; g.beginPath(); g.moveTo(0, h); for (let i = 0; i <= 40; i++) g.lineTo(w * i / 40, h * (.44 + j * .09 - .07 * Math.sin(i * (.31 + j * .13) + j * 2) - .03 * Math.sin(i * .9))); g.lineTo(w, h); g.fill(); }
    g.fillStyle = '#c9a878'; g.fillRect(w * .28, h * .4, w * .44, h * .45); g.fillStyle = '#b08a5c'; g.fillRect(w * .26, h * .37, w * .48, h * .045); for (let i = 0; i < 6; i++) { g.fillStyle = '#5a3a2a'; const x = w * (.305 + i * .068), r = w * .024; g.beginPath(); g.arc(x + r, h * .56, r, Math.PI, 0); g.rect(x, h * .56, r * 2, h * .29); g.fill(); } g.fillStyle = '#d6b888'; for (const x of [.3, .5, .7]) { g.beginPath(); g.ellipse(w * x, h * .37, w * .035, h * .09, 0, Math.PI, 0); g.fill(); }
    g.fillStyle = '#4a3222'; g.fillRect(w * .115, h * .4, w * .018, h * .5); for (let i = 0; i < 60; i++) { g.fillStyle = ['#3f5a30', '#54703c', '#33491f'][i % 3]; const q = i * 2.4, r = Math.sqrt(i / 60); g.beginPath(); g.arc(w * .124 + Math.cos(q) * r * w * .09, h * .34 + Math.sin(q) * r * h * .17, h * .035, 0, 7); g.fill(); }
    g.fillStyle = '#8a6a44'; g.fillRect(0, h * .85, w, h * .15); for (let i = 0; i < 400; i++) { g.fillStyle = i % 2 ? '#ffffff0a' : '#0000000c'; g.fillRect((i * 173) % w, (i * 97) % h, 3 + (i % 7) * 4, 2); }
  },
  rangoli(g, w, h) {
    g.clearRect(0, 0, w, h); g.translate(w / 2, h / 2); const C = ['#fff', '#e2453c', '#f0b429', '#3a8f5c', '#c84b9e'];
    for (let r = 5; r > 0; r--) for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.fillStyle = C[r % 5]; g.beginPath(); g.ellipse(0, -w * .085 * r, w * .035 * r, w * .048 * r, 0, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = w * .006; g.stroke(); }
    g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, w * .05, 0, 7); g.fill();
  },
};

export class Signs {
  constructor(size) {
    this.size = size; this.c = document.createElement('canvas'); this.c.width = this.c.height = size; this.g = this.c.getContext('2d');
    this.x = this.y = this.row = 0; this.made = new Map(); this.p = []; this.uv = []; this.n = []; this.i = []; this.glow = [];
  }
  slot(s, w, h) {
    const key = JSON.stringify(s) + (w / h).toFixed(1); if (this.made.has(key)) return this.made.get(key);
    const base = this.size / 4096, area = s.style === 'poster' ? 620 : s.style === 'rangoli' ? 512 : 900;
    const W = Math.round(Math.min(area, area * Math.sqrt(w / h) * .75) * base), H = Math.max(24, Math.round(W * h / w));
    if (this.x + W + 6 > this.size) { this.x = 0; this.y += this.row + 6; this.row = 0; }
    if (this.y + H > this.size) return null;
    const g = this.g; g.save(); g.translate(this.x, this.y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); (STYLE[s.style] || STYLE.board)(g, W, H, s); g.restore();
    const r = { u: this.x / this.size, v: 1 - this.y / this.size, w: W / this.size, h: H / this.size };
    this.x += W + 6; this.row = Math.max(this.row, H); this.made.set(key, r); return r;
  }
  // centred at x,y,z in the kit's current space, facing local +z turned by ry
  put(k, x, y, z, w, h, s, ry = 0, flat = false) {
    const r = this.slot(s, w, h); if (!r) return;
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(flat ? -Math.PI / 2 : 0, ry, 0));
    const m = k.X.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, 1, 1)));
    const o = this.p.length / 3, v = new THREE.Vector3(), nn = new THREE.Vector3(0, 0, 1).transformDirection(m);
    for (const [a, b] of [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]]) {
      v.set(a * w, b * h, 0).applyMatrix4(m); this.p.push(v.x, v.y, v.z); this.n.push(nn.x, nn.y, nn.z);
      this.uv.push(r.u + (a + .5) * r.w, r.v - (.5 - b) * r.h); this.glow.push(s.style === 'led' ? 1 : 0);
    }
    this.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }
  mesh(aniso, night) {
    const t = this.tex = new THREE.CanvasTexture(this.c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
    const g = new THREE.BufferGeometry(), at = (n, a, s) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, s));
    at('position', this.p, 3); at('normal', this.n, 3); at('uv', this.uv, 2); at('aGlow', this.glow, 1); g.setIndex(this.i);
    const m = new THREE.MeshStandardMaterial({ map: t, roughness: .7, transparent: true, alphaTest: .05, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 });
    m.onBeforeCompile = (s) => {
      s.uniforms.uNight = night;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aGlow;varying float vG;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG=aGlow;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vG;uniform float uNight;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*vG*(.35+1.2*uNight);');
    };
    const o = new THREE.Mesh(g, m); o.receiveShadow = true; return o;
  }
  dispose() { this.tex?.dispose(); this.c.width = this.c.height = 1; }
}
