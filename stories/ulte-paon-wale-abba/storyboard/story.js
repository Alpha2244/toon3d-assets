import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {wrap} from './extras.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Y=V(0,1,0),Q=()=>new THREE.Quaternion(),PI=Math.PI;
const r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(1280,720);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=2.1;document.body.style.margin=0;document.body.appendChild(r.domElement);
const L=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),files={};
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function tex(base,n,dark,light,rx=1,ry=1,extra){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,512,512);
 for(let i=0;i<n;i++){g.fillStyle=rnd()<.6?dark:light;g.globalAlpha=rnd()*.22;const s=2+rnd()*9;g.beginPath();g.ellipse(rnd()*512,rnd()*512,s,s*(.3+rnd()),rnd()*3,0,7);g.fill();}g.globalAlpha=1;extra?.(g);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);return t;}
const mat=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.9,...o});
let S;
function add(geo,m,x=0,y=0,z=0,p=S){const k=new THREE.Mesh(geo,typeof m==='string'?mat(m):m);k.position.set(x,y,z);k.castShadow=k.receiveShadow=true;p.add(k);return k;}
const box=(w,h,d,m,x,y,z,p)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z,p);
const cyl=(a,b,h,m,x,y,z,p)=>add(new THREE.CylinderGeometry(a,b,h,20),m,x,y,z,p);
const plaster=()=>mat('#ffffff',{map:tex('#96785a',2600,'#7a5c42','#ab8e6e',2,1.4)}),wood=()=>mat('#ffffff',{map:tex('#5a3a22',0,'','',1,1,g=>{for(let i=0;i<220;i++){g.fillStyle=`rgba(${rnd()<.5?'20,10,4':'140,100,60'},${.1+rnd()*.3})`;g.fillRect(rnd()*512,0,1+rnd()*5,512);}for(let x=0;x<512;x+=102){g.fillStyle='#1c0f07';g.fillRect(x,0,5,512);}})}),iron=()=>mat('#2a2624',{metalness:.7,roughness:.45});
// ---------- set: back wall with the door is at z=0, the room is at z>0, the yard at z<0
function door(open=0,latch=true){const g=new THREE.Group();g.position.set(-.55,0,0);S.add(g);const w=wood();box(1.1,2.1,.07,w,.55,1.05,0,g);
 for(const y of[.35,1.05,1.75]){box(1.0,.09,.02,iron(),.55,y,.047,g);box(1.0,.09,.02,iron(),.55,y,-.047,g);}
 const ring=add(new THREE.TorusGeometry(.055,.011,8,24),iron(),.93,1.12,-.065,g);
 if(latch){box(.3,.045,.035,iron(),.93,1.22,.075,g);box(.07,.09,.05,mat('#8a7328',{metalness:.8,roughness:.35}),.98,1.14,.085,g);}
 g.rotation.y=open;return g;}
function walls(){const p=plaster();box(2.2,3,.2,p,-1.66,1.5,0);box(2.2,3,.2,p,1.66,1.5,0);box(1.12,.9,.2,p,0,2.55,0);
 const w=wood();box(.09,2.14,.24,w,-.6,1.07,0);box(.09,2.14,.24,w,.6,1.07,0);box(1.3,.1,.24,w,0,2.14,0);}
function floor(color='#6b4b34'){const f=add(new THREE.PlaneGeometry(14,14),mat('#ffffff',{map:tex(color,2200,'#2e2017','#8d6a4c',4,4),roughness:.75}));f.rotation.x=-PI/2;f.castShadow=false;}
function room(o={}){floor();walls();const p=plaster();box(.2,3,5,p,-2.75,1.5,2.5);box(.2,3,5,p,2.75,1.5,2.5);
 box(1.0,.05,.22,wood(),-1.75,1.75,.2);for(const x of[-2.05,-1.75,-1.45])cyl(.07,.09,.17,mat('#9a6a35',{metalness:.6,roughness:.4}),x,1.86,.2);
 return door(o.open??0,o.latch??true);}
function diya(x,y,z,i=2.2){cyl(.07,.04,.04,'#8c4a2a',x,y,z);const f=add(new THREE.SphereGeometry(.022,12,12),new THREE.MeshBasicMaterial({color:'#ffc45a'}),x,y+.06,z);f.scale.y=2;f.castShadow=false;
 const l=new THREE.PointLight('#ff9a3c',i,6,1.6);l.position.set(x,y+.14,z);l.castShadow=true;l.shadow.bias=-.004;S.add(l);}
