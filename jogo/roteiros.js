// O que um cliente de retrato conta enquanto leva você até o fundo que escolheu (encontros.js).

// Por que aquele fundo, e o que ele diz quando chegam. Vale para quem não tem um motivo próprio (escolhe, em pedidos.js).
const FUNDOS = {
  "Castelo de Hirosaki": ["É pequeno, mas é o castelo de verdade, de 1810.", "Pronto. O castelo ficou bem atrás de mim?"],
  "Ponte vermelha": ["Com esse vermelho atrás, ninguém repara na minha cara.", "É aqui. A ponte aparece inteira?"],
  "Portões vermelhos": ["Um torii atrás e todo mundo sabe onde eu estive.", "Aqui está bom. Dá para ver o portão?"],
  "Pagode": ["O pagode é o cartão-postal. Eu também quero ser, por um dia.", "Chegamos. O pagode está atrás de mim, não está?"],
  "Estátua do Hachikō": ["Todo encontro da minha vida começou ali.", "Olha ele aí. Cabemos os dois na foto?"],
  "Cruzamento de Shibuya": ["Eu imóvel, e o mundo inteiro andando atrás.", "Aqui. Espere o sinal abrir, que a rua enche."],
  "Ponte de ferro": ["Os arcos são bonitos a qualquer hora.", "Aqui o arco fica bem atrás. Que tal?"],
  "Torre": ["São 634 metros. Quero parecer do mesmo tamanho.", "Daqui a torre cabe. E eu, caibo?"],
  "Passagem de nível": ["Aquela cancela tem cara de cena de filme.", "Aqui. Se a cancela tocar, melhor ainda."],
  "Trem verde": ["Quero o trem passando atrás. É só ter paciência.", "Agora é esperar o trem. Ele sempre vem."],
  "Pagode de cinco andares": ["Cinco andares e nenhum elevador. Merece aparecer.", "Daqui o pagode aparece bem. Está vendo?"],
  "Salão do Sensō-ji": ["O telhado enche a foto sozinho.", "Aqui, com o salão atrás. Fica reto?"],
  "Portão Hōzōmon": ["Todo mundo fotografa o portão da frente. Eu gosto é deste.", "É aqui. O portão coube?"],
};
const CAMINHO = {
  parque: ["Está vendo o fosso? Sem vento, ele vira espelho.", "Na primavera não se anda aqui, de tanta gente. Eu venho assim mesmo.", "Se a nuvem deixar, o monte Iwaki aparece lá atrás."],
  santuario: ["Eu sempre passo pelo lado do portão. O meio é o caminho dos deuses.", "Até o mirante são quase quatrocentos degraus. Eu conto todos, reclamando.", "De manhã cedo só se ouve passarinho por aqui.", "Meu avô dizia que o Fuji só aparece para quem subiu sem pressa.", "Parou, respirou, olhou para trás? A vista já vale daqui."],
  shibuya: ["Fique perto, que aqui eu já perdi até a minha irmã.", "Dizem que o Hachikō esperou quase dez anos. Eu espero dez minutos e já reclamo.", "Cada vez que o sinal abre, passa uma cidade inteira."],
  rio: ["O nome da ponte vem das cavalariças do xogum, que ficavam aqui perto.", "Sinta o vento. Meu cabelo que lute.", "À noite passam barcos com lanternas. Aqui de baixo é lindo."],
  mar: ["O mar aparece de repente, no fim da ladeira. Eu nunca me acostumo.", "Se ouvir a cancela, prepare a câmera.", "Vem gente do mundo inteiro fotografar este trenzinho."],
  templo: ["Dizem que dois irmãos pescadores acharam a imagem de Kannon no rio. O templo começou aí.", "A fumaça do caldeirão faz bem, dizem. Eu puxo um pouco para a cabeça.", "Sente o cheiro de incenso? Fica na roupa até amanhã."],
};
export const porQue = (fundo) => FUNDOS[fundo]?.[0] || "";
export const chegou = (fundo) => FUNDOS[fundo]?.[1] || "É aqui. O que acha?";
export const noCaminho = (lugar) => CAMINHO[lugar] || [];
