"""Miudezas de rua japonesa, uma por grupo.  python3 rua.py <pasta> [ver]  ->  rua-inteiro.glb
quiosque, barraca, guarda-sol, galpao-branco, sanitarios, telefone, poste, cavalete, placa-alta. As placas nascem lisas: o jogo escreve nelas."""
from pecas import *
PASTA = sys.argv[1]; O = Obra(); materiais(O); VER = "ver" in sys.argv; L = "parede-lisa"
frente = lambda x, y, z: mover(x, y, z); fundo = lambda x, y, z: mover(x, y, z, ry=pi); dir_ = lambda x, y, z: mover(x, y, z, ry=pi / 2); esq = lambda x, y, z: mover(x, y, z, ry=-pi / 2)

# ---------- quiosque: casinha pré-fabricada de 5,4 x 2,7, balcão aberto, toldo e faixa para o letreiro ----------
O.grupo("quiosque"); [O.caixa(x, -.5, z, .4, .72, .4, "bloco", tira="yY") for x in (-2.4, 0, 2.4) for z in (-1.1, 1.1)]; O.caixa(0, .2, 0, 5.4, .14, 2.7, "aluminio"); H = 2.55
O.caixa(0, .34, -1.3, 5.3, H - .34, .08, "parede-onda", tira="yY"); [O.caixa(s * 2.63, .34, 0, .08, H - .34, 2.6, "parede-onda", tira="yY") for s in (-1, 1)]
O.caixa(-.75, .34, 1.3, 3.8, .85, .08, "parede-onda", tira="y"); O.caixa(-.75, 2.15, 1.3, 3.8, .4, .08, "parede-onda", tira="Y"); O.caixa(1.95, .34, 1.3, 1.36, H - .34, .08, "parede-onda", tira="yY"); [O.caixa(x, .34, 1.32, .1, H - .34, .1, "aluminio") for x in (-2.63, 1.2, 2.63)]
O.caixa(-.75, 1.18, 1.5, 3.86, .05, .62, "madeira", ch=.012, tom=1.2); O.caixa(-.75, .4, -.5, 3.6, .04, 1.5, "preto"); O.caixa(-1.8, .36, -.9, 1.1, 1.75, .6, "branco", ch=.02); O.caixa(-.4, .36, -.9, 1.3, .86, .6, "aco"); O.caixa(-.4, 1.22, -.9, .9, .55, .5, "aco", ch=.02); [O.torno([(0, 0), (.045, 0), (.05, .16), (0, .16)], ["pano-rosa", "lona", "pano-azul"][i % 3], -2.2 + i * .22, 1.23, 1.6, 10) for i in range(5)]; O.torno([(.0, 0), (.05, 0), (.08, .13), (0, .13)], "vermelho", .7, 1.23, 1.55, 12)
porta(O, frente(1.95, .35, 1.34), .78, 1.95, "aluminio"); O.caixa(1.95, -.2, 1.75, .95, .32, .6, "concreto"); O.caixa(0, H, 0, 5.7, .1, 3.0, "telhado-chapa", tom=1); O.caixa(0, H - .1, 1.52, 5.7, .22, .04, "branco"); O.caixa(-.75, H + .1, 1.36, 3.7, .62, .07, "branco", tom=1); [O.viga((x, H + .5, 1.3), (x, H + .1, .7), .04, .04, "aco") for x in (-2.3, .8)]
n = 11; O.malha([[(-2.65 + 3.8 * i / n, 2.16 - .42 * v + (0 if v < 1 else (.05 if i % 2 else 0)), 1.36 + .95 * v) for i in range(n + 1)] for v in (1, .5, 0)], "lona", [[(i, v) for i in range(n + 1)] for v in range(3)], [1.0 if i % 2 else .82 for _ in range(3) for i in range(n + 1)]); O.malha([[(-2.65 + 3.8 * i / n, 2.15 - .42 * v, 1.36 + .95 * v) for i in range(n + 1)] for v in (1, 0)], "lona", [[(i, v) for i in range(n + 1)] for v in range(2)], .7, vira=True); [O.viga((x, 1.5, 1.36), (x, 1.75, 2.28), .025, .025, "aluminio") for x in (-2.62, 1.12)]
janela(O, dir_(2.67, 1.2, 0), 1.1, .8, 2); aparelho(O, -1.6, .0, -1.34, pi); O.torno([(0, 0), (.26, 0), (.28, .7), (.29, .74), (0, .78)], "azul", 2.2, 0, 2.3, 16)

