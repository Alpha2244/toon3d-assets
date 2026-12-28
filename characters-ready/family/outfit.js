import * as THREE from 'three';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),ss=THREE.MathUtils.smoothstep;
let seed=5;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function cloth(base,dots,{border}={}){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,512,512);
 for(let i=0;i<2600;i++){g.fillStyle=`rgba(0,0,0,${rnd()*.1})`;g.fillRect(rnd()*512,rnd()*512,1+rnd()*2,6+rnd()*24);}
 if(dots){g.fillStyle=dots;for(let y=16;y<512;y+=40)for(let x=(y/40%2)*20+10;x<512;x+=40){g.beginPath();g.arc(x,y,3.4,0,7);g.fill();for(let a=0;a<4;a++){g.beginPath();g.arc(x+Math.cos(a*1.57)*7,y+Math.sin(a*1.57)*7,2,0,7);g.fill();}}}
 if(border){g.fillStyle=border;g.fillRect(0,478,512,20);g.fillRect(0,504,512,8);}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}
const mat=(map,o={})=>new THREE.MeshStandardMaterial({map,roughness:.9,side:THREE.DoubleSide,...o});
// bind world-space geometry to the skeleton in its current pose
function bindTo(m,bones,geo,material,weights){const p=geo.attributes.position,si=[],sw=[];
 for(let i=0;i<p.count;i++){const w=weights(V().fromBufferAttribute(p,i),i).slice(0,4);while(w.length<4)w.push([bones[0],0]);const sum=w.reduce((a,e)=>a+e[1],0);for(const[b,v]of w){si.push(Math.max(0,bones.indexOf(b)));sw.push(v/sum);}}
 geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));
 const k=new THREE.SkinnedMesh(geo,material);k.frustumCulled=false;m.parent.add(k);k.updateMatrixWorld(true);k.bind(new THREE.Skeleton(bones),k.matrixWorld);return k;}
