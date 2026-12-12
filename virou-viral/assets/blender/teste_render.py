"""Cena de teste 3D (Blender 4.0, Cycles em CPU): close expressivo, luz quente, fundo desfocado.

Uso: blender -b -P teste_render.py -- <saida.png> <largura> <altura> <amostras>
Personagem e cenário originais, feitos de primitivas (sem assets de terceiros).
"""
import math
import random
import sys
import time

import bpy
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1:]
OUT, RX, RY, SAMPLES = args[0], int(args[1]), int(args[2]), int(args[3])
ENGINE = args[4] if len(args) > 4 else "CYCLES"   # CYCLES ou EEVEE
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

# ---------- materiais ----------
def mat(name, color, rough=0.5, sss=0.0, emit=0.0, metal=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if sss > 0:
        b.inputs["Subsurface Weight"].default_value = sss
        b.inputs["Subsurface Radius"].default_value = (1.0, 0.35, 0.2)
        b.inputs["Subsurface Scale"].default_value = 0.05
    if emit > 0:
        b.inputs["Emission Color"].default_value = (*color, 1)
        b.inputs["Emission Strength"].default_value = emit
    return m

SKIN = mat("pele", (0.62, 0.36, 0.24), 0.45, sss=0.35)
SKIN2 = mat("bochecha", (0.72, 0.30, 0.22), 0.5, sss=0.3)
WHITE = mat("olho", (0.95, 0.95, 0.93), 0.15)
IRIS = mat("iris", (0.16, 0.08, 0.04), 0.2)
BLACK = mat("preto", (0.01, 0.01, 0.01), 0.25)
HAIR = mat("cabelo", (0.05, 0.025, 0.015), 0.4)
SHIRT = mat("camisa", (0.02, 0.02, 0.025), 0.7)
WALL = mat("parede", (0.55, 0.24, 0.12), 0.8)
SHELF = mat("prateleira", (0.35, 0.12, 0.08), 0.6)

def finish(o, m, smooth=True):
    o.data.materials.append(m)
    if smooth:
        for p in o.data.polygons:
            p.use_smooth = True
    return o

def sphere(loc, r, m, scale=(1, 1, 1), seg=40, rings=20):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=seg, ring_count=rings)
    o = bpy.context.object
    o.scale = scale
    return finish(o, m)

def cyl(loc, r, h, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=loc, rotation=rot, vertices=32)
    return finish(bpy.context.object, m)

# ---------- personagem (original) ----------
HC = Vector((0, 0, 1.7))
head = sphere(HC, 0.34, SKIN, scale=(1, 0.95, 1.08), seg=64, rings=32)
for sx in (-1, 1):
    sphere((sx * 0.335, 0.0, 1.69), 0.06, SKIN, scale=(0.5, 0.8, 1.0))                 # orelhas
    sphere((sx * 0.205, -0.255, 1.635), 0.07, SKIN2, scale=(1, 0.3, 0.8))                # bochechas coradas
    ex = sx * 0.12
    sphere((ex, -0.265, 1.745), 0.088, WHITE)                                            # olho
    sphere((ex + sx * 0.004, -0.325, 1.74), 0.05, IRIS)                                  # íris
    sphere((ex + sx * 0.004, -0.362, 1.74), 0.028, BLACK)                                # pupila
    sphere((ex + sx * 0.012 + 0.012, -0.372, 1.757), 0.012, mat("brilho", (1, 1, 1), 0.1, emit=6.0))
    # sobrancelha: inclinação interna para cima (aflição)
    brow = cyl((ex, -0.292, 1.865), 0.013, 0.13, HAIR, rot=(math.radians(90), math.radians(-sx * 18), 0))
    brow.rotation_euler = (math.radians(90), 0, math.radians(sx * 16))
    brow.location = (ex, -0.296, 1.86 + 0.012)
sphere((0, -0.318, 1.685), 0.046, SKIN, scale=(1, 0.9, 1.1))                             # nariz

# boca: curva fina (aflita: cantos para baixo)
cu = bpy.data.curves.new("boca", "CURVE")
cu.dimensions = "3D"
cu.bevel_depth = 0.007
sp = cu.splines.new("POLY")
sp.points.add(14)
for i in range(15):
    u = -1 + i / 7
    sp.points[i].co = (u * 0.085, -0.3, 1.585 + 0.022 * (1 - u * u) * 1.0 - 0.0, 1)
ob = bpy.data.objects.new("boca", cu)
bpy.context.collection.objects.link(ob)
ob.data.materials.append(mat("boca", (0.35, 0.08, 0.07), 0.4))

# cabelo cacheado: muitas esferas pequenas na parte de cima
for _ in range(110):
    th = random.uniform(0, 2 * math.pi)
    ph = random.uniform(0.15, 1.25)             # elevação a partir do topo
    dirv = Vector((math.sin(ph) * math.cos(th), math.sin(ph) * math.sin(th) * 0.95, math.cos(ph) * 1.08))
    if dirv.y < -0.35 and dirv.z < 0.75:        # mantém a testa livre
        continue
    p = HC + dirv * 0.36
    sphere(tuple(p), random.uniform(0.055, 0.085), HAIR, seg=16, rings=8)

# óculos
for sx in (-1, 1):
    bpy.ops.mesh.primitive_torus_add(location=(sx * 0.12, -0.325, 1.745), major_radius=0.105, minor_radius=0.008,
                                     rotation=(math.radians(90), 0, 0), major_segments=48, minor_segments=8)
    finish(bpy.context.object, BLACK)
cyl((0, -0.325, 1.76), 0.006, 0.05, BLACK, rot=(0, math.radians(90), 0))

