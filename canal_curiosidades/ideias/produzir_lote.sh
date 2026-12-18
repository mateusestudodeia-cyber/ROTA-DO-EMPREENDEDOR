#!/bin/bash
# Produz os episódios em sequência (um render por vez: 4 núcleos da máquina).
cd /home/user/ROTA-DO-EMPREENDEDOR
for ep in 002_russia_plutao 003_buraco_mundo 004_fossa_marianas 005_sol_sumir; do
  echo "=== $ep $(date +%T)"
  /home/user/estudio/.venv/bin/python canal_curiosidades/motor/produzir.py canal_curiosidades/episodios/$ep
  echo "EXIT $ep $?"
done
echo "LOTE FIM $(date +%T)"
