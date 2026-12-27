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
/* (a scene with a crown that comes off needs Jakal's model for it) */
const castOf=B=>[...new Set([...(B.scene||[]),...(B.afterScene||[])].map(c=>c[0]).concat(B.cast||[]).concat([B.scene,B.afterScene].some(S=>S&&S.crown)?['jakal']:[]))];

/* ================= CHAPTER 1: THE ASSASSINATION OF JAKAL XVI. Alphinos, 1790 ================= */
/* the prequel's Siege of Aridaxx (its Chapter II), shot for shot and move for move, after the Emperor's words of a month before. Its
   courtyard is set inside the inner gate of Alphinos: the prequel's gate (z 16) is the inner gate, Damix waits before the keep's door.
   Everything below is written in the prequel's own terms (its seconds T and its metres, z+OZ here) */
const HAKA_CUT=(()=>{const OZ=-31,OX=-4.5,JK=[-7,-43],PI=Math.PI,ang=(dx,dz)=>Math.atan2(dx,dz);
 /* ---- the prologue: the Emperor before his keep, a month before (the prequel's speech, its last line) ---- */
 const pro=[
  {d:4.6,hold:.2,cam:[[JK[0],2.2,JK[1]+16],[JK[0],2.0,JK[1]+9],[JK[0],2.4,JK[1]-1],[JK[0],2.4,JK[1]-1],40],wind:1.2,slam:{name:'ALPHINOS',rank:'Aridaxx, capital of the Chompy Empire'}},
  RV('jakal',1,'sev_17a',7.13,'Hear me, Sevirrus, wherever you hide. You have no throne, no name, and no house.',null,{card:{name:'JAKAL CHOMPJAK XVI',rank:'Emperor of the Chompy Empire'},hold:.1}),
  RV('jakal',1,'sev_17b',5.69,'And when I find you, I will look you in the eye… and I will not look away.',null,{hold:.3})];
 const lenOf=c=>c.d+(c.hold||.55),P0=pro.reduce((a,c)=>a+lenOf(c),0),S0=lenOf(pro[0]);
 /* the speech's camera: in from the left and up to his face, over the whole line */
 const proCam=ct=>{const k=clamp((ct-S0)/(P0-S0)),hy=1.68;return[[JK[0]+lerp(-.6,0,k),lerp(1.4,1.7,k),JK[1]+lerp(3.6,2.2,k)],[JK[0],hy+.1,JK[1]],30]};
 pro[1].camf=pro[2].camf=proCam;
 /* ---- the siege's timeline ---- */
 const SG={BOOM:8.55,IGNITE:10.3,FIRE0:11.3,DASH:13.0,K:[13.4,14.1,14.8],CATCH:15.15,TURN:19.6,TOSS:22.2,CHARGE:22.6,K2:[0,1,2,3,4,5,6,7,8,9].map(i=>23.5+i*1.02),
  POINT:37.2,DAMIX:44.9,LAUGH:46.4,D2:52.6,B:[62.0,66.0,70.4],NECK:72.4};
 const FRONT=[[-1.3,1.6],[.9,1.0],[-.2,.2]];
 const FORM=[[-3.2,-2.2],[-1.6,-2.2],[0,-2.2],[1.6,-2.2],[3.2,-2.2],[-4.0,-3.8],[-2.0,-3.8],[0,-3.8],[2.0,-3.8],[4.0,-3.8]];
 const MEET=[[-.9,-.3],[1.0,-.7],[-1.4,-1.2],[.6,-1.7],[-.4,-2.3],[1.6,-2.7],[-1.5,-3.1],[.3,-3.6],[1.3,-4.1],[-.5,-4.6]];
 const KIND=['decap','slash','thrust','decap','slash','decap','thrust','slash','decap','decap'];
 const LINES=[[16.4,3.6,'sevirrus',50],[20.2,2.0,'sevirrus',51],[37.8,2.6,'sevirrus',52],[40.6,4.3,'sevirrus',53],[46.6,5.7,'damix',54],[52.6,5.9,'damix',55],
  [58.8,3.1,'damix',56],[63.6,3.6,'damix',57],[67.6,4.2,'damix',58]];
 const SAY={50:'Look at him. Still surprised.',51:'Who’s next?',52:'I didn’t come for them.',53:'Bring me the head of Jakal Chompjak XVI.',
  54:'Ha! Ha ha ha… The Emperor’s head? That’s all you came for, cousin?',55:'Look at you, Hak. Still the little prince, playing monster in the dark.',
  56:'You want my uncle? Come and take him.',57:'I can do it, over and over…',58:'…over and over, over again, cousin!',
  59:'Over and over. Is that really all your little trick does?',60:'Do you hear that, cousin? That’s your heart. It’s begging you to run.',
  61:'Go on. Run. I like it so much better when they run.',62:'The guards didn’t last very long. I wonder how long you’ll scream.',
  63:'Every step I take, you’ll remember. Every night. For as long as you have left.',64:'Don’t look away, Damix. I want to see the moment you understand.',
  65:'There it is. That little tremble. I’ve waited years for that.',66:'When I’m done, I’ll send what’s left of you to my father. Piece by piece.',
  67:'No one is coming. No guards. No Emperor. Just you, and me, and the dark.',68:'Smile for me, cousin. You were laughing a moment ago.'};
 /* after the neck roll he walks to Damix very slowly, one line at a time */
 SG.ADV=SG.NECK+2.4;SG.ADVL=[];{let t=SG.ADV+.6;for(let i=0;i<10;i++){const d=SEV_D[59+i]+.3;LINES.push([t,d,'sevirrus',59+i]);SG.ADVL.push([t,d]);t+=d+1.0}SG.ADVEND=t}
 /* the prequel slows twice: as the third head comes down into his hand, and on the tenth guard */
 const T0=3.2,SLOW=[[SG.CATCH-.25,SG.CATCH+.35,.4],[SG.K2[9]-.45,SG.K2[9]+.9,.28]];
 const real=T=>{let r=T-T0;for(const[a,b,s]of SLOW)r+=Math.max(0,Math.min(T,b)-a)*(1/s-1);return P0+r};
 const unreal=ct=>{let r=ct-P0,T=T0;for(const[a,b,s]of SLOW){if(T+r<=a)return T+r;r-=a-T;T=a;const n=(b-a)/s;if(r<=n)return T+r*s;r-=n;T=b}return T+r};
 const D=P0-T0,W=T=>T+D;      /* the choreography's clock: the prologue as it plays, then the prequel's T (slowed where it slows) */
 const warp=ct=>ct<P0?ct:W(unreal(ct));
 /* each of the ten is matched to a meeting point on his path, nearest first */
 const order=(()=>{const free=FORM.map((p,i)=>i);return MEET.map(([mx,mz])=>{free.sort((a,b)=>Math.hypot(FORM[a][0]-mx,FORM[a][1]-mz)-Math.hypot(FORM[b][0]-mx,FORM[b][1]-mz));return free.shift()})})();
 /* ---- Sevirrus: where he stands and which way he faces (sevPlace) ---- */
 const sevAt=T=>{let x=0,z=17.5,r=PI,ph=0,amt=0;
  if(T<SG.DASH){const k=clamp((T-9.2)/(SG.DASH-9.2));z=lerp(17.5,6.6,k);ph=(17.5-z)*6;amt=T>9.2?Math.min(1,(T-9.2)*4):0}
  else if(T<SG.K[2]+.4){let fx=0,fz=6.6;for(let i=0;i<3;i++){const g=FRONT[i],ax=g[0],az=g[1]+.95,t0=SG.K[i]-.4,t1=SG.K[i]-.06;
    if(T<t0){x=fx;z=fz;break}if(T<t1){const k=sstep(t0,t1,T);x=lerp(fx,ax,k);z=lerp(fz,az,k);r=ang(g[0]-x,g[1]-z);break}x=ax;z=az;r=PI;fx=ax;fz=az}}
  else if(T<SG.K2[0]-.4){x=FRONT[2][0];z=FRONT[2][1]+.95}
  else if(T<SG.K2[9]+1){let fx=FRONT[2][0],fz=FRONT[2][1]+.95;for(let i=0;i<10;i++){const m=MEET[i];let dx=fx-m[0],dz=fz-m[1],l=Math.hypot(dx,dz);if(l<1e-2){dx=0;dz=1;l=1}
    const ax=m[0]+dx/l*.95,az=m[1]+dz/l*.95,t0=SG.K2[i]-.42,t1=SG.K2[i]-.08;
    if(T<t0){x=fx;z=fz;r=ang(m[0]-fx,m[1]-fz);break}if(T<t1){const k=sstep(t0,t1,T);x=lerp(fx,ax,k);z=lerp(fz,az,k);r=ang(m[0]-x,m[1]-z);break}
    x=ax;z=az;r=ang(m[0]-ax,m[1]-az);fx=ax;fz=az}}
  else{const L=MEET[9],Pv=MEET[8],l=Math.hypot(Pv[0]-L[0],Pv[1]-L[1]),ax=L[0]+(Pv[0]-L[0])/l*.95,az=L[1]+(Pv[1]-L[1])/l*.95,k=sstep(SG.K2[9]+2.2,SG.POINT-.3,T);
   x=lerp(ax,0,k);z=lerp(az,-5.4,k);r=T>SG.K2[9]+2.2?PI:ang(L[0]-ax,L[1]-az);
   /* Damix's blasts throw him back; then, slowly, up to him */
   z+=3.4*sstep(SG.B[0],SG.B[0]+.55,T)+1.5*sstep(SG.B[1],SG.B[1]+.4,T)+.7*sstep(SG.B[2],SG.B[2]+.3,T);
   if(T>SG.ADV){const z0=z;z=lerp(z,-10.5,clamp((T-SG.ADV)/(SG.ADVEND-SG.ADV)));ph=(z0-z)*6;amt=T<SG.ADVEND?.35:0}}
  return{x,z,r,ph,amt}};
 /* ---- his body (sevPose) ---- */
 const M=pqMix,A=pqAdd,ss=sstep;
 const DEFL=[[11.55,'parryL'],[11.95,'parryR'],[12.3,'parryHigh'],[12.62,'parryL']];
 const sevPose=T=>{
  if(T<SG.IGNITE)return'stand';
  if(T<SG.FIRE0)return M('stand','idleBlade',ss(SG.IGNITE,SG.IGNITE+.4,T));
  if(T<SG.DASH){const h=DEFL.find(d=>T>=d[0]-.12&&T<d[0]+.25);return h?M('idleBlade',h[1],Math.min(1,1-Math.abs(T-h[0])/.25)):'idleBlade'}
  const strike=(k,w,h)=>T<k-.12?M('guard',w,ss(k-.4,k-.12,T)):T<k+.05?M(w,h,ss(k-.12,k+.05,T)):M(h,'guard',ss(k+.15,k+.45,T));
  if(T<SG.K[0]+.35)return strike(SG.K[0],'slashWind','slashFollow');
  if(T<SG.K[1]+.35)return strike(SG.K[1],'slashWind','slashFollow');
  if(T<SG.CATCH)return strike(SG.K[2],'slashBack','slashFollow');
  if(T<SG.CATCH+.9)return M('slashFollow','holdHigh',ss(SG.CATCH,SG.CATCH+.9,T));
  if(T<SG.TURN)return A('holdHigh',{spine:[Math.sin(T*1.6)*.02,0,0]});
  if(T<SG.TURN+.6)return M('holdHigh','holdFace',ss(SG.TURN,SG.TURN+.6,T));
  if(T<SG.TOSS-.3)return'holdFace';
  if(T<SG.TOSS+.4)return M('holdFace','toss',ss(SG.TOSS-.3,SG.TOSS+.05,T));
  if(T<SG.K2[0]-.42)return M('toss','guard',ss(SG.TOSS+.4,SG.TOSS+.9,T));
  for(let i=0;i<10;i++){const k=SG.K2[i];if(T<k+.55){const kind=KIND[i];
   if(kind==='thrust')return T<k-.1?M('guard','thrustWind',ss(k-.42,k-.1,T)):T<k+.25?M('thrustWind','thrust',ss(k-.1,k,T)):M('thrust','ripOut',ss(k+.25,k+.55,T));
   const[w,h]=kind==='decap'?(i%2?['slashBack','slashFollow']:['slashWind','slashFollow']):['overhead','strikeDown'];
   return T<k-.1?M('guard',w,ss(k-.42,k-.1,T)):T<k+.05?M(w,h,ss(k-.1,k+.02,T)):M(h,'guard',ss(k+.2,k+.55,T))}}
  if(T<SG.POINT-.4)return A(M('guard','menace',ss(SG.K2[9]+.6,SG.K2[9]+2,T)),{spine:[Math.sin(T*2.2)*.03,0,0]});
  if(T<SG.POINT+.6)return M('menace','pointUp',ss(SG.POINT-.4,SG.POINT+.6,T));
  if(T<SG.LAUGH)return'pointUp';
  if(T<SG.B[0])return M('pointUp','guard',ss(SG.LAUGH,SG.LAUGH+1,T));
  if(T<SG.B[0]+2.8){const u=T-SG.B[0];if(u<.5)return M('guard','staggerBack',ss(0,.15,u));if(u<1.7)return M('staggerBack','collapse',ss(.35,.9,u));return M('leapPrep','guard',ss(1.9,2.8,u))}
  if(T<SG.B[1])return'guard';
  if(T<SG.B[1]+1)return M('staggerBack','guard',ss(SG.B[1]+.4,SG.B[1]+1,T));
  if(T<SG.B[2])return'guard';
  if(T<SG.NECK)return M('braced','guard',ss(SG.B[2]+.7,SG.B[2]+1.5,T));
  /* unhurt, he rolls his neck */
  if(T>SG.ADV)return A(M('menace','idleBlade',.35),{head:[.08,Math.sin(T*.5)*.12,.18+Math.sin(T*.7)*.08],neck:[.06,0,0]});
  const u=T-SG.NECK,k=clamp(u/1.8);
  return A(M('guard','menace',ss(0,.6,u)),{neck:[.12*Math.sin(k*PI),0,.22*Math.sin(k*PI*2)],head:[.2*Math.sin(k*PI),0,.42*Math.sin(k*PI*2)]})};
 /* ---- Damix: calm, flinching at the blast, frozen in horror, laughing, throwing him back ---- */
 const damZ=T=>-10.4-.35*ss(SG.POINT+2.5,SG.DAMIX,T)+1.0*ss(SG.LAUGH+.4,SG.LAUGH+2.2,T)-2.5*ss(SG.ADV+1,SG.ADVEND-2,T);
 const damPose=(T,tm)=>{let p='stand';
  if(T>SG.BOOM)p=M('stand','damixFlinch',Math.min(1,ss(SG.BOOM,SG.BOOM+.3,T)*(1-ss(SG.BOOM+1.5,SG.BOOM+3,T)*.6)));
  if(T>SG.CATCH)p=M(p,'damixHorror',ss(SG.CATCH,SG.CATCH+1.5,T)*.6);
  if(T>SG.POINT)p=M(p,'damixHorror',ss(SG.POINT,SG.POINT+1,T));
  if(T>SG.LAUGH)p=M(p,'damixLaugh',ss(SG.LAUGH,SG.LAUGH+.5,T));
  if(T>SG.D2-.4)p=M(p,'damixTaunt',ss(SG.D2-.4,SG.D2+.4,T));
  for(const b of SG.B)if(T>b-.4&&T<b+.9)p=M(p,'damixBlast',ss(b-.4,b-.15,T)*(1-ss(b+.4,b+.9,T)));
  if(T>SG.NECK+.6)p=M(p,'damixFlinch',ss(SG.NECK+.6,SG.NECK+1.6,T)*.7);
  if(T>SG.ADV)p=M(p,'damixHorror',ss(SG.ADV,SG.ADV+2,T));
  if(T>SG.LAUGH&&T<SG.D2-.6)p=A(p,{spine:[Math.sin(tm*16)*.05,0,0],head:[Math.sin(tm*16+1)*.06,0,0],shoulderL:[0,0,Math.sin(tm*16)*.05],shoulderR:[0,0,-Math.sin(tm*16)*.05]});
  const tr=T>SG.CATCH&&T<SG.LAUGH?.012+ss(SG.POINT,SG.DAMIX+1,T)*.02:T>SG.NECK+.6?.018+ss(SG.ADV,SG.ADVEND,T)*.02:0;
  return A(p,{head:[Math.sin(tm*23)*tr,Math.sin(tm*.6)*.1*(T<SG.BOOM?1:0),0],spine:[Math.sin(tm*19)*tr*.5,0,0]})};
 /* ---- the guards: three in front with their rifles on him, ten drawn up behind who charge when the head is thrown ---- */
 const sevP=T=>{const p=sevAt(T);return[p.x,p.z]};
 const guard=(hx,hz,front,i,kt,kind)=>{const seed=i*1.7;let dead=null;
  const at=T=>{if(front||T<SG.CHARGE+i*.08)return{x:hx,z:hz,ph:0,amt:0,k:0};const t0=SG.CHARGE+i*.08,arr=SG.K2[i]-.35,k=clamp((T-t0)/Math.max(.3,arr-t0)),q=Math.min(1,k*1.15),M2=MEET[i];
   const x=lerp(hx,M2[0],q),z=lerp(hz,M2[1],q);return{x,z,ph:Math.hypot(x-hx,z-hz)*6,amt:k<.85&&k>0?1:0,k}};
  const face=(T,x,z)=>{if(T<=SG.BOOM&&!(T>SG.CHARGE))return 0;const s=sevP(Math.min(T,kt));return ang(s[0]-x,s[1]-z)};
  const pathF=ct=>{const T=ct-D,P=at(Math.min(T,kt));return{x:P.x+OX,z:P.z+OZ,r:face(T,P.x,P.z),ph:P.ph,amt:T<kt?P.amt:0}};
  const pose=ct=>{const T=ct-D;
   if(T>=kt){const since=T-kt;return M(kind==='thrust'?'impaled':'rifleRest','bodyFall',Math.min(1,since*2))}
   let p='rifleRest';
   if(front){if(T>SG.BOOM+.3)p=M('rifleRest','rifleAim',ss(SG.BOOM+.3,SG.BOOM+1.2,T))}
   else if(T<SG.CHARGE+i*.08){if(T>SG.BOOM+.6)p=M('rifleRest','rifleAim',ss(SG.BOOM+.6,SG.BOOM+1.6,T));if(T>SG.CATCH+.8)p=M('rifleAim','rifleRest',ss(SG.CATCH+.8,SG.CATCH+1.6,T))}
   else{const P=at(T),arr=SG.K2[i]-.35;return P.k<.85?'rifleCharge':M('rifleCharge','rifleSwing',ss(arr-.1,arr+.25,T))}
   return A(p,{spine:[0,0,Math.sin(T*1.3+seed)*.01]})};
  const tilt=ct=>{const T=ct-D;if(T<kt)return 0;const k=ss(.05,kind==='decap'?1.1:.7,T-kt);return-1.5*k*k};
  /* where he falls: pools behind him, blood from the cut */
  const Pk=at(kt),rk=face(kt,Pk.x,Pk.z),K=W(kt);
  const o={path:pathF,pq:pose,tilt,side:'r',pool:[[K+.3,Pk.x+OX-Math.sin(rk)*.9,Pk.z+OZ-Math.cos(rk)*.9,.72]]};
  if(kind==='decap')o.gore=[[K,'neck',150,2.6,[0,1,0],.5,2.6]];
  if(kind==='thrust')o.gore=[[K,'spine',120,3.4,[0,0,-1],.9]];
  if(kind==='slash')o.gore=[[K,'chest',140,3.0,[1,.6,0],1.3]];
  return o};
 const SEVI=0;
 const cast=[['sevirrus',OX,17.5+OZ,PI,{path:ct=>{const P=sevAt(ct-D);return{...P,x:P.x+OX,z:P.z+OZ}},pq:ct=>sevPose(ct-D),show:[P0,1e9],
   tilt:ct=>{const T=ct-D;return-1.4*ss(SG.B[0],SG.B[0]+.45,T)*(1-ss(SG.B[0]+1.7,SG.B[0]+2.6,T))},blade:true,on:[[W(SG.IGNITE),0],[W(SG.IGNITE+.35),1]]}],
  ['damix',OX,-10.4+OZ,0,{path:ct=>({x:OX,z:damZ(ct-D)+OZ,r:0,ph:0,amt:0}),pq:ct=>damPose(ct-D,ct),show:[P0,1e9]}],
  ['jakal',JK[0],JK[1],0,{show:[0,P0],pq:[[0,'lectern'],[S0+.6,'gesture'],[S0+8,'lectern'],[S0+10.5,'defiant']],
   add:ct=>({spine:[Math.sin(ct*1.3)*.015,0,0],head:[Math.sin(ct*9)*.004,Math.sin(ct*.4)*.12,Math.sin(ct*7)*.006],wristR:[Math.sin(ct*11)*.024,0,0]})}]];
 FRONT.forEach(([x,z],i)=>{const o=guard(x,z,true,i,SG.K[i],'decap');o.show=[P0,1e9];
  if(i<2)o.behead={t:W(SG.K[i]),v:[(chRnd(i,1,1)-.5),2.6+chRnd(i,2,2)*.8,-1.6],spin:[4+chRnd(i,3,3)*6,(chRnd(i,4,4)-.5)*8,(chRnd(i,5,5)-.5)*6]};
  /* the third head goes straight up, into his free hand: shown to them all, turned to his face, and thrown */
  else o.behead={t:W(SG.K[2]),v:[.1,3.3,.35],spin:[9,1.5,.5],held:{by:SEVI,t:W(SG.CATCH),turn:[W(SG.TURN),W(SG.TURN+.6)],toss:W(SG.TOSS),v:[0,3.2,5.5],spin:[7,2,1]}};
  cast.push([i===1?'chompyf':'chompy',x+OX,z+OZ,0,o])});
 order.forEach((f,i)=>{const[x,z]=FORM[f],o=guard(x,z,false,i,SG.K2[i],KIND[i]);o.show=[P0,1e9];
  if(KIND[i]==='decap')o.behead={t:W(SG.K2[i]),v:[(chRnd(i,6,1)-.5),2.6+chRnd(i,7,2)*.8,-1.6],spin:[4+chRnd(i,8,3)*6,(chRnd(i,9,4)-.5)*8,(chRnd(i,10,5)-.5)*6]};
  cast.push([f%3===1?'chompyf':'chompy',x+OX,z+OZ,0,o])});
 /* ---- fire and light: the gate blown in, rifle bolts swatted away, the strikes, Damix's force ---- */
 const burst=(F,u,[x,y,z],n,sp,col,life,seed,s=.08,up=.3)=>{if(u<0||u>life*1.6)return;for(let i=0;i<n;i++){const L=life*(.5+.5*chRnd(seed,i,0)),tau=u;if(tau>L)continue;
   const a=chRnd(seed,i,1)*6.283,e=clamp(chRnd(seed,i,2)*2-1+up,-1,1),v=sp*(.3+.7*chRnd(seed,i,3)),c=Math.sqrt(1-e*e);
   F.push({kind:'spark',x:x+Math.cos(a)*c*v*tau,y:Math.max(.05,y+e*v*tau-2.4*tau*tau),z:z+Math.sin(a)*c*v*tau,s,col,t:tau,life:L})}};
 const muzzle=i=>{const[x,z]=FRONT[i],s=sevP(SG.BOOM+2),r=ang(s[0]-x,s[1]-z);return[x+Math.sin(r)*.6,1.3,z+Math.cos(r)*.6]};
 const tip=T=>{const p=sevAt(T);return[p.x+Math.sin(p.r)*.55,1.35,p.z+Math.cos(p.r)*.55]};
 const handD=T=>[0,1.32,damZ(T)+.6],chest=T=>{const p=sevAt(T);return[p.x,1.05,p.z]};
 const fx=ct=>{const T=ct-D,F=[],B=[];if(ct<P0)return{fx:F,bolts:B};
  const zz=p=>[p[0]+OX,p[1],p[2]+OZ];
  /* the gate */
  burst(F,T-SG.BOOM,zz([0,2.5,16]),160,9,[1.5,.8,.35],1.4,11,.14,.1);
  if(T>SG.BOOM&&T<SG.BOOM+6)for(let i=0;i<6;i++){const k=(T-SG.BOOM)/6;F.push({kind:'glow',x:OX+(i-2.5)*1.6,y:1+i%3*.9+k*2,z:16+OZ+(i%2)*.8,s:2.6+k*2,col:[1.3,.55,.2],t:k*.9,life:1})}
  /* the bolts, and the blade knocking them away */
  DEFL.forEach(([td],k)=>{const sh=Math.floor(td*10)%3,u=T-(td-.16);if(u<0||u>1.6)return;const a=zz(muzzle(sh)),b=zz(tip(td));
   if(u<.16){const q=u/.16;B.push({x:lerp(a[0],b[0],q),y:lerp(a[1],b[1],q),z:lerp(a[2],b[2],q),vx:(b[0]-a[0])*6,vz:(b[2]-a[2])*6,col:[1.4,.8,.3]})}
   else{const w=u-.16,v=[(chRnd(k,1,7)-.5)*8,4+chRnd(k,2,7)*4,6+chRnd(k,3,7)*4];B.push({x:b[0]+v[0]*w,y:b[1]+v[1]*w-4.9*w*w*.3,z:b[2]+v[2]*w,vx:v[0],vz:v[2],col:[1.4,.8,.3]});
    burst(F,w,b,40,4,[1.5,.9,.4],.5,20+k,.06)}});
  /* each strike throws sparks off the blade */
  [...SG.K,...SG.K2].forEach((k,j)=>{const g=j<3?FRONT[j]:MEET[j-3];burst(F,T-k,zz([g[0],1.15,g[1]]),36,3,[1.5,.3,.2],.45,40+j,.07)});
  /* Damix's force: an orb from his hand, then the blow */
  SG.B.forEach((b,j)=>{const u=T-(b-.24);if(u>=0&&u<.24){const h=handD(b),c=chest(b),q=u/.24;F.push({kind:'glow',x:OX+lerp(h[0],c[0],q),y:lerp(h[1],c[1],q),z:lerp(h[2],c[2],q)+OZ,s:.55,col:[.9,.75,1.5],t:0,life:1})}
   const w=T-b;if(w>=0&&w<.6){const c=zz(chest(b));F.push({kind:'ring',x:c[0],y:.4,z:c[2],r:j===0?5:3.5,col:[.9,.75,1.5],t:w,life:.6});F.push({kind:'glow',x:c[0],y:c[1],z:c[2],s:1.8,col:[1,.85,1.5],t:w,life:.5})}
   burst(F,w,zz(chest(b)),60,5,[1.1,.9,1.5],.6,60+j,.08)});
  return{fx:F,bolts:B}};
 /* ---- the camera (siegeCamera) ---- */
 const HS=1.6,HD=1.55;
 const camAt=ct=>{const T=ct-D,P=sevAt(T),sp=[P.x,0,P.z],r=P.r,f=[Math.sin(r),0,Math.cos(r)],rt=[Math.cos(r),0,-Math.sin(r)];
  const sy=HS*(1-.6*ss(SG.B[0],SG.B[0]+.45,T)*(1-ss(SG.B[0]+1.7,SG.B[0]+2.6,T)));
  const sh=[sp[0],sy,sp[2]],dh=[0,HD,damZ(T)];let cp,cl,fov=36;
  if(T<6.4){const k=ss(3.2,6.4,T);cp=[lerp(-4,-1.5,k),lerp(7.5,5,k),lerp(14,11,k)];cl=[0,2.2,-7];fov=46}
  else if(T<SG.BOOM){const k=ss(6.4,SG.BOOM,T);cp=[lerp(1.3,1.0,k),dh[1]+.15,dh[2]+lerp(2.6,2.1,k)];cl=[dh[0],dh[1]+.1,dh[2]];fov=34}
  else if(T<9.4){cp=[2.2,1.4,-.5];cl=[0,3,16];fov=44}
  else if(T<11.0){cp=[2.6,.9,2.4];cl=[sp[0],1.3,sp[2]];fov=34}
  else if(T<SG.DASH){cp=[sp[0]-1.4,1.5,sp[2]-3.4];cl=[sp[0],1.25,sp[2]];fov=38}
  else if(T<SG.CATCH){const i=T<SG.K[0]+.3?0:T<SG.K[1]+.3?1:2,s=i%2?-1:1;cp=[sp[0]+s*2.6,1.3,sp[2]+.9];cl=[sp[0],1.15,sp[2]-.6];fov=40}
  else if(T<SG.TURN){const k=ss(SG.CATCH,SG.TURN,T);cp=[sp[0]+f[0]*lerp(3,2.3,k)-rt[0]*.7,lerp(.75,.9,k),sp[2]+f[2]*lerp(3,2.3,k)-rt[2]*.7];cl=[sp[0]+rt[0]*.25,1.75,sp[2]+rt[2]*.25];fov=46}
  else if(T<SG.TOSS){const k=ss(SG.TURN,SG.TOSS,T);cp=[sh[0]+f[0]*lerp(1.9,1.5,k)-rt[0]*.55,sh[1]+.1,sh[2]+f[2]*lerp(1.9,1.5,k)-rt[2]*.55];cl=[sh[0]+rt[0]*.22,sh[1]-.05,sh[2]+rt[2]*.22];fov=38}
  else if(T<SG.K2[0]-.42){cp=[sp[0]+.6,2,sp[2]+4];cl=[sp[0],1,sp[2]-3];fov=44}
  else if(T<SG.K2[9]+1){let i=SG.K2.findIndex(k=>T<k+.55);if(i<0)i=9;const v=[MEET[i][0],MEET[i][1]],mid=[(sp[0]+v[0])/2,(sp[2]+v[1])/2];let dx=v[0]-sp[0],dz=v[1]-sp[2],l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
   const sd=i%2?-1:1,sx=-dz*sd,sz=dx*sd,R=i===9?2.6:3.4+(i%3)*.3;cp=[mid[0]+sx*R-dx*.8,i===9?1.9:2.3+(i%3)*.2,mid[1]+sz*R-dz*.8];cl=[mid[0],.95,mid[1]];fov=i===9?34:40}
  else if(T<SG.POINT){const a=(T-SG.K2[9])*.18+.4;cp=[sp[0]+Math.sin(a)*5.5,2.2,sp[2]+Math.cos(a)*5.5];cl=[sp[0],1.1,sp[2]];fov=40}
  else if(T<SG.DAMIX){const k=ss(SG.POINT,SG.DAMIX,T);cp=[sp[0]+lerp(1.1,.8,k),lerp(1.25,1.35,k),sp[2]+lerp(3.4,2.6,k)];cl=[lerp(sp[0],dh[0],.6),lerp(1.7,dh[1],.55),lerp(sp[2],dh[2],.6)];fov=lerp(42,36,k)}
  else if(T<SG.LAUGH){const k=ss(SG.DAMIX,SG.LAUGH,T);cp=[dh[0]+lerp(.35,.25,k),dh[1]+.24,dh[2]+lerp(2,1.5,k)];cl=[dh[0],dh[1]+.2,dh[2]];fov=32}
  else if(T<SG.D2){const k=ss(SG.LAUGH,SG.D2,T);cp=[dh[0]+.8,dh[1]-lerp(.8,.6,k),dh[2]+lerp(3,2.4,k)];cl=[dh[0],dh[1]+.18,dh[2]];fov=36}
  else if(T<SG.D2+2.3){cp=[sh[0]+f[0]*1.6+rt[0]*.45,sh[1]+.05,sh[2]+f[2]*1.6+rt[2]*.45];cl=[sh[0],sh[1]-.02,sh[2]];fov=34}
  else if(T<SG.B[0]-.4){cp=[dh[0]-1.7,dh[1]+.1,dh[2]+3.3];cl=dh;fov=38}
  else if(T<SG.NECK){const mz=lerp(sp[2],dh[2],.4);cp=[6.4,3.2,sp[2]+3.2];cl=[sp[0]*.5,1.2,mz];fov=48}
  else if(T<SG.NECK+2){cp=[sh[0]+f[0]*1.3,sh[1]+.08,sh[2]+f[2]*1.3];cl=[sh[0],sh[1]+.02,sh[2]];fov=34}
  else if(T<SG.ADV){cp=[dh[0]+.2,dh[1]+.24,dh[2]+1.5];cl=[dh[0],dh[1]+.2,dh[2]];fov=32}
  else{/* one shot per line: him coming, Damix waiting, the two of them; the last line, and the last word, in tight on his face */
   let i=SG.ADVL.findIndex(([t,d])=>T<t+d+1);if(i<0)i=9;const mid=[(sh[0]+dh[0])/2,(sh[1]+dh[1])/2,(sh[2]+dh[2])/2];
   if(i===9){cp=[sh[0]+f[0]*1.3+rt[0]*.25,sh[1]+.14,sh[2]+f[2]*1.3+rt[2]*.25];cl=[sh[0],sh[1]+.1,sh[2]];fov=30}
   else if(i%3===0){cp=[sh[0]+f[0]*2.2-rt[0]*.5,Math.max(sh[1]-.6,.55),sh[2]+f[2]*2.2-rt[2]*.5];cl=[sh[0],sh[1]+.05,sh[2]];fov=38}
   else if(i%3===1){cp=[dh[0]+.3,dh[1]+.24,dh[2]+1.45];cl=[dh[0],dh[1]+.2,dh[2]];fov=32}
   else{cp=[6.8,Math.max(sh[1],dh[1])+1.2,mid[2]+2.2];cl=[mid[0],mid[1]-.2,mid[2]];fov=46}}
  const sk=(T>SG.BOOM&&T<9.4?.25*(1-(T-SG.BOOM)/.85):0)+(DEFL.some(d=>Math.abs(T-d[0])<.1)?.05:0)+([...SG.K,...SG.K2].some(k=>T>k&&T<k+.13)?.075:0)+(SG.B.some(b=>T>b&&T<b+.3)?.18:0);
  if(sk>0){const j=n=>Math.sin(ct*(53+n*19)+n*2.3)*sk*.5;cp=[cp[0]+j(0),cp[1]+j(1),cp[2]]}
  return[[cp[0]+OX,cp[1],cp[2]+OZ],[cl[0]+OX,cl[1],cl[2]+OZ],fov]};
 /* ---- the shots: one for each line, and the silences between them, all on the one camera ---- */
 const shots=[];let at=T0;const shot=(t1,o)=>{const d=real(t1)-real(at);shots.push({d:d-.05,hold:.05,camf:camAt,...o});at=t1};
 shot(6.4,{wind:1.4,slam:{name:'ONE MONTH LATER',rank:'The Siege of Aridaxx'}});
 for(const[t,d,by,n]of LINES){if(t>at+.05)shot(t,{});shot(t+d,{by,foe:by==='damix'?1:0,v:'sev_'+n,say:SAY[n],...(n===50?{card:SEV_CARD}:n===54?{card:{name:'DAMIX CHOMPJAK',rank:'Cousin of the heir'}}:{})})}
 /* and on into the battle: Damix runs for the keep */
 const fin=SG.ADVEND+.2;shot(fin,{});
 const endCam=ct=>camAt(W(SG.ADVEND-.5));
 shots.push(SV('sevirrus',0,69,'Run, cousin. I do so love a chase.',null,{camf:endCam,hold:1.3}));
 const cut=[...pro,...shots];
 const flashes=[[W(SG.BOOM),'#ffffff',.9,.41],...[...SG.K,...SG.K2].map(k=>[W(k),'#ff1a1a',.32,.18]),...SG.B.map(b=>[W(b),'#ffffff',.45,.18])];
 const scene=SCN(cast,{local:1,fx,warp,flashes});
 return{cut,scene}})();

