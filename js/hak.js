'use strict';
/* ---------- HAK CHOMPJAK V'S CAMPAIGN: ten chapters, 1790 to 2127.
   Chapters 1 to 4 are the SEVIRRUS prequel's story (github.com/YCPDZN/sevirrus-nostravector-prequel): Hak, heir to the Chompy Empire,
   in the mask and armour of Sevirrus. Its recorded lines are used where it has them (assets/voice/sev_N.mp3: N is the prequel's clip
   number, so sev_53 is its vo54.mp3), and its music (assets/music/hakA, hakK and hakC.mp3: Siege of Aridaxx, Siege of Kesh, Demons of Laniakea).
     1  The Assassination of Jakal XVI   Alphinos, 1790       Sevirrus and the Cult of Zark against the Imperial guard, Damix and his father
     2  The Battle of Kesh               the Plain of Kesh    Sevirrus, now Emperor, against Arixal, his mother Hanaxa and his sister Aniz
     3  The Battle of Alphinos           Alphinos, 1800       Sevirrus holds the keep against Arixal and Jazmak; then he takes off the mask
     4  Return to Carax                  Carax, 1826          Hak, out of his cell, against the Cult of Zark; Zark takes his eyes
   Chapters 5 to 10 are Hak's, as Emperor, with Vishara Erisconos and Timpur IV:
     5  The Battle of Timpur             Timpur Prime, 2000   the blind Emperor against the Republic of Timpur and its First Consul
     6  The Martian on Mars              Mars, 2125           the Wanderer's Chapter 3, with Hak, Vishara and Timpur IV beside the wanderer
     7  The Siege of Janira Prime        Karribassa, 2125     Hak's own battle, as he fought it
     8  The Erisian Restoration          Eris, 2125           Vishara's throne, with her Emperor beside her
     9  The Imperarch is Dead            Mercury, 2125        the last battle against Hawthorne
    10  The Battle of Carax              Carax, 2127          the Chompy Empire against the Catharsis, and Zark, once more
   Timpur IV's soldiers are Taredesibans of the Republic (assets/tared.js), named Timpur soldiers in battle. Lines nobody has recorded yet
   stay on screen long enough to read (LINE) ---------- */

/* ---- the new people, in battle: their bodies, their soldiers, how they fight ---- */
Object.assign(OFFICER_MODEL,{
 'Sevirrus':['sevirrus','The Prince of Zark'],'Jakal Chompjak XVI':['jakal','Emperor of the Chompy Empire'],'Damix Chompjak':['damix','Cousin of the Emperor'],
 'Arixal Chompjak':['arixal','Cousin of the Emperor'],'Hanaxa Chompjak':['hanaxa','Mother of the Emperor'],'Aniz Chompjak':['aniz','Sister of the Emperor'],
 'Jazmak Chompjak':['jazmak','Brother of Jakal XVI'],'Timpur IV':['timpur','First Consul of the Republic of Timpur'],
 /* the Imperial guard of Alphinos and the captains of Aridaxx */
 'Marshal Haplok':['chompy','Marshal of the Chompy Empire'],'Vexan':['chompy','Captain of the Imperial Guard'],'Orrik':['chompy','Captain of the Imperial Guard'],
 'Talmax':['chompy','Captain of the Gate'],'Druna':['chompyf','Captain of the Imperial Guard'],'Suvri':['chompyf','Captain of Aridaxx'],'Kelmak':['chompy','Captain of Aridaxx'],
 'Brannix':['chompy','Captain of the Chompy Empire'],'Oska':['chompyf','Captain of the Chompy Empire'],
 /* Sevirrus's officers, of the Cult of Zark */
 'Herald of Zark':['cultist','Voice of the Cult of Zark'],'Zarkam':['cultist','Officer of the Cult of Zark'],'Almak':['cultist','Officer of the Cult of Zark'],'Tamix':['cultistf','Officer of the Cult of Zark'],
 'Ilkar':['cultist','Cultist of Zark'],'Sezra':['cultistf','Cultist of Zark'],
 /* Jazmak's host */
 'Brakk':['chompy','Captain of Jazmak’s host'],'Ulvi':['chompyf','Captain of Jazmak’s host'],'Grosk':['chompy','Captain of Jazmak’s host'],
 /* the Republic of Timpur */
 'Legate Isharo':['tared','Legate of the Republic'],'Legate Veyren':['tared','Legate of the Republic'],'Tribune Kassial':['tared','Tribune of the Republic Guard'],
 'Tribune Omeyra':['tared','Tribune of the Republic Guard'],'Seluth':['tared','Captain of the Senate Guard'],'Aurel Thane':['tared','General of the Republic'],
 /* Vishara's oathsworn, when they serve under her */
 'Corvane Ithe':['erisian','Oathsworn of Eris'],'Isolde Vrenn':['erisianf','Oathsworn of Eris']});
Object.assign(RACE_OF,{sevirrus:'chompy',hakP:'chompy',jakal:'chompy',damix:'chompy',arixal:'chompy',hanaxa:'chompy',aniz:'chompy',jazmak:'chompy',
 cultist:'cult',cultistf:'cult',timpur:'timpur',tared:'timpur'});
Object.assign(RACE_MEN,{cult:['cultist','cultistf'],timpur:['tared','tared']});
Object.assign(RACE_NAME,{cult:'Cult',timpur:'Timpur'});
/* the cult's own call themselves Cultists; Timpur IV's are Timpur Soldiers (and Timpur Gunners), never Imperial */
RACE_TITLE.cult=['Cultist','Cult Gunner'];RACE_TITLE.timpur=['Timpur Soldier','Timpur Gunner'];
for(const m of['cultist','cultistf','tared'])GENERIC.add(m);
/* Sevirrus fights with a crimson blade; Hak in 1826 and the Chompjaks with their own styles, each under its own name */
Object.assign(STYLE,{crimson:{...STYLE.blade,lp:'Prince of Zark',col:[1.5,.2,.14]},chompjak:{...STYLE.blade,lp:'Blade of the Chompjaks',col:[1.3,.55,1.2]},
 starfall:{...STYLE.royal,lp:'Falling Stars of the Chompjaks',col:[1.3,.85,1.3]},consul:{...STYLE.blade,lp:'Crown of Timpur',col:[.3,1.25,1.15]},
 regent:{...STYLE.blade,lp:'Oath of Kesh',col:[.5,.8,1.4]},matron:{...STYLE.frost,lp:'Banner of Kesh',col:[.9,.7,1.4]},
 fury:{...STYLE.knife,lp:'Fury of Aniz',col:[1.3,.5,.9]},cousin:{...STYLE.hammer,lp:'Over and Over',col:[.45,.7,1.5]},host:{...STYLE.hammer,lp:'Down the Drain',col:[1.4,.8,.3]}});
Object.assign(STYLE_BASE,{crimson:'blade',chompjak:'blade',starfall:'royal',consul:'blade',regent:'blade',matron:'frost',fury:'knife',cousin:'hammer',host:'hammer'});
Object.assign(STYLE_OF,{sevirrus:'crimson',hakP:'chompjak',jakal:'starfall',damix:'cousin',arixal:'regent',hanaxa:'matron',aniz:'fury',jazmak:'host',timpur:'consul'});
Object.assign(SWORD,{sevirrus:{len:.98,col:[1.5,.2,.14],w:.65},hakP:{len:.92,col:[1.3,.55,1.2],w:.5},arixal:{len:.95,col:[.5,.8,1.4],w:.55},timpur:{len:1.0,col:[.3,1.25,1.15],w:.6},aniz:{len:.7,col:[1.3,.5,.9],w:.4}});
/* how they stand */
Object.assign(PERSONA,{
 /* the masked prince: weight on one hip, blade low, head cocked, enjoying himself */
 sevirrus:{idle(p,t){A_(p,'head',.04,.18*Math.sin(t*.4),-.12);A_(p,'spine',.08);A_(p,'rUp',-.3,0,-.18);A_(p,'rFore',-.45);A_(p,'lUp',.1,0,.2);A_(p,'lFore',-.3);A_(p,'lThigh',-.08,0,.06)}},
 /* the old Emperor: upright, hands folded before him */
 jakal:{idle(p,t){A_(p,'spine',-.05);A_(p,'head',-.08);A_(p,'lUp',-.15,0,.08);A_(p,'lFore',-.45);A_(p,'rUp',-.15,0,-.08);A_(p,'rFore',-.45)}},
 /* Damix: arms folded, rocking on his heels, laughing at everyone */
 damix:{idle(p,t){A_(p,'lUp',-.1,0,.22);A_(p,'lFore',-.5);A_(p,'rUp',-.1,0,-.22);A_(p,'rFore',-.5);A_(p,'spine',-.08+.04*Math.sin(t*2.2));A_(p,'head',-.12)}},
 jazmak:{idle(p,t){A_(p,'spine',.1);A_(p,'head',.05);A_(p,'rUp',-.2,0,-.25);A_(p,'lUp',-.2,0,.25);A_(p,'lThigh',-.1,0,.1);A_(p,'rThigh',.06,0,-.1)}},
 timpur:{idle(p,t){A_(p,'spine',-.06);A_(p,'head',-.1);A_(p,'lUp',.2,0,.1);A_(p,'lFore',-.6);A_(p,'rUp',-.2,0,-.1);A_(p,'rFore',-.4)}}});

/* ---- what they say in battle ---- */
const XDLG={
 sevirrus:{open:'Everyone kneels. Some of them just need help.',meet:'Smile for me. You were laughing a moment ago.',latent:'Zark, watch your prince!',ko:['Shh.','Pity. You were the fun one.','Kneel. See? Your body already knows how.'],low:'Oh, that one almost hurt.',win:'Long live the Emperor.',lose:'No... not like this... not in front of them...'},
 hakP:{open:'I made a promise in that throne room. I keep my promises now.',meet:'I know what the cult promised you. It lied to me too.',latent:'For Carax, and for every one I owe!',ko:['Stay down. I have killed enough Chompy for one life.','Go home. Leave the cult here.'],low:'I have earned worse than this.',win:'It is done. Let them see a Chompjak keep his word.',lose:'Arixal... I am sorry... again...'},
 jakal:{open:'Alphinos stands. Guard, with me!',meet:'Whatever you are, you were not born of Chompy blood.',latent:'Shakhak, my father’s fathers, hear me!',ko:['Kneel before the Emperor.','Aridaxx remembers.'],low:'Five centuries on the throne. I can bleed a little.',win:'The Empire stands. It always stands.',lose:'Hak... my son... forgive me...'},
 damix:{open:'Ha! Is that the monster? He is shorter than I thought.',meet:'Over and over, cousin. I can do this all night.',latent:'Over and over, over again!',ko:['Ha! Down you go!','Again? Again!'],low:'Ha... that one stung...',win:'Ha! Somebody pour me a drink.',lose:'Uncle... run...'},
 arixal:{open:'For Kesh, and for Jakal. Chompjaks, with me!',meet:'Cousin. Take off the mask. I want to see you when I do this.',latent:'Remember Kesh!',ko:['Three strikes. That is all it takes.','Stay down.'],low:'I have bled on this plain before.',win:'The Chompy worlds are whole again.',lose:'Fall back... the south will rise again...'},
 hanaxa:{open:'I carried him once. I will not carry this.',meet:'You have my son’s eyes. I hate you for it.',latent:'Banner of Kesh, rise!',ko:['Rest.','Go to your mother.'],low:'I have lost more than this.',win:'It is over. I want to go home.',lose:'My son... my son...'},
 aniz:{open:'He is my brother. That is why it has to be me.',meet:'You laughed when we were small. Do you remember?',latent:'For Father!',ko:['Down.','That is for Damix.'],low:'Not yet. Not until I reach him.',win:'It is done, Mother.',lose:'Brother... why...'},
 jazmak:{open:'Sharpen everything you own. We go down the drain.',meet:'You look like a man who has never been punched by a Chompjak. Let us fix that.',latent:'Down the drain, you rats!',ko:['That is for my boy!','Stay down, you little bastard.'],low:'Five hundred years, and I have never stayed down.',win:'Somebody fetch me his crown.',lose:'Damix... I tried, boy...'},
 timpur:{open:'The Republic holds. Guard, with me.',meet:'Timpur sits at the very edge of your maps. You never once looked our way.',latent:'The crown of Timpur answers!',ko:['The senate has voted.','Dismissed.'],low:'The kings of Timpur bled for less.',win:'The Republic stands, and Timpur keeps its oaths.',lose:'The crown... is heavier than I thought...'}};
const XMEET={'Sevirrus':'Bring me the head of Jakal Chompjak XVI.','Jakal Chompjak XVI':'Whatever you are, you were not born of Chompy blood.','Damix Chompjak':'Over and over, cousin. I can do this all night.',
 'Arixal Chompjak':'Take off the mask. I want to see you when I do this.','Jazmak Chompjak':'He bleeds the same as the rest of us.','Timpur IV':'Timpur sits at the very edge of your maps. You never once looked our way.'};
const XFALL={sevirrus:['Fall back. The cult will find me another night.','Enjoy this. It will not happen twice.'],hakP:['Fall back to the landing! I will not lose them again.','Pull back. Carax has had enough of us.'],
 jakal:['Guard, to the keep! The Emperor withdraws.','Alphinos... will not fall tonight...'],damix:['Ha! All right, all right, I am going!','Uncle, I need a moment!'],arixal:['Fall back to the camp! We regroup.','Kesh will remember this.'],
 hanaxa:['Take me back to the camp.','I cannot watch any more of this.'],aniz:['Mother! Pull back!','Not yet... not like this...'],jazmak:['Back to the drain, lads!','This is not over, you little bastard!'],
 timpur:['The Republic withdraws. It does not surrender.','Guard, to the Senate!']};
/* what the beaten officers of the new armies call out as they go */
const XFALL_ARMY={cath:['The core is patient...','Back into the dark!','The Prime Evil will remake us...'],chompy:['Fall back to the keep!','The Empire... falls back...','I cannot hold them!'],cult:['Zark sees everything!','The Prince will avenge us!','Back to the shrine!'],
 timpur:['The Republic falls back!','Guard, to the Senate!','For Timpur... I cannot hold...'],eris:['Eris withdraws!','An oath... I could not keep...']};
