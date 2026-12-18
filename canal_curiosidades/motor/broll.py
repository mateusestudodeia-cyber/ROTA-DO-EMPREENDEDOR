"""B-roll real para o episódio: busca em acervos livres, confere a licença, prepara para 9:16 e anota no roteiro.

Uso:
  python broll.py <pasta_do_episodio> --listar      # mostra os candidatos de cada beat (não baixa nada)
  python broll.py <pasta_do_episodio>               # baixa o `pick` escolhido de cada beat e prepara

Cada beat do roteiro pode ter:
  "broll": {"fonte": "nasa|commons|openverse|met", "q": "busca em inglês", "tipo": "video|photo",
            "pick": 0, "de": 0.0, "ate": 0.55, "credito": "NASA"}
  de/ate = fração do beat em que o b-roll cobre a cena (o resto mostra o mapa/cartão normal).

A busca e a checagem de licença são do stock.py do repo dev-isaacmello/extreme-motion-design (MIT): só CC0/domínio
público no Commons e Openverse, acervo da NASA, obras em domínio público do Met. A evidência de licença de cada arquivo
vai para <episódio>/creditos_broll.json. Licença livre não cobre rosto reconhecível nem marca: olhe a folha de
conferência (broll_folha.jpg) antes de renderizar.
"""
import json
import shutil
import subprocess
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
STOCK = Path('/home/user/dev-isaacmello/extreme-motion-design/skills/extreme-motion-design/scripts/stock.py')
W, H, FPS = 1080, 1920, 30
MAX_S = 8.0   # b-roll de Short dura 1,5–3 s; 8 s de folga basta


def stock(*args, capture=False):
    """roda o stock.py; o Wikimedia responde 429 de vez em quando: espera e tenta de novo (30, 60, 120 s)"""
    import time
    cmd = ['uv', 'run', '-q', str(STOCK), *args]
    print('$', ' '.join(cmd), file=sys.stderr)
    for espera in (30, 60, 120, None):
        r = subprocess.run(cmd, text=True, capture_output=True)
        sys.stdout.write(r.stdout)
        sys.stderr.write(r.stderr)
        if r.returncode == 0 or '429' not in r.stderr or espera is None:
            break
        print(f'  429: esperando {espera} s', file=sys.stderr)
        time.sleep(espera)
    if r.returncode:
        raise subprocess.CalledProcessError(r.returncode, cmd, r.stdout, r.stderr)
    return r


def preparar(bruto, destino, tipo, inicio=0.0):
    """vídeo: recorte central 9:16, 30 fps, sem áudio, até MAX_S. foto: cobre 9:16 com 20% de sobra para o Ken Burns."""
    if tipo == 'video':
        vf = f'scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={FPS},format=yuv420p'
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', str(inicio), '-i', str(bruto), '-t', str(MAX_S), '-an', '-vf', vf,
                        '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-movflags', '+faststart', str(destino)], check=True)
    else:
        vf = f'scale={int(W * 1.2)}:{int(H * 1.2)}:force_original_aspect_ratio=increase,crop={int(W * 1.2)}:{int(H * 1.2)}'
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(bruto), '-frames:v', '1', '-vf', vf, '-q:v', '2',
                        str(destino)], check=True)


def folha(arquivos, saida):
    """um quadro de cada b-roll lado a lado, para olhar antes de usar"""
    if not arquivos:
        return
    ins = []
    for a in arquivos:
        ins += ['-ss', '1', '-i', str(a)] if a.suffix == '.mp4' else ['-i', str(a)]
    n = len(arquivos)
    filt = ''.join(f'[{i}:v]scale=270:480,setsar=1[v{i}];' for i in range(n)) + \
        ''.join(f'[v{i}]' for i in range(n)) + f'hstack=inputs={n}' if n > 1 else '[0:v]scale=270:480'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *ins, '-filter_complex', filt, '-frames:v', '1', str(saida)],
                   check=True)


