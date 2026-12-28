import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
window.createImageBitmap=undefined; // chat preview blocks blob fetches
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion();
let seed=9;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
R.setSize(innerWidth,innerHeight);R.setPixelRatio(Math.min(devicePixelRatio,1.5));R.shadowMap.enabled=true;R.toneMapping=THREE.ACESFilmicToneMapping;document.body.prepend(R.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color('#0a141d');
const cam=new THREE.PerspectiveCamera(36,innerWidth/innerHeight,1,2000),orbit=new OrbitControls(cam,R.domElement);
addEventListener('resize',()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();R.setSize(innerWidth,innerHeight);});

function skinTexture(){const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');
  g.fillStyle='#8d938a';g.fillRect(0,0,1024,1024);
  for(let i=0;i<5000;i++){g.fillStyle=rnd()<.55?`rgba(25,32,30,${rnd()*.22})`:`rgba(215,215,195,${rnd()*.14})`;g.beginPath();g.ellipse(rnd()*1024,rnd()*1024,2+rnd()*22,2+rnd()*14,rnd()*3,0,7);g.fill();}
  g.lineCap='round';for(let i=0;i<260;i++){let x=rnd()*1024,y=rnd()*1024;g.strokeStyle=i%3?'rgba(38,22,44,.55)':'rgba(70,8,8,.55)';g.lineWidth=.8+rnd()*2;g.beginPath();g.moveTo(x,y);for(let k=0;k<6;k++){x+=(rnd()-.5)*40;y+=(rnd()-.5)*40;g.lineTo(x,y);}g.stroke();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.flipY=false;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}

const bytes=Uint8Array.from(atob(window.GLB),c=>c.charCodeAt(0)).buffer;
new GLTFLoader().parse(bytes,'',gltf=>{
  const model=gltf.scene;scene.add(model);
  const mixer=new THREE.AnimationMixer(model);mixer.clipAction(gltf.animations[0]).play();mixer.setTime(0);model.updateMatrixWorld(true);
  const bones=[];let mesh;model.traverse(o=>{if(o.isBone)bones.push(o);if(o.isSkinnedMesh){mesh=o;o.castShadow=true;o.frustumCulled=false;}});
  const bone=n=>bones.find(b=>b.name.includes(n)),wp=o=>o.getWorldPosition(V());
  const head=bone('Head_05'),h=wp(head),top=wp(bone('HeadTop_End_06')),hips=wp(bone('Hips_01'));
  const size=h.distanceTo(hips),hs=h.distanceTo(top),fwd=h.clone().sub(hips).setY(0).normalize(),side=V(-fwd.z,0,fwd.x);
  mesh.material=new THREE.MeshStandardMaterial({map:skinTexture(),normalMap:mesh.material.normalMap,roughness:.62,metalness:.05});
  mesh.computeBoundingSphere();

  // find the eye sockets by looking at the face from the front
  const probe=new THREE.PerspectiveCamera(35,800/450,size/100,size*50),mid=h.clone().lerp(top,.5);
  probe.position.copy(mid).addScaledVector(fwd,size*1.1);probe.position.y+=size*1.1*.15;probe.lookAt(mid);probe.updateMatrixWorld();
  const ray=new THREE.Raycaster();
  const eyeMat=new THREE.MeshStandardMaterial({color:'#200',emissive:'#ff1a0a',emissiveIntensity:2.4});
  const black=new THREE.MeshStandardMaterial({color:'#050202',roughness:.3});
  const lidMat=new THREE.MeshStandardMaterial({color:'#4b514b',roughness:.7});
  const eyes=[];
  for(const[x,y]of[[-.275,-.053],[.2,-.065]]){
    ray.setFromCamera(new THREE.Vector2(x,y),probe);const hit=ray.intersectObject(mesh)[0];if(!hit)continue;
    const e=new THREE.Group();e.position.copy(hit.point).addScaledVector(fwd,hs*.004);e.lookAt(e.position.clone().add(fwd));scene.add(e);
    const ball=new THREE.Mesh(new THREE.SphereGeometry(hs*.043,24,16),black);ball.scale.set(1.35,.75,.55);e.add(ball);
    const iris=new THREE.Mesh(new THREE.SphereGeometry(hs*.017,16,12),eyeMat);iris.position.z=hs*.022;e.add(iris);
    const lid=new THREE.Mesh(new THREE.SphereGeometry(hs*.047,24,12),lidMat);lid.scale.set(1.35,.02,.6);lid.position.z=hs*.004;e.add(lid);
    const glow=new THREE.PointLight('#ff2010',hs*hs*.02,hs*.6,2);glow.position.z=hs*.09;e.add(glow);
    head.attach(e);eyes.push({lid,iris,glow});}

  // long hair, rooted on the scalp
  const hairMat=new THREE.MeshStandardMaterial({color:'#060405',roughness:.55}),centre=h.clone().lerp(top,.55),up=V(0,1,0);
  let strands=0;for(let i=0;i<900&&strands<170;i++){
    const d=V(rnd()*2-1,rnd()*1.1,rnd()*2-1).normalize();if(d.dot(fwd)>.25&&d.y<.82)continue;
    ray.set(centre.clone().addScaledVector(d,hs*1.5),d.clone().negate());const hit=ray.intersectObject(mesh)[0];
    if(!hit||hit.point.distanceTo(centre)>hs*.75)continue;strands++;
    const a=hit.point,out=d.clone().setY(0).normalize(),len=hs*(1+rnd()*1.3);
    const s=side.clone().multiplyScalar(Math.sign(d.dot(side)||1));
    const pts=[a,a.clone().addScaledVector(d,hs*.07).addScaledVector(s,hs*.16),
      a.clone().addScaledVector(s,hs*.33).addScaledVector(out,hs*.08).addScaledVector(up,-len*.45),
      a.clone().addScaledVector(s,hs*(.3+rnd()*.2)).addScaledVector(fwd,(rnd()-.7)*hs*.3).addScaledVector(up,-len)];
    const t=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),18,hs*.0065,4),hairMat);t.castShadow=true;scene.add(t);head.attach(t);}

  // black claws on every fingertip
  const claw=new THREE.MeshStandardMaterial({color:'#0b0807',roughness:.25});
  for(const b of bones.filter(b=>/Hand(Index|Middle|Ring|Pinky)3_end/.test(b.name))){
    const a=wp(b),dir=a.clone().sub(wp(b.parent)).normalize(),len=hs*.2;
    const c=new THREE.Mesh(new THREE.ConeGeometry(hs*.022,len,8),claw);c.position.copy(a).addScaledVector(dir,len*.3);
    c.quaternion.setFromUnitVectors(up,dir);scene.add(c);b.parent.attach(c);}

  // tattered black-red dress: a shell over the body, with the same bone weights
  const bodyM=mesh.geometry,posA=bodyM.attributes.position,nrmA=bodyM.attributes.normal,si=bodyM.attributes.skinIndex,sw=bodyM.attributes.skinWeight;
  const boneOf=i=>{let b=0,w=-1;for(let c=0;c<4;c++)if(sw.getComponent(i,c)>w){w=sw.getComponent(i,c);b=si.getComponent(i,c);}return mesh.skeleton.bones[b].name;};
  bodyM.computeBoundingBox();const unit=bodyM.boundingBox.getSize(V()).length();
  const covered=[...Array(posA.count).keys()].map(i=>/Spine|Hips|UpLeg|Shoulder|LeftArm|RightArm|LeftLeg_|RightLeg_|Neck/.test(boneOf(i)));
  const cc=document.createElement('canvas');cc.width=cc.height=1024;{const g=cc.getContext('2d');g.fillStyle='#3a0c10';g.fillRect(0,0,1024,1024);
    for(let i=0;i<4200;i++){g.strokeStyle=rnd()<.65?`rgba(5,2,3,${rnd()*.5})`:`rgba(150,60,45,${rnd()*.22})`;g.lineWidth=1+rnd()*4;const x=rnd()*1024,y=rnd()*1024;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-.5)*14,y+8+rnd()*60);g.stroke();}}
  const clothTex=new THREE.CanvasTexture(cc);clothTex.colorSpace=THREE.SRGBColorSpace;clothTex.flipY=false;
  const clothMat=new THREE.MeshStandardMaterial({map:clothTex,roughness:.95,side:THREE.DoubleSide});
  const shell=bodyM.clone(),sp=new Float32Array(posA.count*3),nsum=new Map(),vk=i=>posA.getX(i).toFixed(4)+posA.getY(i).toFixed(4)+posA.getZ(i).toFixed(4);
  for(let i=0;i<posA.count;i++){const k=vk(i);if(!nsum.has(k))nsum.set(k,V());nsum.get(k).add(V().fromBufferAttribute(nrmA,i));}
  for(let i=0;i<posA.count;i++)V().fromBufferAttribute(posA,i).addScaledVector(nsum.get(vk(i)).clone().normalize(),unit*(.0065+.0035*Math.sin(i*1.7))).toArray(sp,i*3);
  shell.setAttribute('position',new THREE.BufferAttribute(sp,3));
  {const ix=bodyM.index?bodyM.index.array:[...Array(posA.count).keys()],keep=[];
   for(let i=0;i<ix.length;i+=3)if([ix[i],ix[i+1],ix[i+2]].filter(j=>covered[j]).length>=2)keep.push(ix[i],ix[i+1],ix[i+2]);shell.setIndex(keep);}
  const dress=new THREE.SkinnedMesh(shell,clothMat);dress.position.copy(mesh.position);dress.quaternion.copy(mesh.quaternion);dress.scale.copy(mesh.scale);
  mesh.parent.add(dress);dress.bind(mesh.skeleton,mesh.bindMatrix);dress.frustumCulled=false;dress.castShadow=true;
  // hanging torn strips from the waist and arms
  const floorY=Math.min(...bones.map(b=>wp(b).y))-hs*.1;
  const strip=(b,at,len,w)=>{const g=new THREE.PlaneGeometry(w,len,3,8),p=g.attributes.position;
    for(let i=0;i<p.count;i++){const f=.5-p.getY(i)/len;p.setX(i,p.getX(i)*(1-f*.75)+Math.sin(f*9+p.getX(i))*w*.12);p.setZ(i,Math.sin(f*6+i)*w*.12);p.setY(i,p.getY(i)-len/2);}
    p.setY(p.count-2,p.getY(p.count-2)-len*.18);g.computeVertexNormals();const m=new THREE.Mesh(g,clothMat);m.position.copy(at);m.rotation.y=rnd()*6;m.castShadow=true;scene.add(m);b.attach(m);};
  for(const[name,n,r] of[['Hips_',16,.5],['Spine_',8,.42],['LeftArm_',5,.14],['RightArm_',5,.14],['LeftForeArm_',3,.1],['RightForeArm_',3,.1]]){const b=bone(name);if(!b)continue;const o=wp(b);
    for(let i=0;i<n;i++){const a=i/n*Math.PI*2,at=o.clone().add(V(Math.cos(a)*hs*r,0,Math.sin(a)*hs*r));strip(b,at,Math.max(hs*.2,Math.min(hs*(.55+rnd()*.7),at.y-floorY)),hs*(.14+rnd()*.14));}}

  // stage
  const minY=Math.min(...bones.map(b=>wp(b).y))-hs*.12;
  const floor=new THREE.Mesh(new THREE.CircleGeometry(size*6,64),new THREE.MeshStandardMaterial({color:'#2a150f',roughness:.95}));
  floor.rotation.x=-Math.PI/2;floor.position.y=minY;floor.receiveShadow=true;scene.add(floor);
  scene.fog=new THREE.Fog('#0a141d',size*4,size*9);
  scene.add(new THREE.HemisphereLight('#5d86b8','#2a0f06',1.3));
  const key=new THREE.DirectionalLight('#ffc08a',2.2);key.position.copy(h).addScaledVector(fwd,size*2).addScaledVector(side,size);key.position.y+=size*2;
  key.target.position.copy(hips);scene.add(key,key.target);key.castShadow=true;Object.assign(key.shadow.camera,{left:-size*3,right:size*3,top:size*3,bottom:-size*3,far:size*9});
  const rim=new THREE.DirectionalLight('#4f8fd8',1.6);rim.position.copy(h).addScaledVector(fwd,-size*2).addScaledVector(side,-size*2);rim.position.y+=size;scene.add(rim);

  const headFwd=fwd.clone().applyQuaternion(head.getWorldQuaternion(Q()).invert());
  const view=(f,s,y,atUp,at=h)=>{const t=at.clone();t.y+=atUp*size;cam.position.copy(t).addScaledVector(fwd,f*size).addScaledVector(side,s*size);cam.position.y+=y*size;orbit.target.copy(t);orbit.update();};
  const home=model.position.clone();
  const LINES={crawl:'Woh aa rahi hai...',stare:'Tum ne mujhe dekh liya.',attack:'Ab tum nahi bachoge!',talk:'Is jungle se koi wapas nahi jata...',scared:'Nahi! Wo roshni door karo!',grab:'Idhar aao... mere paas!'};
  let mode='crawl',T=0,clip=0;
  window.setMode=m=>{mode=m;T=0;document.getElementById('s').textContent=LINES[m];
    if(m==='crawl')view(3.6,2.6,.7,-.3);if(m==='stare')view(2.1,.4,.08,.08);if(m==='attack')view(2.6,-.7,-.05,-.05);
    if(m==='talk')view(2.0,.25,.08,.05);if(m==='scared')view(3.2,1.2,.3,0);if(m==='grab')view(3.0,-.9,.2,-.05);};
  document.querySelectorAll('button[data-m]').forEach(b=>b.onclick=()=>setMode(b.dataset.m));
  setMode(window.START||'crawl');
  const clock=new THREE.Clock();
  function frame(){
    const dt=Math.min(clock.getDelta(),.1);T+=dt;
    clip+=dt*(mode==='crawl'?1:mode==='attack'?2.2:.0001+(mode==='grab'?.0:.05));mixer.setTime(clip%gltf.animations[0].duration);
    model.position.copy(home);
    if(mode==='attack')model.position.addScaledVector(fwd,Math.pow(Math.max(0,Math.sin(T*3)),3)*size*.35);
    model.updateMatrixWorld(true);
    const saved=bones.map(b=>b.quaternion.clone());
    // turn one bone so that it points along a wanted direction
    const aim=(n,child,dir,f)=>{const b=bone(n),c=bone(child);b.updateWorldMatrix(true,true);const cur=wp(c).sub(wp(b)).normalize(),wq=b.getWorldQuaternion(Q());
      const t=Q().slerp(Q().setFromUnitVectors(cur,dir.clone().normalize()),f);b.quaternion.copy(b.parent.getWorldQuaternion(Q()).invert().multiply(t.multiply(wq)));b.updateMatrixWorld(true);};
    const twist=(n,axis,a)=>{const b=bone(n);b.updateWorldMatrix(true,false);const p=b.parent.getWorldQuaternion(Q());b.quaternion.premultiply(p.clone().invert().multiply(Q().setFromAxisAngle(axis,a)).multiply(p));b.updateMatrixWorld(true);};
    const U3=V(0,1,0),ease=Math.min(1,T*1.6);
    for(const[S,k]of[['Left',1],['Right',-1]]){
      const sgn=Math.sign(wp(bone(S+'Arm_')).sub(wp(bone('Spine2_'))).dot(side))||k,out=side.clone().multiplyScalar(sgn);
      if(mode==='grab'){const snap=Math.max(0,Math.sin(T*4));
        aim(S+'Arm_',S+'ForeArm_',fwd.clone().addScaledVector(out,.45-snap*.3).addScaledVector(U3,.15),ease);
        aim(S+'ForeArm_',S+'Hand_',fwd.clone().addScaledVector(out,.05-snap*.45).addScaledVector(U3,.2),ease);
        for(const f of['Index','Middle','Ring','Pinky'])for(const j of[1,2]){const n=S+'Hand'+f+j+'_';if(bone(n))aim(n,S+'Hand'+f+(j+1)+'_',fwd.clone().multiplyScalar(1-snap).addScaledVector(U3,-.3-snap).addScaledVector(out,-snap),ease*.8);}}
      if(mode==='scared'){const sh=Math.sin(T*27+k)*.08;
        aim(S+'Arm_',S+'ForeArm_',fwd.clone().multiplyScalar(.7).addScaledVector(out,.5+sh).addScaledVector(U3,.35),ease);
        aim(S+'ForeArm_',S+'Hand_',U3.clone().addScaledVector(out,-.6+sh).addScaledVector(fwd,.15),ease);}
      if(mode==='talk'&&k>0){aim(S+'Arm_',S+'ForeArm_',fwd.clone().addScaledVector(out,.7).addScaledVector(U3,-.2),ease);
        aim(S+'ForeArm_',S+'Hand_',fwd.clone().addScaledVector(U3,.55+Math.sin(T*3)*.3).addScaledVector(out,.2),ease);}}
    if(mode==='scared'){twist('Spine_',side,-.0);model.position.addScaledVector(fwd,-ease*size*.18+Math.sin(T*35)*size*.008);}
    if(mode==='grab')model.position.addScaledVector(fwd,Math.pow(Math.max(0,Math.sin(T*2)),3)*size*.3);
    model.updateMatrixWorld(true);
    const base=head.quaternion.clone();
    if(mode!=='crawl'){ // turn the head toward the camera
      const wq=head.getWorldQuaternion(Q()),shake=mode==='scared'?Math.sin(T*13)*.3:mode==='talk'?Math.sin(T*2.3)*.18:0,cur=headFwd.clone().applyQuaternion(wq),want=cam.position.clone().sub(wp(head)).normalize();
      const turn=Q().slerp(Q().setFromUnitVectors(cur,want),Math.min(1,T*.6)*.75);
      const tilt=Q().setFromAxisAngle(want,mode==='stare'?Math.min(.5,Math.max(0,T-1.5)*.6):mode==='attack'?Math.sin(T*31)*.14:shake);
      head.quaternion.copy(head.parent.getWorldQuaternion(Q()).invert().multiply(tilt.multiply(turn).multiply(wq)));}
    const shut=(T%3.1)>2.95&&mode!=='attack'?1:0;
    for(const e of eyes){e.lid.scale.y=shut?.8:.02;e.iris.visible=!shut;e.iris.scale.setScalar(mode==='attack'?1.5:1);}
    eyeMat.emissiveIntensity=mode==='attack'?3.5+Math.sin(T*20):2.2;
    orbit.update();R.render(scene,cam);bones.forEach((b,i)=>b.quaternion.copy(saved[i]));requestAnimationFrame(frame);
  }
  frame();window.info=[{eyes:eyes.length,strands}];window.done=true;
});
