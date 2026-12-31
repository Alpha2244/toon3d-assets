import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {shawl} from './shawl.js';
import {camAt} from './camera.js';
import {MeshBVH} from 'three-mesh-bvh';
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
 indoor();return door(o.open??0,o.latch??true);}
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
const CAST={abba:['Male_Adult_15',1.76],ami:['Female_Adult_06',1.62],mehar:['Female_Child_02',1.46],ali:['Male_Child_01',1.0],c1:['Female_Adult_01',1.66],c2:['Female_Adult_10',1.6],c3:['Female_Adult_06',1.7]};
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
  if(o.churail)churail(P);
 return P;}
// whole foot (shoe and all) turned back; the turn fades out smoothly above the ankle so nothing is cut
function backFeet(P){P.holder.updateMatrixWorld(true);for(const k of Object.values(P.meshes)){const g=k.geometry=k.geometry.clone(),si=g.attributes.skinIndex,sw=g.attributes.skinWeight;
 for(const n of['position','normal']){const a=g.attributes[n],f=new Float32Array(a.count*3);for(let i=0;i<a.count;i++){f[i*3]=a.getX(i);f[i*3+1]=a.getY(i);f[i*3+2]=a.getZ(i);}g.setAttribute(n,new THREE.BufferAttribute(f,3));}
 const M=k.matrixWorld,I=M.clone().invert(),p=g.attributes.position,nr=g.attributes.normal,c={L:P.wp('L_Foot'),R:P.wp('R_Foot')};
 for(let i=0;i<p.count;i++){const w={L:0,R:0};for(let j=0;j<4;j++){const m=/_([LR])_(Calf|Foot|Toe)/.exec(k.skeleton.bones[si.getComponent(i,j)].name);if(m)w[m[1]]+=sw.getComponent(i,j);}
  const sd=w.L>.5?'L':w.R>.5?'R':null;if(!sd)continue;const v=V().fromBufferAttribute(p,i).applyMatrix4(M),an=PI*(1-THREE.MathUtils.smoothstep(v.y,c[sd].y+.015,c[sd].y+.17));if(an<.001)continue;
  v.x-=c[sd].x;v.z-=c[sd].z;v.applyAxisAngle(Y,an);v.x+=c[sd].x;v.z+=c[sd].z;v.applyMatrix4(I);p.setXYZ(i,v.x,v.y,v.z);
  const d=V().fromBufferAttribute(nr,i).transformDirection(M).applyAxisAngle(Y,an).transformDirection(I);nr.setXYZ(i,d.x,d.y,d.z);}}}
function churail(P){for(const k of Object.values(P.meshes)){k.material=k.material.clone();if(/head/.test(k.material.name))k.material.color.set('#d4ead4');k.material.emissive=new THREE.Color('#10281a');}
 const eye=new THREE.MeshBasicMaterial({color:'#ff1a10'});for(const s of['LEye','REye']){const p=P.wp(s);const b=new THREE.Mesh(new THREE.SphereGeometry(.0065,12,12),eye);b.position.set(p.x,p.y,p.z+.022);S.add(b);P.bones.Head.attach(b);}
 key(P.wp('Head').x,P.wp('Head').y-.35,P.wp('Head').z+.45,'#d8ffe4',3.5);for(const x of[-.014,.014]){const u=P.wp('MUpperLip'),f=new THREE.Mesh(new THREE.ConeGeometry(.004,.022,8),mat('#e8e0c8'));f.position.set(u.x+x,u.y-.012,u.z+.012);f.rotation.x=PI;S.add(f);P.bones.Head.attach(f);}
 P.face({39:1,15:1,16:1,35:1,36:1,44:1,45:1,60:1,61:1});}
// posed surface of a person, for contact and overlap checks
function solid(P){P.holder.updateMatrixWorld(true);const t=[];for(const k of Object.values(P.meshes)){if(/opacity|hair/i.test(k.material.name))continue;const g=k.geometry,n=g.index.count,pts=[];for(let i=0;i<g.attributes.position.count;i++)pts.push(k.getVertexPosition(i,V()).applyMatrix4(k.matrixWorld));for(let i=0;i<n;i++){const q=pts[g.index.getX(i)];t.push(q.x,q.y,q.z);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(t,3));return new MeshBVH(g);}
function partVerts(P,re,step=1){P.holder.updateMatrixWorld(true);const out=[];for(const k of Object.values(P.meshes)){const g=k.geometry,si=g.attributes.skinIndex,sw=g.attributes.skinWeight;for(let i=0;i<g.attributes.position.count;i+=step){let w=0;for(let j=0;j<4;j++)if(re.test(k.skeleton.bones[si.getComponent(i,j)].name))w+=sw.getComponent(i,j);if(w>.5)out.push(k.getVertexPosition(i,V()).applyMatrix4(k.matrixWorld));}}return out;}
// put the palm ON a surface: never inside it, never floating. n = direction out of the surface.
function touch(P,s,point,n,fingers,pole,other){n=n.clone().normalize();const bvh=solid(other),w=point.clone().addScaledVector(n,.06).addScaledVector(fingers.clone().normalize(),-.06),ray=new THREE.Ray();let gap=0;
 for(let it=0;it<7;it++){P.hand(s,w,pole,fingers);
  const h=P.wp(s+'_Hand'),palm=P.wp(s+'_Finger1').sub(h).cross(P.wp(s+'_Finger4').sub(h)).multiplyScalar(s==='R'?1:-1),ax=P.wp(s+'_Finger2').sub(h).normalize(),a=palm.addScaledVector(ax,-palm.dot(ax)).normalize(),b=n.clone().negate().addScaledVector(ax,n.dot(ax)).normalize();
  P.turn(s+'_Hand',ax,Math.atan2(a.clone().cross(b).dot(ax),a.dot(b)));
  gap=-1;for(const v of partVerts(P,new RegExp(`_${s}_(Hand|Finger)`))){ray.origin.copy(v).addScaledVector(n,.25);ray.direction.copy(n).negate();const hit=bvh.raycastFirst(ray,THREE.DoubleSide);if(hit&&hit.distance<.4)gap=Math.max(gap,.25-hit.distance);}
  if(Math.abs(gap)<.002||gap===-1)break;if(it===6)break;w.addScaledVector(n,gap+.001);}
 return gap;}
// count points of one person's arm that are inside another person
function overlap(a,re,b,label){const bvh=solid(b),pos=bvh.geometry.attributes.position,idx=bvh.geometry.index,tri=new THREE.Triangle();let n=0;const vs=partVerts(a,re,2);
 for(const v of vs){const c=bvh.closestPointToPoint(v,{});if(!c||c.distance<.012||c.distance>.05)continue;tri.setFromAttributeAndIndices(pos,idx.getX(c.faceIndex*3),idx.getX(c.faceIndex*3+1),idx.getX(c.faceIndex*3+2));if(v.clone().sub(c.point).dot(tri.getNormal(V()))<0)n++;}
 console.log(`CHECK ${label}: ${n}/${vs.length} points inside`);}
// ---- background things
function matka(x,z,s=1,y=0){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);S.add(g);const m=mat('#8c4a2a',{roughness:.8});const b=add(new THREE.SphereGeometry(.17,20,14),m,0,.16,0,g);b.scale.y=.95;cyl(.07,.09,.08,m,0,.34,0,g);add(new THREE.TorusGeometry(.072,.014,8,20),m,0,.38,0,g).rotation.x=PI/2;}
function indoor(){matka(-2.35,.4,1.2);matka(-2.0,.32,.85);matka(2.4,1.4,1);
 const w=wood();box(.66,.62,.04,'#0e1a36',1.75,1.65,.11);for(const x of[-.2,0,.2])box(.025,.62,.025,iron(),1.75+x,1.65,.15);box(.76,.06,.09,w,1.75,1.99,.13);box(.76,.07,.12,w,1.75,1.31,.14);for(const x of[-.36,.36])box(.06,.66,.08,w,1.75+x,1.65,.13);
 for(const x of[-1.8,0,1.8])box(.14,.12,5,w,x,2.92,2.5);
 const rug=add(new THREE.PlaneGeometry(1.8,1.2),mat('#ffffff',{map:tex('#6e2a2a',500,'#3c1414','#b8894a',1,1,g=>{g.strokeStyle='#c99a52';g.lineWidth=14;g.strokeRect(20,20,472,472);for(let y=90;y<440;y+=70)for(let x=90;x<440;x+=70){g.fillStyle='#c99a52';g.beginPath();g.moveTo(x,y-18);g.lineTo(x+14,y);g.lineTo(x,y+18);g.lineTo(x-14,y);g.fill();}})}),0,.006,1.9);rug.rotation.x=-PI/2;rug.castShadow=false;
 box(.04,.02,.5,w,-2.62,1.75,1.6);const cl=add(new THREE.PlaneGeometry(.5,.8,12,1),mat('#7c3f52',{side:THREE.DoubleSide}),-2.6,1.36,1.6);cl.rotation.y=PI/2;const q=cl.geometry.attributes.position;for(let i=0;i<q.count;i++)q.setZ(i,Math.sin(q.getX(i)*38)*.03);cl.geometry.computeVertexNormals();}
