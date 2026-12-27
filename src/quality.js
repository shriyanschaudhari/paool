// Detail levels. The world is the same at every level; there is just less of it lower down.
export const LEVELS = {
  low: { name: 'Low', mr: 'कमी', ratio: 1, shadow: 0, people: 0.4, far: 700, houses: 5000, trees: 700, atlas: 2048, seg: 0, water: 0, lens: 0, cover: 0.25 },
  medium: { name: 'Medium', mr: 'मध्यम', ratio: 1.5, shadow: 1024, people: 0.7, far: 1100, houses: 12000, trees: 1800, atlas: 2048, seg: 1, water: 1, lens: 1, cover: 0.5 },
  high: { name: 'High', mr: 'उच्च', ratio: 2, shadow: 2048, people: 1, far: 1500, houses: 22000, trees: 3500, atlas: 4096, seg: 1, water: 1, lens: 2, cover: 1 },
  ultra: { name: 'Ultra', mr: 'सर्वोच्च', ratio: 2, shadow: 4096, people: 1.5, far: 2200, houses: 40000, trees: 6000, atlas: 4096, seg: 2, water: 1, lens: 3, cover: 1.8 },
};
for (const [k, tex] of Object.entries({ low: 0, medium: 0, high: 1, ultra: 1 })) LEVELS[k].tex = tex; // the large surface pictures
// a phone's screen is small but very sharp, so it gets a finer picture of a lighter world; it is made coarser only if the phone falls behind
export const TOUCH = matchMedia('(pointer:coarse)').matches; if (TOUCH) { LEVELS.low.ratio = 1.25; LEVELS.medium.ratio = 2; LEVELS.high.ratio = 2; }
const KEY = 'paool.detail';
export function pickLevel() {
  try { const s = localStorage.getItem(KEY); if (LEVELS[s]) return s; } catch {}
  const touch = TOUCH, mem = navigator.deviceMemory || 8, cores = navigator.hardwareConcurrency || 4;
  if (touch) return mem >= 8 ? 'medium' : 'low';
  return mem <= 4 || cores <= 4 ? 'medium' : 'high';
}
export function saveLevel(l) { try { localStorage.setItem(KEY, l); } catch {} }
