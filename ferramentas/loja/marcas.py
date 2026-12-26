# As marcas de uso da loja do Mori-san, em uma figura só, feita aqui (nada baixado). Quem usa: jogo/materiais-loja.js.
#   vermelho: riscos finos, no sentido do comprido (metal escovado, madeira passada, plástico raspado)
#   verde:    encardido, manchas largas e macias
#   azul:     o que fica no vidro: dedos, passadas de pano e poeira
# Uso: python3 ferramentas/loja/marcas.py   ->  jogo/texturas/loja/marcas.webp
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
N = 1024; r = np.random.default_rng(1974)
SAIDA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../jogo/texturas/loja/marcas.webp")

def ruido(oitavas, x0=1, y0=1, queda=.55):  # ruído que emenda nas quatro bordas
    f = np.fft.rfft2(r.standard_normal((N, N))); fy = np.fft.fftfreq(N)[:, None] * N / y0; fx = np.fft.rfftfreq(N)[None] * N / x0
    q = np.hypot(fx, fy); a = np.fft.irfft2(f * np.where(q > 0, np.maximum(q, .7) ** (-1 / queda) * (q < oitavas), 0), (N, N)); return a / a.std()
def desenho(faz, esc=2):  # desenha nove vezes, para o que passa da borda entrar do outro lado
    im = Image.new("L", (N * esc, N * esc)); d = ImageDraw.Draw(im); lista = []; faz(lambda pts, cor, larg: lista.append((pts, cor, larg)))
    for pts, cor, larg in lista:
        p = np.asarray(pts, "f8") * esc; lo, hi = p.min(0), p.max(0)
        for ox in (-1, 0, 1):
            for oy in (-1, 0, 1):
                o = np.array([ox, oy]) * N * esc
                if (hi + o < 0).any() or (lo + o > N * esc).any(): continue
                d.line([tuple(q) for q in p + o], fill=int(cor), width=max(1, round(larg * esc)), joint="curve")
    return np.asarray(im.resize((N, N), Image.LANCZOS)).astype("f4")

# riscos: escovado de base, mais uns 260 riscos soltos
escovado = np.fft.irfft2(np.fft.rfft2(r.standard_normal((N, N))) * np.exp(-(np.fft.rfftfreq(N)[None] * N / 14) ** 2) * (np.abs(np.fft.fftfreq(N))[:, None] * N > 6), (N, N)); escovado /= escovado.std()
def riscos(poe):
    for _ in range(260):
        x, y, a, l = r.uniform(0, N), r.uniform(0, N), r.normal(0, .5) if r.random() < .7 else r.uniform(0, 6.3), r.exponential(60) + 8; k = r.normal(0, .25)
        t = np.linspace(0, 1, 7); poe(np.c_[x + np.cos(a + k * t) * l * t, y + np.sin(a + k * t) * l * t], r.uniform(60, 255), r.choice([.6, .8, 1.3], p=[.6, .3, .1]))
R = 128 + escovado * 13 + desenho(riscos) * .42 - 6

# encardido
G = 128 + ruido(60, queda=.62) * 34 + ruido(400, queda=.9) * 7

# vidro: pontas de dedo com as linhas da pele, arrastões, passadas de pano e pó. 1024 pontos cobrem 70 cm: um dedo tem uns 24.
def dedos(poe):
    for _ in range(26):  # uma mão de cada vez: dois a quatro dedos, lado a lado
        x, y, a, forte = r.uniform(0, N), r.uniform(0, N), r.normal(-.2, .5), r.uniform(.35, 1)
        for i in range(r.integers(2, 5)):
            cx, cy = x + np.cos(a) * i * 30 + r.normal(0, 3), y + np.sin(a) * i * 30 - [0, 11, 8, -9][i] + r.normal(0, 2); g = a + r.normal(0, .15); w, h = r.uniform(9, 12), r.uniform(13, 17)
            for k in np.arange(1.5, 13, 2.1):
                t = np.linspace(0, 2 * np.pi, 22); e = k / 12.6; px, py = np.cos(t) * w * e, np.sin(t) * h * e + (1 - e) * 3; m = r.uniform(.3, 1)
                poe(np.c_[cx + px * np.cos(g) - py * np.sin(g), cy + px * np.sin(g) + py * np.cos(g)], 235 * forte * m, 1.05)
            if r.random() < .16:  # escorregou: linhas finas que vão sumindo
                dx, dy = r.normal(0, 20), r.uniform(24, 90)
                for k in np.arange(-7, 7.1, 2): t = r.uniform(.4, 1); poe([[cx + k, cy + 4], [cx + k + dx * t * .5, cy + dy * t * .5]], 110 * forte, 1.1); poe([[cx + k + dx * t * .5, cy + dy * t * .5], [cx + k + dx * t, cy + dy * t]], 50 * forte, .9)
def pano(poe):
    for _ in range(11):
        cx, cy, R0, a0 = r.uniform(0, N), r.uniform(0, N), r.uniform(120, 330), r.uniform(0, 6.3)
        for k in range(26): t = np.linspace(a0, a0 + r.uniform(.6, 1.6), 16); q = R0 + k * 3.1; poe(np.c_[cx + np.cos(t) * q, cy + np.sin(t) * q * .7], r.uniform(8, 60), 1)
def po(poe):
    for _ in range(2600): x, y = r.uniform(0, N, 2); poe([[x, y], [x + .6, y + .3]], r.uniform(50, 200), r.choice([.7, 1.1, 1.8], p=[.7, .25, .05]))
nuvem = np.clip(ruido(40) * .5 + .45, 0, 1.4)
B = 10 + desenho(dedos) * .85 + desenho(pano) * .55 * nuvem + desenho(po) * .5 + nuvem * 16
im = Image.fromarray(np.dstack([R, G, B]).clip(0, 255).astype("u1")); os.makedirs(os.path.dirname(SAIDA), exist_ok=True); im.save(SAIDA, quality=78, method=6)
print("médias", [round(float(c.clip(0, 255).mean()) / 255, 3) for c in (R, G, B)], os.path.getsize(SAIDA) // 1024, "KB")
if __name__ == "__main__" and os.environ.get("VER"): Image.fromarray(np.hstack([c.clip(0, 255).astype("u1") for c in (R, G, B)])).save(os.environ["VER"])
