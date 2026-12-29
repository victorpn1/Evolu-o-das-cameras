"""Mapa de uso em volume: serve para qualquer modelo, sem depender da malha de textura nem do nível de detalhe.
A câmera vira uma caixa de pontos; em cada ponto da superfície, a parte de volume cheio em volta diz se ali é quina para fora
(vermelho, onde a tinta gasta), canto fundo (verde, onde a sujeira junta) ou plano. Azul = revestimento de couro (zonas.json).
Uso: python3 medir3d.py <pasta dos .tri (triangulos.mjs)> <jogo/modelos/uso> [ficha ...]   -> <ficha>.webp e volumes.json (tamanho de cada caixa)"""
import sys, json, pathlib, numpy as np
from concurrent.futures import ProcessPoolExecutor
from scipy import ndimage as nd
from PIL import Image
A = pathlib.Path(__file__).parent; T, S = map(pathlib.Path, sys.argv[1:3]); ZONAS = json.loads((A / "zonas.json").read_text()); FINO, LADO, COL = 288, 120, 12
def medir(f):
    t = np.fromfile(T / f"{f}.tri", np.float32).reshape(-1, 3, 3).astype(np.float64); mn, mx = t.min((0, 1)), t.max((0, 1)); L = mx[0] - mn[0]; t = (t - (mn + mx) / 2) / L; dim = (mx - mn) / L
    h = dim.max() / FINO; folga = 14; n = np.ceil(dim / h).astype(int) + 2 * folga; org = -n * h / 2
    casca = np.zeros(n, bool); lado = np.linalg.norm(t - np.roll(t, 1, 1), axis=2).max(1); k = np.ceil(lado / (h * .7)).astype(int).clip(1)
    for g in np.unique(k):                                      # pontos o bastante em cada triângulo para não deixar furo
        i, j = np.meshgrid(np.arange(g + 1), np.arange(g + 1)); ok = i + j <= g; a, b = (i[ok] / g)[None, :, None], (j[ok] / g)[None, :, None]; q = t[k == g]
        for bl in np.array_split(q, max(1, len(q) * a.size // 4_000_000 + 1)):
            p = bl[:, None, 0] * (1 - a - b) + bl[:, None, 1] * a + bl[:, None, 2] * b; c = ((p.reshape(-1, 3) - org) / h).astype(int); casca[tuple(c.T)] = True
    for n_ in (1, 3, 5):                                        # modelo com frestas: fecha cada vez mais, até o ar de fora não entrar
        fora = nd.label(~nd.binary_closing(casca, iterations=n_))[0]; cheio = fora != fora[0, 0, 0]
        if cheio.sum() * h ** 3 / dim.prod() > .25: break
    else:                                                       # aberto demais (sem fundo, por exemplo): dentro é o ponto cercado de casca em 5 das 6 direções
        cerca = sum(np.maximum.accumulate(casca[tuple(slice(None, None, s if i == e else 1) for i in range(3))], e)[tuple(slice(None, None, s if i == e else 1) for i in range(3))].astype(np.uint8) for e in range(3) for s in (1, -1))
        cheio = nd.binary_opening((cerca >= 5) | nd.binary_dilation(casca), iterations=1) | casca
    pele = cheio & nd.binary_dilation(~cheio, iterations=1); ct = cheio.astype(np.float32)
    f1, f2 = nd.gaussian_filter(ct, .0072 / h), nd.gaussian_filter(ct, .021 / h); m1, m2 = np.median(f1[pele]), np.median(f2[pele])
    quina, canto = ((m1 - f1 - .07) / .26).clip(0, 1), ((f2 - m2 - .05) / .28).clip(0, 1)
    # da pele para o resto da caixa: cada ponto copia o ponto de superfície mais perto, senão a leitura entre dois pontos pega o vazio
    perto = nd.distance_transform_edt(~pele, return_distances=False, return_indices=True); quina, canto = quina[tuple(perto)], canto[tuple(perto)]
    e = dim.max() / LADO; d = np.ceil(dim / e).astype(int) + 4; eixos = [(np.arange(d[i]) - (d[i] - 1) / 2) * e for i in range(3)]; G = np.meshgrid(*eixos, indexing="ij"); C = [(g - org[i]) / h - .5 for i, g in enumerate(G)]
    R, V = (nd.map_coordinates(nd.gaussian_filter(x, .6), C, order=1, mode="nearest") for x in (quina, canto)); X, Y, Z = G; B = np.zeros_like(R); z = ZONAS.get(f, {})
    if "couro" in z:
        y0, y1 = z["couro"]; B = ((Y > y0) & (Y < y1)).astype(float); frente = Z > (dim[2] / 2 if "corpo" not in z else z["corpo"])
        if z.get("frente") is False: B[Z > z.get("placa", 0)] = 0
        if z.get("costas") is False: B[Z < z.get("fundo", 0)] = 0
        if "lados" in z: B[(X < z["lados"][0]) | (X > z["lados"][1])] = 0   # manivelas que saem dos lados
        if "menos" in z: x, y, rx, ry = z["menos"]; B[(((X - x) / rx) ** 2 + ((Y - y) / ry) ** 2 < 1) & (Z > z.get("placa", 0))] = 0
    img = np.stack([R, V, B], -1); lin = -(-d[1] // COL); folha = np.zeros((lin * d[2], COL * d[0], 3), np.uint8)
    for y in range(d[1]): folha[y // COL * d[2]:(y // COL + 1) * d[2], y % COL * d[0]:(y % COL + 1) * d[0]] = (img[:, y].transpose(1, 0, 2) * 255 + .5).astype("u1")
    Image.fromarray(folha).save(S / f"{f}.webp", quality=72, method=6); return f, [int(v) for v in d], round(float(e), 6), round(float(cheio.sum() * h ** 3 / dim.prod()), 2), round(float((quina[pele] > .3).mean()), 3), (S / f"{f}.webp").stat().st_size // 1024
if __name__ == "__main__":
    fs = sys.argv[3:] or list(ZONAS); p = S / "volumes.json"; v = json.loads(p.read_text()) if p.exists() else {}
    with ProcessPoolExecutor(3) as ex:
        for f, d, e, *resto in ex.map(medir, fs): v[f] = [*d, e]; print(f, d, "cheio, quina, KB:", *resto, flush=True)
    p.write_text(json.dumps(v, separators=(",", ":")))