# ---------- barraca de comida: estrutura de canos, lona com babado, mesa com bandejas ----------
O.grupo("barraca")
for x in (-1.35, 1.35): O.tubo([(x, 0, -.95), (x, 2.45, -.95)], .025, "aco", 7); O.tubo([(x, 0, .95), (x, 2.1, .95)], .025, "aco", 7); O.tubo([(x, 2.45, -.95), (x, 2.1, .95)], .022, "aco", 6); O.tubo([(x, .85, -.95), (x, .85, .95)], .016, "aco", 5)
[O.tubo([(-1.35, y, z), (1.35, y, z)], .022, "aco", 6) for y, z in ((2.45, -.95), (2.1, .95), (2.28, 0))]; m = 13
for v_, t in ((False, 1), (True, .78)): O.malha([[(-1.5 + 3 * i / m, 2.5 - .41 * v - .03 * sin(pi * i / m) * sin(pi * min(1, v)), -1.05 + 2.15 * v) for i in range(m + 1)] for v in (1, .75, .5, .25, 0)], "vermelho", [[(i / 4, v) for i in range(m + 1)] for v in range(5)], t, vira=v_)
for i in range(m): a, b = -1.5 + 3 * i / m, -1.5 + 3 * (i + 1) / m; O.recorte([(a, 0), (b, 0), (b, -.2), ((a + b) / 2, -.31), (a, -.2)], .008, "vermelho" if i % 2 else "branco", mover(0, 2.1, 1.1), 1)
O.caixa(0, .02, .45, 2.5, .8, .75, "lona", ch=.01, tom=.98); O.caixa(0, .82, .45, 2.62, .05, .85, "madeira", tom=1.3)
for i in range(5): x = -1 + i * .5; O.caixa(x, .87, .45, .42, .05, .34, "aco", ch=.01); [O.torno([(0, 0), (.04, .01), (.055, .045), (.03, .09), (0, .095)], ["laranja", "madeira", "pano-rosa", "verde", "ferrugem"][i], x + a, .91, .45 + c, 9) for a in (-.12, 0, .12) for c in (-.09, .09)]
O.caixa(-.6, .3, -.6, 1.1, .5, .5, "aco"); O.torno([(0, 0), (.2, 0), (.22, .26), (.23, .28), (.0, .3)], "aco", -.6, .8, -.6, 18); O.caixa(.75, .0, -.6, .6, .72, .5, "azul", ch=.02); O.torno([(0, 0), (.15, 0), (.17, .3), (.1, .42), (0, .42)], "botijao", 1.05, 0, -.55, 14)

# ---------- guarda-sol com mesa redonda e dois bancos ----------
O.grupo("guarda-sol"); O.torno([(0, 0), (.27, 0), (.27, .06), (.05, .1), (0, .1)], "concreto", seg=18); O.tubo([(0, .05, 0), (0, 2.45, 0)], .022, "branco", 8); O.torno([(0, 0), (.42, 0), (.42, .025), (0, .025)], "branco", 0, .71, 0, 24); n = 8
for i in range(n):
    a, b = 2 * pi * i / n, 2 * pi * (i + 1) / n; Pm = lambda t, r, y: (r * sin(t), y, r * cos(t))
    for v_, t in ((False, 1), (True, .75)): O.malha([[Pm(a + (b - a) * u, r * (1 - .035 * sin(pi * u) * (r / 1.3)), y) for u in np.linspace(0, 1, 4)] for r, y in ((1.32, 1.88), (1.3, 2.05), (.7, 2.32), (.02, 2.45))], "azul" if i % 2 else "branco", [[(u, v) for u in range(4)] for v in range(4)], t, vira=v_)
    O.tubo([Pm(a, .03, 2.42), Pm(a, 1.28, 2.03)], .008, "aco", 4)
