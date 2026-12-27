'use strict';
/* CAMPAIGN: officer select, then for each battle a title card, a cutscene and the briefing (map, equipment, conditions,
   unit info, introduction). Battle data is kept apart from the screens so later stages only need a new BATTLES entry.
   The Ross Sea follows NOSTRAVECTOR Chapter I, "The betrayal at the pier"; the Federation garrison and its officers'
   names are new to this game, and Terra Imperia's junior officers use that game's own name list.
   In every battle side 'b' is the player's (drawn blue) and 'r' the enemy's; army says whose uniform a unit wears. */
const BATTLES={
 ross:{name:'THE BATTLE OF THE ROSS SEA',when:'THE ROSS SEA, ANTARCTICA, 21 MAY 2125 A.D.',clock:"45'00\"00",clockName:'The ferry sails in',
  blue:'Terra Imperia',red:'Human Federation of Sol',lists:['Terra Imperia','The Federation'],key:['Terra Imperia','Federation'],
  units:[
   {side:'b',name:'Croxian Mascar',rank:'General of Terra Imperia',pos:[.30,-.33],lead:1,you:1,model:'croxian',morale:5,troops:1,officers:['Drusilla Kade','Felix Morrow','Lucan Ashby','Petra Sinclair']},
   {side:'b',name:'Silas Brennan',rank:'Praetorian',pos:[.05,-.25],model:'trooper',morale:4,troops:.9,officers:['Owen Harrow']},
   {side:'b',name:'Marcus Vale',rank:'Centurion',pos:[.56,-.26],model:'trooper',morale:4,troops:.85,officers:['Tamsin Harrow']},
   {side:'b',name:'Octavia Rook',rank:'Optio',pos:[.42,-.06],model:'trooper',morale:4,troops:.7,officers:[]},
   {side:'b',name:'Cassia Wren',rank:'Decurion',pos:[-.30,-.10],model:'trooper',morale:3,troops:.8,officers:['Jasper Quill']},
   {side:'b',name:'Bram Holloway',rank:'Sergeant',pos:[-.62,-.22],model:'trooper',morale:3,troops:.75,officers:[]},
   {side:'r',name:'Rowan Pike',rank:'Garrison Captain',pos:[-.02,.66],lead:1,model:'trooper',morale:4,troops:1,officers:['Nell Avery','Joss Carver']},
   {side:'r',name:'The Wanderer',rank:'Exploration Division',pos:[.13,.52],model:'wanderer',morale:5,troops:.3,officers:[]},
   {side:'r',name:'Mira Solberg',rank:'Lieutenant',pos:[-.34,.36],model:'trooper',morale:3,troops:.9,officers:['Piet Lund']},
   {side:'r',name:'Tomas Vega',rank:'Sergeant',pos:[.43,.33],model:'trooper',morale:3,troops:.85,officers:['Ana Reis']},
   {side:'r',name:'Ingrid Holm',rank:'Sergeant',pos:[-.68,.22],model:'trooper',morale:3,troops:.7,officers:[]},
   {side:'r',name:'Abel Frost',rank:'Engineer',pos:[.74,.50],model:'trooper',morale:2,troops:.6,officers:[]}],
  beacons:[[.18,-.42,1],[.46,-.40,1],[-.74,-.30,1],[-.10,.90,0],[.22,.92,0],[-.84,.40,0],[.88,.66,0]],
  victory:['Defeat Captain Rowan Pike.'],
  defeat:['Croxian Mascar falls.','The wanderer reaches the ferry.','The ferry sails without you.'],
  intro:['James Brown was paid to bring Terra Imperia a wanderer off the ice. He tried to rob them instead, and the wanderer put him in the sea. Now Croxian Mascar stands between that wanderer and the last ferry north.',
   'The Federation keeps a small garrison on the Ross Sea. Captain Rowan Pike does not know whose orders Croxian carries, but he will not hand a survivor over to him.',
   'Hold the pier, force the two ice bridges, and break Pike before the ferry sails.'],
  gear:{weapon:'Four-bladed scythe',about:'Long reach and a wide sweep. One swing clears everything in front of you.',stats:[['Attack',.78],['Reach',.92],['Speed',.55],['Defence',.62]]},
  cut:[
   {d:4.2,cam:[[10.5,3.4,15],[8.4,2.7,11.5],[.5,.9,-5],[.3,1.0,-5],34],wind:1.5},
   {v:1,d:4.05,say:'Well. That is one way to settle a debt.',cam:[[5.6,-.95,6.2],[5.2,-.85,5.4],[1.6,-.15,0],[1.5,.0,0],38]},
   {v:2,d:8.36,say:'James Brown owed my people a great deal. He was meant to hand you over to us, not rob you and run for Africa.',cam:[[-1.55,1.72,8.4],[-1.15,1.66,7.4],[.25,1.28,-4],[.15,1.30,-4],27],look:.05},
   {v:3,d:6.2,say:'You have saved me the trouble of dealing with him. That does not mean I am grateful.',cam:[[3.2,1.15,-2.2],[2.4,1.35,-2.5],[-.15,1.35,-4],[-.15,1.42,-4],30],look:.15},
   {v:4,d:8.28,say:'My name is Croxian Mascar. Remember it, wanderer. It is the last name you are going to learn.',cam:[[.85,1.12,-1.75],[.50,1.45,-2.35],[.10,1.60,-4],[.20,1.64,-4],27],card:1,look:.0},
   {v:5,d:5.57,say:'The ferry will not wait for you. And I will not let you reach it.',cam:[[1.55,2.5,-8.2],[1.15,2.15,-7.0],[-.5,1.15,6],[-.5,1.2,6],33],men:1,hold:1.3,glint:1}]}};
/* The same battle from the other pier: the wanderer and the Federation garrison take the player's side. */
BATTLES.ross.units.forEach(u=>u.army=u.side==='b'?'ti':'fed');
BATTLES.rossW=(R=>({name:R.name,when:R.when,clock:R.clock,clockName:R.clockName,
  blue:R.red,red:R.blue,lists:['The Federation','Terra Imperia'],key:['Federation','Terra Imperia'],
  units:[...R.units.filter(u=>u.side==='r'),...R.units.filter(u=>u.side==='b')].map(u=>({...u,side:u.side==='b'?'r':'b',you:u.model==='wanderer'?1:0})),
  beacons:R.beacons.map(([x,z,b])=>[x,z,b?0:1]),
  victory:['The wanderer reaches the ferry.'],
  defeat:['The wanderer falls.','The ferry sails without you.'],
  /* from this side Croxian is the field's unbeatable warlord: a red aura, three times the strength, and beating him wins nothing */
  win:'goal',wrath:{name:'Croxian Mascar',might:3},
  intro:['James Brown found you collapsing on the Antarctic ice and kept you alive through the blizzard. At the ferry pier he turned on you, and you put him in the sea.',
   'He was meant to hand you to Terra Imperia. Now their general, Croxian Mascar, holds the pier, and the last ferry north is tied up behind him.',
   'Captain Rowan Pike will not hand a survivor over to Terra Imperia. Cross the ice bridges with his garrison, break through to the pier, and get aboard before the ferry sails.',
   'Do not fight Croxian Mascar. He is far stronger than you, and he will cut you down. Go around him and make for the ferry.'],
  gear:{weapon:'Survival knife',about:'Short, quick and always to hand. You will have to get close, so do not let them surround you.',stats:[['Attack',.48],['Reach',.22],['Speed',.92],['Defence',.40]]},
  foe:1,  /* Croxian speaks as the enemy here: his name is shown in red */
  /* the confrontation again, seen from where the wanderer stands; Croxian's lines are the same recordings */
  cut:[
   {d:4.2,cam:[[-3.4,4.4,11.2],[-2.9,3.9,10.2],[.9,.2,-1.0],[.7,.4,-1.6],34],wind:1.4},
   {v:1,d:4.05,say:'Well. That is one way to settle a debt.',cam:[[-.42,1.64,4.95],[-.40,1.64,4.70],[-.05,1.55,-4],[0,1.58,-4],30]},
   {v:2,d:8.36,say:'James Brown owed my people a great deal. He was meant to hand you over to us, not rob you and run for Africa.',cam:[[.25,1.50,2.0],[.05,1.55,2.7],[-.55,1.45,5.2],[-.55,1.48,5.2],30],look:.05},
   {v:3,d:6.2,say:'You have saved me the trouble of dealing with him. That does not mean I am grateful.',cam:[[-1.45,1.80,7.0],[-1.20,1.76,6.4],[.05,1.35,-4],[.0,1.42,-4],28],look:.12},
   {v:4,d:8.28,say:'My name is Croxian Mascar. Remember it, wanderer. It is the last name you are going to learn.',cam:[[-.40,1.62,4.9],[-.35,1.62,4.3],[0,1.62,-4],[0,1.66,-4],16],card:1,look:.0},
   {v:5,d:5.57,say:'The ferry will not wait for you. And I will not let you reach it.',cam:[[-.7,1.62,5.7],[-.55,1.66,6.1],[.8,1.25,14],[.2,1.35,14],36],men:1,hold:1.3}]}))(BATTLES.ross);
/* The wanderer's second battle: out of Parliament Square after the trial, past Hawthorne and across the Thames.
   The cutscene has no recordings yet, so its lines are text only. */
BATTLES.london={name:'EXODUS FROM NEW LONDON',title:'Exodus from New London',when:'NEW LONDON, 3 JUNE 2125 A.D.',set:'london',clock:"30'00\"00",clockName:'The city locks down in',
 blue:'The fugitives',red:'Terra Imperia',lists:['Fugitives','Terra Imperia'],key:['Fugitives','Terra Imperia'],
 cast:['thomas','croxian','malia','orion','nico','wanderer','trooper'],
 units:[
  {side:'b',name:'The Wanderer',rank:'Exploration Division',pos:[-.09,-.04],lead:1,you:1,model:'wanderer',morale:5,troops:.35,officers:['Orion Mascar','Nico Brown']},
  {side:'r',name:'Thomas Hawthorne',rank:'Grand Imperarch',pos:[-.30,-.25],lead:1,model:'thomas',morale:7,troops:1.5,officers:['Croxian Mascar','Malia de Toro','Drusilla Kade','Felix Morrow','Lucan Ashby','Petra Sinclair']},
  {side:'r',name:'Silas Brennan',rank:'Praetorian',pos:[.64,-.22],model:'trooper',morale:4,troops:.9,officers:['Owen Harrow']},
  {side:'r',name:'Marcus Vale',rank:'Centurion',pos:[-.12,.48],model:'trooper',morale:4,troops:.85,officers:['Tamsin Harrow']}],
 beacons:[[-.62,.62,0],[.50,.72,0],[.82,.40,0],[-.80,.30,0]],
 victory:['The wanderer crosses the Thames and escapes New London.'],
 defeat:['The wanderer falls.','The city locks down before you escape.'],
 intro:['You and Orion Mascar were put on trial in New London. Nico Brown ended it: she burst into the House of Commons and named Hawthorne’s spies to his face. Then the three of you ran.',
  'Thomas Hawthorne has brought Terra Imperia into Parliament Square to stop you, with Croxian Mascar and Malia de Toro at his side.',
  'Break out of the square, reach a bridge, and get across the Thames before New London locks you in.'],
 gear:BATTLES.rossW.gear,
 cardCam:{e:[[22,6,15],[18,5,11.5]],l:[-12,10,-16]},
 cut:[
  {d:4.6,cam:[[3,6,31],[2,5.6,27],[-15,25,-16],[-14,23,-16],54],wind:.6},
  {by:'thomas',foe:1,v:'square_1',d:5.55,say:'That was quite a speech, Mrs Brown. The House will be talking about it for years.',cam:[[.7,1.75,8.2],[.55,1.72,7.4],[0,1.62,-5],[0,1.64,-5],24]},
  {by:'nico',foe:0,v:'square_2',d:4.80,say:'Good. Let them talk about what you have been doing in their name.',cam:[[1.0,1.55,1.6],[1.15,1.57,2.4],[1.9,1.5,5.5],[1.9,1.52,5.5],26]},
  {by:'thomas',foe:1,v:'square_3',d:7.60,say:'Orion. You taught me to protect our own people. I never thought you would forget.',cam:[[-.35,1.72,-1.6],[-.25,1.72,-2.3],[0,1.68,-5],[0,1.70,-5],26],card:{name:'THOMAS HAWTHORNE',rank:'Grand Imperarch of Terra Imperia'}},
  {by:'orion',foe:0,v:'square_4',d:5.60,say:'I did not forget, Tom. I just never needed to ask where they were born.',cam:[[-1.0,1.75,1.4],[-1.25,1.77,2.2],[-1.9,1.72,5.5],[-1.9,1.74,5.5],26]},
  {by:'orion',foe:0,v:'square_5',d:3.60,say:'Croxian. What have they done to you?',cam:[[-2.7,1.95,7.6],[-2.5,1.9,6.9],[-2.3,1.6,-6],[-2.3,1.66,-6],22]},
  {d:3.0,cam:[[-1.5,1.7,-3.2],[-1.7,1.7,-3.6],[-2.3,1.72,-6],[-2.3,1.72,-6],24]},
  {by:'thomas',foe:1,v:'square_6',d:4.60,say:'Nobody leaves New London tonight. Close the square.',cam:[[0,3.2,11.5],[0,3.8,13.5],[0,1.2,-3],[0,1.4,-4],42],men:1},
  /* Orion loses his temper with the boy he raised */
  {by:'orion',foe:0,v:'square_7',d:2.99,say:'How fucking dare you, Tom.',cam:[[-1.2,1.78,2.6],[-1.35,1.78,3.0],[-1.9,1.72,5.5],[-1.9,1.74,5.5],24]},
  {by:'orion',foe:0,v:'square_8',d:4.27,say:'How fucking dare you brainwash and indoctrinate my son!',cam:[[-1.4,1.76,3.2],[-1.5,1.76,3.6],[-1.9,1.74,5.5],[-1.9,1.76,5.5],20]},
  {by:'orion',foe:0,v:'square_9',d:4.58,say:'I took you in when you had nobody. I made you a soldier.',cam:[[-2.4,1.9,7.6],[-2.2,1.88,7.0],[0,1.62,-5],[0,1.64,-5],26]},
  {by:'orion',foe:0,v:'square_10',d:3.60,say:'I should have left you to stay an orphan.',cam:[[-1.1,1.74,2.2],[-1.2,1.74,2.6],[-1.9,1.72,5.5],[-1.9,1.73,5.5],22],hold:1.3}]};
/* London is now a battlefield: the wanderer wins by reaching the transport on the south bank, not by beating Hawthorne */
Object.assign(BATTLES.london,{win:'goal',goalWord:'the transport',place:'the streets of New London',
 goalWin:'You cross the Thames and reach the transport. New London falls away behind you.',goalWinOther:'The wanderer reaches the transport. New London falls away behind them.',goalLose:'The wanderer reached the transport.',
 open:[['Thomas Hawthorne','Close the square! Nobody leaves New London tonight.'],['Orion Mascar','Stay with me. The bridges are our way out.'],['you','The transport is across the river. Go.']],
 meet:{'Thomas Hawthorne':'You were in my House, wanderer. You will not leave my city.'},
 epitaph:{wanderer:['The wanderer falls in the streets of New London. The trial is over, and Hawthorne has his verdict.','The city locks down around you. The bridges close, and Hawthorne has all the time he needs.']}});
BATTLES.london.units.forEach(u=>u.army=u.side==='b'?'fed':'ti');

/* ---------- the Wanderer's campaign, Chapters 3 to 7. Cutscene positions and cameras are metres from the world's anchor ---------- */
/* a close shot of someone standing at (x,z), seen from the direction of (fx,fz); h is eye height */
const CU=(x,z,fx,fz,{d=2.6,h=1.66,fov=26,side=.45}={})=>{const dx=fx-x,dz=fz-z,l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l,sx=-uz*side,sz=ux*side;
 return[[x+ux*d+sx,h+.1,z+uz*d+sz],[x+ux*(d-.45)+sx*.85,h+.08,z+uz*(d-.45)+sz*.85],[x,h-.04,z],[x,h-.02,z],fov]};
/* an establishing shot from behind the player's side */
const WIDE=(z0=16,h=5.5,fov=44)=>[[z0*.42,h,z0],[z0*.34,h*.9,z0*.86],[0,1.4,-6],[0,1.6,-7],fov];
/* Terra Imperia's soldiers drawn up behind their commander, seen only once they are called in */
const RANKS=(z0,n=5)=>[...Array(n*2)].map((_,i)=>['trooper',(i%n-(n-1)/2)*1.9,z0-((i/n)|0)*1.7,0,{men:1,army:'ti'}]);
const ALLY=n=>({side:'b',army:'fed',...n}),FOE=n=>({side:'r',army:'ti',...n});
const WANDERER_GEAR=()=>BATTLES.rossW.gear;

BATTLES.mars={name:'THE MARTIAN ON MARS',title:'The Martian on Mars',when:'OLYMPUS MONS, MARS, 30 JUNE 2125 A.D.',set:'mars',clock:"30'00\"00",clockName:'The legions take the summit in',place:'Mars',
 blue:'The Wanderer',red:'Terra Imperia',lists:['The Wanderer','Terra Imperia'],key:['Allies','Terra Imperia'],cast:['wanderer','khazglar','charon','orion','nico','nyrexia','malia','trooper'],
 units:[
  ALLY({name:'The Wanderer',rank:'Exploration Division',pos:[0,.66],lead:1,you:1,model:'wanderer',morale:5,troops:.4,officers:['Orion Mascar','Nico Brown']}),
  ALLY({name:'Khazglar',rank:'Craftsman of Olympus Mons',pos:[-.12,.80],model:'khazglar',morale:6,troops:.3,officers:[]}),
  ALLY({name:'Charon',rank:'Keeper of Charon Station',pos:[.12,.78],model:'charon',morale:5,troops:.2,officers:[]}),
  ALLY({name:'Nyrexia Erisconos',rank:'Princess of Eris',pos:[.32,.52],model:'nyrexia',morale:6,troops:.5,officers:[]}),
  ALLY({name:'Amara Okafor',rank:'Martian Militia',pos:[-.30,.48],model:'trooper',morale:3,troops:.9,officers:['Dev Raman']}),
  ALLY({name:'Tobias Reed',rank:'Martian Militia',pos:[.42,.26],model:'trooper',morale:3,troops:.8,officers:[]}),
  FOE({name:'Malia de Toro',rank:'General of Terra Imperia',pos:[0,-.70],lead:1,model:'malia',morale:6,troops:1.2,officers:['Drusilla Kade','Felix Morrow']}),
  FOE({name:'Marcus Vale',rank:'Centurion',pos:[-.28,-.40],model:'trooper',morale:4,troops:.9,officers:['Tamsin Harrow']}),
  FOE({name:'Lucan Ashby',rank:'Optio',pos:[.30,-.42],model:'trooper',morale:4,troops:.85,officers:[]}),
  FOE({name:'Petra Sinclair',rank:'Decurion',pos:[-.56,-.18],model:'trooper',morale:3,troops:.8,officers:[]}),
  FOE({name:'Owen Harrow',rank:'Sergeant',pos:[.62,.02],model:'trooper',morale:3,troops:.75,officers:[]})],
 beacons:[[-.55,-.30,0],[.55,-.30,0],[0,-.90,0],[-.70,.20,0],[.74,.20,0],[-.30,.80,1],[.40,.70,1]],
 victory:['Defeat General Malia de Toro.'],defeat:['The wanderer falls.','The legions take the summit.'],
 intro:['You came to Mars looking for a man who could make your ship faster. You found Khazglar, a craftsman living alone in a hut at the summit of Olympus Mons, with a station robot called Charon keeping him company.',
  'Hawthorne has followed you. His dropships are landing on the plain below the summit, and Malia de Toro is leading them up the mountain.',
  'Hold the summit with Khazglar, Charon and the Martian militia, and break Malia before her legions take the mountain.'],
 gear:WANDERER_GEAR(),open:[['Malia de Toro','Landing formations, advance. We take the summit on schedule.'],['Khazglar','Up here, they will find nothing but my hammer.'],['you','They want the summit. They are not having it.']],
 meet:{'Malia de Toro':'Olympus Mons was in my plan, wanderer. You were not.'},
 epitaph:{wanderer:['The wanderer falls on the summit of Olympus Mons. The red dust covers everything by morning.','The legions take the summit. Khazglar’s hut burns, and the Martian sky turns black with dropships.']},
 cardCam:{e:[[26,14,30],[20,11,24]],l:[0,3,-14]},
 scene:[['wanderer',0,-2,0],['orion',-1.8,-2.6,.2],['nico',1.8,-2.6,-.2],['khazglar',0,6,Math.PI],['charon',3.6,5,Math.PI+.5],...RANKS(-26)],
 cut:[
  {d:4.6,cam:[[7,5,-16],[6,4.5,-13],[0,2.4,8],[0,2.6,9],44],wind:1.4},
  {by:'khazglar',foe:0,v:'mars_1',d:8.39,say:'So, you finally climbed Olympus Mons. Most travellers turn back before they ever find my door.',cam:CU(0,6,0,-2,{h:1.9}),card:{name:'KHAZGLAR',rank:'Craftsman of Olympus Mons'}},
  {by:'khazglar',foe:0,v:'mars_2',d:9.41,say:'Khazglar. That is the name you may call me. The thing behind me is Charon, if it has decided to like you.',cam:CU(0,6,0,-2,{h:1.9,side:-.5})},
  {by:'charon',foe:0,v:'mars_3',d:6.61,say:'Visitors logged. Three humans. One armed. All of them are being followed.',cam:CU(3.6,5,0,-2,{h:1.82})},
  {by:'orion',foe:0,v:'mars_4',d:5.02,say:'Imperial dropships. Hawthorne has followed us to Mars.',cam:CU(-1.8,-2.6,-1.8,6,{h:1.74}),men:1},
  {by:'khazglar',foe:0,v:'mars_5',d:6.77,say:'Then they will learn what an old craftsman keeps in his workshop. Hold the summit, traveller.',cam:CU(0,6,0,-2,{h:1.9,fov:30}),hold:1.3}]};

BATTLES.luna={name:'PONTIFEX MAXIMUS',title:'Pontifex Maximus',when:'THE POLAR PLATEAU, ANTARCTICA, 6 AUGUST 2125 A.D.',set:'fortress',clock:"30'00\"00",clockName:'The fortress seals in',place:'the Antarctic ice',
 blue:'The Wanderer',red:'Terra Imperia',lists:['The Wanderer','Terra Imperia'],key:['Allies','Terra Imperia'],cast:['wanderer','orion','nico','khazglar','charon','james','trooper'],
 units:[
  ALLY({name:'The Wanderer',rank:'Exploration Division',pos:[0,.70],lead:1,you:1,model:'wanderer',morale:5,troops:.4,officers:['Orion Mascar','Nico Brown']}),
  ALLY({name:'Khazglar',rank:'Craftsman of Olympus Mons',pos:[-.25,.56],model:'khazglar',morale:6,troops:.3,officers:[]}),
  ALLY({name:'Charon',rank:'Keeper of Charon Station',pos:[.25,.56],model:'charon',morale:5,troops:.25,officers:[]}),
  ALLY({name:'Hana Sato',rank:'Federation Marines',pos:[-.50,.30],model:'trooper',morale:3,troops:.9,officers:['Ezra Kade']}),
  ALLY({name:'Ruben Achterberg',rank:'Federation Marines',pos:[.52,.30],model:'trooper',morale:3,troops:.85,officers:[]}),
  FOE({name:'James Brown',rank:'Pontifex Maximus',pos:[0,-.83],lead:1,model:'james',morale:7,troops:1.2,officers:['Lucan Ashby','Petra Sinclair','Octavia Rook','Cassia Wren']}),
  FOE({name:'Silas Brennan',rank:'Praetorian',pos:[-.30,-.40],model:'trooper',morale:4,troops:.9,officers:['Owen Harrow']}),
  FOE({name:'Bram Holloway',rank:'Sergeant',pos:[.64,-.24],model:'trooper',morale:3,troops:.75,officers:[]})],
 beacons:[[-.40,-.55,0],[.40,-.55,0],[0,-.87,0],[-.75,.05,0],[.75,-.05,0],[-.30,.85,1],[.30,.85,1]],
 victory:['Defeat James Brown, the Pontifex Maximus.'],defeat:['The wanderer falls.','The fortress seals before you reach James.'],
 intro:['James Brown found you on the Antarctic ice, then sold you out at the ferry pier, and you put him in the sea. He drowned. Terra Imperia pulled him out.',
  'Hawthorne gave him a reactor where his heart stopped, and a new name: Pontifex Maximus, keeper of the oaths of Terra Imperia. He has gone back to the ice, to the research station where he once took you in. Terra Imperia has walled it into a fortress, and he waits for you inside.',
  'Cross the plateau, break the Praetorians at the gate, storm Brown’s fortress and finish what started at the pier.'],
 gear:WANDERER_GEAR(),open:[['James Brown','Come in, friend. The doors are open. They will not be for long.'],['you','I put him in the sea once.']],
 meet:{'James Brown':[
  'YOU! Do you know what drowning feels like, wanderer? The cold locks your throat shut, and the sea pours in anyway. I felt every second of it!',
  'They winched me out of the black water frozen solid, my lungs still full of the sea. They had to thaw me on a steel table before they could even cut.',
  'I woke up while they were sawing my breastbone in half. I watched them crank my ribs apart and lift my dead heart out into a tray.',
  'Then they bolted the reactor to my spine and stitched it into every artery I had left. It burns, wanderer. Every beat, it burns, and it never stops.',
  'And every beat of it says your name. Hawthorne rebuilt me for one thing, and I am going to tear you apart with it!']},
 epitaph:{wanderer:['The wanderer falls on the ice below Brown’s fortress, a few hundred metres from where James first found them. He keeps his oath.','The fortress seals. James Brown is still smiling behind its walls, in the station where he once kept you warm.']},
 cardCam:{e:[[24,13,30],[19,10,24]],l:[0,6,-30]},
 scene:[['wanderer',0,4,Math.PI],['orion',-1.8,4.6,Math.PI-.2],['nico',1.8,4.6,Math.PI+.2],['james',0,-6,0],...RANKS(-11)],
 cut:[
  {d:4.6,cam:WIDE(),wind:.3},
  {by:'james',foe:1,v:'jbch4_1',d:8.86,say:'Hello again, friend. You look surprised. I was surprised too, when Terra Imperia pulled me out of the sea.',cam:CU(0,-6,0,4,{h:1.68}),card:{name:'JAMES BROWN',rank:'Pontifex Maximus of Terra Imperia'}},
  {by:'james',foe:1,v:'jbch4_2',d:10.06,say:'Hawthorne gave me a new heart. A reactor, where the old one stopped. And a new name: Pontifex Maximus.',cam:CU(0,-6,0,4,{h:1.68,side:-.5,d:2.2})},
  {by:'james',foe:1,v:'jbch4_3',d:8.55,say:'I keep the oaths of Terra Imperia now. And you, wanderer, are an oath I have not finished keeping.',cam:CU(0,-6,0,4,{h:1.68,fov:30})},
  {by:'james',foe:1,v:'jbch4_4',d:9.09,say:'Pontifex Maximus. The Romans gave that name to their highest priest. It means the greatest bridge-builder.',cam:CU(0,-6,0,4,{h:1.68,side:.6,d:2.4})},
  {by:'james',foe:1,v:'jbch4_5',d:9.75,say:'The one who stands between heaven and the people, and keeps the oaths that hold them together. Every oath, friend. Even yours.',cam:CU(0,-6,0,4,{h:1.68,side:-.6,d:2.4})},
  {by:'james',foe:1,v:'jbch4_6',d:8.47,say:'We were given this power to purge heretics, as Hawthorne is my LORD. He will make your dreams come true.',cam:CU(0,-6,0,4,{h:1.68,fov:28}),men:1,hold:1.3}]};

BATTLES.janira={name:'THE BLOCKADE OF JANIRA PRIME',title:'The Blockade of Janira Prime',when:'KARRIBASSA, JANIRA PRIME, 19 SEPTEMBER 2125 A.D.',set:'janira',clock:"30'00\"00",clockName:'The blockade closes in',place:'Janira Prime',
 blue:'The Chompy Empire',red:'Terra Imperia',lists:['The Chompy Empire','Terra Imperia'],key:['Allies','Terra Imperia'],cast:['wanderer','orion','hak','croxian','malia','trooper'],
 units:[
  /* Hak commands the stage; the wanderer fights as one of his officers. sends: he holds the refuge but sends his officers out */
  ALLY({name:'Hak Chompjak V',rank:'Emperor of the Chompy Empire',pos:[.10,.82],lead:1,sends:1,model:'hak',morale:7,troops:1,officers:['The Wanderer','Orion Mascar','James Brown','Nico Brown','Kiv Chompjak','Zhar Chompjak','Ulma Chompjak']}),
  ALLY({name:'The Wanderer',rank:'Exploration Division',pos:[0,.70],you:1,sub:'Hak Chompjak V',model:'wanderer',morale:5,troops:.4,officers:[]}),
  ALLY({name:'Khazglar',rank:'Craftsman of Olympus Mons',pos:[-.30,.60],model:'khazglar',morale:6,troops:.3,officers:[]}),
  ALLY({name:'Nyrexia Erisconos',rank:'Princess of Eris',pos:[.32,.60],model:'nyrexia',morale:6,troops:.5,officers:[]}),
  FOE({name:'Croxian Mascar',rank:'General of Terra Imperia',pos:[-.10,-.62],lead:1,model:'croxian',morale:7,troops:1.2,officers:['Drusilla Kade','Felix Morrow']}),
  FOE({name:'Malia de Toro',rank:'General of Terra Imperia',pos:[.10,-.62],model:'malia',morale:7,troops:1.1,officers:['Lucan Ashby']}),
  FOE({name:'Marcus Vale',rank:'Centurion',pos:[-.40,-.30],model:'trooper',morale:4,troops:.9,officers:['Tamsin Harrow']}),
  FOE({name:'Octavia Rook',rank:'Optio',pos:[.40,-.30],model:'trooper',morale:4,troops:.85,officers:[]}),
  FOE({name:'Silas Brennan',rank:'Praetorian',pos:[0,-.84],model:'trooper',morale:4,troops:.9,officers:[]})],
 beacons:[[-.45,-.62,0],[.45,-.62,0],[-.72,-.20,0],[.72,-.20,0],[-.30,.85,1],[.30,.85,1],[-.70,.40,1]],
 bosses:['Croxian Mascar','Malia de Toro'],bossWin:'Croxian Mascar and Malia de Toro have both fallen. The blockade of Janira Prime is broken.',
 victory:['Defeat both Croxian Mascar and Malia de Toro.'],defeat:['The wanderer falls.','The blockade closes around Karribassa.'],
 intro:['Terra Imperia has blockaded Janira Prime and occupied Karribassa, Emperor Hak Chompjak’s window on Sol. Hak has rallied what is left of his guard at the refuge north of the palace, led by Kiv, Zhar and Ulma Chompjak, the sons of Arixal.',
  'Croxian Mascar and Malia de Toro hold the Imperial forecourt together. Neither will leave while the other still stands.',
  'Cross the canal bridges with Hak, take the forecourt, and defeat them both.'],
 gear:WANDERER_GEAR(),open:[['Hak Chompjak V','Karribassa, with me! We take back the forecourt.'],['Croxian Mascar','Hold the forecourt. Nobody crosses the canal.'],['you','Two generals. One forecourt. Let us go.']],
 meet:{'Croxian Mascar':'My father chose you over his own son. Let me show him what that choice cost.','Malia de Toro':'You are eleven minutes ahead of my schedule, wanderer. I will make up the time.'},
 epitaph:{wanderer:['The wanderer falls in the forecourt of Karribassa. The blockade holds, and Janira Prime stays dark.','The blockade closes. Hak’s guard falls back to the refuge, and Terra Imperia keeps Janira Prime.']},
 cardCam:{e:[[26,15,32],[20,12,26]],l:[0,6,-40]},
 scene:[['wanderer',0,4,Math.PI],['orion',-2,4.8,Math.PI-.2],['hak',2.2,4.6,Math.PI+.3],['croxian',-1.4,-5,.12],['malia',1.4,-5,-.12],...RANKS(-10)],
 cut:[
  {d:4.6,cam:WIDE(),wind:.6},
  {by:'hak',foe:0,v:'blockade_1',d:7.58,say:'Karribassa. My window on Sol, and Terra Imperia has put its boots on the sill.',cam:CU(2.2,4.6,0,-5,{h:1.74}),card:{name:'HAK CHOMPJAK V',rank:'Emperor of the Chompy Empire'}},
  {by:'croxian',foe:1,v:'blockade_2',d:4.86,say:'Wanderer. You have come a long way to lose.',cam:CU(-1.4,-5,0,4,{h:1.76})},
  {by:'malia',foe:1,v:'blockade_3',d:4.6,say:'Two of us, one of you. I planned this part.',cam:CU(1.4,-5,0,4,{h:1.66})},
  {by:'hak',foe:0,v:'blockade_4',d:7.42,say:'You planned for the wanderer. You did not plan for the Chompy Empire. Karribassa, with me!',cam:CU(2.2,4.6,0,-5,{h:1.74,fov:30}),men:1,hold:1.3}]};

BATTLES.eris={name:'THE ERISIAN RESTORATION',title:'The Erisian Restoration',when:'THE CITADEL OF ERIS, 2 NOVEMBER 2125 A.D.',set:'eris',clock:"30'00\"00",clockName:'The citadel locks down in',place:'Eris',
 blue:'The Erisian Resistance',red:'Alexia’s court',lists:['The Resistance','Alexia’s court'],key:['Resistance','Alexia’s court'],cast:['wanderer','vishara','nyrexia','alexia','charon','trooper'],
 units:[
  ALLY({name:'The Wanderer',rank:'Exploration Division',pos:[0,.70],lead:1,you:1,model:'wanderer',morale:5,troops:.4,officers:['Orion Mascar','Nico Brown']}),
  ALLY({name:'Vishara Erisconos',rank:'Matriarch of Eris',pos:[.22,.62],model:'vishara',morale:7,troops:.8,officers:[]}),
  ALLY({name:'Nyrexia Erisconos',rank:'Princess of Eris',pos:[-.22,.62],model:'nyrexia',morale:6,troops:.6,officers:[]}),
  ALLY({name:'Charon',rank:'Keeper of Charon Station',pos:[.46,.40],model:'charon',morale:5,troops:.25,officers:[]}),
  ALLY({name:'Ilsa Dorne',rank:'Erisian Resistance',pos:[-.50,.34],model:'erisianf',morale:3,troops:.9,officers:[]}),
  FOE({name:'Alexia Erisconos',rank:'Usurper of Eris',pos:[0,-.66],lead:1,model:'alexia',morale:7,troops:1.2,officers:['Cassia Wren']}),
  FOE({name:'Varek Sedris',rank:'Courtier of Eris',pos:[-.30,-.40],model:'erisian',morale:4,troops:.9,officers:[]}),
  FOE({name:'Selis Morn',rank:'Courtier of Eris',pos:[.30,-.40],model:'erisianf',morale:4,troops:.85,officers:[]}),
  FOE({name:'Marcus Vale',rank:'Imperial Adviser',pos:[0,-.86],model:'trooper',morale:4,troops:.8,officers:[]}),
  FOE({name:'Bram Holloway',rank:'Sergeant',pos:[-.62,-.20],model:'trooper',morale:3,troops:.75,officers:[]})],
 beacons:[[-.42,-.58,0],[.42,-.58,0],[-.75,-.10,0],[.75,-.10,0],[-.30,.85,1],[.30,.85,1]],
 victory:['Defeat Alexia Erisconos.'],defeat:['The wanderer falls.','The citadel locks down with Alexia inside.'],
 intro:['While Vishara Erisconos was away keeping an oath, her sister Alexia took the citadel of Eris and declared herself queen, with Terra Imperia’s blessing. Nyrexia, the youngest sister, went into hiding.',
  'Now Vishara has come home with the Erisian Resistance, and Nyrexia has come out of hiding to stand beside her.',
  'Take the approach to the citadel, break Alexia’s court, and defeat the usurper.'],
 gear:WANDERER_GEAR(),open:[['Vishara Erisconos','Eris keeps its oaths. Today, I keep mine.'],['Alexia Erisconos','Eris bows to me now. So will you.'],['you','For the Matriarch.']],
 meet:{'Alexia Erisconos':'My sister ruled with oaths. I rule with ice.'},
 epitaph:{wanderer:['The wanderer falls in the snow below the citadel. Alexia keeps her stolen crown.','The citadel locks down. Alexia watches from the walls as the Resistance falls back into the cold.']},
 cardCam:{e:[[26,15,32],[20,12,26]],l:[0,8,-44]},
 scene:[['wanderer',0,4,Math.PI],['nyrexia',-1.9,4.6,Math.PI-.2],['vishara',1.9,4.6,Math.PI+.2],['alexia',0,-5,0],...RANKS(-10)],
 cut:[
  {d:4.6,cam:WIDE(),wind:1.2},
  {by:'alexia',foe:1,v:'eris_1',d:7.81,say:'Sister. And little Nyrexia, out of hiding at last. Have you come to kneel?',cam:CU(0,-5,0,4,{h:1.68}),card:{name:'ALEXIA ERISCONOS',rank:'Usurper of Eris'}},
  {by:'vishara',foe:0,v:'eris_2',d:7.0,say:'You took my throne while I was away keeping an oath, Alexia. I have come to keep another.',cam:CU(1.9,4.6,0,-5,{h:1.68})},
  {by:'nyrexia',foe:0,v:'eris_3',d:5.6,say:'Eris was never yours. Step down, and your cell will be warm.',cam:CU(-1.9,4.6,0,-5,{h:1.68})},
  {by:'alexia',foe:1,v:'eris_4',d:7.11,say:'Eris has one queen now. Come and take her crown, if your oaths can carry you that far.',cam:CU(0,-5,0,4,{h:1.68,fov:30}),men:1,hold:1.3}]};

BATTLES.mercury={name:'THE IMPERARCH IS DEAD',title:'The Imperarch is Dead',when:'CALORIS BASIN, MERCURY, 13 DECEMBER 2125 A.D.',set:'mercury',clock:"30'00\"00",clockName:'Hawthorne escapes in',place:'Mercury',
 /* "Terra Imperium" cuts in when the player comes near Hawthorne while he is the enemy (Chapters 7A and 7B; on Croxian's side he is an ally, so it never plays there) */
 approach:{name:'Thomas Hawthorne',track:'assets/music/terra_imperium.mp3',r:26},
 blue:'The Wanderer',red:'Terra Imperia',lists:['The Wanderer','Terra Imperia'],key:['Allies','Terra Imperia'],cast:['wanderer','orion','josiah2','thomas','trooper'],
 units:[
  /* the last battle: everyone the wanderer has gathered, and the generals who turned on Hawthorne, under one banner */
  ALLY({name:'The Wanderer',rank:'Exploration Division',pos:[0,.70],lead:1,you:1,model:'wanderer',morale:5,troops:.4,officers:['Croxian Mascar','Orion Mascar','Malia de Toro','Nico Brown','Charon','Khazglar','James Brown']}),
  ALLY({name:'Darius Ancin',rank:'President of the Federation',pos:[.24,.60],model:'darius',morale:7,troops:1,officers:['Josiah Williams II']}),
  ALLY({name:'Hak Chompjak V',rank:'Emperor of the Chompy Empire',pos:[-.30,.52],model:'hak',morale:7,troops:.9,officers:['Kiv Chompjak','Zhar Chompjak','Ulma Chompjak']}),
  ALLY({name:'Vishara Erisconos',rank:'Matriarch of Eris',pos:[.46,.40],model:'vishara',morale:7,troops:.8,officers:['Nyrexia Erisconos']}),
  /* a reinforcement nobody expected: he marches in from the north once the battle turns, or after four minutes */
  ALLY({name:'The Traveller',rank:'Stranger from beyond Sol',pos:[.10,.90],model:'traveller',race:'grek',morale:7,troops:.8,officers:[],
   late:{t:240,kills:3,note:' has come out of the heat haze, with soldiers no one here has seen before!',say:'I have walked a long way to stand with you, wanderer. Show me the Imperarch.'}}),
  FOE({name:'Thomas Hawthorne',rank:'Grand Imperarch',pos:[0,-.70],lead:1,model:'thomas',morale:8,troops:1.6,officers:['Drusilla Kade','Felix Morrow']}),
  FOE({name:'Silas Brennan',rank:'Praetorian',pos:[0,-.50],model:'trooper',morale:5,troops:1,officers:['Owen Harrow']}),
  FOE({name:'Marcus Vale',rank:'Centurion',pos:[-.34,-.36],model:'trooper',morale:4,troops:.9,officers:[]}),
  FOE({name:'Octavia Rook',rank:'Optio',pos:[.34,-.36],model:'trooper',morale:4,troops:.85,officers:[]}),
  FOE({name:'Lucan Ashby',rank:'Optio',pos:[-.62,-.12],model:'trooper',morale:4,troops:.8,officers:[]}),
  FOE({name:'Petra Sinclair',rank:'Decurion',pos:[.62,-.12],model:'trooper',morale:3,troops:.8,officers:[]})],
 beacons:[[-.40,-.60,0],[.40,-.60,0],[0,-.92,0],[-.76,.0,0],[.76,.10,0],[-.30,.86,1],[.30,.86,1]],
 bossWin:'Hawthorne falls to his knees. A stranger in violet armour steps out of the heat haze and kills him where he kneels. The Imperarch is dead.',
 victory:['Defeat Thomas Hawthorne, Grand Imperarch of Terra Imperia.'],defeat:['The wanderer falls.','Hawthorne escapes Mercury.'],
 intro:['Terra Imperia occupied Earth, and Josiah Williams I died in New London when it fell. His son, Josiah Williams II, has come to Mercury to answer for him.',
  'Thomas Hawthorne commands what is left of his empire from a bunker in the Caloris Basin, under the biggest sun in Sol.',
  'Cross the lava fields with every ally you have made, break the Praetorians, and bring down the Grand Imperarch.'],
 gear:WANDERER_GEAR(),open:[['Thomas Hawthorne','Do you trust your allies, wanderer? Look at them. Really look.'],['Thomas Hawthorne','Your Hak is a butcher. Ask him what he was before he went blind. Ask him how many he put in the ground.'],['Thomas Hawthorne','And Ancin. Ancin smiles at you the way a man smiles at a tool he has not finished using.'],['Thomas Hawthorne','You think you came here to end a tyrant. You came here because someone pointed you at me.'],['Thomas Hawthorne','Go on, then. Kill me. And watch which of them picks up my crown.'],['Thomas Hawthorne','SOL IS MINE! MINE! MINE!']],
 meet:{'Thomas Hawthorne':'You crossed the whole of Sol to find me, wanderer. Was it worth it?'},
 epitaph:{wanderer:['The wanderer falls on Mercury. Hawthorne steps over the body and goes back to his war.','Hawthorne’s shuttle lifts off from the Caloris Basin. The Imperarch will rule another day.']},
 cardCam:{e:[[26,14,32],[20,11,26]],l:[0,6,-42]},
 scene:[['wanderer',0,4,Math.PI],['orion',-1.9,4.6,Math.PI-.2],['josiah2',1.9,4.6,Math.PI+.2],['thomas',0,-5,0],...RANKS(-10)],
 cut:[
  {d:4.6,cam:WIDE(),wind:.8},
  {by:'thomas',foe:1,v:'final_1',d:7.11,say:'You crossed the whole of Sol to find me, wanderer. On Mercury, where nothing grows and nothing hides.',cam:CU(0,-5,0,4,{h:1.68}),card:{name:'THOMAS HAWTHORNE',rank:'Grand Imperarch of Terra Imperia'}},
  {by:'josiah2',foe:0,v:'final_2',d:7.5,say:'Terra Imperia took Earth, and my father with it. I am Josiah Williams, and I have come for you.',cam:CU(1.9,4.6,0,-5,{h:1.7})},
  {by:'orion',foe:0,v:'final_3',d:4.6,say:'It ends here, Tom. No more speeches.',cam:CU(-1.9,4.6,0,-5,{h:1.74})},
  {by:'thomas',foe:1,v:'final_4',d:6.2,say:'Then come, Orion. Let us see which of us the war made stronger.',cam:CU(0,-5,0,4,{h:1.68,fov:30}),men:1,hold:1.3}]};

/* ---------- the Wanderer's campaign forks after Chapter 5: spare Croxian Mascar (6A, 7A) or cut him down (6B, 7B) ---------- */
/* 6B: the same fight for Eris, but Croxian is dead and Orion has walked away */
BATTLES.erisB=(R=>({...R,
 units:R.units.map(u=>u.you?{...u,officers:['Nico Brown']}:u),cast:[...R.cast,'nico'],
 intro:['Croxian Mascar is dead, cut down in the forecourt of Karribassa. Orion buried his son on Janira Prime and walked away without a word.',
  'Now Vishara Erisconos has come home to take Eris back from her sister Alexia, the usurper Terra Imperia crowned while she was away.',
  'Take the approach to the citadel, break Alexia’s court, and defeat the usurper.'],
 open:[['Vishara Erisconos','Eris keeps its oaths. Today, I keep mine.'],['Nico Brown','No Orion, no Croxian. Just us, then.'],['Alexia Erisconos','Eris bows to me now. So will you.'],['you','For the Matriarch.']],
 scene:[...R.scene,['nico',-.9,5.7,Math.PI-.1]],
 cut:[R.cut[0],
  {by:'nico',foe:0,v:'erisb_1',d:8.47,say:'No Orion. He buried Croxian on Janira Prime and walked off into the ash without a word. Nobody has seen him since.',cam:CU(-.9,5.7,0,-5,{h:1.7})},
  {...R.cut[1],v:'erisb_2',say:'Sister. And little Nyrexia, out of hiding at last, with a wanderer who cuts down generals while they kneel. Have you come to kneel too?',d:9.75},
  ...R.cut.slice(2)]}))(BATTLES.eris);
/* 7B: Mercury, with Orion Mascar on Hawthorne's side and five times the soldier he was */
BATTLES.mercuryB=(R=>({...R,cast:['wanderer','nico','josiah2','thomas','orion','trooper'],
 units:[...R.units.map(u=>u.you?{...u,officers:u.officers.filter(n=>n!=='Croxian Mascar'&&n!=='Orion Mascar')}:u).slice(0,5),
  FOE({name:'Orion Mascar',rank:'Avenger of Croxian Mascar',pos:[-.16,-.14],model:'orion',outfit:'ti',morale:8,troops:1,officers:[]}),
  ...R.units.slice(5)],
 wrath:{name:'Orion Mascar',might:5,warn:' wants you dead for Croxian, and he hits five times harder than anyone here. Do not face him. Go around him and bring down Hawthorne!',near:' will wreck you. Do not fight him. Get away!'},
 intro:['You cut Croxian Mascar down in Karribassa. His father Orion has gone back to Thomas Hawthorne, and he has come to Mercury for one thing: you.',
  'Hawthorne commands what is left of his empire from a bunker in the Caloris Basin. Josiah Williams II has come to answer for his father.',
  'Do not fight Orion Mascar. Grief has made him five times the soldier he was. Go around him and bring down the Grand Imperarch.'],
 open:[['Orion Mascar','Wanderer! You cut my son down while he knelt. Now it is your turn.'],['Thomas Hawthorne','Rules exist to protect our own. Today, we enforce them.'],['you','Stay clear of Orion. Hawthorne is the one we want.']],
 meet:{...R.meet,'Orion Mascar':'Croxian knelt to you. You will not get the chance to kneel to me.'},
 epitaph:{wanderer:['The wanderer falls on Mercury. Orion Mascar kneels beside the body and says his son’s name, once.','Hawthorne’s shuttle lifts off from the Caloris Basin, with Orion Mascar beside him. The Imperarch will rule another day.']},
 scene:[['wanderer',0,4,Math.PI],['nico',-1.9,4.6,Math.PI-.2],['josiah2',1.9,4.6,Math.PI+.2],['thomas',.9,-5,-.1],['orion',-1.1,-4.4,.15,{outfit:'ti'}],...RANKS(-10)],
 cut:[
  {d:4.6,cam:WIDE(),wind:.8},
  {by:'orion',foe:1,v:'orion_7b_1',d:8.13,say:'You cut my son down in Karribassa while he knelt in the dust. I buried him there with my own hands.',cam:CU(-1.1,-4.4,0,4,{h:1.74}),card:{name:'ORION MASCAR',rank:'Avenger of Croxian Mascar'}},
  {by:'thomas',foe:1,v:'orion_7b_2',d:6.46,say:'Orion came home, wanderer. Grief is a better recruiter than I will ever be.',cam:CU(.9,-5,0,4,{h:1.68})},
  {by:'josiah2',foe:0,v:'orion_7b_3',d:6.85,say:'Terra Imperia took my father. Whatever stands in front of Hawthorne, I am going through it.',cam:CU(1.9,4.6,0,-5,{h:1.7})},
  {by:'orion',foe:1,v:'orion_7b_4',d:6.0,say:'Hawthorne can wait. You cannot. Watch me, Croxian.',cam:CU(-1.1,-4.4,0,4,{h:1.74,fov:30}),men:1,hold:1.3}]}))(BATTLES.mercury);

/* each campaign chapter from the other side, for Free mode: Terra Imperia's commander as the player's */
const SWAP=k=>{const R=BATTLES[k],lead=R.units.find(u=>u.side==='r'&&u.lead),wl=R.units.find(u=>u.side==='b'&&u.lead);return{...R,
 blue:R.red,red:R.blue,lists:[R.lists[1],R.lists[0]],key:[R.key[1],R.key[0]],units:[...R.units.filter(u=>u.side==='r'),...R.units.filter(u=>u.side==='b')].map(u=>({...u,side:u.side==='b'?'r':'b',you:0})),
 beacons:R.beacons.map(([x,z,b])=>[x,z,b?0:1]),victory:['Defeat '+wl.name+'.'],defeat:[lead.name+' falls.'],bosses:null,win:null,open:null,epitaph:null,foe:1}};
for(const k of['london','mars','luna','janira','eris','mercury'])BATTLES[k+'_ti']=SWAP(k);
/* ---------- Croxian Mascar's campaign: the Ross Sea, then three of the Wanderer's battles from where Croxian stood.
   Each one keeps its chapter's cutscene and recorded lines; Croxian is the player, as a unit of his own beside his commander ---------- */
const CROX=(R,at,army)=>{const i=R.units.findIndex(u=>u.name===at),l=R.units[i];
  return[...R.units.slice(0,i+1).map(u=>({...u,you:0})),{side:'b',army,name:'Croxian Mascar',rank:'General of Terra Imperia',model:'croxian',morale:6,troops:.6,officers:[],you:1,sub:at,pos:[l.pos[0]+.05,l.pos[1]+.06]},...R.units.slice(i+1).map(u=>({...u,you:0}))]},
 /* in a cutscene from the other side, the speakers who were the enemy are now his own */
 FLIP=cut=>cut.map(c=>c.foe==null?c:{...c,foe:c.foe?0:1});
/* Chapter 2: New London from Hawthorne's side. Croxian stops the wanderer by beating them before they reach the transport */
BATTLES.londonC=(({win,...R})=>({...R,units:CROX(R,'Thomas Hawthorne','ti'),gear:BATTLES.ross.gear,cut:FLIP(R.cut),clockName:'The wanderer escapes in',
 intro:['Nico Brown burst into the House of Commons and named Hawthorne’s spies to his face. Now she is running with the wanderer, and with your father, Orion Mascar.',
  'The Grand Imperarch has brought Terra Imperia into Parliament Square to stop them, with you and Malia de Toro at his side.',
  'Run the wanderer down before they cross the Thames and reach the transport.'],
 victory:['Defeat the wanderer before they reach the transport.'],defeat:['Croxian Mascar falls.','The wanderer reaches the transport.','The wanderer escapes New London.'],
 open:[['Thomas Hawthorne','Close the square! Nobody leaves New London tonight.'],['Orion Mascar','Stay with me. The bridges are our way out.'],['you','Hawthorne wants this finished cleanly. Companies, with me.']],
 meet:{'Orion Mascar':'I have no quarrel with you. Lower your weapon and walk away.'},
 epitaph:{croxian:['Croxian Mascar falls in Parliament Square. Orion does not look back.','The wanderer slips out of New London, and Orion Mascar goes with them.']}}))(SWAP('london'));
/* Chapter 3: Mars from the plain. Croxian takes Hawthorne's legions up Olympus Mons, with Malia as his officer.
   Khazglar commands the summit; beating him wins it, and he marches with Croxian from then on */
BATTLES.marsC=(R=>{const malia=R.units.find(u=>u.name==='Malia de Toro');return{...R,cast:[...R.cast,'croxian'],
 units:R.units.map(u=>u===malia?{...malia,name:'Croxian Mascar',rank:'General of Terra Imperia',model:'croxian',you:1,troops:Math.max(malia.troops,1.2),officers:['Malia de Toro',...malia.officers]}
  :u.name==='Khazglar'?{...u,lead:1,morale:7,troops:1}:u.name==='The Wanderer'?{...u,lead:0}:{...u,you:0}),
 gear:BATTLES.ross.gear,cut:FLIP(R.cut),clockName:'The legions are recalled in',
 intro:['The wanderer has run to Mars, looking for a craftsman who can make their ship faster. He is Khazglar, and he lives alone in a hut at the summit of Olympus Mons, with a station robot called Charon.',
  'Hawthorne has given you his legions and Malia de Toro. The dropships are landing on the plain below the summit.',
  'Take the mountain, and break Khazglar before Hawthorne recalls the legions.'],
 victory:['Defeat Khazglar, Craftsman of Olympus Mons.'],defeat:['Croxian Mascar falls.','Hawthorne recalls the legions from Mars.'],
 open:[['Malia de Toro','Landing formations, advance. We take the summit on schedule.'],['Khazglar','Up here, they will find nothing but my hammer.']],
 meet:{},
 epitaph:{croxian:['Croxian Mascar falls on the slopes of Olympus Mons. The red dust covers everything by morning.','The dropships lift off empty. Khazglar keeps his summit, and the wanderer keeps running.']}}})(SWAP('mars'));
/* Chapter 4: Janira Prime from the forecourt. Croxian holds Karribassa against Hak Chompjak and the wanderer */
BATTLES.janiraC=(R=>({...R,name:'THE SIEGE OF JANIRA PRIME',title:'The Siege of Janira Prime',cast:[...R.cast,'khazglar','james'],
 /* Khazglar, beaten on Mars, and James Brown fight as Croxian's officers and not for Hak */
 units:R.units.filter(u=>u.name!=='Khazglar').map(u=>u.name==='Croxian Mascar'?{...u,you:1,officers:['Khazglar','James Brown',...u.officers]}:u.name==='Hak Chompjak V'?{...u,officers:u.officers.filter(n=>n!=='James Brown')}:u),
 gear:BATTLES.ross.gear,cut:FLIP(R.cut),clockName:'Hak’s reinforcements arrive in',
 intro:['Terra Imperia holds Karribassa, Emperor Hak Chompjak’s window on Sol. Hak has rallied what is left of his guard at the refuge north of the palace, and the wanderer has come with him.',
  'You and Malia de Toro hold the Imperial forecourt together. Khazglar, beaten on Olympus Mons, has come to Karribassa with his hammer to fight under you, and James Brown has come to settle his oath with the wanderer.',
  'Hold the canal bridges, and break Hak Chompjak before his reinforcements reach Karribassa.'],
 victory:['Defeat Hak Chompjak V, Emperor of the Chompy Empire.'],defeat:['Croxian Mascar falls.','Hak’s reinforcements reach Karribassa.'],
 open:[['Hak Chompjak V','Karribassa, with me! We take back the forecourt.'],['you','Hold the forecourt. Nobody crosses the canal.']],
 epitaph:{croxian:['Croxian Mascar falls in the dust of the forecourt, and Karribassa is the Chompy Empire’s again.','Hak’s reinforcements pour over the canal bridges, and Terra Imperia loses Janira Prime.']}}))(SWAP('janira'));
/* Chapter 5: Mercury from the bunker. Croxian commands one of Hawthorne's armies, with Khazglar, James Brown, Malia and Orion under him,
   and the wanderer's alliance is the enemy. Beat its four leaders and the Traveller steps out inside Hawthorne's main camp: beat him to win.
   Hawthorne's speech and the cutscene are the 7A recordings */
BATTLES.mercuryC=(R=>{const MINE=['Khazglar','James Brown','Malia de Toro','Orion Mascar'],th=R.units.find(u=>u.name==='Thomas Hawthorne');
 return{...R,cast:[...R.cast,'croxian','khazglar','james','malia'],
 units:[...R.units.slice(0,R.units.indexOf(th)+1),
  {side:'b',army:'ti',name:'Croxian Mascar',rank:'General of Terra Imperia',pos:[th.pos[0]+.16,th.pos[1]+.08],model:'croxian',morale:7,troops:1.2,officers:MINE,you:1},
  ...R.units.slice(R.units.indexOf(th)+1).map(u=>u.name==='The Wanderer'?{...u,officers:u.officers.filter(n=>n!=='Croxian Mascar'&&!MINE.includes(n))}
   :u.name==='The Traveller'?{...u,star:1,pos:[th.pos[0],th.pos[1]-.12],morale:8,troops:1.2,late:{note:' has stepped out of the heat haze, inside Hawthorne’s main camp!',big:'THE TRAVELLER'}}:u)],
 bosses:['Darius Ancin','The Wanderer','Hak Chompjak V','Vishara Erisconos'],bossLast:'The Traveller',bossTheme:'assets/the_light_egg.mp3',
 /* the Grand Imperarch loses his nerve once the Traveller has spoken: he knows exactly who has come for him, and once he says it, the Traveller goes by Archamus */
 panic:{who:'Thomas Hawthorne',gap:4.5,reveal:{at:0,name:'Archamus'},lines:['No. No, no, no. Archamus. Not him. Anyone but him.',
  'I know that armour. I saw it once, a long time ago, and I prayed I would never see it again.',
  'They swore he was gone. They swore to me he would never come back to Sol!',
  'Seal the bunker! Get my shuttle ready! He has not come for the wanderer. He has come for me!',
  'Croxian, you do not understand what he is. Stop him. Whatever it costs, stop him!']},
 /* and once Hawthorne has lost his nerve, Archamus mocks him */
 mock:{lines:['Listen to him. The Grand Imperarch of Terra Imperia, calling for his shuttle like a child calling for its mother.',
  'You told them you crawled out of the rubble a hero, Thomas. I remember you crawling. I do not remember the hero.',
  'All those speeches about protecting your own. And here you are, hiding behind the last of them.',
  'Sol is yours, you said. Then come out of your bunker and hold it.',
  'Run if you like, Imperarch. I crossed the dark to find you. A shuttle will not take you far enough.']},
 bossWin:'Archamus falls in the ashes of Hawthorne’s camp. Whatever he walked out of the dark to do, he will not do it today.',
 gear:BATTLES.ross.gear,cut:FLIP(R.cut),clockName:'The bunker is overrun in',open:BATTLES.mercury.open,
 meet:{'The Traveller':['Four commanders, and you broke every one of them. I came all this way to stand beside the wanderer, and you have left me no one to stand beside.',
  'You do not know me, General. Nobody in Sol does. I walked out of the dark beyond your last star, and I have not stopped walking since.',
  'The wanderer was going to bring me to the Imperarch. Now I will have to find my own way in.',
  'Hawthorne sent you to the ice, to London, to Mars and to Karribassa. And here you are, guarding his door. Does he even know your name?',
  'Stand aside, Croxian Mascar, or fall where you stand. Either way, I am going through that door.']},
 intro:['The wanderer has gathered every enemy Terra Imperia ever made, and brought them to Mercury: Darius Ancin, Hak Chompjak, Vishara Erisconos and Josiah Williams II.',
  'Thomas Hawthorne commands what is left of his empire from a bunker in the Caloris Basin. One of its armies is yours, with Khazglar, James Brown, Malia de Toro and your father under you.',
  'Hold the Caloris Basin, and break the alliance’s four leaders before the bunker is overrun. Something else is out there in the heat haze. Be ready for it.'],
 victory:['Defeat Darius Ancin, the wanderer, Hak Chompjak V and Vishara Erisconos.','Then defeat the Traveller.'],defeat:['Croxian Mascar falls.','The bunker in the Caloris Basin is overrun.'],
 epitaph:{croxian:['Croxian Mascar falls on Mercury, defending the man who made him a general.','The alliance overruns the bunker, and the Imperarch’s war ends in the Caloris Basin.']}}})(SWAP('mercury'));
/* ---------- Croxian's Chapter 6: The Siege of Archiostal, 2126. Hawthorne takes the war to the Grek's garden station over Malana,
   where the Traveller came from. Am-Grek, High Hierarch of the Grek, holds the temple city; when he falls, Archamus comes down
   from his light, with The Light Egg. The station is drawn from NOSTRAVECTOR (worlds.js, ARCHIOSTAL) ---------- */
/* the Grek wardens drawn up behind their Hierarch, seen only once they are called in */
const GREKS=(z0,n=5)=>[...Array(n*2)].map((_,i)=>[i%3===1?'grekf':'grek',(i%n-(n-1)/2)*1.9,z0-((i/n)|0)*1.7,0,{men:1}]);
const GREK=n=>({side:'r',army:'ti',model:'grek',race:'grek',officers:[],...n});
BATTLES.archiostal={name:'THE SIEGE OF ARCHIOSTAL',title:'The Siege of Archiostal',when:'THE SANCTUM RING, ARCHIOSTAL, OVER MALANA, 2126 A.D.',set:'archiostal',clock:"30'00\"00",clockName:'The Grek fleet arrives in',place:'Archiostal',
 blue:'Terra Imperia',red:'The Grek Empire',lists:['Terra Imperia','The Grek Empire'],key:['Terra Imperia','Grek'],
 cast:['croxian','thomas','orion','malia','james','alexia','khazglar','charon','grek','grekf','traveller','trooper','apolinothanatus'],
 units:[
  /* Hawthorne commands the siege; Croxian leads his own company beside him */
  {side:'b',army:'ti',name:'Thomas Hawthorne',rank:'Grand Imperarch',pos:[0,.60],lead:1,model:'thomas',morale:8,troops:1.6,officers:['Orion Mascar','Malia de Toro','James Brown','Alexia Erisconos','Khazglar','Charon']},
  {side:'b',army:'ti',name:'Croxian Mascar',rank:'General of Terra Imperia',pos:[.07,.67],you:1,sub:'Thomas Hawthorne',model:'croxian',morale:7,troops:1.2,officers:[]},
  {side:'b',army:'ti',name:'Silas Brennan',rank:'Praetorian',pos:[-.26,.48],model:'trooper',morale:5,troops:1,officers:['Owen Harrow']},
  {side:'b',army:'ti',name:'Marcus Vale',rank:'Centurion',pos:[.28,.48],model:'trooper',morale:4,troops:.9,officers:['Tamsin Harrow']},
  {side:'b',army:'ti',name:'Octavia Rook',rank:'Optio',pos:[-.14,.78],model:'trooper',morale:4,troops:.85,officers:[]},
  {side:'b',army:'ti',name:'Lucan Ashby',rank:'Optio',pos:[.18,.80],model:'trooper',morale:4,troops:.8,officers:[]},
  /* the Grek: Am-Grek and the wardens of Archiostal. Am-Grek has no body of his own in this game yet, so he wears a warden's */
  GREK({name:'Am-Grek',rank:'High Hierarch of the Grek',pos:[0,-.55],lead:1,morale:8,troops:1.6}),
  /* Apolinothanatus, the Vector of Light (js/apolinothanatus.js): Archamus's nephew, who keeps the station in his care, and one of
     Archamus's command. Until Archamus comes down, he holds his uncle's place: unit info heads his row 'Archamus', with his name below */
  GREK({name:'Apolinothanatus',sub:'Archamus',rank:'Vector of Light',pos:[-.16,-.62],model:'apolinothanatus',morale:8,troops:.35}),
  GREK({name:'Ulmavek',rank:'Warden of Archiostal',pos:[-.30,-.40],morale:5,troops:1}),
  GREK({name:'Ossithar',rank:'Warden of Archiostal',pos:[.30,-.40],morale:5,troops:1}),
  GREK({name:'Kethrin',rank:'Warden of the Groves',pos:[-.58,-.16],model:'grekf',morale:4,troops:.9}),
  GREK({name:'Vorgaal',rank:'Warden of the Groves',pos:[.58,-.12],morale:4,troops:.9}),
  GREK({name:'Taravesh',rank:'Warden of the Spire',pos:[0,-.66],model:'grek',morale:5,troops:.9}),
  /* Archamus: he comes down from his light when Am-Grek falls */
  GREK({name:'Archamus',rank:'The Prime Good',pos:[0,-.72],model:'traveller',star:1,morale:9,troops:1.2,officers:['Apolinothanatus'],late:{note:' has come down from his light!',big:'ARCHAMUS'}})],
 beacons:[[-.40,-.48,0],[.40,-.48,0],[0,-.62,0],[-.72,.02,0],[.72,.10,0],[-.30,.82,1],[.30,.82,1]],
 bosses:['Am-Grek'],bossLast:'Archamus',bossTheme:'assets/the_light_egg.mp3',
 bossWin:'Archamus falls beneath his own Spire, and the gardens of Archiostal go quiet. The siege is over.',
 victory:['Defeat Am-Grek, High Hierarch of the Grek.','Then defeat Archamus.'],defeat:['Croxian Mascar falls.','The Grek fleet reaches Archiostal.'],
 intro:['On Mercury, the Traveller walked into Hawthorne’s camp, and Hawthorne knew him: Archamus, the god of the Grek. Now the Grand Imperarch has followed him home.',
  'Archiostal is the Grek’s garden station over Malana: forest, lawns and a winding river under a glass canopy, a temple city at its heart, and the Spire of Archamus above it all. Am-Grek, High Hierarch of the Grek, holds the temple city with the wardens of the station.',
  'Land at Dock Seven with Hawthorne, cross the gardens, and break Am-Grek before the Grek fleet arrives. Archamus will not stay in his light for long.'],
 gear:BATTLES.ross.gear,
 open:[['Thomas Hawthorne','Dock Seven is ours. Into the gardens. Nobody stops until we reach the Spire.'],['Am-Grek','Wardens of Archiostal! Hold the river!'],['you','Companies, with me. Through the groves.']],
 voice:{'Dock Seven is ours. Into the gardens. Nobody stops until we reach the Spire.':['archiostal_15',5.56,'thomas'],'Wardens of Archiostal! Hold the river!':['archiostal_16',3.63,'grek'],'Hierarch, fall back to Carax. You have held my gardens long enough. I will finish this.':['archiostal_17',8.12,'traveller'],'Thomas. Twice now you have come looking for me. On Mercury you ran from me. Here, there is nowhere to run.':['archiostal_18',8.91,'traveller'],'And Croxian Mascar, again. Come, then. Let us finish what we started on Mercury.':['archiostal_19',7.81,'traveller'],'Companies, with me. Through the groves.':['archiostal_20',3.08,'croxian']},
 meet:{'Archamus':['Hierarch, fall back to Carax. You have held my gardens long enough. I will finish this.',
  'Thomas. Twice now you have come looking for me. On Mercury you ran from me. Here, there is nowhere to run.',
  'And Croxian Mascar, again. Come, then. Let us finish what we started on Mercury.']},
 epitaph:{croxian:['Croxian Mascar falls in the gardens of Archiostal, far from the ice where his war began.','The Grek fleet comes out of the dark over Malana, and Terra Imperia’s dropships lift off from Dock Seven, empty.']},
 cardCam:{e:[[44,24,66],[34,19,54]],l:[0,12,-52]},
 scene:[['croxian',0,4,Math.PI],['thomas',-1.9,4.6,Math.PI-.2],['orion',1.9,4.6,Math.PI+.2],['grek',0,-5,0],...GREKS(-10)],
 cut:[
  {d:4.6,cam:WIDE(),wind:.3},
  {by:'thomas',foe:0,v:'archiostal_1',d:6.2,say:'He walked into my camp on Mercury. Now I am walking into his house.',cam:CU(-1.9,4.6,0,-5,{h:1.68}),card:{name:'THOMAS HAWTHORNE',rank:'Grand Imperarch of Terra Imperia'}},
  {by:'grek',foe:1,v:'archiostal_2',d:11.19,say:'You bring your war to a holy station, Imperarch. My ancestor held Archiostal against the Prime Evil himself. His blood does not yield.',cam:CU(0,-5,0,4,{h:1.86}),card:{name:'AM-GREK',rank:'High Hierarch of the Grek'}},
  {by:'croxian',foe:0,v:'archiostal_3',d:4.8,say:'Then we will see whose blood yields first.',cam:CU(0,4,0,-5,{h:1.76})},
  /* and Hawthorne, before the gate of a xeno god's own house, says at last everything he has believed since the rubble */
  {by:'thomas',foe:0,v:'archiostal_4',d:10.72,say:'Look at it. Gardens. Rivers. Glass. They built themselves a paradise up here while we dug our children out of the rubble.',cam:CU(-1.9,4.6,0,-5,{h:1.68,d:3.0,fov:30})},
  {by:'thomas',foe:0,v:'archiostal_5',d:7.59,say:'Not one of them came when London burned. Not one. And now they want to share our sky?',cam:CU(-1.9,4.6,0,-5,{h:1.68,d:2.4,fov:26}),zoom:[28,24]},
  {by:'thomas',foe:0,v:'archiostal_6',d:10.07,say:'I let them walk our streets. I let them sit in our Parliament. I smiled at every one of them. I am done smiling.',cam:CU(-1.9,4.6,0,-5,{h:1.68,d:2.0,fov:24,side:-.4}),zoom:[26,21],shake:.02},
  {by:'thomas',foe:0,v:'archiostal_7',d:10.3,say:'Humanity did not crawl out of that war to kneel beside lesser things. Sol is ours. Every star we can reach is ours.',cam:CU(-1.9,4.6,0,-5,{h:1.5,d:2.2,fov:28}),zoom:[30,22],zt:.5,shake:.03},
  {by:'thomas',foe:0,v:'archiostal_8',d:8.71,say:'Burn the groves. Burn the temples. When we leave this station, I want nothing of the Grek left on it but ash.',cam:CU(-1.9,4.6,0,-5,{h:1.68,d:1.6,fov:22}),zoom:[24,16],zt:.35,shake:.05,flash:'#ff2a2a',flashA:.4},
  /* Am-Grek answers him, calmly, and goes for where it hurts */
  {by:'grek',foe:1,v:'archiostal_9',d:5.34,say:'Why Malana, Imperarch? Was Sol not enough for you?',cam:CU(0,-5,0,4,{h:1.86,d:2.8,fov:28})},
  {by:'grek',foe:1,v:'archiostal_10',d:6.23,say:'More than fifty years old, and you still talk like a boy shouting at the rubble.',cam:CU(0,-5,0,4,{h:1.86,d:2.4,fov:26,side:-.4})},
  {by:'grek',foe:1,v:'archiostal_11',d:8.47,say:'Grow up, Thomas. Your war ended thirty years ago. You are the only one still fighting it.',cam:CU(0,-5,0,4,{h:1.86,d:2.2,fov:24}),zoom:[26,22]},
  {by:'grek',foe:1,v:'archiostal_12',d:8.55,say:'Look at the soldiers behind you. Are they loyal because they believe in you? Or do you not care about them at all?',cam:CU(0,-5,0,4,{h:1.86,d:2.0,fov:24,side:-.4}),zoom:[25,20]},
  {by:'grek',foe:1,v:'archiostal_13',d:7.19,say:'No. Of course you do not. Homo sapiens. Such selfish creatures.',cam:CU(0,-5,0,4,{h:1.86,d:1.7,fov:22}),zoom:[22,16],zt:.4},
  {by:'grek',foe:1,v:'archiostal_14',d:5,say:'Wardens of Archiostal! Close the gate!',cam:CU(0,-5,0,4,{h:1.86,fov:30}),men:1,hold:1.3}]};
const SPEAKERS={draven:'DRAVEN',ti:'TERRA IMPERIA',grek:'AM-GREK',traveller:'ARCHAMUS',zark:'LORD ZARK',croxian:'CROXIAN MASCAR',thomas:'THOMAS HAWTHORNE',orion:'ORION MASCAR',nico:'NICO BROWN',malia:'MALIA DE TORO',khazglar:'KHAZGLAR',charon:'CHARON',kizna:'KIZNA',james:'JAMES BROWN',hak:'HAK CHOMPJAK V',vishara:'VISHARA ERISCONOS',nyrexia:'NYREXIA ERISCONOS',alexia:'ALEXIA ERISCONOS',josiah2:'JOSIAH WILLIAMS II',wanderer:'THE WANDERER'};
/* ---------- Croxian's Chapter 7: The Siege of Carax, 2126. A three-way battle at the Grek capital, circling Sagittarius A*:
   Terra Imperia (blue) lands at the spaceport; the Grek Empire under Am-Grek and Archamus (red) holds the Bastion; and the
   Catharsis under Lord Zark (yellow) comes down in the east to take the Bastion for itself. Every army fights both of the others.
   Beat Am-Grek, Archamus and Lord Zark to take Carax, whoever strikes them down. The world is drawn from NOSTRAVECTOR (worlds.js, CARAX) ---------- */
const CATH=n=>({side:'y',army:'ti',model:'cathalien',race:'catharsis',officers:[],...n});
/* ---------- Chapter 7's opening: an epic battle, not one crowd in one place. Each army is filmed where it stands:
   Terra Imperia on the spaceport deck in the north, the Grek before the Bastion gate in the south, the Catharsis on their
   landing ground in the east, and the armies meet in the middle of the grand avenue. Positions are metres from the field's
   anchor; heights are above the ground where they stand (local). Every line is said in the order it always was ---------- */
/* ---------- Chapter 7's opening: an epic battle, not one crowd in one place. Each army is filmed where it stands:
   Terra Imperia on the spaceport deck in the north, the Grek before the Bastion gate in the south, the Catharsis on their
   landing ground in the east, and the armies meet in the middle of the grand avenue. Positions are metres from the field's
   anchor; heights are above the ground where they stand (local). Every line is said in the order it always was ---------- */
/* ---------- Chapter 7's opening: an epic battle, not one crowd in one place. Each army is filmed where it stands:
   Terra Imperia on the spaceport deck in the north, the Grek before the Bastion gate in the south, the Catharsis on their
   landing ground in the east, and the armies meet in the middle of the grand avenue. Positions are metres from the field's
   anchor; heights are above the ground where they stand (local). Every line is said in the order it always was ---------- */
/* ---------- Chapter 7's opening: an epic battle, not one crowd in one place. Each army is filmed where it stands:
   Terra Imperia on the spaceport deck in the north, the Grek before the Bastion gate in the south, the Catharsis on their
   landing ground in the east, and the armies meet in the middle of the grand avenue. Positions are metres from the field's
   anchor; heights are above the ground where they stand (local). Every line is said in the order it always was ---------- */
/* ---------- Chapter 7's opening: an epic battle, not one crowd in one place. Each army is filmed where it stands:
   Terra Imperia on the spaceport deck in the north, the Grek before the Bastion gate in the south, the Catharsis on their
   landing ground in the east, and the armies meet in the middle of the grand avenue. Positions are metres from the field's
   anchor; heights are above the ground where they stand (local). Every line is said in the order it always was ---------- */
const CARAX_CUT=(()=>{
 const TI=[0,151],GK=[0,-21],CT=[87,63],
  mv=(c,[dx,dz])=>[[c[0][0]+dx,c[0][1],c[0][2]+dz],[c[1][0]+dx,c[1][1],c[1][2]+dz],[c[2][0]+dx,c[2][1],c[2][2]+dz],[c[3][0]+dx,c[3][1],c[3][2]+dz],c[4]],
  SH=(x,z,fx,fz,{d=2.4,push=1.1,h=1.66,eye=0,fov=26,side=.45}={})=>{const dx=fx-x,dz=fz-z,l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l,sx=-uz*side,sz=ux*side;
   return[[x+ux*d+sx,h+eye+.1,z+uz*d+sz],[x+ux*(d-push)+sx*.7,h+eye*.6+.08,z+uz*(d-push)+sz*.7],[x,h-.04,z],[x,h-.02,z],fov]};
 /* the shots, in order; T[id] is when each one starts */
 const cut=[
  {id:'title',d:1.9,hold:.1,cam:[[7,15,27],[2,4.2,13],[0,7,-34],[0,2.4,-14],46],flash:'#ffffff',flashA:.9,flashT:.5,wind:1.7,slam:{name:'THE SIEGE OF CARAX',rank:'The Bastion, under the black sun'}},
  /* Terra Imperia, on the spaceport deck */
  {by:'thomas',foe:0,d:1.8,hold:.15,say:'Terra Imperia! Eyes on me!',cam:mv(SH(0,7.2,0,12,{d:2.8,push:1.4,h:1.68,eye:-.9,fov:30}),TI),zoom:[36,28]},
  {by:'thomas',foe:0,d:3.0,hold:.15,say:'Behind me stands the Bastion of Carax. The last thing the Grek have left in this galaxy.',cam:mv([[-9,2.3,10.4],[9,2.7,10.4],[-5,1.5,15.5],[5,1.5,15.5],40],TI)},
  {by:'thomas',foe:0,d:2.9,hold:.15,say:'We took their gardens. We took their sky. Tonight, we take their home.',cam:mv([[1.1,2.3,5.6],[.6,2.0,6.3],[0,1.5,12.5],[0,1.5,13],34],TI)},
  {d:1.1,hold:.05,glint:1,cam:mv(SH(-1.9,9.4,0,7.2,{d:1.7,push:.7,h:1.76,fov:24}),TI),snap:.4},
  {by:'thomas',foe:0,d:2.3,hold:.1,say:'Up the avenue! The Bastion is ours by nightfall!',cam:mv(SH(0,7.2,0,12,{d:2.0,push:.6,h:1.68,eye:-.3,fov:24}),TI),zoom:[30,19],zt:.3,shake:.035,flash:'#9fd0ff',flashA:.35},
  {id:'roar',by:'ti',foe:0,d:1.5,hold:.1,say:'For the Imperarch!',cam:mv([[0,.55,8.6],[0,.9,9.2],[0,2.6,15],[0,2.9,15],52],TI),shake:.09,flash:'#ffffff',flashA:.5},
  /* the charge: the legions pour off the deck and down the avenue, the dropships' guns firing over their heads */
  {id:'charge',d:2.6,hold:.05,cam:mv([[13,1.2,10],[13,1.5,-7],[3,1.3,12],[3,1.5,-5],44],TI),shake:.05,wind:1.6},
  /* the guns land on the Bastion */
  {id:'impact',d:1.7,hold:.05,cam:mv([[14,6,13],[11,5,9],[0,4,-12],[0,3,-11],42],GK),shake:.14,flash:'#ffb060',flashA:.45,wind:2},
  /* the Grek at their gate */
  {by:'grek',foe:1,d:2.3,hold:.1,say:'Wardens, to the walls! Carax does not fall twice!',cam:mv(SH(-2,-5,0,5,{d:2.6,push:1.0,h:1.86,eye:-.5,fov:28}),GK),shake:.05,flash:'#ff5040',flashA:.4},
  {id:'wait',by:'traveller',foe:1,d:3.2,hold:.15,say:'Wait. Do you feel that? Something else has come out of the dark.',cam:mv(SH(2,-5.4,0,5,{d:2.4,push:.45,h:2.0,fov:26}),GK)},
  /* the Catharsis come down out of the dark on their landing ground in the east */
  {id:'fall',d:1.5,hold:.05,cam:mv([[3,2.9,-2.2],[4.4,2.5,-1.2],[5,1.9,-1],[9,3.1,-1],40],CT),snap:.55,shake:.16,flash:'#ff2a2a',flashA:.6,wind:2},
  {by:'zark',foe:2,d:3.7,hold:.15,say:'Hierarch. Prime Good. Imperarch. All of you, in one place. How thoughtful.',cam:mv(SH(9,-1,0,-1,{d:5.6,push:1.7,h:3.3,eye:-1.7,fov:32}),CT),zoom:[38,28],shake:.05,slam:{name:'LORD ZARK',rank:'The Prime Evil'}},
  {by:'zark',foe:2,d:2.2,hold:.1,say:'And look who else has come home to Carax.',cam:mv(SH(9,-1,4,1.5,{d:3.6,push:.8,h:3.3,fov:24}),CT)},
  {by:'zark',foe:2,d:2.2,hold:.1,say:'Hello again, Sevirrus.',cam:mv(SH(9.4,2.2,4,0,{d:2.2,push:.5,h:1.72,fov:24}),CT),zoom:[30,19],zt:.35,shake:.03,slam:{name:'HAK CHOMPJAK V',rank:'Emperor of the Chompy Empire'}},
  {by:'hak',foe:2,d:2.3,hold:.1,say:'Shut up, Zark. That name stays buried.',cam:mv(SH(9.4,2.2,4,0,{d:1.7,push:.4,h:1.72,eye:-.25,fov:22}),CT),shake:.07,flash:'#ff2a2a',flashA:.4,snap:.3},
  {by:'draven',foe:2,d:4.0,hold:.15,say:'Buried? You threw it away. My prince never knelt to anyone. You knelt to everyone.',cam:mv(SH(8.2,-3.6,4,-2.4,{d:2.4,push:.9,h:1.74,eye:-.4,fov:28}),CT),zoom:[32,24],slam:{name:'DRAVEN',rank:'Disciple of Sevirrus'}},
  {by:'hak',foe:2,d:2.8,hold:.1,say:'Watch your tongue, disciple. That is my armour you are wearing.',cam:mv(SH(9.4,2.2,4,-1.5,{d:1.9,push:.5,h:1.72,fov:24}),CT)},
  {by:'draven',foe:2,d:1.7,hold:.1,say:'No. It is his.',cam:mv(SH(8.2,-3.6,4,-2.4,{d:1.6,push:.3,h:1.74,fov:22}),CT),zoom:[26,17],zt:.25,shake:.04,flash:'#ff2a2a',flashA:.3},
  {by:'zark',foe:2,d:2.4,hold:.15,say:'Enough. Save your knives for the Imperials.',cam:mv([[2.4,2.4,4.6],[2.9,2.6,3.6],[9,2.2,-.6],[9,2.4,-.8],40],CT)},
  /* the Catharsis charge west, fire falling ahead of them */
  {id:'cath',d:2.3,hold:.05,cam:mv([[5,1.5,-15],[-5,1.7,-15],[7,1.6,-5],[-3,1.8,-5],46],CT),shake:.08,flash:'#ff2a2a',flashA:.3,wind:1.8},
  /* three armies meet in the middle of the avenue */
  {id:'clash',d:2.0,hold:.05,cam:[[4.5,11,105],[3,7.5,98],[.5,1,84],[0,1,83],44],shake:.1,flash:'#ffffff',flashA:.35,wind:2},
  {id:'melee',d:1.5,hold:.05,cam:[[3.4,1.1,89.2],[2.4,1.4,88.4],[-1,1.2,84],[-1.3,1.3,84],30],snap:.35,shake:.12,flash:'#ff6a3a',flashA:.3},
  /* and Croxian, at the head of the second wave */
  {by:'croxian',foe:0,d:2.8,hold:.4,say:'Three armies, one tower. Companies, with me.',cam:mv([[-1.9,1.78,6.8],[-1.9,1.76,7.2],[-1.9,1.62,9.4],[-1.9,1.64,9.4],28],TI),flash:'#ffffff',flashA:.55,shake:.04},
  {id:'go',d:3.6,hold:1.0,cam:mv([[-5,2.0,14],[-3.5,3.4,-1],[-1.9,1.5,7],[-1,2.4,-60],42],TI),shake:.06,wind:1.8}];
 /* the recorded lines (assets/voice/carax_1 to carax_16, in the order they are said): each shot lasts at least as long as its line */
 {const VD=[3.24,6.84,6.43,4.52,1.65,4.83,4.68,7.81,3.24,2.77,3.71,7.89,4.91,2.51,3.97,4.99];let n=0;for(const c of cut)if(c.say){c.v='carax_'+(n+1);c.d=Math.max(c.d,VD[n]+.15);n++}}
 const T={};{let a=0;for(const c of cut){if(c.id)T[c.id]=a;a+=c.d+(c.hold||.55)}}

 /* who stands where */
 const sc=[],P=(id,[x,z],r,o)=>sc.push([id,x,z,r,o||{}]),A=([x,z],[dx,dz])=>[x+dx,z+dz];
 /* Terra Imperia on the deck: Hawthorne at the front, his generals in the aisle, two blocks of legionaries either side of it.
    The first wave charges on 'For the Imperarch!'; the second wave goes with Croxian at the end */
 P('thomas',A([0,7.2],TI),0);P('croxian',A([-1.9,9.4],TI),Math.PI,{run:[0,-46,T.go+.5,T.go+7.5]});P('orion',A([1.9,9.4],TI),Math.PI);
 P('malia',A([-1.9,11.6],TI),Math.PI-.1);P('james',A([1.9,11.6],TI),Math.PI+.1);
 for(let i=0;i<30;i++){const c=i%6,row=(i/6)|0,x=(c<3?-1:1)*(3.2+(c%3)*1.9),z=11.6+row*1.7;P('trooper',A([x,z],TI),Math.PI,{army:'ti',run:[0,-58,T.charge+row*.18,T.charge+9+row*.18]})}
 for(let i=0;i<12;i++){const c=i%6,row=(i/6)|0,x=(c<3?-1:1)*(3.2+(c%3)*1.9),z=21+row*1.7;P('trooper',A([x,z],TI),Math.PI,{army:'ti',run:[0,-52,T.go+.7+row*.2,T.go+8.5+row*.2]})}
 /* the Grek before the Bastion gate; two wardens in the front rank are thrown by the first shells */
 P('grek',A([-2,-5],GK),0);P('traveller',A([2,-5.4],GK),0);
 for(let i=0;i<14;i++){const n=7,x=(i%n-(n-1)/2)*1.9,z=-10-((i/n)|0)*1.7,hit=i===1?[T.impact+.35,-1.4,-3.2]:i===5?[T.impact+.95,1.2,-3.6]:null;P(i%3===1?'grekf':'grek',A([x,z],GK),0,hit?{fall:hit}:{})}
 /* the Catharsis on their landing ground: the four of them, with the brood in two blocks either side, who charge west */
 P('zark',A([9,-1],CT),-Math.PI/2);P('hak',A([9.4,2.2],CT),-Math.PI/2-.25);P('draven',A([8.2,-3.6],CT),-Math.PI/2+.3);P('vishara',A([10.6,-3.4],CT),-Math.PI/2+.15);
 for(let i=0;i<12;i++){const k=i%6,blk=(i/6)|0,x=12+(k%3)*1.9,z=(blk?6:-8.5)+((k/3)|0)*1.9;P('cathalien',A([x,z],CT),-Math.PI/2,{side:'y',run:[-60,0,T.cath+(k%3)*.15,T.cath+9+(k%3)*.15]})}
 /* the melee in the middle of the avenue: legionaries, wardens and brood, all fighting, some falling */
 const M=[0,84];
 for(let i=0;i<8;i++){const x=-5.6+i*1.6,z=2.4+(i%2)*.9;P('trooper',A([x,z],M),Math.PI+(i%3-1)*.2,{army:'ti',swing:[0,99,.62+(i%3)*.08],...(i===2?{fall:[T.melee+.5,0,2.6]}:i===6?{fall:[T.clash+1.2,.8,2.2]}:{})})}
 for(let i=0;i<7;i++){const x=-4.8+i*1.6,z=.6-(i%2)*.8;P(i%3===1?'grekf':'grek',A([x,z],M),(i%3-1)*.2,{swing:[0,99,.7+(i%2)*.1],...(i===3?{fall:[T.melee+.25,-.6,-2.8]}:i===0?{fall:[T.clash+.6,-1,-2.4]}:{})})}
 for(let i=0;i<6;i++){const x=7.2+(i%2)*1.5,z=-1.2+i*1.1;P('cathalien',A([x,z],M),-Math.PI/2+(i%3-1)*.25,{side:'y',swing:[0,99,.58+(i%2)*.1],...(i===1?{fall:[T.clash+1.5,2.6,.4]}:{})})}
 sc.local=1;

 /* the fire: shells and bolts, explosions with flash, ring, sparks and smoke, and the Catharsis' fire falling out of the sky */
 const booms=[],meteors=[],volleys=[],BLUE=[.55,.8,1.35],FIRE=[1.35,.62,.22],RED=[1.3,.28,.2],VIO=[1.15,.25,.6];
 const boom=(x,z,t,s=1,col=FIRE,y=0)=>booms.push({x,z,t,s,col,y});
 /* each volley: shots from one point to another, one every 'every' seconds between t0 and t1; each lands with an explosion */
 const volley=(x0,z0,x1,z1,t0,t1,every,side,y=6,speed=62,big=1,col=FIRE,spread=6)=>{let k=0;for(let t=t0;t<t1;t+=every,k++){const j=Math.sin(k*12.9898)*.5+.5,jj=Math.sin(k*78.233)*.5+.5,X1=x1+(j-.5)*spread*2,Z1=z1+(jj-.5)*spread,D=Math.hypot(X1-x0,Z1-z0)/speed;
  volleys.push({x0,z0,x1:X1,z1:Z1,y,t,D,side,big});boom(X1,Z1,t+D,big?1.1:.6,col,Math.max(0,y*.5*(1-j)))}};
 /* the dropships' guns: from the deck over the charge to the Bastion gate, and again for the second wave */
 for(const gx of[-14,14])volley(gx,A([0,29],TI)[1],0,-30.5,T.charge-.4,T.charge+2.6,.33,'b',7,64,1,FIRE,14);
 for(const gx of[-14,14])volley(gx,A([0,29],TI)[1],0,-30.5,T.go,T.go+3.6,.4,'b',7,64,1,FIRE,14);
 /* the shells that land while the camera is on the gate */
 for(let i=0;i<7;i++)boom(-12+i*4,-29.5-(i%3)*1.1,T.impact+.1+i*.22,1.3,FIRE,i%2?7:1.5);
 for(let i=0;i<4;i++)boom(-9+i*6,-31.5,T.impact+1.9+i*.6,1.1,FIRE,4+i%2*4);
 /* the wardens fire back up the avenue */
 volley(-4,-31,0,40,T.impact+.4,T.wait,.28,'r',1.4,58,0,RED,10);
 /* the Catharsis' fire: out of the dark onto their landing ground, then ahead of their charge */
 for(let i=0;i<6;i++)meteors.push({x:CT[0]+14+(i%3)*5,z:CT[1]-12+i*4.5,t:T.fall+.2+i*.2,col:VIO});
 for(let i=0;i<7;i++)meteors.push({x:CT[0]+2-i*2.2,z:CT[1]-10+(i%2)*4,t:T.cath+.25+i*.3,col:VIO});
 /* the melee: guns from all three sides, shells landing round it */
 volley(-2,110,0,80,T.clash-.6,T.melee+1.5,.22,'b',1.6,60,0,BLUE,8);volley(0,30,0,90,T.clash-.6,T.melee+1.5,.3,'r',1.6,60,0,RED,8);volley(40,84,4,84,T.clash-.6,T.melee+1.5,.35,'y',1.6,60,0,VIO,6);
 for(let i=0;i<8;i++)boom(-12+((i*7)%22),72+((i*5)%9),T.clash+.15+i*.27,1.2,i%3===2?VIO:FIRE,i%2?2:0);
 /* far down the avenue, the battle the second wave runs into */
 for(let i=0;i<9;i++)boom(-10+((i*9)%20),84+((i*7)%12),T.go+.4+i*.45,1.6,i%3?FIRE:VIO,1);

 const fx=ct=>{const F=[],B=[];
  for(const v of volleys){const a=ct-v.t;if(a>=0&&a<v.D){const k=a/v.D,dx=v.x1-v.x0,dz=v.z1-v.z0;B.push({x:v.x0+dx*k,z:v.z0+dz*k,y:v.y,vx:dx/v.D,vz:dz/v.D,side:v.side,big:v.big})}
   else if(a>=0&&a<.12)F.push({kind:'flash',x:v.x0,z:v.z0,y:v.y,s:.9,col:[1.4,1.1,.7],t:a,life:.12})}
  for(const m of meteors){const a=ct-m.t;if(a>=-.7&&a<0)F.push({kind:'meteor',x:m.x,z:m.z,y:0,col:m.col,t:a+.7,life:.7})}
  for(const e of booms.concat(meteors.map(m=>({x:m.x,z:m.z,t:m.t,s:1.5,col:m.col,y:0})))){const a=ct-e.t;if(a<0||a>1.2)continue;
   if(a<.35)F.push({kind:'flash',x:e.x,z:e.z,y:e.y+.6,s:e.s*2.4,col:e.col,t:a,life:.35});
   if(a<.5)F.push({kind:'glow',x:e.x,z:e.z,y:e.y+.8,s:e.s*4,col:e.col,t:a,life:.5});
   if(a<.6&&e.y<1)F.push({kind:'ring',x:e.x,z:e.z,y:0,r:e.s*3.4,col:e.col,t:a,life:.6});
   if(a<.8)for(let i=0;i<9;i++){const q=i*2.399+e.x,sp=4+(i%3)*2;F.push({kind:'spark',x:e.x+Math.sin(q)*sp*a,z:e.z+Math.cos(q)*sp*a,y:e.y+.5+(5+(i%4))*a-4.9*a*a,s:.16*e.s,col:e.col,t:a,life:.8})}
   for(let i=0;i<5;i++){const q=i*1.7+e.z;F.push({kind:'puff',x:e.x+Math.sin(q)*.9*e.s,z:e.z+Math.cos(q)*.9*e.s,y:e.y+.4+i*.2,s:e.s*1.3,t:a,life:1.2})}}
  return{fx:F,bolts:B}};
 sc.fx=fx;
 return{scene:sc,cut}})();
BATTLES.carax={name:'THE SIEGE OF CARAX',title:'The Siege of Carax',when:'THE BASTION OF CARAX, ORBITING SAGITTARIUS A*, 2126 A.D.',set:'carax',clock:"30'00\"00",clockName:'The Catharsis takes the Bastion in',place:'Carax',
 blue:'Terra Imperia',red:'Grek-HFOS',yellow:'Chompy-Catharsis',lists:['Terra Imperia','Grek-HFOS','Chompy-Catharsis'],key:['Terra Imperia','Grek-HFOS','Chompy-Catharsis'],
 cast:['croxian','thomas','orion','malia','james','alexia','khazglar','charon','grek','grekf','traveller','darius','josiah2','nico','zark','cathalien','draven','hak','chompy','chompyf','vishara','nyrexia','erisian','erisianf','timpur','tared','trooper','tyrotaronus'],
 units:[
  /* the stars: Hawthorne, Am-Grek and Lord Zark lead their armies; Archamus, Darius Ancin, Hak Chompjak V and Vishara Erisconos carry one of their own.
     On the other side, only the player can harm a commander with a star */
  /* Terra Imperia: Hawthorne commands, Croxian leads his own company */
  {side:'b',army:'ti',name:'Thomas Hawthorne',rank:'Grand Imperarch',pos:[0,.62],lead:1,model:'thomas',morale:8,troops:1.6,officers:['Orion Mascar','Malia de Toro','James Brown','Alexia Erisconos','Khazglar','Charon']},
  {side:'b',army:'ti',name:'Croxian Mascar',rank:'General of Terra Imperia',pos:[.07,.69],you:1,sub:'Thomas Hawthorne',model:'croxian',morale:7,troops:1.2,officers:[]},
  {side:'b',army:'ti',name:'Silas Brennan',rank:'Praetorian',pos:[-.24,.52],model:'trooper',morale:5,troops:1,officers:['Owen Harrow']},
  {side:'b',army:'ti',name:'Marcus Vale',rank:'Centurion',pos:[.26,.52],model:'trooper',morale:4,troops:.9,officers:['Tamsin Harrow']},
  {side:'b',army:'ti',name:'Octavia Rook',rank:'Optio',pos:[-.12,.80],model:'trooper',morale:4,troops:.85,officers:[]},
  /* Grek-HFOS: the Grek and the Human Federation of Sol. Am-Grek holds the Bastion with his wardens; Archamus holds the Temple;
     Darius Ancin brings the Federation, with Josiah Williams II and Nico Brown */
  GREK({name:'Am-Grek',rank:'High Hierarch of the Grek',pos:[0,-.62],lead:1,morale:8,troops:1.6,officers:['Ulmavek','Ossithar','Taravesh']}),
  GREK({name:'Ulmavek',sub:'Am-Grek',rank:'Warden of Carax',pos:[-.20,-.44],morale:5,troops:1}),
  GREK({name:'Ossithar',sub:'Am-Grek',rank:'Warden of Carax',pos:[.22,-.46],morale:5,troops:1}),
  GREK({name:'Taravesh',sub:'Am-Grek',rank:'Warden of the Temple',pos:[-.46,-.12],model:'grek',morale:5,troops:.9}),
  GREK({name:'Archamus',rank:'The Prime Good',pos:[-.34,-.30],model:'traveller',star:1,morale:9,troops:1.3}),
  {side:'r',army:'fed',name:'Darius Ancin',rank:'President of the Federation',star:1,pos:[.36,-.34],model:'darius',morale:7,troops:1.2,officers:['Josiah Williams II','Nico Brown']},
  /* Chompy-Catharsis: Lord Zark and his broods, down from their shard-ships in the east; Hak Chompjak V with the sons of Arixal; Vishara Erisconos with Nyrexia;
     Timpur IV with four officers of the Republic of Timpur */
  CATH({name:'Lord Zark',rank:'The Prime Evil',pos:[.72,-.04],lead:1,model:'zark',morale:9,troops:2.2,officers:['Draven','Tyrotaronus','Brood of Xonexi','Brood of the Hollow','Brood of the Black Sun','Brood of the Membrane','Brood of the Shard-Ships','Brood of Tallax IV','Brood of the Core']}),
  /* Draven, the disciple of Sevirrus, in the Armor of Lord Sevirrus (assets/draven.js), is Zark's second: first of his officers, so he takes Zark's force if Zark falls */
  CATH({name:'Draven',sub:'Lord Zark',rank:'Disciple of Sevirrus',pos:[.80,.04],model:'draven',morale:7,troops:1.4}),
  /* Tyrotaronus, the Vector of Neutrality (js/tyrotaronus.js), has come with his father, with a few of the broods; no lines of his own here,
     only one of his combat quotes when he is met. Second of Zark's officers: once Zark and Draven are down, the force is his */
  CATH({name:'Tyrotaronus',sub:'Lord Zark',rank:'Vector of Neutrality',pos:[.84,-.14],model:'tyrotaronus',morale:8,troops:.3}),
  /* two broods answer to no one but themselves */
  CATH({name:'Brood of Ulmira',rank:'Catharsis Broodlord',pos:[.56,.10],morale:6,troops:1.4}),
  CATH({name:'Brood of Tallax',rank:'Catharsis Broodlord',pos:[.58,-.22],morale:6,troops:1.4}),
  CATH({name:'Brood of Xonexi',sub:'Lord Zark',rank:'Catharsis Spawn',pos:[.80,.18],morale:5,troops:1.2}),
  /* more broods pour out of the shard-ships: the Catharsis comes in waves, and there are many of them */
  CATH({name:'Brood of the Hollow',sub:'Lord Zark',rank:'Catharsis Spawn',pos:[0.48,0.24],morale:5,troops:1.3}),
  CATH({name:'Brood of the Black Sun',sub:'Lord Zark',rank:'Catharsis Spawn',pos:[0.46,-0.1],morale:5,troops:1.3}),
  CATH({name:'Brood of the Membrane',sub:'Lord Zark',rank:'Catharsis Spawn',pos:[0.5,-0.36],morale:5,troops:1.2}),
  CATH({name:'Brood of the Shard-Ships',sub:'Lord Zark',rank:'Catharsis Spawn',pos:[0.9,-0.08],morale:5,troops:1.2}),
  CATH({name:'Brood of Tallax IV',sub:'Lord Zark',rank:'Catharsis Spawn',pos:[0.88,0.4],morale:5,troops:1.1}),
  CATH({name:'Brood of the Core',sub:'Lord Zark',rank:'Catharsis Spawn',pos:[0.66,-0.44],morale:5,troops:1.2}),

  {side:'y',army:'ti',name:'Hak Chompjak V',rank:'Emperor of the Chompy Empire',star:1,pos:[.64,.32],model:'hak',morale:7,troops:1.2,officers:['Kiv Chompjak','Zhar Chompjak','Ulma Chompjak']},
  /* and Eris: Vishara Erisconos, with her sister Nyrexia and the oathsworn of her court */
  {side:'y',army:'ti',name:'Vishara Erisconos',rank:'Matriarch of Eris',star:1,pos:[.82,-.30],model:'vishara',morale:7,troops:1.1,officers:['Nyrexia Erisconos','Corvane Ithe','Isolde Vrenn','Ilsa Dorne','Thaddar Vey']},
  {side:'y',army:'ti',name:'Corvane Ithe',sub:'Vishara Erisconos',rank:'Oathsworn of Eris',pos:[.92,-.20],model:'erisian',morale:5,troops:1,officers:[]},
  {side:'y',army:'ti',name:'Isolde Vrenn',sub:'Vishara Erisconos',rank:'Oathsworn of Eris',pos:[.92,-.42],model:'erisianf',morale:5,troops:.95,officers:[]},
  {side:'y',army:'ti',name:'Ilsa Dorne',sub:'Vishara Erisconos',rank:'Frost Warden of Eris',pos:[.80,-.54],model:'erisianf',morale:4,troops:.9,officers:[]},
  {side:'y',army:'ti',name:'Thaddar Vey',sub:'Vishara Erisconos',rank:'Frost Warden of Eris',pos:[.72,-.62],model:'erisian',morale:4,troops:.9,officers:[]},
  /* and Timpur IV, First Consul of the Republic of Timpur, north of Hak, with four of the Republic's own as his sub officers. Their soldiers are
     Timpur Soldiers (Taredesibans, assets/tared.js); his body, style and lines are set up in js/hak.js. Listed last, so the units above keep their
     place in the order that decides when each one marches and on whom */
  {side:'y',army:'timpur',race:'timpur',name:'Timpur IV',rank:'First Consul of the Republic of Timpur',pos:[.74,.50],model:'timpur',morale:7,troops:1.1,officers:['Legate Isharo','Legate Veyren','Tribune Kassial','Tribune Omeyra']},
  {side:'y',army:'timpur',race:'timpur',name:'Legate Isharo',sub:'Timpur IV',rank:'Legate of the Republic',pos:[.84,.58],model:'tared',morale:5,troops:1,officers:[]},
  {side:'y',army:'timpur',race:'timpur',name:'Legate Veyren',sub:'Timpur IV',rank:'Legate of the Republic',pos:[.62,.58],model:'tared',morale:5,troops:1,officers:[]},
  {side:'y',army:'timpur',race:'timpur',name:'Tribune Kassial',sub:'Timpur IV',rank:'Tribune of the Republic Guard',pos:[.80,.64],model:'tared',morale:4,troops:.9,officers:[]},
  {side:'y',army:'timpur',race:'timpur',name:'Tribune Omeyra',sub:'Timpur IV',rank:'Tribune of the Republic Guard',pos:[.66,.44],model:'tared',morale:4,troops:.9,officers:[]}],
 beacons:[[-.40,-.48,0],[.36,-.50,0],[0,-.80,0],[.62,.20,2],[.70,-.26,2],[.86,.04,2],[-.30,.80,1],[.30,.80,1],[-.70,.30,1]],
 bosses:['Am-Grek','Archamus','Darius Ancin','Lord Zark','Hak Chompjak V','Vishara Erisconos'],bossWin:'Every leader of Grek-HFOS and Chompy-Catharsis has fallen. The Bastion of Carax belongs to Terra Imperia.',
 victory:['Defeat Am-Grek, Archamus and Darius Ancin of Grek-HFOS.','Defeat Lord Zark, Hak Chompjak V and Vishara Erisconos of Chompy-Catharsis.','The two alliances fight each other as well as you.'],defeat:['Croxian Mascar falls.','The Catharsis takes the Bastion.'],
 intro:['Archiostal has fallen. What is left of the Grek has run home to Carax, their capital, circling the black hole at the heart of the galaxy. Am-Grek holds the Bastion, and Archamus stands with him.',
  'Darius Ancin has brought the Human Federation of Sol to stand with them. And Hawthorne is not the only one who has come for the Bastion: Lord Zark, the Prime Evil, has come out of the core with the Catharsis, and Hak Chompjak V, Vishara Erisconos and Timpur IV, First Consul of the Republic of Timpur, march with him.',
  'Three armies, one fortress. Land at the spaceport, march up the grand avenue, and bring down every leader of Grek-HFOS and Chompy-Catharsis. The two alliances will tear at each other as hard as at you.'],
 gear:BATTLES.ross.gear,
 open:[['Thomas Hawthorne','Up the avenue! The Bastion is ours by nightfall.'],['Am-Grek','Wardens, to the Bastion! Carax does not fall twice!'],['Lord Zark','Kneel, Hierarch. You knelt to me once before.'],['you','Two armies against us. Good. Companies, with me.']],
 cutMusic:'assets/music/carax.mp3',
 voice:{'Up the avenue! The Bastion is ours by nightfall.':['carax_17',4.44,'thomas'],'Wardens, to the Bastion! Carax does not fall twice!':['carax_18',5.49,'grek'],'Kneel, Hierarch. You knelt to me once before.':['carax_19',6.19,'zark'],'Two armies against us. Good. Companies, with me.':['carax_20',5.15,'croxian'],'Croxian Mascar. Hawthorne’s good dog. I have eaten better generals than you.':['carax_21',7.31,'zark'],'You took my gardens, Croxian. You will not take my people’s home.':['carax_22',5.88,'traveller']},
 meet:{'Lord Zark':'Croxian Mascar. Hawthorne’s good dog. I have eaten better generals than you.','Archamus':'You took my gardens, Croxian. You will not take my people’s home.'},
 epitaph:{croxian:['Croxian Mascar falls on the grand avenue of Carax, under the black sun.','Lord Zark climbs the Bastion of Carax, and the Catharsis holds the heart of the galaxy.']},
 cardCam:{e:[[40,26,70],[32,21,58]],l:[0,16,-54]},
 scene:CARAX_CUT.scene,
 cut:CARAX_CUT.cut};

/* ---------- Free mode at Archiostal and Carax: one battle for each army, the chosen army on the player's side (blue).
   SIDE(R,L,o) makes side L (r or y) the player's: it trades places with blue, colours, names and beacons with it. The campaign's
   words for Croxian are left out; the victory names the other armies' leaders ---------- */
const SIDE=(R,L,o={})=>{const sw=x=>x===L?'b':x==='b'?L:x,IX={b:0,r:1,y:2},BI={r:0,b:1,y:2},IB=['r','b','y'],nm={b:R.blue,r:R.red,y:R.yellow};
 return{...R,blue:nm[sw('b')],red:nm[sw('r')],...(R.yellow?{yellow:nm[sw('y')]}:{}),lists:['b','r','y'].filter(x=>nm[x]).map(x=>R.lists[IX[sw(x)]]),key:['b','r','y'].filter(x=>nm[x]).map(x=>R.key[IX[sw(x)]]),
  units:R.units.map(u=>({...u,side:sw(u.side),you:0})).sort((a,b)=>IX[a.side]-IX[b.side]),beacons:R.beacons.map(([x,z,b])=>[x,z,BI[sw(IB[b])]]),
  open:null,meet:{},epitaph:null,cut:null,foe:0,approach:null,...o}};
const FREEB=R=>({...R,units:R.units.map(u=>({...u,you:0})),open:null,meet:{},epitaph:null});
BATTLES.archiostal_ti=FREEB({...BATTLES.archiostal,defeat:['You fall.','The Grek fleet reaches Archiostal.']});
BATTLES.archiostal_grek=SIDE(BATTLES.archiostal,'r',{units:SIDE(BATTLES.archiostal,'r').units.map(u=>u.name==='Archamus'?{...u,late:undefined}:u),
 bosses:['Thomas Hawthorne'],bossLast:null,bossTheme:null,bossWin:'Thomas Hawthorne falls in the gardens of Archiostal, and Terra Imperia’s siege breaks.',
 victory:['Defeat Thomas Hawthorne, Grand Imperarch of Terra Imperia.'],defeat:['You fall.','Hawthorne’s reinforcements land at Dock Seven.'],clockName:'Hawthorne’s reinforcements land in',
 intro:['Terra Imperia has followed Archamus home. Thomas Hawthorne has landed at Dock Seven with his generals, and his legions are marching into the gardens of Archiostal.',
  'You hold the station with Am-Grek, High Hierarch of the Grek, and the wardens of Archiostal. Archamus has come down from his light to stand with you.',
  'Hold the river and the groves, and break Hawthorne before his reinforcements land.']});
BATTLES.carax_ti=FREEB({...BATTLES.carax,defeat:['You fall.','The Catharsis takes the Bastion.']});
BATTLES.carax_fed=SIDE(BATTLES.carax,'r',{bosses:['Thomas Hawthorne','Lord Zark','Hak Chompjak V','Vishara Erisconos'],
 bossWin:'Terra Imperia and the Catharsis are broken. The Bastion of Carax still belongs to the Grek.',
 victory:['Defeat Thomas Hawthorne of Terra Imperia.','Defeat Lord Zark, Hak Chompjak V and Vishara Erisconos of Chompy-Catharsis.','The other two armies fight each other as well as you.'],
 defeat:['You fall.','The Catharsis takes the Bastion.'],
 intro:['Terra Imperia has come for Carax, the Grek capital circling the black hole at the heart of the galaxy. You stand with Am-Grek, Archamus and the Human Federation of Sol under Darius Ancin.',
  'From the east, Lord Zark has come out of the core with the Catharsis, and Hak Chompjak V, Vishara Erisconos and Timpur IV, First Consul of the Republic of Timpur, march with him.',
  'Hold the Bastion against both of them. Break Hawthorne, and break the Catharsis.']});
BATTLES.carax_cath=SIDE(BATTLES.carax,'y',{bosses:['Thomas Hawthorne','Am-Grek','Archamus','Darius Ancin'],
 bossWin:'Terra Imperia and Grek-HFOS are broken. The Catharsis climbs the Bastion of Carax.',
 victory:['Defeat Thomas Hawthorne of Terra Imperia.','Defeat Am-Grek, Archamus and Darius Ancin of Grek-HFOS.','The other two armies fight each other as well as you.'],
 defeat:['You fall.','Terra Imperia’s fleet reaches Carax.'],clockName:'Terra Imperia’s fleet arrives in',
 intro:['The Catharsis has come out of the core. Lord Zark wants the Bastion of Carax, the heart of the galaxy, and Hak Chompjak V, Vishara Erisconos and Timpur IV, First Consul of the Republic of Timpur, march with him.',
  'The Grek hold the Bastion with the Human Federation of Sol, and Terra Imperia is landing at the spaceport to take it from them.',
  'Take the Bastion. Break Hawthorne, and break Grek-HFOS, before Terra Imperia’s fleet arrives.']});

/* ---------- ORION MASCAR'S CAMPAIGN. Chapters 1 to 4 are the Orion repo's war (2090-2094): its characters, its battlefields and its
   recorded lines (assets/voice: orion90_, warden_, dover_, normandy_ and kaliningrad_, numbered as the repo's recordings).
   Chapters 5 and 6 are the Wanderer's New London and Janira Prime from where Orion stood; then the wanderer decides Croxian's fate
   once more: 7A, Croxian lives and Orion fights beside the wanderer against Hawthorne on Mercury; 7B, he turns on everyone, and 8B takes him to Carax ---------- */
SPEAKERS.orionY=SPEAKERS.orionE='ORION MASCAR';SPEAKERS.thomasY='THOMAS HAWTHORNE';SPEAKERS.talina=SPEAKERS.talinaP='TALINA ALVAREZ';SPEAKERS.ines='INÉS ALVAREZ';
SPEAKERS.hawthorneC='THOMAS HAWTHORNE';SPEAKERS.warden='IRON WARDEN';SPEAKERS.hunter='THE HUNTER';SPEAKERS.radio='BRITISH COMMAND';SPEAKERS.pact='THE PACT';
const BC=n=>({side:'b',army:'bc',officers:[],...n}),PACT=n=>({side:'r',army:'pact',model:'trooper',officers:[],...n});
/* the Pact's soldiers drawn up behind their commander, and British Command's behind Orion */
const PRANKS=(z0,n=5)=>RANKS(z0,n).map(([m,x,z,r])=>[m,x,z,r,{men:1,army:'pact',side:'r'}]),
 BRANKS=(z0,n=4)=>RANKS(-z0,n).map(([m,x,z])=>[m,x,-z,Math.PI,{men:1,army:'bc'}]);
/* a battle's own recordings: the words as written, the file in assets/voice, its length, and whose voice it is (battle.js voiceOf) */
const VO=(...L)=>Object.fromEntries(L.map(([t,f,d,m])=>[t,[f,d,m]]));
const YOUNG_GEAR={weapon:'Thermal sabre',about:'British Command issue, in the hand of a twenty-one-year-old commander: quick cuts, a thrust that throws a wave of light, and a wheel of blades.',stats:[['Attack',.70],['Reach',.60],['Speed',.68],['Defence',.62]]},
 EYE_GEAR={weapon:'Thermal sabre',about:'One eye fewer and a war older: heavier cuts, a thrust that throws a wave of light, and a wheel of blades.',stats:[['Attack',.76],['Reach',.60],['Speed',.62],['Defence',.70]]},
 ORION_GEAR={weapon:'Energy sword',about:'His thermal sabre, a blade of light: quick one-handed cuts, a thrust that throws a wave of light, and a wheel of blades in every direction.',stats:[['Attack',.76],['Reach',.62],['Speed',.6],['Defence',.74]]};
/* New London in 2090 is the same city, staged on the battlefield itself for its cutscenes, with no transport waiting (worlds.js, london90) */

/* Chapter 1: The Battle of New London, November 2090. The dropship is down, and only Orion and his apprentice are left */
BATTLES.london90={name:'THE BATTLE OF NEW LONDON',title:'The Battle of New London',when:'NEW LONDON, NOVEMBER 2090 A.D.',set:'london90',clock:"30'00\"00",clockName:'The Pact fleet crosses the Channel in',place:'New London',
 blue:'British Command',red:'Sino-Russian Pact',lists:['British Command','The Pact'],key:['British Command','The Pact'],
 cast:['orionY','thomasY','warden','trooper'],
 units:[
  BC({name:'Orion Mascar',rank:'Commander of British Command',pos:[-.12,.74],lead:1,you:1,model:'orionY',morale:6,troops:.45}),
  BC({name:'Thomas Hawthorne',rank:'Apprentice of British Command',pos:[-.05,.80],sub:'Orion Mascar',model:'thomasY',morale:4,troops:.35}),
  PACT({name:'Iron Warden',rank:'Last Sentinel of the Sino-Russian Pact',pos:[-.09,-.06],lead:1,model:'warden',morale:8,troops:1.5,officers:['Mikhail Orlov','Pyotr Antonov']}),
  PACT({name:'Konstantin Zaitsev',rank:'Pact Colonel',pos:[.40,.22],morale:5,troops:1}),
  PACT({name:'Dmitri Volkov',rank:'Pact Major',pos:[-.52,.30],morale:5,troops:.95}),
  PACT({name:'Boris Fedorov',rank:'Pact Captain',pos:[.32,-.26],morale:4,troops:.9}),
  PACT({name:'Arkady Belov',rank:'Pact Sergeant',pos:[-.42,-.28],morale:4,troops:.85})],
 beacons:[[-.62,.62,1],[.50,.72,1],[.55,.34,0],[-.60,.24,0],[.40,-.20,0],[-.30,.06,0]],
 victory:['Defeat the Iron Warden.'],defeat:['Orion Mascar falls.','The Pact fleet crosses the Channel.'],
 leadWin:'The Iron Warden lies in pieces across Parliament Square. For the first time in ten years, New London breathes.',
 intro:['For ten years the Third World War has burned. Since 2080 the United States has fought the combined might of China and Russia, and Britain stood with America. When the Pact’s war machines crossed the Channel, London fell in a single night.',
  'British Command sent its youngest commander to break the siege: you, Orion Mascar, twenty-one years old, with your apprentice Thomas Hawthorne, sixteen. Your dropship never reached the line. Now only the two of you remain.',
  'Light the beacons so Command knows you are alive, fight through the Pact’s patrols, and bring down the Iron Warden in Parliament Square.'],
 gear:YOUNG_GEAR,
 open:[['Thomas Hawthorne','There’s a signal beacon right here. Light it and Command will know we’re still breathing.'],['Iron Warden','The Red Sun and the Bear have united under one banner.'],['you','Stay behind me, Tom. Just like training.']],
 meet:{'Iron Warden':['Intruder. London belongs to the Sino-Russian Pact now.','Your commanders send children to die.']},
 fall:{'Iron Warden':'Impossible… the Pact… is eternal…'},
 voice:VO(['There’s a signal beacon right here. Light it and Command will know we’re still breathing.','orion90_3',4.75,'thomasY'],
  ['The Red Sun and the Bear have united under one banner.','warden_3',3.71,'warden'],['Intruder. London belongs to the Sino-Russian Pact now.','warden_1',4.75,'warden'],
  ['Your commanders send children to die.','warden_2',3.0,'warden'],['Impossible… the Pact… is eternal…','warden_7',3.71,'warden'],
  ['Ten years of war won’t end tonight, Tom. But tonight, London breathes.','orion90_15',5.64,'orionY'],
  /* young Orion's own lines: his opening order, and what he says in the fight */
  ['Stay behind me, Tom. Just like training.','orion90_19',2.69,'orionY']),
 epitaph:{orionY:['Orion Mascar falls in Parliament Square. The Iron Warden stands over him, and New London stays dark.','The Pact fleet crosses the Channel. Somewhere over the Atlantic, the Americans turn back.']},
 cardCam:{e:[[30,14,40],[24,11,32]],l:[-14,6,-10]},
 scene:[['orionY',0,4,Math.PI],['thomasY',1.7,4.8,Math.PI+.25],['warden',0,-8,0],...PRANKS(-13)],
 cut:[
  {d:4.2,cam:WIDE(18,6,46),wind:.8},
  {by:'thomasY',foe:0,v:'orion90_1',d:6.92,say:'Commander! Orion — you’re awake. The dropship’s gone. The whole squad... it’s just us now.',cam:CU(1.7,4.8,0,-8,{h:1.68}),card:{name:'THOMAS HAWTHORNE',rank:'Apprentice of British Command'}},
  {by:'orionY',foe:0,v:'orion90_2',d:7.39,say:'Then we finish the job, Tom. British Command sent us to break this siege, and the Iron Warden still holds the cathedral.',cam:CU(0,4,0,-8,{h:1.74}),card:{name:'ORION MASCAR',rank:'Commander of British Command'}},
  {d:1.4,cam:[[0,1.2,-1],[0,1.6,-2.4],[0,3.2,-8],[0,3.3,-8],38],snap:.5,shake:.08,flash:'#ff4030',flashA:.4},
  {by:'warden',foe:1,v:'warden_1',d:4.75,say:'Intruder. London belongs to the Sino-Russian Pact now.',cam:CU(0,-8,0,4,{h:3.1,d:4.6,fov:32}),zoom:[36,28],slam:{name:'IRON WARDEN',rank:'Last Sentinel of the Sino-Russian Pact'},men:1},
  {by:'orionY',foe:0,v:'orion90_11',d:7.31,say:'Iron Warden. Ten years of war, and you’re all that stands between London and the dawn. Not for long.',cam:CU(0,4,0,-8,{h:1.74,fov:30}),men:2,hold:1.3}],
 /* after the battle: the Warden down, and its core */
 after:[
  {by:'thomasY',foe:0,v:'orion90_14',d:2.85,say:'...It’s down. We actually did it.',cam:CU(1.7,4.8,0,-8,{h:1.68})},
  {by:'orionY',foe:0,v:'orion90_15',d:5.64,say:'Ten years of war won’t end tonight, Tom. But tonight, London breathes.',cam:CU(0,4,1.7,4.8,{h:1.74})},
  {by:'thomasY',foe:0,v:'orion90_16',d:4.36,say:'Then let’s light every beacon we’ve got. Let the whole city see it.',cam:CU(1.7,4.8,0,4,{h:1.68})},
  {by:'radio',foe:0,v:'orion90_17',d:8.28,say:'British Command to Commander Mascar. We see your signal. Hold position — the Americans are crossing the Atlantic. Dawn is coming.',cam:WIDE(14,4,40)},
  {by:'thomasY',foe:0,v:'orion90_18',d:9.35,say:'Commander... the core’s still live. That’s enough power to light half of London — or to build another one of those things. What do we do with it?',cam:CU(1.7,4.8,0,-8,{h:1.68})},
  {by:'orionY',foe:0,v:'orion90_core1',d:6.27,say:'We destroy it. No one ever builds another Warden — not them, and not us.',cam:CU(0,4,0,-8,{h:1.74,fov:28}),flash:'#9fd0ff',flashA:.3},
  {by:'thomasY',foe:0,v:'orion90_core2',d:2.59,say:'Good. Let it stay dead.',cam:CU(1.7,4.8,0,4,{h:1.68}),hold:1.4}],
 afterScene:[['orionY',0,4,Math.PI],['thomasY',1.7,4.8,Math.PI+.25]]};

/* Chapter 2: The Battle of Dover, December 2090. Orion goes up to the castle alone; the garrison answers to Talina Alvarez */
BATTLES.dover={name:'THE BATTLE OF DOVER',title:'The Battle of Dover',when:'DOVER CASTLE, DECEMBER 2090 A.D.',set:'dover',clock:"30'00\"00",clockName:'The fleet’s guns break the beach in',place:'Dover',
 blue:'British Command',red:'Sino-Russian Pact',lists:['British Command','The Pact'],key:['British Command','The Pact'],
 cast:['orionY','talina','trooper'],
 units:[
  BC({name:'Orion Mascar',rank:'Commander of British Command',pos:[0,.80],lead:1,you:1,model:'orionY',morale:6,troops:.4}),
  PACT({name:'Talina Alvarez',rank:'Commander of the Dover Garrison',pos:[0,-.52],lead:1,model:'talina',morale:8,troops:1.4,officers:['Mateo Ruiz','Yuri Sokolov']}),
  PACT({name:'Anton Petrov',rank:'Pact Captain',pos:[-.24,.12],morale:4,troops:.9}),
  PACT({name:'Nikolai Golubev',rank:'Pact Lieutenant',pos:[.26,.14],morale:4,troops:.85}),
  PACT({name:'Leonid Sorokin',rank:'Pact Gunnery Officer',pos:[.30,-.30],morale:5,troops:.95}),
  PACT({name:'Sergei Nikitin',rank:'Pact Spotter',pos:[-.30,-.32],morale:4,troops:.9})],
 beacons:[[-.34,.72,1],[-.40,.40,0],[.40,.36,0],[0,-.20,0],[-.16,-.56,0]],
 victory:['Defeat Talina Alvarez.'],defeat:['Orion Mascar falls.','The fleet’s guns break the assault force on the beach.'],
 leadWin:'Talina Alvarez is on her knees in the inner bailey, her sabre out of reach. The castle’s spotters are silent.',
 intro:['New London is free. For the first time in ten years the Pact is falling back, but not far: beneath the white cliffs of Dover its landing fleet holds a beachhead, and while it stands no American ship can reach England.',
  'Thomas has gone down to the beach with the assault force. You go up, alone, to Dover Castle, where the Pact’s spotters call the fleet’s guns down on him.',
  'The castle garrison answers to Talina Alvarez: born in Seville, raised in London, once one of British Command’s finest, and your instructor at the academy. Now she fights for the Pact. Take the castle and bring her down.'],
 gear:YOUNG_GEAR,
 open:[['you','The old Roman lighthouse. Two thousand years it’s watched the Channel. It can watch one more fight.'],['Talina Alvarez','The Red Sun and the Bear don’t need Britain. But they wanted me.']],
 meet:{'Talina Alvarez':['I trained half of Command’s cadets. Who do you think taught your teachers?','Britain is already dead. You just haven’t noticed.']},
 fall:{'Talina Alvarez':'Bien hecho, Comandante... You really are what they say.'},
 voice:VO(['The old Roman lighthouse. Two thousand years it’s watched the Channel. It can watch one more fight.','dover_6',7.39,'orionY'],
  ['The Red Sun and the Bear don’t need Britain. But they wanted me.','dover_13',4.36,'talina'],['I trained half of Command’s cadets. Who do you think taught your teachers?','dover_16',4.21,'talina'],
  ['Britain is already dead. You just haven’t noticed.','dover_17',3.63,'talina'],['Bien hecho, Comandante... You really are what they say.','dover_20',3.97,'talina'],
  /* young Orion's fight lines are Orion Mascar's own (battle.js, DLG and VOICE) */
  ),
 epitaph:{orionY:['Orion Mascar falls on the clifftop at Dover. Below, the Pact’s guns keep firing on the beach.','The spotters keep Dover Castle, and the fleet’s guns keep the beach. Tom is still down there on the shingle.']},
 cardCam:{e:[[34,16,44],[26,12,34]],l:[0,6,-60]},
 scene:[['orionY',0,4,Math.PI],['talina',0,-5,0],...PRANKS(-10)],
 cut:[
  {d:4.4,cam:WIDE(18,6,46),wind:1.4},
  {by:'radio',foe:0,v:'dover_1',d:8.28,say:'Command to Mascar. Hawthorne’s with the assault force on the beach. Pact spotters in Dover Castle are calling the fleet’s guns down on them. Clear the clifftop.',cam:CU(0,4,0,-5,{h:1.74,d:3.4,fov:30})},
  {by:'orionY',foe:0,v:'dover_2',d:4.36,say:'Understood. Tell Tom to keep his head down. I’ll be back for him.',cam:CU(0,4,0,-5,{h:1.74})},
  {by:'radio',foe:0,v:'dover_3',d:4.68,say:'One more thing, Commander. The castle garrison answers to Talina Alvarez.',cam:WIDE(12,3.4,36)},
  {by:'orionY',foe:0,v:'dover_4',d:4.68,say:'...Alvarez. She trained half of Command. She was one of us.',cam:CU(0,4,0,-5,{h:1.74,fov:24}),zoom:[26,22]},
  {by:'talina',foe:1,v:'dover_10',d:4.68,say:'Commander Mascar. I hoped they’d send someone I didn’t have to respect.',cam:CU(0,-5,0,4,{h:1.62}),card:{name:'TALINA ALVAREZ',rank:'Commander of the Dover Garrison'}},
  {by:'orionY',foe:0,v:'dover_11',d:4.36,say:'Talina Alvarez. You swore the same oath I did.',cam:CU(0,4,0,-5,{h:1.74})},
  {by:'talina',foe:1,v:'dover_12',d:7.31,say:'And I watched London burn while Command hid underground. The Pact keeps its promises, Orion. Does Britain?',cam:CU(0,-5,0,4,{h:1.62,fov:28}),men:1,hold:1.3}],
 /* after the battle: what Talina leaves him to remember her by, and what he tells her */
 after:[
  {by:'orionY',foe:0,v:'dover_21',d:4.91,say:'It’s over, Talina. Get up. You’re coming back to London to answer for this.',cam:CU(0,1.3,0,-1.3,{h:1.74})},
  {by:'talina',foe:1,v:'dover_22',d:5.33,say:'London? London is ash, Comandante. And you are a boy with a sword.',cam:CU(0,-1.3,0,1.3,{h:1.62})},
  {by:'orionY',foe:0,v:'dover_23',d:1.72,say:'Last chance.',cam:CU(0,1.3,0,-1.3,{h:1.74,fov:22})},
  {by:'talina',foe:1,v:'dover_24',d:3.32,say:'Then let me leave you something to remember me by.',cam:CU(0,-1.3,0,1.3,{h:1.62,fov:22}),zoom:[24,18]},
  {by:'orionY',foe:0,v:'dover_25',d:1.23,say:'Argh — !',cam:CU(0,1.3,0,-1.3,{h:1.74,d:1.6,fov:20}),shake:.12,flash:'#ff1a10',flashA:.8,flashT:.6,snap:.2},
  {by:'talina',foe:1,v:'dover_26',d:2.51,say:'Hasta luego, Orion.',cam:CU(0,-1.3,0,1.3,{h:1.62})},
  {by:'orionY',foe:0,v:'dover_27',d:2.04,say:'Talina — wait.',cam:CU(0,1.3,0,-1.3,{h:1.74})},
  {by:'talina',foe:1,v:'dover_28',d:1.07,say:'...¿Qué?',cam:CU(0,-1.3,0,1.3,{h:1.62,fov:22})},
  {by:'orionY',foe:0,v:'dover_29',d:7.16,say:'Since the academy. Since the day you put me on my back in the training hall... I’ve had a crush on you.',cam:CU(0,1.3,0,-1.3,{h:1.74,fov:24})},
  {by:'talina',foe:1,v:'dover_30',d:5.56,say:'...You tell me this now? With my blade still warm? Idiota.',cam:CU(0,-1.3,0,1.3,{h:1.62})},
  {by:'talina',foe:1,v:'dover_31',d:3.47,say:'Go home, Orion. Before I change my mind.',cam:CU(0,-1.3,0,1.3,{h:1.62,fov:22})},
  {by:'thomasY',foe:0,v:'dover_32',d:4.75,say:'Commander? Commander, respond! ...Orion! ORION!',cam:WIDE(10,3,40),hold:1.4}],
 afterScene:[['orionY',0,1.3,Math.PI],['talina',0,-1.3,0]]};

/* Chapter 3: The Battle of Normandy, June 2091. The Allies cross the Channel the other way; in the church square, Talina is waiting,
   and her sister Inés with her. Inés is Talina's officer: if Talina falls first, Inés takes her force */
BATTLES.normandy={name:'THE BATTLE OF NORMANDY',title:'The Battle of Normandy',when:'THE BOCAGE, NORMANDY, JUNE 2091 A.D.',set:'normandy',clock:"30'00\"00",clockName:'The Pact’s reserves arrive in',place:'Normandy',
 blue:'The Allies',red:'Sino-Russian Pact',lists:['The Allies','The Pact'],key:['The Allies','The Pact'],
 cast:['orionE','thomasY','talina','ines','trooper'],
 units:[
  BC({name:'Orion Mascar',rank:'Commander of British Command',pos:[0,.80],lead:1,you:1,model:'orionE',morale:7,troops:.5}),
  BC({name:'Thomas Hawthorne',rank:'Apprentice of British Command',pos:[.07,.84],sub:'Orion Mascar',model:'thomasY',morale:5,troops:.4}),
  BC({name:'Dale Harper',rank:'US Army Armour',pos:[-.24,.70],model:'trooper',morale:4,troops:.9}),
  BC({name:'Rosa Vega',rank:'US Army Rangers',pos:[.26,.66],model:'trooper',morale:4,troops:.85}),
  PACT({name:'Talina Alvarez',rank:'Commander of the Pact Rearguard',pos:[0,-.60],lead:1,model:'talina',morale:8,troops:1.3,officers:['Mateo Ruiz']}),
  PACT({name:'Inés Alvarez',rank:'Talina’s sister',pos:[.09,-.57],sub:'Talina Alvarez',model:'ines',morale:7,troops:1.1}),
  PACT({name:'Sergei Morozov',rank:'Pact Major',pos:[-.20,-.04],morale:5,troops:.95}),
  PACT({name:'Andrei Kuznetsov',rank:'Pact Captain',pos:[.24,.02],morale:4,troops:.9}),
  PACT({name:'Oleg Ivanov',rank:'Pact Lieutenant',pos:[.46,-.06],morale:4,troops:.85}),
  PACT({name:'Vasily Gromov',rank:'Pact Gunnery Officer',pos:[-.30,-.44],morale:4,troops:.85})],
 beacons:[[-.34,.76,1],[-.46,.34,0],[.46,.36,0],[-.20,-.20,0],[.24,-.24,0],[0,-.46,0]],
 bosses:['Talina Alvarez','Inés Alvarez'],bossWin:'Talina and Inés Alvarez are both down on the cobbles of the church square. The Americans are moving up: Normandy is open.',
 victory:['Defeat Talina Alvarez.','Defeat her sister, Inés Alvarez.'],defeat:['Orion Mascar falls.','The Pact’s reserves reach the bocage.'],
 intro:['Six months after Dover, the Allies cross the Channel the other way. American armour rolls ashore on the beaches of Normandy, and the Pact digs in behind the hedgerows of the bocage.',
  'You are back in the field, one eye fewer, with Thomas at your side. The Americans are pinned at the hedgerows, and there is a Pact machine in every field between here and the village.',
  'Clear the lanes and take the church square. Talina Alvarez holds it, and she has brought her sister.'],
 gear:EYE_GEAR,
 open:[['Talina Alvarez','The Red Sun and the Bear sent me back for you.'],['Thomas Hawthorne','I’ll keep the lanes clear, Commander. You stay on her.']],
 meet:{'Talina Alvarez':['One eye, Orion. You will not see the next one coming.','You told me something at Dover. Did you mean it?'],
  'Inés Alvarez':['So you are the one. You have the face she wrote about in her letters.','She taught me everything. Every cut.','The Red Sun and the Bear gave me this blade. You will give me your life.']},
 fall:{'Talina Alvarez':'Again... you beat me again...','Inés Alvarez':'Talina... lo siento...'},
 rally:{'Inés Alvarez':'¡Por mi hermana! For my sister!'},
 voice:VO(['The Red Sun and the Bear sent me back for you.','normandy_15',3.32,'talina'],['One eye, Orion. You will not see the next one coming.','normandy_12',4.05,'talina'],['You told me something at Dover. Did you mean it?','normandy_16',3.16,'talina'],
  ['So you are the one. You have the face she wrote about in her letters.','normandy_29',4.28,'ines'],['She taught me everything. Every cut.','normandy_30',3.0,'ines'],
  ['The Red Sun and the Bear gave me this blade. You will give me your life.','normandy_34',4.68,'ines'],['Again... you beat me again...','normandy_19',3.24,'talina'],
  ['Talina... lo siento...','normandy_37',2.35,'ines'],['¡Por mi hermana! For my sister!','normandy_35',2.77,'ines'],
  ['I’ll keep the lanes clear, Commander. You stay on her.','normandy_38',3.0,'thomasY']),
 epitaph:{orionE:['Orion Mascar falls in the bocage, and the hedgerows hide him. The Americans never reach the church square.','The Pact’s reserves pour into the bocage, and the landing stalls on the beaches of Normandy.']},
 cardCam:{e:[[32,15,44],[25,12,34]],l:[0,4,-70]},
 scene:[['orionE',0,4,Math.PI],['thomasY',1.8,4.6,Math.PI+.2],['talina',-.8,-5,.08],['ines',1.0,-5.4,-.1],...PRANKS(-10)],
 cut:[
  {d:4.4,cam:WIDE(18,6,46),wind:.5},
  {by:'radio',foe:0,v:'normandy_1',d:9.72,say:'Command to Mascar. The Americans are pinned at the hedgerows. There’s a Pact machine in every field between here and the village. Clear the lanes and take the church square.',cam:WIDE(11,3.4,36)},
  {by:'thomasY',foe:0,v:'normandy_2',d:2.85,say:'Good to have you back, Commander. How’s the eye?',cam:CU(1.8,4.6,0,4,{h:1.68})},
  {by:'orionE',foe:0,v:'normandy_3',d:4.44,say:'Gone, Tom. The rest of me works fine. Light the beacon.',cam:CU(0,4,1.8,4.6,{h:1.74}),card:{name:'ORION MASCAR',rank:'Commander of British Command'}},
  {by:'orionE',foe:0,v:'normandy_9',d:2.51,say:'You should have stayed gone, Talina.',cam:CU(0,4,0,-5,{h:1.74,fov:28})},
  {by:'talina',foe:1,v:'normandy_10',d:4.44,say:'And miss this? Draw, Comandante. Let us finish the lesson.',cam:CU(-.8,-5,0,4,{h:1.62}),card:{name:'TALINA ALVAREZ',rank:'Commander of the Pact Rearguard'}},
  {by:'talina',foe:1,v:'normandy_11',d:3.16,say:'Orion. I see you kept my gift.',cam:CU(-.8,-5,0,4,{h:1.62,fov:22}),zoom:[26,20]},
  {by:'orionE',foe:0,v:'normandy_27',d:1.88,say:'Who are you?',cam:CU(0,4,1.0,-5.4,{h:1.74})},
  {by:'ines',foe:1,v:'normandy_28',d:6.53,say:'Inés Alvarez. You left my sister on her knees in the mud at Dover. I came to return the favour.',cam:CU(1.0,-5.4,0,4,{h:1.62}),slam:{name:'INÉS ALVAREZ',rank:'Talina’s sister'},men:1,hold:1.3}],
 after:[
  {by:'radio',foe:0,v:'normandy_8',d:6.27,say:'Command to Mascar. The square is ours. The Americans are moving up — Normandy is open.',cam:WIDE(11,3.4,36)},
  {by:'talina',foe:1,v:'normandy_20',d:5.33,say:'Well, Comandante? You have beaten me twice now. Finish it, or don’t.',cam:CU(0,-1.3,0,1.3,{h:1.62})},
  {by:'orionE',foe:0,v:'normandy_21',d:4.36,say:'Get up, Talina. You’re coming with me. Not as a prisoner.',cam:CU(0,1.3,0,-1.3,{h:1.74})},
  {by:'talina',foe:1,v:'normandy_22',d:4.44,say:'...You are a fool, Orion Mascar. ...Bien. I will come.',cam:CU(0,-1.3,0,1.3,{h:1.62,fov:22}),hold:1.4}],
 afterScene:[['orionE',0,1.3,Math.PI],['talina',0,-1.3,0],['thomasY',1.9,2.4,Math.PI+.6]]};

/* Chapter 4: Emergency in Kaliningrad, winter 2094. Talina has gone into labour at a field hospital the Pact has cut off,
   and the Hunter is marching on its gates */
BATTLES.kaliningrad={name:'EMERGENCY IN KALININGRAD',title:'Emergency in Kaliningrad',when:'KALININGRAD, WINTER 2094 A.D.',set:'kaliningrad',clock:"25'00\"00",clockName:'The hunters break into the hospital in',place:'Kaliningrad',
 blue:'British Command',red:'Sino-Russian Pact',lists:['British Command','The Pact'],key:['British Command','The Pact'],
 cast:['orionE','thomasY','talinaP','hunter','trooper'],
 units:[
  BC({name:'Orion Mascar',rank:'Commander of British Command',pos:[0,.56],lead:1,you:1,model:'orionE',morale:7,troops:.5}),
  BC({name:'Thomas Hawthorne',rank:'Lieutenant of British Command',pos:[.07,.60],sub:'Orion Mascar',model:'thomasY',morale:6,troops:.45}),
  BC({name:'Ellis Ward',rank:'Hospital Guard',pos:[-.20,.60],model:'trooper',morale:4,troops:.8}),
  /* the Hunter does not hold a post: he marches on the hospital */
  PACT({name:'The Hunter',rank:'Pact Hunter-Killer',pos:[0,-.36],lead:1,charge:20,model:'hunter',morale:8,troops:1.4,officers:['Viktor Lebedev','Stepan Kovalev']}),
  PACT({name:'Grigori Pavlov',rank:'Pact Captain',pos:[-.36,-.10],morale:5,troops:.95}),
  PACT({name:'Roman Yegorov',rank:'Pact Lieutenant',pos:[.34,-.16],morale:4,troops:.9}),
  PACT({name:'Ivan Kozlov',rank:'Pact Major',pos:[0,-.68],morale:5,troops:1}),
  PACT({name:'Fyodor Tarasov',rank:'Pact Sergeant',pos:[-.30,.22],morale:4,troops:.8})],
 beacons:[[.32,.64,1],[-.40,.34,0],[.40,.34,0],[0,-.18,0],[-.36,-.46,0],[.36,-.46,0]],
 victory:['Defeat the Hunter before he reaches the hospital.'],defeat:['Orion Mascar falls.','The hunters break into the field hospital.'],
 leadWin:'The Hunter falls in the snow outside the hospital gates. Inside, Talina is asking for you.',
 intro:['Winter, 2094. Three years after Normandy, the war has moved east, to the Pact’s last foothold on the Baltic: Kaliningrad, the old Königsberg.',
  'Talina Alvarez never went back to the Pact. In the spring she told you she was carrying your child. Tonight the siege began, and she went into labour at a field hospital that is now cut off.',
  'The Pact’s hunters are already at its gates. Hold the hospital, and bring down the Hunter before he gets inside.'],
 gear:EYE_GEAR,
 open:[['The Hunter','Found you. No one in that hospital gets away.'],['Thomas Hawthorne','I’ve got the gate, Commander. Go!']],
 /* the Hunter says nothing when you reach him: no meeting scene */
 meet:{},noMeet:['The Hunter'],
 fall:{'The Hunter':'The Bear... will finish it...'},
 voice:VO(['Found you. No one in that hospital gets away.','kaliningrad_2',4.05,'hunter'],['The Bear... will finish it...','kaliningrad_3',2.77,'hunter'],['I’ve got the gate, Commander. Go!','kaliningrad_15',2.12,'thomasY']),
 epitaph:{orionE:['Orion Mascar falls in the snow outside the hospital gates. Inside, Talina waits for him.','The hunters break through the gates of the field hospital, and the siege of Kaliningrad claims one more ward.']},
 cardCam:{e:[[30,16,40],[24,13,32]],l:[0,6,30]},
 scene:[['orionE',0,4,Math.PI],['thomasY',1.8,4.6,Math.PI+.2],['hunter',0,-8,0],...PRANKS(-12)],
 cut:[
  {d:4.4,cam:[[-15,4.6,1],[-12.5,4,-.5],[0,1.6,-1.5],[0,1.7,-2],44],wind:1.8},
  {by:'radio',foe:0,v:'kaliningrad_1',d:5.80,say:'Mascar, the field hospital is cut off. Pact hunters are at the gates. Get there first.',cam:CU(0,4,0,-8,{h:1.74,d:3.2,fov:30})},
  {d:1.3,cam:[[0,1.0,-2],[0,1.4,-3.2],[0,2.6,-8],[0,2.7,-8],40],snap:.5,shake:.09,flash:'#ff4030',flashA:.35},
  {by:'hunter',foe:1,v:'kaliningrad_2',d:4.05,say:'Found you. No one in that hospital gets away.',cam:CU(0,-8,0,4,{h:2.6,d:4,fov:30}),slam:{name:'THE HUNTER',rank:'Pact Hunter-Killer'},men:1},
  {by:'orionE',foe:0,v:'kaliningrad_13',d:3.86,say:'Tom, hold the gate. Nothing gets past us tonight.',cam:CU(0,4,0,-8,{h:1.74,fov:26}),men:2},
  {by:'thomasY',foe:0,v:'kaliningrad_14',d:2.6,say:'Not one of them, Commander.',cam:CU(1.8,4.6,0,-8,{h:1.68}),men:2,hold:1.3}],
 /* after the battle: inside the hospital doors, the child is born */
 after:[
  {by:'thomasY',foe:0,v:'kaliningrad_4',d:2.27,say:'Commander. She’s asking for you.',cam:CU(1.8,5.4,0,6.4,{h:1.68})},
  {by:'talinaP',foe:0,v:'kaliningrad_5',d:4.60,say:'Orion... it’s coming. It’s coming now.',cam:CU(0,8,0,6.4,{h:1.6})},
  {by:'orionE',foe:0,v:'kaliningrad_6',d:2.59,say:'I’m here. I’m not going anywhere.',cam:CU(0,6.4,0,8,{h:1.74})},
  {by:'talinaP',foe:0,v:'kaliningrad_7',d:4.13,say:'Hold my hand, idiota. Don’t let go.',cam:CU(0,8,0,6.4,{h:1.6,fov:22})},
  {by:'talinaP',foe:0,v:'kaliningrad_8',d:1.6,say:'Ahh — !',cam:CU(0,8,0,6.4,{h:1.6,d:1.8,fov:20}),flash:'#000000',flashA:1,flashT:3.2,hold:2.6},
  {by:'talinaP',foe:0,v:'kaliningrad_9',d:3.32,say:'Look. Your eyes. Both of them.',cam:CU(0,8,0,6.4,{h:1.6,fov:24})},
  {by:'orionE',foe:0,v:'kaliningrad_10',d:1.8,say:'...Hello, little one.',cam:CU(0,6.4,0,8,{h:1.74,fov:22})},
  {by:'talinaP',foe:0,v:'kaliningrad_11',d:3.97,say:'Born in a siege. This one will see the war end.',cam:CU(0,8,0,6.4,{h:1.6})},
  {by:'orionE',foe:0,v:'kaliningrad_12',d:1.8,say:'Then I’ll end it.',cam:CU(0,6.4,0,8,{h:1.74,fov:24}),hold:2}],
 afterScene:[['talinaP',0,8,Math.PI],['orionE',0,6.4,0],['thomasY',1.8,5.4,-.4]]};

/* Chapter 5: Escape from New London, 2125. The Wanderer's Chapter 2 from Orion's side: the trial is over, and Orion gets the wanderer
   out of Parliament Square and across the Thames. The wanderer runs for the transport; Orion clears the way */
BATTLES.londonO=(R=>({...R,name:'ESCAPE FROM NEW LONDON',title:'Escape from New London',
 units:[{...R.units[0],you:0,officers:['Nico Brown']},
  {side:'b',army:'fed',name:'Orion Mascar',rank:'Commander of British Command',pos:[-.04,.0],model:'orion',morale:6,troops:.6,officers:[],you:1,sub:'The Wanderer'},
  ...R.units.slice(1)],
 gear:ORION_GEAR,
 victory:['Get the wanderer across the Thames to the transport.'],defeat:['Orion Mascar falls.','The city locks down before the wanderer escapes.'],
 goalWinOther:'The wanderer reaches the transport, and you are right behind them. New London falls away, and so does everything you built there.',
 intro:['You and the wanderer were put on trial in New London. Nico Brown ended it: she burst into the House of Commons and named Hawthorne’s spies to his face. Then the three of you ran.',
  'Thomas Hawthorne, the boy you raised, has brought Terra Imperia into Parliament Square to stop you. Your son Croxian stands at his side.',
  'Clear the way. Get the wanderer to a bridge and across the Thames to the transport before New London locks you in.'],
 open:[['Thomas Hawthorne','Close the square! Nobody leaves New London tonight.'],['you','Stay with me. The bridges are our way out.']],
 meet:{'Thomas Hawthorne':'Orion. You taught me to protect our own people. I never thought you would forget.','Croxian Mascar':'Father. Go home. This is not your fight, and it never was.'},
 voice:VO(['Orion. You taught me to protect our own people. I never thought you would forget.','square_3',7.6,'thomas']),
 epitaph:{orion:['Orion Mascar falls in Parliament Square, in front of the boy he raised and the son he lost.','The city locks down around you. The bridges close, and Hawthorne has all the time he needs.']}}))(BATTLES.london);

/* ---------- Darius Ancin's Chapter 1: Exodus from New London, from the President's side. The wanderer's escape (BATTLES.london), with
   Darius and Josiah Williams I fighting beside them. Josiah cannot fall before his time: half a minute in (or before the wanderer gets away, whichever is first), Hawthorne comes
   face to face with the man who gave him every order of the last war, in front of Darius, and cuts him down (B.event, battle.js) ---------- */
const DARIUS_GEAR={weapon:'Hard-light shield and baton',about:'A shield that throws enemies back and mends everyone behind it, and a baton for whoever gets close.',stats:[['Attack',.58],['Reach',.48],['Speed',.56],['Defence',.88]]};
BATTLES.londonD=(R=>({...R,
 units:[{...R.units[0],you:0},
  {side:'b',army:'fed',name:'Darius Ancin',rank:'President',pos:[-.02,.02],model:'darius',morale:6,troops:.7,officers:[],you:1,sub:'The Wanderer'},
  {side:'b',army:'fed',name:'Josiah Williams I',rank:'Chief of Command',pos:[.02,.05],model:'josiah',morale:5,troops:.5,officers:[],sub:'Darius Ancin'},
  ...R.units.slice(1)],
 gear:DARIUS_GEAR,
 victory:['Get the wanderer across the Thames to the transport.'],defeat:['Darius Ancin falls.','The city locks down before the wanderer escapes.'],
 goalWinOther:'The wanderer reaches the transport, and you are aboard behind them. New London burns behind you. Josiah Williams does not leave it.',
 intro:['Nico Brown has named Hawthorne’s spies in the House of Commons, and the government is yours again. Hawthorne has answered with Terra Imperia: his legions are sealing Parliament Square.',
  'Josiah Williams, who gave every order of the last war from behind a desk, has come out to stand beside you for the first time in his life.',
  'Keep the wanderer moving. Get them across the Thames to the transport before New London locks you in.'],
 open:[['Thomas Hawthorne','Close the square! Nobody leaves New London tonight.'],['you','Josiah, with me. We hold the bridges until the wanderer is across.'],['Josiah Williams I','Fifty years behind a desk, Mr President. Let us see if I still remember how.']],
 event:{at:35,killer:'Thomas Hawthorne',victim:'Josiah Williams I',
  before:[['Thomas Hawthorne','Chief Williams. You sent me to Dover. You sent me everywhere. You never once came yourself.'],
   ['Josiah Williams I','I am here now, Thomas. Stand down. That is an order.'],
   ['Thomas Hawthorne','You do not give the orders any more.'],
   ['you','Josiah, get behind me.'],
   ['Josiah Williams I','No, Mr President. Get to the river. That is an order too.']],
  after:[['you','Josiah!'],
   ['Thomas Hawthorne','Fifty years of orders, and he finally came to the front. Run, Mr President.'],
   ['you','You will answer for this, Thomas. Every one of you will.']],
  note:'Hawthorne pulls back into the square.'},
 fall:{...(R.fall||{}),'Josiah Williams I':'The war... does not end with me...'},
 epitaph:{darius:['Darius Ancin falls in Parliament Square, beside the man who gave him his armies.','The city locks down. Terra Imperia holds New London, and the Federation has lost its President.']}}))(BATTLES.london);

/* ---------- DARIUS ANCIN'S CAMPAIGN, Chapters 2 to 10. The President's war, as he would have the history books tell it, until Mercury.
   Chapters 2, 3, 5, 6 and 8 are the Wanderer's battles with Darius fighting beside the wanderer (or under Hak at Karribassa);
   Chapter 4 is an escape off Earth at Dover, Chapter 7 takes New London back from Terra Imperia, and after Mercury he goes after
   the Grek: Archiostal (Chapter 9) and Carax (Chapter 10). His campaign follows the road where the wanderer spared Croxian.
   None of his new lines are recorded yet: a cutscene line with no recording stays up long enough to read ---------- */
SPEAKERS.darius='DARIUS ANCIN';SPEAKERS.fed='THE FEDERATION';SPEAKERS.josiah='JOSIAH WILLIAMS I';
/* a line nobody has recorded yet: on screen long enough to read */
const LINE=(by,foe,say,cam,o={})=>({by,foe,say,cam,d:Math.max(2.6,say.split(' ').length*.36+1.3),...o});
const DARIUS_CARD={name:'DARIUS ANCIN',rank:'President of the Human Federation of Sol'};
/* Darius as a unit of his own beside the commander he fights under (sub); everyone else is no longer the player */
const DAR=(R,at,o={})=>{const i=R.units.findIndex(u=>u.name===at),l=R.units[i];
 return[...R.units.slice(0,i+1).map(u=>({...u,you:0})),{side:'b',army:'fed',name:'Darius Ancin',rank:'President of the Federation',model:'darius',morale:6,troops:.7,officers:[],you:1,sub:at,
  pos:[l.pos[0]+.07,l.pos[1]+.05],...o},...R.units.slice(i+1).map(u=>({...u,you:0}))]};
/* the shot of Darius goes in just before a cutscene's last shot, which calls the soldiers in */
const BEFORE_LAST=(cut,...add)=>[...cut.slice(0,-1),...add,cut[cut.length-1]];

/* Chapter 2: The Martian on Mars. The transport out of New London had nowhere else to go */
BATTLES.marsD=(R=>({...R,cast:[...R.cast,'darius'],
 units:DAR(R,'The Wanderer'),gear:DARIUS_GEAR,meet:{},
 victory:['Defeat General Malia de Toro.'],defeat:['Darius Ancin falls.','The legions take the summit.'],
 intro:['New London has fallen, and Josiah Williams fell with it. The transport that carried you and the wanderer out of the city had nowhere left to go on Earth, so it went to Mars.',
  'The wanderer has come looking for a craftsman called Khazglar, who lives alone at the summit of Olympus Mons. A President in exile is safest beside the one person Hawthorne wants more than him.',
  'Hawthorne has followed you. Malia de Toro is leading his legions up the mountain. Hold the summit with Khazglar and the Martian militia, and break her before the legions take it.'],
 open:[['Malia de Toro','Landing formations, advance. We take the summit on schedule.'],['Khazglar','Up here, they will find nothing but my hammer.'],['you','Hold the line. The Federation is still standing, and so am I.']],
 epitaph:{darius:['Darius Ancin falls on the summit of Olympus Mons. The Federation has lost its President on a mountain nobody on Earth has heard of.','The legions take the summit, and the President of the Federation is taken with it.']},
 scene:[...R.scene,['darius',-3.4,-3.0,.3]],
 cut:BEFORE_LAST(R.cut,LINE('darius',0,'Hawthorne would follow us to the edge of Sol. Good. Let him spread his legions thin.',CU(-3.4,-3.0,0,6,{h:1.74}),{card:DARIUS_CARD,v:'darius_mars_1',d:6.0}))}))(BATTLES.mars);

/* Chapter 3: Pontifex Maximus. Darius signed James Brown's expedition papers */
BATTLES.lunaD=(R=>({...R,cast:[...R.cast,'darius'],
 units:DAR(R,'The Wanderer',{officers:[]}),gear:DARIUS_GEAR,meet:{},
 victory:['Defeat James Brown, the Pontifex Maximus.'],defeat:['Darius Ancin falls.','The fortress seals before you reach James.'],
 intro:['James Brown led a Federation expedition to the Antarctic ice. You signed his papers yourself. Then he sold the wanderer out at the ferry pier, and the wanderer put him in the sea.',
  'Terra Imperia pulled him out. Hawthorne put a reactor where his heart stopped and named him Pontifex Maximus, keeper of the oaths of Terra Imperia. He waits in a fortress on the polar plateau, built round the station the Federation paid for.',
  'Cross the plateau with the wanderer and the Federation Marines, break the Praetorians at the gate, and bring the Pontifex down.'],
 open:[['James Brown','Come in, friend. The doors are open. They will not be for long.'],['you','Marines, with me. That station is Federation property.']],
 epitaph:{darius:['Darius Ancin falls on the ice below the fortress, inside a station his own government built.','The fortress seals. The Pontifex keeps his oaths behind its walls, and the President is left out in the cold.']},
 scene:[...R.scene,['darius',3.4,5.0,Math.PI+.3]],
 cut:BEFORE_LAST(R.cut,LINE('darius',0,'I signed your expedition papers, Mr Brown. I never signed whatever Hawthorne turned you into.',CU(3.4,5.0,0,-6,{h:1.74}),{card:DARIUS_CARD,v:'darius_luna_1',d:6.6}))}))(BATTLES.luna);

/* Chapter 4: Exile from Earth. Terra Imperia holds the Earth; the Federation's last shuttle waits in the inner bailey of Dover Castle,
   and Darius has to reach it. Hawthorne has come to Dover himself, three times the soldier anyone else here is: do not fight him.
   The field is Dover (worlds.js, EXILE), with the shuttle added inside the castle */
BATTLES.exileD={name:'EXILE FROM EARTH',title:'Exile from Earth',when:'DOVER CASTLE, 22 AUGUST 2125 A.D.',set:'exile',clock:"25'00\"00",clockName:'The last shuttle lifts off in',place:'Dover',
 blue:'The Federation',red:'Terra Imperia',lists:['The Federation','Terra Imperia'],key:['Federation','Terra Imperia'],
 cast:['darius','josiah2','thomas','croxian','trooper'],
 units:[
  ALLY({name:'Darius Ancin',rank:'President of the Federation',pos:[0,.80],lead:1,you:1,model:'darius',morale:6,troops:.6,officers:[]}),
  ALLY({name:'Josiah Williams II',rank:'Son of British Command',pos:[-.10,.74],model:'josiah2',morale:5,troops:.7,officers:[]}),
  ALLY({name:'Ruben Achterberg',rank:'Federation Marines',pos:[.14,.70],model:'trooper',morale:3,troops:.8,officers:[]}),
  /* the garrison still holds the inner bailey round the shuttle */
  ALLY({name:'Hana Sato',rank:'Dover Garrison',pos:[.06,-.55],model:'trooper',morale:4,troops:.9,officers:['Ezra Kade']}),
  FOE({name:'Thomas Hawthorne',rank:'Grand Imperarch',pos:[.36,-.10],lead:1,model:'thomas',morale:8,troops:1.4,officers:['Drusilla Kade','Felix Morrow']}),
  FOE({name:'Croxian Mascar',rank:'General of Terra Imperia',pos:[.02,-.34],model:'croxian',morale:6,troops:1,officers:['Lucan Ashby']}),
  FOE({name:'Silas Brennan',rank:'Praetorian',pos:[.04,.24],model:'trooper',morale:4,troops:.9,officers:['Owen Harrow']}),
  FOE({name:'Marcus Vale',rank:'Centurion',pos:[-.30,.08],model:'trooper',morale:4,troops:.85,officers:[]}),
  FOE({name:'Octavia Rook',rank:'Optio',pos:[.26,.36],model:'trooper',morale:3,troops:.8,officers:[]}),
  FOE({name:'Petra Sinclair',rank:'Decurion',pos:[-.24,-.30],model:'trooper',morale:3,troops:.8,officers:[]}),
  FOE({name:'Bram Holloway',rank:'Sergeant',pos:[.30,-.34],model:'trooper',morale:3,troops:.7,officers:[]})],
 beacons:[[-.34,.72,1],[.30,.80,1],[-.40,.40,0],[.40,.30,0],[0,-.20,0],[-.14,-.48,1]],
 win:'goal',runner:'Darius Ancin',goalWord:'the shuttle',
 goalWin:'You reach the shuttle, and the garrison seals the hatch behind you. Dover falls away beneath you, then England, then the Earth. The Federation is in exile.',
 wrath:{name:'Thomas Hawthorne',might:3,warn:' has come to Dover himself, and he hits three times harder than anyone here. Do not face him. Go around him and get to the shuttle!',near:' will cut you down. Do not fight him. Get to the shuttle!'},
 victory:['Reach the Federation shuttle in the inner bailey of Dover Castle.'],defeat:['Darius Ancin falls.','The last shuttle lifts off without you.'],
 intro:['Terra Imperia holds the Earth. New London fell in June, the Antarctic in August, and the Federation has run out of places to stand. Its last foothold in England is Dover Castle, where the garrison guards one shuttle.',
  'Josiah Williams II, whose father died covering your escape from New London, has come to Dover to get you off the planet. He has not forgiven you, but he is here.',
  'Thomas Hawthorne has come to Dover himself, and Croxian Mascar holds the road to the gatehouse. Do not fight Hawthorne. Get through the gate and reach the shuttle in the inner bailey before it has to leave without you.'],
 gear:DARIUS_GEAR,
 open:[['Thomas Hawthorne','Close the cliff road. The President does not leave Earth.'],['Josiah Williams II','The shuttle is in the inner bailey, sir. Stay behind me.'],['you','No, Josiah. Beside you. Go.']],
 meet:{'Croxian Mascar':'Mr President. The Grand Imperarch wants you alive. He did not say how much of you.','Thomas Hawthorne':'There is nowhere left on Earth for you, Darius. I made sure of it.'},
 epitaph:{darius:['Darius Ancin falls on the cliff road at Dover, with England’s last shuttle in sight.','The shuttle lifts off without you. Terra Imperia has the Earth, and now it has the President too.']},
 cardCam:{e:[[34,16,44],[26,12,34]],l:[0,6,-60]},
 scene:[['darius',0,4,Math.PI],['josiah2',1.9,4.6,Math.PI+.2],['thomas',0,-6,0],['croxian',-1.8,-6.4,.1],...RANKS(-11)],
 cut:[
  {d:4.4,cam:WIDE(18,6,46),wind:1.4},
  LINE('josiah2',0,'President Ancin. My father died in New London so you could get out. I would like to know it was worth it.',CU(1.9,4.6,0,-6,{h:1.7}),{card:{name:'JOSIAH WILLIAMS II',rank:'Son of British Command'},v:'josiah2_exile_1',d:7.7}),
  LINE('darius',0,'So would I, Josiah. Get me to that shuttle, and I will spend the rest of my life proving it.',CU(0,4,0,-6,{h:1.74}),{card:DARIUS_CARD,v:'darius_exile_1',d:6.5}),
  LINE('josiah2',0,'The garrison is holding the inner bailey. Terra Imperia is already on the cliff road.',CU(1.9,4.6,0,-6,{h:1.7,side:-.5}),{v:'josiah2_exile_2',d:5.9}),
  LINE('thomas',1,'Darius. You ran from New London. There is nowhere left on Earth to run.',CU(0,-6,0,4,{h:1.68}),{card:{name:'THOMAS HAWTHORNE',rank:'Grand Imperarch of Terra Imperia'},v:'thomas_exile_1',d:7.4}),
  LINE('darius',0,'The Earth will still be here when I come back for it, Thomas.',CU(0,4,0,-6,{h:1.74,fov:24}),{zoom:[26,22],v:'darius_exile_2',d:4.3}),
  LINE('thomas',1,'Twenty years I sat beside you. I know exactly what you are.',CU(0,-6,0,4,{h:1.68,side:-.5,d:2.2}),{v:'thomas_exile_2',d:5.8}),
  LINE('darius',0,'Then you know I always get where I am going.',CU(0,4,0,-6,{h:1.74,d:2.2,fov:22}),{v:'darius_exile_3',d:4.0}),
  LINE('croxian',1,'The Grand Imperarch wants the President alive. Companies, close the road!',CU(-1.8,-6.4,0,4,{h:1.76,fov:30}),{men:1,hold:1.3,v:'croxian_exile_1',d:5.8})]};

/* Chapter 5: The Siege of Janira Prime. The Federation in exile comes to Karribassa to fight under Hak */
BATTLES.janiraD=(R=>({...R,name:'THE SIEGE OF JANIRA PRIME',title:'The Siege of Janira Prime',cast:[...R.cast,'darius','josiah2'],
 units:R.units.map(u=>u.you?{...u,you:0}:u).flatMap(u=>u.name==='The Wanderer'?[u,
  {side:'b',army:'fed',name:'Darius Ancin',rank:'President of the Federation',pos:[.14,.72],sub:'Hak Chompjak V',model:'darius',morale:6,troops:.7,officers:['Josiah Williams II'],you:1}]:[u]),
 gear:DARIUS_GEAR,meet:{},defeat:['Darius Ancin falls.','The blockade closes around Karribassa.'],
 intro:['The Federation governs from exile now, out of a shuttle and a borrowed embassy. Terra Imperia has blockaded Janira Prime and occupied Karribassa, Emperor Hak Chompjak’s window on Sol.',
  'Hak was the first xeno ruler you ever made an ally. You have come to repay him, with Josiah Williams II and what is left of the Federation Marines. The wanderer is here too.',
  'Croxian Mascar and Malia de Toro hold the Imperial forecourt together. Cross the canal bridges under Hak, take the forecourt, and defeat them both.'],
 open:[['Hak Chompjak V','Karribassa, with me! We take back the forecourt.'],['Croxian Mascar','Hold the forecourt. Nobody crosses the canal.'],['you','The Federation keeps its friends, Emperor. Marines, over the bridges!']],
 epitaph:{darius:['Darius Ancin falls in the forecourt of Karribassa, a long way from any Federation world.','The blockade closes. Hak’s guard falls back to the refuge, and the Federation’s last ally goes dark.']},
 scene:[...R.scene,['darius',-3.8,5.2,Math.PI-.3],['josiah2',-5.4,5.9,Math.PI-.4]],
 cut:BEFORE_LAST(R.cut,LINE('darius',0,'The Federation has not forgotten its friends, Emperor. Not one of them.',CU(-3.8,5.2,0,-5,{h:1.74}),{card:DARIUS_CARD,v:'darius_janira_1',d:4.9}))}))(BATTLES.janira);

/* Chapter 6: The Erisian Restoration. The wanderer spared Croxian in Karribassa; now Darius helps Vishara take Eris back */
BATTLES.erisD=(R=>({...R,cast:[...R.cast,'darius','josiah2'],
 units:DAR(R,'The Wanderer',{officers:['Josiah Williams II']}),gear:DARIUS_GEAR,meet:{},
 victory:['Defeat Alexia Erisconos.'],defeat:['Darius Ancin falls.','The citadel locks down with Alexia inside.'],
 intro:['The wanderer spared Croxian Mascar in Karribassa, and Janira Prime is free. Hak Chompjak has not forgotten who came to help him.',
  'Eris has been a friend of the Federation for as long as there has been a Federation. While Vishara Erisconos was away keeping an oath, her sister Alexia took the citadel and called herself queen, with Terra Imperia’s blessing. The Federation never recognised her.',
  'Vishara has come home with the Erisian Resistance. Take the approach to the citadel beside her and the wanderer, break Alexia’s court, and defeat the usurper.'],
 open:[['Vishara Erisconos','Eris keeps its oaths. Today, I keep mine.'],['Alexia Erisconos','Eris bows to me now. So will you.'],['you','The Federation recognises one Matriarch of Eris. Forward!']],
 epitaph:{darius:['Darius Ancin falls in the snow below the citadel. Alexia keeps her stolen crown.','The citadel locks down. Eris stays Alexia’s, and the Federation loses one more friend.']},
 scene:[...R.scene,['darius',3.7,5.1,Math.PI+.35],['josiah2',5.2,5.8,Math.PI+.45]],
 cut:BEFORE_LAST(R.cut,LINE('darius',0,'Alexia. The Federation never recognised your throne. It will not start today.',CU(3.7,5.1,0,-5,{h:1.74}),{card:DARIUS_CARD,v:'darius_eris_1',d:6.1}))}))(BATTLES.eris);

/* Chapter 7: The Recapture of Earth. The Federation comes home to New London, where Hawthorne holds Parliament Square.
   Staged on the battlefield itself (worlds.js, london90); beating Hawthorne wins, and he runs for Mercury */
BATTLES.earthD={name:'THE RECAPTURE OF EARTH',title:'The Recapture of Earth',when:'NEW LONDON, 28 NOVEMBER 2125 A.D.',set:'london90',clock:"30'00\"00",clockName:'Terra Imperia’s fleet returns in',place:'New London',
 blue:'The Federation',red:'Terra Imperia',lists:['The Federation','Terra Imperia'],key:['Federation','Terra Imperia'],
 cast:['darius','josiah2','nico','thomas','trooper'],
 units:[
  ALLY({name:'Darius Ancin',rank:'President of the Federation',pos:[-.12,.74],lead:1,you:1,model:'darius',morale:7,troops:.8,officers:[]}),
  ALLY({name:'Josiah Williams II',rank:'Son of British Command',pos:[-.02,.80],sub:'Darius Ancin',model:'josiah2',morale:6,troops:.8,officers:[]}),
  ALLY({name:'Nico Brown',rank:'Lady Luck',pos:[-.24,.80],sub:'Darius Ancin',model:'nico',morale:6,troops:.6,officers:[]}),
  ALLY({name:'Hana Sato',rank:'Federation Marines',pos:[-.52,.62],model:'trooper',morale:4,troops:.9,officers:['Ezra Kade']}),
  ALLY({name:'Ruben Achterberg',rank:'Federation Marines',pos:[.30,.66],model:'trooper',morale:4,troops:.85,officers:[]}),
  ALLY({name:'Amara Okafor',rank:'Martian Militia',pos:[.52,.50],model:'trooper',morale:3,troops:.8,officers:['Dev Raman']}),
  FOE({name:'Thomas Hawthorne',rank:'Grand Imperarch',pos:[-.09,-.06],lead:1,model:'thomas',morale:8,troops:1.6,officers:['Drusilla Kade','Felix Morrow','Owen Harrow']}),
  FOE({name:'Silas Brennan',rank:'Praetorian',pos:[-.16,.10],model:'trooper',morale:5,troops:1,officers:['Tamsin Harrow']}),
  FOE({name:'Marcus Vale',rank:'Centurion',pos:[.40,.22],model:'trooper',morale:4,troops:.9,officers:[]}),
  FOE({name:'Octavia Rook',rank:'Optio',pos:[-.52,.30],model:'trooper',morale:4,troops:.85,officers:[]}),
  FOE({name:'Lucan Ashby',rank:'Optio',pos:[.32,-.26],model:'trooper',morale:4,troops:.85,officers:[]}),
  FOE({name:'Cassia Wren',rank:'Decurion',pos:[-.42,-.28],model:'trooper',morale:3,troops:.8,officers:[]}),
  FOE({name:'Bram Holloway',rank:'Sergeant',pos:[.62,-.06],model:'trooper',morale:3,troops:.75,officers:[]})],
 beacons:[[-.62,.62,1],[.50,.72,1],[.55,.34,0],[-.60,.24,0],[.40,-.20,0],[-.30,.06,0]],
 victory:['Defeat Thomas Hawthorne in Parliament Square.'],defeat:['Darius Ancin falls.','Terra Imperia’s fleet returns to Earth.'],
 leadWin:'Hawthorne goes down on one knee in Parliament Square. His Praetorians drag him to a shuttle before you can reach him. New London is free, and Terra Imperia has nowhere left to run but Mercury.',
 fall:{'Thomas Hawthorne':'Not here... Get me to Mercury!'},
 intro:['Janira Prime is free, and so is Eris. Terra Imperia’s friends are falling away, and its fleet is stretched across Sol. For the first time since June, the Earth is within reach.',
  'You have brought the Federation home: Josiah Williams II, the Marines, the Martian militia, and Nico Brown, who stood up in the House of Commons and named Hawthorne’s spies to his face.',
  'Thomas Hawthorne holds Parliament Square, where Josiah Williams I died. Light the beacons, break the Praetorians, and bring the Grand Imperarch down before his fleet comes back.'],
 gear:DARIUS_GEAR,
 open:[['Thomas Hawthorne','Hold the square. The President does not set foot in my Parliament.'],['Nico Brown','Your Parliament? I had the floor last time, sweetheart.'],['you','For the Federation. For Josiah. Take the square!']],
 meet:{'Thomas Hawthorne':['Darius. You always did let other people bleed for your speeches.','Josiah died in this square for you. How many more will it take?']},
 epitaph:{darius:['Darius Ancin falls in Parliament Square, a few steps from where Josiah Williams fell.','Terra Imperia’s fleet comes back over the Thames, and the Federation is driven off the Earth again.']},
 cardCam:{e:[[30,14,40],[24,11,32]],l:[-14,6,-10]},
 scene:[['darius',0,4,Math.PI],['josiah2',1.7,4.8,Math.PI+.25],['nico',-1.7,4.8,Math.PI-.25],['thomas',0,-8,0],...RANKS(-13)],
 cut:[
  {d:4.2,cam:WIDE(18,6,46),wind:.8},
  LINE('darius',0,'New London. Six months ago I ran out of this square with Josiah Williams dying behind me.',CU(0,4,0,-8,{h:1.74}),{card:DARIUS_CARD,v:'darius_earth_1',d:6.9}),
  LINE('josiah2',0,'My father fell here, Mr President. I would like to be the one who takes it back.',CU(1.7,4.8,0,-8,{h:1.7}),{v:'josiah2_earth_1',d:5.9}),
  LINE('nico',0,'The House of Commons is still standing. Shall we go in and finish my speech?',CU(-1.7,4.8,0,-8,{h:1.66}),{v:'nico_earth_1',d:6.0}),
  {d:1.4,cam:[[0,1.2,-1],[0,1.6,-2.4],[0,3.2,-8],[0,3.3,-8],38],snap:.5,shake:.06,flash:'#ff4030',flashA:.35},
  LINE('thomas',1,'Darius. Of course it is you. Twenty years beside you, and I know exactly what you are.',CU(0,-8,0,4,{h:1.68}),{card:{name:'THOMAS HAWTHORNE',rank:'Grand Imperarch of Terra Imperia'},v:'thomas_earth_1',d:6.5}),
  LINE('darius',0,'It is over, Thomas. The Earth is coming home.',CU(0,4,0,-8,{h:1.74,fov:24}),{zoom:[26,22],v:'darius_earth_2',d:4.7}),
  LINE('thomas',1,'Nothing is over. Terra Imperia never needed the Earth. It needs me. Praetorians!',CU(0,-8,0,4,{h:1.68,fov:30}),{men:1,hold:1.3,v:'thomas_earth_2',d:8.6})],
 /* after the battle: the square is theirs, and Hawthorne is gone */
 after:[
  LINE('josiah2',0,'He reached his shuttle, sir. The pilots say it was bound for Mercury.',CU(1.7,4.8,0,4,{h:1.7}),{v:'josiah2_earth_2',d:4.5}),
  LINE('nico',0,'Mercury? Nothing lives on Mercury.',CU(-1.7,4.8,0,4,{h:1.66}),{v:'nico_earth_3',d:4.1}),
  LINE('darius',0,'Then let him run there. Mercury is a very small place to hide.',CU(0,4,0,-8,{h:1.74,fov:28}),{hold:1.4,v:'darius_earth_4',d:5.2})],
 afterScene:[['darius',0,4,Math.PI],['josiah2',1.7,4.8,Math.PI+.25],['nico',-1.7,4.8,Math.PI-.25]]};

/* Chapter 8: The Imperarch is Dead. The Wanderer's own Chapter 7A, from where Darius stood. Hawthorne dies on the basalt;
   Darius says the things a President says over a body and lets the wanderer go. His own ending (ENDS.mercury) opens Chapter 9 (B.prelude) */
const D_END=(()=>{const HD=[-1.95,0],TH=[-.2,0],DA=[-1.4,1.6],JO=[1.6,2.6],WN=[2.4,-1.8];
 const at=([x,z],[fx,fz])=>Math.atan2(fx-x,fz-z);
 const sc=[['thomas',TH[0],TH[1],Math.PI/2,{lie:1}],['darius',DA[0],DA[1],at(DA,TH)],['josiah2',JO[0],JO[1],at(JO,DA)],['wanderer',WN[0],WN[1],at(WN,DA)]];
 const cut=[
  {d:3.8,hold:.3,cam:[[-5.6,3.3,-3.6],[-4.6,2.9,-2.9],[.2,.4,.5],[.2,.4,.5],40],wind:.5},
  LINE('josiah2',0,'He is dead, Mr President. The stranger in violet walked back into the heat haze. Nobody saw where he went.',CU(JO[0],JO[1],DA[0],DA[1],{h:1.7}),{wind:.5,v:'josiah2_mercury_1',d:8.5}),
  LINE('darius',0,'Thomas. We grew up in the same rubble, you and I.',CU(DA[0],DA[1],JO[0],JO[1],{h:1.74,fov:26}),{wind:.5,v:'darius_mercury_3',d:4.7}),
  LINE('darius',0,'I am sorry it ended here. I truly am.',[[HD[0]-.7,.95,HD[1]+1.7],[HD[0]-.72,.9,HD[1]+1.55],[HD[0],.25,HD[1]],[HD[0],.24,HD[1]],32],{wind:.5,v:'darius_mercury_4',d:4.2}),
  LINE('wanderer',0,'It is over. The Nostra is fuelled. I am leaving Sol.',CU(WN[0],WN[1],DA[0],DA[1],{h:1.68}),{wind:.5,v:'wanderer_mercury_1',d:5.3}),
  LINE('darius',0,'Of course. The Federation owes you everything, wanderer. Go well.',CU(DA[0],DA[1],WN[0],WN[1],{h:1.74,fov:24}),{wind:.5,v:'darius_mercury_5',d:6.3}),
  LINE('josiah2',0,'Shall I tell the fleet to stand down, sir?',CU(JO[0],JO[1],DA[0],DA[1],{h:1.7,fov:24}),{wind:.5,v:'josiah2_mercury_2',d:2.6}),
  LINE('darius',0,'Not yet, Josiah. Give the wanderer a head start.',CU(DA[0],DA[1],JO[0],JO[1],{h:1.74,d:1.8,fov:20}),{zoom:[22,17],wind:.5,hold:1.6,v:'darius_mercury_6',d:4.6})];
 /* a still scene, but o.lie only works in a scene that moves */
 sc.fx=()=>({fx:[],bolts:[]});
 return{scene:sc,cut}})();
BATTLES.mercuryD=(R=>({...R,cast:[...new Set([...R.cast,'darius','croxian'])],
 units:R.units.map(u=>u.name==='Darius Ancin'?{...u,you:1,pos:[.16,.66]}:{...u,you:0}),
 gear:DARIUS_GEAR,meet:{'Thomas Hawthorne':['Darius. You came yourself. You never come yourself.','Look at me. Look at what I did for your Federation while you smiled at the xenos!']},
 after:D_END.cut,afterScene:D_END.scene,
 victory:['Defeat Thomas Hawthorne, Grand Imperarch of Terra Imperia.'],defeat:['Darius Ancin falls.','Hawthorne escapes Mercury.'],
 intro:['New London is free, and Terra Imperia has lost the Earth. Thomas Hawthorne commands what is left of his empire from a bunker in the Caloris Basin, under the biggest sun in Sol.',
  'The wanderer has gathered every enemy Hawthorne ever made: you, Hak Chompjak V, Vishara Erisconos and Josiah Williams II, with Croxian Mascar, spared in Karribassa, and his father Orion.',
  'Everyone is exactly where you need them. Cross the lava fields, break the Praetorians, and bring down the Grand Imperarch.'],
 open:[...R.open,['you','Say what you like, Thomas. Nobody here is listening.']],
 epitaph:{darius:['Darius Ancin falls on Mercury. Hawthorne steps over the President of the Federation and goes back to his war.','Hawthorne’s shuttle lifts off from the Caloris Basin. The Imperarch will rule another day.']},
 scene:[...R.scene,['darius',3.6,5.0,Math.PI+.3]],
 cut:[R.cut[0],R.cut[1],R.cut[2],
  LINE('darius',0,'Thomas. I gave you every chance a man could be given. You will not get another.',CU(3.6,5.0,0,-5,{h:1.74}),{card:DARIUS_CARD,v:'darius_mercury_1',d:6.2}),
  R.cut[3],R.cut[4]]}))(BATTLES.mercury);

/* Chapter 9: The Siege of Archiostal, 2126. Hawthorne is dead, and the President takes the Federation to the Grek's garden station
   over Malana, home of the stranger in violet. Am-Grek holds the temple city; when he falls, Archamus comes down from his light */
const FEDS=(z0,n=4)=>[...Array(n*2)].map((_,i)=>['trooper',(i%n-(n-1)/2)*1.9,z0+((i/n)|0)*1.7,Math.PI,{army:'fed'}]);
BATTLES.archiostalD=(R=>({...R,
 /* the chapter opens with Darius Ancin's ending from Mercury: the Nostra, the black ship, and the President on its bridge */
 prelude:'mercury',
 blue:'The Federation',red:'The Grek Empire',lists:['The Federation','The Grek Empire'],key:['Federation','Grek'],
 cast:['darius','josiah2','grek','grekf','traveller','trooper','apolinothanatus'],
 units:[
  ALLY({name:'Darius Ancin',rank:'President of the Federation',pos:[0,.60],lead:1,you:1,model:'darius',morale:8,troops:1.2,officers:[]}),
  ALLY({name:'Josiah Williams II',rank:'Son of British Command',pos:[.08,.68],sub:'Darius Ancin',model:'josiah2',morale:6,troops:1,officers:[]}),
  ALLY({name:'Hana Sato',rank:'Federation Marines',pos:[-.26,.48],model:'trooper',morale:5,troops:1,officers:['Ezra Kade']}),
  ALLY({name:'Ruben Achterberg',rank:'Federation Marines',pos:[.28,.48],model:'trooper',morale:4,troops:.9,officers:[]}),
  ALLY({name:'Amara Okafor',rank:'Martian Militia',pos:[-.14,.78],model:'trooper',morale:4,troops:.85,officers:['Dev Raman']}),
  ALLY({name:'Rowan Pike',rank:'Federation Captain',pos:[.18,.80],model:'trooper',morale:4,troops:.8,officers:[]}),
  ...R.units.filter(u=>u.side==='r').map(u=>u.name==='Archamus'?{...u,late:{note:' has come down from his light!',big:'ARCHAMUS'}}:u)],
 bosses:['Am-Grek'],bossLast:'Archamus',bossTheme:'assets/the_light_egg.mp3',
 bossWin:'Archamus falls beneath his own Spire, and the gardens of Archiostal go quiet. Am-Grek is gone, fled home to Carax. The Federation knows the way now.',
 victory:['Defeat Am-Grek, High Hierarch of the Grek.','Then defeat Archamus.'],defeat:['Darius Ancin falls.','The Grek fleet reaches Archiostal.'],
 intro:['Hawthorne is dead on Mercury, and the Earth is the Federation’s again. Nobody has asked who killed him. You have: a stranger in violet armour, who the Grek call Archamus, and who walked home afterwards to Archiostal.',
  'Archiostal is the Grek’s garden station over Malana: forest, lawns and a winding river under a glass canopy, a temple city at its heart, and the Spire of Archamus above it all. Am-Grek, High Hierarch of the Grek, holds the temple city with the wardens of the station.',
  'The Grek have been the Federation’s allies for a generation. Land at Dock Seven, cross the gardens, and break Am-Grek before the Grek fleet arrives. Archamus will not stay in his light for long.'],
 gear:DARIUS_GEAR,
 open:[['Am-Grek','Wardens of Archiostal! Hold the river!'],['Josiah Williams II','Dock Seven is ours, Mr President. The gardens are open.'],['you','Federation, with me. Nobody stops until we reach the Spire.']],
 voice:{'Wardens of Archiostal! Hold the river!':R.voice['Wardens of Archiostal! Hold the river!'],
  'Hierarch, fall back to Carax. You have held my gardens long enough. I will finish this.':R.voice['Hierarch, fall back to Carax. You have held my gardens long enough. I will finish this.']},
 meet:{'Am-Grek':'Three treaties I signed with you, President. Three. You did not even wait for the ink on the last one.',
  'Archamus':['Hierarch, fall back to Carax. You have held my gardens long enough. I will finish this.',
   'President Ancin. I walked a long way to end one tyrant. I did not expect to find another one standing behind him.',
   'On Mercury, everyone looked at Hawthorne’s body. Everyone but you. You were looking at me.']},
 fall:{'Am-Grek':'Wardens... fall back... to Carax...'},
 epitaph:{darius:['Darius Ancin falls in the gardens of Archiostal. The Grek bury him under their own trees, with honour, which he would have found very funny.','The Grek fleet comes out of the dark over Malana, and the Federation’s dropships lift off from Dock Seven, empty.']},
 scene:[['darius',0,4,Math.PI],['josiah2',-1.9,4.6,Math.PI-.2],...FEDS(6.6),['grek',0,-5,0],...GREKS(-10)],
 cut:[
  R.cut[0],
  LINE('grek',1,'President Ancin. Three treaties I signed with you. Three. And now you come to my holy station with guns.',CU(0,-5,0,4,{h:1.86}),{card:{name:'AM-GREK',rank:'High Hierarch of the Grek'},v:'grek_archiostal_1',d:10.5}),
  LINE('darius',0,'Hierarch. The Federation has been very patient with the Grek. Patience is not the same as permission.',CU(0,4,0,-5,{h:1.74}),{card:DARIUS_CARD,v:'darius_archiostal_1',d:8.0}),
  LINE('grek',1,'The god of my people walked into Sol and ended your tyrant for you. Is this how humans give thanks?',CU(0,-5,0,4,{h:1.86,d:2.4,fov:26,side:-.4}),{v:'grek_archiostal_2',d:8.7}),
  LINE('darius',0,'Archamus killed a citizen of the Federation on Mercury. The Federation would like a word with him.',CU(0,4,0,-5,{h:1.74,fov:24}),{zoom:[26,22],v:'darius_archiostal_2',d:6.5}),
  LINE('josiah2',0,'Dropships are down at Dock Seven, sir. There is always another war. My father used to say so.',CU(-1.9,4.6,0,-5,{h:1.7}),{v:'josiah2_archiostal_1',d:6.9}),
  LINE('grek',1,'Homo sapiens. You bury one tyrant and crown the next before the grave is cold.',CU(0,-5,0,4,{h:1.86,d:1.9,fov:22}),{zoom:[24,18],zt:.4,v:'grek_archiostal_3',d:9.1}),
  R.cut[R.cut.length-1]]}))(BATTLES.archiostal);

/* Chapter 10: Carax: The Grand Jewel, 2127. The Grek capital, circling Sagittarius A*, three ways. The Catharsis got there first:
   Lord Zark (red) holds the Bastion with Draven and Thomas Hawthorne, back from the dead. The Federation (blue) lands at the spaceport,
   and the Grek Empire (yellow) under Am-Grek and Archamus, with the wanderer beside them, comes down in the east to take their capital back.
   The opening is Croxian's Siege of Carax (CARAX_CUT) with the armies changed round: the Federation where Terra Imperia stood, the
   Catharsis at the Bastion gate where the Grek stood, and the Grek on the eastern landing ground where the Catharsis stood. The same
   shots and timings, new words, none of them recorded yet */
const CARAX_D=(()=>{
 const GK=[0,-21],CT=[87,63],near=(x,z,[a,b],r)=>Math.abs(x-a)<r&&Math.abs(z-b)<r;
 const sc=[];
 for(const[m,x,z,r,o]of CARAX_CUT.scene){const oo={...(o||{})};let n=m;
  if(m==='thomas')n='darius';else if(m==='croxian')n='josiah2';
  else if(m==='orion'||m==='malia'||m==='james'){n='trooper';oo.army='fed'}
  else if(m==='trooper')oo.army='fed';
  /* the Bastion gate: Lord Zark where Am-Grek stood, Hawthorne where Archamus stood, the brood in the wardens' ranks */
  else if(near(x,z,GK,16)&&(m==='grek'||m==='grekf'||m==='traveller')){n=x===GK[0]-2&&z===GK[1]-5?'zark':m==='traveller'?'hawthorneC':'cathalien';oo.side='r'}
  /* the eastern landing ground: Am-Grek where Zark stood, Archamus where Hak stood, the wanderer where Draven stood, the wardens in the brood's ranks */
  else if(near(x,z,CT,30)){n={zark:'grek',hak:'traveller',draven:'wanderer',vishara:'grekf',cathalien:sc.length%3===1?'grekf':'grek'}[m]||m;oo.side='y';
   /* Archamus and the wanderer turn to the avenue, where their close shots are taken from */
   if(n==='traveller'||n==='wanderer'){sc.push([n,x,z,Math.atan2(CT[0]-10-x,CT[1]-z),oo]);continue}}
  /* the melee on the avenue: brood where the wardens fought, wardens where the brood fought */
  else if(m==='grek'||m==='grekf'){n='cathalien';oo.side='r'}
  else if(m==='cathalien'){n=sc.length%3===1?'grekf':'grek';oo.side='y'}
  sc.push([n,x,z,r,oo])}
 /* Draven beside his lord at the gate */
 sc.push(['draven',GK[0]-4.6,GK[1]-5.8,.15,{side:'r'}]);
 sc.local=CARAX_CUT.scene.local;sc.fx=CARAX_CUT.scene.fx;
 /* close shots for the people now standing where others stood: Zark and Hawthorne are taller than the Grek, the Grek shorter than Zark */
 const ZK=CU(GK[0]-2,GK[1]-5,GK[0]-2,GK[1]+20,{h:3.3,d:5.4,fov:32}),HC=k=>CU(GK[0]+2,GK[1]-5.4,GK[0]+2,GK[1]+20,{h:2.25,...k}),
  AG=k=>CU(CT[0]+9,CT[1]-1,CT[0]-10,CT[1]-1,{h:1.86,...k}),AR=k=>CU(CT[0]+9.4,CT[1]+2.2,CT[0]-10,CT[1],{h:1.78,...k}),WD=k=>CU(CT[0]+8.2,CT[1]-3.6,CT[0]-10,CT[1],{h:1.52,...k});
 /* what each speaking shot says now, in order, and the camera when someone else stands there */
 const SAYS=[['darius','Federation! Eyes on me!'],['darius','Behind me stands the Bastion of Carax. The jewel at the heart of the galaxy.'],
  ['darius','The Catharsis took it from the Grek. Tonight, we take it from them.'],['darius','Up the avenue! The Bastion is ours by nightfall!'],['fed','For the Federation!'],
  ['zark','The Bastion is mine now, little President. Come and ask for it.',ZK,{name:'LORD ZARK',rank:'The Prime Evil'}],
  ['hawthorneC','Hello, Darius. Did you think the chain died with me?',HC({d:4.2,fov:30}),{name:'THOMAS HAWTHORNE',rank:'Of the Catharsis'}],
  ['grek','Lord Zark. Mr President. Two thieves in my house at once. How thoughtful.',AG({d:2.8,fov:30}),{name:'AM-GREK',rank:'High Hierarch of the Grek'}],
  ['grek','Archamus. Wanderer. With me.',AG({d:2.2,fov:26,side:-.5})],
  ['traveller','Carax does not fall twice. Not to the Prime Evil, and not to you.',AR({d:3.6,fov:30}),{name:'ARCHAMUS',rank:'The Prime Good'}],
  ['traveller','Take the gate, Hierarch. I will take the President.',AR({d:3.0,fov:27,side:-.5})],
  ['wanderer','That black ship over the Nostra flew Federation colours, Ancin. I watched it burn my ship.',WD({d:3.0,fov:30}),{name:'THE WANDERER',rank:'Exploration Division'}],
  ['traveller','Then today the wanderer collects.',AR({d:2.8,fov:24})],
  ['wanderer','You put me on that ice.',WD({d:2.4,fov:24,side:-.4})],
  ['grek','Wardens! Take back the Bastion!',AG({d:3.4,fov:34})],
  ['josiah2','You heard the President. Second wave, with me!']];
 let n=0;const cut=CARAX_CUT.cut.map(c=>{const o={...c};if(o.id==='title')o.slam={name:'CARAX: THE GRAND JEWEL',rank:'The Bastion, under the black sun'};
  if(!o.say)return o;const[by,say,cam,slam]=SAYS[n++];delete o.v;delete o.slam;o.by=by;o.say=say;
  /* the gate is the Catharsis' now (red), the landing ground the Grek's (yellow) */
  if(o.foe===1)o.foe=2;else if(o.foe===2)o.foe=1;if(by==='zark'||by==='hawthorneC')o.foe=1;if(by==='grek'||by==='traveller'||by==='wanderer')o.foe=2;
  if(cam){o.cam=cam;delete o.zoom}if(slam)o.slam=slam;return o});
 /* the recorded lines, in the order they are said (assets/voice/*_carax_*): each shot lasts at least as long as its line */
 {const VN=['darius_carax_1','darius_carax_2','darius_carax_3','darius_carax_4','fed_carax_1','zark_carax_1','hawthorneC_carax_1','grek_carax_1','grek_carax_2','traveller_carax_1','traveller_carax_2','wanderer_carax_1','traveller_carax_3','wanderer_carax_2','grek_carax_3','josiah2_carax_1'],VD=[2.43,5.15,4.28,3.47,1.80,4.52,3.97,8.28,3.97,6.22,5.15,6.77,5.07,2.35,3.47,3.87];let m=0;for(const c of cut)if(c.say){c.v=VN[m];c.d=Math.max(c.d,VD[m]+.15);m++}}
 /* where a shot was made longer for its line, the scene's clock runs slower while it plays (sc.warp), so the charges, shells and falls
    still land on the shots they were timed for in Croxian's opening */
 {const L=c=>c.d+(c.hold||.55),O=CARAX_CUT.cut.map(L),N=cut.map(L);
  sc.warp=t=>{let a=0,b=0;for(let k=0;k<N.length;k++){if(t<a+N[k]||k===N.length-1)return b+(t-a)*O[k]/N[k];a+=N[k];b+=O[k]}return t}}
 return{scene:sc,cut}})();
BATTLES.caraxD={name:'CARAX: THE GRAND JEWEL',title:'Carax: The Grand Jewel',when:'THE BASTION OF CARAX, ORBITING SAGITTARIUS A*, 2127 A.D.',set:'carax',clock:"30'00\"00",clockName:'The Grek take back the Bastion in',place:'Carax',
 blue:'The Federation',red:'The Catharsis',yellow:'The Grek Empire',lists:['The Federation','The Catharsis','The Grek Empire'],key:['Federation','Catharsis','Grek Empire'],
 cast:['darius','josiah2','grek','grekf','traveller','wanderer','zark','draven','hawthorneC','cathalien','trooper'],
 units:[
  /* the Federation on the spaceport deck: the President commands, Josiah Williams II leads the second wave */
  ALLY({name:'Darius Ancin',rank:'President of the Federation',pos:[0,.62],lead:1,you:1,model:'darius',morale:8,troops:1.4,officers:[]}),
  ALLY({name:'Josiah Williams II',rank:'Son of British Command',pos:[.07,.69],sub:'Darius Ancin',model:'josiah2',morale:7,troops:1.1,officers:[]}),
  ALLY({name:'Hana Sato',rank:'Federation Marines',pos:[-.24,.52],model:'trooper',morale:5,troops:1,officers:['Ezra Kade']}),
  ALLY({name:'Ruben Achterberg',rank:'Federation Marines',pos:[.26,.52],model:'trooper',morale:4,troops:.95,officers:[]}),
  ALLY({name:'Amara Okafor',rank:'Martian Militia',pos:[-.12,.80],model:'trooper',morale:4,troops:.9,officers:['Dev Raman']}),
  /* the Catharsis holds the Bastion: Lord Zark, Draven, and Hawthorne, whom Zark took off Mercury, with the broods round the gate */
  {...CATH({name:'Lord Zark',rank:'The Prime Evil',pos:[0,-.62],lead:1,model:'zark',morale:9,troops:2.2,officers:['Draven','Thomas Hawthorne','Brood of Xonexi','Brood of the Hollow','Brood of the Black Sun','Brood of the Core']}),side:'r'},
  {...CATH({name:'Draven',sub:'Lord Zark',rank:'Disciple of Sevirrus',pos:[-.20,-.44],model:'draven',morale:7,troops:1.4}),side:'r'},
  {...CATH({name:'Thomas Hawthorne',sub:'Lord Zark',rank:'Of the Catharsis',pos:[.22,-.46],model:'hawthorneC',star:1,morale:8,troops:1.5}),side:'r'},
  {...CATH({name:'Brood of Ulmira',rank:'Catharsis Broodlord',pos:[-.46,-.12],morale:6,troops:1.4}),side:'r'},
  {...CATH({name:'Brood of Tallax',rank:'Catharsis Broodlord',pos:[.40,-.20],morale:6,troops:1.4}),side:'r'},
  ...['Brood of Xonexi','Brood of the Hollow','Brood of the Black Sun','Brood of the Core'].map((nm,i)=>({...CATH({name:nm,sub:'Lord Zark',rank:'Catharsis Spawn',pos:[[-.34,-.30],[.10,-.30],[-.12,-.30],[0,-.84]][i],morale:5,troops:1.2}),side:'r'})),
  /* the Grek Empire comes down in the east to take its capital back: Am-Grek, Archamus, and the wanderer, whose pod came down at Carax,
     with the wanderer's crew as officers */
  {...GREK({name:'Am-Grek',rank:'High Hierarch of the Grek',pos:[.72,-.04],lead:1,morale:8,troops:1.6,officers:['Ulmavek','Ossithar','Taravesh']}),side:'y'},
  {...GREK({name:'Ulmavek',sub:'Am-Grek',rank:'Warden of Carax',pos:[.80,.08],morale:5,troops:1}),side:'y'},
  {...GREK({name:'Ossithar',sub:'Am-Grek',rank:'Warden of Carax',pos:[.56,.10],morale:5,troops:1}),side:'y'},
  {...GREK({name:'Taravesh',sub:'Am-Grek',rank:'Warden of the Temple',pos:[.58,-.22],model:'grek',morale:5,troops:.9}),side:'y'},
  {...GREK({name:'Archamus',rank:'The Prime Good',pos:[.64,.32],model:'traveller',star:1,morale:9,troops:1.3}),side:'y'},
  {side:'y',army:'fed',name:'The Wanderer',rank:'Exploration Division',star:1,pos:[.82,-.30],model:'wanderer',morale:8,troops:1,
   officers:['Khazglar','Charon','Kizna','Nyrexia Erisconos','Croxian Mascar','Orion Mascar','James Brown','Malia de Toro']},
  /* Hak Chompjak V has come to stand with the Grek, with the sons of Arixal and Timpur IV, First Consul of the Republic of Timpur, who serves under him
     with the Republic's own soldiers (Timpur Soldiers, assets/tared.js; see js/hak.js) */
  {side:'y',army:'ti',name:'Hak Chompjak V',rank:'Emperor of the Chompy Empire',pos:[.80,.44],model:'hak',morale:7,troops:1.2,officers:['Kiv Chompjak','Zhar Chompjak','Ulma Chompjak','Timpur IV']},
  {side:'y',army:'timpur',race:'timpur',name:'Timpur IV',sub:'Hak Chompjak V',rank:'First Consul of the Republic of Timpur',pos:[.90,.54],model:'timpur',morale:5,troops:.9,officers:[]},
  /* and Vishara Erisconos, with the oathsworn of her court (her sister Nyrexia marches with the wanderer) */
  {side:'y',army:'ti',name:'Vishara Erisconos',rank:'Matriarch of Eris',pos:[.84,-.48],model:'vishara',morale:7,troops:1.1,officers:['Corvane Ithe','Isolde Vrenn','Ilsa Dorne','Thaddar Vey']},
  {side:'y',army:'ti',name:'Corvane Ithe',sub:'Vishara Erisconos',rank:'Oathsworn of Eris',pos:[.92,-.38],model:'erisian',morale:5,troops:1,officers:[]},
  {side:'y',army:'ti',name:'Isolde Vrenn',sub:'Vishara Erisconos',rank:'Oathsworn of Eris',pos:[.92,-.58],model:'erisianf',morale:5,troops:.95,officers:[]},
  {side:'y',army:'ti',name:'Ilsa Dorne',sub:'Vishara Erisconos',rank:'Frost Warden of Eris',pos:[.78,-.64],model:'erisianf',morale:4,troops:.9,officers:[]},
  {side:'y',army:'ti',name:'Thaddar Vey',sub:'Vishara Erisconos',rank:'Frost Warden of Eris',pos:[.68,-.72],model:'erisian',morale:4,troops:.9,officers:[]}],
 beacons:[[-.40,-.48,0],[.36,-.50,0],[0,-.80,0],[.62,.20,2],[.70,-.26,2],[.86,.04,2],[-.30,.80,1],[.30,.80,1],[-.70,.30,1]],
 bosses:['Lord Zark','Thomas Hawthorne','Am-Grek','Archamus','The Wanderer'],
 bossWin:'Lord Zark is thrown down the steps of the Bastion, and Am-Grek, Archamus and the wanderer are beaten on the avenue. Carax, the jewel at the heart of the galaxy, belongs to the Human Federation of Sol.',
 victory:['Defeat Lord Zark and Thomas Hawthorne of the Catharsis, who hold the Bastion.','Defeat Am-Grek, Archamus and the wanderer of the Grek Empire.','The other two armies fight each other as well as you.'],
 defeat:['Darius Ancin falls.','The Grek take back the Bastion.'],
 intro:['Archiostal is the Federation’s. Am-Grek ran home to Carax, the Grek capital, circling the black hole at the heart of the galaxy, and showed you the way there himself. Someone else got there first.',
  'Lord Zark, the Prime Evil, has come out of the core with the Catharsis and taken the Bastion. Hawthorne is at his side: Zark took him off Mercury, and he did not stay dead. Now Am-Grek is back with Archamus to take his capital home, and the wanderer is with them. Their pod came down at Carax after the Nostra was lost, and their crew has found them there: Khazglar, Charon, Kizna, Nyrexia Erisconos, Croxian and Orion Mascar, James Brown and Malia de Toro. Hak Chompjak V and Vishara Erisconos have heard what you did at Archiostal, and they march with the Grek.',
  'Three armies, one fortress. Land at the spaceport, march up the grand avenue, break the Catharsis at the Bastion and the Grek in the east. Carax is the crown jewel of the galaxy. Take it before the Grek take it back.'],
 gear:DARIUS_GEAR,
 open:[['Lord Zark','The Bastion is mine. Let them all come.'],['Am-Grek','Wardens! Take back the Bastion!'],['you','Two armies between us and the Bastion. Good. Federation, with me.']],
 cutMusic:'assets/music/carax.mp3',
 voice:{'FOR LORD ZARK!':['hawthorneC_3',2.27,'hawthorneC'],'My lord… forgive me…':['hawthorneC_4',2.85,'hawthorneC']},
 meet:{'Lord Zark':['Mr President. You and I want the same thing. Only one of us is honest about it.','The Grek knelt to me once before. You will kneel too.'],
  'Thomas Hawthorne':['Darius. Did you think the chain died with me?','FOR LORD ZARK!'],
  'Draven':'Another human who wants the heart of the galaxy. Turn back.',
  'Am-Grek':'You followed me home, President. I led you here myself, did I not?',
  'Archamus':'You let the wanderer believe you were a friend. I never did.',
  'The Wanderer':['That black ship over the Nostra flew Federation colours. I saw them burn.','It was you all along, Ancin. Hawthorne tried to tell me. I did not listen.']},
 fall:{'Thomas Hawthorne':'My lord… forgive me…','The Wanderer':'This is not over, Ancin...','Lord Zark':'This galaxy... is still... mine...'},
 epitaph:{darius:['Darius Ancin falls on the grand avenue of Carax, a few hundred metres short of his crown jewel.','The Grek take back the Bastion of Carax, and the Federation’s army is left on the avenue.']},
 cardCam:{e:[[40,26,70],[32,21,58]],l:[0,16,-54]},
 scene:CARAX_D.scene,cut:CARAX_D.cut,
 /* after the battle: the President at the gate of the Bastion, with the Hierarch at his feet. Heights are above the ground where they stand */
 after:(()=>{const DA=[0,-20],JO=[2.2,-18.6],AG=[.3,-24],AH=[-1.45,-24];return[
  {d:3.6,hold:.3,cam:[[6,3.2,-9],[4.6,2.8,-11],[0,1.2,-22],[0,1.3,-22],40],wind:1.2},
  LINE('josiah2',0,'The Bastion is ours, Mr President. The Catharsis has gone back into the dark, and the Grek are laying down their arms.',CU(JO[0],JO[1],DA[0],DA[1],{h:1.7}),{v:'josiah2_carax_2',d:8.8}),
  LINE('grek',1,'You... called us friends... for thirty years...',[[AH[0]-.7,1.0,AH[1]+1.7],[AH[0]-.72,.95,AH[1]+1.55],[AH[0],.3,AH[1]],[AH[0],.28,AH[1]],32],{v:'grek_carax_6',d:5.4}),
  LINE('darius',0,'And the Federation keeps its friends, Hierarch. It keeps them very close.',CU(DA[0],DA[1],AG[0],AG[1],{h:1.74,fov:26}),{v:'darius_carax_6',d:5.9}),
  LINE('josiah2',0,'The Chompy Empire and Eris will have heard by now, sir.',CU(JO[0],JO[1],DA[0],DA[1],{h:1.7,fov:24}),{v:'josiah2_carax_3',d:4.4}),
  LINE('darius',0,'Let them hear, Josiah. We crawled out of the rubble once. Now we find out how high we can climb.',CU(DA[0],DA[1],DA[0]+1.2,DA[1]-4,{h:1.74,fov:24}),{v:'darius_carax_7',d:8.2}),
  LINE('darius',0,'Carax. A crown jewel. And it is only the first.',CU(DA[0],DA[1],0,-60,{h:1.74,d:2.0,fov:22}),{v:'darius_carax_8',d:6.5}),
  /* and the second: Sagittarius A*, rising behind the Bastion (seen from down the avenue), is the way to Andromeda, and Alt-Zerry, the frozen world nobody has claimed at the heart of it
     (as in Nostravector Remastered: fly through the event horizon and you come out at M31*) */
  LINE('josiah2',0,'The first, sir? This is the heart of the galaxy. There is nowhere further to go.',CU(JO[0],JO[1],DA[0],DA[1],{h:1.7,fov:24}),{v:'josiah2_carax_4',d:6.5}),
  LINE('darius',0,'Look up, Josiah. That black hole is not the end of the road. It is a door.',[[3,2,16],[2.6,1.8,12],[0,28,-60],[0,34,-60],66],{wind:1.4,v:'darius_carax_9',d:6.2}),
  LINE('darius',0,'Go through its event horizon and you come out two and a half million light-years away, in the Andromeda Galaxy.',CU(DA[0],DA[1],DA[0]+1.2,DA[1]-4,{h:1.74,fov:24}),{v:'darius_carax_10',d:7.6}),
  LINE('darius',0,'At its heart there is a black hole thirty times the size of this one. And a frozen world circling it, Alt-Zerry, that no one has ever claimed.',CU(DA[0],DA[1],DA[0]-1.6,DA[1]-4,{h:1.74,fov:22}),{v:'darius_carax_11',d:10.5}),
  LINE('josiah2',0,'Andromeda, sir? No human has ever been there.',CU(JO[0],JO[1],DA[0],DA[1],{h:1.7,fov:24}),{v:'josiah2_carax_5',d:4.2}),
  LINE('darius',0,'Then the Federation will be the first. Whoever holds Carax holds the door, and I hold Carax.',CU(DA[0],DA[1],DA[0]+1.2,DA[1]-4,{h:1.74,fov:24}),{v:'darius_carax_12',d:7.7}),
  LINE('darius',0,'Alt-Zerry. That will be the second jewel.',CU(DA[0],DA[1],0,-60,{h:1.74,d:2.0,fov:22}),{zoom:[24,18],hold:1.8,v:'darius_carax_13',d:4.1})]})(),
 afterScene:Object.assign([['darius',0,-20,Math.PI],['josiah2',2.2,-18.6,Math.PI+.6],['grek',.3,-24,Math.PI/2,{lie:1}]],{local:1,fx:()=>({fx:[],bolts:[]})})};

/* Chapter 6: The Blockade of Janira Prime. Orion fights under Hak beside the wanderer, against his own son */
BATTLES.janiraO=(R=>({...R,
 units:R.units.map(u=>u.name==='Hak Chompjak V'?{...u,officers:u.officers.filter(n=>n!=='Orion Mascar')}:u.you?{...u,you:0}:u).flatMap(u=>u.name==='The Wanderer'?[u,
  {side:'b',army:'fed',name:'Orion Mascar',rank:'Commander of British Command',pos:[-.12,.72],sub:'Hak Chompjak V',model:'orion',morale:6,troops:.6,officers:[],you:1}]:[u]),
 gear:ORION_GEAR,defeat:['Orion Mascar falls.','The blockade closes around Karribassa.'],
 intro:['Terra Imperia has blockaded Janira Prime and occupied Karribassa, Emperor Hak Chompjak’s window on Sol. Hak has rallied what is left of his guard at the refuge north of the palace.',
  'You have come with the wanderer to fight under Hak. Across the canal, Croxian Mascar and Malia de Toro hold the Imperial forecourt. Your son will not leave while Malia still stands.',
  'Cross the canal bridges with Hak, take the forecourt, and defeat them both. Then the wanderer will decide what becomes of Croxian.'],
 open:[['Hak Chompjak V','Karribassa, with me! We take back the forecourt.'],['Croxian Mascar','Hold the forecourt. Nobody crosses the canal.'],['you','Croxian is mine. Nobody else touches him.']],
 meet:{'Croxian Mascar':'So you chose them, Father. Over Terra Imperia, over Hawthorne, over me. Let me show you what that choice cost.','Malia de Toro':'Commander Mascar. You are not in my schedule. I will make room.'},
 epitaph:{orion:['Orion Mascar falls in the forecourt of Karribassa, at his own son’s feet.','The blockade closes. Hak’s guard falls back to the refuge, and Terra Imperia keeps Janira Prime.']}}))(BATTLES.janira);

/* Chapter 7A: The Imperarch is Dead. The wanderer spared Croxian, so Orion turns against Hawthorne: the Wanderer's own Chapter 7A
   from where Orion stood, at the wanderer's side with his son, crossing the lava fields to bring the Imperarch down */
/* ---------- Orion's Chapter 7A, after the battle: the stranger in violet has gone back into the heat haze, and Thomas Hawthorne
   lies on the basalt of the Caloris Basin. Orion kneels over the boy he raised. Hawthorne has five things left to say; Orion has ten,
   and by the end of them he is folded over in the dust with his hands over his eyes. Then the Nostra, and Darius Ancin's ending.
   Slow, still shots: no shake, no flashes. Positions in metres from the field's anchor. VD: the recorded lengths, once there ---------- */
/* ---------- Orion's Chapter 7A, after the battle: the stranger in violet has gone back into the heat haze, and Thomas Hawthorne
   lies on the basalt of the Caloris Basin. Orion kneels over the boy he raised. Hawthorne has five things left to say; Orion has ten,
   and by the end of them he is folded over in the dust with his hands over his eyes. Then the Nostra, and Darius Ancin's ending.
   Slow, still shots: no shake, no flashes. Positions in metres from the field's anchor. VD: the recorded lengths, once there ---------- */
/* ---------- Orion's Chapter 7A, after the battle: the stranger in violet has gone back into the heat haze, and Thomas Hawthorne
   lies on the basalt of the Caloris Basin. Orion kneels over the boy he raised. Hawthorne has six things left to say, the last of them about Ancin; Orion has ten,
   and by the end of them he is folded over in the dust with his hands over his eyes. Then the Nostra, and Darius Ancin's ending.
   Slow, still shots: no shake, no flashes. Positions in metres from the field's anchor. VD: the recorded lengths, once there ---------- */
/* ---------- Orion's Chapter 7A, after the battle: the stranger in violet has gone back into the heat haze, and Thomas Hawthorne
   lies on the basalt of the Caloris Basin. Orion kneels over the boy he raised. Hawthorne has six things left to say, the last of them about Ancin; Orion has ten,
   and by the end of them he is folded over in the dust with his hands over his eyes. Then the Nostra, and Darius Ancin's ending.
   Slow, still shots: no shake, no flashes. Positions in metres from the field's anchor. VD: the recorded lengths, once there ---------- */
const OA_END=(()=>{
 const TH=[-.2,0],OR=[-1.2,.85],CX=[1.9,2.9],WN=[2.2,-2.4],HD=[-1.95,0];
 const L=[
  ['orion','Tom. Tom, look at me. Stay with me.'],
  ['thomas','Orion... is that you? I can’t see the sky.'],
  ['orion','I’m here. I’m right here. Don’t you dare close your eyes.'],
  ['thomas','That armour... I prayed I would never see it again. And I ran from it. Again.'],
  ['orion','You were sixteen when they gave you to me. A shelter under London, and you would not stop asking questions.'],
  ['thomas','Do you remember the beacons? The whole city saw them. We were going to fix everything.'],
  ['orion','I remember. I taught you to hold a rifle. I taught you never to shoot a man with his hands up.'],
  ['thomas','I only wanted to keep them safe. Our own. That’s all I ever...'],
  ['orion','I never taught you how to stop. That was my fault, Tom. That was always my fault.'],
  ['thomas','Tell Croxian... I’m sorry. Tell him Tom said...'],
  ['thomas','Please... stop... him...'],
  ['orion','Tom? ...Tom.'],
  ['orion','No. No, no, no. Come back. Come back, you stubborn boy. Please.'],
  ['orion','We were supposed to grow old arguing about this. In a garden somewhere. Not here.'],
  ['orion','Then it’s over, you said at Harbin. It’s actually over. You were wrong, Tom. You were always too hopeful.'],
  ['orion','I’m sorry. I should have come home sooner.']];
 const VD=[4.36,4.52,5.41,7.08,7.24,6.61,7.24,5.72,6.43,4.60,2.77,2.12,6.11,6.77,10.53,6.19]; /* orion_7a_7 to orion_7a_22, in the order said */
 /* each line's shot: slow, close, low; Orion's face, Tom's face, the two of them, and further away as he breaks */
 /* camera helpers: F, Orion's face (from the body's side, looking up at him); H, Tom's face, low on the ground; TWO, the two of them */
 const F=(d=1.3,h=1.38,fov=28,sx=.35)=>[[OR[0]+sx,h+.02,OR[1]-d],[OR[0]+sx*.8,h,OR[1]-d+.12],[OR[0],h-.06,OR[1]],[OR[0],h-.08,OR[1]],fov],
  H=(fov=32)=>[[HD[0]-.7,.95,HD[1]+1.7],[HD[0]-.72,.9,HD[1]+1.55],[HD[0],.25,HD[1]],[HD[0],.24,HD[1]],fov],
  TWO=(fov=32)=>[[OR[0]+2.1,1.35,OR[1]+1.9],[OR[0]+1.8,1.25,OR[1]+1.6],[OR[0]-.2,.7,OR[1]-.5],[OR[0]-.2,.7,OR[1]-.5],fov];
 const cams=[TWO(34),H(34),F(1.3,1.38,30),[[HD[0]+1.3,1.25,HD[1]-1.6],[HD[0]+1.2,1.2,HD[1]-1.45],[HD[0]+.3,.25,HD[1]],[HD[0]+.3,.25,HD[1]],32],
  [[OR[0]+3.6,1.4,OR[1]+.4],[OR[0]+3.0,1.3,OR[1]+.35],[OR[0]-.3,.75,OR[1]-.4],[OR[0]-.3,.75,OR[1]-.4],30],H(30),F(1.4,1.38,28),
  [[OR[0]+1.6,2.3,OR[1]-2.1],[OR[0]+1.5,2.1,OR[1]-1.95],[OR[0]-.3,.45,OR[1]-.6],[OR[0]-.3,.45,OR[1]-.6],36],F(1.3,1.3,26),H(28),H(22),
  TWO(30),F(1.3,1.12,28),[[OR[0]+4.2,1.6,OR[1]+3.2],[OR[0]+3.8,1.5,OR[1]+2.9],[OR[0],.6,OR[1]-.3],[OR[0],.6,OR[1]-.3],32],
  [[CX[0]-1.5,1.7,CX[1]-1.3],[CX[0]-1.35,1.68,CX[1]-1.18],[CX[0],1.6,CX[1]],[CX[0],1.58,CX[1]],28],F(1.6,1.05,30,.6)];
 const cut=[{d:4.2,hold:.3,cam:[[6,2.6,6],[4.5,2.1,4.6],[-1,.4,.3],[-1,.4,.3],38],wind:.5}];
 L.forEach(([by,say],i)=>{const w=say.split(' ').length,d=Math.max(VD[i]?VD[i]+.15:0,Math.max(2.6,w*.38+1.2));
  cut.push({id:'l'+i,by,foe:0,d,hold:.35,say,cam:cams[i],wind:.5,...(VD[i]?{v:'orion_7a_'+(7+i)}:{})})});
 /* and the camera rises away from him, still rocking in the dust, before the Nostra */
 cut.push({id:'out',d:6.5,hold:1.2,cam:[[OR[0]+1.2,1.3,OR[1]+1.4],[OR[0]+4,9,OR[1]+6],[OR[0]-.3,.5,OR[1]-.3],[OR[0]-.4,.3,OR[1]-.4],36],wind:.6});
 const T={};{let a=0;for(const c of cut){if(c.id)T[c.id]=a;a+=c.d+(c.hold||.55)}}
 /* who is there: Tom on his back, Orion kneeling over him; Croxian and the wanderer a few steps away, keeping back */
 const sc=[['thomas',TH[0],TH[1],Math.PI/2,{lie:1}],
  ['orion',OR[0],OR[1],Math.PI,{grieve:[[0,.55,0],[T.l11,.55,0],[T.l12,.82,.25],[T.l13,1,.55],[T.out+6,1,.8]]}],
  ['croxian',CX[0],CX[1],-2.4,{}],['wanderer',WN[0],WN[1],-1.0,{}]];
 /* his tears, once Tom has gone */
 sc.fx=ct=>{const F=[];if(ct<T.l12)return{fx:F,bolts:[]};for(let i=0;i<10;i++){const p=(ct*.9+i*.37)%1,s=i%2?1:-1;
  F.push({kind:'spark',x:OR[0]+s*.07,z:OR[1]-.25,y:1.12-p*1.0,s:.022,col:[.55,.75,1.1],t:p*.5,life:1})}return{fx:F,bolts:[]}};
 return{scene:sc,cut}})();
BATTLES.mercuryOA=(R=>({...R,
 units:R.units.flatMap(u=>u.name==='The Wanderer'?[{...u,you:0,officers:u.officers.filter(n=>n!=='Orion Mascar'&&n!=='Croxian Mascar')},
   ALLY({name:'Orion Mascar',rank:'Commander of British Command',pos:[-.16,.62],model:'orion',morale:7,troops:1.1,officers:['Croxian Mascar'],you:1})]:[u]),
 gear:ORION_GEAR,
 cast:[...new Set([...R.cast,'orion','croxian'])],
 /* after the battle: Hawthorne dying, and Orion beside him (OA_END); then the Nostra, and Darius Ancin's ending (ENDS.mercuryOA) */
 after:OA_END.cut,afterScene:OA_END.scene,
 victory:['Defeat Thomas Hawthorne, Grand Imperarch of Terra Imperia.'],defeat:['Orion Mascar falls.','Hawthorne escapes Mercury.'],
 bossWin:'Hawthorne falls to his knees in front of the man who raised him. A stranger in violet armour steps out of the heat haze and kills him where he kneels. The Imperarch is dead.',
 meet:{'Thomas Hawthorne':['So you came after all, Orion. Not to stand with me. To finish me.','You taught me everything I know. Did you think I would not use it on you?']},
 voice:{'Orion. Of everyone in Sol, I never thought it would be you.':['orion_7a_2',6.03,'thomas'],'Neither did I, Tom.':['orion_7a_3',2.35,'orion'],'I am with you, Father. All the way to the bunker.':['orion_7a_4',3.63,'croxian'],'So you came after all, Orion. Not to stand with me. To finish me.':['orion_7a_5',6.11,'thomas'],'You taught me everything I know. Did you think I would not use it on you?':['orion_7a_6',4.99,'thomas']},
 intro:['The wanderer spared your son in Karribassa. Croxian is alive, and he is marching with you.',
  'Thomas Hawthorne, the boy you raised, commands what is left of his empire from a bunker in the Caloris Basin. The wanderer has gathered every enemy he ever made: Darius Ancin, Hak Chompjak V, Vishara Erisconos and Josiah Williams II.',
  'You bled beside Thomas in one war. Now you will end his. Cross the lava fields with the wanderer, break the Praetorians, and bring down the Grand Imperarch.'],
 open:[['Thomas Hawthorne','Orion. Of everyone in Sol, I never thought it would be you.'],['you','Neither did I, Tom.'],['Croxian Mascar','I am with you, Father. All the way to the bunker.'],['Thomas Hawthorne','SOL IS MINE! MINE! MINE!']],
 epitaph:{orion:['Orion Mascar falls on Mercury, in sight of the boy he raised. Croxian kneels by his father, and the war goes on without them.','Hawthorne’s shuttle lifts off from the Caloris Basin. The Imperarch will rule another day.']},
 scene:[['wanderer',0,4,Math.PI],['orion',-1.9,4.6,Math.PI-.2],['croxian',-3.7,5.1,Math.PI-.35],['josiah2',1.9,4.6,Math.PI+.2],['thomas',0,-5,0],...RANKS(-10)],
 cut:[R.cut[0],R.cut[1],R.cut[2],R.cut[3],
  {by:'croxian',foe:0,v:'orion_7a_1',d:3.6,say:'And I stand with my father. For once.',cam:CU(-3.7,5.1,0,-5,{h:1.76}),card:{name:'CROXIAN MASCAR',rank:'General of Terra Imperia'}},
  R.cut[4]]}))(BATTLES.mercury);

/* Chapter 7B: The Imperarch is Dead, three ways. The wanderer cut Croxian down, and Orion answers to nobody now: his own men (blue)
   against Terra Imperia (red) and the wanderer's alliance (yellow). Break the alliance's four leaders and the Traveller steps out in
   Hawthorne's camp: Hawthorne panics, the Traveller is Archamus, and both he and Hawthorne must fall to go on to Carax */
BATTLES.mercuryOB=(R=>({...R,
 blue:'Orion Mascar',red:'Terra Imperia',yellow:'The Wanderer',lists:['Orion Mascar','Terra Imperia','The Wanderer'],key:['Orion Mascar','Terra Imperia','The Wanderer'],
 cast:['orion','thomas','wanderer','josiah2','darius','hak','vishara','nyrexia','nico','traveller','trooper'],
 units:[
  {side:'b',army:'bc',name:'Orion Mascar',rank:'Avenger of Croxian Mascar',pos:[-.70,.40],lead:1,you:1,model:'orion',outfit:'ti',morale:8,troops:1.4,officers:['Ellis Ward','Corin Hale']},
  {side:'b',army:'bc',name:'Rhys Calloway',rank:'Veteran of British Command',pos:[-.56,.56],model:'trooper',morale:5,troops:1,officers:[]},
  {side:'b',army:'bc',name:'Moira Quinn',rank:'Veteran of British Command',pos:[-.84,.22],model:'trooper',morale:5,troops:.95,officers:[]},
  ...R.units.filter(u=>u.side==='r'&&u.name!=='Orion Mascar').map(u=>({...u,you:0,star:u.lead?u.star:0})),
  ...R.units.filter(u=>u.side==='b'&&!u.late).map(u=>({...u,side:'y',you:0,pos:[u.pos[0]+.24,u.pos[1]],officers:u.you?['Nico Brown']:u.officers})),
  /* once the wanderer's four leaders are down, the Traveller steps out of the heat haze inside Hawthorne's main camp, as he did for Croxian */
  ...R.units.filter(u=>u.name==='The Traveller').map(u=>{const th=R.units.find(z=>z.name==='Thomas Hawthorne');return{...u,side:'y',you:0,star:1,pos:[th.pos[0],th.pos[1]-.12],morale:8,troops:1.2,
   late:{note:' has stepped out of the heat haze, inside Hawthorne’s main camp!',big:'THE TRAVELLER'}}})],
 beacons:[[-.40,-.60,0],[.40,-.60,0],[0,-.92,0],[.76,.10,2],[.30,.86,2],[-.30,.86,2],[-.76,.30,1]],
 wrath:null,bosses:['The Wanderer','Darius Ancin','Hak Chompjak V','Vishara Erisconos'],bossLast:'The Traveller',bossWith:['Thomas Hawthorne'],bossTheme:'assets/the_light_egg.mp3',
 /* Hawthorne loses his nerve when the Traveller speaks, as he did on Croxian's side, with the same recordings; Croxian is dead, so his name is cut from the last */
 panic:{who:'Thomas Hawthorne',gap:4.5,reveal:{at:0,name:'Archamus'},lines:['No. No, no, no. Archamus. Not him. Anyone but him.',
  'I know that armour. I saw it once, a long time ago, and I prayed I would never see it again.',
  'They swore he was gone. They swore to me he would never come back to Sol!',
  'Seal the bunker! Get my shuttle ready! He has not come for the wanderer. He has come for me!',
  'You do not understand what he is. Stop him. Whatever it costs, stop him!']},
 mock:BATTLES.mercuryC.mock,
 bossWin:'Archamus falls in the ashes of Hawthorne’s camp, and the Grand Imperarch with him. But the wanderer has slipped away to their ship.',
 victory:['Defeat the wanderer, Darius Ancin, Hak Chompjak V and Vishara Erisconos.','Then defeat Thomas Hawthorne, and whatever comes out of the heat haze for him.','The other two armies fight each other as well as you.'],
 defeat:['Orion Mascar falls.','Hawthorne escapes Mercury.'],
 intro:['The wanderer cut your son down in Karribassa while he knelt in the dust. You buried him there with your own hands, and closed the channel.',
  'Now everyone who let it happen is on Mercury. Hawthorne, who sent Croxian to the ice. The wanderer, who killed him. And the friends of the wanderer, who watched.',
  'You have brought the last of British Command with you. Break Hawthorne’s Praetorians, break the wanderer’s alliance, and bring down every leader on the field.'],
 gear:ORION_GEAR,
 open:[['you','Wanderer! You cut my son down while he knelt. Now it is your turn.'],['Thomas Hawthorne','Orion! Stand down, or I will put you down with them.'],['The Wanderer','Stay clear of Orion. Hawthorne is the one we want.']],
 meet:{'The Wanderer':'Orion. I never wanted it to end like this. I am sorry about Croxian.','Thomas Hawthorne':'Orion. I told you there would always be a place for you at my side.',
  /* the Traveller's own recordings from Croxian's side, those that fit Orion; the last with Croxian's name cut out */
  'The Traveller':['Four commanders, and you broke every one of them. I came all this way to stand beside the wanderer, and you have left me no one to stand beside.',
   'The wanderer was going to bring me to the Imperarch. Now I will have to find my own way in.',
   'Stand aside, or fall where you stand. Either way, I am going through that door.']},
 voice:VO(['Wanderer! You cut my son down while he knelt. Now it is your turn.','orion_7b_5',6.27,'orion'],['Stay clear of Orion. Hawthorne is the one we want.','orion_7b_7',3.79,'wanderer'],
   ['Orion! Stand down, or I will put you down with them.','orion_7b_14',4.83,'thomas'],['Orion. I never wanted it to end like this. I am sorry about Croxian.','orion_7b_15',6.84,'wanderer'],['Orion. I told you there would always be a place for you at my side.','orion_7b_16',6.87,'thomas'],
  /* the Archamus scene, recorded for Croxian's Chapter 5 (thomas_crox_, traveller_crox_, traveller_mock_); the two ending in o have Croxian's name cut out */
  ['Four commanders, and you broke every one of them. I came all this way to stand beside the wanderer, and you have left me no one to stand beside.','traveller_crox_1',10.92,'traveller'],
  ['The wanderer was going to bring me to the Imperarch. Now I will have to find my own way in.','traveller_crox_3',7.08,'traveller'],
  ['Stand aside, or fall where you stand. Either way, I am going through that door.','traveller_crox_5o',6.77,'traveller'],
  ['No. No, no, no. Archamus. Not him. Anyone but him.','thomas_crox_1',5.80,'thomas'],
  ['I know that armour. I saw it once, a long time ago, and I prayed I would never see it again.','thomas_crox_2',7.47,'thomas'],
  ['They swore he was gone. They swore to me he would never come back to Sol!','thomas_crox_3',5.33,'thomas'],
  ['Seal the bunker! Get my shuttle ready! He has not come for the wanderer. He has come for me!','thomas_crox_4',6.03,'thomas'],
  ['You do not understand what he is. Stop him. Whatever it costs, stop him!','thomas_crox_5o',5.36,'thomas'],
  ['Listen to him. The Grand Imperarch of Terra Imperia, calling for his shuttle like a child calling for its mother.','traveller_mock_1',12.04,'traveller'],
  ['You told them you crawled out of the rubble a hero, Thomas. I remember you crawling. I do not remember the hero.','traveller_mock_2',8.28,'traveller'],
  ['All those speeches about protecting your own. And here you are, hiding behind the last of them.','traveller_mock_3',7.24,'traveller'],
  ['Sol is yours, you said. Then come out of your bunker and hold it.','traveller_mock_4',5.15,'traveller'],
  ['Run if you like, Imperarch. I crossed the dark to find you. A shuttle will not take you far enough.','traveller_mock_5',7.81,'traveller']),
 epitaph:{orion:['Orion Mascar falls on Mercury, with his son’s name the last word he says.','Hawthorne’s shuttle lifts off from the Caloris Basin, and the wanderer slips away. Croxian goes unanswered.']},
 scene:[['wanderer',3,4,Math.PI-.3],['josiah2',4.9,4.6,Math.PI-.1],['thomas',0,-5,0],['orion',-3.2,.2,Math.PI/2],...RANKS(-10)],
 cut:[
  {d:4.6,cam:WIDE(),wind:.8},
  {by:'orion',foe:0,v:'orion_7b_1',d:8.13,say:'You cut my son down in Karribassa while he knelt in the dust. I buried him there with my own hands.',cam:CU(-3.2,.2,3,4,{h:1.74}),card:{name:'ORION MASCAR',rank:'Avenger of Croxian Mascar'}},
  {by:'thomas',foe:1,v:'orion_7b_11',d:7.31,say:'Orion. Come home. There is a place for you at my side. There always was.',cam:CU(0,-5,-3.2,.2,{h:1.68})},
  {by:'orion',foe:0,v:'orion_7b_12',d:11.07,say:'You sent him to the ice, Tom. You sent him to Karribassa. I am not here for your side. I am here for all of you.',cam:CU(-3.2,.2,0,-5,{h:1.74,fov:26})},
  {by:'josiah2',foe:2,v:'orion_7b_3',d:6.85,say:'Terra Imperia took my father. Whatever stands in front of Hawthorne, I am going through it.',cam:CU(4.9,4.6,0,-5,{h:1.7})},
  {by:'orion',foe:0,v:'orion_7b_13',d:3.2,say:'Watch me, Croxian.',cam:CU(-3.2,.2,0,-5,{h:1.74,fov:22}),zoom:[26,20],men:1,hold:1.3}],
 after:[
  {by:'orion',foe:0,v:'orion_7b_9',d:4.0,say:'They’re gone…',cam:CU(-3.2,.2,3,4,{h:1.74,fov:28})},
  {by:'orion',foe:0,v:'orion_7b_10',d:8.6,say:'You will escape from me, wanderer, but next time, you will not be so lucky.',cam:CU(-3.2,.2,3,4,{h:1.74,fov:22}),hold:1.6}],
 afterScene:[['orion',-3.2,.2,Math.PI/2,{outfit:'ti'}]]}))(BATTLES.mercuryB);
BATTLES.mercuryOB.scene=BATTLES.mercuryOB.scene.map(c=>c[0]==='orion'?[...c.slice(0,4),{outfit:'ti'}]:c);

/* Chapter 8B: The Vengeful Mascar, 2127. Orion has followed the wanderer to Carax. Lord Zark holds the Bastion with the Catharsis (red),
   the wanderer's alliance has come for it from the east (yellow), and Orion lays siege to both. Beat Zark and the wanderer */
BATTLES.caraxO={name:'THE VENGEFUL MASCAR',title:'The Vengeful Mascar',when:'THE BASTION OF CARAX, ORBITING SAGITTARIUS A*, 2127 A.D.',set:'carax',clock:"30'00\"00",clockName:'The wanderer escapes Carax in',place:'Carax',
 blue:'Orion Mascar',red:'The Catharsis',yellow:'The Wanderer',lists:['Orion Mascar','The Catharsis','The Wanderer'],key:['Orion Mascar','The Catharsis','The Wanderer'],
 cast:['orion','zark','draven','hawthorneC','cathalien','grek','grekf','wanderer','hak','vishara','darius','nico','malia','josiah2','nyrexia','chompy','chompyf','erisian','erisianf','trooper'],
 units:[
  /* Orion's siege: what is left of Terra Imperia follows the man who would not kneel */
  {side:'b',army:'ti',name:'Orion Mascar',rank:'The Vengeful Mascar',pos:[0,.62],lead:1,you:1,model:'orion',outfit:'ti',morale:9,troops:1.8,officers:['Ellis Ward','Corin Hale']},
  {side:'b',army:'ti',name:'Silas Brennan',rank:'Praetorian',pos:[-.24,.52],model:'trooper',morale:5,troops:1,officers:['Owen Harrow']},
  {side:'b',army:'ti',name:'Marcus Vale',rank:'Centurion',pos:[.26,.52],model:'trooper',morale:4,troops:.95,officers:['Tamsin Harrow']},
  {side:'b',army:'ti',name:'Octavia Rook',rank:'Optio',pos:[-.12,.80],model:'trooper',morale:4,troops:.9,officers:[]},
  /* the Catharsis holds the Bastion: Lord Zark, with Draven first of his officers */
  {...CATH({name:'Lord Zark',rank:'The Prime Evil',pos:[0,-.62],lead:1,model:'zark',morale:9,troops:2.2,officers:['Draven','Thomas Hawthorne','Taravesh','Brood of Xonexi','Brood of the Hollow','Brood of the Black Sun','Brood of the Core']}),side:'r'},
  {...CATH({name:'Draven',sub:'Lord Zark',rank:'Disciple of Sevirrus',pos:[-.10,-.56],model:'draven',morale:7,troops:1.4}),side:'r'},
  /* Hawthorne fell on Mercury, and Zark took what was left: NOSTRAVECTOR's Thomas Hawthorne of the Catharsis (assets/hawthorneC.js), second of Zark's officers */
  {...CATH({name:'Thomas Hawthorne',sub:'Lord Zark',rank:'Of the Catharsis',pos:[.10,-.56],model:'hawthorneC',morale:8,troops:1.5}),side:'r'},
  {...CATH({name:'Brood of Ulmira',rank:'Catharsis Broodlord',pos:[-.40,-.40],morale:6,troops:1.4}),side:'r'},
  {...CATH({name:'Brood of Tallax',rank:'Catharsis Broodlord',pos:[.36,-.44],morale:6,troops:1.4}),side:'r'},
  ...['Brood of Xonexi','Brood of the Hollow','Brood of the Black Sun','Brood of the Core'].map((n,i)=>({...CATH({name:n,sub:'Lord Zark',rank:'Catharsis Spawn',pos:[[-.22,-.30],[.20,-.30],[-.46,-.12],[0,-.84]][i],morale:5,troops:1.2}),side:'r'})),
  /* the wanderer's alliance, out of the east */
  {side:'y',army:'fed',name:'The Wanderer',rank:'Exploration Division',pos:[.72,-.04],lead:1,model:'wanderer',morale:7,troops:1,officers:['Nico Brown','Malia de Toro']},
  {side:'y',army:'fed',name:'Darius Ancin',rank:'President of the Federation',star:1,pos:[.62,.28],model:'darius',morale:7,troops:1.2,officers:['Josiah Williams II']},
  {side:'y',army:'ti',name:'Hak Chompjak V',rank:'Emperor of the Chompy Empire',star:1,pos:[.84,.20],model:'hak',morale:7,troops:1.2,officers:['Kiv Chompjak','Zhar Chompjak','Ulma Chompjak']},
  {side:'y',army:'ti',name:'Vishara Erisconos',rank:'Matriarch of Eris',star:1,pos:[.82,-.30],model:'vishara',morale:7,troops:1.1,officers:['Nyrexia Erisconos']},
  /* Taravesh serves Lord Zark, with his own Grek wardens */
  {...GREK({name:'Taravesh',sub:'Lord Zark',rank:'Warden of the Temple',pos:[.22,-.46],model:'grek',morale:5,troops:.9}),side:'r'}],
 beacons:[[-.40,-.48,0],[.36,-.50,0],[0,-.80,0],[.62,.20,2],[.70,-.26,2],[.86,.04,2],[-.30,.80,1],[.30,.80,1],[-.70,.30,1]],
 bosses:['Lord Zark','The Wanderer'],
 bossWin:'Lord Zark falls on the steps of the Bastion, and the wanderer is beaten at last. Orion Mascar stands alone at the heart of the galaxy.',
 victory:['Defeat Lord Zark, who holds the Bastion.','Defeat the wanderer.','The other two armies fight each other as well as you.'],
 defeat:['Orion Mascar falls.','The wanderer escapes Carax.'],
 intro:['Two years after Mercury. The wanderer got away from you in the Caloris Basin, and you have hunted them across Sol and out past its last star, to Carax, the Grek capital circling the black hole at the heart of the galaxy.',
  'The Grek are gone from it now. Lord Zark holds the Bastion with the Catharsis, and the wanderer has come with Hak Chompjak, Vishara Erisconos and Darius Ancin to take it from him.',
  'You have come for both of them. What is left of Terra Imperia follows you now. Break the Bastion, bring down Lord Zark, and find the wanderer.'],
 gear:ORION_GEAR,
 open:[['you','Wanderer! I told you that you would not be so lucky next time.'],['Lord Zark','Another human at my door. Hawthorne’s old dog, come looking for his master.'],['Thomas Hawthorne','I told you on the Nostra how this would end, wanderer. Now I get to show you.'],['The Wanderer','He followed us all the way out here. Stay together.']],
 meet:{'Lord Zark':['So you are the one who would not kneel. Your Imperarch knelt, in the end. They all do.','I have eaten armies, Mascar. One grieving father is a snack.'],
  'Draven':'My prince never knelt to anyone. Neither will I. Turn back, human.',
  'Thomas Hawthorne':['Orion. You left me in the ash on Mercury. Lord Zark did not.','The Catharsis gave me back everything Terra Imperia took from me.','FOR LORD ZARK!'],
  'The Wanderer':'You followed me past the last star, Orion. Croxian would not have wanted this.',
  'Hak Chompjak V':'Orion. I am sorry for your son. But I will not let you through.'},
 fall:{'Thomas Hawthorne':'My lord… forgive me…'},
 voice:VO(['I told you on the Nostra how this would end, wanderer. Now I get to show you.','hawthorneC_1',5.72,'hawthorneC'],['The Catharsis gave me back everything Terra Imperia took from me.','hawthorneC_2',4.60,'hawthorneC'],
  ['FOR LORD ZARK!','hawthorneC_3',2.27,'hawthorneC'],['My lord… forgive me…','hawthorneC_4',2.85,'hawthorneC'],
  ['Wanderer! I told you that you would not be so lucky next time.','caraxO_8',4.36,'orion|orionY|orionE'],['Another human at my door. Hawthorne’s old dog, come looking for his master.','caraxO_2',6.35,'zark'],['He followed us all the way out here. Stay together.','caraxO_9',3.55,'wanderer'],['So you are the one who would not kneel. Your Imperarch knelt, in the end. They all do.','caraxO_10',6.43,'zark'],['I have eaten armies, Mascar. One grieving father is a snack.','caraxO_11',4.83,'zark'],['My prince never knelt to anyone. Neither will I. Turn back, human.','caraxO_12',7.08,'draven'],['Orion. You left me in the ash on Mercury. Lord Zark did not.','caraxO_13',6.03,'hawthorneC'],['You followed me past the last star, Orion. Croxian would not have wanted this.','caraxO_14',5.25,'wanderer'],['Orion. I am sorry for your son. But I will not let you through.','caraxO_15',5.56,'hak']),
 epitaph:{orion:['Orion Mascar falls beneath the black sun of Carax, a long way from Croxian’s grave.','The wanderer slips out of Carax, and Orion is left with the Catharsis and the dark.']},
 cardCam:{e:[[40,26,70],[32,21,58]],l:[0,16,-54]},
 scene:[['orion',0,7.2,Math.PI,{outfit:'ti'}],...[...Array(12)].map((_,i)=>['trooper',(i%6-2.5)*1.9,10.2+((i/6)|0)*1.7,Math.PI,{men:1,army:'ti'}]),
  ['zark',0,-5,0],['draven',-2.2,-5.4,.1],['hawthorneC',2.4,-5.6,-.12],...[...Array(8)].map((_,i)=>['cathalien',(i%4-1.5)*2.3,-9-((i/4)|0)*2,0,{men:1,side:'r'}]),
  ['wanderer',9,-1,-Math.PI/2],['hak',9.4,2.2,-Math.PI/2-.25],['vishara',10.6,-3.4,-Math.PI/2+.15]],
 cut:[
  {d:2.4,hold:.1,cam:[[7,15,27],[2,4.2,13],[0,7,-34],[0,2.4,-14],46],flash:'#ffffff',flashA:.8,flashT:.5,wind:1.7,slam:{name:'THE VENGEFUL MASCAR',rank:'Carax, 2127 A.D.'}},
  {by:'orion',foe:0,v:'caraxO_1',d:10.99,say:'Two years. Across Sol and out past its last star. And here you are, wanderer, hiding behind a monster.',cam:CU(0,7.2,0,-5,{h:1.74,fov:28}),card:{name:'ORION MASCAR',rank:'The Vengeful Mascar'}},
  {by:'zark',foe:1,v:'caraxO_2',d:6.5,say:'Another human at my door. Hawthorne’s old dog, come looking for his master.',cam:CU(0,-5,0,7.2,{h:3.3,d:5.2,fov:32}),zoom:[36,28],shake:.04,slam:{name:'LORD ZARK',rank:'The Prime Evil'}},
  {by:'zark',foe:1,v:'caraxO_3',d:3.55,say:'Well? Go on. Say hello.',cam:CU(0,-5,2.4,-5.6,{h:3.3,d:3.4,fov:28})},
  {by:'hawthorneC',foe:1,v:'hawthorneC_2',d:4.60,say:'The Catharsis gave me back everything Terra Imperia took from me.',cam:CU(2.4,-5.6,0,7.2,{h:2.25,d:4.0,fov:34,side:-.6}),zoom:[38,31],shake:.03,flash:'#30e0e0',flashA:.3,card:{name:'THOMAS HAWTHORNE',rank:'Of the Catharsis'}},
  {by:'orion',foe:0,v:'caraxO_4',d:5.3,say:'Tom...? I left you on Mercury. What has he done to you?',cam:CU(0,7.2,2.4,-5.6,{h:1.74,fov:24}),zoom:[28,22]},
  {by:'draven',foe:1,v:'caraxO_5',d:5.22,say:'He has the look of a man with nothing left to lose, my lord.',cam:CU(-2.2,-5.4,0,7.2,{h:1.74})},
  {by:'orion',foe:0,v:'caraxO_6',d:4.51,say:'Get out of my way, Zark. I did not come for you.',cam:CU(0,7.2,0,-5,{h:1.74,fov:24}),zoom:[28,22]},
  {by:'zark',foe:1,v:'caraxO_7',d:4.43,say:'Then you will die for nothing. How human.',cam:CU(0,-5,0,7.2,{h:3.3,d:4,fov:26}),shake:.05,flash:'#ff2a2a',flashA:.35},
  {d:1.2,hold:.05,cam:[[3,2.9,-2.2],[4.4,2.5,-1.2],[5,1.9,-1],[9,3.1,-1],40],snap:.55,shake:.1,flash:'#ffd84a',flashA:.5},
  {by:'orion',foe:0,v:'orion_grief_12',d:6.1,say:'So I am going to kill you. Not today. Not quickly. But I will.',cam:CU(0,7.2,9,-1,{h:1.74,fov:26}),men:2,hold:1.3}]};

/* the Wanderer's chapters: five, then the fork. Route.b, when set, is the fork being replayed from the chapter list */
/* Orion's has the same shape: six chapters, the wanderer decides Croxian's fate once more, then 7A (the end) or 7B and 8B.
   PATHS holds every campaign that forks; gate is the chapter after which the fate is decided */
const PATHS={wanderer:{id:'wanderer',root:['rossW','london','mars','luna','janira'],fork:{A:['eris','mercury'],B:['erisB','mercuryB']},gate:'janira'},
 orion:{id:'orion',root:['london90','dover','normandy','kaliningrad','londonO','janiraO'],fork:{A:['mercuryOA'],B:['mercuryOB','caraxO']},gate:'janiraO'}};
const ROOT=PATHS.wanderer.root,FORK=PATHS.wanderer.fork,Route={b:'',c:''};
const pathOf=k=>Object.keys(PATHS).find(id=>{const P=PATHS[id];return P.root.includes(k)||P.fork.A.includes(k)||P.fork.B.includes(k)})||'';
const forkOf=k=>{const P=PATHS[pathOf(k)];return!P?'':P.fork.A.includes(k)?'A':P.fork.B.includes(k)?'B':''};
const pPath=(id,b)=>{const P=PATHS[id];return[...P.root,...P.fork[b||(Route.c===id&&Route.b)||Progress.branch(id)||'A']]},wPath=b=>pPath('wanderer',b);
/* the campaign (other than the Wanderer's and Orion's, which have paths) whose chapter this is */
const campOfKey=k=>CAMPAIGNS.find(c=>!PATHS[c.id]&&(c.battles||[]).includes(k));
const chapNo=k=>{const P=PATHS[pathOf(k)];if(!P){const c=campOfKey(k);return c?String(c.battles.indexOf(k)+1):''}const f=forkOf(k);return f?(P.fork[f].indexOf(k)+P.root.length+1)+f:String(P.root.indexOf(k)+1)};
const CAMPAIGNS=[
 {id:'wanderer',who:'wanderer',name:'THE WANDERER',rank:'Exploration Division',brief:'Pulled off the ice and sold out. Now the war follows you across Sol.',get battles(){return wPath()}},
 {id:'croxian',who:'croxian',name:'CROXIAN MASCAR',rank:'General of Terra Imperia',brief:'Hawthorne sent his best soldier to the ice after one wanderer.',battles:['ross','londonC','marsC','janiraC','mercuryC','archiostal','carax'],need:'wanderer'},
 {id:'orion',who:'orion',name:'ORION MASCAR',rank:'Commander of British Command',brief:'The man who ended the Third World War by letting his enemy live.',need:'croxian',needText:'Finish Croxian’s campaign to unlock.',get battles(){return pPath('orion')}},
 /* Darius Ancin's opens once Orion's campaign is finished, and Hak's once Darius's is; until Hak's chapters are built, choosing him says so (soon) */
 {id:'darius',who:'darius',name:'DARIUS ANCIN',rank:'President of the Federation',brief:'He rebuilt the Federation from the ruins. He means to keep it.',need:'orion',needText:'Finish Orion’s campaign to unlock.',battles:['londonD','marsD','lunaD','exileD','janiraD','erisD','earthD','mercuryD','archiostalD','caraxD']},
 {id:'hak',who:'hak',name:'HAK CHOMPJAK V',rank:'Emperor of the Chompy Empire',brief:'He ruled through fear and lost his sight. He swore the Chompy worlds would never be divided again.',need:'darius',needText:'Finish Darius Ancin’s campaign to unlock.',soon:'Hak’s chapters are not built yet.'},
 /* Hawthorne's opens once every other campaign is finished; until his chapters are built, choosing him says so (soon) */
 {id:'thomas',who:'thomas',name:'THOMAS HAWTHORNE',rank:'Grand Imperarch of Terra Imperia',brief:'He bled for the peace. Then he watched the stars come down to enjoy it.',
  get lock(){return othersDone('thomas')?'':'Finish every other campaign to unlock.'},soon:'Thomas Hawthorne’s chapters are not built yet.'}];
/* how far into its campaign a battle is, as in Dynasty Warriors: the first stages are gentle and the last ones are hard.
   {i: its place (0 is the first), n: how many stages that campaign has, k: 0 at the first stage to 1 at the last}. A battle in two
   campaigns counts by the later place; a fork counts along its own branch. Free mode's versions of a battle (london_ti, carax_cath,
   mars_freer...) count as the battle itself. null for a battle in no campaign */
function stageOf(key){if(!key)return null;const base=String(key).replace(/_(ti|fed|cath|grek|free[bry])$/,'');let best=null;
 const at=L=>{const i=L.indexOf(base);if(i<0)return;const k=L.length>1?i/(L.length-1):0;if(!best||k>best.k)best={i,n:L.length,k}};
 for(const c of CAMPAIGNS){const P=PATHS[c.id];if(P){at([...P.root,...P.fork.A]);at([...P.root,...P.fork.B])}else if(Array.isArray(c.battles))at(c.battles)}
 return best}
/* Hak's campaign (js/hak.js) adds Free mode battles (XFREE) and the weapons of its new characters (XGEAR) */
const XFREE=[],XGEAR={};
/* the order campaigns had before the Wanderer's came first, for saves written then */
const OLD_ROWS=['croxian','wanderer','orion','thomas'];

/* ---------- campaign progress: which chapters have been won and which campaigns finished, kept in the browser ---------- */
const Progress=(()=>{const K='nostra-tactics-2-progress';let P=null;
 const get=()=>{if(P)return P;try{P=JSON.parse(localStorage.getItem(K)||'null')}catch(e){P=null}if(!P||typeof P!=='object')P={};P.won=P.won||{};P.camp=P.camp||{};return P};
 const put=()=>{try{localStorage.setItem(K,JSON.stringify(P))}catch(e){}};
 return{won:k=>!!get().won[k],camp:id=>!!get().camp[id],markWon(k){get().won[k]=1;put()},markCamp(id){get().camp[id]=1;put()},
  /* the fork the Wanderer is locked onto: A spared Croxian, B cut him down. Progress from before the fork already went the A way */
  branch(id='wanderer'){const p=get();return id==='wanderer'?p.branch||(p.won.eris||p.won.mercury?'A':''):(p.br||{})[id]||''},
  setBranch(b,id='wanderer'){const p=get();if(id==='wanderer')p.branch=b;else{p.br=p.br||{};p.br[id]=b}put()},
  outfit:m=>(get().outfit||{})[m]||'',setOutfit(m,n){const p=get();p.outfit=p.outfit||{};p.outfit[m]=n;put()}}})();
/* alternate outfits (scene.js OUTFITS) and what opens them: Orion's Terra Imperia colours come from winning Chapter 7B */
const OUTFIT_OPEN={'orion:ti':()=>Progress.won('mercuryB')};
const dressList=m=>['',...Object.keys(OUTFITS[m]||{}).filter(n=>OUTFIT_OPEN[m+':'+n]&&OUTFIT_OPEN[m+':'+n]())],dressOf=m=>{const n=Progress.outfit(m);return dressList(m).includes(n)?n:''},dressName=(m,n)=>n&&OUTFITS[m]&&OUTFITS[m][n]?OUTFITS[m][n].name:'Standard';
/* what each fork asks of you. The choice locks you onto its path until its Chapter 7 is won; then Croxian's fate can be decided again */
const FATE={A:'spare Croxian Mascar',B:'cut down Croxian Mascar'};
/* the same, for every campaign that forks: whose fate it is, each choice said as a thing to do (A, B), as a thing done (done, and as a sentence: was), as what
   to do (verb), as a chapter's tag (tag) and as what the choice tells you (told); where it is decided (set) and who stands there (cast).
   chan: the fork that plays Close the Channel first. A campaign's own words for the fate screen (opts, hud) are its own, if it has them */
const FATES={wanderer:{who:'Croxian Mascar',...FATE,done:{A:'spared',B:'cut down'},did:{A:'You spared him',B:'You cut him down'},verb:{A:'spare him',B:'cut him down'},
 tag:{A:'Croxian Mascar spared. ',B:'Croxian Mascar cut down. '},was:{A:'You spared Croxian Mascar.',B:'You cut down Croxian Mascar.'},told:{A:'You spare Croxian Mascar.',B:'You cut Croxian Mascar down.'},set:'janira',cast:[['croxian',0,-1.1,.35],['orion',-3.4,-5.4,.55]],chan:'B'}};
FATES.orion=FATES.wanderer;
const fateOf=id=>FATES[id]||FATES.wanderer;
/* a path is done once its last chapter is won; its fate can then be decided again */
const forkDone=(b,id='wanderer')=>!!b&&Progress.won(PATHS[id].fork[b][PATHS[id].fork[b].length-1]),
 canChoose=(id='wanderer')=>Progress.won(PATHS[id].gate)&&(!Progress.branch(id)||forkDone(Progress.branch(id),id));
function wOpen(k){const P=PATHS[pathOf(k)];if(!P)return false;const i=P.root.indexOf(k);if(i>=0)return i===0||Progress.won(P.root[i-1]);const f=forkOf(k);if(Progress.won(k))return true;if(Progress.branch(P.id)!==f)return false;
 const j=P.fork[f].indexOf(k);return j===0?Progress.won(P.gate):Progress.won(P.fork[f][j-1])}
/* a fork's first chapter can be reached by deciding Croxian's fate */
const wFate=k=>{const P=PATHS[pathOf(k)];return!!P&&!wOpen(k)&&!!forkOf(k)&&P.fork[forkOf(k)][0]===k&&Progress.won(P.gate)};
function wNeed(k){const P=PATHS[pathOf(k)],n0=P.root.length,i=P.root.indexOf(k);if(i>=0)return'Complete Chapter '+i+'.';const f=forkOf(k),br=Progress.branch(P.id),j=P.fork[f].indexOf(k);
 const FT=fateOf(P.id),n=j===0?'Complete Chapter '+n0+' and '+FT[f]+'.':'Complete Chapter '+(n0+j)+f+'.';
 return br&&br!==f&&!forkDone(br,P.id)?n+' '+FT.did[br]+': choose Chapter '+(n0+1)+f+' to change your mind.':n}
const chapterName=k=>'CHAPTER '+chapNo(k)+': '+BATTLES[k].name;
/* each battle's own music: assets/music/<battle>.mp3, or B.music to share another's; Free mode's fields turned round (_ti) use the battle's own.
   A version of a battle with no file of its own (Croxian's mercuryC, Chapter 7B's mercuryB...) plays the base battle's (mercury.mp3) */
/* battles that share another's track: the Ross Sea from both piers, and Pontifex Maximus, play ross.mp3 */
const MUSIC_SHARE={londonD:'london',marsD:'mars',lunaD:'ross',exileD:'dover',janiraD:'janira',erisD:'eris',earthD:'london',mercuryD:'mercury',archiostalD:'archiostal',caraxD:'carax',rossW:'ross',luna:'ross',londonO:'london',janiraO:'janira',mercuryOA:'mercury',mercuryOB:'mercury',caraxO:'carax'};
const trackOf=(b,k)=>{const n=String(b.music||(b.free?b.musicKey:k)||'battle').replace(/_(ti|grek|fed|cath)$/,''),base=n.replace(/^(london|mars|luna|janira|eris|mercury)[BC]$/,'$1');
 return[...new Set([n,base,MUSIC_SHARE[base]].filter(Boolean))].map(m=>'assets/music/'+m+'.mp3')};
const campaignDone=id=>Progress.camp(id),campaignOf=id=>CAMPAIGNS.find(c=>c.id===id);
/* every campaign but this one is finished (Hawthorne's own can't count towards opening him) */
const othersDone=id=>CAMPAIGNS.every(c=>c.id===id||campaignDone(c.id));
/* who can be played in Free mode, and what it takes */
const UNLOCKS={wanderer:[()=>true,'Available from the start.'],
 orion:['london'],nico:['london'],josiah:['london'],khazglar:['mars'],nyrexia:['mars'],charon:['mars'],kizna:['mars'],james:['luna'],malia:['janira'],croxian:['janira'],alexia:[['eris','erisB']],josiah2:[['mercury','mercuryB']],
 darius:[()=>campaignDone('wanderer'),'Complete the Wanderer’s campaign.'],
 /* Vishara opens with her sister Alexia, on winning the Erisian Restoration (6A or 6B) */
 vishara:[['eris','erisB']],
 hak:[()=>campaignDone('darius'),'Complete Darius Ancin’s campaign.'],
 thomas:[()=>othersDone('thomas'),'Complete every other campaign.'],
 draven:[()=>Progress.won('carax'),'Complete The Siege of Carax.'],
 /* everyone else waits for the chapter they first fight in: the Traveller from the Wanderer's Chapter 7, Lord Zark from the Siege of Carax
    (Croxian's, or Orion's 8B), and the people of Orion's war from his own chapters */
 traveller:[['mercury','mercuryB']],
 zark:[()=>Progress.won('carax')||Progress.won('caraxO'),'Complete The Siege of Carax in Croxian’s campaign, or Chapter 8B of Orion’s.'],
 orionY:['london90'],thomasY:['london90'],talina:['dover'],orionE:['normandy'],ines:['normandy'],hawthorneC:[()=>Progress.won('caraxO')||othersDone('thomas'),'Complete Chapter 8B of Orion’s campaign, or every other campaign.']};
/* never playable in Free mode: they only appear as the Pact's commanders (London 1990, Kaliningrad), so they are neither a guest nor picked when their army is played */
const NPC_ONLY=new Set(['warden','hunter']);
/* how a victory names a character with no Codex page of their own */
const UNLOCK_NAME={traveller:'THE TRAVELLER',zark:'LORD ZARK',orionY:'YOUNG ORION MASCAR',orionE:'ORION MASCAR, WITH TALINA’S GIFT',thomasY:'YOUNG THOMAS HAWTHORNE',
 warden:'THE IRON WARDEN',talina:'TALINA ALVAREZ',ines:'INÉS ALVAREZ',hunter:'THE HUNTER',hawthorneC:'THOMAS HAWTHORNE OF THE CATHARSIS'};
const charOpen=m=>{const u=UNLOCKS[m];if(!u)return true;return typeof u[0]==='function'?u[0]():[].concat(u[0]).some(Progress.won)};
const chapterNames=ks=>'CHAPTER '+[].concat(ks).map(chapNo).join(' or ')+': '+BATTLES[[].concat(ks)[0]].name;
const charNeed=m=>{const u=UNLOCKS[m];if(!u)return'';if(typeof u[0]==='function')return u[1];const k=[].concat(u[0])[0],c=campOfKey(k);
 return'Complete '+chapterNames(u[0])+(pathOf(k)==='orion'?' in Orion’s campaign':c?' in '+titleCase(c.name)+'’s campaign':'')+'.'};
const campLock=c=>c.lock||(c.need&&!campaignDone(c.need)?c.needText||'Finish the '+(c.need==='wanderer'?'Wanderer’s':campaignOf(c.need).name+'’s')+' campaign to unlock.':'');
/* everything unlocked right now, so a victory can say what it opened */
const unlockedNow=()=>[...Object.keys(OUTFIT_OPEN).filter(k=>OUTFIT_OPEN[k]()).map(k=>'o:'+k),...Object.keys(UNLOCKS).filter(charOpen).map(m=>'c:'+m),...CAMPAIGNS.filter(c=>(c.battles||c.soon)&&!campLock(c)).map(c=>'k:'+c.id)];
/* what a victory announces: newly opened campaigns first, so they are never cut off the list; finishing Orion's campaign
   (7A or 8B) opens two at once, which is announced as one line */
const unlockLines=keys=>{const ks=keys.filter(k=>k[0]==='k'),rest=keys.filter(k=>k[0]!=='k').map(unlockName),cn=ks.map(k=>campaignOf(k.slice(2)).name);
 const head=cn.length===2?['BOTH CAMPAIGNS: '+cn.join(' AND ')]:cn.length>2?['NEW CAMPAIGNS: '+cn.join(', ')]:ks.map(unlockName);return[...head,...rest]};
const unlockName=k=>{const[t,id,n]=k.split(':');if(t==='o'){const e=CODEX.find(c=>c.who===id),nm=e?e.name.split(' ')[0]:id.toUpperCase();return nm+'’S ALTERNATE OUTFIT'}if(t==='k'){const c=campaignOf(id);return(c.id==='wanderer'?'THE WANDERER':c.name)+'’S CAMPAIGN'}if(id==='wanderer')return'THE WANDERER';if(UNLOCK_NAME[id])return UNLOCK_NAME[id];const e=CODEX.find(c=>c.who===id);return e?e.name:id.toUpperCase()};

/* ---------- Free mode: every campaign chapter that is not a Free mode battle yet, from each of its armies.
   The chapter's own army fights it as the campaign does (FREEB); every other army fights it turned round (SIDE), with the hero's
   scripted parts left out and the victory naming the other armies' leaders. Built once, when the campaign screen is made ---------- */
const FREE_HAVE=new Set(['ross','rossW','london','mars','luna','janira','eris','mercury','archiostal','carax','hakA','hakK','hakD','hakC','hakT','caraxH',
 /* Croxian's New London is New London from Terra Imperia's side, which Free mode already has (london_ti) */'londonC']);
/* a chapter that shares its name with another Free mode battle is told apart by whose campaign, or which chapter, it is */
const FREE_TAG={croxian:'CROXIAN',orion:'ORION',darius:'DARIUS',hak:'HAK',erisB:'6B',mercuryB:'7B',mercuryOA:'ORION 7A',mercuryOB:'ORION 7B'};
const titleCase=n=>n.toLowerCase().replace(/(^|[\s-])\w/g,c=>c.toUpperCase()).replace(/(^|\s)([ivx]+)(?=\s|$)/gi,(m,a,w)=>a+w.toUpperCase());
let autoFreeList=null;
function autoFree(cols,have){if(autoFreeList)return autoFreeList;const out=[],names=new Set(have.map(f=>f.name));
 for(const c of CAMPAIGNS){const P=PATHS[c.id],ks=P?[...P.root,...P.fork.A,...P.fork.B]:(c.battles||[]);
  for(const k of ks){const R=BATTLES[k];if(FREE_HAVE.has(k)||!R||!R.units)continue;FREE_HAVE.add(k);
   const S=['b','r','y'].filter(sd=>R.units.some(u=>u.side===sd&&!u.late)),nm={b:R.blue,r:R.red,y:R.yellow},
    leadOf=sd=>R.units.find(u=>u.side===sd&&u.lead&&!u.late)||R.units.find(u=>u.side===sd&&!u.late);
   const sides=S.map(sd=>{const l=leadOf(sd),label=nm[sd]||l.name,key=k+'_free'+sd,t=label.replace(/^The /,'the ');
    if(!BATTLES[key]){if(sd==='b')BATTLES[key]={...FREEB(R),music:R.music||k};
     else{const foes=S.filter(z=>z!==sd).map(z=>leadOf(z).name),two=foes.length>1;
      BATTLES[key]=SIDE(R,sd,{music:R.music||k,win:null,event:null,wrath:null,bossLast:null,bossWith:null,bossTheme:null,leadWin:null,clockName:null,
       bosses:two?foes:null,bossWin:two?foes.join(' and ')+' have both been defeated.':null,
       victory:[...foes.map(n=>'Defeat '+n+'.'),...(two?['The other two armies fight each other as well as you.']:[])],
       defeat:['You fall.',l.name+' falls.'],
       intro:['You fight for '+t+(R.place?' on '+R.place:'')+', with '+l.name+' in command.','Defeat '+foes.join(' and ')+'.']})}}
    return{n:label.replace(/^The /,'').toUpperCase(),t,army:l.army||(sd==='b'?'fed':'ti'),key,col:cols[sd]}});
   let name=R.name;if(names.has(name))name+=' ('+(FREE_TAG[k]||FREE_TAG[c.id]||c.id.toUpperCase())+')';names.add(name);
   const chap=P?'Chapter '+chapNo(k):'Chapter '+((c.battles||[]).indexOf(k)+1),whose=c.id==='wanderer'?'the Wanderer’s':titleCase(c.name)+'’s';
   out.push({key:k,name,get lock(){return Progress.won(k)?'':'Complete '+chap+' of '+whose+' campaign to fight here.'},sides})}}
 return autoFreeList=out}
/* the weapon of someone with no Free mode gear of their own: the gear they carry in the chapter where they are the player */
const youGear=m=>{for(const k in BATTLES){const B=BATTLES[k];if(B.gear&&!B.free&&(B.units||[]).some(u=>u.you&&u.model===m))return B.gear}return null};

function makeCampaign(U){ // U: what the menu lends us
 const{x,S,st,text,chrome,para,wrap,fit,button,bar,rule,plateName,beam,calm,touch,tell,exit}=U,W=()=>U.W();
 /* the fighting: START hands the battle to battle.js, which hands back 'next', 'retry' or 'brief' */
 const BT=makeBattle({...U,done:r=>{if(then||scr!=='battle')return;Sound.fight(0);if(freeMode){goto(r==='retry'?'battle':r==='brief'?'brief':'free',.6);return}if(r==='next'){if(B.after&&!aft){aft=1;goto('cut',.8);return}advance()}else goto(r==='retry'?'battle':'brief',.6)},hasNext:()=>!freeMode&&(!!nextB()||fateNext()||!!B.after),free:()=>freeMode,save:saveGame,peek:readSave,slots:()=>readSlots(),load:loadGame,won:recordWin});
 /* a campaign victory: the chapter is won, the campaign may be finished, and whatever that opened is announced */
 function recordWin(){if(freeMode||!B||B.free)return[];const before=unlockedNow(),c=CAMPAIGNS[row];Progress.markWon(fightKey);
  if(c&&c.battles&&!c.more&&c.battles.every(k=>Progress.won(k)))Progress.markCamp(c.id);if(c&&c.battles)chap[c.id]=Math.min(mis+1,c.battles.length-1);
  const after=unlockedNow(),got=after.filter(k=>!before.includes(k));
  /* opening Hawthorne opens both his forms: the Catharsis one is announced with him even if Orion's 8B opened it already */
  if(got.includes('c:thomas')&&!got.includes('c:hawthorneC'))got.splice(got.indexOf('c:thomas')+1,0,'c:hawthorneC');
  justGot=got.slice();return unlockLines(got)}
 /* what the last victory unlocked, for a cutscene after it to announce (a shot's unlock: a character it shows only if this win opened them) */
 let justGot=[];
 /* ---------- saving: three slots, written only when the player chooses SAVE in the pause menu ---------- */
 const SLOT=i=>'nostra-tactics-2-save-'+(i+1),SAVE='nostra-tactics-2-save';let pending=null,slotCache=null;
 const okRec=v=>v&&v.v===1&&(BATTLES[v.base]||(v.cdef&&cbReg1(v.cdef)&&BATTLES[v.base]))&&v.state?v:null;
 function readSlots(){if(slotCache)return slotCache;slotCache=[0,1,2].map(i=>{try{return okRec(JSON.parse(localStorage.getItem(SLOT(i))||'null'))}catch(e){return null}});
  /* the single save from before there were slots becomes slot 1 */
  if(!slotCache[0]){try{const v=okRec(JSON.parse(localStorage.getItem(SAVE)||'null'));if(v){slotCache[0]=v;localStorage.setItem(SLOT(0),JSON.stringify(v));localStorage.removeItem(SAVE)}}catch(e){}}return slotCache}
 function readSave(){return readSlots().find(Boolean)||null}
 function saveGame(state,slot=0){const T=Math.max(0,state.clock),me=B.units.find(u=>u.you)||{},d=new Date(),
   label=`${B.name.replace(/^THE BATTLE OF /,'').replace(/^EXODUS FROM /,'EXODUS: ')}${freeMode?' (Free)':''}. ${me.name||''}${me.sub?' under '+me.sub:me.lead&&me.guest?' in command':''}, ${Math.floor(T/60)}'${String(Math.floor(T%60)).padStart(2,'0')}" left, ${state.ko} K.O. Saved ${d.toLocaleDateString(undefined,{day:'numeric',month:'short'})} ${d.toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'})}.`;
  const base=freeMode?(B.musicKey||fBaseKey()):fightKey,rec={v:1,base,key:fightKey,free:freeMode,camp:CAMPAIGNS[row]&&CAMPAIGNS[row].id,row,mis,fa,fb,who:me.model||'wanderer',label,
   units:freeMode?B.units:null,gear:freeMode?B.gear:null,defeat:freeMode?B.defeat:null,cdef:freeMode&&B.custom?CUSTOM.find(c=>c.id===B.custom)||B.cdef||null:null,state};
  try{localStorage.setItem(SLOT(slot),JSON.stringify(rec,(k,v)=>typeof v==='number'&&!Number.isInteger(v)?Math.round(v*1e4)/1e4:v));readSlots()[slot]=rec;return true}catch(e){return false}}
 /* load: rebuild the battle the save came from, then put everyone back where they stood */
 function loadGame(sv){sv=sv||readSave();if(!sv)return;lock=now+9;aft=0;freeMode=!!sv.free;row=Math.max(0,CAMPAIGNS.findIndex(c=>c.id===(sv.camp||OLD_ROWS[sv.row|0])));mis=sv.mis|0;fa=sv.fa|0;fb=sv.fb|0;fightKey=sv.key;if(freeMode){const fi=FREE.findIndex(f=>fSides(f).some(z=>z.key===sv.base));if(fi>=0){fb=fi;fa=Math.max(0,fSides(FREE[fi]).findIndex(z=>z.key===sv.base))}}Route.b=freeMode?'':forkOf(sv.key);Route.c=freeMode?'':pathOf(sv.key);
  B=freeMode?{...BATTLES[sv.base],units:sv.units,gear:sv.gear,defeat:sv.defeat||BATTLES[sv.base].defeat,free:1,musicKey:sv.base,...(sv.cdef?{cdef:sv.cdef}:{})}:BATTLES[sv.key];pending=sv.state;Sound.ready();fx('start');
  const ms=[...new Set([...(B.cast||[]),...battleModels(B.units)])];
  Promise.all(ms.map(m=>S.load(m).catch(()=>{}))).then(()=>{ms.forEach(m=>{try{S.rig(m)}catch(e){}});S.stage.prepare(B.set||'ross');goto('battle',.6)},()=>goto('battle',.6))}
 /* the campaigns (with their locks as they stand), then one row for each filled save slot */
 const ROWS=()=>[...CAMPAIGNS.map(c=>{const l=campLock(c);return l?{...c,lock:l,rank:'Locked'}:c}),...readSlots().map((v,i)=>v&&{who:v.who,name:'SAVE '+(i+1),rank:'Saved battle',brief:v.label,load:1,rec:v}).filter(Boolean)];
 /* which chapter each campaign will start at: the first one not yet won, or any before it */
 const chap={},reach=c=>{const i=c.battles.findIndex(k=>!Progress.won(k));return i<0?c.battles.length-1:i},chapOf=c=>Math.min(chap[c.id]==null?reach(c):chap[c.id],reach(c));
 const MORALE=8;  /* morale is out of 8 stars; troops past 1 fill the bar again in gold */
 const fx=n=>Sound.fx(n),BTN=['EQUIPMENT','CONDITIONS','UNIT INFO','INTRODUCTION','START'],BLUE='#6db4ff',RED='#ff8070',YEL='#ffd94a',ICE='#d5e4f0';
 let scr='select',row=0,mis=0,item=0,panel='',unit=0,t0=0,now=0,shot=-1,fade=1,want=1,duck=1,war=0,dim=0,lock=0,ready=false,then=null,B=null,rot=.35,rotT=.35,drag=null;
 const s={view:'pier',cam:{e:[8,3,12],l:[0,1,-5],f:32},units:[],focus:-1,rot:0,men:0,wind:1.2};
 const mix3=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k)),ez=k=>k*k*(3-2*k);
 function goto(n,f=.45){want=0;thenTo=n;lock=now+9;then=()=>{scr=n;t0=now;want=1;lock=now+.35;enter()};thenAt=now+f}
 let thenAt=0,thenTo='';
 function enter(){stopVoice();st.blur=0;if(scr!=='cut')Sound.cut(null);panel='';if(scr!=='battle')BT.stop();if(scr!=='free')st.outfit=null;if(scr!=='chan'&&scr!=='end'){st.pose=null;st.shot=null;st.set=null}
  if(scr==='chan'){st.stage=null;dim=.12;s.focus=-1;st.veil=false;Sound.wind(0);chI=-1;ch.k=0;ch.r=0;beam('orion');st.swap=0;st.turn=0;st.set={deck:1};st.pose=t=>Pose.grieve(Pose.make(),t,ch.k,ch.r);st.shot={e:CHAN[0].e,l:CHAN[0].l,f:CHAN[0].f};return}
  if(scr==='end'){const E=ENDS[endKey];st.stage=null;dim=.12;s.focus=-1;st.veil=false;Sound.wind(0);enI=-1;enBoom=0;beam(E.who);st.swap=0;st.turn=0;st.outfit=E.outfit?{[E.who]:E.outfit}:null;
   st.pose=t=>Pose[E.pose](Pose.make(),t);st.set={space:1,empty:1,t:0};st.shot=ENDING.shots[0].cam(0);return}
  if(scr==='custom'){st.stage=cbm;dim=0;s.focus=-1;st.veil=false;st.outfit=null;Sound.wind(0);cbScroll();cbPreview();tell('Custom battle. '+(cbSaved()?cbTitle(cbD):'A new battle')+'. Left and Right change each setting. FIGHT! saves it and goes on to choosing who you play.');return}
  if(scr==='free'){st.stage=null;dim=.28;s.focus=-1;Sound.wind(0);fShow();tell('Free mode. '+FREE[fb].name+'. '+fSide().t);return}
  if(scr==='battle'){st.stage=BT.start(B,fightKey);if(pending&&st.stage){if(BT.restore(pending))tell('Saved game loaded. '+B.name+'. Choose Resume to carry on.');else tell('This save was made before '+B.name+' changed, so the battle starts again from the beginning.')}pending=null;dim=0;Sound.wind(.35);Sound.fight(1,trackOf(B,fightKey));return}
  if(scr==='select'){Route.b='';st.stage=null;dim=.28;s.focus=-1;Sound.wind(0);if(row>=ROWS().length)row=0;const c=ROWS()[row];st.veil=!!(c&&c.lock);if(c)beam(c.who)}
  if(scr==='chap'){Route.b='';st.stage=null;dim=.28;s.focus=-1;Sound.wind(0);st.veil=false;const c=camp();beam(c.who);const k=cItems()[cc];tell('Chapters. '+c.name+'. '+(k?cLine(c,k):''))}
  if(scr==='fate'){const FT=fateOf(fid);st.stage=s;s.view='pier';s.set=FT.set;s.cast=FT.cast;dim=0;s.men=0;s.glint=0;s.wind=1.3;s.clook=0;st.veil=false;Sound.wind(.7);tell('The fate of '+FT.who+'. '+fOpts()[fsel].t+'. '+fOpts()[fsel].s+'. '+fOpts()[fsel].d)}
  if(scr==='card'){st.stage=s;s.view='pier';s.set=B.set||'ross';s.cast=B.cutSet?null:B.scene||null;dim=.30;s.ct=0;s.men=0;s.glint=0;Sound.wind(.8);fx('ok');tell(B.name+'. '+B.when)}
  if(scr==='cut'){st.stage=s;s.view='pier';s.set=(aft===3?B.proSet:aft===2?B.codaSet:aft?B.afterSet:B.cutSet)||B.set||'ross';s.cast=(aft===3&&B.proScene)||(aft===2&&B.codaScene)||(aft&&aft!==3&&B.afterScene)||B.scene||null;dim=0;s.ct=0;shot=-1;cutNow=(aft===3&&B.pro)||(aft===2&&B.coda)||(aft&&aft!==3&&B.after)||B.cut;if(!aft&&B.cutMusic)Sound.cut(B.cutMusic);else Sound.cut(null);Sound.wind(1)}
  if(scr==='brief'){st.stage=s;s.view='map';s.set=B.set||'ross';dim=0;s.units=B.units;s.beacons=B.beacons;s.focus=-1;rot=rotT=.35;Sound.wind(0);tell('Briefing. '+B.name+'. '+BTN[item])}}
 const pm={view:'map',units:[],beacons:[],cam:{e:[0,3,4],l:[0,0,0],f:34}};  /* the briefing's war table, shown behind the pause screen */
 const stopVoice=()=>Sound.shut();
 /* a shot's voice: a number is one of Croxian's pier lines, a name is any file in assets/voice */
 const voiceSrc=v=>'assets/voice/'+(typeof v==='number'?'croxian_pier_'+v:v)+'.mp3',say=v=>Sound.say(voiceSrc(v));
 /* ---------- FREE MODE: any battle that is ready, either army, any named character; generic officers are not playable ---------- */
 /* the Ross Sea is open from the start; each campaign battlefield opens once its chapter has been won */
 const FREE=[{key:'ross',name:'THE BATTLE OF THE ROSS SEA'},...['london','mars','luna','janira','eris','mercury'].map(k=>({key:k,name:BATTLES[k].name,get lock(){const ks=forkOf(k)?[k,FORK.B[FORK.A.indexOf(k)]]:[k];return ks.some(Progress.won)?'':'Complete '+chapterNames(ks)+' to fight here.'}})),
  /* Croxian's last two battles: Archiostal from either army, Carax from any of its three */
  {key:'archiostal',name:BATTLES.archiostal.name,get lock(){return Progress.won('archiostal')?'':'Complete The Siege of Archiostal in Croxian’s campaign to fight here.'},
   sides:[{n:'TERRA IMPERIA',t:'Terra Imperia',army:'ti',key:'archiostal_ti',col:BLUE},{n:'GREK',t:'the Grek',army:'ti',key:'archiostal_grek',col:RED}]},
  {key:'carax',name:BATTLES.carax.name,get lock(){return Progress.won('carax')?'':'Complete The Siege of Carax in Croxian’s campaign to fight here.'},
   sides:[{n:'TERRA IMPERIA',t:'Terra Imperia',army:'ti',key:'carax_ti',col:BLUE},{n:'FEDERATION',t:'the Federation',army:'fed',key:'carax_fed',col:RED},{n:'CATHARSIS',t:'the Catharsis',army:'ti',key:'carax_cath',col:YEL}]},...XFREE];
 FREE.push(...autoFree({b:BLUE,r:RED,y:YEL},FREE));
 /* the armies a battle can be fought for: Terra Imperia or the Federation, unless the battle names its own (fa picks one) */
 const fSides=f=>f.sides||[{n:'TERRA IMPERIA',t:'Terra Imperia',army:'ti',key:f.key==='ross'?'ross':f.key+'_ti',col:BLUE},{n:'FEDERATION',t:'the Federation',army:'fed',key:f.key==='ross'?'rossW':f.key,col:RED}],
  fSide=()=>{const L=fSides(FREE[fb]);return L[fa%L.length]},fOff=p=>p[1]>0?-.06:.06;
 /* the battle from the chosen army's side: the Federation side is the campaign's, Terra Imperia's is the same field turned round */
 const fBaseKey=()=>fSide().key,fBase=()=>BATTLES[fBaseKey()];
 /* every Codex character who is not already on the field comes as a guest, and serves under the stage's commander */
 const NAMEFIX={malia:'Malia de Toro',josiah:'Josiah Williams I',josiah2:'Josiah Williams II'},RANKFIX={thomas:'Grand Imperarch'},tc=n=>n.toLowerCase().replace(/(^|[\s-])\w/g,c=>c.toUpperCase()).replace(/(^|\s)([ivx]+)(?=\s|$)/gi,(m,a,w)=>a+w.toUpperCase());/* roman numerals stay capitals: Jakal Chompjak XVI */
 const onField=(b,m)=>b.units.some(u=>u.model===m||(u.officers||[]).some(n=>OFFICER_MODEL[n]&&OFFICER_MODEL[n][0]===m));
 /* nobody comes as a guest while someone of the same name is already on the field (Hawthorne of the Catharsis at Carax, say) */
 const named_=(b,n)=>b.units.some(u=>u.name===n||(u.officers||[]).includes(n)),gName=c=>NAMEFIX[c.who]||tc(c.name);
 /* everyone who can be played comes: the Codex's people, and everyone else Free mode can unlock (still locked until they are opened).
    Those with no Codex page take their name and rank from the battle they first fight in; the young and changed ones are named apart */
 const GNAME={orionY:'Young Orion Mascar',orionE:'Orion, with Talina’s Gift',thomasY:'Young Thomas Hawthorne',hawthorneC:'Hawthorne of the Catharsis',warden:'The Iron Warden'},
  STRONG=new Set(['thomas','orion','vishara','zark','traveller','hawthorneC','hak']);
 let castCache=null;const cast=()=>{if(castCache)return castCache;const first={};for(const k in BATTLES)for(const u of BATTLES[k].units||[])if(!first[u.model])first[u.model]=u;
  castCache=[...new Set([...CODEX.filter(c=>!c.decks).map(c=>c.who),...Object.keys(UNLOCKS)])].map(m=>{const c=CODEX.find(e=>e.who===m&&!e.decks),u=first[m]||{};
   return{name:GNAME[m]||(c?gName(c):u.name||m),rank:RANKFIX[m]||(c?c.rank:u.rank)||'',model:m}}).filter(g=>!generic(g.model));return castCache};
 const guests=b=>cast().filter(g=>!onField(b,g.model)&&!named_(b,g.name)).map(g=>({...g,morale:STRONG.has(g.model)?7:6,troops:.8,officers:[],guest:1}));
 const GEAR={croxian:BATTLES.ross.gear,wanderer:BATTLES.rossW.gear,
  draven:{weapon:'Crimson blade',about:'Wide sweeps and a lunging charge, in the Usurper\u2019s black plate.',stats:[['Attack',.75],['Reach',.62],['Speed',.48],['Defence',.82]]},
  trooper:{weapon:'Service baton and sidearm',about:'Fists and a baton up close; a full magazine when it counts.',stats:[['Attack',.62],['Reach',.42],['Speed',.7],['Defence',.58]]},
  hak:{weapon:'The blade of the Chompjaks',about:'Measured strokes, a thrust that throws a wave of light, and the stars of Shakhak.',stats:[['Attack',.74],['Reach',.6],['Speed',.62],['Defence',.72]]},
  vishara:{weapon:'Staff of Eris',about:'Bolts of frost that slow, rings of ice, and the winter of Eris.',stats:[['Attack',.7],['Reach',.8],['Speed',.55],['Defence',.5]]},
  orion:{weapon:'Energy sword',about:'His thermal sabre, a blade of light: quick one-handed cuts, a thrust that throws a wave of light, and a wheel of blades in every direction.',stats:[['Attack',.76],['Reach',.62],['Speed',.6],['Defence',.74]]},
  malia:{weapon:'Fencing sabre and field guns',about:'Lunging thrusts and a sweeping cut, then artillery that lands where she points, exactly on schedule.',stats:[['Attack',.7],['Reach',.64],['Speed',.72],['Defence',.62]]},
  james:{weapon:'Crimson sickle and reactor heart',about:'A hooked blade that drags enemies in, and a reactor where his heart was that pulls the whole field to him.',stats:[['Attack',.74],['Reach',.7],['Speed',.52],['Defence',.68]]},
  thomas:{weapon:'Imperarch\u2019s heavy sidearm',about:'One hand behind his back. Piercing shots, and when he points, every soldier near him fires.',stats:[['Attack',.72],['Reach',.5],['Speed',.58],['Defence',.72]]},
  nico:{weapon:'Twin pistols',about:'Two guns, never still. Every shot is a gamble: some hit harder, and a lucky few hit in gold.',stats:[['Attack',.62],['Reach',.56],['Speed',.86],['Defence',.46]]},
  darius:{weapon:'Hard-light shield and baton',about:'A shield that throws enemies back and mends everyone behind it, and a baton for whoever gets close.',stats:[['Attack',.58],['Reach',.48],['Speed',.56],['Defence',.88]]},
  khazglar:{weapon:'Craftsman\u2019s hammer',about:'Four heavy swings and a shockwave that throws everyone back. When he lets loose, the ground rings like an anvil.',stats:[['Attack',.8],['Reach',.62],['Speed',.42],['Defence',.82]]},
  kizna:{weapon:'Precision cutters',about:'Her brother\u2019s cutters, lighter and quicker: neat, fast cuts, and a halo of blades for whoever gets too close to the wanderer.',stats:[['Attack',.6],['Reach',.5],['Speed',.86],['Defence',.68]]},
  charon:{weapon:'Grinding cutters',about:'Fast, spinning cuts from a maintenance robot that never tires, and a halo of blades that grinds through a crowd.',stats:[['Attack',.66],['Reach',.5],['Speed',.8],['Defence',.7]]},
  nyrexia:{weapon:'Frost of Eris',about:'Her sister\u2019s ice: bolts that freeze, rings of frost, and the winter of Eris.',stats:[['Attack',.68],['Reach',.78],['Speed',.62],['Defence',.5]]},
  alexia:{weapon:'Black ice',about:'Eris\u2019s winter, turned dark: freezing bolts and rings of black frost that shatter whatever they hold.',stats:[['Attack',.74],['Reach',.78],['Speed',.58],['Defence',.52]]},
  josiah2:{weapon:'His father\u2019s service rifle',about:'Aimed bursts, the rifle butt up close and a grenade to finish. When he gives the order, every rifle near him fires.',stats:[['Attack',.72],['Reach',.7],['Speed',.6],['Defence',.58]]},
  josiah:{weapon:'Service rifle and grenades',about:'The rifle butt up close, aimed bursts at range, and a grenade to finish. When he gives the final order, every rifle near him fires.',stats:[['Attack',.7],['Reach',.68],['Speed',.5],['Defence',.62]]}};
 let fb=0,fa=1,fr=2,freeMode=false,fightKey='';
 /* a unit's named officers (Orion and Nico under the Wanderer, say) can be played too: they take the field in their own place, under their own commander */
 /* anyone named in the other army can cross over: they leave it, and fight on your side under your commander */
 const named=m=>m&&!generic(m);
 const defectors=b=>b.units.filter(u=>u.side==='r'&&!u.late).flatMap(u=>[...(named(u.model)?[{name:u.name,rank:u.rank,model:u.model,from:u.name}]:[]),
   ...(u.officers||[]).filter(n=>OFFICER_MODEL[n]&&named(OFFICER_MODEL[n][0])&&!b.units.some(v=>v.name===n)).map(n=>({name:n,rank:OFFICER_MODEL[n][1],model:OFFICER_MODEL[n][0],from:u.name,off:1}))])
  .map(o=>{const left=crossOver(b,o);return{...o,morale:o.model==='thomas'||o.model==='orion'||o.model==='vishara'?7:6,troops:.6,officers:[],defect:1,...(left?{}:{locked:'The other army would have nobody left to fight.'})}});
 /* the other army without the defector: their unit passes to its first officer, or is gone; returns the new units, the name that replaces theirs (if any), or null if nobody is left */
 function crossOver(b,o){const units=b.units.map(u=>({...u,officers:[...(u.officers||[])]}));let heir=null;
  if(o.off){const own=units.find(u=>u.name===o.from);own.officers=own.officers.filter(n=>n!==o.name)}
  else{const i=units.findIndex(u=>u.name===o.name),u=units[i];
   /* the first officer who is not already a unit of their own takes the defector's place (the Wanderer under Hak at Janira keeps their own unit) */
   const offs=u.officers.filter(n=>!units.some(v=>v.name===n));
   if(offs.length){const n=offs[0],om=OFFICER_MODEL[n];heir=n;units.splice(i,1,{...u,name:n,rank:om?om[1]:'Officer',model:om?om[0]:'trooper',morale:Math.max(3,(u.morale|0)-1),officers:offs.slice(1),outfit:undefined})}
   else{units.splice(i,1);if(u.lead){const nx=units.find(v=>v.side==='r'&&v.sub===u.name)||units.find(v=>v.side==='r');if(!nx)return null;nx.lead=1;delete nx.sub;heir=nx.name}}
   /* whoever served under the defector now serves under whoever took their place, or leads on their own: never under someone on the other side */
   for(const v of units)if(v.sub===o.name){if(heir&&heir!==v.name&&units.some(w=>w.name===heir&&w.side===v.side))v.sub=heir;else delete v.sub}}
  return units.some(v=>v.side==='r')?{units,heir}:null}
 const officersOf=(b,u)=>(u.officers||[]).filter(n=>OFFICER_MODEL[n]&&!generic(OFFICER_MODEL[n][0])&&!b.units.some(v=>v.name===n)).map(n=>{const m=OFFICER_MODEL[n][0];return{name:n,rank:OFFICER_MODEL[n][1],model:m,morale:m==='thomas'||m==='orion'||m==='vishara'?7:6,troops:.6,officers:[],officer:1,owner:u.name}});
 const fArmy=()=>fSide().army,fList=()=>{if(FREE[fb].make)return[];const b=fBase();return[...b.units.filter(u=>u.side==='b'&&!u.late).flatMap(u=>[...(generic(u.model)?[]:[u]),...officersOf(b,u)]),...guests(b),...defectors(b)].filter(o=>!NPC_ONLY.has(o.model)).map(o=>o.locked?o:charOpen(o.model)?o:{...o,locked:charNeed(o.model)})},fN=()=>2+fList().length+(touch?0:1),fY=i=>(touch?96:100)+i*(touch?31:25);
 let ftop=0;const FV=()=>touch?8:10,fVis=i=>i<2||(i-2>=ftop&&i-2<ftop+FV()),fRowY=i=>i<2?fY(i):fY(i-ftop);
 const fScroll=()=>{if(fr>=2){const k=fr-2;if(k<ftop)ftop=k;if(k>=ftop+FV())ftop=k-FV()+1}ftop=clamp(ftop,0,Math.max(0,fN()-2-FV()))};
 /* a guest who outranks the stage's commander takes the army instead: the Grand Imperarch commands Terra Imperia */
 const TAKES={thomas:'ti'},fTakes=o=>!!(o&&o.guest&&TAKES[o.model]===fArmy());
 /* another self of someone on your side takes their place, and their whole force, instead of joining as a guest: Hawthorne of the Catharsis
    and Young Thomas for Thomas Hawthorne, Sevirrus for Hak (the Emperor or the prince), and Hak (the Emperor, or the prince of 1826) for
    Sevirrus at the Assassination of Jakal XVI, Kesh and Alphinos. Hawthorne keeps his name; under the Catharsis his army is the Catharsis's,
    and so is the side when he leads it. rename: the name of an army that no longer fits once he is there (Sevirrus in Hak's place at Croxian's Siege of Carax:
    without the Chompy Empire, Chompy-Catharsis is only the Catharsis) */
 const SELF={hawthorneC:{of:['thomas'],keep:1,army:'cath',side:'The Catharsis'},thomasY:{of:['thomas'],keep:1},sevirrus:{of:['hak','hakP'],rename:['Chompy-Catharsis','The Catharsis']},
  hak:{of:['sevirrus']},hakP:{of:['sevirrus']}};
 const fTwin=o=>{const w=o&&o.guest&&SELF[o.model];return w?fBase().units.find(u=>u.side==='b'&&!u.late&&w.of.includes(u.model))||null:null};
 /* Hawthorne of the Catharsis in the place of a Hawthorne who leads, on a field where Lord Zark leads a third army: they are one army (fGo) */
 const fMerge=o=>{const t=fTwin(o);return!!(t&&o.model==='hawthorneC'&&t.lead&&fBase().units.some(u=>u.side==='y'&&u.lead&&u.model==='zark'))};
 const fSideN=o=>{const t=fTwin(o),w=t&&SELF[o.model];return w&&w.side&&t.lead?w.side.replace(/^The /,'').toUpperCase():fSide().n};
 const fRole=o=>fMerge(o)?'Takes the place of '+fTwin(o).name+'. Terra Imperia joins the Catharsis, under Lord Zark':fTwin(o)?'Takes the place of '+fTwin(o).name+(fTwin(o).lead?', and command of '+(SELF[o.model].side||fSide().t.replace(fTwin(o).name+' and ','')):', and his force'):o.defect?'Crosses over from '+(fBase().red||'the other army')+' to fight under '+fLead().name:o.officer?'Fights as a sub-officer under '+o.owner:fTakes(o)?'Takes command of '+fSide().t+', with '+fLead().name+' as his officer':'Joins as a sub-officer under '+fLead().name;
 const fLead=()=>fBase().units.find(u=>u.side==='b'&&u.lead);
 const fPick=()=>fList()[fr-2];
 function fShow(){const o=fPick();if(o)beam(o.model);st.veil=!!(o&&o.locked);st.outfit=o&&!o.locked&&dressOf(o.model)?{[o.model]:dressOf(o.model)}:null}
 function fDress(d){const o=fPick();if(!o||o.locked)return;const L=dressList(o.model);if(L.length<2)return;const n=L[(L.indexOf(dressOf(o.model))+d+L.length)%L.length];Progress.setOutfit(o.model,n);fx('move');fShow();tell('Outfit: '+dressName(o.model,n))}
 function fHop(i){i=(i+fN())%fN();if(i===fr)return;fr=i;fScroll();fx('move');fShow();const o=fPick();tell(fr===0?'Battle: '+FREE[fb].name:fr===1?'Army: '+fSide().t:o?o.name+', '+o.rank+(o.locked?'. Locked. '+o.locked:o.guest||o.officer||o.defect?'. '+fRole(o)+'.':'')+(!o.locked&&dressList(o.model).length>1?' Outfit: '+dressName(o.model,dressOf(o.model))+'. Left and Right to change.':''):'Back')}
 function fTurn(d){if(fr===0){fb=(fb+d+FREE.length)%FREE.length;fa=fa%fSides(FREE[fb]).length;fx('move');ftop=0;tell(FREE[fb].name+(FREE[fb].lock?'. '+FREE[fb].lock:''));fShow()}else if(fr===1){const n=fSides(FREE[fb]).length;fa=((fa%n)+d+n)%n;fx('move');ftop=0;tell(fSide().t);fShow()}}
 function fGo(){if(then||now<lock)return;const f=FREE[fb],o=fPick();if(f.make){if(f.lock){fx('back');tell(f.lock);return}cbOpen(null);return}if(fr<2){fTurn(1);return}if(!o){leave();return}if(f.lock){fx('back');tell(f.lock);return}if(o.locked){fx('back');tell('Locked. '+o.locked);return}lock=now+9;
  /* the Ross Sea from the chosen army's side, with the chosen officer as you */
  let base=fBase();
  /* a defector leaves the other army first; whoever takes their place takes their place in the victory terms too */
  if(o.defect){const c=crossOver(base,o),ren=t=>c.heir?t.split(o.name).join(c.heir):t;let bosses=base.bosses&&base.bosses.map(ren).filter(n=>n!==o.name);if(bosses&&!bosses.length)bosses=null;
   const foeLead=c.units.find(u=>u.side==='r'&&u.lead);
   base={...base,units:c.units,bosses,bossWin:bosses&&base.bossWin?ren(base.bossWin):null,wrath:base.wrath&&base.wrath.name===o.name?null:base.wrath,
    victory:base.bosses&&!bosses?['Defeat '+foeLead.name+'.']:(base.victory||[]).map(ren)}}
  const units=base.units.map(u=>({...u,you:0,officers:[...(u.officers||[])]})),lead=units.find(u=>u.side==='b'&&u.lead);
  let defeat=base.defeat,sideAs=null;const tw=fTwin(o);
  if(tw){const w=SELF[o.model],i=units.findIndex(u=>u.name===tw.name),t=units[i],nm=w.keep?t.name:o.name;
   units.splice(i,1,{...t,name:nm,rank:o.rank,model:o.model,you:1,outfit:undefined,morale:Math.max(t.morale|0,o.morale|0),...(w.army?{army:w.army}:{})});
   /* anyone who served under the old self serves under the new one; the defeat terms name him */
   if(nm!==t.name){for(const u of units)if(u.sub===t.name)u.sub=nm;defeat=(base.defeat||[]).map(d=>d.split(t.name).join(nm))}
   if(w.side&&t.lead)sideAs=w.side;
   if(w.rename){const[was,now]=w.rename,lab=x=>x===was?now:x,txt=x=>typeof x==='string'?x.split(was).join(now.replace(/^The /,'the ')):x;
    base={...base,blue:lab(base.blue),red:lab(base.red),yellow:lab(base.yellow),lists:base.lists&&base.lists.map(lab),key:base.key&&base.key.map(lab),
     victory:base.victory&&base.victory.map(txt),bossWin:txt(base.bossWin),intro:base.intro&&base.intro.map(txt)};defeat=defeat&&defeat.map(txt)}
   /* Hawthorne of the Catharsis is Zark's now: in any battle he takes over, once he is down to a quarter of his health Lord Zark comes
      for him out of the dark, with Draven and two broods at his back, and they come in round Hawthorne wherever he is. Not if Zark is
      on the field already (at Carax he is fighting for the Bastion himself) */
   if(o.model==='hawthorneC'&&!units.some(u=>u.model==='zark'||u.name==='Lord Zark'||(u.officers||[]).includes('Lord Zark'))){
    const me=units[i],army=me.army||fArmy(),at=me.pos,ZK='Lord Zark';
    units.push({side:'b',army,name:ZK,rank:'The Prime Evil',model:'zark',race:'catharsis',morale:9,troops:2.2,officers:['Draven'],pos:[...at],
      late:{hp:.25,near:[8,0],big:'LORD ZARK',note:' has come out of the dark for Hawthorne!',say:'Get up, Hawthorne. I did not pull you out of the ash on Mercury to watch you die twice.'}},
     ...[['Brood of Xonexi',-11],['Brood of the Hollow',11]].map(([nm,o])=>({side:'b',army,name:nm,sub:ZK,rank:'Catharsis Spawn',model:'cathalien',race:'catharsis',morale:6,troops:1.3,officers:[],pos:[...at],
      late:{hp:.25,near:[5,o],quiet:1}})))}
   /* and where Lord Zark leads a third army (Croxian's Siege of Carax), Hawthorne is his man: Terra Imperia and the Catharsis are one army.
      The Catharsis's force (yellow) fights beside him (blue), its beacons are his side's, Lord Zark commands the whole field with Hawthorne
      under him, and the army is the Catharsis. Only the third army, Grek-HFOS, is left to beat */
   if(fMerge(o)){const me=units[i],zk=units.find(u=>u.side==='y'&&u.lead&&u.model==='zark'),reds=units.filter(u=>u.side==='r').map(u=>u.name);
    for(const u of units)if(u.side==='y')u.side='b';
    delete me.lead;me.sub=zk.name;
    const foes=(base.bosses||[]).filter(n=>reds.includes(n)),and=L=>L.length>1?L.slice(0,-1).join(', ')+' and '+L[L.length-1]:L[0]||'';
    base={...base,yellow:undefined,lists:[w.side,base.red],key:[w.side,base.red],beacons:(base.beacons||[]).map(([x,z,ow])=>[x,z,ow===2?1:ow]),
     bosses:foes.length?foes:null,victory:['Defeat '+and(foes)+' of '+base.red+'.'],
     bossWin:'Every leader of '+base.red+' has fallen. The Bastion of Carax belongs to the Catharsis.',clockName:'The Grek fleet reaches Carax in',
     intro:['Lord Zark pulled Hawthorne out of the ash on Mercury, and Hawthorne has brought Terra Imperia with him. The Imperial legions and the Catharsis are one army now.',
      'The legions land at the spaceport; Lord Zark comes down in the east with the broods, Hak Chompjak V, Vishara Erisconos and Timpur IV. He commands the whole field, and you serve under him.',
      'Am-Grek, Archamus and Darius Ancin hold the Bastion for '+base.red+'. Break them before the Grek fleet comes, and give Carax to the Catharsis.']};
    defeat=['You fall.','The Grek fleet reaches Carax.']}}
  else if(fTakes(o)){/* he takes over the commander's whole force: the old commander becomes the first of his officers, and is not on the field twice */
   units.splice(units.indexOf(lead),1,{...o,side:'b',army:fArmy(),you:1,lead:1,troops:Math.max(lead.troops,o.troops),officers:[lead.name,...lead.officers],pos:[...lead.pos]});
   defeat=base.defeat.map(d=>d.replace(lead.name,o.name))}
  else if(o.defect){lead.officers.push(o.name);units.splice(1,0,{name:o.name,rank:o.rank,model:o.model,morale:o.morale,troops:o.troops,side:'b',army:lead.army||fArmy(),you:1,sub:lead.name,officers:[],pos:[lead.pos[0]+.05,lead.pos[1]+fOff(lead.pos)]})}
  else if(o.officer){/* the officer becomes a unit of their own beside their commander; still on the commander's list, so the battle does not spawn them twice */
   const own=units.find(u=>u.name===o.owner)||lead;units.splice(units.indexOf(own)+1,0,{...o,side:'b',army:own.army||fArmy(),you:1,sub:own.name,officers:[],pos:[own.pos[0]+.05,own.pos[1]+fOff(own.pos)]})}
  else if(o.guest){lead.officers.push(o.name);units.splice(1,0,{...o,side:'b',army:fArmy(),you:1,sub:lead.name,officers:[],pos:[lead.pos[0]+.05,lead.pos[1]+fOff(lead.pos)]})}else units.find(u=>u.name===o.name).you=1;
  {const me=units.find(u=>u.you),d=dressOf(o.model);if(me&&d)me.outfit=d}
  B={...base,units,defeat,...(sideAs?{blue:sideAs,lists:[sideAs,...(base.lists||[]).slice(1)],key:[sideAs,...(base.key||[]).slice(1)]}:{}),gear:GEAR[o.model]||XGEAR[o.model]||youGear(o.model)||GEAR.trooper,free:1,storyYou:(base.units.find(u=>u.you)||{}).model,musicKey:fBaseKey()};freeMode=true;fightKey='free';item=0;fx('start');Sound.ready();
  const ms=battleModels(units);Promise.all(ms.map(m=>S.load(m).catch(()=>{}))).then(()=>{S.stage.prepare(base.set||'ross');ms.forEach(S.rig);goto('brief',.6)},()=>goto('brief',.6))}
 /* ---------- CUSTOM BATTLES: made on their own screen (scr 'custom'), kept in this browser, listed in Free mode with a ★ ----------
    A custom battle is a small description (def): the battlefield (a chapter whose field, beacons, music and start positions it borrows),
    the time limit, how it is won, how strong the enemy is, and two or three armies, each a leader with up to three officers and how many
    troops. cbReg(def) turns it into battles like any of Free mode's: one for each army, with that army on the player's side (blue) and the
    others turned round by SIDE. Free mode's last entry, ✚ MAKE OR EDIT A BATTLE, opens the maker */
 const CB_KEY='nostra-tactics-2-custom',CB_MAX=8;
 const CB_FIELDS=[['ross','The Ross Sea'],['london','New London'],['mars','Olympus Mons, Mars'],['luna','The polar plateau'],['janira','Karribassa, Janira Prime'],['eris','The Citadel of Eris'],
  ['mercury','The Caloris Basin, Mercury'],['archiostal','The gardens of Archiostal'],['carax','The Bastion of Carax'],['london90','New London, 2090'],['dover','Dover Castle'],['doverT','The beach below Dover'],
  ['exileD','The inner bailey at Dover'],['normandy','The bocage, Normandy'],['kaliningrad','Kaliningrad'],['harbinT','Harbin'],['hakA','Alphinos'],['hakD','Alphinos by night'],['hakK','The plain of Kesh'],
  ['hakC','The fields of Carax'],['hakT','Timpur Prime']].filter(([k])=>BATTLES[k]&&BATTLES[k].units);
 const CB_TIME=[15,20,30,45,60],CB_WIN=[['leader','Defeat the enemy leader'],['all','Defeat every enemy commander'],['hold','Hold out until time runs out']],
  CB_TOUGH=['Normal','Tough','Brutal'],CB_TROOPS=[['Few',.7],['Normal',1],['Many',1.4]],CB_SD=['b','r','y'],CB_COL=[BLUE,RED,YEL];
 let CUSTOM=[];try{CUSTOM=(JSON.parse(localStorage.getItem(CB_KEY)||'[]')||[]).filter(d=>d&&d.id&&d.armies&&d.armies[0]&&d.armies[1])}catch(e){CUSTOM=[]}
 const cbKeep=()=>{try{localStorage.setItem(CB_KEY,JSON.stringify(CUSTOM))}catch(e){}};
 /* who can take part: anyone Free mode lets you play who is open now (never the Iron Warden or the Hunter); their army and people
    (for the look of their troops) come from the first battle they fight in */
 const cbRoster=()=>cast().filter(g=>!NPC_ONLY.has(g.model)&&charOpen(g.model));
 const cbG=m=>m?cast().find(g=>g.model===m)||null:null,cbName=m=>(cbG(m)||{name:m||''}).name;
 let cbFirst=null;const cbU=m=>{if(!cbFirst){cbFirst={};for(const k in BATTLES)if(!/^cb_/.test(k))for(const u of BATTLES[k].units||[])if(!cbFirst[u.model])cbFirst[u.model]=u}return cbFirst[m]||{}};
 /* a character's army: their own, from the first battle they fight in; peoples other than humans go by their race, which no army name
    is put in front of (Draven is 'Disciple of Sevirrus', not 'Terra Imperia Disciple of Sevirrus') */
 const cbArmy=m=>{const u=cbU(m),r=u.race||(typeof RACE_OF!=='undefined'?RACE_OF[m]:'');return r&&r!=='human'?r:(u.army||'ti')};
 const cbArms=d=>d.armies.filter((a,i)=>(i<2||a.lead)&&cbG(a.lead)),cbTitle=d=>cbArms(d).map(a=>cbName(a.lead)).join(' vs ');
 const cbField=d=>CB_FIELDS.find(f=>f[0]===d.field)||CB_FIELDS[0],cbAnd=L=>L.length>1?L.slice(0,-1).join(', ')+' and '+L[L.length-1]:L[0]||'';
 function cbNew(){const R=cbRoster().map(g=>g.model),a=R.includes('wanderer')?'wanderer':R[0],b=['orion','croxian','malia','nico','josiah'].find(m=>R.includes(m)&&m!==a)||R.find(m=>m!==a);
  return{id:Math.random().toString(36).slice(2,9),field:CB_FIELDS[0][0],time:30,win:'leader',tough:0,armies:[{lead:a,off:['','',''],tr:1},{lead:b,off:['','',''],tr:1},{lead:'',off:['','',''],tr:1}]}}
 /* the battle itself, with army 1 blue, army 2 red and army 3 yellow, on the borrowed field */
 function cbBuild(d){const T=BATTLES[cbField(d)[0]],arms=cbArms(d),n=arms.length;
  const lp=sd=>{const u=(T.units||[]).find(u=>u.side===sd&&u.lead&&!u.late)||(T.units||[]).find(u=>u.side===sd&&!u.late);return u?[...u.pos]:null};
  const P=[lp('b')||[0,.6],lp('r')||[0,-.6]];
  /* a third army stands where the field's own third army does, or else out on a flank between the other two */
  P[2]=lp('y')||(()=>{const[a,b]=P,mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1,px=-dz/L*.7,pz=dx/L*.7,
   q=Math.hypot(mx+px,mz+pz)<=Math.hypot(mx-px,mz-pz)?[mx+px,mz+pz]:[mx-px,mz-pz];return[clamp(q[0],-.85,.85),clamp(q[1],-.85,.85)]})();
  const units=[];
  arms.forEach((a,i)=>{const sd=CB_SD[i],g=cbG(a.lead),f=(CB_TROOPS[a.tr]||CB_TROOPS[1])[1],p=P[i],back=Math.sign(p[1])||(i?-1:1),u0=cbU(g.model),army=cbArmy(g.model);
   units.push({side:sd,army,...(u0.race?{race:u0.race}:{}),name:g.name,rank:g.rank,model:g.model,pos:[p[0],p[1]],lead:1,morale:8,troops:1.3*f,officers:[]});
   a.off.filter(m=>cbG(m)).forEach((m,k)=>{const o=cbG(m),v=cbU(m),OF=[[-.13,.05],[.13,.05],[0,.12]][k]||[0,.16];
    units.push({side:sd,army:cbArmy(m),...(v.race?{race:v.race}:{}),name:o.name,rank:o.rank,model:m,pos:[clamp(p[0]+OF[0],-.92,.92),clamp(p[1]+OF[1]*back,-.92,.92)],sub:g.name,morale:6,troops:.8*f,officers:[]})})});
  /* beacons: the field's own, shared out fairly: no army holds more than its share (rounded up), and within that each takes the
     beacons nearest its start first (owner 1 blue, 0 red, 2 yellow) */
  const OWN=[1,0,2],src=T.beacons||[],cap=Math.ceil(src.length/n),got=Array(n).fill(0),own=src.map(()=>-1);
  src.flatMap((b,k)=>P.slice(0,n).map((p,i)=>[Math.hypot(b[0]-p[0],b[1]-p[1]),k,i])).sort((a,b)=>a[0]-b[0]).forEach(([,k,i])=>{if(own[k]<0&&got[i]<cap){own[k]=i;got[i]++}});
  const bc=src.map((b,k)=>[b[0],b[1],OWN[Math.max(0,own[k])]]);
  const L=arms.map(a=>cbName(a.lead)),lab=L.map(v=>v+'’s army');
  return{name:cbTitle(d).toUpperCase(),title:cbTitle(d),when:(T.place||cbField(d)[1]).toUpperCase()+', A BATTLE OF YOUR OWN',set:T.set||'ross',music:T.music||cbField(d)[0],raceBeacons:1,
   clock:(d.time||30)+"'00\"00",clockName:d.win==='hold'?'Relief arrives in':'Time runs out in',place:T.place,blue:lab[0],red:lab[1],...(lab[2]?{yellow:lab[2]}:{}),lists:lab,key:L,
   units,beacons:bc,cast:[...new Set(units.map(u=>u.model))],victory:[],defeat:[],intro:[],gear:null,cut:[],open:null,meet:{},epitaph:null,custom:d.id}}
 /* one battle for each army (cb_<id>_freeb, _freer, _freey), each with its own terms; the enemy's strength raises every other army's
    morale and troops. Returns Free mode's army choices for it */
 function cbReg(d){const R=cbBuild(d),S=CB_SD.slice(0,cbArms(d).length),tf=d.tough|0,leadOf=sd=>R.units.find(u=>u.side===sd&&u.lead),fld=cbField(d)[1];
  const who=sd=>{const u=leadOf(sd),o=R.units.filter(v=>v.side===sd&&!v.lead).map(v=>v.name);return u.name+' leads '+u.name.replace(/^The /,'the ')+'’s army'+(o.length?', with '+cbAnd(o):'')+'.'};
  return S.map((sd,i)=>{const foes=S.filter(z=>z!==sd),fl=foes.map(z=>leadOf(z).name),fn=foes.flatMap(z=>R.units.filter(u=>u.side===z).map(u=>u.name)),three=foes.length>1;
   const bosses=d.win==='all'?fn:three?fl:null,key='cb_'+d.id+'_free'+sd,also=three?['The other two armies fight each other as well as you.']:[];
   const o={bosses,bossLast:null,bossWith:null,leadWin:null,
    bossWin:bosses?(d.win==='all'?'Every enemy commander has fallen.':cbAnd(fl)+' have both been defeated.'):null,
    timeWin:d.win==='hold'?'You have held out until relief arrived!':null,
    victory:d.win==='hold'?['Hold out until time runs out.','Or defeat '+cbAnd(d.win==='all'?fn:fl)+' first.',...also]:d.win==='all'?['Defeat every enemy commander: '+cbAnd(fn)+'.',...also]:['Defeat '+cbAnd(fl)+'.',...also],
    defeat:d.win==='hold'?['You fall.']:['You fall.','Time runs out.'],
    intro:['A battle of your own making, on '+fld+'.',S.map(who).join(' '),
     d.win==='hold'?'Hold out until relief arrives, or bring the enemy down first.':d.win==='all'?'Every enemy commander must fall.':three?'Bring down '+cbAnd(fl)+'.':'Bring '+fl[0]+' down.']};
   const V=sd==='b'?{...FREEB(R),...o}:SIDE(R,sd,o);
   if(tf)V.units=V.units.map(u=>u.side==='b'?u:{...u,morale:Math.min(10,(u.morale|0)+tf),troops:u.troops*(1+.2*tf)});
   BATTLES[key]=V;const l=leadOf(sd);return{n:l.name.toUpperCase(),t:l.name.replace(/^The /,'the ')+'’s army',army:l.army||'ti',key,col:CB_COL[i]}})}
 const cbReg1=d=>{try{return cbReg(d)}catch(e){console.error('custom battle',e);return null}};
 const CB_MAKE={key:'cb_make',name:'✚ MAKE OR EDIT A BATTLE',make:1,get lock(){return cbRoster().length<2?'Open a second character in Free mode to make a battle of your own: a battle needs two leaders.':''},sides:[{n:'YOUR OWN',t:'a battle of your own',army:'ti',key:'ross',col:YEL}]};
 /* Free mode's list: the saved battles, then the maker, at the end (one step left from the Ross Sea) */
 function cbSync(keep){const cur=FREE[fb];for(let i=FREE.length-1;i>=0;i--)if(FREE[i].custom||FREE[i].make)FREE.splice(i,1);
  for(const d of CUSTOM){const sides=cbReg1(d);if(sides)FREE.push({key:'cb_'+d.id,name:'★ '+cbTitle(d).toUpperCase(),custom:d.id,sides})}FREE.push(CB_MAKE);
  const i=keep?FREE.findIndex(f=>f.custom===keep):FREE.indexOf(cur);fb=i>=0?i:Math.min(fb,FREE.length-1);fa=fa%fSides(FREE[fb]).length}
 cbSync();
 /* ---- the maker: a list of settings, each changed with Left and Right, beside the field as it stands on the war table ---- */
 let cbD=null,cbR=0,cbTop=0,cbDel=0,cbRot=.35;
 const cbm={view:'map',set:'ross',units:[],beacons:[],cam:{e:[-1.1,3.9,6.7],l:[-1.1,-.25,0],f:34},focus:-1,rot:.35,yaw:0};
 function cbOpen(d){cbD=JSON.parse(JSON.stringify(d||cbNew()));while(cbD.armies.length<3)cbD.armies.push({lead:'',off:['','',''],tr:1});cbR=d?1:1;cbTop=0;cbDel=0;fx('ok');goto('custom',.45)}
 const cbPreview=()=>{try{const R=cbBuild(cbD);cbm.set=R.set;cbm.units=R.units;cbm.beacons=R.beacons}catch(e){console.error('custom preview',e)}};
 const cbSaved=()=>CUSTOM.some(c=>c.id===cbD.id);
 /* a character slot: Left and Right step through everyone open, skipping anyone already placed somewhere else; '' is nobody */
 function cbStep(get,set,d,none){const R=cbRoster().map(g=>g.model),mine=get(),taken=new Set();cbD.armies.forEach(a=>[a.lead,...a.off].forEach(m=>{if(m)taken.add(m)}));taken.delete(mine);
  const L=[...(none?['']:[]),...R.filter(m=>!taken.has(m))];if(!L.length)return;let i=L.indexOf(mine);i=((i<0?0:i+d)%L.length+L.length)%L.length;set(L[i])}
 const cyc=(L,v,d)=>L[((L.indexOf(v)<0?0:L.indexOf(v))+d+L.length)%L.length];
 function cbRows(){const d=cbD,R=[],arms=d.armies;
  R.push({lab:'EDIT',val:cbSaved()?'★ '+cbTitle(d).toUpperCase():'A NEW BATTLE',tip:'Left and Right: start a new battle, or open one you have saved.',turn:k=>{const L=[null,...CUSTOM],i=L.findIndex(c=>c&&c.id===d.id),c=L[((i<0?0:i)+k+L.length)%L.length];
   cbD=JSON.parse(JSON.stringify(c||cbNew()));while(cbD.armies.length<3)cbD.armies.push({lead:'',off:['','',''],tr:1});cbDel=0}});
  R.push({lab:'FIELD',val:cbField(d)[1],tip:'The battlefield, with its beacons and its music.',turn:k=>{d.field=cyc(CB_FIELDS.map(f=>f[0]),d.field,k)}});
  R.push({lab:'TIME',val:d.time+' minutes',tip:'How long the battle can last.',turn:k=>{d.time=cyc(CB_TIME,d.time,k)}});
  R.push({lab:'WIN BY',val:(CB_WIN.find(w=>w[0]===d.win)||CB_WIN[0])[1],tip:d.win==='all'?'Every leader and officer on the other side must fall.':d.win==='hold'?'Stay standing until the clock runs out, or bring the enemy leaders down first.':'Bring the enemy leader down. With three armies, both enemy leaders.',turn:k=>{d.win=cyc(CB_WIN.map(w=>w[0]),d.win,k)}});
  R.push({lab:'ENEMY',val:CB_TOUGH[d.tough|0],tip:'Tough and Brutal give every army you are not fighting for more morale and more troops.',turn:k=>{d.tough=((d.tough|0)+k+3)%3}});
  arms.forEach((a,i)=>{const none=i===2,col=CB_COL[i];
   R.push({lab:'ARMY '+(i+1),col,head:1,val:a.lead?cbName(a.lead).toUpperCase():'NONE',tip:none?'A third army fights everyone. Set it to None for a battle of two.':'The leader of army '+(i+1)+'.',turn:k=>{cbStep(()=>a.lead,v=>{a.lead=v},k,none);if(i<2&&!a.lead)cbStep(()=>a.lead,v=>{a.lead=v},1,false)}});
   if(!a.lead)return;
   a.off.forEach((m,j)=>R.push({lab:'  OFFICER',col,val:m?cbName(m):'—',tip:'An officer who fights under '+cbName(a.lead)+'.',turn:k=>cbStep(()=>a.off[j],v=>{a.off[j]=v},k,true)}));
   R.push({lab:'  TROOPS',col,val:(CB_TROOPS[a.tr]||CB_TROOPS[1])[0],tip:'How many soldiers march with army '+(i+1)+'.',turn:k=>{a.tr=((a.tr|0)+k+3)%3}})});
  R.push({act:'fight',val:'FIGHT!',tip:'Save this battle, then choose your army and who you play.'});
  R.push({act:'save',val:'SAVE AND GO BACK',tip:'Keep this battle in Free mode for later.'});
  if(cbSaved())R.push({act:'del',val:cbDel?'REALLY DELETE IT? PRESS AGAIN':'DELETE THIS BATTLE',tip:'Take this battle off the list. It cannot be undone.'});
  R.push({act:'back',val:'BACK',tip:'Go back to Free mode without saving.'});
  return R}
 const CV=()=>touch?10:13,cbSp=()=>touch?30:22,cbY=i=>(touch?96:98)+i*cbSp();
 const cbScroll=()=>{const n=cbRows().length;if(cbR<cbTop)cbTop=cbR;if(cbR>=cbTop+CV())cbTop=cbR-CV()+1;cbTop=clamp(cbTop,0,Math.max(0,n-CV()))};
 function cbSay(){const r=cbRows()[cbR];if(r)tell((r.lab?r.lab.trim()+': ':'')+r.val+'. '+(r.tip||''))}
 function cbHop(i){const n=cbRows().length;i=(i+n)%n;if(i===cbR)return;cbR=i;if(cbRows()[cbR].act!=='del')cbDel=0;cbScroll();fx('move');cbSay()}
 function cbTurn(k){const r=cbRows()[cbR];if(!r||!r.turn)return;r.turn(k);cbR=Math.min(cbR,cbRows().length-1);cbScroll();fx('move');cbPreview();cbSay()}
 function cbStore(){const c=JSON.parse(JSON.stringify(cbD));c.armies=c.armies.map(a=>({lead:a.lead||'',off:(a.off||[]).map(m=>m||''),tr:a.tr|0}));
  const i=CUSTOM.findIndex(x=>x.id===c.id);if(i<0&&CUSTOM.length>=CB_MAX){fx('back');tell('You can keep up to '+CB_MAX+' battles. Delete one first.');return false}
  if(i<0)CUSTOM.push(c);else CUSTOM[i]=c;cbKeep();cbSync(c.id);return true}
 function cbGo(){if(then||now<lock)return;const r=cbRows()[cbR];if(!r)return;if(r.turn&&!r.act){cbTurn(1);return}
  if(r.act==='back'){fx('back');goto('free');return}
  if(r.act==='del'){if(!cbDel){cbDel=1;fx('move');cbSay();return}CUSTOM=CUSTOM.filter(c=>c.id!==cbD.id);cbKeep();cbSync();fb=FREE.indexOf(CB_MAKE);fa=0;fr=0;fx('back');tell('Battle deleted.');goto('free');return}
  if(!cbStore())return;fa=0;ftop=0;
  if(r.act==='save'){fr=0;fx('ok');tell('Battle saved: '+cbTitle(cbD)+'.');goto('free');return}
  fr=2;fx('start');tell(cbTitle(cbD)+'. Choose your army, then who you play.');goto('free')}
 function cbHud(a){x.globalAlpha=a;const L=34+(1-a)*-40,R=cbRows(),z=touch?17:15,W1=352;text('CUSTOM BATTLE',L,64,{f:'Nostra',size:30,fill:chrome(64,22),lw:6,track:2});rule(L,76,330);
  const fitZ=(v,room)=>{let q=z;for(;q>9;q--){x.font=q+'px Nostra';if(x.measureText(v).width+v.length*.3<=room)break}return q};
  R.forEach((r,i)=>{if(i<cbTop||i>=cbTop+CV())return;const y=cbY(i-cbTop)+6,on=i===cbR;if(on)bar(L,y-6,W1,touch?15:12);
   if(r.act){const go=r.act==='fight',del=r.act==='del';text(r.val,L+4,y,{f:r.act==='back'?'HerosIt':'Nostra',size:go?z+1:z,fill:go?(on?'#fff':'#ffb9ae'):del&&cbDel?'#ffb0a4':on?'#fff':'#b4c4d4',track:.4});return}
   text(r.lab,L+4,y,{f:'Nostra',size:Math.min(z-2,fitZ(r.lab,66)),fill:r.col?(on?'#fff':r.col):on?'#bfe6ff':'#7f98b2',track:.5});
   {const V=r.val.toUpperCase();text(V,L+96,y,{f:'Nostra',size:fitZ(V,250),fill:on?'#fff':r.val==='—'||r.val==='NONE'?'#5a6676':'#b4c4d4',track:.3})}
   if(on&&r.turn){x.fillStyle='#bfe6ff';const ay=cbY(i-cbTop)+1;for(const[X,s2]of[[L+86,-1],[L+356,1]]){x.beginPath();x.moveTo(X+s2*6,ay);x.lineTo(X-s2*3,ay-6);x.lineTo(X-s2*3,ay+6);x.fill()}}});
  {x.fillStyle='#bfe6ff';const ax=L+374,tri=(y,d)=>{x.beginPath();x.moveTo(ax-5,y-d*3);x.lineTo(ax+5,y-d*3);x.lineTo(ax,y+d*4);x.fill()};if(cbTop>0)tri(cbY(0)+1,-1);if(cbTop+CV()<R.length)tri(cbY(CV()-1)+1,1)}
  const r=R[cbR];if(r&&r.tip)U.para(r.tip,L+4,cbY(CV())+(touch?10:12),W1,touch?17:15,{size:touch?15:13,fill:'#cfe0f0',lw:3});
  /* the key to the war table */
  const arms=cbArms(cbD),KY=touch?346:404;text(cbField(cbD)[1].toUpperCase(),W()-24,KY-arms.length*19-4,{f:'Nostra',size:12,al:'right',fill:'#9fb6cc',lw:3,track:.6});arms.forEach((A,i)=>text(cbName(A.lead),W()-24,KY-(arms.length-1-i)*19,{size:touch?15:13,al:'right',fill:CB_COL[i],lw:3}));x.globalAlpha=1}
 function cbTap(X,i){if(i===cbR||!touch){cbR=i;const r=cbRows()[i];if(r&&r.turn&&!r.act){cbTurn(X>200?1:-1)}else cbGo()}else cbHop(i)}
 function freeHud(a){x.globalAlpha=a;const L=34+(1-a)*-40,o=fPick(),f=FREE[fb];text('FREE MODE',L,64,{f:'Nostra',size:30,fill:chrome(64,22),lw:6,track:2});rule(L,76,330);const z=touch?17:15;
  /* a long name shrinks to fit between the arrows (THE IMPERARCH IS DEAD (ORION 7B)), or before the label on the right */
  const fitZ=(v,room)=>{let q=z;for(;q>9;q--){x.font=q+'px Nostra';if(x.measureText(v).width+v.length*.3<=room)break}return q};
  const row=(i,lab,val,col)=>{if(!fVis(i))return;const y=fRowY(i)+6,on=i===fr;if(on)bar(L,y-6,352,touch?15:12);if(lab)text(lab,L+4,y,{f:'Nostra',size:z-2,fill:on?'#bfe6ff':'#7f98b2',track:.5});text(val,L+(lab?96:4),y,{f:'Nostra',size:fitZ(val,lab?250:200),fill:col||(on?'#fff':'#b4c4d4'),track:.3})};
  const arrows=i=>{if(i!==fr)return;const y=fY(i)+1;x.fillStyle='#bfe6ff';for(const[X,s]of[[L+86,-1],[L+356,1]]){x.beginPath();x.moveTo(X+s*6,y);x.lineTo(X-s*3,y-6);x.lineTo(X-s*3,y+6);x.fill()}};
  row(0,'BATTLE',f.name.replace('THE BATTLE OF ','').replace('EXODUS FROM ','EXODUS: ').replace('THE BLOCKADE OF ','BLOCKADE: '),f.lock?'#8a5a56':null);arrows(0);row(1,'ARMY',fSideN(o),fr===1?'#fff':fSide().col);arrows(1);
  fList().forEach((u,k)=>{const i=k+2;if(!fVis(i))return;row(i,'',u.name.toUpperCase(),u.locked?(i===fr?'#9aa6b4':'#5a6676'):null);const dz=!u.locked&&dressList(u.model).length>1,dn=dressName(u.model,dressOf(u.model))+' outfit';text(u.locked?'Locked':dz?(i===fr?'< '+dn+' >':dn):u.guest?(fTwin(u)?'Takes over':'Guest'):u.defect?'From the enemy':u.officer?'Sub-officer':u.lead?'Commander':u.rank,L+346,fRowY(i)+6,{size:touch?14:12,al:'right',fill:u.locked?(i===fr?'#ffb0a4':'#8a5a56'):dz?(i===fr?'#ffd970':'#bfa860'):u.guest?GOLDT:u.defect?(i===fr?'#ffb0a4':'#c0786e'):i===fr?'#cfe0f0':'#7f98b2',lw:3})});
  if(!touch&&fVis(fN()-1)){const i=fN()-1,y=fRowY(i)+6,on=fr===i;if(on)bar(L,y-6,352,12);text('Back',L+4,y,{f:'HerosIt',size:16,fill:on?'#fff':'#b4c4d4'})}
  {x.fillStyle='#bfe6ff';const ax=L+364,tri=(y,d)=>{x.beginPath();x.moveTo(ax-5,y-d*3);x.lineTo(ax+5,y-d*3);x.lineTo(ax,y+d*4);x.fill()};if(ftop>0)tri(fRowY(2+ftop)+1,-1);if(ftop+FV()<fN()-2)tri(fRowY(1+ftop+FV())+1,1)}
  if(o&&o.locked)U.para(o.locked,L+4,fY(2+FV())+(touch?-2:16),352,touch?17:15,{size:touch?15:13,fill:'#ffb0a4',lw:3});
  if(f.make&&f.lock)U.para(f.lock,L+4,fY(3)+(touch?14:16),352,touch?17:15,{size:touch?15:13,fill:'#ffb0a4',lw:3});
  else if(f.make)U.para('Make a battle of your own: the battlefield, two or three armies with their leaders and officers, and how it is won. '+(touch?'Tap':'Press Enter')+' to begin. The battles you save appear in this list with a ★.',L+4,fY(3)+(touch?14:16),352,touch?17:15,{size:touch?15:13,fill:'#cfe0f0',lw:3});
  else if(f.custom&&!(o&&o.locked)&&fr<2)U.para('Edit or delete it in ✚ MAKE OR EDIT A BATTLE.',L+4,fY(2+FV())+(touch?-2:16),352,touch?17:15,{size:touch?15:13,fill:'#9fb6cc',lw:3});
  else if(o&&(o.guest||o.officer||o.defect))text(fRole(o),L+4,fY(2+FV())+(touch?-2:16),{size:touch?15:13,fill:GOLDT,lw:3});
  else if(f.lock&&!touch)text(f.lock,L+4,fY(2+FV())+16,{size:14,fill:'#ffb0a4',lw:3});
  if(o){plateName(a,{name:o.name.toUpperCase(),rank:o.rank});const g=GEAR[o.model]||XGEAR[o.model]||GEAR.trooper;if(!touch)text(g.weapon,W()-22,touch?320:362,{f:'HerosIt',size:14,al:'right',fill:'#9fc4e4',lw:3})}x.globalAlpha=1}
 const GOLDT='#ffd970';
 function begin(m=0){if(!CAMPAIGNS[row]||!CAMPAIGNS[row].battles||!CAMPAIGNS[row].battles[m]){goto('select',.6);return}
  {const P=PATHS[CAMPAIGNS[row].id];if(P&&m>=P.root.length&&!(Route.c===P.id&&Route.b)&&!Progress.branch(P.id)){openFate(0,P.id);return}}aft=0;mis=m;freeMode=false;fightKey=CAMPAIGNS[row].battles[m];B=BATTLES[fightKey];ready=false;proWait=0;Sound.ready();const ms=[...new Set([...(B.cast||['croxian','trooper','wanderer']),...battleModels(B.units),...(B.pro?B.proScene.map(c=>c[0]):[])])];Promise.all(ms.map(m=>S.load(m).catch(()=>{}))).then(()=>{ms.forEach(m=>{try{S.rig(m)}catch(e){}});S.stage.prepare(B.set);ready=true;if(proWait){proWait=0;goto('cut',.6)}},()=>{ready=true;if(proWait){proWait=0;goto('cut',.6)}});for(const c of[...(B.pro||[]),...B.cut,...(B.after||[])])if(c.v&&!c.got){c.got=new Audio(voiceSrc(c.v));c.got.preload='auto'}item=0;if(B.prelude&&ENDS[B.prelude]){pre=1;endKey=B.prelude;goto('end',.6);return}pre=0;if(B.pro){aft=3;if(ready)goto('cut',.6);else proWait=1;return}goto('card',.6)}
 /* the units listed in the briefing: someone serving under another unit is one of its officers, not a unit of their own */
 const isSub=u=>!!u.sub&&B.units.some(v=>v.name===u.sub&&v.side===u.side);
 /* the late commander of one who serves under him: until he comes, the officer's row is headed with his name (Apolinothanatus under Archamus) */
 const proxyOf=u=>u&&u.sub?B.units.find(v=>v.name===u.sub&&v.side===u.side&&v.late)||null:null;
 const mates=side=>B.units.map((u,i)=>i).filter(i=>B.units[i].side===side&&(!isSub(B.units[i])||proxyOf(B.units[i]))&&!B.units[i].late);
 const rowH=i=>proxyOf(B.units[i])?2*uH():uH(),listH=side=>mates(side).reduce((t,i)=>t+rowH(i),0);
 function pick(i){if(i===unit)return;unit=i;s.focus=i;fx('move');const u=B.units[i];tell(u.name+', '+u.rank+'. Morale '+u.morale+' of '+MORALE+'.')}
 function press(){const b=BTN[item];fx('ok');
  if(b==='UNIT INFO'){{const me=B.units.find(u=>u.you);unit=Math.max(0,B.units.findIndex(u=>me&&isSub(me)?u.name===me.sub&&u.side===me.side:u.you))}panel='units';s.focus=unit;tell('Unit info. '+B.units[unit].name)}
  else if(b==='START'&&BT.canFight(B)){fx('start');goto('battle',.7)}
  else{panel={EQUIPMENT:'gear',CONDITIONS:'cond',INTRODUCTION:'intro',START:'todo'}[b];tell(b+'. '+(panel==='intro'?B.intro.join(' '):panel==='cond'?'Victory: '+B.victory.join(' ')+' Defeat: '+B.defeat.join(' '):panel==='todo'?'This battlefield is not built yet.'+(nextB()?' Press Enter to go on to mission '+(mis+2)+', '+nextB().name+'.':''):B.gear.weapon+'. '+B.gear.about))}}
 const nextB=()=>{const c=CAMPAIGNS[row],k=c&&c.battles[mis+1];return k&&(!PATHS[c.id]||wOpen(k))&&BATTLES[k]},fateNext=()=>{const c=!freeMode&&CAMPAIGNS[row],P=c&&PATHS[c.id];return!!P&&fightKey===P.gate&&canChoose(P.id)},
  /* on from a won chapter: the fate, the ending, the next chapter or the campaign list */
  advance=()=>{if(fateNext()){openFate(0,CAMPAIGNS[row].id);return}if(endNext()){endKey=fightKey;goto('end',.8);return}const n=nextB();if(n){fx('start');begin(mis+1)}else goto('select',.6)},nextR=()=>{const[X,Y,bw,bh]=panelR();return[X+bw-206,Y+bh-56,188,40]};
 function closePanel(){fx('back');panel='';s.focus=-1}
 function skip(){if(scr==='chan'){fx('ok');chanDone();return}if(scr==='cut'&&aft===3){fx('ok');proDone();return}if(scr==='cut'&&aft){fx('ok');afterDone();return}if(scr==='end'){fx('ok');endDone();return}if(scr==='card'){if(ready&&now-t0>1)goto('cut')}else{fx('ok');goto('brief')}}
 function act(a){if(now<lock)return;if(scr==='battle'){BT.act(a);return}
  if(scr==='custom'){if(a==='up')cbHop(cbR-1);else if(a==='down')cbHop(cbR+1);else if(a==='left'||a==='right')cbTurn(a==='left'?-1:1);else if(a==='ok')cbGo();else if(a==='back'){fx('back');goto('free')}return}
  if(scr==='free'){if(a==='up')fHop(fr-1);else if(a==='down')fHop(fr+1);else if(a==='left'||a==='right'){if(fr<2)fTurn(a==='left'?-1:1);else fDress(a==='left'?-1:1)}else if(a==='ok')fGo();else if(a==='back')leave();return}
  if(scr==='select'){const n=ROWS().length+!touch,c=ROWS()[row],many=c&&!c.lock&&!c.load&&c.battles&&c.battles.length>1;
   if(a==='up'||a==='left')hop((row+n-1)%n);else if(a==='down'||a==='right')hop((row+1)%n);else if(a==='ok'){if(!c)leave();else if(c.lock)fx('back');else if(c.load)loadGame(c.rec);else if(!c.battles){fx('back');tell(c.soon||'')}else if(many){fx('ok');openChap()}else{fx('start');begin(chapOf(c))}}else if(a==='back')leave();return}
  if(scr==='chap'){const n=cItems().length+!touch;if(a==='up'||a==='left')cHop(cc-1);else if(a==='down'||a==='right')cHop(cc+1);else if(a==='ok')cGo();else if(a==='back'){fx('back');goto('select',.3)}return}
  if(scr==='fate'){fateAct(a);return}
  if(scr==='card'||scr==='cut'||scr==='chan'||scr==='end'){if(a==='ok'||a==='back')skip();return}
  if(a==='rotl'||a==='rotr'){rotT+=a==='rotl'?-.5:.5;return}
  if(panel==='units'){const u=B.units[unit],m=mates(u.side),k=m.indexOf(unit);if(a==='up')pick(m[(k+m.length-1)%m.length]);else if(a==='down')pick(m[(k+1)%m.length]);else if(a==='left'||a==='right'){const L=sidesIn(),j=clamp(L.indexOf(u.side)+(a==='left'?-1:1),0,L.length-1),o=mates(L[j]);if(o.length)pick(o[Math.min(k,o.length-1)])}else closePanel();return}
  if(panel){if(panel==='todo'&&a==='ok'){fx('start');nextB()?begin(mis+1):goto('select')}else if(a==='ok'||a==='back')closePanel();return}
  if(a==='up'){item=(item+4)%5;fx('move');tell(BTN[item])}else if(a==='down'){item=(item+1)%5;fx('move');tell(BTN[item])}else if(a==='left')rotT-=.5;else if(a==='right')rotT+=.5;else if(a==='ok')press();else if(a==='back'){fx('back');backOut()}}
 function hop(i){if(i===row)return;row=i;fx('move');const c=ROWS()[i];if(c){st.veil=!!c.lock;beam(c.who);tell(c.name+'. '+(c.lock?'Locked. '+c.lock:c.load?'Saved battle. '+c.brief:c.brief+(c.battles?' '+chapterLine(c):'')))}else tell('Back')}
 const chapterLine=c=>{const k=chapOf(c),key=c.battles[k],n=c.battles.length;return(n>1?'Chapter '+cNo(c,key)+': ':'')+tc(BATTLES[key].name)+(Progress.won(key)?' (won)':'')+'.'+(n>1?' Press Enter to choose a chapter.':'')};
 /* the briefing's Back goes to the chapter list of a campaign that has one */
 const backOut=()=>{if(freeMode){goto('free');return}const c=CAMPAIGNS[row];if(c&&c.battles&&c.battles.length>1)openChap();else goto('select')};

 /* ---------- CHAPTERS: every chapter of the chosen campaign, with what each one asks of you ---------- */
 let cc=0;
 const camp=()=>CAMPAIGNS[row],wand=c=>!!PATHS[c.id],
  cItems=()=>{const c=camp(),P=PATHS[c.id];return P?[...P.root,...P.fork.A,...P.fork.B]:c.battles},
  cNo=(c,k)=>wand(c)?chapNo(k):String(c.battles.indexOf(k)+1),
  cOpen=(c,k)=>wand(c)?wOpen(k):c.battles.indexOf(k)<=reach(c),
  cFate=(c,k)=>wand(c)&&!!wFate(k),
  cNeed=(c,k)=>wand(c)?wNeed(k):'Complete Chapter '+c.battles.indexOf(k)+'.',
  cState=(c,k)=>Progress.won(k)?'Won':cOpen(c,k)?'':cFate(c,k)?(canChoose(c.id)?'Decide':'Change'):'Locked',
  cSay=(c,k)=>{const st=cState(c,k),FT=fateOf(c.id);return st==='Won'?'Won.':st==='Change'?FT.was[Progress.branch(c.id)==='B'?'B':'A']+' Choose this to change your mind and '+FT[forkOf(k)]+' instead.':st==='Decide'?'Decide '+FT.who+'’s fate: '+FT.verb[forkOf(k)==='B'?'B':'A']+' to take this path.':st==='Locked'?cNeed(c,k):'Ready to begin.'},
  cFork=k=>fateOf(pathOf(k)).tag[forkOf(k)]||'';
 function openChap(){Route.b='';const c=camp(),it=cItems();cc=Math.max(0,it.indexOf(c.battles[chapOf(c)]));goto('chap',.3)}
 const cLine=(c,k)=>'Chapter '+cNo(c,k)+': '+tc(BATTLES[k].name)+'. '+(cState(c,k)==='Locked'?'Locked. ':cState(c,k)==='Decide'||cState(c,k)==='Change'?'':cFork(k))+cSay(c,k);
 function cHop(i){const n=cItems().length+!touch;i=(i+n)%n;if(i===cc)return;cc=i;fx('move');const c=camp(),k=cItems()[i];tell(k?cLine(c,k):'Back')}
 function cGo(){if(then)return;const c=camp(),k=cItems()[cc];if(!k){fx('back');goto('select',.3);return}
  if(cFate(c,k)){openFate(forkOf(k)==='B'?1:0,c.id);return}
  if(!cOpen(c,k)){fx('back');tell('Locked. '+cNeed(c,k));return}
  if(wand(c)){Route.b=forkOf(k);Route.c=c.id}const m=c.battles.indexOf(k);chap[c.id]=m;fx('start');begin(m)}
 /* rows, with a little room before each fork */
 const cSp=()=>{const n=cItems().length;return touch?(n>9?25:29):(n>9?19:21)},cRY=i=>{const P=PATHS[camp().id];return(touch?106:118)+i*cSp()+(P?(i>=P.root.length?6:0)+(i>=P.root.length+P.fork.A.length?6:0):0)};
 function chapHud(a){x.globalAlpha=a;const L=34+(1-a)*-40,c=camp(),it=cItems(),z=touch?17:14;
  const ty=touch?72:80;text(c.name,L,ty-32,{f:'Nostra',size:14,fill:'#bfe6ff',lw:4,track:1});text('CHAPTERS',L,ty,{f:'Nostra',size:30,fill:chrome(ty,22),lw:6,track:2});rule(L,ty+(touch?10:12),330);
  [...it,...(touch?[]:[null])].forEach((k,i)=>{const y=cRY(i),on=i===cc;if(on)bar(L,y-5,352,touch?14:10);
   if(!k){text('Back',L+4,y+1,{f:'HerosIt',size:16,fill:on?'#fff':'#b4c4d4'});return}
   const st=cState(c,k),f=forkOf(k),dark=st==='Locked';
   text(cNo(c,k),L+4,y,{f:'Nostra',size:z,fill:dark?(on?'#9aa6b4':'#5f6c7a'):f==='B'?(on?'#ffc4b8':RED):f==='A'?(on?'#d6ecff':BLUE):on?'#fff':'#bfe6ff',track:.3});
   text(BATTLES[k].name,L+40,y,{f:'Nostra',size:touch?14:z-2,fill:dark?(on?'#9aa6b4':'#5a6676'):on?'#fff':'#b4c4d4',track:.2});
   if(st)text(st,L+346,y,{size:touch?14:12,al:'right',fill:st==='Won'?(on?'#c8ffc0':'#5f9a5c'):st==='Decide'||st==='Change'?GOLDT:(on?'#ffb0a4':'#8a5a56'),lw:3})});
  const k=it[cc];if(k){const st=cState(c,k),y=cRY(it.length+!touch)+(touch?6:10),zz=touch?15:14;
   text(BATTLES[k].when,L+4,y,{f:'Nostra',size:zz-2,fill:'#9fb6cc',lw:4,track:.4});
   para((st==='Decide'||st==='Change'||st==='Locked'?'':cFork(k))+cSay(c,k),L+4,y+zz*1.5,352,zz*1.25,{size:zz,fill:st==='Locked'?'#ffb0a4':st==='Decide'||st==='Change'?GOLDT:st==='Won'?'#9dff9a':ICE,lw:3})}
  plateName(a,c);x.globalAlpha=1}

 /* ---------- THE FATE OF CROXIAN MASCAR: after Chapter 5, the choice that locks the Wanderer onto 6A and 7A or onto 6B and 7B ---------- */
 let fsel=0,fsure=-1;
 let fid='wanderer';
 /* the fate of Croxian Mascar, as each campaign sees it: in Orion's, the wanderer chooses once more, and Orion can only watch */
 const FOPT={wanderer:[{t:'SPARE HIM',s:'Chapters 6A and 7A',d:'Croxian Mascar lives. In time, he and his father Orion will fight beside you.'},
   {t:'CUT HIM DOWN',s:'Chapters 6B and 7B',d:'Croxian Mascar dies in the dust of Karribassa. Orion will never forgive you.'}],
  orion:[{t:'SPARE HIM',s:'Chapter 7A',d:'The wanderer spares Croxian. Orion and his son march with the wanderer to Mercury, to bring down the boy Orion raised.'},
   {t:'CUT HIM DOWN',s:'Chapters 7B and 8B',d:'The wanderer cuts Croxian down in the dust of Karribassa. Orion closes the channel, and turns on everyone.'}]},
  FHUD={wanderer:{ch:'CHAPTER 5',title:'THE FATE OF CROXIAN MASCAR',say:'Croxian Mascar is beaten. His sword lies in the dust of the Karribassa forecourt, and he waits for you to decide. His father Orion is watching.'},
   orion:{ch:'CHAPTER 6',title:'THE WANDERER CHOOSES ONCE MORE',say:'Your son is beaten. His sword lies in the dust of the Karribassa forecourt, and the wanderer stands over him. You can only watch. What does the wanderer do?'}};
 const fOpts=()=>FOPT[fid]||fateOf(fid).opts||FOPT.wanderer,FATE_OPT={forEach:f=>fOpts().forEach(f)};
 const fOptR=i=>touch?[22,206+i*64,360,56]:[22,214+i*56,330,48];
 function openFate(i=0,id='wanderer'){fid=PATHS[id]?id:'wanderer';row=Math.max(0,CAMPAIGNS.findIndex(c=>c.id===fid));freeMode=false;fsel=i;fsure=-1;Route.b='';Route.c='';const FT=fateOf(fid),ms=[...new Set(['croxian','wanderer','orion',...FT.cast.map(c=>c[0])])];
  Promise.all(ms.map(m=>S.load(m).catch(()=>{}))).then(()=>{ms.forEach(m=>{try{S.rig(m)}catch(e){}});S.stage.prepare(FT.set)},()=>{});fx('ok');goto('fate',.6)}
 function fateAct(a){if(then)return;const o=fOpts()[fsel];
  if(a==='up'||a==='down'||a==='left'||a==='right'){fsel^=1;fsure=-1;fx('move');const q=fOpts()[fsel];tell(q.t+'. '+q.s+'. '+q.d)}
  else if(a==='ok'){if(fNow()===fsel){fx('back');tell('That is the choice you already made.');return}if(fsure===fsel)fateGo();else{fsure=fsel;fx('ok');tell(o.t+'? '+(fNow()<0?'':'You change your mind. ')+'Your path follows this choice until you change it again. Press Enter again to confirm.')}}
  else if(a==='back'){fx('back');if(fsure>=0)fsure=-1;else openChap()}}
 /* the choice already made, while it still holds (-1 if Croxian's fate is open) */
 const fNow=()=>canChoose(fid)?-1:Progress.branch(fid)==='B'?1:0;
 function fateGo(){const b=fsel?'B':'A',P=PATHS[fid];Progress.setBranch(b,fid);Route.b='';Route.c='';const i=P.fork[b].findIndex(k=>!Progress.won(k)),m=P.root.length+Math.max(0,i);chap[fid]=m;const FT=fateOf(fid);fx('start');tell(FT.told[b]);
  /* cutting him down plays Close the Channel first */
  if(FT.chan===b){chanTo=m;goto('chan',.8);return}
  /* the gate chapter's ending for this choice (its fateCoda), played on its own field, before the path's next chapter */
  const G=BATTLES[P.gate],cd=G&&G.fateCoda&&G.fateCoda[b];
  if(cd){codaTo=m;mis=P.root.length-1;fightKey=P.gate;B={...G,coda:cd.cut,codaScene:cd.scene,codaSet:cd.set||G.set};aft=2;ready=false;
   const ms=[...new Set(cd.scene.map(c=>c[0]).concat(['trooper']))];
   Promise.all(ms.map(q=>S.load(q).catch(()=>{}))).then(()=>{ms.forEach(q=>{try{S.rig(q)}catch(e){}});S.stage.prepare(B.codaSet);goto('cut',.6)},()=>goto('cut',.6));
   for(const c of cd.cut)if(c.v&&!c.got){c.got=new Audio(voiceSrc(c.v));c.got.preload='auto'}return}
  begin(m)}
 /* the chapter a fate's ending goes on to */
 let codaTo=null;

 /* ---------- CLOSE THE CHANNEL: from NOSTRAVECTOR. Croxian's last words reach the Nostra over the comms, and Orion breaks.
    Played on the Nostra's crew deck (js/nostra.js), on the spot where Orion fell in NOSTRAVECTOR; each shot lasts as long as its line (assets/voice), with the camera and Orion's grief set per shot ---------- */
 const CHAN=[
  {d:3.4,cap:'MEANWHILE · ABOARD THE NOSTRA',e:[0,1.35,5.2],l:[0,1.0,0],f:30,k:0},
  {d:6.1,v:'croxian_last_words',by:'CROXIAN MASCAR · OVER THE COMMS',say:'Tell my father… tell him he was right. About all of it.',e:[1.0,1.78,2.7],l:[0,1.62,0],f:24,k:0},
  {d:8.4,v:'orion_grief_1',say:'Croxian? …Croxian. Son, answer me. Answer me. ANSWER ME!',e:[.45,1.74,1.7],l:[0,1.66,0],f:28,k:0},
  {d:9.0,v:'orion_grief_2',say:'No. No, no, no, no. Please. Please, not him. Not my boy.',e:[2.6,1.25,2.3],l:[0,.85,0],f:30,k:1,r:.3},
  {d:9.2,v:'orion_grief_3',say:'I can’t… I can’t breathe. Oh God. Oh God, oh God.',e:[1.6,.6,1.9],l:[0,.85,0],f:30,k:1,r:1},
  {d:11.8,v:'orion_grief_4',say:'He was four. He fell off the sea wall at Dover and split his chin open, and he didn’t cry. He just looked up at me… to see if he should.',e:[.8,2.9,1.8],l:[0,.7,0],f:34,k:1,r:.8},
  {d:11.7,v:'orion_grief_5',say:'I should have dragged him home. I should have gone to London and dragged him home by his collar. And I didn’t, because I was proud. I was so proud of him.',e:[-1.6,.9,2.6],l:[0,.75,0],f:30,k:1,r:1},
  {d:13.0,v:'orion_grief_6',say:'He said I was right. He finally said it. And I wasn’t there. I was up here. Listening. Listening to my boy die.',e:[0,.62,2.6],l:[0,.85,0],f:30,k:1,r:1},
  {d:13.6,v:'orion_grief_7',say:'And Malia, they spared. They looked at her and chose mercy. And they looked at my son on his knees, and they… they…',e:[-1.5,1.45,-2.4],l:[0,.7,.2],f:36,k:1,r:1.2},
  {d:10.6,v:'orion_grief_9',say:'Croxian. Croxian. I’m sorry. I’m so sorry. Papa’s sorry. Papa’s so sorry.',e:[1.5,.72,1.5],l:[0,.9,0],f:28,k:1,r:1.4},
  {d:3.6,v:'orion_grief_10',say:'Nostra. Close the channel.',cold:1,e:[.4,1.0,2.1],l:[0,.95,0],f:28,k:1,r:0},
  {d:7.3,v:'orion_grief_11',say:'I sat by that bed for two weeks. I held you on that pier. I would have died for you, wanderer.',cold:1,e:[1.7,1.3,3.5],l:[0,1.0,0],f:30,k:0},
  {d:6.1,v:'orion_grief_12',say:'So I am going to kill you. Not today. Not quickly. But I will.',cold:1,e:[.25,1.73,1.3],l:[0,1.69,0],f:24,k:0},
  {d:8.2,v:'orion_grief_13',say:'Thomas and I bled together in the war. He told me there would always be a place for me at his side. I’m going to take it.',cold:1,e:[-.9,1.6,2.7],l:[0,1.42,0],f:28,k:0},
  {d:4.4,cap:'ORION MASCAR HAS GONE TO HAWTHORNE',red:1,e:[0,1.4,6.4],l:[0,1.0,0],f:30,k:0}];
 /* a chapter's after-scene (B.after): played once the battle is won, on the same field, then on to whatever comes next */
 /* the script is taken once, when the cutscene starts: an after-scene that ends must not show the next chapter's lines while it fades out */
 let aft=0,cutNow=null;const CUT=()=>cutNow||(aft&&B&&B.after?B.after:B.cut);
 /* a battle's coda (B.coda): a second scene after the first, somewhere else (B.codaSet, B.codaScene), before the campaign goes on */
 /* a chapter's prologue (B.pro): once it is over, the chapter's own title card */
 let proWait=0;function proDone(){if(then)return;stopVoice();aft=0;goto('card',.6)}
 function afterDone(){if(then)return;stopVoice();if(B&&B.coda&&aft===1){aft=2;goto('cut',.9);return}aft=0;if(codaTo!=null){const m=codaTo;codaTo=null;begin(m);return}advance()}
 let chanTo=0,chI=-1;const ch={k:0,r:0};
 function chanDone(){if(then)return;stopVoice();st.pose=null;st.shot=null;st.set=null;begin(chanTo)}
 function chanFrame(dt,t,e){let a=0,i=0;while(i<CHAN.length-1&&t>a+CHAN[i].d){a+=CHAN[i].d;i++}const c=CHAN[i],q=ez(clamp((t-a)/c.d));
  if(i!==chI){chI=i;if(c.v)say(c.v);tell(c.cap||((c.by||'Orion Mascar')+': '+c.say))}
  ch.k=e(ch.k,c.k,c.k>ch.k?1.3:1.0);ch.r=e(ch.r,c.r||0,c.cold?6:1.5);
  /* each shot creeps in a little on what it looks at */
  st.shot={e:c.e.map((v,j)=>v+(c.l[j]-v)*.07*q),l:c.l,f:c.f};
  if(t>a+c.d-.2&&i===CHAN.length-1&&!then)chanDone()}
 function chanHud(){const w=W(),t=now-t0,k=sstep(0,.6,t)*44;x.fillStyle='#000';x.fillRect(0,0,w,k);const z=U.big()?21:16,lb=z>16?86:66;x.fillRect(0,448-k/44*lb,w,lb);
  let a=0,i=0;while(i<CHAN.length-1&&t>a+CHAN[i].d){a+=CHAN[i].d;i++}const c=CHAN[i],lt=t-a;
  if(c.cap){const q=sstep(.3,1.1,lt)*(1-sstep(c.d-.9,c.d-.1,lt));x.globalAlpha=q;text(c.cap,w/2,206,{f:'Nostra',size:c.red?24:19,al:'center',fill:c.red?'#ff8070':chrome(206,14),line:c.red?'#4a0a10':undefined,lw:6,track:2});x.globalAlpha=1}
  else if(c.say){let zs=z,L=wrap(c.say,zs+'px Heros',w-150);if(L.length>2){zs=Math.round(z*.86);L=wrap(c.say,zs+'px Heros',w-110)}const ny=448-lb+17;text(c.by||'ORION MASCAR',w/2,ny,{f:'Nostra',size:z*.75,al:'center',fill:c.by?BLUE:c.cold?RED:'#cfe0f0',lw:4,track:.6});L.forEach((l,j)=>text(l,w/2,(L.length>1?ny+z*1.2:ny+z*1.8)+j*zs*1.1,{size:zs,al:'center',fill:'#fff',lw:3}))}
  x.globalAlpha=.8;if(touch)button(skipR(),'SKIP');else text('Enter: skip',w-18,28,{size:13,al:'right',fill:'#9fb6cc',lw:3});x.globalAlpha=1}
 /* ---------- THE ENDINGS of Chapter 7: the Nostra jumps into uncharted space and a black ship takes her apart (js/ending.js).
    The wanderer gets away in the pod; then the black ship's bridge, and who sent it. 7A: Darius Ancin. 7B: Orion Mascar ---------- */
 const ENDS={
  mercury:{who:'darius',name:'DARIUS ANCIN',pose:'steeple',lines:[
   ['mid','Just as I planned.',3.6,'darius_end_1'],
   ['mid','For long enough, I have dealt with loud people such as Hawthorne, and now this wanderer comes strolling in.',8.13,'darius_end_2'],
   ['close','Thomas Hawthorne was a liability from the day he took office under me. A war hero who never noticed the war was over.',8.55,'darius_end_3'],
   ['mid','He snarled at every xeno who landed on Earth and called it patriotism. He was an animal, and animals do not know when they are being kept.',9.98,'darius_end_4'],
   ['mid','For years I kept him on a chain. An animal on a chain is useful: it frightens the neighbours, and it eats whatever you throw it.',9.33,'darius_end_5'],
   ['close','But an animal that slips its chain must be put down. Now he lies dead on Mercury, and no one will ever ask who held the leash.',9.83,'darius_end_6'],
   ['close','Do you know how long I have waited to watch this happen? A very long time.',6.3,'darius_end_7'],
   ['mid','If Eris can be broken, who is to say the Grek cannot be? Or the Chompy, for that matter.',7.19,'darius_end_8'],
   ['close','After all, the Grek capital sits in the middle of a supermassive black hole. Carax, it is called.',7.81,'darius_end_9'],
   ['close','Lead me there, Am Grek. I long to see that world fall under a human’s hands.',6.77,'darius_end_10'],
   ['xclose','It is a Crown Jewel.',4.0,'darius_end_11'],
   ['close','Well, guess what, wanderer: do you know who put you in Antarctica to begin with?',6.22,'darius_end_12'],
   ['xclose','Me.',3.4,'darius_end_13']]},
  mercuryB:{who:'orion',name:'ORION MASCAR',outfit:'ti',red:1,pose:'cross',lines:[
   ['mid','They’re gone…',4.0,'orion_7b_9'],
   ['close','You will escape from me, wanderer, but next time, you will not be so lucky.',8.6,'orion_7b_10']]}};
 /* Orion's 7A ends the way the wanderer's does: the Nostra, the escape pod, and Darius Ancin on the black ship's bridge */
 ENDS.mercuryOA=ENDS.mercury;
 let endKey='mercury',enI=-1,enBoom=0,pre=0;
 const endNext=()=>!freeMode&&!!ENDS[fightKey]&&CAMPAIGNS[row]&&(CAMPAIGNS[row].id==='wanderer'||CAMPAIGNS[row].id==='orion');
 /* the whole ending as one list of shots: the fight outside (ENDING.shots), then the bridge, then the last card */
 const endShots=()=>{const E=ENDS[endKey];return[...ENDING.shots.map(c=>({...c,out:1})),{d:4.2,b:'pan'},...E.lines.map(([b,say,d,v])=>({d,b,say,v,by:E.name,red:E.red})),{d:5,b:'mid',fin:1}]};
 function endDone(){if(then)return;stopVoice();st.pose=null;st.shot=null;st.set=null;st.outfit=null;if(pre){pre=0;goto('card',.6);return}goto('select',.6)}
 function endFrame(dt,t){const L=endShots();let a=0,i=0;while(i<L.length-1&&t>a+L[i].d){a+=L[i].d;i++}const c=L[i];
  if(i!==enI){enI=i;if(c.v)say(c.v);tell(c.cap?c.cap+(c.sub?'. '+c.sub:''):c.say?(c.by?c.by+': ':'')+c.say:c.fin?'To be continued.':'')}
  if(c.out){st.set={space:1,empty:1,t};st.shot=c.cam(t)}else{st.set={bridge:1,t:t-a};st.shot=ENDING.bcam(c.b,t-a,S.def(st.who).height||1.8)}
  if(!enBoom&&t>ENDING.ARRIVE){enBoom=1;fx('meet')}if(enBoom===1&&t>ENDING.FIRE){enBoom=2;fx('capture')}if(enBoom===2&&t>ENDING.BOOM){enBoom=3;fx('lose')}
  if(t>a+c.d-.2&&i===L.length-1&&!then)endDone()}
 function endHud(){const w=W(),t=now-t0,k=sstep(0,.6,t)*44;x.fillStyle='#000';x.fillRect(0,0,w,k);const z=U.big()?21:16,lb=z>16?86:66;x.fillRect(0,448-k/44*lb,w,lb);
  const L=endShots();let a=0,i=0;while(i<L.length-1&&t>a+L[i].d){a+=L[i].d;i++}const c=L[i],lt=t-a;
  if(c.fin){x.globalAlpha=sstep(0,1.4,lt);x.fillStyle='#000';x.fillRect(0,0,w,448);x.globalAlpha=sstep(1,2,lt)*(1-sstep(c.d-.8,c.d-.1,lt));text('TO BE CONTINUED',w/2,214,{f:'Nostra',size:24,al:'center',fill:chrome(214,16),lw:6,track:3});x.globalAlpha=1}
  else if(c.cap){const q=sstep(.3,1.1,lt)*(1-sstep(c.d-.9,c.d-.1,lt));x.globalAlpha=q;text(c.cap,w/2,200,{f:'Nostra',size:22,al:'center',fill:chrome(200,15),lw:6,track:2});if(c.sub)text(c.sub,w/2,226,{size:15,al:'center',fill:'#9fc4e4',lw:3,track:1});x.globalAlpha=1}
  if(c.say&&lt>(c.at||0)){let zs=z,S2=wrap(c.say,zs+'px Heros',w-150);if(S2.length>2){zs=Math.round(z*.86);S2=wrap(c.say,zs+'px Heros',w-110)}const ny=448-lb+17;
   text(c.by,w/2,ny,{f:'Nostra',size:z*.75,al:'center',fill:c.by==='THE NOSTRA'?BLUE:c.red?RED:'#cfe0f0',lw:4,track:.6});S2.forEach((l,j)=>text(l,w/2,(S2.length>1?ny+z*1.2:ny+z*1.8)+j*zs*1.1,{size:zs,al:'center',fill:'#fff',lw:3}))}
  x.globalAlpha=.8;if(touch)button(skipR(),'SKIP');else text('Enter: skip',w-18,28,{size:13,al:'right',fill:'#9fb6cc',lw:3});x.globalAlpha=1}
 function fateHud(a){x.globalAlpha=a;const w=W(),L=34,R=Math.min(w,560),g=x.createLinearGradient(0,0,R,0);g.addColorStop(0,'rgba(2,4,10,.85)');g.addColorStop(.7,'rgba(2,4,10,.5)');g.addColorStop(1,'rgba(2,4,10,0)');x.fillStyle=g;x.fillRect(0,0,R,448);
  const FH=FHUD[fid]||fateOf(fid).hud||FHUD.wanderer;text(fNow()<0?FH.ch:'CHANGE YOUR CHOICE',L,46,{f:'Nostra',size:14,fill:'#ff9a8c',lw:4,track:1.2});
  text(FH.title,L,78,{f:'Nostra',size:touch?21:24,fill:chrome(78,17),lw:6,track:1});rule(L,90,400);
  para(fNow()<0?FH.say:'You chose to '+fateOf(fid)[fNow()?'B':'A']+'. You can change your mind: the chapters you have won stay won, and your path follows the new choice.',L,116,410,touch?21:19,{size:touch?17:15,fill:ICE,lw:3});
  FATE_OPT.forEach((o,i)=>{const[X,Y,bw,bh]=fOptR(i),on=i===fsel,red=i===1;
   plate(X,Y,bw,bh,on?{edge:red?'#ffb0a0':'#e8f6ff',top:red?'rgba(226,50,52,.95)':'rgba(44,120,236,.95)',bot:red?'rgba(110,10,20,.95)':'rgba(12,50,140,.95)'}:red?{edge:'#b4433f',top:'rgba(84,18,24,.9)',bot:'rgba(34,6,12,.92)'}:{});
   if(fNow()===i)text('Your choice',X+bw-14,Y+bh/2-1,{size:touch?14:13,al:'right',fill:GOLDT,lw:3});text(fsure===i?'CONFIRM: '+o.t:o.t,X+16,Y+bh/2-1,{f:'Nostra',size:touch?19:17,fill:on?'#fff':red?'#ffb9ae':'#b4c8dc',lw:4,track:.6});
   text(o.s,X+16,Y+bh/2+(touch?18:16),{size:touch?14:13,fill:on?'#e6f0fa':'#9fb6cc',lw:3})});
  const[,Y,,bh]=fOptR(1),z=touch?16:14;let y=para(fOpts()[fsel].d,L,Y+bh+(touch?26:24),410,z*1.25,{size:z,fill:fsel?'#ffc4b8':'#d6ecff',lw:3});
  para(fsure>=0?(touch?'Tap again':'Press Enter again')+' to confirm. Your path follows this choice until you change it.':(fNow()<0?'This choice locks your path. You can change it later from the chapter list.':'Choose the other path to change your mind.'),L,y+4,410,z*1.2,{size:z-1,fill:fsure>=0?GOLDT:'#8fa6bc',lw:3});
  x.globalAlpha=1}
 function leave(){st.veil=false;st.outfit=null;st.pose=null;st.shot=null;st.set=null;exit()}

 /* one bad frame must never stop the game drawing: report it and carry on */
 function frame(dt,n){try{frame1(dt,n)}catch(e){console.error('campaign frame',e);if(!then)want=1}}
 function frame1(dt,n){now=n;const e=(a,b,r)=>a+(b-a)*(1-Math.exp(-r*dt));
  if(then&&now>thenAt&&fade<.03){const f=then;then=null;try{f()}catch(e){console.error('campaign screen change',e);scr=thenTo;t0=now;lock=now+.35;try{enter()}catch(e2){console.error('campaign enter',e2)}}want=1}
  /* safety net for every campaign: never sit on a black screen waiting for a screen change that is not coming */
  if(!then&&want===0&&fade<.03)want=1
  fade=e(fade,want,want?4:9);const br=scr==='brief',to=then?thenTo:scr;const menuish=to==='select'||to==='free'||to==='chap'||to==='fate'||to==='custom';duck=e(duck,menuish?1:br&&Sound.noMarch?.6:0,menuish?1.6:2.2);Sound.duck(duck);war=e(war,br&&to==='brief'?1:0,br&&to==='brief'?3:4);Sound.war(war);
  st.dim=dim;const t=now-t0;
  if(scr==='card'){const k=Math.min(1,t/7),q=B.cardCam||{e:[[12.5,4.2,16],[9.5,3.2,12.5]],l:[.6,1.5,-6]};s.cam={e:mix3(q.e[0],q.e[1],k),l:q.l,f:34};s.wind=1.6;if(t>5.4&&ready&&!then)goto('cut',.5)}
  if(scr==='cut'){const SC=s.cast;s.ct=SC&&SC.warp?SC.warp(t):t;const CT=CUT();let a=0,i=0;while(i<CT.length-1&&t>a+len(CT[i])){a+=len(CT[i]);i++}const c=CT[i],k=ez(clamp((t-a)/len(c)));
   if(i!==shot){shot=i;if(c.v)say(c.v);s.wind=c.wind||1.1;s.clook=c.look||0;if(c.v===5)fx('ok');if(c.say)tell(speaker(c)+': '+c.say);if(c.unlock&&justGot.includes('c:'+c.unlock))tell('Congratulations, you have now unlocked '+unlockName('c:'+c.unlock)+'. Play them in Free mode.')}
   /* a shot can also: snap (the move lands in that many seconds, a whip), zoom ([from,to] field of view, punched in over zt seconds),
      shake (metres, settling after the cut), men:2 (the ranks are there from the first frame); flash and slam are drawn by cutHud */
   const lt=t-a,km=c.snap?ez(clamp(lt/c.snap)):k;
   /* camf: a camera that follows the cutscene's choreography (js/choreo.js), [eye,look,fov] from the anchor at its time */
   if(c.camf){const q=c.camf(s.ct,lt);s.cam={e:q[0],l:q[1],f:q[2]}}
   else s.cam={e:mix3(c.cam[0],c.cam[1],km),l:mix3(c.cam[2],c.cam[3],km),f:c.zoom?lerp(c.zoom[0],c.zoom[1],ez(clamp(lt/(c.zt||.45)))):c.cam[4]};
   if(c.shake&&!calm){const A=c.shake*(.3+.7*Math.exp(-lt*2.5)),j=n=>Math.sin(now*(41+n*17)+n*3.1)*A;s.cam.e=s.cam.e.map((v,n)=>v+j(n));s.cam.l=s.cam.l.map((v,n)=>v+j(n+3)*.6)}
   /* blur: the picture out of focus (pixels; [from,to] over the shot), as through eyes that have just been struck */
   st.blur=c.blur?(Array.isArray(c.blur)?lerp(c.blur[0],c.blur[1],k):c.blur):0;
   s.men=c.men===2?1:c.men?sstep(.8,2.6,t-a):0;s.glint=c.glint?Math.max(0,Math.sin(clamp((t-a-c.d)/1.1)*Math.PI)):0;
   if(t>a+len(c)-.45&&i===CT.length-1&&!then){if(aft===3)proDone();else if(aft)afterDone();else goto('brief',.5)}}
  if(scr==='battle'){BT.frame(dt,now);
   /* paused: the war table from the briefing, turning slowly, with each standing commander's standard where they are now and the beacons in their owners' colours */
   const bs=BT.s;if(bs&&bs.paused&&!bs.end&&bs.F){const SC=bs.F.SC,wide=W()>700?.12:0;pm.set=B.set||'ross';pm.focus=-1;pm.yaw=0;if(!calm)pm.rotT=(pm.rotT==null?.35:pm.rotT)+dt*.05;pm.rot=pm.rotT==null?.35:pm.rotT;
    /* everyone standing: you, every commander and every officer, where they are now */
    pm.units=bs.squads.filter(q=>q.u&&q.u.name&&!q.guard&&q.o&&!q.o.dead).map(q=>({name:q.o.name||q.u.name,rank:q.u.rank,side:q.side,army:q.u.army||q.o.army,model:q.o.model,lead:!!(q.u.lead&&B.units.includes(q.u)),you:q.o===bs.p,officers:[],pos:[q.o.x/SC,q.o.z/SC],q}));
    pm.beacons=bs.beacons.map(b=>[b.x/SC,b.z/SC,b.own==='y'?2:b.own===bs.p.side?1:0]);
    /* unit info: the map closes in on the chosen unit, as on the briefing, and its portrait goes in the card */
    const ui=BT.uiPortrait(),f=ui?pm.units.findIndex(u=>u.q===ui.q):-1,u=f>=0?pm.units[f]:null;pm.focus=f;pm.portrait=u?{rect:ui.rect}:null;if(ui)pm.rot=0;
    const E=u?[u.pos[0]*1.2,1.95,u.pos[1]*1.2+1.45]:[-.50-wide,2.95,4.65],L=u?[u.pos[0]*1.2,0,u.pos[1]*1.2+.16]:[-.50-wide,-.10,0];
    pm.cam={e:pm.e0?pm.cam.e.map((v,i)=>e(v,E[i],5)):E,l:pm.e0?pm.cam.l.map((v,i)=>e(v,L[i],5)):L,f:34};pm.e0=1;st.stage=pm}
   else if(bs&&st.stage!==bs){st.stage=bs;pm.e0=0}}
  if(scr==='chan')chanFrame(dt,t,e);
  if(scr==='end')endFrame(dt,t);
  if(scr==='fate'){const k=ez(Math.min(1,t/14));s.cam={e:mix3([3.6,1.72,2.4],[3.15,1.62,1.85],k),l:mix3([-.9,1.15,-.6],[-.8,1.2,-.7],k),f:30}}
  if(scr==='custom'){if(!calm)cbRot+=dt*.05;cbm.rot=cbRot;const wide=W()>700?.12:0;cbm.cam={e:[-1.1-wide,3.9,6.7],l:[-1.1-wide,-.25,0],f:34}}
  if(scr==='brief'){if(!calm&&!panel&&!drag)rotT+=dt*.05;const us=panel==='units';let R=us?0:rotT;rot=e(rot,R,us?5:6);s.rot=rot;s.yaw=0;const u=us?B.units[unit]:null,wide=W()>700?.12:0;
   const E=us?[u.pos[0]*1.2,1.95,u.pos[1]*1.2+1.45]:[-.50-wide,2.95,4.65],L=us?[u.pos[0]*1.2,0,u.pos[1]*1.2+.16]:[-.50-wide,-.10,0];s.cam={e:t<.05?E:s.cam.e.map((v,i)=>e(v,E[i],5)),l:t<.05?L:s.cam.l.map((v,i)=>e(v,L[i],5)),f:34};
   s.portrait=us?{rect:(k=>[Math.round(W()/2-(182+cardPad(u))*k),Math.round(418-87*k),Math.round(74*k),Math.round(78*k)])(uK())}:null}}
 const len=c=>c.d+(c.hold||.55),speaker=c=>SPEAKERS[c.by||'croxian'],foeSpeaks=c=>c.foe!=null?c.foe:B.foe;

 /* ---------- drawing ---------- */
 const plate=(X,Y,w,h,{edge='#6f9cc4',top='rgba(20,36,62,.90)',bot='rgba(6,11,24,.90)',c=9}={})=>{x.beginPath();x.moveTo(X+c,Y);x.lineTo(X+w,Y);x.lineTo(X+w,Y+h-c);x.lineTo(X+w-c,Y+h);x.lineTo(X,Y+h);x.lineTo(X,Y+c);x.closePath();const g=x.createLinearGradient(0,Y,0,Y+h);g.addColorStop(0,top);g.addColorStop(1,bot);x.fillStyle=g;x.fill();x.lineWidth=3;x.strokeStyle='#050a16';x.stroke();x.lineWidth=1.5;x.strokeStyle=edge;x.stroke()};
 const btnRect=i=>touch?(i<4?[22,92+i*52,204,44]:[22,304,204,50]):i<4?[22,122+i*38,170,30]:[22,300,170,38];
 /* info panel, skip button and unit lists */
 const panelR=()=>touch?[246,92,W()-268,290]:[232,96,W()-254,300],skipR=()=>[W()-118,8,96,42],uH=()=>touch?36:25,uK=()=>U.big()?1.12:1;
 function tee(X,Y,k,col){x.fillStyle='#050a16';x.fillRect(X-7*k-1,Y-6*k-1,14*k+2,5*k+2);x.fillRect(X-2.4*k-1,Y-2*k,4.8*k+2,8*k+1);x.fillStyle=col;x.fillRect(X-7*k,Y-6*k,14*k,5*k);x.fillRect(X-2.4*k,Y-2*k,4.8*k,8*k)}
 function star(X,Y,r,col){x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;x.lineTo(X+Math.cos(a)*q,Y+Math.sin(a)*q)}x.closePath();x.fillStyle=col;x.fill()}
 /* the list tightens when save rows are added, so the brief still fits */
 const sN=()=>ROWS().length+!touch,sSp=()=>{const n=sN();return touch?(n<=5?U.cS:n===6?38:n===7?36:n===8?32:29):(n<=7?U.cS:n===8?25:n===9?23:21)},sY=i=>U.cY(0)+i*sSp();
 function selectHud(a){x.globalAlpha=a;const L=34+(1-a)*-40,c=ROWS()[row];text('CAMPAIGN',L,72,{f:'Nostra',size:34,fill:chrome(72,25),lw:6,track:2});rule(L,86,330);
  [...ROWS(),...(touch?[]:[{name:'Back'}])].forEach((q,i)=>{const y=sY(i)+8,on=i===row;if(on)bar(L,y,352,touch?19:14);text(q.name,L+4,y+6,q.who?{f:'Nostra',size:touch?19:16,fill:q.lock?(on?'#b9c4d0':'#66727f'):q.load?(on?'#fff':'#9dff9a'):on?'#fff':'#b4c4d4',track:.4}:{f:'HerosIt',size:17,fill:on?'#fff':'#b4c4d4'});if(q.load)text('Saved',L+330,y+5,{size:touch?16:14,al:'right',fill:on?'#c8ffc0':'#5f9a5c',lw:3});if(q.lock)text('Locked',L+330,y+5,{size:touch?16:14,al:'right',fill:on?'#ffb0a4':'#8a5a56',lw:3})});
  if(c){let z=U.big()?20:16;const dy=Math.max(300,sY(sN())+16),roomy=dy<=(touch?394:346)||c.lock||c.load;
   /* on a touch screen the brief and its chapter line shrink until they clear the footer */
   if(touch&&roomy){const go=!c.lock&&!c.load&&(c.battles||c.soon),end=q=>{const py=dy+wrap(c.lock||c.brief,q+'px Heros',q*20).length*q*1.25;return go?Math.max(dy+q*2.2,py+q*.7):py-q*1.25};while(z>14&&end(z)>424)z--}
   const py=roomy?para(c.lock||c.brief,L+4,dy,z*20,z*1.25,{size:z,fill:ICE,lw:3}):0;if(!c.lock&&!c.load&&!c.battles&&c.soon)text(c.soon,L+4,roomy?Math.max(dy+z*2.2,(py||dy)+z*.7):dy+z,{size:z-3,fill:'#ffb0a4',lw:3});if(!c.lock&&!c.load&&c.battles){const k=chapOf(c),key=c.battles[k],n=c.battles.length,won=Progress.won(key),y=roomy?Math.max(dy+z*2.2,(py||dy)+z*.7):dy+z;
    text((n>1?'CHAPTER '+cNo(c,key)+'  ':'')+BATTLES[key].name,L+4,y,{f:'Nostra',size:z-3,fill:won?'#9dff9a':'#bfe6ff',lw:4,track:.4});
    if(n>1&&y+z*1.15<428)text((won?'Won. ':'')+(touch?'Tap to choose a chapter':'Enter: choose a chapter'),L+4,y+z*1.15,{size:z-3,fill:'#7f98b2',lw:3});else if(won)text('Won',L+4,y+z*1.15,{size:z-3,fill:'#7f98b2',lw:3})}plateName(a,c)}x.globalAlpha=1}
 function cardHud(){const t=now-t0,w=W(),g=x.createRadialGradient(w/2,235,60,w/2,235,w*.56);g.addColorStop(0,'rgba(2,4,10,0)');g.addColorStop(.6,'rgba(2,4,10,.15)');g.addColorStop(1,'rgba(2,4,10,1)');x.fillStyle=g;x.fillRect(0,0,w,448);
  const line=(y,k,left)=>{const q=x.createLinearGradient(0,0,w,0),A='rgba(226,40,46,1)',Z='rgba(226,40,46,0)';q.addColorStop(left?0:1,A);q.addColorStop(left?.55:.45,A);q.addColorStop(left?1:0,Z);x.fillStyle=q;const W1=w*k;x.fillRect(left?0:w-W1,y,W1,2);x.fillStyle='rgba(255,255,255,.55)';if(k<1)x.fillRect(left?W1-18:w-W1,y,18,2)};
  line(118,sstep(.5,1.5,t),true);line(388,sstep(1.1,2.1,t),false);const k=sstep(.8,1.7,t),m=sstep(1.5,2.4,t);x.globalAlpha=k;if(CAMPAIGNS[row].battles.length>1)text('CHAPTER '+cNo(CAMPAIGNS[row],fightKey),30-(1-k)*26,70,{f:'Nostra',size:15,fill:'#ff9a8c',lw:4,track:1.2});text(B.name,30-(1-k)*26,102,{f:'Nostra',size:27,fill:chrome(102,19),lw:6,track:1+(1-k)*5});x.globalAlpha=m;text(B.when,w-30+(1-m)*26,372,{f:'Nostra',size:17,al:'right',fill:chrome(372,12),lw:5,track:.8});x.globalAlpha=1;
  if(t>5.4&&!ready)text('Loading',w/2,424,{size:14,al:'center',fill:'#9fb6cc',lw:3})}
 function cutHud(){const w=W(),t=now-t0,k=sstep(0,.5,t)*44;x.fillStyle='#000';x.fillRect(0,0,w,k);const z=U.big()?21:16,lb=z>16?86:66;x.fillRect(0,448-k/44*lb,w,lb);const c=CUT()[Math.max(0,shot)];
  /* drawn under the slam and the lines: flashes timed to the choreography rather than to the shot: the scene's flashes [[t,colour,alpha,seconds],...], and its tint ct=>[colour,alpha] */
  {const SC=s.cast;if(SC&&SC.tint){const q=SC.tint(s.ct||0);if(q&&q[1]>0){x.globalAlpha=Math.min(1,q[1]);x.fillStyle=q[0];x.fillRect(0,0,w,448);x.globalAlpha=1}}
   if(SC&&SC.flashes&&!calm){const ct=s.ct||0;for(const[f0,col,fa,fd]of SC.flashes){const q=(ct-f0)/fd;if(q>=0&&q<1){x.globalAlpha=(1-q)*fa;x.fillStyle=col;x.fillRect(0,0,w,448);x.globalAlpha=1}}}}
  {let a0=0;for(let i=0;i<Math.max(0,shot);i++)a0+=len(CUT()[i]);const lt=t-a0;
   if(c.flash&&!calm){const q=clamp(1-lt/(c.flashT||.35));if(q>0){x.globalAlpha=q*(c.flashA||.85);x.fillStyle=c.flash;x.fillRect(0,0,w,448);x.globalAlpha=1}}
   if(c.slam){const q=clamp(lt/.18),o=1-sstep(len(c)-.35,len(c),lt),sz=Math.round(40*(calm?1:1.7-.7*ez(q)));x.globalAlpha=Math.min(q,o);
    text(c.slam.name,w/2,176,{f:'Nostra',size:sz,al:'center',fill:chrome(176,28),lw:8,track:2});text(c.slam.rank,w/2,204,{size:17,al:'center',fill:c.foe===2?YEL:foeSpeaks(c)?RED:BLUE,lw:4});x.globalAlpha=1}
   /* the victory screen's congratulations, again over a cutscene's shot, for a character the win has just unlocked */
   if(c.unlock&&justGot.includes('c:'+c.unlock)){const q=sstep(.8,1.6,lt)*(1-sstep(len(c)-.6,len(c),lt)),msg='CONGRATULATIONS, YOU HAVE NOW UNLOCKED '+unlockName('c:'+c.unlock)+'!';let zz=20;for(;zz>9;zz--){x.font=zz+'px Nostra';if(x.measureText(msg).width+msg.length*.6<w-40)break}
    x.globalAlpha=q;text(msg,w/2,188,{f:'Nostra',size:zz,al:'center',fill:'#ffd970',line:'#5a3a00',lw:5,track:.6});text('Play as '+unlockName('c:'+c.unlock).split(' ').map(v=>v[0]+v.slice(1).toLowerCase()).join(' ')+' in Free mode.',w/2,214,{size:16,al:'center',fill:'#fff3c8',lw:4});x.globalAlpha=1}}
  if(c.say){const f=z+'px Heros',L=wrap(c.say,f,w-150),ny=448-lb+17;text(speaker(c),w/2,ny,{f:'Nostra',size:z*.75,al:'center',fill:c.foe===2?YEL:foeSpeaks(c)?RED:BLUE,lw:4,track:.6});L.forEach((l,i)=>text(l,w/2,(L.length>1?ny+z*1.2:ny+z*1.8)+i*z*1.12,{size:z,al:'center',fill:'#fff',lw:3}))}
  if(c.card){let a=0;for(let i=0;i<shot;i++)a+=len(CUT()[i]);const q=sstep(1.0,1.7,t-a)*(1-sstep(6.6,7.2,t-a)),X=w-36;x.globalAlpha=q;const g=x.createLinearGradient(X-300,0,X,0);const hue=foeSpeaks(c)?'255,110,96':'90,180,255',nc=c.card.name?c.card:{name:'CROXIAN MASCAR',rank:'General of Terra Imperia'};g.addColorStop(0,`rgba(${hue},0)`);g.addColorStop(1,`rgba(${hue},.9)`);x.fillStyle=g;x.fillRect(X-300,322,300,2);text(nc.name,X+(1-q)*24,312,{f:'Nostra',size:24,al:'right',fill:chrome(312,17),lw:6,track:1});text(nc.rank,X+(1-q)*24,345,{size:17,al:'right',fill:ICE,lw:4});x.globalAlpha=1}
  x.globalAlpha=.8;if(touch)button(skipR(),'SKIP');else text('Enter: skip',w-18,28,{size:13,al:'right',fill:'#9fb6cc',lw:3});x.globalAlpha=1}
 function head(){const w=W();plate(22,18,B.yellow?366:316,62);text(B.name,38,43,{f:'Nostra',size:15,fill:chrome(43,11),lw:4,track:.4});x.font='15px Heros';/* a three-way battle names the armies short: Terra Imperia vs Grek vs Catharsis */
  const NM=B.yellow?[B.key[0],B.key[1],B.key[2]]:[B.blue,B.red];let hx=38;NM.forEach((n,i)=>{if(i){text('vs',hx+10,67,{f:'HerosIt',size:14,fill:'#cfd9e4',lw:3});hx+=32}x.font='15px Heros';const wd=x.measureText(n).width;text(n,hx,67,{size:15,fill:[BLUE,RED,YEL][i],lw:3});hx+=wd});
  text((freeMode?'FREE MODE':'CAMPAIGN')+'  \u00b7  '+DIFFS[diffIndex()].n,w-22,34,{f:'Nostra',size:13,al:'right',fill:'#bfe6ff',lw:4,track:.8});text(B.clockName,w-22,54,{size:14,al:'right',fill:'#9fb6cc',lw:3});text(B.clock,w-22,79,{f:'Nostra',size:21,al:'right',fill:chrome(79,15),lw:5});
  /* the stage's enemy strength, one to five stars by how far into its campaign it is */
  {const sg=stageOf(freeMode?B.musicKey:fightKey);if(sg){const n=1+Math.round(sg.k*4);for(let i=0;i<5;i++)star(w-29-(4-i)*15,99,6.2,i<n?(n>=5?'#ff8a6a':'#ffd94a'):'rgba(70,92,124,.75)');text('ENEMY STRENGTH',w-22-5*15-8,104,{f:'Nostra',size:11,al:'right',fill:'#9fb6cc',lw:3,track:.6})}}}
 function briefHud(){const w=W();
  if(panel==='units'){unitsHud();return}
  head();
  BTN.forEach((b,i)=>{const[X,Y,bw,bh]=btnRect(i),on=i===item,go=i===4;plate(X,Y,bw,bh,on?{edge:go?'#ffb0a0':'#e8f6ff',top:go?'rgba(226,50,52,.95)':'rgba(44,120,236,.95)',bot:go?'rgba(110,10,20,.95)':'rgba(12,50,140,.95)'}:go?{edge:'#b4433f',top:'rgba(84,18,24,.9)',bot:'rgba(34,6,12,.92)'}:{});text(b,X+16,Y+bh/2+(go?6:5),{f:'Nostra',size:go?(touch?19:17):touch?17:14,fill:on?'#fff':go?'#ffb9ae':'#b4c8dc',lw:4,track:.5})});
  /* key to the map */
  const K=[['#4be58c','You'],['#3f86ff',B.key[0]],['#f0403a',B.key[1]],...(B.key[2]?[['#ffd23a',B.key[2]]]:[])];const ky=K.length>3?19:0;K.forEach(([c,n],i)=>{tee(34,(touch?374:366)-ky+i*19,.9,c);text(n,50,(touch?378:370)-ky+i*19,{size:touch?16:14,fill:'#b9cadb',lw:3})});
  if(!panel){if(touch)text('Drag to turn the map',w/2+60,438,{size:14,al:'center',fill:'#9fb6cc',lw:3});return}
  const[X,Y,bw,bh]=panelR(),P=U.big()?18:15,Q=P>15?22:19;plate(X,Y,bw,bh,{top:'rgba(14,26,48,.95)',bot:'rgba(5,9,20,.95)'});const H={gear:'EQUIPMENT',cond:'CONDITIONS',intro:'INTRODUCTION',todo:'START'}[panel];text(H,X+18,Y+34,{f:'Nostra',size:19,fill:chrome(Y+34,14),lw:5,track:.8});rule(X+18,Y+44,bw-60);let y=Y+72;
  if(panel==='intro'){const[z,q]=touch?fit(B.intro,bw-36,Y+bh+6-y,[21,20,19,18,17,16,15]):[15,19];for(const p of B.intro)y=para(p,X+18,y,bw-36,q,{size:z,fill:'#eef5fb',lw:3})+8}
  if(panel==='cond'){text('VICTORY',X+18,y,{f:'Nostra',size:14,fill:BLUE,lw:4,track:.6});y+=24;for(const q of B.victory){tee(X+26,y-5,.8,'#3f86ff');y=para(q,X+42,y,bw-60,20,{size:P+2,fill:'#fff',lw:3})+6}y+=16;text('DEFEAT',X+18,y,{f:'Nostra',size:14,fill:RED,lw:4,track:.6});y+=24;for(const q of B.defeat){tee(X+26,y-5,.8,'#f0403a');y=para(q,X+42,y,bw-60,P>15?22:20,{size:P+2,fill:'#fff',lw:3})+6}}
  if(panel==='gear'){const g=B.gear;text('Weapon',X+18,y,{size:P,fill:'#8fb2d0',lw:3});text(g.weapon,X+100,y,{f:'HerosIt',size:P+3,fill:'#fff',lw:3});y=para(g.about,X+100,y+Q+2,bw-120,Q,{size:P,fill:ICE,lw:3})+12;for(const[n,v]of g.stats){text(n,X+18,y,{size:P,fill:'#8fb2d0',lw:3});x.fillStyle='rgba(0,0,0,.6)';x.fillRect(X+100,y-10,200,10);const q=x.createLinearGradient(X+100,0,X+300,0);q.addColorStop(0,'#2a6ccc');q.addColorStop(1,'#9adcff');x.fillStyle=q;x.fillRect(X+100,y-10,200*v,10);y+=P>15?26:23}y+=8;text('Items',X+18,y,{size:P,fill:'#8fb2d0',lw:3});text('None yet. Items are found in battle.',X+100,y,{size:P,fill:ICE,lw:3})}
  if(panel==='todo'){y=para('This battlefield is not built yet.',X+18,y,bw-36,24,{size:20,fill:'#fff',lw:4})+8;para('The briefing, both armies and the orders are ready. The Ross Sea can be fought now; this battle comes next.',X+18,y,bw-36,Q+1,{size:P+1,fill:ICE,lw:3});const n=nextB();button(nextR(),n?'NEXT MISSION':'CAMPAIGN SELECT');if(n)text('Mission '+(mis+2)+': '+n.title,X+18,Y+bh-66,{size:P,fill:'#bfe6ff',lw:3})}
  if(!touch)text('Back',X+18,Y+bh-16,{f:'HerosIt',size:17,fill:'#cfe6f8',lw:3})}
 /* a unit's officers as the battle's own UNIT INFO lists them: first the units serving under it (Orion under Hak, a Free mode guest),
    then its named officers, less anyone already on the field as a unit (each name counted once, by the first commander to list it) */
 const offsOf=u=>{if(!u)return[];const on=new Set(B.units.filter(v=>!v.late).map(v=>v.name)),own=[];
  for(const v of B.units){if(v.late)continue;for(const n of v.officers||[]){if(on.has(n))continue;on.add(n);if(v===u)own.push(n)}}
  return[...B.units.filter(v=>v!==u&&!v.late&&v.sub===u.name&&v.side===u.side).map(v=>v.name),...own]};
 /* one standing in for a late commander (proxyOf) is a leader until he comes: his card lists his own officers */
 const servesUnder=u=>!!u.sub&&B.units.some(v=>v.name===u.sub)&&!proxyOf(u);
 const cardPad=u=>{const n=offsOf(u).length;return n<3?0:n>4?28:16};  /* officers in two columns need a wider unit card, three rows wider still */
 /* a third army's list goes under the enemy's, on the right */
 const listBox=side=>{const w=touch?190:158,y=touch?62:84;return side==='b'?[22,y,w]:side==='y'?[W()-22-w,y+40+listH('r'),w]:[W()-22-w,y,w]},sidesIn=()=>SIDES.filter(z=>B.units.some(u=>u.side===z));
 function unitsHud(){const w=W(),u=B.units[unit];plate(22,touch?12:18,158,40);text('UNIT INFO',38,touch?38:44,{f:'Nostra',size:17,fill:chrome(touch?38:44,12),lw:5,track:.8});
  for(const side of sidesIn()){const[X,Y,bw]=listBox(side),m=mates(side);const H=uH();plate(X,Y,bw,30+listH(side),{edge:sc(side,'#4f8fd8','#c05048','#c0a040')});text(B.lists[side==='b'?0:side==='y'?2:1],X+14,Y+21,{f:'HerosIt',size:15,fill:sc(side,BLUE,RED,YEL),lw:3});let y=Y+30;m.forEach(i=>{const on=i===unit,hh=rowH(i),fill=on?'#fff':sc(side,'#a9cdf6','#f6b4aa','#f6e2a0');if(on){const g=x.createLinearGradient(X,0,X+bw,0);const c=sc(side,'44,120,236','214,44,50','214,170,40');g.addColorStop(0,`rgba(${c},.95)`);g.addColorStop(1,`rgba(${c},.15)`);x.fillStyle=g;x.fillRect(X+3,y,bw-6,hh-2)}
   /* a row stood in by an officer for his late commander: the commander's name, and the officer's below it */
   const L0=proxyOf(B.units[i]),hd=L0||B.units[i];if(hd.lead||hd.star){star(X+14,y+H/2,5,'#ffd970')}text(hd.name,X+(hd.lead||hd.star?24:14),y+H/2+5,{size:touch?18:16,fill,lw:3});if(L0)text(B.units[i].name,X+34,y+H+H/2+4,{size:touch?17:15,fill,lw:3});y+=hh})}
  if(s.pin){const p=s.pin(unit);if(p[1]>70&&p[1]<300)text(u.name,p[0],p[1]-8,{f:'HerosIt',size:15,al:'center',fill:'#fff',lw:4})}
  const cx=Math.round(w/2),d=cardPad(u),X=cx-192-d,Y=322,bw=384+2*d,bh=96;x.save();x.beginPath();x.rect(0,0,w,448);const[rx,ry,rw,rh]=s.portrait.rect;x.rect(rx+rw,ry,-rw,rh);x.clip('evenodd');const zm=()=>{x.translate(cx,418);x.scale(uK(),uK());x.translate(-cx,-418)};zm();plate(X,Y,bw,bh,{edge:sc(u.side,'#4f8fd8','#c05048','#c0a040')});x.restore();x.lineWidth=2;x.strokeStyle=sc(u.side,'#8fc6ff','#ff9a8c','#ffe08c');x.strokeRect(rx,ry,rw,rh);x.save();zm();
  text(u.name.toUpperCase(),cx-96-d,Y+25,{f:'Nostra',size:15,fill:chrome(Y+25,11),lw:4,track:.4});{const room=(offsOf(u).length>2||servesUnder(u)?40:76)+96-8;let rz=14;for(;rz>10;rz--){x.font=rz+'px Heros';if(x.measureText(u.rank).width<=room)break}text(u.rank,cx-96-d,Y+43,{size:rz,fill:sc(u.side,BLUE,RED,YEL),lw:3})}text('Morale',cx-96-d,Y+65,{size:14,fill:'#9fb6cc',lw:3});for(let i=0;i<MORALE;i++)star(cx-40-d+i*12,Y+60,5.6,i<u.morale?'#ffd970':'rgba(255,255,255,.16)');
  text('Troops',cx-96-d,Y+85,{size:14,fill:'#9fb6cc',lw:3});x.fillStyle='rgba(0,0,0,.65)';x.fillRect(cx-46-d,Y+75,84,11);const g=x.createLinearGradient(0,Y+75,0,Y+86);g.addColorStop(0,'#9df07a');g.addColorStop(1,'#2f9a48');x.fillStyle=g;x.fillRect(cx-45-d,Y+76,82*Math.min(1,u.troops),9);if(u.troops>1){const o=x.createLinearGradient(0,Y+76,0,Y+85);o.addColorStop(0,'#ffe9a0');o.addColorStop(1,'#d9962c');x.fillStyle=o;x.fillRect(cx-45-d,Y+76,82*Math.min(1,u.troops-1),9)}
  const offs=servesUnder(u)?[u.sub]:offsOf(u),grid=offs.length>2,tall=offs.length>4,four=offs.length>6,ox=grid?cx+40:cx+76;text(servesUnder(u)?'Serves under':'Officers',ox,Y+43,{f:'HerosIt',size:14,fill:'#cfe6f8',lw:3});(offs.length?offs:['None']).forEach((o,i)=>text(o,grid?ox+(i%2)*(tall?92:80):ox,(four?Y+57:tall?Y+60:Y+64)+(grid?i>>1:i)*(four?12:tall?15:18),{size:four?12:grid?13:14,fill:offs.length?(sc(u.side,'#a9cdf6','#f6b4aa','#f6e2a0')):'#7d8ea0',lw:3}));x.restore()}
 function hud(a){if(scr==='battle'){BT.hud();return}if(scr==='free'){freeHud(a);return}if(scr==='custom'){cbHud(a);return}if(scr==='select')selectHud(a);else if(scr==='chan')chanHud();else if(scr==='end')endHud();else if(scr==='chap')chapHud(a);else if(scr==='fate')fateHud(a);else if(scr==='card')cardHud();else if(scr==='cut')cutHud();else briefHud()}

 /* ---------- pointer ---------- */
 const inR=(X,Y,r)=>X>=r[0]&&X<=r[0]+r[2]&&Y>=r[1]&&Y<=r[1]+r[3];
 function spot(X,Y){if(scr==='custom'){const i=Math.round((Y-cbY(0)-2)/cbSp());return X>24&&X<400&&i>=0&&i<CV()&&i+cbTop<cbRows().length?['cbrow',i+cbTop]:null}if(scr==='free'){let i=Math.round((Y-fY(0)-2)/(touch?31:25));if(i>=2){if(i-2>=FV())return null;i+=ftop}return X>24&&X<400&&i>=0&&i<fN()?['frow',i]:null}if(scr==='select'){const i=Math.round((Y-8-U.cY(0))/sSp());return X>24&&X<400&&i>=0&&i<sN()?['row',i]:null}
  if(scr==='chap'){const n=cItems().length+!touch;if(X<24||X>400)return null;for(let i=0;i<n;i++)if(Math.abs(Y-cRY(i)+5)<cSp()/2)return['crow',i];return null}
  if(scr==='fate'){for(let i=0;i<2;i++)if(inR(X,Y,fOptR(i)))return['fopt',i];return null}
  if(scr!=='brief')return!touch||scr==='card'||inR(X,Y,skipR())?['skip']:null;
  if(panel==='units'){for(const side of sidesIn()){const[A,T0,bw]=listBox(side),m=mates(side);if(X>A&&X<A+bw){let y=T0+30;for(const i of m){const hh=rowH(i);if(Y>=y&&Y<y+hh)return['unit',i];y+=hh}}}if(s.pin&&Y<310)for(let i=0;i<B.units.length;i++){if((isSub(B.units[i])&&!proxyOf(B.units[i]))||B.units[i].late)continue;const p=s.pin(i);if(Math.hypot(X-p[0],Y-p[1]-22)<(touch?30:20))return['unit',i]}return inR(X,Y,[22,18,158,40])?['close']:null}
  if(!touch&&!panel&&X>W()-130&&Y>418)return['leave'];for(let i=0;i<5;i++)if(inR(X,Y,btnRect(i)))return['btn',i];if(panel==='todo'&&inR(X,Y,nextR()))return['next'];if(panel)return!touch&&inR(X,Y,[232,360,120,40])?['close']:null;return X>232?['map']:null}
 function move(X,Y,e){if(scr==='battle')return e.pointerType==='touch'?'':BT.mouseMove(X,Y);if(scr==='custom'){if(e.pointerType==='touch')return'';const h=spot(X,Y);if(h&&h[1]!==cbR)cbHop(h[1]);return h?'pointer':''}if(scr==='free'){if(fdrag){const d=Y-fdrag.y;if(Math.abs(d)>12)fdrag.moved=1;if(fdrag.moved){const t=clamp(fdrag.top-Math.round(d/31),0,Math.max(0,fN()-2-FV()));if(t!==ftop){ftop=t;fx('move')}}return''}if(e.pointerType==='touch')return'';const h=spot(X,Y);if(h&&h[1]!==fr)fHop(h[1]);return h?'pointer':'default'}if(drag){rotT=drag.r+(X-drag.x)*.012;rot=rotT;return'grabbing'}if(e.pointerType==='touch')return'';const h=spot(X,Y);if(!h||h[0]==='skip')return'default';if(h[0]==='row')hop(h[1]);if(h[0]==='crow')cHop(h[1]);if(h[0]==='fopt'&&h[1]!==fsel){fsel=h[1];fsure=-1;fx('move')}if(h[0]==='btn'&&!panel&&h[1]!==item){item=h[1];fx('move')}return h[0]==='map'?'grab':'pointer'}
 function down(X,Y,tap){if(scr==='battle'){if(!tap)BT.mouseDown(X,Y);return}if(now<lock)return;if(scr==='custom'){const h=spot(X,Y);if(h)cbTap(X,h[1]);return}if(scr==='free'){const h=spot(X,Y);if(!h)return;if(tap&&h[1]>=2){fdrag={y:Y,top:ftop,X,h,moved:0};return}freeTap(X,h);return}const h=spot(X,Y);if(!h)return;if(h[0]==='row'){hop(h[1]);act('ok')}else if(h[0]==='crow'){if(touch&&h[1]!==cc)cHop(h[1]);else{cc=h[1];act('ok')}}else if(h[0]==='fopt'){if(h[1]!==fsel){fsel=h[1];fsure=-1;fx('move')}act('ok')}else if(h[0]==='skip')act('ok');else if(h[0]==='btn'){const was=panel;panel='';s.focus=-1;item=h[1];press();if(was&&0)panel=was}else if(h[0]==='unit')pick(h[1]);else if(h[0]==='close')closePanel();else if(h[0]==='next')act('ok');else if(h[0]==='leave'){fx('back');backOut()}else if(h[0]==='map')drag={x:X,r:rotT}}
 /* a tap on the Free mode list: on a phone the first tap picks a row, the second takes it */
 function freeTap(X,h){if(h[1]===fr||!touch){fr=h[1];if(h[1]<2){fTurn(X>200?1:-1)}else if(X>290&&fPick()&&!fPick().locked&&dressList(fPick().model).length>1)fDress(1);else fGo()}else fHop(h[1])}
 let fdrag=null;
 return{open(){scr='select';row=0;t0=now;fade=1;want=1;then=null;lock=0;enter();tell('Campaign. '+CAMPAIGNS[0].name)},act,frame,hud,move,down,up(){drag=null;const f=fdrag;fdrag=null;if(f&&!f.moved&&scr==='free'&&now>=lock)freeTap(f.X,f.h)},
  close(){BT.stop();Sound.fight(0);Sound.cut(null);st.stage=null;st.veil=false;stopVoice();Sound.wind(0);Sound.war(0);war=0;Sound.duck(1);duck=1},
  get fade(){return fade},get canBack(){return scr==='select'||scr==='chap'||scr==='fate'||scr==='brief'||scr==='free'||scr==='custom'},get staged(){return!!st.stage},get screen(){return scr+(panel?':'+panel:'')},
  hints(){return scr==='free'||scr==='custom'||scr==='chap'||scr==='fate'?['Arrows: choose','Esc: back']:scr==='select'?['Arrows: choose','Esc: back']:scr==='brief'?(panel==='units'?['Arrows: choose','Esc: back']:panel?['','Esc: back']:['Q and E: rotate map','Esc: back']):null},
  get footer(){return scr==='select'||scr==='chap'||scr==='fate'||scr==='brief'||scr==='free'||scr==='custom'},
  openFree(){scr='free';fr=2;ftop=0;t0=now;fade=1;want=1;then=null;lock=0;enter()}}}
