# Reel 3 source ("Same Squad, Same Loss")

Cartoon skit (original cast, inspired by adult-swim-era sci-fi sitcom cartoons, via the Lemo-Opuscar "Sci-Fi Sitcom Toon" engine `toon.js` / `chars.js`) plus heavy-cut motion graphics. Vertical 1080×1920, 24 fps.

Voice: Gemini TTS, voice "Puck". `tools/make_vo.sh` generates four chunks (the key is read from the file named by `GEMINI_KEY_FILE`, never stored here), `tools/align_vo.py` cuts them into one clip per line, `tools/check_vo.py` transcribes every clip to verify it.

Build inside a Lemo-Opuscar clone (`films/fmt-reel2/`), from the library root:
```sh
F=films/fmt-reel2
node core/render/events.mjs $F --size 1080x1920
LIB=$PWD .venv/bin/python $F/mix.py
node core/render/video.mjs $F --fps 24 --size 1080x1920 --out $F/out/video.mp4
sh core/render/mux.sh $F/out/video.mp4 $F/out/mix.wav $F/fmt-reel-same-squad.mp4 24 0   # ffmpeg 7+
```
Fonts (OFL, Google Fonts): Baloo 2, Titan One, VT323.
