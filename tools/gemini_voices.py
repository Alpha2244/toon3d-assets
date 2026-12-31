#!/usr/bin/env python3
"""Make the voices of one scene with Gemini, add background sound, and write the timing the animation uses.

    python3 tools/gemini_voices.py <scene folder>          needs GEMINI_API_KEY (and optionally _2, _3)
    python3 tools/gemini_voices.py <scene folder> --test   no key: beeps instead of voices, to test the system

Reads  <scene>/voices.json
Writes <scene>/voices/*.wav (one per line, reused next time) and <scene>/out/{mix.m4a,timeline.json,subs.ass}
"""
import base64, hashlib, io, json, os, signal, subprocess, sys, time, wave
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).parent))
from sound import SR, make

FX = {
    'none': 'anull',
    'child': 'asetrate=48000*1.07,aresample=48000,atempo=0.94',
    'demon': 'asplit[a][b];[a]asetrate=48000*0.90,aresample=48000,atempo=1.08[x];'
             '[b]asetrate=48000*0.70,aresample=48000,atempo=1.39,volume=0.55[y];'
             '[x][y]amix=inputs=2:duration=longest:normalize=0,aecho=0.8:0.7:55|140:0.35|0.2',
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
    for attempt in range(3):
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
        if attempt < 2:
            print('    waiting 40 s and trying again', flush=True)
            time.sleep(40)
    raise SystemExit('Gemini gave no audio. Last error: ' + last + '\nLines already made are saved; run again later.')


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


def main():
    scene = Path(sys.argv[1])
    test = '--test' in sys.argv
    cfg = json.loads((scene / 'voices.json').read_text(encoding='utf-8'))
    cache, out = scene / ('voices-test' if test else 'voices'), scene / 'out'
    cache.mkdir(exist_ok=True)
    out.mkdir(exist_ok=True)
    if not test and not keys():
        raise SystemExit('No GEMINI_API_KEY. See docs/VOICES.md')

    t = cfg['start']
    beats, lines, parts, asked = {}, [], [], 0
    for line in cfg['lines']:
        key, name = line['key'], line['speaker']
        voice_audio = np.zeros(0)
        if name:
            who = cfg['speakers'][name]
            text = line['text'] if cfg['language'] == 'ur' else line[cfg['language']]
            style = f"{who['note']} {line['style']}."
            tag = hashlib.sha1(json.dumps([who['voice'], style, text], ensure_ascii=False).encode()).hexdigest()[:10]
            f = cache / f'{key}-{tag}.wav'
            if not f.exists():
                print(f'making {key} ({name})', flush=True)
                if test:
                    n = int(SR * max(1.0, len(text) * .07))
                    raw = wav_bytes(.3 * np.sin(2 * np.pi * 220 * np.arange(n) / SR))
                else:
                    if asked:
                        time.sleep(21)          # free keys allow only a few requests a minute
                    asked += 1
                    raw = speak(cfg['models'], who['voice'], style, text)
                f.write_bytes(raw)
            y = decode(f.read_bytes(), FX[who['fx']])
            loud = np.where(np.abs(y) > .01)[0]
            if len(loud):
                y = y[max(0, loud[0] - 400): loud[-1] + 2000]
            voice_audio = y / (np.percentile(np.abs(y), 99.5) + 1e-9) * .6 * who['gain']
        dur = max(line['min_seconds'], len(voice_audio) / SR)
        beats[key] = [round(t, 2), round(t + dur, 2)]
        lines.append({'key': key, 'who': cfg['speakers'][name]['mouth'] if name else '', 'name': name or '',
                      't0': beats[key][0], 't1': beats[key][1], 'sub': line['subtitle'],
                      'speech_end': round(t + len(voice_audio) / SR, 2)})
        parts.append((t, voice_audio, line))
        t += dur + line['gap_after']
    total = round(t, 2)

    n = int(total * SR)
    mix = np.zeros(n)
    mouths = {m: np.zeros(n) for m in 'MBC'}
    voice_bus = np.zeros(n)

    def add(bus, y, at, gain=1.0):
        s = max(0, int(at * SR))
        e = min(n, s + len(y))
        if e > s:
            bus[s:e] += y[:e - s] * gain

    for at, y, line in parts:
        if len(y):
            add(voice_bus, y, at)
            add(mouths[cfg['speakers'][line['speaker']]['mouth']], y, at)
        for kind, off, gain in line['sfx']:
            add(voice_bus, make(kind), at + off, gain)
    for cue in cfg['cues']:
        kind, at, gain = cue[:3]
        at = when(at, beats, total)
        length = None
        if len(cue) > 3:
            end = total if cue[3] == 'all' else beats[cue[3]][0]
            length = max(.5, end - at)
        add(mix, make(kind, length), at, gain)

    # the background goes quieter while somebody is speaking
    k = int(.25 * SR)
    level = np.convolve(np.abs(voice_bus), np.ones(k) / k, 'same') if n else voice_bus
    mix *= 1 - .55 * np.clip(level / .08, 0, 1)
    mix = np.tanh((mix * .55 + voice_bus) * 1.1) * .95
    (out / 'mix.wav').write_bytes(wav_bytes(mix))
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(out / 'mix.wav'), '-c:a', 'aac', '-b:a', '160k',
                    str(out / 'mix.m4a')], check=True)
    (out / 'mix.wav').unlink()

    frame = SR // 15
    env = {m: [round(float(min(1, np.abs(v[i * frame:(i + 1) * frame]).max(initial=0))), 3)
               for i in range(int(total * 15))] for m, v in mouths.items()}
    (out / 'timeline.json').write_text(json.dumps(
        {'dur': total, 'change': beats['turn'][0] if 'turn' in beats else 0, 'beats': beats, 'lines': lines, 'env': env},
        ensure_ascii=False), encoding='utf-8')

    stamp = lambda s: '%d:%02d:%05.2f' % (s // 3600, s % 3600 // 60, s % 60)
    colour = {'M': '&H00FFFFFF', 'B': '&H0070D0FF', 'C': '&H006BFF9D'}
    ass = ['[Script Info]', 'ScriptType: v4.00+', 'PlayResX: 1280', 'PlayResY: 720', '[V4+ Styles]',
           'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, '
           'Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, '
           'MarginR, MarginV, Encoding',
           'Style: D,DejaVu Sans,34,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,1,0,0,0,100,100,0,0,1,3,1,2,80,80,38,1',
           '[Events]', 'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text']
    for i, l in enumerate(lines):
        if l['sub']:
            later = [x['t0'] for x in lines[i + 1:] if x['sub']]
            end = min([l['speech_end'] + .5] + later[:1])      # one subtitle at a time
            ass.append('Dialogue: 0,%s,%s,D,,0,0,0,,{\\c%s}%s: {\\c&H00FFFFFF}%s'
                       % (stamp(l['t0']), stamp(end), colour[l['who']], l['name'], l['sub']))
    (out / 'subs.ass').write_text('\n'.join(ass) + '\n', encoding='utf-8')
    print(f'done: {total} s, {asked} requests to Gemini', flush=True)


main()
