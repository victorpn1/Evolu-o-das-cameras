// Guia "Como jogar": um manual de várias páginas, no jeito dos manuais de câmera (foto numerada e legenda ao lado).
//
// Os números das regras (preços, horários, testes) vêm dos arquivos de regras, para o guia não ficar desatualizado.
// As fotos (guia/*.webp) saem do próprio jogo: ferramentas/fotos-do-guia.js refaz todas.
import { ANO, LUGARES, TEMPLO } from "./passeios/calendario.js";
import { DINHEIRO_INICIAL, iene } from "./carteira.js";
import { TARDE, TESTES, hora } from "./inspecao.js";
import { PAGA, BONUS_TROCA, POR_VISITA, MINIMO } from "./balcao.js";
import { AVALIACAO } from "./assistencia.js";
import { PACIENCIA } from "./pechincha.js";
import { CABEM } from "./casa.js";
import { QUIMICA, LABORATORIO, VAGAS, MESTRE } from "./revelacao.js";
import { POR_NOITE, MARCA, QUEBRA, TAXA, FRETE, TETO } from "./oficina.js";
import { ABERTOS, ESTADOS } from "./compradores.js";
import { PEDIDOS, DURA, OMIKUJI } from "./sorte.js";
import { PRAZO, ABERTOS as FOTOS_ABERTAS, CAPRICHO } from "./pedidos.js";
import { FLASH } from "./camera-foto.js";

// avaliar e consertar na foto da assistência; vender na foto do balcão
const MARCAS_AVALIAR = [[34, 49], [96, 72]], MARCAS_NEGOCIO = [[31, 80]];
// passos, faixa verde na foto da bancada
const MARCAS_BANCADA = [[53, 20], [72, 57]];
// o que procura, quanto paga na foto dos pedidos
const MARCAS_PEDIDOS = [[88, 54], [88, 62]];
// marca verde, marca amarela na foto da revelação
const MARCAS_REVELAR = [[57, 39], [18, 32]];
const pc = (v) => Math.round(v * 100) + "%";
const k = (...teclas) => teclas.map(t => `<kbd>${t}</kbd>`).join(" ");
// Foto com marcas numeradas. marcas: [x%, y%] na ordem da legenda.
const foto = (arq, alt, marcas = []) => `<figure class="gu-foto"><img src="./guia/${arq}.webp" width="560" height="520" alt="${alt}">${marcas.map(([x, y], i) => `<span class="gu-n" style="left:${x}%;top:${y}%">${i + 1}</span>`).join("")}</figure>`;
const legenda = (itens) => `<ol class="gu-leg">${itens.map(([t, d]) => `<li><b>${t}</b>${d}</li>`).join("")}</ol>`;
const teclas = (linhas) => `<dl class="gu-teclas">${linhas.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join("")}</dl>`;

// O que procurar em cada teste. Os nomes e os minutos vêm de inspecao.js.
const PROCURE = {
  luz: "Manchas, teias, riscos ou poeira no vidro da lente.", disparo: "Se o obturador abre, e se os tempos longos soam certos.",
  abrir: "Espuma desmanchando e ferrugem nos contatos da pilha.", visor: "Imagem manchada ou fotômetro que não reage.",
  foto: "Se ela liga, se grava no cartão e se a foto sai sem pontos.", menu: "Quantas fotos a câmera já fez e o estado da tela.",
  aneis: "Foco duro e óleo nas lâminas do diafragma.", encaixar: "Se o foco automático ainda funciona.",
};
const tabela = (titulo, ids) => `<tbody><tr><th colspan="3" scope="colgroup">${titulo}</th></tr>${ids.map(id => `<tr><td>${TESTES[id].nome}</td><td>${PROCURE[id]}</td><td>${TESTES[id].min} min</td></tr>`).join("")}</tbody>`;

