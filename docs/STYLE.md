---
name: toon3d-folk-horror
description: Use when making a 3D animated story video in the lantern-lit South Asian folk-horror style (Three.js, reusable characters, Roman Urdu subtitles), or improving that style.
---

# 3D folk-horror story videos

Style studied from a reference the user supplied: a "Meri Sab Se Buri Dua, Episode 1" video (8:34, 640x360, 30 fps).
Copy the STYLE only. Make original characters, names, stories and sets.

## Rule for every chat
When the user and Claude decide or change anything about this style, update this skill
(Decisions log at the bottom, plus code if needed) and give the user the new version to save.

## Run
1. New empty folder; copy scripts/ into it. `npm i three playwright`
2. `node render.mjs out.mp4` (uses system Chrome/Chromium; SUB_FONT=path to Anton .ttf if not in default place)
3. Make a contact sheet with ffmpeg and LOOK at it before sending anything.
Rendering on CPU is slow (6 s of video took about 1 minute). Render long episodes in parts, then join.

## Look
- Dark frame, warm lantern pools against cold blue night. Heavy vignette.
- Main colors: near-black #0c090a, night blue #0e1d28 / #11304a, deep brown #321310, brick #883e28, skin #b27650.
- Character colors identify people: daughter red/orange, mother dark teal, third woman purple,
  sister mustard, men navy/olive with turbans, witch black/navy with grey face.
- Bodies: simple shapes, pleated long skirts with 1-3 border bands, ribbed scarf folds,
  3 gold bands on sleeves, long veil with striped edge, thin strand hair, bare feet with anklets.
- Faces: much more detailed than bodies (skin texture, big eyes), like a face mask on a simple body.
- Sets: narrow village lane, blue double door with garland and lanterns, room with clay-pot shelves,
  night snow/cracked ground with footprints, wooden bridge over water, rooftop houses.
- Monster: same face system, grey cracked skin, black eyes with bright dot, long needle hair,
  crawls low, hangs upside down. A character "turns" by swapping to white eyes and fangs.

## Camera and editing
- Hard cuts only. Shots usually 2 to 4 s (129 detected cuts, median 1.9 s; longest 43 s run without a detected cut).
- Every shot has a slow push-in or drift.
- Favorite shots: face close-up (most used), two-shot at door, first-person view of own hands,
  feet/footprint inserts, object inserts (shoe, scissors, sewing, water bowl), low monster angle, wide lane.
- Body parts carry the story (feet, fingers, footprints): use inserts to show clues.

## Text
- Subtitle: one line, bottom centre, white condensed bold (Anton-like), soft black shadow, short fade.
- Time/place tag top-left in a dark box with a gold bar: "12 SAAL PEHLE", "USSI RAAT", "AAJ", "PUL KE NEECHE".
- Language: Roman Urdu. Short lines, one thought each.

## Story pattern
- First 7 s: a strange wish or secret, spoken in first person, over a close-up.
- Then one sentence that sets the world rule (here: a village of witches).
- A physical "tell" that must be hidden (here: feet direction) creates tension.
- Questions and short answers reveal a secret; a flashback with a tag; the twist reverses who is the villain.
- Ends on an open threat (the whole village arrives).

## Sound
Continuous bed, no long silences, about -17 LUFS. Voices and music were NOT listened to or
transcribed; ask the user to describe the voices, music and effects.

## Code (scripts/)
- kit.js: makeCharacter(spec) builds a reusable character once; act() does blink, talk, walk, head motion;
  doorSet(), lights(), SHOTS camera presets.
- episode.json: cast + shot list (sec, camera, who, line, speaker, tag). New episode = new JSON.
- render.mjs: renders frame by frame to mp4. No audio yet.

## Faces (the main method)
1. Get one picture per character of an INVENTED person (AI image tool or painting). Never a real person,
   never a character cut from someone else's video.
   Prompt shape: "front view portrait of an invented [age] South Asian woman, stylised 3D film look,
   mouth closed, eyes open, even soft light, no hands or cloth over the face, plain background".
2. `uv venv -p 3.12 mpenv; VIRTUAL_ENV=$PWD/mpenv uv pip install "mediapipe<0.10.22"`
3. `mpenv/bin/python scripts/face.py portrait.png faces/noor`
4. In episode.json give the cast member `"face":"faces/noor"`. Without it a simple painted face is used.
Blink and mouth movement work on these faces.

## Honest gaps (improve these)
- Face edges show slightly, and the mouth is only an open/close movement, not synced to audio.
- Clothes are closer but simpler than the reference (less drape and pattern detail).
- Only one set (blue door). No monster, men, props, first-person hands, footprints or water yet.
- Hands and feet are simple. No voice or music.
- Remotion not used; plain Three.js + Chrome + ffmpeg.

## Decisions log
- 2026-12-27: first version. User wants each character made once and reused across a season,
  and this skill updated after each discussion.
- 2026-12-27: user said faces and clothes did not match. Added portrait-to-3D faces (face.py),
  patterned pleated skirts, long bordered veil, rolled shawl.

## Solid objects and collision rule (owner's rule, 2026-12-28)
- Every prop and box is solid and has a bounding box (in 3D: min/max x, y, z).
- No limb or cloth may pass through a prop. On contact, clamp the hand to the outer surface of the box.
- A carried prop is attached to the hand's anchor point and moves with it; fingers stay outside the prop.
- The owner described draw order as back arm, then prop, then front hand. In three.js the depth buffer does this, as long as the positions above are right.

