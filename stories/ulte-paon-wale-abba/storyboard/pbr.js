// Surface relief made in code: plaster, earth and wood grain (tiling height maps turned into normal maps).
function tileNoise(n,f,seed){let s=seed;const q=()=>(s=(s*16807)%2147483647)/2147483647,g=[...Array(f*f)].map(q),o=new Float32Array(n*n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n*f,v=y/n*f,i=u|0,j=v|0,a=u-i,b=v-j,A=a*a*(3-2*a),B=b*b*(3-2*b),at=(i,j)=>g[(j%f)*f+i%f];o[y*n+x]=(at(i,j)*(1-A)+at(i+1,j)*A)*(1-B)+(at(i,j+1)*(1-A)+at(i+1,j+1)*A)*B;}return o;}
function reliefTex(height,n,depth){const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),d=x.createImageData(n,n),h=(i,j)=>height[((j+n)%n)*n+(i+n)%n];
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const v=V((h(i-1,j)-h(i+1,j))*depth,(h(i,j+1)-h(i,j-1))*depth,1).normalize(),k=(j*n+i)*4;d.data[k]=v.x*127+128;d.data[k+1]=v.y*127+128;d.data[k+2]=v.z*127+128;d.data[k+3]=255;}
 x.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}
let RELIEF;
function relief(){if(RELIEF)return RELIEF;const n=512,mix=(...l)=>{const o=new Float32Array(n*n);for(const[f,w,s]of l){const a=tileNoise(n,f,s);for(let i=0;i<o.length;i++)o[i]+=a[i]*w;}return o;};
 const plaster=mix([4,1.2,3],[16,.5,5],[64,.22,7],[256,.12,9]);const earth=mix([8,.8,11],[32,.7,13],[96,.45,17],[256,.15,19]);for(let i=0;i<earth.length;i++)earth[i]+=Math.pow(Math.max(0,earth[i]-1.25),.5)*.8;
 const warp=mix([4,1,23],[12,.35,29]),grain=new Float32Array(n*n),shade=document.createElement('canvas');shade.width=shade.height=n;const g=shade.getContext('2d'),d=g.createImageData(n,n),fine=tileNoise(n,128,31);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*n+i,w=Math.sin((i/n*14+warp[k]*3.2)*2*PI),v=.5+.5*w;grain[k]=v*.35+fine[k]*.2;const l=185+v*55+fine[k]*30;d.data.set([l,l*.96,l*.92,255],k*4);}g.putImageData(d,0,0);
 const wt=new THREE.CanvasTexture(shade);wt.wrapS=wt.wrapT=THREE.RepeatWrapping;wt.colorSpace=THREE.SRGBColorSpace;
 return RELIEF={plaster:reliefTex(plaster,n,5),earth:reliefTex(earth,n,7),wood:reliefTex(grain,n,6),woodColor:wt};}
function pbr(){const R=relief(),done=new Set(),C=new THREE.Color();S.traverse(o=>{const m=o.material;if(!o.isMesh||o.isSkinnedMesh||!m?.isMeshStandardMaterial||done.has(m)||m.normalMap||m.metalness>.5)return;done.add(m);
 const type=o.geometry.type,p=o.geometry.parameters||{},canvas=m.map?.image instanceof HTMLCanvasElement,rep=(t,x,y)=>{const c=t.clone();c.repeat.set(x,y);c.needsUpdate=true;return c;};
 if(canvas&&type==='PlaneGeometry'&&p.width>8){m.normalMap=rep(R.earth,p.width/3,p.height/3);m.normalScale.set(.9,.9);m.bumpMap=null;m.roughness=.62;}
 else if(canvas&&type==='BoxGeometry'&&Math.max(p.width,p.height)>1.2){m.normalMap=rep(R.plaster,Math.max(p.width,p.depth)/1.4,p.height/1.4);m.normalScale.set(.8,.8);m.bumpMap=null;m.roughness=.95;}
 else if(!m.map){C.copy(m.color);const h={};C.getHSL(h,THREE.SRGBColorSpace);if(h.h>.02&&h.h<.13&&h.s>.22&&h.l<.36){m.map=R.woodColor;m.normalMap=R.wood;m.color.multiplyScalar(1.5);m.roughness=Math.min(m.roughness,.6);}}
 m.needsUpdate=true;});}
