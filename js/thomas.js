'use strict';
/* ---------- THOMAS HAWTHORNE'S CAMPAIGN: ten chapters, the last four on one of two paths.
     1   The Battle of New London   November 2090      Orion's Chapter 1, played as Thomas, sixteen, his apprentice.
     2   The Beach at Dover         December 2090      the half of the Battle of Dover the game never showed: Thomas brings down the Tidebreaker.
     3   Emergency in Kaliningrad   winter 2094        Orion's Chapter 4, played as Thomas, holding the hospital gate.
     4   The Battle for Harbin      spring 2095        Orion and Thomas against Marshal Yi Liang, and the end of the Third World War.
     5   Exodus from New London     June 2125          the Wanderer's Chapter 2 from the Imperarch's side: stop the wanderer before the transport.
     6   Exile from Earth           August 2125        Darius Ancin's Chapter 4 from the Imperarch's side. Ancin is beaten on the grass of the inner
                                                       bailey, and Thomas decides his fate: kill him (A) or let him go (B). Either way, something in
                                                       violet armour comes up behind Thomas and leaves him in the grass. It is the first time he sees it.
     7A  The Martian on Mars        September 2125     Thomas takes Malia's place on the mountain, and wins Khazglar and Charon.
     8A  The Siege of Janira Prime  September 2125     Thomas in Croxian's place, with Khazglar, Charon and Kizna.
     9A  The Siege of Archiostal    2126               Croxian's Chapter 6 as Thomas, with no Archamus: Am-Grek and five wardens.
     10A The Battle of Aridaxx      2126               the Grek, the Chompy Empire, Eris, Timpur and the Catharsis, at Alphinos.
     7B  The Siege of Janira Prime  September 2125     Hak's reinforcements kill Croxian in front of Thomas, and Orion comes over to him.
     8B  The Imperarch is Dead      December 2125      Orion's Chapter 7B from the bunker: Orion's veterans and the wanderer's alliance, then Archamus.
     9B  Hopelessness at Archiostal 2126               Croxian's Chapter 6 with nobody left but Thomas.
     10B The Siege of Carax         2126               everyone Thomas ever made an enemy of, at one gate, and Orion with his hands up.
   Chapters taken from another campaign keep their cutscenes and recorded lines. Everything here sits in one block, so none of its names
   can clash with the other campaigns' files. Lines nobody has recorded yet stay on screen long enough to read (LINE) ---------- */
{
/* ---- the Tidebreaker: the Pact's harbour frame at Dover, a heavier cousin of the Iron Warden (assets/tidebreaker.js) ---- */
SPEAKERS.tidebreaker='THE TIDEBREAKER';
Object.assign(STYLE_OF,{tidebreaker:'hammer'});
Object.assign(OFFICER_MODEL,{
 /* the assault force on the beach */
 'Sergeant Harry Dunmore':['trooper','Sergeant of the Assault Force'],'Corporal Megan Ashworth':['trooper','Corporal of the Assault Force'],
 /* the Pact's beachhead and the Tidebreaker's crew */
 'Beachmaster Grigori Malenkov':['trooper','Beachmaster of the Pact'],'Engineer Wu Jian':['trooper','Chief Engineer of the Tidebreaker'],
 'Gunner Feng Hao':['trooper','Pact Gunner']});

/* ---- the weapon ---- */
/* young Thomas fights with the Imperarch's moves, but his Latent Power is his own: the older Hawthorne keeps Imperial Decree */
STYLE.apprentice={...STYLE.imperarch,lp:'Apprentice of Mascar',col:[.55,.8,1.4]};STYLE_BASE.apprentice='imperarch';STYLE_OF.thomasY='apprentice';
const APPRENTICE_GEAR={weapon:'British Command sidearm',about:'An apprentice’s service pistol. Piercing shots, and when he points, the soldiers around him fire with him.',stats:[['Attack',.62],['Reach',.5],['Speed',.64],['Defence',.58]]};
Object.assign(XGEAR,{thomasY:APPRENTICE_GEAR});

/* ---- the beach at Dover, December 2090 ----
   The coast runs north to south: the Channel to the east, the white cliffs to the west with Dover Castle on top, and the shingle
   between them. The assault force is pinned at the north end; the Pact holds the beach with guns, wire and pillboxes, and at the
   south end, where the Admiralty Pier runs out into the sea, the Tidebreaker guards the harbour. Map units -1..1 (150 m) */
const cliffAt=(x,z)=>-.46+.03*Math.sin(z*5.5)+.02*Math.sin(z*13),seaAt=z=>.60+.03*Math.sin(z*7)+.02*Math.sin(z*17);
const DOVER_BEACH=makeWorld({seed:83,anchor:[6,-28],
 roads:[[[.08,.92],[.04,.62],[.10,.32],[0,.02],[.08,-.30],[.22,-.60]],[[0,.02],[-.28,-.06]],[[.10,.32],[.38,.30]],[[.08,-.30],[-.22,-.30]]],
 wet:(x,z)=>x>seaAt(z)&&!(z>-.68&&z<-.58&&x<.97),
 height(x,z,K){const a=K.a(x*.5+.5,z*.5+.5),b=K.b(x*.9,z*.9);
  let h=.035+.012*(a-.5)+.006*(b-.5);
  h-=.03*sstep(.10,seaAt(z),x);                                                   /* the shingle shelves down to the sea */
  const c=cliffAt(x,z);h=lerp(h,.34+.02*(a-.5),sstep(c+.02,c-.07,x));             /* the white cliffs, and the downs on top */
  const e=seaAt(z);if(x>e)h=lerp(h,-.03,sstep(e,e+.04,x));                        /* the Channel */
  if(z>-.68&&z<-.58&&x>.30&&x<.97)h=Math.max(h,.03);                              /* the Admiralty Pier */
  return h},
 colour(x,z,h,steep,K){const b=K.b(x*3,z*3),a=K.a(x*7,z*7);let c=[142,134,120];const m=(q,k)=>{k=clamp(k);c=c.map((v,i)=>lerp(v,q[i],k))};
  m([118,112,100],(b-.5)*1.4);m([164,156,140],(a-.55)*1.2);                       /* shingle, light and dark */
  m([96,90,80],sstep(seaAt(z)-.10,seaAt(z),x)*.8);                                 /* wet stones at the waterline */
  m([72,90,62],sstep(.24,.30,h));m([226,224,214],sstep(.10,.26,steep)*sstep(.06,.12,h));   /* the downs, and the chalk faces */
  const cr=K.b(x*9+.4,z*9);if(h>0&&h<.08&&cr>.7)m([62,58,54],(cr-.7)*2.5);         /* shell holes in the shingle */
  if(z>-.68&&z<-.58&&x>.30)m([128,126,120],.9);
  if(h<0){m([24,40,56],1);m([150,170,184],(1-sstep(0,.05,x-seaAt(z)))*.45)}         /* the sea, with surf at its edge */
  return c},
 unlit:(x,z)=>x>seaAt(z)+.02&&!(z>-.68&&z<-.58),roadCol:[150,142,128],light:[.6,.55,-.4],
 marks(put){put(-.78,-.50,.16,.05,.12,[.72,.70,.66]);put(-.78,-.50,.04,.12,.04,[.62,.60,.56],.05);   /* Dover Castle, up on the cliffs */
  put(.64,-.63,.34,.02,.04,[.6,.58,.54]);put(.30,-.62,.05,.16,.05,[.42,.48,.54]);                     /* the Admiralty Pier, and the Tidebreaker */
  put(.56,.78,.04,.03,.08,[.30,.38,.52]);put(.58,.62,.04,.03,.08,[.30,.38,.52])},                    /* the assault force's landing craft */
 props(F,Kt){const k=kit(F,Kt),{box,block,tube}=k,g=F.hAt,rr=RNDW(29);
  /* Dover Castle on the clifftop: a curtain wall, the Great Tower and the Roman lighthouse, seen from the beach */
  {const cx=-118,cz=-76,y=g(cx,cz)-.5;for(const[x0,z0,x1,z1]of[[-24,-24,24,-24],[-24,24,24,24],[-24,-24,-24,24],[24,-24,24,24]]){const L=Math.hypot(x1-x0,z1-z0),n=Math.ceil(L/6);
    for(let i=0;i<n;i++){const x=cx+lerp(x0,x1,(i+.5)/n),z=cz+lerp(z0,z1,(i+.5)/n);box('stone',x,y+4,z,x0===x1?2:L/n+.2,8,x0===x1?L/n+.2:2)}}
   for(const[x,z]of[[-24,-24],[24,-24],[-24,24],[24,24]])box('stone',cx+x,y+6,cz+z,6,12,6);
   box('stone',cx,y+11,cz,18,22,18);box('dark',cx,y+22.5,cz,19,1,19);for(const yy of[8,14,19])box('lit',cx+9.05,y+yy,cz,.06,2,1.2);
   box('stone',cx+14,y+9,cz+30,5,18,5);box('lit',cx+14,y+18.6,cz+30,2.4,.8,2.4);F.lamps.push([cx+14,y+19,cz+30])}
  /* the assault force's landing craft, run up on the shingle at the north end, ramps down */
  for(const[x,z]of[[84,118],[88,94],[80,72]]){const y=Math.max(g(x,z),-1.2);box('ti',x,y+1.4,z,5,2.4,12);box('dark',x,y+2.9,z+3.5,3.6,1,3);box('iron',x-3.4,y+.5,z,1.8,.3,6);
   box('lit',x+2.53,y+2,z,.06,.4,8);block(x,z,5.4,12.4)}
  /* the Pact's defences across the beach: hedgehogs, wire and pillboxes */
  const hedgehog=(x,z)=>{const y=g(x,z);box('iron',x,y+.6,z,2.4,.24,.24);box('iron',x,y+.6,z,.24,.24,2.4);box('iron',x,y+.9,z,.24,1.7,.24);block(x,z,2.2,2.2)};
  for(let i=0;i<34;i++){const x=(rr()*2-1)*58+12,z=(rr()*2-1)*96;if(F.TR.road(x/150,z/150)<.035)continue;hedgehog(x,z)}
  const wire=(x,z,L)=>{const y=g(x,z);box('dark',x,y+.55,z,L,.6,.18);for(let s=-L/2;s<=L/2;s+=3)tube(x+s,z,y-.2,y+1.1,.06)};
  for(const[x,z,L]of[[-30,44,26],[44,40,22],[-34,-8,20],[46,-14,24],[-20,-58,18]])wire(x,z,L);
  const pillbox=(x,z,face)=>{const y=g(x,z)-.3;box('stone',x,y+1.4,z,6.4,2.8,6.4);box('dark',x,y+2.9,z,6.8,.4,6.8);box('lit',x,y+1.9,z+face*3.22,3.2,.36,.06);block(x,z,6.8,6.8)};
  for(const[x,z]of[[-36,58],[54,46],[-30,-6],[46,-20],[0,-66]])pillbox(x,z,1);
  /* the Pact's guns, dug in and facing the sea */
  for(const[x,z]of[[30,8],[36,-40],[-16,26]]){const y=g(x,z);box('iron',x,y+.9,z,3,1.6,3.6);box('iron',x+2.6,y+1.5,z,4.2,.55,.55);box('dark',x,y+.25,z,4.2,.5,4.6);block(x,z,4.4,4.6)}
  for(const[x,z,r]of[[-4,-74,0],[20,-80,1],[-30,-86,0],[60,66,1]])k.crate(x,z,'fed',r);
  /* the shelled seafront of Dover town, at the foot of the cliffs to the south-west */
  for(const[x,z,w,hh]of[[-52,-104,12,7],[-40,-122,10,5],[-58,-130,14,9],[-36,-96,8,3.5]]){const y=g(x,z)-.4;box('stone',x,y+hh/2,z,w,hh,9);box('dark',x,y+hh+.2,z,w*.8,.4,8);block(x,z,w+.4,9.4)}
  /* the Admiralty Pier, running out into the harbour, and the Tidebreaker's gantry at its root */
  for(let x=52;x<=144;x+=8){box('stone',x,1.2,-94.5,8.2,2.4,13);box('stone',x,2.7,-100.6,8.2,.8,.8)}for(let x=60;x<=140;x+=20)k.lamp(x,-90,5);
  {const x=38,z=-104,y=g(x,z);for(const[a,b]of[[-6,-5],[6,-5],[-6,5],[6,5]])tube(x+a,z+b,y-.4,y+11,.4);box('iron',x,y+11,z,13.6,.8,11);box('iron',x,y+11.8,z-4.6,13.6,.6,.6);
   box('lit',x,y+10.4,z+5.6,8,.4,.06);F.lamps.push([x,y+10,z+6]);block(x,z,13,11)}
  /* the Pact's landing ships in the harbour */
  for(const[x,z]of[[104,-62],[120,-128]]){box('dark',x,.4,z,10,3.4,30);box('iron',x,2.6,z+8,6,2.6,6);box('lit',x,2.2,z-15.03,6,.5,.06);box('lit',x+5.03,1.6,z,.06,.4,24);F.masts.push([x,6,z+8])}
  for(const[x,z]of[[-6,-16],[18,-52],[-8,40],[20,74]])k.lamp(x,z,5)},
 env:{room:3,sky0:[.30,.32,.38],sky1:[.08,.09,.12],stars:0,haze:.65,body:[0,-5,.01,0],bodyC:[0,0,0],groundSky:[.14,.15,.18],
  fog:[.30,.32,.36],fogR:[40,190],moon:[.6,.45,.4],lc:[.86,.88,.96],spark:.35,LC:[1.1,.92,.72,.18,.22,.30,.12,.12,.14],amb:[.26,.27,.31],sea:false,
  part:[.82,.86,.92,.4],tints:{stone:[.80,.78,.74],dark:[.20,.21,.24],rock:[.42,.40,.36],fed:[.55,.22,.18],iron:[.40,.40,.43],ti:[.34,.42,.54]}}});
Object.assign(TERRAIN,{doverB:DOVER_BEACH});

/* ---- Chapter 2: The Beach at Dover ---- */
const THOMAS_CARD={card:{name:'THOMAS HAWTHORNE',rank:'Apprentice of British Command, sixteen'}};
const TIDE_CARD={card:{name:'THE TIDEBREAKER',rank:'Harbour Frame of the Sino-Russian Pact'}};
const TH=[0,4],TB=[0,-9];
BATTLES.doverT={name:'THE BEACH AT DOVER',title:'The Beach at Dover',when:'THE BEACH BELOW DOVER CASTLE, DECEMBER 2090 A.D.',set:'doverB',clock:"30'00\"00",clockName:'The American convoy turns back in',place:'Dover',
 blue:'British Command',red:'Sino-Russian Pact',lists:['British Command','The Pact'],key:['British Command','The Pact'],
 cast:['thomasY','tidebreaker','trooper'],
 units:[
  BC({name:'Thomas Hawthorne',rank:'Apprentice of British Command',pos:[.05,.80],lead:1,you:1,model:'thomasY',morale:5,troops:.5,officers:['Sergeant Harry Dunmore']}),
  BC({name:'Captain Eleanor Price',rank:'Captain of the Assault Force',pos:[-.16,.70],model:'trooper',morale:4,troops:.8,officers:['Corporal Megan Ashworth']}),
  BC({name:'Lieutenant Samuel Okoro',rank:'Lieutenant of the Assault Force',pos:[.30,.68],model:'trooper',morale:4,troops:.75}),
  PACT({name:'The Tidebreaker',rank:'Harbour Frame of the Sino-Russian Pact',pos:[.24,-.62],lead:1,model:'tidebreaker',morale:8,troops:1.6,officers:['Beachmaster Grigori Malenkov','Engineer Wu Jian']}),
  PACT({name:'Major Ilya Rostov',rank:'Pact Major',pos:[-.22,.26],morale:5,troops:1,officers:['Gunner Feng Hao']}),
  PACT({name:'Captain Liu Yang',rank:'Pact Captain',pos:[.32,.14],morale:4,troops:.9}),
  PACT({name:'Lieutenant Oleg Baranov',rank:'Pact Lieutenant',pos:[-.20,-.24],morale:4,troops:.9}),
  PACT({name:'Sergeant Zhang Wei',rank:'Pact Sergeant',pos:[.32,-.34],morale:4,troops:.85})],
 beacons:[[.04,.74,1],[-.26,.40,0],[.36,.32,0],[-.20,-.04,0],[.30,-.14,0],[0,-.44,0]],
 victory:['Destroy the Tidebreaker.'],defeat:['Thomas Hawthorne falls.','The American convoy turns back.'],
 leadWin:'The Tidebreaker comes down across the harbour wall, and its guns fall silent. Out in the Channel, the American convoy turns for Dover.',
 intro:['December 2090. New London is free, and for the first time in ten years the Pact is falling back. But beneath the white cliffs of Dover its landing fleet still holds the harbour, and a war machine called the Tidebreaker guards it. While it stands, no American ship can reach England.',
  'Commander Mascar has gone up to Dover Castle alone, to silence the spotters calling the fleet’s guns down on the beach. That leaves the beach to you: Thomas Hawthorne, sixteen, his apprentice.',
  'Get the assault force off the shingle, take the Pact’s guns, and bring down the Tidebreaker before the American convoy turns back.'],
 gear:APPRENTICE_GEAR,
 open:[['you','Keep moving, and keep your heads down. And nobody shoots a man with his hands up.']],
 voice:VO(['Keep moving, and keep your heads down. And nobody shoots a man with his hands up.','doverT_7',5.49,'thomasY']),
 /* the Tidebreaker never speaks: no face-off when you reach it (noMeet), and no line in battle or when it falls (mute) */
 noMeet:['The Tidebreaker'],mute:['The Tidebreaker'],
 epitaph:{thomasY:['Thomas Hawthorne falls on the shingle at Dover. He was sixteen.','The Tidebreaker holds the harbour, and twelve miles out the American convoy turns for home.']},
 cardCam:{e:[[30,14,40],[24,11,32]],l:[0,6,-60]},
 scene:[['thomasY',TH[0],TH[1],Math.PI],['tidebreaker',TB[0],TB[1],0],...PRANKS(-14),...BRANKS(7)],
 cut:[
  {d:4.4,cam:[[46,7,10],[40,6.5,6],[-60,9,-22],[-64,9,-30],46],wind:1.6,shake:.06,slam:{name:'DOVER',rank:'The beach below the white cliffs'}},
  {...LINE('radio',0,'Command to assault force. The American convoy is twelve miles out. While the Tidebreaker holds the harbour, it cannot come in.',CU(TH[0],TH[1],0,-6,{h:1.68,d:3.4,fov:30})),v:'doverT_1',d:7.39},
  {...LINE('thomasY',0,'Command, where is Commander Mascar?',CU(TH[0],TH[1],0,-6,{h:1.68}),THOMAS_CARD),v:'doverT_2',d:2.51},
  {...LINE('radio',0,'Gone up to the castle alone, to silence the spotters. The beach is yours, Hawthorne.',WIDE(12,3.4,36)),v:'doverT_3',d:4.91},
  {...LINE('thomasY',0,'Mine? I am his apprentice. I am sixteen.',CU(TH[0],TH[1],0,-6,{h:1.68,fov:22,side:-.4})),v:'doverT_4',d:3.55},
  {...LINE('radio',0,'Today you are what we have. Command out.',CU(TH[0],TH[1],0,-6,{h:1.68,d:3.0,fov:26})),v:'doverT_5',d:3.24},
  /* the Tidebreaker, silent: its name and the shot of it rising over the harbour */
  {d:3.4,cam:CU(TB[0],TB[1],0,6,{h:4.1,d:5.2,fov:32}),slam:TIDE_CARD.card,shake:.06},
  {...LINE('thomasY',0,'Assault force, on me! Heads down, up the shingle. That is what the Commander would say.',CU(TH[0],TH[1],0,-6,{h:1.68,fov:30}),{men:1,hold:1.3}),v:'doverT_6',d:6.03}],
 /* after the battle: the harbour is open, and the radio at the castle has gone quiet. The last call is the one Orion's Chapter 2 ends on (dover_32) */
 after:[
  {d:3.6,hold:.2,cam:[[40,6,8],[34,5.5,4],[-60,9,-20],[-64,9,-28],44],wind:1.2},
  {...LINE('radio',0,'Command to Hawthorne. The harbour is open. The Americans are coming in.',CU(0,1.5,0,-4,{h:1.68,d:3.2,fov:30})),v:'doverT_8',d:4.21},
  {...LINE('thomasY',0,'Tell them to come in fast. Command, is there any word from Commander Mascar?',CU(0,1.5,0,-4,{h:1.68})),v:'doverT_9',d:4.99},
  {...LINE('radio',0,'Nothing since he reached the castle.',WIDE(10,3,38)),v:'doverT_10',d:2.27},
  {by:'thomasY',foe:0,v:'dover_32',d:4.75,say:'Commander? Commander, respond! ...Orion! ORION!',cam:CU(0,1.5,0,-4,{h:1.68,fov:24,side:-.4})},
  {...LINE('thomasY',0,'Hold on, Commander. I am coming up.',[[2.4,1.8,5.6],[1.4,2.2,6.8],[0,1.6,1.5],[-60,11,-20],34],{hold:1.6}),v:'doverT_11',d:2.59}],
 afterScene:[['thomasY',0,1.5,Math.PI],...BRANKS(5)]};


/* ---------- the rest of the campaign ---------- */
const PI=Math.PI,ang=(dx,dz)=>Math.atan2(dx,dz);
/* the older Hawthorne's weapon, as Free mode gives it him (campaign.js GEAR.thomas) */
const IMPERARCH_GEAR={weapon:'Imperarch’s heavy sidearm',about:'One hand behind his back. Piercing shots, and when he points, every soldier near him fires.',stats:[['Attack',.72],['Reach',.5],['Speed',.58],['Defence',.72]]};
const IMP_CARD={name:'THOMAS HAWTHORNE',rank:'Grand Imperarch of Terra Imperia'},LT_CARD={name:'THOMAS HAWTHORNE',rank:'Lieutenant of British Command'};
SPEAKERS.yiliang='MARSHAL YI LIANG';SPEAKERS.stranger='A STRANGER IN VIOLET ARMOUR';
Object.assign(OFFICER_MODEL,{
 /* Harbin: the Pact's last army, and the Americans who crossed the ice with Orion */
 'Colonel Anatoly Semyonov':['trooper','Pact Colonel'],'Captain Bao Ming':['trooper','Pact Captain'],'Sergeant Kyle Brandt':['trooper','US Army Sergeant'],
 /* Hak's reinforcements at Karribassa (7B) */
 'Rusk Chompjak':['chompy','Lieutenant of the Chompy Empire']});
/* Terra Imperia's soldiers drawn up behind a commander who faces south, and the Chompy Empire's ranks */
const TRANKS=(z0,n=4)=>RANKS(-z0,n).map(([m,x,z])=>[m,x,-z,PI,{men:1,army:'ti'}]),
 CRANKS=(z0,n=5)=>[...Array(n*2)].map((_,i)=>[i%3===1?'chompyf':'chompy',(i%n-(n-1)/2)*1.9,z0-((i/n)|0)*1.7,0,{men:1,side:'r',army:'chompy'}]);
/* a scene that does not move, but whose people kneel, lie or hold a pose (o.pq, o.lie and o.grieve only work in a scene that moves) */
const STILL=list=>Object.assign(list,{fx:()=>({fx:[],bolts:[]})});
/* poses of his own: a sidearm held low with the other hand behind his back, levelled, and its kick; and hands up */
/* flat on his back, the arms loose: the last pose of a fall that tilts him onto the ground */
const LIE={head:[-.12,.25,0],neck:[-.05,0,0],shoulderL:[.25,0,.55],elbowL:[-.35,0,0],shoulderR:[.15,0,-.7],elbowR:[-.2,0,0],hipL:[0,0,.08],hipR:[0,0,-.12],kneeL:[.15,0,0]};
const LOW={shoulderR:[-.2,0,-.08],elbowR:[-.25,0,0],shoulderL:[.45,0,.35],elbowL:[0,0,-1.5],wristL:[0,0,-.3]},
 AIM={spine:[0,.12,0],neck:[0,-.1,0],shoulderR:[-1.52,0,-.06],elbowR:[-.04,0,0],shoulderL:[.45,0,.35],elbowL:[0,0,-1.5],wristL:[0,0,-.3]},
 KICK={...AIM,spine:[-.08,.12,0],shoulderR:[-1.85,0,-.06],elbowR:[-.3,0,0]},
 HANDS_UP={spine:[-.06,0,0],head:[-.08,0,0],shoulderL:[-2.85,0,.4],elbowL:[-.4,0,0],shoulderR:[-2.85,0,-.4],elbowR:[-.4,0,0]},
 LOOK_DOWN={spine:[.3,0,0],neck:[.35,0,0],head:[.25,0,0],shoulderR:[-.4,0,-.2],elbowR:[-.5,0,0]};

/* ---- Harbin, spring 2095 ----
   The Songhua runs east to west across the north of the field, frozen. British Command lands on the north bank; across the ice, the
   Flood Control Monument stands at the head of Central Street, which runs south between the old Russian façades to the square before
   Saint Sophia, where Marshal Yi Liang holds the Pact's last army. Map units -1..1 (150 m) */
const riverZ=x=>.58+.025*Math.sin(x*3.4+.6);
const HARBIN=makeWorld({seed:137,anchor:[0,118],
 roads:[[[0,.95],[0,.68]],[[0,.48],[0,.18],[0,-.16],[0,-.42]],[[-.82,.18],[0,.18],[.82,.18]],[[-.82,-.16],[0,-.16],[.82,-.16]],[[-.86,.44],[0,.46],[.86,.44]],[[-.32,-.46],[.32,-.46]]],
 height(x,z,K){const a=K.a(x*.5+.5,z*.5+.5),b=K.b(x*.8,z*.8);let h=.05+.022*(a-.45)+.01*(b-.5);
  h=lerp(h,.014,1-sstep(.05,.078,Math.abs(z-riverZ(x))));                               /* the frozen Songhua, and its banks */
  h=K.flat(h,x,z,0,-.56,.26,.05);return h},                                              /* the cathedral square */
 colour(x,z,h,steep,K){const b=K.b(x*3,z*3),a=K.a(x*6,z*6);let c=[214,219,230];const m=(q,k)=>{k=clamp(k);c=c.map((v,i)=>lerp(v,q[i],k))};
  m([184,191,205],(b-.5)*1.2);m([140,146,158],sstep(.12,.3,steep));
  const d=Math.abs(z-riverZ(x));if(d<.065){m([168,192,214],(1-sstep(.045,.065,d))*.9);if(a>.68)m([118,146,172],(a-.68)*2.4*(1-sstep(.04,.06,d)))}   /* the ice, and its cracks */
  if(Math.abs(x)<.32&&z<-.40&&z>-.76)m([156,144,140],.75);                                                                                       /* the square's cobbles, swept */
  if(Math.abs(x)<.05&&z<.48&&z>-.42)m([136,130,132],.55);                                                                                        /* Central Street's stones */
  const cr=K.b(x*9+.3,z*9);if(z<.5&&z>-.4&&cr>.72)m([96,94,98],(cr-.72)*2.2);                                                                     /* shell holes */
  return c},
 roadCol:[126,124,130],light:[-.45,.62,.5],
 marks(put){put(0,-.65,.16,.07,.16,[.70,.30,.24]);put(0,-.65,.06,.14,.06,[.36,.62,.46]);put(0,-.54,.05,.12,.05,[.70,.30,.24]);   /* Saint Sophia and its bell tower */
  put(0,.44,.03,.12,.03,[.86,.84,.80]);put(.6,.58,.03,.03,.30,[.40,.40,.44]);put(-.1,.86,.06,.03,.10,[.34,.42,.54]);put(.24,.88,.06,.03,.10,[.34,.42,.54])},
 props(F,Kt){const k=kit(F,Kt),{box,block,tube}=k,g=F.hAt,rr=RNDW(41);
  /* an onion dome: rings swelling out and drawing in to a point, and the gold cross on top */
  const onion=(x,y,z,R)=>{let yy=y;for(const[w,hh]of[[.78,.3],[.96,.32],[1,.3],[.9,.28],[.68,.26],[.44,.24],[.24,.22],[.1,.3]]){const s=R*2*w,H=R*hh;box('ice',x,yy+H/2,z,s,H+.04,s);yy+=H}
   box('gold',x,yy+1,z,.24,2,.24);box('gold',x,yy+1.5,z,1,.2,.2);box('gold',x,yy+1.05,z,.66,.16,.16)};
  /* ---- Saint Sophia: red brick, a great green dome on its drum, four little ones round it, and the bell tower over the west door on the square ---- */
  {const X=0,Z=-98,y=g(X,Z)-.4;
   box('fed',X,y+7,Z,16,14,16);box('fed',X,y+5.5,Z,32,11,10);box('fed',X,y+5.5,Z,10,11,30);
   box('dark',X,y+11.2,Z,32.4,.6,10.4);box('dark',X,y+11.2,Z,10.4,.6,30.4);box('dark',X,y+14.2,Z,16.4,.6,16.4);
   for(const q of[-1,1]){box('fed',X+q*16.6,y+4.5,Z,1.4,9,6);box('fed',X,y+4.5,Z-15.6,6,9,1.4)}
   box('fed',X,y+17.5,Z,8.4,7,8.4);for(const[dx,dz,w,d]of[[0,4.23,1.2,.06],[0,-4.23,1.2,.06],[4.23,0,.06,1.2],[-4.23,0,.06,1.2]])box('lit',X+dx,y+17.2,Z+dz,w,2.6,d);
   onion(X,y+21,Z,4.8);
   for(const[a,c]of[[-1,-1],[-1,1],[1,-1],[1,1]]){box('fed',X+a*6.4,y+16,Z+c*6.4,3,3.4,3);onion(X+a*6.4,y+17.7,Z+c*6.4,1.8)}
   for(const x of[-13,-9,9,13])for(const q of[-1,1])box('lit',x,y+6,Z+q*5.03,1,3.2,.06);
   box('fed',X,y+10.5,Z+17,7,21,7);box('dark',X,y+21.2,Z+17,7.4,.5,7.4);onion(X,y+21.5,Z+17,2.6);
   box('dark',X,y+2.6,Z+20.53,3,5.2,.06);box('lit',X,y+2.4,Z+20.56,2.2,4.4,.06);for(const q of[-1,1])box('lit',X+q*1.7,y+15.5,Z+20.53,.9,2.6,.06);F.lamps.push([X,y+3,Z+22]);
   block(X,Z,33,31);block(X,Z+17,7.6,7.6)}
  for(const x of[-18,18])for(const z of[-62,-78]){k.lamp(x,z,5)}
  /* the Pact's last barricades in the square: sandbags and the trucks they came in */
  for(const[x,z,w,r]of[[-12,-62,8,0],[12,-62,8,0],[-24,-72,7,1],[24,-72,7,1]])k.wall(x,z,w,r,'stone',1.3);
  for(const[x,z,r]of[[-30,-84,1],[30,-86,1]])k.crate(x,z,'fed',r);
  /* ---- Central Street: old Russian façades, three blocks either side, with the cross streets between them ---- */
  for(const s of[-1,1])for(const[z0,z1]of[[60,34],[20,-12],[-34,-60]]){let z=z0;while(z>z1+4){const L=Math.min(z-z1,8+rr()*6),zc=z-L/2,d=10+rr()*4,x=s*(7.5+d/2),y=g(x,zc)-.4,h=10+rr()*8,fx=x-s*(d/2+.03);
    box('stone',x,y+h/2,zc,d,h,L-.3);box('dark',x,y+h+.5,zc,d+.4,1,L);box('snow',x,y+h+1.1,zc,d*.8,.25,L*.9);box('stone',fx-s*.2,y+h-.4,zc,.4,.5,L-.3);
    for(let f=3;f<h-1;f+=3.2)for(let c=-L/2+1.6;c<L/2-1;c+=2.4)if(rr()<.55)box('lit',fx,y+f,zc+c,.06,1.4,.9);
    if(rr()<.3){box('ice',x-s*(d/2-1.6),y+h+1.6,zc+L/2-1.6,2.4,1.6,2.4);box('ice',x-s*(d/2-1.6),y+h+2.8,zc+L/2-1.6,1.4,1,1.4)}
    block(x,zc,d+.4,L);z-=L}}
  for(const z of[52,30,8,-18,-40])for(const q of[-1,1])k.lamp(q*6,z,5);
  /* the burnt-out tram, tank traps and the Pact's guns on the street */
  {const y=g(-3,40);box('dark',-3,y+1.8,40,3,3,13);box('iron',-3,y+3.6,40,2,.3,12);box('fed',-3,y+1.8,46.55,2.4,1.6,.06);block(-3,40,3.4,13.6)}
  for(const[x,z]of[[4,22],[-4,-8],[3,-30],[-16,46],[18,-46],[-30,-20],[34,12]]){const y=g(x,z);box('iron',x,y+.9,z,3,.4,.4);box('iron',x,y+.9,z,.4,.4,3);box('iron',x,y+.9,z,.4,1.8,.4);block(x,z,2,2)}
  for(const[x,z]of[[22,30],[-26,-2]]){const y=g(x,z);box('iron',x,y+.9,z,3,1.6,3.6);box('iron',x,y+1.5,z+2.6,.55,.55,4.2);box('dark',x,y+.25,z,4.2,.5,4.6);block(x,z,4.4,4.6)}
  /* the rest of the old city, away from the streets */
  for(let i=0;i<60;i++){const x=(rr()*2-1)*120,z=-132+rr()*192;if(Math.abs(x)<26)continue;if(z<-56&&Math.abs(x)<52)continue;if(F.TR.road(x/150,z/150)<.05)continue;
   const y=g(x,z)-.4,w=8+rr()*8,d=8+rr()*8,h=7+rr()*10;box('stone',x,y+h/2,z,w,h,d);box('dark',x,y+h+.4,z,w+.3,.8,d+.3);box('snow',x,y+h+.9,z,w*.8,.25,d*.8);
   for(const q of[-1,1])if(rr()>.4)box('lit',x+q*(w/2+.02),y+h*.55,z,.06,1.2,d*.4);block(x,z,w+.4,d+.4)}
  /* ---- the Flood Control Monument at the head of Central Street: the column, and the colonnade round it on the river side ---- */
  {const X=0,Z=66,y=g(X,Z)-.3;box('stone',X,y+1,Z,7,2,7);box('stone',X,y+2.6,Z,4.4,1.4,4.4);box('stone',X,y+13,Z,2.4,20,2.4);box('stone',X,y+23.6,Z,3.4,1.2,3.4);box('stone',X,y+25.8,Z,1.5,3.2,1.3);block(X,Z,7.4,7.4);
   for(let i=0;i<=12;i++){const a=(i/12-.5)*PI*1.15,cx=X+Math.sin(a)*16,cz=Z+Math.cos(a)*8,cy=g(cx,cz)-.3;box('stone',cx,cy+4,cz,1.2,8,1.2);box('stone',cx,cy+8.3,cz,1.8,.6,1.8);block(cx,cz,1.4,1.4)}
   for(let i=0;i<48;i++){const a=(i/47-.5)*PI*1.15,cx=X+Math.sin(a)*16,cz=Z+Math.cos(a)*8;box('stone',cx,g(cx,cz)+8.6,cz,1.3,.7,1.3)}}
  for(const x of[-64,-36,36,64])k.lamp(x,72,5);
  /* the Pact's sandbags on the south bank */
  for(const[x,z,w]of[[-40,64,12],[-20,70,8],[24,70,8],[46,64,12]])k.wall(x,z,w,0,'stone',1.3);
  /* the railway bridge to the east, its middle span blown into the ice */
  {const X=96;for(const z of[72,84,96,108]){const y=g(X,z);box('stone',X,y+2,z,4,6,3);block(X,z,4,3)}
   for(const[z0,z1]of[[60,80],[100,124]]){const zc=(z0+z1)/2,L=z1-z0,y=Math.max(g(X,zc),2)+4.6;box('iron',X,y,zc,5,.6,L);for(const q of[-1,1])box('iron',X+q*2.3,y+2,zc,.3,4,L);box('iron',X,y+4,zc,5,.3,L)}
   {const y=g(X,90);box('iron',X,y+1.2,90,5,.6,14);box('iron',X+2.3,y+2.6,90,.3,3.4,13)}}
  /* ---- the north bank: British Command's dropships, the Americans' tanks, and the crates they came with ---- */
  k.dropship(-36,130);k.dropship(38,134,PI/2);
  for(const[x,z]of[[-14,108],[18,110]]){const y=g(x,z);box('ti',x,y+1.1,z,3.6,1.5,6.4);box('ti',x,y+2.3,z-.4,2.4,1,2.8);box('iron',x,y+2.3,z-3.6,.32,.32,3.6);box('dark',x,y+.4,z,4,.6,6.6);block(x,z,4.2,6.8)}
  for(const[x,z,r]of[[-24,118,0],[28,122,1],[-50,112,1]])k.crate(x,z,'ti',r);
  for(const[x,z]of[[-10,124],[12,126],[-6,104],[8,104]])k.lamp(x,z,5)},
 env:{room:3,sky0:[.36,.38,.46],sky1:[.10,.11,.16],stars:0,haze:.55,body:[0,-5,.01,0],bodyC:[0,0,0],groundSky:[.28,.30,.36],
  fog:[.30,.32,.38],fogR:[40,190],moon:[-.4,.45,.5],lc:[.90,.86,.84],spark:.3,LC:[1.15,.92,.7,.2,.22,.32,.14,.14,.18],amb:[.30,.31,.36],sea:false,
  part:[1,1,1,.45],tints:{stone:[.92,.80,.62],dark:[.20,.19,.21],iron:[.38,.38,.42],fed:[.62,.26,.20],ice:[.26,.56,.40],gold:[1.25,.98,.48],snow:[1.2,1.2,1.25],ti:[.34,.42,.54]},tex:{ice:'white',gold:'white'}}});
/* the square before Saint Sophia, where the war ends: the same city, its cutscene staged at the foot of the bell tower */
const HARBIN_SQ=Object.assign(Object.create(HARBIN),{field:null,anchor:[0,-68]});
/* Dover after the battle: the same castle as Chapter 6, its cutscenes staged on the grass of the inner bailey, by the shuttle's ramp */
const EXILE_S=Object.assign(Object.create(TERRAIN.exile),{field:null,anchor:[-16,-80]});
Object.assign(TERRAIN,{harbin:HARBIN,harbinSq:HARBIN_SQ,exileS:EXILE_S});

/* ---- Chapter 1: The Battle of New London, as Thomas. Orion still leads; Thomas lights the beacon and fights at his shoulder ---- */
BATTLES.london90T=(R=>({...R,
 units:R.units.map(u=>u.name==='Orion Mascar'?{...u,you:0}:u.name==='Thomas Hawthorne'?{...u,you:1,troops:.4}:u),
 gear:APPRENTICE_GEAR,defeat:['Thomas Hawthorne falls.','The Pact fleet crosses the Channel.'],
 intro:['For ten years the Third World War has burned. Since 2080 the United States has fought the combined might of China and Russia, and Britain stood with America. When the Pact’s war machines crossed the Channel, London fell in a single night.',
  'You are Thomas Hawthorne, sixteen, too young for the front, so British Command made you the apprentice of its youngest commander, Orion Mascar. Your dropship never reached the line. Now only the two of you remain.',
  'Light the beacons so Command knows you are alive, stay with the Commander, and bring down the Iron Warden in Parliament Square.'],
 open:[['you','There’s a signal beacon right here. Light it and Command will know we’re still breathing.'],['Iron Warden','The Red Sun and the Bear have united under one banner.'],['Orion Mascar','Stay behind me, Tom. Just like training.']],
 epitaph:{thomasY:['Thomas Hawthorne falls in Parliament Square. He was sixteen.','The Pact fleet crosses the Channel, and New London stays dark.']}}))(BATTLES.london90);

/* ---- Chapter 3: Emergency in Kaliningrad, as Thomas, at the hospital gate. Its cutscenes and lines are Orion's chapter's own ---- */
BATTLES.kaliningradT=(R=>({...R,
 units:R.units.map(u=>u.name==='Orion Mascar'?{...u,you:0,pos:[.07,.60]}:u.name==='Thomas Hawthorne'?{...u,you:1,troops:.55,pos:[0,.56]}:u),
 gear:APPRENTICE_GEAR,defeat:['Thomas Hawthorne falls.','The hunters break into the field hospital.'],
 leadWin:'The Hunter falls in the snow outside the hospital gates. Inside, Talina is asking for the Commander.',
 intro:['Winter, 2094. Three years after Normandy, the war has moved east, to the Pact’s last foothold on the Baltic: Kaliningrad, the old Königsberg. You are twenty now, a lieutenant, and still the Commander’s shadow.',
  'Talina Alvarez never went back to the Pact. Tonight the siege began, and she went into labour at a field hospital that is now cut off. Commander Mascar is going in to her.',
  'Somebody has to hold the gate. The Pact’s hunters are already outside it. Bring down the Hunter before he gets inside.'],
 open:[['The Hunter','Found you. No one in that hospital gets away.'],['you','I’ve got the gate, Commander. Go!']],
 epitaph:{thomasY:['Thomas Hawthorne falls in the snow at the hospital gate.','The hunters break through, and the siege of Kaliningrad claims one more ward.']}}))(BATTLES.kaliningrad);

/* ---- Chapter 4: The Battle for Harbin, spring 2095. The last battle of the Third World War ---- */
const OR4=[-.6,3.6],TH4=[1.4,4.4],YL4=[0,-8];
BATTLES.harbinT={name:'THE BATTLE FOR HARBIN',title:'The Battle for Harbin',when:'HARBIN, MANCHURIA, SPRING 2095 A.D.',set:'harbin',clock:"30'00\"00",clockName:'The Pact’s armour reaches Harbin in',place:'Harbin',
 blue:'British Command',red:'Sino-Russian Pact',lists:['British Command','The Pact'],key:['British Command','The Pact'],
 units:[
  BC({name:'Orion Mascar',rank:'Commander of British Command',pos:[-.06,.80],lead:1,model:'orionE',morale:7,troops:.9,officers:['Ellis Ward']}),
  BC({name:'Thomas Hawthorne',rank:'Lieutenant of British Command',pos:[.05,.84],sub:'Orion Mascar',you:1,model:'thomasY',morale:6,troops:.6}),
  BC({name:'Dale Harper',rank:'US Army Armour',pos:[-.28,.74],model:'trooper',morale:4,troops:.9,officers:['Sergeant Kyle Brandt']}),
  BC({name:'Rosa Vega',rank:'US Army Rangers',pos:[.30,.74],model:'trooper',morale:4,troops:.85}),
  /* Yi Liang has no body of his own: a Pact officer's. He never speaks (noMeet, mute) */
  PACT({name:'Yi Liang',rank:'Marshal of the Sino-Russian Pact',pos:[0,-.46],lead:1,morale:8,troops:1.5,officers:['Colonel Anatoly Semyonov']}),
  PACT({name:'General Zhao Kun',rank:'Pact General',pos:[.16,.40],morale:6,troops:1.1,officers:['Captain Bao Ming']}),
  PACT({name:'Major Chen Hui',rank:'Pact Major',pos:[-.30,.16],morale:5,troops:1}),
  PACT({name:'Captain Pavel Grachev',rank:'Pact Captain',pos:[.36,.10],morale:4,troops:.9}),
  PACT({name:'Captain Li Na',rank:'Pact Captain',pos:[-.34,-.28],morale:4,troops:.9}),
  PACT({name:'Lieutenant Oleg Rudin',rank:'Pact Lieutenant',pos:[.30,-.30],morale:4,troops:.85})],
 beacons:[[-.30,.86,1],[.30,.86,1],[-.46,.46,0],[.46,.46,0],[0,.08,0],[-.40,-.24,0],[.40,-.24,0],[-.20,-.50,0]],
 /* Marshal Yi Liang never speaks: no face-off, no line in battle or when he falls */
 noMeet:['Yi Liang'],mute:['Yi Liang'],
 victory:['Defeat Marshal Yi Liang before Saint Sophia.'],defeat:['Thomas Hawthorne falls.','The Pact’s armour reaches Harbin.'],
 leadWin:'Marshal Yi Liang throws down his pistol on the steps of Saint Sophia. All round the square, the Pact’s last army is lowering its rifles.',
 intro:['Spring, 2095. Kaliningrad has fallen, and so has nearly everything else. Fifteen years after it began, the Third World War has come down to one city in Manchuria: Harbin, where the Sino-Russian Pact has drawn up its last army.',
  'Its commander is Marshal Yi Liang, and he holds the square before the old cathedral of Saint Sophia. Commander Mascar has brought British Command and the Americans to the north bank of the Songhua. You are twenty-one, and you go where he goes.',
  'Cross the frozen river, fight down Central Street, and bring Yi Liang to his knees before the Pact’s armour comes back to Harbin.'],
 gear:APPRENTICE_GEAR,
 open:[['Orion Mascar','Last city, last army, last day. Stay close, Tom.'],['you','Right behind you, Commander. Across the ice!']],
 voice:VO(['Last city, last army, last day. Stay close, Tom.','harbinT_5',4.75,'orionE'],['Right behind you, Commander. Across the ice!','harbinT_6',3.0,'thomasY']),
 meet:{'General Zhao Kun':'Turn back across the river, British. The ice will not hold you all.'},
 fall:{'General Zhao Kun':'The river... is yours...'},
 epitaph:{thomasY:['Thomas Hawthorne falls on the ice of the Songhua, a few hundred yards from the end of the war.','The Pact’s armour rolls back into Harbin, and the Third World War goes on without him.']},
 cardCam:{e:[[30,16,40],[24,13,32]],l:[0,6,-40]},
 scene:[['orionE',OR4[0],OR4[1],PI],['thomasY',TH4[0],TH4[1],PI+.2],['trooper',YL4[0],YL4[1],0,{side:'r',army:'pact'}],...PRANKS(-13),...BRANKS(8)],
 cut:[
  {d:4.4,cam:[[-16,5,12],[-13,4.4,9],[0,2,-20],[0,2.2,-24],46],wind:1.6,slam:{name:'HARBIN',rank:'The Songhua River, spring 2095'}},
  {...LINE('radio',0,'Mascar, the ice on the Songhua will hold. The Pact’s last army is in the old city, round the cathedral.',CU(OR4[0],OR4[1],0,-8,{h:1.74,d:3.2,fov:30})),v:'harbinT_1',d:6.92},
  {...LINE('orionE',0,'Fifteen years, Tom. It ends today, in that square. One way or another.',CU(OR4[0],OR4[1],TH4[0],TH4[1],{h:1.74}),{card:{name:'ORION MASCAR',rank:'Commander of British Command'}}),v:'harbinT_2',d:5.88},
  {...LINE('thomasY',0,'Then let’s make it the good way, Commander. For once.',CU(TH4[0],TH4[1],OR4[0],OR4[1],{h:1.68}),{card:LT_CARD}),v:'harbinT_3',d:3.24},
  {d:1.3,cam:[[0,1.2,-3],[0,1.6,-4.4],[0,2.4,-8],[0,2.5,-8],38],snap:.5,shake:.06},
  /* Yi Liang, silent: his name card over the shot of him and his last army */
  {d:3.4,cam:CU(YL4[0],YL4[1],0,4,{h:1.7,fov:28}),slam:{name:'YI LIANG',rank:'Marshal of the Sino-Russian Pact'},men:1},
  {...LINE('orionE',0,'Then we take it street by street. British Command, across the ice!',CU(OR4[0],OR4[1],0,-8,{h:1.74,fov:28}),{men:2,hold:1.3}),v:'harbinT_4',d:4.83}],
 /* after the battle: Yi Liang offers his army for his life at the foot of the bell tower, and Orion lets him live */
 afterSet:'harbinSq',
 after:[
  {d:4.4,hold:.3,cam:[[9,3.2,9],[7,2.8,7],[0,8,-14],[0,9,-16],40],wind:.8,slam:{name:'SAINT SOPHIA',rank:'Harbin, an hour later'}},
  /* Yi Liang kneels at the foot of the bell tower and says nothing: the Commander has to decide */
  {d:3.2,cam:CU(0,-2.4,-.7,1.6,{h:1.7,d:2.2,fov:24})},
  {...LINE('orionE',0,'Tom?',CU(-.7,1.6,1.3,2.2,{h:1.74})),v:'harbinT_7',d:1.15,hold:.8},
  {...LINE('thomasY',0,'Don’t look at me, Commander. It’s your call. It was always going to be your call.',CU(1.3,2.2,-.7,1.6,{h:1.68})),v:'harbinT_8',d:5.72},
  {...LINE('orionE',0,'Get up, Marshal. Nobody else dies in this war. Not even you.',CU(-.7,1.6,0,-2.4,{h:1.74,fov:24})),v:'harbinT_9',d:4.6},
  {...LINE('radio',0,'Command to all units. The Pact has surrendered at Harbin. Cease fire. Cease fire.',[[6,2.2,7],[5,2,6],[0,1.4,0],[0,1.5,0],36]),v:'harbinT_10',d:5.72},
  {...LINE('thomasY',0,'Then it’s over. It’s actually over.',CU(1.3,2.2,0,-2.4,{h:1.68,fov:22,side:-.4}),{hold:2.2}),v:'harbinT_11',d:3.08}],
 afterScene:STILL([['trooper',0,-2.4,0,{side:'r',army:'pact'}],['orionE',-.7,1.6,PI-.1],['thomasY',1.3,2.2,PI+.3],...PRANKS(-6,4).map(c=>[...c.slice(0,4),{...c[4],men:0}])])};
BATTLES.harbinT.cast=castOf(BATTLES.harbinT);

/* ---- Chapter 5: Exodus from New London, from the Imperarch's side. The wanderer runs for the transport; Thomas stops them first.
   The wanderer starts further from the river here than in the other campaigns' version, so the run takes longer ---- */
BATTLES.londonT=(({win,...R})=>({...R,
 units:R.units.map(u=>u.name==='Thomas Hawthorne'?{...u,you:1}:u.name==='The Wanderer'?{...u,pos:[-.09,.28]}:u),
 gear:IMPERARCH_GEAR,cut:FLIP(R.cut),clockName:'The wanderer escapes in',
 intro:['Thirty years after Harbin, you are the Grand Imperarch of Terra Imperia. Nico Brown burst into the House of Commons and named your spies to your face. Now she is running with the wanderer, and with the man who raised you, Orion Mascar.',
  'You have brought Terra Imperia into Parliament Square to stop them, with Croxian Mascar and Malia de Toro at your side.',
  'Run the wanderer down before they cross the Thames and reach the transport.'],
 victory:['Defeat the wanderer before they reach the transport.'],defeat:['Thomas Hawthorne falls.','The wanderer reaches the transport.','The wanderer escapes New London.'],
 open:[['you','Close the square! Nobody leaves New London tonight.'],['Orion Mascar','Stay with me. The bridges are our way out.'],['Croxian Mascar','Companies, with me. The Imperarch wants this finished cleanly.']],
 meet:{'Orion Mascar':'Tom. I taught you better than this. Let us go.','The Wanderer':'Hawthorne. Let us go, and you will never see me again.'},
 epitaph:{thomas:['The Grand Imperarch falls in Parliament Square, in front of the man who raised him.','The wanderer slips out of New London, and Orion Mascar goes with them.']}}))(SWAP('london'));

/* ---- Chapter 5's prologue: New London, 2100 A.D. Five years after Harbin the sky fills with ships: Federation fighters, and the first
   Chompy and Grek ships ever to come to Earth. Two landers set down on the lawn of Parliament Square, the delegations walk out to
   British Command's honour guard, and Thomas, twenty-six, in black armour, watches from the edge of the square. He turns his back on them.
   It plays once, when the chapter is begun (campaign.js, B.pro), before the chapter's own title card. Positions are metres from the
   world's anchor; ships fly at heights above the square (battle.js, drawShips) ---- */
const PRO2100=(()=>{
 /* the lawn of Parliament Square runs from about x -26 to 20 and z -20 to 24; Thomas stands at its south-west corner, the landers
    set down at its north end and British Command's honour guard is drawn up across the middle */
 const TH=[-20,18],AIM=[-4,-6],LC=[-14,-10],LG=[6,-10],at=([x,z],[fx,fz])=>Math.atan2(fx-x,fz-z),
  ez=u=>u<=0?0:u>=1?1:1-Math.pow(1-u,3),cl=u=>Math.max(0,Math.min(1,u));
 const ux=(AIM[0]-TH[0])/Math.hypot(AIM[0]-TH[0],AIM[1]-TH[1]),uz=(AIM[1]-TH[1])/Math.hypot(AIM[0]-TH[0],AIM[1]-TH[1]);
 /* a camera on Thomas from the side the ships are on: d metres out, swung sideways by side, a little below his eyes (lift) so the
    sky the ships are in is behind him, easing in by push over the shot */
 const ON=({d=2.4,side=.5,fov=24,lift=-.42,push=.15}={})=>{const sx=-uz*side,sz=ux*side,e=k=>[TH[0]+ux*(d-k)+sx,1.68+lift,TH[1]+uz*(d-k)+sz];
  return[e(0),e(push),[TH[0],1.7,TH[1]],[TH[0],1.71,TH[1]],fov]};
 const TCARD={card:{name:'THOMAS HAWTHORNE',rank:'British Command, twenty-six'}};
 /* the shots, in order; T[id] is when each one starts */
 const cut=[
  {id:'title',d:5.2,hold:.2,cam:[[-46,9,64],[-40,10,56],[0,16,-30],[0,17,-32],46],wind:.6,slam:{name:'NEW LONDON',rank:'2100 A.D. Five years after Harbin'}},
  {id:'sky',d:5,hold:.1,cam:[[-6,1.4,12],[-6,1.3,11.4],[-14,38,-46],[-10,30,-48],54],wind:.5},
  {id:'look',d:3.8,hold:.15,cam:ON({d:3.2,fov:30,side:-.7,lift:-.3}),...TCARD},
  {id:'l1',...LINE('thomasY',0,'Five years since Harbin. Five years of quiet. And now the sky is full again.',ON({d:2.3,fov:24,side:-.5,lift:-.3}))},
  {id:'land',d:6,hold:.1,cam:[[17,7,19],[15,6,17],[-6,3,-9],[-5,2,-10],46],wind:.7},
  {id:'l2',...LINE('thomasY',0,'Fifteen years we bled for this city. Not one ship in that sky was theirs.',ON({d:2.4,fov:24,side:-1.1,lift:-.3}))},
  {id:'l3',...LINE('thomasY',0,'When the Pact came over the Channel, London burned in a single night. Where were they then?',[[TH[0]-ux*2.4+.7,1.95,TH[1]-uz*2.4-.4],[TH[0]-ux*2.1+.6,1.92,TH[1]-uz*2.1-.35],[-4,2.6,-9],[-4,2.4,-9],38])},
  {id:'out',d:4.4,hold:.1,cam:[[-25,1.7,1],[-25,1.65,.2],[-6,1.5,-4],[-6,1.5,-3],40],men:2},
  {id:'l4',...LINE('thomasY',0,'We dug our children out of the rubble with our bare hands, and not one xeno came to help.',ON({d:1.5,fov:19,side:-.45,lift:-.16}))},
  {id:'l5',...LINE('thomasY',0,'Now they come down in their thousands, to walk the streets our dead paid for.',[[-24,5.5,16],[-22.5,5,14.5],[-4,1.4,-2],[-4,1.5,-1],44]),men:2},
  {id:'l6',...LINE('thomasY',0,'The Commander says we should welcome them. Open the gates. Share what we earned.',ON({d:2.4,fov:24,side:-.35,lift:-.32}))},
  {id:'l7',...LINE('thomasY',0,'He taught me the rules. Protect the people who cannot protect themselves.',ON({d:2.3,fov:24,side:-1.7,lift:-.2}))},
  {id:'l8',...LINE('thomasY',0,'He never told me what to do when they are the ones at the gate.',ON({d:1.4,fov:18,side:-.55,lift:-.12}))},
  {id:'l9',...LINE('thomasY',0,'So smile, Thomas. Shake their hands. Let them call it friendship.',[[6,1.75,12],[5,1.75,11.4],[-5,1.5,3],[-5,1.55,3],36]),men:2},
  {id:'l10',...LINE('thomasY',0,'But I will remember who paid for this peace. And one day, so will they.',[[TH[0]+ux*3.6+.8,2.1,TH[1]+uz*3.6],[TH[0]+ux*3.9+.8,2.4,TH[1]+uz*3.9],[TH[0],1.6,TH[1]],[TH[0]-2.4,1.5,TH[1]+3.4],32]),hold:1.8}];
 /* the recorded lines (assets/voice/pro2100_1 to pro2100_10, in the order they are said): each shot lasts as long as its line */
 {const VD=[8.36,6.43,6.77,6.92,6.03,6.27,5.49,4.75,6.27,6.11];let n=0;for(const c of cut)if(c.say){c.v='pro2100_'+(n+1);c.d=VD[n]+.3;n++}}
 const T={};{let a=0;for(const c of cut){T[c.id]=a;a+=c.d+(c.hold==null?.55:c.hold)}}

 /* who stands where: Thomas at the corner of the square; British Command's honour guard in a line across the lawn; the delegations
    walk out from in front of their landers (men: they are only there in the shots that show them) */
 const sc=[],P=(id,x,z,r,o)=>sc.push([id,x,z,r,o||{}]);
 P('thomasY',TH[0],TH[1],at(TH,AIM),{outfit:'black',run:[-4.6,6.8,T.l10+2.6,T.l10+10]});
 for(let i=0;i<12;i++)P('trooper',-15.4+i*1.5,7,Math.PI,{army:'bc'});
 /* the Chompy, from the violet lander on the left; the Grek, from the white one on the right */
 const DEL=[['chompy',LC,[4,6.2]],['chompyf',LC,[4,6.2]],['chompy',LC,[4,6.2]],['grek',LG,[-4,6.2]],['grekf',LG,[-4,6.2]],['grek',LG,[-4,6.2]]];
 DEL.forEach(([m,L,[dx,dz]],i)=>{const k=i%3,ox=(k-1)*1.3,oz=k===1?0:-1.2;P(m,L[0]+ox,L[1]+9+oz,0,{men:1,side:'y',run:[dx,dz,T.out+.3+k*.25,T.l9+1.2+k*.25]})});
 sc.local=1;

 /* the ships */
 const orbit=(k,cx,cz,R,y,w,ph,s,dir,yf)=>t=>{const a=ph+w*t*dir,Y=yf?yf(t):y;return{k,x:cx+Math.sin(a)*R,y:Y,z:cz+Math.cos(a)*R,ry:Math.atan2(Math.cos(a)*dir,-Math.sin(a)*dir),rr:dir*.22,rp:0,s}};
 const fly=(k,A,B,t0,t1,s,rr=0)=>t=>{if(t<t0||t>t1)return null;const u=(t-t0)/(t1-t0),dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2];return{k,x:A[0]+dx*u,y:A[1]+dy*u,z:A[2]+dz*u,ry:Math.atan2(dx,dz),rp:Math.atan2(dy,Math.hypot(dx,dz)),rr,s}};
 /* a lander: down out of the sky onto the lawn between t0 and t1, its engines easing off once it is down */
 const land=(k,[x,z],h,t0,t1,s)=>t=>{const u=cl((t-t0)/(t1-t0)),e=ez(u),bob=u>=1?Math.sin(t*1.2+x)*.08:0;return{k,x,z,y:70+(h-70)*e+bob,ry:0,rp:(1-e)*.12,rr:0,s,eng:1-.6*e}};
 /* the big ships come down out of the cloud as the sky shot begins, and circle the city from then on */
 const descend=(y0,y1)=>t=>y0+(y1-y0)*ez(cl((t-T.sky+1.5)/9));
 const SH=[
  /* Federation escorts: a flight of four across the title, then two pairs circling the square */
  ...[0,1,2,3].map(i=>fly('human',[-150-i*7,24+i*1.5,-6-i*6],[130-i*7,30+i*1.5,-46-i*6],0,9,1,-.12)),
  orbit('human',-3,-12,48,30,.32,0,1,1),orbit('human',-3,-12,48,31,.32,.35,1,1),orbit('human',-3,-12,58,36,.32,3.3,1,-1),orbit('human',-3,-12,58,37,.32,3.65,1,-1),
  /* a Chompy cruiser and a Grek blade-ship come in low over the square as the sky shot begins */
  fly('chompy',[60,70,70],[-90,42,-120],T.sky-1,T.sky+11,1.1,.05),fly('grek',[-70,78,80],[60,48,-130],T.sky+.5,T.sky+12,1.05,-.05),
  /* the rest, high over Westminster, going round opposite ways */
  orbit('chompy',-10,-40,80,52,.06,.6,1.15,1,descend(150,52)),orbit('chompy',-10,-40,92,62,.06,3.2,1,1,descend(165,62)),
  orbit('grek',10,-40,70,46,.07,2.1,1.1,-1,descend(145,46)),orbit('grek',10,-40,86,58,.07,4.9,1,-1,descend(160,58)),
  /* the two landers */
  land('chompy',LC,1.9,T.sky+2.4,T.land+4.6,.42),land('grek',LG,1.7,T.sky+3.2,T.land+5.4,.38)];
 sc.fx=ct=>({fx:[],bolts:[],ships:SH.map(f=>f(ct)).filter(Boolean)});
 return{cut,scene:sc}})();
