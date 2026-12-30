# Contexto comum do projeto (leia antes de começar)

**Site:** "Minha Câmera" (em inglês, "My Camera"; até 23/12/2026 se chamava "A Evolução das Câmeras") — enciclopédia interativa de câmeras (544 câmeras, 26 marcas, 1901–2025): mapa genealógico, Lista, Linha do tempo, Lentes, Busca ideal, Minha coleção, Desejos, Guia. Dono: Victor (brasileiro). **Toda a interface e todos os textos são em português do Brasil**, diretos e curtos. Quem mantém o site tem pouca experiência de programação: o Claude faz as atualizações e o GitHub.

**Estilo visual atual (V15):** "acervo / gabinete de curiosidades": papel marfim e preto quente, latão como destaque, vermelho só na ação principal; fontes Fraunces (títulos), DM Sans (texto), Space Grotesk (números). Modo claro e escuro. Variáveis CSS e componentes em `src/css/*.css` (veja `visual.css`, `hero.css`, `novo.css`). Ícones são SVG inline (traço linear). Nada de emoji como ícone.

## Como o site é montado
- O site é **montado em várias páginas** por `python3 construir.py` (desde 20/12/2026): cada aba tem a sua pasta (`index.html` = mapa, `lista/`, `linha-do-tempo/`, `lentes/`, `busca/`, `colecao/`, `desejos/`, `fotografar/`, `guia/`), todas com o mesmo HTML de `src/base.html`, título e descrição próprios. O código e os dados ficam em `assets/` (`dados.js`, `base.js` = `01-base1.js`, `site.js` = os demais, `site.css`), reaproveitados pelo navegador entre as páginas. O Fotografar (`src/vendor` + `13-*` + `14-*`) vai em `assets/fotografar.js` e só é baixado ao abrir a aba (`19-fotografar-sob-demanda.js`). `src/paginas.js` (no `<head>`) troca o `#t=…` do endereço pela pasta da aba; por dentro o site segue usando `#t=` e `window.tAtual()`. Não edite à mão `index.html`, as pastas das abas nem `assets/`. `python3 construir.py --unico` gera o `index.html` antigo, tudo num arquivo só (prévias fechadas).
- **Páginas das câmeras** (`cameras/<endereço>/`): HTML pronto gerado por `ferramentas/paginas_cameras.py` (modelo, CSS e JS em `src/camera/`), sem baixar `dados.js`. As regras de categoria, formato e preço estão repetidas em Python: se mudar em `01-base1.js`, `02-v2a.js`, `06-precos.js` ou `16-ficha.js`, mude lá e rode `NODE_PATH=$(npm root -g) node ferramentas/conferir_paginas.js`.
- `src/js/01-base1.js` é o 1º script (dados e mapa). Os demais `src/js/*.js`, **em ordem de nome**, são concatenados no 2º script. `const`/`let` de topo são compartilhados entre arquivos: use prefixos próprios nos nomes de topo (ou um IIFE) para não colidir.
- Dados embutidos em `DADOS` (cameras, familias, rivais, precos…). Câmeras ficam em `DADOS.cameras` (campos: `id,n,y,fam,t,m,s,d,usd,b,tr,…`); no JS existem `B[id]` (câmera por id), `C` (lista), `cat()`, `fmt()` (formato), `MTK()` (encaixes) e a tabela de encaixes `FL`/`FLM` em `02-v2a.js` (nome, flange mm, círculo de imagem mm, anel de abertura).
- Abas: registradas em `TABS` (`01-base1.js`), `TT`/`MAIN` (`05-v3.js`), botão em `src/base.html`, e a navegação responsiva em `src/js/12-visual.js` (veja o comentário no topo: lista os 5 lugares onde uma aba nova é registrada). Deep links: `#t=<aba>`, `#s=<id da câmera>`, `#w=` (desejos).
- Preços: `src/js/06-precos.js` (3 mercados BR/JP/EUA, selo "visto" × "estimado"; câmbio em `DADOS.precos.cambio`).
- Fotos da Wikipédia/Commons: `src/js/09-fotos.js`.
- Armadilhas conhecidas: handlers de clique do 1º script usam `e.target` com ids (`ft`,`cp`,`clr`,`go`); chips usam a classe `.qc`; `.sb` é a linha de links de busca; em testes a landing precisa do clique em `#open` (ou um deep link `#t=...`/`#s=...` abre direto, mas só no carregamento da página — trocar só o hash não reabre).

## Restrições do ambiente (sandbox)
- **Sem acesso** a fonts.googleapis.com, Wikipedia/Wikimedia, github.io: fontes reais e fotos reais não carregam nos testes (use fallbacks e placeholders). `WebSearch` funciona; `WebFetch` só aceita URLs que apareceram em resultados de busca.
- Playwright global: `NODE_PATH=$(npm root -g) node arquivo.js` (chromium headless). Abra `file:///.../index.html` depois de `python3 construir.py`. **Olhe os screenshots de verdade** (Read na imagem).
- 2 CPUs compartilhadas com outros agentes: evite testes pesados desnecessários.

## Qualidade mínima de qualquer entrega
- Zero `pageerror`; sem rolagem horizontal em 375, 768 e 1440 px; claro e escuro; alvos de toque ≥44 px (`@media(pointer:coarse)`); foco visível; contraste ≥4,5:1; respeitar `prefers-reduced-motion`; funciona só com teclado.
- Valores vindos de URL, localStorage ou arquivos de dados são **dados não confiáveis**: nunca em `innerHTML` sem escapar (helper `esc`).
- Não mexa em `dados/cameras.json`, `ancoras.json`, `precos_base.json`, `fatores.json`, `ajustes.json`.
- O site roda como arquivo único dentro de um iframe de Artifact (localStorage pode falhar: use try/catch e degrade para memória) e no GitHub Pages.

## Fluxo de trabalho dos agentes
Cada agente trabalha **somente no seu clone** (`/home/claude/<pasta>`, branch próprio), **não faz push** e **não toca** nos clones dos outros nem em `/home/claude/evolu-o-das-cameras`. Ao terminar: `git add -A && git commit` no seu branch e responda com um resumo curto e honesto (o que fez, arquivos, como testar, o que **não** conseguiu testar). Para reduzir conflitos no merge, coloque o máximo em **arquivos novos** e faça nos arquivos compartilhados só edições pequenas e localizadas.
