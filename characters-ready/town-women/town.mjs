import {chromium} from 'playwright';import fs from 'fs';
const b64=f=>fs.readFileSync(f).toString('base64');
const CAST=[{name:'Heroine',dress:'yellow',veil:true,fit:1.025,x:0,zz:.25},
 {name:'Citizen green',dress:'green',veil:true,fit:1.075,x:-1.0,scale:1.05,build:1.06,eyes:'#c8b0a0',hair:'#6a5a50',phase:1.1},
 {name:'Citizen purple',dress:'purple',fit:.875,full:true,x:1.0,scale:.93,build:1.1,hair:'#3a3030',eyes:'#b0a090',phase:2.3},
 {name:'Citizen brown',dress:'brown',fit:.875,right:true,full:true,x:1.95,scale:.98,build:.94,hair:'#c09070',eyes:'#c0a898',phase:.6}];
const page=(t,cast,dresses)=>'<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Town women</title><body style="margin:0;overflow:hidden"><script>window.TEST='+t+';window.CAST='+JSON.stringify(cast)+';window.GIRL="'+b64('girl.glb')+'";window.DRESS={'+dresses.map(d=>d+':"'+b64(d+'.glb')+'"').join()+'}</script><script>'+fs.readFileSync('town.out.js','utf8').replace(/<\/script/g,'<\\/script')+'</script>';
fs.writeFileSync('town-women.html',page(false,CAST,['yellow','green','purple','brown']));
fs.writeFileSync('t.html',page(true,CAST,['yellow','green','purple','brown']));
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:960,height:720}});p.on('pageerror',e=>console.log(e.message));
await p.goto('file://'+process.cwd()+'/t.html');await p.waitForFunction('window.done',null,{timeout:300000});
const S=[['idle','normal','all',1],[['walk','talk','scared','wave'],'normal','all',.3],['idle','normal','one',1],['walk','normal','one',.3],['idle','normal','face',1],['talk','shock','face',1.3]];
let i=0;for(const a of S){await p.evaluate(a=>window.shot(...a),a);await p.screenshot({path:`s${i++}.png`});}
await b.close();
