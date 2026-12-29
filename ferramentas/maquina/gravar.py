"""Abre as malhas da máquina, grava pintura com desgaste, luz da vitrine e cantos escuros, e exporta o .glb.
Uso: python3 gravar.py <pasta> <marca> [ver | tudo] [amostras]"""
import sys, math, bpy, bmesh, numpy as np
from mathutils import Vector
PASTA, N, MODO = sys.argv[1], int(sys.argv[2]), sys.argv[3]; AM = int(sys.argv[4]) if len(sys.argv) > 4 else 48
bpy.ops.wm.open_mainfile(filepath=f"{PASTA}/maquina-{N}.blend")
cena = bpy.context.scene; o = bpy.data.objects["maquina"]; me = o.data; o.select_set(True); bpy.context.view_layer.objects.active = o
cena.tool_settings.use_uv_select_sync = False  # senão "selecionar tudo" na malha de textura pega a máquina inteira
cena.render.engine = "CYCLES"; cena.cycles.device = "CPU"; cena.cycles.samples = AM; cena.cycles.use_denoising = True
nomes = [m.name for m in me.materials]; nf = len(me.polygons)
mi = np.empty(nf, np.int32); me.polygons.foreach_get("material_index", mi); mat_de = np.array(nomes)[mi]

# ---------- malhas de textura ----------
def marcar(faces):  # o modo de edição refaz a seleção pelos vértices: marcar só as faces levaria a máquina inteira junto
    v = np.empty(len(me.loops), np.int32); me.loops.foreach_get("vertex_index", v); vs = np.zeros(len(me.vertices), bool); vs[v[np.repeat(faces, 3)]] = True
    e = np.empty(len(me.edges) * 2, np.int32); me.edges.foreach_get("vertices", e); me.vertices.foreach_set("select", vs); me.edges.foreach_set("select", vs[e.reshape(-1, 2)].all(1)); me.polygons.foreach_set("select", faces); me.update()
def projetar(faces, camada, margem):
    me.uv_layers.active = me.uv_layers[camada]
    marcar(faces)
    bpy.context.tool_settings.mesh_select_mode = (False, False, True); bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0, area_weight=0); bpy.ops.uv.select_all(action="SELECT"); bpy.ops.uv.average_islands_scale()
def escalar(camada, k):  # k por face: mais imagem onde o olho chega perto
    n = len(me.loops); uv = np.empty(n * 2, np.float32); lay = me.uv_layers[camada].data; lay.foreach_get("uv", uv); uv = uv.reshape(-1, 2) * np.repeat(k, 3)[:, None]; lay.foreach_set("uv", uv.ravel().astype(np.float32))
def empacotar(faces, margem):
    marcar(faces); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.uv.select_all(action="SELECT")
    bpy.ops.uv.pack_islands(margin=margem, margin_method="FRACTION", rotate=True, shape_method="AABB"); bpy.ops.object.mode_set(mode="OBJECT")
if MODO != "ver":
    antes = np.empty(len(me.loops) * 2, np.float32); me.uv_layers["uv0"].data.foreach_get("uv", antes)
    cen = np.empty(nf * 3, np.float32); me.polygons.foreach_get("center", cen); cen = cen.reshape(-1, 3); nor = np.empty(nf * 3, np.float32); me.polygons.foreach_get("normal", nor); nor = nor.reshape(-1, 3); z = -cen[:, 1]
    corpo = mat_de == "corpo"; projetar(corpo, "uv0", .002); bpy.ops.object.mode_set(mode="OBJECT")
    k = np.ones(nf); k[(z < .54)] = .6; k[nor[:, 1] > .8] = .12; k[nor[:, 2] < -.8] = .3
    escalar("uv0", np.where(corpo, k, 1)); empacotar(corpo, .003)
    if "uv1" not in me.uv_layers: me.uv_layers.new(name="uv1", do_init=False)
    todas = np.ones(nf, bool); projetar(todas, "uv1", 0); bpy.ops.object.mode_set(mode="OBJECT")
    k = np.ones(nf); dentro = (cen[:, 2] > .87) & (cen[:, 2] < 1.67) & (z > .55) & (cen[:, 0] > .05) & (cen[:, 0] < .94); k[dentro & (mat_de != "corpo")] = 1.9; k[(z < .54)] = .5; k[nor[:, 1] > .8] = .15; k[np.isin(mat_de, ["fresta", "led", "vidro"])] = .15
    escalar("uv1", k); empacotar(todas, .0015)
