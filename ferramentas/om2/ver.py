"""Fotos do modelo com as câmeras achadas em medir.py, para pôr ao lado das fotos de referência. Uso: python3 ver.py <pasta> <vistas 1234lk> [amostras]"""
import sys, math, bpy, numpy as np
from mathutils import Vector, Matrix
from scipy.spatial.transform import Rotation as R
P, V = sys.argv[1], sys.argv[2]; AM = int(sys.argv[3]) if len(sys.argv) > 3 else 24; PC = int(sys.argv[4]) if len(sys.argv) > 4 else 100
bpy.ops.wm.open_mainfile(filepath=f"{P}/om2.blend"); c = bpy.context.scene; c.render.engine = "CYCLES"; c.cycles.samples = AM; c.cycles.use_denoising = False
try: c.cycles.use_denoising = True
except Exception: pass
w = bpy.data.worlds.new("w"); c.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.9, .92, .95, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .75
def luz(p, a, tam, f): l = bpy.data.lights.new("l", "AREA"); l.size = tam; l.energy = f; o = bpy.data.objects.new("l", l); c.collection.objects.link(o); o.location = p; o.visible_camera = False; o.rotation_euler = (Vector(a) - Vector(p)).to_track_quat("-Z", "Y").to_euler()
luz((-250, 350, 250), (0, 30, 20), 260, 2.2e6); luz((350, 200, 100), (0, 30, 20), 200, 1e6); luz((0, 250, -350), (0, 30, 20), 260, 1.4e6)
cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); c.collection.objects.link(cam); c.camera = cam; cam.data.clip_end = 5000; cam.data.clip_start = 1; c.render.resolution_x, c.render.resolution_y = 1400, 932; c.render.resolution_percentage = PC; c.view_settings.view_transform = "AgX"
q = dict(np.load(f"{P}/poses.npz")); S = bpy.data.objects.get("sapata")
for v in V:
    if v in q:
        r = R.from_rotvec(q[v][:3]).inv().as_matrix(); t = Vector(r @ -np.array([q[v][3], q[v][4], -q[v][5]])) + Vector((0, 35, 20)); M = Matrix(r.tolist()).to_4x4(); M.translation = t; cam.matrix_world = M
        cam.data.sensor_width = 36; cam.data.lens = q[v][6] * 1000 / 1400 * 36; S.hide_render = False
    else:
        de, para, le = {"l": ((-60, 190, 300), (4, 45, 45), 85), "k": ((150, 160, 300), (0, 38, 25), 70), "f": ((4, 42, 620), (0, 42, 25), 105), "t": ((60, 330, -260), (0, 50, 15), 85)}[v]
        cam.location = de; cam.rotation_euler = (Vector(para) - Vector(de)).to_track_quat("-Z", "Y").to_euler(); cam.data.lens = le; S.hide_render = True
    c.render.filepath = f"{P}/v-{v}.png"; bpy.ops.render.render(write_still=True)
