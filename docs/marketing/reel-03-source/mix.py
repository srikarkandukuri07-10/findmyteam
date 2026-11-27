"""Score (synth, sitcom-toon palette) + foley + Gemini voice → out/mix.wav"""
import sys, os, json
LIB = os.environ.get('LIB') or os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sys.path.insert(0, LIB)
import numpy as np, soundfile as sf, soxr
from core.audio.sfx import SR, add as _add, limit, compress, click, whoosh, thump, ding, pop, noise, env_exp, t_, bp, lp, hp, norm

HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(HERE, 'events.json'))); DUR = D['dur']; EV = D['ev']
N = int(DUR * SR)
VO_T = {e['id']: e['t'] for e in EV if e['type'] == 'vo'}
DURS = json.load(open(os.path.join(HERE, 'vo', 'dur.json')))
def add(buf, x, at, gain=1.0, pan=0.0): _add(buf, np.asarray(x, np.float32), at, gain, pan)
def st(): return np.zeros((N, 2), np.float32)
R = np.random.default_rng(5)

# ───────── score: 118 BPM, A minor (Am F C G), drum machine + bass + square arp + theremin-ish lead ─────────
BPM = 118; BEAT = 60 / BPM; BAR = 4 * BEAT
CH = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]    # Am F C G (midi)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def kick(v=1):
    d = .32; tt = t_(d); f = 50 + 110 * np.exp(-tt * 28); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .12)
    return norm(x + .3 * np.sin(4 * np.pi * np.cumsum(f) / SR) * env_exp(d, .04)) * v
def snare(v=1):
    d = .22; tt = t_(d); return norm(bp(noise(d), 1200, 7000) * env_exp(d, .06) + np.sin(2 * np.pi * 190 * tt) * env_exp(d, .05) * .6) * v
def hat(v=1, open_=False):
    d = .25 if open_ else .05; return (hp(noise(d), 7500) * env_exp(d, .07 if open_ else .012) * v * .5).astype(np.float32)
def bass(m, d, v=1):
    tt = t_(d); f = hz(m); x = np.sign(np.sin(2 * np.pi * f * tt)) * .5 + np.sin(2 * np.pi * f * tt) + .3 * np.sin(4 * np.pi * f * tt)
    return lp(x, 700) * np.minimum(1, tt / .005) * env_exp(d, d * .6) * v * .5
def sq(m, d, v=1):
    tt = t_(d); f = hz(m); x = np.sign(np.sin(2 * np.pi * f * tt)) * .35
    return lp(x, 3500) * np.minimum(1, tt / .003) * env_exp(d, .09) * v
def lead(notes, v=1):   # theremin-like: sine + harmonics, portamento, delayed vibrato
    tot = sum(d for _, d in notes); tt = t_(tot); f = np.zeros_like(tt); a = 0
    for m, d in notes:
        i0, i1 = int(a * SR), int((a + d) * SR); f[i0:i1] = hz(m); a += d
    k = int(.07 * SR); f = np.convolve(np.pad(f, (k, k), mode='edge'), np.ones(k) / k, mode='same')[k:-k]
    vib = 1 + .012 * np.sin(2 * np.pi * 5.5 * tt) * np.minimum(1, tt / .4)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR; x = np.sin(ph) + .15 * np.sin(2 * ph) + .08 * np.sin(3 * ph)
    return x * np.minimum(1, tt / .03) * np.minimum(1, (tot - tt) / .1) * v * .5
mus = st()
BREAK0 = VO_T['v11'] + DURS['v11'] + 0.05; BREAK1 = VO_T['v12']    # the Sneha beat: music drops out
END = DUR - 0.4
nb = int(END / BEAT)
for b in range(nb):
    t = b * BEAT
    if BREAK0 <= t < BREAK1: continue
    bar, bi = b // 4, b % 4; chord = CH[bar % 4]; intro = t < VO_T['v05']   # lighter until "it's your team"
    add(mus, kick(.9 if bi in (0, 2) else .0), t, 1.0, 0)
    if bi in (1, 3) and not intro: add(mus, snare(.7), t, 0.8, 0)
    if bi in (1, 3) and intro: add(mus, click(.8, .5), t, 0.5, 0)
    for k in range(2):
        add(mus, hat(.6 if k else .35), t + k * BEAT / 2, 0.6, .3)
    add(mus, bass(chord[0] - 24 + (12 if bi == 3 else 0), BEAT * .9, .9), t, 1.0, 0)
    if not intro:
        for k in range(4):
            add(mus, sq(chord[k % 3] + 12 + (12 if k == 3 else 0), BEAT / 4 * .9, .5), t + k * BEAT / 4, 0.5, -.4 + .8 * (k % 2))