Object.assign(BATTLES.londonT,{pro:PRO2100.cut,proSet:'london90',proScene:PRO2100.scene});

/* Chapter 6's recorded lines (assets/voice/exileT_1 to exileT_17, in the order they are said): the words as written, the file, its length.
   A shot that says one of them lasts as long as its line (EXILE_REC) */
const EXILE_REC={'Thomas. Twenty years, and it comes to this: you chasing me across a lawn.':['exileT_1',6.84],'You killed my father in Parliament Square. I have not forgotten.':['exileT_2',4.75],'Well. You always did get where you were going, Thomas.':['exileT_3',4.28],'You ran from New London. You ran from the Antarctic. This is as far as you run.':['exileT_4',6.19],'Twenty years I watched you climb. I knew what you were. I just never thought anyone would follow you.':['exileT_5',7.71],'They follow me because I win, Darius. Look around you.':['exileT_6',3.97],'I am looking. I see a frightened boy with a gun. Decide, then, Imperarch.':['exileT_7',7.0],'For New London, Darius. For every one of them.':['exileT_8',3.97],'Then do it, Imperarch. And see who you are tomorrow.':['exileT_9',4.75],'It is finished. Tell Croxian the President is dead.':['exileT_10',4.13],'Twenty years I sat beside you, Darius.':['exileT_11',3.4],'Then go. Get on your shuttle and get off my planet. If I ever see you in Sol again, I will not miss.':['exileT_12',7.97],'Orion would have let him go. I think.':['exileT_13',2.93],'So this is the one who rules them now.':['exileT_14',3.87],'Sleep, little Imperarch. When you wake, remember this armour.':['exileT_15',6.53],'...who... are... you...':['exileT_16',3.0],'Medic! Medic! The Imperarch is down! Somebody get to the inner bailey, now!':['exileT_17',7.24]},
 EXILE_VO=c=>{const r=c.say&&EXILE_REC[c.say];if(r&&!c.v){c.v=r[0];c.d=r[1]+.3}return c};
