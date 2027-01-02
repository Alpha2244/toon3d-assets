#!/usr/bin/env python3
"""Make the voices of one scene with Gemini, add background sound, and write the timing the animation uses.

    python3 tools/gemini_voices.py <scene folder>          needs GEMINI_API_KEY (and optionally _2, _3)
    python3 tools/gemini_voices.py <scene folder> --test   no key: beeps instead of voices, to test the system

Reads  <scene>/voices.json
Writes <scene>/voices/*.wav (one per line, reused next time) and <scene>/out/{mix.m4a,timeline.json,subs.ass}
"""
import base64, hashlib, io, json, os, re, signal, subprocess, sys, time, wave
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).parent))
from sound import SR, make, score

# one clean voice each: no stacked copies, no distortion
FX = {
    'none': 'highpass=f=70',
    # story teller: a little deeper, with a cold room around the voice
    'narrator': 'highpass=f=130,asetrate=48000*0.94,aresample=48000,atempo=1.064,equalizer=f=2800:t=q:w=1:g=6,acompressor=threshold=0.08:ratio=3:attack=5:release=80:makeup=2,aecho=0.9:0.85:60|140:0.14|0.07',
    # a call from somewhere it should not be
    'ghost': 'highpass=f=90,asetrate=48000*0.95,aresample=48000,atempo=1.053,aecho=0.8:0.8:180|420:0.45|0.28',
    # a little child
    'child': 'highpass=f=120,asetrate=48000*1.14,aresample=48000,atempo=0.877',
    'demon': 'highpass=f=60,asetrate=48000*0.92,aresample=48000,atempo=1.087,aecho=0.85:0.75:38:0.22',
}


def decode(data: bytes, af='anull'):
    """Any audio bytes -> mono float samples at 48 kHz, through an ffmpeg filter."""
    graph = f'[0:a]aresample=48000,{af}[o]'
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'pipe:0', '-filter_complex', graph, '-map', '[o]',
                        '-ac', '1', '-ar', str(SR), '-f', 'f32le', 'pipe:1'], input=data, capture_output=True, check=True)
    return np.frombuffer(p.stdout, np.float32).astype(np.float64)


def wav_bytes(y):
    b = io.BytesIO()
    with wave.open(b, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(y, -1, 1) * 32767).astype('<i2').tobytes())
    return b.getvalue()


def keys():
    names = ['GEMINI_API_KEY'] + [f'GEMINI_API_KEY_{i}' for i in range(2, 10)]
    return [os.environ[n].strip() for n in names if os.environ.get(n, '').strip()]


def _stuck(*_):
    raise TimeoutError('no answer in 90 s')


def speak(models, voice, style, text):
    """One line from Gemini. Tries every key and model; waits when the per-minute limit is hit."""
    from google import genai
    last = ''
    for attempt in range(6):
        for model in models:
            for n, key in enumerate(keys(), 1):
                try:
                    # v1beta: the voice models are not on v1. The client must stay referenced until the answer is back.
                    client = genai.Client(api_key=key, http_options={'api_version': 'v1beta', 'timeout': 90_000})
                    signal.signal(signal.SIGALRM, _stuck)
                    signal.alarm(90)                  # one request once hung for an hour
                    r = client.interactions.create(
                        model=model,
                        input=[{'type': 'user_input', 'content': [{'type': 'text', 'text': text,
                                'annotations': [{'type': 'speech_metadata', 'style': style}]}]}],
                        response_format={'type': 'audio'},
                        generation_config={'speech_config': [{'voice': voice}]})
                    signal.alarm(0)
                    audio = [c for s in r.steps if s.type == 'model_output' for c in s.content if c.type == 'audio']
                    if not audio:
                        raise RuntimeError('no audio in the answer')
                    return base64.b64decode(audio[-1].data)
                except Exception as e:
                    signal.alarm(0)
                    last = f'{type(e).__name__}: {str(e)[:300]}'
                    for k in keys():
                        last = last.replace(k, '***')
                    print(f'    key {n}, {model}: {last}', flush=True)
        if attempt < 5:
            print('    waiting 40 s and trying again', flush=True)
            time.sleep(40)
    raise SystemExit('Gemini gave no audio. Last error: ' + last + '\nLines already made are saved; run again later.')


