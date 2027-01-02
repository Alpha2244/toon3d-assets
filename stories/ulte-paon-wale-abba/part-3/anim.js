// Movie part 2, scenes 3 and 4 (doorway farewell, old bus stand). Appended after storyboard/part2b.js.
const AX=V(1,0,0),speaks=(who,t)=>Object.values(T).some(l=>l.name===who&&t>=l.t0&&t<=l.t1);
const mouth=(who,t)=>speaks(who,t)?(window.ENV?.[Math.floor(t*15)]||0):0;
const talkFace=(P,w,t,m=0)=>{const o={...w},b=blink(t+P.H*3);if(b){o[23]=Math.max(o[23]||0,b);o[24]=Math.max(o[24]||0,b);}if(m)o[39]=Math.min(.75,(o[39]||0)+m*.8);P.face(o);};
// alive, never frozen: breathing, small head and arm movement
function idle(P,R0,t,ph=0){R0();P.turn('Spine1',V(0,1,0),.05*Math.sin(t*1.2+ph));P.turn('Spine2',AX,.018*Math.sin(t*2.1+ph));P.turn('Head',V(0,1,0),.09*Math.sin(t*.8+ph*2));P.turn('Head',AX,.03*Math.sin(t*1.7+ph));
 P.turn('L_UpperArm',P.dir(0,0,1),.03*Math.sin(t*1.5+ph));P.turn('R_UpperArm',P.dir(0,0,1),-.03*Math.sin(t*1.4+ph));}
function gesture(P,s,t){const k=s==='L'?1:-1,c=P.wp('Spine2'),h=P.H/1.7,p=c.clone().addScaledVector(P.dir(0,0,1),.27*h+.05+.04*Math.sin(t*4.3)).addScaledVector(P.dir(1,0,0),k*(.17+.05*Math.sin(t*2.9))*h).add(V(0,(-.05+.07*Math.sin(t*5.1))*h,0));P.hand(s,p,P.dir(k,-1,-.4),P.dir(-k*.15,.35,1));}
function walkTo(a,restore,from,to,u,yaw){restore();const p=from.clone().lerp(to,u),len=from.distanceTo(to),steps=Math.max(2,Math.round(len/.3)),s=u*steps,dir=to.clone().sub(from).normalize(),side=V(dir.z,0,-dir.x);
 a.put(p.x,p.z,yaw);const ankle=a.wp('L_Foot').y;a.holder.position.y=-.018+Math.abs(Math.sin(s*PI))*.012;a.holder.updateMatrixWorld(true);
 for(const[leg,k,ph]of[['L',1,0],['R',-1,1]]){const c=(s+ph)/2,n=Math.floor(c),f=c-n,move=sm(.5,1,f),at=Math.min(1,Math.max(0,((n*2-ph+.5)+move*2)/steps)),q=from.clone().lerp(to,at).addScaledVector(side,k*.07);
  q.y=ankle+(u>0&&u<1?Math.sin(move*PI)*.05:0);a.ik(leg+'_Thigh',leg+'_Calf',leg+'_Foot',q,dir);a.aim(leg+'_Foot',leg+'_Toe0',dir.clone().add(V(0,-.45,0)));a.turn(leg+'_UpperArm',side,Math.sin(s*PI+ph*PI)*.18);}}
const face2=(P,dist,yaw,up=.02,aim=-.07,fov=34)=>(t,u)=>{const h=P.wp('Head'),f=P.dir(0,0,1).applyAxisAngle(Y,yaw),d=dist*(1-.14*sm(0,1,u));return{pos:h.clone().addScaledVector(f,d).add(V(0,up,0)),at:h.clone().add(V(0,aim,0)),fov,roll:.014*Math.sin(t*.6),hand:.5};};
const mix3=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k));
function smoke(x,y,z){const tx=soft('215,205,195',.4),ps=[...Array(10)].map(()=>sprite(tx,x,y,z,.12,.12));TICK.push(t=>ps.forEach((p,i)=>{const u=(t*.25+i/10)%1;p.position.set(x+Math.sin(t+i)*.07*u,y+u*1.1,z);p.scale.setScalar(.07+u*.35);p.material.opacity=.45*(1-u);}));}
const bunch=fn=>{const n=S.children.length;fn();const g=new THREE.Group();for(const o of S.children.slice(n))g.add(o);S.add(g);return g;};
const dawnLook={exp:.95,bloom:.06},duskLook={exp:.98,bloom:.08};
// ---------- the doorway
async function doorway(){const c=await farewell();const{abba,me,ali,ami}=c;
 abba.put(-.22,-2.12,-.35);me.put(-.72,-2.0,deg(-.72,-2.0,-.22,-2.12));ali.put(.45,-2.0,deg(.45,-2.0,-.22,-2.12));ami.put(-1.0,-3.35,.28);
 c.R0={abba:snap(abba),me:snap(me),ali:snap(ali),ami:snap(ami)};smoke(3.3,.5,-3.9);
 const gl=mat('#cfe8f2',{metalness:.3,roughness:.08,transparent:true,opacity:.75});c.glass=add(new THREE.CylinderGeometry(.035,.028,.11,14),gl,0,0,0);
 c.shards=bunch(()=>broken(-.62,-2.8));c.shards.visible=false;c.potli=bundle(abba,'L');return c;}
