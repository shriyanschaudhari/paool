"""Checks the conversations in packs/pune/talk.json. Usage: python check_talk.py   (stops with 1 if anything is wrong)"""
import os, re, json, sys
H = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(H + '/../../packs/pune/talk.json', encoding='utf8')); bad = []; ids = set(); lines = people = replies = 0
TONE = {'warm', 'curious', 'rude', 'wrong', 'quiet'}; MOOD = {None, 'warm', 'curt', 'afraid', 'sad', 'amused'}; LANG = {'mr', 'en', 'pr', 'none'}; deva = re.compile('[\u0900-\u097f]')
# letters and words that belong to Hindi or Urdu, not Marathi; whole words only
HINDI = re.compile(r'(?<![\u0900-\u097f])(है|हैं|हूँ|नहीं|क्या|मैं|और|लेकिन|यहाँ|यहां|वहाँ|आपका|मेरा|तुम्हारा|कैसे|क्यों|बहुत|अच्छा|भाईसाब)(?![\u0900-\u097f])|[\u0600-\u06ff]|[\u0958-\u095f]|[\u0900-\u097f]\u093c')
def goes(r): return [r['to'], *r.get('when', {}).values()]
for g, G in D.items():
    for place, L in G.items():
        for t in L:
            people += 1; T = t['id']; N = t['nodes']; say = lambda *x: bad.append(' '.join(map(str, (T, *x)))); starts = [t[k] for k in ('hi', 'again', 'againRude', 'bye') if t.get(k)]
            if T in ids: say('id used twice')
            ids.add(T)
            for s in starts:
                if s not in N: say('starts at a missing node', s)
            for k, n in N.items():
                l = n['say']; lines += 1
                if l['id'] in ids: say('id used twice', l['id'])
                ids.add(l['id'])
                if l['lang'] not in LANG: say('language', l['lang'])
                if n.get('mood') not in MOOD: say('mood', n['mood'])
                if not deva.search(l['mr']) or deva.search(l['en']): say(k, 'Marathi and English are mixed up')
                if (l['lang'] in ('pr', 'none')) != ('pr' in l): say(k, 'needs its own spoken words')
                R = n.get('r', []); replies += len(R)
                if R and not 2 <= len(R) <= 4: say(k, 'has', len(R), 'replies')
                for x in [l['mr'], l.get('pr', ''), *(r['mr'] for r in R)]:
                    if HINDI.search(x): say(k, 'not Marathi:', HINDI.search(x)[0], 'in', x)
                for r in R:
                    if r['tone'] not in TONE: say(k, 'tone', r['tone'])
                    if not deva.search(r['mr']) or deva.search(r['en']): say(k, 'reply languages are mixed up:', r['en'])
                    for q in goes(r):
                        if q not in N: say(k, 'leads to a missing node', q)
            if bad and any(b.startswith(T + ' ') and 'missing' in b for b in bad): continue
            # reachable, and always a way to an end
            seen, todo = set(), list(starts)
            while todo:
                k = todo.pop()
                if k in seen: continue
                seen.add(k); todo += [q for r in N[k].get('r', []) for q in goes(r)]
            for k in N:
                if k not in seen: say('nobody can reach node', k)
            ends = {k for k in N if not N[k].get('r')}; grew = True
            while grew:
                more = {k for k in N if k not in ends and any(q in ends for r in N[k]['r'] for q in goes(r))}; grew = bool(more); ends |= more
            for k in N:
                if k not in ends: say('no way out from node', k)
            # a remembered choice must be possible to have made before it is asked about
            made = {t['hi']: set()}; todo = [t['hi']]
            while todo:
                k = todo.pop()
                for r in N[k].get('r', []):
                    f = made[k] | ({r['set']} if r.get('set') else set())
                    for q in goes(r):
                        if q not in made or f - made[q]: made[q] = made.get(q, set()) | f; todo.append(q)
            for k, n in N.items():
                for r in n.get('r', []):
                    for f in r.get('when', {}):
                        if f not in made.get(k, set()) and k not in (t.get('again'), t.get('againRude')): say(k, 'asks about', f, 'before it can be set')
            # how many exchanges the longest way takes
            deep, todo = 0, [(t['hi'], (t['hi'],))]
            while todo and deep < 4:
                k, way = todo.pop(); deep = max(deep, len(way) - 1); todo += [(q, way + (q,)) for r in N[k].get('r', []) for q in goes(r) if q not in way]
            if deep < (3 if g == 'ages' and t['lang'] != 'none' else 2 if g == 'events' else 1): say('is only', deep, 'exchanges deep')
print(people, 'people,', lines, 'spoken lines,', replies, 'replies'); [print('WRONG', b) for b in bad]; sys.exit(bool(bad))
