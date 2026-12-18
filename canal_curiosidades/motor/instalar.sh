#!/bin/bash
# Reinstala o que o motor usa (o container da nuvem é efêmero).
set -e
cd "$(dirname "$0")"
npm install --no-audit --no-fund
/home/user/estudio/.venv/bin/pip install -q faster-whisper
mkdir -p /home/user/openmontageinc /home/user/0xpratzyy
[ -d /home/user/openmontageinc/openmontage ] || GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 https://github.com/OpenMontageInc/openmontage /home/user/openmontageinc/openmontage
[ -d /home/user/0xpratzyy/dissect ] || GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 https://github.com/0xpratzyy/dissect /home/user/0xpratzyy/dissect
[ -d /home/user/dev-isaacmello/extreme-motion-design ] || GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 https://github.com/dev-isaacmello/extreme-motion-design /home/user/dev-isaacmello/extreme-motion-design  # stock.py: b-roll de acervo livre
(cd /home/user/openmontageinc/openmontage && [ -x .venv/bin/python ] || make setup)
command -v tesseract >/dev/null || apt-get install -y tesseract-ocr tesseract-ocr-por