/* ---- Chapter 6: Exile from Earth, from the Imperarch's side. Darius Ancin runs for the Federation's last shuttle; this time he is
   caught on the grass of the inner bailey, short of its ramp, and Thomas decides what happens to him ---- */
BATTLES.exileT=(R=>({...R,
 units:R.units.map(u=>u.name==='Thomas Hawthorne'?{...u,you:1}:u),
 wrath:null,cut:FLIP(R.cut),gear:IMPERARCH_GEAR,clockName:'The last shuttle lifts off in',
 goalLose:'Darius Ancin reached the shuttle.',
 victory:['Stop Darius Ancin before he reaches the shuttle in the inner bailey.'],defeat:['Thomas Hawthorne falls.','Darius Ancin reaches the shuttle.','The last shuttle lifts off.'],
 leadWin:'Darius Ancin goes down on the grass of the inner bailey, a few yards short of the shuttle’s ramp.',
 intro:['Terra Imperia holds the Earth. New London fell in June, the Antarctic in August, and the Federation has run out of places to stand. Its last foothold in England is Dover Castle, where the garrison guards one shuttle.',
  'President Darius Ancin is making for it with Josiah Williams II. Twenty years you sat beside him. You know exactly what he will do if he gets off this planet: come back with every xeno in Sol behind him.',
  'Croxian Mascar holds the road to the gatehouse. Run Ancin down before he reaches the shuttle in the inner bailey, and finish it here.'],
 open:[['you','Close the cliff road. The President does not leave Earth.'],['Josiah Williams II','The shuttle is in the inner bailey, sir. Stay behind me.'],['Darius Ancin','No, Josiah. Beside you. Go.']],
 meet:{'Darius Ancin':'Thomas. Twenty years, and it comes to this: you chasing me across a lawn.','Josiah Williams II':'You killed my father in Parliament Square. I have not forgotten.'},
 voice:VO(['Thomas. Twenty years, and it comes to this: you chasing me across a lawn.','exileT_1',6.84,'darius'],['You killed my father in Parliament Square. I have not forgotten.','exileT_2',4.75,'josiah2']),
 epitaph:{thomas:['The Grand Imperarch falls on the cliff road at Dover.','The last shuttle lifts off, and Darius Ancin goes into exile to raise the stars against Terra Imperia.']},
 /* after the battle: Ancin on his knees on the grass, Thomas standing over him with his sidearm. Then the fate screen */
 afterSet:'exileS',
 after:[
  {d:4.2,hold:.3,cam:[[4.5,2.4,3.5],[3.6,2.1,2.6],[-4.5,1.2,-5],[-4.6,1.1,-5.4],38],wind:1.2},
  LINE('darius',1,'Well. You always did get where you were going, Thomas.',CU(-3.8,-4,-2,-1.5,{h:1.02,d:2,fov:26})),
  LINE('thomas',0,'You ran from New London. You ran from the Antarctic. This is as far as you run.',CU(-2,-1.5,-3.8,-4,{h:1.66}),{card:IMP_CARD}),
  LINE('darius',1,'Twenty years I watched you climb. I knew what you were. I just never thought anyone would follow you.',CU(-3.8,-4,-2,-1.5,{h:1.02,d:1.8,fov:24})),
  LINE('thomas',0,'They follow me because I win, Darius. Look around you.',CU(-2,-1.5,-3.8,-4,{h:1.66,fov:24,side:-.4})),
  LINE('darius',1,'I am looking. I see a frightened boy with a gun. Decide, then, Imperarch.',CU(-3.8,-4,-2,-1.5,{h:1.02,d:1.6,fov:22}),{hold:1.5})],
 afterScene:STILL([['darius',-3.8,-4,ang(1.8,2.5),{pq:[[0,'kneel']]}],['thomas',-2,-1.5,ang(-1.8,-2.5),{pq:[[0,LOW]]}]])}))(SWAP('exileD'));
