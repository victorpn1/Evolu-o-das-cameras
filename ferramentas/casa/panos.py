# Os panos da casa caem de verdade: o Blender simula o edredom jogado para o pé da cama, a coberta do kotatsu e o cachecol no banco.
# Uso: pip install bpy; python3 ferramentas/casa/panos.py <pasta> [edredom|coberta|cachecol]; depois, para cada .glb:
#   npx @gltf-transform/cli meshopt <pasta>/edredom.glb jogo/modelos/casa/edredom.glb --level medium
# As medidas são as da casa (jogo/apartamento.js e objetos3d.js). Mudou o móvel de lugar ou de tamanho, refaça o pano.
import bpy, math, sys, random
from mathutils import Vector, noise
SAIDA = sys.argv[1]; SO = sys.argv[2:] or ["edredom", "coberta", "cachecol"]
b = lambda x, y, z: Vector((x, -z, y))

def limpo():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def duro(x0, x1, y0, y1, z0, z1, atrito=18, redondo=.02):
    me = bpy.data.meshes.new("d"); X = [(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1), (x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1)]
    me.from_pydata([b(*p) for p in X], [], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]); o = bpy.data.objects.new("d", me); bpy.context.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o; bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode="OBJECT")
    if redondo: m = o.modifiers.new("r", "BEVEL"); m.width = redondo; m.segments = 3
    o.modifiers.new("c", "COLLISION"); o.collision.thickness_outer = .012; o.collision.cloth_friction = atrito; return o
def pano(nome, nx, ny, forma, uv, dentro=None, massa=.4, dobra=2, quadros=70, grosso=.012, estica=20, preso=None, liso=2):
    if nome not in SO: return
    P = [forma(i / nx, j / ny) for j in range(ny + 1) for i in range(nx + 1)]; Q = [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx) if not dentro or dentro((i + .5) / nx, (j + .5) / ny)]
    me = bpy.data.meshes.new(nome); me.from_pydata([b(*p) for p in P], [], Q); camada = me.uv_layers.new(name="UVMap")
    for l in me.loops: k = l.vertex_index; camada.data[l.index].uv = uv(k % (nx + 1) / nx, k // (nx + 1) / ny)
    o = bpy.data.objects.new(nome, me); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active = o; bpy.ops.object.select_all(action="DESELECT"); o.select_set(True)
    if dentro: bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.mesh.delete_loose(); bpy.ops.object.mode_set(mode="OBJECT")
    c = o.modifiers.new("Cloth", "CLOTH"); s = c.settings; s.quality = 7; s.mass = massa; s.tension_stiffness = s.compression_stiffness = estica; s.shear_stiffness = 8; s.bending_stiffness = dobra; s.air_damping = 2
    if preso: # o que tem peso em cima (o tampo da mesa) ou já assentou não escorrega
        o.vertex_groups.new(name="preso").add([v.index for v in me.vertices if preso(v.co.x, -v.co.y)], 1, "REPLACE"); s.vertex_group_mass = "preso"
    k = c.collision_settings; k.collision_quality = 3; k.distance_min = .008; k.use_self_collision = True; k.self_distance_min = .012; k.self_friction = 10
    cena = bpy.context.scene; cena.frame_end = quadros; c.point_cache.frame_end = quadros
    for f in range(1, quadros + 1): cena.frame_set(f)
    
    if grosso: g = o.modifiers.new("Grosso", "SOLIDIFY"); g.thickness = grosso; g.offset = 0
    r = o.modifiers.new("Liso", "SMOOTH"); r.iterations = liso; r.factor = .5
    dep = bpy.context.evaluated_depsgraph_get(); final = bpy.data.meshes.new_from_object(o.evaluated_get(dep)); final.shade_smooth(); f = bpy.data.objects.new(nome, final); bpy.context.collection.objects.link(f)
    ys = [v.co.z for v in final.vertices]; xs = [v.co.x for v in final.vertices]; zs = [-v.co.y for v in final.vertices]; print("==", nome, len(final.polygons) * 2, "tri; x", round(min(xs), 2), round(max(xs), 2), "y", round(min(ys), 2), round(max(ys), 2), "z", round(min(zs), 2), round(max(zs), 2), flush=True)
    bpy.ops.object.select_all(action="DESELECT"); f.select_set(True); bpy.context.view_layer.objects.active = f
    bpy.ops.export_scene.gltf(filepath=f"{SAIDA}/{nome}.glb", use_selection=True, export_materials="NONE", export_yup=True, export_animations=False)

# edredom: quem saiu da cama às pressas o jogou para o pé e para fora, do lado da sala
if "edredom" in SO:
    limpo(); duro(-6, 6, -.4, 0, -4, 5, redondo=0); duro(-2.5, -.66, 0, .535, 2.16, 3.16, redondo=.04); duro(-.675, -.63, 0, .72, 2.08, 3.24, redondo=.015); duro(-6, 6, -.4, 2, 3.25, 3.6, redondo=0)
    def f(u, v):
        x = (u - .5) * 1.02; z = (v - .5) * 1.5; a = .22; onda = math.sin(u * 15 + v * 3) * .05 + noise.noise(Vector((u * 3, v * 3, 1))) * .06
        return (-1.18 + x * math.cos(a) - z * math.sin(a), .66 + onda, 2.45 + x * math.sin(a) + z * math.cos(a) * .93)
    pano("edredom", 60, 54, f, lambda u, v: (u * 1.5, v * 1.5), massa=.7, dobra=22, grosso=.035, quadros=45, liso=7, preso=lambda x, z: math.hypot(x + 1.15, z - 2.8) < .22)
# coberta do kotatsu: puxada para um lado, com as pontas no chão
if "coberta" in SO:
    limpo(); KX, KZ = .3, 1.72; duro(-6, 6, -.4, .012, -4, 5, redondo=0); duro(KX - .4, KX + .4, 0, .372, KZ - .4, KZ + .4, redondo=.02)
    def f(u, v):
        x = (u - .5) * 1.78; z = (v - .5) * 1.72; a = .07; return (KX + .03 + x * math.cos(a) - z * math.sin(a), .39 + noise.noise(Vector((u * 7, v * 7, 3))) * .01, KZ - .06 + x * math.sin(a) + z * math.cos(a))
    pano("coberta", 60, 60, f, lambda u, v: (u, v), massa=.45, dobra=3, grosso=0, quadros=50, preso=lambda x, z: abs(x - KX) < .34 and abs(z - KZ) < .34)
# cachecol largado no banco da bancada, com as pontas penduradas dos dois lados
if "cachecol" in SO:
    limpo(); X, Z = 1.98, .52; duro(-6, 6, -.4, 0, -4, 5, redondo=0)
    bpy.ops.mesh.primitive_cylinder_add(radius=.165, depth=.46, location=b(X, .23, Z), vertices=32); o = bpy.context.object; o.modifiers.new("c", "COLLISION"); o.collision.cloth_friction = 80; o.collision.thickness_outer = .012
    def f(u, v):
        x = (u - .46) * 1.25; z = (v - .5) * .27 + .035 * math.sin(u * 9); a = .75; return (X + x * math.cos(a) - z * math.sin(a), .49 + noise.noise(Vector((u * 9, v * 4, 5))) * .02 + .012 * math.sin(v * 13), Z + x * math.sin(a) + z * math.cos(a))
    pano("cachecol", 80, 18, f, lambda u, v: (u * 5, v), massa=.35, dobra=1.5, grosso=.008, quadros=45, preso=lambda x, z: math.hypot(x - X, z - Z) < .08)
