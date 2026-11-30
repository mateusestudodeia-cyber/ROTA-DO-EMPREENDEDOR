#!/bin/bash
# Percepção de um episódio para avaliação de experiência (CPU, sem API paga, transcrição local whisper.cpp).
# Uso: motor/percepcao/avaliar.sh epNN [quadros=40]
# Usa o watch-skill (gAmUssA/watch-skill, MIT) em motor/percepcao/watch/.
# Saída: episodios/epNN/build/avaliacao/ → frames/ (quadros JPG com t=) + report.md (transcrição com tempos).
# Depois o Claude abre os quadros com Read e escreve canal/avaliacoes/epNN.md pela rubrica canal/avaliacao_psicologica.md.
set -euo pipefail
cd "$(dirname "$0")/../.."
EP="${1:?uso: avaliar.sh epNN [quadros]}"; Q="${2:-40}"
export PATH="$HOME/.local/bin:$PATH"
export WATCH_WHISPER_CLI="${WATCH_WHISPER_CLI:-$HOME/.local/bin/whisper-cli}"
export WATCH_WHISPER_MODEL="${WATCH_WHISPER_MODEL:-$PWD/modelos/ggml-base.bin}"
export WATCH_WHISPER_LANGUAGE=pt
OUT="episodios/$EP/build/avaliacao"; rm -rf "$OUT"; mkdir -p "$(dirname "$OUT")"
python3 motor/percepcao/watch/scripts/watch.py "$PWD/episodios/$EP/$EP.mp4" --whisper local --no-scene-change \
  --max-frames "$Q" --out-dir "$PWD/$OUT" > "$PWD/episodios/$EP/build/avaliacao.log" 2>&1 \
  || { echo "falhou: ver episodios/$EP/build/avaliacao.log"; exit 1; }
echo "quadros: $(ls "$OUT/frames" | wc -l) · relatório: $OUT/report.md · transcrição: $OUT/report.md"