def tighten(y, max_pause):
    """Cut the silence before and after, and shorten every pause inside the line to max_pause seconds."""
    hop = int(SR * .02)
    rms = np.array([np.sqrt(np.mean(y[i:i + hop] ** 2)) for i in range(0, len(y) - hop, hop)])
    if not len(rms):
        return y
    loud = rms > max(.006, np.percentile(rms, 95) * .06)
    keep = loud.copy()                          # plus 60 ms before and 120 ms after, so soft word endings survive
    for i in np.where(loud)[0]:
        keep[max(0, i - 3): i + 7] = True
    runs, i = [], 0
    while i < len(keep):
        if keep[i]:
            j = i
            while j < len(keep) and keep[j]:
                j += 1
            runs.append((i * hop, min(len(y), j * hop)))
            i = j
        else:
            i += 1
    out, ramp, last = [], int(.012 * SR), None
    for a, b in runs:
        seg = y[a:b].copy()
        r = min(ramp, len(seg) // 2)
        seg[:r] *= np.linspace(0, 1, r)
        seg[len(seg) - r:] *= np.linspace(1, 0, r)
        if last is not None:
            out.append(np.zeros(int(min((a - last) / SR, max_pause) * SR)))
        out.append(seg)
        last = b
    return np.concatenate(out) if out else y


def when(spec, beats, total):
    """'saw', 'saw.end', 'turn+0.3', 'face-0.5' or a number -> seconds."""
    if isinstance(spec, (int, float)):
        return float(spec)
    off = 0.0
    for sign in '+-':
        if sign in spec:
            spec, v = spec.split(sign)
            off = float(sign + v)
    key, _, part = spec.partition('.')
    return beats[key][1 if part == 'end' else 0] + off


def stem(path, y):
    wav = path.with_suffix('.wav')
    wav.write_bytes(wav_bytes(y))
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(wav), '-c:a', 'aac', '-b:a', '160k', str(path)], check=True)
    wav.unlink()


