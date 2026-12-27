// Personal space. Nobody stands inside anybody else: people who are standing shift a step apart, people who are
// walking go round, and whoever is speaking with you has room for their hands.
const child = (a) => (a.kid ? .8 : 1);
// how much room b needs from a
const need = (a, b, W, gap) => (b === W || a === W ? 1.45 : a.work || b.work ? .72 : gap) * Math.min(child(a), child(b));
const segment = (x, z, A, B) => { const dx = B.x - A.x, dz = B.z - A.z, t = Math.max(0, Math.min(1, ((x - A.x) * dx + (z - A.z) * dz) / (dx * dx + dz * dz || 1))); return [x - A.x - dx * t, z - A.z - dz * t]; };

// would a step from (x, z) to (X, Z) take you into somebody? stepping away from them is always allowed
export const bump = (list, x, z, X, Z, r, skip) => { for (const a of list) { if (a === skip || a.x == null || a.car || a.home || a.off) continue; const d = Math.hypot(a.x - X, a.z - Z); if (d < r && d < Math.hypot(a.x - x, a.z - z)) return true; } return false; };

// the same for somebody on foot; two who began in the same place simply part
export const meets = (list, a, x, z, r = .64) => { for (const b of list) { if (b === a || b.x == null || b.car || b.home) continue; const ex = b.x - a.x, ez = b.z - a.z; if (ex > r || ex < -r || ez > r || ez < -r) continue; const d = Math.hypot(ex, ez), o = Math.hypot(b.x - x, b.z - z); if (d < r && d < o && o > .5) return true; } return false; };

// people standing: list is everyone near, loose(a) says who may move, most is the furthest one may move now
export function settle(list, loose, W, me, most, free, gap = 1.18, boxes = []) {
  for (const a of list) {
    a.slide = 0; if (a === W || !loose(a)) continue; let px = 0, pz = 0;
    for (const b of list) { if (b === a || b.l >= 0) continue; let ex = a.x - b.x, ez = a.z - b.z, d = Math.hypot(ex, ez); const r = need(a, b, W, gap); if (d >= r) continue; if (d < .02) { ex = Math.cos(a.seed * 40); ez = Math.sin(a.seed * 40); d = 1; } const k = (r - d + .02) / d * (loose(b) && b !== W ? .5 : 1); px += ex * k; pz += ez * k; }
    if (me) { const [ex, ez] = W ? segment(a.x, a.z, me, W) : [a.x - me.x, a.z - me.z], d = Math.hypot(ex, ez), r = W ? 1.05 : .9; if (d < r && d > .01) { px += ex / d * (r - d); pz += ez / d * (r - d); } }
    for (const b of boxes) { const o = Math.abs(a.x - b.x) < b.r + 2.5 && Math.abs(a.z - b.z) < b.r + 2.5 && leave(b, a.x, a.z, .34); if (o) { px += o[0] * 1.02; pz += o[1] * 1.02; } }
    const p = Math.hypot(px, pz); if (p < .015) continue; const k = Math.min(1, most / p), x = a.x + px * k, z = a.z + pz * k;
    if (boxes.length && enters(boxes, a.x, a.z, x, z, .2)) continue; if (free(x, z)) { a.x = x; a.z = z; a.slide = Math.min(p, most); } else if (free(x, a.z)) { a.x = x; a.slide = Math.min(p, most); } else if (free(a.x, z)) { a.z = z; a.slide = Math.min(p, most); }
  }
}

// a procession at the start: whoever stands in somebody else's place moves along or across the line
export function rank(L, gap = .88) {
  for (let n = 0; n < 30; n++) { let any = 0; for (let i = 0; i < L.length; i++) for (let j = 0; j < i; j++) { const a = L[i], b = L[j]; let ex = a.x - b.x, ez = a.z - b.z; if (Math.abs(ex) > gap || Math.abs(ez) > gap || Math.abs((a.y || 0) - (b.y || 0)) > 1) continue; let d = Math.hypot(ex, ez); if (d >= gap) continue; if (d < .03) { ex = a.way[2] + .3; ez = a.way[3] - .3; d = Math.hypot(ex, ez); ex /= d; ez /= d; d = 1; any = 1; } const r = Math.hypot(a.x - b.x, a.z - b.z), k = (gap - r) / d * .5; any = 1;
    for (const [q, g] of [[a, 1], [b, -1]]) { const px = ex * k * g, pz = ez * k * g, [, , dx, dz] = q.way; q.x += px; q.z += pz; q.s = Math.max(0, q.s + px * dx + pz * dz); q.side = (q.side || 0) + (-px * dz + pz * dx); } } if (!any) break; }
}
// on the march: nobody walks into the back of the one ahead. gives how fast to go, 0 to 1
export function pace(a, L) {
  const [, , dx, dz] = a.way; let k = 1; for (const b of L) { if (b === a) continue; const ex = b.x - a.x, ez = b.z - a.z; if (Math.abs(ex) > 1.3 || Math.abs(ez) > 1.3) continue; const f = ex * dx + ez * dz, g = Math.abs(ez * dx - ex * dz); if (f < 0 || f > 1.1 || g > .62 || (f < .02 && b.n < a.n)) continue; const same = dx * b.way[2] + dz * b.way[3]; if (same < .3) continue; k = Math.min(k, f < .8 ? .15 : Math.min(1, b.v * (b.go ?? 1) * same / a.v)); } return k;
}

