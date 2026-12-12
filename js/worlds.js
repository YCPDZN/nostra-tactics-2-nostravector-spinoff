'use strict';
/* WORLDS: the battlefields of the Wanderer's campaign after the Ross Sea. Each is built the same way as the Ross Sea
   (stage.js): a height and colour map in map units -1..1 for the briefing table, roads the armies march along, props
   standing on the field, and `env` for how it looks in battle (sky, light, fog, weather). Titles and cutscenes are
   staged on the field itself around `anchor` (metres). In every world the player's army starts north (+z) and the
   enemy south (-z). New London's buildings and its bridges are added here to the map stage.js already draws. */

/* a world from a height function and a colour function */
function makeWorld(W){
 const T={roads:W.roads||[],links:W.links,goal:W.goal,anchor:W.anchor||[0,0],env:W.env,scene:1,wet:W.wet,marks:W.marks||(()=>{}),props:W.props,
  make(){if(T.tex)return T.tex;
   const n1=Paint.fbm(128,W.seed||3,5),n2=Paint.fbm(128,(W.seed||3)+6,4),
    nz=(a,u,v)=>{u=((u%1)+1)%1*128;v=((v%1)+1)%1*128;const i=u|0,j=v|0,f=u-i,g=v-j,k=(p,q)=>a[(q&127)*128+(p&127)];return lerp(lerp(k(i,j),k(i+1,j),f),lerp(k(i,j+1),k(i+1,j+1),f),g)};
   const seg=(x,z,a,b)=>{const ux=b[0]-a[0],uz=b[1]-a[1],t=clamp(((x-a[0])*ux+(z-a[1])*uz)/(ux*ux+uz*uz));return Math.hypot(x-a[0]-ux*t,z-a[1]-uz*t)};
   const road=(x,z)=>{let d=9;for(const r of T.roads)for(let i=0;i<r.length-1;i++)d=Math.min(d,seg(x,z,r[i],r[i+1]));return d};
   const K={a:(u,v)=>nz(n1,u,v),b:(u,v)=>nz(n2,u,v),road,
    flat:(h,x,z,cx,cz,r,lv)=>lerp(h,lv,1-sstep(r*.7,r,Math.hypot(x-cx,z-cz)))};
   const H0=(x,z)=>W.height(x,z,K),ax=T.anchor[0]/150,az=T.anchor[1]/150,lv=H0(ax,az),H=(x,z)=>K.flat(H0(x,z),x,z,ax,az,.13,lv);T.h=H;T.road=road;
   const N=384,c=document.createElement('canvas');c.width=c.height=N;const X=c.getContext('2d'),im=X.createImageData(N,N),L=V3.nrm(W.light||[-.6,.65,-.5]);
   for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i+.5)/N*2-1,z=(j+.5)/N*2-1,e=.008,h=H(x,z),dx=(H(x+e,z)-h)/e,dz=(H(x,z+e)-h)/e,nn=V3.nrm([-dx,1,-dz]),
     lit=.55+.55*Math.max(0,V3.dot(nn,L)),steep=1-nn[1];let col=W.colour(x,z,h,steep,K);const r=road(x,z),rc=W.roadCol||[150,140,130];
     const mix=(q,k)=>{k=clamp(k);col=col.map((v,m)=>lerp(v,q[m],k))};mix(rc,(1-sstep(.012,.022,r))*.7);mix(rc.map(v=>v*.8),(1-sstep(.003,.006,Math.abs(r-.010)))*.4);
     const k=W.unlit&&W.unlit(x,z)?1:lit;im.data.set([col[0]*k,col[1]*k,col[2]*k,255],(j*N+i)*4)}
   X.putImageData(im,0,0);T.tex=c;return c}};
 return T}

/* building kit shared by the worlds: g = ground height, k = part kind */
const kit=(F,{box,block,tube})=>{const g=F.hAt;return{g,box,block,tube,
 lamp:(x,z,h=6.5)=>{const y=g(x,z);tube(x,z,y-.6,y+h,.12);box('iron',x,y+h,z,1.1,.28,.6);box('lit',x,y+h-.18,z,.8,.1,.4);F.lamps.push([x,y+h-.3,z]);block(x,z,.8,.8)},
 mast:(x,z,h)=>{const y=g(x,z);tube(x,z,y-.6,y+h,.2);for(let k=3;k<h;k+=3.5){box('iron',x,y+k,z,1.6,.08,.08);box('iron',x,y+k,z,.08,.08,1.6)}F.masts.push([x,y+h+.3,z]);block(x,z,1.2,1.2)},
 rock:(x,z,s,k='rock')=>{const y=g(x,z);box(k,x,y+s*.35,z,s*1.4,s,s*1.1);box(k,x+s*.3,y+s*.7,z-s*.2,s*.8,s*.6,s*.7);block(x,z,s*1.5,s*1.2)},
 crate:(x,z,k,r,n=1)=>{const y=g(x,z)-.2;for(let i=0;i<n;i++)box(k,x,y+1.3+i*2.62,z,r?2.5:6.2,2.6,r?6.2:2.5);block(x,z,r?2.8:6.6,r?6.6:2.8)},
 wall:(x,z,w,r,k,h=2.4)=>{const y=g(x,z);box(k,x,y+h/2-.3,z,r?.9:w,h,r?w:.9);block(x,z,r?1.1:w+.3,r?w+.3:1.1)},
 /* an Imperial dropship on its legs: hull, wings, engines and lit ports */
 dropship:(x,z,r=0)=>{const y=g(x,z),c=Math.cos(r),s=Math.sin(r),at=(a,b)=>[x+a*c+b*s,z-a*s+b*c];
  for(const[a,b]of[[-3,-5],[3,-5],[-3,5],[3,5]]){const[p,q]=at(a,b);tube(p,q,y-.4,y+2.4,.25)}
  const[hx,hz]=at(0,0);box('ti',hx,y+3.6,hz,r?13:6,2.6,r?6:13);box('dark',hx,y+5.1,hz,r?9:4.2,1.2,r?4.2:9);
  for(const q of[-1,1]){const[wx,wz]=at(q*6,1);box('ti',wx,y+3.4,wz,r?3:6.5,.4,r?6.5:3)}
  for(const q of[-1,1]){const[ex,ez]=at(q*2.2,-6.6);box('iron',ex,y+3.4,ez,1.4,1.4,1.4);box('lit',ex,y+3.4,ez+(r?0:-.72),r?.06:1,1,r?1:.06)}
  const[lx,lz]=at(0,6.6);box('lit',lx,y+4.4,lz,r?.06:3.2,.4,r?3.2:.06);block(hx,hz,r?14:7,r?7:14)},
 /* a dome made of stacked rings, which reads as round from the battlefield */
 dome:(x,z,R,k,lit)=>{const y=g(x,z)-.3;for(let i=0;i<6;i++){const a=i/6*Math.PI/2,w=R*2*Math.cos(a),h=R*Math.sin((i+1)/6*Math.PI/2)-R*Math.sin(a);box(k,x,y+R*Math.sin(a)+h/2,z,w,h+.05,w)}
  if(lit)for(let q=0;q<4;q++){const a=q*Math.PI/2;box('lit',x+Math.sin(a)*(R+.02),y+1.5,z+Math.cos(a)*(R+.02),q%2?.06:1.6,1,q%2?1.6:.06)}block(x,z,R*2,R*2)},
 tower:(x,z,w,h,k,cap='gold')=>{const y=g(x,z)-.3;box(k,x,y+h/2,z,w,h,w);box(cap,x,y+h+.5,z,w*1.15,1,w*1.15);box(cap,x,y+h+1.6,z,w*.6,1.4,w*.6);box('lit',x,y+h*.7,z+w/2+.02,w*.4,w*.5,.06);block(x,z,w+.4,w+.4)},
 spire:(x,z,s,k='ice')=>{const y=g(x,z)-.5;box(k,x,y+s,z,s*.5,s*2,s*.5);box(k,x,y+s*2.4,z,s*.3,s*1.2,s*.3);box(k,x+s*.3,y+s*.6,z+s*.2,s*.3,s*1.2,s*.3);block(x,z,s*.7,s*.7)}}};