/* after the battle: the prequel's Assassination (its Chapter III), move for move. Its throne hall's doors are the inner gate of Alphinos
   (they are at z 14 there): the Emperor waits before his keep with Damix in front of him, sword drawn, and Sevirrus comes through the gate */
const HAKA_END=(()=>{const OZ=-31,OX=-4.5,PI=Math.PI,ang=(dx,dz)=>Math.atan2(dx,dz),M=pqMix,A=pqAdd,ss=sstep;
 const AS={THUD:[5.6,6.9],BURST:8.4,STOP:14.2,CHARGE:18.5,CLASH:[19.7,20.35,20.95],DISARM:21.6,STAB:22.5,RIP:24.7,DECAP:25.7,
  JDOWN:27.0,JSTRIKE:29.9,LEGCUT:30.6,IMPALE:45.6,JRIP:47.4,JDECAP:48.3,PICK:50.6,CROWN:52.6,CU:54.2,FADE:58.0};
 const LINES=[[10.0,3.9,'jakal',75],[13.9,4.6,'sevirrus',76],[18.5,2.2,'damix',77],[22.8,2.4,'sevirrus',78],[26.2,1.3,'jakal',79],[32.0,2.3,'jakal',80],
  [35.0,4.85,'sevirrus',81],[39.9,1.75,'jakal',82],[41.75,3.85,'sevirrus',83],[53.4,2.5,'sevirrus',84]];
 const SAY={75:'Hak. Put it down. You are still my son.',76:'Your son died the day you chose the throne over him.',77:'You will not touch him!',78:'Stay down, cousin.',
  79:'DAMIX!',80:'I gave you everything.',81:'You gave me a crown to kneel beneath. I’d rather wear it.',82:'…I loved you.',83:'I know. That’s why it had to be you.',84:'Long live the Emperor.'};
 /* slow motion on the two heads */
 const T0=3.4,SLOW=[[AS.DECAP-.2,AS.DECAP+.7,.35],[AS.JDECAP-.2,AS.JDECAP+.8,.35]];
 const real=T=>{let r=T-T0;for(const[a,b,s]of SLOW)r+=Math.max(0,Math.min(T,b)-a)*(1/s-1);return r};
 const unreal=ct=>{let r=ct,T=T0;for(const[a,b,s]of SLOW){if(T+r<=a)return T+r;r-=a-T;T=a;const n=(b-a)/s;if(r<=n)return T+r*s;r-=n;T=b}return T+r};
 const W=T=>T,warp=ct=>unreal(ct);
 const P=(T,x,z,r,m)=>[W(T),x+OX,z+OZ,r,m];
 /* ---- where they are (the prequel's numbers) ---- */
 const DM=[.1,3.65],JK0=[-.4,-1.2],JK1=[-.35,3.0];
 const sevXZ=T=>{let z=T<AS.BURST+.6?16:lerp(14.5,5.4,ss(AS.BURST+.6,AS.STOP,T)),x=0;
  if(T>AS.CHARGE)z=lerp(5.4,4.6,ss(AS.CHARGE,AS.CLASH[0],T));
  if(T>AS.JDOWN+1){const k=ss(AS.JDOWN+1,AS.JSTRIKE-.4,T);z=lerp(4.6,3.95,k);x=lerp(0,-.35,k)}
  if(T>AS.LEGCUT+1.2)z=lerp(3.95,3.35,ss(AS.IMPALE-1,AS.IMPALE-.3,T));
  if(T>AS.JDECAP+1.5){const k=ss(AS.PICK-1,AS.PICK,T);x=lerp(-.35,-.75,k);z=lerp(3.35,2.8,k)}return[x,z]};
 const damXZ=T=>T<AS.CHARGE?[.8,.15]:T<AS.CLASH[0]-.3?(k=>[lerp(.8,DM[0],k),lerp(.15,DM[1],k)])(ss(AS.CHARGE,AS.CLASH[0]-.3,T)):DM;
 const jakXZ=T=>T<AS.JDOWN?JK0:(k=>[lerp(JK0[0],JK1[0],k),lerp(JK0[1],JK1[1],k)])(ss(AS.JDOWN,AS.JSTRIKE-.5,T));
 const sevR=T=>{const s=sevXZ(T);let t=[0,-1];if(T>AS.CHARGE){const d=damXZ(T);t=[d[0]-s[0],d[1]-s[1]]}if(T>AS.DECAP+.8){const j=jakXZ(T);t=[j[0]-s[0],j[1]-s[1]]}if(T>AS.CU-.5)t=[0,-1];return ang(t[0],t[1])};
 /* the choreography runs on the prequel's clock (warp): every function below is given its T */
 const sevPath=T=>{const s=sevXZ(T),walk=T>AS.BURST+.6&&T<AS.STOP;
  return{x:s[0]+OX,z:s[1]+OZ,r:sevR(T),ph:(14.5-Math.max(s[1],5.4))*6,amt:walk?clamp((T-AS.BURST-.6)*2)*clamp((AS.STOP-T)*2):0}};
 /* ---- Sevirrus ---- */
 const sevPose=T=>{let p;
  if(T<AS.CHARGE)p=T>12?M('menace','idleBlade',.4):'menace';
  else if(T<AS.DISARM){const par=['parryR','parryL','parryHigh'],i=AS.CLASH.findIndex(c=>T<c+.3);p=i<0?'guard':M('guard',par[i],ss(AS.CLASH[i]-.25,AS.CLASH[i],T))}
  else if(T<AS.STAB-.35)p=M('guard','disarm',ss(AS.DISARM-.15,AS.DISARM,T));
  else if(T<AS.RIP)p=A(T<AS.STAB?M('thrustWind','thrust',ss(AS.STAB-.15,AS.STAB,T)):'thrust',{shoulderL:[-1.3,0,0],elbowL:[-.4,0,0]});
  else if(T<AS.DECAP-.3)p=M('ripOut','slashBack',ss(AS.RIP+.3,AS.DECAP-.3,T));
  else if(T<AS.JDOWN)p=M('slashBack','slashFollow',ss(AS.DECAP-.3,AS.DECAP,T));
  else if(T<AS.JSTRIKE-.2)p=M('slashFollow','guard',ss(AS.DECAP+.6,AS.DECAP+1.6,T));
  else if(T<AS.LEGCUT)p=M('guard','parryHigh',ss(AS.JSTRIKE-.2,AS.JSTRIKE,T));
  else if(T<AS.LEGCUT+.8)p=M('parryHigh','strikeLow',ss(AS.LEGCUT-.15,AS.LEGCUT,T));
  else if(T<AS.IMPALE-.4)p=A(M('strikeLow','menace',ss(AS.LEGCUT+.8,AS.LEGCUT+2,T)),{head:[.1,0,.15+Math.sin(T*.6)*.06]});
  else if(T<AS.JRIP)p=T<AS.IMPALE?M('menace','thrustWind',ss(AS.IMPALE-.4,AS.IMPALE-.1,T)):M('thrustWind','thrust',ss(AS.IMPALE-.1,AS.IMPALE+.05,T));
  else if(T<AS.JDECAP-.3)p=M('ripOut','slashWind',ss(AS.JRIP+.2,AS.JDECAP-.3,T));
  else if(T<AS.JDECAP+1.2)p=M('slashWind','slashFollow',ss(AS.JDECAP-.3,AS.JDECAP,T));
  else if(T<AS.PICK-.6)p=M('slashFollow','menace',ss(AS.JDECAP+1.2,AS.JDECAP+2,T));
  else if(T<AS.PICK+.6)p=M('menace','pickup',ss(AS.PICK-.6,AS.PICK,T));
  else if(T<AS.CROWN)p=M('pickup','crownSelf',ss(AS.PICK+.6,AS.CROWN,T));
  else p=M('crownSelf','menace',ss(AS.CROWN+.2,AS.CROWN+1.2,T));
  return p};
 /* ---- Damix: sword up before his uncle; the charge, three blows, disarmed, run through, made to kneel, and his head ---- */
 const damPose=(T,tm)=>{let d=T<AS.BURST?'guard':M('guard','damixFlinch',T<AS.CHARGE?ss(AS.BURST,AS.BURST+.4,T)*.4:0);
  if(T>AS.CHARGE)d='guard';
  if(T>AS.CLASH[0]-.4&&T<AS.DISARM){const w=['slashWind','slashBack','overhead'],h=['slashFollow','slashFollow','strikeDown'],i=Math.max(0,AS.CLASH.findIndex(c=>T<c+.3));d=M(w[i],h[i],ss(AS.CLASH[i]-.2,AS.CLASH[i],T))}
  if(T>AS.DISARM)d=M('disarmed','damixHorror',ss(AS.DISARM+.2,AS.STAB-.1,T));
  if(T>AS.STAB)d=A('impaled',{spine:[0,0,Math.sin(tm*30)*.03*(1-ss(AS.STAB,AS.RIP,T))]});
  if(T>AS.RIP)d=M('impaled','kneelUp',ss(AS.RIP,AS.RIP+.5,T));
  if(T>AS.DECAP)d=M('kneelUp','slumped',ss(AS.DECAP,AS.DECAP+.8,T));
  return d};
 /* ---- Jakal: on guard behind him; then down to his son, one stroke, the leg, on his knees, run through, and his head ---- */
 const jakPose=(T,tm)=>{let j='stand';
  if(T>AS.BURST)j=M('stand','guard',ss(AS.BURST+.5,AS.BURST+1.5,T)*.6);
  if(T>AS.DECAP+.3&&T<AS.JDOWN+.5)j=M(j,'damixHorror',ss(AS.DECAP+.3,AS.DECAP+.8,T));
  if(T>AS.JDOWN+.5&&T<AS.JSTRIKE-.5)j=M('damixHorror','guard',ss(AS.JDOWN+.5,AS.JDOWN+1.2,T));
  if(T>AS.JSTRIKE-.5&&T<AS.LEGCUT)j=T<AS.JSTRIKE?M('guard','overhead',ss(AS.JSTRIKE-.5,AS.JSTRIKE-.15,T)):M('overhead','strikeDown',ss(AS.JSTRIKE-.15,AS.JSTRIKE,T));
  if(T>AS.LEGCUT)j=M('hurt','kneelUp',ss(AS.LEGCUT,AS.LEGCUT+.6,T));
  if(T>AS.LEGCUT+.6&&T<AS.IMPALE)j=A('kneelUp',{head:[-.15-(T>39.9&&T<41.7?.15:0),0,0],spine:[Math.sin(tm*1.6)*.03,0,0]});
  if(T>AS.IMPALE)j=A(M('kneelUp','impaled',ss(AS.IMPALE,AS.IMPALE+.15,T)),{spine:[0,0,Math.sin(tm*26)*.03*(1-ss(AS.IMPALE,AS.JRIP,T))]});
  if(T>AS.JRIP)j=M('impaled','kneelUp',ss(AS.JRIP,AS.JRIP+.5,T));
  if(T>AS.JDECAP)j=M('kneelUp','slumped',ss(AS.JDECAP,AS.JDECAP+.9,T));
  return j};
 const STEEL={len:.86,col:[.95,.9,.78],w:.3};
 /* the crown comes off where the head lands; he picks it up and puts it on */
 const crownAt=[JK1[0]+.55,JK1[1]-1.15];
 const cast=[
  ['sevirrus',OX,16+OZ,PI,{path:sevPath,pq:ct=>sevPose(ct),blade:true,on:[[W(AS.BURST+1.2),0],[W(AS.BURST+1.6),1]]}],
  ['damix',.8+OX,.15+OZ,0,{path:ct=>{const T=ct,d=damXZ(T),s=sevXZ(T),run=T>AS.CHARGE&&T<AS.CLASH[0]-.3;
    return{x:d[0]+OX,z:d[1]+OZ,r:T<AS.CHARGE?0:ang(s[0]-d[0],s[1]-d[1]),ph:(d[1]-.15)*6,amt:run?1:0}},
   pq:ct=>damPose(ct,ct),tilt:ct=>{const T=ct;return T>AS.DECAP+.6?1.2*ss(AS.DECAP+.6,AS.DECAP+1.4,T):0},
   blade:STEEL,drop:[W(AS.DISARM),1.6,3.4,-1.2],
   behead:{t:W(AS.DECAP),v:[-.6,2.4,-2.6],spin:[6,3,2]},
   gore:[[W(AS.STAB),'spine',170,3.6,[0,.2,-1],.8],[W(AS.STAB),'spine',60,1.2,[0,-.3,-1],.3,AS.RIP-AS.STAB],[W(AS.DECAP),'neck',170,3.4,[-.12,1,-.5],1.4]],
   pool:[[W(AS.DECAP+1),DM[0]+OX,DM[1]+OZ+.3,.8]]}],
  ['jakal',JK0[0]+OX,JK0[1]+OZ,0,{path:ct=>{const T=ct,j=jakXZ(T),s=sevXZ(T),walk=T>AS.JDOWN+.5&&T<AS.JSTRIKE-.5;
    return{x:j[0]+OX,z:j[1]+OZ,r:ang(s[0]-j[0],s[1]-j[1])*(T<AS.JDOWN?ss(AS.BURST,AS.BURST+1,T):1),ph:(j[1]-JK0[1])*6,amt:walk?1:0}},
   pq:ct=>jakPose(ct,ct),tilt:ct=>{const T=ct;return T>AS.JDECAP+.7?-1.25*ss(AS.JDECAP+.7,AS.JDECAP+1.5,T):0},
   blade:STEEL,drop:[W(AS.LEGCUT),-1.2,1.5,.8],
   behead:{t:W(AS.JDECAP),v:[.9,2.2,-1.4],spin:[5,-4,3]},
   gore:[[W(AS.LEGCUT),'knee',110,2.6,[.3,.4,-.6],.9],[W(AS.IMPALE),'spine',180,3.8,[0,.3,-1],.8],[W(AS.IMPALE),'spine',60,1.1,[0,-.3,-1],.3,AS.JRIP-AS.IMPALE],
    [W(AS.JDECAP),'neck',170,3.4,[.18,1,-.28],1.4]],
   pool:[[W(AS.JDECAP+1.2),JK1[0]+OX,JK1[1]+OZ-.7,.9]]}]];
 const crown=[[0,{on:'own'}],[W(AS.JDECAP+1.1),{on:'ground',x:crownAt[0]+OX,z:crownAt[1]+OZ,tilt:[.25,0,.35],blend:0}],[W(AS.PICK),{on:'hand',who:0,hand:'l',tilt:[0,0,0],blend:.3}],
  [W(AS.CROWN),{on:'head',who:0,blend:.12}]];
 /* ---- the doors give; the blows ---- */
 const burst=(F,u,[x,y,z],n,sp,col,life,seed,s=.08,up=.3)=>{if(u<0||u>life*1.6)return;for(let i=0;i<n;i++){const L=life*(.5+.5*chRnd(seed,i,0));if(u>L)continue;
   const a=chRnd(seed,i,1)*6.283,e=clamp(chRnd(seed,i,2)*2-1+up,-1,1),v=sp*(.3+.7*chRnd(seed,i,3)),c=Math.sqrt(1-e*e);
   F.push({kind:'spark',x:x+Math.cos(a)*c*v*u,y:Math.max(.05,y+e*v*u-2.4*u*u),z:z+Math.sin(a)*c*v*u,s,col,t:u,life:L})}};
 const zz=p=>[p[0]+OX,p[1],p[2]+OZ];
 const fx=ct=>{const T=ct,F=[];
  AS.THUD.forEach((t,k)=>burst(F,T-t,zz([0,3,13.4]),40,2,[.9,.7,.5],.8,70+k,.1,-.2));
  burst(F,T-AS.BURST,zz([0,3,13.5]),180,8,[1.5,.75,.3],1.3,80,.14,.1);
  if(T>AS.BURST)F.push({kind:'glow',x:OX,y:4,z:16+OZ,s:3.4+Math.sin(ct*9)*.3,col:[1.4,.6,.2],t:.35,life:1});
  /* the blades meet */
  AS.CLASH.forEach((c,k)=>{const s=sevXZ(c);burst(F,T-c,zz([(s[0]+DM[0])/2,1.35,(s[1]+DM[1])/2]),50,4,[1.5,.9,.4],.45,90+k,.07)});
  burst(F,T-AS.DISARM,zz([DM[0]+.2,1.3,DM[1]+.4]),40,4,[1.5,.9,.4],.45,95,.07);
  {const s=sevXZ(AS.JSTRIKE);burst(F,T-AS.JSTRIKE,zz([(s[0]+JK1[0])/2,1.7,(s[1]+JK1[1])/2]),70,5,[1.5,.9,.4],.5,97,.08)}
  return{fx:F,bolts:[]}};
 /* ---- the camera (assaCamera) ---- */
 const HS=1.62;
 const heads=T=>{const s=sevXZ(T),d=damXZ(T),j=jakXZ(T);
  const dk=T>AS.DECAP?-1:ss(AS.RIP,AS.RIP+.5,T),jk=T>AS.JDECAP?-1:ss(AS.LEGCUT,AS.LEGCUT+.6,T);
  const pick=ss(AS.PICK-.6,AS.PICK,T)*(1-ss(AS.PICK+.6,AS.CROWN,T));
  return{sp:[s[0],0,s[1]],sh:[s[0],HS-.45*pick,s[1]],dh:dk<0?[d[0],1.0,d[1]]:[d[0],1.7-.5*dk,d[1]],jh:jk<0?[j[0],1.0,j[1]]:[j[0],1.74-.5*jk,j[1]],d,j}};
 const camAt=ct=>{const T=ct,{sp,sh,dh,jh,d,j}=heads(T),r=sevR(T),f=[Math.sin(r),0,Math.cos(r)],rt=[Math.cos(r),0,-Math.sin(r)];let cp,cl,fov=38;
  if(T<AS.THUD[0]){const k=ss(3.4,AS.THUD[0],T);cp=[lerp(-1.8,-1.2,k),2.6,lerp(-3.6,-3.2,k)];cl=[0,1.8,10];fov=44}
  else if(T<AS.BURST){cp=[1.6,1.9,2.4];cl=[(jh[0]+dh[0])/2,1.9,(jh[2]+dh[2])/2];fov=36}
  else if(T<10.0){cp=[1.2,1.6,6];cl=[0,2.2,14];fov=46}
  else if(T<14.2){cp=[jh[0]+.9,jh[1]+.05,jh[2]+1.8];cl=jh;fov=34}
  else if(T<18.0){cp=[sh[0]+f[0]*1.9+rt[0]*.3,sh[1]+.05,sh[2]+f[2]*1.9+rt[2]*.3];cl=sh;fov=34}
  else if(T<AS.STAB-.3){const mid=[(sp[0]+d[0])/2,1.2,(sp[2]+d[1])/2];cp=[mid[0]+3.2,1.6,mid[2]+.4];cl=mid;fov=40}
  else if(T<AS.DECAP+.9){const mid=[(sh[0]+dh[0])/2,(sh[1]+dh[1])/2-.15,(sh[2]+dh[2])/2];cp=[mid[0]+2,mid[1]+.2,mid[2]-.5];cl=mid;fov=34}
  else if(T<AS.JDOWN+.4){cp=[jh[0]-.6,jh[1],jh[2]+1.7];cl=jh;fov=34}
  else if(T<AS.LEGCUT+1){const mid=[(sp[0]+j[0])/2,1.2,(sp[2]+j[1])/2];cp=[mid[0]-3,1.5,mid[2]+.6];cl=mid;fov=40}
  else if(T<AS.IMPALE-.5){/* the conversation: Jakal on his knees looking up; Sevirrus above him */
   const i=LINES.findIndex(l=>T<l[0]+l[1]+.3),onJ=i>=0&&LINES[i][2]!=='sevirrus';
   if(onJ){cp=[jh[0]+1.35,jh[1]+.15,jh[2]+.5];cl=jh;fov=34}else{cp=[j[0]-.9,.75,j[1]+.1];cl=sh;fov=40}}
  else if(T<AS.JDECAP+1){const mid=[(sh[0]+jh[0])/2,(sh[1]+jh[1])/2-.1,(sh[2]+jh[2])/2];cp=[mid[0]-2.2,mid[1]+.25,mid[2]+.4];cl=mid;fov=34}
  else if(T<AS.CU){cp=[sp[0]+f[0]*2.6+rt[0]*1.1,1.3,sp[2]+f[2]*2.6+rt[2]*1.1];cl=[sp[0],1,sp[2]];fov=40}
  else{const k=ss(AS.CU,AS.FADE,T);cp=[sh[0]+f[0]*lerp(2.2,1.1,k),sh[1]+.12,sh[2]+f[2]*lerp(2.2,1.1,k)];cl=[sh[0],sh[1]+.12,sh[2]];fov=32}
  const hits=[...AS.THUD.map(t=>[t,.3]),[AS.BURST,.5],...AS.CLASH.map(t=>[t,.12]),[AS.STAB,.35],[AS.DECAP,.3],[AS.JSTRIKE,.2],[AS.IMPALE,.4],[AS.JDECAP,.4]];
  let sk=0;for(const[t,a]of hits)if(T>t&&T<t+a)sk=Math.max(sk,(a-(T-t))*.3);
  if(sk>0){const jj=n=>Math.sin(ct*(53+n*19)+n*2.3)*sk;cp=[cp[0]+jj(0),cp[1]+jj(1),cp[2]]}
  return[[cp[0]+OX,cp[1],cp[2]+OZ],[cl[0]+OX,cl[1],cl[2]+OZ],fov]};
 /* ---- the shots: one per line, and the silences between ---- */
 const shots=[];let at=T0;const shot=(t1,o)=>{const d=real(t1)-real(at);shots.push({d:d-.05,hold:.05,camf:camAt,...o});at=t1};
 shot(AS.THUD[0],{wind:1.1,slam:{name:'ALPHINOS KEEP',rank:'Minutes later'}});
 for(const[t,d,by,n]of LINES){if(t>at+.05)shot(t,{});shot(t+d,{by,foe:by==='sevirrus'?0:1,v:'sev_'+n,say:SAY[n]})}
 shot(AS.FADE+.4,{});shots[shots.length-1].hold=1.2;
 const flashes=[[W(AS.BURST),'#ffffff',.8,.4],...[AS.STAB,AS.DECAP,AS.LEGCUT,AS.IMPALE,AS.JDECAP].map(t=>[W(t),'#ff1a1a',.4,.3])];
 return{cut:shots,scene:SCN(cast,{local:1,fx,warp,flashes,crown})}})();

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
/* both of this chapter's scenes are the prequel's, in its throne hall: here the dais and throne of the Chompjaks before the keep of
   Alphinos (js/worlds.js). The prequel's hall is measured from the front edge of its dais, 0.6 high, the throne 3.2 behind it (DAIS) */
