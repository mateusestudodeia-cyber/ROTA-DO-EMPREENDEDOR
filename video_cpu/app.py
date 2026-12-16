#!/usr/bin/env python3
"""App web (Flask): digite um prompt e receba um MP4 gerado localmente, só com CPU.

Uso: .venv/bin/python app.py   ->  abra http://127.0.0.1:5000
"""
import os
import threading
import time
import uuid

from flask import Flask, render_template_string, request, send_from_directory

from gerar import gerar

AQUI = os.path.dirname(os.path.abspath(__file__))
SAIDAS = os.path.join(AQUI, "saidas")
os.makedirs(SAIDAS, exist_ok=True)
app = Flask(__name__)
trava = threading.Lock()  # uma geração por vez: a CPU inteira vai para ela

PAGINA = """<!doctype html><html lang="pt-br"><meta charset="utf-8"><title>Vídeo por IA, só CPU</title>
<style>body{font-family:system-ui,sans-serif;max-width:720px;margin:40px auto;padding:0 16px;color:#222}
textarea{width:100%;height:90px;font-size:16px}label{display:inline-block;margin:8px 12px 8px 0}
button{font-size:16px;padding:10px 20px}video{width:100%;margin-top:16px;border-radius:8px}.info{color:#666}</style>
<h1>Gerador de vídeo por IA (só CPU)</h1>
<form method="post">
 <textarea name="prompt" placeholder="Descreva a cena em inglês, ex.: a cute cartoon fox dancing in the rain">{{ prompt }}</textarea><br>
 <label>Quadros <input name="quadros" type="number" value="{{ quadros }}" min="8" max="32"></label>
 <label>Passos <input name="passos" type="number" value="{{ passos }}" min="5" max="50"></label>
 <label>Tamanho <select name="tamanho">{% for t in [256, 320, 384] %}<option {{ 'selected' if t == tamanho }}>{{ t }}</option>{% endfor %}</select></label>
 <label>Semente <input name="semente" type="number" value="{{ semente }}"></label><br>
 <button>Gerar vídeo</button>
</form>
<p class="info">Leva alguns minutos: tudo roda no processador. Mais quadros, passos ou tamanho = mais tempo.</p>
{% if video %}<video src="/saidas/{{ video }}" controls autoplay loop></video><p class="info">Gerado em {{ seg }} s.</p>{% endif %}
{% if erro %}<p style="color:#b00">{{ erro }}</p>{% endif %}
</html>"""


@app.route("/", methods=["GET", "POST"])
def inicio():
    d = {"prompt": "", "quadros": 16, "passos": 25, "tamanho": 256, "semente": 42, "video": None, "seg": 0, "erro": None}
    if request.method == "POST":
        try:
            d.update(prompt=request.form["prompt"].strip(),
                     quadros=max(8, min(32, int(request.form.get("quadros", 16)))),
                     passos=max(5, min(50, int(request.form.get("passos", 25)))),
                     tamanho=int(request.form.get("tamanho", 256)) if request.form.get("tamanho") in ("256", "320", "384") else 256,
                     semente=int(request.form.get("semente", 42)))
            if not d["prompt"]:
                raise ValueError("escreva um prompt")
            nome = f"{time.strftime('%Y%m%d_%H%M%S')}_{uuid.uuid4().hex[:6]}.mp4"
            with trava:
                _, seg = gerar(d["prompt"], os.path.join(SAIDAS, nome), d["quadros"], d["passos"], d["tamanho"], d["semente"])
            d.update(video=nome, seg=round(seg))
        except Exception as e:  # mostra o erro na página em vez de derrubar o servidor
            d["erro"] = f"Erro: {e}"
    return render_template_string(PAGINA, **d)


@app.route("/saidas/<path:nome>")
def saidas(nome):
    return send_from_directory(SAIDAS, nome)


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=int(os.environ.get("PORTA", 5000)), threaded=True)
