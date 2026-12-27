"""Olympus OM-2 (1975) com a Zuiko 50 mm f/1.8, toda modelada por regras no Blender. Medidas em milímetros, tiradas das fotos por medir.py.
Uso: python3 modelar.py <pasta de trabalho>   ->  om2.blend
Eixos: x para a direita de quem olha a câmera de frente, y para cima, z para a frente (a tampa traseira é z = 0). Sem troca de eixos: o .glb sai igual."""
import sys, math, bpy, bmesh, numpy as np
from mathutils import Vector, Matrix
PASTA = sys.argv[1]; pi = math.pi
bpy.ops.wm.read_factory_settings(use_empty=True); cena = bpy.context.scene
X = 4.2                                    # o prisma e a lente ficam um pouco para o lado da rebobinagem
H, F = 64.3, 27.5                          # altura da tampa de cima e frente do corpo
EIXO = 32.6                                # altura do centro da lente

# ---------- materiais ----------
def srgb(h): return tuple((v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in ((h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255))
MATS = {}
for nome, cor, rug, metal in [
    ("corpo", 0xd3d4d6, .34, 1), ("cromo", 0xe2e3e5, .12, 1), ("disco", 0xcfd0d2, .27, 1), ("tinta", 0x101012, .5, 0), ("acetinado", 0xcfd0d2, .27, 1), ("esmalte", 0x0b0b0c, .22, 0), ("plastico", 0x101011, .42, 0), ("couro", 0x141415, .62, 0), ("fosco", 0x060607, .85, 0),
    ("gravado", 0x101012, .5, 0), ("branco", 0xeeeeea, .5, 0), ("vermelho", 0xd0201c, .45, 0), ("azul", 0x1f6f88, .5, 0), ("laranja", 0xe8851c, .5, 0), ("verde", 0x3aa648, .5, 0), ("amarelo", 0xd9c630, .5, 0), ("latao", 0xb98f52, .3, 1),
    ("vidro", 0x000000, .02, 0), ("elemento", 0x2a1730, .05, 1), ("ocular", 0x0c1024, .06, 0)]:
    m = MATS[nome] = bpy.data.materials.new(nome); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*srgb(cor), 1); b.inputs["Roughness"].default_value = rug; b.inputs["Metallic"].default_value = metal
MATS["vidro"].node_tree.nodes["Principled BSDF"].inputs["Alpha"].default_value = .12

# na versão preta (pagina.js) trocam de cor só "corpo", "disco" e "gravado"; "acetinado" e "tinta" são iguais nas duas

# ---------- ferramentas ----------
PECAS, GRUPO = [], ["camera"]
def objeto(bm, mat, liso=35, uv=None):
    me = bpy.data.meshes.new(mat); lay = bm.loops.layers.uv.verify()
    if uv:
        for f in bm.faces:
            for lo in f.loops: lo[lay].uv = uv(lo.vert.co, f.normal)
    bm.to_mesh(me); bm.free(); me.uv_layers[0].name = "uv0"; me.materials.append(MATS[mat]); return alisar(guardar(me, mat), liso)
def guardar(me, mat):
    o = bpy.data.objects.new(mat, me); cena.collection.objects.link(o); o["grupo"] = GRUPO[0]; PECAS.append(o); return o
def alisar(o, liso=35):
    me = o.data; me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(liso)); return o
def modificar(o, tipo, **k):
    m = o.modifiers.new(tipo, tipo)
    for a, b in k.items(): setattr(m, a, b)
    g = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(g), preserve_all_data_layers=True, depsgraph=g); o.modifiers.clear(); o.data = me; return o
def tirar(o): PECAS.remove(o); return o
def juntar(o, *outras, op="UNION"):
    for c in outras: tirar(c) if c in PECAS else 0; modificar(o, "BOOLEAN", operation=op, solver="EXACT", object=c); bpy.data.objects.remove(c)
    while len(o.data.materials) > 1: o.data.materials.pop()
    o.data.polygons.foreach_set("material_index", [0] * len(o.data.polygons)); return o
furar = lambda o, *c: juntar(o, *c, op="DIFFERENCE")
def quinas(o, larg, seg=2, ang=30, liso=35):
    modificar(o, "BEVEL", width=larg, segments=seg, limit_method="ANGLE", angle_limit=math.radians(ang), use_clamp_overlap=True); alisar(o, liso); return modificar(o, "WEIGHTED_NORMAL", keep_sharp=True)
def arredondar(pts, r, n=5):
    """polígono com os cantos arredondados; r: um raio só ou um por canto"""
    fora = []; k = len(pts); rs = r if isinstance(r, (list, tuple)) else [r] * k
    for i in range(k):
        p, a, b = Vector(pts[i]), Vector(pts[i - 1]), Vector(pts[(i + 1) % k])
        if rs[i] <= 0: fora.append(tuple(p)); continue
        u, v = (a - p), (b - p); ang = u.angle(v); d = min(rs[i] / math.tan(ang / 2), u.length * .49, v.length * .49); u.normalize(); v.normalize(); ra = d * math.tan(ang / 2)
        c = p + (u + v).normalized() * (ra / math.sin(ang / 2)); s, e = p + u * d - c, p + v * d - c; tot = s.angle(e); eixo = s.cross(e)
        for j in range(n + 1): t = j / n; fora.append(tuple(c + (s * math.sin((1 - t) * tot) + e * math.sin(t * tot)) / math.sin(tot)))
    return fora