// carts, cars, animals and stalls are boxes on the ground, turned the way they face: x across, z along, v how fast they come
export const crate = (x, z, ry, [x0, x1, z0, z1], v = 0, of = null) => ({ x, z, s: Math.sin(ry), c: Math.cos(ry), x0, x1, z0, z1, v, of, r: Math.hypot(Math.max(-x0, x1), Math.max(-z0, z1)) });
export const within = (b, px, pz, pad = 0) => { const dx = px - b.x, dz = pz - b.z; if (Math.abs(dx) > b.r + pad * 1.5 || Math.abs(dz) > b.r + pad * 1.5) return false; const lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c; return lx > b.x0 - pad && lx < b.x1 + pad && lz > b.z0 - pad && lz < b.z1 + pad; };
// do two of them touch?
export const touch = (p, q, pad = 0) => { if (Math.hypot(p.x - q.x, p.z - q.z) > p.r + q.r + pad) return false; const at = (a, b) => { for (const X of [a.x0, (a.x0 + a.x1) / 2, a.x1]) for (const t of [0, .25, .5, .75, 1]) { const Z = a.z0 + (a.z1 - a.z0) * t; if (within(b, a.x + X * a.c + Z * a.s, a.z - X * a.s + Z * a.c, pad)) return true; } return false; }; return at(p, q) || at(q, p); };
// how far inside one somebody is
const depth = (b, px, pz, pad) => { const dx = px - b.x, dz = pz - b.z, X = dx * b.c - dz * b.s, Z = dx * b.s + dz * b.c; return Math.min(X - b.x0, b.x1 - X, Z - b.z0, b.z1 - Z) + pad; };
// does it now cover somebody more than it did?
export const deeper = (b, was, x, z, pad) => { const d = depth(b, x, z, pad); if (d <= 0) return false; const o = depth(was, x, z, pad); return o < pad + .05 && d > Math.max(0, o) + 1e-4; };
// would this step take somebody into one, or further into it? out is always allowed
export const enters = (boxes, x, z, X, Z, pad) => boxes.some((b) => { const d = depth(b, X, Z, pad); if (d <= 0) return false; const o = depth(b, x, z, pad); return o < pad + .05 && d > Math.max(0, o) + 1e-4; }); /* whoever began in the middle of one simply walks out */
// the shortest way out of one; whoever stands just ahead of a cart on the move gets out sideways
export const leave = (b, px, pz, pad) => { const far = b.v > .05 ? 1.7 : 0, dx = px - b.x, dz = pz - b.z, lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c; if (lx <= b.x0 - pad || lx >= b.x1 + pad || lz <= b.z0 - pad || lz >= b.z1 + pad + far) return null; const side = lx > (b.x0 + b.x1) / 2 ? b.x1 + pad - lx : b.x0 - pad - lx, end = lz > (b.z0 + b.z1) / 2 ? b.z1 + pad - lz : b.z0 - pad - lz, across = far || Math.abs(side) < Math.abs(end), ox = across ? side : 0, oz = across ? 0 : end; return [ox * b.c + oz * b.s, -ox * b.s + oz * b.c]; };
// what a box covers of the ground ahead of somebody: from side to side, and from how near to how far
const cover = (b, x, z, tx, tz, nx, nz) => { let g0 = 1e9, g1 = -1e9, f0 = 1e9, f1 = -1e9; for (const lx of [b.x0, b.x1]) for (const lz of [b.z0, b.z1]) { const wx = b.x + lx * b.c + lz * b.s - x, wz = b.z - lx * b.s + lz * b.c - z, f = wx * tx + wz * tz, g = wx * nx + wz * nz; g0 = Math.min(g0, g); g1 = Math.max(g1, g); f0 = Math.min(f0, f); f1 = Math.max(f1, f); } return [g0, g1, f0, f1]; };