/* who says what to whom when they meet: MEET_VS[the officer met][the player] */
const XMEET_VS={
 jakal:{sevirrus:'Hear me, Sevirrus. I said I would look you in the eye. Take off the mask.'},
 damix:{sevirrus:['Ha! The Emperor’s head? That’s all you came for, cousin?','Come on, then. Over and over.']},
 arixal:{sevirrus:'Cousin. Take off the mask. I want to see you when I do this.'},
 hanaxa:{sevirrus:'I know who you are. I knew the day they brought your father home.'},
 aniz:{sevirrus:'Brother. I used to hide behind you in the dark. Now look at you.'},
 jazmak:{sevirrus:'You took my boy’s heart. I am taking your crown.'},
 zark:{hakP:'My prince. You have come home to Carax.',hak:'Hello again, Sevirrus.'},
 timpur:{hak:'Emperor. You crossed the whole galaxy to stand in my square, and you cannot even see it.'},
 hak:{timpur:'Consul. Timpur keeps its oaths. Then keep this one.'},
 draven:{hak:'That is my prince’s armour you are looking at. Do not come any closer.'}};

/* ---- the cutscenes: speakers, and the prequel's recorded lines (seconds) ---- */
Object.assign(SPEAKERS,{sevirrus:'SEVIRRUS',hakP:'HAK CHOMPJAK',jakal:'JAKAL CHOMPJAK XVI',damix:'DAMIX CHOMPJAK',arixal:'ARIXAL CHOMPJAK',hanaxa:'HANAXA CHOMPJAK',aniz:'ANIZ CHOMPJAK',
 jazmak:'JAZMAK CHOMPJAK',timpur:'TIMPUR IV',guard:'CHOMPY GUARD',zarkP:'ZARK',herald:'HERALD OF ZARK',narr:'',tared:'REPUBLIC GUARD'});
const SEV_D={13:15.33,14:15.99,15:11.34,16:14.21,17:12.77,50:3.50,51:1.91,52:2.53,53:4.23,54:5.67,55:5.90,56:3.11,57:3.58,58:4.15,59:4.70,60:5.36,61:4.94,62:7.58,63:6.56,64:4.86,65:5.28,66:5.83,67:7.26,68:7.99,
 69:4.00,70:3.81,71:4.23,72:2.87,75:3.74,76:4.47,77:2.06,78:2.22,79:1.10,80:2.14,81:4.70,82:1.59,83:3.81,84:2.38,85:3.03,86:4.08,87:5.43,88:4.47,89:1.83,90:2.06,91:7.26,
 93:7.55,94:7.00,95:2.27,96:7.39,97:8.52,98:4.68,99:5.15,100:4.75,101:5.72,102:10.68,103:3.55,104:2.35,105:6.27,106:9.25,107:7.81,108:8.52,109:6.77,
 112:5.64,113:4.44,114:5.88,115:6.35,116:5.49,117:6.03,118:7.47,142:6.92,143:4.13,144:7.00,145:4.36,146:4.83,147:2.93};
/* a recorded line from the prequel: who, which side, clip, words, camera */
const SV=(by,foe,n,say,cam,o={})=>({by,foe,v:'sev_'+n,d:SEV_D[n]+.15,say,cam,...o});
/* the same, for this game's own recordings */
const RV=(by,foe,v,d,say,cam,o={})=>({by,foe,v,d:d+.15,say,cam,...o});
/* soldiers drawn up for a cutscene: rows of n, facing r, from z0 going away from the camera along dir */
const ROWS=(m0,m1,z0,{n=5,r=0,dir=-1,side='b',x0=0,rows=2}={})=>[...Array(n*rows)].map((_,i)=>[i%3===1?m1:m0,x0+(i%n-(n-1)/2)*1.9,z0+dir*((i/n)|0)*1.7,r,{men:1,side}]);
/* when each shot of a cut starts, by its id */
/* the Chompjaks of the Sevirrus years are drawn with big heads, so their close shots stand further back */
const CUc=(x,z,fx,fz,o={})=>CU(x,z,fx,fz,{...o,d:(o.d||2.6)*1.8,fov:(o.fov||26)+2,h:(o.h||1.66)-.08});
const SHOT_T=cut=>{const T={};let a=0;for(const c of cut){if(c.id)T[c.id]=a;a+=c.d+(c.hold==null?.55:c.hold)}return T};
const SCN=(list,o={})=>Object.assign(list,o);
const STILL=()=>({fx:[],bolts:[]});
const CARD=(name,rank)=>({card:{name,rank}});
const SEV_CARD={name:'SEVIRRUS',rank:'The Prince of Zark'},HAK_CARD={name:'HAK CHOMPJAK V',rank:'Emperor of the Chompy Empire'};

/* ---- the weapons ---- */
const SEV_GEAR={weapon:'Crimson blade of Sevirrus',about:'Long cuts that burn crimson, a rising slash, and a thrust that throws a wave of red light. The cult calls it the Prince’s blade.',stats:[['Attack',.84],['Reach',.64],['Speed',.62],['Defence',.68]]};
const HAKP_GEAR={weapon:'Blade of the Chompjaks',about:'His grandfather’s sword, taken back out of the vault after twenty-six years. Measured cuts, and a wheel of light when he is pressed.',stats:[['Attack',.74],['Reach',.62],['Speed',.64],['Defence',.66]]};
const HAK_GEAR={weapon:'The blade of the Chompjaks',about:'Measured strokes, a thrust that throws a wave of light, and the stars of Shakhak.',stats:[['Attack',.74],['Reach',.6],['Speed',.62],['Defence',.72]]};
Object.assign(XGEAR,{sevirrus:SEV_GEAR,hakP:HAKP_GEAR,hak:HAK_GEAR,
 jakal:{weapon:'The stars of Shakhak',about:'The Emperor’s own strokes, slow and heavy, and the falling stars of his ancestors.',stats:[['Attack',.72],['Reach',.62],['Speed',.5],['Defence',.78]]},
 damix:{weapon:'Force gauntlets',about:'He fights with his fists and throws people about with a blast of force. Over and over.',stats:[['Attack',.7],['Reach',.5],['Speed',.6],['Defence',.7]]},
 arixal:{weapon:'Sword of the south',about:'Three strikes to fell a soldier, a parry for anything else, and the latent power of Kesh.',stats:[['Attack',.8],['Reach',.62],['Speed',.66],['Defence',.72]]},
 hanaxa:{weapon:'Banner of Kesh',about:'Cold light from the banner she carried at Kesh: bolts that slow, and rings that freeze.',stats:[['Attack',.62],['Reach',.78],['Speed',.52],['Defence',.56]]},
 aniz:{weapon:'Twin knives',about:'Quick, close and angry. She steps from foe to foe faster than the eye.',stats:[['Attack',.6],['Reach',.42],['Speed',.86],['Defence',.5]]},
 jazmak:{weapon:'War maul',about:'Five hundred years of bar fights, with a maul. Heavy swings and a blow that throws them in the air.',stats:[['Attack',.84],['Reach',.6],['Speed',.42],['Defence',.78]]},
 timpur:{weapon:'Sword of the First Consul',about:'The old blade of the kings of Timpur: clean cuts, a wave of teal light, and a wheel of blades.',stats:[['Attack',.76],['Reach',.64],['Speed',.6],['Defence',.74]]}});

/* ---- the armies ---- */
const SEV=n=>({side:'b',army:'cult',race:'cult',officers:[],...n}),CHOMP=n=>({army:'chompy',race:'chompy',officers:[],...n});
const ICH=n=>CHOMP({side:'r',...n}),BCH=n=>CHOMP({side:'b',...n}),YCH=n=>CHOMP({side:'y',...n});
const TIMP=n=>({army:'timpur',race:'timpur',model:'timpur',officers:[],...n});
const CULT=n=>({side:'r',army:'cult',race:'cult',model:'cultist',officers:[],...n});
/* every model a battle's scenes need, as well as its units */
const castOf=B=>[...new Set([...(B.scene||[]),...(B.afterScene||[])].map(c=>c[0]).concat(B.cast||[]))];

/* ================= CHAPTER 1: THE ASSASSINATION OF JAKAL XVI. Alphinos, 1790 ================= */
/* the cutscene is staged in the lower city before the inner gate (ALPHINOS's anchor): the Emperor and Damix on the gate road, Sevirrus
   come up the avenue with a dead guardsman at his feet and the cult behind him */
const HAKA_CUT=(()=>{const JK=[0,-8],DM=[-2.2,-5.6],SV0=[0,5];
 const cut=[
  {d:4.6,hold:.2,cam:[[9,7,26],[7,6,21],[0,4,-14],[0,3.4,-16],44],wind:1.3,flash:'#ffb060',flashA:.35,slam:{name:'ALPHINOS',rank:'Aridaxx, capital of the Chompy Empire'}},
  /* the Emperor's words to Aridaxx, a month before: he swore to find the monster */
  RV('jakal',1,'sev_17a',7.13,'Hear me, Sevirrus, wherever you hide. You have no throne, no name, and no house.',CUc(JK[0],JK[1],0,5,{h:1.86,d:3.2,fov:30}),{card:{name:'JAKAL CHOMPJAK XVI',rank:'Emperor of the Chompy Empire'},hold:.1}),
  RV('jakal',1,'sev_17b',5.69,'And when I find you, I will look you in the eye… and I will not look away.',CUc(JK[0],JK[1],0,5,{h:1.86,d:2.6,fov:26,side:-.4}),{zoom:[26,21]}),
  /* tonight the monster comes to him */
  {d:2.2,hold:.05,cam:[[3,1.2,14],[2,1.5,10],[0,1.4,5],[0,1.5,5],40],shake:.08,flash:'#ff2a2a',flashA:.4,wind:1.6},
  SV('sevirrus',0,50,'Look at him. Still surprised.',CU(SV0[0],SV0[1],1.6,4,{h:1.72,d:2.2,fov:26}),{card:SEV_CARD}),
  SV('sevirrus',0,51,'Who’s next?',CU(SV0[0],SV0[1],0,-6,{h:1.72,d:2.0,fov:24})),
  SV('sevirrus',0,52,'I didn’t come for them.',CU(SV0[0],SV0[1],0,-6,{h:1.72,d:1.8,fov:22,side:-.4})),
  SV('sevirrus',0,53,'Bring me the head of Jakal Chompjak XVI.',CU(SV0[0],SV0[1],0,-6,{h:1.72,d:1.6,fov:22}),{zoom:[24,17],zt:.35,shake:.04}),
  /* Damix laughs it off */
  SV('damix',1,54,'Ha! Ha ha ha… The Emperor’s head? That’s all you came for, cousin?',CUc(DM[0],DM[1],0,5,{h:1.66}),{card:{name:'DAMIX CHOMPJAK',rank:'Cousin of the heir'}}),
  SV('damix',1,55,'Look at you, Hak. Still the little prince, playing monster in the dark.',CUc(DM[0],DM[1],0,5,{h:1.66,side:-.4,d:2.2})),
  {by:'jakal',foe:1,d:2.6,hold:.2,say:'Damix. What did you call him?',cam:CUc(JK[0],JK[1],DM[0],DM[1],{h:1.86,d:2.0,fov:24})},
  SV('damix',1,56,'You want my uncle? Come and take him.',CUc(DM[0],DM[1],0,5,{h:1.66,d:1.8,fov:24})),
  SV('sevirrus',0,69,'Run, cousin. I do so love a chase.',CU(SV0[0],SV0[1],0,-6,{h:1.72,fov:30}),{men:1,hold:1.3})];
 const scene=SCN([['jakal',JK[0],JK[1],0],['damix',DM[0],DM[1],.2],['sevirrus',SV0[0],SV0[1],Math.PI],['chompy',1.6,4,Math.PI*.5,{lie:1,side:'r'}],
  ['chompyf',-1.2,2.6,-.4,{lie:1,side:'r'}],...ROWS('chompy','chompyf',-11,{side:'r'}),...ROWS('cultist','cultistf',8,{r:Math.PI,dir:1})],{fx:STILL});
 return{cut,scene}})();

/* after the battle: the courtyard before the keep. Damix and the Emperor are beaten. Damix gets up once more; then his father */
const HAKA_END=(()=>{const JK=[0,-6],DM=[-1.7,-4.6],SV0=[0,-2.8];
 const cut=[
  {d:3.6,hold:.2,cam:[[5,3.4,7],[4,3,5],[0,1,-4.4],[0,1.1,-4.8],40],wind:1.1},
  SV('jakal',1,75,'Hak. Put it down. You are still my son.',CUc(JK[0],JK[1],SV0[0],SV0[1],{h:1.62,d:1.8,fov:28})),
  SV('sevirrus',0,76,'Your son died the day you chose the throne over him.',CU(SV0[0],SV0[1],JK[0],JK[1],{h:1.72,d:2.0,fov:26})),
  {id:'rise',...SV('damix',1,77,'You will not touch him!',[[-4,1.3,-1],[-3.4,1.4,-1.6],[-1,1.2,-3.6],[-.6,1.3,-3.4],38]),shake:.05},
  {id:'cut',...SV('sevirrus',0,78,'Stay down, cousin.',CU(SV0[0],SV0[1],-1,-4,{h:1.72,d:1.8,fov:28})),flash:'#ff2a2a',flashA:.45,shake:.1},
  SV('jakal',1,79,'DAMIX!',CUc(JK[0],JK[1],DM[0],DM[1],{h:1.62,d:1.6,fov:26}),{shake:.05}),
  SV('jakal',1,80,'I gave you everything.',CUc(JK[0],JK[1],SV0[0],SV0[1],{h:1.62,d:1.6,fov:24})),
  SV('sevirrus',0,81,'You gave me a crown to kneel beneath. I’d rather wear it.',CU(SV0[0],SV0[1],JK[0],JK[1],{h:1.72,d:1.7,fov:24})),
  SV('jakal',1,82,'…I loved you.',CUc(JK[0],JK[1],SV0[0],SV0[1],{h:1.62,d:1.4,fov:22}),{zoom:[24,19]}),
  SV('sevirrus',0,83,'I know. That’s why it had to be you.',CU(SV0[0],SV0[1],JK[0],JK[1],{h:1.72,d:1.4,fov:22})),
  {id:'end',d:1.6,hold:.1,cam:[[2.6,1.4,-2.4],[2.4,1.5,-2.8],[0,1,-5],[0,.9,-5.4],34],flash:'#ff2a2a',flashA:.8,flashT:.6,shake:.14},
  SV('sevirrus',0,84,'Long live the Emperor.',[[1.5,.7,-5.4],[1.1,.8,-4.9],[0,1.6,-2.8],[0,1.7,-2.8],34],{hold:2.4})];
 const T=SHOT_T(cut);
 const scene=SCN([['jakal',JK[0],JK[1],0,{grieve:[[0,.42,0],[T.end+.3,.42,0]],fall:[T.end+.35,0,-.6]}],['damix',DM[0],DM[1],.5,{lie:0,run:[.9,1.5,T.rise+.4,T.rise+1.4],fall:[T.cut+.6,-1.4,-.8]}],
  ['sevirrus',SV0[0],SV0[1],Math.PI,{swing:[T.cut+.2,T.cut+.9,.7]}],...ROWS('cultist','cultistf',3.6,{r:Math.PI,dir:1,n:4,rows:1})],{local:1,fx:STILL});
 return{cut,scene}})();

