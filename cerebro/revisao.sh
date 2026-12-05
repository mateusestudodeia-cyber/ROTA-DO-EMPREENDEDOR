#!/bin/bash
# Revisão antes de publicar (prompt 11 do guia do documentário animado): formato, folha a cada 10 s, volume e números na tela.
# Uso: bash cerebro/revisao.sh epNN   → episodios/epNN/build/revisao.md + folha10s_N.jpg (para o dono; o Claude lê só a folha por cena do conferir.sh)
set -e
cd "$(dirname "$(readlink -f "$0")")/.."
EP=$1; D=episodios/$EP; B=$D/build; V=$D/$EP.mp4; R=$B/revisao.md
{
echo "# Revisão de $EP ($(date +%d/%m/%Y))"
echo; echo "## Formato (esperado h264, 1920x1080, 30/1)"
ffprobe -v error -select_streams v:0 -show_entries stream=codec_name,width,height,r_frame_rate -show_entries format=duration,size -of compact=p=0 $V
echo; echo "## Volume (meta −14 LUFS ±1, pico < −1 dBTP)"
ffmpeg -hide_banner -nostats -i $V -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|LRA|Peak):" | sed 's/^ */- /'
echo; echo "## Números na tela × roteiro"
node -e "
const p=require('./$D/plano.json').planos, md=require('fs').readFileSync('$D/roteiro.md','utf8').replace(/\./g,'');
const nums=new Set();p.forEach(x=>{const g=x.grafico||{};[g.ate,g.de,...(g.valores||[])].forEach(v=>{if(typeof v==='number'&&v>1)nums.add(v)});[...(g.linhas||[]),g.manchete||''].join(' ').replace(/\./g,'').replace(/\d+/g,m=>{if(+m>1)nums.add(+m)})});
const falta=[...nums].filter(n=>!md.includes(String(n)));
console.log('- '+nums.size+' números distintos na tela; sem correspondência no roteiro: '+(falta.length?falta.join(', ')+'  ← CONFERIR':'nenhum'))"
} > $R
N=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $V | cut -d. -f1); k=0
for s in $(seq 0 300 $N); do k=$((k+1)); ffmpeg -loglevel error -y -ss $s -t 300 -i $V -vf "fps=1/10,scale=480:-1,tile=6x5" -frames:v 1 $B/folha10s_$k.jpg; done
echo "- folhas de 10 em 10 s: $k (build/folha10s_*.jpg)" >> $R
cat $R
