"""As construções menores do Chureito, cada uma com o próprio zero no chão.  Uso: python3 adro.py <pasta> [ver]   ->  adro-inteiro.glb
Tamanho dos telhados pelo laser; o resto pelas fotos do lugar. A frente de cada peça olha para z positivo."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from templo import *
PASTA = sys.argv[1]; O = Obra(); materiais(O); VER = "ver" in sys.argv; g = np.random.default_rng(77)
O.material("rubro", 0xc5301c, .55, 0, "tinta", 1); O.material("aco", 0xb9bdbb, .4, .7); O.material("placa", 0x8f5a42, .75, .1, "tinta", 1)

# ---------- palco de kagura ----------
O.grupo("palco"); W, D, F = 3.75, 2.55, 1.35
O.caixa(0, -.4, 0, 2 * W + .9, .5, 2 * D + .9, "pedra", tira="y"); O.caixa(0, F - .16, 0, 2 * W + 1.1, .16, 2 * D + 1.1, "claro", ch=.012)
for i in range(30): O.caixa((i - 14.5) * (2 * W + 1.06) / 30, F, 0, (2 * W + 1.06) / 30 - .008, .02, 2 * D + 1.08, "claro", tira="y", tom=g.uniform(.86, 1.02))
for s in (-1, 1):  # saia de tábuas em pé, com travessas
    n = 26; [O.caixa((i - n / 2 + .5) * 2 * W / n, .08, s * (D + .1), 2 * W / n - .012, F - .24, .05, "claro", tira="yY", tom=g.uniform(.72, .92)) for i in range(n)]; [O.caixa(0, y, s * (D + .15), 2 * W, .12, .05, "claro", tom=.8) for y in (.12, F - .36)]; n = 17; [O.caixa(s * (W + .1), .08, (i - n / 2 + .5) * 2 * D / n, .05, F - .24, 2 * D / n - .012, "claro", tira="yY", tom=g.uniform(.72, .92)) for i in range(n)]
    for i in range(6): O.caixa((i - 2.5) * 1.5, F - .34, s * (D + .3), .14, .18, .55, "claro", ch=.015, tom=.85)
    corrimao(O, (s * (W + .42), F, D + .42), (s * (W + .42), F, -D - .42), "claro", .5, n=4); corrimao(O, (-W - .42, F, s * (D + .42)), (W + .42, F, s * (D + .42)), "claro", .5, n=6)
    for z in (-1, 1):
        x, zz = s * W, z * D; O.caixa(x, -.05, zz, .52, .2, .52, "pedra", ch=.03); O.caixa(x, .12, zz, .27, 4.0, .27, "claro", tira="yY", ch=.02, tom=.95); O.caixa(x, 3.55, zz, .42, .12, .42, "claro", ch=.03, tom=.9)
        for a, b in ((0, 1.0), (pi / 2, 1.0)): O.caixa(x, 3.67, zz, b, .14, .17, "claro", ry=a, ch=.03, tom=.9)
        for a, b in ((-s * .43, 0), (s * .43, 0), (0, .43), (0, -.43)): O.caixa(x + a, 3.81, zz + b, .2, .11, .2, "claro", ch=.025, tom=.9)
    O.caixa(0, 3.28, s * D, 2 * W + .8, .26, .2, "claro", ch=.015, tom=.92); O.caixa(s * W, 3.28, 0, .2, .26, 2 * D + .8, "claro", ch=.015, tom=.92); O.caixa(0, 3.9, s * D, 2 * W + 1, .18, .2, "claro", tom=.9); O.caixa(s * W, 3.9, 0, .2, .18, 2 * D + 1, "claro", tom=.9)
    for x in (-1.6, 1.6): O.recorte([(-.55, 0), (.55, 0), (.45, .12), (.28, .2), (.2, .33), (-.2, .33), (-.28, .2), (-.45, .12)], .08, "claro", mover(x, 3.56, s * D), .95)
O.caixa(0, 4.02, 0, 2 * W + .4, .05, 2 * D + .4, "lenho", tom=.8); [O.caixa(0, 3.94, (i - 4) * .6, 2 * W, .09, .07, "claro", tom=.85) for i in range(9)]
quatro_aguas(O, 11, 8.4, 4.2, 6.7, 3.55, parede=(W, D), lenho="claro", bico=.26)
for i in range(22): O.caixa((i - 10.5) * .34, F, -D + .02, .32, 1.85, .03, "lenho", tom=g.uniform(.7, .95))      # tábuas do fundo
O.tubo([(x, 3.12 - .1 * (1 - (x / W) ** 2), D + .02) for x in np.linspace(-W, W, 15)], .014, "corda", 5); [shide(O, x, 3.1 - .1 * (1 - (x / W) ** 2), D + .02, .42) for x in np.linspace(-3, 3, 7)]
for s in (-1, 1): O.tubo([(s * W, 3.12 - .06 * (1 - (z / D) ** 2), z) for z in np.linspace(-D, D, 9)], .014, "corda", 5); [shide(O, s * W, 3.08, z, .42, pi / 2) for z in (-1.5, 0, 1.5)]
letra(O, "placa", 1.4, .34, mover(0, F - .62, D + .19))
for x in (-1.9, .1):  # grade dos papéis da sorte, encostada na saia
    with O.com(mover(x, 0, D + .95)): [O.caixa(s * .85, 0, 0, .07, 1.35, .07, "claro") for s in (-1, 1)]; [O.tubo([(-.85, y, 0), (.85, y, 0)], .009, "corda", 4) for y in np.linspace(.3, 1.2, 6)]; O.caixa(0, 1.33, 0, 1.9, .06, .1, "claro"); [O.caixa(g.uniform(-.8, .8), y - .13, .012, .035, .15, .02, "pano", rz=g.uniform(-.35, .35), tom=g.uniform(.86, 1.06)) for y in np.linspace(.3, 1.2, 6) for _ in range(15)]

# ---------- a casa baixa entre o palco e o salão ----------
O.grupo("casa"); O.caixa(0, -.3, 0, 5.2, .4, 2.9, "pedra", tira="y")
for x in (-2.4, -.8, .8, 2.4): O.caixa(x, 0, 1.2, .13, 2.5, .13, "lenho", tira="yY"); O.caixa(x, 0, -1.2, .13, 2.5, .13, "lenho", tira="yY")
for i in range(17): O.caixa((i - 8) * .295, .1, -1.2, .28, 2.35, .04, "lenho", tom=g.uniform(.72, .98))
for s in (-1, 1): [O.caixa(s * 2.42, .1, (i - 3.5) * .31, .04, 2.35, .29, "lenho", tom=g.uniform(.72, .98)) for i in range(8)]
O.caixa(0, .75, .1, 4.7, .06, 2.3, "claro", tom=.85); corrimao(O, (-2.4, .78, 1.2), (2.4, .78, 1.2), "claro", .42, n=3, ponta=False); O.caixa(0, 2.36, 1.2, 5.2, .15, .15, "lenho"); O.caixa(0, 2.36, -1.2, 5.2, .15, .15, "lenho")
with O.com(mover(ry=pi / 2)): duas_aguas(O, 3.8, 6, 2.5, 3.4, curva=.15, sobe=.03, parede=1.2, cume=(.14, .2), enfeite=False)
for x in (-1.6, 0, 1.6): shide(O, x, 2.3, 1.29, .3)

# ---------- fonte das mãos ----------
O.grupo("fonte"); O.caixa(0, -.7, 0, 3.7, .76, 4.7, "pedra", tira="y", ch=.03); O.caixa(0, .06, 0, 3.1, .05, 4.1, "pedra", tira="y", tom=.86)
for a in (-1, 1):
    for c in (-1, 1): x, z = a * 1.28, c * 1.75; O.caixa(x, .06, z, .42, .14, .42, "pedra", ch=.03); O.viga((x, .18, z), (x * .93, 2.72, z * .95), .2, .2, "lenho", ch=.02); O.caixa(x, .2, z, .225, .34, .225, "verdete", tom=.95); O.caixa(x * .93, 2.72, z * .95, .34, .1, .34, "lenho", ch=.02); O.caixa(x * .93, 2.82, z * .95, .16, .13, .85, "lenho", ch=.025); O.caixa(x * .93, 2.82, z * .95, .85, .13, .16, "lenho", ch=.025)
    O.caixa(a * 1.19, 2.42, 0, .15, .24, 4.0, "lenho", ch=.015); nuvem(O, a * (1.19 + .08), 2.54, 0, 2.6, .17, M=mover(ry=a * pi / 2), semente=44 + a); O.caixa(0, 2.42, a * 1.66, 3.1, .24, .15, "lenho", ch=.015); nuvem(O, 0, 2.54, a * 1.745, 1.9, .17, M=mover(ry=0 if a > 0 else pi), semente=50 + a); O.caixa(0, 2.95, a * 1.66, 2.4, .5, .06, "lenho", tom=.8); O.caixa(a * 1.19, 2.95, 0, .16, .16, 4.4, "lenho")
f = duas_aguas(O, 4.6, 5.8, 3.0, 4.35, "cobre", "verdete", curva=.55, sobe=.16, parede=1.2, recuo=.07, cume=(.26, .3), caibro=.24)
# a pia: um bloco de rocha com o tanque talhado em cima
def rocha(x, y, z, rx, ry, rz, topo, sem, mat="pedra", n=14, m=9):
    r = np.random.default_rng(sem); K = [(v / np.linalg.norm(v), r.uniform(.68, .95)) for v in r.standard_normal((11, 3)) * (1, .6, 1)]; P = []
    for j in range(m + 1):
        t = -pi / 2 + pi * j / m; l = []
        for i in range(n + 1):
            a = 2 * pi * (i % n) / n; v = np.array([cos(t) * sin(a), sin(t), cos(t) * cos(a)])
            for nn, d in K: v = v * min(1, d / max(1e-6, v @ nn)) if v @ nn > d else v
            l.append((x + v[0] * rx, y + min(topo, v[1]) * ry, z + v[2] * rz))
        P.append(l)
    O.malha(P, mat, [[(i / n * 2 * pi * max(rx, rz), j / m * pi * ry) for i in range(n + 1)] for j in range(m + 1)], r.uniform(.85, 1.05))
rocha(0, .42, 0, .85, .62, 1.3, .74, 6); O.caixa(0, .86, 0, .95, .03, 1.75, "pedra", tira="y", tom=.8)
for s in (-1, 1): O.caixa(s * .46, .87, 0, .09, .07, 1.72, "pedra", tom=1.02, ch=.015); O.caixa(0, .87, s * .85, .95, .07, .09, "pedra", tom=1.02, ch=.015)
O.material("agua", 0x28403f, .06, .0); O.caixa(0, .885, 0, .84, .02, 1.62, "agua", tira="yxXzZ"); rocha(.75, .1, 1.75, .3, .3, .36, .8, 8); rocha(-1.1, .05, 2.2, .42, .26, .4, .8, 9)
O.tubo([(0, .9, -1.0), (0, 1.25, -.95), (0, 1.28, -.6)], .035, "claro", 8); O.tubo([(0, 1.27, -.6), (0, 1.1, -.55), (0, .9, -.54)], .012, "vidro", 6)
for s in (-1, 1): O.tubo([(s * .3, .97, -.8), (s * .3, .97, .8)], .018, "claro", 6)
for i in range(5):  # as conchas de cabo comprido
    with O.com(mover(.02, .99, -.35 + i * .24, ry=.1 * (i % 2))): O.tubo([(-.1, .0, 0), (.36, .012, 0)], .008, "claro", 5); O.torno([(0, 0), (.036, 0), (.038, .06), (.034, .06), (.032, .008), (0, .008)], "claro", -.13, -.02, 0, 10)
O.tubo([(x, 2.36 - .1 * (1 - (x / 1.2) ** 2), 1.78) for x in np.linspace(-1.2, 1.2, 9)], .02, "corda", 6); [shide(O, x, 2.28, 1.79, .36) for x in (-.75, -.25, .25, .75)]
for s in (-1, 1): O.tubo([(s * 1.24, 2.36 - .1 * (1 - (z / 1.7) ** 2), z) for z in np.linspace(-1.7, 1.7, 9)], .02, "corda", 6); [shide(O, s * 1.25, 2.28, z, .36, pi / 2) for z in (-1, -.35, .35, 1)]
letra(O, "aviso", .3, .7, mover(-1.02, 1.5, 1.78))

# ---------- balcão de amuletos: a frente comprida olha para o adro ----------
O.grupo("balcao"); O.caixa(0, -.7, -.2, 7.8, .8, 3.4, "pedra", tira="y", tom=.85)
for i in range(26): O.caixa((i - 12.5) * .295, .1, -1.75, .28, 2.35, .04, "lenho", tom=g.uniform(.75, 1))
for s in (-1, 1):
    [O.caixa(s * 3.82, .1, -1.6 + i * .3, .04, .85 if i > 3 else 2.4, .285, "lenho", tom=g.uniform(.75, 1)) for i in range(10)]; O.caixa(s * 3.8, .95, .32, .02, 1.15, 1.75, "vidro"); [O.caixa(s * 3.82, .93, -.5 + i * .55, .06, 1.2, .06, "claro", tom=.7) for i in range(4)]
    for y in (.93, 2.1): O.caixa(s * 3.82, y, .32, .07, .07, 1.8, "claro", tom=.7)
for x in (-3.8, -1.9, 0, 1.9, 3.8): O.caixa(x, .1, 1.2, .13, 2.3, .13, "claro", tira="yY", tom=.8)
O.caixa(-2.85, .1, 1.2, 1.8, .8, .06, "lenho"); O.caixa(1.0, .1, 1.2, 5.6, .72, .06, "lenho"); O.caixa(.95, .82, 1.32, 5.75, .05, .75, "claro", tom=1.0); O.caixa(.95, .62, 1.66, 5.7, .2, .04, "claro", tom=.85); O.caixa(0, 2.3, 1.2, 7.8, .16, .16, "lenho"); O.caixa(0, .1, -.3, 7.5, .03, 2.8, "claro", tom=.7); O.caixa(0, 2.42, -.3, 7.6, .04, 3.0, "lenho", tom=.7)
O.caixa(-2.85, .9, 1.2, 1.75, 1.4, .012, "vidro"); [O.caixa(-2.85 + k * .44, .9, 1.2, .045, 1.4, .05, "claro", tom=.7) for k in range(-2, 3)]; O.caixa(-2.85, 1.55, 1.2, 1.75, .04, .05, "claro", tom=.7)
for i in range(5):  # bandejas inclinadas de amuletos
    with O.com(mover(-1.3 + i * 1.13, .88, 1.35, rx=.22)):
        O.caixa(0, 0, 0, 1.04, .05, .6, "claro", tom=.8)
        for a in range(8):
            for b in range(3): c = [("rubro", 1), ("letras", .2), ("ouro", 1.1), ("pano", 1), ("verdete", 1), ("rubro", .7)][g.integers(6)]; O.caixa(-.44 + a * .125, .05, -.2 + b * .19, .068, .018, .11, c[0] if c[0] != "letras" else "cal", tom=c[1] if c[0] != "letras" else 1)
for i in range(6): letra(O, f"papel{i}", .36 if i != 3 else .4, .52, mover(-1.35 + i * .95, 2.02, 1.3), tom=1.02); letra(O, f"papel{(i * 5 + 2) % 6}", .26, .38, mover(-.9 + i * .95, 2.08, 1.29))
for x in (-.9, .8, 2.4): O.torno([(0, 0), (.1, 0), (.13, .05), (.13, .22), (.1, .27), (0, .28)], "luz", x, 1.98, .3, 10)
O.caixa(1, .85, -1.5, 5.2, 1.5, .4, "lenho", tom=.8); [O.caixa(1 + (i - 6.5) * .37, .9 + j * .48, -1.28, .3, .36, .03, ["cal", "claro", "rubro", "pano"][g.integers(4)], tom=g.uniform(.7, 1)) for i in range(14) for j in range(3)]
with O.com(mover(0, 0, -.35, ry=pi / 2)): duas_aguas(O, 4.4, 8.6, 2.62, 3.5, curva=0, sobe=.0, parede=1.6, cume=(.08, .22), enfeite=False, tab=.05)
for i in range(18): O.viga(((i - 8.5) * .48, 2.68, 1.82), ((i - 8.5) * .48, 3.52, -.36), .05, .05, "cume")
O.malha([[(x, 2.18, 2.45) for x in np.linspace(-4, 4, 9)], [(x, 2.62, 1.1) for x in np.linspace(-4, 4, 9)]], "placa", [[(x, v) for x in np.linspace(-4, 4, 9)] for v in (0, 1.4)], 1); O.malha([[(x, 2.14, 2.44) for x in np.linspace(-4, 4, 9)], [(x, 2.58, 1.1) for x in np.linspace(-4, 4, 9)]], "lenho", [[(x, v) for x in np.linspace(-4, 4, 9)] for v in (0, 1.4)], .8, vira=True); O.caixa(0, 2.1, 2.43, 8, .09, .04, "claro", tom=.75)
for x in (-3.9, -1.3, 1.3, 3.9): O.caixa(x, .0, 2.3, .09, 2.15, .09, "claro", tom=.85)
with O.com(mover(-3.3, 0, 1.75)): O.caixa(0, 0, 0, .05, 1.3, .05, "claro"); O.caixa(0, .9, .03, .36, .75, .03, "claro"); letra(O, "papel5", .32, .7, mover(0, 1.275, .05))

# ---------- painel com a história do santuário, e o banco vermelho ----------
O.grupo("painel")
for s in (-1, 1): O.caixa(s * 2.6, -.2, 0, .15, 3.05, .15, "rubro", tira="y", ch=.012); O.viga((s * 2.6, 2.35, -.05), (s * 2.6, 2.75, .62), .08, .1, "rubro")
O.caixa(0, .55, 0, 5.05, 2.05, .07, "lenho", tom=.9); letra(O, "painel", 3.1, 1.75, mover(-.75, 1.6, .045)); letra(O, "papel4", .85, 1.2, mover(1.55, 1.75, .045)); O.caixa(1.55, .75, .045, .9, .3, .02, "cal")
O.malha([[(-2.95, 2.62, .85), (2.95, 2.62, .85)], [(-2.95, 3.02, -.5), (2.95, 3.02, -.5)]], "telha", [[(-2.95, 0), (2.95, 0)], [(-2.95, 1.4), (2.95, 1.4)]], 1); O.malha([[(-2.95, 2.56, .85), (2.95, 2.56, .85)], [(-2.95, 2.96, -.5), (2.95, 2.96, -.5)]], "lenho", [[(-2.95, 0), (2.95, 0)], [(-2.95, 1.4), (2.95, 1.4)]], .8, vira=True); O.caixa(0, 2.55, .85, 5.9, .08, .04, "rubro")
for z in (.42, .56, .7): O.caixa(0, .42, z, 4.9, .045, .125, "rubro", ch=.008)
for x in (-2.1, 0, 2.1): O.caixa(x, 0, .56, .08, .42, .38, "rubro")

# ---------- lanterna alta do adro, cor de laranja, com 奉納 no poste ----------
def lanterna(cor, haste=1.95, telhado="telha", letras=True):
    O.caixa(0, -.12, 0, .4, .16, .4, "pedra", ch=.02); O.caixa(0, .02, 0, .165, haste, .165, cor, ch=.01, tom=1); y = haste
    if letras: letra(O, "poste", .13, .42, mover(0, y - .75, .0835)); letra(O, "poste", .13, .42, mover(0, y - .75, -.0835, ry=pi))
    for a in (0, pi / 2): O.caixa(0, y - .02, 0, .86, .09, .11, cor, ry=a, tom=1); [O.caixa(k * .432 * cos(a), y - .02, -k * .432 * sin(a), .012 if not a else .115, .095, .115 if not a else .012, "pano") for k in (-1, 1)]
    O.caixa(0, y + .07, 0, .62, .05, .62, cor, ch=.008, tom=1); O.caixa(0, y + .12, 0, .4, .035, .4, cor)
    b, t, h = .19, .27, .46; y0 = y + .155  # caixa que abre para cima, de papel com grade escura
    for k in range(4):
        with O.com(girar(k)):
            O.malha([[(-b, y0, b), (b, y0, b)], [(-t, y0 + h, t), (t, y0 + h, t)]], "luz", [[(-b, 0), (b, 0)], [(-t, h), (t, h)]], 1); O.viga((b, y0, b), (t, y0 + h, t), .045, .045, cor, tom=1)
            for u in (-.5, 0, .5): O.viga((u * 2 * b * .97, y0, b + .006), (u * 2 * t * .97, y0 + h, t + .006), .017, .014, "escuro")
            for v in (.03, .35, .68, .97): w = b + (t - b) * v; O.caixa(0, y0 + h * v - .008, w + .006, 2 * w, .017, .014, "escuro")
    O.caixa(0, y0 + h, 0, .62, .05, .62, cor, tom=1); yb = y0 + h + .05
    for s in (-1, 1): O.malha([[(s * .47, yb - .04, z) for z in (-.5, .5)], [(0, yb + .3, z) for z in (-.5, .5)]], telhado, [[(z, 0) for z in (-.5, .5)], [(z, .58) for z in (-.5, .5)]], 1, vira=s > 0); O.malha([[(s * .46, yb - .075, z) for z in (-.48, .48)], [(0, yb + .26, z) for z in (-.48, .48)]], cor, [[(z, 0) for z in (-.48, .48)], [(z, .58) for z in (-.48, .48)]], .9, vira=s < 0); [O.viga((s * .48, yb - .06, z), (0, yb + .285, z), .035, .1, cor, tom=1) for z in (-.48, .48)]; O.caixa(s * .47, yb - .085, 0, .03, .05, 1.0, cor, tom=.95)
    for z in (-.3, .3): O.recorte([(-.3, 0), (.3, 0), (0, .22)], .02, cor, mover(0, yb, z), .85)
    O.caixa(0, yb + .285, 0, .1, .07, 1.1, "cume" if telhado == "telha" else cor, ch=.012)
O.grupo("lanterna"); lanterna("zarcao"); O.grupo("lanterna-vermelha"); lanterna("rubro", 1.85, "rubro", False)

# ---------- lanterna de pedra ----------
O.grupo("toro"); q = pi / 6
O.torno([(.42, -.1), (.42, .1), (.36, .13), (.3, .2), (.24, .26), (0, .26)], "pedra", seg=6, giro=q); O.torno([(.15, .24), (.17, .3), (.14, .36), (.135, .62), (.165, .66), (.135, .7), (.14, .98), (.18, 1.03), (0, 1.03)], "pedra", seg=16)
O.torno([(.17, 1.0), (.27, 1.1), (.34, 1.14), (.34, 1.21), (.2, 1.23), (0, 1.23)], "pedra", seg=6, giro=q); O.torno([(.0, 1.22), (.155, 1.22), (.17, 1.26), (.17, 1.5), (0, 1.5)], "pedra", seg=6, giro=q)
for k in (0, 3): O.caixa(sin(k * pi / 3) * .15, 1.29, cos(k * pi / 3) * .15, .13, .17, .02, "escuro", ry=k * pi / 3)
P = []; n = 24
for r, h, l in ((.36, 1.5, .0), (.42, 1.53, .03), (.38, 1.6, .09), (.22, 1.68, .02), (.12, 1.74, 0), (.0, 1.74, 0)):
    P.append([((r * (.9 + .1 * abs(cos(3 * a)) ** 4 * (1.6 if l else 1))) * sin(a + q), h + l * abs(cos(3 * a)) ** 6, (r * (.9 + .1 * abs(cos(3 * a)) ** 4 * (1.6 if l else 1))) * cos(a + q)) for a in np.linspace(0, 2 * pi, n + 1)])
O.malha(P, "pedra", [[(i * .1, j * .12) for i in range(n + 1)] for j in range(6)], .95); O.malha([P[0], [(x * .3, 1.49, z * .3) for x, y, z in P[0]]], "pedra", [[(i * .1, j * .3) for i in range(n + 1)] for j in range(2)], .8, vira=True)
for k in range(6): a = k * pi / 3 + q; O.tubo([(sin(a) * r, h, cos(a) * r) for r, h in ((.36, 1.6), (.45, 1.61), (.48, 1.67), (.44, 1.71), (.42, 1.67))], [.03, .045, .04, .03, .015], "pedra", 6)
O.torno([(.1, 1.72), (.12, 1.76), (.08, 1.8), (.115, 1.87), (.12, 1.93), (.07, 2.01), (.02, 2.08), (0, 2.09)], "pedra", seg=14)

# ---------- pequenos santuários da subida (Shiogama e Atago) ----------
O.grupo("santuarinho"); O.caixa(0, -.5, 0, 1.9, .75, 1.9, "pedra", tira="y", ch=.03); O.caixa(0, .25, -.15, 1.3, .12, 1.3, "lenho")
for a in (-1, 1): [O.caixa(a * .55, .3, c, .12, 1.55, .12, "lenho", tira="yY") for c in (-.7, .4)]; [O.caixa(a * .55, .37, -.6 + i * .19, .04, 1.45, .18, "lenho", tom=g.uniform(.75, 1)) for i in range(6)]
O.caixa(0, .37, -.7, 1.05, 1.45, .04, "lenho", tom=.8); [O.caixa(s * .25, .4, .38, .47, 1.3, .035, "lenho", tom=.95) for s in (-1, 1)]; [O.caixa(s * .25 + k * .1, .85, .4, .022, .8, .03, "lenho", tom=1.1) for s in (-1, 1) for k in (-2, -1, 0, 1, 2)]; O.caixa(0, 1.7, .42, 1.35, .14, .14, "lenho")
O.recorte([(-.6, 0), (.6, 0), (0, .85)], .04, "lenho", mover(0, 1.8, .38), .85); duas_aguas(O, 2.5, 2.5, 1.72, 2.68, "cobre", "verdete", curva=.5, sobe=.08, parede=.6, recuo=.05, cume=(.15, .18), caibro=.2)
shimenawa(O, [(x, 1.68 - .1 * (1 - (x / .6) ** 2), .53) for x in np.linspace(-.6, .6, 11)], .03); [shide(O, x, 1.6, .55, .28) for x in (-.32, 0, .32)]; O.caixa(0, .1, .85, .55, .4, .35, "lenho", ch=.01); O.torno([(0, 0), (.035, 0), (.035, .1), (0, .1)], "cal", .14, .5, .85, 8); O.torno([(0, 0), (.035, 0), (.035, .1), (0, .1)], "cal", -.14, .5, .85, 8)

# ---------- banheiros: brancos com madeirame vermelho ----------
O.grupo("banheiro"); O.caixa(0, -1.5, 0, 4.7, 1.7, 8.7, "pedra", tira="y", tom=.9); O.caixa(0, .2, 0, 4.4, 2.5, 8.4, "cal", tira="yY", tom=1.12)
for z in (-1, 1):
    with O.com(mover(0, 0, z * 4.2, ry=0 if z > 0 else pi)):
        O.recorte([(-2.2, 0), (2.2, 0), (0, 1.12)], .06, "cal", mover(0, 2.7, -.03), 1.12, costas=False)
        for x in (-2.15, 0, 2.15): O.caixa(x, .2, .03, .2, 2.5 + (0 if x else 1), .08, "rubro")
        for y in (.95, 2.62): O.caixa(0, y, .035, 4.45, .17, .08, "rubro")
        for x in (-1.08, 1.08): O.caixa(x, 1.42, .02, 1.15, .68, .05, "escuro"); O.caixa(x, 1.46, .05, 1.07, .6, .02, "vidro"); [O.caixa(x + k * .36, 1.42, .06, .04, .68, .03, "aco") for k in (-1.5, 0, 1.5)]
for s in (-1, 1):
    for z in (-4.1, -1.4, 1.4, 4.1): O.caixa(s * 2.23, .2, z, .08, 2.5, .2, "rubro")
    for y in (2.58,): O.caixa(s * 2.23, y, 0, .08, .16, 8.5, "rubro")
    for z in (-2.75, 0, 2.75):
        if s > 0 and abs(z) > 1: O.caixa(s * 2.2, .2, z, .06, 2.1, 1.1, "escuro"); O.caixa(s * 2.24, .22, z - .15, .05, 2.05, .8, "cal", tom=.9); O.caixa(s * 2.27, .95, z + .15, .05, .16, .04, "aco"); O.caixa(s * 2.27, 1.6, z - .15, .02, .24, .24, "rubro" if z > 0 else "vidro")
        else: O.caixa(s * 2.21, 1.75, z, .05, .5, 1.3, "vidro"); [O.caixa(s * 2.24, 1.72, z + k * .33, .04, .56, .04, "aco") for k in (-2, 0, 2)]
f = duas_aguas(O, 5.9, 9.8, 2.72, 4.0, "telha", "cume", "rubro", curva=0, sobe=0, parede=2.2, cume=(.08, .2), caibro=.6, enfeite=False)
if __name__ == "__main__": O.fechar(PASTA, "adro", TEX(), lado=1536, alcance=1.8, so_ver=VER)