const DAIS=[-12,-42.5],DAIS_Y=.6;
/* before: the prequel's Chapter IV opening. Hak alone on the edge of the dais with his father's crown in his hands; a guard comes in
   with the news from the south, and he stands and puts the crown on */
const HAKK_CUT=(()=>{const OX=DAIS[0],OZ=DAIS[1],PI=Math.PI,M=pqMix,A=pqAdd,ss=sstep;
 const LINES=[[4.0,3.2,'sevirrus',85],[8.6,4.25,'sevirrus',86],[14.0,5.6,'sevirrus',87],[20.0,4.6,'sevirrus',88],[25.4,2.0,'sevirrus',89],[30.0,7.4,'guard',91],[37.6,2.4,'sevirrus',90]];
 const SAY={85:'He said he loved me.',86:'He said it the way he said everything. Like an order.',87:'Damix ran at me. He always ran at things. Until he didn’t.',
  88:'It’s done. It’s done, and I would do it again.',89:'…Wouldn’t I?',91:'Majesty. Arixal Chompjak marches on Kesh. Your mother and your sister ride with him.',90:'Enough is enough.'};
 const END=43.5,T0=1.0,HP=[.3,.35];
 /* seated, slumped over the crown; at the news he stands and puts it on */
 const sevPose=T=>{let p=A('sitEdge',{spine:[Math.sin(T*.9)*.02,0,0],head:[T>25&&T<28?-.2:0,Math.sin(T*.3)*.08,0]});
  if(T>35.4)p=M(p,'stand',ss(35.4,36.6,T));if(T>36.6)p=M('stand','crownSelf',ss(36.6,37.4,T)*(1-ss(37.6,38.4,T)));return p};
 const cast=[['sevirrus',HP[0]+OX,HP[1]+OZ,0,{pq:sevPose,lift:DAIS_Y}],
  ['chompy',OX,13+OZ,PI,{path:[[0,OX,13+OZ,PI],[27.6,OX,13+OZ,PI],[30.0,OX,3.2+OZ,PI]],pq:T=>T<30?'stand':M('stand','guardKneel',ss(30,30.6,T)),side:'b'}]];
 const crown=[[0,{on:'hand',who:0,hand:'both',tilt:[.5,0,0],blend:0}],[37.2,{on:'head',who:0,blend:.15}]];
 /* the camera (ch4IntroUpdate): his head, the crown in his hands, the guard coming up the hall */
 const camAt=T=>{const st=ss(35.4,36.6,T),sh=[HP[0],DAIS_Y+lerp(1.2,1.62,st),HP[1]-.18*(1-st)];let cp,cl,fov=34;
  if(T<8.4){const k=ss(1,8.4,T);cp=[lerp(2.4,1.2,k),1.6,lerp(6.5,3.6,k)];cl=[.3,1.2,.3];fov=40}
  else if(T<14){cp=[sh[0]+.5,sh[1]-.05,sh[2]+1.1];cl=sh}
  else if(T<20){cp=[1.0,1.35,2.3];cl=[HP[0],DAIS_Y+.75,HP[1]+.3]}
  else if(T<27.6){cp=[sh[0]-.6,sh[1]+.05,sh[2]+1.0];cl=sh;fov=32}
  else if(T<34.8){cp=[-1.6,1.4,1.6];cl=[0,1.0,2.4];fov=42}
  else{const k=ss(34.8,END,T);cp=[sh[0]+.15,sh[1]+.12,sh[2]+lerp(2.0,1.35,k)];cl=[sh[0],sh[1]+.2,sh[2]];fov=32}
  return[[cp[0]+OX,cp[1],cp[2]+OZ],[cl[0]+OX,cl[1],cl[2]+OZ],fov]};
 const shots=[];let at=T0;const shot=(t1,o)=>{shots.push({d:t1-at-.05,hold:.05,camf:camAt,...o});at=t1};
 shot(LINES[0][0],{wind:.9,slam:{name:'ALPHINOS',rank:'A month after the throne room'}});
 for(const[t,d,by,n]of LINES){if(t>at+.05)shot(t,{});shot(t+d,{by,foe:0,v:'sev_'+n,say:SAY[n],...(n===91?{card:{name:'ARIXAL CHOMPJAK',rank:'Cousin of the Emperor, marching on Kesh'}}:{})})}
 shot(END,{});shots[shots.length-1].hold=.8;
 return{cut:shots,scene:SCN(cast,{local:1,fx:STILL,warp:ct=>ct+T0,crown})}})();

