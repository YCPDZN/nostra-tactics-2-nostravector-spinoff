"""The Cult of Zark's rank and file: the Chompy soldier (assets/chompy.js, chompyf.js) in Sevirrus's colours. The cult dressed as him:
   its purple armour goes to slate black, its cyan light-lines to crimson; faces and hair stay their own."""
import re,base64,io,numpy as np,cv2
for src,dst,label in [('chompy','cultist','Cultist of Zark'),('chompyf','cultistf','Cultist of Zark (female sculpt)')]:
    s=open('../../assets/%s.js'%src).read()
    m=re.search(r"tex:'data:image/\w+;base64,([^']+)'",s)
    a=cv2.imdecode(np.frombuffer(base64.b64decode(m.group(1)),np.uint8),cv2.IMREAD_COLOR)
    h=cv2.cvtColor(a,cv2.COLOR_BGR2HSV_FULL).astype(np.float32)
    H,S,V=h[...,0]*360/255,h[...,1]/255,h[...,2]/255
    purple=(H>235)&(H<330)&(S>.18)
    cyan=(H>150)&(H<220)&(S>.35)
    out=a.astype(np.float32)
    L=V*255
    # slate black armour, a hint of blue-grey
    slate=np.stack([L*.40+6,L*.34+5,L*.32+5],-1)
    out[purple]=slate[purple]
    # crimson light-lines
    cr=np.stack([L*.10,L*.12,np.minimum(255,L*1.15)],-1)
    out[cyan]=cr[cyan]
    enc=cv2.imencode('.jpg',np.clip(out,0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,84])[1]
    t=s[:m.start(1)]+base64.b64encode(enc.tobytes()).decode()+s[m.end(1):]
    t=t.replace('CASTDATA.%s='%src,'CASTDATA.%s='%dst,1)
    t=re.sub(r'^/\*.*?\*/',"/* %s: the Chompy soldier (assets/%s.js) in the colours of Sevirrus, as the cult wore them: slate-black plate and crimson light-lines, faces and hair their own. Rank and file of the Cult of Zark. */"%(label,src),t,count=1,flags=re.S)
    open('../../assets/%s.js'%dst,'w').write(t)
    cv2.imwrite('/tmp/%s_tex.png'%dst,np.clip(out,0,255).astype(np.uint8))
print('ok')
