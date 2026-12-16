#!/bin/bash
# Instala o estúdio 3D numa máquina nova. Idempotente.
# Precisa de: Node 18+, ffmpeg, Playwright com Chromium, e o ambiente de voz do projeto (bash motor/preparar_ambiente.sh).
set -euo pipefail
cd "$(dirname "$0")"
npm install --no-audit --no-fund
# Personagem de exemplo (VRM 1.0, repositório pixiv/three-vrm, licença MIT), fixado num commit.
VRM_URL=https://raw.githubusercontent.com/pixiv/three-vrm/52e006029a3180f004a3fcbcdbfe2cb8ee193d89/packages/three-vrm/examples/models/VRM1_Constraint_Twist_Sample.vrm
[ -s public/personagem.vrm ] || curl -fsSL -o public/personagem.vrm "$VRM_URL"
mkdir -p saidas
[ -x /home/user/estudio/.venv/bin/python ] || echo "AVISO: ambiente de voz ausente. Rode: bash ../motor/preparar_ambiente.sh"
echo "estúdio 3D pronto"
