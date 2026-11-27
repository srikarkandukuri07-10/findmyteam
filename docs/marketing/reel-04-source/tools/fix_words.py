"""Validate Gemini word times; fall back to syllable-weighted timing over the voiced span. → vo/words_final.json"""
import json, re, numpy as np, soundfile as sf
W = json.load(open('vo/words.json')); L = {l[1]: l[2] for l in json.load(open('vo_lines.json'))}; out = {}
syl = lambda w: max(1, len(re.findall(r'[aeiouy]+', w.lower())))
for id_, text in L.items():
    x, sr = sf.read(f'vo/{id_}.wav'); fr = int(sr * .01); e = np.array([np.sqrt((x[i:i + fr] ** 2).mean()) for i in range(0, len(x) - fr, fr)])
    v = np.where(e > e.max() * .08)[0]; a, b = v[0] * .01, v[-1] * .01
    words = text.replace('...', '… ').split(); g = W.get(id_, [])
    ts = [t for _, t in g] if len(g) == len(words) else []
    ok = len(ts) == len(words) and all(ts[i + 1] - ts[i] >= 0.06 for i in range(len(ts) - 1)) and ts[-1] <= b + .2
    if not ok:
        w = np.array([syl(x) for x in words], float); c = np.concatenate([[0], np.cumsum(w)[:-1]]) / w.sum()
        ts = list(a + c * (b - a) * 0.97)
    out[id_] = [[wd, round(float(t), 3)] for wd, t in zip(words, ts)]
    print(id_, 'gemini' if ok else 'syllables', [round(float(t), 2) for t in ts])
json.dump(out, open('vo/words_final.json', 'w'), indent=1)
