"""Passa as gravações para imagens da web. Uso: python3 fechar.py <pasta> <marca> <saída>"""
import sys, numpy as np
from PIL import Image, ImageFilter
P, N, S = sys.argv[1:4]; d = np.load(f"{P}/gravado-{N}.npz"); g = lambda x: np.where(x <= .0031308, x * 12.92, 1.055 * np.clip(x, 0, None) ** (1 / 2.4) - .055)
def sai(a, n, lado=None, q=88): i = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)); i = i.resize(lado, Image.LANCZOS) if lado else i; i.save(f"{S}/{n}.webp", quality=q, method=5); return i
# luz em sRGB, com teto TETO (o mesmo número em pagina/procedural.js); dividida pelo canto escuro, que o jogo multiplica de novo
TETO = 16.; ao = np.clip(d["ao"], 0, 1)
def limpar(L):  # tira o chuvisco; os vãos entre as peças são cheios com a cor vizinha para a borda não escurecer
    import pyoidn; from scipy.ndimage import distance_transform_edt
    vazio = L.max(2) <= 0; y, x = distance_transform_edt(vazio, return_distances=False, return_indices=True)
    return np.array(pyoidn.denoise(np.ascontiguousarray(L[y, x].astype("f4")), hdr=True, filter_type="RTLightmap"))
luz = limpar(d["luz"]) / np.maximum(ao, .35)[..., None]
print("luz: 50/95/99,5% =", np.percentile(luz.max(-1)[luz.max(-1) > .001], [50, 95, 99.5]))
sai(g(np.clip(luz / TETO, 0, 1)), f"luz-{N}"); sai(ao, f"ao-{N}", (1024, 1024), 80)
for n in ("corpo", "painel"): sai(g(d[f"{n}_cor"]), f"{n}-{N}", None, 88); sai(d[f"{n}_rug"][..., 0], f"{n}-rug-{N}", (1024, 1024), 75)
for n in (["rotulos"] if N == "0" else []) + [f"placas-{N}"]: Image.open(f"{P}/{n}.png").convert("RGB").save(f"{S}/{n}.webp", quality=90, method=5)
