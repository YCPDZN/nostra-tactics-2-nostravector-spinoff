'use strict';
/* ---------- CHOREO: the cutscenes of the Sevirrus years move as the prequel's do (github.com/YCPDZN/sevirrus-nostravector-prequel).
   Its poses are kept here under its own names and in its own terms (16 joints, rotations in radians, rootY in its metres) and are turned
   into this game's rig as they are played. The two skeletons bend the same way (x<0 swings a limb forward, z>0 lifts the left arm out, a
   positive spine x leans forward), so a pose carries over joint for joint. A cutscene's cast entry (js/battle.js, scene) can then take,
   in seconds from the start of the cutscene and metres from the battle's anchor:
     path   [[t,x,z,facing,'lin'],...]  where they stand, eased from key to key (or 'lin': at an even pace; 'slide': carried, not walking);
                                        they walk with the prequel's gait while they move. A facing of null turns them the way they are going.
                                        Or ct=>({x,z,r,ph,amt}): the place, facing, stride and how much they walk, worked out as the prequel does
     pq     [[t,pose],...] or ct=>pose  the prequel's poses, eased from key to key as its sampleTrack does; a pose is a name, an object or a
                                        function of the time
     add    (ct,t)=>pose                added on top: breathing, laughter, the shakes
     tilt   [[t,angle],...] or ct=>a    the whole body pitched about the feet (+ forward, - back), the prequel's mover.rotation.x
     lift   [[t,metres],...]            raised off the ground (a dais, a step)
     show   [t0,t1]                     only there between these times
     blade  true or {col,len,w}, on:[[t,k],...]   the energy blade, drawn in the cutscene too; k is how much of it is lit
     drop   [t,across,up,forward]       the blade is knocked out of the hand and falls
     behead {t,v:[across,up,forward],spin:[x,y,z], held:{by,t,turn:[t0,t1],toss,v,spin}}   the head comes off; held: caught in
                                        someone's left hand, shown, turned to his face and thrown away
     gore   [[t,joint,n,speed,[across,up,forward],spread,lasts],...]   blood from a joint (neck, chest, spine, knee, head)
     pool   [[t,x,z,r],...]             a pool of blood spreading on the ground
   and the scene itself: crown [[t,{on:'own'|'head'|'hand'|'ground',who,hand,x,z,tilt,y,blend}],...], Jakal XVI's crown (his rig's bone 17)
   carried from one to another; who is a cast entry's place in the scene's list; warp ct=>T, the cutscene's clock turned into the
   choreography's (slow motion, and the prequel's retiming of its scenes to their recordings), which every function above is then given;
   fx T=>{fx,bolts}, sparks and bolts; flashes [[T,colour,alpha,seconds],...] and tint T=>[colour,alpha], laid over the picture
   (js/campaign.js, cutHud). A shot can take camf(T,lt)=>[eye,look,fov] in place of cam, and a battle cutSet/afterSet for the world its
   cutscenes are played in ---------- */
const PQ_J={hips:'pelvis',spine:'spine',neck:'neck',head:'head',shoulderL:'lUp',elbowL:'lFore',wristL:'lHand',shoulderR:'rUp',elbowR:'rFore',wristR:'rHand',
 hipL:'lThigh',kneeL:'lShin',ankleL:'lFoot',hipR:'rThigh',kneeR:'rShin',ankleR:'rFoot'};