function fam(c,t,o={}){const{abba,me,ali,ami,R0}=c;
 idle(abba,R0.abba,t,0);if(o.abbaLook)abba.turn('Head',AX,o.abbaLook);if(speaks('Abba',t))gesture(abba,'R',t);talkFace(abba,o.abba||smile,t,mouth('Abba',t));
 c.potli.position.copy(abba.wp('L_Hand').lerp(abba.wp('L_Finger2'),.7));
 idle(me,R0.me,t,2);me.turn('Head',AX,o.meLook??-.3);if(o.hold){const a=abba.wp('R_Forearm').lerp(abba.wp('R_Hand'),.6),d=a.clone().sub(me.wp('R_UpperArm')).normalize();me.hand('R',a.clone().addScaledVector(d,-.06),me.dir(-1,-.8,0),d);curl(me,'R',[1,2,3,4],.8);}
 else if(speaks('Mehr',t))gesture(me,'R',t);talkFace(me,o.me||fearF,t,mouth('Mehr',t));
 idle(ali,R0.ali,t,4);ali.turn('Head',AX,-.35);talkFace(ali,worry,t);
 idle(ami,R0.ami,t,1);const drop=o.drop??-1,h=ami.wp('Spine2');
 if(drop<=0){ami.hand('R',h.clone().add(ami.dir(-.1,-.18,.27)),ami.dir(-1,-.8,-.2),ami.dir(.4,.2,1));c.glass.visible=true;c.glass.position.copy(ami.wp('R_Hand').lerp(ami.wp('R_Finger2'),.8)).add(V(0,.025,0));c.y0=c.glass.position.y;c.x0=c.glass.position.x;c.z0=c.glass.position.z;c.shards.visible=false;}
 else{const up=sm(.25,.9,drop),mo=ami.wp('MUpperLip'),p=mo.clone().addScaledVector(ami.dir(0,0,1),.09).add(V(0,-.07,0));ami.hand('R',h.clone().add(ami.dir(-.1,-.2,.27)).lerp(p,up),ami.dir(-1,-1,-.2),ami.dir(.4,1,.2));
   const y=(c.y0??1.1)-4.9*drop*drop,hit=y<=.05;c.glass.visible=!hit;c.glass.position.set(c.x0??-.8,Math.max(.05,y),c.z0??-3);c.glass.rotation.z=drop*5;c.shards.visible=hit;}
 talkFace(ami,drop>0?{...fearF,39:.25}:worry,t);}
const onDoor=(camf,o={})=>async()=>{const c=await doorway();return{...dawnLook,cam:camf(c),step:(t,u)=>fam(c,t,o.f?.(t,u)||{})};};
// ---------- the bus stand
async function stand(bx=0,ry=0){const{bus:b}=await adda(bx,-1.6,ry);smoke(-3.6,.5,-.6);
 for(const x of[-1.5,.6]){CAST.man=['Male_Adult_15',1.7];const m=await person('man');tint(m,x<0?'#7a8a6a':'#a88a6a');m.put(bx+x,-1.75,PI/2);m.sit(.5);b.attach(m.holder);}
 const men=[];return{bus:b,men};}
async function kin(){const abba=await person('abba'),me=await person('mehar'),ali=await person('ali'),ami=await person('ami');return{abba,me,ali,ami,R0:{abba:snap(abba),me:snap(me),ali:snap(ali),ami:snap(ami)}};}
// the family at the roadside, watching the bus go
async function roadside(){const k=await kin();k.me.put(.5,.4,PI/2+.12);k.ami.put(-.3,.4,PI/2+.15);k.ali.put(.2,-.12,PI/2+.1);k.R1={me:snap(k.me),ami:snap(k.ami),ali:snap(k.ali)};k.abba.holder.visible=false;return k;}
function watch(k,t,o={}){idle(k.me,k.R1.me,t,2);talkFace(k.me,o.me||worry,t);idle(k.ami,k.R1.ami,t,1);talkFace(k.ami,worry,t);idle(k.ali,k.R1.ali,t,4);
 const h=k.ali.wp('Head');k.ali.hand('L',h.clone().add(k.ali.dir(.28+.08*Math.sin(t*7),.2,.05)),k.ali.dir(1,-.4,0),V(Math.sin(t*7)*.4,1,0));talkFace(k.ali,worry,t);}
