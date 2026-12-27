"""Leaf pictures for assets/leaf, from photographed leaves on ambientCG (CC0).
In a folder holding the downloaded sets as z/*.zip: python leaves.py cut, look at cut.jpg, then python leaves.py sheet."""
import sys
if sys.argv[1] == 'cut':
    import zipfile,io,glob,numpy as np,pickle
    from PIL import Image,ImageDraw
    from scipy import ndimage as nd
    out={}
    for f in sorted(glob.glob('z/*.zip')):
        n=f[2:-4]; z=zipfile.ZipFile(f); N=z.namelist(); c=Image.open(io.BytesIO(z.read(next(q for q in N if q.endswith('_Color.png'))))).convert('RGB'); a=Image.open(io.BytesIO(z.read(next(q for q in N if q.endswith('_Opacity.png'))))).convert('L')
        A=np.asarray(a); C=np.asarray(c); l,k=nd.label(nd.binary_dilation(A>100,iterations=2)); L=[]
        for i,s in enumerate(nd.find_objects(l)):
            h,w=s[0].stop-s[0].start,s[1].stop-s[1].start
            if h*w<9000 or max(h,w)<150: continue
            m=(l[s]==i+1); L.append(np.dstack([C[s],np.where(m,A[s],0)]).astype(np.uint8))
        out[n]=L; print(n,len(L),[x.shape[:2] for x in L[:4]])
    pickle.dump(out,open('cut.pkl','wb'))
    S=Image.new('RGB',(1500,150*len(out)),'white'); d=ImageDraw.Draw(S)
    for j,(n,L) in enumerate(out.items()):
        for i,x in enumerate(L[:10]):
            im=Image.fromarray(x); im.thumbnail((140,130)); S.paste(im.convert('RGB'),(i*148,j*150+15),im.getchannel('A'))
        d.text((2,j*150+2),n,fill='red')
    S.save('cut.jpg')