const PQ_K=Object.keys(PQ_J),PQ_ROOT=.55,PQ_Z=[0,0,0];
const pqMk=(...p)=>Object.assign({},...p);
const PQ_STANCE={rootY:-0.06,hipL:[-0.32,0,0.1],kneeL:[0.5,0,0],ankleL:[-0.18,0,0],hipR:[0.22,0,-0.1],kneeR:[0.35,0,0],ankleR:[-0.12,0,0]};
/* the prequel's poses, as it wrote them */
const PQ={
 stand: { shoulderL: [0.02, 0, 0.07], shoulderR: [0.02, 0, -0.07], elbowL: [-0.12, 0, 0], elbowR: [-0.12, 0, 0] },
 idleBlade: { shoulderL: [0.02, 0, 0.08], elbowL: [-0.15, 0, 0], shoulderR: [-0.25, 0, -0.12], elbowR: [-0.5, 0, 0], wristR: [0.1, 0, 0] },
 menace: pqMk(PQ_STANCE, { spine: [0.12, 0, 0], neck: [0.12, 0, 0.15], head: [0, 0, 0.25], shoulderL: [0.05, 0, 0.12], elbowL: [-0.2, 0, 0], shoulderR: [-0.3, 0, -0.2], elbowR: [-0.35, 0, 0], wristR: [0.15, 0, 0] }),
 guard: pqMk(PQ_STANCE, { spine: [0.12, -0.15, 0], shoulderR: [-0.75, 0, -0.15], elbowR: [-0.95, 0, 0], wristR: [0.05, 0, 0], shoulderL: [-0.45, 0, 0.35], elbowL: [-1.0, 0, 0] }),
 overhead: pqMk(PQ_STANCE, { spine: [-0.08, -0.2, 0], shoulderR: [-2.85, 0, -0.25], elbowR: [-0.45, 0, 0], wristR: [0.15, 0, 0], shoulderL: [-0.6, 0, 0.45], elbowL: [-0.8, 0, 0] }),
 strikeDown: pqMk(PQ_STANCE, { rootY: -0.14, hipL: [-0.6, 0, 0.1], kneeL: [0.85, 0, 0], spine: [0.38, 0.1, 0], shoulderR: [-1.05, 0, -0.05], elbowR: [-0.15, 0, 0], wristR: [0.35, 0, 0], shoulderL: [-0.2, 0, 0.5], elbowL: [-0.5, 0, 0] }),
 strikeLow: { rootY: -0.12, hipL: [-0.45, 0, 0.08], kneeL: [0.7, 0, 0], ankleL: [-0.15, 0, 0], hipR: [0.2, 0, -0.08], kneeR: [0.35, 0, 0], spine: [0.5, 0.1, 0], neck: [0.2, 0, 0], shoulderR: [-0.75, 0, -0.05], elbowR: [-0.1, 0, 0], wristR: [0.35, 0, 0], shoulderL: [-0.1, 0, 0.45], elbowL: [-0.4, 0, 0] },
 bind: pqMk(PQ_STANCE, { rootY: -0.12, spine: [0.3, 0, 0], shoulderR: [-1.95, 0, -0.1], elbowR: [-0.55, 0, 0], wristR: [0.35, 0, 0], shoulderL: [-1.7, 0, 0.25], elbowL: [-0.9, 0, 0] }),
 parryHigh: pqMk(PQ_STANCE, { rootY: -0.1, spine: [0.05, 0, 0], shoulderR: [-2.4, 0, -0.55], elbowR: [-1.1, 0, 0], wristR: [0.2, 0, -1.3], shoulderL: [-0.5, 0, 0.5], elbowL: [-0.9, 0, 0] }),
 parryL: pqMk(PQ_STANCE, { spine: [0.1, 0.35, 0], shoulderR: [-1.05, 0, 0.4], elbowR: [-1.35, 0, 0], wristR: [0.15, 0, 0.6], shoulderL: [-0.3, 0, 0.4], elbowL: [-0.9, 0, 0] }),
 parryR: pqMk(PQ_STANCE, { spine: [0.1, -0.35, 0], shoulderR: [-0.95, 0, -0.7], elbowR: [-1.2, 0, 0], wristR: [0.1, 0, -0.5], shoulderL: [-0.4, 0, 0.3], elbowL: [-1.0, 0, 0] }),
 slashWind: pqMk(PQ_STANCE, { spine: [0.05, -0.5, 0], shoulderR: [-1.35, 0, -1.35], elbowR: [-0.7, 0, 0], wristR: [0.2, 0, 0], shoulderL: [-0.6, 0, 0.2], elbowL: [-1.1, 0, 0] }),
 slashFollow: pqMk(PQ_STANCE, { rootY: -0.12, kneeL: [0.8, 0, 0], spine: [0.2, 0.5, 0], shoulderR: [-1.4, 0, 0.55], elbowR: [-0.25, 0, 0], wristR: [0.3, 0, 0], shoulderL: [-0.2, 0, 0.7], elbowL: [-0.4, 0, 0] }),
 slashBack: pqMk(PQ_STANCE, { spine: [0.15, -0.45, 0], shoulderR: [-1.45, 0, -1.05], elbowR: [-0.2, 0, 0], wristR: [0.3, 0, 0], shoulderL: [-0.5, 0, 0.3], elbowL: [-1.0, 0, 0] }),
 braced: { rootY: -0.16, spine: [0.38, 0, 0], hipL: [-0.6, 0, 0.22], kneeL: [0.85, 0, 0], ankleL: [-0.2, 0, 0], hipR: [0.45, 0, -0.22], kneeR: [0.5, 0, 0], ankleR: [0.1, 0, 0], shoulderR: [-2.3, 0, -0.5], elbowR: [-1.1, 0, 0], wristR: [0.2, 0, -1.2], shoulderL: [-1.6, 0, 0.4], elbowL: [-1.0, 0, 0] },
 disarm: pqMk(PQ_STANCE, { spine: [0.12, 0.45, 0], shoulderR: [-1.65, 0, 0.65], elbowR: [-0.35, 0, 0], wristR: [0.1, 0, 0.8], shoulderL: [-0.5, 0, 0.4], elbowL: [-0.9, 0, 0] }),
 thrustWind: pqMk(PQ_STANCE, { spine: [0.0, -0.45, 0], shoulderR: [-1.0, 0, -0.25], elbowR: [-1.7, 0, 0], wristR: [0.5, 0, 0], shoulderL: [-1.0, 0, 0.3], elbowL: [-0.6, 0, 0] }),
 thrust: { rootY: -0.2, spine: [0.22, 0.3, 0], hipR: [-0.95, 0, -0.05], kneeR: [1.05, 0, 0], ankleR: [-0.1, 0, 0], hipL: [0.45, 0, 0.1], kneeL: [0.25, 0, 0], ankleL: [0.1, 0, 0], shoulderR: [-1.57, 0, 0.05], elbowR: [-0.05, 0, 0], wristR: [0.6, 0, 0], shoulderL: [0.3, 0, 0.4], elbowL: [-0.3, 0, 0] },
 ripOut: { rootY: -0.18, spine: [0.15, -0.55, 0], hipR: [-0.8, 0, -0.1], kneeR: [0.9, 0, 0], hipL: [0.4, 0, 0.1], kneeL: [0.3, 0, 0], shoulderR: [-1.25, 0, -1.5], elbowR: [-0.15, 0, 0], wristR: [0.4, 0, 0], shoulderL: [-0.2, 0, 0.6], elbowL: [-0.4, 0, 0] },
 idleSword: { shoulderL: [0.02, 0, 0.08], elbowL: [-0.15, 0, 0], shoulderR: [-0.2, 0, -0.1], elbowR: [-0.45, 0, 0], wristR: [0.2, 0, 0] },
 hurt: pqMk(PQ_STANCE, { rootY: -0.1, spine: [-0.25, -0.25, 0], head: [-0.2, 0, 0.1], shoulderL: [-1.2, 0, -0.55], elbowL: [-1.7, 0, 0], shoulderR: [-0.5, 0, -0.2], elbowR: [-0.8, 0, 0] }),
 leapPrep: { rootY: -0.32, spine: [0.5, 0, 0], hipL: [-1.1, 0, 0.1], kneeL: [1.7, 0, 0], ankleL: [-0.5, 0, 0], hipR: [-0.7, 0, -0.1], kneeR: [1.5, 0, 0], ankleR: [-0.6, 0, 0], shoulderR: [-2.6, 0, -0.3], elbowR: [-0.6, 0, 0], shoulderL: [-2.4, 0, 0.3], elbowL: [-0.7, 0, 0] },
 leap: { rootY: 0, spine: [-0.15, 0, 0], hipL: [-1.4, 0, 0.1], kneeL: [1.9, 0, 0], ankleL: [0.3, 0, 0], hipR: [-0.9, 0, -0.1], kneeR: [1.7, 0, 0], ankleR: [0.3, 0, 0], shoulderR: [-3.0, 0, -0.2], elbowR: [-0.5, 0, 0], wristR: [0.2, 0, 0], shoulderL: [-2.8, 0, 0.2], elbowL: [-0.6, 0, 0] },
 disarmed: pqMk(PQ_STANCE, { spine: [-0.3, 0.3, 0], head: [-0.25, 0, 0], shoulderR: [-2.4, 0, -1.1], elbowR: [-0.2, 0, 0], shoulderL: [-0.8, 0, 0.6], elbowL: [-0.5, 0, 0] }),
 staggerBack: { rootY: -0.08, spine: [-0.28, 0, 0], head: [-0.15, 0, 0], hipL: [0.3, 0, 0.12], kneeL: [0.4, 0, 0], hipR: [-0.4, 0, -0.12], kneeR: [0.5, 0, 0], shoulderL: [-0.7, 0, 0.7], elbowL: [-0.6, 0, 0], shoulderR: [-0.7, 0, -0.7], elbowR: [-0.6, 0, 0] },
 impaled: { spine: [0.55, 0, 0], neck: [0.3, 0, 0], head: [0.5, 0, 0.15], shoulderL: [-0.6, 0, 0.25], elbowL: [-0.5, 0, 0], shoulderR: [-0.45, 0, -0.25], elbowR: [-0.35, 0, 0], hipL: [-0.25, 0, 0.05], kneeL: [0.55, 0, 0], ankleL: [0.5, 0, 0], hipR: [-0.1, 0, -0.05], kneeR: [0.45, 0, 0], ankleR: [0.5, 0, 0] },
 collapse: { spine: [-0.3, 0, 0], neck: [-0.3, 0, 0], head: [-0.4, 0, 0.3], shoulderL: [-0.3, 0, 1.2], elbowL: [-0.3, 0, 0], shoulderR: [-0.3, 0, -1.2], elbowR: [-0.3, 0, 0], kneeL: [0.25, 0, 0], kneeR: [0.4, 0, 0] },
 kneel: { rootY: -0.47, spine: [0.3, 0, 0], neck: [0.15, 0, 0], head: [0.4, 0, 0], hipL: [0, 0, 0.06], kneeL: [1.62, 0, 0], ankleL: [0.75, 0, 0], hipR: [0, 0, -0.06], kneeR: [1.62, 0, 0], ankleR: [0.75, 0, 0], shoulderL: [0.45, 0, 0.12], elbowL: [-0.5, 0, 0], shoulderR: [0.45, 0, -0.12], elbowR: [-0.5, 0, 0] },
 slumped: { rootY: -0.47, spine: [1.0, 0, 0], neck: [0.3, 0, 0], hipL: [-0.3, 0, 0.06], kneeL: [1.62, 0, 0], ankleL: [0.75, 0, 0], hipR: [-0.3, 0, -0.06], kneeR: [1.62, 0, 0], ankleR: [0.75, 0, 0], shoulderL: [-0.9, 0, 0.3], elbowL: [-0.2, 0, 0], shoulderR: [-0.9, 0, -0.3], elbowR: [-0.2, 0, 0] },
 duck: { rootY: -0.38, spine: [0.65, 0, 0], neck: [-0.3, 0, 0], hipL: [-1.1, 0, 0.15], kneeL: [1.7, 0, 0], ankleL: [-0.5, 0, 0], hipR: [-0.4, 0, -0.15], kneeR: [1.5, 0, 0], ankleR: [-0.2, 0, 0], shoulderR: [-2.4, 0, -0.4], elbowR: [-1.0, 0, 0], wristR: [0.2, 0, -1.1], shoulderL: [-0.4, 0, 0.6], elbowL: [-0.6, 0, 0] },
 catchWrist: pqMk(PQ_STANCE, { spine: [0.1, -0.35, 0], shoulderL: [-1.5, 0, 0.1], elbowL: [-0.15, 0, 0], wristL: [0, 0, 0], shoulderR: [-1.0, 0, -0.25], elbowR: [-1.7, 0, 0], wristR: [0.5, 0, 0] }),
 punch: pqMk(PQ_STANCE, { spine: [0.2, -0.35, 0], shoulderL: [-1.5, 0, -0.15], elbowL: [-0.1, 0, 0], shoulderR: [-0.4, 0, -0.4], elbowR: [-0.8, 0, 0] }),
 kneelOne: { rootY: -0.36, spine: [0.15, 0, 0], hipL: [-1.45, 0, 0.12], kneeL: [1.45, 0, 0], ankleL: [-0.1, 0, 0], hipR: [0.15, 0, -0.1], kneeR: [1.6, 0, 0], ankleR: [0.7, 0, 0], shoulderR: [-0.9, 0, -0.2], elbowR: [-0.9, 0, 0], shoulderL: [-0.3, 0, 0.5], elbowL: [-0.6, 0, 0] },
 roar: pqMk(PQ_STANCE, { spine: [-0.3, 0, 0], neck: [-0.3, 0, 0], head: [-0.3, 0, 0], shoulderL: [-0.4, 0, 1.0], elbowL: [-0.4, 0, 0], shoulderR: [-0.4, 0, -1.0], elbowR: [-0.4, 0, 0] }),
 flick: pqMk(PQ_STANCE, { spine: [0.1, -0.35, 0], shoulderR: [-0.55, 0, -1.0], elbowR: [-0.1, 0, 0], wristR: [0.45, 0, 0], shoulderL: [0.05, 0, 0.15], elbowL: [-0.2, 0, 0] }),
 lectern: { spine: [0.12, 0, 0], neck: [0.05, 0, 0], shoulderL: [-0.75, 0, 0.12], elbowL: [-0.9, 0, 0], wristL: [0.4, 0, 0], shoulderR: [-0.75, 0, -0.12], elbowR: [-0.9, 0, 0], wristR: [0.4, 0, 0] },
 gesture: { spine: [0.04, 0.1, 0], shoulderL: [-0.75, 0, 0.12], elbowL: [-0.9, 0, 0], wristL: [0.4, 0, 0], shoulderR: [-1.25, 0, -0.45], elbowR: [-0.7, 0, 0], wristR: [-0.2, 0, 0] },
 grieve: { spine: [0.35, 0, 0], neck: [0.3, 0, 0], head: [0.35, 0, 0], shoulderL: [-0.85, 0, 0.1], elbowL: [-1.0, 0, 0], wristL: [0.5, 0, 0], shoulderR: [-1.4, 0, 0.15], elbowR: [-2.0, 0, 0], wristR: [0.2, 0, 0] },
 defiant: { spine: [-0.05, 0, 0], neck: [-0.1, 0, 0], head: [-0.08, 0, 0], shoulderL: [-0.75, 0, 0.12], elbowL: [-0.9, 0, 0], wristL: [0.4, 0, 0], shoulderR: [-1.5, 0, -0.2], elbowR: [-0.1, 0, 0], wristR: [0, 0, 0] },
 rifleRest: { shoulderR: [-0.55, 0, 0.25], elbowR: [-1.25, 0, 0], shoulderL: [-0.75, 0, -0.35], elbowL: [-1.15, 0, 0], wristR: [0.2, 0, 0] },
 rifleAim: pqMk(PQ_STANCE, { spine: [0.06, 0.12, 0], shoulderR: [-1.35, 0, 0.12], elbowR: [-0.55, 0, 0], shoulderL: [-1.45, 0, -0.45], elbowL: [-0.35, 0, 0], head: [0.08, 0.1, 0] }),
 rifleCharge: { spine: [0.32, 0, 0], neck: [-0.15, 0, 0], shoulderR: [-1.0, 0, 0.3], elbowR: [-1.1, 0, 0], shoulderL: [-1.2, 0, -0.4], elbowL: [-0.8, 0, 0] },
 rifleSwing: pqMk(PQ_STANCE, { spine: [0.1, 0.6, 0], shoulderR: [-2.3, 0, 0.3], elbowR: [-0.8, 0, 0], shoulderL: [-2.1, 0, -0.2], elbowL: [-0.9, 0, 0] }),
 holdHigh: pqMk(PQ_STANCE, { spine: [-0.06, 0.18, 0], neck: [-0.05, 0, 0], head: [-0.04, 0.22, 0.08], shoulderL: [-2.95, 0, 0.22], elbowL: [-0.1, 0, 0], shoulderR: [-0.3, 0, -0.25], elbowR: [-0.45, 0, 0] }),
 holdFace: pqMk(PQ_STANCE, { spine: [0.04, 0.1, 0], neck: [0.05, 0.25, 0], head: [0.06, 0.3, 0.12], shoulderL: [-1.2, 0, 0.75], elbowL: [-0.55, 0, 0], shoulderR: [-0.3, 0, -0.25], elbowR: [-0.45, 0, 0] }),
 toss: pqMk(PQ_STANCE, { spine: [0.25, 0.3, 0], shoulderL: [-1.2, 0, 0.25], elbowL: [-0.1, 0, 0], shoulderR: [-0.3, 0, -0.25], elbowR: [-0.45, 0, 0] }),
 pointUp: pqMk(PQ_STANCE, { spine: [-0.06, 0, 0], neck: [-0.18, 0, 0], head: [-0.12, 0, 0], shoulderR: [-2.05, 0, -0.05], elbowR: [-0.05, 0, 0], wristR: [-0.25, 0, 0], shoulderL: [0.05, 0, 0.12], elbowL: [-0.2, 0, 0] }),
 damixFlinch: { spine: [-0.12, 0, 0], neck: [-0.08, 0, 0], shoulderL: [-0.5, 0, 0.35], elbowL: [-1.2, 0, 0], shoulderR: [-0.5, 0, -0.35], elbowR: [-1.2, 0, 0], hipL: [-0.15, 0, 0.05], kneeL: [0.25, 0, 0] },
 damixLaugh: { spine: [-0.25, 0, 0], neck: [-0.12, 0, 0], head: [-0.32, 0, 0], shoulderL: [-0.15, 0, 0.3], elbowL: [-1.5, 0, 0], shoulderR: [-0.15, 0, -0.3], elbowR: [-1.5, 0, 0] },
 damixTaunt: { spine: [-0.05, 0, 0], head: [0.05, 0, 0.12], shoulderL: [-0.35, 0, 0.95], elbowL: [-0.45, 0, 0], shoulderR: [-0.35, 0, -0.95], elbowR: [-0.45, 0, 0] },
 damixBlast: pqMk(PQ_STANCE, { spine: [0.12, 0, 0], shoulderR: [-1.3, 0, -0.05], elbowR: [-0.05, 0, 0], wristR: [-1.15, 0, 0], shoulderL: [0.2, 0, 0.3], elbowL: [-0.6, 0, 0] }),
 damixHorror: { rootY: -0.03, spine: [-0.2, 0, 0], neck: [-0.08, 0, 0], head: [-0.08, 0, 0], shoulderL: [-1.15, 0, 0.12], elbowL: [-1.55, 0, 0], wristL: [-0.4, 0, 0], shoulderR: [-1.15, 0, -0.12], elbowR: [-1.55, 0, 0], wristR: [-0.4, 0, 0], hipR: [0.3, 0, 0], kneeR: [0.2, 0, 0], hipL: [-0.1, 0, 0.05] },
 pickup: { rootY: -0.42, spine: [0.85, 0, 0], neck: [0.2, 0, 0], hipL: [-1.2, 0, 0.1], kneeL: [1.6, 0, 0], ankleL: [-0.4, 0, 0], hipR: [-0.4, 0, -0.1], kneeR: [1.4, 0, 0], shoulderL: [-1.0, 0, 0.1], elbowL: [-0.2, 0, 0], shoulderR: [-0.3, 0, -0.25], elbowR: [-0.45, 0, 0] },
 crownSelf: { spine: [-0.05, 0, 0], head: [0.05, 0, 0], shoulderL: [-2.7, 0, 0.55], elbowL: [-1.2, 0, 0], shoulderR: [-0.3, 0, -0.25], elbowR: [-0.45, 0, 0] },
 kneelUp: { rootY: -0.47, spine: [-0.05, 0, 0], neck: [-0.1, 0, 0], head: [-0.2, 0, 0], hipL: [0, 0, 0.06], kneeL: [1.62, 0, 0], ankleL: [0.3, 0, 0], hipR: [0, 0, -0.06], kneeR: [1.62, 0, 0], ankleR: [0.3, 0, 0], shoulderL: [-0.3, 0, 0.3], elbowL: [-0.6, 0, 0], shoulderR: [-0.3, 0, -0.3], elbowR: [-0.6, 0, 0] },
 sitEdge: { rootY: -0.36, spine: [0.32, 0, 0], neck: [0.2, 0, 0], head: [0.25, 0, 0], hipL: [-1.45, 0, 0.12], kneeL: [1.3, 0, 0], hipR: [-1.45, 0, -0.12], kneeR: [1.35, 0, 0], shoulderL: [-0.75, 0, -0.15], elbowL: [-0.9, 0, 0], shoulderR: [-0.75, 0, 0.15], elbowR: [-0.9, 0, 0] },
 guardKneel: { rootY: -0.47, spine: [0.35, 0, 0], neck: [0.2, 0, 0], head: [0.25, 0, 0], hipL: [-1.2, 0, 0.06], kneeL: [1.3, 0, 0], hipR: [0, 0, -0.06], kneeR: [1.62, 0, 0], ankleR: [0.3, 0, 0], shoulderR: [-0.3, 0, -0.1], elbowR: [-1.2, 0, 0] },
 musou: pqMk(PQ_STANCE, { spine: [0.15, 0.9, 0], shoulderR: [-1.5, 0, -1.4], elbowR: [-0.1, 0, 0], shoulderL: [-0.4, 0, 0.9], elbowL: [-0.5, 0, 0] }),
 clutchHead: pqMk(PQ_STANCE, { rootY: -0.06, spine: [0.38, 0, 0], neck: [0.25, 0, 0], head: [0.2, 0, 0], shoulderL: [-2.3, 0, 0.9], elbowL: [-2.1, 0, 0], wristL: [0, 0, -0.3], shoulderR: [-2.3, 0, -0.9], elbowR: [-2.1, 0, 0], wristR: [0, 0, 0.3] }),
 slamL: pqMk(PQ_STANCE, { rootY: -0.1, spine: [0.5, 0.2, 0], neck: [0.2, 0, 0], shoulderL: [-0.35, 0, 0.25], elbowL: [-0.1, 0, 0], wristL: [0.4, 0, 0] }),
 pant: pqMk(PQ_STANCE, { spine: [0.3, 0, 0], neck: [0.15, 0, 0], head: [-0.1, 0, 0], shoulderL: [-0.1, 0, 0.18], elbowL: [-0.3, 0, 0], shoulderR: [-0.2, 0, -0.15], elbowR: [-0.4, 0, 0] }),
 kneelRaise: { rootY: -0.36, spine: [-0.15, 0, 0], neck: [-0.2, 0, 0], head: [-0.25, 0, 0], hipL: [-1.45, 0, 0.12], kneeL: [1.45, 0, 0], hipR: [0.05, 0, -0.06], kneeR: [1.55, 0, 0], ankleR: [0.3, 0, 0], shoulderR: [-2.85, 0, -0.25], elbowR: [-0.45, 0, 0], shoulderL: [-0.5, 0, 0.6], elbowL: [-0.6, 0, 0] },
 kneelHack: { rootY: -0.4, spine: [0.6, 0, 0], neck: [0.2, 0, 0], head: [0.1, 0, 0], hipL: [-1.45, 0, 0.12], kneeL: [1.45, 0, 0], hipR: [0.05, 0, -0.06], kneeR: [1.55, 0, 0], ankleR: [0.3, 0, 0], shoulderR: [-0.7, 0, -0.1], elbowR: [-0.05, 0, 0], wristR: [0.4, 0, 0], shoulderL: [-0.3, 0, 0.5], elbowL: [-0.5, 0, 0] },
 jzPoint: { spine: [-0.04, 0.12, 0], head: [-0.06, 0, 0], shoulderR: [-1.55, 0, -0.12], elbowR: [-0.05, 0, 0], wristR: [0.05, 0, 0], shoulderL: [0.05, 0, 0.12] },
 jzChop: { spine: [0.14, -0.1, 0], neck: [0.05, 0, 0], shoulderR: [-1.15, 0, -0.45], elbowR: [-0.85, 0, 0], wristR: [0.3, 0, 0], shoulderL: [-0.2, 0, 0.2], elbowL: [-0.4, 0, 0] },
 jzOpen: { spine: [-0.03, 0, 0], shoulderL: [-0.7, 0, 0.6], elbowL: [-0.5, 0, 0], shoulderR: [-0.7, 0, -0.6], elbowR: [-0.5, 0, 0] },
 jzLaugh: { spine: [-0.14, 0, 0], neck: [-0.12, 0, 0], head: [-0.22, 0, 0], shoulderL: [0.05, 0, 0.2], elbowL: [-0.4, 0, 0], shoulderR: [0.05, 0, -0.2], elbowR: [-0.4, 0, 0] },
 jzFist: { spine: [-0.08, 0, 0], neck: [-0.1, 0, 0], head: [-0.12, 0, 0], shoulderR: [-2.9, 0, -0.25], elbowR: [-0.35, 0, 0], wristR: [0, 0, 0], shoulderL: [-0.1, 0, 0.15], elbowL: [-0.3, 0, 0] },
 cuffs: { shoulderL: [-0.3, -0.6, -0.6], elbowL: [-0.6, 0, 0], shoulderR: [-0.3, 0.6, 0.6], elbowR: [-0.6, 0, 0] },
 armHold: { shoulderL: [-0.35, 0, 0.12], elbowL: [-0.55, 0, 0], shoulderR: [-0.35, 0, -0.12], elbowR: [-0.55, 0, 0] },
 coverMouth: { shoulderR: [-1.6, 0, 0.35], elbowR: [-2.2, 0, 0], head: [0.15, 0, 0] },
 handsBack: { spine: [-0.06, 0, 0], neck: [-0.04, 0, 0], shoulderL: [0.45, 0, 0.35], elbowL: [0, 0, -1.5], wristL: [0, 0, -0.3], shoulderR: [0.45, 0, -0.35], elbowR: [0, 0, 1.5], wristR: [0, 0, 0.3] },
 throwOut: pqMk(PQ_STANCE, { spine: [0.3, -0.35, 0], shoulderR: [-1.55, 0, -0.1], elbowR: [-0.05, 0, 0], wristR: [0.2, 0, 0], shoulderL: [-0.2, 0, 0.5], elbowL: [-0.4, 0, 0] }),
 holdCrown: { spine: [0.05, 0, 0], shoulderL: [-1.15, 0, 0.05], elbowL: [-1.05, 0, 0], wristL: [-0.2, 0, 0] },
 bodyFall: { spine: [0.2, 0, 0], neck: [0.2, 0, 0], shoulderL: [-0.4, 0, 0.9], elbowL: [-0.4, 0, 0], shoulderR: [-0.4, 0, -0.9], elbowR: [-0.4, 0, 0], hipL: [-0.3, 0, 0.1], kneeL: [0.6, 0, 0], hipR: [-0.2, 0, -0.1], kneeR: [0.4, 0, 0] },
};
const pqOf=(p,t)=>typeof p==='function'?pqOf(p(t),t):typeof p==='string'?(PQ[p]||PQ.stand):p||PQ.stand;
function pqMix(a,b,k,t){a=pqOf(a,t);b=pqOf(b,t);const o={rootY:(a.rootY||0)+((b.rootY||0)-(a.rootY||0))*k};
 for(const n of PQ_K){const x=a[n]||PQ_Z,y=b[n]||PQ_Z;if(x===PQ_Z&&y===PQ_Z)continue;o[n]=[x[0]+(y[0]-x[0])*k,x[1]+(y[1]-x[1])*k,x[2]+(y[2]-x[2])*k]}return o}
