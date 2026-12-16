#!/usr/bin/env python3
"""Diretor: roteiro JSON -> cenas geradas por IA (Wan 2.2 via stable-diffusion.cpp, só CPU) -> vídeo final.

Cada cena vira um clipe curto (2 a 4 s, resolução baixa e barata) ou, no modo "imagem", um quadro
animado com Ken Burns. Depois: interpolação para 24 fps, aumento de resolução, narração e montagem.

Uso:
  python3 pipeline/diretor.py roteiro.json saida.mp4 [--seco]
"""
import argparse
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
MOTORES = os.environ.get("MOTORES", "/home/user/motores")
SD = os.path.join(MOTORES, "stable-diffusion.cpp/build/bin/sd-cli")
MOD = os.path.join(MOTORES, "modelos")
PY_VOZ = "/home/user/estudio/.venv/bin/python"

# Linguagem de câmera em inglês (o Wan entende melhor)
CAMERA = {
    "geral": "wide establishing shot",
    "medio": "medium shot",
    "close": "close-up on the face, shallow depth of field",
    "plongee": "high-angle shot looking down",
    "contra_plongee": "low-angle shot looking up",
    "travelling": "slow dolly-in camera movement",
    "lateral": "smooth tracking shot moving sideways",
}
ESTILO = ("Pixar-style 3D animation, expressive characters, warm cinematic lighting, soft shadows, "
          "depth of field, rich colors, high detail")
# Ken Burns: (zoom inicial, zoom final, deslocamento x, deslocamento y) aplicados sobre uma imagem
KEN_BURNS = {
    "aproximar": (1.0, 1.25, 0.0, 0.0),
    "afastar": (1.25, 1.0, 0.0, 0.0),
    "esquerda": (1.15, 1.15, 0.08, 0.0),
    "direita": (1.15, 1.15, -0.08, 0.0),
    "subir": (1.15, 1.15, 0.0, 0.08),
}


def prompt_da_cena(r, c):
    partes = []
    for n in c.get("personagens", []):
        partes.append(r.get("personagens", {}).get(n, n))
    if c.get("acao"):
        partes.append(c["acao"])
    cen = r.get("cenarios", {}).get(c.get("cenario", ""), c.get("cenario", ""))
    if cen:
        partes.append("in " + cen)
    partes.append(CAMERA.get(c.get("camera", "medio"), c.get("camera", "")))
    return ". ".join(p for p in partes if p) + ". " + r.get("estilo", ESTILO)


def sd_cli(prompt, saida, largura, altura, quadros, semente, imagem=None):
    """Chama o stable-diffusion.cpp com o preset FastWan de 3 passos (LCM, sigmas treinados)."""
    cmd = [SD, "-M", "vid_gen",
           "--diffusion-model", os.path.join(MOD, "fastwan_q8_0.gguf"),
           "--vae", os.path.join(MOD, "wan2.2_vae.safetensors"),
           "--t5xxl", os.path.join(MOD, "umt5-xxl-encoder-Q5_K_M.gguf"),
           "-p", prompt,
           "--sampling-method", "lcm", "--steps", "3", "--cfg-scale", "1", "--sigmas", "1,0.757,0.522,0",
           "-W", str(largura), "-H", str(altura), "--video-frames", str(quadros), "--fps", "16",
           "--vae-tiling", "--vae-tile-size", "256x256",
           "-t", str(os.cpu_count() or 4), "-s", str(semente), "-o", saida]
    if imagem:
        cmd += ["-i", imagem]
    t = time.time()
    p = subprocess.run(cmd, capture_output=True, text=True)
    if p.returncode != 0 or not os.path.exists(saida):
        sys.exit(f"[diretor] sd-cli falhou:\n{p.stderr[-1500:]}")
    return time.time() - t


def ken_burns(img, saida, dur, largura, altura, mov):
    z0, z1, dx, dy = KEN_BURNS.get(mov, KEN_BURNS["aproximar"])
    n = int(round(dur * 24))
    # zoompan trabalha melhor numa imagem grande: amplia 4x antes e reduz no fim
    vf = (f"scale={largura * 4}:{altura * 4},"
          f"zoompan=z='{z0}+({z1}-{z0})*on/{n}':"
          f"x='iw/2-(iw/zoom/2)+{dx}*iw*on/{n}':y='ih/2-(ih/zoom/2)+{dy}*ih*on/{n}':"
          f"d={n}:s={largura}x{altura}:fps=24")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", img, "-vf", vf, "-frames:v", str(n),
                    "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", saida], check=True)


