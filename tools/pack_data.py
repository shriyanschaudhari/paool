"""Pack elevation, settlement-year and vector map data into small browser files.
usage: pack_data.py <work dir> <out dir>"""
import sys,os,json,numpy as np
from PIL import Image
from scipy.ndimage import zoom
src,out=sys.argv[1:3]
E=np.load(f'{src}/E.npy');yr=np.load(f'{src}/yr.npy');w19=np.load(f'{src}/w19.npy')
# elevation: decimetres above 500 m, split over the R (high) and G (low) channels
d=np.clip(np.round((E-500)*10),0,65535).astype(int)
Image.fromarray(np.dstack([d>>8,d&255,d*0]).astype('uint8')).save(f'{out}/elevation.png',optimize=True)
# settlement: 0 = never built, 1..31 = 1985..2015, 40 = only in the separate 2019 map
g=np.where(yr>0,yr-1984,0);g=np.where((g==0)&(w19>127),40,g)
Image.fromarray(g.astype('uint8')).save(f'{out}/settlement.png',optimize=True)
v=json.load(open(f'{src}/vec.json'));json.dump(v,open(f'{out}/map.json','w'),separators=(',',':'))
for f in sorted(os.listdir(out)):print(f,os.path.getsize(f'{out}/{f}'))
back=np.array(Image.open(f'{out}/elevation.png')).astype(int);print('elev max error m',abs((back[...,0]*256+back[...,1])/10+500-E).max())
print('2019-only km2',round((g==40).sum()*(.0003*105.6)*(.0003*110.7),1))
