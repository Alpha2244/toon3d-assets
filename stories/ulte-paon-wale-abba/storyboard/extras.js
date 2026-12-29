import * as THREE from 'three';
import {MeshBVH} from 'three-mesh-bvh';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),ss=THREE.MathUtils.smoothstep,Q=()=>new THREE.Quaternion();
function skin(parent,bones,geo,mat,weights){const p=geo.attributes.position,si=[],sw=[];
 for(let i=0;i<p.count;i++){const w=weights(V().fromBufferAttribute(p,i),i).slice(0,4);while(w.length<4)w.push([bones[0],0]);const sum=w.reduce((a,e)=>a+e[1],0)||1;for(const[b,v]of w){si.push(Math.max(0,bones.indexOf(b)));sw.push(v/sum);}}
 geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));
 const k=new THREE.SkinnedMesh(geo,mat);k.frustumCulled=false;parent.add(k);k.updateMatrixWorld(true);k.bind(new THREE.Skeleton(bones),k.matrixWorld);return k;}

// A hood or full cloak measured around whatever is already there, so the two solids never cross.
export function wrap({m,meshes,B,H,D,eyeY,all,o}){
 const root=m.parent;root.updateMatrixWorld(true);
 const tri=[];root.traverseVisible(x=>{if(!x.isMesh||x===meshes.hair)return;const g=x.geometry,n=g.index?g.index.count:g.attributes.position.count,P=[];
   for(let i=0;i<g.attributes.position.count;i++)P.push(x.getVertexPosition(i,V()).applyMatrix4(x.matrixWorld));
   for(let i=0;i<n;i++){const p=P[g.index?g.index.getX(i):i];tri.push(p.x,p.y,p.z);}});
 const soup=new THREE.BufferGeometry();soup.setAttribute('position',new THREE.Float32BufferAttribute(tri,3));const bvh=new MeshBVH(soup);
 const wp=b=>b.getWorldPosition(V()),neckY=wp(B.neck).y,chestY=wp(B.chest).y,hipY=wp(B.hips).y,ax=wp(B.head).x,az=wp(B.head).z+D*.25,cz=wp(B.chest).z,R0=H;
 const ray=new THREE.Ray(),dirOf=a=>V(Math.sin(a),0,Math.cos(a)),zAt=y=>THREE.MathUtils.lerp(cz,az,ss(y,neckY-H*.08,neckY+H*.02));
 const probe=(y,a)=>{const d=dirOf(a);ray.origin.set(ax+d.x*R0,y,zAt(y)+d.z*R0);ray.direction.copy(d).negate();const h=bvh.raycastFirst(ray,THREE.DoubleSide);return h&&h.distance<R0*1.0?R0-h.distance:0;};
 let topY=eyeY;for(let y=eyeY+D*3.5;y>eyeY;y-=H*.002){let any=false;for(let a=0;a<6.28;a+=.4)if(probe(y,a)>0||probe(y,a+.2)>0){any=true;break;}if(any){topY=y;break;}}
 const margin=H*(o.margin??.009),top=topY+margin*1.4,bot=o.bottom,NY=o.cloak?110:70,NA=96,dy=(top-bot)/NY;
 const open=y=>{if(o.split&&y<neckY-H*.1)return o.split;const f=(y-(eyeY-D*.4))/(D*1.6);return Math.abs(f)<1?1.08*Math.sqrt(1-f*f):0;};
 const ys=[...Array(NY+1)].map((_,j)=>top-j*dy),ang=ys.map(y=>{const a=open(y);return [...Array(NA+1)].map((_,i)=>a+(Math.PI*2-2*a)*i/NA);});
 // o.vee makes the lower edge hang in a point at front and back, like a shawl
 const yA=(j,a)=>{const y=ys[j];return y<neckY?neckY-(neckY-y)*(1+(o.vee||0)*Math.cos(a)**2):y;};
 let r=ys.map((_,j)=>ang[j].map(a=>{const y=yA(j,a),d=dy*.5*(1+(o.vee||0));return Math.max(probe(y,a),probe(y+d,a),probe(y-d,a));}));
 if(!o.cloak)r=r.map((row,j)=>row.map(v=>ys[j]<neckY?Math.min(v,H*.135):v));
 const near=(a,j,i)=>[a[j][i],a[Math.max(0,j-1)][i],a[Math.min(NY,j+1)][i],a[j][(i+NA)%(NA+1)],a[j][(i+1)%(NA+1)]];
 const req=r.map((row,j)=>row.map((_,i)=>Math.max(...near(r,j,i))+margin));
 if(o.cloak)for(let j=1;j<=NY;j++)for(let i=0;i<=NA;i++)if(ys[j]<neckY){const f=ss(neckY-ys[j],0,neckY-bot);req[j][i]=Math.max(req[j][i],req[j-1][i],H*(.085+.08*f));}
 let e=req.map(a=>a.slice());for(let it=0;it<14;it++)e=e.map((row,j)=>row.map((_,i)=>{const n=near(e,j,i);return Math.max(req[j][i],n.reduce((a,b)=>a+b)/n.length);}));
 const pos=[],uv=[],idx=[],edge=[[],[]];
 for(let j=0;j<=NY;j++)for(let i=0;i<=NA;i++){const a=ang[j][i];let R=j?e[j][i]:0;if(j===1)R*=.7;R*=1+(o.cloak?.05:.02)*Math.max(0,Math.sin(a*12))*ss(neckY-ys[j],0,H*.2);
   const d=dirOf(a),y=yA(j,a),p=V(ax+d.x*R,y,zAt(y)+d.z*R);pos.push(p.x,p.y,p.z);uv.push(i/NA*4,1-j/NY);
   if(open(ys[j])>0){if(i===0)edge[0].push(p);if(i===NA)edge[1].push(p);}}
 for(let j=0;j<NY;j++)for(let i=0;i<NA;i++){const p=j*(NA+1)+i,q=p+NA+1;idx.push(p,q,p+1,p+1,q,q+1);}
 // close the seam in front wherever there is no face opening
 for(let j=0;j<NY;j++)if(!open(ys[j])&&!open(ys[j+1])){const p=j*(NA+1)+NA,p0=j*(NA+1),q=p+NA+1,q0=p0+NA+1;idx.push(p,q,p0,p0,q,q0);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const bones=Object.values(meshes).find(x=>x.isSkinnedMesh).skeleton.bones;
 const weights=p=>{const h=ss(p.y,neckY,eyeY-D*1.4),c=1-ss(p.y,neckY-H*.07,neckY),hp=o.cloak?1-ss(p.y,hipY-H*.05,chestY):0;
   return [[B.head,h],[B.neck,Math.max(0,1-h-c)],[B.chest,c*(1-hp)*(1-h)],[B.hips,hp]];};
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle=o.color;x.fillRect(0,0,256,256);
 let s=9;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<900;i++){x.fillStyle=`rgba(0,0,0,${rnd()*.1})`;x.fillRect(rnd()*256,rnd()*256,2,8+rnd()*30);}
 if(o.dots){x.fillStyle=o.dots;for(let y=14;y<230;y+=36)for(let px=(y%72?10:42);px<256;px+=64){for(let k=0;k<5;k++){x.beginPath();x.arc(px+Math.cos(k*1.256)*4.5,y+Math.sin(k*1.256)*4.5,2.6,0,7);x.fill();}}}
 if(o.trim){x.fillStyle=o.trim;x.fillRect(0,236,256,10);x.fillRect(0,250,256,6);}
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=THREE.RepeatWrapping;
 skin(root,bones,g,new THREE.MeshStandardMaterial({map:tex,roughness:.92,side:THREE.DoubleSide}),weights);
 if(o.trim){const loop=[...edge[0],...edge[1].slice().reverse()];const tg=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(loop,true,'centripetal'),160,H*.0024,6,true);
   skin(root,bones,tg,new THREE.MeshStandardMaterial({color:o.trim,roughness:.5,metalness:.3}),weights);}
}