BATTLES.hakA={name:'THE ASSASSINATION OF JAKAL XVI',title:'The Assassination of Jakal XVI',when:'ALPHINOS, ARIDAXX, 1790 A.D.',set:'alphinos',clock:"30'00\"00",clockName:'The Emperor escapes Alphinos in',place:'Alphinos',
 blue:'Sevirrus',red:'The Chompy Empire',lists:['Sevirrus and the Cult of Zark','The Imperial Guard'],key:['Cult of Zark','Chompy Empire'],raceBeacons:1,
 units:[
  SEV({name:'Sevirrus',rank:'The Prince of Zark',pos:[0,.80],lead:1,you:1,model:'sevirrus',morale:8,troops:1.2,officers:['Zarkam','Almak']}),
  SEV({name:'Herald of Zark',rank:'Voice of the Cult of Zark',pos:[-.16,.72],model:'cultist',morale:5,troops:1,officers:['Ilkar']}),
  SEV({name:'Tamix',rank:'Officer of the Cult of Zark',pos:[.16,.72],model:'cultistf',morale:5,troops:.9,officers:['Sezra']}),
  ICH({name:'Jakal Chompjak XVI',rank:'Emperor of the Chompy Empire',pos:[0,-.70],lead:1,model:'jakal',morale:8,troops:1.4,officers:['Marshal Haplok']}),
  ICH({name:'Damix Chompjak',rank:'Cousin of the heir',pos:[0,-.48],model:'damix',morale:7,troops:1.2,officers:['Vexan']}),
  ICH({name:'Talmax',rank:'Captain of the Gate',pos:[0,.22],model:'chompy',morale:4,troops:.9}),
  ICH({name:'Suvri',rank:'Captain of Aridaxx',pos:[-.40,.10],model:'chompyf',morale:4,troops:.85}),
  ICH({name:'Kelmak',rank:'Captain of Aridaxx',pos:[.40,.10],model:'chompy',morale:4,troops:.85}),
  ICH({name:'Druna',rank:'Captain of the Imperial Guard',pos:[0,-.12],model:'chompyf',morale:4,troops:.9}),
  ICH({name:'Orrik',rank:'Captain of the Imperial Guard',pos:[-.42,-.38],model:'chompy',morale:4,troops:.85})],
 beacons:[[-.30,.80,1],[.30,.80,1],[-.62,-.10,0],[.62,-.10,0],[-.40,-.42,0],[.40,-.42,0],[0,-.64,0]],
 bosses:['Damix Chompjak','Jakal Chompjak XVI'],bossWin:'Damix Chompjak and Jakal Chompjak XVI are beaten before the keep of Alphinos. The Imperial guard throws down its arms.',
 victory:['Defeat Damix Chompjak, your cousin.','Defeat Jakal Chompjak XVI, Emperor of the Chompy Empire, your father.'],defeat:['Sevirrus falls.','The Emperor escapes Alphinos.'],
 intro:['A month ago, on Carax, a creature calling itself Sevirrus killed the settlers’ leader and took the heads of his people. Emperor Jakal Chompjak XVI swore before all of Aridaxx to find the monster and look it in the eye.',
  'He does not know that the monster is his son. You are Hak Chompjak, heir to the Chompy Empire, in the mask and armour of Sevirrus, and the Cult of Zark calls you its Prince.',
  'Tonight you come to Alphinos. Break the gate, cut through the Imperial guard, and face them both: your cousin Damix, and your father.'],
 gear:SEV_GEAR,
 open:[['Jakal Chompjak XVI','Guard of Alphinos! The monster is at our gate!'],['Damix Chompjak','Let him come. I want to see his face.'],['you','Bring me the head of Jakal Chompjak XVI.']],
 meet:{'Damix Chompjak':'Look at you, Hak. Still the little prince, playing monster in the dark.','Jakal Chompjak XVI':['Whatever you are, you were not born of Chompy blood.','Take off the mask. Let me see you.']},
 voice:{'Bring me the head of Jakal Chompjak XVI.':['sev_53',4.23,'sevirrus'],'Look at you, Hak. Still the little prince, playing monster in the dark.':['sev_55',5.9,'damix'],
  'Ha! The Emperor’s head? That’s all you came for, cousin?':['sev_54',5.67,'damix']},
 fall:{'Damix Chompjak':'Ha... you were always... the quiet one...','Jakal Chompjak XVI':'Who... are you...?'},
 epitaph:{sevirrus:['Sevirrus falls in the streets of Alphinos, and the Imperial guard pulls off his mask.','Jakal Chompjak XVI looks into his son’s face. For the first time in five hundred years, he looks away.']},
 cardCam:{e:[[30,18,40],[24,14,32]],l:[0,10,-50]},cutMusic:'assets/music/hakA.mp3',
 scene:HAKA_CUT.scene,cut:HAKA_CUT.cut,after:HAKA_END.cut,afterScene:HAKA_END.scene};

/* ================= CHAPTER 2: THE BATTLE OF KESH. The Plain of Kesh, 1790 ================= */
/* before: Sevirrus alone at the edge of his camp, the night before the battle. A guard comes running */
const HAKK_CUT=(()=>{const SV0=[0,0],GD=[3.4,4];
 const cut=[
  {d:4.4,hold:.2,cam:[[-6,4,-12],[-5,3.4,-9],[0,1.6,2],[0,1.7,3],42],wind:1.1,slam:{name:'KESH',rank:'Aridaxx, a month after the throne room'}},
  SV('sevirrus',0,85,'He said he loved me.',CU(SV0[0],SV0[1],0,-6,{h:1.72,d:2.2,fov:26})),
  SV('sevirrus',0,86,'He said it the way he said everything. Like an order.',CU(SV0[0],SV0[1],0,-6,{h:1.72,d:1.9,fov:24,side:-.4})),
  SV('sevirrus',0,87,'Damix ran at me. He always ran at things. Until he didn’t.',[[1.6,1.7,-2.2],[1.4,1.7,-1.8],[0,1.7,0],[0,1.72,0],30]),
  SV('sevirrus',0,88,'It’s done. It’s done, and I would do it again.',CU(SV0[0],SV0[1],0,-6,{h:1.72,d:1.7,fov:22})),
  SV('sevirrus',0,89,'…Wouldn’t I?',CU(SV0[0],SV0[1],0,-6,{h:1.72,d:1.4,fov:20}),{zoom:[22,18],hold:.9}),
  {id:'guard',...SV('guard',0,91,'Majesty. Arixal Chompjak marches on Kesh. Your mother and your sister ride with him.',CU(GD[0]-.6,GD[1]-2.6,SV0[0],SV0[1],{h:1.4,d:2.0,fov:30})),card:{name:'ARIXAL CHOMPJAK',rank:'Cousin of the Emperor, marching on Kesh'}},
  SV('sevirrus',0,90,'Enough is enough.',CU(SV0[0],SV0[1],0,-6,{h:1.72,fov:30}),{men:1,hold:1.3,shake:.04,flash:'#ff2a2a',flashA:.3})];
 const T=SHOT_T(cut);
 const scene=SCN([['sevirrus',SV0[0],SV0[1],Math.PI],['chompy',GD[0],GD[1],Math.PI+.6,{run:[-.6*1,-2.6,T.guard-1.2,T.guard+.2]}],...ROWS('chompy','chompyf',-5,{r:Math.PI,dir:-1})],{fx:STILL});
 return{cut,scene}})();
/* after: the same camp, the night after the battle. Arixal rode away from him, whole */
const HAKK_END=(()=>{const SV0=[0,0],GD=[2.4,1.6];
 const cut=[
  {d:3.4,hold:.2,cam:[[-5,3,-10],[-4,2.6,-8],[0,1.2,1],[0,1.3,1.5],40],wind:1.3},
  SV('sevirrus',0,94,'I took my father’s head. I took Damix’s heart. And Arixal rode away from me… whole.',CU(SV0[0],SV0[1],0,-6,{h:1.72,d:2.2,fov:26})),
  SV('guard',0,103,'M-Majesty… the wounded are asking for—',CU(GD[0],GD[1],SV0[0],SV0[1],{h:1.62,d:1.8,fov:28})),
  SV('sevirrus',0,95,'WHO TOLD YOU TO LOOK AT ME?!',CU(SV0[0],SV0[1],GD[0],GD[1],{h:1.72,d:1.4,fov:24}),{shake:.12,flash:'#ff2a2a',flashA:.5,snap:.3}),
  SV('sevirrus',0,96,'Mother held his banner. My own mother. She looked straight through me, like I was already dead.',CU(SV0[0],SV0[1],0,-6,{h:1.72,d:2.0,fov:24,side:-.4})),
  SV('sevirrus',0,97,'I can hear them. Every one I ever cut. They’re laughing now. Do you hear it? They are all LAUGHING.',[[2.2,1.2,-1.4],[1.8,1.3,-1.2],[0,1.7,0],[0,1.72,0],32],{shake:.05}),
  SV('sevirrus',0,98,'This crown was meant to make it quiet. Why is it so LOUD?',CU(SV0[0],SV0[1],0,-6,{h:1.72,d:1.6,fov:22})),
  SV('sevirrus',0,99,'I bled for this. I butchered for this. What MORE do you want from me?!',CU(SV0[0],SV0[1],0,-6,{h:1.72,d:2.4,fov:30}),{shake:.1,flash:'#ff2a2a',flashA:.35}),
  SV('sevirrus',0,100,'Father… when you looked at me… is this what you saw?',CU(SV0[0],SV0[1],0,-6,{h:1.72,d:1.3,fov:20}),{zoom:[22,17]}),
  SV('sevirrus',0,101,'No. No. NO. I am not weak. I am NOT WEAK!',CU(SV0[0],SV0[1],0,-6,{h:1.72,d:1.8,fov:28}),{shake:.12}),
  SV('sevirrus',0,102,'Let them come to Alphinos. Let them all come. I will paint these walls with every last Chompjak… and then it will finally be quiet.',[[0,1.5,-3.4],[0,1.6,-2.6],[0,1.7,0],[0,1.72,0],30],{hold:2.2})];
 const scene=SCN([['sevirrus',SV0[0],SV0[1],Math.PI],['chompy',GD[0],GD[1],Math.PI+.9]],{fx:STILL});
 return{cut,scene}})();

BATTLES.hakK={name:'THE BATTLE OF KESH',title:'The Battle of Kesh',when:'THE PLAIN OF KESH, ARIDAXX, 1790 A.D.',set:'kesh',clock:"30'00\"00",clockName:'Arixal’s reinforcements arrive in',place:'Kesh',
 blue:'The Emperor',red:'Arixal’s rebellion',lists:['The Emperor’s army','Arixal’s rebellion'],key:['Emperor Sevirrus','Arixal'],raceBeacons:1,
 units:[
  BCH({name:'Sevirrus',rank:'Emperor of the Chompy Empire',pos:[0,.70],lead:1,you:1,model:'sevirrus',morale:8,troops:1.3,officers:['Vexan','Orrik']}),
  SEV({name:'Zarkam',rank:'Officer of the Cult of Zark',pos:[-.20,.62],model:'cultist',morale:5,troops:1,officers:['Ilkar']}),
  SEV({name:'Almak',rank:'Officer of the Cult of Zark',pos:[.20,.62],model:'cultist',morale:5,troops:1}),
  SEV({name:'Tamix',rank:'Officer of the Cult of Zark',pos:[0,.52],model:'cultistf',morale:5,troops:.9}),
  BCH({name:'Talmax',rank:'Captain of the Imperial Guard',pos:[-.45,.48],model:'chompy',morale:4,troops:.9}),
  BCH({name:'Druna',rank:'Captain of the Imperial Guard',pos:[.45,.40],model:'chompyf',morale:4,troops:.85}),
  ICH({name:'Arixal Chompjak',rank:'Cousin of the Emperor',pos:[0,-.72],lead:1,model:'arixal',morale:8,troops:1.4,officers:['Suvri']}),
  ICH({name:'Hanaxa Chompjak',rank:'Mother of the Emperor',pos:[-.22,-.62],model:'hanaxa',morale:7,troops:1.1}),
  ICH({name:'Aniz Chompjak',rank:'Sister of the Emperor',pos:[.22,-.62],model:'aniz',morale:7,troops:1.1}),
  ICH({name:'Marshal Haplok',rank:'Marshal of the South',pos:[0,-.46],model:'chompy',morale:6,troops:1.1,officers:['Kelmak']}),
  ICH({name:'Brakk',rank:'Captain of the South',pos:[-.40,-.20],model:'chompy',morale:4,troops:.9}),
  ICH({name:'Ulvi',rank:'Captain of the South',pos:[.30,-.30],model:'chompyf',morale:4,troops:.85}),
  ICH({name:'Grosk',rank:'Captain of the South',pos:[-.10,-.05],model:'chompy',morale:4,troops:.85})],
 /* the forts of Kesh: Spire Fort is yours; Ashen Keep, the Crystal Bastion and the Southern Fort are Arixal's */
 beacons:[[.47,.33,1],[-.47,.11,0],[.43,-.08,0],[-.37,-.28,0],[-.22,.84,1],[.22,.84,1],[-.22,-.84,0],[.22,-.84,0]],
 victory:['Defeat Arixal Chompjak, your cousin.'],defeat:['Sevirrus falls.','Arixal’s reinforcements reach Kesh.'],
 bossWin:'Arixal Chompjak is beaten on the Plain of Kesh. His guard gets him onto a mount, and he rides away from you, whole.',
 intro:['Jakal Chompjak XVI is dead, and so is Damix. Hak sits on his father’s throne, and he still wears the mask. The Empire calls its new Emperor Sevirrus, and it is afraid of him.',
  'Not all of it. Arixal Chompjak, Hak’s cousin, has raised the south against him, and Hak’s own mother Hanaxa and his sister Aniz ride with him. They have taken three of the four forts on the Plain of Kesh.',
  'Take the forts back, break Marshal Haplok, and defeat Arixal before the rest of the south comes up the plain.'],
 gear:SEV_GEAR,
 open:[['Arixal Chompjak','For Kesh, and for Jakal! Chompjaks, with me!'],['Hanaxa Chompjak','I carried him once. I will not carry this.'],['you','Enough is enough.']],
 meet:{'Arixal Chompjak':'Cousin. Take off the mask. I want to see you when I do this.','Hanaxa Chompjak':'I know who you are. I knew the day they brought your father home.','Aniz Chompjak':'Brother. I used to hide behind you in the dark. Now look at you.'},
 voice:{'Enough is enough.':['sev_90',2.06,'sevirrus']},
 fall:{'Arixal Chompjak':'Fall back! Kesh will remember this!','Hanaxa Chompjak':'My son... what have they made of you...','Aniz Chompjak':'Brother... why...'},
 epitaph:{sevirrus:['Sevirrus falls on the Plain of Kesh, and Arixal Chompjak takes off his mask in front of the whole south.','Hanaxa looks at her son’s face for a long time. Then she turns her back on him.']},
 cardCam:{e:[[34,16,44],[26,12,34]],l:[0,4,-40]},cutMusic:'assets/music/hakK.mp3',
 scene:HAKK_CUT.scene,cut:HAKK_CUT.cut,after:HAKK_END.cut,afterScene:HAKK_END.scene};

