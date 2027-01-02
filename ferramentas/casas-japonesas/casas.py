"""Cinco construções de bairro japonês, feitas para servir em qualquer cenário.  python3 casas.py <pasta> [ver]  ->  casas-inteiro.glb
moderna: sobrado recente; telha: casa térrea antiga; chapa: sobrado velho com telhado de chapa; galpao: oficina comprida; predio: cinco andares."""
from pecas import *
PASTA = sys.argv[1]; O = Obra(); materiais(O); VER = "ver" in sys.argv; P = "parede-placa"; L = "parede-lisa"
frente = lambda x, y, z: mover(x, y, z); fundo = lambda x, y, z: mover(x, y, z, ry=pi); dir_ = lambda x, y, z: mover(x, y, z, ry=pi / 2); esq = lambda x, y, z: mover(x, y, z, ry=-pi / 2)

# ---------- moderna: 8,6 x 7,4; dois andares, sacada com varal e entrada recuada ----------
O.grupo("moderna"); base(O, 0, 0, 8.6, 7.4); corpo(O, 0, 0, 8.6, 7.4, .38, 3.15, P); corpo(O, .9, 0, 6.8, 7.4, 3.15, 5.95, L); O.caixa(.9, 3.1, 0, 6.86, .13, 7.46, "branco")
telhado(O, .9, 0, 6.8, 7.4, 5.95, 1.65, "telhado-ardosia"); O.caixa(-3.62, 3.32, 0, 2.2, .09, 8.1, "telhado-ardosia", rz=.21); O.caixa(-4.67, 3.0, 0, .04, .2, 8.1, "bronze"); calha(O, (-4.74, 3.13, -4), (-4.74, 3.13, 4), [(.96, (.42, -.36))], 0)
janela(O, frente(-1.9, .42, 3.7), 2.5, 2.05, 2, caixa=True); janela(O, frente(-.2, 3.75, 3.7), 2.4, 1.95, 2, caixa=True); varanda(O, frente(-.2, 3.3, 3.7), 3.9, 1.15, roupa=True); [O.caixa(s * 1.85 - .2, -.4, 4.72, .13, 3.55, .13, "aluminio", tira="Y") for s in (-1, 1)]
porta(O, frente(2.7, .4, 3.7), lateral=.35); degraus(O, 2.6, 3.7, 1.7); O.caixa(2.6, 2.72, 4.2, 2.3, .11, 1.15, "bronze", ch=.02); O.caixa(3.55, .0, 4.66, .11, 2.72, .11, "bronze"); correio(O, frente(3.62, 1.05, 3.7)); O.caixa(2.05, 2.05, 3.78, .12, .2, .12, "luz")
janela(O, frente(3.2, 3.95, 3.7), 1.1, 1.2, 2); medidor(O, frente(4.05, 1.5, 3.7))
for z, w, h, y, gr in ((-2.2, 1.6, 1.1, 1.3, True), (.7, .7, .9, 1.4, False), (2.3, .7, .9, 1.4, False)): janela(O, dir_(4.3, y, z), w, h, 2, grade=gr, fosca=not gr)
for z, w in ((-1.8, 1.6), (1.7, 1.6)): janela(O, dir_(4.3, 4.05, z), w, 1.15, 2)
janela(O, esq(-4.3, 1.2, .8), 1.7, 1.15, 2, beiral=False); janela(O, esq(-4.3, 1.5, -2.2), .6, .8, 2, fosca=True); janela(O, esq(-2.5, 4.1, 1.4), 1.6, 1.1, 2); janela(O, esq(-2.5, 4.1, -1.9), 1.2, 1.1, 2)
for x in (-2.2, 1.2): janela(O, fundo(x, 1.35, -3.7), 1.6, 1.05, 2, grade=x > 0)
for x in (-.6, 2.6): janela(O, fundo(x, 4.05, -3.7), 1.6, 1.1, 2)
porta(O, fundo(3.2, .4, -3.7), .8, 2, "aluminio"); aparelho(O, 4.32, 0, -.75, pi / 2); aparelho(O, -.9, 3.3, 3.72, 0); botijoes(O, -3.2, -3.7, pi); antena(O, 3.4, 7.2, -.5)