# theremin stingers: hook question, "Meet FMT", ending
add(mus, lead([(69, .3), (72, .3), (76, .6), (75, .9)], .8), VO_T['v01'] + 0.1, 0.6, .1)
add(mus, lead([(72, .25), (76, .25), (79, .25), (84, 1.2)], .9), VO_T['v12'], 0.7, 0)
add(mus, lead([(76, .3), (79, .3), (84, .3), (88, 1.6)], .9), VO_T['v27'], 0.7, 0)
# final hit
for m in [45, 57, 60, 64]: add(mus, sq(m + 12, 1.2, .6), END - 2.0, 0.5, 0)
add(mus, kick(1), END - 2.0, 1, 0)

# ───────── foley ─────────
fol = st()
def swish(v=1):
    d = .14; tt = t_(d); return (bp(noise(d), 2500, 9000) * np.sin(np.pi * tt / d) ** 2 * v * .5).astype(np.float32)
def boing(v=1):
    d = .5; tt = t_(d); f = 220 + 160 * np.sin(2 * np.pi * 9 * tt) * np.exp(-tt * 5); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .2) * v
def alarm(v=1):
    d = 1.2; tt = t_(d); on = (np.floor(tt * 6) % 2 == 0); return np.sign(np.sin(2 * np.pi * 880 * tt)) * on * .25 * v * env_exp(d, .9)
def cheer(v=1):
    d = 1.6; tt = t_(d); return bp(noise(d), 500, 3500) * np.sin(np.pi * tt / d) * v * .6
for e in EV:
    t, ty = e['t'], e['type']
    if ty == 'cut': add(fol, swish(.6), t - .03, 0.35, R.random() - .5)
    elif ty == 'stamp': add(fol, thump(1, 60), t, .9, 0); add(fol, click(.7, .8), t, .5, 0)
    elif ty == 'ding': add(fol, ding(.8), t, .45, .2)
    elif ty == 'boom': add(fol, thump(1, 45), t, 1, 0); add(fol, whoosh(.3, .6), t - .25, .4, 0)
    elif ty == 'alarm': add(fol, alarm(.7), t, .35, .3)
    elif ty == 'whoosh': add(fol, whoosh(.35, .8), t, .5, 0)
    elif ty == 'pop': add(fol, pop(.8), t, .5, R.random() - .5)
    elif ty == 'boing': add(fol, boing(.8), t, .45, 0)
    elif ty == 'thud': add(fol, thump(.9, 70), t, .8, 0)
    elif ty == 'type':
        for k in range(4): add(fol, click(1.3, .6), t + k * .08, .4, 0)
    elif ty == 'cheer': add(fol, cheer(.8), t, .5, 0)

# ───────── voice (Gemini, Puck) ─────────
vo = st(); speak = np.zeros(N, np.float32)
for id_, t in VO_T.items():
    x, sr = sf.read(os.path.join(HERE, 'vo', id_ + '.wav'), dtype='float32')
    if x.ndim > 1: x = x.mean(1)
    x = soxr.resample(x, sr, SR).astype(np.float32)
    x = x + 0.25 * hp(x, 3000)                       # a little presence
    x = compress(norm(x, .9), thr=.3, ratio=3)
    add(vo, x, t, 1, 0); s = int(t * SR); speak[s:s + len(x)] = 1
k = int(.1 * SR); sm = np.convolve(speak, np.ones(k) / k, mode='same')
duck = (1 - sm * (1 - 10 ** (-9 / 20)))[:, None]
def rms(x): v = x[np.abs(x).sum(1) > 1e-4]; return float(np.sqrt(np.mean(v ** 2)) + 1e-9)
vo *= .25 / rms(vo); mus *= .25 / rms(mus) * 10 ** (-9 / 20); fol *= .25 / rms(fol) * 10 ** (-8 / 20)
mix = vo + mus * duck + fol
mix[-int(.4 * SR):] *= np.linspace(1, 0, int(.4 * SR))[:, None]
mix = limit(mix / max(1e-6, np.abs(mix).max()) * .85, .85)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR, subtype='PCM_24')
print('mix', mix.shape, round(DUR, 2))
