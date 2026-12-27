// What plays on the screen of 1913: a stage-like tableau in the manner of the first silent films. A painted palace,
// a king, a queen, a boy and a sage, drawn in greys with grain, scratches and the small shake of a hand-cranked projector.
// It is an imagined scene, not a copy of any surviving frame.
const W = 960, H = 720, ease = (t) => t * t * (3 - 2 * t), wave = (t, a, b) => a + (b - a) * ease(.5 + .5 * Math.sin(t));
const grey = (v) => { v = Math.max(0, Math.min(255, v | 0)); return `rgb(${v},${v},${v - 4 < 0 ? 0 : v - 4})`; };

function backdrop() {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const sky = g.createLinearGradient(0, 0, 0, 470); sky.addColorStop(0, grey(150)); sky.addColorStop(1, grey(205)); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  // garden seen through the arches
  for (let i = 0; i < 26; i++) { const x = (i * 137) % W, y = 380 + (i * 53) % 60; const b = g.createRadialGradient(x, y, 4, x, y, 60); b.addColorStop(0, grey(118 + i % 4 * 10)); b.addColorStop(1, 'rgba(120,120,116,0)'); g.fillStyle = b; g.fillRect(x - 60, y - 60, 120, 120); }
  // wall with three cusped arches
  g.fillStyle = grey(172); g.beginPath(); g.rect(0, 0, W, 480);
  for (const cx of [170, 480, 790]) { const w = 104, y0 = 480, y1 = 235; g.moveTo(cx - w, y0); g.lineTo(cx - w, y1); for (let i = 1; i <= 7; i++) { const a = Math.PI * (1 - i / 7), am = Math.PI * (1 - (i - .5) / 7); g.quadraticCurveTo(cx + Math.cos(am) * (w - 26), y1 - Math.sin(am) * 106, cx + Math.cos(a) * w, y1 - Math.sin(a) * 118); } g.lineTo(cx + w, y0); g.closePath(); } g.fill('evenodd');
  for (const cx of [325, 635, 20, 940]) { const p = g.createLinearGradient(cx - 34, 0, cx + 34, 0); p.addColorStop(0, grey(108)); p.addColorStop(.35, grey(208)); p.addColorStop(1, grey(92)); g.fillStyle = p; g.fillRect(cx - 24, 196, 48, 290); g.fillRect(cx - 38, 176, 76, 24); g.fillRect(cx - 40, 470, 80, 26); g.fillStyle = grey(120); for (let y = 215; y < 460; y += 40) g.fillRect(cx - 24, y, 48, 3); }
  g.fillStyle = grey(140); g.fillRect(0, 96, W, 14); g.fillRect(0, 60, W, 6); g.fillStyle = grey(196); for (let x = 12; x < W; x += 34) { g.beginPath(); g.arc(x, 82, 9, 0, 7); g.fill(); }
  // curtains gathered at the sides
  for (const s of [0, 1]) for (let i = 0; i < 9; i++) { const x = s ? W - i * 14 : i * 14, q = g.createLinearGradient(x - 9, 0, x + 9, 0); q.addColorStop(0, grey(42)); q.addColorStop(.5, grey(104)); q.addColorStop(1, grey(36)); g.fillStyle = q; g.beginPath(); g.moveTo(x - 9, 0); g.quadraticCurveTo(x + (s ? -26 : 26), 210, x - 9 + (s ? 34 : -34), 500); g.lineTo(x + 12 + (s ? 34 : -34), 500); g.quadraticCurveTo(x + 22 + (s ? -26 : 26), 210, x + 9, 0); g.fill(); }
  // floor in squares, running away to a point
  const f = g.createLinearGradient(0, 480, 0, H); f.addColorStop(0, grey(126)); f.addColorStop(1, grey(78)); g.fillStyle = f; g.fillRect(0, 480, W, H - 480); g.strokeStyle = grey(66); g.lineWidth = 2; for (let i = -14; i <= 14; i++) { g.beginPath(); g.moveTo(480 + i * 46, 480); g.lineTo(480 + i * 170, H); g.stroke(); } for (let i = 0; i < 8; i++) { const y = 480 + 240 * (i / 8) ** 1.7; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  // the throne
  g.fillStyle = grey(60); g.fillRect(396, 440, 168, 90); g.fillStyle = grey(170); g.fillRect(388, 432, 184, 14); g.beginPath(); g.moveTo(404, 432); g.quadraticCurveTo(400, 300, 480, 276); g.quadraticCurveTo(560, 300, 556, 432); g.fill(); g.fillStyle = grey(74); g.beginPath(); g.moveTo(420, 432); g.quadraticCurveTo(418, 320, 480, 298); g.quadraticCurveTo(542, 320, 540, 432); g.fill();
  return c;
}
// a limb that thins towards the hand, lit from the left
function limb(g, pts, w0, w1, v) { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], n = 12; for (let j = 0; j <= n; j++) { const t = j / n, w = w0 + (w1 - w0) * (i + t) / (pts.length - 1), x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; g.fillStyle = grey(v - 34); g.beginPath(); g.arc(x + w * .16, y + w * .1, w, 0, 7); g.fill(); g.fillStyle = grey(v); g.beginPath(); g.arc(x - w * .14, y - w * .08, w * .74, 0, 7); g.fill(); } } }
// who: k king, q queen, b boy, s sage. L and R: raise of each arm, 0 down to 1 up
function player(g, x, y, h, who, dir, L, R, bow = 0) {
  g.save(); g.translate(x, y); g.scale(dir * h / 300, h / 300); const skin = who === 'q' ? 172 : 150, cloth = { k: 214, q: 96, b: 200, s: 128 }[who];
  g.fillStyle = 'rgba(20,20,20,.35)'; g.beginPath(); g.ellipse(8, 2, 70, 11, 0, 0, 7); g.fill();
  g.fillStyle = grey(skin - 20); for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 17 + 8, -5, 18, 7, 0, 0, 7); g.fill(); }
  const wide = who === 'q' ? 52 : who === 's' ? 44 : 40; let c = g.createLinearGradient(-wide, 0, wide, 0); c.addColorStop(0, grey(cloth + 26)); c.addColorStop(.55, grey(cloth - 12)); c.addColorStop(1, grey(cloth - 66)); g.fillStyle = c; g.beginPath(); g.moveTo(-27, -168); g.quadraticCurveTo(-wide - 4, -80, -wide, -10); g.quadraticCurveTo(0, 4, wide, -10); g.quadraticCurveTo(wide, -90, 27, -168); g.fill();
  g.lineWidth = 2; for (let i = -4; i <= 4; i++) { g.strokeStyle = grey(cloth - 46 - (i & 1) * 16); g.beginPath(); g.moveTo(i * 5, -164); g.quadraticCurveTo(i * 9 + 3, -80, i * wide * .22, -8); g.stroke(); } g.strokeStyle = grey(cloth > 150 ? 84 : 200); g.lineWidth = 4; g.beginPath(); g.moveTo(-wide + 1, -15); g.quadraticCurveTo(0, -1, wide - 1, -15); g.stroke();
  g.translate(0, -166); g.rotate(bow); g.translate(0, 166); // the upper body bends from the waist
  c = g.createLinearGradient(-34, 0, 34, 0); const top = who === 'q' ? 82 : skin; c.addColorStop(0, grey(top + 18)); c.addColorStop(1, grey(top - 52)); g.fillStyle = c; g.beginPath(); g.moveTo(-25, -160); g.quadraticCurveTo(-30, -205, -36, -238); g.quadraticCurveTo(-20, -250, 0, -251); g.quadraticCurveTo(20, -250, 36, -238); g.quadraticCurveTo(30, -205, 25, -160); g.fill();
  const arm = (s, r) => { const a = 1.35 - r * 2.3, b = a - .5 - r * .5; const e = [s * 35 + s * Math.cos(a) * 46, -234 + Math.sin(a) * 46], w = [e[0] + s * Math.cos(b) * 42, e[1] + Math.sin(b) * 42]; limb(g, [[s * 35, -234], e, w, [w[0] + s * Math.cos(b) * 13, w[1] + Math.sin(b) * 13]], 11, 6, skin); if (who !== 's') { g.strokeStyle = grey(232); g.lineWidth = 4; g.beginPath(); g.arc(w[0], w[1], 7, 0, 7); g.stroke(); } return w; };
  const hand = arm(-1, L); if (who === 's') { g.strokeStyle = grey(56); g.lineWidth = 6; g.beginPath(); g.moveTo(hand[0] - 6, hand[1] - 92); g.lineTo(hand[0] + 2, -4); g.stroke(); } arm(1, R);
  if (who === 'k' || who === 'b') { g.strokeStyle = grey(74); g.lineWidth = 15; g.beginPath(); g.moveTo(-30, -240); g.quadraticCurveTo(6, -210, 26, -166); g.stroke(); g.strokeStyle = grey(232); g.lineWidth = 3; for (const r of [15, 24]) { g.beginPath(); g.arc(0, -246, r, .25, 2.9); g.stroke(); } }
  if (who === 'q') { c = g.createLinearGradient(-20, -250, 30, -160); c.addColorStop(0, grey(150)); c.addColorStop(1, grey(76)); g.strokeStyle = c; g.lineWidth = 24; g.beginPath(); g.moveTo(24, -162); g.quadraticCurveTo(0, -214, -28, -240); g.stroke(); }
  if (who === 's') { g.strokeStyle = grey(44); g.lineWidth = 3; g.setLineDash([3, 5]); g.beginPath(); g.arc(0, -246, 34, .2, 2.9); g.stroke(); g.setLineDash([]); }
  // head
  g.fillStyle = grey(skin - 36); g.fillRect(-9, -262, 18, 20); c = g.createRadialGradient(-8, -285, 3, 0, -280, 30); c.addColorStop(0, grey(skin + 38)); c.addColorStop(1, grey(skin - 30)); g.fillStyle = c; g.beginPath(); g.ellipse(0, -279, 19, 25, 0, 0, 7); g.fill();
  g.fillStyle = grey(26); for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 7.5 + 2, -281, 3.6, 2, 0, 0, 7); g.fill(); g.fillRect(s * 7.5 - 3, -289, 10, 2.2); } g.fillStyle = grey(skin - 46); g.beginPath(); g.moveTo(2, -280); g.lineTo(6, -270); g.lineTo(0, -269); g.fill(); g.fillStyle = grey(60); g.fillRect(-4, -264, 11, 2.4);
  if (who === 'k') { g.fillStyle = grey(24); g.beginPath(); g.moveTo(2, -269); g.quadraticCurveTo(16, -271, 20, -276); g.quadraticCurveTo(12, -262, 2, -266); g.quadraticCurveTo(-10, -262, -17, -276); g.quadraticCurveTo(-12, -271, 2, -269); g.fill(); }
  if (who === 's') { g.fillStyle = grey(206); g.beginPath(); g.moveTo(-18, -274); g.quadraticCurveTo(-20, -226, 2, -206); g.quadraticCurveTo(22, -226, 19, -274); g.quadraticCurveTo(2, -258, -18, -274); g.fill(); g.strokeStyle = grey(150); g.lineWidth = 1.6; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 5, -262); g.quadraticCurveTo(i * 5, -236, 2 + i, -212); g.stroke(); } }
  g.fillStyle = grey(who === 's' ? 186 : 26); g.beginPath(); g.ellipse(-2, -294, 20, 13, -.1, Math.PI, 0); g.fill(); g.beginPath(); g.ellipse(-17, -280, 5, 17, 0, 0, 7); g.fill(); if (who === 'q') { g.beginPath(); g.ellipse(-22, -290, 12, 11, 0, 0, 7); g.fill(); } if (who === 's') { g.beginPath(); g.ellipse(0, -314, 11, 13, 0, 0, 7); g.fill(); }
  if (who === 'k' || who === 'b') { const e = who === 'k' ? 1 : .7; c = g.createLinearGradient(-20, 0, 20, 0); c.addColorStop(0, grey(250)); c.addColorStop(1, grey(130)); g.fillStyle = c; g.beginPath(); g.moveTo(-21, -294); g.lineTo(-24, -294 - 20 * e); g.lineTo(-11, -304 - 6 * e); g.lineTo(0, -300 - 36 * e); g.lineTo(11, -304 - 6 * e); g.lineTo(24, -294 - 20 * e); g.lineTo(21, -294); g.fill(); g.fillStyle = grey(50); for (const q of [-12, 0, 12]) { g.beginPath(); g.arc(q, -300, 2.6, 0, 7); g.fill(); } }
  g.restore();
}
export function silent() {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), bg = backdrop(); let last = -1;
  const draw = (t) => {
    if (t - last < 1 / 15 && last >= 0) return false; last = t; const u = t % 44, jx = (Math.random() - .5) * 3, jy = (Math.random() - .5) * 4;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0c0b0a'; g.fillRect(0, 0, W, H);
    if (u < 5) { g.strokeStyle = grey(200); g.lineWidth = 5; g.strokeRect(70, 70, W - 140, H - 140); g.lineWidth = 2; g.strokeRect(86, 86, W - 172, H - 172); g.fillStyle = grey(228); g.textAlign = 'center'; g.font = '92px "Tiro Devanagari Marathi", serif'; g.fillText('राजा हरिश्चंद्र', W / 2 + jx, 360 + jy); g.font = '44px "Tiro Devanagari Marathi", serif'; g.fillText('RAJA HARISHCHANDRA', W / 2 + jx, 460 + jy); g.font = '34px "Tiro Devanagari Marathi", serif'; g.fillText('१९१३', W / 2 + jx, 540 + jy); }
    else {
      g.translate(jx, jy); g.drawImage(bg, 0, 0);
      if (u < 26) { // the sage demands, the king offers all he has
        const go = ease(Math.min(1, (u - 5) / 5)); player(g, 662, 640, 330, 'q', -1, .25 + .1 * Math.sin(t * 1.3), wave(t * .9, .3, .55)); player(g, 760, 650, 220, 'b', -1, .2, wave(t * 1.7, .1, .5)); player(g, 190 + go * 60, 660, 372, 's', 1, .45, wave(t * 1.9, .35, .85), .04); player(g, 480, 648, 372, 'k', -1, wave(t * 1.1, .2, .7), wave(t * 1.1 + .6, .2, .75), u > 17 ? ease(Math.min(1, (u - 17) / 2)) * .28 : 0);
      } else { // they leave the palace on foot
        const go = (u - 26) / 18; player(g, 210, 640, 360, 's', 1, .4, .7 + .1 * Math.sin(t * 2)); for (const [w, h, o, q] of [['b', 226, 150, 2.1], ['q', 336, 60, 1.3], ['k', 380, -60, 1]]) player(g, 480 + o + go * 420, 652 + Math.abs(Math.sin(t * 3 + q)) * -6, h, w, 1, wave(t * 3 + q, .1, .3), wave(t * 3 + q + 3.1, .1, .3), .03 * Math.sin(t * 3 + q));
      }
      g.setTransform(1, 0, 0, 1, 0, 0); const v = g.createRadialGradient(W / 2, H / 2, 260, W / 2, H / 2, 640); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.72)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(${Math.random() < .5 ? '255,250,235' : '0,0,0'},${Math.random() * .09})`; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(245,240,225,.4)'; for (let i = 0; i < 3; i++) g.fillRect(Math.random() * W, 0, 1.4, H); for (let i = 0; i < 26; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(250,246,232,.6)' : 'rgba(8,8,8,.6)'; g.fillRect(Math.random() * W, Math.random() * H, 1 + Math.random() * 3, 1 + Math.random() * 3); } return true;
  };
  draw(0); return { canvas: cv, draw };
}
