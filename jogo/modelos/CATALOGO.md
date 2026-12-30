# Catálogo de modelos de câmera

Todos os modelos 3D do jogo, de onde vieram e como foram avaliados no
[checklist de qualidade](../CHECKLIST-MESHY.md). Para pôr um modelo na loja, veja `../modelos.js`.

Situação: **aprovado** (passou em todos os itens obrigatórios), **provisório** (está no jogo, mas falhou em
algum item ou foi feito com uma foto só) ou **reprovado** (não vai para o jogo).

| Câmera | Arquivo | Fotos usadas | Modo no Meshy | Tarefa no Meshy | Créditos | Tamanho | Situação |
|---|---|---|---|---|---|---|---|
| Canon A-1 | `a1.glb` | frente, trás e cima da mesma unidade: [Kamerastore](https://kamerastore.com/en-gb/products/canon-a-1-canon-fd-t162523) | multi-imagem, 3 fotos | 01a28f2e-aad9-76da-861b-e4b091814789 | 30 | 18 MB | aprovado |
| Canon EOS 3000N | `eos3000n.glb` | frente, trás e cima, corpo sem alça: fotos da câmera do Victor (19/12) | multi-imagem, 3 fotos | 01a28f52-3c3f-75a0-9fcf-91b3e14b5864 | 30 | 9 MB | aprovado (só corpo, com tampa) |
| Canon EOS 40D | `eos40d.glb` | frente, trás e cima, corpo sem alça: [Kamerastore](https://kamerastore.com/en-gb/products/canon-eos-40d-canon-ef-s-t163415) | multi-imagem, 3 fotos | 01a28f4a-ad0f-744c-9c08-c253fa64c4e4 | 30 | 20 MB | aprovado (só corpo, com tampa) |
| Canon Sure Shot 80 Tele | `sureshot80.glb` | frente e trás: [Retrospekt](https://retrospekt.com) (RC-VR-1051) | multi-imagem, 2 fotos | 01a28f48-120c-737f-b1a5-8eb50fb034f0 | 30 | 7,8 MB | aprovado |
| Canon New F-1 | `nf1.glb` | frente, trás e cima da mesma unidade, corpo com tampa: [Kamerastore](https://kamerastore.com/en-gb/products/canon-new-f-1-canon-fd-t161665) | multi-imagem, 3 fotos | 01a293c5-4798-7089-98c1-90d9b1d88983 | 30 | 14 MB | aprovado (só corpo, com tampa) |
| Nikon F3 (unidade F3P) | `nf3.glb` | frente, trás e cima da mesma unidade, corpo com tampa: [Kamerastore](https://kamerastore.com/en-gb/products/nikon-f3p-nikon-f-t156338) | multi-imagem, 3 fotos | 01a293c5-53ff-75b2-abca-0ee592b84e06 | 30 | 14 MB | aprovado (só corpo, com tampa) |
| Leica M3 | `leicam3.glb` | frente, trás e cima da mesma unidade, corpo com tampa: [Kamerastore](https://kamerastore.com/en-gb/products/leica-m3-silver-igemo-10150-leica-m-t126208) | multi-imagem, 3 fotos | 01a293c5-613d-7460-aa6b-5ed21f0a5a2c | 30 | 14 MB | aprovado (só corpo, com tampa) |
| Rolleiflex 2.8F | `r28f.glb` | frente, trás e os dois lados da mesma unidade: [Kamerastore](https://kamerastore.com/en-gb/products/rollei-rolleiflex-2-8f-k7f-tlr-t163533) | multi-imagem, 4 fotos | 01a293c5-6e24-71ea-8814-d5ff791c2e9b | 30 | 18 MB | aprovado (letreiro ROLLEIFLEX um pouco borrado) |
| Mamiya 645 | `m645.glb` | frente, 3/4 e trás da mesma unidade, em pé, com tampa: [Kamerastore](https://kamerastore.com/en-gb/products/mamiya-m645-mamiya-645-t164304) | multi-imagem, 3 fotos | 01a293d0-1edb-7656-8739-586b98fc0169 | 30 | 25 MB | aprovado (só corpo, com tampa) |
| Nikon Z 6 (com 24-70mm f/4) | `nz6.glb` | modelo pronto da comunidade do Meshy, licença CC0 ([post](https://www.meshy.ai/posts/nikon-z6-mirrorless-camera-24-70mm-lens-3d-model-01a16a5f-53cd-71e7-bbe8-a9ec423e4a68)), baixado pelo Victor | comunidade (Meshy 7.1) | 01a16a59-6cb8-735b-8959-e64405690854 | 0 | 7 MB | aprovado (com lente) |

## Avaliação da primeira leva (19/12/2026)

Feita com uma foto de frente só, então o Meshy teve que inventar a traseira e o topo.

- **Todas:** o visor / capô do prisma saiu distorcido (falha em item obrigatório). A traseira é inventada.
  Logos da frente legíveis. Reflexos "pintados" na lente e no corpo (a textura simplificada do jogo atenua).
- **EOS 3000N:** o prata ficou muito claro e liso; a foto de referência é da versão com data (DATE).
- **Sure Shot 80 Tele:** a foto é da versão japonesa (Autoboy BF80), com o nome diferente na frente.

Próximo passo: refazer as quatro no modo multi-imagem com fotos de frente, trás e lado da mesma unidade.

## Segunda leva (19/12/2026), multi-imagem

- **A-1 e Sure Shot 80 Tele:** prisma e formato corretos, marcações legíveis. Entraram no jogo.
- **EOS 40D:** a primeira tentativa (unidade com alça, tarefa 01a28f2e-c8cd-70bd-969c-a5365b639e92) saiu
  deformada porque o Meshy modelou a alça. Refeita com outra unidade sem alça: ficou boa.
- **EOS 3000N:** a tentativa multi-imagem (tarefa 01a28f2e-bc51-7131-a70e-b15741f54c3e) também modelou a alça
  e foi **reprovada**. Todas as fotos achadas na internet têm alça. Refeita com fotos que o Victor tirou da
  câmera dele (fundo branco, sem alça): ficou boa.
- **Lição:** foto com alça, lente com tampa solta ou mão segurando estraga o modelo. Use corpo sem alça.

Total gasto até aqui: 300 créditos (4 de foto única + 6 multi-imagem). Saldo: 345.

## Compressão nova (19/12/2026)

As 4 câmeras foram recompactadas a partir do original do Meshy, sem simplificar a malha (meshopt + WebP 4K).
A versão anterior perdia 93% da geometria e era a causa dos artefatos. Teste extra: uma A-1 em qualidade
máxima (40 créditos, tarefa 01a2908e-7338-72b3-b15f-2adc71e98546) ficou mais limpa, mas ainda não entrou no
jogo. Saldo: 305 créditos.

## Terceira leva (20/12/2026), clássicas do catálogo

Fotos da Kamerastore, corpo sem alça e com tampa, enviadas como arquivo para o Meshy (multi-imagem, 30 créditos cada).

- **New F-1, Nikon F3, Leica M3 e Rolleiflex 2.8F:** formato, visor e marcações corretos; o cromado da M3 aparece com a
  luz da loja. Entraram no jogo.
- **Mamiya 645** (tarefa 01a293c5-06c5-770c-b29f-59e09ebf2c71): **reprovada**. Uma das fotos era da câmera deitada (vista de baixo)
  e o Meshy montou o corpo girado, sem o visor de prisma e com o logo ilegível. Refeita com frente, 3/4 e traseira em pé (tarefa 01a293d0-1edb-7656-8739-586b98fc0169): ficou boa, com prisma e logo legível.
- AE-1, K1000 e OM-1 ficaram para depois: antes de gastar, procurar se já existem na comunidade do Meshy.

Total desta leva: 180 créditos. Saldo: 125.

- **Nikon Z 6:** veio pronta da comunidade do Meshy (CC0, sem gastar créditos). Regra do Victor: só usar modelos da comunidade que batem exatamente com uma câmera do catálogo; se faltar a câmera, incluir no catálogo.

## Sketchfab (23/12/2026), modelos prontos

Licença de todos: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), com crédito ao autor. Baixados em glTF e preparados com
`ferramentas/cameras-prontas.mjs`: só a câmera, de frente e reta, em metros, com quatro versões. Olhados de frente, de lado, de trás e de cima.

| Câmera | Arquivo | Modelo original | Autor | O que mudou | Tamanho | Situação |
|---|---|---|---|---|---|---|
| Pentax K1000 | `k1000.glb` | [ASAHI PENTAX K1000](https://sketchfab.com/models/0e342ea75d9745fdb213658856d69dab) | [LOOWIE](https://sketchfab.com/LOOWIE) | endireitada, vidro da lente escurecido | 1.2 MB | aprovado |
| Leica M2 | `leicam2.glb` | [Leica M2](https://sketchfab.com/models/4ffa9ab7cca84a75837102992464cfed) | [Lucas Garnier](https://sketchfab.com/nocyde) | virada de frente | 1.3 MB | aprovado |
| Canon F-1 | `f1.glb` | [Camera Canon F-1](https://sketchfab.com/models/0c7f6767dec14d4d96d1260a6107fd4e) | [Miguel Adão](https://sketchfab.com/theauditor) | separada da mesa, das fotos e da alça | 2.9 MB | aprovado |
| Pentax ME Super | `mesuper.glb` | [Pentax ME Super](https://sketchfab.com/models/7fbfa0d246c24f78b1ad15335307bac8) | [KuMa Digital Studios](https://sketchfab.com/romay) | textura com mais contraste; tem tampa na lente | 1.3 MB | aprovado |
| Polaroid SX-70 | `polsx70.glb` | [Vintage Polaroid Camera](https://sketchfab.com/models/5aa71a3db5b84906a344c71f7620da3a) | [Fredrik](https://sketchfab.com/kird3rf) | endireitada | 2.2 MB | aprovado |
| Yashica-Mat 124G | `ymat124.glb` | [Yashica Mat - 124 G Camera](https://sketchfab.com/models/31564ba77f5a468c911c1573869b5f69) | [Dungar Singh Balecha](https://sketchfab.com/DungarSinghBalecha) | virada de frente | 3.0 MB | aprovado |
| LOMO LC-A | `lomolca.glb` | [LOMO Compact-Automat / ЛОМО Компакт-Автомат](https://sketchfab.com/models/6e8ddc7fe9f04bcf90c04d3e0f519a1d) | [epavlenko](https://sketchfab.com/epavlenko) | separada do filme e da caixinha | 0.6 MB | aprovado |
| Fujifilm Instax Mini 8 | `instax8.glb` | [Instax Mini 8 Instant Camera](https://sketchfab.com/models/606912cf09074dcbb35f6c4a3842d528) | [mariainggrid](https://sketchfab.com/mariainggrid) | textura com mais contraste; tem adesivos do dono | 0.8 MB | aprovado |
| Fujifilm X-T2 | `xt2.glb` | [Fujifilm X-T2 camera](https://sketchfab.com/models/c9782122f2844529b35ff49324a214bd) | [Sander_Casier](https://sketchfab.com/Sander_Casier) | virada de frente | 1.8 MB | aprovado |
| Fujifilm X-T30 | `xt30.glb` | [FUJIFILM X-T30 Camera](https://sketchfab.com/models/561e7ea0b8f74d388c6a5f55be2b27a2) | [Metazeon](https://sketchfab.com/Metazeon) | sem o prato de tripé, com vidro liso na lente | 4.4 MB | aprovado |
| Canon EOS 5D Mark IV | `5d4.glb` | [Canon EOS 5D Mark IV](https://sketchfab.com/models/33001ed6f05042d89ac8690ffaaed0a4) | [RAW](https://sketchfab.com/ocbsketch) | com lente 24-105 mm | 1.2 MB | aprovado |
| Canon EOS 60D | `60d.glb` | [Canon EOS 60D + EF 85mm f/1.4l IS USM Lens](https://sketchfab.com/models/80f7a79909b3492c82e7ebab76f0c93f) | [Loïc ALIX](https://sketchfab.com/loic.alix) | com lente 85 mm | 2.0 MB | aprovado |
| Canon PowerShot G9 X Mark II | `g9x2.glb` | [Canon PowerShot G9 X Mark II Digital Camera](https://sketchfab.com/models/c91d721ba8c6499381005d9fa608927d) | [lion.gelders](https://sketchfab.com/lion.gelders) | virada de frente | 1.1 MB | aprovado |
| Nikon D5200 | `nd5200.glb` | [Nikon D5300](https://sketchfab.com/models/48571132f5e2443998e97fa3a498d816) | [mjkzz](https://sketchfab.com/mjkzz) | endireitada; o título diz D5300, mas a plaqueta do corpo é D5200 | 3.6 MB | aprovado |
| Hasselblad 503CX | `h503cx.glb` | [Hasselblad 503 CX](https://sketchfab.com/models/9e8ca8a62e6b4cc4b7d8206512cd3fe1) | [Salome_Vandereyt](https://sketchfab.com/Salome_Vandereyt) | a original é a edição azul e dourada: cores trocadas para o preto e cromado comum | 1.3 MB | aprovado |
| Ihagee Kine Exakta | `exakta.glb` | [Kine Exakta I 1936 Camera](https://sketchfab.com/models/4aa74d2972464362b42ac33a5a7fcad5) | [Arthur Krut](https://sketchfab.com/OptiCube) | virada de frente | 2.2 MB | aprovado |
| Zorki 4 | `zorki4.glb` | [Camera Zorki - 4](https://sketchfab.com/models/62829a25b4634d63a2ba2b0220335b3e) | [Dmitry Siromaha](https://sketchfab.com/Siromaha_Dmitry) | nome gravado acrescentado | 0.4 MB | aprovado |
| Pentax K-1 | `k1.glb` | [PENTAX K-1 DSLR](https://sketchfab.com/models/19d8c0bf6c814424a6a0dd54d726e475) | [tuma_youzyo/T_Y](https://sketchfab.com/tumayouzi) | sem o para-sol, letreiro "Pentax" corrigido | 1.6 MB | aprovado |
| Canon EOS 4000D | `4000d.glb` | [Camera CANON EOS 400D](https://sketchfab.com/models/c8c3f307e93f4c829d579d1b369e6b02) | [santy](https://sketchfab.com/Santy) | o título diz 400D, mas a plaqueta do corpo é 4000D | 1.2 MB | aprovado |
| Canonet QL19 | `ql19.glb` | [Canonet QL19](https://sketchfab.com/models/c9374f2235414d5e906d99e007cb0f22) | [aaa888](https://sketchfab.com/aaa888) | vidro liso na lente | 2.5 MB | aprovado |
| Minolta X-300 | `x300.glb` | [Minolta X-300](https://sketchfab.com/models/1a6f1b545dbb442386e8365c55e8a6ce) | [radovan_stastny](https://sketchfab.com/radovan_stastny) | virada de frente | 1.6 MB | aprovado |
| Pentax H2 | `ph2.glb` | [Vintage Camera ~ Asahi Pentax H2](https://sketchfab.com/models/a2d73560b1a841b59875cf2581ffd8cf) | [Robin Vandenberghe](https://sketchfab.com/RobinVandenberghe) | sem a alça | 2.5 MB | aprovado |
| Mamiya C330 Professional | `mamc330.glb` | [Old Mamiya C330 from the attic](https://sketchfab.com/models/42707b8310644ce4b852d07cb7bbed40) | [GaelDEFRANCA](https://sketchfab.com/GaelDEFRANCA) | virada de frente | 5.1 MB | aprovado |
| Yashica T4 | `yt4.glb` | [Yashica T4 camera](https://sketchfab.com/models/e7796bd4dc52430c937df13442a49cc3) | [mokrbli](https://sketchfab.com/mokrbli) | separada da segunda câmera, do filme e das pilhas | 3.0 MB | aprovado |
| Kiev 60 | `kiev60.glb` | [Kiev 60 Film Camera - Artec Spider 3D Scan](https://sketchfab.com/models/919baf919de3479eb345090e59fbb832) | [GoMeasure3D](https://sketchfab.com/gomeasure3d) | endireitada, malha reduzida | 3.5 MB | aprovado |
| Holga 120 | `holga120.glb` | [Old Dirty Holga GCNF120  .::RAWscan::.](https://sketchfab.com/models/6acbec139ac04331992e2b60e234712f) | [Andrea Spognetta (Spogna)](https://sketchfab.com/spogna) | endireitada | 3.9 MB | aprovado |
| Pentax Spotmatic F | `spotf.glb` | [Asahi Pentax Spotmatic F Camera](https://sketchfab.com/models/7605159a1d10491892e58d11b63ce6ba) | [Remco Jacobs](https://sketchfab.com/RemcoJacobs) | virada de frente | 1.9 MB | aprovado |

Descartados depois de baixar: [Nikon D7100](https://sketchfab.com/models/7496348a0eb944c183d0185860cc9982) (sem logo, cor errada) e as câmeras de
[5 Versions Of Camera](https://sketchfab.com/models/c585f0f389184b4a8dfda4bb179b328f) (parecem a AE-1, mas trazem "Smile" no lugar do nome).
Descartada pela imagem: [Nikon FM2](https://sketchfab.com/models/3e8386792c334c5189e0c589979df232) (sem textura).

## Feitas por código
| Câmera | Arquivo | Receita | Tamanho | Situação |
|---|---|---|---|---|
| Olympus OM-2 (1975) | `om2.glb` | [`ferramentas/om2`](../../ferramentas/om2/LEIAME.md), sem Meshy; número de série inventado | 0,7 MB | em teste na prévia |