if MODO != "ver":
    agora = np.empty_like(antes); me.uv_layers["uv0"].data.foreach_get("uv", agora); resto = np.repeat(~corpo, 6); assert np.allclose(antes[resto], agora[resto]), "a malha das outras partes mudou"
me.uv_layers["uv0"].active_render = True

# ---------- materiais ----------
def img(nome, cor=True): i = bpy.data.images.load(f"{PASTA}/{nome}.png", check_existing=True); i.colorspace_settings.name = "sRGB" if cor else "Non-Color"; return i
def nos(m): return m.node_tree.nodes, m.node_tree.links
def imagem(m, nome):
    ns, ls = nos(m); t = ns.new("ShaderNodeTexImage"); t.image = img(nome); u = ns.new("ShaderNodeUVMap"); u.uv_map = "uv0"; ls.new(u.outputs[0], t.inputs[0]); return t.outputs[0]
def emite(m, cor, forca):
    b = m.node_tree.nodes["Principled BSDF"]
    if isinstance(cor, tuple): b.inputs["Emission Color"].default_value = (*cor, 1)
    else: m.node_tree.links.new(cor, b.inputs["Emission Color"])
    b.inputs["Emission Strength"].default_value = forca
M = {n: bpy.data.materials[n] for n in nomes}
for n, i in [("rotulos", "rotulos"), ("placas", f"placas-{N}"), ("letreiro", f"placas-{N}")]: M[n].node_tree.links.new(imagem(M[n], i), M[n].node_tree.nodes["Principled BSDF"].inputs["Base Color"])
emite(M["led"], (1, .98, .94), 34); emite(M["letreiro"], imagem(M["letreiro"], f"placas-{N}"), 1.6)
for n, c, f in [("botao", (.3, .75, 1), 1.2), ("esgotado", (1, .06, .02), 1.6), ("visor", (1, .1, .01), 5), ("verde", (.06, 1, .2), 4), ("toque", (.05, .4, 1), 4)]: emite(M[n], c, f)
vd = M["vidro"].node_tree.nodes["Principled BSDF"]; vd.inputs["Alpha"].default_value = .06
# pintura com desgaste, por regras: sujeira nos cantos e embaixo, escorridos, quinas gastas até o primer e ferrugem perto do chão
def desgaste(m, base):
    ns, ls = nos(m); novo = ns.new
    def mat(op, a, b=None, c=None):
        x = novo("ShaderNodeMath"); x.operation = op
        for i, v in enumerate((a, b, c)):
            if v is None: continue
            if isinstance(v, (int, float)): x.inputs[i].default_value = v
            else: ls.new(v, x.inputs[i])
        return x.outputs[0]
    faixa = lambda v, a, b: (lambda r: (r.inputs["From Min"].__setattr__("default_value", a), r.inputs["From Max"].__setattr__("default_value", b), ls.new(v, r.inputs["Value"]), r.outputs[0])[-1])(novo("ShaderNodeMapRange"))
    geo = novo("ShaderNodeNewGeometry"); sep = novo("ShaderNodeSeparateXYZ"); ls.new(geo.outputs["Position"], sep.inputs[0]); alt = sep.outputs[2]
    def ruido(esc, det=6, esticar=None):
        t = novo("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = esc; t.inputs["Detail"].default_value = det; v = novo("ShaderNodeVectorMath"); v.operation = "MULTIPLY"; v.inputs[1].default_value = esticar or (1, 1, 1); ls.new(geo.outputs["Position"], v.inputs[0]); ls.new(v.outputs[0], t.inputs["Vector"]); return t.outputs[0]
    ao = novo("ShaderNodeAmbientOcclusion"); ao.inputs["Distance"].default_value = .05; ao.samples = 16
    bv = novo("ShaderNodeBevel"); bv.inputs["Radius"].default_value = .006; bv.samples = 8; pe = novo("ShaderNodeVectorMath"); pe.operation = "DOT_PRODUCT"; ls.new(bv.outputs[0], pe.inputs[0]); ls.new(geo.outputs["True Normal"], pe.inputs[1])
    fora = faixa(ao.outputs["AO"], .8, .97)                                                          # só quina para fora
    quina = mat("MULTIPLY", mat("MULTIPLY", faixa(pe.outputs["Value"], .995, .93), fora), faixa(ruido(38, 8), .56, .62))
    canto = mat("MULTIPLY", faixa(ao.outputs["AO"], .85, .3), faixa(ruido(9), .3, .65))
    escorre = mat("MULTIPLY", faixa(ruido(16, 5, (3.2, 3.2, .10)), .54, .78), .30)
    chao = mat("MULTIPLY", faixa(alt, .50, .09), faixa(ruido(7), .25, .75)); manchas = mat("MULTIPLY", faixa(ruido(3.2, 8), .52, .8), .16)
    suj = mat("MINIMUM", mat("ADD", mat("ADD", mat("MULTIPLY", canto, .55), escorre), mat("ADD", mat("MULTIPLY", chao, .5), manchas)), .72)
    ferr = mat("MULTIPLY", faixa(alt, .22, .09), faixa(ruido(30, 9), .55, .63))
    def mistura(f, a, b):
        x = novo("ShaderNodeMix"); x.data_type = "RGBA"; ls.new(f, x.inputs[0])
        for i, v in ((6, a), (7, b)):
            if isinstance(v, tuple): x.inputs[i].default_value = (*v, 1)
            else: ls.new(v, x.inputs[i])
        return x.outputs[2]
    cor = mistura(suj, base, (.085, .070, .052)); cor = mistura(quina, cor, (.30, .30, .29)); cor = mistura(ferr, cor, (.16, .055, .018))
    rug = mat("ADD", .27, mat("ADD", mat("MULTIPLY", suj, .55), mat("ADD", mat("MULTIPLY", ferr, .4), mat("MULTIPLY", ruido(5, 3), .10))))
    b = ns["Principled BSDF"]; ls.new(cor, b.inputs["Base Color"]); ls.new(rug, b.inputs["Roughness"]); return cor, rug
rgb = M["corpo"].node_tree.nodes.new("ShaderNodeRGB"); rgb.outputs[0].default_value = M["corpo"].node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value
if MODO == "malha": sys.exit()
SAIDAS = {"corpo": desgaste(M["corpo"], rgb.outputs[0]), "painel": desgaste(M["painel"], imagem(M["painel"], f"painel-{N}"))}
w = bpy.data.worlds.new("w"); cena.world = w; w.use_nodes = True; fundo = w.node_tree.nodes["Background"]

if MODO == "ver":
    fundo.inputs[0].default_value = (.35, .4, .5, 1); fundo.inputs[1].default_value = .5
    s = bpy.data.lights.new("s", "SUN"); s.energy = 1.5; s.angle = .1; so = bpy.data.objects.new("s", s); so.rotation_euler = (.8, .2, .5); cena.collection.objects.link(so)
    bpy.ops.mesh.primitive_plane_add(size=12); cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); cena.collection.objects.link(cam); cena.camera = cam; cena.view_settings.view_transform = "AgX"
    cena.render.resolution_x, cena.render.resolution_y = 800, 1000
    for n, (p, a, f) in {"inteira": ((1.7, -3.6, 1.35), (.5, -.4, .92), 42), "painel": ((1.0, -1.5, .75), (.72, -.7, .58), 45), "vitrine": ((.25, -1.45, 1.35), (.35, -.7, 1.28), 45)}.items():
        cam.location = p; cam.rotation_euler = (Vector(a) - Vector(p)).to_track_quat("-Z", "Y").to_euler(); cam.data.lens = f; cena.render.filepath = f"{PASTA}/ver-{N}-{n}.png"; bpy.ops.render.render(write_still=True)
    sys.exit()

