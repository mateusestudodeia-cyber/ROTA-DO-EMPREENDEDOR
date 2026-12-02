#!/bin/bash
# Animação + edição lado a lado. Gera o vídeo com a camada de edição profissional (HyperFrames), sem áudio:
#   1) render do motor em CAMADAS=base (sem textos de destaque, contadores, legenda e marca)
#   2) motor/hf_edicao.js gera a camada de edição do MESMO cenas.js (nada fica em duplicidade)
#   3) hyperframes render monta tudo → episodios/<ep>/build/video_hf.mp4
# Uso: motor/hf_edicao.sh epNN [ini_s] [fim_s]     (janela opcional, para testes)
# Depois: HF_VIDEO=episodios/<ep>/build/video_hf.mp4 motor/finalizar.sh epNN (mistura o áudio e normaliza).
# Privacidade: telemetria do HyperFrames desligada (DO_NOT_TRACK, HYPERFRAMES_NO_TELEMETRY). Render só local, em CPU.
set -e; cd "$(dirname "$0")/.."; EP=$1; W0=${2:-0}; B=episodios/$EP/build
export DO_NOT_TRACK=1 HYPERFRAMES_NO_TELEMETRY=1 PUPPETEER_SKIP_DOWNLOAD=1
export HYPERFRAMES_BROWSER_PATH="${HYPERFRAMES_BROWSER_PATH:-$(ls /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell 2>/dev/null | head -1)}"
W1=${3:-$(node -e "console.log(require('./$B/timeline.json').duracao)")}
F0=$(node -e "console.log(Math.round($W0*30))"); F1=$(node -e "console.log(Math.ceil($W1*30))"); P=3; S=$(( (F1-F0+P-1)/P ))
mkdir -p $B/hf/assets
for k in 0 1 2; do CAMADAS=base node motor/render.js $EP $((F0+k*S)) $(( F0+(k+1)*S<F1 ? F0+(k+1)*S : F1 )) $B/basep$k.mp4 & done; wait
printf "file '%s'\n" $PWD/$B/basep0.mp4 $PWD/$B/basep1.mp4 $PWD/$B/basep2.mp4 > $B/basep.txt
ffmpeg -loglevel error -y -f concat -safe 0 -i $B/basep.txt -c copy $B/hf/assets/base.mp4
rm -f $B/basep?.mp4 $B/basep.txt
cp motor/hf_modelo/gsap.min.js $B/hf/assets/gsap.min.js; cp motor/hf_modelo/hyperframes.json motor/hf_modelo/meta.json $B/hf/
node motor/hf_edicao.js $EP $W0 $W1 $B/hf
(cd $B/hf && npx --yes hyperframes@0.10.10 render --output ../video_hf.mp4 2>&1 | grep -E "rendered in|Error|error" | head -3)
echo "pronto: $B/video_hf.mp4"