function stool(x,z){box(.34,.05,.34,wood(),x,.55,z);for(const a of[-.13,.13])for(const b of[-.13,.13])box(.035,.53,.035,wood(),x+a,.265,z+b);}
function charpai(x,z,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;S.add(g);const w=wood(),rope=mat('#b8965f');
 for(const a of[-.42,.42])for(const b of[-.85,.85])cyl(.035,.03,.45,w,a,.225,b,g);for(const a of[-.42,.42])box(.06,.07,1.76,w,a,.42,0,g);for(const b of[-.85,.85])box(.9,.07,.06,w,0,.42,b,g);
 for(let k=-.78;k<=.8;k+=.09)box(.82,.008,.025,rope,0,.445,k,g);for(let k=-.36;k<=.37;k+=.09)box(.025,.008,1.66,rope,k,.45,0,g);box(.8,.09,.3,mat('#7a2f35'),0,.5,-.66,g);return g;}
function trunk(x,z,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;S.add(g);box(.9,.4,.45,mat('#2f5560',{metalness:.5,roughness:.55}),0,.2,0,g);box(.93,.07,.48,mat('#3d6a74',{metalness:.5,roughness:.5}),0,.43,0,g);box(.08,.1,.02,iron(),0,.34,.25,g);}
function chulha(x,z){for(const a of[-.2,.2])box(.12,.26,.36,mat('#5e4332'),x+a,.13,z);const f=add(new THREE.ConeGeometry(.08,.17,12),new THREE.MeshBasicMaterial({color:'#ff7a1e'}),x,.09,z);f.castShadow=false;
 cyl(.26,.24,.025,iron(),x,.273,z);cyl(.14,.14,.014,'#8a5a2a',x,.294,z);const l=new THREE.PointLight('#ff6a20',1.6,4,1.8);l.position.set(x,.2,z+.25);S.add(l);}
function horse(p,x,y,z,ry=0,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);p.add(g);const w=mat('#b07a42',{roughness:.6}),d=mat('#3a2416');
 box(.24,.09,.08,w,0,.14,0,g);for(const a of[-.09,.09])for(const b of[-.028,.028])box(.028,.11,.025,w,a,.055,b,g);const n=box(.06,.13,.06,w,.11,.22,0,g);n.rotation.z=-.5;box(.11,.06,.06,w,.16,.29,0,g);
 for(const b of[-.018,.018])box(.015,.04,.012,d,.13,.335,b,g);const m=box(.02,.13,.02,d,.075,.24,0,g);m.rotation.z=-.5;const t=box(.02,.12,.03,d,-.135,.12,0,g);t.rotation.z=-.35;return g;}
function bangles(x,y,z){['#c0262c','#e0a21f','#1f8a5a','#c0262c','#7b2d8e','#e0a21f','#c0262c','#1f8a5a'].forEach((c,i)=>{const t=add(new THREE.TorusGeometry(.055,.008,10,32),mat(c,{metalness:.55,roughness:.25,emissive:c,emissiveIntensity:.15}),x+(rnd()-.5)*.006,y+i*.016,z);t.rotation.x=PI/2;});}
function print(x,z,ry){const g=new THREE.Group();g.position.set(x,.004,z);g.rotation.y=ry;S.add(g);const m=new THREE.MeshStandardMaterial({color:'#120a05',roughness:.18,metalness:.25});
 const oval=(a,b,px,pz)=>{const c=add(new THREE.CircleGeometry(1,20),m,px,0,pz,g);c.rotation.x=-PI/2;c.scale.set(a,b,1);c.castShadow=false;};
 oval(.048,.075,0,.025);oval(.033,.038,0,-.075);for(let i=0;i<5;i++)oval(.013-i*.0012,.018-i*.0015,-.035+i*.018,.118-i*i*.0022);}
