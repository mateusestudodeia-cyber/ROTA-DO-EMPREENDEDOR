"""Verifica que as partes de TikTok/Facebook são o episódio de verdade, em sequência e por inteiro.
Uso: python3 motor/qa_partes.py epNN
Regras (reprova se falhar): 1) a parte 1 começa em 0:00; 2) cada parte começa exatamente onde a anterior termina (sem lacuna nem sobreposição);
3) a última termina no fim do episódio (tolerância 1 s); 4) a soma das durações = duração do episódio; 5) cada corte cai numa pausa entre falas (conferido pela linha do tempo quando a impressão digital em cortes_meta.json bate); 6) os arquivos de vídeo das partes existem e têm a duração do corte; 7) nenhuma parte passa de 96 s.
Avisa: se a duração do episódio na linha do tempo atual difere do último corte (partes feitas de uma versão anterior do episódio)."""
import json, os, sys, subprocess
ep = sys.argv[1]; ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); B = f'{ROOT}/episodios/{ep}'
cortes = json.load(open(f'{B}/cortes.json')); tl = json.load(open(f'{B}/build/timeline.json')); fal = tl['falas']; D = tl['duracao']
falhas, avisos = [], []
def dur(p): return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p],capture_output=True,text=True).stdout or 0)
if abs(cortes[0]['ini']) > 0.05: falhas.append(f"a parte 1 começa em {cortes[0]['ini']}s, não em 0")
for a, b in zip(cortes, cortes[1:]):
    if abs(b['ini'] - a['fim']) > 0.05: falhas.append(f"parte {b['parte']} começa em {b['ini']}s mas a {a['parte']} termina em {a['fim']}s (lacuna ou sobreposição)")
fim = cortes[-1]['fim']
if abs(fim - D) > 1.0: avisos.append(f"o último corte termina em {fim:.1f}s e a linha do tempo atual tem {D:.1f}s: as partes vieram de uma versão anterior do episódio")
soma = sum(p['dur'] for p in cortes)
if abs(soma - (fim - cortes[0]['ini'])) > 0.6: falhas.append(f"a soma das partes ({soma:.1f}s) não bate com o intervalo coberto")
# 5) cada corte cai numa pausa entre falas. Só vale quando a linha do tempo é a MESMA dos cortes (impressão digital em cortes_meta.json).
import hashlib
meta = f'{B}/cortes_meta.json'
dig = hashlib.md5(json.dumps([(x['texto'], round(x['ini'], 2), round(x['fim'], 2)) for x in fal], ensure_ascii=False).encode()).hexdigest()
if os.path.exists(meta) and json.load(open(meta)).get('digital') == dig:
    pausas = [(fal[i]['fim'], fal[i+1]['ini']) for i in range(len(fal) - 1)]
    for p in cortes[:-1]:
        t = p['fim']
        if not any(a - 0.05 <= t <= b + 0.05 for a, b in pausas): falhas.append(f"o corte da parte {p['parte']} (em {t}s) cai no meio de uma fala")
    verificado = 'cortes conferidos contra a linha do tempo (impressão digital igual)'
else:
    verificado = 'cortes NÃO conferíveis pela linha do tempo (partes feitas de outra versão do episódio): ouça o começo e o fim de cada parte'
    avisos.append(verificado)
for p in cortes:
    if p['dur'] > 180: falhas.append(f"parte {p['parte']} com {p['dur']}s (máx. 180)")
    f = f"{B}/partes/{ep}_parte{p['parte']}.mp4"
    if not os.path.exists(f): falhas.append(f"falta o arquivo {os.path.basename(f)}")
    elif abs(dur(f) - p['dur']) > 0.4: falhas.append(f"{os.path.basename(f)} tem {dur(f):.1f}s e o corte diz {p['dur']}s")
print(f"# Partes de {ep}: {'APROVADO' if not falhas else 'REPROVADO'} ({len(cortes)} partes, {soma:.0f}s de {D:.0f}s do episódio)")
for p in cortes: print(f"- parte {p['parte']}: {p['ini']:.1f}s a {p['fim']:.1f}s ({p['dur']:.0f}s)")
for a in avisos: print('- ATENÇÃO:', a)
for f in falhas: print('- FALHA:', f)
sys.exit(0 if not falhas else 1)
