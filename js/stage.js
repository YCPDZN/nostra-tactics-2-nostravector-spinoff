'use strict';
/* unit info portraits: [height looked at, distance], in model units (height 1). The wanderer's suit is taller than their face;
   Tyrotaronus's head stands on a long neck, with horns and a crest above it */
const PORTRAIT_CAM={wanderer:[.82,1.15],tyrotaronus:[.89,.84],apolinothanatus:[.87,.88]};
/* sides: 'b' is the player's (blue), 'r' the enemy (red), and 'y' a third army (yellow) that fights both, for three-way battles.
   sc picks a side's value from the blue, red and yellow ones */
const SIDES=['b','r','y'],sc=(side,b,r,y)=>side==='b'?b:side==='y'?y:r;
/* Campaign scenery, drawn with the menu's renderer: the set for each battle's title card and cutscene (the Ross Sea pier,
   Parliament Square in New London) and the 3D briefing map. A stage is a plain object on st.stage: its `view` says
   whether to draw the set or the map, and its `set` which battle's. */

/* ---------- the Ross Sea, in map units: x -1..1 west to east, z -1..1 sea to ice ---------- */
const ROSS={
 roads:[[[.05,1],[0,.62],[-.12,.45],[-.38,.30],[-.38,-.02],[-.20,-.20],[.10,-.31],[.30,-.40],[.30,-.50]],[[0,.62],[.32,.46],[.42,.28],[.42,-.02],[.38,-.22],[.30,-.40]],[[-.38,-.02],[-.64,-.20]],[[.32,.46],[.72,.58]]],
 bridges:[-.38,.42],
 make(){
  const n1=Paint.fbm(128,3,5),n2=Paint.fbm(128,9,4),nz=(a,u,v)=>{u=((u%1)+1)%1*128;v=((v%1)+1)%1*128;const i=u|0,j=v|0,f=u-i,g=v-j,k=(p,q)=>a[(q&127)*128+(p&127)];return lerp(lerp(k(i,j),k(i+1,j),f),lerp(k(i,j+1),k(i+1,j+1),f),g)};
  const crev=x=>.13+.09*Math.sin(x*2.7+.5)+.05*(nz(n2,x*.6,.3)-.5),bump=(x,c)=>1-sstep(.06,.10,Math.abs(x-c));
  const sea=(x,z)=>sstep(-.46,-.56,z+.16*(nz(n1,x*.5+.2,.7)-.5));
  const H=(x,z)=>{const a=nz(n1,x*.5+.5,z*.5+.5),b=nz(n2,x*.5,z*.5),rg=1-Math.abs(2*nz(n1,x*.8+.1,z*.8+.4)-1);
   let h=.035+.10*(a-.45)+.035*(b-.5);
   h+=sstep(.50,1.02,Math.abs(x)+.10*(a-.5))*sstep(-.50,.15,z)*(.10+.46*rg*rg)+sstep(.62,1.0,z)*sstep(.16,.5,Math.abs(x-.02))*(.08+.30*rg*rg);
   const d=Math.abs(z-crev(x)),br=Math.max(bump(x,-.38),bump(x,.42));h-=(1-sstep(.028,.075,d+.02*(b-.5)))*(1-br)*.26;if(br>0)h=lerp(h,.045,br*(1-sstep(.05,.12,d)));
   h=lerp(h,-.10,sea(x,z));
   const t=1-sstep(.15,.30,Math.hypot(x-.30,(z+.40)*1.3));return lerp(h,.030,t*(1-sea(x,z)*.0))};
  const seg=(x,z,a,b)=>{const ux=b[0]-a[0],uz=b[1]-a[1],t=clamp(((x-a[0])*ux+(z-a[1])*uz)/(ux*ux+uz*uz));return Math.hypot(x-a[0]-ux*t,z-a[1]-uz*t)};
  const road=(x,z)=>{let d=9;for(const r of ROSS.roads)for(let i=0;i<r.length-1;i++)d=Math.min(d,seg(x,z,r[i],r[i+1]));return d};
  ROSS.h=(x,z)=>Math.max(H(x,z),sea(x,z)>.5?-.012:-9);
  /* colour map */
  const N=384,c=document.createElement('canvas');c.width=c.height=N;const X=c.getContext('2d'),im=X.createImageData(N,N),L=V3.nrm([-.6,.65,-.5]);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i+.5)/N*2-1,z=(j+.5)/N*2-1,e=.008,h=H(x,z),dx=(H(x+e,z)-h)/e,dz=(H(x,z+e)-h)/e,nn=V3.nrm([-dx,1,-dz]),lit=.50+.62*Math.max(0,V3.dot(nn,L)),steep=1-nn[1],b=nz(n2,x*2.3,z*2.3),s=sea(x,z);
   let col=[222,234,246];const mix=(q,k)=>{k=clamp(k);col=col.map((v,m)=>lerp(v,q[m],k))};
   mix([176,196,220],(.5-b)*1.2);mix([116,160,196],sstep(-.005,-.10,h));mix([34,66,104],sstep(-.07,-.2,h));mix([62,68,80],sstep(.16,.42,steep)*(.45+b*.8));
   const r=road(x,z);mix([142,146,156],(1-sstep(.012,.022,r))*.75);mix([104,110,124],(1-sstep(.003,.006,Math.abs(r-.010)))*.5);
   const t=Math.max(Math.abs(x-.30)/.15,Math.abs(z+.40)/.085);mix([70,78,92],(1-sstep(.94,1.02,t))*.85);mix([222,160,60],(1-sstep(.01,.03,Math.abs(t-.93)))*.6);
   if(s>.0){const fl=sstep(.60,.66,nz(n2,x*1.2+.3,z*1.2)*.75+nz(n1,x*2,z*2)*.35);mix([10,26,44],s);mix([170,196,216],s*fl*.9);mix([206,224,238],sstep(.2,.5,s)*sstep(.8,.5,s)*.8)}
   const k=s>.6?1:lit*1.05;im.data.set([col[0]*k,col[1]*k,col[2]*k,255],(j*N+i)*4)}
  X.putImageData(im,0,0);ROSS.tex=c;return c},
 /* pier, ferry, terminal, station, rover and the ice bridges */
 marks(put){put(.30,-.60,.035,.02,.26,[.35,.38,.44],.004);put(.365,-.70,.075,.05,.22,[.20,.24,.34],-.01);put(.365,-.72,.06,.05,.12,[.72,.76,.82],.04);put(.365,-.74,.025,.05,.025,[.8,.25,.2],.09);
  put(.22,-.41,.06,.05,.05,[.62,.66,.74]);put(.39,-.42,.05,.035,.06,[.5,.55,.64]);put(.23,-.36,.012,.16,.012,[.7,.3,.25]);put(.10,.88,.09,.05,.07,[.78,.45,.25]);put(.0,.90,.05,.04,.05,[.62,.66,.74]);put(-.03,.84,.012,.14,.012,[.7,.7,.75]);put(.74,.60,.06,.035,.04,[.75,.6,.25],0,.5);
  for(const bx of ROSS.bridges)put(bx,.13+.09*Math.sin(bx*2.7+.5),.07,.012,.13,[.62,.74,.86],.0)}};

