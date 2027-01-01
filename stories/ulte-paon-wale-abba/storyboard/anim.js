// Set 1 as video: every shot builds its scene once, then moves people, churail, rain and camera each frame.
// window.timeline(lines, dur) sets the times from the voices; window.draw(t) draws one frame.
import {film} from './shots.js';
import {mix} from './emotions.js';
const sm=(a,b,x)=>THREE.MathUtils.smoothstep(x,a,b),lerp=THREE.MathUtils.lerp;
let T={},DUR=1,TICK=[];
// ---------- remember a pose so that every frame starts from the same body
function snap(P){const b=Object.values(P.bones).map(k=>[k,k.quaternion.clone(),k.position.clone()]),h=P.holder.position.clone(),hr=P.holder.rotation.clone(),yaw=P.yaw;
 return ()=>{for(const[k,q,p]of b){k.quaternion.copy(q);k.position.copy(p);}P.holder.position.copy(h);P.holder.rotation.copy(hr);P.yaw=yaw;P.holder.updateMatrixWorld(true);};}
const blink=t=>{const k=(t+.7)%3.3;return k<.16?Math.sin(k/.16*PI):0;};
const face=(P,w,t,talk=0)=>{const m={...w};const b=blink(t);if(b){m[23]=Math.max(m[23]||0,b);m[24]=Math.max(m[24]||0,b);}if(talk){m[39]=Math.max(m[39]||0,talk*.5);}P.face(m);};
// mouth movement while a character's own line is playing
const say=(key,t)=>{const l=T[key];return l&&t>l.t0&&t<l.t1?Math.abs(Math.sin(t*13))*.5+Math.abs(Math.sin(t*7.3))*.35:0;};
// ---------- rain that really falls: each drop moves down, makes a ring where it lands, and starts again
function realRain(n,x0,x1,z0,z1,splash=true){for(const o of[...S.children])if(o.type==='LineSegments')S.remove(o);
 const drops=[...Array(n)].map(()=>({x:lerp(x0,x1,rnd()),z:lerp(z0,z1,rnd()),o:rnd()*4.2,v:6.5+rnd()*2.5,l:.14+rnd()*.16}));
 const g=new THREE.BufferGeometry(),a=new Float32Array(n*6);g.setAttribute('position',new THREE.BufferAttribute(a,3));
 const lines=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#a9c4e6',transparent:true,opacity:.34}));lines.frustumCulled=false;S.add(lines);
 const ring=new THREE.InstancedMesh(new THREE.RingGeometry(.7,1,14).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:'#8fb0d8',transparent:true,opacity:.28,depthWrite:false}),splash?n:0);ring.frustumCulled=false;S.add(ring);
 const o=new THREE.Object3D();
 TICK.push(t=>{drops.forEach((d,i)=>{const fall=(t*d.v+d.o*d.v)%4.4,y=4.2-fall,wind=.12;a.set([d.x+wind*y*.12,Math.max(0,y),d.z,d.x+wind*(y+d.l)*.12,Math.max(0,y+d.l),d.z],i*6);
   if(splash){const age=y<0?-y/.2:1;o.position.set(d.x,.02,d.z);o.scale.setScalar(y<0?.012+age*.06:0);o.updateMatrix();ring.setMatrixAt(i,o.matrix);}});
  g.attributes.position.needsUpdate=true;ring.instanceMatrix.needsUpdate=true;});}
// ---------- trees: trunk, branches and hundreds of leaves
const LEAF=new THREE.PlaneGeometry(.17,.09);
function tree(x,z,s=1,col='#1d3a24'){const bark=mat('#2a1d12',{roughness:1});cyl(.1*s,.19*s,2.6*s,bark,x,1.3*s,z);const tips=[];
 for(let i=0;i<9;i++){const a=i*2.4+rnd(),t=.45+rnd()*.7,d=V(Math.sin(a)*Math.sin(t),Math.cos(t),Math.cos(a)*Math.sin(t)),l=(.9+rnd()*.8)*s,from=V(x,(1.9+rnd()*.8)*s,z);
  const b=cyl(.02*s,.06*s,l,bark,0,0,0);b.quaternion.setFromUnitVectors(Y,d);b.position.copy(from).addScaledVector(d,l/2);tips.push(from.addScaledVector(d,l));}
 tips.push(V(x,3.6*s,z));const per=170,m=new THREE.InstancedMesh(LEAF,mat(col,{side:THREE.DoubleSide,roughness:.8}),tips.length*per),o=new THREE.Object3D();let n=0;
 for(const p of tips)for(let i=0;i<per;i++){const a=rnd()*PI*2,b=Math.acos(2*rnd()-1),q=Math.cbrt(rnd())*.75*s;o.position.set(p.x-x+Math.sin(b)*Math.cos(a)*q,p.y-2.6*s+Math.cos(b)*q*.65,p.z-z+Math.sin(b)*Math.sin(a)*q);o.rotation.set(rnd()*6,rnd()*6,rnd()*6);o.scale.setScalar(s*(.8+rnd()*.6));o.updateMatrix();m.setMatrixAt(n++,o.matrix);}
 m.castShadow=true;m.position.set(x,2.6*s,z);S.add(m);const ph=rnd()*7;TICK.push(t=>{m.rotation.z=Math.sin(t*1.3+ph)*.035;m.rotation.x=Math.sin(t*.9+ph)*.02;});}
// trees beside the houses, and a thick line of them far away
function grove(){for(const[x,z,s]of[[-4.5,-.5,1.15],[4.6,-2.2,1.3],[-4.7,-4.8,1.35],[4.4,-7,1.1],[-4.4,-8.6,1.05],[4.7,-10.4,1.3],[-3.3,-12.6,1.2],[3.4,-13,1.35]])tree(x,z,s);
 for(let i=0;i<26;i++)tree(-19+i*1.5+rnd(),-17-rnd()*8,.9+rnd()*.8,i%2?'#16301f':'#20402a');}
