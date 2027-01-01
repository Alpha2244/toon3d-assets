# Making the episode in sets (saves Claude credits)

One set per sitting: finish it, commit it, then stop. A new chat reads README.md, docs/STYLE.md, docs/PLAYBOOK.md and this file.
Script: `episode-1-v2.txt`. The change scene is the teaser at the start.

| Set | Script scenes | What happens | Status |
|---|---|---|---|
| Teaser | change scene | Abba turns into the churail | done, approved |
| 1 | 1 "دو بار", 2 "چوڑیاں" | the rule of two calls; Rabia's bangles and the footprints | location A chosen; storyboard `sets/set-1/board-page-*.png` waiting for owner |
| 2 | 3 "وعدہ" | Ami locks the door; the mark on her palm | |
| 3 | 4 "پہلی پکار" | first call, Ami's hand on Ali's mouth, scratch | |
| 4 | 5 "تین آوازیں", 6 "پاؤں" | Abba comes in; the backward feet | |
| 5 | 7 "دوسرے ابا" | the second Abba outside | |
| 6 | 8 "دو امیاں" | two Amis, ending | |

Set 1 location pictures: `sets/set-1/` (A lane, B courtyard, C fields). Code: `storyboard/locations.js`,
render with `tools/locations.sh stories/ulte-paon-wale-abba/storyboard la1 la2 lb1 lb2 lc1 lc2`.

Detail pass (`storyboard/detail.js`): painted sky, glow, colour grade, wet ground, pebbles, grass, straw, mist,
thatch, wires, village things. Repo models used (CC BY, put credits in the video description):
slum village by 00amza (far skyline), market stall by Uğur Yakışık, wooden gate by adam127, old bridge by NoodlePoodle.

Set 1 storyboard: `storyboard/room.js` (Rabia's room, carved palang, razai cloth simulation, panels r1 to r7; panel 1 is `la1`).
Render: `tools/locations.sh stories/ulte-paon-wale-abba/storyboard r1 r2 r3 r4 r5 r6 r7 la1`.
Lesson: Rocketbox thighs hang on the `Spine` bone, so lean the spine BEFORE posing the legs, or the legs float.

## Set 1 storyboard (new, waiting for OK)
- `sets/set-1/board-page-1..4.png`: 15 panels from the start of the video, in story order.
- Logic rules: the chudail cannot open a door; she calls in a loved one's voice. No shoes in bed.
- Rebuild: render the panels with `tools/locations.sh <storyboard dir> <ids>`, then `python3 tools/board_set1.py` (ids are listed there).
- Still weak: panel 5 (chudail body shape), 12 (she floats while dragging), 15 (Ami's hand short of the kundi).

## Set 1 video (made 2027-01-01, waiting for owner's check)
- `set-1/out/video.mp4` (70 s). Voices and timing: `set-1/voices.json`. Shots: `storyboard/anim.js` (`SH`, `CUTS`).
- Make voices with the "Make voices and video" workflow (scene `.../set-1`, video off), then
  `tools/render_set.sh stories/ulte-paon-wale-abba/set-1 0 5000` and `... mux`. `... shots` renders one test frame per shot.
- Owner's rules: rain must fall (never drops hanging in the air); trees beside houses and far away;
  the chudail has no feet, so show drag marks, not footprints; show Rabia's scene big.
