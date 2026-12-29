// Camera rules taken (camera only) from the owner's reference zip, applied at 70% strength.
import * as THREE from 'three';
const K=.7,V=a=>new THREE.Vector3(...a),nz=(t,s)=>Math.sin(t*1.7+s)*.6+Math.sin(t*3.1+s*2.3)*.4;
// shot: {pos, at, fov, push, pos2, at2, shake:[[start,amp,len]], roll}
export function camAt(cam,s,t,D){const u=Math.min(1,t/D),e=u*u*(3-2*u),a0=V(s.at),c0=V(s.pos),a1=s.at2?V(s.at2):a0.clone(),c1=s.pos2?V(s.pos2):c0.clone().lerp(a0,(s.push??.09)*K);
 const at=a0.clone().lerp(a1,e),c=c0.clone().lerp(c1,s.pos2?e:u),far=c.distanceTo(at)*K;
 c.x+=nz(t,1)*.0045*far;c.y+=nz(t,5)*.004*far;at.x+=nz(t*.8,9)*.0018*far;
 for(const[st,amp,len=.5]of s.shake||[])if(t>=st&&t<st+len){const k=amp*K*.25*(1-(t-st)/len);c.x+=k*Math.sin((t-st)*71);c.y+=k*Math.cos((t-st)*83);}
 cam.fov=s.fov;cam.updateProjectionMatrix();cam.position.copy(c);cam.up.set(Math.sin((s.roll||0)*K),Math.cos((s.roll||0)*K),0);cam.lookAt(at);}