// ---------- two grooves in the mud, with claw scratches: she has no feet, she drags herself and her victim
function drag(x,z0,z1){const mud=(c,o)=>{const m=mat(c,{roughness:1,metalness:0,side:THREE.DoubleSide});if(o){m.transparent=true;m.opacity=o;m.depthWrite=false;}return m;},deep=mud('#1a100a'),smear=mud('#2c1c10',.75),clod=mud('#5a4030');
 const ribbon=(off,ph,w,y,m)=>{const p=[],ix=[],N=90;for(let i=0;i<=N;i++){const u=i/N,cx=x+off+Math.sin(u*9+ph)*.07,z=lerp(z0,z1,u),h=w*(.65+rnd()*.7)/2;p.push(cx-h,y,z,cx+h,y,z+(rnd()-.5)*.05);if(i<N){const k=i*2;ix.push(k,k+2,k+1,k+1,k+2,k+3);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();add(g,m).castShadow=false;};
 for(const[off,ph,w]of[[-.19,0,.15],[.17,2,.11]]){ribbon(off,ph,w*1.7,.014,smear);ribbon(off,ph,w*.7,.017,deep);
  for(let i=0;i<150;i++){const u=rnd(),k=add(new THREE.DodecahedronGeometry(.008+rnd()*.02),clod,x+off+Math.sin(u*9+ph)*.07+(rnd()<.5?-1:1)*(w*.7+rnd()*.03),.012,lerp(z0,z1,u));k.scale.y=.6;k.rotation.set(rnd()*3,rnd()*3,0);}}
 for(let i=0;i<18;i++){const u=rnd(),s=i%2?1:-1;for(let f=0;f<4;f++){const k=box(.01,.003,.1+rnd()*.07,deep,x+s*(.38+rnd()*.06)+f*.03*s,.016,lerp(z0,z1,u));k.rotation.y=s*.3+(rnd()-.5)*.15;k.castShadow=false;}}}
// ---------- Mehar's room, with more things in it (all against the walls, away from where she sits)
function things(){const w=wood(),brass=mat('#b3803a',{metalness:.7,roughness:.35}),clay=mat('#8c4a2a');
 // shelf with steel glasses and pots on the left wall
 box(.24,.05,1.3,w,-2.48,1.5,1.5);for(let i=0;i<6;i++)cyl(.055,.045,.13,i%2?brass:mat('#9aa0a6',{metalness:.8,roughness:.3}),-2.48,1.59,.98+i*.21);
 box(.24,.05,1.0,w,-2.48,1.95,1.6);for(let i=0;i<4;i++)add(new THREE.SphereGeometry(.1,16,12),i%2?brass:clay,-2.48,2.07,1.23+i*.25);
 // clothes on pegs, a woven basket, a lantern, a broom, sacks, a picture frame, a toy horse
 box(.04,.04,.9,w,2.43,1.75,3.0);for(const[z,c]of[[2.75,'#2f5560'],[3.2,'#c99a3c']]){const g=new THREE.PlaneGeometry(.34,.8,14,8),q=g.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),top=sm(.15,.4,y);q.setX(i,x*(1-.8*top));q.setZ(i,Math.sin(x*45)*.025*(1-top));}g.computeVertexNormals();const k=add(g,mat(c,{side:THREE.DoubleSide}),2.4,1.36,z);k.rotation.y=-PI/2;}
 add(new THREE.CylinderGeometry(.24,.18,.2,18,1,true),mat('#a9854a',{side:THREE.DoubleSide}),-2.25,.1,2.0);for(let i=0;i<3;i++)add(new THREE.TorusGeometry(.2+i*.02,.012,6,24),mat('#7a5c30'),-2.25,.05+i*.07,2.0).rotation.x=PI/2;
 broom(-2.5,4.1,PI/2);sacks(1.85,.35);
 const fr=(x,y)=>{box(.46,.36,.035,w,x,y,.02);box(.37,.27,.012,mat('#c9b184'),x,y,.043);box(.16,.1,.006,mat('#4d6b52'),x,y-.04,.052);};fr(-.35,1.55);fr(-1.05,2.35);
 horse(S,-2.2,.62,.55,.5,.9);cakes(-1.3,2.5,.0,0,4,1);}
// ---------- barefoot walk: feet stay planted and take turns
function walk(a,restore,from,to,u,yaw){restore();const p=from.clone().lerp(to,u),len=from.distanceTo(to),steps=Math.max(2,Math.round(len/.34)),s=u*steps,dir=to.clone().sub(from).normalize(),side=V(dir.z,0,-dir.x);
 a.put(p.x,p.z,yaw);const bob=Math.abs(Math.sin(s*PI))*.015;a.holder.position.y=-.035+bob;a.holder.updateMatrixWorld(true);
 for(const[leg,k,ph]of[['L',1,0],['R',-1,1]]){const c=(s+ph)/2,n=Math.floor(c),f=c-n,move=sm(.5,1,f),at=Math.min(1,Math.max(0,((n*2-ph+.5)+move*2)/steps)),t=from.clone().lerp(to,at).addScaledVector(side,k*.09);
  t.y=.085+(u>0&&u<1?Math.sin(move*PI)*.07:0);a.ik(leg+'_Thigh',leg+'_Calf',leg+'_Foot',t,dir);a.aim(leg+'_Foot',leg+'_Toe0',dir.clone().add(V(0,-.45,0)));
  a.turn(leg+'_UpperArm',side,Math.sin(s*PI+ph*PI)*.16);}}
