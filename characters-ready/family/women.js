// Mehar and Ami: the CC BY sari woman's body and face, in the CC BY embroidered shalwar kameez, with our own skeleton.
import * as THREE from 'three';
import {wrap,shoes,tint,makeMocap,tpose,retarget} from './extras.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),ss=THREE.MathUtils.smoothstep,X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
// joints measured on the model (T pose, metres): name, parent, position, end of the bone
const J=[['hips',null,[0,.93,0],[0,1.03,0]],['spine','hips',[0,1.03,0],[0,1.17,.01]],['chest','spine',[0,1.17,.01],[0,1.38,.02]],['neck','chest',[0,1.40,.02],[0,1.46,.03]],['head','neck',[0,1.46,.03],[0,1.65,.03]]];
for(const[s,k]of[['L',1],['R',-1]])J.push(['upperArm'+s,'chest',[k*.165,1.325,.01],[k*.40,1.315,.015]],['foreArm'+s,'upperArm'+s,[k*.40,1.315,.015],[k*.625,1.30,.02]],['hand'+s,'foreArm'+s,[k*.625,1.30,.02],[k*.75,1.29,.02]],
 ['thigh'+s,'hips',[k*.09,.90,0],[k*.125,.50,.03]],['shin'+s,'thigh'+s,[k*.125,.50,.03],[k*.17,.085,0]],['foot'+s,'shin'+s,[k*.17,.085,0],[k*.18,.025,.11]],['toe'+s,'foot'+s,[k*.18,.025,.11],[k*.19,.02,.19]]);
const attrs=(g,w,bones)=>{const si=[],sw=[];for(const e of w){const t=e.slice(0,4);while(t.length<4)t.push([bones[0],0]);const sum=t.reduce((a,x)=>a+x[1],0)||1;for(const[b,v]of t){si.push(bones.indexOf(b));sw.push(v/sum);}}
 g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));};
// world-space copy of a loaded mesh, as plain floats
function bake(o){const g=o.geometry,n=g.attributes.position.count,P=new Float32Array(n*3),uv=g.attributes.uv,U=uv?new Float32Array(n*2):null;
 for(let i=0;i<n;i++){o.getVertexPosition(i,V()).applyMatrix4(o.matrixWorld).toArray(P,i*3);if(U){U[i*2]=uv.getX(i);U[i*2+1]=uv.getY(i);}}
 const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.BufferAttribute(P,3));if(U)out.setAttribute('uv',new THREE.BufferAttribute(U,2));
 out.setIndex(Array.from(g.index?g.index.array:Array(n).keys()));out.computeVertexNormals();return out;}
const crop=(g,keep)=>{const p=g.attributes.position,ix=g.index.array,out=[];for(let i=0;i<ix.length;i+=3){const t=[ix[i],ix[i+1],ix[i+2]];if(t.every(k=>keep(p.getX(k),p.getY(k),p.getZ(k))))out.push(...t);}g.setIndex(out);return g;};

