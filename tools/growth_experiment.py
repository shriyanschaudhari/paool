"""Which forces explain where Pune grew? Weights are chosen on 1985-2000 and scored on 2000-2015.
usage: growth_experiment.py <work dir> <out json>"""
import sys,json,itertools,numpy as np
from scipy.ndimage import gaussian_filter,distance_transform_edt,zoom
src,out=sys.argv[1:3]
yr=np.load(f'{src}/yr.npy');E=np.load(f'{src}/E.npy');V=json.load(open(f'{src}/vec.json'))
H,W=270,300;K=4
def built(y):return (((yr>0)&(yr<=y)).reshape(H,K,W,K).mean((1,3)))>=.5
Ez=zoom(E,(H/E.shape[0],W/E.shape[1]),order=1);gy,gx=np.gradient(Ez,133,127);slope=np.hypot(gx,gy)*100
def dist(lines):
  m=np.ones((H,W),bool)
  for l in lines:
    for (a,b),(c,d) in zip(l,l[1:]):
      n=int(max(abs(c-a)/.0012,abs(d-b)/.0012)*2)+2
      i=((18.704-np.linspace(b,d,n))/.0012).astype(int);j=((np.linspace(a,c,n)-73.68)/.0012).astype(int)
      k=(i>=0)&(i<H)&(j>=0)&(j<W);m[i[k],j[k]]=False
  return distance_transform_edt(m)*.13
road=np.exp(-dist(V['roads'])/1.0);river=np.exp(-dist([l for s in V['rivers'].values() for l in s])/.5)
flat=np.exp(-slope/6)
yy,xx=np.mgrid[0:H,0:W];centre=np.exp(-np.hypot((yy-(18.704-18.519)/.0012)*.133,(xx-(73.8572-73.68)/.0012)*.127)/8)
near=lambda b:gaussian_filter(b.astype(float),3)
rng=np.random.default_rng(1)
def grow(a,b,w):
  now=built(a);end=built(b);need=int((end&~now).sum());start=now.copy();steps=5
  for s in range(steps):
    n=near(now);sc=w[0]*n/max(n.max(),1e-9)+w[1]*flat+w[2]*road+w[3]*centre+w[4]*river+rng.random((H,W))*1e-6
    sc[now]=-9;q=need*(s+1)//steps-need*s//steps
    now.ravel()[np.argpartition(sc.ravel(),-q)[-q:]]=True
  new=now&~start;real=end&~start
  return (new&real).sum()/need
def chance(a,b):
  s=built(a);e=built(b);return (e&~s).sum()/(~s).sum()
names=['Neighbours','Flat land','Main roads','City centre','Rivers']
R={'cell_m':'127 x 133','chance':chance(2000,2015),'alone':{}}
for i,n in enumerate(names):
  w=[0]*5;w[i]=1;R['alone'][n]=grow(2000,2015,w)
best=max(((grow(1985,2000,w),w) for w in itertools.product([0,.5,1],[0,.5,1],[0,.5,1],[0,.5,1],[0,.5]) if sum(w)),key=lambda t:t[0])
R['weights']=dict(zip(names,best[1]));R['train_1985_2000']=best[0];R['test_2000_2015']=grow(2000,2015,best[1])
R['without']={n:grow(2000,2015,[0 if j==i else v for j,v in enumerate(best[1])]) for i,n in enumerate(names) if best[1][i]}
R=json.loads(json.dumps(R,default=float));json.dump(R,open(out,'w'),indent=1);print(json.dumps(R,indent=1))
