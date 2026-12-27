import fs from 'node:fs';
const js=fs.readFileSync('h.js','utf8').replace(/<\/script/g,'<\\/script'),glb=fs.readFileSync('model-small.glb').toString('base64');
const b=(attr,v,t)=>`<button ${attr}="${v}">${t}</button>`;
const page=test=>`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Main character test</title>
<style>body{margin:0;overflow:hidden;background:#0e1d28;font-family:Anton,Oswald,Impact,sans-serif;color:#fff}canvas{display:block}
#v{position:fixed;inset:0;pointer-events:none;background:radial-gradient(ellipse,transparent 50%,rgba(0,0,0,.6))}
#bar{position:fixed;top:8px;left:8px;right:8px;display:flex;gap:5px;flex-wrap:wrap}button{font:inherit;font-size:13px;padding:5px 10px;background:rgba(20,12,12,.85);color:#fff;border:1px solid #d9a441;cursor:pointer}
#s{position:fixed;bottom:36px;width:100%;text-align:center;font-size:clamp(18px,3vw,32px);text-shadow:0 2px 4px #000;pointer-events:none}
#c{position:fixed;bottom:6px;left:8px;font:11px sans-serif;opacity:.6}</style></head><body><div id="v"></div>
<div id="bar"><button id="play">▶ Play scene</button><button id="talk">Talk</button>
${[['Walk_Forward','Walk'],['Gentle_Run','Run'],['Look_Behind','Look back'],['Turn_360','Turn'],['Sit_Down','Sit'],['Stand_Up','Stand'],['Gentle_Wave','Wave'],['Gentle_Bow','Bow'],['Graceful_Dancing','Dance'],['Right_Hand_Gesture','Hand'],['Look_At_Hands','Look at hands']].map(([v,t])=>b('data-a',v,t)).join('')}
${['normal','smile','happy','sad','scared','shock','angry'].map(m=>b('data-m',m,m)).join('')}</div>
<div id="s"></div><div id="c">Model: "Mona Lisa full-body 3D character" by Arif | 3D Assets, CC BY, modified.</div>
<script>window.TEST=${test};window.GLB="${glb}"</script><script>${js}</script></body></html>`;
fs.writeFileSync('main-character.html',page(false));