function rain(n,z0,z1){const p=[];for(let i=0;i<n;i++){const x=(rnd()-.5)*9,y=rnd()*4,z=z0+rnd()*(z1-z0);p.push(x,y,z,x-.02,y-.22,z);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));S.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#9fc0e0',transparent:true,opacity:.35})));}
function lights(amb=.55,moon=.5,warm){S.add(new THREE.HemisphereLight('#aebfe8','#6a5444',amb+.55));const d=new THREE.DirectionalLight(warm??'#aac4ff',moon);d.position.set(-2,4,warm?3:-3);d.castShadow=true;d.shadow.mapSize.set(1024,1024);Object.assign(d.shadow.camera,{left:-4,right:4,top:4,bottom:-4});d.shadow.bias=-.002;S.add(d);}
const key=(x,y,z,c='#ffd2a0',i=1.4)=>{const l=new THREE.PointLight(c,i,5,1.5);l.position.set(x,y,z);S.add(l);};
// ---------- people (Microsoft Rocketbox skeleton)
const CAST={abba:['Male_Adult_15',1.76],ami:['Female_Adult_06',1.62],mehar:['Female_Child_02',1.46],ali:['Male_Child_01',1.0]};
function creamClothes(map){const im=map.image,c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,c.width,c.height),a=d.data;
 for(let i=0;i<a.length;i+=4)if(a[i+2]>a[i]+8){const l=Math.min(1.25,(a[i]*.3+a[i+1]*.55+a[i+2]*.15)/105);a[i]=205*l;a[i+1]=190*l;a[i+2]=155*l;}x.putImageData(d,0,0);const t=map.clone();t.source=new THREE.Source(c);t.needsUpdate=true;return t;}
async function person(who,o={}){const[name,height]=CAST[who],u=Uint8Array.from(atob(files[name]),c=>c.charCodeAt(0));const g=await L.parseAsync(u.buffer,'');
 const holder=new THREE.Group(),root=new THREE.Group(),m=g.scene;root.add(m);holder.add(root);S.add(holder);holder.updateMatrixWorld(true);
 const bones={},meshes={};let n=0;m.traverse(k=>{if(k.isBone)bones[k.name.replace(/^Bip01_?/,'')]=k;if(k.isSkinnedMesh){k.frustumCulled=false;k.castShadow=k.receiveShadow=true;meshes['m'+n++]=k;}});
 if(who==='ali')for(const k of Object.values(meshes))if(/body/.test(k.material.name))k.material.map=creamClothes(k.material.map);
 const bb=new THREE.Box3();for(const k of Object.values(meshes)){k.computeBoundingBox();bb.union(k.boundingBox.clone().applyMatrix4(k.matrixWorld));}
 const H=bb.max.y-bb.min.y,sc=height/H;
 const P={holder,root,m,bones,meshes,H:height,yaw:0};
 P.wp=b=>(typeof b==='string'?bones[b]:b).getWorldPosition(V());
 P.turn=(b,axis,a)=>{b=bones[b]??b;b.parent.updateWorldMatrix(true,false);const pq=b.parent.getWorldQuaternion(Q());b.quaternion.premultiply(pq.clone().invert().multiply(Q().setFromAxisAngle(axis,a)).multiply(pq));b.updateWorldMatrix(false,true);};
 P.aim=(b,child,dir)=>{b=bones[b];child=bones[child];holder.updateMatrixWorld(true);const cur=P.wp(child).sub(P.wp(b)).normalize(),q=Q().setFromUnitVectors(cur,dir.clone().normalize()),pq=b.parent.getWorldQuaternion(Q());b.quaternion.premultiply(pq.clone().invert().multiply(q).multiply(pq));b.updateWorldMatrix(false,true);};
 P.dir=(x,y,z)=>V(x,y,z).applyAxisAngle(Y,P.yaw);
 P.ik=(a,b,c,target,pole)=>{holder.updateMatrixWorld(true);const A=P.wp(a),l1=P.wp(b).distanceTo(A),l2=P.wp(c).distanceTo(P.wp(b)),d=target.clone().sub(A),len=Math.min(d.length(),(l1+l2)*.995);d.normalize();
   const x=(l1*l1-l2*l2+len*len)/(2*len),h=Math.sqrt(Math.max(0,l1*l1-x*x)),perp=pole.clone().addScaledVector(d,-pole.dot(d)).normalize(),E=A.clone().addScaledVector(d,x).addScaledVector(perp,h);
   P.aim(a,b,E.clone().sub(A));P.aim(b,c,A.clone().addScaledVector(d,len).sub(E));};
 P.hand=(s,target,pole,fingers)=>{P.ik(s+'_UpperArm',s+'_Forearm',s+'_Hand',target,pole??P.dir(s==='L'?1:-1,-.6,-.4));if(fingers)P.aim(s+'_Hand',s+'_Finger2',fingers);};
 // arms relaxed by the sides
 P.relax=()=>{for(const[s,k]of[['L',1],['R',-1]]){P.aim(s+'_UpperArm',s+'_Forearm',P.dir(k*.2,-1,.02));P.aim(s+'_Forearm',s+'_Hand',P.dir(k*.1,-1,.14));}};
 P.face=w=>{for(const k of Object.values(meshes)){k.morphTargetInfluences?.fill(0);for(const[i,v]of Object.entries(w))if(k.morphTargetInfluences)k.morphTargetInfluences[i]=v;}};
 P.put=(x,z,yaw=0,y=0)=>{holder.position.set(x,y,z);holder.rotation.y=yaw;P.yaw=yaw;holder.updateMatrixWorld(true);};
 // sit on something h high; on the floor if h is small
 P.sit=h=>{holder.updateMatrixWorld(true);const hipH=P.wp('Pelvis').y-holder.position.y;holder.position.y-=hipH-h-.08*sc*H/1.7;holder.updateMatrixWorld(true);
   for(const[s,k]of[['L',1],['R',-1]]){const hip=P.wp(s+'_Thigh');if(h>.3){P.aim(s+'_Thigh',s+'_Calf',P.dir(k*.08,-.05,1));P.aim(s+'_Calf',s+'_Foot',P.dir(0,-1,.05));}else{P.aim(s+'_Thigh',s+'_Calf',P.dir(k*.3,.45,.85));P.aim(s+'_Calf',s+'_Foot',P.dir(-k*.15,-.95,-.1));}}};
 root.scale.setScalar(1);m.scale.multiplyScalar(sc);holder.updateMatrixWorld(true);
 P.relax();
 if(o.backFeet)backFeet(P);
 if(o.shawl){holder.updateMatrixWorld(true);const D=height*.04,eyeY=P.wp('LEye').y;
   wrap({m,meshes,B:{neck:bones.Neck,chest:bones.Spine2,hips:bones.Pelvis,head:bones.Head},H:height,D,eyeY,all:null,o:{color:'#141218',cloak:true,margin:.014,split:o.split??0,bottom:P.wp('L_Foot').y+height*.055}});
   root.traverse(k=>{if(k.isMesh)k.castShadow=k.receiveShadow=true;});}
  if(o.churail)churail(P);
 return P;}