# corpo
sphere((0, 0.0, 1.32), 0.1, SKIN, scale=(1, 1, 1.4))                                      # pescoço
torso = sphere((0, 0.02, 0.95), 0.34, SHIRT, scale=(1.15, 0.6, 1.5), seg=48, rings=24)
for sx in (-1, 1):
    sphere((sx * 0.43, 0.02, 1.18), 0.13, SHIRT, scale=(1, 1, 1))                          # ombros
    cyl((sx * 0.47, 0.0, 0.85), 0.085, 0.55, SHIRT)

# ---------- cenário (fundo desfocado) ----------
bpy.ops.mesh.primitive_plane_add(size=14, location=(0, 2.4, 1.5), rotation=(math.radians(90), 0, 0))
finish(bpy.context.object, WALL, smooth=False)
bpy.ops.mesh.primitive_plane_add(size=14, location=(0, 0, 0))
finish(bpy.context.object, mat("chao", (0.30, 0.22, 0.18), 0.35), smooth=False)
for i in range(18):                                                                       # prateleiras coloridas
    x = -3.2 + i * 0.38
    h = random.uniform(0.8, 2.6)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, 1.9, h / 2))
    o = bpy.context.object
    o.scale = (0.3, 0.3, h)
    finish(o, mat(f"p{i}", (random.uniform(.2, .9), random.uniform(.1, .6), random.uniform(.05, .5)), 0.6), smooth=False)
for _ in range(40):                                                                       # luzes de fundo (bokeh)
    c = random.choice([(1, .75, .35), (1, .55, .2), (.9, .9, 1), (1, .35, .25)])
    sphere((random.uniform(-3, 3), 1.6, random.uniform(0.6, 3.4)), random.uniform(0.04, 0.1),
           mat("luz", c, 0.2, emit=18.0), seg=12, rings=6)

# ---------- luz ----------
def area(name, loc, energy, size, color, target=HC):
    ld = bpy.data.lights.new(name, "AREA")
    ld.energy, ld.size, ld.color = energy, size, color
    o = bpy.data.objects.new(name, ld)
    bpy.context.collection.objects.link(o)
    o.location = loc
    t = o.constraints.new("TRACK_TO")
    empty = bpy.data.objects.new(name + "_alvo", None)
    empty.location = target
    bpy.context.collection.objects.link(empty)
    t.target, t.track_axis, t.up_axis = empty, "TRACK_NEGATIVE_Z", "UP_Y"
    return o

area("principal", (-1.6, -2.4, 2.8), 450, 2.0, (1.0, 0.82, 0.62))
area("recorte", (1.8, 1.6, 2.6), 380, 1.2, (1.0, 0.65, 0.35))
area("preenchimento", (1.6, -2.2, 1.3), 120, 2.5, (0.75, 0.82, 1.0))
sc.world = bpy.data.worlds.new("mundo")
sc.world.use_nodes = True
sc.world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.08, 0.05, 0.04, 1)
sc.world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.4

# ---------- câmera (close com profundidade de campo rasa) ----------
cd = bpy.data.cameras.new("cam")
cd.lens = 85
cd.dof.use_dof = True
cd.dof.focus_distance = 3.0
cd.dof.aperture_fstop = 1.6
cam = bpy.data.objects.new("cam", cd)
bpy.context.collection.objects.link(cam)
cam.location = (0.35, -3.0, 1.72)
tgt = bpy.data.objects.new("cam_alvo", None)
tgt.location = (0, 0, 1.7)
bpy.context.collection.objects.link(tgt)
tr = cam.constraints.new("TRACK_TO")
tr.target, tr.track_axis, tr.up_axis = tgt, "TRACK_NEGATIVE_Z", "UP_Y"
sc.camera = cam
cd.dof.focus_object = head

# ---------- render ----------
sc.render.engine = "CYCLES" if ENGINE == "CYCLES" else "BLENDER_EEVEE"
sc.cycles.device = "CPU"
if ENGINE != "CYCLES":
    sc.eevee.taa_render_samples = SAMPLES
    sc.eevee.use_gtao = True
    sc.eevee.use_ssr = True
    sc.eevee.use_soft_shadows = True
sc.cycles.samples = SAMPLES
sc.cycles.use_adaptive_sampling = True
HAS_OIDN = bool(getattr(bpy.app.build_options, "openimagedenoise", False))
sc.cycles.use_denoising = HAS_OIDN
if HAS_OIDN:
    sc.cycles.denoiser = "OPENIMAGEDENOISE"
print("OIDN_DISPONIVEL=", HAS_OIDN)
sc.cycles.max_bounces = 4
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = RX, RY, 100
sc.view_settings.view_transform = "Filmic"
sc.view_settings.look = "Medium High Contrast"
sc.render.image_settings.file_format = "PNG"
sc.render.filepath = OUT
sc.render.threads_mode = "AUTO"

t0 = time.time()
bpy.ops.render.render(write_still=True)
print(f"TEMPO_RENDER_S={time.time() - t0:.1f} RES={RX}x{RY} AMOSTRAS={SAMPLES}")

# Medição de regime: renderiza mais quadros (câmera deslocada) e informa a média por quadro.
import os
EXTRA = int(os.environ.get("EXTRA_FRAMES", "0"))
if EXTRA:
    t1 = time.time()
    for k in range(EXTRA):
        cam.location.x += 0.02
        sc.render.filepath = OUT.replace(".png", f"_x{k}.png")
        bpy.ops.render.render(write_still=True)
    print(f"TEMPO_POR_QUADRO_REGIME_S={(time.time() - t1) / EXTRA:.1f}")
