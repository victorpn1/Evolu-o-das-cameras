"""Máquina de bebida por modelagem procedural (Blender por script). Mesmas medidas, marca e bebidas de jogo/vending3d.js.
Uso: python3 modelar.py <pasta dos desenhos> <marca 0 ou 1>   ->  maquina-<n>.blend
Eixos do jogo: x para a direita, y para cima, z para a frente (a frente da máquina é z = FUNDO)."""
import sys, math, bpy, bmesh, numpy as np
from mathutils import Vector, Matrix
PASTA, N = sys.argv[1], int(sys.argv[2])
MARCA = [dict(cor=(0xe6, 0xea, 0xec), quentes=6, sorteio=0), dict(cor=(0xb3, 0x21, 0x1c), quentes=10, sorteio=3)][N]
L, FUNDO, ALTO = .99, .70, 1.83
VX0, VX1, VY0, VY1 = .065, .925, .885, 1.655            # vitrine
RECUO, COLUNAS, FILAS = .13, 10, [1.42, 1.165, .92]
PORTA = FUNDO - .152                                    # onde a porta começa
bpy.ops.wm.read_factory_settings(use_empty=True)
cena = bpy.context.scene
srgb = lambda c: tuple(((v / 255) / 12.92 if v / 255 <= .04045 else ((v / 255 + .055) / 1.055) ** 2.4) for v in c)
hexa = lambda h: srgb((h >> 16, h >> 8 & 255, h & 255))
MATS = {}
def material(nome, cor=0xffffff, rug=.5, metal=0.):
    m = MATS[nome] = bpy.data.materials.new(nome); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*(cor if isinstance(cor, tuple) else hexa(cor)), 1); b.inputs["Roughness"].default_value = rug; b.inputs["Metallic"].default_value = metal
for a in [("corpo", srgb(MARCA["cor"]), .32), ("painel", 0xffffff, .35), ("rotulos", 0xffffff, .25), ("placas", 0xffffff, .4), ("letreiro", 0xffffff, .4), ("claro", 0xf3f6f8, .45), ("prata", 0xc3c6c9, .34, .7), ("inox", 0xc4c7ca, .24, 1.), ("preto", 0x1a1b1e, .45),
          ("fresta", 0x08090a, .8), ("borracha", 0x121213, .85), ("fume", 0x2a3036, .1), ("vidro", 0xffffff, .03), ("led", 0xffffff, .5), ("botao", 0x9fe3ff, .3), ("esgotado", 0xff4a2c, .3), ("visor", 0xff5a20, .4), ("verde", 0x46ff7a, .4), ("toque", 0x3fa8ff, .4)]: material(*a)

pt = lambda x, y, z: Vector((x, -z, y))
PECAS = []
def objeto(bm, mat, uv=None, liso=35):
    """bm -> objeto com material, normais suaves e uv(co no eixo do jogo) opcional"""
    me = bpy.data.meshes.new("p"); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); lay = bm.loops.layers.uv.verify()
    if uv:
        for f in bm.faces:
            for lo in f.loops: c = lo.vert.co; lo[lay].uv = uv(c.x, c.z, -c.y)
    bm.to_mesh(me); bm.free(); me.uv_layers[0].name = "uv0"; me.materials.append(MATS[mat]); me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(liso))
    o = bpy.data.objects.new(mat, me); cena.collection.objects.link(o); PECAS.append(o); return o
def cubo(x0, x1, y0, y1, z0, z1, ch=0, seg=2, cantos=None):
    """caixa chanfrada; cantos='z' arredonda só as quinas que correm para o fundo"""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = pt(x0 + (v.co.x + .5) * (x1 - x0), y0 + (v.co.z + .5) * (y1 - y0), z0 + (.5 - v.co.y) * (z1 - z0))
    if ch:
        es = [e for e in bm.edges if not cantos or abs((e.verts[0].co - e.verts[1].co).normalized().y) > .9]
        bmesh.ops.bevel(bm, geom=es, offset=ch, segments=seg, profile=.5, affect="EDGES", clamp_overlap=True)
    return bm
def caixa(x0, x1, y0, y1, z0, z1, mat, ch=.002, seg=1, uv=None, cantos=None): return objeto(cubo(x0, x1, y0, y1, z0, z1, ch, seg, cantos), mat, uv)
def modificar(o, tipo, **k):
    m = o.modifiers.new(tipo, tipo)
    for a, b in k.items(): setattr(m, a, b)
    return m
