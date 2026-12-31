import {chromium} from 'playwright-core';import fs from 'fs';
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1280,height:720}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.setContent('<body></body>');await p.addScriptTag({content:fs.readFileSync('story.out.js','utf8')});fs.mkdirSync('f',{recursive:true});
for(const id of process.argv.slice(2)){try{await p.evaluate(id=>window.frame(id,{}),id);await p.screenshot({path:`f/${id}.png`});console.log('ok',id);}catch(e){console.log(id,e.message.slice(0,300));}}
await b.close();
