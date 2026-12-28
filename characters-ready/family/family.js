import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),ss=THREE.MathUtils.smoothstep;
const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});document.body.appendChild(R.domElement);
const fit=()=>{R.setSize(innerWidth,innerHeight);};fit();
const s=new THREE.Scene();s.background=new THREE.Color('#2a2a30');s.environment=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment()).texture;s.environmentIntensity=.75;
const l=new THREE.DirectionalLight('#fff',1.3);l.position.set(1,2,3);s.add(l);
const cam=new THREE.PerspectiveCamera(30,1,.01,100);
import {outfit,kurta} from './outfit.js';
import {wrap,shoes,tint,makeMocap,tpose,retarget} from './extras.js';
import {makeSari} from './women.js';
let MOCAP;const CLIPS={walk:'walk',run:'run',calm:'idle',nod:'agree',no:'headShake',sad:'sad_pose',sneak:'sneak_pose'};
function turnFeet(geo,B,H){const g=geo.index?geo.toNonIndexed():geo,p=g.attributes.position,nr=g.attributes.normal,cut=B.ftL.getWorldPosition(V()).y+H*.01;
 const c={};for(const s of[1,-1]){let x=0,z=0,k=0;for(let i=0;i<p.count;i++)if(p.getX(i)*s>0&&Math.abs(p.getY(i)-cut)<H*.012){x+=p.getX(i);z+=p.getZ(i);k++;}c[s]=[x/(k||1),z/(k||1)];}
 for(let i=0;i<p.count;i+=3){if((p.getY(i)+p.getY(i+1)+p.getY(i+2))/3>=cut)continue;const s=p.getX(i)+p.getX(i+1)+p.getX(i+2)>0?1:-1,[x,z]=c[s];
  for(let j=i;j<i+3;j++){p.setX(j,2*x-p.getX(j));p.setZ(j,2*z-p.getZ(j));if(nr){nr.setX(j,-nr.getX(j));nr.setZ(j,-nr.getZ(j));}}}
 return g;}