def aplicar(o):
    g = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(g), preserve_all_data_layers=True, depsgraph=g); o.modifiers.clear(); o.data = me
def furar(o, *cortes, quina=.003, seg=2):
    """abre vãos de verdade e quebra as quinas novas"""
    for bm in cortes:
        c = objeto(bm, "fresta"); PECAS.remove(c); m = modificar(o, "BOOLEAN", operation="DIFFERENCE", solver="EXACT", object=c); aplicar(o); bpy.data.objects.remove(c)
    while len(o.data.materials) > 1: o.data.materials.pop()
    o.data.polygons.foreach_set("material_index", [0] * len(o.data.polygons))
    if quina: modificar(o, "BEVEL", width=quina, segments=seg, limit_method="ANGLE", angle_limit=math.radians(50), use_clamp_overlap=True); aplicar(o)
    o.data.polygons.foreach_set("use_smooth", [True] * len(o.data.polygons)); o.data.set_sharp_from_angle(angle=math.radians(35)); modificar(o, "WEIGHTED_NORMAL", keep_sharp=True); aplicar(o)
    return o
def mover(o, m): o.data.transform(m); return o
def girar(o, x, y, z, ang, eixo="X"): p = pt(x, y, z); return mover(o, Matrix.Translation(p) @ Matrix.Rotation(ang, 4, eixo) @ Matrix.Translation(-p))
def torno(perfil, x, y, z, mat, seg=20, arco=math.radians(220), uv=None, dentes=0, liso=32):
    """perfil (raio, altura) girado em volta de y; só o arco virado para a frente quando arco < 2 pi"""
    bm = bmesh.new(); lay = bm.loops.layers.uv.verify(); cheio = arco > 6.2; n = seg if cheio else seg + 1; aneis = []
    for r, h in perfil:
        aneis.append([bm.verts.new(pt(x + math.sin(a) * r, y + h, z + math.cos(a) * r)) for a in [(-arco / 2 + arco * i / seg) for i in range(n)]])
    alto = perfil[-1][1]
    for j in range(len(perfil) - 1):
        for i in range(seg):
            k = (i + 1) % n; f = bm.faces.new([aneis[j][i], aneis[j][k], aneis[j + 1][k], aneis[j + 1][i]])
            if uv:
                for lo, (u, v) in zip(f.loops, [(i / seg, perfil[j][1] / alto), ((i + 1) / seg, perfil[j][1] / alto), ((i + 1) / seg, perfil[j + 1][1] / alto), (i / seg, perfil[j + 1][1] / alto)]): lo[lay].uv = uv(u, v)
    me = bpy.data.meshes.new("t"); bm.to_mesh(me); bm.free(); me.uv_layers[0].name = "uv0"; me.materials.append(MATS[mat]); me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(liso))
    o = bpy.data.objects.new(mat, me); cena.collection.objects.link(o); PECAS.append(o); return o
def disco(x, y, z0, z1, r, mat, seg=24, ch=.001):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=z1 - z0)
    bmesh.ops.transform(bm, matrix=Matrix.Translation(pt(x, y, (z0 + z1) / 2)) @ Matrix.Rotation(math.pi / 2, 4, "X"), verts=bm.verts)
    if ch: bmesh.ops.bevel(bm, geom=[e for e in bm.edges if e.calc_face_angle(0) > 1], offset=ch, segments=1, affect="EDGES")
    return objeto(bm, mat)
zf = FUNDO

# ---------- gabinete: chapa dobrada, painel lateral estampado, respiros e pés ----------
gab = caixa(.008, L - .008, .09, ALTO - .014, 0, PORTA - .010, "corpo", .010, 2)
cortes = []
for x0, x1 in [(-.02, .0115), (L - .0115, L + .02)]:
    cortes.append(cubo(x0, x1, .52, ALTO - .12, .06, PORTA - .07, .03, 4, None))             # estampado raso
    cortes.append(cubo(x0 - .02 if x0 < 0 else L - .035, .035 if x0 < 0 else x1 + .02, .16, .42, .08, .40, 0))    # vão da grade
furar(gab, *cortes, quina=.0025)
for s in (0, 1):
    X = lambda a: a if s == 0 else L - a
    caixa(*sorted((X(.034), X(.036))), .16, .42, .08, .40, "fresta", 0)
    for i in range(10):                                                                        # lâminas inclinadas
        y = .178 + i * .0255; o = caixa(*sorted((X(.010), X(.032))), y - .0012, y + .0012, .082, .398, "corpo", 0); girar(o, X(.021), y, .24, math.radians(28 if s == 0 else -28), "Y")
    for y, z in [(.47, .05), (.47, PORTA - .05), (ALTO - .07, .05), (ALTO - .07, PORTA - .05)]:       # parafusos
        o = disco(0, 0, 0, .003, .007, "inox", 6, .0006); mover(o, Matrix.Translation(pt(X(.008), y, z)) @ Matrix.Rotation(math.radians(90 if s else -90), 4, "Z"))
