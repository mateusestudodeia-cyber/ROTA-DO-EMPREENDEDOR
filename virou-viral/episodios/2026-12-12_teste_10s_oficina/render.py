#!/usr/bin/env python3
"""Render do teste de 10 s (motion 2D local; Pillow + numpy + FFmpeg; sem serviços externos).

Uso: python3 -I render.py <pasta_temporaria_para_quadros> <saida.mp4>
"""
import math
import os
import subprocess
import sys
from multiprocessing import Pool

import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H = 1080, 1920
S = 2                       # supersampling do "mundo"
WW, WH = W * S, H * S       # mundo 2160 x 3840
FPS, DUR = 30, 10
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
GROUND = 2500

# ---------- utilidades ----------
def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))

def ease(x):
    x = clamp(x)
    return x * x * (3 - 2 * x)

def seg(t, a, b):
    return ease((t - a) / (b - a))

def lerp(a, b, t):
    return a + (b - a) * t

# ---------- fundo ----------
def make_bg():
    top = np.array([43, 27, 77], dtype=np.float32)
    bot = np.array([240, 138, 75], dtype=np.float32)
    img = np.zeros((WH, WW, 3), dtype=np.float32)
    ys = np.linspace(0, 1, GROUND, dtype=np.float32)[:, None, None]
    img[:GROUND] = top * (1 - ys) + bot * ys
    img[GROUND:] = np.array([42, 45, 51], dtype=np.float32)
    im = Image.fromarray(img.astype(np.uint8), "RGB")
    d = ImageDraw.Draw(im, "RGBA")

    # fachada
    d.rectangle([0, 520, WW, GROUND], fill=(58, 74, 92))
    for y in range(560, GROUND, 140):
        d.line([(0, y), (WW, y)], fill=(50, 64, 80), width=6)
    for x in (1500, 1850):
        d.rectangle([x, 640, x + 220, 900], fill=(255, 205, 120, 190))
        d.rectangle([x, 640, x + 220, 900], outline=(30, 40, 52), width=12)
    # calçada, meio-fio, rua
    d.rectangle([0, GROUND, WW, GROUND + 300], fill=(112, 116, 124))
    d.rectangle([0, GROUND + 300, WW, GROUND + 340], fill=(150, 152, 158))
    d.line([(0, GROUND + 80), (WW, GROUND + 80)], fill=(100, 104, 112), width=6)
    d.rectangle([0, GROUND + 340, WW, WH], fill=(42, 45, 51))
    for x in range(100, WW, 520):
        d.rectangle([x, GROUND + 800, x + 260, GROUND + 830], fill=(210, 190, 110))

    # placa MARCENARIA
    d.rectangle([230, 640, 1270, 860], fill=(40, 28, 22))
    d.rectangle([230, 640, 1270, 860], outline=(230, 200, 140), width=10)
    f = ImageFont.truetype(FONT, 118)
    tw = d.textlength("MARCENARIA", font=f)
    d.text((750 - tw / 2, 690), "MARCENARIA", font=f, fill=(244, 226, 190))

    # porta de aço
    d.rectangle([250, 900, 1250, GROUND], fill=(124, 135, 148))
    for y in range(930, GROUND, 60):
        d.line([(250, y), (1250, y)], fill=(100, 110, 122), width=6)
    d.rectangle([250, 900, 1250, GROUND], outline=(70, 78, 90), width=16)
    # placa do cadeado e cadeado
    d.rounded_rectangle([1090, 2210, 1230, 2400], radius=18, fill=(80, 86, 96))
    d.rounded_rectangle([1120, 2290, 1200, 2370], radius=12, fill=(214, 172, 60))
    d.arc([1128, 2230, 1192, 2310], 180, 360, fill=(190, 190, 195), width=14)

    # aviso vermelho
    d.rectangle([750, 1400, 1050, 1860], fill=(244, 240, 232))
    d.rectangle([750, 1400, 1050, 1530], fill=(192, 57, 43))
    f2 = ImageFont.truetype(FONT, 78)
    tw = d.textlength("AVISO", font=f2)
    d.text((900 - tw / 2, 1430), "AVISO", font=f2, fill=(255, 255, 255))
    for k, y in enumerate(range(1580, 1830, 52)):
        d.rectangle([785, y, 1015 - (k % 3) * 40, y + 20], fill=(140, 140, 146))
    d.ellipse([890, 1388, 910, 1408], fill=(60, 60, 60))   # tachinha
    return im


