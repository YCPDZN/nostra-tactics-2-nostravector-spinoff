"""Darius Ancin's hair, grey in the model he was reduced from, made black: he is in his forties. Run once on the grey model:
   python3 darius_hair.py ../../assets/darius.js ../../assets/darius.js
Every scalp texel is chosen by the 3D position of its triangle (above a hairline that runs round the head, crisp at the forehead,
tapered at the back and sides) and by its colour (the grey hair is unsaturated, the skin warm); the texture's light and dark are kept.
The few scalp triangles stretched across the atlas are pointed at a small patch of black hair in an unused corner."""
import sys, os, numpy as np, cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from castlib import Cast
from seg import tri_info, hsv, lum, bleed_margins, stretched, tri_texels, paint
src, dst = sys.argv[1], sys.argv[2]
c=Cast(src)
cen,nrm,col,uv=tri_info(c)
st=stretched(c)
cx,cz=0.0012,0.0284
def angle(p): return np.abs(np.degrees(np.arctan2(p[...,0]-cx,p[...,2]-cz)))
# hairline height and how soft it is, by angle round the head (0 = front): a crisp forehead, a tapered back and sides
A =np.array([0,   30,  55,  90,  120, 150, 180])
Hy=np.array([.957,.953,.944,.931,.914,.900,.895])
Fw=np.array([.004,.006,.010,.010,.012,.012,.012])
def sstep(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
H,S,V=hsv(c.tex)
head=np.nonzero((cen[:,1]>.86)&~st)[0]
R,K,T,X=tri_texels(c,head)
a=angle(X); hl=np.interp(a,A,Hy); fw=np.interp(a,A,Fw); y=X[:,1]
zone=sstep(hl-fw,hl+.004,y)
deep=sstep(hl+.010,hl+.030,y)
grey=1-sstep(.14,.26,S[R,K])
wt=zone*np.maximum(grey,deep)
wt[(V[R,K]<.35)&(y<.945)]=0          # the headset's dark plastic over his right ear
w=np.zeros(c.tex.shape[:2],np.float32); np.maximum.at(w,(R,K),wt.astype(np.float32))
cov=np.zeros_like(w); cov[R,K]=1
# soften the mask a touch (normalised, so texels at triangle edges keep their full weight)
w=np.where(cov>0, cv2.GaussianBlur(w,(0,0),.7)/np.maximum(cv2.GaussianBlur(cov,(0,0),.7),1e-3), 0)
# black hair, keeping the texture's light and dark, a little of the scalp's warmth where skin shows between the hairs
L=lum(c.tex); ref=np.median(L[w>.5])
k=np.clip(L/ref,0.35,2.2)**1.0
hair=np.array([28,30,34],np.float32)   # BGR, near-black, faintly warm
warm=np.clip((S-.1)/.25,0,1)[...,None]*.25
tgt=(hair[None,None]*k[...,None])*(1-warm)+c.tex.astype(np.float32)*.45*warm
c.tex=np.clip(c.tex*(1-w[...,None])+tgt*w[...,None],0,255).astype(np.uint8)
bleed_margins(c, w>.05)
# the few triangles on the scalp stretched across the atlas: point them at a patch of black hair in an unused corner
P=c.P.reshape(-1,3,3)
capst=np.nonzero(st & (cen[:,1] > np.interp(angle(cen),A,Hy)+.004))[0]
used=paint(c,np.zeros(len(P),int),1,grow=0)>=0
th,tw=c.tex.shape[:2]
free=cv2.erode((~used).astype(np.uint8),np.ones((14,14),np.uint8))
ys,xs=np.nonzero(free); m=(ys>10)&(xs>10)&(ys<th-10)&(xs<tw-10); ys,xs=ys[m],xs[m]; i=np.argmax(ys*10000+xs); py,px=ys[i],xs[i]   # centre of a free 14x14 block
patch=np.median(c.tex[w>.9].reshape(-1,3),0)
c.tex[py-6:py+7,px-6:px+7]=patch.astype(np.uint8)
uvq=np.array([[px-2,py-2],[px+2,py-2],[px,py+2]],np.float32)+.5
uvq/= [tw,th]
UV=c.v['uv'].reshape(-1,3,2)
UV[capst]=np.round(uvq*65535).astype('<u2')
c.v['uv']=UV.reshape(-1,2)
print('remapped',len(capst),'stretched scalp triangles to patch at',px,py,'colour',patch)
c.comment=c.comment.rstrip()+" Hair recoloured from grey to black (he is in his forties) by tools/characters/darius_hair.py."
c.save(dst)
