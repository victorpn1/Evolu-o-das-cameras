"""Gera a página de apresentação do jogo (kamera-mori/), a de créditos (creditos/) e a de sugestões (sugerir/). Chamado pelo construir.py.
Usa a mesma moldura das páginas de câmera (src/camera/pagina.html). Os créditos vêm das tabelas do próprio jogo:
modelos/CATALOGO.md, modelos/casa/CREDITOS.md, modelos/rua/CREDITOS.md e sons/CREDITOS.md. Item novo do jogo: ponha a
linha na tabela dele e rode `python3 construir.py`."""
import html as _html, json, re

esc = lambda t: _html.escape(str(t))
PASTAS = ["kamera-mori/", "creditos/", "sugerir/"]
FOTOS = [("loja", "A loja do Mori-san, com vitrines por marca e caixotes de junk"), ("shibuya", "Shibuya à noite, a poucos passos da loja"),
         ("tecnica", "A oficina do Tanaka-san, que avalia e conserta"), ("casa", "O seu apartamento, com a estante da coleção"),
         ("parque", "Passeio ao castelo de Hirosaki"), ("santuario", "Passeio ao pagode de Chureito, com o Fuji ao fundo")]


def tabelas(texto):
    """{título da seção: [linhas]} de um .md; cada linha é {coluna: célula}."""
    r, secao, cab = {}, "", None
    for l in texto.splitlines():
        if l.startswith("#"): secao, cab = l.lstrip("# ").strip(), None
        elif l.startswith("|"):
            cel = [c.strip() for c in l.strip().strip("|").split("|")]
            if cab is None: cab = cel
            elif not re.fullmatch(r"[-: ]+", cel[0]):
                assert len(cel) == len(cab), "linha com número errado de colunas: " + l
                r.setdefault(secao, []).append(dict(zip(cab, cel)))
        else: cab = None
    return r


def link(url, texto):
    if not url: return esc(texto)
    assert url.startswith("https://"), "endereço inválido nos créditos: " + url
    return f'<a href="{esc(url)}" rel="noopener">{esc(texto)}</a>'


def pagina_jogo(P, assets):
    tri, ld = P.trilha([("Início", "../", P.SITE), ("Jogo", "", P.SITE + "kamera-mori/")])
    fotos = "".join(f'<figure><img src="../jogo/carga/{a}.webp" width="960" height="640" loading="lazy" alt=""><figcaption>{esc(t)}</figcaption></figure>' for a, t in FOTOS[1:])
    corpo = f'''{tri}
<div class="topo jg"><div><p class="eb">Jogo em construção</p><h1>Kamera Mori</h1>
<p class="res">Uma loja apertada de câmeras usadas em Tóquio. Garimpe as prateleiras, descubra os defeitos antes de pagar e monte a sua coleção.</p>
<p class="ac"><a class="btn p" href="../jogo/">Jogar</a><a class="btn" href="../creditos/#jogo">Créditos do jogo</a></p>
<p class="sub">De graça, no navegador do computador, com teclado e mouse. Não funciona no celular. A primeira entrada baixa mais de 10 MB, e o resto vem conforme você joga.</p></div>
<img class="cap" src="../jogo/carga/{FOTOS[0][0]}.webp" width="960" height="640" alt="{esc(FOTOS[0][1])}"></div>
<section class="obra"><h2>Este jogo é um trabalho em andamento</h2><p>Já dá para jogar do primeiro dia em diante, mas preços, consertos e cenários ainda mudam, e você pode encontrar erros.
O progresso fica salvo só no seu navegador. Limpar os dados do navegador apaga a partida.</p></section>
<section><h2>O que dá para fazer</h2><dl class="fi">
<div><dt>Garimpar</dt><dd>O estoque muda a cada dia e sai do mesmo catálogo de câmeras e lentes deste site.</dd></div>
<div><dt>Testar</dt><dd>Olhe a lente contra a luz, dispare, abra a tampa. Cada teste gasta minutos da tarde.</dd></div>
<div><dt>Pechinchar</dt><dd>Mostre os defeitos ao Mori-san e tente baixar o preço.</dd></div>
<div><dt>Consertar e vender</dt><dd>Leve ao Tanaka-san ou arrisque na bancada de casa, e depois anuncie.</dd></div>
<div><dt>Fotografar</dt><dd>Pegue o trem com uma câmera da coleção e visite lugares do Japão.</dd></div>
<div><dt>Revelar</dt><dd>Revele os filmes no banheiro de casa e pendure as fotos no mural.</dd></div></dl></section>
<section><h2>Lugares do jogo</h2><div class="fts">{fotos}</div></section>'''
    return "kamera-mori/", P.moldura("kamera-mori/", "Kamera Mori, jogo de câmeras usadas", "Jogo 3D de navegador, em construção: garimpe câmeras usadas numa loja de Tóquio, teste, pechinche, conserte e fotografe pelo Japão.", corpo, assets, ld)


