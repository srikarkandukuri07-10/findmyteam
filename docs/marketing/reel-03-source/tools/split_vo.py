"""Split each Gemini chunk into one WAV per line at the N-1 longest pauses; report sec/char per line as a sanity check."""
import json, numpy as np, soundfile as sf, os
L = json.load(open('vo_lines.json')); out = {}
for C in 'ABCD':
    lines = [[C, '_dir', 'Say energetically, like a cheeky young Indian narrator.']] + [l for l in L if l[0] == C]
    x, sr = sf.read(f'vo/chunk_{C}.wav'); fr = int(sr * 0.02)
    e = np.array([np.sqrt((x[i:i + fr] ** 2).mean()) for i in range(0, len(x) - fr, fr)])
    thr = max(0.008, np.percentile(e, 60) * 0.08); sil = e < thr
    runs, i = [], 0
    while i < len(sil):
        if sil[i]:
            j = i
            while j < len(sil) and sil[j]: j += 1
            if i > 0 and j < len(sil): runs.append((j - i, i, j))
            i = j
        else: i += 1
    # DP: choose N-1 of the candidate pauses so line lengths best match their character counts (long pauses preferred)
    cand = sorted([r for r in runs if r[0] >= 6], key=lambda r: r[1])          # pauses >= 0.12 s
    ch = np.array([len(l[2]) for l in lines], float); N = len(lines)
    k = len(e) / ch.sum()
    pos = [0] + [(a + b) // 2 for _, a, b in cand] + [len(e)]; glen = [0] + [n for n, _, _ in cand] + [0]
    M = len(pos); INF = 1e18
    best = np.full((N + 1, M), INF); arg = np.zeros((N + 1, M), int); best[0][0] = 0
    for n in range(1, N + 1):
        for j in range(1, M):
            if n == N and j != M - 1: continue
            if n < N and j == M - 1: continue
            for i in range(j):
                if best[n - 1][i] >= INF: continue
                d = pos[j] - pos[i]; c = ((d - k * ch[n - 1]) / (k * ch[n - 1] + 10)) ** 2 - (0.02 * glen[j] if n < N else 0)
                if best[n - 1][i] + c < best[n][j]: best[n][j] = best[n - 1][i] + c; arg[n][j] = i
    js = [M - 1]
    for n in range(N, 0, -1): js.append(arg[n][js[-1]])
    js = js[::-1]; bounds = [pos[j] for j in js]
    cuts = [cand[j - 1] for j in js[1:-1]]
    for k, l in enumerate(lines):
        a, b = bounds[k], bounds[k + 1]
        seg = x[a * fr:b * fr]; m = np.where(np.abs(seg) > thr * 2)[0]
        if len(m): seg = seg[max(0, m[0] - int(.03 * sr)):m[-1] + int(.08 * sr)]
        if l[1] == '_dir': continue
        sf.write(f'vo/{l[1]}.wav', seg, sr); out[l[1]] = round(len(seg) / sr, 3)
        print(l[1], f'{out[l[1]]:5.2f}s', f'{out[l[1]] / len(l[2]) * 100:5.1f} s/100ch', 'gap', (cuts[k][0] * 0.02 if k < len(cuts) else 0), l[2][:40])
json.dump(out, open('vo/dur.json', 'w'), indent=1)
