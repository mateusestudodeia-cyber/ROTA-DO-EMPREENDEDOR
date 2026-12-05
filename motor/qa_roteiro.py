"""Verificação automática do roteiro (antes de narrar). Uso: python3 motor/qa_roteiro.py episodios/epNN/roteiro.md
Mede o que dá para medir; o diagnóstico de história (premissa, virada de valor, act-out) é feito por escrito pelo Claude (canal/roteiro_craft.md, Seção 9).
Reprova (exit 1) por: pausa dramática > 3; frase média > 15 palavras; > 15% das frases com mais de 20 palavras; cena sem Narração;
cena com mais de 260 palavras; narração total fora de 1.200–2.000 palavras; números sem linha 'Conferência dos números'.
Avisa por: poucas perguntas abertas, começos de frase repetidos, final sem gancho para o próximo episódio, abertura abstrata, fórmula de gancho não registrada."""
import re, sys, collections, unicodedata
path = sys.argv[1]
md = open(path, encoding='utf-8').read()
cenas = re.split(r'\n## CENA ', md)[1:]
fails, warns, info = [], [], []
def norm(s): return unicodedata.normalize('NFKD', s.lower()).encode('ascii', 'ignore').decode()
textos = []
for i, b in enumerate(cenas, 1):
    m = re.search(r'\*\*Narração\*\*\n((?:> .*\n?)+)', b)
    if not m:
        fails.append(f'cena {i}: sem bloco **Narração**'); textos.append(''); continue
    t = ' '.join(l[2:] for l in m.group(1).strip().split('\n'))
    if t.lstrip().startswith('**Conferência'): t = ''
    textos.append(t)
    if len(b.split('**Conferência dos números:**')) > 1: pass
# narração por cena sem as linhas de conferência (ficam em blocos '> **Conferência...')
def limpo(t):
    t = re.sub(r'\*\*Conferência dos números:\*\*[^>]*', ' ', t)
    t = re.sub(r'\[[^\]]*\]', ' ', t)
    return re.sub(r'\s+', ' ', t).strip()
cenas_txt = []
for i, b in enumerate(cenas, 1):
    linhas = re.findall(r'^> (.*)$', b, flags=re.M)
    fala = ' '.join(l for l in linhas if not l.startswith('**Conferência'))
    cenas_txt.append((i, fala))
total = 0; frases = []
for i, fala in cenas_txt:
    t = limpo(fala); n = len(t.split()); total += n
    if n > 260: fails.append(f'cena {i}: {n} palavras (máx. 260, ~90 s)')
    for s in re.split(r'(?<=[.!?…])\s+', t):
        if s.strip(): frases.append(s.strip())
nw = [len(s.split()) for s in frases]
media = sum(nw) / max(1, len(nw)); longas = sum(1 for x in nw if x > 20) / max(1, len(nw))
info.append(f'narração total: {total} palavras; frases: {len(frases)}; média {media:.1f} palavras/frase; {longas*100:.0f}% acima de 20 palavras')
if not 1200 <= total <= 2000: fails.append(f'narração com {total} palavras (esperado 1.200–2.000)')
elif total < 1650: warns.append(f'narração com {total} palavras: o dono quer episódios de ~10 min (1.700–1.800 palavras)')
if media > 15: fails.append(f'frase média de {media:.1f} palavras (máx. 15; ideal ≤ 12)')
if longas > .15: fails.append(f'{longas*100:.0f}% das frases com mais de 20 palavras (máx. 15%)')
drama = len(re.findall(r'\[PAUSA DRAMÁTICA\]', md))
info.append(f'pausas dramáticas: {drama}')
if drama > 3: fails.append(f'{drama} pausas dramáticas (máx. 3)')
perguntas = sum(1 for s in frases if s.endswith('?'))
info.append(f'perguntas na narração: {perguntas}')
if perguntas < 3: warns.append('menos de 3 perguntas na narração: poucas lacunas de curiosidade abertas')
ini = collections.Counter(w for w in (norm(s.lstrip('—- ').split()[0]) if s.lstrip('—- ').split() else '' for s in frases) if w)
rep = [(w, c) for w, c in ini.most_common(4) if c / max(1, len(frases)) > .16 and w not in ('e', 'a', 'o', 'mas', 'ele', 'ela')]
if rep: warns.append('muitos começos de frase iguais: ' + ', '.join(f'"{w}" ({c}x)' for w, c in rep))
# números sem conferência
cnt_num = len(re.findall(r'R\$|\bmil\b|reais|centavos', md))
if cnt_num >= 6 and '**Conferência dos números:**' not in md: fails.append('há valores em reais mas nenhuma linha "Conferência dos números"')
# abertura abstrata e gancho final
primeiras = limpo(cenas_txt[0][1])[:260] if cenas_txt else ''
if re.search(r'\b(empreendedorismo|sucesso|importante|vida|mundo)\b', norm(primeiras[:90])) and not re.search(r'\d|mil|reais|zero', norm(primeiras)):
    warns.append('a abertura parece abstrata (sem número, ação ou perda nos primeiros segundos)')
if not re.search(r'\d|mil|reais|zero|\?', norm(primeiras[:200])): warns.append('os primeiros 200 caracteres não têm número nem pergunta (gancho fraco)')
ultima = limpo(cenas_txt[-1][1]) if cenas_txt else ''
if not re.search(r'\?|amanha|proxim|terca|quinta|segunda|logo|ate la', norm(ultima)): warns.append('o final não aponta para o próximo episódio')
if not re.search(r'\*\*Gancho \(fórmula\):\*\*\s*\d+', md): warns.append('cabeçalho sem "- **Gancho (fórmula):** N. Nome" (canal/ganchos.md)')
status = 'APROVADO' if not fails else 'REPROVADO'
print(f'# QA do roteiro: {status} ({path})')
for x in info: print('-', x)
for x in warns: print('- ATENÇÃO:', x)
for x in fails: print('- FALHA:', x)
sys.exit(0 if not fails else 1)