def ret(x0, x1, y0, y1): return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
def extrudar(perfil, a, b, mat, plano="xz", ch=0, seg=2, so=None, liso=35, uv=None):
    """perfil fechado, do nível a ao b. plano 'xz': sobe em y; 'xy': avança em z; 'zy': avança em x. ch chanfra as bordas dos níveis (so='b' ou 'a': só um deles)"""
    P = {"xz": lambda u, v, w: (u, w, v), "xy": lambda u, v, w: (u, v, w), "zy": lambda u, v, w: (w, v, u)}[plano]
    bm = bmesh.new(); A = [bm.verts.new(P(u, v, a)) for u, v in perfil]; B = [bm.verts.new(P(u, v, b)) for u, v in perfil]; n = len(perfil)
    fa, fb = bm.faces.new(A), bm.faces.new(B)
    for i in range(n): bm.faces.new([A[i], A[(i + 1) % n], B[(i + 1) % n], B[i]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if ch: bmesh.ops.bevel(bm, geom=[e for f, s in ((fa, "a"), (fb, "b")) if so in (None, s) for e in f.edges], offset=ch, segments=seg, profile=.5, affect="EDGES", clamp_overlap=True)
    bm.normal_update(); o = objeto(bm, mat, liso, uv); return modificar(o, "WEIGHTED_NORMAL", keep_sharp=True) if ch else o
def base_de(eixo):
    """matriz que leva o y do torno para o eixo pedido"""
    e = Vector(eixo).normalized(); aux = Vector((0, 0, 1)) if abs(e.z) < .9 else Vector((0, 1, 0)); x = aux.cross(e).normalized(); z = x.cross(e); return Matrix((x, e, z)).transposed().to_4x4()
def torno(perfil, centro, mat, eixo=(0, 1, 0), seg=48, dentes=None, liso=32, giro=0):
    """perfil (raio, altura) girado. dentes: (quantos, fundo, primeiro anel, último anel)"""
    M = Matrix.Translation(centro) @ base_de(eixo); bm = bmesh.new(); aneis = []; n = seg * (1 if not dentes else 1)
    if dentes: n = dentes[0] * 4
    for j, (r, h) in enumerate(perfil):
        if r < 1e-4: aneis.append([bm.verts.new(M @ Vector((0, h, 0)))]); continue
        anel = []
        for i in range(n):
            a = 2 * pi * i / n + giro; q = r - (dentes[1] if dentes and dentes[2] <= j <= dentes[3] and i % 4 in (2, 3) else 0); anel.append(bm.verts.new(M @ Vector((math.sin(a) * q, h, math.cos(a) * q))))
        aneis.append(anel)
    for A, B in zip(aneis, aneis[1:]):
        for i in range(n):
            k = (i + 1) % n
            if len(A) == 1 and len(B) == 1: break
            if len(A) == 1: bm.faces.new([A[0], B[k], B[i]])
            elif len(B) == 1: bm.faces.new([A[i], A[k], B[0]])
            else: bm.faces.new([A[i], A[k], B[k], B[i]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.normal_update(); return objeto(bm, mat, liso)
def disco(r, h0, h1, centro, mat, eixo=(0, 1, 0), ch=.25, seg=48, **k): return torno([(0, h0), (r - .0, h0), (r, h1 - ch), (r - ch * .3, h1 - ch * .3), (r - ch, h1), (0, h1)], centro, mat, eixo, seg, **k)
def losangos(raio, alt, h0, h1, linhas, voltas, centro, mat, eixo=(0, 1, 0)):
    """borracha em losangos: cada um é uma pirâmide de verdade"""
    M = Matrix.Translation(centro) @ base_de(eixo); bm = bmesh.new(); V = {}; n = voltas * 2
    def v(i, j):
        i %= n
        if (i, j) not in V:
            r = raio + (alt if (i + j) % 2 == 0 and 0 < j < linhas else 0); a = 2 * pi * i / n; V[i, j] = bm.verts.new(M @ Vector((math.sin(a) * r, h0 + (h1 - h0) * j / linhas, math.cos(a) * r)))
        return V[i, j]
    for j in range(linhas):
        for i in range(n):
            a, b, c, d = v(i, j), v(i + 1, j), v(i + 1, j + 1), v(i, j + 1)
            for f in (((a, b, d), (b, c, d)) if (i + j) % 2 else ((a, b, c), (a, c, d))): bm.faces.new(f)
    # as pontas altas são os vértices pares: a face dobra no fundo do sulco, e não no alto
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.normal_update(); return objeto(bm, mat, 12)
def rosca(centro, r, tubo, mat, eixo=(0, 0, 1), seg=36, lados=8):
    bm = bmesh.new(); M = Matrix.Translation(centro) @ base_de(eixo); an = [[bm.verts.new(M @ Vector((math.cos(a) * (r + tubo * math.cos(b)), tubo * math.sin(b), math.sin(a) * (r + tubo * math.cos(b))))) for b in [2 * pi * j / lados for j in range(lados)]] for a in [2 * pi * i / seg for i in range(seg)]]
    for i in range(seg):
        for j in range(lados): bm.faces.new([an[i][j], an[(i + 1) % seg][j], an[(i + 1) % seg][(j + 1) % lados], an[i][(j + 1) % lados]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.normal_update(); return objeto(bm, mat, 60)
def casco(pts, mat):
    bm = bmesh.new(); [bm.verts.new(p) for p in pts]; bmesh.ops.convex_hull(bm, input=bm.verts); bmesh.ops.dissolve_limit(bm, angle_limit=.01, verts=bm.verts, edges=bm.edges); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS"); bm.normal_update(); return objeto(bm, mat)
def girar(o, centro, eixo, graus): o.data.transform(Matrix.Translation(centro) @ Matrix.Rotation(math.radians(graus), 4, Vector(eixo)) @ Matrix.Translation(-Vector(centro))); return o

# ---------- gravações: letras de verdade, chatas, um fio acima da superfície ----------
FONTES = {n: bpy.data.fonts.load(f"/usr/share/fonts/truetype/liberation/LiberationSans{s}.ttf") for n, s in (("n", "-Bold"), ("r", "-Regular"), ("e", "Narrow-Bold")) if __import__("os").path.exists(f"/usr/share/fonts/truetype/liberation/LiberationSans{s}.ttf")}
S = .045
def plano_de(vista, a, b, nivel):
    return {"frente": lambda u, v: (a + u, b + v, nivel + S), "tras": lambda u, v: (a - u, b + v, nivel - S), "topo": lambda u, v: (a - u, nivel + S, b + v), "baixo": lambda u, v: (a + u, nivel - S, b + v)}[vista]
def cilindro(raio, z, a0, cy=EIXO, cx=X):
    """em volta da lente, para ler de cima e de trás; a0 em graus a partir do alto, positivo para o lado do disparador"""
    return lambda u, v: (cx - math.sin(math.radians(a0) + u / raio) * (raio + S), cy + math.cos(math.radians(a0) + u / raio) * (raio + S), z + v)
def coroa(raio, z, a0):
    """em anel, para ler de frente, no sentido do relógio; a0 em graus a partir do alto"""
    return lambda u, v: (X + math.sin(math.radians(a0) + u / raio) * (raio + v), EIXO + math.cos(math.radians(a0) + u / raio) * (raio + v), z + S)
def malha_de(bm, onde, mat, para):
    bmesh.ops.triangulate(bm, faces=bm.faces)
    for v in bm.verts: v.co = para(v.co.x, v.co.y)
    c = sum((v.co for v in bm.verts), Vector()) / len(bm.verts); bm.normal_update()
    fr = Vector(para(0, .5)) - Vector(para(0, 0)); di = Vector(para(.01, 0)) - Vector(para(0, 0)); n = di.cross(fr)
    if sum((f.normal * f.calc_area() for f in bm.faces), Vector()).dot(n) < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces)
    bm.normal_update(); return objeto(bm, mat, 60)
def texto(t, alto, para, mat="gravado", fonte="n", largo=1., centro="c", res=3, giro=0):
    """alto: altura da maiúscula. centro: 'c' no meio, 'e' começa no ponto"""
    c = bpy.data.curves.new("t", "FONT"); c.body = t; c.font = FONTES[fonte]; c.size = alto / .729 * 1.0; c.resolution_u = res; c.align_x = "CENTER" if centro == "c" else "LEFT"
    o = bpy.data.objects.new("t", c); cena.collection.objects.link(o); g = bpy.context.evaluated_depsgraph_get(); g.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(g)); bpy.data.objects.remove(o)
    bm = bmesh.new(); bm.from_mesh(me); esc = alto / (.688 * c.size); R = Matrix.Rotation(math.radians(giro), 2)
    for v in bm.verts: q = R @ Vector((v.co.x * esc * largo, v.co.y * esc - alto / 2)); v.co = (q.x, q.y, 0)
    return malha_de(bm, None, mat, para)
def risco(pts, para, mat="gravado"):
    bm = bmesh.new(); bm.faces.new([bm.verts.new((u, v, 0)) for u, v in pts]); return malha_de(bm, None, mat, para)
def traco(a, b, larg, para, mat="gravado"):
    a, b = Vector(a), Vector(b); n = (b - a).normalized().orthogonal() * larg / 2; return risco([a - n, b - n, b + n, a + n], para, mat)

# ---------- corpo ----------
def contorno(folga=0, r=3.2):
    f = folga; return arredondar([(-62 - f * .6, -f), (62 + f * .6, -f), (67.2 + f, 10), (67.2 + f, 19), (62 + f * .6, F + f), (-62 - f * .6, F + f), (-67.2 - f, 19), (-67.2 - f, 10)], r, 5)
extrudar(contorno(-.35), 3, 54, "esmalte", ch=0)
def uv_couro(co, n):  # desenrola em volta do corpo: o grão não estica nas pontas
    return ((co.x if abs(n.z) > .5 else math.copysign(62 + abs(co.z - (F if co.z > 13 else 0)), co.x)) * (1 if n.z >= 0 else -1) / 24, co.y / 24)
extrudar(contorno(.05), 8, 47.6, "couro", ch=.35, seg=2, uv=uv_couro)
base = extrudar(contorno(.1), 0, 5, "corpo", ch=1.1, seg=3, so="a"); base2 = base

# tampa de cima e prisma: uma chapa só. As quinas são quebradas antes de juntar, e a saia faz a curva suave no pé do prisma
deck = extrudar(contorno(.1), 52.2, H, "corpo", ch=1.5, seg=4, so="b")
P = lambda x, y, z: [(X - x, y, z), (X + x, y, z)]
def chapa(pts, r=.9):
    o = casco(pts, "corpo"); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.bevel(bm, geom=list(bm.edges), offset=r, segments=4, profile=.5, affect="EDGES", clamp_overlap=True); bm.normal_update(); bm.to_mesh(o.data); bm.free(); return o
prisma = chapa(P(21.6, 61.2, 38) + P(17.2, 69.8, 37.6) + P(2.9, 82.8, 23.8) + P(4.6, 68.5, -.2) + P(18.6, 60, 30) + P(13, 60, 6) + P(11.4, 60, -.2) + P(21.6, 61.2, 30) + P(18.6, 60, 27))
aba = chapa(P(4.4, 72, 6.2) + P(11.4, 67.6, -.4) + P(11.4, 58, -.4) + P(13, 58, 9) + P(13, 60.2, 9) + P(10.2, 64.4, 10) + P(7.8, 67.6, 11), .7)
def saia(lado, n=26, k=9):
    """curva suave entre a tampa e a parede do prisma: um perfil côncavo que corre pelo pé e some nas duas pontas"""
    suave = lambda t: max(0, min(1, t)) ** 2 * (3 - 2 * max(0, min(1, t))); bm = bmesh.new(); aneis = []
    for i in range(n):
        z = .9 + 26.4 * i / (n - 1); v = (z - 6) / 1.6; dobra = 1.6 * (math.log1p(math.exp(-abs(v))) + max(v, 0))      # a quina do pé em z = 6, arredondada
        x = 12.95 - .258 * (6 - z) + (.267 - .258) * dobra; R = .25 + 3.1 * suave((z - .9) / 6.5) * suave((27.3 - z) / 5)
        perfil = [((1 - t) ** 2 * R - .75 * R * t * t, .95 * R * t * t - .02) for t in [q / (k - 1) for q in range(k)]] + [(-.75 * R - 1.2, .95 * R - .3), (-.75 * R - 1.2, -.5), (R, -.5)]
        aneis.append([bm.verts.new((X + lado * (x + f), H + h, z)) for f, h in perfil])
    m = len(aneis[0]); bm.faces.new(aneis[0]); bm.faces.new(aneis[-1])
    for a, b in zip(aneis, aneis[1:]):
        for q in range(m): bm.faces.new([a[q], a[(q + 1) % m], b[(q + 1) % m], b[q]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.normal_update(); return objeto(bm, "corpo")
saias = [saia(-1), saia(1)]
juntar(deck, prisma, aba, *saias)
bm = bmesh.new(); bm.from_mesh(deck.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.02); bmesh.ops.dissolve_limit(bm, angle_limit=.01, verts=bm.verts, edges=bm.edges); bm.normal_update(); bm.to_mesh(deck.data); bm.free(); alisar(deck, 38); modificar(deck, "WEIGHTED_NORMAL", keep_sharp=True)

# caixa do espelho: preta atrás, abrindo para o lado do disparador, e a placa clara na frente
def placa(f=0, dx=0): return [(X + x + math.copysign(f, x) + (dx if x < 0 else 0), y) for x, y in [(-21.6, 2.4 - f), (21.6, 2.4 - f), (28.6, 29), (28.6, 40), (23.2, 61.2), (-23.2, 61.2), (-28.6, 40), (-28.6, 29)]]
def funil(a, b, za, zb, mat):
    bm = bmesh.new(); A, B = [bm.verts.new((*p, za)) for p in a], [bm.verts.new((*p, zb)) for p in b]; n = len(a); bm.faces.new(A); bm.faces.new(B)
    for i in range(n): bm.faces.new([A[i], A[(i + 1) % n], B[(i + 1) % n], B[i]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.normal_update(); return objeto(bm, mat, 40)
baixo = lambda p: [(x, min(y, 51.9)) for x, y in p]                     # a parte larga fica abaixo da tampa prateada
funil(baixo(arredondar(placa(1.8, -3.6), 3)), baixo(arredondar(placa(1.2, -1.2), 3)), F - .5, 30.5, "esmalte"); funil(baixo(arredondar(placa(1.2, -1.2), 3)), baixo(arredondar(placa(.5), 3)), 30.5, 37.2, "esmalte"); funil(arredondar(placa(.6), 3), arredondar(placa(.5), 3), F - .5, 37.2, "esmalte")
extrudar(arredondar(placa(), 3), 37.1, 39.6, "corpo", "xy", ch=.7, seg=2, so="b")

# ---------- faixas pretas, porta, visor ----------
# o preto sobe perto do botão da porta e desce no trinco
extrudar(arredondar([(61.5, 52), (61.5, 54.9), (39, 54.9), (36.8, 52.4), (36.8, 52)], .3, 2), -.25, 1, "esmalte", "xy", ch=.12, seg=1)
extrudar(arredondar([(61.5, 5.4), (61.5, 2.5), (44.2, 2.5), (41, 5.4)], .3, 2), -.3, 1, "esmalte", "xy", ch=.15, seg=1)
bt = extrudar(arredondar(ret(31, 37.4, 52.3, 57.9), 1), -.8, 1, "plastico", "xy", ch=.4, seg=2, so="a"); torno([(1.1, .1), (1.1, -.2), (.8, -.2), (.7, .1)], (34.2, 55, -.75), "cromo", (0, 0, 1), 20)
mold = extrudar(arredondar(ret(X - 21, X + 21, 8, 48.2), .8, 3), -1, .5, "esmalte", "xy", ch=.35, seg=2, so="a"); furar(mold, extrudar(arredondar(ret(X - 14.8, X + 14.8, 13.8, 42.6), 1.5, 4), -3, -.45, "esmalte", "xy")); quinas(mold, .18, 1)
extrudar(arredondar(ret(X - 14.5, X + 14.5, 14.1, 42.3), 1.4, 4), -.75, -.3, "esmalte", "xy", ch=.2, seg=1, so="a")
for s in (-1, 1): extrudar(arredondar([(6.5, 5.6), (11.5, 5.6), (11.5, 50.6), (6.5, 50.6)], .5, 2), s * 66.6, s * 67.75, "esmalte", "zy", ch=.3, seg=1)
for y0, y1 in ((49.5, 52.6), (3.6, 6.6)): torno([(0, y0), (1.05, y0), (1.05, y1), (0, y1)], (-67.2, 0, 7.4), "cromo", seg=16)
oc = extrudar(arredondar(ret(X - 11.8, X + 11.8, 52.8, 67.2), 3.2, 6), -4.8, 1.2, "plastico", "xy", ch=.9, seg=3, so="a"); furar(oc, extrudar(arredondar(ret(X - 8.2, X + 8.2, 54.9, 65.1), 1.2, 4), -8, -1.6, "plastico", "xy")); quinas(oc, .2, 1, 50)
extrudar(arredondar(ret(X - 8.1, X + 8.1, 55, 65), 1.1, 3), -1.75, -1.55, "ocular", "xy")
# soquete da sapata, no dorso do prisma
nd = Vector((0, 22.5 / 23.5 * 1.0, -.58)).normalized(); cs = Vector((X, 76.0, 12.6)); torno([(2.9, -.6), (2.9, .45), (2.5, .75), (1.7, .75), (1.6, .1)], cs, "cromo", nd, 28); torno([(1.65, .12), (0, .12)], cs, "fosco", nd, 24)

# ---------- discos de cima ----------
RB = (50.6, 0, 13.9); torno([(11, H - .5), (11, H + .5), (10.7, H + .8), (0, H + .8)], RB, "cromo", seg=56); torno([(10.1, H + .7), (10.1, H + 2.7), (0, H + 2.7)], RB, "plastico", seg=56)
torno([(9.4, H + 2.6)] + [p for i in range(5) for p in ((10.4, H + 2.8 + i * .75), (10.4, H + 3.2 + i * .75), (10.05, H + 3.4 + i * .75), (10.05, H + 3.5 + i * .75))] + [(10.4, H + 6.7), (10.4, H + 7.5), (10.1, H + 7.8), (0, H + 7.8)], RB, "disco", seg=64)
mv = extrudar(arredondar(ret(RB[0] - 3.1, RB[0] + 3.1, RB[2] - 10.35, RB[2] + 10.6), .3, 2), H + 7.7, H + 8.1, "disco", ch=.15, seg=1); girar(mv, RB, (0, 1, 0), -14)
pt = extrudar(arredondar(ret(RB[0] - 3.1, RB[0] + 3.1, RB[2] + 10.2, RB[2] + 11), .2, 2), H + 5.2, H + 8.1, "disco", ch=.15, seg=1); girar(pt, RB, (0, 1, 0), -14)

CH = (33.2, 0, 12.1); torno([(5.4, H - .3), (5.4, H + .55), (5.1, H + .8), (0, H + .8)], CH, "cromo", seg=40); torno([(4.3, H + .7), (4.3, H + 1.3), (4, H + 1.6), (0, H + 1.6)], CH, "plastico", seg=36)
al = extrudar(arredondar(ret(CH[0] - 1.9, CH[0] + 1.9, CH[2] - 8.6, CH[2] + 4.6), .8, 3), H + 1.4, H + 4.5, "plastico", ch=.4, seg=2, so="b"); st = extrudar(ret(CH[0] - .55, CH[0] + .55, CH[2] - 8.65, CH[2] + 4.65), H + 2, H + 4.62, "acetinado", ch=.1, seg=1)
# a chave aponta para AUTO
for o in (al, st): girar(o, CH, (0, 1, 0), 118)
T = lambda x, z: plano_de("topo", x, z, H)
texto("OM-2", 4, T(33.9, 22.9), largo=1.14); texto("CHECK", 1.6, T(30.6, 19.1), largo=1.04, fonte="r"); texto("AUTO", 1.9, T(23.4, 14.6), largo=1.02); texto("MANUAL", 1.9, T(39.2, 3.1), largo=1.02); texto("OFF", 1.9, T(26.8, 3.1), largo=1.02)
g = T(CH[0], CH[2]); polar = lambda r, a: (math.sin(math.radians(a)) * r, math.cos(math.radians(a)) * r)
for a, l in ((85, 1.5), (140, 1.5), (195, 1.5)): traco(polar(5.9, a), polar(5.9 + l, a), .55, g); 
for a0, a1 in ((85, 97), (128, 140), (195, 207)): traco(polar(5.9 + .25, a0), polar(5.9 + .25, a1), .5, g)
traco(polar(5.9, 32), polar(7.2, 32), .5, g); risco([polar(6.9, 20), polar(6.9, 44), polar(8.3, 32)], g)

DC = (-21.6, 0, 14.4); torno([(10.9, H - .5), (10.9, H + .4), (10.6, H + .7), (0, H + .7)], DC, "cromo", seg=56); torno([(9.6, H + .6), (9.6, H + 2.4), (0, H + 2.4)], DC, "plastico", seg=48); losangos(9.75, .95, H + 2.3, H + 8, 6, 40, DC, "plastico"); torno([(9.75, H + 2.3), (0, H + 2.3)], DC, "plastico")
torno([(9.75, H + 7.9), (10.3, H + 8.3), (10.3, H + 9.2), (10.0, H + 9.5), (9.5, H + 9.5), (9.4, H + 9.3)], DC, "cromo", seg=64); torno([(9.45, H + 9.3), (0, H + 9.3)], DC, "plastico", seg=64)
d = plano_de("topo", DC[0], DC[2], H + 9.3); B = "branco"
risco(ret(-9.2, 3.4, -.22, .22), d, B); risco(ret(3.4, 8.9, -1.6, 1.6), d, B); risco(ret(4.4, 8.2, -1.15, 1.15), (lambda q: lambda u, v: tuple(Vector(q(u, v)) + Vector((0, .04, 0))))(d), "tinta"); texto("100", 1.75, plano_de("topo", DC[0] - 6.3, DC[2], H + 9.38), B, "e" if "e" in FONTES else "r"); texto("ASA", 1.9, plano_de("topo", DC[0] - 6, DC[2] - 3, H + 9.3), B)
for s in (1, -1):
    for i in range(7):                                                  # terços de ponto, com o ponto cheio maior
        a = math.radians(-90 + s * (0 + (i) * 17.5)) if i else None
        if a is None: continue
        r0, r1, w = (6.4, 8.7, .95) if i % 3 == 0 else (7.5, 8.7, .75); q = lambda r, t: (math.sin(a) * r + math.cos(a) * t, math.cos(a) * r - math.sin(a) * t)
        for t in (-w, w): traco(q(r0, t), q(r1, t), .42, d, B)
        traco(q(r1 - .2, -w - .2), q(r1 - .2, w + .2), .42, d, B)
    for n, i in (("1", 3), ("2", 6)): a = -90 + s * i * 17.5; u, v = polar(4.6, a); texto(("+" if s > 0 else "\u2212") + n, 1.9, plano_de("topo", DC[0] - u, DC[2] + v, H + 9.3), B, giro=-90 - a)
traco((9.9, 0), (12.6, 0), .45, plano_de("topo", DC[0] + 22.6, DC[2] + 1.6, H))

DS = (-37.6, 0, 20.9); torno([(6.1, H - .4), (6.1, H + 1.2), (6.3, H + 1.3), (6.3, H + 1.9)], DS, "cromo", seg=44); torno([(6.0, H + 1.9), (6.6, H + 5.6), (6.0, H + 5.7), (0, H + 5.7)], DS, "esmalte", seg=44); torno([(6.55, H + 5.5), (6.75, H + 5.7), (6.75, H + 6.5), (6.5, H + 6.75), (5.9, H + 6.75), (5.6, H + 6.2), (5.6, H + 5.6)], DS, "cromo", seg=48)
torno([(3.2, H + 5.5), (3.2, H + 7.9), (2.8, H + 8.3), (1.6, H + 8.3), (1.35, H + 7.9), (1.35, H + 6.6), (0, H + 6.6)], DS, "cromo", seg=32)

AV = (-51.6, 0, 14.3); torno([(9.6, H - .4), (9.6, H + .4), (9.2, H + .7), (8.9, H + .7)], AV, "cromo", seg=56); torno([(9.0, H + .6), (9.2, H + 5.4), (0, H + 5.4)], AV, "esmalte", seg=56); torno([(9.2, H + 5.2), (9.4, H + 5.4), (9.4, H + 6.4), (9.1, H + 6.8), (8.3, H + 6.8), (8.2, H + 6.6)], AV, "cromo", seg=60); torno([(8.25, H + 6.6), (0, H + 6.6)], AV, "plastico", seg=48)
for a in (50, 230): x, z = polar(6.6, a); torno([(.42, H + 6.62), (0, H + 6.62)], (AV[0] - x, 0, AV[2] + z), "fosco", seg=12)
# alavanca: braço claro que sai do disco e ponta preta mais alta, que encosta no polegar
extrudar(arredondar([(-46, 7.2), (-36.3, 7.4), (-28.5, 3.2), (-32.5, -3.6), (-41, -4.2), (-52, 5.2)], [1, 1, .4, .4, 2, 1]), H + .9, H + 3.4, "acetinado", ch=.3, seg=2)
extrudar(arredondar([(-32.8, -4.4), (-28.3, 3.5), (-22, .6), (-15.4, -.2), (-14.4, -2.4), (-17, -5.4), (-26, -5.6)], [.4, .4, 3, 1.5, 1, 2, 3]), H + .4, H + 4.6, "plastico", ch=.7, seg=3)
# janela do contador de fotos
jn = extrudar(arredondar(ret(-62.6, -58.5, 11.2, 16), .6, 3), H - .2, H + .12, "fosco", ch=.08, seg=1); w = plano_de("topo", -60.4, 13.6, H + .12); texto("S", 1.3, plano_de("topo", -60, 14.9, H + .12), "amarelo"); [risco([(polar(.22, a)[0] + .2, polar(.22, a)[1] + dy) for a in range(0, 360, 45)][::-1], w, B) for dy in (0, -1.1)]; traco((-2.1, -.4), (-1, -.4), .3, w, B)

# ---------- frente ----------
z = F + .1; Z = lambda x, y: plano_de("frente", x, y, z)
texto("OM-2", 2.35, Z(-43.6, 54.9), largo=1.12); TR = (-33.4, 53.9, z); torno([(4.5, -.4), (4.5, .5), (4.2, .8), (0, .8)], TR, "cromo", (0, 0, 1), 40)
pg = extrudar(arredondar(ret(TR[0] - 1.5, TR[0] + 1.5, TR[1] - 4, TR[1] + 4), 1.4, 5), z + .7, z + 2.9, "acetinado", "xy", ch=.5, seg=3, so="b"); furar(pg, *[extrudar(ret(TR[0] + s - .22, TR[0] + s + .22, 40, 70), z + 1.5, z + 9, "acetinado", "xy") for s in (-.62, .62)]); alisar(pg, 35)
disco(.5, 0, .1, (TR[0], TR[1] + 3.5, z + .75), "vermelho", (0, 0, 1), .02, 14)
traco((0, -1.1), (0, .4), .55, Z(-28.1, 54.5), "vermelho"); risco([(-.28, .2), (1.0, .2), (-.28, 1.6)], Z(-28.1, 54.5), "vermelho"); texto("R", 2, Z(-25.8, 54.6), fonte="r")
# logotipo na testa do prisma, que é levemente inclinada
k = .4 / 8.2; texto("OLYMPUS", 4.0, lambda u, v: (X + u, 65.7 + v, 38.0 - (65.7 + v - 61.4) * k + S), largo=1.34)

# argolas da alça, nas quinas da frente
for s in (-1, 1):
    n = Vector((s * .62, 0, .78)).normalized(); c = Vector((s * 63.7, 47.4, 24.7)); torno([(3.1, -.5), (3.1, .5), (2.8, .8), (1.7, .9), (1.5, 3), (1.9, 3.3), (2.2, 4.2), (1.7, 5), (0, 5.2)], c, "cromo", n, 24)
    rosca(c + n * 3.9 + Vector((0, -5.4, 0)), 6, .55, "cromo", n.cross(Vector((0, 1, 0))) + n * .55); rosca(c + n * 3.9 + Vector((0, -5.5, .3)), 6, .5, "cromo", n.cross(Vector((0, 1, 0))) + n * .7)

# disparador automático
TA = (-35.3, 19.7, F + .05); torno([(8.1, -.2), (8.1, .5), (7.8, .7), (6.5, .7), (6.4, .4)], TA, "cromo", (0, 0, 1), 48); torno([(6.45, .4), (0, .4)], TA, "esmalte", (0, 0, 1), 40)
hs = extrudar(arredondar([(TA[0] - 2.9, 21), (TA[0] + 2.9, 21), (TA[0] + 1.9, 38.6), (TA[0] - 1.9, 38.6)], [.2, .2, .5, .5], 3), F + .9, F + 4.2, "plastico", "xy", ch=.5, seg=2, so="b"); extrudar(ret(TA[0] - .55, TA[0] + .55, 24, 38.75), F + 2, F + 4.32, "acetinado", "xy", ch=.08, seg=1)
torno([(5.1, .4), (5.1, 4.4), (4.7, 4.9), (3.7, 4.9), (3.6, 4.6)], TA, "cromo", (0, 0, 1), 40); torno([(3.65, 4.6), (0, 4.6)], TA, "plastico", (0, 0, 1), 32)
for s in (-1, 1): torno([(.4, 4.62), (0, 4.62)], (TA[0] + s * 1.7, TA[1] + s * 1.5, TA[2]), "fosco", (0, 0, 1), 10)

# tomada do flash, na lateral da caixa do espelho
pc = Vector((32.3, 48.4, 33)); n = Vector((.97, .1, .22)).normalized(); torno([(4.9, -2), (4.9, 1), (4.6, 1.3), (0, 1.3)], pc, "cromo", n, 40, dentes=(20, .35, 0, 1)); torno([(3.7, 1.2), (3.7, 2.6), (3.4, 2.9), (2.4, 2.9), (2.3, 2.8), (2.3, 1.6), (0, 1.6)], pc, "cromo", n, 6, liso=20); torno([(1.5, 1.5), (1.5, 3), (1, 3), (.9, 2), (0, 2)], pc, "latao", n, 20)
traco((-5, 0), (-3.4, 0), .5, lambda u, v: tuple(pc + n * (1.5 + S) + n.cross(Vector((0, 1, 0))).normalized() * -u + Vector((0, 1, 0)) * v), "vermelho")

# ---------- anel de velocidades e lente ----------
L = lambda perfil, mat, seg=96, **k: torno([(r, z) for r, z in perfil], (X, EIXO, 0), mat, (0, 0, 1), seg, **k)
L([(26, 39.5), (28.7, 39.5), (28.7, 45.9), (28.4, 46.2), (24, 46.2)], "disco"); L([(28.0, 46.1), (28.0, 47.6), (24, 47.6)], "disco")
for s in (-1, 1):                                                       # as duas abas serrilhadas
    a0, r0, r1 = (0, 28.4, 31.8); pts = [(r0 * math.cos(a), r0 * math.sin(a)) for a in (-.33, .33)]; n = 22
    ext = [((r1 - (.55 if i % 2 else 0)) * math.cos(t), (r1 - (.55 if i % 2 else 0)) * math.sin(t)) for i in range(n + 1) for t in [.27 - .54 * i / n]]
    extrudar([(X + s * x, EIXO - 1.4 + y) for x, y in [pts[0], *ext[::-1], pts[1]]], 39.8, 45.8, "acetinado", "xy", ch=.18, seg=1, liso=25)
VEL = ["B", "1", "2", "4", "8", "15", "30", "60", "125", "250", "500", "1000"]
for i, v in enumerate(VEL): texto(v, 2.3, cilindro(28.7, 42.9, (i - 7) * 9.4 + max(0, i - 7) * .7 + (1 if i == 11 else 0)), "vermelho" if v == "B" else "azul" if i < 8 else "gravado", largo=.8)
traco((0, -1), (0, 1), .7, cilindro(28.0, 46.9, 0), "vermelho"); texto("RESET", 1.9, cilindro(28.7, 42.9, 172)); texto("*", 4, cilindro(28.7, 41.6, 186), "vermelho")
L([(25, 47.5), (28.4, 47.5), (28.7, 47.8), (28.7, 48.7), (28.1, 49), (28.1, 52.4), (27.4, 52.6)], "acetinado")
L([(27.4, 52.4), (27.4, 56.6), (28, 57)], "esmalte"); GR = (X, EIXO, 0)
losangos(28.6, 1.15, 56.9, 67.4, 8, 72, GR, "plastico", (0, 0, 1)); L([(27.5, 56.6), (28.6, 56.9)], "plastico"); L([(28.6, 67.4), (28.4, 67.9), (27.4, 68.1), (27.4, 68.6)], "esmalte")
L([(27.2, 68.5), (28.2, 68.8), (28.2, 73.4), (27.8, 73.8), (25, 73.8)], "plastico", dentes=(110, .45, 1, 2)); 
def setor(r, z0, z1, a0, a1, mat, n=40):
    bm = bmesh.new(); f = cilindro(r, 0, 0); an = [[bm.verts.new(f(math.radians(a0 + (a1 - a0) * i / n) * r, z)) for z in (z0, z1)] for i in range(n + 1)]
    for i in range(n): bm.faces.new([an[i][0], an[i + 1][0], an[i + 1][1], an[i][1]])
    bm.normal_update()
    bm.faces.ensure_lookup_table()
    if bm.faces[0].normal.dot(bm.faces[0].calc_center_median() - Vector((X, EIXO, 0))) < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces)
    bm.normal_update(); return objeto(bm, mat, 60)
setor(28.25, 68.8, 73.5, -48, 45, "esmalte")
px = lambda p, r: math.degrees(math.asin(max(-1, min(1, (p - 495) / 14.07 / r))))       # posição medida na foto da lente
for t, p in (("16", 175), ("11", 220), ("8", 270), ("5.6", 327), ("4", 388), ("2.8", 455), ("1.8", 533)): texto(t, 2.5, cilindro(28.27, 71.1, px(p, 28.2)), B, "r")
texto("50mm", 2.5, cilindro(28.27, 71.2, px(680, 28.2)), "verde", "r", 1.12); traco((-.5, 1.6), (-.5, .4), .3, cilindro(28.27, 71.3, 0), B); traco((-.5, .4), (.3, -.3), .3, cilindro(28.27, 71.3, 0), B)
L([(24.9, 73.7), (24.9, 78.3), (24.6, 78.6), (24.1, 78.6)] + [p for i in range(4) for p in ((24.0, 78.2 - i * .6), (23.7, 77.9 - i * .6))] + [(23.7, 75.6)], "plastico"); risco(ret(-.45, .45, -.6, .6), cilindro(24.95, 74.5, 0), B)
L([(23.75, 75.6), (19.3, 75.3)] , "esmalte"); L([(19.3, 75.3)] + [p for i in range(7) for p in ((19.1 - i * .5, 74.9 - i * .62), (18.7 - i * .5, 74.8 - i * .62))] + [(15.6, 70.4)], "fosco", 72)
for t, a in (("OLYMPUS", -48), ("OM-SYSTEM", 0), ("ZUIKO", 49), ("AUTO-S", 91), ("50mm", 131), ("1:1.8", 160), ("made in Japan", 219)):
    texto(t, 1.45, coroa(21.3, 75.42, a), B, "r", 1.12)
# vidro: a frente quase invisível e, atrás, os reflexos coloridos do revestimento
calota = lambda r, z, flecha, n=8: [(r * math.cos(pi / 2 * i / n), z + flecha * math.sin(pi / 2 * i / n)) for i in range(n)] + [(0, z + flecha)]
L(calota(15.7, 70.6, 3.4), "vidro", 56); L([(15.7, 70.4), (14.6, 66.5), (12, 62), (12, 60)], "fosco", 48); L(calota(14.6, 66.2, 2.2), "elemento", 48)
for t, p, m in (("4", 165, "laranja"), ("1.5", 212, B), ("6", 255, "laranja"), ("2", 273, B), ("8", 311, "laranja"), ("3", 345, B), ("12", 370, "laranja"), ("5", 405, B), ("10", 451, B), ("\u221e", 497, B), ("m", 677, B), ("ft", 738, "laranja"), ("1", 128, B)):
    texto(t, 1.55, cilindro(27.4, 54.9 if m == "laranja" or t == "\u221e" else 53.7, px(p, 27.4)), m, "r")
for t, p in (("16", 363), ("8", 422), ("4", 464), ("4", 529), ("8", 571), ("16", 627)): texto(t, 1.6, cilindro(28.1, 49.9, px(p, 28.1)), "tinta", "r")
for p in (402, 449, 471, 540, 587): traco((0, 0), (0, .8), .22, cilindro(28.1, 51.4, px(p, 28.1)), "tinta")
traco((0, -.9), (0, 1.2), .5, cilindro(28.1, 51.2, 0), "vermelho"); risco([polar(.95, a) for a in range(0, 360, 30)][::-1], cilindro(28.1, 49.9, 0), "vermelho")
for a in (-46, 134):                                                    # botões: soltar a lente e ver a profundidade de campo
    b = extrudar(arredondar(ret(-3.6, 3.6, 49, 52.2), .5, 2), 26.5, 30.2, "acetinado", ch=.35, seg=2, so="b"); furar(b, *[extrudar(ret(-2.6 + i * 1.1, -2.2 + i * 1.1, 40, 60), 29.8, 40, "acetinado") for i in range(5)]); b.data.transform(Matrix.Translation((X, EIXO, 0)) @ Matrix.Rotation(math.radians(a), 4, "Z")); alisar(b, 30)

# ---------- base ----------
E = (0, -1, 0); buraco = lambda x, zz, r, h=4: torno([(0, -1), (r, -1), (r, h), (0, h)], (x, 0, zz), "corpo", seg=32)
furar(base, buraco(X, 20.4, 3.1), buraco(-51, 25.6, 1.1), buraco(-33.5, 19.6, 7.4, .35), buraco(-52.4, 14.4, 8.5, .35)); alisar(base, 35); modificar(base, "WEIGHTED_NORMAL", keep_sharp=True)
torno([(3.1, 0), (2.75, -.4)] + [p for i in range(5) for p in ((2.9, -.7 - i * .6), (2.6, -1 - i * .6))] + [(2.6, -3.8), (0, -3.8)], (X, 0, 20.4), "latao", E, 28); torno([(1.1, -3.5), (0, -3.5)], (-51, 0, 25.6), "fosco", E, 16)
def tampinha(x, zz, r, larg, ang):
    c = disco(r, -.6, 0, (x, 0, zz), "acetinado", E, .2, 44); s = extrudar(ret(x - larg / 2, x + larg / 2, zz - .55, zz + .55), -1, .55, "acetinado"); girar(s, (x, 0, zz), (0, 1, 0), ang); furar(c, s); alisar(c, 30)
tampinha(-33.5, 19.6, 7.2, 8.6, 2); tampinha(-52.4, 14.4, 7.7, 7, -40); torno([(8.4, -.2), (8.4, .05), (7.9, .05), (7.9, -.2)], (-52.4, 0, 14.4), "cromo", E, 44)
def parafuso(x, zz, r=1.35):
    disco(r, -.5, .06, (x, 0, zz), "acetinado", E, .12, 20)
    for a in (0, 90): o = extrudar(ret(x - r * .62, x + r * .62, zz - .16, zz + .16), -.09, 0, "fosco"); girar(o, (x, 0, zz), (0, 1, 0), a + x * 7)
for x, zz in ((X - 5.4, 20.4), (X + 5.4, 20.4), (-64, 14.5), (64, 14.5)): parafuso(x, zz)
extrudar(arredondar(ret(28.9, 33.3, 5.3, 12.7), 2.15, 6), -.06, .5, "fosco", ch=.05, seg=1); [disco(1.45, -.1, .2, (31.1, 0, q), "latao", E, .15, 20) for q in (7.2, 10.8)]
bx = lambda x: plano_de("baixo", x, 8, 0); texto("MADE IN JAPAN", 1.7, bx(15.2), "gravado", fonte="r", largo=1.05); texto("301975", 1.7, bx(41.2), fonte="r", largo=1.05)

# ---------- sapata de flash (acessório que se encaixa) ----------
GRUPO[0] = "sapata"
sp = casco(P(13, 65.6, 14.5) + P(13, 65.6, 1) + P(10.8, 85.4, 13) + P(10.8, 85.4, -5), "plastico")
furar(sp, casco(P(9.4, 60, 30) + P(9.4, 60, -9) + P(4.6, 82.6, 30) + P(4.6, 78.6, -9), "plastico")); quinas(sp, .45, 2)
extrudar(arredondar(ret(X - 6, X + 6, 79.3, 85), .3, 2), -4.2, 4, "plastico", "xy", ch=.2, seg=1); fx = lambda y: (lambda u, v: (X - u, y + v, -4.2 - S)); texto("SHOE 2", 1.7, fx(82.4), B, largo=1.1); texto("FIX", 1.7, (lambda q: lambda u, v: q(u + 1.9, v))(fx(80)), B, largo=1.1); traco((-4, -.3), (-.6, -.3), .45, fx(80), B); risco([(-.4, -.5), (-2.2, .7), (-2, -.5)], fx(80), B)
torno([(0, 74.8), (5.3, 74.8), (5.3, 77.8), (0, 77.8)], (X, 0, 1.6), "acetinado", seg=40, dentes=(16, .7, 1, 2)); 
extrudar(ret(X - 10.9, X + 10.9, -5.4, 13.6), 85.3, 86.3, "acetinado", ch=.15, seg=1)
for s in (-1, 1): extrudar([(X + s * x, y) for x, y in ((11, 86), (11, 89.6), (6.6, 89.6), (6.6, 88.7), (9.9, 88.7), (9.9, 86))], -5.4, 13.6, "cromo", "xy", ch=.15, seg=1)
extrudar(arredondar(ret(X - 4, X + 4, -5.2, 10.5), 1.2, 3), 86.2, 86.5, "plastico", ch=.1, seg=1); torno([(2.3, 86.4), (2.3, 86.75), (0, 86.8)], (X, 0, 3.4), "acetinado", seg=28); torno([(1.2, 86.4), (1.2, 86.7), (0, 86.75)], (X, 0, 8.1), "latao", seg=18)

# ---------- fecha ----------
for o in PECAS:
    if o["grupo"] == "sapata": o.data.transform(Matrix.Translation((0, 66, 0)) @ Matrix.Diagonal((1, .88, 1, 1)) @ Matrix.Translation((0, -66, 0)))
tri = 0; POR = {g: [o for o in PECAS if o["grupo"] == g] for g in ("camera", "sapata")}
for g in ("camera", "sapata"):
    sel = POR[g]
    for o in bpy.data.objects: o.select_set(o in sel)
    bpy.context.view_layer.objects.active = sel[0]
    with bpy.context.temp_override(active_object=sel[0], selected_editable_objects=sel): bpy.ops.object.join()
    o = sel[0]; o.name = g; modificar(o, "TRIANGULATE", keep_custom_normals=True); n = len(o.data.polygons); tri += n; print(g, n, "triângulos,", len(o.data.materials), "materiais")
bpy.ops.wm.save_as_mainfile(filepath=f"{PASTA}/om2.blend")
