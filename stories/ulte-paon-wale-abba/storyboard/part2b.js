// Movie part 2, scenes 3 (the doorway) and 4 (the old bus stand). Board panels q1..q8. Appended after part2.js.
const fearF={1:.7,3:.8,4:.5,21:.4,39:.2};
const deg=(x,z,tx,tz)=>Math.atan2(tx-x,tz-z);
function tint(P,hex){for(const k of Object.values(P.meshes))if(!/head|opacity|hair/i.test(k.material.name)){k.material=k.material.clone();k.material.color=new THREE.Color(hex);}}
function lamp(pos,c,i){const s=new THREE.DirectionalLight(c,i);s.position.set(...pos);s.castShadow=true;s.shadow.mapSize.set(2048,2048);Object.assign(s.shadow.camera,{left:-14,right:14,top:12,bottom:-12});s.shadow.bias=-.001;S.add(s);}
function house(x,z,w,h,ry,i){const g=new THREE.Group(),m=mat(['#b07d52','#c2936a','#9c6b45','#b88a60'][i%4],{roughness:1});g.position.set(x,0,z);g.rotation.y=ry;S.add(g);box(w,h,2,m,0,h/2,0,g);box(w+.2,.14,2.2,mat('#7a5233'),0,h+.07,0,g);
 box(.6,1.3,.06,wood(),-w*.2,.65,1.02,g);box(.5,.45,.06,mat('#2f4d5a'),w*.22,1.25,1.02,g);for(let k=0;k<5;k++)cyl(.04,.04,.25,wood(),-w/2+.3+k*(w-.6)/4,h-.12,1.08,g).rotation.x=PI/2;}
const put=(list)=>list.forEach(([x,z,s])=>tree(x,z,s,rnd()<.5?'#2f5a34':'#3f6c36'));
// a glass that fell from Ami's hand: pieces and spilled water
function broken(x,z){const gl=mat('#cfe8f2',{metalness:.3,roughness:.08,transparent:true,opacity:.75}),w=add(new THREE.CircleGeometry(.16,24),mat('#3a2c20',{roughness:.08,metalness:.4}),x,.006,z);w.rotation.x=-PI/2;w.scale.y=.7;
 for(let i=0;i<14;i++){const k=add(new THREE.TetrahedronGeometry(.012+rnd()*.018),gl,x+(rnd()-.5)*.34,.015,z+(rnd()-.5)*.24);k.rotation.set(rnd()*3,rnd()*3,rnd()*3);}
 const b=add(new THREE.CylinderGeometry(.035,.03,.06,14,1,true),gl,x+.12,.03,z+.02);b.rotation.z=1.5;}
function bundle(P,s){const g=new THREE.Group(),cl=mat('#ffffff',{map:tex('#9a3a34',60,'#7a2a26','#c98a4a',3,2,x=>{x.strokeStyle='#e8d7a8';x.lineWidth=10;for(let i=0;i<=512;i+=96){x.beginPath();x.moveTo(i,0);x.lineTo(i,512);x.moveTo(0,i);x.lineTo(512,i);x.stroke();}}),roughness:1});
 const geo=new THREE.SphereGeometry(.14,28,20),q=geo.attributes.position;for(let i=0;i<q.count;i++){const v=V().fromBufferAttribute(q,i),u=v.y/.14,fold=1+.07*Math.sin(Math.atan2(v.z,v.x)*7)*(.4+Math.max(0,u));v.x*=fold*(u>.55?1-(u-.55)*1.5:1);v.z*=fold*(u>.55?1-(u-.55)*1.5:1);if(u<-.5)v.y=-.07+(v.y+.07)*.35;q.setXYZ(i,v.x,v.y,v.z);}geo.computeVertexNormals();
 add(geo,cl,0,-.2,0,g);add(new THREE.TorusGeometry(.035,.016,8,16),cl,0,-.06,0,g).rotation.x=PI/2;for(const k of[-1,1]){const e=add(new THREE.ConeGeometry(.032,.11,8),cl,k*.035,-.015,0,g);e.rotation.z=-k*.7;}
 g.position.copy(P.wp(s+'_Hand').lerp(P.wp(s+'_Finger2'),.7));S.add(g);return g;}
