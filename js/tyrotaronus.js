'use strict';
/* ---------- TYROTARONUS, the Vector of Neutrality (NOSTRAVECTOR Remastered: a son of Lord Zark, who once held the whole Andromeda
   Galaxy in balance, neither kindly nor cruelly, and then lost his hold on it; he keeps no side, and he walks with the wanderer).
   His body is the remastered game's assets/models/vectors/tyrotaronus.glb (assets/tyrotaronus.js, made with tools/characters/conv.py).
   Here: who he is in battle, what he says, his place beside the wanderer at Carax in Darius Ancin's last chapter (BATTLES.caraxD),
   and that chapter's coda: after the President's speech at the gate, Alt-Zerry, the frozen world circling M31* at the heart of
   Andromeda, where Tyrotaronus stands alone ---------- */

/* ---- in battle: his body, how he fights, how he stands ---- */
Object.assign(OFFICER_MODEL,{'Tyrotaronus':['tyrotaronus','Vector of Neutrality']});
/* his head, horns and crest stand above his body as pieces of their own: none of them is a weapon (js/rig.js) */
RIG_FIX.tyrotaronus={noWeap:1};
/* he fights with the green light of the lenses on his bracers: bolts that hold a foe still, and rings that set everything round him back in balance */
STYLE.balance={...STYLE.frost,lp:'Scales of Balance',col:[.45,1.35,.75]};STYLE_BASE.balance='frost';STYLE_OF.tyrotaronus='balance';
/* upright and still, hands loose at his sides, head turning slowly: a few billion years of waiting */
PERSONA.tyrotaronus={idle(p,t){A_(p,'spine',-.04);A_(p,'head',-.06,.22*Math.sin(t*.35),0);A_(p,'lUp',.05,0,.12);A_(p,'lFore',-.25);A_(p,'rUp',.05,0,-.12);A_(p,'rFore',-.25)}};
XGEAR.tyrotaronus={weapon:'Bracer lenses of the Vector',about:'Green light from the lenses on his forearms: bolts that hold a foe where they stand, and rings that put everything round him back in balance.',
 stats:[['Attack',.82],['Reach',.8],['Speed',.5],['Defence',.86]]};

/* ---- what he says: when he is played (open, meeting someone, his latent power, a knockout, low on health, winning, falling),
   what he says to whoever he meets (his combat quotes: in Lord Zark's force at Croxian's Carax he has no others), and how he leaves the field ---- */
XDLG.tyrotaronus={open:'I keep no side, wanderer. But I will see you home in one piece.',
 meet:'I have watched empires rise and fall for a few billion years. Yours is not the first to think it is the last.',
 latent:'Let the scales settle!',
 ko:['Balance is restored.','Rest. The scales do not need you.','Nothing personal. Nothing ever is.'],
 low:'Hm. It has been a long time since anything in this galaxy could touch me.',
 win:'The scales are level again. For now.',
 lose:'So the balance tips... at last...'};
var XMEET_VS=typeof XMEET_VS!=='undefined'?XMEET_VS:{};
XMEET_VS.tyrotaronus={'*':['I held a galaxy once. You are not going to take this one from me.','Neither kindly nor cruelly. Only in balance. Stand aside.','Every power in this galaxy has tried to make me care. You will not be the first to manage it.']};
XFALL.tyrotaronus=['I have stood here long enough. The scales will settle without me.','I withdraw. This was never my war.'];
SPEAKERS.tyrotaronus='TYROTARONUS';
/* he marches with the wanderer, but he is no one's soldier: 'Vector of Neutrality, Tyrotaronus', never 'Federation Vector...' */
TITLE_PLAIN.add('tyrotaronus');

/* playable in Free mode once Darius Ancin's Carax is won */
UNLOCKS.tyrotaronus=[()=>campaignDone('darius'),'Complete Darius Ancin’s campaign.'];UNLOCK_NAME.tyrotaronus='TYROTARONUS';

