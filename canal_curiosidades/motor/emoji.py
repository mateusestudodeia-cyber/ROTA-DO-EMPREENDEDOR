"""Emoji 3D da Microsoft (fluentui-emoji, MIT) para os cartões: baixa do GitHub o que o roteiro pedir e ainda não existir.

Nome no roteiro = nome do emoji em inglês com _ (ex.: "ringed_planet", "snow-capped_mountain", "thermometer").
"""
import sys
import urllib.parse
import urllib.request
from pathlib import Path

PASTA = Path(__file__).resolve().parent / 'public' / 'emoji'
BASE = 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/'


def garantir(nome):
    destino = PASTA / f'{nome}.png'
    if destino.exists():
        return destino
    pasta = nome.replace('_', ' ')
    pasta = pasta[0].upper() + pasta[1:]
    url = BASE + urllib.parse.quote(f'{pasta}/3D/{nome}_3d.png')
    PASTA.mkdir(parents=True, exist_ok=True)
    try:
        with urllib.request.urlopen(url, timeout=30) as r:
            destino.write_bytes(r.read())
    except Exception as e:
        raise SystemExit(f'emoji "{nome}" não encontrado no fluentui-emoji ({url}): {e}')
    return destino


def garantir_roteiro(beats):
    for b in beats:
        e = b.get('cena', {}).get('emoji')
        if e:
            garantir(e)


if __name__ == '__main__':
    for n in sys.argv[1:]:
        print(garantir(n))
