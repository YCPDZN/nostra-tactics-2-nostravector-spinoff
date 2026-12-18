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
 /* the wanderer's way to it, in metres: past Hawthorne's post west of the square, over the west bridge, then east along the south bank */
 L.via=[[-45,-37.5],[-48,-62],[-48,-110]];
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

/* ---------- Croxian's Chapter 6: Archiostal, the Grek's garden station over Malana (NOSTRAVECTOR, Chapters III-V).
   The field is the floor of the Sanctum Ring: Dock Seven, where Terra Imperia sets down, in the north; a lamp-lit walk
   through the gardens, the groves and the winding river; the white-and-gold temple city and the Spire of Archamus in
   the south. Two great hull walls lean in along both sides, the gold ribs of the glass canopy arch between them, and
   the far side of the ring curves up overhead, with Malana half-lit beyond the glass (stage.js, sky room 4) ---------- */
const ARCHIOSTAL=(()=>{
 const ROADS=[[[0,.88],[0,.46],[-.30,.22],[-.30,-.22],[0,-.56]],[[0,.46],[.30,.22],[.30,-.22],[0,-.56]],[[0,.46],[0,-.56]],[[-.30,.22],[-.66,.14]],[[.30,.22],[.62,.16]],[[0,-.56],[0,-.70]]];
 /* the winding river across the gardens, widening into a lake in the east; the walk and the two garden paths cross it on stone bridges */
 const BR=[-.30,0,.30],rz=x=>.02+.045*Math.sin(x*4.1+.6)+.015*Math.sin(x*11),
  rw=x=>.026+.05*Math.exp(-(((x-.62)/.13)**2)),
  river=x=>Math.abs(x)<.93,
  wet=(x,z)=>river(x)&&Math.abs(z-rz(x))<rw(x)&&BR.every(b=>Math.abs(x-b)>.04);
 const W=makeWorld({seed:83,anchor:[0,-70],roads:ROADS,wet,
 height(x,z,K){const a=K.a(x*.5+.5,z*.5+.5),b=K.b(x*.9,z*.9),f=K.b(x*3.1+.2,z*3.1);
  /* meadows and low hills, never mountains: the gardens are landscaped */
  let h=.05+.05*(a-.45)+.022*(b-.5)+.006*(f-.5);
  for(const[cx,cz,r,ht]of[[-.62,.52,.22,.05],[.64,.58,.18,.04],[-.66,-.40,.20,.045],[.70,-.34,.16,.035],[-.50,.02,.12,.025]])h+=ht*Math.exp(-((Math.hypot(x-cx,z-cz)/r)**2));
  /* the floor rises a little to meet the hull walls */
  h+=sstep(.80,.95,Math.abs(x))*.07;
  /* the river bed */
  if(river(x)){const d=Math.abs(z-rz(x)),w=rw(x);h=lerp(h,-.02,1-sstep(w,w+.02,d))}
  /* the bridges carry the paths level over the water */
  for(const bx of BR)if(Math.abs(x-bx)<.04&&Math.abs(z-rz(x))<rw(x)+.03)h=Math.max(h,.05);
  const r=K.road(x,z);h=lerp(h,.05+.02*(a-.45),(1-sstep(.015,.05,r))*.6);
  /* Dock Seven, the plaza before the temple gate and the temple city stand on level ground */
  h=K.flat(h,x,z,0,.70,.15,.05);h=K.flat(h,x,z,0,-.80,.40,.06);h+=.003*(f-.5);return h},
 colour(x,z,h,steep,K){const b=K.b(x*2.4,z*2.4),a=K.a(x*1.2+.3,z*1.2),f=K.a(x*5.2,z*5.2+.4);let c=[92,150,84];const m=(q,k)=>{k=clamp(k);c=c.map((v,i)=>lerp(v,q[i],k))};
  /* lawns, meadow and the darker floor of the groves */
  m([132,170,96],(b-.5)*1.3);m([60,104,62],sstep(.56,.72,a)*.8);m([150,176,112],sstep(.07,.10,h)*.6);m([112,150,90],(f-.5)*.5);
  /* flower beds along the walk */
  const r=K.road(x,z);if(r>.024&&r<.04)m(f>.55?[170,150,72]:[160,104,124],.35);
  /* the plaza and the temple city: white stone paving with gold inlay */
  const pl=Math.max(Math.abs(x)/.40,Math.abs(z+.78)/.30);m([184,178,164],1-sstep(.92,1.0,pl));
  if(pl<1&&(Math.abs(Math.sin(x*60))<.04||Math.abs(Math.sin(z*60))<.04))m([170,140,78],.6);
  /* Dock Seven's deck, octagonal, steel with teal and gold paint */
  const dx=Math.abs(x),dz=Math.abs(z-.70),oct=Math.max(dx,dz,(dx+dz)*.72)/.13;if(oct<1){c=[104,110,120];const ring=Math.abs(oct-.78);if(ring<.04)c=[70,196,196];if(Math.abs(oct-.55)<.03||(oct<.4&&(Math.abs(x)<.008||Math.abs(z-.70)<.008)))c=[220,184,90]}
  m([96,110,96],sstep(.15,.40,steep));
  if(wet(x,z)){const d=Math.abs(z-rz(x))/rw(x);c=[lerp(40,70,d),lerp(96,150,d),lerp(130,160,d)];if(Math.abs(Math.sin(x*90+z*40+f*6))<.05)c=[150,196,206]}return c},
 roadCol:[180,172,156],light:[.3,.8,.45],
 marks(put){put(0,-.84,.36,.10,.10,[.94,.92,.86]);put(0,-.86,.06,.44,.06,[1,.85,.4],.06);for(const q of[-1,1]){put(q*.24,-.76,.05,.18,.05,[.94,.92,.86]);put(q*.14,-.90,.04,.16,.04,[.94,.92,.86])}
  put(0,.70,.09,.01,.09,[.45,.55,.62]);for(const q of[-1,1])put(q*.93,0,.02,.16,1,[.52,.56,.64])},
 props(F,Kt){const k=kit(F,Kt),{box,block,tube}=k,g=F.hAt;
  /* ---- the hull walls along both sides: they lean in as they climb, forty decks of lit windows, gold-capped buttresses, teal strips ---- */
  for(const q of[-1,1])for(let z=-150;z<150;z+=30){const zc=z+15;
   for(let i=0;i<5;i++){const x=q*(147-i*3.2),y=g(q*135,zc)-1+i*15;box('iron',x,y+7.5,zc,6,15,30.2);
    const fx=x-q*3.02;for(let f=2.5;f<14;f+=3.6)box('lit',fx,y+f,zc,.06,1.1,26);box('ice',fx-q*.02,y+14.6,zc,.06,.35,30)}
   const bx=q*137,by=g(bx,z);box('iron',bx,by+30,z,4,60,4);box('gold',bx,by+61,z,5,2,5);box('gold',bx-q*.4,by+22,z,4.6,1,4.6);F.lamps.push([bx-q*3,by+8,z]);box('lit',bx-q*2.05,by+8,z,.06,1.4,1.4)}
  for(const q of[-1,1])block(q*143,0,14,300);
  /* ---- the canopy: gold ribs arching from wall to wall high over the gardens ---- */
  for(const z of[-135,-75,-15,45,105]){const N=16;let px=-131,py=76;for(let i=1;i<=N;i++){const a=Math.PI*i/N,x=-131*Math.cos(a),y=76+46*Math.sin(a);
   box('gold',(px+x)/2,(py+y)/2,z,Math.abs(x-px)+1.4,Math.abs(y-py)+1.4,1.6);px=x;py=y}}
  /* ---- the Ward transit: a monorail on pylons down the west side of the gardens, a three-car train and its platform ---- */
  const MX=-112;for(let z=-140;z<=140;z+=28){const y=g(MX,z);tube(MX,z,y-.5,y+13,.45);box('iron',MX,y+12.6,z,3.2,.6,3.2);block(MX,z,1.6,1.6)}
  box('iron',MX,g(MX,0)+13.6,0,2.4,.9,300);box('ice',MX,g(MX,0)+14.1,0,.5,.15,300);
  {const y=g(MX,30)+16;for(let i=0;i<3;i++){const z=18+i*13.2;box('stone',MX,y,z,3.4,3.2,12.6);box('ice',MX,y-.6,z,3.46,.4,12.6);for(const s of[-1,1])box('lit',MX+s*1.73,y+.4,z,.06,.9,10.4)}F.masts.push([MX,y+2,18])}
  {const y=g(MX+8,70);box('stone',MX+7,y+6,70,8,.6,26);for(const z of[60,80])tube(MX+10,z,y,y+6,.3);box('dark',MX+7,y+9.5,70,.3,2.2,10);box('lit',MX+7.2,y+9.5,70,.06,1.6,9);F.lamps.push([MX+7,y+8,70])}
  /* ---- Dock Seven: an octagonal deck, a ring of light posts, its sign, and Terra Imperia's dropships set down round it ---- */
  {const cx=0,cz=105,y=g(cx,cz);box('iron',cx,y-.12,cz,30,.3,12.4);box('iron',cx,y-.12,cz,12.4,.3,30);box('iron',cx,y-.12,cz,22,.3,22);
   for(let i=0;i<8;i++){const a=i/8*Math.PI*2+Math.PI/8;k.lamp(cx+Math.sin(a)*17,cz+Math.cos(a)*17,4.5)}
   const sy=g(0,86);for(const q of[-1,1])tube(q*6,86,sy,sy+6,.25);box('dark',0,sy+5.2,86,13,2.4,.3);box('lit',0,sy+5.2,85.83,11.6,1.2,.06);box('ice',0,sy+3.9,85.83,11.6,.15,.06);block(0,86,13,1)}
  k.dropship(-34,112,0);k.dropship(34,112,0);k.dropship(-58,90,Math.PI/2);for(const[x,z,r]of[[-16,80,0],[16,80,0],[0,128,1]])k.crate(x,z,'ti',r);
  /* ---- the walk: lamps all the way from the deck to the temple gate ---- */
  for(let z=72;z>=-45;z-=19)for(const q of[-1,1])if(Math.abs(z-3)>10)k.lamp(q*6,z,5.5);
  /* ---- the stone bridges over the river ---- */
  for(const bx of BR){const X=bx*150,Z=rz(bx)*150,y=g(X,Z);box('stone',X,y-.3,Z,9,1,(rw(bx)*2+.05)*150);for(const s of[-1,1])box('gold',X+s*4.3,y+.6,Z,.4,.8,(rw(bx)*2+.05)*150)}
  /* ---- the temple city of Archiostal: its wall and gate, the hall of the Hierarchs, white spires, and the Spire of Archamus ---- */
  {const cy=g(0,-100)-.4;
   for(const q of[-1,1]){box('stone',q*33,cy+5,-100,54,10,3);box('gold',q*33,cy+10.4,-100,55,.8,3.4);for(let x=10;x<=58;x+=8)box('lit',q*x,cy+6,-98.45,1.2,3,.06);block(q*33,-100,55,4)}
   for(const q of[-1,1]){box('stone',q*8,cy+9,-100,4,18,4);box('gold',q*8,cy+18.5,-100,4.6,1,4.6)}box('gold',0,cy+16.5,-100,20,2,2);box('fed',0,cy+12.4,-99.4,6,6,.1);
   const hy=g(0,-124)-.4;box('stone',0,hy+9,-124,58,18,18);box('gold',0,hy+18.6,-124,60,1.2,19);for(let x=-26;x<=26;x+=4.3)box('stone',x,hy+9,-114.6,1.2,18,1.2);
   for(let x=-24;x<=24;x+=4.3)for(const y of[5,12])box('lit',x+2.1,hy+y,-114.95,1.5,3,.06);box('lit',0,hy+6,-114.9,7,10,.08);F.lamps.push([0,hy+6,-112]);block(0,-124,60,20);
   k.dome(0,-126,10,'ice',1);for(let i=0;i<4;i++)box('gold',0,hy+20+i*2.2,-126,i%2?.6:21-i*3.2,1.2,i%2?21-i*3.2:.6);
   for(const[x,z,h]of[[-38,-112,30],[38,-112,30],[-24,-142,38],[24,-142,38],[-50,-134,24],[50,-134,24]])k.tower(x,z,6,h,'stone','gold');
   /* the Spire: gold-banded, a seven-sided crown and Archamus's light at the tip */
   const sy=g(0,-146)-.4;box('stone',0,sy+38,-146,9,76,9);for(let y=8;y<74;y+=9)box('gold',0,sy+y,-146,10,1.2,10);box('stone',0,sy+82,-146,5,12,5);
   for(let i=0;i<7;i++){const a=i/7*Math.PI*2;box('gold',Math.sin(a)*4,sy+78,-146+Math.cos(a)*4,1.4,5,1.4)}box('lit',0,sy+90,-146,3,4,3);F.lamps.push([0,sy+90,-146]);F.masts.push([0,sy+93,-146]);block(0,-146,10,10);
   /* green banners of the Grek along the plaza */
   for(const x of[-30,-18,18,30]){const y=g(x,-84);box('gold',x,y+5,-84,.3,10,.3);box('fed',x+1.4,y+8,-84,2.6,3.6,.1)}
   for(const[x,z]of[[-24,-58],[24,-58],[-40,-76],[40,-76]])k.lamp(x,z,5)}
  /* ---- groves of old trees, lamps among them ---- */
  let r=29;const rr=()=>((r=(r*9301+49297)%233280)/233280);
  const tree=(x,z,s)=>{const y=g(x,z);box('dark',x,y+2.2*s,z,.8*s,4.4*s,.8*s);box('rock',x,y+5.8*s,z,5.2*s,3.4*s,5.2*s);box('rock',x+.6*s,y+8*s,z-.4*s,3.4*s,1.8*s,3.4*s);block(x,z,1.2*s,1.2*s)};
  for(let i=0;i<120;i++){const x=(rr()*2-1)*126,z=(rr()*2-1)*140,s=.8+rr()*.6;
   if(Math.abs(x)<64&&z<-56)continue;if(Math.hypot(x,z-105)<32||Math.hypot(x+40,z-100)<16||Math.hypot(x-40,z-100)<16)continue;if(Math.abs(x-MX)<6)continue;
   if(F.TR.road(x/150,z/150)<.045||wet(x/150,z/150)||Math.abs(z/150-rz(x/150))<rw(x/150)+.02)continue;tree(x,z,s);if(i%11===0)k.lamp(x+4,z+3,4)}},
 env:{room:4,sky0:[.36,.42,.50],sky1:[.02,.025,.05],stars:1,haze:.5,body:[2.2,.42,.16,.5],bodyC:[.42,.70,.52],groundSky:[.24,.28,.33],
  fog:[.30,.35,.42],fogR:[60,230],moon:[.3,.8,.45],lc:[.86,.82,.74],spark:0,LC:[.92,.88,.80,.22,.26,.34,.10,.11,.14],amb:[.28,.30,.34],sea:false,
  part:[.95,.92,.78,.3],tints:{stone:[.94,.88,.76],gold:[1.15,.86,.38],iron:[.50,.54,.62],dark:[.24,.21,.19],rock:[.30,.52,.27],ice:[.34,.84,.84],fed:[.26,.70,.38]},tex:{ice:'white',rock:'noise',stone:'white',gold:'white'}}});
 return W})();

