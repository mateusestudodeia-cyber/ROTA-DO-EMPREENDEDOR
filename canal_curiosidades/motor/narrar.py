"""Narração do episódio: Kokoro (CPU) frase a frase + tempo de cada palavra (faster-whisper alinhado ao roteiro).

Uso: python narrar.py <pasta_do_episodio>
Lê roteiro.json e grava audio/narracao.wav e tempos.json (início/fim de cada beat e de cada palavra).
"""
import difflib
import json
import re
import sys
import unicodedata
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

MODELOS = '/home/user/estudio/modelos'
SR = 24000
FOLGA = 0.10      # silêncio entre beats (s): ritmo de Short, sem respiro morto
CORTE_DB = -42    # aparar silêncio de borda de cada frase


def norm(p):
    p = unicodedata.normalize('NFKD', p.lower())
    return re.sub(r'[^a-z0-9]', '', ''.join(c for c in p if not unicodedata.combining(c)))


def aparar(x):
    env = np.abs(x)
    lim = 10 ** (CORTE_DB / 20) * max(env.max(), 1e-6)
    idx = np.where(env > lim)[0]
    if len(idx) == 0:
        return x
    a = max(0, idx[0] - int(0.02 * SR))
    b = min(len(x), idx[-1] + int(0.06 * SR))
    return x[a:b]


def alinhar(palavras_roteiro, reconhecidas, dur):
    """Dá a cada palavra do roteiro o tempo da palavra reconhecida correspondente; interpola as que faltarem."""
    a = [norm(p) for p in palavras_roteiro]
    b = [norm(r['w']) for r in reconhecidas]
    tempos = [None] * len(a)
    for blk in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(blk.size):
            r = reconhecidas[blk.b + k]
            tempos[blk.a + k] = [r['ini'], r['fim']]
    # interpolação das lacunas pelo número de letras
    i = 0
    while i < len(a):
        if tempos[i] is not None:
            i += 1
            continue
        j = i
        while j < len(a) and tempos[j] is None:
            j += 1
        t0 = tempos[i - 1][1] if i > 0 else 0.0
        t1 = tempos[j][0] if j < len(a) else dur
        pesos = [max(1, len(a[k])) for k in range(i, j)]
        tot, acc = sum(pesos), t0
        for k, w in zip(range(i, j), pesos):
            d = (t1 - t0) * w / tot
            tempos[k] = [acc, acc + d]
            acc += d
        i = j
    return tempos


PIPER = {'cadu': 'pt_BR-cadu-medium', 'faber': 'pt_BR-faber-medium', 'jeff': 'pt_BR-jeff-medium'}


def sintetizador(rot):
    """voz do roteiro: nome Kokoro (pm_alex…) ou Piper (cadu/faber/jeff). Devolve f(texto) -> áudio float32 em SR."""
    voz = rot.get('voz', 'pm_alex')
    vel = rot.get('velocidade', 1.1)
    if voz in PIPER:
        import io
        import wave
        from piper import PiperVoice, SynthesisConfig
        pv = PiperVoice.load(f'{MODELOS}/piper/{PIPER[voz]}.onnx')
        # noise_scale menor = articulação mais limpa (menos "embolado"); noise_w controla a variação de duração
        cfg = SynthesisConfig(length_scale=1 / vel, noise_scale=rot.get('piper_ruido', 0.45),
                              noise_w_scale=rot.get('piper_ritmo', 0.6))

        def gera(txt):
            buf = io.BytesIO()
            with wave.open(buf, 'wb') as w:
                pv.synthesize_wav(unicodedata.normalize('NFC', txt), w, syn_config=cfg)
            buf.seek(0)
            a, sr = sf.read(buf, dtype='float32')
            n = int(len(a) * SR / sr)
            return np.interp(np.linspace(0, len(a) - 1, n), np.arange(len(a)), a).astype(np.float32)
        return gera
    k = Kokoro(f'{MODELOS}/kokoro-v1.0.onnx', f'{MODELOS}/voices-v1.0.bin')

    def gera(txt):
        x, sr = k.create(txt, voice=voz, speed=vel, lang='pt-br')
        assert sr == SR
        return np.asarray(x, dtype=np.float32)
    return gera


def main(pasta):
    pasta = Path(pasta)
    rot = json.loads((pasta / 'roteiro.json').read_text())
    gera = sintetizador(rot)
    from faster_whisper import WhisperModel
    wm = WhisperModel('small', device='cpu', compute_type='int8')

    trechos, beats, palavras, t = [], [], [], 0.0
    for bi, b in enumerate(rot['beats']):
        x = aparar(gera(b['fala']))
        dur = len(x) / SR
        segs, _ = wm.transcribe(x, language='pt', word_timestamps=True, beam_size=1,
                                initial_prompt=b['fala'], vad_filter=False)
        rec = [{'w': w.word.strip(), 'ini': w.start, 'fim': w.end} for s in segs for w in (s.words or [])]
        if rec and rec[-1]['fim'] > dur * 0.97:   # whisper estica o tempo em clipes curtos: reescala para caber
            f = (dur - 0.05) / rec[-1]['fim']
            for r in rec:
                r['ini'] *= f
                r['fim'] *= f
        toks = b['fala'].split()
        tempos = alinhar(toks, rec, dur)
        enf = {norm(e) for e in b.get('enfase', [])}
        for w, (a0, a1) in zip(toks, tempos):
            palavras.append({'w': w, 'ini': round(t + a0, 3), 'fim': round(t + a1, 3), 'beat': bi,
                             'enfase': norm(w) in enf})
        beats.append({'ini': round(t, 3), 'fim': round(t + dur, 3), 'casadas': sum(1 for r in rec)})
        folga = rot.get('folga', FOLGA)
        trechos += [x, np.zeros(int(folga * SR), np.float32)]
        t += dur + folga
        print(f'beat {bi:02d} {dur:5.2f}s  {b["fala"][:50]}', file=sys.stderr)

    (pasta / 'audio').mkdir(exist_ok=True)
    voz = np.concatenate(trechos)
    sf.write(pasta / 'audio' / 'narracao.wav', voz, SR)
    total = len(voz) / SR
    nw = len(palavras)
    (pasta / 'tempos.json').write_text(json.dumps({'duracao': round(total, 3), 'beats': beats, 'palavras': palavras},
                                                  ensure_ascii=False, indent=1))
    print(f'narração {total:.1f}s, {nw} palavras, {nw / total:.2f} palavras/s', file=sys.stderr)


if __name__ == '__main__':
    main(sys.argv[1])