BATTLES.exileT.after.forEach(EXILE_VO);
BATTLES.exileT.cast=castOf(BATTLES.exileT);

/* ---------- Chapter 6's ending, after the fate is decided (fateCoda, campaign.js). A: Thomas shoots Ancin where he kneels.
   B: he lowers his sidearm and lets Ancin run up the ramp. Then, either way, something in violet armour steps out of the light
   behind him and puts a blade through him. He goes down in the grass, and through the blood and the blur he sees it standing over
   him, and watches it walk away. He has never seen it before. He will see it again. Metres from the inner bailey (exileS) ---------- */
const KO=b=>{
 const TH=[-2,-1.5],DA=[-3.8,-4],RAMP=[-8,-8.5],IN=[-8,-13],fy=ang(DA[0]-TH[0],DA[1]-TH[1]),f=[Math.sin(fy),Math.cos(fy)],p=[f[1],-f[0]],back=fy+PI,dy=fy+PI;
 /* where he ends up: he turns to face what struck him and falls on his back, away from it; the Traveller comes to stand over him */
 const TH2=[TH[0]-f[0]*.25,TH[1]-f[1]*.25],HEAD=[TH2[0]+f[0]*1.62,TH2[1]+f[1]*1.62],TR0=[TH[0]-f[0]*1.35,TH[1]-f[1]*1.35],TR1=[TH[0]-f[0]*.92,TH[1]-f[1]*.92],
  OVER=[TH2[0]+f[0]*.45+p[0]*.62,TH2[1]+f[1]*.45+p[1]*.62],ovY=ang(HEAD[0]-OVER[0],HEAD[1]-OVER[1]),AWAY=[OVER[0]-f[0]*8+p[0]*2,OVER[1]-f[1]*8+p[1]*2];
 const at=(P,k,h)=>[P[0],h,P[1]],mid=(a,c,k=.5)=>[lerp(a[0],c[0],k),lerp(a[1],c[1],k)],add=(P,v,s)=>[P[0]+v[0]*s,P[1]+v[1]*s];
 const OS=[...add(add(TH,f,-1.15),p,.5)],cut=[];
 const shot=(id,o)=>cut.push({id,...o});
 /* ---- what Thomas does with Ancin ---- */
 shot('aim',{...LINE('thomas',0,b==='A'?'For New London, Darius. For every one of them.':'Twenty years I sat beside you, Darius.',[at(OS,0,1.8),at(add(OS,f,.25),0,1.76),at(DA,0,.85),at(DA,0,.85),30]),hold:.3});
 if(b==='A'){
  shot('dar',{...LINE('darius',1,'Then do it, Imperarch. And see who you are tomorrow.',CU(DA[0],DA[1],TH[0],TH[1],{h:1.02,d:1.9,fov:24})),hold:.25});
  const M=mid(TH,DA);shot('shot',{d:1.3,hold:.05,cam:[at(add(M,p,3.4),0,1.3),at(add(M,p,3.2),0,1.25),at(M,0,1),at(M,0,.95),34],shake:.12,wind:.6});
  const BD=add(DA,f,.8);shot('dead',{d:3.6,hold:.2,cam:[at(add(add(BD,p,-2.8),f,.6),0,1.7),at(add(add(BD,p,-2.0),f,.4),0,1.2),at(BD,0,.2),at(BD,0,.15),32],wind:.7});
  shot('say',{...LINE('thomas',0,'It is finished. Tell Croxian the President is dead.',CU(TH[0],TH[1],DA[0],DA[1],{h:1.62,fov:26})),hold:.4})}
 else{
  shot('dar',{by:'darius',foe:1,v:'darius_exile_3',d:4.0,say:'Then you know I always get where I am going.',cam:CU(DA[0],DA[1],TH[0],TH[1],{h:1.02,d:1.9,fov:24}),hold:.25});
  shot('lower',{...LINE('thomas',0,'Then go. Get on your shuttle and get off my planet. If I ever see you in Sol again, I will not miss.',CU(TH[0],TH[1],DA[0],DA[1],{h:1.62,fov:26})),hold:.3});
  shot('run',{d:4.4,hold:.2,cam:[at(add(OS,p,.4),0,1.75),at(add(OS,p,.6),0,1.72),at(DA,0,.9),at(RAMP,0,1.5),36],wind:.9});
  shot('say',{...LINE('thomas',0,'Orion would have let him go. I think.',CU(TH[0],TH[1],RAMP[0],RAMP[1],{h:1.62,fov:24,side:-.4})),hold:.4})}
 /* ---- then the light behind him ---- */
 shot('light',{d:2.6,hold:.05,cam:CU(TH[0],TH[1],DA[0],DA[1],{h:1.62,d:2.9,fov:32,side:.2}),wind:.3});
 shot('strike',{d:1.7,hold:.05,cam:[at(add(TH,p,3),0,1.45),at(add(TH,p,2.7),0,1.4),at(add(TH,f,-.3),0,1.3),at(add(TH,f,-.3),0,1.25),32],shake:.16,wind:.3});
 shot('stagger',{d:2.9,hold:.05,cam:[at(add(add(TH,p,4),f,-1),0,1.6),at(add(add(TH,p,3.6),f,-.8),0,1.4),at(TH,0,1.1),at(TH2,0,.8),34],shake:.05,wind:.3});
 shot('fall',{d:2.3,hold:.05,cam:[at(add(add(TH2,p,2.2),f,1.3),0,.55),at(add(add(TH2,p,1.9),f,1.2),0,.45),at(mid(TH2,HEAD),0,.6),at(mid(TH2,HEAD),0,.3),40],shake:.1,wind:.3});
 /* through his eyes, from the grass: blurred, doubled, and going red at the edges */
 const POV=(l0,l1,fov=50)=>[at(HEAD,0,.24),at(HEAD,0,.26),l0,l1,fov];
 shot('pov',{d:4.4,hold:.05,cam:POV(at(TR0,0,1.6),at(OVER,0,1.55)),blur:[11,5],wind:.2});
 shot('pov2',{...LINE('stranger',1,'So this is the one who rules them now.',POV(at(OVER,0,1.55),at(OVER,0,1.6))),blur:[5,4],hold:.05,wind:.2});
 shot('pov3',{...LINE('stranger',1,'Sleep, little Imperarch. When you wake, remember this armour.',POV(at(OVER,0,1.6),at(OVER,0,1.65),46)),blur:[4,6],hold:.05,wind:.2});
 shot('pov4',{...LINE('thomas',0,'...who... are... you...',POV(at(OVER,0,1.65),at(OVER,0,1.6),46)),blur:[6,8],hold:.05,wind:.2});
 shot('away',{d:4.8,hold:.05,cam:POV(at(OVER,0,1.6),at(mid(OVER,AWAY,.55),0,1.3),48),blur:[8,16],wind:.2});
 shot('black',{...LINE('radio',0,'Medic! Medic! The Imperarch is down! Somebody get to the inner bailey, now!',POV(at(AWAY,0,1.2),at(AWAY,0,1.2),48)),blur:16,hold:1.2,wind:.2});
 cut.forEach(EXILE_VO);
 const T={};{let a=0;for(const c of cut){T[c.id]=a;a+=c.d+(c.hold||.55)}}
 const RIP=T.strike+1.05,DOWN=T.fall+.95;
 /* ---- Thomas: the sidearm, the blade, the turn, the knees, the grass ---- */
 const thPQ=[[0,LOW],[T.aim+.3,LOW],[T.aim+1.3,AIM]];
 if(b==='A')thPQ.push([T.shot+.02,AIM],[T.shot+.12,KICK],[T.shot+.5,AIM],[T.dead+1,AIM],[T.dead+2.6,LOW]);else thPQ.push([T.lower+.6,AIM],[T.lower+2,LOW]);
 thPQ.push([T.strike,LOW],[T.strike+.14,'impaled'],[RIP,'impaled'],[RIP+.3,'hurt'],[T.stagger+.9,'staggerBack'],[T.stagger+1.9,'kneel'],[T.fall+.2,'kneel'],[T.fall+.7,'collapse'],[DOWN,'bodyFall'],[DOWN+.8,LIE]);
 const th=['thomas',TH[0],TH[1],fy,{side:'b',
  path:[[0,TH[0],TH[1],fy],[T.stagger+.8,TH[0],TH[1],fy],[T.stagger+1.8,TH[0],TH[1],back],[T.stagger+2.1,TH2[0],TH2[1],back,'slide']],
  pq:thPQ,tilt:ct=>ct<T.fall+.2?0:-1.47*Math.min(1,Math.pow((ct-T.fall-.2)/.75,2)),
  add:ct=>ct>DOWN&&ct<T.black?pqTremor(.05*(1-sstep(T.pov,T.away+2,ct))+.008):null,
  gore:[[T.strike+.05,'chest',200,3.4,[0,.25,1],.7],[T.strike+.05,'chest',80,1.4,[0,-.1,1],.45,RIP-T.strike],[RIP,'chest',150,2.6,[0,.35,-1],.9],
   [DOWN,'spine',110,1.8,[0,1,0],1.2],[T.pov+.6,'neck',50,.8,[0,1,.2],.5,2.2]],
  pool:[[T.stagger+1.9,TH2[0]+f[0]*.1,TH2[1]+f[1]*.1,.4],[DOWN+.2,TH2[0]+f[0]*.8,TH2[1]+f[1]*.8,1.15]]}];
 /* ---- the Traveller: out of the light, the thrust from behind, the wait, and away ---- */
 const tr=['traveller',TR0[0],TR0[1],fy,{side:'y',show:[T.light+.25,T.away+3.4],
  path:[[0,TR0[0],TR0[1],fy],[T.strike-.22,TR0[0],TR0[1],fy],[T.strike,TR1[0],TR1[1],fy,'slide'],[RIP+.35,TR0[0],TR0[1],fy,'slide'],[T.pov+.4,TR0[0],TR0[1],fy],
   [T.pov+2.6,OVER[0],OVER[1],ovY],[T.away+.4,OVER[0],OVER[1],ovY],[T.away+3.4,AWAY[0],AWAY[1],null]],
  pq:[[0,'idleSword'],[T.strike-.5,'thrustWind'],[T.strike,'thrust'],[RIP,'thrust'],[RIP+.25,'ripOut'],[RIP+.9,'idleSword'],[T.pov+2.6,'idleSword'],[T.pov+3.2,LOOK_DOWN],[T.away+.3,LOOK_DOWN],[T.away+.8,'idleSword']],
  blade:{len:1.15,col:[1.15,.5,1.7],w:.8},on:[[T.light+.5,0],[T.light+1.2,1],[T.away+1.8,1],[T.away+2.6,0]]}];
 /* ---- Darius: shot where he kneels (A), or up and away up the ramp (B) ---- */
 const da=b==='A'?['darius',DA[0],DA[1],dy,{side:'r',pq:[[0,'kneel'],[T.shot+.02,'kneel'],[T.shot+.18,'kneelUp'],[T.shot+.8,'bodyFall'],[T.shot+1.5,LIE]],
   tilt:ct=>ct<T.shot+.05?0:-1.42*Math.min(1,Math.pow((ct-T.shot-.05)/.55,2)),
   gore:[[T.shot+.02,'head',170,3.6,[0,.35,-1],.6],[T.shot+.02,'head',50,1.2,[0,.2,1],.3],[T.shot+.7,'neck',60,.7,[0,.2,-1],.5,3]],
   pool:[[T.shot+.75,DA[0]+f[0]*1.45,DA[1]+f[1]*1.45,.95]]}]
  :['darius',DA[0],DA[1],dy,{side:'r',show:[0,T.run+3.7],pq:[[0,'kneel'],[T.run+.1,'kneel'],[T.run+.8,'stand']],
   path:[[0,DA[0],DA[1],dy],[T.run+.8,DA[0],DA[1],dy],[T.run+2.7,RAMP[0],RAMP[1],null],[T.run+3.7,IN[0],IN[1],null,'lin']]}];
 const sc=[th,tr,da];
 /* the light he steps out of and goes back into, the sidearm's flash, and a violet haze round him while he is there */
 sc.fx=ct=>{const F=[],q=(t0,life,o)=>{const t=ct-t0;if(t>=0&&t<life)F.push({...o,t,life})};
  const P=chPath(tr[4].path,ct);
  if(b==='A')q(T.shot,.16,{kind:'spark',x:TH[0]+f[0]*.75+p[0]*.12,z:TH[1]+f[1]*.75+p[1]*.12,y:1.42,s:.42,col:[1.6,1.2,.6]});
  q(T.light+.2,.9,{kind:'ring',x:TR0[0],z:TR0[1],y:.02,r:2.6,col:[.8,.4,1.5]});q(T.away+3.1,.9,{kind:'ring',x:AWAY[0],z:AWAY[1],y:.02,r:2.6,col:[.8,.4,1.5]});
  if(ct>T.light+.2&&ct<T.away+3.4){const k=Math.min(1,(ct-T.light-.2)/.6)*(1-sstep(T.away+2.8,T.away+3.4,ct));F.push({kind:'glow',x:P.x,z:P.z,y:1.2,s:2.4,col:[.55,.28,1].map(v=>v*k),t:0,life:1});
   for(let i=0;i<8;i++){const u=(ct*.7+i*.13)%1,a=i*.8+ct*.5;F.push({kind:'spark',x:P.x+Math.sin(a)*.5,z:P.z+Math.cos(a)*.5,y:.2+u*2,s:.05,col:[.8,.45,1.6],t:u*.6,life:1})}}
  return{fx:F,bolts:[]}};
 Object.assign(sc,{local:1,
  flashes:[...(b==='A'?[[T.shot,'#ffffff',.85,.25]]:[]),[T.light+.2,'#b070ff',.35,.7],[T.strike+.05,'#ff1010',.65,.5],[RIP,'#ff1010',.45,.4],[DOWN,'#ff1010',.35,.45],[T.away+3.1,'#c080ff',.4,.7]],
  /* his pulse in the red at the edge of things, then nothing */
  tint:ct=>{if(ct>=T.away+2.4)return['#000000',Math.min(1,(ct-T.away-2.4)/1.6)];if(ct>DOWN){const beat=Math.pow(Math.max(0,Math.sin(ct*4.4)),8);return['#5a0000',.16+.2*beat]}return null}});
 return{cut,scene:sc,set:'exileS'}};