/* ---------- Croxian's Chapter 7: Carax, the Grek capital and fortress world circling Sagittarius A* (NOSTRAVECTOR).
   Grey rock split by glowing forge-cracks under a red sky, the black hole's accretion disc and photon ring hanging over it
   (stage.js, sky room 5). Terra Imperia lands at the spaceport in the north; the grand avenue runs south between obelisks and
   red-lit Grek halls to the Bastion, Am-Grek's black tower of five floors; the Temple of Archamus stands west of the avenue,
   the Light Egg floating over it in a column of light; and the Catharsis set their black shard-ships down in the east ---------- */
const CARAX=(()=>{
 const ROADS=[[[0,.88],[0,.60],[0,-.70]],[[0,.40],[-.40,.30],[-.46,-.10]],[[0,.10],[.42,.04],[.74,-.04]],[[0,-.30],[-.34,-.40]],[[0,-.30],[.36,-.36],[.62,-.20]],[[-.40,.30],[-.70,.40]]];
 /* forge-cracks: thin glowing seams through the rock, kept off the avenue and the squares */
 const crack=(x,z,K)=>{const v=Math.abs(K.a(x*1.7+.3,z*1.7)-.5),u=Math.abs(K.b(x*2.9,z*2.9+.4)-.5);return Math.min(v*2.2,u*1.6)};
 const W=makeWorld({seed:97,anchor:[0,-68],roads:ROADS,
 height(x,z,K){const a=K.a(x*.5+.5,z*.5+.5),b=K.b(x*.8,z*.8),f=K.b(x*3.3,z*3.3);
  let h=.05+.05*(a-.45)+.03*(b-.5)+.008*(f-.5);
  /* rock ridges round the city, highest in the corners */
  const e=Math.pow(Math.pow(Math.abs(x),5)+Math.pow(Math.abs(z),5),.2)+.06*(a-.5);h+=sstep(.72,1.0,e)*.16*(.5+a);
  /* jagged outcrops on the plain */
  for(const[cx,cz,r,ht]of[[-.66,.62,.10,.06],[.70,.66,.09,.05],[-.74,-.30,.09,.05],[.32,.70,.06,.03],[-.30,.80,.06,.03]])h+=ht*Math.exp(-((Math.hypot(x-cx,z-cz)/r)**2))*(.7+.6*f);
  const r=K.road(x,z);h=lerp(h,.05+.02*(a-.45),(1-sstep(.02,.06,r))*.7);
  /* the spaceport, the city and the Catharsis landing ground are graded level */
  h=K.flat(h,x,z,0,.72,.18,.05);h=K.flat(h,x,z,0,-.40,.44,.055);h=K.flat(h,x,z,.74,-.04,.16,.05);h+=.004*(f-.5);return h},
 colour(x,z,h,steep,K){const b=K.b(x*2.4,z*2.4),a=K.a(x*1.2+.3,z*1.2),f=K.a(x*5.4,z*5.4+.4);let c=[104,98,100];const m=(q,k)=>{k=clamp(k);c=c.map((v,i)=>lerp(v,q[i],k))};
  m([132,124,122],(b-.5)*1.2);m([70,64,68],sstep(.56,.74,a)*.8);m([92,86,90],(f-.5)*.6);m([58,52,56],sstep(.15,.38,steep));
  /* the city's paving: dark basalt in squares, gold seams */
  const pl=Math.max(Math.abs(x)/.44,Math.abs(z+.40)/.44);if(pl<1){m([78,74,80],.8);if(Math.abs(Math.sin(x*50))<.05||Math.abs(Math.sin(z*50))<.05)m([150,120,60],.5)}
  /* the spaceport deck and the scorched Catharsis landing */
  if(Math.max(Math.abs(x)/.16,Math.abs(z-.72)/.14)<1)m([96,100,110],.9);
  if(Math.hypot((x-.74)/.15,(z+.04)/.15)<1)m([40,34,38],.8);
  /* forge-cracks glow orange in the rock */
  const d=crack(x,z,K),r=K.road(x,z);if(pl>1.05&&r>.05&&d<.02){const k=1-d/.02;c=[lerp(c[0],255,k),lerp(c[1],120,k),lerp(c[2],40,k)]}return c},
 unlit:(x,z)=>false,roadCol:[92,86,94],light:[-.2,.75,-.55],
 marks(put){put(0,-.78,.10,.20,.10,[.12,.11,.14]);put(0,-.78,.012,.34,.012,[.9,.2,.1]);put(-.30,-.22,.09,.06,.09,[.30,.62,.40]);put(-.30,-.22,.006,.30,.006,[1,.9,.6]);
  put(0,.72,.10,.01,.10,[.5,.52,.58]);put(.74,-.04,.06,.04,.06,[.14,.12,.16])},
 props(F,Kt){const k=kit(F,Kt),{box,block,tube}=k,g=F.hAt;
  /* ---- the Bastion: Am-Grek's black tower of five floors, red light in its slits, a ledge at every floor, corner spikes, a spire burning red ---- */
  {const X=0,Z=-118,y=g(X,Z)-.4;let wd=34;
   for(let f=0;f<5;f++){const y0=y+f*11;box('dark',X,y0+5.5,Z,wd,11,wd);box('iron',X,y0+11.2,Z,wd+4,.8,wd+4);
    for(const q of[-1,1])for(let s=-wd/2+3;s<wd/2-2;s+=4){box('snow',X+s,y0+6,Z+q*(wd/2+.02),.7,3.2,.06);box('snow',X+q*(wd/2+.02),y0+6,Z+s,.06,3.2,.7)}
    for(const[a,c]of[[-1,-1],[-1,1],[1,-1],[1,1]])box('dark',X+a*(wd/2+1),y0+12.6,Z+c*(wd/2+1),1.2,3,1.2);wd-=4.5}
   box('dark',X,y+57,Z,6,6,6);box('dark',X,y+66,Z,2.4,14,2.4);box('snow',X,y+74,Z,1.4,3,1.4);F.masts.push([X,y+76,Z]);F.lamps.push([X,y+74,Z]);
   box('snow',X,y+4,Z+17.04,7,8,.08);F.lamps.push([X,y+4,Z+20]);block(X,Z,36,36)}
  /* ---- the Temple of Archamus: a stepped green-and-gold pyramid, the Light Egg floating over it in a column of light, a ring of obelisks, a pylon gate ---- */
  {const X=-45,Z=-33,y=g(X,Z)-.4;for(let i=0;i<5;i++){const s=26-i*5;box('ice',X,y+1.6+i*3.2,Z,s,3.2,s);box('gold',X,y+3.3+i*3.2,Z,s+.4,.4,s+.4)}
   box('gold',X,y+17.6,Z,4,1.2,4);for(let i=0;i<5;i++){const r=[1.1,1.7,1.9,1.7,1.1][i];box('lit',X,y+24+i*1.1,Z,r,1.15,r)}
   box('lit',X,y+60,Z,.5,70,.5);F.lamps.push([X,y+26,Z]);F.lamps.push([X,y+8,Z]);block(X,Z,27,27);
   for(let i=0;i<8;i++){const a=i/8*Math.PI*2,ox=X+Math.sin(a)*22,oz=Z+Math.cos(a)*22,oy=g(ox,oz);box('stone',ox,oy+5,oz,1.6,10,1.6);box('gold',ox,oy+10.6,oz,1.2,1.2,1.2);block(ox,oz,1.8,1.8)}
   for(const q of[-1,1]){const px=X+30,pz=Z+q*7,py=g(px,pz);box('stone',px,py+7,pz,4,14,5);box('gold',px,py+14.4,pz,4.4,.8,5.4);block(px,pz,4,5)}}
  /* ---- the grand avenue: obelisks and red braziers all the way from the spaceport to the Bastion door ---- */
  for(let z=88;z>=-96;z-=16)for(const q of[-1,1]){if(Math.abs(z-15)<6||Math.abs(z+45)<6)continue;const x=q*9,y=g(x,z);box('stone',x,y+4,z,1.2,8,1.2);box('gold',x,y+8.4,z,.9,.8,.9);block(x,z,1.4,1.4)}
  for(let z=80;z>=-90;z-=32)for(const q of[-1,1])k.lamp(q*13,z,4);
  /* ---- the Grek halls of the city: stepped blocks of dark stone with red-lit windows and green banners ---- */
  let r=41;const rr=()=>((r=(r*9301+49297)%233280)/233280);
  for(let i=0;i<46;i++){const x=(rr()*2-1)*64,z=-60-(rr()*2-1)*58;if(Math.abs(x)<16)continue;if(Math.hypot(x,z+118)<26||Math.hypot(x+45,z+33)<26)continue;if(F.TR.road(x/150,z/150)<.05)continue;
   const y=g(x,z),w=6+rr()*6,h=6+rr()*14;box('stone',x,y+h/2,z,w,h,w);box('dark',x,y+h+1,z,w*.7,2,w*.7);for(const q of[-1,1])if(rr()>.4)box('snow',x+q*(w/2+.02),y+h*.6,z,.06,1.4,w*.5);
   if(rr()>.7){box('gold',x,y+h+4,z,.25,6,.25);box('fed',x+.9,y+h+5.5,z,1.6,2.2,.1)}block(x,z,w+.4,w+.4)}
  /* ---- the spaceport: landing pads, a control tower, and Terra Imperia's dropships ---- */
  {const y=g(0,108);box('iron',0,y-.1,108,46,.3,40);for(const q of[-1,1])box('lit',q*22.8,y+.1,108,.4,.15,38);const ty=g(30,96);box('iron',30,ty+9,96,6,18,6);box('snow',30,ty+19,96,9,3,9);box('lit',30,ty+19,91.4,7,1.6,.06);F.masts.push([30,ty+22,96]);block(30,96,7,7)}
  k.dropship(-14,112,0);k.dropship(14,112,0);k.dropship(-40,98,Math.PI/2);for(const[x,z,r]of[[-18,86,0],[18,86,0]])k.crate(x,z,'ti',r);
  /* ---- the Catharsis landing: black shard-ships with a cold core and curled spines ---- */
  for(const[x,z,s]of[[118,-14,1],[104,12,.8],[126,18,.7]]){const y=g(x,z);box('dark',x,y+5*s,z,6*s,10*s,4*s);box('dark',x+2*s,y+11*s,z-1*s,3*s,6*s,2*s);box('dark',x-2.4*s,y+8*s,z+1.2*s,2.4*s,8*s,2*s);
   for(const q of[-1,1])box('dark',x+q*4.6*s,y+7*s,z,4*s,1*s,1*s);box('lit',x,y+5*s,z+2.04*s,1.4*s,3*s,.06);F.lamps.push([x,y+5*s,z+3]);block(x,z,7*s,5*s)}
  /* ---- the plain: rock spires and outcrops ---- */
  for(let i=0;i<40;i++){const x=(rr()*2-1)*128,z=(rr()*2-1)*128;if(Math.abs(x)<70&&z<0&&z>-130)continue;if(Math.abs(x)<26&&z>70)continue;if(Math.hypot(x-111,z+6)<26)continue;if(F.TR.road(x/150,z/150)<.05)continue;
   if(i%3)k.rock(x,z,1+rr()*2.4);else k.spire(x,z,1.2+rr()*2.2,'rock')}},
 env:{room:5,sky0:[.62,.12,.06],sky1:[.10,.01,.02],stars:.8,haze:.6,body:[0,.40,.11,1],bodyC:[1.4,.75,.35],groundSky:[.18,.06,.05],
  fog:[.26,.08,.06],fogR:[50,200],moon:[-.2,.75,-.55],lc:[1.15,.72,.52],spark:0,LC:[1.2,.78,.58,.22,.10,.10,.12,.06,.06],amb:[.30,.22,.22],sea:false,
  part:[1,.55,.25,.4],tints:{stone:[.46,.43,.46],dark:[.10,.09,.11],iron:[.36,.36,.42],gold:[1.2,.9,.4],rock:[.42,.38,.38],ice:[.30,.62,.40],fed:[.25,.60,.32],snow:[1.5,.18,.08],ti:[.55,.62,.76]},tex:{snow:'white',ice:'steel',dark:'iron'}}});
 return W})();

