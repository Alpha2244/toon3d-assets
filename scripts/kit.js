import * as THREE from 'three';
export { THREE };
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export function rng(s){return()=>(s=(s*16807)%2147483647)/2147483647;}
// Mottled hand-painted texture: walls, wood, cloth, skin.
export function paint(base,{spots=900,amt=.12,seed=7,w=512,h=512,draw}={}){
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),r=rng(seed);
  g.fillStyle=base;g.fillRect(0,0,w,h);
  for(let i=0;i<spots;i++){g.fillStyle=r()<.5?`rgba(0,0,0,${r()*amt})`:`rgba(255,230,200,${r()*amt*.6})`;
    g.beginPath();g.ellipse(r()*w,r()*h,2+r()*28,2+r()*16,r()*3,0,7);g.fill();}
  draw&&draw(g,w,h);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
}
const mat=(map,o={})=>new THREE.MeshStandardMaterial({map,roughness:.85,...o});
const flat=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.8,...o});
export function add(parent,geo,m,x=0,y=0,z=0){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o;}

/* ---------- face: redrawn every frame for blink, talk, expression ---------- */
function drawFace(g,s,st){
  const r=rng(s.seed||3);g.fillStyle=s.skin;g.fillRect(0,0,512,512);
  for(let i=0;i<2600;i++){g.fillStyle=r()<.5?`rgba(110,45,25,${r()*.07})`:`rgba(255,220,190,${r()*.07})`;g.beginPath();g.arc(r()*512,r()*512,1+r()*9,0,7);g.fill();}
  const soft=(x,y,rad,col)=>{const gr=g.createRadialGradient(x,y,0,x,y,rad);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-rad,y-rad,rad*2,rad*2);};
  for(const d of[-1,1]){const x=256+d*78,y=225;
    soft(x,y,70,'rgba(120,40,30,.38)');soft(256+d*105,315,70,'rgba(190,70,60,.22)');
    const h=(st.fear?34:25)*(1-st.blink);
    g.save();g.beginPath();g.ellipse(x,y,42,Math.max(h,1),0,0,7);g.clip();
    g.fillStyle=s.blind?'#dfe8ee':'#f1ebe4';g.fillRect(x-50,y-40,100,80);
    g.fillStyle=s.blind?'#a9c4d4':s.iris||'#3a1c0e';g.beginPath();g.arc(x+st.look*12,y,st.fear?15:19,0,7);g.fill();
    if(!s.blind){g.fillStyle='#0a0503';g.beginPath();g.arc(x+st.look*12,y,8,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+st.look*12-5,y-6,4,0,7);g.fill();}
    g.restore();
    g.strokeStyle='#2a100a';g.lineWidth=6;g.beginPath();g.ellipse(x,y,42,Math.max(h,1),0,Math.PI,0);g.stroke();
    g.lineWidth=11;g.lineCap='round';g.beginPath();g.moveTo(x-d*44,y-52-(st.fear?24:0));g.quadraticCurveTo(x,y-68,x+d*46,y-48);g.stroke();
  }
  soft(256,300,34,'rgba(255,215,180,.45)');
  g.fillStyle='rgba(110,40,25,.35)';for(const d of[-1,1]){g.beginPath();g.ellipse(256+d*21,318,7,4,0,0,7);g.fill();}
  const o=st.mouth,y=382;
  g.fillStyle='#2b0806';g.beginPath();g.ellipse(256,y,62-o*12,3+o*34,0,0,7);g.fill();
  if(o>.3){g.fillStyle='#e9ddc8';g.fillRect(232,y-o*28,48,11);}
  g.strokeStyle='#8a3a32';g.lineWidth=9;g.beginPath();g.ellipse(256,y,64-o*12,4+o*35,0,0,7);g.stroke();
}
function headGeo(){
  const g=new THREE.SphereGeometry(1,64,48),p=g.attributes.position,uv=g.attributes.uv;
  const bump=(x,y,cx,cy,rx,ry)=>Math.exp(-(((x-cx)/rx)**2+((y-cy)/ry)**2));
  for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const taper=y<0?1+y*.28:1;x*=.8*taper;y*=1.02;z*=.82;
    if(z>0){z+=.14*bump(x,y,0,-.2,.1,.18)-.07*(bump(x,y,.26,.09,.14,.09)+bump(x,y,-.26,.09,.14,.09))+.05*bump(x,y,0,-.74,.2,.12);}
    p.setXYZ(i,x,y,z);
    uv.setXY(i,z>0?x/1.6+.5:.02,z>0?y/1.9+.5:.98);}
  g.computeVertexNormals();return g;
}
/* ---------- 3D face built from a portrait by face.py ---------- */
function photoFace(d,tex){
  const g=new THREE.BufferGeometry(),base=Float32Array.from(d.v.flat()),pos=base.slice();
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  g.setAttribute('uv',new THREE.BufferAttribute(Float32Array.from(d.uv.flat()),2));
  g.setIndex(d.t.flat());g.computeVertexNormals();
  const m=new THREE.MeshStandardMaterial({map:tex,roughness:.7,emissive:'#fff',emissiveMap:tex,emissiveIntensity:.18,side:THREE.DoubleSide});
  const mouthY=base[13*3+1],chinY=base[152*3+1],lipL=new Set(d.lipL);
  let last='';
  return {geo:g,mat:m,update({mouth,blink}){
    const k=mouth+','+blink;if(k===last)return;last=k;pos.set(base);
    for(let i=0;i<468;i++){const x=base[i*3],y=base[i*3+1];
      // jaw: lower lip and chin drop, fading out toward the cheeks
      if(y<mouthY-.004||lipL.has(i)){const w=Math.max(0,1-Math.abs(x)/.3);pos[i*3+1]-=mouth*.042*w*(y>chinY-.02?1:.6);}}
    if(blink)for(const[up,low]of d.eyes)up.forEach((u,j)=>{pos[u*3+1]=base[low[j]*3+1]+.004;});
    g.attributes.position.needsUpdate=true;g.computeVertexNormals();}};
}
/* ---------- clothes ---------- */
function fabric(base,trimC,seed,{border=true,folds=20}={}){
  return paint(base,{seed,amt:.14,w:1024,h:512,spots:700,draw:(g,w,h)=>{
    for(let x=0;x<w;x+=w/folds){const gr=g.createLinearGradient(x,0,x+w/folds,0);
      gr.addColorStop(0,'rgba(0,0,0,.34)');gr.addColorStop(.5,'rgba(255,220,180,.10)');gr.addColorStop(1,'rgba(0,0,0,.34)');g.fillStyle=gr;g.fillRect(x,0,w/folds,h);}
    g.fillStyle=trimC;
    for(let y=60;y<h*.66;y+=82)for(let x=(y%164?20:56);x<w;x+=74){g.globalAlpha=.45;for(let p=0;p<5;p++){g.beginPath();g.arc(x+Math.cos(p*1.257)*8,y+Math.sin(p*1.257)*8,4.2,0,7);g.fill();}}
    g.globalAlpha=1;
    if(border){g.fillRect(0,h-104,w,12);g.fillRect(0,h-28,w,16);g.fillRect(0,h-126,w,5);
      g.lineWidth=9;g.strokeStyle=trimC;g.beginPath();for(let x=0;x<=w;x+=8)g.lineTo(x,h-60+Math.sin(x/w*Math.PI*2*18)*17);g.stroke();}
  }});
}
/* ---------- reusable character. Build once from a spec, pose per frame. ---------- */
export function makeCharacter(spec){
  const s={skin:'#c98a63',robe:'#8e1f14',trim:'#d9932b',seed:11,...spec};
  if(s.faceData)s.skin=s.faceData.skin;
  const root=new THREE.Group();root.name=s.name;
  const sm=(map,o={})=>mat(map,{side:THREE.DoubleSide,roughness:.92,...o});
  const plain=sm(paint(s.robe,{seed:s.seed+9,amt:.16})),skirtM=sm(fabric(s.robe,s.trim,s.seed)),cloth=sm(fabric(s.robe,s.trim,s.seed+1,{border:false,folds:14}));
  const veilM=sm(fabric(s.veil||s.robe,s.trim,s.seed+2,{folds:9}));
  const trim=flat(s.trim,{metalness:.35,roughness:.45}),skin=flat(s.skin);
  const lathe=(pts,seg=48,ph=0,len=Math.PI*2)=>new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(r,y)),seg,ph,len);
  const wave=(geo,n,amp,y0,y1)=>{const p=geo.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getX(i),p.getZ(i)),
    f=Math.min(1,Math.max(0,(y1-p.getY(i))/(y1-y0))),k=1+amp*Math.sin(a*n)*f;p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k);}geo.computeVertexNormals();return geo;};
  // bell skirt, texture bottom = hem
  add(root,wave(lathe([[.68,.34],[.65,.42],[.55,.7],[.42,1.1],[.3,1.55],[.27,1.62]],128),20,.085,.34,1.6),skirtM);
  add(root,lathe([[.29,1.56],[.3,1.85],[.37,2.12],[.13,2.34]]),cloth);
  add(root,new THREE.TorusGeometry(.29,.035,10,48),trim,0,1.58,0).rotation.x=Math.PI/2;
  for(let i=0;i<6;i++){const t=add(root,new THREE.TorusGeometry(.15+i*.033,.055,12,48),plain,0,2.33-i*.075,.015+i*.014);t.rotation.x=Math.PI/2+.28;t.rotation.z=(i%2?1:-1)*.07;}
  const feet=[];for(const d of[-1,1]){const f=add(root,new THREE.CapsuleGeometry(.075,.22,6,16),skin,d*.15,.07,.2);f.rotation.x=Math.PI/2;f.scale.set(1.15,1,.65);feet.push(f);
    for(let i=0;i<5;i++)add(f,new THREE.SphereGeometry(.027-i*.002,10,8),skin,d*(-.058+i*.03),.19-i*.012,.005);
    add(root,new THREE.CylinderGeometry(.06,.068,.46,16),skin,d*.15,.3,.08);
    add(root,new THREE.TorusGeometry(.068,.012,8,24),trim,d*.15,.17,.08).rotation.x=Math.PI/2;}
  const arms=[];for(const d of[-1,1]){const a=new THREE.Group();a.position.set(d*.36,2.12,0);root.add(a);
    add(a,new THREE.SphereGeometry(.115,20,14),cloth);
    add(a,new THREE.CylinderGeometry(.115,.095,.76,20),cloth,0,-.38,0);
    for(let i=0;i<3;i++)add(a,new THREE.TorusGeometry(.103,.019,8,28),trim,0,-.63-i*.052,0).rotation.x=Math.PI/2;
    const h=add(a,new THREE.SphereGeometry(.07,16,12),skin,0,-.84,0);h.scale.set(.85,1.2,.55);
    for(let i=0;i<4;i++)add(a,new THREE.CapsuleGeometry(.015,.09,4,8),skin,-.042+i*.028,-.95,0);
    add(a,new THREE.CapsuleGeometry(.017,.06,4,8),skin,-d*.065,-.86,.01).rotation.z=-d*.5;
    a.rotation.z=d*.2;arms.push(a);}
  // head
  const head=new THREE.Group();head.position.set(0,2.66,.04);root.add(head);
  let face;
  if(s.maskMaker){
    const mk=s.maskMaker(s.mask,s.seed);mk.group.scale.setScalar(.36);mk.group.position.set(0,-.01,.04);head.add(mk.group);
    add(head,new THREE.SphereGeometry(.23,24,16),flat('#0b0708'),0,0,-.06);
    face=(st)=>mk.update(st);
  }else if(s.faceData){
    const pf=photoFace(s.faceData,s.faceTex),m=add(head,pf.geo,pf.mat,0,-.02,.27);m.scale.setScalar(.62);m.castShadow=m.receiveShadow=false;
    add(head,new THREE.SphereGeometry(.25,32,24),skin,0,0,-.01).scale.set(.9,1.12,.82);
    add(head,new THREE.BoxGeometry(.11,.11,.02),flat('#1c0605'),0,-.19,.2); // mouth interior
    face=(st)=>pf.update(st);
  }else{
    const cv=document.createElement('canvas');cv.width=cv.height=512;const g=cv.getContext('2d');
    const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
    add(head,headGeo(),mat(tex,{roughness:.65,emissive:'#ffffff',emissiveMap:tex,emissiveIntensity:.22})).scale.setScalar(.4);
    let last='';face=(st)=>{const k=JSON.stringify(st);if(k===last)return;last=k;drawFace(g,s,st);tex.needsUpdate=true;};
  }
  // long veil falling from a rounded cap, open at the front, loose folds
  const prof=[[.66,-1.5],[.6,-1.05],[.5,-.55],[.39,-.1],[.35,.2],[.26,.4],[.02,.46]];
  const veil=add(head,wave(lathe(prof,96,Math.PI*.3,Math.PI*1.4),11,.07,-1.5,.2),veilM,0,0,-.05);
  for(const ph of[Math.PI*.3,Math.PI*1.7]){const curve=new THREE.CatmullRomCurve3(prof.slice(0,6).map(([r,y])=>V(r*Math.sin(ph),y,r*Math.cos(ph)-.045)));
    add(head,new THREE.TubeGeometry(curve,48,.034,10),trim);}
  add(head,new THREE.TorusGeometry(.215,.085,16,48),veilM,0,.34,.02).rotation.x=Math.PI/2-.12;
  add(head,new THREE.SphereGeometry(.23,32,16,0,7,0,1.6),veilM,0,.33,0).scale.y=.6;
  const r=rng(s.seed+5),hair=flat('#0d0706');
  for(let i=0;i<60;i++){const d=i%2?1:-1,x=d*(.2+r()*.09);
    add(head,new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(x*.55,.31,.2),V(x,.04,.22+r()*.03),V(x*1.1,-.5-r()*.35,.22)]),20,.0065,5),hair);}
  face({mouth:0,blink:0,fear:false,look:0});
  return {root,head,arms,feet,veil,face,spec:s};
}
/* Call once per frame. Deterministic: depends only on t. */
export function act(c,t,{talking=false,fear=false,look=0,walk=0,eye=null,gesture=null,u=0}={}){
  const k=c.spec.seed,blink=((t+k*.37)%3.3)<.13?1:0;
  const mouth=talking?Math.round(Math.abs(Math.sin(t*11)*Math.sin(t*4.3+k))*3)/3:0;
  c.face({mouth,blink,fear,look,eye});
  c.head.rotation.set(Math.sin(t*1.3+k)*.02+(talking?Math.sin(t*5)*.012:0),Math.sin(t*.7+k)*.05,Math.sin(t*.9+k)*.015);
  c.root.position.y=Math.abs(Math.sin(t*6))*.035*walk;
  c.arms.forEach((a,i)=>{a.rotation.x=Math.sin(t*(walk?6:1.2)+i*Math.PI)*(walk?.28:.03);
    const up=gesture==='raise'&&i===1?Math.min(1,u*2.5):0;a.rotation.x-=up*2.1;a.rotation.z=(i?1:-1)*(.2+up*.15);});
  c.feet.forEach((f,i)=>{f.position.z=.2+Math.sin(t*6+i*Math.PI)*.18*walk;});
}
/* ---------- set 1: lantern-lit blue door (original layout) ---------- */
export function doorSet(scene){
  const set=new THREE.Group();scene.add(set);
  const brick=mat(paint('#6b4030',{spots:700,amt:.25,draw:(g)=>{g.strokeStyle='rgba(20,8,4,.5)';g.lineWidth=3;for(let y=0;y<512;y+=42){g.strokeRect(0,y,512,42);for(let x=(y/42%2)*45;x<512;x+=90)g.strokeRect(x,y,90,42);}}}));
  const teal=mat(paint('#1d4a46',{seed:3,spots:1100,amt:.28}));
  const wood=mat(paint('#4a1c10',{seed:5,draw:(g)=>{g.fillStyle='rgba(0,0,0,.55)';for(let x=0;x<512;x+=64)g.fillRect(x,0,5,512);}}));
  const blue=mat(paint('#10539a',{seed:9,amt:.22})),gold=flat('#b8862f',{metalness:.6,roughness:.35});
  const box=(w,h,d,m,x,y,z)=>add(set,new THREE.BoxGeometry(w,h,d),m,x,y,z);
  const floor=add(set,new THREE.PlaneGeometry(14,12),wood,0,0,2);floor.rotation.x=-Math.PI/2;
  for(const d of[-1,1]){box(4,3.2,.3,brick,d*3,2.8,-1.5);box(4,1.2,.34,teal,d*3,.6,-1.5);
    box(.14,3.7,.34,blue,d*.96,1.85,-1.36);box(.84,3.55,.14,blue,d*.45,1.78,-1.45);
    for(const y of[.6,1.8,3])box(.82,.07,.04,flat('#0b2440'),d*.45,y,-1.36);
    add(set,new THREE.SphereGeometry(.07,16,12),gold,d*.12,1.8,-1.32);
    box(.8,1,.1,flat('#070505'),d*2.5,2.4,-1.33);for(let i=0;i<5;i++)box(.05,1,.06,wood,d*2.5-.3+i*.15,2.4,-1.26);
    const lx=d*1.45;const lamp=add(set,new THREE.CylinderGeometry(.14,.14,.34,20),flat('#ffd9a0',{emissive:'#ffa847',emissiveIntensity:1.1}),lx,2.75,-1.2);
    for(const y of[-.2,.2])add(set,new THREE.CylinderGeometry(.17,.17,.05,20),gold,lx,2.75+y,-1.2);
    const l=new THREE.PointLight('#ff9a3d',1.9,5,1.7);l.position.set(lx,2.75,-.9);set.add(l);
    for(const[px,sc]of[[1.7,1],[2.15,.7]]){const pot=add(set,new THREE.SphereGeometry(.28*sc,20,16),mat(paint('#8a3d1f',{seed:px*10|0})),d*px,.24*sc,-1);pot.scale.y=.9;
      add(set,new THREE.TorusGeometry(.13*sc,.035*sc,8,20),gold,d*px,.48*sc,-1).rotation.x=Math.PI/2;}}
  box(2.1,.18,.4,blue,0,3.7,-1.36);
  for(let i=0;i<22;i++)add(set,new THREE.SphereGeometry(.055,10,8),flat(i%2?'#c2541b':'#d79a22'),-1.05+i*.1,3.52-Math.sin(i/21*Math.PI)*.12,-1.14);
  return set;
}
/* warm front key, cool blue fill, dark surroundings */
export function lights(scene){
  scene.background=new THREE.Color('#0e1d28');scene.fog=new THREE.Fog('#0e1d28',9,20);
  scene.add(new THREE.HemisphereLight('#5d7fa8','#3a1608',.9));
  const k=new THREE.DirectionalLight('#ffc590',1.7);k.position.set(2,4.5,4);k.castShadow=true;k.shadow.mapSize.set(1024,1024);scene.add(k);
  const f=new THREE.DirectionalLight('#4f86c6',.6);f.position.set(-4,2,1);scene.add(f);
}
/* camera presets: [from, to, lookAt]; every shot drifts slowly from->to */
export const SHOTS={
  wide:[[0,2.3,7.4],[0,2.25,6.8],[0,1.8,0]],
  two:[[.3,2.5,5.4],[0,2.5,4.9],[0,2.1,0]],
  close:[[.14,2.52,2.9],[0,2.56,2.5],[0,2.47,0]],
  extreme:[[0,2.62,2.15],[0,2.62,1.8],[0,2.59,0]],
  feet:[[.6,.85,2.5],[.4,.75,2.15],[0,.3,0]],
  hands:[[1,1.55,1.9],[.85,1.45,1.6],[.42,1.25,0]],
};
