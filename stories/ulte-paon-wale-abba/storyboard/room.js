// Set 1, Rabia's room: carved palang, razai with real cloth simulation, the attack (no blood). Appended after detail.js.
CAST.rabia=['Female_Adult_10',1.62];
const BED={x:-.55,z:2.25,w:1.2,l:2.15,top:.64};
function recolour(P,hex){const C=new THREE.Color(hex).convertLinearToSRGB();for(const k of Object.values(P.meshes)){const map=k.material.map;if(!map||/head|opacity|hair/i.test(k.material.name))continue;const im=map.image,c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,c.width,c.height),a=d.data;
 for(let i=0;i<a.length;i+=4){const l=a[i]*.3+a[i+1]*.55+a[i+2]*.15;if(l<75&&Math.max(a[i],a[i+1],a[i+2])-Math.min(a[i],a[i+1],a[i+2])<34){const s=.45+l/70;a[i]=Math.min(255,C.r*255*s);a[i+1]=Math.min(255,C.g*255*s);a[i+2]=Math.min(255,C.b*255*s);}}
 x.putImageData(d,0,0);const t=map.clone();t.source=new THREE.Source(c);t.needsUpdate=true;k.material=k.material.clone();k.material.map=t;}}
// a carved, painted Punjabi palang: turned legs, high jali headboard, woven niwar, mattress and pillows
function palang(){const g=new THREE.Group();g.position.set(BED.x,0,BED.z);S.add(g);const w=mat('#4a2414',{roughness:.42}),red=mat('#8c1f1c',{roughness:.35}),gold=mat('#c99a3c',{metalness:.75,roughness:.32}),green=mat('#1f5a41',{roughness:.4});
 const turned=(x,z,h)=>{const pr=[[.052,0],[.064,.04],[.038,.09],[.066,.17],[.07,.24],[.04,.3],[.055,.36],[.062,.5],[.05,.56]].map(([r,y])=>new THREE.Vector2(r,y));if(h>.6)pr.push(...[[.036,.62],[.058,.72],[.036,.84],[.05,h-.08],[.03,h-.04],[.052,h],[.01,h+.05]].map(([r,y])=>new THREE.Vector2(r,y)));else pr.push(new THREE.Vector2(.01,h+.02));
  add(new THREE.LatheGeometry(pr,28),w,x,0,z,g);for(const[y,m,r]of[[.04,gold,.064],[.2,red,.07],[.3,gold,.043],[.36,green,.056]])add(new THREE.TorusGeometry(r,.008,8,28),m,x,y,z,g).rotation.x=PI/2;if(h>.6)add(new THREE.SphereGeometry(.03,16,12),gold,x,h+.075,z,g);};
 const hx=BED.w/2+.03,hz=BED.l/2+.03;turned(-hx,-hz,1.32);turned(hx,-hz,1.32);turned(-hx,hz,.86);turned(hx,hz,.86);
 for(const x of[-hx,hx]){box(.07,.11,BED.l,w,x,.47,0,g);box(.012,.025,BED.l-.1,gold,x+Math.sign(x)*.04,.47,0,g);}for(const z of[-hz,hz]){box(BED.w,.11,.07,w,0,.47,z,g);box(BED.w-.1,.025,.012,gold,0,.47,z+Math.sign(z)*.04,g);}
 // headboard: two rails, a lattice and painted flowers
 for(const y of[.72,1.16])box(BED.w,.07,.05,w,0,y,-hz,g);for(let i=-6;i<=6;i++)for(const s of[-1,1]){const k=box(.018,.5,.016,w,i*.085,.94,-hz+s*.009,g);k.rotation.z=s*.55;if(Math.abs(i)>5)k.scale.y=.6;}
 const arch=add(new THREE.TorusGeometry(.42,.035,10,48,PI),w,0,1.19,-hz,g);arch.scale.y=.42;for(const[x,y,r]of[[0,1.27,.06],[-.25,1.24,.035],[.25,1.24,.035],[0,.94,.07]]){add(new THREE.TorusGeometry(r,.012,8,24),gold,x,y,-hz+.035,g);add(new THREE.SphereGeometry(r*.45,12,10),red,x,y,-hz+.035,g);}
 for(const z of[-hz]){box(BED.w,.05,.04,w,0,.62,z,g);}box(BED.w,.05,.05,w,0,.74,hz,g);for(let i=-5;i<=5;i++)cyl(.014,.014,.2,i%2?red:gold,i*.1,.63,hz,g);
 for(let k=-BED.l/2+.06;k<BED.l/2;k+=.1)box(BED.w,.008,.07,mat(Math.round(k*10)%2?'#d9c9a0':'#8c1f1c'),0,.5,k,g);
 const mat1=add(new THREE.BoxGeometry(BED.w-.04,.11,BED.l-.04,8,1,12),mat('#ffffff',{map:tex('#c9bca0',600,'#a8977a','#e4d9c0',2,3)}),0,BED.top-.055,0,g);
 const pillow=(x,z,c)=>{const p=add(new THREE.SphereGeometry(.2,28,18),mat(c),x,BED.top+.05,z,g);p.scale.set(1.45,.34,.8);};pillow(0,-BED.l/2+.22,'#e8dcc4');
 const bo=add(new THREE.CapsuleGeometry(.075,.7,8,18),mat('#7a2f35'),0,BED.top+.075,-BED.l/2+.03,g);bo.rotation.z=PI/2;}
