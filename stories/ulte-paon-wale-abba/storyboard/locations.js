// Location options for set 1. Appended to story.js at build time (tools/locations.sh), so all its helpers are in scope.
function mudTex(base,rx=2,ry=1){return mat('#ffffff',{map:tex(base,1800,'#5c432f','#b79a76',rx,ry,g=>{g.strokeStyle='rgba(45,28,16,.55)';for(let i=0;i<14;i++){let x=rnd()*512,y=rnd()*512;g.lineWidth=1+rnd()*1.5;g.beginPath();g.moveTo(x,y);for(let k=0;k<6;k++){x+=(rnd()-.5)*40;y+=rnd()*28;g.lineTo(x,y);}g.stroke();}
 g.fillStyle='rgba(40,26,18,.35)';g.fillRect(0,455,512,57);})});}
function night(bg,near,far,moonAt){S.background=new THREE.Color(bg);S.fog=new THREE.Fog(bg,near,far);S.add(new THREE.HemisphereLight('#8fa6e8','#4a3a30',1.15));
 const d=new THREE.DirectionalLight('#a9c2ff',1.45);d.position.set(-5,9,5);d.castShadow=true;d.shadow.mapSize.set(2048,2048);Object.assign(d.shadow.camera,{left:-12,right:12,top:12,bottom:-12});d.shadow.bias=-.001;S.add(d);
 const m=add(new THREE.SphereGeometry(.85,32,20),new THREE.MeshBasicMaterial({color:'#eef2ff',fog:false}),...moonAt);m.castShadow=false;
 for(let i=0;i<300;i++){const q=add(new THREE.SphereGeometry(.028,4,4),new THREE.MeshBasicMaterial({color:'#dfe6ff',fog:false}),(rnd()-.5)*60,5+rnd()*16,-27);q.castShadow=false;}
 const g=add(new THREE.PlaneGeometry(70,70),mat('#ffffff',{map:tex('#4c3a2c',2600,'#241a12','#6e5844',14,14),roughness:.6}));g.rotation.x=-PI/2;g.castShadow=false;}
function lantern(x,y,z,i=3){const g=new THREE.Group();g.position.set(x,y,z);S.add(g);cyl(.07,.08,.03,iron(),0,0,0,g);const f=add(new THREE.CylinderGeometry(.045,.055,.12,12),new THREE.MeshBasicMaterial({color:'#ffc45a'}),0,.075,0,g);f.castShadow=false;cyl(.03,.07,.05,iron(),0,.16,0,g);
 const l=new THREE.PointLight('#ff9a3c',i,6,1.5);l.position.set(x,y+.1,z+.12);S.add(l);}
// a mud house; its front faces +z of the group. open = the door the story is about.
function hut(x,z,w,h,ry,c,o={}){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;S.add(g);const m=mudTex(c,w/1.6,h/1.8);box(w,h,1.6,m,0,h/2,-.8,g);box(w+.18,.14,1.78,mat('#4a3426'),0,h+.07,-.8,g);
 for(let k=-w/2+.2;k<w/2-.1;k+=.36){const b=cyl(.045,.045,.3,wood(),k,h-.14,.08,g);b.rotation.x=PI/2;}
 const dx=o.dx??-w*.18;box(.86,1.82,.05,wood(),dx,.91,.026,g);for(const k of[-.49,.49])box(.1,1.9,.1,wood(),dx+k,.95,.05,g);box(1.14,.12,.14,wood(),dx,1.96,.07,g);box(1.14,.09,.34,mudTex('#6e5038'),dx,.045,.19,g);
 for(const y of[.4,1.0,1.55])box(.76,.06,.02,iron(),dx,y,.062,g);add(new THREE.TorusGeometry(.045,.009,8,20),iron(),dx+.27,1.05,.085,g);
 if(o.win!==false&&w>2){const wx=dx<0?w*.26:-w*.26;box(.5,.5,.04,o.lit?new THREE.MeshBasicMaterial({color:'#ffb45a'}):mat('#0c0a10'),wx,1.3,.021,g);for(const k of[-.12,0,.12])box(.025,.5,.03,iron(),wx+k,1.3,.05,g);box(.62,.07,.1,wood(),wx,1.59,.05,g);box(.62,.07,.1,wood(),wx,1.01,.05,g);
  if(o.lit){const l=new THREE.PointLight('#ff9a3c',1.6,4,1.7);l.position.set(wx,1.3,.5);g.add(l);}}
 return g;}
