import fs from 'node:fs';
const js=fs.readFileSync('v.bundle.js','utf8').replace(/<\/script/g,'<\\/script'),glb=fs.readFileSync('../../assets/unsorted/crawling-mutated-human-a87532a3e89947159cc1303008c06eaf/model.glb').toString('base64');
const page=start=>`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Villain test</title>
<style>body{margin:0;overflow:hidden;background:#0a141d;font-family:Anton,'Oswald',Impact,sans-serif;color:#fff}canvas{display:block}
#v{position:fixed;inset:0;pointer-events:none;background:radial-gradient(ellipse,transparent 45%,rgba(0,0,0,.65))}
#bar{position:fixed;top:12px;left:12px;display:flex;gap:8px}button{font:inherit;font-size:15px;padding:8px 16px;background:#141010;color:#fff;border:1px solid #d9a441;cursor:pointer}
#s{position:fixed;bottom:44px;width:100%;text-align:center;font-size:30px;text-shadow:0 2px 4px #000;pointer-events:none}
#c{position:fixed;bottom:8px;left:12px;font:11px sans-serif;opacity:.6}</style></head><body>
<div id="v"></div><div id="bar"><button data-m="crawl">Crawl</button><button data-m="stare">Stare</button><button data-m="attack">Attack</button><button data-m="talk">Talk</button><button data-m="scared">Scared</button><button data-m="grab">Grab</button></div>
<div id="s"></div><div id="c">Model: "Crawling mutated human" by Elisey, CC BY, modified. Drag to rotate.</div>
<script>window.START=${JSON.stringify(start)};window.GLB="${glb}"</script><script>${js}</script></body></html>`;
fs.writeFileSync('villain.html',page('crawl'));
for(const m of ['crawl','stare','attack','talk','scared','grab'])fs.writeFileSync(m+'.html',page(m));