export const PAGINAS = [
  { id: "visita", nome: "Um dia de jogo", corpo: () => `
    <p class="gu-intro">Câmera usada pode esconder defeito. Descubra o que presta antes de pagar, e monte a sua coleção sem ficar sem dinheiro.</p>
    <div class="gu-duas">${foto("loja", "A loja vista da porta: armários de vidro cheios de câmeras, caixotes amarelos e o balcão no fundo.")}
    <ol class="gu-passos">
      <li><b>Garimpe</b>Escolha uma peça nas vitrines ou nos caixotes amarelos.</li>
      <li><b>Teste</b>Cada teste gasta minutos da tarde e mostra uma pista.</li>
      <li><b>Pechinche e compre</b>Mostre os defeitos ao Mori-san, no balcão do fundo, e pague.</li>
      <li><b>Descubra a verdade</b>Na rua, o Tanaka-san cobra para abrir a peça e dizer os defeitos e o valor.</li>
      <li><b>Guarde, conserte ou venda</b>Fique com as preferidas e use as outras para fazer dinheiro.</li>
      <li><b>Fotografe e durma</b>Uma vez por dia, a estação da rua leva a um passeio. Em casa, clique na cama: amanhã o estoque é outro e a tarde recomeça.</li>
    </ol></div>
    <p class="gu-nota">Você começa com ${iene(DINHEIRO_INICIAL)}. Dinheiro e coleção ficam salvos neste navegador. Na tela de entrada dá para fazer o tutorial da primeira compra quando quiser. Se o jogo travar ou ficar lento, aperte ${k("K")} e escolha uma qualidade gráfica menor.</p>` },

  { id: "andar", nome: "Andar e pegar peças", corpo: () => `
    <p class="gu-intro">Aponte o centro da tela para uma peça. Quando o ponto virar um círculo amarelo, clique para pegar.</p>
    <div class="gu-duas">${foto("junk", "Caixotes amarelos de junk na frente de um armário de vidro com câmeras.", [[32, 18], [84, 5], [40, 72]])}
    <div>${legenda([
      ["Vitrines", "Preço de mercado. A maioria funciona, mas algumas têm defeito que o vendedor não viu. Os cartões escritos à mão mostram a área de cada marca."],
      ["Destaques do dono", "As câmeras com o modelo 3D mais detalhado ficam abaixo da placa vermelha."],
      ["Caixotes de junk", "Bem baratas e quase sempre com defeito. Em alguns dias, uma rara vai parar ali por engano, por uma parte do que vale. As peças têm peso: aperte R para remexer e ver o que está embaixo."],
    ])}
    <p class="gu-solto"><b>Etiqueta parda e manchada.</b> Preço de anos atrás que ninguém atualizou. Aparece de vez em quando nas vitrines, até em câmera rara.</p>
    ${teclas([[k("W", "A", "S", "D"), "Andar"], ["Mouse", "Olhar. Com uma peça na mão, gira a peça"], [k("Shift"), "Andar mais rápido"], [k("X"), "Agachar e levantar, para ver as prateleiras de baixo"], [`Clique ou ${k("E")}`, "Pegar e devolver"], ["Roda do mouse", "Aproximar a peça da mão"], [k("R"), "Remexer o caixote de junk que está na mira"]])}</div></div>` },

  { id: "testar", nome: "Testar antes de comprar", corpo: () => `
    <p class="gu-intro">Com a peça na mão, a ficha abre à direita. Aperte o número do teste que quiser fazer. No disparo, escute: o som também é pista.</p>
    <div class="gu-duas">${foto("teste", "Uma Canon A-1 na mão com a ficha aberta: preço, testes e faixa de preço de usada.", [[25.5, 4.5], [27.5, 31], [27.5, 48], [27.5, 63], [27.5, 96]])}
    <div>${legenda([
      ["Relógio", `A loja abre às ${hora(0)} e fecha às ${hora(TARDE)}. Só os testes gastam tempo.`],
      ["Preço e nota da etiqueta", "美品 excelente, 良品 bom, 並品 com marcas de uso, ジャンク junk, vendida sem garantia."],
      ["Pista", "O que você viu ou ouviu no teste. O jogo não diz se é bom ou ruim."],
      ["Testes que faltam", "O número é a tecla. À direita, os minutos que ele gasta."],
      ["Usada hoje", "Quanto essa câmera costuma custar. Compare com o preço da loja."],
    ])}</div></div>
    <p class="gu-nota">Não dá tempo de testar tudo: são uns ${Math.floor(TARDE / 12)} testes por tarde. Comece pelas que custam bem menos do que costumam valer. Se preferir jogar sem relógio, ligue o modo livre na tela de entrada.</p>` },

  { id: "pistas", nome: "O que cada teste mostra", corpo: () => `
    <p class="gu-intro">Os testes mudam conforme a peça. Uma pista estranha costuma ser defeito, e defeito derruba o preço.</p>
    <table class="gu-tab"><thead><tr><th scope="col">Teste</th><th scope="col">Preste atenção em</th><th scope="col">Tempo</th></tr></thead>
    ${tabela("Câmera de filme", ["luz", "disparo", "abrir", "visor"])}${tabela("Câmera digital", ["foto", "menu"])}${tabela("Lente", ["luz", "aneis", "encaixar"])}</table>
    <p class="gu-nota">O último teste só aparece em lente com foco automático. Couro ou borracha soltos aparecem sem gastar tempo, só de pegar a peça.</p>` },

  { id: "avaliar", nome: "Assistência técnica", corpo: () => `
    <p class="gu-intro">O Tanaka-san tem uma oficina na rua, na porta ao lado da escada. Suba, entre com ${k("E")} e clique nele. Ele só abre câmera que já é sua, então pague antes de levar.</p>
    <div class="gu-duas">${foto("assistencia", "A tela da assistência técnica, com uma peça para avaliar e outra para consertar.", MARCAS_AVALIAR)}
    <div>${legenda([
      ["Avaliar", `Mostra os defeitos e o valor de verdade de uma peça sua. Custa ${iene(AVALIACAO.fixo)} mais ${pc(AVALIACAO.parte)} do que você pagou, no máximo ${iene(AVALIACAO.teto)}.`],
      ["Consertar", "Só para peça sua já avaliada. Paga na hora e fica pronta no dia seguinte, valendo mais. Alguns defeitos não têm conserto."],
    ])}
    <p class="gu-solto"><b>O risco é seu.</b> Antes de pagar, você só tem os testes, que gastam a tarde e dão pistas. A certeza vem depois da compra, e a loja só compra de volta peça avaliada.</p></div></div>
    <p class="gu-nota">Se faltar dinheiro para a avaliação, ele aceita o que você tiver.</p>` },

  { id: "pechinchar", nome: "Pechinchar", corpo: () => `
    <p class="gu-intro">Com a peça na sacola, fale com o Mori-san e escolha “Dá para baixar o preço?”.</p>
    <ol class="gu-passos">
      <li><b>Tenha um motivo</b>Vale o que você achou nos testes ou o que se vê na peça.</li>
      <li><b>Mostre o defeito</b>Quanto mais sério, maior o desconto. No junk ele baixa menos.</li>
      <li><b>Insista, se tiver coragem</b>Pode cair mais um pouco. Se ele não gostar, metade do desconto volta.</li>
    </ol>
    <p class="gu-solto"><b>Cuidado com o que mostra.</b> Uma pista pode ser só o funcionamento normal da câmera. Reclamar de coisa normal, ou insistir e errar, irrita o Mori-san. Depois de ${PACIENCIA} vezes, ele não baixa mais nada naquele dia.</p>` },

  { id: "comprar", nome: "Comprar", corpo: () => `
    <p class="gu-intro">Primeiro a peça vai para a sacola. Ela só é sua depois de paga no balcão.</p>
    <div class="gu-duas">${foto("balcao", "O balcão no fundo da loja, à direita, com uma vitrine de peças raras embaixo.", [[66, 63], [56, 84], [72, 47]])}
    <div>${legenda([
      ["Balcão", "Fica no fundo da loja, à direita. Chegue perto para pagar."],
      ["Vitrine das raras", "Fica trancada. Clique na peça e o vendedor abre para você."],
      ["Mori-san, o dono da loja", "Clique nele para conversar. Ele acha peças para você, indica lentes, dá dicas e aceita pechinchar. Não gasta tempo."],
    ])}
    ${teclas([[k("C"), "Pôr na sacola a peça que está na mão"], [k("Tab"), "Ver a sacola e o total"], [`${k("Tab")} e ${k("1")} a ${k("9")}`, "Tirar uma peça da sacola"], [k("B"), "Pagar, perto do balcão"]])}</div></div>` },

  { id: "vender", nome: "Vender e trocar", corpo: () => `
    <p class="gu-intro">Perto do balcão, aperte ${k("V")} para ver tudo o que você já comprou.</p>
    <div class="gu-duas">${foto("negocio", "A tela do balcão com as peças do jogador e o botão de vender.", MARCAS_NEGOCIO)}
    <div>${legenda([
      ["Vender", `A loja paga ${pc(PAGA.funciona)} do valor se a peça funciona e ${pc(PAGA.defeito)} se o defeito é sério. A venda só abre no dia seguinte à compra, e a peça precisa estar avaliada.`],
    ])}
    <p class="gu-solto"><b>Trocar rende mais.</b> Com algo na sacola, você pode dar peças suas como parte do pagamento, e a loja paga ${pc(BONUS_TROCA)} do valor a mais por elas.</p></div></div>
    <p class="gu-nota">A loja compra até ${POR_VISITA} peças por dia. Se você ficar sem dinheiro e sem o que vender, o dono adianta até ${iene(MINIMO)}.</p>` },

  { id: "bancada", nome: "Consertar e vender em casa", corpo: () => `
    <p class="gu-intro">Em casa, aperte ${k("B")} ou clique na mesa de trabalho. Sai mais barato que a oficina da loja, mas pode dar errado.</p>
    <div class="gu-duas">${foto("bancada", "Um conserto em andamento: os três passos e a barra com a faixa verde.", MARCAS_BANCADA)}
    <div>${legenda([
      ["De 3 a 5 passos", `Cada um é um teste de mão, explicado na tela: acertar a hora, controlar a força, lembrar a ordem ou alinhar a imagem. Às vezes surge um imprevisto, com um passo a mais.`],
      ["Faixa verde", "Neste passo, segure espaço para fazer força e solte para aliviar. Defeito difícil e peça cara deixam tudo mais apertado. Experiência dá folga."],
    ])}
    <p class="gu-solto"><b>Errou? Pense.</b> O primeiro erro tira ${pc(MARCA)} do valor, e você pode parar ali. O segundo quebra: a peça perde até ${pc(QUEBRA[3])}, e só o Tanaka-san resolve.</p>
    <p class="gu-solto"><b>Ferramentas.</b> O kit básico resolve o simples. Compre as outras para consertar mais defeitos e para mexer em peças acima de ${iene(TETO)}.</p>
    <p class="gu-solto"><b>Vender online.</b> Aperte ${k("V")} em casa. Paga mais que a loja, mas pode demorar. O site fica com ${pc(TAXA)} e o envio custa ${iene(FRETE)}.</p>
    <p class="gu-solto"><b>Procura na internet.</b> Cada modelo entra em alta ou em baixa por alguns dias, e o preço acompanha. O notebook mostra os destaques do dia.</p>
    <p class="gu-solto"><b>Teste antes de anunciar.</b> Se o comprador achar um defeito sério que você não viu, ele devolve a peça e a sua reputação cai.</p></div></div>
    <p class="gu-nota">Dá para fazer ${POR_NOITE} consertos por dia. O resultado dos anúncios sai no dia seguinte, depois de dormir.</p>` },

  { id: "pedidos", nome: "Pedidos da internet", corpo: () => `
    <p class="gu-intro">Na internet, tem gente procurando uma peça certa. Ache na loja, conserte se precisar e envie de casa.</p>
    <div class="gu-duas">${foto("pedidos", "O notebook aberto nos pedidos da internet, com compradores e o que cada um procura.", MARCAS_PEDIDOS)}
    <div>${legenda([
      ["O que ele procura", "Um modelo, uma marca, uma época ou um encaixe de lente, e o estado que ele aceita."],
      ["Quanto paga", `De ${pc(Math.min(...Object.values(ESTADOS).map(e => e.paga[0])))} do valor da peça para cima, até o limite dele. Sem comissão nem frete.`],
    ])}
    <p class="gu-solto"><b>Na loja.</b> Aperte ${k("O")} para ver os pedidos no celular. A ficha avisa quando a peça na sua mão serve.</p>
    <p class="gu-solto"><b>Em casa.</b> Aperte ${k("O")}, ou abra Pedidos no notebook, e envie. A resposta vem no dia seguinte.</p>
    <p class="gu-solto"><b>Teste antes de enviar.</b> Se ele achar um defeito que o pedido não aceita, devolve: você paga o frete, perde o pedido e a sua reputação cai.</p></div></div>
    <p class="gu-nota">Chega um pedido novo quase todo dia, até ${ABERTOS} ao mesmo tempo. Cada um tem um prazo.</p>` },

  { id: "casa", nome: "Casa e coleção", corpo: () => `
    <p class="gu-intro">Você mora em Asakusa. O que você compra e não vende vai para a estante.</p>
    <div class="gu-duas">${foto("casa", "A estante de madeira em casa com as câmeras compradas e, pela janela, os telhados de Asakusa.")}
    <div>${teclas([[k("E"), "Na estação da rua: escolher Sua casa. Na porta de casa: ir para a loja ou para um passeio"], [k("H"), "Atalho: vai direto de trem para casa, ou de casa para a loja. Pague ou esvazie a sacola antes"], [k("L"), "Abrir o álbum com todas as câmeras e lentes que existem no jogo"]])}
    <p class="gu-solto"><b>Dormir.</b> Clique na cama da sala para passar o dia. A loja recebe estoque novo e a oficina entrega os consertos. O dia aparece no alto da tela.</p>
    <p class="gu-solto"><b>Raridade.</b> Os losangos na ficha vão de ◆◇◇◇◇ (comum) a ◆◆◆◆◆ (lendária).</p>
    <p class="gu-solto"><b>Conquistas.</b> Ficam no álbum. Cada uma diz o que falta fazer para ganhar.</p>
    <p class="gu-solto"><b>Estante.</b> Cabem ${CABEM} peças diferentes. Clique em uma para rever a ficha.</p></div></div>` },

  { id: "fotos", nome: "Filmes, fotos e mural", corpo: () => `
    <p class="gu-intro">Em casa, aperte ${k("R")}, ou clique na tábua sobre a banheira, para revelar os seus filmes. São quatro etapas, e a última é o relógio.</p>
    <div class="gu-duas">${foto("revelar", "O relógio de revelação na luz vermelha, com quatro marcas verdes e uma amarela.", MARCAS_REVELAR)}
    <div>${legenda([
      ["Marca verde: agite", "Aperte espaço quando o ponteiro passar por ela. Falhar deixa manchas na foto."],
      ["Marca amarela: despeje", "Cedo demais, a foto sai apagada. Tarde demais, sai dura e com muito grão."],
    ])}
    <p class="gu-solto"><b>Antes do relógio.</b> Enrole o filme no escuro, acerte a temperatura da água e despeje os frascos na ordem. Errar ao enrolar ou nos frascos perde fotos.</p>
    <p class="gu-solto"><b>Cópia de mestre.</b> Sem nenhum erro, as fotos ganham ${MESTRE} pontos e as encomendas pagam mais por elas.</p>
    <p class="gu-solto"><b>Casa ou laboratório.</b> Em casa a química custa ${iene(QUIMICA)} e você vê na hora. O laboratório do bairro cobra ${iene(LABORATORIO)}, não erra e entrega no dia seguinte.</p>
    <p class="gu-solto"><b>Filme esquecido.</b> Uma câmera de filme do junk pode vir com um rolo que o dono antigo nunca revelou. Se você abrir a porta dela na loja, vai saber antes, mas a luz queima parte das fotos. O primeiro que você achar traz fotos de verdade, de uma viagem ao Japão.</p>
    <p class="gu-solto"><b>Mural.</b> Clique no quadro de cortiça, em cima da cama, para escolher as fotos e o lugar de cada uma. Cabem ${VAGAS}.</p></div></div>` },

  { id: "passeios", nome: "Passeios para fotografar", corpo: () => `
    <p class="gu-intro">Aperte ${k("E")} na estação, na calçada da loja, ou na porta de casa. Depois escolha para onde ir com a sua câmera.</p>
    <div class="gu-duas"><div>${foto("passeio", "O visor da Canon A-1 apontado para a ponte vermelha e o castelo do Parque de Hirosaki.")}
    <p class="gu-solto"><b>Lugares de verdade.</b> ${Object.values(LUGARES).map(l => l.nome).join(", ").replace(/, ([^,]+)$/, " e $1")}. Cada um fica na estação mais próxima dele na vida real.</p>
    <p class="gu-solto"><b>Dia de chuva.</b> A estação avisa na véspera. O chão reflete as luzes, melhor ainda à noite. Tempo longo risca a chuva, e o flash acende as gotas de perto.</p></div>
    <div>${teclas([[k("Q"), "Erguer e baixar a câmera"], ["Clique", "Fotografar"], ["Roda do mouse", "Focar, ou zoom quando o foco é automático"], ["Botão direito", "Travar o foco no que está no meio"], [k("T"), "Tripé, para tempos longos"], [k("C"), "Bolsa: trocar câmera, lente e filme"], [k("H"), "Ir embora"]])}
    <p class="gu-solto"><b>Cada câmera, uma foto.</b> Lente, filme, sensor, fotômetro e até os defeitos aparecem no resultado. Sem câmera? A estação vende uma descartável.</p>
    <p class="gu-solto"><b>Filme é surpresa.</b> Na digital e na instantânea você vê na hora. No filme, só depois de revelar.</p>
    <p class="gu-solto"><b>Dias que não voltam.</b> O ano tem ${ANO} dias, com festas e estações. O painel avisa o que vem aí, e alguns acontecimentos só aparecem uma vez.</p>
    <p class="gu-solto"><b>Flash.</b> ${k("F")} liga o da câmera. Se ela não tem, o quiosque da estação vende um avulso por ${iene(FLASH.preco)}, que serve em quem tem sapata.</p>
    <p class="gu-solto">É um passeio por dia, e ele não gasta a tarde da loja.</p></div></div>` },

  { id: "encomendas", nome: "Encomendas de fotos", corpo: () => `
    <p class="gu-intro">Revistas, lojas e vizinhos pagam por uma foto certa. Fotografe, revele se for filme e entregue no correio.</p>
    <div class="gu-duas">${foto("encomendas", "A caixa de correio vermelha na calçada, entre a oficina e a loja de conveniência.")}
    <div>
    <p class="gu-solto"><b>O que pedem.</b> As encomendas aparecem no painel da estação e na bolsa (${k("C")}): o lugar, o assunto, a nota mínima e, às vezes, a hora ou o tipo de foto.</p>
    <p class="gu-solto"><b>Onde entregar.</b> Na caixa de correio vermelha, na calçada da loja, ao lado da conveniência. Aperte ${k("E")}, escolha a foto e ponha o envelope. O dinheiro cai na hora.</p>
    <p class="gu-solto"><b>Retratos.</b> Há quem queira uma foto de si. A pessoa chama você perto da chegada, e o pedido diz como ela está vestida. Converse com ${k("E")}: ela conta que fundo escolheu e leva você até lá. Se ele aparecer atrás dela na foto, paga mais.</p>
    <p class="gu-solto"><b>No caminho.</b> Pare para fotografar quando quiser, que ela espera. Prefere ir por conta própria? Escolha <b>Te encontro lá</b> e siga o nome dela na tela. No fundo, combinem a pose.</p>
    <p class="gu-solto"><b>Na hora.</b> Num passeio ou no ${TEMPLO.nome}, alguém pode chamar você e pedir um retrato ali mesmo. Dá para aceitar ou recusar.</p>
    <p class="gu-solto"><b>Cópia de mestre.</b> Foto de filme revelada em casa sem nenhum erro paga ${pc(CAPRICHO)} a mais.</p></div></div>
    <p class="gu-nota">Chega uma encomenda nova por dia, até ${FOTOS_ABERTAS} ao mesmo tempo, com ${PRAZO} dias de prazo. Cada foto serve para uma encomenda só.</p>` },

  { id: "oracao", nome: "Rezar por sorte", corpo: () => `
    <p class="gu-intro">O templo que você vê da varanda é o ${TEMPLO.nome}. Vá até lá, faça uma oferta e peça uma ajuda para os próximos dias.</p>
    <div class="gu-duas">${foto("oracao", "A escadaria do ${TEMPLO.nome} à noite, com a lanterna vermelha na entrada do salão.")}
    <div>
    <p class="gu-solto"><b>Como chegar.</b> Escolha ${TEMPLO.nome} no painel da estação. De casa são ${TEMPLO.aPe} minutos a pé. A visita não conta como passeio nem gasta a tarde da loja. Leve a câmera: lá também se fotografa e há encomendas.</p>
    <p class="gu-solto"><b>Como rezar.</b> Suba até a caixa de ofertas, no alto da escada do salão, e aperte ${k("E")}. Escolha o pedido, jogue a moeda e siga os gestos com ${k("espaço")}.</p>
    <p class="gu-solto"><b>No santuário também.</b> No passeio ao ${LUGARES.santuario.nome}, a caixa fica no salão. Lá o gesto é outro, com reverências e palmas.</p>
    <p class="gu-solto"><b>A moeda é uma oferta.</b> O valor não muda a ajuda, e quem está sem dinheiro pode rezar do mesmo jeito.</p>
    <p class="gu-solto"><b>Omikuji, o papel da sorte.</b> No Sensō-ji, procure os balcões com cortina de cinco cores, no pátio e no salão. Por ${iene(OMIKUJI)}, sacuda o tubo com ${k("espaço")} até sair um palito e abra a gaveta com o número dele. Papel bom reforça o pedido do dia. Se sair azar, amarre o papel no varal: ele não tira nada do pedido. É um por dia. No santuário, dá para tirar depois de rezar.</p></div></div>
    <table class="gu-tab gu-frases"><thead><tr><th scope="col">Pedido</th><th scope="col">O que muda</th></tr></thead><tbody>
    <tr><td>${PEDIDOS.achado.nome}</td><td>Raras aparecem umas ${(1 + PEDIDOS.achado.ajuda).toFixed(1).replace(".", ",")} vezes mais no junk, a partir do dia seguinte.</td></tr>
    <tr><td>${PEDIDOS.maos.nome}</td><td>${pc(PEDIDOS.maos.ajuda)} de chance de um erro na bancada não deixar estrago.</td></tr>
    <tr><td>${PEDIDOS.filme.nome}</td><td>${pc(PEDIDOS.filme.ajuda)} de chance de um erro na revelação não estragar as fotos.</td></tr>
    <tr><td>${PEDIDOS.procura.nome}</td><td>A procura na internet por uma peça sua sobe ${pc(PEDIDOS.procura.ajuda)}.</td></tr></tbody></table>
    <p class="gu-nota">É um pedido por dia, e ele vale ${DURA} dias. Um pedido novo toma o lugar do anterior. A ajuda é pequena e não garante nada.</p>` },

  { id: "pessoas", nome: "Pessoas e retratos", corpo: () => `
    <p class="gu-intro">Na loja e nos passeios, chegue perto de alguém e aperte ${k("E")}. Escolha a resposta pelo número.</p>
    <div class="gu-duas">${foto("pessoas", "Uma pessoa no Parque de Hirosaki fazendo o sinal de paz para a foto.")}
    <div>
    <p class="gu-solto"><b>Dicas de verdade.</b> Nos passeios, quem está ali sabe o que vale a pena ver, o que acontece hoje e o que vem nos próximos dias.</p>
    <p class="gu-solto"><b>Retratos.</b> Com uma câmera na bolsa, peça para tirar um retrato. Quem topa fica parado, posando, por uns 45 segundos, e conta como assunto da foto. Os tímidos dizem não.</p>
    <p class="gu-solto"><b>Outros fregueses.</b> Eles entram, olham as vitrines e às vezes compram, mas nenhuma peça some da loja por causa deles.</p>
    <p class="gu-solto"><b>Preste atenção em quem passa.</b> Há quem apareça num lugar diferente a cada dia, e um retrato dessas pessoas vale uma conquista.</p></div></div>` },

  { id: "teclas", nome: "Todas as teclas", corpo: () => `
    <div class="gu-colunas">
    <section><h3>Andando</h3>${teclas([[k("W", "A", "S", "D"), "Andar"], [k("Shift"), "Andar mais rápido"], [k("X"), "Agachar e levantar"], [`Clique ou ${k("E")}`, "Pegar a peça"], [k("R"), "Remexer o caixote de junk"], [k("Tab"), "Sacola"], [k("L"), "Álbum da coleção"], [k("O"), "Pedidos da internet"], [`${k("E")} no correio`, "Entregar encomendas de fotos"], [k("H"), "Atalho para casa, de trem"]])}</section>
    <section><h3>Com a peça na mão</h3>${teclas([["Mouse", "Girar"], ["Roda do mouse", "Aproximar"], [`${k("1")} a ${k("4")}`, "Fazer um teste"], [k("C"), "Pôr na sacola"], [k("F"), "Abrir a ficha no site"], [`Clique ou ${k("E")}`, "Devolver"]])}</section>
    <section><h3>Com as pessoas</h3>${teclas([[k("E"), "Conversar com quem está perto"], ["Número", "Escolher a resposta"]])}</section>
    <section><h3>No balcão</h3>${teclas([["Clique", "Conversar com o Mori-san. Escolha a resposta pelo número"], [k("B"), "Pagar a sacola"], [k("V"), "Vender e trocar"]])}</section>
    <section><h3>Na assistência</h3>${teclas([[`Clique ou ${k("V")}`, "Avaliar e consertar com o Tanaka-san"]])}</section>
    <section><h3>No templo</h3>${teclas([[`Clique ou ${k("E")}`, "Rezar na caixa de ofertas, tirar a sorte num balcão ou amarrar o papel no varal"], [`${k("1")} a ${k("5")}`, "Escolher o pedido e a moeda"], [k("espaço"), "Fazer cada gesto e sacudir o tubo"], [k("Q"), "Erguer e baixar a câmera"]])}</section>
    <section><h3>Em casa</h3>${teclas([[k("W", "A", "S", "D"), "Andar"], [`Clique ou ${k("E")}`, "Ver a ficha, usar a mesa, o notebook ou a porta"], ["Clique na cama", "Dormir e passar para o dia seguinte"], ["Roda do mouse", "Olhar mais de perto"], [k("B"), "Bancada de trabalho"], [k("V"), "Vender online"], [k("O"), "Pedidos da internet"], [k("R"), "Filmes, fotos e mural"], [k("H"), "Voltar para a loja"]])}</section>
    <section><h3>Com a câmera erguida</h3>${teclas([["Clique", "Fotografar"], [k("1", "2"), "Abertura"], [k("3", "4"), "Tempo"], [k("5", "6"), "ISO, na digital"], [k("7"), "Automático ou manual"], [k("-", "="), "Compensar a exposição"], [k("F"), "Flash"], [k("R"), "Câmera em pé"], [`${k("Shift")} e roda`, "Zoom"], [k("Tab"), "Fotos do dia"]])}</section>
    <section><h3>Sempre</h3>${teclas([[k("G"), "Abrir e fechar este guia"], [k("K"), "Ajustes: qualidade gráfica, música, sons e velocidade do mouse"], [k("M"), "Ligar e desligar a música"], [k("Esc"), "Pausar"]])}</section>
    <section><h3>Imagem</h3>${teclas([[k("T"), "Trocar a textura dos modelos 3D"], [k("P"), "Medidor de desempenho"]])}</section>
    </div>
    <p class="gu-nota">Tem um modelo 3D em .glb? Arraste o arquivo para a janela e ele aparece em cima do balcão.</p>
    <p class="gu-nota">Parte dos objetos da casa, da loja e da oficina vem do Google Scanned Objects, © Google Research, licença <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>, com malha e textura reduzidas. <a href="modelos/casa/CREDITOS.md" target="_blank" rel="noopener">Lista e créditos dos modelos</a>. Parte das câmeras 3D vem do Sketchfab, CC BY 4.0: <a href="modelos/CATALOGO.md" target="_blank" rel="noopener">autores e links</a>. O terreno do santuário Arakurayama Sengen vem da nuvem de pontos da província de Yamanashi (2024), <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>, simplificada. O sinal sonoro dos semáforos foi gravado no Japão por <a href="https://freesound.org/people/hrhk/sounds/98154/" target="_blank" rel="noopener">hrhk</a> (CC0) e <a href="https://freesound.org/people/MrAuralization/sounds/162144/" target="_blank" rel="noopener">MrAuralization</a> (CC BY 4.0, com corte e filtro).</p>` },
];

