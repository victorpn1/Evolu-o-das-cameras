"""Salão do Santuário Arakura Fuji Sengen, por regra.  Uso: python3 salao.py <pasta> [ver]   ->  salao-inteiro.glb
Telhados lidos nos pontos a laser de Yamanashi (cumeeiras, águas e beirais); paredes, varanda e enfeites pelas fotos do lugar.
Zero: chão, no meio da frente, na linha do beiral principal. x para a direita de quem reza olhando o salão, z para quem chega."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from templo import *
PASTA = sys.argv[1]; O = Obra(); materiais(O); VER = "ver" in sys.argv
BX, BY, CZ, CY = 6.7, 4.25, -4.0, 7.75                              # beiral: meia largura e altura; cumeeira: z e altura
PISO = .85; PX, PZ = 5.0, -1.55                                     # parede: meia largura e frente
curva = lambda t: .55 * t + .45 * t ** 2                            # telhado côncavo
canto = lambda u: .34 * abs(u) ** 5
frente = lambda z: BY + (CY - BY) * curva(np.clip(-z / 4, 0, 1))

# ---------- telhado principal: quatro águas embaixo, empena dos lados ----------
EMP = 4.05
KX, KZ, KY = 3.95, 2.0, 4.42                                       # alpendre: meia largura, frente e altura
def agua(z_sinal, lado=0, js=range(13)):
    P = []; U = []; ac = .43 * js[0]
    for j in js:
        r = j / 12 * 4; y = frente(-r); xm = max(EMP + .32, BX - r); us = np.linspace(-1, 1, 25)
        if z_sinal > 0 and lado: us = lado * np.linspace(1, (KX - .12) / xm, 9)[::lado]
        P.append([(u * xm, y + canto(u) * max(0, 1 - r / 2.2) ** 1.6, (-r if z_sinal > 0 else -8 + r)) for u in us]); U.append([(u * xm, ac) for u in us]); ac += .43
    O.malha(P, "telha", U, vira=z_sinal < 0)
agua(-1); agua(1, 0, range(3, 13)); agua(1, 1, range(4)); agua(1, -1, range(4))

for s in (-1, 1):
    P = []; U = []; ac = 0
    for j in range(8):  # a saia do lado, até a empena
        r = j / 7 * (BX - EMP); y = frente(-r); us = np.linspace(-1, 1, 21); P.append([(s * (BX - r), y + canto(u) * max(0, 1 - r / 2.2) ** 1.6, -4 + u * (4 - r)) for u in us]); U.append([(u * (4 - r), ac) for u in us]); ac += .43
    O.malha(P, "telha", U, vira=s > 0)
    # empena: tábuas, a tábua do beiral recortada e o enfeite pendurado
    yb = frente(-(BX - EMP)) - .1; O.recorte([(-1.45, 0), (1.45, 0), (.95, (CY - yb) * .5), (.45, (CY - yb) * .8), (0, CY - yb - .05), (-.45, (CY - yb) * .8), (-.95, (CY - yb) * .5)], .05, "lenho", mover(s * (EMP - .1), yb, -4, ry=s * pi / 2), .8)
    for t in (-1, 1): O.tubo([(s * (EMP + .3), frente(-(4 - q)) - .14, -4 + t * q) for q in np.linspace(.03, 1.5, 7)], .001, "lenho", 4); [O.viga((s * (EMP + .28), frente(-(4 - a)) - .16, -4 + t * a), (s * (EMP + .28), frente(-(4 - b)) - .16, -4 + t * b), .06, .24, "lenho", tom=.95) for a, b in ((.0, .5), (.5, 1.), (1., 1.55))]
    nuvem(O, s * (EMP + .33), CY - .55, -4, .5, .4, M=mover(ry=s * pi / 2), semente=4)
    for t in (-1, 1): O.tubo([(s * (EMP + .34 + (BX - EMP - .5) * q), frente(-(BX - EMP) * (1 - q)) + .05 + canto(1) * q ** 3, -4 + t * (4 - (BX - EMP) * (1 - q))) for q in np.linspace(0, .97, 7)], .075, "cume", 8)  # espigões
cumeeira(O, (-EMP - .25, CY - .05, CZ), (EMP + .25, CY - .05, CZ), .42, .36)
lev = lambda u: canto(u)
meio = lambda u: canto(1 - (1 - abs(u)) * .5) if False else 0
for s in (-1, 1): e = [(s * BX, BY, 0), (s * (KX - .1), BY, 0)][::s]; larg = BX - KX + .1; beiral(O, e[1], e[0], (0, -1.6), .28, 0, lift=(lambda v, s=s: canto(1 - larg * (1 - s * v) / 2 / BX)), mitra=(0, 1) if s > 0 else (1, 0))
for s in (-1, 1): beiral(O, (s * BX, BY, -4 - 4 * s), (s * BX, BY, -4 + 4 * s), (-s * 1.75, 0), .28, 0, lift=lev, mitra=(1, 1)); O.viga((s * (PX - .1), BY - .02, PZ - .1), (s * (BX + .02), BY + .12, .02), .17, .2, "lenho", "z", ponta="claro")

# ---------- telhado do alpendre (kōhai): sai do principal e avança dois metros ----------
kl = lambda u: .12 * abs(u) ** 4
def alp(z): return KY + .2 * ((KZ - z) / 2) ** 1.5 if z > 0 else frente(z) + .37 * max(0, 1 + z / 1.25) ** 2 - .01
us = np.linspace(-1, 1, 19); zs = np.r_[np.linspace(KZ, 0, 7), -.4, -.8, -1.1, -1.25]; O.malha([[(u * KX, alp(z) + kl(u) * max(0, 1 - (KZ - z) / 2.5), z) for u in us] for z in zs], "telha", [[(u * KX, KZ - z) for u in us] for z in zs])
beiral(O, (-KX, KY, KZ), (KX, KY, KZ), (0, -3.5), .3, 0, lift=kl, passo=.25)
for s in (-1, 1):  # a borda de lado, com a tábua curva
    P = [(s * KX, alp(z) + .12 * max(0, 1 - (KZ - z) / 2.5), z) for z in zs[:9]]; O.malha([P, [(x, y - .13, z) for x, y, z in P]], "cume", [[(z, 0) for *_, z in P], [(z, .13) for *_, z in P]], 1, vira=s < 0); O.malha([[(x - s * .05, y - .1, z) for x, y, z in P], [(x - s * .05, y - .34, z) for x, y, z in P]], "lenho", [[(z, 0) for *_, z in P], [(z, .24) for *_, z in P]], 1, vira=s < 0); O.malha([[(x - s * .05, y - .34, z) for x, y, z in P], [(x - s * .4, y - .34, z) for x, y, z in P]], "lenho", [[(z, 0) for *_, z in P], [(z, .3) for *_, z in P]], .8, vira=s < 0)
    O.malha([[(x - s * .02, y - .12, z) for x, y, z in P], [(x - s * 1.6, y - .12, z) for x, y, z in P]], "lenho", [[(z, 0) for *_, z in P], [(z, 1.6) for *_, z in P]], .75, vira=s < 0)

# ---------- empena da frente (chidori-hafu): cumeeira para quem chega ----------
hx = lambda x: 4.68 + 2.72 * max(0, 1 - abs(x) / 3.4) ** 1.45
for s in (-1, 1):
    xs = np.linspace(0, 3.35, 13); zz = np.linspace(.62, -3.9, 5); c = np.r_[0, np.cumsum(np.hypot(np.diff(xs), np.diff([hx(x) for x in xs])))]; O.malha([[(s * x, hx(x), z) for z in zz] for x in xs[::-1]], "telha", [[(z, c[-1] - k) for z in zz] for k in c[::-1]], vira=s > 0)
    for a, b in zip(xs[:9], xs[1:10]): O.viga((s * a, hx(a) - .13, .6), (s * b, hx(b) - .13, .6), .07, .26, "lenho", tom=1); O.viga((s * a, hx(a) - .02, .635), (s * b, hx(b) - .02, .635), .1, .05, "cume", tom=1.1)
ys = 4.75; fx = [x for x in np.linspace(-2.6, 2.6, 21)]; O.recorte([(-2.6, 0)] + [(2.6, 0)] + [(x, hx(x) - ys - .1) for x in fx[::-1]], .05, "lenho", mover(0, ys, .12), .62, costas=False)
O.caixa(0, 5.35, .2, 2.9, .16, .14, "lenho"); O.caixa(0, 5.5, .22, .18, 1.5, .14, "lenho"); O.caixa(0, 6.15, .22, 1.5, .13, .13, "lenho")
O.recorte([(-.3, .12), (-.12, -.05), (-.2, -.22), (0, -.42), (.2, -.22), (.12, -.05), (.3, .12), (.1, .2), (-.1, .2)], .07, "claro", mover(0, 6.95, .68), .8); nuvem(O, 0, 6.72, .68, 1.0, .34, semente=9); nuvem(O, 0, 4.98, .2, 2.6, .34, semente=12)
cumeeira(O, (0, 7.36, .55), (0, 7.36, -3.8), .4, .32, ponta=-1 if False else 1)

# ---------- prédio de trás, mais alto: empena reta voltada para a frente ----------
TX, TY, TC, T0, T1 = 5.3, 7.9, 10.42, -4.75, -18.0; ty = lambda x: TY + (TC - TY) * (.88 * (1 - abs(x) / TX) + .12 * (1 - abs(x) / TX) ** 2)
for s in (-1, 1):
    xs = np.linspace(0, TX, 7); zz = np.linspace(T0, T1, 9); O.malha([[(s * x, ty(x), z) for z in zz] for x in xs[::-1]], "telha", [[(z, (TX - x) * 1.12) for z in zz] for x in xs[::-1]], vira=s > 0)
    beiral(O, (s * TX, TY, T1 if s > 0 else T0), (s * TX, TY, T0 if s > 0 else T1), (-s * 1.0, 0), .4, 0, passo=.42, duas=False)
    for z, k in ((T0, 1), (T1, -1)):
        for a, b in zip(xs[:-1], xs[1:]): O.viga((s * a, ty(a) - .16, z - k * .04), (s * b, ty(b) - .16, z - k * .04), .07, .3, "cume", tom=.95); O.viga((s * a, ty(a) + .025, z), (s * b, ty(b) + .025, z), .16, .06, "cume", tom=1.15)
    O.caixa(s * 4.35, 0, -11.6, .14, 8.05, 12.4, "cal", tira="y", tom=.92)
    for i in range(7): O.caixa(s * 4.45, 0, -5.6 - i * 2, .12, 8.0, .14, "lenho", tira="yY")
    for y in (1.0, 3.4, 5.9): O.caixa(s * 4.45, y, -11.6, .1, .14, 12.4, "lenho", tira="zZ")
    for z in (-8.6, -12.6): O.caixa(s * 4.44, 1.3, z, .06, 1.5, 1.2, "vidro"); [O.caixa(s * 4.48, 1.3, z + k * .3, .05, 1.5, .05, "lenho") for k in (-2, 0, 2)]
    # alpendre lateral baixo
    O.malha([[(s * (4.4 + 1.5 * k), 3.3 - .55 * k, z) for z in (-7.4, -16.5)] for k in (1, 0)], "telha", [[(z, k * 1.6) for z in (-7.4, -16.5)] for k in (0, 1)], .8, vira=s > 0); O.caixa(s * 5.86, 2.62, -11.95, .07, .12, 9.1, "lenho")
    for z in (-7.6, -10.5, -13.4, -16.3): O.caixa(s * 5.75, 0, z, .12, 2.7, .12, "lenho")
for z, k in ((T0 - .55, 1), (T1 + .55, -1)):
    O.recorte([(-4.4, 0), (4.4, 0)] + [(x, ty(x) - 5.5) for x in np.linspace(4.4, -4.4, 11)] if k > 0 else [(-4.4, -5.5), (4.4, -5.5)] + [(x, ty(x) - 5.5) for x in np.linspace(4.4, -4.4, 11)], .1, "cal", mover(0, 5.5, z, ry=0 if k > 0 else pi), .9, costas=False)
    for y, w in ((7.95, 8.4), (8.9, 5.2)): O.caixa(0, y, z + k * .08, w, .15, .12, "lenho")
    for x in (-2.6, 0, 2.6): O.caixa(x, 7.9, z + k * .07, .14, ty(x) - 7.95, .1, "lenho")
nuvem(O, 0, TC - .72, T0 + .04, .9, .45, semente=21); cumeeira(O, (0, TC - .06, T0), (0, TC - .06, T1), .5, .4)

# ---------- corpo do salão: soco de pedra, varanda, pilares, tábuas, portas ----------
O.caixa(0, -.4, -4.4, 2 * PX + 1.5, .5, 7.2, "pedra", tira="y", tom=.8); O.caixa(0, -.3, .75, 6.4, .42, 3.3, "pedra", tira="y", ch=.02, tom=1.02)
for i in range(6): O.caixa((i - 2.5) * 1.062, .12, 2.02, 1.045, .015, .72, "pedra", tira="y", tom=.92 + .05 * (i % 3))
O.caixa(0, PISO - .14, -4.1, 2 * PX + 1.9, .14, 6.9, "lenho", ch=.01, tom=.9)                 # varanda em volta
for s in (-1, 1):
    corrimao(O, (s * (PX + .85), PISO, -7.3), (s * (PX + .85), PISO, -.8), n=6); corrimao(O, (s * 2.75, PISO, -.75), (s * (PX + .85), PISO, -.75), n=3)
    for x, z in ((PX + .85, -.75), (2.75, -.75)): O.caixa(s * x, PISO - .1, z, .13, .92, .13, "lenho"); O.torno([(.055, 0), (.075, .03), (.05, .06), (.08, .1), (.085, .15), (.05, .21), (0, .27)], "ferro", s * x, PISO + .82, z, 12)
    for z in (-7.2, -5, -2.9, -.8): O.caixa(s * (PX + .8), 0, z, .15, PISO - .1, .15, "lenho", tira="yY")
    for x in (3.4, 4.6): O.caixa(s * x, 0, -.8, .15, PISO - .1, .15, "lenho", tira="yY")
H = BY + .05
for s in (-1, 1):
    for x in (1.75, 3.4, PX): O.caixa(s * x, .1, PZ, .24, H - .1, .24, "lenho", tira="yY", ch=.02)
    for z in (-3.6, -5.6, -7.4): O.caixa(s * PX, .1, z, .22, H - .1, .22, "lenho", tira="yY", ch=.02)
    O.caixa(s * (PX - .02), PISO, -4.5, .1, H - PISO, 5.9, "lenho", tira="yYzZ", tom=.75)
    for i in range(7): O.caixa(s * (PX + .045), PISO + .1 + i * .29, -4.5, .035, .27, 5.7, "lenho", tira="zZ", tom=.82 + .1 * (i % 2))  # tábuas deitadas
    for y in (PISO, 3.05, 3.75): O.caixa(s * (PX + .05), y, -4.5, .16, .17, 6.1, "lenho")
    O.caixa(s * (PX + .08), 1.7, -4.6, .06, 1.15, 1.5, "vidro"); [O.caixa(s * (PX + .1), 1.7, -4.6 + k * .3, .05, 1.15, .035, "lenho") for k in range(-2, 3)]; [O.caixa(s * (PX + .1), 1.7 + k * .38, -4.6, .05, .035, 1.5, "lenho") for k in range(4)]
    O.caixa(s * 3.4, PISO, PZ - .06, 3.25, H - PISO, .06, "lenho", tom=.72)
    for i in range(4): O.caixa(s * 3.4, PISO + .1 + i * .27, PZ + .0, 3.1, .25, .035, "lenho", tom=.85 + .08 * (i % 2))
    letra(O, "cortina", 3.0, .86, mover(s * 3.36, 2.55, PZ + .2), onda=.018, n=20); O.caixa(s * 3.36, 2.98, PZ + .19, 3.1, .03, .03, "claro")
    O.caixa(s * 3.4, 3.05, PZ + .04, 3.4, .2, .22, "lenho", ch=.012); O.caixa(s * 3.4, 3.8, PZ + .04, 3.5, .18, .22, "lenho", ch=.012)
    for x, k in ((2.55, 3), (4.2, 5)): O.recorte([(-.5, 0), (.5, 0), (.42, .12), (.3, .2), (.24, .36), (.1, .46), (-.1, .46), (-.24, .36), (-.3, .2), (-.42, .12)], .08, "lenho", mover(s * x, 3.27, PZ + .1), 1.05); nuvem(O, s * x, 3.47, PZ + .17, .62, .32, "claro", semente=k)
    letra(O, "papel2", .15, .42, mover(s * 3.4, 3.5, PZ + .18))
O.caixa(0, H - .1, PZ - .12, 2 * PX - .1, .75, .1, "lenho", tom=.6); [O.caixa(s * (PX - .15), H - .1, -4.5, .1, .75, 5.9, "lenho", tom=.6) for s in (-1, 1)]
# frente aberta: o altar no escuro, portas de grade corridas para os lados
O.caixa(0, PISO, -5.9, 3.3, H - PISO, .05, "escuro"); [O.caixa(s * 1.66, PISO, -3.8, .05, H - PISO, 4.3, "escuro") for s in (-1, 1)]; O.caixa(0, H - .5, -3.8, 3.3, .05, 4.3, "escuro"); O.caixa(0, PISO - .01, -3.6, 3.4, .03, 4.2, "claro", tom=.75)
for s in (-1, 1):
    for y in (PISO + .02, 2.38): O.caixa(s * 1.22, y, PZ - .05, .86, .07, .05, "lenho")
    O.caixa(s * 1.22, PISO + .06, PZ - .05, .86, .42, .035, "lenho", tom=1.1); O.caixa(s * 1.22, PISO + .5, PZ - .06, .86, 1.4, .012, "vidro"); [O.caixa(s * 1.22 + k * .205, PISO + .02, PZ - .045, .03 if abs(k) < 2 else .06, 1.5, .045, "lenho") for k in range(-2, 3)]; [O.caixa(s * 1.22, PISO + .5 + k * .28, PZ - .045, .84, .025, .04, "lenho") for k in range(1, 5)]
O.caixa(0, 2.45, PZ, 3.4, .18, .2, "lenho")
O.caixa(0, PISO, -5.2, 2.6, .55, .9, "lenho", tom=1.1); O.caixa(0, PISO + .55, -5.45, 1.8, .35, .5, "lenho", tom=1.1); O.caixa(0, PISO + .9, -5.6, .9, 1.0, .35, "ouro"); O.caixa(0, PISO + 1.0, -5.41, .5, .7, .03, "escuro"); O.torno([(0, 0), (.17, .0), (.17, .012), (0, .02)], "ferro", M=mover(0, PISO + 1.4, -5.38, rx=pi / 2), seg=22)
for s in (-1, 1):
    for x, y in ((.62, .57), (1.05, .57)): O.torno([(.0, 0), (.06, 0), (.03, .04), (.02, .16), (.05, .2), (0, .2)], "ouro", s * x, PISO + y, -5.0, 10); O.torno([(.0, .2), (.045, .2), (.055, .28), (.04, .36), (0, .37)], "luz", s * x, PISO + y, -5.0, 10)
    O.torno([(0, 0), (.09, 0), (.12, .05), (.12, .3), (.09, .35), (0, .36)], "luz", s * .75, 2.2, -2.9, 12); O.tubo([(s * .75, 2.56, -2.9), (s * .75, 3.6, -2.9)], .008, "ferro", 4)
    O.caixa(s * 1.0, PISO + .55, -5.2, .18, .5, .18, "claro")
letra(O, "placa", 1.5, .36, mover(0, 2.72, PZ + .14, rx=.12)); O.caixa(0, 2.52, PZ + .1, 1.62, .4, .04, "lenho", rx=.12)

# ---------- pilares do alpendre, viga com entalhes, cabeças de elefante ----------
CX, CP = 1.85, .75
for s in (-1, 1):
    O.caixa(s * CX, .1, CP, .5, .16, .5, "pedra", ch=.03); O.caixa(s * CX, .25, CP, .31, 3.0, .31, "lenho", tira="yY", ch=.03, tom=1.02); O.caixa(s * CX, 3.24, CP, .5, .12, .5, "lenho", ch=.03); O.caixa(s * CX, 3.36, CP, 1.15, .15, .2, "lenho", ch=.03); O.caixa(s * CX, 3.36, CP, .2, .15, 1.05, "lenho", ch=.03); [O.caixa(s * CX + k * .47, 3.51, CP, .22, .12, .22, "lenho", ch=.025) for k in (-1, 0, 1)]
    O.recorte([(0, -.14), (.2, -.17), (.42, -.1), (.52, -.22), (.62, -.2), (.66, -.06), (.6, .08), (.44, .17), (.2, .16), (0, .14)] if s > 0 else [(-x, y) for x, y in [(0, -.14), (.2, -.17), (.42, -.1), (.52, -.22), (.62, -.2), (.66, -.06), (.6, .08), (.44, .17), (.2, .16), (0, .14)]][::-1], .2, "lenho", mover(s * (CX + .15), 3.0, CP), 1.1); nuvem(O, s * (CX + .42), 3.02, CP + .11, .42, .3, "lenho", semente=30 + s)
    O.recorte([(0, -.12), (.3, -.14), (.44, -.04), (.4, .1), (.2, .14), (0, .13)], .18, "lenho", mover(s * CX, 3.0, CP + .15, ry=-pi / 2), 1.1)
    # viga curva até a parede
    O.tubo([(s * CX, 3.05 + .42 * sin(q * pi * .5) + .1 * sin(q * pi), CP - q * (CP - PZ)) for q in np.linspace(0, 1, 9)], .13, "lenho", 8)
O.recorte([(-CX, 0), (-1.2, .03), (0, .07), (1.2, .03), (CX, 0), (CX, .34), (0, .4), (-CX, .34)], .22, "lenho", mover(0, 2.84, CP), 1.0); nuvem(O, 0, 3.03, CP + .115, 3.0, .2, "lenho", semente=15); O.caixa(0, 3.3, CP - .02, 2 * CX - .5, .5, .05, "lenho", tom=.7); nuvem(O, 0, 3.55, CP + .02, 3.1, .46, "lenho", semente=17, e=.09); nuvem(O, .3, 3.52, CP + .06, 2.2, .36, "lenho", semente=18, e=.1); O.caixa(0, 3.8, CP, 2 * KX - .9, .22, .22, "lenho", ch=.02)
for x in (-KX + .5, KX - .5): O.caixa(x, 3.62, CP, .2, .18, .2, "lenho", ch=.03)

# ---------- pano com o losango, corda sagrada, sino e a corda de chamar ----------
letra(O, "noren", 3.35, .52, mover(0, 2.56, CP - .06), onda=.012, n=30); O.tubo([(-1.7, 2.83, CP - .06), (1.7, 2.83, CP - .06)], .018, "claro", 6)
arco = lambda x: 2.62 - .22 * (1 - (x / 1.7) ** 2) ** .8 if abs(x) < 1.7 else 2.62
shimenawa(O, [(-2.03, 2.25, CP + .27), (-2.02, 2.6, CP + .28), (-1.9, 2.82, CP + .27), (-1.72, 2.78, CP + .27)] + [(x, arco(x) + (.12 if abs(x) > 1.45 else 0), CP + .27) for x in np.linspace(-1.5, 1.5, 15)] + [(1.72, 2.78, CP + .27), (1.9, 2.82, CP + .27), (2.02, 2.6, CP + .28), (2.03, 2.25, CP + .27)], .075)
for x in (-2.03, -1.05, -.35, .4, 1.1, 2.03):  # borlas de palha
    y = 2.24 if abs(x) > 2 else arco(x) - .05; O.torno([(.0, -.3), (.115, -.29), (.085, -.12), (.045, -.05), (.05, -.02), (.03, .03), (0, .04)], "pano", x, y, CP + .27, 12, tom=.96)
for x in (-.72, .02, .78): shide(O, x, arco(x) - .04, CP + .3, .36)
O.torno([(0, -.2), (.08, -.19), (.155, -.11), (.17, 0), (.155, .1), (.09, .17), (.03, .19), (.02, .28)], "ouro", 0, 2.86, CP + .52, 18, tom=.7); O.torno([(.172, -.02), (.182, 0), (.172, .02)], "ferro", 0, 2.86, CP + .52, 18)
for k in range(3):  # a corda de chamar, trançada em vermelho e branco
    t = np.linspace(0, 1, 44); O.tubo([(.026 * cos(a * 52 + k * 2.09), 2.7 - a * 2.15, CP + .52 + .026 * sin(a * 52 + k * 2.09)) for a in t], .027, "vermelho" if k == 0 else "pano", 6)
O.torno([(0, -.22), (.05, -.21), (.06, 0), (.05, .05), (0, .06)], "claro", 0, .55, CP + .52, 10)

# ---------- cofre das oferendas, grade baixa, barris de saquê, mesa ----------
with O.com(mover(0, .12, CP - .05)):
    O.caixa(0, .12, 0, 1.12, .72, .7, "vermelho", ch=.012, tom=.7); letra(O, "cofre", 1.02, .66, mover(0, .48, .358)); O.caixa(0, .84, 0, 1.2, .07, .78, "lenho", ch=.01, tom=.6); O.caixa(0, 0, 0, 1.2, .12, .78, "lenho", tom=.6); [O.caixa(0, .9, -.3 + i * .086, 1.05, .05, .035, "lenho", tom=.9) for i in range(8)]
for s in (-1, 1):
    x0, x1 = .72, 1.62
    for y in (.3, .72): O.caixa(s * (x0 + x1) / 2, .12 + y, CP + .02, x1 - x0, .07, .05, "claro", tom=.8)
    for i in range(6): O.caixa(s * (x0 + .06 + i * (x1 - x0 - .12) / 5), .16, CP + .05, .075, .78, .03, "claro", tom=.75 + .06 * (i % 2))
    for x in (x0 + .05, x1 - .05): O.caixa(s * x, .1, CP + .02, .1, .1, .42, "claro", tom=.8)
O.caixa(3.35, .0, .1, 1.9, .42, .55, "claro", tom=.75)
for x, y in ((2.7, .42), (3.35, .42), (4.0, .42), (3.0, .98), (3.66, .98)):
    O.torno([(0, 0), (.25, 0), (.285, .12), (.285, .42), (.25, .54), (0, .54)], "corda", x, y, .1, 18, tom=1.08); letra(O, "tonel", .72, .4, mover(x, y + .27, .1), n=9, curva=.291); [O.torno([(.288, -.014), (.3, 0), (.288, .014)], "corda", x, y + h, .1, 18, tom=.8) for h in (.05, .49)]
O.caixa(3.5, .72, .95, 1.5, .03, .6, "pano", tom=1); O.malha([[(3.5 + (u - .5) * 1.5, y, 1.252 + .012 * sin(u * 40) * (1 if y < .6 else 0)) for u in np.linspace(0, 1, 16)] for y in (.5, .74)], "pano", [[(u, y) for u in np.linspace(0, 1, 16)] for y in (.5, .74)], 1); [O.caixa(3.5 + s * .68, 0, .95 + t * .22, .06, .72, .06, "claro", tom=.7) for s in (-1, 1) for t in (-1, 1)]

# ---------- quadros dos pedidos (ema), com telhadinho ----------
g = np.random.default_rng(398)
def ema(x, z, w, ry=0):
    with O.com(mover(x, 0, z, ry=ry)):
        for s in (-1, 1): O.caixa(s * (w / 2 - .05), .08, 0, .09, 1.72, .09, "claro", tom=.62, ch=.01); O.caixa(s * (w / 2 - .05), 0, 0, .13, .1, .62, "claro", tom=.6, ch=.02)
        O.caixa(0, .32, 0, w, .08, .06, "claro", tom=.65)
        for s in (-1, 1): O.malha([[(x_, 1.98 - .26 * k, s * .46 * k) for x_ in (-w / 2 - .14, w / 2 + .14)] for k in (1, 0)], "telha", [[(x_, k * .5) for x_ in (-w / 2 - .14, w / 2 + .14)] for k in (0, 1)], 1.15, vira=s < 0); O.malha([[(x_, 1.95 - .26 * k, s * .46 * k) for x_ in (-w / 2 - .14, w / 2 + .14)] for k in (1, 0)], "lenho", [[(x_, k * .5) for x_ in (-w / 2 - .14, w / 2 + .14)] for k in (0, 1)], .8, vira=s > 0); O.caixa(0, 1.68, s * .45, w + .28, .05, .03, "cume")
        O.caixa(0, 1.95, 0, w + .3, .06, .14, "cume", ch=.012); O.caixa(0, 1.62, 0, w, .06, .05, "claro", tom=.62)
        for k in range(26): O.caixa((k / 25 - .5) * (w - .25) + g.uniform(-.02, .02), 1.47 + g.uniform(-.03, .03), .035, .035, .13, .01, "pano", rz=g.uniform(-.4, .4), tom=g.uniform(.85, 1.05))  # papéis da sorte amarrados
        for y in (1.32, .97, .62):
            O.caixa(0, y, 0, w - .1, .05, .05, "claro", tom=.7); n = int((w - .2) / .15)
            for i in range(n):
                for c in range(2 if g.random() > .35 else 1): letra(O, f"ema{g.integers(8)}", .135, .1, mover((i + .5) / n * (w - .2) - (w - .2) / 2 + g.uniform(-.02, .02), y - .06 - c * .035, .035 + c * .018, rx=g.uniform(-.1, .04), rz=g.uniform(-.14, .14)), tom=g.uniform(.82, 1.04))
ema(-4.75, .1, 2.3); ema(-2.95 - .42, .62, 1.0 if False else 1.55, ry=0) if False else ema(-2.85, .35, 1.35)
with O.com(mover(-5.4, 0, 1.0, ry=.25)): O.caixa(0, 0, 0, .12, 1.95, .1, "claro", tom=.9); letra(O, "tabua", .3, .62, mover(0, 1.5, .075)); O.caixa(0, 1.17, .05, .34, .66, .03, "claro")
if __name__ == "__main__": O.fechar(PASTA, "salao", TEX(), lado=1536, alcance=2.2, so_ver=VER)