# ---------- telha: 11 x 8, térrea, telhas de barro, varanda envidraçada e barra de tábuas ----------
O.grupo("telha"); base(O, 0, 0, 11, 8, .5); corpo(O, 0, 0, 11, 8, .5, 3.05, L, "madeira"); n = 74
for z in (-4.01, 4.01): [O.caixa(-5.5 + 11 * (i + .5) / n, .5, z, 11 / n - .012, .95, .03, "madeira", tira="yY", tom=g.uniform(.8, 1.05)) for i in range(n)]; O.caixa(0, 1.45, z, 11.05, .07, .06, "madeira", tom=.8)
for x in (-5.51, 5.51): [O.caixa(x, .5, -4 + 8 * (i + .5) / 54, .03, .95, 8 / 54 - .012, "madeira", tira="yY", tom=g.uniform(.8, 1.05)) for i in range(54)]; O.caixa(x, 1.45, 0, .06, .07, 8.05, "madeira", tom=.8)
telhado(O, 0, 0, 11, 8, 3.05, 1.85, "telhado-telha", over=.75, fino=.14, neve_=False); O.caixa(0, 5.0, 0, 12.5, .26, .3, "telhado-telha", ch=.06, tom=.9); [O.caixa(s * 6.26, 4.95, 0, .12, .5, .42, "telhado-telha", ch=.05, tom=.75) for s in (-1, 1)]; [O.caixa(0, 5.02 + i * .07, 0, 12.46, .03, .34 - i * .03, "telhado-telha", tom=1.1) for i in range(3)]
O.caixa(-1.7, 2.72, 4.75, 7.4, .09, 1.6, "telhado-chapa", rx=.2); O.caixa(-1.7, 2.52, 5.5, 7.4, .1, .05, "madeira"); calha(O, (-5.4, 2.6, 5.58), (2, 2.6, 5.58), [(.01, (.0, -.1))], 0); [O.caixa(x, -.4, 5.35, .12, 3, .12, "madeira", tira="Y") for x in (-5.2, -1.7, 1.8)]
O.caixa(-1.7, .42, 4.45, 6.9, .06, .9, "madeira", tom=1.15); [O.caixa(x, -.3, 4.8, .1, .74, .1, "madeira", tira="Y") for x in (-5, -3.3, -1.7, 0, 1.6)]
for x in (-4.25, -2.55, -.85, .85): janela(O, frente(x, .55, 4.02), 1.6, 1.95, 2, "bronze", caixa=False)
O.caixa(3.9, 2.75, 4.9, 2.6, .12, 1.9, "telhado-telha", rx=.28); [O.caixa(3.9 + s * 1.05, -.4, 5.5, .13, 2.95, .13, "madeira", tira="Y") for s in (-1, 1)]; O.caixa(3.9, 2.42, 5.5, 2.4, .16, .13, "madeira")
with O.com(frente(3.9, .4, 4.02)):  # porta de correr com treliça
    O.caixa(0, 0, .0, 1.9, 2.05, .02, "cortina", tom=.72); [O.caixa(x, 0, .03, .06, 2.1, .06, "madeira") for x in (-.95, 0, .95)]; [O.caixa(x, .4, .03, .016, 1.62, .03, "madeira") for x in np.linspace(-.9, .9, 23)]; [O.caixa(0, y, .035, 1.9, .05, .05, "madeira") for y in (0, .4, 1.2, 2.05)]; O.caixa(0, .05, .03, 1.85, .35, .03, "madeira", tom=.9)
