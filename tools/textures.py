"""Packs Poly Haven's CC0 photographed materials for the browser.
Usage: python textures.py <work dir> <out dir>
<name>_c.webp is colour; <name>_n.webp holds the surface slope in red and green and roughness in blue; <name>_h.webp is height. 1024 px, plus 512 px for Low and Medium."""
import io, json, os, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
work, out = sys.argv[1:3]
# our name: (Poly Haven name, how much of its own colour to keep, tint)
SET = {'brick': ('medieval_red_brick', 1, (1, 1, 1)), 'oldbrick': ('castle_brick_07', 1, (1, 1, 1)), 'limewash': ('concrete_wall_003', .8, (1, 1, 1)), 'plaster': ('white_rough_plaster', .8, (1, .98, .94)), 'concrete': ('cracked_concrete_wall', .7, (1, 1, 1)),
       'wood': ('weathered_brown_planks', .9, (1, 1, 1)), 'tile': ('clay_roof_tiles_02', .8, (1, 1, 1)), 'mangalore': ('roof_09', 1, (1, 1, 1)), 'basalt': ('stone_brick_wall_001', .22, (1.05, 1.05, 1.08)), 'earth': ('dirt_floor', .8, (1, 1, 1)), 'mud': ('brown_mud_02', .9, (1, 1, 1)),
       'thatch': ('thatch_roof_angled', .3, (1.18, 1.02, .76)), 'cloth': ('rough_linen', 0, (1, 1, 1)), 'asphalt': ('asphalt_02', .8, (1, 1, 1)), 'grit': ('gravelly_sand', .75, (1, 1, 1)), 'hewn': ('plastered_stone_wall', .5, (1, 1, 1)), 'teak': ('dark_wood', .8, (1, 1, 1)), 'iron': ('rusty_metal_04', .9, (1, 1, 1)), 'bark': ('bark_brown_02', .7, (1, 1, 1))}
def get(u, p):
    if not os.path.exists(p) or not os.path.getsize(p):
        b = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'history-sim-research/0.1'}), timeout=60).read(); open(p, 'wb').write(b)
    return Image.open(p)
def one(k):
    n, keep, tint = SET[k]
    try:
        j = f'{work}/{n}.json'
        if not os.path.exists(j): open(j, 'wb').write(urllib.request.urlopen(urllib.request.Request(f'https://api.polyhaven.com/files/{n}', headers={'User-Agent': 'history-sim-research/0.1'}), timeout=60).read())
        f = json.load(open(f'{work}/{n}.json')); pick = lambda *w: next(f[q] for q in f if q.lower() in w)['1k']['jpg']['url']
        c = np.asarray(get(pick('diffuse', 'diff', 'albedo'), f'{work}/{n}_diff.jpg').convert('RGB'), float)
        nor = np.asarray(get(pick('nor_gl'), f'{work}/{n}_nor.jpg').convert('RGB')); ro = np.asarray(get(pick('rough'), f'{work}/{n}_rough.jpg').convert('L'))
        g = c @ np.array([.3, .59, .11]); c = np.clip((g[..., None] + (c - g[..., None]) * keep) * np.array(tint), 0, 255)
        N = np.dstack([nor[..., 0], nor[..., 1], ro]).astype(np.uint8); hi = [q for q in f if q.lower() in ('displacement', 'disp', 'height')]; H = np.asarray(get(f[hi[0]]['1k']['jpg']['url'], f'{work}/{n}_disp.jpg').convert('L'), float) if hi else np.full(ro.shape, 128.); lo, up = np.percentile(H, [1, 99]); H = np.clip((H - lo) / max(1, up - lo) * 255, 0, 255).astype(np.uint8); size = 0; mean = (c.reshape(-1, 3).mean(0) / 255).round(3).tolist()
        for d in (1024, 512):
            os.makedirs(f'{out}/{d}', exist_ok=True)
            for a, t, q in ((c.astype(np.uint8), 'c', 84), (N, 'n', 86), (H, 'h', 80)):
                p = f'{out}/{d}/{k}_{t}.webp'; Image.fromarray(a).resize((d, d), Image.LANCZOS).save(p, quality=q, method=5); size += os.path.getsize(p) if d == 1024 else 0
        return k, mean, size
    except Exception as e: return k, None, repr(e)
with ThreadPoolExecutor(7) as x: r = list(x.map(one, SET))
json.dump({'layers': [k for k, *_ in r], 'mean': {k: m for k, m, _ in r}, 'source': {k: SET[k][0] for k in SET}}, open(f'{out}/textures.json', 'w'))
for k in r: print(*k)
print('1024 set MB', round(sum(s for *_, s in r if isinstance(s, int)) / 1e6, 2))
