// Set 1, the opening (script scenes 1 and 2): Mehar's night, the two calls, the village, the morning after.
function mehar_room(){hut_room(false);chappals(1.9,3.3,0);}
// she sits on the charpai with her legs stretched along it, under a razai (no shoes anywhere on the bed)
async function meharOnCot(turn=0){const top=.52;charpai(.95,2.6,0);const me=await person('mehar');bare(me);me.put(.95,2.05,0);me.holder.position.y=top+.1-me.wp('Pelvis').y;me.holder.updateMatrixWorld(true);
 for(const[s,k]of[['L',1],['R',-1]]){me.aim(s+'_Thigh',s+'_Calf',V(k*.07,-.04,1));me.aim(s+'_Calf',s+'_Foot',V(-k*.03,-.05,1));}if(turn)me.turn('Spine1',V(0,1,0),turn);
 razai({x:.95,w:1.15,l:1.05,nx:48,nz:46,z0:2.22,y:.86,body:me,under:.9,caps:capsules(me,1.12),cot:{x:.95,z:2.6,hw:.46,hl:.95,top}});return me;}
const fingers=(P,s,up)=>{curl(P,s,[0,1,2,3,4].filter(i=>!up.includes(i)),.9);};
Object.assign(R,{
 async m1(){mehar_room();const me=await meharOnCot(0);me.turn('Head',V(1,0,0),.2);me.face({23:1,24:1,17:.4});
  const c=me.wp('Spine2');for(const[s,k]of[['L',1],['R',-1]]){me.hand(s,V(c.x+k*.075,c.y-.05,c.z+.27),V(k,-1,0),V(-k*.05,.5,1));palmTo(me,s,V(0,1,-.6));}
  const h=me.wp('Head');key(h.x+.7,h.y+.1,h.z+.8,'#ffc890',1.4);return {pos:[h.x-.75,h.y+.12,h.z+1.75],at:[h.x+.03,h.y-.22,h.z+.05],fov:40};},
 async m2(){mehar_room();const me=await meharOnCot(.75);me.turn('Head',V(0,1,0),1.2);me.face(fear);const h=me.wp('Head');key(h.x+.5,h.y,h.z+.7,'#9ab8ff',1.2);
  return {pos:[2.4,h.y+.3,h.z-.75],at:[h.x-.15,h.y-.3,h.z+.25],fov:46,roll:-.07};},
 async m3(){mehar_room();const me=await meharOnCot(0);me.face({...fear,39:.25});const h=me.wp('Head');me.hand('R',V(h.x-.2,h.y-.17,h.z+.24),V(-1,-1,0),V(0,1,.1));palmTo(me,'R',V(0,0,1));fingers(me,'R',[1,2]);
  key(h.x+.5,h.y-.1,h.z+.6,'#ffb070',1.0);key(h.x-.6,h.y+.3,h.z+.5,'#7fa8ff',1.0);return {pos:[h.x-.06,h.y-.02,h.z+.95],at:[h.x-.05,h.y-.06,h.z],fov:32,roll:.06};},
 async v1(){lane();S.add(new THREE.HemisphereLight('#8fa6e8','#4a3a30',.25));await snake(.15,-7.6,.5,{rear:.95,reach:.15,talk:.5});key(.6,.8,-6.6,'#7dffb0',1.6);
  return {pos:[-1.9,2.1,-4.6],at:[.25,.75,-8.2],fov:46,roll:.07};},
 async m4(){lane();clue(-.756,-11,0);S.add(new THREE.HemisphereLight('#ffe2c0','#8a6a50',1.6));const s=new THREE.DirectionalLight('#ffd09a',2.2);s.position.set(6,3,4);S.add(s);
  S.background=new THREE.Color('#d9a878');S.fog=new THREE.Fog('#d9a878',9,28);for(const o of[...S.children])if(o.type==='LineSegments'||o.geometry?.parameters?.radius===.028||o.geometry?.parameters?.radius===.85)S.remove(o);
  groundLife(-2.45,1.3,-10.6,-4,80);for(const[who,x,z,w]of[['ami',-1.7,-9.4,1.0],['abba',.55,-9.0,-1.0],['c2',.1,-10.1,-.55]]){const p=await person(who);if(who==='c2'){bare(p);recolour(p,'#7a4a2c');}p.put(x,z,w);p.turn('Head',V(1,0,0),.3);p.face({...fear,39:.2});}
  return {pos:[-.55,1.55,-6.3],at:[-.65,.55,-10.2],fov:44};},
 async m5(){hut_room(false);const me=await person('mehar');me.put(.75,1.25,PI);me.turn('Head',V(0,1,0),-.6);me.face({...fear,39:.15});const am=await person('ami');am.put(1.45,.85,PI);
  am.hand('R',V(1.48,1.14,.1),V(1,-.8,.2),V(.1,.3,-1));am.turn('Head',V(0,1,0),.7);am.turn('Head',V(1,0,0),.12);am.face({...fear,39:.2});diya(-.2,.9,.5,1.6);box(.3,.9,.3,wood(),-.2,.45,.5);key(.1,1.5,2.0,'#ff9a50',1.6);
  return {pos:[-.25,1.5,2.0],at:[1.2,1.05,.35],fov:46,roll:-.05};},
});
