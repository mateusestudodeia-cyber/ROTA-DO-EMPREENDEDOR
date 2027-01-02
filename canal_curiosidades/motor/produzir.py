"""Produz um episódio do canal de curiosidades, do roteiro ao MP4 final.

Uso: python produzir.py <pasta_do_episodio> [--refazer-voz] [--so-video] [--so-audio]

1. narrar.py: voz Kokoro + tempo de cada palavra (se ainda não existir)
2. props.json: roteiro + tempos para o Remotion
3. Remotion (motor/src) renderiza o vídeo mudo, 1080x1920 30 fps, em 4 núcleos
4. áudio: trilha de efeitos sincronizada aos eventos da tela; música com ducking pelo
   audio_mixer do OpenMontage; loudnorm em -14 LUFS
5. junta tudo em <slug>.mp4
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parents[1]
SR = 48000
OM = Path('/home/user/openmontageinc/openmontage')
CHROMIUM = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell'  # headless-shell: o chromium completo corrompe quadros sem GPU
PY = '/home/user/estudio/.venv/bin/python'

# volume de cada efeito (0–1); efeitos são tempero, a voz manda
VOL = {'whoosh': 0.35, 'swoosh_rapido': 0.35, 'pop': 0.45, 'impact': 0.6, 'boom_grave': 0.7, 'carimbo': 0.8,
       'subida_tensao': 0.32, 'glitch_digital': 0.4, 'ding': 0.45, 'tick': 0.3}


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
    """Mesmos tempos que o Episodio.tsx usa para cada animação."""
    ev = []
    for i, b in enumerate(beats):
        ini = 0.0 if i == 0 else b['ini']
        fim = beats[i + 1]['ini'] if i + 1 < len(beats) else b['fim'] + 0.6
        span = fim - ini
        c = b['cena']
        if i > 0:
            ev.append((ini - 0.06, 'swoosh_rapido' if c['tipo'] == 'cartao' else 'whoosh', 1.0))
        s = b.get('sfx')
        if c.get('carimbo'):
            ev.append((ini + 0.42, 'carimbo', 1.0))
            ev.append((ini + 0.42, 'impact', 0.8))
        elif s == 'subida_tensao':
            ev.append((ini, s, 1.0))
            if c.get('mover'):
                ev.append((ini + span * c['mover'].get('ate', 1.0) - 0.05, 'impact', 0.6))
        elif s and s not in ('whoosh',):
            ev.append((ini + 0.02, s, 1.0))
        if c.get('ladrilhar'):
            n = c['ladrilhar']['n']
            for k in range(n):
                ev.append((ini + (0.08 + k / n * 0.62) * span, 'pop', 0.55))
        brs = b.get('broll') or []
        cortes = set()
        for br in (brs if isinstance(brs, list) else [brs]):  # cortes do b-roll: swoosh, como corte de verdade
            if br.get('arquivo'):
                cortes |= {round(br.get('de', 0), 3), round(br.get('ate', 1), 3)}
        for fr in sorted(cortes):
            if 0.02 < fr < 0.98:
                ev.append((ini + fr * span - 0.06, 'swoosh_rapido', 0.9))
        if c.get('contador'):
            ev.append((ini + 0.75 * span, 'boom_grave', 0.9))
    return ev


def trilha_sfx(beats, dur, saida):
    out = np.zeros(int((dur + 1) * SR), np.float32)
    cache = {}
    for t, nome, g in eventos_sfx(beats):
        if nome not in cache:
            cache[nome] = carregar(nome)
        x = cache[nome] * VOL.get(nome, 0.4) * g
        a = max(0, int(t * SR))
        b = min(len(out), a + len(x))
        out[a:b] += x[:b - a]
    sf.write(saida, out, SR)


def quadros_corrompidos(video):
    """Chrome sem GPU às vezes entrega um quadro com bloco preto ou ladrilho repetido. Acha quadros que destoam
    dos dois vizinhos enquanto os vizinhos são parecidos entre si."""
    w, h = 72, 128
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(video), '-vf', f'scale={w}:{h}', '-f', 'rawvideo',
                          '-pix_fmt', 'gray', '-'], check=True, capture_output=True).stdout
    q = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.float32)
    ruins = []
    for i in range(1, len(q) - 1):
        a, b, c = np.abs(q[i] - q[i - 1]).mean(), np.abs(q[i] - q[i + 1]).mean(), np.abs(q[i - 1] - q[i + 1]).mean()
        if a > 10 and b > 10 and c < 0.3 * min(a, b):
            ruins.append(i)
    return ruins


def main(pasta, refazer_voz=False, so_video=False, so_audio=False):
    pasta = Path(pasta).resolve()
    rot = json.loads((pasta / 'roteiro.json').read_text())
    slug = rot['slug']
    if refazer_voz or not (pasta / 'tempos.json').exists():
        sh([PY, AQUI / 'narrar.py', pasta])
    tempos = json.loads((pasta / 'tempos.json').read_text())
    beats = [{**b, **tb} for b, tb in zip(rot['beats'], tempos['beats'])]
    dur = tempos['duracao']
    props = {'beats': beats, 'palavras': tempos['palavras'], 'duracao': dur}
    if rot.get('fonte_tela'):   # link curto da fonte, pequeno no canto superior (ordem do dono, 02/01/2027)
        props['fonteTela'] = rot['fonte_tela']
    (pasta / 'props.json').write_text(json.dumps(props, ensure_ascii=False))
    sys.path.insert(0, str(AQUI))
    import emoji
    emoji.garantir_roteiro(beats)   # baixa do fluentui-emoji o que faltar

    mudo = pasta / 'video_mudo.mp4'
    for conc in (() if so_audio and mudo.exists() else (4, 2, 1)):
        sh(['npx', 'remotion', 'render', 'src/index.tsx', 'Episodio', str(mudo), '--props', str(pasta / 'props.json'),
            '--codec', 'h264', '--crf', '18', '--concurrency', str(conc), '--browser-executable', CHROMIUM,
            '--log', 'error', '--timeout', '120000'], cwd=AQUI)
        ruins = quadros_corrompidos(mudo)
        if not ruins:
            break
        print(f'quadros corrompidos {ruins}: renderizando de novo com menos abas', file=sys.stderr)
    else:
        if not (so_audio and mudo.exists()):
            raise SystemExit(f'quadros corrompidos mesmo com 1 aba: {ruins}')
    if so_video:
        return

    aud = pasta / 'audio'
    aud.mkdir(exist_ok=True)
    total = dur + 0.5
    # música: loop até o fim, entra já presente (sem intro), sai em 0,8 s
    musica = RAIZ / 'musica' / f"{rot.get('musica', 'misterio')}.wav"
    sh(f'ffmpeg -loglevel error -y -stream_loop -1 -i "{musica}" -t {total:.2f} -ar {SR} -ac 2 '
       f'-af "afade=t=out:st={total - 0.8:.2f}:d=0.8" "{aud}/musica.wav"')
    sh(f'ffmpeg -loglevel error -y -i "{aud}/narracao.wav" -ar {SR} -ac 2 "{aud}/voz48.wav"')
    # ducking pelo OpenMontage: música abaixa sob a voz
    cfg = {'operation': 'duck', 'primary_audio': str(aud / 'voz48.wav'), 'secondary_audio': str(aud / 'musica.wav'),
           'duck_level': -16, 'output_path': str(aud / 'voz_musica.wav')}
    sh([str(OM / '.venv/bin/python'), '-c',
        'import json,sys; from tools.tool_registry import registry; registry.discover(); '
        'r=registry._tools["audio_mixer"].execute(json.loads(sys.argv[1])); '
        'print("audio_mixer:", r.success, r.error or ""); sys.exit(0 if r.success else 1)', json.dumps(cfg)], cwd=OM)
    trilha_sfx(beats, total, aud / 'sfx.wav')
    sh(f'ffmpeg -loglevel error -y -i "{aud}/voz_musica.wav" -i "{aud}/sfx.wav" '
       f'-filter_complex "[0:a][1:a]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=9" '
       f'-ar {SR} "{aud}/final.wav"')
    final = pasta / f'{slug}.mp4'
    sh(f'ffmpeg -loglevel error -y -i "{mudo}" -i "{aud}/final.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k '
       f'-shortest -movflags +faststart "{final}"')
    print(final)


if __name__ == '__main__':
    main(sys.argv[1], '--refazer-voz' in sys.argv, '--so-video' in sys.argv, '--so-audio' in sys.argv)