// closed flat shoes grown from the feet; the bare foot under them is removed
export function shoes({m,meshes,H,color,it:IT=6,off=.007}){
 const body=meshes.luna,g=body.geometry,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,ix=g.index.array,n=g.attributes.position.count;
 const foot=i=>{let b=0,w=-1;for(let c=0;c<4;c++)if(sw.getComponent(i,c)>w){w=sw.getComponent(i,c);b=si.getComponent(i,c);}return /foot|toe|heel/.test(body.skeleton.bones[b].name);};
 const P=[...Array(n).keys()].map(i=>body.getVertexPosition(i,V()).applyMatrix4(body.matrixWorld));
 const id=new Map(),of=[],pts=[],src=[],tris=[],keep=[];
 for(let t=0;t<ix.length;t+=3){const a=[ix[t],ix[t+1],ix[t+2]];if(!a.every(foot)){keep.push(...a);continue;}
   for(const i of a){const k=P[i].toArray().map(v=>v.toFixed(4)).join();if(!id.has(k)){id.set(k,pts.length);pts.push(P[i].clone());src.push(i);}tris.push(id.get(k));}}
 const nb=pts.map(()=>new Set());for(let t=0;t<tris.length;t+=3)for(const[a,b]of[[0,1],[1,2],[2,0]]){nb[tris[t+a]].add(tris[t+b]);nb[tris[t+b]].add(tris[t+a]);}
 let cur=pts;for(let it=0;it<IT;it++)cur=cur.map((p,i)=>{const s=V();nb[i].forEach(j=>s.add(cur[j]));return nb[i].size?s.divideScalar(nb[i].size).lerp(p,.4):p.clone();});
 const geo=new THREE.BufferGeometry().setFromPoints(cur);geo.setIndex(tris);geo.computeVertexNormals();
 const nr=geo.attributes.normal,pa=geo.attributes.position;
 let out=0;const mids=[1,-1].map(s=>{const c=V();let k=0;cur.forEach(p=>{if(p.x*s>0){c.add(p);k++;}});return c.divideScalar(k||1);});
 cur.forEach((p,i)=>out+=Math.sign(V().fromBufferAttribute(nr,i).dot(p.clone().sub(mids[p.x>0?0:1]))));
 cur.forEach((p,i)=>{const q=p.clone().addScaledVector(V().fromBufferAttribute(nr,i),Math.sign(out||1)*H*off);pa.setXYZ(i,q.x,Math.max(q.y,0),q.z);});geo.computeVertexNormals();
 skin(m.parent,body.skeleton.bones,geo,new THREE.MeshStandardMaterial({color,roughness:.55,side:THREE.DoubleSide}),(p,i)=>[0,1,2,3].map(c=>[body.skeleton.bones[si.getComponent(src[i],c)],sw.getComponent(src[i],c)]));
 g.setIndex(keep);
}