/* ---------- Orion's campaign, the Third World War (from the ORION prequel's levels): Dover, Normandy, Kaliningrad ---------- */
/* a little seeded random for placing things */
const RNDW=seed=>{let r=seed;return()=>((r=(r*9301+49297)%233280)/233280)};

/* Dover, December 2090: the cliff road from the north climbs to Dover Castle on its hill in the south, with the winter sea and the white cliffs to the east.
   The curtain wall and the gatehouse, the Great Tower, the Roman lighthouse, the Saxon church and the Pact's guns on the walls */
const DOVER=makeWorld({seed:61,anchor:[0,-24],
 roads:[[[0,.88],[-.08,.62],[.06,.36],[-.04,.10],[0,-.16],[0,-.40]],[[0,-.40],[0,-.62]],[[-.04,.10],[-.46,.02],[-.62,-.20]],[[.06,.36],[.40,.30],[.50,.06]],[[0,-.40],[-.34,-.46]],[[0,-.40],[.30,-.50]]],
 wet:(x,z)=>x>.74+.04*Math.sin(z*6),
 height(x,z,K){const a=K.a(x*.5+.5,z*.5+.5),b=K.b(x*.7,z*.7);let h=.05+.06*(a-.45)+.02*(b-.5);
  h+=.11*Math.exp(-((x/.42)**2+((z+.66)/.30)**2));                                  /* the castle hill */
  h+=sstep(.30,.70,x)*.05;                                                         /* the downs rise toward the cliffs */
  const e=.74+.04*Math.sin(z*6);if(x>e-.06)h=lerp(h,-.02,sstep(e-.06,e,x));       /* the white cliffs drop to the sea */
  h=K.flat(h,x,z,0,-.66,.26,.15);h=K.flat(h,x,z,0,.78,.12,.06);return h},
 colour(x,z,h,steep,K){const b=K.b(x*2.6,z*2.6);let c=[66,84,60];const m=(q,k)=>{k=clamp(k);c=c.map((v,i)=>lerp(v,q[i],k))};
  m([92,102,72],(b-.5)*1.2);m([214,212,202],sstep(.12,.30,steep)*(.3+.7*sstep(.45,.7,x)));m([120,118,104],sstep(.13,.16,h)*.5);
  if(Math.max(Math.abs(x)/.30,Math.abs(z+.66)/.22)<1)m([128,122,112],.7);if(h<0)m([28,44,60],1);return c},
 roadCol:[140,130,116],
 marks(put){put(0,-.66,.26,.04,.20,[.62,.60,.56]);put(0,-.70,.06,.14,.06,[.5,.48,.46],.04);put(0,-.44,.05,.06,.03,[.6,.58,.54]);put(0,.80,.05,.03,.05,[.32,.40,.62])},
 props(F,Kt){const k=kit(F,Kt),{box,block}=k,g=F.hAt;
  const cy=g(0,-100)-.5;
  /* the curtain wall around the inner bailey, with towers at its corners */
  for(const[x0,z0,x1,z1]of[[-42,-66,42,-66],[-42,-134,42,-134],[-42,-66,-42,-134],[42,-66,42,-134]]){const L=Math.hypot(x1-x0,z1-z0),n=Math.ceil(L/6);
   for(let i=0;i<n;i++){const x=lerp(x0,x1,(i+.5)/n),z=lerp(z0,z1,(i+.5)/n),y=g(x,z)-.4;if(Math.abs(x)<7&&z0===-66&&z1===-66)continue;
    box('stone',x,y+4,z,x0===x1?2:L/n+.2,8,x0===x1?L/n+.2:2);box('stone',x,y+8.6,z,x0===x1?2.4:L/n*.5,1.2,x0===x1?L/n*.5:2.4)}}
  for(const[x,z]of[[-42,-66],[42,-66],[-42,-134],[42,-134]]){const y=g(x,z)-.4;box('stone',x,y+6,z,7,12,7);box('dark',x,y+12.4,z,7.6,.8,7.6);block(x,z,8,8)}
  block(-25,-66,34,3);block(25,-66,34,3);block(0,-134,86,3);block(-42,-100,3,70);block(42,-100,3,70);
  /* the gatehouse in the north wall: two towers and the arch between them */
  for(const q of[-1,1]){const y=g(q*7,-64)-.4;box('stone',q*7,y+7,-64,6,14,7);box('lit',q*7,y+9,-60.4,1.2,2,.06);F.lamps.push([q*7,y+9,-58])}box('stone',0,g(0,-64)+9,-64,8,4,7);block(-7,-64,6,7);block(7,-64,6,7);
  /* the Great Tower in the inner bailey */
  box('stone',0,cy+13,-104,24,26,24);box('dark',0,cy+26.6,-104,25,1.2,25);for(const[x,z]of[[-12,-92],[12,-92],[-12,-116],[12,-116]])box('stone',x,cy+28,z,4,4,4);
  for(const y of[8,16,22])for(const x of[-6,0,6])box('lit',x,cy+y,-91.95,1.2,2.2,.06);block(0,-104,25,25);
  /* the Roman lighthouse and the Saxon church, west and east of the keep */
  {const y=g(-28,-122)-.4;box('stone',-28,y+9,-122,6,18,6);box('stone',-28,y+19,-122,4.4,4,4.4);box('lit',-28,y+21.4,-122,2.6,.8,2.6);F.lamps.push([-28,y+22,-122]);block(-28,-122,7,7)}
  {const y=g(28,-120)-.4;box('stone',28,y+4,-120,10,8,18);box('dark',28,y+8.5,-120,10.6,1,18.6);box('stone',28,y+9,-109,5,12,5);box('dark',28,y+15.4,-109,5.4,.8,5.4);box('lit',28,y+4,-110.95,1.4,3,.06);block(28,-116,11,24)}
  /* the Pact's guns on the north wall, and its crates in the outer bailey */
  for(const x of[-30,-18,18,30]){const y=g(x,-70)+8;box('iron',x,y+.8,-71,2.6,1.4,3.4);box('iron',x,y+1.3,-68.2,.6,.6,4);box('dark',x,y+.2,-71,3.2,.4,4)}
  for(const[x,z,r]of[[-20,-48,0],[22,-46,1],[-34,-30,1],[30,-26,0]])k.crate(x,z,'fed',r);
  for(const[x,z]of[[-8,-50],[8,-50],[-14,-20],[14,-20],[-10,20],[10,20]])k.lamp(x,z,5);
  /* British Command's lorries where the cliff road starts, north */
  for(const[x,z]of[[-30,128],[30,124]]){const y=g(x,z);box('ti',x,y+1.6,z,3.4,2.4,7.5);box('dark',x,y+1.2,z+4.6,3.2,1.8,2.2);box('lit',x,y+1.4,z+5.75,2.4,.4,.06);block(x,z,4,9)}
  /* hedges and fences across the downs */
  const rr=RNDW(17);for(let i=0;i<26;i++){const x=(rr()*2-1)*100,z=rr()*170-60;if(Math.abs(x)<50&&z<-56)continue;if(z>70&&Math.abs(x)<50)continue;if(F.TR.road(x/150,z/150)<.05||x>100)continue;const y=g(x,z),l=6+rr()*10,r=rr()<.5;box('rock',x,y+.7,z,r?1.2:l,1.4,r?l:1.2);block(x,z,r?1.4:l,r?l:1.4)}},
 env:{room:3,sky0:[.18,.20,.26],sky1:[.04,.05,.08],stars:.15,haze:.5,body:[0,-5,.01,0],bodyC:[0,0,0],groundSky:[.10,.11,.13],
  fog:[.16,.18,.22],fogR:[35,160],moon:[-.4,.6,.5],lc:[.80,.84,.96],spark:.2,LC:[1.15,.88,.62,.16,.20,.30,.12,.12,.14],amb:[.22,.23,.27],sea:false,
  part:[.78,.82,.9,.35],tints:{stone:[.78,.76,.72],dark:[.22,.22,.24],rock:[.30,.40,.26],fed:[.62,.20,.16],iron:[.42,.42,.44],ti:[.30,.38,.52]}}});