/* after: the prequel's Chapter V opening. Back in Alphinos after Kesh, he comes apart in the throne hall: the blade into the dais, a guard
   killed for looking at him, the crown thrown down, three blows to the throne, the floor hacked at, and the crown back on, crooked */
const HAKK_END=(()=>{const OX=DAIS[0],OZ=DAIS[1],PI=Math.PI,M=pqMix,A=pqAdd,ss=sstep;
 const L=[[4.2,6.0,'sevirrus',93],[11.0,6.4,'sevirrus',94],[19.6,2.6,'guard',103],[22.4,2.4,'sevirrus',95],[28.6,6.2,'hakP',96],[36.0,7.0,'sevirrus',97],
  [44.0,4.4,'sevirrus',98],[49.6,5.0,'sevirrus',99],[57.4,4.6,'hakP',100],[63.2,5.0,'sevirrus',101],[70.0,9.2,'sevirrus',102]];
 const SAY={93:'Three strikes. He cuts my soldiers down in three strikes… and I could not land one. Not ONE.',94:'I took my father’s head. I took Damix’s heart. And Arixal rode away from me… whole.',
  103:'M-Majesty… the wounded are asking for—',95:'WHO TOLD YOU TO LOOK AT ME?!',96:'Mother held his banner. My own mother. She looked straight through me, like I was already dead.',
  97:'I can hear them. Every one I ever cut. They’re laughing now. Do you hear it? They are all LAUGHING.',98:'This crown was meant to make it quiet. Why is it so LOUD?',
  99:'I bled for this. I butchered for this. What MORE do you want from me?!',100:'Father… when you looked at me… is this what you saw?',101:'No. No. NO. I am not weak. I am NOT WEAK!',
  102:'Let them come to Alphinos. Let them all come. I will paint these walls with every last Chompjak… and then it will finally be quiet.'};
 /* the layout is retimed to the recordings (C5L): each line's new start and length, and the warp from the voices' time back to the layout */
 const C5L=[],C5W=[[0,0]];{let oP=0,nP=0;L.forEach(l=>{const s0=nP+(l[0]-oP),d=SEV_D[l[3]]+.3;C5L.push({s:s0,d});C5W.push([l[0],s0],[l[0]+l[1],s0+d]);oP=l[0]+l[1];nP=s0+d});C5W.push([83,nP+(83-oP)])}
 const c5Old=t=>{for(let i=1;i<C5W.length;i++){const[o0,n0]=C5W[i-1],[o1,n1]=C5W[i];if(t<=n1)return n1>n0?o0+(o1-o0)*(t-n0)/(n1-n0):o1}const[o,n]=C5W[C5W.length-1];return o+(t-n)};
 const c5New=T=>{for(let i=1;i<C5W.length;i++){const[o0,n0]=C5W[i-1],[o1,n1]=C5W[i];if(T<=o1)return o1>o0?n0+(n1-n0)*(T-o0)/(o1-o0):n1}const[o,n]=C5W[C5W.length-1];return n+(T-o)};
 const C5={KILL:25.1,CHOPS:[26.2,27.0],THRONE:[51.6,52.8,54.0],FLOOR:[64.4,65.3,66.2,67.2],END:83};
 /* slow motion as the guard dies (in the voices' time) */
 const S0=c5New(C5.KILL-.25),S1=c5New(C5.KILL+.7),SL=.3,T0=1.0;
 const realOf=Tn=>Tn-T0+Math.max(0,Math.min(Tn,S1)-S0)*(1/SL-1);
 const Tn=ct=>{const r=ct+T0;if(r<=S0)return r;const n=(S1-S0)/SL;if(r-S0<=n)return S0+(r-S0)*SL;return r-n+(S1-S0)};
 const warp=ct=>c5Old(Tn(ct));
 /* where he is: [t,x,y,z,facing] */
 const TR=[[0,0,.6,0,0],[10.6,0,.6,0,0],[12.6,-1.2,.6,-.4,-1.3],[14.8,1.0,.6,-.3,1.3],[16.8,0,.6,.1,0],[23.4,0,.6,.1,0],[24.5,0,0,1.75,0],[33.0,0,0,1.75,.15],[36.4,0,0,1.5,0],
  [41.5,.1,.6,-.4,-.2],[43.5,0,.6,-.4,0],[49.6,0,.6,-.4,0],[50.4,0,.6,-.5,PI],[51.3,0,.6,-2.25,PI],[55.4,0,.6,-2.25,PI],[56.6,0,.6,-2.2,0],[72.4,0,.6,-2.2,0],[74.2,.55,.6,-.55,0],
  [76.8,.55,.6,-.55,0],[79.0,.3,.6,.15,0]];
 const track=T=>{let i=0;while(i<TR.length-1&&TR[i+1][0]<=T)i++;const a=TR[i],b=TR[Math.min(i+1,TR.length-1)],u=b===a?0:clamp((T-a[0])/(b[0]-a[0])),k=ss(0,1,u);
  let f=b[4]-a[4];if(Math.abs(f)>PI)f-=Math.sign(f)*PI*2;let dist=0;for(let j=0;j<i;j++)dist+=Math.hypot(TR[j+1][1]-TR[j][1],TR[j+1][3]-TR[j][3]);
  const Lg=Math.hypot(b[1]-a[1],b[3]-a[3]),moving=b!==a&&u>.02&&u<.98&&Lg>.2,sp=moving?Lg/(b[0]-a[0])*6*u*(1-u):0;
  return{x:lerp(a[1],b[1],k),y:lerp(a[2],b[2],k),z:lerp(a[3],b[3],k),r:a[4]+f*k,ph:(dist+Lg*k)*6,amt:moving?clamp((sp-.15)/1.4):0}};
 /* his body (ch5Update), and the fine tremor that runs through it */
 const sevPose=T=>{let p,fit=.04;const heave={spine:[Math.sin(T*5.5)*.05,0,0]};
  if(T<7){p='kneel';fit=.06}
  else if(T<9.2)p=M('kneel','menace',ss(7,9,T));
  else if(T<10.6)p=T<9.45?M('menace','overhead',ss(9.2,9.4,T)):M('overhead','strikeLow',ss(9.45,9.55,T));
  else if(T<17){p=M('strikeLow','menace',ss(10.6,11.4,T));fit=.1}
  else if(T<22.4)p=M('menace','idleBlade',ss(17,18,T));
  else if(T<23.4){p='roar';fit=.14}
  else if(T<24.5)p=M('roar','guard',ss(23.4,23.8,T));
  else if(T<C5.KILL)p=M('guard','overhead',ss(24.5,24.85,T));
  else if(T<25.9)p=M('overhead','strikeDown',ss(C5.KILL-.02,C5.KILL+.06,T));
  else if(T<28){const c=C5.CHOPS.find(t=>T<t+.35)||27.0;p=T<c-.25?M('strikeDown','overhead',ss(c-.6,c-.25,T)):M('overhead','strikeLow',ss(c-.05,c+.05,T))}
  else if(T<35.6){p=A(M('strikeLow','pant',ss(28,29,T)),heave);fit=.05}
  else if(T<43.5){p=M('pant','clutchHead',ss(35.6,36.6,T));fit=.08+ss(38,42.6,T)*.16}
  else if(T<45.4)p=M('clutchHead','crownSelf',ss(43.5,44.6,T));
  else if(T<47.6){p=M('crownSelf','holdCrown',ss(45.4,46,T));fit=.05}
  else if(T<49.6)p=M('holdCrown','slamL',ss(47.6,47.9,T));
  else if(T<51.2)p=M('slamL','menace',ss(49.6,50.2,T));
  else if(T<55.4){const c=C5.THRONE.find(t=>T<t+.45)||C5.THRONE[2];p=T<c-.08?M('guard','overhead',ss(c-.65,c-.3,T)):M('overhead','strikeDown',ss(c-.08,c+.04,T));fit=.06}
  else if(T<57.2)p=A(M('strikeDown','kneel',ss(55.8,57,T)),heave);
  else if(T<63.2){const k=ss(57,58.5,T);p=A('kneel',{head:[-.55*k,0,0],neck:[-.3*k,0,0],spine:[-.1*k,0,0]});fit=.025}
  else if(T<68.6){const c=C5.FLOOR.find(t=>T<t+.4);p=!c?'kneelHack':T<c-.06?M('kneelHack','kneelRaise',ss(c-.5,c-.25,T)):M('kneelRaise','kneelHack',ss(c-.06,c+.03,T));if(T<64)p=M('kneel','kneelRaise',ss(63.2,63.9,T));fit=.12}
  else if(T<72.4){p=M('kneelHack','kneel',ss(68.6,69.6,T));fit=.02}
  else if(T<74.2)p=M('kneel','idleBlade',ss(72.4,73.2,T));
  else if(T<75.4)p=M('idleBlade','kneelOne',ss(74.2,74.8,T));
  else if(T<76.4)p=M('kneelOne','stand',ss(75.4,76.1,T));
  else if(T<77.6)p=M('stand','crownSelf',ss(76.4,77,T)*(1-ss(77.2,77.6,T)));
  else p=M('stand','menace',ss(77.6,78.6,T));
  return A(p,pqTremor(fit))};
 /* the guard: comes in, kneels, looks up, and dies for it */
 const G0=[0,3.0];
 const gPose=T=>T<19?'stand':T<C5.KILL?A(M('stand','guardKneel',ss(19,19.6,T)),{head:[-.35*ss(22.6,23,T),0,0]}):M('guardKneel','collapse',clamp((T-C5.KILL)*1.1));
 const cast=[
  ['sevirrus',OX,OZ,0,{path:T=>{const q=track(T);return{x:q.x+OX,z:q.z+OZ,r:q.r,ph:q.ph,amt:q.amt}},lift:T=>track(T).y,pq:sevPose,blade:true,on:[[0,.5],[22.35,.5],[22.4,1]]}],
  ['chompy',OX,13+OZ,PI,{path:[[0,OX,13+OZ,PI],[15,OX,13+OZ,PI],[19,G0[0]+OX,G0[1]+OZ,PI]],pq:gPose,tilt:[[C5.KILL,0],[C5.KILL+.91,1.35]],side:'b',
   behead:{t:C5.KILL,v:[.35,3.2,-2.2],spin:[6,3,2]},
   gore:[[C5.KILL,'spine',150,4.2,[0,1,0],1.2],[C5.KILL,'neck',110,2.2,[0,1,-.3],.8,.9],...C5.CHOPS.map(c=>[c,'spine',90,3.0,[0,1,0],1.3])],
   pool:[[C5.KILL+.8,G0[0]+OX,G0[1]+OZ-.9,.85]]}]];
 /* the crown: on, crooked; off and held; smashed down onto the dais; picked up, and put back on crooked */
 const crown=[[0,{on:'head',who:0,tilt:[0,0,.12],blend:0}],[45.0,{on:'hand',who:0,hand:'l',tilt:[.3,0,0],blend:.2}],
  [47.85,{on:'ground',x:.25+OX,z:.25+OZ,y:DAIS_Y,tilt:[PI/2-.12,.4,0],blend:.18}],[75.0,{on:'hand',who:0,hand:'l',tilt:[.3,0,0],blend:.25}],[77.0,{on:'head',who:0,tilt:[.05,.2,.22],blend:.15}]];
 /* sparks: the blade into the dais, the throne, the floor */
 const burst=(F,u,[x,y,z],n,sp,col,life,seed,s=.08,up=.3)=>{if(u<0||u>life*1.6)return;for(let i=0;i<n;i++){const Lf=life*(.5+.5*chRnd(seed,i,0));if(u>Lf)continue;
   const a=chRnd(seed,i,1)*6.283,e=clamp(chRnd(seed,i,2)*2-1+up,-1,1),v=sp*(.3+.7*chRnd(seed,i,3)),c=Math.sqrt(1-e*e);
   F.push({kind:'spark',x:x+Math.cos(a)*c*v*u,y:Math.max(DAIS_Y+.02,y+e*v*u-2.4*u*u),z:z+Math.sin(a)*c*v*u,s,col,t:u,life:Lf})}};
 const tipAt=T=>{const q=track(T);return[q.x+Math.sin(q.r)*.9+OX,DAIS_Y+.02,q.z+Math.cos(q.r)*.9+OZ]};
 const fx=T=>{const F=[];
  burst(F,T-9.5,tipAt(9.5),120,5,[1.5,.5,.3],.6,11,.08,.4);
  C5.THRONE.forEach((c,k)=>burst(F,T-c,[OX,2.0+k*.2,-2.95+OZ],k===2?200:120,6,[1.5,.8,.4],.8,20+k,.1,.1));
  C5.FLOOR.forEach((c,k)=>burst(F,T-c,tipAt(c),90,5,[1.5,.4,.3],.6,30+k,.08,.4));
  return{fx:F,bolts:[]}};
 /* the hall goes red with him; the screen comes apart */
 const tint=T=>{const r=T>36&&T<43?.12+.1*Math.max(0,Math.sin(T*4)):T>63.2&&T<68.6?.18:0,b=T>68.6&&T<69.6?.55*Math.sin((T-68.6)*PI):0;
  return b>r?['#000000',b]:['#ff1020',r+(T>22.4&&T<23.2?.25:0)]};
 const flashes=[[C5.KILL,'#ff1a1a',.55,.45],...C5.CHOPS.map(c=>[c,'#ff1a1a',.4,.35]),...C5.FLOOR.map((c,k)=>[c,'#ff1a1a',.3+k*.1,.35]),[C5.THRONE[2],'#ffffff',.35,.25]];
 /* the camera */
 const camAt=T=>{const q=track(T),sy=q.y+(T<9.2||(T>55.8&&T<75.4)?1.15:T>35.6&&T<43.5?1.5:1.62),sh=[q.x,sy,q.z];let cp,cl,fov=36;
  if(T<10.4){const k=ss(1,10.2,T);cp=[lerp(1.8,1.0,k),lerp(1.2,1.5,k),lerp(5.6,3.2,k)];cl=[0,lerp(1.0,1.0+(sh[1]-1.0)*.6,k),0];fov=40}
  else if(T<17.6){cp=[sh[0]+2,1.55,sh[2]+2.2];cl=sh}
  else if(T<22.4){cp=[1.35,1.9,-.7];cl=[0,.8,3.0];fov=44}
  else if(T<24.4){cp=[sh[0]+.2,sh[1]+.12,sh[2]+1.25];cl=[sh[0],sh[1]+.12,sh[2]];fov=32}
  else if(T<28.4){cp=[2.6,.95,2.9];cl=[0,.9,2.3];fov=40}
  else if(T<35.4){cp=[.45,.32,3.5];cl=sh;fov=40}
  else if(T<43.4){const a=(T-35.4)*.3-.4;cp=[sh[0]+Math.sin(a)*1.5,sh[1]+.25,sh[2]+Math.cos(a)*1.7];cl=[sh[0],sh[1]-.05,sh[2]];fov=36}
  else if(T<49.4){cp=[sh[0]+1.2,sh[1]+.1,sh[2]+1.7];cl=T<48?[sh[0],sh[1]-.15,sh[2]]:[.25,DAIS_Y+.1,.25];fov=38}
  else if(T<56.4){cp=[3.2,1.9,-.6];cl=[0,1.6,-2.8];fov=42}
  else if(T<62.8){const k=ss(56.4,62.6,T);cp=[sh[0]+.15,sh[1]-.12,sh[2]+lerp(1.6,1.05,k)];cl=[sh[0],sh[1]+.08,sh[2]];fov=32}
  else if(T<68.8){cp=[1.3,1.25,.5];cl=[0,.95,-2.2];fov=46}
  else if(T<74.6){cp=[1.8,1.4,1.6];cl=[sh[0],sh[1]-.4,sh[2]];fov=40}
  else{const k=ss(74.6,C5.END-2,T);cp=[sh[0]+lerp(.6,.12,k),sh[1]+.18,sh[2]+lerp(1.9,1.15,k)];cl=[sh[0],sh[1]+.2,sh[2]];fov=34}
  const hit=[[9.5,.35],[C5.KILL,.6],...C5.CHOPS.map(c=>[c,.4]),...C5.THRONE.map((c,k)=>[c,k===2?.7:.4]),...C5.FLOOR.map((c,k)=>[c,.35+k*.08])];let sk=0;for(const[t,a]of hit)if(T>t&&T<t+a)sk=Math.max(sk,(a-(T-t))*.12);
  if((T>36&&T<43.4)||(T>63.2&&T<68.6))sk=Math.max(sk,.02);
  if(sk>0){const j=n=>Math.sin(T*(61+n*23)+n*2.3)*sk;cp=[cp[0]+j(0),cp[1]+j(1),cp[2]]}
  return[[cp[0]+OX,cp[1],cp[2]+OZ],[cl[0]+OX,cl[1],cl[2]+OZ],fov]};
 const shots=[];let at=T0;const shot=(t1,o)=>{shots.push({d:realOf(t1)-realOf(at)-.05,hold:.05,camf:camAt,...o});at=t1};
 shot(C5L[0].s,{wind:1.2,slam:{name:'ALPHINOS',rank:'After Kesh'}});
 L.forEach(([,, by,n],i)=>{const{s,d}=C5L[i];if(s>at+.05)shot(s,{});shot(s+d,{by,foe:0,v:'sev_'+n,say:SAY[n],...(n===95?{shake:.12}:{})})});
 shot(c5New(C5.END-1),{});shots[shots.length-1].hold=1.0;
 return{cut:shots,scene:SCN(cast,{local:1,fx,warp,tint,flashes,crown})}})();

