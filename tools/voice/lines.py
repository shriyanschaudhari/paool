"""Every line Paool speaks: id, voice letter, language, words, who. Ids are stable; the cache key also holds the words and the persona."""
import hashlib,os
T=os.path.dirname(os.path.abspath(__file__))+'/'
PUNE=set('dattawadi punaka-plates pataleshwar dnyaneshwar-samadhi pune-razed deccan-famine-1630 pune-resettled torna tukaram chakan lal-mahal-raid purandar sinhagad palkhi sambhaji-1689 shaniwar-wada-founded katraj-water narayanrao ghashiram battle-of-poona khadki flag-shaniwar-wada koregaon-bhima shaniwar-wada-fire bhide-wada pune-train satyashodhak kesari-press mandai anandibai-joshi sharada-sadan ganeshotsav pune-plague rand-shooting sndt mulshi parvati-satyagraha poona-pact prabhat aga-khan-palace pmc panshet-flood covid metro swargate-metro classical-marathi'.split())
WHO={'m':['Siddhant','Nakul','Satvik','Vasant'],'o':['Vasant'],'f':['Jahnavi','Vaidehi','Ahana'],'g':['Malini'],'b':['Charvi'],'c':['Charvi','Ahana']}
EN={'m':['Rupert','Cillian'],'o':['Rupert'],'f':['Imogen'],'g':['Imogen'],'b':['Imogen'],'c':['Imogen']}
h=lambda s:int(hashlib.sha1(s.encode()).hexdigest()[:8],16)
def persona(v,lang,who): L=(EN if lang=='en' else WHO)[v]; return L[h(who)%len(L)]
def key(v,lang,who,t): return hashlib.sha1(f'{persona(v,lang,who)}|{lang}|{t}'.encode()).hexdigest()[:12]
def talk():
    p='';R=[]
    for l in open(T+'talk.txt',encoding='utf8'):
        l=l.rstrip('\n')
        if l.startswith('@'): p=l[1:].strip()
        q=l.split('|')
        if l[:1] in '#@' or len(q)!=6: continue
        R.append(dict(id=q[0],v=q[1],lang=q[2],t=q[3].strip(),who=p,k=key(q[1],q[2],p,q[3].strip()),how=q[5]))
    return R

import re
slug=lambda s:re.sub(r'[^a-z0-9]+','-',s.lower()).strip('-')
def rest():
    """events of Pune, talk heard in the street, hawkers' calls: the same people keep the voice they have in conversation"""
    R=[]
    for f in ('events','street','calls'):
        p='';n=0
        for l in open(T+f+'.txt',encoding='utf8'):
            l=l.strip()
            if l.startswith('#') or not l: continue
            if l.startswith('@'): p=l[1:].strip(); n=0; continue
            if f=='events' and p not in PUNE: continue
            q=(l.split('|')+['']*7)[:7]; v,_,feel=q[0].partition('!'); lang=q[6].strip() or ('pr' if q[5].strip() else 'mr'); t=(q[4] if lang=='en' else q[5] if lang=='pr' else q[3]).strip()
            who=('e.%s.%s'%(p,slug(q[2]))) if q[2] else '%s.%s.%d'%(f,p,n); n+=1
            R.append(dict(id='%s.%s.%d'%(f,p,n),v=v,lang=lang,t=t,who=who,k=key(v,lang,who,t),how=feel))
    return R
def all(): return talk()+rest()
def tag(r):
    h_=r['how'].lower(); return '[whispers] ' if re.search('whisper',h_) else '[sad] ' if re.search(r'\bsad\b|grief|weep',h_) else '[laughs] ' if 'laughing' in h_ and h(r['k'])%3==0 else '[excited] ' if re.search('happy|excited',h_) and h(r['k'])%2==0 else ''
