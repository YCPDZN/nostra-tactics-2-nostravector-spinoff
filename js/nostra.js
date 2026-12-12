'use strict';
/* The Nostra, NV1: the wanderer's ship, built to the plan of NOSTRAVECTOR Remastered's shipInterior().
   Three decks joined by a glass lift on the starboard side:
   Deck 1 (bottom): cargo bay and engine room, the boarding ramp at the stern, crates, the crafting bench, a weapon rack and the reactor.
   Deck 2: crew quarters and the mess: four bunks, the mess table and benches, the galley, the lounge at the stern, lockers by the lift.
   Deck 3 (top): the bridge: the great window at the bow, the pilot's seat and console, side stations, the holo-table, the captain's chair.
   Coordinates are NOSTRAVECTOR's (metres; the bow is −z, the ramp +z). One model matrix puts the crew deck's spot where Orion fell
   (0.5, 2) on the scene's origin, facing the camera, so a cutscene shot here keeps the hero's usual place. */
const NOSTRA={
 NAMES:['Cargo & engines','Crew deck','Bridge'],
 BOUNDS:[[-3.35,3.35,-8.4,8.6],[-3.35,3.35,-8.4,8.4],[-3.0,3.0,-7.6,8.4]],
 H:3.1,
 /* NOSTRAVECTOR's deck coordinates to the scene's: turned half round about where Orion stood */
 at(p){return[.5-p[0],p[1]+TABLE_Y,2-p[2]]},
 /* for the Codex: the camera stands at the stern and looks down the deck towards the bow, drifting from side to side.
    The look is set off to port, so the deck sits right of the Codex text */
 tour(d,t,o=-1.6){const a=Math.sin(t*.13+d),zs=NOSTRA.BOUNDS[d][3]-.9,xb=d===2?1.2:0; /* on the bridge, beside the captain's chair, not behind it */
  return{e:NOSTRA.at([xb+.8*a,1.95,zs]),l:NOSTRA.at([o+.8*a*.4,1.0,zs-9]),f:50}},
 LIGHT:{uLD:[...V3.nrm([.15,1,.1]),...V3.nrm([-1,.3,.45]),...V3.nrm([1,.3,-.45])],uLC:[.92,.82,.66,.26,.34,.48,.26,.34,.48],uAmb:[.30,.30,.35],
  uFog:[.02,.024,.036],uFogR:[9,26],uSun:V3.nrm([.08,1,.12])}};

/* mesh shapes shared by the ship's decks, her hull and the ending (js/ending.js): each goes into a vertex list per material,
   taken whole with take(). Rotations are Euler XYZ, as three.js does them */
