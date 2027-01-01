// Extra detail for the location options: repo models, clutter, sky, mist, glow. Appended after locations.js.
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
const soft=(rgb,a)=>canvasTex(128,128,g=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,`rgba(${rgb},${a})`);q.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=q;g.fillRect(0,0,128,128);});
function sprite(t,x,y,z,w,h=w,o={}){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,...o}));s.position.set(x,y,z);s.scale.set(w,h,1);S.add(s);return s;}
// a model from the repo: scaled to a height, standing on the ground
async function model(name,{h,x=0,y=0,z=0,ry=0,tint}){const u=Uint8Array.from(atob(files[name]),c=>c.charCodeAt(0)),g=(await L.parseAsync(u.buffer,'')).scene,b=new THREE.Box3().setFromObject(g),c=b.getCenter(V()),k=h/(b.max.y-b.min.y);
 g.position.set(-c.x,-b.min.y,-c.z);const w=new THREE.Group();w.add(g);w.scale.setScalar(k);w.rotation.y=ry;w.position.set(x,y,z);S.add(w);
 g.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;if(tint){o.material=o.material.clone();o.material.color.multiply(new THREE.Color(tint));}}});return w;}
function sky(moonAt){const t=canvasTex(1024,512,g=>{const q=g.createLinearGradient(0,0,0,512);q.addColorStop(0,'#05081a');q.addColorStop(.42,'#16224a');q.addColorStop(.52,'#35406a');q.addColorStop(1,'#12162a');g.fillStyle=q;g.fillRect(0,0,1024,512);
  for(let i=0;i<1100;i++){g.fillStyle=`rgba(225,232,255,${rnd()*.8})`;const s=rnd()<.97?1:2;g.fillRect(rnd()*1024,rnd()*240,s,s);}
  for(let i=0;i<260;i++){const x=rnd()*1024,y=90+rnd()*160,r=12+rnd()*55,q2=g.createRadialGradient(x,y,0,x,y,r);q2.addColorStop(0,`rgba(110,125,175,${.05+rnd()*.09})`);q2.addColorStop(1,'rgba(110,125,175,0)');g.fillStyle=q2;g.save();g.translate(x,y);g.scale(2.4,.6);g.translate(-x,-y);g.beginPath();g.arc(x,y,r,0,7);g.fill();g.restore();}});
 const d=add(new THREE.SphereGeometry(55,48,32),new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide,fog:false,depthWrite:false}));d.castShadow=d.receiveShadow=false;
 sprite(soft('190,205,255',.55),moonAt[0],moonAt[1],moonAt[2]+.9,7,7,{fog:false,blending:THREE.AdditiveBlending});}
function scatter(geo,m,n,x0,x1,z0,z1,fn){const k=new THREE.InstancedMesh(geo,m,n),o=new THREE.Object3D();for(let i=0;i<n;i++){o.position.set(x0+rnd()*(x1-x0),0,z0+rnd()*(z1-z0));o.rotation.set(0,rnd()*7,0);o.scale.setScalar(1);fn(o,i);o.updateMatrix();k.setMatrixAt(i,o.matrix);}k.castShadow=k.receiveShadow=true;S.add(k);return k;}
function groundLife(x0,x1,z0,z1,grass=260){
 scatter(new THREE.DodecahedronGeometry(1),mat('#6a5a4a',{roughness:.7}),900,x0,x1,z0,z1,o=>{const s=.008+rnd()*rnd()*.045;o.scale.set(s,s*.55,s);o.position.y=s*.25;});
 const blade=new THREE.ConeGeometry(.007,.16,3);blade.translate(0,.08,0);const spots=[...Array(grass)].map(()=>[rnd()<.5?x0+rnd()*.9:x1-rnd()*.9,z0+rnd()*(z1-z0)]);
 scatter(blade,mat('#5c6b34'),grass*7,0,0,0,0,(o,i)=>{const[x,z]=spots[i/7|0];o.position.set(x+(rnd()-.5)*.12,0,z+(rnd()-.5)*.12);o.rotation.set((rnd()-.5)*.8,0,(rnd()-.5)*.8);o.scale.setScalar(.5+rnd());});
 scatter(new THREE.BoxGeometry(.13,.004,.006),mat('#b59a54'),700,x0,x1,z0,z1,o=>o.position.y=.006);}
