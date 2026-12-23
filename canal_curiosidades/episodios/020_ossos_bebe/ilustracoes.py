"""Ilustrações próprias (esquemas, não são radiografias) do ep 020. Uso: python ilustracoes.py"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parent.parent.parent
SAIDA = RAIZ / 'motor' / 'public' / 'broll' / '020_ossos_bebe'
FONTE = str(RAIZ / 'motor' / 'public' / 'fonts' / 'Anton-Regular.ttf')
W, H = 1296, 2304
OSSO, CART, TRACO = '#f1e3c4', '#4fc3f7', '#0b1220'


def tela():
    im = Image.new('RGB', (W, H), '#0a1a33')
    d = ImageDraw.Draw(im)
    for x in range(0, W, 108):
        d.line([(x, 0), (x, H)], fill='#16305a', width=3)
    for y in range(0, H, 108):
        d.line([(0, y), (W, y)], fill='#16305a', width=3)
    return im, d


def txt(d, xy, s, tam=76, cor='#ffffff'):
    d.text(xy, s, font=ImageFont.truetype(FONTE, tam), fill=cor, anchor='mm', stroke_width=6, stroke_fill=TRACO)


def cranio():
    im, d = tela()
    d.ellipse([268, 620, 1028, 1540], fill=OSSO, outline=TRACO, width=10)
    # suturas entre as placas e as duas moleiras (vista de cima, rosto para cima)
    for pts in ([(648, 626), (648, 1534)], [(300, 900), (480, 870), (648, 900), (816, 870), (996, 900)],
                [(350, 1370), (500, 1300), (648, 1290), (796, 1300), (946, 1370)]):
        d.line(pts, fill=CART, width=24, joint='curve')
    d.polygon([(648, 780), (750, 900), (648, 1040), (546, 900)], fill=CART, outline=TRACO, width=8)
    d.polygon([(648, 1232), (712, 1310), (584, 1310)], fill=CART, outline=TRACO, width=8)
    txt(d, (648, 560), 'FRENTE', 56, '#9fb4d8')
    txt(d, (360, 680), 'MOLEIRA')
    d.line([(420, 725), (590, 880)], fill='#ffffff', width=7)
    txt(d, (950, 1530), 'PLACAS', 76, '#ffd23f')
    d.line([(920, 1480), (840, 1180)], fill='#ffd23f', width=7)
    return im


def osso_longo(d, x, topo, base, larg, rotula_cart=False):
    d.rounded_rectangle([x - larg // 2, topo, x + larg // 2, base], radius=larg // 2, fill=OSSO, outline=TRACO, width=8)


def joelho():
    im, d = tela()
    for cx, nome, cor, sub in ((390, 'BEBÊ', CART, 'CARTILAGEM'), (906, 'ADULTO', OSSO, 'OSSO')):
        osso_longo(d, cx, 610, 1010, 190)
        osso_longo(d, cx, 1110, 1500, 160)
        d.ellipse([cx - 92, 970, cx + 92, 1150], fill=cor, outline=TRACO, width=10)
        txt(d, (cx, 540), nome, 90)
        txt(d, (cx, 1580), sub, 70, cor)
    return im


def pontas():
    im, d = tela()
    cx = 648
    d.rounded_rectangle([cx - 100, 760, cx + 100, 1400], radius=40, fill=OSSO, outline=TRACO, width=10)
    for y in (680, 1480):
        d.ellipse([cx - 190, y - 140, cx + 190, y + 140], fill=OSSO, outline=TRACO, width=10)
    for y in (795, 1365):
        d.rounded_rectangle([cx - 165, y - 30, cx + 165, y + 30], radius=30, fill=CART, outline=TRACO, width=8)
        txt(d, (1030, y), 'CARTILAGEM', 64, CART)
        d.line([(cx + 170, y), (890, y)], fill=CART, width=7)
    for y, s in ((560, -1), (1600, 1)):
        d.polygon([(250, y + s * 60), (200, y), (300, y)], fill='#ffd23f')
        d.line([(250, y), (250, y - s * 130)], fill='#ffd23f', width=24)
    txt(d, (300, 1080), 'CRESCE', 80, '#ffd23f')
    return im


if __name__ == '__main__':
    SAIDA.mkdir(parents=True, exist_ok=True)
    for nome, f in (('cranio', cranio), ('joelho', joelho), ('pontas', pontas)):
        # encolhe o desenho para a faixa livre entre o título (topo) e a legenda (base) do vídeo
        arte = f()
        fundo = tela()[0]
        peq = arte.crop((0, 420, W, 1720)).resize((int(W * 0.74), int(1300 * 0.74)), Image.LANCZOS)
        fundo.paste(peq, ((W - peq.width) // 2, 530))
        fundo.save(SAIDA / f'{nome}.jpg', quality=92)
        print(nome)