// turn only the foot itself round, so the trouser cuff is not twisted
function backFeet(P){P.holder.updateMatrixWorld(true);for(const k of Object.values(P.meshes)){const g=k.geometry=k.geometry.clone(),si=g.attributes.skinIndex,sw=g.attributes.skinWeight;
 for(const n of['position','normal']){const a=g.attributes[n],f=new Float32Array(a.count*3);for(let i=0;i<a.count;i++){f[i*3]=a.getX(i);f[i*3+1]=a.getY(i);f[i*3+2]=a.getZ(i);}g.setAttribute(n,new THREE.BufferAttribute(f,3));}
 const M=k.matrixWorld,T={};for(const s of['L','R']){const c=P.wp(s+'_Foot');T[s]=M.clone().invert().multiply(new THREE.Matrix4().makeTranslation(c.x,0,c.z)).multiply(new THREE.Matrix4().makeRotationY(PI)).multiply(new THREE.Matrix4().makeTranslation(-c.x,0,-c.z)).multiply(M);}
 const p=g.attributes.position,nr=g.attributes.normal;for(let i=0;i<p.count;i++){const w={L:0,R:0};for(let c=0;c<4;c++){const m=/_([LR])_(Foot|Toe)/.exec(k.skeleton.bones[si.getComponent(i,c)].name);if(m)w[m[1]]+=sw.getComponent(i,c);}
  const s=w.L>.5?'L':w.R>.5?'R':null;if(!s)continue;const v=V().fromBufferAttribute(p,i).applyMatrix4(T[s]);p.setXYZ(i,v.x,v.y,v.z);const d=V().fromBufferAttribute(nr,i).transformDirection(T[s]);nr.setXYZ(i,d.x,d.y,d.z);}}}
function churail(P){for(const k of Object.values(P.meshes)){k.material=k.material.clone();if(/head/.test(k.material.name))k.material.color.set('#d4ead4');k.material.emissive=new THREE.Color('#10281a');}
 const eye=new THREE.MeshBasicMaterial({color:'#ff1a10'});for(const s of['LEye','REye']){const p=P.wp(s);const b=new THREE.Mesh(new THREE.SphereGeometry(.0065,12,12),eye);b.position.set(p.x,p.y,p.z+.022);S.add(b);P.bones.Head.attach(b);}
 key(P.wp('Head').x,P.wp('Head').y-.35,P.wp('Head').z+.45,'#d8ffe4',3.5);for(const x of[-.014,.014]){const u=P.wp('MUpperLip'),f=new THREE.Mesh(new THREE.ConeGeometry(.004,.022,8),mat('#e8e0c8'));f.position.set(u.x+x,u.y-.012,u.z+.012);f.rotation.x=PI;S.add(f);P.bones.Head.attach(f);}
 P.face({39:1,15:1,16:1,35:1,36:1,44:1,45:1,60:1,61:1});}
