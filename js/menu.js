'use strict';
/* Title screen, main menu and options: input, layout and flow. */
{
const tv=document.getElementById('tv'),say=document.getElementById('say');
const ITEMS=[
 {id:'campaign',name:'CAMPAIGN',desc:'Fight the war from the first battle to the last.'},
 {id:'free',name:'FREE',desc:'Fight any battle that is ready, on either side, as any named character.'},
 {id:'options',name:'OPTIONS',desc:'Change the difficulty, sound, picture and screen settings.'},
 {id:'codex',name:'CODEX',desc:'Read about the officers, armies and battles of the war.'}];
const COPY='©2003 NOSTRAVECTOR';
const touch=matchMedia('(pointer: coarse)').matches;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* settings */
const cfg={music:6,sfx:8,tv:0,wide:0,diff:DIFF_DEFAULT};
try{Object.assign(cfg,JSON.parse(localStorage.getItem('nostra-tactics-2-settings')||'{}'))}catch(e){}
if(!DIFFS[cfg.diff])cfg.diff=DIFF_DEFAULT;DIFF.i=cfg.diff;
const save=()=>{try{localStorage.setItem('nostra-tactics-2-settings',JSON.stringify(cfg))}catch(e){}};
const TVN=['2003 TV','Sharp','Pixels'],WIDEN=['4:3','Wide'];
const full=document.fullscreenEnabled;
const OPTS=[{k:'diff',n:'Difficulty',list:DIFFS.map(d=>d.n)},{k:'music',n:'Music volume',max:10},{k:'sfx',n:'Effects volume',max:10},{k:'tv',n:'Picture',list:TVN},...(touch?(full?[{k:'full',n:'Full screen',list:['Off','On']}]:[]):[{k:'wide',n:'Screen shape',list:WIDEN},{k:'back',n:'Back'}])];

const G=makeGL(tv);
if(!G){tv.hidden=true;document.getElementById('err').hidden=false}else boot();

async function boot(){
 const S=makeScene(G),hud=document.createElement('canvas'),x=hud.getContext('2d');
 tv.addEventListener('webglcontextlost',e=>e.preventDefault());tv.addEventListener('webglcontextrestored',()=>location.reload());
 const pic=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=src});
 const font=(n,d)=>new FontFace(n,`url(data:font/woff;base64,${d})`).load().then(f=>document.fonts.add(f));
 const[nostra,tactics,two]=await Promise.all([pic(UI.nostra),pic(UI.tactics),pic(UI.two),S.ready,...Object.entries(UI.fonts).map(([n,d])=>font(n,d))]);

 /* --- state --- */
 let mode='title',cur=0,opt=0,row=0,page=0,pageT=0,readK=0,lock=0,now=0,modeT=0,introFade=0,pending=null;
 const st={sel:[0,0,0,0],rise:[0,0,0,0],spin:[0,0,0,0],hit:[0,0,0,0],look:[HERO.rig.yaw,0,0],who:'thomas',swap:0,turn:0,flare:0,flash:[.62,.86,1,0],lens:0,fade:0,dim:0,cam:{x:0,y:.1,z:-.4,tx:0,ty:.12},tv:cfg.tv,calm};
 let logoK=0,hudK=0,subK=0;
 Object.assign(Sound.vol,{music:cfg.music,sfx:cfg.sfx});

 /* --- sizing --- */
 /* on a touch screen the picture fills the display; a phone held upright gets it turned on its side */
 /* a tablet held upright keeps the picture level, letterboxed, and is asked to turn too */
 let W=640,rot=false,big=false,up=false;const hint=document.getElementById('turn');
 function layout(){const u=innerWidth,v=innerHeight,tall=touch&&v>u*1.05,r=tall&&u<600;if(tall!==up)hint.hidden=!tall;up=tall;rot=r;tv.style.setProperty('--turn',r?'90deg':'0deg');const w=r?v:u,h=r?u:v;
  W=touch?clamp(Math.round(240*w/h)*2,640,1040):cfg.wide?852:640;const asp=W/480;let cw=Math.min(w,h*asp),ch=cw/asp;tv.style.width=cw+'px';tv.style.height=ch+'px';big=touch&&W>=760&&ch<600;
  const d=Math.min(devicePixelRatio||1,touch?2.5:2,1600/ch);tv.width=Math.max(320,Math.round(cw*d));tv.height=Math.max(224,Math.round(ch*d));S.size(W);hud.width=W;hud.height=LINES}
 addEventListener('resize',layout);addEventListener('orientationchange',()=>setTimeout(layout,250));layout();

 /* --- flow --- */
 const tell=s=>{say.textContent=s};
 function wake(){Sound.init();Sound.apply();if(mode!=='title')Sound.play()}
 function go(m){mode=m;modeT=now}
 function start(){wake();arm();Sound.fx('start');if(!touch)fetchCast();hint.hidden=true;st.flare=1;st.flash[3]=calm?0:.5;lock=now+.5;go('menu');Sound.play();tell('Main menu. '+ITEMS[cur].name+'. '+ITEMS[cur].desc)}
 /* bring in the Codex characters one at a time, behind the menu */
 async function fetchCast(){for(const e of CX())await S.load(e.who).catch(()=>{})}
 function select(i){i=(i+4)%4;if(i===cur)return;cur=i;Sound.fx('move');tell(ITEMS[i].name+'. '+ITEMS[i].desc)}
 function confirm(){Sound.fx('ok');st.flare=1;st.hit[cur]=1;st.flash[3]=calm?0:.35;lock=now+1.15;pending=now+.62;opt=0}
 function toMenu(){if(mode==='camp')C.close();Sound.fx('back');save();go('menu');beam('thomas');lock=now+.3;tell('Main menu. '+ITEMS[cur].name)}
 function change(o,d){if(!o.k||o.k==='back')return;if(o.k==='full'){Sound.fx('move');onClick=fullScreen;return}const n=o.list?(cfg[o.k]+d+o.list.length)%o.list.length:clamp(cfg[o.k]+d,0,o.max);if(n===cfg[o.k])return;cfg[o.k]=n;DIFF.i=cfg.diff;
  Sound.vol.music=cfg.music;Sound.vol.sfx=cfg.sfx;Sound.apply();st.tv=cfg.tv;if(o.k==='wide')layout();Sound.fx('move');save();tell(o.n+' '+(o.list?o.list[n]:n)+(o.k==='diff'?'. '+DIFFS[n].d:''))}
 /* full screen is only allowed from a finished tap */
 let onClick=null;
 function fullScreen(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})}
 const value=o=>o.k==='full'?+!!document.fullscreenElement:cfg[o.k];
 function act(a){if(now<lock)return;wake();
  if(mode==='title'){if(a!=='back')start();return}
  if(mode==='menu'){if(a==='left'||a==='up')select(cur-1);else if(a==='right'||a==='down')select(cur+1);else if(a==='ok')confirm();else if(a==='back'){Sound.fx('back');go('title');lock=now+.3}return}
  if(mode==='options'){const o=OPTS[opt];if(a==='up'||a==='down'){opt=(opt+(a==='up'?-1:1)+OPTS.length)%OPTS.length;Sound.fx('move');tell(OPTS[opt].n)}else if(a==='left'||a==='right')change(o,a==='left'?-1:1);else if(a==='ok'){if(o.k==='back')toMenu();else if(o.list)change(o,1)}else toMenu();return}
  if(mode==='camp'){C.act(a);return}
  if(mode==='codex'){const n=CX().length+!touch;if(a==='up'||a==='left')pickRow((row+n-1)%n);else if(a==='down'||a==='right')pickRow((row+1)%n);else if(a==='ok'){if(row<CX().length)read(0,'ok');else toMenu()}else toMenu();return}
  if(mode==='entry'){const n=CX()[row].pages.length;if(a==='left'||a==='up'){if(page>0)read(page-1,'move')}else if(a==='right'||a==='down'){if(page<n-1)read(page+1,'move')}else if(a==='ok'&&page<n-1)read(page+1,'move');else{Sound.fx('back');go('codex');tell('Codex. '+CX()[row].name)}return}
  if(a==='ok'||a==='back')toMenu()}
 /* codex: the highlighted entry is beamed onto the war table */
 let want='thomas';
 function beam(w){want=w;if(st.who===w)return;if(!S.def(w)){S.load(w).then(()=>{if(want===w)beam(w)},()=>{});return}st.who=w;st.swap=calm?0:1;st.turn=calm?0:6.0}
 function pickRow(i,hov){if(i===row)return;row=i;if(!hov)cFit(1);Sound.fx('move');if(CX()[i])beam(CX()[i].who);tell(CX()[i]?CX()[i].name+'. '+CX()[i].rank:'Back')}
 function read(i,fx){Sound.fx(fx);page=i;pageT=now;if(mode!=='entry')go('entry');const e=CX()[row],p=e.pages[i];tell(e.name+', page '+(i+1)+' of '+e.pages.length+'. '+p.h+'. '+(p.p||[...p.facts.map(f=>f.join(': ')),p.q]).join(' '))}
 const KEYS={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',KeyA:'left',KeyD:'right',KeyW:'up',KeyS:'down',Enter:'ok',Space:'ok',KeyZ:'ok',NumpadEnter:'ok',Escape:'back',Backspace:'back',KeyX:'back',KeyQ:'rotl',KeyE:'rotr'};
 addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const a=KEYS[e.code];if(!a)return;e.preventDefault();if(e.repeat&&(a==='ok'||a==='back'))return;act(a)});
 /* pointer */
 const pos=e=>{const r=tv.getBoundingClientRect();return rot?[(e.clientY-r.top)/r.height*W,(r.right-e.clientX)/r.width*LINES]:[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*LINES]};
 function hitBanner(X,Y){let best=-1,d=1e9;BANNERS.forEach((b,i)=>{const p=S.bannerPos(b,st,i),a=S.project([p.x,p.y+1.6*p.s,p.z]),c=S.project([p.x,p.y+.35*p.s,p.z]),w=S.project([p.x+.42*p.s,p.y+1*p.s,p.z])[0]-a[0]+(touch?14:0);if(X>a[0]-w&&X<a[0]+w&&Y>a[1]-14&&Y<c[1]+8&&Math.abs(X-a[0])<d){d=Math.abs(X-a[0]);best=i}});return best}
 const rS=touch?60:42,cS=touch?42:30,rowY=i=>138+i*rS,sX=180,sP=touch?18:14;
 /* the Codex list scrolls: only cVis names show at once */
 let cTop=0;const cVis=touch?7:8,cN=()=>CX().length+!touch,cMax=()=>Math.max(0,cN()-cVis);
 const cY=i=>(touch?126:120)+(i-cTop)*cS,hitName=(X,Y)=>{if(X<24||X>(touch?400:372))return-1;const i=Math.round((Y-cY(cTop))/cS)+cTop;return i>=cTop&&i<cTop+cVis&&i<cN()?i:-1};
 const cFit=m=>{const n=cN();if(row-m<cTop)cTop=row-m;if(row+m>=cTop+cVis)cTop=row+m-cVis+1;cTop=clamp(cTop,0,cMax())};
 const cArrowY=s=>s<0?cY(cTop)-cS*.62:cY(cTop+cVis)-cS*.42,hitArrow=(X,Y)=>{if(X<24||X>(touch?400:372))return 0;for(const s of[-1,1])if(Math.abs(Y-cArrowY(s))<(touch?16:10)&&(s<0?cTop>0:cTop<cMax()))return s;return 0};
 const cScroll=d=>{const t=clamp(cTop+d,0,cMax());if(t===cTop)return;cTop=t;Sound.fx('move');if(row<cN()&&(row<cTop||row>=cTop+cVis)){row=clamp(row,cTop,cTop+cVis-1);if(CX()[row])beam(CX()[row].who)}};
 const hitRow=(X,Y,n=OPTS.length)=>{if(X<16||X>(touch?470:372))return-1;const i=Math.round((Y-rowY(0))/rS);return i>=0&&i<n&&Math.abs(Y-rowY(i))<rS*.48?i:-1};
 /* touch: a Back button, and page buttons beside it */
 const inR=(X,Y,r,m=6)=>X>=r[0]-m&&X<=r[0]+r[2]+m&&Y>=r[1]-m&&Y<=r[1]+r[3]+m;
 const backR=()=>[W-126,392,104,46],pageR=s=>[s<0?W-300:W-196,392,58,46];
 const hasBack=()=>touch&&(mode==='camp'?C.canBack:mode!=='title'&&mode!=='menu');
 const hitPager=(X,Y)=>touch?(inR(X,Y,pageR(-1))?'left':inR(X,Y,pageR(1))?'right':''):Y<384||Y>424?'':X>24&&X<150?'back':X>=206&&X<290?'left':X>=310&&X<394?'right':'';
 let hover=false,slide=null,swipe=null,cdrag=null;
 const setSlide=X=>{const o=slide,n=clamp(Math.round((X-34-sX)/sP),0,o.max);if(n!==cfg[o.k])change(o,n-cfg[o.k])};
 tv.addEventListener('pointermove',e=>{if(slide)setSlide(pos(e)[0]);if(cdrag&&mode==='codex'){const d=pos(e)[1]-cdrag.y;if(Math.abs(d)>12)cdrag.moved=1;if(cdrag.moved)cScroll(clamp(cdrag.top-Math.round(d/cS),0,cMax())-cTop);return}if(mode==='camp'){const[X,Y]=pos(e);tv.style.cursor=C.move(X,Y,e);return}if(e.pointerType==='touch'||now<lock)return;const[X,Y]=pos(e);hover=false;if(mode==='menu'){const i=hitBanner(X,Y);if(i>=0){hover=true;select(i)}}else if(mode==='options'){const i=hitRow(X,Y);if(i>=0){hover=true;if(i!==opt){opt=i;Sound.fx('move')}}}else if(mode==='codex'){const i=hitName(X,Y);if(i>=0){hover=true;pickRow(i,1)}else if(hitArrow(X,Y))hover=true}else if(mode==='entry')hover=!!hitPager(X,Y);else if(mode!=='title')hover=Y>rowY(4)-20&&X<372;tv.style.cursor=hover||mode==='title'?'pointer':'default'});
 tv.addEventListener('pointerdown',e=>{if(e.button)return;tv.focus({preventScroll:true});if(now<lock)return;const[X,Y]=pos(e);hint.hidden=true;swipe=null;
  if(hasBack()&&inR(X,Y,backR())){pressT=now;act('back');return}
  if(mode==='camp'){wake();C.down(X,Y,e.pointerType==='touch')}
  else if(mode==='title')act('ok');
  else if(mode==='menu'){const i=hitBanner(X,Y);if(i<0)return;cur=i;act('ok')}
  else if(mode==='options'){const i=hitRow(X,Y);if(i<0)return;opt=i;const o=OPTS[i];if(o.k==='back')act('ok');else if(touch&&o.max){wake();slide=o;setSlide(X)}else{wake();change(o,X<(o.list?34+(touch?268:252):214+cfg[o.k]*14)?-1:1)}}
  else if(mode==='codex'){const s=hitArrow(X,Y);if(s){cScroll(s*(cVis-2));return}const i=hitName(X,Y);if(e.pointerType==='touch'){cdrag={y:Y,top:cTop,i};return}if(i<0)return;pickRow(i,1);act('ok')}
  else if(mode==='entry'){const h=hitPager(X,Y);if(h)act(h);else if(touch)swipe=X}
  else if(!touch&&Y>rowY(4)-20)act('back')});
 tv.addEventListener('wheel',e=>{if(mode!=='codex')return;e.preventDefault();cScroll(Math.sign(e.deltaY))},{passive:false});
 const lift=e=>{slide=null;{const c=cdrag;cdrag=null;if(c&&!c.moved&&c.i>=0&&mode==='codex'&&e.type==='pointerup'&&c.i>=cTop&&c.i<cTop+cVis){pickRow(c.i,1);act('ok')}}if(swipe!==null&&mode==='entry'&&e.type==='pointerup'){const d=pos(e)[0]-swipe;if(Math.abs(d)>46)act(d<0?'right':'left')}swipe=null;C.up()};
 addEventListener('pointerup',lift);addEventListener('pointercancel',lift);
 /* phones: the system Back button or edge swipe works as Esc inside the game instead of leaving the page; on the title screen it leaves */
 let trap=false;
 function arm(){if(touch&&!trap){trap=true;history.pushState({nt2:1},'')}}
 addEventListener('popstate',()=>{if(!trap)return;trap=false;if(mode==='title')return;for(const t of['keydown','keyup'])dispatchEvent(new KeyboardEvent(t,{code:'Escape',key:'Escape'}));if(mode!=='title')arm()});
 /* phones only start sound, and full screen, when a tap ends */
 for(const n of['touchend','click'])addEventListener(n,()=>{if(mode==='title')return;wake();if(touch)Sound.unlock();if(n==='click'&&onClick){onClick();onClick=null}});
 for(const n of['gesturestart','gesturechange','dblclick'])document.addEventListener(n,e=>e.preventDefault(),{passive:false});
 tv.addEventListener('contextmenu',e=>{e.preventDefault();act('back')});
 document.addEventListener('visibilitychange',()=>Sound.hush(document.hidden));
 /* gamepad */
 let pad={};function pads(){const p=[...(navigator.getGamepads?.()||[])].find(Boolean);if(!p)return;const b=i=>p.buttons[i]?.pressed,ax=p.axes,n={left:b(14)||ax[0]<-.6,right:b(15)||ax[0]>.6,up:b(12)||ax[1]<-.6,down:b(13)||ax[1]>.6,ok:b(0)||b(9),back:b(1),rotl:b(4),rotr:b(5)};for(const k in n)if(n[k]&&!pad[k])act(k);pad=n}

 /* --- HUD drawing --- */
 const chrome=(y,h)=>{const g=x.createLinearGradient(0,y-h,0,y);g.addColorStop(0,'#ffffff');g.addColorStop(.46,'#b9d6ee');g.addColorStop(.54,'#5f86ae');g.addColorStop(1,'#e2f3ff');return g};
 function text(s,X,Y,{f='Heros',size=15,fill='#e4eef6',al='left',line='rgba(4,7,16,.95)',lw=4,track=0,sh=true}={}){x.font=`${size}px ${f}`;x.textAlign=al;x.textBaseline='alphabetic';x.letterSpacing=track+'px';x.lineJoin='round';
  if(sh){x.fillStyle='rgba(0,0,0,.55)';x.fillText(s,X+2,Y+2)}if(lw){x.lineWidth=lw;x.strokeStyle=line;x.strokeText(s,X,Y)}x.fillStyle=fill;x.fillText(s,X,Y);x.letterSpacing='0px'}
 /* logo: NOSTRA and TACTICS 2 split to flank the hero's head in the menu, stack on the title */
 function logo(k,a){if(a<=.01)return;const C=W/2,m=sstep(0,1,k),put=(im,w0,x0,y0,w1,x1,y1)=>{const w=lerp(w0,w1,m),h=w*im.height/im.width;x.drawImage(im,lerp(x0,x1,m),lerp(y0,y1,m),w,h)};
  x.globalAlpha=a;
  put(two,168,C+110,186,62,C+254,5);
  put(nostra,344,C-232,196,226,C-314,4);
  put(tactics,362,C-232,262,224,C+42,4);
  x.globalAlpha=1}
 function plate(y,h,a){x.globalAlpha=a;const L=14,Rr=W-14,s=14,path=(d)=>{x.beginPath();x.moveTo(L+s+d,y+d);x.lineTo(Rr-d,y+d);x.lineTo(Rr-d,y+h-s);x.lineTo(Rr-s,y+h-d);x.lineTo(L+d,y+h-d);x.lineTo(L+d,y+s);x.closePath()};
  path(0);const g=x.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'rgba(26,40,64,.92)');g.addColorStop(.48,'rgba(12,20,36,.92)');g.addColorStop(.52,'rgba(6,10,20,.94)');g.addColorStop(1,'rgba(14,26,46,.92)');x.fillStyle=g;x.fill();x.save();x.clip();x.strokeStyle='rgba(90,170,255,.13)';x.lineWidth=1;for(let i=0;i<46;i++)for(let j=0;j<4;j++){const X=Rr-i*9-4,Y=y+4+j*15.6+(i&1)*7.8;x.globalAlpha=a*Math.max(0,1-i/34);x.beginPath();for(let q=0;q<6;q++)x.lineTo(X+Math.cos(q*1.0472)*5.4,Y+Math.sin(q*1.0472)*7);x.closePath();x.stroke()}x.globalAlpha=a;x.restore();path(0);
  x.lineWidth=4;x.strokeStyle='#050a16';x.stroke();x.lineWidth=2;const b=x.createLinearGradient(L,0,Rr,0);b.addColorStop(0,'#dff2ff');b.addColorStop(.35,'#4f7ba6');b.addColorStop(.6,'#a9d2f2');b.addColorStop(1,'#3a5f88');x.strokeStyle=b;x.stroke();x.fillStyle='#e8343a';x.fillRect(L+s+4,y-2,64,4);x.fillStyle='#58b8ff';for(let i=0;i<5;i++)x.fillRect(Rr-70+i*11,y+h-3,7,4);
  x.globalAlpha=1}
 function menuHud(a){if(a<=.01)return;
  /* names on the standards */
  ITEMS.forEach((it,i)=>{const b=BANNERS[i],p=S.bannerPos(b,st,i);if(st.rise[i]<.3)return;const q=S.project([p.x,p.y+1.46*p.s,p.z+.07]),s=st.sel[i],sz=lerp(14,17.5,s);x.globalAlpha=clamp((st.rise[i]-.5)*2)*a;
   text(it.name,q[0],q[1]+sz*.35,{f:'Nostra',size:sz,al:'center',fill:s>.5?'#ffffff':'#c3ccd8',line:s>.5?'#0a3a8c':'#0a0d16',lw:s>.5?5:4,track:.3});x.globalAlpha=1});
  /* target lock on the chosen standard */
  {const p=S.bannerPos(BANNERS[cur],st,cur),A=S.project([p.x-.5*p.s,p.y+1.62*p.s,p.z+.05]),B=S.project([p.x+.5*p.s,p.y+.30*p.s,p.z+.05]),k=lerp(1.35,1,sstep(0,1,lockK)),mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2,w=(B[0]-A[0])/2*k,h=(B[1]-A[1])/2*k;x.globalAlpha=a*lockK*(calm?.9:.75+.25*Math.sin(now*6));x.lineWidth=2;x.strokeStyle='#9adcff';
   for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const X=clamp(mx+i*w,9,W-9),Y=Math.min(my+j*h,368);x.beginPath();x.moveTo(X-i*13,Y);x.lineTo(X,Y);x.lineTo(X,Y-j*13);x.stroke()}x.globalAlpha=1}
  const y=touch?370:376;plate(y,touch?48:40,a);x.globalAlpha=a;const it=ITEMS[cur];
  const k=sstep(0,.18,now-descT);x.globalAlpha=a*k;
  const by=y+(touch?31:27);text(it.name,34+(1-k)*-14,by,{f:'Nostra',size:21,fill:chrome(by,15),lw:4,track:1});
  x.font='21px Nostra';x.letterSpacing='1px';const tw=x.measureText('CAMPAIGN').width;x.letterSpacing='0px';x.globalAlpha=a*.8;x.fillStyle='#5aa8e8';x.fillRect(46+tw,by-18,2,22);x.globalAlpha=a*k;
  text(it.desc,60+tw+(1-k)*14,by-(big?0:2),{f:'Heros',size:big?21:16,lw:3});x.globalAlpha=1}
 let descT=0,lastCur=0,lockK=0;
 function footer(a,keys){x.globalAlpha=a;const lf=hasBack();text(COPY,lf?22:W/2,lf?440:437,{size:13,al:lf?'left':'center',fill:'#d5e4f0',lw:3,track:.8});if(keys){text(keys[0],22,437,{size:13,fill:'#9fb6cc',lw:3});text(keys[1],W-22,437,{size:13,al:'right',fill:'#9fb6cc',lw:3})}x.globalAlpha=1}
 /* a tap target */
 let pressT=-9;
 function button(r,s,{size=16,on=true,hot=false}={}){const[X,Y,w,h]=r,c=10;x.beginPath();x.moveTo(X+c,Y);x.lineTo(X+w,Y);x.lineTo(X+w,Y+h-c);x.lineTo(X+w-c,Y+h);x.lineTo(X,Y+h);x.lineTo(X,Y+c);x.closePath();const g=x.createLinearGradient(0,Y,0,Y+h);g.addColorStop(0,hot?'rgba(44,120,236,.95)':'rgba(30,54,92,.92)');g.addColorStop(1,hot?'rgba(12,50,140,.95)':'rgba(8,16,34,.94)');x.fillStyle=g;x.fill();x.lineWidth=3;x.strokeStyle='#050a16';x.stroke();x.lineWidth=1.5;x.strokeStyle='#a9d2f2';x.stroke();
  if(s==='<'||s==='>'){const k=s==='<'?-1:1,A=X+w/2,B=Y+h/2;x.globalAlpha*=on?1:.25;x.fillStyle='#e4f4ff';x.beginPath();x.moveTo(A+k*9,B);x.lineTo(A-k*7,B-12);x.lineTo(A-k*7,B+12);x.fill();x.globalAlpha/=on?1:.25}else text(s,X+w/2,Y+h/2+size*.36,{f:'Nostra',size,al:'center',fill:'#fff',lw:4,track:.6})}
 /* biggest of these sizes at which the paragraphs fit: [size, line height] */
 const fits=new Map();
 function fit(ps,w,h,sizes,gap=8){const k=ps[0]+w+h+sizes;if(!fits.has(k))fits.set(k,sizes.find(z=>ps.reduce((n,p)=>n+wrap(p,z+'px Heros',w).length*Math.round(z*1.24)+gap,0)<=h)||sizes.at(-1));const z=fits.get(k);return[z,Math.round(z*1.24)]}
 /* word wrap, remembered per string */
 const wraps=new Map();
 function wrap(s,font,w){const k=font+w+s;if(wraps.has(k))return wraps.get(k);x.font=font;const out=[];let l='';for(const t of s.split(' ')){const n=l?l+' '+t:t;if(x.measureText(n).width>w&&l){out.push(l);l=t}else l=n}out.push(l);wraps.set(k,out);return out}
 function para(s,X,Y,w,lh,o){for(const l of wrap(s,`${o.size}px ${o.f||'Heros'}`,w)){text(l,X,Y,o);Y+=lh}return Y}
 const bar=(X,y,w,h2=16)=>{const h=x.createLinearGradient(X-12,0,X+w,0);h.addColorStop(0,'rgba(34,104,220,.95)');h.addColorStop(1,'rgba(10,40,110,.10)');x.fillStyle=h;x.fillRect(X-12,y-h2,w,h2*2);x.fillStyle='#bfe6ff';x.fillRect(X-12,y-h2,4,h2*2)};
 const rule=(L,y,w)=>{const g=x.createLinearGradient(L,0,L+w,0);g.addColorStop(0,'#8fd0ff');g.addColorStop(.6,'#2a6ccc');g.addColorStop(1,'rgba(20,60,160,0)');x.fillStyle=g;x.fillRect(L,y,w,3)};
 const plateName=(a,d)=>{const y=touch?352:392;text(d.name,W-22-(1-a)*-40,y,{f:'Nostra',size:big?20:17,al:'right',fill:chrome(y,big?15:13),lw:5,track:.6});text(d.rank,W-22-(1-a)*-40,y+(big?22:19),{size:15,al:'right',fill:'#d5e4f0'})};
 function codexHud(a){x.globalAlpha=a;const L=34+(1-a)*-40,e=CX()[row];
  if(mode==='codex'){text('CODEX',L,72,{f:'Nostra',size:36,fill:chrome(72,26),lw:6,track:2});rule(L,86,330);
   [...CX().map(c=>c.name),...(touch?[]:['Back'])].forEach((n,i)=>{if(i<cTop||i>=cTop+cVis)return;const y=cY(i),on=i===row;if(on)bar(L,y,352,touch?19:14);text(n,L+4,y+6,i<CX().length?{f:'Nostra',size:touch?19:16,fill:on?'#ffffff':'#b4c4d4',track:.4}:{f:'HerosIt',size:17,fill:on?'#ffffff':'#b4c4d4'})});
   for(const s of[-1,1]){if(s<0?cTop<=0:cTop>=cMax())continue;const Y=cArrowY(s),C=L+176,k=touch?9:6;x.fillStyle='#bfe6ff';x.beginPath();x.moveTo(C,Y+s*k);x.lineTo(C-k*1.6,Y-s*k);x.lineTo(C+k*1.6,Y-s*k);x.fill()}
   if(e){if(!touch)para(e.brief,L+4,384,330,20,{size:16,fill:'#d5e4f0',lw:3});plateName(a,e);if(st.who!==e.who&&!e.decks)text('Receiving hologram',W-22,touch?328:372,{size:14,al:'right',fill:'#7cc6ff',lw:3})}x.globalAlpha=1;return}
  const p=e.pages[page],k=sstep(0,.2,now-pageT);
  text(e.name,L,58,{f:'Nostra',size:24,fill:chrome(58,17),lw:5,track:1});text(e.rank,L,80,{size:15,fill:'#9fc4e4',lw:3});rule(L,90,340);
  x.globalAlpha=a*k;const X=L+(1-k)*12;text(p.h,X,120,{f:'Nostra',size:15,fill:'#7cc6ff',lw:4,track:.8});let y=145;const tw=big?Math.min(W*.5,470):342;
  if(p.facts){for(const[f,v]of p.facts){const z=big?18:15,q=big?22:19;text(f,X,y,{size:z,fill:'#8fb2d0',lw:3});y=Math.max(y+q,para(v,X+z*5.6,y,tw-z*5.6,q,{size:z,fill:/Good$/.test(v)?'#7fc4ff':/Evil$/.test(v)?'#ff7d6c':'#eef5fb',lw:3}))+5}
   y+=8;x.fillStyle='#e8343a';const n=wrap('\u201c'+p.q+'\u201d','16px HerosIt',tw-22).length;x.fillRect(X,y-14,3,n*20+2);para('\u201c'+p.q+'\u201d',X+14,y+1,tw-22,20,{f:'HerosIt',size:16,fill:'#ffffff',lw:3})}
  else{const[z,q]=touch?fit(p.p,tw,422-y,[20,19,18,17,16,15]):[15,19];for(const s of p.p)y=para(s,X,y,tw,q,{size:z,fill:'#eef5fb',lw:3})+8}
  x.globalAlpha=a;const n=e.pages.length,Y=404;if(touch){button(pageR(-1),'<',{on:page>0});button(pageR(1),'>',{on:page<n-1});text((page+1)+' / '+n,W-219,421,{f:'HerosIt',size:18,al:'center',fill:'#fff'});x.globalAlpha=1;return}text('Back',L+4,Y+6,{f:'HerosIt',size:17,fill:'#cfe6f8'});text((page+1)+' / '+n,300,Y+6,{f:'HerosIt',size:17,al:'center',fill:'#ffffff'});
  for(const s of[-1,1]){const on=s<0?page>0:page<n-1,C=300+s*52;x.globalAlpha=a*(on?1:.25);x.fillStyle='#bfe6ff';x.beginPath();x.moveTo(C+s*7,Y);x.lineTo(C-s*6,Y-9);x.lineTo(C-s*6,Y+9);x.fill()}x.globalAlpha=1}
 function subHud(a){if(mode==='camp'){C.hud(C.staged?1:a);if(hasBack())button(backR(),'BACK',{hot:now-pressT<.2});return}if(a<=.01)return;if(hasBack()){x.globalAlpha=a;button(backR(),'BACK',{hot:now-pressT<.2});x.globalAlpha=1}if(mode==='codex'||mode==='entry'){codexHud(a);return}const it=ITEMS[cur];x.globalAlpha=a;const L=34+(1-a)*-40;
  text(it.name,L,72,{f:'Nostra',size:36,fill:chrome(72,26),lw:6,track:2});const g=x.createLinearGradient(L,0,L+330,0);g.addColorStop(0,'#8fd0ff');g.addColorStop(.6,'#2a6ccc');g.addColorStop(1,'rgba(20,60,160,0)');x.fillStyle=g;x.fillRect(L,86,330,3);
  if(mode==='options')OPTS.forEach((o,i)=>{const y=rowY(i),on=i===opt;if(on){const h=x.createLinearGradient(L-12,0,L+340,0);h.addColorStop(0,'rgba(34,104,220,.95)');h.addColorStop(1,'rgba(10,40,110,.10)');x.fillStyle=h;x.fillRect(L-12,y-rS*.38,touch?450:352,rS*.76);x.fillStyle='#bfe6ff';x.fillRect(L-12,y-rS*.38,4,rS*.76)}
    text(o.n,L+4,y+6,{f:'HerosIt',size:touch?21:18,fill:on?'#ffffff':'#b4c4d4'});
    if(o.max){for(let q=0;q<o.max;q++){x.fillStyle=q<cfg[o.k]?(on?'#bfe6ff':'#5c8cb8'):'rgba(0,0,0,.6)';const hh=(8+q*1.1)*(touch?1.5:1);x.fillRect(L+sX+q*sP,y+(touch?14:9)-hh,sP-4,hh)}}
    else if(o.list){const X=L+(touch?268:252);text(o.list[value(o)],X,y+6,{size:touch?20:17,al:'center',fill:on?'#ffffff':'#9fb6cc'});x.fillStyle=on?'#bfe6ff':'#4a6c8e';for(const s of[-1,1]){x.beginPath();const m=touch?1.5:1;const a0=touch?66:58;x.moveTo(X+s*(a0+10*m),y);x.lineTo(X+s*a0,y-7*m);x.lineTo(X+s*a0,y+7*m);x.fill()}}});
  else{text('This mode is not built yet.',L,132,{size:20,fill:'#ffffff'});text(it.desc,L,164,{size:big?20:16});if(touch){plateName(a,HERO);x.globalAlpha=1;return}const y=rowY(4);const h=x.createLinearGradient(L-12,0,L+200,0);h.addColorStop(0,'rgba(34,104,220,.95)');h.addColorStop(1,'rgba(10,40,110,.10)');x.fillStyle=h;x.fillRect(L-12,y-16,212,32);x.fillStyle='#bfe6ff';x.fillRect(L-12,y-16,4,32);text('Back',L+4,y+6,{f:'HerosIt',size:18,fill:'#ffffff'})}
  /* what the chosen difficulty means, under the list while it is picked */
  if(mode==='options'&&OPTS[opt].k==='diff')text(DIFFS[cfg.diff].d,L+4,rowY(OPTS.length)-rS*.3,{f:'HerosIt',size:touch?17:15,fill:'#ffd970',lw:3});
  plateName(a,HERO);
  x.globalAlpha=1}

 const C=makeCampaign({pos,x,S,st,text,chrome,para,wrap,fit,button,bar,rule,plateName,beam,calm,touch,tell,cfg,cY:i=>(touch?126:120)+i*cS,cS,exit:toMenu,W:()=>W,big:()=>big});

 /* --- loop --- */
 let last=performance.now(),tile=4,due=0;const T0=last;
 const ease=(a,b,r,dt)=>a+(b-a)*(1-Math.exp(-r*dt));
 function frame(ms){requestAnimationFrame(frame);if(touch){if(ms<due)return;due=ms+12}const dt=Math.min(.05,(ms-last)/1000);last=ms;now=(ms-T0)/1000;pads();
  if(pending&&now>pending){pending=null;const id=ITEMS[cur].id;go(id==='options'||id==='codex'?id:id==='campaign'||id==='free'?'camp':'sub');if(id==='campaign')C.open();if(id==='free')C.openFree();if(id==='codex'){if(touch)fetchCast();row=0;cTop=0;beam(CX()[0].who)}tell(ITEMS[cur].name+(id==='codex'?'. '+CX()[0].name:''))}
  const inMenu=mode==='menu',sub=!inMenu&&mode!=='title',conf=pending!==null;
  if(cur!==lastCur){lastCur=cur;descT=now;lockK=0}
  for(let i=0;i<4;i++){const on=inMenu&&i===cur&&now-modeT>.5;st.sel[i]=ease(st.sel[i],on?1:0,9,dt);const want=inMenu&&!(conf&&i!==cur)&&now-modeT>.12+i*.09;st.rise[i]=ease(st.rise[i],want?1:0,want?6:7,dt);st.spin[i]=ease(st.spin[i],on?Math.PI:0,8,dt);st.hit[i]*=Math.exp(-3*dt)}
  const ly=inMenu?[-.50,-.34,.34,.50][cur]:(mode==='options'||mode==='sub')?-.3:0;st.look[0]=ease(st.look[0],ly+S.def(st.who).rig.yaw,4.5,dt);st.look[1]=ease(st.look[1],ly*.28,3,dt);
  const inCodex=mode==='codex'||mode==='entry'||mode==='camp',rig=S.def(st.who).rig;st.swap*=Math.exp(-5*dt);if(st.swap<.01)st.swap=0;readK=ease(readK,mode==='entry'?1:0,9,dt);
  /* a cutscene on the deck (st.shot) holds the hero still, facing the way the shots expect */
  if(st.shot)st.turn=0;else if(inCodex&&!calm)st.turn=(st.turn+dt*.24)%6.2832;else st.turn=ease(st.turn,st.turn>Math.PI?6.2832:0,5,dt);
  st.flare*=Math.exp(-2.6*dt);st.flash[3]*=Math.exp(-7*dt);if(!(mode==='title'&&now<.2))introFade=ease(introFade,1,2.2,dt);st.fade=introFade;
  logoK=ease(logoK,inMenu?1:0,5,dt);hudK=ease(hudK,inMenu&&!conf&&now-modeT>.45?1:0,9,dt);subK=ease(subK,sub?1:0,7,dt);st.dim=subK*(st.set&&st.set.codex?.08:.28);st.lens=(1-subK)*introFade;if(mode==='camp'){C.frame(dt,now);st.fade=introFade*C.fade}if(inMenu&&now-modeT>.3)lockK=ease(lockK,1,9,dt);
  /* the Nostra's Codex page: walk round the deck it describes */
  const ship=(mode==='codex'||mode==='entry')&&CX()[row]&&CX()[row].decks;
  if(ship){const d=ship[mode==='entry'?page:0];st.set={deck:d,empty:1,codex:1};st.shot=NOSTRA.tour(d,calm?0:now)}else if(st.set&&st.set.codex){st.set=null;st.shot=null}
  const view=inCodex&&S.def(st.who).view||[0,0,0],c=st.cam,tg=sub?{x:-.55,y:.12,z:-1.5+view[0],tx:-.62+view[2],ty:.22+view[1]}:mode==='title'?{x:0,y:.05,z:-.1,tx:0,ty:.08}:{x:0,y:0,z:conf?-.5:0,tx:0,ty:conf?.12:0};for(const k in tg)c[k]=ease(c[k],tg[k],sub?3.5:3,dt);
  tile-=dt;if(tile<0){tile=2.2;S.flipTile()}

  x.clearRect(0,0,W,LINES);
  if(mode==='title'){const g=x.createLinearGradient(0,170,0,LINES);g.addColorStop(0,'rgba(5,7,18,0)');g.addColorStop(.4,'rgba(5,7,18,.72)');g.addColorStop(1,'rgba(3,4,10,.9)');x.fillStyle=g;x.fillRect(0,170,W,LINES-170)}
  if(subK>.02&&!st.stage){x.globalAlpha=subK;const sw=big?560:430,g=x.createLinearGradient(0,0,sw,0);g.addColorStop(0,'rgba(5,8,18,.86)');g.addColorStop(.7,'rgba(5,8,18,.6)');g.addColorStop(1,'rgba(5,8,18,0)');x.fillStyle=g;x.fillRect(0,0,sw,LINES);if(readK>.02){x.globalAlpha=readK*subK;const r=x.createLinearGradient(0,0,sw+10,0);r.addColorStop(0,'rgba(5,8,18,.75)');r.addColorStop(.82,'rgba(5,8,18,.68)');r.addColorStop(1,'rgba(5,8,18,0)');x.fillStyle=r;x.fillRect(0,0,sw+10,LINES)}x.globalAlpha=1}
  if(logoK>.03&&!st.stage){const g=x.createLinearGradient(0,0,0,78);g.addColorStop(0,`rgba(4,5,14,${.62*logoK})`);g.addColorStop(1,'rgba(4,5,14,0)');x.fillStyle=g;x.fillRect(0,0,W,78)}
  if(!st.stage)logo(logoK,(1-subK)*sstep(.3,1,introFade));
  menuHud(hudK);subHud(sub?subK:0);
  if(mode==='title'){const b=calm?1:.55+.45*Math.sin(now*4);x.globalAlpha=b*introFade;text(touch?'TAP TO START':'PRESS START',W/2,386,{f:'Nostra',size:21,al:'center',fill:'#eaf6ff',line:'#0a3a8c',lw:5,track:2});x.globalAlpha=1}
  if(mode!=='camp'||C.footer)footer(introFade,mode==='camp'?(touch?null:C.hints()):touch?null:inMenu?['Arrows: choose','Enter: confirm']:sub?[{options:'Arrows: change',codex:'Arrows: choose',entry:'Arrows: turn page'}[mode]||'','Esc: back']:null);
  S.render(calm?now*.5:now,st,hud,tv)}
 window.NT2={get W(){return W},get camp(){return C.screen},get mode(){return mode},get cur(){return cur},st,act};
 tv.focus({preventScroll:true});requestAnimationFrame(frame)}
}
