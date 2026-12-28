# Episode 1 family (family.html)

| Name | What they wear |
|---|---|
| Mehar | sari woman model in a purple embroidered shalwar kameez, lilac shawl with pink flowers, shoes |
| Ami | same model, green kameez, maroon shawl, glasses, a little bigger, shoes |
| Ali | boy with kurta shalwar and shoes |
| Abba | white kurta shalwar, sandals |
| Abba churail | black chadar covering the whole body, feet pointing BACKWARD |

## Rules the owner asked for
- Every character wears shoes.
- Heads fully inside the cloth, no hair or bald patch showing.
- Normal body shapes.
- Solid things must not cross each other.

## Files
- `family.js` characters and actions, `fam.mjs` the cast list
- `women.js` Mehar and Ami: own skeleton for `sari.glb`, suit `suit.glb` bound to it
- `extras.js` hood/chadar measured around the body, shoes, recolour, motion copying
- `xbot.glb` motion clips (idle, walk, run, nod, no, sad, sneak): three.js examples `Xbot.glb`, motions from Mixamo

Build: `npm i three three-mesh-bvh esbuild playwright`, then
`npx esbuild family.js --bundle --minify --outfile=family.out.js && node fam.mjs`

## Known limits
- Under the chadar the body is removed, so the churail glides: no leg steps, no hand gestures.
- No full cloth physics. Overlap was checked on still pictures only, not every moving frame.
- Abba, Ali, Mehar and Ami have no blink or talking mouth.

Credits (CC BY): "Low-Poly Pakistani Man" by ALVID GD; "BOY [zepeto]" by ZEPETO EXPORTER; girl CC BY-SA 4.0 (../green-eyes-girl); yellow dress by A9908244 (no longer used by the cast).
Sari woman ("indian woman in traditional saree outfit") by abhiaimer / ilanos aimer; "Women- Shalwar- Kammez" by sleekstudiocreations (both CC BY 4.0; sari removed, mesh lightened, recoloured).
Do not use the real-person models in assets/unsorted (ali-zafar, general-pervez-musharraf) as story characters.