function mist(x0,x1,z0,z1,n){const t=soft('150,170,215',.07);for(let i=0;i<n;i++)sprite(t,x0+rnd()*(x1-x0),.15+rnd()*.3,z0+rnd()*(z1-z0),2.5+rnd()*2.5,.5+rnd()*.4);}
function glows(){const t=soft('255,170,70',.6),ls=[];S.traverse(o=>{if(o.isPointLight&&o.color.r>.6&&o.color.b<.5&&o.intensity>=2.4)ls.push(o);});for(const l of ls){const p=l.getWorldPosition(V());sprite(t,p.x,p.y,p.z+.02,.7,.7,{blending:THREE.AdditiveBlending});}}
// village things; wall things take the wall point and the direction the wall faces (ry)
const at=(x,y,z,ry)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;S.add(g);return g;};
function cakes(x,y,z,ry,cols=5,rows=3){const g=at(x,y,z,ry),m=mat('#4d3a22');for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const c=cyl(.1,.115,.035,m,i*.25+(j%2)*.1,j*.23,.018,g);c.rotation.x=PI/2;}}
function strings(x,y,z,ry,col,n=5){const g=at(x,y,z,ry);for(let i=0;i<n;i++){cyl(.003,.003,.42,mat('#8a7450'),i*.13,-.21,.03,g);for(let j=0;j<9;j++){const k=add(new THREE.SphereGeometry(.026,6,5),mat(col,{roughness:.5}),i*.13+(rnd()-.5)*.04,-.06-j*.042,.035,g);k.scale.set(.7,1.5,.7);k.rotation.z=(rnd()-.5);}}}
function broom(x,z,ry){const g=at(x,0,z,ry);const h=cyl(.014,.014,.55,wood(),0,.66,.06,g);for(let i=0;i<46;i++){const s=cyl(.002,.004,.45,mat('#b59a54'),(rnd()-.5)*.14,.22,.07+(rnd()-.5)*.07,g);s.rotation.z=(rnd()-.5)*.25;}add(new THREE.TorusGeometry(.028,.01,6,14),mat('#7a2f35'),0,.42,.06,g).rotation.x=PI/2;}
function sacks(x,z){const m=mat('#5c4a30',{roughness:1});for(const[a,b,s]of[[0,0,1],[.42,.03,.85]]){const k=add(new THREE.CapsuleGeometry(.17*s,.16*s,6,14),m,x+a,.24*s,z+b);k.scale.z=.75;cyl(.075*s,.035*s,.08*s,m,x+a,.52*s,z+b);add(new THREE.TorusGeometry(.04*s,.01,6,12),mat('#b8965f'),x+a,.49*s,z+b).rotation.x=PI/2;}}
function woodpile(x,z,ry,n=4){const g=at(x,0,z,ry),m=mat('#5a3f26');for(let r=0;r<n;r++)for(let i=0;i<6-r;i++){const l=cyl(.055,.062,.7+rnd()*.12,m,i*.12+r*.06,.06+r*.098,0,g);l.rotation.x=PI/2;cyl(.04,.04,.006,mat('#b08a5a'),i*.12+r*.06,.06+r*.098,.39,g).rotation.x=PI/2;}}
function thatch(x,y,z,len,ry){const g=at(x,y,z,ry);const k=new THREE.InstancedMesh(new THREE.BoxGeometry(.008,.008,.34),mat('#8c7440'),Math.round(len*150)),o=new THREE.Object3D();for(let i=0;i<k.count;i++){o.position.set((rnd()-.5)*len,(rnd()-.5)*.08,(rnd()-.5)*.14);o.rotation.set(.35+rnd()*.4,(rnd()-.5)*.6,0);o.updateMatrix();k.setMatrixAt(i,o.matrix);}k.castShadow=true;g.add(k);}
function wire(a,b,sag=.25,r=.006){const c=new THREE.QuadraticBezierCurve3(V(...a),V(...a).lerp(V(...b),.5).add(V(0,-sag,0)),V(...b));add(new THREE.TubeGeometry(c,24,r,5),mat('#14100e'));}
function pole(x,z,h=4.6){cyl(.06,.09,h,wood(),x,h/2,z);box(.8,.06,.07,wood(),x,h-.2,z);for(const k of[-.34,.34])cyl(.025,.025,.07,mat('#7d8f94'),x+k,h-.13,z);}
const EXTRA={
 async l(){ // lane
  await model('slum',{h:3.6,x:1,y:-.5,z:-33,ry:.6,tint:'#7d86b0'});await model('stall',{h:2.2,x:-2.75,z:-9.7,ry:PI/2-.25});
  groundLife(-2.45,1.3,-10.6,4);mist(-4,4,-13,-5,26);
  for(const[x,z,ry]of[[-2.5,-1.2,PI/2],[-2.5,-4.2,PI/2],[-2.5,-7.2,PI/2],[2.5,-1.2,-PI/2],[2.5,-4.2,-PI/2],[2.5,-7.2,-PI/2]])thatch(x+(x<0?.1:-.1),z===-4.2?(x<0?2.82:2.38):(x<0?2.37:2.78),z,2.8,ry);
  thatch(0,2.98,-10.9,4.2,0);cakes(-2.49,1.2,-6.3,PI/2);cakes(.55,.24,-10.99,0,4,3);strings(-2.49,2.25,-3.2,PI/2,'#9c1c14');strings(2.49,2.3,-.75,-PI/2,'#c9941c');
  broom(-2.42,-1.0,PI/2);woodpile(2.25,-7.9,-PI/2);sacks(-2.3,-5.6);pole(2.3,-8.9);pole(-2.3,.9);wire([2.3,4.4,-8.9],[-2.3,4.4,.9],.4);wire([2.0,4.4,-8.9],[-2.0,4.4,.9],.55);wire([-2.3,4.4,.9],[-3,3.6,8],.3);},
 async y(){ // courtyard
  await model('slum',{h:3.6,x:-3,y:-.5,z:-31,ry:2.2,tint:'#7d86b0'});await model('gate',{h:2.5,x:-3.97,z:1.6,ry:0});
  groundLife(-4,4,-3,3.2,160);mist(-9,9,-14,-7,18);thatch(0,3.2,-4.45,5.5,0);thatch(0,2.5,-3.1,5.6,0);
  cakes(4.05,.55,-.4,-PI/2,7,3);strings(.95,2.25,-4.55,0,'#9c1c14');strings(-2.2,2.3,-3.2,0,'#c9941c',4);broom(1.6,-4.5,0);sacks(-2.4,-4.3);woodpile(3.2,-2.6,0);
  wire([.95,2.0,-2.6],[4.05,2.0,-2.6],.06);[['#7a2f35',1.45],['#cfcabd',2.25],['#2f5560',3.45]].forEach(([c,x])=>box(.6,.7,.015,c,x,1.6,-2.6));pole(-4.8,-4.6);pole(5,3);wire([-4.8,4.4,-4.6],[5,4.4,3],.6);},
 async f(){ // fields
  await model('slum',{h:3.2,x:-12,y:-.45,z:-34,ry:1,tint:'#6d769e'});await model('bridge',{h:1.0,x:7.2,z:1.4,ry:.25});
  groundLife(-3.6,3.8,-2.2,6,200);mist(-10,10,-11,-1,40);thatch(1.95,2.7,-3.35,3.8,-.18);
  sacks(2.3,-2.4);woodpile(3.0,-3.0,-.18,3);pole(-6,-6,5);pole(5,-6.5,5);wire([-6,4.8,-6],[5,4.8,-6.5],.5);
  scatter(new THREE.SphereGeometry(.012,6,4),new THREE.MeshBasicMaterial({color:'#d8ff7a'}),38,-6,6,-8,1,o=>o.position.y=.25+rnd()*1.1);},
};
const grade={uniforms:{tDiffuse:{value:null}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform sampler2D tDiffuse;varying vec2 v;void main(){vec3 c=texture2D(tDiffuse,v).rgb;float l=dot(c,vec3(.299,.587,.114));c*=mix(vec3(.86,.95,1.14),vec3(1.1,1.0,.88),smoothstep(.15,.65,l));c=mix(c,c*c*(3.-2.*c),.25);c*=1.-.75*pow(distance(v,vec2(.5))*1.1,2.6);gl_FragColor=vec4(c,1.);}'};
window.frame=async(id,f)=>{Object.assign(files,f);seed=7+id.charCodeAt(0)*31+id.charCodeAt(1);S=new THREE.Scene();
 const c=await F[id]();const kind=id[1]==='a'?'l':id[1]==='b'?'y':'f';
 // swap the plain moon-and-stars sky for a painted one
 const moon=S.children.find(o=>o.geometry?.parameters?.radius===.85);for(const o of[...S.children])if(o.geometry?.parameters?.radius===.028)S.remove(o);
 sky(moon.position.toArray());moon.material.fog=false;await EXTRA[kind]();glows();
 S.traverse(o=>{const m=o.material;if(m?.isMeshStandardMaterial&&m.map?.image instanceof HTMLCanvasElement){m.bumpMap=m.map;m.bumpScale=2.5;if(o.geometry.type==='PlaneGeometry'){m.bumpScale=4;m.roughness=.48;m.metalness=.12;}m.needsUpdate=true;}});
 pbr();const cam=new THREE.PerspectiveCamera(c.fov,16/9,.05,130);cam.position.set(...c.pos);cam.lookAt(...c.at);
 r.toneMappingExposure=1.9;const comp=new EffectComposer(r);comp.setSize(1280,720);comp.addPass(new RenderPass(S,cam));comp.addPass(new UnrealBloomPass(new THREE.Vector2(1280,720),.42,.55,.82));comp.addPass(new OutputPass());comp.addPass(new ShaderPass(grade));comp.render();return true;};
