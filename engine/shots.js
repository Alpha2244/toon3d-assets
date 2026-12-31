// Camera kit taken from the approved change scene (Abba -> churail). Use it for every new scene.
import * as THREE from 'three';
const Y=new THREE.Vector3(0,1,0),cl=THREE.MathUtils.clamp,sm=THREE.MathUtils.smoothstep;
const noise=(t,s,q)=>Math.sin(t*13.1*q+s)*.6+Math.sin(t*29.7*q+s*2.7)*.4;
// p = point looked at, f = the way it faces, s = its side. d forward, x sideways, y up.
export const rel=(p,f,s,d,x,y)=>p.clone().addScaledVector(f,d).addScaledVector(s,x).add(new THREE.Vector3(0,y,0));
const make=(d,x,y,aim,fov,roll,hand,o={})=>(who,u,e,c)=>({pos:rel(who.p,who.f,who.s,d-(o.push||0)*e,x,y),at:rel(who.p,who.f,who.s,0,0,aim),fov:fov-(o.zoom||0)*e-(o.crash||0)*c,roll,hand,shake:o.shake||0});
// who = {p: head position, f: forward, s: side}
export const SHOTS={
 face:      make(.62,.10,-.04,-.01,30,-.05,1.6,{push:.12,zoom:6}),   // start of an emotional line
 eyes:      make(.36,-.03,0,.005,26,.08,2.0,{crash:9}),             // sudden realisation
 shoulder:  make(-.75,-.38,.18,0,32,-.10,1.6,{zoom:3}),             // over the shoulder at the threat
 lowSmile:  make(.75,0,-.32,.03,30,.10,1.0,{push:.2}),              // villain from below
 closeEvil: make(.55,.03,.02,.04,25,-.12,1.4,{push:.14,shake:.2}),
 scream:    make(.85,-.28,.05,-.08,32,.10,2.4,{push:.3}),
 whisper:   make(.50,.05,.04,.06,24,0,.6,{crash:5}),                // one quiet, deadly word
 terrified: make(.30,.02,0,0,22,-.14,2.5,{zoom:3}),
 monsterLow:make(1.25,.22,-.5,-.06,36,-.16,1.3,{push:.35}),
 final:     make(.60,.03,-.03,-.045,30,.15,4.0,{push:.14,shake:1}),
};
// list = [[startSecond, (u,e,c) => shot]], shot = {pos,at,fov,roll,hand,shake}. Call every frame.
export function film(cam,list,t,dur,o={}){
 let i=list.length-1;while(i&&t<list[i][0])i--;
 const t0=list[i][0],D=(list[i+1]?.[0]??dur)-t0,u=cl((t-t0)/D,0,1),e=u*u*(3-2*u),c=1-Math.pow(1-cl((t-t0)/.3,0,1),3);
 const s=list[i][1](u,e,c),H=s.hand??1,p=s.pos.clone(),a=s.at.clone(),dist=p.distanceTo(a);let roll=s.roll||0,zoom=1;
 const part=Math.min(Math.ceil(D/3.2)-1,Math.floor((t-t0)/(D/Math.ceil(D/3.2))));   // long shots get an extra cut
 if(part>0){zoom=part%2?.76:1.12;roll=-roll*1.2;p.sub(a).applyAxisAngle(Y,part%2?.22:-.3).add(a);}
 if(o.box)p.clamp(o.box[0],o.box[1]);                                                  // stay inside the room
 p.x+=noise(t,1,.13)*.006*H*dist;p.y+=noise(t,9,.16)*.006*H*dist;a.x+=noise(t,4,.11)*.004*H*dist;a.y+=noise(t,6,.14)*.004*H*dist;
 const sh=s.shake||0;p.x+=sh*.022*dist*Math.sin(t*71);p.y+=sh*.022*dist*Math.cos(t*83);
 cam.fov=s.fov*zoom;cam.updateProjectionMatrix();cam.position.copy(p);cam.up.set(Math.sin(roll),Math.cos(roll),0);cam.lookAt(a);
 return sm(t,0,.5)*(1-sm(t,dur-.75,dur-.45));                                          // fade in and out (exposure factor)
}
