// usage: node render.mjs [out.mp4] [--stills]   (run inside a folder with node_modules: three, playwright)
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {spawn} from 'node:child_process';import {chromium} from 'playwright';
const root=process.cwd(),out=process.argv[2]||'out.mp4',font=process.env.SUB_FONT||'/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf';
const types={'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.json':'application/json','.png':'image/png'};
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];let f=u==='/font.ttf'?font:path.join(root,u==='/'?'index.html':u);
  if(u.startsWith('/node_modules/')&&!fs.existsSync(f)){const p=path.join(root,'..',u);if(p.startsWith(path.join(root,'..','node_modules')+path.sep)&&fs.existsSync(p)){r.writeHead(200,{'content-type':'text/javascript'});return fs.createReadStream(p).pipe(r);}}
  if((u!=='/font.ttf'&&!f.startsWith(root))||!fs.existsSync(f)){r.writeHead(404);return r.end();}
  r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(0,'127.0.0.1');
const exe=['/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>fs.existsSync(p));
const b=await chromium.launch({executablePath:exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:1280,height:720}});pg.on('pageerror',e=>{console.error(e.message);process.exit(1)});
await pg.goto(`http://127.0.0.1:${srv.address().port}/`);await pg.waitForFunction('window.ready',null,{timeout:60000});
const {d,fps}=await pg.evaluate(()=>({d:window.duration,fps:window.fps}));
const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',String(fps),'-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','19',out],{stdio:['pipe','inherit','inherit']});
for(let i=0;i<Math.round(d*fps);i++){await pg.evaluate(n=>window.frame(n),i);const img=await pg.screenshot({type:'jpeg',quality:92});if(!ff.stdin.write(img))await new Promise(r=>ff.stdin.once('drain',r));}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();srv.close();console.log('done',out,d+'s');
