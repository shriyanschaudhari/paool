"""Turns realms.json into smooth distance fields, so borders can glide between dates, and tests each one.
Usage: python realms.py <work dir with states.json> <india pack dir> <contact sheet.png>"""
import json, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter
from shapely.geometry import shape, Polygon, Point
from shapely.ops import unary_union
work, pack, sheet = sys.argv[1:4]
W, E, S, N, P, K = 60, 98, 4, 38, 8, 4   # P cells a degree; K times finer while drawing
R = json.load(open(f'{pack}/realms.json')); ST = {k: shape(v) for k, v in json.load(open(f'{work}/states.json')).items()}
w, h = (E - W) * P, (N - S) * P
def field(g, soft):
    im = Image.new('L', (w * K, h * K)); d = ImageDraw.Draw(im); q = lambda c: [((x - W) * P * K, (N - y) * P * K) for x, y, *_ in c]
    for p in getattr(g, 'geoms', [g]):
        if not p.is_empty: d.polygon(q(p.exterior.coords), fill=255)
    m = np.asarray(im) > 0
    if not m.any(): return np.zeros((h, w), np.uint8)
    s = (edt(m) - edt(~m)) / K                     # cells, positive inside
    s = gaussian_filter(s.reshape(h, K, w, K).mean((1, 3)), 1.3 if soft else 0)   # rounds the straight edges of hand-drawn borders
    return np.clip(128 + s * 8, 0, 255).astype(np.uint8)
rows, bad, n = [], [], 0
for f in R['frames']:
    core = unary_union([ST[s] for s in f['states']]) if 'states' in f else unary_union([Polygon(p).buffer(.12).buffer(-.12) for p in f['core']])
    reach = unary_union([core] + [Polygon(p).buffer(0) for p in f.get('reach', [])])
    a, b = field(core, 'states' not in f), field(reach, 'states' not in f); rows.append((a, b))
    at = lambda A, n: A[int((N - R['places'][n][1]) * P), int((R['places'][n][0] - W) * P)] > 128
    hit = lambda g, n: g.contains(Point(R['places'][n]))
    for key, want, g, A in (('in', True, core, a), ('out', False, core, a), ('near', True, reach, b)):
        for p in f.get(key, []):
            n += 1
            if hit(g, p) != want: bad.append((f['year'], key, p))
            elif at(A, p) != want: bad.append((f['year'], key, p, 'only at map resolution'))
A = np.concatenate([np.dstack([a, b, b * 0]) for a, b in rows]); Image.fromarray(A).save(f'{pack}/data/realms.png', optimize=True)
print(len(rows), 'dates,', n, 'place tests, failures:', bad or 'none')
relief = np.asarray(Image.open(f'{pack}/data/subcontinent.png').convert('RGB').resize((w, h))); land = relief[..., 2] > 127
C = 5; S2 = Image.new('RGB', (w * C, (h + 16) * -(-len(rows) // C)), '#10202a'); d = ImageDraw.Draw(S2)
for i, (a, b) in enumerate(rows):
    im = np.where(land[..., None], [92, 98, 84], [26, 48, 62]).astype(np.uint8); im[land & (b > 128)] = [176, 120, 66]; im[land & (a > 128)] = [240, 130, 30]
    x, y = i % C * w, i // C * (h + 16); S2.paste(Image.fromarray(im), (x, y + 16)); d.text((x + 6, y + 2), f"{R['frames'][i]['year']} {R['frames'][i]['en']}", fill='white')
S2.save(sheet)
