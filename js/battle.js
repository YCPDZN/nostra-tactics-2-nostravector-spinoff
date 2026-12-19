'use strict';
/* BATTLE: the fighting itself, after Dynasty Warriors 3. One officer on foot among two armies. Morale and the map sit top right,
   the enemy you are striking top left, your portrait, health and Latent Power gauge bottom left, the K.O. count bottom right, and
   news of the battle crosses a band low on the screen. Meeting an enemy officer cuts to a short letterboxed scene.
   The field is the briefing map at full size: map units -1..1 become metres times FIELD_SC; heights are map heights x 40. */
const FIELD_SC=150,FIELD_N=300,MOR=8;  /* morale is out of eight stars, as on the briefing */
/* named officers who are also characters: they take the field in their own body, with their own rank */
const OFFICER_MODEL={'Croxian Mascar':['croxian','General of Terra Imperia'],'Malia de Toro':['malia','General of Terra Imperia'],'Orion Mascar':['orion','Commander of British Command'],'Thomas Hawthorne':['thomas','Grand Imperarch'],
 'Nico Brown':['nico','Lady Luck'],'James Brown':['james','Pontifex Maximus'],'Darius Ancin':['darius','President of the Federation'],'Josiah Williams I':['josiah','Chief of Federation Command'],'Hak Chompjak V':['hak','Emperor of the Chompy Empire'],'Vishara Erisconos':['vishara','Matriarch of Eris'],
 'Khazglar':['khazglar','Craftsman of Olympus Mons'],'Charon':['charon','Keeper of Charon Station'],'Kizna':['kizna','Loyal Guardian'],'Nyrexia Erisconos':['nyrexia','Princess of Eris'],'Alexia Erisconos':['alexia','Usurper of Eris'],'Josiah Williams II':['josiah2','Son of British Command'],
 /* Hak's own guard keep their title, and their own bodies, when they serve under him */
 'Kiv Chompjak':['chompy','Son of Arixal'],'Zhar Chompjak':['chompy','Son of Arixal'],'Ulma Chompjak':['chompy','Son of Arixal'],
 /* Draven, in the Armor of Lord Sevirrus (assets/draven.js) */
 'Draven':['draven','Disciple of Sevirrus']};
/* Orion's campaign brings its own people: the Orion repo's characters, a year apiece younger or older, wear their own bodies */
const ALIAS={orionY:'orion',orionE:'orion',thomasY:'thomas',talinaP:'talina'};
/* every commander's men are their own people: Chompy under the Chompjaks, Erisians under the house of Erisconos,
   Grek under the Grek, humans under everyone else. The races' soldiers are the Ad-Nostra race models; a third wear the women's sculpt */
const RACE_OF={hawthorneC:'catharsis',draven:'chompy',zark:'catharsis',cathalien:'catharsis',hak:'chompy',vishara:'erisian',nyrexia:'erisian',alexia:'erisian',chompy:'chompy',chompyf:'chompy',erisian:'erisian',erisianf:'erisian',grek:'grek',grekf:'grek'};
/* the Catharsis fight in the body of the creature that boarded the Nostra (assets/cathalien.js) */
const RACE_MEN={chompy:['chompy','chompyf'],erisian:['erisian','erisianf'],grek:['grek','grekf'],catharsis:['cathalien','cathalien']},RACE_NAME={chompy:'Chompy',erisian:'Erisian',grek:'Grek',catharsis:'Catharsis'};
const RACE_TITLE={};
/* ---------- difficulty: chosen in Options (cfg.diff), fixed for a battle when it starts, and kept in its saves ----------
   taken: damage you take. foe: how much tougher the other armies are (every blow they take is divided by it, from you or your allies).
   pace: the wait between enemy attacks (under 1 is quicker). heal: what a ration pack restores. drop: how often ration packs fall.
   gauge: how fast Latent Power fills. noFall: you cannot be beaten in battle (the battle can still be lost another way) */
const DIFFS=[
 {n:'EXPLORER',d:'For the story. Light fighting, and you cannot fall.',taken:.25,foe:.55,pace:1.5,heal:2,drop:2,gauge:1.5,noFall:1},
 {n:'EASY',d:'Enemies hit softer and fall faster.',taken:.55,foe:.8,pace:1.2,heal:1.5,drop:1.5,gauge:1.25},
 {n:'MEDIUM',d:'The standard challenge.',taken:1,foe:1,pace:1,heal:1,drop:1,gauge:1},
 {n:'HARD',d:'Enemies hit harder, last longer and attack sooner.',taken:1.45,foe:1.3,pace:.85,heal:.8,drop:.8,gauge:.9},
 {n:'EXTREME',d:'Tougher, quicker enemies. Fewer ration packs.',taken:2,foe:1.65,pace:.72,heal:.6,drop:.6,gauge:.8},
 {n:'BRUTAL',d:'Every officer is a real fight. Healing is scarce.',taken:2.7,foe:2.1,pace:.6,heal:.45,drop:.4,gauge:.7},
 {n:'HELL',d:'A few blows will finish you. Almost no healing.',taken:3.6,foe:2.8,pace:.5,heal:.3,drop:.25,gauge:.6}];
/* on top of the difficulty, a stage's place in its campaign (k: 0 at the first stage, 1 at the last; see stageOf in campaign.js):
   the first stages are a little gentler than the battle as it was made and the last ones a good deal harder, as in Dynasty Warriors */
const stageScale=(D,k)=>k==null?D:{...D,taken:D.taken*(.8+.7*k),foe:D.foe*(.85+.6*k),pace:D.pace*(1.1-.3*k)};
const stageK=(b,k)=>{const key=k==='free'||b.free?b.musicKey:k,sg=typeof stageOf==='function'?stageOf(key):null;return sg?sg.k:null};
/* the menu keeps DIFF.i in step with its saved setting */
const DIFF_DEFAULT=2,DIFF={i:DIFF_DEFAULT},diffIndex=()=>DIFFS[DIFF.i]?DIFF.i:DIFF_DEFAULT;
const raceOf=u=>u&&(u.race||RACE_OF[u.model])||'human',menModel=(race,k)=>RACE_MEN[race]?RACE_MEN[race][k%3===1?1:0]:'trooper';
/* the rank and file, human or not: they fall in silence, stop no battle for a scene and are not playable */
const GENERIC=new Set(['trooper',...Object.values(RACE_MEN).flat()]),generic=m=>GENERIC.has(m);
const officerRace=n=>OFFICER_MODEL[n]?raceOf({model:OFFICER_MODEL[n][0]}):'human';
/* every model a battle will need: its units, the named officers under them, and each side's soldiers */
const battleModels=units=>[...new Set([...units.map(u=>u.model),...units.flatMap(u=>(u.officers||[]).map(n=>OFFICER_MODEL[n]&&OFFICER_MODEL[n][0]).filter(Boolean)),'trooper',
 ...units.flatMap(u=>[raceOf(u),...(u.officers||[]).map(officerRace)]).flatMap(r=>RACE_MEN[r]||[])])];

/* ---------- the Ross Sea at full size ---------- */
ROSS.pier={x0:43.4,x1:46.6,z0:-99.5,z1:-69,at:[45,-83]};  /* the pier's deck, in metres; its height is the terminal's */
ROSS.goal=[45.4,-95.5];                                     /* the gangway to the ferry */
ROSS.links=[[[.30,-.50],[.30,-.636]]];                      /* roads the briefing map does not draw: along the pier */
ROSS.props=function(F,{box,block,tube}){const g=F.hAt;
 const lamp=(x,z,h=7.5)=>{const y=g(x,z);tube(x,z,y-.6,y+h,.13);box('iron',x,y+h,z,1.3,.32,.7);box('lit',x,y+h-.2,z,1.0,.1,.5);F.lamps.push([x,y+h-.3,z]);block(x,z,.8,.8)};
 const mast=(x,z,h)=>{const y=g(x,z);tube(x,z,y-.6,y+h,.2);for(let k=3;k<h;k+=3.5){box('iron',x,y+k,z,1.6,.08,.08);box('iron',x,y+k,z,.08,.08,1.6)}F.masts.push([x,y+h+.3,z]);block(x,z,1.2,1.2)};
 /* Federation station modules on stilts, like the polar stations they are copied from */
 const mod=(x,z,r)=>{const w=r?4.4:9.6,d=r?9.6:4.4,y=g(x,z),top=y+2.7;
  for(const a of[-1,1])for(const b of[-1,0,1]){const ox=r?a*1.6:b*4,oz=r?b*4:a*1.6;tube(x+ox,z+oz,y-2,top,.2);if(b)box('iron',x+(r?a*1.6:b*2),y+1.3,z+(r?b*2:a*1.6),r?.1:4,.1,r?4:.1)}
  box('iron',x,top+.12,z,w+.5,.26,d+.5);box('fed',x,top+1.8,z,w,3.2,d);box('snow',x,top+3.5,z,w+.36,.28,d+.36);box('iron',x,top+3.8,z+(r?2:0),1.2,.4,1.2);
  for(const a of[-1,1])for(let q=-3.3;q<=3.4;q+=2.2)r?box('lit',x+a*(w/2+.04),top+2.2,z+q,.06,.8,1.2):box('lit',x+q,top+2.2,z+a*(d/2+.04),1.2,.8,.06);
  for(let i=0;i<6;i++){const o=w/2+.4+i*.55,hh=top-.1-i*.46;r?box('iron',x,hh,z+d/2+.4+i*.55,1.6,.16,.6):box('iron',x+o,hh,z,.6,.16,1.6)}
  F.lamps.push(r?[x,top+3,z+d/2+1]:[x+w/2+1,top+3,z]);block(x,z,w+1,d+1)};
 /* Terra Imperia's hangars and containers at the terminal */
 const hangar=(x,z,w,d,h)=>{const y=g(x,z)-.4;box('ti',x,y+h/2,z,w,h,d);box('snow',x,y+h+.16,z,w+.5,.32,d+.5);box('iron',x,y+h*.42,z+d/2+.02,w*.62,h*.84,.14);
  for(let i=0;i<5;i++)box('iron',x,y+.6+i*h*.17,z+d/2+.1,w*.6,.06,.06);box('lit',x,y+h-.55,z+d/2+.12,w*.8,.22,.06);for(const a of[-1,1])box('lit',x+a*(w*.31+.6),y+h*.86,z+d/2+.1,.5,.5,.06);block(x,z,w+.6,d+.6)};
 const can=(x,z,k,r,n=1)=>{const y=g(x,z)-.2;for(let i=0;i<n;i++)box(k,x,y+1.3+i*2.62,z,r?2.5:6.2,2.6,r?6.2:2.5);block(x,z,r?2.8:6.6,r?6.6:2.8)};
 const wall=(x,z,w,r,k)=>{const y=g(x,z);box('iron',x,y+.4,z,r?.7:w,1.5,r?w:.7);box(k,x,y+1.2,z,r?.74:w+.04,.22,r?w+.04:.74);block(x,z,r?.9:w+.3,r?w+.3:.9)};
 const rover=(x,z)=>{const y=g(x,z);box('fed',x,y+1.6,z,3.2,1.9,6);box('iron',x,y+.6,z,3.6,.9,6.6);box('lit',x,y+2.1,z+3.02,2.4,.5,.06);block(x,z,3.8,7)};
 /* the garrison, north */
 mod(-17,116,0);mod(7,123,1);mod(23,111,0);mod(-34,104,1);mod(-3,135,0);mast(-5,125,20);lamp(-12,97);lamp(11,101);can(30,128,'fed',0);can(-26,128,'fed',1,2);
 /* the Federation outposts above the bridges, and the far posts */
 mod(-44,64,1);mod(79,61,0);mod(-112,42,1);rover(111,92);can(118,80,'fed',1);lamp(-55,31);lamp(67,51);
 wall(-63,30,7,0,'fed');wall(-51,30,7,0,'fed');wall(57,50,7,0,'fed');wall(69,50,7,0,'fed');
 /* Terra Imperia's side: walls below the bridges, the terminal by the pier */
 wall(-63,-5,7,0,'ti');wall(-51,-5,7,0,'ti');wall(57,15,7,0,'ti');wall(69,15,7,0,'ti');lamp(-46,-8);lamp(52,12);
 hangar(31,-61,13,10,6.6);hangar(60,-62,12,9,5.6);mast(34,-52,15);lamp(40,-47);lamp(51,-47);can(19,-58,'ti',1);can(24,-50,'ti',0,2);can(72,-50,'ti',0);can(-2,-40,'ti',0)};

/* ---------- fighting styles: how each officer moves, strikes, and lets loose their Latent Power ----------
   hits: one entry per strike of the four-hit combo. at = when in the swing it lands, r = reach x the officer's reach,
   arc = half-angle it covers (7 = all round), sw = the body's turn through the swing, lunge = metres a second forward,
   long = how much longer than a normal swing, proj = bolts it throws, nova = a ring round the officer, frz = seconds frozen. */
const kf=(p,k,keys)=>{const e=k*k*(3-2*k);for(const[b,a,c]of keys){const r=p.r[B_[b]];for(let i=0;i<3;i++)r[i]+=lerp(a[i],c[i],e)}return p};
const stance=(p,w=1)=>{Pose.add(p,'lThigh',-.35*w,0,.12*w);Pose.add(p,'rThigh',.28*w,0,-.12*w);Pose.add(p,'lShin',.35*w);Pose.add(p,'rShin',.45*w);Pose.add(p,'spine',.1*w);p.o[1]-=.03*w;return p};
const aim=p=>{Pose.add(p,'rUp',-1.5,0,.08);Pose.add(p,'rFore',-.1);Pose.add(p,'lUp',-1.35,0,-.4);Pose.add(p,'lFore',-.35);Pose.add(p,'chest',0,.25,0);Pose.add(p,'head',0,-.2,0);return p};
const STYLE={
 scythe:{lp:'Reaper’s Gale',col:[.35,.85,1.2],heavy:1,
  hits:[{at:.42,r:1,arc:1.35,mul:1,kb:2.6,sw:[.6,-.7],lunge:2.5},{at:.42,r:1,arc:1.35,mul:1,kb:2.6,sw:[-.7,.6],lunge:2.5},{at:.5,r:1.15,arc:1,mul:1.15,kb:6,lunge:7},{at:.42,r:1.15,arc:7,mul:1.15,kb:7,up:6,sw:[0,6.2832],long:1.5}],
  atk(p,i,k){stance(p,.8);[()=>kf(p,k,[['rUp',[-1.1,0,-.9],[-1.3,0,-.05]],['rFore',[-.6,0,0],[-.3,0,0]],['lUp',[-.9,0,.2],[-1.1,0,.5]],['lFore',[-.9,0,0],[-.7,0,0]],['chest',[0,.9,0],[0,-.9,0]]]),
   ()=>kf(p,k,[['rUp',[-1.3,0,-.05],[-1.1,0,-.9]],['rFore',[-.3,0,0],[-.6,0,0]],['lUp',[-1.1,0,.5],[-.9,0,.2]],['lFore',[-.7,0,0],[-.9,0,0]],['chest',[0,-.9,0],[0,.9,0]]]),
   ()=>kf(p,k,[['rUp',[-2.9,0,-.2],[-1.0,0,-.1]],['lUp',[-2.7,0,.2],[-1.0,0,.2]],['rFore',[-.3,0,0],[-.2,0,0]],['spine',[-.25,0,0],[.45,0,0]]]),
   ()=>kf(p,k,[['rUp',[-.5,0,-1.4],[-.5,0,-1.4]],['lUp',[-.5,0,1.3],[-.5,0,1.3]],['chest',[0,.5,0],[0,-.3,0]]])][i]()},
  chg(p,k){stance(p,.6);kf(p,k,[['rUp',[-1.0,0,-1.2],[-2.6,0,-.5]],['lUp',[-1.0,0,1.2],[-2.6,0,.5]],['spine',[.2,0,0],[-.25,0,0]]])},
  lpPose(p,t){stance(p,1);Pose.add(p,'rUp',-.9+.2*Math.sin(t*9),0,-1.45);Pose.add(p,'lUp',-.9-.2*Math.sin(t*9),0,1.45);Pose.add(p,'spine',-.15);Pose.add(p,'head',-.2)}},
 knife:{lp:'Phantom Steps',col:[1,.9,.6],
  hits:[{at:.4,r:1,arc:.95,mul:.9,kb:1.6,sw:[.25,-.2],lunge:4},{at:.4,r:1,arc:.95,mul:.9,kb:1.6,sw:[-.25,.2],lunge:4},{at:.45,r:1.2,arc:1.1,mul:1.1,kb:4,up:5,lunge:6},{at:.45,r:1.35,arc:7,mul:1.2,kb:6,sw:[0,6.2832],long:1.3}],
  atk(p,i,k){stance(p,.9);[()=>kf(p,k,[['rUp',[-.3,0,-.25],[-1.6,0,-.05]],['rFore',[-1.5,0,0],[-.05,0,0]],['lUp',[-.6,0,.3],[-.3,0,.3]],['lFore',[-1.2,0,0],[-1.2,0,0]],['chest',[0,.35,0],[0,-.35,0]],['spine',[.1,0,0],[.3,0,0]]]),
   ()=>kf(p,k,[['lUp',[-.3,0,.25],[-1.6,0,.05]],['lFore',[-1.5,0,0],[-.05,0,0]],['rUp',[-.6,0,-.3],[-.3,0,-.3]],['rFore',[-1.2,0,0],[-1.2,0,0]],['chest',[0,-.35,0],[0,.35,0]],['spine',[.1,0,0],[.3,0,0]]]),
   ()=>kf(p,k,[['rUp',[-.3,0,-.3],[-2.7,0,-.2]],['rFore',[-.8,0,0],[0,0,0]],['spine',[.35,0,0],[-.2,0,0]]]),
   ()=>kf(p,k,[['lThigh',[-.2,0,.3],[-1.4,0,.5]],['lShin',[.8,0,0],[.1,0,0]],['rUp',[-.3,0,-1.2],[-.3,0,-1.2]],['lUp',[-.3,0,1.2],[-.3,0,1.2]]])][i]()},
  chg(p,k){stance(p,1.1);kf(p,k,[['rUp',[.5,0,-.3],[-1.6,0,-.05]],['lUp',[.5,0,.3],[-1.5,0,.05]],['spine',[.5,0,0],[.35,0,0]]])},
  lpPose(p,t){stance(p,1.2);Pose.add(p,'spine',.55);Pose.add(p,'rUp',.9,0,-.4);Pose.add(p,'lUp',.9,0,.4);Pose.add(p,'head',-.4)}},
 trooper:{lp:'Suppressing Volley',col:[1.2,.6,.3],
  hits:[{at:.4,r:.9,arc:1.2,mul:.9,kb:2.2,sw:[.3,-.3],lunge:2},{at:.4,r:.9,arc:1.2,mul:.9,kb:2.2,sw:[-.3,.3],lunge:2},{at:.45,r:1,arc:1,mul:1.1,kb:6,lunge:3},{at:.4,r:1.15,arc:7,mul:1.1,kb:6,up:5,sw:[0,6.2832],long:1.3}],
  atk(p,i,k){stance(p,.7);[()=>kf(p,k,[['rUp',[-1.3,0,-1.0],[-1.5,0,.2]],['rFore',[-1.3,0,0],[-.5,0,0]],['lUp',[-.8,0,.3],[-.8,0,.3]],['lFore',[-1.3,0,0],[-1.3,0,0]],['chest',[0,.7,0],[0,-.5,0]]]),
   ()=>kf(p,k,[['lUp',[-.4,0,.2],[-1.6,0,0]],['lFore',[-1.4,0,0],[-.1,0,0]],['rUp',[-.8,0,-.3],[-.8,0,-.3]],['rFore',[-1.3,0,0],[-1.3,0,0]],['chest',[0,-.3,0],[0,.45,0]]]),
   ()=>kf(p,k,[['rThigh',[.2,0,0],[-1.6,0,0]],['rShin',[1.0,0,0],[.05,0,0]],['spine',[0,0,0],[-.25,0,0]],['lUp',[-.8,0,.3],[-.8,0,.3]],['rUp',[-.8,0,-.3],[-.6,0,-.6]]]),
   ()=>kf(p,k,[['rUp',[-.3,0,-1.4],[-.3,0,-1.4]],['lUp',[-.3,0,1.4],[-.3,0,1.4]]])][i]()},
  chg(p,k){stance(p,1);kf(p,k,[['spine',[.2,0,0],[.55,0,0]],['rUp',[-.8,0,-.4],[-.5,0,-.6]],['lUp',[-1.3,0,.1],[-1.2,0,.1]],['chest',[0,.5,0],[0,.6,0]]])},
  lpPose(p,t){stance(p,.9);aim(p);Pose.add(p,'chest',.05*Math.sin(t*40))}},
 royal:{lp:'Falling Stars of Shakhak',col:[1.25,.95,.4],
  hits:[{at:.45,r:1.1,arc:1.3,mul:1,kb:3,sw:[.4,-.5],lunge:2.5},{at:.45,r:1.1,arc:1.3,mul:1,kb:3,sw:[-.5,.4],lunge:2.5},{at:.45,r:1,arc:.8,mul:1.1,kb:5,lunge:6,proj:{n:1,spread:0,speed:20,mul:1.1,big:1}},{at:.45,r:1.2,arc:7,mul:1.2,kb:7,up:6,sw:[0,6.2832],long:1.4}],
  atk(p,i,k){stance(p,.7);[()=>kf(p,k,[['rUp',[-2.5,0,-.4],[-.6,0,-.1]],['rFore',[-.4,0,0],[-.1,0,0]],['chest',[0,.4,0],[0,-.4,0]]]),
   ()=>kf(p,k,[['rUp',[-1.3,0,.4],[-1.2,0,-1.1]],['rFore',[-.9,0,0],[-.1,0,0]],['chest',[0,-.4,0],[0,.5,0]]]),
   ()=>kf(p,k,[['rUp',[-.6,0,-.2],[-1.55,0,0]],['rFore',[-1.4,0,0],[0,0,0]],['spine',[0,0,0],[.3,0,0]]]),
   ()=>kf(p,k,[['rUp',[-.6,0,-1.4],[-.6,0,-1.4]],['lUp',[-.6,0,1.4],[-.6,0,1.4]]])][i]()},
  chg(p,k){stance(p,.9);kf(p,k,[['rUp',[-2.9,0,-.2],[-.4,0,-.2]],['lUp',[-2.9,0,.2],[-.4,0,.2]],['spine',[-.2,0,0],[.5,0,0]]])},
  lpPose(p,t){stance(p,.5);Pose.add(p,'rUp',-3.0,0,-.12);Pose.add(p,'rFore',-.1);Pose.add(p,'lUp',-.5,0,1.0);Pose.add(p,'head',-.35);Pose.add(p,'spine',-.12)}},
 /* Orion's energy sword: one hand, quick cuts, a rising slash, a thrust that throws a wave of light */
 blade:{lp:'Lion of Harbin',col:[.45,.85,1.45],
  hits:[{at:.38,r:1.05,arc:1.25,mul:1,kb:2.4,sw:[.55,-.65],lunge:3.2},{at:.38,r:1.05,arc:1.25,mul:1,kb:2.4,sw:[-.65,.55],lunge:3.2},{at:.42,r:1.15,arc:1.05,mul:1.15,kb:4,up:5.5,lunge:4},{at:.45,r:1.2,arc:.7,mul:1.2,kb:6,lunge:7,proj:{n:1,spread:0,speed:24,mul:1.2,big:1},long:1.15}],
  atk(p,i,k){stance(p,.75);Pose.add(p,'lUp',-.35,0,.45);Pose.add(p,'lFore',-.9);[()=>kf(p,k,[['rUp',[-1.7,0,-1.0],[-1.1,0,.35]],['rFore',[-.6,0,0],[-.15,0,0]],['chest',[0,.65,0],[0,-.6,0]],['spine',[.05,0,0],[.25,0,0]]]),
   ()=>kf(p,k,[['rUp',[-1.1,0,.35],[-1.6,0,-1.1]],['rFore',[-.3,0,0],[-.1,0,0]],['chest',[0,-.6,0],[0,.65,0]],['spine',[.25,0,0],[.15,0,0]]]),
   ()=>kf(p,k,[['rUp',[-.25,0,-.35],[-2.9,0,-.15]],['rFore',[-.5,0,0],[0,0,0]],['spine',[.35,0,0],[-.25,0,0]],['head',[.1,0,0],[-.2,0,0]]]),
   ()=>kf(p,k,[['rUp',[-1.0,0,-.3],[-1.55,0,-.02]],['rFore',[-1.5,0,0],[0,0,0]],['spine',[0,0,0],[.4,0,0]],['lThigh',[0,0,0],[-.7,0,0]],['rThigh',[0,0,0],[.35,0,0]]])][i]()},
  chg(p,k){stance(p,1);kf(p,k,[['rUp',[-3.0,0,-.25],[-.7,0,-.1]],['rFore',[-.3,0,0],[0,0,0]],['lUp',[-2.4,0,.3],[-.6,0,.5]],['spine',[-.3,0,0],[.55,0,0]]])},
  lpPose(p,t){stance(p,.8);Pose.add(p,'rUp',-1.4,0,-1.3+.25*Math.sin(t*16));Pose.add(p,'rFore',-.2);Pose.add(p,'lUp',-.6,0,1.1);Pose.add(p,'spine',.2);Pose.add(p,'head',-.15)}},
 /* James Brown, Pontifex: a hooked crimson sickle that drags you in, and the reactor where his heart was */
 reactor:{lp:'Heart of Terra Imperia',col:[1.45,.28,.22],heavy:1,
  hits:[{at:.42,r:1.1,arc:1.3,mul:1,kb:-2.6,sw:[.7,-.6],lunge:2},{at:.42,r:1.1,arc:1.3,mul:1,kb:-2.6,sw:[-.6,.7],lunge:2},{at:.5,r:1.2,arc:1.1,mul:1.2,kb:5,up:6,lunge:5},{at:.5,nova:{r:4.4,mul:1.15},kb:-6,long:1.4}],
  atk(p,i,k){stance(p,.8);[()=>kf(p,k,[['rUp',[-1.4,0,-.9],[-.6,0,.2]],['lUp',[-1.2,0,.4],[-.5,0,.6]],['rFore',[-.4,0,0],[-1.0,0,0]],['chest',[0,.8,0],[0,-.5,0]]]),
   ()=>kf(p,k,[['rUp',[-.6,0,.2],[-1.4,0,-.9]],['lUp',[-.5,0,.6],[-1.2,0,.4]],['rFore',[-1.0,0,0],[-.4,0,0]],['chest',[0,-.5,0],[0,.8,0]]]),
   ()=>kf(p,k,[['rUp',[-.2,0,-.2],[-2.8,0,-.1]],['lUp',[-.2,0,.2],[-2.6,0,.2]],['spine',[.4,0,0],[-.3,0,0]]]),
   ()=>kf(p,k,[['rUp',[-.5,0,-.2],[-.4,0,-1.5]],['lUp',[-.5,0,.2],[-.4,0,1.5]],['chest',[.1,0,0],[-.3,0,0]],['head',[0,0,0],[-.35,0,0]]])][i]()},
  chg(p,k){stance(p,.9);kf(p,k,[['spine',[.3,0,0],[-.35,0,0]],['rUp',[-1.0,0,-.5],[.3,0,-1.2]],['lUp',[-1.0,0,.5],[.3,0,1.2]],['head',[.1,0,0],[-.4,0,0]]])},
  lpPose(p,t){Pose.add(p,'rUp',-.3,0,-1.3);Pose.add(p,'lUp',-.3,0,1.3);Pose.add(p,'spine',-.3);Pose.add(p,'head',-.5);p.o[1]+=.12+.04*Math.sin(t*6)}},
 /* Malia de Toro: a fencer's sabre, and artillery that lands exactly when she says */
 tactic:{lp:'Precision Barrage',col:[1.4,.72,.3],
  hits:[{at:.34,r:1.2,arc:.6,mul:1,kb:2,lunge:5.5},{at:.34,r:1.2,arc:.6,mul:1,kb:2,lunge:5.5},{at:.4,r:1.1,arc:1.4,mul:1.1,kb:4,sw:[.8,-.8],lunge:3},{at:.45,r:1.2,arc:.8,mul:1.1,kb:6,up:5,lunge:4,shell:{n:3,d:4.5,r:2.8,mul:1}}],
  atk(p,i,k){stance(p,.9);Pose.add(p,'lUp',.35,0,.45);Pose.add(p,'lFore',-1.4);[()=>kf(p,k,[['rUp',[-1.0,0,-.4],[-1.55,0,-.05]],['rFore',[-1.5,0,0],[0,0,0]],['spine',[0,0,0],[.3,0,0]],['lThigh',[0,0,0],[-.8,0,0]],['lShin',[0,0,0],[.5,0,0]]]),
   ()=>kf(p,k,[['rUp',[-1.2,0,-.2],[-1.5,0,.1]],['rFore',[-1.3,0,0],[0,0,0]],['spine',[0,0,0],[.35,0,0]],['lThigh',[0,0,0],[-.7,0,0]],['lShin',[0,0,0],[.5,0,0]]]),
   ()=>kf(p,k,[['rUp',[-1.4,0,-1.2],[-1.2,0,.5]],['rFore',[-.3,0,0],[-.1,0,0]],['chest',[0,.7,0],[0,-.7,0]]]),
   ()=>kf(p,k,[['rUp',[-2.6,0,-.2],[-1.6,0,-.1]],['rFore',[-.2,0,0],[0,0,0]],['head',[0,0,0],[-.15,0,0]]])][i]()},
  chg(p,k){stance(p,.5);kf(p,k,[['rUp',[-.5,0,-.3],[-3.0,0,-.1]],['rFore',[-.6,0,0],[0,0,0]],['lUp',[0,0,0],[-.6,0,-.3]],['lFore',[0,0,0],[-1.5,0,0]],['head',[0,0,0],[.3,0,0]]])},
  lpPose(p,t){stance(p,.4);Pose.add(p,'rUp',-3.0,0,-.15);Pose.add(p,'lUp',-.6,0,-.3);Pose.add(p,'lFore',-1.5);Pose.add(p,'head',.25+.1*Math.sin(t*3))}},
 /* Thomas Hawthorne: one hand behind his back, a heavy sidearm, and an army that fires when he points */
 imperarch:{lp:'Imperial Decree',col:[.95,.5,1.35],
  hits:[{at:.4,r:.95,arc:1.1,mul:1,kb:2.6,sw:[.3,-.3],lunge:2.5},{at:.4,r:.95,arc:1.1,mul:1,kb:2.6,sw:[-.3,.3],lunge:2.5},{at:.45,proj:{n:1,spread:0,speed:36,mul:1.45,big:1}},{at:.42,proj:{n:2,spread:.07,speed:36,mul:1.2,big:1},long:1.2}],
  atk(p,i,k){stance(p,.5);Pose.add(p,'lUp',.5,0,.12);Pose.add(p,'lFore',-1.25);[()=>kf(p,k,[['rUp',[-1.2,0,-.8],[-1.3,0,.3]],['rFore',[-1.2,0,0],[-.4,0,0]],['chest',[0,.6,0],[0,-.5,0]]]),
   ()=>kf(p,k,[['rUp',[-1.3,0,.3],[-1.1,0,-.9]],['rFore',[-.4,0,0],[-.9,0,0]],['chest',[0,-.5,0],[0,.6,0]]]),
   ()=>kf(p,k,[['rUp',[-1.0,0,-.1],[-1.55,0,0]],['rFore',[-.6,0,0],[0,0,0]],['head',[0,0,0],[-.08,0,0]]]),
   ()=>kf(p,k,[['rUp',[-1.55,0,0],[-1.85,0,0]],['rFore',[0,0,0],[-.15,0,0]],['spine',[0,0,0],[-.1,0,0]]])][i]()},
  chg(p,k){stance(p,.4);Pose.add(p,'lUp',.5,0,.12);Pose.add(p,'lFore',-1.25);kf(p,k,[['rUp',[-.6,0,-.2],[-1.55,0,-.6]],['rFore',[-.5,0,0],[0,0,0]],['head',[0,0,0],[-.12,0,0]]])},
  lpPose(p,t){stance(p,.5);Pose.add(p,'lUp',.5,0,.12);Pose.add(p,'lFore',-1.25);Pose.add(p,'rUp',-1.55);Pose.add(p,'rFore',-.05*Math.sin(t*30));Pose.add(p,'head',-.12)}},
 /* Nico Brown, Lady Luck: two pistols, never still, and every shot a gamble that tends to pay */
 gun:{lp:'Lady Luck',col:[1.4,1.15,.42],
  hits:[{at:.3,proj:{n:1,spread:0,speed:32,mul:.62,luck:1}},{at:.3,proj:{n:1,spread:0,speed:32,mul:.62,luck:1}},{at:.35,proj:{n:3,spread:.13,speed:32,mul:.55,luck:1}},{at:.4,proj:{n:8,spread:.785,speed:28,mul:.5,luck:1},sw:[0,6.2832],long:1.2}],
  atk(p,i,k){stance(p,.7);[()=>kf(p,k,[['rUp',[-1.2,0,-.2],[-1.55,0,-.05]],['rFore',[-.6,0,0],[0,0,0]],['lUp',[-.6,0,.2],[-.6,0,.2]],['lFore',[-1.2,0,0],[-1.2,0,0]],['chest',[0,.3,0],[0,.25,0]]]),
   ()=>kf(p,k,[['lUp',[-1.2,0,.2],[-1.55,0,.05]],['lFore',[-.6,0,0],[0,0,0]],['rUp',[-.6,0,-.2],[-.6,0,-.2]],['rFore',[-1.2,0,0],[-1.2,0,0]],['chest',[0,-.3,0],[0,-.25,0]]]),
   ()=>kf(p,k,[['rUp',[-1.1,0,-.3],[-1.55,0,.08]],['lUp',[-1.1,0,.3],[-1.55,0,-.08]],['rFore',[-.6,0,0],[0,0,0]],['lFore',[-.6,0,0],[0,0,0]]]),
   ()=>kf(p,k,[['rUp',[-.4,0,-1.4],[-.4,0,-1.4]],['lUp',[-.4,0,1.4],[-.4,0,1.4]],['head',[0,0,0],[-.2,0,0]]])][i]()},
  chg(p,k){stance(p,1.3);kf(p,k,[['spine',[.6,0,0],[.15,0,0]],['rUp',[-1.0,0,-.2],[-1.55,0,.1]],['lUp',[-1.0,0,.2],[-1.55,0,-.1]],['rFore',[-.8,0,0],[0,0,0]],['lFore',[-.8,0,0],[0,0,0]]])},
  lpPose(p,t){stance(p,.8);const a=Math.sin(t*28);Pose.add(p,'rUp',-1.55+.15*a,.6*Math.sin(t*3),-.05);Pose.add(p,'lUp',-1.55-.15*a,.6*Math.sin(t*3+2),.05);Pose.add(p,'chest',0,.5*Math.sin(t*3),0)}},
 /* Josiah Williams I: the service rifle he made every soldier carry. Aimed bursts, the butt up close, and a grenade to end it */
 rifle:{lp:'Final Order',col:[1.3,1.0,.38],
  hits:[{at:.4,r:.95,arc:1.1,mul:1,kb:3.2,sw:[.35,-.35],lunge:2},{at:.32,proj:{n:3,spread:.045,speed:38,mul:.5}},{at:.32,proj:{n:3,spread:.045,speed:38,mul:.5}},{at:.45,r:1,arc:1,mul:1.05,kb:5,lunge:2.5,shell:{n:1,d:7,r:3.2,mul:1.4},long:1.2}],
  atk(p,i,k){stance(p,.7);[()=>kf(p,k,[['rUp',[-1.0,0,-.7],[-1.4,0,.15]],['rFore',[-1.2,0,0],[-.4,0,0]],['lUp',[-.9,0,.3],[-1.2,0,.2]],['lFore',[-1.2,0,0],[-.8,0,0]],['chest',[0,.6,0],[0,-.45,0]]]),
   ()=>{aim(p);Pose.add(p,'chest',.08*Math.sin(k*40))},()=>{aim(p);Pose.add(p,'chest',.08*Math.sin(k*40))},
   ()=>kf(p,k,[['rUp',[.3,0,-.3],[-2.4,0,-.2]],['rFore',[-1.4,0,0],[-.2,0,0]],['lUp',[-1.2,0,.3],[-.6,0,.4]],['spine',[-.15,0,0],[.3,0,0]]])][i]()},
  chg(p,k){stance(p,.8);kf(p,k,[['rUp',[.4,0,-.3],[-2.6,0,-.25]],['rFore',[-1.5,0,0],[-.2,0,0]],['lUp',[-1.3,0,.2],[-1.0,0,.4]],['spine',[-.2,0,0],[.35,0,0]]])},
  lpPose(p,t){stance(p,.8);aim(p);Pose.add(p,'chest',.06*Math.sin(t*36))}},
 /* Khazglar: a craftsman's hammer, four heavy swings, and a shockwave that shields everyone near him */
 hammer:{lp:'Forge of Olympus',col:[1.35,.7,.28],heavy:1,
  hits:[{at:.46,r:1,arc:1.2,mul:1.1,kb:4,sw:[.6,-.5],lunge:1.5},{at:.46,r:1,arc:1.2,mul:1.1,kb:4,sw:[-.5,.6],lunge:1.5},{at:.5,r:1.15,arc:.9,mul:1.25,kb:7,up:5,lunge:2.5},{at:.55,nova:{r:4.2,mul:1.2},kb:8,up:6,long:1.4}],
  atk(p,i,k){stance(p,1);[()=>kf(p,k,[['rUp',[-2.6,0,-.5],[-.7,0,-.1]],['lUp',[-2.4,0,.4],[-.7,0,.1]],['spine',[-.2,0,0],[.4,0,0]],['chest',[0,.5,0],[0,-.4,0]]]),
   ()=>kf(p,k,[['rUp',[-1.4,0,.5],[-1.2,0,-1.0]],['lUp',[-1.4,0,.7],[-1.2,0,-.6]],['chest',[0,-.5,0],[0,.6,0]]]),
   ()=>kf(p,k,[['rUp',[-3.0,0,-.2],[-.9,0,-.1]],['lUp',[-3.0,0,.2],[-.9,0,.1]],['spine',[-.3,0,0],[.55,0,0]]]),
   ()=>kf(p,k,[['rUp',[-2.9,0,-.3],[-.5,0,-.2]],['lUp',[-2.9,0,.3],[-.5,0,.2]],['spine',[-.3,0,0],[.6,0,0]],['lThigh',[0,0,0],[-.5,0,0]]])][i]()},
  chg(p,k){stance(p,1.1);kf(p,k,[['rUp',[-3.0,0,-.3],[-.6,0,-.2]],['lUp',[-3.0,0,.3],[-.6,0,.2]],['spine',[-.35,0,0],[.6,0,0]]]);p.o[1]+=Math.sin(k*Math.PI)*.35},
  lpPose(p,t){stance(p,1);const a=Math.abs(Math.sin(t*6));Pose.add(p,'rUp',-2.8+a*2.2,0,-.25);Pose.add(p,'lUp',-2.8+a*2.2,0,.25);Pose.add(p,'spine',-.2+a*.6)}},
 /* Charon: the station's maintenance robot, all spinning cutters and grinding steel */
 grinder:{lp:'Grinding Halo',col:[1.25,1.05,.55],
  hits:[{at:.3,r:.95,arc:1.4,mul:.85,kb:2,sw:[.5,-.5],lunge:3},{at:.3,r:.95,arc:1.4,mul:.85,kb:2,sw:[-.5,.5],lunge:3},{at:.36,r:1,arc:7,mul:.95,kb:3,sw:[0,6.2832]},{at:.4,r:1.15,arc:7,mul:1.1,kb:6,up:4,sw:[0,12.566],long:1.3}],
  atk(p,i,k){stance(p,.6);[()=>kf(p,k,[['rUp',[-1.5,0,-1.2],[-1.5,0,.3]],['lUp',[-1.5,0,1.2],[-1.5,0,-.3]],['chest',[0,.6,0],[0,-.6,0]]]),
   ()=>kf(p,k,[['rUp',[-1.5,0,.3],[-1.5,0,-1.2]],['lUp',[-1.5,0,-.3],[-1.5,0,1.2]],['chest',[0,-.6,0],[0,.6,0]]]),
   ()=>kf(p,k,[['rUp',[-1.55,0,-1.4],[-1.55,0,-1.4]],['lUp',[-1.55,0,1.4],[-1.55,0,1.4]]]),
   ()=>kf(p,k,[['rUp',[-1.55,0,-1.5],[-1.55,0,-1.5]],['lUp',[-1.55,0,1.5],[-1.55,0,1.5]],['spine',[0,0,0],[.2,0,0]]])][i]()},
  chg(p,k){stance(p,1);kf(p,k,[['rUp',[-1.5,0,-.5],[-1.5,0,-.2]],['lUp',[-1.5,0,.5],[-1.5,0,.2]],['spine',[.2,0,0],[.5,0,0]]])},
  lpPose(p,t){stance(p,.7);Pose.add(p,'rUp',-1.55,0,-1.5);Pose.add(p,'lUp',-1.55,0,1.5)}},
 /* Darius Ancin: a riot shield of hard light and a baton; he protects, and what he protects heals */
 bulwark:{lp:'Rebuild',col:[.45,1.3,.85],
  hits:[{at:.4,r:1,arc:1.1,mul:.95,kb:3.5,sw:[.4,-.4],lunge:2},{at:.4,r:1,arc:1.1,mul:.95,kb:3.5,sw:[-.4,.4],lunge:2},{at:.42,r:1.25,arc:.9,mul:1.15,kb:8,lunge:6.5},{at:.5,nova:{r:3.8,mul:1.05},kb:7,up:3,long:1.3}],
  atk(p,i,k){stance(p,.9);[()=>kf(p,k,[['lUp',[-1.3,0,.2],[-1.3,0,.2]],['lFore',[-1.0,0,0],[-1.0,0,0]],['rUp',[-2.2,0,-.6],[-.8,0,-.1]],['rFore',[-.6,0,0],[-.2,0,0]],['chest',[0,.4,0],[0,-.3,0]]]),
   ()=>kf(p,k,[['lUp',[-1.3,0,.2],[-1.3,0,.2]],['lFore',[-1.0,0,0],[-1.0,0,0]],['rUp',[-1.2,0,.4],[-1.1,0,-1.0]],['rFore',[-.8,0,0],[-.2,0,0]],['chest',[0,-.3,0],[0,.45,0]]]),
   ()=>kf(p,k,[['lUp',[-1.0,0,.3],[-1.5,0,0]],['lFore',[-1.4,0,0],[-.3,0,0]],['spine',[0,0,0],[.35,0,0]],['rUp',[-.6,0,-.3],[-.4,0,-.4]]]),
   ()=>kf(p,k,[['lUp',[-2.6,0,.1],[-.6,0,.2]],['rUp',[-2.4,0,-.1],[-.6,0,-.2]],['spine',[-.2,0,0],[.5,0,0]]])][i]()},
  chg(p,k){stance(p,1.1);kf(p,k,[['lUp',[-1.0,0,.4],[-1.45,0,0]],['lFore',[-1.3,0,0],[-.6,0,0]],['spine',[0,0,0],[.4,0,0]],['rUp',[-.8,0,-.3],[-.5,0,-.5]]])},
  lpPose(p,t){stance(p,.6);Pose.add(p,'lUp',-2.9,0,.15);Pose.add(p,'rUp',-2.9,0,-.15);Pose.add(p,'head',-.3);Pose.add(p,'spine',-.1)}},
 frost:{lp:'Winter of Eris',col:[.5,.85,1.35],
  hits:[{at:.45,proj:{n:3,spread:.2,speed:22,mul:.55,frz:.7}},{at:.45,proj:{n:3,spread:.2,speed:22,mul:.55,frz:.7}},{at:.5,nova:{r:3.8,mul:.9,frz:1.4},kb:3},{at:.5,nova:{r:5.2,mul:1.1,frz:2.2},kb:5,up:5,long:1.3}],
  atk(p,i,k){stance(p,.5);[()=>kf(p,k,[['lUp',[-.3,0,.25],[-1.5,0,.05]],['lFore',[-.9,0,0],[0,0,0]],['chest',[0,-.3,0],[0,.2,0]]]),
   ()=>kf(p,k,[['rUp',[-.3,0,-.25],[-1.55,0,-.05]],['rFore',[-1.0,0,0],[0,0,0]],['chest',[0,.3,0],[0,-.2,0]]]),
   ()=>kf(p,k,[['lUp',[-2.8,0,.1],[-.7,0,.1]],['rUp',[-1.0,0,-.5],[-.4,0,-.6]],['spine',[-.2,0,0],[.35,0,0]]]),
   ()=>kf(p,k,[['rUp',[-.6,0,-.4],[-.5,0,-1.5]],['lUp',[-.6,0,.4],[-.5,0,1.5]],['head',[0,0,0],[-.3,0,0]]])][i]()},
  chg(p,k){stance(p,.5);kf(p,k,[['lUp',[-2.9,0,.2],[-1.0,0,.6]],['rUp',[-2.9,0,-.2],[-1.0,0,-.6]],['spine',[-.2,0,0],[.25,0,0]]])},
  lpPose(p,t){Pose.add(p,'lUp',-2.8,0,.45);Pose.add(p,'rUp',-2.8,0,-.45);Pose.add(p,'lFore',-.2);Pose.add(p,'rFore',-.2);Pose.add(p,'spine',-.2);Pose.add(p,'head',-.45);p.o[1]+=.05+.03*Math.sin(t*3)}}};
const STYLE_OF={hawthorneC:'blade',orionY:'blade',orionE:'blade',thomasY:'imperarch',talina:'blade',talinaP:'blade',ines:'blade',warden:'hammer',hunter:'blade',draven:'blade',traveller:'hammer',khazglar:'hammer',charon:'grinder',kizna:'grinder',nyrexia:'frost',alexia:'blackice',josiah2:'rifle',croxian:'scythe',james:'reactor',wanderer:'knife',trooper:'trooper',hak:'royal',vishara:'frost',orion:'blade',malia:'tactic',thomas:'imperarch',nico:'gun',darius:'bulwark',josiah:'rifle'};
STYLE.blackice={...STYLE.frost,lp:'Black Winter',col:[.62,.38,1.05]};
/* a style that fights with another's moves under its own name and colour (js/hak.js adds them): STYLE_BASE names whose moves */
const STYLE_BASE={};
/* models whose title never takes the name of the army they march with (Tyrotaronus keeps no side: js/tyrotaronus.js) */
const TITLE_PLAIN=new Set();
const styleOf=m=>STYLE[STYLE_OF[m]||'trooper'];
/* gear the renderer draws on top of the model: blades in the right fist, a shield on the left arm, a reactor in the chest */
const SWORD={draven:{len:.95,col:[1.5,.22,.18],w:.6},orion:{len:1.05,col:[.4,.8,1.5],w:1},orionY:{len:1.0,col:[.4,.8,1.5],w:.9},orionE:{len:1.05,col:[.4,.8,1.5],w:1},talina:{len:.92,col:[1.5,.62,.3],w:.5},ines:{len:.78,col:[1.4,.4,.5],w:.45},malia:{len:.85,col:[.8,.85,1],w:.38},darius:{shield:1,col:[.45,1.3,.85]},james:{heart:1,col:[1.45,.28,.22]}};
/* personality: how each Codex character stands and runs, added on top of the shared idle and run */
const A_=(p,b,x=0,y=0,z=0)=>Pose.add(p,b,x,y,z),win_=(t,period,len)=>{const ph=((t%period)+period)%period;return ph<len?Math.sin(ph/len*Math.PI):0};
const PERSONA={
 /* the old commander: upright, chin up, energy sword held low and ready, off hand on his belt */
 orion:{idle(p,t){A_(p,'spine',-.05);A_(p,'head',-.07);A_(p,'lUp',0,0,.22);A_(p,'lFore',-1.05);A_(p,'rUp',-.35,0,-.12);A_(p,'rFore',-.55);A_(p,'lThigh',-.06,0,.05);A_(p,'rThigh',.04,0,-.05)},
  run(p){A_(p,'rUp',-.25);A_(p,'rFore',-.3)}},
 /* the Imperarch: hands clasped behind his back, chin raised, never in a hurry */
 thomas:{idle(p,t){A_(p,'lUp',.55,0,.12);A_(p,'lFore',-1.25);A_(p,'rUp',.55,0,-.12);A_(p,'rFore',-1.25);A_(p,'spine',-.07);A_(p,'head',-.13,.15*win_(t,11,3))},
  run(p){A_(p,'spine',-.09);A_(p,'head',-.06)}},
 /* the general who plans: at attention, and every few seconds a look at her watch */
 malia:{idle(p,t){const w=win_(t,8,2.2);A_(p,'lUp',-.65*w,0,-.08-.32*w);A_(p,'lFore',-1.5*w);A_(p,'rUp',0,0,.06);A_(p,'head',.32*w,-.18*w);A_(p,'spine',-.04)},
  run(p){A_(p,'spine',-.06)}},
 /* the explorer: easy and friendly, weight on one leg, head cocked */
 james:{idle(p,t){A_(p,'spine',0,.12,.04);A_(p,'rThigh',-.12);A_(p,'rShin',.28);A_(p,'head',0,-.1,.12);A_(p,'lUp',0,0,.18);A_(p,'lFore',-.25)},
  run(p){A_(p,'head',0,0,.06)}},
 /* Lady Luck: easy hip-shot stance, hand resting on her holster, a pistol twirled now and then */
 nico:{idle(p,t){const w=win_(t,6,1.1);A_(p,'lUp',.12,0,.12);A_(p,'lFore',-.35);A_(p,'spine',0,-.06,-.05);A_(p,'head',0,.08,-.12);A_(p,'rUp',-.3*w,0,-.05);A_(p,'rFore',-.6-.7*w,0,0);A_(p,'rHand',0,w*6.28,0)},
  run(p){A_(p,'head',0,0,-.08);p.o[1]+=.01}},
 /* the old chief of command: a soldier's stance he learned behind a desk, chin up, looking over the field as if it were a map */
 josiah:{idle(p,t){const w=win_(t,9,2.6);A_(p,'spine',-.05);A_(p,'head',-.09,.3*w-.15*win_(t+4.5,9,2.6));A_(p,'lUp',.45,0,.1);A_(p,'lFore',-1.2);A_(p,'rUp',-.2,0,-.08);A_(p,'rFore',-.7);A_(p,'lThigh',-.03,0,.06);A_(p,'rThigh',.03,0,-.06)},
  run(p){A_(p,'spine',-.04);A_(p,'rFore',-.4)}},
 /* the craftsman of Olympus Mons: the hammer resting on his shoulder, weight back, in no hurry */
 khazglar:{idle(p,t){A_(p,'rUp',-2.4,0,-.35);A_(p,'rFore',-1.6);A_(p,'lUp',-.1,0,.15);A_(p,'spine',-.06);A_(p,'head',.06*Math.sin(t*.6),.12*Math.sin(t*.4))}},
 /* Charon: a station robot, stiff and level, its head sweeping the field */
 charon:{idle(p,t){A_(p,'head',0,.5*Math.sin(t*.9),0);A_(p,'lUp',-.15,0,.12);A_(p,'rUp',-.15,0,-.12);A_(p,'spine',.02)},run(p){A_(p,'spine',.12)}},
 kizna:{idle(p,t){A_(p,'head',0,.5*Math.sin(t*.9),0);A_(p,'lUp',-.15,0,.12);A_(p,'rUp',-.15,0,-.12);A_(p,'spine',.02)},run(p){A_(p,'spine',.12)}},
 /* Nyrexia: her sister's poise, but watchful, one hand ready */
 nyrexia:{idle(p,t){A_(p,'lUp',-.35,0,-.1);A_(p,'lFore',-1.2);A_(p,'head',0,.25*Math.sin(t*.5),0);p.o[1]+=.012*Math.sin(t*1.2)}},
 /* Alexia: arms folded, chin high, a queen who took her throne */
 alexia:{idle(p,t){A_(p,'lUp',-.6,0,-.28);A_(p,'lFore',-1.75);A_(p,'rUp',-.6,0,.28);A_(p,'rFore',-1.75);A_(p,'head',-.15);A_(p,'spine',-.06)}},
 /* Josiah Williams II: rifle held low across him, hood up, always scanning */
 josiah2:{idle(p,t){A_(p,'rUp',-.5,0,.2);A_(p,'rFore',-1.3);A_(p,'lUp',-.6,0,-.2);A_(p,'lFore',-1.1);A_(p,'head',0,.3*Math.sin(t*.45),0)}},
 /* the President: arms folded, feet planted wide, patient */
 darius:{idle(p,t){A_(p,'lUp',-.6,0,-.28);A_(p,'lFore',-1.75);A_(p,'rUp',-.6,0,.28);A_(p,'rFore',-1.75);A_(p,'lThigh',0,0,.07);A_(p,'rThigh',0,0,-.07);A_(p,'head',.05*Math.sin(t*.7))}},
 /* the Emperor who learned to rule by listening: head turned to catch every sound, hands resting forward */
 hak:{idle(p,t){A_(p,'head',.04,.28+.12*Math.sin(t*.45),.1);A_(p,'lUp',-.35,0,-.1);A_(p,'lFore',-.85);A_(p,'rUp',-.35,0,.1);A_(p,'rFore',-.85);A_(p,'spine',.04)}},
 /* the Matriarch: a billion years of patience, hands clasped before her */
 vishara:{idle(p,t){A_(p,'lUp',-.25,0,-.16);A_(p,'lFore',-1.1);A_(p,'rUp',-.25,0,.16);A_(p,'rFore',-1.1);A_(p,'spine',-.05);A_(p,'head',-.06);p.o[1]+=.015*Math.sin(t*1.1)}}};
/* what the body is doing this frame, from what the simulation says about it */
function actorPose(a,t,s){if(a.pq)return pqPose(a.pq);const p=Pose.make(),st=a.style||STYLE.trooper;
 if(a.dead||(a.down>0&&!a.air)){Pose.limp(p);return p}
 if(a.grief)return Pose.grieve(p,t,a.grief.k,a.grief.r);
 if(a.air>0){Pose.flail(p,t);return p}
 if(a.frz>0){Pose.hurt(p,.35);return p}
 if(a.hurt>0){Pose.hurt(p,clamp(a.hurt/.32));return p}
 if(a.kind===2&&s.latent>0){st.lpPose(p,s.lpT);return p}
 if(a.act){const A=a.act,k=clamp(A.t/A.d);A.k==='c'?st.chg(p,k):st.atk(p,A.i,k);return p}
 if(a.atk>0){st.atk(p,(a.n|0)%2,clamp(1-a.atk/.5));return p}
 if(a.aim>0){stance(p,.4);aim(p);return p}
 const pe=PERSONA[a.model]||PERSONA[ALIAS[a.model]];
 if(a.mv>.3){Pose.run(p,a.walk,clamp(a.mv/6.5,.35,1),st.heavy);if(pe&&pe.run)pe.run(p);return p}
 Pose.idle(p,t+a.walk,1);if(pe)pe.idle(p,t+a.walk);else if(a.kind===1)Pose.add(p,'spine',.05);return p}

/* the field: a height grid at one metre, which cells can be walked, the props, and a road graph for marching */
function makeField(set){
 const TR=TERRAIN[set];if(!TR||!TR.props)return null;if(TR.field)return TR.field;if(!TR.h)TR.make();
 const SC=FIELD_SC,N=FIELD_N,M=N+1,hg=new Float32Array(M*M),sea=new Uint8Array(M*M);
 for(let j=0;j<M;j++)for(let i=0;i<M;i++){const h=(TR.fh||TR.h)(i/N*2-1,j/N*2-1),k=j*M+i;if(h===-.012||(TR.wet&&TR.wet(i/N*2-1,j/N*2-1))){sea[k]=1;hg[k]=TR.wet?h*40+1:-2.8}else hg[k]=h*40+1}
 const gi=v=>clamp((v/SC+1)*N/2,0,N-.001);
 const hAt=(x,z)=>{const u=gi(x),v=gi(z),i=u|0,j=v|0,f=u-i,g=v-j,k=j*M+i;return lerp(lerp(hg[k],hg[k+1],f),lerp(hg[k+M],hg[k+M+1],f),g)};
 const ok=new Uint8Array(N*N);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*M+i,a=hg[k],b=hg[k+1],c=hg[k+M],d=hg[k+M+1],w=sea[k]|sea[k+1]|sea[k+M]|sea[k+M+1],x=(i+.5)/N*2-1,z=(j+.5)/N*2-1;
  ok[j*N+i]=!w&&Math.max(a,b,c,d)-Math.min(a,b,c,d)<.85&&Math.abs(x)<.93&&Math.abs(z)<.93?1:0}
 const pier=TR.pier?{...TR.pier}:null;if(pier)pier.y=hAt(pier.at[0],pier.z1-3);
 const inPier=(x,z)=>!!pier&&x>pier.x0&&x<pier.x1&&z>pier.z0&&z<pier.z1;
 const F={set,TR,SC,N,M,hg,sea,hAt,ok,pier,inPier,parts:{fed:[],ti:[],iron:[],lit:[],snow:[],stone:[],gold:[],dark:[],rock:[],ice:[]},lamps:[],masts:[]};
 F.ground=(x,z)=>inPier(x,z)?pier.y:hAt(x,z);
 F.walk=(x,z)=>inPier(x,z)||ok[(gi(z)|0)*N+(gi(x)|0)]===1;
 const block=(x0,z0,x1,z1)=>{for(let j=gi(z0)|0;j<=(gi(z1)|0);j++)for(let i=gi(x0)|0;i<=(gi(x1)|0);i++)ok[j*N+i]=0};
 TR.props(F,{box:(k,x,y,z,w,h,d)=>Build.plaque(F.parts[k],x,y,z,w,h,d,Math.min(.06,w*.2,h*.2,d*.2)),block:(x,z,w,d)=>block(x-w/2,z-d/2,x+w/2,z+d/2),tube:(x,z,y0,y1,r)=>Build.tube(F.parts.iron,x,z,y0,y1,r,r,5)});
 F.clear=(ax,az,bx,bz)=>{const n=Math.ceil(Math.hypot(bx-ax,bz-az)/1.2);for(let i=1;i<n;i++){const k=i/n;if(!F.walk(lerp(ax,bx,k),lerp(az,bz,k)))return false}return true};
 /* road graph: shared points join roads; next hops by Floyd-Warshall (there are only a few dozen points) */
 const nodes=[],id=p=>{const w=[p[0]*SC,clamp(p[1],-.9,.9)*SC];let i=nodes.findIndex(n=>Math.hypot(n[0]-w[0],n[1]-w[1])<1);if(i<0){i=nodes.length;nodes.push(w)}return i},E=[];
 for(const r of[...(TR.roads||[]),...(TR.links||[])])for(let i=0;i<r.length-1;i++)E.push([id(r[i]),id(r[i+1])]);
 const n=nodes.length,D=[],nx=[];for(let i=0;i<n;i++){D.push(Array(n).fill(1e9));nx.push(Array(n).fill(-1));D[i][i]=0;nx[i][i]=i}
 for(const[a,b]of E){const l=Math.hypot(nodes[a][0]-nodes[b][0],nodes[a][1]-nodes[b][1]);D[a][b]=D[b][a]=l;nx[a][b]=b;nx[b][a]=a}
 for(let k=0;k<n;k++)for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(D[i][k]+D[k][j]<D[i][j]){D[i][j]=D[i][k]+D[k][j];nx[i][j]=nx[i][k]}
 const near=(x,z)=>{let b=-1,d=1e9;for(let i=0;i<n;i++){const q=Math.hypot(nodes[i][0]-x,nodes[i][1]-z);if(q<d&&F.clear(x,z,...nodes[i])){d=q;b=i}}return b};
 /* a path round anything in the way: A* over the field in 2 m cells (a cell is open only if all its ground is), then pulled
    straight wherever a straight line is clear. Used whenever the straight line is blocked; the road graph is kept as a fallback */
 const CN=N>>1,cOpen=new Uint8Array(CN*CN);for(let j=0;j<CN;j++)for(let i=0;i<CN;i++){const a=j*2*N+i*2;cOpen[j*CN+i]=ok[a]&ok[a+1]&ok[a+N]&ok[a+N+1]}
 const cAt=v=>clamp(((v/SC+1)*CN/2)|0,0,CN-1),cW=i=>((i+.5)/CN*2-1)*SC;
 const cSnap=(i,j)=>{if(cOpen[j*CN+i])return j*CN+i;for(let r=1;r<8;r++)for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){if(Math.max(Math.abs(di),Math.abs(dj))!==r)continue;const x=i+di,y=j+dj;if(x>=0&&y>=0&&x<CN&&y<CN&&cOpen[y*CN+x])return y*CN+x}return -1};
 const gS=new Float32Array(CN*CN),from=new Int32Array(CN*CN),seen=new Uint32Array(CN*CN);let stamp=0;
 /* at most three searches a frame; past that the road graph answers, and the asker tries again later */
 F.rb=0;const astar=(ax,az,bx,bz)=>{if(++F.rb>3)return null;const s0=cSnap(cAt(ax),cAt(az)),g0=cSnap(cAt(bx),cAt(bz));if(s0<0||g0<0)return null;if(s0===g0)return[[bx,bz]];
  stamp++;const gx=g0%CN,gz=(g0/CN)|0,H=k=>{const dx=Math.abs(k%CN-gx),dz=Math.abs(((k/CN)|0)-gz);return Math.max(dx,dz)+.414*Math.min(dx,dz)};
  const heap=[],push=(k,f)=>{heap.push([f,k]);let i=heap.length-1;while(i>0){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}},
   pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){const l=i*2+1,r=l+1;let m=i;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m}}return top};
  seen[s0]=stamp;gS[s0]=0;from[s0]=-1;push(s0,H(s0));let n=0;
  while(heap.length&&n++<26000){const[,k]=pop();if(k===g0)break;const x=k%CN,z=(k/CN)|0,gk=gS[k];
   for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dz)continue;const X=x+dx,Z=z+dz;if(X<0||Z<0||X>=CN||Z>=CN)continue;const q=Z*CN+X;if(!cOpen[q])continue;
    if(dx&&dz&&(!cOpen[z*CN+X]||!cOpen[Z*CN+x]))continue;const g=gk+(dx&&dz?1.414:1);if(seen[q]===stamp&&g>=gS[q])continue;seen[q]=stamp;gS[q]=g;from[q]=k;push(q,g+H(q))}}
  if(seen[g0]!==stamp)return null;const cells=[];for(let k=g0;k>=0;k=from[k])cells.push([cW(k%CN),cW((k/CN)|0)]);cells.reverse();cells.push([bx,bz]);
  const out=[];let cx=ax,cz=az,i=0;while(i<cells.length-1){let j=cells.length-1;while(j>i+1&&!F.clear(cx,cz,...cells[j]))j--;out.push(cells[j]);[cx,cz]=cells[j];i=j}return out};
 /* the wanderer's way out: A* over the 1 m cells a body really walks on (the 2 m grid above closes narrow streets), keeping off walls
    where it can, and pulled straight only along lines a body fits through. Searched afresh every few seconds, so it is not rationed */
 const EG=new Float32Array(N*N),EF=new Int32Array(N*N),ES=new Uint32Array(N*N),EC=new Uint32Array(N*N);let eStamp=0,eWall=null;
 const eOpen=k=>ok[k]===1||inPier(((k%N)+.5)/N*2*SC-SC,(((k/N)|0)+.5)/N*2*SC-SC);
 const eAt=v=>clamp(((v/SC+1)*N/2)|0,0,N-1),eW=i=>((i+.5)/N*2-1)*SC;
 const eSnap=(i,j)=>{if(eOpen(j*N+i))return j*N+i;for(let r=1;r<10;r++)for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){if(Math.max(Math.abs(di),Math.abs(dj))!==r)continue;const x=i+di,y=j+dj;if(x>=0&&y>=0&&x<N&&y<N&&eOpen(y*N+x))return y*N+x}return -1};
 const wide=(ax,az,bx,bz)=>{const d=Math.hypot(bx-ax,bz-az);if(d<.01)return true;const n=Math.ceil(d/.4),ux=(bz-az)/d*.45,uz=-(bx-ax)/d*.45;
  for(let i=1;i<=n;i++){const k=i/n,x=lerp(ax,bx,k),z=lerp(az,bz,k);if(!F.walk(x,z)||!F.walk(x+ux,z+uz)||!F.walk(x-ux,z-uz))return false}return true};
 F.escape=(ax,az,bx,bz)=>{if(!eWall){eWall=new Uint8Array(N*N);for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const k=j*N+i;if(!eOpen(k))continue;for(let dj=-1;dj<=1&&!eWall[k];dj++)for(let di=-1;di<=1;di++)if(!eOpen(k+dj*N+di)){eWall[k]=1;break}}}
  const s0=eSnap(eAt(ax),eAt(az)),g0=eSnap(eAt(bx),eAt(bz));if(s0<0||g0<0)return null;if(s0===g0)return[[bx,bz]];
  eStamp++;const gx=g0%N,gz=(g0/N)|0,H=k=>{const dx=Math.abs(k%N-gx),dz=Math.abs(((k/N)|0)-gz);return Math.max(dx,dz)+.414*Math.min(dx,dz)};
  const heap=[],push=(k,f)=>{heap.push([f,k]);let i=heap.length-1;while(i>0){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}},
   pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){const l=i*2+1,r=l+1;let m=i;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m}}return top};
  ES[s0]=eStamp;EG[s0]=0;EF[s0]=-1;push(s0,H(s0));let n=0;
  while(heap.length&&n<N*N){const[,k]=pop();if(EC[k]===eStamp)continue;EC[k]=eStamp;n++;if(k===g0)break;const x=k%N,z=(k/N)|0,gk=EG[k];
   for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dz)continue;const X=x+dx,Z=z+dz;if(X<0||Z<0||X>=N||Z>=N)continue;const q=Z*N+X;if(!eOpen(q)||EC[q]===eStamp)continue;
    if(dx&&dz&&(!eOpen(z*N+X)||!eOpen(Z*N+x)))continue;const g=gk+(dx&&dz?1.414:1)*(eWall[q]?3:1);if(ES[q]===eStamp&&g>=EG[q])continue;ES[q]=eStamp;EG[q]=g;EF[q]=k;push(q,g+H(q))}}
  if(ES[g0]!==eStamp)return null;const cells=[];for(let k=g0;k>=0;k=EF[k])cells.push([eW(k%N),eW((k/N)|0)]);cells.reverse();cells.push([bx,bz]);
  /* keep each corner where the next straight stretch begins; look ahead at most 60 cells */
  const out=[];let cx=ax,cz=az,i=0;while(i<cells.length-1){let j=i+1;while(j+1<cells.length&&j+1-i<=60&&wide(cx,cz,...cells[j+1]))j++;out.push(cells[j]);[cx,cz]=cells[j];i=j}return out};
 F.route=(ax,az,bx,bz)=>{if(F.clear(ax,az,bx,bz))return[[bx,bz]];{const p=astar(ax,az,bx,bz);if(p&&p.length)return p}const a=near(ax,az),b=near(bx,bz);if(a<0||b<0)return[[bx,bz]];const out=[];let c=a,guard=0;
  while(c!==b&&c>=0&&guard++<80){out.push(nodes[c]);c=nx[c][b]}out.push(nodes[b],[bx,bz]);
  while(out.length>2&&F.clear(ax,az,...out[1]))out.shift();return out};
 /* nearest walkable spot to a point */
 F.free=(x,z)=>{if(F.walk(x,z))return[x,z];for(let r=1;r<30;r++)for(let a=0;a<12;a++){const X=x+Math.sin(a*.5236)*r,Z=z+Math.cos(a*.5236)*r;if(F.walk(X,Z))return[X,Z]}return[x,z]};
 /* the map in the corner: walkable ice pale, water blue, edges dark, as on a 2003 battle map.
    It is drawn the way the briefing table shows the field, +x to the right and +z towards the bottom, so a unit is where the briefing said */
 const S=160,c=document.createElement('canvas');c.width=c.height=S;const cx=c.getContext('2d'),im=cx.createImageData(S,S),cls=new Uint8Array(S*S);
 for(let j=0;j<S;j++)for(let i=0;i<S;i++){const X=((i+.5)/S*2-1)*SC,Z=((j+.5)/S*2-1)*SC,u=gi(X)|0,v=gi(Z)|0;cls[j*S+i]=F.walk(X,Z)?2:sea[v*M+u]?1:hg[v*M+u]<-2?3:0}
 for(let j=0;j<S;j++)for(let i=0;i<S;i++){const k=cls[j*S+i],edge=k===2&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>cls[clamp(j+b,0,S-1)*S+clamp(i+a,0,S-1)]!==2);
  im.data.set(k===2?(edge?[18,26,44,235]:[206,198,170,215]):k===1?[34,92,168,170]:k===3?[54,132,224,235]:[0,0,0,0],(j*S+i)*4)}
 cx.putImageData(im,0,0);F.mini=c;
 return TR.field=F}

/* ---------- drawing the field ---------- */
/* how a world looks in battle: sky, light, fog, weather and the colours of its buildings. The Ross Sea is the default */
const DEF_ENV={room:0,sky0:[.03,.07,.11],sky1:[.004,.008,.024],stars:1,haze:0,body:[0,-5,0,0],bodyC:[0,0,0],groundSky:[.016,.040,.066],
 fog:[.030,.070,.11],fogR:[30,140],moon:[.35,.7,-.6],lc:[.50,.60,.84],spark:1,LC:[.95,1.0,1.15,.22,.20,.30,.10,.12,.18],amb:[.30,.33,.42],sea:true,
 part:[.8,.9,1,.55],tints:{fed:[1.25,.55,.30],ti:[.62,.70,.84],snow:[.85,.92,1.05],iron:[.75,.80,.92],stone:[.80,.76,.70],gold:[1.2,.95,.45],dark:[.22,.24,.30],rock:[.55,.50,.48],ice:[.78,.92,1.15]},
 tex:{fed:'steel',ti:'steel',snow:'noise',iron:'iron',stone:'noise',gold:'steel',dark:'iron',rock:'noise',ice:'white'}};
const envOf=TR=>{const e=TR&&TR.env||{};const o={...DEF_ENV,...e,tints:{...DEF_ENV.tints,...(e.tints||{})},tex:{...DEF_ENV.tex,...(e.tex||{})}};if(!o.moonN)o.moonN=V3.nrm(o.moon);return o};
function makeBattleRender(K,H){
 const{gl,G,P,T,CAST}=K,NO=[0,0,0];
 const Pt=G.program(`layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;uniform mat4 uVP;out vec3 w;out vec3 n;out float d;void main(){w=aP;n=aN;gl_Position=uVP*vec4(aP,1.);d=gl_Position.w;}`,
 `in vec3 w;in vec3 n;in float d;out vec4 o;uniform sampler2D uMap,uN;uniform vec3 uFog,uMoon,uLc,uL[12];uniform float uSC,uNL,uSpark,uLava,uT;uniform vec2 uFogR;
 void main(){vec3 c=texture(uMap,w.xz/uSC*.5+.5).rgb,c0=c;float a=texture(uN,w.xz*.07).r,b=texture(uN,w.xz*.33).r,e=texture(uN,w.xz*1.4).r;c*=.62+.55*(a*.5+b*.35+e*.15);
  vec3 N=normalize(n);vec3 lc=uLc*(.52+.70*max(dot(N,uMoon),0.));
  for(int i=0;i<12;i++){if(float(i)>=uNL)break;vec3 q=uL[i]-w;float r=length(q);lc+=vec3(1.,.72,.46)*.62*pow(max(0.,1.-r/20.),2.)*(.3+.7*max(dot(N,q/r),0.));}
  c*=lc;if(uLava>0.){float lv=uLava*smoothstep(.55,.70,c0.r-c0.b)*step(.75,c0.r);float pu=.85+.15*sin(uT*1.3+a*9.)+.1*b;c=mix(c,c0*vec3(1.35,1.05,.9)*pu,lv);}float sp=step(.997,fract(sin(dot(floor(w.xz*16.),vec2(12.9898,78.233)))*43758.55));c+=sp*.4*uSpark*smoothstep(.4,.7,c.b)*(1.-smoothstep(8.,30.,d));
  o=vec4(mix(c,uFog,smoothstep(uFogR.x,uFogR.y,d)),1.);}`);
 const FOG=[.030,.070,.11],FOGR=[30,140],MOON=V3.nrm([.35,.7,-.6]);
 const pose=(x,y,z,yaw,p,s)=>{const c=Math.cos(yaw),n=Math.sin(yaw),cp=Math.cos(p),sp=Math.sin(p);return new Float32Array([c*s,0,-n*s,0,sp*n*s,cp*s,sp*c*s,0,cp*n*s,-sp*s,cp*c*s,0,x,y,z,1])};
 const R={};
 function terrain(F){const st=2,n=F.N/st,M=F.M,v=new Float32Array((n+1)*(n+1)*6),h=(a,b)=>F.hg[clamp(b,0,F.N)*M+clamp(a,0,F.N)];let k=0;
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const I=i*st,J=j*st,N3=V3.nrm([h(I-1,J)-h(I+1,J),2*F.SC*2/F.N,h(I,J-1)-h(I,J+1)]);v.set([(I/F.N*2-1)*F.SC,h(I,J),(J/F.N*2-1)*F.SC,...N3],k);k+=6}
  const idx=new Uint32Array(n*n*6);k=0;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;idx.set([a,c,b,b,c,d],k);k+=6}
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12);gl.disableVertexAttribArray(2);gl.disableVertexAttribArray(3);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);gl.bindVertexArray(null);
  return{draw(){gl.bindVertexArray(vao);gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_INT,0)}}}
 function prep(F){if(R.F===F)return;R.F=F;R.env=envOf(F.TR);R.terr=terrain(F);R.map=G.tex(F.TR.tex,{mip:true});R.props={};for(const k in F.parts)if(F.parts[k].length)R.props[k]=G.mesh(F.parts[k]);
  const sy=-.9;R.sea=G.mesh((o=>{Build.quad(o,[-400,sy,-45],[400,sy,-45],[400,sy,-420],[-400,sy,-420]);return o})([]));
  R.pylon=G.mesh((o=>{Build.plaque(o,0,.2,0,2.6,.4,2.6,.08);Build.plaque(o,0,1.6,0,.7,3,.7,.06);Build.plaque(o,0,3.2,0,1.5,.3,1.5,.06);for(const a of[-1,1])Build.plaque(o,a*.9,1.2,0,.18,2.2,.18,.03);return o})([]))}
 const TI=[.30,.42,.62],FED=[.80,.34,.28],PACT=[.50,.20,.17],BC=[.24,.31,.46],TINT={fed:FED,pact:PACT,bc:BC};
 function look(a){const of=a.kind===1;if(RACE_OF[a.model]&&generic(a.model))return{tint:sc(a.side,[.9,.96,1.1],[1.12,.9,.86],[1.12,1.06,.78]),env:.5,em:0};if(a.model!=='trooper')return a.model==='wanderer'?{tint:[.66,.72,.82],env:.4}:{up:[.02,.05,.07]};const t=TINT[a.army]||TI;return{tint:of?t.map((v,i)=>v*1.3+(i<2?.06:0)):t,em:of?.8:0,env:of?1.4:1}}

 /* ---------- ships a cutscene can fly (C.fx gives ships: kind k, place x y z, heading ry, pitch rp, roll rr, scale s, engines eng 0..1).
    Each kind is built once from the props' parts, forward +z; its parts are drawn in their own colours and its engines glow ---------- */
 const tubeZ=(o,x,y,z0,z1,r0,r1,n=8)=>{for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,q=(t,r,z)=>[x+Math.sin(t)*r,y+Math.cos(t)*r,z];Build.quad(o,q(a,r0,z0),q(b,r0,z0),q(b,r1,z1),q(a,r1,z1))}};
 const SHIP={
  /* a Chompy cruiser: a long violet hull with a ridge down its back, two engine pods on pylons, cyan ports */
  chompy:{col:{hull:[.46,.30,.68],trim:[.80,.62,1.0],dark:[.12,.08,.18]},lit:[.45,.95,1.45],eng:[.45,.9,1.5],
   make(P){const{hull,trim,dark,lit}=P,b=(o,x,y,z,w,h,d,c=.3)=>Build.plaque(o,x,y,z,w,h,d,c);
    b(hull,0,0,0,7,4.4,26,.8);b(hull,0,-.3,15.5,5.2,3.2,6,.8);b(hull,0,-.5,19.6,3,2,3,.6);b(trim,0,2.7,-1,2.4,1.4,17,.4);b(dark,0,-2.5,0,5,.8,22,.3);
    for(const q of[-1,1]){b(hull,q*6,-.6,-4,3.2,3.2,15,.6);b(trim,q*4,-.4,-3,1.6,1,7,.2);b(trim,q*8.4,-.6,-8,2.6,.5,6,.15);tubeZ(dark,q*6,-.6,-11.5,-13,1.5,1.2);
     for(let i=0;i<6;i++)b(lit,q*3.53,.6,-8+i*3.2,.08,.5,1.4,.02);b(lit,q*7.63,-.4,-4,.08,.4,8,.02)}
    b(lit,0,1.2,18.6,1.8,.5,.08,.02)},
   engines:[[-6,-.6,-13.2,1.5],[6,-.6,-13.2,1.5],[0,0,-13.1,1]]},
  /* a Grek blade-ship: a pearl-white spine with swept blades either side, a gold bridge, red light along the blades */
  grek:{col:{hull:[1.05,1.02,.98],trim:[1.15,.9,.45],dark:[.18,.16,.17]},lit:[1.55,.22,.14],eng:[1.5,.35,.2],
   make(P){const{hull,trim,dark,lit}=P,b=(o,x,y,z,w,h,d,c=.3)=>Build.plaque(o,x,y,z,w,h,d,c);
    b(hull,0,0,0,3.4,3,36,.5);b(hull,0,-.2,19.5,2,2,4,.4);b(trim,0,2.4,-6,4.2,2.2,9,.4);b(dark,0,-1.7,-2,2.6,.6,26,.2);
    for(const q of[-1,1]){b(hull,q*7.5,0,-3,12,1.3,13,.35);b(hull,q*12.6,0,6.5,4.2,1.2,16,.35);b(hull,q*13.6,0,16,2.2,.9,5,.25);b(trim,q*4.2,.75,-3,2.2,.5,10,.12);b(dark,q*7.5,-.75,-3,10,.3,11,.1);
     b(lit,q*7.5,.68,-8.6,10.5,.08,.4,.02);b(lit,q*12.6,.63,6.5,.4,.08,14,.02);tubeZ(dark,q*3.6,0,-14,-16.5,1.4,1.1);b(hull,q*2.6,0,-10,2.6,1.6,8,.3)}
    b(lit,0,2.4,-1.43,3,.5,.08,.02)},
   engines:[[-3.6,0,-16.7,1.4],[3.6,0,-16.7,1.4]]},
  /* a human escort fighter of the Federation: grey, red-striped, one seat, two engines */
  human:{col:{hull:[.58,.61,.68],trim:[.9,.2,.16],dark:[.14,.15,.18]},lit:[1.4,.9,.45],eng:[1.4,.85,.45],
   make(P){const{hull,trim,dark,lit}=P,b=(o,x,y,z,w,h,d,c=.12)=>Build.plaque(o,x,y,z,w,h,d,c);
    b(hull,0,0,0,1.6,1.2,8);b(hull,0,-.1,4.6,1,.8,2);b(dark,0,.72,1.6,.9,.45,2.2,.15);b(hull,0,-.1,-1,9,.22,2.6,.06);b(hull,0,1,-3.4,.22,1.7,1.7,.05);
    for(const q of[-1,1]){b(trim,q*4.2,0,-1,.6,.26,2.7,.04);tubeZ(dark,q*.55,0,-4,-4.7,.45,.38)}b(trim,0,.62,-.6,1.62,.06,3,.02);b(lit,0,.2,5.62,.5,.2,.06,.02)},
   engines:[[-.55,0,-4.8,.45],[.55,0,-4.8,.45]]}};
 const shipMesh=k=>{const S=SHIP[k];if(!S.m){const P={hull:[],trim:[],dark:[],lit:[]};S.make(P);S.m={};for(const n in P)if(P[n].length)S.m[n]=G.mesh(P[n])}return S.m};
 /* heading ry (as the actors' yaw: 0 is +z), pitch rp (nose up), roll rr (right wing down), scale k */
 const shipMat=(x,y,z,ry=0,rp=0,rr=0,k=1)=>{const cy=Math.cos(ry),sy=Math.sin(ry),cp=Math.cos(rp),sp=Math.sin(rp),cr=Math.cos(rr),sr=Math.sin(rr);
  const X=[cy*cr+sy*sp*sr,-cp*sr,-sy*cr+cy*sp*sr],Y=[cy*sr-sy*sp*cr,cp*cr,-sy*sr-cy*sp*cr],Z=[sy*cp,sp,cy*cp];
  return new Float32Array([X[0]*k,X[1]*k,X[2]*k,0,Y[0]*k,Y[1]*k,Y[2]*k,0,Z[0]*k,Z[1]*k,Z[2]*k,0,x,y,z,1])};
 function drawShips(list,t,push,E){
  for(const f of list){const S=SHIP[f.k];if(!S)continue;const m=shipMesh(f.k),M=shipMat(f.x,f.y,f.z,f.ry,f.rp,f.rr,f.s||1);
   for(const n of['hull','trim','dark']){if(!m[n])continue;P.set({uM:M,uTex:n==='dark'?T.iron:T.steel,uTint:S.col[n],uEnv:n==='trim'?.5:n==='hull'?.35:.2,uGlow:NO});m[n].draw()}
   if(m.lit){P.set({uM:M,uTex:T.white,uTint:NO,uGlow:S.lit,uEnv:0});m.lit.draw()}}
  P.set({uGlow:NO,uTint:[1,1,1],uM:M4.trs(0,0,0)});
  /* engines and running lights, as glows: the flame and a soft halo, a short trail behind */
  for(const f of list){const S=SHIP[f.k];if(!S)continue;const M=shipMat(f.x,f.y,f.z,f.ry,f.rp,f.rr,f.s||1),k=f.s||1,e=f.eng==null?1:f.eng,fl=.88+.12*Math.sin(t*31+f.x);
   const at=v=>[M[0]*v[0]+M[4]*v[1]+M[8]*v[2]+M[12],M[1]*v[0]+M[5]*v[1]+M[9]*v[2]+M[13],M[2]*v[0]+M[6]*v[1]+M[10]*v[2]+M[14]];
   for(const[ex,ey,ez,er]of S.engines){const p=at([ex,ey,ez]);push(...p,er*k*2.2*fl*e,...S.eng,.95);push(...p,er*k*6*e,...S.eng,.28);
    for(let i=1;i<5;i++){const q=at([ex,ey,ez-i*er*1.6]);push(...q,er*k*(2-i*.35)*e,...S.eng,(.5-i*.1)*e)}}}
  H.flush(T.glow,true);P.use()}
 function draw(t,st){try{draw1(t,st)}catch(e){console.error('battle draw',e);gl.disable(gl.SCISSOR_TEST);gl.disable(gl.BLEND);gl.depthMask(true);gl.viewport(0,0,K.W(),448)}}
 function draw1(t,st){const s=st.stage,F=s.F,c=s.cam;prep(F);H.begin(c.e,c.l,c.f);const VP=H.VP(),q=H.q,push=H.push;
  const yaw=Math.atan2(c.l[0]-c.e[0],c.e[2]-c.l[2]),far=M4.pt(VP,[c.e[0]+Math.sin(yaw)*400,c.e[1],c.e[2]-Math.cos(yaw)*400]),hz=far[1]/far[3]*.5+.5;
  const E=R.env;gl.disable(gl.DEPTH_TEST);H.Psky.use().set({uN:T.noise,uT:t,uHz:hz,uAsp:K.W()/480,uYaw:yaw*1.7,uRoom:E.room,uC0:E.sky0,uC1:E.sky1,uSt:E.stars,uHaze:E.haze,uBody:E.body,uBodyC:E.bodyC,uGround:E.groundSky});G.quad();gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  if(E.sea){H.Psea.use().set({uVP:VP,uN:T.noise,uT:t});R.sea.draw()}
  /* the twelve lamps nearest the camera light the snow */
  const L=F.lamps.map(p=>[p,Math.hypot(p[0]-c.e[0],p[2]-c.e[2])]).sort((a,b)=>a[1]-b[1]).slice(0,12),LL=new Float32Array(36);L.forEach(([p],i)=>LL.set(p,i*3));
  Pt.use().set({uVP:VP,uMap:R.map,uN:T.noise,uFog:E.fog,uMoon:E.moonN,uLc:E.lc,uSpark:E.spark,uLava:E.lava||0,uT:t,uL:LL,uNL:L.length,uSC:F.SC,uFogR:E.fogR});R.terr.draw();
  const LD=[...E.moonN,...V3.nrm([-.5,.4,.7]),...V3.nrm([.2,-.2,1])],I=M4.trs(0,0,0);
  P.use().set({...H.base({t,sun:E.moonN,LD,LC:E.LC,amb:E.amb,fog:E.fog,fogR:E.fogR}),uM:I});
  const pr=R.props,ENV_E={fed:.15,ti:.25,snow:0,iron:.25,stone:.05,gold:.45,dark:.3,rock:0,ice:.6};for(const k of['fed','ti','snow','iron','stone','gold','dark','rock','ice'])if(pr[k]){P.set({uTex:T[E.tex[k]]||T.noise,uTint:E.tints[k],uEnv:ENV_E[k]});pr[k].draw()}
  if(pr.lit){P.set({uTex:T.white,uTint:NO,uGlow:[1.5,1.15,.62]});pr.lit.draw();P.set({uGlow:NO})}
  /* the pier and the ferry from the cutscene, set into the field */
  if(F.pier){const pi=H.pier(),PM=M4.trs(F.pier.at[0],F.pier.y,F.pier.at[1],0,1);P.set({uM:PM,uTex:T.deck,uTint:[.62,.70,.84],uEnv:.1});pi.deck.draw();P.set({uTex:T.iron,uTint:[.55,.62,.72],uEnv:.25});pi.steel.draw();
   P.set({uTint:[.70,.78,.92],uEnv:.2});pi.ferry.draw();P.set({uTint:[.95,.26,.20],uEnv:.12});pi.hull.draw();P.set({uTint:[.30,.33,.40]});pi.door.draw();P.set({uM:M4.trs(F.pier.at[0],-.6,F.pier.at[1]-40,0,1.6),uTex:T.white,uTint:[.30,.42,.55]});pi.ice.draw();
   P.set({uM:PM,uTex:T.white,uTint:NO,uGlow:[1.5,1.15,.62],uEnv:0});pi.lit.draw();P.set({uGlow:NO,uTint:[1,1,1]})}
  for(const b of s.beacons){P.set({uM:M4.trs(b.x,b.y-.1,b.z,0,1),uTex:T.iron,uTint:[.7,.76,.88],uEnv:.3});R.pylon.draw()}
  if(s.ships&&s.ships.length)drawShips(s.ships,t,push,E);
  /* round shadows first, as the console did */
  const flat=(x,y,z,r,cr,cg,cb,a)=>{const v=(i,j,u,w)=>q.push(x+i*r,y,z+j*r,u,w,cr,cg,cb,a);v(-1,-1,0,1);v(1,-1,1,1);v(1,1,1,0);v(-1,-1,0,1);v(1,1,1,0);v(-1,1,0,0)};
  const ring=(x,y,z,r0,r1,col,a,n=32)=>{for(let i=0;i<n;i++){const A=i/n*6.2832,B=(i+1)/n*6.2832,p=(a2,r)=>[x+Math.sin(a2)*r,y,z+Math.cos(a2)*r],P0=p(A,r0),P1=p(B,r0),P2=p(B,r1),P3=p(A,r1);for(const[v,k]of[[P0,0],[P1,0],[P2,1],[P0,0],[P2,1],[P3,1]])q.push(...v,.5,.5,...col,a*k)}};
  const ex=c.e[0],ez=c.e[2],fx=c.l[0]-ex,fz=c.l[2]-ez,fl=Math.hypot(fx,fz)||1,seen=a=>{const dx=a.x-ex,dz=a.z-ez,d=Math.hypot(dx,dz);return d<145&&(d<6||(dx*fx+dz*fz)/(d*fl)>.35)};
  const vis=s.actors.filter(a=>seen(a)&&!(a.dead>1.3&&((t*14)|0)%2));
  for(const a of vis)flat(a.x,a.gy+.07,a.z,a.kind?.75:.6,0,0,0,a.dead?.3:.55);H.flush(T.glow,false);
  /* everyone */
  /* the body's place and bones this frame, worked out once (a cutscene's extras ask for them too: js/choreo.js) */
  const prepA=a=>{if(a.bmT===t&&a.M)return;const rg=K.rig(a.model);a.M=pose(a.x,a.y,a.z,a.ry,a.rp,CAST[a.model]?CAST[a.model].d.height*(a.kind===1&&a.model==='trooper'?1.06:1):1.8);
   if(rg){a.bm=Rig.mats(rg,actorPose(a,t,s),a.bm);if(s.ch&&a.ch)choreoBones(a,s.ch,t,a.M)}a.bmT=t};
  const body=(a,o)=>{prepA(a);const M=a.M;if(a.bm){o.bones=a.bm;if((SWORD[a.model]||(a.ch&&a.ch.blade))&&!a.dead&&a.bm.handR)a.blade=hilt(M,a.bm)}if(a.outfit)o.outfit=a.outfit;H.actor(a.model,M,o)};
  /* the energy sword sits in the right fist, angled forward out of the grip */
  const hilt=(M,bm)=>{const h=bm.hand[1],l=bm.hand[0],g=bm.handR,d0=[g[6]-g[3]*.35,g[7]-g[4]*.35,g[8]-g[5]*.35],X=v=>[M[0]*v[0]+M[4]*v[1]+M[8]*v[2],M[1]*v[0]+M[5]*v[1]+M[9]*v[2],M[2]*v[0]+M[6]*v[1]+M[10]*v[2]],b=X(h),d=V3.nrm(X(d0)),c=X(l);return{p:[b[0]+M[12],b[1]+M[13],b[2]+M[14]],d,l:[c[0]+M[12],c[1]+M[13],c[2]+M[14]]}};
  P.use();for(const a of vis){const o=look(a);if((a.wrath||a.aura)&&!a.dead){const k=.9+.4*Math.sin(t*5);o.glow=[k,.08,.04]}if(a.flash>0)o.glow=[a.flash*1.2,a.flash*1.1,a.flash];if(a.frz>0){o.tint=[.55,.8,1.25];o.glow=[.15,.35,.6];o.env=2}body(a,o)}
  /* a moving cutscene's heads, crown and blood */
  if(s.ch)try{choreoDraw({ch:s.ch,t,H,push,flat,F,T,CAST,rig:K.rig,prep:prepA,ground:(X,Z)=>F.ground(X,Z),actor:(id,M,o)=>{P.use();H.actor(id,M,o)}})}catch(e){console.error('choreo',e)}
  /* afterimages */
  const gh=s.fx.filter(f=>f.kind==='ghost');if(gh.length){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.depthMask(false);for(const f of gh){const k=1-f.t/f.life;body(f.a,{tint:f.col.map(v=>v*.5),glow:f.col.map(v=>v*.6*k),alpha:.55*k,em:0})}gl.depthMask(true);gl.disable(gl.BLEND)}
  /* light: lamps, mast beacons, beacons, items, glows under officers */
  for(const p of F.lamps){push(p[0],p[1],p[2],2.2,1,.74,.4,.35);push(p[0],p[1],p[2],.6,1,.92,.75,.85)}
  for(const p of F.masts)push(p[0],p[1],p[2],.5,1,.15,.1,.5+.5*Math.sin(t*3+p[0]));
  for(const b of s.beacons){const k=sc(b.own,[.25,.6,1.2],[1.2,.22,.18],[1.2,1.0,.2]),y=b.y+4.2+Math.sin(t*2+b.x)*.15;push(b.x,y,b.z,1.3,...k,.9);push(b.x,y,b.z,3.6,...k,.25);push(b.x,b.y+2,b.z,.7,...k,.35,0,3)}
  for(const it of s.items)push(it.x,it.y+.7+Math.sin(t*4+it.x)*.12,it.z,.55,.4,1,.5,.9);
  for(const a of vis)if(a.kind===1&&!a.dead)flat(a.x,a.gy+.09,a.z,1.4,...sc(a.side,[.2,.5,1.1],[1.1,.25,.2],[1.1,.9,.15]),.35);
  for(const a of vis)if((a.wrath||a.aura)&&!a.dead){const k=.75+.25*Math.sin(t*5);flat(a.x,a.gy+.1,a.z,3.6*k,1.4,.12,.06,.6);push(a.x,a.gy+1.1,a.z,2.8,1.3,.1,.05,.34*k);push(a.x,a.gy+2.5,a.z,1.5*k,1.5,.16,.06,.6);push(a.x,a.gy+3.3,a.z,.7,1.6,.3,.12,.8*k);
   for(let i=0;i<10;i++){const ph=(t*.7+i*.1)%1,an=i*2.4+t*1.3,r=.55+.25*Math.sin(i*1.7);push(a.x+Math.sin(an)*r,a.gy+ph*2.6,a.z+Math.cos(an)*r,.32*(1-ph)+.1,1.5,.2,.08,.9*(1-ph))}}
  for(const b of s.bolts){const k=b.col||sc(b.side,[.4,.7,1.2],[1.2,.35,.2],[1.2,1.0,.3]),z0=b.big?2.4:1;for(let i=0;i<4;i++)push(b.x-b.vx*.012*i,b.y,b.z-b.vz*.012*i,(.28-i*.05)*z0,...k,.9)}
  for(const f of s.fx)if(f.kind==='meteor'){const k=f.t/f.life,h=12*(1-k);for(let i=0;i<6;i++)push(f.x+h*.25+i*.18,f.y+h+i*.7,f.z,.5-i*.06,...f.col,.9-i*.12);push(f.x,f.y+.1,f.z,1.2*k,...f.col,.5*k)}
  for(const a of vis)if(a.frz>0&&!a.dead)push(a.x,a.y+1,a.z,1.1,.5,.8,1.2,.35);
  if(s.latent>0){const c=s.p.style.col;push(s.p.x,s.p.y+1.1,s.p.z,2.6,...c,.35+.1*Math.sin(t*20))}
  for(const a of vis){const S=s.ch&&a.ch&&a.ch.blade?choreoBlade(a):SWORD[a.model];if(s.ch&&a.ch&&a.ch.drop){const d=choreoDropped(a,s.ch.ct,F.ground);if(d){a.blade=d}}if(!S||a.dead||(s.scene&&!S.heart&&!(s.ch&&a.ch&&a.ch.blade)))continue;const fl=.9+.1*Math.sin(t*37+a.x);
   if(S.heart){const y=a.y+1.3+.05*Math.sin(t*2),f=.16,x0=a.x+Math.sin(a.ry)*f,z0=a.z+Math.cos(a.ry)*f,beat=.75+.25*Math.max(0,Math.sin(t*7));push(x0,y,z0,.42*beat,...S.col,.6);push(x0,y,z0,.12,1.3,.8,.6,.9);continue}
   if(!a.blade)continue;const{p:b,d,l}=a.blade;
   if(S.shield){const n=V3.nrm([Math.sin(a.ry),0,Math.cos(a.ry)]),c=[l[0]+n[0]*.22,l[1]+.1,l[2]+n[2]*.22];push(...c,.75,...S.col,.22*fl);push(...c,.45,...S.col,.3);for(let i=0;i<8;i++){const q=i/8*6.2832,rx=Math.cos(q)*.42,ry=Math.sin(q)*.5;push(c[0]+n[2]*rx,c[1]+ry,c[2]-n[0]*rx,.09,...S.col,.8)}continue}
   for(let i=0;i<=12;i++){const k=.07+S.len*i/12,x0=b[0]+d[0]*k,y0=b[1]+d[1]*k,z0=b[2]+d[2]*k,tip=i>9?(12-i)/3:1;push(x0,y0,z0,.2*tip*fl*S.w,...S.col,.7);push(x0,y0,z0,.075*tip*Math.max(.5,S.w),1,1,1,.95)}
   push(b[0],b[1],b[2],.12*S.w,...S.col,.6)}
  H.flush(T.glow,true);
  /* the player's blade: a ribbon of light along the last moments of the swing */
  const p=s.p,tr=p.trail;if(tr.length>1){const col=p.style.col;for(let i=0;i<tr.length-1;i++){const A=tr[i],B=tr[i+1],ka=1-(s.t-A.t)/.18,kb=1-(s.t-B.t)/.18;if(kb<=0)continue;
    const pt=(S,r,h)=>[S.x+Math.sin(S.a)*r,S.y+h,S.z+Math.cos(S.a)*r];const a0=pt(A,.5,1.0),a1=pt(A,A.r,1.25),b0=pt(B,.5,1.0),b1=pt(B,B.r,1.25);
    for(const[v,k]of[[a0,0],[b0,0],[b1,kb],[a0,0],[b1,kb],[a1,Math.max(ka,0)]])q.push(...v,.5,.5,...col,k*.85)}}
  for(const f of s.fx){const k=1-f.t/f.life;if(f.kind==='ring')ring(f.x,f.y+.12,f.z,f.r*(1-k)*.9,f.r*(1-k)+.35,f.col,k*.45,40)}
  for(const b of s.beacons)if(b.cap>0)ring(b.x,b.y+.1,b.z,5,5.4+b.cap*.6,[1,.9,.4],.9);
  if(s.latent>0)ring(p.x,p.gy+.15,p.z,3.6,4.2,p.style.col.map(v=>v*.8),.35);
  /* ice: little spikes standing out of the snow */
  for(const f of s.fx)if(f.kind==='shard'){const k=1-f.t/f.life,h=f.s*1.6*Math.min(1,f.t*8)*(k>.25?1:k*4),w=f.s*.22;for(let i=0;i<3;i++){const a0=i*2.094+f.x,a1=a0+2.094,P0=[f.x+Math.sin(a0)*w,f.y,f.z+Math.cos(a0)*w],P1=[f.x+Math.sin(a1)*w,f.y,f.z+Math.cos(a1)*w],T=[f.x,f.y+h,f.z];for(const[v,kk]of[[P0,.5],[P1,.5],[T,1]])q.push(...v,.5,.5,.55,.85,1.25,kk*.75)}}
  H.flush(T.white,true);
  for(const f of s.fx){const k=1-f.t/f.life;if(f.kind==='spark'){push(f.x,f.y,f.z,f.s*(1.2-k*.4),...f.col,k);push(f.x,f.y,f.z,f.s*.35,1,1,1,k)}if(f.kind==='glow')push(f.x,f.y,f.z,f.s,...f.col,k*.6)}
  H.flush(T.glow,true);
  /* DW3's yellow stars over anyone struck */
  for(const f of s.fx)if(f.kind==='stars'){const k=1-f.t/f.life;for(let i=0;i<3;i++){const a=f.t*7+i*2.094;push(f.x+Math.sin(a)*.32,f.y+.1*Math.sin(a*2),f.z+Math.cos(a)*.32,.26,1,.85,.25,k)}}
  for(const f of s.fx)if(f.kind==='flash'){const k=1-f.t/f.life;push(f.x,f.y,f.z,f.s*(1.6-k*.6),...f.col,k)}
  H.flush(T.star,true);
  for(const f of s.fx)if(f.kind==='puff'){const k=1-f.t/f.life;push(f.x,f.y+f.t*.6,f.z,f.s*(1.4-k*.6),.8,.86,.95,k*.35)}H.flush(T.smoke,false);
  /* snow on the wind */
  const V=H.V(),right=H.right(),up=H.up(),wind=s.wind||1.1,PC=R.env.part;if(PC)for(const m of H.snow){const w=9,ph=t*m.v*wind,f=k=>((k%1)+1)%1,dx=(f(m.x+ph*.42)-.5)*w,dy=(f(m.y-ph*.16)-.5)*6,dz=-1.2-m.z*11,gx=-V[2],gy=-V[6],gz=-V[10];
   push(c.e[0]+right[0]*dx+up[0]*dy-gx*dz,c.e[1]+right[1]*dx+up[1]*dy-gy*dz,c.e[2]+right[2]*dx+up[2]*dy-gz*dz,m.s*(2.4+wind),PC[0],PC[1],PC[2],PC[3],-.36,m.s)}H.flush(T.glow,false);
  /* portraits for the HUD frames, straight into the picture */
  gl.enable(gl.DEPTH_TEST);for(const pt of s.ports||[]){const[x,y,w,h]=pt.r,u=pt.a,A=CAST[u.model];if(!A||w<4)continue;gl.enable(gl.SCISSOR_TEST);gl.scissor(x,448-y-h,w,h);gl.viewport(x,448-y-h,w,h);const b=u.side==='b';
   gl.clearColor(...sc(u.side,[.03,.08,.20],[.20,.035,.05],[.18,.15,.03]),1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   const hy=u.model==='wanderer'?.82:.915,dd=u.model==='wanderer'?1.0:.62,v=M4.look([Math.sin(t*.5)*.08,hy+.01,dd],[0,hy-.03,0]),vp=M4.mul(M4.persp(28*Math.PI/180,w/h,.05,9),v),L2=[...V3.nrm([-.5,.5,.8]),...V3.nrm([.8,.3,-.4]),...V3.nrm([.2,-.4,.8])];
   P.use().set({...H.base({t,LD:L2,LC:[1.05,1.0,.95,...(b?[.2,.6,1.2]:[1.2,.3,.2]),.14,.16,.22],amb:[.30,.31,.35]}),uVP:vp,uV:v});const o=look(u);if(u.model==='trooper')o.tint=o.tint.map(q=>q*1.5);o.em=0;if(u.outfit)o.outfit=u.outfit;H.actor(u.model,M4.trs(0,0,0,-.1,1),o);
   gl.disable(gl.SCISSOR_TEST);gl.viewport(0,0,K.W(),448)}}
 /* a title card or cutscene staged on the battlefield itself: who stands where comes from the battle (scene: id, x, z, facing),
    and positions and cameras are measured from its anchor, on the ground there */
 function scene(t,st){const s0=st.stage,F=makeField(s0.set);if(!F)return;const an=F.TR.anchor||[0,0],gy=F.ground(an[0],an[1]),C=s0.cast||[],key=C.map(c=>c.join()).join('|')+s0.set;
  if(R.sk!==key){R.sk=key;R.cast=C.map(([id,x,z,r,o={}],n)=>{const X=an[0]+x,Z=an[1]+z,y=F.ground(X,Z),tr=id==='trooper';
   return{model:id,ch:o,outfit:o.outfit,x:X,z:Z,y,gy:y,yaw:r,ry:r,rp:0,kind:tr?0:1,side:o.side||'b',army:o.army||(tr?'ti':'fed'),men:!!o.men,walk:Math.random()*9,mv:0,dead:0,flash:0,frz:0,air:0,down:0,hurt:0,atk:0,aim:0,act:null,style:STYLE[STYLE_OF[id]||'trooper'],
    o,bx:X,bz:Z,r0:r,ph:(n*1.37)%3}})}
  /* a cutscene that moves (C.fx is set): s0.ct is the time into it. o.run [dx,dz,t0,t1] runs that far between those times;
     o.swing [t0,t1,period] strikes again and again; o.fall [t,dx,dz] is thrown through the air and lies where it lands */
  const ct=s0.ct||0;
  if(C.fx)for(const a of R.cast){const o=a.o;let x=a.bx,z=a.bz,lift=0;a.mv=0;a.atk=0;a.air=0;a.down=0;a.rp=0;a.grief=null;a.yaw=a.ry=a.r0;
   if(o.run){const[dx,dz,t0,t1]=o.run,k=clamp((ct-t0)/(t1-t0));x+=dx*k;z+=dz*k;if(ct>t0&&ct<t1){a.mv=Math.hypot(dx,dz)/(t1-t0);a.walk=(ct-t0)*a.mv*1.6+a.ph;a.yaw=a.ry=Math.atan2(dx,dz)}}
   if(o.swing){const[t0,t1,P=.75]=o.swing;if(ct>t0&&ct<t1){const u=(ct-t0+a.ph*.2)/P;a.n=u|0;a.atk=.5*(1-(u%1))}}
   if(o.fall&&ct>=o.fall[0]){const[tf,dx=0,dz=0]=o.fall,k=(ct-tf)/.6;a.atk=0;a.mv=0;if(k<1){a.air=1;a.rp=-1.2*Math.min(1,k*1.6);lift=Math.sin(k*Math.PI)*1.7;x+=dx*k;z+=dz*k}else{a.down=1;a.rp=-1.45;x+=dx;z+=dz}}
   /* o.lie: lying on his back from the start; o.grieve [[t,k,r],...]: kneels and folds over (k 0 to 1) and rocks (r), between those keyframes */
   if(o.lie){a.down=1;a.rp=-1.45}
   if(o.grieve){const G=o.grieve;let i=0;while(i<G.length-1&&ct>=G[i+1][0])i++;const A=G[i],Bk=G[Math.min(i+1,G.length-1)],u=Bk===A?0:clamp((ct-A[0])/Math.max(.01,Bk[0]-A[0]));a.grief={k:lerp(A[1],Bk[1],u),r:lerp(A[2],Bk[2],u)}}
   /* the prequel's way of moving (js/choreo.js): paths, its poses, falls, a raised floor */
   {const q=choreoStep(a,o,ct,an);if(q.x!=null){x=q.x;z=q.z}lift+=q.lift}
   a.x=x;a.z=z;a.gy=F.ground(x,z);a.y=a.gy+lift}
  const c=s0.cam,off=v=>[v[0]+an[0],v[1]+(C.local?F.ground(v[0]+an[0],v[2]+an[1]):gy),v[2]+an[1]],actors=R.cast.filter(a=>(!a.men||s0.men>0)&&!a.hidden);
  /* the cutscene's own fire: C.fx(ct) gives effects and bolts at positions measured from the anchor, heights above the ground there */
  let fx=[],bolts=[],ships=[];if(C.fx){try{const E=C.fx(ct)||{},w=f=>{const X=f.x+an[0],Z=f.z+an[1];return{...f,x:X,z:Z,y:F.ground(X,Z)+(f.y||0)}};fx=(E.fx||[]).map(w);bolts=(E.bolts||[]).map(w);ships=(E.ships||[]).map(f=>({...f,x:f.x+an[0],z:f.z+an[1],y:gy+(f.y||0)}))}catch(e){console.error('scene fx',e)}}
  try{draw1(t,{stage:{scene:1,ch:C.fx?{cast:R.cast,ct,an,C}:null,F,cam:{e:off(c.e),l:off(c.l),f:c.f||32},actors,beacons:[],fx,bolts,ships,items:[],p:{trail:[],style:STYLE.trooper,x:an[0],y:gy,z:an[1],gy},latent:0,ports:[],t,wind:s0.wind}})}
  catch(e){console.error('scene draw',e);gl.disable(gl.SCISSOR_TEST);gl.disable(gl.BLEND);gl.depthMask(true);gl.viewport(0,0,K.W(),448)}}
 return{draw,scene}}

/* ---------- the battle itself ---------- */
function makeBattle(U){
 const{x,text,chrome,wrap,button,tell,touch,calm,S}=U,CAST_OK=m=>!!(S.def&&S.def(m)),W=()=>U.W(),sfx=n=>Sound.fx(n),BLUE='#6db4ff',RED='#ff8070',YEL='#ffd94a',GOLD='#ffd970',tv=document.getElementById('tv');
 /* what each enemy officer says when you meet them; the first line is their title, as DW3 shows it */
 const MEET={
  'Rowan Pike':'So Terra Imperia sends its general. You will not take one more step north.',
  'The Wanderer':'I put one man in the sea tonight. Do not make me do it twice.',
  'Mira Solberg':'You want this bridge, General? Come and take it.',
  'Tomas Vega':'Hold the line! He is only one man!',
  'Ingrid Holm':'Another Imperial who thinks the ice belongs to him.',
  'Abel Frost':'I fix generators. Nobody said anything about fighting him!',
  'Croxian Mascar':'There you are, wanderer. Come here, and this ends quickly.',
  'Silas Brennan':'Stand aside. The survivor belongs to Terra Imperia.',
  'Marcus Vale':'A survivor and a garrison of clerks. This will be short.',
  'Octavia Rook':'The General wants you alive. He did not say unhurt.',
  'Cassia Wren':'No one reaches the ferry without passing me.',
  'Bram Holloway':'Turn back, and I will forget I ever saw you.',
  'Hak Chompjak V':'I ruled through fear once. Do not make me remember how.','Draven':'This is my prince\u2019s armour. You will not live to touch it.','Vishara Erisconos':'I have kept my oaths for a billion years. Today one of them is to stop you.'};
 /* the Codex guests' own words: what their commander says to them, how they open, and what they say as the battle turns.
    Hak and Vishara open with the lines they already had. */
 Object.assign(MEET,typeof XMEET!=='undefined'?XMEET:{});
 const GREET={
  orion:{ti:['Croxian Mascar','Father. I did not ask for you. Stay out of my way, and stay alive.'],fed:['Rowan Pike','Commander Mascar? The man who ended the war? Then this garrison has a chance.']},
  thomas:{ti:['Silas Brennan','Grand Imperarch, on the ice! The Praetorians are yours, sir. General Mascar\u2019s company stands ready.'],fed:['Rowan Pike','Head of Government Hawthorne, on the ice? With respect, sir, the garrison is yours.']},
  malia:{ti:['Croxian Mascar','Malia. I wondered when you would catch up. Take the left; I have the right.'],fed:['Rowan Pike','General de Toro? A Terra Imperia general, on our side of the bridges?']},
  james:{ti:['Croxian Mascar','Pontifex Brown. Hawthorne said you would be waiting on the ice.'],fed:['Rowan Pike','James Brown, the explorer! Good to have a friendly face out here.']},
  nico:{ti:['Croxian Mascar','Lady Luck. Fight well, and I will forget whose company you keep.'],fed:['Rowan Pike','Lady Luck herself! Garrison, we have just got lucky.']},
  darius:{ti:['Croxian Mascar','President Ancin, with Terra Imperia. Have you finally seen sense?'],fed:['Rowan Pike','Mr President, out here with us? Garrison, you heard the man!']},
  josiah:{ti:['Croxian Mascar','Williams. My father took your orders for fifteen years. Today, you take mine.'],fed:['Rowan Pike','Chief Williams, in person? Garrison, look sharp. Federation Command is watching.']}};
 const DLG={
  /* Orion at twenty-one (orionY), and with Talina's gift over his eye (orionE): the Orion repo's words */
  orionY:{open:'Then we finish the job, Tom.',latent:'For London!',ko:['Stay down. The Pact is finished here.','Go home. There is nothing left for you in London.'],low:'Not yet. Ten years of war, and I am not done.',win:'Ten years of war won\u2019t end tonight, Tom. But tonight, London breathes.',lose:'Tom... finish the job...'},
  orionE:{open:'Light the beacon, Tom. We have a war to end.',latent:'For London!',ko:['Stay down.','Go home. That is an order.'],low:'One eye, and it is still enough.',win:'It is done. Now we go home.',lose:'Talina... I am sorry...'},
  thomasY:{open:'Right behind you, Commander. Just like training.',latent:'Watch this, Commander!',ko:['Down you go!','That one was for London.'],low:'I\u2019m down! Commander, keep fighting!',win:'We actually did it.',lose:'Sorry, Commander... I tried...'},
  orion:{open:'Keep your heads down and stay close. Nobody gets left behind.',meet:'I have no quarrel with you. Lower your weapon and walk away.',latent:'For London!',ko:['Stay down. You have done enough.','Go home. That is an order.'],low:'Not yet... I still have a son to talk sense into.',win:'Ten years of war won\u2019t end tonight. But tonight, we can breathe.',lose:'Talina... tell the boy I tried...'},
  thomas:{open:'Rules exist to protect our own. Today, we enforce them.',meet:'Stand aside. I will not ask a second time.',latent:'By order of the Imperarch!',ko:['I bled for this peace. You will not take it.','Order is restored.'],low:'I crawled out of the rubble once. I can do it again.',win:'Then it\u2019s over. It\u2019s actually over.',lose:'This... was not the peace I bled for...'},
  malia:{open:{ti:'Where he goes, I go. Companies, on my mark.',fed:'Thirty minutes to the ferry. We will be done in twenty.'},meet:'You were in my plan. You were never going to surprise me.',latent:'On schedule. Now!',ko:['Exactly as planned.','Next.'],low:'Two paces back. Regroup. Then strike.',win:'Done, and ahead of schedule. Everyone comes home.',lose:'Sound the retreat... that is an order...'},
  james:{open:'Kindness is a very convincing disguise. Shall we take it off?',meet:'Ah, a friendly face. Come here, let me keep you warm.',latent:'Every second under that water... now you feel it!',ko:['Your oath is broken. So are you.','Rest now. The sea is patient.'],low:'I have drowned once already. This is nothing.',win:'The oath is kept. Hawthorne will hear of it.',lose:'The water... it is so cold again...'},
  nico:{open:'I slept through one century. I am not losing this fight too.',meet:'Draw, or walk away. Your call, sweetheart.',latent:'Feeling lucky? I am!',ko:['Bad luck, sweetheart.','Heads I win, tails you lose.'],low:'Luck, don\u2019t you dare run out on me now.',win:'Told you. Never bet against Lady Luck.',lose:'Little Orion... Mummy\u2019s sorry...'},
  darius:{open:'We cleared the rubble once. Nobody makes more of it while I am here.',meet:'You serve the people of this Federation. Act like it.',latent:'Hold the line! For the Federation!',ko:['The law still stands, and so do I.','Lay down your arms. You will be treated fairly.'],low:'I have rebuilt worse than this.',win:'Now we rebuild. Together, this time.',lose:'Build it again... without me...'},
  croxian:{open:'Hawthorne wants this finished cleanly. Companies, with me.',meet:'You are standing between me and my orders. Move, or be moved.',latent:'Nobody stands in the gale!',ko:['Stay down. It is kinder.','One less in my way.'],low:'I was born in a siege. This is nothing new.',win:'It is done. Count the wounded. Every one of them goes home.',lose:'Father... you told me not to join. You were right...'},
  josiah:{open:'Federation Command has the field. Advance on my order.',meet:'I have sent better soldiers than you to die. Stand aside.',latent:'Final order. Fire!',ko:['Dismissed.','Kneel. That is an order.'],low:'So this is what I sent them into.',win:'Report to New London. The order was carried out.',lose:'The war... does not end with me...'},
  hak:{open:'Then let us see who listens.',meet:'Three centuries in the dark taught me to listen. I can hear you hesitate.',latent:'Shakhak, lend me your stars!',ko:['Rest now. You fought well.','Even the proud fall quiet.'],low:'I have fought blind. I can fight wounded.',win:'Let the field fall quiet. It is over.',lose:'The dark again... I know this place...'},
  vishara:{open:'Eris keeps its oaths. Let us begin.',meet:'You are very young to stand against me.',latent:'Winter of Eris, answer me!',ko:['Be still, little one.','An oath is kept.'],low:'I have outlived stars. I will outlive this.',win:'My word is kept. Eris will remember this day.',lose:'An oath... I could not keep...'},
  wanderer:{open:'I do not know where I came from. I know where I am going.',meet:'Everyone wants something from me. Get in line.',latent:'Try and keep up!',ko:['Stay down.','You should have let me pass.'],low:'I have outrun worse than you. I will outrun you too.',win:'Still breathing. Still moving.',lose:'So this... is where the road ends...'},
  khazglar:{open:'Every plate, every vent, every fastening in order. Now we fight.',meet:'I build things that last. You will not.',latent:'Ring out, Olympus!',ko:['Clean work.','Back to the forge with you.'],low:'Dents can be hammered out.',win:'There. A job worth doing, done properly.',lose:'The engine... has stopped...'},
  /* Kizna's words are NOSTRAVECTOR Remastered's: her combat lines, and her lines aboard the Jewel before Carax */
  kizna:{open:'All systems green. Morale excellent. Probability of victory: I\u2019m rounding up!',meet:'Sorry in advance. You picked the wrong side of the wanderer.',latent:'Beep beep! Coming through!',ko:['Sorry. That was quicker than you deserved. I mean that kindly.'],low:'Ow. Sorry, I\u2019m fine. Plating\u2019s dented, not broken.',win:'Area clear. Sorry it came to that. Your odds were never in doubt, by the way. I checked.',lose:'I\u2019ve run the numbers forty times. They don\u2019t change. We lose.'},
  charon:{open:'Charon Station unit online. Engaging.',meet:'You are not on the manifest.',latent:'Grinding protocol engaged!',ko:['Scrapped.','Recycled.'],low:'Hull integrity critical.',win:'Threats cleared. Resuming station duties.',lose:'Power... failing...'},
  nyrexia:{open:'Eris is not Alexia\u2019s to keep. Follow me.',meet:'You stand where my sister\u2019s court should be.',latent:'Hold still. This will only freeze.',ko:['Be still.','Cold enough for you?'],low:'I hid from Alexia once. Never again.',win:'Eris will remember who came back for her.',lose:'Vishara... I am sorry...'},
  alexia:{open:'Eris bows to me now. So will you.',meet:'My sister ruled with oaths. I rule with ice.',latent:'Black winter, take them!',ko:['Kneel in the frost.','Another oath, broken.'],low:'I did not take a throne to lose it.',win:'Eris has one queen. Me.',lose:'Not the cell... not again...'},
  josiah2:{open:'My father gave orders. I carry them out.',meet:'Stand down. I will not ask twice.',latent:'For my father! Fire!',ko:['Down you go.','That one is for New London.'],low:'The Prime Secretary said there would be days like this.',win:'Gather the allies. The next war is coming.',lose:'Father... I tried...'}};
 /* every Orion, young, one-eyed or old, in British or Imperial colours, says Orion Mascar's own combat lines in his own recorded voice */
 DLG.orionY=DLG.orionE=DLG.orion;Object.assign(DLG,typeof XDLG!=='undefined'?XDLG:{});
 /* recorded lines: the words as written above, the file in assets/voice, and how long it runs. A line without a recording is shown only. */
 /* Hawthorne losing his nerve at the sight of Archamus, and Archamus mocking him (HAWTHORNEVSARCHAMUS, ARCHAMUSFINALBOSS).
    In the campaign they come with the Traveller's entrance (B.panic, B.mock); in Free mode they come whenever Hawthorne and
    Archamus are on opposite sides and come within sight of each other, whoever you are playing. The last line names Croxian
    only if he is fighting at Hawthorne's side */
 const ARCH_PANIC={panic:[['No. No, no, no. Archamus. Not him. Anyone but him.','thomas_crox_1',5.80],
   ['I know that armour. I saw it once, a long time ago, and I prayed I would never see it again.','thomas_crox_2',7.47],
   ['They swore he was gone. They swore to me he would never come back to Sol!','thomas_crox_3',5.33],
   ['Seal the bunker! Get my shuttle ready! He has not come for the wanderer. He has come for me!','thomas_crox_4',6.03],
   ['You do not understand what he is. Stop him. Whatever it costs, stop him!','thomas_crox_5o',5.36],
   ['Croxian, you do not understand what he is. Stop him. Whatever it costs, stop him!','thomas_crox_5',6.43]],
  mock:[['Listen to him. The Grand Imperarch of Terra Imperia, calling for his shuttle like a child calling for its mother.','traveller_mock_1',12.04],
   ['You told them you crawled out of the rubble a hero, Thomas. I remember you crawling. I do not remember the hero.','traveller_mock_2',8.28],
   ['All those speeches about protecting your own. And here you are, hiding behind the last of them.','traveller_mock_3',7.24],
   ['Sol is yours, you said. Then come out of your bunker and hold it.','traveller_mock_4',5.15],
   ['Run if you like, Imperarch. I crossed the dark to find you. A shuttle will not take you far enough.','traveller_mock_5',7.81]],sight:30};
 const VOICE=Object.fromEntries([
  ['Sorry in advance. You picked the wrong side of the wanderer.','kizna_1',4.44],['Sorry. That was quicker than you deserved. I mean that kindly.','kizna_2',4.68],
  ['Ow. Sorry, I\u2019m fine. Plating\u2019s dented, not broken.','kizna_3',4.75],['Wanderer! Your vitals are dropping. Get behind me, I\u2019ve got you.','kizna_4',4.52],
  ['Area clear. Sorry it came to that. Your odds were never in doubt, by the way. I checked.','kizna_5',6.77],['All systems green. Morale excellent. Probability of victory: I\u2019m rounding up!','kizna_6',6.35],
  ['The probability of success is\u2026 let\u2019s not talk about the probability.','kizna_7',5.56],['I\u2019ve run the numbers forty times. They don\u2019t change. We lose.','kizna_8',5.25],
  ['Kindness is a very convincing disguise. Shall we take it off?','james_1',5.25],['Ah, a friendly face. Come here, let me keep you warm.','james_2',5.25],
  ['Every second under that water... now you feel it!','james_3',4.75],['Your oath is broken. So are you.','james_4',3.63],['Rest now. The sea is patient.','james_5',3.4],
  ['I have drowned once already. This is nothing.','james_6',4.05],['The oath is kept. Hawthorne will hear of it.','james_7',3.55],['The water... it is so cold again...','james_8',3.97],
  ['Rules exist to protect our own. Today, we enforce them.','thomas_1',5.64],['Stand aside. I will not ask a second time.','thomas_2',4.36],['By order of the Imperarch!','thomas_3',2.51],
  ['I bled for this peace. You will not take it.','thomas_4',4.13],['Order is restored.','thomas_5',2.35],['I crawled out of the rubble once. I can do it again.','thomas_6',4.44],
  ['Then it’s over. It’s actually over.','thomas_7',3.47],['This... was not the peace I bled for...','thomas_8',3.55],
  ['Hawthorne wants this finished cleanly. Companies, with me.','croxian_1',4.52],
  ['You are standing between me and my orders. Move, or be moved.','croxian_2',5.88],
  ['Nobody stands in the gale!','croxian_3',2.69],
  ['Stay down. It is kinder.','croxian_4',2.43],
  ['One less in my way.','croxian_5',2.12],
  ['I was born in a siege. This is nothing new.','croxian_6',4.13],
  ['It is done. Count the wounded. Every one of them goes home.','croxian_7',5.33],
  ['Father... you told me not to join. You were right...','croxian_8',4.75],
  /* Croxian to his father in Parliament Square; also his line whenever he meets Orion on the field */
  ['Father. Go home. This is not your fight, and it never was.','square_11',6.03,'croxian'],
  /* Janira Prime, from Orion's side: his order at the start, and what his son and Malia say when he reaches them (in Free mode too) */
  ['Croxian is mine. Nobody else touches him.','blockade_5',4.28,'orion|orionY|orionE'],
  ['So you chose them, Father. Over Terra Imperia, over Hawthorne, over me. Let me show you what that choice cost.','blockade_6',8.52,'croxian'],
  ['Commander Mascar. You are not in my schedule. I will make room.','blockade_7',4.44,'malia'],
  ['Then follow me. We break Pike before that ferry sails.','croxian_ross_1',4.75],
  ['Find the wanderer. I want them alive.','croxian_ross_2',3.97],
  ['Hold the pier. Nobody reaches that ferry.','croxian_ross_3',3.97],
  ['There you are, wanderer. Come here, and this ends quickly.','croxian_ross_4',5.15],
  ['Father. I did not ask for you. Stay out of my way, and stay alive.','croxian_ross_5',6.77],
  ['Malia. I wondered when you would catch up. Take the left; I have the right.','croxian_ross_6',5.15],
  ['Pontifex Brown. Hawthorne said you would be waiting on the ice.','croxian_ross_7',4.21],
  ['Lady Luck. Fight well, and I will forget whose company you keep.','croxian_ross_8',5.96],
  ['President Ancin, with Terra Imperia. Have you finally seen sense?','croxian_ross_9',5.88],
  ['Williams. My father took your orders for fifteen years. Today, you take mine.','croxian_10',7.71],
  ['Keep your heads down and stay close. Nobody gets left behind.','orion_1',4.75,'orion|orionY|orionE'],
  ['I have no quarrel with you. Lower your weapon and walk away.','orion_2',4.83,'orion|orionY|orionE'],
  ['For London!','orion_3',1.88,'orion|orionY|orionE'],
  ['Stay down. You have done enough.','orion_4',3.16,'orion|orionY|orionE'],
  ['Go home. That is an order.','orion_5',3.24,'orion|orionY|orionE'],
  ['Not yet... I still have a son to talk sense into.','orion_6',4.6,'orion|orionY|orionE'],
  ['Ten years of war won’t end tonight. But tonight, we can breathe.','orion_7',5.72,'orion|orionY|orionE'],
  ['Talina... tell the boy I tried...','orion_8',3.55,'orion|orionY|orionE'],
  /* young Thomas, Orion's apprentice: what he says in the fight, and when he falls back (Hawthorne's Chapter 1 onwards) */
  ['Right behind you, Commander. Just like training.','thomasY_1',3.16,'thomasY'],
  ['Watch this, Commander!','thomasY_2',1.65,'thomasY'],
  ['Down you go!','thomasY_3',1.72,'thomasY'],
  ['That one was for London.','thomasY_4',1.88,'thomasY'],
  ['I’m down! Commander, keep fighting!','thomasY_5',2.93,'thomasY'],
  ['We actually did it.','thomasY_6',2.04,'thomasY'],
  ['Sorry, Commander... I tried...','thomasY_7',3.08,'thomasY'],
  ['Commander, I’m falling back! I’m sorry!','thomasY_8',3.0,'thomasY'],
  ['I’ll do better next time, Commander, I swear it!','thomasY_9',3.63,'thomasY'],
  ['Where he goes, I go. Companies, on my mark.','malia_1',3.55],
  ['Thirty minutes to the ferry. We will be done in twenty.','malia_2',3.71],
  ['You were in my plan. You were never going to surprise me.','malia_3',4.21],
  ['On schedule. Now!','malia_4',1.8],
  ['Exactly as planned.','malia_5',1.65],
  ['Next.','malia_6',0.91],
  ['Two paces back. Regroup. Then strike.','malia_7',3.87],
  ['Done, and ahead of schedule. Everyone comes home.','malia_8',3.16],
  ['Sound the retreat... that is an order...','malia_9',3.63],
  ['Federation Command has the field. Advance on my order.','josiah_1',3.71],
  ['I have sent better soldiers than you to die. Stand aside.','josiah_2',4.13],
  ['Final order. Fire!','josiah_3',2.43],
  ['Dismissed.','josiah_4',1.15],
  ['Kneel. That is an order.','josiah_5',2.85],
  ['So this is what I sent them into.','josiah_6',3.0],
  ['Report to New London. The order was carried out.','josiah_7',3.55],
  ['The war... does not end with me...','josiah_8',2.85],
  ['Then let us see who listens.','hak_1',2.35],
  ['Three centuries in the dark taught me to listen. I can hear you hesitate.','hak_2',5.64],
  ['Shakhak, lend me your stars!','hak_3',3.16],
  ['Rest now. You fought well.','hak_4',3.16],
  ['Even the proud fall quiet.','hak_5',2.43],
  ['I have fought blind. I can fight wounded.','hak_6',3.47],
  ['Let the field fall quiet. It is over.','hak_7',3.79],
  ['The dark again... I know this place...','hak_8',3.71],
  ['I ruled through fear once. Do not make me remember how.','hak_9',4.91],
  ['Eris keeps its oaths. Let us begin.','vishara_1',3.79],
  ['You are very young to stand against me.','vishara_2',3.0],
  ['Winter of Eris, answer me!','vishara_3',2.93],
  ['Be still, little one.','vishara_4',2.43],
  ['An oath is kept.','vishara_5',1.8],
  ['I have outlived stars. I will outlive this.','vishara_6',4.36],
  ['My word is kept. Eris will remember this day.','vishara_7',4.36],
  ['An oath... I could not keep...','vishara_8',3.24],
  ['I have kept my oaths for a billion years. Today one of them is to stop you.','vishara_9',5.96],
  ['I slept through one century. I am not losing this fight too.','nico_1',5.07],
  ['Draw, or walk away. Your call, sweetheart.','nico_2',4.21],
  ['Feeling lucky? I am!','nico_3',2.77],
  ['Bad luck, sweetheart.','nico_4',2.43],
  ['Heads I win, tails you lose.','nico_5',3.4],
  ['Luck, don’t you dare run out on me now.','nico_6',3.47],
  ['Told you. Never bet against Lady Luck.','nico_7',3.08],
  ['Little Orion... Mummy’s sorry...','nico_8',3.4],
  ['We cleared the rubble once. Nobody makes more of it while I am here.','darius_1',4.99],
  ['You serve the people of this Federation. Act like it.','darius_2',4.21],
  ['Hold the line! For the Federation!','darius_3',3.0],
  ['The law still stands, and so do I.','darius_4',3.71],
  ['Lay down your arms. You will be treated fairly.','darius_5',4.05],
  ['I have rebuilt worse than this.','darius_6',3.0],
  ['Now we rebuild. Together, this time.','darius_7',3.87],
  ['Build it again... without me...','darius_8',3.4],
  ['So Terra Imperia sends its general. You will not take one more step north.','pike_1',6.61],
  ['Garrison, to the bridges! Nobody crosses the crevasse tonight.','pike_2',4.75],
  ['Stay close to us! We will open the road to the pier.','pike_3',3.87],
  ['Garrison, hold the bridges! Nobody crosses tonight.','pike_4',4.28],
  ['Get the survivor to the ferry! We will hold them here.','pike_5',3.47],
  ['Commander Mascar? The man who ended the war? Then this garrison has a chance.','pike_6',6.11],
  ['Head of Government Hawthorne, on the ice? With respect, sir, the garrison is yours.','pike_7',6.61],
  ['General de Toro? A Terra Imperia general, on our side of the bridges?','pike_8',5.8],
  ['James Brown, the explorer! Good to have a friendly face out here.','pike_9',4.83],
  ['Lady Luck herself! Garrison, we have just got lucky.','pike_10',5.41],
  ['Mr President, out here with us? Garrison, you heard the man!','pike_11',4.91],
  ['Chief Williams, in person? Garrison, look sharp. Federation Command is watching.','pike_12',6.43],
  ['The ice bridges are the only way north, General. Lead and we follow.','silas_1',5.72],
  ['Grand Imperarch, on the ice! The Praetorians are yours, sir. General Mascar’s company stands ready.','silas_2',7.31],
  ['Stand aside. The survivor belongs to Terra Imperia.','silas_3',4.75],
  ['I do not know where I came from. I know where I am going.','wanderer_1',4.44],
  ['Everyone wants something from me. Get in line.','wanderer_2',3.47],
  ['Try and keep up!','wanderer_3',1.49],
  ['Stay down.','wanderer_4',1.41],
  ['You should have let me pass.','wanderer_5',1.88],
  ['I have outrun worse than you. I will outrun you too.','wanderer_6',4.52],
  ['Still breathing. Still moving.','wanderer_7',2.77],
  ['So this... is where the road ends...','wanderer_8',3.32],
  ['I put one man in the sea tonight. Do not make me do it twice.','wanderer_9',5.25],
  ['The ferry is at the end of that pier. I am getting on it.','wanderer_10',4.44],
  /* Exodus from New London: the opening lines and Hawthorne's line when you meet him */
  ['Close the square! Nobody leaves New London tonight.','thomas_london_1',4.21],
  ['Stay with me. The bridges are our way out.','orion_london_1',3.47],
  ['The transport is across the river. Go.','wanderer_london_1',3.24],
  ['You were in my House, wanderer. You will not leave my city.','thomas_london_2',5.07],
  /* Darius Ancin's Chapter 1: his order at the start and Josiah's answer, and Josiah Williams I's death in Parliament Square (B.event) */
  ['Josiah, with me. We hold the bridges until the wanderer is across.','darius_london_1',4.60],
  ['Fifty years behind a desk, Mr President. Let us see if I still remember how.','josiah_london_1',5.56],
  ['Chief Williams. You sent me to Dover. You sent me everywhere. You never once came yourself.','thomas_london_3',7.71],
  ['I am here now, Thomas. Stand down. That is an order.','josiah_london_2',4.36],
  ['You do not give the orders any more.','thomas_london_4',2.85],
  ['Josiah, get behind me.','darius_london_2',2.04],
  ['No, Mr President. Get to the river. That is an order too.','josiah_london_3',4.28],
  ['Josiah!','darius_london_3',1.23],
  ['Fifty years of orders, and he finally came to the front. Run, Mr President.','thomas_london_5',7.89],
  ['You will answer for this, Thomas. Every one of you will.','darius_london_4',4.21],
  /* The Martian on Mars */
  ['Landing formations, advance. We take the summit on schedule.','malia_mars_1',3.97],
  ['Up here, they will find nothing but my hammer.','khazglar_mars_1',3.40],
  ['They want the summit. They are not having it.','wanderer_mars_1',3.97],
  ['Olympus Mons was in my plan, wanderer. You were not.','malia_mars_2',3.32],
  ['Hold the line. The Federation is still standing, and so am I.','darius_mars_2',4.44],   /* Darius Ancin's Chapter 2 */
  ['Marines, with me. That station is Federation property.','darius_luna_2',4.99],   /* Darius Ancin's Chapter 3 */
  /* Darius Ancin's Chapter 4, Exile from Earth: the orders at the start, and Croxian's and Hawthorne's lines when Darius meets them */
  ['Close the cliff road. The President does not leave Earth.','thomas_exile_3',4.39],
  ['The shuttle is in the inner bailey, sir. Stay behind me.','josiah2_exile_3',3.40],
  ['No, Josiah. Beside you. Go.','darius_exile_4',3.87],
  ['Mr President. The Grand Imperarch wants you alive. He did not say how much of you.','croxian_exile_2',6.56],
  ['There is nowhere left on Earth for you, Darius. I made sure of it.','thomas_exile_4',5.33],
  ['The Federation keeps its friends, Emperor. Marines, over the bridges!','darius_janira_2',4.52],   /* Darius Ancin's Chapter 5 */
  ['The Federation recognises one Matriarch of Eris. Forward!','darius_eris_2',4.13],   /* Darius Ancin's Chapter 6 */
  /* Darius Ancin's Chapter 7, The Recapture of Earth: the orders at the start, Hawthorne when Darius meets him, and his line when he is beaten */
  ['Hold the square. The President does not set foot in my Parliament.','thomas_earth_3',4.91],
  ['Your Parliament? I had the floor last time, sweetheart.','nico_earth_2',4.68],
  ['For the Federation. For Josiah. Take the square!','darius_earth_3',4.21],
  ['Darius. You always did let other people bleed for your speeches.','thomas_earth_4',4.52],
  ['Josiah died in this square for you. How many more will it take?','thomas_earth_5',4.68],
  ['Not here... Get me to Mercury!','thomas_earth_6',4.91],
  /* Darius Ancin's Chapter 8, The Imperarch is Dead: his answer to Hawthorne's speech, and Hawthorne when Darius meets him */
  ['Say what you like, Thomas. Nobody here is listening.','darius_mercury_2',4.08],
  ['Darius. You came yourself. You never come yourself.','thomas_mercury_1',4.60],
  ['Look at me. Look at what I did for your Federation while you smiled at the xenos!','thomas_mercury_2',5.25],
  /* Darius Ancin's Chapter 9, The Siege of Archiostal: the orders at the start, Am-Grek when Darius meets him and when he falls, and Archamus when Darius meets him */
  ['Dock Seven is ours, Mr President. The gardens are open.','josiah2_archiostal_2',4.60],
  ['Federation, with me. Nobody stops until we reach the Spire.','darius_archiostal_3',4.91],
  ['Three treaties I signed with you, President. Three. You did not even wait for the ink on the last one.','grek_archiostal_4',6.84],
  ['Wardens... fall back... to Carax...','grek_archiostal_5',3.71],
  ['President Ancin. I walked a long way to end one tyrant. I did not expect to find another one standing behind him.','traveller_archiostal_1',8.20],
  ['On Mercury, everyone looked at Hawthorne’s body. Everyone but you. You were looking at me.','traveller_archiostal_2',6.69],
  /* Darius Ancin's Chapter 10, Carax: The Grand Jewel: the orders at the start, what each leader says when Darius meets them, and the last words of the wanderer and Lord Zark */
  ['The Bastion is mine. Let them all come.','zark_carax_2',5.96],
  ['Wardens! Take back the Bastion!','grek_carax_4',3.40],
  ['Two armies between us and the Bastion. Good. Federation, with me.','darius_carax_5',6.03],
  ['Mr President. You and I want the same thing. Only one of us is honest about it.','zark_carax_3',6.03],
  ['The Grek knelt to me once before. You will kneel too.','zark_carax_4',4.94],
  ['Darius. Did you think the chain died with me?','hawthorneC_carax_2',4.52],
  ['Another human who wants the heart of the galaxy. Turn back.','draven_carax_1',5.72],
  ['You followed me home, President. I led you here myself, did I not?','grek_carax_5',4.91],
  ['You let the wanderer believe you were a friend. I never did.','traveller_carax_4',4.91],
  ['That black ship over the Nostra flew Federation colours. I saw them burn.','wanderer_carax_3',5.07],
  ['It was you all along, Ancin. Hawthorne tried to tell me. I did not listen.','wanderer_carax_4',5.88],
  ['This is not over, Ancin...','wanderer_carax_5',2.43],
  ['This galaxy... is still... mine...','zark_carax_5',3.79],
  /* Tyrotaronus at Carax in Darius Ancin's Chapter 10 (js/tyrotaronus.js): his two lines to the President, and how he leaves the field */
  ['President Ancin. I held a whole galaxy once. You are not ready to hold even this one.','tyrotaronus_carax_1',7.47],
  ['You look at that black hole and see a door. I see the way home.','tyrotaronus_carax_2',4.86],
  ['Andromeda has waited for me this long. It can wait a little longer.','tyrotaronus_carax_3',5.15],
  /* Pontifex Maximus */
  ['Come in, friend. The doors are open. They will not be for long.','james_ch4_1',5.33],
  ['I put him in the sea once.','wanderer_ch4_1',2.43],
  /* James Brown, when you meet him in his fortress */
  ['YOU! Do you know what drowning feels like, wanderer? The cold locks your throat shut, and the sea pours in anyway. I felt every second of it!','james_boss_1',11.00],
  ['They winched me out of the black water frozen solid, my lungs still full of the sea. They had to thaw me on a steel table before they could even cut.','james_boss_2',9.33],
  ['I woke up while they were sawing my breastbone in half. I watched them crank my ribs apart and lift my dead heart out into a tray.','james_boss_3',7.97],
  ['Then they bolted the reactor to my spine and stitched it into every artery I had left. It burns, wanderer. Every beat, it burns, and it never stops.','james_boss_4',10.27],
  ['And every beat of it says your name. Hawthorne rebuilt me for one thing, and I am going to tear you apart with it!','james_boss_5',7.55],
  /* The Blockade of Janira Prime */
  ['Karribassa, with me! We take back the forecourt.','hak_ch5_1',4.28],
  ['Hold the forecourt. Nobody crosses the canal.','croxian_ch5_1',3.97],
  ['Two generals. One forecourt. Let us go.','wanderer_ch5_1',4.52],
  ['My father chose you over his own son. Let me show him what that choice cost.','croxian_ch5_2',6.43],
  ['You are eleven minutes ahead of my schedule, wanderer. I will make up the time.','malia_ch5_1',4.21],
  /* The Erisian Restoration */
  ['Eris keeps its oaths. Today, I keep mine.','vishara_ch6_1',4.52],
  ['Eris bows to me now. So will you.','alexia_ch6_1',3.97],
  ['For the Matriarch.','wanderer_ch6_1',1.72],
  ['My sister ruled with oaths. I rule with ice.','alexia_ch6_2',4.21],
  ['No Orion, no Croxian. Just us, then.','nico_ch6_1',3.71],
  /* The Imperarch is Dead (7A): Hawthorne as the battle starts */
  ['Do you trust your allies, wanderer? Look at them. Really look.','thomas_ch7_1',4.60],
  ['Your Hak is a butcher. Ask him what he was before he went blind. Ask him how many he put in the ground.','thomas_ch7_2',6.61],
  ['And Ancin. Ancin smiles at you the way a man smiles at a tool he has not finished using.','thomas_ch7_3',6.53],
  ['You think you came here to end a tyrant. You came here because someone pointed you at me.','thomas_ch7_4',5.41],
  ['Go on, then. Kill me. And watch which of them picks up my crown.','thomas_ch7_5',4.44],
  ['SOL IS MINE! MINE! MINE!','thomas_ch7_6',3.47],
  ['You crossed the whole of Sol to find me, wanderer. Was it worth it?','thomas_ch7_7',4.52],
  ['I have walked a long way to stand with you, wanderer. Show me the Imperarch.','traveller_1',6.11],
  /* The Imperarch is Dead (7B). Keyed 'mercuryB|line' so they play only in 7B: Hawthorne's opening line is the same words as thomas_1.
     The files keep the numbers of the 7B recording session (orion_7b_1 to 10), so the speaker's model is given where it is not Orion */
  ['mercuryB|Wanderer! You cut my son down while he knelt. Now it is your turn.','orion_7b_5',6.27],
  ['mercuryB|Rules exist to protect our own. Today, we enforce them.','orion_7b_6',4.60,'thomas'],
  ['mercuryB|Stay clear of Orion. Hawthorne is the one we want.','orion_7b_7',3.79,'wanderer'],
  ['mercuryB|Croxian knelt to you. You will not get the chance to kneel to me.','orion_7b_8',4.75],
  /* The Imperarch is Dead, Croxian's campaign: the Traveller, when he steps out inside Hawthorne's camp (CROXIANARCHAMUS1-5).
     then Hawthorne panicking once he has spoken (HAWTHORNEVSARCHAMUS1-5) */
  ['mercuryC|Four commanders, and you broke every one of them. I came all this way to stand beside the wanderer, and you have left me no one to stand beside.','traveller_crox_1',10.92],
  ['mercuryC|You do not know me, General. Nobody in Sol does. I walked out of the dark beyond your last star, and I have not stopped walking since.','traveller_crox_2',10.61],
  ['mercuryC|The wanderer was going to bring me to the Imperarch. Now I will have to find my own way in.','traveller_crox_3',7.08],
  ['mercuryC|Hawthorne sent you to the ice, to London, to Mars and to Karribassa. And here you are, guarding his door. Does he even know your name?','traveller_crox_4',10.53],
  ['mercuryC|Stand aside, Croxian Mascar, or fall where you stand. Either way, I am going through that door.','traveller_crox_5',7.97],
  ['mercuryC|No. No, no, no. Archamus. Not him. Anyone but him.','thomas_crox_1',5.80],
  ['mercuryC|I know that armour. I saw it once, a long time ago, and I prayed I would never see it again.','thomas_crox_2',7.47],
  ['mercuryC|They swore he was gone. They swore to me he would never come back to Sol!','thomas_crox_3',5.33],
  ['mercuryC|Seal the bunker! Get my shuttle ready! He has not come for the wanderer. He has come for me!','thomas_crox_4',6.03],
  ['mercuryC|Croxian, you do not understand what he is. Stop him. Whatever it costs, stop him!','thomas_crox_5',6.43],
  /* then Archamus mocking the Imperarch (ARCHAMUSFINALBOSS1-5) */
  ['mercuryC|Listen to him. The Grand Imperarch of Terra Imperia, calling for his shuttle like a child calling for its mother.','traveller_mock_1',12.04],
  ['mercuryC|You told them you crawled out of the rubble a hero, Thomas. I remember you crawling. I do not remember the hero.','traveller_mock_2',8.28],
  ['mercuryC|All those speeches about protecting your own. And here you are, hiding behind the last of them.','traveller_mock_3',7.24],
  ['mercuryC|Sol is yours, you said. Then come out of your bunker and hold it.','traveller_mock_4',5.15],
  ['mercuryC|Run if you like, Imperarch. I crossed the dark to find you. A shuttle will not take you far enough.','traveller_mock_5',7.81],
  /* Hak's campaign, Chapter 1 (the Sevirrus years): Jakal and Damix at Alphinos, and Sevirrus's own battle lines; his victory line is the prequel's */
  ['Guard of Alphinos! The monster is at our gate!','jakal_1',3.81],['Whatever you are, you were not born of Chompy blood.','jakal_2',4.62],
  ['Take off the mask. Let me see you.','jakal_3',3.66],['Who... are you...?','jakal_4',3.19],
  ['Let him come. I want to see his face.','damix_1',3.66],['Ha... you were always... the quiet one...','damix_2',4.0],
  ['Smile for me. You were laughing a moment ago.','sevirrus_1',4.23],['Zark, watch your prince!','sevirrus_2',2.46],['Shh.','sevirrus_3',2.22],
  ['Pity. You were the fun one.','sevirrus_4',2.46],['Kneel. See? Your body already knows how.','sevirrus_5',4.08],['Oh, that one almost hurt.','sevirrus_6',2.53],
  ['No... not like this... not in front of them...','sevirrus_7',3.89],['Long live the Emperor.','sev_84',2.38,'sevirrus'],
  /* Hak's campaign, Chapter 2: Arixal, Hanaxa and Aniz at Kesh */
  ['For Kesh, and for Jakal! Chompjaks, with me!','arixal_1',4.08],['Cousin. Take off the mask. I want to see you when I do this.','arixal_2',4.7],['Fall back! Kesh will remember this!','arixal_3',2.8],
  ['I carried him once. I will not carry this.','hanaxa_1',3.74],['I know who you are. I knew the day they brought your father home.','hanaxa_2',4.62],['My son... what have they made of you...','hanaxa_3',3.74],
  ['Brother. I used to hide behind you in the dark. Now look at you.','aniz_1',4.78],['Brother... why...','aniz_2',2.14],
  /* Hak's campaign, Chapter 3: Jazmak, Arixal, Hanaxa and Aniz at Alphinos (Hanaxa's and Aniz's retreats are their general ones, XFALL) */
  ['Sharpen everything you own. We go down the drain.','jazmak_1',4.47],['You took my boy’s heart. I am taking your crown.','jazmak_2',4.31],['Damix... I tried, boy...','jazmak_3',2.87],
  ['Alphinos, it is over. Open your gates.','arixal_4',4.23],['Ten years, cousin. Take off the mask. I want to see you when I do this.','arixal_5',5.75],['Not again... not twice...','arixal_6',3.42],
  ['I came to see what is left of my son. Show me.','hanaxa_4',4.31],['Take me back to the camp.','hanaxa_5',2.95],['I cannot watch any more of this.','hanaxa_6',3.19],
  ['Mother! Pull back!','aniz_3',2.14],['Not yet... not like this...','aniz_4',2.95],
  /* Hak's campaign, Chapter 4: young Hak, Zark, Arixal and the cult on the fields of Carax (his Latent Power reuses his opening take; his Free mode opener is the cutscene's) */
  ['My prince has come home. Bring him to me.','zark_hakC_1',2.95],['Stay beside me, cousin. I am not losing you twice.','arixal_7',3.58],['For Carax, and for every one I owe.','hakP_1',3.03],
  ['My prince. You have come home to Carax.','zark_hakC_2',3.66],['Kneel, and I will give you back everything they took from you.','zark_hakC_3',4.0],['Our prince, in a prisoner’s rags. What did they do to you?','cultist_1',5.17],
  ['You are too late. You were always too late.','cultist_2',4.86],['I know what the cult promised you. It lied to me too.','hakP_2',3.81],['Stay down. I have killed enough Chompy for one life.','hakP_3',3.81],
  ['Go home. Leave the cult here.','hakP_4',2.61],['I have earned worse than this.','hakP_5',2.3],['It is done. Let them see a Chompjak keep his word.','hakP_6',4.08],
  ['Arixal... I am sorry... again...','hakP_7',4.55],['This... changes... nothing...','zark_hakC_4',3.42],['Fall back to the camp! We regroup.','arixal_8',2.61],
  ['Kesh will remember this.','arixal_9',1.91],['For Carax, and for every one I owe!','hakP_1',3.03],['I made a promise in that throne room. I keep my promises now.','hakC_cut_2',4.31,'hakP'],
  /* Hak's campaign, Chapter 5: Timpur IV and Aurel Thane at Timpur Prime (Timpur's encounter line reuses his cutscene take) */
  ['The Republic holds. Guard, with me.','timpur_1',3.42],['The Republic answers to no one. Not even you.','tared_1',4.47],
  ['The crown... is heavier than I thought...','timpur_2',3.5],['Emperor. You crossed the whole galaxy to stand in my square, and you cannot even see it.','hakT_cut_1',8.07,'timpur'],
  /* Timpur IV's and Malia de Toro's retreats, wherever they are beaten (Hak's campaign, Chapter 6 on) */
  ['The Republic withdraws. It does not surrender.','timpur_3',4.08],['Guard, to the Senate!','timpur_4',2.14],
  ['Two paces back and regroup. That is not a retreat, that is a plan.','malia_fall_1',4.47],['Behind schedule. Everyone, back to the second line.','malia_fall_2',3.58],
  /* Hak's campaign, Chapter 7: Timpur IV, Croxian and Malia; Croxian's retreats are said wherever he is beaten */
  ['Timpur is here, Emperor.','timpur_5',2.53],['Emperor. You should have stayed in the dark.','croxian_janiraH_1',3.11],['Emperor Hak. Three centuries of listening. Hear this: my guns are already aimed.','malia_janiraH_1',6.06],
  ['Companies, fall back in order! Hawthorne will hear of this.','croxian_fall_1',4.23],['Pull back! I will not waste one soldier on a lost field.','croxian_fall_2',4.62],
  /* Hak's campaign, Chapter 8: Alexia's encounter line; her retreats are said wherever she is beaten */
  ['Emperor. Eris was never yours to give back. I took it from my sister, and I will keep it from you.','alexia_erisH_1',7.99],
  ['Withdraw! A queen does not die in the snow.','alexia_fall_1',3.58],['Fall back to the citadel. Someone will pay for this.','alexia_fall_2',3.74],
  /* Hak's campaign, Chapter 9: Hawthorne's encounter lines; his retreats are said wherever he is beaten */
  ['Emperor Chompjak. No xeno came when London burned.','thomas_mercuryH_1',4.55],['Do not pretend to care for Earth now.','thomas_mercuryH_2',2.72],
  ['Fall back in good order. Order, above all.','thomas_fall_1',4.23],['This is not a defeat. It is a correction.','thomas_fall_2',3.66],
  /* Hak's campaign, Chapter 10: Lord Zark, Draven and Hawthorne of the Catharsis at the Bastion */
  ['The Bastion is mine. Let the little prince come.','zark_hakX_1',4.15],['My prince’s armour does not kneel.','draven_hakX_1',3.42],['You have your eyes back. Shall I take them again?','zark_hakX_2',4.0],
  ['That is my prince’s armour you are looking at. Do not come any closer.','draven_hakX_2',5.17],['Emperor. Did you think the chain died with me?','hawthorneC_hakX_1',4.0],['My prince... which one of you...','draven_hakX_3',3.66],
  /* the player lines when you play Josiah Williams II: battle start, Latent Power, knockouts, low health, win, lose */
  ['My father gave orders. I carry them out.','josiah2_1',3.16],['For my father! Fire!','josiah2_2',2.27],['Down you go.','josiah2_3',1.23],['That one is for New London.','josiah2_4',2.27],['The Prime Secretary said there would be days like this.','josiah2_5',2.93],['Gather the allies. The next war is coming.','josiah2_6',3.87],['Father... I tried...','josiah2_7',2.77],
  /* the player lines when you play Khazglar: battle start, Latent Power, knockouts, low health, win, lose */
  ['Every plate, every vent, every fastening in order. Now we fight.','khazglar_1',6.19],['Ring out, Olympus!','khazglar_2',2.04],['Clean work.','khazglar_3',1.41],['Back to the forge with you.','khazglar_4',1.72],['Dents can be hammered out.','khazglar_5',2.12],['There. A job worth doing, done properly.','khazglar_6',4.05],['The engine... has stopped...','khazglar_7',2.59],
  /* the player lines when you play Charon: battle start, Latent Power, knockouts, low health, win, lose */
  ['Charon Station unit online. Engaging.','charon_1',3.47],['Grinding protocol engaged!','charon_2',2.43],['Scrapped.','charon_3',1.23],['Recycled.','charon_4',1.15],['Hull integrity critical.','charon_5',2.04],['Threats cleared. Resuming station duties.','charon_6',3.16],['Power... failing...','charon_7',2.43],
  /* the player lines when you play Nyrexia Erisconos */
  ['Eris is not Alexia\u2019s to keep. Follow me.','nyrexia_1',3.55],['Hold still. This will only freeze.','nyrexia_2',3.55],['Be still.','nyrexia_3',1.96],['Cold enough for you?','nyrexia_4',1.80],['I hid from Alexia once. Never again.','nyrexia_5',3.97],['Eris will remember who came back for her.','nyrexia_6',2.69],['Vishara... I am sorry...','nyrexia_7',2.93],
  /* the player lines when you play Alexia Erisconos */
  ['Black winter, take them!','alexia_1',2.69],['Kneel in the frost.','alexia_2',2.43],['Another oath, broken.','alexia_3',2.77],['I did not take a throne to lose it.','alexia_4',3.00],['Eris has one queen. Me.','alexia_5',3.40],['Not the cell... not again...','alexia_6',3.32],
  /* the player lines when you play Kizna: her Latent Power line (kizna_1 to 8 are her others) */
  ['Beep beep! Coming through!','kizna_9',2.19],
  /* the player lines when you play Jakal Chompjak XVI (written in hak.js) */
  ['Alphinos stands. Guard, with me!','jakal_5',4.83],['Shakhak, my father\u2019s fathers, hear me!','jakal_6',4.83],['Kneel before the Emperor.','jakal_7',3.71],['Aridaxx remembers.','jakal_8',2.69],['Five centuries on the throne. I can bleed a little.','jakal_9',4.52],['The Empire stands. It always stands.','jakal_10',5.25],['Hak... my son... forgive me...','jakal_11',3.97],
  /* the player lines when you play Damix Chompjak (written in hak.js) */
  ['Ha! Is that the monster? He is shorter than I thought.','damix_3',4.36],['Over and over, over again!','damix_4',2.93],['Ha! Down you go!','damix_5',2.19],['Again? Again!','damix_6',2.12],['Ha... that one stung...','damix_7',2.27],['Ha! Somebody pour me a drink.','damix_8',2.59],['Uncle... run...','damix_9',2.19],
  /* the player lines when you play Arixal Chompjak (written in hak.js) */
  ['For Kesh, and for Jakal. Chompjaks, with me!','arixal_10',3.97],['Remember Kesh!','arixal_11',1.65],['Three strikes. That is all it takes.','arixal_12',2.93],['arixal@Stay down.','arixal_13',1.57],['I have bled on this plain before.','arixal_14',2.77],['The Chompy worlds are whole again.','arixal_15',2.35],['Fall back... the south will rise again...','arixal_16',3.55],
  /* the player lines when you play Hanaxa Chompjak (written in hak.js) */
  ['Banner of Kesh, rise!','hanaxa_7',2.43],['Rest.','hanaxa_8',1.15],['Go to your mother.','hanaxa_9',1.65],['I have lost more than this.','hanaxa_10',2.35],['It is over. I want to go home.','hanaxa_11',3.40],['My son... my son...','hanaxa_12',3.32],
  /* the player lines when you play Aniz Chompjak (written in hak.js) */
  ['He is my brother. That is why it has to be me.','aniz_5',3.63],['For Father!','aniz_6',1.49],['Down.','aniz_7',1.07],['That is for Damix.','aniz_8',1.88],['Not yet. Not until I reach him.','aniz_9',2.85],['It is done, Mother.','aniz_10',1.72],
  /* the player lines when you play Jazmak Chompjak (written in hak.js) */
  ['Down the drain, you rats!','jazmak_4',2.35],['That is for my boy!','jazmak_5',2.77],['Stay down, you little bastard.','jazmak_6',2.77],['Five hundred years, and I have never stayed down.','jazmak_7',6.19],['Somebody fetch me his crown.','jazmak_8',2.51],
  /* the player lines when you play Timpur IV (written in hak.js) */
  ['The crown of Timpur answers!','timpur_6',2.93],['The senate has voted.','timpur_7',2.04],['timpur@Dismissed.','timpur_8',1.31],['The kings of Timpur bled for less.','timpur_9',3.00],['The Republic stands, and Timpur keeps its oaths.','timpur_10',4.05],
  /* the player lines when you play Tyrotaronus (written in tyrotaronus.js) */
  ['I keep no side, wanderer. But I will see you home in one piece.','tyrotaronus_1',7.00],['Let the scales settle!','tyrotaronus_2',2.77],['Balance is restored.','tyrotaronus_3',2.59],['Rest. The scales do not need you.','tyrotaronus_4',4.28],['Nothing personal. Nothing ever is.','tyrotaronus_5',5.41],['Hm. It has been a long time since anything in this galaxy could touch me.','tyrotaronus_6',5.80],['The scales are level again. For now.','tyrotaronus_7',3.97],['So the balance tips... at last...','tyrotaronus_8',4.05],
  /* the player lines when you play Apolinothanatus (written in apolinothanatus.js) */
  ['No one is turned away from the light. Not even today.','apolinothanatus_1',4.13],['Let there be light!','apolinothanatus_2',1.96],['Rest now. The light is still on.','apolinothanatus_3',2.77],['Grief does not last here. I see to that.','apolinothanatus_4',3.63],['Forgive me. I do not enjoy this any more.','apolinothanatus_5',3.55],['I carried despair for longer than your stars have burned. This is nothing.','apolinothanatus_6',5.72],['Archiostal is quiet again. The Grek can plant their gardens.','apolinothanatus_7',4.52],['The light... is still on... it was never mine...','apolinothanatus_8',4.13],
  /* the player lines when you play Sevirrus: his battle start (written in hak.js; sevirrus_1 to 7 are his others) */
  ['Everyone kneels. Some of them just need help.','sevirrus_8',4.36],
  /* the retreat lines, said when a named character falls back in a battle that gives them no retreat line of its own (assets/voice/<model>_retreat_N) */
  ['My lord... I have failed you.','hawthorneC_retreat_1',2.85],['The Catharsis will remake me. I will be back.','hawthorneC_retreat_2',4.21],
  ['Pull back! Nobody gets left behind!','orion_retreat_1',3.00],['I have retreated before. It is how I ended a war.','orion_retreat_2',4.68],
  ['Fall back, Tom! We regroup and go again!','orionY_retreat_1',3.71],['Not today... but this war is not over.','orionY_retreat_2',4.05],
  ['Fall back to the beacon! I am not finished.','orionE_retreat_1',3.79],['One eye was a fair price. I will not pay with the other. Fall back!','orionE_retreat_2',7.71],
  ['Not here. I have somewhere to be.','wanderer_retreat_1',3.71],['I have outrun worse. I will outrun this.','wanderer_retreat_2',4.83],
  ['The tide goes out. It always comes back in.','james_retreat_1',4.91],['Pull back. I will keep you warm another day.','james_retreat_2',4.13],
  ['Luck\u2019s turned, sweetheart. I\u2019m cashing out.','nico_retreat_1',4.52],['The house wins this round. I\u2019ll be back for my stake.','nico_retreat_2',4.75],
  ['Fall back. We rebuild. We always rebuild.','darius_retreat_1',4.83],['Pull back to the line. The Federation outlasts this.','darius_retreat_2',4.83],
  ['Federation Command, fall back. I give that order once.','josiah_retreat_1',5.56],['Pull back. I have sent enough of them to die today.','josiah_retreat_2',4.60],
  ['Fall back! My father never lost ground he could not retake.','josiah2_retreat_1',4.75],['Pull back on my order! We hold the next line.','josiah2_retreat_2',3.87],
  ['\u00a1Retirada! Fall back, all of you!','talina_retreat_1',3.08],['Bien jugado. But this is not finished.','talina_retreat_2',3.79],
  ['Talina! I\u2019m pulling back!','ines_retreat_1',2.35],['Lo siento... fall back, fall back!','ines_retreat_2',3.32],
  ['Back to the forge. I will hammer out the dents.','khazglar_retreat_1',3.55],['This armour needs mending. Fall back!','khazglar_retreat_2',3.08],
  ['Retreat protocol engaged.','charon_retreat_1',2.27],['Damage exceeds tolerance. Returning to station.','charon_retreat_2',3.55],
  ['Sorry! Falling back. My plating\u2019s more dented than I said.','kizna_retreat_1',4.68],
  ['Eris withdraws. It does not forget.','vishara_retreat_1',3.32],['I swore an oath to return. I will keep it.','vishara_retreat_2',3.79],
  ['Fall back! Eris needs me alive more than brave.','nyrexia_retreat_1',4.05],['Not like this... not where Alexia can see.','nyrexia_retreat_2',3.24],
  ['I hear the field turning. We withdraw.','hak_retreat_1',2.93],['The Chompy Empire bends. It does not break. Fall back.','hak_retreat_2',4.83],
  ['Fall back to the landing! I will not lose them again.','hakP_retreat_1',3.47],['Pull back. Carax has had enough of us.','hakP_retreat_2',2.85],
  ['Fall back. The cult will find me another night.','sevirrus_retreat_1',3.47],['Enjoy this. It will not happen twice.','sevirrus_retreat_2',4.05],
  ['Guard, to the keep! The Emperor withdraws.','jakal_retreat_1',4.21],
  ['Alphinos... will not fall tonight...','jakal_retreat_2',3.63],
  ['Ha! All right, all right, I am going!','damix_retreat_1',3.97],['Uncle, I need a moment!','damix_retreat_2',2.51],
  ['Back to the drain, lads!','jazmak_retreat_1',2.04],['This is not over, you little bastard!','jazmak_retreat_2',3.55],
  ['The core is patient. So am I.','zark_retreat_1',3.40],['Fall back, broods. The galaxy will still be here.','zark_retreat_2',4.28],
  ['Fall back! My prince\u2019s armour will not be scratched here.','draven_retreat_1',4.36],['You have not beaten the disciple of Sevirrus. You have delayed him.','draven_retreat_2',5.33],
  ['I have stood here long enough. The scales will settle without me.','tyrotaronus_retreat_1',4.75],['I withdraw. This was never my war.','tyrotaronus_retreat_2',3.40],
  ['How interesting. I will remember you.','traveller_retreat_1',3.47],['You have earned a retreat from me. Very few have.','traveller_retreat_2',4.44],
  ['I will not walk that road again. Not even for this.','apolinothanatus_retreat_1',3.47],['The light stays on. I only have to step back from it.','apolinothanatus_retreat_2',3.55],
  /* the meeting lines: what a character says when they stop you, in Free mode or wherever a chapter gives them no line of its own (assets/voice/<model>_meet_N) */
  ['Rules exist to protect our own. You are not one of them.','thomas_meet_1',4.91],['I bled for this peace. Kneel, or be cleared away with the rest of the rubble.','thomas_meet_2',5.49],
  ['My name is Croxian Mascar. Remember it.','croxian_meet_1',3.63],['Every soldier behind me goes home tonight. You are in the way of that.','croxian_meet_2',5.25],
  ['Two minutes behind schedule. You will not be the reason.','malia_meet_1',3.47],['Every gun on this field is aimed where you are standing. Choose carefully.','malia_meet_2',4.52],
  ['I ended one war by letting a man live. I can do it again. Walk away.','orion_meet_1',5.49,'orion|orionY|orionE'],['Fifty years with a blade. You will not be the one who surprises me.','orion_meet_2',4.91,'orion|orionY|orionE'],
  ['I do not know where I came from. I know I am not stopping here.','wanderer_meet_1',5.07],
  ['Every second under that water, I thought of someone. Tonight, it is you.','james_meet_1',6.11],['The sea is patient. So am I.','james_meet_2',3.24],
  ['Heads I win, tails you lose. Shall we flip?','nico_meet_1',3.55],['I lost a whole century once. I\u2019m not losing to you.','nico_meet_2',4.52],
  ['I have cleared rubble since I was a boy. I will not let you make more.','darius_meet_1',4.36],
  ['Final order. Kneel.','josiah_meet_1',2.27],['I gave every order of the last war. This one is for you.','josiah_meet_2',4.13],
  ['Stand down. I will not ask twice.','josiah2_meet_1',2.93],['There is another war coming. You are not going to be in it.','josiah2_meet_2',3.87],
  ['I build things that last. You will not.','khazglar_meet_1',3.63],['I would rather be fixing an engine. Let us get this over with.','khazglar_meet_2',3.97],['Every plate, every vent, every fastening in order. Can you say the same?','khazglar_meet_3',5.56],
  ['You are not on the manifest.','charon_meet_1',2.19],['Visitor logged. Moving you to the second list.','charon_meet_2',3.32],['Unauthorised presence detected. Recycling.','charon_meet_3',3.55],
  ['I\u2019ve run the numbers. Sorry. They\u2019re not in your favour.','kizna_meet_1',4.28],['Threat assessed. I\u2019m very sorry about what happens next.','kizna_meet_2',4.44],
  ['An oath outlives the one who swore it. Mine have outlived stars.','vishara_meet_1',5.07],
  ['You stand where my sister\u2019s court should be.','nyrexia_meet_1',3.00],['I hid once. Never again.','nyrexia_meet_2',2.85],['Go on. Call me little. I dare you.','nyrexia_meet_3',3.55],
  ['I hear your heartbeat. It is quicker than it should be.','hak_meet_1',3.71],
  ['Over and over, cousin. I can do this all night.','damix_meet_1',4.21],
  ['You have my son\u2019s eyes. I hate you for it.','hanaxa_meet_1',3.87],
  ['You laughed when we were small. Do you remember?','aniz_meet_1',3.40],
  ['You look like a man who has never been punched by a Chompjak. Let us fix that.','jazmak_meet_1',5.80],
  ['Timpur sits at the very edge of your maps. You never once looked our way.','timpur_meet_1',5.80],
  ['Kneel. They all do, in the end.','zark_meet_1',3.40],['I have eaten armies. You are a snack.','zark_meet_2',4.44],['The Catharsis has come, and you are in its path.','zark_meet_3',4.28],
  ['This is my prince\u2019s armour. You will not live to touch it.','draven_meet_1',5.15],['The disciples kept this plate for three hundred years. Not for you.','draven_meet_2',5.56],['Kneel, as my prince should have.','draven_meet_3',3.00],
  ['I have watched empires rise and fall for a few billion years. Yours is not the first to think it is the last.','tyrotaronus_meet_1',9.64],['I held a galaxy once. You are not going to take this one from me.','tyrotaronus_meet_2',5.25],['Neither kindly nor cruelly. Only in balance. Stand aside.','tyrotaronus_meet_3',6.19],['Every power in this galaxy has tried to make me care. You will not be the first to manage it.','tyrotaronus_meet_4',6.43],
  ['I am Apolinothanatus. The Grek call me the Vector of Light. Once I was called the Vector of Despair, and I earned it.','apolinothanatus_meet_1',8.83],['There is something heavy about you. I know it when I see it. I carried it for longer than your stars have burned.','apolinothanatus_meet_2',7.55],['Archiostal is safe ground. You are the one making it otherwise.','apolinothanatus_meet_3',4.83],['I was the Vector of Despair once. I know where your road goes. Turn back.','apolinothanatus_meet_4',6.03],
  /* the same panic and mockery with no battle named, so they play wherever Hawthorne meets Archamus (Free mode: see ARCH_PANIC) */
  ...ARCH_PANIC.panic.map(([t,f,d])=>[t,f,d]),...ARCH_PANIC.mock.map(([t,f,d])=>[t,f,d])
 ].map(([t,f,d,m])=>[t,{src:'assets/voice/'+f+'.mp3',d,m:m||f.split('_')[0]}]));
 /* a recording plays only for the one who owns it: by model, or by name for Pike and Silas, who wear the generic soldier model */
 /* where two characters say the same words, the second one's entry names its speaker ('timpur@Dismissed.') so each keeps their own take */
 const VOICE_NAME={pike:'Rowan Pike',silas:'Silas Brennan'},voiceOf=(a,txt)=>{const bv=B&&B.voice&&B.voice[txt],v=bv?{src:'assets/voice/'+bv[0]+'.mp3',d:bv[1],m:bv[2]}:VOICE[bkey+'|'+txt]||VOICE[a.model+'@'+txt]||VOICE[txt];return v&&(v.m===a.model||String(v.m).split('|').includes(a.model)||VOICE_NAME[v.m]===a.name)?v:undefined};
 const dl=(k,arm)=>{const d=s&&DLG[s.p.model];if(!d||!d[k])return null;const v=d[k];return Array.isArray(v)?v[(Math.random()*v.length)|0]:typeof v==='object'?v[arm||s.p.army]||v.ti:v};
 const ARMY={ti:'Terra Imperia',fed:'Federation',pact:'Sino-Russian Pact',bc:'British Command'},FALL={pact:['Fall back! Regroup at the guns!','Impossible... the Pact does not retreat...','The Red Sun will avenge this...'],bc:['I can\u2019t hold here... sorry, Commander.','Pull back! Pull back to the beacon!'],mine:['I cannot hold here... forgive me.','I must fall back... I am sorry.'],fed:['Fall back! Fall back to the station!','I underestimated you...','I can’t... hold them...'],ti:['Pull back to the terminal!','Impossible... beaten here?','The General will not forgive this...']};Object.assign(FALL,typeof XFALL_ARMY!=='undefined'?XFALL_ARMY:{});
 const KEY={KeyW:'f',ArrowUp:'f',KeyS:'b',ArrowDown:'b',KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r',KeyJ:'atk',Space:'atk',Enter:'atk',NumpadEnter:'atk',KeyZ:'atk',KeyK:'chg',KeyX:'chg',KeyL:'mus',KeyC:'mus',KeyQ:'cl',KeyE:'cr',Escape:'pause',KeyP:'pause',Digit1:'o1',Digit2:'o2',Digit3:'o3',Digit4:'o4',Digit5:'o5',Numpad1:'o1',Numpad2:'o2',Numpad3:'o3',Numpad4:'o4',Numpad5:'o5'};
 let man=null,s=null,B=null,bkey='',keys={},hit={},padWas={},stick=null,tbt={},now=0;
 addEventListener('keydown',e=>{if(!s||e.ctrlKey||e.metaKey||e.altKey)return;const k=KEY[e.code];if(!k)return;if(!keys[k]&&!e.repeat)hit[k]=1;keys[k]=1});
 addEventListener('keyup',e=>{const k=KEY[e.code];if(k)keys[k]=0});addEventListener('blur',()=>{keys={}});

 /* ----- set up ----- */
 const canFight=b=>!!(TERRAIN[b.set||'ross']||{}).props;
 function start(b,k){const F=makeField(b.set||'ross');if(!F)return null;B=b;bkey=k;const SC=F.SC,g=b.gear.stats.reduce((o,[n,v])=>(o[n]=v,o),{});
  s={view:'battle',F,t:0,actors:[],squads:[],bolts:[],fx:[],items:[],ports:[],cam:{e:[0,5,0],l:[0,0,0],f:46},camYaw:0,mb:.5,mr:.5,my:b.units.some(u=>u.side==='y')?.5:undefined,ko:0,lvl:1,kills:0,band:[],cur:null,msgT:0,big:null,met:new Set(),clash:new Set(),
   clock:(m=>m?(+m[1])*60+(+m[2]):1800)(/(\d+)'(\d+)/.exec(b.clock)),diff:diffIndex(),said:{},paused:false,resumeT:-9,sel:0,end:null,intro:0,latent:0,pend:[],gauge:0,target:null,targetT:0,shake:0,slow:1,warn:{},hint:0};
  s.stageK=stageK(b,k);s.D=stageScale(DIFFS[s.diff],s.stageK);
  man=o=>{const a={x:0,z:0,y:0,gy:0,yaw:0,ry:0,rp:0,vx:0,vz:0,vy:0,air:0,hp:70,max:70,cd:1+Math.random()*2,atk:0,hurt:0,down:0,dead:0,flash:0,walk:Math.random()*9,mv:0,spd:4.4,tgt:null,re:Math.random()*.6,kind:0,gun:false,model:'trooper',stun:0,...o};a.gy=s.F.ground(a.x,a.z);a.y=a.gy;s.actors.push(a);return a};
  const enemyLead=side=>b.units.find(u=>u.side!==side&&u.lead);
  /* one unit onto the field: its commander and men. A unit with `late` is not here at the start; it arrives later (see arrive) */
  const spawnUnit=(u,i,at)=>{const[hx,hz]=at?F.free(at[0],at[1]):F.free(u.pos[0]*SC,u.pos[1]*SC),foe=enemyLead(u.side),face=foe?Math.atan2(foe.pos[0]-u.pos[0],foe.pos[1]-u.pos[1]):0;
   const k=b.units.filter((v,j)=>j<i&&v.side===u.side&&!v.lead&&!v.you&&v.model!=='wanderer').length,mine=u.side==='b',me=b.units.find(v=>v.you);
   /* in a three-way battle every army hunts whoever is nearest, and the third army's units split between the other two */
   const three=b.units.some(v=>v.side==='y'),tg=u.side==='y'?(L=>L[k%L.length])(b.units.filter(v=>v.side!==u.side&&v.lead)):null;
   /* commanders hold their post for the first minute or so, then advance with everyone else, as in Dynasty Warriors (cmdr).
      Not the one making a run for the way out (the wanderer to the ferry at the Ross Sea, to the transport at New London; B.runner),
      who keeps to that, nor a warlord the player must not fight (B.wrath), who stays where the battle put him */
   const runs=!!(F.TR&&F.TR.goal)&&(b.runner?u.name===b.runner:u.model==='wanderer'),stays=runs||!!(b.wrath&&b.wrath.name===u.name),cmdr=!!(u.lead&&!u.you&&!u.charge&&!u.late&&!stays);
   const q={u,side:u.side,home:[hx,hz],men:[],mode:'hold',path:[],think:Math.random()*.5,hunt:mine||three,cmdr,
    wait:u.charge?u.charge:u.you||stays||(u.lead&&!cmdr)?1e9:cmdr?(mine?80:60)+Math.random()*30:mine?28+k*22+Math.random()*8:three?14+k*10+Math.random()*6:(k%2?16:32)+k*10+Math.random()*8,goal:tg?F.free(tg.pos[0]*SC,tg.pos[1]*SC):mine||!me?(foe?F.free(foe.pos[0]*SC,foe.pos[1]*SC):[hx,hz]):F.free(me.pos[0]*SC,me.pos[1]*SC)};
   const hpO=(220+u.morale*110)*(u.lead?1.5:1);q.mo=clamp(u.morale|0,1,MOR);q.cmd=u.sub||u.name;/* a leader holds his post, but fights anyone who comes within his leash */q.leash=u.lead&&!u.you&&!u.late&&!u.charge?42:0;/* charge: a leader who does not hold his post, but marches on the player's start after that many seconds */
   q.o=u.you?man({kind:2,side:u.side,model:u.model,outfit:u.outfit,army:u.army,name:u.name,rank:u.rank,x:hx,z:hz,yaw:face,ry:face,hp:760,max:760,sq:q,stars:q.mo}):man({kind:1,side:u.side,model:u.model==='trooper'?'trooper':u.model,outfit:u.outfit,army:u.army,name:u.name,rank:u.rank,x:hx,z:hz,yaw:face,ry:face,hp:hpO,max:hpO,sq:q,spd:3.9,stars:q.mo,lead:u.lead,star:u.star});
   /* alone: a commander with no soldiers of his own at all (Hawthorne at Archiostal, Chapter 9B of his campaign) */
   const n=u.alone?0:u.you?Math.round(clamp(u.troops*9,3,10)):Math.round(clamp(u.troops*14,3,16));
   for(let k=0;k<n;k++){const ring=k<6?0:1,a=(ring?(k-6)/10:k/6)*6.2832+ring*.3,r=2.4+ring*2,ox=Math.sin(a)*r,oz=Math.cos(a)*r,[mx,mz]=F.free(hx+ox,hz+oz);
    q.men.push(man({side:u.side,army:u.army,model:menModel(raceOf(u),k),x:mx,z:mz,yaw:face,ry:face,sq:q,slot:[ox,oz],gun:k%3===2,spd:4.5+Math.random()*.4}))}
   s.squads.push(q);return q};
  b.units.forEach((u,i)=>{if(!u.late)spawnUnit(u,i)});
  /* each unit's named officers take the field round their commander, with a few men each; a name that is already a unit is not doubled */
  const onField=new Set(b.units.filter(u=>!u.late).map(u=>u.name));
  const spawnOfficers=P=>{const u=P.u;if(!u||!u.officers)return;let k=0;
   for(const name of u.officers){if(onField.has(name))continue;onField.add(name);const om=OFFICER_MODEL[name],model=om&&CAST_OK(om[0])?om[0]:'trooper',rank=om?om[1]:'Officer',st=Math.max(1,(u.morale|0)-1);
    const a=P.home[1]===undefined?0:k*1.9+.6,r=7+(k%2)*2.5,[hx,hz]=F.free(P.home[0]+Math.sin(a)*r,P.home[1]+Math.cos(a)*r),face=P.o?P.o.yaw:0;
    const q={u:{name,rank,side:u.side,army:u.army,morale:st,troops:.4,officers:[]},side:u.side,home:[hx,hz],men:[],mode:'hold',path:[],think:Math.random()*.5,hunt:P.hunt,
     wait:u.you||u.sends?24+k*12+Math.random()*6:P.wait<1e8?P.wait+3+k*2:1e9,goal:P.goal,top:s.squads.indexOf(P),cmd:P.cmd,leash:P.leash&&!(u.you||u.sends)?36:0};
    const hp=(om?320:160)+st*60;q.o=man({kind:1,side:u.side,model,army:u.army,name,rank,x:hx,z:hz,yaw:face,ry:face,hp,max:hp,sq:q,spd:3.9,stars:P.mo,sub:1});
    for(let j=0;j<4;j++){const aa=j/4*6.2832,ox=Math.sin(aa)*2.2,oz=Math.cos(aa)*2.2,[mx,mz]=F.free(hx+ox,hz+oz);q.men.push(man({side:u.side,army:u.army,model:menModel(raceOf({model}),j),x:mx,z:mz,yaw:face,ry:face,sq:q,slot:[ox,oz],gun:j===3,spd:4.5+Math.random()*.4}))}
    s.squads.push(q);k++}};
  for(const P of s.squads.slice())spawnOfficers(P);
  /* a unit serving under another (the player as Hak's officer, a Free mode guest) is one of that commander's officers: it shares their morale, as their other officers do */
  for(const q of s.squads){if(!q.u||!q.u.sub)continue;const t=s.squads.find(z=>z!==q&&z.u&&z.u.name===q.u.sub&&z.side===q.side);if(t){q.top=s.squads.indexOf(t);if(q.o)q.o.stars=t.mo}}
  for(const a of s.actors)a.style=styleOf(a.model);
  s.p=s.squads.find(q=>q.u.you).o;Object.assign(s.p,{trail:[],act:null,queue:0,atkK:g.Attack,R:1.6+2.2*g.Reach,dmg:12+48*g.Attack,run:5.6+3*g.Speed,dur:.46-.22*g.Speed,def:1.35-g.Defence});s.camYaw=s.p.yaw;
  /* late units: each arrives once enough time has passed (late.t seconds), the player has beaten enough officers (late.kills),
     or the player is down to that share of their health (late.hp: .25 is a quarter), and marches in.
     late.near:[back,aside] brings them in round the player instead of at their own post (that far behind, and that far to the side);
     late.quiet: no news of their own (the rest of a force whose leader is announced) */
  s.late=b.units.filter(u=>u.late);s.arrived=[];
  s.arrive=u=>{if(s.arrived.includes(u.name))return;s.arrived.push(u.name);s.late=s.late.filter(v=>v!==u);onField.add(u.name);const n0=s.actors.length,p=s.p,nr=u.late.near,fy=[Math.sin(p.yaw),Math.cos(p.yaw)];
   const q=spawnUnit(u,b.units.indexOf(u),nr?[p.x-fy[0]*nr[0]+fy[1]*nr[1],p.z-fy[1]*nr[0]-fy[0]*nr[1]]:null);spawnOfficers(q);
   for(const a of s.actors.slice(n0))a.style=styleOf(a.model);q.wait=2;for(const z of s.squads)if(z!==q&&z.u&&z.u.sub===u.name)z.top=s.squads.indexOf(q);
   /* one who serves under someone already on the field shares their morale, as at the start */
   if(u.sub){const t=s.squads.find(z=>z!==q&&z.u&&z.u.name===u.sub&&z.side===q.side);if(t){q.top=s.squads.indexOf(t);if(q.o)q.o.stars=t.mo}}
   if(u.late.quiet)return;
   note({t:u.name,c:u.side},u.late.note||' has arrived on the field!');if(u.late.say)say(q.o,u.late.say);s.big={t:u.late.big||'REINFORCEMENTS',k:0,win:u.side===s.p.side};sfx('meet')};
  /* the reinforcement beacons, each with a small guard */
  /* B.raceBeacons: a beacon's guard are its owner's people, by the race of that army's commander */
  const bMan=(side,k)=>{if(!b.raceBeacons)return'trooper';const u=b.units.find(u=>u.side===side&&u.lead)||b.units.find(u=>u.side===side);return menModel(raceOf(u),k)};s.bMan=bMan;
  s.beacons=(b.beacons||[]).map(([bx,bz,o])=>{const[x,z]=F.free(bx*SC,bz*SC),own=o===2?'y':o?'b':'r',army=b.units.find(u=>u.side===own).army,q={u:{name:'',side:own,army},side:own,home:[x,z],men:[],mode:'hold',path:[],wait:1e9,think:0,guard:1,o:null};
   for(let k=0;k<3;k++){const a=k*2.1,[mx,mz]=F.free(x+Math.sin(a)*3,z+Math.cos(a)*3);q.men.push(man({side:own,army,model:bMan(own,k),x:mx,z:mz,sq:q,slot:[Math.sin(a)*3,Math.cos(a)*3],gun:k===2}))}
   s.squads.push(q);return{x,z,y:F.ground(x,z),own,q,cap:0,spawn:30+Math.random()*20}});
  /* who has to get where: the wanderer makes for the way out from the first moment, by the world's waypoints (via) if it has them, and does not stop to fight */
  /* B.runner names someone else who has to get there (Darius at Dover) */
  s.runner=null;const W0=b.units.find(u=>b.runner?u.name===b.runner:u.model==='wanderer');if(W0&&F.TR.goal){const q=s.squads.find(q=>q.u===W0);s.runner={q,a:q.o,lose:W0.side!=='b',you:!!W0.you,go:0,vi:0}}
  /* a warlord the player must not fight: B.wrath.might times the strength, wrapped in a red aura (B.wrath) */
  if(B.wrath){const w=s.actors.find(a=>a.kind&&a.name===B.wrath.name);if(w)Object.assign(w,{might:B.wrath.might,wrath:1})}
  /* the opening: name of the battle, then the first words */
  s.intro=3.2;const lead=s.squads.find(q=>q.side==='r'&&q.u.lead).o,mine=s.p;
  if(bkey==='ross'){say(lead,'Garrison, to the bridges! Nobody crosses the crevasse tonight.');say(s.squads.find(q=>q.u.name==='Silas Brennan').o,'The ice bridges are the only way north, General. Lead and we follow.');say(mine,'Then follow me. We break Pike before that ferry sails.')}
  else if(bkey==='rossW'){say(s.squads.find(q=>q.u.name==='Rowan Pike').o,'Stay close to us! We will open the road to the pier.');say(lead,'Find the wanderer. I want them alive.');say(mine,'The ferry is at the end of that pier. I am getting on it.')}
  const wr=B.wrath&&s.actors.some(a=>a.wrath);
  if(B.open&&!B.free){/* a campaign battle opens with its own lines; 'you' is whoever you are playing */for(const[n,l]of B.open){const a=n==='you'?mine:(s.squads.find(q=>q.o&&q.o.name===n)||{}).o;if(a)say(a,l)}}
  else if(!wr){if((B.set||'ross')==='ross')say(lead,lead.army==='fed'?'Garrison, hold the bridges! Nobody crosses tonight.':'Hold the pier. Nobody reaches that ferry.');
   const g=GREET[mine.model]&&GREET[mine.model][mine.army],boss=g&&s.squads.find(q=>q.side===mine.side&&q.o&&q.o.name===g[0]);if(boss&&boss.o!==mine)say(boss.o,g[1]);
   say(mine,dl('open')||((mine.style===STYLE.frost||mine.style===STYLE.blackice)?'Eris keeps its oaths. Let us begin.':mine.model==='hak'?'Then let us see who listens.':'All units, with me!'))}
  /* then the warning about the warlord, after the first words */
  if(wr)note({t:'WARNING: ',c:'r'},{t:B.wrath.name,c:'r'},B.wrath.warn||' is far too strong to fight. Do not face him. Get to the ferry!');
  /* the controls are explained in the first battle only; after that they stay under Pause > Controls */
  {let seen=false;try{seen=localStorage.getItem('nt2.controlsSeen')==='1';localStorage.setItem('nt2.controlsSeen','1')}catch(e){}
   if(!seen){note(touch?'Left thumb moves. ATTACK, CHARGE and LATENT are on the right.':'Move with WASD or the arrows. J attacks, K charges.');if(!touch)note('When the yellow gauge fills, L unleashes your Latent Power. Esc pauses.')}}
  tell(b.name+'. Battle start.');return s}

 /* ----- messages ----- */
 /* the commander of B.bossLast's unit, whatever name he goes by now */
 const isLast=a=>!!(a&&a.kind===1&&a.sq&&a.sq.o===a&&a.sq.u&&a.sq.u.name===B.bossLast);
 const nm=a=>({t:a.name,c:a.side}),say=(a,txt,rd)=>{/* B.mute: characters who never speak in this battle */if(B.mute&&B.mute.includes(a.name))return;s.band.push({who:a,voice:voiceOf(a,txt),rd,parts:[{t:a.name,c:a.side},{t:' “'+txt+'”'}]});tell(a.name+': '+txt)},
  note=(...parts)=>{s.band.push({parts:parts.map(p=>typeof p==='string'?{t:p}:p)});tell(parts.map(p=>typeof p==='string'?p:p.t).join(''))};
 const fx=(kind,x0,y,z,o={})=>s.fx.push({kind,x:x0,y,z,t:0,life:.4,s:.6,col:[1,.9,.6],...o});

 /* ----- the spatial grid ----- */
 let grid=new Map();const gk=(x,z)=>((x/5)|0)+1000*((z/5)|0);
 function rehash(){grid=new Map();for(const a of s.actors){if(a.dead)continue;const k=gk(a.x+400,a.z+400);let l=grid.get(k);if(!l)grid.set(k,l=[]);l.push(a)}}
 function near(x0,z0,r,f){const i0=((x0+400-r)/5)|0,i1=((x0+400+r)/5)|0,j0=((z0+400-r)/5)|0,j1=((z0+400+r)/5)|0;for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const l=grid.get(i+1000*j);if(l)for(const a of l)if(Math.hypot(a.x-x0,a.z-z0)<r)f(a)}}
 function nearestFoe(a,r){let best=null,d=r;near(a.x,a.z,r,o=>{if(o.side===a.side||o.dead)return;const q=Math.hypot(o.x-a.x,o.z-a.z);if(q<d){d=q;best=o}});return best}

 /* ----- moving ----- */
 function step(a,dx,dz){const F=s.F,nx=a.x+dx,nz=a.z+dz;if(F.walk(nx,nz)){a.x=nx;a.z=nz;return true}let m=false;if(F.walk(nx,a.z)){a.x=nx;m=true}else if(F.walk(a.x,nz)){a.z=nz;m=true}return m}
 function toward(a,tx,tz,spd,dt,stop=.3){const dx=tx-a.x,dz=tz-a.z,d=Math.hypot(dx,dz);if(d<stop){a.mv=0;return d}const v=Math.min(spd*dt,d-stop*.5);if(!step(a,dx/d*v,dz/d*v)){/* walk round what is in the way */const s2=a.sd||1;step(a,-dz/d*v*s2,dx/d*v*s2)}a.mv=spd;turn(a,Math.atan2(dx,dz),dt*8);return d}
 const turn=(a,to,k)=>{let d=to-a.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));a.yaw+=d*Math.min(1,k)};
 const face=(a,o)=>Math.atan2(o.x-a.x,o.z-a.z),dist=(a,o)=>Math.hypot(a.x-o.x,a.z-o.z);

 /* ----- hurting ----- */
 const mk=side=>'m'+side,mor=side=>s[mk(side)]||0,live=()=>SIDES.filter(z=>s[mk(z)]!==undefined);
 /* in every battle, a commander with a star on the other side (red or yellow) can be harmed only by the player: no officer or soldier can touch him.
    The star is an army's leader (lead), or a unit given one of its own (star: Archamus); every other commander, and every commander on the player's side,
    can be harmed by anyone */
 const paceOf=a=>a.side!==s.p.side?s.D.pace:1;/* the wait between an enemy's attacks, by the difficulty */
 const playerOnly=v=>v.kind===1&&!!(v.lead||v.star)&&v.side!==s.p.side;
 function hurt(v,dmg,from,o={}){if(v.dead||(v.kind===2&&(s.latent>0||s.end)))return false;if(from!==s.p&&playerOnly(v))return false;if(from&&from.might)dmg*=from.might;if(v.kind===2)dmg*=s.p.def*s.D.taken;else if(from!==s.p)dmg*=v.kind===1?(s.runner&&s.runner.a===v?.06:.16):.6;if(v.side!==s.p.side)dmg/=s.D.foe;v.hp-=dmg;if(v.spare&&v.hp<1)v.hp=1;if(v.kind===2&&s.D.noFall&&v.hp<1)v.hp=1;v.flash=1;if(v.kind===2){s.gauge=Math.min(100,s.gauge+dmg/s.D.taken*s.D.gauge*.25);s.shake=.25}
  if(from===s.p){s.target=v;s.targetT=4;s.gauge=Math.min(100,s.gauge+(s.latent>0?0:1.6*s.D.gauge))}
  if(v.kind===2&&v.hp>0&&v.hp<v.max*.25&&!s.said.low){s.said.low=1;const l=dl('low');if(l)say(v,l)}
  /* the wanderer making a run for it shrugs off everyone's blows but the player's: no knockback, stagger or knockdown, or a crowd of troopers could pin them for good */
  const tough=from!==s.p&&running(v);
  if(o.kb&&!tough){const dx=v.x-from.x,dz=v.z-from.z,l=Math.hypot(dx,dz)||1;v.vx=dx/l*o.kb;v.vz=dz/l*o.kb}if(o.frz&&v.kind!==2&&!tough)v.frz=Math.max(v.frz||0,o.frz);
  if(!tough&&o.up&&v.kind!==2&&!(v.kind===1&&v.hp>v.max*.35&&Math.random()<.5)){v.vy=o.up;v.air=Math.max(v.air,.01);v.down=1}
  if(v.kind===2){if(!v.act||v.act.k!=='c'){v.act=null;v.hurt=.3}}else if(!tough&&(v.kind!==1||Math.random()<.6)){v.hurt=.32;v.atk=0}
  if(from===s.p||v.kind===2)fx('stars',v.x,v.y+2.05,v.z,{life:.55});
  if(v.hp<=0)die(v,from);return true}
 /* morale out of eight, as the briefing showed it: a unit's leader and its sub officers share their unit's.
    Losing an officer costs the unit heart, beating one gives it heart, and an army that loses its commander loses heart everywhere */
 const topQ=q=>q&&(q.top>=0?s.squads[q.top]:q),lift=(q,d)=>{const t=topQ(q);if(!t||t.mo==null)return;t.mo=clamp(t.mo+d,1,MOR);for(const a of s.actors)if(a.kind&&topQ(a.sq)===t)a.stars=t.mo};
 /* who is next in charge of q's force: its own officers and sub units, in the order the leader listed them; once an officer is acting
    in charge, the next is found among the officers of the leader he replaced */
 /* who leads q's force now: its own commander, or the officer who took it over (and whoever took it from him), as far as the chain goes */
 const acting=q=>{let z=q,n=0;while(z&&z.o&&z.o.dead&&z.heir&&n++<32)z=z.heir;return z},inCharge=q=>{const c=acting(q);return c&&c!==q&&c.o&&!c.o.dead?c:null};
 function heirOf(q){const i=s.squads.indexOf(q),root=q.acting?topQ(q):q,ri=s.squads.indexOf(root),order=(root&&root.u&&root.u.officers)||[];
  const c=s.squads.filter(z=>z!==q&&z.side===q.side&&!z.guard&&z.o&&!z.o.dead&&z.o.kind===1&&(z.top===i||z.top===ri));if(!c.length)return null;
  const rk=z=>{const k=order.indexOf(z.u.name);return k<0?999+s.squads.indexOf(z):k};c.sort((a,b)=>rk(a)-rk(b));return c[0]}
 function takeOver(q,h,v){const men=q.men.filter(m=>!m.dead&&!m.rout&&!m.gone);q.men=[];q.heir=h;
  for(const m of men){m.sq=h;m.path=null;h.men.push(m)}
  /* the whole force forms up round its new officer, ring by ring */
  h.men.filter(m=>!m.dead).forEach((m,j)=>{const r=(j/8)|0,a=(j%8)/8*6.2832+r*.4,d=2.4+r*2;m.slot=[Math.sin(a)*d,Math.cos(a)*d]});
  h.acting=1;h.wait=0;h.leash=0;h.back=0;h.think=0;
  note(nm(h.o),' takes command of ',nm(v),'\u2019s force!');if(!generic(h.o.model))say(h.o,(B.rally&&B.rally[h.o.name])||'Rally to me! I lead now!')}
 /* the last boss's entrance: on the field, straight to his lines, his theme, and anyone's panic and his mockery */
 function lastArrives(u){s.arrive(u);const q=s.squads.find(z=>z.u===u);if(q&&q.o){s.forceMeet=q.o;q.o.aura=1}if(B.bossTheme){Sound.boss(B.bossTheme);s.bossOn=1}if(B.panic||B.mock){/* the mockery answers the panic: if the one who would panic is already down, there is nobody left to mock */s.panicSet=null;s.said.archPanic=1;const pv=!B.panic||s.actors.some(a=>a.kind&&a.name===B.panic.who&&!a.dead);s.panicQ=[...(B.panic?B.panic.lines.map(l=>({who:B.panic.who,l})):[]),...(B.mock&&pv?B.mock.lines.map(l=>({last:1,l})):[])];s.panicNext=0}}
 /* each named character calls their own retreat when beaten; a battle's own line for them (B.fall) still comes first */
 const FALL_OF={
  wanderer:['Not here. I have somewhere to be.','I have outrun worse. I will outrun this.'],
  orion:['Pull back! Nobody gets left behind!','I have retreated before. It is how I ended a war.'],
  orionY:['Fall back, Tom! We regroup and go again!','Not today... but this war is not over.'],
  orionE:['Fall back to the beacon! I am not finished.','One eye was a fair price. I will not pay with the other. Fall back!'],
  thomasY:['Commander, I’m falling back! I’m sorry!','I’ll do better next time, Commander, I swear it!'],
  thomas:['Fall back in good order. Order, above all.','This is not a defeat. It is a correction.'],
  hawthorneC:['My lord... I have failed you.','The Catharsis will remake me. I will be back.'],
  malia:['Two paces back and regroup. That is not a retreat, that is a plan.','Behind schedule. Everyone, back to the second line.'],
  james:['The tide goes out. It always comes back in.','Pull back. I will keep you warm another day.'],
  nico:['Luck’s turned, sweetheart. I’m cashing out.','The house wins this round. I’ll be back for my stake.'],
  darius:['Fall back. We rebuild. We always rebuild.','Pull back to the line. The Federation outlasts this.'],
  croxian:['Companies, fall back in order! Hawthorne will hear of this.','Pull back! I will not waste one soldier on a lost field.'],
  josiah:['Federation Command, fall back. I give that order once.','Pull back. I have sent enough of them to die today.'],
  josiah2:['Fall back! My father never lost ground he could not retake.','Pull back on my order! We hold the next line.'],
  hak:['I hear the field turning. We withdraw.','The Chompy Empire bends. It does not break. Fall back.'],
  vishara:['Eris withdraws. It does not forget.','I swore an oath to return. I will keep it.'],
  khazglar:['Back to the forge. I will hammer out the dents.','This armour needs mending. Fall back!'],
  charon:['Retreat protocol engaged.','Damage exceeds tolerance. Returning to station.'],
  kizna:['The probability of success is\u2026 let\u2019s not talk about the probability.','Sorry! Falling back. My plating\u2019s more dented than I said.'],
  nyrexia:['Fall back! Eris needs me alive more than brave.','Not like this... not where Alexia can see.'],
  alexia:['Withdraw! A queen does not die in the snow.','Fall back to the citadel. Someone will pay for this.'],
  draven:['Fall back! My prince’s armour will not be scratched here.','You have not beaten the disciple of Sevirrus. You have delayed him.'],
  traveller:['How interesting. I will remember you.','You have earned a retreat from me. Very few have.'],
  zark:['The core is patient. So am I.','Fall back, broods. The galaxy will still be here.'],
  warden:['Sentinel damaged... withdrawing to the line...','The Pact... holds the next line...'],
  talina:['¡Retirada! Fall back, all of you!','Bien jugado. But this is not finished.'],
  ines:['Talina! I’m pulling back!','Lo siento... fall back, fall back!'],
  hunter:['The hunt pauses. It does not end.','The Bear will send another.']};Object.assign(FALL_OF,typeof XFALL!=='undefined'?XFALL:{});
 function die(v,from){if(s.target===v)s.targetT=Math.min(s.targetT,1.1);/* the beaten officer's panel shows the empty bar, then goes */v.hp=0;v.dead=.001;v.vy=Math.max(v.vy,3);v.air=Math.max(v.air,.01);const W1=mk(v.side),L1=mk(from&&from.side!==v.side&&s[mk(from.side)]!==undefined?from.side:(v.side==='b'?'r':'b'));
  if(from===s.p){s.ko++;s.lvl=Math.min(20,1+Math.floor(s.ko/25));if(s.ko%100===0)note({t:s.ko+' K.O.s!',c:'b'});if(1+Math.floor((s.ko-1)/25)<s.lvl&&s.lvl<=20){s.big={t:'LEVEL UP',k:0};sfx('lvl');s.p.max=760*(1+.04*(s.lvl-1));s.p.hp=Math.min(s.p.max,s.p.hp+60)}}
  s[L1]=clamp(s[L1]+.0016,.05,1);s[W1]=clamp(s[W1]-.0016,.05,1);sfx('ko');
  if(v.kind===1){lift(v.sq,v.sub?-1:-2);if(from&&from.side!==v.side)lift(from.sq,1);
   if(v.lead){const seen=new Set();for(const q of s.squads){const t=topQ(q);if(!t||t.mo==null||seen.has(t))continue;seen.add(t);if(t!==topQ(v.sq))lift(t,t.side===v.side?-1:1)}}
   const sw=v.sub?.05:.12;s[L1]=clamp(s[L1]+sw,.05,1);s[W1]=clamp(s[W1]-sw,.05,1);if(from===s.p)s.kills++;sfx('gong');
   /* generic officers fall in silence; only Pike and the named characters call the retreat */if(!generic(v.model)||v.name==='Rowan Pike'||(B.talk||[]).includes(v.name)){const fl=B.fall&&B.fall[v.name]?[].concat(B.fall[v.name]):FALL_OF[v.model]||FALL[v.side===s.p.side?'mine':v.army]||FALL.mine;say(v,fl[(Math.random()*fl.length)|0])}note(nm(v),' has been defeated!');
   if(v.side!==s.p.side&&Math.random()<s.D.drop)s.items.push({x:v.x,z:v.z,y:v.gy,big:1});
   if(from===s.p&&!(v.lead&&v.side!==s.p.side)){const l=dl('ko');if(l)say(s.p,l)}
   /* a fallen leader's force does not scatter: the next officer in charge takes it over. The men keep their old leader's name on top of their panel */
   {const h=heirOf(v.sq);if(h)takeOver(v.sq,h,v);else for(const m of v.sq.men)if(!m.dead)m.rout=1}
   if(v.side!==s.p.side){/* B.bossWith: commanders who must be down as well as the last boss, in either order */const withLeft=()=>(B.bossWith||[]).filter(n=>{const a=s.actors.find(q=>q.kind===1&&q.name===n);return a&&!a.dead}),lastDown=()=>!!B.bossLast&&(s.arrived||[]).includes(B.bossLast)&&!s.actors.some(a=>isLast(a)&&!a.dead);if(B.bossLast&&isLast(v)){const w=withLeft();if(w.length)note({t:w.join(' and '),c:'r'},' still stand'+(w.length>1?'':'s')+'!');else finish(true,B.bossWin||v.name+' has been defeated.')}else if(B.bossWith&&B.bossWith.includes(v.name)&&lastDown()&&!withLeft().length)finish(true,B.bossWin||v.name+' has been defeated.');else if(B.bosses&&B.bosses.includes(v.name)){const left=B.bosses.filter(n=>{const a=s.actors.find(q=>q.kind===1&&q.name===n);return a&&!a.dead});if(!left.length){/* B.bossLast: one more commander comes onto the field once every boss is down, speaks his B.meet lines at once, and is the one to beat */const u=B.bossLast&&B.units.find(z=>z.name===B.bossLast);if(u&&s.late.includes(u)){lastArrives(u);}else finish(true,B.bossWin||(B.bosses.join(' and ')+' have been defeated.'))}else note({t:left.join(' and '),c:'r'},' still stand'+(left.length>1?'':'s')+'!')}else if(v.lead&&!B.bosses&&B.win!=='goal')finish(true,B.leadWin||v.name+' has been defeated.')}}
  if(v.kind===0&&from===s.p&&Math.random()<.025*s.D.drop)s.items.push({x:v.x,z:v.z,y:v.gy});
  if(v.kind===2)finish(false,v.name+' has fallen.')}

 /* ----- the player ----- */
 function input(){const p=Object.assign({mx:0,my:0},(()=>{const P=[...(navigator.getGamepads?.()||[])].find(Boolean);if(!P)return{};const b=i=>!!P.buttons[i]?.pressed,ax=P.axes;let mx=ax[0]||0,my=-(ax[1]||0);if(Math.hypot(mx,my)<.25)mx=my=0;if(b(14))mx=-1;if(b(15))mx=1;if(b(12))my=1;if(b(13))my=-1;return{mx,my,atk:b(2)||b(0),chg:b(3),mus:b(1),cl:b(4)||b(6),cr:b(5)||b(7),pause:b(9),sel:b(8)}})());
  const now2={};for(const k of['atk','chg','mus','pause','sel'])now2[k]=p[k]&&!padWas[k];for(const k of['atk','chg','mus','pause','cl','cr','sel'])padWas[k]=p[k];
  let mx=p.mx+(keys.r?1:0)-(keys.l?1:0),my=p.my+(keys.f?1:0)-(keys.b?1:0);if(stick){mx+=stick.dx;my+=stick.dy}const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}
  const e={mx,my,atk:hit.atk||now2.atk||tbt.atk,chg:hit.chg||now2.chg||tbt.chg,mus:hit.mus||now2.mus||tbt.mus,pause:hit.pause||now2.pause||tbt.pause,cam:(keys.cr||p.cr?1:0)-(keys.cl||p.cl?1:0),
   /* orders: 1 to 5 on the keyboard or the touch order buttons; the pad's Select gives the next order in turn */
   ord:[1,2,3,4,5].find(i=>hit['o'+i]||tbt['o'+i])||(now2.sel?'next':0),ordMenu:!!tbt.ord};hit={};tbt={};return e}
 function player(dt,I){const p=s.p,a=p.act,st=p.style;if(p.dead)return;
  const cy=s.camYaw,f=[Math.sin(cy),Math.cos(cy)],r=[-Math.cos(cy),Math.sin(cy)],dx=f[0]*I.my+r[0]*I.mx,dz=f[1]*I.my+r[1]*I.mx,m=Math.hypot(dx,dz);
  if(I.mus&&s.gauge>=100&&s.latent<=0&&!p.down){s.latent=2.8;s.lpT=0;s.lpTick=0;s.lpN=0;p.act=null;p.hurt=0;p.trail.length=0;sfx('latent');note({t:p.name,c:p.side},' unleashes ',{t:st.lp,c:'g'},'!');{const l=dl('latent');if(l)say(p,l)}s.flashK=.5;s.big={t:st.lp.toUpperCase(),k:0}}
  if(s.latent>0){s.latent-=dt;s.lpT+=dt;s.gauge=Math.max(0,100*s.latent/2.8);latent(dt,dx,dz,m);if(s.latent<=0){s.latent=0;latentEnd()}return}
  if(p.hurt>0||p.down||p.frz>0){p.ry=p.yaw;p.rp=0;return}
  if(I.atk){if(!a)begin('n',0,dx,dz,m);else if(a.k==='n'&&a.t>a.d*.35&&a.i<3)p.queue=1}
  if(I.chg&&(!a||(a.k==='n'&&a.t>a.d*.4))){begin('c',0,dx,dz,m)}
  if(p.act){const A=p.act;A.t+=dt;const k=A.t/A.d;p.rp=0;p.mv=0;
   if(A.k==='n'){const h=st.hits[A.i],sw=h.sw||[0,0];p.ry=p.yaw+lerp(sw[0],sw[1],sstep(0,.75,k));
    if(k<.45&&h.lunge)step(p,Math.sin(p.yaw)*dt*h.lunge,Math.cos(p.yaw)*dt*h.lunge);
    if(!A.hit&&k>h.at){A.hit=1;sfx('swing');land(h)}
    if(!h.proj&&!h.nova)trailAdd(p,p.R*(h.r||1));
    if(k>=1){if(p.queue&&A.i<3){p.queue=0;begin('n',A.i+1,dx,dz,m)}else{p.act=null;p.queue=0}}}
   else charge(A,k,dt);
   return}
  /* running */
  if(m>.08){const sp=p.run*Math.min(1,m);step(p,dx/m*sp*dt,dz/m*sp*dt);turn(p,Math.atan2(dx,dz),dt*12);p.mv=sp}else p.mv=0;p.ry=p.yaw;p.rp=0}
 function begin(k,i,dx,dz,m){const p=s.p;if(m>.2)p.yaw=Math.atan2(dx,dz);else{const t=nearestFoe(p,7);if(t)p.yaw=face(p,t)}const h=p.style.hits[i];p.act={k,i,t:0,d:k==='c'?.72:p.dur*(h.long||1),hit:0,got:new Set()};p.queue=0;p.trail.length=0}
 function trailAdd(p,r){p.trail.push({x:p.x,y:p.gy,z:p.z,a:p.ry,r,t:s.t});while(p.trail.length&&s.t-p.trail[0].t>.18)p.trail.shift()}
 /* a strike lands: a swing, bolts, or a ring of ice */
 function land(h){const p=s.p,st=p.style;
  if(h.proj){const q=h.proj;for(let i=0;i<q.n;i++){const ang=p.yaw+(i-(q.n-1)/2)*q.spread;if(q.luck)lucky(ang,q.speed,p.dmg*q.mul*lvlK());else shoot(p,ang,q.speed,p.dmg*q.mul*lvlK(),{frz:q.frz,col:st.col,big:q.big,life:q.big?.7:.55})}{const sb=STYLE_BASE[STYLE_OF[p.model]]||STYLE_OF[p.model];if(sb==='gun'||sb==='imperarch'||sb==='rifle')sfx('shot')};fx('flash',p.x+Math.sin(p.yaw)*.9,p.gy+1.3,p.z+Math.cos(p.yaw)*.9,{s:.45,life:.15,col:st.col.map(v=>v*.6)});return}
  if(h.nova){strikeAt(p.x,p.z,h.nova.r,h.nova.mul,{kb:h.kb,up:h.up,frz:h.nova.frz});fx('ring',p.x,p.gy,p.z,{r:h.nova.r*1.3,life:.45,col:st.col});if((st===STYLE.frost||st===STYLE.blackice))ice(p.x,p.z,h.nova.r,10);else fx('flash',p.x,p.gy+1,p.z,{s:1.4,life:.2,col:st.col});return}
  strike(p.R*(h.r||1),h.arc,h.mul,{kb:h.kb,up:h.up});
  if(h.shell)for(let i=0;i<h.shell.n;i++){const d=h.shell.d*(i+1);shell(p.x+Math.sin(p.yaw)*d,p.z+Math.cos(p.yaw)*d,.45+i*.14,h.shell.r,h.shell.mul)}}
 /* Lady Luck: most shots are shots; some pay half again; a few pay triple, in gold */
 function lucky(ang,sp,dmg){const p=s.p,r=Math.random(),m=r<.15?3:r<.5?1.5:1;shoot(p,ang,sp,dmg*m,{col:m===3?[1.7,1.35,.3]:p.style.col,big:m===3,life:m===3?.75:.55});
  if(m===3){fx('flash',p.x+Math.sin(ang)*.9,p.gy+1.3,p.z+Math.cos(ang)*.9,{s:.8,life:.18,col:[1.7,1.35,.3]});if(s.t-(s.luckT||-9)>6){s.luckT=s.t;note({t:'Lucky shot!',c:'g'})}}}
 /* one of Malia's shells: a warning ring, the shell coming in, then the blast */
 function shell(x,z,delay,R,mul){const y=s.F.ground(x,z),col=[1.4,.62,.25];fx('ring',x,y,z,{r:R,life:delay,col});s.fx.push({kind:'meteor',x,y,z,t:0,life:delay,col:[1.1,.9,.7]});
  s.pend.push({at:s.t+delay,fn:()=>{strikeAt(x,z,R,mul*lvlK(),{up:6});fx('flash',x,y+.6,z,{s:2.4,life:.25,col});fx('puff',x,y+.3,z,{s:2.4,life:.8});s.shake=Math.max(s.shake,.12);sfx('hit')}})}
 /* allies near the player fire at the nearest enemy: Thomas's command */
 function volley(r,mul){const p=s.p;let n=0;for(const a of s.actors){if(n>=12||a.kind!==0||a.dead||a.side!==p.side||dist(a,p)>r)continue;const t=nearestFoe(a,24);if(!t)continue;n++;const ang=face(a,t);a.yaw=ang;a.aim=.45;shoot(a,ang,30,p.dmg*mul*lvlK(),{col:p.style.col,life:.85})}if(n)sfx('shot');return n}
 /* Darius heals himself and everyone of his side near him */
 function mend(r,k){const p=s.p;for(const a of s.actors)if(!a.dead&&a.side===p.side&&dist(a,p)<r){a.hp=Math.min(a.max,a.hp+a.max*k);if(a.kind)fx('glow',a.x,a.y+1.6,a.z,{s:.5,life:.5,col:p.style.col})}}
 const lvlK=()=>1+.04*(s.lvl-1);
 /* the charge attack, different for each style */
 function charge(A,k,dt){const p=s.p,st=p.style,sn=STYLE_BASE[STYLE_OF[p.model]]||STYLE_OF[p.model]||'trooper';
  if(sn==='scythe'){p.ry=p.yaw+sstep(0,.9,k)*9.42;if(!A.hit&&k>.3){A.hit=1;sfx('swing');strike(p.R*1.3,7,1.3,{kb:7,up:7.5});fx('ring',p.x,p.gy,p.z,{r:p.R*2,life:.45,col:st.col})}if(A.hit===1&&k>.75){A.hit=2;sfx('swing');strike(p.R*1.35,7,1.0,{kb:8,up:5})}trailAdd(p,p.R*1.3)}
  else if(sn==='knife'||sn==='trooper'||sn==='grinder'){/* a dash that hits everyone on the way */p.ry=p.yaw;if(k<.6){step(p,Math.sin(p.yaw)*dt*(sn==='knife'?15:11),Math.cos(p.yaw)*dt*(sn==='knife'?15:11));if(sn==='knife'&&Math.random()<.5)ghost(p,.25)}
   near(p.x,p.z,2.1,v=>{if(v.side===p.side||v.dead||A.got.has(v))return;A.got.add(v);if(hurt(v,p.dmg*1.1*lvlK(),p,{kb:sn==='knife'?4:8,up:sn==='knife'?5:3}))fx('spark',v.x,v.y+1.2,v.z,{s:.7,life:.2,col:st.col})});if(!A.hit&&k>.05){A.hit=1;sfx('swing')}if(sn==='knife')trailAdd(p,1.6)}
  else if(sn==='royal'){p.ry=p.yaw;if(!A.hit&&k>.5){A.hit=1;sfx('gong');strike(p.R*1.9,.75,1.4,{kb:8,up:7});for(let i=1;i<5;i++){const x=p.x+Math.sin(p.yaw)*i*1.6,z=p.z+Math.cos(p.yaw)*i*1.6;fx('ring',x,s.F.ground(x,z),z,{r:2+i*.4,life:.3+i*.06,col:st.col})}s.shake=.3}}
  else if(sn==='reactor'){/* the reactor vents: a burst that throws everyone back, and a little life back into him */p.ry=p.yaw;if(!A.hit&&k>.42){A.hit=1;sfx('gong');strikeAt(p.x,p.z,5.6,1.3,{kb:8,up:4});fx('ring',p.x,p.gy,p.z,{r:7,life:.5,col:st.col});fx('flash',p.x,p.gy+1.3,p.z,{s:2.6,life:.3,col:st.col});p.hp=Math.min(p.max,p.hp+p.max*.04);s.shake=.3}}
  else if(sn==='tactic'){/* she raises her arm and the guns answer: five shells, on her mark */p.ry=p.yaw;if(!A.hit&&k>.5){A.hit=1;sfx('ok');const f=[Math.sin(p.yaw),Math.cos(p.yaw)],r=[f[1],-f[0]];for(const[a,b]of[[4,0],[8,0],[12,0],[7,-3.5],[7,3.5]])shell(p.x+f[0]*a+r[0]*b,p.z+f[1]*a+r[1]*b,.55+a*.03,3,1.35)}}
  else if(sn==='imperarch'){/* he points, and every rifle near him fires */p.ry=p.yaw;if(!A.hit&&k>.45){A.hit=1;const n=volley(18,.5);shoot(p,p.yaw,36,p.dmg*1.3*lvlK(),{col:st.col,big:1,life:.8});sfx('shot');if(n&&s.t-(s.cmdT||-9)>8){s.cmdT=s.t;note({t:p.name,c:p.side},': ',{t:'Fire!',c:'g'})}}}
  else if(sn==='hammer'){/* he leaps and brings the hammer down: everything in front is thrown into the air */p.ry=p.yaw;if(k<.45)step(p,Math.sin(p.yaw)*dt*7,Math.cos(p.yaw)*dt*7);if(!A.hit&&k>.52){A.hit=1;sfx('gong');const x=p.x+Math.sin(p.yaw)*2,z=p.z+Math.cos(p.yaw)*2;strikeAt(x,z,4.6,1.5,{up:7,kb:6});fx('ring',x,s.F.ground(x,z),z,{r:6,life:.45,col:st.col});fx('puff',x,s.F.ground(x,z)+.3,z,{s:2.6,life:.7});s.shake=.35}}
  else if(sn==='rifle'){/* three grenades, thrown in a fan */p.ry=p.yaw;if(!A.hit&&k>.5){A.hit=1;sfx('swing');const f=[Math.sin(p.yaw),Math.cos(p.yaw)],r=[f[1],-f[0]];for(const[a,b]of[[8,0],[6.5,-3],[6.5,3]])shell(p.x+f[0]*a+r[0]*b,p.z+f[1]*a+r[1]*b,.6,3.2,1.3)}}
  else if(sn==='gun'){/* a sliding dash, then she fans the hammer */p.ry=p.yaw;if(k<.4)step(p,Math.sin(p.yaw)*dt*10,Math.cos(p.yaw)*dt*10);if(!A.hit&&k>.45){A.hit=1;sfx('shot');for(let i=0;i<7;i++)lucky(p.yaw+(i-3)*.12,32,p.dmg*.6*lvlK())}}
  else if(sn==='bulwark'){/* the shield comes down like a wall: everyone in front is thrown back, everyone behind is mended */p.ry=p.yaw;if(k<.35)step(p,Math.sin(p.yaw)*dt*6,Math.cos(p.yaw)*dt*6);if(!A.hit&&k>.45){A.hit=1;sfx('gong');strike(p.R*1.7,1.0,1.1,{kb:10,up:2});mend(9,.08);fx('ring',p.x,p.gy,p.z,{r:9,life:.5,col:st.col});s.shake=.25}}
  else if(sn==='blade'){/* an overhead cut that sends a crescent of light ahead */p.ry=p.yaw;if(!A.hit&&k>.48){A.hit=1;sfx('gong');strike(p.R*1.7,.85,1.45,{kb:8,up:6.5});for(const o of[-.18,0,.18])shoot(p,p.yaw+o,26,p.dmg*1.0*lvlK(),{col:st.col,big:1,life:.6});fx('flash',p.x+Math.sin(p.yaw)*1.2,p.gy+1.3,p.z+Math.cos(p.yaw)*1.2,{s:1.2,life:.2,col:st.col});s.shake=.25}trailAdd(p,p.R*1.2)}
  else if((sn==='frost'||sn==='blackice')){p.ry=p.yaw;if(!A.hit&&k>.55){A.hit=1;sfx('gong');strikeAt(p.x,p.z,5.6,1.2,{kb:4,up:7,frz:1.5});fx('ring',p.x,p.gy,p.z,{r:7,life:.5,col:st.col});ice(p.x,p.z,5.6,16)}}
  if(k>=1)p.act=null}
 function strike(R,arc,mul,o){const p=s.p;let n=0;near(p.x,p.z,R+.6,v=>{if(v.side===p.side||v.dead)return;let d=face(p,v)-p.yaw;d=Math.abs(Math.atan2(Math.sin(d),Math.cos(d)));if(arc<6&&d>arc&&dist(p,v)>1)return;
   const dmg=p.dmg*mul*lvlK()*(.9+Math.random()*.2);if(hurt(v,dmg,p,o)){n++;if(n<6)fx('spark',v.x,v.y+1.2,v.z,{s:.7,life:.22,col:p.style.col})}});
  if(n){sfx('hit');if(s.latent<=0)s.hitStop=.035}return n}
 function strikeAt(x0,z0,R,mul,o){const p=s.p;let n=0;near(x0,z0,R,v=>{if(v.side===p.side||v.dead)return;const dx=v.x-x0,dz=v.z-z0,l=Math.hypot(dx,dz)||1;
   if(hurt(v,p.dmg*mul*lvlK()*(.9+Math.random()*.2),p,{kb:0,up:o.up}))n++;if(o.kb){v.vx=dx/l*o.kb;v.vz=dz/l*o.kb}if(o.frz&&!v.dead)v.frz=Math.max(v.frz||0,o.frz)});if(n)sfx('hit');return n}
 function shoot(a,ang,sp,dmg,o={}){s.bolts.push({x:a.x+Math.sin(ang)*.7,y:a.gy+1.3,z:a.z+Math.cos(ang)*.7,vx:Math.sin(ang)*sp,vz:Math.cos(ang)*sp,side:a.side,life:o.life||.9,from:a,dmg,...o})}
 const ice=(x,z,R,n)=>{for(let i=0;i<n;i++){const a=i/n*6.2832+Math.random()*.3,r=R*(.5+Math.random()*.5);fx('shard',x+Math.sin(a)*r,s.F.ground(x+Math.sin(a)*r,z+Math.cos(a)*r),z+Math.cos(a)*r,{life:.9,s:.5+Math.random()*.5})}};
 const ghost=(a,life=.4)=>{s.fx.push({kind:'ghost',a:{model:a.model,x:a.x,y:a.y,z:a.z,ry:a.ry,rp:a.rp,style:a.style,act:a.act&&{...a.act},kind:a.kind,mv:a.mv,walk:a.walk},t:0,life,col:a.style.col})};
 /* Latent Power: 2.8 seconds that belong to the style */
 function latent(dt,dx,dz,m){const p=s.p,st=p.style,sn=STYLE_BASE[STYLE_OF[p.model]]||STYLE_OF[p.model]||'trooper',T=s.lpT;s.lpTick-=dt;
  const move=k=>{if(m>.1){step(p,dx/m*p.run*k*dt,dz/m*p.run*k*dt);turn(p,Math.atan2(dx,dz),dt*4)}};
  if(sn==='scythe'){p.ry+=dt*19;move(.55);if(s.lpTick<=0){s.lpTick=.13;sfx('swing');strike(p.R*1.45,7,.75,{kb:3})}trailAdd(p,p.R*1.4);
   if(Math.random()<.6)fx('glow',p.x+(Math.random()-.5)*3,p.gy+Math.random()*3.5,p.z+(Math.random()-.5)*3,{s:.5,life:.5,col:st.col})}
  else if(sn==='knife'){/* step from foe to foe faster than the eye */if(s.lpTick<=0){s.lpTick=.22;let t=null,d=12;near(p.x,p.z,12,v=>{if(v.side===p.side||v.dead||v.lpHit===s.lpN)return;const q=dist(p,v);if(q<d){d=q;t=v}});
    ghost(p,.5);if(t){const a=face(t,p)+Math.PI;const[nx,nz]=s.F.free(t.x+Math.sin(a)*1.2,t.z+Math.cos(a)*1.2);p.x=nx;p.z=nz;p.yaw=p.ry=face(p,t);t.lpHit=s.lpN}else{step(p,Math.sin(p.yaw)*4,Math.cos(p.yaw)*4)}
    s.lpN++;sfx('swing');strike(2.8,7,1.5,{kb:5,up:4});fx('flash',p.x,p.gy+1.2,p.z,{s:.8,life:.16,col:st.col.map(v=>v*.6)})}p.ry=p.yaw+Math.sin(T*30)*.5;trailAdd(p,1.8)}
  else if(sn==='trooper'){/* turning in place, emptying every magazine */p.ry+=dt*7;p.yaw=p.ry;if(s.lpTick<=0){s.lpTick=.06;sfx('shot');for(const o of[0,Math.PI])shoot(p,p.ry+o,30,p.dmg*.55*lvlK(),{col:st.col,life:.6})}}
  else if(sn==='royal'){/* the stars of Shakhak come down */p.ry=p.yaw;move(.3);if(s.lpTick<=0){s.lpTick=.15;let t=null;const list=[];near(p.x,p.z,11,v=>{if(v.side!==p.side&&!v.dead)list.push(v)});t=list[(Math.random()*list.length)|0];
    const a=Math.random()*6.28,r=2+Math.random()*8,x=t?t.x:p.x+Math.sin(a)*r,z=t?t.z:p.z+Math.cos(a)*r,y=s.F.ground(x,z);s.fx.push({kind:'meteor',x,y,z,t:0,life:.38,col:st.col});
    s.pend.push({at:s.t+.38,fn:()=>{strikeAt(x,z,2.5,1.3,{up:6});fx('ring',x,y,z,{r:3.2,life:.35,col:st.col});fx('flash',x,y+.5,z,{s:2,life:.25,col:st.col});s.shake=.15;sfx('hit')}})}}
  else if(sn==='blade'){/* the sword wheels round him and throws arcs of light in every direction */p.ry+=dt*15;move(.5);if(s.lpTick<=0){s.lpTick=.14;s.lpN++;sfx('swing');strike(p.R*1.5,7,.85,{kb:3.5});for(let i=0;i<3;i++)shoot(p,p.ry+i*2.094,24,p.dmg*.6*lvlK(),{col:st.col,big:1,life:.5})}trailAdd(p,p.R*1.4)}
  else if(sn==='reactor'){/* the reactor overloads and drags the whole field into him */p.ry+=dt*3;if(s.lpTick<=0){s.lpTick=.25;s.lpN++;sfx('hit');strikeAt(p.x,p.z,10,.55,{kb:-9});fx('ring',p.x,p.gy,p.z,{r:10-s.lpN*.7,life:.3,col:st.col})}
   if(Math.random()<.8)fx('glow',p.x+(Math.random()-.5)*6,p.gy+.5+Math.random()*2.5,p.z+(Math.random()-.5)*6,{s:.4,life:.4,col:st.col})}
  else if(sn==='tactic'){/* every gun in range, on every enemy she can see, on schedule */move(.35);if(s.lpTick<=0){s.lpTick=.18;const list=[];near(p.x,p.z,15,v=>{if(v.side!==p.side&&!v.dead)list.push(v)});const t=list[(Math.random()*list.length)|0],a=Math.random()*6.28,r=3+Math.random()*9;shell(t?t.x:p.x+Math.sin(a)*r,t?t.z:p.z+Math.cos(a)*r,.4,2.8,1.1)}}
  else if(sn==='imperarch'){/* the decree: he fires piercing rounds at whoever is nearest, and his soldiers fire with him */p.ry=p.yaw;if(s.lpTick<=0){s.lpTick=.16;s.lpN++;const t=nearestFoe(p,22);if(t)p.yaw=p.ry=face(p,t);shoot(p,p.yaw+(Math.random()-.5)*.06,38,p.dmg*.9*lvlK(),{col:st.col,big:1,life:.8});sfx('shot');if(s.lpN%3===0)volley(22,.45)}}
  else if(sn==='hammer'){/* the forge of Olympus: slam after slam, each ring wider than the last */move(.25);p.ry=p.yaw;if(s.lpTick<=0){s.lpTick=.42;s.lpN++;const R=3+s.lpN*.9;sfx('gong');strikeAt(p.x,p.z,R,.85,{up:6,kb:5});fx('ring',p.x,p.gy,p.z,{r:R*1.25,life:.4,col:st.col});fx('puff',p.x,p.gy+.3,p.z,{s:2,life:.6});s.shake=.25}}
  else if(sn==='grinder'){/* a halo of cutters, spinning faster and faster */p.ry+=dt*(14+T*6);move(.6);if(s.lpTick<=0){s.lpTick=.1;sfx('swing');strike(p.R*1.35,7,.6,{kb:2.5})}trailAdd(p,p.R*1.3);if(Math.random()<.7)fx('spark',p.x+(Math.random()-.5)*3,p.gy+.6+Math.random()*1.5,p.z+(Math.random()-.5)*3,{s:.5,life:.25,col:st.col})}
  else if(sn==='rifle'){/* the final order: he fires on whoever is nearest, every rifle near him fires with him, and grenades go into the thick of them */p.ry=p.yaw;move(.25);if(s.lpTick<=0){s.lpTick=.12;s.lpN++;const t=nearestFoe(p,22);if(t)p.yaw=p.ry=face(p,t);shoot(p,p.yaw+(Math.random()-.5)*.08,38,p.dmg*.6*lvlK(),{col:st.col,life:.7});if(s.lpN%2)sfx('shot');
    if(s.lpN%4===0)volley(20,.4);if(s.lpN%5===0){const list=[];near(p.x,p.z,15,v=>{if(v.side!==p.side&&!v.dead)list.push(v)});const v=list[(Math.random()*list.length)|0];if(v)shell(v.x,v.z,.45,3.2,1.2)}}}
  else if(sn==='gun'){/* both guns, every way at once, and luck on every shot */p.ry+=dt*9;p.yaw=p.ry;move(.4);if(s.lpTick<=0){s.lpTick=.06;s.lpN++;const list=[];near(p.x,p.z,14,v=>{if(v.side!==p.side&&!v.dead)list.push(v)});const t=list[(Math.random()*list.length)|0];lucky(t?face(p,t):p.ry+(s.lpN%2)*Math.PI,32,p.dmg*.5*lvlK());if(s.lpN%2)sfx('shot')}}
  else if(sn==='bulwark'){/* a dome of hard light: those inside are mended, those at its edge are thrown out */move(.25);if(s.lpTick<=0){s.lpTick=.4;mend(7,.035);sfx('hit');strikeAt(p.x,p.z,6.5,.6,{kb:8,up:2});fx('ring',p.x,p.gy,p.z,{r:7,life:.4,col:st.col})}
   if(Math.random()<.7){const a=Math.random()*6.28,e=Math.random()*1.5;fx('glow',p.x+Math.sin(a)*6.5*Math.cos(e),p.gy+Math.sin(e)*5,p.z+Math.cos(a)*6.5*Math.cos(e),{s:.45,life:.5,col:st.col})}}
  else{/* the winter of Eris spreads out in rings */p.ry=p.yaw;if(s.lpTick<=0){s.lpTick=.5;s.lpN++;const R=2.5+s.lpN*1.8;sfx('gong');strikeAt(p.x,p.z,R,.8,{up:0,frz:3});fx('ring',p.x,p.gy,p.z,{r:R*1.25,life:.5,col:st.col});ice(p.x,p.z,R,14+s.lpN*4)}
   if(Math.random()<.7)fx('glow',p.x+(Math.random()-.5)*2,p.gy+.5+Math.random()*2.5,p.z+(Math.random()-.5)*2,{s:.35,life:.6,col:[.7,.9,1.3]})}}
 function latentEnd(){const p=s.p,st=p.style,sn=STYLE_BASE[STYLE_OF[p.model]]||STYLE_OF[p.model]||'trooper';s.shake=.5;sfx('gong');fx('flash',p.x,p.y+1.2,p.z,{s:3,life:.4,col:st.col});
  if((sn==='frost'||sn==='blackice')){/* everything frozen shatters */near(p.x,p.z,16,v=>{if(v.side!==p.side&&!v.dead&&v.frz>0){v.frz=0;hurt(v,p.dmg*2.2*lvlK(),p,{up:6});ice(v.x,v.z,1.2,5)}});fx('ring',p.x,p.gy,p.z,{r:16,life:.6,col:st.col})}
  else if(sn==='gun'){/* the last coin: heads, the jackpot; tails, still a fine night */const win=Math.random()<.5;strike(win?8.5:6.5,7,win?3:1.6,{kb:9,up:7});fx('ring',p.x,p.gy,p.z,{r:win?10:7,life:.6,col:win?[1.7,1.35,.3]:st.col});note({t:win?'Jackpot!':'Close enough.',c:'g'})}
  else if(sn==='reactor'){/* everything he dragged in, he throws away */strikeAt(p.x,p.z,8,2.3,{kb:11,up:8});fx('ring',p.x,p.gy,p.z,{r:11,life:.6,col:st.col});fx('flash',p.x,p.gy+1.3,p.z,{s:5,life:.4,col:st.col})}
  else if(sn==='bulwark'){/* the dome bursts outward, and the last of its light mends */strike(8,7,1.8,{kb:12,up:5});mend(10,.1);fx('ring',p.x,p.gy,p.z,{r:11,life:.6,col:st.col})}
  else if(sn==='trooper'){/* three grenades into the thick of them */const list=[];near(p.x,p.z,14,v=>{if(v.side!==p.side&&!v.dead)list.push(v)});for(let i=0;i<3;i++){const v=list[(Math.random()*list.length)|0],x=v?v.x:p.x+(Math.random()-.5)*10,z=v?v.z:p.z+(Math.random()-.5)*10;s.pend.push({at:s.t+.35+i*.18,fn:()=>{strikeAt(x,z,4,1.6,{up:7});fx('ring',x,s.F.ground(x,z),z,{r:5,life:.45,col:[1.3,.6,.25]});fx('flash',x,s.F.ground(x,z)+1,z,{s:3,life:.3,col:[1.3,.7,.3]});s.shake=.3;sfx('gong')}})}}
  else{strike(7.5,7,2,{kb:9,up:7});fx('ring',p.x,p.gy,p.z,{r:9,life:.6,col:st.col})}}

 /* ----- everyone else ----- */
 /* battles are announced between leaders only: when a sub officer engages, it is their leader who has begun battle */
 const chiefOf=a=>{const n=a.sq&&a.sq.cmd;if(!n||n===a.name)return a;return s.actors.find(v=>v.kind&&v.side===a.side&&v.name===n)||(s.late.some(v=>v.name===n)?a:null)};
 /* ---------- orders: when you command the battle (your unit leads it), your whole force does as you say ----------
    s.order: 0 until you give one (everyone fights as they would on their own), then 1 to 5 as ORDERS. Each officer keeps a
    place of its own in the order (q.oj), so they spread out round you or the camp instead of piling onto one spot */
 const ORDERS=[{n:'ADVANCE',say:'All forces, advance! Take the fight to them!'},{n:'FOLLOW ME',say:'Follow me! Stay with me!'},
  {n:'FOLLOW BACK',say:'Fall in behind me, and keep back!'},{n:'CAPTURE BEACONS',say:'Take the beacons! Every one of them!'},
  {n:'RETURN TO MAIN CAMP',say:'Back to the main camp! Hold it!'}];
 const canOrder=()=>!!(s&&s.p&&s.p.sq&&s.p.sq.u&&s.p.sq.u.lead&&!s.end);
 /* the officers who take your orders: every unit on your side but your own, the beacon guards and anyone making a run for the way out */
 const ordered=q=>!!s.order&&q!==s.p.sq&&q.side===s.p.side&&!q.guard&&q.o&&q.o.kind===1&&!(s.runner&&s.runner.q===q);
 function order(n){const p=s.p;if(!canOrder()){if(!s.said.noOrd){s.said.noOrd=1;note('Only the commander of this battle can give orders.')}return}
  if(n==='next')n=(s.order||0)%ORDERS.length+1;
  if(n===4){if(!s.beacons.length){note('There are no beacons on this field.');sfx('back');return}if(!s.beacons.some(b=>b.own!==p.side)){note('Every beacon is already ours.');sfx('back');return}}
  const O=ORDERS[n-1];s.order=n;s.said.allB=0;
  s.squads.filter(ordered).forEach((q,j)=>{q.oj=j;q.wait=0;q.leash=0;q.back=0;q.cmdr=false;q.rp=0;q.path=[];q.bcn=-1;q.fled=0;if(q.mode==='fall'||q.mode==='hold')q.mode='march';q.think=Math.random()*.4});
  note({t:'ORDER: ',c:p.side},O.n);say(p,O.say);if(!(s.intro>0))s.big={t:O.n,k:0,win:true};/* not over the battle's opening title */sfx('ok');tell('Order: '+O.n.toLowerCase())}
 /* carry out the standing order; false lets the officer fight on its own (ADVANCE) */
 function obey(q,o,p,F){const n=s.order,j=q.oj|0;if(n===1)return false;
  const fight=f=>{if(f&&!f.dead){q.foe=f;q.mode='fight';return true}q.foe=null;return false};
  /* make for a spot: by the paths of the field while far, then straight to it and wait there */
  /* an officer who gets no closer for three seconds (caught on something the quick route did not see) is given the careful route
     the wanderer uses to escape, and keeps to it for a while */
  const goTo=(x,z,close)=>{const[tx,tz]=F.free(x,z),d=Math.hypot(o.x-tx,o.z-tz);if(d>close){unstick(q,o);q.rp=(q.rp||0)-.5;const end=q.path[q.path.length-1];
    if(!q.og||Math.hypot(q.og[0]-tx,q.og[1]-tz)>6){q.og=[tx,tz];q.gd=d;q.gt=0;q.esc=0}else if(d<q.gd-1){q.gd=d;q.gt=0}else q.gt+=.5;
    if(q.gt>=3){q.gt=0;q.gd=d;q.esc=8;q.rp=4;q.mode='march';q.path=F.escape(o.x,o.z,tx,tz)||F.route(o.x,o.z,tx,tz)||[[tx,tz]];return}
    if(q.mode!=='march'||!q.path.length||q.rp<=0||(end&&Math.hypot(end[0]-tx,end[1]-tz)>6)){q.mode='march';if(q.esc>0){q.esc--;q.rp=4;q.path=F.escape(o.x,o.z,tx,tz)||F.route(o.x,o.z,tx,tz)||[[tx,tz]]}else{q.rp=2;q.path=F.route(o.x,o.z,tx,tz)||[[tx,tz]]}}}
   else{q.mode='hold';q.path=[];q.home=[tx,tz];q.gt=0}};
  const dp=dist(o,p);
  if(n===2){/* FOLLOW ME: a ring round you; they take on anyone near them, and anyone at your side */
   if(fight(nearestFoe(o,14)||(dp<30?nearestFoe(p,16):null)))return true;const a=j*2.4+.6,r=6+(j%3)*3;goTo(p.x+Math.sin(a)*r,p.z+Math.cos(a)*r,9);return true}
  if(n===3){/* FOLLOW BACK: a line behind you, holding back: they fight only what comes right up to them */
   if(fight(nearestFoe(o,9)))return true;const fy=[Math.sin(p.yaw),Math.cos(p.yaw)],bk=12+(j%3)*3,sd=((j%5)-2)*4;
   goTo(p.x-fy[0]*bk+fy[1]*sd,p.z-fy[1]*bk-fy[0]*sd,7);return true}
  if(n===4){/* CAPTURE BEACONS: each officer to an enemy beacon, spread between them; once all are ours, each holds the one it took */
   const open=s.beacons.map((b,i)=>i).filter(i=>s.beacons[i].own!==q.side);
   if(!open.length&&!s.said.allB){s.said.allB=1;note({t:'Every beacon is ours!',c:p.side})}
   if(q.bcn<0||!s.beacons[q.bcn]||(open.length&&s.beacons[q.bcn].own===q.side)){const L=open.length?open:s.beacons.map((b,i)=>i),load=i=>s.squads.filter(z=>z!==q&&ordered(z)&&z.bcn===i).length;
    let best=-1,bd=1e9;for(const i of L){const b=s.beacons[i],d=Math.hypot(o.x-b.x,o.z-b.z)+load(i)*40;if(d<bd){bd=d;best=i}}q.bcn=best}
   const b=s.beacons[q.bcn],dB=b?Math.hypot(o.x-b.x,o.z-b.z):0;
   /* on the way they deal only with what is right in front of them; near the beacon they clear out its guard */
   if(fight(nearestFoe(o,dB<28?18:7)))return true;if(b)goTo(b.x,b.z,3);return true}
  if(n===5){/* RETURN TO MAIN CAMP: back to where you started; they slip past the enemy on the way, then hold the camp against anyone who comes */
   const c=s.p.sq.home,a=j*2.4+.3,r=7+(j%3)*3,tx=c[0]+Math.sin(a)*r,tz=c[1]+Math.cos(a)*r,there=Math.hypot(o.x-tx,o.z-tz)<14;
   if(fight(nearestFoe(o,there?24:6)))return true;goTo(tx,tz,4);return true}
  return false}
 function think(q){const o=q.o,p=s.p,F=s.F;if(q.guard||!o||o.dead||o.kind===2)return;
  const run=s.runner&&s.runner.q===q;if(run&&s.t>=s.runner.go){unstick(q,o);
   /* the next point to make for: the next waypoint not yet reached, then the goal */
   const R=s.runner,via=F.TR.via||[];R.vi=R.vi||0;if(R.vi<via.length&&Math.hypot(o.x-via[R.vi][0],o.z-via[R.vi][1])<6){R.vi++;q.rp=0}const aim=R.vi<via.length?via[R.vi]:F.TR.goal;

   /* the runner leaves its post for good, and plans its way again every few seconds: the field changes as the fighting moves */
   q.leash=0;q.back=0;q.rp=(q.rp||0)-.5;if(q.mode==='run'&&(q.rp<=0||!q.path.length)){q.rp=4;q.path=F.escape(o.x,o.z,...aim)||F.route(o.x,o.z,...aim)}
   if(q.mode!=='run'){q.mode='run';q.rp=4;q.path=F.escape(o.x,o.z,...aim)||F.route(o.x,o.z,...aim);const gw=B.goalWord||'the ferry';if(!s.runner.lose)note(nm(o),' is making for '+gw+'. Clear the way!');if(s.runner.lose){note(nm(o),' is making for '+gw+'!');const L=s.squads.find(z=>z.side===q.side&&z.u.lead);if(L&&L.o&&!L.o.dead&&!B.goalWord)say(L.o,'Get the survivor to the ferry! We will hold them here.')}}return}
  /* pulling back to regroup: keep going until there */
  if(q.mode==='fall'&&q.path.length)return;
  /* your standing order, if you command the battle and have given one */
  if(ordered(q)&&obey(q,o,p,F))return;
  /* a commander whose men are all gone and who is badly hurt pulls back once to the nearest friend, then fights on beside them */
  if(!q.fled&&!q.leash&&!o.wrath&&!o.lead&&o.hp<o.max*.28&&!q.men.some(m=>!m.dead&&!m.rout)){const f=allyNear(q,o,80);if(f){q.fled=1;q.mode='fall';q.foe=null;o.tgt=null;q.path=F.route(o.x,o.z,f.x,f.z);if(!s.said['fall'+o.name]){s.said['fall'+o.name]=1;note(nm(o),' is falling back to regroup!')}return}}
  const foe=nearestFoe(o,q.leash?34:26),pd=p.side!==q.side&&!p.dead?dist(o,p):1e9;
  if(pd<(q.leash?36:32))q.foe=p;else if(foe)q.foe=foe;else q.foe=null;
  if(q.foe){q.mode='fight';const e=q.foe;if(e.kind===1&&e.side!==o.side){const A=chiefOf(o),E=chiefOf(e);
    if(A&&E&&!A.dead&&!E.dead&&!s.clash.has(A.name+E.name)){s.clash.add(A.name+E.name);s.clash.add(E.name+A.name);const bb=A.side==='b'?A:E,rr=A.side==='b'?E:A;note(nm(bb),' has begun battle with ',nm(rr),'!!')}}return}
  /* a unit still waiting its turn moves at once when a friend nearby is fighting, or the enemy general comes close */
  if(q.wait>0&&q.wait<1e8&&!q.cmdr&&(pd<60||s.squads.some(z=>z!==q&&z.side===q.side&&z.mode==='fight'&&z.o&&!z.o.dead&&dist(o,z.o)<55)))q.wait=0;
  if(q.wait>0){q.mode='hold';return}
  /* a commander's time has come: he leaves his post and comes on (an enemy one coming at you is announced on the march, below) */
  if(q.cmdr&&q.leash){q.leash=0;q.back=0;if(q.hunt)note(nm(o),o.side===p.side?' is moving up to join the fight!':' is advancing!')}
  unstick(q,o);
  /* on the march, look again every few seconds: the target moves, and a better one may turn up */
  q.rp=(q.rp||0)-.5;
  if(q.mode!=='march'||!q.path.length||q.rp<=0){const g=pickGoal(q,o);q.rp=3;if(!g){q.mode='hold';q.path=[];return}
   const end=q.path[q.path.length-1];if(q.mode==='march'&&end&&Math.hypot(end[0]-g[0],end[1]-g[1])<8)return;
   q.mode='march';q.goal=g;if(!q.hunt&&!s.said['go'+o.name]){s.said['go'+o.name]=1;note(nm(o),' is advancing on your position!')}q.path=F.route(o.x,o.z,g[0]+(Math.random()-.5)*6,g[1]+(Math.random()-.5)*6)}}
 /* where to march: the nearest enemy commander, with the enemy general counted closer than he is (most of all by the army he is fighting),
    and a foe already fighting one of ours counted closer too, so units gang up and come to each other's help */
 function pickGoal(q,o){const p=s.p;let b=null,d=1e9;
  if(p&&!p.dead&&p.side!==q.side&&!o.wrath){d=dist(o,p)*(q.hunt?.75:.55);b=p}
  for(const z of s.squads){if(z.side===q.side||!z.o||z.o.dead||z.o.kind!==1)continue;let e=dist(o,z.o);if(z.mode==='fight'&&z.foe&&z.foe.side===q.side)e*=.75;if(e<d){d=e;b=z.o}}
  return b?[b.x,b.z]:null}
 function allyNear(q,o,r){let b=null,d=r;for(const z of s.squads){if(z===q||z.side!==q.side||!z.o||z.o.dead||z.o.kind!==1)continue;const e=dist(o,z.o);if(e>10&&e<d){d=e;b=z.o}}return b}
 /* stuck on something: try the other way round it, and plan again */
 function unstick(q,o){if(q.mode!=='march'&&q.mode!=='run'&&q.mode!=='fall')return;const m=Math.hypot(o.x-(q.lx||0),o.z-(q.lz||0));q.lx=o.x;q.lz=o.z;if(m<.25&&!o.tgt&&q.path.length){q.stuck=(q.stuck||0)+1;if(q.stuck>2){q.stuck=0;q.stuckN=(q.stuckN||0)+1;o.sd=-(o.sd||1);const g=q.path[q.path.length-1];q.path=(q.mode==='run'&&s.F.escape(o.x,o.z,...g))||s.F.route(o.x,o.z,...g);
   /* still pinned after several plans: give up on that goal and look again for someone to fight */
   if(q.stuckN>4){q.stuckN=0;q.path=[];q.mode='hold';q.think=0}}}else{q.stuck=0;if(m>2)q.stuckN=0}}
 function npc(a,dt){const q=a.sq,F=s.F;
  if(a.rout){const home=s.squads.find(z=>z.side===a.side&&z.u.lead);a.rt=(a.rt||0)+dt;if(home)toward(a,...home.home,a.spd*1.1,dt);if(a.rt>7)a.gone=1;return}
  if(a.frz>0)return;a.re-=dt;a.cd-=dt;if(a.aim>0)a.aim-=dt;
  /* a leader or his guard who has been drawn too far from his post goes back to it */
  if(a.kind===1&&q.leash&&q.mode!=='run'){const h=Math.hypot(a.x-q.home[0],a.z-q.home[1]);if(h>q.leash)q.back=1;else if(h<q.leash*.5)q.back=0;if(q.back&&a.atk<=0){a.tgt=null;toward(a,...q.home,a.spd*1.05,dt,1);return}}
  /* who to fight */
  if(a.re<=0){a.re=.5+Math.random()*.3;const r=a.kind===1?14:(q.mode==='fight'?18:11),t=nearestFoe(a,r);a.tgt=t;if(a.kind===1&&q.foe&&!q.foe.dead&&dist(a,q.foe)<30)a.tgt=q.foe;if((q.mode==='run'||q.mode==='fall')&&a.kind===1)a.tgt=null}
  if(q.mode==='run'&&a.kind===1){a.tgt=null;a.atk=0}
  const t=a.tgt&&!a.tgt.dead?a.tgt:null;
  if(a.atk>0){const k0=a.atk;a.atk-=dt;a.rp=0;if(k0>.25&&a.atk<=.25&&t&&dist(a,t)<(a.kind===1?2.6:2.2)&&!t.down){const m=.7+.6*mor(a.side),dmg=(a.kind===1?18+a.stars*4:9)*m;if(hurt(t,dmg,a,{kb:a.kind===1?4:1.4}))fx('spark',t.x,t.y+1.2,t.z,{s:.4,life:.15,col:[1,.8,.5]});if(t===s.p)sfx('hit')}return}
  if(t){const d=dist(a,t);
   if(a.gun&&a.kind===0&&d<4.2&&a.cd>.6){const fa=face(a,t);step(a,-Math.sin(fa)*a.spd*.8*dt,-Math.cos(fa)*a.spd*.8*dt);a.mv=a.spd*.8;turn(a,fa,dt*6);return}
   if(a.gun&&d>5&&d<17){a.mv=0;turn(a,face(a,t),dt*6);if(a.cd<=0){a.cd=(1.9+Math.random()*1.7)*paceOf(a);const sp=26,yy=a.gy+1.35,e=(Math.random()-.5)*.08,lt=d/sp*.85,ang=Math.atan2(t.x+(t.ux||0)*lt-a.x,t.z+(t.uz||0)*lt-a.z)+e;s.bolts.push({x:a.x+Math.sin(ang)*.6,y:yy,z:a.z+Math.cos(ang)*.6,vx:Math.sin(ang)*sp,vz:Math.cos(ang)*sp,side:a.side,life:.9,from:a});a.aim=.45;if(dist(a,s.p)<40)sfx('shot')}return}
   if(d>(a.kind===1?1.9:1.6)){if(a.kind===0&&a.slot&&d<7){const an=Math.atan2(a.slot[0],a.slot[1]);toward(a,t.x+Math.sin(an)*1.25,t.z+Math.cos(an)*1.25,a.spd,dt,.25)}else toward(a,t.x,t.z,a.spd,dt,a.kind===1?1.7:1.4);return}
   a.mv=0;if(a.kind===1&&a.cd>.35&&d<2.4){const fa=face(a,t),sd=a.sd||1;step(a,Math.cos(fa)*sd*a.spd*.35*dt,-Math.sin(fa)*sd*a.spd*.35*dt);a.mv=a.spd*.35}turn(a,face(a,t),dt*8);if(a.cd<=0&&Math.abs(Math.atan2(Math.sin(face(a,t)-a.yaw),Math.cos(face(a,t)-a.yaw)))<.6){a.atk=.5;a.n=(a.n|0)+1;a.cd=((a.kind===1?1.3:2.0)+Math.random()*(a.kind===1?.8:2.2))*paceOf(a)}return}
  /* no one to fight: officers march, troopers keep their places round them */
  if(a.kind===1){if(q.mode==='march'||q.mode==='run'||q.mode==='fall'){const w=q.path[0];if(w){const d=toward(a,w[0],w[1],q.mode==='run'?3.4:q.mode==='fall'?a.spd*1.1:a.spd,dt,.5);if(d<(q.mode==='run'?1.2:3))q.path.shift()}else{a.mv=0;if(q.mode==='march')q.path=[];else if(q.mode==='fall'){q.mode='hold';q.think=0}}}
   else{const d=Math.hypot(a.x-q.home[0],a.z-q.home[1]);if(d>4)toward(a,...q.home,a.spd,dt,1);else a.mv=0}return}
  const L=q.o&&!q.o.dead?q.o:null,cx=L?L.x:q.home[0],cz=L?L.z:q.home[1];
  if(L&&L.kind===2){/* the player's guard falls in behind */const b2=L.yaw+Math.PI,sx=a.slot[0],sz=a.slot[1],tx=cx+Math.sin(b2)*(2+Math.abs(sz))+Math.cos(L.yaw)*sx,tz=cz+Math.cos(b2)*(2+Math.abs(sz))-Math.sin(L.yaw)*sx;
   const d=Math.hypot(tx-a.x,tz-a.z);if(d>1.2)toward(a,tx,tz,d>12?L.run||7:Math.min(a.spd*1.3,7.5),dt,.8);else a.mv=0;return}
  const tx=cx+a.slot[0],tz=cz+a.slot[1],d=Math.hypot(tx-a.x,tz-a.z);
  /* a trooper who has fallen behind and stopped getting closer to his place finds his own way round what is in the way */
  if(a.path&&a.path.length){if(d<4){a.path=null}else{const w=a.path[0];if(toward(a,w[0],w[1],a.spd*1.2,dt,.6)<1.5)a.path.shift();return}}
  if(d>1){toward(a,tx,tz,d>8?a.spd*1.15:a.spd,dt,.6);a.sk=(a.sk||0)+dt;if(a.sk>1.2){a.sk=0;const m=Math.hypot(a.x-(a.px||0),a.z-(a.pz||0));a.px=a.x;a.pz=a.z;if(m<.5&&d>5)a.path=F.route(a.x,a.z,tx,tz)}}else{a.mv=0;if(L)turn(a,L.yaw,dt*2)}}
 /* knockback, flying, falling and getting up again */
 function body(a,dt){const F=s.F;if(dt>0){const k=Math.min(1,dt*6),c=v=>Math.max(-12,Math.min(12,v));a.ux=lerp(a.ux||0,c((a.x-(a.qx===undefined?a.x:a.qx))/dt),k);a.uz=lerp(a.uz||0,c((a.z-(a.qz===undefined?a.z:a.qz))/dt),k);a.qx=a.x;a.qz=a.z}if(a.vx||a.vz){step(a,a.vx*dt,a.vz*dt);const k=Math.exp(-6*dt);a.vx*=k;a.vz*=k;if(Math.abs(a.vx)+Math.abs(a.vz)<.05)a.vx=a.vz=0}
  a.gy=F.ground(a.x,a.z);if(a.air>0){a.vy-=22*dt;a.air+=a.vy*dt;if(a.air<=0){a.air=0;a.vy=0;if(a.down)a.down=.9;fx('puff',a.x,a.gy+.2,a.z,{s:.9,life:.5})}}
  else if(a.down>0&&!a.dead){a.down-=dt;if(a.down<=0)a.down=0}
  a.y=a.gy+a.air;if(a.hurt>0)a.hurt-=dt;if(a.frz>0)a.frz-=dt;if(a.flash>0)a.flash=Math.max(0,a.flash-dt*5);
  if(a.dead){a.dead+=dt;a.rp=lerp(a.rp,-1.45,Math.min(1,dt*7));a.ry=a.yaw;return}
  if(a.kind===2)return;
  if(a.air>0||a.down)a.rp=a.air>0?lerp(a.rp,-1.2,Math.min(1,dt*6)):a.down>.3?-1.45:lerp(-1.45,0,1-a.down/.3);
  else a.rp=a.hurt>0?-.1*a.hurt/.32:0;
  a.ry=a.yaw}
 const running=v=>!!(s.runner&&s.runner.a===v&&s.runner.q.mode==='run');
 /* bodies push each other apart; the player, and the wanderer on the run, push through and are not pushed */
 function separate(){const hv=v=>v.kind===2||running(v);for(const a of s.actors){if(a.dead||a.air>0)continue;near(a.x,a.z,1.1,o=>{if(o===a||o.dead||o.air>0)return;const dx=o.x-a.x,dz=o.z-a.z,d=Math.hypot(dx,dz)||.01;if(d>=.9)return;const k=(.9-d)*.5,ka=hv(a)?0:hv(o)?2:1,ko=hv(o)?0:hv(a)?2:1;step(a,-dx/d*k*ka,-dz/d*k*ka);step(o,dx/d*k*ko,dz/d*k*ko)})}}

 /* ----- the battle's clock and its rules ----- */
 function rules(dt){const F=s.F,p=s.p;
  s.clock-=dt;for(const[m,txt]of[[600,'10 minutes'],[300,'5 minutes'],[60,'1 minute']])if(s.clock<m&&!s.warn[m]){s.warn[m]=1;note({t:B.clockName.replace(/ in$/,''),c:'r'},' in '+txt+'!')}
  if(s.clock<=0){s.clock=0;/* B.timeWin: a battle won by holding out (custom battles) */if(B.timeWin)finish(true,B.timeWin);else finish(false,B.clockName.replace(/ in$/,'')+'. Time has run out.')}
  /* B.approach: a commander's own theme, which cuts in over the battle's music once the player comes within r of him, and stops when he falls */
  if(B.approach&&!s.apEnd){const A=B.approach,h=s.actors.find(a=>a.kind===1&&a.name===A.name);
   if(!s.apOn&&h&&!h.dead&&h.side!==s.p.side&&!s.p.dead&&dist(h,s.p)<(A.r||26)){s.apOn=1;Sound.boss(A.track)}
   else if(s.apOn&&(!h||h.dead)){s.apEnd=1;if(!s.bossOn)Sound.boss(null)}}
  {const w=s.actors.find(a=>a.wrath&&!a.dead);if(w&&!s.p.dead&&w.side!==s.p.side&&dist(w,s.p)<20&&s.t>(s.wrathT||0)){s.wrathT=s.t+25;note({t:'WARNING: ',c:'r'},{t:w.name,c:'r'},(B.wrath&&B.wrath.near)||' will wreck you. Do not fight him. Get away!');sfx('meet')}}
  if(s.runner){const a=s.runner.a,g=F.TR.goal;if(!a.dead&&Math.hypot(a.x-g[0],a.z-g[1])<3.5){if(s.runner.lose)finish(false,B.goalLose||'The wanderer reached the ferry.');else finish(true,s.runner.you?(B.goalWin||'You made it aboard. The ferry casts off into the dark.'):(B.goalWinOther||'The wanderer made it aboard. The ferry casts off into the dark.'))}
   if(s.runner.lose&&!a.dead&&!s.said.near&&Math.hypot(a.x-g[0],a.z-g[1])<70){s.said.near=1;const m=s.squads.find(q=>q.side===p.side&&!q.u.you&&q.o&&!q.o.dead);if(m&&!B.goalWord)say(m.o,'General! The wanderer is nearly at the pier!')}}
  /* morale news */
  const ours=mor(p.side),theirs=Math.max(...live().filter(z=>z!==p.side).map(mor)),k=ours/(ours+theirs);if(k>.62&&s.said.m!=='u'){s.said.m='u';note('Our forces have the upper hand!')}if(k<.38&&s.said.m!=='d'){s.said.m='d';note('The enemy has the upper hand!')}
  /* late units arrive when their time comes, or once the player has beaten enough officers */
  if(s.late&&s.late.length)for(const u of s.late.slice())if(s.t>=(u.late.t||1e9)||s.kills>=(u.late.kills||1e9)||(u.late.hp&&!p.dead&&p.hp<=p.max*u.late.hp))s.arrive(u);
   /* and the last boss, should every boss be gone without his cue (a save from before he was added, say) */
   if(B.bossLast&&B.bosses&&!s.end){const u=s.late.find(z=>z.name===B.bossLast);if(u&&!B.bosses.some(n=>s.actors.some(a=>a.kind===1&&a.name===n&&!a.dead)))lastArrives(u)}
  /* beacons: reinforcements, and capture by standing in the ring with no enemy near */
  for(const b of s.beacons){b.spawn-=dt;const alive=b.q.men.filter(m=>!m.dead).length;if(b.spawn<=0){b.spawn=38;if(alive<5)for(let i=0;i<2;i++){const a=Math.random()*6.28,[mx,mz]=F.free(b.x+Math.sin(a)*3,b.z+Math.cos(a)*3);b.q.men=b.q.men.filter(m=>!m.dead);b.q.men.push(man({side:b.own,army:b.q.u.army,model:s.bMan?s.bMan(b.own,i):'trooper',x:mx,z:mz,sq:b.q,slot:[Math.sin(a)*3,Math.cos(a)*3],gun:i===1}))}}
   let who=null,foes=0;near(b.x,b.z,9,a=>{if(a.dead)return;if(a.side!==b.own)foes++;});near(b.x,b.z,5,a=>{if(!a.dead&&a.side!==b.own&&(a.kind>0))who=a});
   let mine=0;near(b.x,b.z,9,a=>{if(!a.dead&&a.side===b.own)mine++});
   if(who&&!mine){b.cap+=dt/(who.kind===2?2.5:4);if(b.cap>=1){b.cap=0;const was=b.own;b.own=who.side;b.q.side=b.q.u.side=who.side;b.q.u.army=who.army;for(const m of b.q.men)if(!m.dead)m.rout=1;b.q.men=[];b.spawn=6;const W1=mk(who.side),L1=mk(was);s[W1]=clamp(s[W1]+.05,.05,1);if(s[L1]!==undefined)s[L1]=clamp(s[L1]-.05,.05,1);
     note(nm(who),' has captured a beacon!');sfx('capture')}}else b.cap=Math.max(0,b.cap-dt*.5)}
  /* items */
  for(const it of s.items)if(!it.got&&Math.hypot(it.x-p.x,it.z-p.z)<1.6){it.got=1;const h=(it.big?.4:.15)*s.D.heal;p.hp=Math.min(p.max,p.hp+p.max*h);sfx('pick');note('Ration pack: health restored.')}s.items=s.items.filter(i=>!i.got);
  /* B.event: a scripted death in the middle of the battle. The victim cannot fall before it; at B.event.at seconds the killer is set
     in front of him and the player, they say B.event.before (each line [speaker, text], 'you' is the player), the killer strikes and
     the victim falls in slow motion, they say B.event.after, and the killer pulls back to where he came from */
  /* B.event.killer may come with the reinforcements (a late unit): he arrives when his moment comes, and the scene waits for him.
     B.event.defect: those who change sides once it is over (see defect); they cannot fall before then, and they are brought to the scene */
  if(B.event&&!s.ev){const E=B.event,who=n=>n==='you'?p:s.actors.find(a=>a.kind===1&&a.name===n),vic=who(E.victim),kil=who(E.killer),lateK=!kil&&(s.late||[]).find(u=>u.name===E.killer);if(vic&&!vic.dead)vic.spare=1;
   for(const n of E.defect||[]){const d=who(n);if(d&&!d.dead)d.spare=1}
   if(lateK){if(vic&&!vic.dead&&(s.t>=E.at||s.evForce))s.arrive(lateK);else if(!vic||vic.dead){s.ev=1;s.evDone=1}}
   else if((!vic||vic.dead||!kil||kil.dead)&&!s.evDone){s.ev=1;s.evDone=1;if(s.pendWin){const[w,y]=s.pendWin;s.pendWin=null;finish(w,y)}}
   else if(!s.meet&&!s.forceMeet&&!p.act&&s.latent<=0&&!p.dead&&(s.t>=E.at||s.evForce)){s.ev={vic,kil,home:[kil.x,kil.z]};const F=s.F,fy=[Math.sin(p.yaw),Math.cos(p.yaw)],put=(a,d,o)=>{a.x=p.x+fy[0]*d+fy[1]*o;a.z=p.z+fy[1]*d-fy[0]*o;a.gy=F.ground(a.x,a.z);a.y=a.gy;a.vx=a.vz=0;a.air=0;a.act=null;a.atk=0};
    put(vic,1.9,.5);put(kil,5.2,-.2);(E.defect||[]).forEach((n,j)=>{const d=who(n);if(d&&!d.dead){put(d,3.6,2.4+j*1.4);d.yaw=d.ry=face(d,vic);s.met.add(n)}});vic.yaw=vic.ry=face(vic,kil);kil.yaw=kil.ry=face(kil,vic);p.yaw=p.ry=face(p,vic);s.met.add(kil.name);
    const L=E.before.map(([n,t])=>[who(n),t]).filter(l=>l[0]);s.meet={a:L[0][0],t:0,lt:0,title:'',lines:L,i:-1,line:'',d:3.6,done:()=>{kil.yaw=kil.ry=face(kil,vic);kil.atk=.5;s.evKill=s.t+.3;s.slow=.35}};sfx('meet');meetLine(0)}}
  if(s.ev&&s.evKill&&s.t>=s.evKill){const{vic,kil}=s.ev;s.evKill=0;vic.spare=0;fx('flash',vic.x,vic.y+1.3,vic.z,{life:.3,s:1.4});die(vic,kil);s.evAfter=s.t+.9;for(const n of B.event.defect||[])defect(n,1)}
  if(s.ev&&s.evAfter&&s.t>=s.evAfter&&!s.meet){const E=B.event,{vic,kil,home}=s.ev,who=n=>n==='you'?p:s.actors.find(a=>a.kind===1&&a.name===n);s.evAfter=0;s.slow=1;
   const L=(E.after||[]).map(([n,t])=>[who(n),t]).filter(l=>l[0]);const back=()=>{if(!kil.dead){kil.x=home[0];kil.z=home[1];kil.gy=s.F.ground(kil.x,kil.z);kil.y=kil.gy}if(E.note)note(E.note);for(const n of E.defect||[])defect(n,2);s.evDone=1;if(s.pendWin){const[w,y]=s.pendWin;s.pendWin=null;finish(w,y)}};
   if(L.length){s.meet={a:L[0][0],t:0,lt:0,title:'',lines:L,i:-1,line:'',d:3.6,done:back};meetLine(0)}else back()}
  /* meeting an enemy officer for the first time: a short scene */
  if(!s.meet&&!p.act&&s.latent<=0&&s.forceMeet){const m=s.forceMeet;s.forceMeet=null;if(!m.dead){s.met.add(m.name);meet(m)}}
   /* B.panic: once the last boss has had his say, someone on your side loses their nerve, one line every few seconds */
   /* B.mock: then the last boss answers, one line at a time; a line nobody recorded stays up long enough to read */
   /* Free mode: Hawthorne sees Archamus across the field (ARCH_PANIC), unless the battle has its own panic on the way with its last boss */
   if(B.free&&!s.panicSet&&!s.said.archPanic&&!(B.panic&&B.bossLast&&s.late.some(u=>u.name===B.bossLast))){
    const th=s.actors.find(a=>a.kind&&a.model==='thomas'&&!a.dead),ar=th&&s.actors.find(a=>a.kind&&a.model==='traveller'&&!a.dead&&a.side!==th.side);
    if(ar&&dist(th,ar)<ARCH_PANIC.sight){s.said.archPanic=1;const crox=s.actors.some(a=>a.kind&&a.model==='croxian'&&!a.dead&&a.side===th.side),P=ARCH_PANIC.panic;
     s.panicSet={panic:{who:th.name,gap:4.5,reveal:ar.name==='Archamus'?null:{at:0,name:'Archamus'},lines:[...P.slice(0,4),P[crox?5:4]].map(x=>x[0])},mock:{lines:ARCH_PANIC.mock.map(x=>x[0])},th,ar};
     s.panicQ=[...s.panicSet.panic.lines.map(l=>({who:th.name,l})),...s.panicSet.mock.lines.map(l=>({last:1,l}))];s.panicNext=s.t+1.5/* a meeting that opens now goes first */}}
   if(s.panicQ&&s.panicQ.length&&!s.meet&&!s.forceMeet&&s.t>=s.panicNext){const PB=s.panicSet||B,n=(PB.panic?PB.panic.lines.length:0)+(PB.mock?PB.mock.lines.length:0)-s.panicQ.length,{who,last,l}=s.panicQ.shift(),
     boss=()=>s.panicSet?(!s.panicSet.ar.dead&&s.panicSet.ar):s.actors.find(a=>isLast(a)&&!a.dead),
     h=last?boss():s.panicSet?(!s.panicSet.th.dead&&s.panicSet.th):s.actors.find(a=>a.kind&&a.name===who&&!a.dead),vo=h&&voiceOf(h,l),rd=Math.max(3.6,l.split(' ').length*.33+1.2);
    if(h)say(h,l,rd);s.panicNext=s.t+(vo?vo.d+.6:Math.max(PB.panic&&PB.panic.gap||4.5,rd+.4));
    /* the mockery answers the panic: once Hawthorne is down there is nobody left to mock */
    if(s.panicSet&&s.panicSet.th.dead)s.panicQ=s.panicQ.filter(q=>!q.last);
    /* B.panic.reveal: once that line is said, the last boss goes by his true name from then on */
    const R=PB.panic&&PB.panic.reveal;if(R&&n===R.at){const w=boss();if(w&&!w.dead){const was=w.name;w.name=R.name;s.met.add(R.name);note({t:was,c:w.side},' is ',{t:R.name,c:w.side},'!')}}}
   if(!s.meet&&!p.act&&s.latent<=0){let m=null;near(p.x,p.z,13,a=>{if(a.kind===1&&a.side!==p.side&&!a.dead&&!s.met.has(a.name)&&scene(a))m=a});if(m){s.met.add(m.name);meet(m)}}}
 /* only named, playable characters stop the battle for a scene; generic officers and leaders do not, except Rowan Pike */
 const SCENE_ALSO=new Set(['Rowan Pike']),scene=a=>(!generic(a.model)||SCENE_ALSO.has(a.name)||(B.talk||[]).includes(a.name))&&!(B.noMeet&&B.noMeet.includes(a.name));
 /* what a named character says depends on who they meet. The campaign's own lines (B.meet, MEET) are kept for the hero they were
    written for; anyone else hears a line written for that pair, or one of the speaker's own lines, never the same one twice in a battle */
 /* each officer’s own encounter lines, said to whoever they meet (no lines aimed at one character in particular) */
 const MEET_VS={"orion":{"*":["I have no quarrel with you. Lower your weapon and walk away.","I ended one war by letting a man live. I can do it again. Walk away.","Fifty years with a blade. You will not be the one who surprises me."]},"thomas":{"*":["Stand aside. I will not ask a second time.","Rules exist to protect our own. You are not one of them.","I bled for this peace. Kneel, or be cleared away with the rest of the rubble."]},"malia":{"*":["You were in my plan. You were never going to surprise me.","Two minutes behind schedule. You will not be the reason.","Every gun on this field is aimed where you are standing. Choose carefully."]},"croxian":{"*":["You are standing between me and my orders. Move, or be moved.","My name is Croxian Mascar. Remember it.","Every soldier behind me goes home tonight. You are in the way of that."]},"james":{"*":["Ah, a friendly face. Come here, let me keep you warm.","Every second under that water, I thought of someone. Tonight, it is you.","The sea is patient. So am I."]},"nico":{"*":["Draw, or walk away. Your call, sweetheart.","Heads I win, tails you lose. Shall we flip?","I lost a whole century once. I’m not losing to you."]},"darius":{"*":["You serve the people of this Federation. Act like it.","Lay down your arms. You will be treated fairly.","I have cleared rubble since I was a boy. I will not let you make more."]},"josiah":{"*":["I have sent better soldiers than you to die. Stand aside.","Final order. Kneel.","I gave every order of the last war. This one is for you."]},"josiah2":{"*":["Stand down. I will not ask twice.","My father gave orders. I carry them out.","There is another war coming. You are not going to be in it."]},"khazglar":{"*":["I build things that last. You will not.","I would rather be fixing an engine. Let us get this over with.","Every plate, every vent, every fastening in order. Can you say the same?"]},"charon":{"*":["You are not on the manifest.","Visitor logged. Moving you to the second list.","Unauthorised presence detected. Recycling."]},"kizna":{"*":["Sorry in advance. You picked the wrong side of the wanderer.","I’ve run the numbers. Sorry. They’re not in your favour.","Threat assessed. I’m very sorry about what happens next."]},"hak":{"*":["Three centuries in the dark taught me to listen. I can hear you hesitate.","I ruled through fear once. Do not make me remember how.","I hear your heartbeat. It is quicker than it should be."]},"vishara":{"*":["You are very young to stand against me.","I have kept my oaths for a billion years. Today one of them is to stop you.","An oath outlives the one who swore it. Mine have outlived stars."]},"nyrexia":{"*":["You stand where my sister’s court should be.","I hid once. Never again.","Go on. Call me little. I dare you."]},"alexia":{"*":["My sister ruled with oaths. I rule with ice.","Eris bows to me now. So will you.","Kneel in the frost."]},"draven":{"*":["This is my prince’s armour. You will not live to touch it.","The disciples kept this plate for three hundred years. Not for you.","Kneel, as my prince should have."]},"wanderer":{"*":["Everyone wants something from me. Get in line.","I do not know where I came from. I know I am not stopping here.","You should have let me pass."]},"zark":{"*":["Kneel. They all do, in the end.","I have eaten armies. You are a snack.","The Catharsis has come, and you are in its path."]}};
 Object.assign(MEET_VS,typeof XMEET_VS!=='undefined'?XMEET_VS:{});
 const WHO={orionY:'orion',orionE:'orion',thomasY:'thomas',hawthorneC:'thomas'},who=m=>WHO[m]||m;
 function meetLines(a){const me=s.p,story=!B.free||B.storyYou===me.model,V=MEET_VS[who(a.model)];
  if(story&&B.meet&&B.meet[a.name])return B.meet[a.name];
  /* MEET is the Ross Sea's own script: it is said there, and nowhere else */
  const rk=B.free?B.musicKey:bkey;if(story&&MEET[a.name]&&(rk==='ross'||rk==='rossW'))return MEET[a.name];
  /* the general pool (Free mode, and anyone a chapter gives no line of its own): only lines this officer has recorded. With none, there is no scene */
  const pool=[...((V&&V['*'])||[]),...[(DLG[a.model]&&DLG[a.model].meet),MEET[a.name]].filter(Boolean)].filter(l=>voiceOf(a,l)),used=s.meetUsed||(s.meetUsed=new Set()),fresh=[...new Set(pool)].filter(l=>!used.has(l));
  if(!pool.length)return null;
  const l=fresh.length?fresh[(Math.random()*fresh.length)|0]:pool[(Math.random()*pool.length)|0];used.add(l);return l}
 /* the encounter: an officer stops you and speaks. B.meet may give one line or several; each plays in turn, in the officer's own voice where it was recorded */
 function meet(a){const ml=meetLines(a);if(ml==null)return;const p=s.p;a.yaw=a.ry=face(a,p);a.rp=0;const title=titleOf(a);
  const lines=[].concat(ml);s.meet={a,t:0,lt:0,title,lines,i:-1,line:'',d:3.6};tell(title+'.');sfx('meet');meetLine(0)}
 /* the army goes before the rank, unless the rank already names one ('General of Terra Imperia' under the wanderer is not 'Federation General of Terra Imperia') */
 const titleOf=a=>{const army=TITLE_PLAIN.has(a.model)?'':ARMY[a.army]||'',own=Object.values(ARMY).some(n=>(a.rank||'').includes(n));return(army&&!own?army+' ':'')+a.rank+', '+a.name};
 /* a line can name its own speaker ([actor, text]): the camera and the title go to them */
 function meetLine(i){const m=s.meet;m.i=i;const L=m.lines[i];if(Array.isArray(L)){m.a=L[0];m.title=titleOf(L[0]);m.line=L[1]}else m.line=L;m.lt=0;m.d=Math.max(3.6,m.line.split(' ').length*.36+1.2);tell(m.a.name+': '+m.line);
  const vo=voiceOf(m.a,m.line);if(vo){Sound.say(vo.src);m.d=Math.max(3.6,vo.d+.35)}}
 /* someone changes sides in the middle of a battle (B.event.defect): their own force and officers come with them, onto the player's side,
    to fight beside the player from then on. Their unit is copied, so the battle's own data is never changed.
    how 1: they change sides at once, without a word (the moment the victim falls); how 2: only the word of it (once the scene is over) */
 function defect(n,how=0){const p=s.p,E=B.event||{},say=()=>{note({t:n,c:p.side},E.defectNote||' has come over to your side!');s.big={t:E.defectBig||'DEFECTION',k:0,win:true};sfx('meet')};
  if(how===2){say();return}const q=s.squads.find(z=>z.o&&z.o.name===n&&!z.o.dead);if(!q)return;const qi=s.squads.indexOf(q),all=[q,...s.squads.filter(z=>z!==q&&z.top===qi)],side=p.side;
  for(const z of all){z.side=side;z.hunt=true;z.leash=0;z.wait=Math.min(z.wait,1);z.cmd=p.name;z.top=s.squads.indexOf(p.sq);z.mode='hold';z.path=[];if(z.u)z.u={...z.u,side,sub:p.name,lead:0};
   for(const a of[z.o,...z.men])if(a){a.side=side;a.tgt=null;a.spare=0}}
  if(!how)say()}
 function finish(win,why){if(s.end)return;
  /* a victory waits for B.event: the scene always plays, then the battle is won */
  if(win&&B.event&&!s.evDone){if(!s.pendWin)s.pendWin=[win,why];s.evForce=1;return}{const l=dl(win?'win':'lose');if(l)say(s.p,l)}s.end={win,why,t:0,fell:!win&&(s.p.hp<=0||!!s.p.dead)};
  if(win&&U.won){try{s.end.unlocks=U.won()||[];if(s.end.unlocks.length)tell('Congratulations, you have now unlocked '+s.end.unlocks.join(', ')+'.')}catch(e){console.error('unlocks',e)}}s.slow=.25;s.big={t:win?'VICTORY':'GAME OVER',k:0,win};Sound.fx(win?'win':'lose');tell(win?'Victory. '+why:'Game over. '+epitaph(s.end)+' '+why)}

 /* ----- the camera ----- */
 function camera(dt,I){const p=s.p,F=s.F;
  /* the encounter's shot, pulled back and up for anyone taller than two metres (Lord Zark, Tyrotaronus), so their head is in it */
  if(s.meet){const a=s.meet.a,k=s.meet.t,y=a.yaw+.5-k*.06,f=[Math.sin(y),Math.cos(y)],d=S.def&&S.def(a.model),g=Math.max(1,((d&&d.height)||1.8)/2);s.cam={e:[a.x+f[0]*5.2*g,a.gy+3.1*g,a.z+f[1]*5.2*g],l:[a.x,a.gy+1.0*g,a.z],f:34};return}
  s.camYaw+=I.cam*dt*2.2;if(p.mv&&!p.act&&s.latent<=0){let d=p.yaw-s.camYaw;d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(d)<2.3)s.camYaw+=d*Math.min(1,dt*1.5)}
  const f=[Math.sin(s.camYaw),Math.cos(s.camYaw)],D=7.4,sh=s.shake>0?(Math.random()-.5)*s.shake*.5:0;let ex=p.x-f[0]*D,ez=p.z-f[1]*D,ey=Math.max(F.ground(ex,ez)+1.4,p.gy+3.3);
  const E=[ex+sh,ey+sh,ez],L=[p.x+f[0]*2.2,p.gy+1.3,p.z+f[1]*2.2],k=1-Math.exp(-dt*9);if(!s.camInit){s.camInit=1;s.cam={e:E,l:L,f:46};return}s.cam={e:s.cam.e.map((v,i)=>lerp(v,E[i],k)),l:s.cam.l.map((v,i)=>lerp(v,L[i],k*1.4)),f:46}}

 /* ----- one frame ----- */
 function frame(dt,n){/* the results screen keeps counting even if a frame fails, so its buttons always come up */if(s&&s.end&&!s.freeze&&s.end.tk!==n){s.end.tk=n;s.end.t2=(s.end.t2||0)+dt}try{frame1(dt,n)}catch(e){oops(e)}}
 let errs=0,lastErr=null;function oops(e){console.error('battle',e);lastErr={msg:String(e&&e.message||e),at:now};if(++errs>30&&s&&!s.end){errs=0;finish(false,'The battle stopped because of an error.')}}
 function frame1(dt,n){now=n;if(!s||s.freeze)return;s.F.rb=0;const I=input();
  if(s.end){s.end.t+=dt}
  if(I.pause&&s.paused&&(s.showKeys||s.showCond||s.ui)){s.showKeys=s.showCond=0;s.ui=null;s.resumeT=n;sfx('back')}
  else if(I.pause&&!s.end&&!s.meet&&!s.left&&n-s.resumeT>.3){s.paused=!s.paused;s.sel=0;s.pmsg=null;s.slotMode=null;sfx(s.paused?'ok':'back');if(!s.paused)s.resumeT=n;tell(s.paused?'Paused. '+B.name+'. Resume, Save, Load, Controls, or Retreat.':'Resume')}
  if(s.paused){keys.atk=0;return}
  if(s.meet){const m=s.meet;m.t+=dt;m.lt+=dt;if(((I.atk&&m.lt>.5)||m.lt>m.d)&&m.i<m.lines.length-1)meetLine(m.i+1);else if((I.atk&&m.lt>.5)||m.lt>m.d){s.meet=null;s.camInit=0;if(m.done)m.done();else{const l=dl('meet');if(l)say(s.p,l)}}camera(dt,I);return}
  if(I.ordMenu)s.ordMenu=!s.ordMenu&&canOrder();if(I.ord&&!s.end){order(I.ord);s.ordMenu=0}
  if(s.hitStop>0){s.hitStop-=dt;dt*=.15}
  dt*=s.slow;s.t+=dt;if(s.intro>0)s.intro-=dt;if(s.hint>0)s.hint-=dt;if(s.shake>0)s.shake-=dt;if(s.targetT>0)s.targetT-=dt;if(s.flashK>0)s.flashK-=dt;
  rehash();if(!s.end||s.end.t<1.5)player(dt,s.end?{mx:0,my:0,cam:0}:I);
  for(const q of s.squads){q.think-=dt;if(q.think<=0){q.think=.5;if(q.wait<1e8)q.wait-=.5;think(q)}}
  for(const a of s.actors){if(a.kind===2){body(a,dt);continue}if(!a.dead&&!a.air&&!a.down&&a.hurt<=0)npc(a,dt);else if(!a.dead&&a.atk>0)a.atk=0;body(a,dt);if(!a.dead&&a.mv)a.walk+=dt*a.mv*1.6}
  for(const e of s.pend)if(s.t>=e.at){e.done=1;e.fn()}s.pend=s.pend.filter(e=>!e.done);if(s.p.mv)s.p.walk+=dt*s.p.mv*1.6;
  separate();
  s.actors=s.actors.filter(a=>!(a.dead>2.3)&&!a.gone);
  for(const b of s.bolts){b.life-=dt;b.x+=b.vx*dt;b.z+=b.vz*dt;if(b.life<=0)continue;near(b.x,b.z,1,v=>{if(b.life<=0||v.side===b.side||v.dead||Math.abs(v.gy+1.2-b.y)>1.6)return;if(!b.big)b.life=0;else{if(b.got&&b.got.has(v))return;(b.got=b.got||new Set()).add(v)}if(hurt(v,b.dmg||9*(.7+.6*mor(b.side)),b.from,{kb:b.big?5:1,up:b.big?5:0,frz:b.frz}))fx('spark',b.x,b.y,b.z,{s:.5,life:.15,col:sc(b.side,[.5,.8,1.2],[1.2,.5,.3],[1.2,1.05,.4])});if(v===s.p)sfx('hit')})}
  s.bolts=s.bolts.filter(b=>b.life>0);for(const f of s.fx)f.t+=dt;s.fx=s.fx.filter(f=>f.t<f.life);
  if(!s.end)rules(dt);if(s.big)s.big.k+=dt;
  /* walking bob */
  camera(dt,I)}

 /* ----- input from menus (pause and results) ----- */
 const PAUSE=['RESUME','SAVE','LOAD','UNIT INFO','CONTROLS','CONDITIONS','RETREAT'];
 const pmsg=(t,ok)=>{s.pmsg={t,ok,at:now};tell(t)};
 /* unit info while paused: each side's units as they stand now (a unit serving under another is listed as its officer), and the one chosen */
 /* one who serves under a commander who has not come onto the field yet (Apolinothanatus under Archamus at Archiostal) stands in his row
    in his place, the row headed with the commander's name and his own below it; if he falls first, the row is gone until the commander comes */
 const uiProxy=q=>!!(q&&q.u&&q.u.sub&&s.late&&s.late.some(v=>v.name===q.u.sub&&v.side===q.side));
 const uiList=side=>s.squads.filter(q=>q.u&&q.side===side&&B.units.includes(q.u)&&(uiProxy(q)?q.o&&!q.o.dead:!(q.u.sub&&B.units.some(v=>v.name===q.u.sub&&v.side===q.side))));
 /* the other armies, in order: the right-hand list shows the one you are looking at, and Right moves on to the next */
 const uiOthers=()=>SIDES.filter(z=>z!==s.p.side&&B.units.some(u=>u.side===z)),uiOther=()=>s.ui&&s.ui.side!==s.p.side?s.ui.side:uiOthers()[0],
  uiNext=()=>{const o=uiOthers();return!s.ui||s.ui.side===s.p.side?o[0]:o[(o.indexOf(s.ui.side)+1)%o.length]};
 const uiTell=()=>{const q0=s.ui.q,cu=inCharge(q0),q=cu||q0,t=topQ(q0),men=q.men.filter(m=>!m.dead).length;tell((cu?cu.o.name+', '+cu.u.rank+', in command of '+q0.u.name+'\u2019s force. ':q0.u.name+', '+q0.u.rank+'. ')+(q.o&&!q.o.dead?'Morale '+(t&&t.mo!=null?t.mo:q0.mo)+' of '+MOR+'. '+men+' of '+q.men.length+' men standing.':'Fallen.'))};
 function act(a){if(!s)return;
  if(s.end&&endT()>2.4){const o=endOpts();if(a==='up'||a==='left')s.sel=(s.sel+o.length-1)%o.length,sfx('move');else if(a==='down'||a==='right')s.sel=(s.sel+1)%o.length,sfx('move');else if(a==='ok'&&!s.left){s.left=1;sfx('ok');U.done(o[s.sel][1])}return}
  if(!s.paused)return;
  if(s.showKeys||s.showCond){if(a==='ok'||a==='back'){s.showKeys=s.showCond=0;s.resumeT=now;sfx('back')}return}
  if(s.ui){if(a==='ok'||a==='back'){s.ui=null;s.resumeT=now;sfx('back');tell('Paused');return}
   const L=uiList(s.ui.side),k=Math.max(0,L.indexOf(s.ui.q));
   if(a==='up'||a==='down'){const n=L.length;if(n){s.ui.q=L[(k+(a==='up'?n-1:1))%n];sfx('move');uiTell()}}
   else if(a==='left'||a==='right'){const side=a==='left'?s.p.side:uiNext(),M=uiList(side);if(M.length&&side!==s.ui.side){s.ui={side,q:M[Math.min(k,M.length-1)]};sfx('move');uiTell()}}return}
  if(s.slotMode){const N=4;if(a==='up')s.ssel=(s.ssel+N-1)%N,sfx('move');else if(a==='down')s.ssel=(s.ssel+1)%N,sfx('move');else if(a==='back'||(a==='ok'&&s.ssel===3)){s.slotMode=null;s.resumeT=now;sfx('back')}
   else if(a==='ok'){const slots=U.slots?U.slots():[];if(s.slotMode==='save'){let ok=false;try{ok=U.save&&U.save(snapshot(),s.ssel)}catch(e){console.error('save',e)}if(ok){sfx('capture');pmsg('Saved to slot '+(s.ssel+1)+'. LOAD brings you back to this moment.',1)}else{sfx('back');pmsg('Could not save. This browser is blocking storage.')}s.slotMode=null}
    else{const sv=slots[s.ssel];if(!sv){sfx('back');pmsg('Slot '+(s.ssel+1)+' is empty.')}else{s.left=1;sfx('ok');pmsg('Loading slot '+(s.ssel+1)+'...',1);U.load(sv)}}}
   if(s.slotMode)tell(s.ssel<3?'Slot '+(s.ssel+1)+'. '+((U.slots&&U.slots()[s.ssel])?U.slots()[s.ssel].label:'Empty.'):'Back');return}
  const N=PAUSE.length;if(s.left)return;
  if(a==='up')s.sel=(s.sel+N-1)%N,sfx('move'),tell(PAUSE[s.sel]);else if(a==='down')s.sel=(s.sel+1)%N,sfx('move'),tell(PAUSE[s.sel]);
  else if(a==='ok'){const k=PAUSE[s.sel];
   if(k==='RESUME'){s.paused=false;s.resumeT=now;s.pmsg=null;sfx('back');tell('Resume')}
   else if(k==='SAVE'){s.slotMode='save';s.ssel=0;sfx('ok');s.pmsg=null;tell('Save to which slot?')}
   else if(k==='LOAD'){if(!(U.peek&&U.peek())){sfx('back');pmsg('No saved game yet. Choose SAVE first.')}else{s.slotMode='load';s.ssel=Math.max(0,(U.slots?U.slots():[]).findIndex(Boolean));sfx('ok');s.pmsg=null;tell('Load which slot?')}}
   else if(k==='UNIT INFO'){const me=s.squads.find(q=>q.o===s.p),L=uiList(s.p.side),top=me&&topQ(me);s.ui={side:s.p.side,q:L.includes(me)?me:L.includes(top)?top:L[0]};sfx('ok');uiTell()}
   else if(k==='CONTROLS'){s.showKeys=1;sfx('ok')}
   else if(k==='CONDITIONS'){s.showCond=1;sfx('ok');tell('Victory: '+(B.victory||[]).join(' ')+' Defeat: '+(B.defeat||[]).join(' '))}
   else{s.left=1;sfx('back');U.done('brief')}}}
 const endT=()=>s&&s.end?Math.max(s.end.t,s.end.t2||0):0,endOpts=()=>{try{return endOpts1()}catch(e){if(!endOpts.said){endOpts.said=1;console.error('endOpts',e)}return s.end&&s.end.win?[['CONTINUE','next'],['BRIEFING','brief']]:[['RETRY','retry'],['BRIEFING','brief']]}},endOpts1=()=>U.free&&U.free()?(s.end.win?[['OFFICER SELECT','next'],['RETRY','retry']]:[['RETRY','retry'],['OFFICER SELECT','next']]):s.end.win?[[U.hasNext()?'NEXT MISSION':'CONTINUE','next'],['BRIEFING','brief']]:[['RETRY','retry'],['BRIEFING','brief']];

 /* ----- touch: a stick wherever the left thumb lands, three buttons for the right ----- */
 const tB=()=>{const w=W(),B0={atk:[w-80,370,44],chg:[w-170,400,32],mus:[w-100,292,32],pause:[w/2,26,22]};
  /* the commander's ORDERS button, and while it is open the five orders in a row across the top */
  if(s&&canOrder()){B0.ord=[w-196,250,24];if(s.ordMenu)for(let i=0;i<5;i++)B0['o'+(i+1)]=[w/2+(i-2)*70,132,30]}return B0};
 const pts=new Map();
 const tdown=e=>{if(!s||e.pointerType!=='touch')return;const[X,Y]=U.pos(e);if(s.paused||(s.end&&endT()>2.4)){menuTap(X,Y);return}if(s.meet){tbt.atk=1;return}
  for(const[k,[bx,by,r]]of Object.entries(tB()))if(Math.hypot(X-bx,Y-by)<r+10){tbt[k]=1;pts.set(e.pointerId,{btn:k});return}
  if(X<W()*.5){stick={id:e.pointerId,x:X,y:Y,dx:0,dy:0,X,Y};pts.set(e.pointerId,{stick:1})}};
 const tmove=e=>{if(!stick||e.pointerId!==stick.id)return;const[X,Y]=U.pos(e);let dx=(X-stick.x)/46,dy=-(Y-stick.y)/46;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}stick.dx=dx;stick.dy=dy;stick.X=X;stick.Y=Y};
 const tup=e=>{if(stick&&e.pointerId===stick.id)stick=null;pts.delete(e.pointerId)};
 /* a phone that leaves the game (a call, another app, the screen locked) comes back to the pause menu, with no thumb still held down */
 document.addEventListener('visibilitychange',()=>{if(!document.hidden||!s)return;stick=null;pts.clear();tbt={};keys={};
  if(!s.end&&!s.meet&&!s.left&&!s.paused){s.paused=true;s.sel=0;s.pmsg=null;s.slotMode=null;tell('Paused. '+B.name+'.')}});
 tv.addEventListener('pointerdown',tdown);tv.addEventListener('pointermove',tmove);addEventListener('pointerup',tup);addEventListener('pointercancel',tup);
 function menuTap(X,Y){const rs=menuRects();for(let i=0;i<rs.length;i++){const[a,b,c,d]=rs[i];if(X>a&&X<a+c&&Y>b&&Y<b+d){if(s.slotMode)s.ssel=i;else s.sel=i;act('ok');return}}if(s.showKeys||s.showCond||s.ui)act('back')}
 function mouseDown(X,Y){if(!s)return;if(s.paused||(s.end&&endT()>2.4))menuTap(X,Y);else if(s.meet)tbt.atk=1}
 function mouseMove(X,Y){if(!s||!(s.paused||(s.end&&endT()>2.4))||s.showKeys)return'default';const rs=menuRects();for(let i=0;i<rs.length;i++){const[a,b,c,d]=rs[i];if(X>a&&X<a+c&&Y>b&&Y<b+d){if(s.slotMode){if(s.ssel!==i){s.ssel=i;sfx('move')}}else if(s.sel!==i){s.sel=i;sfx('move')}return'pointer'}}return'default'}
 const menuRects=()=>{const w=W();if(s.end)return endOpts().map((o,i)=>[w/2-150+i*156,356,144,40]);if(s.showKeys||s.showCond||s.ui)return[];if(s.slotMode)return[0,1,2,3].map(i=>pauseBtn(i));return PAUSE.map((p,i)=>pauseBtn(i))};
 const pauseBtn=i=>!s.slotMode&&i===PAUSE.length-1?(touch?[22,306,204,50]:[22,300,170,38]):touch?[22,92+i*36,204,32]:[22,104+i*32,170,28];

 /* ----- the HUD ----- */
 const plateP=(X,Y,w,h,c=8)=>{x.beginPath();x.moveTo(X+c,Y);x.lineTo(X+w,Y);x.lineTo(X+w,Y+h-c);x.lineTo(X+w-c,Y+h);x.lineTo(X,Y+h);x.lineTo(X,Y+c);x.closePath()};
 const plate=(X,Y,w,h,o={})=>{plateP(X,Y,w,h,o.c||8);const g=x.createLinearGradient(0,Y,0,Y+h);g.addColorStop(0,o.top||'rgba(20,36,62,.86)');g.addColorStop(1,o.bot||'rgba(6,11,24,.86)');x.fillStyle=g;x.fill();x.lineWidth=3;x.strokeStyle='#050a16';x.stroke();x.lineWidth=1.5;x.strokeStyle=o.edge||'#6f9cc4';x.stroke()};
 const pill=(X,Y,w,h)=>{x.beginPath();x.roundRect(X,Y,w,h,h/2)};
 function barH(X,Y,w,h,k,c0,c1,glow){x.fillStyle='rgba(0,0,0,.7)';x.fillRect(X-1,Y-1,w+2,h+2);const g=x.createLinearGradient(0,Y,0,Y+h);g.addColorStop(0,c0);g.addColorStop(1,c1);x.fillStyle=g;x.fillRect(X,Y,w*clamp(k),h);x.fillStyle='rgba(255,255,255,.28)';x.fillRect(X,Y,w*clamp(k),h*.35);if(glow){x.fillStyle=`rgba(255,255,220,${glow})`;x.fillRect(X,Y,w,h)}x.strokeStyle='#050a16';x.lineWidth=1;x.strokeRect(X-1.5,Y-1.5,w+3,h+3)}
 function star(X,Y,r,col){x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;x.lineTo(X+Math.cos(a)*q,Y+Math.sin(a)*q)}x.closePath();x.fillStyle=col;x.fill();x.lineWidth=1;x.strokeStyle='#3a2a08';x.stroke()}
 /* a round portrait: the 3D head is drawn into the square, the HUD rings it */
 function face2(X,Y,sz,a,rim){/* the 3D head is drawn straight into the picture and cannot fade with the frame, so it is left out while the frame fades in or out */if(x.globalAlpha>.98)s.ports.push({r:[Math.round(X),Math.round(Y),sz,sz],a});const cx=X+sz/2,cy=Y+sz/2,r=sz/2;x.save();x.beginPath();x.rect(X-1,Y-1,sz+2,sz+2);x.arc(cx,cy,r-1,0,7);x.clip('evenodd');x.fillStyle='#0a0d16';x.fillRect(X-1,Y-1,sz+2,sz+2);x.restore();
  x.lineWidth=5;x.strokeStyle='#050a16';x.beginPath();x.arc(cx,cy,r,0,7);x.stroke();const g=x.createLinearGradient(X,Y,X+sz,Y+sz);g.addColorStop(0,rim[0]);g.addColorStop(.5,rim[1]);g.addColorStop(1,rim[2]);x.lineWidth=3;x.strokeStyle=g;x.stroke()}
 const RIM={b:['#dff2ff','#3f78b4','#a9d2f2'],r:['#ffd8cc','#a8382e','#f2a99a'],y:['#fff4cc','#a88a2e','#f2dc9a'],me:['#fff0c0','#b07a2a','#ffe39a']};
 function hud(){try{hud1()}catch(e){oops(e);try{x.globalAlpha=1;if(s&&s.end)endHud()}catch(e2){console.error('endHud',e2)}}
  /* if something has gone wrong, say so on screen for a few seconds, so it can be reported */
  if(lastErr&&now-lastErr.at<6){try{x.globalAlpha=1;text('Error: '+lastErr.msg.slice(0,90),12,440,{size:12,fill:'#ff9a8c',lw:3})}catch(e){}}}
 function hud1(){if(!s)return;const w=W(),p=s.p;s.ports=[];
  if(s.meet){meetHud();return}
  if(s.paused&&!s.end){pauseHud();return}
  /* labels over officers in view */
  for(const a of s.actors){if(a.kind!==1||a.dead||dist(a,p)>32)continue;const q=S.project([a.x,a.y+2.25,a.z]);if(q[2]<=0||q[0]<0||q[0]>w||q[1]<0||q[1]>448)continue;text(a.name,q[0],q[1]-6,{f:'HerosIt',size:13,al:'center',fill:sc(a.side,BLUE,RED,YEL),lw:3});x.fillStyle='rgba(0,0,0,.7)';x.fillRect(q[0]-22,q[1]-2,44,4);x.fillStyle=sc(a.side,'#4fa6ff','#ff5a48','#ffd23a');x.fillRect(q[0]-22,q[1]-2,44*a.hp/a.max,4)}
  moraleHud();mapHud();playerHud();if(s.target&&s.targetT>0)targetHud();koHud();bandHud();
  /* top-centre: the clock */
  {const T=Math.max(0,s.clock),m=Math.floor(T/60),sec=Math.floor(T%60),cs=Math.floor((T*100)%100),str=`${m}'${String(sec).padStart(2,'0')}"${String(cs).padStart(2,'0')}`,y=touch?62:30;text(str,w/2,y,{f:'Nostra',size:17,al:'center',fill:T<60?'#ff9a8c':chrome(y,12),lw:5})}
  if(s.intro>0&&!s.end&&!s.paused){const k=Math.min(1,(3.2-s.intro)/.4)*Math.min(1,s.intro/.5);x.globalAlpha=k;const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(5,8,18,0)');g.addColorStop(.5,'rgba(5,8,18,.8)');g.addColorStop(1,'rgba(5,8,18,0)');x.fillStyle=g;x.fillRect(0,150,w,84);text(B.name,w/2,184,{f:'Nostra',size:22,al:'center',fill:chrome(184,16),lw:6,track:1.5});text('BATTLE START',w/2,218,{f:'Nostra',size:26,al:'center',fill:'#ffb0a4',line:'#5a0a10',lw:6,track:4});x.globalAlpha=1}
  if(s.big&&s.big.k<2.2&&!s.end){const k=s.big.k,a=Math.min(1,k*5)*Math.min(1,(2.2-k)*3);x.globalAlpha=a;text(s.big.t,w/2,196-k*8,{f:'Nostra',size:30,al:'center',fill:'#ffe9a0',line:'#5a3a00',lw:6,track:3});x.globalAlpha=1}
  if(s.flashK>0){x.fillStyle=`rgba(140,200,255,${s.flashK*.5})`;x.fillRect(0,0,w,448)}
  if(touch&&!s.end)touchHud();
  if(s.end)endHud();else if(s.paused)pauseHud()}
 function moraleHud(){const w=W(),bw=touch?200:236,X=w-bw-18,Y=touch?10:12,h=18,yel=s.my!==undefined?s.my:0,tot=s.mb+s.mr+yel,blue=s.mb/tot,yk=yel/tot;
  pill(X-4,Y-4,bw+8,h+8);x.fillStyle='rgba(10,14,24,.85)';x.fill();x.lineWidth=2;x.strokeStyle='#8aa0b8';x.stroke();
  x.save();pill(X,Y,bw,h);x.clip();let g=x.createLinearGradient(0,Y,0,Y+h);g.addColorStop(0,'#7ab8ff');g.addColorStop(.5,'#1f5fd0');g.addColorStop(1,'#123a8a');x.fillStyle=g;x.fillRect(X,Y,bw*blue,h);
  g=x.createLinearGradient(0,Y,0,Y+h);g.addColorStop(0,'#ff9ab8');g.addColorStop(.5,'#e0285a');g.addColorStop(1,'#8a1230');x.fillStyle=g;x.fillRect(X+bw*blue,Y,bw*(1-blue),h);x.fillStyle='rgba(255,255,255,.85)';x.fillRect(X+bw*blue-1,Y,2,h);if(yk>0){g=x.createLinearGradient(0,Y,0,Y+h);g.addColorStop(0,'#fff0a0');g.addColorStop(.5,'#e8b81c');g.addColorStop(1,'#8a6a10');x.fillStyle=g;x.fillRect(X+bw*blue,Y,bw*yk,h);x.fillStyle='rgba(255,255,255,.85)';x.fillRect(X+bw*(blue+yk)-1,Y,2,h)}x.restore();
  if(yk>0)return;/* three armies: the bar shows all three colours, with no label over the middle */
  const lw=92,lx=X+bw/2-lw/2;plateP(lx,Y-2,lw,h+4,5);g=x.createLinearGradient(0,Y,0,Y+h);g.addColorStop(0,'#e8eef6');g.addColorStop(.5,'#9aa8ba');g.addColorStop(1,'#d8e0ea');x.fillStyle=g;x.fill();x.lineWidth=1.5;x.strokeStyle='#2a3446';x.stroke();
  text('MORALE',X+bw/2,Y+h-3,{f:'Nostra',size:14,al:'center',fill:'#1a2230',lw:0,sh:false,track:.6})}
 function mapHud(){const w=W(),sz=touch?128:150;drawMap(w-sz-14,touch?36:40,sz)}
 function drawMap(X,Y,sz,big){const F=s.F,p=s.p,P=(wx,wz)=>[X+(wx/F.SC+1)/2*sz,Y+(wz/F.SC+1)/2*sz],K=big?sz/150:1;
  x.globalAlpha=big?1:.9;x.drawImage(F.mini,X,Y,sz,sz);x.globalAlpha=1;
  /* the lens round you */
  const[px,py]=P(p.x,p.z);const g=x.createRadialGradient(px,py,2,px,py,15);g.addColorStop(0,'rgba(255,255,230,.35)');g.addColorStop(.8,'rgba(255,250,200,.18)');g.addColorStop(1,'rgba(255,250,200,0)');x.fillStyle=g;x.beginPath();x.arc(px,py,15,0,7);x.fill();x.strokeStyle='rgba(255,255,230,.7)';x.lineWidth=1.5;x.beginPath();x.arc(px,py,13,0,7);x.stroke();
  const ca=s.camYaw;x.fillStyle='rgba(255,255,230,.22)';x.beginPath();x.moveTo(px,py);x.arc(px,py,13,Math.PI/2-ca-.55,Math.PI/2-ca+.55);x.closePath();x.fill();
  if(F.TR.goal){const[gx,gy]=P(...F.TR.goal);x.fillStyle='#ffd970';x.strokeStyle='#3a2a08';x.lineWidth=1;x.beginPath();x.moveTo(gx,gy-4);x.lineTo(gx+4,gy);x.lineTo(gx,gy+4);x.lineTo(gx-4,gy);x.closePath();x.fill();x.stroke()}
  for(const b of s.beacons){const[bx,by]=P(b.x,b.z);x.fillStyle=sc(b.own,'#5aa8ff','#ff4a40','#ffd23a');x.strokeStyle='#fff';x.lineWidth=1;x.beginPath();x.moveTo(bx,by-5);x.lineTo(bx+4,by);x.lineTo(bx,by+5);x.lineTo(bx-4,by);x.closePath();x.fill();x.stroke()}
  for(const a of s.actors){if(a.dead||a.kind)continue;const[ax,ay]=P(a.x,a.z);x.fillStyle=sc(a.side,'#2a58ff','#ff2a2a','#ffcc22');x.fillRect(ax-1.5,ay-1.5,3,3)}
  for(const a of s.actors){if(a.dead||a.kind!==1)continue;const[ax,ay]=P(a.x,a.z),run=s.runner&&s.runner.a===a,blink=run&&Math.sin(now*8)>0,r=big?4:3;x.fillStyle=run?(blink?'#ffffff':'#ffd970'):sc(a.side,'#4fa6ff','#ff6a5a','#ffd84a');x.strokeStyle='#000';x.lineWidth=1;x.fillRect(ax-r,ay-r,2*r,2*r);x.strokeRect(ax-r,ay-r,2*r,2*r);
   if(big&&(a.lead||run))text(a.name,ax,ay-7,{f:'HerosIt',size:12,al:'center',fill:sc(a.side,BLUE,RED,YEL),lw:3})}
  /* you: the green arrow */
  x.save();x.translate(px,py);x.rotate(Math.PI-p.yaw);if(big)x.scale(1.3,1.3);x.beginPath();x.moveTo(0,-7);x.lineTo(5,5);x.lineTo(0,2.5);x.lineTo(-5,5);x.closePath();x.fillStyle='#3cff7a';x.fill();x.lineWidth=1.2;x.strokeStyle='#033a14';x.stroke();x.restore()}
 function playerHud(){const p=s.p,Y=touch?10:358,X=14,sz=64;
  /* the commander's standing order, or how to give one */
  if(canOrder()){const oy=touch?Y+sz+16:Y-8,O=ORDERS[(s.order||0)-1];text('ORDERS',X+2,oy,{f:'Nostra',size:11,fill:'#9fc6ea',lw:3,track:.6});
   text(O?O.n:(touch?'tap ORDERS':'press 1 to 5'),X+64,oy,{f:O?'Nostra':'HerosIt',size:O?13:12,fill:O?'#ffd970':'#cfe0f0',lw:3,track:O?.4:0})}
  face2(X,Y,sz,p,RIM.me);
  const nx=X+sz+4;const g=x.createLinearGradient(nx,0,nx+300,0);g.addColorStop(0,'rgba(220,232,246,.82)');g.addColorStop(.75,'rgba(220,232,246,.5)');g.addColorStop(1,'rgba(220,232,246,0)');x.fillStyle=g;x.fillRect(nx,Y+3,300,24);
  text(p.name,nx+14,Y+21,{f:'HerosIt',size:19,fill:'#2a1e5c',lw:0,sh:false});
  barH(nx+6,Y+32,240,10,p.hp/p.max,p.hp/p.max<.25?'#ff8a7a':'#7af0d8',p.hp/p.max<.25?'#c0302a':'#1a9a86');
  const full=s.gauge>=100||s.latent>0;barH(nx+6,Y+47,276,7,s.gauge/100,full?'#fff6a0':'#ffe24a',full?'#ff9a1a':'#c08a10',full&&s.latent<=0?(.25+.25*Math.sin(now*10)):0);
  if(full&&s.latent<=0)text('LATENT POWER',nx+290,Y+55,{f:'Nostra',size:11,fill:'#ffe9a0',line:'#5a3a00',lw:3});
  /* level */
  const lx=X+12,ly=Y+sz-6;x.beginPath();x.arc(lx,ly,14,0,7);const q=x.createRadialGradient(lx-4,ly-4,2,lx,ly,14);q.addColorStop(0,'#4a5a70');q.addColorStop(1,'#0c1220');x.fillStyle=q;x.fill();x.lineWidth=2.5;x.strokeStyle='#c9a45a';x.stroke();text(String(s.lvl),lx,ly+6,{f:'Nostra',size:16,al:'center',fill:'#fff',lw:3})}
 function targetHud(){const a=s.target,X=14,Y=touch?84:12,sz=58,k=Math.min(1,s.targetT*2);x.globalAlpha=k;face2(X,Y,sz,a,(RIM[a.side]||RIM.r));
  const nx=X+sz+4,g=x.createLinearGradient(nx,0,nx+290,0);g.addColorStop(0,'rgba(220,232,246,.8)');g.addColorStop(.75,'rgba(220,232,246,.45)');g.addColorStop(1,'rgba(220,232,246,0)');x.fillStyle=g;x.fillRect(nx,Y+16,290,40);
  barH(nx+8,Y+5,220,8,a.hp/a.max,'#ff7a6a','#a8141c');
  /* never a rank: the leader on top. A leader is named twice and a sub officer comes under their leader; a soldier, or a beacon's guard
     (whose leader is their army's commander), is named by what they are: Imperial Trooper, Federation Gunner, Chompy Trooper */
  const top=topQ(a.sq),n=Math.min(MOR,top&&top.mo!=null?top.mo:a.kind===1?a.stars|0:1),chief=(B.units.find(u=>u.side===a.side&&u.lead)||{}).name||'';
  const rt=RACE_TITLE[RACE_OF[a.model]],nm2=a.kind?a.name:rt?rt[a.gun?1:0]:(RACE_NAME[RACE_OF[a.model]]||({fed:'Federation',pact:'Pact',bc:'British'})[a.army]||'Imperial')+(a.gun?' Gunner':' Trooper'),nm1=(a.sq&&a.sq.cmd)||(a.kind?a.name:chief);
  text(nm1,nx+14,Y+34,{f:'HerosIt',size:17,fill:'#5c1a3a',lw:0,sh:false});text(nm2,nx+14,Y+52,{f:'HerosIt',size:15,fill:'#5c1a3a',lw:0,sh:false});
  for(let i=0;i<n;i++)star(nx+200+(i%4)*11,Y+28+(i>>2)*10,5.5,GOLD);x.globalAlpha=1}
 function koHud(){const w=W(),cx=w-50,cy=touch?224:394,r=touch?24:30;
  if(!touch){const g=x.createLinearGradient(w-230,0,cx,0);g.addColorStop(0,'rgba(230,120,40,0)');g.addColorStop(1,'rgba(230,120,40,.95)');x.fillStyle=g;x.fillRect(w-230,cy+8,180,3)}
  const q=x.createRadialGradient(cx-r*.35,cy-r*.4,2,cx,cy,r);q.addColorStop(0,'#ffb070');q.addColorStop(.45,'#b8501c');q.addColorStop(1,'#3a1206');x.fillStyle=q;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.lineWidth=2;x.strokeStyle='#1a0602';x.stroke();
  const n=String(s.ko),sz=n.length>3?r*.82:n.length>2?r*1.0:r*1.25;text(n,cx-r*.2,cy+sz*.36,{f:'Nostra',size:sz,al:'center',fill:'#ffffff',line:'#30303a',lw:5});
  text('K.O.COUNT',cx+r*.4,cy+r+(touch?14:12),{f:'HerosIt',size:touch?13:16,al:'right',fill:'#7dff5a',line:'#06300c',lw:4})}
 function bandHud(){const w=W(),Y=300,h=36;if(s.band.length>6)s.band.splice(0,s.band.length-6);if(!s.cur&&s.band.length){s.cur=s.band.shift();s.cur.t0=now;if(s.cur.voice)Sound.say(s.cur.voice.src)}if(!s.cur)return;const c=s.cur,dur=c.voice?Math.max(3.6,c.voice.d+.35):c.rd||(c.who?3.6:2.6),life=now-c.t0;if(life>dur&&(s.band.length||life>dur+.4)){s.cur=null;return}
  /* the end screen covers this strip: the band fades out as it comes up, and the voice plays on underneath */
  const a=Math.min(1,life*6)*Math.min(1,(dur+.4-life)*4)*(s.end?1-sstep(.3,1.1,s.end.t):1);if(a<=0)return;x.globalAlpha=a;x.fillStyle='rgba(30,34,44,.62)';x.fillRect(0,Y,w,h);x.fillStyle='rgba(255,255,255,.08)';x.fillRect(0,Y,w,1);
  const L=c.who?76:0,room=w-L-24;let z=19,tw=0;for(;z>=12;z--){x.font=z+'px Heros';tw=c.parts.reduce((n,p)=>n+x.measureText(p.t).width,0);if(tw<=room)break}let X=c.who?L+8:Math.max(12,w/2-tw/2);
  for(const p of c.parts){text(p.t,X,Y+19+z*.32,{size:z,fill:p.c==='b'?'#8f9cff':p.c==='r'?'#ff7a72':p.c==='y'?'#ffd94a':p.c==='g'?'#ffd970':'#eef0f4',lw:3});x.font=z+'px Heros';X+=x.measureText(p.t).width}
  if(c.who)face2(14,Y-22,56,c.who,(RIM[c.who.side]||RIM.r));x.globalAlpha=1}
 function meetHud(){const w=W(),m=s.meet,k=Math.min(1,m.t*4);x.fillStyle='#000';x.fillRect(0,0,w,22*k);x.fillRect(0,448-104*k,w,104*k);
  x.globalAlpha=Math.min(1,Math.max(0,(m.t-.3)*3));text(m.title,w/2,448-78,{size:17,al:'center',fill:'#9fb6cc',lw:3});
  /* long lines wrap inside the bar, smaller if they need three rows */
  const wrap=(sz)=>{x.font=sz+'px Heros';const out=[];let cur='';for(const wd of m.line.split(' ')){const t=cur?cur+' '+wd:wd;if(x.measureText(t).width>w-70&&cur){out.push(cur);cur=wd}else cur=t}if(cur)out.push(cur);return out};
  let sz=20,L=wrap(sz);if(L.length>2){sz=16;L=wrap(sz)}const lh=sz+4,y0=448-50+(L.length<2?10:0);
  x.globalAlpha=Math.min(1,Math.max(0,(m.i?m.lt*4:(m.t-.3)*3)));L.slice(0,3).forEach((l,r)=>text(l,w/2,y0+r*lh,{size:sz,al:'center',fill:'#e8e8ec',lw:3}));x.globalAlpha=1;
  if(!touch)text(m.i<m.lines.length-1?'J: next':'J: skip',w-16,16,{size:12,al:'right',fill:'#9fb6cc',lw:3})}
 function touchHud(){const b=tB();x.globalAlpha=.55;for(const[k,[bx,by,r]]of Object.entries(b)){x.beginPath();x.arc(bx,by,r,0,7);x.fillStyle=k==='mus'&&s.gauge>=100?'rgba(255,200,60,.7)':'rgba(20,40,80,.6)';x.fill();x.lineWidth=2;x.strokeStyle='#cfe6f8';x.stroke();
   const lb={atk:'ATTACK',chg:'CHARGE',mus:'LATENT',pause:'II',ord:'ORDERS',o1:'ADVANCE',o2:['FOLLOW','ME'],o3:['FOLLOW','BACK'],o4:['CAPTURE','BEACONS'],o5:['MAIN','CAMP']}[k];
   if(Array.isArray(lb))lb.forEach((t,i)=>text(t,bx,by+i*11,{f:'Nostra',size:9,al:'center',fill:s.order===+k.slice(1)?'#ffd970':'#fff',lw:3}));
   else text(lb,bx,by+5,{f:'Nostra',size:k==='atk'?15:k==='pause'?15:k==='ord'||k[0]==='o'?9:12,al:'center',fill:k==='o1'&&s.order===1?'#ffd970':'#fff',lw:3})}
  if(stick){x.beginPath();x.arc(stick.x,stick.y,46,0,7);x.strokeStyle='#cfe6f8';x.stroke();x.beginPath();x.arc(stick.x+stick.dx*46,stick.y-stick.dy*46,18,0,7);x.fillStyle='rgba(200,230,255,.5)';x.fill()}x.globalAlpha=1}
 /* the pause screen is the briefing again: the war table behind (the stage draws it, with every standard where it stands now),
    the battle's name top left, its clock top right, the menu down the left with RETREAT where START was, and the key to the map */
 /* unit info, as on the briefing: the two sides listed left and right, the chosen unit's card along the bottom with its portrait, the map closed in on it */
 const uiPad=q=>{const n=uiOffs(q).length;return n<3?0:n>4?28:16},uiOffs=q=>{const i=s.squads.indexOf(q),c=inCharge(q);/* the officer now in charge heads the card, so he is not listed again */return s.squads.filter(z=>z!==q&&z!==c&&z.top===i&&z.o)};
 const uiRect=q=>[Math.round(W()/2-182-uiPad(q)),331,74,78];
 function unitHud(){const w=W(),q=s.ui.q,u=q.u,t=topQ(q),mo=t&&t.mo!=null?t.mo:q.mo|0,cu=inCharge(q),Q=cu||q,up=!!(Q.o&&!Q.o.dead),star=(X,Y,r,col)=>{x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,k=i%2?r*.45:r;x.lineTo(X+Math.cos(a)*k,Y+Math.sin(a)*k)}x.closePath();x.fillStyle=col;x.fill()};
  plate(22,18,158,40);text('UNIT INFO',38,44,{f:'Nostra',size:17,fill:chrome(44,12),lw:5,track:.8});
  const H=touch?34:24,bw=touch?190:158;
  for(const side of[s.p.side,uiOther()]){const mine=side===s.p.side,X=mine?22:w-22-bw,Y=touch?62:84,L=uiList(side),rh=z=>uiProxy(z)?H*2:H;plate(X,Y,bw,30+L.reduce((t,z)=>t+rh(z),0),{edge:sc(side,'#4f8fd8','#c05048','#c0a040')});
   text(mine?(B.lists||[])[0]||'Allies':(B.lists||[])[side==='y'?2:1]||'Enemy',X+14,Y+21,{f:'HerosIt',size:15,fill:sc(side,BLUE,RED,YEL),lw:3});
   let y=Y+30;L.forEach(z=>{const on=z===q,zc=inCharge(z),alive=!!zc||!!(z.o&&!z.o.dead),px=uiProxy(z),hh=rh(z),fill=!alive?'#66788c':on?'#fff':sc(side,'#a9cdf6','#f6b4aa','#f6e2a0');if(on){const g=x.createLinearGradient(X,0,X+bw,0),c=sc(side,'44,120,236','214,44,50','214,170,40');g.addColorStop(0,`rgba(${c},.95)`);g.addColorStop(1,`rgba(${c},.15)`);x.fillStyle=g;x.fillRect(X+3,y,bw-6,hh-2)}
    if(px){const L0=s.late.find(v=>v.name===z.u.sub);if(L0.lead||L0.star)star(X+14,y+H/2,5,'#ffd970');text(L0.name,X+(L0.lead||L0.star?24:14),y+H/2+5,{size:touch?17:15,fill,lw:3});text(zc?zc.o.name:z.u.name,X+34,y+H+H/2+4,{size:touch?16:14,fill,lw:3})}
    else{if(z.u.lead||z.u.star)star(X+14,y+H/2,5,alive?'#ffd970':'#6b6b6b');text(zc?zc.o.name:z.u.name,X+(z.u.lead||z.u.star?24:14),y+H/2+5,{size:touch?17:15,fill,lw:3})}y+=hh})}
  /* the card, with a hole for the portrait the stage draws */
  const d=uiPad(q),cx=Math.round(w/2),X=cx-192-d,Y=322,cw=384+2*d,ch=96,[rx,ry,rw,rh]=uiRect(q);
  x.save();x.beginPath();x.rect(0,0,w,448);x.rect(rx+rw,ry,-rw,rh);x.clip('evenodd');plate(X,Y,cw,ch,{edge:sc(q.side,'#4f8fd8','#c05048','#c0a040')});x.restore();
  x.lineWidth=2;x.strokeStyle=sc(q.side,'#8fc6ff','#ff9a8c','#ffe08c');x.strokeRect(rx,ry,rw,rh);if(!up){x.fillStyle='rgba(8,10,16,.7)';x.fillRect(rx,ry,rw,rh);text('FALLEN',rx+rw/2,ry+rh/2+5,{f:'Nostra',size:12,al:'center',fill:'#ff9a8c',lw:3})}
  const L0=cx-96-d,nm0=cu?cu.o.name:u.name,rk0=cu?cu.u.rank:u.rank;text(nm0.toUpperCase(),L0,Y+25,{f:'Nostra',size:15,fill:chrome(Y+25,11),lw:4,track:.4});{const room=(uiOffs(q).length>2||(u.sub&&!uiProxy(q))?40:76)+88;let rz=14;for(;rz>9;rz--){x.font=rz+'px Heros';if(x.measureText(rk0||'').width<=room)break}text(rk0||'',L0,Y+42,{size:rz,fill:sc(q.side,BLUE,RED,YEL),lw:3})}
  text('Morale',L0,Y+60,{size:13,fill:'#9fb6cc',lw:3});for(let i=0;i<MOR;i++)star(L0+56+i*11,Y+56,5,i<mo?'#ffd970':'rgba(255,255,255,.16)');
  const bar=(lab,y,v,c0,c1)=>{text(lab,L0,y,{size:13,fill:'#9fb6cc',lw:3});x.fillStyle='rgba(0,0,0,.65)';x.fillRect(L0+50,y-10,84,10);const g=x.createLinearGradient(0,y-10,0,y);g.addColorStop(0,c0);g.addColorStop(1,c1);x.fillStyle=g;x.fillRect(L0+51,y-9,82*clamp(v),8)};
  const QM=Q.men,men=QM.filter(m=>!m.dead).length;bar('Health',Y+75,up?Q.o.hp/Q.o.max:0,'#ff9a8c','#c0392b');bar('Troops',Y+89,QM.length?men/QM.length:0,'#9df07a','#2f9a48');text(men+'/'+QM.length,L0+92,Y+88,{size:10,al:'center',fill:'#fff',lw:3});
  /* officers, greyed once they have fallen; or who this unit serves under */
  /* one standing in for a commander not yet on the field is a leader for now: his card lists his own officers, not whom he serves */
  const O=uiOffs(q),sub=u.sub&&B.units.some(v=>v.name===u.sub)&&!uiProxy(q),grid=O.length>2,tall=O.length>4,four=O.length>6,ox=grid?cx+40:cx+76;
  text(sub?'Serves under':'Officers',ox,Y+43,{f:'HerosIt',size:14,fill:'#cfe6f8',lw:3});
  const names=sub?[[u.sub,1]]:O.map(z=>[z.u.name,!z.o.dead]);(names.length?names:[['None',1]]).forEach(([n,al],i)=>text(n,grid?ox+(i%2)*(tall?92:80):ox,(four?Y+57:tall?Y+60:Y+64)+(grid?i>>1:i)*(four?12:tall?15:18),{size:four?12:grid?13:14,fill:!names.length?'#7d8ea0':al?(sc(q.side,'#a9cdf6','#f6b4aa','#f6e2a0')):'#5d6b7a',lw:3}));
  if(!touch)text('Arrows: choose   Esc: back',w-22,440,{size:12,al:'right',fill:'#9fb6cc',lw:3})}
 function pauseHud(){if(s.ui){unitHud();return}const w=W(),ON={edge:'#e8f6ff',top:'rgba(44,120,236,.95)',bot:'rgba(12,50,140,.95)'};
  const tee=(X,Y,k,col)=>{x.fillStyle='#050a16';x.fillRect(X-7*k-1,Y-6*k-1,14*k+2,5*k+2);x.fillRect(X-2.4*k-1,Y-2*k,4.8*k+2,8*k+1);x.fillStyle=col;x.fillRect(X-7*k,Y-6*k,14*k,5*k);x.fillRect(X-2.4*k,Y-2*k,4.8*k,8*k)};
  /* top left: the battle */
  plate(22,18,B.yellow?366:316,62);text(B.name,38,43,{f:'Nostra',size:15,fill:chrome(43,11),lw:4,track:.4});
  /* the armies: in a three-way battle all three, by their short names, as on the briefing */
  {const NM=B.yellow?(B.key||[]).slice(0,3):[B.blue||'',B.red||''];let hx=38;NM.forEach((n,i)=>{if(i){text('vs',hx+10,67,{f:'HerosIt',size:14,fill:'#cfd9e4',lw:3});hx+=32}x.font='15px Heros';const wd=x.measureText(n).width;text(n,hx,67,{size:15,fill:[BLUE,RED,YEL][i],lw:3});hx+=wd})}
  {const me=B.units.find(u=>u.you);if(me&&me.sub&&!s.slotMode)text('Under '+me.sub,38,96,{f:'HerosIt',size:13,fill:'#ffd970',lw:3})}
  /* top right: paused, and the clock still standing where it stopped */
  const T=Math.max(0,s.clock),clk=`${Math.floor(T/60)}'${String(Math.floor(T%60)).padStart(2,'0')}"${String(Math.floor((T*100)%100)).padStart(2,'0')}`;
  text('PAUSED  \u00b7  '+s.D.n,w-22,34,{f:'Nostra',size:13,al:'right',fill:'#bfe6ff',lw:4,track:.8});text(B.clockName||'Time left',w-22,54,{size:14,al:'right',fill:'#9fb6cc',lw:3});text(clk,w-22,79,{f:'Nostra',size:21,al:'right',fill:T<60?'#ff9a8c':chrome(79,15),lw:5});
  {const own=s.beacons.filter(b=>b.own===s.p.side).length;text(`K.O. ${s.ko}   Officers ${s.kills}`+(s.beacons.length?`   Beacons ${own}/${s.beacons.length}`:''),w-22,100,{size:13,al:'right',fill:'#cfe0f0',lw:3})}
  /* left: the menu, or the save slots */
  if(s.slotMode){const slots=U.slots?U.slots():[];text(s.slotMode==='save'?'SAVE TO':'LOAD FROM',24,touch?84:96,{f:'Nostra',size:13,fill:chrome(touch?84:96,10),lw:4,track:1});
   menuRects().forEach(([a,b,c,d],i)=>{const on=i===s.ssel,sv=slots[i],lab=i<3?'SLOT '+(i+1)+(sv?'':'  EMPTY'):'BACK',dis=i<3&&!sv&&s.slotMode==='load';plate(a,b,c,d,on?ON:{});text(lab,a+16,b+d/2+5,{f:'Nostra',size:touch?17:14,fill:on?'#fff':dis?'#66788c':'#b4c8dc',lw:4,track:.5})})}
  else PAUSE.map((p,i)=>pauseBtn(i)).forEach(([a,b,c,d],i)=>{const on=i===s.sel,k=PAUSE[i],go=k==='RETREAT',dis=k==='LOAD'&&!(U.peek&&U.peek());
   plate(a,b,c,d,on?(go?{edge:'#ffb0a0',top:'rgba(226,50,52,.95)',bot:'rgba(110,10,20,.95)'}:ON):go?{edge:'#b4433f',top:'rgba(84,18,24,.9)',bot:'rgba(34,6,12,.92)'}:{});
   text(k,a+16,b+d/2+(go?6:5),{f:'Nostra',size:go?(touch?19:17):touch?17:14,fill:on?'#fff':go?'#ffb9ae':dis?'#66788c':'#b4c8dc',lw:4,track:.5})});
  /* the key to the map */
  {const K=[['#4be58c','You'],['#3f86ff',(B.key||[])[0]||'Allies'],['#f0403a',(B.key||[])[1]||'Enemy'],...((B.key||[])[2]?[['#ffd23a',B.key[2]]]:[])],ky=K.length>3?19:0;K.forEach(([c,n],i)=>{tee(34,(touch?374:366)-ky+i*19,.9,c);text(n,50,(touch?378:370)-ky+i*19,{size:touch?16:14,fill:'#b9cadb',lw:3})})}
  /* bottom right: what just happened, or the last save */
  {const sv=U.peek&&U.peek(),R=w-22;if(s.pmsg&&now-s.pmsg.at<5)U.para(s.pmsg.t,R-300,410,300,16,{size:13,fill:s.pmsg.ok?'#9dff9a':'#ffb0a4',lw:3});
   else if(s.slotMode&&s.ssel<3){const v=(U.slots?U.slots():[])[s.ssel];if(v){text(s.slotMode==='save'?'WILL REPLACE':'SLOT '+(s.ssel+1),R,404,{f:'Nostra',size:11,al:'right',fill:'#7f98b2',lw:3,track:.6});text(v.label.slice(0,70),R,422,{size:12,al:'right',fill:'#cfe0f0',lw:3})}else text('Empty slot.',R,422,{size:13,al:'right',fill:'#7f98b2',lw:3})}
   else if(sv){text('LAST SAVE',R,404,{f:'Nostra',size:11,al:'right',fill:'#7f98b2',lw:3,track:.6});text(sv.label.slice(0,70),R,422,{size:12,al:'right',fill:'#cfe0f0',lw:3})}
   else text('No saved game yet.',R,422,{size:13,al:'right',fill:'#7f98b2',lw:3})}
  /* a panel over the map, as on the briefing: the controls, or the conditions */
  if(s.showKeys||s.showCond){const[X,Y,bw,bh]=touch?[246,92,w-268,290]:[232,110,w-254,286];plate(X,Y,bw,bh,{top:'rgba(14,26,48,.95)',bot:'rgba(5,9,20,.95)'});
   text(s.showKeys?'CONTROLS':'CONDITIONS',X+18,Y+34,{f:'Nostra',size:19,fill:chrome(Y+34,14),lw:5,track:.8});x.fillStyle='rgba(140,190,240,.5)';x.fillRect(X+18,Y+44,bw-60,1);let y=Y+72;const z=touch?15:14;
   if(s.showKeys){const L=touch?[['Move','Left thumb, anywhere'],['Attack','ATTACK: press again to keep the combo going'],['Charge','CHARGE: each officer’s own heavy blow'],['Latent','LATENT, when the gauge under your health is full'],['Orders','ORDERS, when you command the battle: pick one of the five']]:[['Move','W A S D or arrows, left stick'],['Attack','J, Space or Enter; pad Square. Again to combo'],['Charge','K or X; pad Triangle. Each officer’s own heavy blow'],['Latent Power','L or C; pad Circle, when the yellow gauge is full'],['Camera','Q and E; shoulder buttons'],['Orders','As commander: 1 Advance, 2 Follow me, 3 Follow back, 4 Beacons, 5 Main camp; pad Select'],['Pause','Esc or P; pad Start']];
    y-=6;for(const[a,b]of L){text(a,X+18,y,{size:z-1,fill:'#8fb2d0',lw:3});y=U.para(b,X+120,y,bw-140,z+2,{size:z-1,fill:'#eef5fb',lw:3})+3}
    if(y<Y+bh-44)U.para('Beacons send reinforcements. Stand in an enemy beacon’s ring with no enemy near to capture it.',X+18,y+4,bw-36,z+2,{size:z-2,fill:'#cfe6f8',lw:3})}
   else{text('VICTORY',X+18,y,{f:'Nostra',size:14,fill:BLUE,lw:4,track:.6});y+=24;for(const q of B.victory||[]){tee(X+26,y-5,.8,'#3f86ff');y=U.para(q,X+42,y,bw-60,20,{size:z+2,fill:'#fff',lw:3})+6}
    y+=16;text('DEFEAT',X+18,y,{f:'Nostra',size:14,fill:RED,lw:4,track:.6});y+=24;for(const q of B.defeat||[]){tee(X+26,y-5,.8,'#f0403a');y=U.para(q,X+42,y,bw-60,20,{size:z+2,fill:'#fff',lw:3})+6}}
   if(!touch)text('Back',X+18,Y+bh-16,{f:'HerosIt',size:17,fill:'#cfe6f8',lw:3})}}

 /* ----- GAME OVER: the one you played, and the last word on them ----- */
 const EPITAPH={
  croxian:['The ice keeps Croxian Mascar. Far to the north, a father never hears the news.','The ferry slips into the dark without him. Hawthorne will want to know why his best general came home empty-handed.'],
  wanderer:['The wanderer never reaches the ferry. Whatever they were running from, the ice keeps the secret.','The last ferry north sails without them. The ice closes in, and no one comes looking.'],
  orion:['Orion Mascar falls far from London. The man who ended one war does not live to end another.','Orion carries everyone he can, and it is not enough. He kneels in the snow and counts who was left behind.'],
  thomas:['The Grand Imperarch falls in the snow. Terra Imperia loses the one man it was sworn to.','Thomas Hawthorne watches the night slip out of his grasp. He has lost before. He has never forgiven it.'],
  malia:['For once, the plan does not hold. Malia de Toro does not come home.','Behind schedule, and beaten. Malia calls the retreat, and starts planning the next one.'],
  james:['James Brown sinks into the cold a second time. This time, no one winches him out.','The oath is broken. Somewhere, Hawthorne is told, and the reactor in James\u2019s chest beats a little faster.'],
  nico:['Lady Luck\u2019s luck runs out. A farmhouse east of Ad-Nostra waits for a mother who is not coming home.','Not her night. Nico holsters her pistols and swears it will not happen twice.'],
  darius:['President Ancin falls on the ice. The Federation he rebuilt will have to go on without him.','Darius has rebuilt from worse. He walks off the ice already counting what it will take.'],
  josiah:['Josiah Williams I falls on the kind of field he spent a lifetime sending others to. Federation Command will need a new chief.','For once, his order is not carried out. Josiah walks off the field already writing the report.'],
  khazglar:['The old craftsman falls far from his mountain. Olympus Mons is quiet without him.','Khazglar sets down his hammer and starts listing what needs fixing. It is a long list.'],
  kizna:['Kizna\u2019s pink lights go out. On Charon, her brother keeps a channel open for a signal that does not come.','Kizna falls back to patch her plating. She has already worked out where the odds went wrong.'],
  charon:['Charon\u2019s lights go out one by one. Somewhere on Charon Station, a maintenance log stops updating.','Charon: tactical withdrawal logged. Repairs scheduled.'],
  nyrexia:['Nyrexia Erisconos falls, and the court of Eris loses the one who came back for it.','Nyrexia slips away into the cold, as she did once before. She will be back.'],
  alexia:['The usurper falls. Eris will not mourn her.','Alexia retreats to her citadel and counts which of her courtiers watched her lose.'],
  josiah2:['Josiah Williams II falls where his father would never have gone. The Prime Secretary\u2019s voice goes quiet.','Josiah shoulders his rifle and walks off the field. The next war will need him more.'],
  hak:['The Emperor hears the battle end, and nothing after. The Chompy Empire mourns its patient ruler.','Hak Chompjak V listens to the retreat sound across the ice, and learns something he did not want to know.'],
  vishara:['The oldest oath in the galaxy is broken. Vishara Erisconos falls, and Eris grieves.','An oath sworn and not kept. For the first time in an age, Vishara has something to atone for.']};
 const epitaph=e=>{const p=s.p,E=(B.epitaph&&B.epitaph[p.model])||(B.set&&B.set!=='ross'?null:EPITAPH[p.model])||EPITAPH[p.model];if(E)return E[e.fell?0:1];return e.fell?p.name+' falls'+(B.place?' on '+B.place:'')+'. The battle is lost.':'The battle is lost, and '+p.name+' with it.'};
 function gameOverHud(){const w=W(),e=s.end,t=endT(),p=s.p;
  {const sz=124,PX=Math.round(w/2)-224,PY=146;x.save();if(t>1.3){x.beginPath();x.rect(0,0,w,448);x.arc(PX+sz/2,PY+sz/2,sz/2-1,0,7);x.clip('evenodd')}x.fillStyle=`rgba(2,2,6,${.88*sstep(.4,2.0,t)})`;x.fillRect(0,0,w,448);x.restore()}
  /* a red bar behind the words, then the words */
  const k=sstep(.6,1.4,t),gy=96;x.globalAlpha=k;{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(140,10,16,0)');g.addColorStop(.5,'rgba(140,10,16,.55)');g.addColorStop(1,'rgba(140,10,16,0)');x.fillStyle=g;x.fillRect(0,gy-44,w,62)}
  text('GAME OVER',w/2,gy+(1-k)*-14,{f:'Nostra',size:52,al:'center',fill:'#ff4a3c',line:'#2a0004',lw:9,track:9});x.globalAlpha=1;
  /* the one who fell, and their last word */
  const a=sstep(1.3,2.1,t);if(a<=0)return;x.globalAlpha=a;const sz=124,cx=Math.round(w/2),PX=cx-224,PY=146,TX=PX+sz+22,TW=Math.min(330,w-TX-24);
  face2(PX,PY,sz,p,['#ffd0c8','#8a1a16','#f0a090']);
  text(p.name.toUpperCase(),TX,PY+20,{f:'Nostra',size:18,fill:chrome(PY+20,13),lw:5,track:.8});text(p.rank||'',TX,PY+40,{size:14,fill:'#ff9a8c',lw:3});
  let y=U.para(epitaph(e),TX,PY+66,TW,20,{size:16,fill:'#eef0f4',lw:3});U.para(e.why,TX,y+4,TW,17,{f:'HerosIt',size:13,fill:'#9fb6cc',lw:3});
  /* how far they got */
  const T=s.t,st=[['TIME',`${Math.floor(T/60)}'${String(Math.floor(T%60)).padStart(2,'0')}"`],['K.O.',String(s.ko)],['OFFICERS',String(s.kills)],['LEVEL',String(s.lvl)]];
  st.forEach(([l,v],i)=>{const X=cx-210+i*140;text(l,X,312,{f:'Nostra',size:11,fill:'#8f7a80',lw:3,track:.8});text(v,X,330,{f:'Nostra',size:17,fill:'#fff',lw:4})});x.globalAlpha=1;
  if(t>2.4)menuRects().forEach(([a2,b,c,d],i)=>{const on=i===s.sel;plate(a2,b,c,d,on?{edge:'#ffd0c8',top:'rgba(200,40,40,.95)',bot:'rgba(90,10,14,.95)'}:{edge:'#8a3a36',top:'rgba(50,12,16,.9)',bot:'rgba(20,4,8,.92)'});text(endOpts()[i][0],a2+c/2,b+26,{f:'Nostra',size:15,al:'center',fill:on?'#fff':'#e0b4ae',lw:4,track:.5})})}
 function endHud(){if(!s.end.win){gameOverHud();return}const w=W(),e=s.end,t=endT(),k=sstep(0,.6,t);x.fillStyle=`rgba(3,6,14,${.55*sstep(1.2,2.4,t)})`;x.fillRect(0,0,w,448);
  const y=lerp(200,120,sstep(1.6,2.4,t));x.globalAlpha=k;text(e.win?'VICTORY':'DEFEAT',w/2,y,{f:'Nostra',size:46,al:'center',fill:e.win?chrome(y,32):'#ff8a7a',line:e.win?'#0a3a8c':'#4a0a10',lw:8,track:6});
  x.globalAlpha=sstep(1.6,2.4,t);text(e.why,w/2,y+34,{size:17,al:'center',fill:'#eef5fb',lw:3});
  /* what this victory unlocked, in gold across the top */
  {const U2=e.unlocks||[];if(U2.length&&t>2.6){const k2=sstep(2.6,3.2,t),sz=U2.length>3?12:15;x.globalAlpha=k2;U2.slice(0,5).forEach((n,i)=>{const yy=(U2.length>3?24:30)+i*(sz+(U2.length>3?4:6)),msg='CONGRATULATIONS, YOU HAVE NOW UNLOCKED '+n+'!';let z=sz;for(;z>9;z--){x.font=z+'px Nostra';if(x.measureText(msg).width+msg.length*.6<w-40)break}text(msg,w/2,yy,{f:'Nostra',size:z,al:'center',fill:'#ffd970',line:'#5a3a00',lw:5,track:.6})});x.globalAlpha=1}}
  if(t>2.0){const T=s.t,rows=[['Time',`${Math.floor(T/60)}'${String(Math.floor(T%60)).padStart(2,'0')}"`],['K.O. count',String(s.ko)],['Officers defeated',String(s.kills)],['Level',String(s.lvl)]];
   plate(w/2-170,186,340,150);rows.forEach(([a,b],i)=>{text(a,w/2-146,220+i*30,{size:17,fill:'#8fb2d0',lw:3});text(b,w/2+146,220+i*30,{f:'Nostra',size:17,al:'right',fill:'#fff',lw:4})})}
  if(t>2.4)menuRects().forEach(([a,b,c,d],i)=>{const on=i===s.sel;plate(a,b,c,d,on?{edge:'#e8f6ff',top:'rgba(44,120,236,.95)',bot:'rgba(12,50,140,.95)'}:{});text(endOpts()[i][0],a+c/2,b+26,{f:'Nostra',size:15,al:'center',fill:on?'#fff':'#b4c8dc',lw:4,track:.5})});x.globalAlpha=1}

 /* ----- saving: the battle as plain data, people by number ----- */
 const plain=o=>{const r={};for(const k in o){const v=o[k];if(v==null||typeof v!=='object'){if(typeof v!=='function')r[k]=v}else if(Array.isArray(v)&&v.every(e=>e==null||typeof e!=='object'||Array.isArray(e)&&e.every(f=>typeof f!=='object')))r[k]=v}return r};
 function snapshot(){const A=s.actors,ai=a=>a?A.indexOf(a):-1,Q=s.squads,qi=q=>Q.indexOf(q);
  const actors=A.map(a=>{const o=plain(a);delete o.bm;o.sqI=qi(a.sq);return o});
  const squads=Q.map(q=>{const o=plain(q);o.uI=B.units.indexOf(q.u);o.uN=q.u&&q.u.name;if(o.uI<0)o.u={name:q.u.name,side:q.u.side,army:q.u.army};o.o=ai(q.o);o.men=q.men.map(ai).filter(i=>i>=0);o.foe=ai(q.foe);return o});
  const keep=['t','mb','mr','my','ko','lvl','kills','clock','gauge','latent','lpT','lpTick','lpN','camYaw','said','warn','items','arrived','diff','order'];
  return{roster:B.units.map(u=>u.name),actors,squads,p:ai(s.p),beacons:s.beacons.map(b=>({...plain(b),q:qi(b.q)})),runner:s.runner&&{q:qi(s.runner.q),a:ai(s.runner.a),lose:s.runner.lose,you:s.runner.you,go:s.runner.go,vi:s.runner.vi||0},
   met:[...s.met],clash:[...s.clash],...Object.fromEntries(keep.filter(k=>s[k]!==undefined).map(k=>[k,JSON.parse(JSON.stringify(s[k]))]))}}
 /* a save only fits the battle it was made in: one made before its line-up changed (units added, removed or reordered) cannot be put back, so the battle starts fresh instead of breaking */
 function fits(d){try{if(d.roster)return d.roster.length===B.units.length&&d.roster.every((n,i)=>B.units[i].name===n);
   const me=d.actors[d.p],mq=me&&d.squads[me.sqI];if(!mq)return false;if(mq.uI>=0&&!(B.units[mq.uI]&&B.units[mq.uI].you))return false;
   return d.squads.every(q=>q.uI<0||(B.units[q.uI]&&B.units[q.uI].side===q.side&&(!q.uN||B.units[q.uI].name===q.uN)))}catch(e){return false}}
 function restore(d){if(!s)return false;if(!fits(d)){s.paused=true;s.sel=0;pmsg('This save was made before this battle changed, so it starts again from the beginning. Choose RESUME.',1);return false}
  const A=d.actors.map(o=>({...o})),Q=d.squads.map(o=>({...o}));
  Q.forEach(q=>{q.u=q.uI>=0?B.units[q.uI]:q.u;delete q.uN;q.o=q.o>=0?A[q.o]:null;q.men=q.men.map(i=>A[i]);q.foe=q.foe>=0?A[q.foe]:null;delete q.uI});
  A.forEach(a=>{a.sq=Q[a.sqI]||null;delete a.sqI;a.style=styleOf(a.model);a.tgt=null;a.re=0});
  Object.assign(s,{actors:A,squads:Q,p:A[d.p],met:new Set(d.met),clash:new Set(d.clash),bolts:[],fx:[],pend:[],band:[],cur:null,big:null,target:null,targetT:0,intro:0,shake:0,slow:1,hitStop:0,flashK:0,camInit:0,meet:null,end:null,left:0,showKeys:0,paused:true,sel:0});
  for(const k of['t','mb','mr','my','ko','lvl','kills','clock','gauge','latent','lpT','lpTick','lpN','camYaw','said','warn','items','arrived','diff','order'])if(d[k]!==undefined)s[k]=d[k];if(!DIFFS[s.diff])s.diff=DIFF_DEFAULT;s.D=stageScale(DIFFS[s.diff],s.stageK);
  s.arrived=s.arrived||[];if(B.bossLast&&s.arrived.includes(B.bossLast)){const w=s.actors.find(isLast);if(w)w.aura=1;if(B.bossTheme)Sound.boss(B.bossTheme)}s.late=B.units.filter(u=>u.late&&!s.arrived.includes(u.name));
  s.beacons=d.beacons.map(b=>({...b,q:Q[b.q]}));s.runner=d.runner&&{...d.runner,q:Q[d.runner.q],a:A[d.runner.a]};
  Object.assign(s.p,{trail:[],act:null,queue:0,hurt:0});rehash();camera(1,{cam:0});pmsg('Saved game loaded. Choose RESUME to carry on.',1);return true}

 return{press(k){hit[k]=1},uiPortrait:()=>s&&s.ui?{q:acting(s.ui.q),rect:uiRect(s.ui.q)}:null,canFight,start,snapshot,restore,frame,hud,act,mouseDown,mouseMove,get s(){return s},stop(){s=null;stick=null;keys={}},get over(){return!!(s&&s.end&&endT()>2.4)}}}
