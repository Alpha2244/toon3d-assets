# Making the episode in sets (saves Claude credits)

One set per sitting: finish it, commit it, then stop. A new chat reads README.md, docs/STYLE.md, docs/PLAYBOOK.md and this file.
Script: `episode-1-v2.txt`. The change scene is the teaser at the start.

| Set | Script scenes | What happens | Status |
|---|---|---|---|
| Teaser | change scene | Abba turns into the churail | done, approved |
| 1 | 1 "دو بار", 2 "چوڑیاں" | the rule of two calls; Rabia's bangles and the footprints | choosing location |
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
