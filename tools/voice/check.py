"""Listen to every take with Whisper large-v3 and score how much of the line it heard. Usage: python check.py TAKES_DIR WHISPER_DIR
Adds `heard` and `score` (0 to 1) to each take's JSON. Prakrit is no language the recogniser knows, so its score only says whether the length is right."""
import sys, os, json, glob, re, difflib, unicodedata
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
W, MODEL = sys.argv[1:3]
def bare(s, en):  # letters only; long and short vowels, and the two n's and l's, count as the same
    s = unicodedata.normalize('NFC', re.sub(r'\[.*?\]', '', s)).lower()
    if en: return re.sub(r'[^a-z]', '', s)
    for a, b in ('ीि', 'ूु', 'णन', 'ळल', 'षश', 'ंन', 'ँन', 'ईइ', 'ऊउ'): s = s.replace(a, b)
    return re.sub(r'[^ऀ-ॿ]|[़्ॅ।]', '', s)
def main():
    import mlx_whisper
    for f in sorted(glob.glob(W + '/*.json')):
        r = json.load(open(f, encoding='utf8'))
        if 'score' in r: continue
        x, sr = sf.read(f[:-5] + '.wav', dtype='float32'); n = len(x) / sr; per = n / max(4, len(bare(r['t'], r['lang'] == 'en'))); en = r['lang'] == 'en'
        loud = float(np.sqrt((x ** 2).mean())); long = .035 < per < (.16 if en else .26)
        if r['lang'] == 'pr': r['heard'] = ''; r['score'] = .8 if r.get('ok', 1) and long and loud > .005 else .2
        else:
            y = resample_poly(x, 160, sr // 100).astype('float32'); h = mlx_whisper.transcribe(y, path_or_hf_repo=MODEL, language='en' if en else 'mr', temperature=0, condition_on_previous_text=False)['text'].strip()
            r['heard'] = h; s = difflib.SequenceMatcher(None, bare(r['t'], en), bare(h, en), autojunk=False).ratio(); r['score'] = round(s * (1 if long else .7) * (1 if r.get('ok', 1) else .85), 3)
        json.dump(r, open(f, 'w', encoding='utf8'), ensure_ascii=False)
if __name__ == '__main__': main()