function pirhi(x,z){box(.34,.05,.34,wood(),x,.17,z);for(const a of[-.13,.13])for(const b of[-.13,.13])box(.04,.16,.04,wood(),x+a,.08,z+b);}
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
 const ali=await person('ali');ali.put(-.2,.72,0);pirhi(-.2,.68);ali.sit(.21);ali.hand('L',V(-.08,.42,1.0),null,V(-.4,-.2,1));ali.hand('R',V(-.32,.42,1.0),null,V(.4,-.2,1));ali.turn('Head',Y,.7);ali.turn('Head',V(1,0,0),-.18);ali.face({58:.25,59:.25,17:.6,39:.18});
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
 ami.turn('Spine',V(0,0,1),-.1);const lips=ali.wp('MUpperLip').add(V(0,-.032,0));
 const g3=touch(ami,'L',lips,V(0,0,1),V(1,-.06,-.25),V(0,-1,.25),ali);console.log('CHECK 3a gap',g3.toFixed(3),'lips',lips.toArray().map(v=>v.toFixed(2)),'palm',ami.wp('L_Hand').lerp(ami.wp('L_Finger2'),.6).toArray().map(v=>v.toFixed(2)),'eye',ali.wp('LEye').y.toFixed(2));ami.turn('Head',Y,.8);ami.turn('Head',V(1,0,0),.2);ami.face({17:1,35:.7,36:.7,44:.3,45:.3});overlap(ami,/_L_(Fore|Hand|Finger|UpperArm)/,ali,'3a Ami arm in Ali');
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
 const a=await person('abba',{});a.put(0,.42,0);a.turn('Head',V(1,0,0),.14);a.face({58:.25,59:.25});shawl(S,a);
 const back=new THREE.DirectionalLight('#8fb4ff',1.6);back.position.set(.3,2.5,-3);S.add(back);key(.5,1.9,1.6,'#cfe0ff',1.1);key(-.4,.5,1.9,'#ff9a48',1.3);
 return {pos:[.25,.45,3.0],at:[0,1.15,.3],fov:40};};
F['5b']=async()=>{room();lights(.6,.5);diya(-1.75,1.8,.32,2.2);chulha(1.55,.75);
 const a=await person('abba',{});a.put(-.42,1.2,1.0);const ali=await person('ali');ali.put(.38,1.55,-1.95);
 const hp=V(.12,.95,1.42);a.turn('Spine',V(0,0,1),-.05);a.hand('L',hp.clone().add(V(-.05,.02,-.02)),V(.2,-1,-.3),V(.8,-.45,.4));a.holder.updateMatrixWorld(true);const grip=a.wp('L_Finger2');hp.set(grip.x+.045,grip.y,grip.z);horse(S,hp.x,hp.y-.13,hp.z,-.35,.6);
 ali.hand('R',hp.clone().add(V(.17,.02,.04)),null,V(-1,.1,-.1));ali.hand('L',hp.clone().add(V(.15,-.09,.1)),null,V(-1,.1,-.2));
 ali.turn('Head',V(1,0,0),-.2);ali.face({58:1,59:1,39:.3,35:.3,36:.3});a.turn('Head',V(1,0,0),.3);a.turn('Head',Y,.15);a.face({58:.5,59:.5});shawl(S,a,{arm:'L'});key(.2,1.3,2.7,'#ffc890',1.3);
 return {pos:[.1,1.05,3.75],at:[0,.9,1.2],fov:34};};
F['6a']=async()=>{floor();walls();door(0);lights(.7,.9,'#ffc890');diya(-1.0,.05,1.2,2.2);
 const a=await person('abba',{backFeet:true});a.put(0,1.0,0);
 for(let i=0;i<5;i++)print((i%2?.14:-.14),.72-i*.12-(i>0?.1:0),PI+(rnd()-.5)*.1);
 shawl(S,a,{bottom:.2});key(.9,.35,2.0,'#ffd8a8',1.4);return {pos:[1.45,.34,1.75],at:[0,.13,.9],fov:32};};
// 6b moves: the hand comes out through the cut in the shawl, the cloth is rebuilt every moment
F['6b']=async(t=3.2)=>{room();lights(.45,.6);diya(-1.75,1.8,.32,1.8);chulha(1.5,.8);const ss=THREE.MathUtils.smoothstep,u=ss(t,.4,2.8),fear=ss(t,1.4,3);
 const ali=await person('ali');ali.put(.1,1.62,0);ali.turn('Head',Y,-.25*fear);ali.turn('Head',V(1,0,0),-.1*fear);ali.face({35:fear,36:fear,17:fear,39:.1+.25*fear,44:.6*fear,45:.6*fear,23:t>1&&t<1.12?1:0,24:t>1&&t<1.12?1:0});
 const neck=ali.wp('Neck');const a=await person('abba');a.put(-.22,1.12,.2);a.turn('Spine',V(1,0,0),.1+.18*u);
 const start=a.wp('Spine2').add(V(.01,-.14,.1)),h=start.lerp(neck.clone().add(V(-.1,.03,.0)),u);h.y+=Math.sin(u*PI)*.06;a.hand('R',h,V(-.7,-1,-.25),V(.75,-.1,.65));
 for(let i=1;i<5;i++){a.holder.updateMatrixWorld(true);const tip=a.wp('R_Finger'+i+'2'),dir=tip.clone().sub(a.wp('R_Finger'+i+'1')).normalize();const n=add(new THREE.ConeGeometry(.0065,.06,8),mat('#1c0d0a',{roughness:.3}),0,0,0);n.position.copy(tip).addScaledVector(dir,.045);n.quaternion.setFromUnitVectors(Y,dir);}
 a.turn('Head',V(1,0,0),.1*u);a.face({58:.9*u,59:.9*u,15:.7*u,16:.7*u});shawl(S,a,{arm:'R'});overlap(a,/_R_(Fore|Hand|Finger)/,ali,'6b hand in Ali');key(.6,.9,2.5,'#8fffb0',.5);key(-.2,.6,2.4,'#ff9050',1.0);
 return {pos:[.3,1.08,3.05],at:[-.02,1.03,1.45],fov:30,push:.16,D:4,shake:[[2.8,.06,.4]]};};
for(const[id,o]of[['f1',{}],['f2',{blink:true}],['f3',{churail:true}]])F[id]=async()=>{room();lights(o.churail?.45:.6,.5);diya(-.9,1.3,1.0,o.churail?.7:1.8);
 const a=await person('abba',{churail:o.churail});a.put(0,1.4,0);if(o.blink)a.face({23:1,24:1,58:.4,59:.4});else if(!o.churail)a.face({58:.45,59:.45});
 if(!o.churail)key(.4,1.8,2.4,'#ffc890',1.2);shawl(S,a);const h=a.wp('Head');return {pos:[0,h.y+.06,h.z+.85],at:[0,h.y+.035,h.z],fov:30};};
F['7a']=async()=>{room();lights(.55,.6);diya(-1.75,1.8,.32,2.0);charpai(-1.8,2.3);
 const me=await person('mehar');me.put(.62,.62,-2.5);me.hand('R',V(.43,1.17,.17),null,V(-.5,.1,-1));me.turn('Head',Y,1.0);me.face({35:1,36:1,17:1,39:.3});
 const a=await person('abba',{});a.put(-.75,1.55,.85);a.turn('Head',V(0,0,1),.16);a.face({58:1,59:1,39:.15,15:.4,16:.4});shawl(S,a);key(.3,1.4,2.8,'#ffb070',1.1);
 return {pos:[.25,1.35,3.9],at:[-.05,1.05,.8],fov:34};};
F['7b']=async()=>{room();lights(.4,.5);diya(1.1,1.25,.45,1.6);
 const me=await person('mehar');me.put(.2,.72,.15);me.turn('Head',Y,-.5);me.hand('L',V(.4,1.17,.17),V(1,-.6,.3),V(-.3,.2,-1));me.hand('R',V(.06,1.02,.9),null,V(.8,.6,0));me.face({35:.8,36:.8,17:1,39:.45,44:.5,45:.5});
 key(-.5,1.5,1.9,'#7fa8ff',1.4);return {pos:[-.45,1.4,2.3],at:[.22,1.18,.7],fov:36};};
