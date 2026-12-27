"""Give every pixel that was already built by 1985 a RECONSTRUCTED earlier date.
Quarters use their founding years; the rest spreads outward from known centres, with the
total area scaled to population. This is an estimate, not a survey.
usage: date_old_city.py <work dir> <out dir>"""
import sys,json,numpy as np
from PIL import Image
src,out=sys.argv[1:3]
yr=np.load(f'{src}/yr.npy');w19=np.load(f'{src}/w19.npy');H,W=yr.shape
YEARS=[0,150,500,758,1000,1300,1500,1600,1637,1663,1703,1734,1750,1755,1761,1767,1769,1781,1783,1789]+list(range(1820,1990,5))
code=lambda y:int(np.argmin([abs(y-v) for v in YEARS]))
lat=18.704-(np.arange(H)+.5)*.0003;lon=73.68+(np.arange(W)+.5)*.0003
Y=(lat-18.5194)*110700;X=(lon-73.8553)*105560
def D(la,lo):return np.hypot((X-(lo-73.8553)*105560)[None,:],(Y-(la-18.5194)*110700)[:,None])
old=yr==1985
peth=[(1300,18.5205,73.8583),(1600,18.5221,73.8652),(1600,18.5165,73.8600),(1600,18.5193,73.8525),(1703,18.5176,73.8570),(1663,18.5243,73.8592),(1750,18.5114,73.8586),(1734,18.5114,73.8545),(1755,18.5154,73.8647),(1761,18.5156,73.8500),(1767,18.5100,73.8695),(1769,18.5108,73.8495),(1781,18.4998,73.8641),(1783,18.5218,73.8690),(1789,18.5148,73.8700),(1789,18.5070,73.8640),(1830,18.5080,73.8441)]
ds=np.stack([D(a,b) for _,a,b in peth]);k=ds.argmin(0);core=ds.min(0)<520
R=np.full((H,W),9999.)
R[core]=np.array([p[0] for p in peth])[k][core]
kd=D(18.5203,73.8585)
for rad,y in((260,1000),(200,758),(150,500),(110,150)):R[kd<rad]=np.minimum(R[kd<rad],y)
vill=[(e.get('lat'),e.get('lon'),e['tags'].get('name:en') or e['tags']['name']) for e in json.load(open(f'{src}/osm/r2.json'))['elements'] if e['type']=='node' and e['tags']['place'] in('village','suburb')]
plate=('Theur','Kalas','Dapodi','Bhosari','Bopkhel')
seed=[(la,lo,758 if n in plate else 1637) for la,lo,n in vill]+[(18.58,73.8764,758),(18.5815,73.8327,758)]
for la,lo,y in seed:
  m=(D(la,lo)<130)&(R>9000);R[m]=y
cen=[(18.5165,73.858,0),(18.512,73.879,300),(18.565,73.852,900),(18.530,73.846,900),(18.512,73.835,1700),(18.627,73.80,5200),(18.50,73.93,4200)]
d=np.min([D(a,b)+o for a,b,o in cen],0)
rest=old&(R>9000);idx=np.flatnonzero(rest);order=idx[np.argsort(d.ravel()[idx])]
px=.0003*105.56*.0003*110.7*1e0
pop_y=[1818,1881,1931,1951,1971,1985];pop=[100,144,250,588,1150,2000]
ys=np.arange(1820,1986);area=old.sum()*np.interp(ys,pop_y,pop)/2000;have=(old&(R<9000)).sum()
n=np.arange(len(order))+have;yy=ys[np.clip(np.searchsorted(area,n),0,len(ys)-1)]
R.ravel()[order]=yy
pc=(lat>18.60)[:,None]&np.ones((1,W),bool)&rest;R[pc]=np.maximum(R[pc],1955)
g=np.where(yr>0,yr-1984,0);g=np.where((g==0)&(w19>127),40,g)
lut=np.array([code(y) for y in range(0,1990)]);c=np.where(old,lut[np.clip(R,0,1985).astype(int)],0)
Image.fromarray(np.dstack([g,c,c*0]).astype('uint8')).save(f'{out}/settlement.png',optimize=True)
json.dump(YEARS,open(f'{out}/recon_years.json','w'))
a=.0003*105.56*.0003*110.7
print({y:round((old&(R<=y)).sum()*a,2) for y in(150,758,1300,1640,1770,1818,1886,1931,1951,1961,1973,1985)})
