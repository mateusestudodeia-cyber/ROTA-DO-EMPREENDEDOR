#!/bin/bash
# Estúdio 3D em CPU: roteiro JSON -> vídeo MP4 com personagem 3D, câmera, emoção, gestos, voz e lip sync.
# Uso: bash criar.sh roteiros/teste.json saida.mp4
# Etapas: Python (narrar.py, voz Kokoro + envelope) -> Python (planejar.py) -> Node/JS (renderizar.js + estudio.js,
#         Three.js no Chromium via SwiftShader) em PARTES paralelas -> ffmpeg (gradação quente, vinheta, áudio).
set -euo pipefail
DIR=$(cd "$(dirname "$0")" && pwd)
ROTEIRO=$(readlink -f "$1"); SAIDA=$(readlink -f "${2:-$DIR/saida.mp4}")
PARTES=${PARTES:-3}
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
PY=/home/user/estudio/.venv/bin/python

echo "== 1/4 narração"
if grep -q '"fala"' "$ROTEIRO"; then
  "$PY" "$DIR/narrar.py" "$ROTEIRO" "$TMP/narrado.json" "$TMP/voz.wav"
else
  cp "$ROTEIRO" "$TMP/narrado.json"
fi

echo "== 2/4 planejamento"
python3 "$DIR/planejar.py" "$TMP/narrado.json" "$TMP/shots.json"
N=$(python3 -c "import json;print(json.load(open('$TMP/shots.json'))['frames'])")

echo "== 3/4 render ($N quadros em $PARTES partes)"
S=$(( (N + PARTES - 1) / PARTES ))
for k in $(seq 0 $((PARTES - 1))); do
  A=$((k * S)); B=$(( (k + 1) * S < N ? (k + 1) * S : N ))
  [ "$A" -lt "$B" ] || continue
  node "$DIR/renderizar.js" "$TMP/shots.json" "$TMP/parte$k.mp4" $A $B > "$TMP/log$k.txt" 2>&1 &
done
wait
for k in $(seq 0 $((PARTES - 1))); do [ -f "$TMP/parte$k.mp4" ] && echo "file '$TMP/parte$k.mp4'"; done > "$TMP/partes.txt"
tail -n 2 "$TMP"/log*.txt | grep -v '^$' || true
ffmpeg -loglevel error -y -f concat -safe 0 -i "$TMP/partes.txt" -c copy "$TMP/video.mp4"

echo "== 4/4 finalização"
# gradação de "luz de fim de tarde": puxa vermelho/âmbar nos meios-tons, vinheta e um grão leve
GRADE="curves=r='0/0 0.5/0.56 1/1':g='0/0 0.5/0.5 1/0.97':b='0/0.02 0.5/0.44 1/0.9',vignette=PI/5,noise=alls=4:allf=t,format=yuv420p"
if [ -f "$TMP/voz.wav" ]; then
  ffmpeg -loglevel error -y -i "$TMP/video.mp4" -i "$TMP/voz.wav" -vf "$GRADE" -c:v libx264 -crf 18 -preset medium \
    -c:a aac -b:a 192k -af "loudnorm=I=-16:TP=-1.5" -shortest -movflags +faststart "$SAIDA"
else
  ffmpeg -loglevel error -y -i "$TMP/video.mp4" -vf "$GRADE" -c:v libx264 -crf 18 -preset medium -movflags +faststart "$SAIDA"
fi
echo "PRONTO: $SAIDA"
