#!/bin/bash
# Folha de conferência: 1 quadro por plano (no meio dele) de episodios/<slug>/<slug>.mp4, em grade 4xN.
# Compare com cerebro/biblioteca_visual/*.jpg antes de entregar. Nunca abra o vídeo inteiro.
# Uso: bash cerebro/conferir.sh <slug>   → episodios/<slug>/build/folha.jpg
set -e
cd "$(dirname "$(readlink -f "$0")")/.."
S=$1; D=episodios/$S; B=$D/build; T=$B/conf; rm -rf $T; mkdir -p $T
node -e "const t=require('./$B/timeline.json'),c={};for(const f of t.falas){c[f.cena]=c[f.cena]||[f.ini,f.fim];c[f.cena][1]=f.fim}
console.log(Object.values(c).map(([a,b])=>Math.max(a+.9,(a+b)/2).toFixed(2)).join(' '))" > $T/ts
i=0; for t in $(cat $T/ts); do ffmpeg -loglevel error -y -ss $t -i $D/$S.mp4 -frames:v 1 -vf scale=480:270 $T/$(printf %02d $i).jpg; i=$((i+1)); done
ffmpeg -loglevel error -y -i $T/%02d.jpg -vf "tile=4x$(( (i+3)/4 )):padding=4:color=white" -frames:v 1 $B/folha.jpg
echo "FOLHA: $B/folha.jpg ($i planos)"