/* ---------- Chapter 2: New London. stage.js draws its map; the battle adds the buildings, the bridges and the way out ---------- */
{const L=LONDON,make0=L.make;
 L.make=function(){const c=make0.call(L),h0=L.h;
  /* the bridges are part of the road: dry, and level with the streets */
  L.h=(x,z)=>Math.abs(z-L.river(x))<.10&&L.bridges.some(b=>Math.abs(x-b)<.032)?.012:h0(x,z);
  L.fh=(x,z)=>{const h=L.h(x,z);return h>.02?.012:h};return c};
 L.wet=(x,z)=>Math.abs(z-L.river(x))<.10&&!L.bridges.some(b=>Math.abs(x-b)<.032);
 L.goal=[30,-106.5];   /* the transport waiting on the south bank */
 L.anchor=[-13.5,-6];
 L.env={room:2,fog:[.045,.036,.040],fogR:[28,150],moon:[-.3,.75,.55],lc:[.78,.72,.74],spark:.3,LC:[1.1,.92,.75,.16,.26,.48,.30,.25,.22],amb:[.24,.23,.27],sea:false,
  part:[.85,.88,.95,.45],tints:{stone:[.92,.80,.60],dark:[.30,.30,.34],ti:[.62,.70,.84]}};
 L.props=function(F,K){const{box,block,tube}=K,k=kit(F,K),g=F.hAt,cell=.075,SC=F.SC;
  /* a building on every city block, as tall as the block on the map */
  for(let i=-14;i<14;i++)for(let j=-14;j<14;j++){const x0=i*cell,z0=j*cell,cx=x0+cell*.56,cz=z0+cell*.56,h=L.h(cx,cz);if(h<.03||Math.abs(cx)>.9||Math.abs(cz)>.9)continue;
   const W=cell*.84*SC,X=cx*SC,Z=cz*SC,y=.9,top=h*40+1+2.5+((i*7+j*13)&3),H=top-y;box((i+j)%3?'stone':'dark',X,y+H/2,Z,W,H,W);box('dark',X,top+.3,Z,W*.9,.6,W*.9);
   for(let f=3;f<H-1;f+=3.2)for(const q of[-1,1])if(((i*3+j*5+f)|0)%3)box('lit',X+q*(W/2+.02),y+f,Z,.06,1.1,W*.5);block(X,Z,W+.4,W+.4)}
  /* the Palace of Westminster and its clock tower */
  const py=g(30,-49.5)-.5;box('stone',30,py+9,-49.5,92,18,11);for(let x=-14;x<=74;x+=4)box('stone',x,py+10,-43.9,.7,20,.8);box('dark',30,py+18.6,-49.5,90,1.2,10);
  for(let x=-12;x<=72;x+=4)for(const y of[4,9,14])if((x+y)%3)box('lit',x+2,py+y,-43.95,1,2.2,.06);block(30,-49.5,94,13);
  const cy=g(-12,-49.5)-.5;box('stone',-12,cy+18,-49.5,7,36,7);box('stone',-12,cy+38,-49.5,8.4,4,8.4);box('dark',-12,cy+42,-49.5,6,4,6);box('dark',-12,cy+46,-49.5,3,4,3);
  box('lit',-12,cy+38,-45.7,5.6,3.4,.08);F.lamps.push([-12,cy+38,-44]);block(-12,-49.5,8,8);
  /* the bridges over the Thames: a deck, parapets and lamps */
  for(const b of L.bridges){const X=b*SC,Z=L.river(b)*SC;box('stone',X,1.1,Z,9,1.2,34);for(const q of[-1,1])box('stone',X+q*4.3,2.2,Z,.6,1.1,34);for(const s of[-12,0,12]){k.lamp(X+4.1,Z+s,4.5)}}
  /* Terra Imperia's barricades on the north end of each bridge, and the lamps of the square */
  for(const b of L.bridges){const X=b*SC,Z=L.river(b)*SC+22;k.wall(X-4,Z,4,0,'ti');k.wall(X+4,Z,4,0,'ti')}
  for(const[x,z]of[[-30,-24],[-30,12],[6,-24],[6,12],[-12,-24],[-12,12],[18,30],[-48,50]])k.lamp(x,z);
  /* the transport on the south bank: hull, ramp and running lights */
  const tx=30,tz=-118,ty=g(tx,tz);box('dark',tx,ty+2.6,tz,9,4,20);box('fed',tx,ty+4.9,tz,6,1.2,14);box('iron',tx,ty+.6,tz+11.5,5,.3,4);box('lit',tx,ty+3.4,tz+10.03,6,.5,.06);
  for(const q of[-1,1])box('lit',tx+q*4.55,ty+2.6,tz,.06,.5,14);F.masts.push([tx,ty+6,tz]);block(tx,tz-1,10,18)};
 L.marks0=L.marks;L.marks=put=>{L.marks0(put)}}

