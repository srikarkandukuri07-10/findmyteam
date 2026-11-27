"""Score + foley + voice for "Zero Backend" (FMT reel) → out/mix.wav. Run from the library root with its .venv python."""
import sys, os, json
LIB = os.environ.get('LIB') or os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sys.path.insert(0, LIB)
import numpy as np, soundfile as sf, soxr
from core.audio import sampler as S
from core.audio.sfx import SR, add as _add, limit, compress, click, whoosh, thump, ding, pop, noise, env_exp, t_, bp, lp, hp, norm

HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(HERE, 'events.json')))
DUR = D['dur']; EV = D['ev']
N = int(DUR * SR)
S.seed(11)
BEAT = 0.5; BAR = 2.0
FREEZE0, FREEZE1 = 9.6, 10.85        # digital silence
END_CHORD = 53.15

def sine(f, d, a=0.01, tau=None):
    tt = t_(d); e = np.minimum(1, tt / a) * (env_exp(d, tau) if tau else 1)
    return (np.sin(2 * np.pi * f * tt) * e).astype(np.float32)
def kick(v=1.0):
    d = 0.35; tt = t_(d); f = 48 + 90 * np.exp(-tt * 30)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, 0.11)
    x = x + 0.25 * np.sin(4 * np.pi * np.cumsum(f) / SR) * env_exp(d, 0.05)   # 2nd harmonic: speaks on phones
    return (norm(x) * v).astype(np.float32)
def shaker(v=1.0):
    d = 0.07; return (hp(noise(d), 6000) * env_exp(d, 0.018) * v * 0.6).astype(np.float32)
def add(buf, x, at, gain=1.0, pan=0.0):
    _add(buf, np.asarray(x, np.float32), at, gain, pan)
def sm2(a, b):
    n = max(len(a), len(b)); return np.pad(a, (0, n - len(a))) + np.pad(b, (0, n - len(b)))
def stereo(): return np.zeros((N, 2), np.float32)

# ───────────── music ─────────────
mus = stereo(); ev_s = []
# 1) hook pulse: low sine on every beat 0–9.6 s, accelerating to 16ths in the storm
t = 0.0
while t < FREEZE0:
    step = 0.5 if t < 6.4 else 0.25 if t < 8.0 else 0.125
    v = 0.55 if t < 6.4 else 0.45
    add(mus, sine(55, 0.4, 0.004, 0.12) * v + sine(110, 0.4, 0.004, 0.06) * v * 0.4, t, 1.0, 0)
    t += step
# 2) tour: D major, one chord per bar (D, Bm, G, A), marimba arpeggio in 8ths + vibes on the downbeat + kick + shaker
CH = [['D3', 'F#3', 'A3', 'D4', 'F#4', 'A4', 'D5', 'A4'],
      ['B2', 'D3', 'F#3', 'B3', 'D4', 'F#4', 'B4', 'F#4'],
      ['G2', 'B2', 'D3', 'G3', 'B3', 'D4', 'G4', 'D4'],
      ['A2', 'C#3', 'E3', 'A3', 'C#4', 'E4', 'A4', 'E4']]
VIB = [['D4', 'F#4', 'A4'], ['D4', 'F#4', 'B4'], ['D4', 'G4', 'B4'], ['C#4', 'E4', 'A4']]
T0, T1 = 10.85, END_CHORD
bar = 0; tb = 12.85        # the groove enters after the logo (bar grid from 10.85)
ev_s.append((T0, 'marimba', 'D5', 1.5, 0.75, 0.0))      # first sound after the silence
ev_s.append((T0, 'vibraphone_bowed', 'D4', 2.0, 0.35, -0.2))
ev_s.append((T0, 'vibraphone_bowed', 'A4', 2.0, 0.3, 0.2))
while tb < T1 - 0.01:
    ci = bar % 4; notes = CH[ci]
    density = 4 if bar < 4 else 8      # additive: quarters first, then 8ths
    for k in range(8):
        if density == 4 and k % 2: continue
        tt = tb + k * 0.25
        if tt >= T1: break
        ev_s.append((tt, 'marimba', notes[k], 0.4, 0.5 + 0.15 * (k == 0), -0.3 + 0.6 * (k % 2)))
    for p in VIB[ci]: ev_s.append((tb, 'vibraphone', p, 1.9, 0.32, 0.25))
    if bar >= 2:
        for k in range(4): add(mus, kick(0.5 if k == 0 else 0.32), tb + k * 0.5, 1.0, 0)
    if bar >= 6:
        for k in range(16):
            tt = tb + k * 0.125
            if tt < T1: add(mus, shaker(0.5 if k % 2 else 0.3), tt, 1.0, 0.3)
    tb += BAR; bar += 1