degraus(O, 3.9, 4.05, 1.8, 2, .38); correio(O, frente(5.2, 1.5, 4.02)); medidor(O, dir_(5.52, 1.6, 2.9))
for s, F in ((1, dir_), (-1, esq)): janela(O, F(s * 5.52, 1.5, 1.2), 1.7, 1.1, 2, "bronze", grade=s > 0); janela(O, F(s * 5.52, 1.5, -2.2), 1.2, 1.0, 2, "bronze", fosca=True)
for x in (-3.6, 0, 3.4): janela(O, fundo(x, 1.5, -4.02), 1.6, 1.0, 2, "bronze", grade=x == 0, fosca=x > 0)
aparelho(O, 5.55, 0, -.6, pi / 2); botijoes(O, 1.8, -4.05, pi); antena(O, -4, 4.6, .4)

# ---------- chapa: 7,4 x 6,2, sobrado dos anos 60, reboco e chapa ondulada, telhado de chapa ----------
O.grupo("chapa"); base(O, 0, 0, 7.4, 6.2, .4); corpo(O, 0, 0, 7.4, 6.2, .4, 3.0, "parede-onda", "madeira"); corpo(O, 0, 0, 7.4, 6.2, 3.0, 5.5, L, "madeira"); O.caixa(0, 2.95, 0, 7.46, .16, 6.26, "madeira")
telhado(O, 0, 0, 7.4, 6.2, 5.5, 1.35, "telhado-chapa", over=.5, eixo="x"); O.caixa(-.4, 2.98, 3.75, 6.2, .06, 1.5, "telhado-chapa", rx=.18); O.caixa(-.4, 2.78, 4.48, 6.2, .1, .04, "madeira"); [O.caixa(x, -.4, 4.38, .09, 3.25, .09, "madeira", tira="Y") for x in (-3.3, 2.5)]
janela(O, frente(-1.9, .5, 3.1), 2.5, 1.95, 4, "madeira"); porta(O, frente(1.3, .4, 3.1), .85, 2.0, "aluminio"); degraus(O, 1.3, 3.1, 1.3, 1, .36); janela(O, frente(2.9, 1.4, 3.1), .8, .8, 2, fosca=True, grade=True); janela(O, frente(-1.6, 3.95, 3.1), 2.3, 1.15, 2, "madeira"); O.caixa(.15, 3.8, 3.22, .95, 1.4, .22, "madeira", ch=.01); janela(O, frente(2.1, 3.95, 3.1), 1.5, 1.1, 2, "madeira")
O.caixa(-1.6, 3.72, 3.42, 2.6, .05, .5, "aco"); [O.caixa(x, 3.77, 3.65, .02, .35, .02, "aco") for x in np.linspace(-2.88, -.32, 14)]; O.caixa(-1.6, 4.12, 3.65, 2.6, .03, .03, "aco")
for s, F in ((1, dir_), (-1, esq)): janela(O, F(s * 3.7, 1.35, .9 * s), 1.5, 1.0, 2, grade=True); janela(O, F(s * 3.7, 4.0, -.3), 1.6, 1.1, 2, beiral=True)
for x in (-1.7, 1.6): janela(O, fundo(x, 1.35, -3.1), 1.4, .95, 2, fosca=x > 0); janela(O, fundo(x, 4.0, -3.1), 1.5, 1.0, 2)
aparelho(O, -3.72, 0, -1.3, -pi / 2); botijoes(O, .1, -3.12, pi); correio(O, frente(2.1, 1.1, 3.1)); O.tubo([(3.5, .4, -2.2), (3.95, .4, -2.2), (3.95, 5.2, -2.2)], .06, "ferrugem", 8); O.torno([(.11, 0), (.11, .05), (.02, .16)], "ferrugem", 3.95, 5.2, -2.2, 10); antena(O, -2.6, 6.7, 0)