caixa(.014, L - .014, .10, ALTO - .02, PORTA - .011, PORTA + .001, "borracha", 0)                    # vedação entre porta e gabinete
caixa(-.004, L + .004, ALTO - .013, ALTO + .010, -.002, zf + .006, "prata", .004, 2)                # tampo
for x in (.09, L - .09):
    for z in (.10, zf - .12):
        torno([(.0001, 0), (.034, 0), (.034, .010), (.014, .016), (.014, .095)], x, 0, z, "inox", 14, 2 * math.pi)
        torno([(.022, .028), (.022, .042), (.0001, .042)], x, 0, z, "prata", 6, 2 * math.pi)
for x, d in ((.012, -1), (L - .012, 1)):                                                         # esquadro de fixação no chão
    caixa(*sorted((x, x + d * .05)), 0, .005, .42, .48, "prata", .001); caixa(*sorted((x, x + d * .005)), 0, .13, .42, .48, "prata", .001); torno([(.010, .005), (.010, .014), (.0001, .014)], x + d * .031, 0, .45, "inox", 6, 2 * math.pi)
rod = caixa(.035, L - .035, .018, .088, zf - .075, zf - .055, "preto", .003)                          # rodapé com respiro
furar(rod, *[cubo(.10 + i * .0665, .15 + i * .0665, .032, .074, zf - .064, zf - .03, .006, 2, "z") for i in range(12)], quina=0)

# ---------- porta: uma peça só, com os vãos cortados nela ----------
BOCA = (.105, .645, .165, .330); PX, PW = .735, .185; TROCO = (PX + .045, PX + PW - .045, .455, .530)
vao = lambda g=0, z=zf - RECUO: cubo(VX0 - g, VX1 + g, VY0 - g, VY1 + g, z, zf + .1, .014 + g, 4, "z")
porta = caixa(0, L, .088, ALTO - .016, PORTA, zf, "corpo", .012, 3)
furar(porta, vao(), cubo(*BOCA, zf - .125, zf + .1, .012, 3, "z"), cubo(*TROCO, zf - .055, zf + .1, .010, 3, "z"), quina=.004, seg=2)
for y in (.22, .95, 1.66): torno([(.0001, 0), (.0085, 0), (.0085, .046), (.0001, .046)], -.004, y, PORTA - .005, "inox", 10, 2 * math.pi); torno([(.0001, .049), (.0085, .049), (.0085, .095), (.0001, .095)], -.004, y, PORTA - .005, "inox", 10, 2 * math.pi)
# frente de baixo impressa: chapa fina encaixada na porta
U = lambda x, y, z: ((x - .004) / (L - .008), (y - .075) / .80)
pain = caixa(.014, L - .014, .102, .862, zf - .002, zf + .0022, "painel", .008, 3, cantos="z")
furar(pain, cubo(*BOCA, zf - .1, zf + .1, .012, 3, "z"), cubo(*TROCO, zf - .1, zf + .1, .010, 3, "z"), quina=.0008, seg=1)
for lo in pain.data.loops: c = pain.data.vertices[lo.vertex_index].co; pain.data.uv_layers["uv0"].data[lo.index].uv = U(c.x, c.z, 0)

# ---------- vitrine ----------
moldura = objeto(vao(.017, zf - .004), "prata"); furar(moldura, vao(.0, zf - .1), cubo(-1, 2, 0, 3, zf + .009, 1), quina=.0025, seg=2)
borr = objeto(vao(-.0002, zf - .008), "borracha"); furar(borr, vao(-.006, zf - .1), cubo(-1, 2, 0, 3, zf - .001, 1), quina=0)
objeto(vao(-.004, zf - .0055), "vidro"); v = PECAS[-1]; bm = bmesh.new(); bm.from_mesh(v.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.normal.y > -.9 or -f.calc_center_median().y < zf], context="FACES"); bm.to_mesh(v.data); bm.free(); mover(v, Matrix.Translation((0, .1035, 0)))
i = .0012; zb = zf - RECUO
caixa(VX0 + i, VX1 - i, VY0 + i, VY1 - i, zb + .0005, zb + .003, "claro", 0)
for a, b, c, d in [(VX0 + i, VX0 + .003, VY0 + .012, VY1 - .012), (VX1 - .003, VX1 - i, VY0 + .012, VY1 - .012), (VX0 + .012, VX1 - .012, VY1 - .003, VY1 - i), (VX0 + .012, VX1 - .012, VY0 + i, VY0 + .003)]: caixa(a, b, c, d, zb, zf - .012, "claro", 0)
for x in (VX0 + .010, VX1 - .010): caixa(x - .005, x + .005, VY0 + .02, VY1 - .02, zf - .030, zf - .022, "led", .002)       # barras de luz
caixa(VX0 + .03, VX1 - .03, VY1 - .013, VY1 - .005, zf - .045, zf - .030, "led", .002)

