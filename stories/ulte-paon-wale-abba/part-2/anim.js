// Movie part 2, scenes 1 and 2: nobody just stands. Everyone is busy, talkers use their hands and mouths,
// the camera stays close to whoever speaks. Appended after storyboard/anim.js.
const line=(k,t)=>{const l=T[k];return l&&t>=l.t0-.05&&t<=l.t1+.05;};
const speaks=(who,t)=>Object.values(T).some(l=>l.name===who&&t>=l.t0&&t<=l.t1);
const mouth=(who,t)=>speaks(who,t)?(window.ENV?.[Math.floor(t*15)]||0):0;
const talkFace=(P,w,t,m)=>{const o={...w},b=blink(t);if(b){o[23]=Math.max(o[23]||0,b);o[24]=Math.max(o[24]||0,b);}if(m){o[39]=Math.max(o[39]||0,Math.min(.75,m*.8));}P.face(o);};
const ease=(a,b,t)=>sm(a,b,t);
// a hand that moves while its owner talks; always well in front of the chest
function gesture(P,s,t,k=1,up=0){const side=s==='L'?1:-1,c=P.wp('Spine2'),f=P.dir(0,0,1),x=P.dir(1,0,0);
 const p=c.clone().addScaledVector(f,.26*P.H/1.7+.05+.04*Math.sin(t*4.3)).addScaledVector(x,side*(.17+.05*Math.sin(t*2.9))*P.H/1.7).add(V(0,(-.06+.07*Math.sin(t*5.1)+up)*P.H/1.7,0));
 const now=P.wp(s+'_Hand');P.hand(s,now.lerp(p,k),P.dir(side,-1,-.4),P.dir(-side*.15,.35+.25*Math.sin(t*4.3),1));}
function putPotli(){const g=new THREE.Group(),cloth=mat('#8a6a3c',{roughness:1}),red=mat('#6e1f24');const b=add(new THREE.SphereGeometry(.15,18,14),cloth,0,.075,0,g);b.scale.set(1.15,.55,1);
 add(new THREE.SphereGeometry(.035,10,8),red,0,.17,0,g);for(const k of[-1,1]){const e=add(new THREE.CapsuleGeometry(.018,.08,4,8),red,k*.05,.18,0,g);e.rotation.z=k*1.1;}S.add(g);return g;}
function hen(x,z,ph,col){const g=new THREE.Group(),m=mat(col),b=add(new THREE.SphereGeometry(.09,14,10),m,0,.13,0,g);b.scale.set(.8,.85,1.25);const neck=new THREE.Group();neck.position.set(0,.17,.08);g.add(neck);
 add(new THREE.SphereGeometry(.043,10,8),m,0,.06,.03,neck);add(new THREE.ConeGeometry(.014,.04,6),mat('#d7a12a'),0,.055,.085,neck).rotation.x=PI/2;add(new THREE.SphereGeometry(.016,8,6),mat('#b4231c'),0,.105,.03,neck);
 const t2=add(new THREE.ConeGeometry(.04,.12,8),m,0,.19,-.12,g);t2.rotation.x=-.9;for(const k of[-.03,.03])cyl(.006,.006,.07,mat('#d7a12a'),k,.035,0,g);S.add(g);
 TICK.push(t=>{const a=t*.25+ph;g.position.set(x+Math.sin(a)*.35,0,z+Math.cos(a*1.3)*.25);g.rotation.y=a+PI/2;neck.rotation.x=Math.max(0,Math.sin(t*5+ph*3))*1.3*(Math.sin(t*.7+ph)>0?1:.15);});}
// washing on a line that moves in the wind
function washing(x0,x1,y,z,cols){const rope=cyl(.006,.006,x1-x0,mat('#b8965f'),(x0+x1)/2,y,z);rope.rotation.z=PI/2;cols.forEach((c,i)=>{const w=.42,geo=new THREE.PlaneGeometry(w,.6,10,8),m=add(geo,mat(c,{side:THREE.DoubleSide}),x0+.35+i*((x1-x0-.7)/Math.max(1,cols.length-1)),y-.3,z),q=geo.attributes.position,base=q.array.slice();
 TICK.push(t=>{for(let k=0;k<q.count;k++){const u=(.3-base[k*3+1])/.6;q.setZ(k,Math.sin(t*3+base[k*3]*9+i*2)*.07*u);}q.needsUpdate=true;geo.computeVertexNormals();});});}
