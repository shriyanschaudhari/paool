"""Writes talk.txt, the list of lines to record, from packs/pune/talk.json (the conversations themselves).
Usage: python talk_list.py"""
import os, json
H = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(H + '/../../packs/pune/talk.json', encoding='utf8')); n = 0
MOOD = dict(warm='warmly', curt='curt, offended', afraid='afraid, low', sad='sad, slower', amused='amused, close to laughing')
with open(H + '/talk.txt', 'w', encoding='utf8') as f:
    f.write('# Made by talk_list.py from packs/pune/talk.json. One line to record per row: id|voice|language|spoken words|who is speaking|how to say it\n# voices: m man, f woman, o old man, g old woman, b boy, c girl. language: mr Marathi, en English, pr Maharashtri Prakrit, none a wordless sound.\n')
    for g in D.values():
        for L in g.values():
            for t in L:
                f.write(f"\n@{t['id']}\n")
                for k in t['nodes'].values():
                    l = k['say']; n += 1; how = '; '.join(x for x in (t['note'], MOOD.get(k.get('mood')), 'an English speaker trying a few words of Marathi, slowly' if l.get('accent') else '') if x)
                    f.write('|'.join((l['id'], l['v'], l['lang'], l['en'] if l['lang'] == 'en' else l.get('pr') or l['mr'], l['who'], how)) + '\n')
print(n, 'lines')
