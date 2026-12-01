"""Beat-driven score (122 BPM, four-on-the-floor) + UI foley + Gemini voice (Puck) → out/mix.wav"""
import sys, os, json
LIB = os.environ.get('LIB') or os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sys.path.insert(0, LIB)
import numpy as np, soundfile as sf, soxr
from core.audio.sfx import SR, add as _add, limit, compress, click, whoosh, thump, ding, pop, noise, env_exp, t_, bp, lp, hp, norm

HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(HERE, 'events.json'))); DUR = D['dur']; EV = D['ev']; N = int(DUR * SR)
VO = {e['id']: e['t'] for e in EV if e['type'] == 'vo'}; DURS = json.load(open(os.path.join(HERE, 'vo', 'dur.json')))
def add(buf, x, at, gain=1.0, pan=0.0): _add(buf, np.asarray(x, np.float32), at, gain, pan)
def st(): return np.zeros((N, 2), np.float32)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

BPM = 122; BEAT = 60 / BPM
def kick(v=1):
    d = .3; tt = t_(d); f = 48 + 120 * np.exp(-tt * 30); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .13)
    return norm(x + .35 * np.sin(4 * np.pi * np.cumsum(f) / SR) * env_exp(d, .04) + hp(noise(d), 3000) * env_exp(d, .004) * .3) * v
def clap(v=1):
    d = .25; e = sum(np.pad(env_exp(d - k * .012, .008), (int(k * .012 * SR), 0))[:int(d * SR)] for k in range(3)) + env_exp(d, .06) * .6
    return norm(bp(noise(d), 900, 6000) * e[:len(t_(d))]) * v
def hat(v=1, op=False):
    d = .22 if op else .045; return hp(noise(d), 8000) * env_exp(d, .06 if op else .01) * v * .5
def bassn(m, d, v=1):
    tt = t_(d); f = hz(m); x = np.tanh(2.2 * (np.sin(2 * np.pi * f * tt) + .4 * np.sin(4 * np.pi * f * tt)))
    return lp(x, 900) * np.minimum(1, tt / .004) * env_exp(d, d * .7) * v * .55
def stab(ms, d, v=1):
    tt = t_(d); x = sum(np.sign(np.sin(2 * np.pi * hz(m) * tt)) * .3 + np.sin(2 * np.pi * hz(m) * 1.003 * tt) * .3 for m in ms)
    return lp(x, 2600) * np.minimum(1, tt / .003) * env_exp(d, .12) * v * .35
def riser(d, v=1):
    tt = t_(d); f = 300 * 2 ** (tt / d * 3)
    return (hp(noise(d), 1500) * (tt / d) ** 2 * .5 + np.sin(2 * np.pi * np.cumsum(f) / SR) * (tt / d) ** 2 * .25) * v
CH = [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 55, 59]]   # Am F G Em
mus = st()
DARK0, DARK1 = -1, -1          # 3 AM section: stripped back, filtered (dark scenes)
BREAK0 = VO['v06'] - 1.0                           # one-bar riser into "Meet FMT"
END = DUR - 0.3
for b in range(int(END / BEAT)):
    t = b * BEAT; bar, bi = b // 4, b % 4; ch = CH[bar % 4]
    dark = False; brk = BREAK0 <= t < VO['v06']; intro = t < VO['v06']
    if intro: continue
    if not brk: add(mus, kick(.95), t, 1.0, 0)
    if bi in (1, 3) and not dark and not intro and not brk: add(mus, clap(.8), t, .6, 0)
    if not dark and not brk:
        if not intro: add(mus, hat(.55, op=True), t + BEAT / 2, .45, .25)
        for k in range(4): add(mus, hat(.35 if k % 2 else .2), t + k * BEAT / 4, .35, -.2)
    if not brk:
        for k in (0, 2, 3):
            if k == 0 or not intro: add(mus, bassn(ch[0] - 24 + (12 if k == 3 else 0), BEAT / 4 * .9, .9), t + k * BEAT / 4, 1.0 if not dark else .8, 0)
    if not dark and not intro and not brk and bi in (0, 2): add(mus, stab([m + 12 for m in ch], BEAT * .45, .8), t + BEAT / 2, .5, .15)
add(mus, riser(1.0, 1), BREAK0, .9, 0)
HOOK1 = VO['v06'] - 1.0
tt = t_(HOOK1); dr = (np.sin(2 * np.pi * 55 * tt) * .5 + np.sin(2 * np.pi * 82.4 * tt) * .3 + np.sin(2 * np.pi * 110.3 * tt) * .2) * np.minimum(1, tt / 1.5) * (0.6 + 0.4 * np.sin(2 * np.pi * .25 * tt))
add(mus, lp(dr, 400) * .5, 0, 1.0, 0)
for k in ('v06', 'v10'):   # impacts land on the full-red frames
    add(mus, kick(1), VO[k], 1.1, 0); add(mus, stab([57, 64, 69, 72], .9, 1), VO[k], .7, 0)
add(mus, stab([57, 64, 69, 72, 76], 1.6, 1), END - 1.6, .6, 0)
mus = mus  # (dry; the beat must stay punchy)

# ───────── foley ─────────
fol = st(); R = np.random.default_rng(3)
def swish(v=1):
    d = .16; tt = t_(d); return bp(noise(d), 2000, 9000) * np.sin(np.pi * tt / d) ** 2 * v * .6
def tickf(v=1): return click(1.8, v) * .5
def buzz(v=1):
    d = .35; tt = t_(d); return lp(np.sign(np.sin(2 * np.pi * 110 * tt)), 1200) * env_exp(d, .15) * v * .4
