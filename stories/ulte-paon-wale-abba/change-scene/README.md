# Change scene: fake Abba becomes the snake churail (50 s, take 2: acted)

`abba-to-churail.mp4` is the finished scene (voices, sound effects, Roman Urdu subtitles).

## The churail (reuse her in any story)
`../storyboard/naag.js` is her real face and body: `loadNaag(base64Glb)` returns `place(x,z,yaw)` and
`pose(t, rear, reach, look, talk, calm)`. Model: `assets/unsorted/crawling-mutated-human-*/model.glb`
by Elisey (CC BY, credit in the video description). Added in code: grey cracked skin, red eyes,
mouth with fangs that moves with the voice, long hair that falls with gravity, claws, torn red
dress, tail scales.

## Render again
1. Copy next to each other: `xf.mjs`, `xf2.json`, `xf2.ass`, `../storyboard/*.js`, the Abba and Mehar GLBs
   (`Male_Adult_15.glb`, `Female_Child_02.glb`) and the model above as `crawler.glb`.
2. `npx esbuild story.js --bundle --outfile=story.out.js && node xf.mjs 0 749` (frames in `xfr/`).
3. `ffmpeg -framerate 15 -i xfr/%04d.jpg -i mix.wav -vf ass=xf2.ass -c:v libx264 -pix_fmt yuv420p -c:a aac -shortest out.mp4`

`xf.mjs` has the playwright/Chrome paths of the machine it was made on; change them if needed.
Audio comes from `xf2_voice.py` (Piper Urdu voice "fasih", MIT; fear, crying and screams shaped with praat-parselmouth). It uses the sound-effect mixer from
the owner's AnuVerse zip (`engine/mix.py`), which is not stored in this repo; its paths need editing.
`node xf.mjs check <seconds...>` lists any solid prop her body is inside.
