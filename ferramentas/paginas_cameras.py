"""Gera as páginas de cada câmera (cameras/<endereço>/index.html) e o índice (cameras/index.html).
Chamado pelo construir.py. As páginas são HTML pronto: o texto, a ficha e os preços já vêm escritos (bom para o Google e
para abrir rápido), sem baixar o mapa inteiro. O visual está em src/camera/camera.css e os botões em src/camera/camera.js.

As regras de categoria, formato, encaixe e preço repetem as do site (01-base1.js, 02-v2a.js e 06-precos.js). As tabelas são
lidas direto desses arquivos; as funções estão reescritas aqui. Se mudar uma regra lá, mude aqui também e rode
`NODE_PATH=$(npm root -g) node ferramentas/conferir_paginas.js`, que compara as páginas com o site câmera por câmera."""
import html as _html, json, math, re, unicodedata
from urllib.parse import quote

SRC = "src/camera/"
FORMATOS = [(r"nstant", "Instantâneo"), (r"Filme (110|126|127|APS|disco|620)", "Outros filmes"), (r"Micro 4/3|Four Thirds", "Micro 4/3"),
            (r"m[eé]dio formato", "Médio formato"), (r"35mm", "35mm"), (r"full frame", "Full frame"), (r"APS-H", "APS-H"), (r"APS-C", "APS-C"),
            (r"1,5", "1,5″"), (r"CMOS 1″", "1″"), (r"2/3″", "2/3″"), (r"1/2[.,]7|1/3″", "≤1/2,7″"), (r"1/1[.,]7", "1/1,7″"), (r"1/2[.,]3", "1/2,3″")]
CATEGORIAS = [(r"^Instant", 7), (r"TLR|^Caixa|^Fole|^Clássica", 0), (r"^Telem", 1), (r"^Compacta (telem|AF|de filme)", 2), (r"DSLR", 4), (r"SLR", 3), (r"Mirror", 5)]
CAT_UM = ["Câmera clássica", "Telemétrica", "Compacta de filme", "SLR de filme", "DSLR", "Mirrorless", "Compacta digital", "Instantânea"]
NIVEL = {"E": "Entrada", "I": "Intermediária", "P": "Profissional"}
MERCADOS = [("br", "Brasil", "R$"), ("jp", "Japão", "¥"), ("us", "EUA", "US$")]
DESENHO = {0: "cm-box", 1: "cm-rf", 2: "cm-cmp", 3: "cm-slr", 4: "cm-dslr", 5: "cm-mir", 6: "cm-cmp", 7: "cm-box"}
IMPN = 1.45   # o mesmo de 16-ficha.js

esc = lambda s: _html.escape(str(s), quote=True)
arred = lambda v: math.floor(v + .5)                       # igual ao Math.round do navegador
mil = lambda v: f"{arred(v):,}".replace(",", ".")
def norm(s): return "".join(c for c in unicodedata.normalize("NFD", str(s)) if not "\u0300" <= c <= "\u036f").lower()
def slug(s): return re.sub(r"[^a-z0-9]+", "-", norm(s)).strip("-")
def dec(v): return (str(int(v)) if float(v).is_integer() else str(round(v, 1))).replace(".", ",")
def nome(c): return c["n"] if c["b"] == "URSS" or c["n"].lower().startswith(c["b"].lower()) else c["b"] + " " + c["n"]


def enderecos(R, cameras):
    """Endereço de cada câmera, guardado em dados/enderecos.json. Um endereço publicado não muda, mesmo que o nome seja
    corrigido depois: assim os links compartilhados e o Google continuam valendo. Câmera nova entra sozinha."""
    arq = R / "dados/enderecos.json"
    end = json.loads(arq.read_text(encoding="utf-8")) if arq.exists() else {}
    antes = dict(end); usados = set(end.values())
    for c in cameras:
        if c["id"] in end: continue
        base = slug(nome(c)); s = base
        if s in usados: s = f"{base}-{c['y']}"
        if s in usados: s = f"{base}-{c['id']}"
        assert s and s not in usados, "endereço repetido: " + s
        end[c["id"]] = s; usados.add(s)
    if end != antes:
        arq.write_text(json.dumps(end, ensure_ascii=False, indent=0) + "\n", encoding="utf-8")
    return {c["id"]: end[c["id"]] for c in cameras}