// ---------- the razai: a grid of points under gravity, held together by threads, stopped by body, bed and floor
function capsules(P,extra=1){const c=[],seg=(a,b,r)=>c.push([P.wp(a),P.wp(b),r*extra]);P.holder.updateMatrixWorld(true);
 seg('Pelvis','Spine2',.15);seg('Spine2','Neck',.13);seg('Neck','Head',.075);const h=P.wp('Head'),u=h.clone().sub(P.wp('Neck')).normalize();c.push([h.clone().addScaledVector(u,.07),h.clone().addScaledVector(u,.09),.115*extra]);
 for(const s of['L','R']){seg(s+'_Thigh',s+'_Calf',.095);seg(s+'_Calf',s+'_Foot',.068);seg(s+'_Foot',s+'_Toe0',.07);seg(s+'_UpperArm',s+'_Forearm',.062);seg(s+'_Forearm',s+'_Hand',.048);seg(s+'_Hand',s+'_Finger2',.035);seg('Spine2',s+'_UpperArm',.09);}
 return c;}
function razai(o){const{w=1.75,l=1.6,nx=66,nz=60,x=BED.x,y=1.05,z0,caps=[],pins=[],steps=420}=o,n=(nx+1)*(nz+1),p=[],q=[],id=(i,j)=>j*(nx+1)+i;
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const v=V(x+(i/nx-.5)*w,y+Math.sin(i*.35)*Math.sin(j*.29)*.012,z0+j/nz*l);p.push(v);q.push(v.clone());}
 const links=[];const link=(a,b,k)=>links.push([a,b,p[a].distanceTo(p[b]),k]);
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){if(i<nx)link(id(i,j),id(i+1,j),1);if(j<nz)link(id(i,j),id(i,j+1),1);if(i<nx&&j<nz){link(id(i,j),id(i+1,j+1),.6);link(id(i+1,j),id(i,j+1),.6);}if(i<nx-1)link(id(i,j),id(i+2,j),.12);if(j<nz-1)link(id(i,j),id(i,j+2),.12);}
 const starts=pins.map(([i,j])=>p[id(i,j)].clone()),d=V(),ab=V(),pinned=new Set(pins.map(([i,j])=>id(i,j)));
 const collide=(k)=>{const v=p[k];let hit=false;
  for(const[a,b,r]of caps){ab.copy(b).sub(a);const u=THREE.MathUtils.clamp(d.copy(v).sub(a).dot(ab)/(ab.lengthSq()||1),0,1);d.copy(a).addScaledVector(ab,u);const e=v.distanceTo(d),R=r+.016;if(e<R){v.sub(d).multiplyScalar(R/(e||1)).add(d);hit=true;}}
  const dx=v.x-BED.x,dz=v.z-BED.z,hw=BED.w/2+.02,hl=BED.l/2+.02;if(Math.abs(dx)<hw&&Math.abs(dz)<hl&&v.y<BED.top+.014){if(v.y>BED.top-.09){v.y=BED.top+.014;hit=true;}else if(v.y>.3){if(hw-Math.abs(dx)<hl-Math.abs(dz))v.x=BED.x+Math.sign(dx||1)*hw;else v.z=BED.z+Math.sign(dz||1)*hl;hit=true;}}
  if(v.y<.018){v.y=.018;hit=true;}
  const h=field.get(cell(v.x,v.z));if(h!==undefined&&v.y<h+.02&&(v.y>h-.22||h>BED.top&&v.y>BED.top-.02)){v.y=h+.02;hit=true;}
  if(hit)q[k].lerp(v,.7);};
 const F=.025,field=new Map(),cell=(x,z)=>Math.round(x/F)*10000+Math.round(z/F);
 if(o.body){o.body.holder.updateMatrixWorld(true);for(const v of partVerts(o.body,/./,1)){if(v.y>(o.under??9))continue;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const c=cell(v.x+a*F,v.z+b*F);if(!(field.get(c)>v.y))field.set(c,v.y);}}}
 const T=V();for(let s=0;s<steps;s++){const u=Math.min(1,s/(steps*.6)),e=u*u*(3-2*u);
  for(let k=0;k<n;k++){const v=p[k];T.copy(v);v.addScaledVector(d.copy(v).sub(q[k]),.975);v.y-=.0011;q[k].copy(T);}
  for(let it=0;it<9;it++){pins.forEach(([i,j,to],m)=>p[id(i,j)].lerpVectors(starts[m],to,e));
   for(const[a,b,len,k]of links){d.copy(p[b]).sub(p[a]);const dist=d.length()||1e-6,f=(dist-len)/dist*.5*k;if(!pinned.has(a))p[a].addScaledVector(d,f);if(!pinned.has(b))p[b].addScaledVector(d,-f);}}
  for(let k=0;k<n;k++)if(!pinned.has(k))collide(k);}
 const geo=new THREE.PlaneGeometry(w,l,nx,nz),a=geo.attributes.position;for(let k=0;k<n;k++)a.setXYZ(k,p[k].x,p[k].y,p[k].z);geo.computeVertexNormals();
 const t=canvasTex(1024,1024,g=>{g.fillStyle='#7d1630';g.fillRect(0,0,1024,1024);g.strokeStyle='rgba(30,4,10,.55)';g.lineWidth=5;for(let i=-1024;i<2048;i+=96){g.beginPath();g.moveTo(i,0);g.lineTo(i+1024,1024);g.moveTo(i,1024);g.lineTo(i+1024,0);g.stroke();}
  g.fillStyle='#d5a648';for(let y=48;y<1024;y+=96)for(let x=48;x<1024;x+=96){for(let i=0;i<6;i++){g.beginPath();g.ellipse(x+Math.cos(i)*13,y+Math.sin(i)*13,8,5,i,0,7);g.fill();}}g.lineWidth=58;g.strokeStyle='#175048';g.strokeRect(29,29,966,966);g.lineWidth=10;g.strokeStyle='#e0b552';g.strokeRect(64,64,896,896);});
 const m=add(geo,new THREE.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:3,roughness:.78,side:THREE.DoubleSide}));
 // piping round the edge gives the quilt its thickness
 const edge=[];for(let i=0;i<=nx;i++)edge.push(p[id(i,0)]);for(let j=1;j<=nz;j++)edge.push(p[id(nx,j)]);for(let i=nx-1;i>=0;i--)edge.push(p[id(i,nz)]);for(let j=nz-1;j>0;j--)edge.push(p[id(0,j)]);
 add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge,true),600,.011,7,true),mat('#175048'));return m;}