export function makeSari(model,suit,opts,scene,mocap){
 const root=new THREE.Group(),m=new THREE.Group();root.add(m);
 const bones={},B0={};for(const[n,par,p]of J){const b=new THREE.Bone();b.name=n;bones[n]=b;B0[n]=V(...p);b.position.copy(V(...p).sub(par?B0[par]:V()));(par?bones[par]:m).add(b);}
 const list=Object.values(bones);root.updateMatrixWorld(true);
 const segs=J.map(([n,,a,b])=>({n,l:new THREE.Line3(V(...a),V(...b))}));
 const weigh=p=>{if(p.y>1.475&&Math.abs(p.x)<.16)return [[bones.head,1]];
  const c=segs.filter(s=>{const side=/[LR]$/.exec(s.n)?.[0];if(!side)return true;if((side==='L')!==(p.x>0))return false;return /Arm|hand/.test(s.n)?Math.abs(p.x)>.12&&p.y>1.15:p.y<.99;})
   .map(s=>[bones[s.n],1/Math.pow(s.l.closestPointToPoint(p,true,V()).distanceTo(p)+.006,7)]).sort((a,b)=>b[1]-a[1]).slice(0,4);
  const sum=c.reduce((a,e)=>a+e[1],0);return c.map(([b,v])=>[b,v/sum]);};
 const add=(g,mat,w)=>{attrs(g,w,list);const k=new THREE.SkinnedMesh(g,mat);k.frustumCulled=false;root.add(k);k.updateMatrixWorld(true);k.bind(new THREE.Skeleton(list),k.matrixWorld);return k;};
 const meshes={};
 model.scene.updateMatrixWorld(true);const parts=[];model.scene.traverse(o=>{if(o.isMesh)parts.push(o);});
 for(const o of parts){const name=o.parent.name+' '+o.name+' '+(o.material.name||'');const g=bake(o);
  if(/SAREE|blouse/i.test(name))continue;
  const hair=/HAIR/i.test(name),isBody=/FACE/i.test(name);
  if(isBody)crop(g,(x,y,z)=>y>1.34&&Math.abs(x)<.085||y>1.40&&Math.abs(x)<.16||Math.abs(x)>.50||y<.14); // skin under the clothes is removed
  if(hair)crop(g,(x,y,z)=>y>1.53&&z>.035); // only the front strands show under the shawl
  if(!g.index.count)continue;
  const mat=o.material.clone();mat.side=THREE.DoubleSide;mat.roughness=Math.max(mat.roughness??1,.7);mat.metalness=0;mat.metalnessMap=mat.roughnessMap=mat.normalMap=null;
  if(hair&&opts.hair)mat.color.set(opts.hair);if(isBody)mat.color.set(opts.skin??'#dcae94');
  const P=g.attributes.position;const k=add(g,mat,Array.from({length:P.count},(_,i)=>weigh(V().fromBufferAttribute(P,i))));
  if(isBody)meshes.luna=k;}
 // drop the arms to the angle of the sleeves, bind the suit there, then go back to the T pose
 const rot=(b,axis,a)=>{if(!a)return;b.parent.updateWorldMatrix(true,false);const pq=b.parent.getWorldQuaternion(new THREE.Quaternion());b.quaternion.premultiply(pq.clone().invert().multiply(new THREE.Quaternion().setFromAxisAngle(axis,a)).multiply(pq));};
 const rest=new Map(list.map(b=>[b,[b.quaternion.clone(),b.position.clone()]]));
 rot(bones.upperArmL,Z,-1.36);rot(bones.upperArmR,Z,1.36);root.updateMatrixWorld(true);
 const sm=suit.scene;sm.rotation.y=-Math.PI/2;sm.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(sm),c=box.getCenter(V()),k=(1.425-.085)/(box.max.y-box.min.y);
 const armSeg=['L','R'].map(s=>{const a=bones['upperArm'+s].getWorldPosition(V()),b=bones['foreArm'+s].getWorldPosition(V()),h=bones['hand'+s].getWorldPosition(V());return [new THREE.Line3(a,b),new THREE.Line3(b,h)];});
 const maps=new Map(),sl=[];sm.traverse(o=>{if(o.isMesh)sl.push(o);});
 for(const o of sl){const g=bake(o),P=g.attributes.position,W=[];
  for(let i=0;i<P.count;i++){const p=V((P.getX(i)-c.x)*k*(opts.wide??1),(P.getY(i)-box.min.y)*k+.085,(P.getZ(i)-c.z)*k+.022);p.toArray(P.array,i*3);
   const s=p.x>0?0:1,S=s?'R':'L',dA=Math.min(...armSeg[s].map(l=>l.closestPointToPoint(p,true,V()).distanceTo(p))),sleeve=Math.abs(p.x)>.14&&p.y>.8&&dA<.075;
   if(sleeve){const f=ss(p.y,1.03,1.14),t=ss(p.y,1.24,1.36);W.push([[bones['upperArm'+S],f*(1-t*.5)],[bones['foreArm'+S],1-f],[bones.chest,t*.5]]);}
   else if(p.y>=.95){const a=ss(p.y,.98,1.08),b=ss(p.y,1.13,1.24);W.push([[bones.hips,1-a],[bones.spine,a*(1-b)],[bones.chest,b]]);}
   else if(p.y>.47){const f=.75*ss(.95-p.y,0,.42)*ss(Math.abs(p.x),0,.06);W.push([[bones.hips,1-f],[bones['thigh'+S],f]]);} // kameez and what is under it move together
   else{const f=ss(p.y,.40,.52),ft=1-ss(p.y,.09,.15);W.push([[bones['thigh'+S],f*.75],[bones.hips,f*.25],[bones['shin'+S],(1-f)*(1-ft)],[bones['foot'+S],ft*.5]]);}}
  g.computeVertexNormals();
  const mat=o.material.clone();mat.side=THREE.DoubleSide;mat.roughness=.9;mat.metalness=0;mat.metalnessMap=mat.roughnessMap=mat.normalMap=null;
  if(mat.map){if(!maps.has(mat.map))maps.set(mat.map,tint(mat.map,opts.color));mat.map=maps.get(mat.map);mat.color.set('#ffffff');}else mat.color.set(opts.color);
  add(g,mat,W);}
 for(const[b,[q]]of rest)b.quaternion.copy(q);root.updateMatrixWorld(true);
 // stand with the legs straight (the model was made with them apart)
 const aim=(b,child)=>{root.updateMatrixWorld(true);const d=child.getWorldPosition(V()).sub(b.getWorldPosition(V())),a=Math.atan2(d.x,-d.y);rot(b,Z,-a*.85);};
 for(const s of['L','R']){aim(bones['thigh'+s],bones['shin'+s]);aim(bones['shin'+s],bones['foot'+s]);rest.set(bones['thigh'+s],[bones['thigh'+s].quaternion.clone(),bones['thigh'+s].position.clone()]);rest.set(bones['shin'+s],[bones['shin'+s].quaternion.clone(),bones['shin'+s].position.clone()]);}
 root.updateMatrixWorld(true);for(const s of['L','R']){const f=bones['foot'+s];rot(f,Z,(s==='L'?1:-1)*.08);rest.set(f,[f.quaternion.clone(),f.position.clone()]);}root.updateMatrixWorld(true);
 const H=1.645,D=.057,eyeY=1.522,B={hips:bones.hips,s1:bones.spine,chest:bones.chest,neck:bones.neck,head:bones.head};
 for(const s of['L','R'])Object.assign(B,{['ua'+s]:bones['upperArm'+s],['fa'+s]:bones['foreArm'+s],['th'+s]:bones['thigh'+s],['sh'+s]:bones['shin'+s],['ft'+s]:bones['foot'+s]});
 const tp=tpose(B,rest);root.updateMatrixWorld(true);
 shoes({m,meshes,H,color:opts.shoes,it:22,off:.011});
 wrap({m,meshes,B,H,D,eyeY,all:null,o:{...opts.shawl,bottom:1.322,vee:2.4}});
 if(opts.glasses){const g=new THREE.Group(),mt=new THREE.MeshStandardMaterial({color:'#5a4020',metalness:.7,roughness:.3});
  for(const x of[-.029,.029]){const r=new THREE.Mesh(new THREE.TorusGeometry(.019,.0016,8,40),mt);r.position.x=x;g.add(r);}
  const br=new THREE.Mesh(new THREE.CylinderGeometry(.0013,.0013,.022,8),mt);br.rotation.z=Math.PI/2;br.position.y=.006;g.add(br);
  g.position.set(0,eyeY,.108);root.add(g);root.updateMatrixWorld(true);bones.head.attach(g);}
 const sc=opts.scale??1,holder=new THREE.Group();holder.add(root);holder.scale.set(sc*(opts.build??1),sc,sc*(opts.build??1));holder.position.set(opts.x??0,0,opts.zz??0);scene.add(holder);
 let act='idle',mood='normal',t=opts.phase??0;
 const CLIPS={idle:'idle',calm:'idle',walk:'walk',run:'run',nod:'agree',no:'headShake',sad:'sad_pose',sneak:'sneak_pose'};
 function pose(dt){t+=dt;for(const[b,[q,p]]of rest){b.quaternion.copy(q);b.position.copy(p);}root.position.y=0;root.rotation.y=opts.ry??0;root.updateMatrixWorld(true);
  if(CLIPS[act]){const f=mocap(CLIPS[act],t);f.rest=rest;retarget(B,tp,f,false,act==='walk'||act==='run'?.6:1);root.position.y=f.bob*H*.5;return;}
  const sn=Math.sin;rot(B.uaL,Z,-1.3);rot(B.uaR,Z,1.3);rot(B.chest,X,sn(t*1.7)*.012);
  if(act==='wave'){rot(B.uaR,Z,-1.7);rot(B.faR,Z,-.9-sn(t*7)*.35);}
  if(act==='talk'){rot(B.faL,X,-.7-sn(t*3.1)*.25);rot(B.faR,X,-.55-sn(t*2.3+1)*.3);rot(B.head,X,sn(t*3)*.05);rot(B.head,Y,sn(t*1.3)*.1);}
  if(act==='look')rot(B.head,Y,sn(t*1.1)*.75);
  if(act==='scared'){rot(B.uaL,X,-.55);rot(B.uaR,X,-.55);rot(B.faL,X,-1.7);rot(B.faR,X,-1.7);rot(B.chest,X,-.1);rot(B.head,Y,sn(t*9)*.05);}
  if(act==='turn')root.rotation.y+=t*1.2;}
 return {H:H*sc,eyeY:eyeY*sc,D,head:bones.head,root,holder,set(a,mo){act=a;mood=mo??mood;},mood(x){mood=x;},restart(tt=0){t=tt;},pose};}