# ---------- galpao: 13 x 7, oficina térrea, chapa ondulada, duas portas de enrolar ----------
O.grupo("galpao"); O.caixa(0, -1.4, 0, 13.1, 1.75, 7.1, "concreto", tira="y"); corpo(O, 0, 0, 13, 7, .35, 3.3, "parede-onda", "aluminio"); telhado(O, 0, 0, 13, 7, 3.3, 1.25, "telhado-chapa", over=.4, empena="parede-onda")
for x in (-4.1, -.2): O.caixa(x, .35, 3.52, 3.3, 2.6, .05, "rolo", tom=1); O.caixa(x, 2.92, 3.62, 3.5, .34, .26, "aluminio", ch=.02); [O.caixa(x + s * 1.7, .35, 3.55, .1, 2.6, .1, "aluminio") for s in (-1, 1)]; O.caixa(x, .37, 3.58, 3.2, .08, .05, "aluminio"); O.caixa(x, -.35, 4.3, 3.4, .68, 1.5, "concreto", rx=.2, tom=1)
porta(O, frente(2.6, .36, 3.5), .85, 2.0, "aluminio"); janela(O, frente(4.7, 1.3, 3.5), 1.9, 1.1, 2); O.caixa(4.7, 2.75, 3.85, 2.4, .05, .75, "telhado-chapa", rx=.18)
for s, F in ((1, dir_), (-1, esq)): [janela(O, F(s * 6.5, 1.6, z), 1.6, .95, 2, fosca=True) for z in (-1.7, 1.7)]
for x in (-4.6, -1.6, 1.6, 4.6): janela(O, fundo(x, 1.6, -3.5), 1.7, .95, 2, fosca=True)
aparelho(O, 5.9, .0, 3.52, 0); [O.caixa(-6.1 + .5 * (i % 2), .0 + .32 * i, 3.9, .6, .3, .4, ["azul", "vermelho", "plastico"][i], tom=.9) for i in range(3)]; O.caixa(1.6, .35, 3.7, .5, 1.1, .12, "madeira", rx=-.18); medidor(O, dir_(6.52, 1.5, 2.8)); O.torno([(0, .0), (.29, 0), (.29, .86), (.27, .88), (0, .88)], "azul", 6.0, 0, 4.0, 18); O.caixa(0, 4.35, 0, .9, .5, .9, "aluminio", tom=.8)

# ---------- predio: 28 x 11, cinco andares, sacadas com grade laranja ----------
O.grupo("predio"); A = 2.9; N = 5; W, D = 28, 9.6; O.caixa(0, -1.5, 0, W + .4, 1.65, D + 1.8, "concreto", tira="y"); O.caixa(0, .15, 0, W, A * N + .3, D, L, tira="yY", tom=.93); O.caixa(0, .15, 0, W + .02, A - .1, D + .02, "barra", tira="yY", tom=.95); V = 7; b = W / V
for k in range(N):
    y = .15 + A * k; O.caixa(0, y + A - .22, 0, W + .06, .1, D + .06, "concreto", tom=.95)
    if k:
        O.caixa(0, y - .16, D / 2 + .65, W, .18, 1.3, "concreto", tom=1.03); [O.caixa(0, y + h, D / 2 + 1.24, W, .05, .05, "laranja") for h in (.1, 1.1)]; [O.caixa(-W / 2 + .06 + i * (W - .12) / 160, y + .12, D / 2 + 1.24, .022, 1.0, .022, "laranja", tira="yY", tom=1) for i in range(161)]
        O.caixa(0, y - .16, -D / 2 - .6, W, .18, 1.2, "concreto", tom=1.03); O.caixa(0, y, -D / 2 - 1.14, W, 1.1, .1, L, tom=.97)
    for i in range(V):
        x = -W / 2 + b * (i + .5)
        if k: janela(O, frente(x - .75, y + .06, D / 2), 1.9, 2.0, 2); janela(O, frente(x + 1.2, y + .85, D / 2), 1.0, 1.2, 2); aparelho(O, x + 1.25, y + .02, D / 2 + .05, simples=True); O.caixa(x + b / 2, y, D / 2 + .6, .05, 2.0, 1.15, "plastico", tom=.95) if i < V - 1 else 0
        if k and (i + k) % 3 == 0: O.malha([[(x - 1.5 + u * 1.4, y + 1.75 - 1.0 * v, D / 2 + 1.12 + .02 * math.sin(u * 9) * v) for u in np.linspace(0, 1, 7)] for v in (1, 0)], ["branco", "pano-azul", "pano-rosa"][i % 3], [[(u, v) for u in np.linspace(0, 1, 7)] for v in (0, 1)], 1)
        porta(O, fundo(x - .6, y + .02, -D / 2), .85, 2.0, "verde" if k else "aluminio"); janela(O, fundo(x + .9, y + 1.1, -D / 2), 1.2, .9, 2, fosca=True, grade=True); O.caixa(x, y + 2.3, -D / 2 - .1, .3, .08, .16, "luz")
        if not k and i != 3: janela(O, frente(x, y + .5, D / 2), 2.6, 1.7, 2, "bronze")