/* Normandy, June 2091: the bocage. Sunken lanes between hedgerows, fields and an apple orchard, the American armour on the road
   from the north, and the Norman village around its church square in the south, where Talina waits */
const NORMANDY=makeWorld({seed:73,anchor:[0,-50],
 roads:[[[0,.88],[0,.56],[-.20,.32],[-.20,-.04],[0,-.30],[0,-.62]],[[0,.56],[.24,.30],[.24,-.06],[0,-.30]],[[-.20,.14],[-.62,.12]],[[.24,.10],[.64,.16]],[[0,-.62],[-.30,-.74]],[[0,-.62],[.30,-.74]]],
 height(x,z,K){const a=K.a(x*.5+.5,z*.5+.5),b=K.b(x*.7,z*.7);let h=.05+.05*(a-.45)+.02*(b-.5);h+=sstep(.70,1.0,Math.abs(x))*.06;
  const r=K.road(x,z);h-=(1-sstep(.008,.02,r))*.006;                                /* the lanes are sunken between the hedges */
  h=K.flat(h,x,z,0,-.66,.20,.05);return h},
 colour(x,z,h,steep,K){const b=K.b(x*3,z*3),a=K.a(x*1.6,z*1.6);let c=[92,132,62];const m=(q,k)=>{k=clamp(k);c=c.map((v,i)=>lerp(v,q[i],k))};
  m([170,160,88],sstep(.55,.70,a)*.8);m([120,150,70],(b-.5)*1.2);m([70,96,52],sstep(.12,.30,steep));
  if(Math.max(Math.abs(x)/.24,Math.abs(z+.66)/.16)<1)m([168,156,134],.85);return c},
 roadCol:[150,130,100],
 marks(put){put(0,-.66,.24,.03,.16,[.72,.68,.60]);put(0,-.82,.05,.14,.05,[.7,.66,.6],.03);put(0,.78,.05,.03,.05,[.32,.44,.30])},
 props(F,Kt){const k=kit(F,Kt),{box,block,tube}=k,g=F.hAt;
  /* the hedgerows: long banks of green, broken where the lanes run through */
  const hedge=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.ceil(L/5);for(let i=0;i<n;i++){const x=lerp(x0,x1,(i+.5)/n),z=lerp(z0,z1,(i+.5)/n);
   if(F.TR.road(x/150,z/150)<.03)continue;const y=g(x,z);box('rock',x,y+1.3,z,x0===x1?2.2:L/n+.3,2.8,x0===x1?L/n+.3:2.2);block(x,z,x0===x1?2.4:L/n+.4,x0===x1?L/n+.4:2.4)}};
  for(const z of[90,50,10,-30,-70])hedge(-130,z,130,z);for(const x of[-110,-70,-30,30,70,110])hedge(x,110,x,-60);
  /* the apple orchard, east */
  for(let i=0;i<5;i++)for(let j=0;j<4;j++){const x=58+i*9,z=-18+j*9,y=g(x,z);tube(x,z,y-.3,y+2.4,.22);box('rock',x,y+3.4,z,3.6,2.4,3.6);box('fed',x+.6,y+3.6,z+1.4,.4,.4,.4);block(x,z,1,1)}
  /* the Norman village around the church square, south */
  const sq=-100;for(const[x,z,w,d]of[[-30,-84,14,10],[30,-84,14,10],[-34,-104,10,16],[34,-104,10,16],[-22,-124,16,10],[22,-124,16,10],[-56,-96,12,10],[56,-96,12,10],[-48,-120,10,12],[48,-120,10,12]]){
   const y=g(x,z)-.4;box('stone',x,y+3.6,z,w,7.2,d);box('dark',x,y+8,z,w+.6,1.8,d+.6);for(const q of[-1,1])box('lit',x+q*w*.25,y+3,z+d/2+.02,1,1.6,.06);block(x,z,w+.6,d+.6)}
  {const y=g(0,-130)-.4;box('stone',0,y+6,-130,14,12,22);box('dark',0,y+12.6,-130,14.6,1.2,22.6);box('stone',0,y+11,-116,5,22,5);box('dark',0,y+24,-116,3,4,3);box('dark',0,y+27,-116,1.4,4,1.4);
   box('lit',0,y+5,-118.45,2,4,.06);F.lamps.push([0,y+5,-116]);block(0,-126,15,30)}
  for(const[x,z]of[[-14,-92],[14,-92],[-14,-110],[14,-110]])k.lamp(x,z,4.5);
  /* the American armour coming down the road from the north, and the Pact's guns and sandbags at the village */
  for(const[x,z]of[[-10,118],[10,112],[0,98]]){const y=g(x,z);box('fed',x,y+1.2,z,4.2,1.6,7);box('fed',x,y+2.5,z-.4,2.8,1.2,3.4);box('iron',x,y+2.6,z-3.6,.4,.4,4.4);box('dark',x-2.3,y+.6,z,.5,1.2,7.2);box('dark',x+2.3,y+.6,z,.5,1.2,7.2);block(x,z,5,8)}
  for(const[x,z]of[[-12,-70],[12,-70],[-36,-66],[36,-66]]){const y=g(x,z);box('stone',x,y+.6,z,6,1.2,1.6);box('iron',x,y+1.6,z-.8,.4,.4,3);block(x,z,6.4,2)}},
 env:{room:3,sky0:[.62,.74,.90],sky1:[.32,.48,.78],stars:0,haze:.4,body:[.5,.7,.3,.5],bodyC:[1.2,1.1,.9],groundSky:[.42,.48,.40],
  fog:[.70,.76,.82],fogR:[70,230],moon:[.45,.75,.35],lc:[1.25,1.15,1.0],spark:0,LC:[1.1,1.0,.8,.3,.32,.36,.2,.2,.2],amb:[.46,.48,.50],sea:false,
  part:[1,1,.95,.12],tints:{rock:[.26,.44,.20],stone:[.92,.86,.74],dark:[.36,.26,.22],fed:[.40,.44,.26],iron:[.40,.40,.40]}}});

/* Kaliningrad, winter 2094, a snowbound night in the old Königsberg: the field hospital the Pact has cut off in the north,
   Soviet panel blocks, a burnt tram and tank traps, the bridge over the frozen Pregel, and the House of Soviets in the south */
