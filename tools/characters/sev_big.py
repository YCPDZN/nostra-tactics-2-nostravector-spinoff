"""The uploaded Sevirrus (Tripo, 5 million triangles, one texture): simplified straight from its own indexed mesh."""
import sys,os,io,json,base64,subprocess
import numpy as np
from PIL import Image
sys.path.insert(0,'.')
from glb import load,acc,image
J,B=load(sys.argv[1] if len(sys.argv)>1 else 'sevirrus.glb')
p=J['meshes'][0]['primitives'][0];a=p['attributes']
P=acc(J,B,a['POSITION']).astype(np.float32);N=acc(J,B,a['NORMAL']).astype(np.float32);U=acc(J,B,a['TEXCOORD_0']).astype(np.float32);I=acc(J,B,p['indices']).astype(np.uint32).ravel()
print(len(P),len(I)//3, 'uv range',U.min(0),U.max(0))
w='/tmp/conv_sevirrus'
P.tofile(w+'_p.bin');I.tofile(w+'_i.bin');U.tofile(w+'_u.bin');np.save(w+'_n.npy',N)
mat=J['materials'][0]['pbrMetallicRoughness'];image(J,B,mat['baseColorTexture']['index']).save(w+'_tex.png')