def folha(c, l, n=4): return lambda u, v: ((c + .004 + u * .992) / n, 1 - (l + 1 - (.004 + v * .992)) / n)
# recipientes: altura e raio em metros, com gomos, ombro, anel do gargalo e tampa
def pet500(k):
    gomo = lambda a, b, n, r, f: [p for i in range(n) for p in ((r, a + (b - a) * i / n), (r - f, a + (b - a) * (i + .5) / n))] + [(r, b)]
    if k % 3 == 0: return [(.022, 0), (.0285, .003), (.031, .010)] + gomo(.014, .074, 4, .031, .0016) + [(.0308, .077), (.0308, .137), (.031, .140), (.0295, .150), (.024, .165), (.016, .177), (.0125, .182), (.0125, .184), (.0150, .1845), (.0150, .1862), (.0128, .187), (.0142, .1885), (.0142, .2005), (.0128, .202), (.0001, .202)]
    if k % 3 == 1: return [(.020, 0), (.0280, .003), (.0305, .012), (.0305, .040), (.0275, .050), (.0275, .056), (.0308, .066), (.0308, .137), (.0300, .146), (.0262, .160), (.0185, .172), (.0125, .180), (.0125, .184), (.0150, .1845), (.0150, .1862), (.0128, .187), (.0142, .1885), (.0142, .2005), (.0128, .202), (.0001, .202)]
    return [(.023, 0), (.0295, .003), (.0312, .009), (.0312, .022), (.0302, .025), (.0312, .028), (.0312, .070), (.0305, .073), (.0305, .137), (.0312, .140), (.0300, .152), (.0215, .172), (.0135, .181), (.0125, .184), (.0150, .1845), (.0150, .1862), (.0128, .187), (.0142, .1885), (.0142, .2005), (.0128, .202), (.0001, .202)]