BATTLES.exileT.fateCoda={A:KO('A'),B:KO('B')};

/* the fate of Darius Ancin: decided on the grass at Dover once Chapter 6 is won */
FATES.thomas={who:'Darius Ancin',A:'kill Darius Ancin',B:'let Darius Ancin go',done:{A:'killed',B:'let go'},was:{A:'You killed Darius Ancin.',B:'You let Darius Ancin go.'},
 did:{A:'You killed him',B:'You let him go'},verb:{A:'kill him',B:'let him go'},tag:{A:'Darius Ancin killed. ',B:'Darius Ancin let go. '},told:{A:'You kill Darius Ancin.',B:'You let Darius Ancin go.'},
 set:'exileS',cast:STILL([['darius',-.3,-1.2,ang(-2.1,1.7),{pq:[[0,'kneel']]}],['thomas',-2.4,.5,ang(2.1,-1.7),{pq:[[0,LOW]]}]]),
 opts:[{t:'KILL HIM',s:'Chapters 7A to 10A',d:'You shoot Darius Ancin where he kneels. Nobody will ever raise the Federation against you again.'},
  {t:'LET HIM GO',s:'Chapters 7B to 10B',d:'You lower your sidearm and let Darius Ancin run for his shuttle. You will never be sure why.'}],
 hud:{ch:'CHAPTER 6',title:'THE FATE OF DARIUS ANCIN',say:'Darius Ancin is beaten. He kneels on the grass of the inner bailey at Dover, a few yards short of the shuttle’s ramp, and waits for you to decide.'}};

/* ---------- Side A: Darius Ancin is dead. Thomas takes the war to the wanderer's friends, and then to the stars ---------- */
/* Chapter 7A: Mars, with Thomas in Malia's place at the head of the legions, Croxian and Malia under him. Beating Khazglar wins the
   summit, and Khazglar and Charon march for Terra Imperia from then on */
BATTLES.marsT=(R=>{const malia=R.units.find(u=>u.name==='Malia de Toro');return{...R,when:'OLYMPUS MONS, MARS, 4 SEPTEMBER 2125 A.D.',cast:[...new Set([...R.cast,'thomas','croxian'])],
 units:R.units.map(u=>u===malia?{...malia,name:'Thomas Hawthorne',rank:'Grand Imperarch',model:'thomas',you:1,morale:8,troops:1.4,officers:['Croxian Mascar','Malia de Toro',...malia.officers]}
  :u.name==='Khazglar'?{...u,lead:1,morale:7,troops:1}:u.name==='The Wanderer'?{...u,lead:0}:{...u,you:0}),
 gear:IMPERARCH_GEAR,cut:FLIP(R.cut),clockName:'The legions are recalled in',
 intro:['Darius Ancin is dead, shot on the grass at Dover by your own hand. They found you beside him with a wound through your chest that nobody can explain. You tell them you do not remember. You dream of violet light.',
  'The wanderer has run to Mars, to a craftsman called Khazglar who lives alone at the summit of Olympus Mons with a station robot, Charon. This time you have come yourself, with Croxian Mascar and Malia de Toro under you.',
  'Take the mountain, and break Khazglar before the legions are recalled. A man who can make the wanderer’s ship faster can make yours faster too.'],
 victory:['Defeat Khazglar, Craftsman of Olympus Mons.'],defeat:['Thomas Hawthorne falls.','The legions are recalled from Mars.'],
 leadWin:'Khazglar goes down on one knee at the summit, his hammer in the red dust. Charon rolls out of the hut and stands in front of him. You tell your legions to lower their rifles.',
 open:[['you','Landing formations, advance. We take the summit, and we take the craftsman alive.'],['Khazglar','Up here, they will find nothing but my hammer.'],['Croxian Mascar','Imperarch. Malia has the left. I have the right.']],
 meet:{'Khazglar':'The Imperarch himself, on my mountain. You must want something very badly.','Charon':'Station robot Charon. You are not welcome at this summit.'},
 /* the recorded lines (assets/voice/marsT_1 to marsT_4) */
 voice:VO(['Landing formations, advance. We take the summit, and we take the craftsman alive.','marsT_1',6.19,'thomas'],['Imperarch. Malia has the left. I have the right.','marsT_2',4.28,'croxian'],
  ['The Imperarch himself, on my mountain. You must want something very badly.','marsT_3',6.27,'khazglar'],['Station robot Charon. You are not welcome at this summit.','marsT_4',4.52,'charon']),
 epitaph:{thomas:['The Grand Imperarch falls on the slopes of Olympus Mons. The red dust covers everything by morning.','The dropships lift off. Khazglar keeps his summit, and the wanderer keeps running.']}}})(SWAP('mars'));

/* Chapter 8A: Janira Prime, with Thomas in Croxian's place. Khazglar, Charon and Charon's sister Kizna fight beside him */
BATTLES.janiraT=(R=>{const cx=R.units.find(u=>u.name==='Croxian Mascar');return{...R,cast:[...new Set([...R.cast,'thomas','khazglar','charon','kizna'])],
 units:[...R.units.flatMap(u=>u!==cx?[u]:[{...cx,name:'Thomas Hawthorne',rank:'Grand Imperarch',model:'thomas',you:1,morale:8,troops:1.4,officers:cx.officers.filter(n=>n!=='Khazglar'&&n!=='James Brown')},
   {side:'b',army:'ti',name:'Croxian Mascar',rank:'General of Terra Imperia',pos:[cx.pos[0]-.16,cx.pos[1]+.06],model:'croxian',morale:7,troops:1.1,officers:['James Brown']}]),
  {side:'b',army:'ti',name:'Khazglar',rank:'Craftsman of Olympus Mons',sub:'Thomas Hawthorne',pos:[cx.pos[0]-.30,cx.pos[1]-.04],model:'khazglar',morale:6,troops:.5,officers:[]},
  {side:'b',army:'ti',name:'Charon',rank:'Keeper of Charon Station',sub:'Thomas Hawthorne',pos:[cx.pos[0]+.40,cx.pos[1]-.08],model:'charon',morale:5,troops:.35,officers:[]},
  {side:'b',army:'ti',name:'Kizna',rank:'Loyal Guardian',sub:'Thomas Hawthorne',pos:[cx.pos[0]+.48,cx.pos[1]-.02],model:'kizna',morale:5,troops:.35,officers:[]}],
 gear:IMPERARCH_GEAR,
 intro:['Khazglar knelt to you on Olympus Mons, and Charon would not leave him. Now both of them march for Terra Imperia, and Charon has brought his sister, Kizna.',
  'The wanderer has run again, to Janira Prime, where Emperor Hak Chompjak has rallied his guard at the refuge north of Karribassa. You hold the Imperial forecourt with Croxian Mascar and Malia de Toro.',
  'Hold the canal bridges, and break Hak Chompjak before his reinforcements reach Karribassa.'],
 victory:['Defeat Hak Chompjak V, Emperor of the Chompy Empire.'],defeat:['Thomas Hawthorne falls.','Hak’s reinforcements reach Karribassa.'],
 open:[['Hak Chompjak V','Karribassa, with me! We take back the forecourt.'],['you','Hold the forecourt. Nobody crosses the canal.'],['Khazglar','You wanted a hammer, Imperarch. Here it is.']],
 meet:{'Hak Chompjak V':'So the Imperarch comes himself. Three centuries I have listened to Sol, Hawthorne. I have never heard anything as loud as you.'},
 /* the recorded lines: Thomas's opening is his 7B take (janiraTB_3); Khazglar's and Hak's are janiraT_2 and janiraT_3 (janiraT_1 is the cutscene's) */
 voice:VO(['Hold the forecourt. Nobody crosses the canal.','janiraTB_3',4.05,'thomas'],['You wanted a hammer, Imperarch. Here it is.','janiraT_2',3.55,'khazglar'],
  ['So the Imperarch comes himself. Three centuries I have listened to Sol, Hawthorne. I have never heard anything as loud as you.','janiraT_3',9.87,'hak']),
 epitaph:{thomas:['The Grand Imperarch falls in the dust of the forecourt, and Karribassa is the Chompy Empire’s again.','Hak’s reinforcements pour over the canal bridges, and Terra Imperia loses Janira Prime.']},
 scene:[...R.scene,['thomas',0,-6.2,0],['khazglar',-3,-5.4,.2]],
 cut:BEFORE_LAST(R.cut,LINE('thomas',0,'Emperor. You let the wanderer hide in your house. Now my legions are standing in it.',CU(0,-6.2,0,4,{h:1.68}),{card:IMP_CARD,v:'janiraTB_1',d:7.38}),
  LINE('khazglar',0,'And I am standing with them. You should have bought my hammer first, Emperor.',CU(-3,-5.4,0,4,{h:1.9}),{card:{name:'KHAZGLAR',rank:'Craftsman of Olympus Mons'},v:'janiraT_1',d:5.25}))}})(BATTLES.janiraC);