F['8a']=async()=>{room();lights(.3,.6);diya(-1.75,1.8,.32,1.3);
 const heap=add(new THREE.SphereGeometry(.42,40,20,0,PI*2,0,PI/2),mat('#141218'),.02,.0,1.05);heap.scale.set(1.15,.24,.85);
 const a=await person('abba');a.put(.0,1.2,PI);a.turn('Neck',Y,PI*.35);a.turn('Head',Y,PI*.65);
 for(const k of Object.values(a.meshes)){k.material=k.material.clone();k.material.color.set(/head/.test(k.material.name)?'#d4ead4':'#d8d0dc');}
 heap.visible=true;{const g=heap.geometry=heap.geometry.clone(),q=g.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),z=q.getZ(i),k=1+.07*Math.sin(Math.atan2(z,x)*5)+.05*Math.sin(x*31+z*23);q.setXYZ(i,x*k,q.getY(i)*(1+.5*Math.sin(x*27)*Math.sin(z*19)),z*k);}g.computeVertexNormals();}heap.position.set(.45,0,1.5);heap.scale.set(1,.3,.75);const eye=new THREE.MeshBasicMaterial({color:'#ff1a10'});for(const s of['LEye','REye']){const p=a.wp(s);const b=add(new THREE.SphereGeometry(.01,10,10),eye,p.x,p.y,p.z+.02);a.bones.Head.attach(b);}
 a.face({39:1,15:1,16:1,35:1,36:1,60:1,61:1});a.yaw=0;hair(a,1.15);a.yaw=PI;for(const[s,k]of[['L',-1],['R',1]]){a.aim(s+'_UpperArm',s+'_Forearm',V(k*.55,-.8,-.15));a.aim(s+'_Forearm',s+'_Hand',V(k*.3,-1,.15));}
 
 key(.1,.9,2.3,'#c8ffd8',2.2);key(-.9,1.8,2.0,'#a0c0ff',2.0);key(.9,1.9,.5,'#a0c0ff',2.4);return {pos:[.35,1.45,4.5],at:[0,.78,1.2],fov:36};};
F['8b']=async()=>{room();lights(.5,.8);diya(-1.75,1.8,.32,1.6);diya(1.75,.45,.6,1.2);trunk(1.75,.55);
 const ali=await person('ali');ali.put(0,1.55,0);ali.face({44:1,45:1,17:1,23:.6,24:.6,39:.6});ali.turn('Head',V(1,0,0),.12);ali.hand('L',V(.07,.8,1.7),V(1,-1,0),V(-.5,.9,0));ali.hand('R',V(-.07,.8,1.7),V(-1,-1,0),V(.5,.9,0));
 for(const k of[-1,1]){const a=await person('ami');a.put(k*.72,1.5,-k*.28);const hand=k<0?'L':'R';const t=V(k*.42,1.02,1.78);a.hand(hand,t,V(k*.3,-1,.1),V(-k*.3,.5,.8));
   const b=add(new THREE.SphereGeometry(.028,16,12),new THREE.MeshStandardMaterial({color:'#8a0006',roughness:.15,emissive:'#3a0002'}),0,0,0);a.holder.updateMatrixWorld(true);b.position.copy(a.wp(hand+'_Hand').lerp(a.wp(hand+'_Finger2'),.6)).add(V(0,0,.028));b.scale.set(1,1.3,.35);
   for(let i=1;i<4;i++){const d=add(new THREE.SphereGeometry(.008,8,8),b.material,b.position.x+(rnd()-.5)*.03,b.position.y-i*.07,b.position.z);d.scale.y=1.8;}
   a.turn('Head',V(1,0,0),.08);a.face({58:.3,59:.3,39:.35,35:.3,36:.3});}
 key(0,1.6,3.0,'#c9b0a0',.9);key(0,.3,2.4,'#ff5030',.6);return {pos:[0,1.15,4.1],at:[0,.95,1.4],fov:34};};
F['0a']=async()=>{await village();return {pos:[.4,1.6,6.6],at:[-.3,1.25,-.5],fov:50};};
F['slit']=async()=>{room();lights(.9,.9);const a=await person('abba');a.put(0,1.2,0);const c=a.wp('Spine2');a.hand('R',c.clone().add(V(-.02,-.08,.34)),V(-.8,-1,-.2),V(.3,0,1));shawl(S,a,{arm:'R',color:'#201d27'});key(.6,1.6,2.8,'#ffd8b0',1.6);return {pos:[.25,1.2,3.6],at:[0,1.0,1.2],fov:34};};

// ---------- new shots for story version 2
function curl(P,s,list,amt=1.35){P.holder.updateMatrixWorld(true);for(const f of list){const h=P.wp(s+'_Hand'),palm=P.wp(s+'_Finger1').sub(h).cross(P.wp(s+'_Finger4').sub(h)).multiplyScalar(s==='R'?1:-1).normalize();
 for(const seg of['','1','2']){const b=s+'_Finger'+f+seg,dir=P.wp(s+'_Finger'+f+'2').sub(P.wp(s+'_Finger'+f)).normalize(),axis=dir.cross(palm).normalize();if(axis.lengthSq()<.5)continue;P.turn(b,axis,f===0?amt*.45:amt);}}}
function palmTo(P,s,n){P.holder.updateMatrixWorld(true);const h=P.wp(s+'_Hand'),palm=P.wp(s+'_Finger1').sub(h).cross(P.wp(s+'_Finger4').sub(h)).multiplyScalar(s==='R'?1:-1),ax=P.wp(s+'_Finger2').sub(h).normalize(),a=palm.addScaledVector(ax,-palm.dot(ax)).normalize(),b=n.clone().addScaledVector(ax,-n.dot(ax)).normalize();P.turn(s+'_Hand',ax,Math.atan2(a.clone().cross(b).dot(ax),a.dot(b)));}
F.pov=async()=>{room();lights(.5,.9);diya(-.7,1.35,.55,2.0);const me=await person('mehar');me.put(0,1.5,PI);
 me.hand('L',V(-.1,1.2,1.14),V(-1,-.8,.2),V(0,1,-.25));me.hand('R',V(.13,1.1,1.14),V(1,-.8,.2),V(-.35,1,-.3));palmTo(me,'L',V(0,0,1));palmTo(me,'R',V(0,0,1));
 curl(me,'L',[0,3,4]);curl(me,'R',[1,2,3,4],1.0);const e=me.wp('LEye').y;me.bones.Head.scale.setScalar(.001);key(.3,1.6,1.8,'#ffc890',1.2);
 return {pos:[.02,e-.02,1.6],at:[-.03,1.2,.9],fov:48,push:.1};};
F.face=async()=>{room();lights(.3,.5);diya(-.9,1.25,.9,1.4);const me=await person('mehar');me.put(0,1.4,0);me.face({35:1,36:1,17:1,39:.35});const h=me.wp('Head');key(-.6,h.y,2.3,'#7fa8ff',1.6);key(.7,h.y-.2,2.0,'#ff9a50',.8);
 return {pos:[.04,h.y+.02,h.z+.78],at:[0,h.y+.02,h.z],fov:30,push:.14};};
async function witch(who,col){const a=await person(who);for(const k of Object.values(a.meshes)){k.material=k.material.clone();if(/head/.test(k.material.name)){k.material.color.set('#b9d6c4');k.material.emissive=new THREE.Color('#0c1c14');}}a.face({39:1,15:1,16:1,35:1,36:1,44:1,45:1,60:1,61:1});return a;}
function redEyes(a,r=.008){const m=new THREE.MeshBasicMaterial({color:'#ff2414'});for(const n of['LEye','REye']){const p=a.wp(n),f=a.dir(0,0,.02),b=add(new THREE.SphereGeometry(r,10,10),m,p.x+f.x,p.y,p.z+f.z);a.bones.Head.attach(b);}}
F.crawl=async()=>{await village();const a=await witch('c2');a.put(0,4.2,0,0);
 a.turn('Spine',V(1,0,0),1.35);a.turn('Head',V(1,0,0),-1.25);a.holder.position.y-=.45;a.holder.updateMatrixWorld(true);
 for(const[n,k]of[['L',1],['R',-1]]){a.hand(n,V(k*.34,.05,a.wp('Head').z+.05),V(k,.7,-.2),V(k*.1,0,1));a.aim(n+'_Thigh',n+'_Calf',V(k*.45,-.25,.5));a.aim(n+'_Calf',n+'_Foot',V(0,-.1,-1));}
 redEyes(a);hair(a,.7);const h=a.wp('Head');key(.4,h.y-.2,h.z+.7,'#c8ffd8',2.0);key(-.8,h.y+.6,h.z-.3,'#7090ff',2.5);
 return {pos:[.06,h.y-.12,h.z+.95],at:[0,h.y-.02,h.z],fov:44,push:.24,roll:-.08,shake:[[0,.06,.6]]};};