async function makeWoman(girl,dress,opts={}){const g=girl;
 const m=g.scene;const root=new THREE.Group();root.add(m);s.add(root);m.updateMatrixWorld(true);
 const meshes={},bones={};m.traverse(o=>{if(o.isMesh){meshes[o.material.name]=o;o.frustumCulled=false;}if(o.isBone)bones[o.name]=o;});
 const world=(mesh,i)=>mesh.getVertexPosition(i,V()).applyMatrix4(mesh.matrixWorld);
 const pts=mesh=>Array.from({length:mesh.geometry.attributes.position.count},(_,i)=>world(mesh,i));
 delete meshes.choker;const all=new THREE.Box3();Object.values(meshes).forEach(x=>pts(x).forEach(p=>all.expandByPoint(p)));
 const H=all.max.y-all.min.y;
 // eyes and mouth positions
 const ep=pts(meshes.material),eyes=[1,-1].map(d=>{const b=new THREE.Box3();ep.filter(p=>p.x*d>0).forEach(p=>b.expandByPoint(p));return {c:b.getCenter(V()),r:b.getSize(V()).x/2,front:b.max.z};});
 const D=Math.abs(eyes[0].c.x-eyes[1].c.x),eyeY=eyes[0].c.y;
 const gb=new THREE.Box3();pts(meshes.GumsMaterial).forEach(p=>gb.expandByPoint(p));
 const mouthY=gb.getCenter(V()).y,mz=gb.max.z;
 // add blink / mouth / smile shapes
 function shapes(mesh,fns){const geo=mesh.geometry,w=pts(mesh),n=w.length,a=geo.attributes.position;
  const base=V().fromBufferAttribute(a,0),o=world(mesh,0),cols=[0,1,2].map(k=>{a.setComponent(0,k,base.getComponent(k)+.01);const d=world(mesh,0).sub(o).multiplyScalar(100);a.setComponent(0,k,base.getComponent(k));return d;});
  const inv=new THREE.Matrix3().set(cols[0].x,cols[1].x,cols[2].x,cols[0].y,cols[1].y,cols[2].y,cols[0].z,cols[1].z,cols[2].z).invert();
  geo.morphTargetsRelative=true;geo.morphAttributes={position:fns.map(f=>{const arr=new Float32Array(n*3);w.forEach((p,i)=>f(p).applyMatrix3(inv).toArray(arr,i*3));return new THREE.BufferAttribute(arr,3);})};
  mesh.updateMorphTargets();}
 const blink=p=>{const d=V();for(const e of eyes){const dx=(p.x-e.c.x)/(D*.3),dy=p.y-e.c.y;if(Math.abs(dx)>1.25||dy<-D*.015||dy>D*.33||p.z<e.c.z)continue;
   const w=(1-ss(Math.abs(dx),.8,1.25))*(1-ss(dy,D*.17,D*.33));d.y=-w*(dy+D*.095*(1-dx*dx*.6));d.z=w*D*.035*Math.max(0,1-dx*dx);}return d;};
 const inMouth=p=>(1-ss(Math.abs(p.x),D*.3,D*.6))*ss(p.z,mz-D*.45,mz-D*.1);
 const seam=mouthY+D*.07,open=p=>{const d=V(),t=seam-p.y;if(t>0&&t<D*1.0)d.y=-D*.07*inMouth(p)*ss(t,0,D*.14)*(1-ss(t,D*.55,D*1.0));return d;};
 const smile=p=>{const d=V(),k=Math.exp(-(((Math.abs(p.x)-D*.36)/(D*.2))**2)-(((p.y-mouthY)/(D*.2))**2))*ss(p.z,mz-D*.6,mz-D*.2);d.y=D*.1*k;d.x=Math.sign(p.x)*D*.04*k;return d;};
 for(const n of['head','eyelash'])shapes(meshes[n],[blink,open,smile]);
 // bones
 const bone=p=>{const k=Object.keys(bones).find(k=>k.replace(/[._]/g,'').startsWith(p.replace(/[._]/g,'')));if(!k)throw Error('no bone '+p);return bones[k];};
 const B={hips:'spine_01',s1:'spine002',s2:'spine003',chest:'spine004',neck:'spine005',head:'spine006'};
 for(const d of['L','R'])Object.assign(B,{['ua'+d]:'upper_arm'+d,['fa'+d]:'forearm'+d,['h'+d]:'hand'+d,['th'+d]:'thigh'+d,['sh'+d]:'shin'+d,['ft'+d]:'foot'+d});
 for(const k in B)B[k]=bone(B[k]);
 const rest=new Map(Object.values(bones).map(b=>[b,[b.quaternion.clone(),b.position.clone()]]));
 const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
 const rot=(b,axis,a)=>{if(!a)return;b.parent.updateWorldMatrix(true,false);const pq=b.parent.getWorldQuaternion(new THREE.Quaternion());
   b.quaternion.premultiply(pq.clone().invert().multiply(new THREE.Quaternion().setFromAxisAngle(axis,a)).multiply(pq));};
 const sideL=Math.sign(B.uaL.getWorldPosition(V()).x);

 let lips=0;for(const p of pts(meshes.head))if(Math.abs(p.x)<D*.05&&Math.abs(p.y-seam)<D*.12)lips=Math.max(lips,p.z);
 const hole=new THREE.Mesh(new THREE.CircleGeometry(1,24),new THREE.MeshBasicMaterial({color:'#2a0507'}));hole.position.set(0,seam-D*.02,lips+D*.006);hole.visible=false;s.add(hole);B.head.attach(hole);
 meshes.luna.userData.index=Array.from(meshes.luna.geometry.index.array);
 if(opts.round){const h=meshes.head,w=pts(h),a=h.geometry.attributes.position,fp=new THREE.BufferAttribute(new Float32Array(a.count*3),3);for(let i=0;i<a.count;i++)fp.setXYZ(i,a.getX(i),a.getY(i),a.getZ(i));
  const base=V().fromBufferAttribute(fp,0);h.geometry.setAttribute('position',fp);const o=world(h,0),cols=[0,1,2].map(k=>{fp.setComponent(0,k,base.getComponent(k)+.01);const d=world(h,0).sub(o).multiplyScalar(100);fp.setComponent(0,k,base.getComponent(k));return d;});
  const inv=new THREE.Matrix3().set(cols[0].x,cols[1].x,cols[2].x,cols[0].y,cols[1].y,cols[2].y,cols[0].z,cols[1].z,cols[2].z).invert(),hz=B.head.getWorldPosition(V()).z;
  w.forEach((p,i)=>{if(p.z<hz)return;const low=1-ss(p.y,eyeY-D*1.2,eyeY-D*.2),chin=ss(p.y,eyeY-D*2.6,eyeY-D*1.7);const d=V(p.x*opts.round*low*chin,0,0).applyMatrix3(inv);fp.setXYZ(i,fp.getX(i)+d.x,fp.getY(i)+d.y,fp.getZ(i)+d.z);});
  h.material=h.material.clone();h.material.color.set(opts.skin);meshes.luna.material=meshes.luna.material.clone();meshes.luna.material.color.set(opts.skin);meshes.brow.material.color.set('#3a2a22');}
 if(dress){
  // match her arm angle to the dress, then bind the dress to her skeleton
  const sideL0=Math.sign(B.uaL.getWorldPosition(V()).x);
  for(const d of['L','R'])rot(B['ua'+d],Z,-(d==='L'?1:-1)*sideL0*(opts.arm??.06));m.updateMatrixWorld(true);
  const dm=dress.scene;s.add(dm);dm.updateMatrixWorld(true);
  let list=[];dm.traverse(o=>{if(o.isMesh)list.push(o);});
  if(opts.right){const bb=new THREE.Box3().setFromObject(dm),mid=bb.getCenter(V()).x;list=list.filter(o=>new THREE.Box3().setFromObject(o).getCenter(V()).x>mid);}
  const dpts=list.map(o=>Array.from({length:o.geometry.attributes.position.count},(_,i)=>o.getVertexPosition(i,V()).applyMatrix4(o.matrixWorld)));
  const db=new THREE.Box3();dpts.forEach(a=>a.forEach(p=>db.expandByPoint(p)));
  const k=H*(opts.fit??1.0)/(db.max.y-db.min.y),dc=db.getCenter(V());
  const chestZ=B.chest.getWorldPosition(V()).z;
  const place=opts.place??(p=>V((p.x-dc.x)*k*(opts.wide??1),(p.y-db.min.y)*k+all.min.y,(p.z-dc.z)*k+chestZ+(opts.z??0)));
  // body points we can copy bone weights from
  const src=[];const body=meshes.luna,hd=meshes.head;
  const names=body.skeleton.bones.map(b=>b.name);
  for(const sm of[body,meshes.nightgown,hd]){if(!sm)continue;const g=sm.geometry,si=g.attributes.skinIndex,sw=g.attributes.skinWeight;
   for(let i=0;i<si.count;i+=sm===hd?4:1){const idx=[0,1,2,3].map(c=>si.getComponent(i,c)),wt=[0,1,2,3].map(c=>sw.getComponent(i,c));
    const main=sm.skeleton.bones[idx[wt.indexOf(Math.max(...wt))]].name.replace(/[._]/g,'');
    src.push({p:world(sm,i),idx:idx.map(j=>names.indexOf(sm.skeleton.bones[j].name)),wt,arm:/upperarm|forearm|hand|palm|^f|thumb|shoulder/.test(main),leg:/thigh|shin|foot|toe|heel/.test(main)});}}
  const bi=n=>body.skeleton.bones.indexOf(n);
  const hipY=B.thL.getWorldPosition(V()).y,kneeY=B.shL.getWorldPosition(V()).y,shX=Math.abs(B.uaL.getWorldPosition(V()).x);
  const thighs={L:B.thL,R:B.thR},sL=sideL0;
  list.forEach((o,n)=>{if(opts.noveil){let lo=1e9,hi=-1e9;for(const q of dpts[n]){const y=place(q).y;lo=Math.min(lo,y);hi=Math.max(hi,y);}if(lo>all.min.y+H*.6&&hi>all.min.y+H*.9){return;}}
   const geo=o.geometry.clone();for(const a of['skinIndex','skinWeight'])geo.deleteAttribute(a);
   const count=dpts[n].length,pos=new Float32Array(count*3),SI=new Uint16Array(count*4),SW=new Float32Array(count*4);
   const nm=new THREE.Matrix3().getNormalMatrix(o.matrixWorld),na=o.geometry.attributes.normal,no=new Float32Array(count*3),cache=new Map();
   dpts[n].forEach((q,i)=>{const p=place(q);p.toArray(pos,i*3);if(na)V().fromBufferAttribute(na,i).applyMatrix3(nm).normalize().toArray(no,i*3);
    let idx,wt;
    if(!opts.whole&&p.y<hipY+H*.02&&(Math.abs(p.x)<shX*1.9||opts.full)){ // skirt: hips, a little of the nearer leg
      const d=p.x*sL>0?'L':'R',f=.55*ss(hipY-p.y,0,hipY-kneeY)*ss(Math.abs(p.x),0,H*.05);
      idx=[bi(B.hips),bi(thighs[d]),0,0];wt=[1-f,f,0,0];}
    else{const key=[p.x,p.y,p.z].map(v=>Math.round(v/(H*.012))).join();let best=cache.get(key);
      if(!best){let sleeve=Math.abs(p.x)>shX*1.15&&p.y<B.uaL.getWorldPosition(V()).y+H*.02;
        if(opts.whole&&sleeve){const d=p.x*sL>0?'L':'R',P0=[B['ua'+d],B['fa'+d],B['h'+d]].map(b=>b.getWorldPosition(V()));P0.push(P0[2].clone().add(P0[2].clone().sub(P0[1]).multiplyScalar(.6)));
          sleeve=[0,1,2].some(k=>new THREE.Line3(P0[k],P0[k+1]).closestPointToPoint(p,true,V()).distanceTo(p)<H*.05);}let bd=1e9;
        for(const c of src){if(sleeve?!c.arm:(c.leg&&!(opts.whole&&p.y<hipY)))continue;const d=c.p.distanceToSquared(p);if(d<bd){bd=d;best=c;}}cache.set(key,best);}
      idx=best.idx;wt=best.wt;
      const hang=ss(Math.sqrt(best.p.distanceToSquared(p)),H*.045,H*.14)*.65;
      if(!opts.whole&&hang>0&&best.arm){let t=key+'t',b2=cache.get(t);if(!b2){let bd=1e9;for(const c of src){if(c.arm||c.leg)continue;const d=c.p.distanceToSquared(p);if(d<bd){bd=d;b2=c;}}cache.set(t,b2);}
        const mix=new Map();best.idx.forEach((j,c)=>mix.set(j,(mix.get(j)||0)+best.wt[c]*(1-hang)));b2.idx.forEach((j,c)=>mix.set(j,(mix.get(j)||0)+b2.wt[c]*hang));
        const top=[...mix].sort((a,b)=>b[1]-a[1]).slice(0,4),sum=top.reduce((a,e)=>a+e[1],0);while(top.length<4)top.push([0,0]);idx=top.map(e=>e[0]);wt=top.map(e=>e[1]/sum);}}
    SI.set(idx,i*4);SW.set(wt,i*4);});
   geo.morphAttributes={};geo.deleteAttribute('tangent');
   geo.setAttribute('position',new THREE.BufferAttribute(pos,3));if(na)geo.setAttribute('normal',new THREE.BufferAttribute(no,3));
   geo.setAttribute('skinIndex',new THREE.BufferAttribute(SI,4));geo.setAttribute('skinWeight',new THREE.BufferAttribute(SW,4));
   const mat=o.material.clone();mat.side=THREE.DoubleSide;mat.normalMap=null;if(mat.metalness!==undefined){mat.metalness=Math.min(mat.metalness,.15);mat.roughness=Math.max(mat.roughness,.65);mat.metalnessMap=mat.roughnessMap=null;}
   if(opts.tint&&mat.map){mat.map=tint(mat.map,opts.tint);mat.color.set('#ffffff');}
   const sk=new THREE.SkinnedMesh(opts.backFeet?turnFeet(geo,B,H):geo,mat);sk.frustumCulled=false;m.parent.add(sk);sk.updateMatrixWorld(true);
   sk.bind(new THREE.Skeleton(body.skeleton.bones),sk.matrixWorld);});
  s.remove(dm);
  if(opts.whole){for(const k of Object.keys(meshes))meshes[k].visible=false;}
  // hide the nightgown and the skin that the dress covers
  if(meshes.nightgown)meshes.nightgown.visible=false;
  {const g=body.geometry,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,ix=g.index.array,keep=[];
   const show=i=>{let b=0,w=-1;for(let c=0;c<4;c++)if(sw.getComponent(i,c)>w){w=sw.getComponent(i,c);b=si.getComponent(i,c);}
     return /hand|palm|^f|thumb|foot|toe|heel|spine00[567]|face/.test(body.skeleton.bones[b].name.replace(/[._]/g,''));};
   for(let i=0;i<ix.length;i+=3)if(show(ix[i])&&show(ix[i+1])&&show(ix[i+2]))keep.push(ix[i],ix[i+1],ix[i+2]);g.setIndex(keep);}
  // hair: keep only the front strands under a veil
  if(opts.veil){const g=meshes.hair.geometry,w=pts(meshes.hair),ix=g.index.array,keep=[],hz=B.head.getWorldPosition(V()).z;
   for(let i=0;i<ix.length;i+=3){const t3=[ix[i],ix[i+1],ix[i+2]];if(t3.every(j=>(w[j].z>hz+D*.25&&w[j].y>eyeY-D*2.4)||w[j].y>eyeY+D*.85))keep.push(...t3);}g.setIndex(keep);}
  for(const b of rest.keys()){const[q,p]=rest.get(b);b.quaternion.copy(q);b.position.copy(p);}m.updateMatrixWorld(true);
 }
 if(opts.outfit&&!opts.outfit.chadar){const body=meshes.luna,g=body.geometry,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,ix=g.index.array,keep=[];meshes.nightgown.visible=false;
  const show=i=>{let b=0,w=-1;for(let c=0;c<4;c++)if(sw.getComponent(i,c)>w){w=sw.getComponent(i,c);b=si.getComponent(i,c);}return /hand|palm|^f|thumb|foot|toe|heel|spine00[567]|face/.test(body.skeleton.bones[b].name.replace(/[._]/g,''));};
  for(let i=0;i<ix.length;i+=3)if(show(ix[i])&&show(ix[i+1])&&show(ix[i+2]))keep.push(ix[i],ix[i+1],ix[i+2]);g.setIndex(keep);
  const hg=meshes.hair.geometry,w=pts(meshes.hair),hx=hg.index.array,hk=[],hz=B.head.getWorldPosition(V()).z;for(let i=0;i<hx.length;i+=3){const t3=[hx[i],hx[i+1],hx[i+2]];if(t3.every(j=>(w[j].z>hz+D*.25&&w[j].y>eyeY-D*2.0)||w[j].y>eyeY+D*.85))hk.push(...t3);}hg.setIndex(hk);}
 if(opts.outfit)outfit({s,m,meshes,B,H,D,eyeY,all,pts,world,opts});
 const tp=tpose(B,rest);m.updateMatrixWorld(true);
 if(opts.shoes)shoes({m,meshes,H,color:opts.shoes});
 if(opts.hood){meshes.hair.visible=false;wrap({m,meshes,B,H,D,eyeY,all,o:{...opts.hood,bottom:B.neck.getWorldPosition(V()).y-H*.062}});}
 if(opts.cloak){const sd=Math.sign(B.uaL.getWorldPosition(V()).x);rot(B.uaL,Z,-sd*.55);rot(B.uaR,Z,sd*.55);m.updateMatrixWorld(true);meshes.hair.visible=false;const under=[];m.parent.traverse(x=>{if(x.isMesh)under.push(x);});wrap({m,meshes,B,H,D,eyeY,all,o:{...opts.cloak,cloak:true,margin:.016,bottom:B.ftL.getWorldPosition(V()).y+H*.05}});for(const[b,[q]]of rest)b.quaternion.copy(q);m.updateMatrixWorld(true);
  // nothing stays under the chadar (hands, clothes, legs), so no motion can push them through it
  {const lo=B.ftL.getWorldPosition(V()).y+H*.09,hi=B.neck.getWorldPosition(V()).y-H*.025;under.forEach(x=>{const g=x.geometry,p=[...Array(g.attributes.position.count).keys()].map(i=>x.getVertexPosition(i,V()).applyMatrix4(x.matrixWorld)),ix=g.index?g.index.array:[...p.keys()],keep=[];
    for(let i=0;i<ix.length;i+=3){const a=[ix[i],ix[i+1],ix[i+2]];if(!a.every(k=>p[k].y>lo&&(p[k].y<hi||Math.abs(p[k].x-B.head.getWorldPosition(V()).x)>H*.1)))keep.push(...a);}g.setIndex(keep);});}}
 let act='idle',mood='normal',t=opts.phase??0;
 function pose(dt){t+=dt;for(const[b,[q,p]]of rest){b.quaternion.copy(q);b.position.copy(p);}root.position.y=0;root.rotation.y=opts.ry??0;m.updateMatrixWorld(true);
  const sn=Math.sin,br=sn(t*1.7);
  // relaxed arms
  let armDown={L:opts.down??.55,R:opts.down??.55},fw={L:0,R:0},el={L:.18,R:.18},side={L:0,R:0},head=[0,0,0],spine=0;
  head=[br*.015,sn(t*.5)*.05,0];
  if(act==='walk'&&!opts.cloak){const c=t*5.2;for(const[d,ph]of[['L',0],['R',Math.PI]]){const a=sn(c+ph);rot(B['th'+d],X,-a*.42);rot(B['sh'+d],X,Math.max(0,sn(c+ph+1.6))*.75);rot(B['ft'+d],X,-Math.max(0,sn(c+ph+1.6))*.2);fw[d]=-a*.3;el[d]=.25;}
   root.position.y=Math.abs(sn(c))*H*.012;spine=.04;}
  if(act==='wave'){armDown.R=-.2;el.R=0;head[2]=-.08;}
  if(act==='talk'){fw.R=.45+sn(t*2.1)*.15;el.R=1.0+sn(t*3.3)*.25;fw.L=.15;el.L=.6+sn(t*2.6)*.2;head=[sn(t*3.1)*.05,sn(t*1.3)*.12,sn(t*1.9)*.04];}
  if(act==='look'){head=[0,sn(t*1.5)*.7,0];rot(B.chest,Y,sn(t*1.5)*.18);}
  if(act==='scared'){for(const d of['L','R']){fw[d]=.55;el[d]=2.0;armDown[d]=.45;}head=[.1,sn(t*9)*.05,0];spine=-.08;}
  if(opts.cloak){armDown={L:.55,R:.55};fw={L:0,R:0};el={L:.18,R:.18};}
  if(act==='turn')root.rotation.y=t*1.2;
  m.updateMatrixWorld(true);
  rot(B.s1,X,spine);rot(B.chest,X,br*.012);
  for(const d of['L','R']){const k=(d==='L'?1:-1)*sideL,ua=B['ua'+d],fa=B['fa'+d];
   rot(ua,Z,-k*armDown[d]);rot(ua,X,-fw[d]);rot(fa,X,-el[d]);}
  if(act==='wave'){const k=-sideL;rot(B.faR,Z,k*(1.5+sn(t*8)*.35));}
  if(CLIPS[act]&&MOCAP){const f=MOCAP(CLIPS[act],t);for(const[b,[q]]of rest)b.quaternion.copy(q);f.rest=rest;retarget(B,tp,f,opts.cloak,opts.dress&&!opts.whole?.5:1);if(opts.cloak){m.updateMatrixWorld(true);const sd=Math.sign(B.uaL.getWorldPosition(V()).x-B.uaR.getWorldPosition(V()).x);rot(B.uaL,Z,-sd*.55);rot(B.uaR,Z,sd*.55);}root.position.y=f.bob*H*.5;}
  rot(B.neck,X,head[0]*.4);rot(B.head,X,head[0]);rot(B.head,Y,head[1]);rot(B.head,Z,head[2]);
  const bl=t%3.6<.16?1:0,talk=act==='talk'?Math.abs(sn(t*9)*sn(t*3.7+1)):0;
  const o=mood==='shock'?.9:talk,sm=mood==='smile'?1:0;
  hole.visible=o>.05&&!opts.whole;hole.scale.set(D*.2,D*.075*o,1);
  for(const n of['head','eyelash']){const f=meshes[n].morphTargetInfluences;f[0]=mood==='closed'?1:bl;f[1]=o;f[2]=sm;}
  m.updateMatrixWorld(true);}
 const holder=new THREE.Group();s.add(holder);holder.add(root);
 const sc=opts.scale??1,wd=opts.build??1;holder.scale.set(sc*wd,sc,sc*wd);holder.position.set(opts.x??0,0,opts.zz??0);
 if(opts.hair)meshes.hair.material.color.set(opts.hair);if(opts.eyes)meshes.material.material.color.set(opts.eyes);
 return {H:H*sc,eyeY:eyeY*sc,D,head:B.head,root,holder,set(a,mo){act=a;mood=mo??mood;},mood(x){mood=x;},restart(tt=0){t=tt;},pose};}

