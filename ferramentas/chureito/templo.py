"""Peças de santuário que se repetem: beiral com caibros, telhado, cumeeira, balaústres, corda sagrada e o quadro de letras."""
from obra import *
from PIL import ImageDraw, ImageFont
FONTE = "/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf"
def materiais(O):
    O.material("lenho", 0xffffff, .84, 0, "lenho", 1.5); O.material("claro", 0xffffff, .82, 0, "claro", 1.5); O.material("telha", 0xffffff, .6, .12, "telha", 1.7); O.material("cobre", 0xffffff, .6, .15, "cobre", 1.6); O.material("cume", 0x6a524a, .62, .15, "tinta", 1); O.material("verdete", 0x5c7468, .6, .2, "tinta", 1)
    O.material("pedra", 0xffffff, .93, 0, "pedra", 1.8); O.material("cal", 0xcfcabd, .92, 0, "tinta", 1.5); O.material("corda", 0xcdb98c, .95, 0, "tinta", .3); O.material("pano", 0xeeeae0, .95, 0, "tinta", .5); O.material("zarcao", 0xd8621c, .55, 0, "tinta", 1); O.material("escuro", 0x17130f, .8); O.material("vidro", 0x3a4348, .16, .2); O.material("ouro", 0xa07a36, .42, .85); O.material("ferro", 0x3b4240, .55, .5)
    O.material("luz", 0xffc470, .5); O.material("letras", 0xffffff, .85, 0, "letras", 1); O.material("vermelho", 0xb3261a, .6)