# ---------- gravações ----------
def alvo(imagem_, mats):
    for m in M.values():
        ns = m.node_tree.nodes; t = ns.get("ALVO") or ns.new("ShaderNodeTexImage"); t.name = "ALVO"; t.image = imagem_ if m.name in mats else LIXO
        for x in ns: x.select = False
        t.select = True; ns.active = t
LIXO = bpy.data.images.new("lixo", 8, 8)
def pixels(i): a = np.empty(i.size[0] * i.size[1] * 4, np.float32); i.pixels.foreach_get(a); return a.reshape(i.size[1], i.size[0], 4)[::-1]
cena.render.bake.margin = 6; cena.render.bake.use_clear = True; res = {}
def gravar(nome, lado, mats, camada, tipo, **k):
    i = bpy.data.images.new(nome, *lado, float_buffer=True, alpha=False); i.colorspace_settings.name = "Non-Color"; alvo(i, mats); me.uv_layers.active = me.uv_layers[camada]; bpy.ops.object.bake(type=tipo, uv_layer=camada, **k); return pixels(i)[..., :3].copy()
fundo.inputs[1].default_value = 0; dados = {}
# luz da própria máquina (barras de luz, letreiro, botões) e cantos escuros, na segunda malha
# (o desgaste sai do caminho aqui: ele mede cantos em cada rebatida e deixa a gravação lentíssima)
def pintura(ligada):
    for n in ("corpo", "painel"):
        ns, ls = nos(M[n]); b = ns["Principled BSDF"]
        for e, s in zip(("Base Color", "Roughness"), SAIDAS[n]):
            if ligada: ls.new(s, b.inputs[e])
            elif e == "Base Color" and n == "corpo": ls.new(rgb.outputs[0], b.inputs[e])
            elif e == "Base Color": ls.new(next(x for x in ns if x.type == "TEX_IMAGE" and x.name != "ALVO").outputs[0], b.inputs[e])
            else: [ls.remove(l) for l in list(b.inputs[e].links)]
