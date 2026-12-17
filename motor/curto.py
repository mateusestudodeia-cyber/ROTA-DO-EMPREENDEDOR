"""Empacota um vídeo CURTO (feito por cerebro/produzir.sh com SEM_LEGENDA=1 NARRADOR=carlos) no formato vertical 1080x1920
para TikTok e Reels do Facebook. Uso: python3 motor/curto.py <slug>   → episodios/<slug>/<slug>_vertical.mp4
Edição pensada para curto:
 - o vídeo 16:9 vira um quadro quase quadrado no meio, sobre o próprio vídeo desfocado (sem tarja preta);
 - legenda grande, UMA palavra por vez, sincronizada com a voz (regra fixa do canal), com a cor da palavra-chave do plano;
 - barra de progresso no rodapé (prende até o fim); marca do canal no topo;
 - áudio já mixado (trilha por emoção + efeitos) e normalizado pelo produzir.sh.
"""
import json, sys, os, re, subprocess, unicodedata
import numpy as np, soundfile as sf

slug = sys.argv[1]
B = f'/home/user/estudio/episodios/{slug}'
TL = json.load(open(f'{B}/build/timeline.json'))
PL = json.load(open(f'{B}/plano.json'))['planos']
SRC = f'{B}/{slug}.mp4'
DUR = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', SRC]).decode())
COR = {'verm': '0xF84038', 'amar': '0xF8D008', 'verd': '0x30C850', 'azul': '0x40C0F8'}
FONT = '/usr/share/fonts/opentype/inter/Inter-Bold.otf'


def norm(s):
    return unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower()


def janela_voz(arq, ini, fim):
    """início e fim reais da voz dentro da fala (tira o silêncio das pontas)."""
    try:
        a, sr = sf.read(arq, dtype='float32')
        if a.ndim > 1:
            a = a.mean(1)
        J = int(sr * 0.02)
        n = len(a) // J
        e = np.sqrt((a[:n * J].reshape(n, J) ** 2).mean(1))
        on = np.where(e >= max(0.01, 0.12 * e.max()))[0]
        return ini + on[0] * 0.02, ini + (on[-1] + 1) * 0.02
    except Exception:
        return ini, fim


def esc(w):
    w = w.replace('%', ' POR CENTO').replace('\\', '').replace("'", '’').replace(':', '\\:').replace(',', '\\,').replace(';', '\\;')
    return w


eventos = []  # (palavra, ini, fim, cor)
for i, f in enumerate(TL['falas']):
    cores = {norm(k): COR.get(v) for k, v in (PL[i].get('cores') or {}).items()} if i < len(PL) else {}
    t0, t1 = janela_voz(f.get('arquivo', ''), f['ini'], f['fim'])
    ws = [w for w in re.split(r'\s+', f['texto'].strip()) if w]
    pesos = []
    for k, w in enumerate(ws):
        letras = len(re.sub(r'\W', '', w)) or 1
        pausa = 0 if k == len(ws) - 1 else (4 if w[-1] in '.?!' else 2 if w[-1] in ',:;' else 0)
        pesos.append((letras, pausa))
    tot = sum(a + b for a, b in pesos)
    t = t0
    for w, (a, b) in zip(ws, pesos):
        d = (t1 - t0) * a / tot
        limpa = re.sub(r'[.,:;?!]+$', '', w)
        cor = cores.get(norm(limpa)) or '0xFFFFFF'
        eventos.append((limpa.upper(), round(t, 3), round(t + d + (t1 - t0) * b / tot, 3), cor))
        t += d + (t1 - t0) * b / tot

# cada palavra fica na tela até a próxima começar (sem piscar), no máximo 0,6 s depois do fim da fala
palavras = []
for k, (w, a, b, c) in enumerate(eventos):
    fim = eventos[k + 1][1] if k + 1 < len(eventos) and eventos[k + 1][1] - b < 0.6 else b + 0.05
    palavras.append((w, a, max(fim, a + 0.08), c))

palavras[0] = (palavras[0][0], 0.0, palavras[0][2], palavras[0][3])  # 1º quadro já tem texto (sem som, o gancho aparece de cara)
# punch-in: o quadro "bate" 7 por cento para dentro no começo de cada palavra-chave colorida e da 1ª palavra (micro-surpresa a cada poucos segundos)
pulsos = [a for (w, a, b, c) in palavras if c != '0xFFFFFF'][:24]
pulsos = sorted(set([round(palavras[0][1], 2)] + pulsos))
P = '+'.join(f"if(between(t,{a},{a + 0.22}),0.07*(1-(t-{a})/0.22),0)" for a in pulsos) or '0'
dt = [f"drawtext=fontfile={FONT}:text='{esc(w)}':fontcolor={c}:fontsize=150:borderw=12:bordercolor=black"
      f":x=(w-text_w)/2:y=1500:enable='between(t,{a},{b})'" for w, a, b, c in palavras]
if any(p.get('ficcao') for p in PL):  # números de exemplo: aviso na tela (simulação, não promessa de ganho)
    dt.append(f"drawtext=fontfile={FONT}:text='SIMULAÇÃO COM NÚMEROS DE EXEMPLO · NÃO É GARANTIA DE GANHO':fontcolor=white@0.85:fontsize=25:borderw=3:bordercolor=black:x=(w-text_w)/2:y=1735")
dt.append(f"drawtext=fontfile={FONT}:text='ROTA DO EMPREENDEDOR':fontcolor=0xF8D008:fontsize=52:borderw=6:bordercolor=black:x=(w-text_w)/2:y=170")
# cartão ESCOLHA ocupa a largura toda: nele o quadro entra inteiro (sem cortar as laterais)
esc_ini = next((TL['falas'][i]['ini'] for i, p in enumerate(PL) if (p.get('grafico') or {}).get('tipo') == 'escolha' and i < len(TL['falas'])), DUR + 1)
fc = (f"[0:v]split=3[a][b][c];"
      f"[a]scale=-2:1920,crop=1080:1920,boxblur=40:6,eq=brightness=-0.28[bg];"
      f"[b]crop=1560:1080:180:0,scale=w='1080*(1+{P})':h='748*(1+{P})':eval=frame[fg];"
      f"[c]scale=1080:608[fe];"
      f"[bg][fg]overlay=x='(W-w)/2':y='390+(748-h)/2':enable='lt(t,{esc_ini})'[v0];[v0][fe]overlay=0:500:enable='gte(t,{esc_ini})'[v1];"
      f"color=c=white@0.9:s=1080x14:d={DUR}[bar];[v1][bar]overlay=x='-1080+1080*t/{DUR}':y=1840[v2];"
      f"[v2]" + ",".join(dt) + "[v]")
fs = f'{B}/build/curto_fc.txt'
open(fs, 'w', encoding='utf-8').write(fc)
out = f'{B}/{slug}_vertical.mp4'
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', SRC, '-filter_complex_script', fs, '-map', '[v]', '-map', '0:a',
                '-t', str(DUR), '-r', '30', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-pix_fmt', 'yuv420p',
                '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', out], check=True)
json.dump({'slug': slug, 'duracao': round(DUR, 2), 'palavras': len(palavras)}, open(f'{B}/build/curto_meta.json', 'w'))
print('ok', out, round(DUR, 2), 's', len(palavras), 'palavras')
