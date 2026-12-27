import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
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
  const LINES={crawl:'Woh aa rahi hai...',stare:'Tum ne mujhe dekh liya.',attack:'Ab tum nahi bachoge!'};
  let mode='crawl',T=0,clip=0;
  window.setMode=m=>{mode=m;T=0;document.getElementById('s').textContent=LINES[m];
    if(m==='crawl')view(3.6,2.6,.7,-.3);if(m==='stare')view(2.1,.4,.08,.08);if(m==='attack')view(2.6,-.7,-.05,-.05);};
  document.querySelectorAll('button[data-m]').forEach(b=>b.onclick=()=>setMode(b.dataset.m));
  setMode(window.START||'crawl');
  const clock=new THREE.Clock();
  function frame(){
    const dt=Math.min(clock.getDelta(),.1);T+=dt;
    clip+=dt*(mode==='crawl'?1:mode==='attack'?2.2:.12);mixer.setTime(clip%gltf.animations[0].duration);
    model.position.copy(home);
    if(mode==='attack')model.position.addScaledVector(fwd,Math.pow(Math.max(0,Math.sin(T*3)),3)*size*.35);
    model.updateMatrixWorld(true);
    const base=head.quaternion.clone();
    if(mode!=='crawl'){ // turn the head toward the camera
      const wq=head.getWorldQuaternion(Q()),cur=headFwd.clone().applyQuaternion(wq),want=cam.position.clone().sub(wp(head)).normalize();
      const turn=Q().slerp(Q().setFromUnitVectors(cur,want),Math.min(1,T*.6)*.75);
      const tilt=Q().setFromAxisAngle(want,mode==='stare'?Math.min(.5,Math.max(0,T-1.5)*.6):Math.sin(T*31)*.14);
      head.quaternion.copy(head.parent.getWorldQuaternion(Q()).invert().multiply(tilt.multiply(turn).multiply(wq)));}
    const shut=(T%3.1)>2.95&&mode!=='attack'?1:0;
    for(const e of eyes){e.lid.scale.y=shut?.8:.02;e.iris.visible=!shut;e.iris.scale.setScalar(mode==='attack'?1.5:1);}
    eyeMat.emissiveIntensity=mode==='attack'?3.5+Math.sin(T*20):2.2;
    orbit.update();R.render(scene,cam);head.quaternion.copy(base);requestAnimationFrame(frame);
  }
  frame();window.info=[{eyes:eyes.length,strands}];window.done=true;
});
