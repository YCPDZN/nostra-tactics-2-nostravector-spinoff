'use strict';
/* Every texture except the hero is painted here at load time, at 2003-sized resolutions. */
const Paint=(()=>{
 let seed=7;const R=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',{willReadFrequently:true})]};
 /* tileable fractal noise, 0..1 */
 function fbm(n,base,oct){const out=new Float32Array(n*n);let amp=1,tot=0;
  for(let o=0,f=base;o<oct;o++,f*=2,amp*=.5){const g=Array.from({length:f*f},R);tot+=amp;
   for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=x/n*f,Y=y/n*f,i=X|0,j=Y|0,u=X-i,v=Y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),k=(p,q)=>g[(q%f)*f+p%f];
    out[y*n+x]+=amp*lerp(lerp(k(i,j),k(i+1,j),a),lerp(k(i,j+1),k(i+1,j+1),a),b)}}
  let lo=9,hi=-9;for(const v of out){lo=Math.min(lo,v);hi=Math.max(hi,v)}return out.map(v=>(v-lo)/(hi-lo))}
 const ramp=(stops,t)=>{let i=0;while(i<stops.length-2&&t>stops[i+1][0])i++;const[a,c]=stops[i],[b,d]=stops[i+1],k=clamp((t-a)/(b-a));return c.map((v,q)=>lerp(v,d[q],k))};
 function fromNoise(n,f,stops,alpha){const[c,x]=cv(n,n),d=x.createImageData(n,n);for(let i=0;i<n*n;i++){const r=ramp(stops,f[i]);d.data.set([r[0],r[1],r[2],alpha?f[i]*255:255],i*4)}x.putImageData(d,0,0);return c}

 const noise=()=>fromNoise(256,fbm(256,4,6),[[0,[0,0,0]],[1,[255,255,255]]]);
 function metal(stops,scr=50){const a=fbm(128,4,5),b=fbm(128,32,2),c=fromNoise(128,a.map((v,i)=>v*.6+b[i]*.4),stops),x=c.getContext('2d');
  for(let i=0;i<scr;i++){x.strokeStyle=`rgba(${R()<.5?'220,235,255':'4,6,12'},${.08+R()*.16})`;x.lineWidth=.6;x.beginPath();const X=R()*128,Y=R()*128;x.moveTo(X,Y);x.lineTo(X+R()*30-8,Y+R()*6-3);x.stroke()}return c}
 const steel=()=>metal([[0,[34,38,50]],[.45,[84,92,110]],[.75,[138,150,170]],[1,[206,218,232]]]);
 const iron=()=>metal([[0,[14,16,24]],[.5,[38,42,54]],[1,[84,92,108]]]);
 /* landing-deck plates: seams, bolts, scorch, a few running lights */
 function deck(){const n=256,a=fbm(n,4,5),b=fbm(n,32,3),c=fromNoise(n,a.map((v,i)=>v*.6+b[i]*.4),[[0,[20,20,28]],[.5,[50,48,60]],[1,[104,98,108]]]),x=c.getContext('2d');
  const plate=(X,Y,w,h,sh)=>{x.fillStyle=`rgba(${sh>0?'190,200,220':'0,0,8'},${Math.abs(sh)})`;x.fillRect(X,Y,w,h);x.strokeStyle='rgba(2,3,8,.95)';x.lineWidth=3;x.strokeRect(X,Y,w,h);x.strokeStyle='rgba(170,185,215,.35)';x.lineWidth=1;x.beginPath();x.moveTo(X+2.5,Y+h-3);x.lineTo(X+2.5,Y+2.5);x.lineTo(X+w-3,Y+2.5);x.stroke();
   x.fillStyle='rgba(6,8,14,.9)';for(const[i,j]of[[8,8],[w-8,8],[8,h-8],[w-8,h-8]]){x.beginPath();x.arc(X+i,Y+j,2.2,0,7);x.fill()}};
  plate(0,0,160,96,.06);plate(160,0,96,160,-.14);plate(0,96,96,160,-.08);plate(96,160,160,96,.08);plate(96,96,64,64,-.28);
  x.fillStyle='#0a0c14';for(let i=0;i<5;i++)x.fillRect(102+i*11,104,6,48);
  x.fillStyle='#ff4a30';x.fillRect(176,78,64,4);x.fillStyle='#46b4ff';x.fillRect(20,232,40,4);return c}

 /* sky and skyline share one mapping: each covers 1/0.7 of a 4:3 screen. Horizon at v=HZ */
 const HZ=.40, ECL={x:512,y:124,r:92};
 function sky(){const W=1024,H=538,[c,x]=cv(W,H),hz=HZ*H;let g=x.createLinearGradient(0,0,0,H);
  [[0,'#04060f'],[.10,'#0b1024'],[.20,'#26142f'],[.29,'#5e1730'],[.35,'#a82c22'],[.385,'#ee6a2c'],[HZ,'#ffb268'],[HZ+.012,'#6a2a24'],[.6,'#2c1420'],[1,'#0c0a14']].forEach(q=>g.addColorStop(...q));x.fillStyle=g;x.fillRect(0,0,W,H);
  for(let i=0;i<260;i++){const y=R()**1.6*hz*.85;x.fillStyle=`rgba(${R()<.3?'255,210,190':'200,225,255'},${(1-y/hz)*(.3+R()*.7)})`;const q=R()<.08?2:1;x.fillRect(R()*W,y,q,q)}
  const{x:X,y:Y,r}=ECL;x.globalCompositeOperation='lighter';
  g=x.createRadialGradient(X,Y,r*.9,X,Y,r*3.1);[[0,'rgba(255,236,206,1)'],[.045,'rgba(255,206,140,.95)'],[.10,'rgba(255,128,64,.7)'],[.26,'rgba(206,44,52,.36)'],[.6,'rgba(90,20,70,.14)'],[1,'rgba(30,10,50,0)']].forEach(q=>g.addColorStop(...q));x.fillStyle=g;x.fillRect(0,0,W,H);
  for(let i=0;i<46;i++){const a=R()*6.2832,l=r*(1.15+R()*.75),w=.015+R()*.03;g=x.createRadialGradient(X,Y,r*.95,X,Y,l);g.addColorStop(0,`rgba(255,190,130,${.10+R()*.14})`);g.addColorStop(1,'rgba(255,80,60,0)');x.fillStyle=g;x.beginPath();x.moveTo(X,Y);x.arc(X,Y,l,a-w,a+w);x.fill()}
  x.globalCompositeOperation='source-over';
  const ring=(a0,a1)=>{for(let i=0;i<15;i++){const q=1.5+i*.085;x.strokeStyle=`rgba(${i%4===1?'150,205,255':'255,186,140'},${i%5===3?.05:.10+R()*.22})`;x.lineWidth=3.2;x.beginPath();x.ellipse(X,Y,r*q,r*q*.17,-.13,a0,a1);x.stroke()}};
  ring(Math.PI,Math.PI*2);
  g=x.createRadialGradient(X-26,Y+26,6,X,Y,r);g.addColorStop(0,'#120c1c');g.addColorStop(.8,'#0d0814');g.addColorStop(.94,'#2a1018');g.addColorStop(1,'#b8552e');x.fillStyle=g;x.beginPath();x.arc(X,Y,r,0,7);x.fill();
  ring(0,Math.PI);
  x.globalCompositeOperation='lighter';const dx=X+r*Math.cos(-.85),dy=Y+r*Math.sin(-.85);g=x.createRadialGradient(dx,dy,0,dx,dy,60);g.addColorStop(0,'#fff');g.addColorStop(.12,'rgba(255,240,215,.95)');g.addColorStop(.4,'rgba(255,160,90,.32)');g.addColorStop(1,'rgba(255,80,60,0)');x.fillStyle=g;x.fillRect(0,0,W,H);ECL.dx=dx/W;ECL.dy=dy/H;return c}
 /* far layer: ridges, the enemy arcology, walkers and the Legion line */
 function far(){const W=1024,H=538,[c,x]=cv(W,H),hz=HZ*H,poly=(pts,col)=>{x.fillStyle=col;x.beginPath();pts.forEach(p=>x.lineTo(...p));x.fill()};
  const ridge=(base,amp,col,k)=>{x.fillStyle=col;x.beginPath();x.moveTo(0,hz+30);for(let i=0;i<=W;i+=14){const y=hz-base-amp*(Math.abs(Math.sin(i*.009*k+k))*.55+R()*.45);x.lineTo(i,y)}x.lineTo(W,hz+30);x.fill()};
  ridge(14,44,'rgba(92,30,44,.9)',1);
  const lights=(X,y0,w,h,n)=>{for(let i=0;i<n;i++){x.fillStyle=R()<.65?`rgba(255,${150+R()*60|0},80,${.5+R()*.5})`:`rgba(120,205,255,${.5+R()*.5})`;x.fillRect(X+(R()-.5)*w,hz-y0-R()*h,R()<.2?3:1.6,1.6)}};
  const tower=(X,w,h,col)=>{poly([[X-w,hz+20],[X-w*.8,hz-h*.55],[X-w*.45,hz-h*.6],[X-w*.36,hz-h*.92],[X-w*.1,hz-h],[X-w*.05,hz-h*1.28],[X+w*.05,hz-h*1.28],[X+w*.1,hz-h],[X+w*.36,hz-h*.92],[X+w*.45,hz-h*.6],[X+w*.8,hz-h*.55],[X+w,hz+20]],col);lights(X,2,w*1.3,h*.5,w*.7|0);lights(X,h*.55,w*.6,h*.3,w*.3|0);x.fillStyle='#ff3a28';x.fillRect(X-1.5,hz-h*1.28-2,3,3)};
  // enemy capital: arcology with a command disc, flanked by towers
  for(const[X,w,h]of[[640,16,56],[668,20,78],[806,18,66],[838,15,50],[868,20,40]])tower(X,w,h,'#2a1322');
  tower(738,50,118,'#1c0c1a');poly([[664,hz-74],[688,hz-84],[788,hz-84],[812,hz-74],[788,hz-67],[688,hz-67]],'#150914');for(let i=0;i<13;i++){x.fillStyle=i%3?'#ffb060':'#7cd0ff';x.fillRect(680+i*9.4,hz-77,4,2)}
  for(const[X,w,h]of[[196,14,50],[222,18,74],[256,15,58],[296,12,40]])tower(X,w,h,'#2a1322');
  // space elevator
  x.strokeStyle='rgba(150,190,255,.45)';x.lineWidth=1.6;x.beginPath();x.moveTo(222,hz-92);x.lineTo(214,0);x.stroke();for(let i=0;i<9;i++){x.fillStyle='rgba(255,220,180,.9)';x.fillRect(220.5-i*.75,hz-104-i*13,2.4,2.4)}
  ridge(4,20,'rgba(44,16,28,.97)',2.1);
  // four-legged siege walkers
  const walker=(X,k,f)=>{x.save();x.translate(X,hz+14);x.scale(f*k,k);x.strokeStyle=x.fillStyle='#12070e';x.lineJoin='miter';x.lineWidth=5;for(const p of[[[-16,-44],[-32,-26],[-28,2]],[[16,-44],[30,-28],[34,2]],[[-8,-42],[-12,-22],[-6,2]],[[9,-42],[14,-24],[12,2]]]){x.beginPath();p.forEach(q=>x.lineTo(...q));x.stroke()}
   poly([[-26,-46],[-20,-62],[14,-64],[28,-54],[24,-44]],'#12070e');poly([[2,-62],[8,-72],[22,-72],[26,-64]],'#12070e');x.fillRect(22,-69,34,4);x.fillRect(-18,-76,2,14);x.fillStyle='#ff3424';x.fillRect(20,-69,5,2.4);x.restore()};
  walker(420,.9,-1);walker(598,.78,1);walker(930,1.0,-1);walker(110,.95,1);
  // trooper ranks with glowing visors, and their holo standards
  for(let row=0;row<3;row++){const y=hz+4+row*8,col=['#2a0f1c','#1c0a15','#10060d'][row];for(let i=R()*6;i<W;i+=6+row*1.8+R()*2.4){const h=8+row*2.6+R()*2;x.fillStyle=col;x.fillRect(i-2,y-h,4.4,h+12);x.fillRect(i-3.2,y-h,6.6,3);x.fillRect(i-1.6,y-h-4,3.4,4.4);x.strokeStyle=col;x.lineWidth=1.4;x.beginPath();x.moveTo(i-3,y-h+6);x.lineTo(i+6,y-h-3-R()*3);x.stroke();
    if(row&&R()<.4){x.fillStyle='rgba(255,70,50,.95)';x.fillRect(i-1,y-h-2.6,2.4,1.2)}
    if(R()<.035){x.fillStyle=col;x.fillRect(i-.8,y-46-row*6,1.8,46);x.fillRect(i-9,y-47-row*6,19,2.4);const q=x.createLinearGradient(0,y-45-row*6,0,y-20-row*6);q.addColorStop(0,'rgba(255,60,50,.85)');q.addColorStop(1,'rgba(190,20,40,.45)');x.fillStyle=q;x.fillRect(i-7,y-44-row*6,15,22)}}}
  const f=x.createLinearGradient(0,hz-6,0,hz+50);f.addColorStop(0,'rgba(190,74,52,0)');f.addColorStop(.5,'rgba(120,46,48,.55)');f.addColorStop(1,'rgba(74,32,38,1)');x.globalCompositeOperation='source-atop';x.fillStyle=f;x.fillRect(0,hz-6,W,70);return c}

 /* holographic war table: hex sectors, Nostra blue against Legion red */
 const MAP=[];{const s=46;for(let q=-5;q<=5;q++)for(let r=-5;r<=5;r++){const x=s*(q+r/2),y=s*.866*r,d=Math.hypot(x,y);if(d<196&&R()>.07)MAP.push({x:256+x,y:256+y,blue:y>24})}}
 const hexP=(x,X,Y,r)=>{x.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3+Math.PI/6;x.lineTo(X+Math.cos(a)*r,Y+Math.sin(a)*r)}x.closePath()};
 function table(c){const[cc,x]=c?[c,c.getContext('2d')]:cv(512,512);x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,512,512);
  const g=x.createRadialGradient(256,256,20,256,256,256);g.addColorStop(0,'#0c2036');g.addColorStop(.86,'#060c18');g.addColorStop(.9,'#04060c');x.fillStyle=g;x.beginPath();x.arc(256,256,256,0,7);x.fill();
  x.strokeStyle='#5a6478';x.lineWidth=22;x.beginPath();x.arc(256,256,243,0,7);x.stroke();x.strokeStyle='#1a1e2a';x.lineWidth=3;for(const r of[231,254]){x.beginPath();x.arc(256,256,r,0,7);x.stroke()}
  for(let i=0;i<24;i++){const a=i/24*6.2832;x.lineWidth=i%6?5:9;x.strokeStyle=i%6?'#8fd4ff':'#ff5a3c';x.beginPath();x.arc(256,256,243,a,a+(i%6?.12:.17));x.stroke()}
  x.strokeStyle='rgba(90,180,255,.45)';x.lineWidth=2;for(const r of[222,150,80]){x.beginPath();x.arc(256,256,r,0,7);x.stroke()}
  for(const t of MAP){hexP(x,t.x,t.y,23);x.fillStyle=t.blue?'#1650b0':'#8c1420';x.fill();hexP(x,t.x,t.y,15);x.fillStyle=t.blue?'#2f86ff':'#d22630';x.fill();hexP(x,t.x,t.y,22.5);x.lineWidth=3;x.strokeStyle=t.blue?'#9fd8ff':'#ff7a66';x.stroke()}
  return cc}
 /* the layer of light floating over it */
 function holo(c){const[cc,x]=c?[c,c.getContext('2d')]:cv(512,512);x.globalCompositeOperation='source-over';x.fillStyle='#000';x.fillRect(0,0,512,512);x.lineWidth=2.5;
  for(const t of MAP){hexP(x,t.x,t.y,22);x.strokeStyle=t.blue?'#2f8cff':'#e0302c';x.stroke()}
  x.globalCompositeOperation='lighter';for(let i=0;i<40;i++){x.fillStyle=`rgba(60,170,255,${.5*(1-i/40)**2})`;x.beginPath();x.moveTo(256,256);x.arc(256,256,216,-i*.028-.03,-i*.028);x.fill()}return cc}

 const EMBLEM={ // drawn in a 100x100 box
  campaign(x){ // command spire under a ringed world
   const P=[[50,0],[55,26],[62,30],[65,52],[78,57],[82,78],[94,82],[94,94],[6,94],[6,82],[18,78],[22,57],[35,52],[38,30],[45,26]];x.moveTo(...P[0]);P.slice(1).forEach(p=>x.lineTo(...p));x.closePath();x.moveTo(44,94);x.lineTo(56,94);x.lineTo(56,76);x.lineTo(50,70);x.lineTo(44,76);x.closePath()},
  free(x){for(const s of[1,-1]){const p=(a,b)=>[50+s*a,b];x.moveTo(...p(46,2));x.lineTo(...p(44,20));x.lineTo(...p(-14,75));x.lineTo(...p(-9,84));x.lineTo(...p(-16,90));x.lineTo(...p(-23,81));x.lineTo(...p(-36,94));x.lineTo(...p(-44,86));x.lineTo(...p(-31,73));x.lineTo(...p(-40,66));x.lineTo(...p(-34,59));x.lineTo(...p(-25,64));x.lineTo(...p(30,4));x.closePath()}},
  options(x){for(let i=0;i<6;i++){const a=i/6*6.2832,w=.27,q=(t,r)=>[50+Math.cos(t)*r,50+Math.sin(t)*r];if(!i)x.moveTo(...q(a-w,46));else x.lineTo(...q(a-w,46));x.lineTo(...q(a+w,46));x.lineTo(...q(a+w+.1,34));x.lineTo(...q(a+6.2832/6-w-.1,34))}x.closePath();for(let i=6;i>=0;i--){const a=i*Math.PI/3;x[i===6?'moveTo':'lineTo'](50+Math.cos(a)*16,50+Math.sin(a)*16)}x.closePath()},
  codex(x){for(const s of[1,-1]){const p=(a,b)=>[50+s*a,b];x.moveTo(...p(3,24));x.lineTo(...p(14,14));x.lineTo(...p(47,14));x.lineTo(...p(47,72));x.lineTo(...p(16,72));x.lineTo(...p(3,86));x.closePath();if(s<0){/* lines on both pages */}}
   for(const s of[1,-1])for(let i=0;i<3;i++){const a=50+s*17,b=50+s*38,y=27+i*14;x.moveTo(a,y);x.lineTo(a,y+5);x.lineTo(b,y+5);x.lineTo(b,y);x.closePath()}}};
 /* standards are projected light: near-solid edge and emblem, glassy field */
 function banner(kind,blue){const W=160,H=260,[c,x]=cv(W,H),C=blue?{f:[40,120,255],d:[8,40,120],l:'#9fdcff',e:'#eaf8ff',m:'#4aa6ff'}:{f:[216,30,40],d:[92,6,20],l:'#ff8a78',e:'#ffe6dc',m:'#ff5a48'};
  const path=o=>{x.beginPath();x.moveTo(2+o,-2);x.lineTo(W-2-o,-2);x.lineTo(W-2-o,H-6-o*2.2);x.lineTo(W/2,H-56-o);x.lineTo(2+o,H-6-o*2.2);x.closePath()};
  path(0);x.save();x.clip();const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,`rgba(${C.f},.92)`);g.addColorStop(.45,`rgba(${C.d},.80)`);g.addColorStop(1,`rgba(${C.f},.86)`);x.fillStyle=g;x.fillRect(0,0,W,H);
  x.strokeStyle=C.m;x.globalAlpha=.26;x.lineWidth=1.2;for(let j=-1;j<16;j++)for(let i=-1;i<9;i++){hexP(x,i*20+(j&1)*10,j*17.3,11.2);x.stroke()}x.globalAlpha=1;
  x.restore();x.lineWidth=7;x.strokeStyle=C.l;path(3);x.stroke();x.lineWidth=1.6;x.strokeStyle=C.m;path(13);x.stroke();
  x.fillStyle=C.l;x.fillRect(22,20,30,4);x.fillRect(56,20,8,4);x.fillRect(W-30,20,8,4);
  x.save();x.translate(30,52);x.scale(1,1);x.beginPath();EMBLEM[kind](x);x.lineJoin='miter';x.shadowColor=C.m;x.shadowBlur=16;x.lineWidth=7;x.strokeStyle=`rgb(${C.d})`;x.stroke();x.fillStyle=C.e;x.fill(kind==='free'?'nonzero':'evenodd');x.restore();return c}
 const white=()=>{const[c,x]=cv(4,4);x.fillStyle='#fff';x.fillRect(0,0,4,4);return c};
 const grad=()=>{const[c,x]=cv(8,64),g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,'#000');g.addColorStop(.75,'#444');g.addColorStop(1,'#fff');x.fillStyle=g;x.fillRect(0,0,8,64);return c};
 const ghost=()=>{const[c,x]=cv(64,64);hexP(x,32,32,29);const g=x.createRadialGradient(32,32,4,32,32,30);g.addColorStop(0,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,.8)');x.fillStyle=g;x.fill();x.lineWidth=2;x.strokeStyle='#fff';x.stroke();return c};
 function ship(){const[c,x]=cv(128,40),p=(pts,col)=>{x.fillStyle=col;x.beginPath();pts.forEach(q=>x.lineTo(...q));x.fill()};p([[4,22],[22,14],[58,10],[70,4],[84,4],[88,12],[112,14],[124,20],[112,26],[60,32],[24,28]],'#160a16');p([[40,28],[70,28],[60,38],[48,36]],'#100710');for(let i=0;i<9;i++){x.fillStyle=i%3?'#ffb868':'#8fd8ff';x.fillRect(34+i*8,18+(i%2)*3,3,1.6)}return c}
 function glow(){const[c,x]=cv(64,64),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.25,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return c}
 function star(){const[c,x]=cv(128,128);x.globalCompositeOperation='lighter';const g=x.createRadialGradient(64,64,0,64,64,30);g.addColorStop(0,'#fff');g.addColorStop(.3,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);
  for(const[a,l,w]of[[0,64,2.4],[Math.PI/2,40,1.8],[.78,22,1.2],[-.78,22,1.2]]){x.save();x.translate(64,64);x.rotate(a);const k=x.createLinearGradient(-l,0,l,0);k.addColorStop(0,'rgba(255,255,255,0)');k.addColorStop(.5,'#fff');k.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=k;x.beginPath();x.moveTo(-l,0);x.lineTo(0,-w);x.lineTo(l,0);x.lineTo(0,w);x.fill();x.restore()}return c}
 function smoke(){const n=128,f=fbm(n,4,5),[c,x]=cv(n,n),d=x.createImageData(n,n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const r=Math.hypot(i-64,j-64)/64,a=clamp(1-r)*sstep(.25,.8,f[j*n+i]);d.data.set([255,255,255,a*255],(j*n+i)*4)}x.putImageData(d,0,0);return c}
 /* sphere map: burning horizon below, steel sky above */
 function env(){const[c,x]=cv(64,64),g=x.createLinearGradient(0,0,0,64);[[0,'#05070f'],[.2,'#3a4660'],[.34,'#f2f8ff'],[.43,'#8a9cb8'],[.5,'#d8582c'],[.56,'#120a14'],[.8,'#1c5a8c'],[1,'#02060c']].forEach(s=>g.addColorStop(...s));x.fillStyle=g;x.fillRect(0,0,64,64);return c}
 return{fbm,noise,deck,steel,iron,white,grad,ghost,ship,sky,far,table,holo,MAP,ECL,banner,glow,star,smoke,env,HZ,R}})();