for a in (.9, 3.7): x, z = .95 * sin(a), .95 * cos(a); O.torno([(0, .0), (.17, 0), (.17, .035), (0, .035)], "madeira", x, .43, z, 18); [O.tubo([(x + .12 * sin(k * 2.1), .43, z + .12 * cos(k * 2.1)), (x + .17 * sin(k * 2.1), 0, z + .17 * cos(k * 2.1))], .012, "preto", 5) for k in range(3)]

# ---------- galpão branco do pátio: chapa ondulada e porta de enrolar ----------
O.grupo("galpao-branco"); W, D, H = 4.4, 3.4, 2.65; O.caixa(0, -1.2, 0, W + .2, 1.3, D + .2, "concreto", tira="y"); corpo(O, 0, 0, W, D, .1, H, "parede-onda", "aluminio"); O.caixa(0, H + .07, 0, W + .5, .09, D + .7, "telhado-chapa", rx=.05); O.caixa(0, H - .06, D / 2 + .33, W + .5, .2, .04, "aluminio")
O.caixa(-.25, .1, D / 2 + .02, 3.0, 2.2, .05, "rolo", tom=1); O.caixa(-.25, 2.28, D / 2 + .1, 3.2, .3, .24, "aluminio", ch=.02); [O.caixa(-.25 + s * 1.55, .1, D / 2 + .05, .1, 2.2, .1, "aluminio") for s in (-1, 1)]; O.caixa(-.25, .12, D / 2 + .08, 2.9, .07, .05, "aluminio"); O.caixa(-.25, .55, D / 2 + .06, .16, .06, .03, "preto"); O.caixa(1.75, 1.2, D / 2 + .02, .4, .55, .02, "branco"); O.caixa(1.75, 0, D / 2 + .22, .45, .85, .34, "azul", ch=.02, tom=.9); O.caixa(-2.0, .1, D / 2 + .16, .07, 1.35, .22, "madeira", rx=-.1)

# ---------- sanitários do pátio: dois vãos com porta de enrolar, janelas altas de veneziana ----------
O.grupo("sanitarios"); W, D, H = 5.6, 2.8, 2.6; O.caixa(0, -1.2, 0, W + .25, 1.3, D + .25, "concreto", tira="y"); corpo(O, 0, 0, W, D, .1, H, L, None); O.caixa(0, H, .12, W + .5, .13, D + .8, "branco", ch=.02); O.caixa(0, H - .1, D / 2 + .5, W + .5, .12, .04, "aluminio")
for s in (-1, 1): O.caixa(s * 1.75, .1, D / 2 + .015, 1.25, 2.15, .04, "rolo", tom=1); O.caixa(s * 1.75, 2.22, D / 2 + .08, 1.45, .26, .2, "aluminio", ch=.015); [O.caixa(s * 1.75 + e * .68, .1, D / 2 + .04, .08, 2.15, .09, "aluminio") for e in (-1, 1)]; O.caixa(s * .72, 1.35, D / 2 + .02, .34, .34, .03, "azul" if s < 0 else "vermelho"); O.caixa(s * .72, 1.5, D / 2 + .04, .1, .13, .01, "branco"); O.torno([(0, 0), (.05, 0), (.045, .09), (0, .1)], "branco", s * .72, 1.4, D / 2 + .04, 8)
O.caixa(0, 1.85, D / 2 + .02, .9, .4, .03, "rolo", tom=.85); [janela(O, F(s * W / 2, 1.75, 0), 1.5, .45, 2, fosca=True) for s, F in ((1, dir_), (-1, esq))]; O.caixa(0, .1, D / 2 + .3, .62, .72, .42, "branco", ch=.04); O.tubo([(0, .82, D / 2 + .2), (0, 1.02, D / 2 + .2), (0, 1.02, D / 2 + .36), (0, .96, D / 2 + .38)], .013, "aco", 7)

# ---------- cabine de telefone ----------
O.grupo("telefone"); S = .46; O.caixa(0, -.3, 0, 1.0, .38, 1.0, "concreto", tira="y"); [O.caixa(a * S, .08, c * S, .05, 2.2, .05, "aluminio", tira="yY") for a in (-1, 1) for c in (-1, 1)]; O.caixa(0, 2.26, 0, 1.02, .16, 1.02, "branco", ch=.03); O.caixa(0, 2.24, 0, .5, .03, .5, "luz")
for k in range(4):
    with O.com(mover(ry=k * pi / 2)): [O.caixa(0, y, S, 2 * S, .05, .04, "aluminio") for y in (.1, 1.05, 2.2)]; O.caixa(.36, .9, S + .03, .03, .4, .04, "aco") if k == 0 else 0