// Rabia's glass bangles stacked on the threshold, and footprints walking away from the door
function clue(x,z,dir=0){bangles(x,.098,z+.22);const c=Math.cos(dir),s=Math.sin(dir);for(let i=0;i<9;i++){const d=.55+i*.34,side=(i%2?.11:-.11);print(x+s*d+c*side,z+c*d-s*side,dir+PI);S.children.at(-1).traverse(o=>{if(o.material){o.material.roughness=.85;o.material.metalness=0;}});}
 const l=new THREE.PointLight('#ffb070',.8,2.2,1.6);l.position.set(x+.25,.55,z+.6);S.add(l);}
function deadTree(x,z,s=1){const bark=mat('#1d130d');cyl(.09*s,.2*s,2.8*s,bark,x,1.4*s,z);for(let i=0;i<14;i++){const l=(.6+rnd())*s,b=cyl(.014,.05*s,l,bark,0,0,0),a=rnd()*PI*2,t=.5+rnd()*.8,d=V(Math.sin(a)*Math.sin(t),Math.cos(t),Math.cos(a)*Math.sin(t));b.quaternion.setFromUnitVectors(Y,d);b.position.set(x,(2.1+rnd()*.7)*s,z).addScaledVector(d,l/2);}}
function neem(x,z){deadTree(x,z,1.15);const m=mat('#1f3d24');for(let i=0;i<1400;i++){const a=rnd()*PI*2,b=Math.acos(2*rnd()-1),q=Math.cbrt(rnd()),k=add(new THREE.SphereGeometry(.07,5,3),m,x+Math.sin(b)*Math.cos(a)*1.7*q,3.5+Math.cos(b)*.9*q,z+Math.sin(b)*Math.sin(a)*1.5*q);k.scale.set(1,.25,.6);k.rotation.set(rnd()*3,rnd()*3,rnd()*3);}}
function mudWall(x,z,len,ry=0,h=1.5){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;S.add(g);box(len,h,.28,mudTex('#8a6a4a',len/1.6,1),0,h/2,0,g);for(let k=-len/2+.2;k<len/2;k+=.4){const c=add(new THREE.SphereGeometry(.2,10,8),mat('#76583e'),k,h,0,g);c.scale.set(1.1,.45,.75);}}
function well(x,z){add(new THREE.CylinderGeometry(.6,.66,.62,28,1,true),mat('#6b6258',{side:THREE.DoubleSide}),x,.31,z);add(new THREE.TorusGeometry(.6,.07,10,28),mat('#6b6258'),x,.62,z).rotation.x=PI/2;for(const k of[-.62,.62])box(.08,1.5,.08,wood(),x+k,.75,z);box(1.4,.08,.08,wood(),x,1.48,z);const r=cyl(.008,.008,.6,mat('#b8965f'),x,1.15,z);}
function crops(x0,x1,z0,z1,n){const ms=[mat('#8a7a34'),mat('#6e6a2c'),mat('#a28c3c')];for(let i=0;i<n;i++){const x=x0+rnd()*(x1-x0),z=z0+rnd()*(z1-z0),h=.7+rnd()*.5,k=cyl(.006,.012,h,ms[i%3],x,h/2,z);k.rotation.set((rnd()-.5)*.25,0,(rnd()-.5)*.25);const e=add(new THREE.SphereGeometry(.028,5,4),ms[i%3],x-k.rotation.z*h/2,h,z+k.rotation.x*h/2);e.scale.y=2.6;}}

const shot=(pos,at,fov=42)=>({pos,at,fov});
// A: narrow mud lane, houses on both sides
function lane(){night('#141c38',9,30,[3,9.5,-24]);
 [['#96765a',-1.2,1],['#80644a',-4.2,0],['#8c7056',-7.2,1]].forEach(([c,z,lit],i)=>{hut(-2.5,z,2.9,2.3+(i%2)*.45,PI/2,c,{lit:i===2,dx:.5});hut(2.5,z,2.9,2.7-(i%2)*.4,-PI/2,i?'#8a6c4e':'#7e624a',{lit:!!lit,dx:-.5});});
 hut(0,-11,4.2,2.9,0,'#86694f',{lit:true});deadTree(-4.6,-9.5,1.4);
 for(const[x,y,z]of[[-2.34,1.55,.1],[2.34,1.7,-3.4],[-2.34,1.55,-6.0]]){box(.3,.05,.2,wood(),x,y-.03,z);lantern(x,y,z,3.2);}
 matka(-2.15,-2.6,1.2);matka(-2.2,-3.0,.9);matka(2.15,-6.2,1.1);charpai(1.95,-5.0,0);
 const rope=cyl(.006,.006,4.9,mat('#b8965f'),0,2.35,-2.6);rope.rotation.z=PI/2;[['#7a2f35',-1.2],['#cfcabd',-.3],['#2f5560',.9]].forEach(([c,x])=>box(.55,.7,.02,c,x,1.98,-2.6));
 box(.3,.02,13,mat('#14202c',{roughness:.15,metalness:.4}),1.55,.012,-3.5);rain(500,-10,4);}
