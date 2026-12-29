import {execFileSync} from 'child_process';import fs from 'fs';import path from 'path';import sharp from 'sharp';
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {prune,dedup,meshopt,resample} from '@gltf-transform/functions';import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer';
await MeshoptEncoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
const bin='./node_modules/fbx2gltf/bin/Linux/FBX2glTF',R='/home/claude/rb/repo/Assets/Avatars',OUT='/home/claude/rb/out';
// TGA reader (uncompressed or RLE true colour)
function tga(f){const b=fs.readFileSync(f),type=b[2],w=b.readUInt16LE(12),h=b.readUInt16LE(14),n=b[16]/8,top=b[17]&32;let o=18+b[0];const px=Buffer.alloc(w*h*n);
 if(type===2)b.copy(px,0,o,o+px.length);else if(type===10){for(let i=0;i<px.length;){const c=b[o++],k=(c&127)+1;if(c&128){for(let j=0;j<k;j++,i+=n)b.copy(px,i,o,o+n);o+=n;}else{b.copy(px,i,o,o+k*n);o+=k*n;i+=k*n;}}}else throw Error('tga type '+type);
 for(let i=0;i<px.length;i+=n){const t=px[i];px[i]=px[i+2];px[i+2]=t;}
 const s=sharp(px,{raw:{width:w,height:h,channels:n}});return top?s:s.flip();}
const done=[];
for(const group of ['Children','Adults','Professions']){if(!fs.existsSync(`${R}/${group}`))continue;
 for(const name of fs.readdirSync(`${R}/${group}`).sort()){const d=`${R}/${group}/${name}`,fbx=`${d}/Export/${name}_facial.fbx`;if(!fs.existsSync(fbx))continue;
  try{execFileSync(bin,['-b','--blend-shape-normals=false','-i',fbx,'-o','/tmp/c'],{stdio:'ignore'});
  const doc=await io.read('/tmp/c.glb'),tx={};
  for(const f of fs.readdirSync(`${d}/Textures`)){const m=/_([a-z]+)_color\.tga$/.exec(f)||(/^[a-z]+\d+_color\.tga$/.test(f)?[f,"all"]:null);if(!m)continue;const alpha=m[1]==="opacity";
   const img=tga(`${d}/Textures/${f}`).resize(1024,1024,{fit:'fill'});const data=await img.webp({quality:88,alphaQuality:95}).toBuffer();
   tx[m[1]]=doc.createTexture(m[1]).setImage(data).setMimeType('image/webp');}
  const mats=[];for(const mt of doc.getRoot().listMaterials()){const part=mt.getName().split("_").pop().toLowerCase(),key=tx[part]?part:"all";if(!tx[key])console.log("NO TEXTURE",name,mt.getName());mats.push(mt.getName());
   mt.setMetallicFactor(0).setRoughnessFactor(.85).setBaseColorFactor([1,1,1,1]).setNormalTexture(null).setEmissiveFactor([0,0,0]).setEmissiveTexture(null).setMetallicRoughnessTexture(null).setOcclusionTexture(null).setAlphaMode('OPAQUE');
   if(key&&tx[key]){mt.setBaseColorTexture(tx[key]);if(key==='opacity')mt.setAlphaMode('MASK').setAlphaCutoff(.4).setDoubleSided(true);}}
  for(const a of doc.getRoot().listAnimations())a.dispose();
  await doc.transform(prune(),dedup(),meshopt({encoder:MeshoptEncoder,level:'medium'}));
  const file=`${name}.glb`;await io.write(`${OUT}/${file}`,doc);
  let morph=0,tri=0;for(const me of doc.getRoot().listMeshes())for(const p of me.listPrimitives()){morph=Math.max(morph,p.listTargets().length);tri+=(p.getIndices()?.getCount()??0)/3;}
  done.push({name,file,group,materials:mats,textures:Object.keys(tx),faceShapes:morph,triangles:tri|0,MB:+(fs.statSync(`${OUT}/${file}`).size/1e6).toFixed(2)});}
  catch(e){console.log('FAIL',name,e.message.slice(0,200));}}}
fs.writeFileSync(`${OUT}/index.json`,JSON.stringify(done,null,1));
console.log(done.length,done.reduce((a,e)=>a+e.MB,0).toFixed(0),'MB');console.log(JSON.stringify(done.filter(e=>/Female_Adult_06|Male_Adult_15|Female_Child_02/.test(e.name))));
console.log('missing textures:',done.filter(e=>!e.textures.includes("all")&&(!e.textures.includes("head")||!e.textures.includes("body"))).map(e=>e.name).join()||'none');
