// Conversa com quem está na rua, nos passeios e no templo: o que cada tipo de pessoa (gente.js) diz.
//
// As dicas são de verdade: saem do calendário do jogo (o que acontece hoje, em que hora, e o que vem aí).
// Quem topa um retrato fica parado, posando, e vira um assunto da foto. Os tímidos não topam.
import { TIPOS } from "./corpos.js";
import { LUGARES, eventosDe, acontecimentoDe, proximos, tempoDe, estacao } from "./passeios/calendario.js";

// O Victor, de quem é a ideia do jogo, e a Tuanny, que viaja com ele (com, em corpos.js), estão num lugar diferente a cada dia. Com ?victor no endereço, em todos.
const RONDA = ["shibuya", "loja", "santuario", "templo", "rio", "parque", "mar"];
export const visitaDe = (dia, lugar) => RONDA[dia % RONDA.length] === lugar || (typeof location !== "undefined" && /[?&]victor\b/.test(location.search)) ? "victor" : null;
// Quem tem história própria: o cumprimento, as perguntas que se pode fazer, a resposta a quem pede um retrato e o nome dele na foto.
const PROPRIOS = {
  victor: {
    oi: ["Opa! Você reparou em mim. Quase ninguém repara.", "E aí! Hoje eu vim de turista."], retrato: "Claro! Fico aqui paradinho. Assim está bom?", foto: "Retrato do Victor",
    perguntas: [
      ["Quem é você?", ["Victor. Este jogo é ideia minha. Começou com uma viagem ao Japão e horas demais dentro de loja de câmera usada.", "Eu apareço cada dia num lugar. Na loja também: o Mori-san já nem estranha."]],
      ["Quem está com você?", ["A Tuanny, minha namorada. Ela espera em toda loja de câmera em que eu entro, e ainda sai bem em todas as fotos.", "A Tuanny. Todo lugar fica melhor com ela na frente. Aí eu peço só mais uma."]],
      ["Que câmera é essa?", ["Uma Canon A-1. Comprei aqui no Japão, usada, e não saiu mais do meu pescoço.", "Com ela eu fotografo em filme. A gente erra mais, mas olha melhor antes de clicar."]],
    ],
  },
  tuanny: {
    oi: ["Oi! Peraí, acho que lá vem mais uma foto minha.", "Oi! Se procura o Victor, é o da câmera no pescoço."], retrato: "Mais uma? Já estou treinada. Assim está bom?", foto: "Retrato da Tuanny",
    perguntas: [
      ["Você está com o Victor?", ["Estou. Tuanny, prazer! Ele fotografa o lugar, e eu saio na frente do lugar.", "Viemos juntos. Quando ele entra numa loja de câmera, eu já sei: vou esperar."]],
      ["Ele tira muita foto sua?", ["Em todo lugar que a gente vai. \"Fica ali, só mais uma.\" Nunca é só mais uma.", "Muitas. O bom é que eu lembro de cada lugar da viagem."]],
    ],
  },
};
export const RETRATOS = Object.fromEntries(Object.entries(PROPRIOS).map(([k, v]) => [k, v.foto]));

