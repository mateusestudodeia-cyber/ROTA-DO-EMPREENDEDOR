#!/bin/bash
# Roda QUALQUER comando do projeto pelo RTK (mostra só erros/avisos e o resultado final). Sem RTK, roda normal.
# Uso: motor/r.sh <comando...>   ex.: motor/r.sh python3 motor/cortes.py ep03 8
# Para ver a saída completa de um comando (ex.: agenda_hoje.py, titulos.py), use-o direto sem r.sh.
export PATH="$HOME/.local/bin:$PATH"
if command -v rtk >/dev/null 2>&1; then exec rtk err "$@"; else exec "$@"; fi