/* ================= CHAPTER 3: THE BATTLE OF ALPHINOS. Alphinos, 1800 ================= */
/* the castle turned round (ALPHINOS_N): the keep is to the north, Sevirrus holds it. Arixal comes up from the south and Jazmak's host
   is camped under the western wall; they hate each other almost as much as they hate him, so it is a three-way battle */
const HAKD_CUT=(()=>{const SV0=[0,4],GD=[1.8,2.2],JZ=[-46,-78];
 const cut=[
  {d:4.4,hold:.2,cam:[[-8,8,-30],[-6,7,-25],[0,6,10],[0,5,12],44],wind:1.2,slam:{name:'ALPHINOS',rank:'Ten years later'}},
  SV('guard',0,142,'Majesty. Arixal Chompjak is at the southern gate, with what is left of the south behind him.',CU(GD[0],GD[1],SV0[0],SV0[1],{h:1.62,d:1.9})),
  SV('sevirrus',0,143,'Ten years. My cousin is nothing if not patient.',CU(SV0[0],SV0[1],0,-6,{h:1.72,d:2.0,fov:26})),
  SV('guard',0,144,'And Jazmak’s host is camped beneath the western wall. He has sworn to take your head, Majesty.',CU(GD[0],GD[1],SV0[0],SV0[1],{h:1.62,d:1.7,side:-.4})),
  SV('sevirrus',0,145,'For Damix. Of course. Fathers never forget.',CU(SV0[0],SV0[1],0,-6,{h:1.72,d:1.7,fov:24})),
  /* under the western wall: Jazmak, Jakal's brother, Damix's father, talking to his host */
  {d:2.6,hold:.05,cam:[[JZ[0]+10,6,JZ[1]+12],[JZ[0]+7,5,JZ[1]+9],[JZ[0],1.6,JZ[1]],[JZ[0],1.7,JZ[1]],44],wind:1.4},
  SV('jazmak',2,104,'The enemy is at Alphinos.',CUc(JZ[0],JZ[1],JZ[0]+3,JZ[1]+6,{h:1.66,fov:30}),{card:{name:'JAZMAK CHOMPJAK',rank:'Brother of Jakal XVI, father of Damix'}}),
  SV('jazmak',2,105,'That little bastard took his own father’s head and parked his arse on a dead man’s throne.',CUc(JZ[0],JZ[1],JZ[0]+3,JZ[1]+6,{h:1.66,d:2.0})),
  SV('jazmak',2,107,'He’s hiding behind my brother’s walls like a rat in a bloody drain. So we go down the drain.',CUc(JZ[0],JZ[1],JZ[0]-2,JZ[1]+6,{h:1.66,d:2.2,side:-.4})),
  SV('jazmak',2,108,'Sevirrus. Hak. Emperor. I don’t give a damn what he calls himself. He bleeds the same as the rest of us.',CUc(JZ[0],JZ[1],JZ[0]+3,JZ[1]+6,{h:1.66,d:1.7,fov:24})),
  SV('jazmak',2,109,'Sharpen everything you own. By tomorrow night I want that son of a bitch’s crown in the mud.',[[JZ[0]+1,1.0,JZ[1]+4],[JZ[0]+.8,1.2,JZ[1]+3.2],[JZ[0],1.8,JZ[1]],[JZ[0],1.8,JZ[1]],34],{shake:.05}),
  /* back at the keep */
  SV('sevirrus',0,146,'Open the gates. I will not wait for them inside my own house.',CU(SV0[0],SV0[1],0,-6,{h:1.72,d:2.2,fov:28})),
  SV('sevirrus',0,147,'Alphinos does not fall tonight.',CU(SV0[0],SV0[1],0,-6,{h:1.72,fov:32}),{men:1,hold:1.3,shake:.04})];
 const scene=SCN([['sevirrus',SV0[0],SV0[1],Math.PI],['chompy',GD[0],GD[1],Math.PI+2.3],...ROWS('chompy','chompyf',-1,{r:Math.PI,dir:-1}),
  ['jazmak',JZ[0],JZ[1],.5],...ROWS('chompy','chompyf',JZ[1]+5,{r:Math.PI+.5,dir:1,side:'y',x0:JZ[0]+3,n:4})],{local:1,fx:STILL});
 return{cut,scene}})();
/* after: the keep holds. Arixal and his mother are brought before the Emperor. He takes off the mask (from here he is Hak, in hakP),
   tells them what the Cult of Zark made of him, and asks for a cell */
const HAKD_END=(()=>{const HK=[0,3],HX=[-1.3,-1],AX=[1.4,-1.2],AZ=[-2.8,-.4];
 const cut=[
  {d:3.8,hold:.2,cam:[[6,4,-8],[5,3.4,-6],[0,1.2,1],[0,1.3,1.4],40],wind:1},
  RV('hakP',0,'sev_112',SEV_D[112],'Go on, then. Look at me. This is what the Emperor of Aridaxx comes to.',CUc(HK[0],HK[1],0,-6,{h:1.72,d:2.2,fov:26}),{by:'sevirrus',card:{name:'HAK CHOMPJAK',rank:'Sevirrus, without the mask'}}),
  RV('hakP',0,'sev_113',SEV_D[113],'You want to know why. All of you want to know why.',CUc(HK[0],HK[1],HX[0],HX[1],{h:1.72,d:1.9,fov:24}),{by:'sevirrus'}),
  RV('hakP',0,'sev_114',SEV_D[114],'The Cult of Zark. They found me years ago. They called me their Prince.',CUc(HK[0],HK[1],0,-6,{h:1.72,d:1.7,fov:24,side:-.4})),
  {by:'hanaxa',foe:1,d:3.2,say:'Hak...',cam:CUc(HX[0],HX[1],HK[0],HK[1],{h:1.48,d:1.6,fov:24})},
  RV('hakP',0,'sev_115',SEV_D[115],'Every word I spoke was theirs. Carax. My father. Damix. They told me what to do, and I did it.',CUc(HK[0],HK[1],0,-6,{h:1.72,d:1.6,fov:22})),
  RV('hakP',0,'sev_116',SEV_D[116],'I’m not asking you to forgive me. I don’t deserve it, and I wouldn’t want it.',CUc(HK[0],HK[1],AX[0],AX[1],{h:1.72,d:1.8,fov:24})),
  RV('hakP',0,'sev_117',SEV_D[117],'Let me do the time. Lock me in the deepest cell in Alphinos. I won’t fight you.',CUc(HK[0],HK[1],AX[0],AX[1],{h:1.72,d:1.5,fov:22})),
  {by:'arixal',foe:1,d:3.4,say:'Guards. Take the Emperor below.',cam:CUc(AX[0],AX[1],HK[0],HK[1],{h:1.74,d:1.8,fov:26})},
  RV('hakP',0,'sev_118',SEV_D[118],'And when I come out… I will find the Cult of Zark, and I will stop them. Every last one.',CUc(HK[0],HK[1],0,-6,{h:1.72,d:1.3,fov:20}),{zoom:[22,17]}),
  {by:'narr',foe:0,d:6.4,hold:1.6,say:'Hak Chompjak spent twenty-six years in the deepest cell in Alphinos. Arixal ruled in his place.',cam:[[0,9,-14],[0,11,-18],[0,4,8],[0,6,14],46]}];
 const scene=SCN([['hakP',HK[0],HK[1],Math.PI],['hanaxa',HX[0],HX[1],0],['arixal',AX[0],AX[1],-.2],['aniz',AZ[0],AZ[1],.4],['sevirrus',.9,3.6,Math.PI,{lie:1}],
  ...ROWS('chompy','chompyf',-4,{side:'r',n:4,rows:1})],{fx:STILL});
 return{cut,scene}})();
/* the mask on the ground beside him: the Sevirrus armour lies where he took it off (a body lying down reads as the cast-off plate from the
   camera's distance); the disciples will carry it out of the burning keep (Draven's Codex page) */

BATTLES.hakD={name:'THE BATTLE OF ALPHINOS',title:'The Battle of Alphinos',when:'ALPHINOS, ARIDAXX, 1800 A.D.',set:'alphinosN',clock:"30'00\"00",clockName:'The rebels storm the keep in',place:'Alphinos',
 blue:'The Emperor',red:'Arixal’s rebellion',yellow:'Jazmak’s host',lists:['The Emperor’s army','Arixal’s rebellion','Jazmak’s host'],key:['Emperor','Arixal','Jazmak'],raceBeacons:1,
 units:[
  BCH({name:'Sevirrus',rank:'Emperor of the Chompy Empire',pos:[0,.68],lead:1,you:1,model:'sevirrus',morale:8,troops:1.3,officers:['Vexan']}),
  SEV({name:'Zarkam',rank:'Officer of the Cult of Zark',pos:[-.20,.62],model:'cultist',morale:5,troops:1}),
  SEV({name:'Almak',rank:'Officer of the Cult of Zark',pos:[.20,.62],model:'cultist',morale:5,troops:1,officers:['Sezra']}),
  BCH({name:'Talmax',rank:'Captain of the Gate',pos:[0,.22],model:'chompy',morale:5,troops:1}),
  BCH({name:'Druna',rank:'Captain of the Imperial Guard',pos:[-.40,.42],model:'chompyf',morale:4,troops:.9}),
  BCH({name:'Orrik',rank:'Captain of the Imperial Guard',pos:[.40,.42],model:'chompy',morale:4,troops:.9}),
  ICH({name:'Arixal Chompjak',rank:'Cousin of the Emperor',pos:[0,-.80],lead:1,model:'arixal',morale:8,troops:1.4,officers:['Suvri']}),
  ICH({name:'Hanaxa Chompjak',rank:'Mother of the Emperor',pos:[.30,-.70],model:'hanaxa',morale:7,troops:1.1}),
  ICH({name:'Aniz Chompjak',rank:'Sister of the Emperor',pos:[-.20,-.66],model:'aniz',morale:7,troops:1.1}),
  ICH({name:'Marshal Haplok',rank:'Marshal of the South',pos:[.10,-.52],model:'chompy',morale:6,troops:1.1,officers:['Kelmak']}),
  YCH({name:'Jazmak Chompjak',rank:'Brother of Jakal XVI',pos:[-.62,-.42],lead:1,model:'jazmak',morale:8,troops:1.4,officers:['Grosk']}),
  YCH({name:'Brakk',rank:'Captain of Jazmak’s host',pos:[-.74,-.24],model:'chompy',morale:5,troops:1}),
  YCH({name:'Ulvi',rank:'Captain of Jazmak’s host',pos:[-.52,-.58],model:'chompyf',morale:5,troops:.95})],
 beacons:[[0,.60,1],[-.40,.42,1],[.40,.42,1],[-.62,.10,1],[.62,.10,1],[0,-.62,0],[.30,-.80,0],[-.30,-.80,0],[-.74,-.44,2],[-.62,-.64,2]],
 bosses:['Arixal Chompjak','Jazmak Chompjak'],bossWin:'Jazmak’s host is broken under the western wall and Arixal is beaten at the southern gate. Alphinos does not fall tonight.',
 victory:['Defeat Arixal Chompjak, your cousin, at the southern gate.','Defeat Jazmak Chompjak, your uncle, under the western wall.','The other two armies fight each other as well as you.'],
 defeat:['Sevirrus falls.','The rebels storm the keep.'],
 intro:['Ten years have passed since Kesh. Sevirrus has ruled the Chompy Empire through fear, and the Cult of Zark has ruled him. He hears the dead laughing at night.',
  'Arixal Chompjak is at the southern gate with what is left of the south, Hak’s mother and sister beside him. Jazmak, Jakal’s brother and Damix’s father, has camped his own host under the western wall. Neither will share the crown with the other.',
  'Hold the keep. Go out and break Jazmak’s host and Arixal’s rebellion before either of them storms Alphinos.'],
 gear:SEV_GEAR,
 open:[['Jazmak Chompjak','Sharpen everything you own. We go down the drain.'],['Arixal Chompjak','Alphinos, it is over. Open your gates.'],['you','Alphinos does not fall tonight.']],
 meet:{'Jazmak Chompjak':'You took my boy’s heart. I am taking your crown.','Arixal Chompjak':'Ten years, cousin. Take off the mask. I want to see you when I do this.','Hanaxa Chompjak':'I came to see what is left of my son. Show me.'},
 voice:{'Alphinos does not fall tonight.':['sev_147',2.93,'sevirrus']},
 fall:{'Jazmak Chompjak':'Damix... I tried, boy...','Arixal Chompjak':'Not again... not twice...'},
 epitaph:{sevirrus:['Sevirrus falls in the courtyard of Alphinos. Jazmak takes the mask, and the crown with it.','The keep burns. Somewhere below it, the last of the cult carries away the black plate.']},
 cardCam:{e:[[-30,18,-40],[-24,14,-32]],l:[0,10,50]},cutMusic:'assets/music/hakA.mp3',music:'hakA',
 scene:HAKD_CUT.scene,cut:HAKD_CUT.cut,after:HAKD_END.cut,afterScene:HAKD_END.scene};

