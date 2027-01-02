#!/usr/bin/env bash
# Render location pictures.  Usage: tools/locations.sh <storyboard folder> la1 la2 ...
set -euo pipefail
root=$(cd "$(dirname "$0")/.." && pwd); src=$(cd "$1" && pwd); shift
build="$root/build/loc"; rm -rf "$build"; mkdir -p "$build"
cp "$src/shawl.js" "$src/camera.js" "$src/naag.js" "$src/locshoot.mjs" "$build/"
cat "$src/story.js" "$src/locations.js" "$src/detail.js" "$src/pbr.js" "$src/room.js" "$src/open.js" "$src/part2.js" "$src/part2b.js" <(python3 "$root/tools/pick_anim.py" "$src/anim.js") > "$build/story.js"
"$root/node_modules/.bin/esbuild" "$build/story.js" --bundle --outfile="$build/story.out.js" --log-level=warning
cd "$build" && ROOT="$root" node locshoot.mjs "$@"