def main():
    scene = Path(sys.argv[1])
    test = '--test' in sys.argv
    cfg = json.loads((scene / 'voices.json').read_text(encoding='utf-8'))
    ver = None
    if (scene.parent / 'cast.json').exists():      # one voice per character, the same in every scene
        cast = json.loads((scene.parent / 'cast.json').read_text(encoding='utf-8'))
        cfg['models'], ver = cast['models'], cast['version']
        for n_, s_ in cfg['speakers'].items():
            if n_ not in cast['speakers']:
                raise SystemExit(f'{n_} has no voice in cast.json')
            cfg['speakers'][n_] = {**s_, **cast['speakers'][n_]}
    cache, out = scene / ('voices-test' if test else 'voices'), scene / 'out'
    cache.mkdir(exist_ok=True)
    (out / 'stems').mkdir(parents=True, exist_ok=True)

    # 1. voices, one line at a time. The video is fitted to them, never the other way round.
    t = cfg['lead_in']
    beats, lines, parts, asked, stopped = {}, [], [], 0, not keys()
    for line in cfg['lines']:
        key, name = line['key'], line['speaker']
        y, speed = np.zeros(0), 1.0
        if name:
            who = cfg['speakers'][name]
            text = line['text'] if cfg['language'] == 'ur' else line[cfg['language']]
            style = f"{who['note']} {line['style']}."
            tag = hashlib.sha1(json.dumps([who['voice'], style, text] + ([ver, cfg['models']] if ver else []), ensure_ascii=False).encode()).hexdigest()[:10]
            f = cache / f'{key}-{tag}.wav'
            old = [p for p in cache.glob(f'{key}-*.wav') if p != f]
            if test and not f.exists():
                n = int(SR * max(1.0, len(text) * .07))
                f.write_bytes(wav_bytes(.3 * np.sin(2 * np.pi * 220 * np.arange(n) / SR)))
            if not f.exists() and not stopped:
                print(f'making {key} ({name})', flush=True)
                if asked:
                    time.sleep(21)          # free keys allow only a few requests a minute
                asked += 1
                try:
                    f.write_bytes(speak(cfg['models'], who['voice'], style, text))
                except SystemExit as e:
                    print(e, flush=True)
                    stopped = True          # the limit is used up: do not keep asking
            if f.exists():
                for p in old:
                    p.unlink()
            elif old and not ver:      # with a cast, never mix in an old take
                print(f'KEPT THE OLD TAKE for {key}', flush=True)
                f = old[0]
            else:
                raise SystemExit(f'No voice for line {key}. Run again later.')
            y = tighten(decode(f.read_bytes(), FX[who['fx']]), cfg['max_pause'])
            words = len([w for w in text.split() if not w.startswith('<')])
            want = max(.7, words / who['words_per_second'])
            speed = float(np.clip(len(y) / SR / want, 1.0, line.get('max_speed', cfg['max_speed'])))   # only ever faster
            if speed > 1.02:
                y = decode(wav_bytes(y), f'atempo={speed:.3f}')
            speaking = y[np.abs(y) > .02]
            y = y * (.16 / (np.sqrt(np.mean(speaking ** 2)) + 1e-9))            # every line equally loud
            y = np.clip(y, -.97, .97)
        dur = max(len(y) / SR, line.get('min_seconds', 0)) if name else line['seconds']
        beats[key] = [round(t, 3), round(t + dur, 3)]
        lines.append({'key': key, 'name': name or '', 'who': cfg['speakers'][name]['mouth'] if name else '',
                      't0': beats[key][0], 't1': beats[key][1], 'sub': line['subtitle'], 'speed': round(speed, 2)})
        parts.append((t, y, line))
        t += dur + line['gap']
    total = round(t - cfg['lines'][-1]['gap'] + cfg['tail'], 3)

    # 2. time warp: output second <-> design second (the timing the animation was made with)
    ko, kd = [0.0], [0.0]
    for line in cfg['lines']:
        ko += beats[line['key']]
        kd += line['design']
    ko.append(total)
    kd.append(cfg['design_duration'])
    design = {line['key']: line['design'] for line in cfg['lines']}
    to_out = lambda d: float(np.interp(d, kd, ko))

    n = int(total * SR)
    layer = {k: np.zeros(n) for k in ('voice', 'sfx', 'ambience', 'music')}
    mouths = {m: np.zeros(n) for m in 'MBC'}

    def add(bus, y, at, gain=1.0):
        s = max(0, int(at * SR))
        e = min(n, s + len(y))
        if e > s:
            bus[s:e] += y[:e - s] * gain

    for at, y, line in parts:
        if len(y):
            add(layer['voice'], y, at)
            add(mouths[cfg['speakers'][line['speaker']]['mouth']], y, at)
        for kind, spec, gain in line['sfx']:            # what is seen: design time
            add(layer['sfx'], make(kind), to_out(when(spec, design, cfg['design_duration'])), gain)
    for bus, cues in cfg['cues'].items():
        for cue in cues:
            kind, spec, gain = cue[:3]
            at = when(spec, beats, total)
            length = None
            if len(cue) > 3:
                length = max(.5, (total if cue[3] == 'all' else beats[cue[3]][0]) - at)
            sound = score(length, beats.get('turn', [at])[0] - at) if kind == 'score' else make(kind, length)
            add(layer[bus], sound, at, gain)

    # 3. levels: each layer to its own loudness, music and rain dip a little under speech
    def level(y, rms_db):
        loud = y[np.abs(y) > 1e-4]
        return y * (10 ** (rms_db / 20) / np.sqrt(np.mean(loud ** 2))) if len(loud) else y

    loud = cfg.get('loudness', {})
    layer['music'] = level(layer['music'], loud.get('music', -21))
    layer['ambience'] = level(layer['ambience'], loud.get('ambience', -31))
    layer['sfx'] = layer['sfx'] * loud.get('sfx', .6)
    k = int(.2 * SR)
    talk = np.clip(np.convolve(np.abs(layer['voice']), np.ones(k) / k, 'same') / .06, 0, 1)
    layer['music'] *= 1 - loud.get('duck', .45) * talk
    layer['ambience'] *= 1 - .35 * talk
    layer['sfx'] *= 1 - loud.get('duck_sfx', .2) * talk
    mix = np.zeros(n)
    for i, name in enumerate(('voice', 'sfx', 'ambience', 'music'), 1):
        layer[name] *= cfg['layers'][name]
        stem(out / 'stems' / f'{i}_{name}.m4a', layer[name])
        mix += layer[name]
    wav = out / 'mix.wav'
    wav.write_bytes(wav_bytes(mix / max(1.0, np.abs(mix).max() / 1.8)))
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(wav), '-af', 'alimiter=limit=0.95:level=false',
                    '-c:a', 'aac', '-b:a', '192k', str(out / 'mix.m4a')], check=True)
    wav.unlink()

    # 4. timing for the animation (design seconds) and subtitles (output seconds)
    fps = 15
    grid = np.interp(np.arange(int(cfg['design_duration'] * fps) + 1) / fps, kd, ko)
    env = {}
    for m, v in mouths.items():
        env[m] = [round(float(min(1, np.abs(v[int(o * SR):int(o * SR) + SR // fps]).max(initial=0))), 3) for o in grid]
    (out / 'timeline.json').write_text(json.dumps(
        {'dur': cfg['design_duration'], 'out_dur': total, 'warp': [ko, kd], 'change': design.get('turn', [0])[0],
         'beats': design, 'lines': lines, 'env': env}, ensure_ascii=False), encoding='utf-8')

    stamp = lambda s: '%d:%02d:%05.2f' % (s // 3600, s % 3600 // 60, s % 60)
    colour = {'M': '&H00FFFFFF', 'B': '&H0070D0FF', 'C': '&H006BFF9D'}
    ass = ['[Script Info]', 'ScriptType: v4.00+', 'PlayResX: 1280', 'PlayResY: 720', '[V4+ Styles]',
           'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, '
           'Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, '
           'MarginR, MarginV, Encoding',
           'Style: D,DejaVu Sans,34,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,1,0,0,0,100,100,0,0,1,3,1,2,80,80,38,1',
           '[Events]', 'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text']
    said = [l for l in lines if l['sub']]
    for i, l in enumerate(said):
        end = min([l['t1'] + .3] + [x['t0'] for x in said[i + 1:i + 2]])
        ass.append('Dialogue: 0,%s,%s,D,,0,0,0,,{\\c%s}%s: {\\c&H00FFFFFF}%s'
                   % (stamp(l['t0']), stamp(end), colour[l['who']], cfg['speakers'].get(l['name'], {}).get('label', l['name']), re.sub(r'<[^>]*>\s*', '', l['sub'])))
    (out / 'subs.ass').write_text('\n'.join(ass) + '\n', encoding='utf-8')
    for l in lines:
        d = design[l['key']]
        print(f"  {l['key']:5s} {l['t1'] - l['t0']:5.2f} s   video speed x{(d[1] - d[0]) / (l['t1'] - l['t0']):.2f}"
              f"   voice x{l['speed']}")
    print(f'done: {total} s, {asked} requests to Gemini', flush=True)


main()
