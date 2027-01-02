#!/usr/bin/env python3
"""Print the scenery helpers (trees, crows, drag marks) of anim.js, for board pictures."""
import re, sys
s = open(sys.argv[1]).read()
def block(a, b):
    i = s.index(a)
    return s[i:s.index(b, i + len(a))]
out = [block('const LEAF=', '// trees beside'), block('function crows', '\n}') + '\n}\n' if False else '', block('function drag(', "// ---------- Mehar's room")]
i = s.index('function crows'); m = re.compile(r'^(function |const |let |// |Object\.)', re.M).search(s, i + 10)
out.append(s[i:m.start()])
if not re.search(r'\bTICK\s*=', ''.join(open(sys.argv[1].replace('anim.js', f)).read() for f in ('story.js', 'detail.js', 'room.js'))):
    out.insert(0, 'const TICK=[];\n')
out.insert(0, 'const lerp=(a,b,t)=>a+(b-a)*t;\n')
print('\n'.join(out))
