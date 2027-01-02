// node render_set.mjs first last   (frames at 15 fps)   or   node render_set.mjs shots  (one frame from each shot)
import {chromium} from 'playwright-core';import fs from 'fs';
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1280,height:720}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.setContent('<body></body>');await p.addScriptTag({content:fs.readFileSync('story.out.js','utf8')});
const A=process.env.ROOT+'/assets/unsorted/',glb=n=>fs.readFileSync(A+fs.readdirSync(A).find(d=>d.startsWith(n))+'/model.glb').toString('base64');
await p.evaluate(f=>Object.assign(window,{M:f}),{crawler:glb('crawling-mutated-human'),...Object.fromEntries(['Female_Adult_10','Female_Adult_01','Female_Adult_06','Female_Child_02','Male_Adult_15','Male_Child_01'].map(n=>[n,fs.readFileSync(process.env.ROOT+'/characters-ready/people/'+n+'.glb').toString('base64')]))});
const tl=JSON.parse(fs.readFileSync('timeline.json'));
const list=await p.evaluate(([l,d])=>{window.setFiles(window.M);return window.timeline(l,d);},[tl.lines,tl.out_dur]);
const raw=fs.readFileSync('voice.raw'),pcm=new Float32Array(raw.buffer,raw.byteOffset,raw.length>>2),env=[];for(let i=0;i*1000<pcm.length;i++){let q=0;const e=Math.min(pcm.length,i*1000+1000);for(let k=i*1000;k<e;k++)q+=pcm[k]*pcm[k];env.push(Math.min(1,Math.sqrt(q/1000)*4.5));}
await p.evaluate(e=>window.ENV=e,env);
const total=Math.floor(tl.out_dur*15);let frames=[];
if(process.argv[2]==='shots'){list.forEach(([id,t0],i)=>{const t1=list[i+1]?.[1]??tl.out_dur;frames.push([`s/${String(i).padStart(2,'0')}-${id}`,t0+(t1-t0)*Number(process.argv[3]??.6)]);});if(process.argv[4]){const[a,b2]=process.argv[4].split('-').map(Number);frames=frames.slice(a,b2);}fs.mkdirSync('s',{recursive:true});}
else{fs.mkdirSync('fr',{recursive:true});for(let f=+process.argv[2];f<Math.min(total,+process.argv[3]);f++)if(!fs.existsSync(`fr/${String(f).padStart(4,'0')}.jpg`))frames.push([`fr/${String(f).padStart(4,'0')}`,f/15]);}
const start=Date.now();let n=0;
for(const[name,t]of frames){try{const url=await p.evaluate(async t=>{await window.draw(t);return document.querySelector('canvas').toDataURL('image/jpeg',.92);},t);fs.writeFileSync(name+'.jpg',Buffer.from(url.split(',')[1],'base64'));}catch(e){console.log(name,e.message.slice(0,600));if(process.argv[2]!=='shots')process.exit(1);}
 if(++n%50===0||process.argv[2]==='shots')console.log(name,((Date.now()-start)/n/1000).toFixed(2),'s/frame');}
console.log('done',n,'of',total);await b.close();