const HORA_TXT = { manha: "de manhã", tarde: "no fim da tarde", noite: "à noite" };
export const NOMES = {
  victor: "Victor", tuanny: "Tuanny", aluno: "Estudante", menina: "Menina de vestido", acolchoado: "Pessoa de gorro", vestido: "Moça de vestido", casaco: "Moça de casaco", fones: "Pessoa de fones", corrida: "Pessoa correndo", turista: "Turista de óculos escuros", executiva: "Moça de terno", barba: "Moço de barba",
  jovem: "Rapaz de mochila", moca: "Moça de bolsa", comum: "Alguém passeando", terno: "Moço de terno", mascara: "Pessoa de máscara", bone: "Rapaz de boné", estudante: "Estudante", fotografo: "Fotógrafo de chapéu",
  senhora: "Senhora de óculos", senhor: "Senhor de chapéu", crianca: "Criança de boné", quimono: "Pessoa de quimono",
};
const OI = {
  victor: PROPRIOS.victor.oi, tuanny: PROPRIOS.tuanny.oi, acolchoado: ["Oi! Não está com frio?", "Opa! Este casaco é um forno."], fones: ["Hã? Ah, desculpe, estava com música.", "Oi! Peraí, deixa eu abaixar o som."], corrida: ["Oi! Só um minuto… ufa.", "Rapidinho, que eu perco o ritmo!"], turista: ["Hi! Quer dizer, oi!", "Oi! Sabe onde fica a estação?"], barba: ["Fala! Tudo certo?", "Opa, bom te ver por aqui."],
  jovem: ["Opa, tudo bem?", "E aí! Tirando foto?"], moca: ["Oi! Posso ajudar?", "Olá! Que dia, né?"], comum: ["Boa! Também está passeando?", "Oi, tudo bem?"], terno: ["Pois não? Tenho uns minutos até o trem.", "Sim? Estou no intervalo."],
  mascara: ["Oi! Desculpe a máscara, é alergia.", "Olá, tudo bem?"], bone: ["Fala! Beleza?", "Opa! Essa câmera é de verdade?"], estudante: ["Ah, oi! Eu devia estar estudando.", "Oi! Você é turista?"], fotografo: ["Ah, um colega! Boa luz hoje?", "Também veio fotografar? Fique à vontade, tem lugar para dois."],
  senhora: ["Ora, bom dia para você.", "Que gentileza parar para conversar."], senhor: ["Hum? Ah, olá. Eu venho aqui todo dia.", "Pode chegar, eu não mordo."], crianca: ["Oi! Eu tenho sete anos!", "Você é fotógrafo mesmo?"], quimono: ["Olá! Este quimono demora uma hora para vestir.", "Boa! Devagar, que com estas sandálias eu não corro."],
};
const DO_LUGAR = {
  parque: ["Da ponte vermelha se pega o castelo inteiro. Todo mundo para no mesmo lugar, mas é o lugar certo.", "O fosso parado vira espelho. Abaixe bem a câmera que o castelo aparece duas vezes.", "O monte lá atrás é o Iwaki. Com nuvem ele some e parece que nunca existiu."],
  santuario: ["São quase quatrocentos degraus. Eu parei para respirar três vezes, e olha que eu treino.", "Do mirante o pagode fica na frente do Fuji. De manhã o monte está mais limpo.", "Passe pela lateral do portão, não pelo meio. O meio é o caminho dos deuses."],
  shibuya: ["Espere o sinal abrir com a câmera já pronta. São uns dez segundos com a rua cheia de gente.", "Marque sempre no Hachikō. Todo mundo marca, ninguém se acha.", "Com um tempo de meio segundo e a câmera apoiada, a multidão vira fumaça."],
  rio: ["Os barcos passam devagar. Dá para deixar o obturador aberto e a água fica lisa.", "Da margem a torre cabe inteira, mas só com lente aberta.", "Eu venho pelo vento. No verão, é o único lugar fresco da cidade."],
  mar: ["Ouviu a cancela? Quando ela toca, você tem poucos segundos até o trem passar.", "Acompanhe o trem com a câmera e clique no meio do caminho. O fundo borra e ele fica nítido.", "Com sol, olhe para o lado da ilha: às vezes o Fuji aparece."],
  templo: ["Jogue a moeda, junte as mãos e peça uma coisa só. Quem pede dez não recebe nenhuma.", "Se o papel da sorte sair ruim, não leve para casa. Amarre aqui e deixe o azar no templo.", "De manhã cedo quase não tem ninguém. À noite as luzes compensam a caminhada."],
};
const DO_TEMPO = { chuva: "Com chuva ninguém quer sair, e as ruas ficam lindas. Aproveite os reflexos.", neve: "Neve assim derrete até amanhã. Se eu fosse você, gastava o filme todo hoje.", nuvens: "Dia nublado é ótimo para rosto: não tem sombra dura.", sol: ["Na primavera a luz é mansa o dia inteiro.", "No verão, ao meio-dia, nem adianta. Espere o fim da tarde.", "No outono o sol já baixa cedo. A melhor luz dura meia hora.", "No inverno o ar é limpo: é quando se vê mais longe."] };

