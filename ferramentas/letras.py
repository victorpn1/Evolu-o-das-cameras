"""Gera jogo/letras/{caneta,pincel}.woff2 só com os caracteres usados no jogo.

Uso, na raiz do repositório: python3 ferramentas/letras.py PASTA
PASTA tem os originais do Google Fonts (licença OFL): KleeOne-SemiBold.ttf e YuseiMagic-Regular.ttf, de
https://github.com/google/fonts/tree/main/ofl/kleeone e .../ofl/yuseimagic. Precisa de: pip install fonttools brotli.
"""
import pathlib
import sys

from fontTools import subset

RAIZ = pathlib.Path(__file__).resolve().parent.parent
usados = {chr(c) for c in [*range(0x20, 0x7F), *range(0xA0, 0x100), *range(0x3000, 0x3100), 0x2013, 0x2014, 0x2019, 0x201C, 0x201D, 0x2022, 0x2026, 0x2192, 0xFFE5]}
for arq in [*(RAIZ / "jogo").glob("*.js"), *(RAIZ / "jogo" / "passeios").glob("*.js")]:
    usados |= {c for c in arq.read_text(encoding="utf8") if "\u3400" <= c <= "\u9fff" or "\uff00" <= c <= "\uffef"}
for origem, destino in [("KleeOne-SemiBold.ttf", "caneta"), ("YuseiMagic-Regular.ttf", "pincel")]:
    op = subset.Options(flavor="woff2", layout_features=["kern", "palt", "liga"], notdef_outline=True)
    fonte = subset.load_font(str(pathlib.Path(sys.argv[1]) / origem), op)
    s = subset.Subsetter(op)
    s.populate(text="".join(sorted(usados)))
    s.subset(fonte)
    saida = RAIZ / "jogo" / "letras" / f"{destino}.woff2"
    subset.save_font(fonte, str(saida), op)
    print(saida.name, saida.stat().st_size // 1024, "KB,", len(usados), "caracteres")
