"""Ask Gemini for each line's start time in a chunk, snap to the nearest pause, write per-line clips."""
import json, base64, os, sys, urllib.request, time, numpy as np, soundfile as sf
key = open(os.environ['GEMINI_KEY_FILE']).read().strip(); model = os.environ.get('CHECK_MODEL', 'gemini-2.5-flash')
L = json.load(open('vo_lines.json')); dur = json.load(open('vo/dur.json'))
for C in sys.argv[1:]:
    lines = [['', '_dir', 'Say in a calm, serious documentary tone, like a native English narrator.']] + [l for l in L if l[0] == C]
    numbered = '\n'.join(f'{i}: {l[2]}' for i, l in enumerate(lines))
    prompt = f"This audio reads these lines in order:\n{numbered}\nReturn only a JSON array of {len(lines)} numbers: the start time in seconds of each line (when its first word begins)."
    body = {"contents": [{"parts": [{"text": prompt}, {"inlineData": {"mimeType": "audio/wav", "data": base64.b64encode(open(f'vo/chunk_{C}.wav', 'rb').read()).decode()}}]}], "generationConfig": {"responseMimeType": "application/json"}}
    req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent", data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": key})
    for a in range(5):
        try: d = json.load(urllib.request.urlopen(req, timeout=300)); break
        except urllib.error.HTTPError as e:
            if e.code in (429, 503) and a < 4: time.sleep(20); continue
            sys.exit(f"HTTP {e.code} {e.read()[:300]}")
    st = json.loads(d["candidates"][0]["content"]["parts"][0]["text"])
    x, sr = sf.read(f'vo/chunk_{C}.wav'); fr = int(sr * 0.02)
    e = np.array([np.sqrt((x[i:i + fr] ** 2).mean()) for i in range(0, len(x) - fr, fr)])
    thr = max(0.008, np.percentile(e, 60) * 0.08); sil = e < thr
    mids = [i for i in range(1, len(sil) - 1) if sil[i]]           # silent frames
    def snap(t):
        f = int(t / 0.02); c = [m for m in mids if abs(m - f) < 40]
        if not c: return f
        # centre of the silent run nearest to f
        m = min(c, key=lambda m: abs(m - f)); a = m; b = m
        while a > 0 and sil[a - 1]: a -= 1
        while b < len(sil) - 1 and sil[b + 1]: b += 1
        return (a + b) // 2
    cuts = [snap(t) for t in st[1:]] + [len(e)]
    for k, l in enumerate(lines[1:]):
        a, b = cuts[k], cuts[k + 1]; seg = x[a * fr:b * fr]; m = np.where(np.abs(seg) > thr * 2)[0]
        if len(m): seg = seg[max(0, m[0] - int(.03 * sr)):m[-1] + int(.08 * sr)]
        sf.write(f'vo/{l[1]}.wav', seg, sr); dur[l[1]] = round(len(seg) / sr, 3); print(C, l[1], dur[l[1]], 'start', st[k + 1])
json.dump(dur, open('vo/dur.json', 'w'), indent=1)
