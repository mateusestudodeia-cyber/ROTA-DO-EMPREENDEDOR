"""Portão de qualidade antes de publicar. Uso: python3 motor/qa_video.py ep01_final
Checa, para o vídeo final de um episódio:
  1. Formato: 1920x1080, 30 fps, duração coerente com a narração (±2 s).
  2. Áudio: loudness integrado entre -16 e -13 LUFS e pico real abaixo de -1 dBTP.
  3. Textos na tela: nenhum texto, balão, painel ou cartaz visível por menos de 0,8 s (auditar_textos.js).
  4. Narração compreendida: a transcrição local (whisper.cpp) confere com o roteiro; palavras perdidas são listadas com o minuto.
  5. Folhas de quadros (1 a cada 10 s) para revisão visual obrigatória pelo Claude antes de postar.
Saída: canal/qa/<ep>.md e episodios/<ep>/build/qa/. Código de saída 1 se algum item reprovar."""
import json, os, re, subprocess, sys, unicodedata, math
EP = sys.argv[1]
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
BASE = f'{ROOT}/episodios/{EP}'; VID = f'{BASE}/{EP}.mp4'; OUT = f'{BASE}/build/qa'
os.makedirs(OUT, exist_ok=True); os.makedirs(f'{ROOT}/canal/qa', exist_ok=True)
fails, notes = [], []

def run(cmd): return subprocess.run(cmd, capture_output=True, text=True)