# ---------- desenho de personagens ----------
def limb(d, pts, w, col):
    for a, b in zip(pts, pts[1:]):
        d.line([a, b], fill=col, width=int(w))
    r = w / 2
    for p in pts:
        d.ellipse([p[0] - r, p[1] - r, p[0] + r, p[1] + r], fill=col)

def ik(sh, hand, l1, l2, out=0):
    dx, dy = hand[0] - sh[0], hand[1] - sh[1]
    dist = math.hypot(dx, dy)
    dist = max(abs(l1 - l2) + 1, min(l1 + l2 - 1, dist))
    a = math.atan2(dy, dx)
    c = (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist)
    ang = math.acos(max(-1, min(1, c)))
    best = None
    for sgn in (1, -1):
        ex = sh[0] + l1 * math.cos(a + sgn * ang)
        ey = sh[1] + l1 * math.sin(a + sgn * ang)
        score = ey * 0.3 + (ex - sh[0]) * out
        if best is None or score > best[2]:
            best = (ex, ey, score)
    hx = sh[0] + dist * math.cos(a)
    hy = sh[1] + dist * math.sin(a)
    return (best[0], best[1]), (hx, hy)

def person(d, x, foot_y, s, kind, face=-1, sit=0.0, lean=0.0, walk=None,
           brow=0.0, tilt=0.0, mouth=0.0, mopen=0.0, eye=(0.0, 0.0), blink=0.0,
           hands=None, tear=0.0, hold=False, key=False):
    if kind == "tonico":
        skin, hair, shirt, pants, shoe = (176, 120, 84), (170, 170, 176), (232, 140, 52), (46, 70, 130), (34, 30, 30)
    else:
        skin, hair, shirt, pants, shoe = (196, 140, 104), (40, 28, 26), (62, 150, 96), (108, 70, 140), (50, 36, 34)

    hip_y = foot_y - lerp(340, 180, sit) * s
    # pés e joelhos
    feet = []
    for side in (-1, 1):
        if walk is not None:
            sw = math.sin(walk + (0 if side < 0 else math.pi))
            fx = x + side * 40 * s + sw * 95 * s
            fy = foot_y - max(0.0, math.cos(walk + (0 if side < 0 else math.pi))) * 36 * s
        else:
            fx = x + side * 55 * s * (1 - sit) + face * 250 * s * sit + side * 30 * s * sit
            fy = foot_y
        hx_ = x + side * 40 * s
        kx = lerp((hx_ + fx) / 2 + face * 12 * s, x + face * 230 * s + side * 22 * s, sit)
        ky = lerp((hip_y + fy) / 2, hip_y + 12 * s, sit)
        feet.append(((hx_, hip_y), (kx, ky), (fx, fy)))
    for hipp, knee, foot in feet:
        limb(d, [hipp, knee, foot], 66 * s, pants)
        d.ellipse([foot[0] - 50 * s, foot[1] - 22 * s, foot[0] + 50 * s + face * 22 * s, foot[1] + 12 * s], fill=shoe)

    # torso
    sh_y = hip_y - 340 * s * (1 - 0.08 * lean)
    sh_x = x + face * lean * 110 * s
    d.polygon([(x - 115 * s, hip_y + 10 * s), (x + 115 * s, hip_y + 10 * s),
               (sh_x + 130 * s, sh_y), (sh_x - 130 * s, sh_y)], fill=shirt)
    if kind == "tonico":
        d.polygon([(x - 100 * s, hip_y + 10 * s), (x + 100 * s, hip_y + 10 * s),
                   (sh_x + 70 * s, hip_y - 220 * s), (sh_x - 70 * s, hip_y - 220 * s)], fill=(54, 86, 160))
        limb(d, [(sh_x - 70 * s, hip_y - 220 * s), (sh_x - 95 * s, sh_y)], 22 * s, (54, 86, 160))
        limb(d, [(sh_x + 70 * s, hip_y - 220 * s), (sh_x + 95 * s, sh_y)], 22 * s, (54, 86, 160))
    else:
        d.arc([sh_x - 90 * s, sh_y - 30 * s, sh_x + 90 * s, sh_y + 150 * s], 0, 180, fill=(250, 210, 70), width=int(20 * s))

    # cabeça
    hc = (sh_x + face * lean * 30 * s, sh_y - 165 * s)
    r = 125 * s
    d.ellipse([hc[0] - 30 * s, hc[1] + 70 * s, hc[0] + 30 * s, hc[1] + 190 * s], fill=skin)  # pescoço
    # braços
    default_hand = {-1: (sh_x - 150 * s, hip_y + 20 * s), 1: (sh_x + 150 * s, hip_y + 20 * s)}
    hand_pos = {}
    for side in (-1, 1):
        shoulder = (sh_x + side * 120 * s, sh_y + 30 * s)
        target = (hands or {}).get(side) or default_hand[side]
        elbow, hand = ik(shoulder, target, 200 * s, 190 * s, out=side)
        limb(d, [shoulder, elbow], 60 * s, shirt)
        limb(d, [elbow, hand], 54 * s, skin)
        hand_pos[side] = hand
    if hold:
        nx, ny = (hand_pos[-1][0] + hand_pos[1][0]) / 2, (hand_pos[-1][1] + hand_pos[1][1]) / 2 - 20 * s
        d.rounded_rectangle([nx - 85 * s, ny - 115 * s, nx + 85 * s, ny + 115 * s], radius=int(14 * s), fill=(48, 96, 190))
        d.rectangle([nx - 85 * s, ny - 115 * s, nx - 70 * s, ny + 115 * s], fill=(30, 66, 140))
        f = ImageFont.truetype(FONT, int(30 * s))
        tw = d.textlength("DAVI", font=f)
        d.rectangle([nx - 55 * s, ny - 70 * s, nx + 55 * s, ny - 20 * s], fill=(245, 245, 240))
        d.text((nx - tw / 2, ny - 66 * s), "DAVI", font=f, fill=(30, 30, 40))
        d.line([(nx + 60 * s, ny - 130 * s), (nx + 40 * s, ny + 60 * s)], fill=(250, 210, 50), width=int(14 * s))
    for side in (-1, 1):
        hx, hy = hand_pos[side]
        d.ellipse([hx - 34 * s, hy - 34 * s, hx + 34 * s, hy + 34 * s], fill=skin)
    if key:
        hx, hy = hand_pos[-1]
        d.line([(hx - 10 * s, hy), (hx - 80 * s, hy - 14 * s)], fill=(214, 172, 60), width=int(14 * s))
        d.ellipse([hx - 108 * s, hy - 38 * s, hx - 70 * s, hy - 2 * s], outline=(214, 172, 60), width=int(10 * s))

    # cabeça (rosto)
    d.ellipse([hc[0] - r - 18 * s, hc[1] - 8 * s, hc[0] - r + 14 * s, hc[1] + 50 * s], fill=skin)
    d.ellipse([hc[0] + r - 14 * s, hc[1] - 8 * s, hc[0] + r + 18 * s, hc[1] + 50 * s], fill=skin)
    d.ellipse([hc[0] - r, hc[1] - r, hc[0] + r, hc[1] + r], fill=skin)
    if kind == "tonico":
        d.pieslice([hc[0] - r - 6 * s, hc[1] - r - 6 * s, hc[0] + r + 6 * s, hc[1] + r + 6 * s], 188, 352, fill=hair)
        d.ellipse([hc[0] - 52 * s, hc[1] + 28 * s, hc[0] + 52 * s, hc[1] + 62 * s], fill=hair)   # bigode
    else:
        d.ellipse([hc[0] - 60 * s, hc[1] - r - 70 * s, hc[0] + 60 * s, hc[1] - r + 40 * s], fill=hair)  # coque
        d.pieslice([hc[0] - r - 6 * s, hc[1] - r - 6 * s, hc[0] + r + 6 * s, hc[1] + r + 6 * s], 188, 352, fill=hair)
        d.arc([hc[0] - r - 6 * s, hc[1] - r - 6 * s, hc[0] + r + 6 * s, hc[1] + r + 6 * s], 196, 344, fill=(200, 50, 50), width=int(30 * s))
        d.ellipse([sh_x - 150 * s, sh_y - 40 * s, sh_x + 150 * s, sh_y + 20 * s], outline=(250, 210, 70), width=int(14 * s))

    # olhos
    for side in (-1, 1):
        ex, ey = hc[0] + side * 48 * s, hc[1] - 6 * s
        eh = 17 * s * (1 - blink)
        d.ellipse([ex - 25 * s, ey - eh - 4 * s, ex + 25 * s, ey + eh + 4 * s], fill=(250, 250, 250))
        if blink < 0.85:
            px, py = ex + eye[0] * 9 * s, ey + eye[1] * 8 * s
            d.ellipse([px - 12 * s, py - 12 * s, px + 12 * s, py + 12 * s], fill=(30, 24, 22))
        # sobrancelhas
        base = ey - 44 * s - brow * 24 * s
        inner = base - tilt * 20 * s
        outer = base + tilt * 12 * s
        d.line([(ex - side * 24 * s, inner), (ex + side * 30 * s, outer)], fill=(62, 48, 44), width=int(14 * s))
    d.ellipse([hc[0] - 14 * s, hc[1] + 8 * s, hc[0] + 14 * s, hc[1] + 36 * s], fill=tuple(int(c * 0.88) for c in skin))
    # boca
    my = hc[1] + 84 * s
    if mopen > 0.02:
        d.ellipse([hc[0] - 22 * s, my - 4 * s, hc[0] + 22 * s, my + 4 * s + mopen * 36 * s], fill=(80, 30, 30))
    pts = [(hc[0] + u * 38 * s, my - mouth * 20 * s * (u * u)) for u in np.linspace(-1, 1, 15)]
    d.line(pts, fill=(90, 40, 36), width=int(8 * s))
    # lágrima
    if tear > 0:
        tx, ty = hc[0] - 56 * s, hc[1] + 12 * s + tear * 95 * s
        d.ellipse([tx - 9 * s, ty - 9 * s, tx + 9 * s, ty + 15 * s], fill=(150, 205, 250, 230))
    return hand_pos


