#!/bin/bash
# Render whole scenes in small chunks (each chunk = fresh browser, memory is small).  tools/render_all.sh <scene>...
cd "$(dirname "$0")/.."
for sc in "$@"; do
  rm -rf build/set
  n=$(python3 -c "import json,math;print(math.ceil(json.load(open('$sc/out/timeline.json'))['out_dur']*15))")
  a=0
  while [ $a -lt $n ]; do
    for try in 1 2 3; do timeout 600 tools/render_set.sh "$sc" $a $((a+60)) >>build/render.log 2>&1 && break; done
    a=$((a+60)); echo "$sc $a/$n"
  done
  tools/render_set.sh "$sc" mux >>build/render.log 2>&1
  echo "DONE $sc frames=$(ls build/set/fr | wc -l)/$n"
done