/* Chapter 9A: Archiostal, Croxian's Chapter 6 as Thomas. Archamus never comes down from his light, and Apolinothanatus is not there:
   it is Am-Grek and the five wardens of the station, all of them his officers */
const WARDENS=['Ulmavek','Ossithar','Kethrin','Vorgaal','Taravesh'];
BATTLES.archiostalT=(R=>({...R,cast:R.cast.filter(m=>m!=='traveller'&&m!=='apolinothanatus'),
 units:R.units.filter(u=>u.name!=='Archamus'&&u.name!=='Apolinothanatus').map(u=>u.name==='Thomas Hawthorne'?{...u,you:1,officers:u.officers.filter(n=>n!=='Orion Mascar')}
  :u.name==='Croxian Mascar'?{...u,you:0,sub:undefined,morale:7,troops:1.2}:u.name==='Am-Grek'?{...u,officers:WARDENS}:WARDENS.includes(u.name)?{...u,sub:'Am-Grek'}:u),
 bosses:null,bossLast:null,bossTheme:null,bossWin:null,gear:IMPERARCH_GEAR,
 leadWin:'Am-Grek falls before the gate of the temple city, and the five wardens of Archiostal lay down their staves. The gardens belong to Terra Imperia.',
 victory:['Defeat Am-Grek, High Hierarch of the Grek.'],defeat:['Thomas Hawthorne falls.','The Grek fleet reaches Archiostal.'],
 intro:['Hak Chompjak fled Karribassa, and the Chompy Empire will not forget it. But it is not Hak you dream about. It is the violet armour, and the voice in the grass at Dover.',
  'Your scholars have found that armour in the oldest Grek carvings. It belongs to Archamus, the god of the Grek, and his house is Archiostal: their garden station over Malana. Am-Grek, High Hierarch of the Grek, holds its temple city with the five wardens of the station.',
  'Land at Dock Seven, cross the gardens, and break Am-Grek before the Grek fleet arrives. If Archamus is here, he will have to come out.'],
 open:[['you','Dock Seven is ours. Into the gardens. Nobody stops until we reach the Spire.'],['Am-Grek','Wardens of Archiostal! Hold the river!'],['Croxian Mascar','Companies, with me. Through the groves.']],
 meet:{'Am-Grek':['You came to Archiostal looking for a god, Imperarch. He is not here. There is only me.','Whatever you saw at Dover, it did not come from my gardens.'],
  'Taravesh':'The Spire is not for you, human.'},
 /* the base chapter's recordings (archiostal_15, 16 and 20) and the new ones (assets/voice/archiostalT_1 to archiostalT_3) */
 /* Hawthorne opens the cutscene with his own line: on this path he has never been to Mercury (archiostalT_4 in place of archiostal_1) */
 cut:R.cut.map(c=>c.v==='archiostal_1'?{...c,v:'archiostalT_4',d:6.7,say:'He found me in the grass at Dover. Now I am walking into his house.'}:c),
 voice:{...R.voice,...VO(['You came to Archiostal looking for a god, Imperarch. He is not here. There is only me.','archiostalT_1',8.05,'grek'],
  ['Whatever you saw at Dover, it did not come from my gardens.','archiostalT_2',4.6,'grek'],['The Spire is not for you, human.','archiostalT_3',3.16,'grek|grekf'])},
 epitaph:{thomas:['The Grand Imperarch falls in the gardens of Archiostal, a long way from the rubble he crawled out of.','The Grek fleet comes out of the dark over Malana, and Terra Imperia’s dropships lift off from Dock Seven, half empty.']}}))(BATTLES.archiostal);

/* Chapter 10A: The Battle of Aridaxx, 2126. Terra Imperia comes to Alphinos, and the stars have made common cause against it:
   the Grek Empire, the Chompy Empire, Eris, the Republic of Timpur and the Catharsis. Beat their five leaders */
const HK=[0,-5.2],AG=[-2.2,-5.6],ZK=[2.9,-6.4],VI=[-4.4,-6.1],TP=[5.4,-5.6],TT=[0,4],CX=[-1.9,4.6],ML=[1.9,4.6];
BATTLES.aridaxxT={name:'THE BATTLE OF ARIDAXX',title:'The Battle of Aridaxx',when:'ALPHINOS, ARIDAXX, 2126 A.D.',set:'alphinos',clock:"30'00\"00",clockName:'The coalition’s fleets arrive over Aridaxx in',place:'Alphinos',
 blue:'Terra Imperia',red:'The Coalition',lists:['Terra Imperia','The Coalition'],key:['Terra Imperia','The Coalition'],
 units:[
  {side:'b',army:'ti',name:'Thomas Hawthorne',rank:'Grand Imperarch',pos:[0,.80],lead:1,you:1,model:'thomas',morale:9,troops:1.6,officers:['Khazglar','Charon','Kizna']},
  {side:'b',army:'ti',name:'Croxian Mascar',rank:'General of Terra Imperia',pos:[-.18,.72],model:'croxian',morale:7,troops:1.2,officers:['James Brown']},
  {side:'b',army:'ti',name:'Malia de Toro',rank:'General of Terra Imperia',pos:[.18,.72],model:'malia',morale:7,troops:1.1,officers:['Drusilla Kade']},
  {side:'b',army:'ti',name:'Silas Brennan',rank:'Praetorian',pos:[-.36,.62],model:'trooper',morale:5,troops:1,officers:['Owen Harrow']},
  {side:'b',army:'ti',name:'Marcus Vale',rank:'Centurion',pos:[.36,.62],model:'trooper',morale:4,troops:.9,officers:['Tamsin Harrow']},
  ICH({name:'Hak Chompjak V',rank:'Emperor of the Chompy Empire',pos:[0,-.62],lead:1,model:'hak',morale:9,troops:1.6,officers:['Kiv Chompjak','Zhar Chompjak','Ulma Chompjak']}),
  GREK({name:'Am-Grek',rank:'High Hierarch of the Grek',pos:[-.34,-.40],morale:8,troops:1.4,officers:['Ulmavek','Ossithar']}),
  /* the Catharsis, down from their shard-ships: Lord Zark, his disciple Draven, and the broods */
  {...CATH({name:'Lord Zark',rank:'The Prime Evil',pos:[.34,-.40],model:'zark',morale:9,troops:1.8,officers:['Brood of Xonexi']}),side:'r',army:'cath'},
  {...CATH({name:'Draven',sub:'Lord Zark',rank:'Disciple of Sevirrus',pos:[0,-.22],model:'draven',morale:7,troops:1.2}),side:'r',army:'cath'},
  ICH({name:'Druna',rank:'Captain of the Imperial Guard',pos:[0,.20],model:'chompyf',morale:5,troops:.9}),
  ICH({name:'Kelmak',rank:'Captain of Aridaxx',pos:[.40,.10],model:'chompy',morale:5,troops:.9}),
  GREK({name:'Taravesh',rank:'Warden of the Spire',pos:[-.40,.10],model:'grek',morale:5,troops:.9}),
  {...CATH({name:'Brood of the Hollow',sub:'Lord Zark',rank:'Catharsis Spawn',pos:[.58,-.14],morale:5,troops:1.2}),side:'r',army:'cath'},
  /* Eris on the west wing, the Republic of Timpur on the east */
  HAKV({side:'r',pos:[-.60,-.30],morale:8,troops:1.1,officers:['Corvane Ithe','Isolde Vrenn']}),
  HAKTI({side:'r',pos:[.62,-.34],morale:8,troops:1.2,officers:['Legate Isharo','Legate Veyren']}),
  TIMP({side:'r',name:'Tribune Kassial',sub:'Timpur IV',rank:'Tribune of the Republic Guard',pos:[.20,-.04],model:'tared',morale:5,troops:1})],
 beacons:[[-.30,.80,1],[.30,.80,1],[-.62,-.10,0],[.62,-.10,0],[-.40,-.42,0],[.40,-.42,0],[0,-.64,0],[0,.30,0]],
 bosses:['Am-Grek','Lord Zark','Vishara Erisconos','Timpur IV','Hak Chompjak V'],
 bossWin:'Am-Grek, Lord Zark, Vishara Erisconos, Timpur IV and Hak Chompjak V have all fallen before the keep of Alphinos. The coalition is broken, and Aridaxx belongs to Terra Imperia.',
 victory:['Defeat Am-Grek, High Hierarch of the Grek.','Defeat Lord Zark, the Prime Evil of the Catharsis.','Defeat Vishara Erisconos, Matriarch of Eris, and Timpur IV, First Consul of Timpur.','Defeat Hak Chompjak V, Emperor of the Chompy Empire.'],
 defeat:['Thomas Hawthorne falls.','The coalition’s fleets arrive over Aridaxx.'],
 intro:['After Archiostal, the stars stopped waiting for you to come to them. The Grek Empire, the Chompy Empire, Eris, the Republic of Timpur and the Catharsis have made one coalition against Terra Imperia, and they have gathered at Alphinos, Hak Chompjak’s capital on Aridaxx.',
  'You have brought everything you have: Croxian Mascar, Malia de Toro, Khazglar and his hammer, and every legion that will fit in a dropship.',
  'Break the gate, march up the avenue to the keep, and bring down all five of their leaders before the coalition’s fleets arrive.'],
 gear:IMPERARCH_GEAR,
 open:[['Hak Chompjak V','Alphinos, hold! This is the last city he will ever come to.'],['Am-Grek','The Grek stand with the Emperor. Hold the avenue.'],['Lord Zark','Brood, to the gate. Leave the Imperarch to me.'],['Vishara Erisconos','Eris, the west wing. Let none of them reach the keep.'],['Timpur IV','Legions of the Republic, hold the east!'],['you','Every legion, forward. When this is over, there will be no coalition left to break.']],
 meet:{'Hak Chompjak V':['Hawthorne. You took Karribassa from me. You will not take Alphinos.','Three hundred years I have ruled the Chompy worlds. You will not be the one who ends it.'],
  'Am-Grek':'You burned my gardens looking for a god. Did you find him, Imperarch?',
  'Lord Zark':['So you are the little Imperarch. Something in violet left its mark on you. I can smell it.','The Grek knelt to me once before. You will kneel too.'],
  'Draven':'My lord has eaten emperors, Hawthorne. You are only an Imperarch.',
  'Vishara Erisconos':'Eris remembers every empire that came for her. Yours will be a short memory.',
  'Timpur IV':'The Republic has fought tyrants before, Imperarch. We know how it ends.'},
 epitaph:{thomas:['The Grand Imperarch falls on the avenue of Alphinos, at the foot of the Chompjaks’ keep.','The coalition’s fleets come over Aridaxx, and Terra Imperia’s war among the stars is over before it began.']},
 cardCam:{e:[[40,20,54],[32,16,44]],l:[0,10,-60]},
 scene:[['thomas',TT[0],TT[1],PI],['croxian',CX[0],CX[1],PI-.2],['malia',ML[0],ML[1],PI+.2],['hak',HK[0],HK[1],0],['grek',AG[0],AG[1],.1],['zark',ZK[0],ZK[1],-.25],['vishara',VI[0],VI[1],.2],['timpur',TP[0],TP[1],-.4],...TRANKS(10),...CRANKS(-11)],
 cut:[
  {d:4.6,cam:[[16,7,16],[13,6,13],[0,8,-40],[0,9,-44],46],wind:.8,slam:{name:'ALPHINOS',rank:'Aridaxx, 2126'}},
  LINE('hak',1,'Hawthorne. Every star you ever looked down on has come to Alphinos to meet you.',CU(HK[0],HK[1],0,4,{h:1.74}),{card:{name:'HAK CHOMPJAK V',rank:'Emperor of the Chompy Empire'}}),
  LINE('grek',1,'The Grek. The Chompy worlds. Eris. Timpur. Even the Catharsis. One answer, Imperarch, to one question.',CU(AG[0],AG[1],0,4,{h:1.86}),{card:{name:'AM-GREK',rank:'High Hierarch of the Grek'}}),
  LINE('vishara',1,'Eris has outlived a hundred empires, Imperarch. Yours is only the newest.',CU(VI[0],VI[1],0,4,{h:1.68}),{card:{name:'VISHARA ERISCONOS',rank:'Matriarch of Eris'}}),
  LINE('timpur',1,'The Republic does not kneel to crowns. Not ours, and not yours.',CU(TP[0],TP[1],0,4,{h:1.8}),{card:{name:'TIMPUR IV',rank:'First Consul of Timpur'}}),
  LINE('zark',1,'And when they have broken you, Imperarch, the Catharsis will have what is left.',CU(ZK[0],ZK[1],0,4,{h:3.1,d:4.2,fov:30}),{card:{name:'LORD ZARK',rank:'The Prime Evil'}}),
  LINE('thomas',0,'Even the Catharsis. Then I only have to come here once.',CU(TT[0],TT[1],0,-5,{h:1.68}),{card:IMP_CARD}),
  LINE('croxian',0,'Imperarch. There are more of them than we planned for.',CU(CX[0],CX[1],0,-5,{h:1.76})),
  LINE('thomas',0,'There always are, Croxian. Legions, forward!',CU(TT[0],TT[1],0,-5,{h:1.68,fov:22}),{men:1,hold:1.3})],
 /* the end of the A path: the keep is his, and he cannot stop shaking */
 after:[
  {d:4.4,hold:.3,cam:[[7,3,9],[5.5,2.6,7],[0,10,-50],[0,11,-56],40],wind:.8,slam:{name:'ALPHINOS',rank:'That night'}},
  LINE('thomas',0,'Aridaxx. The Grek, the Chompy worlds, Eris, Timpur, the Catharsis. Every one of them, on its knees.',CU(TT[0],TT[1],0,-2.4,{h:1.68})),
  LINE('croxian',0,'The keep is ours, Imperarch. Hak Chompjak is in chains. What are your orders?',CU(CX[0],CX[1],TT[0],TT[1],{h:1.76})),
  LINE('thomas',0,'Burn nothing. Hang nobody. I want them to watch us rule.',CU(TT[0],TT[1],CX[0],CX[1],{h:1.68,fov:24})),
  LINE('croxian',0,'Imperarch... you are shaking.',CU(CX[0],CX[1],TT[0],TT[1],{h:1.76,fov:24})),
  LINE('thomas',0,'It is the cold, Croxian. Only the cold.',CU(TT[0],TT[1],CX[0],CX[1],{h:1.68,fov:22,side:-.4})),
  {...LINE('thomas',0,'Every night, the same light. Violet. Standing over me in the grass. Where are you? Why have you not come back?',[[TT[0]+1.6,1.7,TT[1]-1.2],[TT[0]+1.1,1.68,TT[1]-.8],[TT[0],1.62,TT[1]],[TT[0],1.62,TT[1]],20]),flash:'#9a60ff',flashA:.25,hold:2}],
 afterScene:STILL([['thomas',TT[0],TT[1],PI,{pq:[[0,LOW]]}],['croxian',CX[0],CX[1],PI-.2],['malia',ML[0],ML[1],PI+.2],['hak',0,-2.4,0,{pq:[[0,'kneel']]}],...TRANKS(8,4).map(c=>[...c.slice(0,4),{...c[4],men:0}])])};
BATTLES.aridaxxT.cast=castOf(BATTLES.aridaxxT);
/* the recorded lines (assets/voice/aridaxxT_1 to aridaxxT_27): the cutscenes' (1 to 8 before the battle, 22 to 27 after it),
   and the battle's opening and encounter lines (9 to 21). Zark's 'The Grek knelt to me once before' is his Carax take, zark_carax_4 */
for(const[t,f,d]of[
  ['Hawthorne. Every star you ever looked down on has come to Alphinos to meet you.','aridaxxT_1',6.49],
  ['The Grek. The Chompy worlds. Eris. Timpur. Even the Catharsis. One answer, Imperarch, to one question.','aridaxxT_2',10.91],
  ['Eris has outlived a hundred empires, Imperarch. Yours is only the newest.','aridaxxT_3',5.63],
  ['The Republic does not kneel to crowns. Not ours, and not yours.','aridaxxT_4',6.10],
  ['And when they have broken you, Imperarch, the Catharsis will have what is left.','aridaxxT_5',6.18],
  ['Even the Catharsis. Then I only have to come here once.','aridaxxT_6',4.09],
  ['Imperarch. There are more of them than we planned for.','aridaxxT_7',3.77],
  ['There always are, Croxian. Legions, forward!','aridaxxT_8',4.35],
  ['Aridaxx. The Grek, the Chompy worlds, Eris, Timpur, the Catharsis. Every one of them, on its knees.','aridaxxT_22',10.33],
  ['The keep is ours, Imperarch. Hak Chompjak is in chains. What are your orders?','aridaxxT_23',6.10],
  ['Burn nothing. Hang nobody. I want them to watch us rule.','aridaxxT_24',5.55],
  ['Imperarch... you are shaking.','aridaxxT_25',2.99],
  ['It is the cold, Croxian. Only the cold.','aridaxxT_26',3.85],
  ['Every night, the same light. Violet. Standing over me in the grass. Where are you? Why have you not come back?','aridaxxT_27',9.70]])for(const c of[...BATTLES.aridaxxT.cut,...BATTLES.aridaxxT.after])if(c.say===t){c.v=f;c.d=d}
