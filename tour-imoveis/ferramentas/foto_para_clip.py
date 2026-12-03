#!/usr/bin/env python3
"""Foto -> clip de 5 s com movimento de câmera (grátis, local, sem marca d'água).
Uso: foto_para_clip.py foto.jpg saida.mp4 [avanco|recuo|esquerda|direita] [seg=5]
Movimento só de zoom/pan sobre a foto: preserva geometria, não inventa ambiente."""
import subprocess, sys
foto, saida = sys.argv[1], sys.argv[2]
mov = sys.argv[3] if len(sys.argv) > 3 else "avanco"
seg = float(sys.argv[4]) if len(sys.argv) > 4 else 5
fps, n = 30, int(float(seg) * 30)
W, H = 1080, 1920
# trabalha em 2x para suavidade; ease in/out via (1-cos)/2
t = f"(1-cos(PI*on/{n}))/2"
z = {"avanco": f"1.0+0.18*{t}", "recuo": f"1.18-0.18*{t}",
     "esquerda": "1.15", "direita": "1.15"}[mov]
x = {"esquerda": f"(iw-iw/zoom)*(1-{t})", "direita": f"(iw-iw/zoom)*{t}"}.get(mov, "iw/2-(iw/zoom/2)")
vf = (f"scale=-2:{H*2},crop={W*2}:{H*2},"
      f"zoompan=z='{z}':x='{x}':y='ih/2-(ih/zoom/2)':d={n}:s={W}x{H}:fps={fps},format=yuv420p")
subprocess.run(["ffmpeg","-loglevel","error","-y","-i",foto,"-vf",vf,"-t",str(seg),
                "-c:v","libx264","-crf","16",saida], check=True)
print("ok", saida)
