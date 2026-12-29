# Minha Câmera (My Camera)

Mapa interativo da genealogia de **544 câmeras de 26 marcas**, de 1901 a 2025: árvore por família, lista ordenável, linha do tempo, lentes e adaptadores, preços de usado no Brasil, Japão e EUA, busca da câmera ideal, coleção pessoal, lista de desejos que dá para compartilhar por link e exportação para Excel.

Site no ar: https://victorpn1.github.io/Evolu-o-das-cameras/

## Como o projeto está organizado

| Pasta ou arquivo | O que é |
|---|---|
| `index.html`, `lista/`, `linha-do-tempo/`, `lentes/`, `busca/`, `colecao/`, `desejos/`, `fotografar/`, `guia/`, `assets/`, `sitemap.xml` | **O site pronto**, gerado pelo `construir.py`. Cada aba tem a sua página (ex.: `…/lista/`, `…/lentes/`); o código e os dados ficam em `assets/` e são baixados uma vez só. O Fotografar só é baixado quando a pessoa abre a aba. Não edite à mão. |
| `cameras/` | **Uma página por câmera** (ex.: `…/cameras/canon-ae-1/`) e o índice de todas. Gerado pelo `construir.py`, com o código em `ferramentas/paginas_cameras.py` e `src/camera/`. Não edite à mão. |
| `kamera-mori/`, `creditos/` | Apresentação do jogo e créditos. Gerado por `ferramentas/paginas_extras.py`, que lê os créditos das tabelas do jogo (`jogo/modelos/CATALOGO.md`, `CREDITOS.md` de `modelos/casa`, `modelos/rua` e `sons`). Não edite à mão. |
| `sugerir/` | Página para o visitante sugerir correção, inclusão ou ideia. Gerado por `ferramentas/paginas_extras.py` e `src/camera/sugerir.js`. Para onde as sugestões vão fica em `dados/sugestoes.json`. Não edite à mão. |
| `dados/enderecos.json` | O endereço de cada câmera em `cameras/`. Câmera nova entra sozinha; **não mude um endereço já publicado**, senão os links compartilhados quebram. |
| `dados/cameras.json` | Todas as câmeras (nome, ano, família, preço de referência, concorrentes…). |
| `dados/fichas.json` | Ficha técnica (megapixels, foco, ISO, vídeo, estabilização, peso, rajada, vedação, preço de lançamento). Formato em `docs/FICHAS.md`. |
| `dados/ancoras.json` | Preços reais vistos em anúncios e lojas, com fonte, link e data. |
| `dados/precos_base.json` | Cotação do dólar em reais e do dólar em ienes. |
| `dados/ajustes.json` | Ajustes manuais raros nos fatores de preço, sempre com o motivo. |
| `dados/fatores.json` | Fatores de preço por tipo de câmera. **Gerado**, não edite. |
| `dados/lentes/` | As lentes da aba **Lentes**, um arquivo `.json` por grupo (Canon, Nikon, outras). Arquivos que começam com `_` são ignorados. Formato em `docs/LENTES-SCHEMA.md`. |
| `dados/guia_lentes.json` | Textos do **Guia de escolha** (seções, glossário, checklist de lente usada, usos e tamanhos de sensor). |
| `ferramentas/validar_lentes.py` | Confere os arquivos de lentes. O `construir.py` roda esse conferidor e **não gera o site se houver erro**. |
| `ferramentas/amostra/` | Lentes e guia **fictícios** (nomes com "[AMOSTRA]"), só para testar a aba. Não entram no site publicado. |
| `src/` | Código do site (partes em `src/js`, estilos em `src/css`). |
| `construir.py` | Junta tudo e gera as páginas e `assets/`. Com `--unico`, gera o site antigo num arquivo só. |
| `ferramentas/construir_three.sh` | Regera `src/vendor/three-mini.js` (three.js empacotado com esbuild, sem CDN) das cenas 3D do jogo. Só precisa rodar se mudar `ferramentas/three-entrada.js`. Teste das cenas 3D: `NODE_PATH=$(npm root -g) node ferramentas/cenas3d_teste.js`. Contrato: `docs/CENAS-API.md`, seção 7. |
| `ferramentas/calibrar.js` | Recalcula `dados/fatores.json` a partir das âncoras. |
| `manifest.webmanifest`, `sw.js`, `icones/` | App instalável (PWA). O `sw.js` é **gerado** pelo `construir.py`. Veja `docs/PWA.md`. |
| `preview.jpg` | Imagem que aparece quando alguém compartilha o link no WhatsApp ou no Instagram. |