function smoke(x,y,z){const tx=soft('200,195,190',.35),ps=[...Array(14)].map((_,i)=>sprite(tx,x,y,z,.15,.15));TICK.push(t=>ps.forEach((p,i)=>{const u=(t*.22+i/14)%1;p.position.set(x+Math.sin(t+i)*.09*u,y+u*1.3,z);p.scale.setScalar(.08+u*.4);p.material.opacity=.5*(1-u);}));}
function walkTo(a,restore,from,to,u,yaw){restore();const p=from.clone().lerp(to,u),len=from.distanceTo(to),steps=Math.max(2,Math.round(len/.3)),s=u*steps,dir=to.clone().sub(from).normalize(),side=V(dir.z,0,-dir.x);
 a.put(p.x,p.z,yaw);const ankle=a.wp('L_Foot').y;a.holder.position.y=-.018+Math.abs(Math.sin(s*PI))*.012;a.holder.updateMatrixWorld(true);
 for(const[leg,k,ph]of[['L',1,0],['R',-1,1]]){const c=(s+ph)/2,n=Math.floor(c),f=c-n,move=ease(.5,1,f),at=Math.min(1,Math.max(0,((n*2-ph+.5)+move*2)/steps)),q=from.clone().lerp(to,at).addScaledVector(side,k*.07);
  q.y=ankle+(u>0&&u<1?Math.sin(move*PI)*.05:0);a.ik(leg+'_Thigh',leg+'_Calf',leg+'_Foot',q,dir);a.aim(leg+'_Foot',leg+'_Toe0',dir.clone().add(V(0,-.45,0)));}}
// ---------- the courtyard in the morning, with everyone at work
const POT=V(2.14,.458,-.2),ABBA=V(1.98,0,-.72),ALI=V(1.1,0,-.5),AMI=V(.35,0,-1.75);
async function court(){yard();daylight();washing(-3.6,-.9,1.9,.4,['#7a2f35','#e4dccb','#2f5560','#c99a3c']);
 hen(-1.3,.3,0,'#8a4a24');hen(-2.1,-.9,2.4,'#d9cbb0');hen(3.3,.9,4.1,'#2d2320');crows(6,0,4.2,-6,4);tree(-5.6,-2,1.2,'#2f5a34');tree(5.5,-3,1.3,'#2c5230');tree(-3,-7.5,1.4,'#355f38');tree(3.4,-8,1.5,'#2f5a34');
 // Ami's second stove with a pot and smoke, beside where she sits
 chulha(.95,-1.95);cyl(.12,.09,.13,mat('#3a3430',{metalness:.5}),.95,.36,-1.95);smoke(.95,.5,-1.95);pirhi(AMI.x,AMI.z-.05);
 const parat=add(new THREE.CylinderGeometry(.16,.13,.05,24),mat('#b8bcc0',{metalness:.8,roughness:.35}),.55,.38,-1.55);const dough=add(new THREE.SphereGeometry(.07,14,10),mat('#e6d3a6'),.55,.42,-1.55);dough.scale.y=.6;pirhi(.55,-1.55);box(.34,.18,.34,wood(),.55,.27,-1.55);
 const abba=await person('abba');abba.put(ABBA.x,ABBA.z,-PI/2+.25);abba.sit(.47);
 const ami=await person('ami');ami.put(AMI.x,AMI.z,Math.atan2(.55-AMI.x,-1.55-AMI.z));ami.sit(.22);
 const ali=await person('ali');ali.put(ALI.x,ALI.z,Math.atan2(ABBA.x-ALI.x,ABBA.z-ALI.z));
 const me=await person('mehar');
 const nb=await person('c2');bare(nb);recolour(nb,'#5a3220');
 const R0={abba:snap(abba),ami:snap(ami),ali:snap(ali),me:snap(me),nb:snap(nb)};
 // the neighbour walks past outside the wall with her work
 const life=t=>{walkTo(nb,R0.nb,V(-5,0,2.5),V(-5,0,-6),(t*.045)%1,PI);};
 return{abba,ami,ali,me,R0,parat,dough,life,potli:putPotli()};}
