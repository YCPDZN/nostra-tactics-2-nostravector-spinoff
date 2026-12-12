'use strict';
/* The wanderer's campaign ends in uncharted space: the Nostra jumps past the edge of the charts, a black ship drops out of the dark
   and takes her apart, and the wanderer gets away in the escape pod. Then the black ship's bridge, and whoever sent it.
   The Nostra's hull follows NOSTRAVECTOR's makeShip() (black hull, gold trim, NOSTRA down the flanks, NV1 on the nose and pods,
   mandibles, open-frame wings carrying the engine pods, twin raked fins, three rows of amber windows); the pod follows its podMesh().
   Scene units are a tenth of a metre's NOSTRAVECTOR model scale: the Nostra is 2.8 long. Her forward is −z, and so is everyone's.
   campaign.js plays the shots (ENDING.shots and the bridge shots) and the lines; this file draws whatever st.set asks for:
   {space:1,t} the fight outside, {bridge:1,t} the black ship's bridge with the hero standing in it. */
const ENDING={
 V:1.5,BOOM:18.2,ARRIVE:10.6,FIRE:13.6,POD:16.6, /* her speed, and when things happen (seconds) */
 BLACK:[2,1.3,-1.5*18.2-7.5],                       /* where the black ship stops, facing her */
 nos(t){return[0,Math.sin(t*.5)*.08,-ENDING.V*Math.min(t,ENDING.BOOM)]},
 podDir:V3.nrm([.85,.22,.42]),
 pod(t){const E=ENDING,s=Math.max(0,t-E.POD),p0=V3.sub(E.nos(E.POD),[-.32,.05,0]),k=1.9*s-.35*Math.min(s,1)*Math.min(s,1);return[p0[0]+E.podDir[0]*k,p0[1]+E.podDir[1]*k,p0[2]+E.podDir[2]*k-E.V*.4*s]},
 LIGHT:{space:{uLD:[...V3.nrm([-.6,.5,.45]),...V3.nrm([.7,-.15,-.5]),...V3.nrm([0,-1,.1])],uLC:[1.2,1.08,.96,.16,.26,.42,.08,.1,.13],uAmb:[.07,.07,.09],uFog:[0,0,0],uFogR:[300,400],uSun:V3.nrm([.1,1,.1])},
  bridge:{uLD:[...V3.nrm([.3,.8,1]),...V3.nrm([-.2,.35,-1]),...V3.nrm([1,.2,.15])],uLC:[.78,.6,.6,.36,.48,.74,.42,.08,.07],uAmb:[.13,.1,.12],uFog:[.01,.01,.016],uFogR:[10,30],uSun:V3.nrm([.05,1,.25])}},
 /* the fight, shot by shot: d seconds, cam(t) with t the time since the ending began; say: a line from the Nostra's computer */
 shots:[
  {d:5,cap:'UNCHARTED SPACE',sub:'PAST THE EDGE OF EVERY MAP',cam(t){const N=ENDING.nos(t);return{e:[N[0]-5.6+t*.3,N[1]+.95,N[2]+3.2-t*.45],l:[N[0],N[1],N[2]-.6],f:34}}},
  {d:5,by:'THE NOSTRA',say:'Leaving charted space. No beacons in range.',cam(t){const N=ENDING.nos(t);return{e:[N[0]+2.4,N[1]+.5,N[2]-4.9+(t-5)*.22],l:[N[0],N[1]+.1,N[2]+.3],f:30}}},
  {d:3.6,by:'THE NOSTRA',say:'Contact. Unknown vessel, dead ahead.',at:.9,cam(t){const N=ENDING.nos(t),B=ENDING.BLACK,k=sstep(10,11.2,t);return{e:[N[0]+.85,N[1]+.95,N[2]+4.3],l:[lerp(N[0],B[0],k),lerp(N[1]+.2,B[1],k),lerp(N[2]-5,B[2],k)],f:30}}},
  {d:3,by:'THE NOSTRA',say:'Hull breach. Reactor containment failing. Abandon ship. Escape pod one is open.',cam(t){const N=ENDING.nos(t),B=ENDING.BLACK,m=[(N[0]+B[0])/2,(N[1]+B[1])/2,(N[2]+B[2])/2];return{e:[m[0]-8.5+(t-13.6)*.3,m[1]+5,m[2]+8.5],l:[m[0],m[1],m[2]+.6],f:36}}},
  {d:4.9,cam(t){const N=ENDING.nos(ENDING.BOOM);return{e:[N[0]+4.7,N[1]+1.05,N[2]+3.4],l:[N[0]+1.3,N[1]+.3,N[2]+.9],f:46}}},
  {d:4,cap:'ESCAPE POD AWAY',cam(t){const p=ENDING.pod(t),d=ENDING.podDir,N=ENDING.nos(ENDING.BOOM);return{e:[p[0]+d[0]*1.5+.25,p[1]+.35,p[2]+d[2]*1.5-.6],l:[lerp(p[0],N[0],.4),lerp(p[1],N[1],.4),lerp(p[2],N[2],.4)],f:40}}}],
 /* the bridge: h is the hero's height; a pan from the window to them, then closer */
 bcam(k,t,h){if(k==='pan'){const q=sstep(.4,3.6,t);return{e:[2.4,1.55,3.4],l:[lerp(-3.6,0,q),lerp(1.75,h*.8,q),lerp(-8,0,q)],f:38}}
  return k==='mid'?{e:[.75,h*.84,2.9],l:[0,h*.77,0],f:30}:k==='close'?{e:[.28,h*.9,1.4],l:[0,h*.87,0],f:26}:{e:[.12,h*.92,.85],l:[0,h*.9,0],f:21}}};

