'use strict';
/* The 3D scene and the 2003 picture pipeline. Everything renders at 448 lines. */
const LINES=448, TABLE_Y=.09;
const BANNERS=[{id:'campaign',x:-1.33,z:.22,w:.75},{id:'free',x:-.86,z:-.55,w:.72},{id:'options',x:.86,z:-.55,w:.72},{id:'codex',x:1.33,z:.22,w:.75}];

const CASTDATA={}; // filled by assets/<id>.js, fetched when the Codex needs them
/* alternate outfits, made from a character's own texture: px recolours one texel, light replaces the colour of their lights.
   Orion in Terra Imperia's colours: his steel goes Imperial navy, his red lights go Imperial cyan, his face stays his own */
const OUTFITS={orion:{ti:{name:'Terra Imperia',light:[.15,.8,1],
 head:(r,g,b)=>r>140&&r>g*1.9&&r>b*1.9?[r*.15,r*.8,r]:[r,g,b],                         /* his face and hair stay; his eye goes cyan */
 px(r,g,b){
 const mx=Math.max(r,g,b),mn=Math.min(r,g,b),sat=mx?(mx-mn)/mx:0;
 if(r>140&&r>g*1.9&&r>b*1.9)return[r*.15,r*.8,r];                                  /* a red light: cyan */
 if(r>=g&&g>=b&&r-b>22&&sat>.14&&sat<.7&&mx>60)return[r,g,b];                       /* skin, hair and leather */
 const L=.3*r+.59*g+.11*b,k=Math.min(1,Math.max(0,(L-150)/90));                     /* steel: navy, with silver-blue highlights */
 return[L*(.6+.3*k),L*(.73+.22*k),Math.min(255,L*.98+10)]}}},
 /* Thomas at twenty-six, in 2100: the apprentice's red plate gone black, its small screens still lit, and five years of stubble */
 thomasY:{black:{name:'Black armour, 2100',
  head:(r,g,b)=>r>g*1.9&&r>90?[18+r*.12,18+r*.12,22+r*.13]:[r,g,b],                   /* his face and hair stay; a red edge of plate goes black */
  px(r,g,b){const mx=Math.max(r,g,b),mn=Math.min(r,g,b),sat=mx?(mx-mn)/mx:0;
   if(b>r+18&&b>g&&mx>120)return[r,g,b];                                              /* the chest screen and its blue lights stay lit */
   if(r>g&&g>b&&r<g*1.45&&mx>105&&sat>.14&&sat<.55)return[r,g,b];                      /* skin: his neck above the collar */
   const L=.3*r+.59*g+.11*b,k=Math.min(1,Math.max(0,(L-40)/170));
   if(r>=g&&g>=b&&sat>.12&&sat<.5&&mx<120&&r-b<60)return[L*.32+10,L*.29+9,L*.27+8];      /* straps and leather: near-black brown */
   return[14+k*62,15+k*64,18+k*72]},                                                  /* the plate: black, with gunmetal where the light catches it */
  /* stubble: the jaw, chin and upper lip, between these heights (fractions of the model) on the front of the head */
  jaw:{y:[.875,.906],fn(r,g,b,n){const mx=Math.max(r,g,b);if(!(r>g&&g>=b*.9&&mx>70))return[r,g,b];                     /* skin only */
   if(r>g*1.32&&r>b*1.5)return[r,g,b];                                               /* not the lips */
   const k=.2+.38*n*n;return[r*(1-k),g*(1-k*1.04),b*(1-k*1.02)]}}}}};