// long wet hair hanging from the head
function hair(P,len=.95){const c=P.wp('Head'),m=mat('#060507',{roughness:.35});c.y+=.14;const made=[];
 for(let i=0;i<420;i++){const a=rnd()*PI*2,rad=.085+rnd()*.035,dx=Math.sin(a),dz=Math.cos(a);if(Math.cos(a-P.yaw)<-.55===false&&Math.cos(a-P.yaw)>.55)continue;
  const l=len*(.55+rnd()*.45),pts=[V(dx*.025,.055,dz*.025),V(dx*rad*1.15,-.04,dz*rad*1.15),V(dx*(rad+.06),-.28,dz*(rad+.05)),V(dx*(rad+.09+rnd()*.05),-l,dz*(rad+.06+rnd()*.05))].map(p=>p.add(c));
  const t=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.005+rnd()*.004,4),m);t.castShadow=true;S.add(t);made.push(t);}
 S.updateMatrixWorld(true);made.forEach(t=>P.bones.Head.attach(t));}
// ---------- frames
const F={};
F['1a']=async()=>{floor('#4a3526');walls();door(0,false);lights(.45,1.0);rain(250,-4,-.3);
 box(1.5,.07,.4,mat('#4a4038'),0,.035,-.3);bangles(.2,.085,-.33);key(.35,.55,-.85,'#ffb060',1.3);diya(-.45,.09,-.34,.7);
 for(let i=0;i<5;i++)print((i%2?.14:-.06),-.75-i*.34,PI+(rnd()-.5)*.1);
 return {pos:[.35,1.0,-2.5],at:[0,.75,0],fov:40};};
F['1b']=async()=>{floor('#4a3526');walls();door(0,false);lights(.5,1.3);for(let i=0;i<8;i++)print((i%2?.13:-.09)+.05,-.45-i*.3,0+(rnd()-.5)*.1);key(.7,.5,-1.2,'#8fb0ff',1.2);bangles(-.42,.01,-.3);
 return {pos:[-.35,.95,-3.0],at:[.02,.05,-1.0],fov:36};};
F['2a']=async()=>{room();lights(.6,.5);rain(120,-3,-.4);diya(-1.75,1.8,.32,2.4);trunk(1.55,.55);charpai(-2.1,2.0);
 const ali=await person('ali');ali.put(-.2,.72,0);ali.sit(.06);ali.hand('L',V(-.08,.34,1.02),null,V(-.4,-.2,1));ali.hand('R',V(-.32,.34,1.02),null,V(.4,-.2,1));ali.turn('Head',Y,.7);ali.turn('Head',V(1,0,0),-.18);ali.face({58:.25,59:.25,17:.6,39:.18});
 const ami=await person('ami');ami.put(.78,1.05,-1.05);ami.turn('Head',V(0,0,1),.08);ami.turn('Head',Y,-.1);ami.face({58:.6,59:.6,39:.14});key(.1,1.5,2.4);
 return {pos:[-.15,1.15,3.6],at:[.12,.75,.6],fov:37};};
F['2b']=async()=>{room();lights(.4,.3);trunk(0,.4);stool(-.05,1.55);diya(-.05,.61,1.55,2.6);charpai(-2.1,2.2);
 const ami=await person('ami');ami.put(-.55,1.3,.95);const me=await person('mehar');me.put(.4,1.32,-.95);
 const meet=V(-.07,1.0,1.42);ami.hand('L',meet.clone().add(V(-.03,0,0)),null,V(1,-.1,0));me.hand('R',meet.clone().add(V(.05,-.02,.02)),null,V(-1,.1,0));
 ami.turn('Head',V(1,0,0),.2);ami.face({17:.8,44:.35,45:.35,39:.1});me.turn('Head',V(1,0,0),-.12);me.face({17:1,39:.2,35:.3,36:.3});key(0,1.3,2.6,'#ffb070',.9);
 return {pos:[0,1.35,3.55],at:[-.05,1.05,1.3],fov:32};};