## Versão de celular

O site tem duas montagens no mesmo endereço, com os mesmos dados. Até 600 px de largura vale a de celular: lista em linhas, ficha e filtros em folhas que sobem de baixo, busca na tela inicial e barra de atalhos também nas páginas das câmeras. O botão "voltar" do aparelho fecha a folha aberta.

Código em `src/js/21-celular.js` e `src/css/zz-celular.css` (carregado por último); nas páginas das câmeras, fim de `src/camera/camera.css` e `barra()` em `ferramentas/paginas_cameras.py`. Em aparelhos de toque, os links do jogo abrem antes o aviso de `src/js/22-aviso-jogo.js`. Ao criar uma tela nova, confira em 375 px e em 1280 px.

## Quem atualiza o quê

Quem tem pouca experiência com programação **não precisa mexer em nada disso**. Peça a atualização ao Claude, que edita os arquivos de `dados/`, gera o `index.html` e publica. Se quiser conferir sozinho, os arquivos de `dados/` são texto simples e dá para abrir no navegador do GitHub.

## Como atualizar sozinho, se quiser

1. **Corrigir ou incluir um preço visto:** edite `dados/ancoras.json`. Cada linha é um preço: `id` da câmera (veja em `dados/cameras.json`), mercado (`br`, `jp` ou `us`), mínimo, máximo, fonte, link e data.
2. **Atualizar o câmbio:** edite `dados/precos_base.json`.
3. **Gerar o site novo** (precisa de Python 3 instalado):
   ```
   python3 construir.py
   ```
   Isso recria as páginas do site (`index.html`, as pastas das abas e `assets/`).
4. **Recalcular os fatores** depois de mudar as âncoras (precisa de Node e Playwright): `node ferramentas/calibrar.js`, e rode o passo 3 de novo.
5. Envie os arquivos alterados ao GitHub (`dados/`, `index.html`, as pastas das abas, `cameras/`, `sitemap.xml`, `sw.js` e `assets/`). Em poucos minutos o site publicado muda.

## Como os preços funcionam

Cada câmera tem três preços de usado (Brasil, Japão, EUA). O selo **✓ visto** quer dizer que há anúncio ou preço de loja daquele modelo, com fonte e data. O selo **≈ estimado** quer dizer que o valor foi calculado: preço de referência dos EUA × câmbio × fator do tipo de câmera. O passo a passo completo aparece no site, no botão "Como calculamos os preços".

## Lista de desejos

A aba **Desejos** (ícone de coração) guarda as câmeras que a pessoa quer comprar. É diferente da **Minha coleção**, que guarda as que ela já tem.

- **Como marcar:** botão de coração ("Desejo") na ficha da câmera, na aba Lista e nas sugestões da Busca ideal.
- **O que mostra:** preço de usado no mercado escolhido (Brasil, Japão ou EUA) com o selo visto ou estimado, total estimado em faixa (mínimo a máximo), prioridade (alta, média, baixa), uma nota curta por câmera e os links para procurar anúncios. O botão **Já comprei** tira a câmera dos desejos e põe em Minha coleção.
- **Onde ficam os dados:** só no navegador de quem usa, na chave `evcam_wish` do `localStorage`. Não há servidor nem conta. Se o navegador não deixar salvar (por exemplo, dentro de um aplicativo que bloqueia o armazenamento), a lista vale só até fechar a página, e a aba avisa.
- **Compartilhar por link:** o botão "Copiar link da lista" gera um endereço com `#w=` e os códigos das câmeras (por exemplo `#w=ae1,f1,40d`). A prioridade vai junto (`&wp=`). As notas só vão se a pessoa marcar a opção, em `&wn=`. Quem abre o link vê a lista numa tela marcada como **Lista compartilhada**, que não mexe na lista dela, com os botões "Adicionar todas à minha lista" e "Fechar". A lista inteira está dentro do próprio link, nada é enviado a um servidor. Códigos que não existem no mapa são ignorados.
- **Backup:** "Salvar backup" baixa o arquivo `desejos-camera.json`. "Restaurar backup" lê esse arquivo e junta com a lista atual, sem apagar nada. Também dá para copiar a lista como texto ou baixar um CSV (para abrir no Excel).

Código em `src/js/10-desejos.js` e `src/css/desejos.css`.

## Lentes

A aba **Lentes** é uma pequena enciclopédia, com quatro partes:

- **Catálogo:** as lentes em cartões, com distância focal, abertura, peso, preço de usada no mercado escolhido (Brasil, Japão ou EUA) e um desenho da lente feito pelo próprio site. Se a lente tiver um artigo na Wikipédia, a foto aparece no lugar do desenho. Dá para buscar, filtrar (encaixe, marca, tipo, distância focal, abertura, uso, cobertura, estabilização, foco, preço e ano) e ordenar. O botão **"Só as que servem nas minhas câmeras"** usa as câmeras marcadas com ★ e separa o que entra direto do que precisa de adaptador. Ao clicar numa lente abre a ficha: especificações, pontos fortes e fracos, dica para comprar usada, preços, campo de visão em cada sensor, câmeras do site com o mesmo encaixe e lentes parecidas. Cada lente tem link direto (`#t=lens&l=` e o código da lente).
- **Guia de escolha:** textos explicando distância focal, abertura e sensores, glossário com busca, checklist para comprar lente usada e tabela de qual lente serve para cada uso.
- **Calculadoras:** campo de visão e equivalência, profundidade de campo e hiperfocal, velocidade segura sem tripé e "a lente serve na câmera?".
- **Encaixes e adaptadores:** a ferramenta que já existia (flange e adaptadores).

Na ficha da câmera, o botão "Calcular →" leva ao catálogo já filtrado pelo encaixe dela.

**Preços das lentes.** Cada lente traz uma faixa de usada em dólar. O selo **✓ visto** só aparece onde há preço visto naquele mercado, com fonte e data. No resto é **≈ estimado**: faixa em dólar × câmbio × um fator geral (um para lentes com foco automático, outro para lentes manuais). Para lentes não há calibração própria, então a estimativa é mais grosseira que a das câmeras.

**Onde ficam os dados e como o Claude atualiza.** Peça ao Claude, por exemplo, "inclua a lente tal". Ele edita o arquivo certo em `dados/lentes/`, confere com `python3 ferramentas/validar_lentes.py dados/lentes/nome-do-arquivo.json`, gera o site com `python3 construir.py` e publica. Os textos do guia ficam em `dados/guia_lentes.json`. A aba funciona com qualquer quantidade de lentes; sem nenhuma, mostra um aviso e abre direto em "Encaixes e adaptadores".

**Ver a aba com dados de amostra** (fictícios, só para testar o visual):

```
LENTES_DIR=ferramentas/amostra/lentes GUIA_LENTES=ferramentas/amostra/guia_lentes.json python3 construir.py
```

Sem essas duas variáveis, a amostra não entra no site. Depois de testar, rode `python3 construir.py` de novo para voltar ao site de verdade. Conferência das contas (ângulos, hiperfocal, velocidade): `node ferramentas/testar_lentes.js` (precisa de Node e Playwright, e do site gerado com a amostra).

Código em `src/js/15-lentes.js` e `src/css/lentes.css`.

## Dados conferidos

Os anos de lançamento conferidos em fonte aparecem como "Conferido" na ficha, na lista e na planilha. Os demais estão como "A conferir". Os preços são de referência e não incluem frete nem imposto de importação.

## Fotos

As fotos vêm da Wikipédia e do Wikimedia Commons (com autor e licença quando existem). Elas são buscadas na hora, no navegador de quem visita, e ficam guardadas no próprio navegador por 30 dias.

## Cenas do jogo de fotografia

As cenas (paisagem, urbana, retrato, movimento e noturna) são desenhadas por código em `src/js/13-cenas-<n>-*.js`, sobre o motor `src/js/13-cenas-1-nucleo.js`, sem imagens.
Para acrescentar uma cena nova, copie um desses arquivos e siga a seção "Como criar uma cena nova" de `docs/CENAS-API.md` (peça ao Claude, se preferir).
Para ver as cenas: `NODE_PATH=$(npm root -g) node ferramentas/cenas_folha.js` gera uma folha de contato; `ferramentas/cenas_demo.html` abre uma cena com parâmetros pela URL.


## Minigame Fotografar

A aba **Fotografar** (`src/js/14-jogo*.js`, `src/css/jogo.css`) deixa escolher câmera, lente do catálogo, distância focal, abertura, tempo, ISO e foco, olhar pelo visor e tirar a foto em 5 cenas (paisagem, urbana, retrato, movimento, noturna), com missões, selos e rolo de fotos. As cenas são desenhadas por código no `window.CENAS` (`src/js/13-cenas-*.js`). Para criar uma cena nova, veja `docs/CENAS-API.md`; o desenho do jogo está em `docs/JOGO-DESIGN.md`.
