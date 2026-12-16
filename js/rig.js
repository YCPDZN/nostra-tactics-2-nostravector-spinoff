'use strict';
/* RIG: every character is rigged when it loads, from its own mesh. All the models stand the same way (height 1, facing +z,
   arms down), so one skeleton of 17 bones (and an 18th for a crown that can come off) fits them all: the joints are measured from the mesh, each vertex is bound to
   the two nearest bones of its limb, and separate pieces beyond the body (a scythe, a staff) are bolted to the hand that holds them.
   Model space: x to the character's left, y up, z forward. A pose is a list of local rotations [x,y,z] per bone. */
const RIG_N=18,RIG_PARENT=[-1,0,1,2,3,2,5,6,2,8,9,0,11,12,0,14,15,4];
const B_={pelvis:0,spine:1,chest:2,neck:3,head:4,lUp:5,lFore:6,lHand:7,rUp:8,rFore:9,rHand:10,lThigh:11,lShin:12,lFoot:13,rThigh:14,rShin:15,rFoot:16,crown:17};
/* bone 17 is a crown: it sits on the head and moves with it, unless a cutscene takes it off (js/choreo.js). Jakal XVI's crown is the
   part of his head above its band (the triangles whose middle is higher than this, in model units) */
const RIG_CROWN={jakal:.897};
/* hand-tuned where the automatic reading cannot see: Hak's arms are under his cape, Vishara holds a staff */
const RIG_FIX={
 hak:{cape:1,arms:[[.13,.79,.01],[.16,.62,.04],[.12,.48,.08]]},
 vishara:{gown:1,weapon:{box:[.18,.32,.36,.9,.06,.3],hand:'l'}}};
/* Vishara's sisters wear her model, and so does Hanaxa Chompjak (Aniz too, without the staff); Jakal XVI and Jazmak wear Hak's */
RIG_FIX.nyrexia=RIG_FIX.alexia=RIG_FIX.hanaxa=RIG_FIX.vishara;
RIG_FIX.aniz={gown:1};
RIG_FIX.jakal=RIG_FIX.jazmak=RIG_FIX.hak;
/* Draven: a Chompy in the Armor of Lord Sevirrus. Its pieces are separate from his body and stand out past it, so none of them is a weapon;
   each piece up to .2 across moves whole with one bone, so the plates keep their shape */
RIG_FIX.draven={noWeap:1,rigid:.2,armJ:[[.169,.795,-.014],[.172,.63,-.025],[.19,.48,.034]]};