// ---------- scene 3: the doorway
async function farewell(){yard();daylight();[[-8,-6,3,2.6,.5],[8.4,-5,3.2,2.8,-.6],[-9,1,2.6,2.3,1.4],[9,2,2.8,2.4,-1.5],[-5,-10,3.4,2.5,.1],[5,-10,3,2.6,-.2]].forEach((a,i)=>house(...a,i));put([[-6,-3,1.2],[5.6,-3,1.3],[-3,-8,1.4],[3.5,-8.5,1.5],[-7,4,1.2],[7,5,1.1]]);
 crows(5,0,4.6,-6,4);const hen=(x,z,c)=>{const m=mat(c),b=add(new THREE.SphereGeometry(.09,12,10),m,x,.13,z);b.scale.set(.8,.85,1.25);add(new THREE.SphereGeometry(.045,10,8),m,x,.22,z+.1);add(new THREE.ConeGeometry(.04,.12,8),m,x,.18,z-.12).rotation.x=-.9;};hen(1.5,-1.4,'#8a4a24');hen(-1.9,-1.2,'#d9cbb0');
 const abba=await person('abba'),me=await person('mehar'),ali=await person('ali'),ami=await person('ami');
 return{abba,me,ali,ami};}
function holdGlass(a){const h=a.wp('Spine2');a.hand('R',h.clone().add(a.dir(-.1,-.18,.27)),a.dir(-1,-.8,-.2),a.dir(.4,.2,1));const p=a.wp('R_Hand').lerp(a.wp('R_Finger2'),.8);const g=add(new THREE.CylinderGeometry(.033,.028,.1,14),mat('#cfe8f2',{metalness:.3,roughness:.1,transparent:true,opacity:.7}),p.x,p.y+.02,p.z);curl(a,'R',[1,2,3,4],.7);}
function kneel(a){a.holder.updateMatrixWorld(true);a.holder.position.y-=a.wp('Pelvis').y-.56;a.holder.updateMatrixWorld(true);
 const hipL=a.wp('L_Thigh'),f=a.dir(0,0,1),foot=hipL.clone().addScaledVector(f,.4);foot.y=.085;a.ik('L_Thigh','L_Calf','L_Foot',foot,f.clone().add(V(0,.4,0)));a.aim('L_Foot','L_Toe0',f.clone().add(V(0,-.42,0)));
 a.aim('R_Thigh','R_Calf',f.clone().multiplyScalar(.12).add(V(0,-1,0)));a.aim('R_Calf','R_Foot',f.clone().multiplyScalar(-1).add(V(0,-.06,0)));a.aim('R_Foot','R_Toe0',f.clone().multiplyScalar(-.3).add(V(0,-1,0)));}
// ---------- scene 4: the old bus stand
function busArt(base){return mat('#ffffff',{map:tex(base,40,base,'#ffffff',1,1,g=>{const C=['#f2c230','#c8272d','#1d8a5f','#1f5fa8','#f07c1e','#ffffff'];
 for(let i=0;i<14;i++){g.fillStyle=C[i%6];g.beginPath();g.moveTo(i*40,0);g.lineTo(i*40+20,48);g.lineTo(i*40+40,0);g.fill();g.beginPath();g.moveTo(i*40,512);g.lineTo(i*40+20,464);g.lineTo(i*40+40,512);g.fill();}
 for(let k=0;k<4;k++){const x=64+k*128,y=256;g.fillStyle=C[(k+3)%6];g.fillRect(x-56,y-150,112,300);for(let r=95,j=0;r>12;r-=20,j++){g.fillStyle=C[(j+k)%6];for(let p=0;p<8;p++){const a=p*PI/4+j;g.beginPath();g.ellipse(x+Math.cos(a)*r*.5,y+Math.sin(a)*r*.5,r*.5,r*.22,a,0,PI*2);g.fill();}}}})});}