# 3) ending: everything lands on one D-major chord, rings to the end
for p, inst, v in [('D3', 'marimba', .7), ('A3', 'marimba', .6), ('D4', 'vibraphone', .5), ('F#4', 'vibraphone', .45), ('A4', 'vibraphone', .45), ('D5', 'glockenspiel', .4), ('D2', 'marimba', .6)]:
    ev_s.append((END_CHORD, inst, p, 4.5, v, 0.0))
for p in ['D4', 'F#4', 'A4', 'D5']: ev_s.append((END_CHORD, 'vibraphone_bowed', p, 4.6, 0.25, 0.0))
add(mus, kick(0.7), END_CHORD, 1.0, 0)
sc = S.render(ev_s, dur=DUR, master=False)
mus[:len(sc)] += sc[:N]
mus = S.room(mus, size=0.35, mix=0.14)

# ───────────── foley ─────────────
fol = stereo()
CHORD_HZ = [293.66, 369.99, 440.0, 587.33, 739.99, 880.0]   # D-major family for the product's sounds
def glass(f, v=1.0, det=0.0):
    d = 0.5; tt = t_(d); f = f * 2 ** (det / 1200)
    x = np.sin(2 * np.pi * f * tt) * env_exp(d, 0.12) + 0.4 * np.sin(2 * np.pi * f * 2.76 * tt) * env_exp(d, 0.05)
    return (norm(x) * v).astype(np.float32)
def felt(f, v=1.0):
    d = 0.25; tt = t_(d)
    x = np.sin(2 * np.pi * f * tt) * env_exp(d, 0.06) + lp(noise(d), 1200) * env_exp(d, 0.008) * 0.4
    return (norm(x) * v).astype(np.float32)
def buzz(v=1.0):
    d = 0.45; tt = t_(d); x = np.sign(np.sin(2 * np.pi * 92 * tt)) * 0.5 + np.sin(2 * np.pi * 46 * tt)
    return (lp(x, 900) * np.minimum(1, tt / 0.01) * env_exp(d, 0.18) * v * 0.6).astype(np.float32)
def key(v=1.0): return (click(1.3, v) * 0.7).astype(np.float32)
def shimmer(d=1.0, v=1.0):
    tt = t_(d); x = sum(np.sin(2 * np.pi * f * 2 * tt + i) for i, f in enumerate(CHORD_HZ[2:])) / 4
    return (x * np.sin(np.pi * tt / d) ** 2 * v * 0.5 + hp(noise(d), 7000) * np.sin(np.pi * tt / d) ** 2 * 0.08 * v).astype(np.float32)
