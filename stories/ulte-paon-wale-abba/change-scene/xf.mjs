import {chromium} from 'playwright-core';
import fs from 'fs';import http from 'http';
const s=http.createServer((q,r)=>{if(q.url==='/')return r.end('<body><script src=story.out.js></script>');fs.readFile('.'+q.url,(e,d)=>{r.setHeader('content-type','text/javascript');r.end(d);});}).listen(8766);
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:+(process.env.W||1280),height:+(process.env.H||720)}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()==='error'&&console.log(m.text().slice(0,600)));await p.goto('http://localhost:8766/');
const files={};for(const n of['Male_Adult_15','Female_Child_02'])files[n]=fs.readFileSync(n+'.glb').toString('base64');files.crawler=fs.readFileSync('crawler.glb').toString('base64');
const data=JSON.parse(fs.readFileSync('timeline.json'));await p.evaluate(([f,d])=>window.xsetup(f,d),[files,data]);
fs.mkdirSync('xfr',{recursive:true});const W=data.warp,design=o=>{if(!W)return o;const[x,y]=W;let i=1;while(i<x.length-1&&o>x[i])i++;return y[i-1]+(y[i]-y[i-1])*Math.min(1,Math.max(0,(o-x[i-1])/(x[i]-x[i-1]||1)));};const total=data.out_dur??data.dur;const args=process.argv.slice(2);
if(args[0]==='pick'){console.log(JSON.stringify(await p.evaluate(a=>window.xpick(...a),args.slice(1).map(Number))));}else if(args[0]==='near'){for(const t of args.slice(1))console.log(JSON.stringify(await p.evaluate(t=>window.xnear(t),+t)));}else if(args[0]==='check'){for(const t of args.slice(1))console.log(JSON.stringify(await p.evaluate(t=>window.xcheck(t),+t)));}
else if(args[0]==='test')for(const t of args.slice(1)){await p.evaluate(t=>window.xstep(t),design(+t));await p.screenshot({path:`xfr/test_${t}.png`});}
else{const[a,z]=args.map(Number);for(let i=a;i<Math.min(z,Math.floor(total*15));i++){await p.evaluate(t=>window.xstep(t),design(i/15));await p.screenshot({path:`xfr/${String(i).padStart(4,'0')}.jpg`,quality:90,type:'jpeg'});}}
await b.close();s.close();
