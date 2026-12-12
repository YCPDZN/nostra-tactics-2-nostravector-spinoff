'use strict';
/* CAMPAIGN: officer select, then for each battle a title card, a cutscene and the briefing (map, equipment, conditions,
   unit info, introduction). Battle data is kept apart from the screens so later stages only need a new BATTLES entry.
   The Ross Sea follows NOSTRAVECTOR Chapter I, "The betrayal at the pier"; the Federation garrison and its officers'
   names are new to this game, and Terra Imperia's junior officers use that game's own name list.
   In every battle side 'b' is the player's (drawn blue) and 'r' the enemy's; army says whose uniform a unit wears. */
const BATTLES={
 ross:{name:'THE BATTLE OF THE ROSS SEA',when:'ANTARCTICA, WINTER 2125 A.D.',clock:"45'00\"00",clockName:'The ferry sails in',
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
  victory:['The wanderer reaches the ferry.','Defeat General Croxian Mascar.'],
  defeat:['The wanderer falls.','The ferry sails without you.'],
  intro:['James Brown found you collapsing on the Antarctic ice and kept you alive through the blizzard. At the ferry pier he turned on you, and you put him in the sea.',
   'He was meant to hand you to Terra Imperia. Now their general, Croxian Mascar, holds the pier, and the last ferry north is tied up behind him.',
   'Captain Rowan Pike will not hand a survivor over to Terra Imperia. Cross the ice bridges with his garrison, break through to the pier, and get aboard before the ferry sails.'],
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
BATTLES.london={name:'EXODUS FROM NEW LONDON',title:'Exodus from New London',when:'NEW LONDON, WINTER 2125 A.D.',set:'london',clock:"30'00\"00",clockName:'The city locks down in',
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
  {by:'thomas',foe:1,d:5.4,say:'That was quite a speech, Mrs Brown. The House will be talking about it for years.',cam:[[.7,1.75,8.2],[.55,1.72,7.4],[0,1.62,-5],[0,1.64,-5],24]},
  {by:'nico',foe:0,d:4.8,say:'Good. Let them talk about what you have been doing in their name.',cam:[[1.0,1.55,1.6],[1.15,1.57,2.4],[1.9,1.5,5.5],[1.9,1.52,5.5],26]},
  {by:'thomas',foe:1,d:7.6,say:'Orion. You taught me to protect our own people. I never thought you would forget.',cam:[[-.35,1.72,-1.6],[-.25,1.72,-2.3],[0,1.68,-5],[0,1.70,-5],26],card:{name:'THOMAS HAWTHORNE',rank:'Grand Imperarch of Terra Imperia'}},
  {by:'orion',foe:0,d:5.6,say:'I did not forget, Tom. I just never needed to ask where they were born.',cam:[[-1.0,1.75,1.4],[-1.25,1.77,2.2],[-1.9,1.72,5.5],[-1.9,1.74,5.5],26]},
  {by:'orion',foe:0,d:3.6,say:'Croxian. What have they done to you?',cam:[[-2.7,1.95,7.6],[-2.5,1.9,6.9],[-2.3,1.6,-6],[-2.3,1.66,-6],22]},
  {d:3.0,cam:[[-1.5,1.7,-3.2],[-1.7,1.7,-3.6],[-2.3,1.72,-6],[-2.3,1.72,-6],24]},
  {by:'thomas',foe:1,d:4.6,say:'Nobody leaves New London tonight. Close the square.',cam:[[0,3.2,11.5],[0,3.8,13.5],[0,1.2,-3],[0,1.4,-4],42],men:1,hold:1.3}]};
const SPEAKERS={croxian:'CROXIAN MASCAR',thomas:'THOMAS HAWTHORNE',orion:'ORION MASCAR',nico:'NICO BROWN',malia:'MALIA DE TORO'};
const CAMPAIGNS=[
 {who:'croxian',name:'CROXIAN MASCAR',rank:'General of Terra Imperia',brief:'Hawthorne sent his best soldier to the ice after one wanderer.',battles:['ross']},
 {who:'wanderer',name:'THE WANDERER',rank:'Exploration Division',brief:'Pulled off the ice by a man who sold them out. The last ferry north is leaving.',battles:['rossW','london']},
 {who:'orion',name:'ORION MASCAR',rank:'Locked',lock:'Finish Croxian’s campaign to unlock.'},
 {who:'thomas',name:'THOMAS HAWTHORNE',rank:'Locked',lock:'Finish every other campaign to unlock.'}];

function makeCampaign(U){ // U: what the menu lends us
 const{x,S,st,text,chrome,para,wrap,fit,button,bar,rule,plateName,beam,calm,touch,tell,exit}=U,W=()=>U.W();
 /* the fighting: START hands the battle to battle.js, which hands back 'next', 'retry' or 'brief' */
 const BT=makeBattle({...U,done:r=>{if(then||scr!=='battle')return;Sound.fight(0);if(freeMode){goto(r==='retry'?'battle':r==='brief'?'brief':'free',.6);return}if(r==='next'){const n=nextB();if(n){fx('start');begin(mis+1)}else goto('select',.6)}else goto(r==='retry'?'battle':'brief',.6)},hasNext:()=>!freeMode&&!!nextB(),free:()=>freeMode,save:saveGame,peek:readSave,load:loadGame});
 /* ---------- saving: one slot, written only when the player chooses SAVE in the pause menu ---------- */
 const SAVE='nostra-tactics-2-save';let pending=null,saveCache;
 function readSave(){if(saveCache!==undefined)return saveCache;try{const v=JSON.parse(localStorage.getItem(SAVE)||'null');saveCache=v&&v.v===1&&BATTLES[v.base]&&v.state?v:null}catch(e){saveCache=null}return saveCache}
 function saveGame(state){const T=Math.max(0,state.clock),me=B.units.find(u=>u.you)||{},d=new Date(),
   label=`${B.name.replace(/^THE BATTLE OF /,'').replace(/^EXODUS FROM /,'EXODUS: ')}${freeMode?' (Free)':''}. ${me.name||''}${me.sub?' under '+me.sub:me.lead&&me.guest?' in command':''}, ${Math.floor(T/60)}'${String(Math.floor(T%60)).padStart(2,'0')}" left, ${state.ko} K.O. Saved ${d.toLocaleDateString(undefined,{day:'numeric',month:'short'})} ${d.toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'})}.`;
  const base=freeMode?(fa?'rossW':'ross'):fightKey,rec={v:1,base,key:fightKey,free:freeMode,row,mis,fa,fb,who:me.model||'croxian',label,
   units:freeMode?B.units:null,gear:freeMode?B.gear:null,defeat:freeMode?B.defeat:null,state};
  try{localStorage.setItem(SAVE,JSON.stringify(rec,(k,v)=>typeof v==='number'&&!Number.isInteger(v)?Math.round(v*1e4)/1e4:v));saveCache=rec;return true}catch(e){return false}}
 /* load: rebuild the battle the save came from, then put everyone back where they stood */
 function loadGame(sv){sv=sv||readSave();if(!sv)return;lock=now+9;freeMode=!!sv.free;row=sv.row|0;mis=sv.mis|0;fa=sv.fa|0;fb=sv.fb|0;fightKey=sv.key;
  B=freeMode?{...BATTLES[sv.base],units:sv.units,gear:sv.gear,defeat:sv.defeat||BATTLES[sv.base].defeat,free:1}:BATTLES[sv.key];pending=sv.state;Sound.ready();fx('start');
  const ms=[...new Set([...(B.cast||[]),...battleModels(B.units)])];
  Promise.all(ms.map(m=>S.load(m).catch(()=>{}))).then(()=>{ms.forEach(m=>{try{S.rig(m)}catch(e){}});S.stage.prepare(B.set||'ross');goto('battle',.6)},()=>goto('battle',.6))}
 const ROWS=()=>{const v=readSave();return v?[...CAMPAIGNS,{who:v.who,name:'CONTINUE',rank:'Saved battle',brief:v.label,load:1}]:CAMPAIGNS};
 const MORALE=8;  /* morale is out of 8 stars; troops past 1 fill the bar again in gold */
 const fx=n=>Sound.fx(n),BTN=['EQUIPMENT','CONDITIONS','UNIT INFO','INTRODUCTION','START'],BLUE='#6db4ff',RED='#ff8070',ICE='#d5e4f0';
 let scr='select',row=0,mis=0,item=0,panel='',unit=0,t0=0,now=0,shot=-1,fade=1,want=1,duck=1,war=0,dim=0,lock=0,ready=false,then=null,B=null,rot=.35,rotT=.35,drag=null;
 const s={view:'pier',cam:{e:[8,3,12],l:[0,1,-5],f:32},units:[],focus:-1,rot:0,men:0,wind:1.2};
 const mix3=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k)),ez=k=>k*k*(3-2*k);
 function goto(n,f=.45){want=0;thenTo=n;lock=now+9;then=()=>{scr=n;t0=now;want=1;lock=now+.35;enter()};thenAt=now+f}
 let thenAt=0,thenTo='';
 function enter(){stopVoice();panel='';if(scr!=='battle')BT.stop();
  if(scr==='free'){st.stage=null;dim=.28;s.focus=-1;Sound.wind(0);fShow();tell('Free mode. '+FREE[fb].name+'. '+(fa?'Federation':'Terra Imperia'));return}
  if(scr==='battle'){st.stage=BT.start(B,fightKey);if(pending&&st.stage){BT.restore(pending);tell('Saved game loaded. '+B.name+'. Choose Resume to carry on.')}pending=null;dim=0;Sound.wind(.35);Sound.fight(1);return}
  if(scr==='select'){st.stage=null;dim=.28;s.focus=-1;Sound.wind(0);if(row>=ROWS().length)row=0;const c=ROWS()[row];st.veil=!!(c&&c.lock);if(c)beam(c.who)}
  if(scr==='card'){st.stage=s;s.view='pier';s.set=B.set||'ross';dim=.30;s.men=0;s.glint=0;Sound.wind(.8);fx('ok');tell(B.name+'. '+B.when)}
  if(scr==='cut'){st.stage=s;s.view='pier';s.set=B.set||'ross';dim=0;shot=-1;Sound.wind(1)}
  if(scr==='brief'){st.stage=s;s.view='map';s.set=B.set||'ross';dim=0;s.units=B.units;s.beacons=B.beacons;s.focus=-1;rot=rotT=.35;Sound.wind(0);tell('Briefing. '+B.name+'. '+BTN[item])}}
 const stopVoice=()=>Sound.shut();
 const say=n=>Sound.say('assets/voice/croxian_pier_'+n+'.mp3');
 /* ---------- FREE MODE: any battle that is ready, either army, any named character; generic officers are not playable ---------- */
 const FREE=[{key:'ross',name:'THE BATTLE OF THE ROSS SEA'},{key:'london',name:'EXODUS FROM NEW LONDON',lock:'This battlefield is not built yet.'}];
 /* every Codex character who is not already on the field comes as a guest, and serves under the stage's commander */
 const NAMEFIX={malia:'Malia de Toro',josiah:'Josiah Williams I'},RANKFIX={thomas:'Grand Imperarch'},tc=n=>n.toLowerCase().replace(/(^|[\s-])\w/g,c=>c.toUpperCase());
 const GUESTS=CODEX.filter(c=>!BATTLES.ross.units.some(u=>u.model===c.who)).map(c=>({name:NAMEFIX[c.who]||tc(c.name),rank:RANKFIX[c.who]||c.rank,model:c.who,morale:c.who==='thomas'||c.who==='orion'||c.who==='vishara'?7:6,troops:.8,officers:[],guest:1}));
 const GEAR={croxian:BATTLES.ross.gear,wanderer:BATTLES.rossW.gear,
  trooper:{weapon:'Service baton and sidearm',about:'Fists and a baton up close; a full magazine when it counts.',stats:[['Attack',.62],['Reach',.42],['Speed',.7],['Defence',.58]]},
  hak:{weapon:'The blade of the Chompjaks',about:'Measured strokes, a thrust that throws a wave of light, and the stars of Shakhak.',stats:[['Attack',.74],['Reach',.6],['Speed',.62],['Defence',.72]]},
  vishara:{weapon:'Staff of Eris',about:'Bolts of frost that slow, rings of ice, and the winter of Eris.',stats:[['Attack',.7],['Reach',.8],['Speed',.55],['Defence',.5]]},
  orion:{weapon:'Energy sword',about:'His thermal sabre, a blade of light: quick one-handed cuts, a thrust that throws a wave of light, and a wheel of blades in every direction.',stats:[['Attack',.76],['Reach',.62],['Speed',.6],['Defence',.74]]},
  malia:{weapon:'Fencing sabre and field guns',about:'Lunging thrusts and a sweeping cut, then artillery that lands where she points, exactly on schedule.',stats:[['Attack',.7],['Reach',.64],['Speed',.72],['Defence',.62]]},
  james:{weapon:'Crimson sickle and reactor heart',about:'A hooked blade that drags enemies in, and a reactor where his heart was that pulls the whole field to him.',stats:[['Attack',.74],['Reach',.7],['Speed',.52],['Defence',.68]]},
  thomas:{weapon:'Imperarch\u2019s heavy sidearm',about:'One hand behind his back. Piercing shots, and when he points, every soldier near him fires.',stats:[['Attack',.72],['Reach',.5],['Speed',.58],['Defence',.72]]},
  nico:{weapon:'Twin pistols',about:'Two guns, never still. Every shot is a gamble: some hit harder, and a lucky few hit in gold.',stats:[['Attack',.62],['Reach',.56],['Speed',.86],['Defence',.46]]},
  darius:{weapon:'Hard-light shield and baton',about:'A shield that throws enemies back and mends everyone behind it, and a baton for whoever gets close.',stats:[['Attack',.58],['Reach',.48],['Speed',.56],['Defence',.88]]},
  josiah:{weapon:'Service rifle and grenades',about:'The rifle butt up close, aimed bursts at range, and a grenade to finish. When he gives the final order, every rifle near him fires.',stats:[['Attack',.7],['Reach',.68],['Speed',.5],['Defence',.62]]}};
 let fb=0,fa=0,fr=2,freeMode=false,fightKey='';
 const fArmy=()=>fa?'fed':'ti',fList=()=>[...BATTLES.ross.units.filter(u=>u.army===fArmy()&&u.model!=='trooper'),...GUESTS],fN=()=>2+fList().length+(touch?0:1),fY=i=>(touch?96:100)+i*(touch?31:25);
 let ftop=0;const FV=()=>touch?8:10,fVis=i=>i<2||(i-2>=ftop&&i-2<ftop+FV()),fRowY=i=>i<2?fY(i):fY(i-ftop);
 const fScroll=()=>{if(fr>=2){const k=fr-2;if(k<ftop)ftop=k;if(k>=ftop+FV())ftop=k-FV()+1}ftop=clamp(ftop,0,Math.max(0,fN()-2-FV()))};
 /* a guest who outranks the stage's commander takes the army instead: the Grand Imperarch commands Terra Imperia */
 const TAKES={thomas:'ti'},fTakes=o=>!!(o&&o.guest&&TAKES[o.model]===fArmy());
 const fRole=o=>fTakes(o)?'Takes command of '+(fa?'the Federation':'Terra Imperia')+', with '+fLead().name+' as his officer':'Joins as a sub-officer under '+fLead().name;
 const fLead=()=>(fa?BATTLES.rossW:BATTLES.ross).units.find(u=>u.side==='b'&&u.lead);
 const fPick=()=>fList()[fr-2];
 function fShow(){const o=fPick();if(o)beam(o.model);st.veil=false}
 function fHop(i){i=(i+fN())%fN();if(i===fr)return;fr=i;fScroll();fx('move');fShow();const o=fPick();tell(fr===0?'Battle: '+FREE[fb].name:fr===1?'Army: '+(fa?'Federation':'Terra Imperia'):o?o.name+', '+o.rank+(o.guest?'. '+fRole(o)+'.':''):'Back')}
 function fTurn(d){if(fr===0){fb=(fb+d+FREE.length)%FREE.length;fx('move');tell(FREE[fb].name+(FREE[fb].lock?'. '+FREE[fb].lock:''))}else if(fr===1){fa^=1;fx('move');tell(fa?'Federation':'Terra Imperia');fShow()}}
 function fGo(){if(then||now<lock)return;const f=FREE[fb],o=fPick();if(fr<2){fTurn(1);return}if(!o){leave();return}if(f.lock){fx('back');tell(f.lock);return}lock=now+9;
  /* the Ross Sea from the chosen army's side, with the chosen officer as you */
  const base=fa?BATTLES.rossW:BATTLES.ross,units=base.units.map(u=>({...u,you:0,officers:[...(u.officers||[])]})),lead=units.find(u=>u.side==='b'&&u.lead);
  let defeat=base.defeat;
  if(fTakes(o)){/* he takes over the commander's whole force: the old commander becomes the first of his officers, and is not on the field twice */
   units.splice(units.indexOf(lead),1,{...o,side:'b',army:fArmy(),you:1,lead:1,troops:Math.max(lead.troops,o.troops),officers:[lead.name,...lead.officers],pos:[...lead.pos]});
   defeat=base.defeat.map(d=>d.replace(lead.name,o.name))}
  else if(o.guest){lead.officers.push(o.name);units.splice(1,0,{...o,side:'b',army:fArmy(),you:1,sub:lead.name,officers:[],pos:[lead.pos[0]+.05,lead.pos[1]+(fa?-.06:.06)]})}else units.find(u=>u.name===o.name).you=1;
  B={...base,units,defeat,gear:GEAR[o.model]||GEAR.trooper,free:1};freeMode=true;fightKey='free';item=0;fx('start');Sound.ready();
  const ms=battleModels(units);Promise.all(ms.map(m=>S.load(m).catch(()=>{}))).then(()=>{S.stage.prepare('ross');ms.forEach(S.rig);goto('brief',.6)},()=>goto('brief',.6))}
 function freeHud(a){x.globalAlpha=a;const L=34+(1-a)*-40,o=fPick(),f=FREE[fb];text('FREE MODE',L,64,{f:'Nostra',size:30,fill:chrome(64,22),lw:6,track:2});rule(L,76,330);const z=touch?17:15;
  const row=(i,lab,val,col)=>{if(!fVis(i))return;const y=fRowY(i)+6,on=i===fr;if(on)bar(L,y-6,352,touch?15:12);if(lab)text(lab,L+4,y,{f:'Nostra',size:z-2,fill:on?'#bfe6ff':'#7f98b2',track:.5});text(val,L+(lab?96:4),y,{f:'Nostra',size:z,fill:col||(on?'#fff':'#b4c4d4'),track:.3})};
  const arrows=i=>{if(i!==fr)return;const y=fY(i)+1;x.fillStyle='#bfe6ff';for(const[X,s]of[[L+86,-1],[L+356,1]]){x.beginPath();x.moveTo(X+s*6,y);x.lineTo(X-s*3,y-6);x.lineTo(X-s*3,y+6);x.fill()}};
  row(0,'BATTLE',f.name.replace('THE BATTLE OF ','').replace('EXODUS FROM ','EXODUS: '),f.lock?'#8a5a56':null);arrows(0);row(1,'ARMY',fa?'FEDERATION':'TERRA IMPERIA',fa?(fr===1?'#ffb0a4':RED):(fr===1?'#cfe8ff':BLUE));arrows(1);
  fList().forEach((u,k)=>{const i=k+2;if(!fVis(i))return;row(i,'',u.name.toUpperCase());text(u.guest?'Codex guest':u.lead?'Commander':u.rank,L+346,fRowY(i)+6,{size:touch?14:12,al:'right',fill:u.guest?GOLDT:i===fr?'#cfe0f0':'#7f98b2',lw:3})});
  if(!touch&&fVis(fN()-1)){const i=fN()-1,y=fRowY(i)+6,on=fr===i;if(on)bar(L,y-6,352,12);text('Back',L+4,y,{f:'HerosIt',size:16,fill:on?'#fff':'#b4c4d4'})}
  {x.fillStyle='#bfe6ff';const ax=L+364,tri=(y,d)=>{x.beginPath();x.moveTo(ax-5,y-d*3);x.lineTo(ax+5,y-d*3);x.lineTo(ax,y+d*4);x.fill()};if(ftop>0)tri(fRowY(2+ftop)+1,-1);if(ftop+FV()<fN()-2)tri(fRowY(1+ftop+FV())+1,1)}
  if(o&&o.guest)text(fRole(o),L+4,fY(2+FV())+(touch?14:16),{size:touch?15:13,fill:GOLDT,lw:3});
  else if(f.lock&&!touch)text(f.lock,L+4,fY(2+FV())+16,{size:14,fill:'#ffb0a4',lw:3});
  if(o){plateName(a,{name:o.name.toUpperCase(),rank:o.rank});const g=GEAR[o.model]||GEAR.trooper;if(!touch)text(g.weapon,W()-22,touch?320:362,{f:'HerosIt',size:14,al:'right',fill:'#9fc4e4',lw:3})}x.globalAlpha=1}
 const GOLDT='#ffd970';
 function begin(m=0){if(!CAMPAIGNS[row]||!CAMPAIGNS[row].battles||!CAMPAIGNS[row].battles[m]){goto('select',.6);return}mis=m;freeMode=false;fightKey=CAMPAIGNS[row].battles[m];B=BATTLES[fightKey];ready=false;Sound.ready();const ms=[...new Set([...(B.cast||['croxian','trooper','wanderer']),...battleModels(B.units)])];Promise.all(ms.map(m=>S.load(m).catch(()=>{}))).then(()=>{ms.forEach(m=>{try{S.rig(m)}catch(e){}});S.stage.prepare(B.set);ready=true},()=>{ready=true});for(const c of B.cut)if(c.v&&!c.got){c.got=new Audio('assets/voice/croxian_pier_'+c.v+'.mp3');c.got.preload='auto'}item=0;goto('card',.6)}
 const mates=side=>B.units.map((u,i)=>i).filter(i=>B.units[i].side===side);
 function pick(i){if(i===unit)return;unit=i;s.focus=i;fx('move');const u=B.units[i];tell(u.name+', '+u.rank+'. Morale '+u.morale+' of '+MORALE+'.')}
 function press(){const b=BTN[item];fx('ok');
  if(b==='UNIT INFO'){unit=Math.max(0,B.units.findIndex(u=>u.you));panel='units';s.focus=unit;tell('Unit info. '+B.units[unit].name)}
  else if(b==='START'&&BT.canFight(B)){fx('start');goto('battle',.7)}
  else{panel={EQUIPMENT:'gear',CONDITIONS:'cond',INTRODUCTION:'intro',START:'todo'}[b];tell(b+'. '+(panel==='intro'?B.intro.join(' '):panel==='cond'?'Victory: '+B.victory.join(' ')+' Defeat: '+B.defeat.join(' '):panel==='todo'?'This battlefield is not built yet.'+(nextB()?' Press Enter to go on to mission '+(mis+2)+', '+nextB().name+'.':''):B.gear.weapon+'. '+B.gear.about))}}
 const nextB=()=>{const k=CAMPAIGNS[row].battles[mis+1];return k&&BATTLES[k]},nextR=()=>{const[X,Y,bw,bh]=panelR();return[X+bw-206,Y+bh-56,188,40]};
 function closePanel(){fx('back');panel='';s.focus=-1}
 function skip(){if(scr==='card'){if(ready&&now-t0>1)goto('cut')}else{fx('ok');goto('brief')}}
 function act(a){if(now<lock)return;if(scr==='battle'){BT.act(a);return}
  if(scr==='free'){if(a==='up')fHop(fr-1);else if(a==='down')fHop(fr+1);else if(a==='left'||a==='right'){if(fr<2)fTurn(a==='left'?-1:1)}else if(a==='ok')fGo();else if(a==='back')leave();return}
  if(scr==='select'){const n=ROWS().length+!touch;if(a==='up'||a==='left')hop((row+n-1)%n);else if(a==='down'||a==='right')hop((row+1)%n);else if(a==='ok'){const c=ROWS()[row];if(!c)leave();else if(c.lock)fx('back');else if(c.load)loadGame();else{fx('start');begin()}}else if(a==='back')leave();return}
  if(scr==='card'||scr==='cut'){if(a==='ok'||a==='back')skip();return}
  if(a==='rotl'||a==='rotr'){rotT+=a==='rotl'?-.5:.5;return}
  if(panel==='units'){const u=B.units[unit],m=mates(u.side),k=m.indexOf(unit);if(a==='up')pick(m[(k+m.length-1)%m.length]);else if(a==='down')pick(m[(k+1)%m.length]);else if(a==='left'||a==='right'){const o=mates(a==='left'?'b':'r');pick(o[Math.min(k,o.length-1)])}else closePanel();return}
  if(panel){if(panel==='todo'&&a==='ok'){fx('start');nextB()?begin(mis+1):goto('select')}else if(a==='ok'||a==='back')closePanel();return}
  if(a==='up'){item=(item+4)%5;fx('move');tell(BTN[item])}else if(a==='down'){item=(item+1)%5;fx('move');tell(BTN[item])}else if(a==='left')rotT-=.5;else if(a==='right')rotT+=.5;else if(a==='ok')press();else if(a==='back'){fx('back');goto(freeMode?'free':'select')}}
 function hop(i){if(i===row)return;row=i;fx('move');const c=ROWS()[i];if(c){st.veil=!!c.lock;beam(c.who);tell(c.name+'. '+(c.lock?'Locked. '+c.lock:c.load?'Saved battle. '+c.brief:c.brief))}else tell('Back')}
 function leave(){st.veil=false;exit()}

 /* one bad frame must never stop the game drawing: report it and carry on */
 function frame(dt,n){try{frame1(dt,n)}catch(e){console.error('campaign frame',e);if(!then)want=1}}
 function frame1(dt,n){now=n;const e=(a,b,r)=>a+(b-a)*(1-Math.exp(-r*dt));
  if(then&&now>thenAt&&fade<.03){const f=then;then=null;try{f()}catch(e){console.error('campaign screen change',e);scr=thenTo;t0=now;lock=now+.35;try{enter()}catch(e2){console.error('campaign enter',e2)}}want=1}
  /* safety net for every campaign: never sit on a black screen waiting for a screen change that is not coming */
  if(!then&&want===0&&fade<.03)want=1
  fade=e(fade,want,want?4:9);const br=scr==='brief',to=then?thenTo:scr;duck=e(duck,to==='select'||to==='free'?1:br&&Sound.noMarch?.6:0,to==='select'||to==='free'?1.6:2.2);Sound.duck(duck);war=e(war,br&&to==='brief'?1:0,br&&to==='brief'?3:4);Sound.war(war);
  st.dim=dim;const t=now-t0;
  if(scr==='card'){const k=Math.min(1,t/7),q=B.cardCam||{e:[[12.5,4.2,16],[9.5,3.2,12.5]],l:[.6,1.5,-6]};s.cam={e:mix3(q.e[0],q.e[1],k),l:q.l,f:34};s.wind=1.6;if(t>5.4&&ready&&!then)goto('cut',.5)}
  if(scr==='cut'){let a=0,i=0;while(i<B.cut.length-1&&t>a+len(B.cut[i])){a+=len(B.cut[i]);i++}const c=B.cut[i],k=ez(clamp((t-a)/len(c)));
   if(i!==shot){shot=i;if(c.v)say(c.v);s.wind=c.wind||1.1;s.clook=c.look||0;if(c.v===5)fx('ok');if(c.say)tell(speaker(c)+': '+c.say)}
   s.cam={e:mix3(c.cam[0],c.cam[1],k),l:mix3(c.cam[2],c.cam[3],k),f:c.cam[4]};s.men=c.men?sstep(.8,2.6,t-a):0;s.glint=c.glint?Math.max(0,Math.sin(clamp((t-a-c.d)/1.1)*Math.PI)):0;
   if(t>a+len(c)-.45&&i===B.cut.length-1&&!then)goto('brief',.5)}
  if(scr==='battle')BT.frame(dt,now);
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
 function selectHud(a){x.globalAlpha=a;const L=34+(1-a)*-40,c=ROWS()[row];text('CAMPAIGN',L,72,{f:'Nostra',size:34,fill:chrome(72,25),lw:6,track:2});rule(L,86,330);
  [...ROWS(),...(touch?[]:[{name:'Back'}])].forEach((q,i)=>{const y=U.cY(i)+8,on=i===row;if(on)bar(L,y,352,touch?19:14);text(q.name,L+4,y+6,q.who?{f:'Nostra',size:touch?19:16,fill:q.lock?(on?'#b9c4d0':'#66727f'):q.load?(on?'#fff':'#9dff9a'):on?'#fff':'#b4c4d4',track:.4}:{f:'HerosIt',size:17,fill:on?'#fff':'#b4c4d4'});if(q.load)text('Saved',L+330,y+5,{size:touch?16:14,al:'right',fill:on?'#c8ffc0':'#5f9a5c',lw:3});if(q.lock)text('Locked',L+330,y+5,{size:touch?16:14,al:'right',fill:on?'#ffb0a4':'#8a5a56',lw:3})});
  if(c){const z=U.big()?20:16,dy=Math.max(300,U.cY(ROWS().length+!touch)+16);para(c.lock||c.brief,L+4,dy,z*20,z*1.25,{size:z,fill:ICE,lw:3});if(!c.lock&&!c.load)text('First battle: the Ross Sea, Antarctica',L+4,dy+z*3.2,{size:z-1,fill:'#8fb2d0',lw:3});plateName(a,c)}x.globalAlpha=1}
 function cardHud(){const t=now-t0,w=W(),g=x.createRadialGradient(w/2,235,60,w/2,235,w*.56);g.addColorStop(0,'rgba(2,4,10,0)');g.addColorStop(.6,'rgba(2,4,10,.15)');g.addColorStop(1,'rgba(2,4,10,1)');x.fillStyle=g;x.fillRect(0,0,w,448);
  const line=(y,k,left)=>{const q=x.createLinearGradient(0,0,w,0),A='rgba(226,40,46,1)',Z='rgba(226,40,46,0)';q.addColorStop(left?0:1,A);q.addColorStop(left?.55:.45,A);q.addColorStop(left?1:0,Z);x.fillStyle=q;const W1=w*k;x.fillRect(left?0:w-W1,y,W1,2);x.fillStyle='rgba(255,255,255,.55)';if(k<1)x.fillRect(left?W1-18:w-W1,y,18,2)};
  line(118,sstep(.5,1.5,t),true);line(388,sstep(1.1,2.1,t),false);const k=sstep(.8,1.7,t),m=sstep(1.5,2.4,t);x.globalAlpha=k;if(CAMPAIGNS[row].battles.length>1)text('MISSION '+(mis+1),30-(1-k)*26,70,{f:'Nostra',size:15,fill:'#ff9a8c',lw:4,track:1.2});text(B.name,30-(1-k)*26,102,{f:'Nostra',size:27,fill:chrome(102,19),lw:6,track:1+(1-k)*5});x.globalAlpha=m;text(B.when,w-30+(1-m)*26,372,{f:'Nostra',size:17,al:'right',fill:chrome(372,12),lw:5,track:.8});x.globalAlpha=1;
  if(t>5.4&&!ready)text('Loading',w/2,424,{size:14,al:'center',fill:'#9fb6cc',lw:3})}
 function cutHud(){const w=W(),t=now-t0,k=sstep(0,.5,t)*44;x.fillStyle='#000';x.fillRect(0,0,w,k);const z=U.big()?21:16,lb=z>16?86:66;x.fillRect(0,448-k/44*lb,w,lb);const c=B.cut[Math.max(0,shot)];
  if(c.say){const f=z+'px Heros',L=wrap(c.say,f,w-150),ny=448-lb+17;text(speaker(c),w/2,ny,{f:'Nostra',size:z*.75,al:'center',fill:foeSpeaks(c)?RED:BLUE,lw:4,track:.6});L.forEach((l,i)=>text(l,w/2,(L.length>1?ny+z*1.2:ny+z*1.8)+i*z*1.12,{size:z,al:'center',fill:'#fff',lw:3}))}
  if(c.card){let a=0;for(let i=0;i<shot;i++)a+=len(B.cut[i]);const q=sstep(1.0,1.7,t-a)*(1-sstep(6.6,7.2,t-a)),X=w-36;x.globalAlpha=q;const g=x.createLinearGradient(X-300,0,X,0);const hue=foeSpeaks(c)?'255,110,96':'90,180,255',nc=c.card.name?c.card:{name:'CROXIAN MASCAR',rank:'General of Terra Imperia'};g.addColorStop(0,`rgba(${hue},0)`);g.addColorStop(1,`rgba(${hue},.9)`);x.fillStyle=g;x.fillRect(X-300,322,300,2);text(nc.name,X+(1-q)*24,312,{f:'Nostra',size:24,al:'right',fill:chrome(312,17),lw:6,track:1});text(nc.rank,X+(1-q)*24,345,{size:17,al:'right',fill:ICE,lw:4});x.globalAlpha=1}
  x.globalAlpha=.8;if(touch)button(skipR(),'SKIP');else text('Enter: skip',w-18,28,{size:13,al:'right',fill:'#9fb6cc',lw:3});x.globalAlpha=1}
 function head(){const w=W();plate(22,18,316,62);text(B.name,38,43,{f:'Nostra',size:15,fill:chrome(43,11),lw:4,track:.4});x.font='15px Heros';const a=x.measureText(B.blue).width;text(B.blue,38,67,{size:15,fill:BLUE,lw:3});text('vs',38+a+10,67,{f:'HerosIt',size:14,fill:'#cfd9e4',lw:3});text(B.red,38+a+32,67,{size:15,fill:RED,lw:3});
  text(freeMode?'FREE MODE':'CAMPAIGN',w-22,34,{f:'Nostra',size:13,al:'right',fill:'#bfe6ff',lw:4,track:.8});text(B.clockName,w-22,54,{size:14,al:'right',fill:'#9fb6cc',lw:3});text(B.clock,w-22,79,{f:'Nostra',size:21,al:'right',fill:chrome(79,15),lw:5})}
 function briefHud(){const w=W();
  if(panel==='units'){unitsHud();return}
  head();
  BTN.forEach((b,i)=>{const[X,Y,bw,bh]=btnRect(i),on=i===item,go=i===4;plate(X,Y,bw,bh,on?{edge:go?'#ffb0a0':'#e8f6ff',top:go?'rgba(226,50,52,.95)':'rgba(44,120,236,.95)',bot:go?'rgba(110,10,20,.95)':'rgba(12,50,140,.95)'}:go?{edge:'#b4433f',top:'rgba(84,18,24,.9)',bot:'rgba(34,6,12,.92)'}:{});text(b,X+16,Y+bh/2+(go?6:5),{f:'Nostra',size:go?(touch?19:17):touch?17:14,fill:on?'#fff':go?'#ffb9ae':'#b4c8dc',lw:4,track:.5})});
  /* key to the map */
  const K=[['#4be58c','You'],['#3f86ff',B.key[0]],['#f0403a',B.key[1]]];K.forEach(([c,n],i)=>{tee(34,(touch?374:366)+i*19,.9,c);text(n,50,(touch?378:370)+i*19,{size:touch?16:14,fill:'#b9cadb',lw:3})});
  if(!panel){if(touch)text('Drag to turn the map',w/2+60,438,{size:14,al:'center',fill:'#9fb6cc',lw:3});return}
  const[X,Y,bw,bh]=panelR(),P=U.big()?18:15,Q=P>15?22:19;plate(X,Y,bw,bh,{top:'rgba(14,26,48,.95)',bot:'rgba(5,9,20,.95)'});const H={gear:'EQUIPMENT',cond:'CONDITIONS',intro:'INTRODUCTION',todo:'START'}[panel];text(H,X+18,Y+34,{f:'Nostra',size:19,fill:chrome(Y+34,14),lw:5,track:.8});rule(X+18,Y+44,bw-60);let y=Y+72;
  if(panel==='intro'){const[z,q]=touch?fit(B.intro,bw-36,Y+bh+6-y,[21,20,19,18,17,16,15]):[15,19];for(const p of B.intro)y=para(p,X+18,y,bw-36,q,{size:z,fill:'#eef5fb',lw:3})+8}
  if(panel==='cond'){text('VICTORY',X+18,y,{f:'Nostra',size:14,fill:BLUE,lw:4,track:.6});y+=24;for(const q of B.victory){tee(X+26,y-5,.8,'#3f86ff');y=para(q,X+42,y,bw-60,20,{size:P+2,fill:'#fff',lw:3})+6}y+=16;text('DEFEAT',X+18,y,{f:'Nostra',size:14,fill:RED,lw:4,track:.6});y+=24;for(const q of B.defeat){tee(X+26,y-5,.8,'#f0403a');y=para(q,X+42,y,bw-60,P>15?22:20,{size:P+2,fill:'#fff',lw:3})+6}}
  if(panel==='gear'){const g=B.gear;text('Weapon',X+18,y,{size:P,fill:'#8fb2d0',lw:3});text(g.weapon,X+100,y,{f:'HerosIt',size:P+3,fill:'#fff',lw:3});y=para(g.about,X+100,y+Q+2,bw-120,Q,{size:P,fill:ICE,lw:3})+12;for(const[n,v]of g.stats){text(n,X+18,y,{size:P,fill:'#8fb2d0',lw:3});x.fillStyle='rgba(0,0,0,.6)';x.fillRect(X+100,y-10,200,10);const q=x.createLinearGradient(X+100,0,X+300,0);q.addColorStop(0,'#2a6ccc');q.addColorStop(1,'#9adcff');x.fillStyle=q;x.fillRect(X+100,y-10,200*v,10);y+=P>15?26:23}y+=8;text('Items',X+18,y,{size:P,fill:'#8fb2d0',lw:3});text('None yet. Items are found in battle.',X+100,y,{size:P,fill:ICE,lw:3})}
  if(panel==='todo'){y=para('This battlefield is not built yet.',X+18,y,bw-36,24,{size:20,fill:'#fff',lw:4})+8;para('The briefing, both armies and the orders are ready. The Ross Sea can be fought now; this battle comes next.',X+18,y,bw-36,Q+1,{size:P+1,fill:ICE,lw:3});const n=nextB();button(nextR(),n?'NEXT MISSION':'CAMPAIGN SELECT');if(n)text('Mission '+(mis+2)+': '+n.title,X+18,Y+bh-66,{size:P,fill:'#bfe6ff',lw:3})}
  if(!touch)text('Back',X+18,Y+bh-16,{f:'HerosIt',size:17,fill:'#cfe6f8',lw:3})}
 const cardPad=u=>!u||u.officers.length<3?0:u.officers.length>4?28:16;  /* officers in two columns need a wider unit card, three rows wider still */
 const listBox=side=>{const w=touch?190:158,y=touch?62:84;return side==='b'?[22,y,w]:[W()-22-w,y,w]};
 function unitsHud(){const w=W(),u=B.units[unit];plate(22,touch?12:18,158,40);text('UNIT INFO',38,touch?38:44,{f:'Nostra',size:17,fill:chrome(touch?38:44,12),lw:5,track:.8});
  for(const side of['b','r']){const[X,Y,bw]=listBox(side),m=mates(side);const H=uH();plate(X,Y,bw,30+m.length*H,{edge:side==='b'?'#4f8fd8':'#c05048'});text(B.lists[side==='b'?0:1],X+14,Y+21,{f:'HerosIt',size:15,fill:side==='b'?BLUE:RED,lw:3});m.forEach((i,k)=>{const y=Y+30+k*H,on=i===unit;if(on){const g=x.createLinearGradient(X,0,X+bw,0);const c=side==='b'?'44,120,236':'214,44,50';g.addColorStop(0,`rgba(${c},.95)`);g.addColorStop(1,`rgba(${c},.15)`);x.fillStyle=g;x.fillRect(X+3,y,bw-6,H-2)}if(B.units[i].lead){star(X+14,y+H/2,5,'#ffd970')}text(B.units[i].name,X+(B.units[i].lead?24:14),y+H/2+5,{size:touch?18:16,fill:on?'#fff':side==='b'?'#a9cdf6':'#f6b4aa',lw:3})})}
  if(s.pin){const p=s.pin(unit);if(p[1]>70&&p[1]<300)text(u.name,p[0],p[1]-8,{f:'HerosIt',size:15,al:'center',fill:'#fff',lw:4})}
  const cx=Math.round(w/2),d=cardPad(u),X=cx-192-d,Y=322,bw=384+2*d,bh=96;x.save();x.beginPath();x.rect(0,0,w,448);const[rx,ry,rw,rh]=s.portrait.rect;x.rect(rx+rw,ry,-rw,rh);x.clip('evenodd');const zm=()=>{x.translate(cx,418);x.scale(uK(),uK());x.translate(-cx,-418)};zm();plate(X,Y,bw,bh,{edge:u.side==='b'?'#4f8fd8':'#c05048'});x.restore();x.lineWidth=2;x.strokeStyle=u.side==='b'?'#8fc6ff':'#ff9a8c';x.strokeRect(rx,ry,rw,rh);x.save();zm();
  text(u.name.toUpperCase(),cx-96-d,Y+25,{f:'Nostra',size:15,fill:chrome(Y+25,11),lw:4,track:.4});{const room=(u.officers.length>2||u.sub?40:76)+96-8;let rz=14;for(;rz>10;rz--){x.font=rz+'px Heros';if(x.measureText(u.rank).width<=room)break}text(u.rank,cx-96-d,Y+43,{size:rz,fill:u.side==='b'?BLUE:RED,lw:3})}text('Morale',cx-96-d,Y+65,{size:14,fill:'#9fb6cc',lw:3});for(let i=0;i<MORALE;i++)star(cx-40-d+i*12,Y+60,5.6,i<u.morale?'#ffd970':'rgba(255,255,255,.16)');
  text('Troops',cx-96-d,Y+85,{size:14,fill:'#9fb6cc',lw:3});x.fillStyle='rgba(0,0,0,.65)';x.fillRect(cx-46-d,Y+75,84,11);const g=x.createLinearGradient(0,Y+75,0,Y+86);g.addColorStop(0,'#9df07a');g.addColorStop(1,'#2f9a48');x.fillStyle=g;x.fillRect(cx-45-d,Y+76,82*Math.min(1,u.troops),9);if(u.troops>1){const o=x.createLinearGradient(0,Y+76,0,Y+85);o.addColorStop(0,'#ffe9a0');o.addColorStop(1,'#d9962c');x.fillStyle=o;x.fillRect(cx-45-d,Y+76,82*Math.min(1,u.troops-1),9)}
  const offs=u.sub?[u.sub]:u.officers,grid=offs.length>2,tall=offs.length>4,ox=grid?cx+40:cx+76;text(u.sub?'Serves under':'Officers',ox,Y+43,{f:'HerosIt',size:14,fill:'#cfe6f8',lw:3});(offs.length?offs:['None']).forEach((o,i)=>text(o,grid?ox+(i%2)*(tall?92:80):ox,(tall?Y+60:Y+64)+(grid?i>>1:i)*(tall?15:18),{size:grid?13:14,fill:offs.length?(u.side==='b'?'#a9cdf6':'#f6b4aa'):'#7d8ea0',lw:3}));x.restore()}
 function hud(a){if(scr==='battle'){BT.hud();return}if(scr==='free'){freeHud(a);return}if(scr==='select')selectHud(a);else if(scr==='card')cardHud();else if(scr==='cut')cutHud();else briefHud()}

 /* ---------- pointer ---------- */
 const inR=(X,Y,r)=>X>=r[0]&&X<=r[0]+r[2]&&Y>=r[1]&&Y<=r[1]+r[3];
 function spot(X,Y){if(scr==='free'){let i=Math.round((Y-fY(0)-2)/(touch?31:25));if(i>=2){if(i-2>=FV())return null;i+=ftop}return X>24&&X<400&&i>=0&&i<fN()?['frow',i]:null}if(scr==='select'){const i=Math.round((Y-8-U.cY(0))/U.cS);return X>24&&X<400&&i>=0&&i<ROWS().length+!touch?['row',i]:null}
  if(scr!=='brief')return!touch||scr==='card'||inR(X,Y,skipR())?['skip']:null;
  if(panel==='units'){for(const side of['b','r']){const[A,T0,bw]=listBox(side),m=mates(side),k=Math.floor((Y-T0-30)/uH());if(X>A&&X<A+bw&&k>=0&&k<m.length)return['unit',m[k]]}if(s.pin&&Y<310)for(let i=0;i<B.units.length;i++){const p=s.pin(i);if(Math.hypot(X-p[0],Y-p[1]-22)<(touch?30:20))return['unit',i]}return inR(X,Y,[22,18,158,40])?['close']:null}
  if(!touch&&!panel&&X>W()-130&&Y>418)return['leave'];for(let i=0;i<5;i++)if(inR(X,Y,btnRect(i)))return['btn',i];if(panel==='todo'&&inR(X,Y,nextR()))return['next'];if(panel)return!touch&&inR(X,Y,[232,360,120,40])?['close']:null;return X>232?['map']:null}
 function move(X,Y,e){if(scr==='battle')return e.pointerType==='touch'?'':BT.mouseMove(X,Y);if(scr==='free'){if(e.pointerType==='touch')return'';const h=spot(X,Y);if(h&&h[1]!==fr)fHop(h[1]);return h?'pointer':'default'}if(drag){rotT=drag.r+(X-drag.x)*.012;rot=rotT;return'grabbing'}if(e.pointerType==='touch')return'';const h=spot(X,Y);if(!h||h[0]==='skip')return'default';if(h[0]==='row')hop(h[1]);if(h[0]==='btn'&&!panel&&h[1]!==item){item=h[1];fx('move')}return h[0]==='map'?'grab':'pointer'}
 function down(X,Y,tap){if(scr==='battle'){if(!tap)BT.mouseDown(X,Y);return}if(now<lock)return;if(scr==='free'){const h=spot(X,Y);if(!h)return;if(h[1]===fr||!touch){fr=h[1];if(h[1]<2){fTurn(X>200?1:-1)}else fGo()}else fHop(h[1]);return}const h=spot(X,Y);if(!h)return;if(h[0]==='row'){hop(h[1]);act('ok')}else if(h[0]==='skip')act('ok');else if(h[0]==='btn'){const was=panel;panel='';s.focus=-1;item=h[1];press();if(was&&0)panel=was}else if(h[0]==='unit')pick(h[1]);else if(h[0]==='close')closePanel();else if(h[0]==='next')act('ok');else if(h[0]==='leave'){fx('back');goto(freeMode?'free':'select')}else if(h[0]==='map')drag={x:X,r:rotT}}
 return{open(){scr='select';row=0;t0=now;fade=1;want=1;then=null;lock=0;enter();tell('Campaign. '+CAMPAIGNS[0].name)},act,frame,hud,move,down,up(){drag=null},
  close(){BT.stop();Sound.fight(0);st.stage=null;st.veil=false;stopVoice();Sound.wind(0);Sound.war(0);war=0;Sound.duck(1);duck=1},
  get fade(){return fade},get canBack(){return scr==='select'||scr==='brief'||scr==='free'},get staged(){return!!st.stage},get screen(){return scr+(panel?':'+panel:'')},
  hints(){return scr==='free'?['Arrows: choose','Esc: back']:scr==='select'?['Arrows: choose','Esc: back']:scr==='brief'?(panel==='units'?['Arrows: choose','Esc: back']:panel?['','Esc: back']:['Q and E: rotate map','Esc: back']):null},
  get footer(){return scr==='select'||scr==='brief'||scr==='free'},
  openFree(){scr='free';fr=2;ftop=0;t0=now;fade=1;want=1;then=null;lock=0;enter()}}}