const Rig=(()=>{
 function build(id,d,raw){
  /* a model that brings its own skin (d.skin: the 17 joints, and per vertex the two bones and the weight of the first, from the skeleton it was made with)
     is bound exactly as its maker rigged it; nothing is guessed from the mesh */
  if(d.skin){const n=raw.byteLength/14,s=typeof atob==='function'?atob(d.skin.w):Buffer.from(d.skin.w,'base64').toString('binary'),W=new Uint8Array(n*4);
   for(let i=0;i<n*4&&i<s.length;i++)W[i]=s.charCodeAt(i);const J=d.skin.J.map(p=>[p[0],p[1],p[2]]);J[17]=[...J[4]];return{J,W,H:1,wHand:-1}}
  const n=raw.byteLength/14,dv=new DataView(raw.buffer,raw.byteOffset,raw.byteLength),U=d.unit||1,P=new Float32Array(n*3),mk=new Float32Array(n),fix=RIG_FIX[id]||{};
  for(let i=0;i<n;i++){for(let k=0;k<3;k++)P[i*3+k]=dv.getInt16(i*14+k*2,true)/32767*U;mk[i]=dv.getUint8(i*14+9)/255}
  /* separate pieces: vertices that share a position are one piece */
  const key=new Map(),par=[],vid=new Int32Array(n);
  const fnd=a=>{while(par[a]!==a){par[a]=par[par[a]];a=par[a]}return a};
  for(let i=0;i<n;i++){const k=(Math.round(P[i*3]*4000)+8000)*16001*16001+(Math.round(P[i*3+1]*4000)+8000)*16001+(Math.round(P[i*3+2]*4000)+8000);let v=key.get(k);if(v===undefined){v=par.length;par.push(v);key.set(k,v)}vid[i]=v}
  for(let t=0;t<n;t+=3){const a=fnd(vid[t]),b=fnd(vid[t+1]),c=fnd(vid[t+2]);par[b]=a;par[fnd(c)]=a}
  const isl=new Int32Array(n),box=new Map();for(let i=0;i<n;i++){const r=fnd(vid[i]);isl[i]=r;let b=box.get(r);if(!b)box.set(r,b={n:0,lo:[9,9,9],hi:[-9,-9,-9]});b.n++;for(let k=0;k<3;k++){b.lo[k]=Math.min(b.lo[k],P[i*3+k]);b.hi[k]=Math.max(b.hi[k],P[i*3+k])}}
  let main=null;for(const b of box.values())if(!main||b.n>main.n)main=b;
  /* the body's envelope: the biggest piece when it is most of the model, otherwise the middle of everything */
  let env=main;if(main.n<n*.5){const xs=[],ys=[];for(let i=0;i<n;i++){xs.push(P[i*3]);if(Math.abs(P[i*3])<.1)ys.push(P[i*3+1])}xs.sort((a,b)=>a-b);ys.sort((a,b)=>a-b);env={lo:[xs[(n*.02)|0],0,0],hi:[xs[(n*.98)|0],ys[(ys.length*.995)|0],0]}}
  /* weapons: pieces reaching beyond the body, and anything touching them; bolted to the nearer hand */
  const weap=new Set();for(const[r,b]of box){if(b===main)continue;const out=b.hi[1]>env.hi[1]+.02||b.lo[0]<env.lo[0]-.02||b.hi[0]>env.hi[0]+.02;if(out&&Math.hypot(b.hi[0]-b.lo[0],b.hi[1]-b.lo[1])>.15)weap.add(r)}
  for(let k=0;k<3;k++)for(const[r,b]of box){if(weap.has(r)||b===main)continue;const dg=Math.hypot(b.hi[0]-b.lo[0],b.hi[1]-b.lo[1],b.hi[2]-b.lo[2]);if(dg<.1)continue;for(const w of weap){const o=box.get(w);if(b.lo[0]<o.hi[0]+.02&&b.hi[0]>o.lo[0]-.02&&b.lo[1]<o.hi[1]+.02&&b.hi[1]>o.lo[1]-.02){weap.add(r);break}}}
  if(fix.noWeap)weap.clear();
  const body=r=>!weap.has(r);let wHand=-1;const wh=()=>{if(!weap.size)return;let big=null;for(const r of weap){const b=box.get(r);if(!big||b.n>big.n)big=b}let dl=1e9,dr=1e9;for(let i=0;i<n;i++){if(box.get(isl[i])!==big)continue;dl=Math.min(dl,Math.hypot(P[i*3]-J[7][0],P[i*3+1]-J[7][1]));dr=Math.min(dr,Math.hypot(P[i*3]-J[10][0],P[i*3+1]-J[10][1]))}wHand=dl<dr?7:10};
  /* body height: the top of the head */
  let H=0;for(let i=0;i<n;i++)if(body(isl[i])&&Math.abs(P[i*3])<.1)H=Math.max(H,P[i*3+1]);H=Math.min(H||1,1.02);
  const inBox=(i,q)=>{const x=P[i*3],y=P[i*3+1],z=P[i*3+2];return x>q[0]&&x<q[1]&&y>q[2]&&y<q[3]&&z>q[4]&&z<q[5]};
  /* arms: in bands down the body, the outermost cluster beyond a gap is the arm */
  const band=(s,y0,y1)=>{const xs=[];for(let i=0;i<n;i++){const y=P[i*3+1];if(y<y0*H||y>y1*H||!body(isl[i]))continue;const x=s*P[i*3];if(x>.03)xs.push([x,P[i*3+2]])}xs.sort((a,b)=>a[0]-b[0]);
   if(!xs.length)return{b:.12,c:[s*.17,0]};let g=0,at=-1;for(let k=1;k<xs.length;k++){const d=xs[k][0]-xs[k-1][0];if(d>g&&xs[k][0]>.08){g=d;at=k}}
   const out=xs[xs.length-1][0];
   /* no clean gap: the crease between arm and body is the thinnest slice, a little inside the outer edge */
   let crease=out-.075;if(!(g>.012&&xs.length-at>6)){const bins=new Array(40).fill(0),lo=out-.17;for(const v of xs){const k=Math.floor((v[0]-lo)/.01);if(k>=0&&k<40)bins[k]++}let best=1e9;for(let k=2;k<12;k++){const c=bins[k-1]+bins[k]*2+bins[k+1];if(c<best){best=c;crease=lo+(k+.5)*.01}}}
   let from=g>.012&&xs.length-at>6?at:xs.findIndex(v=>v[0]>crease);if(from<0)from=0;let cx=0,cz=0,m=0;for(let k=from;k<xs.length;k++){cx+=xs[k][0];cz+=xs[k][1];m++}
   return{b:g>.012&&xs.length-at>6?(xs[at][0]+xs[at-1][0])/2:crease,c:[s*cx/m,cz/m],w:out-(g>.012&&xs.length-at>6?(xs[at][0]+xs[at-1][0])/2:crease)}};
  const arm={},bands={},armR={};for(const s of[1,-1]){bands[s]=[];const ws=[];for(let y=.38;y<.82;y+=.04){const q=band(s,y-.02,y+.02);bands[s].push([y,q.b]);if(y>.5&&y<.76)ws.push(q.w)}ws.sort((a,b)=>a-b);armR[s]=clamp((ws[ws.length>>1]||.08)*.55+.012,.04,.085);
   if(fix.arms)arm[s]=fix.arms.map(([x,y,z])=>[s*x,y*H,z]);
   else{const sh=band(s,.74,.80),el=band(s,.60,.66),wr=band(s,.45,.51);arm[s]=[[sh.c[0]-s*.015,.795*H,sh.c[1]*.6],[el.c[0],.63*H,el.c[1]],[wr.c[0],.48*H,wr.c[1]]]}
   /* fix.armJ: the joints where they are on the body underneath, when armour hides them; the arms are still read from the mesh */
   if(fix.armJ)arm[s]=fix.armJ.map(([x,y,z])=>[s*x,y*H,z])}
  const bound=(s,y)=>{const L=bands[s];if(y<=L[0][0]*H)return L[0][1];for(let k=1;k<L.length;k++)if(y<=L[k][0]*H){const a=L[k-1],b=L[k],f=(y/H-a[0])/(b[0]-a[0]);return lerp(a[1],b[1],f)}return L[L.length-1][1]};
  /* legs: the middle of each shin */
  const leg={};for(const s of[1,-1]){let sx=0,sz=0,m=0;for(let i=0;i<n;i++){const y=P[i*3+1],x=s*P[i*3];if(y>.18*H&&y<.30*H&&x>.01&&x<.2&&body(isl[i])){sx+=x;sz+=P[i*3+2];m++}}leg[s]=m?[s*sx/m,sz/m]:[s*.08,0]}
  let cz=0,cm=0;for(let i=0;i<n;i++){const y=P[i*3+1];if(y>.55*H&&y<.75*H&&Math.abs(P[i*3])<.06){cz+=P[i*3+2];cm++}}cz=cm?cz/cm*.5:0;
  const J=[[0,.52*H,cz],[0,.62*H,cz],[0,.72*H,cz],[0,.835*H,cz],[0,.885*H,cz],arm[1][0],arm[1][1],arm[1][2],arm[-1][0],arm[-1][1],arm[-1][2],
   [leg[1][0]*.9,.50*H,leg[1][1]],[leg[1][0],.28*H,leg[1][1]],[leg[1][0],.055*H,leg[1][1]],[leg[-1][0]*.9,.50*H,leg[-1][1]],[leg[-1][0],.28*H,leg[-1][1]],[leg[-1][0],.055*H,leg[-1][1]]];
  const E=J.map((j,i)=>{const c=RIG_PARENT.indexOf(i,0);if(c===17)return[0,H,cz];if(c>=0&&i!==2&&i!==0)return J[c];if(i===0)return J[1];if(i===2)return J[3];if(i===4)return[0,H,cz];if(i===7||i===10)return[j[0],j[1]-.08*H,j[2]+.01];return[j[0],0,j[2]+.08]});
  const seg=(i,x,y,z)=>{const a=J[i],b=E[i],ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],l=ux*ux+uy*uy+uz*uz||1e-9,t=clamp(((x-a[0])*ux+(y-a[1])*uy+(z-a[2])*uz)/l);return Math.hypot(x-a[0]-ux*t,y-a[1]-uy*t,z-a[2]-uz*t)};
  wh();if(fix.weapon)wHand=fix.weapon.hand==='l'?7:10;
  /* weights: two bones a vertex */
  const W=new Uint8Array(n*4),torso=[0,1,2,3,4];
  const pick=(x,y,z,list,extra)=>{let a=-1,b=-1,da=1e9,db=1e9;for(const i of list){const d=seg(i,x,y,z);if(d<da){b=a;db=da;a=i;da=d}else if(d<db){b=i;db=d}}if(b<0){b=a;db=da}let wa=db*db/(da*da+db*db+1e-12);return[a,b,wa]};
  const put=(i,a,b,w)=>{W[i*4]=a;W[i*4+1]=b;W[i*4+2]=Math.round(clamp(w)*255)};
  const rigid=new Map();
  for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2],r=isl[i],bx=box.get(r);
   if(weap.has(r)||(fix.weapon&&inBox(i,fix.weapon.box))){put(i,wHand,wHand,1);continue}
   /* small loose pieces move as one with the bone nearest their middle */
   if(bx!==main&&Math.hypot(bx.hi[0]-bx.lo[0],bx.hi[1]-bx.lo[1],bx.hi[2]-bx.lo[2])<(fix.rigid||.12)){let k=rigid.get(r);if(k===undefined){const c=[(bx.lo[0]+bx.hi[0])/2,(bx.lo[1]+bx.hi[1])/2,(bx.lo[2]+bx.hi[2])/2];k=classify(c[0],c[1],c[2],0)[0];rigid.set(r,k)}put(i,k,k,1);continue}
   const[a,b,w]=classify(x,y,z,mk[i]);put(i,a,b,w)}
  function classify(x,y,z,cloth){const s=x>=0?1:-1,ax=s*x;
   const capeHere=fix.cape&&(z<-.015||ax>.15)&&y<.8*H&&y>.2*H;
   if(cloth>.5||capeHere){if(y>.5*H)return pick(x,y,z,torso);const lg=s>0?11:14;return[0,lg,lerp(.85,.6,sstep(.5*H,.1*H,y))]}
   if(fix.gown&&y<.5*H){const lg=s>0?11:14;return[0,lg,z<-.05||ax>.1?1:lerp(.97,.82,sstep(.5*H,.05*H,y))]}
   const ch0=s>0?[5,6,7]:[8,9,10],dA=Math.min(seg(ch0[0],x,y,z),seg(ch0[1],x,y,z),seg(ch0[2],x,y,z));
   if(y>.34*H&&y<.83*H&&ax>.05&&(fix.arms?dA<.06&&z>-.02:(dA<armR[s]*1.2&&(ax>bound(s,y)-.01||dA<armR[s]*.7)))){const ch=s>0?[5,6,7]:[8,9,10];const r=pick(x,y,z,ch);if(y>.74*H&&r[0]===ch[0]){const k=sstep(.74*H,.83*H,y)*.6;return[ch[0],2,1-k]}return r}
   if(y<.53*H&&ax>.012){const ch=s>0?[11,12,13]:[14,15,16];const r=pick(x,y,z,ch);if(r[0]===ch[0]&&y>.44*H){const k=sstep(.44*H,.54*H,y)*.7;return[ch[0],0,1-k]}return r}
   return pick(x,y,z,torso)}
  /* faces that weld one limb to another (an arm to the ribs, a hand to a thigh, one leg to the other) would stretch into
     sheets once the limb moves: mark them, and the shader folds them away whenever the body is posed */
  const grp=b=>b<5?0:b<8?1:b<11?2:b<14?3:4;
  for(let t=0;t<n;t+=3){let m=0,ylo=9,yhi=-9;for(let k=0;k<3;k++){m|=1<<grp(W[(t+k)*4]);const y=P[(t+k)*3+1];ylo=Math.min(ylo,y);yhi=Math.max(yhi,y)}
   const arm=(m&6)!==0,leg=(m&24)!==0,bad=(arm&&leg)||((m&6)===6)||(arm&&(m&1)&&ylo<.7*H)||((m&24)===24&&yhi<.46*H);
   if(bad)for(let k=0;k<3;k++)W[(t+k)*4+3]=1}
  /* the crown: whole triangles, so nothing stretches when it comes off */
  J[17]=[...J[4]];const cr=RIG_CROWN[id];if(cr)for(let t=0;t<n;t+=3){let y=0,x=0;for(let k=0;k<3;k++){y+=P[(t+k)*3+1]/3;x=Math.max(x,Math.abs(P[(t+k)*3]))}
   if(y>cr&&x<.12)for(let k=0;k<3;k++){const i=(t+k)*4;W[i]=17;W[i+1]=17;W[i+2]=255;W[i+3]=0}}
  return{J,W,H,wHand}}

 /* rotation matrices, 3x3 column-major as arrays */
 const mul3=(a,b)=>{const o=new Array(9);for(let c=0;c<3;c++)for(let r=0;r<3;r++)o[c*3+r]=a[r]*b[c*3]+a[3+r]*b[c*3+1]+a[6+r]*b[c*3+2];return o};
 const rot=(x,y,z)=>{const cx=Math.cos(x),sx=Math.sin(x),cy=Math.cos(y),sy=Math.sin(y),cz=Math.cos(z),sz=Math.sin(z);
  const X=[1,0,0,0,cx,sx,0,-sx,cx],Y=[cy,0,-sy,0,1,0,sy,0,cy],Z=[cz,sz,0,-sz,cz,0,0,0,1];return mul3(Y,mul3(X,Z))};
 const ap=(m,v)=>[m[0]*v[0]+m[3]*v[1]+m[6]*v[2],m[1]*v[0]+m[4]*v[1]+m[7]*v[2],m[2]*v[0]+m[5]*v[1]+m[8]*v[2]];
 /* pose -> 18 bone matrices: pose.r[i] = [x,y,z] local rotation, pose.o = root offset */
 function mats(rig,pose,out){const J=rig.J,G=[],Pp=[];out=out||new Float32Array(RIG_N*16);
  for(let i=0;i<RIG_N;i++){const r=pose.r[i],L=r?rot(r[0],r[1],r[2]):[1,0,0,0,1,0,0,0,1],p=RIG_PARENT[i];
   if(p<0){G[i]=L;Pp[i]=[J[i][0]+(pose.o?pose.o[0]:0),J[i][1]+(pose.o?pose.o[1]:0),J[i][2]+(pose.o?pose.o[2]:0)]}
   else{G[i]=mul3(G[p],L);const d=ap(G[p],[J[i][0]-J[p][0],J[i][1]-J[p][1],J[i][2]-J[p][2]]);Pp[i]=[Pp[p][0]+d[0],Pp[p][1]+d[1],Pp[p][2]+d[2]]}
   const g=G[i],t=ap(g,J[i]),o=i*16;out[o]=g[0];out[o+1]=g[1];out[o+2]=g[2];out[o+3]=0;out[o+4]=g[3];out[o+5]=g[4];out[o+6]=g[5];out[o+7]=0;out[o+8]=g[6];out[o+9]=g[7];out[o+10]=g[8];out[o+11]=0;
   out[o+12]=Pp[i][0]-t[0];out[o+13]=Pp[i][1]-t[1];out[o+14]=Pp[i][2]-t[2];out[o+15]=1}
  out.hand=[Pp[7],Pp[10]];out.handR=G[10];out.P=Pp;out.G=G;return out}
 return{build,mats,rot}})();