import time; t0 = time.time(); passo = lambda q: print(f"[{time.time() - t0:.0f}s] {q}", flush=True)
pintura(False); cena.cycles.max_bounces = 4; cena.cycles.caustics_reflective = cena.cycles.caustics_refractive = False; cena.cycles.sample_clamp_indirect = 4; dados["luz"] = gravar("luz", (1536, 1536), nomes, "uv1", "DIFFUSE", pass_filter={"DIRECT", "INDIRECT"})
w.light_settings.distance = .35; passo("luz"); cena.cycles.samples = 32; dados["ao"] = gravar("ao", (1536, 1536), nomes, "uv1", "AO")[..., 0]; passo("cantos")
# pintura: cor e brilho saem por emissão, sem luz nenhuma
cena.cycles.samples = 8
for n, lado in [("corpo", (2048, 2048)), ("painel", (1536, 1254))]:
    ns, ls = nos(M[n]); em = ns.new("ShaderNodeEmission"); saida = next(x for x in ns if x.type == "OUTPUT_MATERIAL")
    for q, s in zip(("cor", "rug"), SAIDAS[n]): ls.new(s, em.inputs[0]); ls.new(em.outputs[0], saida.inputs[0]); dados[f"{n}_{q}"] = gravar(n + q, lado if q == "cor" else (1024, 1024), [n], "uv0", "EMIT")
passo("pintura")
np.savez(f"{PASTA}/gravado-{N}.npz", **dados)
me.uv_layers.active = me.uv_layers["uv0"]
bpy.ops.export_scene.gltf(filepath=f"{PASTA}/bruto-{N}.glb", export_format="GLB", use_selection=True, export_materials="VIEWPORT", export_normals=True, export_texcoords=True, export_yup=True)