F['3a']=async()=>{room();lights(.55,.8);diya(-1.75,1.8,.32,1.5);charpai(.1,1.5,PI/2);
 const ali=await person('ali');ali.put(.0,1.5,0);ali.sit(.46);ali.face({35:1,36:1,17:1,39:.55});
 const mouth=ali.wp('MUpperLip');const ami=await person('ami');ami.put(-.34,1.46,.35);ami.sit(.46);
 ami.turn('Spine',V(0,0,1),-.1);ami.hand('L',V(mouth.x-.085,mouth.y-.02,mouth.z+.035),V(0,-.7,.7),V(1,.12,.06));ami.turn('Head',Y,.3);ami.turn('Head',V(1,0,0),.2);ami.face({17:1,35:.7,36:.7,44:.3,45:.3});
key(.7,1.4,2.6,'#9db8ff',1.1);
 return {pos:[.35,.98,2.9],at:[-.1,.9,1.45],fov:28};};
F['3b']=async()=>{room();lights(.4,.35);diya(.95,1.25,.35,1.7);
 for(let k=0;k<4;k++){const x=-.22+k*.075+rnd()*.01;const pts=[];for(let i=0;i<7;i++)pts.push(V(x+i*.012+(rnd()-.5)*.03,1.82-i*.19,.044));add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),40,.0038,4),mat('#e8c9a0',{emissive:'#5a3818'}));}
 return {pos:[.3,1.35,1.95],at:[0,1.18,0],fov:36};};
F['4a']=async()=>{room();lights(.5,.4);diya(-.75,1.15,1.0,2.0);stool(-.75,1.0);
 const ami=await person('ami');ami.put(0,1.25,.12);ami.hand('R',V(-.17,1.27,1.55),V(-1,-.7,0),V(.1,1,.1));ami.hand('L',V(.02,1.23,1.58),V(1,-.7,0),V(-1,.45,.2));
 for(const f of['Finger0','Finger4'])ami.aim('R_'+f,'R_'+f+'1',V(f==='Finger0'?1:-.1,f==='Finger0'?.2:-.6,-.3));
 ami.face({58:.85,59:.85,35:.4,36:.4,17:.5,39:.2});key(.5,1.6,2.4,'#ffc890',1.5);
 return {pos:[.12,1.45,2.75],at:[-.03,1.32,1.25],fov:32};};
F['4b']=async()=>{room({open:0});lights(.5,.6);diya(1.0,1.2,.5,1.5);
 const me=await person('mehar');me.put(.05,1.5,.1);me.hand('L',V(.2,1.12,1.75),null,V(-.6,.6,.3));me.face({35:1,36:1,17:1,39:.6});key(-.6,1.5,2.3,'#7fa8ff',1.6);key(.8,1.3,2.0,'#ff9a50',1.0);
 return {pos:[.05,1.4,2.45],at:[.06,1.3,1.5],fov:42};};
F['5a']=async()=>{room({open:-1.75,latch:false});lights(.6,.5);rain(400,-4,-.3);diya(-1.75,1.8,.32,1.8);trunk(1.6,.55);
 const a=await person('abba',{shawl:true,backFeet:false,split:.22});a.put(0,.42,0);a.turn('Head',V(1,0,0),.14);a.face({58:.25,59:.25});
 const back=new THREE.DirectionalLight('#8fb4ff',1.6);back.position.set(.3,2.5,-3);S.add(back);key(.5,1.9,1.6,'#cfe0ff',1.1);key(-.4,.5,1.9,'#ff9a48',1.3);
 return {pos:[.25,.45,3.0],at:[0,1.15,.3],fov:40};};
F['5b']=async()=>{room();lights(.6,.5);diya(-1.75,1.8,.32,2.2);chulha(1.55,.75);
 const a=await person('abba',{shawl:true,split:.3});a.put(-.42,1.2,1.0);const ali=await person('ali');ali.put(.38,1.55,-1.95);
 const hp=V(.05,.78,1.42);a.turn('Spine',V(0,0,1),-.05);a.hand('L',hp.clone().add(V(-.07,.0,-.04)),V(.2,-1,-.3),V(.8,-.2,.5));horse(S,hp.x+.03,hp.y-.1,hp.z,-.35,.6);
 ali.hand('R',hp.clone().add(V(.17,.02,.04)),null,V(-1,.1,-.1));ali.hand('L',hp.clone().add(V(.15,-.09,.1)),null,V(-1,.1,-.2));
 ali.turn('Head',V(1,0,0),-.2);ali.face({58:1,59:1,39:.3,35:.3,36:.3});a.turn('Head',V(1,0,0),.3);a.turn('Head',Y,.15);a.face({58:.5,59:.5});key(.2,1.3,2.7,'#ffc890',1.3);
 return {pos:[.1,1.05,3.75],at:[0,.9,1.2],fov:34};};
