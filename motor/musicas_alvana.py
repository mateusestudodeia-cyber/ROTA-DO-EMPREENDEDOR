"""Baixa as faixas CC0 de musica/alvana_mapa.json (alvana-audio) e converte para musica/alvana/<pasta>__<nome>.wav (44,1 kHz, mono, RMS ~ -16 dB).
Uso: /home/user/estudio/.venv/bin/python motor/musicas_alvana.py   (só baixa o que falta; os .wav ficam fora do git)"""
import json, os, subprocess, glob, tempfile, urllib.request, numpy as np, soundfile as sf
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = f'{R}/musica/alvana'; os.makedirs(OUT, exist_ok=True)
mapa = json.load(open(f'{R}/musica/alvana_mapa.json', encoding='utf-8'))
ids = sorted({i for k, v in mapa.items() if not k.startswith('_') for i in v})
falta = [i for i in ids if not os.path.exists(f"{OUT}/{i.replace('/', '__')}.wav")]
print(len(ids), 'faixas no mapa;', len(falta), 'para baixar')
if falta:
    tmp = tempfile.mkdtemp()
    g = f'{tmp}/get.mjs'
    urllib.request.urlretrieve('https://raw.githubusercontent.com/seyedpouramir/alvana-audio/main/tools/get.mjs', g)
    subprocess.run(['node', g, 'get'] + ['music/' + i for i in falta], cwd=tmp, check=True)
    for i in falta:
        mp3 = glob.glob(f'{tmp}/**/music/{i}.mp3', recursive=True)[0]
        raw = f'{tmp}/x.wav'
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', mp3, '-ar', '44100', '-ac', '1', raw], check=True)
        a, sr = sf.read(raw, dtype='float32')
        a *= 10 ** (-16 / 20) / max(1e-6, float(np.sqrt(np.mean(a ** 2))))   # RMS -16 dB, como as trilhas originais
        a = np.clip(a, -.95, .95)
        sf.write(f"{OUT}/{i.replace('/', '__')}.wav", a, 44100)
        print('ok', i)
