# Grava a luz da casa no Blender (Cycles) para o jogo. Chamado por gravar.sh, que explica as etapas.
#   python3 gravar-luz.py <pasta> mapa                     -> separa peças grandes e pequenas e desdobra as grandes (uma vez só, vale para as duas horas)
#   python3 gravar-luz.py <pasta> luz <hora> [amostras] [lado]  -> calcula a luz: <pasta>/luz-<hora>.npz
#   python3 gravar-luz.py <pasta> fechar <hora>            -> limpa o chuvisco e escreve jogo/luz/casa-*.json e .webp
import base64, gzip, hashlib, json, math, os, sys, time
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); SAIDA = os.path.join(AQUI, "../../jogo/luz"); PASTA, ETAPA = sys.argv[1:3]; LADO = 2048; T0 = time.time()
diga = lambda *a: print(f"== {time.time() - T0:.0f}s", *a, flush=True)

def ler(hora):
    m = json.load(open(f"{PASTA}/casa-{hora}.json")); b = np.fromfile(f"{PASTA}/casa-{hora}.bin", "u1"); k = m["nv"] * 12
    P, N, I = b[:k].view("f4").reshape(-1, 3), b[k:2 * k].view("f4").reshape(-1, 3), b[2 * k:].view("u4")
    for p in m["pecas"]:
        a, n = p["v"]; c, q = p["i"]; p["P"], p["N"], p["I"] = P[a:a + n], N[a:a + n], I[c:c + q].reshape(-1, 3)
    return m["pecas"]
# por onde a vista passa: face virada para fora disso ninguém vê, e não ganha espaço na imagem
DENTRO = [(-2.75, 2.95, -.3, 3.25), (1.35, 2.95, 3.2, 6.6), (-.45, 1.25, 3.35, 5.25), (-3.92, -2.72, .13, 3.12), (1.6, 2.52, 3.2, 3.4), (1.2, 1.4, 4.15, 5.0)]
def visivel(T):
    n = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); n /= np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]; r = np.zeros(len(T), bool)
    for pesos in ((1/3, 1/3, 1/3), (.8, .1, .1), (.1, .8, .1), (.1, .1, .8)):
        c = np.einsum("k,ikj->ij", pesos, T) + n * .012
        for x0, x1, z0, z1 in DENTRO: r |= (c[:, 0] > x0) & (c[:, 0] < x1) & (c[:, 2] > z0) & (c[:, 2] < z1) & (c[:, 1] > -.2) & (c[:, 1] < 2.46)
    return r
def grande(p):
    T = p["P"][p["I"]]
    if p["nome"][0] != "c" and len(T) > 300: return False # modelo pronto cheio de triângulos: luz por vértice
    e = np.max([np.linalg.norm(T[:, a] - T[:, b], axis=1) for a, b in ((0, 1), (1, 2), (2, 0))], axis=0); a = np.linalg.norm(np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]), axis=1)
    return e.max() > .22 and (len(T) < 300 or a[e > .22].sum() > .35 * a.sum())

