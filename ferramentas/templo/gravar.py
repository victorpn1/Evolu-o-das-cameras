# Grava a luz do Sensō-ji em três caixas de pontos no espaço (volumes), que jogo/luz-templo.js lê e aplica em tudo, gente inclusive.
#   patio     quanto do céu cada ponto do pátio enxerga (sombra macia dos cantos); vale para qualquer hora
#   salao     a luz de dentro do salão, em cor, com a direção de onde vem; uma de dia e outra de noite
#   portao    o mesmo, na passagem do portão Hōzōmon
# Cada ponto lança raios (Embree). O que o raio encontra devolve a luz que recebe: sol, lâmpadas, o que brilha e, nas voltas
# seguintes, a própria caixa gravada na volta anterior; em quatro voltas a luz já rebateu pelo salão inteiro.
# Uso: python3 ferramentas/templo/gravar.py <pasta do exportar.js> <patio|dia|noite> [raios por ponto]
import json, os, sys
import numpy as np
from multiprocessing import Pool
from PIL import Image
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
PASTA, QUE = sys.argv[1:3]; NR = int(sys.argv[3]) if len(sys.argv) > 3 else 160
SAIDA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../jogo/luz"); os.makedirs(SAIDA, exist_ok=True)
D = json.load(open(f"{PASTA}/dados.json")); le = lambda n, k: np.fromfile(f"{PASTA}/{n}.f32", "f4").reshape(-1, *k)
TRI, COR, BRI = le("pos", (3, 3)), le("cor", (3,)), le("brilho", (3,)); CEU = np.minimum(le("ceu", (24 * 24, 3)), 3) * D["amb"]
N = np.cross(TRI[:, 1] - TRI[:, 0], TRI[:, 2] - TRI[:, 0]); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
SOL = D["sol"] if QUE == "dia" else None; PAT = QUE == "patio"
if PAT: BRI = BRI * 0; COR = np.repeat(COR.mean(1, keepdims=True), 3, 1)
CENA = None
def cena():
    global CENA
    if CENA is None: CENA = rs.EmbreeScene(); TriangleMesh(CENA, TRI)
    return CENA
def ceu(d):
    if PAT: return np.ones_like(d)
    x, y, z = d.T; a = np.abs(d); m = a.argmax(1); out = np.empty_like(d)
    for e, (s, f) in enumerate(((x, 0), (y, 2), (z, 4))):
        for neg in (0, 1):
            q = (m == e) & ((s < 0) == bool(neg)); 
            if not q.any(): continue
            X, Y, Z = x[q], y[q], z[q]; mm = a[q, e]; sc, tc = [(-Z, -Y), (Z, -Y), (X, Z), (X, -Z), (X, -Y), (-X, -Y)][f + neg]
            u = ((sc / mm + 1) * 12).astype(int).clip(0, 23); v = ((tc / mm + 1) * 12).astype(int).clip(0, 23); out[q] = CEU[f + neg][v * 24 + u]
    return out
def livre(o, d, longe):  # nada entre o e o + d * longe?
    r = cena().run(o.astype("f4"), d.astype("f4"), np.full(len(o), longe, "f4") if np.isscalar(longe) else longe.astype("f4"), query="INTERSECT"); return r < 0
i = np.arange(NR) + .5; fi = np.arccos(1 - 2 * i / NR); te = np.pi * (1 + 5 ** .5) * i; DIR = np.stack([np.cos(te) * np.sin(fi), np.cos(fi), np.sin(te) * np.sin(fi)], 1).astype("f4")
def direta(p, n):  # luz que chega direto no ponto: sol e lâmpadas
    e = np.zeros_like(p); o = p + n * .02
    if SOL:
        d = np.array(SOL["dir"], "f4"); c = n @ d; q = c > 0
        if q.any(): q[q] = livre(o[q], np.repeat(d[None], q.sum(), 0), 400); e[q] += c[q, None] * np.array(SOL["cor"], "f4")
    for l in [] if PAT else D["luzes"]:
        v = np.array(l["pos"], "f4") - p; r = np.linalg.norm(v, axis=1); v /= r[:, None]; c = (n * v).sum(1); q = (c > 0) & (r < l["alcance"])
        if q.any(): q[q] = livre(o[q], v[q], r[q] - .35); R = r[q]; e[q] += (c[q] * R ** -l["queda"] * np.clip(1 - (R / l["alcance"]) ** 4, 0, 1) ** 2)[:, None] * np.array(l["cor"], "f4")
    return e
def tracar(a):
    P, s = a; rnd = np.random.default_rng(s); n = len(P); g = rnd.random((n, 3)) * 2 * np.pi; c, t = np.cos(g[:, 0]), np.sin(g[:, 0]); d = np.empty((n, NR, 3), "f4")  # as mesmas direções, giradas de leve em cada ponto
    d[..., 0] = DIR[:, 0] * c[:, None] - DIR[:, 2] * t[:, None]; d[..., 2] = DIR[:, 0] * t[:, None] + DIR[:, 2] * c[:, None]; d[..., 1] = DIR[:, 1]; d = d.reshape(-1, 3); o = np.repeat(P, NR, 0).astype("f4")
    r = cena().run(o, d, query="INTERSECT", output=True); f = r["primID"]; q = f >= 0; L = np.zeros_like(d); L[~q] = ceu(d[~q]); nf = N[f[q]]; tras = (nf * d[q]).sum(1) > 0
    p = o[q] + d[q] * r["tfar"][q][:, None]; nf = np.where(tras[:, None], -nf, nf); L[q] = BRI[f[q]] + (0 if PAT else COR[f[q]] / np.pi * direta(p, nf)); ruim = np.zeros(len(d), bool); ruim[q] = tras & (r["tfar"][q] < 1.5)
    return d.reshape(n, NR, 3), L.astype("f4").reshape(n, NR, 3), np.where(q, f, -1).astype("i4").reshape(n, NR), (p + nf * .12).astype("f4"), nf.astype("f4"), ruim.reshape(n, NR).mean(1)