def alarm(v=1):
    d = .9; tt = t_(d); return np.sign(np.sin(2 * np.pi * 990 * tt)) * (np.floor(tt * 7) % 2 == 0) * .2 * v * env_exp(d, .7)
for e in EV:
    t, ty = e['t'], e['type']
    if ty == 'whoosh': add(fol, swish(.8), t - .04, .55, R.random() - .5)
    elif ty == 'tick': add(fol, tickf(.5), t, .18, R.random() * .6 - .3)
    elif ty in ('drop',): add(fol, whoosh(.4, .7), t, .4, 0); add(fol, thump(.7, 55), t + .4, .6, 0)
    elif ty == 'ding': add(fol, ding(.8), t, .4, .2)
    elif ty == 'buzz': add(fol, buzz(1), t, .5, 0)
    elif ty == 'lock': add(fol, click(.9, .9), t, .45, 0); add(fol, thump(.5, 90), t, .4, 0)
    elif ty == 'alarm': add(fol, alarm(1), t, .3, .3)
    elif ty == 'pop': add(fol, pop(.9), t, .5, 0)
    elif ty in ('stamp', 'stamp2'): add(fol, thump(1, 60 if ty == 'stamp' else 50), t, .9, 0); add(fol, click(.7, .9), t, .5, 0)
    elif ty == 'swoosh': add(fol, whoosh(.35, .9), t, .55, .5)
    elif ty == 'msg': add(fol, pop(.8), t, .45, 0); add(fol, ding(.3), t, .15, 0)
    elif ty == 'type':
        for k in range(7): add(fol, click(1.4, .6), t + k * .07, .3, 0)
    elif ty == 'impact': add(fol, thump(1, 42), t, 1, 0); add(fol, whoosh(.3, .8), t - .25, .4, 0)
    elif ty == 'click': add(fol, click(1, 1), t, .6, 0)
    elif ty in ('rain', 'rain_soft'):
        d = e['d']; x = bp(noise(d), 800, 9000) * (.5 if ty == 'rain' else .2); add(fol, x * np.minimum(1, t_(d) / .3) * np.minimum(1, (d - t_(d)) / .2), t, .6, 0)
    elif ty == 'thunder':
        d = 3.0; tt = t_(d); crack = hp(noise(.25), 1500) * env_exp(.25, .05); add(fol, crack, t, 1.0, 0)
        rum = lp(noise(d), 180) * np.minimum(1, tt / .05) * env_exp(d, 1.1); add(fol, norm(rum) * 1.0, t + .02, 1.1, 0); add(fol, thump(1, 40), t, 1, 0)
    elif ty == 'zap':
        d = e['d']; tt = t_(d); z = np.sign(np.sin(2 * np.pi * 120 * tt)) * .3 + bp(noise(d), 2000, 8000) * (np.random.default_rng(1).random(len(tt)) > .7) * .5
        add(fol, lp(z, 6000) * np.minimum(1, tt / .05) * np.minimum(1, (d - tt) / .2) * .5, t, .5, 0)
        for k in range(int(d / .45)): add(fol, thump(.6, 55), t + k * .45, .4, 0); add(fol, thump(.4, 50), t + k * .45 + .16, .3, 0)
    elif ty == 'crackle':
        d = e['d']; rr_ = np.random.default_rng(4)
        for k in range(int(d * 18)): add(fol, click(1.5 + rr_.random(), .3 + rr_.random() * .4), t + rr_.random() * d, .25, rr_.random() - .5)
    elif ty == 'hum':
        d = e['d']; tt = t_(d); add(fol, (np.sin(2 * np.pi * 60 * tt) + .3 * np.sin(2 * np.pi * 120 * tt)) * .15 * np.minimum(1, tt / .3), t, .4, 0)
    elif ty == 'cut': add(fol, whoosh(.3, .6), t - .05, .35, 0)
    elif ty == 'kick': add(fol, thump(1, 80), t, .8, 0); add(fol, click(.6, 1), t, .5, 0)
    elif ty == 'whoosh2': add(fol, whoosh(.4, .8), t, .45, 0)
    elif ty == 'tick2': add(fol, pop(.6), t, .25, 0)
    elif ty == 'fall':
        for k in range(4): add(fol, thump(.7, 70 - k * 6), t + .12 + k * .08, .5, -.4 + k * .25)
    elif ty == 'riser_small': add(fol, riser(.4, .7), t - .3, .4, 0)

# ───────── voice ─────────
vo = st(); speak = np.zeros(N, np.float32)
for id_, t in VO.items():
    x, sr = sf.read(os.path.join(HERE, 'vo', id_ + '.wav'), dtype='float32')
    if x.ndim > 1: x = x.mean(1)
    x = soxr.resample(x, sr, SR).astype(np.float32); x = x + .3 * hp(x, 3500)
    x = compress(norm(x, .9), thr=.25, ratio=4)
    add(vo, x, t, 1, 0); s = int(t * SR); speak[s:s + len(x)] = 1
k = int(.08 * SR); sm = np.convolve(speak, np.ones(k) / k, mode='same')
duck = (1 - sm * (1 - 10 ** (-7 / 20)))[:, None]
def rms(x): v = x[np.abs(x).sum(1) > 1e-4]; return float(np.sqrt(np.mean(v ** 2)) + 1e-9)
vo *= .25 / rms(vo); mus *= .25 / rms(mus) * 10 ** (-8 / 20); fol *= .25 / rms(fol) * 10 ** (-9 / 20)
mix = vo + mus * duck + fol
mix[-int(.3 * SR):] *= np.linspace(1, 0, int(.3 * SR))[:, None]
mix = limit(mix / max(1e-6, np.abs(mix).max()) * .85, .85)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR, subtype='PCM_24')
print('mix', round(DUR, 2), 's')
