"""Couro (relevo) e cantos escuros da OM-2, e o .glb. Uso: python3 gravar.py <pasta> [amostras]   ->  bruto.glb, couro.png, ao.png"""
import sys, math, bpy, numpy as np
from PIL import Image
P = sys.argv[1]; AM = int(sys.argv[2]) if len(sys.argv) > 2 else 64; LADO = 1024

# ---------- couro sintético: pedrinhas irregulares com sulcos, num quadro que se repete ----------
def couro(n=512, cel=26):
    g = np.random.default_rng(1975); k = 2 * np.pi / n; yy, xx = np.mgrid[0:n, 0:n].astype(np.float32)
    def onda(f, a): return sum(a * np.sin(k * (xx * g.integers(-f, f + 1) + yy * g.integers(-f, f + 1)) + g.uniform(0, 6.28)) for _ in range(7))
    u, v = xx + onda(5, 1.6) + onda(14, .7), yy + onda(5, 1.6) + onda(14, .7); s = n / cel; pj = g.uniform(.05, .95, (cel, cel, 2)); alt = g.uniform(.65, 1, (cel, cel)); d1 = np.full((n, n), 9.); d2 = d1.copy(); qual = np.zeros((n, n))
    cx, cy = np.floor(u / s).astype(int), np.floor(v / s).astype(int)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            i, j = cx + dx, cy + dy; p = pj[j % cel, i % cel]; d = np.hypot((u / s - i - p[..., 0]) * .82, v / s - j - p[..., 1]); novo = d < d1; d2 = np.where(novo, d1, np.minimum(d2, d)); qual = np.where(novo, alt[j % cel, i % cel], qual); d1 = np.where(novo, d, d1)
    h = np.clip((d2 - d1) / .34, 0, 1); h = (1 - (1 - h) ** 2) * qual + .05 * g.standard_normal((n, n))
    for _ in range(2): h = (h * 4 + np.roll(h, 1, 0) + np.roll(h, -1, 0) + np.roll(h, 1, 1) + np.roll(h, -1, 1)) / 8
    dx, dy = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * 2.1, (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * 2.1; m = np.sqrt(dx * dx + dy * dy + 1)
    Image.fromarray((np.dstack([-dx / m, dy / m, 1 / m]) * 127.5 + 127.5).round().astype(np.uint8)).save(f"{P}/couro.png")
couro()

bpy.ops.wm.open_mainfile(filepath=f"{P}/om2.blend"); c = bpy.context.scene; ts = c.tool_settings; ts.use_uv_select_sync = False
c.render.engine = "CYCLES"; c.cycles.samples = AM; c.cycles.use_denoising = False
CHATOS = {"gravado", "tinta", "branco", "vermelho", "azul", "laranja", "verde", "amarelo", "vidro", "elemento", "ocular"}
img = bpy.data.images.new("ao", LADO, LADO, float_buffer=True); img.colorspace_settings.name = "Non-Color"
obs = [bpy.data.objects["camera"], bpy.data.objects["sapata"]]
for o in obs:
    me = o.data; me.uv_layers.new(name="uv1", do_init=False); me.uv_layers.active = me.uv_layers["uv1"]
    for m in me.materials: ns = m.node_tree.nodes; t = ns.new("ShaderNodeTexImage") if "ao" not in ns else ns["ao"]; t.name = "ao"; t.image = img; ns.active = t
def cheios(o): nm = np.array([m.name in CHATOS for m in o.data.materials]); mi = np.empty(len(o.data.polygons), np.int32); o.data.polygons.foreach_get("material_index", mi); return ~nm[mi]
def marcar(o, faces):
    me = o.data; v = np.empty(len(me.loops), np.int32); me.loops.foreach_get("vertex_index", v); vs = np.zeros(len(me.vertices), bool); vs[v[np.repeat(faces, 3)]] = True
    e = np.empty(len(me.edges) * 2, np.int32); me.edges.foreach_get("vertices", e); me.vertices.foreach_set("select", vs); me.edges.foreach_set("select", vs[e.reshape(-1, 2)].all(1)); me.polygons.foreach_set("select", faces); me.update()
for o in bpy.data.objects: o.select_set(o in obs)
bpy.context.view_layer.objects.active = obs[0]
for o in obs: marcar(o, cheios(o))
ts.mesh_select_mode = (False, False, True); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0); bpy.ops.uv.select_all(action="SELECT"); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(margin=.0018, margin_method="FRACTION", rotate=True, shape_method="AABB"); bpy.ops.object.mode_set(mode="OBJECT")
for o in obs:  # letras e vidros não têm canto escuro: apontam para um ponto claro, no canto da imagem
    uv = np.empty(len(o.data.loops) * 2, np.float32); lay = o.data.uv_layers["uv1"].data; lay.foreach_get("uv", uv); uv = uv.reshape(-1, 2) * .995 + .004; uv[np.repeat(~cheios(o), 3)] = .0008; lay.foreach_set("uv", uv.ravel())
MODO = dict(type="AO", margin=3, use_clear=False); w = bpy.data.worlds.new("w"); c.world = w; w.light_settings.distance = 14
sap = obs[1]; sap.hide_render = True                                     # a sapata é opcional: não pode deixar sombra na câmera
for o, some in ((obs[0], sap), (sap, None)):
    for x in obs: x.select_set(x is o); x.hide_render = x is some
    bpy.context.view_layer.objects.active = o; bpy.ops.object.bake(**MODO)
a = np.array(img.pixels[:], np.float32).reshape(LADO, LADO, 4)[::-1, :, 0]; usado = a > 0
from scipy.ndimage import distance_transform_edt, gaussian_filter
y, x = distance_transform_edt(~usado, return_distances=False, return_indices=True); a = a[y, x]; a = gaussian_filter(a, .6); a = .12 + .88 * np.clip(a, 0, 1) ** .9; a[-4:, :4] = 1
Image.fromarray((a * 255).astype(np.uint8)).save(f"{P}/ao.png"); print("ao médio", a.mean())
for x in obs: x.hide_render = False; x.select_set(True); [m.node_tree.nodes.remove(m.node_tree.nodes["ao"]) for m in x.data.materials if "ao" in m.node_tree.nodes]; x.data.transform(__import__("mathutils").Matrix.Scale(.001, 4)); x.data.uv_layers.active = x.data.uv_layers["uv0"]
bpy.ops.export_scene.gltf(filepath=f"{P}/bruto.glb", export_format="GLB", export_yup=False, use_selection=True, export_tangents=False, export_animations=False)