def ler(V, a, passo, p, n):  # o que jogo/luz-templo.js faz no desenho: E(n) = E0 + E1 · n
    u = (p - a) / passo; dim = V.shape[:3]; u = np.clip(u, 0, np.array(dim) - 1.001); k = u.astype(int); f = u - k; out = 0
    for x in (0, 1):
        for y in (0, 1):
            for z in (0, 1): w = np.abs(1 - x - f[:, 0]) * np.abs(1 - y - f[:, 1]) * np.abs(1 - z - f[:, 2]); out = out + w[:, None] * V[k[:, 0] + x, k[:, 1] + y, k[:, 2] + z]
    return np.maximum(0, out[:, :3] * (1 + (out[:, 3:6] * n).sum(1, keepdims=True)))
def caixa(nome, salvar, pool):
    a, b, passo = D["caixas"][nome]; a, b = np.array(a, "f4"), np.array(b, "f4"); dim = np.round((b - a) / passo).astype(int) + 1; G = np.stack(np.meshgrid(*[np.arange(k) for k in dim], indexing="ij"), -1).reshape(-1, 3) * passo + a
    bl = np.array_split(G, max(1, len(G) // 3000)); partes = pool.map(tracar, [(q, s) for s, q in enumerate(bl)], chunksize=1); ruim = np.concatenate([q[5] for q in partes]) > .22; V = np.zeros((len(G), 6), "f4"); print(nome, dim, len(G), "pontos;", int(ruim.sum()), "dentro de peça", flush=True)
    for volta in range(4):
        i = 0; W = V.reshape(*dim, 6).copy()
        for d, L, f, p, nf, _ in partes:
            T = L.copy(); q = f >= 0; fora = ((p < a - .5) | (p > b + .5)).any(1)
            if volta: T[q] += COR[f[q]] / np.pi * ler(W, a, passo, p, nf) * np.where(fora, .7, 1)[:, None]
            m = T.mean(1); lum = T.mean(2); E0 = m * np.pi; g = (lum[..., None] * d).mean(1) * 2 * np.pi / np.maximum(lum.mean(1, keepdims=True) * np.pi, 1e-6)  # E(n) = pi L0 + (2 pi / 3) L1 · n
            V[i:i + len(m)] = np.concatenate([E0, g], 1); i += len(m)
        # pontos dentro de parede tomam a média dos vizinhos bons
        X = V.reshape(*dim, 6); X[ruim.reshape(dim)] = 0; peso = (~ruim).reshape(dim).astype("f4")
        for _ in range(3):
            S = np.zeros_like(X); C = np.zeros(dim, "f4")
            for e in range(3):
                for s in (1, -1): S += np.roll(X * (peso > 0)[..., None], s, e); C += np.roll((peso > 0).astype("f4"), s, e)
            q = (peso == 0) & (C > 0); X[q] = S[q] / C[q][:, None]; peso[q] = 1
        V = X.reshape(-1, 6); print("  volta", volta, "média", V[:, :3].mean(0).round(3), flush=True)
    # um alisado curto tira o chuvisco; guarda em fatias de altura: em cima a cor (raiz quadrada, dividida pelo teto), embaixo a direção
    X = V.reshape(*dim, 6)
    if not PAT: X[..., :3] = (X[..., :3] * .8 + X[..., :3].mean(-1, keepdims=True) * .2) * 1.5  # o olho se acostuma com a sombra e com a cor
    for e in range(3): Y = np.pad(X, [(1, 1) if k == e else (0, 0) for k in range(4)], "edge"); c = [slice(None)] * 4; m = lambda s: tuple(slice(1 + s, (s - 1) or None) if k == e else slice(None) for k in range(4)); X = Y[m(0)] * .6 + (Y[m(-1)] + Y[m(1)]) * .2
    teto = float(np.pi if PAT else max(.2, np.percentile(X[..., :3], 99.8))); A = np.sqrt(np.clip(X[..., :3] / teto, 0, 1)); B = np.clip(X[..., 3:] / 4 + .5, 0, 1)
    folha = lambda Q: np.concatenate(list(Q.transpose(1, 2, 0, 3)), 0); im = np.concatenate([folha(A), folha(B)], 1); f = f"{SAIDA}/templo-{salvar}.webp"; Image.fromarray((im * 255 + .5).astype("u1")).save(f, lossless=True, quality=90, method=5, exact=True)
    j = f"{SAIDA}/templo.json"; J = json.load(open(j)) if os.path.exists(j) else {}; J[salvar] = {"dim": dim.tolist(), "teto": round(teto, 4)}; json.dump(J, open(j, "w"), indent=1); print(" ", f, im.shape, os.path.getsize(f) // 1024, "KB, teto", round(teto, 2), flush=True)
if __name__ == "__main__":
    print(len(TRI), "triângulos", flush=True)
    with Pool(4) as pool:
        for n in ["patio"] if PAT else ["salao", "portao"]: caixa(n, n if PAT else f"{n}-{QUE}", pool)
