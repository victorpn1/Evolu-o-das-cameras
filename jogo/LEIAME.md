# Kamera Mori (jogo 3D)

Loja de câmeras usadas em 3D, para jogar no navegador do computador.
Link: https://victorpn-ai.github.io/Evolu-o-das-cameras/jogo/

Fica separado do site: nada aqui passa pelo `construir.py`. O service worker do site ignora a pasta `jogo/`.

## Versão
O número aparece na tela de entrada e nos ajustes (tecla K); clicando nele, abre o que mudou. Vem de `versoes.js`.
- Quem numera é o semantic-release, no GitHub, depois de cada merge na main (`.github/workflows/versao.yml`, `.releaserc.json`). Ele lê os títulos dos commits, grava a entrada em `versoes.js`, cria a tag `vX.Y.Z` e a página em Releases. Ninguém edita `versoes.js` à mão.
- O título do commit decide o número, e vira a frase de "o que mudou" no jogo, então escreva para quem joga:
  - `rodada: loja e templo refeitos`: sobe o primeiro número (10.0.0).
  - `feat: chuva em Kamakura`: novidade, sobe o segundo (9.3.0).
  - `fix: porta da oficina abria ao contrário`: conserto, sobe o terceiro (9.2.1). `perf:` também.
  - `docs:`, `chore:`, `ci:` ou título sem prefixo: não gera versão. Mudança só do site (catálogo, páginas): `feat(site): ...`, que também não gera.
  - Um merge com vários commits gera uma versão só, pelo maior deles. Use merge comum, não squash, para os títulos chegarem à main.
- Antes do merge: `python3 ferramentas/conferir_versao.py` (roda também em todo PR). Reclama se o jogo mudou e nenhum commit gera versão.
- `versao.js` confere o site ao abrir, a cada 5 minutos e ao voltar para a aba. Se há versão mais nova que a que está rodando (o navegador guarda os arquivos por uns 10 minutos), avisa e mostra o botão "Atualizar agora".
- Na prévia aparece "Prévia da versão", sem conferir o site.