const KALININGRAD=makeWorld({seed:89,anchor:[0,70],
 roads:[[[0,.88],[0,.50],[0,.14],[0,-.12],[0,-.40],[0,-.66]],[[0,.40],[-.44,.34],[-.70,.20]],[[0,.40],[.44,.34],[.70,.24]],[[0,-.40],[-.40,-.46]],[[0,-.40],[.40,-.46]]],
 height(x,z,K){const a=K.a(x*.5+.5,z*.5+.5),b=K.b(x*.8,z*.8);let h=.05+.03*(a-.45)+.015*(b-.5);
  const rv=Math.abs(z+.02+.03*Math.sin(x*4));if(rv<.06&&Math.abs(x)>.05)h=lerp(h,.012,1-sstep(.045,.06,rv));   /* the frozen Pregel, low and flat */
  h=K.flat(h,x,z,0,.62,.16,.06);h=K.flat(h,x,z,0,-.70,.20,.05);return h},
 colour(x,z,h,steep,K){const b=K.b(x*3,z*3);let c=[208,214,226];const m=(q,k)=>{k=clamp(k);c=c.map((v,i)=>lerp(v,q[i],k))};
  m([176,184,198],(b-.5)*1.2);m([120,126,138],sstep(.12,.3,steep));const rv=Math.abs(z+.02+.03*Math.sin(x*4));if(rv<.05)m([150,176,200],.8);return c},
 roadCol:[120,120,128],
 marks(put){put(0,.64,.12,.03,.08,[.86,.30,.28]);put(0,-.72,.22,.05,.10,[.56,.56,.60]);put(0,-.02,.04,.01,.06,[.5,.5,.55])},
 props(F,Kt){const k=kit(F,Kt),{box,block}=k,g=F.hAt;
  /* the field hospital, north: a long block with a red cross, its courtyard and the gates the Hunter comes for */
  {const y=g(0,104)-.4;box('stone',0,y+5,104,36,10,14);box('dark',0,y+10.4,104,36.6,.8,14.6);box('snow',0,y+6,96.95,6,6,.06);box('fed',0,y+6,96.9,1.4,4.6,.06);box('fed',0,y+6,96.88,4.6,1.4,.06);
   for(const x of[-14,-8,8,14])box('lit',x,y+4,96.95,1.6,2,.06);F.lamps.push([0,y+5,94]);block(0,104,37,15);
   for(const q of[-1,1]){const yy=g(q*12,82);box('stone',q*16,yy+1.3,84,14,2.6,1);box('iron',q*6,yy+2.2,82,.6,4.4,.6)}block(-16,84,14,1.4);block(16,84,14,1.4)}
  /* Soviet panel blocks along both sides of the avenue */
  const rr=RNDW(23);for(const side of[-1,1])for(let z=70;z>-120;z-=30){const x=side*(46+rr()*20),y=g(x,z)-.4,h=14+rr()*14;if(Math.abs(z+3)<16)continue;
   box('stone',x,y+h/2,z,18,h,12);box('dark',x,y+h+.4,z,18.4,.8,12.4);for(let f=3;f<h-1;f+=3)for(let c=-7;c<=7;c+=3.5)if(rr()<.45)box('lit',x+c,y+f,z-side*0+6.02,1.2,1.2,.06);block(x,z,19,13)}
  /* the burnt tram, tank traps and barricades on the avenue */
  {const y=g(-10,40);box('dark',-10,y+1.8,40,3,3,13);box('iron',-10,y+3.6,40,2,.3,12);box('fed',-10,y+1.8,46.55,2.4,1.6,.06);block(-10,40,3.4,13.6)}
  for(const[x,z]of[[12,30],[18,22],[-18,10],[8,-60],[-8,-70],[20,-80],[-24,-40]]){const y=g(x,z);box('iron',x,y+.9,z,3,.4,.4);box('iron',x,y+.9,z,.4,.4,3);box('iron',x,y+.9,z,.4,1.8,.4);block(x,z,2,2)}
  /* the bridge over the frozen Pregel */
  {const Z=-3;box('stone',0,1.6,Z,12,1,24);for(const q of[-1,1])box('iron',q*5.8,2.4,Z,.3,.9,24);k.lamp(-5.5,-14,4);k.lamp(5.5,-14,4);k.lamp(-5.5,8,4);k.lamp(5.5,8,4)}
  /* the House of Soviets, south: grey, unfinished, enormous */
  {const y=g(0,-122)-.4;box('stone',0,y+11,-122,60,22,16);box('stone',0,y+28,-122,40,12,12);box('dark',0,y+34.4,-122,40.6,.8,12.6);
   for(let x=-26;x<=26;x+=4)for(const yy of[5,11,17])if((x+yy)%3)box('lit',x,y+yy,-113.95,1.4,2,.06);block(0,-122,61,17)}
  for(const[x,z]of[[-10,60],[10,60],[-10,-40],[10,-40],[-10,-90],[10,-90]])k.lamp(x,z,5);
  for(const[x,z,r]of[[-30,-92,0],[30,-92,1],[-36,-60,1]])k.crate(x,z,'fed',r)},
 env:{room:3,sky0:[.20,.22,.30],sky1:[.05,.06,.10],stars:0,haze:.6,body:[0,-5,.01,0],bodyC:[0,0,0],groundSky:[.24,.26,.32],
  fog:[.17,.19,.24],fogR:[30,140],moon:[-.32,.55,-.48],lc:[.62,.70,.92],spark:.3,LC:[1.2,.86,.6,.2,.22,.32,.14,.14,.18],amb:[.26,.28,.34],sea:false,
  part:[1,1,1,.6],tints:{stone:[.62,.62,.66],dark:[.16,.16,.18],iron:[.36,.36,.40],fed:[.80,.14,.12],snow:[1.2,1.2,1.25]}}});

/* New London in 2090, for Orion's first chapter: the same city and battlefield, but its cutscenes are staged on the field itself
   (round Parliament Square, the world's anchor) and no transport waits on the south bank */
const LONDON90=Object.assign(Object.create(LONDON),{scene:1,goal:null,field:null});
/* Dover in August 2125, for Darius Ancin's Chapter 4: the same castle, with the Federation's last shuttle on the grass of the inner
   bailey, west of the Great Tower. The way out is its ramp */
const EXILE=Object.assign(Object.create(DOVER),{field:null,goal:[-24,-87.5],
 props(F,Kt){DOVER.props(F,Kt);const{box,block}=Kt,g=F.hAt,tx=-24,tz=-100,ty=g(tx,tz);
  box('dark',tx,ty+2.6,tz,9,4,20);box('fed',tx,ty+4.9,tz,6,1.2,14);box('iron',tx,ty+.6,tz+11.5,5,.3,4);box('lit',tx,ty+3.4,tz+10.03,6,.5,.06);
  for(const q of[-1,1])box('lit',tx+q*4.55,ty+2.6,tz,.06,.5,14);for(const q of[-1,1])box('fed',tx+q*6.5,ty+3.2,tz+2,4.5,.35,6);
  F.masts.push([tx,ty+6,tz]);F.lamps.push([tx,ty+4,tz+12]);block(tx,tz-1,10,18)}});
Object.assign(TERRAIN,{exile:EXILE,mars:MARS,luna:LUNA,janira:JANIRA,eris:ERIS,mercury:MERCURY,fortress:FORTRESS,archiostal:ARCHIOSTAL,carax:CARAX,dover:DOVER,normandy:NORMANDY,kaliningrad:KALININGRAD,london90:LONDON90});

/* ---------- HAK CHOMPJAK V'S CAMPAIGN: the battlefields of the Sevirrus years and of Timpur ---------- */
/* a world turned round north to south (s=-1), so the same castle can be stormed from the north in 1790 and held from the north in 1800:
   the props are built through a mirror of the field, so nothing in them needs writing twice */
const FLIPZ=(F,Kt,s)=>{if(s>0)return[F,Kt];const m=p=>[p[0],p[1],-p[2]];
 return[{...F,hAt:(x,z)=>F.hAt(x,-z),lamps:{push:p=>F.lamps.push(m(p))},masts:{push:p=>F.masts.push(m(p))},TR:{...F.TR,road:(x,z)=>F.TR.road(x,-z),wet:F.TR.wet&&((x,z)=>F.TR.wet(x,-z))}},
  {box:(k,x,y,z,w,h,d)=>Kt.box(k,x,y,-z,w,h,d),block:(x,z,w,d)=>Kt.block(x,-z,w,d),tube:(x,z,y0,y1,r)=>Kt.tube(x,-z,y0,y1,r)}]};

/* Alphinos, the capital of the Chompy Empire on Aridaxx: the keep of the Chompjaks on its hill at the south end, the walled
   lower city before it, and the outer gate to the north that Sevirrus breaks in 1790. s=-1 turns it round for 1800, when he holds the keep */
