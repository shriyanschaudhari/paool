"""Put the recorded lines where the page reads them: one small MP3 for each person you can talk to, each event and each street age.
Usage: python pack.py TAKES_DIR   (after check.py). Of several takes the clearest is used. A line with no clear take keeps its caption and has no sound."""
import sys, os, json, subprocess, glob, hashlib
import numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lines
W = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(HERE, '../../packs/pune'); OUT = os.path.join(P, 'voice'); os.makedirs(OUT, exist_ok=True); SR = 24000; FLOOR = .62
BY = {r['id']: r for r in lines.all()}; missing = []; tot = [0, 0, 0.]
PITCH = dict(b=1.06, c=1.09, o=.975, g=.985)  # children's voices are read by young women, so they are lifted a little
def best(k):
    c = [json.load(open(f, encoding='utf8')) | {'f': f[:-5] + '.wav'} for f in glob.glob(f'{W}/{k}.*.json')]; c = [r for r in c if r.get('score', 0) >= FLOOR]; return max(c, key=lambda r: r['score']) if c else None
def clip(r):
    b = best(r['k'])
    if not b: missing.append(r); return None
    p = PITCH.get(r['v'], 1) * (1 + (lines.h(r['who']) % 1000 / 1000 - .5) * .035)
    q = subprocess.run(['ffmpeg', '-v', 'error', '-i', b['f'], '-af', f'aresample={SR},asetrate={SR*p:.0f},aresample={SR},atempo={1/p:.4f},highpass=f=70', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(q, np.float32).copy(); e = np.sqrt(np.convolve(x * x, np.ones(1200) / 1200, 'same')); on = np.nonzero(e > max(e.max() * .04, .002))[0]
    if len(on): x = x[max(0, on[0] - 1600):on[-1] + 3600]  # no dead air before or after
    n = min(480, len(x) // 4); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n); e = np.sqrt(np.convolve(x * x, np.ones(2400) / 2400, 'same')); on = e > e.max() * .12; x *= .115 / max(1e-4, float(np.sqrt((x[on] ** 2).mean()))); return np.tanh(x * 1.05) * .92
def write(name, pairs):  # pairs: (line, the object that gets `c`)
    parts, at = [], 0
    for r, t in pairs:
        t.pop('c', None); tot[1] += 1; x = clip(r)
        if x is None: continue
        t['c'] = [name, round(at / SR, 3), round(len(x) / SR, 3)]; g = np.zeros(int(.16 * SR), np.float32); parts += [x, g]; at += len(x) + len(g); tot[0] += 1
    if parts: tmp = f'{W}/_pack.tmp.wav'; sf.write(tmp, np.concatenate(parts), SR); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-c:a', 'libmp3lame', '-b:a', '56k', '-ac', '1', f'{OUT}/{name}.mp3'], check=True); os.remove(tmp)
    tot[2] += at / SR
def blocks(f):
    B, cur, n = [], None, 0
    for l in open(f'{HERE}/{f}.txt', encoding='utf8'):
        l = l.strip()
        if l.startswith('#'): continue
        if l.startswith('@'): cur = (l[1:].strip(), [[]]); n = 0; B.append(cur); continue
        if not l:
            if cur and cur[1][-1]: cur[1].append([])
            continue
        q = (l.split('|') + [''] * 7)[:7]; n += 1; t = dict(id=f'{f}.{cur[0]}.{n}', v=q[0].partition('!')[0], mr=q[3], en=q[4])
        if q[1]: t['by'] = dict(mr=q[1], en=q[2])
        if q[5]: t['pr'] = q[5]; t['reconstructed'] = True
        if q[6]: t['lang'] = q[6]
        cur[1][-1].append(t)
    return [(n, [e for e in x if e]) for n, x in B]
def main():
    for f in glob.glob(f'{OUT}/*.mp3'): os.remove(f)
    turns = lambda X: [(BY[t['id']], t) for e in X for t in e if t['id'] in BY]
    S = blocks('street'); C = blocks('calls'); E = dict(blocks('events'))
    for n, x in S: write('street-' + n, turns(x))
    write('calls', [q for _, x in C for q in turns(x)])
    D = json.load(open(f'{P}/events.json', encoding='utf8'))
    for e in D['events']:
        if e['id'] not in E: continue
        if e['id'] in lines.PUNE: write('event-' + e['id'], turns(E[e['id']]))
        e['say'] = [{**x[0], **({'then': x[1:]} if x[1:] else {})} for x in E[e['id']]]
    json.dump(D, open(f'{P}/events.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    T = json.load(open(f'{P}/talk.json', encoding='utf8'))
    for group in T.values():
        for who in group.values():
            for p in who:
                q = [n['say'] for n in p['nodes'].values() if n.get('say', {}).get('lang') not in (None, 'none')]; q = [(BY[s['id']], s) for s in q if s.get('id') in BY]
                if q: write('talk-' + lines.slug(p['id']), q)
    json.dump(T, open(f'{P}/talk.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    json.dump({'street': dict(S), 'calls': {n: [t for e in x for t in e] for n, x in C}}, open(f'{OUT}/street.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    print('%d of %d lines, %.0f s, %.1f MB in %d files' % (*tot, sum(map(os.path.getsize, glob.glob(f'{OUT}/*.mp3'))) / 1e6, len(glob.glob(f'{OUT}/*.mp3'))))
    open(f'{W}/_missing.txt', 'w').write('\n'.join(sorted({r['k'] for r in missing}))); print(len(missing), 'without a clear take')
if __name__ == '__main__': main()
