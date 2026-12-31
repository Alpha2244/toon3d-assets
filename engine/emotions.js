// Face emotions from the approved change scene, for Microsoft Rocketbox heads. ARKit shape n = morph 14+n.
const E={
 fear:  {3:.9,4:[.5],21:[1],46:[.25],34:[.25],25:.12},
 panic: {3:.9,4:[.5],21:[1],46:[.8],34:[.25],48:.4,50:.25,25:.24},
 cry:   {3:.9,4:[.5],30:[.8],42:.6,19:[.2],7:[.25],21:[.4]},
 look_down:{11:[.8]},
 eyes_shut:{9:[1],19:[.8],7:[.7]},
 calm_smile:{44:.9,45:.55,5:.7,2:.5,19:.35,20:.35},
 evil:  {44:.9,45:.95,21:.7,22:.7,1:1,2:1,50:1,51:1},
};
// mix({fear:1,cry:.5}, talk) -> weights for person.face(). talk = mouth loudness 0..1 from timeline.json env.
export function mix(levels,talk=0){const w={},add=(n,v)=>{w[14+n]=Math.min(1,Math.max(0,(w[14+n]||0)+v));};
 for(const[name,k]of Object.entries(levels))for(const[n,v]of Object.entries(E[name]))if(Array.isArray(v)){add(+n,v[0]*k);add(+n+1,v[0]*k);}else add(+n,v*k);
 add(25,.75*talk);if(talk>.1)w[10]=talk*.6;return w;}
