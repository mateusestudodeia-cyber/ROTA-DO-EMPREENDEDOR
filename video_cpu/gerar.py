#!/usr/bin/env python3
"""Gerador de vídeo por IA 100% local, só CPU (Hugging Face diffusers).

Uso na linha de comando:
  .venv/bin/python gerar.py "a cute cartoon fox dancing in the rain" saida.mp4 [--quadros 16] [--passos 25] [--tamanho 256]

Modelo padrão: damo-vilab/text-to-video-ms-1.7b (texto -> vídeo, ~1,7 bilhão de parâmetros).
Os pesos são baixados do Hugging Face na primeira vez e ficam no cache (~/.cache/huggingface).
"""
import argparse
import os
import time

import torch
from diffusers import DiffusionPipeline
from diffusers.utils import export_to_video

MODELO = os.environ.get("MODELO_VIDEO", "damo-vilab/text-to-video-ms-1.7b")
torch.set_num_threads(os.cpu_count() or 4)

_pipe = None


def carregar():
    """Carrega o modelo uma vez só (o app web reaproveita entre pedidos)."""
    global _pipe
    if _pipe is None:
        t = time.time()
        # baixa a variante fp16 (metade do tamanho) e converte para fp32, que é o que a CPU calcula bem
        _pipe = DiffusionPipeline.from_pretrained(MODELO, variant="fp16", torch_dtype=torch.float32)
        _pipe.to("cpu")
        _pipe.set_progress_bar_config(disable=True)
        print(f"[gerar] modelo carregado em {time.time() - t:.0f} s")
    return _pipe


def gerar(prompt, saida, quadros=16, passos=25, tamanho=256, semente=42, fps=8, negativo=None):
    pipe = carregar()
    t = time.time()
    g = torch.Generator("cpu").manual_seed(semente)
    with torch.inference_mode():
        r = pipe(prompt, negative_prompt=negativo, num_frames=quadros, num_inference_steps=passos,
                 height=tamanho, width=tamanho, generator=g)
    frames = r.frames[0]
    export_to_video(frames, saida, fps=fps)
    seg = time.time() - t
    print(f"[gerar] {quadros} quadros {tamanho}x{tamanho}, {passos} passos em {seg:.0f} s -> {saida}")
    return saida, seg


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("prompt")
    ap.add_argument("saida")
    ap.add_argument("--quadros", type=int, default=16)
    ap.add_argument("--passos", type=int, default=25)
    ap.add_argument("--tamanho", type=int, default=256)
    ap.add_argument("--semente", type=int, default=42)
    ap.add_argument("--negativo", default="blurry, low quality, distorted, watermark, text")
    a = ap.parse_args()
    gerar(a.prompt, a.saida, a.quadros, a.passos, a.tamanho, a.semente, negativo=a.negativo)