// Abba: folds a cloth on his lap, later ties the potli; his right hand talks
function abbaDo(c,t,o={}){const{abba,R0}=c;R0.abba();const m=mouth('Abba',t),f=abba.dir(0,0,1),x=abba.dir(1,0,0),hip=abba.wp('Pelvis');
 abba.turn('Spine1',V(0,1,0),.05*Math.sin(t*1.1));if(o.look!==undefined)abba.turn('Head',V(0,1,0),o.look);abba.turn('Head',V(1,0,0),.03*Math.sin(t*2.2));
 for(const[s,k]of[['L',1],['R',-1]]){const p=hip.clone().addScaledVector(f,.34).addScaledVector(x,k*(.11+.04*Math.sin(t*2.6+k))).add(V(0,.17+.025*Math.sin(t*3.1+k),0));abba.hand(s,p,abba.dir(k,-.6,-.5),abba.dir(-k*.2,-.25,1));}
 if(speaks('Abba',t))gesture(abba,'R',t,1,.05);talkFace(abba,o.face||smile,t,m);}
function amiDo(c,t,o={}){const{ami,R0,dough}=c;R0.ami();const talking=speaks('Ami',t),d=dough.position;
 ami.turn('Spine1',V(1,0,0),talking?.02:.12+.04*Math.sin(t*4));ami.turn('Head',V(1,0,0),talking?-.05:.2);if(talking)ami.turn('Head',V(0,1,0),.15);
 for(const[s,k]of[['L',1],['R',-1]]){const a=t*4+(k>0?0:PI),p=d.clone().addScaledVector(ami.dir(1,0,0),k*.07+Math.cos(a)*.025).add(V(0,.07+Math.max(0,Math.sin(a))*.035,0)).addScaledVector(ami.dir(0,0,1),Math.sin(a)*.03);ami.hand(s,p,ami.dir(k,-.5,-.6),ami.dir(-k*.25,-.6,1));}
 if(talking)gesture(ami,'R',t,1,.08);talkFace(ami,o.face||worry,t,mouth('Ami',t));}
function aliDo(c,t,o={}){const{ali,R0}=c;R0.ali();const talking=speaks('Ali',t),hop=talking?Math.abs(Math.sin(t*5.5))*.035:Math.abs(Math.sin(t*2.1))*.008;ali.holder.position.y+=hop;ali.holder.updateMatrixWorld(true);
 ali.turn('Head',V(1,0,0),-.3+.04*Math.sin(t*3));ali.turn('Spine1',V(0,1,0),.12*Math.sin(t*1.9));
 const h=ali.wp('Head');for(const[s,k]of[['L',1],['R',-1]]){if(line('a2',t)){const w=.17+.07*ease(T.a2.t0+1,T.a2.t0+2.2,t);ali.hand(s,h.clone().add(ali.dir(k*w,-.24+.03*Math.sin(t*6),.22)),ali.dir(k,-.6,-.2),ali.dir(k*.2,.3,1));}
   else if(talking)gesture(ali,s,t+k,1,.06+.05*Math.sin(t*6+k));else ali.hand(s,h.clone().add(ali.dir(k*.17,-.46+.05*Math.sin(t*2.4+k*2),.07)),ali.dir(k,-.6,-.4),ali.dir(0,-1,.25));}
 talkFace(ali,o.face||joy,t,mouth('Ali',t));}