// ---------- morning light on the lane
function morning(){lane();for(const o of[...S.children])if(o.type==='LineSegments'||o.geometry?.parameters?.radius===.028||o.geometry?.parameters?.radius===.85)S.remove(o);
 S.add(new THREE.HemisphereLight('#b9c4c0','#54463c',1.35));const s=new THREE.DirectionalLight('#c8c2b0',1.3);s.position.set(6,3,4);S.add(s);S.background=new THREE.Color('#59605e');S.fog=new THREE.Fog('#59605e',6,24);grove();deadTree(-3.2,-10.2,1.1);deadTree(2.9,-9.6,.9);}
// ---------- things that keep the background alive and uneasy
function crows(n,cx,cy,cz,rad){const m=new THREE.MeshBasicMaterial({color:'#07070a',side:THREE.DoubleSide});for(let i=0;i<n;i++){const g=new THREE.Group(),w=[];const body=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),m);body.scale.set(.6,.6,1.6);g.add(body);
 for(const k of[-1,1]){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute([0,0,.08,0,0,-.08,k*.32,0,-.03],3));const wing=new THREE.Mesh(geo,m);g.add(wing);w.push([wing,k]);}
 S.add(g);const a0=rnd()*7,sp=.5+rnd()*.5,r0=rad*(.5+rnd()*.6),h=cy+rnd()*.8;TICK.push(t=>{const a=a0+t*sp;g.position.set(cx+Math.cos(a)*r0,h+Math.sin(t*1.7+a0)*.15,cz+Math.sin(a)*r0*.6);g.rotation.y=-a;for(const[wing,k]of w)wing.rotation.z=k*Math.sin(t*11+a0)*.7;});}}
// something that watches: a black shape with hair and two red eyes
function watcher(x,y,z,from=0,to=1e9){const g=new THREE.Group();g.position.set(x,y,z);const dark=new THREE.MeshBasicMaterial({color:'#050406',fog:false});const b=new THREE.Mesh(new THREE.CapsuleGeometry(.17,.75,6,12),dark);b.position.y=-.65;g.add(b);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.14,16,12),dark);g.add(head);for(let i=0;i<70;i++){const a=rnd()*7,h=new THREE.Mesh(new THREE.CylinderGeometry(.004,.002,.5+rnd()*.4,4),dark);h.position.set(Math.cos(a)*.14,-.24,Math.sin(a)*.08);h.rotation.z=(rnd()-.5)*.3;g.add(h);}
 for(const k of[-.05,.05]){const e=new THREE.Mesh(new THREE.SphereGeometry(.017,8,8),new THREE.MeshBasicMaterial({color:'#ff2212',fog:false}));e.position.set(k,.02,.14);g.add(e);}
 S.add(g);TICK.push((t,lt)=>{g.visible=lt>from&&lt<to;g.rotation.z=Math.sin(t*.8)*.1;g.position.x=x+Math.sin(t*.5)*.05;});}
function lightning(times,x=2,z=2){const l=new THREE.DirectionalLight('#cfe0ff',0);l.position.set(x,5,z);S.add(l);TICK.push((t,lt)=>{l.intensity=times.reduce((a,k)=>a+(lt>k&&lt<k+.28?(Math.sin((lt-k)*45)>0?2.6:.4):0),0);});}
// a shadow walks past the window, then eyes look in
function windowHaunt(at=.6){const dark=new THREE.MeshBasicMaterial({color:'#04040a'}),sh=new THREE.Mesh(new THREE.CircleGeometry(.2,20),dark);sh.scale.y=1.5;S.add(sh);const eyes=[-.07,.07].map(k=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.018,8,8),new THREE.MeshBasicMaterial({color:'#ff2a14'}));e.position.set(-1.95+k,1.7,.045);S.add(e);return e;});
 TICK.push((t,lt)=>{const u=(lt-at)/1.1;sh.visible=u>0&&u<1;sh.position.set(-2.2+.5*u,1.55,.035);for(const e of eyes)e.visible=lt>at+1.5&&Math.sin(lt*2.1)>-.8;});}
function haunt(id){
 if(['village','crawl','wait'].includes(id)){crows(7,0,3.6,-9,4);lightning([.5,3.4],-3,-2);if(id!=='wait')watcher(-1.5,2.95,-11.05);else watcher(1.25,1.5,-10.82,1.2);}
 if(['call1','door2','two','third','ours','knock'].includes(id)){windowHaunt(id==='third'?1.5:.25);lightning([id==='third'?3.2:.15],-4,3);}
 if(['bangles','marks','yaallah'].includes(id)){crows(11,-.5,3.3,-10,3.5);watcher(-3.55,1.75,-12.1);mist(-3,2,-12,-7,12);const red=mat('#2a0d08');for(let i=0;i<5;i++){const k=box(.012,.55+rnd()*.25,.006,red,.05+i*.07,1.45,-10.88);k.rotation.z=.45;}}}