## Arquivos
- `index.html`: tela de entrada e estilos dos painéis.
- `jogo.js`: a loja (armários de vidro, ilha no meio, caixotes de junk, balcão, bandeirinhas, papéis, luzes) e o andar em primeira pessoa. Se o navegador não deixar travar o mouse, olha-se arrastando.
- `estoque.js`: o sorteio do estoque. Lê as câmeras (`dados/cameras.json`) e as lentes do site (`dados/lentes/*.json`), separa por seção e entrega uma peça para cada lugar da loja, com mais chance para as antigas.
- `provisorias.js`: o desenho em código das câmeras (15 formatos) e lentes (5) que ainda não têm modelo 3D. Cada formato tem três níveis de detalhe (longe, meio, perto e na mão), e só entra no desenho o que está à sua frente. Depois de mudar um deles, rode `ferramentas/conferir-provisorias.js`, que confere as medidas e salva uma folha com todos.
- `achados.js`: nota da etiqueta, defeitos escondidos, valor de verdade e compatibilidade de montagem entre lente e câmera.
- `inspecao.js`: os testes que o jogador escolhe, as pistas e o relógio da loja (duração da tarde e minutos de cada teste).
- `carregamento.js` e `carregamento.css`: a tela de carregamento (tira de filme) da abertura, das trocas entre loja, rua e casa e da noite de sono. As fotos de `carga/` saem do jogo com `node ferramentas/fotos-da-carga.js`. Ambiente novo: troque por `viajar(...)`, em `jogo.js`, que só mostra o lugar depois de `aquecer()` preparar tudo.
- `tutorial.js` e `tutorial.css`: o dia 1 guiado (da primeira conversa até dormir). O passo é deduzido do save, da mão e da sacola, então aceita outra ordem, outra peça e recarregar. A primeira câmera é a Canon A-1 (`prepararPrimeira`), com preço e defeito fixos na visita do tutorial. Regra nova na compra ou na avaliação: confira `passoAtual()`. Para ver de novo: "Fazer o tutorial" ou "Começar do zero" na entrada.
- `carteira.js`: dinheiro, compras e o save no navegador.
- `balcao.js`: vender e trocar (regras, preços e a tela do balcão) e os preços do conserto.
- `assistencia.js`: avaliação paga e conserto com o Tanaka-san. `tecnica3d.js`: a oficina dele por dentro (a fachada fica em `escada.js`). `vida-oficina.js`: o que enche a oficina e mostra o dia a dia dele (estante de peças, quadro de fichas, calendário na data do jogo, revistas, coisas da neta). `pechincha.js`: baixar o preço mostrando defeitos.
- `shibuya.js`: o resto da rua: cruzamento com telões, torre redonda, viaduto e trem, gente, carros, árvores com luzinhas e o reflexo no asfalto. Bicicletas, moto, cones e armário elétrico são modelos prontos em `modelos/rua/` (origem em `CREDITOS.md`, preparo em `ferramentas/objetos-da-rua.mjs`, posições em `PRONTOS`). Os carros seguem `CAMINHOS` (viram nas duas pontas e somem atrás dos prédios) e param no cruzamento e na faixa em frente à loja quando o sinal é da gente a pé (`CICLO`). O boneco verde, quem atravessa e o aviso sonoro seguem o mesmo relógio (`acenderSinal`, `RAIAS`, `sinal`).
- `carros3d.js`: os carros da rua (modelos de `modelos/rua/`) e o sorteio a cada volta; esportivo japonês aparece em uma de cada sete (`CHANCE_JDM`). Carro novo: uma linha em `ferramentas/objetos-da-rua.mjs`, uma em `CREDITOS.md` e uma em `COMUNS` ou `JDM`. Depois, `ferramentas/rodas-dos-carros.mjs` solta as rodas (medida da roda em `RODAS`). O trajeto fica em `shibuya.js`.
- `rodas.js`: gira as rodas dos carros e do ônibus conforme o quanto andaram, em qualquer trajeto, e borra os raios em velocidade. Não acrescenta chamadas de desenho aos carros.
- `vending3d.js`: as máquinas de bebida da calçada, feitas em código. Marca, cor e arte de cada uma em `MAQUINAS`.
- `minijogos.js`: os minijogos de mão da bancada e do laboratório. A regra (`REGRAS`) roda sem tela, para medir a dificuldade.
- `compradores.js`: os pedidos de compradores da internet.
- `fotos.js`: formato das fotos e dos rolos no save, e as imagens (IndexedDB).
- `rolo-achado.js`: o rolo esquecido nas câmeras de filme do junk (30% de chance, mais 15 pontos a cada compra sem rolo). Cinco histórias de seis fotos, desenhadas em código na revelação. História nova: uma entrada em `HISTORIAS`. O rolo do Japão (`rolos/japao.js`) usa fotos de verdade e é o primeiro que o jogador acha; para pôr fotos, `ferramentas/fotos-do-rolo.py` tira os metadados e acerta o tamanho.
- `revelacao.js` e `revelacao.css`: revelar em casa (enrolar, temperatura, frascos e o relógio do tanque; erro pode perder fotos, `PERDE`) ou no laboratório do bairro, a caixa de fotos e a tela do mural. Preços e tempos no topo.
- `laboratorio3d.js`: o mural da sala e o laboratório sobre a banheira. Se os móveis mudarem, ajuste `MURAL` e `BANHEIRA`.
- `passeio.js` e `passeio.css`: os passeios para fotografar (painel da estação, câmera na mão, visor e ajustes). `estacao3d.js`: a entrada da estação na rua. Veja "Passeios para fotografar".
- `camera-foto.js`: o que cada câmera do site sabe fazer (visor, lente, fotômetro, tempos, flash). `disparo.js`: a foto em si, com foco, tremor, grão e defeitos, e a nota. `pedidos.js`: as encomendas (quem pede, que foto serve, quanto paga). `encontros.js`: o cliente de retrato, que chama você na chegada e o leva até o fundo da foto (`rota.js`: o caminho; `roteiros.js`: o que ele conta). `correio3d.js` e `entrega.js`: a caixa de correio da rua, onde se entrega. `melodias.js`: a melodia de partida das estações.
- `sorte.js`: as regras da oração, sem tela (pedidos, papéis, gestos). `oracao.js` e `oracao.css`: a tela dela, igual no Sensō-ji e no santuário. `omikuji.js`: tirar a sorte no Sensō-ji (tubo, palito, gaveta, papel e varal). `maos.js`: as mãos de quem joga, presas à câmera, na oração e na sorte. `templo3d.js`: o que se faz com as mãos no Sensō-ji (`passeios/templo.js`), a pé de casa ou pela estação da rua.
- `passeios/`: um arquivo por lugar, `base.js` (céu, água, plantas, gente, luz), `chegada.js` (rua com ponto de ônibus, casas, cidade ao longe e serras em volta), `prontos.js` (carros, bicicletas, motos, cones e máquinas de bebida prontos, os mesmos da rua da loja; quem usa devolve `pronto: prontos.pronto()` para o carregamento esperar), `cidade.js` (prédios, vitrines, letreiros e filas de prédios de Shibuya) e `calendario.js` (estações, festas, clima e acontecimentos).
- `qualidade.js`: os níveis Baixa, Média e Alta, o Automático e o que cada um muda. `ajustes.js`/`ajustes.css`: a tela de ajustes (tecla K).
- `passeios/chuva.js`: os dias de chuva. `chover()` (riscos em volta da câmera, com áreas cobertas), `chaoMolhado()` (reflexo do chão, posto por cima do material que o piso já tem) e `naFoto()` (como a gota sai em cada exposição e com flash). Serve aos passeios, à rua da loja e à varanda.
- `passeios/miudezas.js`: o que cada loja deixa na porta e cada casa guarda no quintal (engradados, caixas, vassoura, vasos, bicicleta), desenhado por instância. `rua()` de `chegada.js` já põe diante das fachadas do trecho `ver`; em outro lugar, `criarMiudezas(prontos)`, `por(...)` e, no fim, `fechar()`. `C.cavalete(..., { aviso: [linha, linha] })` fecha uma calçada com o motivo escrito: quem anda por ela (`pts`) tem de dar meia-volta antes.
- Shibuya em pedaços: `passeios/shibuya.js` (planta, ruas, sinais e gente), `shibuya-pecas.js` (saguão com catracas, escada do metrô, jardim, torre redonda e terminal de ônibus), `cidade.js` (prédios e lojas de qualquer rua), `vitrines.js` (o interior das lojas: não há móveis de verdade, o vidro calcula na placa de vídeo a sala que se veria daquele ângulo, então uma rua inteira de lojas custa poucos triângulos) e `onibus3d.js` (o ônibus urbano, usado em todos os lugares). Os lotes de Shibuya usam `criarLotes(cena, { juntar: true })`: materiais lisos e letreiros parados viram poucas malhas; não mude a cor nem o desenho de um material depois de fechar o lote.
- `ambientacao.js`: o que dá profundidade ao interior da loja: chão de vinil, caixotes e cestos vazados, caixas de papelão, bandeiras de pano, mural de fotos, o depósito atrás do balcão e a sombra dos cantos (`sombrear`, calculada uma vez com os volumes de `solido`). Usa sorteio próprio, para não mexer no da loja.
- `loja-vida.js`: o que se juntou na loja do Mori-san em cinquenta anos (estante de revistas, tripés, acessórios pendurados, balcão cheio, avisos, espelho, piso). É só para ver; usa sorteio próprio, para não mexer no estoque.
- `materiais-loja.js`: o uso nos materiais da loja. `gastar(material, {...})` põe veio, risco, encardido e canto gasto lendo o tamanho real da peça, sem mexer no desenho dela; `vidroUsado()` põe dedo e pó no vidro. A figura vem de `ferramentas/loja/marcas.py`. Material clonado perde o efeito: aplique depois de clonar.
- `loja-uso.js`: o acabamento da loja. O que envelhece (ar-condicionado, forro, caminho no piso), o que se mexe (vento do ar nas bandeiras e fitinhas, relógio com a hora do jogo) e o que muda por causa de quem joga: carimbo 済 e marca no pó do que foi comprado, câmera vendida (`SAVE.naLoja`) em revisão na cômoda até três visitas depois, foto de 1974 no prego. Só para ver: não altera estoque nem preço.
- `papeis.js`: etiquetas de preço, cartões de marca, avisos à mão, revistas e livros. Etiqueta limão é só visual (preço riscado inventado); o papel pardo manchado é a pista do preço antigo, e nenhum outro papel usa esse tom.
- `letras.js` e `letras/`: fontes de escrita à mão, Klee One e Yusei Magic (licença OFL, Google Fonts), só com os caracteres usados. Texto novo em japonês no jogo: rodar `ferramentas/letras.py`.
- `conveniencia.js`: a loja de conveniência アオゾラ (AOZORA, marca inventada) na calçada, que se vê pelo vidro mas não abre. Lugar em `CONVENIENCIA`, em `escada.js`.
- `assado.js`: luz calculada na montagem, por vértice, para ambientes que só se veem de fora (conveniência, estação e depósito). Não acende lâmpada nenhuma na cena.
- `escada.js`: o lado de fora da loja (patamar, escada até a calçada e a rua à noite) e a porta de correr. Veja "Lado de fora".
- `vendedor.js`: o Mori-san atrás do balcão (corpo em código, no mesmo padrão das outras pessoas; gestos, cabeça que acompanha você, boca que segue o texto).
- `corpos.js`: os tipos de pessoa (`TIPOS`), o shader das juntas e os lotes instanciados. Cada tipo tem três malhas: de perto (dedos, tecido em relevo e contorno), média e de longe. As distâncias `traco` e `perto` ficam em `qualidade.js`. `estatua()` devolve uma pessoa parada, para o que se vê só de fora.
- `figurino.js`: de que cada corpo é feito: rosto, penteados, roupas, mãos e acessórios. Peça nova entra aqui. `formas.js` tem as formas básicas (tornos, tubos, painéis) e as cores; `tecidos.js` desenha os tecidos em código e o contorno fino.
- Para ver uma pessoa de perto, em qualquer ângulo, gesto e nível: `ferramentas/desfile/`. Confira cada peça de frente, de lado e de costas.
- `gente.js`: o jeito das pessoas da rua, dos passeios e do templo (caminhar, desviar de você, parar, posar, gestos). `posicionar(t)` só depende do instante, por causa das fotos; as decisões ficam em `reagir()`, uma vez por quadro.
- `papo.js`: as falas de quem passa e o pedido de retrato. O Victor aparece num lugar por dia (`visitaDe`); com `?victor` no endereço, em todos. A Tuanny vem com ele (`com`, em `corpos.js`): na loja espera perto da porta; nos passeios os dois andam pelo caminho marcado com `visita: true` em cada lugar.
- `fregueses.js`: os outros clientes da loja (no máximo dois), que andam pelos corredores, olham as vitrines e abrem caminho. Não levam peças do estoque.
- `conversa.js` e `conversa.css`: o que ele diz e a caixa de diálogo.
- `ferramentas/conferir-atravessados.js` (na raiz do repositório): abre a loja e lista os objetos que se atravessam, com cartazes, avisos, cartões de marca e livros conferidos um a um. Rode depois de mudar móveis, caixotes ou modelos. Cada modelo 3D precisa do campo `medidas` em `modelos.js`, para a loja reservar o espaço dele.
- `CHECKLIST-NIVEIS.md`: o que todo cenário precisa ter antes de ficar pronto. `ferramentas/rever-nivel.js` (na raiz do repositório) fotografa um lugar pelos olhos do jogador para essa conferência, e o agente `.claude/agents/game-designer.md` faz a revisão. `FONTES-LIVRES.md`: de onde baixar modelos e sons, e com que licença.
- `guia.js` e `guia.css`: o guia "Como jogar" (tecla G ou botão da entrada), em 15 páginas. Os números das regras vêm de `carteira.js`, `inspecao.js` e `balcao.js`; as fotos de `guia/` saem do jogo com `node ferramentas/fotos-do-guia.js`. Tecla ou regra nova: atualize a página dela.
- `musica.js` e `musica.css`: as músicas de fundo, a tecla M e o volume (guardados no navegador). As músicas (`musica/`) são originais: a da loja sai de `python3 ferramentas/musica.py` e as dos outros lugares, de `python3 ferramentas/trilhas.py`, com os instrumentos FluidR3 GM (de Frank Wen, licença MIT).
- `sons.js` e `sons/`: a voz do Mori-san e o som dos testes de disparo e de foto, que muda conforme a câmera e o defeito. Tudo sai de `ferramentas/sons.py`: os obturadores são sintetizados e a voz é gerada pelo Kokoro-82M (Apache 2.0), voz `jm_kumo`, treinada com a leitura de "Kumo no ito" do corpus [Koniwa](https://github.com/koniwa/koniwa/blob/master/source/tnc/tnc__kumonoito.txt) (CC BY).
- Loja: `luz-loja.js` (luz gravada numa caixa de pontos, com o tom em `TOM`; mudou armário, balcão, bancada ou lâmpada, grave de novo com `ferramentas/loja/gravar.sh`; o estoque pode mudar à vontade). Ao vivo ficam só três lâmpadas, para a sombra nítida. Peça posta na loja depois da montagem recebe a luz quando se chama `atualizarSombras()`.
- Sensō-ji de perto: `luz-templo.js` (luz gravada em caixas de pontos; mudou parede, coluna, balcão ou lâmpada, grave de novo com `ferramentas/templo/gravar.sh`), `materiais-templo.js` (texturas neutras sobre as cores de `sensoji.js`), `passeios/folhagem.js` (cercas vivas e moitas) e `passeios/rastros.js` (a avó e o neto, marcas de uso, vento). `SAVE.bone`: "mao" enquanto se leva o boné, depois o dia em que foi entregue.
- `ambiente.js` e `sons/ambiente/`: o som de cada lugar (música, fundos contínuos, sons soltos e passos). `jogo.js` só chama `andar()`; os passeios avisam pelos eventos `som:lugar` e `som:efeito`, explicados no começo do arquivo. O aviso sonoro dos semáforos só toca com o boneco verde aceso, sem piscar: quem manda é a luz (`sinal()` da rua e do lugar), nunca um sorteio. Tudo sai de `ferramentas/ambientes.py`, e `ferramentas/conferir-ambientes.js` confere no jogo. Origem: sintetizados no próprio arquivo; vozes do Kokoro-82M (`jm_kumo`, `jf_gongitsune`, `jf_nezumi` e `jf_tebukuro`, treinadas com o corpus [Koniwa](https://github.com/koniwa/koniwa), CC BY) na conversa ao fundo e no aviso da estação; e gravações CC0 do OpenGameArt: [parque](https://opengameart.org/content/park-ambiences) (Thimras), [pássaros](https://opengameart.org/content/ambient-bird-sounds) (isaiah658), [cigarras](https://opengameart.org/content/cicada-sounds) (syncopika), [ondas](https://opengameart.org/content/sea-and-river-wave-sounds) (RandomMind), [chuva](https://opengameart.org/content/amb-rain-loop-1) (XeonFolf), [passos](https://opengameart.org/content/fantozzis-footsteps-grasssand-stone) (Fantozzi) e [estrada, metal e madeira](https://opengameart.org/content/100-cc0-sfx-2) (rubberduck). O sinal dos semáforos (`semaforo-1`, o cuco; `semaforo-2`, o pintinho) foi gravado no Japão e vem do freesound: [Miyoshi](https://freesound.org/people/hrhk/sounds/98154/) (hrhk, CC0) e [Quioto](https://freesound.org/people/MrAuralization/sounds/162144/) (MrAuralization, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)), com corte, filtro de graves e volume ajustados.
- `modelos.js`: lista dos modelos 3D (.glb), ligados à câmera do site pelo id da ficha.
- `marcas.js`: faixas e placas que mostram a área de cada marca nas estantes.
- `modelos/`: onde ficam os arquivos .glb.
- `objetos3d.js` e `modelos/casa/`: objetos prontos da casa, da loja e da oficina (caixa registradora, telefone, cama, banheira, pia, geladeira, sapatos, plantas…), com a posição de cada um. Origem e licença em `modelos/casa/CREDITOS.md`. Um novo: ponha o original e as medidas em `ferramentas/objetos-da-casa.mjs`, rode e adicione uma linha em `LUGARES`.
- `vendor/`: Three.js r187 (licença MIT em `vendor/LICENSE-three.txt`).

## Estoque sorteado
A cada visita a loja sorteia, entre as câmeras do site, o que vai em cada lugar, respeitando a seção:

| Lugar | O que vende |
|---|---|
| Armário da frente (ミラーレス MIRRORLESS) | mirrorless |
| Parede esquerda, perto da porta (レンズ LENSES) | só lentes (as 363 do site) |
| Parede esquerda, fundo (デジタル一眼 DSLR) | DSLRs |
| Fundo (レンジファインダー · 中判) | telemétricas e médio formato (TLR, Hasselblad...) |
| Parede direita (コンパクト COMPACT) | compactas de filme, digitais e instantâneas |
| Ilha, lado esquerdo (一眼レフ SLR) | SLRs de filme 35 mm |
| Ilha, lado direito (動作確認済 TESTED OK) | de tudo; a prateleira com plaquinha vermelha mostra as câmeras com modelo 3D |
| Caixotes de junk | câmeras e lentes baratas (até US$ 150), por 20% a 50% do valor de mercado, no estado (`PRECO_JUNK`). Em cerca de metade dos dias cai uma rara, por 15% a 35% do valor, ou quase de graça (`RARA_NO_JUNK`) |
| Vitrine do balcão | as raridades (a partir de US$ 800) e, na prateleira de cima, lentes caras (a partir de US$ 600) |

### Áreas de cada marca
Dentro de cada armário (que já é de um tipo só), as peças ficam juntas por marca. `zonas()` em `estoque.js` divide as prateleiras entre as
marcas conforme o quanto cada uma aparece no sorteio e quantos modelos tem; as pequenas vão para "Outras marcas". No armário do fundo,
a coluna da esquerda é das telemétricas e a da direita, do médio formato. `marcas.js` desenha a faixa colorida de cada prateleira e a
placa no começo de cada área (cores e nomes em japonês na lista `MARCAS`). As lentes seguem a marca da área.

### Surpresas nas vitrines
Números em `SURPRESAS` (`estoque.js`). As raras por engano do junk são à parte.
- **Etiqueta antiga**: 1,5% das câmeras (e 0,15% das lentes) dos armários têm o preço de anos atrás, de 35% a 55% do mercado. O papel é pardo e manchado, e o Mori-san conta em que canto está uma delas.
- **Joia**: 1% das câmeras dos armários é muito rara ou lendária, pelo preço de mercado, se a marca da área tiver uma. Somando com o sorteio comum, sai uma lendária nos armários a cada 1 ou 2 visitas (antes, 2 a 3).
- **Peça do dia** (本日の一品): em 35% das visitas, a vitrine do balcão abre com uma muito rara ou lendária.

A fileira da frente de cada armário mistura câmeras e lentes do site, e as lentes em pé no fundo também são do estoque: tudo dá para pegar e testar.
Cada peça tem a sua etiqueta, com o nome, a nota em japonês (美品, 良品, 並品, ジャンク) e o preço. As etiquetas são desenhadas em poucas texturas grandes (`montarEtiquetas`).
Os caixotes de junk ficam numa bancada baixa, inclinados para o corredor, para dar para ver dentro.

**Física dos caixotes** (`fisica.js`, motor Rapier 0.19.3 em `vendor/rapier/`): as peças dos dez caixotes têm peso e forma. Antes de a loja
aparecer, elas caem e se acomodam (uns 0,5 s); depois, tirar, devolver ou remexer (tecla R) mexe só com aquele caixote, e a pilha volta a dormir.
Parada, não custa nada. `?fisica=0` no endereço desliga, para comparar. Câmera nova com modelo 3D: rode `ferramentas/cascos.js`, que grava o
contorno dela em `cascos.js` (sem isso, vale a caixa simples da provisória).
Peça junk ou com marcas de uso aparece empoeirada, e lente com fungo ou névoa tem o vidro um pouco leitoso: é a pista para testar contra a luz.
O sorteio dá mais peso às peças antigas (antes de 1980 valem 6, até 1995 valem 4, até 2008 valem 1,5, depois 0,5 e 0,3),
então a loja tem mais câmera de filme que digital. Os armários de DSLR e mirrorless têm menos câmeras e mais lentes.

Câmera sem modelo 3D aparece com um modelo provisório da forma dela (SLR, DSLR, mirrorless, telemétrica,
compacta, médio formato ou TLR), e também dá para pegar e ver a ficha. Quando a câmera ganha um .glb em
`modelos.js`, ela aparece com o modelo 3D em qualquer lugar onde for sorteada. As câmeras atuais sem preço de usada no site usam 83% do lançamento
(`LANCAMENTO` em `estoque.js`); a Ur-Leica e a Nikon I são peças de museu e não aparecem à venda. O preço sai da faixa
"usada hoje" do site convertida em iene. Para repetir um sorteio, abra `jogo/?semente=123`.

## Achados: testes, pistas e relógio
Cada peça sai do sorteio com uma nota de etiqueta (美品 Excelente, 良品 Bom, 並品 Com marcas de uso, ジャンク Junk) e,
às vezes, defeitos escondidos: fungo, névoa, obturador travado, fotômetro morto, prisma manchado, sensor sujo,
óleo nas lâminas, separação de bálsamo e outros (lista em `achados.js`). No junk quase tudo tem defeito; nas vitrines
só 16% (o vendedor deixou passar); nas raras, 6%.

Com a peça na mão, a ficha lista os testes que servem para ela, e o número faz o teste (`inspecao.js`):

| Teste | Minutos | O que pode revelar |
|---|---|---|
| Olhar contra a luz | 10 | fungo, névoa, risco, bálsamo, poeira |
| Disparar em 1 s e em 1/1000 | 15 | obturador travado, velocidades lentas |
| Abrir a porta e a tampa da pilha | 15 | espuma desfeita, corrosão |
| Olhar pelo visor | 10 | prisma manchado, fotômetro morto |
| Ligar e fazer uma foto (digital) | 15 | não liga, sensor sujo, erro no cartão |
| Ver o menu e a tela (digital) | 10 | muitos disparos, tela riscada |
| Girar os anéis (lente) | 10 | foco duro, óleo nas lâminas |
| Encaixar numa câmera (lente com AF) | 15 | foco automático morto |

O jogo mostra só a **pista**, sem o nome do defeito, o valor ou um veredito. O jogador compara com a faixa "usada hoje",
que a ficha mostra também em iene. Couro e borracha soltos aparecem de graça, só de pegar a peça. Câmera que não liga e
obturador travado escondem o que mais aquele teste mostraria. A resposta vem na avaliação do técnico (paga):
defeitos, valor e se foi achado ou cilada.

**Relógio:** a visita vai das 14:00 às 18:00, e só os testes gastam tempo (dá para uns 20). Depois disso não dá mais para testar,
mas dá para pagar, negociar e ir dormir em casa. A hora e os testes feitos ficam no save, então recarregar a página não devolve
tempo. O botão **Modo livre** da tela de entrada desliga o relógio.

Fungo, névoa e riscos aparecem desenhados no vidro da lente depois do teste contra a luz. O preço da etiqueta varia de -15% a +20% em cima do valor de mercado.

## Lentes e compatibilidade
A ficha da lente mostra encaixe, focal, abertura e a dica de compra do site. A parte "Compatibilidade" diz se ela serve
na última câmera que você pegou (direto, com adaptador, com recorte ou não serve) e em quantas câmeras da loja ela encaixa. Se encaixar direto numa câmera sua, a ficha avisa.
Encaixe com muitas lentes antigas no site (o Canon FD) pesa menos no sorteio, para não tomar as prateleiras: `PESO_ENCAIXE`, em `estoque.js`.
A ficha da câmera diz quantas lentes da loja servem nela. As regras vêm da mesma tabela de flanges do site.
F abre a lente na aba Lentes do site.

## Comprar (carteira, sacola e caixa)
Você começa com ¥80,000 (`carteira.js`). Com a peça na mão, **C** põe na sacola (ela some da prateleira).
**Tab** mostra a sacola e as últimas compras; com a sacola aberta, o número da peça devolve ela à prateleira.
Para pagar, fique na frente do balcão do fundo, à direita, e aperte **B**. Se não der o dinheiro, o jogo avisa quanto falta.
As raridades da vitrine do balcão ficam trancadas: ao pegar, o vendedor abre a vitrine e te entrega.

Carteira, número de visitas, total gasto e compras ficam salvos no navegador (localStorage, chave `kameraMori.v1`).
A sacola não fica salva: o que não foi pago volta para a prateleira quando você sai.
A ficha avisa quando você já tem aquela câmera ou lente. Para começar do zero, abra `jogo/?zerar=1`.

## Assistência técnica
O Tanaka-san tem a oficina dele na rua, na porta ao lado da escada (田中カメラ修理). Suba, chegue perto da porta e aperte **E**. A oficina é uma cena à
parte (`tecnica3d.js`), e as regras ficam em `assistencia.js`. Ele só atende peça que já é sua: a
certeza sobre os defeitos vem depois de pagar, e esse é o risco da compra. Lá dentro, clique nele ou aperte **V**; **E** na porta volta para a rua:
- **Avaliar:** diz os defeitos e o valor. Custa ¥500 mais 5% do que você pagou, até ¥8,000 (`AVALIACAO`). Se faltar dinheiro, ele aceita o que
  você tiver.
- **Consertar:** cada defeito tem um custo fixo mais uma parte do valor (`CONSERTO`, em `balcao.js`). Paga na hora, fica pronto na próxima visita.
  Risco no vidro e separação de bálsamo não têm conserto. Junk consertada por inteiro vira 並品.

## Pechinchar
Com a peça na sacola, a conversa com o Mori-san tem "Dá para baixar o preço?". As regras ficam no começo de `pechincha.js`:
- O jogador escolhe o que mostrar entre o que já descobriu (à vista ou pistas dos testes). Mostrar uma pista normal gasta a paciência dele.
- O desconto é 60% do que o defeito tira do valor (35% no junk), somando no máximo 50% do preço (35% no junk).
- Insistir dá mais 40% de desconto em metade das vezes. Se falhar, metade do desconto volta. Com 3 mancadas ele para até a próxima visita.
- Preço combinado, argumentos usados e paciência ficam no save: recarregar não dá outra chance.

## Vender e trocar (balcão)
Na frente do balcão do fundo, à direita, **V** abre a lista do que é seu (`balcao.js`). As regras ficam no começo do arquivo:
- **Vender:** a loja paga 60% do valor de verdade se a peça funciona e 45% se tem defeito sério (`PAGA`). O botão pede um segundo clique.
- **Trocar:** com algo na sacola, dá para usar peças suas como parte do pagamento, e a loja paga 15 pontos a mais (`BONUS_TROCA`).
  Se a troca valer mais que a sacola, a diferença volta em dinheiro, pelo preço de venda.
- A loja compra 3 peças por visita (`POR_VISITA`), entre vendas e trocas, e não compra de volta no mesmo dia o que vendeu.
- Toda peça comprada precisa da avaliação do técnico antes de vender ou consertar. É ela que revela os defeitos e o valor.
- Quem fica sem dinheiro e sem nada para vender recebe um adiantamento até ¥5,000 (`MINIMO`).

**Dias:** para passar o dia, vá para casa e clique na cama. Você acorda em casa no dia seguinte, com estoque novo na loja, a oficina pronta e o resultado
dos anúncios. O dia fica em `SAVE.dia`: um inteiro que começa em 1 e só sobe dormindo (`visitas` também sobe, e com `?semente=` sobe sozinho).
Recarregar a página continua a mesma visita: mesmo estoque, sem o que você já levou (a semente fica no save).
Peça vendida sai da estante e aparece no álbum como "já foi sua".

Numa simulação de 400 visitas, quem olha 20 peças de junk e revende as 3 melhores lucra uns ¥39 mil por visita (mediana).
Comprar junk às cegas para revender dá prejuízo médio de uns ¥1,200 por peça.

## O vendedor
O Mori-san, dono da loja, fica em pé atrás do balcão. Mire nele e clique (ou **E**) para conversar; as opções se escolhem pelo
número, ou com W/S e E. Conversar não gasta tempo da tarde. As falas ficam em `conversa.js`:
- **Chegou alguma coisa boa?** A peça mais rara da vitrine e uma pista por visita sobre uma rara que caiu no junk (só a marca e o canto).
- **Estou procurando…** Acha no estoque de verdade a mais barata do tipo pedido e a melhor que cabe na carteira, e diz onde estão. Para as três últimas câmeras que você comprou, procura lente que encaixa direto, também por tipo (grande-angular, normal, tele ou zoom).
- **O que me diz da…** Fala da última peça que você pegou e indica uma lente que encaixa nela.
- Dicas de teste, histórias da loja, e atalhos para pagar e para o balcão de negócios.

Ele não conta defeito nem diz se o preço é bom antes da compra: isso é o jogo.

É um senhor montado em código com as peças de `figurino.js`, sem arquivo de modelo: as cores ficam em `COR` e os gestos em `POSES` (`vendedor.js`).

## Bancada em casa e venda online
Em casa, **B** (ou clique na mesa) abre a bancada e **V** (ou clique no notebook) abre a venda online. As regras ficam em `oficina.js`,
a tela em `bancada.js` e a mesa 3D em `bancada3d.js`.
- **Testar em casa:** mostra os defeitos que as suas ferramentas alcançam. Se não sobrar nada escondido, vale como a avaliação do técnico.
- **Consertar:** de 3 a 5 passos por defeito (`TRABALHOS`), cada um um minijogo de `minijogos.js`: mira, firmeza, ordem ou sintonia. O 1º erro tira 8% do valor (`MARCA`) e dá para parar; o 2º quebra a peça (10% a 30%, `QUEBRA`), e aquele defeito passa a ser só do Tanaka-san, 50% mais caro (`QUEBRADA`, em `balcao.js`). Pode surgir um imprevisto (`IMPREVISTO`), que é um passo a mais. Sem erro e com capricho, a peça ganha 5%. O material custa 30% do preço do Tanaka-san. O estrago é salvo na hora: recarregar não desfaz.
- **Pedidos da internet** (`compradores.js`): compradores procuram uma peça (um modelo, uma marca, uma década, um encaixe de lente) com prazo de 3 a 5 dias. Lista no notebook (aba Pedidos, ou **O** em casa) e no celular, na loja (**O**). A resposta vem no dia seguinte; defeito que o comprador não aceita faz a peça voltar.
- **Ferramentas** (`FERRAMENTAS`): o kit básico vem de graça. As outras vão de ¥5,000 a ¥120,000; o microscópio e a bancada de mestre
  liberam as peças acima de ¥50,000 e de ¥200,000. Cada compra aparece na mesa.
- **Vender online:** três preços, cada um com a sua chance por visita (`PRECOS`). O site fica com 10% e o envio custa ¥800. Defeito sério que você
  não conhecia volta como devolução e tira 2 pontos de reputação. A reputação aumenta quantos anúncios cabem (de 2 a 5).
- **Procura na internet** (`demanda.js`): cada câmera e lente tem a sua curva, que muda com os dias. Oscila 7% e às vezes entra em alta (até uns +47%)
  ou em baixa (até uns −37%) por 5 a 9 dias. Ela multiplica o preço online e mexe na chance de vender; a loja do Mori-san não muda. O preço do anúncio
  fica o do dia em que ele entrou no ar. A curva é calculada pelo modelo, pelo dia e por um número do save (`mundo`), sem guardar histórico.

Numa simulação de 40 partidas (4 peças de junk boas por visita), quem conserta e vende online junta as ferramentas aos poucos,
e a última chega por volta da 16ª visita.

## Álbum da coleção e conquistas
**L** abre o álbum (`album.js`): todas as câmeras e lentes do site por seção da loja, das mais raras para as comuns,
com o progresso por nível de raridade. Peça comprada aparece acesa (com a nota e quanto você pagou), peça que você já
pegou na mão aparece meio apagada ("vista na loja") e o resto bem apagado. Filtros: tudo, só as minhas, faltam.
As 21 conquistas (primeira compra, garimpeiro, olho clínico, kit completo, lenda...) são conferidas a cada compra,
teste, avaliação e peça vista, e ficam no mesmo save (`vistas`, `inspecoes`, `conquistas`).

## Casa: a estante da coleção
**H** leva para casa (`casa.js`): um apartamento japonês pequeno com uma estante de 5 prateleiras (cabem 60 peças diferentes) com o que
você comprou, das mais raras para as comuns, começando na altura dos olhos. Câmera com modelo 3D aparece com ele
(versão "perto"); as outras, com uma miniatura da forma delas. Cada peça tem etiqueta com nome, raridade, nota e
quantas você tem. Você anda pela casa como na loja (WASD, mouse, Shift, X); clique ou E numa peça mostra a ficha, na mesa abre a bancada
e no notebook abre a venda online. A roda aproxima o olhar; H volta para a loja. As peças básicas dos modelos ficam em `formas3d.js`.
A casa é uma das estações do painel (`CASA` em `passeios/calendario.js`): entra-se na estação da rua e escolhe-se "Sua casa".
A porta de casa abre o mesmo painel, com a loja no lugar da casa. `H` é o atalho, sem passar pelo painel. A sacola precisa estar vazia (pague ou devolva).
Também dá para ir a pé: na rua, no alto da escada, E leva para casa; na porta de casa, clique ou E leva de volta à rua.
Os cômodos, os móveis e as paredes que barram ficam em `apartamento.js` (medidas no topo, `solidos` no fim); a cidade vista
da varanda fica em `vista3d.js`: a casa é em Asakusa, no 6º andar, com uma rua de comércio embaixo, paralela à varanda (`RUA`; as placas das lojas ficam em `RAMOS`). O Sensō-ji fica a uns 165 m, atrás dos telhados do bairro: o pagode, o portão atrás dele e, à esquerda, o salão entre as árvores. É o templo de `passeios/sensoji.js`, o mesmo da visita, girado e posto no lugar por `DO_TEMPLO`; dentro do terreno dele (`PLANTA.terreno`) nada mais é construído. A Skytree fica ao longe.

## Pôr uma câmera de verdade (GLB do Meshy ou do Sketchfab)
1. Copie o arquivo para `jogo/modelos/` (nome sem espaço, ex.: `canon-ae1.glb`).
2. Em `modelos.js`, adicione uma linha como os exemplos, com o id da câmera em `ficha`.
3. O jogo ajusta o tamanho e apoia o modelo no lugar; a câmera provisória que estava ali some.

Quando você mira numa câmera ou lente aparece a dica; clique ou aperte E para pegar. Arrastar o mouse gira, os números testam, a roda aproxima, F abre a câmera no site, clique ou E devolve. Esc com a câmera na mão deixa a ficha aberta para clicar no link. T alterna entre a textura original do Meshy e a simplificada. A ficha vem de `dados/cameras.json` (o mesmo arquivo do site), pelo id em `ficha`.

As câmeras prontas do Sketchfab passam por `ferramentas/cameras-prontas.mjs` (uma linha em `CAMERAS`), que separa a câmera da cena, endireita e grava as quatro versões. Use só modelos CC BY ou CC0 e anote o autor no catálogo.

Veja o [checklist de qualidade](CHECKLIST-MESHY.md) e o [catálogo de modelos](modelos/CATALOGO.md). Os modelos atuais vieram do Meshy (imagem para 3D, ~30 créditos cada) e foram compactados **sem perder geometria** com
`npx @gltf-transform/cli optimize entrada.glb saida.glb --simplify false --compress meshopt --texture-compress webp --texture-size 4096 --instance false --flatten false`
(de 50–120 MB para 8–20 MB cada). **Não use `--simplify`**: em 19/12 vimos que reduzir a malha (sobrava 7%)
era o que derretia bordas, botões e a frente da lente. O jogo abre esses arquivos com o decodificador meshopt
(`vendor/addons/libs/meshopt_decoder.module.js`, do Three.js r187).

O Meshy é a ferramenta principal dos modelos. Um modelo montado em código, com medidas reais (o "nível 2" da
comparação de 19/12), fica como recurso secundário, para quando o Meshy não der conta.

Para só testar um arquivo, arraste o .glb para a janela do jogo: ele aparece em cima do balcão (não fica salvo).
Modelos compactados como acima ficam entre 8 e 20 MB cada.

## Lado de fora: a escada e a rua
A loja fica no subsolo. A porta de vidro abre sozinha quando você chega perto, e a escada sobe 2,85 m até a calçada
(15 degraus de 19 cm). Dá para andar no patamar, na escada e num trecho da calçada; a rua é só cenário e é sempre noite,
sem ligação com o relógio da loja. Com algo na sacola, o vendedor não deixa sair. Os nomes nas placas são inventados.

A rua fica em Shibuya (nomes e anúncios inventados). O 森ビル tem 4 andares e o subsolo: a escada aberta desce para a loja, e a
porta de vidro ao lado mostra a escada que sobe para os inquilinos do 2º ao 4º (só se vê, não se entra). A calçada vai de um
cavalete de obra ao outro (`FIM`), e o vão `ESTACAO` é o lugar da entrada da estação: `fechoEstacao` é a porta provisória dela.
O reflexo no asfalto é uma cópia de cabeça para baixo do que brilha (`espelhar`), vista pelo asfalto meio transparente.

Tudo é feito em código (`escada.js`, sem arquivos para baixar) e fica numa cena separada, com luzes próprias:
`desenhar` pinta a rua e depois a loja por cima, e pula a que não está à vista. As sombras de fora são calculadas uma vez.
Quem mexer na loja não precisa mexer lá: `jogo.js` só usa `livre` (onde dá para pisar), `chao` (altura), `andar` (porta) e `desenhar`.

## Passeios para fotografar
- Entrada: a estação na rua (`E`). Cinco lugares, de manhã, no fim da tarde ou à noite.
- Os cinco são lugares de verdade, com a estação mais próxima de cada um (`estacao`, `trem`, `linha` e `num` em `LUGARES`):
  - Parque de Hirosaki (Chūō-Hirosaki, KW 01): fosso, ponte vermelha, muralha e castelo de três andares, monte Iwaki.
  - Santuário Arakurayama Sengen (Shimoyoshida, FJ 14): portão, escadaria, mirante, pagode Chureito e Fuji.
  - Cruzamento de Shibuya (Shibuya, JY 20): vista da saída Hachikō, com a estátua, o telão, a Center-gai e a torre redonda. Nomes de lojas e prédios são inventados.
  - Rio Sumida (Kuramae, A 17): margem de Kuramae, ponte Umayabashi e Skytree rio acima.
  - Passagem de Kamakura (Kamakurakōkō-mae, EN 08): ladeira, Enoden, estrada 134, Enoshima e Fuji à direita.
  - Distâncias e tamanhos são encurtados para caber no cenário; a posição de um marco em relação ao outro segue o lugar real.
- Um passeio por dia, sem gastar a tarde da loja. O ano tem 40 dias (dez por estação); festas têm data em `EVENTOS` e os acontecimentos únicos são sorteados por dia em `ACONTECIMENTOS`, sempre iguais para o mesmo dia.
- A câmera vem da coleção. `perfilDe` lê a ficha do site e decide tipo de visor, abertura, tempos, ISO, fotômetro, foco automático e flash. Sem câmera, a estação vende uma descartável de 27 poses.
- A foto é a cena desenhada várias vezes (`fotografar`): cada passada muda um pouco o instante e o ponto da lente. Daí saem o fundo desfocado, o rastro de quem anda e o tremor. Depois entram exposição, cor do filme ou do sensor, grão, vinheta e os defeitos da peça.
- Foto de filme só aparece depois de revelada (`revelacao.js`). Digital e instantânea aparecem na hora.
- Nota (`julgar`): assunto no quadro e visível, nitidez, luz, tremor e enquadramento. Num retrato encomendado, a luz que conta é a do rosto, não a do quadro.
- Encomendas: a foto só vale depois de revelada, e só paga quando você a põe na caixa de correio vermelha da rua (`naCaixaDoCorreio`). Quase metade são retratos de alguém de `PESSOAS`; a pessoa chama perto da chegada, diz que fundo quer e leva você até lá. Ela anda na frente, comenta o lugar e espera quando você fica para trás ou ergue a câmera; com "Te encontro lá" ela vai sozinha. `acharRota` (`rota.js`) escolhe pelo próprio cenário onde ela chama, aonde vai e o caminho (chão livre, fora da rua dos carros e dos trilhos). Lugar novo precisa de uma linha em `FUNDOS` (`pedidos.js`), das falas em `roteiros.js` e, se algo tapa o fundo, de `mirantes: { fundo: [x, z] }` no que o lugar devolve. Quem tem um fundo com história própria: `escolhe`, em `PESSOAS`. Em 60% das saídas sem retrato marcado, um desconhecido pede um ali mesmo, no máximo um por dia.
- Depois de mexer num lugar ou no caminho, rode `node ferramentas/conferir-clientes.js templo rio:noite:18 --fotos=/tmp/fotos`: alguém segue o cliente, para no meio, e a folha mostra a chamada e a foto com cada fundo.
- Flash (tecla F): o embutido alterna entre automático, ligado e desligado; o avulso (`FLASH`, no quiosque) encaixa em câmera com sapata. O alcance sai do número-guia, da abertura e do ISO; a câmera de cortina respeita a velocidade de sincronismo (`sinc`). Quem tem flash embutido está em `COM_FLASH` e `SEM_FLASH`.
- Melodias das estações: `partir(estacao)` toca a da estação de onde se sai, e a tela de carregamento espera ela acabar (clique ou tecla corta). Refaça com `python3 ferramentas/melodias.py`. Só entra canção em domínio público ou original: as da JR têm dono.
- Lugar novo: um arquivo em `passeios/` com `montar({ cena, renderer, sit })`, uma linha em `LUGARES` e um quadro em `ferramentas/fotos-dos-passeios.json`. O que se mexe deve depender só do instante recebido em `posicionar(t)`, porque a foto volta e avança no tempo. Quem chega começa no ponto de ônibus (`rua` em `chegada.js`, `ponto: true` no retorno); em Shibuya se chega pela entrada da estação (`volta` é o texto da dica na `saida`). A planta de Shibuya está no topo de `passeios/shibuya.js`: -z é o norte, com o prédio do telão a noroeste e a praça da Hachikō a sudeste; o sinal segue `CICLO`.
- Dias de chuva: a estação das chuvas (11 a 13 de cada ano) mais uns dias soltos (`choveSolto`, em `calendario.js`). Nesses dias só valem os acontecimentos com `chuva: true`, em rodízio. Num lugar novo, chame `chover()`, crie `chaoMolhado()`, passe os pisos para `molhar()` antes de `L.fechar()` e devolva-o em `espelhos`.
- `degraus.js`: a escada, para quem joga (a vista sobe em rampa, sem tranco) e para as pessoas (cada pé no seu degrau, joelho, saia, passo mais lento). Lê tudo de `chao(x, z)`: escada nova funciona sem ajuste se o chão dado a `gente()` subir em degraus, com espelho de 7 a 32 cm e piso de até 50 cm. Depois de mexer nele, rode `node ferramentas/conferir-escadas.mjs`.
- Depois de mexer num lugar, rode `node ferramentas/conferir-passeios.js parque rio`: anda como o jogador, em passos de 4 cm, e acusa gente andando por dentro de objetos, coisas que o jogador atravessa, saída inalcançável e pontos de `alcancar` aonde não se chega. `portas` diz onde a gente entra num prédio e some.

## Performance
- Sombras paradas: calculadas na montagem e quando algo muda (pegar, devolver, modelo novo), não a cada quadro.
- Da rua, a loja só desenha o que aparece pela porta (`desenharLoja` em `escada.js` e a opção `vao` em `provisorias.js`).
- Modelos 3D em quatro níveis:
  - `modelos/distante/`: para mais de 2,2 m ou vista da rua (~3–20 mil triângulos, textura 256).
    Sai da versão "longe" com `weld`, `simplify` (3 mil triângulos, erro 0,05), webp e meshopt do gltf-transform.
  - `modelos/longe/`: versão mínima da prateleira vista de longe (~15–35 mil triângulos, textura 512, <0,5 MB).
    Sai da versão "perto" com `optimize --simplify-ratio 0.12 --simplify-error 0.002 --compress meshopt --texture-compress webp --texture-size 512`.
  - `modelos/perto/`: versão comprimida, entra quando você chega a menos de ~1 m (~100–300 mil triângulos, textura 1K).
    Sai do original com `optimize --simplify-ratio 0.08 --simplify-error 0.001 --compress meshopt --texture-compress webp --texture-size 1024`.
  - `modelos/*.glb`: a completa, só enquanto a câmera está na sua mão; ao devolver, volta a comprimida.
- A mira testa uma caixa invisível em volta de cada modelo, não os triângulos dele, e só quando você se mexe.
- Limite de 60 quadros/s em qualquer tela (fim do `jogo.js`), a pedido do Victor. O que se move usa o tempo (`dt`), nunca a conta de quadros.
- Resolução adaptativa: anda entre a maior e a menor do nível de qualidade (na Alta, 1,5× e 0,75×); baixa se o jogo cair de ~45 quadros/s.
  Aperte P para ver quadros por segundo, resolução e triângulos.
- Qualidade gráfica (`qualidade.js`): cada parte pergunta por `Q()` a cada quadro, então a troca vale na hora.
  - O Automático começa na Alta. Se nem na menor resolução o jogo chega a 42 quadros/s, desce um nível; se descer não adiantar, volta.
  - Material de gente é o mesmo em todos os lugares: o lugar que mexer nele devolve como era em `descartar()` (como `luz-templo.js`). Toda pessoa leva a mancha de contato nos pés (`gente.js`); em lugar comprido, `solSegue` (`passeios/base.js`) leva a sombra do sol junto com quem joga.
  - Lugar novo: chamar `graduar(cena, { posicionar })` ao montar e `antesDoQuadro(...)` antes de cada desenho. O que se move é achado sozinho e, na Baixa, não faz sombra.
  - Nunca muda: a luz gravada, os sinais de vida, as câmeras na mão e a foto, que sai sempre como na Alta (`naFoto`), com a mesma gente que estava no visor.
  - Shibuya à noite com chuva, por quadro: Alta 1,77 milhão de triângulos e 672 chamadas; Média 1,18 e 478; Baixa 0,59 e 237.
- Vidro dos armários com material comum (o "físico" era mais caro e não mudava nada aqui).
- Numa vista de teste, os triângulos desenhados por quadro caíram de 116 milhões para 0,6 milhão.

## Testar no computador
Na pasta do repositório: `python3 -m http.server`, depois abra http://localhost:8000/jogo/

**Modo desenvolvedor (só na prévia):** `ferramentas/previa/dev.js`, na raiz do repositório, põe na prévia o botão "Dev" (tecla F2): dinheiro infinito, sem relógio, e ir direto a um lugar, dia, hora ou evento sem dormir.
Fica fora de `jogo/` de propósito: o site publicado não o carrega. Quem monta a prévia copia o arquivo para o lado do `jogo.js` e junta a tag ao `index.html`. O save do jogador é copiado no primeiro uso e volta com "Voltar ao meu jogo"; as imagens das fotos não entram na cópia.
Lugar novo em `LUGARES` e evento novo em `EVENTOS` ou `ACONTECIMENTOS` aparecem sozinhos no painel.

## Rezar por sorte

- Um pedido por dia, no Sensō-ji ou no salão do santuário Arakurayama, valendo três dias (`DURA`). Um novo toma o lugar do antigo.
- Pedidos em `PEDIDOS` (`sorte.js`): raras na loja (só a partir do dia seguinte, com o estoque novo; `SAVE.sorteDaLoja` guarda o valor para recarregar dar a mesma loja), erro no conserto ou na revelação que às vezes não estraga nada, e procura online de uma peça sua.
- Regra de respeito, a manter: a moeda é oferta e o valor não muda a ajuda; dá para rezar sem dinheiro; nenhum papel tira nada; nada é garantido; nenhuma divindade aparece ou fala. No templo budista, mãos juntas e sem palmas; no santuário xintoísta, duas reverências, duas palmas, o pedido e uma reverência (`RITOS`).
- As proporções dos papéis do templo são as do Sensō-ji; as do santuário são inventadas.
- Omikuji no Sensō-ji: um por dia, ¥100, nos balcões (`lugar.sorte`), antes ou depois de rezar. O número do palito (1 a 100) tem sempre o mesmo papel (`papelDo`). Quem amarra o azar num varal (`lugar.varais`) leva força 1,1 para o pedido do dia; os papéis amarrados ficam em `SAVE.nos` e aparecem nas próximas visitas. No santuário o papel continua na tela da oração.
- A palma é gravação (`sons/palma-1.mp3` e `palma-2.mp3`) e só existe no santuário: no Sensō-ji, budista, a oração é em silêncio.
- O templo não é passeio: não gasta o dia. Mas leva a câmera (o ambiente é montado por `passeio.js`, com `vidaNoTemplo` por cima), tem assuntos de foto e recebe encomendas. As fotos de lá não contam para as conquistas dos passeios.
- **Um Sensō-ji só.** Prédios, árvores, cores e a luz da noite ficam em `passeios/sensoji.js` e servem à visita (`passeios/templo.js`) e à vista da varanda (`vista3d.js`). Para mudar o templo, mude ali; nunca faça outra versão em um dos dois. `templo.js` tem só o que se vê de perto: escadaria, frente e interior do salão, balcões, fonte, chão e gente. O resto da visita está em `salao-do-sensoji.js` (teto pintado, altar e balcões), `redor-do-sensoji.js` (barracas, varais, jardim, lado leste, pombos e folhas) e `nakamise.js` (a rua das lojas e o bairro).
- Aproximações declaradas: a Nakamise tem uns 65 m (a real, 250); Rokkakudō, Buda e Jizō estão no jardim certo, em posição aproximada; as pinturas do teto são desenhos do jogo; as lojas são inventadas. O oratório fica fechado: Kannon não é mostrada.
- `PLANTA`, `CASAS` e `ARVORES` seguem a planta de verdade, do OpenStreetMap (© colaboradores do OpenStreetMap, ODbL, via Overture Maps; está em Créditos). Simplificações: cerca viva no limite do pátio, Skytree mais perto e menor na mesma medida, bairro em volta inventado.
- De casa chega-se à noite, porque da varanda já é noite; da loja, à hora do dia. Dá para trocar no painel da estação (`horaTemplo`, em `passeio.js`). À noite a luz dos refletores vem pintada em cada ponto (`iluminar`), sem lâmpada a mais. O salão de verdade fecha às 17h; no jogo fica aberto para que se possa rezar.
