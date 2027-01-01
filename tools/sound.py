"""Background sound and effects made from noise and tones, so no sound files are needed."""
import numpy as np
SR = 48000
rng = np.random.default_rng(7)


def T(d):
    return np.arange(int(d * SR)) / SR


def noise(d, lo, hi):
    n = int(d * SR)
    f = np.fft.rfft(rng.standard_normal(n))
    hz = np.fft.rfftfreq(n, 1 / SR)
    f *= 1 / (1 + (lo / np.maximum(hz, 1)) ** 4) / (1 + (hz / hi) ** 4)
    y = np.fft.irfft(f, n)
    return y / (np.abs(y).max() + 1e-9)


def fade(y, a=.02, r=.1):
    a, r = min(int(a * SR), len(y)), min(int(r * SR), len(y))
    if a:
        y[:a] *= np.linspace(0, 1, a)
    if r:
        y[-r:] *= np.linspace(1, 0, r)
    return y


def hit(f, d, decay):
    t = T(d)
    return np.sin(2 * np.pi * np.cumsum(f * np.exp(-t * 2.5)) / SR) * np.exp(-t * decay)


def echo(y, d=.09, k=.45, n=4):
    out = np.r_[y, np.zeros(int(d * n * SR))]
    for i in range(1, n + 1):
        s = int(d * i * SR)
        out[s:s + len(y)] += y * k ** i
    return out