def toolbox(d, cx):
    y = GROUND
    d.rounded_rectangle([cx - 170, y - 190, cx + 170, y], radius=22, fill=(190, 60, 45))
    d.rectangle([cx - 170, y - 105, cx + 170, y - 92], fill=(120, 34, 26))
    d.arc([cx - 90, y - 270, cx + 90, y - 150], 180, 360, fill=(70, 70, 76), width=22)
    d.rectangle([cx - 24, y - 130, cx + 24, y - 80], fill=(214, 172, 60))


# ---------- cenas ----------
def cam_for(cx, z, ground_view):
    k = z / S
    top = GROUND - ground_view / k
    return (cx, top + (WH / z) / 2, z)

def shot_of(t):
    return 0 if t < 2.5 else 1 if t < 5.0 else 2 if t < 7.5 else 3

def state(t):
    """Retorna parâmetros de cena (e câmera) para o tempo t."""
    shot = shot_of(t)
    T = dict(shot=shot)
    s_t = 1.15
    if shot == 0:
        a = t / 2.5
        jig = math.sin(2 * math.pi * 7 * t) * 9 * clamp((t - 0.6) / 0.2) * (1 - seg(t, 2.0, 2.4))
        T.update(x=1400, sit=0.0, lean=0.2 + 0.2 * seg(t, 1.6, 2.5), brow=-0.3, tilt=-0.5, mouth=-0.2,
                 eye=(-1.0, 0.8), hands={-1: (1180 + jig, 2300 + jig * 0.5)}, key=True,
                 cam=cam_for(1290, lerp(1.7, 1.9, ease(a)), 1180), tear=0.0, hold=False)
    elif shot == 1:
        b = (t - 2.5) / 2.5
        glance = seg(t, 2.8, 3.1)
        T.update(x=1400, sit=0.0, lean=0.1, brow=seg(t, 3.0, 3.3) * 0.9 - seg(t, 4.0, 4.4) * 0.9,
                 tilt=seg(t, 4.0, 4.5) * 0.9, mouth=-0.2 - 0.6 * seg(t, 4.2, 4.6), mopen=0.7 * seg(t, 3.3, 3.5) * (1 - seg(t, 4.0, 4.3)),
                 eye=(-1.0 * glance, -0.3 * glance), blink=1.0 if 4.05 < t < 4.2 else 0.0,
                 hands=None, key=True, cam=(1180, 1828, lerp(2.0, 2.3, ease(b))), tear=0.0, hold=False)
    elif shot == 2:
        c = (t - 5.0) / 2.5
        sit = seg(t, 5.0, 5.8)
        T.update(x=1560, sit=sit, lean=0.3 + 0.7 * seg(t, 5.2, 6.6), brow=0.0, tilt=0.7, mouth=-0.5 - 0.3 * seg(t, 6.0, 6.8),
                 eye=(0.0, 1.0), hands=None, key=False, cam=cam_for(1500, lerp(1.8, 1.95, ease(c)), 1190),
                 tear=seg(t, 6.6, 7.5), hold=True)
    else:
        d_ = (t - 7.5) / 2.5
        T.update(x=1560, sit=1.0, lean=0.7, brow=0.9 * seg(t, 7.8, 8.2), tilt=0.7 - 0.3 * seg(t, 9.0, 9.8),
                 mouth=-0.8 + 0.9 * seg(t, 9.2, 9.9), mopen=0.5 * seg(t, 7.9, 8.1) * (1 - seg(t, 8.4, 8.8)),
                 eye=(1.0, -0.6 * seg(t, 7.8, 8.2)), hands=None, key=False, cam=(1360, 2174, lerp(1.35, 1.45, ease(d_))),
                 tear=1.0, hold=True)
    return T