// Mehar sweeps the courtyard
function sweep(c,t){const{me,R0}=c;R0.me();me.put(-.75,-1.2,.5);me.turn('Spine1',V(1,0,0),.22);me.turn('Spine2',V(1,0,0),.14);const sw=Math.sin(t*2.6),f=me.dir(0,0,1),x=me.dir(1,0,0),base=me.wp('Pelvis');
 const top=base.clone().addScaledVector(f,.26).addScaledVector(x,sw*.05).add(V(0,.1,0)),low=base.clone().addScaledVector(f,.34).addScaledVector(x,sw*.16).add(V(0,-.02,0));
 me.hand('L',top,me.dir(1,-.6,-.4),me.dir(-.6,-.3,.6));me.hand('R',low,me.dir(-1,-.6,-.4),me.dir(.6,-.5,.6));
 if(!c.broom){c.broom=new THREE.Group();const st=cyl(.012,.012,1,wood(),0,-.5,0,c.broom);for(let i=0;i<40;i++){const s=cyl(.002,.004,.22,mat('#b59a54'),(rnd()-.5)*.12,-1.02,(rnd()-.5)*.08,c.broom);s.rotation.z=(rnd()-.5)*.35;}S.add(c.broom);}
 const dir=low.clone().sub(top).normalize().add(V(0,-1.1,0)).addScaledVector(f,.35).normalize(),len=(top.y-.06)/Math.max(.3,-dir.y);c.broom.position.copy(top);c.broom.quaternion.setFromUnitVectors(V(0,-1,0),dir);c.broom.scale.y=len/1.08;talkFace(me,worry,t,0);}
