"""QA de título, thumbnail e SEO antes de publicar. Uso: python3 motor/qa_publicacao.py episodios/epNN
Regras do guia "Os 11 agentes do Claude" (agentes de título/thumb e SEO) + canal/perfil-do-canal.md.
Reprova (exit 1) por: título > 60 caracteres ou todo em caixa alta; mais de 5 tags; capítulos fora da regra do YouTube
(começar em 0:00, pelo menos 3, crescentes, cada um com 10 s ou mais, dentro da duração); thumb ausente, fora de 1280x720
ou com 2 MB ou mais; número do título que não aparece no começo da narração (o vídeo não cumpre o título).
Avisa por: menos de 3 títulos alternativos; palavra-chave fora das 2 primeiras linhas da descrição."""
import json, os, re, subprocess, sys, unicodedata
d = sys.argv[1].rstrip('/')
ep = os.path.basename(d)
pub = json.load(open(f'{d}/publicacao.json', encoding='utf-8'))
fails, warns, info = [], [], []
def norm(s): return unicodedata.normalize('NFKD', s.lower()).encode('ascii', 'ignore').decode()

U = 'zero um dois três quatro cinco seis sete oito nove dez onze doze treze quatorze quinze dezesseis dezessete dezoito dezenove'.split()
D = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa']
C = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos']
def ate999(n):
    if n == 100: return 'cem'
    if n < 20: return U[n]
    if n < 100: return D[n // 10] + ('' if n % 10 == 0 else ' e ' + U[n % 10])
    return C[n // 100] + ('' if n % 100 == 0 else ' e ' + ate999(n % 100))
def extenso(n):
    if n < 1000: return ate999(n)
    m, r = divmod(n, 1000)
    a = 'mil' if m == 1 else ate999(m) + ' mil'
    if r == 0: return a
    return a + (' e ' if r < 100 or r % 100 == 0 else ' ') + ate999(r)

# título
t = pub.get('titulo', '')
info.append(f'título ({len(t)} caracteres): {t}')
if len(t) > 60: fails.append(f'título com {len(t)} caracteres (máx. 60)')
letras = re.sub(r'[^A-Za-zÀ-ÿ]', '', t)
if letras and letras == letras.upper(): fails.append('título inteiro em caixa alta')
if len(pub.get('titulos_alternativos', [])) < 3: warns.append('menos de 3 títulos alternativos')

# tags
tags = pub.get('tags', [])
if len(tags) > 5: fails.append(f'{len(tags)} tags (máx. 5: só variação de grafia e erro comum; o que pesa é título, descrição e capítulos)')

# descrição: palavra-chave nas 2 primeiras linhas
desc = pub.get('descricao', '')
topo = norm(' '.join([l for l in desc.split('\n') if l.strip()][:2]))
chaves = [norm(x) for x in tags[:3]] + [norm(pub.get('palavra_chave', ''))]
if not any(k and k in topo for k in chaves):
    warns.append('nenhuma palavra-chave (palavra_chave ou 3 primeiras tags) nas 2 primeiras linhas da descrição')

# duração do vídeo
dur = None
mp4 = f'{d}/{ep}.mp4'
if os.path.exists(mp4):
    try:
        dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp4],
                                   capture_output=True, text=True).stdout.strip())
    except ValueError: pass

# capítulos
caps = []
for l in desc.split('\n'):
    m = re.match(r'^\s*(?:(\d+):)?(\d{1,2}):(\d{2})\s+\S', l)
    if m: caps.append(int(m.group(1) or 0) * 3600 + int(m.group(2)) * 60 + int(m.group(3)))
if caps:
    info.append(f'capítulos: {len(caps)}')
    if caps[0] != 0: fails.append('o primeiro capítulo não começa em 0:00')
    if len(caps) < 3: fails.append('menos de 3 capítulos')
    for a, b in zip(caps, caps[1:]):
        if b <= a: fails.append('capítulos fora de ordem crescente'); break
        if b - a < 10: fails.append(f'capítulo com menos de 10 s ({a}s → {b}s)'); break
    if dur and caps[-1] > dur - 10: fails.append(f'último capítulo ({caps[-1]}s) passa da duração do vídeo ({dur:.0f}s)')
else:
    warns.append('descrição sem capítulos')

# thumbnail
th = f'{d}/{pub.get("thumbnail", "thumb.png")}'
if not os.path.exists(th): fails.append(f'thumbnail ausente: {th}')
else:
    from PIL import Image
    w, h = Image.open(th).size
    kb = os.path.getsize(th) / 1024
    info.append(f'thumb: {w}x{h}, {kb:.0f} KB')
    if (w, h) != (1280, 720): fails.append(f'thumb {w}x{h} (precisa 1280x720)')
    if kb >= 2048: fails.append('thumb com 2 MB ou mais (o YouTube recusa)')

# o vídeo cumpre o título nos primeiros ~30 s? (números do título no começo da narração)
rot = f'{d}/roteiro.md'
if os.path.exists(rot):
    md = open(rot, encoding='utf-8').read()
    md = md[md.find('## CENA'):] if '## CENA' in md else md  # ignora avisos em citação antes das cenas
    falas = ' '.join(l for l in re.findall(r'^> (.*)$', md, flags=re.M) if not l.startswith('**Conferência'))
    falas = re.sub(r'\*\*Conferência[^\n]*', ' ', re.sub(r'\[[^\]]*\]', ' ', falas))
    inicio = norm(' '.join(falas.split()[:80]))  # ~30 s de fala
    for num in re.findall(r'\d[\d.]*', t):
        n = int(num.replace('.', ''))
        if norm(extenso(n)) not in inicio and num not in inicio and str(n) not in inicio:
            fails.append(f'o número "{num}" do título não aparece nos primeiros ~30 s da narração (o vídeo não cumpre o título)')
else:
    warns.append('roteiro.md ausente: não deu para conferir se o começo cumpre o título')

status = 'APROVADO' if not fails else 'REPROVADO'
print(f'# QA de publicação: {status} ({d})')
for x in info: print('-', x)
for x in warns: print('- ATENÇÃO:', x)
for x in fails: print('- FALHA:', x)
sys.exit(0 if not fails else 1)