CURTA = [(.023, 0), (.0300, .003), (.0325, .009), (.0325, .020), (.0312, .023), (.0325, .026), (.0325, .036), (.0318, .038), (.0318, .092), (.0325, .094), (.0310, .106), (.0250, .121), (.0150, .132), (.0140, .134), (.0165, .1345), (.0165, .1362), (.0145, .137), (.0158, .1385), (.0158, .1505), (.0142, .152), (.0001, .152)]
LATA_ = [(.0235, .002), (.0255, 0), (.0275, .003), (.0305, .010), (.0305, .110), (.0268, .1175), (.0262, .119), (.0275, .1205), (.0272, .122), (.0258, .1218), (.0250, .1185), (.0001, .1185)]
for l, py in enumerate(FILAS):
    caixa(VX0 + .004, VX1 - .004, py - .006, py, zb + .003, zf - .040, "prata", .0015)                                  # prateleira
    trilho = caixa(VX0 + .020, VX1 - .020, py - .060, py + .003, zf - .037, zf - .032, "prata", .0015, 1); ang = math.radians(-8); girar(trilho, 0, py, zf - .035, ang)
    vw = (VX1 - VX0)
    for c in range(COLUNAS):
        s = MARCA["sorteio"]; x = VX0 + .020 + (vw - .040) * (c + .5) / COLUNAS; larg = (vw - .040) / COLUNAS
        k = (c * 3 + l * 5 + s + c // 4) % 8
        if l == 2: q = (c + c // 3 + s) % 8; torno(LATA_, x, py + .0005, zf - .080, "rotulos", 28, 2 * math.pi, uv=lambda u, v, f=folha(q % 4, 2 + q // 4): f(min(1, max(0, (u - .5) * 360 / 220 + .5)), v))   # vista de cima: volta inteira
        else: torno(pet500(k) if (c + l * 2 + s) % 10 < 7 else CURTA, x, py + .0005, zf - .080, "rotulos", 20, uv=folha(k % 4, k // 4))
        # etiqueta e botão, um a um
        x0, x1, y0, y1 = x - larg / 2 + .004, x + larg / 2 - .004, py - .0335, py + .001
        et = caixa(x0, x1, y0, y1, zf - .033, zf - .0305, "placas", .0006, 1, lambda X, Y, Z, x0=x0, x1=x1, y0=y0, y1=y1, l=l, c=c: ((c + .01 + .98 * (X - x0) / (x1 - x0)) / 10, 1 - (256 + l * 200 + 198 - 196 * (Y - y0) / (y1 - y0)) / 1024))
        aro = caixa(x - .030, x + .030, py - .0560, py - .0375, zf - .034, zf - .0275, "preto", .003, 2); vende = (c * 7 + l * 3 + s) % 11 != 0
        bo = caixa(x - .0255, x + .0255, py - .0530, py - .0405, zf - .030, zf - .0245, "botao" if vende else "esgotado", .0028, 2)
        for o in (et, aro, bo): girar(o, 0, py, zf - .035, ang)

# ---------- letreiro: caixa de acrílico acesa ----------
caixa(.045, L - .045, 1.683, 1.803, zf - .002, zf + .005, "preto", .003, 2)
caixa(.050, L - .050, 1.688, 1.798, zf + .001, zf + .010, "letreiro", .004, 2, lambda x, y, z: ((x - .05) / (L - .1), 1 - (252 - 248 * (y - 1.688) / .11) / 1024))

# ---------- pagamento ----------
mod = caixa(PX, PX + PW, .43, .84, zf + .001, zf + .013, "prata", .010, 3, cantos="z")
furar(mod, cubo(*TROCO, zf - .1, zf + .1, .010, 3, "z"), cubo(PX + .020, PX + .108, .772, .818, zf + .007, zf + .1, .004, 2, "z"), quina=.002, seg=2)
caixa(PX + .0205, PX + .1075, .7725, .8175, zf + .006, zf + .0085, "fume", 0)                                            # visor
SEG = {"1": "bc", "3": "abgcd", "0": "abcdef"}
for i, n in enumerate("130"):
    cx, cy, w, h = PX + .042 + i * .022, .795, .0062, .0125
    pos = dict(a=(0, h, 1), g=(0, 0, 1), d=(0, -h, 1), b=(w, h / 2, 0), c=(w, -h / 2, 0), e=(-w, -h / 2, 0), f=(-w, h / 2, 0))
    for t in SEG[n]: a, b, deitado = pos[t]; A, B = (.0050, .0012) if deitado else (.0012, .0052); caixa(cx + a - A, cx + a + A, cy + b - B, cy + b + B, zf + .0085, zf + .0092, "visor", .0008, 1, cantos="z")
nota = caixa(PX + .018, PX + PW - .018, .708, .756, zf + .010, zf + .030, "preto", .006, 3); furar(nota, cubo(PX + .034, PX + PW - .034, .7295, .7345, zf + .012, zf + .1, .001, 1, "z"), quina=.0012, seg=1)
for x in (PX + .026, PX + PW - .030): caixa(x, x + .004, .722, .742, zf + .0295, zf + .031, "verde", .001)
moeda = disco(PX + .1465, .795, zf + .011, zf + .020, .0215, "inox", 32, .0025); furar(moeda, cubo(PX + .1450, PX + .1480, .781, .809, zf + .012, zf + .1, .001, 1, "z"), quina=.0008, seg=1)
disco(PX + .1465, .688, zf + .012, zf + .017, .015, "preto", 24); al = caixa(PX + .128, PX + .165, .683, .693, zf + .016, zf + .032, "inox", .004, 3); girar(al, PX + .1465, .688, zf, math.radians(12), "Y")   # devolução
caixa(PX + .018, PX + .117, .590, .693, zf + .011, zf + .026, "preto", .007, 3)                                             # leitor
AD = lambda x0, x1, y0, y1, k: (lambda x, y, z: ((k * 340 + 4 + 332 * (x - x0) / (x1 - x0)) / 2048, 1 - (1022 - 164 * (y - y0) / (y1 - y0)) / 1024))
def adesivo(x0, x1, y0, y1, z, k): return caixa(x0, x1, y0, y1, z - .001, z + .0006, "placas", .002, 2, AD(x0, x1, y0, y1, k), "z")
anel = caixa(PX + .029, PX + .106, .601, .682, zf + .024, zf + .0272, "toque", .010, 4, cantos="z"); furar(anel, cubo(PX + .032, PX + .103, .604, .679, zf, zf + .1, .008, 4, "z"), quina=0)
adesivo(PX + .036, PX + .099, .626, .657, zf + .0265, 3)
adesivo(PX + .125, PX + .172, .625, .650, zf + .0135, 5)
abat = caixa(TROCO[0] + .003, TROCO[1] - .003, TROCO[2] + .022, TROCO[3] - .003, zf + .001, zf + .004, "fume", .003, 2); girar(abat, 0, TROCO[3], zf, math.radians(7))
caixa(TROCO[0] - .004, TROCO[1] + .004, TROCO[2] - .008, TROCO[2] + .006, zf + .010, zf + .024, "inox", .003, 2)
caixa(TROCO[0] + .001, TROCO[1] - .001, TROCO[2] + .001, TROCO[2] + .004, zf - .054, zf, "inox", 0)

# ---------- gaveta ----------
aro = caixa(BOCA[0] - .018, BOCA[1] + .018, BOCA[2] - .018, BOCA[3] + .018, zf - .001, zf + .014, "preto", .016, 4, cantos="z"); furar(aro, cubo(*BOCA, zf - .1, zf + .1, .012, 3, "z"), quina=.004, seg=2)
caixa(BOCA[0] + .001, BOCA[1] - .001, BOCA[2] + .001, BOCA[3] - .001, zf - .124, zf - .121, "preto", 0)
for a in (BOCA[0] + .0008, BOCA[1] - .0025): caixa(a, a + .0017, BOCA[2] + .01, BOCA[3] - .01, zf - .122, zf - .004, "preto", 0)
caixa(BOCA[0] + .01, BOCA[1] - .01, BOCA[3] - .0025, BOCA[3] - .0008, zf - .122, zf - .004, "preto", 0)
fd = caixa(BOCA[0] + .002, BOCA[1] - .002, BOCA[2] + .003, BOCA[2] + .007, zf - .122, zf - .002, "inox", .001); girar(fd, 0, BOCA[2], zf, math.radians(5))
aba = caixa(BOCA[0] + .004, BOCA[1] - .004, BOCA[2] + .050, BOCA[3] - .004, zf - .003, zf + .003, "fume", .003, 2); girar(aba, 0, BOCA[3], zf, math.radians(9))
pux = caixa(BOCA[0] + .17, BOCA[1] - .17, BOCA[2] + .052, BOCA[2] + .064, zf - .001, zf + .012, "preto", .003, 2); girar(pux, 0, BOCA[3], zf, math.radians(9))
# uma lata esperando lá embaixo, deitada
lt = torno(LATA_, 0, 0, 0, "rotulos", 20, 2 * math.pi, uv=folha(1, 2)); mover(lt, Matrix.Translation(pt(.36, BOCA[2] + .040, zf - .052)) @ Matrix.Rotation(math.radians(90), 4, "Y"))
adesivo(.300, .450, BOCA[3] + .024, BOCA[3] + .024 + .040, zf + .003, 2)
adesivo(PX + .010, PX + .095, .368, .410, zf + .003, 0); adesivo(PX + .110, PX + .175, .374, .406, zf + .003, 1); adesivo(VX1 - .085, VX1 - .025, VY1 - .055, VY1 - .025, zf - .0035, 4)
# tranca com chave em T
disco(.9575, .985, zf - .001, zf + .006, .0165, "inox", 32, .002); caixa(.951, .964, .935, 1.035, zf + .004, zf + .013, "prata", .005, 3); disco(.9575, .985, zf + .011, zf + .0165, .009, "inox", 24, .0015); caixa(.9566, .9584, .981, .989, zf + .016, zf + .0168, "fresta", 0)

# ---------- junta tudo ----------
for o in bpy.data.objects: o.select_set(o in PECAS)
bpy.context.view_layer.objects.active = PECAS[0]; bpy.ops.object.join(); o = bpy.context.object; o.name = "maquina"
me = o.data; uniq = {}; idx = np.empty(len(me.polygons), int); me.polygons.foreach_get("material_index", idx); nomes = [m.name for m in me.materials]
modificar(o, "TRIANGULATE", keep_custom_normals=True); aplicar(o)
print("triângulos:", len(o.data.polygons), "materiais:", sorted(set(nomes)))
bpy.ops.wm.save_as_mainfile(filepath=f"{PASTA}/maquina-{N}.blend")