BATTLES.aridaxxT.voice=VO(
  ['Alphinos, hold! This is the last city he will ever come to.','aridaxxT_9',5.07,'hak'],
  ['The Grek stand with the Emperor. Hold the avenue.','aridaxxT_10',3.97,'grek'],
  ['Brood, to the gate. Leave the Imperarch to me.','aridaxxT_11',4.05,'zark'],
  ['Eris, the west wing. Let none of them reach the keep.','aridaxxT_12',3.63,'vishara'],
  ['Legions of the Republic, hold the east!','aridaxxT_13',3.32,'timpur'],
  ['Every legion, forward. When this is over, there will be no coalition left to break.','aridaxxT_14',6.03,'thomas'],
  ['Hawthorne. You took Karribassa from me. You will not take Alphinos.','aridaxxT_15',5.56,'hak'],
  ['Three hundred years I have ruled the Chompy worlds. You will not be the one who ends it.','aridaxxT_16',6.43,'hak'],
  ['You burned my gardens looking for a god. Did you find him, Imperarch?','aridaxxT_17',6.03,'grek'],
  ['So you are the little Imperarch. Something in violet left its mark on you. I can smell it.','aridaxxT_18',7.47,'zark'],
  ['My lord has eaten emperors, Hawthorne. You are only an Imperarch.','aridaxxT_19',6.27,'draven'],
  ['Eris remembers every empire that came for her. Yours will be a short memory.','aridaxxT_20',5.33,'vishara'],
  ['The Republic has fought tyrants before, Imperarch. We know how it ends.','aridaxxT_21',5.56,'timpur']);

/* ---------- Side B: Darius Ancin got away. Everything Thomas holds starts coming apart ---------- */
/* Chapter 7B: Janira Prime, with Thomas in command of the forecourt and Croxian beside him. A minute in, the first of Hak's
   reinforcements come over the canal and cut Croxian down in front of Thomas and of Orion, who came with Hak; Orion comes over
   to Thomas's side, a second commander for the rest of the battle (B.event, battle.js) */
BATTLES.janiraTB=(R=>{const cx=R.units.find(u=>u.name==='Croxian Mascar');return{...R,cast:[...new Set([...R.cast,'thomas','orion','chompy'])],
 units:[...R.units.flatMap(u=>u===cx?[{...cx,name:'Thomas Hawthorne',rank:'Grand Imperarch',model:'thomas',you:1,morale:8,troops:1.4,officers:['Drusilla Kade','Felix Morrow']},
    {side:'b',army:'ti',name:'Croxian Mascar',rank:'General of Terra Imperia',pos:[cx.pos[0]-.16,cx.pos[1]+.08],model:'croxian',morale:7,troops:1.1,officers:[]}]
   :u.name==='Hak Chompjak V'?[{...u,officers:u.officers.filter(n=>n!=='Orion Mascar')}]:[u]),
  {side:'r',army:'fed',name:'Orion Mascar',rank:'Commander of British Command',pos:[-.22,.66],model:'orion',morale:7,troops:.9,officers:[]},
  CHOMP({side:'r',name:'Vask Chompjak',rank:'Captain of Hak’s Reinforcements',pos:[.20,.40],model:'chompy',morale:7,troops:1.2,officers:['Rusk Chompjak'],
   late:{note:' has brought the first of Hak’s reinforcements over the canal!',big:'REINFORCEMENTS'}})],
 event:{at:70,killer:'Vask Chompjak',victim:'Croxian Mascar',defect:['Orion Mascar'],
  before:[['Vask Chompjak','The Emperor sends his regards, Imperarch. And this one is for Karribassa.'],['Croxian Mascar','Imperarch, get back!'],['Orion Mascar','Croxian! No!']],
  after:[['Orion Mascar','Croxian... Croxian, look at me. Son...'],['you','Orion. Hak’s men did this. The wanderer brought Hak to Sol.'],['Orion Mascar','Then I am with you, Tom. God help me, I am with you. Until every one of them is dead.']],
  defectNote:' has come over to your side, to avenge his son!',defectBig:'ORION MASCAR'},
 /* the recorded lines said in the battle (assets/voice/janiraTB_3 to janiraTB_14; 1, 2 and 15 to 19 are the cutscenes') */
 voice:VO(['Hold the forecourt. Nobody crosses the canal.','janiraTB_3',4.05,'thomas'],['My father is with them, Imperarch. Leave him to me.','janiraTB_4',3.16,'croxian'],
  ['Tom. Pull your legions back. Do not make me fight my own son.','janiraTB_5',5.25,'orion'],['So the Imperarch comes himself. Your general fought well, Hawthorne. Mine fought better.','janiraTB_6',6.77,'hak'],
  ['The Emperor’s blade, Imperarch. You will not see it coming twice.','janiraTB_7',5.8,'chompy'],['The Emperor sends his regards, Imperarch. And this one is for Karribassa.','janiraTB_8',5.72,'chompy'],
  ['Imperarch, get back!','janiraTB_9',2.43,'croxian'],['Father... I am sorry...','janiraTB_10',2.85,'croxian'],['Croxian! No!','janiraTB_11',2.27,'orion'],
  ['Croxian... Croxian, look at me. Son...','janiraTB_12',4.68,'orion'],['Orion. Hak’s men did this. The wanderer brought Hak to Sol.','janiraTB_13',5.25,'thomas'],
  ['Then I am with you, Tom. God help me, I am with you. Until every one of them is dead.','janiraTB_14',8.59,'orion']),
 /* Croxian's last words, in place of his usual call to fall back */
 fall:{...R.fall,'Croxian Mascar':'Father... I am sorry...'},
 gear:IMPERARCH_GEAR,clockName:'The blockade fails in',
 intro:['You let Darius Ancin go at Dover. You still do not know why, and you do not remember what put a blade through your chest a moment later. The surgeons say you should be dead. You dream of violet light.',
  'The wanderer has run to Janira Prime, where Emperor Hak Chompjak has rallied his guard at the refuge north of Karribassa, and Orion Mascar has come with them. You hold the Imperial forecourt with Croxian Mascar and Malia de Toro.',
  'Hold the canal bridges, and break Hak Chompjak before the blockade fails.'],
 victory:['Defeat Hak Chompjak V, Emperor of the Chompy Empire.'],defeat:['Thomas Hawthorne falls.','The blockade of Janira Prime fails.'],
 open:[['Hak Chompjak V','Karribassa, with me! We take back the forecourt.'],['you','Hold the forecourt. Nobody crosses the canal.'],['Croxian Mascar','My father is with them, Imperarch. Leave him to me.']],
 meet:{'Orion Mascar':'Tom. Pull your legions back. Do not make me fight my own son.','Hak Chompjak V':'So the Imperarch comes himself. Your general fought well, Hawthorne. Mine fought better.',
  'Vask Chompjak':'The Emperor’s blade, Imperarch. You will not see it coming twice.'},
 epitaph:{thomas:['The Grand Imperarch falls in the dust of the forecourt, beside the general he sent there.','Hak’s reinforcements pour over the canal bridges, and Terra Imperia loses Janira Prime.']},
 scene:[...R.scene,['thomas',0,-6.2,0]],
 cut:BEFORE_LAST(R.cut,LINE('thomas',0,'Emperor. You let the wanderer hide in your house. Now my legions are standing in it.',CU(0,-6.2,0,4,{h:1.68}),{card:IMP_CARD,v:'janiraTB_1',d:7.38}),
  LINE('orion',1,'Croxian. Stand down. Please. Not for him.',CU(-2,4.8,-1.4,-5,{h:1.74}),{card:{name:'ORION MASCAR',rank:'Commander of British Command'},v:'janiraTB_2',d:5.13})),
 /* after the battle: Croxian in the dust of the forecourt, his father on his knees beside him, and the man who sent him there */
 after:[
  {d:4.2,hold:.3,cam:[[5,2.6,6],[4,2.2,5],[-.4,.5,0],[-.4,.4,0],38],wind:.8},
  LINE('orion',0,'He joined your army against my wishes, Tom. I let him go. I thought you would keep him safe.',[[-.2,1.3,-1.1],[-.3,1.25,-.95],[-.7,1.1,.5],[-.7,1.08,.5],28],{v:'janiraTB_15',d:6.49}),
  LINE('thomas',0,'I know.',CU(1.8,1.6,-.7,.5,{h:1.66,fov:24}),{v:'janiraTB_16',d:2.2}),
  LINE('orion',0,'Hak sent the men who killed him. The wanderer brought Hak to Sol. Every one of them, Tom.',[[-.2,1.3,-1.1],[-.3,1.25,-.95],[-.7,1.1,.5],[-.7,1.08,.5],24],{v:'janiraTB_17',d:7.22}),
  LINE('thomas',0,'Every one of them. You have my word.',CU(1.8,1.6,-.7,.5,{h:1.66,fov:22,side:-.4}),{v:'janiraTB_18',d:3.93}),
  LINE('orion',0,'And you sent him here. Do not think I have forgotten that.',[[1.2,1.4,2.6],[1,1.3,2.3],[-.7,.9,.4],[-.7,.85,.4],30],{hold:1.8,v:'janiraTB_19',d:4.35})],
 afterScene:STILL([['croxian',0,0,PI/2,{lie:1}],['orion',-.7,.5,PI*.85,{grieve:[[0,.6,.1],[30,.9,.4]]}],['thomas',1.8,1.6,ang(-2.4,-1.4),{pq:[[0,LOW]]}]])}})(BATTLES.janiraC);

/* Chapter 8B: The Imperarch is Dead, Orion's Chapter 7B from the bunker. Orion has left Thomas and brought the last of British
   Command to Mercury to kill them all (red); the wanderer's alliance is the third army (yellow). Beat Orion, the wanderer, Darius
   Ancin and Hak Chompjak, and the stranger in violet armour steps out of the heat haze inside Thomas's camp */
BATTLES.mercuryTB=(R=>({...R,
 blue:'Terra Imperia',red:'Orion Mascar',yellow:'The Wanderer',lists:['Terra Imperia','Orion Mascar','The Wanderer'],key:['Terra Imperia','Orion Mascar','The Wanderer'],
 units:[...R.units.filter(u=>u.side==='r').map(u=>({...u,side:'b',you:u.name==='Thomas Hawthorne'?1:0,star:0})),
  ...R.units.filter(u=>u.side==='b').map(u=>({...u,side:'r',you:0,star:u.lead?1:0})),
  ...R.units.filter(u=>u.side==='y')],
 beacons:R.beacons.map(([x,z,b])=>[x,z,b===2?2:b?0:1]),
 approach:null,bosses:['Orion Mascar','The Wanderer','Darius Ancin','Hak Chompjak V'],bossLast:'The Traveller',bossWith:null,
 /* the player is the one who loses his nerve this time: he knows that armour from Dover */
 panic:{who:'Thomas Hawthorne',gap:4.5,reveal:{at:0,name:'Archamus'},lines:['No. No, no, no. That armour. I have seen that armour. At Dover, standing over me in the grass.',
  'They told me I dreamed it. Four months they told me there was nobody there!',
  'You put your blade through me and walked away. Why did you walk away?',
  'Seal the camp! Get my shuttle ready! He has not come for Orion. He has come for me!',
  'Nobody else can stop him. Stand your ground. Whatever it costs, stand your ground!']},
 bossWin:'Archamus staggers back into the heat haze and is gone. Orion and the wanderer’s alliance are broken, and Mercury is still Terra Imperia’s. But your hands are shaking, and they will not stop.',
 victory:['Defeat Orion Mascar, the wanderer, Darius Ancin and Hak Chompjak V.','Then defeat whatever comes out of the heat haze.','The other two armies fight each other as well as you.'],
 defeat:['Thomas Hawthorne falls.','The bunker in the Caloris Basin is overrun.'],clockName:'The bunker is overrun in',
 intro:['Orion stood beside you at Karribassa for one day. Then he buried Croxian, took the last veterans of British Command, and left. He blames all of you: Hak, whose men killed his son; the wanderer, who brought Hak to Sol; and you, who sent Croxian to Karribassa.',
  'Now the wanderer has gathered every enemy Terra Imperia ever made on Mercury: Hak Chompjak, Vishara Erisconos, Josiah Williams II, and Darius Ancin, whom you let go at Dover. Orion has come for all of you. You command from a bunker in the Caloris Basin.',
  'Bring down Orion, the wanderer, Darius Ancin and Hak Chompjak before the bunker is overrun. And keep watching the heat haze.'],
 gear:IMPERARCH_GEAR,
 open:[['you','Orion! Stand down, or I will put you down with them.'],['Orion Mascar','Hak. Wanderer. Tom. All of you, on one field. Good.'],['The Wanderer','Stay clear of Orion. Hawthorne is the one we want.']],
 meet:{'Orion Mascar':'You stood there, Tom. You stood there in the forecourt and watched them cut him down.','The Wanderer':'Hawthorne. Look around you. Even Orion has left you.',
  'Darius Ancin':'You let me go at Dover, Thomas. I never understood why. I am not going to return the favour.','Hak Chompjak V':'Your general died in my forecourt, Imperarch. My men were proud of it. I was not.',
  'The Traveller':['Hello again, Thomas. You healed well.',
   'Four commanders, and you broke every one of them. I came all this way to stand beside the wanderer, and you have left me no one to stand beside.',
   'At Dover I left you in the grass so that one day we could have this conversation. Shall we?']},
 epitaph:{thomas:['The Grand Imperarch falls on Mercury, with Orion Mascar standing over him.','The alliance overruns the bunker, and Terra Imperia’s war ends in the Caloris Basin.']},
 cut:[
  {d:4.6,cam:[[-6,5.5,-17],[-5,5,-15],[0,1.4,4],[0,1.6,5],44],wind:.8},
  {by:'thomas',foe:0,v:'orion_7b_11',d:7.31,say:'Orion. Come home. There is a place for you at my side. There always was.',cam:CU(0,-5,-3.2,.2,{h:1.68}),card:IMP_CARD},
  {by:'orion',foe:1,v:'orion_7b_12',d:11.07,say:'You sent him to the ice, Tom. You sent him to Karribassa. I am not here for your side. I am here for all of you.',cam:CU(-3.2,.2,0,-5,{h:1.74,fov:26}),card:{name:'ORION MASCAR',rank:'Avenger of Croxian Mascar'}},
  {by:'josiah2',foe:2,v:'orion_7b_3',d:6.85,say:'Terra Imperia took my father. Whatever stands in front of Hawthorne, I am going through it.',cam:CU(4.9,4.6,0,-5,{h:1.7})},
  LINE('thomas',0,'Then come and take it, all of you. Praetorians, hold the basin!',CU(0,-5,0,4,{h:1.68,fov:24}),{men:1,hold:1.3,v:'mercuryTB_1',d:4.66})],
 after:null,afterScene:null}))(BATTLES.mercuryOB);
/* 8B's own recordings (assets/voice/mercuryTB_1 to mercuryTB_13), on top of the ones it keeps from Orion's Chapter 7B:
   1 is the cutscene's last line, 2 Orion's opening, 3 to 8 the encounter lines, 9 to 13 Thomas's panic at the sight of the armour */
BATTLES.mercuryTB.voice={...BATTLES.mercuryTB.voice,...VO(
  ['Hak. Wanderer. Tom. All of you, on one field. Good.','mercuryTB_2',6.77,'orion'],
  ['You stood there, Tom. You stood there in the forecourt and watched them cut him down.','mercuryTB_3',5.15,'orion'],
  ['Hawthorne. Look around you. Even Orion has left you.','mercuryTB_4',4.60,'wanderer'],
  ['You let me go at Dover, Thomas. I never understood why. I am not going to return the favour.','mercuryTB_5',6.19,'darius'],
  ['Your general died in my forecourt, Imperarch. My men were proud of it. I was not.','mercuryTB_6',6.43,'hak'],
  ['Hello again, Thomas. You healed well.','mercuryTB_7',3.40,'traveller'],
  ['At Dover I left you in the grass so that one day we could have this conversation. Shall we?','mercuryTB_8',6.84,'traveller'],
  ['No. No, no, no. That armour. I have seen that armour. At Dover, standing over me in the grass.','mercuryTB_9',7.08,'thomas'],
  ['They told me I dreamed it. Four months they told me there was nobody there!','mercuryTB_10',4.83,'thomas'],
  ['You put your blade through me and walked away. Why did you walk away?','mercuryTB_11',4.36,'thomas'],
  ['Seal the camp! Get my shuttle ready! He has not come for Orion. He has come for me!','mercuryTB_12',5.56,'thomas'],
  ['Nobody else can stop him. Stand your ground. Whatever it costs, stand your ground!','mercuryTB_13',5.64,'thomas'])};

/* Chapter 9B: Hopelessness at Archiostal. Croxian's Chapter 6, and nobody left to fight it but Thomas: no legions, no officers,
   every beacon in the station the Grek's. Am-Grek, then Archamus */