// camera near the face of whoever is speaking
const face2=(P,dist,yaw,up=.02,aim=-.07,fov=34)=>(t,u)=>{const h=P.wp('Head'),f=P.dir(0,0,1).applyAxisAngle(Y,yaw),d=dist*(1-.12*sm(0,1,u));return{pos:h.clone().addScaledVector(f,d).add(V(0,up,0)),at:h.clone().add(V(0,aim,0)),fov,roll:.015*Math.sin(t*.6),hand:.5};};
const sunny={exp:.95,bloom:.06};
Object.assign(SH,{
 async p_wide(){const c=await court();c.potli.visible=false;return{...sunny,cam:(t,u)=>cam([lerp(-3.4,-1.6,sm(0,1,u)),lerp(2.7,1.7,u),lerp(2.9,2.4,u)],[.5,.65,-1.4],lerp(54,47,u),0,.4),
   step:t=>{c.life(t);abbaDo(c,t);amiDo(c,t);aliDo(c,t);sweep(c,t);}};},
 // Abba asks for his potli
 async p_ask(){const c=await court();c.potli.visible=false;return{...sunny,cam:face2(c.abba,1.35,-.35,.08,-.17,36),step:t=>{c.life(t);abbaDo(c,t,{look:-.35});amiDo(c,t);aliDo(c,t);sweep(c,t);}};},
 // Mehar carries it in and puts it down at the lower end of the charpai, beside her father
 async p_bring(){const c=await court(),{me,R0}=c,from=V(.15,0,1.25),to=V(1.74,0,-.08),yaw=Math.atan2(to.x-from.x,to.z-from.z),yaw2=Math.atan2(POT.x-to.x,POT.z-to.z);
   return{...sunny,cam:(t,u)=>cam([lerp(-.4,.55,sm(0,1,u)),lerp(1.35,1.15,u),lerp(2.35,1.5,u)],[lerp(1.0,1.9,u),lerp(.75,.65,u),lerp(0,-.35,u)],42,0,.5),
   step:(t,u)=>{c.life(t);abbaDo(c,t,{look:.35});amiDo(c,t);aliDo(c,t);
     const go=Math.min(1,u/.62),down=ease(.66,.86,u),away=ease(.88,1,u);
     walkTo(me,R0.me,from,to,Math.min(.999,go),go<1?yaw:yaw2);
     me.turn('Spine1',V(0,1,0),0);if(down){const side=me.dir(1,0,0),lean=down*(1-away);me.turn('Spine1',side,.4*lean);me.turn('Spine2',side,.3*lean);}
     const chest=me.wp('Spine1'),held=chest.clone().addScaledVector(me.dir(0,0,1),.27).add(V(0,-.08,0)),pp=held.clone().lerp(POT,down);c.potli.position.copy(pp);
     const x=me.dir(1,0,0);for(const[s,k]of[['L',1],['R',-1]]){const grip=pp.clone().addScaledVector(x,k*(.185+.08*away)).add(V(0,.07,0));me.hand(s,grip,me.dir(k,-.7,-.4),me.dir(-k*.35,-.2,1));}
     talkFace(me,smile,t,0);}};},
 // Ali talks: his face
 async p_ali(){const c=await court();c.potli.position.copy(POT);return{...sunny,cam:face2(c.ali,.95,-.75,.16,-.08,36),step:t=>{c.life(t);abbaDo(c,t,{look:.1});amiDo(c,t);aliDo(c,t);sweep(c,t);}};},
 async p_abba(){const c=await court();c.potli.position.copy(POT);return{...sunny,cam:face2(c.abba,1.3,-.4,.06,-.17,36),step:t=>{c.life(t);abbaDo(c,t,{look:-.15});amiDo(c,t);aliDo(c,t);sweep(c,t);}};},
 async p_ami(){const c=await court();c.potli.position.copy(POT);return{...sunny,cam:face2(c.ami,1.25,.4,.18,-.14,36),step:t=>{c.life(t);abbaDo(c,t);amiDo(c,t);aliDo(c,t);sweep(c,t);}};},
});
// ---------- inside: Ami folds his kurta, he gets ready, the children are there too
async function inside(){hut_room(false);S.add(new THREE.HemisphereLight('#fff0dc','#8a6a50',.9));key(-1.6,1.9,1.4,'#fff1d2',2.6);things();
 charpai(.2,1.75,PI/2);const ami=await person('ami');ami.put(.2,1.9,0);ami.sit(.47);const abba=await person('abba');abba.put(1.35,2.6,-1.95);const ali=await person('ali');ali.put(-1.05,2.75,.8);ali.sit(.06);
 const kurta=new THREE.Group();S.add(kurta);const cl=mat('#e9e2d2',{roughness:1});const body=add(new THREE.PlaneGeometry(.4,.3,8,6),cl,0,0,0,kurta);body.rotation.x=-PI/2;const flap=new THREE.Group();flap.position.set(-.2,.004,0);kurta.add(flap);const fl=add(new THREE.PlaneGeometry(.16,.3,4,6),cl,-.08,0,0,flap);fl.rotation.x=-PI/2;cl.side=THREE.DoubleSide;
 const toy=box(.09,.09,.09,mat('#1f5a41'),-.75,.05,3.05);const R0={ami:snap(ami),abba:snap(abba),ali:snap(ali)};return{ami,abba,ali,R0,kurta,flap,toy};}
function innerAmi(c,t,o={}){const{ami,R0,kurta,flap}=c;R0.ami();const talking=speaks('Ami',t),fist=o.fist||0;const lap=ami.wp('Pelvis').clone().add(V(0,.17,.34));kurta.position.copy(lap);
 const fold=o.still?0:(Math.sin(t*1.8)+1)/2;flap.rotation.z=-fold*2.6;
 ami.turn('Spine1',V(1,0,0),.08);ami.turn('Head',V(1,0,0),talking?-.08:.22);ami.turn('Head',V(0,1,0),talking?.25:.05);
 for(const[s,k]of[['L',1],['R',-1]]){const m=s==='R'?fold:0,p=lap.clone().add(V(k*(.15-.12*m),.06+Math.sin(m*PI)*.12,-.02));ami.hand(s,p,V(k,-.6,-.5),V(-k*.25,-.25,1));}
 if(talking&&!fist)gesture(ami,'R',t,1,.08);
 if(fist){const h=ami.wp('Head'),p=h.clone().add(V(-.16,-.3,.24));ami.hand('R',ami.wp('R_Hand').lerp(p,fist),V(-1,-.8,-.3),V(.25,.9,.2));curl(ami,'R',[0,1,2,3,4],1.25*fist);}
 talkFace(ami,o.face||worry,t,mouth('Ami',t));}
