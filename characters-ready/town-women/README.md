# Town women (dressed characters)
town-women.html: heroine (green eyes, yellow dress + veil) and citizens green / purple / brown.
town.js = makeWoman(): fits any dress model onto the girl skeleton (skin weights copied), blink/talk/smile,
actions idle walk wave talk look scared turn. town.mjs = the cast (height `scale`, width `build`, dress `fit`, colours).
Build: esbuild town.js --bundle --minify --outfile=town.out.js && node town.mjs
The red-frock woman (../main-girl) is now a CITIZEN, not the heroine.
All models CC BY (dresses, assets/CREDITS.md); girl CC BY-SA 4.0 (../green-eyes-girl).