const ALPHINOS_OF=s=>{
 const R0=[[[0,.90],[0,.30],[0,-.10],[0,-.56],[0,-.74]],[[0,.30],[-.42,.22],[-.62,-.10],[-.40,-.42],[0,-.56]],[[0,.30],[.42,.22],[.62,-.10],[.40,-.42],[0,-.56]],[[0,-.10],[-.62,-.10]],[[0,-.10],[.62,-.10]],[[0,.62],[-.50,.66]],[[0,.62],[.50,.62]]];
 const ROADS=R0.map(r=>r.map(([x,z])=>[x,s*z]));
 const W=makeWorld({seed:113,anchor:[0,s*-70],roads:ROADS,
 height(x,z,K){z*=s;const a=K.a(x*.5+.5,z*.5+.5),b=K.b(x*.7,z*.7),f=K.b(x*3.1,z*3.1);
  let h=.05+.05*(a-.45)+.025*(b-.5)+.006*(f-.5);
  /* hills of Aridaxx round the city */
  const e=Math.pow(Math.pow(Math.abs(x),4)+Math.pow(Math.abs(z),4),.25)+.07*(a-.5);h+=sstep(.74,1.02,e)*.15*(.5+a);
  /* the keep's hill, and the lower city rising to it */
  h+=sstep(-.22,-.62,z)*.035;h=K.flat(h,x,z,0,-.80,.24,.105);
  const r=K.road(x,z);h=lerp(h,h*.7+.02,(1-sstep(.02,.05,r))*.4);
  h=K.flat(h,x,z,0,.76,.15,.05);h+=.003*(f-.5);return h},
 colour(x,z,h,steep,K){z*=s;const b=K.b(x*2.4,z*2.4),a=K.a(x*1.2,z*1.2+.3);let c=[118,104,86];const m=(q,k)=>{k=clamp(k);c=c.map((v,i)=>lerp(v,q[i],k))};
  m([150,128,92],(b-.5)*1.3);m([88,96,70],sstep(.58,.74,a)*.7);m([78,70,72],sstep(.15,.38,steep));
  /* the paved city inside the walls, the courtyard of the keep in dark stone with gold seams */
  const city=Math.max(Math.abs(x)/.66,(z<.30&&z>-.62)?0:2);if(city<1&&z<.30&&z>-.62)m([132,120,126],.55);
  if(Math.max(Math.abs(x)/.26,Math.abs(z+.80)/.16)<1){m([84,74,96],.85);if(Math.abs(Math.sin(x*60))<.05||Math.abs(Math.sin(z*60))<.05)m([196,160,70],.5)}
  /* scorched ground where the fires burn */
  const fb=K.a(x*3+.2,z*3+.7);if(z>-.6&&z<.5&&fb>.66)m([46,38,40],(fb-.66)*2.6);return c},
 roadCol:[160,140,112],light:[-.4,.7,s*.4],
 marks(put){const p=(x,z,...r)=>put(x,s*z,...r);p(0,-.82,.34,.12,.14,[.56,.42,.66]);p(0,-.84,.08,.30,.08,[.62,.48,.72]);p(-.18,-.82,.04,.22,.04,[.62,.48,.72]);p(.18,-.82,.04,.22,.04,[.62,.48,.72]);
  p(0,-.84,.03,.05,.03,[1,.85,.4],.30);p(-.33,-.58,.60,.04,.012,[.64,.58,.56]);p(.33,-.58,.60,.04,.012,[.64,.58,.56]);p(-.38,.30,.72,.05,.014,[.64,.58,.56]);p(.38,.30,.72,.05,.014,[.64,.58,.56]);
  p(0,.30,.06,.08,.06,[.9,.4,.2])},
 props(F0,Kt0){const[F,Kt]=FLIPZ(F0,Kt0,s),k=kit(F,Kt),{box,block,tube}=k,g=F.hAt;
  /* ---- Alphinos Keep: the hall of the Chompjaks, violet stone and gold, four towers and the great tower over the throne room ---- */
  {const X=0,Z=-128,y=g(X,Z)-.4;box('ice',X,y+9,Z,56,18,22);box('gold',X,y+18.6,Z,58,1.2,23);for(let x=-24;x<=24;x+=6)box('lit',x,y+10,Z+11.04,1.6,6,.06);
   box('ice',X,y+20,Z-2,30,4,16);box('gold',X,y+22.4,Z-2,31,.8,17);box('dark',X,y+6,Z+11.1,8,12,.3);box('lit',X,y+5,Z+11.3,5,9,.08);F.lamps.push([X,y+5,Z+14]);block(X,Z,58,24);
   for(const[a,c]of[[-1,-1],[-1,1],[1,-1],[1,1]])k.tower(X+a*31,Z+c*12,7,30,'ice');
   k.tower(X,Z-6,10,46,'ice');F.masts.push([X,y+52,Z-6]);
   /* the banners of the Empire on the hall */
   for(const x of[-16,-8,8,16]){box('gold',x,y+15,Z+11.2,.3,8,.3);box('fed',x,y+12.6,Z+11.25,2.6,5.6,.1)}}
  /* the dais of the Chompjaks against the hall under its banners, and the throne on it (where the cutscenes of the Sevirrus years are played) */
  {const X=-12,y=g(X,-114.5);box('stone',X,y+.3,-114.5,8,.6,5);box('ice',X,y+.61,-114.5,7.4,.02,4.4);box('gold',X,y+.62,-112.06,8.04,.06,.1);
   box('dark',X,y+.85,-115.3,1.5,.5,.5);box('dark',X,y+2.2,-115.7,1.4,3.2,.5);box('fed',X,y+2.1,-115.44,1.0,2.4,.04);box('gold',X,y+3.86,-115.7,1.56,.12,.6);box('gold',X,y+1.12,-115.3,1.6,.06,.6);block(X,-114.5,8,5)}
  /* ---- the inner wall before the keep, its gate on the avenue ---- */
  for(const q of[-1,1]){box('stone',q*52,g(q*52,-87)+3.4,-87,88,8,3);block(q*52,-87,88,3.4)}
  for(const q of[-1,1])k.tower(q*9,-87,6,14,'stone');box('dark',0,g(0,-87)+7,-87,12,2,3.4);
  /* ---- the lower city: violet-roofed halls with lit windows, kept off the streets ---- */
  let r=59;const rr=()=>((r=(r*9301+49297)%233280)/233280);
  for(let i=0;i<80;i++){const x=(rr()*2-1)*96,z=-80+rr()*120;if(Math.abs(x)<14)continue;if(F.TR.road(x/150,z/150)<.045)continue;
   const y=g(x,z),w=5+rr()*5,h=4+rr()*8,d=5+rr()*5;box('stone',x,y+h/2,z,w,h,d);box('ice',x,y+h+.7,z,w*.9,1.4,d*.9);
   for(const q of[-1,1])if(rr()>.4)box('lit',x+q*(w/2+.02),y+h*.55,z,.06,1.2,d*.4);
   /* the fires of 1790: some of the halls burn */
   if(rr()>.78){box('snow',x,y+h+1.6,z,w*.5,1.4,d*.5);F.lamps.push([x,y+h+2,z])}block(x,z,w+.4,d+.4)}
  /* braziers and statues of the old Emperors along the avenue */
  for(let z=36;z>=-78;z-=19)for(const q of[-1,1]){const x=q*8,y=g(x,z);box('stone',x,y+1,z,2,2,2);box('snow',x,y+2.4,z,1.2,.8,1.2);F.lamps.push([x,y+3,z])}
  for(const z of[-20,-60])for(const q of[-1,1]){const x=q*13,y=g(x,z);box('stone',x,y+1.2,z,3,2.4,3);box('gold',x,y+4,z,1.3,3.4,1.1);box('gold',x,y+6.2,z,1,1,.9)}
  /* ---- the outer wall and its gatehouse on the north road ---- */
  for(const q of[-1,1]){box('stone',q*58,g(q*58,45)+3,45,100,7,3);block(q*58,45,100,3.4)}
  for(const q of[-1,1])k.tower(q*10,45,7,16,'stone');box('dark',0,g(0,45)+8,45,13,2,3.4);
  for(const q of[-1,1])k.tower(q*104,45,6,12,'stone');
  /* ---- north: the road from the hills, and the camp of whoever comes to Alphinos ---- */
  for(const[x,z]of[[-22,112],[22,112],[-34,96],[34,96],[-14,124],[14,124]]){const y=g(x,z);box('dark',x,y+1.6,z,6,3.2,5);box('fed',x,y+3.5,z,6.4,.6,5.4);block(x,z,6,5)}
  for(const x of[-8,8]){const y=g(x,104);box('gold',x,y+5,104,.3,10,.3);box('fed',x+1.3,y+8,104,2.4,3.2,.1)}k.lamp(-6,96,4);k.lamp(6,96,4);
  /* the hills: rocks and dark trees */
  for(let i=0;i<46;i++){const x=(rr()*2-1)*130,z=(rr()*2-1)*130;if(Math.abs(x)<104&&z<50&&z>-110)continue;if(Math.abs(x)<40&&z>80)continue;if(F.TR.road(x/150,z/150)<.05)continue;
   if(i%2)k.rock(x,z,1+rr()*2.2);else{const y=g(x,z),hh=3+rr()*5;box('dark',x,y+hh/2,z,.5,hh,.5);box('rock',x,y+hh+1,z,3+rr()*2,2.4,3);block(x,z,1,1)}}},
 env:{room:3,sky0:[.58,.36,.48],sky1:[.10,.06,.20],stars:.6,haze:.5,body:[-.7,.22,.10,.9],bodyC:[1.3,.85,.5],groundSky:[.22,.16,.20],
  fog:[.34,.22,.30],fogR:[50,185],moon:[-.4,.7,s*.4],lc:[1.15,.86,.78],spark:0,LC:[1.25,.95,.82,.22,.16,.30,.12,.08,.10],amb:[.32,.26,.32],sea:false,
  part:[1,.6,.3,.42],tints:{stone:[.74,.68,.70],ice:[.50,.38,.66],gold:[1.3,1.0,.42],dark:[.20,.17,.22],fed:[.62,.18,.70],snow:[1.6,.55,.14],rock:[.48,.44,.44]},tex:{ice:'steel',snow:'white'}}});
 return W};
const ALPHINOS=ALPHINOS_OF(1),ALPHINOS_N=ALPHINOS_OF(-1);

/* The Plain of Kesh, Aridaxx: a mile of golden grass between two camps, with four forts on the low rises and violet crystal breaking through the turf */
const KESH=makeWorld({seed:127,anchor:[0,104],
 roads:[[[0,.90],[0,.60],[.14,.30],[-.08,0],[.10,-.30],[0,-.60],[0,-.90]],[[.14,.30],[.47,.30]],[[-.08,0],[-.47,.08]],[[-.08,0],[.43,-.11]],[[.10,-.30],[-.37,-.31]],[[0,.60],[-.40,.56]],[[0,-.60],[.40,-.56]]],
 height(x,z,K){const a=K.a(x*.5+.5,z*.5+.5),b=K.b(x*.6,z*.6),f=K.b(x*3,z*3);
  let h=.05+.06*(a-.45)+.03*(b-.5)+.005*(f-.5);
  h+=sstep(.80,1.02,Math.abs(x)+.08*(a-.5))*.12*(.5+a);
  /* the four rises the forts stand on */
  for(const[cx,cz]of[[.47,.30],[-.47,.08],[.43,-.11],[-.37,-.31]])h=K.flat(h+.02*Math.exp(-((Math.hypot(x-cx,z-cz)/.12)**2)),x,z,cx,cz,.09,.075);
  const r=K.road(x,z);h=lerp(h,h*.7+.02,(1-sstep(.02,.05,r))*.4);
  h=K.flat(h,x,z,0,.76,.14,.05);h=K.flat(h,x,z,0,-.76,.14,.05);return h},
 colour(x,z,h,steep,K){const b=K.b(x*2.5,z*2.5),a=K.a(x*1.1,z*1.1+.4),f=K.a(x*6,z*6);let c=[176,150,84];const m=(q,k)=>{k=clamp(k);c=c.map((v,i)=>lerp(v,q[i],k))};
  m([132,140,70],(a-.5)*1.4);m([204,178,104],(b-.55)*1.4);m([150,124,72],(f-.5)*.5);m([96,86,80],sstep(.15,.38,steep));
  const cr=K.b(x*4+.3,z*4);if(cr>.68)m([150,120,196],(cr-.68)*2.2);return c},
 roadCol:[168,140,104],light:[-.5,.7,-.3],
 marks(put){for(const[x,z]of[[.47,.30],[-.47,.08],[.43,-.11],[-.37,-.31]]){put(x,z,.10,.06,.10,[.70,.62,.52]);put(x,z,.02,.10,.02,[.9,.8,.5])}
  put(0,.78,.14,.03,.10,[.56,.42,.66]);put(0,-.78,.14,.03,.10,[.40,.52,.70])},
 props(F,Kt){const k=kit(F,Kt),{box,block}=k,g=F.hAt;
  /* the forts: a square of wall round a tower, a gate facing the road */
  for(const[cx,cz]of[[.47,.30],[-.47,.08],[.43,-.11],[-.37,-.31]]){const X=cx*150,Z=cz*150,y=g(X,Z)-.3;
   for(const[dx,dz,w,d]of[[0,-11,22,1.6],[-11,0,1.6,22],[11,0,1.6,22]]){box('stone',X+dx,y+2.6,Z+dz,w,5.2,d);block(X+dx,Z+dz,w+.4,d+.4)}
   for(const q of[-1,1]){box('stone',X+q*7,y+2.6,Z+11,8,5.2,1.6);block(X+q*7,Z+11,8.4,2)}
   k.tower(X,Z-3,6,12,'stone');for(const[a,c]of[[-1,-1],[1,-1],[-1,1],[1,1]])box('stone',X+a*11,y+4,Z+c*11,2.4,8,2.4)}
  /* the two camps: rows of tents, the standards, and a palisade */
  for(const[sz,col]of[[1,'fed'],[-1,'ti']]){const Z0=sz*114;
   for(let i=-3;i<=3;i++)for(let j=0;j<2;j++){if(i===0)continue;const x=i*9,z=Z0+sz*(j*9-2),y=g(x,z);box('dark',x,y+1.4,z,5,2.8,5);box(col,x,y+3.2,z,5.4,.7,5.4);block(x,z,5,5)}
   for(const x of[-6,6]){const y=g(x,Z0-sz*10);box('gold',x,y+5,Z0-sz*10,.3,10,.3);box(col,x+1.3,y+8,Z0-sz*10,2.4,3.2,.1)}
   for(let x=-40;x<=40;x+=4)if(Math.abs(x)>8){const z=Z0-sz*16,y=g(x,z);box('rock',x,y+1.2,z,.6,2.4,.6)}k.lamp(-10,Z0-sz*14,4);k.lamp(10,Z0-sz*14,4)}
  /* the crystal of Kesh: violet shards through the grass, and lone trees */
  let r=71;const rr=()=>((r=(r*9301+49297)%233280)/233280);
  for(let i=0;i<60;i++){const x=(rr()*2-1)*126,z=(rr()*2-1)*100;if(F.TR.road(x/150,z/150)<.05)continue;if([[.47,.30],[-.47,.08],[.43,-.11],[-.37,-.31]].some(([a,b])=>Math.hypot(x/150-a,z/150-b)<.12))continue;
   if(i%3===0)k.spire(x,z,1+rr()*2.4,'ice');else if(i%3===1)k.rock(x,z,.8+rr()*1.6);else{const y=g(x,z),hh=4+rr()*4;box('dark',x,y+hh/2,z,.5,hh,.5);box('fed',x,y+hh+1.2,z,3.4+rr()*2,2.8,3.4);block(x,z,1,1)}}},
 env:{room:3,sky0:[.70,.62,.56],sky1:[.30,.34,.56],stars:0,haze:.5,body:[.6,.5,.08,.8],bodyC:[1.3,1.1,.8],groundSky:[.40,.36,.26],
  fog:[.62,.58,.52],fogR:[60,210],moon:[-.5,.7,-.3],lc:[1.25,1.1,.9],spark:0,LC:[1.3,1.15,.95,.25,.28,.40,.14,.12,.10],amb:[.40,.38,.40],sea:false,
  part:[1,.95,.8,.3],tints:{stone:[.82,.76,.66],ice:[.70,.55,1.1],fed:[.50,.62,.30],ti:[.30,.42,.70],dark:[.24,.20,.18],gold:[1.3,1.0,.45],rock:[.56,.50,.44]},tex:{ice:'white'}}});