/* ================= CHAPTER 4: RETURN TO CARAX. The fields of Carax, 1826 ================= */
/* out of his cell after twenty-six years, Hak goes back to where it started, with Arixal and Aniz. Not the Bastion's avenue: the ridges
   beyond it, where the settlers lived, and the shrine the Cult of Zark raised there. Zark is their high priest of destruction */
const HAKC_CUT=(()=>{const HK=[0,6],AX=[-1.9,6.6],AZ=[1.9,6.5],ZK=[0,-10];
 const cut=[
  {d:4.6,hold:.2,cam:[[6,6,24],[5,5,19],[0,6,-22],[0,7,-26],44],wind:1.5,slam:{name:'CARAX',rank:'Thirty-six years after the massacre'}},
  LINE('arixal',0,'Twenty-six years in a cell, cousin, and the first thing you ask for is a ship to Carax.',CUc(AX[0],AX[1],0,-6,{h:1.74}),{card:{name:'ARIXAL CHOMPJAK',rank:'Regent of the Chompy Empire'}}),
  LINE('hakP',0,'I made a promise in that throne room. I keep my promises now.',CUc(HK[0],HK[1],0,-6,{h:1.72}),{card:{name:'HAK CHOMPJAK',rank:'Out of his cell'}}),
  LINE('aniz',0,'The settlers’ domes are still standing. Nobody has lived in them since that night.',CUc(AZ[0],AZ[1],0,-6,{h:1.58})),
  LINE('hakP',0,'I know. I was there.',CUc(HK[0],HK[1],0,-6,{h:1.72,d:1.9,fov:22,side:-.4}),{hold:.9}),
  {d:2.4,hold:.05,cam:[[3,2.4,-3],[2.4,2.2,-4],[0,3,ZK[1]],[0,3.2,ZK[1]],40],shake:.1,flash:'#ff2a2a',flashA:.5,wind:2},
  LINE('zarkP',1,'My prince. You have come home.',CU(ZK[0],ZK[1],0,6,{h:3.1,d:4.2,fov:30}),{slam:{name:'ZARK',rank:'High Priest of Destruction'}}),
  LINE('hakP',0,'I am not your prince. I was a boy you poured poison into.',CUc(HK[0],HK[1],0,-6,{h:1.72,d:1.7,fov:22})),
  LINE('zarkP',1,'And you drank every drop. Carax remembers how you laughed.',CU(ZK[0],ZK[1],0,6,{h:3.1,d:3.4,fov:26}),{zoom:[30,22]}),
  LINE('hakP',0,'Then let Carax watch me finish it. Chompjaks, with me!',CUc(HK[0],HK[1],0,-6,{h:1.72,fov:30}),{men:1,hold:1.3,shake:.05})];
 const scene=SCN([['hakP',HK[0],HK[1],Math.PI],['arixal',AX[0],AX[1],Math.PI-.2],['aniz',AZ[0],AZ[1],Math.PI+.2],...ROWS('chompy','chompyf',9,{r:Math.PI,dir:1}),
  ['zark',ZK[0],ZK[1],0],...ROWS('cultist','cathalien',-14,{side:'r'})],{fx:STILL});
 return{cut,scene}})();
/* after: Zark is beaten, and looks into him. The core's light takes Hak's eyes */
const HAKC_END=(()=>{const HK=[0,2],AX=[-1.6,3.4],ZK=[0,-5];
 const cut=[
  {d:3.4,hold:.2,cam:[[5,3,7],[4,2.6,5],[0,2,-3],[0,2.2,-3.4],40],wind:1.6},
  LINE('zarkP',1,'You think you have won, little prince? Look at me. Look into the core.',CU(ZK[0],ZK[1],HK[0],HK[1],{h:3.1,d:3.6,fov:28})),
  {id:'burn',d:2.6,hold:.1,cam:CUc(HK[0],HK[1],ZK[0],ZK[1],{h:1.72,d:1.6,fov:22}),flash:'#ffffff',flashA:1,flashT:2.2,shake:.18},
  LINE('hakP',0,'My eyes... Arixal, I cannot see. I cannot see!',CUc(HK[0],HK[1],0,-6,{h:1.2,d:1.8,fov:26}),{shake:.06}),
  LINE('arixal',0,'I have you. Hold on to me. Hold on.',CUc(AX[0],AX[1],HK[0],HK[1],{h:1.5,d:1.7,fov:26})),
  {id:'gone',...LINE('zarkP',1,'Carax keeps what it takes. I will see you again, Sevirrus.',[[3,2.2,-1],[2.6,2.4,-1.6],[0,2.6,-5],[0,2.4,-6],36]),flash:'#ff2a2a',flashA:.6},
  LINE('hakP',0,'Then I will learn to rule without eyes. And when you come back, Zark, I will hear you coming.',CUc(HK[0],HK[1],0,-6,{h:1.2,d:1.5,fov:22}),{zoom:[24,18]}),
  {by:'narr',foe:0,d:6.6,hold:1.6,say:'Hak Chompjak came home to Janira Prime blind. In time the Empire forgave him, and crowned him Hak Chompjak V.',cam:[[0,10,14],[0,13,18],[0,3,-6],[0,5,-12],46]}];
 const T=SHOT_T(cut);
 const scene=SCN([['hakP',HK[0],HK[1],Math.PI,{grieve:[[0,0,0],[T.burn+.6,0,0],[T.burn+1.4,.55,.05],[T.gone,.55,0]]}],['arixal',AX[0],AX[1],Math.PI-.6],['aniz',2,3.6,Math.PI+.5],
  ['zark',ZK[0],ZK[1],0,{grieve:[[0,.35,0],[T.gone,.35,0]],run:[0,-30,T.gone+.4,T.gone+2.4]}]],{fx:STILL});
 return{cut,scene}})();

BATTLES.hakC={name:'RETURN TO CARAX',title:'Return to Carax',when:'THE FIELDS OF CARAX, UNDER SAGITTARIUS A*, 1826 A.D.',set:'caraxF',clock:"30'00\"00",clockName:'The rite of destruction is complete in',place:'Carax',
 blue:'The Chompy Empire',red:'The Cult of Zark',lists:['The Chompy Empire','The Cult of Zark'],key:['Chompy Empire','Cult of Zark'],raceBeacons:1,
 units:[
  BCH({name:'Hak Chompjak',rank:'Prince of the Chompjaks',pos:[0,.70],lead:1,you:1,model:'hakP',morale:7,troops:1.1,officers:['Brannix']}),
  BCH({name:'Arixal Chompjak',rank:'Regent of the Chompy Empire',pos:[-.15,.64],model:'arixal',morale:8,troops:1.3,officers:['Suvri']}),
  BCH({name:'Aniz Chompjak',rank:'Sister of the Prince',pos:[.15,.64],model:'aniz',morale:7,troops:1.1}),
  BCH({name:'Marshal Haplok',rank:'Marshal of the Chompy Empire',pos:[0,.55],model:'chompy',morale:6,troops:1.1,officers:['Kelmak']}),
  BCH({name:'Oska',rank:'Captain of the Chompy Empire',pos:[-.40,.45],model:'chompyf',morale:4,troops:.9}),
  BCH({name:'Talmax',rank:'Captain of the Chompy Empire',pos:[.40,.40],model:'chompy',morale:4,troops:.9}),
  {side:'r',army:'cult',name:'Zark',rank:'High Priest of Destruction',pos:[0,-.62],lead:1,model:'zark',morale:9,troops:1.8,officers:['Herald of Zark']},
  CULT({name:'Zarkam',rank:'Officer of the Cult of Zark',pos:[-.36,-.30],morale:6,troops:1.1,officers:['Ilkar']}),
  CULT({name:'Almak',rank:'Officer of the Cult of Zark',pos:[.36,-.36],morale:6,troops:1.1}),
  CULT({name:'Tamix',rank:'Officer of the Cult of Zark',pos:[-.56,-.30],model:'cultistf',morale:5,troops:1,officers:['Sezra']}),
  {side:'r',army:'cult',name:'Spawn of the Core',rank:'Brood of Zark',pos:[-.20,-.10],model:'cathalien',race:'catharsis',morale:5,troops:1.2,officers:[]},
  {side:'r',army:'cult',name:'Spawn of the Ridge',rank:'Brood of Zark',pos:[.30,0],model:'cathalien',race:'catharsis',morale:5,troops:1.1,officers:[]}],
 beacons:[[-.22,.82,1],[.22,.82,1],[-.30,.10,0],[.44,.20,0],[.36,-.04,0],[-.56,-.30,0],[0,-.46,0]],
 victory:['Defeat Zark, High Priest of Destruction.'],defeat:['Hak Chompjak falls.','The Cult of Zark completes its rite.'],
 bossWin:'Zark, High Priest of Destruction, goes down on one knee before his shrine. The Cult of Zark breaks and runs for the ridges.',
 intro:['Twenty-six years in the deepest cell in Alphinos. Hak Chompjak came out of it without a crown and without a mask, and asked his cousin Arixal, who rules as regent, for one thing: a ship to Carax.',
  'The Cult of Zark never left. Its shrine stands on the fields beyond the Bastion, on the ridges where the settlers lived, and Zark, its high priest of destruction, is preparing a rite there that will burn Carax to glass.',
  'Land with Arixal and Aniz, cross the fields, break the cult, and defeat Zark at his shrine. Hak swore he would stop them. Every last one.'],
 gear:HAKP_GEAR,
 open:[['Zark','My prince has come home. Bring him to me.'],['Arixal Chompjak','Stay beside me, cousin. I am not losing you twice.'],['you','For Carax, and for every one I owe.']],
 meet:{'Zark':['My prince. You have come home to Carax.','Kneel, and I will give you back everything they took from you.'],'Zarkam':'Our prince, in a prisoner’s rags. What did they do to you?','Herald of Zark':'You are too late. You were always too late.'},
 fall:{'Zark':'This... changes... nothing...'},
 epitaph:{hakP:['Hak Chompjak falls on the fields of Carax, a few hundred metres from where Sevirrus was born.','The rite of destruction is completed. Carax burns to glass, and the cult goes home singing.']},
 cardCam:{e:[[30,20,40],[24,16,32]],l:[0,8,-50]},cutMusic:'assets/music/hakC.mp3',
 scene:HAKC_CUT.scene,cut:HAKC_CUT.cut,after:HAKC_END.cut,afterScene:HAKC_END.scene};

/* ================= CHAPTER 5: THE BATTLE OF TIMPUR. Timpur Prime, 2000 ================= */
const HAKT_CUT=(()=>{const HK=[0,6],VS=[1.9,6.6],TM=[0,-8];
 const cut=[
  {d:4.6,hold:.2,cam:[[8,7,26],[6,6,21],[0,6,-30],[0,7,-34],44],wind:1.1,slam:{name:'TIMPUR PRIME',rank:'The far edge of the galaxy'}},
  LINE('timpur',1,'Emperor. You have crossed the whole galaxy to stand in my square. And you cannot even see it.',CU(TM[0],TM[1],0,6,{h:1.8}),{card:{name:'TIMPUR IV',rank:'First Consul of the Republic of Timpur'}}),
  LINE('hak',0,'I do not need to see Timpur, Consul. I can hear it. Your soldiers are afraid.',CU(HK[0],HK[1],0,-6,{h:1.74}),{card:HAK_CARD}),
  LINE('vishara',0,'Your kings swore an oath to Shakhak Chompjak. Your crown remembers it, Consul, even if your senate does not.',CU(VS[0],VS[1],0,-6,{h:1.68}),{card:{name:'VISHARA ERISCONOS',rank:'Matriarch of Eris'}}),
  LINE('timpur',1,'The kings of Timpur gave up the throne. The Republic kept the crown. We keep our own oaths now.',CU(TM[0],TM[1],0,6,{h:1.8,side:-.4,d:2.2})),
  LINE('hak',0,'Then keep this one: when this is over, you will still be wearing it.',CU(HK[0],HK[1],0,-6,{h:1.74,d:2.0,fov:22})),
  RV('hak',0,'hak_1',2.35,'Then let us see who listens.',CU(HK[0],HK[1],0,-6,{h:1.74,fov:30}),{men:1,hold:1.3})];
 const scene=SCN([['hak',HK[0],HK[1],Math.PI],['vishara',VS[0],VS[1],Math.PI+.2],...ROWS('chompy','chompyf',9,{r:Math.PI,dir:1}),['timpur',TM[0],TM[1],0],...ROWS('tared','tared',-11,{side:'r'})],{fx:STILL});
 return{cut,scene}})();
const HAKT_END=(()=>{const HK=[0,2],VS=[1.8,2.6],TM=[0,-2.6];
 const cut=[
  {d:3.4,hold:.2,cam:[[5,3,7],[4,2.6,5],[0,1.3,-1],[0,1.4,-1.4],40],wind:.9},
  LINE('timpur',1,'Enough. Republic Guard, lower your weapons.',CU(TM[0],TM[1],HK[0],HK[1],{h:1.78,d:1.8})),
  LINE('timpur',1,'You could have burned the Senate, Emperor. Why is it still standing?',CU(TM[0],TM[1],HK[0],HK[1],{h:1.78,d:1.6,side:-.4})),
  LINE('hak',0,'Because I was a monster once, Consul, and I know how little it builds. Keep your senate. Keep your crown.',CU(HK[0],HK[1],TM[0],TM[1],{h:1.74,d:1.9,fov:24})),
  LINE('hak',0,'Aridaxx decides your wars and your treaties. Everything else is yours.',CU(HK[0],HK[1],TM[0],TM[1],{h:1.74,d:1.6,fov:22})),
  LINE('timpur',1,'Then Timpur answers to Aridaxx. When you call, Emperor, my soldiers will come. I will come with them.',CU(TM[0],TM[1],HK[0],HK[1],{h:1.78,d:1.5,fov:22})),
  RV('vishara',0,'vishara_5',1.8,'An oath is kept.',CU(VS[0],VS[1],TM[0],TM[1],{h:1.68,d:1.8,fov:24}),{hold:1.6})];
 const scene=SCN([['hak',HK[0],HK[1],Math.PI],['vishara',VS[0],VS[1],Math.PI+.5],['timpur',TM[0],TM[1],0,{grieve:[[0,.3,0]]}],...ROWS('tared','tared',-6,{side:'r',n:4,rows:1})],{fx:STILL});
 return{cut,scene}})();

