import {chromium} from 'playwright';import fs from 'fs';
const b64=f=>fs.readFileSync(f).toString('base64');
const CAST=[{name:'Mehar',sari:true,x:-.6,zz:.1,color:'#7b3fa0',shoes:'#7a4a22',shawl:{color:'#c9a7e0',trim:'#e86fa0',dots:'#f7d6ea'}},
 {name:'Ami',sari:true,x:.6,phase:1.3,color:'#1f6b55',shoes:'#4a1f16',scale:1.025,build:1.06,glasses:true,hair:'#b9b2ad',shawl:{color:'#8a2740',trim:'#d9a441',dots:'#e9c27a'}},
 {name:'Ali',boy:true,x:-1.6,tall:1.02,down:1.25,phase:.7},
 {name:'Abba',dress:'man',whole:true,arm:-.08,fit:1.03,x:1.8,eyes:'#000000'},
 {name:'Abba churail',dress:'man',whole:true,arm:-.08,fit:1.03,x:3.0,backFeet:true,phase:2,cloak:{color:'#141218'}}];
const page=(t)=>'<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mehar family</title><body style="margin:0;overflow:hidden"><script>window.TEST='+t+';window.CAST='+JSON.stringify(CAST)+';window.MOCAPGLB="'+b64('xbot.glb')+'";window.GIRL="'+b64('girl.glb')+'";window.DRESS={'+['sari','suit','man','boy'].map(d=>d+':"'+b64(d+'.glb')+'"').join()+'}</script><script>'+fs.readFileSync('family.out.js','utf8').replace(/<\/script/g,'<\\/script')+'</script>';
fs.writeFileSync('family.html',page(false));fs.writeFileSync('t.html',page(true));
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:960,height:600}});p.on('pageerror',e=>console.log(e.message));
await p.goto('file://'+process.cwd()+'/t.html');await p.waitForFunction('window.done',null,{timeout:200000});
const S=[['idle','normal','all',1],['walk','normal','all',.3],['idle','normal','face',1,0],['idle','normal','face',1,1],['idle','normal','one',1,0],['idle','normal','side',1,0],['idle','normal','back',1,0],['idle','normal','side',1,1],['walk','normal','side',.5,0],['run','normal','one',.3,1]];
await p.addStyleTag({content:'body>div{display:none!important}'});
let i=0;for(const a of S){await p.evaluate(a=>window.shot(...a),a);await p.screenshot({path:`s${i++}.png`});}
await b.close();