function signTex(text,bg,fg){const c=document.createElement('canvas');c.width=512;c.height=160;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,512,160);x.strokeStyle=fg;x.lineWidth=10;x.strokeRect(10,10,492,140);x.fillStyle=fg;x.font='bold 74px sans-serif';x.textAlign='center';x.textBaseline='middle';x.direction='rtl';x.fillText(text,256,86);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshStandardMaterial({map:t,roughness:.7});}
// an old painted village bus, nose toward +x, door open on the +z side near the front
function bus(x,z,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;S.add(g);const side=busArt('#1d6f78'),red=mat('#a8222a',{roughness:.45}),yellow=mat('#e8b82a',{roughness:.45}),chrome=mat('#c9ccd0',{metalness:.9,roughness:.25}),dark=mat('#15181c',{roughness:.9}),glass=mat('#27414d',{metalness:.5,roughness:.1});
 const B=(w,h,d,m,px,py,pz)=>box(w,h,d,m,px,py,pz,g);
 B(5,.16,2.1,dark,0,.72,0);B(5,.12,2.2,red,0,2.42,0);
 B(5,.8,.08,side,0,1.2,-1.02);B(3.45,.8,.08,side,-.775,1.2,1.02);B(.55,.8,.08,side,2.22,1.2,1.02);
 for(const s of[-1,1]){B(5,.14,.1,yellow,0,2.3,s*1.02);for(const px of[-2.46,-1.6,-.74,.12,.95,1.95,2.46])B(.08,.68,.1,yellow,px,1.94,s*1.02);}
 B(5,.05,.11,red,-.0,1.62,-1.02);B(3.45,.05,.11,red,-.775,1.62,1.02);
 B(.08,1.7,2.1,side,-2.5,1.57,0);B(.08,.85,2.1,red,2.5,1.22,0);B(.06,.62,1.9,glass,2.5,1.96,0);B(.1,.64,.06,yellow,2.5,1.96,0);
 for(let i=0;i<5;i++)B(.4,.5,1.7,mat('#5a3326'),-2.0+i*.72,1.05,-.1);
 B(1,.65,1.5,red,3.0,1.0,0);B(1.02,.06,.5,yellow,3.0,1.36,0);B(.05,.55,1.1,chrome,3.52,.98,0);for(let i=-5;i<=5;i++)B(.06,.5,.025,dark,3.535,.98,i*.095);
 for(const s of[-.85,.85]){const h=add(new THREE.SphereGeometry(.13,18,12),new THREE.MeshStandardMaterial({color:'#fff3c8',emissive:'#6a5a20'}),3.5,1.02,s,g);h.scale.x=.5;}
 B(.14,.16,2.3,chrome,3.62,.62,0);for(let i=0;i<16;i++){cyl(.006,.006,.14,chrome,3.66,.47,-1.05+i*.14,g);add(new THREE.SphereGeometry(.025,8,6),i%2?chrome:yellow,3.66,.39,-1.05+i*.14,g);}
 for(const[px,pz]of[[2.85,1],[2.85,-1],[-1.6,1],[-1.6,-1]]){const t=add(new THREE.CylinderGeometry(.44,.44,.28,32),dark,px,.44,pz,g);t.rotation.x=PI/2;for(const[r,m,o]of[[.24,red,.15],[.16,yellow,.165],[.07,chrome,.18]]){const h=add(new THREE.CylinderGeometry(r,r,.02,24),m,px,.44,pz+Math.sign(pz)*o,g);h.rotation.x=PI/2;}
  const f=add(new THREE.TorusGeometry(.52,.055,8,24,PI),red,px,.46,pz+Math.sign(pz)*.06,g);}
 // the wooden crown over the driver, painted
 const sh=new THREE.Shape();sh.moveTo(-1.08,0);sh.lineTo(1.08,0);sh.lineTo(1.08,.35);sh.quadraticCurveTo(.6,.95,0,.98);sh.quadraticCurveTo(-.6,.95,-1.08,.35);sh.closePath();
 const crown=add(new THREE.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:false}),yellow,2.48,2.48,0,g);crown.rotation.y=PI/2;const sign=add(new THREE.PlaneGeometry(1.5,.46),signTex('ماشاء اللہ','#1f5fa8','#ffe27a'),2.61,2.86,0,g);sign.rotation.y=PI/2;
 for(let i=0;i<9;i++){const a=i/8*PI;add(new THREE.SphereGeometry(.045,10,8),i%2?red:chrome,2.62,2.52+Math.sin(a)*.86,Math.cos(a)*1.02,g);}
 // roof rack with luggage
 for(const pz of[-.95,.95]){B(3.8,.04,.04,chrome,-.5,2.75,pz);for(let px=-2.4;px<=1.4;px+=.95)B(.04,.28,.04,chrome,px,2.61,pz);}
 B(.9,.34,.6,mat('#2f5560',{metalness:.5}),-1.7,2.66,-.2);B(.6,.3,.5,mat('#7a2f35',{metalness:.4}),-.75,2.64,.35);for(const[px,pz,c,r]of[[0,-.3,'#8a6a3c',.28],[.6,.3,'#c9b184',.24],[1.1,-.35,'#5a6b3a',.26],[-2.2,.5,'#c9b184',.22]]){const s=add(new THREE.SphereGeometry(r,14,12),mat(c,{roughness:1}),px,2.48+r*.7,pz,g);s.scale.y=.75;}
 // steps and hand rail at the door
 B(.8,.06,.34,chrome,1.52,.42,1.17);B(.8,.06,.2,dark,1.52,.68,1.06);cyl(.018,.018,1.5,chrome,1.02,1.55,1.09,g);
 const back=add(new THREE.PlaneGeometry(1.5,.46),signTex('شہر ایکسپریس','#a8222a','#fff'),-2.55,1.3,0,g);back.rotation.y=-PI/2;const s2=add(new THREE.PlaneGeometry(1.7,.4),signTex('دعاؤں میں یاد رکھنا','#e8b82a','#7a1218'),-.8,1.16,1.066,g);
 return g;}