function pqAdd(a,b,w=1){a=pqOf(a);if(!b)return a;const o={rootY:(a.rootY||0)+(b.rootY||0)*w};
 for(const n of PQ_K){const x=a[n]||PQ_Z,y=b[n]||PQ_Z;if(x===PQ_Z&&y===PQ_Z)continue;o[n]=[x[0]+y[0]*w,x[1]+y[1]*w,x[2]+y[2]*w]}return o}
const pqSS=k=>k*k*(3-2*k);
/* a track [[t,pose],...]: poses ease into one another (sampleTrack) */
function pqTrack(tr,t){if(typeof tr==='function')return pqOf(tr(t),t);if(t<=tr[0][0])return pqOf(tr[0][1],t);
 for(let i=1;i<tr.length;i++)if(t<=tr[i][0]){const s=tr[i][0]-tr[i-1][0],k=s>0?(t-tr[i-1][0])/s:1;return pqMix(tr[i-1][1],tr[i][1],pqSS(k),t)}
 return pqOf(tr[tr.length-1][1],t)}
/* the walk, added on top of a pose while they move (gaitPose) */
function pqGait(ph,amt){const s=Math.sin(ph);return{rootY:-Math.abs(Math.cos(ph))*.05*amt,spine:[.16*amt,s*.12*amt,0],hipL:[-s*.75*amt,0,0],kneeL:[Math.max(0,Math.sin(ph+1.3))*1.1*amt,0,0],
 ankleL:[s*.2*amt,0,0],hipR:[s*.75*amt,0,0],kneeR:[Math.max(0,Math.sin(ph+Math.PI+1.3))*1.1*amt,0,0],ankleR:[-s*.2*amt,0,0],shoulderL:[s*.5*amt,0,0],elbowL:[-.4*amt,0,0]}}
