"""Gera dados/raridade.json: nível de raridade (1 a 5) de cada câmera e lente do site.

Raridade = quão difícil é achar a peça à venda hoje (loja de usados, feira, anúncio), não o preço.
O cálculo automático usa três pistas: idade (sobraram menos), preço de usado (procura maior que a
oferta) e linha (profissional sai em menos unidades que entrada). As câmeras são ordenadas por essa
nota e divididas em fatias (40% comum, 28% incomum, 18% rara, 10% muito rara, 4% lendária).
Depois entram os AJUSTES feitos à mão (tiragem conhecida, edições curtas, câmeras ainda à venda nova).

Para mudar o nível de uma peça, ponha o id em AJUSTES (câmeras) ou AJUSTES_LENTES e rode:
    python3 ferramentas/raridade.py && python3 construir.py
"""
import json, math, re, pathlib

R = pathlib.Path(__file__).resolve().parent.parent

NIVEIS = [
    {"n": 1, "nome": "Comum", "cor": "#7c8794",
     "desc": "Fabricada aos milhões ou ainda à venda. Aparece em qualquer loja de usados."},
    {"n": 2, "nome": "Incomum", "cor": "#3f8f5a",
     "desc": "Fácil de achar procurando um pouco: anúncios toda semana, mas não em toda vitrine."},
    {"n": 3, "nome": "Rara", "cor": "#3b6fb6",
     "desc": "Tiragem menor ou poucas sobreviveram inteiras. Precisa garimpar ou esperar."},
    {"n": 4, "nome": "Muito rara", "cor": "#8a4fbf",
     "desc": "Poucas unidades à venda no mundo por vez. Colecionadores disputam."},
    {"n": 5, "nome": "Lendária", "cor": "#c08a1e",
     "desc": "Peça de museu: tiragem de centenas ou poucos milhares. Achar uma é história para contar."},
]

# Ajustes à mão: id da câmera → nível. Motivo no comentário.
AJUSTES = {
    # Lendárias: tiragem minúscula
    "urleica": 5,    # protótipo, 2 ou 3 unidades
    "hansa": 5,      # primeira Canon de série, poucas centenas
    "nik1": 5,       # Nikon I, cerca de 750 feitas
    "h1600f": 5,     # primeira Hasselblad, cerca de 3 mil
    "dcs100": 5,     # primeira DSLR à venda, cerca de mil
    "niks3": 4, "niksp": 4, "niks": 4,  # telemétricas Nikon de tiragem curta
    "leica1": 4, "rfx0": 4, "contax1": 4, "exakta": 4, "h1000f": 4, "leica2": 4,
    "nd810a": 4,     # versão astro da D810, feita sob encomenda
    "h6d": 4, "leicas2": 4,
    "h500cm": 3, "h503cw": 3, "h4d": 3, "h5d": 3, "p645d": 3, "p645z": 3, "mam7": 3, "mam7ii": 3,
    "p67": 3, "p67ii": 3, "c645": 3,
    # Fabricadas em grande número: descem
    "contax2": 3, "rfauto": 3, "niks2": 3, "leicam3": 3, "leicam2": 3, "h500c": 3, "r28f": 3,
    "h500el": 3, "leicam4": 3, "canonivsb": 3, "nf": 3, "c7": 3, "c7s": 3, "penf": 3, "rz67": 3,
    "leicam6": 3, "retina1": 3, "leica3f": 3,
    "brownie2": 2, "vpk": 2, "argusc3": 1, "spotmatic": 1, "land95": 2,
    "nf2": 2, "nf3": 2, "nfm2": 2, "a1": 2, "f1": 2, "nf1": 2, "nf4": 2, "nf5": 2, "ql17": 2,
    "ft": 2, "p": 2, "canonvt": 2, "rb67": 2, "rb67p": 2, "gw690": 2, "sq": 2, "om4": 2,
    # Câmeras incluídas com os modelos 3D prontos (23/12/2026)
    "4000d": 1, "ql19": 2, "x300": 1, "ph2": 2, "spotf": 2, "mamc330": 3, "yt4": 3, "kiev60": 3, "holga120": 1,
    # Mitsuca: poucos anúncios por modelo, quase só no Brasil
    **dict.fromkeys(("mtergo", "mtninja", "mtbigboy", "mtmega1", "mtmd90", "mtbf800", "mtm25", "mtds5028"), 2),
    # Pioneiras digitais que quase ninguém guardou
    "dscf1": 2, "fs1pro": 2,
}

