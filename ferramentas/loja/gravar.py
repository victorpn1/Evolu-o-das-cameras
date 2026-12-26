# Grava a luz da loja do Mori-san numa caixa de pontos no espaço (volume), que jogo/luz-loja.js lê e aplica em tudo o que
# estiver ali: móveis, câmeras, papéis e gente. Cada ponto lança raios (Embree) e soma o que volta das superfícies com o que
# chega direto dos tubos, os do teto e os em pé dentro dos armários.
#   python3 gravar.py <pasta> luz <semente> [raios]        -> <pasta>/<semente>.npz, uma visita
#   python3 gravar.py <pasta> fechar <semente> <semente>…  -> média das visitas em jogo/luz/loja.webp e loja.json
import json, mmap, os, sys, time
import numpy as np
from multiprocessing import Pool
AQUI = os.path.dirname(os.path.abspath(__file__)); SAIDA = os.path.join(AQUI, "../../jogo/luz"); PASTA, ETAPA = sys.argv[1:3]; T0 = time.time()
A, B, PASSO = np.array([-2.4, 0, -7], "f4"), np.array([2.4, 2.3, 0], "f4"), float(os.environ.get("PASSO", .08))  # a mesma CAIXA de jogo/luz-loja.js
DIM = np.round((B - A) / PASSO).astype(int) + 1; CEL = (B - A) / (DIM - 1)
TETO, ARMARIO = 28.0, 28.0          # brilho dos tubos
AO_VIVO = .5                        # quanto da luz direta do teto fica para as três lâmpadas ao vivo, que fazem a sombra nítida (jogo.js)
FORA = np.array([.10, .11, .14], "f4")  # o que entra pela porta, da escada à noite
diga = lambda *a: print(f"== {time.time() - T0:.0f}s", *a, flush=True)
lum = lambda c: c @ np.array([.2126, .7152, .0722], "f4")

