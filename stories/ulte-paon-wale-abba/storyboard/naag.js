// The snake churail: the owner's "crawling" model (Elisey, CC BY) with grey skin, eyes, long hair, claws, torn dress and tail scales.
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion();
let seed=9;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const canvasTex=(n,draw)=>{const c=document.createElement('canvas');c.width=c.height=n;draw(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.flipY=false;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;};
const skin=()=>canvasTex(1024,g=>{g.fillStyle='#6f776c';g.fillRect(0,0,1024,1024);
 for(let i=0;i<5000;i++){g.fillStyle=rnd()<.55?`rgba(25,40,34,${rnd()*.24})`:`rgba(225,225,205,${rnd()*.15})`;g.beginPath();g.ellipse(rnd()*1024,rnd()*1024,2+rnd()*22,2+rnd()*14,rnd()*3,0,7);g.fill();}
 for(let i=0;i<260;i++){let x=rnd()*1024,y=rnd()*1024;g.strokeStyle=i%3?'rgba(38,22,44,.6)':'rgba(80,8,8,.55)';g.lineWidth=.8+rnd()*2;g.beginPath();g.moveTo(x,y);for(let k=0;k<6;k++){x+=(rnd()-.5)*40;y+=(rnd()-.5)*40;g.lineTo(x,y);}g.stroke();}});
export async function loadNaag(b64){seed=9;const bytes=Uint8Array.from(atob(b64),c=>c.charCodeAt(0)).buffer;const gltf=await new GLTFLoader().parseAsync(bytes,'');
 const group=new THREE.Group(),model=gltf.scene;group.add(model);
 const mixer=new THREE.AnimationMixer(model);mixer.clipAction(gltf.animations[0]).play();mixer.setTime(0);group.updateMatrixWorld(true);
 const bones=[];let mesh;model.traverse(o=>{if(o.isBone)bones.push(o);if(o.isSkinnedMesh){mesh=o;o.castShadow=o.receiveShadow=true;o.frustumCulled=false;}});
 const bone=n=>bones.find(b=>b.name.includes(n)),wp=o=>o.getWorldPosition(V());
 const head=bone('Head_05'),h=wp(head),top=wp(bone('HeadTop_End_06')),hips=wp(bone('Hips_01'));
 const size=h.distanceTo(hips),hs=h.distanceTo(top),fwd=h.clone().sub(hips).setY(0).normalize(),side=V(-fwd.z,0,fwd.x),up=V(0,1,0);
 mesh.material=new THREE.MeshStandardMaterial({map:skin(),normalMap:mesh.material.normalMap,roughness:.55,metalness:.05});mesh.computeBoundingSphere();
 const probe=new THREE.PerspectiveCamera(35,800/450,size/100,size*50),mid=h.clone().lerp(top,.5);probe.position.copy(mid).addScaledVector(fwd,size*1.1);probe.position.y+=size*.165;probe.lookAt(mid);probe.updateMatrixWorld();
 const ray=new THREE.Raycaster(),eyes=[];
 const black=new THREE.MeshStandardMaterial({color:'#050202',roughness:.3}),eyeMat=new THREE.MeshBasicMaterial({color:'#ff3018'});
 for(const[x,y]of[[-.275,-.053],[.2,-.065]]){ray.setFromCamera(new THREE.Vector2(x,y),probe);const hit=ray.intersectObject(mesh)[0];if(!hit)continue;
  const e=new THREE.Group();e.position.copy(hit.point).addScaledVector(fwd,hs*.004);e.lookAt(e.position.clone().add(fwd));group.add(e);
  const ball=new THREE.Mesh(new THREE.SphereGeometry(hs*.043,24,16),black);ball.scale.set(1.35,.75,.55);e.add(ball);
  const iris=new THREE.Mesh(new THREE.SphereGeometry(hs*.019,16,12),eyeMat);iris.position.z=hs*.022;e.add(iris);head.attach(e);eyes.push(iris);}
 // long hair that really hangs: every frame each strand falls with gravity and is pushed off the head, face and chest
 const hairMat=new THREE.MeshStandardMaterial({color:'#050304',roughness:.55,side:THREE.DoubleSide}),centre=h.clone().lerp(top,.55),strands=[];
 const toHead=head.matrixWorld.clone().invert(),dirHead=v=>v.clone().transformDirection(toHead);
 for(let i=0;i<4000&&strands.length<520;i++){const d=V(rnd()*2-1,rnd()*1.1,rnd()*2-1).normalize();if(d.dot(fwd)>.25&&d.y<.82)continue;
  ray.set(centre.clone().addScaledVector(d,hs*1.5),d.clone().negate());const hit=ray.intersectObject(mesh)[0];if(!hit||hit.point.distanceTo(centre)>hs*.75)continue;
  strands.push({p:hit.point.clone().applyMatrix4(toHead),n:dirHead(d),sd:Math.sign(d.dot(side)||1),len:hs*(1.2+rnd()*1.7),ph:rnd()*7,w:hs*(.006+rnd()*.005)});}
 const cHead=centre.clone().applyMatrix4(toHead),fHead=dirHead(fwd),sHead=dirHead(side),SEG=12,N=strands.length*(SEG+1)*3,hp=new Float32Array(N*3),hn=new Float32Array(N*3),hi=[];
 strands.forEach((st,i)=>{const o=i*(SEG+1)*3;for(let j=0;j<SEG;j++)for(let c=0;c<3;c++){const A=o+j*3+c,B=o+j*3+(c+1)%3;hi.push(A,B,A+3,B,B+3,A+3);}});
 const hg=new THREE.BufferGeometry();hg.setAttribute('position',new THREE.BufferAttribute(hp,3));hg.setAttribute('normal',new THREE.BufferAttribute(hn,3));hg.setIndex(hi);
 const hair=new THREE.Mesh(hg,hairMat);hair.frustumCulled=false;hair.castShadow=true;group.add(hair);
 const combHair=t=>{group.updateMatrixWorld(true);const M=group.matrixWorld.clone().invert().multiply(head.matrixWorld);
  const C=cHead.clone().applyMatrix4(M),F=fHead.clone().transformDirection(M),Sd=sHead.clone().transformDirection(M),chest=wp(bone('Spine2_')).applyMatrix4(group.matrixWorld.clone().invert());
  const balls=[[C,hs*.56],[chest,hs*.8]],down=V(0,-1,0),q=V(),dir=V();
  strands.forEach((st,i)=>{const pt=st.p.clone().applyMatrix4(M),n=st.n.clone().transformDirection(M),seg=st.len/SEG;let o=i*(SEG+1)*9;
   for(let j=0;j<=SEG;j++){const u=j/SEG,m=Math.min(1,.15+u*2.2);
    for(let c=0;c<3;c++){const a=c*2.094,r=st.w*(1-u*.85);q.set(Math.cos(a),0,Math.sin(a));hn.set([q.x,q.y,q.z],o);hp.set([pt.x+q.x*r,pt.y,pt.z+q.z*r],o);o+=3;}
    if(j===SEG)break;dir.copy(n).multiplyScalar(1-m).addScaledVector(down,m*1.3).addScaledVector(Sd,st.sd*.22*(1-u)+Math.sin(t*2.3+st.ph+u*3)*.1*u).addScaledVector(F,Math.cos(t*1.7+st.ph)*.07*u).normalize();
    pt.addScaledVector(dir,seg);
    for(const[c,r]of balls){q.copy(pt).sub(c);const l=q.length();if(l<r)pt.addScaledVector(q,(r-l)/(l||1));}
    q.copy(pt).sub(C);const f=q.dot(F),x=q.dot(Sd);const lim=hs*(.45+.04*st.ph);if(f>hs*.12&&Math.abs(x)<lim&&q.y>-hs*1.3)pt.addScaledVector(Sd,(st.sd*lim-x)*Math.min(1,.3+u));}});
  hg.attributes.position.needsUpdate=hg.attributes.normal.needsUpdate=true;};
 // a mouth that opens when she talks, with fangs
 const mouth=new THREE.Group(),jaw=new THREE.Group();let hole;
 {const e1=eyes[0].getWorldPosition(V()),e2=eyes[1].getWorldPosition(V()),u=top.clone().sub(h).normalize(),nf=fwd.clone().addScaledVector(u,-fwd.dot(u)).normalize();
  const m0=e1.clone().add(e2).multiplyScalar(.5).addScaledVector(u,-e1.distanceTo(e2)*1.25);ray.set(m0.clone().addScaledVector(nf,hs),nf.clone().negate());const hit=ray.intersectObject(mesh,false)[0];
  if(hit){mouth.position.copy(hit.point).addScaledVector(nf,hs*.004);mouth.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(u.clone().cross(nf).normalize(),u,nf));group.add(mouth);
   hole=new THREE.Mesh(new THREE.SphereGeometry(hs*.1,24,16),new THREE.MeshBasicMaterial({color:'#160203'}));hole.scale.set(1,.2,.22);mouth.add(hole);mouth.add(jaw);
   const tooth=new THREE.MeshStandardMaterial({color:'#d8ceb0',roughness:.3});
   for(const[x,len,low]of[[-.062,.07,0],[-.024,.035,0],[.024,.035,0],[.062,.07,0],[-.045,.045,1],[0,.03,1],[.045,.045,1]]){const c=new THREE.Mesh(new THREE.ConeGeometry(hs*.011,hs*len,8),tooth);c.position.set(hs*x,(low?-1:1)*hs*(.014-len/2*(low?-1:1)*0),hs*.03);if(!low)c.rotation.z=Math.PI;(low?jaw:mouth).add(c);}
   head.attach(mouth);}}
 const openMouth=o=>{if(!hole)return;hole.scale.y=.16+o*.62;const gap=hs*.1*hole.scale.y;jaw.position.y=-gap+hs*.02;mouth.children.forEach(c=>{if(c.isMesh&&c!==hole)c.position.y=gap-hs*.012;});jaw.children.forEach(c=>c.position.y=0);};
 const claw=new THREE.MeshStandardMaterial({color:'#0b0807',roughness:.25});
 for(const b of bones.filter(b=>/Hand(Index|Middle|Ring|Pinky)3_end/.test(b.name))){const a=wp(b),dir=a.clone().sub(wp(b.parent)).normalize(),len=hs*.24;
  const c=new THREE.Mesh(new THREE.ConeGeometry(hs*.022,len,8),claw);c.position.copy(a).addScaledVector(dir,len*.3);c.quaternion.setFromUnitVectors(up,dir);group.add(c);b.parent.attach(c);}
 // clothes and scales: thin shells that share the bones, so they move with the body
 const G=mesh.geometry,pos=G.attributes.position,nrm=G.attributes.normal,si=G.attributes.skinIndex,sw=G.attributes.skinWeight;
 const boneOf=i=>{let b=0,w=-1;for(let c=0;c<4;c++)if(sw.getComponent(i,c)>w){w=sw.getComponent(i,c);b=si.getComponent(i,c);}return mesh.skeleton.bones[b].name;};
 G.computeBoundingBox();const unit=G.boundingBox.getSize(V()).length(),sum=new Map(),vk=i=>pos.getX(i).toFixed(4)+pos.getY(i).toFixed(4)+pos.getZ(i).toFixed(4);
 for(let i=0;i<pos.count;i++){const k=vk(i);if(!sum.has(k))sum.set(k,V());sum.get(k).add(V().fromBufferAttribute(nrm,i));}
 const shell=(re,off,mat)=>{const cov=[...Array(pos.count).keys()].map(i=>re.test(boneOf(i))),sp=new Float32Array(pos.count*3);
  for(let i=0;i<pos.count;i++)V().fromBufferAttribute(pos,i).addScaledVector(sum.get(vk(i)).clone().normalize(),unit*(off+.0015*Math.sin(i*1.7))).toArray(sp,i*3);
  const g=G.clone();g.setAttribute('position',new THREE.BufferAttribute(sp,3));const ix=G.index?G.index.array:[...Array(pos.count).keys()],keep=[];
  for(let i=0;i<ix.length;i+=3)if([ix[i],ix[i+1],ix[i+2]].filter(j=>cov[j]).length>=2)keep.push(ix[i],ix[i+1],ix[i+2]);g.setIndex(keep);
  const m=new THREE.SkinnedMesh(g,mat);m.position.copy(mesh.position);m.quaternion.copy(mesh.quaternion);m.scale.copy(mesh.scale);mesh.parent.add(m);m.bind(mesh.skeleton,mesh.bindMatrix);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;return m;};
 const cloth=canvasTex(1024,g=>{g.fillStyle='#3c0410';g.fillRect(0,0,1024,1024);for(let i=0;i<4200;i++){g.strokeStyle=rnd()<.65?`rgba(5,2,3,${rnd()*.5})`:`rgba(170,70,50,${rnd()*.25})`;g.lineWidth=1+rnd()*4;const x=rnd()*1024,y=rnd()*1024;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-.5)*14,y+8+rnd()*60);g.stroke();}});
 const scales=canvasTex(512,g=>{g.fillStyle='#10180f';g.fillRect(0,0,512,512);for(let r=0;r<34;r++)for(let c=0;c<22;c++){const x=c*24+(r%2)*12,y=r*16,gr=g.createRadialGradient(x,y,2,x,y+6,15);gr.addColorStop(0,'#8aa45a');gr.addColorStop(.6,'#35502c');gr.addColorStop(1,'#0b120a');g.fillStyle=gr;g.beginPath();g.arc(x,y,13,0,Math.PI);g.fill();}});scales.repeat.set(5,5);
 shell(/Spine|Hips|Shoulder|LeftArm|RightArm|Neck/,.0065,new THREE.MeshStandardMaterial({map:cloth,roughness:.95,side:THREE.DoubleSide}));
 shell(/UpLeg|LeftLeg_|RightLeg_|Foot|Toe/,.0025,new THREE.MeshStandardMaterial({map:scales,roughness:.28,metalness:.35,side:THREE.DoubleSide}));
 const rest=bones.map(b=>b.quaternion.clone());
 const turn=(n,axis,a)=>{const b=bone(n);if(!b)return;b.updateWorldMatrix(true,false);const p=b.parent.getWorldQuaternion(Q());b.quaternion.premultiply(p.clone().invert().multiply(Q().setFromAxisAngle(axis,a)).multiply(p));b.updateMatrixWorld(true);};
 const aim=(n,child,dir)=>{const b=bone(n),c=bone(child);b.updateWorldMatrix(true,true);const q=Q().setFromUnitVectors(wp(c).sub(wp(b)).normalize(),dir.clone().normalize()),p=b.parent.getWorldQuaternion(Q());b.quaternion.premultiply(p.clone().invert().multiply(q).multiply(p));b.updateMatrixWorld(true);};
 // natural size is about 170 units; k makes metres. Sits with the tail on the floor.
 const k=.0135,minY=Math.min(...bones.map(b=>wp(b).y))-hs*.12;
 return {group,head,size:k,
  place(x,z,yaw){group.scale.setScalar(k);group.rotation.y=yaw-Math.atan2(fwd.x,fwd.z);group.position.set(x,-minY*k,z);},
  // rear 0..1 = crawling to standing like a naag; reach 0..1 = arms thrown at the viewer
  pose(t,rear,reach,look,talk,calm=0,laugh=0){bones.forEach((b,i)=>b.quaternion.copy(rest[i]));mixer.setTime(((t+(32.6+.12*Math.sin(t*3)-t)*calm)*.55)%gltf.animations[0].duration);group.updateMatrixWorld(true);
   const q=group.getWorldQuaternion(Q()),sd=side.clone().applyQuaternion(q),f=fwd.clone().applyQuaternion(q);
   const s=V().crossVectors(up,f).normalize();
   for(const n of['Spine_','Spine1_','Spine2_'])turn(n,s,-.3*rear+.025*Math.sin(t*2+n.length));
   turn('Neck_',s,.3*rear);turn('Head_05',s,.45*rear-talk*.16+laugh*.35);for(const n of['Spine1_','Spine2_'])turn(n,s,laugh*.09*Math.sin(t*19));turn('Head_05',up,Math.sin(t*1.1)*.16*(1-calm)+look);turn('Head_05',f,Math.sin(t*.8)*.2*(1-calm));openMouth(talk);
   for(const[S,sg]of[['Left',1],['Right',-1]]){const out=wp(bone(S+'Arm_')).sub(wp(bone('Spine2_')));out.y=0;out.addScaledVector(f,-out.dot(f)).normalize();
    if(rear>0){const w=Math.sin(t*3+sg)*.15;aim(S+'Arm_',S+'ForeArm_',V().copy(out).addScaledVector(f,.25+reach).addScaledVector(up,-.55+w+reach*.3));aim(S+'ForeArm_',S+'Hand_',f.clone().addScaledVector(up,.25+w).addScaledVector(out,.25-reach*.4));}}
   group.updateMatrixWorld(true);combHair(t);},
  eyes,
  // world positions of every skinned vertex of the body, for floor contact and overlap checks
  verts(step=1){group.updateMatrixWorld(true);mesh.skeleton.update();const out=[],P=mesh.geometry.attributes.position;for(let i=0;i<P.count;i+=step){const v=V().fromBufferAttribute(P,i);mesh.applyBoneTransform(i,v);out.push(v.applyMatrix4(mesh.matrixWorld));}return out;}};
}