/* ---- Darius Ancin's Chapter 10: Tyrotaronus walks with the wanderer, with a few soldiers of the wanderer's own ---- */
(B=>{
 B.cast=[...new Set([...B.cast,'tyrotaronus'])];
 const W=B.units.find(u=>u.name==='The Wanderer');W.officers=[...W.officers,'Tyrotaronus'];
 B.units.splice(B.units.indexOf(W)+1,0,{side:'y',army:'fed',name:'Tyrotaronus',sub:'The Wanderer',rank:'Vector of Neutrality',star:1,pos:[.90,-.20],model:'tyrotaronus',morale:9,troops:.25,officers:[]});
 B.intro=[...B.intro];B.intro[1]+=' And one more walks with the wanderer: Tyrotaronus, the Vector of Neutrality, who has not taken a side in a few billion years.';
 /* what he says to the President when they meet, and as he leaves the field */
 B.meet={...B.meet,'Tyrotaronus':['President Ancin. I held a whole galaxy once. You are not ready to hold even this one.','You look at that black hole and see a door. I see the way home.']};
 B.fall={...B.fall,'Tyrotaronus':'Andromeda has waited for me this long. It can wait a little longer.'};

 /* ---- the coda: Alt-Zerry (TERRAIN.altzerry, js/worlds.js), under M31*. Tyrotaronus has gone home through the door the President is
    looking at, and stands alone on the ice. M31* is to the south (-z), over the ridge; he stands facing it. the camera's eye level with his chin ---- */
 const TY=[0,-4],E=2.45,F=(x,z,o={})=>CU(TY[0],TY[1],x,z,{h:E,d:4.6,...o});
 B.codaSet='altzerry';
 B.codaScene=Object.assign([['tyrotaronus',TY[0],TY[1],Math.PI]],{local:1,fx:()=>({fx:[],bolts:[]})});
 B.coda=[
  /* from far back on the ice: the plain, the ridge, and M31* rising over it in its disc of violet fire */
  {d:5.2,hold:.3,cam:[[3.4,2.2,18],[2.6,1.9,12],[0,9,-60],[0,12,-60],62],wind:1.6,slam:{name:'ALT-ZERRY',rank:'The Andromeda Galaxy, under M31*'}},
  /* over his shoulder, up at the black hole */
  LINE('tyrotaronus',2,'A door, he called it. He is right about that.',[[1.5,2.5,-.4],[1.3,2.45,-1.0],[0,10,-60],[0,12,-60],52],{v:'tyrotaronus_altzerry_1',d:4.6}),
  LINE('tyrotaronus',2,'He simply has no idea what is on the other side of it.',F(0,-60,{fov:30}),{v:'tyrotaronus_altzerry_2',d:4.5}),
  LINE('tyrotaronus',2,'I held this galaxy once. Every star of it, for longer than his kind has had a name.',F(-40,-50,{fov:30,side:-.6}),{v:'tyrotaronus_altzerry_3',d:7.7}),
  LINE('tyrotaronus',2,'Neither kindly nor cruelly. Only in balance. And then I lost my hold on it.',F(0,-60,{fov:24,d:4.2}),{v:'tyrotaronus_altzerry_4',d:8.1}),
  LINE('tyrotaronus',2,'Alt-Zerry has waited a few billion years for someone to claim it. It can wait a little longer.',[[1.8,2.0,1.2],[1.6,1.9,.4],[0,8,-60],[0,9,-60],48],{v:'tyrotaronus_altzerry_5',d:8.0}),
  LINE('tyrotaronus',2,'Come through, President. Bring your crown jewels. The scales always settle.',F(0,-60,{fov:28,d:4.4}),{zoom:[30,22],v:'tyrotaronus_altzerry_6',d:7.6}),
  /* and back, until he is small against the disc; if this win has just unlocked him, the congratulations from the victory screen again */
  {d:6.5,hold:1.8,cam:[[1.2,2.4,1],[3.2,3.4,20],[0,9,-60],[0,11,-60],56],wind:1.8,unlock:'tyrotaronus'}];
})(BATTLES.caraxD);