F['6a']=async()=>{floor();walls();door(0);lights(.7,.9,'#ffc890');diya(-1.0,.05,1.2,2.2);
 const a=await person('abba',{shawl:true,backFeet:true,split:.16});a.put(0,1.0,0);
 for(let i=0;i<5;i++)print((i%2?.14:-.14),.72-i*.12-(i>0?.1:0),PI+(rnd()-.5)*.1);
 key(.9,.35,2.0,'#ffd8a8',1.4);return {pos:[1.45,.34,1.75],at:[0,.13,.9],fov:32};};
F['6b']=async()=>{room();lights(.45,.6);diya(-1.75,1.8,.32,1.8);chulha(1.5,.8);
 const ali=await person('ali');ali.put(.1,1.62,0);ali.face({35:1,36:1,17:1,39:.3,44:.6,45:.6});
 const neck=ali.wp('Neck');const a=await person('abba',{shawl:true,split:.42});a.put(-.22,1.12,.2);a.turn('Spine',V(1,0,0),.28);
 const h=neck.clone().add(V(-.135,.015,.02));a.hand('R',h,V(-1,-.2,-.2),V(.9,-.15,.55));
 for(let i=1;i<5;i++){a.holder.updateMatrixWorld(true);const tip=a.wp('R_Finger'+i+'2'),dir=tip.clone().sub(a.wp('R_Finger'+i+'1')).normalize();const n=add(new THREE.ConeGeometry(.0065,.06,8),mat('#1c0d0a',{roughness:.3}),0,0,0);n.position.copy(tip).addScaledVector(dir,.045);n.quaternion.setFromUnitVectors(Y,dir);}
 a.turn('Head',V(1,0,0),.1);a.face({58:.9,59:.9,15:.7,16:.7});key(.6,.9,2.5,'#8fffb0',.5);key(-.2,.6,2.4,'#ff9050',1.0);
 return {pos:[.3,1.08,3.05],at:[-.02,1.03,1.45],fov:30};};
for(const[id,o]of[['f1',{}],['f2',{blink:true}],['f3',{churail:true}]])F[id]=async()=>{room();lights(o.churail?.45:.6,.5);diya(-.9,1.3,1.0,o.churail?.7:1.8);
 const a=await person('abba',{shawl:true,churail:o.churail});a.put(0,1.4,0);if(o.blink)a.face({23:1,24:1,58:.4,59:.4});else if(!o.churail)a.face({58:.45,59:.45});
 if(!o.churail)key(.4,1.8,2.4,'#ffc890',1.2);const h=a.wp('Head');return {pos:[0,h.y+.06,h.z+.85],at:[0,h.y+.035,h.z],fov:30};};
F['7a']=async()=>{room();lights(.55,.6);diya(-1.75,1.8,.32,2.0);charpai(-1.8,2.3);
 const me=await person('mehar');me.put(.62,.62,-2.5);me.hand('R',V(.43,1.17,.17),null,V(-.5,.1,-1));me.turn('Head',Y,1.0);me.face({35:1,36:1,17:1,39:.3});
 const a=await person('abba',{shawl:true,split:.22});a.put(-.75,1.55,.85);a.turn('Head',V(0,0,1),.16);a.face({58:1,59:1,39:.15,15:.4,16:.4});key(.3,1.4,2.8,'#ffb070',1.1);
 return {pos:[.25,1.35,3.9],at:[-.05,1.05,.8],fov:34};};
F['7b']=async()=>{room();lights(.4,.5);diya(1.1,1.25,.45,1.6);
 const me=await person('mehar');me.put(.2,.72,.15);me.turn('Head',Y,-.5);me.hand('L',V(.4,1.17,.17),V(1,-.6,.3),V(-.3,.2,-1));me.hand('R',V(.06,1.02,.9),null,V(.8,.6,0));me.face({35:.8,36:.8,17:1,39:.45,44:.5,45:.5});
 key(-.5,1.5,1.9,'#7fa8ff',1.4);return {pos:[-.45,1.4,2.3],at:[.22,1.18,.7],fov:36};};