else:
    import pickle,math,random,sys,numpy as np
    from PIL import Image,ImageDraw,ImageEnhance
    from scipy import ndimage as nd
    C=pickle.load(open('cut.pkl','rb')); N=1024; R=random.Random(11)
    def im(a,rot=0): i=Image.fromarray(a); return i.rotate(rot,expand=True) if rot else i
    # every leaf stands stalk down
    L={'neem':[im(x) for x in C['LeafSet013'][1:5]],'oval':[im(x) for x in C['LeafSet022'][1:4]+C['LeafSet022'][5:]],'round':[im(x) for x in C['LeafSet024'][:6]],'heart':[im(x,90) for x in C['LeafSet023']],'shrub':[im(x) for x in C['LeafSet005'][1:]],
       'blade':[im(x) for x in C['Foliage001'][:7]]+[im(x) for x in C['Foliage006'] if x.shape[1]<90],'seed':[im(x) for x in C['Foliage002'][:4]+C['Foliage003'][1:]]}
    def small(i,h): return i.resize((max(2,round(i.width*h/i.height)),max(2,round(h))),Image.LANCZOS)
    def put(S,i,x,y,ang,h,wide=1,bright=1,hue=(1,1,1)):
        q=small(i,h); q=q.resize((max(2,round(q.width*wide)),q.height),Image.LANCZOS)
        a=np.asarray(q).astype(float); a[...,:3]=np.clip(a[...,:3]*bright*np.array(hue),0,255); q=Image.fromarray(a.astype(np.uint8))
        P=Image.new('RGBA',(2*q.height+q.width+4,)*2); P.alpha_composite(q,(P.width//2-q.width//2,P.height//2-q.height)); P=P.rotate(-math.degrees(ang)-90,Image.BICUBIC); S.alpha_composite(P,(round(x-P.width/2),round(y-P.height/2))) if 0<=x-P.width/2 and 0<=y-P.height/2 and x+P.width/2<=S.width and y+P.height/2<=S.height else paste(S,P,round(x-P.width/2),round(y-P.height/2))
    def paste(S,P,x,y): T=Image.new('RGBA',S.size); T.paste(P,(x,y)); S.alpha_composite(T)
    def twig(S,x,y,a,length,step,fn,w=7,c=(82,66,44,255),bend=.22):
        d=ImageDraw.Draw(S); pts=[(x,y)]; Q=[]; n=int(length/step)
        for s in range(n): x+=math.cos(a)*step; y+=math.sin(a)*step; a+=(R.random()-.5)*bend; pts.append((x,y)); Q.append((x,y,a,s/n))
        for i in range(len(pts)-1): d.line([pts[i],pts[i+1]],fill=c,width=max(2,round(w*(1-i/len(pts)*.7))))
        for q in Q: fn(*q)
    r=lambda a,b:a+(b-a)*R.random()
    def spray(kind,count,ln,step,lh,ang,pair=1,wide=1,b=(.62,1.1),hue=(1,1,1),tip=1):
        S=Image.new('RGBA',(N,N))
        for i in range(count):
            dark=.62+.45*i/count # what is behind lies in shade
            def leaf(x,y,a,t):
                for s in ((-1,1) if pair else (R.choice((-1,1)),)): put(S,R.choice(L[kind]),x,y,a+s*r(*ang),r(*lh)*(1-.3*t),wide,dark*r(.86,1.1),hue)
                if tip and t>.85: put(S,R.choice(L[kind]),x,y,a+r(-.2,.2),r(*lh)*.8,wide,dark*1.05,hue)
            twig(S,N/2+r(-30,30),N/2+r(-30,30),i*2.4+r(-.3,.3),r(*ln),step,leaf)
        return S
    def blades(n,spread,h,hue,seeds=0,wide=1,slim=1):
        S=Image.new('RGBA',(N,N))
        for i in range(n):
            x=N/2+r(-1,1)*spread; b=(x-N/2)/spread*.2+r(-.14,.14); H=r(*h); q=small(R.choice(L['blade']),H); q=q.resize((max(3,round(q.width*slim*r(.7,1.3))),q.height),Image.LANCZOS); a=np.asarray(q).astype(float); a[...,:3]=np.clip(a[...,:3]*(.55+.6*i/n)*r(.85,1.12)*np.array(hue),0,255)
            # each blade bows over under its own weight
            A=np.zeros((q.height,q.width+2*int(abs(b)*H)+20,4)); o=A.shape[1]//2-q.width//2
            for yy in range(q.height): t=1-yy/q.height; dx=int(b*H*t**1.9); A[yy,max(0,o+dx):o+dx+q.width]=a[yy,:min(q.width,A.shape[1]-o-dx)] if o+dx>=0 else 0
            paste(S,Image.fromarray(A.astype(np.uint8)).resize((round(A.shape[1]*wide),A.shape[0])),round(x-A.shape[1]*wide/2),N-A.shape[0])
        for i in range(seeds): put(S,R.choice(L['seed']),N/2+r(-1,1)*spread*.8,N-2,-1.57+r(-.3,.3),r(h[1]*.8,h[1]),1.3,r(.8,1.1))
        return S
    def flower():
        S=spray('neem',12,(300,440),17,(46,62),(1.1,1.4),wide=.62,hue=(.72,1.0,.62)); P=L['round']
        for i in range(330): a=r(0,6.283); q=430*math.sqrt(r(.05,1)); put(S,R.choice(P),N/2+math.cos(a)*q,N/2+math.sin(a)*q,r(0,6.28),r(34,56),1.0,r(.75,1.15),r(0,1)>.45 and (1.75,.30,.22) or (2.05,.52,.25))
        return S
    CELL=[lambda:spray('neem',15,(330,450),38,(92,128),(.75,1.25),wide=.9,hue=(.70,.98,.62)),lambda:spray('oval',13,(260,400),62,(135,175),(.5,1.2),wide=1.12,hue=(.82,.9,.8)),flower,lambda:spray('neem',14,(330,460),15,(48,66),(1.15,1.4),wide=.55,hue=(.72,1.0,.66)),
      lambda:blades(170,330,(330,960),(1.3,1.2,1.1),seeds=0,slim=.42),lambda:spray_up(),lambda:spray('oval',13,(200,330),44,(185,245),(.35,1.25),pair=0,wide=.62,hue=(.72,.82,.74)),lambda:blades(46,250,(600,1010),(1.25,1.1,1.0),seeds=9)]
    def spray_up():
        S=Image.new('RGBA',(N,N))
        for i in range(22):
            k=.6+.45*i/22
            def leaf(x,y,a,t):
                if y>N-40: return
                for s in (-1,1): put(S,R.choice(L['shrub'] if i%3 else L['round']),x,y,a+s*r(.6,1.3),r(74,118)*(1-.35*t),1,k*r(.85,1.12),(1.05,.95,.8) if i%3 else (.85,.95,.8))
            twig(S,N/2+r(-120,120),N-4,-1.57+r(-.5,.5),r(420,850),50,leaf,8)
        return S
    from concurrent.futures import ProcessPoolExecutor
    def one(i): R.seed(100+i); return CELL[i]()
    if __name__=='__main__':
        with ProcessPoolExecutor(4) as X: G=list(X.map(one,range(8)))
        S=Image.new('RGBA',(4*N,2*N)); [S.paste(g,((i%4)*N,(i//4)*N)) for i,g in enumerate(G)]
        a=np.asarray(S).copy(); 
        for i in range(8): # carry leaf colour outward so edges never go dark
            s=(slice((i//4)*N,(i//4+1)*N),slice((i%4)*N,(i%4+1)*N)); c=a[s]; m=c[...,3]<170; ix=nd.distance_transform_edt(m,return_distances=False,return_indices=True); c[...,:3]=c[...,:3][ix[0],ix[1]]; a[s]=c
        F=Image.fromarray(a); out=sys.argv[1]; F.save(out+'/leaves-4.webp',quality=86,alpha_quality=90,method=5,exact=True); F.resize((2*N,N),Image.LANCZOS).save(out+'/leaves-2.webp',quality=84,alpha_quality=88,method=5,exact=True)
        v=Image.new('RGBA',S.size,(150,165,175,255)); v.alpha_composite(S); v.convert('RGB').resize((1600,800),Image.LANCZOS).save('view.jpg',quality=88)