/* ---------- Chapter 3: the summit of Olympus Mons, Mars ---------- */
const MARS=makeWorld({seed:21,anchor:[0,104],goal:null,
 roads:[[[0,.88],[0,.56],[-.22,.30],[-.26,0],[-.12,-.36],[0,-.70]],[[0,.56],[.30,.26],[.36,-.10],[.20,-.42],[0,-.70]],[[-.26,0],[-.64,-.20]],[[.36,-.10],[.72,.08]],[[0,-.70],[0,-.90]]],
 height(x,z,K){const a=K.a(x*.5+.5,z*.5+.5),b=K.b(x*.6,z*.6),rg=1-Math.abs(2*K.a(x*.8+.1,z*.8+.4)-1);
  let h=.05+.07*(a-.45)+.03*(b-.5);
  h+=sstep(.58,1.02,Math.abs(x)+.08*(a-.5))*(.10+.40*rg*rg);           /* the caldera rim, east and west */
  h+=sstep(.20,.62,z)*.09;                                                /* the summit plateau, north */
  h-=sstep(-.70,-1.0,z)*.03;
  for(const[cx,cz,r]of[[-.42,.42,.12],[.48,-.52,.10],[.10,-.22,.07]]){const q=Math.hypot(x-cx,z-cz)/r;if(q<1.3)h+=-.05*(1-Math.min(1,q*q))+.03*Math.exp(-(((q-1)/.18)**2))}
  const r=K.road(x,z);h=lerp(h,h*.6+.03,(1-sstep(.02,.05,r))*.5);
  h=K.flat(h,x,z,0,.72,.14,.125);h=K.flat(h,x,z,0,-.76,.16,.03);return h},
 colour(x,z,h,steep,K){const b=K.b(x*2.3,z*2.3);let c=[176,94,58];const m=(q,k)=>{k=clamp(k);c=c.map((v,i)=>lerp(v,q[i],k))};
  m([214,150,102],(b-.5)*1.4);m([92,52,40],sstep(.12,.40,steep));m([120,64,48],sstep(.18,.35,h)*.6);return c},
 roadCol:[150,104,80],
 marks(put){put(0,.80,.06,.04,.05,[.62,.42,.30]);put(.17,.74,.06,.02,.035,[.32,.34,.40],.01);put(-.13,-.74,.07,.03,.04,[.30,.42,.62]);put(.17,-.77,.07,.03,.04,[.30,.42,.62]);put(0,-.62,.012,.12,.012,[.7,.3,.25])},
 props(F,Kt){const k=kit(F,Kt),{box,block}=k,g=F.hAt;
  /* Khazglar's hut and workshop at the summit */
  const hy=g(0,122)-.3;box('stone',0,hy+2,122,12,4.4,8);box('dark',0,hy+4.6,122,13,.8,9);box('rock',4.5,hy+5.6,124,1.2,2.4,1.2);box('lit',-2.5,hy+2.4,117.97,1.6,1.2,.06);box('lit',2.5,hy+2.4,117.97,1.6,1.2,.06);box('dark',0,hy+1.5,117.95,1.6,3,.06);
  F.lamps.push([0,hy+3.6,116]);block(0,122,13,9);
  for(const[x,z]of[[-9,117],[-10,122],[9,119]])k.crate(x,z,'iron',1);k.lamp(-6,112);k.lamp(6,112);
  /* the Wanderer's ship on the plateau */
  const sy=g(26,110);box('dark',26,sy+2.6,110,7,3,16);box('iron',26,sy+4.2,106,4,1.4,6);for(const q of[-1,1])box('dark',26+q*6,sy+2.4,112,5,.4,5);box('lit',26,sy+2.8,101.9,4,.4,.06);block(26,110,9,17);
  /* Terra Imperia's landing zone, south */
  k.dropship(-20,-110,0);k.dropship(26,-116,0);k.dropship(-48,-90,Math.PI/2);k.mast(4,-96,16);
  for(const[x,z,r]of[[-6,-96,0],[12,-100,1],[-30,-80,0],[34,-90,1]])k.crate(x,z,'ti',r);
  for(const[x,z]of[[-12,-84],[14,-84]])k.lamp(x,z);
  /* boulders across the plain */
  let r=7;const rr=()=>((r=(r*9301+49297)%233280)/233280);for(let i=0;i<34;i++){const x=(rr()*2-1)*120,z=(rr()*2-1)*120;if(Math.abs(x)<14&&z>90)continue;if(F.TR.road(x/150,z/150)<.05)continue;k.rock(x,z,1+rr()*2.4)}},
 env:{room:3,sky0:[.62,.38,.24],sky1:[.20,.11,.09],stars:.3,haze:.6,body:[1.2,.36,.03,.8],bodyC:[1,.92,.8],groundSky:[.36,.20,.13],
  fog:[.46,.28,.18],fogR:[45,175],moon:[.4,.55,.3],lc:[1.0,.80,.62],spark:0,LC:[1.25,1.0,.82,.25,.15,.12,.12,.08,.07],amb:[.36,.26,.22],sea:false,
  part:[.85,.55,.36,.42],tints:{snow:[.85,.55,.40],rock:[.62,.36,.26],stone:[.72,.52,.42],dark:[.28,.22,.22]}}});

