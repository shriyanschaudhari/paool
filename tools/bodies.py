"""Packs MakeHuman's CC0 base mesh into a small file of posed-ready people.
Usage: python bodies.py <folder with base.obj, *.target, default.mhskel, default_weights.mhw> <out dir>
Each figure shares one topology, so garments made for one fit them all. Anatomy hidden by clothing is not exported."""
import base64, gzip
import json, sys
import numpy as np
src, out = sys.argv[1:3]
V, UV, G, cur = [], [], {}, None
for l in open(f'{src}/base.obj'):
    t = l.split()
    if not t: continue
    if t[0] == 'v': V.append([float(x) for x in t[1:4]])
    elif t[0] == 'vt': UV.append([float(x) for x in t[1:3]])
    elif t[0] == 'g': cur = t[1]
    elif t[0] == 'f': G.setdefault(cur, []).append([tuple(int(q) - 1 if q else -1 for q in (c.split('/') + [''])[:2]) for c in t[1:]])
V = np.array(V); UV = np.array(UV)
def target(n):
    d = np.zeros_like(V)
    for l in open(f'{src}/{n}.target'):
        t = l.split()
        if len(t) == 4 and t[0] != '#': d[int(t[0])] = [float(x) for x in t[1:]]
    return d
def figure(sex, age, build='averagemuscle-averageweight', k=1.0, mix=(.42, .46, .12)):
    d = sum(w * target(f'{e}-{sex}-{age}') for w, e in zip(mix, ('asian', 'caucasian', 'african')))
    a = target(f'universal-{sex}-{age}-averagemuscle-averageweight'); return V + d + a + k * (target(f'universal-{sex}-{age}-{build}') - a)
FIG = {'man': ('male', 'young'), 'manLean': ('male', 'young', 'averagemuscle-minweight', .55), 'manBroad': ('male', 'young', 'maxmuscle-averageweight', .5), 'manHeavy': ('male', 'young', 'averagemuscle-maxweight', .55), 'manOld': ('male', 'old', 'averagemuscle-minweight', .35),
       'woman': ('female', 'young'), 'womanLean': ('female', 'young', 'averagemuscle-minweight', .45), 'womanFull': ('female', 'young', 'averagemuscle-maxweight', .5), 'womanOld': ('female', 'old', 'averagemuscle-minweight', .3), 'boy': ('male', 'child'), 'girl': ('female', 'child')}
P = {k: figure(*a) * .1 for k, a in FIG.items()}                     # decimetres to metres
PARTS = {'body': ['body'], 'tights': ['helper-tights'], 'skirt': ['helper-skirt'], 'hair': ['helper-hair'], 'eyes': ['helper-l-eye', 'helper-r-eye'], 'lashes': [g for g in G if 'eyelashes' in g]}
sk = json.load(open(f'{src}/default.mhskel')); W = json.load(open(f'{src}/default_weights.mhw'))['weights']; B = sk['bones']
BODY = ['root', 'spine05', 'spine03', 'spine01', 'neck01', 'head'] + [b + s for s in ('.L', '.R') for b in ('clavicle', 'upperarm01', 'upperarm02', 'lowerarm01', 'lowerarm02', 'wrist', 'upperleg01', 'lowerleg01', 'foot')]
FINGERS = [f'finger{f}-{k}{s}' for s in ('.L', '.R') for f in range(1, 6) for k in range(1, 4)]
FACE = ['orbicularis03.L', 'orbicularis03.R', 'orbicularis04.L', 'orbicularis04.R', 'jaw', 'oris05', 'oris01', 'oris07.L', 'oris07.R', 'oris03.L', 'oris03.R']   # upper lids, lower lids, jaw, upper lip, lower lip, their corners
KEEP = BODY + FINGERS + FACE   # the last two groups are moved on top of the wrist or the head, not by the body's own clips
def home(b):
    while b not in KEEP: b = B[b]['parent'] or 'root'
    return b
near = {b: KEEP.index(home(b)) for b in B}; SW = np.zeros((len(V), len(KEEP)))
for b, l in W.items():
    if b in near:
        for v, w in l: SW[int(v), near[b]] += w