// Monta o guia dentro de "caixa". aoFechar é chamado quando o jogador sai dele.
export function montarGuia(caixa, aoFechar) {
  let n = 0, focoAntes = null;
  caixa.innerHTML = `<div class="gu-manual"><nav class="gu-indice" aria-label="Páginas do guia"><h2 id="gu-titulo">Como jogar</h2>
    <ol>${PAGINAS.map((p, i) => `<li><button type="button" data-ir="${i}">${p.nome}</button></li>`).join("")}</ol></nav>
    <div class="gu-pagina"><button type="button" class="gu-fechar" aria-label="Fechar o guia" title="Fechar (G ou Esc)">×</button>
    <article tabindex="-1"></article>
    <footer><button type="button" data-anda="-1"></button><span></span><button type="button" data-anda="1"></button></footer></div></div>`;
  const artigo = caixa.querySelector("article"), [volta, segue] = caixa.querySelectorAll("[data-anda]"), conta = caixa.querySelector("footer span");
  const aberto = () => caixa.classList.contains("ver");
  function ir(i) {
    n = Math.max(0, Math.min(PAGINAS.length - 1, i));
    const p = PAGINAS[n];
    artigo.innerHTML = `<h2>${p.nome}</h2>${p.corpo()}`; artigo.scrollTop = 0;
    caixa.querySelectorAll("[data-ir]").forEach((b, j) => j === n ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
    volta.textContent = "Voltar"; volta.style.visibility = n ? "" : "hidden";
    segue.textContent = n < PAGINAS.length - 1 ? `Próxima: ${PAGINAS[n + 1].nome}` : "Fechar o guia";
    conta.textContent = `${n + 1} de ${PAGINAS.length}`;
  }
  // sem página pedida, volta para a última que o jogador leu
  function abrir(id) {
    const i = PAGINAS.findIndex(p => p.id === id);
    focoAntes = document.activeElement;
    ir(i < 0 ? n : i); caixa.classList.add("ver"); artigo.focus({ preventScroll: true });
  }
  function fechar() {
    if (!aberto()) return;
    caixa.classList.remove("ver"); aoFechar?.(); focoAntes?.focus?.({ preventScroll: true });
  }
  const andar = (d) => n + d >= PAGINAS.length ? fechar() : ir(n + d);
  caixa.addEventListener("click", e => {
    if (e.target === caixa || e.target.closest(".gu-fechar")) { fechar(); return; }
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.ir) ir(+b.dataset.ir); else andar(+b.dataset.anda);
  });
  // Com o guia aberto, as teclas são só dele. Tab dá a volta nos botões para o foco não ir para trás do guia.
  function tecla(e) {
    if (e.code === "Escape" || e.code === "KeyG") fechar();
    else if (e.code === "ArrowRight" && n < PAGINAS.length - 1) ir(n + 1);
    else if (e.code === "ArrowLeft") ir(n - 1);
    else if (e.code === "Tab") {
      const bs = [...caixa.querySelectorAll("button")].filter(b => b.style.visibility !== "hidden"), i = bs.indexOf(document.activeElement);
      e.preventDefault(); bs[(i + (e.shiftKey ? (i < 0 ? 0 : -1) : 1) + bs.length) % bs.length].focus();
    }
  }
  return { abrir, fechar, aberto, tecla };
}
