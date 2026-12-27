// Fast-forward and rewind: days flicker past, the year runs, and then the world stops at the chosen moment.
const nf = new Intl.NumberFormat('mr-IN', { useGrouping: false }), words = (y) => (y < -9999 ? 'पुराश्मयुग' : y < 0 ? 'इ.स.पू. ' + nf.format(-Math.round(y)) : nf.format(Math.round(y)));
// the next frame, or a moment later when the page is hidden and frames stop coming
export const beat = (f) => { let done; const a = requestAnimationFrame(() => { if (!done) { done = 1; f(); } }); setTimeout(() => { if (!done) { done = 1; cancelAnimationFrame(a); f(); } }, 160); };
export async function warp(cv, from, to, calm, tick, build) {
  const g = cv.getContext('2d'), W = cv.width = innerWidth, H = cv.height = innerHeight, back = to.year < from.year ? -1 : 1, L = Array.from({ length: 150 }, () => [Math.random() * 6.283, Math.random(), .4 + Math.random(), Math.random()]), span = calm ? 700 : 1700;
  const y0 = from.year < -9999 ? -4000 : from.year, y1 = to.year < -9999 ? -4000 : to.year; let built = false, t0 = performance.now(), p = 0;
  const draw = (k, t) => { // k: strength, t: 0 to 1 through the years
    g.clearRect(0, 0, W, H); if (!calm) { g.globalCompositeOperation = 'lighter'; const R = Math.hypot(W, H) * .6; for (const [a, o, s, c] of L) { const q = (((o + back * performance.now() * .0011 * s) % 1) + 1) % 1, r = q * q * R, l = r * .22 * k; g.strokeStyle = c < .6 ? `rgba(255,214,150,${k * q * .5})` : `rgba(150,190,235,${k * q * .4})`; g.lineWidth = 1 + q * 3; g.beginPath(); g.moveTo(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r); g.lineTo(W / 2 + Math.cos(a) * (r + l), H / 2 + Math.sin(a) * (r + l)); g.stroke(); } g.globalCompositeOperation = 'source-over'; }
    const f = Math.max(0, (k - .55) / .45); g.fillStyle = `rgba(255,255,255,${f * f * .97})`; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${Math.min(170, W * .18)}px Mukta, sans-serif`; g.fillStyle = f > .5 ? '#26282c' : `rgba(255,244,220,${k})`; g.fillText(t > .985 ? to.label.mr : words(y0 + (y1 - y0) * t), W / 2, H / 2); };
  cv.style.opacity = 1; const run = (ms, fn) => new Promise((ok) => { const s = performance.now(), go = () => { const u = Math.min(1, (performance.now() - s) / ms); fn(u); u < 1 ? beat(go) : ok(); }; go(); }), e = (u) => u * u * (3 - 2 * u);
  await run(span, (u) => { tick(e(u) * .5); draw(e(Math.min(1, u * 1.15)), e(u) * .5); }); await run(60, () => draw(1, .5)); await build();
  await run(span, (u) => { tick(.5 + e(u) * .5); draw(1 - e(Math.max(0, u * 1.25 - .25)), .5 + e(Math.min(1, u * 1.2)) * .5); }); g.clearRect(0, 0, W, H); cv.style.opacity = 0; tick.done?.();
}