function makeShapes(){let D={},FR=null;
 const rot=(rx,ry,rz)=>{const[a,b,c]=[rx,ry,rz].map(Math.cos),[d,e,f]=[rx,ry,rz].map(Math.sin);
  return[b*c,-b*f,e, a*f+d*e*c,a*c-d*e*f,-d*b, d*f-a*e*c,d*c+a*e*f,a*b]};
 const mv=(M,v)=>[M[0]*v[0]+M[1]*v[1]+M[2]*v[2],M[3]*v[0]+M[4]*v[1]+M[5]*v[2],M[6]*v[0]+M[7]*v[1]+M[8]*v[2]],mm=(A,B)=>{const o=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++)o.push(A[r*3]*B[c]+A[r*3+1]*B[3+c]+A[r*3+2]*B[6+c]);return o};
 /* FR: the group being built into (a turn and a place), as three.js nests a mesh in a group */
 const put=(m,vs,x,y,z,rx=0,ry=0,rz=0,sc=[1,1,1])=>{const o=D[m]||(D[m]=[]),M=FR?mm(FR.M,rot(rx,ry,rz)):rot(rx,ry,rz),t=FR?V3.sub(mv(FR.M,[x,y,z]),[-FR.t[0],-FR.t[1],-FR.t[2]]):[x,y,z];
  for(const[p,n,u]of vs){const q=mv(M,[p[0]*sc[0],p[1]*sc[1],p[2]*sc[2]]),k=mv(M,V3.nrm([n[0]/sc[0],n[1]/sc[1],n[2]/sc[2]]));o.push(q[0]+t[0],q[1]+t[1],q[2]+t[2],k[0],k[1],k[2],u[0],u[1])}};
 const group=(x,y,z,rx,ry,rz,f)=>{const was=FR,M=rot(rx,ry,rz),t=[x,y,z];FR=was?{M:mm(was.M,M),t:V3.sub(mv(was.M,t),[-was.t[0],-was.t[1],-was.t[2]])}:{M,t};f();FR=was};
 const quad=(vs,a,b,c,d,n,ua,ub,uc,ud)=>vs.push([a,n,ua],[b,n,ub],[c,n,uc],[a,n,ua],[c,n,uc],[d,n,ud]);
 const U=1.3; /* a panel texture repeats every 1.3 m */
 function box(w,h,d,m,x,y,z,rx,ry,rz){const X=w/2,Y=h/2,Z=d/2,vs=[];
  const f=(n,A,B,C,E,s,t)=>quad(vs,A,B,C,E,n,[0,t/U],[s/U,t/U],[s/U,0],[0,0]);
  f([0,0,1],[-X,-Y,Z],[X,-Y,Z],[X,Y,Z],[-X,Y,Z],w,h);f([0,0,-1],[X,-Y,-Z],[-X,-Y,-Z],[-X,Y,-Z],[X,Y,-Z],w,h);
  f([1,0,0],[X,-Y,Z],[X,-Y,-Z],[X,Y,-Z],[X,Y,Z],d,h);f([-1,0,0],[-X,-Y,-Z],[-X,-Y,Z],[-X,Y,Z],[-X,Y,-Z],d,h);
  f([0,1,0],[-X,Y,Z],[X,Y,Z],[X,Y,-Z],[-X,Y,-Z],w,d);f([0,-1,0],[-X,-Y,-Z],[X,-Y,-Z],[X,-Y,Z],[-X,-Y,Z],w,d);put(m,vs,x,y,z,rx,ry,rz)}
 function plane(w,h,m,x,y,z,rx,ry,rz){const vs=[],X=w/2,Y=h/2;quad(vs,[-X,-Y,0],[X,-Y,0],[X,Y,0],[-X,Y,0],[0,0,1],[0,1],[1,1],[1,0],[0,0]);put(m,vs,x,y,z,rx,ry,rz)}
 function cyl(rt,rb,h,n,m,x,y,z,rx,ry,rz,open){const vs=[],Y=h/2;
  for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,P=(t,r,y)=>[Math.sin(t)*r,y,Math.cos(t)*r],N=t=>[Math.sin(t),(rb-rt)/h,Math.cos(t)];
   vs.push([P(a,rb,-Y),N(a),[i/n,1]],[P(b,rb,-Y),N(b),[(i+1)/n,1]],[P(b,rt,Y),N(b),[(i+1)/n,0]],[P(a,rb,-Y),N(a),[i/n,1]],[P(b,rt,Y),N(b),[(i+1)/n,0]],[P(a,rt,Y),N(a),[i/n,0]]);
   if(!open)for(const[r,yy,s]of[[rt,Y,1],[rb,-Y,-1]])vs.push([[0,yy,0],[0,s,0],[.5,.5]],[P(a,r,yy),[0,s,0],[.5,.5]],[P(b,r,yy),[0,s,0],[.5,.5]])}
  put(m,vs,x,y,z,rx,ry,rz)}
 function torus(Rr,r,ns,nt,m,x,y,z,rx,ry,rz,sc){const vs=[],P=(u,v)=>[(Rr+r*Math.cos(v))*Math.cos(u),(Rr+r*Math.cos(v))*Math.sin(u),r*Math.sin(v)],N=(u,v)=>[Math.cos(v)*Math.cos(u),Math.cos(v)*Math.sin(u),Math.sin(v)];
  for(let i=0;i<nt;i++)for(let j=0;j<ns;j++){const u0=i/nt*6.2832,u1=(i+1)/nt*6.2832,v0=j/ns*6.2832,v1=(j+1)/ns*6.2832,uv=[0,0];
   vs.push([P(u0,v0),N(u0,v0),uv],[P(u1,v0),N(u1,v0),uv],[P(u1,v1),N(u1,v1),uv],[P(u0,v0),N(u0,v0),uv],[P(u1,v1),N(u1,v1),uv],[P(u0,v1),N(u0,v1),uv])}
  put(m,vs,x,y,z,rx,ry,rz,sc)}
 function ball(r,m,x,y,z,sc){const vs=[],n=8,k=6,P=(a,b)=>[Math.cos(b)*Math.sin(a)*r,Math.sin(b)*r,Math.cos(b)*Math.cos(a)*r];
  for(let i=0;i<n;i++)for(let j=0;j<k;j++){const a0=i/n*6.2832,a1=(i+1)/n*6.2832,b0=-1.5708+j/k*3.1416,b1=-1.5708+(j+1)/k*3.1416,uv=[0,0],q=(a,b)=>{const p=P(a,b);return[p,V3.nrm(p),uv]};
   vs.push(q(a0,b0),q(a1,b0),q(a1,b1),q(a0,b0),q(a1,b1),q(a0,b1))}put(m,vs,x,y,z,0,0,0,sc)}

 /* a body of revolution round z: prof is [[radius, z], ...]; flat squashes it in y; n sides (6 makes it faceted) */
 function lathe(prof,n,m,x,y,z,flat=1,a0=0){const vs=[];
  for(let i=0;i<n;i++){const a=a0+i/n*6.2832,b=a0+(i+1)/n*6.2832,P=(t,r,zz)=>[Math.sin(t)*r,Math.cos(t)*r*flat,zz];
   for(let j=0;j<prof.length-1;j++){const[r0,z0]=prof[j],[r1,z1]=prof[j+1],nm=(t)=>V3.nrm([Math.sin(t)*(z1-z0),Math.cos(t)*(z1-z0)/flat,-(r1-r0)]),sm=n<10;
    const na=sm?nm((a+b)/2):nm(a),nb=sm?na:nm(b);vs.push([P(a,r0,z0),na,[i/n,j/prof.length]],[P(b,r0,z0),nb,[(i+1)/n,j/prof.length]],[P(b,r1,z1),nb,[(i+1)/n,(j+1)/prof.length]],[P(a,r0,z0),na,[i/n,j/prof.length]],[P(b,r1,z1),nb,[(i+1)/n,(j+1)/prof.length]],[P(a,r1,z1),na,[i/n,(j+1)/prof.length]])}}
  put(m,vs,x,y,z)}
 /* a flat outline [[x,y],...] (convex, either winding) given thickness d in z */
 function prism(pts,d,m,x,y,z,rx,ry,rz){const vs=[],Z=d/2,c=pts.reduce((a,p)=>[a[0]+p[0]/pts.length,a[1]+p[1]/pts.length],[0,0]);
  pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];for(const s of[1,-1])vs.push([[c[0],c[1],s*Z],[0,0,s],[.5,.5]],[[p[0],p[1],s*Z],[0,0,s],[0,0]],[[q[0],q[1],s*Z],[0,0,s],[1,0]]);
   const e=V3.nrm([q[1]-p[1],p[0]-q[0],0]),o=V3.dot(e,[p[0]-c[0],p[1]-c[1],0])<0?e.map(v=>-v):e;quad(vs,[p[0],p[1],-Z],[q[0],q[1],-Z],[q[0],q[1],Z],[p[0],p[1],Z],o,[0,1],[1,1],[1,0],[0,0])});
  put(m,vs,x,y,z,rx,ry,rz)}
 return{rot,quad,put,group,box,plane,cyl,torus,ball,lathe,prism,start(){D={};FR=null},take(){const d=D;D={};return d}}}

