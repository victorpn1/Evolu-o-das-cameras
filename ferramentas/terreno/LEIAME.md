# Terreno real por laser (Yamanashi), usado no Chureito
Fonte: conjunto yamanashi-pointcloud-2024 em geospatial.jp. CC BY 4.0 (ou ODbL): dar crédito à província de Yamanashi. Só vale para Yamanashi.
1. `tile.py`: os blocos .pbf (Vectortile2026/{gridtif,lp,ortho}/{z}/{x}/{y}.pbf, em gic-yamanashi.s3) dizem o número do quadrante (400 x 300 m) e o endereço do zip. Chureito: 08LE86 + 28, 29, 37, 38, 39, 47, 48, 49, 57, 58, 59.
2. Baixar de japan-pointcloud.s3: Yamanashi/2024/03/LP/Grid/TIFF (chão, 50 cm), 01/LP/Ortho/TIFF (foto, 25 cm), 01/LP/Original/LAS (pontos; classe 2 = chão). Extrair em /tmp/ch/{grid,ortho,las}/x.
3. `junta.py` junta os quadrantes; `zoom.py x0 x1 y0 y1 saida.jpg` mostra relevo e foto.
4. Eixo da escadaria em EPSG:6676: A = (27250, -55485), rumo 27,9 graus. s = metros morro acima, t = metros à direita. No jogo: x = t, z = -s mais um deslocamento. Pátio a 785,7 m.
5. `jogo.mjs` tira o chão atual de santuario.js: recorta do código as linhas de `const PONTA` até `montar` (gerado por script; refazer se o arquivo mudar). `dados.py` gera terrenos.js, foto.jpg e pontos.js da página; three.js vem de jogo/vendor.
Precisa de rasterio, laspy, pyproj, mapbox-vector-tile, scipy, matplotlib.

## Levar ao jogo
6. `plano.py` desenha foto e curvas nos eixos do jogo. `coisas.py` tira do laser as casas (retângulo, altura, cor do telhado) e as árvores (posição, altura). Precisa dos LAS 8638, 8648, 8658 em las/x e 8637, 8647, 8657 em las/o, e de opencv.
7. `exporta.py` grava `jogo/passeios/terreno-do-chureito.js` e `chao-do-chureito.webp`. Os scripts ficam em /tmp/ch/s e leem /tmp/ch.
8. `jogo/passeios/relevo-do-chureito.js` dá a altura, as escadas, as ruas e por onde se anda; `santuario.js` põe os volumes simples.
9. `node ferramentas/terreno/fotografar.cjs /tmp/saida manha 1280x720 nome:x,z,giro,arfagem` fotografa e diz se cada ponto do percurso é alcançado.

## Conferir uma construção escondida pelas árvores
10. `pontos.py` separa os pontos de uma área; `copas.py` os mostra por altura; `telhados.py` ajusta planos e diz para que lado cada telhado desce (daí saem giro, beiral e cumeeira). `zoom.py x0 x1 z0 z1 nome` põe foto aérea e relevo lado a lado.
11. O laser não mede o chão debaixo de telhado nem os patamares da escadaria: esses planos ficam em `PLANOS`, no relevo, decididos por fotos do lugar.
12. `node ferramentas/terreno/inclinacao.cjs` mede a inclinação de cada rua. Os caminhos (`caminho()` no relevo) têm perfil alisado; alturas decididas entram em `fixos`.
13. `node ferramentas/terreno/conferir.cjs [dia] [hora] [--rapido]` anda o mapa com `passa`: acusa ponto sem acesso, gente dentro de objeto e objeto que se atravessa. `DIA=28` escolhe o dia nas fotos.
