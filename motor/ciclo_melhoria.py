"""Ciclo de automelhoria: analisa o vídeo final e lista o que melhorar, com o minuto de cada ponto.
Uso: .venv/bin/python motor/ciclo_melhoria.py ep01_final [rodada]
Verifica (automático, em 2 quadros por segundo, miniatura 160x90):
  - quadro VAZIO: quase sem contorno (pouco conteúdo) por 2 s ou mais;
  - quadro ESCURO/BAIXO CONTRASTE: muito escuro e pouco contraste por 2 s ou mais;
  - TRECHO PARADO: quase nenhuma mudança entre quadros por 8 s ou mais (sem movimento nem corte);
  - Chama o portão de qualidade (qa_video.py) e a auditoria de textos.
Grava canal/melhorias/<ep>_rodada<N>.md e acrescenta uma linha em canal/melhorias/log.md.
Quem melhora é o Claude: lê a lista, corrige o trecho exato no cenas/roteiro, renderiza e compara. Máximo 2 rodadas por vídeo."""
import os, subprocess, sys, json
import numpy as np
EP = sys.argv[1]; RODADA = int(sys.argv[2]) if len(sys.argv) > 2 else 1
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
PY = os.path.join(ROOT, '.venv', 'bin', 'python')
VID = f'{ROOT}/episodios/{EP}/{EP}.mp4'
W, H = 160, 90; FPS = 2
raw = subprocess.run(['ffmpeg','-loglevel','error','-i',VID,'-vf',f'fps={FPS},scale={W}:{H}','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(np.float32)
gray = fr.mean(axis=3)
lum = gray.mean(axis=(1,2)); std = gray.std(axis=(1,2))
gx = np.abs(np.diff(gray, axis=2))[:, :-1, :].mean(axis=(1,2)); gy = np.abs(np.diff(gray, axis=1))[:, :, :-1].mean(axis=(1,2))
edge = gx + gy
diff = np.zeros(len(fr)); diff[1:] = np.abs(np.diff(gray, axis=0)).mean(axis=(1,2))
def trechos(mask, minimo_s):
    out=[]; i=0
    while i < len(mask):
        if mask[i]:
            j=i
            while j < len(mask) and mask[j]: j+=1
            if (j-i)/FPS >= minimo_s: out.append((i/FPS, j/FPS))
            i=j
        else: i+=1
    return out
# limiares calibrados no EP01 final (quadros de cena com conteúdo ficam acima)
vazio = trechos(edge < np.percentile(edge, 8) * 0.6, 2.0)
escuro = trechos((lum < 45) & (std < 30), 2.0)
opaco = trechos((std < 22) & (lum > 60) & (lum < 200), 2.0)  # cinza chapado: quadro sem contraste
parado = trechos(diff < 0.6, 8.0)
def mmss(s): return f'{int(s//60):02d}:{int(s%60):02d}'
probs=[]
for a,b in vazio:  probs.append((a,'quadro quase vazio','Pouco conteúdo na tela: adicionar um elemento que fala da frase (objeto, número, personagem) ou cortar o quadro.'))
for a,b in escuro: probs.append((a,'quadro escuro, baixo contraste','Cena escura demais: clarear o fundo, aumentar contraste do texto/personagem ou esperar a entrada do painel.'))
for a,b in opaco: probs.append((a,'quadro cinza chapado (sem contraste)','Fundo sem contraste (cinza uniforme): trocar por fundo creme do canal ou adicionar elemento de cena.'))
for a,b in parado: probs.append((a,'trecho parado (quase sem mudança)','Sem movimento nem corte por mais de 8 s: adicionar uma ação, zoom, troca de plano ou reação do personagem.'))
probs.sort()
qa = subprocess.run([PY, f'{ROOT}/motor/qa_video.py', EP], capture_output=True, text=True, cwd=ROOT).stdout
aud = subprocess.run(['node', f'{ROOT}/motor/auditar_textos.js', EP, '0.8'], capture_output=True, text=True, cwd=ROOT).stdout
dur = len(fr)/FPS
os.makedirs(f'{ROOT}/canal/melhorias', exist_ok=True)
L = [f'# Ciclo de melhoria — {EP}, rodada {RODADA}', f'Duração analisada: {dur:.0f}s. Pontos encontrados automaticamente: {len(probs)}.', '', '## Pontos a corrigir (ordenados pelo minuto)']
L += [f'- **{mmss(a)}–{mmss(b)}** — {nome}: {acao}' if False else f'- **{mmss(a)}** — {nome}. {acao}' for a,nome,acao in probs] or ['- nenhum ponto automático']
L += ['', '## Portão de qualidade (qa_video)', '```', qa.strip()[:1500], '```', '', '## Textos (auditoria)', '```', aud.strip()[:600], '```',
      '', '## Revisão humana obrigatória (Claude)', 'Abrir os quadros em cada ponto acima e a folha completa; avaliar atenção, clareza e história (rubrica canal/avaliacao_psicologica.md).',
      'Registrar aqui cada correção feita (trecho exato, antes e depois).']
open(f'{ROOT}/canal/melhorias/{EP}_rodada{RODADA}.md','w',encoding='utf-8').write('\n'.join(L)+'\n')
with open(f'{ROOT}/canal/melhorias/log.md','a',encoding='utf-8') as f:
    f.write(f"- {EP} rodada {RODADA}: {len(probs)} pontos automáticos ({len(vazio)} vazios, {len(escuro)} escuros, {len(opaco)} cinza, {len(parado)} parados)\n")
print('\n'.join(L[:12])); print(f'relatório: canal/melhorias/{EP}_rodada{RODADA}.md')
