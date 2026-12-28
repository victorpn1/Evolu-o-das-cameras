#!/usr/bin/env python3
"""Monta o index.html a partir de dados/ e src/. Uso: python3 construir.py"""
import json, pathlib, re
R = pathlib.Path(__file__).resolve().parent
rd = lambda p: (R / p).read_text(encoding="utf-8")

dados = json.loads(rd("dados/cameras.json"))          # valida o JSON
# Preços: câmbio (precos_base.json) + preços vistos (ancoras.json) + fatores calculados (fatores.json, gerado por ferramentas/calibrar.js)
precos = json.loads(rd("dados/precos_base.json"))
precos["ancoras"] = json.loads(rd("dados/ancoras.json"))
if (R / "dados/fatores.json").exists():
    _fj = json.loads(rd("dados/fatores.json"))
    precos["fatores"] = _fj["fatores"]
    if "prior" in _fj:  # fatores gerais (digital/filme), usados nos preços estimados das lentes
        precos["fatores"]["prior"] = _fj["prior"]
ids = {c["id"] for c in dados["cameras"]}
for a in precos["ancoras"]:
    assert a["id"] in ids, "âncora com id inexistente: " + a["id"]
    assert a["m"] in ("br", "jp", "us") and 0 < a["min"] <= a["max"], a
if (R / "dados/ajustes.json").exists():
    precos["ajustes"] = json.loads(rd("dados/ajustes.json"))
dados["precos"] = precos
# Ficha técnica estruturada (megapixels, foco, ISO, vídeo, estabilização, peso, preço de lançamento). Veja docs/FICHAS.md.
if (R / "dados/raridade.json").exists():    # gerado por ferramentas/raridade.py
    dados["raridade"] = json.loads(rd("dados/raridade.json"))
if (R / "dados/fichas.json").exists():
    dados["fichas"] = json.loads(rd("dados/fichas.json"))
    for _i in dados["fichas"]["fichas"]:
        assert _i in ids, "ficha com id inexistente: " + _i
# Lentes (dados/lentes/*.json, arquivos que começam com "_" são ignorados) e guia de lentes. Veja docs/LENTES-SCHEMA.md.
# LENTES_DIR e GUIA_LENTES permitem apontar para outros arquivos (testes).
import os, sys, importlib.util
_sp = importlib.util.spec_from_file_location("validar_lentes", R / "ferramentas/validar_lentes.py")
_vl = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(_vl)
_ld = pathlib.Path(os.environ.get("LENTES_DIR", "dados/lentes")); _ld = _ld if _ld.is_absolute() else R / _ld
_arq = sorted(p for p in _ld.glob("*.json") if not p.name.startswith("_")) if _ld.exists() else []
_lentes, _erros, _avisos = _vl.validar_todos([str(p) for p in _arq])
if _erros:
    print("\n".join("ERRO " + e for e in _erros[:40])); sys.exit("dados de lentes inválidos (python3 ferramentas/validar_lentes.py mostra tudo)")
dados["lentes"] = _lentes
_gl = pathlib.Path(os.environ.get("GUIA_LENTES", "dados/guia_lentes.json")); _gl = _gl if _gl.is_absolute() else R / _gl
if _gl.exists():
    dados["guia_lentes"] = json.loads(_gl.read_text(encoding="utf-8"))
