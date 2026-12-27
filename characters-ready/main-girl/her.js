import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {doorSet,lights,paint} from './kit.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(innerWidth,innerHeight);R.setPixelRatio(Math.min(devicePixelRatio,1.5));
R.shadowMap.enabled=true;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.15;document.body.prepend(R.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,innerWidth/innerHeight,.05,60);
addEventListener('resize',()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();R.setSize(innerWidth,innerHeight);});
lights(scene);const set=doorSet(scene);set.scale.setScalar(.56);
const fill=new THREE.DirectionalLight('#ffd9b8',.7);fill.position.set(0,1.6,3);scene.add(fill);

function recolor(mat,dark,light){const img=mat.map.image,c=document.createElement('canvas');c.width=img.width;c.height=img.height;const g=c.getContext('2d');g.drawImage(img,0,0);
  const d=g.getImageData(0,0,c.width,c.height),a=new THREE.Color(dark).getHexString(),b=new THREE.Color(light).getHexString();
  const A=[0,2,4].map(i=>parseInt(a.substr(i,2),16)),B=[0,2,4].map(i=>parseInt(b.substr(i,2),16));
  for(let i=0;i<d.data.length;i+=4){const l=Math.min(1,Math.max(0,((d.data[i]*.3+d.data[i+1]*.6+d.data[i+2]*.1)/255-.18)*2.4));for(let k=0;k<3;k++)d.data[i+k]=A[k]+(B[k]-A[k])*l;}
  g.putImageData(d,0,0);const t=mat.map.clone();t.source=new THREE.Source(c);t.needsUpdate=true;mat.map=t;}

