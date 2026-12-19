'use strict';
/* ---------- THOMAS HAWTHORNE'S CAMPAIGN. Built one chapter at a time; the campaign stays open (more) until the last one is in.
     1  The Beach at Dover    Dover, December 2090   Thomas, sixteen, Orion's apprentice: the half of the Battle of Dover the game never showed.
                                                     Orion has gone up to the castle alone (Orion's Chapter 2); Thomas takes the beach and
                                                     brings down the Tidebreaker, so the American convoy can land (his Codex: HE BLED FOR COMMAND).
   Everything here sits in one block, so none of its names can clash with the other campaigns' files. Lines nobody has recorded yet
   stay on screen long enough to read (LINE) ---------- */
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

/* ---- Chapter 1: The Beach at Dover ---- */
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
 open:[['The Tidebreaker','The harbour belongs to the Pact. So does the sea.'],['you','Keep moving, and keep your heads down. And nobody shoots a man with his hands up.']],
 meet:{'The Tidebreaker':['A boy. British Command has run out of soldiers.','Go home, child. The tide is coming in.']},
 fall:{'The Tidebreaker':'The tide... turns...'},
 epitaph:{thomasY:['Thomas Hawthorne falls on the shingle at Dover. He was sixteen.','The Tidebreaker holds the harbour, and twelve miles out the American convoy turns for home.']},
 cardCam:{e:[[30,14,40],[24,11,32]],l:[0,6,-60]},
 scene:[['thomasY',TH[0],TH[1],Math.PI],['tidebreaker',TB[0],TB[1],0],...PRANKS(-14),...BRANKS(7)],
 cut:[
  {d:4.4,cam:[[46,7,10],[40,6.5,6],[-60,9,-22],[-64,9,-30],46],wind:1.6,shake:.06,slam:{name:'DOVER',rank:'The beach below the white cliffs'}},
  LINE('radio',0,'Command to assault force. The American convoy is twelve miles out. While the Tidebreaker holds the harbour, it cannot come in.',CU(TH[0],TH[1],0,-6,{h:1.68,d:3.4,fov:30})),
  LINE('thomasY',0,'Command, where is Commander Mascar?',CU(TH[0],TH[1],0,-6,{h:1.68}),THOMAS_CARD),
  LINE('radio',0,'Gone up to the castle alone, to silence the spotters. The beach is yours, Hawthorne.',WIDE(12,3.4,36)),
  LINE('thomasY',0,'Mine? I am his apprentice. I am sixteen.',CU(TH[0],TH[1],0,-6,{h:1.68,fov:22,side:-.4})),
  LINE('radio',0,'Today you are what we have. Command out.',CU(TH[0],TH[1],0,-6,{h:1.68,d:3.0,fov:26})),
  {...LINE('tidebreaker',1,'British Command sends children to the shingle now. The tide will take them all.',CU(TB[0],TB[1],0,6,{h:4.1,d:5.2,fov:32})),...TIDE_CARD,shake:.06},
  LINE('thomasY',0,'Assault force, on me! Heads down, up the shingle. That is what the Commander would say.',CU(TH[0],TH[1],0,-6,{h:1.68,fov:30}),{men:1,hold:1.3})],
 /* after the battle: the harbour is open, and the radio at the castle has gone quiet. The last call is the one Orion's Chapter 2 ends on (dover_32) */
 after:[
  {d:3.6,hold:.2,cam:[[40,6,8],[34,5.5,4],[-60,9,-20],[-64,9,-28],44],wind:1.2},
  LINE('radio',0,'Command to Hawthorne. The harbour is open. The Americans are coming in.',CU(0,1.5,0,-4,{h:1.68,d:3.2,fov:30})),
  LINE('thomasY',0,'Tell them to come in fast. Command, is there any word from Commander Mascar?',CU(0,1.5,0,-4,{h:1.68})),
  LINE('radio',0,'Nothing since he reached the castle.',WIDE(10,3,38)),
  {by:'thomasY',foe:0,v:'dover_32',d:4.75,say:'Commander? Commander, respond! ...Orion! ORION!',cam:CU(0,1.5,0,-4,{h:1.68,fov:24,side:-.4})},
  LINE('thomasY',0,'Hold on, Commander. I am coming up.',[[2.4,1.8,5.6],[1.4,2.2,6.8],[0,1.6,1.5],[-60,11,-20],34],{hold:1.6})],
 afterScene:[['thomasY',0,1.5,Math.PI],...BRANKS(5)]};

/* ---- the campaign: Chapter 1 is in; more to come, so finishing it does not finish the campaign ---- */
Object.assign(campaignOf('thomas'),{battles:['doverT'],soon:undefined,more:1});
Object.assign(MUSIC_SHARE,{doverT:'dover'});
}
