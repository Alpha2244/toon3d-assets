# People library (44 rigged characters with faces)

USE THESE for every new character. Do not rebuild bodies or heads by hand.
See `everyone.jpg` for who is who; the file name matches the label (`Female 06` = `Female_Adult_06.glb`).

Source: Microsoft Rocketbox (https://github.com/microsoft/Microsoft-Rocketbox), MIT licence (`LICENSE.md`).

Each file has a skeleton, colour textures and 175 face shapes (blink, mouth, visemes).
Face shape names are lost in the .glb; `face-shapes.json` gives them in order
(index 23/24 eye blink left/right, 39 jaw open, 58/59 smile, 0-14 speech sounds).
Models are meshopt compressed: use GLTFLoader with MeshoptDecoder. Arms rest in an A pose.

Already covered / South Asian style: Female_Child_02, Female_Adult_06, Female_Adult_10,
Female_Adult_16, Male_Adult_15, Male_Adult_19, Male_Adult_21.

Not done yet: walking and other body motions on these skeletons, and the story cast.

Rebuild: `tools/conv.mjs` (converts the Rocketbox `*_facial.fbx` files).