def _tabela(js, nome_):   # tabelas que já são JSON dentro do JS: const NOME=[…]; ou {…};
    m = re.search(r"const " + nome_ + r"=([\[{].*?[\]}]);", js)
    assert m, "tabela não encontrada no JS: " + nome_
    return json.loads(m.group(1))


class Paginas:
    def __init__(self, R, dados, fim, site, pwa):
        self.R, self.D, self.fim, self.SITE, self.pwa = R, dados, fim, site, pwa
        ler = lambda p: (R / p).read_text(encoding="utf-8")
        b1, v2 = ler("src/js/01-base1.js"), ler("src/js/02-v2a.js")
        self.CAT = _tabela(b1, "CAT")
        self.COR = {(a or b): cor for a, b, cor in re.findall(r'(?:"([^"]+)"|(\w+)):"(#\w+)"', re.search(r"const BR=\{(.*?)\};", b1).group(1))}
        self.FL = {x[0]: x for x in _tabela(v2, "FL")}
        base = ler("src/base.html")
        self.desenhos = {k: re.search(r'<symbol id="' + k + r'"[^>]*>(.*?)</symbol>', base).group(1) for k in set(DESENHO.values())}
        self.cambio = dados["precos"]["cambio"]
        self.FX = {"us": 1, "br": self.cambio["BRL"], "jp": self.cambio["JPY"]}
        self.anc = {}
        for a in dados["precos"]["ancoras"]: self.anc.setdefault((a["id"], a["m"]), []).append(a)
        self.fichas = dados.get("fichas", {}).get("fichas", {})
        self.rar = dados.get("raridade", {"niveis": [], "cameras": {}})
        self.C = [self._cam(c) for c in dados["cameras"]]
        self.B = {c["id"]: c for c in self.C}
        self.rivais, self.filhas = {}, {}
        for p in dados["rivais"]:
            a, b = p.split(":"); self.rivais.setdefault(a, []).append(b); self.rivais.setdefault(b, []).append(a)
        for c in self.C:
            if c.get("p"): self.filhas.setdefault(c["p"], []).append(c["id"])

    # ---------- regras do site ----------
    def _cam(self, c):
        c = dict(c); c["b"] = c.get("b") or "Canon"; c["tr"] = c.get("tr") or "I"
        c["l"] = next((n for r, n in CATEGORIAS if re.search(r, c["t"])), 6)
        c["fm"] = next((n for r, n in FORMATOS if re.search(r, c["s"])), "1/1,8″")
        c["fixa"] = bool(re.match(r"Zoom|Lente", c["m"])); m = c["m"]
        c["mts"] = ["Lente fixa"] if c["fixa"] else ["Canon EF", "Canon EF-S"] if m == "Canon EF / EF-S" else \
            ["Canon RF", "Canon RF-S"] if m == "Canon RF-S / RF" else ["M39 (rosca)" if m == "Rosca M39" else m]
        c["rr"] = self.rar["cameras"].get(c["id"], 1); c["nome"] = nome(c); c["url"] = self.fim[c["id"]] + "/"
        return c

    def seg(self, c):
        l, y = c["l"], c["y"]
        if c["fm"] == "Médio formato": return "mf"
        if l == 7: return "inst"
        if l == 0: return "cl"
        if c["b"] == "Leica" and l < 4: return "leica"
        if l < 4: return {1: "tele", 2: "cf", 3: "slr"}[l]
        if l == 4: return "dslr1" if y < 2012 else "dslr2"
        if l == 5: return "mir1" if y < 2016 else "mir2"
        return "cd1" if y < 2012 else "cd2"

    def preco(self, c, k):
        a = self.anc.get((c["id"], k))
        if a: return {"lo": min(x["min"] for x in a), "hi": max(x["max"] for x in a), "visto": a[0]}
        v = [int(x.replace(".", "")) for x in re.findall(r"\d[\d.]*", str(c["usd"]))]
        if not v: return None
        f = self.D["precos"].get("fatores", {}).get(self.seg(c), {}).get(k); f = 1 if f is None else f
        def rnd(v):
            s = (500 if v < 1e4 else 1000 if v < 1e5 else 5000) if k == "jp" else (5 if v < 100 else 10 if v < 1000 else 50) if k == "us" else (10 if v < 1000 else 50 if v < 5000 else 100)
            return max(s, arred(v / s) * s)
        return {"lo": rnd(v[0] * self.FX[k] * f), "hi": rnd(v[-1] * self.FX[k] * f), "visto": None}

    def faixa(self, c, k):
        r = self.preco(c, k)
        if not r: return "—"
        s = next(m[2] for m in MERCADOS if m[0] == k) + " " + mil(r["lo"])
        return s if r["lo"] == r["hi"] else s + " a " + mil(r["hi"])

    # ---------- pedaços da página ----------
    def desenho(self, c):
        k = "cm-tlr" if "TLR" in c["t"] else "cm-fold" if c["t"].startswith("Fole") else DESENHO[c["l"]]
        k = k if k in self.desenhos else DESENHO[c["l"]]
        return f'<svg class="des" viewBox="0 0 96 64" aria-hidden="true">{self.desenhos[k]}</svg>'

    def cartao(self, c, pre, extra=""):
        return (f'<a class="cc" href="{pre}{c["url"]}" style="--b:{self.COR.get(c["b"], "#64748b")}"><small>{esc(extra or c["b"])} · {c["y"]}</small>'
                f'<b>{esc(c["n"])}</b><span>{esc(CAT_UM[c["l"]])} · {esc(c["fm"])}</span></a>')

    def precos(self, c):
        o = ""
        for k, n, _ in MERCADOS:
            r = self.preco(c, k)
            if not r: o += f'<div class="px"><h3>{n}</h3><p class="v">sem estimativa</p></div>'; continue
            eq = ""
            if k != "br":
                m = (r["lo"] + r["hi"]) / 2 / self.FX[k] * self.FX["br"]
                eq = f'<p class="sub">≈ R$ {mil(arred(m / 10) * 10 if m < 1000 else arred(m / 50) * 50)}, sem frete e imposto</p>'
            if r["visto"]:
                a = r["visto"]; f = esc(a["fonte"])
                if str(a.get("url", "")).startswith("https://"): f = f'<a href="{esc(a["url"])}" target="_blank" rel="noopener noreferrer">{f}</a>'
                sel = f'<span class="vb ok">✓ visto</span>'; src = f'<p class="sub">{f}, {esc(a["data"])}{" · " + esc(a["obs"]) if a.get("obs") else ""}</p>'
            else: sel, src = '<span class="vb es">≈ estimado</span>', ""
            o += f'<div class="px"><h3>{n}</h3><p class="v" data-px="{k}">{self.faixa(c, k)}</p>{sel}{eq}{src}</div>'
        return o

    def anuncios(self, c):
        q = c["nome"]; e = quote(q, safe=""); g = lambda x: "https://www.google.com/search?q=" + quote(q + " " + x, safe="")
        G = [("Brasil", [("OLX", "https://www.olx.com.br/brasil?q=" + e), ("Enjoei", "https://www.enjoei.com.br/s?q=" + e), ("Mercado Livre", "https://lista.mercadolivre.com.br/" + slug(q))]),
             ("Japão", [("Mercari", "https://jp.mercari.com/search?keyword=" + e), ("Map Camera", g("site:mapcamera.com"))]),
             ("EUA", [("eBay vendidos", "https://www.ebay.com/sch/i.html?_nkw=" + e + "&LH_Sold=1&LH_Complete=1"), ("MPB", g("site:mpb.com")), ("KEH", g("site:keh.com"))])]
        return "".join(f'<p><b>{n}</b> ' + " ".join(f'<a class="lnk" href="{esc(u)}" target="_blank" rel="noopener noreferrer">{t} ↗</a>' for t, u in l) + "</p>" for n, l in G)

    def linhas(self, c):
        D = self.D; L = [("Marca", c["b"]), ("Ano", c["y"]), ("Tipo", c["t"]), ("Família", D["familias"][c["fam"]][0]), ("Nível", NIVEL[c["tr"]]),
                         ("Encaixe", " + ".join(c["mts"]) + (" (não removível)" if c["fixa"] else ""))]
        if c["fixa"]: L.append(("Objetiva", c["m"]))
        L.append(("Sensor / filme", c["s"]))
        f = self.fichas.get(c["id"])
        if not f and c["f"] != "—": L.append(("Disparo", c["f"]))
        if c["o"] not in ("—", c["n"], c["nome"]): L.append(("Outros nomes", c["o"]))
        if f:
            nv = f["msrp"] * self.FX["br"] * IMPN if f.get("msrp") else None
            L += [("Resolução", dec(f["mp"]) + " MP"), ("Foco automático", f["af"]), ("ISO nativo", f["iso"]), ("Vídeo", f["vid"]),
                  ("Estabilização no corpo", f"Sim, até {dec(f['ibis'])} stops" if f["ibis"] > 0 else "Não (só na lente)"),
                  ("Rajada", "—" if f["fps"] == "—" else re.sub(r"^([\d,]+)", r"\1 fps", str(f["fps"]))), ("Peso", mil(f["g"]) + " g (com bateria)"),
                  ("Vedação", {True: "Sim", False: "Não"}.get(f.get("ved"), "—"))]
            if f.get("msrp"): L.append(("Preço de lançamento", f"US$ {mil(f['msrp'])} (corpo, EUA)"))
            if nv: L.append(("Nova no Brasil", f"≈ R$ {mil(arred(nv / 50) * 50 if nv >= 1000 else arred(nv / 10) * 10)} (estimado)"))
        return "".join(f"<div><dt>{a}</dt><dd>{esc(b)}</dd></div>" for a, b in L)

    def fonte_ficha(self, c):
        f = self.fichas.get(c["id"]); o = []
        if f:
            if str(f.get("src", "")).startswith("https://"):
                o.append(f'Ficha conferida em <a href="{esc(f["src"])}" target="_blank" rel="noopener noreferrer">{esc(re.sub(r"^www[.]", "", f["src"].split("/")[2]))} ↗</a>.')
            else: o.append("Câmera recente: dados técnicos ainda a conferir." if f.get("ac") else "Dados técnicos do fabricante no lançamento.")
        o.append("Ano conferido em: " + esc(self.D["fontes"][c["vs"]]) + "." if c.get("vs") else "O ano ainda não foi conferido em fonte.")
        if c["id"] in self.D["aconferir"]: o.append(esc(self.D["aconferir"][c["id"]]))
        return " ".join(o)

    def comparacao(self, c):
        riv = [self.B[i] for i in self.rivais.get(c["id"], [])][:4]
        if not riv: return ""
        cs = [c] + riv; mp = lambda x: dec(self.fichas[x["id"]]["mp"]) + " MP" if x["id"] in self.fichas else "—"
        R = [("Ano", lambda x: x["y"]), ("Categoria", lambda x: CAT_UM[x["l"]]), ("Formato", lambda x: x["fm"]), ("Nível", lambda x: NIVEL[x["tr"]]), ("Encaixe", lambda x: " + ".join(x["mts"])),
             ("Usada no Brasil", lambda x: self.faixa(x, "br"))]
        if any(x["id"] in self.fichas for x in cs): R.insert(3, ("Resolução", mp))
        hd = f'<th scope="col">{esc(c["nome"])}</th>' + "".join(f'<th scope="col"><a href="../{x["url"]}">{esc(x["nome"])}</a></th>' for x in riv)
        bd = "".join(f'<tr><th scope="row">{t}</th>' + "".join(f"<td>{esc(f(x))}</td>" for x in cs) + "</tr>" for t, f in R)
        return (f'<section><h2>{"Concorrente" if len(riv) == 1 else "Concorrentes"} da época</h2><div class="rol" tabindex="0" role="region" aria-label="Tabela de comparação, role para o lado"><table><thead><tr><td></td>{hd}</tr></thead><tbody>{bd}</tbody></table></div>'
                f'<p><a class="btn" href="../../#c={",".join(x["id"] for x in cs)}">Abrir no comparador</a></p></section>')

    def familia(self, c):
        ant = [self.B[c["p"]]] if c.get("p") in self.B else []; dep = [self.B[i] for i in self.filhas.get(c["id"], [])]
        if not ant and not dep: return ""
        return (f'<section><h2>De onde veio e o que veio depois</h2><div class="cg">' + "".join(self.cartao(x, "../", "Antes") for x in ant)
                + "".join(self.cartao(x, "../", "Depois") for x in dep) + "</div></section>")

    def lentes(self, c):
        if c["fixa"]: return ""
        grande = c["fm"] in ("35mm", "Full frame", "APS-H")
        L = [l for l in self.D["lentes"] if l["encaixe"] in c["mts"] and not (grande and l["cobertura"] == "APS-C")]
        if not L: return ""
        L.sort(key=lambda l: (l["focal_min"], l["focal_max"])); n = 12
        ab = lambda v: "f/" + dec(v)
        it = "".join(f'<li><a href="../../lentes/#l={l["id"]}"><b>{esc(l["nome"])}</b></a> <span class="sub">{"foco manual" if l["foco"] == "manual" else "foco automático"}{", " + mil(l["peso_g"]) + " g" if l.get("peso_g") else ""}</span></li>' for l in L[:n])
        return (f'<section><h2>Lentes do encaixe {esc(" e ".join(c["mts"]))}</h2><ul class="ll">{it}</ul><p class="sub">Lentes do catálogo com o mesmo encaixe{f" (mostrando {n} de {len(L)})" if len(L) > n else ""}. '
                f'Em câmeras antigas, confira se o foco automático e o controle de abertura funcionam com a lente escolhida.</p><p><a class="btn" href="../../lentes/">Ver o catálogo de lentes</a></p></section>')

    def vizinhas(self, c):
        ja = {c["id"], c.get("p"), *self.filhas.get(c["id"], []), *self.rivais.get(c["id"], [])[:4]}
        v = sorted((x for x in self.C if x["b"] == c["b"] and x["id"] not in ja), key=lambda x: (x["l"] != c["l"], abs(x["y"] - c["y"]), x["y"], x["n"]))[:6]
        if not v: return ""
        return f'<section><h2>Outras {"câmeras soviéticas" if c["b"] == "URSS" else esc(c["b"])} parecidas</h2><div class="cg">{"".join(self.cartao(x, "../") for x in v)}</div></section>'

    # ---------- página inteira ----------
    def moldura(self, pasta, titulo, desc, corpo, assets, extra=""):
        pre = "../" * pasta.count("/"); url = self.SITE + pasta; t = titulo + " · Minha Câmera"
        pwa = re.sub(r'(href=")(?!https?:)', r"\g<1>" + pre, self.pwa)
        nav = "".join(f'<a href="{pre}{u}"{" aria-current=page" if u == pasta else ""}>{n}</a>' for u, n in
                      [("", "Mapa"), ("cameras/", "Câmeras"), ("lista/", "Lista"), ("lentes/", "Lentes"), ("busca/", "Busca ideal"), ("colecao/", "Minha coleção"), ("desejos/", "Desejos"), ("kamera-mori/", "Jogo"), ("sugerir/", "Sugerir")])
        m = (self.R / (SRC + "pagina.html")).read_text(encoding="utf-8")
        for k, v in {"PRE": pre, "TITULO": esc(t), "DESC": esc(desc), "URL": url, "SITE": self.SITE, "NAV": nav, "BARRA": self.barra(pre, pasta), "CSS": assets["camera.css"], "JS": assets["camera.js"],
                     "PWA": pwa, "EXTRA": extra, "CORPO": corpo}.items():   # CORPO por último: o texto das câmeras não passa pelas trocas
            m = m.replace("@@" + k + "@@", v)
        return m

    def barra(self, pre, pasta):
        """Barra de baixo no celular, igual à das abas do site: os ícones vêm de src/base.html, para não haver dois desenhos."""
        base = (self.R / "src/base.html").read_text(encoding="utf-8"); nav = base[base.index('<nav class="tabs"'):]; nav = nav[:nav.index("</nav>")]
        ico = dict(re.findall(r'data-tab="(\w+)"[^>]*>(<svg.*?</svg>)', nav)); ico.update(re.findall(r'<a class="tab sec" href="@@RAIZ@@([\w-]+)/">(<svg.*?</svg>)', nav))
        ico["cameras"] = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="6.5" width="19" height="13" rx="2.5"/><circle cx="12" cy="13" r="4"/><path d="M8 6.5l1.4-2.5h5.2L16 6.5"/></svg>'
        ico["inicio"] = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/></svg>'
        ico["creditos"] = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8v.01"/></svg>'
        a = lambda u, k, n: f'<a href="{pre}{u}"{" aria-current=page" if u == pasta else ""}>{ico[k]}<span>{n}</span></a>'
        mais = [("", "inicio", "Início"), ("cameras/", "cameras", "Todas as câmeras"), ("linha-do-tempo/", "tl", "Linha do tempo"), ("lentes/", "lens", "Lentes"), ("desejos/", "wsh", "Desejos"), ("fotografar/", "jogo", "Fotografar"),
                ("guia/", "guide", "Guia"), ("kamera-mori/", "kamera-mori", "Jogo"), ("sugerir/", "sugerir", "Sugerir"), ("creditos/", "creditos", "Créditos")]
        return ('<nav class="barra" aria-label="Atalhos">' + a("#mapa", "tree", "Mapa") + a("lista/", "lst", "Lista") + a("busca/", "buy", "Busca") + a("colecao/", "col", "Coleção")
                + '<details><summary><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/></svg><span>Mais</span></summary><div>' + "".join(a(*m) for m in mais) + "</div></details></nav>")

    def trilha(self, itens):   # caminho "Início › Câmeras › Canon", com a versão que o Google lê
        vis = " › ".join(f'<a href="{h}">{esc(n)}</a>' for n, h, _ in itens[:-1]) + f' › <span aria-current="page">{esc(itens[-1][0])}</span>'
        ld = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": u} for i, (n, _, u) in enumerate(itens)]}
        return f'<nav class="tri" aria-label="Você está em">{vis}</nav>', '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False).replace("</", "<\\/") + "</script>"

    def camera(self, c, assets):
        pasta = "cameras/" + c["url"]; r = self.preco(c, "br"); nv = next((x for x in self.rar["niveis"] if x["n"] == c["rr"]), None)
        marca = "Soviéticas" if c["b"] == "URSS" else c["b"]
        tri, ld = self.trilha([("Início", "../../", self.SITE), ("Câmeras", "../", self.SITE + "cameras/"), (marca, "../#" + slug(c["b"]), self.SITE + "cameras/#" + slug(c["b"])), (c["nome"], "", self.SITE + pasta)])
        enc = "lente fixa" if c["fixa"] else "encaixe " + " e ".join(c["mts"])
        desc = f'{c["nome"]} ({c["y"]}): {CAT_UM[c["l"]]}, {c["fm"]}, {enc}. ' + (f'Usada no Brasil: {self.faixa(c, "br")} ({"visto" if r["visto"] else "estimado"}). ' if r else "") + c["d"]
        if len(desc) > 200: desc = desc[:199].rsplit(" ", 1)[0].rstrip(",;:. ") + "…"
        tags = [c["y"], CAT_UM[c["l"]], c["fm"], " + ".join(c["mts"]), "Nível: " + NIVEL[c["tr"]]]
        rar = f'<p class="rar" style="--c:{nv["cor"]}"><b><span aria-hidden="true">{"◆" * c["rr"]}{"◇" * (5 - c["rr"])}</span> {esc(nv["nome"])}</b> <span class="sub">(raridade {c["rr"]} de 5) {esc(nv["desc"])}</span></p>' if nv else ""
        corpo = f'''{tri}
<article style="--b:{self.COR.get(c["b"], "#64748b")}"><div class="topo"><div id="info"><div class="ph" data-ph="{esc(c["id"])}">{self.desenho(c)}</div></div>
<div><p class="eb">{esc(marca)} · {c["y"]}</p><h1>{esc(c["nome"])}</h1><p class="tags">{"".join(f"<span>{esc(t)}</span>" for t in tags)}</p><p class="res">{esc(c["d"])}</p>{rar}
<p class="ac"><button class="btn p" type="button" data-de="{esc(c["id"])}" aria-pressed="false" hidden>Quero comprar</button><button class="btn" type="button" data-mi="{esc(c["id"])}" aria-pressed="false" hidden>Tenho esta câmera</button><a class="btn" href="../../#s={c["id"]}">Ver no mapa</a><button class="btn" type="button" data-sh hidden>Compartilhar</button></p></div></div>
<section><h2>Quanto custa usada</h2><div class="pxs">{self.precos(c)}</div><p class="sub">Só o corpo ou o conjunto básico, para saber se um anúncio está caro ou barato. “Visto” vem de anúncio ou loja; “estimado” é calculado a partir do preço de referência nos EUA e do câmbio. {esc(self.cambio["data"])}.</p><details><summary>Procurar anúncios agora</summary>{self.anuncios(c)}</details></section>
<section><h2>Ficha técnica</h2><dl class="fi">{self.linhas(c)}</dl><p class="sub">{self.fonte_ficha(c)}</p><p><a class="btn" href="../../sugerir/#corrigir={c["id"]}">Sugerir correção</a></p></section>
{self.comparacao(c)}{self.familia(c)}{self.lentes(c)}{self.vizinhas(c)}</article>'''
        cam = json.dumps({"id": c["id"], "n": c["n"], "b": c["b"]}, ensure_ascii=False).replace("</", "<\\/")
        return pasta, self.moldura(pasta, f'{c["nome"]} ({c["y"]}): preço de usada e ficha', desc, corpo, assets, ld + f"<script>window.CAM={cam}</script>")

    def indice(self, assets):
        tri, ld = self.trilha([("Início", "../", self.SITE), ("Câmeras", "", self.SITE + "cameras/")]); M = {}
        for c in self.C: M.setdefault(c["b"], []).append(c)
        ms = sorted(M, key=lambda b: (-len(M[b]), b)); rot = lambda b: "Soviéticas" if b == "URSS" else b
        corpo = (f'{tri}<h1>Todas as câmeras</h1><p class="res">{len(self.C)} câmeras de {len(M)} marcas, cada uma com a sua página: preço de usada, ficha, concorrentes e lentes. Falta alguma? <a href="../sugerir/#incluir">Sugira a inclusão</a>.</p>'
                 f'<p class="bus" hidden><label for="fq">Achar uma câmera</label><input id="fq" type="search" autocomplete="off" placeholder="Ex.: AE-1, D700, X100"><span class="sub" id="fn" role="status"></span></p>'
                 f'<p class="tags ir">{"".join(f"""<a href="#{slug(b)}">{esc(rot(b))} <small>{len(M[b])}</small></a>""" for b in ms)}</p>'
                 + "".join(f'<section class="mk" id="{slug(b)}"><h2>{esc(rot(b))}</h2><ul class="ix">' + "".join(
                     f'<li><a href="{c["url"]}">{esc(c["n"])}</a> <span class="sub">{c["y"]} · {esc(CAT_UM[c["l"]])}</span></li>' for c in sorted(M[b], key=lambda c: (c["y"], c["n"]))) + "</ul></section>" for b in ms))
        return "cameras/", self.moldura("cameras/", "Todas as câmeras, por marca", f"Lista de {len(self.C)} câmeras de {len(M)} marcas, de 1901 a 2025. Cada uma com página própria: preço de usada no Brasil, Japão e EUA, ficha, concorrentes e lentes.", corpo, assets, ld)

    def todas(self, assets):
        return [self.indice(assets)] + [self.camera(c, assets) for c in self.C]


def js_da_pagina(R):
    """camera.js = as funções de foto do site (09-fotos.js e o que elas usam) + os botões da página (src/camera/camera.js)."""
    ler = lambda p: (R / p).read_text(encoding="utf-8")
    b1, v2 = ler("src/js/01-base1.js"), ler("src/js/02-v2a.js")
    def linha(txt, ini):
        l = [x for x in txt.splitlines() if x.startswith(ini)]
        assert len(l) == 1, "linha não encontrada no JS: " + ini
        return l[0]
    return "\n".join(["(function(){"] + [linha(b1, "const norm=")] + [linha(v2, i) for i in ("const esc=", "const qn=", "const PH=", "const SW=", "const toks=", "function samePage(")]
                     + ["const B=window.CAM?{[CAM.id]:CAM}:{};let sel=window.CAM?CAM.id:null;", ler("src/js/09-fotos.js"), ler(SRC + "camera.js"), "})();"]) + "\n" + ler("src/js/22-aviso-jogo.js")