# 1. formato e duração
p = run(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height,r_frame_rate:format=duration','-of','json',VID])
info = json.loads(p.stdout); st = info['streams'][0]; dur = float(info['format']['duration'])
tl = json.load(open(f'{BASE}/build/timeline.json')); dnar = tl['duracao']
if (st['width'], st['height']) != (1920, 1080): fails.append(f"resolução {st['width']}x{st['height']} (esperado 1920x1080)")
fps = eval(st['r_frame_rate'])
if abs(fps-30) > 0.01: fails.append(f"fps {fps:.2f} (esperado 30)")
if abs(dur-dnar) > 2: fails.append(f"duração do vídeo {dur:.1f}s difere da narração {dnar:.1f}s em mais de 2 s")
notes.append(f"formato {st['width']}x{st['height']} @ {fps:.0f} fps, duração {dur:.1f}s")

# 2. áudio (loudnorm mede sem alterar)
p = run(['ffmpeg','-hide_banner','-i',VID,'-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'])
j = json.loads(p.stderr[p.stderr.rindex('{'):])
lufs, tp = float(j['input_i']), float(j['input_tp'])
if not -16 <= lufs <= -13: fails.append(f"loudness {lufs:.1f} LUFS (esperado entre -16 e -13; alvo -14)")
if tp > -1: fails.append(f"pico real {tp:.1f} dBTP (esperado abaixo de -1)")
notes.append(f"áudio {lufs:.1f} LUFS, pico {tp:.1f} dBTP")

# 3. textos com tempo de leitura curto
p = run(['node', f'{ROOT}/motor/auditar_textos.js', EP, '0.8'])
m = re.search(r'(\d+) item\(ns\) abaixo', p.stdout); n_curto = int(m.group(1)) if m else -1
if n_curto != 0: fails.append(f"{n_curto} texto(s) na tela por menos de 0,8 s (rode node motor/auditar_textos.js {EP})")
notes.append(f"textos com tempo de leitura < 0,8 s: {n_curto}")

# 4. narração compreendida: transcrição local vs roteiro
wav = f'{OUT}/fala.wav'
run(['ffmpeg','-loglevel','error','-y','-i',VID,'-vn','-ar','16000','-ac','1',wav])
modelo = f'{ROOT}/modelos/ggml-base.bin'; cli = os.path.expanduser('~/.local/bin/whisper-cli')
# Transcrição em blocos de 120 s: rodar o vídeo inteiro de uma vez faz o Whisper perder metade do texto.
TRECHOS = []
for ini_s in range(0, int(dur)+1, 120):
    bloco = f'{OUT}/fala_{ini_s:04d}.wav'
    run(['ffmpeg','-loglevel','error','-y','-ss',str(ini_s),'-t','120','-i',wav,bloco])
    run([cli,'-m',modelo,'-l','pt','-f',bloco,'-oj','-of',bloco[:-4],'-nt'])
    try:
        for x in json.load(open(bloco[:-4]+'.json'))['transcription']:
            TRECHOS.append({'text': x['text'], 'start': ini_s + x['offsets']['from']/1000})
    except Exception: pass
def norm(s):
    s = unicodedata.normalize('NFKD', s.lower()).encode('ascii','ignore').decode()
    return re.findall(r'[a-z]+', s)
ref = []
md = open(f'{BASE}/roteiro.md', encoding='utf-8').read()
md = md[md.index('## CENA'):]  # só a narração (ignora o cabeçalho de instruções)
for linha in re.findall(r'^> (.*)$', md, flags=re.M):
    ref += norm(re.sub(r'\[[^\]]*\]', ' ', linha))
# números: o Whisper escreve em algarismos e o roteiro por extenso; comparamos só as palavras de texto
NUM = set('um dois tres quatro cinco seis sete oito nove dez onze doze treze quatorze quinze dezesseis dezessete dezoito dezenove vinte trinta quarenta cinquenta sessenta setenta oitenta noventa cem cento duzentos duzentas trezentos trezentas quatrocentos quatrocentas quinhentos quinhentas seiscentos seiscentas setecentos setecentas oitocentos oitocentas novecentos novecentas mil milhao milhoes reais real centavos e'.split())

hyp = []
for s_ in TRECHOS: hyp += norm(s_['text'])
from difflib import SequenceMatcher
ref=[w for w in ref if w not in NUM]; hyp=[w for w in hyp if w not in NUM]
sm = SequenceMatcher(None, ref, hyp, autojunk=False)
acertos = sum(b.size for b in sm.get_matching_blocks())
cobertura = acertos / max(1, len(ref))
faltas = [' '.join(ref[i1:i2]) for tag,i1,i2,j1,j2 in sm.get_opcodes() if tag in ('delete','replace') and i2-i1 >= 3]
if cobertura < 0.50: fails.append(f"narração compreendida em só {cobertura*100:.0f}% do roteiro (mínimo 50%)")
elif cobertura < 0.75: notes.append(f"ATENÇÃO: narração reconhecida em {cobertura*100:.0f}% (ideal ≥ 75%). Medida aproximada: o Whisper base perde trechos. Ouça os trechos listados abaixo.")
notes.append(f"narração reconhecida: {cobertura*100:.0f}% das palavras do roteiro (transcrição em blocos de 120 s)")
for t in faltas[:8]: notes.append(f"trecho pouco claro para o ouvido: “{t[:70]}”")

# 5. folhas de quadros para revisão visual
rows = []
for k in range(0, int(dur), 60):
    rows.append(k)
run(['bash','-c', f'rm -f {OUT}/folha_*.jpg; ffmpeg -loglevel error -y -i {VID} -vf "fps=1/10,scale=320:-1,tile=6x4" -frames:v {max(1,math.ceil(dur/240))} {OUT}/folha_%02d.jpg'])
folhas = sorted(f for f in os.listdir(OUT) if f.startswith('folha_'))
notes.append(f"folhas de quadros para revisão visual: {len(folhas)} em {OUT}")

status = 'APROVADO' if not fails else 'REPROVADO'
md_out = [f'# QA — {EP}: {status}', '', '## Verificações automáticas'] + [f'- {n}' for n in notes]
md_out += ['', '## Reprovações'] + ([f'- {f}' for f in fails] or ['- nenhuma'])
md_out += ['', '## Revisão visual (obrigatória)', 'Abra as folhas com Read e confirme: textos legíveis e no tempo da fala, nada cortado na borda, nada sobreposto, personagem reconhecível, quadro sem vazio sem motivo.']
open(f'{ROOT}/canal/qa/{EP}.md','w',encoding='utf-8').write('\n'.join(md_out)+'\n')
print('\n'.join(md_out)); sys.exit(0 if not fails else 1)