// x: { SAVE, lugar: id, hora, camera(): { nome, ano, tipo } | null, posar(p): quem topou o retrato, aoTopar?() }
export function criarPapo(x) {
  const deHoje = () => { // o que uma pessoa daqui saberia contar
    const d = x.SAVE.dia, l = [], a = acontecimentoDe(d), e = eventosDe(d).filter(e => e.lugares.includes(x.lugar));
    if (a && a.lugar === x.lugar) l.push(a.hora === x.hora ? `Já viu? ${a.txt} É só hoje, corra lá!` : `Se puder, volte ${HORA_TXT[a.hora]}. Dizem que hoje tem uma coisa rara: ${a.nome.toLowerCase()}.`);
    else if (a) l.push(`O melhor de hoje é em outro canto: ${LUGARES[a.lugar].nome}. ${HORA_TXT[a.hora][0].toUpperCase() + HORA_TXT[a.hora].slice(1)} vai ter ${a.nome.toLowerCase()} por lá.`);
    for (const v of e) l.push(`${v.nome}! ${v.txt}`);
    const p = proximos(d, 1)[0]; if (p) l.push(`${p.em === 1 ? "Amanhã" : `Daqui a ${p.em} dias`} tem ${p.e.nome.toLowerCase()}${p.e.lugares.length === 1 && LUGARES[p.e.lugares[0]] ? `, em ${LUGARES[p.e.lugares[0]].nome}` : ""}. Guarde filme para isso.`);
    const t = tempoDe(d); l.push(t === "sol" ? DO_TEMPO.sol[estacao(d)] : DO_TEMPO[t]);
    return l;
  };
  const tipoDe = (p, l) => l[p.tipo] ? p.tipo : TIPOS[p.tipo]?.como || (p.tipo[0] === "q" ? "quimono" : p.tipo), um = (l, p, k = 0) => l[(Math.floor(p.sorte * 97) + k) % l.length];
  function daCamera(p) {
    const c = x.camera?.(); if (!c) return "Você veio passear sem câmera? Às vezes é o melhor jeito de olhar.";
    if (TIPOS[p.tipo]?.alt) return c.tipo === "digital" ? "Deixa eu ver a foto na telinha! Deixa!" : "Cadê a telinha? Quebrou?";
    const velha = c.ano && c.ano < 1980, dono = ["fotografo", "senhor", "senhora"].includes(p.tipo);
    if (dono && c.ano) return velha ? `É uma ${c.nome}? De ${c.ano}! ${p.tipo === "fotografo" ? "Não venda nunca. E teste o obturador de vez em quando, para ele não travar." : "Meu irmão tinha uma igual. Faz o mesmo barulhinho até hoje?"}` : `Uma ${c.nome}. Moderna para mim, mas quem faz a foto é o olho.`;
    return c.tipo === "filme" ? `Isso é filme? Uma ${c.nome}! E como você sabe se ficou boa? Ah, não sabe. Que coragem.` : c.tipo === "instantanea" ? "Dessas que cospem a foto? Eu adoro. A minha geladeira é cheia delas." : `Bonita a sua ${c.nome}. Eu só uso o celular, e nunca mais olho as fotos.`;
  }
  const volta = (p, txt) => ({ txt, opcoes: menu(p) });
  function menu(p) {
    const op = []; if (p.cansado && !p.aliviado) op.push(["Quer ajuda?", () => volta(p, "Só preciso de fôlego… e de alguma coisa quente. O carrinho do estacionamento vende amazake, mas lá embaixo eu não volto mais hoje.")]);
    const dele = PROPRIOS[p.tipo]; for (const [pergunta, l] of dele?.perguntas || []) op.push([pergunta, () => { p[pergunta] = (p[pergunta] ?? -1) + 1; return volta(p, l[p[pergunta] % l.length]); }]);
    op.push(["O que vale a pena ver aqui?", () => { const l = [...DO_LUGAR[x.lugar] || [], ...deHoje()], i = p.dica = p.dica ?? Math.floor(p.sorte * l.length); p.dica++; return volta(p, l[i % l.length]); }]);
    if (!dele) op.push([x.camera?.() ? "O que acha da minha câmera?" : "Você fotografa também?", () => volta(p, daCamera(p))]);
    if (x.posar && x.camera?.() && !p.negou && !p.topou) op.push(["Posso tirar um retrato seu?", () => {
      if (p.timido) { p.negou = true; return volta(p, um(["Ai, não. Eu saio de olho fechado em todas.", "Melhor não, desculpe. Fotografe a paisagem, ela não pisca."], p)); }
      p.topou = true; x.posar(p); return { txt: dele?.retrato || um(["Claro! Fico aqui paradinho. Assim está bom?", "Pode! Deixa eu só arrumar o cabelo. Pronto.", "Um retrato? Faz anos que ninguém me pede. Vamos lá."], p), opcoes: [["Perfeito, fique assim!", null]] };
    }]);
    op.push(["Até mais", null]); return op;
  }
  const nome = (p) => NOMES[tipoDe(p, NOMES)] || NOMES.comum;
  const comecar = (p) => { const t = p.cansado && !p.aliviado ? um(["Só um… minutinho… Ufa. Trezentos e noventa e oito degraus.", "Me disseram que era “uma escadinha”. Ufa… uma escadinha!", "Espera… deixa eu… respirar. Pronto. Valeu cada degrau, olha esse Fuji."], p, p.falou || 0) : p.falou ? um(["Você de novo! Conseguiu a foto?", "Oi outra vez. Diga."], p, p.falou) : um(OI[tipoDe(p, OI)] || OI.comum, p); p.falou = (p.falou || 0) + 1; return { txt: t, opcoes: menu(p) }; };
  return { comecar, nome, retratar(p) { p.topou = true; x.posar?.(p); } };
}

// O que a caixa de conversa (conversa.js) precisa de quem fala. povo: de onde a pessoa vem (gente.js)
export function falante(p, nome, aoFim) {
  p.conversa = true;
  return {
    nome, sub: "", falar(l) { p.falando = l !== ""; }, fim(despediu) { p.conversa = p.falando = false; if (despediu && !(p.t0 < p.posa)) { p.gesto = "reverencia"; p.tg = p.t0 ?? 0; } aoFim?.(despediu); },
    get rosto() { return { x: p.x, y: p.y + 1.55 * p.alt, z: p.z }; },
  };
}
