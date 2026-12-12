#!/usr/bin/env bash
# Valida um vídeo vertical antes de qualquer upload.
# Uso: bash validar.sh arquivo.mp4 [duracao_min=80] [duracao_max=600]
# Mínimo de 80 s (1 min 20 s) para monetização. Sai com código 1 se algo falhar.
set -uo pipefail

f="${1:?uso: validar.sh arquivo.mp4 [min] [max]}"
min="${2:-80}"
max="${3:-600}"
falhas=0

ok()  { echo "OK     $1"; }
ko()  { echo "FALHA  $1"; falhas=$((falhas + 1)); }

if [[ ! -s "$f" ]]; then
  echo "FALHA  arquivo ausente ou vazio: $f"
  exit 1
fi

if ! command -v ffprobe >/dev/null 2>&1; then
  echo "FALHA  ffprobe ausente (instale o FFmpeg)"
  exit 1
fi

streams=$(ffprobe -v error -show_entries stream=codec_type,codec_name,width,height,avg_frame_rate \
          -of csv=p=0 "$f") || { echo "FALHA  ffprobe não conseguiu abrir o arquivo"; exit 1; }
duracao=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")

# ffprobe imprime "codec,tipo,largura,altura,fps" (a ordem é a do ffprobe, não a pedida).
vid=$(grep -m1 ',video,' <<< "$streams" || true)
aud=$(grep -m1 ',audio,' <<< "$streams" || true)

echo "Arquivo: $f"
echo "Duração: ${duracao:-?} s"

if [[ -z "$vid" ]]; then
  ko "sem stream de vídeo"
else
  IFS=, read -r vcodec _ w h fps <<< "$vid"
  echo "Vídeo:   $vcodec ${w}x${h} @ ${fps}"

  if (( h > w )); then ok "orientação vertical"; else ko "orientação não é vertical (${w}x${h})"; fi
  if (( w * 16 == h * 9 )); then ok "proporção 9:16"; else ko "proporção não é 9:16 (${w}x${h})"; fi
  if (( w == 1080 && h == 1920 )); then ok "resolução 1080x1920"; else ko "resolução diferente de 1080x1920 (${w}x${h})"; fi

  if awk -v f="$fps" 'BEGIN{split(f,a,"/"); v=(a[2]>0)?a[1]/a[2]:0; exit !(v>=29 && v<=31)}'; then
    ok "taxa de quadros ~30 fps"
  else
    ko "taxa de quadros fora de 29–31 fps ($fps)"
  fi

  if [[ "$vcodec" == "h264" ]]; then ok "codec de vídeo H.264"; else ko "codec de vídeo $vcodec (use H.264 para compatibilidade)"; fi
fi

if [[ -z "$aud" ]]; then
  ko "sem stream de áudio"
else
  acodec=$(cut -d, -f1 <<< "$aud")
  if [[ "$acodec" == "aac" ]]; then ok "áudio AAC"; else ko "áudio $acodec (use AAC)"; fi
fi

if awk -v d="${duracao:-0}" -v a="$min" -v b="$max" 'BEGIN{exit !(d>=a && d<=b)}'; then
  ok "duração dentro de ${min}–${max} s"
else
  ko "duração ${duracao:-?} s fora de ${min}–${max} s"
fi

echo
if (( falhas == 0 )); then
  echo "RESULTADO: aprovado na checagem técnica (a revisão manual continua obrigatória)"
  exit 0
else
  echo "RESULTADO: $falhas falha(s). Não publique. Registre em qa.txt."
  exit 1
fi
