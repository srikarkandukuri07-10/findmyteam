# Reel 2 source ("Zero Backend")

The film is made in code with the Lemo-Opuscar toolkit (github.com/lemomo-ai/lemo-opuscar), style "Dark Tech Keynote", vertical 1080×1920.
Script: `../reel-02-zero-backend.md`. Treatment: `TREATMENT.md`. Credits: `CREDITS`.

To rebuild: clone Lemo-Opuscar, run its `setup.sh deps voice music`, copy this folder to `films/fmt-reel/`, then from the library root:

```sh
F=films/fmt-reel
sh $F/fonts.sh                                   # fonts (edit the path at the top first)
.venv/bin/python core/tts/tts.py $F/lines.json $F/voices
node core/render/events.mjs $F --size 1080x1920
LIB=$PWD .venv/bin/python $F/mix.py
node core/render/video.mjs $F --fps 24 --size 1080x1920 --out $F/out/video.mp4
sh core/render/mux.sh $F/out/video.mp4 $F/out/mix.wav $F/fmt-reel-zero-backend.mp4 24 0   # needs ffmpeg 7+
```