BATTLES.hakK={name:'THE BATTLE OF KESH',title:'The Battle of Kesh',when:'THE PLAIN OF KESH, ARIDAXX, 1790 A.D.',set:'kesh',clock:"30'00\"00",clockName:'Arixal’s reinforcements arrive in',place:'Kesh',
 blue:'The Emperor',red:'Arixal’s rebellion',lists:['The Emperor’s army','Arixal’s rebellion'],key:['Emperor Sevirrus','Arixal'],raceBeacons:1,
 units:[
  BCH({name:'Sevirrus',rank:'Emperor of the Chompy Empire',pos:[0,.70],lead:1,you:1,model:'sevirrus',morale:8,troops:1.3,officers:['Vexan','Orrik']}),
  SEV({name:'Zarkam',rank:'Officer of the Cult of Zark',pos:[-.20,.62],model:'cultist',morale:5,troops:1,officers:['Ilkar']}),
  SEV({name:'Almak',rank:'Officer of the Cult of Zark',pos:[.20,.62],model:'cultist',morale:5,troops:1}),
  SEV({name:'Tamix',rank:'Officer of the Cult of Zark',pos:[0,.52],model:'cultistf',morale:5,troops:.9}),
  BCH({name:'Talmax',rank:'Captain of the Imperial Guard',pos:[-.45,.48],model:'chompy',morale:4,troops:.9}),
  BCH({name:'Druna',rank:'Captain of the Imperial Guard',pos:[.45,.40],model:'chompyf',morale:4,troops:.85}),
  ICH({name:'Arixal Chompjak',rank:'Cousin of the Emperor',pos:[0,-.72],lead:1,model:'arixal',morale:8,troops:1.4,officers:['Suvri','Kiv Chompjak','Zhar Chompjak','Ulma Chompjak']}),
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
 scene:HAKK_CUT.scene,cut:HAKK_CUT.cut,after:HAKK_END.cut,afterScene:HAKK_END.scene,cutSet:'alphinos',afterSet:'alphinos'};

/* ================= CHAPTER 3: THE BATTLE OF ALPHINOS. Alphinos, 1800 ================= */
/* the castle turned round (ALPHINOS_N) for the battle: the keep is to the north, Sevirrus holds it. Arixal comes up from the south and
   Jazmak's host is camped under the western wall; they hate each other almost as much as they hate him, so it is a three-way battle.
   Both cutscenes are played in the castle the right way round (cutSet), so the dais and throne of HAKK_CUT are where they were */
/* the prequel's retiming of a scene to its recordings: lines [[start,length,...,voice]] laid out in the scene's own time are moved so
   each one lasts as long as its voice; old(t) is the layout time at real time t, nu(T) the real time of layout time T */
const RETIME=(L,end,pad=.3)=>{const S=[],W=[[0,0]];let oP=0,nP=0;L.forEach(l=>{const s0=nP+(l[0]-oP),d=SEV_D[l[l.length-1]]+pad;S.push({s:s0,d});W.push([l[0],s0],[l[0]+l[1],s0+d]);oP=l[0]+l[1];nP=s0+d});W.push([end,nP+(end-oP)]);
 const old=t=>{for(let i=1;i<W.length;i++){const[o0,n0]=W[i-1],[o1,n1]=W[i];if(t<=n1)return n1>n0?o0+(o1-o0)*(t-n0)/(n1-n0):o1}const[o,n]=W[W.length-1];return o+(t-n)};
 const nu=T=>{for(let i=1;i<W.length;i++){const[o0,n0]=W[i-1],[o1,n1]=W[i];if(T<=o1)return o1>o0?n0+(n1-n0)*(T-o0)/(o1-o0):n1}const[o,n]=W[W.length-1];return n+(T-o)};
 return{S,old,nu}};
/* before: the prequel's Chapter V opening, then Jazmak's speech to his host. Ten years on, Hak stands before the throne with his hands
   behind his back; a guard brings the news of Arixal and Jazmak, he turns, draws his blade and goes out to meet them. Then the lower city:
   Jazmak, Jakal's brother and Damix's father, names the enemy, turns to his soldiers, and sends them up the hill to the keep */
const HAKD_CUT=(()=>{const OX=DAIS[0],OZ=DAIS[1],PI=Math.PI,M=pqMix,A=pqAdd,ss=sstep;
 const SEV5=[[4.2,7.0,'guard',142],[11.8,4.2,'sevirrus',143],[16.6,7.0,'guard',144],[24.2,4.4,'sevirrus',145],[29.2,4.9,'sevirrus',146],[34.7,3.0,'sevirrus',147]];
 const JAZ=[[5.2,2.6,104],[9.6,6.2,105],[16.6,7.2,106],[24.6,6.2,107],[31.6,6.8,108],[39.2,6.2,109]],JZ_END=51;
 const SAY={142:'Majesty. Arixal Chompjak is at the southern gate, with what is left of the south behind him.',143:'Ten years. My cousin is nothing if not patient.',
  144:'And Jazmak’s host is camped beneath the western wall. He has sworn to take your head, Majesty.',145:'For Damix. Of course. Fathers never forget.',
  146:'Open the gates. I will not wait for them inside my own house.',147:'Alphinos does not fall tonight.',
  104:'The enemy is at Alphinos.',105:'That little bastard took his own father’s head and parked his arse on a dead man’s throne.',
  106:'I watched him run at Kesh. Five hundred years I’ve lived, and I swear to hell it’s the best damn thing I’ve ever seen.',
  107:'He’s hiding behind my brother’s walls like a rat in a bloody drain. So we go down the drain.',
  108:'Sevirrus. Hak. Emperor. I don’t give a damn what he calls himself. He bleeds the same as the rest of us.',
  109:'Sharpen everything you own. By tomorrow night I want that son of a bitch’s crown in the mud.'};
 /* time: the throne room runs as the prequel's (from T0); at A1 it cuts to Jazmak, whose speech is retimed to its recordings (JR) and
   whose layout time is handed on as 100+T, so every function below knows which scene it is in */
 const T0=1.0,A1=39.4,J0=.6,JR=RETIME(JAZ,JZ_END),rJ=Tn=>A1+Tn-J0;
 const warp=ct=>{const r=ct+T0;return r<A1?r:100+JR.old(r-A1+J0)};
 /* ---- the throne room (sev5Update) ---- */
 const sevZ=T=>-1.6+Math.max(0,T-33.4)*1.1;
 /* (he goes out past the kneeling guard, a little to his left) */
 const sevX=T=>.9*ss(33.4,35.8,T);
 const sevPath=W=>{const T=Math.min(W,A1),z=sevZ(T);return{x:sevX(T)+OX,z:z+OZ,r:PI-ss(11.0,12.4,T)*PI+.3*ss(33.4,34,T)*(1-ss(35.2,36,T)),ph:z*6,amt:T>33.4?ss(33.4,33.8,T):0}};
 const sevPose=W=>{const T=Math.min(W,A1);let p=A(M('stand','handsBack',ss(0,1,T)),{spine:[Math.sin(T*1.1)*.01,0,0],head:[T<11?-.12:0,0,0]});
  if(T>29.0)p=M(p,'idleBlade',ss(29.0,30.0,T));return p};
 /* he steps down off the front of the dais as he goes */
 const sevLift=W=>{const z=sevZ(Math.min(W,A1));return DAIS_Y*(1-ss(-.05,.35,z))};
 const gPose=W=>{const T=Math.min(W,A1);return T<4.0?'stand':M('stand','guardKneel',ss(4.0,4.8,T))};
 const cast=[
  ['sevirrus',OX,-1.6+OZ,PI,{path:sevPath,pq:sevPose,lift:sevLift,blade:true,on:[[0,0],[29.2,0],[30.0,1]],show:[0,99]}],
  ['chompy',OX,13+OZ,PI,{path:[[0,OX,13+OZ,PI],[.5,OX,13+OZ,PI],[4.0,OX,3.2+OZ,PI],[33.4,OX,3.2+OZ,PI],[33.9,OX,3.2+OZ,PI+.6]],pq:gPose,side:'b',show:[0,99]}]];
 const crown=[[0,{on:'head',who:0,blend:0}]];
 /* ---- below Alphinos: Jazmak on the avenue of the lower city, the keep on its hill before him and his host at his back (jazUpdate) ---- */
 const JO=[0,65],JI=cast.length;
 const jzPose=W=>{const T=W-100;if(T<0)return'stand';let p='stand';
  if(T<8.2)p=M('stand','jzPoint',ss(4.6,5.2,T)*(1-ss(7.8,8.2,T)));
  else if(T<9.6)p=A('stand',{spine:[0,Math.sin((T-8)*6)*.05,0]});
  else if(T<16.6)p=M('stand','gesture',ss(10.6,11.2,T)*(1-ss(13.8,14.4,T)));
  else if(T<24.6)p=M('stand','jzLaugh',ss(19.0,19.5,T)*(1-ss(21.2,21.8,T)));
  else if(T<31.6)p=M('stand','jzChop',Math.max(ss(26.2,26.5,T)*(1-ss(26.9,27.3,T)),ss(28.6,28.9,T)*(1-ss(29.4,29.9,T))));
  else if(T<39.2)p=T<35?M('stand','jzOpen',ss(31.8,32.4,T)*(1-ss(34.4,35,T))):M('stand','jzChop',ss(35.6,35.9,T)*(1-ss(37.4,38,T)));
  else p=M('stand','jzFist',ss(43.4,44.0,T));
  return A(p,{spine:[Math.sin(T*1.6)*.015,0,0],head:[0,Math.sin(T*.5)*.05,0]})};
 cast.push(['jazmak',JO[0],JO[1],PI,{path:W=>({x:JO[0],z:JO[1],r:lerp(PI,0,ss(8.0,9.2,W-100)),ph:0,amt:0}),pq:jzPose,show:[99,1e9]}]);
 /* his company: two ranks at ease, laughing with him, and every rifle in the air at the end */
 for(let k=0;k<16;k++){const r=k<8?0:1,x=(k%8-3.5)*.95+(r?.45:0),z=4.4+r*1.3,ph=chRnd(k,7,1)*6,up=W=>ss(44.0+(k%5)*.08,44.6+(k%5)*.08,W-100);
  cast.push([k%3===1?'chompyf':'chompy',JO[0]+x,JO[1]+z,PI+(chRnd(k,7,2)-.5)*.15,{side:'y',show:[99,1e9],
   pq:W=>{const T=W-100,u=up(W);let p=A('rifleRest',{spine:[Math.sin(T*1.3+ph)*.02,0,0],head:[0,Math.sin(T*.4+ph)*.06,0]});
    if(T>19&&T<21.8)p=A(p,{spine:[-.08+Math.sin(T*9+ph)*.04,0,0],head:[-.15,0,0]});
    if(u>0)p=M(p,A('rifleSwing',{spine:[0,Math.sin(T*10+ph)*.06,0]}),u);return p},
   lift:W=>up(W)>.9?Math.abs(Math.sin((W-100)*7+ph))*.08:0}])}
 /* and the rest of the host on the ground behind them */
 for(let k=0;k<24;k++){const x=(chRnd(k,8,1)-.5)*16,z=8+chRnd(k,8,2)*9,ph=chRnd(k,8,3)*6,up=W=>ss(44.2+chRnd(k,8,4)*.5,44.8+chRnd(k,8,4)*.5,W-100);
  cast.push([k%3===1?'chompyf':'chompy',JO[0]+x,JO[1]+z,PI+(chRnd(k,8,5)-.5)*.3,{side:'y',show:[99,1e9],
   pq:W=>{const T=W-100,u=up(W),p=A('rifleRest',{spine:[Math.sin(T*1.3+ph)*.02,0,0]});return u>0?M(p,A('rifleSwing',{spine:[0,Math.sin(T*10+ph)*.06,0]}),u):p}}])}
 /* ---- the cameras ---- */
 const camSev=T=>{const z=sevZ(T),x=sevX(T),sh=[x,sevLift(T)+1.62,z],gh=[0,T<4.4?1.62:1.2,lerp(13,3.2,ss(.5,4,T))+.1],li=SEV5.find(([t,d])=>T>=t&&T<t+d);let cp,cl,fov=34;
  if(T<4.2){const k=ss(0,4.2,T);cp=[lerp(3.2,2.2,k),2.4,lerp(6.5,4.5,k)];cl=[0,1.6,-1.8]}
  else if(li&&li[2]==='guard'){cp=[gh[0]+1.6,gh[1]+.35,gh[2]-2.6];cl=[gh[0],gh[1]-.1,gh[2]];fov=36}
  else if(T<34.6){cp=[sh[0]+.7,sh[1]-.05,sh[2]+1.5];cl=sh;fov=30}
  else{cp=[x+2.6,1.8,z+4.2];cl=[x,1.4,z];fov=40}
  return[[cp[0]+OX,cp[1],cp[2]+OZ],[cl[0]+OX,cl[1],cl[2]+OZ],fov]};
 /* the top of the great tower of the keep, from Jazmak */
 const KEEP=[-8-JO[0],50,-64-JO[1]];
 const camJaz=T=>{const hd=[0,1.66,0];let cp,cl,fov=38;
  if(T<4.6){const k=ss(0,4.6,T);cp=[lerp(1.8,.8,k),lerp(5,3.4,k),lerp(15,11.5,k)];cl=[-1,lerp(3,1.6,k),-40];fov=44}
  else if(T<8.0){cp=[.75,1.5,1.7];cl=KEEP;fov=50}
  else if(T<9.6){cp=[.3,1.25,3.1];cl=[0,1.45,0];fov=40}
  else if(T<16.6){cp=[.85,1.7,2.3];cl=hd;fov=36}
  else if(T<20.4){cp=[-1.1,1.95,-1.9];cl=[.4,1.2,5.2];fov=44}
  else if(T<24.6){cp=[hd[0]+.45,hd[1]-.02,hd[2]+1.75];cl=[hd[0],hd[1]+.02,hd[2]];fov=34}
  else if(T<31.6){const k=ss(24.6,31.6,T);cp=[hd[0]-.3,hd[1]+.02,hd[2]+lerp(1.9,1.4,k)];cl=[hd[0],hd[1]+.04,hd[2]];fov=34}
  else if(T<39.2){cp=[2.1,1.65,1.7];cl=[0,1.5,.3];fov=40}
  else if(T<45.4){cp=[.7,1.05,2.3];cl=[0,1.9,0];fov=46}
  else{const k=ss(45.4,JZ_END,T);cp=[lerp(1.2,0,k),lerp(2.6,11,k),lerp(3.2,24,k)];cl=[0,lerp(1.7,-1.5,k),lerp(0,-30,k)];fov=46}
  return[[cp[0]+JO[0],cp[1],cp[2]+JO[1]],[cl[0]+JO[0],cl[1],cl[2]+JO[1]],fov]};
 const camAt=W=>W<100?camSev(W):camJaz(W-100);
 /* the dip to black between the two, and the fade at the end */
 const tint=W=>{if(W<100)return['#000000',ss(A1-.8,A1,W)];const T=W-100;return['#000000',T<1.8?1-T/1.8:T>JZ_END-2?clamp((T-JZ_END+2)/1.6):0]};
 /* the shots, in real time from the start of the throne room (T0) */
 const shots=[];let at=T0;const shot=(t1,o)=>{shots.push({d:t1-at-.05,hold:.05,camf:camAt,...o});at=t1};
 shot(SEV5[0][0],{wind:1.2,slam:{name:'ALPHINOS',rank:'Ten years after Kesh'}});
 for(const[t,d,by,n]of SEV5){if(t>at+.05)shot(t,{});shot(t+Math.max(d,SEV_D[n]+.1),{by,foe:0,v:'sev_'+n,say:SAY[n],...(n===147?{shake:.04}:{})})}
 shot(A1,{});
 JR.S.forEach(({s,d},i)=>{const n=JAZ[i][2],t=rJ(s);if(t>at+.05)shot(t,{...(i===0?{slam:{name:'BELOW ALPHINOS',rank:'Jazmak’s host'}}:{})});
  shot(t+d,{by:'jazmak',foe:JI,v:'sev_'+n,say:SAY[n],...(n===104?{card:{name:'JAZMAK CHOMPJAK',rank:'Brother of Jakal XVI, father of Damix'}}:n===109?{shake:.05}:{})})});
 shot(rJ(JR.nu(JZ_END-.4)),{});shots[shots.length-1].hold=.4;
 return{cut:shots,scene:SCN(cast,{local:1,fx:STILL,warp,tint,crown})}})();
/* after: the prequel's ending. The keep has fallen to Arixal. In the hall, before the dais, the Emperor kneels in irons with the mask
   off (from here he is Hak, in hakP): Arixal over him with the crown in his hand, his mother and sister watching, Arixal's soldiers round
   them. He tells them what the Cult of Zark made of him, asks for a cell, swears to end the Cult, and is led out */
const HAKD_END=(()=>{const OX=DAIS[0],OZ=DAIS[1],PI=Math.PI,M=pqMix,A=pqAdd,ss=sstep;
 const L=[[4.2,5.4,'sevirrus',112],[10.4,4.0,'sevirrus',113],[15.6,5.6,'hakP',114],[22.2,7.2,'hakP',115],[30.4,5.8,'hakP',116],[37.2,6.0,'hakP',117],[44.4,7.2,'hakP',118]];
 const SAY={112:'Go on, then. Look at me. This is what the Emperor of Aridaxx comes to.',113:'You want to know why. All of you want to know why.',
  114:'The Cult of Zark. They found me years ago. They called me their Prince.',115:'Every word I spoke was theirs. Carax. My father. Damix. They told me what to do, and I did it.',
  116:'I’m not asking you to forgive me. I don’t deserve it, and I wouldn’t want it.',117:'Let me do the time. Lock me in the deepest cell in Alphinos. I won’t fight you.',
  118:'And when I come out… I will find the Cult of Zark, and I will stop them. Every last one.'};
 const E={LEAD:53,OUT:60.5,CARD1:62,CARD2:67,END:73},T0=.8,R=RETIME(L,E.END),warp=ct=>R.old(ct+T0);
 /* Hak: knelt in irons; he looks up at Arixal, bows his head through the worst of it, lifts it again for the vow; then they take him out */
 const lead=T=>ss(E.LEAD,E.LEAD+1.4,T),walkZ=T=>Math.max(0,T-E.LEAD-1.4)*1.1;
 const KC={...PQ.kneel,...PQ.cuffs},SC={...PQ.stand,...PQ.cuffs};
 const hakPose=T=>{const bow=ss(21.6,22.6,T)*(1-ss(35.8,36.8,T)),up=(1-bow)*(1+.25*ss(44.4,46,T));
  const p=A(KC,{spine:[Math.sin(T*1.4)*.015-.12*up,0,0],neck:[-.25*up,0,0],head:[-.6*up+.1*bow,0,0]});return lead(T)>0?M(p,SC,lead(T)):p};
 const led=(x,z)=>T=>{const w=walkZ(T);return{x:x+OX,z:z+w+OZ,r:0,ph:w*6,amt:w>0?ss(E.LEAD+1.4,E.LEAD+1.8,T):0}};
 const cast=[['hakP',OX,2.2+OZ,0,{path:led(0,2.2),pq:hakPose}],
  /* Arixal over him, the crown in his left hand; he stands aside as they bring him out */
  ['arixal',OX,4.7+OZ,PI,{path:[[0,OX,4.7+OZ,PI],[E.LEAD+.6,OX,4.7+OZ,PI],[E.LEAD+1.8,1.3+OX,4.9+OZ,-PI/2]],pq:T=>A('stand',{spine:[Math.sin(T*1.2)*.012,0,0],head:[.12,0,0]})}],
  ['hanaxa',-2.3+OX,4.1+OZ,PI*.72,{pq:T=>T>23&&T<30?M('stand','coverMouth',ss(23,24,T)*(1-ss(29,30,T))):'stand'}],
  ['aniz',-2.95+OX,3.55+OZ,PI*.68,{pq:T=>A('stand',{head:[T>44?.3*ss(44,46,T):0,T>26&&T<31?-.5:0,0]})}]];
 /* Arixal's soldiers: two holding him, who take him out, and four standing round */
 [[-.75,1.6],[.75,1.6],[-3.6,1.2],[3.6,1.2],[-3.6,5.5],[3.6,5.5]].forEach(([x,z],i)=>cast.push([i%3===1?'chompyf':'chompy',x+OX,z+OZ,i<2?0:x<0?PI/2:-PI/2,
  i<2?{side:'r',path:led(x,z),pq:'armHold'}:{side:'r',pq:'rifleRest'}]));
 const crown=[[0,{on:'hand',who:1,hand:'l',tilt:[.3,0,0],blend:0}]];
 /* the camera (endingUpdate) on his face, and round to the others */
 const camAt=T=>{const w=walkZ(T),bow=ss(21.6,22.6,T)*(1-ss(35.8,36.8,T)),sh=[0,lerp(1.12-.06*bow,1.62,lead(T)),2.2+w];let cp,cl,fov=36;
  if(T<4.2){const k=ss(0,4.2,T);cp=[lerp(5,3.6,k),lerp(3.4,2.4,k),lerp(7.5,6.2,k)];cl=[0,1,3];fov=42}
  else if(T<10.4){cp=[sh[0]+.35,sh[1]+.1,sh[2]+1.45];cl=[sh[0],sh[1]+.04,sh[2]];fov=32}
  else if(T<15.6){cp=[.55,1.95,5.6];cl=[sh[0],sh[1]-.1,sh[2]];fov=34}
  else if(T<22.2){const k=ss(15.6,22,T);cp=[sh[0]-.15,sh[1]+.02,sh[2]+lerp(1.4,.95,k)];cl=sh;fov=32}
  else if(T<26.4){cp=[sh[0]-.4,sh[1]+.05,sh[2]+1.1];cl=sh;fov=32}
  else if(T<30.4){cp=[-.6,1.6,2.6];cl=[-2.6,1.5,3.8];fov=38}
  else if(T<37.2){cp=[2.2,1.2,2.6];cl=[sh[0],sh[1],sh[2]+.4];fov=36}
  else if(T<44.4){cp=[sh[0]+.3,sh[1]+.14,sh[2]+1.35];cl=[sh[0],sh[1]+.12,sh[2]];fov=32}
  else if(T<E.LEAD){const k=ss(44.4,51.5,T);cp=[sh[0],sh[1]+.2,sh[2]+lerp(1.5,.95,k)];cl=[sh[0],sh[1]+.2,sh[2]];fov=30}
  else{cp=[1.8,1.7,11.6];cl=[0,1.1,2.2+w];fov=40}
  return[[cp[0]+OX,cp[1],cp[2]+OZ],[cl[0]+OX,cl[1],cl[2]+OZ],fov]};
 /* fades: in from black, out as he goes, and the last cards on black */
 const tint=T=>['#000000',T<1.8?1-T/1.8:T>E.OUT?clamp((T-E.OUT)/1.4):0];
 const shots=[];let at=T0;const shot=(t1,o)=>{shots.push({d:t1-at-.05,hold:.05,camf:camAt,...o});at=t1};
 shot(R.S[0].s,{wind:1,slam:{name:'ALPHINOS',rank:'The throne hall, after the siege'}});
 L.forEach(([,, by,n],i)=>{const{s,d}=R.S[i];if(s>at+.05)shot(s,{});shot(s+d,{by,foe:0,v:'sev_'+n,say:SAY[n],...(n===114?{card:{name:'HAK CHOMPJAK V',rank:'Sevirrus, without the mask'}}:{})})});
 shot(R.nu(E.CARD1),{});
 shot(R.nu(E.CARD2-.4),{by:'narr',foe:0,say:'Hak Chompjak V was locked in the deepest cell beneath Alphinos. Twenty-six years later, the door opened.'});
 shot(R.nu(E.CARD2),{});
 shot(R.nu(E.END-.6),{slam:{name:'1826 A.D.',rank:'He kept his word. The Cult of Zark is next.'}});shots[shots.length-1].hold=.6;
 return{cut:shots,scene:SCN(cast,{local:1,fx:STILL,warp,tint,crown})}})();

BATTLES.hakD={name:'THE BATTLE OF ALPHINOS',title:'The Battle of Alphinos',when:'ALPHINOS, ARIDAXX, 1800 A.D.',set:'alphinosN',clock:"30'00\"00",clockName:'The rebels storm the keep in',place:'Alphinos',
 blue:'The Emperor',red:'Arixal’s rebellion',yellow:'Jazmak’s host',lists:['The Emperor’s army','Arixal’s rebellion','Jazmak’s host'],key:['Emperor','Arixal','Jazmak'],raceBeacons:1,
 units:[
  BCH({name:'Sevirrus',rank:'Emperor of the Chompy Empire',pos:[0,.68],lead:1,you:1,model:'sevirrus',morale:8,troops:1.3,officers:['Vexan']}),
  SEV({name:'Zarkam',rank:'Officer of the Cult of Zark',pos:[-.20,.62],model:'cultist',morale:5,troops:1}),
  SEV({name:'Almak',rank:'Officer of the Cult of Zark',pos:[.20,.62],model:'cultist',morale:5,troops:1,officers:['Sezra']}),
  BCH({name:'Talmax',rank:'Captain of the Gate',pos:[0,.22],model:'chompy',morale:5,troops:1}),
  BCH({name:'Druna',rank:'Captain of the Imperial Guard',pos:[-.40,.42],model:'chompyf',morale:4,troops:.9}),
  BCH({name:'Orrik',rank:'Captain of the Imperial Guard',pos:[.40,.42],model:'chompy',morale:4,troops:.9}),
  ICH({name:'Arixal Chompjak',rank:'Cousin of the Emperor',pos:[0,-.80],lead:1,model:'arixal',morale:8,troops:1.4,officers:['Suvri','Kiv Chompjak','Zhar Chompjak','Ulma Chompjak']}),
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
 scene:HAKD_CUT.scene,cut:HAKD_CUT.cut,after:HAKD_END.cut,afterScene:HAKD_END.scene,cutSet:'alphinos',afterSet:'alphinos'};

/* ================= CHAPTER 4: RETURN TO CARAX. The fields of Carax, 1826 ================= */
/* out of his cell after twenty-six years, Hak goes back to where it started, with Arixal and Aniz. Not the Bastion's avenue: the ridges
   beyond it, where the settlers lived, and the shrine the Cult of Zark raised there. Zark is their high priest of destruction */
const HAKC_CUT=(()=>{const HK=[0,6],AX=[-1.9,6.6],AZ=[1.9,6.5],ZK=[0,-10];
 const cut=[
  {d:4.6,hold:.2,cam:[[6,6,24],[5,5,19],[0,6,-22],[0,7,-26],44],wind:1.5,slam:{name:'CARAX',rank:'Thirty-six years after the massacre'}},
  LINE('arixal',0,'Twenty-six years in a cell, cousin, and the first thing you ask for is a ship to Carax.',CU(AX[0],AX[1],0,-6,{h:1.74}),{v:'hakC_cut_1',d:6.0,card:{name:'ARIXAL CHOMPJAK',rank:'Regent of the Chompy Empire'}}),
  LINE('hakP',0,'I made a promise in that throne room. I keep my promises now.',CU(HK[0],HK[1],0,-6,{h:1.72}),{v:'hakC_cut_2',d:4.8,card:{name:'HAK CHOMPJAK',rank:'Out of his cell'}}),
  LINE('aniz',0,'The settlers’ domes are still standing. Nobody has lived in them since that night.',CU(AZ[0],AZ[1],0,-6,{h:1.55}),{v:'hakC_cut_3',d:5.6}),
  LINE('hakP',0,'I know. I was there.',CU(HK[0],HK[1],0,-6,{h:1.72,d:1.9,fov:22,side:-.4}),{v:'hakC_cut_4',d:2.8,hold:.9}),
  {d:2.4,hold:.05,cam:[[3,2.4,-3],[2.4,2.2,-4],[0,3,ZK[1]],[0,3.2,ZK[1]],40],shake:.1,flash:'#ff2a2a',flashA:.5,wind:2},
  LINE('zarkP',1,'My prince. You have come home.',CU(ZK[0],ZK[1],0,6,{h:3.1,d:4.2,fov:30}),{v:'hakC_cut_5',d:3.6,slam:{name:'ZARK',rank:'High Priest of Destruction'}}),
  LINE('hakP',0,'I am not your prince. I was a boy you poured poison into.',CU(HK[0],HK[1],0,-6,{h:1.72,d:1.7,fov:22}),{v:'hakC_cut_6',d:4.9}),
  LINE('zarkP',1,'And you drank every drop. Carax remembers how you laughed.',CU(ZK[0],ZK[1],0,6,{h:3.1,d:3.4,fov:26}),{v:'hakC_cut_7',d:5.1,zoom:[30,22]}),
  LINE('hakP',0,'Then let Carax watch me finish it. Chompjaks, with me!',CU(HK[0],HK[1],0,-6,{h:1.72,fov:30}),{v:'hakC_cut_8',d:5.4,men:1,hold:1.3,shake:.05})];
 const scene=SCN([['hakP',HK[0],HK[1],Math.PI],['arixal',AX[0],AX[1],Math.PI-.2],['aniz',AZ[0],AZ[1],Math.PI+.2],...ROWS('chompy','chompyf',9,{r:Math.PI,dir:1}),
  ['zark',ZK[0],ZK[1],0],...ROWS('cultist','cathalien',-14,{side:'r'})],{fx:STILL});
 return{cut,scene}})();
/* after: Zark is beaten, and looks into him. The core's light takes Hak's eyes */
const HAKC_END=(()=>{const HK=[0,2],AX=[-1.6,3.4],ZK=[0,-5];
 const cut=[
  {d:3.4,hold:.2,cam:[[5,3,7],[4,2.6,5],[0,2,-3],[0,2.2,-3.4],40],wind:1.6},
  LINE('zarkP',1,'You think you have won, little prince? Look at me. Look into the core.',CU(ZK[0],ZK[1],HK[0],HK[1],{h:3.1,d:3.6,fov:28}),{v:'hakC_end_1',d:6.2}),
  {id:'burn',d:2.6,hold:.1,cam:CU(HK[0],HK[1],ZK[0],ZK[1],{h:1.72,d:1.6,fov:22}),flash:'#ffffff',flashA:1,flashT:2.2,shake:.18},
  LINE('hakP',0,'My eyes... Arixal, I cannot see. I cannot see!',CU(HK[0],HK[1],0,-6,{h:1.2,d:1.8,fov:26}),{v:'hakC_end_2',d:6.2,shake:.06}),
  LINE('arixal',0,'I have you. Hold on to me. Hold on.',CU(AX[0],AX[1],HK[0],HK[1],{h:1.5,d:1.7,fov:26}),{v:'hakC_end_3',d:4.4}),
  {id:'gone',...LINE('zarkP',1,'Carax keeps what it takes. I will see you again, Sevirrus.',[[3,2.2,-1],[2.6,2.4,-1.6],[0,2.6,-5],[0,2.4,-6],36],{v:'hakC_end_4',d:7.1}),flash:'#ff2a2a',flashA:.6},
  LINE('hakP',0,'Then I will learn to rule without eyes. And when you come back, Zark, I will hear you coming.',CU(HK[0],HK[1],0,-6,{h:1.2,d:1.5,fov:22}),{v:'hakC_end_5',d:6.7,zoom:[24,18]}),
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
  LINE('timpur',1,'Emperor. You have crossed the whole galaxy to stand in my square. And you cannot even see it.',CU(TM[0],TM[1],0,6,{h:1.8}),{v:'hakT_cut_1',d:8.6,card:{name:'TIMPUR IV',rank:'First Consul of the Republic of Timpur'}}),
  LINE('hak',0,'I do not need to see Timpur, Consul. I can hear it. Your soldiers are afraid.',CU(HK[0],HK[1],0,-6,{h:1.74}),{v:'hakT_cut_2',d:6.9,card:HAK_CARD}),
  LINE('vishara',0,'Your kings swore an oath to Shakhak Chompjak. Your crown remembers it, Consul, even if your senate does not.',CU(VS[0],VS[1],0,-6,{h:1.68}),{v:'hakT_cut_3',d:7.7,card:{name:'VISHARA ERISCONOS',rank:'Matriarch of Eris'}}),
  LINE('timpur',1,'The kings of Timpur gave up the throne. The Republic kept the crown. We keep our own oaths now.',CU(TM[0],TM[1],0,6,{h:1.8,side:-.4,d:2.2}),{v:'hakT_cut_4',d:8.2}),
  LINE('hak',0,'Then keep this one: when this is over, you will still be wearing it.',CU(HK[0],HK[1],0,-6,{h:1.74,d:2.0,fov:22}),{v:'hakT_cut_5',d:5.1}),
  RV('hak',0,'hak_1',2.35,'Then let us see who listens.',CU(HK[0],HK[1],0,-6,{h:1.74,fov:30}),{men:1,hold:1.3})];
 const scene=SCN([['hak',HK[0],HK[1],Math.PI],['vishara',VS[0],VS[1],Math.PI+.2],...ROWS('chompy','chompyf',9,{r:Math.PI,dir:1}),['timpur',TM[0],TM[1],0],...ROWS('tared','tared',-11,{side:'r'})],{fx:STILL});
 return{cut,scene}})();
const HAKT_END=(()=>{const HK=[0,2],VS=[1.8,2.6],TM=[0,-2.6];
 const cut=[
  {d:3.4,hold:.2,cam:[[5,3,7],[4,2.6,5],[0,1.3,-1],[0,1.4,-1.4],40],wind:.9},
  LINE('timpur',1,'Enough. Republic Guard, lower your weapons.',CU(TM[0],TM[1],HK[0],HK[1],{h:1.78,d:1.8}),{v:'hakT_end_1',d:4.3}),
  LINE('timpur',1,'You could have burned the Senate, Emperor. Why is it still standing?',CU(TM[0],TM[1],HK[0],HK[1],{h:1.78,d:1.6,side:-.4}),{v:'hakT_end_2',d:5.4}),
  LINE('hak',0,'Because I was a monster once, Consul, and I know how little it builds. Keep your senate. Keep your crown.',CU(HK[0],HK[1],TM[0],TM[1],{h:1.74,d:1.9,fov:24}),{v:'hakT_end_3',d:8.5}),
  LINE('hak',0,'Aridaxx decides your wars and your treaties. Everything else is yours.',CU(HK[0],HK[1],TM[0],TM[1],{h:1.74,d:1.6,fov:22}),{v:'hakT_end_4',d:5.9}),
  LINE('timpur',1,'Then Timpur answers to Aridaxx. When you call, Emperor, my soldiers will come. I will come with them.',CU(TM[0],TM[1],HK[0],HK[1],{h:1.78,d:1.5,fov:22}),{v:'hakT_end_5',d:9.8}),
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
 cut:BEFORE_LAST(R.cut,LINE('hak',0,'Wanderer. I have called every channel in Sol for you. Stand with me, and let Terra Imperia come.',CU(-3.4,-3.0,0,6,{h:1.74}),{v:'marsH_cut_1',d:8.2,card:HAK_CARD}),
  LINE('timpur',0,'The Republic of Timpur answers its Emperor. Guard, to the summit!',CU(3.6,-3.2,0,6,{h:1.8}),{v:'marsH_cut_2',d:6.2,card:{name:'TIMPUR IV',rank:'First Consul of the Republic of Timpur'}}))}))(BATTLES.mars);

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
 cut:BEFORE_LAST(R.cut,LINE('vishara',0,'Your ancestor stood beside me once, Hak. I will not watch Terra Imperia take his house.',CU(4.1,5.4,0,-5,{h:1.68}),{v:'janiraH_cut_1',d:6.8,card:{name:'VISHARA ERISCONOS',rank:'Matriarch of Eris'}}))}))(BATTLES.janira);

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
 cut:BEFORE_LAST(R.cut,LINE('hak',0,'Alexia. Eris answers to Aridaxx, and Aridaxx has one Matriarch of Eris. Step down.',CU(3.7,5.1,0,-5,{h:1.74}),{v:'erisH_cut_1',d:8.3,card:HAK_CARD}))}))(BATTLES.eris);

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
 cut:[...R.cut.slice(0,-1),LINE('hak',0,'Thomas. You say no xeno came when London burned. I am here now. Listen to me, while you still can.',CU(-3.6,5.0,0,-5,{h:1.74}),{v:'mercuryH_cut_1',d:9.5,card:HAK_CARD}),R.cut[R.cut.length-1]],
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
  LINE('hak',0,'It was mine. I took it off at Alphinos, and I have never once wanted it back.',CU(HK[0],HK[1],DV[0],DV[1],{h:1.74,d:1.6,fov:22}),{v:'hakX_cut_1',d:6.8}),
  LINE('hawthorneC',1,'The Emperor who listens. Listen to this, then: the chain did not die with me.',CU(TH[0],TH[1],0,6,{h:2.25,d:4.0,fov:34,side:-.6}),{v:'hakX_cut_2',d:7.5,card:{name:'THOMAS HAWTHORNE',rank:'Of the Catharsis'}}),
  LINE('timpur',0,'Emperor, the broods are coming down the avenue.',CU(TM[0],TM[1],0,-6,{h:1.8}),{v:'hakX_cut_3',d:4.4}),
  RV('vishara',0,'vishara_1',3.79,'Eris keeps its oaths. Let us begin.',CU(VS[0],VS[1],0,-6,{h:1.68})),
  LINE('hak',0,'Carax took my eyes. Today it gives me back my name. Chompy Empire! Timpur! Eris! With me!',CU(HK[0],HK[1],0,-6,{h:1.74,fov:30}),{v:'hakX_cut_4',d:9.0,men:1,hold:1.3,shake:.06,flash:'#ffd84a',flashA:.3})];
 const scene=SCN([['hak',HK[0],HK[1],Math.PI],['vishara',VS[0],VS[1],Math.PI+.2],['timpur',TM[0],TM[1],Math.PI-.2],...ROWS('chompy','chompyf',9.4,{r:Math.PI,dir:1}),...ROWS('tared','erisian',13,{r:Math.PI,dir:1,n:4,rows:1}),
  ['zark',ZK[0],ZK[1],0],['draven',DV[0],DV[1],.2],['hawthorneC',TH[0],TH[1],-.2],...ROWS('cathalien','cathalien',-12,{side:'r'})],{fx:STILL});
 return{cut,scene}})();
