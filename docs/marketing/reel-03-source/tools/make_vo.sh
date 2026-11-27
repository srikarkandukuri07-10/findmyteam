#!/bin/sh
# Generates the four narration chunks with Gemini (voice Puck), one request each.
set -e
cd "$(dirname "$0")/.."
for C in A B C D; do
  [ -s vo/chunk_$C.wav ] && continue
  T=$(python3 -c "import json,sys;print('\n\n'.join(l[2] for l in json.load(open('vo_lines.json')) if l[0]=='$C'))")
  python3 tools/gemini_tts.py Puck vo/chunk_$C.wav "$T"
done
