"""Peças de casa japonesa de bairro, por regra: janelas de alumínio, portas, telhados, varandas, ar-condicionado, calhas, botijões.
Tudo em metros, frente em +z, chão em y = 0. Usa as ferramentas de ../chureito/obra.py."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../chureito"))
from obra import *
from obra import _mapas, _nuvem
g = np.random.default_rng(41)

# ---------- texturas: cor clara e relevo; quem dá a cor é o material ----------
def lambri(n=512, fil=6, semente=2):  # placas horizontais de fachada, com emenda vertical
    r = np.random.default_rng(semente); yy, xx = np.mgrid[0:n, 0:n].astype(np.float32); v = (yy % (n / fil)) / (n / fil); j = (yy // (n / fil)).astype(int); u = (xx + (j % 2) * n / 2) % n; junta = np.where(v < .05, .4, 0) + np.where(np.minimum(u, n - u) < 1.3, .3, 0); t = 1 + _nuvem(n, n, 4, r) * .02 + r.standard_normal((n, n)) * .012 + r.uniform(-.02, .02, fil)[j]
    return _mapas((t * (1 - junta))[..., None] * np.array([.93, .93, .93]), np.minimum(v * 5, 1) * 2 + v * .8, .9)
def ondas(n=512, k=16, semente=4):  # chapa ondulada: a onda corre em u
    r = np.random.default_rng(semente); yy, xx = np.mgrid[0:n, 0:n].astype(np.float32); o = np.sin(xx / n * 2 * pi * k); suja = _nuvem(n, n, 3, r, 9, .4, 1) * .05; return _mapas((.88 + o * .05 + suja - np.where(yy < 2, .25, 0) + r.standard_normal((n, n)) * .008)[..., None] * np.ones(3), o * 2.4, .9)
def reboco(n=512, semente=6):
    r = np.random.default_rng(semente); a = r.standard_normal((n, n)); m = sum(np.roll(a, (i, j), (0, 1)) for i in (-1, 0, 1) for j in (-1, 0, 1)) / 3; return _mapas((.92 + _nuvem(n, n, 3, r) * .025 + m * .012)[..., None] * np.ones(3), m * .5, .55)
def laminas(n=256, k=12, semente=5):  # porta de enrolar e veneziana
    r = np.random.default_rng(semente); yy, xx = np.mgrid[0:n, 0:n].astype(np.float32); v = (yy % (n / k)) / (n / k); return _mapas((.9 - np.where(v < .1, .35, 0) + _nuvem(n, n, 3, r) * .02)[..., None] * np.ones(3), np.sin(v * pi) * 2.2, .9)
def ardosia(n=512, fil=8, larg=6, semente=8):
    r = np.random.default_rng(semente); yy, xx = np.mgrid[0:n, 0:n].astype(np.float32); f = n / fil; j = (yy // f).astype(int); l = n / larg; u = (xx + (j % 2) * l / 2) % n; i = (u // l).astype(int) % larg; v = (yy % f) / f; w = u % l; t = .85 + r.uniform(-.07, .07, (fil, larg))[j, i] + r.standard_normal((n, n)) * .02 - np.where(v > .94, .4, 0) - np.where(np.minimum(w, l - w) < 1.2, .3, 0)
    return _mapas(t[..., None] * np.ones(3), v * 1.4, .9)
def kawara(n=512, k=6, semente=9):  # telha de barro esmaltada: canal e capa em ondas, fiadas marcadas
    r = np.random.default_rng(semente); yy, xx = np.mgrid[0:n, 0:n].astype(np.float32); u = (xx % (n / k)) / (n / k); v = (yy % (n / k)) / (n / k); i, j = (xx // (n / k)).astype(int), (yy // (n / k)).astype(int); h = np.where(u < .62, -np.sin(u / .62 * pi) * .55, np.sin((u - .62) / .38 * pi) * .9); t = .8 + r.uniform(-.08, .08, (k, k))[j, i] + h * .1 - np.where(v > .93, .4, 0) + r.standard_normal((n, n)) * .012
    return _mapas(t[..., None] * np.ones(3), h * 9 + v * 3, .9)
def blocos(n=512, semente=12):  # muro de blocos de concreto, 40 x 20 cm
    r = np.random.default_rng(semente); yy, xx = np.mgrid[0:n, 0:n].astype(np.float32); f = n / 5; j = (yy // f).astype(int); l = n / 2.5; w = (xx + (j % 2) * l / 2) % l; v = yy % f; t = .88 + r.standard_normal((n, n)) * .03 + _nuvem(n, n, 4, r) * .04 - np.where((v < 2.4) | (w < 2.4), .28, 0); return _mapas(t[..., None] * np.ones(3), np.where((v < 3) | (w < 3), -1., 0) + r.standard_normal((n, n)) * .06, .9)
TEX = lambda: {"lambri": lambri(), "ondas": ondas(), "reboco": reboco(), "laminas": laminas(), "ardosia": ardosia(), "kawara": kawara(), "blocos": blocos(), "tinta": tinta(), "tabua": madeira((214, 196, 172), semente=8, contraste=.16)}

def materiais(O):
    M = O.material
    # as paredes nascem claras: no jogo, cada casa pode receber a sua cor (material que começa com "parede")
    M("parede-placa", 0xefebe2, .86, 0, "lambri", 1.6); M("parede-lisa", 0xeee9dd, .93, 0, "reboco", 2); M("parede-onda", 0xe4e6e4, .62, .25, "ondas", 1.2); M("barra", 0x8f8a80, .93, 0, "reboco", 2); M("bloco", 0xb0ada5, .95, 0, "blocos", 1)
    M("telhado-ardosia", 0x5a5f66, .8, 0, "ardosia", 1.8); M("telhado-chapa", 0x77858c, .55, .3, "ondas", 2.2); M("telhado-telha", 0x5f666e, .42, .1, "kawara", 1.6)
    M("aluminio", 0xc3c6c6, .42, .65); M("bronze", 0x4d423a, .5, .5); M("vidro", 0x39474e, .08, .3); M("cortina", 0xd9d6cc, .95); M("madeira", 0x6b4c37, .8, 0, "tabua", 1.4); M("porta", 0x4c3528, .6, 0, "tabua", 1.2); M("branco", 0xeeeeea, .55); M("plastico", 0xd8d9d3, .6); M("preto", 0x202124, .6); M("aco", 0xb4b9bb, .4, .7); M("rolo", 0xd2d5d4, .5, .3, "laminas", 1.0); M("laranja", 0xd9682a, .5); M("vermelho", 0xb5332a, .55); M("azul", 0x3f6f9e, .6); M("lona", 0xe9e4d6, .9); M("botijao", 0xa9adab, .5, .4); M("concreto", 0xaaa79f, .93, 0, "reboco", 2.4); M("ferrugem", 0x8b553b, .85, .2); M("luz", 0xffe2b0, .5); M("verde", 0x3f7d5e, .5); M("pano-azul", 0x4b6d96, .95); M("pano-rosa", 0xcf9c9c, .95)

# ---------- peças. F: mover(...) leva o plano xy (olhando para +z) até a parede ----------
def janela(O, F, w, h, folhas=2, moldura="aluminio", cortina=True, caixa=False, grade=False, beiral=False, fosca=False):
    """janela de correr; o zero é o meio do peitoril. caixa: a caixa da persiana de enrolar por cima; grade: barras de fora"""
    with O.com(F):
        O.caixa(0, 0, .012, w, h, .02, "cortina" if fosca else "vidro", tira="z", tom=1)
        if cortina and not fosca:
            for s in (-1, 1): c = w * g.uniform(.12, .32); O.caixa(s * (w / 2 - c / 2), .03, .024, c, h - .06, .004, "cortina", tira="zxXyY", tom=g.uniform(.6, .82))
        t = .055; O.caixa(0, -t, .035, w + 2 * t, t, .11, moldura, tom=1); O.caixa(0, h, .035, w + 2 * t, t, .09, moldura, tom=1); [O.caixa(s * (w + t) / 2, 0, .035, t, h, .09, moldura, tira="yY", tom=1) for s in (-1, 1)]
        for i in range(folhas):
            a = -w / 2 + w * i / folhas; b = w / folhas; z = .034 + (i % 2) * .018
            for x in (a + .02, a + b - .02): O.caixa(x, 0, z, .038, h, .02, moldura, tira="yYz", tom=1)
            for y in (0, h - .045): O.caixa(a + b / 2, y, z, b, .045, .02, moldura, tira="xXz", tom=1)
        O.caixa(0, -t - .03, .075, w + .16, .03, .15, moldura, tom=.95)
        if caixa: O.caixa(0, h + t, .09, w + .2, .24, .18, moldura, ch=.012, tom=1.02); [O.caixa(s * (w / 2 + .08), 0, .08, .05, h + t, .07, moldura, tom=1) for s in (-1, 1)]
        if beiral: O.caixa(0, h + .34, .28, w + .5, .05, .56, "telhado-chapa", rx=.16); [O.caixa(s * (w / 2 + .1), h + .2, .16, .03, .16, .3, moldura) for s in (-1, 1)]
        if grade: [O.caixa(x, .04, .17, .018, h - .08, .018, moldura, tira="yY") for x in np.linspace(-w / 2, w / 2, max(4, int(w / .11)))]; [O.caixa(0, y, .17, w + .06, .03, .03, moldura) for y in (.02, h - .05)]; [O.caixa(s * w / 2, y, .1, .02, .025, .15, moldura) for s in (-1, 1) for y in (.02, h - .05)]
def porta(O, F, w=.92, h=2.1, cor="porta", lateral=0):
    with O.com(F):
        O.caixa(0, 0, .02, w, h, .05, cor, tira="z"); [O.caixa(s * (w / 2 + .03), 0, .03, .06, h + .06, .1, "bronze") for s in (-1, 1)]; O.caixa(0, h, .03, w + .1, .06, .1, "bronze"); O.caixa(w * .34, .75, .07, .035, .62, .05, "aco", ch=.008); [O.caixa(x, .25, .047, .1, h - .5, .008, "vidro") for x in (-.12,)]
        if lateral: O.caixa(-w / 2 - lateral / 2 - .06, 0, .03, lateral, h, .03, "cortina", tom=.8); O.caixa(-w / 2 - lateral - .09, 0, .03, .06, h + .06, .1, "bronze")
def aparelho(O, x, y, z, ry=0, pes=True, simples=False):
    """a unidade de fora do ar-condicionado, com os tubos que sobem pela parede"""
    if simples:
        with O.com(mover(x, y, z, ry=ry)): O.caixa(0, .06, .2, .78, .58, .29, "plastico", tira="yz", tom=1); O.torno([(0, 0), (.22, .004)], "preto", M=mover(-.12, .36, .347, rx=pi / 2), seg=10); return
    with O.com(mover(x, y, z, ry=ry)):
        O.caixa(0, .1, .2, .78, .56, .29, "plastico", ch=.015, tom=1); O.torno([(.0, 0), (.22, 0), (.235, .012), (.22, .02)], "preto", M=mover(-.12, .38, .345, rx=pi / 2), seg=16); [O.torno([(r - .006, .02), (r + .006, .024)], "plastico", M=mover(-.12, .38, .345, rx=pi / 2), seg=14) for r in (.06, .11, .16, .21)]; O.caixa(.29, .16, .348, .13, .44, .01, "plastico", tom=.86)
        if pes: [O.caixa(s * .28, 0, .2, .08, .1, .36, "preto") for s in (-1, 1)]
        O.tubo([(.34, .3, .1), (.44, .36, .06), (.46, .6, .05), (.46, 1.9, .05)], .028, "plastico", 6)
def calha(O, p, q, descidas=(), y0=0):
    """calha de p a q; descidas: frações onde desce um cano até y0"""
    p, q = np.array(p, float), np.array(q, float); d = (q - p) / np.linalg.norm(q - p); n = np.array([-d[2], 0, d[0]]); P = [[tuple(e + n * .055 * cos(a) + np.array([0, -.05 * sin(a), 0])) for a in np.linspace(0, pi, 7)] for e in (p, q)]; uv = [[(j, i * .02) for i in range(7)] for j in (0, 1)]; O.malha(P, "bronze", uv, 1); O.malha(P, "bronze", uv, .8, vira=True)
    for f, (dx, dz) in descidas: a = p + (q - p) * f; O.tubo([a + [0, -.04, 0], a + [0, -.12, 0], a + [dx, -.34, dz], a + [dx, y0 - a[1], dz]], .032, "bronze", 7)
def telhado(O, x, z, w, d, y0, sobe, mat, over=.45, eixo="x", fino=.1, empena="parede-lisa", w0=None, neve_=True, dois=True):
    """duas águas com espessura, testeira e cumeeira. eixo: por onde corre a cumeeira; w (ao longo do eixo) e d são os da parede"""
    with O.com(mover(x, 0, z, ry=0 if eixo == "x" else pi / 2)):
        W = w / 2 + over; D = d / 2 + over; k = sobe / (d / 2); L = math.hypot(D, D * k)
        for s in (-1, 1):
            P = [[(-W * s, y0 - over * k + fino, s * D), (W * s, y0 - over * k + fino, s * D)], [(-W * s, y0 + sobe + fino, 0), (W * s, y0 + sobe + fino, 0)]]; n = max(2, int(2 * W / 2)); m = 5
            G = [[tuple(np.array(P[0][0]) * (1 - v) * (1 - u) + np.array(P[0][1]) * (1 - v) * u + np.array(P[1][0]) * v * (1 - u) + np.array(P[1][1]) * v * u) for u in np.linspace(0, 1, n + 1)] for v in np.linspace(0, 1, m + 1)]; O.malha(G, mat, [[(u * 2 * W, v * L) for u in np.linspace(0, 1, n + 1)] for v in np.linspace(0, 1, m + 1)], 1)
            O.malha([[(a[0], a[1] - fino, a[2]) for a in r] for r in G], "madeira", [[(u, v * L) for u in np.linspace(0, 1, n + 1)] for v in np.linspace(0, 1, m + 1)], .75, vira=True)
            O.caixa(0, y0 - over * k - .035, s * (D + .005), 2 * W + .02, fino + .05, .03, "bronze", tom=1); calha(O, (-W, y0 - over * k + .05, s * (D + .07)), (W, y0 - over * k + .05, s * (D + .07)), [(.03 if s > 0 else .97, (.3 if s > 0 else -.3, -s * (over + .02)))], .05)
            for e in (-1, 1): O.viga((e * W, y0 - over * k + fino / 2 - .01, s * D), (e * W, y0 + sobe + fino / 2 - .01, 0), .035, fino + .08, "bronze", tom=1)
            if neve_: [O.caixa(t, y0 - over * k + fino + .55 * k + .0, s * (D - .55), .03, .09, .06, "bronze") for t in np.arange(-W + .5, W, .9)]
        O.caixa(0, y0 + sobe + fino - .02, 0, 2 * W + .04, .09, .24, mat, tom=.85, ch=.02)
        for e in (-1, 1): O.recorte([(-d / 2, 0), (d / 2, 0), (0, sobe)], .04, empena, mover(e * (w / 2 - .02), y0, 0, ry=e * pi / 2), 1, costas=False); O.caixa(e * (w / 2 + .01), y0 + sobe * .42, 0, .04, .22, .34, "aluminio", tom=.8)
def varanda(O, F, w, d, h=1.05, cheia=True, cor="parede-placa", varal=True, roupa=True):
    """sacada: laje, guarda-corpo cheio ou de barras, suporte de varal e roupa"""
    with O.com(F):
        O.caixa(0, -.18, d / 2, w, .18, d, "branco", tom=.95)
        if cheia: O.caixa(0, 0, d - .05, w, h - .12, .1, cor); [O.caixa(s * (w / 2 - .05), 0, d / 2, .1, h - .12, d - .1, cor) for s in (-1, 1)]; [O.caixa(0, y, d - .05, w + .04, .045, .07, "aluminio") for y in (h, )]; [O.caixa(s * (w / 2 - .05), h, d / 2, .07, .045, d, "aluminio") for s in (-1, 1)]; [O.caixa(x, h - .12, d - .05, .05, .13, .05, "aluminio") for x in np.linspace(-w / 2 + .1, w / 2 - .1, 5)]; O.caixa(0, h - .13, d - .05, w + .02, .02, .13, "aluminio")
        else: [O.caixa(0, y, d - .04, w, .05, .05, "aluminio") for y in (.08, h)]; [O.caixa(x, .1, d - .04, .025, h - .1, .025, "aluminio", tira="yY") for x in np.linspace(-w / 2 + .03, w / 2 - .03, int(w / .12))]; [[O.caixa(s * (w / 2 - .03), y, d / 2, .05, .05, d, "aluminio") for y in (.08, h)] for s in (-1, 1)]; [O.caixa(s * (w / 2 - .03), .1, z, .025, h - .1, .025, "aluminio", tira="yY") for s in (-1, 1) for z in np.linspace(.1, d - .15, max(3, int(d / .13)))]
        if varal:
            [O.caixa(s * w * .32, h + .1, d - .3, .03, .34, .5, "aluminio", tom=.9) for s in (-1, 1)]; [O.tubo([(-w * .42, h + .32, z), (w * .42, h + .32, z)], .015, "aco", 6) for z in (d - .2, d - .42)]
            if roupa:
                x = -w * .36
                while x < w * .3: a = g.uniform(.3, .62); b = g.uniform(.45, .8); O.malha([[(x + a * u, h + .32 - b * v, d - .2 + .02 * math.sin(u * 7 + x) * v) for u in np.linspace(0, 1, 6)] for v in (1, 0)], ["branco", "pano-azul", "pano-rosa", "lona"][g.integers(4)], [[(u, v) for u in np.linspace(0, 1, 6)] for v in (0, 1)], 1); O.malha([[(x + a * u, h + .32 - b * v, d - .21 + .02 * math.sin(u * 7 + x) * v) for u in np.linspace(0, 1, 6)] for v in (1, 0)], "lona", [[(u, v) for u in np.linspace(0, 1, 6)] for v in (0, 1)], .9, vira=True); x += a + g.uniform(.06, .25)
def corpo(O, x, z, w, d, y0, y1, mat, canto="branco"):
    O.caixa(x, y0, z, w, y1 - y0, d, mat, tira="yY", tom=1)
    if canto: [O.caixa(x + a * w / 2, y0, z + b * d / 2, .07, y1 - y0, .07, canto, tira="yY", tom=1) for a in (-1, 1) for b in (-1, 1)]
def base(O, x, z, w, d, h=.38, fundo=1.6):
    O.caixa(x, -fundo, z, w - .02, h + fundo, d - .02, "barra", tira="yY", tom=1); O.caixa(x, h - .03, z, w + .05, .04, d + .05, "aluminio", tom=.9); [O.caixa(x + a, .1, z + s * (d / 2 - .005), .4, .14, .02, "preto") for s in (-1, 1) for a in np.linspace(-w * .34, w * .34, 3)]
def degraus(O, x, z, w, n=2, h=.36, p=.32):
    for i in range(n): O.caixa(x, -.5, z + p * (n - i) / 2, w + (0 if i else .1), .5 + h * (i + 1) / (n + .0), p * (n - i), "concreto", tira="yz", ch=.012, tom=1)
def botijoes(O, x, z, ry=0):
    with O.com(mover(x, 0, z, ry=ry)): O.caixa(0, 0, .22, .95, .1, .5, "concreto"); [O.torno([(0, .1), (.17, .1), (.185, .16), (.185, 1.05), (.15, 1.19), (.07, 1.25), (.07, 1.33), (0, 1.33)], "botijao", s * .23, 0, .22, 16) for s in (-1, 1)]; O.tubo([(-.23, 1.33, .22), (-.1, 1.45, .12), (.1, 1.45, .12), (.23, 1.33, .22)], .012, "preto", 5); O.caixa(0, 1.38, .08, .22, .18, .12, "plastico"); O.tubo([(-.45, .75, .04), (-.3, .72, .42), (.3, .72, .42), (.45, .75, .04)], .008, "aco", 4)
def antena(O, x, y, z):
    O.tubo([(x, y, z), (x, y + 1.7, z)], .02, "aco", 6); O.tubo([(x - .6, y + 1.55, z), (x + .6, y + 1.55, z)], .01, "aco", 5); [O.tubo([(x + a, y + 1.55, z - .2), (x + a, y + 1.55, z + .2)], .006, "aco", 4) for a in np.linspace(-.55, .55, 9)]
def medidor(O, F):
    with O.com(F): O.caixa(0, 0, .08, .2, .3, .15, "plastico", ch=.01); O.torno([(0, 0), (.07, 0), (.06, .04), (0, .05)], "vidro", M=mover(0, .18, .155, rx=pi / 2), seg=12); O.tubo([(0, .3, .06), (0, 1.6, .05)], .014, "plastico", 5)
def correio(O, F):
    with O.com(F): O.caixa(0, 0, .08, .36, .28, .16, "vermelho", ch=.02); O.caixa(0, .19, .165, .26, .03, .01, "preto"); O.caixa(0, .06, .165, .18, .05, .01, "branco")
