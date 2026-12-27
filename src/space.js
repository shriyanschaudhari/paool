// Personal space. Nobody stands inside anybody else: people who are standing shift a step apart, people who are
// walking go round, and whoever is speaking with you has room for their hands.
const child = (a) => (a.kid ? .8 : 1);
// how much room b needs from a
const need = (a, b, W, gap) => (b === W || a === W ? 1.45 : a.work || b.work ? .72 : gap) * Math.min(child(a), child(b));
const segment = (x, z, A, B) => { const dx = B.x - A.x, dz = B.z - A.z, t = Math.max(0, Math.min(1, ((x - A.x) * dx + (z - A.z) * dz) / (dx * dx + dz * dz || 1))); return [x - A.x - dx * t, z - A.z - dz * t]; };

// would a step from (x, z) to (X, Z) take you into somebody? stepping away from them is always allowed
export const bump = (list, x, z, X, Z, r, skip) => { for (const a of list) { if (a === skip || a.x == null || a.car || a.home || a.off) continue; const d = Math.hypot(a.x - X, a.z - Z); if (d < r && d < Math.hypot(a.x - x, a.z - z)) return true; } return false; };

// people standing: list is everyone near, loose(a) says who may move, most is the furthest one may move now
export function settle(list, loose, W, me, most, free, gap = 1.18) {
  for (const a of list) {
    a.slide = 0; if (a === W || !loose(a)) continue; let px = 0, pz = 0;
    for (const b of list) { if (b === a || b.l >= 0) continue; let ex = a.x - b.x, ez = a.z - b.z, d = Math.hypot(ex, ez); const r = need(a, b, W, gap); if (d >= r) continue; if (d < .02) { ex = Math.cos(a.seed * 40); ez = Math.sin(a.seed * 40); d = 1; } const k = (r - d + .02) / d * (loose(b) && b !== W ? .5 : 1); px += ex * k; pz += ez * k; }
    if (me) { const [ex, ez] = W ? segment(a.x, a.z, me, W) : [a.x - me.x, a.z - me.z], d = Math.hypot(ex, ez), r = W ? 1.05 : .9; if (d < r && d > .01) { px += ex / d * (r - d); pz += ez / d * (r - d); } }
    const p = Math.hypot(px, pz); if (p < .015) continue; const k = Math.min(1, most / p), x = a.x + px * k, z = a.z + pz * k;
    if (free(x, z)) { a.x = x; a.z = z; a.slide = Math.min(p, most); } else if (free(x, a.z)) { a.x = x; a.slide = Math.min(p, most); } else if (free(a.x, z)) { a.z = z; a.slide = Math.min(p, most); }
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

// people walking: how far to the side of their own line they must go to pass everyone. a.way = [x, z, dx, dz] of that line
export function steer(a, list, W, me, dt, half, free) {
  const [x, z, dx, dz] = a.way, tx = dx * a.dir, tz = dz * a.dir, nx = -dz, nz = dx, B = []; let near = 9; a.tight = false;
  const add = (ox, oz, r, back = .9) => { const ex = ox - x, ez = oz - z, f = ex * tx + ez * tz; if (f < -back || f > 3) return; const g = ex * nx + ez * nz; B.push([g - r, g + r, f]); };
  for (const b of list) { if (b === a) continue; const d = Math.hypot(b.x - a.x, b.z - a.z); if (d < 1.25) a.tight = true; if (d > 4.5) continue; add(b.x, b.z, b === W ? 1.45 : b.l >= 0 ? 1 : 1.08); }
  if (me) { add(me.x, me.z, 1.25); if (W) add((me.x + W.x) / 2, (me.z + W.z) / 2, 1.3); }
  const cur = a.dodge ?? 0, ok = (c) => B.every((b) => c <= b[0] + .001 || c >= b[1] - .001) && Math.abs((a.side || 0) + c) <= half && (Math.abs(c) < .05 || free(x + nx * c, z + nz * c)), cost = (c) => Math.abs(c) + .8 * Math.abs(c - cur);
  let best = null; for (const c of [0, cur, ...B.flatMap((b) => [b[0], b[1]])]) if (ok(c) && (best == null || cost(c) < cost(best))) best = c;
  // no way past: wait a moment for it to clear
  for (const b of B) if (b[2] > 0 && cur > b[0] + .12 && cur < b[1] - .12) near = Math.min(near, b[2]);
  a.jam = near < 1.35 ? (a.jam || 0) + dt : Math.max(0, (a.jam || 0) - dt * .5); a.halt = near < 1.35 && a.jam < 6;
  const to = best ?? cur; a.dodge = a.dodge == null ? to : cur + Math.max(-1, Math.min(1, (to - cur) * 3)) * Math.min(dt, .1) * 1.3;
}
