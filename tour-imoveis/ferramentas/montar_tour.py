#!/usr/bin/env python3
"""Monta o tour a partir de clips gerados por IA + plano JSON (speed ramp, trilha).
Uso: montar_tour.py plano.json saida.mp4
plano.json: {"musica": "trilha.mp3"|null, "fade_audio": 1.0, "largura":1080, "altura":1920,
  "clips":[{"arquivo":"c1.mp4","trechos":[{"ini":0,"fim":1.2,"vel":1.6},{"ini":1.2,"fim":2.6,"vel":1.1}]}]}
"""
import json, subprocess, sys, tempfile, pathlib

def run(cmd):
    subprocess.run(cmd, check=True)

def main(plano_path, saida):
    p = json.load(open(plano_path))
    w, h = p.get("largura", 1080), p.get("altura", 1920)
    base = pathlib.Path(plano_path).parent
    tmp = pathlib.Path(tempfile.mkdtemp())
    partes = []
    for i, c in enumerate(p["clips"]):
        for j, t in enumerate(c["trechos"]):
            out = tmp / f"{i:02d}_{j}.mp4"
            vf = (f"scale={w}:{h}:force_original_aspect_ratio=increase,crop={w}:{h},"
                  f"setpts=(PTS-STARTPTS)/{t['vel']},fps=30,format=yuv420p")
            run(["ffmpeg","-loglevel","error","-y","-ss",str(t["ini"]),"-to",str(t["fim"]),
                 "-i",str(base / c["arquivo"]),"-an","-vf",vf,
                 "-c:v","libx264","-crf","16",str(out)])
            partes.append(out)
    lista = tmp / "lista.txt"
    lista.write_text("".join(f"file '{x}'\n" for x in partes))
    video = tmp / "video.mp4"
    run(["ffmpeg","-loglevel","error","-y","-f","concat","-safe","0","-i",str(lista),"-c","copy",str(video)])
    dur = float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration",
          "-of","csv=p=0",str(video)]).decode())
    cmd = ["ffmpeg","-loglevel","error","-y","-i",str(video)]
    if p.get("musica"):
        f = p.get("fade_audio", 1.0)
        cmd += ["-i",str(base / p["musica"]),"-t",f"{dur:.3f}",
                "-af",f"afade=t=out:st={max(dur-f,0):.3f}:d={f}","-c:a","aac","-b:a","192k"]
    cmd += ["-c:v","libx264","-crf","18","-pix_fmt","yuv420p","-movflags","+faststart",saida]
    run(cmd)
    print(f"ok: {saida} ({dur:.1f}s)")

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