// an open tube (kameez skirt, dupatta, chadar); rows = [y, halfWidth, halfDepth]
function tube(rows,cx,cz,open,NA=72,fold=.04,from=0){const curve=new THREE.CatmullRomCurve3(rows.map(([y,x,z])=>V(x,y,z)),false,'centripetal'),NY=30,pos=[],uv=[],idx=[];
 for(let j=0;j<=NY;j++){const f=j/NY,c=curve.getPoint(f);for(let i=0;i<=NA;i++){const a=from+open+(Math.PI*2-2*open)*i/NA,k=1+fold*Math.sin(a*11+f*2)*ss(f,.2,1);
   pos.push(cx+Math.sin(a)*c.x*k,c.y,cz+Math.cos(a)*c.z*k);uv.push(i/NA*3,1-f);}}
 for(let j=0;j<NY;j++)for(let i=0;i<NA;i++){const p=j*(NA+1)+i,q=p+NA+1;idx.push(p,q,p+1,p+1,q,q+1);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;}

export function outfit({s,m,meshes,B,H,D,eyeY,all,pts,world,opts}){
 const body=meshes.luna,bones=body.skeleton.bones,o=opts.outfit;
 const wp=b=>b.getWorldPosition(V()),hipY=wp(B.thL).y,kneeY=wp(B.shL).y,ankY=wp(B.ftL).y,neckY=wp(B.neck).y,chestY=wp(B.chest).y,cz=wp(B.hips).z,sL=Math.sign(wp(B.thL).x),shX=Math.abs(wp(B.uaL).x);
 const hz=wp(B.head).z,chadarZ=wp(B.chest).z;
 if(o.chadar){ // long black sheet round the shoulders, dragging on the floor
  const g=tube([[neckY+H*.005,H*.07,H*.06],[neckY-H*.05,shX*1.55,H*.1],[hipY,shX*1.75,H*.14],[all.min.y+H*.004,H*.26,H*.24]],0,chadarZ,.85,80,.07);
  bindTo(m,bones,g,mat(cloth('#0b0a0c')),p=>{const up=ss(p.y,hipY-H*.05,neckY-H*.08);return [[B.chest,up],[B.hips,1-up]];});}
 if(o.chadar)return;
 // fuller shape: push clothes out round the middle
 const fat=o.fat??1,girth=p=>1+(fat-1)*Math.exp(-(((p.y-(hipY+H*.07))/(H*.17))**2));
 const g0=body.geometry,n=g0.attributes.position.count,si=g0.attributes.skinIndex,sw=g0.attributes.skinWeight;
 const P=pts(body),boneName=[];for(let i=0;i<n;i++){let b=0,w=-1;for(let c=0;c<4;c++)if(sw.getComponent(i,c)>w){w=sw.getComponent(i,c);b=si.getComponent(i,c);}boneName.push(body.skeleton.bones[b].name.replace(/[._]/g,''));}
 const ix=body.userData.index;
 // smooth outward direction for every body point
 const nrm=P.map(()=>V()),key=i=>P[i].toArray().map(v=>v.toFixed(4)).join(),sum=new Map();
 for(let t=0;t<ix.length;t+=3){const[a,b,c]=[ix[t],ix[t+1],ix[t+2]],f=V().subVectors(P[b],P[a]).cross(V().subVectors(P[c],P[a]));for(const i of[a,b,c]){const k=key(i);if(!sum.has(k))sum.set(k,V());sum.get(k).add(f);}}
 for(let i=0;i<n;i++)nrm[i].copy(sum.get(key(i))??V(0,0,1)).normalize();
 let flip=0;for(let i=0;i<n;i+=50)flip+=Math.sign(nrm[i].dot(V(P[i].x,0,P[i].z-cz)));if(flip<0)nrm.forEach(v=>v.negate());
 const hidden=i=>/hand|palm|^f|thumb|foot|toe|heel|spine00[67]|face/.test(boneName[i]);
 const shell=(pick,offset,material)=>{const pos=new Float32Array(n*3),uv=new Float32Array(n*2),keep=[];
  for(let i=0;i<n;i++){const p=P[i].clone().addScaledVector(nrm[i],offset(P[i],i)),k=girth(P[i]);if(!/arm|shoulder/.test(boneName[i])){p.x*=k;p.z=cz+(p.z-cz)*k;}p.toArray(pos,i*3);uv[i*2]=P[i].x/H*2.4;uv[i*2+1]=P[i].y/H*2.4;}
  for(let t=0;t<ix.length;t+=3){const tri=[ix[t],ix[t+1],ix[t+2]];if(tri.every(pick))keep.push(...tri);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(keep);g.computeVertexNormals();
  return bindTo(m,bones,g,material,(p,i)=>[0,1,2,3].map(c=>[body.skeleton.bones[si.getComponent(i,c)],sw.getComponent(i,c)]));};
 const top=mat(cloth(o.kameez,o.dots,{})),bottom=mat(cloth(o.shalwar));
 shell(i=>!hidden(i)&&P[i].y>hipY-H*.03,p=>H*.008,top);
 shell(i=>!/arm|hand|palm|^f|thumb|shoulder/.test(boneName[i])&&P[i].y<hipY-H*.005&&P[i].y>ankY+H*.012,p=>H*(.006+.016*ss(p.y,ankY+H*.02,kneeY)),bottom);
 // kameez falling to the knees
 let hw=0,front=-9,back=9;for(const p of P)if(Math.abs(p.y-hipY)<H*.03&&Math.abs(p.x)<shX*1.4){hw=Math.max(hw,Math.abs(p.x));front=Math.max(front,p.z);back=Math.min(back,p.z);}
 const mz=(front+back)/2,hd=(front-back)/2,f=girth(V(0,hipY+H*.04,0));
 const sk=tube([[hipY+H*.09,hw*.9*f+H*.012,hd*.95*f+H*.018],[hipY,hw*f+H*.022,hd*f+H*.026],[(hipY+kneeY)/2,hw*f+H*.03,hd*f+H*.034],[kneeY-H*.01,hw*f+H*.042,hd*f+H*.044]],0,mz,0,72,.035);
 bindTo(m,bones,sk,mat(cloth(o.kameez,o.dots,{border:o.trim})),p=>{const d=p.x*sL>0?B.thL:B.thR,w=.65*ss(hipY-p.y,0,hipY-kneeY)*ss(Math.abs(p.x),0,H*.05);return [[B.hips,1-w],[d,w]];});
 // dupatta over the head and shoulders
 const topY=eyeY+D*2.05,head=wp(B.head),zc=hz+D*.25;
 const du=tube([[topY+D*.12,D*.45,D*.55],[topY-D*.5,D*1.5,D*1.75],[eyeY,D*1.9,D*1.85],[eyeY-D*1.7,D*2.0,D*1.7],[neckY-H*.04,shX*1.45,H*.095*f],[chestY-H*.07,shX*1.55,H*.125*f],[hipY+H*.02,shX*1.45,H*.14*f]],0,zc,.78,80,.05);
 bindTo(m,bones,du,mat(cloth(o.dupatta,null,{border:o.trim})),p=>{const h=ss(p.y,neckY,eyeY-D),c=1-ss(p.y,neckY-H*.08,neckY);return [[B.head,h],[B.neck,Math.max(0,1-h-c)],[B.chest,c*(1-h)]];});
 meshes.hair.visible=true;
}

// boy: a kurta and shalwar over his own body, black hair
export function kurta({m,meshes,B,H,all,world,pts,bones}){
 const list=Object.values(meshes),P=new Map(list.map(x=>[x,pts(x)]));
 const boxOf=x=>new THREE.Box3().setFromPoints(P.get(x)),wp=b=>b.getWorldPosition(V()),hipY=wp(B.thL).y,kneeY=wp(B.shL).y,ankY=wp(B.ftL).y,neckY=wp(B.neck).y,sL=Math.sign(wp(B.thL).x),shX=Math.abs(wp(B.uaL).x);
 const skel=bones,cx=wp(B.hips).x;
 for(const x of list){const b=boxOf(x),c=x.material;
  if(b.getCenter(V()).y>neckY+H*.135){c.map=null;c.color.set('#120b08');}}           // hair
 for(const x of list){const t=x.material.map?.image;if(!t)continue;const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');g.drawImage(t,0,0,32,32);const d=g.getImageData(0,0,32,32).data;let r=0,gg=0,b=0;for(let i=0;i<d.length;i+=4){r+=d[i];gg+=d[i+1];b+=d[i+2];}
  if(b>r*1.35&&b>gg*1.35&&boxOf(x).getCenter(V()).y>neckY){x.material.map=null;x.material.color.set('#120b08');x.material.needsUpdate=true;}}
 for(const x of list){const c=x.material.color,b=boxOf(x),y=b.getCenter(V()).y;
  if(!x.material.map&&c.b>c.r*1.3&&c.b>c.g*1.3&&y>neckY)c.set('#120b08');
  const t=x.material.map?.image;let grey=false;if(t){const cv=document.createElement('canvas');cv.width=cv.height=32;const g=cv.getContext('2d');g.drawImage(t,0,0,32,32);const d=g.getImageData(0,0,32,32).data;let r=0,gg=0,bb=0;for(let i=0;i<d.length;i+=4){r+=d[i];gg+=d[i+1];bb+=d[i+2];}grey=Math.max(r,gg,bb)<Math.min(r,gg,bb)*1.12&&r>1024*110;}else grey=Math.max(c.r,c.g,c.b)<Math.min(c.r,c.g,c.b)*1.15&&c.r>.25;
  if(grey&&y<neckY&&y>hipY){x.material=x.material.clone();x.material.map=null;x.material.color.set('#2f6f63');x.material.needsUpdate=true;}}
 const white=mat(cloth('#d8d2c4')),top=mat(cloth('#2f6f63'),{}),trim='#d9b15a';
 let hw=0,hd=0;const zc=wp(B.hips).z;for(const x of list)for(const p of P.get(x))if(Math.abs(p.y-hipY)<H*.03&&Math.abs(p.x-cx)<shX*1.3){hw=Math.max(hw,Math.abs(p.x-cx));hd=Math.max(hd,Math.abs(p.z-zc));}
 const chestY=wp(B.chest).y;hw=Math.max(hw,H*.085);hd=Math.max(hd,H*.065);
 const kg=tube([[neckY-H*.005,H*.035,H*.035],[neckY-H*.035,shX*1.05,hd*.9],[chestY-H*.05,hw*1.04,hd*1.05],[hipY,hw*1.14,hd*1.2],[kneeY+H*.05,hw*1.3,hd*1.35]],cx,zc,0,72,.02);
 bindTo(m,skel,kg,mat(cloth('#2f6f63','#d9b15a',{border:trim})),p=>{if(p.y>hipY){const u=ss(p.y,hipY,chestY);return [[B.chest,u],[B.hips,1-u]];}const d=(p.x-cx)*sL>0?B.thL:B.thR,w=.7*ss(hipY-p.y,0,hipY-kneeY);return [[B.hips,1-w],[d,w]];});
 for(const d of['L','R']){ // sleeves and legs
  const limb=(a,b,c,r0,r1,r2,mt,bones)=>{const A=wp(a),M=wp(b),E=wp(c),pos=[],uv=[],idx=[],NA=20,NY=20;
   for(let j=0;j<=NY;j++){const f=j/NY,q=f<.5?A.clone().lerp(M,f*2):M.clone().lerp(E,f*2-1),dir=(f<.5?M.clone().sub(A):E.clone().sub(M)).normalize(),u=V(0,0,1).cross(dir).normalize(),v=dir.clone().cross(u),r=f<.5?r0+(r1-r0)*f*2:r1+(r2-r1)*(f*2-1);
    for(let i=0;i<=NA;i++){const an=i/NA*Math.PI*2,p=q.clone().addScaledVector(u,Math.cos(an)*r).addScaledVector(v,Math.sin(an)*r);pos.push(p.x,p.y,p.z);uv.push(i/NA,f*2);}}
   for(let j=0;j<NY;j++)for(let i=0;i<NA;i++){const p=j*(NA+1)+i,q=p+NA+1;idx.push(p,q,p+1,p+1,q,q+1);}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
   let k=0;bindTo(m,skel,g,mt,()=>{const f=Math.floor(k++/(NA+1))/NY,w=ss(f,.38,.62);return [[bones[0],1-w],[bones[1],w]];});};
  const hand=skel.find(x=>x.name.replace(/[._:]/g,'').startsWith('mixamorig'+(d==='L'?'Left':'Right')+'Hand'));
  limb(B['ua'+d],B['fa'+d],hand,H*.04,H*.03,H*.025,mat(cloth('#2f6f63','#d9b15a')),[B['ua'+d],B['fa'+d]]);
  limb(B['th'+d],B['sh'+d],B['ft'+d],H*.052,H*.042,H*.024,white,[B['th'+d],B['sh'+d]]);
 }
}