def main(pasta, listar=False):
    pasta = Path(pasta).resolve()
    rp = pasta / 'roteiro.json'
    rot = json.loads(rp.read_text())
    slug = rot['slug']
    pub = AQUI / 'public' / 'broll' / slug
    bruto_dir = pasta / 'broll_bruto'
    pub.mkdir(parents=True, exist_ok=True)
    bruto_dir.mkdir(exist_ok=True)
    creditos, prontos = [], []
    itens = []   # (beat, nome, spec): "broll" pode ser um objeto ou uma lista (vários b-rolls no mesmo beat)
    for i, b in enumerate(rot['beats']):
        lista = b.get('broll') or []
        for k, br in enumerate(lista if isinstance(lista, list) else [lista]):
            itens.append((i, b, f'b{i:02d}' + ('' if k == 0 else chr(97 + k)), br))
    for i, b, nome, br in itens:
        tipo = br.get('tipo', 'photo')
        base = ['--q', br['q'], '--type', tipo]
        if listar:
            print(f'\n=== beat {i:02d} [{br["fonte"]}] "{br["q"]}" — fala: {b["fala"][:60]}')
            try:
                stock(br['fonte'], *base, '--list')
            except subprocess.CalledProcessError:
                print('  (falhou: tente de novo em alguns minutos ou troque a fonte)')
            continue
        ext = '.mp4' if tipo == 'video' else '.jpg'
        final = pub / f'{nome}{ext}'
        if not final.exists():
            # o stock.py escreve credits.json ao lado do arquivo: uma pasta por beat para não misturar
            d = bruto_dir / nome
            d.mkdir(exist_ok=True)
            bruto = d / f'bruto{ext}'
            if not bruto.exists() or br.get('pick', 0) != json.loads((d / 'pick.json').read_text() if (d / 'pick.json').exists() else '-1'):
                try:
                    stock(br['fonte'], *base, '--pick', str(br.get('pick', 0)), '--max-mb', '400', '-o', str(bruto))
                except subprocess.CalledProcessError:
                    print(f'beat {i}: download falhou, beat fica sem b-roll (rode de novo mais tarde)', file=sys.stderr)
                    br.pop('arquivo', None)
                    continue
                (d / 'pick.json').write_text(str(br.get('pick', 0)))
                if tipo == 'video':  # folha do vídeo bruto (1 quadro a cada ~1/12 da duração) para escolher o `inicio`
                    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0',
                                                str(bruto)], capture_output=True, text=True).stdout or 12)
                    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(bruto), '-vf',
                                    f"fps=12/{dur:.1f},scale=320:-2,drawtext=text='%{{pts\\:hms}}':x=6:y=6:fontsize=20:fontcolor=yellow:box=1,tile=4x3",
                                    '-frames:v', '1', str(d / 'folha_bruto.jpg')], check=True)
            if br.get('so_baixar'):
                print(f'beat {i}: bruto em {d}, escolha o inicio olhando {d / "folha_bruto.jpg"}')
                continue
            preparar(bruto, final, tipo, br.get('inicio', 0.0))
            cred = json.loads((d / 'credits.json').read_text())
            creditos.append({'beat': i, 'id': nome, 'arquivo': final.name, **(cred[-1] if isinstance(cred, list) else cred)})
        br['arquivo'] = f'broll/{slug}/{final.name}'
        prontos.append(final)
    if listar:
        return
    rp.write_text(json.dumps(rot, ensure_ascii=False, indent=2))
    cp = pasta / 'creditos_broll.json'
    antigos = json.loads(cp.read_text()) if cp.exists() else []
    feitos = {c.get('id') for c in creditos}
    cp.write_text(json.dumps([c for c in antigos if c.get('id') not in feitos] + creditos, ensure_ascii=False, indent=2))
    folha(prontos, pasta / 'broll_folha.jpg')
    print(f'{len(prontos)} b-rolls prontos em {pub}; olhe {pasta / "broll_folha.jpg"}')


if __name__ == '__main__':
    if not shutil.which('uv'):
        sys.exit('falta o uv (o stock.py roda com uv run)')
    main(sys.argv[1], '--listar' in sys.argv)
