# Voices with Gemini (emotions) and background sound

## Add your key (one time)
1. Make a key at https://aistudio.google.com/apikey
2. In this repo on GitHub: **Settings > Secrets and variables > Actions > New repository secret**
3. Name: `GEMINI_API_KEY`  Value: your key. Save.
4. Optional backup keys: `GEMINI_API_KEY_2`, `GEMINI_API_KEY_3`. Google's limit is per project, not per key.

Never put a key in a file, an issue or a chat. This repo is public. Secrets stay hidden.

## Make the voices and video
**Actions > Make voices and video (Gemini) > Run workflow.** About 25 minutes.
The video is at the bottom of the finished run, under **Artifacts > video**.
Tick "Test with beeps" to check the system without a key.

If it stops with a limit message, run it again later (free limits reset daily).
Lines already made are saved in `<scene>/voices/` and are not asked for again.

## Change a voice or a line: `<scene>/voices.json`
| field | meaning |
|---|---|
| `speakers.*.voice` | Gemini voice name (Leda, Charon, Gacrux, Kore, Puck, Fenrir ... 30 in total) |
| `speakers.*.fx` | `none`, `child` (a little higher), `demon` (deep double voice) |
| `lines[].style` | the emotion, in plain English ("crying, voice shaking") |
| `lines[].text` | Urdu script. `<short pause>`, `<long pause>`, `<sigh>`, `<laugh>` work inside it |
| `lines[].hi` | same line in Hindi script |
| `language` | `ur` or `hi`. Urdu is not in Google's list for the 3.8 voices (Hindi is): if Urdu sounds wrong, set `hi` |
| `lines[].min_seconds` | shortest time this beat may take, so the animation has time to act |
| `cues` | background sounds: `[name, when, loudness, until]`, names are in `tools/sound.py` |

To hear one line again differently, change its `style` or delete its file in `voices/`.

## For a new scene (for the next chat)
`voices.json` + `tools/gemini_voices.py <scene>` give `out/timeline.json` (beat times and mouth movement per
speaker), `out/mix.m4a` and `out/subs.ass`. `tools/render.sh` is set up for the change scene: it expects the beat
keys `q saw wait no nah turn face real ammi mom beg mine end`, which `window.xstep` in `story.js` acts to.

## How the sound and timing work (reuse this for every scene)

All settings are in the scene's `voices.json`; `tools/gemini_voices.py <scene>` does the rest.

- `lines[].design`: the start and end of this moment in the animation as it was made. The new voice length replaces it, and `timeline.json` `warp` speeds the video up or down to match.
- `lines[].sfx`: `[sound, when, loudness]` for things seen on screen (`when` uses the animation timing, e.g. `"turn+1.0"`).
- `cues.sfx / ambience / music`: scene sounds, timed to the lines (e.g. `"face"`, `"no.end"`).
- `layers`: loudness of each layer; 0 turns it off.
- Saved voices are reused. Changing a line's text or style makes a new one on the next run.
