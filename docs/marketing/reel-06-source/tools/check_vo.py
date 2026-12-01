"""Transcribe every per-line clip with a Gemini flash model (one request per chunk) and compare with the script."""
import json, base64, os, sys, re, urllib.request, time
key = open(os.environ['GEMINI_KEY_FILE']).read().strip(); model = os.environ.get('CHECK_MODEL', 'gemini-3.8-flash')
L = json.load(open('vo_lines.json')); bad = 0
norm = lambda s: re.sub(r'[^a-z ]', '', s.lower().replace('f m t', 'fmt').replace('b tech', 'btech').replace('find my team', 'findmyteam').replace('three a m', '3 am').replace('-', ' ')).split()
for C in sys.argv[1:] or 'ABCD':
    lines = [l for l in L if l[0] == C]
    parts = [{"text": f"Transcribe each of the following {len(lines)} audio clips exactly, word for word. Reply with only a JSON array of {len(lines)} strings, in order."}]
    for l in lines: parts.append({"inlineData": {"mimeType": "audio/wav", "data": base64.b64encode(open(f'vo/{l[1]}.wav', 'rb').read()).decode()}})
    body = {"contents": [{"parts": parts}], "generationConfig": {"responseMimeType": "application/json"}}
    req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent", data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": key})
    for a in range(5):
        try: d = json.load(urllib.request.urlopen(req, timeout=300)); break
        except urllib.error.HTTPError as e:
            if e.code in (429, 503) and a < 4: time.sleep(20); continue
            sys.exit(f"HTTP {e.code} {e.read()[:300]}")
    got = json.loads(d["candidates"][0]["content"]["parts"][0]["text"])
    for l, g in zip(lines, got):
        ok = norm(l[2]) == norm(g) or abs(len(norm(l[2])) - len(norm(g))) <= 0 and sum(a != b for a, b in zip(norm(l[2]), norm(g))) <= 1
        bad += not ok
        print('OK ' if ok else 'BAD', l[1], '|', g)
sys.exit(1 if bad else 0)