def pagina_creditos(P, assets):
    ler = lambda p: tabelas((P.R / p).read_text(encoding="utf-8"))
    tri, ld = P.trilha([("Início", "../", P.SITE), ("Créditos", "", P.SITE + "creditos/")])
    # câmeras 3D
    cams, prontas = [], []
    par = lambda t: re.fullmatch(r"\[(.+)\]\((https://[^)]+)\)", t).groups()
    for l in (x for t in ler("jogo/modelos/CATALOGO.md").values() for x in t if x.get("Situação", "").startswith("aprovado")):
        if "Autor" in l:  # modelo pronto do Sketchfab, CC BY: autor, link e o que mudou são obrigatórios
            (tit, url), (autor, perfil) = par(l["Modelo original"]), par(l["Autor"])
            prontas.append(f'<li><b>{esc(l["Câmera"])}</b> <span class="sub">{link(url, tit)}, de {link(perfil, autor)}. {esc(l["O que mudou"][0].upper() + l["O que mudou"][1:])}.</span></li>')
            continue
        m = re.search(r"\[([^\]]+)\]\((https://[^)]+)\)", l["Fotos usadas"])
        if "comunidade" in l["Modo no Meshy"]: de = "modelo da comunidade do Meshy, " + link(m and m[2], "CC0")
        elif m: de = "a partir de fotos da " + link(m[2], m[1])
        else: de = "a partir de fotos próprias"
        cams.append(f"<li><b>{esc(l['Câmera'])}</b> <span class=\"sub\">{de}</span></li>")
    # objetos: junta as tabelas de casa e rua por origem
    mint, google, haven = [], [], []
    for p in ("jogo/modelos/casa/CREDITOS.md", "jogo/modelos/rua/CREDITOS.md"):
        for sec, ls in ler(p).items():
            if sec.startswith("Museu de Arte de Cleveland"): continue  # os dois Niō: parágrafo próprio, com o número de cada peça
            alvo = mint if sec.startswith("Mint") else google if sec.startswith("Google Scanned") else haven if sec.startswith("Poly Haven") else None
            assert alvo is not None, f"origem nova em {p}: {sec}. Inclua em ferramentas/paginas_extras.py"
            alvo += [l["Original"] for l in ls]
    nomes = lambda L, f: "".join(f"<li>{f(n)}</li>" for n in sorted(L, key=str.lower))
    sons = "".join(f"<h3>{esc(s)}</h3><ul class=\"ll\">" + "".join(
        f'<li><b>{link(l["Endereço"], l["O que é"])}</b> <span class="sub">{esc(l["Autor"])}, {link("https://creativecommons.org/licenses/by/4.0/" if l["Licença"] == "CC BY 4.0" else "", l["Licença"])}</span></li>' for l in ls) + "</ul>" for s, ls in ler("jogo/sons/CREDITOS.md").items())
    corpo = f'''{tri}<h1>Créditos</h1><p class="res">O Minha Câmera (My Camera) e o jogo Kamera Mori são um projeto pessoal, feito com a ajuda do Claude, da Anthropic. Aqui está o trabalho de outras pessoas que eles usam.</p>
<section id="site"><h2>Site</h2><dl class="fi">
<div><dt>Fotos das câmeras</dt><dd>Wikipédia e Wikimedia Commons. O autor e a licença aparecem junto de cada foto, quando a fonte informa.</dd></div>
<div><dt>Letras</dt><dd>{link("https://fonts.google.com/specimen/Fraunces", "Fraunces")}, {link("https://fonts.google.com/specimen/DM+Sans", "DM Sans")} e {link("https://fonts.google.com/specimen/Space+Grotesk", "Space Grotesk")}, licença SIL Open Font.</dd></div>
<div><dt>Cenas em 3D</dt><dd>{link("https://threejs.org", "Three.js")}, licença MIT. Também é a base do jogo.</dd></div>
<div><dt>Física do jogo</dt><dd>{link("https://rapier.rs", "Rapier")}, da Dimforge, licença Apache 2.0. Move as peças nos caixotes de junk.</dd></div>
<div><dt>Preços vistos</dt><dd>Anúncios e lojas citados na ficha de cada câmera.</dd></div></dl></section>
<section id="jogo"><h2>Câmeras 3D do jogo</h2><p>{len(cams)} foram geradas com o {link("https://www.meshy.ai", "Meshy")}.</p><ul class="ll">{"".join(cams)}</ul>
<p>Outras {len(prontas)} são modelos prontos do {link("https://sketchfab.com", "Sketchfab")}, licença {link("https://creativecommons.org/licenses/by/4.0/", "CC BY 4.0")}. Todos foram modificados: posição, tamanho, menos triângulos e textura menor, além do que está anotado em cada um.</p><ul class="ll">{"".join(prontas)}</ul>
<p>As demais câmeras e lentes da loja foram modeladas em código para o jogo.</p></section>
<section><h2>Objetos e carros do jogo</h2>
<p><b>{link("https://research.google/blog/scanned-objects-by-google-research-a-dataset-of-3d-scanned-common-household-items/", "Google Scanned Objects")}</b>, © Google Research, licença {link("https://creativecommons.org/licenses/by/4.0/", "CC BY 4.0")}. {len(google)} objetos, modificados: menos triângulos, textura menor, eixo e posição.</p>
<details><summary>Ver os {len(google)} objetos</summary><ul class="ll cod">{nomes(google, lambda n: esc(n.replace("_", " ")))}</ul></details>
<p><b>{link("https://github.com/mintdotgg/free-3d-models", "Mint")}</b>, licença {link("https://creativecommons.org/publicdomain/zero/1.0/", "CC0 1.0")}. {len(mint)} modelos, gerados por IA segundo o próprio catálogo.</p>
<details><summary>Ver os {len(mint)} modelos</summary><ul class="ll cod">{nomes(mint, lambda n: link("https://mint.gg/free-3d-models/" + n, n.replace("-", " ")))}</ul></details>
<p><b>{link("https://www.clevelandart.org", "Museu de Arte de Cleveland")}</b>, licença {link("https://creativecommons.org/publicdomain/zero/1.0/", "CC0 1.0")}. Os dois guardiões Niō do portão do Sensō-ji ({link("https://sketchfab.com/3d-models/edc2b197b0114e11b5815eb07cbf5f7a", "1972.158.1")} e {link("https://sketchfab.com/3d-models/e639779b520a415d982d77e3823687d4", "1972.158.2")}), pintados e reduzidos para o jogo.</p>
<p><b>Estátua de Danjūrō IX no Sensō-ji</b>, modelo gerado com o {link("https://www.meshy.ai", "Meshy")} a partir da {link("https://en.wikipedia.org/wiki/File:Ichikawa_Danjuro_%E2%85%A8_Statue_01.JPG", "foto de Tak1701d")}, licença {link("https://creativecommons.org/licenses/by-sa/4.0/", "CC BY-SA 4.0")}. Fundo da foto retirado, modelo reduzido. O modelo segue a mesma licença.</p>
<p><b>{link("https://polyhaven.com", "Poly Haven")}</b>, licença {link("https://creativecommons.org/publicdomain/zero/1.0/", "CC0 1.0")}. {len(haven)} modelos, nas versões leves da coleção {link("https://github.com/ChrisWu132/real-3d-models", "real-3d-models")}. Também as 9 texturas da casa do jogo (tatame, reboco, madeiras, piso, pedra, concreto e linho) e as 5 do Sensō-ji (madeira, reboco, granito, calçamento e laje).</p>
<details><summary>Ver os {len(haven)} modelos</summary><ul class="ll cod">{nomes(haven, lambda n: link("https://polyhaven.com/a/" + n, n.replace("_", " ")))}</ul></details></section>
<section><h2>Músicas e sons do jogo</h2><p>As músicas são originais, escritas para o jogo. Os sons que não estão nesta lista também foram criados para ele.</p>{sons}</section>
<section><h2>Fotos e lugares</h2><p>As fotos do rolo esquecido são do autor do site, tiradas no Japão. Os cenários dos passeios são versões simplificadas de lugares reais. A planta do Sensō-ji (posição dos prédios e das árvores) vem do {link("https://www.openstreetmap.org/copyright", "OpenStreetMap")}, © colaboradores do OpenStreetMap, licença ODbL, por meio do {link("https://overturemaps.org", "Overture Maps")}. O terreno, as alturas e as árvores do santuário Arakurayama vêm da nuvem de pontos a laser da {link("https://www.geospatial.jp/ckan/dataset/yamanashi-pointcloud-2024", "província de Yamanashi (2024)")}, licença {link("https://creativecommons.org/licenses/by/4.0/deed.pt-br", "CC BY 4.0")}, com adaptações. A loja, a oficina e as pessoas são inventadas.</p></section>
<section><h2>Marcas</h2><p>Os nomes e as marcas das câmeras pertencem aos seus donos. O site e o jogo não têm ligação com os fabricantes nem com as lojas citadas.</p></section>'''
    return "creditos/", P.moldura("creditos/", "Créditos", "Autores e licenças das fotos, modelos 3D, músicas e sons usados no site Minha Câmera e no jogo Kamera Mori.", corpo, assets, ld)