/* Carax in 1826, the mining world under Sagittarius A*: not the Bastion's avenue but the fields beyond it, the ridges where the settlers
   lived and died, the old mine heads, and the shrine the Cult of Zark raised in the south */
const CARAXF=(()=>{
 const ROADS=[[[0,.90],[0,.52],[-.20,.24],[-.10,-.10],[0,-.46],[0,-.78]],[[0,.52],[.30,.30],[.36,-.04],[.18,-.36],[0,-.46]],[[-.20,.24],[-.62,.30]],[[.36,-.04],[.70,-.10]],[[-.10,-.10],[-.56,-.30]]];
 const crack=(x,z,K)=>{const v=Math.abs(K.a(x*1.9+.1,z*1.9)-.5),u=Math.abs(K.b(x*3.1,z*3.1+.2)-.5);return Math.min(v*2.2,u*1.6)};
 const W=makeWorld({seed:131,anchor:[0,104],roads:ROADS,
 height(x,z,K){const a=K.a(x*.5+.5,z*.5+.5),b=K.b(x*.9,z*.9),f=K.b(x*3.4,z*3.4),rg=1-Math.abs(2*K.a(x*1.3+.4,z*1.3)-1);
  let h=.05+.06*(a-.45)+.03*(b-.5)+.008*(f-.5);
  /* the ridges the settlers farmed between, long and dark */
  h+=.07*rg*rg*rg*sstep(.15,.5,Math.abs(x));
  const e=Math.pow(Math.pow(Math.abs(x),5)+Math.pow(Math.abs(z),5),.2)+.06*(a-.5);h+=sstep(.72,1.0,e)*.17*(.5+a);
  const r=K.road(x,z);h=lerp(h,.05+.02*(a-.45),(1-sstep(.02,.06,r))*.7);
  /* the settlement, the landing and the shrine's ground */
  h=K.flat(h,x,z,-.30,.10,.12,.06);h=K.flat(h,x,z,0,.72,.15,.05);h=K.flat(h,x,z,0,-.70,.20,.06);return h},
 colour(x,z,h,steep,K){const b=K.b(x*2.4,z*2.4),a=K.a(x*1.2+.3,z*1.2),f=K.a(x*5.4,z*5.4+.4);let c=[88,76,74];const m=(q,k)=>{k=clamp(k);c=c.map((v,i)=>lerp(v,q[i],k))};
  m([112,92,84],(b-.5)*1.2);m([60,50,54],sstep(.56,.74,a)*.8);m([78,66,66],(f-.5)*.6);m([46,40,44],sstep(.15,.38,steep));
  /* the settlers' fields, red-brown and ploughed in strips */
  if(Math.hypot(x+.30,z-.10)<.22&&Math.abs(Math.sin(x*70))<.4)m([116,70,52],.4);
  /* the shrine's ground: black glass in rings */
  const q=Math.hypot(x,z+.70);if(q<.2){m([24,18,22],.9);if(Math.abs(Math.sin(q*80))<.08)m([180,40,20],.6)}
  const d=crack(x,z,K),r=K.road(x,z);if(r>.05&&q>.22&&d<.018){const k=1-d/.018;c=[lerp(c[0],255,k),lerp(c[1],110,k),lerp(c[2],36,k)]}return c},
 roadCol:[96,82,80],light:[0,.7,-.7],
 marks(put){put(0,-.72,.06,.18,.06,[.10,.08,.10]);put(0,-.72,.012,.30,.012,[.9,.2,.1]);for(const[x,z]of[[-.36,.14],[-.24,.04],[-.30,.20]])put(x,z,.04,.03,.04,[.6,.6,.66]);
  for(const[x,z]of[[.44,.20],[-.58,-.20],[.56,-.36]])put(x,z,.012,.10,.012,[.5,.45,.4]);put(0,.72,.10,.01,.10,[.5,.52,.58])},
 props(F,Kt){const k=kit(F,Kt),{box,block,tube}=k,g=F.hAt;
  /* ---- the shrine of Zark: a black spire in a ring of obelisks, red fire in its heart ---- */
  {const X=0,Z=-110,y=g(X,Z)-.4;box('dark',X,y+2,Z,24,4,24);box('dark',X,y+5,Z,16,2,16);box('dark',X,y+16,Z,5,22,5);box('dark',X,y+30,Z,2.4,8,2.4);box('snow',X,y+34.6,Z,1.2,1.6,1.2);
   box('snow',X,y+6.2,Z,10,.5,10);F.lamps.push([X,y+8,Z]);F.lamps.push([X,y+35,Z]);F.masts.push([X,y+36,Z]);block(X,Z,25,25);
   for(let i=0;i<10;i++){const a=i/10*Math.PI*2,ox=X+Math.sin(a)*24,oz=Z+Math.cos(a)*24,oy=g(ox,oz);box('dark',ox,oy+6,oz,1.6,12,1.6);box('snow',ox,oy+12.6,oz,.9,1,.9);F.lamps.push([ox,oy+13,oz]);block(ox,oz,1.8,1.8)}
   for(const q of[-1,1]){const px=X+q*9,pz=Z+34,py=g(px,pz);box('dark',px,py+8,pz,3,16,3);box('snow',px,py+16.4,pz,1.6,.8,1.6);block(px,pz,3,3)}}
  /* ---- the settlement: the domes the settlers lived in, some of them broken open ---- */
  for(const[x,z,R]of[[-54,21,6],[-36,6,5],[-45,30,4.5],[-62,4,4],[-30,24,3.5]])k.dome(x,z,R,'iron',1);
  for(const[x,z]of[[-44,-2],[-58,32]]){const y=g(x,z);box('rock',x,y+.8,z,4,1.6,3);box('iron',x+1,y+1.6,z,2,.6,2.4)}
  /* ---- the old mine heads: lattice towers over the shafts ---- */
  for(const[x,z]of[[66,30],[-87,-30],[84,-54],[40,66]]){const y=g(x,z);for(const[a,c]of[[-1,-1],[-1,1],[1,-1],[1,1]])tube(x+a*2,z+c*2,y-.4,y+14,.25);box('iron',x,y+14,z,5,.6,5);box('iron',x,y+16,z,1.4,4,1.4);box('lit',x,y+17.5,z,.8,.8,.8);F.masts.push([x,y+19,z]);box('dark',x,y+.4,z,6,.8,6);block(x,z,6,6)}
  /* ---- the Chompy landing, north ---- */
  {const y=g(0,108);box('iron',0,y-.1,108,40,.3,34);for(const q of[-1,1])box('lit',q*19.8,y+.1,108,.4,.15,32);
   for(const[x,z]of[[-12,112],[12,112]]){const yy=g(x,z);box('ice',x,yy+3,z,7,4,15);box('gold',x,yy+5.4,z,4,1,10);box('lit',x,yy+3,z-7.6,4,.5,.06);block(x,z,8,16)}
   for(const x of[-6,6]){box('gold',x,y+5,92,.3,10,.3);box('fed',x+1.3,y+8,92,2.4,3.2,.1)}k.lamp(-14,90,4);k.lamp(14,90,4)}
  /* ---- the ridges: black rock spires and boulders ---- */
  let r=83;const rr=()=>((r=(r*9301+49297)%233280)/233280);
  for(let i=0;i<54;i++){const x=(rr()*2-1)*128,z=(rr()*2-1)*128;if(Math.hypot(x,z+110)<40)continue;if(Math.abs(x)<26&&z>84)continue;if(Math.hypot(x+45,z-15)<30)continue;if(F.TR.road(x/150,z/150)<.05)continue;
   if(i%3)k.rock(x,z,1+rr()*2.6);else k.spire(x,z,1.4+rr()*2.4,'rock')}},
 env:{room:5,sky0:[.48,.08,.05],sky1:[.06,.005,.01],stars:1,haze:.5,body:[.4,.34,.13,1],bodyC:[1.4,.70,.32],groundSky:[.14,.04,.04],
  fog:[.20,.06,.05],fogR:[45,185],moon:[0,.7,-.7],lc:[1.1,.62,.46],spark:0,LC:[1.15,.66,.50,.18,.08,.10,.10,.05,.05],amb:[.26,.18,.20],sea:false,
  part:[1,.45,.2,.45],tints:{stone:[.42,.38,.40],dark:[.08,.07,.09],iron:[.40,.38,.42],gold:[1.2,.9,.4],rock:[.36,.30,.30],ice:[.40,.30,.56],fed:[.62,.18,.70],snow:[1.7,.22,.08]},tex:{snow:'white',ice:'steel',dark:'iron'}}});
 return W})();

