import {chromium} from '/home/claude/her/node_modules/playwright/index.mjs';import fs from 'fs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1280,height:720}});p.on('console',m=>m.text().startsWith('CHECK')&&console.log(m.text()));p.on('pageerror',e=>console.log('ERR',e.message));
await p.setContent('<body></body>');await p.addScriptTag({content:fs.readFileSync('story.out.js','utf8')});
const files={};for(const n of ['Male_Adult_15','Female_Adult_06','Female_Child_02','Male_Child_01','Female_Adult_01','Female_Adult_10'])files[n]=fs.readFileSync(n+'.glb').toString('base64');
await p.evaluate(f=>window.F0=f,files);fs.mkdirSync('f',{recursive:true});
const ids=process.argv.slice(2).length?process.argv.slice(2):['1a','1b','2a','2b','3a','3b','4a','4b','5a','5b','6a','6b','f1','f2','f3','7a','7b','8a','8b'];
for(const id of ids){try{await p.evaluate(id=>window.frame(id,window.F0),id);await p.screenshot({path:`f/${id}.png`});}catch(e){console.log(id,e.message.slice(0,300));}}
await b.close();