/* his body coming apart: a fine tremor, and fits that throw his head and shoulders about (tremor) */
function pqTremor(a){const r=()=>(Math.random()-.5)*a;return{head:[r(),r()*1.4,r()],neck:[r()*.6,r(),0],shoulderL:[r()*.5,0,r()*.5],shoulderR:[r()*.5,0,r()*.5],spine:[r()*.3,r()*.3,0]}}
/* the prequel's ss(a,b,x) */
const pqS=(a,b,x)=>sstep(a,b,x);
/* a prequel pose, as this game's rig takes it */
function pqPose(q){const p=Pose.make();for(const n of PQ_K){const r=q[n];if(r)Pose.add(p,PQ_J[n],r[0],r[1],r[2])}p.o[1]+=(q.rootY||0)*PQ_ROOT;return p}

/* ---- keyframes ---- */
const chNum=(tr,t)=>{if(typeof tr==='number')return tr;if(typeof tr==='function')return tr(t);if(t<=tr[0][0])return tr[0][1];for(let i=1;i<tr.length;i++)if(t<=tr[i][0]){const a=tr[i-1],b=tr[i];return lerp(a[1],b[1],pqSS(clamp((t-a[0])/Math.max(1e-4,b[0]-a[0]))))}return tr[tr.length-1][1]};
const chAng=(a,b,k)=>{let d=b-a;d=Math.atan2(Math.sin(d),Math.cos(d));return a+d*k};
/* where someone is on a path: place, facing, and how far into a stride */
function chPath(tr,t){if(typeof tr==='function')return tr(t);let i=0;while(i<tr.length-1&&tr[i+1][0]<=t)i++;let dist=0,r=tr[0][3]==null?0:tr[0][3];
 for(let j=0;j<i;j++){const A=tr[j],B=tr[j+1],L=Math.hypot(B[1]-A[1],B[2]-A[2]);dist+=L;r=B[3]!=null?B[3]:L>.01?Math.atan2(B[1]-A[1],B[2]-A[2]):r}
 const a=tr[i],b=tr[Math.min(i+1,tr.length-1)];if(b===a||t<=a[0])return{x:a[1],z:a[2],r,ph:dist*6,amt:0};
 const D=b[0]-a[0],u=clamp((t-a[0])/D),lin=b[4]==='lin',k=lin?u:pqSS(u),L=Math.hypot(b[1]-a[1],b[2]-a[2]);
 const want=b[3]!=null?b[3]:L>.01?Math.atan2(b[1]-a[1],b[2]-a[2]):r;
 const sp=b[4]==='slide'?0:L/D*(lin?1:6*u*(1-u));
 return{x:lerp(a[1],b[1],k),z:lerp(a[2],b[2],k),r:chAng(r,want,b[3]!=null&&L<.01?k:sstep(0,Math.min(.35,D*.5),t-a[0])),ph:(dist+L*k)*6,amt:L>.05?clamp((sp-.15)/1.4):0}}
