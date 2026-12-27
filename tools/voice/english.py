"""Record the British lines with Kokoro-82M (Apache-2.0). Usage: python english.py MODEL_DIR TAKES_DIR TAKE_NUMBER [how many]. Only what is missing is recorded"""
import sys, os, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import soundfile as sf, lines
from kokoro_onnx import Kokoro
D, OUT, take = sys.argv[1], sys.argv[2], sys.argv[3]; many = int(sys.argv[4]) if len(sys.argv) > 4 else 999; os.makedirs(OUT, exist_ok=True)
VOICE = {'Rupert': 'bm_george', 'Cillian': 'bm_fable', 'Imogen': 'bf_emma'}  # British speakers that come with the model
K = Kokoro(D + '/kokoro-v1.0.onnx', D + '/voices-v1.0.bin'); L = sorted({r['k']: r for r in lines.all() if r['lang'] == 'en' and not os.path.exists(f"{OUT}/{r['k']}.{take}.json")}.values(), key=lambda r: len(r['t']))[:many]
for n, r in enumerate(L):
    who = lines.persona(r['v'], 'en', r['who']); t = time.time(); w, sr = K.create(r['t'].replace(' ... ', '... '), voice=VOICE[who], speed=.96, lang='en-gb')
    sf.write(f"{OUT}/{r['k']}.{take}.wav", w, sr); json.dump({**r, 'ok': True, 'sec': len(w) / sr}, open(f"{OUT}/{r['k']}.{take}.json", 'w', encoding='utf8'), ensure_ascii=False); print(n + 1, 'of', len(L), VOICE[who], '%.1fs of speech in %.1fs' % (len(w) / sr, time.time() - t), r['t'][:50], flush=True)