# Uma página por câmera: cameras/<endereço>/ (ferramentas/paginas_cameras.py). O site usa DADOS.enderecos para os links.
_sp = importlib.util.spec_from_file_location("paginas_cameras", R / "ferramentas/paginas_cameras.py")
_pc = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(_pc)
for _c in dados["cameras"]: _c["b"] = _c.get("b") or "Canon"
dados["enderecos"] = _pc.enderecos(R, dados["cameras"])
blob = json.dumps(dados, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")

# ---------- Montagem em várias páginas ----------
# Cada aba vira uma página própria (lista/, lentes/, busca/…), todas com o mesmo código. O que é pesado e igual em todas
# fica em assets/ (baixado uma vez e reaproveitado pelo navegador): dados.js, base.js, site.js, site.css.
# O Fotografar (three.js + cenas + jogo) vai em assets/fotografar.js e só é baixado quando a pessoa abre a aba.
# Com --unico, gera o index.html antigo, tudo num arquivo só (bom para prévias fechadas, como Artifact).
import hashlib, shutil
UNICO = "--unico" in sys.argv
SITE = "https://victorpn1.github.io/Evolu-o-das-cameras/"
NC = len(dados["cameras"]); NM = len({c.get("b") for c in dados["cameras"] if c.get("b")})
PAGINAS = [  # aba, pasta, título, descrição
    ("tree", "", "Minha Câmera · compare câmeras, lentes e preços",
     f"Mapa interativo com a genealogia de {NC} câmeras de {NM} marcas, de 1901 a 2025: famílias, concorrentes, lentes, preços de usado no Brasil, Japão e EUA e busca da câmera ideal."),
    ("lst", "lista/", "Lista de câmeras",
     f"Lista ordenável das {NC} câmeras de {NM} marcas: ano, categoria, formato, nível, raridade e preço de usado. Compare até 6 lado a lado."),
    ("tl", "linha-do-tempo/", "Linha do tempo das câmeras",
     f"Linha do tempo de {NC} câmeras, de 1901 a 2025: veja o que cada marca lançou em cada época."),
    ("lens", "lentes/", "Lentes e adaptadores",
     "Catálogo de lentes, compatibilidade com cada câmera, adaptadores entre encaixes e guia de escolha de lente."),
    ("buy", "busca/", "Busca ideal: qual câmera comprar",
     "Responda algumas perguntas e veja as câmeras que combinam com o seu uso e o seu orçamento, com preço de usado no Brasil, Japão e EUA."),
    ("col", "colecao/", "Minha coleção de câmeras",
     "Marque as câmeras que você tem e acompanhe a sua coleção, com valor estimado e raridade."),
    ("wsh", "desejos/", "Lista de desejos de câmeras",
     "Guarde as câmeras que você quer comprar, com prioridade, preço estimado e link para compartilhar a lista."),
    ("jogo", "fotografar/", "Fotografar: teste uma câmera",
     "Escolha uma câmera e fotografe cenas simuladas, ajustando abertura, tempo e ISO como na câmera de verdade."),
    ("guide", "guia/", "Guia: categorias, formatos e encaixes",
     "Guia rápido das categorias de câmera, formatos de sensor e filme, encaixes de lente e níveis."),
]
JOGO = lambda n: n.startswith("13-") or n.startswith("14-")
html0 = rd("src/base.html")
js1 = rd("src/js/01-base1.js")
_js = sorted((R / "src/js").glob("*.js"))
js2 = "".join(rd("src/js/" + f.name) for f in _js if f.name != "01-base1.js" and (UNICO or not JOGO(f.name)))
jsjogo = "".join(rd("src/js/" + f.name) for f in _js if JOGO(f.name))
vendor = "".join(rd("src/vendor/" + f.name) for f in sorted((R / "src/vendor").glob("*.js"))) if (R / "src/vendor").exists() else ""
css = "".join(rd("src/css/" + f.name) for f in sorted((R / "src/css").glob("*.css")))
head = rd("src/head.html") if (R / "src/head.html").exists() else ""
pwa = rd("src/pwa-head.html").strip() if (R / "src/pwa-head.html").exists() else ""

def esc_attr(t): return t.replace("&", "&amp;").replace('"', "&quot;").replace("<", "&lt;")

def montar(aba, pasta, titulo, desc, assets):
    pre = "../" * pasta.count("/")
    html = html0.replace("@@RAIZ@@", SITE if UNICO else pre)
    if UNICO:
        trocas = (("<!--@@DADOS@@-->", "<script>const DADOS=" + blob + ";</script>"), ("/*@@JS1@@*/", js1),
                  ("/*@@VENDOR@@*/", vendor.replace("</script", "<\\/script")), ("/*@@JS2@@*/", js2), ("/*@@CSS@@*/", css))
    else:
        trocas = (("<!--@@DADOS@@-->", ""), ("/*@@JS1@@*/", ""), ("/*@@VENDOR@@*/", ""), ("/*@@JS2@@*/", ""), ("/*@@CSS@@*/", ""))
    for marca, texto in trocas:
        assert html.count(marca) == 1, marca
        html = html.replace(marca, texto)
    if not UNICO:  # tira os <script> vazios que guardavam o código e põe os arquivos de assets/
        html = re.sub(r"<script>\s*</script>", "", html)
        a = lambda k: pre + "assets/" + assets[k]
        # O site troca de pasta sem recarregar (pushState): fixa já aqui a raiz e os links relativos (Jogo, Créditos, Todas as câmeras), senão eles quebram ao mudar de aba
        html = html.replace("</body>", f'<script>window.RAIZ=new URL("{pre}"||"./",location.href).href;document.querySelectorAll(\'a[href]:not([href^="#"])\').forEach(a=>{{a.href=a.href}});window.FOTOGRAFAR_SRC=new URL("{a("fotografar.js")}",location.href).href</script>'
                            f'<script src="{a("dados.js")}"></script><script src="{a("base.js")}"></script><script src="{a("site.js")}"></script></body>', 1)
        html = html.replace("</head>", f'<link rel="stylesheet" href="{a("site.css")}"></head>', 1)
    t = titulo if aba == "tree" else titulo + " · Minha Câmera"
    html = re.sub(r"<title>.*?</title>", "<title>" + esc_attr(t) + "</title>", html, count=1)
    url = SITE + pasta
    h = head.replace("https://victorpn-ai.github.io/Evolu-o-das-cameras/", SITE)
    h = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1) + esc_attr(desc), h)
    h = re.sub(r'(<meta property="og:url" content=")[^"]*', lambda m: m.group(1) + url, h)
    if aba != "tree":
        h = re.sub(r'(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*', lambda m: m.group(1) + esc_attr(t), h)
        h = re.sub(r'(<meta (?:property="og:description"|name="twitter:description") content=")[^"]*', lambda m: m.group(1) + esc_attr(desc), h)
    h += f'<link rel="canonical" href="{url}">'
    if aba == "tree" and not UNICO:   # prova ao Google Search Console que o site é do Victor: não apagar
        h = '<meta name="google-site-verification" content="Lw0B6gUZGYB3WVkKzY9N-eWOtyoisGlYthYR4eaPjls">' + h
    if aba == "tree":   # nome do site nos dois idiomas, para o Google
        h += '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@type": "WebSite", "name": "Minha Câmera", "alternateName": "My Camera", "url": SITE}, ensure_ascii=False) + "</script>"
    pg = rd("src/paginas.js").replace("@@PAGINAS@@", json.dumps({p[0]: p[1] for p in PAGINAS})).replace("@@TITULOS@@", json.dumps({p[0]: p[2] for p in PAGINAS}, ensure_ascii=False))
    if not UNICO:  # no arquivo único as abas continuam no "#t=…"
        h = f'<script data-raiz="{pre}">{pg}</script>' + h
    html = html.replace("</head>", h + "</head>", 1)
    if pwa:
        html = html.replace("</head>", re.sub(r'(href=")(?!https?:)', r"\g<1>" + pre, pwa) + "</head>", 1)
    return html