def draw_frame(i, bg):
    t = i / FPS
    T = state(t)
    img = bg.copy()
    d = ImageDraw.Draw(img, "RGBA")
    toolbox(d, 1560)
    s_t = 1.15
    person(d, T["x"], GROUND, s_t, "tonico", face=-1, sit=T["sit"], lean=T["lean"], brow=T["brow"], tilt=T["tilt"],
           mouth=T["mouth"], mopen=T.get("mopen", 0.0), eye=T["eye"], blink=T.get("blink", 0.0),
           hands=T["hands"], tear=T["tear"], hold=T["hold"], key=T["key"])
    if T["shot"] == 3:
        tt = t - 7.5
        walk_phase = tt * 2 * math.pi * 1.9
        rx = lerp(2500, 2000, seg(t, 7.5, 9.0))
        crouch = seg(t, 9.0, 9.6) * 0.85
        reach = seg(t, 9.2, 9.8)
        hands = {-1: (lerp(rx - 150, 1690, reach), lerp(GROUND - 340 * 1.12 - 100, 2130, reach))}
        person(d, rx, GROUND, 1.12, "rita", face=-1, sit=crouch,
               walk=walk_phase if t < 9.0 else None, lean=0.3, brow=0.2, tilt=0.4, mouth=0.5 * seg(t, 9.0, 9.6),
               eye=(-1.0, 0.0), hands=hands)
    cx, cy, z = T["cam"]
    cw, ch = WW / z, WH / z
    x0 = clamp(cx - cw / 2, 0, WW - cw)
    y0 = clamp(cy - ch / 2, 0, WH - ch)
    frame = img.crop((int(x0), int(y0), int(x0 + cw), int(y0 + ch))).resize((W, H), Image.LANCZOS)

    # correção de cor por plano
    grade = {0: ((255, 170, 90), 0.00), 1: ((255, 170, 90), 0.00), 2: ((40, 70, 140), 0.24), 3: ((255, 150, 70), 0.10)}[T["shot"]]
    if grade[1] > 0:
        frame = Image.blend(frame, Image.new("RGB", (W, H), grade[0]), grade[1])
    # vinheta
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    rr = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
    vig = np.clip((rr - 0.55) / 0.9, 0, 1) ** 1.6 * 0.5
    arr = np.asarray(frame, dtype=np.float32) * (1 - vig[..., None])
    frame = Image.fromarray(arr.astype(np.uint8), "RGB")

    # legendas
    cues = [(0.2, 2.5, "A chave não\n[entra] mais."),
            (2.7, 5.0, "Minha oficina...\n[lacrada]?"),
            (5.2, 7.5, "Como eu pago\na [escola] do Davi?"),
            (7.7, 10.0, "Levanta, vizinho.\nTem [lugar] pra você.")]
    for a, b, txt in cues:
        if a <= t < b:
            op = clamp((t - a) / 0.2)
            frame = caption(frame, txt, op, rise=(1 - op) * 18)
    frame.save(os.path.join(sys.argv[1], f"f_{i:04d}.jpg"), quality=95)
    return i


