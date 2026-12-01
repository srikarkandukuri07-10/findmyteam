"""Tighten each line: shrink internal pauses (>0.12 s → 0.07 s), then speed up 1.12× (pitch kept, ffmpeg atempo)."""
import json, subprocess, numpy as np, soundfile as sf, os
FF = '/home/user/fmt-reel-tools/bin/ffmpeg'; SPEED = float(os.environ.get('SPEED', '1.12'))
dur = {}
for f in sorted(os.listdir('vo')):
    if not (f.startswith('v') and f.endswith('.wav')): continue
    x, sr = sf.read(f'vo/{f}'); fr = int(sr * 0.01)
    e = np.array([np.sqrt((x[i:i + fr] ** 2).mean()) for i in range(0, len(x) - fr, fr)]); thr = max(0.006, e.max() * 0.03)
    keep = np.ones(len(e), bool); i = 0
    while i < len(e):
        if e[i] < thr:
            j = i
            while j < len(e) and e[j] < thr: j += 1
            if j - i > 12: keep[i + 4:j - 3] = False          # keep ~70 ms of each pause
            i = j
        else: i += 1
    y = np.concatenate([x[k * fr:(k + 1) * fr] for k in range(len(e)) if keep[k]])
    sf.write('/tmp/_t.wav', y, sr)
    subprocess.run([FF, '-v', 'error', '-y', '-i', '/tmp/_t.wav', '-af', f'atempo={SPEED}', f'vo2/{f}'], check=True)
    z, _ = sf.read(f'vo2/{f}'); dur[f[:-4]] = round(len(z) / sr, 3)
json.dump(dur, open('vo2/dur.json', 'w'), indent=1)
print(round(sum(dur.values()), 2), 's total;', dur)