// on the move, on foot or on wheels: how far to the side of their own line they must go to pass everyone.
// a.way = [x, z, dx, dz] of that line; boxes = what stands or drives near; wide = [half their own width, half their length] of a cart or car
export function steer(a, list, W, me, dt, half, free, boxes = [], wide = null) {
  const [x, z, dx, dz] = a.way, tx = dx * a.dir, tz = dz * a.dir, nx = -dz, nz = dx, B = [], go = wide ? a.now : a.v, own = wide ? wide[0] : 0, long = wide ? wide[1] : 0, ahead = 3 + long + (wide ? go * 1.6 : 0); let near = 9; a.tight = false;
  const add = (ox, oz, r, back = .9) => { const ex = ox - x, ez = oz - z, f = ex * tx + ez * tz; if (f < -back - long || f > ahead) return; const g = ex * nx + ez * nz; B.push([g - r - own, g + r + own, f - long]); };
  for (const b of list) { if (b === a) continue; const ex = Math.abs(b.x - a.x), ez = Math.abs(b.z - a.z); if (ex > ahead + 1.5 || ez > ahead + 1.5) continue; if (!wide && Math.hypot(ex, ez) < 1.25) a.tight = true; add(b.x, b.z, wide ? .5 : b === W ? 1.45 : b.l >= 0 ? 1 : 1.08); }
  if (me) { add(me.x, me.z, wide ? .8 : 1.25); if (W) add((me.x + W.x) / 2, (me.z + W.z) / 2, 1.3); }
  for (const b of boxes) { if (b.of === a || Math.abs(b.x - x) > 24 || Math.abs(b.z - z) > 24) continue; const [g0, g1, f0, f1] = cover(b, x, z, tx, tz, nx, nz), v = b.v * (b.s * tx + b.c * tz), pad = own + (wide ? .3 : .36); /* v: how fast it moves the way they are going */ if (f0 > ahead + Math.max(0, -v) * 1.7 || f1 < -.5 - long - Math.max(0, v - go) * 1.7) continue; if (wide && f1 < -long) continue; B.push([g0 - pad, g1 + pad, f0 - long, 1]); if (!wide && f0 < 1.2 && f1 > -1) a.tight = true; }
  const cur = a.dodge ?? 0, past = (c) => B.some((b) => (b[3] || wide) && b[2] < 1.2 && Math.min(c, cur) < b[0] + .02 && Math.max(c, cur) > b[1] - .02), /* never through it to the other side */ ok = (c) => B.every((b) => c <= b[0] + .001 || c >= b[1] - .001) && !past(c) && Math.abs((a.side || 0) + c) <= half && (Math.abs(c) < .05 || free(x + nx * c, z + nz * c)), cost = (c) => Math.abs(c) + .8 * Math.abs(c - cur);
  let best = null; for (const c of [0, cur, ...B.flatMap((b) => [b[0], b[1]])]) if (ok(c) && (best == null || cost(c) < cost(best))) best = c;
  const to = best ?? cur, was = cur, rate = wide ? .12 + Math.min(1.1, go * .5) : 1.3;
  let step = Math.max(-1, Math.min(1, (to - cur) * 3)) * Math.min(dt, .1) * rate; if (wide && step) for (const b of list) { const ex = b.x - x, ez = b.z - z, f = ex * tx + ez * tz, g = ex * nx + ez * nz - cur; if (Math.abs(f) < long + .05 && g * step > 0 && Math.abs(g) < own + .45 && Math.abs(g) > own - .1) { step = 0; break; } } /* somebody stands right beside the wheels */
  a.dodge = a.dodge == null ? to : cur + step; a.drift = a.dodge - was; if (wide) return;
  // no way past: wait a moment for it to clear, and if it does not, turn back
  for (const b of B) if (cur > b[0] + .12 && cur < b[1] - .12 && (b[2] > 0 || b[3] && b[2] > -.4)) near = Math.min(near, Math.max(0, b[2]));
  a.jam = near < 1.35 ? (a.jam || 0) + dt : Math.max(0, (a.jam || 0) - dt * .5); a.halt = near < 1.35; if (a.jam > 5) { a.jam = 0; a.dir *= -1; a.halt = false; }
}
