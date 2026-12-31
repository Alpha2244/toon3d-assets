#!/usr/bin/env bash
# Render the change scene with the voices in <scene>/out.  Usage: tools/render.sh <scene folder> [first last frame]
set -euo pipefail
root=$(cd "$(dirname "$0")/.." && pwd)
scene=$(cd "$1" && pwd)
build="$root/build/scene"
rm -rf "$build" && mkdir -p "$build"
cp "$scene/../storyboard/"{story.js,naag.js,shawl.js,camera.js} "$build/"
cp "$scene/xf.mjs" "$build/"
cp "$scene/out/timeline.json" "$scene/out/subs.ass" "$build/"
cp "$root/characters-ready/people/"Male_Adult_15.glb "$root/characters-ready/people/"Female_Child_02.glb "$build/"
cp "$root"/assets/unsorted/crawling-mutated-human-*/model.glb "$build/crawler.glb"
"$root/node_modules/.bin/esbuild" "$build/story.js" --bundle --outfile="$build/story.out.js" --log-level=warning
cd "$build"
total=$(node -e "console.log(Math.floor(require('./timeline.json').out_dur*15))")
node xf.mjs "${2:-0}" "${3:-$total}"
if [ -z "${2:-}" ]; then
  ffmpeg -y -v error -framerate 15 -i xfr/%04d.jpg -i "$scene/out/mix.m4a" -vf ass=subs.ass \
    -c:v libx264 -pix_fmt yuv420p -crf 23 -c:a aac -b:a 160k -shortest -movflags +faststart "$scene/out/video.mp4"
  echo "video: $scene/out/video.mp4"
fi
