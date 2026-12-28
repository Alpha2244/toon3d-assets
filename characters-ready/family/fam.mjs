import {chromium} from 'playwright';import fs from 'fs';
const b64=f=>fs.readFileSync(f).toString('base64');
const CAST=[{name:'Mehar',dress:'yellow',veil:true,fit:1.025,x:-.35,zz:.2},
 {name:'Ami',down:.36,x:.55,scale:1.02,build:1.1,round:.17,skin:'#e2b598',eyes:'#c0682c',hair:'#241a18',phase:1.3,outfit:{kameez:'#6b1f3a',dots:'#e3b45c',shalwar:'#e7dcc6',dupatta:'#1f4f4a',trim:'#d9a441',fat:1.34}},
 {name:'Ali',boy:true,x:-1.15,tall:1.02,down:1.25,phase:.7},
 {name:'Abba',dress:'man',whole:true,arm:-.08,fit:1.03,x:1.5,eyes:'#000000'},
 {name:'Abba churail',dress:'man',whole:true,arm:-.08,fit:1.03,x:2.55,outfit:{chadar:true},backFeet:true,phase:2}];
const page=(t)=>'<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mehar family</title><body style="margin:0;overflow:hidden"><script>window.TEST='+t+';window.CAST='+JSON.stringify(CAST)+';window.GIRL="'+b64('girl.glb')+'";window.DRESS={'+['yellow','man','boy'].map(d=>d+':"'+b64(d+'.glb')+'"').join()+'}</script><script>'+fs.readFileSync('family.out.js','utf8').replace(/<\/script/g,'<\\/script')+'</script>';
fs.writeFileSync('family.html',page(false));fs.writeFileSync('t.html',page(true));
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:960,height:600}});p.on('pageerror',e=>console.log(e.message));
await p.goto('file://'+process.cwd()+'/t.html');await p.waitForFunction('window.done',null,{timeout:200000});
const S=[['idle','normal','all',1],[['walk','talk','walk','talk','walk'],'normal','all',.3],['idle','normal','one',1,1],['idle','normal','face',1,1],['idle','normal','face',1,2],['idle','normal','feet',1,4],['idle','normal','feet',1,3]];
let i=0;for(const a of S){await p.evaluate(a=>window.shot(...a),a);await p.screenshot({path:`s${i++}.png`});}
await b.close();
