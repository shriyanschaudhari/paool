"""Relief, coast, rivers and modern state outlines for the opening map.
Usage: python subcontinent.py <work dir> <out dir>
Sources: AWS/Mapzen terrain tiles; Natural Earth (public domain)."""
import io, json, math, os, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageDraw
from shapely.geometry import shape, box, mapping
from shapely.ops import unary_union

work, out = sys.argv[1:3]; os.makedirs(work, exist_ok=True); os.makedirs(out, exist_ok=True)
W, E, S, N, Z, PPD = 60, 98, 4, 38, 6, 30
NE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/'
FILES = ['ne_50m_land', 'ne_50m_rivers_lake_centerlines', 'ne_10m_admin_1_states_provinces']

def get(url, path):
    if not os.path.exists(path):
        r = urllib.request.Request(url, headers={'User-Agent': 'history-sim-research/0.1'})
        data = urllib.request.urlopen(r, timeout=90).read()
        with open(path + '.part', 'wb') as f: f.write(data)
        os.replace(path + '.part', path)
    return path

tx = lambda lon: (lon + 180) / 360 * 2 ** Z
ty = lambda lat: (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * 2 ** Z
X0, X1, Y0, Y1 = int(tx(W)), int(tx(E)), int(ty(N)), int(ty(S))
with ThreadPoolExecutor(8) as p:
    jobs = [p.submit(get, NE + f + '.geojson', f'{work}/{f}.geojson') for f in FILES]
    tiles = {(x, y): p.submit(get, f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png', f'{work}/{Z}_{x}_{y}.png') for x in range(X0, X1 + 1) for y in range(Y0, Y1 + 1)}
    for j in jobs + list(tiles.values()): j.result()

M = np.zeros(((Y1 - Y0 + 1) * 256, (X1 - X0 + 1) * 256), np.float32)
for (x, y), j in tiles.items():
    a = np.asarray(Image.open(j.result()).convert('RGB'), np.float32)
    M[(y - Y0) * 256:(y - Y0 + 1) * 256, (x - X0) * 256:(x - X0 + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768

w, h = (E - W) * PPD, (N - S) * PPD
u = np.array([(tx(W + (i + .5) / PPD) - X0) * 256 - .5 for i in range(w)])
v = np.array([(ty(N - (j + .5) / PPD) - Y0) * 256 - .5 for j in range(h)])
i0, j0 = np.floor(u).astype(int), np.floor(v).astype(int); a, b = (u - i0)[None], (v - j0)[:, None]
H = (M[j0][:, i0] * (1 - a) + M[j0][:, i0 + 1] * a) * (1 - b) + (M[j0 + 1][:, i0] * (1 - a) + M[j0 + 1][:, i0 + 1] * a) * b

frame = box(W, S, E, N); load = lambda f: json.load(open(f'{work}/{f}.geojson'))['features']
land = unary_union([shape(f['geometry']).buffer(0) for f in load(FILES[0])]).intersection(frame)
px = lambda c: [((x - W) * PPD, (N - y) * PPD) for x, y, *_ in c]
mask = Image.new('L', (w, h)); d = ImageDraw.Draw(mask)
polys = lambda g: list(getattr(g, 'geoms', [g]))
for g in polys(land):
    d.polygon(px(g.exterior.coords), fill=255)
    for r in g.interiors: d.polygon(px(r.coords), fill=0)
m = np.asarray(mask); H = np.where(m > 0, np.clip(H, 0, 9000), 0).round().astype(int)
Image.fromarray(np.dstack([H >> 8, H & 255, m]).astype(np.uint8)).save(f'{out}/subcontinent.png', optimize=True)

rnd = lambda g, n: [[[round(x, n), round(y, n)] for x, y, *_ in l.coords] for l in polys(g) if l.geom_type == 'LineString' and len(l.coords) > 1]
rivers = {}
for f in load(FILES[1]):
    g = shape(f['geometry'])
    if g.intersects(frame) and f['properties'].get('name'): rivers.setdefault(f['properties']['name'], []).extend(rnd(g.intersection(frame).simplify(.02), 3))
states = {f['properties']['name']: shape(f['geometry']).buffer(0) for f in load(FILES[2]) if f['properties'].get('admin') == 'India'}
json.dump({k: mapping(g) for k, g in states.items()}, open(f'{work}/states.json', 'w'))
mh = states['Maharashtra'].simplify(.012)
json.dump({'bounds': [W, S, E, N], 'maharashtra': [[[round(x, 3), round(y, 3)] for x, y in g.exterior.coords] for g in polys(mh) if g.area > .002], 'rivers': rivers}, open(f'{out}/subcontinent.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print('image', w, h, os.path.getsize(f'{out}/subcontinent.png') // 1024, 'KB; json', os.path.getsize(f'{out}/subcontinent.json') // 1024, 'KB')
print('highest', H.max(), 'm; land share', round(float((m > 0).mean()), 3)); print('states', sorted(states)); print('rivers', sorted(rivers))
at = lambda lon, lat: int(H[int((N - lat) * PPD), int((lon - W) * PPD)])
print('Pune', at(73.855, 18.52), 'Nagpur', at(79.09, 21.15), 'Mahabaleshwar', at(73.66, 17.92), 'Attock', at(72.24, 33.77), 'Cuttack', at(85.88, 20.46))