def make(kind, d=None):
    if kind == 'rain':
        return fade(noise(d, 900, 7000) * .22 + noise(d, 150, 900) * .08, 1.5, 1.5)
    if kind == 'wind':
        t = T(d)
        return fade(noise(d, 90, 500) * (.5 + .5 * np.sin(2 * np.pi * .13 * t + 1) * np.sin(2 * np.pi * .071 * t)) * .4, 2, 2)
    if kind == 'drone':
        t = T(d)
        y = sum(np.sin(2 * np.pi * f * t + i) for i, f in enumerate((43.6, 46.2, 87.3, 130.0)))
        return fade(y * .07 * np.linspace(.6, 1.3, len(t)), 3, 1)
    if kind == 'heart':
        d = d or 4
        y = np.zeros(int(d * SR))
        at, gap = 0.0, 1.0
        while at < d - .5:
            for off, g in ((0, .9), (.22, .6)):
                b = hit(75, .25, 16) * g
                s = int((at + off) * SR)
                y[s:s + len(b)] += b[:len(y) - s]
            at += gap
            gap = max(.55, gap * .96)
        return y * .7
    if kind == 'thunder':
        t = T(3.0)
        return fade((noise(3.0, 25, 320) * np.exp(-t * 1.3) + noise(3.0, 800, 6000) * np.exp(-t * 14) * .5) * .9, .005, .5)
    if kind == 'boom':
        return fade(echo(hit(90, 1.6, 2.6) + noise(1.6, 30, 200) * np.exp(-T(1.6) * 5) * .6) * .9, .004, .4)
    if kind == 'riser':
        d = d or 3
        t = T(d)
        f = 120 * (8 ** (t / d))
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) + np.sin(2 * np.pi * np.cumsum(f * 1.06) / SR) + noise(d, 500, 5000)
        return fade(y * (t / d) ** 2 * .25, .1, .03)
    if kind == 'sting':
        t = T(1.3)
        y = sum(((t * f * (1 + .004 * np.sin(2 * np.pi * 6 * t))) % 1 - .5) for f in (622, 659, 932, 988, 1319))
        return fade(y * np.exp(-t * 2.4) * .25, .004, .2)
    if kind == 'creak':
        t = T(1.4)
        f = 260 + 120 * np.sin(2 * np.pi * .9 * t) + 30 * noise(1.4, 3, 20)
        y = ((np.cumsum(f) / SR) % 1 - .5) * (.5 + .5 * np.sign(np.sin(2 * np.pi * np.cumsum(28 + 25 * t) / SR)))
        return fade(y * .35, .1, .2)
    if kind == 'knock':
        y = np.zeros(int(1.4 * SR))
        for at in (0, .42, .84):
            b = hit(190, .22, 26) + noise(.22, 300, 2500) * np.exp(-T(.22) * 45) * .5
            s = int(at * SR)
            y[s:s + len(b)] += b
        return echo(y * .7, .07, .35)
    if kind == 'crack':
        y = noise(.5, 700, 9000) * np.exp(-T(.5) * 18)
        for at in rng.uniform(0, .35, 12):
            s = int(at * SR)
            y[s:s + 500] += rng.standard_normal(min(500, len(y) - s)) * .3
        return fade(y * .6, .001, .05)
    if kind == 'growl':
        t = T(2.2)
        y = ((t * (52 + 9 * np.sin(2 * np.pi * 1.3 * t))) % 1 - .5) * (.6 + .4 * np.sin(2 * np.pi * 31 * t))
        return fade(echo(y * .8 + noise(2.2, 60, 600) * .4) * .6, .35, .6)
    if kind == 'whisper':
        t = T(2.5)
        return fade(noise(2.5, 1800, 6500) * np.abs(np.sin(2 * np.pi * 3.3 * t) * np.sin(2 * np.pi * .9 * t)) * .3, .4, .4)
    if kind == 'payal':
        y = np.zeros(int(2.0 * SR))
        for at in (0, .09, .55, .66, 1.15, 1.22):
            t = T(.5)
            b = sum(np.sin(2 * np.pi * f * t) for f in rng.uniform(3200, 7600, 6)) * np.exp(-t * 14) * .06
            s = int(at * SR)
            y[s:s + len(b)] += b[:len(y) - s]
        return y
    if kind in ('breath', 'gasp'):
        d = .5 if kind == 'gasp' else 1.6
        u = T(d) / d
        env = u ** 1.6 * (1 - u) ** .3 if kind == 'gasp' else np.sin(np.pi * u) ** 2
        y = noise(d, 700, 3800) * env
        return y / (np.abs(y).max() + 1e-9) * .3
    if kind == 'scream':
        d = 1.3
        t = T(d)
        f = np.interp(t / d, [0, .12, .6, 1], [500, 930, 860, 520]) * (1 + .045 * np.sin(2 * np.pi * 9 * t) + .02 * noise(d, 1, 30))
        src = 2 * ((np.cumsum(f) / SR) % 1) - 1 + .45 * rng.standard_normal(len(t))
        spec = np.fft.rfft(src)
        hz = np.fft.rfftfreq(len(src), 1 / SR)
        shape = sum(g * np.exp(-((hz - c) / w) ** 2) for c, w, g in ((1050, 220, 1), (1500, 260, .8), (3100, 450, .55)))
        y = np.fft.irfft(spec * shape, len(src))
        return echo(fade(y / np.abs(y).max() * .7, .05, .25), .045, .3, 3)
    if kind == 'step':
        y = noise(.22, 60, 900) * np.exp(-T(.22) * 26) + hit(110, .22, 30) * .8
        return fade(y * .5, .002, .03)
    if kind == 'thud':
        return fade(echo(hit(70, .5, 11) + noise(.5, 40, 600) * np.exp(-T(.5) * 14), .06, .3, 3) * .8, .002, .1)
    if kind == 'cloth':
        u = T(.6) / .6
        return noise(.6, 1200, 6000) * np.sin(np.pi * u) ** 2 * (.6 + .4 * np.sin(2 * np.pi * 9 * u)) * .22
    if kind == 'whoosh':
        u = T(.7) / .7
        return (noise(.7, 200, 1500) * (1 - u) + noise(.7, 1500, 8000) * u) * np.sin(np.pi * u ** 1.6) * .6
    if kind == 'dread':          # horror bed that a phone speaker can really play (most of it above 200 Hz)
        d = d or 6
        t = T(d)
        tone = lambda f, w, r: np.sin(2 * np.pi * np.cumsum(f * (1 + w * np.sin(2 * np.pi * r * t))) / SR)
        low = sum(tone(f, .006, .31 + i * .07) for i, f in enumerate((220, 233.1, 329.6, 349.2)))
        low *= .6 + .4 * np.sin(2 * np.pi * 1.35 * t) ** 2
        high = sum(tone(f, .012, 5.3 + i) for i, f in enumerate((1244.5, 1318.5, 1864.7))) * (.5 + .5 * np.sin(2 * np.pi * .19 * t - 1.2))
        y = low * .16 + high * .045 + noise(d, 250, 900) * (.5 + .5 * np.sin(2 * np.pi * .23 * t)) * .25
        for at in np.arange(1.1, d - 1.6, 2.7):          # a far metal blow now and then
            b = sum(np.sin(2 * np.pi * f * T(1.5)) for f in (311, 466, 740, 1109)) * np.exp(-T(1.5) * 3.2) * .12
            s = int(at * SR)
            y[s:s + len(b)] += b[:len(y) - s]
        return fade(y * .8, .6, .6)
    if kind == 'moan':           # a woman-like wail far away
        t = T(3.2)
        f = np.interp(t / 3.2, [0, .35, .7, 1], [310, 520, 470, 250]) * (1 + .025 * np.sin(2 * np.pi * 5.5 * t))
        src = 2 * ((np.cumsum(f) / SR) % 1) - 1 + .3 * rng.standard_normal(len(t))
        spec = np.fft.rfft(src)
        hz = np.fft.rfftfreq(len(src), 1 / SR)
        spec *= sum(g * np.exp(-((hz - c) / w) ** 2) for c, w, g in ((600, 160, 1), (1100, 200, .6), (2600, 400, .25)))
        y = np.fft.irfft(spec, len(src))
        return echo(fade(y / np.abs(y).max() * .5, .6, .9), .23, .5, 4)
    if kind == 'whispers':       # many voices hissing around the listener
        t = T(3.0)
        y = sum(noise(3.0, lo, lo * 2.2) * np.maximum(0, np.sin(2 * np.pi * r * t + p)) ** 3
                for lo, r, p in ((900, 3.7, 0), (1500, 2.9, 2), (2300, 4.6, 4)))
        return echo(fade(y * .22, .3, .6), .17, .45, 3)
    if kind == 'scratch':        # claws on a wooden door
        y = np.zeros(int(1.8 * SR))
        for at in (0, .55, 1.15):
            u = T(.45) / .45
            b = noise(.45, 1200, 7000) * np.sin(np.pi * u) * (.35 + .65 * (np.sin(2 * np.pi * 34 * T(.45)) > 0))
            s = int(at * SR)
            y[s:s + len(b)] += b
        return echo(y * .5, .05, .3, 3)
    if kind == 'drag':           # a heavy body pulled over wet ground
        d = d or 3
        t = T(d)
        y = (noise(d, 180, 1400) * .8 + noise(d, 2000, 5000) * .2) * (.25 + .75 * np.abs(np.sin(2 * np.pi * .85 * t)) ** 2)
        return fade(y * .55, .15, .4)
    if kind == 'braam':          # the big low brass blow of a horror film, with enough high part to be heard
        t = T(2.4)
        y = sum(((t * f * (1 + .003 * np.sin(2 * np.pi * 5 * t))) % 1 - .5) for f in (110, 116.5, 220, 233.1, 329.6))
        y = np.tanh(y * 2.2) * np.exp(-t * 1.1)
        return echo(fade(y * .45, .03, .6), .11, .35, 3)
    if kind == 'pulse':          # moving horror score: ticking strings, deep drum, rising waves (never stands still)
        d = d or 8
        y = np.zeros(int(d * SR))

        def put(b, at, g):
            s = int(at * SR)
            if 0 <= s < len(y):
                y[s:s + len(b)] += b[:len(y) - s] * g

        def string(f, n=.2):
            t = T(n)
            w = sum(((t * f * k) % 1 - .5) for k in (1, 1.007, 2.003))
            return w * np.exp(-t * 14) * np.minimum(1, t * 200)

        notes = (220, 220, 233.1, 220, 220, 261.6, 233.1, 207.7)
        drum = hit(110, .6, 7) + noise(.6, 200, 900) * np.exp(-T(.6) * 18) * .6
        step, k, at = .3, 0, 0.0
        while at < d:
            grow = .6 + .4 * ((at % 9.6) / 9.6)          # every phrase climbs again
            put(string(notes[k % 8] * (2 if (at % 19.2) > 9.6 else 1)), at, .2 * grow)
            if k % 8 in (0, 3):
                put(drum, at, .55 * grow)
            if k % 32 == 24:                             # a swell that ends in a blow
                u = T(2.4) / 2.4
                put(noise(2.4, 500, 4000) * u ** 3, at, .3)
                put(sum(np.sin(2 * np.pi * f * T(1.4)) for f in (277, 415, 587, 622)) * np.exp(-T(1.4) * 3), at + 2.4, .14)
            k, at = k + 1, at + step
        return fade(y, .4, .6)
    if kind == 'birds':          # morning birds, now and then
        d = d or 6
        y = np.zeros(int(d * SR))
        for at in np.arange(.3, d - .6, .85):
            f0 = rng.uniform(2400, 4200)
            for i in range(int(rng.integers(2, 5))):
                t = T(.09)
                c = np.sin(2 * np.pi * np.cumsum(f0 * (1 + .25 * t / .09)) / SR) * np.sin(np.pi * t / .09) ** 2 * .16
                s = int((at + i * .12) * SR)
                y[s:s + len(c)] += c[:len(y) - s]
        return fade(y, .3, .5)
    raise ValueError('unknown sound ' + kind)