function makeNostra({G,gl,P,Pspr,T}){
 /* --- pictures --- */
 const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
 const R=Math.random;
 const tex={
  grate:G.tex(cv(256,256,(c,w)=>{c.fillStyle='#22262d';c.fillRect(0,0,w,w);for(let i=0;i<900;i++){const v=30+R()*14|0;c.fillStyle=`rgba(${v},${v+3},${v+8},.5)`;c.fillRect(R()*w,R()*w,2,2)}
   c.strokeStyle='#3a414c';c.lineWidth=6;for(let i=0;i<=8;i++){c.beginPath();c.moveTo(i*32,0);c.lineTo(i*32,w);c.stroke();c.beginPath();c.moveTo(0,i*32);c.lineTo(w,i*32);c.stroke()}
   c.strokeStyle='#14171c';c.lineWidth=2;for(let i=0;i<=8;i++){c.beginPath();c.moveTo(i*32+3,0);c.lineTo(i*32+3,w);c.stroke()}c.fillStyle='#c9a24a';c.fillRect(0,0,w,3)}),{rep:true,mip:true}),
  panel:G.tex(cv(256,256,(c,w)=>{c.fillStyle='#c4c8d0';c.fillRect(0,0,w,w);for(let i=0;i<1400;i++){const v=180+R()*40|0;c.fillStyle=`rgba(${v},${v+2},${v+6},.35)`;c.fillRect(R()*w,R()*w,3,1)}
   c.fillStyle='#7e848f';c.fillRect(0,0,w,3);c.fillRect(0,0,3,w);c.fillRect(0,126,w,2);c.fillStyle='#e2e5ea';c.fillRect(0,3,w,2);c.fillRect(0,128,w,2);
   c.fillStyle='#8a909a';for(const y of[12,116,140,244])for(let x=12;x<w;x+=58){c.beginPath();c.arc(x,y,2.4,0,7);c.fill()}
   c.fillStyle='#a9aeb8';c.fillRect(70,30,116,70);c.fillStyle='#bfc3cb';c.fillRect(74,34,108,62)}),{rep:true,mip:true}),
  wood:G.tex(cv(128,128,(c,w)=>{c.fillStyle='#b48a64';c.fillRect(0,0,w,w);for(let i=0;i<40;i++){c.strokeStyle=`rgba(90,58,34,${.15+R()*.3})`;c.lineWidth=1+R()*2;c.beginPath();const y=R()*w;c.moveTo(0,y);c.bezierCurveTo(40,y+R()*8-4,90,y+R()*8-4,w,y);c.stroke()}}),{rep:true}),
  cloth:G.tex(cv(64,64,(c,w)=>{c.fillStyle='#a8a8a8';c.fillRect(0,0,w,w);for(let y=0;y<w;y+=2)for(let x=0;x<w;x+=2){const v=150+R()*50|0;c.fillStyle=`rgb(${v},${v},${v})`;c.fillRect(x,y,1,1)}}),{rep:true}),
  stars:G.tex(cv(512,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#0a0614');g.addColorStop(.5,'#1a0c2a');g.addColorStop(1,'#06101c');c.fillStyle=g;c.fillRect(0,0,w,h);
   for(let i=0;i<70;i++){c.fillStyle=`rgba(${180+R()*75|0},${150+R()*60|0},255,${.15+R()*.25})`;c.beginPath();c.arc(R()*w,R()*h,8+R()*40,0,7);c.fill()}
   for(let i=0;i<500;i++){c.fillStyle=`rgba(255,255,255,${R()})`;c.fillRect(R()*w,R()*h,1.5,1.5)}})),
  screen:G.tex(cv(256,128,(c,w,h)=>{c.fillStyle='#08202e';c.fillRect(0,0,w,h);c.strokeStyle='#2a8ac8';c.lineWidth=2;c.strokeRect(6,6,w-12,h-12);
   c.fillStyle='#4fc8ff';for(let i=0;i<7;i++)c.fillRect(16,18+i*9,30+R()*70,3);c.strokeStyle='#8fe8ff';c.beginPath();for(let x=0;x<100;x++)c.lineTo(140+x,70+Math.sin(x*.18)*16+R()*5);c.stroke();
   c.strokeStyle='#ffc06a';c.beginPath();c.arc(190,40,16,0,5);c.stroke();c.fillStyle='#ffc06a';c.fillRect(16,100,90,6)})),
  pool:G.tex(cv(64,64,(c,w)=>{c.fillStyle='#000';c.fillRect(0,0,w,w);const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.4,'#8a8a8a');g.addColorStop(1,'#000');c.fillStyle=g;c.fillRect(0,0,w,w)}))};
 const sign=(s,col,bg,font,w=256,h=64)=>G.tex(cv(w,h,(c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=col;c.font=font;c.textAlign='center';c.textBaseline='middle';c.fillText(s,W/2,H/2+2)}));

 /* --- materials: [texture, tint, glow, shine, alpha] --- */
 const hex=n=>[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255],lift=(c,k)=>c.map(v=>Math.min(1,v*k));
 const MAT={
  grate:[tex.grate,[1,1,1.04]],hull:[tex.panel,lift(hex(0x353a44),1.7)],dark:[tex.panel,lift(hex(0x1e2228),1.6)],panel:[tex.panel,lift(hex(0x444a55),1.75)],
  gold:[T.white,[.86,.66,.3],[.10,.07,.02],.6],steel:[T.steel,[.62,.66,.72],null,.45],black:[T.white,[.09,.09,.11]],
  amber:[T.white,[0,0,0],[1.25,.82,.44]],blue:[T.white,[0,0,0],[.36,.72,.98]],screen:[tex.screen,[0,0,0],[.95,.95,.95]],view:[tex.stars,[0,0,0],[1,1,1]],
  cloth:[tex.cloth,lift(hex(0x3a2a24),1.5)],wood:[tex.wood,[.42,.35,.31]],white:[tex.cloth,[.95,.9,.82]],curtain:[tex.cloth,lift(hex(0x4a2a2a),1.4)],
  leather:[T.white,lift(hex(0x2a1e18),1.6)],leather2:[T.white,lift(hex(0x3a1e18),1.6)],pipe:[tex.panel,lift(hex(0x3a3f48),1.7)],tool:[T.steel,[.6,.64,.68],null,.6],
  glass:[T.white,[.44,.66,.78],[.04,.07,.09],.5,.2]};
 const key=n=>{const k='c'+n;if(!MAT[k])MAT[k]=[tex.panel,lift(hex(n),1.6)];return k};

 const SH=makeShapes(),{rot,quad,put,box,plane,cyl,torus,ball}=SH;let D;

 /* --- the three decks --- */
 const DECKS=[],H=NOSTRA.H,PI=Math.PI;
 for(let d=0;d<3;d++){
  SH.start();const glows=[],pools=[],extra={};
  const[x0,x1,z0,z1]=NOSTRA.BOUNDS[d],W=x1-x0+.4,L=z1-z0+.4,cx=(x0+x1)/2,cz=(z0+z1)/2;
  /* floor, ceiling, walls with ribs, gold strips, the hull curving in overhead, portholes, lights */
  {const vs=[];quad(vs,[-W/2,0,L/2],[W/2,0,L/2],[W/2,0,-L/2],[-W/2,0,-L/2],[0,1,0],[0,L/1.9],[W/1.9,L/1.9],[W/1.9,0],[0,0]);put('grate',vs,cx,0,cz)}
  box(W,.1,L,'dark',cx,H,cz);
  for(const s of[-1,1]){const xw=s<0?x0-.2:x1+.2;
   box(.2,H,L,'hull',xw,H/2,cz);box(.6,.2,L,'panel',xw-s*.35,H-.25,cz,0,0,s*.6);
   box(.04,.05,L,'gold',xw-s*.11,.9,cz);box(.04,.05,L,'gold',xw-s*.11,2.2,cz);box(.05,.06,L-.4,'amber',xw-s*.45,.04,cz);
   for(let z=z0+.8;z<z1-.4;z+=1.6){box(.16,H,.14,'panel',xw-s*.1,H/2,z);box(.1,.06,.2,'gold',xw-s*.17,1.55,z)}
   for(let z=z0+1.6;z<z1-1.2;z+=3.2){plane(.8,.5,'view',xw-s*.11,1.65,z,0,-s*PI/2,0);torus(.42,.05,6,20,'gold',xw-s*.12,1.65,z,0,PI/2,0,[1,.65,1])}}
  box(W,H,.2,'hull',cx,H/2,z1+.2);box(W,H,.2,'hull',cx,H/2,z0-.2);
  for(let z=z0+1.5;z<z1;z+=3){box(1.6,.05,.5,'amber',cx,H-.07,z);pools.push([cx,z,2.6,[.34,.26,.16]]);glows.push([cx,H-.12,z,.55,1,.85,.6,.35])}
  /* the lift: a glass tube on a glowing pad, starboard */
  const lx=d===2?2.6:3.0;
  cyl(.75,.75,.06,24,'blue',lx,.03,0);torus(.8,.05,6,24,'gold',lx,.1,0,PI/2);torus(.8,.05,6,24,'gold',lx,H-.1,0,PI/2);
  glows.push([lx,.12,0,.9,.4,.85,1,.3]);pools.push([lx,0,2.2,[.05,.16,.24]]);extra.glass=[lx];
  const dk='sign'+d;MAT[dk]=[sign(`DECK ${d+1} · ${NOSTRA.NAMES[d].toUpperCase()}`,'#8fe8ff','#081018','bold 26px Arial'),[0,0,0],[1,1,1]];plane(1.4,.35,dk,lx-.9,2.4,-.9,0,-PI/4,0);
  if(d===0){ /* ---- cargo bay and engine room ---- */
   box(2.6,2.6,.12,'panel',0,1.3,z1+.1);for(let i=0;i<6;i++)box(.32,.08,.14,i%2?'dark':'gold',-1+i*.4,2.55,z1+.05,0,0,.6);box(2.8,.06,.2,'amber',0,2.75,z1);
   for(const[x,y,z,w,h,dd,c]of[[-2.5,.5,4.4,1,1,1,0x4a3a2a],[-2.5,1.5,4.4,1,1,1,0x3a4a5a],[-2.4,.5,5.6,1.2,1,1.2,0x5a4a2a],[-2,.6,6.8,1.6,1.2,1,0x2a3a2a],[2.4,.7,5,1.4,1.4,1.4,0x2e3440],[2.5,.45,6.8,1.2,.9,1.4,0x4a3a2a]]){
    box(w,h,dd,key(c),x,y,z);box(w+.02,.06,dd+.02,'gold',x,y+h/2-.1,z)}
   cyl(.42,.42,2.6,20,'blue',0,1.4,-6.1);for(let i=0;i<4;i++)torus(.75,.06,6,28,'gold',0,.3+i*.78,-6.1,PI/2);
   for(let i=0;i<6;i++){const a=i/6*PI*2;box(.08,2.9,.08,'panel',Math.cos(a)*.8,1.45,-6.1+Math.sin(a)*.8)}
   glows.push([0,1.4,-6.1,1.0,.45,.85,1,.3]);pools.push([0,-5.6,4.5,[.06,.2,.3]]);extra.core=1;
   for(const s of[-1,1])cyl(.12,.12,9,10,'pipe',s*1.2,2.75,-1.6,PI/2);
   box(1.2,.9,2.4,'wood',-2.8,.45,-.9);box(1.25,.06,2.45,'gold',-2.8,.92,-.9);box(.05,1.2,2.2,'panel',-3.35,1.6,-.9);
   for(let i=0;i<5;i++)box(.05,.45,.06,'tool',-3.3,1.6,-1.8+i*.45);plane(.9,.55,'screen',-2.3,1.5,-2.25);
   {const Rk=rot(0,-PI/2,PI/2-.1),o=[Rk[1]*-.6+Rk[2]*.03,Rk[4]*-.6+Rk[5]*.03,Rk[7]*-.6+Rk[8]*.03]; /* a weapon rack on the starboard wall: three rifles, stocks down */
    for(let i=0;i<3;i++){const z=-3.2-i*.7;box(.06,.9,.1,'black',3.3,1.5,z,0,-PI/2,PI/2-.1);box(.03,.4,.03,'black',3.3+o[0],1.5+o[1],z+o[2],0,-PI/2,PI/2-.1)}}
  }else if(d===1){ /* ---- crew quarters and the mess ---- */
   for(let i=0;i<2;i++)for(let j=0;j<2;j++){const z=-6.2+i*3.6,y=.45+j*1.25;
    box(1.1,.25,2.4,'panel',-2.8,y,z);box(1,.14,2.2,'cloth',-2.8,y+.18,z);box(.9,.1,.4,'white',-2.8,y+.3,z-.85);box(.04,.9,2.3,'curtain',-2.25,y+.65,z);box(.1,.06,.1,'amber',-3.2,y+.75,z-.9);glows.push([-3.15,y+.75,z-.9,.14,1,.8,.5,.5])}
   box(1.6,.08,2.8,'wood',0,.78,4.3);box(.2,.74,.2,'panel',0,.37,4.3);box(1.65,.03,2.85,'gold',0,.8,4.3);
   for(const s of[-1,1]){box(.45,.45,2.6,'cloth',s*1.3,.23,4.3);box(.5,.06,2.65,'panel',s*1.3,.47,4.3)}
   for(const[x,z]of[[-.4,3.6],[.4,4.9],[0,4.2]])cyl(.06,.05,.12,10,'white',x,.88,z);
   box(1.1,.95,4.4,'panel',2.85,.48,-5.6);box(1.15,.06,4.45,'tool',2.85,.97,-5.6);box(.5,.9,4.2,'dark',3.1,2.2,-5.6);
   plane(.6,.35,'screen',2.33,1.5,-4.2,0,-PI/2,0);for(let i=0;i<3;i++)cyl(.14,.14,.04,16,'black',2.75,1,-6.8+i*.5);
   box(1.8,.45,.7,'cloth',-2.5,.23,7.5);box(.7,.45,1.6,'cloth',-3,.23,6.6);box(1,.35,.8,'wood',-1.6,.18,6.4);box(1,.04,.8,'gold',-1.6,.37,6.4);
   for(let i=0;i<3;i++){box(.5,2.2,.6,'panel',3.1,1.1,2+i*.65);box(.02,.3,.04,'gold',2.84,1.2,1.8+i*.65)}
  }else{ /* ---- the bridge ---- */
   plane(6,2,'view',0,1.75,z0-.08);box(6.2,.12,.2,'gold',0,.72,z0-.02);box(6.2,.12,.2,'gold',0,2.78,z0-.02);for(const x of[-2,0,2])box(.12,2.1,.18,'panel',x,1.75,z0-.02);
   box(.7,.5,.7,'leather',0,.45,-5.3);box(.7,.9,.14,'leather',0,1.05,-4.95);box(.75,.05,.75,'gold',0,.7,-5.3);
   box(1.9,.9,.6,'panel',0,.45,-6.45);plane(1.6,.45,'screen',0,1,-6.12,-.5);
   for(const s of[-1,1]){box(.08,.6,.08,'tool',s*.35,.95,-5.9);ball(.06,'blue',s*.35,1.27,-5.9);glows.push([s*.35,1.27,-5.9,.12,.5,.9,1,.6])}
   for(const s of[-1,1]){box(1,.9,4,'panel',s*2.5,.45,-4.6);for(let i=0;i<3;i++){const vs=[];quad(vs,[-.45,-.2,0],[.45,-.2,0],[.45,.2,0],[-.45,.2,0],[0,0,1],[0,1],[1,1],[1,0],[0,0]);
     const a=-s*PI/2,b=-.5,M=rot(0,a,0),N=rot(b,0,0);put('screen',vs.map(([p,n,u])=>{const q=[p[0],N[3]*p[0]+N[4]*p[1]+N[5]*p[2],N[6]*p[0]+N[7]*p[1]+N[8]*p[2]];return[[M[0]*q[0]+M[1]*q[1]+M[2]*q[2],q[1],M[6]*q[0]+M[7]*q[1]+M[8]*q[2]],n,u]}),s*2,1.05,-6+i*1.3)}
    box(.4,.5,.4,'leather',s*1.6,.25,-4.6)}
   box(2,.8,2,'panel',0,.4,.1);torus(.95,.06,6,32,'gold',0,.82,.1,PI/2);pools.push([0,.1,2.6,[.08,.26,.36]]);extra.holo=[0,1.35,.1];
   box(.8,.5,.8,'leather2',0,.45,5.2);box(.8,1.2,.14,'leather2',0,1.2,5.6);box(.85,.05,.85,'gold',0,.72,5.2);
   MAT.name=[sign('NV1 · NOSTRA','#d8a840','#0c0d10','900 64px Arial Black, Arial',512,96),[0,0,0],[1,1,1]];plane(2.4,.45,'name',0,2.6,z1+.08,0,PI,0)}
  D=SH.take();const parts=[];for(const m in D)parts.push([m,G.mesh(D[m])]);
  if(extra.glass){cyl(.8,.8,H,24,'glass',extra.glass[0],H/2,0,0,0,0,true)}const glass=G.mesh(SH.take().glass);
  /* pools of light on the floor, one mesh per colour */
  for(const[x,z,r,c]of pools){const vs=[];quad(vs,[-r,0,r],[r,0,r],[r,0,-r],[-r,0,-r],[0,1,0],[0,1],[1,1],[1,0],[0,0]);put(c.join(),vs,x,.006,z)}D=SH.take();const pool=Object.keys(D).map(k=>[k.split(',').map(Number),G.mesh(D[k])]);
  DECKS.push({parts,glass,pool,pools,glows,extra})}
 /* the galaxy over the holo-table: three arms of points */
 const GAL=Array.from({length:420},(_,i)=>{const arm=i%3,r=R()*.8,a=r*5+arm*2.1+(R()-.5)*.5;return[Math.cos(a)*r,(R()-.5)*.06,Math.sin(a)*r]});

 const M=M4.trs(.5,TABLE_Y,2,Math.PI),NO=[0,0,0];
 const use=m=>{const[t,tint,glow,env,alpha]=MAT[m];P.set({uTex:t,uTint:tint,uGlow:glow||NO,uEnv:env||0,uAlpha:alpha==null?1:alpha})};
 return{
  /* the walls, floors and fittings of one deck */
  solid(d){const K=DECKS[d];P.set({uM:M,uMode:0,uCut:0,uHolo:0,uEdge:0,uSkin:0,uShadow:0,uFlat:[0,0,0,0]});for(const[m,g]of K.parts){use(m);g.draw()}P.set({uGlow:NO,uEnv:0,uTint:[1,1,1]})},
  /* light: pools on the floor, the lift's glass, glows on the lamps, the reactor's pulse, the turning galaxy */
  light(d,t,VP,right,up){const K=DECKS[d],pu=.85+.15*Math.sin(t*3);
   gl.enable(gl.BLEND);gl.depthMask(false);gl.blendFunc(gl.ONE,gl.ONE);P.set({uM:M,uTex:tex.pool,uTint:NO,uGlow:[1,1,1],uEnv:0,uAlpha:1});
   for(const[c,g]of K.pool){P.set({uGlow:K.extra.core&&c[2]>c[0]?c.map(v=>v*pu):c});g.draw()}
   gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);use('glass');K.glass.draw();
   const q=[],push=(p,s,r,g,b,a)=>{const v=(i,j,u,w)=>q.push(p[0]+right[0]*i*s+up[0]*j*s,p[1]+right[1]*i*s+up[1]*j*s,p[2]+right[2]*i*s+up[2]*j*s,u,w,r,g,b,a);v(-1,-1,0,1);v(1,-1,1,1);v(1,1,1,0);v(-1,-1,0,1);v(1,1,1,0);v(-1,1,0,0)};
   for(const[x,y,z,s,r,g,b,a]of K.glows)push(NOSTRA.at([x,y,z]),s*(K.extra.core&&s>1?pu:1),r,g,b,a);
   if(K.extra.holo){const[hx,hy,hz]=K.extra.holo,c=Math.cos(t*.25),n=Math.sin(t*.25);for(const[x,y,z]of GAL)push(NOSTRA.at([hx+x*c-z*n,hy+y,hz+x*n+z*c]),.022,.56,.91,1,.9);push(NOSTRA.at([hx,hy,hz]),.5,.4,.8,1,.35)}
   Pspr.use().set({uVP:VP,uTex:T.glow});gl.blendFunc(gl.SRC_ALPHA,gl.ONE);G.stream(q);
   P.use().set({uGlow:NO,uTint:[1,1,1],uAlpha:1,uEnv:0});gl.depthMask(true);gl.disable(gl.BLEND)}}}
