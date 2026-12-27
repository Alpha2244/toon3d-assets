// Original masks made for this project. Shell + eyes that blink and change colour + hinged jaw.
import {THREE,paint,add,rng} from './kit.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const STYLES={
  chudail:{base:'#8b9089',crack:'#23211f',lip:'#3a1114',eye:'#e8e2d0',socket:'#0b0809',fang:true,hair:true},
  clay:{base:'#a9653d',crack:'#4a2414',lip:'#5e1b12',eye:'#ffb13b',socket:'#1c0c06',fang:false,broken:true},
};
function skinTex(s,seed){
  return paint(s.base,{seed,amt:.28,spots:1600,draw:(g)=>{
    const r=rng(seed+3);g.strokeStyle=s.crack;g.lineCap='round';
    for(let c=0;c<22;c++){let x=r()*512,y=r()*512;g.lineWidth=1+r()*2.5;g.beginPath();g.moveTo(x,y);
      for(let i=0;i<7;i++){x+=(r()-.5)*46;y+=r()*26;g.lineTo(x,y);}g.stroke();}
    for(const x of[166,346]){const gr=g.createRadialGradient(x,225,8,x,225,78);gr.addColorStop(0,s.socket);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-80,145,160,160);}
  }});
}
// part of an egg-shaped shell between two heights (in -1..1), front only
function shell(y0,y1,broken){
  const nx=56,ny=40,pos=[],uv=[],idx=[],keep=[];
  for(let j=0;j<=ny;j++){const y=y0+(y1-y0)*j/ny;for(let i=0;i<=nx;i++){
    const a=(i/nx-.5)*Math.PI*.92,rad=Math.sqrt(Math.max(0,1-(y*.93)**2)),taper=y<0?1+y*.22:1;
    const x=Math.sin(a)*rad*.8*taper;let z=Math.cos(a)*rad*.74;
    const bump=(cx,cy,rx,ry)=>Math.exp(-(((x-cx)/rx)**2+((y-cy)/ry)**2));
    z+=.2*bump(0,-.12,.09,.2)+.08*(bump(.27,.3,.2,.07)+bump(-.27,.3,.2,.07))-.13*(bump(.27,.08,.15,.11)+bump(-.27,.08,.15,.11))+.07*(bump(.42,-.2,.14,.12)+bump(-.42,-.2,.14,.12));
    pos.push(x,y,z);uv.push(x/1.6+.5,y/2+.5);keep.push(!(broken&&x>.2&&y>.38+Math.abs(Math.sin(x*23))*.14));}}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;
    if([a,b,c,d].every(k=>keep[k]))idx.push(a,b,c,b,d,c);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
export function makeMask(type,seed=5){
  const s=STYLES[type];if(!s)throw new Error('unknown mask '+type);
  const group=new THREE.Group(),tex=skinTex(s,seed);
  const skin=new THREE.MeshStandardMaterial({map:tex,roughness:.85,side:THREE.DoubleSide,emissive:'#ffffff',emissiveMap:tex,emissiveIntensity:.3});
  const flat=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.6,...o});
  add(group,shell(-.52,.98,s.broken),skin);
  const jaw=new THREE.Group();jaw.position.set(0,-.3,.1);group.add(jaw);
  const chin=add(jaw,shell(-.98,-.54),skin,0,.3,-.1);chin.castShadow=false;
  add(group,new THREE.SphereGeometry(.3,24,16),flat('#050203'),0,-.52,.2).scale.set(1.25,.75,.7); // mouth cavity
  const lip=(y,z,parent,oy,oz)=>add(parent,new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-.3,y+.02-oy,z-.1-oz),V(0,y-oy,z-oz),V(.3,y+.02-oy,z-.1-oz)]),24,.035,8),flat(s.lip));
  lip(-.5,.68,group,0,0);lip(-.57,.66,jaw,-.3,.1);
  const tooth=flat('#d8cfb4');
  for(let i=0;i<7;i++){const x=(i-3)*.075,long=s.fang&&(i===1||i===5);
    const t=add(group,new THREE.ConeGeometry(.026,long?.17:.07,8),tooth,x,long?-.58:-.535,.62-Math.abs(x)*.25);t.rotation.x=Math.PI;}
  const eyeMat=new THREE.MeshStandardMaterial({color:s.eye,emissive:s.eye,emissiveIntensity:.8});
  const eyes=[],lids=[];
  for(const d of[-1,1]){
    const e=add(group,new THREE.SphereGeometry(.115,24,16),eyeMat,d*.27,.08,.53);e.scale.set(1.15,.72,.55);eyes.push(e);
    add(e,new THREE.SphereGeometry(.038,12,8),flat('#030101'),0,0,.11);
    const l=add(group,new THREE.SphereGeometry(.14,24,12,0,Math.PI*2,0,Math.PI/2),skin,d*.27,.08,.53);l.scale.set(1.12,.8,.72);l.rotation.x=-.45;lids.push(l);
  }
  if(s.hair){const r=rng(seed+11),h=flat('#070506',{roughness:.9});
    for(let i=0;i<150;i++){const d=i%2?1:-1,x=d*(.08+r()*.72),top=.99-x*x*.5;
      add(group,new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(x*.35,top,.25),V(x,.55+r()*.15,.55-Math.abs(x)*.35),V(x*1.18,-.3-r()*.4,.3+r()*.15),V(x*1.25+(r()-.5)*.2,-1.3-r()*.8,.25)]),20,.008,4),h);}}
  // state: mouth 0..1, blink 0/1, eye = colour or null
  const update=({mouth=0,blink=0,eye=null})=>{
    jaw.rotation.x=mouth*.45;jaw.position.y=-.3-mouth*.09;
    const col=eye||s.eye;eyeMat.color.set(col);eyeMat.emissive.set(col);
    for(const l of lids)l.rotation.x=blink?1.5:-.45;
  };
  update({});
  return {group,update};
}
