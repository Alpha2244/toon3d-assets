# toon3d-assets

Project library for 3D animated story videos (lantern-lit South Asian folk-horror style, Roman Urdu subtitles),
made with Three.js + headless Chrome + ffmpeg. Any new chat or Claude Code session: read this file, then `docs/STYLE.md`.

**Before a new scene, read docs/PLAYBOOK.md and the story's SETS.md.**

## Voices and video (Gemini)
See docs/VOICES.md: add `GEMINI_API_KEY` as a repo secret, then run the "Make voices and video" action.

## What the owner wants
- Videos in the style of the reference studied in `docs/STYLE.md`, as close as possible.
- Each character made once and reused many times, up to a whole season.
- Every decision and improvement saved in this repo.
- The owner writes in simple English / Roman Urdu; answer in short, simple words.

## Where things are
| Path | What |
|---|---|
| `docs/STYLE.md` | Video analysis: look, camera, text, story pattern, gaps, decisions log |
| `scripts/kit.js` | Reusable character builder, movement, blue-door set, lights, camera shots |
| `scripts/masks.js` | Our own masks (`chudail`, `clay`): blink, eye colour, moving jaw. Use `"mask":"chudail"` in the cast; per shot `"eye":"#ff1f14"`, `"gesture":"raise"` |
| `scripts/face.py` | Turns a front-view portrait into a 3D face that blinks and talks |
| `scripts/episode.json` | Cast and shot list (edit this for a new scene) |
| `scripts/index.html`, `scripts/render.mjs` | Scene player and video renderer |
| `characters-ready/` | Finished characters (`main-girl` heroine, `churail-crawler` villain) |
| `assets/` | Owner's models, faces, clothes, hands, sets |
| `previews/` | Test videos |

## Make a video
    npm install
    cp -r scripts/. build/ && cd build      # work in a copy
    node render.mjs out.mp4                 # needs Chrome/Chromium and ffmpeg
Subtitle font: Anton (set `SUB_FONT=/path/Anton-Regular.ttf` if needed). About 1 minute of CPU work per 6 s of video.

## Photo-style faces
    uv venv -p 3.12 mpenv
    VIRTUAL_ENV=$PWD/mpenv uv pip install "mediapipe<0.10.22"
    mpenv/bin/python scripts/face.py assets/faces/noor.png build/faces/noor
Then add `"face":"faces/noor"` to that character in `episode.json`.

## Adding assets
- `.glb` is best for 3D models (textures inside). Keep each file under 100 MB.
- Say if a model has a skeleton (rig) or face shapes.
- Add one line per asset to the list below, with where it came from.
- Only assets the owner made or has permission to use. No real people's faces, nothing cut from other creators' videos.

### Asset list
- `chudail`, `clay` masks: original, made in code for this project (`scripts/masks.js`)

**Important:** `kit.js` cannot load `.glb` models yet. That loader must be added when the first model arrives.

## Download models from Sketchfab
1. Once: repo Settings > Secrets and variables > Actions > secret `SKETCHFAB_TOKEN`. Never write the token in a file.
2. Actions tab > "Download Sketchfab models" > Run workflow. A new issue appears.
3. Comment on that issue with links under headings `masks:`, `characters:`, `body-parts:`, `clothes:`, `objects:`, `sets:`.
   Links with no heading go to `assets/unsorted/`. Only the repo owner's comments are processed.
4. Models arrive in `assets/<category>/`, the result is posted on the issue, credits in `assets/CREDITS.md`
   (put credits in the video description).

Allowed: CC0, CC BY, CC BY-SA, CC BY-NC (warning: not for monetised videos). Refused: no-derivatives,
other licences, and anything that looks ripped from a game or movie. The rip check only reads words,
so look at each model yourself too.

## Status
Done: video analysis, two test characters, blue-door set, subtitles and time tags, face-from-portrait method.
Not done: owner's faces, model loading, other sets, monster, props, voice, music, lip sync.

## HTML pages and the chat preview
The preview blocks fetching `blob:` links, so models showed all white. Keep `window.createImageBitmap=undefined`
before the GLTFLoader parses anything (textures then load through `<img>`).
