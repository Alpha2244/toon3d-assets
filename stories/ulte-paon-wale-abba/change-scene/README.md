# Change scene: fake Abba becomes the snake churail (50 s, take 2: acted)

`abba-to-churail.mp4` is the finished scene (voices, sound effects, Roman Urdu subtitles).

## The churail (reuse her in any story)
`../storyboard/naag.js` is her real face and body: `loadNaag(base64Glb)` returns `place(x,z,yaw)` and
`pose(t, rear, reach, look, talk, calm)`. Model: `assets/unsorted/crawling-mutated-human-*/model.glb`
by Elisey (CC BY, credit in the video description). Added in code: grey cracked skin, red eyes,
mouth with fangs that moves with the voice, long hair that falls with gravity, claws, torn red
dress, tail scales.

## Render again
- With Gemini voices: run the "Make voices and video" action (see `docs/VOICES.md`).
- By hand: `python3 tools/gemini_voices.py <this folder>` then `tools/render.sh <this folder>`.

`xf2_voice.py`, `xf2.json` and `xf2.ass` are the older offline voice (Piper Urdu "fasih", MIT, shaped with
praat-parselmouth) used for `abba-to-churail.mp4`. To render with those timings, copy `xf2.json` to
`out/timeline.json` and `xf2.ass` to `out/subs.ass`.
`node xf.mjs check <seconds...>` and `near <seconds...>` (inside `build/scene`) check for overlaps.