/* one cutscene actor, this frame: called by the scene for each of its cast (a.ch is the cast entry's options) */
function choreoStep(a,o,ct,an){let x=null,z=null,lift=0;a.pq=null;a.hidden=o.show?ct<o.show[0]||ct>o.show[1]:false;
 let g=null;if(o.path){const P=chPath(o.path,ct);x=an[0]+P.x;z=an[1]+P.z;a.yaw=a.ry=P.r;g=P}
 if(o.tilt)a.rp=chNum(o.tilt,ct);
 if(o.lift)lift=chNum(o.lift,ct);
 if(o.pq){let q=pqTrack(o.pq,ct);if(g&&g.amt>.01)q=pqAdd(q,pqGait(g.ph,g.amt));if(o.add)q=pqAdd(q,o.add(ct,a));a.pq=q;a.mv=0;a.atk=0;a.grief=null}
 a.bladeK=o.blade?(o.on?chNum(o.on,ct):1):0;
 return{x,z,lift}}

/* ---- matrices ---- */
const chM=(r3,t)=>new Float32Array([r3[0],r3[1],r3[2],0,r3[3],r3[4],r3[5],0,r3[6],r3[7],r3[8],0,t[0],t[1],t[2],1]);
const chT=(x,y,z)=>chM([1,0,0,0,1,0,0,0,1],[x,y,z]);
const chS=s=>new Float32Array([s,0,0,0,0,s,0,0,0,0,s,0,0,0,0,1]);
const chR=(x,y,z)=>chM(Rig.rot(x,y,z),[0,0,0]);
const chMul=(...m)=>m.reduce((a,b)=>M4.mul(a,b));
const chPt=(m,p)=>{const v=M4.pt(m,p);return[v[0],v[1],v[2]]};
/* every bone folded into one point (p, model units), except those kept as they are */
function chFold(p,keep){const B=new Float32Array(RIG_N*16);for(let i=0;i<RIG_N;i++){const o=i*16;if(keep.includes(i)){B[o]=B[o+5]=B[o+10]=B[o+15]=1}else{B[o+12]=p[0];B[o+13]=p[1];B[o+14]=p[2];B[o+15]=1}}return B}
const chBone=(bm,i)=>bm.subarray(i*16,i*16+16);
const chFoldBone=(bm,i,p)=>{const o=i*16;for(let k=0;k<16;k++)bm[o+k]=0;bm[o+12]=p[0];bm[o+13]=p[1];bm[o+14]=p[2];bm[o+15]=1};
/* a body-relative direction [across, up, forward] in the world */
const chDir=(ry,v)=>[v[0]*Math.cos(ry)+v[2]*Math.sin(ry),v[1],-v[0]*Math.sin(ry)+v[2]*Math.cos(ry)];
const CH_JOINT={neck:4,head:4,chest:2,spine:1,knee:12,kneeR:15,hand:10,handL:7,hips:0};
const chRnd=(a,b,c)=>{const v=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return v-Math.floor(v)};

