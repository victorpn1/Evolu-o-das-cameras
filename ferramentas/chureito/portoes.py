"""Portões e santuários pequenos do Chureito.  python3 portoes.py <pasta> [ver]  ->  portoes-inteiro.glb
torii-grande: o vermelho de quatro apoios (ryōbu), com pés pretos, capa preta e placa; torii-pedra: o da rua; torii-pequeno: o do pátio;
santuario-escada: o de treliças entre o 1º e o 2º patamar; pedra-gravada: o marco da entrada."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from templo import *
PASTA = sys.argv[1]; O = Obra(); materiais(O); VER = "ver" in sys.argv; g = np.random.default_rng(5)
O.material("rubro", 0xcf3a20, .5, 0, "tinta", 1); O.material("negro", 0x26211f, .5, 0, "tinta", 1); O.material("ouro", 0xd0a040, .4, .7); O.material("granito", 0xffffff, .94, 0, "pedra", 1.1); O.material("laje", 0xffffff, .94, 0, "pedra", 2.2)

def viga_curva(w0, h, d, y, sobe, mat, corte=.0, n=18, tom=1):
    """viga de topo: sobe nas pontas e tem a ponta cortada em ângulo"""
    xs = np.linspace(-w0 / 2, w0 / 2, n + 1); c = lambda x: sobe * abs(2 * x / w0) ** 2.6; q = [(-1, 0), (1, 0), (1, 1), (-1, 1)]
    A = [[(x + (corte * (b - .5) * 2 * np.sign(x) if i in (0, n) else 0), y + c(x) + b * h, a * d / 2) for a, b in q] for i, x in enumerate(xs)]
    for k in range(4): O.malha([[A[i][k], A[i][(k + 1) % 4]] for i in range(n + 1)], mat, [[(xs[i], 0), (xs[i], .3)] for i in range(n + 1)], tom, vira=True)
    for i, v in ((0, 0), (n, 1)): O.por(A[i], [[0, 1, 2, 3] if v else [3, 2, 1, 0]], [[(0, 0), (d, 0), (d, h), (0, h)]], mat, tom)

# ---------- torii grande: vão de 4,8 m, 6,6 m de altura ----------
O.grupo("torii-grande"); X = 2.4; H = 5.35
for s in (-1, 1):
    O.torno([(.56, -.35), (.56, .1), (.5, .16), (.0, .16)], "granito", s * X, 0, 0, 24); O.torno([(.37, .1), (.375, .95), (.36, 1.0), (0, 1.0)], "negro", s * X, 0, 0, 28); O.torno([(.33, .95), (.315, 2.2), (.3, 3.6), (.29, H)], "rubro", s * X, 0, 0, 28); O.torno([(.36, 0), (.4, .05), (.4, .14), (.0, .14)], "negro", s * X, H - .02, 0, 24)
    for t in (-1, 1):
        z = t * 1.5; O.torno([(.34, -.35), (.34, .08), (.29, .13), (0, .13)], "granito", s * X, 0, z, 20); O.torno([(.215, .08), (.215, .62), (.0, .64)], "negro", s * X, 0, z, 20); O.torno([(.18, .6), (.17, 2.62), (0, 2.62)], "rubro", s * X, 0, z, 20)
        with O.com(mover(s * X, 2.6, z)):  # telhadinho de cada apoio
            O.caixa(0, 0, 0, .5, .08, .5, "negro", ch=.02); [O.caixa(e * .17, .13, 0, .46, .05, .72, "negro", rz=-e * .5) for e in (-1, 1)]; O.caixa(0, .24, 0, .1, .1, .78, "negro", ch=.02)
    for y in (1.05, 2.05): O.caixa(s * X, y, 0, .17, .3, 3.7, "rubro", ch=.015); [O.caixa(s * X, y + .02, t * 1.87, .175, .26, .03, "negro") for t in (-1, 1)]; [O.caixa(s * X, y + .28, t * (1.5 - .3), .12, .07, .3, "negro") for t in (-1, 1)]
O.caixa(0, 4.02, 0, 7.0, .46, .26, "rubro", ch=.02); [O.caixa(s * 3.52, 4.02, 0, .03, .47, .27, "negro") for s in (-1, 1)]; [O.caixa(s * (X + e * .5), 4.46, 0, .34, .1, .2, "negro", ch=.01) for s in (-1, 1) for e in (-1, 1)]
viga_curva(8.0, .34, .44, H + .12, .3, "rubro", .1); viga_curva(8.7, .3, .54, H + .46, .36, "rubro", .12); viga_curva(9.05, .1, .82, H + .76, .4, "negro", .1); viga_curva(9.1, .1, .5, H + .86, .41, "negro", .08)
O.caixa(0, 4.36, 0, .4, 1.15, .2, "rubro"); O.caixa(0, 4.42, .2, 1.0, 1.3, .1, "negro", ch=.02, rx=.06); [O.caixa(0, 4.42 + y, .27, 1.02, .07, .06, "ouro", rx=.06) for y in (0, 1.23)]; [O.caixa(s * .48, 4.42, .24, .07, 1.3, .06, "ouro", rx=.06) for s in (-1, 1)]
shimenawa(O, [(x, 3.98 - .62 * (1 - (x / 2.1) ** 2), .36) for x in np.linspace(-2.1, 2.1, 19)], .1); [shide(O, x, 3.86 - .62 * (1 - (x / 2.1) ** 2), .4, .62) for x in (-1.35, -.45, .45, 1.35)]
for x in (-.9, 0, .9): y = 3.86 - .62 * (1 - (x / 2.1) ** 2); O.torno([(.02, 0), (.05, -.06), (.11, -.42), (.0, -.42)][::-1], "corda", x, y, .36, 9)

# ---------- torii de pedra da rua ----------
O.grupo("torii-pedra"); X = 1.95; H = 3.75
for s in (-1, 1): O.torno([(.42, -.4), (.42, .12), (.36, .2), (0, .2)], "granito", s * X, 0, 0, 22); O.torno([(.235, .15), (.225, 1.5), (.2, H)], "granito", s * X, 0, 0, 24)
O.caixa(0, 2.95, 0, 5.1, .3, .2, "granito", ch=.02); [O.caixa(s * (X + e * .33), 3.24, 0, .2, .07, .16, "granito") for s in (-1, 1) for e in (-1, 1)]; viga_curva(5.7, .26, .3, H, .16, "granito", .07); viga_curva(6.2, .22, .42, H + .26, .2, "granito", .08, tom=.94); O.caixa(0, 3.22, .06, .5, .62, .2, "granito", ch=.02, tom=.86)
shimenawa(O, [(x, 2.92 - .34 * (1 - (x / 1.7) ** 2), .2) for x in np.linspace(-1.7, 1.7, 15)], .05); [shide(O, x, 2.86 - .34 * (1 - (x / 1.7) ** 2), .22, .4) for x in (-1, -.33, .33, 1)]

# ---------- torii pequeno do pátio, com a corda ----------
O.grupo("torii-pequeno"); X = 1.05; H = 2.35
for s in (-1, 1): O.torno([(.2, -.3), (.2, .06), (0, .08)], "granito", s * X, 0, 0, 18); O.torno([(.125, .05), (.125, .34), (0, .36)], "negro", s * X, 0, 0, 18); O.torno([(.108, .3), (.1, H)], "rubro", s * X, 0, 0, 18)
O.caixa(0, 1.86, 0, 2.95, .17, .1, "rubro", ch=.01); viga_curva(3.2, .15, .17, H, .12, "rubro", .05); viga_curva(3.5, .11, .26, H + .15, .15, "negro", .05); O.caixa(0, 2.02, .03, .26, .34, .06, "negro", ch=.01)
shimenawa(O, [(x, 1.84 - .22 * (1 - (x / .92) ** 2), .1) for x in np.linspace(-.92, .92, 13)], .04); [shide(O, x, 1.8 - .22 * (1 - (x / .92) ** 2), .12, .3) for x in (-.5, 0, .5)]

# ---------- santuário da escada: plataforma de lajes tortas, três degraus, corpo de madeira com treliças dos lados ----------
O.grupo("santuario-escada"); O.caixa(0, -1.8, 0, 4.6, 1.84, 4.4, "laje", tira="y")
for _ in range(1):  # lajes irregulares: um corte de Voronoi em cima da plataforma
    pts = [(x + g.uniform(-.2, .2), z + g.uniform(-.2, .2)) for x in np.arange(-2.1, 2.3, .62) for z in np.arange(-2, 2.2, .62)]
    for p in pts:
        pol = [(-2.28, -2.18), (2.28, -2.18), (2.28, 2.18), (-2.28, 2.18)]
        for q in pts:
            if q == p or math.dist(p, q) > 1.8: continue
            m = ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); n = (q[0] - p[0], q[1] - p[1]); L_ = math.hypot(*n); f = lambda a: ((a[0] - m[0]) * n[0] + (a[1] - m[1]) * n[1]) / L_ + .022; r = []
            for a, b in zip(pol, pol[1:] + pol[:1]):
                fa, fb = f(a), f(b)
                if fa <= 0: r.append(a)
                if (fa < 0) != (fb < 0) and fa != fb: t = fa / (fa - fb); r.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
            pol = r
            if len(pol) < 3: break
        if len(pol) > 2: O.recorte([(x, -z) for x, z in pol][::-1], .05, "granito", mover(0, .05 + g.uniform(0, .008), 0, rx=-pi / 2), g.uniform(.72, 1.12), costas=False)
for i in range(3): O.caixa(0, .04, -.55 + .28 * (3 - i) / 1 - .0, 2.0, .17 * (i + 1), .3, "granito", ch=.015)
O.caixa(0, .04, -1.05, 2.5, .52, 1.7, "granito", ch=.02); O.caixa(0, .56, -1.05, 2.1, .14, 1.5, "lenho", ch=.01); Y = .7; h = 1.75
for x in (-.85, .85): [O.caixa(x, Y, z, .14, h, .14, "lenho", tira="yY", ch=.01) for z in (-1.65, -.4)]; O.caixa(x, Y + h - .14, -1.02, .12, .14, 1.4, "lenho"); O.caixa(x, Y, -1.02, .1, .12, 1.2, "lenho"); [O.caixa(x, Y + .1, -1.6 + .083 * i, .03, h - .2, .03, "claro", tira="yY", tom=.8) for i in range(1, 14)]; [O.caixa(x, Y + .1 + .4 * i, -1.02, .035, .035, 1.2, "claro", tom=.75) for i in range(1, 4)]
for x in (-1.28, 1.28): [O.caixa(x, .56, z, .09, 1.5, .09, "lenho", ch=.008) for z in (-1.7, -.35)]; [O.caixa(x, y, -1.02, .06, .08, 1.36, "lenho") for y in (.75, 1.9)]; [O.caixa(x, .8, -1.62 + .12 * i, .025, 1.12, .025, "claro", tom=.85) for i in range(1, 11)]
O.caixa(0, Y, -1.66, 1.7, h, .05, "lenho", tom=.7); [O.caixa(s * .39, Y + .04, -.42, .74, h - .22, .035, "lenho", tom=.92) for s in (-1, 1)]; [O.caixa(s * .39 + k * .105, Y + .62, -.395, .022, .82, .03, "claro", tom=.9) for s in (-1, 1) for k in range(-3, 4)]; [O.caixa(s * .39, Y + .58 + e * .42, -.39, .74, .03, .035, "claro", tom=.85) for s in (-1, 1) for e in range(3)]; O.caixa(0, Y + h - .16, -.38, 1.9, .18, .16, "lenho", ch=.01)
O.recorte([(-1.0, 0), (1.0, 0), (0, .82)], .05, "lenho", mover(0, Y + h, -.36), .85); O.recorte([(-1.0, 0), (1.0, 0), (0, .82)], .05, "lenho", mover(0, Y + h, -1.66), .7)
with O.com(mover(0, 0, -.85)): duas_aguas(O, 3.7, 3.1, Y + h - .06, Y + h + 1.12, "cobre", "verdete", curva=.45, sobe=.08, parede=.95, recuo=.05, cume=(.18, .22), caibro=.24)
shimenawa(O, [(x, Y + 1.56 - .12 * (1 - (x / .85) ** 2), -.22) for x in np.linspace(-.85, .85, 13)], .04); [shide(O, x, Y + 1.44, -.2, .32) for x in (-.45, 0, .45)]; O.caixa(0, .56, -.12, .8, .38, .32, "lenho", ch=.012); [O.caixa(-.32 + .08 * i, .94, -.12, .03, .03, .3, "lenho") for i in range(9)]; O.tubo([(0, Y + 1.5, -.12), (.01, 1.2, -.1), (0, .98, -.08)], .022, "corda", 7); O.torno([(0, 0), (.07, .02), (.08, .08), (.05, .14), (0, .15)], "ouro", 0, Y + 1.42, -.12, 12)

# ---------- marco de pedra gravado da entrada ----------
O.grupo("pedra-gravada"); O.caixa(0, -.5, 0, 1.9, .85, 1.2, "granito", ch=.05, tira="y"); O.caixa(0, .35, 0, 1.35, .3, .8, "granito", ch=.04, tom=.9)
P = []; n = 20  # laje alta, de topo irregular
for t in np.linspace(0, 1, 9):
    w = (.52 - .1 * t ** 3) * (1 if t < .92 else .82); d = .2 - .05 * t; P.append([(w * np.sign(cos(a)) * abs(cos(a)) ** .35 + .02 * sin(3 * a + t * 5), .62 + 3.1 * t + .05 * cos(a * 2 + 1) * t, d * np.sign(sin(a)) * abs(sin(a)) ** .45 + .012 * sin(5 * a + t * 9)) for a in np.linspace(0, 2 * pi, n + 1)])
O.malha(P, "granito", [[(a * .13, t * .4) for a in range(n + 1)] for t in range(9)], .9, vira=True); O.por(P[-1][:-1], [list(range(n))[::-1]], [[(p[0], p[2]) for p in P[-1][:-1]][::-1]], "granito", .95)
if __name__ == "__main__": O.fechar(PASTA, "portoes", TEX(), lado=1536, amostras=32, alcance=1.4, so_ver=VER)
