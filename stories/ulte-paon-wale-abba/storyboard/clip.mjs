import {chromium} from '/home/claude/her/node_modules/playwright/index.mjs';import fs from 'fs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1280,height:720}});p.on('console',m=>m.text().startsWith('CHECK')&&console.log(m.text()));p.on('pageerror',e=>console.log('ERR',e.message));
await p.setContent('<body></body>');await p.addScriptTag({content:fs.readFileSync('story.out.js','utf8')});
const files={};for(const n of ['Male_Adult_15','Female_Adult_06','Female_Child_02','Male_Child_01','Female_Adult_01','Female_Adult_10'])files[n]=fs.readFileSync(n+'.glb').toString('base64');
await p.evaluate(f=>window.F0=f,files);fs.mkdirSync('f',{recursive:true});
fs.mkdirSync('clip',{recursive:true});for(let i=0;i<48;i++){await p.evaluate(([id,t])=>window.frame(id,window.F0,t),['6b',i/12]);await p.screenshot({path:`clip/${String(i).padStart(3,'0')}.png`});}
await b.close();