# the knuckles sit 17 mm nearer the wrist than the base skeleton has them, so a closed fist folds at the knuckle and not at the web
BACK = {2: .152, 3: .158, 4: .155, 5: .14}
def knuckle(J, f, s): return J[f'finger{f}-1{s}____head'] * (1 - BACK[f]) + J[f'wrist{s}____head'] * BACK[f]
J0 = {j: P['man'][vs].mean(0) for j, vs in sk['joints'].items()}
# the base skeleton's finger joints lie close under the back of the finger; a real one is near the middle, a little to the palm side, and folds without swallowing the flesh
RING = {}; mine = lambda f, s: np.where(sum(SW[:, KEEP.index(f'finger{f}-{k}{s}')] for k in (1, 2, 3)) > .6)[0]
def palm(J, s): d = J[f'finger3-1{s}____head'] - J[f'wrist{s}____head']; a = J[f'finger2-1{s}____head'] - J[f'finger5-1{s}____head']; n = np.cross(d, a) * (1 if s == '.L' else -1); return n / np.linalg.norm(n)
for s in ('.L', '.R'):
    for f in range(1, 6):
        for k in (2, 3):
            c = J0[f'finger{f}-{k}{s}____head']; d = c - J0[f'finger{f}-{k - 1}{s}____head']; d /= np.linalg.norm(d); v = mine(f, s); v = v[np.isin(v, [x for g in G['body'] for x, _ in g])]; t = P['man'][v] - c; RING[f, k, s] = v[(np.abs(t @ d) < .0045) & (np.linalg.norm(t, axis=1) < .017)]
def centre(J, p):
    for (f, k, s), v in RING.items():
        q = p[v]; n = palm(J, s); d = J[f'finger{f}-{k}{s}____head'] - J[f'finger{f}-{k - 1}{s}____head']; d /= np.linalg.norm(d); n = n - d * (n @ d); n /= np.linalg.norm(n); a = np.cross(d, n); c = J[f'finger{f}-{k}{s}____head']
        mid = lambda x: ((q - c) @ x).max() / 2 + ((q - c) @ x).min() / 2
        J[f'finger{f}-{k}{s}____head'] = c + n * (mid(n) + (.0012 if f > 1 else 0)) + a * mid(a)
    return J
centre(J0, P['man']); print({k: len(v) for k, v in RING.items() if k[2] == '.R'})
for s in ('.L', '.R'):
    for f in range(2, 6):
        c = KEEP.index(f'finger{f}-1{s}'); w0 = np.zeros(len(V)); w0[[int(v) for v, _ in W[f'metacarpal{f - 1}{s}']]] = [w for _, w in W[f'metacarpal{f - 1}{s}']]
        k = knuckle(J0, f, s); d = J0[f'finger{f}-2{s}____head'] - k; L = np.linalg.norm(d); t = ((P['man'] - k) @ (d / L)) / .001; g = np.clip((t + 9) / 20, 0, 1); g = g * g * (3 - 2 * g)
        tot = SW[:, c] + w0; new = tot * g; SW[:, KEEP.index('wrist' + s)] += SW[:, c] - new; SW[:, c] = new
