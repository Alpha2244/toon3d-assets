import {chromium} from 'playwright-core';import fs from 'fs';
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1280,height:720}});p.on('console',m=>m.text().startsWith('DBG')&&console.log(m.text()));p.on('pageerror',e=>console.log('ERR',e.message));
await p.setContent('<body></body>');await p.addScriptTag({content:fs.readFileSync('story.out.js','utf8')});fs.mkdirSync('f',{recursive:true});
const A=process.env.ROOT+'/assets/unsorted/',glb=n=>fs.readFileSync(A+fs.readdirSync(A).find(d=>d.startsWith(n))+'/model.glb').toString('base64');
await p.evaluate(f=>window.M=f,{slum:glb('slum-area'),stall:glb('medieval-market'),gate:glb('wooden-gate'),bridge:glb('old-bridge-29'),crawler:glb('crawling-mutated-human'),...Object.fromEntries(['Female_Adult_10','Female_Adult_01','Female_Adult_06','Female_Child_02','Male_Adult_15','Male_Child_01'].map(n=>[n,fs.readFileSync(process.env.ROOT+'/characters-ready/people/'+n+'.glb').toString('base64')]))});
for(const id of process.argv.slice(2)){try{await p.evaluate(id=>window.frame(id,window.M),id);await p.screenshot({path:`f/${id}.png`});console.log('ok',id);}catch(e){console.log(id,e.message.slice(0,300));}}
await b.close();