BATTLES.hakT={name:'THE BATTLE OF TIMPUR',title:'The Battle of Timpur',when:'TIMPUR PRIME, THE REPUBLIC OF TIMPUR, 2000 A.D.',set:'timpur',clock:"30'00\"00",clockName:'The Republic’s fleet comes home in',place:'Timpur Prime',
 blue:'The Chompy Empire',red:'The Republic of Timpur',lists:['The Chompy Empire','The Republic of Timpur'],key:['Chompy Empire','Republic of Timpur'],raceBeacons:1,
 units:[
  BCH({name:'Hak Chompjak V',rank:'Emperor of the Chompy Empire',pos:[0,.72],lead:1,you:1,model:'hak',morale:8,troops:1.3,officers:['Kiv Chompjak','Zhar Chompjak','Ulma Chompjak']}),
  {side:'b',army:'eris',name:'Vishara Erisconos',rank:'Matriarch of Eris',pos:[.18,.66],model:'vishara',morale:8,troops:1.1,officers:['Corvane Ithe','Isolde Vrenn']},
  BCH({name:'Brannix',rank:'Captain of the Chompy Empire',pos:[-.35,.45],model:'chompy',morale:5,troops:1}),
  BCH({name:'Oska',rank:'Captain of the Chompy Empire',pos:[.35,.45],model:'chompyf',morale:5,troops:.95}),
  TIMP({side:'r',name:'Timpur IV',rank:'First Consul of the Republic of Timpur',pos:[0,-.58],lead:1,morale:8,troops:1.4,officers:['Legate Isharo','Legate Veyren']}),
  TIMP({side:'r',name:'Aurel Thane',rank:'General of the Republic',pos:[-.26,.20],model:'tared',morale:5,troops:1}),
  TIMP({side:'r',name:'Tribune Kassial',rank:'Tribune of the Republic Guard',pos:[-.24,-.20],model:'tared',morale:5,troops:1}),
  TIMP({side:'r',name:'Tribune Omeyra',rank:'Tribune of the Republic Guard',pos:[.24,-.20],model:'tared',morale:5,troops:1}),
  TIMP({side:'r',name:'Seluth',rank:'Captain of the Senate Guard',pos:[0,-.38],model:'tared',morale:5,troops:.95})],
 beacons:[[-.30,.84,1],[.30,.84,1],[-.68,.24,0],[.68,.16,0],[-.62,-.30,0],[.62,-.34,0],[0,-.48,0]],
 victory:['Defeat Timpur IV, First Consul of the Republic of Timpur.'],defeat:['Hak Chompjak V falls.','The Republic’s fleet comes home.'],
 bossWin:'Timpur IV, First Consul of the Republic, kneels on the steps of the Senate. The Republic Guard lowers its weapons.',
 intro:['Hak Chompjak V has ruled the Chompy Empire blind for a hundred years. He has sworn that the Chompy worlds will never be divided again.',
  'The Republic of Timpur lies at the far edge of the galaxy, beyond Janira Proxima. Its ships are Chompy-built and its traders are Chompy traders, but its senate has voted to answer to no one, and its First Consul, Timpur IV, has closed every port to Aridaxx.',
  'Hak has come in person, with Vishara Erisconos at his side. Land on the parade ground, cross the canal, march down the Consul’s Way, and defeat the First Consul before the Republic’s fleet comes home.'],
 gear:HAK_GEAR,
 open:[['Timpur IV','The Republic holds. Guard, with me.'],['Vishara Erisconos','Eris keeps its oaths. Let us begin.'],['you','Then let us see who listens.']],
 meet:{'Timpur IV':'Emperor. You crossed the whole galaxy to stand in my square, and you cannot even see it.','Aurel Thane':'The Republic answers to no one. Not even you.'},
 fall:{'Timpur IV':'The crown... is heavier than I thought...'},
 epitaph:{hak:['Hak Chompjak V falls on the Consul’s Way, a whole galaxy from home.','The Republic of Timpur keeps its ports closed, and the Chompy worlds stay divided.']},
 cardCam:{e:[[30,18,44],[24,14,36]],l:[0,10,-50]},
 scene:HAKT_CUT.scene,cut:HAKT_CUT.cut,after:HAKT_END.cut,afterScene:HAKT_END.scene};

/* ================= CHAPTERS 6 TO 9: the Wanderer's battles of 2125, with Hak, Vishara and Timpur IV ================= */
/* Hak as the player; Vishara and Timpur IV with him (each as their own unit), the Republic's soldiers under the First Consul */
const HAKV=(o={})=>({side:'b',army:'eris',name:'Vishara Erisconos',rank:'Matriarch of Eris',model:'vishara',morale:7,troops:.9,officers:[],...o});
const HAKTI=(o={})=>({side:'b',army:'timpur',race:'timpur',name:'Timpur IV',rank:'First Consul of the Republic of Timpur',model:'timpur',morale:7,troops:1,officers:['Legate Isharo'],...o});
const HAKU=(o={})=>({side:'b',army:'chompy',race:'chompy',name:'Hak Chompjak V',rank:'Emperor of the Chompy Empire',model:'hak',morale:7,troops:1,officers:[],you:1,...o});
const near=(R,at,dx,dz)=>{const u=R.units.find(u=>u.name===at);return[u.pos[0]+dx,u.pos[1]+dz]};

/* Chapter 6: The Martian on Mars. Hak has called every channel in Sol for the wanderer; on Mars, he finds them */
BATTLES.marsH=(R=>({...R,cast:[...R.cast,'hak','vishara','timpur','tared'],raceBeacons:0,
 units:[...R.units.map(u=>({...u,you:0})),HAKU({sub:'The Wanderer',pos:near(R,'The Wanderer',.08,.06),officers:['Kiv Chompjak']}),
  HAKV({sub:'Hak Chompjak V',pos:near(R,'The Wanderer',-.12,.10)}),HAKTI({sub:'Hak Chompjak V',pos:near(R,'The Wanderer',.20,.08)})],
 gear:HAK_GEAR,meet:{},victory:['Defeat General Malia de Toro.'],defeat:['Hak Chompjak V falls.','The legions take the summit.'],
 intro:['Something came out of the Antarctic ice this spring, and Terra Imperia wanted it badly enough to kill for it. Hak Chompjak V has called every channel in Sol looking for the wanderer.',
  'He has found them on Mars, at the summit of Olympus Mons, with a craftsman called Khazglar. He has brought Vishara Erisconos, who has left Eris to keep an old oath to his house, and Timpur IV, First Consul of the Republic, who answered his call with the Republic’s soldiers.',
  'Hawthorne has followed the wanderer here. Malia de Toro is leading his legions up the mountain. Hold the summit, and break her before the legions take it.'],
 open:[['Malia de Toro','Landing formations, advance. We take the summit on schedule.'],['Khazglar','Up here, they will find nothing but my hammer.'],['you','Then let us see who listens.']],
 epitaph:{hak:['Hak Chompjak V falls on the summit of Olympus Mons, a long way from Aridaxx.','The legions take the summit. Terra Imperia has the wanderer, and an Emperor besides.']},
 scene:[...R.scene,['hak',-3.4,-3.0,.3],['vishara',-5,-3.4,.35],['timpur',3.6,-3.2,-.3]],
 cut:BEFORE_LAST(R.cut,LINE('hak',0,'Wanderer. I have called every channel in Sol for you. Stand with me, and let Terra Imperia come.',CU(-3.4,-3.0,0,6,{h:1.74}),{card:HAK_CARD}),
  LINE('timpur',0,'The Republic of Timpur answers its Emperor. Guard, to the summit!',CU(3.6,-3.2,0,6,{h:1.8}),{card:{name:'TIMPUR IV',rank:'First Consul of the Republic of Timpur'}}))}))(BATTLES.mars);

/* Chapter 7: The Siege of Janira Prime. Hak's own battle at Karribassa, as he fought it */
BATTLES.janiraH=(R=>({...R,name:'THE SIEGE OF JANIRA PRIME',title:'The Siege of Janira Prime',cast:[...R.cast,'vishara','timpur','tared'],
 units:R.units.map(u=>u.name==='Hak Chompjak V'?{...u,you:1,sends:0,army:'chompy',race:'chompy'}:u.you?{...u,you:0}:u)
  .concat([HAKV({you:0,sub:'Hak Chompjak V',pos:[.24,.74],officers:['Corvane Ithe']}),HAKTI({sub:'Hak Chompjak V',pos:[-.06,.78]})]),
 gear:HAK_GEAR,meet:{'Croxian Mascar':'Emperor. You should have stayed in the dark.','Malia de Toro':'Emperor Hak. Three centuries of listening. Hear this: my guns are already aimed.'},
 defeat:['Hak Chompjak V falls.','The blockade closes around Karribassa.'],
 intro:['Terra Imperia has blockaded Janira Prime, where you were born, and occupied Karribassa, your window on Sol. Your guard has rallied at the refuge north of the palace, led by Kiv, Zhar and Ulma, the sons of your cousin Arixal.',
  'The wanderer has come to fight under you. So have Vishara Erisconos and Timpur IV, with the Republic’s soldiers.',
  'Croxian Mascar and Malia de Toro hold the Imperial forecourt together. Cross the canal bridges, take the forecourt, and defeat them both.'],
 open:[['you','Karribassa, with me! We take back the forecourt.'],['Croxian Mascar','Hold the forecourt. Nobody crosses the canal.'],['Timpur IV','Timpur is here, Emperor.']],
 voice:{'Karribassa, with me! We take back the forecourt.':['hak_ch5_1',4.28,'hak']},
 epitaph:{hak:['Hak Chompjak V falls in the forecourt of Karribassa, on the world where he was born.','The blockade closes. The refuge goes dark, and the Chompy Empire has lost its Emperor.']},
 scene:[...R.scene,['vishara',4.1,5.4,Math.PI+.4],['timpur',-3.9,5.4,Math.PI-.3]],
 cut:BEFORE_LAST(R.cut,LINE('vishara',0,'Your ancestor stood beside me once, Hak. I will not watch Terra Imperia take his house.',CU(4.1,5.4,0,-5,{h:1.68}),{card:{name:'VISHARA ERISCONOS',rank:'Matriarch of Eris'}}))}))(BATTLES.janira);

/* Chapter 8: The Erisian Restoration. Eris is the Chompy Empire's puppet state; its Emperor comes to put its Matriarch back on her throne */
BATTLES.erisH=(R=>({...R,cast:[...R.cast,'hak','timpur','tared','chompy','chompyf'],
 units:[...R.units.map(u=>({...u,you:0})),HAKU({sub:'The Wanderer',pos:near(R,'The Wanderer',-.10,.06),officers:['Kiv Chompjak','Zhar Chompjak']}),HAKTI({sub:'Hak Chompjak V',pos:near(R,'The Wanderer',-.28,.04)})],
 gear:HAK_GEAR,meet:{'Alexia Erisconos':'Emperor. Eris was never yours to give back. I took it from my sister, and I will keep it from you.'},
 victory:['Defeat Alexia Erisconos.'],defeat:['Hak Chompjak V falls.','The citadel locks down with Alexia inside.'],
 intro:['Janira Prime is free. While Vishara Erisconos was away keeping her oath to your house, her sister Alexia sealed the citadel of Eris and called herself queen, with Terra Imperia’s blessing.',
  'Eris answers to Aridaxx. Its wars are yours to decide, and you have decided this one. Vishara has come home with the Erisian Resistance and her sister Nyrexia; you have come with her, with Timpur IV and the wanderer.',
  'Take the approach to the citadel, break Alexia’s court, and put the Matriarch back on her throne.'],
 open:[['Vishara Erisconos','Eris keeps its oaths. Today, I keep mine.'],['Alexia Erisconos','Eris bows to me now. So will you.'],['you','Then let us see who listens.']],
 epitaph:{hak:['Hak Chompjak V falls in the snow below the citadel. Alexia keeps her stolen crown.','The citadel locks down. Eris stays Alexia’s, and the Chompy Empire loses its oldest friend.']},
 scene:[...R.scene,['hak',3.7,5.1,Math.PI+.35],['timpur',-3.6,5.2,Math.PI-.35]],
 cut:BEFORE_LAST(R.cut,LINE('hak',0,'Alexia. Eris answers to Aridaxx, and Aridaxx has one Matriarch of Eris. Step down.',CU(3.7,5.1,0,-5,{h:1.74}),{card:HAK_CARD}))}))(BATTLES.eris);

/* Chapter 9: The Imperarch is Dead. Everyone Hawthorne ever wronged, on Mercury */
BATTLES.mercuryH=(R=>({...R,cast:[...new Set([...R.cast,'hak','vishara','timpur','tared'])],
 units:R.units.map(u=>u.name==='Hak Chompjak V'?{...u,you:1,army:'chompy',race:'chompy',pos:[-.24,.62]}:{...u,you:0}).concat([HAKTI({sub:'Hak Chompjak V',pos:[-.38,.56]})]),
 gear:HAK_GEAR,meet:{'Thomas Hawthorne':['Emperor Chompjak. No xeno came when London burned.','Do not pretend to care for Earth now.']},
 victory:['Defeat Thomas Hawthorne, Grand Imperarch of Terra Imperia.'],defeat:['Hak Chompjak V falls.','Hawthorne escapes Mercury.'],
 intro:['Eris has its Matriarch again. Thomas Hawthorne has lost the Earth and commands what is left of Terra Imperia from a bunker in the Caloris Basin, under the biggest sun in Sol.',
  'The wanderer has gathered every enemy Hawthorne ever made: Darius Ancin and the Federation, Vishara Erisconos, the wanderer’s crew, and you, with Timpur IV and the Republic’s soldiers.',
  'Cross the lava fields, break the Praetorians, and bring down the Grand Imperarch.'],
 open:[...R.open,['you','Then let us see who listens.']],
 epitaph:{hak:['Hak Chompjak V falls on Mercury. Hawthorne steps over the Emperor and goes back to his war.','Hawthorne’s shuttle lifts off from the Caloris Basin. The Imperarch will rule another day.']},
 scene:[...R.scene,['hak',-3.6,5.0,Math.PI-.3],['timpur',-5.2,5.6,Math.PI-.4]],
 cut:[...R.cut.slice(0,-1),LINE('hak',0,'Thomas. You say no xeno came when London burned. I am here now. Listen to me, while you still can.',CU(-3.6,5.0,0,-5,{h:1.74}),{card:HAK_CARD}),R.cut[R.cut.length-1]],
 after:null,afterScene:null}))(BATTLES.mercury);

/* ================= CHAPTER 10: THE BATTLE OF CARAX. The Bastion of Carax, 2127 ================= */
/* the Chompy Empire against the Catharsis, on the Bastion's avenue: Zark has come back out of the core, three hundred years after he took
   Hak's eyes, with Draven in the Sevirrus armour and Hawthorne, whom he raised. The lines Zark, Hak and Draven recorded for The Siege of Carax
   (carax_10 to carax_14) are said here too */
