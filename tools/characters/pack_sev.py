import numpy as np,base64,io,json
from PIL import Image
w='/tmp/conv_sevirrus'
P=np.fromfile(w+'_p.bin',np.float32).reshape(-1,3);U=np.fromfile(w+'_u.bin',np.float32).reshape(-1,2);N=np.load(w+'_n.npy');S=np.fromfile(w+'_s.bin',np.uint32)
tri=S.reshape(-1,3)
fn=np.cross(P[tri[:,1]]-P[tri[:,0]],P[tri[:,2]]-P[tri[:,0]]);SN=np.zeros_like(P)
for k in range(3):np.add.at(SN,tri[:,k],fn)
SN/=np.linalg.norm(SN,axis=1,keepdims=True)+1e-12
Pp=P[S].astype(np.float64);Nn=SN[S];Uu=U[S]
Pp[:,1]-=Pp[:,1].min();H=Pp[:,1].max();Pp/=H;unit=float(np.abs(Pp).max())*1.001
rec=np.zeros(len(Pp),dtype=[('p','<i2',3),('n','i1',3),('m','u1'),('u','<u2',2)])
rec['p']=np.round(Pp/unit*32767);rec['n']=np.round(Nn*127);rec['u']=np.round(np.clip(Uu,0,1)*65535)
im=Image.open(w+'_tex.png').convert('RGB');jb=io.BytesIO();im.save(jb,'JPEG',quality=86,optimize=True)
head={"height":1.86,"shine":0.22,"em":0.5,"tint":[1,1,1],"unit":unit,"light":None,"view":[0,0,0],"rig":{"neck":[0.81,0.85],"half":[0.085,0.105],"pivot":0,"yaw":0,"comm":None}}
txt='/* Sevirrus: Hak Chompjak in the Armor of Lord Sevirrus, before he was Emperor (1790 to 1826): %d triangles and one 1024px texture, reduced from sevirrus.glb (5 million triangles) keeping its own texture layout. unit = packed position scale; em = how strongly saturated lights glow; view = Codex camera nudge. */\n'%(len(Pp)//3)
txt+="CASTDATA.sevirrus=Object.assign(%s,{mesh:'%s',tex:'%s'});\n"%(json.dumps(head),base64.b64encode(rec.tobytes()).decode(),'data:image/jpeg;base64,'+base64.b64encode(jb.getvalue()).decode())
open('../../assets/sevirrus.js','w').write(txt);print(len(Pp)//3,len(txt))
np.save('/tmp/conv_sevirrus_soup.npy',np.c_[Pp,Uu])
