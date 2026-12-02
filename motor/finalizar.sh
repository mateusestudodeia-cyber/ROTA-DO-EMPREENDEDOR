#!/bin/bash
# Codifica o vídeo final com normalização de áudio em duas passagens (−14 LUFS). Uso: motor/finalizar.sh epNN
# Usa build/video.mp4 e build/mix.wav já prontos (não re-renderiza).
set -e; cd "$(dirname "$0")/.."; EP=$1; B=episodios/$EP/build
M=$(ffmpeg -hide_banner -i $B/mix.wav -af loudnorm=I=-14:TP=-2:LRA=11:print_format=json -f null - 2>&1 | python3 -c "import sys,json;t=sys.stdin.read();d=json.loads(t[t.rindex('{'):]);print(f\"measured_I={d['input_i']}:measured_TP={d['input_tp']}:measured_LRA={d['input_lra']}:measured_thresh={d['input_thresh']}:offset={d['target_offset']}\")")
V=${HF_VIDEO:-$B/video.mp4}; ffmpeg -loglevel error -y -i $V -i $B/mix.wav -map 0:v -map 1:a -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p -af loudnorm=I=-14:TP=-2:LRA=11:$M:linear=true,alimiter=limit=0.68:level=disabled -ar 48000 -c:a aac -b:a 192k -shortest episodios/$EP/$EP.mp4
echo "finalizado: episodios/$EP/$EP.mp4"