async function makeBoy(g,opts={}){const m=g.scene;const root=new THREE.Group();root.add(m);s.add(root);m.updateMatrixWorld(true);
 const meshes={},bones={};m.traverse(o=>{if(o.isMesh){meshes[o.material.name]=o;o.frustumCulled=false;}if(o.isBone)bones[o.name]=o;});
 const world=(x,i)=>x.getVertexPosition(i,V()).applyMatrix4(x.matrixWorld),pts=x=>Array.from({length:x.geometry.attributes.position.count},(_,i)=>world(x,i));
 const all=new THREE.Box3();Object.values(meshes).forEach(x=>pts(x).forEach(p=>all.expandByPoint(p)));const H=all.max.y-all.min.y;
 const bone=p=>{const k=Object.keys(bones).find(k=>k.replace(/[._:]/g,'').startsWith('mixamorig'+p));if(!k)throw Error('no bone '+p);return bones[k];};
 const B={hips:'Hips',s1:'Spine',chest:'Spine2',neck:'Neck',head:'Head'};
 for(const[d,D0]of[['L','Left'],['R','Right']])Object.assign(B,{['ua'+d]:D0+'Arm',['fa'+d]:D0+'ForeArm',['th'+d]:D0+'UpLeg',['sh'+d]:D0+'Leg',['ft'+d]:D0+'Foot'});
 for(const k in B)B[k]=bone(B[k]);
 const rest=new Map(Object.values(bones).map(b=>[b,[b.quaternion.clone(),b.position.clone()]]));
 const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
 const rot=(b,axis,a)=>{if(!a)return;b.parent.updateWorldMatrix(true,false);const pq=b.parent.getWorldQuaternion(new THREE.Quaternion());b.quaternion.premultiply(pq.clone().invert().multiply(new THREE.Quaternion().setFromAxisAngle(axis,a)).multiply(pq));};
 const tp=tpose(B,rest),sideL=-Math.sign(B.uaL.getWorldPosition(V()).x),D=H*.04,eyeY=all.min.y+H*.88,hole={visible:false,scale:V()};
 kurta({s,m,meshes,B,H,all,pts,world,bones:Object.values(bones)});
 let act='idle',mood='normal',t=opts.phase??0;
 function pose(dt){t+=dt;for(const[b,[q,p]]of rest){b.quaternion.copy(q);b.position.copy(p);}root.position.y=0;root.rotation.y=opts.ry??0;m.updateMatrixWorld(true);
  const sn=Math.sin,br=sn(t*1.7);
  // relaxed arms
  let armDown={L:opts.down??.55,R:opts.down??.55},fw={L:0,R:0},el={L:.18,R:.18},side={L:0,R:0},head=[0,0,0],spine=0;
  head=[br*.015,sn(t*.5)*.05,0];
  if(act==='walk'&&!opts.cloak){const c=t*5.2;for(const[d,ph]of[['L',0],['R',Math.PI]]){const a=sn(c+ph);rot(B['th'+d],X,-a*.42);rot(B['sh'+d],X,Math.max(0,sn(c+ph+1.6))*.75);rot(B['ft'+d],X,-Math.max(0,sn(c+ph+1.6))*.2);fw[d]=-a*.3;el[d]=.25;}
   root.position.y=Math.abs(sn(c))*H*.012;spine=.04;}
  if(act==='wave'){armDown.R=-.2;el.R=0;head[2]=-.08;}
  if(act==='talk'){fw.R=.45+sn(t*2.1)*.15;el.R=1.0+sn(t*3.3)*.25;fw.L=.15;el.L=.6+sn(t*2.6)*.2;head=[sn(t*3.1)*.05,sn(t*1.3)*.12,sn(t*1.9)*.04];}
  if(act==='look'){head=[0,sn(t*1.5)*.7,0];rot(B.chest,Y,sn(t*1.5)*.18);}
  if(act==='scared'){for(const d of['L','R']){fw[d]=.55;el[d]=2.0;armDown[d]=.45;}head=[.1,sn(t*9)*.05,0];spine=-.08;}
  if(opts.cloak){armDown={L:.55,R:.55};fw={L:0,R:0};el={L:.18,R:.18};}
  if(act==='turn')root.rotation.y=t*1.2;
  m.updateMatrixWorld(true);
  rot(B.s1,X,spine);rot(B.chest,X,br*.012);
  for(const d of['L','R']){const k=(d==='L'?1:-1)*sideL,ua=B['ua'+d],fa=B['fa'+d];
   rot(ua,Z,-k*armDown[d]);rot(ua,X,-fw[d]);rot(fa,X,-el[d]);}
  if(act==='wave'){const k=-sideL;rot(B.faR,Z,k*(1.5+sn(t*8)*.35));}
  if(CLIPS[act]&&MOCAP){const f=MOCAP(CLIPS[act],t);for(const[b,[q]]of rest)b.quaternion.copy(q);f.rest=rest;retarget(B,tp,f,opts.cloak,opts.dress&&!opts.whole?.5:1);if(opts.cloak){m.updateMatrixWorld(true);const sd=Math.sign(B.uaL.getWorldPosition(V()).x-B.uaR.getWorldPosition(V()).x);rot(B.uaL,Z,-sd*.55);rot(B.uaR,Z,sd*.55);}root.position.y=f.bob*H*.5;}
  rot(B.neck,X,head[0]*.4);rot(B.head,X,head[0]);rot(B.head,Y,head[1]);rot(B.head,Z,head[2]);
  const bl=t%3.6<.16?1:0,talk=act==='talk'?Math.abs(sn(t*9)*sn(t*3.7+1)):0;
  const o=mood==='shock'?.9:talk,sm=mood==='smile'?1:0;
  hole.visible=o>.05;hole.scale.set(D*.2,D*.075*o,1);
  
  m.updateMatrixWorld(true);}
 const holder=new THREE.Group();s.add(holder);holder.add(root);const sc=opts.tall?opts.tall/H:opts.scale??1;holder.scale.setScalar(sc);const mid=B.hips.getWorldPosition(V());holder.position.set((opts.x??0)-mid.x*sc,-all.min.y*sc,(opts.zz??0)-mid.z*sc);
 return {H:H*sc,head:B.head,root,holder,set(a,mo){act=a;mood=mo??mood;},mood(x){mood=x;},restart(tt=0){t=tt;},pose};}