/* the crown: where it is at time ct, by the scene's crown keys */
function chCrownKey(C,ct){const K=C.crown;if(!K)return null;let i=-1;while(i<K.length-1&&K[i+1][0]<=ct)i++;return i<0?null:{k:K[i],prev:i>0?K[i-1]:null,i}}
const CH_CROWN_C=[0,.94,.012];   /* the middle of Jakal's crown, in his model's units */

/* after a cutscene actor's bones are worked out: the head that has come off, the crown that is not on it, the blade that fell. Called by
   the battle's renderer (js/battle.js, draw1) with the actor's model matrix */
function choreoBones(a,ch,t,M){const o=a.ch,bm=a.bm,ct=ch.ct;if(!bm)return;
 /* the crown leaves its owner's head */
 if(a.model==='jakal'){const ck=chCrownKey(ch.C,ct);if(ck&&ck.k[1]&&ck.k[1].on!=='own')chFoldBone(bm,17,bm.P[4])}
 const B=o.behead;
 if(B){if(ct<B.t)a.hd=null;else{if(!a.hd)a.hd={M:M4.mul(M,chBone(bm,4)),p:chPt(M,bm.P[4]),ry:a.ry};chFoldBone(bm,4,bm.P[4]);chFoldBone(bm,17,bm.P[4])}}
 const D=o.drop;if(D){if(ct<D[0])a.dropAt=null;else if(!a.dropAt&&a.blade)a.dropAt={...a.blade,ry:a.ry}}}

