# Baixa as texturas do Sensō-ji no Poly Haven (CC0) e as deixa neutras: a cor continua a de sensoji.js, que a varanda também usa.
# Uso: python3 ferramentas/templo/texturas.py   ->  jogo/texturas/templo/*.webp   (quem usa: jogo/materiais-templo.js)
import io, json, os, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
import numpy as np
PASTA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../jogo/texturas/templo")
# nome: (textura, contraste da cor, aspereza média, força do relevo)
LISTA = {"laca": ("fine_grained_wood", .3, .48, 1.6), "tabua": ("fine_grained_wood", .6, .72, 1.6), "reboco": ("clay_plaster", 1, .9, 1), "granito": ("granular_concrete", .9, .84, 1),
         "calcada": ("rock_tile_floor", .85, .86, 1), "laje": ("concrete_pavement", .9, .84, 1)}
pega = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"})).read()
def fazer(par):
    nome, (tx, con, asp, rel) = par; d = json.loads(pega(f"https://api.polyhaven.com/files/{tx}")); n = 0
    for k, saida, q in (("Diffuse", "cor", 80), ("nor_gl", "relevo", 74), ("Rough", "aspereza", 70)):
        im = Image.open(io.BytesIO(pega(d[k]["1k"]["jpg"]["url"]))).convert("RGB"); a = np.asarray(im).astype("f4")
        if saida == "cor": c = a.mean(2, keepdims=True); a = np.repeat((1 + (c / c.mean() - 1) * con) * 228, 3, 2) * (1 + (a / np.maximum(a.mean(2, keepdims=True), 1) - (a / np.maximum(a.mean(2, keepdims=True), 1)).mean((0, 1))) * .4)
        elif saida == "relevo": a[..., :2] = 128 + (a[..., :2] - a[..., :2].mean((0, 1))) * rel
        else: a = a / a.mean() * asp * 255
        if saida == "cor": m = a.clip(0, 255).mean()
        im = Image.fromarray(a.clip(0, 255).astype("u1")); im = im if saida == "relevo" else im.resize((512, 512) if saida == "aspereza" else im.size, Image.LANCZOS)
        f = f"{PASTA}/{nome}-{saida}.webp"; im.save(f, quality=q, method=6); n += os.path.getsize(f)
    print(nome, n // 1024, "KB", "média da cor", round(float(m), 1))
with ThreadPoolExecutor(3) as p: list(p.map(fazer, LISTA.items()))
