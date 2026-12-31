# Playbook: how the approved scene was made (use for every new scene)

The owner approved `stories/ulte-paon-wale-abba/change-scene/abba-to-churail-v3.mp4` (2026-12-31): "copy it all".
Code to reuse: `engine/shots.js` (camera), `engine/emotions.js` (faces). Sound and timing: `docs/VOICES.md`.
The full original is in `storyboard/story.js` (`xsetup`, `xstep`). Characters stay the same in every scene.

## Camera
- New shot on every new thought: about every 1 to 3 seconds. A shot over 3.2 s gets an extra cut by itself.
- Never only a slow zoom. Each shot has a push, a tilt (roll) and hand shake; the more fear, the more shake.

| When | Shot in `SHOTS` |
|---|---|
| A scared line starts | `face` |
| She understands something | `eyes` (crash zoom) |
| Showing who she faces | `shoulder` |
| Villain turns cruel | `lowSmile`, `closeEvil` |
| Shouting | `scream` |
| One quiet deadly word | `whisper`, then `terrified` |
| Monster rises | `monsterLow` |
| Last moment | `final` |

Also used: the victim's own eyes (camera just in front of her head, looking at the monster), a shot from the
ceiling (alone, no help), a low shot at the feet tilting up, and a circle around a transformation.

## Emotion and motion, on time
- Times come from the voice (`timeline.json` beats), never typed as fixed seconds.
- A reaction starts just after what causes it (0.1 to 0.4 s). Eyes first, then head, then body, then hands.
- Face: `mix({fear, panic, cry, ...}, talk)`. Emotion builds up and does not reset between shots.
- Body when scared: faster breathing, small trembling, leaning away, step back, stumble, fall, drag back.
- Hands: to the mouth (shock), to the chest (fear), out in front (pushing away), by the face (shield).
- Villain: too calm first, smile grows, head tilts slowly, then sudden jerks.
- Room: lamps flicker and turn colour, lightning on big moments, smoke and sparks on a change.
- Light the face the camera is on.