const HAKX_CUT=(()=>{const HK=[0,6],VS=[2,6.6],TM=[-2,6.6],ZK=[0,-8],DV=[-2.4,-6.4],TH=[2.4,-6.6];
 const cut=[
  {d:4.4,hold:.2,cam:[[7,9,30],[5,7,24],[0,10,-40],[0,8,-44],46],wind:1.6,flash:'#ff2a2a',flashA:.35,slam:{name:'CARAX',rank:'The Bastion, under the black sun'}},
  RV('zark',1,'carax_10',2.77,'Hello again, Sevirrus.',CU(ZK[0],ZK[1],0,6,{h:3.2,d:4.4,fov:30}),{slam:{name:'LORD ZARK',rank:'The Prime Evil'}}),
  RV('hak',0,'carax_11',3.71,'Shut up, Zark. That name stays buried.',CU(HK[0],HK[1],0,-6,{h:1.74,d:1.9,fov:24}),{shake:.05,card:HAK_CARD}),
  RV('draven',1,'carax_12',7.89,'Buried? You threw it away. My prince never knelt to anyone. You knelt to everyone.',CU(DV[0],DV[1],0,6,{h:1.62,d:2.8}),{card:{name:'DRAVEN',rank:'Disciple of Sevirrus'}}),
  RV('hak',0,'carax_13',4.91,'Watch your tongue, disciple. That is my armour you are wearing.',CU(HK[0],HK[1],DV[0],DV[1],{h:1.74,d:1.8,fov:24})),
  RV('draven',1,'carax_14',2.51,'No. It is his.',CU(DV[0],DV[1],HK[0],HK[1],{h:1.62,d:1.6,fov:22}),{zoom:[26,18]}),
  LINE('hak',0,'It was mine. I took it off at Alphinos, and I have never once wanted it back.',CU(HK[0],HK[1],DV[0],DV[1],{h:1.74,d:1.6,fov:22})),
  LINE('hawthorneC',1,'The Emperor who listens. Listen to this, then: the chain did not die with me.',CU(TH[0],TH[1],0,6,{h:2.25,d:4.0,fov:34,side:-.6}),{card:{name:'THOMAS HAWTHORNE',rank:'Of the Catharsis'}}),
  LINE('timpur',0,'Emperor, the broods are coming down the avenue.',CU(TM[0],TM[1],0,-6,{h:1.8})),
  RV('vishara',0,'vishara_1',3.79,'Eris keeps its oaths. Let us begin.',CU(VS[0],VS[1],0,-6,{h:1.68})),
  LINE('hak',0,'Carax took my eyes. Today it gives me back my name. Chompy Empire! Timpur! Eris! With me!',CU(HK[0],HK[1],0,-6,{h:1.74,fov:30}),{men:1,hold:1.3,shake:.06,flash:'#ffd84a',flashA:.3})];
 const scene=SCN([['hak',HK[0],HK[1],Math.PI],['vishara',VS[0],VS[1],Math.PI+.2],['timpur',TM[0],TM[1],Math.PI-.2],...ROWS('chompy','chompyf',9.4,{r:Math.PI,dir:1}),...ROWS('tared','erisian',13,{r:Math.PI,dir:1,n:4,rows:1}),
  ['zark',ZK[0],ZK[1],0],['draven',DV[0],DV[1],.2],['hawthorneC',TH[0],TH[1],-.2],...ROWS('cathalien','cathalien',-12,{side:'r'})],{fx:STILL});
 return{cut,scene}})();
/* after: Zark beaten on the Bastion's steps. Hak gives him nothing, and takes back his name */
const HAKX_END=(()=>{const HK=[0,1.6],VS=[1.9,2.4],TM=[-1.9,2.5],ZK=[0,-4.4],DV=[-2.6,-2.6];
 const cut=[
  {d:3.6,hold:.2,cam:[[6,4,8],[5,3.6,6],[0,2,-3],[0,2.2,-3.4],40],wind:1.3},
  LINE('zark',1,'Twice now. Twice you have stood in my way at Carax, little prince.',CU(ZK[0],ZK[1],HK[0],HK[1],{h:2.95,d:4.2,fov:30})),
  LINE('hak',0,'The first time, you took my eyes. This time I came to take something back.',CU(HK[0],HK[1],ZK[0],ZK[1],{h:1.74,d:1.9,fov:24})),
  LINE('zark',1,'And what is that?',CU(ZK[0],ZK[1],HK[0],HK[1],{h:2.95,d:3.6,fov:26})),
  LINE('hak',0,'My name. Not Sevirrus. Not your prince. Hak Chompjak, Emperor of the Chompy Empire.',CU(HK[0],HK[1],ZK[0],ZK[1],{h:1.74,d:1.6,fov:22}),{zoom:[24,19]}),
  LINE('timpur',0,'Timpur sits at the very edge of your maps, Zark. You never once looked our way. That was your last mistake.',CU(TM[0],TM[1],ZK[0],ZK[1],{h:1.8,d:1.9})),
  {id:'gone',...LINE('zark',1,'This changes... nothing...',[[3,2.6,-1],[2.6,2.8,-1.6],[0,2.4,-4.4],[0,2.6,-6],36]),flash:'#ff2a2a',flashA:.6,shake:.1},
  LINE('draven',1,'Then who have I been kneeling to, all these years?',CU(DV[0],DV[1],HK[0],HK[1],{h:1.52,d:1.7,fov:26})),
  LINE('hak',0,'A mask, Draven. Take it off. It is heavy, and it was never worth carrying.',CU(HK[0],HK[1],DV[0],DV[1],{h:1.74,d:1.6,fov:22})),
  LINE('vishara',0,'The Catharsis has gone back into the dark, Hak. Carax is quiet.',CU(VS[0],VS[1],HK[0],HK[1],{h:1.68,d:1.9})),
  RV('hak',0,'hak_7',3.79,'Let the field fall quiet. It is over.',[[0,1.7,4.6],[0,2.2,6.4],[0,1.7,1.6],[0,1.9,-6],34],{hold:2.2})];
 const T=SHOT_T(cut);
 const scene=SCN([['hak',HK[0],HK[1],Math.PI],['vishara',VS[0],VS[1],Math.PI+.4],['timpur',TM[0],TM[1],Math.PI-.4],['zark',ZK[0],ZK[1],0,{grieve:[[0,.4,0],[T.gone,.4,0]],run:[0,-40,T.gone+.3,T.gone+2.2]}],
  ['draven',DV[0],DV[1],.5,{grieve:[[0,.35,0]]}],...ROWS('chompy','chompyf',4.6,{r:Math.PI,dir:1,n:4,rows:1})],{fx:STILL});
 return{cut,scene}})();

BATTLES.caraxH={name:'THE BATTLE OF CARAX',title:'The Battle of Carax',when:'THE BASTION OF CARAX, ORBITING SAGITTARIUS A*, 2127 A.D.',set:'carax',clock:"30'00\"00",clockName:'The Catharsis drags Carax into the core in',place:'Carax',
 blue:'The Chompy Empire',red:'The Catharsis',lists:['The Chompy Empire','The Catharsis'],key:['Chompy Empire','Catharsis'],raceBeacons:1,
 units:[
  BCH({name:'Hak Chompjak V',rank:'Emperor of the Chompy Empire',pos:[0,.66],lead:1,you:1,model:'hak',morale:8,troops:1.4,officers:['Kiv Chompjak','Zhar Chompjak','Ulma Chompjak']}),
  HAKV({you:0,pos:[.20,.60],morale:8,troops:1.1,officers:['Corvane Ithe','Isolde Vrenn']}),
  HAKTI({pos:[-.20,.60],morale:8,troops:1.2,officers:['Legate Isharo','Legate Veyren']}),
  BCH({name:'Brannix',rank:'Captain of the Chompy Empire',pos:[-.40,.40],model:'chompy',morale:5,troops:1}),
  BCH({name:'Oska',rank:'Captain of the Chompy Empire',pos:[.40,.40],model:'chompyf',morale:5,troops:1}),
  TIMP({side:'b',name:'Tribune Kassial',rank:'Tribune of the Republic Guard',pos:[-.60,.30],model:'tared',morale:5,troops:1}),
  {...CATH({name:'Lord Zark',rank:'The Prime Evil',pos:[0,-.62],lead:1,model:'zark',morale:9,troops:2.2,officers:['Brood of Xonexi','Brood of the Core']}),side:'r'},
  {...CATH({name:'Draven',rank:'Disciple of Sevirrus',pos:[-.20,-.44],model:'draven',morale:7,troops:1.4}),side:'r'},
  {...CATH({name:'Thomas Hawthorne',rank:'Of the Catharsis',pos:[.22,-.46],model:'hawthorneC',star:1,morale:8,troops:1.5}),side:'r'},
  {...CATH({name:'Brood of Ulmira',rank:'Catharsis Broodlord',pos:[-.46,-.12],morale:6,troops:1.4}),side:'r'},
  {...CATH({name:'Brood of Tallax',rank:'Catharsis Broodlord',pos:[.40,-.20],morale:6,troops:1.4}),side:'r'},
  {...CATH({name:'Brood of the Hollow',rank:'Catharsis Spawn',pos:[-.20,.06],morale:5,troops:1.2}),side:'r'},
  {...CATH({name:'Brood of the Black Sun',rank:'Catharsis Spawn',pos:[.24,.10],morale:5,troops:1.2}),side:'r'}],
 beacons:[[-.40,-.48,0],[.36,-.50,0],[0,-.80,0],[.62,.20,0],[.70,-.26,0],[-.30,.80,1],[.30,.80,1],[-.70,.30,1]],
 bosses:['Draven','Thomas Hawthorne','Lord Zark'],
 bossWin:'Lord Zark is thrown down the steps of the Bastion, and the Catharsis goes back into the core. Carax belongs to the Chompy Empire.',
 victory:['Defeat Draven, who wears the Sevirrus armour.','Defeat Thomas Hawthorne of the Catharsis.','Defeat Lord Zark, the Prime Evil.'],
 defeat:['Hak Chompjak V falls.','The Catharsis drags Carax into the core.'],
 intro:['Three hundred years ago, on Carax, Zark looked into Hak Chompjak and took his eyes. Hak has his sight back now, the gift of humanity. Zark is back too.',
  'Lord Zark, the Prime Evil, has come out of the core with the Catharsis and taken the Bastion of Carax. Thomas Hawthorne, whom he raised off Mercury, stands beside him, and so does Draven, master of the Disciples of Sevirrus, in the armour Hak took off at Alphinos.',
  'The Chompy Empire has come to Carax with everything it has: the sons of Arixal, Vishara Erisconos and the oathsworn of Eris, Timpur IV and the Republic’s soldiers. Land at the spaceport, march up the avenue, and end Zark at the Bastion.'],
 gear:HAK_GEAR,
 open:[['Lord Zark','The Bastion is mine. Let the little prince come.'],['Draven','My prince’s armour does not kneel.'],['you','Then let us see who listens.']],
 meet:{'Lord Zark':['Hello again, Sevirrus.','You have your eyes back. Shall I take them again?'],'Draven':'That is my prince’s armour you are looking at. Do not come any closer.',
  'Thomas Hawthorne':['Emperor. Did you think the chain died with me?','FOR LORD ZARK!']},
 voice:{'Hello again, Sevirrus.':['carax_10',2.77,'zark'],'FOR LORD ZARK!':['hawthorneC_3',2.27,'hawthorneC'],'My lord… forgive me…':['hawthorneC_4',2.85,'hawthorneC']},
 fall:{'Thomas Hawthorne':'My lord… forgive me…','Draven':'My prince... which one of you...','Lord Zark':'This galaxy... is still... mine...'},
 epitaph:{hak:['Hak Chompjak V falls on the avenue of Carax, three hundred years after he lost his eyes here.','The Catharsis drags Carax into the core, and Zark takes the name Sevirrus back for himself.']},
 cardCam:{e:[[40,26,70],[32,21,58]],l:[0,16,-54]},cutMusic:'assets/music/carax.mp3',music:'carax',
 scene:HAKX_CUT.scene,cut:HAKX_CUT.cut,after:HAKX_END.cut,afterScene:HAKX_END.scene};

/* every model each battle's cutscenes need */
BATTLES.caraxH.units=BATTLES.caraxH.units.map(u=>u.side==='r'?{...u,army:'cath'}:u);
for(const k of['hakA','hakK','hakD','hakC','hakT','marsH','janiraH','erisH','mercuryH','caraxH'])BATTLES[k].cast=castOf(BATTLES[k]);

/* ---- the campaign ---- */
Object.assign(campaignOf('hak'),{battles:['hakA','hakK','hakD','hakC','hakT','marsH','janiraH','erisH','mercuryH','caraxH'],soon:undefined});
/* music: the Sevirrus years play the prequel's own score; the rest share the Wanderer's battles' tracks */
Object.assign(MUSIC_SHARE,{hakD:'hakA',marsH:'mars',janiraH:'janira',erisH:'eris',mercuryH:'mercury',caraxH:'carax',hakT:'janira'});

/* ---- who can be played in Free mode, and what opens them ---- */
Object.assign(UNLOCKS,{sevirrus:['hakA'],jakal:['hakA'],damix:['hakA'],arixal:['hakK'],hanaxa:['hakK'],aniz:['hakK'],jazmak:['hakD'],hakP:['hakC'],timpur:['hakT']});
Object.assign(UNLOCK_NAME,{sevirrus:'SEVIRRUS',jakal:'JAKAL CHOMPJAK XVI',damix:'DAMIX CHOMPJAK',arixal:'ARIXAL CHOMPJAK',hanaxa:'HANAXA CHOMPJAK',aniz:'ANIZ CHOMPJAK',jazmak:'JAZMAK CHOMPJAK',
 hakP:'HAK CHOMPJAK, 1826',timpur:'TIMPUR IV'});