function stall(x,z){for(const[dx,dz]of[[-1.2,-.8],[1.2,-.8],[-1.2,.8],[1.2,.8]])cyl(.05,.06,2.2,wood(),x+dx,1.1,z+dz);const th=mat('#a9854a',{roughness:1});box(2.8,.08,2,th,x,2.24,z);for(let i=0;i<260;i++){const s=cyl(.004,.004,.24,th,x+(rnd()-.5)*2.8,2.14,z+1+(rnd()-.5)*.05);s.rotation.z=(rnd()-.5)*.4;}
 box(1.2,.8,.5,wood(),x-.5,.4,z-.35);chulha(x+.7,z-.4);const k=add(new THREE.SphereGeometry(.13,18,12),mat('#b8bcc0',{metalness:.8,roughness:.3}),x+.7,.42,z-.4);k.scale.y=.8;cyl(.012,.02,.18,mat('#b8bcc0',{metalness:.8}),x+.84,.45,z-.4).rotation.z=-.9;
 for(let i=0;i<5;i++)cyl(.032,.026,.08,mat('#e9e2d2'),x-.95+i*.14,.84,z-.25);for(let i=0;i<4;i++)cyl(.06,.06,.2,mat(['#c9862a','#8c1f1c','#d7b24a','#5a7a3a'][i],{transparent:true,opacity:.8}),x-.9+i*.2,.9,z-.48);
 const s=add(new THREE.PlaneGeometry(1.8,.5),signTex('چائے خانہ','#1f5a41','#ffe9b0'),x,2.52,z+.99);
 const tx=soft('220,215,210',.5);for(let i=0;i<8;i++){const p=sprite(tx,x+.72+Math.sin(i)*.05,.62+i*.14,z-.4,.1+i*.04);p.material.opacity=.4-i*.04;}}