SW = np.maximum(SW, 0)
# every finger is one clean chain: past the web it follows only its own bones, and each joint blends over a few millimetres, so a tight grip does not tear the skin
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); PM_ = P['man']
for s in ('.L', '.R'):
    I = {f: [KEEP.index(f'finger{f}-{k}{s}') for k in (1, 2, 3)] for f in range(1, 6)}; tot = {f: SW[:, I[f]].sum(1) for f in I}; own = np.array([max(I, key=lambda f: tot[f][v]) for v in range(len(V))])
    for f in I:
        m = (own == f) & (tot[f] > .02); a, b, c = [J0[f'finger{f}-{k}{s}____head'] for k in (1, 2, 3)]; e = J0[f'finger{f}-3{s}____tail'] if f'finger{f}-3{s}____tail' in J0 else c + (c - b) * .8
        if f > 1: a = knuckle(J0, f, s)
        u = lambda x, y: (y - x) / np.linalg.norm(y - x); d1, d2, d3 = u(a, b), u(b, c), u(c, e); mm = .001; t1 = (PM_ - a) @ d1 / np.linalg.norm(b - a)
        alone = ss(.42, .80, t1) if f > 1 else ss(.5, 1, t1); T = tot[f] + alone * (1 - tot[f]); g2 = ss(-9 * mm, 9 * mm, (PM_ - b) @ u(a * 0, d1 + d2)); g3 = ss(-6 * mm, 6 * mm, (PM_ - c) @ u(a * 0, d2 + d3)) * g2
        row = SW[m].copy(); others = row.copy(); others[:, I[f]] = 0; others *= (1 - alone[m])[:, None]; others *= ((1 - T[m]) / np.maximum(others.sum(1), 1e-6))[:, None]; others[:, I[f][0]] = (T * (1 - g2))[m]; others[:, I[f][1]] = (T * (g2 - g3))[m]; others[:, I[f][2]] = (T * g3)[m]; SW[m] = others
par = [KEEP.index(home(B[b]['parent'])) if B[b]['parent'] else -1 for b in KEEP]
use, parts, idx, uvs, order = {}, {}, [], [], []
for p, gs in PARTS.items():
    s = len(idx)
    for g in gs:
        for f in G[g]:
            c = []
            for v, u in f:
                if (v, u) not in use: use[v, u] = len(order); order.append(v); uvs.append(UV[u] if u >= 0 else (0, 0))
                c.append(use[v, u])
            for i in range(2, len(c)): idx += [c[0], c[i - 1], c[i]]
    parts[p] = [s, len(idx) - s]
order = np.array(order); n = len(order); w = SW[order]; top = np.argsort(-w, 1)[:, :4]; ww = np.take_along_axis(w, top, 1); bare = int((ww.sum(1) < .01).sum()); ww = ww / np.maximum(ww.sum(1, keepdims=True), 1e-6)
figs, blob, off = {}, [], 0
def put(a):
    global off
    b = a.tobytes(); b += b'\0' * (-len(b) % 4); blob.append(b); o = off; off += len(b); return o
head = {'verts': n, 'index': put(np.array(idx, np.uint32 if n > 65535 else np.uint16)), 'indexCount': len(idx), 'uv': put((np.clip(np.array(uvs), 0, 1) * 65535).round().astype(np.uint16)), 'skin': put(top.astype(np.uint8)), 'weight': put((ww * 255).round().astype(np.uint8)), 'group': put(order.astype(np.uint16)), 'parts': parts, 'bones': KEEP, 'body': len(BODY), 'parents': par, 'figures': {}}
for k, p in P.items():
    body = p[np.unique([v for f in G['body'] for v, _ in f])]; floor = body[:, 1].min(); q = p - [0, floor, 0]; J = centre({j: q[vs].mean(0) for j, vs in sk['joints'].items()}, q)
    for s in ('.L', '.R'):
        K = {f: knuckle(J, f, s) for f in BACK}
        for f in BACK: J[f'finger{f}-1{s}____head'] = K[f]
    m = float(np.abs(q[order]).max()); head['figures'][k] = {'pos': put((q[order] / m * 32767).round().astype(np.int16)), 'scale': m, 'height': round(float(body[:, 1].max() - floor), 3), 'joints': [[round(float(x), 4) for x in J[B[b]['head']]] for b in KEEP], 'tips': [[round(float(x), 4) for x in J[B[b]['tail']]] for b in FINGERS[2::3]]}
json.dump({'gzip': base64.b64encode(gzip.compress(b''.join(blob), 9, mtime=0)).decode()}, open(f'{out}/bodies.json', 'w')); json.dump(head, open(f'{out}/people.json', 'w'), separators=(',', ':'))
print('vertices', n, 'triangles', len(idx) // 3, {k: v[1] // 3 for k, v in parts.items()}, 'without weights', bare); print('bones', len(KEEP), 'MB', round(off / 1e6, 2)); print({k: v['height'] for k, v in head['figures'].items()})