F.latch=async()=>{room();lights(.5,.6);diya(.95,1.25,.35,1.9);trunk(.35,.45);return {pos:[.75,1.45,1.35],at:[.32,1.12,0],fov:36,push:.12};};
F.scar=async()=>{room();lights(.35,.4);diya(-.55,1.0,1.6,2.0);const a=await person('ami');a.put(0,1.2,0);a.hand('R',V(-.06,1.1,1.55),V(-1,-.8,0),V(.25,1,.15));palmTo(a,'R',V(0,0,1));curl(a,'R',[1,2,3,4],.18);
 a.holder.updateMatrixWorld(true);const c=a.wp('R_Hand').lerp(a.wp('R_Finger2'),.62),m=new THREE.MeshStandardMaterial({color:'#5e0a0c',roughness:.25,emissive:'#240002'});
 for(let i=0;i<14;i++){const t=i/14*PI*2,d=add(new THREE.SphereGeometry(.0028,8,8),m,c.x+Math.cos(t)*.024,c.y+Math.sin(t)*.016+(Math.sin(t)>0?.005:-.005),c.z+.022);d.scale.z=.4;}
 key(.3,1.2,2.2,'#ffd0b0',.9);return {pos:[c.x+.08,c.y+.03,c.z+.5],at:[c.x,c.y,c.z],fov:34,push:.12};};
F.crack=async()=>{floor();lights(.15,.4);const a=await witch('c1');a.put(0,-.3,0);redEyes(a,.006);const h=a.wp('LEye').clone().lerp(a.wp('REye'),.5);
 for(const k of Object.values(a.meshes))if(!/head/.test(k.material.name))k.material.color.set('#161018');const w=wood();for(const k of[-1,1])box(1.2,1.6,.05,w,h.x+k*.648,h.y,h.z+.2);key(h.x,h.y-.15,h.z+.12,'#8fb0ff',.5);
 return {pos:[h.x,h.y,h.z+.62],at:[h.x,h.y,h.z],fov:30,push:.2};};
F.upside=async()=>{room();lights(.35,.6);diya(-1.75,1.8,.32,1.6);const me=await person('mehar');me.put(-.3,1.75,.05);me.face({35:1,36:1,17:1,39:.5});me.hand('L',V(.1,1.0,2.0),null,V(-.6,.6,.2));
 const a=await witch('c3');a.put(.12,.55,0);shawl(S,a,{color:'#1c1822',hem:'#4a4452'});redEyes(a,.011);
 S.updateMatrixWorld(true);const cloth=S.children.filter(o=>o.isGroup&&o!==a.holder).pop(),g=new THREE.Group();g.position.set(.12,a.H*.5,.55);S.add(g);g.updateMatrixWorld(true);g.attach(a.holder);g.attach(cloth);g.rotation.z=PI;g.position.y=2.05;g.position.x=.6;g.position.z=.95;
 S.updateMatrixWorld(true);const h=a.wp('Head'),hm=mat('#060507',{roughness:.35});for(let i=0;i<260;i++){const an=rnd()*PI*2;if(Math.cos(an)>.45)continue;const l=.35+rnd()*.35,t=add(new THREE.CylinderGeometry(.0015,.004,l,4),hm,h.x+Math.sin(an)*.105,h.y-l/2-.02,h.z+Math.cos(an)*.09);t.rotation.z=(rnd()-.5)*.1;}
 key(.5,1.2,1.6,'#9ab8ff',1.6);key(-.5,1.6,2.4,'#ffb070',.9);return {pos:[.05,1.25,3.5],at:[.04,1.45,.9],fov:40,push:.1,roll:.1};};
F.feet=async()=>{floor();walls();door(0);indoor();lights(.6,1.0,'#dfe8ff');diya(-.95,.05,1.5,2.0);
 const a=await person('ami');a.put(-.38,1.3,0);const b=await person('ami',{backFeet:true});b.put(.38,1.3,0);key(0,.5,2.4,'#ffe0c0',1.2);
 return {pos:[.0,.42,2.75],at:[0,.2,1.3],fov:36,push:.16};};
window.frame=async(id,f,t)=>{Object.assign(files,f);seed=7+id.charCodeAt(0)*31+id.charCodeAt(1);S=new THREE.Scene();S.background=new THREE.Color('#0b1024');S.fog=id==='0a'||id==='crawl'?new THREE.Fog('#18213f',9,30):new THREE.Fog('#0b1024',5,13);if(id==='0a'||id==='crawl')S.background=new THREE.Color('#18213f');
 const c=await F[id](t),cam=new THREE.PerspectiveCamera(c.fov,16/9,.05,60);if(t===undefined){cam.position.set(...c.pos);cam.lookAt(...c.at);}else camAt(cam,c,t,c.D??4);await new Promise(z=>setTimeout(z,60));r.render(S,cam);return true;};
for(const b of[false,true])F['t'+(b?1:0)]=async()=>{floor();lights(.8,1.2,'#ffffff');const a=await person('abba',{backFeet:b});a.put(0,0,0);return {pos:[1.6,.45,0],at:[0,.12,0],fov:26};};

// ---------- scene 1: the village at night, full of chudails
async function village(){S.add(new THREE.HemisphereLight('#8fa6e8','#4a3a30',1.25));const d=new THREE.DirectionalLight('#a9c2ff',1.5);d.position.set(-5,9,4);d.castShadow=true;d.shadow.mapSize.set(2048,2048);Object.assign(d.shadow.camera,{left:-10,right:10,top:10,bottom:-10});d.shadow.bias=-.001;S.add(d);
 const gr=add(new THREE.PlaneGeometry(60,60),mat('#ffffff',{map:tex('#4c3a2c',2600,'#241a12','#6e5844',12,12),roughness:.7}));gr.rotation.x=-PI/2;gr.castShadow=false;
 const moon=add(new THREE.SphereGeometry(.8,32,20),new THREE.MeshBasicMaterial({color:'#eef2ff',fog:false}),-6,9,-18);moon.castShadow=false;
 for(let i=0;i<260;i++){const q=add(new THREE.SphereGeometry(.025,4,4),new THREE.MeshBasicMaterial({color:'#dfe6ff',fog:false}),(rnd()-.5)*48,4+rnd()*14,-22);q.castShadow=false;}
 const house=(x,z,w,h,ry,c,lit)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;S.add(g);const m=mat('#ffffff',{map:tex(c,900,'#4a3424','#a98a68',2,1)});box(w,h,1.6,m,0,h/2,0,g);box(w+.16,.14,1.76,mat('#4a3426'),0,h+.05,0,g);for(let k=-w/2+.15;k<w/2;k+=.34){box(.16,.16,.14,m,k,h+.2,.8,g);const b=cyl(.04,.04,.22,wood(),k,h-.14,.86,g);b.rotation.x=PI/2;}
  box(.7,1.45,.06,wood(),-w*.18,.73,.82,g);box(.84,.1,.12,wood(),-w*.18,1.5,.83,g);box(.46,.46,.04,lit?new THREE.MeshBasicMaterial({color:'#ffb45a'}):mat('#0c0a10'),w*.25,1.25,.81,g);for(const k of[-.1,.1])box(.025,.46,.03,iron(),w*.25+k,1.25,.84,g);return g;};
 house(-4.6,-.6,2.6,2.3,.62,'#8a6c4e',false);house(4.6,-.8,2.8,2.5,-.62,'#96765a',true);house(-2.5,-4.6,2.4,2.1,.1,'#7e624a',true);house(1.3,-5.4,2.8,2.7,-.05,'#8c7056',false);house(5.0,-5.2,2.4,2.0,-.2,'#80644a',false);house(-6.4,-5,2.6,2.6,.3,'#86694f',false);
 for(const[x,z]of[[-5.8,2.4],[3.4,-3.3],[-.6,-8]]){const bark=mat('#1d130d');cyl(.09,.19,2.6,bark,x,1.3,z);for(let i=0;i<9;i++){const l=.6+rnd()*.9,b=cyl(.015,.05,l,bark,0,0,0),a=rnd()*PI*2,t=.5+rnd()*.7,dir=V(Math.sin(a)*Math.sin(t),Math.cos(t),Math.cos(a)*Math.sin(t));b.quaternion.setFromUnitVectors(Y,dir);b.position.set(x,2.2+rnd()*.4,z).addScaledVector(dir,l/2);}}
 const stone=mat('#6b6258');const well=add(new THREE.CylinderGeometry(.6,.66,.62,28,1,true),mat('#6b6258',{side:THREE.DoubleSide}),-2.3,.31,.2);add(new THREE.TorusGeometry(.6,.07,10,28),stone,-2.3,.62,.2).rotation.x=PI/2;for(const k of[-.62,.62])box(.08,1.5,.08,wood(),-2.3+k,.75,.2);box(1.4,.08,.08,wood(),-2.3,1.48,.2);
 charpai(2.5,1.0,.4);matka(3.3,.5,1.3);matka(3.0,.2,1);
 for(const[x,z]of[[3.2,.0],[-3.4,.9],[.2,-4.2]]){diya(x,.6,z,3);box(.06,.6,.06,wood(),x,.3,z);}
 const eyes=a=>{const m=new THREE.MeshBasicMaterial({color:'#ff2414',fog:false});for(const n of['LEye','REye']){const p=a.wp(n),f=a.dir(0,0,.02),b=add(new THREE.SphereGeometry(.012,8,8),m,p.x+f.x,p.y,p.z+f.z);a.bones.Head.attach(b);}};
 const list=[['c1',-1.0,1.6,.25,0,'#cfcabd'],['c2',1.15,.6,-.35,0,'#2a2630'],['c3',-3.1,-1.3,.6,0,'#bdb6a8'],['c1',.3,-2.5,0,0,'#221d28'],['c2',-4.3,.05,.6,2.45,'#d6d0c2'],['c3',2.7,-3.6,-.4,0,'#c4beb0'],['c1',4.3,-.3,-.8,2.62,'#1c1822']];
 for(let i=0;i<list.length;i++){const[w,x,z,yaw,y,col]=list[i],a=await person(w);a.put(x,z,yaw,y);a.turn('Head',V(0,0,1),(i%2?1:-1)*(.25+.1*(i%3)));a.turn('Head',V(1,0,0),.18);
  for(const k of Object.values(a.meshes)){k.material=k.material.clone();if(/head/.test(k.material.name)){k.material.color.set('#b9d6c4');k.material.emissive=new THREE.Color('#0c1c14');}}
  a.face({39:i%2?.8:.25,15:1,16:1,35:1,36:1,44:1,45:1});shawl(S,a,{color:col,hem:'#5a5560'});eyes(a);}}