// ---------- the morning crowd: nobody stands like a doll
async function crowd(){morning();bangles(-.756,.098,-10.78);drag(-.75,-10.62,-4.2);groundLife(-2.45,1.3,-10.6,-4,60);
 const add1=async(w,col,x,z,yaw)=>{const p=await person(w);if(w==='c2')bare(p);if(col)recolour(p,col);p.put(x,z,yaw);return[p,snap(p)];};
 const ami=await add1('ami',null,-1.75,-8.9,.9),n1=await add1('c2','#5a3220',.35,-10.0,-.8),n2=await add1('c3','#1c1a22',1.2,-8.6,-1.5),far=await add1('c2','#20303a',-2.2,-6,0);
 return{ami,step:(t,u,lt,hush=0)=>{for(const[i,[p,back]]of[ami,n1,n2].entries()){back();const look=Math.sin(t*.8+i*2.1),sob=i===1?Math.sin(t*10)*.02:0;p.turn('Spine',V(1,0,0),.05*Math.sin(t*.7+i)+(i===2?.22:0));p.turn('Spine2',V(1,0,0),.018*Math.sin(t*2.4+i)+sob);
     p.turn('Head',V(0,1,0),(.55*look)*(i?1:1-hush));p.turn('Head',V(1,0,0),(.22+.18*Math.sin(t*.55+i*3))*(i?1:1-hush));
     const h=p.wp('Head');if(i===1){for(const[s,k]of[['L',1],['R',-1]])p.hand(s,h.clone().add(p.dir(k*.05,-.33+Math.sin(t*6+k)*.008,.2)),p.dir(k,-1,-.3),p.dir(-k*.4,.6,.4));}
     if(i===2)p.hand('R',h.clone().add(p.dir(-.05,-.38,.17)),p.dir(-1,-1,-.3),p.dir(.4,.5,.4));
     face(p,mix(i===1?{cry:.8}:{fear:.75},0),t+i*1.7,i?Math.max(0,Math.sin(t*3+i*2))*.25:0);}
   const q=Math.min(.98,((t*.11)%1));walk(far[0],far[1],V(-2.2,0,-5.6),V(-1.6,0,-9.9),q,Math.atan2(.6,-4.3));}};}
