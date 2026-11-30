#!/bin/bash
# Percepção para avaliação de experiência (CPU, sem API paga): quadros uniformes + transcrição em português.
# Uso: motor/percepcao/avaliar.sh epNN [quadros=40]
# Saída: episodios/epNN/build/avaliacao/ (frame_*.jpg e transcript.txt). Depois, o Claude abre os quadros com Read e escreve canal/avaliacoes/epNN.md
set -euo pipefail
cd "$(dirname "$0")/../.."
EP="${1:?uso: avaliar.sh epNN [quadros]}"; Q="${2:-40}"
export PATH="$HOME/.local/bin:$PATH"
OUT="episodios/$EP/build/avaliacao"; rm -rf "$OUT"; mkdir -p "$OUT"
FRAME_MODE=uniform MAX_FRAMES="$Q" FRAME_WIDTH=640 \
  bash motor/percepcao/video-context/extract.sh "episodios/$EP/$EP.mp4" "$OUT" > "$OUT/log.txt" 2>&1
echo "quadros: $(ls "$OUT"/frame_*.jpg | wc -l) · transcrição: $(wc -c < "$OUT/transcript.txt") bytes em $OUT/transcript.txt"
