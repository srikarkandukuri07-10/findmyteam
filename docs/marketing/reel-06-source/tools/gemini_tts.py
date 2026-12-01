"""Gemini TTS: python gemini_tts.py <voice> <out.wav> "<text>" [style]. Key is read from GEMINI_KEY_FILE."""
import sys, os, json, base64, wave, urllib.request
voice, out, text = sys.argv[1], sys.argv[2], sys.argv[3]
style = sys.argv[4] if len(sys.argv) > 4 else "Say energetically, like a cheeky young Indian narrator"
model = os.environ.get('GEMINI_TTS_MODEL', 'gemini-3.8-flash-tts')
key = open(os.environ['GEMINI_KEY_FILE']).read().strip()
body = {"contents": [{"parts": [{"text": f"{style}: {text}"}]}],
        "generationConfig": {"responseModalities": ["AUDIO"],
                             "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}
req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
                             data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": key})
import time
for attempt in range(6):
    try:
        d = json.load(urllib.request.urlopen(req, timeout=180)); break
    except urllib.error.HTTPError as e:
        if e.code == 429 and attempt < 5: time.sleep(25); continue   # free tier: a few requests per minute
        sys.exit(f"HTTP {e.code}: {e.read()[:400].decode(errors='replace')}")
part = d["candidates"][0]["content"]["parts"][0]["inlineData"]
pcm = base64.b64decode(part["data"])
rate = 24000
if "rate=" in part.get("mimeType", ""): rate = int(part["mimeType"].split("rate=")[1].split(";")[0])
with wave.open(out, "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(pcm)
print(out, round(len(pcm) / 2 / rate, 2), "s")
