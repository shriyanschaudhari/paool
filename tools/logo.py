"""Draws the Paool logo: a footprint cut into layers, like layers of earth, one age on top of another, beside the name in Mukta (OFL).
Usage: python logo.py Mukta-ExtraBold.ttf Mukta-SemiBold.ttf OUT_DIR [ink] [accent]   Needs numpy, contourpy, fonttools."""
import sys, numpy as np
from contourpy import contour_generator
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
bold, semi, out = sys.argv[1:4]; INK = sys.argv[4] if len(sys.argv) > 4 else '#26282c'; ACC = sys.argv[5] if len(sys.argv) > 5 else '#d9512c'; PAPER = '#ffffff'
N = 900; X, Y = np.meshgrid(np.linspace(-60, 60, N), np.linspace(-100, 100, N))
def cap(ax, ay, bx, by, ra, rb):  # a rounded limb from a to b
    vx, vy = bx - ax, by - ay; t = np.clip(((X - ax) * vx + (Y - ay) * vy) / (vx * vx + vy * vy + 1e-9), 0, 1); return np.hypot(X - ax - vx * t, Y - ay - vy * t) - (ra + (rb - ra) * t)
def join(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
sole = join(join(cap(1, 64, 3, 56, 21.5, 21), cap(7, 50, 13, 4, 18, 19), 22), cap(-10, -15, 12, -9, 24, 20), 22)
toes = [(-24.5, -61.5, -23, -56, 12.4, 11.6), (-2.2, -69, -2.2, -64.5, 7.6, 7.6), (14.4, -65, 14, -61, 6.8, 6.8), (28.2, -54.6, 27.6, -51.2, 6.1, 6.1), (38.4, -40, 37.6, -37.4, 5.3, 5.3)]
layer = [lambda x, y0=y0, s=s, a=a, p=p: y0 + s * x + a * np.sin(x * .075 + p) for y0, s, a, p in ((-12, -.10, 2.8, .4), (11, .07, 3.0, 2.4), (33, -.05, 2.8, 4.2), (54, .06, 2.4, .9))]; GAP = 5.2
def path(D, step=9):
    s = ''
    for c in contour_generator(X, Y, D).lines(0):
        if len(c) < 60: continue
        c = c[:-1]; d = np.roll(c, -4, 0) - np.roll(c, 4, 0); a = np.unwrap(np.arctan2(d[:, 1], d[:, 0])); turn = np.abs(np.roll(a, -3) - np.roll(a, 3)); turn = np.minimum(turn, abs(turn - 2 * np.pi)); keep = [i for i in range(len(c)) if i % step == 0 or (turn[i] > .28 and i % 3 == 0)]; c = c[keep]; n = len(c)
        s += f'M{(c[0]+c[-1])[0]/2:.1f} {(c[0]+c[-1])[1]/2:.1f}' + ''.join(f'Q{c[i][0]:.1f} {c[i][1]:.1f} {(c[i]+c[(i+1)%n])[0]/2:.1f} {(c[i]+c[(i+1)%n])[1]/2:.1f}' for i in range(n)) + 'Z'
    return s
def soft(a, b, k=3.0): h = np.clip(.5 + .5 * (a - b) / k, 0, 1); return b + (a - b) * h + k * h * (1 - h)   # both, with the corners eased
bands = []
for i in range(5):
    D = sole
    if i: D = soft(D, layer[i - 1](X) + GAP / 2 - Y)
    if i < 4: D = soft(D, Y - layer[i](X) + GAP / 2)
    bands.append(path(D))
def mark(ink, acc): return f'<path fill="{ink}" d="{"".join(path(cap(*t)) for t in toes)}{bands[0]}{bands[1]}{bands[3]}{bands[4]}"/><path fill="{acc}" d="{bands[2]}"/>'
def word(f, t, size, x, y):
    F = TTFont(f); G = F.getGlyphSet(); cm = F.getBestCmap(); p = ''; k = size / F['head'].unitsPerEm
    for ch in t: n = cm[ord(ch)]; pen = SVGPathPen(G, lambda v: f'{v:.1f}'); G[n].draw(TransformPen(pen, (k, 0, 0, -k, x, y))); p += pen.getCommands(); x += G[n].width * k
    return p, x
W1, x1 = word(bold, 'पाऊल', 118, 100, -12); W2, x2 = word(semi, 'Paool', 34, 103, 27)
svg = lambda vb, body: f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img"><title>Paool, पाऊल</title>{body}</svg>'
put = lambda n, s: open(f'{out}/{n}.svg', 'w').write(s)
VB = '-42 -84 88 176'; put('mark', svg(VB, mark(INK, ACC))); put('mark-light', svg(VB, mark(PAPER, ACC)))
def lock(ink, acc): return f'<g transform="translate(38 -36) scale(.80)">{mark(ink, acc)}</g><path fill="{ink}" d="{W1}{W2}"/>'
put('logo', svg(f'0 -108 {x1+6:.0f} 150', lock(INK, ACC))); put('logo-light', svg(f'0 -108 {x1+6:.0f} 150', lock(PAPER, ACC)))
put('icon', svg('0 0 100 100', f'<rect width="100" height="100" rx="22" fill="{INK}"/><g transform="translate(49 48) scale(.49)">{mark(PAPER, ACC)}</g>')); print('width', x1 + 6)