const nightLane=(amb=.35)=>{lane();S.add(new THREE.HemisphereLight('#8fa6e8','#4a3a30',amb));grove();};
const V3=(a)=>V(...a),cam=(pos,at,fov,roll=0,hand=1,shake=0)=>({pos:V3(pos),at:V3(at),fov,roll,hand,shake});
const who=(P,yawOff=0)=>{const p=P.wp('Head').add(V(0,.03,0)),f=P.dir(0,0,1).applyAxisAngle(Y,yawOff),s=V().crossVectors(Y,f);return {p,f,s};};
const rel=(w,d,x,y)=>w.p.clone().addScaledVector(w.f,d).addScaledVector(w.s,x).add(V(0,y,0));
// =================================================================== the shots
const SH={
 // 1. the village in the rain
 async village(){nightLane(.4);realRain(900,-5,5,-11,4);mist(-2,2,-9,-2,8);
  return{exp:2.0,bloom:.35,cam:(t,u)=>cam([lerp(.9,.1,u),lerp(3.5,1.6,sm(0,1,u)),lerp(6,2.6,u)],[0,lerp(1.6,1.1,u),-6],lerp(52,44,u),lerp(.04,0,u),.4)};},
 // 2. Mehar's prayer: the camera circles her and comes closer
 async dua(){mehar_room();things();const me=await meharOnCot(0),back=snap(me),h=me.wp('Head'),c=me.wp('Spine2');key(h.x+.7,h.y+.1,h.z+.8,'#ffc890',1.4);key(h.x-.9,h.y+.35,h.z+.2,'#7fa8ff',.7);
  return{exp:2.1,bloom:.3,face:1,cam:(t,u,d)=>{const e=sm(0,1,u),a=lerp(-.85,.55,e),r=lerp(1.95,.85,e);return cam([h.x+Math.sin(a)*r,h.y+lerp(.35,.02,e),h.z+Math.cos(a)*r],[h.x,h.y-lerp(.28,.04,e),h.z],lerp(44,34,e),lerp(-.04,.05,e),.5);},
   step:(t,u)=>{back();const sad=sm(.05,.3,u),look=sm(.62,.75,u),sob=Math.sin(t*9)*.006*sm(.5,.8,u);me.turn('Spine2',V(1,0,0),Math.sin(t*2.6)*.012);me.turn('Head',V(1,0,0),.22-.16*look+sob);me.turn('Head',V(0,0,1),.07*Math.sin(t*.7));
    for(const[s,k]of[['L',1],['R',-1]]){me.hand(s,V(c.x+k*.075,c.y-.05+sob+Math.sin(t*8+k)*.002,c.z+.27),V(k,-1,0),V(-k*.05,.5,1));palmTo(me,s,V(0,1,-.6));}
    const closed=1-look;face(me,{23:closed,24:closed,3:.8*sad,4:.5*sad,21:.5*look},t);}};},
 // 3. the first call: her head turns to the door
 async call1(){mehar_room();things();const me=await meharOnCot(0),back=snap(me),h=me.wp('Head');key(h.x+.5,h.y,h.z+.7,'#9ab8ff',1.1);
  return{exp:2.1,bloom:.3,cam:(t,u)=>cam([h.x-.35-u*.1,h.y+.05,h.z+1.35-u*.3],[h.x,h.y-.08,h.z],34,-.05,1.4),
   step:(t,u,lt)=>{back();const q=sm(.25,.55,lt);me.turn('Spine1',V(0,1,0),.35*sm(.45,1.1,lt));me.turn('Head',V(0,1,0),.9*q);face(me,mix({fear:.25+.6*q},0),t);}};},
 // 4. "one": very close
 async one(){mehar_room();things();const me=await meharOnCot(0),back=snap(me),h=me.wp('Head');key(h.x+.5,h.y-.1,h.z+.6,'#ffb070',.9);key(h.x-.6,h.y+.3,h.z+.5,'#7fa8ff',1.0);
  return{exp:2.1,bloom:.25,cam:(t,u)=>cam([h.x-.05,h.y+.0,h.z+lerp(.72,.55,u)],[h.x,h.y-.02,h.z],27,.06,1.8),
   step:(t,u)=>{back();me.turn('Head',V(0,1,0),.15*Math.sin(t*1.3));face(me,mix({fear:.85},0),t,say('one',t));}};},
 // 5. the second call: what she sees, the door
 async door2(){mehar_room();things();key(1.1,1.4,.9,'#7fa8ff',1.2);
  return{exp:2.0,bloom:.3,cam:(t,u)=>cam([lerp(.75,.95,u),1.15,lerp(2.9,1.4,u)],[1.15,lerp(1.1,1.15,u),0],lerp(46,36,u),lerp(0,.1,u),2.5,u*.15)};},
 // 6. counting "two" on her fingers
 async two(){mehar_room();things();const me=await meharOnCot(0),back=snap(me),h=me.wp('Head');key(h.x+.5,h.y-.1,h.z+.6,'#ffb070',1.0);key(h.x-.6,h.y+.3,h.z+.5,'#7fa8ff',1.0);
  return{exp:2.1,bloom:.25,cam:(t,u)=>cam([h.x-.06,h.y-.02,h.z+lerp(1.05,.88,u)],[h.x-.05,h.y-.07,h.z],32,.06,1.6),
   step:(t,u,lt)=>{back();const up=sm(0,.45,lt),tr=Math.sin(t*31)*.004;me.hand('R',V(h.x-.2+tr,lerp(h.y-.45,h.y-.17,up),h.z+.24),V(-1,-1,0),V(0,1,.1));palmTo(me,'R',V(0,0,1));fingers(me,'R',[1,2]);face(me,mix({fear:1},0),t,say('two',t));}};},
 // 7. waiting for a third call that must come
 async third(){mehar_room();things();const me=await meharOnCot(0),back=snap(me),h=me.wp('Head');key(h.x+.6,h.y-.25,h.z+.5,'#ff9a50',1.0);key(h.x-.6,h.y+.3,h.z+.4,'#7fa8ff',1.2);
  return{exp:2.0,bloom:.25,cam:(t,u,d)=>u<.55?cam([h.x+lerp(.7,.35,u/.55),h.y+.12,h.z+lerp(1.1,.85,u/.55)],[h.x,h.y-.1,h.z],33,-.07,1.5):cam([h.x+.04,h.y+.01,h.z+lerp(.7,.42,(u-.55)/.45)],[h.x,h.y,h.z],26,.09,2.2),
   step:(t,u)=>{back();const br=Math.sin(t*7)*.018;me.turn('Spine2',V(1,0,0),br);me.turn('Head',V(0,1,0),.75-.75*sm(.75,.9,u));me.turn('Head',V(1,0,0),-.04);face(me,mix({fear:1,panic:sm(.5,.9,u)*.5},0),t);}};},
 // 8. she does not break doors: the churail drags herself up the lane
 async crawl(){nightLane(.3);realRain(700,-5,5,-11,1);const n=await snake(.15,-8.6,0,{rear:.5,reach:.2,talk:.2}),x0=n.group.position.x,z0=n.group.position.z,y=n.group.position.y;const glow=new THREE.PointLight('#7dffb0',1.4,4,1.5);S.add(glow);
  return{exp:2.1,bloom:.3,cam:(t,u)=>cam([lerp(-1.7,-.9,u),lerp(1.9,.75,u),lerp(-4.2,-4.9,u)],[.1,.65,-8+u*1.2],42,lerp(.08,-.05,u),1.2),
   step:(t,u)=>{const k=u*2.4+Math.sin(u*2.4*6)*.07;n.group.position.set(x0,y,z0+k);n.pose(t,.5+.08*Math.sin(t*3),.25,Math.sin(t*1.2)*.3,.2,0,0);glow.position.set(x0+.3,1,z0+k+.7);}};},
 // 9. she makes you open it: waiting at a closed door
 async wait(){nightLane(.3);realRain(700,-5,5,-14,-5);const n=await snake(-.25,-9.9,PI+.55,{rear:1,reach:.35,talk:.3});key(-.9,1.5,-10.3,'#ffb070',2);key(.7,1.3,-9.4,'#7dffb0',2.0);
  return{exp:2.0,bloom:.3,cam:(t,u)=>cam([lerp(-2.0,-1.45,u),lerp(1.25,.8,u),lerp(-9.0,-9.5,u)],[-.3,.95,-10.55],lerp(54,44,u),-.1,1.2),
   step:(t,u,lt)=>{n.pose(t,1,.2+.35*sm(.3,.8,u),.25*Math.sin(t*.9),.15+say('v3',t)*.5+say('rc',t)*.5,0,0);}};},
 // 10. Rabia asleep: the camera moves round her bed
 async sleep(){hut_room(false);palang();const a=await rabia();lie(a);razai({body:a,caps:capsules(a,1.2),z0:BED.z-.62,l:1.8});chappals(BED.x+BED.w/2+.32,2.6,0);realRain(160,-2.4,-1.5,-.5,-.3,false);const back=snap(a),h=a.wp('Head');key(h.x+.4,h.y+.6,h.z+.5,'#9ab8ff',.5);
  return{exp:2.5,bloom:.3,cam:(t,u)=>{const e=sm(0,1,u),an=lerp(.25,1.15,e),r=lerp(3.1,1.35,e);return cam([h.x+Math.sin(an)*r,lerp(2.0,1.35,e),h.z+Math.cos(an)*r],[lerp(-.4,h.x,e),lerp(.75,h.y,e),lerp(2.0,h.z+.1,e)],lerp(46,36,e),.04*Math.sin(t*.4),.5);},
   step:(t)=>{back();a.turn('Head',V(0,0,1),Math.sin(t*1.4)*.02);a.face({23:1,24:1,58:.12,59:.12});}};},
 // 11. her eyes open
 async wake(){hut_room(false);palang();const a=await rabia();lie(a);razai({body:a,caps:capsules(a,1.2),z0:BED.z-.62,l:1.8});const back=snap(a),h=a.wp('Head');key(h.x+.5,h.y+.5,h.z+.3,'#9ab8ff',.6);
  return{exp:2.5,bloom:.25,cam:(t,u)=>cam([h.x+.12,h.y+lerp(.82,.6,u),h.z+.42],[h.x,h.y,h.z-.04],30,lerp(.02,-.1,u),1.2),
   step:(t,u,lt)=>{back();const o=sm(.5,.75,lt),hope=sm(1.5,2.4,lt);a.turn('Head',V(0,0,1),.22*sm(1,1.7,lt));face(a,{23:1-o,24:1-o,3:.4*o,21:.6*o*(1-hope),44:.5*hope,45:.5*hope},t,say('ans',t));}};},
 // 12. she gets up, barefoot, and walks to the door
 async walk(){hut_room(false);palang();const a=await rabia();a.put(BED.x+BED.w/2+.02,2.05,PI/2);const back=snap(a);razai({x:BED.x-.22,w:.95,l:1.25,nx:44,nz:52,z0:BED.z-.15,y:.95});chappals(BED.x+BED.w/2+.32,2.6,0);
  const P0=V(.55,0,1.85),P1=V(1.14,0,.72),yaw=Math.atan2(P1.x-P0.x,P1.z-P0.z);
  return{exp:2.4,bloom:.3,cam:(t,u)=>u<.34?cam([2.3,1.05,2.75],[.1,.7,2.0],42,.02,.8):u<.68?cam([lerp(2.2,2.35,u),1.0,lerp(2.3,1.7,u)],[.8,.85,lerp(1.7,1.1,u)],42,-.06,1.4):cam([-.2,1.35,lerp(2.6,2.0,u)],[1.15,1.05,.5],40,.05,1.2),
   step:(t,u)=>{if(u<.3){back();const s=sm(.08,.3,u);a.holder.position.y=lerp(BED.top+.11-(a.wp('Pelvis').y-a.holder.position.y),-.03,s*s);a.holder.updateMatrixWorld(true);a.holder.position.x+=.12*s;a.holder.updateMatrixWorld(true);
       for(const[leg,k]of[['L',-1],['R',1]]){a.ik(leg+'_Thigh',leg+'_Calf',leg+'_Foot',V(BED.x+BED.w/2+.36,.085,2.05+k*.11),V(1,1,0));a.aim(leg+'_Foot',leg+'_Toe0',V(1,-.45,k*.05));}
       a.turn('Head',V(0,1,0),.6*sm(0,.2,u));face(a,{21:.4,44:.3,45:.3},t);}
     else{walk(a,back,P0,P1,sm(.3,1,u)*.999,yaw);face(a,{44:.45,45:.45,21:.2},t);}}};},
 // 13. her hand on the latch
 async latch(){hut_room(false);palang();const a=await rabia();a.put(1.14,.62,PI);const back=snap(a);chappals(BED.x+BED.w/2+.32,2.6,0);key(1.45,1.5,.3,'#8fb0ff',1.6);
  return{exp:2.0,bloom:.3,cam:(t,u)=>u<.55?cam([2.34,1.3,.42],[1.05,lerp(1.05,.95,u),.55],lerp(62,54,u),-.03,1):cam([1.75,1.25,.75],[1.36,1.13,.08],lerp(44,30,(u-.55)/.45),.09,2,.08),
   step:(t,u)=>{back();a.ik('R_Thigh','R_Calf','R_Foot',V(1.24,.085,.5),V(0,0,-1));a.ik('L_Thigh','L_Calf','L_Foot',V(1.03,.11,.82),V(0,0,-1));for(const s of['L','R'])a.aim(s+'_Foot',s+'_Toe0',V(0,-.45,-1));
     const r=sm(0,.45,u),slide=sm(.55,.8,u);a.hand('R',V(lerp(1.5,1.4,r)-.08*slide,lerp(.8,1.15,r),lerp(.45,.1,r)),V(1,-.8,.2),V(.15,.25,-1));a.turn('Head',V(0,1,0),-.55*(1-slide));face(a,{44:.55,45:.55,17:.3},t);}};},
 // 14. the door opens
 async attack(){hut_room(true);palang();const a=await rabia();a.put(1.12,.6,PI);const back=snap(a);realRain(260,-.4,2.6,-3,-.4);
  const n=await snake(1.1,-.5,0,{rear:1,reach:1,talk:1}),grip=grab(n,V(1.22,1.05,.14),0),z=n.group.position.z;key(1.9,1.5,.9,'#ffb070',1.4);
  return{exp:2.0,bloom:.35,cam:(t,u,d)=>{const lt=u*d;return lt<.9?cam([2.34,1.42,.9],[1.0,1.15,lerp(.3,0,lt/.9)],lerp(66,56,lt/.9),.1,2,.5*(1-lt/.9)):cam([2.3,1.4,lerp(.75,.62,u)],[.95,1.2,.25],52,lerp(.14,-.14,u),4,.55);},
   step:(t,u,lt)=>{back();const j=sm(0,.35,lt),pull=sm(1.1,2.3,lt),dz=-pull*.35;a.holder.position.z=.6+.18*j*(1-pull)+dz;a.holder.updateMatrixWorld(true);a.turn('Spine',V(1,0,0),-.15*j+.45*pull);
     a.ik('R_Thigh','R_Calf','R_Foot',V(1.24,.085,.72+dz),V(0,0,-1));a.ik('L_Thigh','L_Calf','L_Foot',V(.98,.085,.42+dz),V(0,0,-1));for(const s of['L','R'])a.aim(s+'_Foot',s+'_Toe0',V(0,-.45,-1));
     n.group.position.z=z+lerp(-1.1,0,j)+dz;n.pose(t,1,1,.15*Math.sin(t*9),.6+.4*Math.sin(t*11),0,0);
     a.hand('R',grip.clone().add(V(0,0,dz)),V(1,-.5,.3),V(0,0,-1));a.hand('L',V(.8+Math.sin(t*14)*.06,1.38,.42+dz+Math.cos(t*11)*.05),V(-1,-.5,.3),V(.1,1,-.2));a.turn('Head',V(1,0,0),.18);a.turn('Head',V(0,1,0),Math.sin(t*10)*.18*pull);
     a.face({...fear,39:.95,58:.6,59:.6});}};},
 // 15. far away, seen from her room: she is dragged into the night
 async dragged(){hut_room(true);for(const o of[...S.children])if(o.geometry?.parameters?.width===4&&o.geometry?.parameters?.height===3)S.remove(o);
  palang();razai({z0:BED.z-.2,l:1.5,y:.95,pins:[[66,20,V(.3,.35,2.2)]]});chappals(BED.x+BED.w/2+.32,2.6,0);
  const sky=add(new THREE.PlaneGeometry(40,14),new THREE.MeshBasicMaterial({color:'#24386a'}),1,5,-13);sky.castShadow=sky.receiveShadow=false;
  add(new THREE.SphereGeometry(.4,24,16),new THREE.MeshBasicMaterial({color:'#eef2ff'}),2.7,3.0,-12.8);for(const[x,z,s]of[[-2,-6.5,1.1],[3.6,-7,1.2],[-.6,-9.5,1],[1.8,-10.5,1.1],[-3.5,-10,1.2],[4.5,-10,1]])tree(x,z,s);
  crops(-3,0,-8,-4.5,250);crops(2.4,5,-8,-4.5,250);mist(-.5,3,-6,-3,10);groundLife(-.5,2.8,-7,-.6,60);
  const a=await rabia();a.put(0,0,0);a.holder.rotation.x=-PI/2;a.holder.position.set(1.0,.14,-1.0);a.holder.updateMatrixWorld(true);const back=snap(a),az=-1.0;
  const n=await snake(1.2,-3.2,0,{rear:.15,reach:1,talk:.6,dark:true});grab(n,V(1.02,0,-2.47),0);const nz=n.group.position.z;
  const moon=new THREE.DirectionalLight('#9ab8ff',1.6);moon.position.set(1,3,-7);S.add(moon);key(1.9,1.4,-2.4,'#8fb0ff',2.0);realRain(700,-2,4,-9,-.4);
  const trail=[];for(let i=0;i<60;i++){const k=box(.07,.006,.14,mat('#150d08',{roughness:.2}),1.0+Math.sin(i*.7)*.04+(i%2?.1:-.1),.012,-.45-i*.085);k.castShadow=false;trail.push(k);}
  return{exp:1.6,bloom:.15,cam:(t,u)=>cam([lerp(1.3,1.15,u),lerp(1.6,1.75,u),lerp(2.2,3.4,u)],[.95,.7,-2],lerp(42,36,u),.02*Math.sin(t),1),
   step:(t,u)=>{back();const d=sm(0,1,u)*3.4,jerk=Math.sin(u*40)*.05*(1-u),z=az-d-jerk;a.holder.position.z=z;a.holder.position.x=1.0+Math.sin(t*5)*.03;a.holder.updateMatrixWorld(true);
     for(const[s,k]of[['L',1],['R',-1]])a.aim(s+'_UpperArm',s+'_Forearm',V(k*(.35+.2*Math.sin(t*8+k)),.5+.3*Math.sin(t*9+k*2),.8));a.turn('Head',V(1,0,0),.5);a.face({...fear,39:.8});
     n.group.position.z=nz-d-jerk;n.pose(t,.15,1,0,.5,0,0);trail.forEach((k,i)=>k.visible=-.45-i*.085>z);}};},
 // 16. morning: the bangles
 async bangles(){morning();bangles(-.756,.098,-10.78);drag(-.75,-10.62,-6);
  return{exp:1.25,bloom:.12,cam:(t,u)=>{const e=sm(0,1,u),a=lerp(-.5,.45,e),r=lerp(1.25,.55,e);return cam([-.756+Math.sin(a)*r,lerp(.75,.3,e),-10.78+Math.cos(a)*r],[-.756,.15,-10.78],34,lerp(-.06,.05,e),.5);}};},
 // 17. the camera follows the drag marks to the frightened villagers
 async marks(){const c=await crowd();return{exp:1.15,bloom:.12,cam:(t,u)=>{const e=sm(0,1,u);return u<.55?cam([-.3,lerp(.75,1.15,u),lerp(-3.4,-7.3,u/.55)],[-.75,.05,lerp(-5.3,-10,u/.55)],40,lerp(.07,-.05,u),1.4):cam([lerp(-.1,-.8,u),1.45,lerp(-5.8,-6.6,u)],[-.55,.95,-9.8],46,.03,1.2);},step:c.step};},
 // Ami: "Ya Allah"
 async yaallah(){const c=await crowd(),am=c.ami[0];c.step(0,0,0,1);const h=am.wp('Head'),f=am.dir(0,0,1),side=am.dir(1,0,0);key(h.x+f.x*.7,h.y+.1,h.z+f.z*.7,'#ffd2b0',.9);
  return{exp:1.2,bloom:.15,cam:(t,u,d)=>{const e=sm(0,.6,u),from=V(-.2,1.6,-6.4),to=h.clone().addScaledVector(f,lerp(.85,.55,sm(.6,1,u))).addScaledVector(side,.18).add(V(0,.01,0));
     return{pos:from.lerp(to,e),at:V(-.55,1,-9.8).lerp(h.clone().add(V(0,0,0)),e),fov:lerp(44,30,e),roll:lerp(0,.09,u),hand:1.8,shake:0};},
   step:(t,u,lt)=>{c.step(t,u,lt,1);const up=sm(.35,1,lt),hp=am.wp('Head'),tr=Math.sin(t*33)*.003;am.turn('Spine2',V(1,0,0),-.07*up);
     const rest=am.wp('R_Hand'),mouth=hp.clone().add(am.dir(-.035+tr,-.075,.135));am.hand('R',rest.lerp(mouth,up),am.dir(-.7,-1,0),am.dir(.85,.5,-.05));
     face(am,{...mix({fear:1,panic:.7},0),21:1,3:1},t,say('ya',t)*.4);}};},
 // 18. tonight it is our turn
 async ours(){hut_room(false);things();const me=await person('mehar');me.put(.75,1.25,PI);const am=await person('ami');am.put(1.42,.6,PI);const b1=snap(me),b2=snap(am);
  diya(-.2,.9,.5,1.6);box(.3,.9,.3,wood(),-.2,.45,.5);key(.1,1.5,2.0,'#ff9a50',1.6);
  return{exp:2.0,bloom:.3,cam:(t,u)=>{const e=sm(.45,.7,u);return cam([lerp(-.25,-.05,e),lerp(1.5,1.3,e),lerp(2.2,.5,e)],[lerp(1.2,.75,e),lerp(1.05,1.25,e),lerp(.35,1.2,e)],lerp(46,34,e),-.05,1.4);},
   step:(t,u)=>{b1();b2();const lock=sm(.05,.35,u),turn=sm(.4,.6,u);am.hand('R',V(1.48-.08*lock,1.14,.1),V(1,-.8,.2),V(.1,.3,-1));am.turn('Head',V(0,1,0),.7*turn);am.turn('Head',V(1,0,0),.12);face(am,mix({fear:.7},0),t+1);
     me.turn('Head',V(0,1,0),-2.1*turn*.45);me.turn('Spine1',V(0,1,0),-.7*turn);face(me,mix({fear:.6+.4*turn},0),t,say('m4',t));}};},
 // 19. the knock
 async knock(){hut_room(false);things();key(1.1,1.4,.9,'#7fa8ff',1.0);
  return{exp:1.9,bloom:.3,cam:(t,u,d)=>{const lt=u*d,hit=lt>.2&&lt<1.2?.6:0;return cam([1.0,1.2,lerp(1.9,1.0,u)],[1.15,1.15,0],lerp(42,30,u),.08,2,hit);}};},
};
// which voice line each shot starts with (offset in seconds)
const CUTS=[['village','open',0],['dua','dua',-.25],['call1','c1',-.15],['one','one',-.2],['door2','c2',-.15],['two','two',-.15],['third','third',-.2],
 ['crawl','v1',-.15],['wait','v2',-.1],['sleep','v4',-.1],['wait','rc',-1.0],['wake','rc',-.05],['walk','walk',0],['latch','latch',0],['attack','scr',-.35],['dragged','drag',0],
 ['bangles','m1',-.3],['marks','m2',-.15],['yaallah','ya',-.7],['ours','m4',-.2],['knock','end',0]];