/* ---------- New London around Parliament Square, same units: the Thames runs across the far side, the south bank beyond it ---------- */
const LONDON={
 roads:[[[-.26,-.20],[.08,-.20],[.08,.12],[-.26,.12],[-.26,-.20]],[[-.10,.12],[-.13,.55],[-.10,1]],[[-.26,.04],[-.60,.24],[-1,.30]],[[-1,-.36],[-.30,-.28],[-.26,-.20]],
  [[.08,-.20],[.62,-.20],[.70,-.30]],[[.08,.12],[.55,.34],[1,.40]],[[-.13,.55],[-.62,.62],[-1,.70]],[[-.13,.55],[.40,.70],[1,.78]],[[.55,.34],[.50,.70]],[[-.60,.24],[-.62,.62]],
  [[-.32,-.28],[-.32,-.84]],[[.70,-.30],[.70,-.86]],[[-1,-.80],[-.32,-.84],[.70,-.86],[1,-.84]]],
 river:x=>-.56+.05*Math.sin(x*2.4+.3),
 bridges:[-.32,.70],
 make(){
  const n1=Paint.fbm(128,7,4),nz=(u,v)=>{u=((u%1)+1)%1*127;v=((v%1)+1)%1*127;return n1[(v|0)*128+(u|0)]};
  const seg=(x,z,a,b)=>{const ux=b[0]-a[0],uz=b[1]-a[1],t=clamp(((x-a[0])*ux+(z-a[1])*uz)/(ux*ux+uz*uz));return Math.hypot(x-a[0]-ux*t,z-a[1]-uz*t)};
  const road=(x,z)=>{let d=9;for(const r of LONDON.roads)for(let i=0;i<r.length-1;i++)d=Math.min(d,seg(x,z,r[i],r[i+1]));return d};
  const wet=(x,z)=>Math.abs(z-LONDON.river(x))<.10,green=(x,z)=>Math.abs(x+.09)<.13&&Math.abs(z+.04)<.11,
   park=(x,z)=>z<-.70&&z>-.80&&Math.abs(x-.2)<.35,pal=(x,z)=>Math.abs(x-.19)<.36&&Math.abs(z+.33)<.07;
  /* city blocks: one flat roof per cell, kept back from the streets and the river */
  const cell=.075,roof=(x,z)=>{const i=Math.floor(x/cell),j=Math.floor(z/cell),k=nz(i*.131+.05,j*.173+.07);return .035+.075*k*k+(Math.abs(i*7+j*3)%5===0?.04:0)};
  const H=(x,z)=>{if(wet(x,z))return -.07;const r=road(x,z);if(r<.026||green(x,z)||park(x,z)||pal(x,z)||Math.abs(z-LONDON.river(x))<.125)return .012;
   const fx=((x/cell)%1+1)%1,fz=((z/cell)%1+1)%1;if(fx<.12||fz<.12)return .012;return roof(x,z)};
  LONDON.h=H;LONDON.road=road;
  const N=384,c=document.createElement('canvas');c.width=c.height=N;const X=c.getContext('2d'),im=X.createImageData(N,N);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i+.5)/N*2-1,z=(j+.5)/N*2-1,h=H(x,z),b=nz(x*3.1,z*3.1),r=road(x,z);
   let col=[92,96,108];const mix=(q,k)=>{k=clamp(k);col=col.map((v,m)=>lerp(v,q[m],k))};
   if(h>.02){const k=nz(Math.floor(x/cell)*.37,Math.floor(z/cell)*.41);mix([150,148,150],k);mix([196,204,216],.35+.3*b);mix([120,84,70],k>.62?.5:0)}
   else{mix([58,62,72],1);mix([84,88,100],(1-sstep(.010,.024,r)));mix([226,190,120],(1-sstep(.002,.004,Math.abs(r-.017)))*.55)}
   if(green(x,z)||park(x,z))mix([70,104,74],.9);
   if(wet(x,z)){const d=Math.abs(z-LONDON.river(x))/.10;mix([28,62,104],1);mix([96,140,184],sstep(.7,1,d)*.6+sstep(.55,.8,nz(x*6,z*20))*.35)}
   im.data.set([col[0],col[1],col[2],255],(j*N+i)*4)}
  X.putImageData(im,0,0);LONDON.tex=c;return c},
 /* the Palace of Westminster and its clock tower, the bridges, and the transport waiting on the south bank */
 marks(put){put(.20,-.33,.62,.06,.08,[.78,.64,.44]);put(-.08,-.33,.05,.22,.05,[.84,.70,.48]);put(-.08,-.33,.065,.02,.065,[1,.85,.5],.18);put(.48,-.33,.06,.13,.06,[.78,.64,.44]);
  for(const bx of LONDON.bridges)put(bx,LONDON.river(bx),.06,.014,.28,[.58,.62,.70],.0);
  put(.20,-.75,.16,.03,.06,[.62,.68,.78],.012);put(.20,-.75,.03,.05,.03,[.3,.9,.55],.04)}};
const TERRAIN={ross:ROSS,london:LONDON};

