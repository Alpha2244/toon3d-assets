#!/usr/bin/env python3
"""How far the background is under the voices, line by line.  tools/check_mix.py <scene folder>"""
import json, subprocess, sys
import numpy as np
scene = sys.argv[1]
def load(n):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{scene}/out/stems/{n}.m4a', '-af', 'highpass=f=200', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)
v = load('1_voice'); bg = sum(load(n)[:len(v)] for n in ('2_sfx', '3_ambience', '4_music'))
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
for l in json.load(open(f'{scene}/out/timeline.json'))['lines']:
    a, b = int(l['t0'] * 16000), int(l['t1'] * 16000)
    x = v[a:b]; on = np.abs(x) > .02
    if on.any():
        print(f"{l['key']:6s} {l['t0']:6.2f}s  voice {db(x[on]):6.1f}  background {db(bg[a:b][on]):6.1f}  gap {db(x[on]) - db(bg[a:b][on]):5.1f} dB")
