'use strict';
/* Menu theme (assets/main_menu_theme.mp3: "Wonders of Laniakea"), pre-battle theme (assets/pre_battle_theme.mp3: "Under Fire"),
   both by cheafpicproductions, and synthesised sound effects.
   Each battle plays its own track, assets/music/<battle>.mp3 (see assets/music/README.md); a battle without one, or a missing menu theme,
   gets the synthesised score below. */
const Sound=(()=>{
 let ac=null,music,sfx,verb,sverb,timer=0,step=0,next=0,playing=false,vol={music:6,sfx:8},fightK=0,lastFx={};
 /* a plain audio element: pages opened from disk may not route media files through Web Audio */
 const theme=new Audio('assets/main_menu_theme.mp3');theme.loop=true;theme.preload='auto';let missing=false,duck=1;
 theme.addEventListener('error',()=>{missing=true;if(playing)synth()});
 /* the briefing's own music; `war` is how loud it should be, 0 to 1 */
 const march=new Audio('assets/pre_battle_theme.mp3');march.loop=true;march.preload='metadata';let war=0,noMarch=false,stuck=false;
 march.addEventListener('error',()=>{noMarch=true});
 /* spoken lines share one element, which a phone only has to unlock once */
 const speech=new Audio();speech.preload='auto';
 /* a battle's boss theme: cuts in on cue, loops, and silences the battle score until the battle ends */
 const bossT=new Audio();bossT.loop=true;bossT.preload='none';let bossOn=false;
 /* a cutscene's own music (B.cutMusic): loops under the voices a little quieter than in battle, and fades out when the cutscene ends */
 const cutT=new Audio();cutT.loop=true;cutT.preload='none';let cutOn=false,cutFade=0;const CUTK=.6;
 /* the battle's own track: it takes over from the synthesised score as soon as the file can play, and the score stays if there is no file */
 const score=new Audio();score.loop=true;score.preload='none';let scoreOK=false,scoreSrc='',scoreAlt=[];
 score.addEventListener('canplay',()=>{if(!scoreSrc||scoreOK)return;scoreOK=true;if(fightK>0){if(timer&&!missing){clearInterval(timer);timer=0}apply();if(!document.hidden&&!bossOn)run(score)}});
 /* not there: try the next file in the list (a battle's own, then its base battle's), and keep the score if none is */
 score.addEventListener('error',()=>{if(!scoreSrc)return;scoreOK=false;const n=scoreAlt.shift();if(n){score.src=n;score.load()}apply()});
 /* iPhones ignore audio.volume; there, hosted pages put the files through Web Audio instead (pages opened from disk cannot) */
 const fixed=(()=>{const a=new Audio();a.volume=.5;return a.volume!==.5})(),lanes=new Map();
 const lev=(a,v)=>{v=clamp(v);const g=lanes.get(a);if(g)g.gain.value=v;else a.volume=v};
 function lane(){if(!fixed||!/^http/.test(location.protocol))return;for(const a of[theme,march,speech,score])try{const g=ac.createGain();ac.createMediaElementSource(a).connect(g).connect(ac.destination);lanes.set(a,g)}catch(e){}apply()}
 /* phones only let a sound start later if it was first started by a touch */
 let opened=false,opening=false;
 function unlock(){if(opened||opening||!speech.paused)return;opening=true;if(!speech.src)speech.src='assets/voice/croxian_pier_1.mp3';Promise.all([march,speech].map(a=>{a.muted=true;return a.play().then(()=>{if(a===speech||!war){a.pause();a.currentTime=0}})})).then(()=>{opened=true},()=>{}).then(()=>{opening=false;apply()})}
 const loud=()=>(vol.music/10)**1.6*.9,run=a=>a.play().catch(()=>{stuck=true});
 const synth=()=>{if(!ac||timer)return;step=0;next=ac.currentTime+.5;timer=setInterval(tick,40)};
 const hz=m=>440*2**((m-69)/12);let nz;
 function init(){if(ac){ac.resume();return}
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();build(ac);lane()}
 function build(c){ac=c;const out=c.createDynamicsCompressor();out.threshold.value=-12;out.ratio.value=5;out.connect(c.destination);
  music=c.createGain();sfx=c.createGain();const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=11000;music.connect(lp).connect(out);sfx.connect(out);
  nz=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const ir=c.createBuffer(2,c.sampleRate*1.6,c.sampleRate);for(let k=0;k<2;k++){const a=ir.getChannelData(k);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length)**3}
  const room=to=>{const v=c.createConvolver(),g=c.createGain();v.buffer=ir;g.gain.value=.25;v.connect(g);g.connect(to);return v};verb=room(music);sverb=room(sfx);apply()}
 function apply(){stuck=false;lev(theme,loud()*duck);lev(bossT,loud());bossT.muted=!vol.music;if(!cutFade)lev(cutT,loud()*CUTK);cutT.muted=!vol.music;lev(score,loud()*(bossOn?0:Math.min(1,fightK)));score.muted=!vol.music;lev(march,loud()*war);lev(speech,(vol.sfx/10)**1.6*1.25);theme.muted=march.muted=!vol.music;speech.muted=!vol.sfx;if(!ac)return;music.gain.setTargetAtTime((vol.music/10)**1.6*.55*Math.max(missing?duck:0,bossOn||scoreOK?0:fightK),ac.currentTime,.03);sfx.gain.setTargetAtTime((vol.sfx/10)**1.6*.9,ac.currentTime,.02)}
 /* howling wind for the ice, 0 to 1 */
 let gale=null;
 function wind(k){if(!ac||!nz)return;if(!gale){const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),l=ac.createOscillator(),lg=ac.createGain();n.buffer=nz;n.loop=true;f.type='bandpass';f.frequency.value=420;f.Q.value=1.6;l.frequency.value=.13;lg.gain.value=210;l.connect(lg).connect(f.frequency);g.gain.value=0;n.connect(f).connect(g);g.connect(sfx);n.start();l.start();gale=g}gale.gain.setTargetAtTime(k*.5,ac.currentTime,.6)}
 const env=(t,a,d,p)=>{const g=ac.createGain();g.gain.value=0;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0005,t+a+d);return g};
 function osc(type,f,t,dur,g,to){const o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);o.connect(g);o.start(t);o.stop(t+dur+.05);return o}
 function noise(t,dur,type,f,q,p,dest,to){const s=ac.createBufferSource();s.buffer=nz;const b=ac.createBiquadFilter();b.type=type;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+dur);b.Q.value=q;const g=env(t,.002,dur,p);s.connect(b).connect(g);g.connect(dest);s.start(t,Math.random());s.stop(t+dur+.1);return g}
 let curve;const dist=()=>{const w=ac.createWaveShaper();if(!curve){curve=new Float32Array(1024);for(let i=0;i<1024;i++)curve[i]=Math.tanh((i/511.5-1)*7)}w.curve=curve;return w};
 /* instruments */
 const kick=t=>{const g=env(t,.002,.2,.95);g.connect(music);osc('sine',150,t,.2,g,42);noise(t,.02,'highpass',2500,1,.25,music)};
 const snare=t=>{noise(t,.17,'highpass',1300,.7,.42,music).connect(verb);const g=env(t,.001,.1,.4);g.connect(music);osc('triangle',220,t,.1,g,150)};
 const hat=(t,o)=>noise(t,o?.18:.04,'highpass',7500,1,o?.13:.09,music);
 const taiko=(t,f=86)=>{const g=env(t,.003,.5,.6);g.connect(music);g.connect(verb);osc('sine',f*1.5,t,.5,g,f*.62);noise(t,.06,'lowpass',500,1,.4,music)};
 const crash=t=>noise(t,1.3,'highpass',4200,.6,.2,music);
 const bass=(t,m,d)=>{const g=env(t,.004,d,.44),f=ac.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(900,t);f.frequency.exponentialRampToValueAtTime(220,t+d);f.connect(g);g.connect(music);osc('sawtooth',hz(m),t,d,f);osc('square',hz(m-12),t,d,f)};
 const gtr=(t,m,d,mute)=>{const w=dist(),pre=ac.createGain(),lp=ac.createBiquadFilter(),hp=ac.createBiquadFilter(),g=env(t,.004,mute?.13:d,mute?.19:.21);pre.gain.value=.5;lp.type='lowpass';lp.frequency.value=mute?1500:3400;hp.type='highpass';hp.frequency.value=90;
  pre.connect(w).connect(lp).connect(hp).connect(g);g.connect(music);if(!mute)g.connect(verb);for(const[n,c]of[[0,-5],[7,4],[12,-3],[0,7]]){const o=osc('sawtooth',hz(m+n),t,mute?.14:d,pre);o.detune.value=c}};
 const lead=(t,m,d)=>{const w=dist(),pre=ac.createGain(),lp=ac.createBiquadFilter(),g=ac.createGain();pre.gain.value=.26;lp.type='lowpass';lp.frequency.value=3000;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.19,t+.012);g.gain.setValueAtTime(.17,t+d*.8);g.gain.linearRampToValueAtTime(.0001,t+d+.06);
  pre.connect(w).connect(lp).connect(g);g.connect(music);g.connect(verb);for(const[c,ty]of[[-4,'sawtooth'],[5,'square']]){const o=osc(ty,hz(m),t,d+.06,pre);o.detune.value=c;if(d>.3){const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=5.6;lg.gain.setValueAtTime(0,t+.15);lg.gain.linearRampToValueAtTime(18,t+.35);l.connect(lg).connect(o.detune);l.start(t);l.stop(t+d+.1)}}};
 const arp=(t,m,cut)=>{const f=ac.createBiquadFilter(),g=env(t,.003,.13,.085);f.type='lowpass';f.Q.value=9;f.frequency.setValueAtTime(cut,t);f.frequency.exponentialRampToValueAtTime(cut*.35,t+.13);f.connect(g);g.connect(music);g.connect(verb);osc('square',hz(m),t,.14,f);const o=osc('sawtooth',hz(m),t,.14,f);o.detune.value=9};
 const clank=t=>{const g=env(t,.001,.22,.10);g.connect(music);g.connect(verb);for(const f of[523,789,1190,1741])osc('square',f,t,.22,g)};
 const pad=(t,m,d)=>{const f=ac.createBiquadFilter(),g=ac.createGain();f.type='lowpass';f.frequency.setValueAtTime(400,t);f.frequency.linearRampToValueAtTime(1500,t+d);g.gain.value=0;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.05,t+d*.4);g.gain.linearRampToValueAtTime(.0001,t+d);f.connect(g);g.connect(music);g.connect(verb);for(const[n,c]of[[0,-9],[7,8],[12,4],[19,-5]]){const o=osc('sawtooth',hz(m+n),t,d,f);o.detune.value=c}};
 const ARP=[0,12,7,12,15,12,7,19,0,12,7,15,12,19,24,12];
 /* score: D minor, 148 bpm, 24 bars */
 const S16=60/148/4, ROOT=[38,38,34,36,38,41,43,45];
 const RIFF='x.mmx.mx.mx.mmxm';
 const MEL=[[[0,6,74],[6,2,77],[8,4,76],[12,2,74],[14,2,72]],[[0,9,69],[10,2,69],[12,2,72],[14,2,74]],[[0,6,77],[6,2,79],[8,4,77],[12,4,74]],[[0,7,76],[8,4,72],[12,4,76]],
  [[0,4,74],[4,7,81],[12,2,79],[14,2,77]],[[0,6,81],[6,2,79],[8,4,77],[12,4,72]],[[0,6,82],[6,2,81],[8,4,79],[12,4,74]],[[0,5,73],[6,2,76],[8,8,81]]];
 function tick(){if(!playing||!ac)return;if(next<ac.currentTime-.2)next=ac.currentTime+.05;while(next<ac.currentTime+.16){play(step,next);step=(step+1)%(16*24);next+=S16}}
 function play(st,t){const bar=st/16|0,s=st%16,sec=bar/8|0,b=bar%8,r=ROOT[b],fill=b===7&&s>=10;
  arp(t,r+24+(ARP[s]===15&&(b===2||b===3||b===4||b===5||b===7)?16:ARP[s]),700+1500*(.5-.5*Math.cos((st%128)/128*6.2832)));if(s===0)pad(t,r+12,S16*16);if(s===12||(s===7&&b%2))clank(t);
  if(sec===0){ // war drums and a lone riff
   if([0,3,6,8,11,14].includes(s))taiko(t,s%8?92:74);if(b>=4){if(RIFF[s]==='m')gtr(t,r+12,.1,true);if(RIFF[s]==='x')gtr(t,r+12,s===0?.5:.26)}else if(s===0)gtr(t,r+12,1.4);if(s===0)bass(t,r,.9);if(s%4===2)hat(t)}
  else{if(s===0&&b%4===0)crash(t);if([0,6,10].includes(s)||(s===3&&b%2))kick(t);if((s===4||s===12)&&!fill)snare(t);if(s%2===0)hat(t,s===14);
   if(RIFF[s]==='m')gtr(t,r+12,.1,true);if(RIFF[s]==='x')gtr(t,r+12,s===0?.45:.24);if(s%2===0)bass(t,r+(s===14?12:0),.16);
   for(const[a,l,m]of MEL[b])if(a===s)lead(t,m-(sec===1?12:0),l*S16);if(sec===2&&[2,7,13].includes(s))taiko(t,104)}
  if(fill)(s%2?taiko:snare)(t)}
 const E={
  move(){const t=ac.currentTime;const g=env(t,.001,.07,.16);g.connect(sfx);osc('square',1320,t,.05,g);const h=env(t+.045,.001,.12,.16);h.connect(sfx);h.connect(sverb);osc('square',1980,t+.045,.1,h);noise(t,.14,'bandpass',3200,5,.28,sfx,7800)},
  ok(){const t=ac.currentTime;noise(t,.28,'bandpass',1800,1.4,.75,sfx,8200);const G=env(t+.02,.004,1.7,.36);G.connect(sfx);G.connect(sverb);for(const[f,x]of[[98,1],[147.5,.7],[233,.45],[371,.28],[590,.16]]){const g=ac.createGain();g.gain.value=x;g.connect(G);osc('sine',f*1.01,t+.02,1.7,g,f)}noise(t+.02,.4,'highpass',5200,1,.16,sfx);const z=env(t,.01,.5,.22),lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=4200;z.connect(lp);lp.connect(sfx);lp.connect(sverb);osc('sawtooth',110,t,.42,z,1760);const b=env(t+.4,.004,.8,.8);b.connect(sfx);osc('sine',120,t+.4,.8,b,32)},
  back(){const t=ac.currentTime;const g=env(t,.002,.2,.4);g.connect(sfx);osc('square',880,t,.16,g,220);noise(t,.16,'bandpass',4200,4,.3,sfx,900)},
  start(){E.ok();const t=ac.currentTime;taikoTo(t+.02);taikoTo(t+.22);taikoTo(t+.34)},
  /* battle */
  swing(){const t=ac.currentTime;noise(t,.16,'bandpass',900,2.2,.5,sfx,4200)},
  hit(){const t=ac.currentTime;const g=env(t,.002,.14,.7);g.connect(sfx);osc('sine',150,t,.14,g,55);noise(t,.09,'lowpass',2400,1,.55,sfx,600)},
  ko(){const t=ac.currentTime;noise(t,.2,'bandpass',500,1.5,.35,sfx,180)},
  shot(){const t=ac.currentTime;const g=env(t,.001,.12,.12);g.connect(sfx);osc('square',1400,t,.12,g,300)},
  gong(){const t=ac.currentTime;taikoTo(t);const G=env(t,.005,1.6,.3);G.connect(sfx);G.connect(sverb);for(const[f,x]of[[196,1],[293,.6],[466,.35]]){const g=ac.createGain();g.gain.value=x;g.connect(G);osc('triangle',f,t,1.6,g,f*.98)}},
  lvl(){const t=ac.currentTime;[0,4,7,12].forEach((n,i)=>{const g=env(t+i*.07,.003,.25,.18);g.connect(sfx);g.connect(sverb);osc('square',hz(76+n),t+i*.07,.25,g)})},
  latent(){E.ok();const t=ac.currentTime;const g=env(t,.05,1.2,.3);g.connect(sfx);g.connect(sverb);osc('sawtooth',55,t,1.2,g,220)},
  pick(){const t=ac.currentTime;[0,7].forEach((n,i)=>{const g=env(t+i*.08,.002,.2,.2);g.connect(sfx);osc('sine',hz(84+n),t+i*.08,.2,g)})},
  capture(){E.lvl();taikoTo(ac.currentTime+.1)},
  meet(){const t=ac.currentTime;taikoTo(t);taikoTo(t+.18);noise(t,.6,'highpass',3000,1,.15,sfx)},
  win(){E.start();const t=ac.currentTime;[0,4,7,12,16].forEach((n,i)=>{const g=env(t+.3+i*.12,.004,.6,.16);g.connect(sfx);g.connect(sverb);osc('sawtooth',hz(62+n),t+.3+i*.12,.6,g)})},
  lose(){const t=ac.currentTime;taikoTo(t);[0,-3,-7].forEach((n,i)=>{const g=env(t+.2+i*.3,.01,.9,.16);g.connect(sfx);g.connect(sverb);osc('sawtooth',hz(50+n),t+.2+i*.3,.9,g)})}};
 const taikoTo=t=>{const g=env(t,.003,.6,.8);g.connect(sfx);g.connect(sverb);osc('sine',130,t,.6,g,50)};
 return{init,E,vol,apply,build,
  fx(n){if(!ac||ac.state!=='running')return;const t=ac.currentTime;if(t-(lastFx[n]||0)<.045)return;lastFx[n]=t;try{E[n]()}catch(e){}},
  /* the battle's music: the synthesised score, which otherwise only stands in for a missing menu theme */
  boss(src){if(src){bossOn=true;if(!bossT.src.endsWith(src)){bossT.src=src;bossT.currentTime=0}apply();if(!document.hidden)bossT.play().catch(()=>{})}else if(bossOn){bossOn=false;bossT.pause();bossT.currentTime=0;apply()}},
  cut(src){if(src){clearInterval(cutFade);cutFade=0;cutOn=true;if(!cutT.src.endsWith(src))cutT.src=src;cutT.currentTime=0;apply();if(!document.hidden)cutT.play().catch(()=>{})}
   else if(cutOn){cutOn=false;let k=1;clearInterval(cutFade);cutFade=setInterval(()=>{k-=.08;if(k<=0||cutOn){clearInterval(cutFade);cutFade=0;if(!cutOn){cutT.pause();cutT.currentTime=0}apply();return}lev(cutT,loud()*CUTK*k)},50)}},
  /* src: the battle's own track; until it can play (or if it is not there) the synthesised score plays */
  fight(k,src){if(!k)this.boss(null);fightK=k;const L=[].concat(src||[]),key=L.join('|');
   if(k>0&&L.length&&key!==scoreSrc){scoreSrc=key;scoreAlt=L.slice(1);scoreOK=false;score.src=L[0];score.preload='auto';score.load()}
   if(!k&&scoreSrc){scoreSrc='';scoreAlt=[];scoreOK=false;score.pause();score.removeAttribute('src');score.load()}
   if(ac){if(k>0&&!timer&&!scoreOK){step=0;next=ac.currentTime+.3;timer=setInterval(tick,40)}if(!k&&timer&&!missing){clearInterval(timer);timer=0}}
   apply();if(k>0&&scoreOK&&!bossOn&&!document.hidden)run(score)},
  unlock,
  say(src){speech.src=src;apply();speech.play().catch(()=>{})},shut(){speech.pause()},
  play(){if(playing){if(!missing&&duck>.01&&theme.paused&&!document.hidden)run(theme);return}playing=true;apply();if(missing)synth();else theme.play().catch(()=>{if(!missing)playing=false})},
  hush(h){if(ac)h?ac.suspend():ac.resume();if(h){theme.pause();march.pause();bossT.pause();score.pause();cutT.pause()}else{if(playing&&!missing&&duck>.01)run(theme);if(war>.01&&!noMarch)run(march);if(bossOn)run(bossT);if(cutOn)run(cutT);if(scoreOK&&fightK>0&&!bossOn)run(score)}},
  theme,march,wind,get noMarch(){return noMarch},
  /* fade the menu theme; silent, it pauses and later picks up where it stopped */
  duck(k){if(Math.abs(k-duck)>.004||k===1){duck=k<.01?0:k;lev(theme,loud()*duck);if(ac)music.gain.setTargetAtTime((vol.music/10)**1.6*.55*Math.max(missing?duck:0,bossOn||scoreOK?0:fightK),ac.currentTime,.05)}
   if(!playing||missing||stuck||document.hidden)return;if(duck<=.01){if(!theme.paused)theme.pause()}else if(theme.paused)run(theme)},
  /* fade the pre-battle theme; it starts from the top each time */
  ready(){march.preload='auto'},
  war(k){if(noMarch)return;war=k<.01?0:k;lev(march,loud()*war);if(!war){if(!march.paused){march.pause();march.currentTime=0}}else if(march.paused&&!stuck&&!document.hidden)run(march)},
  _score:(c,n,o=0)=>{build(c);for(let i=0;i<n;i++)play((i+o)%384,.1+i*S16)}}})();
