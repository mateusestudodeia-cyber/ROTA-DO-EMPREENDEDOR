"""Produz um episódio do canal motivacional (estilo 3D: multidão cinza, herói ciano), do roteiro ao MP4.

Uso: python produzir.py <pasta_do_episodio> [--refazer-voz] [--so-video] [--vertical]

--vertical: 1080x1920 para Shorts/Reels/TikTok, sai em <slug>_9x16.mp4

1. narrar.py (motor do canal de curiosidades): voz Kokoro + tempo de cada palavra
2. props.json: roteiro + tempos
3. Remotion + @remotion/three: 1920x1080 30 fps, WebGL via ANGLE no chrome-headless-shell
4. áudio: trilha alta (o estilo de referência deixa a música só ~5 dB abaixo da voz),
   whoosh + impacto em cada corte com flash, efeitos pedidos no roteiro; loudnorm -14 LUFS
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

AQUI = Path(__file__).resolve().parent
CANAL = AQUI.parent
RAIZ = AQUI.parents[1]
SR = 48000
OM = Path('/home/user/openmontageinc/openmontage')
CHROMIUM = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell'
PY = '/home/user/estudio/.venv/bin/python'
NARRAR = RAIZ / 'canal_curiosidades' / 'motor' / 'narrar.py'
VOL = {'whoosh': 0.45, 'impact': 0.55, 'impacto_seco': 0.5, 'boom_grave': 0.8, 'subida_tensao': 0.35,
       'moedas_cair': 0.5, 'cha_ching': 0.5, 'passos': 0.4}


def sh(cmd, **kw):
    print('$', cmd if isinstance(cmd, str) else ' '.join(map(str, cmd)), file=sys.stderr)
    subprocess.run(cmd, check=True, shell=isinstance(cmd, str), **kw)


def carregar(nome):
    x, sr = sf.read(RAIZ / 'sfx' / f'{nome}.wav', dtype='float32', always_2d=True)
    x = x.mean(axis=1)
    if sr != SR:
        n = int(len(x) * SR / sr)
        x = np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x).astype(np.float32)
    return x


def eventos_sfx(beats):
    ev = []
    for i, b in enumerate(beats):
        c = b['cena']
        if i > 0:  # cada beat abre com flash branco: whoosh chegando + batida seca no quadro do flash
            ev += [(b['ini'] - 0.25, 'whoosh', 1.0), (b['ini'], 'impacto_seco', 0.8)]
        if b.get('sfx'):
            ev.append((b['ini'] + 0.05, b['sfx'], 1.0))
        if c['tipo'] == 'moedas':
            ev.append((b['ini'] + 0.15, 'moedas_cair', 1.0))
        if c['tipo'] == 'torre':
            ev.append((b['ini'] + 0.1, 'subida_tensao', 1.0))
    return ev


def trilha_sfx(beats, dur, saida):
    out = np.zeros(int((dur + 1) * SR), np.float32)
    cache = {}
    for t, nome, g in eventos_sfx(beats):
        if nome not in cache:
            cache[nome] = carregar(nome)
        x = cache[nome] * VOL.get(nome, 0.45) * g
        a = max(0, int(t * SR))
        e = min(len(out), a + len(x))
        out[a:e] += x[:e - a]
    sf.write(saida, out, SR)


def quadros_corrompidos(video, cortes):
    """Quadro que destoa dos dois vizinhos enquanto eles são parecidos entre si (bloco preto/ladrilho do Chrome
    sem GPU). Os quadros de flash nos cortes são ignorados."""
    w, h = 128, 72
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(video), '-vf', f'scale={w}:{h}', '-f', 'rawvideo',
                          '-pix_fmt', 'gray', '-'], check=True, capture_output=True).stdout
    q = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.float32)
    ruins = []
    for i in range(1, len(q) - 1):
        if any(abs(i - c) <= 8 for c in cortes):
            continue
        a, b, c = np.abs(q[i] - q[i - 1]).mean(), np.abs(q[i] - q[i + 1]).mean(), np.abs(q[i - 1] - q[i + 1]).mean()
        if a > 10 and b > 10 and c < 0.3 * min(a, b):
            ruins.append(i)
    return ruins


def main(pasta, refazer_voz=False, so_video=False, vertical=False):
    pasta = Path(pasta).resolve()
    rot = json.loads((pasta / 'roteiro.json').read_text())
    slug = rot['slug']
    if refazer_voz or not (pasta / 'tempos.json').exists():
        sh([PY, NARRAR, pasta])
    tempos = json.loads((pasta / 'tempos.json').read_text())
    beats = [{**b, **tb} for b, tb in zip(rot['beats'], tempos['beats'])]
    dur = tempos['duracao']
    (pasta / 'props.json').write_text(json.dumps({'beats': beats, 'palavras': tempos['palavras'], 'duracao': dur},
                                                 ensure_ascii=False))
    cortes = [round(b['ini'] * 30) for b in beats]

    comp, sufixo = ('Vertical', '_9x16') if vertical else ('Episodio', '')
    mudo = pasta / f'video_mudo{sufixo}.mp4'
    for conc in (4, 2, 1):
        sh(['npx', 'remotion', 'render', 'src/index.tsx', comp, str(mudo), '--props', str(pasta / 'props.json'),
            '--codec', 'h264', '--crf', '18', '--concurrency', str(conc), '--browser-executable', CHROMIUM,
            '--gl', 'angle', '--log', 'error', '--timeout', '120000'], cwd=AQUI)
        ruins = quadros_corrompidos(mudo, cortes)
        if not ruins:
            break
        print(f'quadros corrompidos {ruins}: renderizando de novo com menos abas', file=sys.stderr)
    else:
        raise SystemExit(f'quadros corrompidos mesmo com 1 aba: {ruins}')
    if so_video:
        return

    aud = pasta / 'audio'
    aud.mkdir(exist_ok=True)
    total = dur + 0.6
    trilha = CANAL / 'trilhas' / f"{rot.get('trilha', 'ref_tdah')}.flac"
    sh(f'ffmpeg -loglevel error -y -stream_loop -1 -i "{trilha}" -t {total:.2f} -ar {SR} -ac 2 '
       f'-af "afade=t=out:st={total - 1.2:.2f}:d=1.2,equalizer=f=2800:t=q:w=1:g=-4" "{aud}/musica.wav"')  # abre espaço p/ a voz
    # voz na frente: corta grave embolado, comprime de leve e dá presença em 3 kHz (inteligibilidade)
    sh(f'ffmpeg -loglevel error -y -i "{aud}/narracao.wav" -af "highpass=f=90,'
       f'acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=3,equalizer=f=3000:t=q:w=1.2:g=3" '
       f'-ar {SR} -ac 2 "{aud}/voz48.wav"')
    cfg = {'operation': 'duck', 'primary_audio': str(aud / 'voz48.wav'), 'secondary_audio': str(aud / 'musica.wav'),
           'duck_level': rot.get('duck', -6), 'output_path': str(aud / 'voz_musica.wav')}
    sh([str(OM / '.venv/bin/python'), '-c',
        'import json,sys; from tools.tool_registry import registry; registry.discover(); '
        'r=registry._tools["audio_mixer"].execute(json.loads(sys.argv[1])); '
        'print("audio_mixer:", r.success, r.error or ""); sys.exit(0 if r.success else 1)', json.dumps(cfg)], cwd=OM)
    trilha_sfx(beats, total, aud / 'sfx.wav')
    sh(f'ffmpeg -loglevel error -y -i "{aud}/voz_musica.wav" -i "{aud}/sfx.wav" '
       f'-filter_complex "[0:a][1:a]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=9" '
       f'-ar {SR} "{aud}/final.wav"')
    final = pasta / f'{slug}{sufixo}.mp4'
    sh(f'ffmpeg -loglevel error -y -i "{mudo}" -i "{aud}/final.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k '
       f'-shortest -movflags +faststart "{final}"')
    print(final)


if __name__ == '__main__':
    main(sys.argv[1], '--refazer-voz' in sys.argv, '--so-video' in sys.argv, '--vertical' in sys.argv)