function ePole(x,z){cyl(.07,.1,4.6,wood(),x,2.3,z);box(1,.08,.08,wood(),x,4.4,z);}
function wires(a,b){for(const k of[-.4,.4]){const c=new THREE.CatmullRomCurve3([V(a[0]+k,4.46,a[1]),V((a[0]+b[0])/2+k,4.05,(a[1]+b[1])/2),V(b[0]+k,4.46,b[1])]);add(new THREE.TubeGeometry(c,20,.007,5),mat('#1a1a1a'),0,0,0).castShadow=false;}}
async function adda(bx=0,bz=-1.6,ry=0){S.background=new THREE.Color('#e9a35e');S.fog=new THREE.Fog('#dfa574',22,60);S.add(new THREE.HemisphereLight('#ffd9b0','#7a5a42',1.5));lamp([-7,5,6],'#ffb66a',3);
 const gr=add(new THREE.PlaneGeometry(90,90),mat('#ffffff',{map:tex('#9a7650',3000,'#6e5036','#c49a6c',18,18)}));gr.rotation.x=-PI/2;gr.castShadow=false;
 const road=add(new THREE.PlaneGeometry(60,3.6),mat('#ffffff',{map:tex('#7d5e42',2000,'#5c4330','#9c7a58',12,1)}),0,.004,-1.6);road.rotation.x=-PI/2;road.castShadow=false;
 for(let i=0;i<260;i++){const p=add(new THREE.DodecahedronGeometry(.015+rnd()*.035),mat('#8a7360'),(rnd()-.5)*22,.012,(rnd()-.5)*14);p.scale.y=.6;}
 const sun=add(new THREE.SphereGeometry(1.3,32,20),new THREE.MeshBasicMaterial({color:'#ffe0a0',fog:false}),-9,4.2,-34);sun.castShadow=false;
 crops(-22,-7,-16,-5,1600);crops(7,22,-16,-5,1600);crops(-22,22,-22,-13,1800);
 const banyan=(x,z)=>{tree(x,z,1.75,'#3a5c2c');for(let i=0;i<26;i++){const a=rnd()*PI*2,r=.4+rnd()*1.2,h=1.2+rnd()*1.6;cyl(.008,.012,h,mat('#5a4630'),x+Math.cos(a)*r,4-h/2,z+Math.sin(a)*r);}add(new THREE.CylinderGeometry(.95,1.05,.34,24),mat('#8a6a4a'),x,.17,z);};
 banyan(-5.4,-4.6);put([[6.5,-5,1.4],[11,-7,1.2],[-11,-8,1.3],[2,-12,1.2],[-14,-3,1.1],[14,-3,1.2]]);[[-9,-13,3,2.4,.2],[-3,-15,3.4,2.6,0],[5,-14,3,2.3,-.2],[12,-12,3.2,2.5,-.4]].forEach((a,i)=>house(...a,i));
 for(const x of[-9,-1,7,15])ePole(x,-6.4);wires([-9,-6.4],[-1,-6.4]);wires([-1,-6.4],[7,-6.4]);wires([7,-6.4],[15,-6.4]);
 stall(-4.3,-.2);box(.3,.6,.16,mat('#e9e2d2'),5.6,.3,.5);const ms=add(new THREE.PlaneGeometry(.28,.2),signTex('شہر','#e9e2d2','#1a1a1a'),5.6,.42,.59);
 crows(7,2,5,-10,5);trunk(3.9,.25,.2);const sack=(x,z,c)=>{const s=add(new THREE.SphereGeometry(.24,14,12),mat(c,{roughness:1}),x,.2,z);s.scale.y=.85;add(new THREE.SphereGeometry(.05,10,8),mat(c),x,.42,z);};sack(3.4,.15,'#c9b184');sack(3.2,.6,'#8a6a3c');
 const b=bus(bx,bz,ry);
 // people waiting: two men at the tea stall, a woman with her bundle, a man loading
 const men=[];for(const[x,z,yaw,c,h,sit]of[[-4.9,.35,.7,'#8a8f7a',1.7,true],[-3.55,.45,-.8,'#6a7f99',1.74,true],[3.55,-.15,-1.9,'#a8947a',1.68,false]]){CAST.man=['Male_Adult_15',h];const m=await person('man');tint(m,c);m.put(x,z,yaw);if(sit){pirhi(x,z);m.sit(.23);m.hand('R',m.wp('Spine2').add(m.dir(-.1,-.22,.3)),m.dir(-1,-.8,-.2),m.dir(.3,.2,1));const p=m.wp('R_Hand').lerp(m.wp('R_Finger2'),.8);cyl(.03,.025,.07,mat('#e9e2d2'),p.x,p.y+.02,p.z);}men.push(m);}
 const w=await person('c2');recolour(w,'#2f8f9a');w.put(4.4,.45,-.9);
 return{bus:b,men};}