def js_sugerir(P):
    """assets/sugerir.js: para onde vão as sugestões (dados/sugestoes.json), nomes das câmeras e o código da página."""
    cfg = json.loads((P.R / "dados/sugestoes.json").read_text(encoding="utf-8"))
    chave = cfg["web3forms"].strip()
    assert not chave or re.fullmatch(r"[0-9a-fA-F-]{36}", chave), "dados/sugestoes.json: a chave do Web3Forms tem 36 letras e números (nunca ponha o e-mail aqui)"
    assert cfg["github"].startswith("https://github.com/"), "dados/sugestoes.json: endereço do GitHub inválido"
    cams = [[c["id"], c["nome"], c["y"], c["url"].rstrip("/")] for c in sorted(P.C, key=lambda c: c["nome"].lower())]
    sug = json.dumps({"chave": chave, "github": cfg["github"], "cams": cams}, ensure_ascii=False, separators=(",", ":"))
    return "const SUG=" + sug + ";\n" + (P.R / "src/camera/sugerir.js").read_text(encoding="utf-8")


def pagina_sugerir(P, assets):
    tri, ld = P.trilha([("Início", "../", P.SITE), ("Sugerir", "", P.SITE + "sugerir/")])
    op = '<span class="op">(opcional)</span>'
    campo = lambda n, rot, ctl, ajuda="", err=False: (f'<div class="cp"><label for="sg-{n}">{rot}</label>{ctl}{ajuda}' + (f'<p class="er" id="sg-{n}-e" role="alert" hidden></p>' if err else "") + "</div>")
    area = lambda n, dica: f'<textarea id="sg-{n}" name="{n}" maxlength="1200" aria-describedby="sg-{n}-e" placeholder="{dica}"></textarea>'
    sel = lambda n, ops: f'<select id="sg-{n}" name="{n}">' + "".join(f"<option>{o}</option>" for o in ops) + "</select>"
    corpo = f'''{tri}<h1>Sugerir uma mudança</h1><p class="res">Achou um dado errado ou sentiu falta de uma câmera? Conte aqui. Cada sugestão é conferida em uma fonte antes de entrar no site.</p>
<noscript><p>Esta página precisa de JavaScript. Você também pode <a href="https://github.com/victorpn1/Evolu-o-das-cameras/issues/new">sugerir pelo GitHub</a>.</p></noscript>
<form id="sg" class="sg" novalidate hidden>
<fieldset><legend>O que você quer fazer?</legend><div class="tp"><label><input type="radio" name="tipo" value="corrigir" checked>Corrigir uma câmera</label><label><input type="radio" name="tipo" value="incluir">Incluir o que falta</label><label><input type="radio" name="tipo" value="ideia">Dar uma ideia</label></div></fieldset>
<fieldset data-t="corrigir">{campo("camera", "Câmera", '<input id="sg-camera" name="camera" list="sg-cams" maxlength="100" autocomplete="off" placeholder="Ex.: Canon AE-1" aria-describedby="sg-camera-e sg-cam-h"><datalist id="sg-cams"></datalist>', '<p class="sub" id="sg-cam-h" role="status"></p>', True)}
{campo("campo", "O que está errado", sel("campo", ["Ano", "Preço", "Encaixe ou formato", "Ficha técnica", "Nome ou texto", "Foto", "Outra coisa"]))}
{campo("certo", "Como deveria ser", area("certo", "Ex.: foi lançada em 1976, não em 1978"), "", True)}</fieldset>
<fieldset data-t="incluir">{campo("falta", "O que falta", sel("falta", ["Câmera", "Lente"]))}
{campo("modelo", "Marca e modelo", '<input id="sg-modelo" name="modelo" maxlength="100" autocomplete="off" placeholder="Ex.: Mamiya C330" aria-describedby="sg-modelo-e sg-novo-h">', '<p class="sub" id="sg-novo-h" role="status"></p>', True)}
{campo("ano", "Ano de lançamento " + op, '<input id="sg-ano" name="ano" inputmode="numeric" maxlength="20" autocomplete="off">')}
{campo("detalhes", "Detalhes " + op, '<textarea id="sg-detalhes" name="detalhes" maxlength="1200" placeholder="Ex.: formato, encaixe, por que ela é importante"></textarea>')}</fieldset>
<fieldset data-t="corrigir incluir">{campo("fonte", "Fonte " + op, '<input id="sg-fonte" name="fonte" maxlength="300" autocomplete="off" placeholder="Link, livro ou manual">')}</fieldset>
<fieldset data-t="ideia">{campo("ideia", "Sua ideia para o site ou para o jogo", area("ideia", "Ex.: um filtro por peso na lista"), "", True)}</fieldset>
<div data-canal="direto" hidden>{campo("email", "Seu e-mail " + op, '<input id="sg-email" name="email" type="email" maxlength="120" autocomplete="email" aria-describedby="sg-email-e sg-email-h">', '<p class="sub" id="sg-email-h">Só para responder a você, se for preciso. O envio passa pelo serviço Web3Forms.</p>', True)}</div>
<div class="bt" aria-hidden="true"><label>Deixe em branco <input type="checkbox" name="botcheck" tabindex="-1"></label></div>
<p class="sub" data-canal="github" hidden>As sugestões são publicadas no GitHub, onde todos podem ler. É preciso ter uma conta lá. Não escreva dados pessoais.</p>
<p><button class="btn p" id="sg-ok" type="submit">Enviar sugestão</button></p></form>
<section id="sg-fim" hidden></section><script src="../assets/{assets["sugerir.js"]}" defer></script>'''
    return "sugerir/", P.moldura("sugerir/", "Sugerir correção ou inclusão", "Avise sobre um dado errado, sugira uma câmera ou lente que falta no Minha Câmera ou dê uma ideia para o site.", corpo, assets, ld)


def todas(P, assets):
    return [pagina_jogo(P, assets), pagina_creditos(P, assets), pagina_sugerir(P, assets)]