function hut_room(open){floor('#5e4432');const pl=mudTex('#8d6c4d',1.6,1.6);
 box(3.55,3,.2,pl,-1.3,1.5,-.1);box(.78,3,.2,pl,2.11,1.5,-.1);box(1.24,.86,.2,pl,1.1,2.57,-.1);box(.2,3,5.2,pl,-2.7,1.5,2.5);box(.2,3,5.2,pl,2.55,1.5,2.5);
 for(const x of[.49,1.71])box(.11,2.16,.26,wood(),x,1.08,-.08);box(1.34,.12,.26,wood(),1.1,2.2,-.08);box(1.11,.07,.3,wood(),1.1,.035,-.05);
 const d=new THREE.Group();d.position.set(.55,0,-.08);S.add(d);box(1.08,2.1,.07,wood(),.54,1.1,0,d);for(const y of[.4,1.1,1.8])box(1,.08,.02,iron(),.54,y,.046,d);d.rotation.y=open?1.75:0;
 for(const x of[-1.9,-.3,1.3])box(.13,.13,5,wood(),x,2.93,2.5);
 // window with moonlight, niche with brass, hanging cloth
 box(.7,.66,.03,new THREE.MeshBasicMaterial({color:'#3d5a9c'}),-1.95,1.65,.015);for(const x of[-.2,0,.2])box(.028,.66,.03,iron(),-1.95+x,1.65,.05);box(.84,.07,.1,wood(),-1.95,2.02,.05);box(.84,.07,.14,wood(),-1.95,1.28,.07);for(const x of[-.39,.39])box(.07,.74,.08,wood(),-1.95+x,1.65,.05);
 box(.9,.05,.2,wood(),-.55,1.95,.1);for(const x of[-.85,-.6,-.35])cyl(.06,.085,.17,mat('#b3803a',{metalness:.7,roughness:.35}),x,2.06,.1);strings(2.44,2.2,3.0,-PI/2,'#9c1c14',4);
 trunk(-2.2,.55,0);const fold=(y,c)=>box(.66,.08,.34,mat(c),-2.2,y,.55);fold(.51,'#1f5a41');fold(.595,'#c99a3c');matka(2.2,.45,1.2);matka(2.25,.95,.85);
 const rug=add(new THREE.PlaneGeometry(1.2,1.9),mat('#ffffff',{map:tex('#6e2a2a',500,'#3c1414','#b8894a',1,1,g=>{g.strokeStyle='#c99a52';g.lineWidth=18;g.strokeRect(24,24,464,464);g.strokeRect(70,70,372,372);})}),.85,.005,2.4);rug.rotation.x=-PI/2;
 charpai(-2.05,3.0,0);pirhi(.55,1.35);diya(.55,.23,1.35,2.0);
 S.add(new THREE.HemisphereLight('#8fa6e8','#4a3428',.75));const moon=new THREE.DirectionalLight('#8fb0ff',open?1.5:.55);moon.position.set(2.5,3.5,-2.5);moon.castShadow=true;moon.shadow.mapSize.set(1024,1024);Object.assign(moon.shadow.camera,{left:-4,right:4,top:4,bottom:-4});moon.shadow.bias=-.001;S.add(moon);
 key(1.7,2.2,3.4,'#ffc58a',2.4);if(open){key(1.1,1.6,-1.1,'#5f86ff',9);const b=add(new THREE.PlaneGeometry(4,3),new THREE.MeshBasicMaterial({color:'#16244c'}),1.1,1.5,-1.6);b.castShadow=false;}}