// ================= the change: Abba turns into the snake churail (a moving scene) =================
import {loadNaag} from './naag.js';
let X;
const NOISE=`float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
// burn one body away and the other one in, along the same noise, from the feet upwards
function burns(root,uni,invert){const seen=new Set();root.traverse(o=>{if(!o.material||o.isSprite)return;o.material=o.material.clone();const m=o.material;if(seen.has(m))return;seen.add(m);
 m.onBeforeCompile=sh=>{sh.uniforms.uP=uni;sh.vertexShader='varying vec3 vW;\n'+sh.vertexShader.replace('#include <project_vertex>','vW=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>');
  sh.fragmentShader='uniform float uP;varying vec3 vW;\n'+NOISE+'\n'+sh.fragmentShader.replace('#include <dithering_fragment>',`#include <dithering_fragment>
  float n=vn(vW*11.)*.45+vn(vW*31.)*.15+clamp(vW.y/2.,0.,1.)*.4;float d=n-(uP*1.2-.1);
  if(${invert?'d>=0.':'d<0.'})discard;float e=1.-smoothstep(0.,.07,abs(d));if(uP>0.&&uP<1.)gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.55,1.,.25),e);`);};
 m.customProgramCacheKey=()=>'burn'+invert+m.type+(!!m.map);m.needsUpdate=true;});}
function puff(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),gr=g.createRadialGradient(64,64,4,64,64,64);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c);}
window.xsetup=async(f,data)=>{Object.assign(files,f);seed=41;S=new THREE.Scene();S.background=new THREE.Color('#0b1024');S.fog=new THREE.Fog('#0b1024',7,17);
 room();const hemi=new THREE.HemisphereLight('#aebfe8','#6a5444',.7);S.add(hemi);const moon=new THREE.DirectionalLight('#aac4ff',.55);moon.position.set(-2,4,3);moon.castShadow=true;Object.assign(moon.shadow.camera,{left:-4,right:4,top:4,bottom:-4});S.add(moon);
 diya(-1.75,1.8,.32,1.8);chulha(1.55,.6);
 box(5.7,3,.2,plaster(),0,1.5,5.1);box(6,.1,5.4,mat('#3a2a1e'),0,3.05,2.5);for(const z of[.8,2.2,3.6])box(5.5,.14,.16,wood(),0,2.93,z);
 const lamps=[];S.traverse(o=>{if(o.isPointLight)lamps.push([o,o.intensity,o.color.clone()]);});
 const me=await person('mehar');me.put(1.05,2.15,-1.95);
 const ab=await person('abba',{backFeet:true});ab.put(-.35,1.6,1.0);
 const cloth=shawl(S,ab),wrap=new THREE.Group();S.add(wrap);wrap.add(cloth);
 const cm=cloth.children[0],base=cm.geometry.attributes.position.array.slice();
 const keep=P=>Object.values(P.bones).map(b=>[b,b.quaternion.clone()]);
 const uni={value:0};for(const k of Object.values(ab.meshes))burns(k,uni,false);burns(cloth,uni,false);
 const nag=await loadNaag(files.crawler);S.add(nag.group);burns(nag.group,uni,true);
 const red=new THREE.MeshBasicMaterial({color:'#ff1608'});
 const eyeA=['LEye','REye'].map(n=>{const p=ab.wp(n),d=ab.dir(0,0,.022),b=add(new THREE.SphereGeometry(.0042,10,10),red,p.x+d.x,p.y,p.z+d.z);ab.bones.Head.attach(b);return b;});
 const skins=Object.values(ab.meshes).filter(k=>/head/.test(k.material.name)).map(k=>[k.material,k.material.color.clone()]);
 // where her hands rest when she is calm, measured once
 me.put(0,0,0);const rest={L:me.wp('L_Hand'),R:me.wp('R_Hand')},headH=me.wp('Head').y,hipH=me.wp('Pelvis').y;me.put(1.05,2.15,-1.95);
 // tears
 const wet=new THREE.MeshStandardMaterial({color:'#a9c4d0',roughness:.02,metalness:.7,emissive:'#1c2a30',transparent:true,opacity:.7});
 const ray=new THREE.Raycaster(),tears=['LEye','REye'].map(n=>{const e=me.wp(n),fw=me.dir(0,0,1),path=[];
  for(let i=0;i<9;i++){const p=e.clone().add(V(0,-.011-i*.0062,0));ray.set(p.clone().addScaledVector(fw,.2),fw.clone().negate());const h=ray.intersectObjects(Object.values(me.meshes).filter(k=>/head/.test(k.material.name)),false)[0];if(h)path.push(me.bones.Head.worldToLocal(h.point.clone().addScaledVector(fw,.0012)));}
  const d=new THREE.Mesh(new THREE.SphereGeometry(.0012,10,10),wet);d.scale.y=3;d.visible=false;me.bones.Head.add(d);const s=me.bones.Head.getWorldScale(V()).x;d.scale.multiplyScalar(1/s);return{d,path};});
 const tx=puff(),smoke=[...Array(110)].map(()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,color:'#0c1409',transparent:true,depthWrite:false,opacity:0}));S.add(s);return{s,a:rnd()*PI*2,r:.28+rnd()*.55,h:rnd()*1.9,v:.25+rnd()*.5,d:rnd()};});
 const sparks=[...Array(220)].map(()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.005+rnd()*.006,6,6),new THREE.MeshBasicMaterial({color:rnd()<.5?'#b6ff4a':'#ffb13a'}));S.add(m);return{m,a:rnd()*PI*2,r:.2+rnd()*.5,h:rnd()*1.8,v:.3+rnd()*.9,d:rnd()};});
 const glow=new THREE.PointLight('#7dff3c',0,4,1.5);S.add(glow);const face=new THREE.PointLight('#c8ffd8',0,2.5,1.5);S.add(face);
 const fill=new THREE.PointLight('#ffd9b0',0,2,1.5);S.add(fill);const bolt=new THREE.DirectionalLight('#cfe0ff',0);bolt.position.set(3,4,4);S.add(bolt);
 X={data,me,ab,nag,cm,base,wrap,uni,eyeA,skins,smoke,sparks,glow,face,fill,bolt,hemi,lamps,rest,headH,hipH,tears,poses:[keep(me),keep(ab)],cam:new THREE.PerspectiveCamera(35,16/9,.03,60)};return true;};

window.xstep=async(t)=>{const{data,me,ab,nag,uni,cam}=X,B=data.beats,C=data.change;
 const sm=(a,b)=>THREE.MathUtils.smoothstep(t,a,b),lerp=THREE.MathUtils.lerp,clamp=THREE.MathUtils.clamp,f15=Math.floor(t*15);
 const say=w=>Math.min(1,(data.env[w][f15]??0)*2.4),noise=(s,q=1)=>Math.sin(t*13.1*q+s)*.6+Math.sin(t*29.7*q+s*2.7)*.4;
 for(const p of X.poses)for(const[b,q]of p)b.quaternion.copy(q);
 // ---- beats
 const q=B.q[0],saw=B.saw[0],wait=B.wait[0],no=B.no[0],nah=B.nah[0],face=B.face[0],real=B.real[0],ammi=B.ammi[0],mom=B.mom[0],beg=B.beg[0],mine=B.mine[0],end=B.end[0];
 const burn=sm(C+.3,face-.6),rear=sm(C+.9,face-.1);
 // ---- where Abba stands (he moves closer only between shots)
 const ax=t<wait?-.35:-.02,az=t<wait?1.6:1.72,adx=ax+.35,adz=az-1.6;
 // ---- where Mehar is: step back, stumble, fall, drag herself to the wall
 const s1=sm(B.q[1]-1.3,B.q[1]-.4),s2=sm(no+.9,no+1.8),fall=sm(C+.55,C+1.05),crawl1=sm(face+1.0,face+2.4),crawl2=sm(ammi+.2,ammi+1.8);
 const mx=1.05+.22*s1+.28*s2+.3*fall+.22*crawl1+.14*crawl2,mz=2.15+.08*s1+.11*s2+.12*fall+.09*crawl1+.06*crawl2;
 const foe=burn>.5?V(nag.group.position.x||ax,0,nag.group.position.z||az):V(ax,0,az);
 const yaw=Math.atan2(foe.x-mx,foe.z-mz);
 const step=Math.max(Math.sin(PI*s1),Math.sin(PI*s2));
 me.put(mx,mz,yaw);
 // ---- how afraid she is
 const fear=clamp(sm(.2,1.2)*.6+.25*sm(q+2,q+4)+.2*sm(C,C+.4),0,1),panic=sm(C,C+.3),cry=clamp(sm(wait+2,no)+0,0,1);
 const shield=Math.max(sm(C+.15,C+.5)*(1-sm(face+1.2,face+2)),sm(real+3.2,real+3.6)*(1-sm(ammi-.1,ammi+.3)),sm(end-.1,end+.2));
 const mouthH=Math.max(sm(q+.1,q+.8)*(1-sm(B.q[1]-2.4,B.q[1]-1.8)),sm(wait+1.5,wait+2.4)*(1-sm(no-.2,no+.4)),sm(mom+3.4,mom+4.0)*(1-sm(beg+1,beg+1.6)))*(1-shield);
 const clutch=Math.max(sm(B.q[1]-2.2,B.q[1]-1.6)*(1-sm(wait+1.2,wait+2)),sm(face+2.4,face+3)*(1-sm(real+3,real+3.3)))*(1-shield)*(1-mouthH)*(1-fall*.0);
 const push=sm(no+1.0,no+1.6)*(1-sm(nah+.6,nah+1.4))+sm(beg+1.6,beg+2.2)*(1-sm(end-.3,end));
 const down=fall;               // sitting on the floor
 // body: breathing, trembling, leaning away, curling up
 const breath=Math.sin(t*(3+6*fear))*(.012+.02*fear),sob=cry*Math.max(0,Math.sin(t*9.5))*.03*(t>no?1:.4);
 const side=me.dir(1,0,0),fw=me.dir(0,0,1),up=V(0,1,0);
 // standing -> sitting on the floor
 const hipY=lerp(X.hipH,.135,down);me.holder.position.y=hipY-X.hipH-.02*step;me.holder.updateMatrixWorld(true);
 for(const[s,k,ph]of[['L',1,0],['R',-1,1]]){
  const sw=step*Math.sin(t*9+ph*PI),kick=down*Math.max(0,Math.sin(t*5+ph*PI))*(sm(face+1,face+1.4)*(1-crawl1)+sm(ammi+.2,ammi+.6)*(1-crawl2));
  const th=me.dir(k*.04,-1,.06*fear-.25*Math.max(0,sw)).lerp(me.dir(k*.22,.30+.25*kick,.93),down),ca=me.dir(0,-1,-.02+.35*Math.max(0,sw)).lerp(me.dir(-k*.06,-.62+.1*kick,.55-.3*kick),down);
  me.aim(s+'_Thigh',s+'_Calf',th.normalize());me.aim(s+'_Calf',s+'_Foot',ca.normalize());me.aim(s+'_Foot',s+'_Toe0',me.dir(0,lerp(-.45,.1,down),1));}
 me.turn('Spine',side,breath-.06*fear*(1-down)-.30*down+.22*shield+sob+.02*noise(1,.5)*fear);me.turn('Spine1',side,.05*shield+sob);
 me.turn('Spine',fw,.012*noise(4)*fear);
 // head: eyes to his feet, up to his face, shaking "no", flinching away
 const lookDown=sm(.4,1.0)*(1-sm(q+2.6,q+3.2)),shake=(sm(no,no+.3)*(1-sm(no+2.2,no+2.6))+sm(beg,beg+.3)*(1-sm(beg+1.2,beg+1.6)))*Math.sin(t*12)*.32;
 const hp0=me.wp('Head'),target=burn>.6?nag.head.getWorldPosition(V()):ab.wp('Head'),pitch=clamp(Math.atan2(target.y-hp0.y,Math.hypot(target.x-hp0.x,target.z-hp0.z)),-.5,.6);
 me.turn('Head',side,-pitch*.6*(1-lookDown)+.34*lookDown+.22*down+.2*shield+.015*noise(2)*fear);
 me.turn('Head',up,shake-.5*shield*(t>C&&t<face+2?1:0)+(t>ammi&&t<mom-.2?-.4*sm(ammi,ammi+.3):0)+.012*noise(5)*fear);
 me.turn('Head',fw,.14*cry*Math.sin(t*1.3)+.18*sm(mine-.3,mine));
 // hands: blend of places
 const head=me.wp('Head'),chest=me.wp('Spine2'),hips=me.wp('Pelvis');
 for(const[s,k,n]of[['L',1,0],['R',-1,7]]){
  const at=(o,x,y,z)=>o.clone().addScaledVector(side,x*k).addScaledVector(up,y).addScaledVector(fw,z);
  const base=X.rest[s].clone().applyAxisAngle(Y,yaw).add(V(mx,me.holder.position.y,mz));
  const floor=at(hips,.24,0,-.22);floor.y=.04;
  const w=base.clone().lerp(floor,down);
  w.lerp(at(head,.05,-.085,.14),mouthH);w.lerp(at(chest,.045,.02,.17),clutch);w.lerp(at(chest,.13,.06,.36),push);w.lerp(at(head,.11,-.07,.27),shield);
  w.x+=.006*noise(n)*fear;w.y+=.006*noise(n+3)*fear;w.x=Math.min(w.x,2.56);
  const up1=Math.max(mouthH,clutch,push,shield);
  const pole=me.dir(k*lerp(.8,.55,up1),lerp(-.6,-.9,up1),lerp(-.4,-.15,up1));if(down>.5&&up1<.5)pole.copy(me.dir(k*.7,.2,-.6));
  const fingers=up1>.3?V(0,1,0).addScaledVector(side,-k*.25*(mouthH+clutch)).addScaledVector(fw,.1):down>.5?fw.clone().addScaledVector(side,k*.5).addScaledVector(up,-.15):null;
  me.hand(s,w,pole,fingers);
  if(push>.3||shield>.3)palmTo(me,s,fw);else if(mouthH>.3||clutch>.3)palmTo(me,s,fw.clone().negate());else if(down>.5)palmTo(me,s,V(0,-1,0));
  curl(me,s,[1,2,3,4],mouthH>.3?.35:clutch>.3?1.0:push>.3||shield>.3?.12:down>.5?.1:.25+.55*fear);
 }
 // face: ARKit shape n is morph 14+n. brows 15-19, squint 33-34, wide 35-36, jaw 39, frown 44-45, stretch 60-61
 const w={},ak=(n,v)=>{w[14+n]=clamp((w[14+n]||0)+v,0,1);};const both=(n,v)=>{ak(n,v);ak(n+1,v);};
 ak(3,.9*fear);both(4,.5*fear);both(21,fear*(1-.6*cry*(t<C?1:0)));both(46,.8*panic+.25*fear);both(34,.25*fear);
 if(lookDown>0){both(11,.8*lookDown);}                                   // eyes drop to his feet
 both(30,.8*cry*(1-.65*panic));ak(42,.6*cry);both(19,.2*cry);both(7,.25*cry);both(48,.4*panic);both(50,.25*panic);
 const talk=say('M');ak(25,.12*fear+panic*(.24+.08*Math.sin(t*7))+.75*talk+.35*panic*(1-sm(face+2,face+3))+.1*Math.max(0,Math.sin(t*6))*fear);if(talk>.1)w[10]=talk*.6;
 const blink=((t%2.6)<.12&&t<C)?1:0,squeeze=Math.max(sm(C+.6,C+.8)*(1-sm(C+1.5,C+1.8)),0,cry*((t%3.7)<.18?.8:0));
 both(9,Math.max(blink,squeeze));if(squeeze>.5){both(19,.8);both(7,.7);}
 me.face(w);
 X.tears.forEach(({d,path},i)=>{const s=wait+2.6+i*1.1;d.visible=false;if(!d.visible)return;const u=clamp(((t-s)*.45)%1.6,0,1)*(path.length-1),a=Math.floor(u),b=Math.min(a+1,path.length-1);d.position.lerpVectors(path[a],path[b],u-a);});
 // ---- Abba: too calm, a smile that grows, then breaks
 ab.put(ax,az,Math.atan2(mx-ax,mz-az)*(t<C?1:0)+1.2*(t<C?0:1));X.wrap.position.set(adx,0,adz);
 const yk=ab.yaw-1.0;X.wrap.rotation.y=yk;X.wrap.position.set(ax-(-.35*Math.cos(yk)+1.6*Math.sin(yk)),0,az-(.35*Math.sin(yk)+1.6*Math.cos(yk)));
 const pre=sm(nah+.6,C+.8),smile=sm(saw-.5,saw+1.2),jerk=sm(C,C+.3)*Math.sin(t*37);
 ab.turn('Head',V(0,0,1),.34*sm(saw,saw+1.4)*(1-sm(wait+2,wait+3))-.3*sm(wait+2.6,wait+3.4)+.3*pre+.18*jerk);
 ab.turn('Head',V(1,0,0),.16*sm(wait,wait+1)+.1*jerk-.35*sm(C+.1,C+.7));ab.turn('Spine',V(1,0,0),.12*sm(wait+2.6,wait+3.6)*(1-pre)+.07*Math.sin(t*31)*sm(C,C+.4));
 const a={},aa=(n,v)=>{a[14+n]=clamp((a[14+n]||0)+v,0,1);};
 aa(44,smile*.9);aa(45,smile*(t>wait+2?.95:.55));aa(5,.7*smile*(1-pre));aa(2,.5*smile);aa(19,.35*smile);aa(20,.35*smile);aa(25,say('B')*.55+.8*sm(C,C+.5));
 aa(21,.7*sm(wait+2.6,wait+3.2)+pre);aa(22,.7*sm(wait+2.6,wait+3.2)+pre);aa(1,pre);aa(2,pre);aa(50,pre);aa(51,pre);if(say('B')>.1)a[10]=say('B')*.5;
 const ab_blink=(t>B.no[1]&&t<B.no[1]+.3)?1:0;aa(9,ab_blink);aa(10,ab_blink);ab.face(a);
 for(const b of X.eyeA)b.scale.setScalar(Math.max(.001,sm(nah+.5,nah+1.2)));
 for(const[m,c]of X.skins)m.color.copy(c).lerp(new THREE.Color('#8aa08c'),pre);
 uni.value=burn;nag.group.visible=burn>0;for(const o of[...Object.values(ab.meshes),...X.cm.parent.children])o.castShadow=burn<.6;
 // ---- the churail: rears up, laughs, creeps closer, strikes
 const creep=sm(face+1.5,real+1)*.35+sm(mom,mom+5)*.3+sm(mine-.6,mine)*.18,strike=sm(B.real[1]-.45,B.real[1]-.2)*(1-sm(ammi+.3,ammi+.9))+sm(end-.05,end+.2);
 const na=V(-.02,0,1.72),dirv=V(2.0-na.x,0,2.48-na.z).normalize();
 nag.place(na.x,na.z,Math.atan2(dirv.x,dirv.z));nag.group.position.addScaledVector(dirv,creep+strike*.28);
 const laughing=(t>B.real[1]-2.4&&t<B.real[1])?say('C'):0,twitch=((t*1.3)%2.7<.18&&t>face&&t<mine-.5)?Math.sin(t*60)*.5:0;
 nag.pose(t,rear,strike*.5+sm(real,real+.5)*(1-sm(ammi,ammi+.5))*.35,twitch+.25*Math.sin(t*2.2)*sm(mom,mom+1)*(1-sm(mine-.8,mine-.3)),Math.max(say('C'),strike),sm(mine-1.0,mine-.5),laughing);
 nag.group.updateMatrixWorld(true);nag.group.position.y-=Math.min(...nag.verts(3).map(v=>v.y))-.006;nag.group.updateMatrixWorld(true);
 // ---- shawl whips, smoke, sparks, lights
 const p=X.cm.geometry.attributes.position,wv=sm(nah+1,C+.6);for(let i=0;i<p.count;i++){const x=X.base[i*3],y=X.base[i*3+1],z=X.base[i*3+2],dx=x+.35,dz=z-1.6,r0=Math.hypot(dx,dz)||1,k=wv*Math.max(0,1.45-y)*.12*(1+Math.sin(y*11-t*10+Math.atan2(dz,dx)*5));p.setXYZ(i,x+dx/r0*k,y,z+dz/r0*k);}p.needsUpdate=true;
 const storm=sm(C,C+.5),gone=1-.6*sm(face+1,face+3);
 for(const s of X.smoke){const u=(s.d+t*s.v*.5)%1,an=s.a+t*1.8,rr=s.r*(1+u*.5);s.s.position.set(ax+Math.cos(an)*rr,u*2.0,az+Math.sin(an)*rr);s.s.scale.setScalar(.25+u*.5);s.s.material.opacity=(.45*storm*(rear<1?1:gone*.35)+.08*sm(nah,C))*(1-u);}
 for(const s of X.sparks){const u=(s.d+t*s.v*.7)%1,an=s.a+t*2.8;s.m.position.set(ax+Math.cos(an)*s.r,u*2.1,az+Math.sin(an)*s.r);s.m.visible=burn>0&&t<face+.3;}
 const flash=Math.max(0,...[saw-.2,C,C+1.3,B.real[1]-.3,ammi-.15,end].map(x=>t>=x&&t<x+.35?(1-(t-x)/.35)*(Math.sin((t-x)*55)>-.3?1:.15):0));
 X.bolt.intensity=flash*2;
 const dread=sm(.5,C);for(const[l,i,c]of X.lamps){const fl=(.12+.4*storm)*Math.sin(t*37+l.position.x*9)*Math.sin(t*13);const out=t>nah+1.4&&t<C&&Math.sin(t*23)>.2?.25:1;l.intensity=Math.max(.05,i*(1+fl)*(1-.35*storm)*out);l.color.copy(c).lerp(new THREE.Color('#57ff9a'),.38*storm);}
 X.hemi.intensity=.75-.2*dread;
 X.glow.position.set(ax+.15,.5,az+.6);X.glow.intensity=2.4*storm*(.8+.2*Math.sin(t*9))*(1-.4*sm(face,face+1));
 const nh=nag.head.getWorldPosition(V());X.face.position.copy(nh).addScaledVector(dirv,.45).add(V(.1,-.2,0));X.face.intensity=.35*rear;
 // ---- camera
 const mh=me.wp('Head'),nhi=nh.clone().add(V(0,.06,0)),ah=ab.wp('Head'),feet=V(ax,.09,az);
 const mf=me.dir(0,0,1),ms=me.dir(1,0,0),af=ab.dir(0,0,1),as=ab.dir(1,0,0),nf=dirv,ns=V(nf.z,0,-nf.x);
 const rel=(o,f,sd,d,x,y)=>o.clone().addScaledVector(f,d).addScaledVector(sd,x).add(V(0,y,0));
 mh.y+=.05;const pov=mh.clone().addScaledVector(mf,.2);const S_=[];const shot=(t0,fn)=>S_.push([t0,fn]);
 // u 0..1 through the shot, e = eased, c = crash zoom
 shot(0,(u,e)=>{const k=THREE.MathUtils.smoothstep(u,.45,.95);return{pos:rel(feet,af,as,.05,-.85-.75*k,.04+.9*k),at:rel(feet,af,as,-.03,0,.02).lerp(ah.clone().add(V(0,-.2,0)),k),fov:30+8*k,roll:.1-.06*k,hand:1};});
 shot(q+.7,(u,e)=>({pos:rel(mh,mf,ms,.62-.12*e,.1,-.04),at:rel(mh,mf,ms,0,0,-.01),fov:30-6*e,roll:-.05,hand:1.6}));                             // her face
 shot(q+2.6,(u,e,c)=>({pos:rel(mh,mf,ms,.36,-.03,.0),at:rel(mh,mf,ms,0,0,.005),fov:26-9*c,roll:.08,hand:2}));                                     // eyes
 shot(B.q[1]-2.2,(u,e)=>({pos:rel(mh,mf,ms,-.75,-.38,.18),at:ah,fov:32-3*e,roll:-.1,hand:1.6}));                                                  // over her shoulder
 shot(saw-.25,(u,e,c)=>({pos:rel(ah,af,as,.75-.2*c,.0,-.32),at:rel(ah,af,as,0,0,.03),fov:30,roll:.2*e,hand:1}));                                 // low, his smile
 shot(wait,(u,e)=>({pos:V(lerp(.2,.9,e),.3,lerp(3.9,3.5,e)),at:V(.45,.9,1.9),fov:44,roll:.06,hand:1}));                                          // two of them
 shot(wait+2.7,(u,e)=>({pos:rel(ah,af,as,.55-.14*e,.03,.02),at:rel(ah,af,as,0,0,.04),fov:25,roll:-.12,hand:1.4,shake:.3*e}));                  // close: eyes open wide
 shot(no-.2,(u,e)=>({pos:rel(mh,mf,ms,.85-.3*e,-.28,.05),at:rel(mh,mf,ms,0,0,-.08),fov:32,roll:.1,hand:2.4}));                                    // her NO
 shot(nah-.15,(u,e,c)=>({pos:rel(ah,af,as,.5-.12*c,.05,.04),at:rel(ah,af,as,0,0,.06),fov:24,roll:0,hand:.6}));
 shot(nah+1.25,(u,e)=>({pos:rel(mh,mf,ms,.3,.02,.0),at:rel(mh,mf,ms,0,0,0),fov:22-3*e,roll:-.14,hand:2.5}));
 shot(C-.15,(u,e)=>{const an=1.15-1.5*e;return{pos:V(ax+Math.sin(an)*2.3,.45+.5*e,az+Math.cos(an)*2.3),at:V(ax,1.0,az),fov:44,roll:.22-.4*e,hand:1.5,shake:.9*(1-u)};}); // circling the change
 shot(C+.75,(u,e)=>({pos:V(mx-.35,1.75,mz+.55),at:V(mx-.12,.25,mz),fov:44-6*e,roll:-.2+.1*e,hand:2,shake:.4*(1-u)}));                       // from above: she falls
 shot(C+1.7,(u,e)=>({pos:pov,at:nhi.clone().add(V(0,-.45+.4*e,0)),fov:52,roll:.1,hand:2.2}));                                       // her eyes: it rises
 shot(face-.1,(u,e)=>({pos:rel(nhi,nf,ns,1.25-.35*e,.22,-.5),at:rel(nhi,nf,ns,0,0,-.06),fov:36,roll:-.16,hand:1.3}));                              // low monster
 shot(face+1.8,(u,e)=>({pos:rel(mh,mf,ms,.6-.1*e,.14,.12),at:rel(mh,mf,ms,0,0,-.05),fov:32,roll:.09,hand:2.6}));
 shot(real-.1,(u,e,c)=>({pos:rel(nhi,nf,ns,1.0-.3*e,-.2,.0),at:rel(nhi,nf,ns,0,0,0),fov:34-8*c,roll:.14,hand:1.4}));
 shot(B.real[1]-2.4,(u,e)=>({pos:pov,at:nhi.clone(),fov:40-8*e,roll:-.18+.3*e,hand:2.6,shake:.35}));                                // laughing, seen from her
 shot(B.real[1]-.4,(u,e)=>({pos:pov,at:nhi.clone(),fov:44-10*e,roll:.25,hand:2,shake:1.0*(1-u)}));                                   // lunge
 shot(ammi,(u,e)=>({pos:rel(mh,mf,ms,.8-.2*e,-.34,.1),at:rel(mh,mf,ms,0,0,-.08),fov:32,roll:.12-.2*e,hand:2.8}));                                       // AMMI
 shot(ammi+1.9,(u,e)=>({pos:V(mx-.1,2.35,mz+.6),at:V(mx-.55,.15,mz-.1),fov:50-6*e,roll:.3*e-.15,hand:1}));                                         // ceiling: no one comes
 shot(mom-.15,(u,e)=>({pos:pov,at:nhi.clone(),fov:42-12*e,roll:.05,hand:1.5}));                                    // she creeps at us
 shot(mom+3.1,(u,e)=>({pos:rel(mh,mf,ms,.48-.08*e,-.12,.02),at:rel(mh,mf,ms,0,0,-.02),fov:28,roll:-.1,hand:2.2}));
 shot(beg,(u,e)=>({pos:V(lerp(1.2,1.7,e),.28,3.55),at:V(1.3,.55,2.1),fov:42,roll:-.08,hand:1.6}));
 shot(beg+2.4,(u,e)=>({pos:rel(nhi,nf,ns,.85-.3*e,.12,.02),at:rel(nhi,nf,ns,0,0,-.01),fov:30,roll:.2*e,hand:1}));
 shot(mine-.35,(u,e,c)=>({pos:rel(nhi,nf,ns,.82,.1,.1),at:rel(nhi,nf,ns,0,0,-.02),fov:30-9*c,roll:-.08,hand:.5}));
 shot(end-.05,(u,e)=>({pos:rel(mh,mf,ms,.6-.14*e,.03,-.03),at:rel(mh,mf,ms,0,0,-.045),fov:30,roll:.3*e,hand:4,shake:1}));
 S_.sort((x,y)=>x[0]-y[0]);let i=S_.length-1;while(i&&t<S_[i][0])i--;const t0=S_[i][0],D=(S_[i+1]?.[0]??data.dur)-t0,u=clamp((t-t0)/D,0,1),e=u*u*(3-2*u),c=1-Math.pow(1-clamp((t-t0)/.3,0,1),3);
 const s=S_[i][1](u,e,c),H=s.hand,cp=s.pos.clone(),ca=s.at.clone(),dist=cp.distanceTo(ca);
 // a long line must not sit on one angle: every ~2.7 s punch in, then swing wide
 const parts=Math.ceil(D/3.2),part=Math.min(parts-1,Math.floor((t-t0)/(D/parts)));let zoom=1;
 if(part){const swing=part%2?.22:-.3;zoom=part%2?.76:1.12;s.roll=-s.roll*1.2;const off=cp.clone().sub(ca).applyAxisAngle(Y,swing);cp.copy(ca).add(off);}
 cp.x=clamp(cp.x,-2.5,2.6);cp.y=clamp(cp.y,.08,2.75);cp.z=clamp(cp.z,.15,4.6);
 cp.x+=noise(1,.13)*.006*H*dist;cp.y+=noise(9,.16)*.006*H*dist;ca.x+=noise(4,.11)*.004*H*dist;ca.y+=noise(6,.14)*.004*H*dist;
 const sh=Math.max(s.shake||0,flash*.5);cp.x+=sh*.022*dist*Math.sin(t*71);cp.y+=sh*.022*dist*Math.cos(t*83);
 cam.fov=s.fov*zoom;cam.updateProjectionMatrix();cam.position.copy(cp);cam.up.set(Math.sin(s.roll),Math.cos(s.roll),0);cam.lookAt(ca);
 // soft light on whichever face the camera is near
 X.fill.position.copy(cp).add(V(0,.12,0));X.fill.intensity=cp.distanceTo(mh)<1.1?.22:0;
 const fade=sm(data.dur-.75,data.dur-.45);r.toneMappingExposure=(2.1+flash*.7)*(1-fade)*sm(0,.5);
 r.render(S,cam);return true;};

window.xcheck=async t=>{await window.xstep(t);const v=X.nag.verts(1),boxes=[];
 S.updateMatrixWorld(true);S.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh)return;let q=o;while(q){if(q===X.nag.group)return;q=q.parent;}const b=new THREE.Box3().setFromObject(o),d=b.getSize(new THREE.Vector3());if(b.max.y<.05||Math.max(d.x,d.y,d.z)<.08)return;boxes.push([o.geometry.type,b]);});
 const hit={};for(const p of v)for(const[n,b]of boxes)if(b.containsPoint(p)){const k=n+' '+b.min.toArray().map(a=>a.toFixed(2))+' '+b.max.toArray().map(a=>a.toFixed(2));hit[k]=(hit[k]||0)+1;}
 const mn=[0,1,2].map(i=>Math.min(...v.map(p=>p.toArray()[i])).toFixed(2)),mx=[0,1,2].map(i=>Math.max(...v.map(p=>p.toArray()[i])).toFixed(2));return{t,n:v.length,mn,mx,hit};};
window.xpick=async(t,x,y)=>{await window.xstep(t);const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2(x/640-1,1-y/360),X.cam);
 const lows={};X.nag.group.traverse(m=>{if(!m.isSkinnedMesh||lows.done)return;lows.done=1;const P=m.geometry.attributes.position,si=m.geometry.attributes.skinIndex,sw=m.geometry.attributes.skinWeight;
  for(let i=0;i<P.count;i++){let b=0,w=-1;for(let c=0;c<4;c++)if(sw.getComponent(i,c)>w){w=sw.getComponent(i,c);b=si.getComponent(i,c);}const v=new THREE.Vector3().fromBufferAttribute(P,i);m.applyBoneTransform(i,v);v.applyMatrix4(m.matrixWorld);const n=m.skeleton.bones[b].name;lows[n]=Math.min(lows[n]??9,+v.y.toFixed(2));}});
 return{lows,hits:ray.intersectObjects(S.children,true).filter(h=>!h.object.isSprite).slice(0,4).map(h=>[h.object.geometry.type,h.object.isSkinnedMesh,+h.distance.toFixed(2),h.object.material.color?.getHexString(),h.object.geometry.parameters&&JSON.stringify(h.object.geometry.parameters).slice(0,90)])};};
window.xnear=async t=>{await window.xstep(t);const v=X.nag.verts(1),g=solid(X.me),h={};let min=9,n=0;for(const p of v){const d=g.closestPointToPoint(p,h).distance;if(d<min)min=d;if(d<.02)n++;}return{t,min:+min.toFixed(3),n};};
