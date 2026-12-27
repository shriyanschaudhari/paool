"""Turn Poly Haven sky photographs (.hdr) into the light and sky pictures the page uses. Usage: python skies.py OUT_DIR, run beside a folder hdr/ holding them."""
import subprocess,numpy as np,json,sys,os
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
N={'fair':'kloofendal_48d_partly_cloudy','dry':'qwantani_mid_morning','green':'sunflowers','rain':'overcast_soil','low':'qwantani_sunset'}
out=sys.argv[1]; MAXV=4.0
def go(kv):
    k,n=kv; big=os.path.exists(f'hdr8/{n}.hdr'); W,H=(8192,4096) if big else (4096,2048)
    raw=subprocess.run(['ffmpeg','-v','error','-i',f'{"hdr8" if big else "hdr"}/{n}.hdr','-f','rawvideo','-pix_fmt','gbrpf32le','-'],capture_output=True).stdout
    a=np.frombuffer(raw,np.float32).reshape(3,H,W)[[2,0,1]].transpose(1,2,0)[:H//2].astype(np.float32).copy()
    L=a@np.array([.2126,.7152,.0722],np.float32); s=np.minimum(L,np.percentile(L,99.99)); iy,ix=np.unravel_index(np.argmax(np.where(L>=np.percentile(L,99.995),1,0)*L),L.shape)
    m=L>=L.max()*.5 ; ys,xs=np.nonzero(m); cy,cx=ys.mean(),xs.mean()
    el=90-(cy+.5)/H*180; az=(cx+.5)/W
    w=np.sin((np.arange(H//2)+.5)/H*np.pi)[:,None]
    lo=np.minimum(L,np.percentile(L,97)); mean=(lo*w).sum()/(w.sum()*W); g=.42/mean; b=a*g
    hor=b[-H//34:-H//146].reshape(-1,3); hor=np.minimum(hor,np.percentile(hor,90,axis=0)).mean(0); zen=b[:H//10].reshape(-1,3).mean(0); amb=(np.minimum(b,2)*w[...,None]).sum((0,1))/(w.sum()*W)
    b=np.clip(b,0,MAXV); e=np.sqrt(b/MAXV); rng=np.random.default_rng(1); e=np.clip(e*255+rng.random(e.shape)-.5+.5,0,255).astype(np.uint8)
    im=Image.fromarray(e)
    if big: im.save(f'{out}/{k}-8.webp',quality=88,method=5)
    im.resize((4096,1024),Image.LANCZOS).save(f'{out}/{k}-4.webp',quality=90,method=5); im.resize((2048,512),Image.LANCZOS).save(f'{out}/{k}-2.webp',quality=88,method=5)
    return k,dict(el=round(float(el),1),az=round(float(az),4),hor=[round(float(x),3) for x in hor],zen=[round(float(x),3) for x in zen],amb=[round(float(x),3) for x in amb],kb=os.path.getsize(f'{out}/{k}-4.webp')//1024)
with ThreadPoolExecutor(2) as ex: print(json.dumps(dict(ex.map(go,N.items())),indent=0))