async function rabia(){const a=await person('rabia');recolour(a,'#1f6b66');return a;}
const fear={17:.9,18:.5,19:.5,35:.9,36:.9,60:.8,61:.8,48:.4,49:.4};
const lie=a=>{a.put(0,0,0);a.holder.rotation.x=-PI/2;a.holder.position.set(BED.x,BED.top+.13,BED.z+.72);a.holder.updateMatrixWorld(true);
 const h=a.wp('Head');a.turn('Head',V(1,0,0),.22);for(const[s,k]of[['L',1],['R',-1]]){a.aim(s+'_UpperArm',s+'_Forearm',V(k*.16,-.02,1));a.aim(s+'_Forearm',s+'_Hand',V(k*.02,.02,1));}};
const sitUp=(a,z,lean=0)=>{a.put(BED.x,z,0);const hip=a.wp('Pelvis').y;a.holder.position.y=BED.top+.11-hip;a.holder.updateMatrixWorld(true);a.turn('Spine',V(1,0,0),lean);   // lean first: the legs hang on the spine bone
 for(const[s,k]of[['L',1],['R',-1]]){a.aim(s+'_Thigh',s+'_Calf',V(k*.05,-.03,1));a.aim(s+'_Calf',s+'_Foot',V(-k*.02,-.05,1));a.aim(s+'_Foot',s+'_Toe0',V(0,.45,.9));}};
