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
PLANO = json.load(open(f'{B}/plano.json'))
PL = PLANO['planos']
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

# ---- intervalos de cada plano (a fala i abre o plano i) ----
ini_pl = [f['ini'] for f in TL['falas']]
ini_pl[0] = 0.0
fim_pl = ini_pl[1:] + [DUR]
tipo_pl = [(p.get('grafico') or {}).get('tipo') if p.get('tipo') == 'info' else p.get('tipo') for p in PL]
pers = [(ini_pl[i], fim_pl[i]) for i, t in enumerate(tipo_pl) if t == 'personagem' and i < len(ini_pl)]
infos = [(ini_pl[i], fim_pl[i]) for i, t in enumerate(tipo_pl) if t not in ('personagem', 'escolha') and i < len(ini_pl)]
esc_ini = next((ini_pl[i] for i, t in enumerate(tipo_pl) if t == 'escolha' and i < len(ini_pl)), DUR + 1)
en = lambda iv: '+'.join(f"between(t,{a:.3f},{b:.3f})" for a, b in iv) or '0'

# ---- edição dopaminérgica: soco de zoom nas palavras-chave, tremida e clarão nas revelações de número ----
pulsos = sorted(set([round(palavras[0][1], 2)] + [a for (w, a, b, c) in palavras if c != '0xFFFFFF']))[:40]
P = '+'.join(f"if(between(t,{a},{a + 0.22}),0.07*(1-(t-{a})/0.22),0)" for a in pulsos) or '0'
# movimento contínuo: nenhum plano fica parado (zoom lento entrando/saindo, alternando a cada corte)
DER = '+'.join((f"if(between(t,{ini_pl[i]:.3f},{fim_pl[i]:.3f}),0.06*(t-{ini_pl[i]:.3f})/{max(fim_pl[i]-ini_pl[i],0.3):.3f},0)" if i % 2 == 0 else
                f"if(between(t,{ini_pl[i]:.3f},{fim_pl[i]:.3f}),0.06*(1-(t-{ini_pl[i]:.3f})/{max(fim_pl[i]-ini_pl[i],0.3):.3f}),0)")
               for i in range(min(len(ini_pl), len(fim_pl)))) or '0'
P = f"({P})+({DER})"
rev = [ini_pl[i] for i, t in enumerate(tipo_pl) if t in ('contador', 'anel') and i < len(ini_pl)]
SH = '+'.join(f"if(between(t,{a:.3f},{a + 0.28:.3f}),12*sin(90*t)*(1-(t-{a:.3f})/0.28),0)" for a in rev) or '0'
FL = '+'.join(f"if(between(t,{a:.3f},{a + 0.10:.3f}),0.28*(1-(t-{a:.3f})/0.10),0)" for a in rev) or '0'

dt = [f"drawtext=fontfile={FONT}:text='{esc(w)}':fontcolor={c}:fontsize=150:borderw=12:bordercolor=black"
      f":x=(w-text_w)/2:y=1500:enable='between(t,{a},{b})'" for w, a, b, c in palavras]
dt.append(f"drawtext=fontfile={FONT}:text='ROTA DO EMPREENDEDOR':fontcolor=0xF8D008:fontsize=52:borderw=6:bordercolor=black:x=(w-text_w)/2:y=170")

# ---- placar que sobe (dinheiro no bolso): "hud" no plano da ideia ----
hud = PLANO.get('hud')
ding = []
if hud:
    prev, terms = 0, []
    for idx, val in hud['pontos']:
        a = ini_pl[idx - 1]
        terms.append(f"({val}-{prev})*clip((t-{a:.3f})/0.7,0,1)"); prev = val; ding.append(a)
    V = '+'.join(terms)
    dt.append(f"drawtext=fontfile={FONT}:text='{hud.get('rotulo', 'NO BOLSO')} {hud.get('pre', 'R$ ')}%{{eif\\:{V}\\:d}}':fontcolor=0xF8D008:fontsize=64:borderw=6:bordercolor=black"
              f":box=1:boxcolor=black@0.55:boxborderw=16:x=(w-text_w)/2:y=250")

fc = (f"[0:v]split=4[a][b1][b2][c];"
      f"[a]scale=-2:1920,crop=1080:1920,boxblur=40:6,eq=brightness=-0.28[bg];"
      f"[b1]crop=1000:1080:460:0,scale=w='1080*(1+{P})':h='1166*(1+{P})':eval=frame[fp];"
      f"[b2]crop=1560:1080:180:0,scale=w='1080*(1+{P})':h='748*(1+{P})':eval=frame[fi];"
      f"[c]scale=1080:608[fe];"
      f"[bg][fp]overlay=x='(W-w)/2':y='300+(1166-h)/2':enable='{en(pers)}'[v0a];"
      f"[v0a][fi]overlay=x='(W-w)/2+{SH}':y='390+(748-h)/2':enable='{en(infos)}'[v0b];"
      f"[v0b][fe]overlay=0:500:enable='gte(t,{esc_ini})'[v1];"
      f"color=c=white@0.9:s=1080x14:d={DUR}[bar];[v1][bar]overlay=x='-1080+1080*t/{DUR}':y=1840[v2];"
      f"[v2]eq=brightness='{FL}':eval=frame[v3];"
      f"[v3]" + ",".join(dt) + "[v];"
      f"[0:a][1:a]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95[aout]")
fs = f'{B}/build/curto_fc.txt'
open(fs, 'w', encoding='utf-8').write(fc)

# ---- efeitos sonoros de edição: "pop" a cada corte, "ding" quando o placar sobe ----
SR = 44100
trilha = np.zeros(int((DUR + 1) * SR), dtype=np.float32)
def carregar(nome):
    a, sr = sf.read(f'/home/user/estudio/sfx/{nome}.wav', dtype='float32')
    a = a.mean(1) if a.ndim > 1 else a
    return a if sr == SR else np.interp(np.linspace(0, len(a) - 1, int(len(a) * SR / sr)), np.arange(len(a)), a).astype(np.float32)
def pôr(nome, t, vol):
    try:
        a = carregar(nome) * vol; i = int(t * SR); trilha[i:i + len(a)] += a[:len(trilha) - i]
    except Exception as e:
        print('sfx pulado', nome, e)
for a in ini_pl[1:]: pôr('pop', a, 0.35)
for a in ding: pôr('ding', a, 0.4)
sf.write(f'{B}/build/curto_sfx.wav', np.clip(trilha, -1, 1), SR)

out = f'{B}/{slug}_vertical.mp4'
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', SRC, '-i', f'{B}/build/curto_sfx.wav', '-filter_complex_script', fs,
                '-map', '[v]', '-map', '[aout]', '-t', str(DUR), '-r', '30', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22',
                '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', out], check=True)
json.dump({'slug': slug, 'duracao': round(DUR, 2), 'palavras': len(palavras), 'planos': len(PL)}, open(f'{B}/build/curto_meta.json', 'w'))
print('ok', out, round(DUR, 2), 's', len(palavras), 'palavras', len(PL), 'planos')
