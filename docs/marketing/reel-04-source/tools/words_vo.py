"""Per-word start times for every line clip (Gemini flash), → vo/words.json"""
import json, base64, os, sys, urllib.request, time
key = open(os.environ['GEMINI_KEY_FILE']).read().strip(); model = os.environ.get('CHECK_MODEL', 'gemini-2.5-flash')
L = json.load(open('vo_lines.json')); out = json.load(open('vo/words.json')) if os.path.exists('vo/words.json') else {}
for C in 'ABCD':
    lines = [l for l in L if l[0] == C and l[1] not in out]
    if not lines: continue
    spec = '\n'.join(f'clip {i + 1}: "{l[2]}"' for i, l in enumerate(lines))
    parts = [{"text": f"Here are {len(lines)} audio clips. Their scripts:\n{spec}\nFor each clip return the start time in seconds of every word of its script, in order. Reply only with JSON: an array of {len(lines)} arrays of [word, start_seconds]."}]
    for l in lines: parts.append({"inlineData": {"mimeType": "audio/wav", "data": base64.b64encode(open(f'vo/{l[1]}.wav', 'rb').read()).decode()}})
    body = {"contents": [{"parts": parts}], "generationConfig": {"responseMimeType": "application/json"}}
    req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent", data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": key})
    for a in range(5):
        try: d = json.load(urllib.request.urlopen(req, timeout=300)); break
        except urllib.error.HTTPError as e:
            if e.code in (429, 503) and a < 4: time.sleep(20); continue
            sys.exit(f"HTTP {e.code} {e.read()[:300]}")
    got = json.loads(d["candidates"][0]["content"]["parts"][0]["text"])
    for l, w in zip(lines, got): out[l[1]] = w
    json.dump(out, open('vo/words.json', 'w'), indent=1)
print(len(out), 'lines;', out['v01'], out['v15'])