/* the extras of a moving cutscene, drawn after its actors: heads that have come off, the crown, blood. x is the renderer's kit */
function choreoDraw(x){const{ch,t,H,push,flat,actor,prep,ground,F}=x,ct=ch.ct,cast=ch.cast,an=ch.an;
 const ck=chCrownKey(ch.C,ct);
 /* ---- heads ---- */
 for(const a of cast){const B=a.ch&&a.ch.behead;if(!B||ct<B.t||!a.hd)continue;const rg=x.rig(a.model);if(!rg)continue;const A=x.CAST[a.model],h=A?A.d.height:1.8;
  const crownOnHead=a.model==='jakal'&&!(ck&&ck.k[1]&&ck.k[1].on!=='own');
  const bones=chFold(rg.J[4],crownOnHead?[4,17]:[4]);
  let Mh=null;const fly=(t0,M0,p0,v,spin)=>{let p=[...p0],vv=[...v],sp=[...spin],rx=0,ry=0,rz=0;const g=F.ground(p0[0],p0[2])+.11*h/1.8;
   const n=Math.min(600,Math.ceil((ct-t0)*120));for(let i=0;i<n;i++){const d=(ct-t0)/n;vv[1]-=9.8*d;p[0]+=vv[0]*d;p[1]+=vv[1]*d;p[2]+=vv[2]*d;rx+=sp[0]*d;ry+=sp[1]*d;rz+=sp[2]*d;
    if(p[1]<g){p[1]=g;vv[1]=Math.abs(vv[1])*.3;vv[0]*=.6;vv[2]*=.6;sp=sp.map(s=>s*.55);if(Math.abs(vv[1])<.35)vv[1]=0;rx*=.9;rz*=.9}}
   return chMul(chT(...p),chR(rx,ry,rz),chT(-p0[0],-p0[1],-p0[2]),M0)};
  const Hd=B.held;
  if(!Hd||ct<Hd.t){Mh=fly(B.t,a.hd.M,a.hd.p,chDir(a.hd.ry,B.v||[0,2.6,-1.6]),B.spin||[6,3,2])}
  else{const by=cast[Hd.by];prep(by);const hand=chPt(by.M,by.bm.P[7]),yaw=by.ry+Math.PI*(Hd.turn?sstep(Hd.turn[0],Hd.turn[1],ct):0);
   const held=tt=>chMul(chT(hand[0],hand[1]-.27*h/1.8,hand[2]),chR(Math.sin(tt*2.1)*.06,yaw+Math.sin(tt*1.3)*.15,Math.sin(tt*1.7)*.08),chS(h),chT(-rg.J[4][0],-rg.J[4][1],-rg.J[4][2]));
   if(Hd.toss!=null&&ct>=Hd.toss){if(!a.hd.toss){const m=held(Hd.toss);a.hd.toss={M:m,p:[m[12],m[13],m[14]],ry:by.ry}}Mh=fly(Hd.toss,a.hd.toss.M,a.hd.toss.p,chDir(a.hd.toss.ry,Hd.v||[0,3.2,5.5]),Hd.spin||[7,2,1])}
   else{a.hd.toss=null;const m=held(ct),k=sstep(Hd.t,Hd.t+.35,ct);if(k<1){const f=fly(B.t,a.hd.M,a.hd.p,chDir(a.hd.ry,B.v||[0,3.3,.35]),B.spin||[9,1.5,.5]);for(const i of[12,13,14])m[i]=lerp(f[i],m[i],k)}Mh=m}}
  actor(a.model,Mh,{bones})}
 /* ---- the crown ---- */
 if(ck&&ck.k[1]&&ck.k[1].on!=='own'&&x.rig('jakal')){const at=(spec)=>{const s=spec,CC=CH_CROWN_C;
   if(s.on==='head'){const w=cast[s.who];prep(w);const hw=x.CAST[w.model]?x.CAST[w.model].d.height:1.8,ti=s.tilt||[0,0,0];
    return chMul(w.M,chBone(w.bm,4),chT(0,s.y!=null?s.y:.985,.0),chS(1/hw),chR(...ti),chS(2*(s.s||.92)),chT(-CC[0],-CC[1],-CC[2]))}
   if(s.on==='hand'){const w=cast[s.who];prep(w);const P=s.hand==='both'?w.bm.P[7].map((v,i)=>(v+w.bm.P[10][i])/2):w.bm.P[s.hand==='r'?10:7],p=chPt(w.M,P),ti=s.tilt||[.3,0,0];
    return chMul(chT(p[0],p[1]-.05,p[2]),chR(ti[0],w.ry+(ti[1]||0),ti[2]),chS(2*(s.s||.92)),chT(-CC[0],-CC[1]-.03,-CC[2]))}
   const X=an[0]+s.x,Z=an[1]+s.z,ti=s.tilt||[.25,0,.35];return chMul(chT(X,ground(X,Z)+.05+(s.y||0),Z),chR(...ti),chS(2*(s.s||.92)),chT(-CC[0],-CC[1],-CC[2]))};
  let m=at(ck.k[1]);const bl=ck.k[1].blend==null?.3:ck.k[1].blend;
  if(ck.prev&&ck.prev[1]&&ck.prev[1].on!=='own'&&ct-ck.k[0]<bl){const m0=at(ck.prev[1]),k=sstep(0,bl,ct-ck.k[0]);for(let i=0;i<16;i++)m[i]=lerp(m0[i],m[i],k)}
  actor('jakal',m,{bones:chFold(CH_CROWN_C,[17])})}
 /* ---- blood: sprays from a joint, drops falling and lying where they land, and pools ---- */
 const BL=[.42,.015,.03];
 for(const a of cast){const o=a.ch;if(!o)continue;
  if(o.pool)for(const[t0,px,pz,r]of o.pool)if(ct>t0){const X=an[0]+px,Z=an[1]+pz,k=Math.min(1,(ct-t0)/5);flat(X,ground(X,Z)+.03,Z,.05+r*Math.sqrt(k),.2,0,.01,.85)}
  if(!o.gore)continue;a.gr=a.gr||[];
  o.gore.forEach((e,j)=>{const[t0,jn,n,spd,dir,spr=.6,lasts=0]=e;if(ct<t0){a.gr[j]=null;return}
   const live=lasts>0;if(!a.gr[j]||live){if(!a.bm)return;const J=CH_JOINT[jn]!=null?CH_JOINT[jn]:2,P=a.bm.P[J];a.gr[j]={p:chPt(a.M,P),d:V3.nrm(chDir(a.ry,dir||[0,1,0]))}}
   const G=a.gr[j];
   for(let i=0;i<n;i++){const b=t0+(live?chRnd(j,i,1)*lasts:chRnd(j,i,9)*.08);if(live&&Math.sin((b-t0)*12)<.1)continue;const tau=ct-b;if(tau<0)continue;const life=.5+chRnd(j,i,2)*.9;if(tau>life*3)continue;
    const s=spd*(.35+.65*chRnd(j,i,3))*(live?1-(b-t0)/(lasts*1.3):1),v=V3.nrm([G.d[0]+(chRnd(j,i,4)-.5)*spr*2,G.d[1]+(chRnd(j,i,5)-.5)*spr*2,G.d[2]+(chRnd(j,i,6)-.5)*spr*2]);
    const X=G.p[0]+v[0]*s*tau,Z=G.p[2]+v[2]*s*tau,Y=G.p[1]+v[1]*s*tau-4.9*tau*tau,gy=ground(X,Z);
    if(Y>gy){if(tau<life)push(X,Y,Z,.035+.03*chRnd(j,i,7),...BL,.9)}else{const tl=(G.p[1]-gy+0.001);flat(X,gy+.025,Z,.04+.05*chRnd(j,i,8),.25,0,.01,.8*(1-sstep(life*2,life*3,tau)))}}})}
 H.flush(x.T.glow,false)}