/* ---------- Chapter 4: Terra Imperia's cathedral on the Moon ---------- */
const LUNA=makeWorld({seed:33,anchor:[0,-66],
 roads:[[[0,.88],[0,.40],[-.16,.06],[0,-.30],[0,-.60]],[[0,.40],[.34,.16],[.40,-.20],[0,-.60]],[[-.16,.06],[-.62,0]],[[.40,-.20],[.70,-.36]]],
 height(x,z,K){const a=K.a(x*.5+.5,z*.5+.5),b=K.b(x*.7,z*.7);let h=.05+.05*(a-.45)+.02*(b-.5);
  for(const[cx,cz,r,d]of[[-.50,.42,.16,.09],[.52,.48,.12,.07],[-.58,-.40,.20,.10],[.62,-.08,.10,.06],[.22,.70,.08,.05],[-.24,-.62,.09,.05],[.70,-.70,.14,.07],[-.80,.10,.10,.06],[.34,-.48,.07,.04]]){
   const q=Math.hypot(x-cx,z-cz)/r;if(q<1.6)h+=-d*(1-Math.min(1,q*q))+d*.55*Math.exp(-(((q-1)/.2)**2))}
  h+=sstep(.70,1.0,Math.max(Math.abs(x),Math.abs(z)))*.10*(.5+a);
  h=K.flat(h,x,z,0,-.66,.26,.05);h=K.flat(h,x,z,0,.72,.14,.05);return h},
 colour(x,z,h,steep,K){const b=K.b(x*2.1,z*2.1),a=K.a(x*.9+.3,z*.9);let c=[150,150,154];const m=(q,k)=>{k=clamp(k);c=c.map((v,i)=>lerp(v,q[i],k))};
  m([96,98,106],sstep(.45,.62,a));m([200,200,204],(b-.55)*1.6);m([70,72,78],sstep(.15,.4,steep));return c},
 roadCol:[176,178,184],light:[-.5,.6,.4],
 marks(put){put(0,-.80,.16,.10,.10,[.80,.80,.84]);put(0,-.80,.02,.24,.02,[.9,.75,.45]);put(0,.72,.10,.008,.10,[.5,.52,.6]);put(-.18,-.70,.05,.05,.05,[.62,.66,.74]);put(.18,-.70,.05,.05,.05,[.62,.66,.74])},
 props(F,Kt){const k=kit(F,Kt),{box,block,tube}=k,g=F.hAt;
  /* the cathedral of the Pontifex: a nave, two domes, the spire, and gold along the roofline */
  const cy=g(0,-120)-.4;box('stone',0,cy+7,-120,22,14,30);box('gold',0,cy+14.4,-120,23,.8,31);for(let z=-132;z<=-108;z+=4)for(const q of[-1,1])box('lit',q*11.03,cy+8,z,.06,4,1.4);
  box('stone',0,cy+18,-134,7,36,7);box('gold',0,cy+37,-134,3,4,3);box('gold',0,cy+40.5,-134,1,3,1);F.lamps.push([0,cy+36,-130]);F.masts.push([0,cy+42.5,-134]);block(0,-121,24,34);
  k.dome(-26,-112,8,'stone',1);k.dome(26,-112,8,'stone',1);box('gold',0,cy+4,-104.9,7,8,.2);box('lit',0,cy+3.2,-104.75,2.2,4.6,.08);F.lamps.push([0,cy+4,-102]);
  /* the plaza before it: pillars, braziers, banners in Terra Imperia's colours */
  for(const x of[-16,-8,8,16])for(const z of[-96,-80]){const y=g(x,z);box('stone',x,y+3,z,1.4,6,1.4);box('gold',x,y+6.3,z,1.8,.6,1.8)}
  for(const[x,z]of[[-12,-70],[12,-70],[-12,-90],[12,-90]])k.lamp(x,z,4.5);
  for(const[x,z,r]of[[-36,-84,0],[36,-84,0],[-44,-60,1],[44,-60,1]])k.crate(x,z,'ti',r);
  /* the landing pad, north, where the Wanderer came down */
  const py=g(0,108);box('iron',0,py+.15,108,26,.3,26);for(const a of[-1,1])for(const b of[-1,1])box('lit',a*12.6,py+.36,108+b*12.6,.6,.12,.6);
  box('dark',8,py+2.4,112,6,2.6,13);box('iron',8,py+3.9,108,3.4,1.2,5);box('lit',8,py+2.6,105.4,3.4,.4,.06);block(8,112,7,14);
  k.mast(-14,96,14);k.dropship(-60,-30,Math.PI/2);k.dropship(66,-46,Math.PI/2);
  let r=13;const rr=()=>((r=(r*9301+49297)%233280)/233280);for(let i=0;i<26;i++){const x=(rr()*2-1)*125,z=(rr()*2-1)*125;if(Math.abs(x)<30&&(z<-55||z>90))continue;if(F.TR.road(x/150,z/150)<.05)continue;k.rock(x,z,.8+rr()*2.2)}},
 env:{room:3,sky0:[.012,.014,.022],sky1:[0,0,.004],stars:1.7,haze:0,body:[-.9,.55,.09,.5],bodyC:[.35,.55,.95],groundSky:[.05,.05,.06],
  fog:[.006,.006,.012],fogR:[80,230],moon:[-.5,.6,.4],lc:[1.1,1.08,1.05],spark:.4,LC:[1.55,1.50,1.45,.08,.10,.16,.05,.05,.06],amb:[.17,.18,.22],sea:false,
  part:null,tints:{stone:[.86,.85,.88],rock:[.45,.45,.48],gold:[1.25,1.0,.5]}}});

/* ---------- Chapter 5: the Imperial forecourt at Karribassa, Janira Prime ---------- */
const JANIRA=makeWorld({seed:47,anchor:[0,-62],
 roads:[[[0,.88],[0,.50],[-.30,.22],[-.30,-.18],[-.15,-.44],[0,-.60]],[[0,.50],[.30,.22],[.30,-.18],[.15,-.44],[0,-.60]],[[-.30,.22],[-.70,.30]],[[.30,.22],[.70,.26]],[[0,-.60],[0,-.74]]],
 wet:(x,z)=>Math.abs(z+.18+.02*Math.sin(x*5))<.035&&Math.abs(Math.abs(x)-.30)>.045,
 height(x,z,K){const a=K.a(x*.5+.5,z*.5+.5),b=K.b(x*.6,z*.6);let h=.05+.08*(a-.45)+.03*(b-.5);
  h+=sstep(.62,1.0,Math.abs(x))*.14*(.4+a);h+=sstep(.70,1.0,z)*.06;
  if(Math.abs(z+.18+.02*Math.sin(x*5))<.05&&Math.abs(Math.abs(x)-.30)>.045)h=-.02;
  h=K.flat(h,x,z,0,-.46,.36,.055);h=K.flat(h,x,z,0,.66,.16,.07);return h},
 colour(x,z,h,steep,K){const b=K.b(x*2.4,z*2.4),a=K.a(x*1.3,z*1.3+.2);let c=[70,150,128];const m=(q,k)=>{k=clamp(k);c=c.map((v,i)=>lerp(v,q[i],k))};
  m([124,92,156],sstep(.55,.72,a)*.8);m([150,190,120],(b-.55)*1.4);m([84,74,92],sstep(.18,.40,steep));
  const pl=Math.max(Math.abs(x)/.34,Math.abs(z+.46)/.30);m([206,184,134],1-sstep(.92,1.0,pl));if(h<0)m([40,92,124],1);return c},
 roadCol:[196,170,120],
 marks(put){put(0,-.84,.30,.10,.08,[.86,.76,.52]);put(0,-.84,.06,.16,.06,[1,.85,.4],.06);put(-.26,-.84,.03,.20,.03,[.86,.76,.52]);put(.26,-.84,.03,.20,.03,[.86,.76,.52]);put(0,.70,.06,.04,.06,[.5,.62,.4]);
  for(const bx of[-.3,.3])put(bx,-.18,.06,.012,.10,[.8,.74,.6])},
 props(F,Kt){const k=kit(F,Kt),{box,block}=k,g=F.hAt;
  /* the palace of the Chompjaks across the south of the forecourt */
  const py=g(0,-126)-.4;box('stone',0,py+8,-126,74,16,14);box('gold',0,py+16.5,-126,76,1,15);for(let x=-34;x<=34;x+=4.25)box('stone',x,py+8,-118.6,1.1,16,1.1);
  for(let x=-32;x<=32;x+=4.25)for(const y of[5,11])box('lit',x+2.1,py+y,-118.95,1.4,2.6,.06);block(0,-126,76,16);
  k.dome(0,-130,9,'gold',0);k.tower(-39,-126,6,26,'stone');k.tower(39,-126,6,26,'stone');box('lit',0,py+5,-118.9,8,9,.08);F.lamps.push([0,py+5,-116]);
  /* the forecourt: columns, statues of the old Emperors, braziers */
  for(const x of[-44,-30,30,44])for(const z of[-100,-80,-60]){const y=g(x,z);box('stone',x,y+4,z,1.6,8,1.6);box('gold',x,y+8.3,z,2,.6,2)}
  for(const x of[-18,18]){const y=g(x,-104);box('stone',x,y+1,-104,3,2,3);box('gold',x,y+3.6,-104,1.4,3.2,1.2);box('gold',x,y+5.6,-104,1,.9,.9)}
  for(const[x,z]of[[-12,-50],[12,-50],[-12,-92],[12,-92],[-40,-40],[40,-40]])k.lamp(x,z,5);
  /* the bridges over the canal */
  for(const bx of[-.30,.30]){const X=bx*150,Z=-27;box('stone',X,1.5,Z,8,1,16);for(const q of[-1,1])box('gold',X+q*3.8,2.3,Z,.4,.8,16)}
  /* Terra Imperia's blockade in the forecourt, and Hak's banners at the refuge, north */
  k.dropship(-62,-96,Math.PI/2);k.dropship(62,-96,Math.PI/2);for(const[x,z,r]of[[-24,-38,0],[24,-38,0],[0,-30,0]])k.crate(x,z,'ti',r);
  for(const x of[-10,10]){const y=g(x,98);box('gold',x,y+5,98,.3,10,.3);box('fed',x+1.3,y+8,98,2.4,3.2,.1)}k.lamp(-6,92);k.lamp(6,92);
  let r=31;const rr=()=>((r=(r*9301+49297)%233280)/233280);for(let i=0;i<30;i++){const x=(rr()*2-1)*125,z=(rr()*2-1)*120+10;if(Math.abs(x)<56&&z<-20)continue;if(F.TR.road(x/150,z/150)<.05||F.TR.wet(x/150,z/150))continue;const y=g(x,z),hh=3+rr()*4;box('dark',x,y+hh/2,z,.5,hh,.5);box('stone',x,y+hh+.8,z,2.6+rr()*1.5,1.6,2.6);block(x,z,1,1)}},
 env:{room:3,sky0:[.62,.42,.55],sky1:[.10,.08,.22],stars:.6,haze:.4,body:[.6,.42,.16,.4],bodyC:[.62,.86,.72],groundSky:[.20,.16,.20],
  fog:[.36,.28,.36],fogR:[50,180],moon:[-.3,.5,-.6],lc:[1.0,.85,.95],spark:0,LC:[1.2,1.0,1.05,.2,.25,.35,.12,.1,.14],amb:[.32,.30,.36],sea:false,
  part:[.6,1,.75,.32],tints:{stone:[.95,.86,.64],gold:[1.3,1.0,.45],dark:[.28,.22,.30]}}});