function makeEnding({G,gl,P,Pspr,T}){
 const SH=makeShapes(),{put,group,box,plane,cyl,torus,ball,lathe,prism}=SH,PI=Math.PI,R=Math.random,NO=[0,0,0];
 const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
 /* --- pictures --- */
 const label=(txt,size)=>G.tex(cv(512,128,(c,W,H)=>{c.font=`900 ${size}px Arial Black, Arial, sans-serif`;c.textAlign='center';c.textBaseline='middle';c.lineWidth=6;c.strokeStyle='#3a2a08';c.strokeText(txt,W/2,H/2+4);
  const g=c.createLinearGradient(0,20,0,H-20);g.addColorStop(0,'#f6d27a');g.addColorStop(1,'#a8782a');c.fillStyle=g;c.fillText(txt,W/2,H/2+4)}));
 const panelT=G.tex(cv(128,128,(c,w)=>{c.fillStyle='#c8ccd2';c.fillRect(0,0,w,w);for(let i=0;i<500;i++){const v=170+R()*60|0;c.fillStyle=`rgba(${v},${v},${v+4},.35)`;c.fillRect(R()*w,R()*w,4,1)}
  c.fillStyle='#868b94';c.fillRect(0,0,w,2);c.fillRect(0,0,2,w);c.fillRect(0,64,w,1)}),{rep:true,mip:true});
 const nebula=G.tex(cv(256,256,(c,w)=>{for(let i=0;i<60;i++){const x=w/2+(R()-.5)*w*.6,y=w/2+(R()-.5)*w*.6,r=20+R()*70,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(255,255,255,${.05+R()*.08})`);g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,w,w)}
  const m=c.createRadialGradient(w/2,w/2,w*.2,w/2,w/2,w/2);m.addColorStop(0,'rgba(0,0,0,0)');m.addColorStop(1,'rgba(0,0,0,1)');c.globalCompositeOperation='destination-out';c.fillStyle=m;c.fillRect(0,0,w,w)}));
 const ring=G.tex(cv(128,128,(c,w)=>{const g=c.createRadialGradient(64,64,40,64,64,64);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.6,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,w,w)}));
 const rscreen=G.tex(cv(256,128,(c,w,h)=>{c.fillStyle='#1a0204';c.fillRect(0,0,w,h);c.strokeStyle='#ff3a2a';c.lineWidth=2;c.strokeRect(6,6,w-12,h-12);c.fillStyle='#ff5a3a';for(let i=0;i<8;i++)c.fillRect(16,16+i*12,20+R()*90,4);
  c.beginPath();c.arc(190,64,34,0,7);c.stroke();c.beginPath();c.moveTo(190,64);c.lineTo(214,40);c.stroke();c.fillRect(188,62,4,4)}));
 /* --- materials: [texture, tint, glow, shine, alpha, cut] --- */
 const hx=n=>[(n>>16&255)/255*1.7,(n>>8&255)/255*1.7,(n&255)/255*1.7];
 const MAT={nhull:[panelT,hx(0x1d2027),null,.35],npanel:[panelT,hx(0x2a2f38),null,.3],ngrey:[panelT,hx(0x3a3f48),null,.3],gold:[T.white,[.86,.66,.3],[.1,.07,.02],.6],
  nglass:[T.white,[.05,.08,.1],[.05,.16,.24],.8],amber:[T.white,NO,[1.3,.85,.45]],blue:[T.white,NO,[.55,.92,1.3]],nostra:[label('NOSTRA',104),[1,.9,.7],[.25,.18,.05],0,1,1],nv1:[label('NV1',110),[1,.9,.7],[.25,.18,.05],0,1,1],
  bk:[T.white,[.05,.05,.06],null,.28],bkp:[panelT,[.1,.1,.11],null,.2],red:[T.white,NO,[1.4,.12,.08]],
  podw:[T.white,[.95,.96,.98],null,.15],podp:[T.white,[.82,.85,.9],null,.15],podd:[T.white,[.11,.12,.15],null,.5],podg:[T.white,[.05,.08,.11],[.08,.22,.3],.8],
  bfloor:[panelT,[.11,.11,.13],null,.55],bwall:[panelT,[.13,.12,.14],null,.15],bframe:[T.white,[.07,.07,.08],null,.4],rscreen:[rscreen,NO,[1,1,1]]};
 const use=m=>{const[t,tint,glow,env,alpha,cut]=MAT[m];P.set({uTex:t,uTint:tint,uGlow:glow||NO,uEnv:env||0,uAlpha:alpha==null?1:alpha,uCut:cut?1:0})};
 const bake=()=>{const D=SH.take();return Object.keys(D).map(m=>[m,G.mesh(D[m])])};

 /* --- the Nostra, in parts that fly apart: [name, parts, pivot, drift, spin] --- */
 const Y=0,hw=(r,y)=>r*Math.sqrt(Math.max(0,1-(y/(.74*r))**2));
 const prof=[[0,-16.4],[.35,-16],[1,-13.8],[1.75,-11],[2.35,-8],[2.8,-4.5],[3.05,-.5],[3.1,3.5],[2.95,7.5],[2.6,10.2],[2.2,11.5],[0,11.6]];
 const flankLine=(s,y,z0,z1,r0,r1)=>{const a0=hw(r0,y),a1=hw(r1,y),len=Math.hypot(z1-z0,a1-a0);box(.05,.06,len,'gold',s*((a0+a1)/2+.02),Y+y,(z0+z1)/2,0,s*Math.atan2(a1-a0,z1-z0),0)};
 const windows=(fore)=>{for(const s of[-1,1])for(let r=0;r<3;r++)for(let i=0;i<9;i++){const z=-7.5+i*1.75+(r===1?.8:0);if(z>-5&&z<5.5&&r===1)continue;if((z<-.5)!==fore)continue;const yy=-.95+r*.95,rr=hw(3.05-Math.abs(z)*.02,yy);
   box(.06,.16,.55,'amber',s*(rr+.015),Y+yy,z,0,0,s*-Math.asin(Math.min(.9,yy/2.4))*.9)}};
 const NP=[];
 { /* the fore hull: nose, canopy, mandibles */
  lathe(prof.slice(0,7).concat([[0,-.5]]),40,'nhull',0,Y,0,.74);for(const[z,r]of[[-11,1.8],[-6,2.62],[-1,3.07]])torus(r,.07,6,40,'npanel',0,Y,z,0,0,0,[1,.74,1]);
  box(.9,.45,10,'npanel',0,Y+2.25,-5);box(.95,.06,10.1,'gold',0,Y+2.5,-5);box(1.2,.4,7,'npanel',0,Y-2.2,-4);box(1.25,.05,7.1,'gold',0,Y-2.42,-4);
  for(const s of[-1,1]){flankLine(s,.95,-13,-4,1.45,2.65);plane(2.2,.7,'nv1',s*2.2,Y+.55,-9.6,0,s*(PI/2-.17),0)}windows(true);
  ball(1,'nglass',0,Y+1.55,-8.2,[1.25,.9,3.4]);box(.08,.08,6.6,'gold',0,Y+2.38,-8.2);
  for(const s of[-1,1]){box(.22,.3,5.2,'ngrey',s*.75,Y-.35,-17.2,.05,s*.1,0);box(.08,.08,5.3,'gold',s*.75,Y-.17,-17.2,.05,s*.1,0);box(.08,.08,3.2,'ngrey',s*.35,Y+.6,-16.6,-.08,s*.05,0)}
  for(const[x,z,h]of[[.4,-3,1.4],[-.4,-2.4,1]])cyl(.03,.05,h,6,'ngrey',x,Y+2.5+h/2,z);
  NP.push(['fore',bake(),[0,0,-7],[-.4,.5,-1.6],[.9,.3,.5]])}
 { /* the aft hull: the name panels, the main engines, the stern */
  lathe([[0,-.5]].concat(prof.slice(6)),40,'nhull',0,Y,0,.74);for(const[z,r]of[[4,3.09],[8.4,2.86]])torus(r,.07,6,40,'npanel',0,Y,z,0,0,0,[1,.74,1]);
  box(.9,.45,10,'npanel',0,Y+2.25,5);box(.95,.06,10.1,'gold',0,Y+2.5,5);box(1.2,.4,10,'npanel',0,Y-2.2,4.5);box(1.25,.05,10.1,'gold',0,Y-2.42,4.5);
  for(const s of[-1,1]){flankLine(s,.95,-4,8,2.65,2.75);flankLine(s,.3,-9,9,2.4,2.95);flankLine(s,-.95,-8,9.5,2.2,2.7);
   box(.08,1.25,8.6,'npanel',s*3,Y+.05,1.3);box(.06,.05,8.8,'gold',s*3.03,Y+.7,1.3);box(.06,.05,8.8,'gold',s*3.03,Y-.6,1.3);plane(6.6,1.1,'nostra',s*3.06,Y+.05,1.3,0,s*PI/2,0);
   for(let i=0;i<6;i++)box(.06,.3,.08,'ngrey',s*2.82,Y-.35,-2.5+i*.22);
   cyl(.62,.7,1.4,18,'ngrey',s*1.15,Y+1.25,11.2,PI/2,0,0);cyl(.55,.55,.04,18,'blue',s*1.15,Y+1.25,11.92,PI/2,0,0)}
  windows(false);cyl(1.05,1.05,.04,20,'ngrey',0,Y-.3,11.58,PI/2,0,0);box(.12,1.3,2.4,'nhull',0,Y-2.75,8.5,.35,0,0);cyl(.03,.05,.8,6,'ngrey',0,Y+2.9,2.5);
  NP.push(['aft',bake(),[0,0,5],[.3,-.4,1.1],[-.6,.2,-.4]])}
 for(const s of[-1,1]){ /* a wing, open-framed, and the engine pod at its tip */
  group(s*2.8,Y-.6,5.2,0,0,s*-.28,()=>{box(5.6,.32,.55,'nhull',s*2.8,0,-2.2);box(5.6,.32,.55,'nhull',s*2.8,0,2.2);box(.55,.32,4.95,'nhull',s*1,0,0);box(.55,.32,4.95,'nhull',s*4.6,0,0);
   box(5.7,.05,.6,'gold',s*2.8,.18,-2.2);box(5.7,.05,.6,'gold',s*2.8,.18,2.2);box(2.6,.2,1.3,'npanel',s*2.8,0,0)});
  group(s*8.1,Y-2.15,6.6,0,0,0,()=>{cyl(1.15,1.2,5.6,20,'nhull',0,0,0,PI/2,0,0);cyl(1.2,.95,1.2,20,'npanel',0,0,-3.3,PI/2,0,0);torus(1.18,.07,6,24,'gold',0,0,-2.6);torus(1.2,.07,6,24,'gold',0,0,1.8);
   cyl(.95,1.25,1,20,'ngrey',0,0,3.2,PI/2,0,0,true);cyl(.9,.9,.04,20,'blue',0,0,3.55,PI/2,0,0);for(let i=0;i<4;i++)box(.06,.25,1.6,'gold',Math.cos(i*PI/2)*1.16,Math.sin(i*PI/2)*1.16,-.4,0,0,i*PI/2);
   plane(1.6,.5,'nv1',s*1.21,.25,-.6,0,s*PI/2,0)});
  NP.push([s<0?'wingL':'wingR',bake(),[s*6,-1.5,6],[s*1.5,-.2,.6],[.4,s*.8,s*1.4]])}
 for(const s of[-1,1])prism([[0,0],[3.6,0],[4.4,3.6],[3.6,3.7],[.4,.6]],.14,'nhull',s*.55,Y+2.2,6.4,0,-PI/2,s*.22);
 NP.push(['fins',bake(),[0,3.5,8],[0,1.2,.5],[1.3,0,.7]]);
 /* where the lights are, in her own coordinates: main engines, pod engines, nav lights */
 const NLIGHT={main:[[-1.15,Y+1.25,12.1],[1.15,Y+1.25,12.1]],pods:[[-8.1,Y-2.15,10.2],[8.1,Y-2.15,10.2]],nav:[[-7.9,-1.95,3],[7.9,-1.95,3]]};
 const HITS=[[2.6,.6,-3],[-2.4,-.4,2],[1.8,1.6,6],[-2.9,.3,-6],[2.9,-.5,4],[0,2.3,-1],[-2,1.2,7],[2.2,-1,-8],[-1.5,-1.8,0]];

 /* --- the black ship: a long faceted blade, black on black, with red seams. 70 m, forward −z --- */
 const BP=[[0,-40],[1.6,-36],[4.2,-24],[6.6,-10],[7.4,2],[6.8,14],[5.4,24],[3.5,27],[0,27.3]];
 lathe(BP,6,'bk',0,0,0,.42);
 box(1,1.4,34,'bkp',0,2.9,3);box(.16,.12,34,'red',0,3.62,3);
 for(const s of[-1,1]){
  prism([[s*6,-8],[s*25,12],[s*26.5,19],[s*7,17]],.6,'bk',0,-.6,0,PI/2,0,0);
  box(.15,.12,22,'red',s*16,-.15,5.5,0,s*-.78,0);
  box(1.2,1.4,18,'bkp',s*3.2,-1.2,-44,0,s*.04,0);box(.2,.2,18.2,'red',s*3.2,-.45,-44,0,s*.04,0);
  for(let j=2;j<7;j++){const[r0,z0]=BP[j],[r1,z1]=BP[j+1],a=.866*r0+.03,b=.866*r1+.03;box(.12,.14,Math.hypot(z1-z0,b-a),'red',s*(a+b)/2,0,(z0+z1)/2,0,s*Math.atan2(b-a,z1-z0),0)}
  cyl(1.6,1.9,2.5,8,'bkp',s*4,-.4,26.5,PI/2,0,0)}
 prism([[-14,-2],[-24,-2],[-27,-9],[-19,-8]],.5,'bk',0,0,0,0,PI/2,0);
 cyl(1.6,1.9,2.5,8,'bkp',0,.6,27.6,PI/2,0,0);box(5,.3,4,'red',0,2.2,-20);
 const BLACK=bake(),BLIGHT={tips:[[-3.2-.36,-1.2,-53],[3.2+.36,-1.2,-53]],eng:[[0,.6,29.2],[-4,-.4,28],[4,-.4,28]]};

 /* --- the escape pod: a blunt white teardrop, nose −z --- */
 {const pts=[];for(let i=0;i<=24;i++){const t=i/24,r=Math.sin(Math.pow(t,.62)*PI)*1.55*(t>.82?1-(t-.82)*1.8:1)+(t>.97?.1:0);pts.push([Math.max(.05,r),-(t-.5)*5.2])}
  lathe(pts.reverse(),32,'podw',0,0,0,1);for(const z of[-.9,.5])torus(1.5,.045,8,40,'podp',0,0,z);
  cyl(.8,.8,.5,24,'podg',0,.1,-1.55,PI/2,0,0,true);cyl(.86,1.05,.3,24,'podd',0,0,2.62,PI/2,0,0);
  for(let i=0;i<4;i++){const a=i/4*PI*2+PI/4;cyl(.13,.2,.36,12,'podd',Math.cos(a)*.55,Math.sin(a)*.55,2.88,PI/2,0,0,true)}
  box(.5,.06,.9,'podd',0,1.46,.2);box(.9,1.3,.05,'podp',1.38,-.05,.3,0,PI/2-.25,0)}
 const POD=bake();

 /* --- the black ship's bridge: dark, red-lit, a great window on the stars, the hero on the deck before it. Scene units, floor at TABLE_Y --- */
 {const F=TABLE_Y;
  box(9,.1,8,'bfloor',0,F-.05,0);box(9,.1,8,'bwall',0,F+3.25,0);for(const s of[-1,1])box(.2,3.3,8,'bwall',s*4.5,F+1.6,0);box(9,3.3,.2,'bwall',0,F+1.6,4);
  box(9,.75,.3,'bwall',0,F+.37,-3.5);box(9,.45,.3,'bwall',0,F+3.02,-3.5);for(const s of[-1,1])box(1.5,3.3,.3,'bwall',s*3.75,F+1.6,-3.5);
  for(const s of[-1,1])box(.12,2.1,.14,'bframe',s*1.15,F+1.77,-3.45,0,0,s*.14);box(6,.04,.06,'red',0,F+.76,-3.33);box(6,.04,.06,'red',0,F+2.79,-3.33);
  for(const s of[-1,1]){for(const z of[-1.8,.4,2.6])box(.04,2.5,.06,'red',s*4.38,F+1.6,z);box(.05,.02,6.8,'red',s*3.3,F+.01,.3);
   box(1.4,.9,.8,'bwall',s*2.7,F+.45,-2.5);plane(1.2,.5,'rscreen',s*2.7,F+.95,-2.43,-.9,0,0)}
  torus(1.15,.025,4,40,'red',0,F+.012,0,PI/2)}
 const ROOM=bake();

 /* --- a sky that travels with the camera: stars, and the green and violet clouds of somewhere no one has charted --- */
 const STARS=Array.from({length:900},()=>{const z=R()*2-1,a=R()*6.2832,r=Math.sqrt(1-z*z),k=R();return[r*Math.cos(a),z,r*Math.sin(a),.05+k*k*.16,.7+R()*.3,.75+R()*.25,1]});
 const CLOUDS=Array.from({length:14},(_,i)=>{const a=i/14*6.2832+R()*.4,y=(R()-.5)*.8,v=V3.nrm([Math.cos(a),y,Math.sin(a)]);return[...v,16+R()*12,...(i%3?[.2,.7,.5]:[.5,.3,.9]),.3+R()*.15]});

 /* --- matrices --- */
 const m4=(Rm,t,s=1)=>new Float32Array([Rm[0]*s,Rm[3]*s,Rm[6]*s,0,Rm[1]*s,Rm[4]*s,Rm[7]*s,0,Rm[2]*s,Rm[5]*s,Rm[8]*s,0,t[0],t[1],t[2],1]);
 const ap=(M,p)=>[M[0]*p[0]+M[4]*p[1]+M[8]*p[2]+M[12],M[1]*p[0]+M[5]*p[1]+M[9]*p[2]+M[13],M[2]*p[0]+M[6]*p[1]+M[10]*p[2]+M[14]];
 const E=ENDING,K=.1;
 const shipM=t=>m4(SH.rot(Math.sin(t*.4)*.02,0,Math.sin(t*.5)*.05),E.nos(t),K);
 const partM=(t,p)=>{const tb=t-E.BOOM;if(tb<=0)return shipM(t);const[,,c,v,w]=p,o=[c[0]+v[0]*tb*4,c[1]+v[1]*tb*4,c[2]+v[2]*tb*4];
  return M4.mul(shipM(E.BOOM),M4.mul(m4(SH.rot(w[0]*tb,w[1]*tb,w[2]*tb),o),m4([1,0,0,0,1,0,0,0,1],[-c[0],-c[1],-c[2]])))};
 const blackM=t=>{const k=sstep(E.ARRIVE,E.ARRIVE+.55,t),B=E.BLACK;return m4(SH.rot(0,PI,0),[B[0],B[1],B[2]-(1-k)*(1-k)*260],K*1.4)};
 const podM=t=>{const p=E.pod(t),d=E.podDir,yaw=Math.atan2(-d[0],-d[2]);return m4(SH.rot(Math.sin(t*1.3)*.25,yaw+Math.PI*0,Math.sin(t*.9)*.4),p,K*.55)};
 const draw=(list,M)=>{P.set({uM:M});for(const[m,g]of list){use(m);g.draw()}};

 /* sprites: a list of billboards drawn with Pspr */
 let q=[],RT=null,UP=null;
 const spr=(p,s,r,g,b,a)=>{const v=(i,j,u,w)=>q.push(p[0]+RT[0]*i*s+UP[0]*j*s,p[1]+RT[1]*i*s+UP[1]*j*s,p[2]+RT[2]*i*s+UP[2]*j*s,u,w,r,g,b,a);v(-1,-1,0,1);v(1,-1,1,1);v(1,1,1,0);v(-1,-1,0,1);v(1,1,1,0);v(-1,1,0,0)};
 const flush=(tx,add=true)=>{if(!q.length)return;Pspr.use().set({uTex:tx});gl.blendFunc(gl.SRC_ALPHA,add?gl.ONE:gl.ONE_MINUS_SRC_ALPHA);G.stream(q);q=[]};
 const hash=n=>{const v=Math.sin(n*127.1)*43758.5;return v-Math.floor(v)};
 const sky=(e,VP,dim=1)=>{gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.depthMask(false);Pspr.use().set({uVP:VP});
  for(const[x,y,z,s,r,g,b,a]of CLOUDS)spr([e[0]+x*48,e[1]+y*48,e[2]+z*48],s,r*dim,g*dim,b*dim,a);flush(nebula);
  for(const[x,y,z,s,r,g,b]of STARS)spr([e[0]+x*45,e[1]+y*45,e[2]+z*45],s,r,g,b,dim);flush(T.glow);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND)};

 return{
  back(set,t,VP,e,right,up){RT=right;UP=up;sky(e,VP,set.bridge?.8:1)},
  solid(set,t){P.set({uMode:0,uCut:0,uHolo:0,uEdge:0,uSkin:0,uShadow:0,uFlat:[0,0,0,0],uUnit:1});
   if(set.bridge){draw(ROOM,new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]))}
   else{for(const p of NP)draw(p[1],partM(t,p));if(t>E.ARRIVE)draw(BLACK,blackM(t));if(t>E.POD)draw(POD,podM(t))}
   P.set({uGlow:NO,uEnv:0,uTint:[1,1,1],uCut:0,uAlpha:1})},
  light(set,t,VP,e,right,up){RT=right;UP=up;gl.enable(gl.BLEND);gl.depthMask(false);Pspr.use().set({uVP:VP});
   if(set.bridge){ /* through the window: the wreck burning out, and the pod's thrusters, small and getting smaller */
    const W=[-5.5,1.8,-30];for(let i=0;i<26;i++){const f=.6+.4*Math.sin(t*(3+hash(i)*5)+i);spr([W[0]+(hash(i)-.5)*4,W[1]+(hash(i+9)-.5)*2.4,W[2]+(hash(i+3)-.5)*3],(.25+hash(i+5)*.6)*f,1,.45+hash(i+1)*.3,.12,.55*f)}
    spr(W,4,1,.4,.1,.14);const p=[-9+t*.32,2.6+t*.02,-26];spr(p,.12,1,1,1,.9);spr(p,.35,.6,.85,1,.5);
    for(const s of[-1,1])for(const z of[-1.8,.4,2.6])spr([s*4.3,TABLE_Y+1.6,z],.5,1,.1,.06,.25);flush(T.glow)}
   else{
    const tb=t-E.BOOM,alive=tb<0,M=shipM(Math.min(t,E.BOOM));
    if(alive){const fl=.85+.15*Math.sin(t*31);for(const p of NLIGHT.main){const w=ap(M,p);spr(w,.32*fl,.55,.9,1,.8);spr(ap(M,[p[0],p[1],p[2]+2.2]),.2,.4,.8,1,.4)}
     for(const p of NLIGHT.pods){const w=ap(M,p);spr(w,.42*fl,.55,.9,1,.8);spr(ap(M,[p[0],p[1],p[2]+3]),.28,.4,.8,1,.35)}
     for(const[i,p]of NLIGHT.nav.entries())if(Math.sin(t*4+i)>0)spr(ap(M,p),.12,i?.3:1,i?1:.25,.3,.9)}
    if(t>E.ARRIVE){const BM=blackM(t);for(const p of BLIGHT.eng)spr(ap(BM,p),.45,1,.15,.08,.7);for(const p of BLIGHT.tips)spr(ap(BM,p),.18+.1*Math.sin(t*9),1,.2,.1,.9);
     const fa=t-E.ARRIVE;if(fa<1.2){const B=E.BLACK,k=1-fa/1.2;spr(B,7*k,.7,.85,1,k);spr(B,2.5*k,1,1,1,k)}}
    /* the volleys: each beam a chain of red light from a prong to the hull, and a burst where it lands */
    if(t>E.FIRE){const BM=blackM(t);for(let n=0;E.FIRE+n*.45<Math.min(t,E.BOOM);n++){const t0=E.FIRE+n*.45,a=t-t0,h=HITS[n%HITS.length],w=ap(shipM(Math.min(t,E.BOOM)),h);
      if(a<.28){const s=ap(BM,BLIGHT.tips[n%2]),L=Math.hypot(...V3.sub(w,s)),N=Math.ceil(L/.07);for(let i=0;i<=N;i++){const k=i/N;spr([s[0]+(w[0]-s[0])*k,s[1]+(w[1]-s[1])*k,s[2]+(w[2]-s[2])*k],.07,1,.2+.3*(1-a/.28),.15,.9)}spr(s,.3,1,.4,.3,.9)}
      if(a<1.6&&(tb<0||a<tb+.5)){const k=1-a/1.6;spr(w,(.15+a*.25)*(1+.2*Math.sin(t*40+n)),1,.55*k+.2,.15*k,.85*k)}
      if(tb<0&&a>.3){const k=.5+.5*Math.sin(t*12+n);spr(w,.08+.04*k,1,.5,.15,.6)}}}
    /* she goes up: a flash, a shock ring, fireballs and sparks flung out, embers left behind */
    if(tb>0){const B=E.nos(E.BOOM);if(tb<.6){spr(B,9*(1-tb/.6),1,1,1,1-tb/.6)}
     for(let i=0;i<34;i++){const d=V3.nrm([hash(i)-.5,(hash(i+40)-.5)*.6,hash(i+80)-.5]),sp=.4+hash(i+7)*1.4,life=2+hash(i+3)*2.5,k=Math.max(0,1-tb/life);if(!k)continue;
      spr([B[0]+d[0]*sp*tb*1.6,B[1]+d[1]*sp*tb*1.6,B[2]+d[2]*sp*tb*1.6],(.25+hash(i+11)*.5)*(.6+tb*.8),1,.35+.5*k,.08+.3*k*k,k*.8)}
     for(let i=0;i<70;i++){const d=V3.nrm([hash(i+200)-.5,hash(i+300)-.5,hash(i+400)-.5]),k=Math.max(0,1-tb/1.6);if(!k)continue;spr([B[0]+d[0]*tb*5,B[1]+d[1]*tb*5,B[2]+d[2]*tb*5],.05,1,.85,.5,k)}
     for(const p of NP){const w=ap(partM(t,p),p[2]),f=.6+.4*Math.sin(t*7+p[2][0]);spr(w,.35*f,1,.45,.1,.5*Math.max(.25,1-tb/8))}
     flush(T.glow);if(tb<2.2){const k=1-tb/2.2;spr(B,1+tb*6,1,.7,.45,k*.7);flush(ring)}}
    if(t>E.POD){const PM=podM(t),fl=.8+.2*Math.sin(t*37);for(let i=0;i<4;i++){const a=i/4*PI*2+PI/4;spr(ap(PM,[Math.cos(a)*.55,Math.sin(a)*.55,3.15]),.07*fl,.62,.85,1,.9)}spr(ap(PM,[0,0,3.6]),.28*fl,.5,.8,1,.45);if(Math.sin(t*5)>.3)spr(ap(PM,[0,1.6,.2]),.05,1,1,1,1)}
    flush(T.glow)}
   P.use().set({uGlow:NO,uTint:[1,1,1],uAlpha:1,uEnv:0});gl.depthMask(true);gl.disable(gl.BLEND)}}}
