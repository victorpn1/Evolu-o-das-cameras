"""Ferramentas comuns das construções do Chureito: peças por regra, em metros, y para cima e z para a frente.
Cada peça guarda a posição, o material, a textura em metros (u ao comprido da peça) e um tom próprio, para duas tábuas nunca saírem iguais."""
import math, sys, bpy, numpy as np
from math import pi, sin, cos
SORTE = np.random.default_rng(1963)

def srgb(h): return [(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in ((h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255)]
def mover(x=0, y=0, z=0, rx=0, ry=0, rz=0):
    """como no jogo: gira em x, y, z e depois desloca"""
    a, b = cos(rx), sin(rx); c, d = cos(ry), sin(ry); e, f = cos(rz), sin(rz)
    X = np.array([[1, 0, 0], [0, a, -b], [0, b, a]]); Y = np.array([[c, 0, d], [0, 1, 0], [-d, 0, c]]); Z = np.array([[e, -f, 0], [f, e, 0], [0, 0, 1]])
    M = np.eye(4); M[:3, :3] = Y @ X @ Z; M[:3, 3] = (x, y, z); return M
girar = lambda k: mover(ry=k * pi / 2)

class Obra:
    def __init__(s): s.mats = {}; s.V = []; s.F = []; s.UV = []; s.MI = []; s.C = []; s.n = 0; s.M = np.eye(4); s.grupos = []; s.aberto = None
    def material(s, nome, cor, rug=.7, metal=0, tex=None, metros=1., liso=False): s.mats[nome] = dict(i=len(s.mats), cor=cor, rug=rug, metal=metal, tex=tex, metros=metros, liso=liso)
    def grupo(s, nome):
        """daqui em diante, as peças são de outro objeto do mesmo arquivo, com o próprio zero"""
        s.grupos.append((nome, len(s.F), s.n)); s.aberto = nome
    def com(s, M):
        """tudo o que entrar no bloco `with` nasce movido por M"""
        o = s
        class C:
            def __enter__(c): c.a = o.M; o.M = o.M @ M
            def __exit__(c, *a): o.M = c.a
        return C()
    def por(s, V, F, UV, mat, tom=None, M=None):
        """V (n,3); F lista de faces; UV por canto, em metros"""
        T = s.M if M is None else s.M @ M; V = np.asarray(V, float) @ T[:3, :3].T + T[:3, 3]; m = s.mats[mat]
        if np.linalg.det(T[:3, :3]) < 0: F = [f[::-1] for f in F]; UV = [u[::-1] for u in UV]
        t = 1 + SORTE.uniform(-.07, .05) if tom is None else tom; t = np.broadcast_to(np.asarray(t, float), (len(V),))
        s.V.append(V); s.F += [[i + s.n for i in f] for f in F]; s.UV += [[(a / m["metros"], b / m["metros"]) for a, b in u] for u in UV]; s.MI += [m["i"]] * len(F); s.C.append(t); s.n += len(V)
    def caixa(s, x, y, z, w, h, d, mat, rx=0, ry=0, rz=0, tira="", ch=0, tom=None):
        """caixa apoiada em y. tira: faces escondidas (x X y Y z Z = lado menos, lado mais). ch: chanfro dos quatro cantos ao comprido"""
        s.barra_em(mover(x, y + h / 2, z, rx, ry, rz), w, h, d, mat, tira, ch, tom)
    def barra_em(s, M, w, h, d, mat, tira="", ch=0, tom=None):
        a, b, c = w / 2, h / 2, d / 2; F = []; UV = []; V = []; L = max(w, h, d); o = SORTE.uniform(0, 7, 2)
        def face(p, u, v):  # u: direção ao comprido
            i = len(V); V.extend(p); F.append([i + k for k in range(len(p))]); UV.append([(np.dot(q, u) + o[0], np.dot(q, v) + o[1]) for q in p])
        E = np.eye(3); eixo = int(np.argmax([w, h, d]))
        def par(n):  # a direção comprida da peça vira u, menos na ponta
            r = [k for k in range(3) if k != n]; return (E[r[0]], E[r[1]]) if r[0] == eixo or eixo == n and [w, h, d][r[0]] >= [w, h, d][r[1]] else (E[r[1]], E[r[0]])
        if ch:  # chanfra as arestas ao comprido do eixo maior
            i, j = [k for k in range(3) if k != eixo]; m = [a, b, c]; A, B, C = m[i], m[j], m[eixo]; q = ch
            pts = [(-A + q, -B), (A - q, -B), (A, -B + q), (A, B - q), (A - q, B), (-A + q, B), (-A, B - q), (-A, -B + q)]
            def P(u, v, t): r = np.zeros(3); r[i], r[j], r[eixo] = u, v, t; return r
            inv = (np.cross(E[i], E[j])[eixo] < 0); nm = "xyz"
            nomes = [nm[j], None, nm[i].upper(), None, nm[j].upper(), None, nm[i], None]
            for k in range(8):
                if nomes[k] and nomes[k] in tira: continue
                p, r = pts[k], pts[(k + 1) % 8]; f = [P(*p, -C), P(*r, -C), P(*r, C), P(*p, C)]; f = f[::-1] if inv else f; n = E[j] if k in (2, 3, 6, 7) else E[i]; face(f, E[eixo], n)
            for sg, nn in ((-1, nm[eixo]), (1, nm[eixo].upper())):
                if nn in tira: continue
                f = [P(*p, sg * C) for p in pts]; f = f if (sg > 0) != inv else f[::-1]; face(f, E[i], E[j])
        else:
            for n, sg, nome in ((0, -1, "x"), (0, 1, "X"), (1, -1, "y"), (1, 1, "Y"), (2, -1, "z"), (2, 1, "Z")):
                if nome in tira: continue
                m = [a, b, c]; i, j = [(1, 2), (2, 0), (0, 1)][n]; p = []
                for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1)): r = np.zeros(3); r[n], r[i], r[j] = sg * m[n], u * m[i], v * m[j]; p.append(r)
                face(p if sg > 0 else p[::-1], *par(n))
        s.por(V, F, UV, mat, tom, M)
    def viga(s, p, q, w, h, mat, tira="", ch=0, tom=None, cima=(0, 1, 0), ponta=None, folga=0):
        """barra de p a q (o meio da seção), largura w e altura h. ponta: material da tampa em q"""
        p, q = np.array(p, float), np.array(q, float); d = q - p; L = np.linalg.norm(d); d /= L; x = np.cross(cima, d); x /= np.linalg.norm(x); y = np.cross(d, x); M = np.eye(4); M[:3, 0], M[:3, 1], M[:3, 2], M[:3, 3] = x, y, d, (p + q) / 2
        s.barra_em(M, w, h, L + folga, mat, tira + ("Z" if ponta else ""), ch, tom)
        if ponta: N = M.copy(); N[:3, 3] = q + d * (.012 + folga / 2); s.barra_em(N, w + .012, h + .012, .03, ponta, "z", 0, 1)
    def malha(s, P, mat, uv, tom=None, vira=False):
        """grade de pontos P[j][i]; uv igual, em metros"""
        P = np.asarray(P, float); uv = np.asarray(uv, float); m, n = P.shape[:2]; F = []; U = []
        for j in range(m - 1):
            for i in range(n - 1):
                k = [(j, i), (j, i + 1), (j + 1, i + 1), (j + 1, i)]; k = k[::-1] if vira else k; F.append([a * n + b for a, b in k]); U.append([tuple(uv[a, b]) for a, b in k])
        s.por(P.reshape(-1, 3), F, U, mat, 1 if tom is None else tom)
    def torno(s, perfil, mat, x=0, y=0, z=0, seg=24, M=None, tom=None, giro=0, volta=2 * pi):
        """perfil (raio, altura), de baixo para cima por fora"""
        P = [[(r * sin(giro + volta * i / seg), h, r * cos(giro + volta * i / seg)) for i in range(seg + 1)] for r, h in perfil]; c = np.r_[0, np.cumsum([math.dist(a, b) for a, b in zip(perfil, perfil[1:])])]; R = max(r for r, _ in perfil)
        uv = [[(volta * R * i / seg, c[j]) for i in range(seg + 1)] for j in range(len(perfil))]
        with s.com(mover(x, y, z) if M is None else M): s.malha(P, mat, uv, tom)
    def tubo(s, pts, r, mat, lados=6, tom=None):
        pts = [np.array(p, float) for p in pts]; P = []; ant = None; c = [0]
        for i, p in enumerate(pts):
            d = pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]; d /= np.linalg.norm(d); a = ant if ant is not None else (np.array([0, 1, 0]) if abs(d[1]) < .9 else np.array([1, 0, 0])); x = np.cross(a, d); x /= np.linalg.norm(x); y = np.cross(d, x); ant = y; R = r[i] if hasattr(r, "__len__") else r
            P.append([p + R * (x * cos(2 * pi * k / lados) + y * sin(2 * pi * k / lados)) for k in range(lados + 1)]); i and c.append(c[-1] + np.linalg.norm(p - pts[i - 1]))
        s.malha(P, mat, [[(k * 2 * pi * (r if not hasattr(r, "__len__") else r[0]) / lados, c[i]) for k in range(lados + 1)] for i in range(len(pts))], tom)
    def recorte(s, contorno, e, mat, M=None, tom=None, costas=True):
        """tábua recortada: contorno no plano xy (anti-horário), espessura e em z"""
        import mathutils.geometry as g; n = len(contorno); T = g.tessellate_polygon([[(*p, 0) for p in contorno]]); V = [(*p, e / 2) for p in contorno] + [(*p, -e / 2) for p in contorno]; F = []; U = []
        area = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(contorno, contorno[1:] + contorno[:1]))
        for t in T:
            t = list(t); p, q, r = (contorno[i] for i in t); a = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); t = t if a > 0 else t[::-1]; F.append(t); U.append([contorno[i] for i in t])
            if costas: F.append([i + n for i in t[::-1]]); U.append([contorno[i] for i in t[::-1]])
        for i in range(n): k = (i + 1) % n; f = [i + n, k + n, k, i]; f = f if area > 0 else f[::-1]; F.append(f); U.append([(V[q][0] + V[q][2], V[q][1]) for q in f])
        s.por(V, F, U, mat, tom, M)

    # ---------- Blender: junta tudo, grava a sombra dos cantos e exporta ----------
    def fechar(s, pasta, nome, texturas, lado=1024, amostras=48, alcance=1.6, so_ver=False):
        import bpy, bmesh, json, struct, io; from PIL import Image
        bpy.ops.wm.read_factory_settings(use_empty=True); c = bpy.context.scene; me = bpy.data.meshes.new(nome); V = np.concatenate(s.V); C = np.concatenate(s.C); AFASTA = 40; lim = [g[2] for g in s.grupos] + [len(V)]
        for i in range(1, len(s.grupos)): V[lim[i]:lim[i + 1], 0] += AFASTA * i  # separados, para um não escurecer o outro
        me.from_pydata(V.tolist(), [], s.F); uv = me.uv_layers.new(name="uv0"); uv.data.foreach_set("uv", np.array([v for f in s.UV for p in f for v in p], np.float32)); me.polygons.foreach_set("material_index", s.MI)
        cor = me.color_attributes.new("cor", "FLOAT_COLOR", "POINT"); cor.data.foreach_set("color", np.c_[C, C, C, np.ones(len(C))].astype(np.float32).ravel()); me.color_attributes.active_color = cor
        for n, m in s.mats.items():
            b = bpy.data.materials.new(n); b.use_nodes = True; p = b.node_tree.nodes["Principled BSDF"]; p.inputs["Base Color"].default_value = (*srgb(m["cor"]), 1); p.inputs["Roughness"].default_value = m["rug"]; p.inputs["Metallic"].default_value = m["metal"]; me.materials.append(b)
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.triangulate(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); me.validate(); o = bpy.data.objects.new(nome, me); c.collection.objects.link(o); o.select_set(True); bpy.context.view_layer.objects.active = o
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(38)); mi = np.empty(len(me.polygons), int); me.polygons.foreach_get("material_index", mi); print(nome, len(me.polygons), "triângulos;", {n: int((mi == m["i"]).sum()) for n, m in s.mats.items()}, flush=True)
        if not so_ver:
            ts = c.tool_settings; ts.use_uv_select_sync = False; c.render.engine = "CYCLES"; c.cycles.samples = amostras; img = bpy.data.images.new("ao", lado, lado, float_buffer=True); img.colorspace_settings.name = "Non-Color"
            me.uv_layers.new(name="uv1", do_init=False); me.uv_layers.active = me.uv_layers["uv1"]
            for m in me.materials: ns = m.node_tree.nodes; t = ns.new("ShaderNodeTexImage"); t.name = "ao"; t.image = img; ns.active = t
            bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0); bpy.ops.uv.select_all(action="SELECT"); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(margin=.0012, margin_method="FRACTION", rotate=True, shape_method="AABB"); bpy.ops.object.mode_set(mode="OBJECT")
            w = bpy.data.worlds.new("w"); c.world = w; w.light_settings.distance = alcance; bpy.ops.object.bake(type="AO", margin=3, use_clear=False); a = np.array(img.pixels[:], np.float32).reshape(lado, lado, 4)[::-1, :, 0]
            from scipy.ndimage import distance_transform_edt, gaussian_filter
            y, x = distance_transform_edt(a <= 0, return_distances=False, return_indices=True); a = gaussian_filter(a[y, x], .6); a = .1 + .9 * np.clip(a, 0, 1) ** .9; ao = Image.fromarray((a * 255).astype(np.uint8)); print("ao médio", a.mean(), flush=True)
            for m in me.materials: m.node_tree.nodes.remove(m.node_tree.nodes["ao"])
            me.uv_layers.active = me.uv_layers["uv0"]
        if s.grupos:
            m = me.materials; bpy.ops.object.mode_set(mode="OBJECT"); base = o; me2 = o.data; vx = np.empty(len(me2.vertices) * 3, np.float32); me2.vertices.foreach_get("co", vx); dono = np.clip(np.round(vx[::3] / AFASTA), 0, len(s.grupos) - 1).astype(int)
            for i, (nm, *_ ) in enumerate(s.grupos):
                q = base.copy(); q.data = me2.copy(); q.name = nm; q.data.name = nm; c.collection.objects.link(q); b = bmesh.new(); b.from_mesh(q.data); b.verts.ensure_lookup_table(); bmesh.ops.delete(b, geom=[v for v, d in zip(b.verts, dono) if d != i], context="VERTS"); bmesh.ops.translate(b, verts=b.verts, vec=(-AFASTA * i, 0, 0)); b.to_mesh(q.data); b.free(); print("  ", nm, len(q.data.polygons)); q.select_set(True)
            base.select_set(False); bpy.data.objects.remove(base)
        bpy.ops.export_scene.gltf(filepath=f"{pasta}/{nome}-bruto.glb", export_format="GLB", export_yup=False, use_selection=True, export_tangents=False, export_animations=False, export_vertex_color="ACTIVE", export_all_vertex_colors=False)
        b = open(f"{pasta}/{nome}-bruto.glb", "rb").read(); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); dados = bytearray(b[28 + n:]); feito = {}
        def imagem(rot, im, q):
            if rot in feito: return feito[rot]
            f = io.BytesIO(); im.convert("RGB").save(f, "WEBP", quality=q, method=6); d = f.getvalue(); print(rot, len(d) // 1024, "KB")
            while len(dados) % 4: dados.append(0)
            j["bufferViews"].append({"buffer": 0, "byteOffset": len(dados), "byteLength": len(d)}); dados.extend(d); j.setdefault("images", []).append({"bufferView": len(j["bufferViews"]) - 1, "mimeType": "image/webp", "name": rot}); j.setdefault("samplers", [{"magFilter": 9729, "minFilter": 9987, "wrapS": 10497, "wrapT": 10497}])
            j.setdefault("textures", []).append({"sampler": 0, "extensions": {"EXT_texture_webp": {"source": len(j["images"]) - 1}}}); feito[rot] = len(j["textures"]) - 1; return feito[rot]
        for m in j["materials"]:
            t = s.mats[m["name"]]["tex"]; pb = m["pbrMetallicRoughness"]
            if t:
                cor, rel, forca = texturas[t]
                if cor is not None: pb["baseColorTexture"] = {"index": imagem(t, cor, 84)}
                m["normalTexture"] = {"index": imagem(t + "-relevo", rel, 86), "scale": forca}
            if not so_ver: m["occlusionTexture"] = {"index": imagem("ao", ao, 74), "texCoord": 1}
        if feito:
            for k in ("extensionsUsed", "extensionsRequired"): j[k] = sorted({*j.get(k, []), "EXT_texture_webp"})
        while len(dados) % 4: dados.append(0)
        j["buffers"] = [{"byteLength": len(dados)}]; t = json.dumps(j, separators=(",", ":")).encode(); t += b" " * (-len(t) % 4); open(f"{pasta}/{nome}-inteiro.glb", "wb").write(b"glTF" + struct.pack("<II", 2, 28 + len(t) + len(dados)) + struct.pack("<II", len(t), 0x4E4F534A) + t + struct.pack("<II", len(dados), 0x004E4942) + dados)

# ---------- texturas que se repetem, desenhadas por conta ----------
from PIL import Image
def _mapas(cor, h, forca):
    dx, dy = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * forca, (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * forca; m = np.sqrt(dx * dx + dy * dy + 1); return Image.fromarray((np.clip(cor, 0, 1) * 255).astype(np.uint8)) if cor is not None else None, Image.fromarray((np.dstack([-dx / m, dy / m, 1 / m]) * 127.5 + 127.5).round().astype(np.uint8)), 1.
def _nuvem(n, m, f, g, passos=9, ex=1, ey=1):
    yy, xx = np.mgrid[0:n, 0:m].astype(np.float32); return sum(np.sin(2 * pi * (xx / m * g.integers(-f, f + 1) * ex + yy / n * g.integers(-f, f + 1) * ey) + g.uniform(0, 6.3)) for _ in range(passos)) / passos ** .5
def chapas(base, larg=8, fil=8, n=512, varia=.09, junta=.35, semente=7):
    """chapas de cobre (ou cascas de telhado) em fiadas desencontradas; devolve cor RELATIVA à base"""
    g = np.random.default_rng(semente); yy, xx = np.mgrid[0:n, 0:n].astype(np.float32); f = n / fil; l = n / larg; j = np.floor(yy / f).astype(int); u = (xx + (j % 2) * l / 2) % n; i = np.floor(u / l).astype(int) % larg; a = g.uniform(-1, 1, (fil, larg))[j, i]; b = g.uniform(-1, 1, (fil, larg))[j, i]; v = (yy % f) / f; w = (u % l) / l
    gr = np.stack([a * varia + _nuvem(n, n, 5, g) * varia * .35] * 3, -1) + b[..., None] * np.array([-.02, .005, .025]); esc = np.where(v > 1 - 2.4 / f, junta, 0) + np.where(np.minimum(w, 1 - w) < 1.1 / l, junta * .7, 0); cor = np.array(base)[None, None] / 255 * (1 + gr + (v[..., None] - .5) * -.05) * (1 - esc[..., None])
    return _mapas(cor, (1 - v) * -.55 * 0 + v * .9 - np.where(np.minimum(w, 1 - w) < 1.2 / l, .35, 0) + g.standard_normal((n, n)) * .02, 1.5)
def madeira(base, n=512, forca=1.4, semente=3, contraste=.2):
    """veio ao comprido de u; repete a cada quadro"""
    g = np.random.default_rng(semente); yy, xx = np.mgrid[0:n, 0:n].astype(np.float32); d = yy + 7 * _nuvem(n, n, 2, g, 6) ; h = np.zeros((n, n), np.float32)
    lin = g.standard_normal(n); lin = (np.roll(lin, 1) + 2 * lin + np.roll(lin, -1)) / 4; gros = g.standard_normal(n // 16); gros = np.interp(np.arange(n), np.arange(n // 16 + 1) * 16, np.r_[gros, gros[0]]); k = d % n; i0 = np.floor(k).astype(int); fr = k - i0
    for x, p in ((lin, .75), (gros, .5)): h += p * (x[i0 % n] * (1 - fr) + x[(i0 + 1) % n] * fr)
    fi = g.standard_normal((n, n)); fi = np.apply_along_axis(lambda r: np.convolve(np.r_[r[-24:], r, r[:24]], np.ones(49) / 7, "valid"), 1, fi); h += fi * .28; t = 1 + h * contraste * .6; return _mapas(np.array(base)[None, None] / 255 * t[..., None] * (1 + (_nuvem(n, n, 3, g) * .06)[..., None]), h, forca * .5)
def pedra(base, n=512, forca=1.2, semente=5, gr=.1):
    g = np.random.default_rng(semente); r = g.standard_normal((n, n)); m = sum(np.roll(r, (a, b), (0, 1)) for a in (-1, 0, 1) for b in (-1, 0, 1)) / 3; nv = _nuvem(n, n, 6, g, 14); poros = (g.random((n, n)) > .993).astype(float); h = m * .35 + nv * .3 - poros * 1.4; return _mapas(np.array(base)[None, None] / 255 * (1 + (m * .35 + nv * .55) * gr - poros * .18)[..., None], h, forca * .5)
def tinta(n=256, semente=9):
    """pincel e poeira: só relevo"""
    g = np.random.default_rng(semente); r = g.standard_normal((n, n)); r = np.apply_along_axis(lambda q: np.convolve(np.r_[q[-9:], q, q[:9]], np.ones(19) / 4.4, "valid"), 1, r); return _mapas(None, r * .3 + _nuvem(n, n, 5, g) * .4, .16)
