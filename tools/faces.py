"""Packs photographic skins and hair (MakeHuman community, CC0) for the figures made by bodies.py.
Usage: python faces.py <base mesh folder> <unzipped asset packs folder> <out dir>   Needs numpy and Pillow."""
import sys, os, json, gzip, base64, glob
import numpy as np
from PIL import Image
src, packs, dest = sys.argv[1:4]; here = os.path.dirname(os.path.abspath(__file__)); os.makedirs(dest, exist_ok=True)
sys.argv = ['bodies.py', src, dest]; exec(open(f'{here}/bodies.py').read().split('PARTS =')[0])   # V, UV, G and the figures P
find = lambda pat: sorted(glob.glob(f'{packs}/*/{pat}'))[0]
# each skin is stored as its difference from its own average tone, so one photograph serves every complexion
SK = ['cutoff3d_indian_female_skin/indian_skin2e', 'onlytheghosts_young_eurasian_female/young_eurasian_female_diffuse', 'onlytheghosts_middle_aged_eurasian_female/middleage_eurasian_female_diffuse', 'onlytheghosts_old_eurasian_female/old_eurasian_female_diffuse', 'young_caucasian_male/young_lightskinned_male_diffuse', 'young_caucasian_male2/young_lightskinned_male_diffuse2', 'middleage_caucasian_male/middleage_lightskinned_male_diffuse', 'onlytheghosts_old_eurasian_male/old_eurasian_male_diffuse']
lin = lambda a: np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)
def ratio(im, mean): return Image.fromarray((np.sqrt(np.clip(lin(np.asarray(im, float) / 255) / mean / 3, 0, 1)) * 255).round().astype(np.uint8))
S = 2048 / 900; box = [int(q * S) for q in (640, 335, 900, 595)]
for i, s in enumerate(SK):
    im = Image.open(find(f'skins/{s}.png')).convert('RGB').resize((2048, 2048)); a = lin(np.asarray(im.crop([int(q * S) for q in (775, 395, 800, 430)]), float) / 255).mean((0, 1))
    ratio(im.crop(box).resize((592, 592), Image.LANCZOS), a).save(f'{dest}/face{i}.webp', quality=95)   # the photograph's own size: nothing is lost and nothing invented
    if i in (0, 4): m = lin(np.asarray(im.crop([int(q * S) for q in (300, 180, 380, 240)]), float) / 255).mean((0, 1)); ratio(im.resize((1024, 1024), Image.LANCZOS), m).save(f'{dest}/body{i // 4}.webp', quality=84)
# hair: fitted to every head it is worn on
STY = {'bun': ('rehmanpolanski_hair_bun_brown', ['woman', 'womanLean', 'womanFull', 'womanOld', 'girl']), 'braid': ('elvs_french_braid_variation', ['girl', 'woman', 'womanLean']), 'crop': ('short01', ['man', 'manLean', 'manBroad', 'manHeavy', 'manOld', 'boy']), 'wave': ('short02', ['man', 'manLean', 'manBroad', 'manHeavy', 'manOld', 'boy']), 'sweep': ('short04', ['man', 'manLean', 'manBroad', 'manHeavy', 'manOld', 'boy']), 'wild': ('sonntag78_junglebook_hair', ['man', 'manLean', 'manOld', 'boy', 'woman', 'womanLean', 'womanOld', 'girl'])}
blob, off, head = [], 0, {}
def put(a):
    global off
    b = a.tobytes(); b += b'\0' * (-len(b) % 4); blob.append(b); o = off; off += len(b); return o
for li, (k, (d, who)) in enumerate(STY.items()):
    D = os.path.dirname(find(f'hair/{d}/*.mhclo')); R, sc, on = [], {}, False
    for l in open(glob.glob(D + '/*.mhclo')[0]):
        t = l.split()
        if not t or t[0][0] == '#': continue
        if t[0] in ('x_scale', 'y_scale', 'z_scale'): sc[t[0][0]] = (int(t[1]), int(t[2]), float(t[3]))
        elif t[0] == 'verts': on = True
        elif on and len(t) == 9: R.append([float(q) for q in t])
        elif on and len(t) == 1 and t[0].isdigit(): R.append([float(t[0])] * 3 + [1, 0, 0, 0, 0, 0])
    R = np.array(R); I = R[:, :3].astype(int); T, F, vt = [], [], {}
    for l in open(glob.glob(D + '/*.obj')[0]):
        t = l.split()
        if t and t[0] == 'vt': T.append([float(t[1]), float(t[2])])
        elif t and t[0] == 'f':
            c = [vt.setdefault(tuple(int(q) - 1 for q in (p.split('/') + ['1'])[:2]), len(vt)) for p in t[1:]]
            for i in range(2, len(c)): F += [c[0], c[i - 1], c[i]]
    own = np.array([v for v, _ in vt]); uv = np.array([T[u] for _, u in vt]); fig = {}
    for f in who:
        p = P[f]; body = p[np.unique([v for g in G['body'] for v, _ in g])]; q = p - [0, body[:, 1].min(), 0]; s = [abs(q[sc[a][0]][j] - q[sc[a][1]][j]) / sc[a][2] if a in sc else .1 for j, a in enumerate('xyz')]
        h = (q[I] * R[:, 3:6, None]).sum(1) + R[:, 6:9] * s; m = float(np.abs(h).max()); fig[f] = [put((h[own] / m * 32767).round().astype(np.int16)), m]
    head[k] = {'layer': li, 'n': len(own), 'uv': put((np.clip(uv, 0, 1) * 65535).round().astype(np.uint16)), 'index': put(np.array(F, np.uint16)), 'count': len(F), 'fit': fig}
    tex = [x for x in glob.glob(D + '/*.png') if not any(z in x for z in ('norm', 'nrm'))]; im = Image.open(tex[0]).convert('RGBA').resize((512, 512), Image.LANCZOS); a = np.asarray(im, float); lum = lin(a[..., :3].mean(-1) / 255); o = a[..., 3] > 128; g = np.sqrt(np.clip(lum / lum[o].mean() / 4, 0, 1)) * 255
    np.save('/dev/null', g) if 0 else Image.merge('RGB', [Image.fromarray(g.astype(np.uint8)), Image.fromarray(a[..., 3].astype(np.uint8)), Image.new('L', (512, 512))]).save(f'{dest}/hair{li}.webp', quality=90); print(k, d, os.path.basename(tex[0]), len(own), len(F) // 3, 'opaque', round(float(o.mean()), 2), h.min(0).round(2), h.max(0).round(2))
json.dump({'gzip': base64.b64encode(gzip.compress(b''.join(blob), 9, mtime=0)).decode(), 'styles': head}, open(f'{dest}/hair.json', 'w'), separators=(',', ':')); print('hair MB', off / 1e6)