# Câmeras recentes (2016 em diante) ainda aparecem bastante: no máximo "Incomum",
# exceto médio formato digital e Leica, que vendem pouco.
def teto_recente(c, n):
    if c["y"] >= 2016 and n > 2 and not re.search(r"médio formato", c["t"]) and c["b"] not in ("Leica", "Hasselblad"):
        return 2
    if c["y"] >= 2016 and n > 3:
        return 3
    return n

def faixa(txt):
    m = re.search(r"(\d+)\D+(\d+)", str(txt or "").replace(".", ""))
    return (int(m.group(1)), int(m.group(2))) if m else None

def nota_camera(c):
    f, y = faixa(c.get("usd")), c["y"]
    idade = 2.6 if y < 1940 else 2 if y < 1955 else 1.4 if y < 1970 else .8 if y < 1985 else .4 if y < 2000 else 0
    preco = max(0, math.log10(math.sqrt(f[0] * f[1]) / 60)) * 1.1 if f else (1.2 if y < 1960 else .6)
    linha = {"E": -.5, "I": 0, "P": .35}.get(c.get("tr"), 0)
    return idade + preco + linha

# Lentes: quase todas são de série. Faixas fixas pela nota, sem fatiar.
AJUSTES_LENTES = {
    "kmz-industar-22-50-f35-m39": 1, "kmz-jupiter-8-50-f2-m39": 1,  # soviéticas fabricadas aos milhões
    "pentax-67-takumar-6x7-105-f24": 2,
    "leica-elmar-50-f35-m39": 3,
}
def nivel_lente(l):
    p = l.get("preco", {}).get("usd"); y = l.get("ano") or 2000
    nota = (max(0, math.log10(math.sqrt(p[0] * p[1]) / 60)) * 1.1 if p else 0) \
        + (1.6 if y < 1950 else 1 if y < 1970 else .5 if y < 1990 else 0)
    n = 1 if nota < .9 else 2 if nota < 1.5 else 3
    # médio formato e a Contax com autofoco venderam pouco: nunca são "comuns"
    return max(n, 2) if "médio formato" in l.get("cobertura", "") or l["encaixe"] in ("Contax G", "Contax N") else n

def main():
    cams = json.loads((R / "dados/cameras.json").read_text(encoding="utf-8"))["cameras"]
    # as que ficam só no site (so_site, nível à mão) não entram nas fatias, para não mudar o nível das outras no jogo
    ordem = sorted((c for c in cams if not c.get("so_site")), key=lambda c: -nota_camera(c))
    fatias = [.04, .14, .32, .60]
    nivel = {}
    for i, c in enumerate(ordem):
        q = i / len(ordem)
        n = 5 if q < fatias[0] else 4 if q < fatias[1] else 3 if q < fatias[2] else 2 if q < fatias[3] else 1
        nivel[c["id"]] = teto_recente(c, n)
    todos = {c["id"] for c in cams}
    nivel.update({k: v for k, v in AJUSTES.items() if k in todos})
    lentes = {}
    for arq in sorted((R / "dados/lentes").glob("*.json")):
        if arq.name.startswith("_"): continue
        for l in json.loads(arq.read_text(encoding="utf-8")):
            lentes[l["id"]] = AJUSTES_LENTES.get(l["id"], nivel_lente(l))
    saida = {"niveis": NIVEIS,
             "cameras": {c["id"]: nivel[c["id"]] for c in cams},
             "lentes": lentes}
    (R / "dados/raridade.json").write_text(json.dumps(saida, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    from collections import Counter
    print("câmeras:", sorted(Counter(saida["cameras"].values()).items()))
    print("lentes:", sorted(Counter(lentes.values()).items()))

if __name__ == "__main__":
    main()