/* ---------- Chapter 6: the citadel of Eris ---------- */
const ERIS=makeWorld({seed:59,anchor:[0,-58],
 roads:[[[0,.88],[0,.46],[-.26,.18],[-.22,-.20],[0,-.56]],[[0,.46],[.28,.20],[.24,-.20],[0,-.56]],[[-.26,.18],[-.66,.10]],[[.28,.20],[.66,.12]],[[0,-.56],[0,-.70]]],
 height(x,z,K){const a=K.a(x*.5+.5,z*.5+.5),b=K.b(x*.8,z*.8),rg=1-Math.abs(2*K.a(x*1.2+.2,z*1.2)-1);let h=.05+.06*(a-.45)+.03*(b-.5)+.05*rg*rg*sstep(.2,.6,Math.abs(x));
  h+=sstep(.66,1.0,Math.max(Math.abs(x),Math.abs(z)*1.1))*.14*(.4+a);
  h=K.flat(h,x,z,0,-.60,.30,.085);h=K.flat(h,x,z,0,.70,.14,.06);return h},
 colour(x,z,h,steep,K){const b=K.b(x*2.6,z*2.6);let c=[214,226,240];const m=(q,k)=>{k=clamp(k);c=c.map((v,i)=>lerp(v,q[i],k))};
  m([140,170,206],(.5-b)*1.4);m([96,120,160],sstep(.15,.40,steep));const pl=Math.max(Math.abs(x)/.30,Math.abs(z+.60)/.26);m([232,236,246],(1-sstep(.9,1,pl))*.8);return c},
 roadCol:[190,206,226],light:[.3,.55,-.5],
 marks(put){put(0,-.82,.40,.10,.06,[.84,.88,.98]);put(0,-.84,.07,.24,.07,[.80,.90,1.05]);put(-.22,-.80,.05,.18,.05,[.80,.90,1.05]);put(.22,-.80,.05,.18,.05,[.80,.90,1.05]);put(0,.70,.05,.03,.05,[.4,.5,.7])},
 props(F,Kt){const k=kit(F,Kt),{box,block}=k,g=F.hAt;
  /* the citadel: a curtain wall with its gate, the keep, and the Matriarch's towers */
  const cy=g(0,-122)-.4;box('stone',0,cy+10,-128,64,20,16);box('ice',0,cy+20.6,-128,66,1.2,17);for(let x=-28;x<=28;x+=7)box('lit',x,cy+12,-119.95,1.6,5,.06);block(0,-128,66,18);
  for(const q of[-1,1])box('stone',q*20,cy+4,-106,24,8,2);box('ice',0,cy+5,-106,10,10,1.2);block(-20,-106,24,3);block(20,-106,24,3);
  k.tower(-34,-112,7,30,'stone','ice');k.tower(34,-112,7,30,'stone','ice');k.tower(0,-138,9,40,'stone','ice');F.masts.push([0,cy+44,-138]);
  /* blue braziers along the approach */
  for(const[x,z]of[[-10,-46],[10,-46],[-10,-74],[10,-74],[-10,-96],[10,-96]])k.lamp(x,z,4);
  /* ice spires grown across the plain */
  let r=17;const rr=()=>((r=(r*9301+49297)%233280)/233280);for(let i=0;i<40;i++){const x=(rr()*2-1)*125,z=(rr()*2-1)*125;if(Math.abs(x)<50&&z<-40)continue;if(F.TR.road(x/150,z/150)<.05)continue;if(Math.abs(x)<16&&z>90)continue;k.spire(x,z,1.5+rr()*3)}
  /* Alexia's Imperial friends, and the Resistance landing north */
  k.dropship(-56,-80,Math.PI/2);k.dropship(56,-80,Math.PI/2);k.dropship(14,108,0);k.mast(-12,100,12)},
 env:{room:3,sky0:[.05,.07,.14],sky1:[0,.005,.02],stars:1.4,haze:.1,body:[.3,.45,.05,.3],bodyC:[.75,.78,.85],groundSky:[.10,.12,.18],
  fog:[.06,.08,.14],fogR:[40,170],moon:[.3,.55,-.5],lc:[.62,.74,1.0],spark:1,LC:[.85,.95,1.25,.20,.25,.40,.10,.12,.20],amb:[.26,.30,.42],sea:false,
  part:[.85,.92,1,.5],tints:{stone:[.80,.84,.94],ice:[.55,.70,.95]},tex:{ice:'noise',stone:'noise'}}});

