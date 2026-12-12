#!/usr/bin/env bash
# Inventário local do computador para produção de custo zero.
# Não imprime valores de variáveis secretas. Uso: bash inventario.sh
set -uo pipefail

echo "== Sistema =="
uname -srm
echo "CPU: $(nproc 2>/dev/null || echo '?') núcleos"
if command -v free >/dev/null 2>&1; then
  free -h | awk '/^Mem:/{print "RAM: "$2" total, "$7" disponível"}'
fi
echo "Disco livre (pasta atual): $(df -h . 2>/dev/null | awk 'NR==2{print $4}')"
echo "Relógio (São Paulo): $(TZ=America/Sao_Paulo date '+%F %T %Z')"

echo
echo "== GPU =="
if command -v nvidia-smi >/dev/null 2>&1; then
  nvidia-smi --query-gpu=name,memory.total,memory.free --format=csv,noheader
else
  echo "nenhuma GPU NVIDIA detectada (nvidia-smi ausente): geração local de vídeo não é viável"
fi

echo
echo "== Ferramentas =="
for t in python3 ffmpeg ffprobe blender node rtk; do
  if command -v "$t" >/dev/null 2>&1; then
    echo "$t: $(command -v "$t")"
  else
    echo "$t: AUSENTE"
  fi
done
if command -v ffmpeg >/dev/null 2>&1; then
  ffmpeg -version 2>/dev/null | head -1
  if ffmpeg -buildconf 2>/dev/null | grep -q -- '--enable-nonfree'; then
    echo "ALERTA ffmpeg: build com --enable-nonfree. Não redistribuir."
  elif ffmpeg -buildconf 2>/dev/null | grep -q -- '--enable-gpl'; then
    echo "ffmpeg: build com --enable-gpl. Verifique a licença antes de redistribuir."
  fi
fi

echo
echo "== Cobrança (alertas, sem valores) =="
if [[ -n "${ANTHROPIC_API_KEY:-}" ]]; then
  echo "ALERTA: ANTHROPIC_API_KEY está definida. Não use; peça ao dono para remover ou desativar a variável."
else
  echo "ANTHROPIC_API_KEY: não definida (ok)"
fi