const bytes=Uint8Array.from(atob(window.GLB),c=>c.charCodeAt(0)).buffer;
new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(bytes,'',gltf=>{
  const model=gltf.scene;scene.add(model);model.updateMatrixWorld(true);
  const meshes=[],bones=[];model.traverse(o=>{if(o.isMesh){meshes.push(o);o.castShadow=true;o.frustumCulled=false;}if(o.isBone)bones.push(o);});
  const bone=n=>bones.find(b=>b.name.startsWith(n));
  const done=new Set();
  for(const m of meshes){const n=m.material.name;
    if(/Base_|Label|Hair|Veil|Mantle|Pearls|Neck_/.test(n+m.parent.name+m.name))m.visible=false;
    if(done.has(m.material))continue;done.add(m.material);
    if(n==='Gown_Brocade')recolor(m.material,'#5c0d10','#e0a43c');
    if(n==='Sleeve_Satin')recolor(m.material,'#3d070b','#a8231c');
    if(n==='Inner_Linen')m.material.color.set('#c9a06a');}

  /* ---- dupatta scarf: measured around her head and chest, follows head, neck and chest ---- */
  const skinHead=meshes.find(m=>m.material.name==='Skin_Head'),eyes=meshes.find(m=>m.material.name==='Eyes');
  const boundsOf=m=>{const b=new THREE.Box3(),p=V();for(let i=0;i<m.geometry.attributes.position.count;i++){m.getVertexPosition(i,p);b.expandByPoint(p.applyMatrix4(m.matrixWorld));}return b;};
  const hb=boundsOf(skinHead),eb=boundsOf(eyes),eyeY=(eb.min.y+eb.max.y)/2,topY=hb.max.y,cz=(hb.min.z+hb.max.z)/2-.012;
  const solid=meshes.filter(m=>m.visible&&/Skin|Inner|Gown/.test(m.material.name));
  // frozen copies of the body (only the upper part) so measuring is fast
  const still=solid.map(m=>{const g=m.geometry,n=g.attributes.position.count,p=new Float32Array(n*3),v=V();
    for(let i=0;i<n;i++){m.getVertexPosition(i,v);v.applyMatrix4(m.matrixWorld).toArray(p,i*3);}
    const src=g.index?g.index.array:[...Array(n).keys()],ix=[];
    for(let k=0;k<src.length;k+=3)if(Math.max(p[src[k]*3+1],p[src[k+1]*3+1],p[src[k+2]*3+1])>eyeY-.5)ix.push(src[k],src[k+1],src[k+2]);
    const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(p,3));bg.setIndex(ix);bg.computeBoundingSphere();
    return new THREE.Mesh(bg,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));});
  const NY=46,NA=84,chin=eyeY-.115,ray=new THREE.Raycaster(),rad=[],ys=[];
  for(let j=0;j<=NY;j++){rad[j]=[];ys[j]=[];for(let i=0;i<=NA;i++){
    const th=i/NA*Math.PI*2-Math.PI,dir=V(Math.sin(th),0,Math.cos(th));
    const low=eyeY-.34-.14*Math.pow(Math.abs(Math.cos(th)),3)-(Math.cos(th)<0?.1*Math.pow(-Math.cos(th),2):0);
    const y=topY+.028+(low-topY-.028)*Math.pow(j/NY,1.05);ys[j][i]=y;
    ray.set(V(0,y,cz).addScaledVector(dir,.6),dir.clone().negate());ray.far=.6;
    const h=ray.intersectObjects(still,false)[0];let r=h?.6-h.distance:0;
    const down=THREE.MathUtils.clamp((chin+.02-y)/.2,0,1);r=Math.min(r,.215)+.022+down*.02;if(y<chin+.05)r=Math.max(r,.092+Math.pow(down,.8)*(.055+.055*Math.abs(Math.sin(th))));
    if(j>0&&y<chin)r=Math.max(r,rad[j-1][i]*.995);
    const base=eyeY+.02,q=(y-base)/(topY+.028-base);if(q>0)r=Math.max(r,.105*Math.sqrt(Math.max(0,1-q*q)));
    rad[j][i]=j===0?.003:Math.max(r,.003);}}
  for(let pass=0;pass<5;pass++)for(let j=1;j<=NY;j++){const o=rad[j].slice();for(let i=0;i<=NA;i++)rad[j][i]=Math.max(o[i]*.985,(o[(i+NA-1)%NA]+o[i]*2+o[(i+1)%NA])/4);}
  const open=(th,y)=>(th/.98)**2+((y-(eyeY-.036))/.105)**2;
  const pos=[],uv=[],idx=[],si=[],sw=[],edge=[];
  const hbn=[bone('Head_35'),bone('Neck_37'),bone('Chest_78')];
  const weights=y=>{const a=THREE.MathUtils.smoothstep(y,chin-.06,chin+.05),c=1-THREE.MathUtils.smoothstep(y,chin-.14,chin-.03);return [a,Math.max(0,1-a-c),c*(1-a)];};
  const point=(j,i)=>{const th=i/NA*Math.PI*2-Math.PI;let y=ys[j][i];
    const fold=1+.07*Math.sin(th*11+j*.2)*THREE.MathUtils.smoothstep(j/NY,.35,1);
    let r=rad[j][i]*fold,t=th;
    const f=open(th,y);
    if(f<1&&Math.abs(th)<1.15){ // slide inner vertices onto the rim of the face opening
      const dy=(y-(eyeY-.036))/.105;t=Math.sign(th||1)*.98*Math.sqrt(Math.max(0,1-dy*dy));}
    return [Math.sin(t)*r,y,cz+Math.cos(t)*r,f];};
  for(let j=0;j<=NY;j++)for(let i=0;i<=NA;i++){const[x,y,z]=point(j,i);pos.push(x,y,z);uv.push(i/NA,1-j/NY);const w=weights(y);si.push(0,1,2,0);sw.push(w[0],w[1],w[2],0);}
  const P=(j,i)=>point(j,i);
  for(let j=0;j<NY;j++)for(let i=0;i<NA;i++){const a=j*(NA+1)+i,b=a+1,c=a+NA+1,d=c+1;
    const inside=[P(j,i),P(j,i+1),P(j+1,i),P(j+1,i+1)].every(p=>p[3]<1);
    if(!inside)idx.push(a,c,b,b,c,d);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));geo.setIndex(idx);geo.computeVertexNormals();
  const cloth=paint('#7d1018',{seed:21,w:1024,h:512,amt:.14,draw:(g,w,h)=>{
    for(let x=0;x<w;x+=64){const gr=g.createLinearGradient(x,0,x+64,0);gr.addColorStop(0,'rgba(0,0,0,.28)');gr.addColorStop(.5,'rgba(255,200,160,.08)');gr.addColorStop(1,'rgba(0,0,0,.28)');g.fillStyle=gr;g.fillRect(x,0,64,h);}
    g.fillStyle='#d9a23b';g.fillRect(0,h-34,w,16);g.fillRect(0,h-10,w,6);g.fillRect(0,h-48,w,4);
    for(let y=60;y<h-80;y+=58)for(let x=(y%116?16:48);x<w;x+=64){g.beginPath();g.arc(x,y,3.5,0,7);g.fill();}}});
  const sm=new THREE.MeshStandardMaterial({map:cloth,roughness:.85,side:THREE.DoubleSide});
  const rig=(g,m)=>{const s=new THREE.SkinnedMesh(g,m);s.castShadow=true;s.receiveShadow=true;s.frustumCulled=false;scene.add(s);s.updateMatrixWorld(true);s.bind(new THREE.Skeleton(hbn));return s;};
  rig(geo,sm);
  // gold border around the face
  const loop=[];for(let k=0;k<64;k++){const a=k/64*Math.PI*2,th=Math.sin(a)*.98,y=eyeY-.036+Math.cos(a)*.105;
    let j=0;const i=Math.round((th+Math.PI)/(Math.PI*2)*NA);while(j<NY-1&&ys[j+1][i]>y)j++;
    const u=(ys[j][i]-y)/(ys[j][i]-ys[j+1][i]||1),r=THREE.MathUtils.lerp(rad[j][i],rad[j+1][i],THREE.MathUtils.clamp(u,0,1));
    loop.push(V(Math.sin(th)*r,y,cz+Math.cos(th)*r));}
  const tg=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(loop,true),128,.0065,8,true),ti=[],tw=[],tp=tg.attributes.position;
  for(let i=0;i<tp.count;i++){const w=weights(tp.getY(i));ti.push(0,1,2,0);tw.push(w[0],w[1],w[2],0);}
  tg.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(ti,4));tg.setAttribute('skinWeight',new THREE.Float32BufferAttribute(tw,4));
  rig(tg,new THREE.MeshStandardMaterial({color:'#d9a23b',metalness:.4,roughness:.4}));

  /* ---- acting ---- */
  const mixer=new THREE.AnimationMixer(model),acts={};for(const c of gltf.animations)acts[c.name]=mixer.clipAction(c);
  let cur;const play=(n,once)=>{const a=acts[n];if(a===cur)return;a.reset();a.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat);a.clampWhenFinished=true;a.play();if(cur)cur.crossFadeTo(a,.35,false);cur=a;};
  const face=meshes.filter(m=>m.morphTargetInfluences);
  // face shape numbers found by testing each one
  const MOODS={normal:{},happy:{15:.8},smile:{12:.7},scared:{10:1,11:.22,7:.6,8:.6},sad:{10:.8,16:.8},angry:{16:.5,0:.25,1:.25,7:-.7,8:-.7},shock:{10:.6,11:.55,7:1,8:1}};
  const now={};
  const SCENE=[ // seconds, action, mood, camera, line, speaks, once
    [4,'Walk_Forward','normal','wide','Raat ho gayi thi... main akeli ghar aa rahi thi.',true],
    [3,'Walking_And_Looking_Around','scared','mid','Mujhe laga koi mere peeche hai.',true],
    [3,'Look_Behind','scared','close','Kaun hai wahan?',true,true],
    [2.2,'Soft_Surprise','shock','face','Ya Allah!',true,true],
    [3,'Gentle_Run','scared','side','',false],
    [3.5,'Right_Hand_Gesture','sad','mid','Ammi, darwaza kholein. Jaldi!',true,true],
    [3.5,'Hands_Gently_Joined','sad','close','Main ne usay apni aankhon se dekha hai.',true,true],
    [3,'Head_Nod','angry','face','Ab main nahi bhagoon gi.',true,true],
    [4,'Left_Hand_Gesture','angry','mid','Aaj raat us ka raaz khul kar rahe ga.',true,true],
    [3,'Gentle_Wave','smile','mid','Phir milte hain, agli qist mein.',true,true]];
  const CAM={wide:[[0,1.15,4.6],[0,.85,0]],mid:[[.35,1.35,2.7],[0,1.12,0]],close:[[.18,1.45,1.55],[0,1.36,0]],face:[[0,1.45,.95],[0,1.42,0]],side:[[2.6,1.2,2.2],[0,.9,0]]};
  let T=0,mode=null,mood='normal',talk=false,camName='wide',u=0;
  const sub=document.getElementById('s'),hips=bone('Pelvis'),hp=V();
  const manual=(a,m,c,l)=>{mode='manual';play(a,false);mood=m;camName=c;sub.textContent=l;talk=!!l;u=0;};
  window.startScene=()=>{mode='scene';T=0;};
  window.act=a=>manual(a,mood,'wide','');
  window.mood=m=>{mode='manual';mood=m;camName='face';sub.textContent='';talk=false;u=0;};
  window.say=()=>{mode='manual';talk=true;camName='close';sub.textContent='Meri baat ghaur se suno.';u=0;};
  document.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>window.act(b.dataset.a));
  document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>window.mood(b.dataset.m));
  document.getElementById('play').onclick=window.startScene;document.getElementById('talk').onclick=window.say;
  window.startScene();
  let total=SCENE.reduce((a,s)=>a+s[0],0),clock=0,last=-1;
  function update(dt){
    clock+=dt;
    if(mode==='scene'){T=(T+dt)%total;let a=0,k=0;while(T>=a+SCENE[k][0])a+=SCENE[k++][0];const s=SCENE[k];u=(T-a)/s[0];
      if(k!==last){last=k;play(s[1],s[6]);mood=s[2];camName=s[3];sub.textContent=s[4];}talk=s[5]&&u<.82;}
    else{last=-1;u=Math.min(1,u+dt/4);}
    mixer.update(dt);
    const target=MOODS[mood],blink=clock%3.4<.14?1:0;
    const open=talk?Math.abs(Math.sin(clock*9.5)*Math.sin(clock*3.7+1))*.55:0;
    for(let k=0;k<21;k++){now[k]=(now[k]||0)+((target[k]||0)-(now[k]||0))*Math.min(1,dt*7);}
    for(const m of face){const f=m.morphTargetInfluences;f.fill(0);for(let k=0;k<f.length;k++)f[k]=now[k]||0;
      if(blink){f[0]=1;f[1]=1;}if(talk){f[11]=Math.max(open,f[11]*.4);f[17]=Math.max(0,Math.sin(clock*6.1))*.25;}}
    model.updateMatrixWorld(true);
  }
  function draw(){
    hips.getWorldPosition(hp);const[from,at]=CAM[camName],push=1-u*.07,drop=Math.min(0,hp.y-.88);
    cam.position.set(hp.x+from[0]*push,from[1]+drop,hp.z+at[2]+(from[2]-at[2])*push);cam.lookAt(hp.x+at[0],at[1]+drop,hp.z+at[2]);
    if(cam.aspect<1)cam.fov=32/Math.max(.55,cam.aspect);else cam.fov=32;cam.updateProjectionMatrix();R.render(scene,cam);}
  window.seek=t=>{window.startScene();last=-1;for(let i=0;i<t*30;i++)update(1/30);draw();};
  if(window.TEST){window.done=true;return;}
  const c=new THREE.Clock();const frame=()=>{update(Math.min(c.getDelta(),.1));draw();requestAnimationFrame(frame);};frame();window.done=true;
});