async function snake(x,z,yaw,o={}){const n=await loadNaag(files.crawler);S.add(n.group);n.place(x,z,yaw);n.pose(2,o.rear??1,o.reach??0,o.look??.2,o.talk??.5,0,0);n.group.updateMatrixWorld(true);n.group.position.y-=Math.min(...n.verts(3).map(v=>v.y))-.006;n.group.updateMatrixWorld(true);
 const h=n.head.getWorldPosition(V());key(h.x+.3,h.y-.35,h.z+.6,'#7dffb0',1.5);return n;}
const R={
 async r1(){hut_room(false);palang();const a=await rabia();lie(a);a.face({23:1,24:1});razai({body:a,caps:capsules(a,1.2),z0:BED.z-.62,l:1.8});return shot([1.65,1.85,4.2],[-.55,.75,1.9],46);},
 async r2(){hut_room(false);palang();const a=await rabia();lie(a);a.face({...fear,39:.25});razai({body:a,caps:capsules(a,1.2),z0:BED.z-.62,l:1.8});const h=a.wp('Head');key(h.x+.5,h.y+.5,h.z+.3,'#9ab8ff',.6);return shot([h.x+.12,h.y+.72,h.z+.42],[h.x,h.y,h.z-.04],30);},
 async r3(){hut_room(false);palang();const a=await rabia();sitUp(a,BED.z-.55,.05);a.turn('Head',V(0,1,0),.75);a.face({39:.35,17:.6,49:.5,50:.5});
  a.hand('R',V(BED.x-.2,BED.top+.33,BED.z-.22),V(-1,-.3,-.3),V(.2,-.2,1));a.hand('L',V(BED.x+.2,BED.top+.33,BED.z-.22),V(1,-.3,-.3),V(-.2,-.2,1));
  razai({body:a,under:BED.top+.34,caps:capsules(a,1.15),z0:BED.z-.5,l:1.5,y:1.1});const h=a.wp('Head');return shot([h.x+1.75,h.y+.35,h.z+1.75],[h.x,h.y-.42,h.z+.35],42);},
 async r4(){hut_room(true);palang();const a=await rabia();sitUp(a,BED.z-.62,-.05);a.turn('Head',V(0,1,0),2.0*.55);a.turn('Spine1',V(0,1,0),.45);a.face(fear);razai({body:a,under:BED.top+.34,caps:capsules(a,1.15),z0:BED.z-.55,l:1.5,y:1.1});
  await snake(1.1,.5,-.45,{rear:1,reach:.3});const h=a.wp('Head');return shot([h.x-.75,h.y+.22,h.z+1.35],[.65,1.15,.1],44);},
 async r5(){hut_room(true);palang();const a=await rabia();sitUp(a,BED.z-.78,-.22);a.turn('Head',V(0,1,0),.85);a.turn('Head',V(1,0,0),-.1);a.face({...fear,39:.85,58:.5,59:.5});
  const c=a.wp('Spine2'),hl=V(c.x+.19,c.y-.02,c.z+.3),hr=V(c.x-.19,c.y-.02,c.z+.3);a.hand('L',hl,V(1,-.8,0),V(-.2,1,.1));a.hand('R',hr,V(-1,-.8,0),V(.2,1,.1));
  razai({body:a,under:BED.top+.34,caps:capsules(a,1.15),z0:BED.z-.45,l:1.6,w:1.5,y:1.14,pins:[[14,0,a.wp('R_Finger1')],[52,0,a.wp('L_Finger1')]]});
  await snake(.85,1.75,-1.45,{rear:.8,reach:.9,talk:1});const h=a.wp('Head');return shot([h.x+.55,h.y+.25,h.z+2.35],[h.x+.6,h.y-.28,h.z+.2],48);},
 async r6(){hut_room(true);palang();const a=await rabia();a.put(0,0,0);a.holder.rotation.order='YXZ';a.holder.rotation.set(-PI/2,-.28,0);a.holder.position.set(1.0,.15,2.6);a.holder.updateMatrixWorld(true);
  for(const[s,k]of[['L',1],['R',-1]]){const d=V(k*.22+.28,0,1).normalize();a.aim(s+'_UpperArm',s+'_Forearm',V(k*.5,-.03,.65));a.aim(s+'_Forearm',s+'_Hand',V(k*.1,-.02,1));}
  a.turn('Head',V(0,0,1),.5);a.face({...fear,39:.9});
  razai({body:a,caps:capsules(a,1.2),z0:BED.z-.55,l:1.6,pins:[[66,2,V(.62,.04,1.75)],[66,18,V(.72,.04,2.25)],[66,36,V(.55,.1,2.9)],[50,2,V(.2,.62,1.75)]],steps:600});
  await snake(1.15,.55,-.1,{rear:.45,reach:1,talk:.8});return shot([-.55,1.95,4.55],[.6,.45,1.5],46);},
 async r7(){lane();clue(-.756,-11,0);S.add(new THREE.HemisphereLight('#ffe2c0','#8a6a50',1.6));const s=new THREE.DirectionalLight('#ffd09a',2.2);s.position.set(6,3,4);S.add(s);
  S.background=new THREE.Color('#d9a878');S.fog=new THREE.Fog('#d9a878',7,24);for(const o of[...S.children])if(o.type==='LineSegments'||o.geometry?.parameters?.radius===.028||o.geometry?.parameters?.radius===.85)S.remove(o);
  groundLife(-2.45,1.3,-10.6,-6,60);return shot([-.3,.62,-9.7],[-.75,.22,-10.72],34);},
};
const before=window.frame;
window.frame=async(id,f)=>{if(!R[id])return before(id,f);Object.assign(files,f);seed=11+id.charCodeAt(1)*31;S=new THREE.Scene();S.background=new THREE.Color('#0b1024');const c=await R[id]();
 const cam=new THREE.PerspectiveCamera(c.fov,16/9,.05,130);cam.position.set(...c.pos);cam.lookAt(...c.at);r.toneMappingExposure=id==='r7'?1.2:1.75;
 const comp=new EffectComposer(r);comp.setSize(1280,720);comp.addPass(new RenderPass(S,cam));comp.addPass(new UnrealBloomPass(new THREE.Vector2(1280,720),id==='r7'?.15:.35,.5,.85));comp.addPass(new OutputPass());comp.addPass(new ShaderPass(grade));comp.render();return true;};
