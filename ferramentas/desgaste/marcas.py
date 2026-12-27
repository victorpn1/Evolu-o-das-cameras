"""Desenha as marcas que todas as câmeras dividem: riscos (vermelho finos, verde fundos), fungo que cresce como galho (azul). Uso: python3 marcas.py <saída.webp>"""
import sys, math, numpy as np
from PIL import Image, ImageDraw, ImageFilter
r = np.random.default_rng(7); N, K = 1024, 2; canais = []
for n, comp, larg in ((520, (.03, .22), (1, 1)), (46, (.05, .3), (2, 3))):      # repete nas bordas: cada risco é desenhado nas 9 posições
    im = Image.new("L", (N * K, N * K)); d = ImageDraw.Draw(im)
    for _ in range(n):
        x, y, a, c, v = *r.random(2), r.random() * 6.28, r.uniform(*comp), r.normal(0, .5); p = []
        for t in np.linspace(0, 1, 14): p.append((x, y)); x += math.cos(a) * c / 13; y += math.sin(a) * c / 13; a += v / 13
        cor, w = int(r.uniform(70, 255)), int(r.integers(larg[0], larg[1] + 1))
        for ox in (-1, 0, 1):
            for oy in (-1, 0, 1): d.line([((q + ox) * N * K, (s + oy) * N * K) for q, s in p], fill=cor, width=w)
    canais.append(im.resize((N, N), Image.LANCZOS))
# fungo: fios que saem de alguns focos, abrem em leque e se dividem
im = Image.new("L", (N * K, N * K)); d = ImageDraw.Draw(im); C = N * K / 2
for _ in range(16):
    f = r.random() * 6.28; q = C * r.uniform(.1, .92); cx, cy = C + math.cos(f) * q, C + math.sin(f) * q; pontas = [(cx, cy, r.random() * 6.28, r.uniform(.5, 1)) for _ in range(int(r.integers(9, 18)))]; vida = int(r.integers(26, 60))
    for t in range(vida):
        novas = []
        for x, y, a, h in pontas:
            a += r.normal(0, .22); x2, y2 = x + math.cos(a) * 9, y + math.sin(a) * 9; d.line([(x, y), (x2, y2)], fill=int(235 * h * (1 - .55 * t / vida)), width=3 if t < vida * .3 else 2)
            if r.random() > .02: novas.append((x2, y2, a, h))
            if r.random() < .055 and len(pontas) < 160: novas.append((x2, y2, a + r.choice([-1, 1]) * r.uniform(.4, .9), h * .9))
        pontas = novas
fino = im.resize((N, N), Image.LANCZOS); halo = fino.filter(ImageFilter.GaussianBlur(9)); canais.append(Image.fromarray(np.clip(np.asarray(fino, float) + np.asarray(halo, float) * .7, 0, 255).astype("u1")))
Image.merge("RGB", canais).save(sys.argv[1], quality=86, method=6)
