"""Record the Marathi and Prakrit lines with Maya 2 Native. Usage: VOICE_MODELS=dir python marathi.py TAKES_DIR TAKE_NUMBER [file with keys to record again]"""
import sys, os, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import soundfile as sf, lines
from maya import *
OUT, take = sys.argv[1], int(sys.argv[2]); only = set(open(sys.argv[3]).read().split()) if len(sys.argv) > 3 else None; M = Many(); os.makedirs(OUT, exist_ok=True); bad = 0
while bad < 3:
    L = {r['k']: r for r in lines.all() if r['lang'] in ('mr', 'pr', 'mr+en') and (only is None or r['k'] in only)}; todo = [r for k, r in L.items() if not os.path.exists(f'{OUT}/{k}.{take}.json')]
    if not todo: break
    todo.sort(key=lambda r: len(r['t'])); a = len(todo) // 2; B = todo[a:a + 12] if len(todo) > 12 else todo; t = time.time()  # lines of like length go together
    try: r = M.many([(lines.tag(q) + q['t'], 'mr', lines.persona(q['v'], q['lang'], q['who'])) for q in B], seed=take * 100 + 7)
    except Exception as e: print('ERR', repr(e)[:300], flush=True); torch.mps.empty_cache(); time.sleep(5); bad += 1; continue
    bad = 0
    for q, (w, ok) in zip(B, r): sf.write(f"{OUT}/{q['k']}.{take}.wav", w, 24000); json.dump({**q, 'ok': ok, 'sec': len(w) / 24000}, open(f"{OUT}/{q['k']}.{take}.json", 'w', encoding='utf8'), ensure_ascii=False)
    print(len(todo) - len(B), 'left, %.0f s for %.0f s of speech' % (time.time() - t, sum(len(w) for w, _ in r) / 24000), flush=True); torch.mps.empty_cache()