for i in range(V + 1): x = -W / 2 + b * i; O.caixa(min(W / 2 - .15, max(-W / 2 + .15, x)), 0, D / 2 + 1.1, .3, A, .3, "concreto", tom=.95)
O.caixa(0, .15, D / 2 + .02, 3.4, 2.4, .04, "vidro"); [O.caixa(x, .15, D / 2 + .06, .06, 2.45, .08, "bronze") for x in (-1.7, -.85, 0, .85, 1.7)]; O.caixa(0, 2.6, D / 2 + 1, 4.2, .2, 2.2, "bronze"); O.caixa(0, 2.35, D / 2 + .3, .5, .05, .5, "luz")
for s, F in ((1, dir_), (-1, esq)): [janela(O, F(s * W / 2, .15 + A * k + 1.0, z), .9, 1.1, 2, fosca=z < 0) for k in range(N) for z in (-2.3, 2.3)]
for k in range(N - 1):  # escada de aço na ponta
    y = .15 + A * k; q = 15; s = 1 if k % 2 else -1; [O.caixa(W / 2 + .75, y + A * (i + 1) / q - .03, s * (-1.9 + 3.8 * i / (q - 1)) - 1.2, 1.1, .04, .29, "aco", tom=.9) for i in range(q)]; [O.viga((W / 2 + .75 + e * .57, y + h, s * -2.05 - 1.2), (W / 2 + .75 + e * .57, y + A + h, s * 2.05 - 1.2), .05, .16 if h < .5 else .04, "laranja", tom=.95) for e in (-1, 1) for h in (0, 1.0)]; O.caixa(W / 2 + .75, y + A - .08, s * 2.6 - 1.2, 1.3, .08, 1.2, "aco"); O.caixa(W / 2 + .75, y + A + .95, s * 3.18 - 1.2, 1.3, .05, .05, "laranja")
[O.caixa(W / 2 + 1.42, -.2, z - 1.2, .12, A * (N - 1) + .4, .12, "laranja") for z in (-3.1, 3.1)]
T = .15 + A * N; O.caixa(0, T + .3, 0, W + .3, .12, D + .3, "concreto"); [O.caixa(0, T + .3, s * (D / 2), W + .3, .55, .16, L) for s in (-1, 1)]; [O.caixa(s * W / 2, T + .3, 0, .16, .55, D, L) for s in (-1, 1)]; O.caixa(-6, T + .3, -1.5, 4.6, 2.7, 4, L, tom=.95); O.caixa(-6, T + 3, -1.5, 4.9, .16, 4.3, "concreto"); O.torno([(0, 0), (1.05, 0), (1.05, 1.7), (.8, 1.95), (0, 2.0)], "aluminio", 3.2, T + 1.1, -1, 20); [O.caixa(3.2 + a, T + .3, -1 + c, .1, .85, .1, "aco") for a in (-.8, .8) for c in (-.8, .8)]; antena(O, -6, T + 3.1, -1); [O.caixa(8 + i * 1.3, T + .4, 0, 1.0, .8, .7, "plastico") for i in range(3)]; O.caixa(0, T - 1.6, D / 2 + 1.32, .1, .1, .1, "laranja")
if __name__ == "__main__": O.fechar(PASTA, "casas", TEX(), lado=2048, amostras=24, alcance=1.8, so_ver=VER)