O.caixa(0, .95, -.32, .5, .04, .28, "aco"); O.caixa(0, 1.02, -.34, .34, .46, .2, "verde", ch=.02); O.caixa(.06, 1.28, -.235, .16, .1, .012, "preto"); O.caixa(.06, 1.1, -.235, .14, .14, .012, "aco"); O.caixa(-.12, 1.08, -.22, .055, .34, .05, "verde", ch=.015, tom=.8); O.caixa(0, 1.62, -.4, .5, .4, .015, "branco")

# ---------- poste de concreto com transformador, cruzetas e luminária (9 m; os fios são do cenário: isoladores em y 8,55 e 7,6) ----------
O.grupo("poste"); O.torno([(.17, -.6), (.165, .0), (.1, 9.1), (0, 9.12)], "concreto", seg=14); [O.caixa(0, y, .12, 1.9, .09, .09, "aco") for y in (8.45, 7.5)]; [O.viga((s * .6, y + .02, .12), (0, y - .45, .1), .03, .03, "aco") for s in (-1, 1) for y in (8.45, 7.5)]
[O.torno([(0, 0), (.035, .0), (.045, .03), (.025, .05), (.04, .08), (.02, .12), (0, .12)], "branco", x, y, .12, 9) for x in (-.85, -.4, .4, .85) for y in (8.54, 7.59)]
O.torno([(0, 0), (.21, 0), (.23, .04), (.23, .62), (.2, .68), (0, .7)], "botijao", 0, 6.35, .38, 16); [O.torno([(0, 0), (.03, 0), (.045, .05), (.02, .14), (0, .14)], "branco", x, 7.03, .38, 8) for x in (-.1, .1)]; O.caixa(0, 6.3, .2, .5, .07, .5, "aco"); [O.tubo([(x, 7.17, .38), (x * 2, 7.35, .25), (x * 4, 7.6, .12)], .008, "preto", 4) for x in (-.1, .1)]
O.tubo([(0, 5.35, -.1), (0, 5.55, -.5), (0, 5.62, -1.1)], .025, "aco", 7); O.caixa(0, 5.52, -1.25, .2, .1, .5, "plastico", ch=.03); O.caixa(0, 5.505, -1.27, .15, .02, .4, "luz"); [O.tubo([(s * .13, 2 + i * .45, 0), (s * .3, 2 + i * .45, 0)], .01, "aco", 5) for i in range(10) for s in ((-1) ** i,)]
O.torno([(.172, 1.1), (.172, 2.3)], "preto", seg=14); [O.torno([(.174, 1.15 + i * .3), (.174, 1.28 + i * .3)], "laranja", seg=14) for i in range(4)]; O.caixa(0, 2.7, .18, .16, .34, .02, "branco"); O.caixa(.0, 3.4, -.17, .3, .42, .16, "plastico", ch=.02)

# ---------- cavalete de cardápio e placa alta de madeira (lisos: o texto é do cenário) ----------
O.grupo("cavalete"); [O.caixa(0, .02, s * .19, .62, 1.05, .035, "madeira", rx=-s * .17) for s in (-1, 1)]; [O.caixa(0, .16, s * .2, .5, .78, .02, "preto", rx=-s * .17) for s in (-1, 1)]
O.grupo("placa-alta"); [O.caixa(s * .62, -.4, 0, .1, 2.6, .1, "madeira", ch=.01) for s in (-1, 1)]; O.caixa(0, .95, 0, 1.2, 1.05, .05, "branco"); [O.caixa(0, y, 0, 1.3, .07, .08, "madeira") for y in (.9, 2.0)]; O.caixa(0, 2.2, .06, 1.7, .05, .34, "madeira", rx=.28); O.caixa(0, 2.2, -.1, 1.7, .05, .34, "madeira", rx=-.28)
if __name__ == "__main__": O.fechar(PASTA, "rua", TEX(), lado=1536, amostras=24, alcance=1.0, so_ver=VER)
