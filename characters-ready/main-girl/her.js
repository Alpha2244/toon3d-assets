import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {doorSet,lights,paint} from './kit.js';
window.createImageBitmap=undefined; // chat preview blocks blob fetches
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
    if(n==='Gown_Brocade')recolor(m.material,'#8c1a0c','#eda832');
    if(n==='Sleeve_Satin')recolor(m.material,'#3d070b','#a8231c');
    if(n==='Inner_Linen')m.material.color.set('#c9a06a');}

  /* ---- a new face: reshape the head (blink and talk shapes move with it) ---- */
  const faceMeshes=meshes.filter(m=>m.morphTargetInfluences),mat=n=>meshes.find(m=>m.material.name===n);
  const skinHead=mat('Skin_Head'),eyesM=mat('Eyes');
  const world=(m,i,v)=>m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld);
  const eyeC=[V(),V()],cnt=[0,0],tmp=V();
  for(let i=0;i<eyesM.geometry.attributes.position.count;i++){world(eyesM,i,tmp);const k=tmp.x>0?1:0;eyeC[k].add(tmp);cnt[k]++;}
  eyeC.forEach((c,k)=>c.divideScalar(cnt[k]));
  const eyeY=eyeC[0].y;let topY=-9,noseZ=-9,minZ=9;
  for(let i=0;i<skinHead.geometry.attributes.position.count;i++){world(skinHead,i,tmp);topY=Math.max(topY,tmp.y);minZ=Math.min(minZ,tmp.z);if(Math.abs(tmp.x)<.01&&Math.abs(tmp.y-(eyeY-.042))<.02)noseZ=Math.max(noseZ,tmp.z);}
  const cz=(noseZ+minZ)/2-.012,ss=THREE.MathUtils.smoothstep;
  const g2=(x,y,cx,cy,rx,ry)=>Math.exp(-(((x-cx)/rx)**2+((y-cy)/ry)**2));
  const warp=p=>{const q=p.clone();if(p.z<cz||p.y<eyeY-.17)return q;
    for(const c of eyeC){const w=g2(p.x,p.y,c.x,c.y,.024,.02);q.x+=(p.x-c.x)*.22*w;q.y+=(p.y-c.y)*.26*w;}
    const jaw=1-ss(p.y,eyeY-.1,eyeY-.035);q.x*=1-.11*jaw*ss(p.y,eyeY-.17,eyeY-.12);
    q.y+=.008*g2(p.x,p.y,0,eyeY-.115,.05,.03);
    const n=g2(p.x,p.y,0,eyeY-.043,.022,.022);q.x-=p.x*.22*n;q.z-=.006*n;q.y+=.003*n;
    const lip=g2(p.x,p.y,0,eyeY-.072,.03,.012);q.y+=(p.y-(eyeY-.072))*.22*lip;q.z+=.003*lip;
    return q;};
  for(const m of faceMeshes){const g=m.geometry,pa=g.attributes.position,n=pa.count;
    const base=[],deltas=(g.morphAttributes.position||[]).map(a=>{const o=[];for(let i=0;i<n;i++)o.push(V(a.getX(i),a.getY(i),a.getZ(i)));return o;});
    for(let i=0;i<n;i++)base.push(V(pa.getX(i),pa.getY(i),pa.getZ(i)));
    const fp=new THREE.BufferAttribute(new Float32Array(n*3),3);base.forEach((v,i)=>fp.setXYZ(i,v.x,v.y,v.z));g.setAttribute('position',fp);
    m.morphTargetInfluences.fill(0);
    // how the stored numbers map to the scene (same for the whole head at rest)
    const o=world(m,0,V()),cols=[0,1,2].map(k=>{const v=base[0].clone();v.setComponent(k,v.getComponent(k)+.01);fp.setXYZ(0,v.x,v.y,v.z);const d=world(m,0,V()).sub(o).multiplyScalar(100);fp.setXYZ(0,base[0].x,base[0].y,base[0].z);return d;});
    const L=new THREE.Matrix3().set(cols[0].x,cols[1].x,cols[2].x,cols[0].y,cols[1].y,cols[2].y,cols[0].z,cols[1].z,cols[2].z),inv=L.clone().invert();
    const w=base.map((_,i)=>world(m,i,V()));
    const nb=base.map((v,i)=>v.clone().add(warp(w[i]).sub(w[i]).applyMatrix3(inv)));
    deltas.forEach((d,t)=>{const na=new Float32Array(n*3);for(let i=0;i<n;i++){const moved=w[i].clone().add(d[i].clone().applyMatrix3(L));
        const x=base[i].clone().add(warp(moved).sub(moved).applyMatrix3(inv)).add(d[i]).sub(nb[i]);x.toArray(na,i*3);}
      g.morphAttributes.position[t]=new THREE.BufferAttribute(na,3);});
    // make-up painted onto the points of the face
    if(m===skinHead){const col=new Float32Array(n*3),c=new THREE.Color();
      for(let i=0;i<n;i++){const p=w[i];c.set('#f4cdb4');const mix=(hex,a)=>c.lerp(new THREE.Color(hex),Math.min(1,a));
        if(p.z>cz){for(const e of eyeC){mix('#8a4638',g2(p.x,p.y,e.x,e.y,.021,.014)*.55);mix('#ef9a86',g2(p.x,p.y,e.x*1.25,eyeY-.043,.02,.015)*.5);}
          mix('#cc5566',g2(p.x,p.y,0,eyeY-.066,.021,.007));
          for(const e of eyeC){const u=(p.x-e.x)*Math.sign(e.x),by=eyeY+.0235+.004*Math.cos((u-.004)*85)-Math.max(0,u)*.06;
            mix('#1c0b06',Math.exp(-(((p.y-by)/(.0042-u*.06))**4))*ss(u,-.026,-.016)*(1-ss(u,.022,.032))*.93);}
          const hl=eyeY+.068-p.x*p.x*8-Math.pow(Math.abs(p.x)/.082,8)*.07;mix('#0d0504',ss(p.y,hl-.004,hl+.005));}
        if(p.z<=cz+.035&&p.y>eyeY-.02)mix('#0d0504',1-ss(p.z,cz+.02,cz+.035));
        c.toArray(col,i*3);}
      g.setAttribute('color',new THREE.BufferAttribute(col,3));m.material=m.material.clone();m.material.vertexColors=true;m.material.roughness=.72;m.material.roughnessMap=null;m.material.metalnessMap=null;m.material.metalness=0;}
    nb.forEach((v,i)=>fp.setXYZ(i,v.x,v.y,v.z));g.boundingBox=g.boundingSphere=null;}
  const body=mat('Skin_Body');body.material.color.set('#f4cdb4');body.material.roughness=.72;body.material.roughnessMap=body.material.metalnessMap=null;body.material.metalness=0;
  mat('Eyebrows').material.color.set('#120805');mat('Eyelashes').material.color.set('#050202');
  eyesM.material.color.set('#e6d2c4');
  scene.updateMatrixWorld(true);

  /* ---- clothes in the style of the reference: cap, long open veil, rolled scarf, loose hair ---- */
  const hbn=[bone('Head_35'),bone('Neck_37'),bone('Chest_78')];
  const chin=eyeY-.118;
  const wHead=y=>{const a=ss(y,chin-.07,chin+.05),c=1-ss(y,chin-.17,chin-.05);return [a,Math.max(0,1-a-c),c*(1-a)];};
  const rig=(g,m,wf=wHead)=>{const p=g.attributes.position,si=[],sw=[];for(let i=0;i<p.count;i++){const w=wf(p.getY(i));si.push(0,1,2,0);sw.push(w[0],w[1],w[2],0);}
    g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));
    const k=new THREE.SkinnedMesh(g,m);k.castShadow=k.receiveShadow=true;k.frustumCulled=false;scene.add(k);k.updateMatrixWorld(true);k.bind(new THREE.Skeleton(hbn));return k;};
  const std=(map,o={})=>new THREE.MeshStandardMaterial({map,roughness:.85,side:THREE.DoubleSide,...o});
  const gold=new THREE.MeshStandardMaterial({color:'#d9a23b',metalness:.35,roughness:.45});
  const hairM=new THREE.MeshLambertMaterial({color:'#0d0605',side:THREE.DoubleSide});
  const RED='#a3200f';
  const plain=paint(RED,{seed:4,amt:.16});
  const veilTex=paint(RED,{seed:21,w:1024,h:512,amt:.13,draw:(g,w,h)=>{
    for(let x=0;x<w;x+=73){const gr=g.createLinearGradient(x,0,x+73,0);gr.addColorStop(0,'rgba(0,0,0,.3)');gr.addColorStop(.5,'rgba(255,190,140,.09)');gr.addColorStop(1,'rgba(0,0,0,.3)');g.fillStyle=gr;g.fillRect(x,0,73,h);}
    for(const x0 of[0,w-70]){g.fillStyle='#e2a63a';g.fillRect(x0,0,70,h);g.fillStyle='#8e1a0c';for(const d of[12,31,50])g.fillRect(x0+d,0,8,h);}
    g.fillStyle='#e2a63a';g.fillRect(0,h-26,w,12);g.fillRect(0,h-8,w,5);}});
  const rx=(topY-eyeY)*.0+.098;
  // veil: from the cap, open in front, falling wide over shoulders and back
  const prof=[[topY+.012,.05,.06],[topY-.035,rx+.026,.12],[eyeY,.142,.124],[chin,.16,.126],[chin-.09,.225,.145],[chin-.22,.262,.16],[chin-.38,.285,.185],[chin-.48,.29,.2]];
  const curve=new THREE.CatmullRomCurve3(prof.map(([y,x,z])=>V(x,y,z)),false,'centripetal');
  const NY=56,NA=96,pos=[],uv=[],idx=[],edges=[[],[]];
  for(let j=0;j<=NY;j++){const c=curve.getPoint(j/NY),f=j/NY;const open=.8+.12*ss(f,.3,1);
    for(let i=0;i<=NA;i++){const th=open+(Math.PI*2-2*open)*i/NA,fold=1+.055*Math.sin(th*13+f*3)*ss(f,.3,1);
      const zr=Math.cos(th)<0?c.z*(1+.12*ss(f,.3,1)):c.z;const p=V(Math.sin(th)*c.x*fold,c.y,cz+Math.cos(th)*zr*fold);
      pos.push(p.x,p.y,p.z);uv.push(i/NA,1-f);if(i===0)edges[0].push(p);if(i===NA)edges[1].push(p);}}
  for(let j=0;j<NY;j++)for(let i=0;i<NA;i++){const a=j*(NA+1)+i,c=a+NA+1;idx.push(a,c,a+1,a+1,c,c+1);}
  const vg=new THREE.BufferGeometry();vg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));vg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));vg.setIndex(idx);vg.computeVertexNormals();
  rig(vg,std(veilTex));
  const tube=(pts,r,m,closed=false,wf=wHead)=>rig(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,closed,'centripetal'),Math.max(24,pts.length*3),r,8,closed),m,wf);
  for(const e of edges)tube(e.slice(2),.0075,gold);
  // cap with a dark band underneath
  const capY=eyeY+.084,headOnly=()=>[1,0,0];
  const dome=new THREE.SphereGeometry(1,48,20,0,Math.PI*2,0,Math.PI/2);dome.scale(.125,topY+.042-capY,.133);dome.translate(0,capY,cz);
  rig(dome,std(plain),headOnly);
  const ring=(y,x,z,r,m,wf,droop=0,zoff=0)=>{const pts=[];for(let i=0;i<40;i++){const a=i/40*Math.PI*2;pts.push(V(Math.sin(a)*x,y-droop*Math.max(0,Math.cos(a))**2,cz+zoff+Math.cos(a)*z));}return tube(pts,r,m,true,wf);};
  ring(capY+.004,.12,.128,.013,hairM,headOnly);ring(capY+.02,.123,.131,.012,std(plain),headOnly);
  // thick rolled scarf under the chin
  for(let k=0;k<6;k++){const y=chin-.002-k*.028;ring(y,.069+k*.0135,.074+k*.0085,.0205+k*.0011,std(plain),wHead,.003+k*.013,.01);}
  // hair: a fitted shell over the scalp, temples and ears
  {const g=skinHead.geometry,n=g.attributes.position.count,P=[];for(let i=0;i<n;i++)P.push(world(skinHead,i,V()));
   const inHair=p=>{const ax=Math.abs(p.x),hl=eyeY+.066-p.x*p.x*7-.004*Math.exp(-((p.x/.006)**2))*-1;
     return (p.y>hl&&p.z>cz)||(ax>.062-Math.max(0,p.y-eyeY)*.2&&p.y>eyeY-.045&&p.z<cz+.066)||(p.z<=cz+.012&&p.y>eyeY-.05);};
   const ix=g.index.array,keep=[],map=new Map(),pts=[];
   for(let t=0;t<ix.length;t+=3){const tri=[ix[t],ix[t+1],ix[t+2]];if(tri.filter(i=>inHair(P[i])).length<2)continue;
     for(const i of tri){const key=P[i].toArray().map(v=>v.toFixed(4)).join();if(!map.has(key)){map.set(key,pts.length);pts.push(P[i].clone());}keep.push(map.get(key));}}
   const hg=new THREE.BufferGeometry().setFromPoints(pts);hg.setIndex(keep);hg.computeVertexNormals();
   const hn=hg.attributes.normal,hp2=hg.attributes.position;
   for(let i=0;i<pts.length;i++){const d=V(hn.getX(i),hn.getY(i),hn.getZ(i));if(d.dot(pts[i].clone().sub(V(0,eyeY,cz)))<0)d.negate();
     const comb=.0012*Math.sin(Math.atan2(pts[i].x,pts[i].y-eyeY+.05)*120),q=pts[i].clone().addScaledVector(d,.0055+comb);hp2.setXYZ(i,q.x,q.y,q.z);}
   hg.computeVertexNormals();rig(hg,hairM,headOnly);}
  // loose locks falling inside the veil
  for(const d of[-1,1])for(let i=0;i<6;i++){const o=(i-2.5)*.0045,w=Math.sin(i*2.3)*.004;
    tube([V(d*(.068+o*.4),eyeY+.012,cz+.05+o),V(d*(.089+o+w),eyeY-.045,cz+.055+o),V(d*(.078+o*1.5-w),chin+.012,cz+.062+o),V(d*(.09+o*2),chin-.022-Math.abs(o),cz+.05+o)],.0011,hairM);}
  // nose pin
  const pin=new THREE.Mesh(new THREE.SphereGeometry(.0027,10,8),gold);pin.position.set(.013,eyeY-.047,noseZ-.011);scene.add(pin);hbn[0].attach(pin);

  const fill=new THREE.PointLight('#e6ecff',.28,1.6,2);fill.position.set(-.16,eyeY+.04,.5);scene.add(fill);hbn[0].attach(fill);

  /* ---- acting ---- */
  const mixer=new THREE.AnimationMixer(model),acts={};for(const c of gltf.animations)acts[c.name]=mixer.clipAction(c);
  let cur;const play=(n,once)=>{const a=acts[n];if(a===cur)return;a.reset();a.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat);a.clampWhenFinished=true;a.play();if(cur)cur.crossFadeTo(a,.35,false);cur=a;};
  const face=meshes.filter(m=>m.morphTargetInfluences);
  // face shape numbers found by testing each one
  const MOODS={normal:{0:.13,1:.13},happy:{15:.8},smile:{12:.7},scared:{10:1,11:.22,7:.6,8:.6},sad:{10:.8,16:.8},angry:{16:.5,0:.25,1:.25,7:-.7,8:-.7},shock:{10:.6,11:.55,7:1,8:1}};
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
  window.peek=()=>{const h=new THREE.Vector3(0,eyeY-.04,0);cam.position.set(.06,eyeY-.02,.62);cam.lookAt(h);cam.fov=32;cam.updateProjectionMatrix();R.render(scene,cam);return meshes.filter(m=>m.visible&&m.morphTargetInfluences).map(m=>m.material.name+':'+m.geometry.attributes.position.count+':'+!!m.geometry.attributes.color);};
  window.seek=t=>{window.startScene();last=-1;for(let i=0;i<t*30;i++)update(1/30);draw();};
  if(window.TEST){window.done=true;return;}
  const c=new THREE.Clock();const frame=()=>{update(Math.min(c.getDelta(),.1));draw();requestAnimationFrame(frame);};frame();window.done=true;
});