function makeStage(K){
 const{gl,G,P,Pspr,T,CAST,mesh}=K,NO=[0,0,0];
 const FQ=`out vec2 u;void main(){u=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(u*2.-1.,.9999,1.);}`;
 /* polar night with an aurora, or the briefing room's dark */
 const Psky=G.program(FQ,`in vec2 u;out vec4 o;uniform sampler2D uN;uniform float uT,uHz,uAsp,uYaw;uniform int uRoom;uniform vec3 uC0,uC1,uBodyC,uGround;uniform vec4 uBody;uniform float uSt,uHaze;
 float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
 void main(){
  /* room 4: inside Archiostal's Sanctum Ring. Black space beyond a glass canopy of gold ribs and mullions, Malana
     half-lit beyond it, and the far side of the ring curving up ahead and behind: gardens, its winding river, the lights
     of other districts and the hull walls along its edges, fading into the station's blue-grey haze */
  /* room 5: the red sky of Carax, under Sagittarius A*: the black hole's shadow, its thin photon ring, the accretion disc
     across it (brighter on the side turning towards you) and the disc's far side lensed up over the top. A violet body colour
     (bluer than it is red) makes it M31*, over Alt-Zerry, whose disc burns violet */
  if(uRoom==5){float y=u.y-uHz;float x=(u.x-.5)*uAsp+uYaw;if(y<0.){o=vec4(uGround,1.);return;}
   vec3 c=mix(uC0,uC1,smoothstep(-.02,.6,y));vec2 s=floor(vec2(x*190.,y*190.));c+=step(.996,h2(s))*h2(s+3.)*smoothstep(.15,.4,y)*uSt*vec3(1.,.8,.7);
   float n=texture(uN,vec2(x*.10+uT*.003,y*.6)).r;c+=uC0*uHaze*smoothstep(.45,.8,n)*smoothstep(.5,.0,y);
   float bx=mod(x-uBody.x+3.1416,6.2832)-3.1416;vec2 q=vec2(bx,y-uBody.y);float R=uBody.z,d=length(q);
   float tilt=.16,dy=q.y+q.x*tilt,dsk=abs(dy)/(R*.22),rr=length(vec2(q.x,dy*4.2));
   float disc=smoothstep(1.,.0,dsk)*smoothstep(R*1.05,R*1.25,rr)*smoothstep(R*5.2,R*1.6,rr);float dop=1.+.8*clamp(-q.x/(R*3.),-1.,1.);
   float sw=texture(uN,vec2(atan(dy*4.2,q.x)*.6-uT*.02,rr*1.5)).r;bool vi=uBodyC.b>uBodyC.r;vec3 dc=mix(vi?vec3(.58,.36,1.):vec3(1.,.42,.12),vi?vec3(.9,.86,1.):vec3(1.,.9,.7),smoothstep(R*2.4,R*1.1,rr))*(.6+.6*sw);
   float lens=smoothstep(R*1.9,R*1.3,abs(d-R*1.45))*smoothstep(.0,R*.4,q.y-abs(q.x)*.15)*.55;
   c+=uBodyC*exp(-max(d-R,0.)*7.)*.35*uBody.w;c+=dc*lens*(.7+.5*sw);
   c=mix(c,vec3(0.),smoothstep(R,R*.97,d));c+=(vi?vec3(.85,.8,1.):vec3(1.,.85,.6))*smoothstep(R*.07,0.,abs(d-R*1.03))*1.2;
   c+=dc*disc*dop*1.3*(dy<0.?1.:smoothstep(R*.98,R*1.02,d));
   o=vec4(c,1.);return;}
  if(uRoom==4){float y=u.y-uHz;float x=(u.x-.5)*uAsp+uYaw;if(y<0.){o=vec4(uGround,1.);return;}
   vec3 c=mix(vec3(.020,.026,.050),uC1,smoothstep(.0,.6,y));vec2 s=floor(vec2(x*190.,y*190.));c+=step(.995,h2(s))*h2(s+3.)*smoothstep(.06,.3,y)*uSt*vec3(.8,.85,1.);
   float gb=exp(-pow((y-.46-.10*sin(x*.55))/.07,2.));c+=gb*.06*vec3(.7,.75,1.)*(.5+texture(uN,vec2(x*.25,y*.8)).r);
   float bx=mod(x-uBody.x+3.1416,6.2832)-3.1416;vec2 bd=vec2(bx,y-uBody.y);float d=length(bd);
   if(d<uBody.z){float z=sqrt(max(0.,1.-d*d/(uBody.z*uBody.z)));float lit=smoothstep(-.25,.35,bd.x/uBody.z*.8+bd.y/uBody.z*.3+.15);
    float band=.75+.25*texture(uN,vec2(bx*.6,bd.y*2.2/uBody.z)).r;c=mix(c,uBodyC*band*(.08+.92*lit)*(.45+.55*z),smoothstep(uBody.z,uBody.z*.97,d));}
   c+=uBodyC*uBody.w*exp(-max(d-uBody.z,0.)*9.)*.35;
   float a=mod(x/1.7+3.1416,6.2832)-3.1416,sa=abs(a)<1.5708?a:(a>0.?a-3.1416:a+3.1416),rw=.46*(1.-.3*smoothstep(0.,.8,y)),p=sa/rw;
   if(abs(p)<1.){float n=texture(uN,vec2(sa*2.,y*2.6)).r,m=texture(uN,vec2(sa*7.,y*9.)).r;vec3 g=mix(vec3(.17,.32,.19),vec3(.33,.46,.26),n*.8+m*.3);
    g=mix(g,vec3(.30,.48,.58),1.-smoothstep(.04,.09,abs(p-.38*sin(y*11.+1.))));
    g+=step(.985,h2(floor(vec2(p*46.,y*140.))))*vec3(1.,.8,.45)*.9*(1.-smoothstep(.0,.15,abs(abs(p)-.55)));
    float wall=smoothstep(.80,.86,abs(p));g=mix(g,vec3(.20,.22,.27)+step(.8,h2(floor(vec2(p*90.,y*260.))))*vec3(.9,.75,.4)*.6,wall);g=mix(g,vec3(1.,.8,.4),1.-smoothstep(.0,.02,abs(abs(p)-.80)));
    float fade=smoothstep(.0,.16,y)*(1.-.55*smoothstep(.35,.9,y))*smoothstep(1.,.92,abs(p));c=mix(c,g,fade);}
   c=mix(c,uC0,exp(-y*6.)*.85);
   float rib=smoothstep(.90,.97,abs(fract(.55/(y+.12))-.5)*2.);float mul=smoothstep(.92,.97,abs(fract(sa/(y+.18)*1.4+.5)-.5)*2.);
   c=mix(c,vec3(.95,.74,.34)*.85,max(rib*.55,mul*.25)*smoothstep(.04,.2,y));o=vec4(c,1.);return;}
  if(uRoom==3){float y=u.y-uHz;float x=(u.x-.5)*uAsp+uYaw;vec3 c=mix(uC0,uC1,smoothstep(-.02,.55,y));
   vec2 s=floor(vec2(x*190.,y*190.));c+=step(.995,h2(s))*h2(s+3.)*smoothstep(.02,.25,y)*uSt*vec3(.8,.85,1.);
   float n=texture(uN,vec2(x*.10+uT*.003,y*.5)).r;c+=uC0*uHaze*smoothstep(.45,.8,n)*smoothstep(.45,.0,y);
   float bx=mod(x-uBody.x+3.1416,6.2832)-3.1416;float d=length(vec2(bx,y-uBody.y));c=mix(c,uBodyC,smoothstep(uBody.z,uBody.z*.92,d));c+=uBodyC*uBody.w*exp(-max(d-uBody.z,0.)*6.)*.6;
   if(y<0.)c=uGround;o=vec4(c,1.);return;}if(uRoom==2){float y=u.y-uHz;float x=(u.x-.5)*uAsp+uYaw;vec3 c=mix(vec3(.16,.09,.08),vec3(.012,.016,.040),smoothstep(-.02,.42,y));
   float n=texture(uN,vec2(x*.12+uT*.004,y*.6)).r;c+=vec3(.05,.04,.05)*smoothstep(.45,.8,n)*smoothstep(.5,.05,y);vec2 s=floor(vec2(x*190.,y*190.));c+=step(.997,h2(s))*smoothstep(.15,.4,y)*vec3(.5,.55,.7);
   if(y<0.)c=vec3(.05,.04,.05);o=vec4(c,1.);return;}
  if(uRoom==1){vec2 d=(u-vec2(.58,.52))*vec2(uAsp,1.);float r=length(d);vec3 c=mix(vec3(.030,.075,.15),vec3(.004,.008,.022),smoothstep(.05,.85,r));float g=step(.965,fract(u.y*28.))*.5+step(.97,fract(u.x*uAsp*21.))*.4;c+=vec3(.02,.06,.12)*g*smoothstep(.9,.2,r);o=vec4(c,1.);return;}
  float y=u.y-uHz;float x=(u.x-.5)*uAsp+uYaw;vec3 c=mix(vec3(.030,.070,.11),vec3(.004,.008,.024),smoothstep(0.,.5,y));
  vec2 s=floor(vec2(x*190.,y*190.));float st=step(.994,h2(s))*h2(s+3.);c+=st*smoothstep(.02,.2,y)*vec3(.7,.8,1.);
  for(int i=0;i<2;i++){float f=float(i);float n=texture(uN,vec2(x*.20+uT*.006+f*.37,.13+f*.4)).r,b=.10+f*.12+n*.26;float ray=texture(uN,vec2(x*1.5+n*.6-uT*.012,.5+f*.2)).r;
   float cur=smoothstep(b-.012,b+.03,y)*exp(-max(y-b,0.)*(9.-f*2.))*(.25+1.1*ray*ray);c+=cur*mix(vec3(.06,.62,.40),vec3(.34,.16,.62),smoothstep(b+.04,b+.26,y))*(.85-.3*f);}
  if(y<0.)c=vec3(.016,.040,.066);o=vec4(c,1.);}`);
 const Psea=G.program(`layout(location=0) in vec3 aP;uniform mat4 uVP;out vec3 w;out float d;void main(){w=aP;gl_Position=uVP*vec4(aP,1.);d=gl_Position.w;}`,`
 in vec3 w;in float d;out vec4 o;uniform sampler2D uN;uniform float uT;
 void main(){float a=texture(uN,w.xz*.035+vec2(uT*.006,0.)).r,b=texture(uN,w.xz*.13-vec2(uT*.016,uT*.01)).r,k=smoothstep(.56,.82,a*.55+b*.55);
  vec3 c=vec3(.010,.028,.046)+k*vec3(.07,.28,.25)*.8;float fl=exp(-length((w.xz-vec2(4.,-8.))*vec2(.22,.09)));c+=fl*k*vec3(.9,.7,.4)*.8;
  c=mix(c,vec3(.016,.040,.066),smoothstep(10.,75.,d));o=vec4(c,1.);}`);

 /* ---------- the pier ---------- */
 let pier=null;
 function buildPier(){
  const box=(o,x,y,z,w,h,d)=>Build.plaque(o,x,y,z,w,h,d,Math.min(.03,w*.2,h*.2));
  const deck=mesh(o=>Build.quad(o,[-2,0,13],[2,0,13],[2,0,-17],[-2,0,-17],[0,15],[2,15],[2,0],[0,0],[0,1,0])),
  steel=mesh(o=>{for(const s of[-1,1]){box(o,s*1.95,-.20,-2,.2,.42,30);for(let z=-16;z<=12;z+=2)box(o,s*1.92,.5,z,.06,1,.06);box(o,s*1.92,1.0,-2,.05,.06,30);box(o,s*1.92,.55,-2,.03,.04,30);for(let z=-15;z<=11;z+=5.2)Build.tube(o,s*1.6,z,-3,-.1,.16,.16)}
   for(const z of[-12,-4.6,4.4])for(const s of[-1,1]){if(s*z>30)continue;box(o,s*2.05,1.9,z,.10,3.8,.10);box(o,s*1.75,3.8,z,.7,.08,.14)}
   for(const[x,z,s]of[[-1.3,8.6,.8],[-1.45,7.7,.6],[1.35,-1.2,.7],[1.3,-9,1]])box(o,x,s*.4,z,s,s*.8,s)}),
  ferry=mesh(o=>{const x=5.6;box(o,x,.4,-15,5.2,4.4,26);box(o,x,2.72,-15,5.4,.16,26.2);for(const z of[-3.2,-5.4,-7.6])Build.tube(o,x-2.75,z,1.2,1.75,.3,.3);for(let i=-2;i<=2;i++)box(o,x+i*1.2,3.1,-2.1,.06,.7,.06);box(o,x,3.45,-2.1,5.1,.06,.06);box(o,x,3.9,-18,4.6,2.8,15);box(o,x,6.0,-20,4.0,1.8,8);box(o,x,7.7,-22,1.5,2.6,2.2);box(o,x+.2,8.6,-17.6,.14,3.6,.14);Build.prism(o,[[3.0,2.6],[5.6,2.6],[8.2,2.6],[8.2,-1.6],[3.0,-1.6]],-2.2,-1.8);box(o,2.6,.35,-11,1.6,.1,1.5)}),
  hull=mesh(o=>{const x=5.6;box(o,x,-.95,-15,5.3,1.5,26.5);for(const q of[-1,1])box(o,x+q*2.62,1.0,-1.74,.16,3.4,.12)}),door=mesh(o=>{const x=5.6;box(o,x,.85,-1.74,2.4,2.2,.10);for(let i=0;i<5;i++)box(o,x,.0+i*.42,-1.67,2.2,.05,.05)}),
  lit=mesh(o=>{const x=5.6;box(o,x,2.16,-1.66,.5,.10,.10);for(let z=-24;z<-11;z+=1.5){box(o,x-2.32,4.3,z,.04,.42,.8)}box(o,x-2.02,6.3,-20,.04,.5,6.6);box(o,x,6.3,-15.98,3.2,.5,.04);for(const q of[-1,1])box(o,x+q*1.7,1.9,-1.74,.36,.36,.04);for(let i=0;i<4;i++)box(o,x-1.6+i*1.06,4.3,-10.48,.6,.42,.04);for(const z of[-12,-4.6,4.4])for(const s of[-1,1])box(o,s*1.6,3.74,z,.34,.05,.12)}),
  shore=mesh(o=>Build.quad(o,[-60,-.06,80],[60,-.06,80],[60,-.06,12.6],[-60,-.06,12.6],[0,12],[14,12],[14,0],[0,0],[0,1,0])),
  ice=mesh(o=>{let r=5;const rr=()=>((r=(r*9301+49297)%233280)/233280);for(let i=0;i<9;i++){const x=-70+i*17+rr()*8,z=-70-rr()*25,w=6+rr()*9,h=3+rr()*9;Build.prism(o,[[x-w,-2],[x+w,-2],[x+w*.7,h*.45],[x+w*.2,h],[x-w*.3,h*.8],[x-w*.8,h*.35]],z-4,z)}}),
  sea=mesh(o=>Build.quad(o,[-140,-1.5,40],[140,-1.5,40],[140,-1.5,-160],[-140,-1.5,-160])),
  ring=mesh(o=>{const n=40;for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,p=(t,q)=>[Math.sin(t)*q,0,Math.cos(t)*q];Build.quad(o,p(a,.94),p(b,.94),p(b,1),p(a,1),[0,0],[1,0],[1,1],[0,1],[0,1,0])}});
  pier={deck,steel,ferry,hull,door,lit,shore,ice,sea,ring}}

 /* ---------- Parliament Square, New London: the palace and its clock tower to the north (-z), Whitehall behind the wanderer (+z) ---------- */
 let square=null;
 function buildSquare(){
  const box=(o,x,y,z,w,h,d)=>Build.plaque(o,x,y,z,w,h,d,Math.min(.03,w*.2,h*.2));
  const c=document.createElement('canvas');c.width=c.height=256;const X=c.getContext('2d');let r=11;const rr=()=>((r=(r*9301+49297)%233280)/233280);
  X.fillStyle='#2c2c30';X.fillRect(0,0,256,256);for(let j=0;j<8;j++){const off=j%2*16;for(let i=-1;i<8;i++){const g=120+rr()*40|0;X.fillStyle=`rgb(${g},${g-4},${g-8})`;X.fillRect(i*32+off+1,j*32+1,30,30)}}
  const paving=G.tex(c,{rep:true,mip:true});
  const ground=mesh(o=>Build.quad(o,[-80,0,60],[80,0,60],[80,0,-80],[-80,0,-80],[0,70],[80,70],[80,0],[0,0],[0,1,0])),
  road=mesh(o=>{box(o,0,.01,-12.5,90,.02,4.2);box(o,0,.01,13,90,.02,4.2);for(const s of[-1,1])box(o,s*13,.012,0,4.2,.02,22);box(o,0,.012,36,9,.02,42)}),
  lawn=mesh(o=>{box(o,16.5,.06,0,14,.12,15)}),
  stone=mesh(o=>{box(o,0,7,-22,66,14,10);for(let x=-30;x<=30;x+=3)box(o,x,7.6,-16.8,.62,15.2,.7);for(const y of[5.3,9.2,13])box(o,0,y,-16.8,66,.24,.4);box(o,6,18,-22,4.4,9,4.4);box(o,-26,18,-14,5,36,5);box(o,-26,39,-14,6.4,6,6.4);
   for(const[y,w]of[[43.5,4.8],[46.5,3.2],[49.5,1.8],[52.2,.6]])box(o,-26,y,-14,w,3,w);
   for(const[x,z]of[[12,-4],[20,3],[13,5]]){box(o,x,1,z,1.6,2,1.6);box(o,x,2.9,z,.7,1.8,.6)}}),
  roofs=mesh(o=>{box(o,0,14.8,-22,63,1.6,8);for(let x=-30;x<=30;x+=6)box(o,x,16,-17.1,.5,3.4,.5);box(o,6,23.6,-22,2.4,2.2,2.4);box(o,6,26,-22,.8,2.8,.8)}),
  city=mesh(o=>{for(const[x,w,h]of[[-34,16,18],[-17,14,15],[17,14,16],[34,16,20]])box(o,x,h/2,44,w,h,10);for(const s of[-1,1])for(const[z,h]of[[24,16],[36,19]])box(o,s*13,h/2,z,8,h,10);for(const s of[-1,1])for(const[z,h]of[[-4,13],[10,17],[22,15]])box(o,s*36,h/2,z,10,h,12);
   for(const x of[-12,-6,6,12])for(const z of[-9.5,9.5])Build.tube(o,x,z,0,5,.09,.06);for(const s of[-1,1])Build.tube(o,s*10.4,0,0,5,.09,.06)}),
  lit=mesh(o=>{let q=3;const on=()=>((q=(q*9301+49297)%233280)/233280)>.22;for(let x=-28.5;x<=28.5;x+=3)for(const y of[3.3,7.2,11])if(on())box(o,x,y,-16.75,.72,2.4,.06);
   box(o,-26,39,-10.76,4.2,4.2,.08);box(o,-22.76,39,-14,.08,4.2,4.2);
   for(const[x,w]of[[-34,16],[-17,14],[17,14],[34,16]])for(let i=-w/2+1.5;i<w/2-1;i+=2.4)for(let y=2.5;y<14;y+=3.2)if(on())box(o,x+i,y,38.95,1.1,1.5,.06);
   for(const s of[-1,1])for(const z of[-4,10,22])for(let i=-4.5;i<5;i+=2.4)for(let y=2.5;y<12;y+=3.2)if(on())box(o,s*30.95,y,z+i,.06,1.5,1.1);
   for(const s of[-1,1])for(const z of[24,36])for(let i=-3.6;i<4;i+=2.4)for(let y=2.5;y<14;y+=3.2)if(on())box(o,s*8.95,y,z+i,.06,1.5,1.1);
   for(const x of[-12,-6,6,12])for(const z of[-9.5,9.5])box(o,x,5.05,z,.5,.16,.5);for(const s of[-1,1])box(o,s*10.4,5.05,0,.5,.16,.5)});
  square={ground,paving,road,lawn,stone,roofs,city,lit}}
 const LAMPS=[...[-12,-6,6,12].flatMap(x=>[[x,-9.5],[x,9.5]]),[-10.4,0],[10.4,0]];
 /* who stands where: id, x, z, facing */
 const SQUARE=[['thomas',0,-5,0],['croxian',-2.3,-6,.2],['malia',2.3,-6,-.2],['wanderer',0,5,Math.PI],['orion',-1.9,5.5,2.97],['nico',1.9,5.5,-2.97]];
 function drawSquare(t,st){
  if(!square)buildSquare();const s=st.stage,c=s.cam;begin(c.e,c.l,c.f||32);
  const yaw=Math.atan2(c.l[0]-c.e[0],c.e[2]-c.l[2]),far=M4.pt(VP,[c.e[0]+Math.sin(yaw)*400,c.e[1],c.e[2]-Math.cos(yaw)*400]),hz=far[1]/far[3]*.5+.5;
  gl.disable(gl.DEPTH_TEST);Psky.use().set({uN:T.noise,uT:t,uHz:hz,uAsp:K.W()/480,uYaw:yaw*1.7,uRoom:2});G.quad();gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  const sun=V3.nrm([-.3,.75,.55]),LD=[...sun,...V3.nrm([.4,.5,-.75]),...V3.nrm([-.7,.3,-.4])],I=M4.trs(0,0,0);
  P.use().set({...base({t,sun,LD,LC:[1.25,.98,.70,.16,.26,.48,.55,.40,.30],amb:[.15,.15,.19],fog:[.040,.032,.036],fogR:[22,110]}),uM:I,uTex:square.paving,uTint:[.56,.57,.62]});square.ground.draw();
  P.set({uTex:T.noise,uTint:[.16,.17,.20]});square.road.draw();P.set({uTint:[.16,.26,.15]});square.lawn.draw();
  P.set({uTex:T.noise,uTint:[.92,.80,.60],uGlow:[.09,.065,.035],uEnv:.05});square.stone.draw();P.set({uTex:T.iron,uTint:[.34,.36,.40],uGlow:[.02,.02,.025]});square.roofs.draw();
  P.set({uTex:T.steel,uTint:[.34,.33,.36],uGlow:[.015,.012,.012]});square.city.draw();P.set({uTex:T.white,uTint:NO,uGlow:[1.2,.86,.44],uEnv:0});square.lit.draw();P.set({uGlow:NO,uTint:[1,1,1]});
  /* people, with soft shadows laid on the paving */
  const men=[];for(let r=0;r<2;r++)for(let i=0;i<6;i++)men.push([-5+i*2+(r?1:0),-10.2-r*1.7,0]);
  if(s.men>0)for(const k of[-1,1])for(let i=0;i<6;i++)men.push([k*8.6,-5+i*2.2,k<0?Math.PI/2:-Math.PI/2]);
  const who=SQUARE.filter(([id])=>CAST[id]).map(([id,x,z,r])=>[id,M4.trs(x,0,z,r,CAST[id].d.height)]);
  gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.EQUAL,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
  for(const[id,M]of who){const A=CAST[id];P.set({uShadow:.004,uFlat:[0,.005,.015,.6],uM:M,uMode:1,uUnit:A.d.unit||1});A.m.draw()}
  gl.disable(gl.STENCIL_TEST);gl.disable(gl.BLEND);gl.depthMask(true);P.set({uShadow:0,uFlat:[0,0,0,0],uMode:0,uUnit:1});
  for(const[id,M]of who)actor(id,M,id==='wanderer'?{tint:[.62,.68,.78],env:.4}:{up:[.03,.03,.04]});
  for(const[x,z,r]of men)actor('trooper',M4.trs(x,0,z,r,1.84),{tint:TI,em:0});
  /* lamps and the clock faces */
  for(const[x,z]of LAMPS){push(x,4.9,z,1.6,1,.72,.38,.30);push(x,4.95,z,.42,1,.9,.7,.8)}
  push(-26,39,-10.6,3.4,1,.85,.5,.28);push(-22.6,39,-14,3.4,1,.85,.5,.22);
  for(const[x,z,r]of men)push(x+Math.sin(r)*.16,1.63,z+Math.cos(r)*.16,.10,1,.14,.10,.85);
  flush(T.glow,true);
  const wind=s.wind||.6;for(const m of snow){const w=9,ph=t*m.v*wind,f=k=>((k%1)+1)%1,dx=(f(m.x+ph*.42)-.5)*w,dy=(f(m.y-ph*.16)-.5)*6,dz=-1.2-m.z*11,fx=-(V[2]),fy=-(V[6]),fz=-(V[10]);push(c.e[0]+right[0]*dx+up[0]*dy-fx*dz,c.e[1]+right[1]*dx+up[1]*dy-fy*dz,c.e[2]+right[2]*dx+up[2]*dy-fz*dz,m.s*(2.4+wind),.8,.85,.95,.45,-.36,m.s)}
  flush(T.glow,false);
 }

 /* ---------- the briefing map ---------- */
 let map=null,TR=ROSS;const maps={},MS=1.2,MH=.72;
 function buildMap(set='ross'){
  TR=TERRAIN[set];if(maps[set]){map=maps[set];return}TR.make();const n=88,h=(i,j)=>TR.h(i/n*2-1,j/n*2-1)*MH,H=[];for(let j=0;j<=n;j++){H.push([]);for(let i=0;i<=n;i++)H[j].push(h(i,j))}
  const pt=(i,j)=>[(i/n*2-1)*MS,H[j][i],(j/n*2-1)*MS],nm=(i,j)=>{const a=H[j][Math.max(0,i-1)],b=H[j][Math.min(n,i+1)],c=H[Math.max(0,j-1)][i],d=H[Math.min(n,j+1)][i],s=4*MS/n;return V3.nrm([a-b,s,c-d])};
  const land=mesh(o=>{for(let j=0;j<n;j++)for(let i=0;i<n;i++){const v=(a,b)=>o.push(...pt(a,b),...nm(a,b),a/n,b/n);v(i,j+1);v(i+1,j+1);v(i+1,j);v(i,j+1);v(i+1,j);v(i,j)}}),
  skirt=mesh(o=>{const B=-.20;for(let k=0;k<n;k++){const S=(i,j,I,J,N)=>{const a=pt(i,j),b=pt(I,J);Build.quad(o,[a[0],B,a[2]],[b[0],B,b[2]],b,a,[k/10,1],[(k+1)/10,1],[(k+1)/10,0],[k/10,0],N)};S(k,n,k+1,n,[0,0,1]);S(k+1,0,k,0,[0,0,-1]);S(n,k+1,n,k,[1,0,0]);S(0,k,0,k+1,[-1,0,0])}}),
  base=mesh(o=>Build.plaque(o,0,-.245,0,MS*2.1,.09,MS*2.1,.03)),
  tee=mesh(o=>{Build.plaque(o,0,.052,0,.118,.036,.036,.008);Build.plaque(o,0,0,0,.040,.075,.036,.008)}),pin=mesh(o=>Build.tube(o,0,0,0,1,.004,.004,4)),
  box=mesh(o=>Build.plaque(o,0,.5,0,1,1,1,.06)),
  dia=mesh(o=>{for(let i=0;i<4;i++){const a=i*Math.PI/2,b=a+Math.PI/2,p=t=>[Math.sin(t)*.028,0,Math.cos(t)*.028];for(const s of[1,-1]){const A=p(a),B=p(b),C=[0,s*.045,0],N=V3.nrm(V3.cross(V3.sub(B,A),V3.sub(C,A))).map(v=>v*s);for(const q of[A,B,C])o.push(...q,...N,0,0)}}});
  /* strata for the slab's cut edges */
  const c=document.createElement('canvas');c.width=64;c.height=64;const x=c.getContext('2d');for(let y=0;y<64;y++){const k=y/64,j=Math.sin(y*1.7)*.5+Math.sin(y*.63)*.5;x.fillStyle=`rgb(${lerp(206,20,k)+j*10|0},${lerp(226,44,k)+j*10|0},${lerp(244,86,k)+j*12|0})`;x.fillRect(0,y,64,1)}
  map=maps[set]={land,skirt,base,tee,pin,box,dia,tex:G.tex(TR.tex),strata:G.tex(c,{rep:true})}}
 const at=(p)=>{const h=Math.max(TR.h(p[0],p[1])*MH,0);return[p[0]*MS,h,p[1]*MS]};

 /* ---------- shared helpers ---------- */
 let V,VP,right,up,q=[];
 const base=o=>({uVP:VP,uV:V,uT:o.t,uSun:o.sun||[.14,.78,-.62],uLD:o.LD,uLC:o.LC,uAmb:o.amb,uFog:o.fog||NO,uFogR:o.fogR||[500,900],uTint:[1,1,1],uGlow:NO,uEnvT:T.env,uEnv:0,uCut:0,uAlpha:1,uShadow:0,uMode:0,uRep:1,uFlat:[0,0,0,0],uLook:NO,uRig:[.8,.84,.08,.1],uPv:0,uPh:0,uUp:NO,uHolo:0,uGl:0,uEdge:0,uUnit:1,uEm:0,uIn:0,uSkin:0});
 function begin(e,l,fov){V=M4.look(e,l);VP=M4.mul(M4.persp(fov*Math.PI/180,K.W()/480,.08,220),V);K.setVP(VP);right=[V[0],V[4],V[8]];up=[V[1],V[5],V[9]];
  gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.disable(gl.STENCIL_TEST);K.fb().scene.bind();gl.depthMask(true);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT)}
 const push=(x,y,z,s,r,g,b,a,rot=0,h=s)=>{const c=Math.cos(rot),n=Math.sin(rot),v=(i,j,u,w)=>{const X=i*s*c-j*h*n,Y=i*s*n+j*h*c;q.push(x+right[0]*X+up[0]*Y,y+right[1]*X+up[1]*Y,z+right[2]*X+up[2]*Y,u,w,r,g,b,a)};v(-1,-1,0,1);v(1,-1,1,1);v(1,1,1,0);v(-1,-1,0,1);v(1,1,1,0);v(-1,1,0,0)};
 const flush=(tex,add)=>{if(!q.length)return;gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,add?gl.ONE:gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);Pspr.use().set({uVP:VP,uTex:tex});G.stream(q);q.length=0;gl.depthMask(true);gl.disable(gl.BLEND)};
 const actor=(id,M,o={})=>{const A=CAST[id];if(!A)return;const r=A.d.rig,dr=o.outfit&&K.dress(id,o.outfit);P.set({uM:M,uMode:1,uTex:dr?dr.t:A.t,uLook:o.look||NO,uRig:[...r.neck,...r.half],uPv:r.pivot,uEnv:(A.d.shine||0)*(o.env==null?1:o.env),uTint:o.tint||A.d.tint||[1,1,1],uGlow:o.glow||NO,uUnit:A.d.unit||1,uEm:o.em==null?A.d.em||0:o.em,uIn:o.in==null?1:o.in,uUp:o.up||NO,uSkin:o.bones?1:0,uAlpha:o.alpha||1});if(o.bones)P.set({uBone:o.bones});A.m.draw();P.set({uMode:0,uUnit:1,uEm:0,uIn:0,uGlow:NO,uUp:NO,uTint:[1,1,1],uEnv:0,uSkin:0,uAlpha:1})};
 const TI=[.30,.42,.62],FED=[1.05,.62,.50];

 const snow=Array.from({length:170},()=>({x:Math.random(),y:Math.random(),z:Math.random(),v:.7+Math.random()*.6,s:.008+Math.random()*.016}));
 function drawPier(t,st){
  if(!pier)buildPier();const s=st.stage,c=s.cam;begin(c.e,c.l,c.f||32);
  const yaw=Math.atan2(c.l[0]-c.e[0],c.e[2]-c.l[2]),far=M4.pt(VP,[c.e[0]+Math.sin(yaw)*400,c.e[1],c.e[2]-Math.cos(yaw)*400]),hz=far[1]/far[3]*.5+.5;
  gl.disable(gl.DEPTH_TEST);Psky.use().set({uN:T.noise,uT:t,uHz:hz,uAsp:K.W()/480,uYaw:yaw*1.7,uRoom:0});G.quad();gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  Psea.use().set({uVP:VP,uN:T.noise,uT:t});pier.sea.draw();
  const sun=V3.nrm([.30,.62,-.72]),LD=[...sun,...V3.nrm([-.2,1,.15]),...V3.nrm([-.62,.35,.70])],I=M4.trs(0,0,0);
  P.use().set({...base({t,sun,LD,LC:[1.55,1.40,1.15,.10,.40,.32,.24,.34,.52],amb:[.17,.22,.31],fog:[.016,.040,.066],fogR:[14,80]}),uM:I,uTex:T.noise,uTint:[.42,.52,.66]});pier.shore.draw();P.set({uTex:T.white,uTint:[.30,.42,.55]});pier.ice.draw();
  P.set({uTex:T.deck,uTint:[.62,.70,.84],uEnv:.1});pier.deck.draw();P.set({uTex:T.iron,uTint:[.55,.62,.72],uEnv:.25});pier.steel.draw();P.set({uTint:[.70,.78,.92],uEnv:.2});pier.ferry.draw();P.set({uTint:[.95,.26,.20],uEnv:.12});pier.hull.draw();P.set({uTint:[.30,.33,.40]});pier.door.draw();
  P.set({uTex:T.white,uTint:NO,uGlow:[1.5,1.15,.62],uEnv:0});pier.lit.draw();P.set({uGlow:NO,uTint:[1,1,1]});
  /* people */
  const CX=M4.trs(0,0,-4+(s.walk||0),s.cface||0,1.87),WN=M4.trs(-.55,0,5.2,Math.PI+.12,1.78),men=[];
  if(s.men>0)for(let r=0;r<2;r++)for(let i=0;i<6;i++)men.push([-4.6+i*1.85+(r?.9:0),13.6+r*1.8]);
  gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.EQUAL,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
  for(const[id,M]of[['croxian',CX],['wanderer',WN]]){const A=CAST[id];if(A){P.set({uShadow:.004,uFlat:[0,.005,.015,.6],uM:M,uMode:1,uUnit:A.d.unit||1});A.m.draw()}}
  gl.disable(gl.STENCIL_TEST);gl.disable(gl.BLEND);gl.depthMask(true);P.set({uShadow:0,uFlat:[0,0,0,0],uMode:0,uUnit:1});
  actor('croxian',CX,{look:[s.clook||0,0,0],up:[.02,.05,.07]});actor('wanderer',WN,{tint:[.62,.68,.78],env:.4});
  for(const[x,z]of men)actor('trooper',M4.trs(x,-.05,z,Math.PI,1.84),{tint:TI,em:0});
  /* where James went in: rings, and the last of his air */
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);P.set({uTex:T.white,uTint:NO});
  for(let i=0;i<4;i++){const f=(t*.16+i*.25)%1,r=.15+f*2.4,k=(1-f)*.22;P.set({uM:new Float32Array([r,0,0,0,0,1,0,0,0,0,r,0,2.9,-1.49,1.4,1]),uGlow:[k*.5,k*.9,k]});pier.ring.draw()}
  gl.depthMask(true);gl.disable(gl.BLEND);P.set({uGlow:NO,uTint:[1,1,1]});
  for(let i=0;i<16;i++){const a=i*2.4,f=(t*(.5+i%5*.12)+i*.37)%1,r=.03+.16*Math.sqrt(i/16);push(2.9+Math.sin(a)*r,-1.47+f*.02,1.4+Math.cos(a)*r,.010+.014*f,.62,.82,.92,(1-f)*.75)}
  /* light and weather */
  for(const z of[-12,-4.6,4.4])for(const k of[-1,1]){push(k*1.6,3.68,z,.95,1,.80,.50,.30);push(k*1.6,3.70,z,.28,1,.92,.75,.7)}
  push(4.2,7.2,-14.5,2.6,1,.85,.6,.34);push(4.2,7.2,-14.5,.6,1,.97,.9,.9);push(5.8,10.2,-17.6,.35,1,.2,.15,.6+.4*Math.sin(t*4));
  for(const[x,z]of men)push(x,1.63,z-.16,.13,1,.14,.10,.95*s.men);
  if(s.men>0){for(const[x,y,z,k]of[[-8,4.5,30,1],[6,5.4,36,-1]]){push(x-k*1.1,y,z-.2,.5,.5,.8,1,.9*s.men);push(x-k*1.1,y,z-.2,1.8,.2,.45,1,.25*s.men)}}
  flush(T.glow,true);
  if(s.men>0){for(const[x,y,z,k]of[[-8,4.5,30,1],[6,5.4,36,-1]])push(x,y+.1,z,3*k,.02,.03,.05,s.men,0,.95);flush(T.ship,false)}
  if(s.glint>0){push(-.36+(s.gx||0),2.42,-3.87,.9*s.glint,.5,.95,1,s.glint);flush(T.star,true)}
  const wind=s.wind||1;for(const m of snow){const w=9,ph=t*m.v*wind,f=k=>((k%1)+1)%1,dx=(f(m.x+ph*.42)-.5)*w,dy=(f(m.y-ph*.16)-.5)*6,dz=-1.2-m.z*11,fx=-(V[2]),fy=-(V[6]),fz=-(V[10]);push(c.e[0]+right[0]*dx+up[0]*dy-fx*dz,c.e[1]+right[1]*dx+up[1]*dy-fy*dz,c.e[2]+right[2]*dx+up[2]*dy-fz*dz,m.s*(2.4+wind),.8,.9,1,.62,-.36,m.s)}
  flush(T.glow,false);
 }

 const BLUE=[.10,.42,1.15],RED=[1.1,.13,.12];
 function drawMap(t,st){
  const s=st.stage,c=s.cam;buildMap(s.set);begin(c.e,c.l,c.f||34);
  gl.disable(gl.DEPTH_TEST);Psky.use().set({uN:T.noise,uT:t,uHz:.5,uAsp:K.W()/480,uYaw:0,uRoom:1});G.quad();gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  const LD=[...V3.nrm([-.55,.8,.35]),...V3.nrm([.5,.4,-.8]),...V3.nrm([0,-.3,1])],R=M4.trs(0,s.lift||0,0,s.rot),at3=(p,y=0)=>{const a=at(p);return M4.pt(R,[a[0],a[1]+y,a[2],1])};
  P.use().set({...base({t,LD,LC:[.40,.41,.43,.05,.12,.24,.05,.10,.18],amb:[.20,.22,.27]}),uM:R,uTex:map.tex});map.land.draw();P.set({uTex:map.strata,uTint:[.75,.85,1.05]});map.skirt.draw();P.set({uTex:T.steel,uTint:[.45,.5,.6],uEnv:.35});map.base.draw();
  /* the war table under it */
  const D=(k,y)=>new Float32Array([k,0,0,0,0,1,0,0,0,0,k,0,0,y,0,1]);P.set({uM:D(1.62,-.62),uTex:T.steel,uTint:[.3,.34,.42],uEnv:.3});K.Mrim.draw();P.set({uTex:T.table,uTint:[.14,.14,.16],uGlow:[.10,.10,.11],uEnv:0});K.Mdisc.draw();P.set({uGlow:NO});
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);P.set({uTint:NO,uTex:T.grad,uEdge:1,uM:new Float32Array([1.9,0,0,0,0,.5,0,0,0,0,1.9,0,0,-.55,0,1]),uGlow:[.02,.10,.22]});K.Mwall.draw();P.set({uEdge:0,uGlow:NO,uTint:[1,1,1]});gl.depthMask(true);gl.disable(gl.BLEND);
  /* landmarks */
  const put=(x,z,w,h,d,col,y=0,r=0)=>{const a=at3([x,z],y);P.set({uM:M4.mul(M4.trs(a[0],a[1],a[2],s.rot+r),new Float32Array([w,0,0,0,0,h,0,0,0,0,d,0,0,0,0,1])),uTint:col});map.box.draw()};
  P.set({uTex:T.white});TR.marks(put);
  /* reinforcement beacons */
  for(const[x,z,b]of s.beacons||[]){const a=at3([x,z],.10+Math.sin(t*2+x*9)*.01),k=b===2?[1.0,.82,.18]:b?BLUE:RED;P.set({uM:M4.trs(a[0],a[1],a[2],t*1.4),uTint:k.map(v=>v*.7),uGlow:k.map(v=>v*.35+.12)});map.dia.draw()}
  /* officers' standards */
  /* a unit serving under another has no pin of its own; the green ring still shows where you start */
  P.set({uGlow:NO});s.units.forEach((u,i)=>{if(u.late||u.sub&&s.units.some(v=>v.name===u.sub&&v.side===u.side))return;const on=i===s.focus,k=(u.lead?1.45:1)*(on?1.22:1),y=.085+(on?.02+.012*Math.sin(t*5):0)+(u.lead?.015:0),a=at3(u.pos,y),col=sc(u.side,BLUE,RED,[1.0,.82,.18]),w=u.you?[.25,1.0,.55]:col,f=on?1.5:1;
   const g=at3(u.pos,0);P.set({uM:new Float32Array([1,0,0,0,0,y,0,0,0,0,1,0,g[0],g[1],g[2],1]),uTint:NO,uGlow:w.map(v=>v*.6)});map.pin.draw();
   P.set({uM:M4.trs(a[0],a[1],a[2],on?t*2.2:(s.yaw||0),k),uTint:w.map(v=>v*.75*f),uGlow:w.map(v=>v*.42*f)});map.tee.draw()});
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);P.set({uTint:NO,uTex:T.white});
  s.units.forEach((u,i)=>{if(i!==s.focus&&!u.you)return;const f=(t*.7+(u.you?.5:0))%1,g=at3(u.pos,.012),r=.03+f*.10,c=u.side==='b'?(u.you?[.2,.9,.5]:BLUE):u.side==='y'?[1.0,.82,.18]:RED;P.set({uM:new Float32Array([r,0,0,0,0,1,0,0,0,0,r,0,g[0],g[1],g[2],1]),uGlow:c.map(v=>v*(1-f)*.8)});pier||buildPier();pier.ring.draw()});
  gl.depthMask(true);gl.disable(gl.BLEND);
  s.pin=i=>{const a=at3(s.units[i].pos,s.units[i].lead?.30:.24);return K.project([a[0],a[1],a[2]])};
  /* the selected officer's portrait, straight into the picture under the HUD frame */
  /* PORTRAIT_CAM (top of the file): where the portrait looks, as a share of the model's height, and how far back, for anyone not shaped like everyone else */
  if(s.portrait){const[x,y,w,h]=s.portrait.rect,u=s.units[s.focus],A=CAST[u.model],sx=K.W()/640;gl.enable(gl.SCISSOR_TEST);gl.scissor(x,448-y-h,w,h);gl.viewport(x,448-y-h,w,h);const b=u.side==='b';gl.clearColor(...sc(u.side,[.03,.08,.20],[.20,.035,.05],[.18,.15,.03]),1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   if(A){const pc=PORTRAIT_CAM[u.model]||[.915,.68],hy=pc[0],dd=pc[1],v=M4.look([Math.sin(t*.5)*.10,hy+.01,dd],[0,hy-.035,0]),vp=M4.mul(M4.persp(26*Math.PI/180,w/h*.9333,.05,9),v),L2=[...V3.nrm([-.5,.5,.8]),...V3.nrm([.8,.3,-.4]),...V3.nrm([.2,-.4,.8])];
    P.use().set({...base({t,LD:L2,LC:[1.05,1.0,.95,...(b?[.2,.6,1.2]:[1.2,.3,.2]),.14,.16,.22],amb:[.30,.31,.35]}),uVP:vp,uV:v});actor(u.model,M4.trs(0,0,0,-.12,1),u.model==='trooper'?{tint:u.army==='fed'?FED.map(q=>q*1.2):TI.map(q=>q*2.2),em:0}:{})}
   gl.disable(gl.SCISSOR_TEST);gl.viewport(0,0,K.W(),448)}
 }
 /* the battle draws itself with these */
 const BR=makeBattleRender(K,{begin,base,actor,push,flush,q,snow,Psky,Psea,pier:()=>{if(!pier)buildPier();return pier},VP:()=>VP,V:()=>V,right:()=>right,up:()=>up});
 return{draw(t,st){const s=st.stage,TS=TERRAIN[s.set];s.view==='battle'?BR.draw(t,st):s.view==='map'?drawMap(t,st):s.set==='london'?drawSquare(t,st):TS&&TS.scene?BR.scene(t,st):drawPier(t,st);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST)},prepare(set='ross'){if(set==='london'){if(!square)buildSquare()}else if(!pier)buildPier();buildMap(set)}}}