function makeScene(G){
 const gl=G.gl;
 const VS=`
 layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aU;layout(location=3) in float aM;layout(location=4) in vec4 aB;uniform mat4 uBone[18];uniform float uSkin;
 uniform mat4 uVP,uM,uV;uniform int uMode;uniform float uT,uPh,uShadow,uGl,uUnit;uniform vec3 uUp;uniform vec3 uLook;uniform vec4 uRig;uniform float uPv;uniform vec3 uLD[3],uLC[3],uAmb,uSun;uniform float uRep;
 out vec2 vU;out vec3 vC;out vec2 vE;out float vF;out float vFade;
 vec3 ry(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);}
 void main(){vec3 p=aP*uUnit,n=aN;
  if(uMode==1){float y=p.y,br=sin(uT*1.7);p.x+=uGl*(fract(sin(floor(y*60.+uT*30.)*12.99)*437.5)-.5)*.5;
   float ch=exp(-pow((y-.72)/.09,2.))*(1.-aM);p.z+=ch*.004*br;p.x*=1.+ch*.01*br;p.y+=smoothstep(.35,.8,y)*.0028*br;
   float m=aM*smoothstep(.78,.08,y);
   p.z-=m*(.028+.020*sin(uT*2.3+y*10.+p.x*7.)+.012*sin(uT*3.7+y*17.-p.x*11.));p.x+=m*(.016*sin(uT*1.6+y*8.)+sign(p.x)*.018);
   float tw=uLook.y*smoothstep(.42,.74,y);p=ry(p,tw);n=ry(n,tw);
   float hd=uLook.x*smoothstep(uRig.x,uRig.y,y)*(1.-smoothstep(uRig.z,uRig.w,abs(p.x)));p.z-=uPv;p=ry(p,hd);p.z+=uPv;n=ry(n,hd);
   p.x+=pow(smoothstep(.05,1.,y),1.5)*.006*sin(uT*.85);
  }
  /* skinning: two bones a vertex, set by rig.js */
  if(uSkin>0.){mat4 B=uBone[int(aB.x+.5)]*(aB.z/255.)+uBone[int(aB.y+.5)]*(1.-aB.z/255.);p=(B*vec4(p,1.)).xyz;n=mat3(B)*n;}
  if(uMode==2){p.x+=uGl*(fract(sin(floor(p.y*34.+uT*24.)*12.99)*437.5)-.5)*.34;float k=-p.y*.75;float w=uT*2.6+uPh;p.z+=k*(.05*sin(w+p.y*5.5+p.x*3.)+.02*sin(w*1.7-p.x*8.+p.y*9.));p.x+=k*.03*sin(w*.8);
   n=normalize(vec3(-.38*k*cos(w+p.y*5.5+p.x*3.)-.4*k*cos(w*1.7-p.x*8.+p.y*9.),.25,1.));}
  vec4 w=uM*vec4(p,1.);vec3 N=normalize(mat3(uM)*n);vFade=1.;
  if(uShadow>0.){float h=max(w.y-uShadow,0.);w.xz-=uSun.xz/uSun.y*h;w.y=uShadow+.003;vFade=clamp(1.-h*.42,0.,1.);}
  vec3 c=uAmb;for(int i=0;i<3;i++)c+=uLC[i]*max(dot(N,uLD[i]),0.);vC=c+uUp*smoothstep(1.5,.05,w.y)*(.55+.45*dot(N,vec3(0.,-.35,.94)));
  vec3 e=mat3(uV)*N;vE=e.xy*vec2(.48,-.48)+.5;
  gl_Position=uVP*w;vF=gl_Position.w;vU=aU*uRep;if(uSkin>0.&&aB.w>.5)gl_Position=vec4(0.,0.,-2.,1.);}`;
 const FS=`
 in vec2 vU;in vec3 vC;in vec2 vE;in float vF;in float vFade;out vec4 o;
 uniform sampler2D uTex,uEnvT;uniform vec3 uTint,uFog,uGlow;uniform float uEnv,uCut,uAlpha;uniform vec4 uFlat;uniform vec2 uFogR;uniform float uHolo,uT,uEdge,uEm,uIn;
 void main(){vec4 t=texture(uTex,vU);if(uCut>0.&&t.a<.5)discard;
  if(uFlat.a>0.){o=vec4(uFlat.rgb,uFlat.a*vFade);return;}
  if(uHolo>0.){float y=vU.y,sc=.84+.16*step(.45,fract(y*52.-uT*1.5)),sw=smoothstep(.05,0.,abs(fract(y-uT*.22)-.5)),fl=.96+.04*sin(uT*37.);
   o=vec4(t.rgb*uTint*sc*fl+t.rgb*(sw*.45)+t.rgb*uGlow,t.a*uAlpha*(.93+.07*sc));return;}
  float l=dot(t.rgb,vec3(.3,.59,.11)),skin=1.-smoothstep(.03,.14,t.r-t.b);
  vec3 c=t.rgb*(vC*uTint+uGlow)+texture(uEnvT,vE).rgb*uEnv*(uEnv>.6?1.:skin)*(l*1.7+.06);
  if(uIn>0.&&!gl_FrontFacing)c*=.22;
  if(uEm>0.){float s=max(t.r,max(t.g,t.b))-min(t.r,min(t.g,t.b));c+=t.rgb*smoothstep(.45,.75,s)*uEm;}
  if(uEdge>0.){float n=1.-abs(vE.x-.5)/.48;c*=n*n*(3.-2.*n);}
  c=mix(c,uFog,smoothstep(uFogR.x,uFogR.y,vF));o=vec4(c,uAlpha);}`;
 const P=G.program(VS,FS);
 const Psky=G.program(`out vec2 u;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);u=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,.9999,1.);}`,`
 in vec2 u;out vec4 o;uniform sampler2D uSky,uFar,uN;uniform float uT,uAsp,uHz;uniform vec2 uOff;
 void main(){float ax=(u.x-.5)*uAsp/1.333+.5;vec2 s=vec2(ax+uOff.x*.5,u.y+uOff.y);
  vec2 m=vec2((u.x-.5)*uAsp/1.333*.7+.5,u.y+uOff.y);vec3 c=texture(uSky,m+vec2(uOff.x*.45,0.)).rgb;
  vec2 q=vec2((ax-.5)/(.25+max(uHz-s.y,0.)*1.9),1./(.25+max(uHz-s.y,0.)*1.9));
  float a=texture(uN,q*vec2(.22,.16)+vec2(uT*.004,0)).r,b=texture(uN,q*vec2(.5,.4)-vec2(uT*.007,.3)).r;
  float n=a*.65+b*.4,k=smoothstep(.46,.78,n)*smoothstep(uHz,uHz-.16,s.y);
  float rim=smoothstep(.36,.46,n)*(1.-smoothstep(.46,.60,n))*smoothstep(uHz,uHz-.1,s.y);
  float sun=exp(-length((s-vec2(.5,.24))*vec2(1.5,1.))*3.6);
  c=mix(c,vec3(.05,.03,.08)+vec3(.30,.07,.07)*sun,k*.62);c+=rim*sun*vec3(.9,.30,.22)*.34;
  vec4 f=texture(uFar,m+vec2(uOff.x*.8,0.));c=mix(c,f.rgb,f.a);
  o=vec4(c,1.);}`);
 const Pspr=G.program(`layout(location=0) in vec3 aP;layout(location=1) in vec2 aU;layout(location=2) in vec4 aC;uniform mat4 uVP;out vec2 u;out vec4 c;void main(){u=aU;c=aC;gl_Position=uVP*vec4(aP,1.);}`,
  `in vec2 u;in vec4 c;out vec4 o;uniform sampler2D uTex;void main(){vec4 t=texture(uTex,u);o=vec4(c.rgb,c.a*t.a);}`);
 const FQ=`out vec2 u;void main(){u=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(u*2.-1.,0.,1.);}`;
 const Pmix=G.program(FQ,`in vec2 u;out vec4 o;uniform sampler2D uA,uB;uniform float uK;void main(){o=vec4(mix(texture(uA,u).rgb,texture(uB,u).rgb,uK),1.);}`);
 const Pbri=G.program(FQ,`in vec2 u;out vec4 o;uniform sampler2D uA;uniform vec2 uPx;void main(){vec3 c=(texture(uA,u+uPx*.5).rgb+texture(uA,u-uPx*.5).rgb+texture(uA,u+uPx*vec2(.5,-.5)).rgb+texture(uA,u+uPx*vec2(-.5,.5)).rgb)*.25;float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(.55,1.,l),1.);}`);
 const Pblur=G.program(FQ,`in vec2 u;out vec4 o;uniform sampler2D uA;uniform vec2 uPx;void main(){vec3 c=vec3(0);float w=0.;for(int i=-5;i<=5;i++){float g=exp(-float(i*i)*.09);c+=texture(uA,u+uPx*float(i)).rgb*g;w+=g;}o=vec4(c/w,1.);}`);
 /* frame: bloom + grade + HUD, then crushed to 15-bit colour with the console's ordered dither */
 const Pfrm=G.program(FQ,`in vec2 u;out vec4 o;uniform sampler2D uA,uB,uH;uniform vec4 uFlash;uniform float uFade,uDim,uBlur;uniform vec2 uPx;
 void main(){vec3 c=texture(uA,u).rgb;
  /* uBlur: the picture out of focus, by that many pixels, with a faint double image, as through eyes that have just been struck (cutscenes, st.blur) */
  if(uBlur>.01){vec3 q=c;for(int i=0;i<12;i++){float a=float(i)*.5236;vec2 d=vec2(cos(a),sin(a))*uPx*uBlur;q+=texture(uA,u+d).rgb+texture(uA,u+d*.5).rgb;}
   c=mix(q/25.,texture(uA,u+vec2(uPx.x*uBlur*1.6,uPx.y*uBlur*.4)).rgb,.28*min(1.,uBlur/5.));}
  c+=texture(uB,u).rgb*.45;
  c=pow(max(c,0.),vec3(.95,.98,.96))*vec3(1.02,1.,1.03);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.08);c=mix(c,c*vec3(.24,.27,.36),uDim);
  c=mix(c,uFlash.rgb,uFlash.a);vec4 h=texture(uH,vec2(u.x,1.-u.y));c=c*(1.-h.a)+h.rgb;c*=uFade;
  ivec2 p=ivec2(gl_FragCoord.xy)&3;int b=((p.x^p.y)&1)*8+(p.y&1)*4+(((p.x^p.y)>>1)&1)*2+((p.y>>1)&1);
  c=floor(clamp(c,0.,1.)*31.+(float(b)+.5)/16.)/31.;o=vec4(c,1.);}`);
 /* tv: mode 0 composite CRT, 1 sharp RGB, 2 raw pixels */
 const Ptv=G.program(FQ,`in vec2 u;out vec4 o;uniform sampler2D uA;uniform vec2 uRes,uOut;uniform float uT;uniform int uTv;
 vec3 yiq(vec3 c){return vec3(dot(c,vec3(.299,.587,.114)),dot(c,vec3(.596,-.274,-.322)),dot(c,vec3(.211,-.523,.312)));}
 vec3 rgb(vec3 c){return vec3(dot(c,vec3(1.,.956,.621)),dot(c,vec3(1.,-.272,-.647)),dot(c,vec3(1.,-1.106,1.703)));}
 float rnd(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 vec3 tap(vec2 p){return(texture(uA,p+vec2(0.,.35/uRes.y)).rgb+texture(uA,p-vec2(0.,.35/uRes.y)).rgb)*.5;}
 void main(){if(uTv==2){o=vec4(texture(uA,(floor(u*uRes)+.5)/uRes).rgb,1.);return;}
  vec2 p=u;vec2 d=u-.5;
  if(uTv==0){p=.5+d*(1.+dot(d,d)*.035);}
  vec2 px=1./uRes;vec3 c;
  if(uTv==0){vec3 y0=yiq(tap(p));float yl=yiq(tap(p-vec2(px.x,0.))).x,yr=yiq(tap(p+vec2(px.x,0.))).x;
   float Y=y0.x+(y0.x-(yl+yr)*.5)*.28;Y=mix(Y,(yl+yr+y0.x)/3.,.18);
   vec2 iq=vec2(0.);float w=0.;for(int i=-4;i<=4;i++){float g=exp(-float(i*i)*.11);iq+=yiq(texture(uA,p+vec2((float(i)+.8)*px.x,0.)).rgb).yz*g;w+=g;}
   c=rgb(vec3(Y,iq/w*1.06));}
  else{c=tap(p);c+=(c-(tap(p-vec2(px.x,0.))+tap(p+vec2(px.x,0.)))*.5)*.35;}
  float lines=uOut.y/uRes.y;float k=clamp((lines-1.4)/.8,0.,1.);
  float s=.5+.5*cos(6.2832*(p.y*uRes.y-.5));float lum=dot(c,vec3(.3,.59,.11));
  c*=mix(1.,mix(uTv==0?.72:.84,1.,s)*(uTv==0?1.13:1.06),k*(1.-lum*.35));
  if(uTv==0){c+=(rnd(floor(u*uRes)+fract(uT)*91.)-.5)*.028;c*=1.-dot(d,d)*.42;
   vec2 e=smoothstep(vec2(0.),vec2(.006,.008),p)*smoothstep(vec2(0.),vec2(.006,.008),1.-p);c*=e.x*e.y;}
  o=vec4(c,1.);}`);

 /* --- textures & meshes --- */
 const T={noise:G.tex(Paint.noise(),{rep:true}),deck:G.tex(Paint.deck(),{rep:true,mip:true}),steel:G.tex(Paint.steel(),{rep:true}),iron:G.tex(Paint.iron(),{rep:true}),white:G.tex(Paint.white()),grad:G.tex(Paint.grad()),ghost:G.tex(Paint.ghost()),ship:G.tex(Paint.ship()),
  sky:G.tex(Paint.sky()),far:G.tex(Paint.far()),glow:G.tex(Paint.glow()),star:G.tex(Paint.star()),smoke:G.tex(Paint.smoke()),env:G.tex(Paint.env())};
 const tableCv=Paint.table(),holoCv=Paint.holo();T.table=G.tex(tableCv);T.holo=G.tex(holoCv);
 for(const b of BANNERS)b.tex=[G.tex(Paint.banner(b.id,false)),G.tex(Paint.banner(b.id,true))];
 const A=[],mesh=f=>{const o=[];f(o);return G.mesh(o)};
 const Mground=mesh(o=>Build.ground(o,400,20,150)),Mdisc=mesh(o=>Build.disc(o,1.2,TABLE_Y)),Mrim=mesh(o=>{const n=48;for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,p=(t,r,y)=>[Math.sin(t)*r,y,Math.cos(t)*r];Build.quad(o,p(a,1.27,0),p(b,1.27,0),p(b,1.2,TABLE_Y),p(a,1.2,TABLE_Y),[i/6,1],[(i+1)/6,1],[(i+1)/6,.7],[i/6,.7])}});
 /* a standard: pylon, T-shaped projector head, running lights, and the banner of light it throws */
 const fin=[[.40,1.395],[.46,1.43],[.515,1.565],[.47,1.555],[.40,1.525]],spike=[[-.05,1.55],[.05,1.55],[.034,1.66],[0,1.84],[-.034,1.66]],ear=[[.20,1.55],[.255,1.55],[.262,1.63],[.235,1.66]];
 const Mpole=mesh(o=>{Build.plaque(o,0,.76,-.12,.075,1.5,.07,.016);Build.plaque(o,0,.05,-.10,.36,.10,.30,.03);Build.plaque(o,0,.42,-.11,.12,.22,.09,.02)}),
  Mbar=mesh(o=>{Build.plaque(o,0,1.46,0,.82,.185,.10,.03);Build.prism(o,fin,-.04,.035);Build.prism(o,Build.mirror(fin),-.04,.035);Build.prism(o,spike,-.03,.03);Build.prism(o,ear,-.025,.02);Build.prism(o,Build.mirror(ear),-.025,.02)}),
  Mplate=mesh(o=>Build.plaque(o,0,1.46,.04,.74,.12,.06,.014)),
  Mlit=mesh(o=>{const bar=(x,y,w,h,z)=>Build.plaque(o,x,y,z,w,h,.012,.002);bar(0,1.375,.66,.016,.045);bar(0,1.545,.36,.010,.045);for(const q of[-1,1]){bar(q*.415,1.46,.012,.10,.045);Build.prism(o,q>0?[[.462,1.46],[.500,1.545],[.484,1.545],[.452,1.47]]:[[-.462,1.46],[-.452,1.47],[-.484,1.545],[-.500,1.545]],.036,.04)}Build.prism(o,[[-.016,1.60],[.016,1.60],[.010,1.70],[0,1.75],[-.010,1.70]],.031,.036);bar(0,.62,.016,.30,-.08);bar(0,.05,.24,.014,.052)}),
  Mcloth=mesh(o=>Build.cloth(o,.62,.98,6,12)),Mwall=mesh(o=>Build.wall(o,1,0,1)),Mholo=mesh(o=>Build.disc(o,1.06,0));
 const CAST={},asked={},join=(id,d)=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>{CAST[id]={d,m:G.packed(b64(d.mesh)),t:G.tex(i),img:i};res()};i.onerror=rej;i.src=d.tex}),
  ready=Promise.all([join('thomas',HERO),join('orion',ORION)]),
  /* fetch a character's file once; resolves when they can be shown */
  /* an alternate outfit: the character's own texture, recoloured once when first worn (see OUTFITS) */
  dress=(id,name)=>{const A=CAST[id],F=OUTFITS[id]&&OUTFITS[id][name];if(!A||!F||!A.img)return null;A.alt=A.alt||{};if(A.alt[name])return A.alt[name];
   const c=document.createElement('canvas'),w=c.width=A.img.width,h=c.height=A.img.height,X=c.getContext('2d');X.drawImage(A.img,0,0);const im=X.getImageData(0,0,w,h),D=im.data;
   /* the head keeps its own colours: every triangle above the neck is painted into a mask, in texture space */
   let K=null;if(F.head){const buf=b64(A.d.mesh),dv=new DataView(buf.buffer),n=buf.length/14,Y=i=>dv.getInt16(i*14+2,true);let lo=1e9,hi=-1e9;for(let i=0;i<n;i++){const y=Y(i);if(y<lo)lo=y;if(y>hi)hi=y}
    const top=lo+(hi-lo)*(A.d.rig.neck[0]+.01),m=document.createElement('canvas');m.width=w;m.height=h;const Q=m.getContext('2d');Q.fillStyle=Q.strokeStyle='#fff';Q.lineWidth=3;Q.lineJoin='round';
    for(let t=0;t<n;t+=3){if(Math.min(Y(t),Y(t+1),Y(t+2))<top)continue;Q.beginPath();for(let k=0;k<3;k++){const o=(t+k)*14;Q.lineTo(dv.getUint16(o+10,true)/65535*w,dv.getUint16(o+12,true)/65535*h)}Q.closePath();Q.fill();Q.stroke()}
    K=Q.getImageData(0,0,w,h).data}
   /* F.jaw: the lower face, triangles between two heights on the front half of the head, painted with fn(r,g,b,noise) */
   let J=null;if(F.jaw){const buf=b64(A.d.mesh),dv=new DataView(buf.buffer),n=buf.length/14,Y=i=>dv.getInt16(i*14+2,true),Z=i=>dv.getInt16(i*14+4,true);let lo=1e9,hi=-1e9;for(let i=0;i<n;i++){const y=Y(i);if(y<lo)lo=y;if(y>hi)hi=y}
    const y0=lo+(hi-lo)*F.jaw.y[0],y1=lo+(hi-lo)*F.jaw.y[1],top=lo+(hi-lo)*A.d.rig.neck[0];let zs=0,zn=0;for(let i=0;i<n;i++)if(Y(i)>top){zs+=Z(i);zn++}const zc=zn?zs/zn:0,fw=F.jaw.back?-1:1;
    const m=document.createElement('canvas');m.width=w;m.height=h;const Q=m.getContext('2d');Q.fillStyle=Q.strokeStyle='#fff';Q.lineWidth=2;Q.lineJoin='round';
    for(let t=0;t<n;t+=3){const ya=Math.min(Y(t),Y(t+1),Y(t+2)),yb=Math.max(Y(t),Y(t+1),Y(t+2));if(ya<y0||yb>y1)continue;if(fw*((Z(t)+Z(t+1)+Z(t+2))/3-zc)<0)continue;
     Q.beginPath();for(let k=0;k<3;k++){const o=(t+k)*14;Q.lineTo(dv.getUint16(o+10,true)/65535*w,dv.getUint16(o+12,true)/65535*h)}Q.closePath();Q.fill();Q.stroke()}
    Q.filter='blur(9px)';Q.drawImage(m,0,0);Q.filter='none';J=Q.getImageData(0,0,w,h).data}
   const hn=i=>{const v=Math.sin(i*.0137+((i*2654435761)>>>0)*1e-9)*43758.5453;return v-Math.floor(v)};
   for(let i=0;i<D.length;i+=4){let o=(K&&K[i]>127?F.head:F.px)(D[i],D[i+1],D[i+2]);if(J&&J[i]>8){const q=F.jaw.fn(o[0],o[1],o[2],hn(i>>2)),a=J[i]/255;o=[o[0]+(q[0]-o[0])*a,o[1]+(q[1]-o[1])*a,o[2]+(q[2]-o[2])*a]}D[i]=o[0];D[i+1]=o[1];D[i+2]=o[2]}X.putImageData(im,0,0);return A.alt[name]={t:G.tex(c),light:F.light||A.d.light}},
  load=id=>CAST[id]?Promise.resolve():asked[id]||(asked[id]=new Promise((res,rej)=>{const s=document.createElement('script');s.src='assets/'+id+'.js?v=20261219a';s.onload=res;s.onerror=()=>{delete asked[id];rej(Error(id))};document.head.append(s)}).then(()=>join(id,CASTDATA[id])));

 /* --- framebuffers --- */
 let W=0,fb=null;
 function size(w){if(w===W)return;W=w;if(fb)Object.values(fb).forEach(f=>f.free());
  fb={scene:G.target(W,LINES,true),a:G.target(W,LINES),b:G.target(W,LINES),b1:G.target(W>>2,LINES>>2),b2:G.target(W>>2,LINES>>2),frame:G.target(W,LINES)}}
 const hudTex=G.tex(null,{w:4,h:4});

 /* --- particles --- */
 const R=Math.random,embers=Array.from({length:80},()=>({x:(R()-.5)*7,y:R()*3.4,z:-3+R()*6.2,v:.18+R()*.5,p:R()*9,s:.010+R()*.026}));
 const smokes=Array.from({length:11},(_,i)=>({x:(R()-.5)*9,y:.15+R()*.5,z:-5+i*.55,v:.06+R()*.12,s:1.2+R()*1.6,r:R()*6}));

 const eye=[0,0,0];let VP=null,flip=0,NV=null,EN=null;
 const S={T,ready,size,load,dress,def:id=>CAST[id]&&CAST[id].d,get W(){return W},eye:()=>eye,
  project(p){const q=M4.pt(VP,p);return[(q[0]/q[3]*.5+.5)*W,(.5-q[1]/q[3]*.5)*LINES,q[3]]},
  bannerPos(b,st,i){const s=sstep(0,1,st.sel[i]);return{x:b.x*(1-.05*s*(Math.abs(b.x)>1.2?1:-.6)),y:lerp(-2.3,0,st.rise[i])+.07*s,z:b.z+.26*s,s:b.w*(1+.08*s)}},

  render(t,st,hud,out){if(st.stage)S.stage.draw(t,st);else S.menu(t,st);S.post(t,st,hud,out)},

  menu(t,st){
   /* camera */
   const sw=st.calm?0:1,cx=Math.sin(t*.21)*.16*sw+st.cam.x,cy=1.22+Math.sin(t*.17)*.03*sw+st.cam.y,cz=5.35+st.cam.z;
   /* st.shot, when a campaign cutscene plays on the deck: the camera stands where it says ({e: eye, l: look, f: field of view}) */
   const sh=st.shot,tx=st.cam.tx,ty=.93+st.cam.ty,e=sh?sh.e:[cx,cy,cz],L0=sh?sh.l:[tx,ty,0],V=M4.look(e,L0);VP=M4.mul(M4.persp((sh&&sh.f||29.5)*Math.PI/180,W/480,.1,60),V);
   const yaw=Math.atan2(e[0]-L0[0],e[2]-L0[2]),pitch=Math.atan2(e[1]-L0[1],Math.hypot(e[0]-L0[0],e[2]-L0[2]));
   const right=[V[0],V[4],V[8]],up=[V[1],V[5],V[9]];
   const hor=this.project([e[0]-Math.sin(yaw)*400,e[1],e[2]-Math.cos(yaw)*400])[1]/LINES;

   gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.disable(gl.STENCIL_TEST);fb.scene.bind();gl.depthMask(true);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
   gl.disable(gl.DEPTH_TEST);if(!st.set){Psky.use().set({uSky:T.sky,uFar:T.far,uN:T.noise,uT:t,uAsp:W/480,uHz:Paint.HZ,uOff:[-yaw*.9,Paint.HZ-hor]});G.quad()}
   gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);

   const sun=V3.nrm([.14,.78,-.62]);
   const LD=[...V3.nrm([-.55,.62,.75]),...V3.nrm([.4,.45,-1]),...V3.nrm([1,.1,.35])],fl=st.flare,NO=[0,0,0];
   const A=CAST[st.who],dr=st.outfit&&st.outfit[st.who]&&S.dress(st.who,st.outfit[st.who]),Mhero=A.m,Thero=dr?dr.t:A.t,OH=A.d.height,rig=A.d.rig,sw1=st.swap;
   const base={uVP:VP,uV:V,uT:t,uSun:sun,uLD:LD,uLC:[.98,.92,.86,2.1,.74,.36,.26,.20+fl*.4,.26+fl*.9],uAmb:[.29,.29,.31],uFog:[.29,.125,.15],uFogR:[4.5,24],uTint:[1,1,1],uGlow:NO,uEnvT:T.env,uEnv:0,uCut:0,uAlpha:1,uShadow:0,uMode:0,uRep:1,uFlat:[0,0,0,0],uLook:NO,uRig:[...rig.neck,...rig.half],uPv:rig.pivot,uPh:0,uUp:NO,uHolo:0,uGl:0,uEdge:0,uUnit:1,uEm:0,uIn:0,uSkin:0};
   /* st.set: a set instead of the deck (the Nostra, js/nostra.js), lit by its own lamps */
   if(st.set)Object.assign(base,st.set.space?ENDING.LIGHT.space:st.set.bridge?ENDING.LIGHT.bridge:NOSTRA.LIGHT);
   const I=M4.trs(0,0,0),OM=M4.trs(0,TABLE_Y,0,st.turn,OH),order=[1,2,0,3];P.use().set(base);
   /* st.pose: a pose for the hero (rig.js Pose), so a cutscene on the deck can move them */
   const rgH=st.pose?S.rig(st.who):null,bones=rgH?(st.bm=Rig.mats(rgH,st.pose(t),st.bm)):null,skin=()=>bones?{uSkin:1,uBone:bones}:{uSkin:0};
   const LIT=i=>{const s=st.sel[i],h=st.hit[i];return[lerp(1.0,.25,s)+h,lerp(.16,.72,s)+h,lerp(.14,1.1,s)+h]};
   const hero=(lining=0)=>{P.set({uM:OM,uMode:1,uTex:Thero,uLook:st.look,uEnv:st.veil?0:A.d.shine,uTint:st.veil?[.04,.05,.07]:A.d.tint,uGlow:[.15*sw1,.7*sw1,1.5*sw1],uGl:sw1,uUnit:A.d.unit||1,uEm:st.veil?0:A.d.em||0,uIn:lining,uUp:[.02,.14,.28],...skin()});Mhero.draw();P.set({uMode:0,uUp:NO,uGl:0,uGlow:NO,uUnit:1,uEm:0,uIn:0,uSkin:0})};
   const frames=()=>order.forEach(i=>{if(st.rise[i]<.01)return;const b=BANNERS[i],s=st.sel[i],q=S.bannerPos(b,st,i),k=lerp(.62,.95,s)+st.hit[i]*.6;
    P.set({uM:M4.trs(q.x,q.y,q.z,0,q.s),uTint:[k,k,k],uMode:0,uEnv:.5+.4*s,uTex:T.steel});Mbar.draw();P.set({uTex:T.iron,uEnv:.45,uTint:[k*.8,k*.95,k*1.25]});Mpole.draw();P.set({uEnv:.1,uTint:[k*.4,k*.45,k*.6]});Mplate.draw();
    P.set({uTex:T.white,uEnv:0,uTint:NO,uGlow:LIT(i)});Mlit.draw();P.set({uGlow:NO})});
   const lights=()=>{gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);order.forEach(i=>{if(st.rise[i]<.05)return;const b=BANNERS[i],s=st.sel[i],q=S.bannerPos(b,st,i),k=lerp(.66,1.0,s),turn=Math.sin(st.spin[i]),blue=Math.cos(st.spin[i])<0,g=.05*s+st.hit[i]*.8;
     P.set({uM:M4.trs(q.x,q.y+1.365*q.s,q.z+.03,st.spin[i],q.s),uMode:2,uPh:i*1.9,uTex:b.tex[blue?1:0],uCut:1,uHolo:1,uTint:[k,k,k],uGlow:[g,g,g],uAlpha:lerp(.86,.95,s),uGl:Math.abs(turn)*.8+st.hit[i]*.5});Mcloth.draw()});
    P.set({uMode:0,uCut:0,uHolo:0,uGl:0,uGlow:NO,uAlpha:1});gl.disable(gl.BLEND)};

   const q=[],push=(x,y,z,s,r,g,b,a,rot=0,h=s)=>{const c=Math.cos(rot),n=Math.sin(rot),v=(i,j,u,w)=>{const X=i*s*c-j*h*n,Y=i*s*n+j*h*c;q.push(x+right[0]*X+up[0]*Y,y+right[1]*X+up[1]*Y,z+right[2]*X+up[2]*Y,u,w,r,g,b,a)};v(-1,-1,0,1);v(1,-1,1,1);v(1,1,1,0);v(-1,-1,0,1);v(1,1,1,0);v(-1,1,0,0)};
   /* headset light: follows the same head turn as the vertex shader */
   const headset=()=>{if(!rig.comm||st.veil)return;let p=[...rig.comm];const pz=rig.pivot,lc=dr?dr.light:A.d.light;const ry=(p,a)=>[p[0]*Math.cos(a)+p[2]*Math.sin(a),p[1],p[2]*Math.cos(a)-p[0]*Math.sin(a)];p=ry(p,st.look[1]);p[2]-=pz;p=ry(p,st.look[0]);p[2]+=pz;p[0]+=Math.pow(sstep(.05,1,.8826),1.5)*.006*Math.sin(t*.85);p[1]+=.0028*Math.sin(t*1.7);
    if(bones){const m=bones,o=4*16;p=[m[o]*p[0]+m[o+4]*p[1]+m[o+8]*p[2]+m[o+12],m[o+1]*p[0]+m[o+5]*p[1]+m[o+9]*p[2]+m[o+13],m[o+2]*p[0]+m[o+6]*p[1]+m[o+10]*p[2]+m[o+14]]} /* posed: the light rides on the head bone */
    p=ry(p,st.turn);const x=p[0]*OH,y=p[1]*OH+TABLE_Y,z=p[2]*OH+.03;eye[0]=x;eye[1]=y;eye[2]=z;const pu=.8+.2*Math.sin(t*3.1);
    push(x,y,z,.035+fl*.1,...lc,.5*pu+fl);push(x,y,z,.012,...lc.map(v=>.6+.4*v),.6*pu+fl);Pspr.set({uTex:T.glow});G.stream(q);q.length=0;
    push(x,y,z,.07*pu+fl*.95,...lc.map(v=>lerp(v,1,.25*fl)),.35*pu+fl*.8);Pspr.set({uTex:T.star});G.stream(q);q.length=0};

   /* a set: the Nostra's decks (js/nostra.js), or the ending's space and the black ship's bridge (js/ending.js) */
   if(st.set){const out=st.set.space||st.set.bridge,N=out?(EN||(EN=makeEnding({G,gl,P,Pspr,T}))):(NV||(NV=makeNostra({G,gl,P,Pspr,T}))),d=st.set.deck|0,man=!st.set.empty&&!st.set.space,ts=out?st.set.t:t;
    if(out)N.back(st.set,ts,VP,e,right,up);P.use().set(base);
    if(out)N.solid(st.set,ts);else N.solid(d);
    if(man){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.EQUAL,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);gl.depthMask(false);
     P.set({uShadow:TABLE_Y,uFlat:[.0,.0,.01,.55],uM:OM,uMode:1,uLook:st.look,uGl:sw1,uUnit:A.d.unit||1,...skin()});Mhero.draw();
     gl.disable(gl.STENCIL_TEST);gl.disable(gl.BLEND);gl.depthMask(true);P.set({uShadow:0,uFlat:[0,0,0,0],uMode:0,uGl:0,uUnit:1,uSkin:0});hero(1)}
    if(out)N.light(st.set,ts,VP,e,right,up);else N.light(d,t,VP,right,up);
    if(man){gl.enable(gl.BLEND);gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);Pspr.use().set({uVP:VP});headset()}
    gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);return}

   /* polished deck: draw the world mirrored, then lay the floor over it as tinted glass */
   const mir=o=>M4.mul(VP,new Float32Array([1,0,0,0,0,-1,0,0,0,0,1,0,0,2*o,0,1]));
   P.set({uVP:mir(0)});frames();lights();P.set({uVP:mir(TABLE_Y)});hero();P.set({uVP:VP});
   gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.clear(gl.DEPTH_BUFFER_BIT);
   P.set({uM:I,uTex:T.deck,uTint:[.70,.70,.82],uAlpha:.76});Mground.draw();
   const D=M4.trs(0,0,0,st.calm?.3:t*.05);
   gl.disable(gl.BLEND);P.set({uM:D,uTex:T.steel,uEnv:.4,uTint:[.55,.58,.66],uAlpha:1});Mrim.draw();
   gl.enable(gl.BLEND);P.set({uTex:T.table,uFogR:[50,60],uTint:[.36,.36,.36],uGlow:[.36,.36,.36],uEnv:0,uAlpha:.84});Mdisc.draw();P.set({uGlow:NO,uAlpha:1});

   /* planar shadows, stencilled so overlaps do not double up */
   gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.EQUAL,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);gl.depthMask(false);
   P.set({uShadow:TABLE_Y,uFlat:[.01,.01,.04,.6],uM:OM,uMode:1,uLook:st.look,uGl:sw1,uUnit:A.d.unit||1,...skin()});Mhero.draw();
   P.set({uMode:0,uGl:0,uUnit:1,uSkin:0,uShadow:.004,uFlat:[.02,.01,.04,.5]});order.forEach(i=>{if(st.rise[i]<.2)return;const q=S.bannerPos(BANNERS[i],st,i);P.set({uM:M4.trs(q.x,q.y,q.z,0,q.s)});Mbar.draw()});
   gl.disable(gl.STENCIL_TEST);gl.disable(gl.BLEND);gl.depthMask(true);P.set({uShadow:0,uFlat:[0,0,0,0]});

   hero(1);frames();lights();

   /* projected light: floating map, table wall, rings scanning the hero */
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);const fk=.9+.1*Math.sin(t*23)*(st.calm?0:1);
   P.set({uTint:NO,uFogR:[50,60],uTex:T.holo});for(const[h,k]of[[.035,.26],[.07,.13]]){P.set({uM:M4.trs(0,TABLE_Y+h,0,st.calm?.3:t*.05),uGlow:[k*fk,k*fk,k*fk]});Mholo.draw()}
   P.set({uTex:T.grad,uEdge:1});if(!st.shot){P.set({uM:new Float32Array([1.2,0,0,0,0,.34,0,0,0,0,1.2,0,0,TABLE_Y,0,1]),uGlow:[.03*fk,.13*fk,.26*fk]});Mwall.draw()}
   if(!st.calm&&!st.shot)for(let i=0;i<2;i++){const f=(t*.17+i*.5)%1,a=Math.sin(f*Math.PI),r=.66+.03*Math.sin(t*2+i);P.set({uM:new Float32Array([r,0,0,0,0,.10,0,0,0,0,r,0,0,TABLE_Y+f*1.75,0,1]),uGlow:[.06*a,.26*a,.48*a]});Mwall.draw()}
   P.set({uGlow:NO,uTint:[1,1,1],uEdge:0});gl.depthMask(true);gl.disable(gl.BLEND);

   /* sprites */
   gl.enable(gl.BLEND);gl.depthMask(false);
   for(const m of smokes){const x=((m.x+t*m.v+4.5)%9+9)%9-4.5,a=sstep(4.5,2.8,Math.abs(x));push(x,m.y,m.z,m.s,.17,.10,.16,.28*a,m.r+t*.02)}
   Pspr.use().set({uVP:VP,uTex:T.smoke});gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);G.stream(q);q.length=0;
   /* dropships and far-off gunfire */
   if(!st.calm){const SH=[[34,-26,4.7,1.05,0,.75],[40,-32,6.3,.8,11,-.6],[28,-20,3.7,.62,19,.95]],ex=[];SH.forEach(([span,z,y,k,off,v])=>{const f=(((t+off)*v/span)%1+1)%1,x=(f-.5)*span,yy=y+Math.sin(t*.4+off)*.15,d=v>0?1:-1;push(x,yy,z,k*d,.055,.03,.07,.97,0,k*.31);ex.push([x-d*k*.95,yy,z+.1,k])});
    Pspr.set({uTex:T.ship});G.stream(q);q.length=0;for(const[x,y,z,k]of ex){push(x,y,z,k*(.30+.05*Math.sin(t*31)),.5,.8,1,.9);push(x,y,z,k*.8,.2,.45,1,.22)}
    for(let i=0;i<4;i++){const T0=t*.55+i*.27,n=Math.floor(T0),f=T0-n,h=k=>{const v=Math.sin((n*7+i*31+k)*127.1)*43758.5;return v-Math.floor(v)};if(h(1)<.75&&f<.5){const d=h(2)<.5?1:-1,x=(h(3)-.5)*20+d*f*16,y=1.6+h(4)*2.2+f*h(5)*3;const c=d>0?[1,.25,.15]:[.3,.7,1];push(x,y,-22,.75,...c,.95,d*Math.atan2(h(5)*3,16),.05)}}}
   for(const m of embers){const y=(m.y+t*m.v)%3.6,a=sstep(0,.4,y)*sstep(3.6,2.2,y)*(.55+.45*Math.sin(t*7+m.p*5));push(m.x+Math.sin(t*.9+m.p)*.25+y*.2,y,m.z,m.s,1,.5,.14,a)}
   BANNERS.forEach((b,i)=>{const s=st.sel[i]*st.rise[i];if(s>.02){const p=S.bannerPos(b,st,i);push(p.x,p.y+.95*p.s,p.z-.5,1,.2,.55,1,.30*s*(1+.12*Math.sin(t*5)))}});
   gl.blendFunc(gl.SRC_ALPHA,gl.ONE);Pspr.set({uTex:T.glow});G.stream(q);q.length=0;
   headset();
   /* lens flare off the eclipse's bright edge: a chain of hexagons through the screen centre */
   {const E=Paint.ECL,asp=W/480,ox=-yaw*.9,X=((E.dx-.5-ox*.45)/.7)/(asp/1.333)*2,Y=1-2*(E.dy-(Paint.HZ-hor)),id=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),k=st.lens*(st.calm?1:.92+.08*Math.sin(t*2.3));
    const sp=(f,w,r,g,b,a)=>{const x=X*(1-f),y=Y*(1-f),h=w*asp;for(const[i,j,u,v]of[[-1,-1,0,1],[1,-1,1,1],[1,1,1,0],[-1,-1,0,1],[1,1,1,0],[-1,1,0,0]])q.push(x+i*w,y+j*h,0,u,v,r,g,b,a*k)};
    if(k>.01){gl.disable(gl.DEPTH_TEST);sp(.55,.05,.3,.6,1,.12);sp(.8,.025,.4,1,.8,.14);sp(1.35,.07,1,.5,.3,.09);sp(1.6,.035,.5,.7,1,.13);sp(1.95,.13,.4,.4,1,.06);Pspr.set({uVP:id,uTex:T.ghost});G.stream(q);q.length=0;sp(0,.30,1,.62,.4,.42);Pspr.set({uTex:T.star});G.stream(q);q.length=0}}
   gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);

   },

  post(t,st,hud,out){
   /* frame feedback, bloom, composite */
   const fl=st.flare;
   const prev=flip?fb.a:fb.b,cur=flip?fb.b:fb.a;flip^=1;
   cur.bind();Pmix.use().set({uA:fb.scene.t,uB:prev.t,uK:st.calm?0:.26+.4*fl*(fl<1?1:1)*.5});G.quad();
   fb.b1.bind();Pbri.use().set({uA:cur.t,uPx:[2/W,2/LINES]});G.quad();
   fb.b2.bind();Pblur.use().set({uA:fb.b1.t,uPx:[1/fb.b1.w,0]});G.quad();fb.b1.bind();Pblur.set({uA:fb.b2.t,uPx:[0,1/fb.b1.h]});G.quad();
   G.retex(hudTex,hud,true);
   fb.frame.bind();Pfrm.use().set({uA:cur.t,uB:fb.b1.t,uH:hudTex,uFlash:st.flash,uFade:st.fade,uDim:st.dim,uBlur:st.blur||0,uPx:[1/W,1/LINES]});G.quad();
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,out.width,out.height);
   Ptv.use().set({uA:fb.frame.t,uRes:[W,LINES],uOut:[out.width,out.height],uT:st.calm?0:t,uTv:st.tv});G.quad()},

  /* rig a character the first time it has to move: bone weights go into a second buffer on its mesh */
  rig(id){const A=CAST[id];if(!A||A.rig===false)return null;if(!A.rig){try{A.rig=Rig.build(id,A.d,b64(A.d.mesh))}catch(e){console.warn('rig',id,e);A.rig=false;return null}gl.bindVertexArray(A.m.vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,A.rig.W,gl.STATIC_DRAW);gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,4,gl.UNSIGNED_BYTE,false,4,0);gl.bindVertexArray(null)}return A.rig},
  /* one red area on the war table turns blue */
  flipTile(){const reds=Paint.MAP.filter(m=>!m.blue&&Paint.MAP.some(n=>n.blue&&Math.hypot(n.x-m.x,n.y-m.y)<48));if(reds.length)reds[Math.random()*reds.length|0].blue=true;else Paint.MAP.forEach(m=>m.blue=m.y>280);Paint.table(tableCv);G.retex(T.table,tableCv);Paint.holo(holoCv);G.retex(T.holo,holoCv)}};
 S.stage=makeStage({rig:id=>S.rig(id),dress,gl,G,P,Pspr,T,CAST,mesh,Mrim,Mdisc,Mwall,W:()=>W,fb:()=>fb,setVP:v=>VP=v,project:p=>S.project(p)});
 return S}
