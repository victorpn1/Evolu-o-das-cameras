"""Pagode Chureito inteiro, por regra.  Uso: python3 pagode.py <pasta> [ver]   ->  pagode-inteiro.glb
Medidas: beirais, alturas e giro pelos pontos a laser de Yamanashi (2024); corpo, varandas e mastro pela posição da câmera achada numa foto (medir.py).
Zero: chão, no meio do pagode. y para cima, z para a frente (o Fuji). Do chão à ponta: 19,5 m."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from obra import *
PASTA = sys.argv[1]; O = Obra(); VER = "ver" in sys.argv
O.material("rubro", 0xcd3f1c, .48, tex="tinta", metros=1.2); O.material("cal", 0xe9e4d8, .86, tex="tinta", metros=1.5); O.material("ponta", 0xf4f1e8, .7); O.material("cobre", 0xffffff, .62, .15, "cobre", 1.6); O.material("borda", 0x55695d, .6, .2, "tinta", 1)
O.material("bronze", 0x3a4541, .5, .55, "tinta", .6); O.material("teal", 0x1d5257, .55); O.material("escuro", 0x15181a, .7); O.material("ouro", 0xc9a24a, .35, .8); O.material("concreto", 0xffffff, .92, 0, "concreto", 2.2); O.material("escada", 0x7fa79f, .6)
CHAO = 1.05                                                        # piso do pagode, sobre a base
BEIRAL = [3.77, 5.97, 8.12, 10.27, 12.37]                          # altura da borda de cima do cobre, no meio do beiral
MEIO = [4.6, 4.2, 3.85, 3.575, 3.325]; CORPO = [2.0, 1.8, 1.615, 1.46, 1.36]; SOBE = [.5, .46, .43, .41, .4]; PISO = [CHAO, 4.42, 6.62, 8.78, 10.92]
topo = lambda k: (CORPO[k + 1] + .52, PISO[k + 1] - .06) if k < 4 else (.62, 13.55)

# ---------- base de concreto, com cimalha, rodapé e a escadinha verde ----------
B = 4.15; O.caixa(0, -.5, 0, 2 * B + .5, .66, 2 * B + .5, "concreto", tira="y", ch=.015, tom=.86)
for g in range(4):
    with O.com(girar(g)):
        n = 5
        for i in range(n): O.caixa((i - (n - 1) / 2) * 2 * B / n, .16, B - .1, 2 * B / n - .018, CHAO - .3, .2, "concreto", tira="yYz")
        for s in ((-1,) if 1 else ()): O.caixa(s * (B - .13), .16, B - .13, .32, CHAO - .3, .32, "concreto", tira="yY", ch=.012, tom=.95)
        O.caixa(0, CHAO - .15, B - .16, 2 * B + .14, .15, .48, "concreto", tira="z", ch=.014, tom=1.05)
O.caixa(0, CHAO - .2, 0, 2 * B - .6, .18, 2 * B - .6, "concreto", tira="yxXzZ", tom=.98)
for i in range(6): O.caixa(0, .16 + .148 * i, B + .3 * (5 - i) + .16, 2.1, .045, .33, "escada", ch=.008); O.caixa(0, .16 + .148 * i - .1, B + .3 * (5 - i) + .02, 2.1, .1, .02, "escada")
for s in (-1, 1): O.viga((s * 1.1, .2, B + 1.72), (s * 1.1, CHAO - .05, B), .05, .24, "escada"); O.tubo([(s * 1.13, .16, B + 1.66), (s * 1.13, 1.0, B + 1.66), (s * 1.13, 1.07, B + 1.6), (s * 1.13, CHAO + .9, B - .02), (s * 1.13, CHAO + .9, B - .4), (s * 1.13, CHAO, B - .4)], .028, "ponta", 8); O.tubo([(s * 1.13, .5, B + .8), (s * 1.13, 1.42, B + .8)], .022, "ponta", 6)

# ---------- telhado ----------
def erguer(k, u): return SOBE[k] * abs(u) ** 2.7
def perfil(v): return .62 * v + .38 * v ** 2.1                     # mais deitado perto do beiral
def agua(k):
    A = MEIO[k]; B0, y1 = topo(k); y0 = BEIRAL[k]; n, q = 28, 9; P = []; U = []
    for j in range(q + 1):
        v = j / q; e = A + (B0 - A) * v; P.append([(u * e, y0 + (y1 - y0) * perfil(v) + erguer(k, u) * (1 - v) ** 1.7, e) for u in np.linspace(-1, 1, n + 1)]); U.append([(u * e, v * (A - B0) * 1.09) for u in np.linspace(-1, 1, n + 1)])
    O.malha(P, "cobre", U)
    # a borda do beiral: cobre, uma linha funda e duas tábuas vermelhas, tudo na mesma curva
    n = 22; us = np.linspace(-1, 1, n + 1)
    def fita(perf, mat, tom=None):  # perf: (recuo, queda)
        O.malha([[(u * (A - r), y0 + erguer(k, u) - d, A - r) for u in us] for r, d in perf], mat, [[(u * A, i * .1) for u in us] for i in range(len(perf))], tom, vira=True)
    fita([(0, 0), (.004, .05), (.03, .055), (.03, .125), (.06, .13)], "borda"); fita([(.06, .13), (.06, .205), (.115, .21)], "rubro", 1); fita([(.115, .205), (.115, .285), (.17, .29)], "rubro", .92)
    # forro branco: sobe da tábua até a parede
    f = CORPO[k]; yp = PAREDE[k]; m = 14; D = lambda e, u: (y0 - .25 + erguer(k, u) * (max(0, e - f) / (A - f)) ** 1.6) + (yp - (y0 - .25)) * ((A - e) / (A - f))
    es = np.linspace(A - .16, f - .02, 7); O.malha([[(u * e, D(e, u), e) for u in np.linspace(-1, 1, m + 1)] for e in es], "cal", [[(u * e, e) for u in np.linspace(-1, 1, m + 1)] for e in es], 1, vira=True)
    nc = round(2 * A / .43); passo = 2 * A / nc
    for i in range(nc):
        x = (i - (nc - 1) / 2) * passo
        if abs(x) > A - .3: continue
        ze = A - .15; z0 = max(f - .02, abs(x) + .02)
        if ze - z0 < .15: continue
        u = x / ze; p = (x, D(ze, u) - .055, ze); q = (x, D(z0, min(1, abs(x) / z0)) - .055, z0)
        if ze - z0 > 1.1:  # os compridos acompanham a curva em dois pedaços
            zm = (ze + z0) / 2; r = (x, D(zm, abs(x) / zm) - .055, zm); O.viga(q, r, .07, .1, "rubro", "zZY"); O.viga(r, p, .07, .1, "rubro", "zY", ponta="ponta")
        else: O.viga(q, p, .07, .1, "rubro", "zY", ponta="ponta")
    # viga do canto, com a ponta branca, e o sino
    c = lambda e, dy: (e, D(e, 1) + dy, e); a, b = c(f - .05, -.14), c(A - .16, -.17); dirc = np.array([1, 0, 1]) / 2 ** .5; mid = c((A + f) / 2, -.16); fim = (A + .02, b[1] + .05, A + .02)
    O.viga(a, mid, .2, .25, "rubro", "zZ", tom=1); O.viga(mid, b, .2, .25, "rubro", "zZ", tom=1); O.viga(b, fim, .2, .25, "rubro", "z", ponta="ponta", tom=1)
    s = c(A - .6, -.3); O.tubo([(s[0], s[1] + .05, s[2]), (s[0], s[1] - .08, s[2])], .012, "bronze", 5); O.torno([(0, .005), (.024, 0), (.047, -.025), (.058, -.08), (.064, -.155), (.082, -.2), (.07, -.202), (.055, -.155), (0, -.05)][::-1], "bronze", s[0], s[1] - .07, s[2], 14); O.tubo([(s[0], s[1] - .15, s[2]), (s[0], s[1] - .31, s[2])], .008, "bronze", 4); O.caixa(s[0], s[1] - .37, s[2], .055, .07, .008, "bronze", ry=.8)
    # frechal: a viga que recebe os caibros
    O.caixa(0, yp - .22, f + .03, 2 * f + .26, .17, .17, "rubro", tira="z")

PAREDE = [BEIRAL[k] + d for k, d in enumerate((.12, .1, .08, .07, .07))]  # onde o forro encontra a parede

# ---------- paredes ----------
def porta(x, y, larg, alt, z, fino=False):
    O.caixa(x, y, z, larg, alt, .06, "rubro", tira="yz", tom=.94)
    for s in (-1, 1):
        w = larg / 2 - .03; O.caixa(x + s * larg / 4, y + .03, z + .045, w, alt - .05, .035, "rubro", tira="z", ch=.006, tom=1)
        if fino: continue
        for yy, hh in ((.02, .05), (alt / 2 - .02, .05), (alt - .1, .05)): O.caixa(x + s * larg / 4, y + yy + .03, z + .068, w, hh + .03, .02, "rubro", tira="z", tom=.96)
        for yy in (.16, alt - .24): O.caixa(x + s * (larg / 2 - .16), y + yy, z + .072, .2, .045, .02, "ouro", tira="z")
        O.caixa(x + s * .05, y + alt * .47, z + .075, .035, .16, .02, "ouro", tira="z")
    O.caixa(x, y, z + .066, .012, alt, .004, "escuro", tira="z")
def terreo(g):
    f = CORPO[0]; y0 = CHAO; alto = PAREDE[0] - .2; cx = lambda x, y, w, h, d, m="rubro", dz=0, **k: O.caixa(x, y0 + y, f + dz, w, h, d, m, **k)
    O.malha([[(-f, y0, f - .06), (f, y0, f - .06)], [(-f, alto + .1, f - .06), (f, alto + .1, f - .06)]], "cal", [[(-f, 0), (f, 0)], [(-f, 2.8), (f, 2.8)]])
    for x in ((-f + .06, -.68, .68) if True else ()): cx(x, 0, .22 if abs(x) > 1 else .17, alto - y0, .2 if abs(x) > 1 else .16, tira="yY", ch=.012)
    cx(0, 0, 2 * f, .11, .14, tira="xX"); cx(0, 2.04, 2 * f + .16, .17, .2, ch=.01); cx(0, 2.5, 2 * f + .04, .1, .13)
    for x in (-1.34, 1.34):
        cx(x, .97, 1.16, .15, .13)
        if g == 0:  # janelas de treliça verde-azulada
            cx(x, 1.12, 1.14, .92, .03, "escuro", -.02, tira="z"); cx(x, 1.2, .92, .76, .02, "teal", .01, tira="z", tom=.8)
            for i in range(13): cx(x + (i - 6) * .07, 1.2, .035, .76, .035, "teal", .03, tira="zyY")
            for s in (-1, 1): cx(x + s * .5, 1.13, .05, .9, .07, "escuro", .01, tira="z")
            for yy in (1.13, 1.97): cx(x, yy, 1.05, .05, .07, "escuro", .01, tira="z")
        for i in range(6 if g == 0 else 0): cx(x + (i - 2.5) * .19, .12, .012, .84, .004, "escuro", -.056, tira="zyY", tom=.6)   # juntas das tábuas brancas
    if g == 0: porta(0, y0 + .11, 1.16, 1.9, f + .02); [cx(s * .61, .11, .05, 1.93, .1, "ouro", 0, tira="z") for s in (-1, 1)]
    elif g != 2: cx(0, .97, 1.2, .15, .13)
    # os quatro vãos brancos de cima, com a borda de baixo recortada em nuvem
    for x in (-1.35, -.34, .34, 1.35):
        w = .98 if abs(x) > 1 else .5; h = .3; q = w / 2; c = [(-q, h), (-q, .13), (-q + .1, .12), (-q + .13, .05), (-q + .22, 0), (q - .22, 0), (q - .13, .05), (q - .1, .12), (q, .13), (q, h)]; O.recorte(c, .03, "cal", mover(x, y0 + 2.2, f + .06), 1.05, costas=False)
    cx(0, 2.2, 2 * f, .32, .1, "rubro", -.0, tira="xXyY")
def andar(k, g):
    f = CORPO[k]; y0 = PISO[k]; y1 = PAREDE[k] - .2; H = y1 - y0; w = 2 * f; cx = lambda x, y, w, h, d, m="rubro", dz=0, **q: O.caixa(x, y0 + y, f + dz, w, h, d, m, **q)
    O.malha([[(-f, y0 - .3, f - .05), (f, y0 - .3, f - .05)], [(-f, y1 + .1, f - .05), (f, y1 + .1, f - .05)]], "cal", [[(-f, 0), (f, 0)], [(-f, 1.6), (f, 1.6)]])
    cx(-f + .05, -.05, .18, H + .06, .18, tira="yY", ch=.012); yb = H * .62; cx(0, yb, w + .1, .13, .15, ch=.008); cx(0, -.04, w, .1, .12, tira="xX")
    if g != 2:
        d = w * .3; porta(0, y0 + .05, d, yb - .05, f - .01, fino=True); [cx(s * (d / 2 + .04), .02, .09, yb, .13) for s in (-1, 1)]; cx(0, yb + .12, .1, H - yb - .1, .12, tira="yY")
    if k == 4 and g in (0, 2):
        x = 0 if g == 2 else .0; [cx(x + (i - 6) * .06, yb + .19, .026, .19, .02, "escuro", -.04, tira="zyY") for i in range(13)]
    # varanda: prancha com a borda branca, montantes e três travessas que se cruzam nos cantos
    s = f + .5; O.caixa(0, y0 - .12, f + .24, 2 * s, .14, .56, "ponta", tira="z", tom=.95); O.caixa(0, y0 + .02, f + .27, 2 * s + .08, .05, .6, "rubro", tira="z", tom=.95)
    for yy, a, ex in ((.08, .06, .1), (.24, .055, .12), (.4, .07, .18)): O.caixa(0, y0 + yy, s - .03, 2 * s + 2 * ex, a, a, "rubro", ch=.006)
    n = 6
    for i in range(n + 1): O.caixa((i / n - .5) * 2 * (s - .03), y0, s - .03, .05, .22 if 0 < i < n and i % 2 else .42, .05, "rubro", tira="y")
for k in range(5):
    for g in range(4):
        with O.com(girar(g)): agua(k); terreo(g) if k == 0 else andar(k, g)

# ---------- mastro (sōrin) ----------
y = 13.5; O.caixa(0, y, 0, 1.3, .07, 1.3, "borda", ch=.012); O.caixa(0, y + .07, 0, 1.12, .07, 1.12, "borda", ch=.012); O.caixa(0, y + .14, 0, .86, .24, .86, "borda", tom=.85); O.caixa(0, y + .37, 0, .96, .07, .96, "borda", ch=.012)
for g in range(4):
    with O.com(girar(g)): [O.caixa((i - 1) * .27, y + .165, .435, .22, .19, .02, "borda", tira="z", ch=.004, tom=1.1) for i in range(3)]
y = 13.94; O.torno([(.33, 0), (.335, .03), (.31, .1), (.25, .16), (.15, .2), (.09, .215), (.085, .27), (.16, .3), (.2, .36), (.19, .42), (.1, .47), (.075, .5)], "bronze", 0, y, 0, 28)
for i in range(8):  # coroa de pétalas
    a = i * pi / 4; P = []; U = []
    for t in np.linspace(0, 1, 7): r = .17 + .06 * t + .13 * t ** 3; h = .3 + .3 * t - .05 * t ** 6; w = .085 * sin(pi * min(1, .28 + .72 * (1 - t) ** .8 + .0)) ** .7 + .004; P.append([(s * w, h + .02 * abs(s), r + .012 * (1 - abs(s))) for s in (-1, -.5, 0, .5, 1)]); U.append([(s * w, t * .4) for s in (-1, -.5, 0, .5, 1)])
    with O.com(mover(0, y, 0, ry=a)): O.malha(P, "bronze", U, 1.1); O.malha([[(x, h - .006, z - .014) for x, h, z in l] for l in P], "bronze", U, .8, vira=True)
O.torno([(.075, .45), (.07, 2.3), (.06, 4.0), (.045, 4.75), (.045, 4.8)], "bronze", 0, y, 0, 14)
for i in range(9):  # nove anéis: tigelas viradas, com o cubo no meio
    t = i / 8; r = .325 - .063 * t; h = y + .98 + (3.58 - .98) * t - .04; O.torno([(.07, .115), (.1, .11), (.13, .085), (r * .8, .1), (r * .95, .085), (r, .05), (r, -.035), (r * .93, -.045), (r * .9, .03), (r * .6, .045), (.1, .03), (.09, -.03), (.07, -.035)][::-1], "bronze", 0, h, 0, 26)
yc = y + 3.93  # a chama vazada (suien): quatro folhas de grade com arabescos
for g in range(4):
    with O.com(mover(0, yc, 0, ry=g * pi / 2 + .5)):
        O.tubo([(.05, .03, 0), (.27, .0, 0), (.285, .03, 0), (.285, .56, 0), (.25, .67, 0), (.2, .72, 0), (.15, .7, 0), (.13, .64, 0), (.16, .61, 0)], .012, "bronze", 5); O.tubo([(.17, .02, 0), (.17, .6, 0)], .007, "bronze", 4)
        for j in range(8):
            for s, x0 in ((1, .17), (-1, .17)):
                yy = .03 + j * .07; O.tubo([(x0 + s * (.005 + .05 * sin(q)), yy + .04 * (1 - cos(q)), 0) for q in np.linspace(0, 4.4, 8)], .0085, "bronze", 4)
O.torno([(.045, 0), (.05, .02), (.1, .06), (.115, .12), (.1, .18), (.05, .22), (.04, .25), (.07, .28), (.085, .33), (.075, .39), (.04, .47), (.012, .56), (0, .57)], "bronze", 0, y + 4.72, 0, 18)
# o cabo do para-raios, com um isolador em cada beiral
pts = [(0, y + 3.95, 0)] + [(.7, BEIRAL[k] + .1 - (0 if k == 4 else .0), -(MEIO[k] + .03)) for k in (4, 3, 2, 1, 0)] + [(.7, CHAO, -4.0)]; O.tubo(pts, .009, "bronze", 4)
for p in pts[1:6]: O.torno([(0, -.05), (.03, -.04), (.035, 0), (.03, .04), (0, .05)], "ponta", *p, 8)
if __name__ == "__main__": O.fechar(PASTA, "pagode", {"tinta": tinta(), "cobre": chapas((97, 116, 105), varia=.12, junta=.5), "concreto": pedra((176, 172, 160))}, so_ver=VER)
