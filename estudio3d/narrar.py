#!/usr/bin/env python3
"""Narrador (Python + Kokoro, só CPU): gera a voz de cada plano, ajusta a duração do plano à fala
e calcula o envelope do áudio por quadro (lip sync guiado pelo som real).

Uso: python narrar.py roteiro.json roteiro_narrado.json audio.wav
Campo opcional no roteiro: "voz" (padrão pf_dora; outras pt-br: pm_alex, pm_santa) e "velocidade" (padrão 1.0).
"""
import json
import sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

MODELOS = '/home/user/estudio/modelos'
FOLGA = 0.35  # segundos de respiro depois de cada fala


def main():
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    entrada, saida_json, saida_wav = sys.argv[1:]
    roteiro = json.load(open(entrada, encoding='utf-8'))
    fps = roteiro.get('fps', 24)
    voz = roteiro.get('voz', 'pf_dora')
    vel = roteiro.get('velocidade', 1.0)
    k = Kokoro(f'{MODELOS}/kokoro-v1.0.onnx', f'{MODELOS}/voices-v1.0.bin')

    sr = None
    trilha = []
    for i, s in enumerate(roteiro['shots'], 1):
        fala = (s.get('fala') or '').strip()
        dur = float(s.get('dur', 2.0))
        if fala:
            amostras, sr_k = k.create(fala, voice=voz, speed=vel, lang='pt-br')
            sr = sr or sr_k
            amostras = np.asarray(amostras, dtype=np.float32)
            dur = max(dur, len(amostras) / sr + FOLGA)
        else:
            amostras = np.zeros(0, dtype=np.float32)
        s['dur'] = round(dur, 3)
        trilha.append((amostras, dur))
        print(f'[narrar] plano {i}: {dur:.2f} s  "{fala}"')

    sr = sr or 24000
    total = sum(d for _, d in trilha)
    audio = np.zeros(int(round(total * sr)) + sr, dtype=np.float32)
    t = 0.0
    for amostras, dur in trilha:
        ini = int(round((t + 0.1) * sr))  # a fala começa 0,1 s depois do corte
        audio[ini:ini + len(amostras)] = amostras[: max(0, len(audio) - ini)]
        t += dur
    audio = audio[: int(round(total * sr))]
    sf.write(saida_wav, audio, sr)

    # envelope por quadro: RMS da janela do quadro, normalizado e suavizado
    por_quadro = sr / fps
    n = int(round(total * fps))
    env = np.array([np.sqrt(np.mean(audio[int(f * por_quadro):int((f + 1) * por_quadro)] ** 2) + 1e-12) for f in range(n)])
    if env.max() > 0:
        env = env / np.percentile(env[env > 1e-4], 95) if np.any(env > 1e-4) else env
    env = np.clip(env, 0, 1)
    env = np.convolve(env, [0.25, 0.5, 0.25], mode='same')
    env[env < 0.08] = 0
    roteiro['envelope'] = [round(float(v), 3) for v in env]
    json.dump(roteiro, open(saida_json, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f'[narrar] {total:.2f} s de áudio -> {saida_wav}; envelope de {n} quadros')


if __name__ == '__main__':
    main()
