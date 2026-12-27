"""Close-up skin for hands and feet: the photographed skins at full size over the hand and the foot, with what a hand really shows laid on top,
placed by the joints of the figure: lighter palm and its lines, creases where fingers fold, darker knuckles, nails, tendons and veins that grow with age.
Usage: python hands.py <unzipped asset packs folder> <assets folder>   Run after bodies.py. Needs numpy and Pillow."""
import sys, json, gzip, base64, glob
import numpy as np
from PIL import Image, ImageFilter
packs, out = sys.argv[1:3]; N = 512
h = json.load(open(f'{out}/people.json')); raw = gzip.decompress(base64.b64decode(json.load(open(f'{out}/bodies.json'))['gzip'])); n = h['verts']
uv = np.frombuffer(raw, np.uint16, n * 2, h['uv']).reshape(-1, 2) / 65535; sk = np.frombuffer(raw, np.uint8, n * 4, h['skin']).reshape(-1, 4); s, c = h['parts']['body']; idx = np.frombuffer(raw, np.uint16, h['indexCount'], h['index'])[s:s + c].reshape(-1, 3)
BOX = {'hand': (.348, .003, .208), 'foot': (.022, .003, .175)}   # left, bottom, side, in the skin's own map; the other hand and foot are the mirror image
find = lambda pat: sorted(glob.glob(f'{packs}/*/{pat}'))[0]
SK = [('woman', 'cutoff3d_indian_female_skin/indian_skin2e', 0), ('womanOld', 'onlytheghosts_old_eurasian_female/old_eurasian_female_diffuse', 1), ('man', None, 0), ('manOld', None, 1)]
src = open(__file__.replace('hands.py', 'faces.py')).read(); i = src.index('SK = ['); names = eval(src[i + 5:src.index(']', i) + 1]); SK[2] = ('man', names[4], .35); SK[3] = ('manOld', names[7], 1)
lin = lambda a: np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4); ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); G = lambda x, w: np.exp(-(x / w) ** 2)
def raster(P, NM, box):
    x0, y0, side = BOX[box]; pos = np.full((N, N, 3), np.nan); nor = np.zeros((N, N, 3)); bone = np.zeros((N, N), int); q = np.stack([(uv[:, 0] - x0) / side * N, (1 - (uv[:, 1] - y0) / side) * N], 1)
    T = idx[((q[idx] > -4) & (q[idx] < N + 4)).all((1, 2))]
    for t in T:
        a, b, c = q[t]; d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(d) < 1e-9: continue
        lo = np.maximum(np.floor(q[t].min(0)).astype(int) - 1, 0); hi = np.minimum(np.ceil(q[t].max(0)).astype(int) + 2, N); X, Y = np.meshgrid(np.arange(lo[0], hi[0]) + .5, np.arange(lo[1], hi[1]) + .5)
        w1 = ((X - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (Y - a[1])) / d; w2 = ((b[0] - a[0]) * (Y - a[1]) - (X - a[0]) * (b[1] - a[1])) / d; w0 = 1 - w1 - w2; m = (w0 > -.06) & (w1 > -.06) & (w2 > -.06); W = np.stack([w0, w1, w2], -1)[m]; yy, xx = np.mgrid[lo[1]:hi[1], lo[0]:hi[0]]; yy, xx = yy[m], xx[m]
        pos[yy, xx] = W @ P[t]; nor[yy, xx] = W @ NM[t]; bone[yy, xx] = sk[t[0], 0]
    return pos, nor / np.maximum(np.linalg.norm(nor, axis=-1, keepdims=True), 1e-6), bone
def noise(shape, cell, seed):
    r = np.random.default_rng(seed); g = r.random((shape[0] // cell + 3, shape[1] // cell + 3)); return np.asarray(Image.fromarray((g * 255).astype(np.uint8)).resize((shape[1] + 2 * cell, shape[0] + 2 * cell), Image.BICUBIC), float)[:shape[0], :shape[1]] / 255
def line(U, pts, w):   # how near each point of the palm is to a drawn line
    best = np.full(U.shape[:-1], 9.)
    for a, b in zip(pts[:-1], pts[1:]):
        a, b = np.array(a), np.array(b); t = np.clip(((U - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1); best = np.minimum(best, np.linalg.norm(U - a - t[..., None] * (b - a), axis=-1))
    return G(best, w)
def curve(p, k=10):
    p = np.array(p, float); o = []
    for i in range(len(p) - 1):
        a, b, c, d = p[max(i - 1, 0)], p[i], p[i + 1], p[min(i + 2, len(p) - 1)]
        for t in np.linspace(0, 1, k, endpoint=False): o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return o + [p[-1]]
for li, (fig, name, age) in enumerate(SK):
    F = h['figures'][fig]; P = np.frombuffer(raw, np.int16, n * 3, F['pos']).reshape(-1, 3) / 32767 * F['scale']; fn = np.cross(P[idx[:, 1]] - P[idx[:, 0]], P[idx[:, 2]] - P[idx[:, 0]]); grp = np.frombuffer(raw, np.uint16, n, h['group']); acc = np.zeros((grp.max() + 1, 3))
    for k in range(3): np.add.at(acc, grp[idx[:, k]], fn)
    NM = acc[grp]; NM = NM / np.maximum(np.linalg.norm(NM, axis=1, keepdims=True), 1e-9); J = {b: np.array(j) for b, j in zip(h['bones'], F['joints'])}
    im = Image.open(find(f'skins/{name}.png')).convert('RGB'); W = im.size[0]; s0 = W / 900; mean = lin(np.asarray(im.crop([int(q * s0) for q in (300, 180, 380, 240)]), float) / 255).mean((0, 1))
    for box in ('hand', 'foot'):
        x0, y0, side = BOX[box]; cut = im.crop([round(q * W) for q in (x0, 1 - y0 - side, x0 + side, 1 - y0)]).resize((N, N), Image.LANCZOS); a = lin(np.asarray(cut, float) / 255) / mean; pos, nor, bone = raster(P, NM, box); ok = ~np.isnan(pos[..., 0]); pos = np.nan_to_num(pos)
        if box == 'hand':
            w = J['wrist.R']; K = {f: [J[f'finger{f}-{k}.R'] for k in (1, 2, 3)] + [np.array(F['tips'][4 + f])] for f in range(1, 6)}; mid = (K[3][0] + K[4][0]) / 2; d = mid - w; L = np.linalg.norm(d); d /= L; ac = K[2][0] - K[5][0]; ac -= d * (ac @ d); ac /= np.linalg.norm(ac); pn = -np.cross(d, ac)
            base = a / np.maximum(a[ok].mean(0), 1e-6); a = np.clip(base, .3, 2) * .97                       # even out the studio light and keep the fine grain
            U = np.stack([(pos - w) @ d / L, (pos - w) @ ac / L], -1); face = nor @ pn; mm = .001 * L / .0915; f_of = np.zeros((N, N), int)
            for f in K:
                for k in (1, 2, 3): f_of[bone == h['bones'].index(f'finger{f}-{k}.R')] = f
            PN = {1: None}   # each finger looks its own way: toward where it folds
            for f in range(2, 6):
                q = K[f]; e0 = q[1] - q[0]; e0 /= np.linalg.norm(e0); e2 = q[3] - q[1]; e2 /= np.linalg.norm(e2); u = e2 - e0 * (e2 @ e0); u = u / np.linalg.norm(u) if np.linalg.norm(u) > .06 else pn; u = u + pn * .5; PN[f] = u / np.linalg.norm(u); t = ss(.2, .6, (pos - q[0]) @ e0 / np.linalg.norm(q[1] - q[0])) * (f_of == f); face = face * (1 - t) + (nor @ PN[f]) * t
            palm = ss(-.55, .60, face); dark = np.zeros((N, N)); pig = np.zeros((N, N)); nail = np.zeros((N, N)); rim = np.zeros((N, N)); moon = np.zeros((N, N)); edge = np.zeros((N, N)); wob = noise((N, N), 18, 5) - .5
            for f, q in K.items():
                e = [(q[i + 1] - q[i]) / np.linalg.norm(q[i + 1] - q[i]) for i in range(3)]; on = f_of == f
                for j in (1, 2):
                    t = (pos - q[j]) @ ((e[j - 1] + e[j]) / np.linalg.norm(e[j - 1] + e[j])) / mm; pf = ss(-.2, .3, nor @ (PN[f] if f > 1 else np.cross(e[1], np.cross(pn - ac * .8, e[1]))))
                    fold = max(G(0, 1), 1) * (G(t + wob * 1.2, .42) + (.8 * G(t - 1.9 + wob, .36) if j == 1 else 0)); dark += on * pf * fold * .42
                    rip = sum(G(t - o + wob * 2.2, .30) for o in ((-3.4, -1.7, .1, 1.9, 3.5) if j == 1 else (-1.2, .3, 1.6))); dark += on * (1 - pf) * rip * (.20 + .22 * age) * G(t, 5); pig += on * (1 - pf) * G(t, 5.5 if j == 1 else 3.6) * (1 if j == 1 else .6)
                t = (pos - q[0]) @ d / mm
                if f > 1: r = np.linalg.norm(pos - q[0] - pn * -.006, axis=-1) / mm; pig += (1 - palm) * G(r, 9.5) * .42; tb = (pos - (q[0] * .54 + q[1] * .46)) @ e[0] / mm; dark += on * palm * G(tb + wob, .42) * .5
                ln = np.linalg.norm(q[3] - q[2]); back = -(PN[f] - e[2] * (PN[f] @ e[2])) if f > 1 else np.cross(e[2], np.cross(-(pn * .35 - ac * .9), e[2])); back /= np.linalg.norm(back); sidev = np.cross(e[2], back); nc = q[2] + e[2] * ln * (.64 if f > 1 else .62); wd = {1: 6.6, 2: 5.0, 3: 5.4, 4: 5.0, 5: 4.1}[f] * (.88 if 'woman' in fig else 1); hl = {1: 7.2, 2: 5.8, 3: 6.2, 4: 5.9, 5: 4.7}[f]
                x = (pos - nc) @ sidev / mm / wd; y = (pos - nc) @ e[2] / mm / hl; dn = (np.abs(x) ** 2.6 + np.abs(y) ** 2.6) ** (1 / 2.6); up = ss(.05, .35, nor @ back) * on; nail = np.maximum(nail, up * ss(1.03, .93, dn)); rim = np.maximum(rim, up * G(dn - 1.03, .09) * ss(.95, .5, y)); moon = np.maximum(moon, up * ss(.42, .30, np.hypot(x, (y + .98) * .9))); edge = np.maximum(edge, up * ss(.72, .84, y) * ss(1.03, .93, dn))
            lines = line(U, curve([(1.0, .50), (.93, .28), (.90, .05), (.80, -.22), (.76, -.42)]), .0075) + line(U, curve([(.80, .50), (.74, .25), (.62, .0), (.45, -.25), (.40, -.36)]), .007) + line(U, curve([(.80, .50), (.70, .30), (.48, .16), (.22, .12), (.06, .16)]), .0085)
            fine = sum(line(U, curve([(rs.uniform(.15, .95), rs.uniform(-.45, .1)), (rs.uniform(.2, .9), rs.uniform(-.1, .4))]), .0035) for rs in [np.random.default_rng(3)] for _ in range(9)); inpalm = palm * (f_of == 0); dark += inpalm * (lines * .36 + fine * .13) + inpalm * sum(G(U[..., 0] - o, .009) for o in (-.015, .03)) * .35
            tint = np.ones((N, N, 3)); mixt = lambda t, k, col: t * (1 - k[..., None]) + t * k[..., None] * np.array(col)
            tint = mixt(tint, palm, (1.50, 1.42, 1.40)); tint = mixt(tint, np.clip(pig, 0, 1) * ss(.15, -.35, face) * .85, (.74, .70, .68)); flush = palm * (np.clip(noise((N, N), 40, 8) * 1.6 - .3, 0, 1)); tint = mixt(tint, flush, (1.06, .95, .93))
            veins = np.zeros((N, N)); tend = np.zeros((N, N)); rs = np.random.default_rng(11 + li)
            for f in range(2, 6):
                k = (K[f][0] - w) @ np.stack([d, ac], 1) / L; tend += line(U, curve([(.12, k[1] * .35), (.55, k[1] * .8), (.93, k[1])]), .035); o = (k[1] + ((K[f + 1][0] - w) @ ac / L if f < 5 else k[1] - .2)) / 2; veins += line(U, curve([(.95, o + rs.uniform(-.03, .03)), (.75, o + rs.uniform(-.07, .07)), (.55, o * .8 + rs.uniform(-.09, .09)), (.32, o * .5 + rs.uniform(-.08, .08)), (.05, o * .5 + rs.uniform(-.1, .1))]), .016)
            veins += line(U, curve([(.72, .28), (.60, .05), (.66, -.2)]), .014) + line(U, curve([(.45, .20), (.36, -.02), (.42, -.25)]), .014); bk = (1 - palm) * (f_of == 0); vk = .12 + .88 * age
            tint = mixt(tint, np.clip(tend, 0, 1) * bk * .5 * vk, (1.16, 1.14, 1.12)); tint = mixt(tint, np.clip(veins, 0, 1) * bk * .85 * vk, (.80, .90, .95))
            if age == 1:
                spots = np.zeros((N, N))
                for _ in range(34): p = np.array([rs.uniform(0, 1), rs.uniform(-.45, .5)]); spots = np.maximum(spots, ss(1.2, .5, np.linalg.norm(U - p, axis=-1) / rs.uniform(.008, .028)))
                tint = mixt(tint, spots * bk * .6, (.70, .62, .55)); dark += bk * np.clip(noise((N, N), 5, 4) - .55, 0, 1) * .5
            tint *= 1 - np.clip(dark, 0, .75)[..., None] * np.array([.62, .74, .80]); grain = a / np.maximum(np.asarray(Image.fromarray((np.clip(a / 2, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(9)), float) / 255 * 2, .05); a = np.clip(grain, .6, 1.5) * tint * .93
            nc = np.array([1.52, 1.30, 1.24]) * (.97 + .06 * noise((N, N), 9, 2)[..., None]); a = a * (1 - nail[..., None] * .88) + nc * nail[..., None] * .88; a = a * (1 - (moon * .35)[..., None]) + np.array([1.85, 1.75, 1.68]) * (moon * .35)[..., None]; a = a * (1 - (edge * .75)[..., None]) + np.array([2.0, 2.05, 2.1]) * (edge * .75)[..., None]; a *= 1 - (np.clip(rim, 0, 1) * .42)[..., None]
        bad = ~ok; A = np.clip(a, .05, 3)
        for _ in range(10):   # carry the edge colour outward so that no seam shows
            m = ~bad; acc = np.zeros_like(A); cnt = np.zeros((N, N))
            for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)): acc += np.roll(A * m[..., None], (dy, dx), (0, 1)); cnt += np.roll(m, (dy, dx), (0, 1))
            g = bad & (cnt > 0); A[g] = acc[g] / cnt[g][:, None]; bad = bad & ~g
        Image.fromarray((np.sqrt(np.clip(A / 3, 0, 1)) * 255).round().astype(np.uint8)).save(f'{out}/skin/{box}{li}.webp', quality=90)
g = np.array([[uv[i, 0], uv[j, 0]] for i, j in []]); print('ok')
