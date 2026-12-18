#!/bin/bash
# Espera o lote 002–005 terminar e produz o 006 (um render por vez: 4 núcleos).
while pgrep -f produzir_lote.sh >/dev/null; do sleep 30; done
cd /home/user/ROTA-DO-EMPREENDEDOR
echo "=== 006_olympus_mons $(date +%T)"
/home/user/estudio/.venv/bin/python canal_curiosidades/motor/produzir.py canal_curiosidades/episodios/006_olympus_mons
echo "EXIT 006 $?"
