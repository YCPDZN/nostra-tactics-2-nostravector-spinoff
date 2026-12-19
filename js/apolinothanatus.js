'use strict';
/* ---------- APOLINOTHANATUS, the Vector of Light (NOSTRAVECTOR Remastered: a son of Lord Zark who was the Vector of Despair for longer
   than most species have existed, then turned his back on his father and chose his uncle Archamus. He keeps Archiostal in his care,
   and the Grek see his lights moving through the canopy at night).
   His body is the remastered game's assets/models/vectors/apolinothanatus.glb (assets/apolinothanatus.js, made with tools/characters/conv.py).
   Here: who he is in battle and what he says. He stands with the Grek at the Siege of Archiostal, Croxian's (BATTLES.archiostal) and
   Darius Ancin's (BATTLES.archiostalD), as one of Archamus's command (campaign.js); neither battle gives him lines of its own ---------- */

/* ---- in battle: his body, how he fights, how he stands ---- */
Object.assign(OFFICER_MODEL,{'Apolinothanatus':['apolinothanatus','Vector of Light']});
/* his head, horns and halo stand above his body as pieces of their own: none of them is a weapon (js/rig.js) */
RIG_FIX.apolinothanatus={noWeap:1};
/* he fights with light: warm gold bolts, and rings of it that lift the gloom round him */
STYLE.dawn={...STYLE.frost,lp:'Light of Archiostal',col:[1.45,1.15,.5]};STYLE_BASE.dawn='frost';STYLE_OF.apolinothanatus='dawn';
/* open and gentle, palms a little forward, head bowed slightly: someone who walks among mourners every night */
PERSONA.apolinothanatus={idle(p,t){A_(p,'spine',-.02);A_(p,'head',.06+.03*Math.sin(t*.5),.12*Math.sin(t*.3),0);A_(p,'lUp',.1,0,.16);A_(p,'lFore',-.4);A_(p,'rUp',.1,0,-.16);A_(p,'rFore',-.4)}};
XGEAR.apolinothanatus={weapon:'The lights of the canopy',about:'The small lights that drift round him, the ones the Grek see moving through the trees at night: bolts of warm gold, and rings of it that lift the gloom from everyone near him.',
 stats:[['Attack',.74],['Reach',.84],['Speed',.6],['Defence',.8]]};

/* ---- what he says: when he is played, what he says to whoever he meets (his combat quotes), and how he leaves the field.
   His words are the remastered game's: the light he keeps on, the despair he carried, the father he left ---- */
XDLG.apolinothanatus={open:'No one is turned away from the light. Not even today.',
 meet:'I am Apolinothanatus. The Grek call me the Vector of Light. Once I was called the Vector of Despair, and I earned it.',
 latent:'Let there be light!',
 ko:['Rest now. The light is still on.','Grief does not last here. I see to that.','Forgive me. I do not enjoy this any more.'],
 low:'I carried despair for longer than your stars have burned. This is nothing.',
 win:'Archiostal is quiet again. The Grek can plant their gardens.',
 lose:'The light... is still on... it was never mine...'};
var XMEET_VS=typeof XMEET_VS!=='undefined'?XMEET_VS:{};
XMEET_VS.apolinothanatus={'*':['There is something heavy about you. I know it when I see it. I carried it for longer than your stars have burned.',
 'Archiostal is safe ground. You are the one making it otherwise.',
 'I was the Vector of Despair once. I know where your road goes. Turn back.']};
XFALL.apolinothanatus=['I will not walk that road again. Not even for this.','The light stays on. I only have to step back from it.'];
SPEAKERS.apolinothanatus='APOLINOTHANATUS';
/* he stands with the Grek but is no Grek: 'Vector of Light, Apolinothanatus', never 'Grek Vector...' */
TITLE_PLAIN.add('apolinothanatus');

/* playable in Free mode once the Siege of Archiostal is won, in either campaign */
UNLOCKS.apolinothanatus=[()=>Progress.won('archiostal')||Progress.won('archiostalD'),'Complete The Siege of Archiostal in Croxian Mascar’s or Darius Ancin’s campaign.'];
UNLOCK_NAME.apolinothanatus='APOLINOTHANATUS';

/* ---- at Carax he comes with his uncle: in every Siege of Carax where Archamus fights (Croxian's, with its Free mode sides; Darius Ancin's
   Grand Jewel; Thomas Hawthorne's), Apolinothanatus leads a force of his own under Archamus, on whichever side Archamus stands ---- */
for(const k of['carax','carax_ti','carax_fed','carax_cath','caraxD','caraxTB']){const B=BATTLES[k];if(!B||B.units.some(u=>u.name==='Apolinothanatus'))continue;
 const i=B.units.findIndex(u=>u.name==='Archamus');if(i<0)continue;const A=B.units[i],y=A.pos[1]<0?.08:-.08;
 B.units.splice(i+1,0,{side:A.side,army:A.army,race:A.race,name:'Apolinothanatus',rank:'Vector of Light',sub:'Archamus',pos:[A.pos[0]+(A.pos[0]>0?-.12:.12),A.pos[1]+y],model:'apolinothanatus',morale:8,troops:1.1,officers:[]});
 if(Array.isArray(B.cast)&&!B.cast.includes('apolinothanatus'))B.cast=[...B.cast,'apolinothanatus']}