F['8a']=async()=>{room();lights(.3,.6);diya(-1.75,1.8,.32,1.3);
 const heap=add(new THREE.SphereGeometry(.42,40,20,0,PI*2,0,PI/2),mat('#141218'),.02,.0,1.05);heap.scale.set(1.15,.24,.85);
 const a=await person('abba');a.put(.0,1.2,PI);a.turn('Neck',Y,PI*.35);a.turn('Head',Y,PI*.65);
 for(const k of Object.values(a.meshes)){k.material=k.material.clone();k.material.color.set(/head/.test(k.material.name)?'#d4ead4':'#d8d0dc');}
 heap.visible=false;const eye=new THREE.MeshBasicMaterial({color:'#ff1a10'});for(const s of['LEye','REye']){const p=a.wp(s);const b=add(new THREE.SphereGeometry(.01,10,10),eye,p.x,p.y,p.z+.02);a.bones.Head.attach(b);}
 a.face({39:1,15:1,16:1,35:1,36:1,60:1,61:1});a.yaw=0;hair(a,1.15);a.yaw=PI;for(const[s,k]of[['L',-1],['R',1]]){a.aim(s+'_UpperArm',s+'_Forearm',V(k*.55,-.8,-.15));a.aim(s+'_Forearm',s+'_Hand',V(k*.3,-1,.15));}
 const d=add(new THREE.CylinderGeometry(.5,.62,.05,40),mat('#141218'),.05,.03,1.2);d.scale.z=.7;
 key(.1,.9,2.3,'#c8ffd8',2.2);key(-.9,1.8,2.0,'#a0c0ff',2.0);key(.9,1.9,.5,'#a0c0ff',2.4);return {pos:[.35,1.15,3.6],at:[0,1.05,1.2],fov:34};};
F['8b']=async()=>{room();lights(.5,.8);diya(-1.75,1.8,.32,1.6);diya(1.75,.45,.6,1.2);trunk(1.75,.55);
 const ali=await person('ali');ali.put(0,1.55,0);ali.face({44:1,45:1,17:1,23:.6,24:.6,39:.6});ali.turn('Head',V(1,0,0),.12);ali.hand('L',V(.07,.8,1.7),V(1,-1,0),V(-.5,.9,0));ali.hand('R',V(-.07,.8,1.7),V(-1,-1,0),V(.5,.9,0));
 for(const k of[-1,1]){const a=await person('ami');a.put(k*.72,1.5,-k*.28);const hand=k<0?'L':'R';const t=V(k*.42,1.02,1.78);a.hand(hand,t,V(k*.3,-1,.1),V(-k*.3,.5,.8));
   const b=add(new THREE.SphereGeometry(.028,16,12),new THREE.MeshStandardMaterial({color:'#8a0006',roughness:.15,emissive:'#3a0002'}),0,0,0);a.holder.updateMatrixWorld(true);b.position.copy(a.wp(hand+'_Hand').lerp(a.wp(hand+'_Finger2'),.6)).add(V(0,0,.028));b.scale.set(1,1.3,.35);
   for(let i=1;i<4;i++){const d=add(new THREE.SphereGeometry(.008,8,8),b.material,b.position.x+(rnd()-.5)*.03,b.position.y-i*.07,b.position.z);d.scale.y=1.8;}
   a.turn('Head',V(1,0,0),.08);a.face({58:.3,59:.3,39:.35,35:.3,36:.3});}
 key(0,1.6,3.0,'#c9b0a0',.9);key(0,.3,2.4,'#ff5030',.6);return {pos:[0,1.15,4.1],at:[0,.95,1.4],fov:34};};
window.frame=async(id,f)=>{Object.assign(files,f);seed=7+id.charCodeAt(0)*31+id.charCodeAt(1);S=new THREE.Scene();S.background=new THREE.Color('#0b1024');S.fog=new THREE.Fog('#0b1024',5,13);
 const c=await F[id](),cam=new THREE.PerspectiveCamera(c.fov,16/9,.05,40);cam.position.set(...c.pos);cam.lookAt(...c.at);await new Promise(z=>setTimeout(z,60));r.render(S,cam);return true;};
for(const b of[false,true])F['t'+(b?1:0)]=async()=>{floor();lights(.8,1.2,'#ffffff');const a=await person('abba',{backFeet:b});a.put(0,0,0);return {pos:[1.6,.45,0],at:[0,.12,0],fov:26};};
