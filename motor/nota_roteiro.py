"""Nota do roteiro (0–100) antes de narrar. Uso: python3 motor/nota_roteiro.py episodios/epNN/roteiro.md
Junta, adaptado ao português e à série do Carlos (10 min):
- nota de gancho em 5 pontos (Melvynx/video-agent-skills, MIT): específico, tensão, espectador, rápido, verdadeiro;
- arco de 7 batidas com opositor, fundo do poço, virada e callback (ideia do viral-video-writing de sanjeevafk);
- rearmes de atenção a cada 45–90 s; frases para o ouvido; passada anti-IA em português.
Aprova com 85+ e nenhuma falha GRAVE. Corrija só os trechos apontados (Edit) e rode de novo (máx. 5 passadas).
Os limites de tempo são regras práticas de blogs e repositórios, não ciência: a prova é o gráfico de retenção."""
import re, sys, json, os, unicodedata

def norm(s): return unicodedata.normalize('NFKD', s.lower()).encode('ascii', 'ignore').decode()
arq = sys.argv[1]; md = open(arq, encoding='utf-8').read()
cab = md.split('\n## CENA ')[0]
# narração = linhas de citação dentro das cenas (fora os avisos e a conferência dos números)
nar = []
for bloco in md.split('\n## CENA ')[1:]:   # o mesmo bloco que o narrar_ep.py lê
    m = re.search(r'\*\*Narração\*\*\n((?:> .*\n?)+)', bloco)
    if m: nar += [l[2:] for l in m.group(1).split('\n') if l.startswith('> ')]
txt = ' '.join(nar)
txt = re.sub(r'\[(PAUSA[^\]]*|VOZ:[^\]]*)\]', ' ', txt)
txt = re.sub(r'\s+', ' ', txt).strip()
frases = [f.strip() for f in re.split(r'(?<=[.?!…])\s+', txt) if f.strip()]
pal = txt.split(); N = len(pal)
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
try: ritmo = json.load(open(f'{R}/canal/vozes.json', encoding='utf-8')).get('_ritmo', 'natural')
except Exception: ritmo = 'natural'
WPM = 175 if ritmo == 'acelerado' else 140
seg = lambda n_pal: n_pal / WPM * 60

nota, graves, avisos, linhas = 0, [], [], []
def item(nome, pts, maxi, obs=''):
    global nota; nota += pts; linhas.append(f'| {nome} | {pts}/{maxi} | {obs} |')

# 1. GANCHO (25): nota de 5 pontos × 2, mais as aberturas proibidas
g1 = frases[0] if frases else ''; g1w = len(g1.split())
abre = ' '.join(pal[:110])
esp = 2 if re.search(r'\d|\b(mil|reais|cem|dois|tres|quatro|cinco|seis|sete|oito|nove|dez|doze|quarenta|segunda|terca|quarta|quinta|sexta|sabado|domingo|manha|noite)\b', norm(g1 + ' ' + ' '.join(frases[1:3]))) else 0
ten = 2 if re.search(r'\?|leilao|divid|perde|quebr|nunca|ninguem|so que|mas |medo|prazo|ultim', norm(abre)) else 1
esp_v = 2 if re.search(r'\bvoce\b|\bse\b.*\bvoce|\bquem\b', norm(abre)) or re.search(r'\?', abre) else 1
rap = 2 if g1w <= 12 else (1 if g1w <= 15 else 0)
ver = 2 if re.search(r'\*\*Pergunta do epis', cab) else 1
proib = re.search(r'^(ola|oi|neste video|nesse video|hoje (eu )?vou|voce sabia|bem-vindo|fala,? galera)', norm(g1))
gh = (esp + ten + esp_v + rap + ver) * 2 + (5 if not proib else 0)
item('Gancho (específico, tensão, espectador, rápido, verdadeiro)', gh, 25,
     f'1ª frase {g1w} palavras · esp {esp} ten {ten} esp.vê {esp_v} ráp {rap} verd {ver}' + (' · ABERTURA PROIBIDA' if proib else ''))
if g1w > 15: graves.append(f'gancho com {g1w} palavras na 1ª frase (máx. 15; ideal ≤12): "{g1}"')
if proib: graves.append('o vídeo abre com cumprimento, "neste vídeo" ou "você sabia"')

# 2. ARCO (20): campos do cabeçalho que provam as batidas
CAMPOS = {'Opositor': 'quem diz que não vai dar (nos primeiros ~10% do episódio)',
          'Fundo do poço': 'o ponto mais baixo, com a pessoa que fica do lado',
          'Virada': 'a pequena vitória que muda tudo',
          'Callback': 'o fim volta às pessoas e ao lugar do começo, com o resultado oposto'}