const cam8=(pos,at,fov,o={})=>({pos,at,fov,exp:.95,bloom:.06,...o});
Object.assign(R,{
 async q1(){const c=await farewell();c.abba.put(-.1,-2.2,-.1);c.abba.face(smile);c.me.put(-.95,-2.0,deg(-.95,-2.0,-.1,-2.2));c.me.face(fearF);c.me.turn('Head',V(1,0,0),-.25);
  c.ali.put(.55,-2.0,deg(.55,-2.0,-.1,-2.2));c.ali.face(worry);c.ali.turn('Head',V(1,0,0),-.4);c.ami.put(-.9,-3.5,.25);c.ami.face(worry);holdGlass(c.ami);bundle(c.abba,'L');return cam8([1.0,1.75,1.15],[-.3,.95,-2.6],46);},
 async q2(){const c=await farewell();c.abba.put(-.3,-2.2,-1.45);c.me.put(-.75,-2.2,1.55);c.ali.put(1.4,-2.4,-1.2);c.ami.put(-1.5,-3.4,.5);
  c.abba.face(worry);c.abba.turn('Head',V(1,0,0),.3);c.me.face({...fearF,39:.3});c.me.turn('Head',V(1,0,0),-.35);
  const a=c.abba.wp('L_Forearm').lerp(c.abba.wp('L_Hand'),.6),d=a.clone().sub(c.me.wp('R_UpperArm')).normalize();c.me.hand('R',a.clone().addScaledVector(d,-.06),c.me.dir(-1,-.8,0),d);curl(c.me,'R',[1,2,3,4],.8);
  return cam8([-.15,1.45,-.35],[-.42,1.12,-2.15],42);},
 async q3(){const c=await farewell();c.abba.put(.05,-2.15,-PI/2);kneel(c.abba);c.me.put(-.95,-2.15,PI/2);c.ali.put(1.15,-2.5,-1.2);c.ami.put(-1.4,-3.4,.6);holdGlass(c.ami);c.me.face(fearF);c.me.turn('Head',V(1,0,0),.25);c.abba.face(smile);c.abba.turn('Head',V(1,0,0),-.05);
  const f=c.abba.wp('L_Foot');c.abba.hand('R',f.clone().add(V(.06,.2,.02)),V(0,-.3,1),V(-1,-.4,0));bundle(c.me,'L').visible=false;return cam8([-.35,1.05,.2],[-.4,.65,-2.15],44);},
 async q4(){const c=await farewell();c.abba.put(.05,-2.15,-.15);c.me.put(-.65,-1.85,deg(-.65,-1.85,.05,-2.15));c.ali.put(1.2,-2.5,-1);c.ami.put(-.9,-3.4,.2);broken(-.45,-1.35);
  return cam8([.1,.42,-.5],[-.22,.2,-2.05],46);},
 async q5(){const c=await adda(0,-1.9);const abba=await person('abba');abba.put(1.5,.9,PI*.95);abba.face(smile);bundle(abba,'L');const me=await person('mehar');me.put(.65,1.25,PI*.9);const ali=await person('ali');ali.put(2.15,1.15,PI*1.05);const ami=await person('ami');ami.put(.0,1.75,PI*.85);
  return cam8([2.2,2.5,6.6],[-.3,1.25,-1.2],52);},
 async q6(){await adda(0,-1.9);const abba=await person('abba');abba.put(1.52,-.73,.15,.445);abba.face({...smile,39:.15});abba.hand('R',V(1.03,1.5,-.76),abba.dir(-1,-.5,-.3),V(.2,.6,-.4));curl(abba,'R',[1,2,3,4],.9);abba.hand('L',abba.wp('Spine2').add(abba.dir(.3,-.45,.12)),null);bundle(abba,'L');abba.turn('Head',V(0,1,0),-.15);
  const h=abba.wp('Head');return cam8([h.x+1.0,h.y-.1,h.z+2.9],[h.x-.05,h.y-.6,h.z],42);},
 async q7(){await adda(2.6,-1.9);const ali=await person('ali');ali.put(.2,.4,PI*.62);ali.face({...joy,39:.6});ali.turn('Spine1',V(1,0,0),.1);
  for(const[s,k]of[['L',1],['R',-1]]){const h=ali.wp('Head');ali.hand(s,h.clone().add(ali.dir(k*.3,.22,.12)),ali.dir(k,-.4,0),ali.dir(k*.2,1,.1));}
  const L_=ali.wp('L_Foot');ali.ik('L_Thigh','L_Calf','L_Foot',L_.clone().add(ali.dir(0,.14,-.28)),ali.dir(0,0,1));const Rf=ali.wp('R_Foot');ali.ik('R_Thigh','R_Calf','R_Foot',Rf.clone().add(ali.dir(0,.02,.2)),ali.dir(0,0,1));
  const me=await person('mehar');me.put(-.9,1.0,PI*.65);me.face(worry);const ami=await person('ami');ami.put(-1.55,1.35,PI*.65);ami.face(worry);
  return cam8([2.1,1.05,1.7],[-.2,.85,.5],44);},
 async q8(){await adda(-.4,-11,PI/2);drag(-.45,-4.5,2.6);const me=await person('mehar');me.put(1.15,1.4,PI+.15);const ami=await person('ami');ami.put(1.85,1.7,PI+.25);const ali=await person('ali');ali.put(.65,1.9,PI+.1);ali.hand('R',ali.wp('Head').add(ali.dir(-.3,.25,.1)),ali.dir(-1,-.4,0),V(0,1,0));return cam8([.15,1.5,5.2],[-.3,.55,-3],46,{roll:.04});},
});