def score(d, change):
    """Horror music: low dissonant drone and high trembling strings that grow; after `change` seconds, drums and brass."""
    t = T(d)

    def saw(f, depth=.004, rate=5.0, ph=0.0):
        return 2 * ((np.cumsum(f * (1 + depth * np.sin(2 * np.pi * rate * t + ph))) / SR) % 1) - 1

    def soft(y, hz):
        sp = np.fft.rfft(y)
        sp *= 1 / (1 + (np.fft.rfftfreq(len(y), 1 / SR) / hz) ** 4)
        return np.fft.irfft(sp, len(y))

    rise = np.interp(t, [0, max(.1, change - .2), change + .3, d], [.35, .85, 1.0, 1.0])
    low = soft(saw(55.0) + saw(58.27, ph=1) + saw(110.0, ph=2) * .5, 420) * (.8 + .2 * np.sin(2 * np.pi * .23 * t))
    high = soft(saw(880.0, .006, 6, 0) + saw(932.3, .006, 5.4, 2) + saw(1318.5, .008, 6.6, 4) * .6, 4200)
    high *= (.65 + .35 * np.sin(2 * np.pi * 8.5 * t)) * np.interp(t, [0, 2, change, d], [0, .25, .8, .55])
    choir = sum(np.sin(2 * np.pi * np.cumsum(f * (1 + .006 * np.sin(2 * np.pi * 4.7 * t + i))) / SR)
                for i, f in enumerate((220.0, 233.1, 311.1, 329.6))) * (.5 + .5 * np.sin(2 * np.pi * .11 * t - 1.5))
    y = (low * .30 + high * .085 + choir * .045) * rise
    beat = 60 / 112
    drum = fade(hit(95, .45, 9) + noise(.45, 80, 1200) * np.exp(-T(.45) * 22) * .5, .002, .05)
    brass = fade(soft(sum(2 * ((T(2.0) * f) % 1) - 1 for f in (41.2, 43.65, 82.4)), 900) * np.exp(-T(2.0) * 1.2), .03, .4)

    def put(b, at, g):
        s = int(at * SR)
        if 0 <= s < len(y):
            y[s:s + len(b)] += b[:len(y) - s] * g

    k, at = 0, change + .4
    while at < d - .5:
        put(drum, at, .85 if k % 4 == 0 else .4)
        if k % 8 == 0:
            put(brass, at, .35)
        k, at = k + 1, at + beat
    put(brass, change, .6)
    return fade(y, 1.0, .6)
