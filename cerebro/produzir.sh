#!/bin/bash
# Produz um vídeo do cérebro do estilo: narração no ritmo da referência (frases coladas, corte seco), render v2 com textura.
# Uso: bash cerebro/produzir.sh <slug>
set -e
cd "$(dirname "$(readlink -f "$0")")/.."
RITMO_V2=1 GAP_CENA=${GAP_CENA:-.12} ESTILO=v2 bash motor/produzir.sh "$1"
