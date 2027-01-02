#!/usr/bin/env bash
# Render a set to video.  tools/render_set.sh <scene folder> [shots [u] | first last | mux]
set -euo pipefail
root=$(cd "$(dirname "$0")/.." && pwd); scene=$(cd "$1" && pwd); src="$scene/../storyboard"; b="$root/build/set"; shift
mkdir -p "$b"
cp "$src/"{shawl.js,camera.js,naag.js,render_set.mjs} "$root/engine/"{shots.js,emotions.js} "$b/"
cp "$scene/out/timeline.json" "$scene/out/subs.ass" "$b/"
cat "$src/story.js" "$src/locations.js" "$src/detail.js" "$src/pbr.js" "$src/room.js" "$src/open.js" "$src/anim.js" $([ -f "$scene/anim.js" ] && echo "$src/part2.js") $([ -f "$scene/uses-boards" ] && echo "$src/part2b.js") $([ -f "$scene/anim.js" ] && echo "$scene/anim.js") > "$b/story.js"
ffmpeg -y -v error -i "$scene/out/stems/1_voice.m4a" -ac 1 -ar 15000 -f f32le "$b/voice.raw"
"$root/node_modules/.bin/esbuild" "$b/story.js" --bundle --outfile="$b/story.out.js" --log-level=warning
cd "$b"
if [ "${1:-}" = mux ]; then
  ffmpeg -y -v error -framerate 15 -i fr/%04d.jpg -i "$scene/out/mix.m4a" -vf ass=subs.ass -c:v libx264 -pix_fmt yuv420p -crf 22 -c:a aac -b:a 160k -shortest -movflags +faststart "$scene/out/video.mp4"
  echo "video: $scene/out/video.mp4"
else ROOT="$root" node render_set.mjs "$@"; fi