## Next characters (owner's choice)
- Mehar: the sari woman (sketchfab 895a6682c82245058f408da36a80cb75, CC BY), body fully covered, purple clothes, cute shawl.
- Ami: same model, different clothes colour and small changes so viewers can tell them apart, cute shawl.

## STRICT RULES for every scene (owner's rules, 2026-12-29). Check all of them before showing anything.
1. **Nothing overlaps.** Every body, cloth and prop is solid. No hand, arm or cloth may go inside a person or object.
2. **Hands touch, never float.** A hand on a mouth, neck or object is placed by code against the real surface
   (`touch()` in `stories/ulte-paon-wale-abba/storyboard/story.js`), and the overlap count is printed (`overlap()`).
3. **Shawl cut = one slit down the middle of the front, chin to floor, like a hoodie without a zip** (owner, 2026-12-29).
   It stays closed until a hand pushes through it; the two sides part around the arm. Cloth is simulated (`shawl.js`).
   Use the same layering for any blanket or cloth in any motion.
4. **Sitting is on something.** The body rests on a stool, charpai or floor; nobody sits on air.
5. **Feet are whole.** Backward feet = the whole foot with shoe turned, smooth at the ankle. Never cut in half.
6. **Every shot has a proper background** (walls, window, pots, rug, houses, trees, sky).
7. **Camera:** slow push-in, small hand-held shake, short jolt on a scare, slight tilt for unease,
   never the same framing twice in a row. Camera mix (owner, 2026-12-29): 50% from the owner's "Chudailon Ki Basti"
   analysis (face, clue, reaction, monster; hands-only and first-person shots; object close-ups), 40% from the
   reference zip (push, hand-held, shake, tilt), 10% our own ideas (finger counting, door-gap view).
8. **Look at every frame** before sending. A caption must not promise something the picture does not show.
9. **Mistakes the owner points out are not repeated.** Add each new one to this list.
10. **Emotion in every scene (owner, 2026-12-30).** A scared person looks, sounds and moves scared: brows, wide eyes,
    mouth, tears, trembling, breathing, hands to mouth, stepping back, falling. A question is asked like a question.
    Nobody stands still with a calm face. (How: ARKit face shapes = morph 14+n on Rocketbox heads; see `window.xstep`.)
11. **Camera must frighten (owner, 2026-12-30).** Not only a slow zoom: cuts every 1 to 3 s, extreme close-ups, low and
    top angles, first-person view, over the shoulder, circling, crash zoom, strong hand-held shake, tilted frame.

Mistakes already made and how they were fixed:
- Shawl front left open, sleeve drawn over it -> shawl closed, cut only where the forearm comes out.
- Backward feet looked cut in half -> whole foot turned with a smooth fade at the ankle.
- Ami's hand floated in front of Ali's face / covered his eyes -> palm solved onto the lips.
- Small boy sat on air -> low stool.

## Story telling (from the owner's video analysis, structure only, never its story or characters)
- Rule with a picture in the first 10 seconds. One signature shot (Mehar counting on her fingers).
- Short sentences, past-tense narrator plus dialogue. A new question every 40 to 60 seconds.
- Objects that return: Rabia's bangles, Ali's wooden horse, the door latch, the bite mark on Ami's palm.
- Warm light = home, blue = danger. Cuts about every 2 s in the first minute, longer holds later.
- One long silence only, before the biggest scare. End on the idea it began with.

## STRICT RULES for sound (every scene, every time)

1. Build sound from silence, one layer at a time: voice, then effects, ambience, horror music. Each layer is saved in `out/stems/` so one can be fixed alone.
2. Never slow a voice down. The video follows the voice: where a shot is longer than the line, the video plays faster there.
3. A voice may be sped up only a little (at most 1.1). If words get unclear, set `"max_speed": 1.0` on that line.
4. No empty air: silence inside a line is at most 0.18 s, between lines about 0.12 s.
5. One clean voice per character. No stacked copies, no distortion.
6. Real emotion: say it in the line's `style` (crying, whispering, roaring). Do not ask for slow speech or long pauses.
7. Horror music must be clearly heard in every scene, dipping only a little under speech.
8. Every visible action has its sound (steps, cloth, fall, door), listed on its line in `voices.json` under `sfx`.
9. Check the words of every new voice with speech-to-text before sending the video.

### Added by the owner (2027-01-02)
- A vehicle moves only along a road. Nothing (crops, houses, trees, stalls) may stand on the road ahead of or behind it.
- Village roads are kacha roads that run far away into haze; the end is not visible.
- Backgrounds must never be empty: houses, shops, people, animals, carts, trees, fields, far hills.
- To show that someone looks at feet: camera goes to the feet, then a close shot of the looker's eyes. Do not act it with a kneeling pose.

## Voices (owner rule, 2027-01-02)
- Every character has ONE voice in the whole movie: `stories/<story>/cast.json`. Never change it between scenes or videos.
- "Mehar" = grown-up Mehar telling the story; "Mehr" = child Mehar inside the scenes. Do not swap them.
- One TTS model only; never fall back to another model or reuse an old take.