/* ---------- Chapter 7: Hawthorne's command post in the Caloris Basin, Mercury ---------- */
const MERCURY=(()=>{
 const ROADS=[[[0,.88],[0,.44],[-.24,.14],[-.20,-.22],[0,-.58]],[[0,.44],[.26,.12],[.22,-.24],[0,-.58]],[[-.24,.14],[-.66,.02]],[[.26,.12],[.66,.20]],[[0,-.58],[0,-.72]]];
 const seg=(x,z,a,b)=>{const ux=b[0]-a[0],uz=b[1]-a[1],t=clamp(((x-a[0])*ux+(z-a[1])*uz)/(ux*ux+uz*uz));return Math.hypot(x-a[0]-ux*t,z-a[1]-uz*t)};
 const road=(x,z)=>{let d=9;for(const r of ROADS)for(let i=0;i<r.length-1;i++)d=Math.min(d,seg(x,z,r[i],r[i+1]));return d};
 /* two lava rifts: their distance from the centre line and their half-width. They narrow and close where a road
    crosses them, so the armies march over a natural rock bridge, and taper out at their ends */
 const rift=(x,z)=>{
  const d1=Math.abs(z-.24-.07*Math.sin(x*4.2)-.018*Math.sin(x*13+1.3)),
   w1=.020*(.75+.25*Math.sin(x*9.1+.4)+.12*Math.sin(x*23))*sstep(.98,.80,Math.abs(x));
  const d2=Math.abs(x+.48+.05*Math.sin(z*5)+.015*Math.sin(z*14+2)),
   w2=.017*(.75+.25*Math.sin(z*8.3+1))*sstep(.16,-.06,z)*sstep(-.92,-.70,z);
  const r=road(x,z),cl=sstep(.035,.075,r);
  return d1-w1<d2-w2?[d1,w1*cl]:[d2,w2*cl]};
 /* craters of the basin floor [x, z, radius, depth], kept off the roads, the command post and the landing */
 const CR=[[-.62,.52,.15,.075],[.58,.60,.10,.05],[-.70,-.44,.15,.07],[.66,-.32,.12,.06],[.44,-.74,.08,.04],
  [-.40,.64,.05,.025],[.82,.42,.07,.035],[-.86,-.06,.06,.03],[.38,.48,.045,.02],[-.46,-.08,.035,.015],[.50,-.06,.04,.018],[-.30,.86,.04,.02],[.74,.80,.05,.025]];
 const W=makeWorld({seed:71,anchor:[0,-62],roads:ROADS,
 wet:(x,z)=>{const[d,w]=rift(x,z);return w>.004&&d<w},
 height(x,z,K){const a=K.a(x*.5+.5,z*.5+.5),b=K.b(x*.7,z*.7),f=K.b(x*2.6+.3,z*2.6);
  /* the smooth volcanic plains of the Caloris floor */
  let h=.05+.045*(a-.45)+.018*(b-.5)+.006*(f-.5);
  /* lobate scarps: long, low cliffs where the crust shrank, gentle on one side and steep on the other */
  for(const[ox,oz,ang,len,ht]of[[-.55,.30,.5,.30,.030],[.60,.05,-.35,.28,.026],[-.30,-.55,2.0,.22,.022],[.72,-.55,1.2,.20,.024]]){
   const c=Math.cos(ang),s=Math.sin(ang),u=(x-ox)*c+(z-oz)*s,v=-(x-ox)*s+(z-oz)*c+.025*Math.sin(u*14);
   const along=sstep(len,len*.6,Math.abs(u));h+=ht*along*(v<0?Math.exp(-((v/.10)**2)):1-sstep(0,.018,v))*sstep(-.32,-.02,v)}
  /* the basin rim: blocky massifs of the Caloris Montes, rounded at the corners */
  const e=Math.pow(Math.pow(Math.abs(x),4)+Math.pow(Math.abs(z),4),.25)+.06*(a-.5);h+=sstep(.70,1.02,e)*.15*(.45+a);
  /* craters with raised rims, a central peak on the big ones */
  for(const[cx,cz,r,d]of CR){const q=Math.hypot(x-cx,z-cz)/r;if(q<1.9){h+=-d*(1-Math.min(1,q*q))+d*.6*Math.exp(-(((q-1)/.17)**2))+(q>1?d*.12*Math.exp(-(q-1)*3):0);if(r>.09)h+=d*.45*Math.exp(-((q/.22)**2))}}
  /* the lava rifts: a sunken channel with a low levee either side, the lava a little below the banks */
  const[rd,rw]=rift(x,z);if(rw>.002){h+=.006*Math.exp(-(((rd-rw-.012)/.008)**2));h-=.026*(1-sstep(rw*.6,rw+.012,rd))}
  /* the roads are worn smooth */
  const r=K.road(x,z);h=lerp(h,.05+.03*(a-.45),(1-sstep(.015,.05,r))*.6);
  /* the command post and the landing pad sit on graded ground, not polished discs */
  h=K.flat(h,x,z,0,-.62,.30,.07);h=K.flat(h,x,z,0,.70,.14,.06);h+=.004*(f-.5);return h},
 colour(x,z,h,steep,K){const b=K.b(x*2.2,z*2.2),a=K.a(x*1.1+.2,z*1.1),f=K.a(x*4.1,z*4.1+.5);let c=[124,114,106];const m=(q,k)=>{k=clamp(k);c=c.map((v,i)=>lerp(v,q[i],k))};
  m([150,132,112],(b-.5)*1.3);m([86,82,84],sstep(.55,.72,a)*.7);m([104,96,92],(f-.5)*.8);
  /* bright ejecta and rays around the craters, dark shadowed walls inside */
  for(const[cx,cz,r]of CR){const q=Math.hypot(x-cx,z-cz)/r,an=Math.atan2(z-cz,x-cx),ray=Math.pow(Math.abs(Math.sin(an*7+cx*20)),8);
   if(q<4)m([186,176,164],(q<1?.15:(1-sstep(1,2.2,q))*.55+ray*(1-sstep(1.2,4,q))*.35));if(q<.9)m([76,70,70],.25*(1-q))}
  m([62,56,56],sstep(.12,.34,steep));
  /* scorched ground and a warm glow along the lava */
  const[rd,rw]=rift(x,z);if(rw>.002){const g=rd-rw;m([44,34,32],(1-sstep(0,.035,g))*.75);m([180,92,46],(1-sstep(0,.014,g))*.45)}
  if(W.wet(x,z)){const k=rd/rw,cr=Math.abs(Math.sin(x*180+z*130+f*9))*Math.abs(Math.sin(z*170-x*60+b*7));
   c=[lerp(255,206,k*k),lerp(168,64,k*k),lerp(60,22,k*k)];if(cr<.08)c=[118,34,14]}return c},
 unlit:(x,z)=>W.wet(x,z),roadCol:[150,138,124],light:[0,.35,-.9],
 marks(put){put(0,-.84,.34,.08,.12,[.30,.42,.62]);put(0,-.84,.012,.30,.012,[.7,.3,.25]);put(-.24,-.82,.08,.06,.08,[.24,.26,.32]);put(.24,-.82,.08,.06,.08,[.24,.26,.32]);put(0,.70,.06,.03,.06,[.4,.4,.45])},
 props(F,Kt){const k=kit(F,Kt),{box,block}=k,g=F.hAt;
  /* the command post: bunkers under heat shields, the comms mast, and the Imperarch's standard */
  const cy=g(0,-126)-.4;box('ti',0,cy+5,-126,40,10,16);box('dark',0,cy+11,-126,48,1.4,22);for(let x=-16;x<=16;x+=4)box('lit',x,cy+6,-117.95,2,1.4,.06);block(0,-126,48,22);
  for(const q of[-1,1]){box('ti',q*36,cy+3.5,-122,14,7,12);box('dark',q*36,cy+7.6,-122,16,1,14);block(q*36,-122,16,14)}
  k.mast(0,-142,30);box('dark',0,cy+4,-117.85,6,7,.2);box('lit',0,cy+3,-117.7,2.2,3.6,.08);F.lamps.push([0,cy+5,-115]);
  for(const[x,z,r]of[[-20,-96,0],[20,-96,0],[-34,-74,1],[34,-74,1]])k.crate(x,z,'ti',r);for(const[x,z]of[[-12,-60],[12,-60],[-12,-88],[12,-88]])k.lamp(x,z,5);
  k.dropship(-60,-100,Math.PI/2);k.dropship(60,-100,Math.PI/2);
  /* the Wanderer's landing, north */
  const py=g(0,108);box('iron',0,py+.15,108,22,.3,22);box('dark',-6,py+2.4,110,6,2.6,13);box('lit',-6,py+2.6,103.4,3.4,.4,.06);block(-6,110,7,14);
  let r=23;const rr=()=>((r=(r*9301+49297)%233280)/233280);for(let i=0;i<34;i++){const x=(rr()*2-1)*125,z=(rr()*2-1)*125;if(Math.abs(x)<52&&z<-50)continue;if(F.TR.road(x/150,z/150)<.05||W.wet(x/150,z/150))continue;if(Math.abs(x)<16&&z>90)continue;k.rock(x,z,1+rr()*2.6)}},
 env:{room:3,sky0:[.55,.22,.08],sky1:[.02,.01,.01],stars:.5,haze:.8,body:[0,.08,.35,1.2],bodyC:[1.4,1.1,.7],groundSky:[.10,.05,.03],
  fog:[.30,.12,.05],fogR:[40,170],moon:[0,.35,-.9],lc:[1.3,.95,.7],spark:0,LC:[1.6,1.15,.8,.2,.1,.06,.15,.08,.05],amb:[.30,.20,.16],sea:false,
  part:[1.2,.55,.2,.55],lava:1,tints:{rock:[.52,.46,.42],dark:[.2,.18,.18],ti:[.55,.62,.76]}}});
 return W})();

