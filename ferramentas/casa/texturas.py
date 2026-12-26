# Baixa as texturas da casa no Poly Haven (CC0) e prepara cor, relevo (normal) e arm (oclusão, aspereza, metal) em 1k.
# Uso: python3 ferramentas/casa/texturas.py   ->  jogo/texturas/casa/*.webp   (quem usa: jogo/materiais-casa.js)
import io, json, os, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
import numpy as np
PASTA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../jogo/texturas/casa")
# nome: (textura, cor média, saturação, contraste)
LISTA = {"tatami": ("tatami_mat", (184, 172, 122), 1, 1.15), "parede": ("clay_plaster", (222, 208, 180), 1, .7), "madeira-clara": ("cherry_veneer", (205, 170, 130), 1, 1.7), "madeira-escura": ("coated_pine", (112, 66, 40), .8, 1),
         "forro": ("japanese_cedar_planks", (184, 140, 96), .7, .8), "tecido": ("rough_linen", (205, 200, 190), .3, 1.6), "piso": ("oak_wood_planks", (150, 98, 58), 1, 1.1), "concreto": ("concrete_wall_008", (150, 147, 140), .4, 1), "pedra": ("grey_tiles", (112, 108, 100), .5, 1.2)}
pega = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"})).read()
def fazer(par):
    nome, (tx, cor, sat, con) = par; d = json.loads(pega(f"https://api.polyhaven.com/files/{tx}")); n = 0
    for k, saida, q in (("Diffuse", "cor", 84), ("nor_gl", "relevo", 72), ("arm", "arm", 70)):
        im = Image.open(io.BytesIO(pega(d[k]["1k"]["jpg"]["url"]))).convert("RGB")
        if saida == "cor":
            a = np.asarray(im).astype("f4"); cinza = a.mean(2, keepdims=True); a = cinza + (a - cinza) * sat; a = (1 + (a / a.mean((0, 1)) - 1) * con) * np.array(cor); im = Image.fromarray(a.clip(0, 255).astype("u1"))
        if nome == "tecido" or saida == "arm": im = im.resize((512, 512), Image.LANCZOS)
        f = f"{PASTA}/{nome}-{saida}.webp"; im.save(f, quality=q, method=6); n += os.path.getsize(f)
    print(nome, n // 1024, "KB")
with ThreadPoolExecutor(5) as p: list(p.map(fazer, LISTA.items()))