function dust(bus){const tx=soft('214,170,120',.6),ps=[...Array(44)].map(()=>sprite(tx,0,0,0,1,1)),seedv=ps.map(()=>[rnd(),rnd(),rnd()]);
 return(t,k=1)=>ps.forEach((p,i)=>{const[a,b,c]=seedv[i],u=(t*.7+a)%1;p.position.set(bus.position.x-2.9-u*3.2,.15+u*(.3+b*.8),-1.6+(c-.5)*(1.2+u*1.8));p.scale.setScalar(.35+u*1.3);p.material.opacity=.55*(1-u)*k;});}
function marks(){const g=bunch(()=>roadDrag(-1.6,-6,14));const rib=[],bits=[];g.traverse(o=>{if(!o.isMesh)return;if(o.geometry.attributes.position.count===182)rib.push(o);else bits.push(o);});
 return front=>{const f=Math.min(1,Math.max(0,(front+6)/20));for(const r of rib)r.geometry.setDrawRange(0,Math.floor(f*90)*6);for(const b of bits)b.visible=b.position.z<front;};}
Object.assign(SH,{
 p_wide:onDoor(()=>(t,u)=>cam(mix3([1.9,2.1,2.1],[.7,1.6,.7],sm(0,1,u)),[-.25,.95,-2.5],46,0,.4),{f:()=>({meLook:-.25})}),
 p_mehar:onDoor(c=>face2(c.me,1.5,-1.12,.1,-.17,38),{f:()=>({hold:1,meLook:-.35,abbaLook:.25})}),
 p_abba:onDoor(c=>face2(c.abba,1.15,-.45,.05,-.07,32),{f:()=>({hold:1,abbaLook:.3,abba:smile})}),
 p_dream:onDoor(c=>face2(c.me,.9,-.35,.08,-.03,28),{f:t=>({meLook:-.28,me:{...fearF,1:.35}})}),
 p_glass:onDoor(()=>(t,u)=>cam(mix3([.5,1.1,-.6],[.15,.75,-1.1],u),mix3([-.9,1.05,-3.2],[-.7,.2,-2.9],sm(.15,.6,u)),44,.03,.6),{f:(t,u)=>({drop:Math.max(0,t-T.glass.t0-.35)})}),
 // his words, then the camera goes down to his feet
 p_feet:onDoor(c=>(t,u)=>{const h=c.abba.wp('Head'),k=sm(.22,.62,u);return cam(mix3([h.x+.15,h.y,h.z+1.15],[-.1,.3,-1.05],k),mix3([h.x,h.y-.07,h.z],[-.22,.14,-2.1],k),lerp(34,42,k),0,.3);},{f:()=>({drop:3,abbaLook:.22})}),
 p_eyes:onDoor(c=>(t,u)=>{const e=c.me.wp('LEye').lerp(c.me.wp('REye'),.5),p=e.clone().addScaledVector(c.me.dir(0,0,1),.62);p.y-=.06;return cam(p.toArray(),[e.x,e.y+.004,e.z],lerp(10,8,u),0,.15);},{f:()=>({drop:3,meLook:.26,me:{1:.75,3:.8,4:.5,21:.3}})}),
 p_ask:onDoor(c=>face2(c.me,1.05,-.4,.1,-.06,30),{f:()=>({drop:3,meLook:-.25})}),
 p_cold:onDoor(c=>face2(c.abba,.95,-.3,-.04,-.05,28),{f:()=>({drop:3,abbaLook:.25,abba:{1:.8,2:.8,3:.6,7:.5}})}),
 // to the bus stand: the family walks in
 async p_adda(){await stand(0);const k=await kin();const path={abba:[V(-1.4,0,3),V(1.45,0,.45)],me:[V(-2.3,0,3.4),V(.55,0,.85)],ali:[V(-.5,0,3.5),V(2.15,0,1)],ami:[V(-3.1,0,3.8),V(-.25,0,1.35)]};let pot;
   return{...duskLook,cam:(t,u)=>cam(mix3([-3.8,3.2,7.0],[-2.4,2.3,5.6],sm(0,1,u)),[.4,1.05,-2.4],54,0,.4),step:(t,u)=>{for(const[n,[a,b]]of Object.entries(path)){const go=Math.min(.999,u*1.08);walkTo(k[n],k.R0[n],a,b,go,Math.atan2(b.x-a.x,b.z-a.z));talkFace(k[n],n==='abba'?smile:worry,t);}
     pot??=bundle(k.abba,'L');pot.position.copy(k.abba.wp('L_Hand').lerp(k.abba.wp('L_Finger2'),.7));}};},
 async p_ali(){await stand(2.6);const k=await kin();k.abba.holder.visible=false;k.me.put(-.9,1.0,PI*.65);k.ami.put(-1.55,1.35,PI*.65);const R1={me:snap(k.me),ami:snap(k.ami)},a=V(-.7,0,.4),b=V(1.3,0,.35),yaw=Math.atan2(b.x-a.x,b.z-a.z);
   return{...duskLook,cam:(t,u)=>{const h=k.ali.wp('Head');return cam([h.x+1.35,h.y+.08,h.z+.85],[h.x,h.y-.12,h.z],36,.02,.7);},
     step:(t,u)=>{walkTo(k.ali,k.R0.ali,a,b,Math.min(.999,u),yaw);const h=k.ali.wp('Head');for(const[s,q]of[['L',1],['R',-1]])k.ali.hand(s,h.clone().add(k.ali.dir(q*(.26+.06*Math.sin(t*9+q)),.22,.12)),k.ali.dir(q,-.4,0),k.ali.dir(q*.2,1,.1));talkFace(k.ali,joy,t,mouth('Ali',t));
       idle(k.me,R1.me,t,2);talkFace(k.me,worry,t);idle(k.ami,R1.ami,t,1);talkFace(k.ami,worry,t);}};},
 async p_step(){await stand(0);const abba=await person('abba');abba.put(1.52,-.43,.15,.445);abba.put(1.52,-.73,.15,.445);const R0=snap(abba);let pot;
   return{...duskLook,cam:(t,u)=>{const h=abba.wp('Head');return cam(mix3([h.x+1,h.y-.1,h.z+3],[h.x+.6,h.y,h.z+2.2],sm(0,1,u)),[h.x-.05,h.y-.48,h.z],40,0,.4);},
     step:t=>{idle(abba,R0,t,0);abba.hand('R',V(1.03,1.5,-.76),abba.dir(-1,-.5,-.3),V(.2,.6,-.4));curl(abba,'R',[1,2,3,4],.9);
       const h=abba.wp('Head');abba.hand('L',abba.wp('Spine2').add(speaks('Abba',t)?abba.dir(.34+.05*Math.sin(t*8),-.08+.05*Math.sin(t*6),.22):abba.dir(.3,-.45,.12)),abba.dir(1,-.7,0));pot??=bundle(abba,'L');pot.position.copy(abba.wp('L_Hand').lerp(abba.wp('L_Finger2'),.7));talkFace(abba,smile,t,mouth('Abba',t));}};},
 async p_go(){const{bus}=await stand(4);const k=await roadside(),d=dust(bus);
   return{...duskLook,cam:(t,u)=>cam(mix3([-4.5,1.8,-2.35],[-3.6,2.2,-2.3],u),[5,.6,-1.45],44,0,.4),step:(t,u)=>{bus.position.x=4+15*Math.pow(u,1.5);bus.position.y=Math.abs(Math.sin(t*11))*.02*Math.min(1,u*4);bus.rotation.x=Math.sin(t*7)*.008;watch(k,t);d(t,Math.min(1,u*5));}};},
 async p_n3(){await stand(30);const k=await roadside();
   return{...duskLook,cam:face2(k.me,1.15,.4,.06,-.06,32),step:t=>{watch(k,t,{me:{1:.5,3:.8,4:.55,17:.15}});}};},
 // two drag marks appear on the road, following the bus
 async p_marks(){const{bus}=await stand(15);const k=await roadside(),m=marks(),d=dust(bus);
   return{...duskLook,exp:.85,cam:(t,u)=>cam(mix3([-4.2,.55,-2.2],[-5.2,2.3,-2.3],sm(.25,1,u)),mix3([.5,.05,-1.6],[6,.3,-1.55],sm(.2,1,u)),42,-.05*u,.8),step:(t,u)=>{bus.position.x=15+6*u;m(-3+15*sm(0,.9,u));d(t,.6);watch(k,t);}};},
});
CUTS.length=0;CUTS.push(['p_wide','open',0],['p_mehar','c1',-.15],['p_abba','c2',-.1],['p_dream','c3',-.15],['p_glass','glass',-.05],['p_feet','c4',-.15],['p_eyes','c5',-1.5],['p_ask','c5',-.08],['p_cold','c6',-.15],
 ['p_adda','road',0],['p_ali','d1',-.2],['p_step','d2',-.15],['p_go','bus',0],['p_n3','n3',-.15],['p_marks','n4',-.15]);
