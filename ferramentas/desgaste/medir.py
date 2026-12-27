"""Mede uma câmera do jogo e grava o "mapa de uso" dela: vermelho = quina para fora (onde a tinta gasta), verde = canto fundo
(onde a sujeira junta), azul = vidro da lente. Uma imagem por material, na malha de textura que o modelo já tem.
Antes: npx @gltf-transform/cli copy jogo/modelos/f1.glb <pasta>/a.gltf   (abre a compressão)
Uso: python3 medir.py <pasta> <saída> <prefixo> <material do vidro> <u,v,raio do vidro na textura>"""
import sys, math, bpy, numpy as np
from PIL import Image
PASTA, SAIDA, NOME, MV, DISCO = sys.argv[1:6]; du, dv, dr = map(float, DISCO.split(",")); LADO = 1024
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f"{PASTA}/a.gltf")
c = bpy.context.scene; c.render.engine = "CYCLES"; c.cycles.device = "CPU"; c.cycles.samples = 24; c.render.bake.margin = 8
o = next(x for x in bpy.data.objects if x.type == "MESH"); bpy.context.view_layer.objects.active = o; o.select_set(True)
larg = max(o.dimensions)
for i, m in enumerate(o.data.materials): m.name = m.name if len(o.data.materials) > 1 else 'tudo'   # o Meshy entrega um material só, sem nome
alvos = {}
for m in o.data.materials:
    ns, ls = m.node_tree.nodes, m.node_tree.links; ns.clear(); n = ns.new
    g = n("ShaderNodeNewGeometry"); b = n("ShaderNodeBevel"); b.samples = 16; b.inputs["Radius"].default_value = larg * .011
    d = n("ShaderNodeVectorMath"); d.operation = "DOT_PRODUCT"; ls.new(b.outputs[0], d.inputs[0]); ls.new(g.outputs["Normal"], d.inputs[1])
    fora = n("ShaderNodeAmbientOcclusion"); fora.samples = 16; fora.inside = True; fora.inputs["Distance"].default_value = larg * .02      # por dentro: só a quina para fora fecha pouco
    canto = n("ShaderNodeAmbientOcclusion"); canto.samples = 16; canto.inputs["Distance"].default_value = larg * .035
    def faixa(v, a, z): r = n("ShaderNodeMapRange"); r.inputs["From Min"].default_value = a; r.inputs["From Max"].default_value = z; ls.new(v, r.inputs["Value"]); return r.outputs[0]
    x = n("ShaderNodeMath"); x.operation = "MULTIPLY"; ls.new(faixa(d.outputs["Value"], .9995, .86), x.inputs[0]); ls.new(faixa(canto.outputs["AO"], .55, .9), x.inputs[1])
    j = n("ShaderNodeCombineColor"); ls.new(x.outputs[0], j.inputs[0]); ls.new(faixa(canto.outputs["AO"], .95, .25), j.inputs[1])
    e = n("ShaderNodeEmission"); ls.new(j.outputs[0], e.inputs[0]); s = n("ShaderNodeOutputMaterial"); ls.new(e.outputs[0], s.inputs[0])
    i = alvos[m.name] = bpy.data.images.new(m.name, LADO, LADO, float_buffer=True); i.colorspace_settings.name = "Non-Color"; t = n("ShaderNodeTexImage"); t.image = i; ns.active = t
bpy.ops.object.bake(type="EMIT")
for m, i in alvos.items():
    a = np.empty(LADO * LADO * 4, np.float32); i.pixels.foreach_get(a); a = a.reshape(LADO, LADO, 4)[::-1, :, :3].clip(0, 1); a[..., 2] = 0
    if m == MV: y, x = np.mgrid[0:LADO, 0:LADO] / LADO; a[..., 2] = np.hypot(x - du, y - dv) < dr
    Image.fromarray((a * 255 + .5).astype("u1")).save(f"{SAIDA}/{NOME}-{m}.webp", quality=88, method=6)