def caption(frame, text, opacity, rise=0):
    ov = Image.new("RGBA", frame.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    f = ImageFont.truetype(FONT, 72)
    lines = text.split("\n")
    y = 1310 + rise
    for line in lines:
        words, widths = [], []
        for w in line.split(" "):
            hi = w.startswith("[")
            clean = w.replace("[", "").replace("]", "")
            words.append((clean, hi))
            widths.append(d.textlength(clean + " ", font=f))
        total = sum(widths) - d.textlength(" ", font=f)
        x = (W - total) / 2
        for (w, hi), wd in zip(words, widths):
            d.text((x, y), w, font=f, fill=(255, 214, 0, 255) if hi else (255, 255, 255, 255),
                   stroke_width=7, stroke_fill=(0, 0, 0, 255))
            x += wd
        y += 92
    if opacity < 1:
        a = ov.getchannel("A").point(lambda v: int(v * opacity))
        ov.putalpha(a)
    return Image.alpha_composite(frame.convert("RGBA"), ov).convert("RGB")


_BG = None
def worker(i):
    global _BG
    if _BG is None:
        _BG = make_bg()
    return draw_frame(i, _BG)


def audio(path):
    pad = ("aevalsrc='0.055*(sin(2*PI*110*t)+0.8*sin(2*PI*130.81*t)+0.7*sin(2*PI*164.81*t))"
           "*(0.75+0.25*sin(2*PI*0.35*t))':s=44100:d=10[pad]")
    keys = ("aevalsrc='(random(0)-0.5)*0.5*lt(mod(t,0.14),0.035)*lt(t,1.3)':s=44100:d=1.4,"
            "highpass=f=2500,adelay=600:all=1[keys]")
    steps = ("aevalsrc='sin(2*PI*85*t)*exp(-22*mod(t,0.5))*0.6*lt(t,1.7)':s=44100:d=1.8,adelay=7600:all=1[steps]")
    fc = (f"{pad};{keys};{steps};[pad][keys][steps]amix=inputs=3:normalize=0,"
          "afade=t=in:d=0.4,afade=t=out:st=9.4:d=0.6,apad,atrim=0:10,pan=stereo|c0=c0|c1=c0[a]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-filter_complex", fc, "-map", "[a]", path], check=True)


if __name__ == "__main__":
    frames_dir, out = sys.argv[1], sys.argv[2]
    os.makedirs(frames_dir, exist_ok=True)
    wav = os.path.join(frames_dir, "audio.wav")
    audio(wav)
    with Pool(4) as p:
        for _ in p.imap_unordered(worker, range(FPS * DUR), chunksize=5):
            pass
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(FPS), "-i", os.path.join(frames_dir, "f_%04d.jpg"),
                    "-i", wav, "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
                    "-r", str(FPS), "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", "-shortest", out], check=True)
    print("ok", out)