if ETAPA == "luz":
    from embreex import rtcore_scene as rs
    from embreex.mesh_construction import TriangleMesh
    S = sys.argv[3]; NR = int(sys.argv[4]) if len(sys.argv) > 4 else 128; le = lambda n, k: np.fromfile(f"{PASTA}/{S}/{n}.f32", "f4").reshape(-1, *k)
    TRI, COR = le("pos", (3, 3)), le("cor", (3,)); N = np.cross(TRI[:, 1] - TRI[:, 0], TRI[:, 2] - TRI[:, 0]); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
    L = json.load(open(f"{PASTA}/{S}/dados.json"))["luzes"]; LA, LB = np.array([l["a"] for l in L], "f4"), np.array([l["b"] for l in L], "f4"); LT = np.array([l["teto"] for l in L]); COMP = np.linalg.norm(LB - LA, axis=1); EIXO = (LB - LA) / COMP[:, None]; LM = (LA + LB) / 2
    FORCA = np.where(LT, TETO * .03, ARMARIO * .02) * COMP  # brilho × largura × comprimento
    G = (np.stack(np.meshgrid(*[np.arange(k) for k in DIM], indexing="ij"), -1).reshape(-1, 3) * CEL + A).astype("f4"); n = len(G)
    G = np.clip(G, A + .012, B - .012)  # os pontos da borda entram um dedo na sala, senão caem dentro da parede
    def junta(*f, t="f4"): return np.frombuffer(mmap.mmap(-1, int(np.prod(f)) * np.dtype(t).itemsize), t).reshape(f)  # memória que os processos dividem
    dH, eH, fH, pH, sH, ruim = junta(n, NR, 3), junta(n, NR, 3), junta(n, NR, t="i4"), junta(n, NR, 3), junta(n, NR, t="i1"), junta(n)
    DIR_T, DIR_A, IND = junta(n, 6), junta(n, 6), junta(n, 6)   # E0 (cor) e o vetor da direção
    i = np.arange(NR) + .5; fi = np.arccos(1 - 2 * i / NR); te = np.pi * (1 + 5 ** .5) * i; ESF = np.stack([np.cos(te) * np.sin(fi), np.cos(fi), np.sin(te) * np.sin(fi)], 1).astype("f4")
    CENA = None
    def cena():
        global CENA
        if CENA is None: CENA = rs.EmbreeScene(); TriangleMesh(CENA, TRI)
        return CENA
    def livre(o, d, longe): return cena().run(o.astype("f4"), d.astype("f4"), longe.astype("f4"), query="INTERSECT") < 0
    def tubo(p, k, u):  # do ponto p ao ponto u (0 a 1) do tubo k: direção, distância e força que chega
        q = LA[k] + (LB[k] - LA[k]) * u[..., None] - p; r = np.linalg.norm(q, axis=-1); q /= np.maximum(r, 1e-4)[..., None]; s = np.sqrt(np.maximum(0, 1 - (q * EIXO[k]).sum(-1) ** 2)); return q, r, FORCA[k] * s / np.maximum(r, .03) ** 2
    def tracar(ab):
        a, b = ab; rnd = np.random.default_rng(a); P = G[a:b]; m = len(P); K = len(L)
        # direto dos tubos em cada ponto, com três amostras por tubo
        D = np.zeros((2, m, 6), "f4"); u = (np.arange(3)[None, None] + rnd.random((m, K, 3))) / 3; q, r, H = tubo(P[:, None, None], np.arange(K)[None, :, None], u); H /= 3
        ve = livre(np.broadcast_to(P[:, None, None], q.shape).reshape(-1, 3), q.reshape(-1, 3), (r - .02).reshape(-1)).reshape(r.shape); H = H * ve
        for j, sel in enumerate((LT, ~LT)): D[j, :, :3] = (H[:, sel].sum((1, 2)) / 4)[:, None]; D[j, :, 3:] = (H[:, sel][..., None] * q[:, sel]).sum((1, 2)) / 2
        DIR_T[a:b], DIR_A[a:b] = D
        g = rnd.random((m, 2)) * 2 * np.pi; c, t = np.cos(g[:, 0]), np.sin(g[:, 0]); d = np.empty((m, NR, 3), "f4"); d[..., 0] = ESF[:, 0] * c[:, None] - ESF[:, 2] * t[:, None]; d[..., 2] = ESF[:, 0] * t[:, None] + ESF[:, 2] * c[:, None]; d[..., 1] = ESF[:, 1]
        R = cena().run(np.repeat(P, NR, 0), d.reshape(-1, 3), query="INTERSECT", output=True); f = R["primID"]; q = f >= 0; dd = d.reshape(-1, 3); nf = N[f[q]]; tras = (nf * dd[q]).sum(1) > 0; nf = np.where(tras[:, None], -nf, nf); tf = R["tfar"][q]; p = np.repeat(P, NR, 0)[q] + dd[q] * tf[:, None]
        # nas superfícies: dois tubos sorteados pelo que cada um deve render ali
        v = LM[None] - p[:, None]; r2 = (v ** 2).sum(-1); w = FORCA[None] * (np.maximum(0, (v * nf[:, None]).sum(-1)) + .15 * np.sqrt(r2)) / np.maximum(r2, .06) ** 1.5; w = np.cumsum(w, 1); tot = w[:, -1]; E = np.zeros(len(p), "f4"); o = p + nf * .004
        for _ in range(2):
            k = (w < (rnd.random(len(p)) * tot * .9999)[:, None]).sum(1); pk = np.take_along_axis(w, k[:, None], 1)[:, 0] - np.where(k > 0, np.take_along_axis(w, np.maximum(k - 1, 0)[:, None], 1)[:, 0], 0); z, r, H = tubo(o, k, rnd.random(len(p))); co = np.maximum(0, (z * nf).sum(1)); ok = co > 0; ok[ok] = livre(o[ok], z[ok], r[ok] - .02); E += np.where(ok, np.minimum(H * co * tot / np.maximum(pk, 1e-6), 60), 0) / 2
        e = np.zeros_like(dd); e[~q] = FORA; e[q] = COR[f[q]] / np.pi * E[:, None]; x = np.zeros_like(dd); x[q] = p + nf * .04; bad = np.zeros(len(dd), bool); bad[q] = tras & (tf < .3); s = np.zeros(len(dd), "i1"); s[q] = np.where(tras, -1, 1)
        dH[a:b], eH[a:b], fH[a:b], pH[a:b], sH[a:b], ruim[a:b] = d, e.reshape(m, NR, 3), np.where(q, f, -1).reshape(m, NR), x.reshape(m, NR, 3), s.reshape(m, NR), bad.reshape(m, NR).mean(1)
    def ler(V, p, nn):  # a luz indireta da volta anterior, como jogo/luz-loja.js lê
        u = np.clip((p - A) / CEL, 0, DIM - 1.001); k = u.astype(int); f = u - k; o = 0
        for x in (0, 1):
            for y in (0, 1):
                for z in (0, 1): o = o + (np.abs(1 - x - f[:, 0]) * np.abs(1 - y - f[:, 1]) * np.abs(1 - z - f[:, 2]))[:, None] * V[k[:, 0] + x, k[:, 1] + y, k[:, 2] + z]
        return np.maximum(0, o[:, :3] * (1 + (o[:, 3:] * nn).sum(1, keepdims=True) / np.maximum(lum(o[:, :3]), 1e-5)[:, None]))
    def volta(ab):
        a, b, primeira = ab; T = eH[a:b].reshape(-1, 3).copy(); f = fH[a:b].reshape(-1); q = f >= 0
        if not primeira: T[q] += COR[f[q]] / np.pi * ler(ANTES.reshape(*DIM, 6), pH[a:b].reshape(-1, 3)[q], N[f[q]] * sH[a:b].reshape(-1)[q][:, None])
        T = T.reshape(b - a, NR, 3); IND[a:b, :3] = T.mean(1) * np.pi; IND[a:b, 3:] = (lum(T)[..., None] * dH[a:b]).mean(1) * 2 * np.pi
    def tapar(V, bom):  # ponto dentro de peça toma a média dos vizinhos bons
        X, w = V.reshape(*DIM, 6).copy(), bom.reshape(DIM).astype("f4"); X[w == 0] = 0
        for _ in range(4):
            s = np.zeros_like(X); c = np.zeros(DIM, "f4")
            for e in range(3):
                for d in (1, -1): s += np.roll(X * (w > 0)[..., None], d, e); c += np.roll((w > 0).astype("f4"), d, e)
            q = (w == 0) & (c > 0); X[q] = s[q] / c[q][:, None]; w[q] = 1
        return X.reshape(-1, 6)
    ANTES = junta(n, 6); fatias = [(a, min(n, a + 1500)) for a in range(0, n, 1500)]; diga(S, len(TRI), "triângulos;", DIM, n, "pontos ×", NR, "raios;", len(L), "tubos")
    with Pool(4) as pool:
        pool.map(tracar, fatias, chunksize=1); bom = ruim < .25; diga("raios;", int((~bom).sum()), "pontos dentro de peça")
        for v in range(5): pool.map(volta, [(*f, v == 0) for f in fatias], chunksize=1); ANTES[:] = tapar(IND, bom); diga("volta", v, "média", ANTES[:, :3].mean(0).round(3))
    np.savez(f"{PASTA}/{S}.npz", ind=ANTES, teto=DIR_T, arm=DIR_A, bom=bom)