/* how an actor's blade looks in a cutscene, lit as far as its on-keys say */
function choreoBlade(a){const o=a.ch;if(!o||!o.blade||!(a.bladeK>0))return null;const S=o.blade===true?SWORD[a.model]:o.blade;if(!S)return null;
 return{...S,len:S.len*a.bladeK,w:S.w*(.4+.6*a.bladeK)}}
/* where a knocked-away blade is: it flies, turns over and lies flat */
function choreoDropped(a,ct,ground){const D=a.ch&&a.ch.drop,b=a.dropAt;if(!D||!b||ct<D[0])return null;const tau=ct-D[0],v=chDir(b.ry,[D[1],D[2],D[3]]),gy=ground(b.p[0],b.p[2])+.04;
 let tl=(v[1]+Math.sqrt(v[1]*v[1]+19.6*Math.max(0,b.p[1]-gy)))/9.8,u=Math.min(tau,tl);const p=[b.p[0]+v[0]*u,Math.max(gy,b.p[1]+v[1]*u-4.9*u*u),b.p[2]+v[2]*u];
 const sp=u*9,d=tau<tl?V3.nrm([b.d[0]*Math.cos(sp)+v[0]*Math.sin(sp),b.d[1]*Math.cos(sp)-Math.abs(Math.sin(sp)),b.d[2]*Math.cos(sp)+v[2]*Math.sin(sp)]):V3.nrm([Math.sin(b.ry+.4),0,Math.cos(b.ry+.4)]);
 return{p,d,l:p}}
