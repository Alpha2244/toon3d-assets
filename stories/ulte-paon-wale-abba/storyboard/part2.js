// Movie part 2, "the day he left" (storyboard panels for scenes 1 and 2). Appended after open.js.
CAST.ali=CAST.ali||['Male_Child_01',1.0];
function daylight(){for(const o of[...S.children])if(o.type==='LineSegments'||o.isSprite||o.geometry?.parameters?.radius===.028||o.geometry?.parameters?.radius===.85)S.remove(o);
 const off=[];S.traverse(o=>{if(o.isPointLight||o.isHemisphereLight||o.isDirectionalLight)off.push(o);const m=o.material;if(m?.isMeshBasicMaterial&&m.color.r>.5&&m.color.b<.6)o.material=mat('#2a1c12');});for(const l of off)l.intensity=0;
 S.add(new THREE.HemisphereLight('#dcecff','#a88a68',1.9));const s=new THREE.DirectionalLight('#fff1d2',2.6);s.position.set(-4,7,5);s.castShadow=true;s.shadow.mapSize.set(2048,2048);Object.assign(s.shadow.camera,{left:-8,right:8,top:8,bottom:-8});s.shadow.bias=-.001;S.add(s);
 S.background=new THREE.Color('#4d8fe0');S.fog=new THREE.Fog('#9ab8d8',24,60);}
const smile={44:.7,45:.7,17:.2},worry={3:.7,4:.4,21:.3},joy={44:.9,45:.9,39:.25},stern={1:.4,2:.4,3:.3,7:.2};
function potli(x,y,z){const m=mat('#8a6a3c',{roughness:1});const b=add(new THREE.SphereGeometry(.17,16,12),m,x,y+.085,z);b.scale.set(1.25,.5,1.05);for(const k of[0,1]){const n=add(new THREE.CapsuleGeometry(.025,.11,4,8),mat('#6e1f24'),x,y+.17,z);n.rotation.set(Math.PI/2,0,k?0.9:-.9);n.rotation.order='YXZ';n.rotation.y=k?.8:-.8;}add(new THREE.SphereGeometry(.04,10,8),mat('#6e1f24'),x,y+.185,z);}
async function aangan(){yard();daylight();
 const abba=await person('abba');abba.put(1.98,-.72,-PI/2+.25);abba.sit(.47);abba.face(smile);potli(2.12,.47,-.35);
 const ami=await person('ami');ami.put(.75,-1.65,1.0);ami.face(worry);
 const ali=await person('ali');ali.put(1.14,-.5,1.9);ali.face(joy);
 const me=await person('mehar');me.put(.05,-2.5,.75);me.face(worry);
 const a=abba.wp('L_Forearm'),b=abba.wp('R_Forearm'),p=a.distanceTo(ali.wp('Head'))<b.distanceTo(ali.wp('Head'))?a:b;
 for(const[s,k]of[['L',.05],['R',-.05]])ali.hand(s,V(p.x-.04,p.y+k*.4,p.z+k),null);
 potli(2.12,.47,-1.25);return{abba,ami,ali,me};}
const look=(P,dist,up,side,fov,aim=0)=>{const h=P.wp('Head'),f=P.dir(0,0,1),s=P.dir(1,0,0),pos=h.clone().addScaledVector(f,dist).addScaledVector(s,side).add(V(0,up,0));return{pos:[pos.x,pos.y,pos.z],at:[h.x,h.y+aim,h.z],fov,exp:.95,bloom:.06};};
async function andar(){hut_room(false);S.add(new THREE.HemisphereLight('#fff0dc','#8a6a50',1.0));key(-1.6,1.9,1.2,'#fff1d2',3);
 charpai(.2,1.75,PI/2);const ami=await person('ami');ami.put(.2,1.92,0);ami.sit(.47);
 const kurta=mat('#e9e2d2',{roughness:.95});box(.42,.035,.3,kurta,.2,.66,2.3);box(.3,.03,.22,kurta,.2,.69,2.3);
 for(const[s,k]of[['L',1],['R',-1]])ami.hand(s,V(.2+k*.15,.73,2.28),V(k,-.6,-.4),V(-k*.2,-.1,1));
 const abba=await person('abba');abba.put(1.3,2.55,-1.9);return{ami,abba};}
Object.assign(R,{
 async p1(){await aangan();return{pos:[-1.5,1.75,2.3],at:[1.05,.75,-1.25],fov:46,exp:.95,bloom:.06};},
 async p2(){const{ali,abba}=await aangan();ali.turn('Head',V(1,0,0),-.35);const h=ali.wp('Head');return{pos:[h.x-.5,h.y+.35,h.z+1.5],at:[h.x+.35,h.y+.05,h.z-.1],fov:44,exp:.95,bloom:.06};},
 async p3(){const{ali,abba}=await aangan();ali.face({...joy,39:.4});for(const[s,k]of[['L',1],['R',-1]]){const h=ali.wp('Head');ali.hand(s,h.clone().add(ali.dir(k*.28,-.22,.22)),ali.dir(k,-.5,-.2),ali.dir(k*.4,.2,1));}abba.face({...smile,39:.2});abba.turn('Head',V(0,1,0),-.3);
  const h=ali.wp('Head');return{pos:[h.x-.35,h.y+.4,h.z+1.35],at:[h.x+.25,h.y+.05,h.z-.05],fov:46,exp:.95,bloom:.06};},
 async p4(){const{ami}=await aangan();ami.face({...worry,39:.25});ami.turn('Head',V(1,0,0),.12);return look(ami,1.0,.05,.3,30,-.04);},
 async p5(){await andar();return{pos:[-.9,1.55,3.9],at:[.6,.95,2.15],fov:44,exp:1.5,bloom:.15};},
 async p6(){const{ami}=await andar();ami.face({...worry,39:.25});ami.turn('Head',V(0,1,0),.15);const h=ami.wp('Head');return{pos:[h.x-.15,h.y+.12,h.z+1.35],at:[h.x,h.y-.22,h.z+.1],fov:36,exp:1.6,bloom:.15};},
 async p7(){const{abba,ami}=await andar();abba.face({...smile,39:.15});return{...look(abba,.95,0,-.3,30,-.03),exp:1.5};},
 async p8(){const{ami}=await andar();ami.hand('R',V(.04,1.0,2.22),V(-1,-.7,-.2),V(.3,.8,.35));fingers(ami,'R',[]);ami.face(stern);const h=ami.wp('Head');return{pos:[h.x+.12,h.y-.02,h.z+1.15],at:[h.x-.07,h.y-.17,h.z+.1],fov:34,exp:1.5,bloom:.15};},
});