/* Timpur Prime, at the far edge of the galaxy, in 2000: the white city of the Republic, its canals of teal water, and the Senate under its dome
   at the south end of the Consul's Way. The Chompy Empire comes down on the parade ground to the north */
const TIMPUR=makeWorld({seed:149,anchor:[0,-66],
 roads:[[[0,.90],[0,.48],[-.26,.20],[-.24,-.20],[0,-.52],[0,-.74]],[[0,.48],[.26,.20],[.24,-.20],[0,-.52]],[[-.26,.20],[-.68,.24]],[[.26,.20],[.68,.16]],[[-.24,-.20],[-.62,-.30]],[[.24,-.20],[.62,-.34]]],
 wet:(x,z)=>(Math.abs(z-.02-.015*Math.sin(x*6))<.028||Math.abs(Math.abs(x)-.46)<.024&&z<.0&&z>-.62)&&Math.abs(Math.abs(x)-.25)>.045&&Math.abs(z+.25)>.04,
 height(x,z,K){const a=K.a(x*.5+.5,z*.5+.5),b=K.b(x*.6,z*.6);let h=.05+.05*(a-.45)+.02*(b-.5);
  h+=sstep(.70,1.0,Math.max(Math.abs(x),Math.abs(z)*1.05))*.14*(.4+a);
  if(TIMPUR_WET(x,z))h=-.02;
  h=K.flat(h,x,z,0,-.62,.30,.065);h=K.flat(h,x,z,0,.70,.16,.055);return h},
 colour(x,z,h,steep,K){const b=K.b(x*2.4,z*2.4),a=K.a(x*1.3,z*1.3+.2);let c=[80,132,128];const m=(q,k)=>{k=clamp(k);c=c.map((v,i)=>lerp(v,q[i],k))};
  m([120,96,168],sstep(.58,.74,a)*.6);m([120,170,150],(b-.55)*1.3);m([70,76,96],sstep(.18,.40,steep));
  /* the white paving of the city and the Senate square */
  const city=Math.max(Math.abs(x)/.64,Math.abs(z+.20)/.46);m([212,214,216],(1-sstep(.92,1.0,city))*.8);
  if(Math.max(Math.abs(x)/.30,Math.abs(z+.62)/.20)<1){m([228,226,218],.9);if(Math.abs(Math.sin(x*50))<.05||Math.abs(Math.sin(z*50))<.05)m([60,180,170],.5)}
  if(h<0)m([30,124,128],1);return c},
 roadCol:[226,222,210],light:[.3,.6,-.6],
 marks(put){put(0,-.70,.36,.10,.12,[.90,.90,.88]);put(0,-.70,.10,.14,.10,[.9,.92,.9]);put(0,-.70,.03,.04,.03,[.3,.9,.85],.16);for(const x of[-.3,.3])put(x,-.58,.04,.18,.04,[.86,.86,.84]);
  for(const bx of[-.25,.25])put(bx,.02,.06,.012,.10,[.8,.8,.78]);put(0,.70,.06,.03,.06,[.56,.42,.66])},
 props(F,Kt){const k=kit(F,Kt),{box,block}=k,g=F.hAt;
  /* ---- the Senate of the Republic: a colonnade, the teal dome, the two spires of the Consuls ---- */
  {const X=0,Z=-112,y=g(X,Z)-.4;box('stone',X,y+7,Z,60,14,22);box('stone',X,y+14.6,Z,62,1.2,23);for(let x=-28;x<=28;x+=3.5)box('stone',x,y+7,Z+11.8,1.1,14,1.1);
   for(let x=-26;x<=26;x+=7)box('lit',x,y+8,Z+11.05,1.6,6,.06);box('lit',X,y+5,Z+11.1,6,9,.08);F.lamps.push([X,y+5,Z+14]);block(X,Z,62,24);
   k.dome(X,Z-2,11,'ice',1);box('gold',X,y+27,Z-2,1.2,4,1.2);F.masts.push([X,y+30,Z-2]);
   for(const q of[-1,1]){k.spire(q*45,Z-6,7,'stone');box('ice',q*45,y+37,Z-6,1,4,1)}
   for(const x of[-18,-9,9,18]){box('gold',x,y+12,Z+12.2,.3,6,.3);box('ice',x,y+10,Z+12.25,2.6,5,.1)}}
  /* ---- the white city: terraced halls with teal roofs ---- */
  let r=43;const rr=()=>((r=(r*9301+49297)%233280)/233280);
  for(let i=0;i<70;i++){const x=(rr()*2-1)*94,z=-86+rr()*120;if(Math.abs(x)<12)continue;if(F.TR.road(x/150,z/150)<.045||TIMPUR_WET(x/150,z/150)||TIMPUR_WET(x/150+.03,z/150)||TIMPUR_WET(x/150-.03,z/150)||TIMPUR_WET(x/150,z/150+.03)||TIMPUR_WET(x/150,z/150-.03))continue;if(Math.hypot(x,z+110)<40)continue;
   const y=g(x,z),w=5+rr()*6,h=5+rr()*12;box('stone',x,y+h/2,z,w,h,w);box('ice',x,y+h+.6,z,w*.85,1.2,w*.85);if(rr()>.5){box('stone',x,y+h+2.6,z,w*.5,3,w*.5);box('ice',x,y+h+4.4,z,w*.55,.6,w*.55)}
   for(const q of[-1,1])if(rr()>.35)box('lit',x+q*(w/2+.02),y+h*.6,z,.06,1.4,w*.45);block(x,z,w+.4,w+.4)}
  /* the bridges over the canal, and lamps along the Consul's Way */
  for(const bx of[-.25,.25]){const X=bx*150,Z=3;box('stone',X,1.5,Z,8,1,16);for(const q of[-1,1])box('ice',X+q*3.8,2.3,Z,.4,.8,16)}
  for(let z=64;z>=-90;z-=22)for(const q of[-1,1])k.lamp(q*10,z,5);
  /* the Republic's guard posts, and the Chompy landing on the parade ground */
  for(const[x,z,r]of[[-20,-30,0],[20,-30,0],[0,-44,0]])k.crate(x,z,'ice',r);
  for(const[x,z]of[[-12,112],[12,112]]){const y=g(x,z);box('fed',x,y+3,z,7,4,15);box('gold',x,y+5.4,z,4,1,10);box('lit',x,y+3,z-7.6,4,.5,.06);block(x,z,8,16)}
  for(const x of[-6,6]){const y=g(x,94);box('gold',x,y+5,94,.3,10,.3);box('fed',x+1.3,y+8,94,2.4,3.2,.1)}
  for(let i=0;i<26;i++){const x=(rr()*2-1)*128,z=(rr()*2-1)*128;if(Math.abs(x)<100&&z<40&&z>-130)continue;if(Math.abs(x)<30&&z>80)continue;if(F.TR.road(x/150,z/150)<.05)continue;k.spire(x,z,1.2+rr()*2,'ice')}},
 env:{room:3,sky0:[.30,.50,.62],sky1:[.04,.06,.16],stars:.9,haze:.6,body:[-.5,.40,.20,.4],bodyC:[.60,.80,1.0],groundSky:[.14,.22,.24],
  fog:[.24,.36,.40],fogR:[55,190],moon:[.3,.6,-.6],lc:[.92,1.0,1.08],spark:0,LC:[1.05,1.12,1.18,.16,.30,.36,.10,.14,.16],amb:[.30,.34,.38],sea:false,
  part:[.6,1,.95,.32],tints:{stone:[.92,.92,.90],ice:[.24,.78,.74],gold:[1.3,1.0,.45],fed:[.62,.18,.70],dark:[.22,.24,.28],rock:[.50,.52,.56]},tex:{ice:'steel',stone:'noise'}}});
function TIMPUR_WET(x,z){return TIMPUR.wet(x,z)}
Object.assign(TERRAIN,{alphinos:ALPHINOS,alphinosN:ALPHINOS_N,kesh:KESH,caraxF:CARAXF,timpur:TIMPUR});

/* ---------- Alt-Zerry: the frozen world circling M31*, the black hole at the heart of the Andromeda Galaxy (NOSTRAVECTOR Remastered).
   Nobody has ever claimed it. Only Darius Ancin's last cutscene comes here (js/tyrotaronus.js): a plain of blue-white ice and
   frost-split rock under M31*, thirty times the mass of Sagittarius A*, in its disc of violet fire ---------- */
const ALTZERRY=makeWorld({seed:163,anchor:[0,0],roads:[],
 height(x,z,K){const a=K.a(x*.5+.5,z*.5+.5),b=K.b(x*.9,z*.9),rg=1-Math.abs(2*K.a(x*1.4+.3,z*1.4)-1);
  let h=.05+.05*(a-.45)+.025*(b-.5)+.06*rg*rg*sstep(.25,.7,Math.hypot(x,z));
  h+=sstep(.55,1.0,Math.max(Math.abs(x),Math.abs(z)))*.18*(.4+a);return h},
 colour(x,z,h,steep,K){const b=K.b(x*2.8,z*2.8),a=K.a(x*1.1+.2,z*1.1);let c=[206,212,236];const m=(q,k)=>{k=clamp(k);c=c.map((v,i)=>lerp(v,q[i],k))};
  m([150,150,196],(.5-b)*1.3);m([228,230,248],(a-.55)*1.6);m([84,80,110],sstep(.14,.36,steep));return c},
 light:[0,.5,-.8],
 props(F,Kt){const k=kit(F,Kt),g=F.hAt;
  /* ice spires and frost-split rock across the plain, none close to where Tyrotaronus stands */
  let r=29;const rr=()=>((r=(r*9301+49297)%233280)/233280);
  for(let i=0;i<46;i++){const x=(rr()*2-1)*130,z=(rr()*2-1)*130;if(Math.hypot(x,z)<16)continue;if(rr()<.6)k.spire(x,z,1.4+rr()*3.4);else k.rock(x,z,.8+rr()*2.4)}
  /* and one great split spire on the ridge behind him, black against the disc */
  k.spire(-6,-46,7,'rock');k.spire(9,-58,5,'ice')},
 env:{room:5,sky0:[.26,.16,.42],sky1:[.02,.01,.05],stars:1.5,haze:.35,body:[0,.36,.17,1],bodyC:[.95,.80,1.45],groundSky:[.14,.12,.22],
  fog:[.13,.10,.20],fogR:[50,210],moon:[0,.5,-.8],lc:[.86,.80,1.12],spark:.6,LC:[.95,.92,1.25,.22,.18,.34,.10,.09,.16],amb:[.26,.25,.36],sea:false,
  part:[.85,.82,1,.4],tints:{ice:[.62,.66,.98],rock:[.30,.28,.38],stone:[.80,.80,.92]},tex:{ice:'noise'}}});
Object.assign(TERRAIN,{altzerry:ALTZERRY});