/* ---------- poses ---------- */
/* A pose is built by adding rotations to a fresh list. Signs: rx<0 swings a limb forward; rz>0 lifts the left arm out (rz<0 the right);
   rx>0 on the spine leans forward; ry turns. */
const Pose={
 make(){return{r:Array.from({length:RIG_N},()=>[0,0,0]),o:[0,0,0]}},
 add(p,b,x=0,y=0,z=0){const r=p.r[B_[b]];r[0]+=x;r[1]+=y;r[2]+=z;return p},
 /* standing: breathing, arms eased off the body */
 idle(p,t,k=1){const b=Math.sin(t*1.9)*.025*k;Pose.add(p,'chest',b,0,0);Pose.add(p,'lUp',0,0,.10+b);Pose.add(p,'rUp',0,0,-.10-b);Pose.add(p,'lFore',-.15);Pose.add(p,'rFore',-.15);Pose.add(p,'head',-b*.6);return p},
 /* running: ph is the stride phase, k how fast (0..1), heavy for a two-handed weapon held still */
 run(p,ph,k,heavy){const s=Math.sin(ph),c=Math.cos(ph);
  Pose.add(p,'lThigh',-.72*s*k);Pose.add(p,'rThigh',.72*s*k);Pose.add(p,'lShin',(.5+.55*Math.max(0,c))*k);Pose.add(p,'rShin',(.5+.55*Math.max(0,-c))*k);
  Pose.add(p,'lFoot',-.2*s*k);Pose.add(p,'rFoot',.2*s*k);Pose.add(p,'spine',.16*k,.12*s*k);Pose.add(p,'chest',0,-.18*s*k);
  Pose.add(p,'lUp',.6*s*k,0,.12);Pose.add(p,'lFore',-.8*k);if(!heavy){Pose.add(p,'rUp',-.6*s*k,0,-.12);Pose.add(p,'rFore',-.8*k)}else{Pose.add(p,'rUp',-.35,0,-.1);Pose.add(p,'rFore',-.5)}
  p.o[1]-=.012*k+Math.abs(c)*.018*k;return p},
 /* knocked back, lying, getting up are done by tilting the whole body; the limbs add to it */
 hurt(p,k){Pose.add(p,'spine',-.35*k);Pose.add(p,'head',-.3*k);Pose.add(p,'lUp',-.5*k,0,.4*k);Pose.add(p,'rUp',-.5*k,0,-.4*k);Pose.add(p,'lShin',.3*k);Pose.add(p,'rShin',.3*k);return p},
 flail(p,t){const w=Math.sin(t*14);Pose.add(p,'lUp',-1.2,0,.9+.3*w);Pose.add(p,'rUp',-1.2,0,-.9-.3*w);Pose.add(p,'lThigh',-.5+.3*w);Pose.add(p,'rThigh',-.3-.3*w);Pose.add(p,'lShin',.6);Pose.add(p,'rShin',.6);return p},
 /* grief, for Close the Channel: k goes from standing (0) to kneeling, folded over with his hands over his eyes (1); r rocks him */
 grieve(p,t,k,r=0){Pose.idle(p,t,1-k);const w=Math.sin(t*2.4)*r;
  Pose.add(p,'lThigh',-.55*k);Pose.add(p,'rThigh',-.5*k);Pose.add(p,'lShin',2.0*k);Pose.add(p,'rShin',2.0*k);Pose.add(p,'lFoot',.5*k);Pose.add(p,'rFoot',.5*k);
  Pose.add(p,'spine',(.35+.12*w)*k);Pose.add(p,'chest',(.25+.06*w)*k);Pose.add(p,'head',(.35+.05*w)*k);
  Pose.add(p,'lUp',-.6*k,0,.25*k);Pose.add(p,'rUp',-.6*k,0,-.25*k);Pose.add(p,'lFore',-2.1*k);Pose.add(p,'rFore',-2.1*k);
  p.o[1]-=.27*k;p.o[2]-=.05*k;return p},
 /* the endings: arms folded across the chest (Orion), and the hands brought together before it, fingertips to fingertips (Darius) */
 cross(p,t){Pose.idle(p,t,.5);Pose.add(p,'lUp',-.55,0,-.3);Pose.add(p,'rUp',-.55,0,.3);Pose.add(p,'lFore',-1.05,-1.35,0);Pose.add(p,'rFore',-1,1.35,0);Pose.add(p,'head',-.04);return p},
 steeple(p,t){Pose.idle(p,t,.5);const b=Math.sin(t*.8)*.03;Pose.add(p,'lUp',-.3,0,-.25);Pose.add(p,'rUp',-.3,0,.25);Pose.add(p,'lFore',-1.3+b,-.8,0);Pose.add(p,'rFore',-1.3+b,.8,0);Pose.add(p,'head',.08);return p},
 limp(p){Pose.add(p,'lUp',0,0,1.1);Pose.add(p,'rUp',0,0,-1.1);Pose.add(p,'lThigh',-.2);Pose.add(p,'rThigh',-.1);Pose.add(p,'head',-.2);return p}};