BATTLES.archiostalTB=(R=>({...R,name:'HOPELESSNESS AT ARCHIOSTAL',title:'Hopelessness at Archiostal',cast:['thomas','grek','grekf','traveller','apolinothanatus','trooper'],
 blue:'Thomas Hawthorne',lists:['Thomas Hawthorne','The Grek Empire'],key:['Thomas Hawthorne','Grek'],
 units:[{side:'b',army:'ti',name:'Thomas Hawthorne',rank:'Grand Imperarch',pos:[0,.66],lead:1,you:1,alone:1,model:'thomas',morale:8,troops:1,officers:[]},...R.units.filter(u=>u.side==='r')],
 beacons:R.beacons.map(([x,z])=>[x,z,0]),gear:IMPERARCH_GEAR,
 victory:['Defeat Am-Grek, High Hierarch of the Grek, alone.','Then defeat Archamus.'],defeat:['Thomas Hawthorne falls.','The Grek fleet reaches Archiostal.'],
 bossWin:'Archamus falls beneath his own Spire, and the gardens of Archiostal go quiet. You are still standing. There is nobody there to see it.',
 intro:['After Mercury, nobody would follow you. Orion is gone. Croxian is buried in Karribassa. The Praetorians who saw you shaking in the Caloris Basin have deserted you, one dropship at a time.',
  'The thing in violet armour has a name now: Archamus, the god of the Grek. He walked into your camp and walked out again. His house is Archiostal, the Grek’s garden station over Malana, and you have followed him there with nothing but your sidearm.',
  'Land at Dock Seven, cross the gardens alone, and break Am-Grek before the Grek fleet arrives. Then Archamus will come down from his light, and it will be just the two of you.'],
 open:[['Am-Grek','Wardens of Archiostal! Hold the river!'],['you','Come on, then. All of you.']],
 meet:{'Archamus':['Hierarch, fall back to Carax. You have held my gardens long enough. I will finish this.',
  'Thomas. On Mercury I came to you. Now you have come to me. Here, there is nowhere to run.',
  'Alone, Imperarch? Where is your army? Where are your Mascars? You were never anything without them.'],
  'Am-Grek':'One man. Terra Imperia has sent one man to Archiostal. Or did nobody send you at all?'},
 /* the new recordings (assets/voice/archiostalTB_1 to archiostalTB_7: 1 to 3 are the cutscene's), with the ones kept from Croxian's Chapter 6.
    Archamus's second line is changed for this path, where he came to Thomas on Mercury and Thomas did not run (archiostalTB_7 for archiostal_18) */
 voice:{...R.voice,...VO(['Come on, then. All of you.','archiostalTB_4',2.04,'thomas'],
  ['One man. Terra Imperia has sent one man to Archiostal. Or did nobody send you at all?','archiostalTB_5',8.28,'grek'],
  ['Alone, Imperarch? Where is your army? Where are your Mascars? You were never anything without them.','archiostalTB_6',8.20,'traveller'],
  ['Thomas. On Mercury I came to you. Now you have come to me. Here, there is nowhere to run.','archiostalTB_7',9.72,'traveller'])},
 epitaph:{thomas:['Thomas Hawthorne falls alone in the gardens of Archiostal.','Nobody comes for his body. The Grek fleet comes out of the dark over Malana, and Terra Imperia ends where its Imperarch did.']},
 scene:[['thomas',0,4,PI],['grek',0,-5,0],...GREKS(-10)],
 cut:[
  {d:4.6,cam:WIDE(),wind:.3},
  LINE('thomas',0,'No army. No Praetorians. No Mascars. Just me.',CU(0,4,0,-5,{h:1.68}),{card:IMP_CARD,v:'archiostalTB_1',d:6.65}),
  {by:'grek',foe:1,v:'archiostal_2',d:11.19,say:'You bring your war to a holy station, Imperarch. My ancestor held Archiostal against the Prime Evil himself. His blood does not yield.',cam:CU(0,-5,0,4,{h:1.86}),card:{name:'AM-GREK',rank:'High Hierarch of the Grek'}},
  LINE('grek',1,'You came alone. Did they all leave you, Thomas? Or did you finally leave them?',CU(0,-5,0,4,{h:1.86,d:2.2,fov:24}),{v:'archiostalTB_2',d:7.69}),
  LINE('thomas',0,'He put a blade through me at Dover. He walked into my camp on Mercury. I am done waiting for him to come back.',CU(0,4,0,-5,{h:1.68,d:2,fov:24,side:-.4}),{zoom:[26,21],v:'archiostalTB_3',d:7.93}),
  {by:'grek',foe:1,v:'archiostal_14',d:5,say:'Wardens of Archiostal! Close the gate!',cam:CU(0,-5,0,4,{h:1.86,fov:30}),men:1,hold:1.3}]}))(BATTLES.archiostal);

/* Chapter 10B: The Siege of Carax. Every enemy Thomas ever made, together and all of them red: the Grek Empire, the Chompy Empire
   with Eris and Timpur, the Catharsis, the wanderer's alliance, and Orion Mascar with the last of British Command. Thomas has the
   Praetorians who did not desert. Beat Am-Grek, Hak, Lord Zark, the wanderer and Orion */
const CT=[0,4],CZ=[-2.2,-5.6],CO=[0,-5],CH=[2.2,-5.6],CG=[-4.2,-6.2],CW=[4.2,-6.2];
const CAX_END=(()=>{const TT=[0,2.6],OR=[0,0];
 const KNEEL_HANDS={...PQ.kneel,spine:[.05,0,0],neck:[0,0,0],head:[-.1,0,0],shoulderL:HANDS_UP.shoulderL,elbowL:HANDS_UP.elbowL,shoulderR:HANDS_UP.shoulderR,elbowR:HANDS_UP.elbowR};
 const oF=(d=1.9,fov=26)=>CU(OR[0],OR[1],TT[0],TT[1],{h:1.08,d,fov}),tF=(fov=26,side=.45)=>CU(TT[0],TT[1],OR[0],OR[1],{h:1.66,fov,side});
 const cut=[{id:'w',d:4.4,hold:.3,cam:[[4.2,2.2,4.6],[3.4,1.9,3.8],[0,.9,.6],[0,.85,.5],36],wind:.6,slam:{name:'CARAX',rank:'The spaceport, at the end'}},
  {id:'a',...LINE('orion',0,'Go on, Tom. Finish it. I would have.',oF(),{v:'caraxTB_13',d:4.82})},
  {id:'b',...LINE('thomas',0,'Put your hands up, Orion.',tF(),{v:'caraxTB_14',d:3.70})},
  {id:'c',...LINE('orion',0,'...What?',oF(1.7,24),{v:'caraxTB_15',d:2.60})},
  {id:'d',...LINE('thomas',0,'Put your hands up. You taught me never to shoot a man with his hands up. In the shelters under London, on the beach at Dover. I never forgot. Not once.',tF(24,-.4),{v:'caraxTB_16',d:10.91})},
  {id:'up',...LINE('orion',0,'Tom...',[[1.6,1.3,1.4],[1.4,1.25,1.25],[0,1.1,0],[0,1.2,0],32]),v:'caraxTB_17',d:3.60},
  {id:'lower',...LINE('thomas',0,'Go home, Orion. Find somewhere with a garden. It is over. It is actually over.',tF(24),{v:'caraxTB_18',d:8.66})},
  {id:'e',...LINE('orion',0,'You said that at Harbin.',oF(1.6,22),{v:'caraxTB_19',d:2.60})},
  {id:'f',...LINE('thomas',0,'I know. This time, I mean it.',tF(20,-.4),{v:'caraxTB_20',d:4.27}),hold:2.4}];
 const T={};{let a=0;for(const c of cut){T[c.id]=a;a+=c.d+(c.hold||.55)}}
 const sc=[['thomas',TT[0],TT[1],PI,{pq:[[0,AIM],[T.lower+.4,AIM],[T.lower+1.8,LOW]]}],['orion',OR[0],OR[1],0,{outfit:'ti',pq:[[0,'kneel'],[T.up+.3,'kneel'],[T.up+1.6,KNEEL_HANDS]]}]];
 sc.fx=()=>({fx:[],bolts:[]});sc.local=1;return{cut,scene:sc}})();
BATTLES.caraxTB={name:'THE SIEGE OF CARAX',title:'The Siege of Carax',when:'THE BASTION OF CARAX, ORBITING SAGITTARIUS A*, 2126 A.D.',set:'carax',clock:"30'00\"00",clockName:'The alliance takes the spaceport in',place:'Carax',
 blue:'Terra Imperia',red:'The Alliance',lists:['Terra Imperia','The Alliance'],key:['Terra Imperia','The Alliance'],
 units:[
  {side:'b',army:'ti',name:'Thomas Hawthorne',rank:'Grand Imperarch',pos:[0,.62],lead:1,you:1,model:'thomas',morale:9,troops:1.4,officers:['Drusilla Kade','Felix Morrow']},
  {side:'b',army:'ti',name:'Silas Brennan',rank:'Praetorian',pos:[-.22,.54],model:'trooper',morale:5,troops:.9,officers:[]},
  {side:'b',army:'ti',name:'Octavia Rook',rank:'Optio',pos:[.22,.54],model:'trooper',morale:4,troops:.8,officers:[]},
  /* the Grek Empire: Am-Grek holds the Bastion, and Archamus stands with him */
  GREK({name:'Am-Grek',rank:'High Hierarch of the Grek',pos:[0,-.62],lead:1,star:1,morale:9,troops:1.6,officers:['Ulmavek','Ossithar']}),
  GREK({name:'Archamus',rank:'The Prime Good',pos:[-.20,-.72],model:'traveller',star:1,morale:9,troops:1.2}),
  GREK({name:'Taravesh',rank:'Warden of the Temple',pos:[-.40,-.30],model:'grek',morale:5,troops:.9}),
  /* the Chompy Empire, with Eris and Timpur */
  ICH({name:'Hak Chompjak V',rank:'Emperor of the Chompy Empire',pos:[.30,-.48],star:1,model:'hak',morale:9,troops:1.4,officers:['Kiv Chompjak','Zhar Chompjak','Ulma Chompjak']}),
  HAKV({side:'r',pos:[.50,-.28],morale:8,troops:1.1,officers:['Corvane Ithe']}),
  HAKTI({side:'r',pos:[.64,-.46],morale:8,troops:1.1,officers:['Legate Isharo']}),
  /* the Catharsis, down from their shard-ships in the east */
  {...CATH({name:'Lord Zark',rank:'The Prime Evil',pos:[.70,.04],star:1,model:'zark',morale:9,troops:2,officers:['Draven','Tyrotaronus','Brood of Xonexi']}),side:'r',army:'cath'},
  {...CATH({name:'Brood of the Hollow',rank:'Catharsis Spawn',pos:[.44,.18],morale:5,troops:1.2}),side:'r',army:'cath'},
  /* the wanderer's alliance */
  {side:'r',army:'fed',name:'The Wanderer',rank:'Exploration Division',pos:[-.30,-.30],model:'wanderer',star:1,morale:8,troops:1,officers:['Nico Brown']},
  /* and the ones who left Thomas for the wanderer: Malia, James Brown, Khazglar, Charon and her sister Kizna, each with a force of their own under the wanderer */
  {side:'r',army:'fed',name:'Malia de Toro',rank:'Former General of Terra Imperia',sub:'The Wanderer',pos:[-.50,-.20],model:'malia',morale:7,troops:1,officers:[]},
  {side:'r',army:'fed',name:'James Brown',rank:'Pontifex Maximus',sub:'The Wanderer',pos:[-.16,-.22],model:'james',morale:7,troops:1,officers:[]},
  {side:'r',army:'fed',name:'Khazglar',rank:'Craftsman of Olympus Mons',sub:'The Wanderer',pos:[-.34,-.16],model:'khazglar',morale:7,troops:1,officers:[]},
  {side:'r',army:'fed',name:'Charon',rank:'Keeper of Charon Station',sub:'The Wanderer',pos:[-.22,-.44],model:'charon',morale:7,troops:1,officers:[]},
  {side:'r',army:'fed',name:'Kizna',rank:'Loyal Guardian',sub:'The Wanderer',pos:[-.12,-.38],model:'kizna',morale:7,troops:.9,officers:[]},
  {side:'r',army:'fed',name:'Darius Ancin',rank:'President of the Federation',pos:[-.56,-.40],model:'darius',morale:8,troops:1.1,officers:['Josiah Williams II']},
  /* and Orion, with what is left of British Command */
  {side:'r',army:'bc',name:'Orion Mascar',rank:'Avenger of Croxian Mascar',pos:[-.62,.10],star:1,model:'orion',outfit:'ti',morale:9,troops:1.4,officers:['Ellis Ward','Corin Hale']},
  {side:'r',army:'bc',name:'Rhys Calloway',rank:'Veteran of British Command',pos:[-.50,.28],model:'trooper',morale:5,troops:1,officers:[]}],
 beacons:[[-.30,.80,1],[.30,.80,1],[-.40,-.48,0],[.36,-.50,0],[0,-.80,0],[.62,.20,0],[.70,-.26,0],[-.70,.30,0]],
 bosses:['Am-Grek','Hak Chompjak V','Lord Zark','The Wanderer','Orion Mascar'],
 bossWin:'One by one they have fallen before the spaceport of Carax: Am-Grek, Hak Chompjak, Lord Zark, the wanderer, and Orion Mascar. You are the last one standing.',
 victory:['Defeat Am-Grek, High Hierarch of the Grek.','Defeat Hak Chompjak V and Lord Zark.','Defeat the wanderer and Orion Mascar.'],
 defeat:['Thomas Hawthorne falls.','The alliance takes the spaceport.'],
 intro:['Archamus fell beneath his Spire, and nobody saw it but you. You went home to Sol and found that it had stopped waiting for you to come back.',
  'Everyone you ever made an enemy of has gathered at Carax, the Grek capital circling Sagittarius A*: the Grek Empire, the Chompy Empire with Eris and Timpur, Lord Zark and the Catharsis, the wanderer’s alliance, and Orion Mascar with the last of British Command. You have the few hundred Praetorians who did not desert.',
  'Hold the spaceport, and bring down Am-Grek, Hak Chompjak, Lord Zark, the wanderer and Orion Mascar. Nobody is coming to help.'],
 gear:IMPERARCH_GEAR,
 open:[['Lord Zark','Hawthorne. The one who crawled out of the grass at Dover. Come closer.'],['Orion Mascar','This ends at Carax, Tom. I promised Croxian.'],['you','Praetorians, with me. One last time.']],
 meet:{'Orion Mascar':['Look at you, Tom. Nobody left. Not one of them stayed.','I taught you everything you know. Here is the last thing.'],
  'Lord Zark':'So you are the boy Archamus left in the grass. He should have finished you. I will.',
  'Am-Grek':'You came back to the Grek, Imperarch. This time the whole sky came with us.',
  'Hak Chompjak V':'Three hundred years, and you are the loudest thing I have ever heard. Let us have some quiet.',
  'The Wanderer':'Hawthorne. It does not have to end like this. It never did.'},
 epitaph:{thomas:['The Grand Imperarch falls at the spaceport of Carax, with every star he ever looked down on standing over him.','The alliance takes Carax, and Terra Imperia ends a very long way from home.']},
 cardCam:{e:[[40,26,70],[32,21,58]],l:[0,16,-54]},
 scene:Object.assign([['thomas',CT[0],CT[1],PI],['zark',CZ[0],CZ[1],.1],['orion',CO[0],CO[1],0,{outfit:'ti'}],['hak',CH[0],CH[1],-.1],['grek',CG[0],CG[1],.2],['wanderer',CW[0],CW[1],-.2],...TRANKS(9,3),...GREKS(-11)],{local:1}),
 cut:[
  {d:4.6,cam:[[-10,6,14],[-8,5,11],[0,4,-10],[0,4.5,-12],46],wind:.6,slam:{name:'CARAX',rank:'The Grek capital, under Sagittarius A*'}},
  LINE('thomas',0,'The Grek. The Chompy Empire. The Catharsis. The wanderer. And Orion. Every enemy I ever made, at one gate.',CU(CT[0],CT[1],0,-5,{h:1.68}),{card:IMP_CARD,v:'caraxTB_1',d:10.57}),
  LINE('zark',1,'Hawthorne. The one who crawled out of the grass at Dover. Archamus told me all about you.',CU(CZ[0],CZ[1],0,4,{h:2.4,d:3.4,fov:30}),{card:{name:'LORD ZARK',rank:'The Prime Evil'},v:'caraxTB_2',d:7.38}),
  LINE('orion',1,'This ends at Carax, Tom. I promised Croxian.',CU(CO[0],CO[1],0,4,{h:1.74}),{card:{name:'ORION MASCAR',rank:'Avenger of Croxian Mascar'},v:'caraxTB_3',d:4.90}),
  LINE('thomas',0,'Then let it end. Praetorians, with me. One last time.',CU(CT[0],CT[1],0,-5,{h:1.68,fov:22}),{men:1,hold:1.3,v:'caraxTB_4',d:5.05})],
 /* the end of the B path: Orion beaten, and the rule Thomas learned at sixteen */
 after:CAX_END.cut,afterScene:CAX_END.scene,
 /* the recorded lines (assets/voice/caraxTB_1 to caraxTB_20): 1 to 4 are the opening cutscene's and 13 to 20 the ending's (in CAX_END);
    Orion's opening line is the same take as his cutscene line, caraxTB_3 */
 voice:VO(
  ['This ends at Carax, Tom. I promised Croxian.','caraxTB_3',4.60,'orion'],
  ['Hawthorne. The one who crawled out of the grass at Dover. Come closer.','caraxTB_5',4.99,'zark'],
  ['Praetorians, with me. One last time.','caraxTB_6',3.08,'thomas'],
  ['Look at you, Tom. Nobody left. Not one of them stayed.','caraxTB_7',4.83,'orion'],
  ['I taught you everything you know. Here is the last thing.','caraxTB_8',5.07,'orion'],
  ['So you are the boy Archamus left in the grass. He should have finished you. I will.','caraxTB_9',6.61,'zark'],
  ['You came back to the Grek, Imperarch. This time the whole sky came with us.','caraxTB_10',6.92,'grek'],
  ['Three hundred years, and you are the loudest thing I have ever heard. Let us have some quiet.','caraxTB_11',6.53,'hak'],
  ['Hawthorne. It does not have to end like this. It never did.','caraxTB_12',4.99,'wanderer'])};
BATTLES.caraxTB.cast=castOf(BATTLES.caraxTB);
for(const k of['marsT','janiraT','archiostalT','janiraTB','mercuryTB','archiostalTB'])BATTLES[k].cast=[...new Set([...castOf(BATTLES[k]),...battleModels(BATTLES[k].units)])];

/* ---- the campaign: ten chapters, forking after the sixth on Darius Ancin's fate ---- */
PATHS.thomas={id:'thomas',root:['london90T','doverT','kaliningradT','harbinT','londonT','exileT'],
 fork:{A:['marsT','janiraT','archiostalT','aridaxxT'],B:['janiraTB','mercuryTB','archiostalTB','caraxTB']},gate:'exileT'};
{const C=campaignOf('thomas');delete C.soon;delete C.more;Object.defineProperty(C,'battles',{get(){return pPath('thomas')},configurable:true,enumerable:true})}
Object.assign(MUSIC_SHARE,{doverT:'dover',london90T:'london90',kaliningradT:'kaliningrad',harbinT:'kaliningrad',londonT:'london',exileT:'dover',
 marsT:'mars',janiraT:'janira',archiostalT:'archiostal',aridaxxT:'hakA',janiraTB:'janira',mercuryTB:'mercury',archiostalTB:'archiostal',caraxTB:'carax'});
/* Free mode: the chapters that are another campaign's battle played from the same side, or turned round, are already there */
for(const k of['london90T','kaliningradT','londonT','exileT'])FREE_HAVE.add(k);
FREE_TAG.thomas='THOMAS';
}