/* after: Zark beaten on the Bastion's steps. Hak gives him nothing, and takes back his name */
const HAKX_END=(()=>{const HK=[0,1.6],VS=[1.9,2.4],TM=[-1.9,2.5],ZK=[0,-4.4],DV=[-2.6,-2.6];
 const cut=[
  {d:3.6,hold:.2,cam:[[6,4,8],[5,3.6,6],[0,2,-3],[0,2.2,-3.4],40],wind:1.3},
  LINE('zark',1,'Twice now. Twice you have stood in my way at Carax, little prince.',CU(ZK[0],ZK[1],HK[0],HK[1],{h:2.95,d:4.2,fov:30}),{v:'hakX_end_1',d:5.9}),
  LINE('hak',0,'The first time, you took my eyes. This time I came to take something back.',CU(HK[0],HK[1],ZK[0],ZK[1],{h:1.74,d:1.9,fov:24}),{v:'hakX_end_2',d:6.4}),
  LINE('zark',1,'And what is that?',CU(ZK[0],ZK[1],HK[0],HK[1],{h:2.95,d:3.6,fov:26}),{v:'hakX_end_3',d:2.1}),
  LINE('hak',0,'My name. Not Sevirrus. Not your prince. Hak Chompjak, Emperor of the Chompy Empire.',CU(HK[0],HK[1],ZK[0],ZK[1],{h:1.74,d:1.6,fov:22}),{v:'hakX_end_4',d:8.9,zoom:[24,19]}),
  LINE('timpur',0,'Timpur sits at the very edge of your maps, Zark. You never once looked our way. That was your last mistake.',CU(TM[0],TM[1],ZK[0],ZK[1],{h:1.8,d:1.9}),{v:'hakX_end_5',d:9.4}),
  {id:'gone',...LINE('zark',1,'This changes... nothing...',[[3,2.6,-1],[2.6,2.8,-1.6],[0,2.4,-4.4],[0,2.6,-6],36],{v:'zark_hakC_4',d:3.9}),flash:'#ff2a2a',flashA:.6,shake:.1},
  LINE('draven',1,'Then who have I been kneeling to, all these years?',CU(DV[0],DV[1],HK[0],HK[1],{h:1.52,d:1.7,fov:26}),{v:'hakX_end_6',d:4.5}),
  LINE('hak',0,'A mask, Draven. Take it off. It is heavy, and it was never worth carrying.',CU(HK[0],HK[1],DV[0],DV[1],{h:1.74,d:1.6,fov:22}),{v:'hakX_end_7',d:6.4}),
  LINE('vishara',0,'The Catharsis has gone back into the dark, Hak. Carax is quiet.',CU(VS[0],VS[1],HK[0],HK[1],{h:1.68,d:1.9}),{v:'hakX_end_8',d:4.8}),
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
  {...CATH({name:'Lord Zark',rank:'The Prime Evil',pos:[0,-.62],lead:1,model:'zark',morale:9,troops:2.2,officers:['Taravesh','Brood of Xonexi','Brood of the Core']}),side:'r'},
  {...CATH({name:'Draven',rank:'Disciple of Sevirrus',pos:[-.20,-.44],model:'draven',morale:7,troops:1.4}),side:'r'},
  {...CATH({name:'Thomas Hawthorne',rank:'Of the Catharsis',pos:[.22,-.46],model:'hawthorneC',star:1,morale:8,troops:1.5}),side:'r'},
  {...CATH({name:'Brood of Ulmira',rank:'Catharsis Broodlord',pos:[-.46,-.12],morale:6,troops:1.4}),side:'r'},
  {...CATH({name:'Brood of Tallax',rank:'Catharsis Broodlord',pos:[.40,-.20],morale:6,troops:1.4}),side:'r'},
  {...CATH({name:'Brood of the Hollow',rank:'Catharsis Spawn',pos:[-.20,.06],morale:5,troops:1.2}),side:'r'},
  {...CATH({name:'Brood of the Black Sun',rank:'Catharsis Spawn',pos:[.24,.10],morale:5,troops:1.2}),side:'r'},
  /* Taravesh serves Lord Zark, with his own Grek wardens */
  GREK({name:'Taravesh',sub:'Lord Zark',rank:'Warden of the Temple',pos:[.12,-.54],model:'grek',morale:5,troops:.9})],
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
 {h:'A VOICE IN THE DARK',p:['In 1780 AD Hak was King of Aridaxx, ruling in his father’s place while the Emperor was away on Janira Prime.',
  'One night in the throne hall of Alphinos Keep, Lord Zark came to him out of the dark. Why wait sixty years for a throne, he asked, when he could show him how to take it now? He asked only to watch.',
  'Zark never took the throne for him. He only showed him the way. Out of that night grew a cult that called itself by Zark’s name.']},
 {h:'THE MASSACRE ON CARAX',p:['In 1790 AD a masked figure came to the mining world of Carax, killed the settlers’ leader in single combat and made his people kneel in the dust. Then he took their heads.',
  'He called himself Sevirrus. Emperor Jakal Chompjak XVI swore before all of Aridaxx to find him and look him in the eye. He did, a month later, in his own courtyard, and it was his son.']},
 {h:'THE MASKED EMPEROR',p:['For ten years the Chompy Empire was ruled from behind the mask. The Cult of Zark had found the heir years before, called him its Prince, and told him what to do.',
  'At Alphinos in 1800, with the keep held and his enemies beaten, he took the mask off in front of his mother and asked for a cell.']}]},
{who:'jakal',open:'hakA',name:'JAKAL CHOMPJAK XVI',rank:'Emperor of the Chompy Empire',
 brief:'Five centuries on the throne of Aridaxx. He swore he would not look away.',
 pages:[
 {h:'PROFILE',facts:[['Species','Chompy'],['Father','Jakal Chompjak XV, of the Janira Prime branch'],['Reigned','Five centuries, until 1790 AD'],['Seat','Alphinos, on Aridaxx'],['Wife','Hanaxa Chompjak'],['Children','Hak and Aniz'],['Alignment','Lawful Neutral']],
  q:'When I find you, I will look you in the eye, and I will not look away.'},
 {h:'THE CHOMPJAK CIVIL WAR',p:['In 1220 AD the house of Chompjak split against itself. Its Janira Prime branch, rooted on the old homeworld, rose against the Aridaxx branch that ruled from the capital.',
  'The war lasted twenty years. It ended in 1240 AD, when Jakal’s father, Jakal XV of the Janira Prime branch, united the throne and forced his cousin Hakal of Aridaxx to resign.',
  'The war of 1790 to 1800 was far worse. The Janira Prime branch turned its blades on itself: brother against brother, cousin against cousin, and a son behind a mask who began it by killing his own father.']},
 {h:'THE BASTION OF CARAX',p:['Carax is a bastion world on the rim of Sagittarius A*, within reach of the Chompy capital. After Shakhak beat the warlord Javek at Steca, Javek’s remnants held it for an age.',
  'It was Jakal XVI who first expanded the Chompy domain to Carax. He took the bastion and sent settlers to mine the molten ore in its fissures.',
  'In 1790 the masked killer of Carax came out of the world he had won for the Empire.']},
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
 brief:'Father of Damix and Arixal. Five hundred years old, and never once stayed down.',
 pages:[
 {h:'PROFILE',facts:[['Species','Chompy'],['Father','Jakal Chompjak XV'],['Brother','Jakal Chompjak XVI'],['Sons','Damix and Arixal Chompjak'],['Weapon','A war maul'],['Alignment','Chaotic Neutral']],
  q:'He bleeds the same as the rest of us.'},
 {h:'DOWN THE DRAIN',p:['Jazmak watched Sevirrus run at Kesh and called it the best thing he had seen in five hundred years. Ten years later he camped his own host under the western wall of Alphinos, sworn to put his nephew’s crown in the mud.',
  'He would not march with his son Arixal. The crown, he said, was his brother’s, and his brother’s brother was next.']}]},
{who:'timpur',open:'hakT',name:'TIMPUR IV',rank:'First Consul of the Republic of Timpur',
 brief:'The Republic’s First Consul, who wears the old crown of the kings of Timpur.',
 pages:[
 {h:'PROFILE',facts:[['Species','Taredesiban'],['Realm','The Republic of Timpur'],['Capital','Timpur Prime, at the far edge of the galaxy'],['Answers to','Aridaxx'],['Alignment','Lawful Good']],
  q:'Timpur sits at the very edge of your maps. You never once looked our way.'},
 {h:'THE REPUBLIC',p:['The kings of Timpur gave up their throne long ago but kept their crown. Every First Consul of the Republic takes the name Timpur and wears it.',
  'In 2000 AD the Republic closed its ports to the Chompy Empire. The blind Emperor came to Timpur Prime himself, beat the First Consul on the Consul’s Way, and left him his senate and his crown. Timpur has answered to Aridaxx ever since, and its First Consul answers Hak’s call.']}]});