if ETAPA == "fechar":
    from PIL import Image
    soma, peso = 0, 0
    for s in sys.argv[3:]: d = np.load(f"{PASTA}/{s}.npz"); w = np.where(d["bom"], 1., 1e-3)[:, None]; soma = soma + w * (d["ind"] + d["arm"] + d["teto"] * (1 - AO_VIVO)); peso = peso + w
    X = (soma / peso).reshape(*DIM, 6).astype("f4"); X[..., 3:] /= np.maximum(lum(X[..., :3]), 1e-4)[..., None]  # a direção, em proporção da luz do ponto
    for e in range(3): Y = np.pad(X, [(1, 1) if k == e else (0, 0) for k in range(4)], "edge"); m = lambda s: tuple(slice(1 + s, (s - 1) or None) if k == e else slice(None) for k in range(4)); X = Y[m(0)] * .7 + (Y[m(-1)] + Y[m(1)]) * .15  # um alisado curto tira o chuvisco
    teto = float(np.percentile(X[..., :3], 99.7)); folha = lambda Q: np.concatenate(list(Q.transpose(1, 2, 0, 3)), 0); im = np.concatenate([folha(np.sqrt(np.clip(X[..., :3] / teto, 0, 1))), folha(np.clip(X[..., 3:] / 4 + .5, 0, 1))], 1)
    os.makedirs(SAIDA, exist_ok=True); f = f"{SAIDA}/loja.webp"; Image.fromarray((im * 255 + .5).astype("u1")).save(f, lossless=True, quality=90, method=5, exact=True); json.dump({"dim": DIM.tolist(), "teto": round(teto, 4)}, open(f"{SAIDA}/loja.json", "w"))
    diga(im.shape, os.path.getsize(f) // 1024, "KB; teto", round(teto, 2), "mediana", np.median(X[..., :3]).round(3), "p5", np.percentile(X[..., :3], 5).round(3), "p95", np.percentile(X[..., :3], 95).round(3))