def acabamento(entrada, saida, dur, largura_final, altura_final):
    """16 fps -> 24 fps com interpolação por movimento, aumento de resolução e duração exata da cena."""
    vf = (f"minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,"
          f"scale={largura_final}:{altura_final}:flags=lanczos,unsharp=5:5:0.6,"
          f"tpad=stop_mode=clone:stop_duration={dur},trim=duration={dur},setpts=PTS-STARTPTS")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", entrada, "-vf", vf, "-an",
                    "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", saida], check=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("roteiro"); ap.add_argument("saida")
    ap.add_argument("--seco", action="store_true", help="só mostra os prompts")
    a = ap.parse_args()
    r = json.load(open(a.roteiro, encoding="utf-8"))
    W, H = r.get("largura", 288), r.get("altura", 512)           # geração barata, vertical
    WF, HF = r.get("largura_final", 720), r.get("altura_final", 1280)
    cenas = r["cenas"]
    for i, c in enumerate(cenas, 1):
        c["_prompt"] = prompt_da_cena(r, c)
        print(f"[cena {i}] {c.get('modo', 'video')} | {c['_prompt']}")
    if a.seco:
        return

    tmp = tempfile.mkdtemp(prefix="diretor_")
    prontos = []
    durs = [float(c.get("dur", 3.0)) for c in cenas]

    # narração primeiro: a duração de cada cena se ajusta à fala
    tem_fala = any(c.get("fala") for c in cenas)
    if tem_fala:
        nj = {"fps": 24, "voz": r.get("voz", "pf_dora"), "shots": [{"dur": d, "fala": c.get("fala", "")} for d, c in zip(durs, cenas)]}
        json.dump(nj, open(f"{tmp}/n.json", "w"), ensure_ascii=False)
        subprocess.run([PY_VOZ, os.path.join(RAIZ, "estudio3d/narrar.py"), f"{tmp}/n.json", f"{tmp}/n2.json", f"{tmp}/voz.wav"], check=True)
        durs = [s["dur"] for s in json.load(open(f"{tmp}/n2.json"))["shots"]]

    for i, (c, dur) in enumerate(zip(cenas, durs), 1):
        bruto = f"{tmp}/c{i:02d}.avi"
        semente = c.get("semente", 1000 + i)
        if c.get("modo") == "imagem":
            # um único quadro do Wan (barato) animado com movimento de câmera em FFmpeg
            seg = sd_cli(c["_prompt"], bruto, W, H, 1, semente)
            png = f"{tmp}/c{i:02d}.png"
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", bruto, "-frames:v", "1", png], check=True)
            ken_burns(png, f"{tmp}/k{i:02d}.mp4", dur, WF, HF, c.get("movimento", "aproximar"))
            prontos.append(f"{tmp}/k{i:02d}.mp4")
        else:
            quadros = int(c.get("quadros", 33))  # 33 quadros a 16 fps ≈ 2 s (o Wan pede 4n+1)
            img = None
            if c.get("continuar") and i > 1:      # continuidade: começa do último quadro da cena anterior
                img = f"{tmp}/ult{i - 1:02d}.png"
            seg = sd_cli(c["_prompt"], bruto, W, H, quadros, semente, img)
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-sseof", "-0.1", "-i", bruto, "-frames:v", "1", f"{tmp}/ult{i:02d}.png"], check=True)
            acabamento(bruto, f"{tmp}/a{i:02d}.mp4", dur, WF, HF)
            prontos.append(f"{tmp}/a{i:02d}.mp4")
        print(f"[diretor] cena {i}/{len(cenas)} pronta ({seg:.0f} s no motor)", flush=True)

    open(f"{tmp}/lista.txt", "w").write("".join(f"file '{p}'\n" for p in prontos))
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{tmp}/lista.txt", "-c", "copy", f"{tmp}/video.mp4"], check=True)
    grade = "curves=r='0/0 0.5/0.54 1/1':b='0/0.02 0.5/0.47 1/0.95',vignette=PI/6,format=yuv420p"
    cmd = ["ffmpeg", "-loglevel", "error", "-y", "-i", f"{tmp}/video.mp4"]
    if tem_fala:
        cmd += ["-i", f"{tmp}/voz.wav", "-c:a", "aac", "-b:a", "192k", "-af", "loudnorm=I=-16:TP=-1.5", "-shortest"]
    cmd += ["-vf", grade, "-c:v", "libx264", "-crf", "18", "-movflags", "+faststart", a.saida]
    subprocess.run(cmd, check=True)
    shutil.rmtree(tmp, ignore_errors=True)
    print(f"PRONTO: {a.saida}")


if __name__ == "__main__":
    main()