/* ---------- Chapter 4: James Brown's fortress on the Antarctic plateau, built round the research station where he took the wanderer in ---------- */
const FORTRESS=makeWorld({seed:37,anchor:[0,-66],
 /* marching routes the briefing map does not draw: through the gate and round the parade ground */
 links:[[[0,-.60],[0,-.74],[0,-.86]],[[0,-.74],[-.12,-.80],[0,-.86]],[[0,-.74],[.12,-.80],[0,-.86]]],
 roads:[[[0,.88],[0,.40],[-.16,.06],[0,-.30],[0,-.60]],[[0,.40],[.34,.16],[.40,-.20],[0,-.60]],[[-.16,.06],[-.62,0]],[[.40,-.20],[.70,-.36]]],
 height(x,z,K){const a=K.a(x*.5+.5,z*.5+.5),b=K.b(x*.7,z*.7),f=K.b(x*2.4+.2,z*2.4);
  /* the plateau: long, low swells of wind-packed snow, and sastrugi ridged across them by the katabatic wind */
  let h=.05+.035*(a-.45)+.015*(b-.5)+.0035*Math.sin((x*.8+z*.6)*95+f*6)*(.4+a);
  /* nunataks: black rock peaks breaking through the ice along the edges */
  const e=Math.max(Math.abs(x),Math.abs(z)),rg=1-Math.abs(2*K.a(x*1.3+.4,z*1.3+.1)-1);
  const lf=K.a(x*.16+.3,z*.16+.7),lg=K.b(x*.22+.1,z*.22+.5);h+=sstep(.68,1.04,e+.14*(lf-.5))*(.08+.14*lg);
  for(const[cx,cz,r,ht]of[[-.66,.50,.07,.10],[.70,.58,.06,.08],[-.74,-.36,.08,.12],[.62,.06,.05,.06]]){const q=Math.hypot(x-cx,z-cz)/r;if(q<2)h+=ht*Math.exp(-q*q*1.6)*(.7+.6*rg)}
  /* the crevasse field, east and west of the approach */
  const cv=Math.abs(Math.sin((x*.9-z*.4)*46+K.a(x*.3,z*.3)*9));if(Math.abs(Math.abs(x)-.48)<.16&&z>-.5&&z<.45)h-=.008*(1-sstep(0,.06,cv));
  /* the tracks are graded flat; the fortress stands on a levelled platform, the landing on cleared ice */
  const r=K.road(x,z);h=lerp(h,.05+.02*(a-.45),(1-sstep(.015,.05,r))*.6);
  h=K.flat(h,x,z,0,-.66,.26,.05);h=K.flat(h,x,z,0,-.86,.24,.05);h=K.flat(h,x,z,0,.72,.14,.05);return h},
 colour(x,z,h,steep,K){const b=K.b(x*2.1,z*2.1),a=K.a(x*.9+.3,z*.9),f=K.a(x*5,z*5+.3);let c=[222,230,242];const m=(q,k)=>{k=clamp(k);c=c.map((v,i)=>lerp(v,q[i],k))};
  m([178,206,232],sstep(.55,.72,a)*.8);           /* blue ice where the wind has scoured the snow away */
  m([244,247,252],(b-.55)*1.6);m([200,212,228],(f-.5)*.5);
  const cv=Math.abs(Math.sin((x*.9-z*.4)*46+K.a(x*.3,z*.3)*9));if(Math.abs(Math.abs(x)-.48)<.16&&z>-.5&&z<.45)m([96,140,190],(1-sstep(0,.22,cv))*.55);m([40,70,110],(1-sstep(0,.07,cv))*.9);
  m([70,68,74],sstep(.42,.65,steep));m([110,108,114],sstep(.16,.26,h)*sstep(.20,.36,steep)*.8);   /* bare rock on the nunataks */
  const pl=Math.max(Math.abs(x)/.29,Math.abs(z+.85)/.12);m([176,184,198],(1-sstep(.92,1.0,pl))*.6);return c},
 roadCol:[186,196,212],light:[-.5,.45,.6],
 marks(put){put(0,-.85,.30,.06,.10,[.62,.30,.28]);put(0,-.85,.02,.22,.02,[.9,.75,.45]);put(0,.72,.10,.008,.10,[.5,.52,.6]);put(-.28,-.70,.04,.08,.04,[.30,.32,.40]);put(.28,-.70,.04,.08,.04,[.30,.32,.40])},
 props(F,Kt){const k=kit(F,Kt),{box,block,tube}=k,g=F.hAt;
  /* the old research station: red Federation modules on stilts, as at the Ross Sea */
  const mod=(x,z,r)=>{const w=r?4.4:9.6,d=r?9.6:4.4,y=g(x,z),top=y+2.7;
   for(const a of[-1,1])for(const b of[-1,0,1]){const ox=r?a*1.6:b*4,oz=r?b*4:a*1.6;tube(x+ox,z+oz,y-2,top,.2)}
   box('iron',x,top+.12,z,w+.5,.26,d+.5);box('fed',x,top+1.8,z,w,3.2,d);box('snow',x,top+3.5,z,w+.36,.28,d+.36);
   for(const a of[-1,1])for(let q=-3.3;q<=3.4;q+=2.2)r?box('lit',x+a*(w/2+.04),top+2.2,z+q,.06,.8,1.2):box('lit',x+q,top+2.2,z+a*(d/2+.04),1.2,.8,.06);
   F.lamps.push([x,top+3,z]);block(x,z,w+1,d+1)};
  /* Brown's curtain wall round it: Terra Imperia plate, capped with snow, a gate in the north face */
  const W0=-106,W1=-150,X=42,y0=g(0,W0)-.3,wl=(x,z,w,r)=>{box('ti',x,y0+3,z,r?1.6:w,6,r?w:1.6);box('snow',x,y0+6.15,z,r?1.9:w+.3,.3,r?w+.3:1.9);block(x,z,r?2:w+.3,r?w+.3:2)};
  wl(-24,W0,36,0);wl(24,W0,36,0);wl(0,W1,2*X,0);wl(-X,(W0+W1)/2,W1-W0,1);wl(X,(W0+W1)/2,W1-W0,1);
  box('dark',0,y0+7.2,W0,14,2.4,2.2);for(const q of[-1,1])box('dark',q*6.6,y0+3.6,W0,1.8,7.2,2.4);box('lit',0,y0+7.2,W0+1.15,9,.6,.06);F.lamps.push([0,y0+6,W0+3]);
  for(const[x,z]of[[-X,W0],[X,W0],[-X,W1],[X,W1]])k.tower(x,z,6,14,'dark','iron');
  /* inside: a parade ground, the station's modules along its sides, and the Pontifex's hall built onto the back of the station */
  mod(-28,-124,1);mod(28,-124,1);mod(-25,-141,0);mod(25,-141,0);
  box('ti',0,y0+5,-141,20,10,12);box('fed',0,y0+10.4,-141,21,.8,13);box('dark',0,y0+3.4,-134.9,5,6.8,.2);box('lit',0,y0+3,-134.75,2.4,4.6,.08);F.lamps.push([0,y0+4,-132]);block(0,-141,21,13);
  for(const q of[-1,1]){box('iron',q*7,y0+12,-136,.3,7,.3);box('fed',q*7+.9*q,y0+13.6,-136,1.8,3.2,.1)}
  for(const[x,z]of[[-14,-116],[14,-116],[-14,-128],[14,-128]])k.lamp(x,z,4.5);
  k.mast(34,-144,24);
  /* braziers up the approach, Imperial dropships on the ice, the Wanderer's landing north */
  for(const[x,z]of[[-10,-50],[10,-50],[-10,-74],[10,-74],[-10,-96],[10,-96]])k.lamp(x,z,4.5);
  k.dropship(-62,-34,Math.PI/2);k.dropship(66,-48,Math.PI/2);for(const[x,z,r]of[[-30,-88,0],[30,-88,0],[-50,-62,1],[50,-64,1]])k.crate(x,z,'ti',r);
  const py=g(0,108);box('iron',0,py+.15,108,26,.3,26);for(const a of[-1,1])for(const b of[-1,1])box('lit',a*12.6,py+.36,108+b*12.6,.6,.12,.6);
  box('dark',8,py+2.4,112,6,2.6,13);box('iron',8,py+3.9,108,3.4,1.2,5);box('lit',8,py+2.6,105.4,3.4,.4,.06);block(8,112,7,14);k.mast(-14,96,14);
  /* an abandoned Federation weather post, and boulders of rock and ice across the plateau */
  mod(-78,18,0);k.mast(-70,26,10);
  let r=41;const rr=()=>((r=(r*9301+49297)%233280)/233280);for(let i=0;i<30;i++){const x=(rr()*2-1)*125,z=(rr()*2-1)*125;if(Math.abs(x)<50&&(z<-30||z>90))continue;if(F.TR.road(x/150,z/150)<.05)continue;if(Math.hypot(x+78,z-18)<12)continue;
   if(i%3)k.rock(x,z,.8+rr()*2.2);else k.spire(x,z,1+rr()*1.8,'ice')}},
 env:{room:0,sea:false,groundSky:[.05,.07,.10],fog:[.10,.14,.20],fogR:[38,160],moon:[-.5,.45,.6],lc:[.72,.80,1.0],spark:1.2,
  LC:[1.05,1.10,1.25,.22,.22,.32,.10,.12,.18],amb:[.32,.36,.46],part:[.85,.92,1,.55],
  tints:{ti:[.55,.60,.74],fed:[1.05,.30,.24],dark:[.20,.20,.26],rock:[.40,.40,.44],ice:[.70,.86,1.1]},tex:{ice:'noise'}}});

Object.assign(TERRAIN,{mars:MARS,luna:LUNA,janira:JANIRA,eris:ERIS,mercury:MERCURY,fortress:FORTRESS});
