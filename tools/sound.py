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
    raise ValueError('unknown sound ' + kind)