R = np.random.default_rng(3)
for e in EV:
    t, ty = e['t'], e['type']
    if ty == 'snap': add(fol, sm2(felt(220 * [1, 1.25, 1.5, 2][e['i']], 0.8), thump(0.4, 80)), t, 0.8, e.get('pan', 0))
    elif ty == 'slot': add(fol, buzz(0.7), t, 0.7, 0)
    elif ty in ('hit', 'hit2'): add(fol, thump(0.9, 55), t, 0.6, 0)
    elif ty == 'buzz': add(fol, buzz(0.8), t, 0.6, 0)
    elif ty == 'zero': add(fol, thump(1.0, 45), t, 1.0, 0); add(fol, buzz(1.0), t, 0.6, 0)
    elif ty == 'ping':   # disorder: detuned, scattered pans, varied pitch
        add(fol, glass(R.choice([1046, 1174, 1318, 1480, 1661]), 0.5, e['det'] * 2), t, 0.35 * e['v'], e['pan'])
    elif ty == 'key': add(fol, sm2(key(0.9), felt(CHORD_HZ[e['i']] * 2, 0.4)), t, 0.8, 0)
    elif ty == 'sweep': add(fol, shimmer(1.1, 0.8), t, 0.5, 0)
    elif ty == 'crt': add(fol, whoosh(0.25, 0.5), t, 0.3, 0)
    elif ty == 'expand': add(fol, whoosh(0.32, 0.6), t - 0.05, 0.4, 0)
    elif ty in ('click', 'click2'): add(fol, click(1.0, 0.9), t, 0.6, 0)
    elif ty == 'type': add(fol, key(0.6), t, 0.5, 0)
    elif ty == 'typing':
        for k in range(int(e['d'] / 0.09)): add(fol, key(0.5), t + k * 0.09 + R.random() * 0.02, 0.35, R.random() * 0.4 - 0.2)
    elif ty == 'digit': add(fol, felt(CHORD_HZ[e['i'] % 6] * 2, 0.6), t, 0.45, -0.3 + 0.12 * e['i'])
    elif ty == 'stamp': add(fol, sm2(thump(0.9, 70), felt(587.33, 0.5)), t, 0.7, 0); add(fol, glass(1174.66, 0.5), t + 0.02, 0.35, 0)
    elif ty in ('pop', 'pop2'): add(fol, felt(CHORD_HZ[int(t * 8) % 6] * (2 if ty == 'pop' else 1), 0.6), t, 0.4, R.random() * 0.4 - 0.2)
    elif ty == 'gh':
        for k in range(12): add(fol, felt(CHORD_HZ[k % 6] * 2, 0.4), t + k * 0.06, 0.18, -0.5 + k / 12)
    elif ty == 'tick': add(fol, felt(880, 0.5), t, 0.35, 0)
    elif ty == 'deck': add(fol, whoosh(0.45, 0.5), t - 0.9, 0.35, 0)
    elif ty == 'connect': add(fol, sm2(thump(0.8, 65), felt(587.33, 0.7)), t, 0.7, 0.3); add(fol, glass(880, 0.6), t + 0.03, 0.4, 0.4)
    elif ty == 'skip': add(fol, thump(0.6, 60), t, 0.5, -0.3)
    elif ty == 'swoosh': add(fol, whoosh(0.35, 0.8), t, 0.5, e['pan'])
    elif ty in ('shimmer', 'shimmer2'): add(fol, shimmer(0.9, 0.7), t, 0.35, 0)
    elif ty == 'count': add(fol, felt(740, 0.5), t, 0.35, 0.4)
    elif ty == 'notif': add(fol, sm2(glass(1174.66, 0.6), glass(1479.98, 0.4)), t, 0.4, 0)
    elif ty == 'whoosh': add(fol, whoosh(0.4, 0.7), t, 0.45, 0)
    elif ty == 'send': add(fol, pop(0.7), t, 0.4, 0.3)
    elif ty == 'recv': add(fol, glass(880, 0.5), t, 0.35, -0.3)
    elif ty == 'typing2':
        for k in range(4): add(fol, key(0.3), t + k * 0.11, 0.2, -0.3)
    elif ty == 'row': add(fol, felt(CHORD_HZ[int(t * 8) % 6] * 2, 0.5), t, 0.35, 0)
    elif ty == 'slide': add(fol, whoosh(0.3, 0.6), t, 0.4, 0)
    elif ty == 'pro': add(fol, shimmer(1.2, 0.7), t, 0.35, 0)
    elif ty == 'land': add(fol, sm2(thump(0.7, 70), felt(587.33, 0.6)), t, 0.6, 0.3)
    elif ty == 'zero2': add(fol, sm2(thump(0.9, 50), felt(293.66, 0.7)), t, 0.7, 0)
    elif ty == 'chord': add(fol, shimmer(2.5, 0.9), t, 0.4, 0)
    elif ty == 'cta': add(fol, felt(1174.66, 0.6), t, 0.4, 0)

# ───────────── voice ─────────────
vo = stereo(); speaking = np.zeros(N, np.float32)
for e in EV:
    if e['type'] != 'vo': continue
    x, sr = sf.read(os.path.join(HERE, 'voices', e['id'] + '.wav'), dtype='float32')
    if x.ndim > 1: x = x.mean(1)
    x = soxr.resample(x, sr, SR).astype(np.float32)
    x = compress(norm(x, 0.9), thr=0.3, ratio=3.0)
    add(vo, x, e['t'], 1.0, 0)
    s = int(e['t'] * SR); speaking[s:s + len(x)] = 1
# ducking envelope: music −8 dB, foley −3 dB while someone speaks (smoothed)
k = int(0.12 * SR); sm = np.convolve(speaking, np.ones(k) / k, mode='same')
duck_m = (1 - sm * (1 - 10 ** (-8 / 20)))[:, None]; duck_f = (1 - sm * (1 - 10 ** (-3 / 20)))[:, None]
def rms(x): return float(np.sqrt(np.mean(x[np.abs(x).sum(1) > 1e-4] ** 2)) + 1e-9)
vo *= 0.25 / rms(vo)
mus *= 0.25 / rms(mus) * 10 ** (-11 / 20)
fol *= 0.25 / rms(fol) * 10 ** (-9 / 20)
mixed = vo + mus * duck_m + fol * duck_f
# digital silence for the freeze
a, b = int(FREEZE0 * SR), int(FREEZE1 * SR)
fade = int(0.01 * SR); mixed[a:a + fade] *= np.linspace(1, 0, fade)[:, None]; mixed[a + fade:b] = 0
# final fade
mixed[-int(0.6 * SR):] *= np.linspace(1, 0, int(0.6 * SR))[:, None]
mixed = limit(mixed / max(1e-6, np.abs(mixed).max()) * 0.84, 0.84)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mixed.astype(np.float32), SR, subtype='PCM_24')
print('mix.wav', mixed.shape, 'peak', float(np.abs(mixed).max()))