// B: courtyard house (sehan) with a neem tree
function yard(){night('#161d3a',10,32,[-6,10,-24]);hut(0,-4.6,5.4,3,0,'#96765a',{lit:true,dx:-.6});
 for(const x of[-2.5,.9,2.5]){cyl(.09,.11,2.35,wood(),x,1.17,-3.2);}box(5.6,.12,1.6,mat('#4a3426'),0,2.4,-3.85);
 mudWall(-4.2,-.6,8,PI/2);mudWall(4.2,-.6,8,PI/2);mudWall(-2.95,3.4,2.3);mudWall(2.95,3.4,2.3);for(const x of[-1.75,1.75]){box(.2,2.2,.34,wood(),x,1.1,3.4);}
 neem(2.6,-1.4);charpai(2.3,-.9,.25);chulha(-3.2,-2.4);for(const[x,z,s]of[[-3.6,-1.5,1.3],[-3.65,-1.0,1],[-3.3,-1.15,.8]])matka(x,z,s);
 cyl(.06,.07,.95,iron(),-3.1,.475,1.0);const a=cyl(.022,.022,.5,iron(),-3.1,.98,1.2);a.rotation.x=1.2;const sp=cyl(.028,.028,.24,iron(),-2.96,.72,1.0);sp.rotation.z=PI/2;cyl(.3,.33,.07,mat('#6b6258'),-2.85,.035,1.0);
 trunk(1.9,-4.1);box(.3,.05,.2,wood(),-2.3,1.42,-4.5);lantern(-2.3,1.45,-4.45,3);lantern(3.6,1.55,.6,2.6);box(.6,.05,.2,wood(),3.9,1.52,.6);}
// C: lonely house at the edge of the fields, by the old well
function fields(){night('#1a2240',8,27,[-3.5,7.5,-24]);hut(1.5,-3.4,3.8,2.6,-.18,'#80644a',{lit:true,dx:-.7});
 deadTree(-3.2,-3.6,1.5);deadTree(6.2,-7,1.2);well(-2.6,-.2);crops(-11,-4,-9,3,1300);crops(4.6,11,-9,3,1300);crops(-9,9,-12,-7,1500);
 mudWall(4.1,-1.0,3,PI/2-.18,.8);for(const[x,z]of[[-.9,2.2],[-1.0,4.2],[-1.2,6.2]]){box(.09,1.0,.09,wood(),x-.9,.5,z);}
 matka(3.0,-2.6,1.2);matka(3.35,-2.2,.9);lantern(-2.0,.67,.38,2.8);box(.3,.03,.2,wood(),-2.0,.65,.38);
 for(let i=0;i<14;i++){const p=add(new THREE.CircleGeometry(.15+rnd()*.35,20),mat('#2a241f',{roughness:.12,metalness:.35}),(rnd()-.5)*6,.003+i*.0001,1.5+rnd()*5);p.rotation.x=-PI/2;p.castShadow=false;}rain(700,-9,6);}
const door0=(hx,hz,ry,dx)=>[hx+Math.cos(ry)*dx+Math.sin(ry)*.0,hz-Math.sin(ry)*dx];
F.la1=async()=>{lane();clue(0-4.2*.18,-11,0);return shot([.55,1.75,4.6],[-.15,1.15,-4],46);};
F.la2=async()=>{lane();clue(-.756,-11,0);return shot([.1,.8,-8.0],[-.75,.45,-10.7],40);};
F.lb1=async()=>{yard();clue(-.6,-4.6,0);return shot([.7,2.1,3.0],[-.2,.95,-2.8],56);};
F.lb2=async()=>{yard();clue(-.6,-4.6,0);return shot([.55,.85,-1.9],[-.62,.45,-4.4],42);};
const cd=door0(1.5,-3.4,-.18,-.7);
F.lc1=async()=>{fields();clue(cd[0],cd[1],-.18);return shot([-.6,1.9,6.4],[.1,1.0,-2.5],46);};
F.lc2=async()=>{fields();clue(cd[0],cd[1],-.18);return shot([cd[0]+.5,.85,cd[1]+2.7],[cd[0]-.05,.4,cd[1]+.2],42);};
