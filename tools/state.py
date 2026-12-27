"""The border of today's Maharashtra on its own, three times finer than the frames in realms.png.
Usage: python state.py <work dir with states.json> <india pack dir>"""
import json, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt as edt
from shapely.geometry import shape
work, pack = sys.argv[1:3]
W, E, S, N, P, K = 60, 98, 4, 38, 24, 3
g = shape(json.load(open(f'{work}/states.json'))['Maharashtra']); w, h = (E - W) * P, (N - S) * P
im = Image.new('L', (w * K, h * K)); ImageDraw.Draw(im).polygon([((x - W) * P * K, (N - y) * P * K) for x, y, *_ in g.exterior.coords], fill=255)
m = np.asarray(im) > 0; s = ((edt(m) - edt(~m)) / K).reshape(h, K, w, K).mean((1, 3))
Image.fromarray(np.clip(128 + s * 8, 0, 255).astype(np.uint8)).save(f'{pack}/data/state.png', optimize=True); print(w, h, round(float((s > 0).mean()), 4))