function innerAbba(c,t,o={}){const{abba,R0}=c;R0.abba();const talking=speaks('Abba',t),breathe=Math.sin(t*1.9);abba.turn('Spine1',V(1,0,0),.015*breathe);abba.turn('Spine2',V(0,1,0),.07*Math.sin(t*.9));abba.turn('Head',V(1,0,0),.2+.03*Math.sin(t*2));
 const ch=abba.wp('Spine2'),f=abba.dir(0,0,1),x=abba.dir(1,0,0);
 // busy hands: winding his wrist cloth
 for(const[s,k]of[['L',1],['R',-1]]){const p=ch.clone().addScaledVector(f,.27).addScaledVector(x,k*.07+Math.cos(t*3+k)*.025).add(V(0,-.25+Math.sin(t*3+k)*.025,0));abba.hand(s,p,abba.dir(k,-.7,-.4),abba.dir(-k*.8,0,.6));}
 if(o.three){const h=abba.wp('Head'),p=h.clone().addScaledVector(f,.27).addScaledVector(x,-.17).add(V(0,-.2,0));abba.hand('R',abba.wp('R_Hand').lerp(p,o.three),abba.dir(-1,-1,-.2),V(0,1,.05));palmTo(abba,'R',f);curl(abba,'R',[0,4],1.2*o.three);}
 else if(talking)gesture(abba,'R',t,1,.02);
 talkFace(abba,o.face||smile,t,mouth('Abba',t));}
function innerAli(c,t){const{ali,R0,toy}=c;R0.ali();const s=Math.sin(t*2.2);toy.position.set(-.75+s*.1,.05,3.05+Math.cos(t*2.2)*.04);ali.turn('Head',V(1,0,0),.25);
 const p=toy.position.clone().add(V(0,.08,0));ali.hand('R',p,V(-1,-.4,-.4),V(.2,-1,.2));talkFace(ali,joy,t,0);}
const warm={exp:1.55,bloom:.14};
const innerShot=(camf,o={})=>async()=>{const c=await inside();return{...warm,cam:camf(c),step:(t,u)=>{innerAli(c,t);innerAmi(c,t,o.ami?.(t,u));innerAbba(c,t,o.abba?.(t,u));}};};
Object.assign(SH,{
 p_in:innerShot(c=>(t,u)=>cam([lerp(-1.5,-.7,sm(0,1,u)),1.75,lerp(4.5,3.9,u)],[.45,.85,2.1],46,0,.4)),
 p_inAmi:innerShot(c=>face2(c.ami,1.3,.2,.08,-.17,34)),
 p_inAbba:innerShot(c=>face2(c.abba,1.25,.28,0,-.12,34)),
 // "three times": three fingers
 p_three:innerShot(c=>face2(c.abba,1.15,.2,-.02,-.13,36),{abba:t=>({three:ease(T.b5.t0+.25,T.b5.t0+.75,t)})}),
 p_cold:innerShot(c=>face2(c.ami,.85,.12,.02,-.08,30),{ami:()=>({face:stern,still:1}),abba:()=>({face:worry})}),
 p_fist:innerShot(c=>face2(c.ami,1.15,.1,-.02,-.2,34),{ami:(t,u)=>({face:stern,still:1,fist:ease(.15,.6,u)}),abba:()=>({face:worry})}),
});
CUTS.length=0;CUTS.push(['p_wide','open',0],['p_ask','b0',-.15],['p_bring','bring',0],['p_ali','a1',-.15],['p_abba','b1',-.1],['p_ali','a2',-.1],['p_abba','b2',-.1],['p_ami','m1',-.1],['p_abba','b3',-.1],['p_ami','m2',-.1],
 ['p_in','m3',-.35],['p_inAbba','b4',-.1],['p_inAmi','m4',-.1],['p_three','b5',-.1],['p_inAmi','m5',-.1],['p_inAbba','b6',-.1],['p_cold','m6',-.15],['p_fist','end',0]);
