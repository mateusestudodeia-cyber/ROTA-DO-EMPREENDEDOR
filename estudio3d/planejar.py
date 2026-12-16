#!/usr/bin/env python3
"""Planejador de cenas (Python): lê um roteiro JSON e gera shots.json com tempos e quadros-chave.

Uso: python3 planejar.py roteiro.json shots.json

Formato do roteiro:
{
  "fps": 24,
  "shots": [
    {"dur": 3.0, "camera": "plongee", "expr": "sad", "gesto": "nenhum",
     "fala": "Ninguém me viu passar hoje."},
    {"dur": 2.5, "camera": "travelling", "de": "geral", "ate": "close",
     "expr": "surprised", "gesto": "apontar"}
  ]
}
Câmeras: geral, medio, close, plongee, contra_plongee, travelling (de -> ate).
Expressões (VRM): neutral, happy, angry, sad, relaxed, surprised.
Gestos: nenhum, acenar, apontar, bracos_abertos, bracos_cruzados.
"""
import json
import re
import sys

CENARIOS = {"estudio", "loja", "rua"}
CAMERAS = {"geral", "medio", "close", "plongee", "contra_plongee"}
EXPRS = {"neutral", "happy", "angry", "sad", "relaxed", "surprised"}
GESTOS = {"nenhum", "acenar", "apontar", "bracos_abertos", "bracos_cruzados"}


def erro(msg):
    sys.exit(f"[planejar] erro: {msg}")


def boca_da_fala(fala, dur):
    """Estimativa simples de sílabas por segundo para acionar a boca (lip sync aproximado)."""
    if not fala:
        return []
    palavras = fala.split()
    passo = dur / max(1, len(palavras))
    # cada palavra abre a boca por ~70% do seu espaço de tempo
    return [{"t": round(i * passo, 3), "d": round(passo * 0.7, 3)} for i in range(len(palavras))]


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    roteiro = json.load(open(sys.argv[1], encoding="utf-8"))
    fps = roteiro.get("fps", 24)
    t = 0.0
    saida = []
    for i, s in enumerate(roteiro.get("shots", []), 1):
        dur = float(s.get("dur", 0))
        if dur <= 0:
            erro(f"plano {i}: duração inválida")
        cam = s.get("camera", "medio")
        if cam == "travelling":
            if s.get("de") not in CAMERAS or s.get("ate") not in CAMERAS:
                erro(f"plano {i}: travelling precisa de 'de' e 'ate' válidos")
        elif cam not in CAMERAS:
            erro(f"plano {i}: câmera '{cam}' desconhecida")
        expr = s.get("expr", "neutral")
        if expr not in EXPRS:
            erro(f"plano {i}: expressão '{expr}' desconhecida")
        gesto = s.get("gesto", "nenhum")
        if gesto not in GESTOS:
            erro(f"plano {i}: gesto '{gesto}' desconhecido")
        saida.append({
            "n": i,
            "ini": round(t, 3),
            "fim": round(t + dur, 3),
            "camera": cam,
            "de": s.get("de"),
            "ate": s.get("ate"),
            "expr": expr,
            "gesto": gesto,
            "fala": s.get("fala", ""),
            "boca": boca_da_fala(s.get("fala", ""), dur),
        })
        t += dur
    out = {"fps": fps, "duracao": round(t, 3), "frames": int(round(t * fps)), "shots": saida}
    if roteiro.get("envelope"):  # vindo do narrar.py: a boca segue o áudio real
        out["envelope"] = roteiro["envelope"]
    cenario = roteiro.get("cenario", "estudio")
    if cenario not in CENARIOS:
        erro(f"cenário '{cenario}' desconhecido (use: {', '.join(sorted(CENARIOS))})")
    out["cenario"] = cenario
    personagem = roteiro.get("personagem", "personagem.vrm")
    if not re.fullmatch(r"[\w\-/]+\.vrm", personagem) or ".." in personagem:
        erro("personagem deve ser um arquivo .vrm dentro de public/ (ex.: personagens/joao.vrm)")
    out["personagem"] = personagem
    json.dump(out, open(sys.argv[2], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"[planejar] {len(saida)} planos, {t:.2f} s, {out['frames']} quadros -> {sys.argv[2]}")


if __name__ == "__main__":
    main()