TEX = lambda: {"tinta": tinta(), "lenho": madeira((76, 58, 45)), "claro": madeira((132, 106, 80), semente=8, contraste=.15), "telha": chapas((104, 100, 97), 4, 8, varia=.07, junta=.45, semente=3), "cobre": chapas((97, 116, 105), varia=.12, junta=.5), "pedra": pedra((128, 126, 118), gr=.14, semente=6), "letras": (letras(), tinta()[1], .3)}
# ---------- letras: um quadro de 1024 com tudo que tem desenho ----------
Q = {}
def letras():
    im = Image.new("RGB", (1024, 1024), (238, 234, 224)); d = ImageDraw.Draw(im); f = lambda n: ImageFont.truetype(FONTE, n)
    def onde(nome, x, y, w, h): Q[nome] = (x / 1024, 1 - (y + h) / 1024, w / 1024, h / 1024)
    def emp(t, x, y, n, cor, passo=1.08):
        for i, c in enumerate(t): d.text((x, y + i * n * passo), c, font=f(n), fill=cor, anchor="ma", stroke_width=max(1, n // 22), stroke_fill=cor)
    # cortina roxa com o crisântemo de dezesseis pétalas
    d.rectangle((0, 0, 639, 191), fill=(62, 30, 104)); cx, cy = 500, 96
    for i in range(16):
        a = i * pi / 8; b = a + pi / 16; r = 62; d.polygon([(cx, cy), (cx + r * cos(a + .03), cy + r * sin(a + .03)), (cx + (r + 9) * cos(b), cy + (r + 9) * sin(b)), (cx + r * cos(a + pi / 8 - .03), cy + r * sin(a + pi / 8 - .03))], fill=(233, 228, 220))
    d.ellipse((cx - 17, cy - 17, cx + 17, cy + 17), fill=(233, 228, 220), outline=(62, 30, 104), width=4); emp("奉納", 90, 38, 48, (225, 220, 214)); onde("cortina", 0, 0, 640, 192)
    # pano branco com o losango de flores, seis folhas
    for i in range(6):
        x = 170 * i; d.rectangle((x, 200, x + 169, 375), fill=(236, 233, 224) if i % 2 else (230, 227, 217)); d.rectangle((x, 200, x + 5, 375), fill=(120, 92, 92)); a, b = x + 87, 285
        for u, v in ((0, -26), (26, 0), (0, 26), (-26, 0)): d.polygon([(a + u, b + v - 21), (a + u + 21, b + v), (a + u, b + v + 21), (a + u - 21, b + v)], outline=(60, 56, 60), width=5); d.ellipse((a + u - 6, b + v - 6, a + u + 6, b + v + 6), fill=(60, 56, 60))
    onde("noren", 0, 200, 1020, 175)
    d.rectangle((650, 0, 905, 191), fill=(222, 92, 26)); [d.text((x, 96), c, font=f(104), fill=(28, 20, 16), anchor="mm", stroke_width=2, stroke_fill=(28, 20, 16)) for c, x in (("賽", 716), ("奉", 840))]; onde("cofre", 650, 0, 256, 192)
    # plaquinhas de pedido: oito desenhos
    g = np.random.default_rng(5)
    for i in range(8):
        x, y = 8 + i * 126, 390; d.rectangle((x - 4, y - 4, x + 118, y + 92), fill=(205, 168, 118)); c = [(214, 178, 126), (222, 188, 140), (200, 160, 108)][i % 3]; d.rectangle((x, y, x + 113, y + 88), fill=c)
        if i % 3 == 0: d.polygon([(x + 12, y + 76), (x + 56, y + 26), (x + 100, y + 76)], fill=(92, 112, 160)); d.polygon([(x + 43, y + 41), (x + 56, y + 26), (x + 69, y + 41)], fill=(244, 244, 244)); d.ellipse((x + 78, y + 12, x + 98, y + 32), fill=(200, 60, 40))
        elif i % 3 == 1: d.rectangle((x + 64, y + 18, x + 100, y + 80), fill=(186, 52, 44)); d.text((x + 34, y + 45), "祈", font=f(44), fill=(60, 36, 24), anchor="mm")
        else:
            for k in range(5): xx = x + 16 + k * 18; d.line([(xx + g.integers(-3, 4), y + 14 + j * 9) for j in range(8)], fill=(52, 40, 36), width=3)
        onde(f"ema{i}", x, y, 113, 88)
    # tonel de saquê, letreiros e papéis
    d.rectangle((0, 500, 319, 659), fill=(232, 226, 206)); d.text((160, 578), "笹", font=f(120), fill=(24, 24, 24), anchor="mm", stroke_width=6, stroke_fill=(24, 24, 24)); [d.ellipse((x - 26, y - 26, x + 26, y + 26), fill=(212, 128, 160)) for x, y in ((40, 540), (288, 620), (270, 530))]; [d.ellipse((x - 20, y - 14, x + 20, y + 14), fill=(74, 128, 84)) for x, y in ((60, 610), (240, 566), (30, 580))]; onde("tonel", 0, 500, 320, 160)
    for i, t in enumerate(("御守", "御朱印", "御札", "おみくじ", "絵馬", "祈祷受付")):
        x = 330 + i * 114; d.rectangle((x, 500, x + 107, 659), fill=[(240, 232, 206), (244, 240, 228), (236, 224, 196)][i % 3], outline=(150, 130, 100), width=3); emp(t, x + 74, 512, 30 if len(t) > 3 else 38, (46, 32, 26), 1.04); [d.line((x + 16 + k * 14, 524, x + 16 + k * 14, 640), fill=(120, 104, 90), width=3) for k in range(3)]; onde(f"papel{i}", x, 500, 107, 160)
    # painel com a história: texto, planta do parque e a vista
    d.rectangle((0, 670, 639, 1023), fill=(244, 243, 238)); d.text((26, 688), "新倉富士浅間神社", font=f(44), fill=(30, 30, 34)); g2 = "慶雲三年甲斐国八代郡荒倉郷へ富士北口郷の氏神として祀る。天皇より三国第一山の称号と大鳥居の勅額を賜る。富士を望む丘に春は桜、秋は紅葉が山を包む。"
    for k in range(6): d.text((28, 752 + k * 40), g2[(k * 11) % 60:(k * 11) % 60 + 14], font=f(22), fill=(60, 60, 64))
    d.rectangle((360, 748, 616, 1000), fill=(142, 182, 214)); d.polygon([(372, 940), (488, 800), (604, 940)], fill=(84, 104, 146)); d.polygon([(455, 840), (488, 800), (521, 840), (505, 834), (488, 848), (470, 834)], fill=(248, 248, 250)); d.rectangle((360, 938, 616, 1000), fill=(226, 158, 182)); [d.ellipse((x, y, x + 40, y + 30), fill=(240, 184, 202)) for x, y in g.integers((360, 925), (576, 972), (30, 2))]; onde("painel", 0, 670, 640, 353)
    d.rectangle((650, 670, 1023, 760), fill=(120, 92, 66)); d.text((836, 715), "新倉富士浅間神社", font=f(42), fill=(245, 240, 228), anchor="mm"); onde("placa", 650, 670, 373, 90)
    d.rectangle((650, 770, 780, 1023), fill=(190, 154, 108)); emp("絵馬掛所", 715, 786, 54, (40, 26, 18)); onde("tabua", 650, 770, 130, 253); d.rectangle((790, 770, 900, 1023), fill=(216, 98, 28)); emp("奉納", 845, 800, 84, (28, 20, 16), 1.2); onde("poste", 790, 770, 110, 253); d.rectangle((910, 770, 1023, 1023), fill=(240, 238, 230)); emp("手水舎", 966, 790, 60, (30, 30, 34)); onde("aviso", 910, 770, 113, 253)
    return im
letras()
def letra(O, nome, w, h, M, tom=1, onda=0, n=1, curva=0):
    """desenho do quadro num plano de w por h; onda: pano com pregas; curva: volta num cilindro desse raio"""
    x, y, a, b = Q[nome]; P = []; U = []
    for v in (0, .5, 1) if onda else (0, 1):
        us = np.linspace(0, 1, n + 1); L = []
        for u in us:
            X = (u - .5) * w
            if curva: L.append((sin(X / curva) * curva, (v - .5) * h, cos(X / curva) * curva))
            else: L.append((X, (v - .5) * h, onda * (1.2 - v) * sin(u * 23) ))
        P.append(L); U.append([(x + a * u, y + b * v) for u in us])
    with O.com(M): O.malha(P, "letras", U, tom)

# ---------- beiral: tábua, forro e caibros de ponta clara, sob uma borda qualquer ----------
def beiral(O, p, q, dentro, sobe, alto, mat="lenho", ponta="claro", passo=.27, tab=.12, borda="cume", lift=0, cx=.075, forro=True, duas=True, pinga=.09, mitra=(0, 0)):
    """de p a q, na borda do telhado; dentro: (dx, dz) até a parede; sobe: quanto o caibro sobe até lá; lift(u): curva da borda, -1..1"""
    p, q = np.array(p, float), np.array(q, float); L = np.linalg.norm(q - p); d = (q - p) / L; din = np.array([dentro[0], 0, dentro[1]], float); prof = np.linalg.norm(din); din /= prof; n = max(4, int(L / .8)); f = lift or (lambda u: 0)
    B = lambda t, r, dy: p + d * (L * t) + din * r + np.array([0, dy + f(t * 2 - 1) * max(0, 1 - r / prof) ** 1.3, 0]); Bm = lambda t, r, dy: B(np.clip(t, r * mitra[0] / L, 1 - r * mitra[1] / L), r, dy) + np.array([0, (f(t * 2 - 1) - f(np.clip(t, r * mitra[0] / L, 1 - r * mitra[1] / L) * 2 - 1)) * max(0, 1 - r / prof) ** 1.3, 0]); ts = np.linspace(0, 1, n + 1); vira = np.cross(d, [0, 1, 0]) @ din > 0
    def fita(pf, mt, tom=1): O.malha([[B(t, r, y) for t in ts] for r, y in pf], mt, [[(t * L, i * .12) for t in ts] for i in range(len(pf))], tom, vira=not vira)
    fita([(0, 0), (.003, -pinga), (.035, -pinga - .004)], borda); fita([(.035, -pinga), (.035, -pinga - tab), (.1, -pinga - tab - .004)], mat); y0 = -pinga - tab + .02
    if forro: O.malha([[Bm(t, r, y0 + sobe * r / prof) for t in ts] for r in np.linspace(.09, prof, 5)], mat, [[(t * L, r) for t in ts] for r in np.linspace(0, prof, 5)], .8, vira=not vira)
    m = round(L / passo)
    for i in range(m):
        t = (i + .5) / m; k = min([prof] + [q * L for q, c in ((t, mitra[0]), (1 - t, mitra[1])) if c])
        if k < .3: continue
        a, b = B(t, .1, y0 - cx * .6 + sobe * .1 / prof), B(t, k, y0 - cx * .6 + sobe * k / prof); O.viga(b, a, cx, cx * 1.15, mat, "zY", ponta=ponta)
        if duas and k > .9: c = B(t, k * .42, y0 - cx * 1.9 + sobe * .42 * k / prof); O.viga(b - np.array([0, cx * 1.3, 0]), c, cx * 1.1, cx * 1.2, mat, "zY", ponta=ponta)
def cumeeira(O, p, q, h, w, mat="cume", aba=.1, ponta=True):
    """caixa da cumeeira, com a aba de cima e a peça da ponta (onigawara)"""
    p, q = np.array(p, float), np.array(q, float); d = q - p; L = np.linalg.norm(d); d /= L; g = math.atan2(d[0], d[2]); c = (p + q) / 2
    with O.com(mover(*c, ry=g)):
        O.caixa(0, -.25, 0, w, h + .25, L, mat, tira="y", ch=.01); O.caixa(0, h * .28, 0, w + .07, .04, L + .06, mat); O.caixa(0, h, 0, w + 2 * aba, .05, L + .16, mat, ch=.012); O.caixa(0, h + .05, 0, w * .62, .07, L + .24, mat, ch=.02)
        for s in ((-1, 1) if ponta is True else (ponta,) if ponta else ()):
            with O.com(mover(0, 0, s * (L / 2 + .03), ry=0 if s > 0 else pi)): O.recorte([(-w * 1.05, -.16), (w * 1.05, -.16), (w * 1.0, .06), (w * .72, h * .8), (w * .3, h + .2), (0, h + .27), (-w * .3, h + .2), (-w * .72, h * .8), (-w * 1.0, .06)], .1, mat); O.torno([(0, .05), (.05, .045), (.075, .01), (.08, -.02)][::-1], "ouro", M=mover(0, h * .5, .06, rx=pi / 2), seg=16)
def corrimao(O, p, q, mat="lenho", h=.62, n=None, ponta=True):
    p, q = np.array(p, float), np.array(q, float); L = np.linalg.norm(q - p); d = (q - p) / L; n = n or max(1, round(L / 1.1)); up = np.array([0, 1, 0]); e = d * (.12 if ponta else 0)
    for y, a in ((.08, .07), (h * .56, .05), (h, .075)): O.viga(p - e + up * y, q + e + up * y, a, a, mat, ch=.008)
    for i in range(n + 1): r = p + d * L * i / n; O.caixa(*r, .08, h - .02, .08, mat, ry=math.atan2(d[0], d[2]), tira="yY")
def shide(O, x, y, z, e=.34, ry=0):
    with O.com(mover(x, y, z, ry=ry)):
        for i in range(4): O.caixa((-1) ** i * .035 * e / .34, -.02 - (i + 1) * e / 4.4, i * .006, .1 * e / .34, e / 3.9, .003, "pano", rz=(-1) ** i * .12, tom=1.05)
def shimenawa(O, pts, r, voltas=3.2):
    """corda grossa de três pernas torcidas"""
    pts = np.array(pts, float); c = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]; n = max(24, int(c[-1] / (r * .9))); t = np.linspace(0, c[-1], n); C = np.stack([np.interp(t, c, pts[:, k]) for k in range(3)], 1); T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; N = np.cross(T, [0, 0, 1.]); N /= np.linalg.norm(N, axis=1)[:, None]; B = np.cross(T, N)
    for k in range(3): a = t * voltas / (r * 6) + k * 2 * pi / 3; O.tubo(C + r * .52 * (N * np.cos(a)[:, None] + B * np.sin(a)[:, None]), r * .56, "corda", 7, 1 + .06 * (k - 1))
def nuvem(O, x, y, z, w, h, mat="lenho", M=None, semente=1, e=.05):
    """entalhe de ondas e nuvens, em relevo: volutas que se enroscam"""
    g = np.random.default_rng(semente); n = max(3, int(w / h * 1.6))
    with O.com(mover(x, y, z) @ (np.eye(4) if M is None else M)):
        for i in range(n):
            cx = (i + .5) / n * w - w / 2; s = 1 if g.random() > .5 else -1; r = h * g.uniform(.3, .44); cy = g.uniform(-.12, .12) * h; O.tubo([(cx + s * r * (1 - .125 * q) * cos(q + .5), cy + r * (1 - .125 * q) * sin(q + .5), e * (.3 + .05 * q)) for q in np.linspace(0, 7.2, 17)], np.linspace(.12, .06, 17) * h, mat, 5)
            O.tubo([(cx - s * r * .8, cy - h * .3, 0), (cx, cy - h * .42, e * .5), (cx + s * r * 1.2, cy - h * .22, e * .4), (cx + s * r * 1.9, cy + h * .18, 0)], [.05 * h, .1 * h, .09 * h, .03 * h], mat, 5)

# ---------- telhado de quatro águas com empena (irimoya) ou de duas (kirizuma), côncavo ----------
def duas_aguas(O, w, d, y0, y1, mat="telha", borda="cume", lenho="lenho", curva=.4, sobe=.1, parede=None, esp=.09, cume=(.26, .24), caibro=.28, sobe_c=None, recuo=.0, enfeite=True, tab=.1):
    """cumeeira ao longo de z (comprimento d); w: largura de beiral a beiral. parede: meia largura até onde vão os caibros"""
    A = w / 2; f = lambda t: y0 + (y1 - y0) * ((1 - curva) * t + curva * t * t); k = lambda v: sobe * abs(v) ** 3; vs = np.linspace(-1, 1, 11); ts = np.linspace(0, 1, 9); ac = np.r_[0, np.cumsum(np.hypot(np.diff(ts) * A, np.diff([f(t) for t in ts])))]; parede = parede or A * .62
    for s in (-1, 1):
        O.malha([[(s * A * (1 - t), f(t) + k(v) * (1 - t), v * d / 2 * (1 + recuo * t)) for v in vs] for t in ts], mat, [[(v * d / 2, c) for v in vs] for c in ac], vira=s < 0)
        O.malha([[(s * A * (1 - t), f(t) - .1, v * (d / 2 - .06)) for v in vs[::2]] for t in ts[::2]], lenho, [[(v * d / 2, c) for v in vs[::2]] for c in ac[::2]], .72, vira=s > 0)
        e = [(s * A, y0, d / 2), (s * A, y0, -d / 2)][::s]; beiral(O, e[0], e[1], (-s * (A - parede), 0), sobe_c if sobe_c is not None else (f((A - parede) / A) - y0) * .8, 0, lenho, passo=caibro, borda=borda, lift=k, tab=tab, duas=False)
        for z in (-1, 1):  # a tábua da empena e o forro da ponta
            for a, b in zip(ts[:-1], ts[1:]): p = lambda t, dy, dz: (s * A * (1 - t), f(t) + k(1) * (1 - t) + dy, z * (d / 2 * (1 + recuo * t) + dz)); O.viga(p(a, -.02, 0), p(b, -.02, 0), .1, esp, borda, tom=1.1); O.viga(p(a, -.17, -.04), p(b, -.17, -.04), .055, .22, lenho, tom=1)
            L = [(s * A * (1 - t), f(t) + k(1) * (1 - t) - .1, z * d / 2 * (1 + recuo * t)) for t in ts]; O.malha([L, [(x, y, zz - z * .75) for x, y, zz in L]], lenho, [[(c, 0) for c in ac], [(c, .75) for c in ac]], .8, vira=s * z > 0)
    if cume: cumeeira(O, (0, y1 - .05, d / 2 * (1 + recuo) - .02), (0, y1 - .05, -d / 2 * (1 + recuo) + .02), cume[0], cume[1], borda)
    if enfeite:
        for z in (-1, 1): O.recorte([(-.26, .1), (-.1, -.04), (-.17, -.18), (0, -.34), (.17, -.18), (.1, -.04), (.26, .1), (.08, .17), (-.08, .17)], .06, lenho, mover(0, y1 - .42, z * (d / 2 * (1 + recuo) + .03), ry=0 if z > 0 else pi), 1.15)
    return f
def quatro_aguas(O, w, d, y0, y1, emp, mat="telha", borda="cume", lenho="lenho", parede=(0, 0), bico=.3, caibro=.28, cume=(.36, .3)):
    """irimoya: cumeeira ao longo de x, com w > d; emp: meia distância entre as empenas; parede: meia largura e meia fundura do corpo"""
    A, D = w / 2, d / 2; f = lambda r: y0 + (y1 - y0) * (.55 * r / D + .45 * (r / D) ** 2); k = lambda u: bico * abs(u) ** 5; q = lambda r: max(0, 1 - r / (D * .6)) ** 1.6; n = 12
    for z in (-1, 1): P = [[(u * max(emp + .28, A - r), f(r) + k(u) * q(r), z * (D - r)) for u in np.linspace(-1, 1, 23)] for r in np.linspace(0, D, n + 1)]; O.malha(P, mat, [[(p[0], i * D / n * 1.2) for p in l] for i, l in enumerate(P)], vira=z < 0)
    R = A - emp
    for s in (-1, 1):
        P = [[(s * (A - r), f(r) + k(u) * q(r), u * (D - r)) for u in np.linspace(-1, 1, 17)] for r in np.linspace(0, R, 7)]; O.malha(P, mat, [[(p[2], i * R / 6 * 1.2) for p in l] for i, l in enumerate(P)], vira=s > 0); yb = f(R) - .08; h = y1 - yb; b = D - R; O.recorte([(-b, 0), (b, 0), (b * .55, h * .42), (b * .25, h * .72), (0, h - .05), (-b * .25, h * .72), (-b * .55, h * .42)], .05, lenho, mover(s * (emp - .08), yb, 0, ry=s * pi / 2), .8)
        for t in (-1, 1):
            rs = np.linspace(R - .1, D, 6); [O.viga((s * (emp + .25), f(a) - .13, t * (D - a)), (s * (emp + .25), f(c) - .13, t * (D - c)), .06, .22, lenho, tom=.95) for a, c in zip(rs[:-1], rs[1:])]; O.tubo([(s * (A - r), f(r) + k(1) * q(r) + .04, t * (D - r)) for r in np.linspace(.05, R, 7)], .06, borda, 7)
        O.recorte([(-.22, .1), (-.09, -.04), (-.15, -.16), (0, -.3), (.15, -.16), (.09, -.04), (.22, .1)], .06, lenho, mover(s * (emp + .3), y1 - .35, 0, ry=s * pi / 2), 1.15); pw, pd = parede; e = [(s * A, y0, D), (s * A, y0, -D)][::s]; beiral(O, e[0], e[1], (-s * (A - pw), 0), .3, 0, lenho, passo=caibro, borda=borda, lift=k, mitra=(1, 1)); e = [(-s * A, y0, s * D), (s * A, y0, s * D)]; beiral(O, *e, (0, -s * (D - pd)), .3, 0, lenho, passo=caibro, borda=borda, lift=k, mitra=(1, 1))
        for t in (-1, 1): O.viga((s * (pw - .1), y0 - .02, t * (pd - .1)), (s * (A + .02), y0 + bico - .2, t * (D + .02)), .15, .18, lenho, "z", ponta="claro")
    cumeeira(O, (-emp - .22, y1 - .05, 0), (emp + .22, y1 - .05, 0), cume[0], cume[1], borda); return f