/* Free mode: Hak's new battlefields, from either side (three at Alphinos in 1800) */
{const BL='#6db4ff',RD='#ff8070',YL='#ffd94a',lk=(k,n)=>()=>Progress.won(k)?'':'Complete Chapter '+n+' of Hak Chompjak V’s campaign to fight here.';
 BATTLES.hakA_f=FREEB({...BATTLES.hakA,defeat:['You fall.','The Emperor escapes Alphinos.']});
 BATTLES.hakA_r=SIDE(BATTLES.hakA,'r',{bosses:['Sevirrus'],bossWin:'Sevirrus is beaten in the streets of Alphinos, and the Cult of Zark runs.',victory:['Defeat Sevirrus.'],defeat:['You fall.','Sevirrus reaches the keep.'],clockName:'Sevirrus reaches the keep in',
  intro:['A creature calling itself Sevirrus has come to Alphinos with the Cult of Zark, and he wants the Emperor’s head.','You stand with Jakal Chompjak XVI, Damix and the Imperial guard. Hold the city, and break Sevirrus before he reaches the keep.']});
 BATTLES.hakK_f=FREEB({...BATTLES.hakK,defeat:['You fall.','Arixal’s reinforcements reach Kesh.']});
 BATTLES.hakK_r=SIDE(BATTLES.hakK,'r',{bosses:['Sevirrus'],bossWin:'Sevirrus is beaten on the Plain of Kesh.',victory:['Defeat Sevirrus.'],defeat:['You fall.','The Emperor’s reinforcements reach Kesh.'],
  intro:['The masked Emperor has killed Jakal XVI and Damix. You ride with Arixal Chompjak, Hanaxa and Aniz on the Plain of Kesh.','Hold the forts, and defeat Sevirrus.']});
 BATTLES.hakD_f=FREEB({...BATTLES.hakD,defeat:['You fall.','The rebels storm the keep.']});
 BATTLES.hakD_r=SIDE(BATTLES.hakD,'r',{bosses:['Sevirrus','Jazmak Chompjak'],bossWin:'Sevirrus and Jazmak are both beaten. Arixal takes Alphinos.',victory:['Defeat Sevirrus in his keep.','Defeat Jazmak Chompjak.','The other two armies fight each other as well as you.'],defeat:['You fall.','Jazmak takes the keep.'],
  intro:['Ten years after Kesh, Arixal Chompjak is back at the gates of Alphinos. Jazmak’s host is under the western wall, and Sevirrus holds the keep.','Break Jazmak, and take the keep from Sevirrus.']});
 BATTLES.hakD_y=SIDE(BATTLES.hakD,'y',{bosses:['Sevirrus','Arixal Chompjak'],bossWin:'Sevirrus and Arixal are both beaten. Jazmak has his brother’s keep.',victory:['Defeat Sevirrus in his keep.','Defeat Arixal Chompjak.','The other two armies fight each other as well as you.'],defeat:['You fall.','Arixal takes the keep.'],
  intro:['Sevirrus took Jazmak’s son’s heart. Jazmak has camped his host under the western wall of Alphinos, and Arixal is at the southern gate.','Go down the drain. Take the keep, and the crown.']});
 BATTLES.hakC_f=FREEB({...BATTLES.hakC,defeat:['You fall.','The Cult of Zark completes its rite.']});
 BATTLES.hakC_r=SIDE(BATTLES.hakC,'r',{bosses:['Hak Chompjak'],bossWin:'Hak Chompjak is beaten on the fields of Carax.',victory:['Defeat Hak Chompjak.'],defeat:['You fall.','The Chompy Empire reaches the shrine.'],
  intro:['The Chompy Empire has come back to Carax, led by the prince the Cult of Zark once called its own.','Hold the shrine of Zark, and break Hak Chompjak.']});
 BATTLES.hakT_f=FREEB({...BATTLES.hakT,defeat:['You fall.','The Republic’s fleet comes home.']});
 BATTLES.hakT_r=SIDE(BATTLES.hakT,'r',{bosses:['Hak Chompjak V'],bossWin:'The blind Emperor is beaten on the Consul’s Way. The Republic of Timpur keeps its freedom.',victory:['Defeat Hak Chompjak V.'],defeat:['You fall.','The Chompy Empire reaches the Senate.'],
  intro:['The Chompy Empire has landed on Timpur Prime, and its blind Emperor has come with it.','Hold the Senate with Timpur IV and the Republic Guard, and defeat Hak Chompjak V.']});
 BATTLES.caraxH_f=FREEB({...BATTLES.caraxH,defeat:['You fall.','The Catharsis drags Carax into the core.']});
 BATTLES.caraxH_r=SIDE(BATTLES.caraxH,'r',{bosses:['Hak Chompjak V','Vishara Erisconos','Timpur IV'],bossWin:'The Chompy Empire is broken on the avenue of Carax.',victory:['Defeat Hak Chompjak V, Vishara Erisconos and Timpur IV.'],defeat:['You fall.','The Chompy Empire takes the Bastion.'],
  intro:['The Catharsis holds the Bastion of Carax. The Chompy Empire has landed at the spaceport to take it back, with Eris and Timpur beside it.','Hold the Bastion with Lord Zark, and break them on the avenue.']});
 for(const k of['hakA_r','hakK_r','hakD_r','hakD_y','hakC_r','hakT_r','caraxH_r'])BATTLES[k].music=k.replace(/_[ry]$/,'');
 XFREE.push(
  {key:'hakA',name:BATTLES.hakA.name,get lock(){return lk('hakA',1)()},sides:[{n:'SEVIRRUS',t:'Sevirrus and the Cult of Zark',army:'cult',key:'hakA_f',col:BL},{n:'CHOMPY EMPIRE',t:'the Imperial guard',army:'chompy',key:'hakA_r',col:RD}]},
  {key:'hakK',name:BATTLES.hakK.name,get lock(){return lk('hakK',2)()},sides:[{n:'THE EMPEROR',t:'the Emperor’s army',army:'chompy',key:'hakK_f',col:BL},{n:'ARIXAL',t:'Arixal’s rebellion',army:'chompy',key:'hakK_r',col:RD}]},
  {key:'hakD',name:BATTLES.hakD.name,get lock(){return lk('hakD',3)()},sides:[{n:'THE EMPEROR',t:'the Emperor’s army',army:'chompy',key:'hakD_f',col:BL},{n:'ARIXAL',t:'Arixal’s rebellion',army:'chompy',key:'hakD_r',col:RD},{n:'JAZMAK',t:'Jazmak’s host',army:'chompy',key:'hakD_y',col:YL}]},
  {key:'hakC',name:BATTLES.hakC.name,get lock(){return lk('hakC',4)()},sides:[{n:'CHOMPY EMPIRE',t:'the Chompy Empire',army:'chompy',key:'hakC_f',col:BL},{n:'CULT OF ZARK',t:'the Cult of Zark',army:'cult',key:'hakC_r',col:RD}]},
  {key:'hakT',name:BATTLES.hakT.name,get lock(){return lk('hakT',5)()},sides:[{n:'CHOMPY EMPIRE',t:'the Chompy Empire',army:'chompy',key:'hakT_f',col:BL},{n:'TIMPUR',t:'the Republic of Timpur',army:'timpur',key:'hakT_r',col:RD}]},
  {key:'caraxH',name:BATTLES.caraxH.name,get lock(){return lk('caraxH',10)()},sides:[{n:'CHOMPY EMPIRE',t:'the Chompy Empire',army:'chompy',key:'caraxH_f',col:BL},{n:'CATHARSIS',t:'the Catharsis',army:'cult',key:'caraxH_r',col:RD}]})}

/* ---- the Codex: the people of the Sevirrus years, and Timpur IV. Each opens when the chapter they first fight in is won ---- */
CODEX.splice(CODEX.findIndex(e=>e.who==='draven'),0,
{who:'sevirrus',open:'hakA',name:'SEVIRRUS',rank:'The Prince of Zark',
 brief:'A mask, a crimson blade and a smile. Nobody on Aridaxx knew whose face was under it.',
 pages:[
 {h:'PROFILE',facts:[['Species','Chompy'],['Real name','Hak Chompjak'],['Wore the mask','1790 to 1800 AD'],['Served','The Cult of Zark'],['Weapon','A crimson blade'],['Alignment','Chaotic Evil']],
  q:'Everyone kneels. Some of them just need help.'},
 {h:'THE MASSACRE ON CARAX',p:['In 1790 AD a masked figure came to the mining world of Carax, killed the settlers’ leader in single combat and made his people kneel in the dust. Then he took their heads.',
  'He called himself Sevirrus. Emperor Jakal Chompjak XVI swore before all of Aridaxx to find him and look him in the eye. He did, a month later, in his own courtyard, and it was his son.']},
 {h:'THE MASKED EMPEROR',p:['For ten years the Chompy Empire was ruled from behind the mask. The Cult of Zark had found the heir years before, called him its Prince, and told him what to do.',
  'At Alphinos in 1800, with the keep held and his enemies beaten, he took the mask off in front of his mother and asked for a cell.']}]},
{who:'jakal',open:'hakA',name:'JAKAL CHOMPJAK XVI',rank:'Emperor of the Chompy Empire',
 brief:'Five centuries on the throne of Aridaxx. He swore he would not look away.',
 pages:[
 {h:'PROFILE',facts:[['Species','Chompy'],['Reigned','Five centuries, until 1790 AD'],['Seat','Alphinos, on Aridaxx'],['Wife','Hanaxa Chompjak'],['Children','Hak and Aniz'],['Alignment','Lawful Neutral']],
  q:'When I find you, I will look you in the eye, and I will not look away.'},
 {h:'THE LAST NIGHT',p:['Jakal ruled the Chompy Empire for five hundred years and had never seen cruelty that wore a smile. When the masked killer of Carax came to Alphinos he stood in his own courtyard to meet him.',
  'He knew the voice before he saw the face. His last words to his son were that he loved him.']}]},
{who:'damix',open:'hakA',name:'DAMIX CHOMPJAK',rank:'Cousin of the heir',
 brief:'He laughed at everything, and at his cousin Hak most of all.',
 pages:[
 {h:'PROFILE',facts:[['Species','Chompy'],['Father','Jazmak Chompjak'],['Cousin','Hak Chompjak'],['Fights with','Force blasts'],['Died','Alphinos, 1790 AD']],
  q:'Over and over, cousin. I can do this all night.'},
 {h:'OVER AND OVER',p:['Damix was the only Chompy on Aridaxx who was never afraid of Sevirrus. He knew who was under the mask, and he threw his cousin down the steps of Alphinos again and again, laughing.',
  'He ran at Sevirrus once more in the courtyard, to keep him from the Emperor. He always ran at things.']}]},
{who:'arixal',open:'hakK',name:'ARIXAL CHOMPJAK',rank:'Cousin of the Emperor',
 brief:'He raised the south against Sevirrus, and rode away from Kesh whole.',
 pages:[
 {h:'PROFILE',facts:[['Species','Chompy'],['Cousin','Hak Chompjak'],['Sons','Kiv, Zhar and Ulma Chompjak'],['Battles','Kesh, Alphinos, Carax'],['Regent','1800 to 1826 AD'],['Alignment','Lawful Good']],
  q:'Cousin. Take off the mask. I want to see you when I do this.'},
 {h:'THE REGENT',p:['Arixal fought Sevirrus on the Plain of Kesh in 1790 and again at the gates of Alphinos in 1800. The second time, his cousin took off the mask and asked him for a cell, and Arixal gave him one.',
  'He ruled the Empire as regent for twenty-six years. When Hak came out, Arixal gave him a ship to Carax, and went with him. His sons guard Hak still.']}]},
{who:'hanaxa',open:'hakK',name:'HANAXA CHOMPJAK',rank:'Mother of the Emperor',
 brief:'Jakal’s widow. She carried Arixal’s banner against her own son.',
 pages:[
 {h:'PROFILE',facts:[['Species','Chompy'],['Husband','Jakal Chompjak XVI'],['Children','Hak and Aniz'],['Fights with','The cold light of the banner of Kesh'],['Alignment','Neutral Good']],
  q:'I carried him once. I will not carry this.'},
 {h:'THE BANNER',p:['Hanaxa knew who had killed her husband the day they brought him home. She said nothing, rode south to Arixal, and carried his banner at Kesh with her son watching.',
  'Ten years later, at Alphinos, he took off the mask in front of her. Nobody has ever said what she said to him.']}]},
{who:'aniz',open:'hakK',name:'ANIZ CHOMPJAK',rank:'Sister of the Emperor',
 brief:'Hak’s little sister. She used to hide behind him in the dark.',
 pages:[
 {h:'PROFILE',facts:[['Species','Chompy'],['Brother','Hak Chompjak'],['Parents','Jakal Chompjak XVI and Hanaxa Chompjak'],['Fights with','Twin knives'],['Alignment','Chaotic Good']],
  q:'He is my brother. That is why it has to be me.'},
 {h:'BROTHER AND SISTER',p:['Aniz rode against Sevirrus at Kesh and at Alphinos, and went with him to Carax in 1826, when he came out of his cell to keep his promise.',
  'She was beside him when he lost his eyes, and led him home.']}]},
{who:'jazmak',open:'hakD',name:'JAZMAK CHOMPJAK',rank:'Brother of Jakal XVI',
 brief:'Damix’s father. Five hundred years old, and never once stayed down.',
 pages:[
 {h:'PROFILE',facts:[['Species','Chompy'],['Brother','Jakal Chompjak XVI'],['Son','Damix Chompjak'],['Weapon','A war maul'],['Alignment','Chaotic Neutral']],
  q:'He bleeds the same as the rest of us.'},
 {h:'DOWN THE DRAIN',p:['Jazmak watched Sevirrus run at Kesh and called it the best thing he had seen in five hundred years. Ten years later he camped his own host under the western wall of Alphinos, sworn to put his nephew’s crown in the mud.',
  'He would not march with Arixal. The crown, he said, was his brother’s, and his brother’s brother was next.']}]},
{who:'timpur',open:'hakT',name:'TIMPUR IV',rank:'First Consul of the Republic of Timpur',
 brief:'The Republic’s First Consul, who wears the old crown of the kings of Timpur.',
 pages:[
 {h:'PROFILE',facts:[['Species','Taredesiban'],['Realm','The Republic of Timpur'],['Capital','Timpur Prime, at the far edge of the galaxy'],['Answers to','Aridaxx'],['Alignment','Lawful Good']],
  q:'Timpur sits at the very edge of your maps. You never once looked our way.'},
 {h:'THE REPUBLIC',p:['The kings of Timpur gave up their throne long ago but kept their crown. Every First Consul of the Republic takes the name Timpur and wears it.',
  'In 2000 AD the Republic closed its ports to the Chompy Empire. The blind Emperor came to Timpur Prime himself, beat the First Consul on the Consul’s Way, and left him his senate and his crown. Timpur has answered to Aridaxx ever since, and its First Consul answers Hak’s call.']}]});