const L=new GLTFLoader();L.setMeshoptDecoder(MeshoptDecoder);
window.createImageBitmap=undefined;
const load=b64=>new Promise((ok,no)=>L.parse(Uint8Array.from(atob(b64),c=>c.charCodeAt(0)).buffer,'',ok,no));
(async()=>{
 MOCAP=makeMocap(await load(window.MOCAPGLB));
 const W=[];for(const c of window.CAST){const w=c.sari?makeSari(await load(window.DRESS.sari),await load(window.DRESS.suit),c,s,MOCAP):c.boy?await makeBoy(await load(window.DRESS.boy),c):await makeWoman(await load(window.GIRL),c.dress?await load(window.DRESS[c.dress]):null,c);w.name=c.name;w.cast=c;W.push(w);}
 const fl=new THREE.Mesh(new THREE.CircleGeometry(4,48),new THREE.MeshStandardMaterial({color:'#3a332e',roughness:1}));fl.rotation.x=-Math.PI/2;fl.position.y=-.005;s.add(fl);
 let view='all',sel=0;
 function draw(){W.forEach(w=>w.holder.visible=true);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();const h=Math.max(...W.map(w=>w.H)),tan=Math.tan(cam.fov*Math.PI/360);
  if(view==='side'||view==='back'){const p=W[sel].holder.position,y=W[sel].H*.5;W.forEach((w,k)=>w.holder.visible=k===sel);cam.position.set(p.x+(view==='side'?h*2.7:0),y+h*.1,p.z-(view==='back'?h*2.7:0));cam.lookAt(p.x,y,p.z);}else if(view==='feet'){const p=W[sel].holder.position;cam.position.set(p.x+.02,h*.16,p.z+1.25);cam.lookAt(p.x,h*.06,p.z);}else if(view==='face'){const w=W[sel],p=w.head.getWorldPosition(V());cam.position.set(p.x,p.y+h*.02,p.z+h*.6);cam.lookAt(p.x,p.y,p.z);}
  else{const xs=view==='one'?[W[sel].holder.position.x]:W.map(w=>w.holder.position.x),x=(Math.min(...xs)+Math.max(...xs))/2,wide=Math.max(...xs)-Math.min(...xs)+h*.7;
   const dist=Math.max(h*1.3/2/tan,wide/2/tan/cam.aspect);cam.position.set(x,h*.55,dist);cam.lookAt(x,h*.52,0);}
  R.render(s,cam);}
 window.shot=(acts,mo,v,tt,i=0)=>{view=v;sel=i;W.forEach((w,k)=>{w.set(Array.isArray(acts)?acts[k%acts.length]:acts,mo);w.restart(tt);w.pose(0);});draw();};
 const ui=document.createElement('div');ui.style.cssText='position:fixed;top:8px;left:8px;right:8px;display:flex;flex-wrap:wrap;gap:6px';document.body.appendChild(ui);
 const btn=(n,f)=>{const b=document.createElement('button');b.textContent=n;b.style.cssText='font:15px sans-serif;padding:7px 10px';b.onclick=f;ui.appendChild(b);return b;};
 const who=()=>view==='all'?W:[W[sel]];
 ['idle','walk','run','calm','nod','no','sad','sneak','wave','talk','look','scared','turn'].forEach(a=>btn(a,()=>who().forEach(w=>{w.set(a);w.restart();})));
 ['normal','smile','shock','closed'].forEach(a=>btn(a==='closed'?'eyes closed':a+' face',()=>who().forEach(w=>w.mood(a))));
 btn('everyone',()=>view='all');W.forEach((w,i)=>btn(w.name,()=>{sel=i;view='one';}));btn('close face',()=>view=view==='face'?'one':'face');
 addEventListener('resize',fit);
 if(!window.TEST){const c=new THREE.Clock();R.setAnimationLoop(()=>{const d=Math.min(c.getDelta(),.1);W.forEach(w=>w.pose(d));draw();});}window.done=true;})();
