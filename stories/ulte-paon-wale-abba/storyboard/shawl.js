// Shawl rebuilt from the current pose: closed all round, with a real cut where an arm comes out.
import * as THREE from 'three';
import {MeshBVH} from 'three-mesh-bvh';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),ss=THREE.MathUtils.smoothstep;
export function shawl(S,P,o={}){const{H=P.H,arm=null,color='#15131a',hem='#2b2732'}=o;const B=P.bones,wp=b=>b.getWorldPosition(V()),D=H*.04;
 P.holder.updateMatrixWorld(true);
 const fwd=P.dir(0,0,1),side=P.dir(1,0,0),skip=arm?new RegExp(`_${arm}_(Forearm|Hand|Finger|ForeTwist)`):null;
 // measure the body in its own frame (x sideways, z forward) so turning the person does not matter
 const origin=V(P.holder.position.x,0,P.holder.position.z),loc=p=>{const d=p.clone().sub(origin);return V(d.dot(side),d.y,d.dot(fwd));},world=q=>origin.clone().addScaledVector(side,q.x).addScaledVector(fwd,q.z).setY(q.y);
 const tri=[];for(const k of Object.values(P.meshes)){const g=k.geometry,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,n=g.index?g.index.count:g.attributes.position.count,pts=[],out=[];
  for(let i=0;i<g.attributes.position.count;i++){pts.push(loc(k.getVertexPosition(i,V()).applyMatrix4(k.matrixWorld)));let w=0;if(skip)for(let c=0;c<4;c++)if(skip.test(k.skeleton.bones[si.getComponent(i,c)].name))w+=sw.getComponent(i,c);out.push(w>.35);}
  for(let i=0;i<n;i+=3){const t=[0,1,2].map(j=>g.index?g.index.getX(i+j):i+j);if(t.some(j=>out[j]))continue;for(const j of t)tri.push(pts[j].x,pts[j].y,pts[j].z);}}
 const soup=new THREE.BufferGeometry();soup.setAttribute('position',new THREE.Float32BufferAttribute(tri,3));const bvh=new MeshBVH(soup);
 const neck=loc(wp(B.Neck)),head=loc(wp(B.Head)),chest=loc(wp(B.Spine2)),hips=loc(wp(B.Pelvis)),eyeY=wp(B.LEye).y,neckY=neck.y;
 const axis=y=>{const h=ss(y,neckY-H*.08,neckY+H*.02),l=ss(y,hips.y,chest.y);return V(THREE.MathUtils.lerp(THREE.MathUtils.lerp(hips.x,chest.x,l),head.x,h),y,THREE.MathUtils.lerp(THREE.MathUtils.lerp(hips.z,chest.z,l),head.z+D*.25,h));};
 const ray=new THREE.Ray(),probe=(y,a)=>{const d=V(Math.sin(a),0,Math.cos(a));ray.origin.copy(axis(y)).addScaledVector(d,H);ray.direction.copy(d).negate();const h=bvh.raycastFirst(ray,THREE.DoubleSide);return h&&h.distance<H?H-h.distance:0;};
 let top=eyeY;for(let y=eyeY+D*3.5;y>eyeY;y-=H*.002){if([0,.8,1.6,2.4,3.14,4,4.7,5.5].some(a=>probe(y,a)>0)){top=y;break;}}
 const margin=H*.012;top+=margin*1.3;const bot=P.holder.position.y+(o.bottom??H*.09),NY=120,NA=112,dy=(top-bot)/NY,ys=[...Array(NY+1)].map((_,j)=>top-j*dy);
 const open=y=>{const f=(y-(eyeY-D*.4))/(D*1.6);return Math.abs(f)<1?1.08*Math.sqrt(1-f*f):0;};
 const ang=ys.map(y=>{const a=open(y);return[...Array(NA+1)].map((_,i)=>a+(Math.PI*2-2*a)*i/NA);});
 let r=ys.map((y,j)=>ang[j].map(a=>Math.max(probe(y,a),probe(y+dy*.5,a),probe(y-dy*.5,a))));
 const near=(a,j,i)=>[a[j][i],a[Math.max(0,j-1)][i],a[Math.min(NY,j+1)][i],a[j][(i+NA)%(NA+1)],a[j][(i+1)%(NA+1)]];
 const req=r.map((row,j)=>row.map((_,i)=>Math.max(...near(r,j,i))+margin));
 for(let j=1;j<=NY;j++)if(ys[j]<neckY){const f=ss(neckY-ys[j],0,neckY-bot);for(let i=0;i<=NA;i++)req[j][i]=Math.max(req[j][i],req[j-1][i],H*(.08+.07*f));}
 let e=req.map(a=>a.slice());for(let it=0;it<18;it++)e=e.map((row,j)=>row.map((_,i)=>{const n=near(e,j,i);return Math.max(req[j][i],n.reduce((a,b)=>a+b)/n.length);}));
 // rest shape first, then a cloth simulation: the front is one long slit (no zip), the arm pushes the two sides apart
 const home=[];for(let j=0;j<=NY;j++)for(let i=0;i<=NA;i++){const a=ang[j][i];let rr=j?e[j][i]:0;if(j===1)rr*=.7;const low=ss(neckY-ys[j],0,H*.25);rr*=1+low*(.07*Math.max(0,Math.sin(a*11+Math.sin(ys[j]*9)))+.02*Math.sin(a*23));
  const c=axis(ys[j]);home.push(V(c.x+Math.sin(a)*rr,ys[j],c.z+Math.cos(a)*rr));}
 const id=(j,i)=>j*(NA+1)+i,pt=home.map(p=>p.clone()),prev=home.map(p=>p.clone());
 const segs=[];if(arm){const sh=loc(wp(B[arm+'_UpperArm'])),el=loc(wp(B[arm+'_Forearm'])),ha=loc(wp(B[arm+'_Hand'])),tip=loc(wp(B[arm+'_Finger2']));segs.push([el,ha,H*.040],[ha,tip.clone().lerp(ha,-.6),H*.045],[sh,el,H*.038]);}
 const stick=[];const link=(a,b,k=1)=>stick.push([a,b,home[a].distanceTo(home[b]),k]);
 for(let j=0;j<=NY;j++)for(let i=0;i<=NA;i++){if(i<NA)link(id(j,i),id(j,i+1),.55);if(j<NY)link(id(j,i),id(j+1,i),.8);if(j<NY&&i<NA){link(id(j,i),id(j+1,i+1),.2);link(id(j+1,i),id(j,i+1),.2);}if(j<NY-1)link(id(j,i),id(j+2,i),.25);}
 const hold=j=>ys[j]>neckY-H*.04?1:THREE.MathUtils.lerp(.12,.012,ss(neckY-ys[j],H*.04,H*.3));
 const zone=H*.11,collide=()=>{for(let k=0;k<pt.length;k++){const p=pt[k],j=Math.floor(k/(NA+1)),i=k%(NA+1),left=i<=NA/2;for(const[a,b,R]of segs){const d=b.clone().sub(a),t=THREE.MathUtils.clamp(p.clone().sub(a).dot(d)/d.lengthSq(),0,1),c=a.clone().addScaledVector(d,t),v=p.clone().sub(c),l=v.length();if(l>=R)continue;
    const ax=axis(p.y),front=p.z>ax.z&&Math.abs(c.x-ax.x)<zone&&Math.abs(p.x-ax.x)<zone*1.3;
    if(front){const sgn=left?1:-1,dy=p.y-c.y,dz=p.z-c.z,w=Math.sqrt(Math.max(0,R*R-dy*dy-dz*dz));if((p.x-c.x)*sgn<w)p.x=c.x+sgn*w;}
    else{if(l<1e-5)v.set(0,0,1);p.copy(c).add(v.setLength(R));}}}};
 for(let it=0;it<150;it++){for(let k=0;k<pt.length;k++){const p=pt[k],j=Math.floor(k/(NA+1)),vel=p.clone().sub(prev[k]).multiplyScalar(.6);prev[k].copy(p);p.add(vel);p.y-=.00035;p.lerp(home[k],hold(j)*(it<110?.25:.4));}
  for(let n=0;n<2;n++)for(const[a,b,len,k]of stick){const d=pt[b].clone().sub(pt[a]),l=d.length();if(l<1e-6)continue;d.multiplyScalar((l-len)/l*.5*k);pt[a].add(d);pt[b].sub(d);}
  collide();for(let j=0;j<=NY;j++)for(let i=0;i<=NA;i++){const p=pt[id(j,i)];if(p.y<bot)p.y=bot;if(hold(j)===1)p.copy(home[id(j,i)]);}}
 collide();
 const grid=pt.map(world),gone=pt.map(()=>false);
 const idx=[],uv=[],edges=new Map();
 const quad=(a,b,c,d)=>{if(gone[a]||gone[b]||gone[c]||gone[d])return;idx.push(a,b,c,c,b,d);for(const[x,y]of[[a,b],[b,d],[d,c],[c,a]]){const k=x<y?x+'_'+y:y+'_'+x;edges.set(k,(edges.get(k)||0)+1);}};
 for(let j=0;j<NY;j++)for(let i=0;i<NA;i++)quad(id(j,i),id(j+1,i),id(j,i+1),id(j+1,i+1));
 for(let j=0;j<NY;j++)if(ys[j]>eyeY&&!open(ys[j])&&!open(ys[j+1]))quad(id(j,NA),id(j+1,NA),id(j,0),id(j+1,0));
 for(let j=0;j<=NY;j++)for(let i=0;i<=NA;i++)uv.push(i/NA*3,1-j/NY);
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle=color;x.fillRect(0,0,256,256);let s=9;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let i=0;i<2600;i++){x.fillStyle=`rgba(${rnd()<.5?'0,0,0':'110,100,130'},${rnd()*.16})`;x.fillRect(rnd()*256,rnd()*256,rnd()<.5?1:14,rnd()<.5?14:1);}
 x.fillStyle=hem;x.fillRect(0,240,256,5);x.fillRect(0,250,256,3);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=THREE.RepeatWrapping;
 const g=new THREE.BufferGeometry().setFromPoints(grid);g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const group=new THREE.Group();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:tex,roughness:.95,side:THREE.DoubleSide}));m.castShadow=m.receiveShadow=true;group.add(m);
 // thick folded edge round the cut and the face opening
 const hm=new THREE.MeshStandardMaterial({color:'#5d5468',roughness:.9});for(const[k,n]of edges){if(n!==1)continue;const[a,b]=k.split('_').map(Number);if(grid[a].y<bot+dy*2)continue;const d=grid[b].clone().sub(grid[a]),len=d.length();if(len<1e-4)continue;
  const t=new THREE.Mesh(new THREE.CylinderGeometry(H*.0042,H*.0042,len*1.15,6),hm);t.position.copy(grid[a]).addScaledVector(d,.5);t.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());group.add(t);}
 S.add(group);return group;}