export function tint(map,hex){const im=map.image,c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);
 const d=x.getImageData(0,0,c.width,c.height),a=d.data,col=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));let avg=0;for(let i=0;i<a.length;i+=4)avg+=a[i]*.3+a[i+1]*.6+a[i+2]*.1;avg/=a.length/4;
 for(let i=0;i<a.length;i+=4){const l=Math.min(1.3,(a[i]*.3+a[i+1]*.6+a[i+2]*.1)/(avg||1));for(let k=0;k<3;k++)a[i+k]=Math.min(255,col[k]*l);}
 x.putImageData(d,0,0);const t=map.clone();t.source=new THREE.Source(c);t.needsUpdate=true;return t;}

// real motion capture (Xbot clips) copied onto any of our skeletons
const NAMES={hips:'Hips',s1:'Spine',chest:'Spine2',neck:'Neck',head:'Head',uaL:'LeftArm',faL:'LeftForeArm',uaR:'RightArm',faR:'RightForeArm',thL:'LeftUpLeg',shL:'LeftLeg',ftL:'LeftFoot',thR:'RightUpLeg',shR:'RightLeg',ftR:'RightFoot'};
export function makeMocap(x){const src=x.scene;src.updateMatrixWorld(true);const S={};src.traverse(o=>{if(o.isBone)S[o.name.replace(/[:_]/g,'').replace('mixamorig','')]=o;});
 const rest={};for(const k in NAMES)rest[k]=S[NAMES[k]].getWorldQuaternion(Q());const hy=S.Hips.getWorldPosition(V()).y;
 const mix=new THREE.AnimationMixer(src);let cur=null;
 return (clip,time)=>{const c=x.animations.find(a=>a.name===clip);if(cur!==c){mix.stopAllAction();mix.clipAction(c).play();cur=c;}mix.setTime(time%c.duration);src.updateMatrixWorld(true);
   const d={};for(const k in NAMES)d[k]=S[NAMES[k]].getWorldQuaternion(Q()).multiply(rest[k].clone().invert());return {d,bob:S.Hips.getWorldPosition(V()).y/hy-1};};}
// call once with the skeleton at rest: remembers it in the same T pose as the clips
export function tpose(B,rest){const out={};for(const b of rest.keys())b.quaternion.copy(rest.get(b)[0]);
 const chain=b=>{b.updateWorldMatrix(true,true);};chain(B.hips);
 const aim=(b,c,to)=>{b.updateWorldMatrix(true,true);const cur=c.getWorldPosition(V()).sub(b.getWorldPosition(V())).normalize(),w=b.getWorldQuaternion(Q()),n=Q().setFromUnitVectors(cur,to).multiply(w);b.quaternion.copy(b.parent.getWorldQuaternion(Q()).invert().multiply(n));b.updateMatrixWorld(true);};
 for(const s of['L','R']){const ua=B['ua'+s],fa=B['fa'+s],sign=Math.sign(ua.getWorldPosition(V()).x-B.chest.getWorldPosition(V()).x)||1,to=V(sign,0,0);aim(ua,fa,to);
   const hand=fa.children.find(o=>o.isBone&&/hand/i.test(o.name))||fa.children.find(o=>o.isBone);if(hand)aim(fa,hand,to);}
 for(const k in NAMES)if(B[k]){B[k].updateWorldMatrix(true,false);out[k]=B[k].getWorldQuaternion(Q());}
 for(const b of rest.keys())b.quaternion.copy(rest.get(b)[0]);return out;}
export function retarget(B,T,f,still,legs=1){for(const k in NAMES){const b=B[k];if(!b||!T[k])continue;if(still&&/^(ua|fa|th|sh|ft)/.test(k))continue;b.parent.updateWorldMatrix(true,false);
   b.quaternion.copy(b.parent.getWorldQuaternion(Q()).invert().multiply(f.d[k].clone().multiply(T[k])));if(legs<1&&/^(th|sh|ft)/.test(k)&&f.rest.has(b))b.quaternion.slerp(f.rest.get(b)[0],1-legs);b.updateWorldMatrix(false,false);}}