let list=[],built=null,C,comp,rpass,bloom;
window.timeline=(lines,dur)=>{T=Object.fromEntries(lines.map(l=>[l.key,l]));DUR=dur;list=CUTS.map(([id,k,o])=>[id,Math.max(0,T[k].t0+o)]);list[0][1]=0;return list;};
window.draw=async(t)=>{let i=list.length-1;while(i&&t<list[i][1])i--;const[id,t0]=list[i],t1=list[i+1]?.[1]??DUR,d=t1-t0;
 if(built!==i){built=i;TICK=[];seed=1234+i*77;S=new THREE.Scene();S.background=new THREE.Color('#0b1024');C=await SH[id]();haunt(id);pbr();
  if(!comp){C.camera=new THREE.PerspectiveCamera(40,16/9,.05,130);window._cam=C.camera;comp=new EffectComposer(r);comp.setSize(1280,720);rpass=new RenderPass(S,window._cam);comp.addPass(rpass);bloom=new UnrealBloomPass(new THREE.Vector2(1280,720),.3,.5,.85);comp.addPass(bloom);comp.addPass(new OutputPass());comp.addPass(new ShaderPass(grade));}
  rpass.scene=S;bloom.strength=C.bloom;}
 const u=Math.min(1,Math.max(0,(t-t0)/d)),lt=t-t0;
 C.step?.(t,u,lt,d);for(const f of TICK)f(t,lt);
 const smooth=/dua|dragged|sleep|bangles|marks|yaallah|walk|attack|village|crawl|wait/.test(id);film(window._cam,[[0,()=>C.cam(t,u,d)]],lt,smooth?3:d);
 // short dips to black where the story jumps
 const dip=['sleep','bangles','ours','crawl'].includes(id)?sm(0,.45,lt):1,out=sm(0,.5,t)*(1-sm(DUR-.5,DUR-.05,t));
 r.toneMappingExposure=C.exp*dip*out*(.97+.03*Math.sin(t*11)*Math.sin(t*7));comp.render();return id;};
window.setFiles=f=>Object.assign(files,f);