assets = {}
if not UNICO:
    pasta_a = R / "assets"
    if pasta_a.exists(): shutil.rmtree(pasta_a)
    pasta_a.mkdir()
    for nome, txt in (("dados.js", "const DADOS=" + blob + ";"), ("base.js", js1), ("site.js", js2),
                      ("fotografar.js", vendor + "\n" + jsjogo), ("site.css", css),
                      ("camera.js", _pc.js_da_pagina(R)), ("camera.css", rd("src/css/fotos.css") + rd("src/camera/camera.css"))):
        (pasta_a / nome).write_text(txt, encoding="utf-8")
        assets[nome] = nome + "?v=" + hashlib.sha256(txt.encode("utf-8")).hexdigest()[:10]
paginas_geradas = []
for aba, pasta, titulo, desc in (PAGINAS[:1] if UNICO else PAGINAS):
    html = montar(aba, pasta, titulo, desc, assets)
    destino = R / pasta / "index.html"
    destino.parent.mkdir(parents=True, exist_ok=True)
    destino.write_text(html, encoding="utf-8")
    paginas_geradas.append((pasta, html))
paginas_cam = []
if not UNICO:
    if (R / "cameras").exists(): shutil.rmtree(R / "cameras")   # pasta toda gerada: câmera que saiu do catálogo some daqui
    _sp = importlib.util.spec_from_file_location("paginas_extras", R / "ferramentas/paginas_extras.py")   # kamera-mori/ e creditos/
    _px = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(_px)
    _P = _pc.Paginas(R, dados, dados["enderecos"], SITE, pwa)
    _js_sug = _px.js_sugerir(_P)   # formulário da página sugerir/; destino das sugestões em dados/sugestoes.json
    (R / "assets/sugerir.js").write_text(_js_sug, encoding="utf-8")
    assets["sugerir.js"] = "sugerir.js?v=" + hashlib.sha256(_js_sug.encode("utf-8")).hexdigest()[:10]
    for pasta, html in _px.todas(_P, assets) + _P.todas(assets):
        (R / pasta).mkdir(parents=True, exist_ok=True)
        (R / pasta / "index.html").write_text(html, encoding="utf-8")
        paginas_cam.append(pasta)
if not UNICO:
    (R / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "".join(f"<url><loc>{SITE}{p}</loc></url>\n" for p in [x[1] for x in PAGINAS] + paginas_cam) + "</urlset>\n", encoding="utf-8")
html = paginas_geradas[0][1]
if (R / "src/sw.js").exists():
    tudo = "".join(h for _, h in paginas_geradas) + "".join(assets.values())
    guardar = ["./" + p for p, _ in paginas_geradas] + ["./assets/" + assets[k] for k in ("dados.js", "base.js", "site.js", "site.css") if k in assets]
    (R / "sw.js").write_text(rd("src/sw.js").replace("@@VERSAO@@", hashlib.sha256(tudo.encode("utf-8")).hexdigest()[:12])
                             .replace('"@@PAGINAS@@"', ",".join(json.dumps(g) for g in guardar)), encoding="utf-8")
peso = sum(len(h.encode("utf-8")) for _, h in paginas_geradas[:1]) + sum((R / "assets" / k).stat().st_size for k in ("dados.js", "base.js", "site.js", "site.css")) if not UNICO else len(html.encode("utf-8"))
print(f"{len(paginas_geradas)} páginas e {len(paginas_cam) - len(_px.PASTAS) if not UNICO else 0} de câmeras; primeira visita sem o Fotografar: {peso} bytes;", len(dados["cameras"]), "câmeras;", len(dados["lentes"]), "lentes")