if ETAPA == "mapa":
    import xatlas
    P = ler("noite"); apagada = {p["nome"] for h in ("tarde", "noite") for p in ler(h) if not p["acesa"]}; atlas = xatlas.Atlas(); dono, ini, juntos = [], 0, {}; pequenas = {}; nv = 0
    for p in P:
        if p["nome"][0] == "*" or p["nome"] not in apagada: continue # a mesa muda no jogo; lâmpada acesa nas duas horas não recebe luz
        if not grande(p): pequenas[p["nome"]] = [nv, p["v"][1]]; nv += p["v"][1]; continue
        T = p["P"][p["I"]]; vis = visivel(T); cantos = len(T) * 3; dono.append((p["nome"], ini, cantos, vis)); juntos[p["nome"]] = [ini, cantos]; ini += cantos
        if not vis.any(): continue
        V, inv = np.unique(np.round(T[vis].reshape(-1, 3), 5), axis=0, return_inverse=True); F = inv.reshape(-1, 3).astype("u4"); bom = (F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])
        esc = .6 if T[:, :, 1].min() > 2.38 else 1.6 if .3 < T[:, :, 1].mean() < 1 and len(T) < 400 else 1
        atlas.add_mesh((V * esc).astype("f4"), F[bom]); dono[-1] += (bom,)
    co = xatlas.ChartOptions(); co.max_iterations = 2; po = xatlas.PackOptions(); po.padding = 3; po.resolution = LADO; po.bilinear = True; po.rotate_charts = True
    atlas.generate(co, po) # escolhe sozinho a maior densidade que cabe numa folha só
    UV = np.zeros((ini, 2), "f4"); W, H = atlas.width, atlas.height; diga("folha", W, H, "folhas", atlas.atlas_count, "densidade", atlas.texels_per_unit, "uso", atlas.utilization)
    k = 0; L = max(W, H)
    for d in dono:
        if len(d) < 5: continue
        nome, a, n, vis, bom = d; _, F, uv = atlas[k]; k += 1; faces = np.flatnonzero(vis)[bom]; q = uv[F] * (W / L, H / L); UV[a:a + n].reshape(-1, 3, 2)[faces] = q
    u16 = np.clip(np.round(UV * 65535), 0, 65535).astype("<u2"); np.save(f"{PASTA}/uv.npy", u16); versao = hashlib.md5(u16.tobytes()).hexdigest()[:8]
    json.dump({"grandes": juntos, "pequenas": pequenas, "nv": nv, "versao": versao}, open(f"{PASTA}/mapa.json", "w"))
    os.makedirs(SAIDA, exist_ok=True); json.dump({"versao": versao, "pecas": juntos, "dados": base64.b64encode(gzip.compress(u16.tobytes(), 9)).decode()}, open(f"{SAIDA}/casa-uv.json", "w"), separators=(",", ":"))
    diga(len(juntos), "grandes,", ini // 3, "triângulos;", len(pequenas), "pequenas,", nv, "vértices"); sys.exit()

HORA = sys.argv[3]; M = json.load(open(f"{PASTA}/mapa.json"))
if ETAPA == "luz":
    import bpy
    from mathutils import Vector
    N = int(sys.argv[4]) if len(sys.argv) > 4 else 64; lado = int(sys.argv[5]) if len(sys.argv) > 5 else LADO
    P = ler(HORA); uv16 = np.load(f"{PASTA}/uv.npy"); bpy.ops.wm.read_factory_settings(use_empty=True); cena = bpy.context.scene; b = lambda x, y, z: Vector((x, -z, y)); gira = lambda a: np.stack([a[..., 0], -a[..., 2], a[..., 1]], -1)
    mats = {}
    def material(p):
        k = (tuple(round(c, 2) for c in p["cor"]), p["acesa"], round(p["metal"]), p["dupla"])
        if k not in mats:
            m = bpy.data.materials.new("m"); m.use_nodes = True; n = m.node_tree.nodes; s = n["Principled BSDF"]; cor = [min(.85, c) for c in p["cor"]]
            s.inputs["Base Color"].default_value = (*[c * (.75 if p["metal"] > .5 else 1) for c in cor], 1); s.inputs["Roughness"].default_value = .7; s.inputs["Specular IOR Level"].default_value = .25
            if p["acesa"]: s.inputs["Base Color"].default_value = (.2, .2, .2, 1); s.inputs["Emission Color"].default_value = (*cor, 1); s.inputs["Emission Strength"].default_value = .8
            mats[k] = m
        return mats[k]
    def objeto(nome, V, F, mm, idx, uv=None):
        me = bpy.data.meshes.new(nome); me.vertices.add(len(V)); me.vertices.foreach_set("co", gira(V).astype("f4").ravel()); me.loops.add(F.size); me.loops.foreach_set("vertex_index", F.ravel().astype("i4")); me.polygons.add(len(F)); me.polygons.foreach_set("loop_start", np.arange(0, F.size, 3, "i4"))
        for m in mm: me.materials.append(m)
        me.polygons.foreach_set("material_index", idx.astype("i4"))
        if uv is not None: l = me.uv_layers.new(name="Luz"); l.data.foreach_set("uv", uv.astype("f4").ravel())
        me.update(calc_edges=True); o = bpy.data.objects.new(nome, me); cena.collection.objects.link(o); return o
    def juntar(lista, nome, uv=None):
        V, F, idx, mm, n = [], [], [], [], 0
        for p in lista:
            m = material(p); 
            if m not in mm: mm.append(m)
            f = p["I"]; f = f[:, ::-1] if p["vira"] and p["indexada"] else f; V.append(p["P"]); F.append(f + n); idx.append(np.full(len(f), mm.index(m))); n += len(p["P"])
        return objeto(nome, np.concatenate(V), np.concatenate(F), mm, np.concatenate(idx), uv)
    fora = lambda p: p["vidro"] < .95 or p["decalque"] or p["chapa"] == "vidro" or (p["acesa"] and p["P"][:, 1].max() > 1.75 and np.ptp(p["P"][:, 0]) < .5) # vidro, mancha, e o papel e os plafons em volta das lâmpadas
    G = [p for p in P if p["nome"] in M["grandes"]]
    # as que recebem na imagem: um objeto só, com o desdobramento; as pequenas e o resto só fazem sombra e cor
    grandes = [p for p in G if not fora(p)]; UV = np.concatenate([uv16[M["grandes"][p["nome"]][0]:][:M["grandes"][p["nome"]][1]] for p in grandes]) / 65535.; UV[:, 1] = 1 - UV[:, 1]
    # na ordem original dos cantos: quem vem espelhado troca o sentido da face
    for p in grandes: p["vira"] = False
    alvo = juntar(grandes, "grandes", UV); juntar([p for p in P if p["nome"] not in M["grandes"] and not fora(p)], "resto")
    # duas por vértice, e vale a mais clara: rente e a 1,2 cm (a rente às vezes cai dentro da própria peça); em pano, uma de cada lado
    # sondas: um triângulo minúsculo por vértice das peças pequenas, que nada vê, cada um num ponto da imagem
    nv = M["nv"]; S = math.ceil(math.sqrt(nv * 2)); C, Q, duplo = np.zeros((nv, 3)), np.zeros((nv, 3)), np.zeros(nv, bool)
    for p in P:
        if p["nome"] not in M["pequenas"]: continue
        a, n = M["pequenas"][p["nome"]]; meio = np.zeros((n, 3)); conta = np.zeros(n); T = p["P"][p["I"]].mean(1)
        for k in range(3): np.add.at(meio, p["I"][:, k], T); np.add.at(conta, p["I"][:, k], 1)
        meio = np.where(conta[:, None] > 0, meio / np.maximum(conta, 1)[:, None], p["P"]); d = meio - p["P"]; c = np.linalg.norm(d, axis=1, keepdims=True); C[a:a + n] = p["P"] + d * np.minimum(.3, .006 / np.maximum(c, 1e-9)) ; Q[a:a + n] = p["N"]; duplo[a:a + n] = p["dupla"]
    d2 = duplo[:, None]; C = np.concatenate([C + Q * .002, C + Q * np.where(d2, -.002, .012)]); Q = np.concatenate([Q, np.where(d2, -Q, Q)]); nv *= 2
    t = np.cross(Q, np.where(np.abs(Q[:, 1:2]) > .9, (1, 0, 0), (0, 1, 0))); t /= np.maximum(np.linalg.norm(t, axis=1, keepdims=True), 1e-9); w = np.cross(Q, t); e = .0012
    V = np.stack([C - t * e - w * e, C + t * e - w * e, C + w * e], 1).reshape(-1, 3); x, y = np.arange(nv) % S, np.arange(nv) // S
    quad = np.array([(.05, .05), (.95, .05), (.5, .95)]); uvs = ((np.stack([x, y], 1)[:, None] + quad) / S).reshape(-1, 2); branco = bpy.data.materials.new("branco"); branco.use_nodes = True
    sondas = objeto("sondas", V, np.arange(nv * 3).reshape(-1, 3), [branco], np.zeros(nv), uvs)
    for a in ("visible_diffuse", "visible_glossy", "visible_transmission", "visible_shadow", "visible_camera", "visible_volume_scatter"): setattr(sondas, a, False)

    # ---------- as luzes de cada hora (watts; metros do jogo) ----------
    def luz(tipo, pos, W, cor, para=None, **k):
        d = bpy.data.lights.new("l", tipo); o = bpy.data.objects.new("l", d); cena.collection.objects.link(o); o.location = b(*pos); d.energy = W; d.color = cor
        for a, v in k.items(): setattr(d, a, v)
        if para: o.rotation_euler = (b(*para) - b(*pos)).to_track_quat("-Z", "Y").to_euler()
    area = lambda pos, para, w, h, W, cor: luz("AREA", pos, W, cor, para, shape="RECTANGLE", size=w, size_y=h)
    AMBAR, MORNO, NEUTRO = (1, .66, .36), (1, .78, .52), (1, .93, .84); noite = HORA == "noite"
    for y in (2.09, 1.83, 1.53, 1.23, .93): area((0, y, .1), (0, y - .3, -.02), 2.5, .012, 2.6 if noite else 1.8, AMBAR)       # fitas da estante
    luz("SPOT", (1.79, 1.17, -.05), 9 if noite else 6, (1, .72, .4), (1.98, .75, .1), spot_size=2.2, spot_blend=.6, shadow_soft_size=.03) # luminária da bancada, que ficou acesa
    area((.03, .632, 3.03), (.03, .6, 0), .74, .42, 4 if noite else 2.5, (.7, .86, 1)); area((2.56, .87, .0), (2.4, .95, 1), .28, .18, .8, (1, .93, .86)) # televisão e notebook
    luz("POINT", (-.28, 1.62, 4.41), 1.2, (1, .1, .05), shadow_soft_size=.03)                                                         # lâmpada vermelha do laboratório
    area((2.45, 1.585, 4.96), (2.45, .8, 4.95), .03, .6, 5 if noite else 4, NEUTRO)                                                   # embaixo do armário da cozinha
    if noite:
        luz("POINT", (.3, 2.12, 1.72), 52, MORNO, shadow_soft_size=.17)                                                               # luminária de papel
        area((-1.575, 2.03, 3.16), (-1.575, 1.5, 3.2), 1.8, .02, 2.2, AMBAR)                                                          # luzinhas do mural
        for z, W in ((4.55, 15), (6.05, 13)): luz("POINT", (2.05, 2.32, z), W, MORNO, shadow_soft_size=.1)
        luz("POINT", (.5, 2.02, 4.7), 15, NEUTRO, shadow_soft_size=.08); area((-4.4, 1.6, 1.6), (0, 1.2, 1.6), 3, 2.4, 9, (.42, .5, 1)); area((-4.4, -.5, 1.6), (-3, 2.4, 1.6), 3, 1, 5, (1, .6, .32)) # céu e rua
    else:
        s = Vector((.866, .37, -.335)).normalized(); luz("SUN", (0, 0, 0), 11, (1, .60, .28), tuple(-s), angle=.03)
        area((3.35, 1.55, 1.5), (0, 1.1, 1.6), 1.5, 1.2, 34, (1, .72, .44)); area((-4.6, 1.9, 1.6), (0, 1.0, 1.6), 3.4, 2.8, 150, (.95, .84, .84))   # céu do poente pela janela, céu e cidade ao sol pela varanda
        luz("POINT", (2.05, 2.32, 6.05), 9, MORNO, shadow_soft_size=.1); luz("POINT", (.5, 2.02, 4.7), 8, NEUTRO, shadow_soft_size=.08)

    c = cena.cycles; cena.render.engine = "CYCLES"; c.device = "CPU"; c.use_adaptive_sampling = False; c.max_bounces = 7; c.diffuse_bounces = 6; c.glossy_bounces = 1; c.transmission_bounces = 0; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 3; c.use_light_tree = True; cena.render.use_persistent_data = True
    def gravar(o, l, n):
        c.samples = n; im = bpy.data.images.new("i", l, l, float_buffer=True, alpha=True); im.colorspace_settings.name = "Linear Rec.709"
        for s in o.material_slots: q = s.material.node_tree.nodes; t = q.get("alvo") or q.new("ShaderNodeTexImage"); t.name = "alvo"; t.image = im; q.active = t
        bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.bake(type="DIFFUSE", margin=0, use_clear=True, pass_filter={"DIRECT", "INDIRECT"}); a = np.empty(l * l * 4, "f4"); im.pixels.foreach_get(a); return a.reshape(l, l, 4)
    diga("cena pronta", len(mats), "materiais"); A = gravar(sondas, S, N * 3)[:, :, :3].reshape(-1, 3)[:nv].reshape(2, -1, 3); A = np.where(A[0].sum(1, keepdims=True) >= A[1].sum(1, keepdims=True), A[0], A[1]); diga("pequenas"); B = gravar(alvo, lado, N)[::-1]; diga("grandes")
    np.savez(f"{PASTA}/luz-{HORA}.npz", V=A, L=B[:, :, :3], cobre=B[:, :, 3])

if ETAPA == "fechar":
    import pyoidn
    from PIL import Image
    from scipy.ndimage import distance_transform_edt, uniform_filter, zoom
    d = np.load(f"{PASTA}/luz-{HORA}.npz"); V, L, cobre = d["V"], d["L"], d["cobre"]; rng = np.random.default_rng(1); lado = L.shape[0]
    vazio = (cobre <= 0) if (cobre <= 0).any() else L.max(2) <= 0
    def encher(a):
        m = (~vazio).astype("f4"); media = lambda x: uniform_filter(x, (5, 5, 0)[:x.ndim]); liso = media(a * m[..., None]) / np.maximum(media(m), 1e-4)[..., None]; y, x = distance_transform_edt(vazio, return_distances=False, return_indices=True); return np.where(vazio[..., None], liso[y, x], a)
    L = pyoidn.denoise(np.ascontiguousarray(encher(L).astype("f4")), hdr=True, filter_type="RTLightmap"); L = encher(np.array(L))
    # pequenas: vértice repetido no mesmo lugar e com a mesma normal recebe a média
    for p in ler(HORA):
        if p["nome"] in M["pequenas"]:
            a, n = M["pequenas"][p["nome"]]; _, k = np.unique(np.round(np.hstack([p["P"] * 500, p["N"] * 4])).astype("i4"), axis=0, return_inverse=True); k = k.ravel(); s = np.zeros((k.max() + 1, 3)); np.add.at(s, k, V[a:a + n]); s /= np.bincount(k)[:, None]
            if (n > 600 or p["dupla"]) and p["indexada"]: # modelo cheio de vértices: cada um puxa um pouco dos vizinhos, e some o chuvisco
                f = k[p["I"]]; e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]]); gr = np.maximum(np.bincount(e[:, 0], minlength=len(s)), 1)[:, None]
                for _ in range(3): m = np.zeros_like(s); np.add.at(m, e[:, 0], s[e[:, 1]]); s = s * .4 + m / gr * .6
            V[a:a + n] = s[k]
    ganho = {"noite": 1.6, "tarde": 3.0}[HORA]; tm, tv = min(6, float(np.percentile(L[~vazio].max(1), 99.8))), min(6, float(np.percentile(V.max(1), 99.8))); raiz = lambda a, t: np.sqrt((a / t).clip(0, 1)) * 255
    a = raiz(L, tm); Image.fromarray((a + rng.random(a.shape[:2] + (1,))).clip(0, 255).astype("u1")).save(f"{SAIDA}/casa-{HORA}.webp", quality=88, method=6)
    dados = np.round(raiz(V, tv)).astype("u1"); de = [.5, .8, -.1] if HORA == "noite" else [.8, .45, -.2]
    json.dump({"versao": M["versao"], "hora": HORA, "topo": round(tv, 4), "topoMapa": round(tm, 4), "ganho": ganho, "de": de, "pecas": M["pequenas"], "dados": base64.b64encode(gzip.compress(dados.tobytes(), 9)).decode()}, open(f"{SAIDA}/casa-{HORA}.json", "w"), separators=(",", ":"))
    diga(HORA, "topos", round(tv, 2), round(tm, 2), "mediana", np.median(L[~vazio]).round(3), "KB:", {f: os.path.getsize(f"{SAIDA}/{f}") // 1024 for f in sorted(os.listdir(SAIDA))})