falta = [k for k in CAMPOS if not re.search(r'\*\*' + k + r'[^*]*:\*\*', cab)]
item('Arco (opositor, fundo do poço, virada, callback)', 20 - 5 * len(falta), 20, ('falta: ' + ', '.join(falta)) if falta else 'ok')
for k in falta: avisos.append(f'acrescente no cabeçalho **{k}:** ({CAMPOS[k]})')
# callback real: palavras fortes do começo voltam no fim
fortes = lambda s: {w for w in re.findall(r'[a-z]{5,}', norm(s))} - {'quando', 'depois', 'sempre', 'carlos', 'porque', 'ainda', 'tinha', 'estava', 'nunca', 'outra', 'agora', 'coisa'}
volta = fortes(' '.join(pal[:90])) & fortes(' '.join(pal[-160:]))
if len(volta) < 2: avisos.append('o fim não ecoa o começo (callback): repita no fecho uma imagem ou palavra do gancho')

# 3. REARMES (20): pergunta, "só que", salto no tempo, número novo… o maior buraco não passa de 90 s
RE_RE = re.compile(r'\?|^(so que|mas |ate que|foi ai|e entao|so tinha um|tinha um problema|so faltava)|(dias|semanas|meses|anos|horas) (depois|antes)|^(segunda|terca|quarta|quinta|sexta|sabado|domingo)|\bde repente\b')
pos, acc = [], 0
for f in frases:
    if RE_RE.search(norm(f)): pos.append(seg(acc))
    acc += len(f.split())
dur = seg(N); marcas = [0] + pos + [dur]
buraco = max((b - a for a, b in zip(marcas, marcas[1:])), default=dur)
rh = 20 if buraco <= 90 else (12 if buraco <= 120 else 4)
item('Rearmes de atenção (máx. 90 s sem pergunta, virada ou salto)', rh, 20, f'{len(pos)} rearmes · maior buraco {buraco:.0f} s')
if buraco > 120: graves.append(f'{buraco:.0f} s sem rearme de atenção (máx. 90 s)')

# 4. FRASES PARA O OUVIDO (15)
longas = [f for f in frases if len(f.split()) > 15]
pl = len(longas) / max(1, len(frases))
fo = 15 if pl <= .05 else (10 if pl <= .12 else 4)
item('Frases curtas (≤15 palavras, 1 fôlego)', fo, 15, f'{len(longas)} de {len(frases)} acima de 15 palavras')
for f in longas[:5]: avisos.append(f'frase longa ({len(f.split())} palavras): "{f[:90]}"')

# 5. ANTI-IA em português (15)
TELL = [r'nao e (so|apenas) .{1,40}, e ', r'vale (ressaltar|destacar|lembrar)', r'e importante (notar|lembrar|destacar)', r'\bmergulh', r'\bjornada\b',
        r'\bdesvend', r'\bcrucial\b', r'\bfundamental\b', r'no mundo (de hoje|atual|dos negocios)', r'em um mundo', r'\bimagine (so|que|voce)',
        r'mas aqui (esta|vai) o (ponto|segredo)', r'a verdade e que', r'\bverdadeiro divisor de aguas\b', r'\bpotencializ', r'\balavanc', r'\bdesbloque',
        r'\bsinergia\b', r'\bne\?$', r'\bem suma\b', r'\bpor fim\b', r'\balem disso\b', r'\bvamos (la|mergulhar|explorar)\b', r'\bfascinante\b', r'\bincrivel\b']
hits = [(t, m.group(0)) for t in TELL for m in re.finditer(t, norm(txt))]
trava = [f for f in frases if re.search(r'\w — \w', f)]  # travessão no meio da frase (fala de personagem começa com —, isso pode)
ai = max(0, 15 - 3 * len(hits) - 3 * len(trava))
item('Sem cara de IA (palavras e formas)', ai, 15, f'{len(hits)} marcas, {len(trava)} travessões no meio da frase')
for t, h in hits[:8]: avisos.append(f'cara de IA: "{h}" → diga como o Carlos ou a Dona Lúcia diriam')
if trava: graves.append(f'travessão no meio da frase ({len(trava)}x): troque por ponto ou vírgula')

# 6. TAMANHO (5)
tam = 5 if 1650 <= N <= 1850 else (3 if 1400 <= N <= 2000 else 0)
item('Tamanho (1.650–1.850 palavras ≈ 10 min)', tam, 5, f'{N} palavras ≈ {dur/60:.1f} min a {WPM} ppm ({ritmo})')

ok = nota >= 85 and not graves
out = [f'# Nota do roteiro: {os.path.basename(os.path.dirname(arq))} — {nota}/100 ' + ('✅ APROVADO' if ok else '❌ REESCREVER'), '',
       '| Critério | Pontos | Observação |', '|---|---|---|', *linhas, '']
if graves: out += ['## Falhas GRAVES (corrigir antes de narrar)', *[f'- {g}' for g in graves], '']
if avisos: out += ['## Avisos (onde o espectador sairia)', *[f'- {a}' for a in avisos], '']
out += ['> Nota é checklist de escrita, não previsão de views. Depois de publicar, leia a retenção (OPERACAO 4C) e reescreva onde o público sai.']
dst = os.path.join(os.path.dirname(arq), 'build'); os.makedirs(dst, exist_ok=True)
open(f'{dst}/nota_roteiro.md', 'w', encoding='utf-8').write('\n'.join(out) + '\n')
print(out[0].lstrip('# ')); [print('  GRAVE', g) for g in graves]; print(f'  relatório: {dst}/nota_roteiro.md')
sys.exit(0 if ok else 1)
