// Encomendas de fotos: gente da internet, revistas e lojas pagam por uma foto de um lugar, de um assunto ou de uma pessoa.
//
// O caminho de uma encomenda: fotografar, revelar (se for filme), escolher a foto na caixa de correio da rua (correio3d.js e
// entrega.js) e receber na hora em que o envelope entra. Nada é entregue sozinho: a foto certa espera você mandar.
// Um pedido novo por dia, até três abertos, cinco dias de prazo. Além desses, alguém que você encontra num passeio pode
// pedir um retrato ali mesmo (propostaDaRua). Quem pede retrato chama você
// perto da chegada e o leva até o fundo que escolheu (encontros.js).
import { gerador } from "./estoque.js";
import { LUGARES as PASSEIOS, TEMPLO, HORAS, eventosDe } from "./passeios/calendario.js";

const LUGARES = { ...PASSEIOS, templo: TEMPLO }; // o Sensō-ji não é passeio, mas também recebe encomendas
export const PRAZO = 5, ABERTOS = 3;
export const CAPRICHO = .3; // a mais por foto de filme revelada em casa sem nenhum erro (revelacao.js)
const RETRATO = .45, NA_RUA = .6; // chance de o pedido do dia ser um retrato; e de alguém pedir um num passeio
const CLIENTES = ["Revista Tabi", "Café Komorebi", "Sra. Ishikawa", "Editora Kaze", "Pousada Umi", "Sr. Nakamura", "Jornal do Bairro", "Galeria Hikari", "Tanaka-san"];
const SEMPRE = {
  parque: ["Ponte vermelha", "Castelo de Hirosaki", "Pavilhão", "Pessoa à beira do lago"], santuario: ["Portões vermelhos", "Pagode", "Cão-leão de pedra", "Salão do santuário"], shibuya: ["Cruzamento de Shibuya", "Pessoa na esquina", "Estátua do Hachikō", "Rua dos letreiros"],
  rio: ["Ponte de ferro", "Torre", "Pescador"], mar: ["Trem verde", "Passagem de nível", "Estudante na cancela"],
  templo: ["Salão do Sensō-ji", "Pagode de cinco andares", "Caldeirão de incenso", "Lanterna vermelha", "Portão Hōzōmon"],
};
// O que quem pede um retrato gostaria de ter atrás: não é obrigatório, paga a mais.
export const FUNDOS = { parque: ["Castelo de Hirosaki", "Ponte vermelha"], santuario: ["Portões vermelhos", "Pagode"], shibuya: ["Estátua do Hachikō", "Cruzamento de Shibuya"], rio: ["Ponte de ferro", "Torre"], mar: ["Passagem de nível", "Trem verde"], templo: ["Pagode de cinco andares", "Salão do Sensō-ji", "Portão Hōzōmon"] };

// Quem pede retratos. tipo: o corpo (corpos.js); cores: as da roupa; jeito: como reconhecer a pessoa de longe.
// escolhe: { lugar: [fundo, por quê] }, onde a pessoa tem um fundo só dela; nos outros lugares ele é sorteado (FUNDOS).
export const PESSOAS = {
  aoi: { nome: "Aoi", tipo: "aoi", cores: { cor: 0x2f5d8c, acento: 0xf2ecdc, estampa: 6 }, jeito: "quimono azul de bolinhas brancas", motivo: "É para a minha avó. Este quimono era dela.",
    escolhe: { templo: ["Salão do Sensō-ji", "Minha avó casou aqui, com este mesmo quimono."], santuario: ["Portões vermelhos", "Azul com vermelho. A minha avó aprovaria."] } },
  kenta: { nome: "Kenta", tipo: "kenta", cores: { cor: 0xe8a92e, calca: 0x33466b, estampa: 0 }, jeito: "moletom amarelo e fones vermelhos", motivo: "É para a capa do meu primeiro disco. Vai ter umas doze cópias.",
    escolhe: { shibuya: ["Cruzamento de Shibuya", "O disco se chama \"Sinal Aberto\". Precisa do cruzamento."], rio: ["Ponte de ferro", "Eu ensaio debaixo dessa ponte. O eco ajuda."] } },
  fujita: { nome: "Sra. Fujita", tipo: "senhora", cores: { cor: 0x9a5a5a, calca: 0x4a3f4a, estampa: 0 }, jeito: "cardigã cor de vinho, óculos e cabelo grisalho", motivo: "Faço oitenta anos este mês. Quero uma foto que não seja de documento.",
    escolhe: { parque: ["Castelo de Hirosaki", "Eu brincava aqui quando menina. O castelo não envelheceu nada."], templo: ["Pagode de cinco andares", "Eu vi levantarem esse pagode de novo, em 1973. Trouxe os filhos para olhar."] } },
  okada: { nome: "Sr. Okada", tipo: "okada", cores: { cor: 0xdbe5ee, calca: 0x4a4640, estampa: 2 }, jeito: "suspensórios vermelhos, bengala e chapéu marrom", motivo: "Minha esposa tirou a última, faz dez anos. Já passou da hora.",
    escolhe: { shibuya: ["Estátua do Hachikō", "Era aqui que eu esperava a minha esposa. Ela sempre atrasava."], mar: ["Trem verde", "Era o trem dos nossos domingos."] } },
  naomi: { nome: "Naomi", tipo: "executiva", cores: { cor: 0x7a2f3a, calca: 0x7a2f3a, estampa: 0 }, jeito: "terno vinho e pasta", motivo: "Vou abrir o meu escritório e preciso de um retrato para a porta.",
    escolhe: { rio: ["Torre", "O escritório fica daquele lado do rio. A torre é a nossa vizinha."], shibuya: ["Cruzamento de Shibuya", "Todo cliente meu passa por aqui."] } },
  daichi: { nome: "Daichi", tipo: "barba", cores: { cor: 0x5d7a5a, calca: 0x3b4a63, estampa: 2 }, jeito: "camisa xadrez verde e barba", motivo: "É para o cardápio do meu restaurante. Foto do cozinheiro dá confiança.",
    escolhe: { rio: ["Ponte de ferro", "O restaurante fica do outro lado da ponte."], templo: ["Portão Hōzōmon", "Comecei vendendo bolinho aqui perto, do lado de fora do portão."] } },
  mei: { nome: "Mei", tipo: "vestido", cores: { cor: 0xa8473a, calca: 0xa8473a, estampa: 6 }, jeito: "vestido vermelho de bolinhas", motivo: "É para o convite do meu casamento. Ele fotografa mal, coitado.",
    escolhe: { parque: ["Ponte vermelha", "Foi nessa ponte que ele me pediu em casamento."], santuario: ["Pagode", "A festa vai ser aqui perto. Assim ninguém erra o caminho."] } },
  ryo: { nome: "Ryo", tipo: "corrida", cores: { cor: 0x2f9a8a, calca: 0x1d2028, estampa: 7, acento: 0xe8e6e0 }, jeito: "camiseta de corrida verde e faixa na cabeça", motivo: "Vou correr a minha primeira maratona. Quero o antes; o depois eu não garanto.",
    escolhe: { rio: ["Torre", "Eu treino nesta margem. A torre marca o meu quilômetro final."], santuario: ["Portões vermelhos", "Subo essa escadaria duas vezes por semana."] } },
  yuna: { nome: "Yuna", tipo: "casaco", cores: { cor: 0xb08a5c, calca: 0x23262e, estampa: 0 }, jeito: "casaco comprido bege", motivo: "Vou me mudar para longe e quero uma foto minha daqui.",
    escolhe: { mar: ["Passagem de nível", "Eu atravessava aqui todo dia para ir à escola."], parque: ["Ponte vermelha", "É o lugar de que eu vou sentir mais falta."] } },
  leo: { nome: "Leo", tipo: "turista", cores: { cor: 0x3f6fa8, calca: 0xc9bda4, estampa: 6, acento: 0xe8e6e0 }, jeito: "chapéu claro, óculos escuros e bermuda", motivo: "É para mandar para a família no Recife. Selfie eles não aceitam mais.",
    escolhe: { shibuya: ["Estátua do Hachikō", "Minha mãe chorou três dias com o filme do cachorro."], templo: ["Pagode de cinco andares", "No Recife não tem um desses. Já conferi."] } },
};
const um = (l, r) => l[r() * l.length | 0], cem = (v) => Math.round(v / 100) * 100;
const nomeDoRetrato = (id) => `Retrato de ${PESSOAS[id].nome}`;

// Um pedido de retrato. fora: quem já tem um pedido aberto, para a mesma pessoa não pedir duas vezes. de: quem pede, se já se sabe.
export function pedidoDeRetrato(r, { id, dia, lugar, fora = [], origem, de = null }) {
  const livres = Object.keys(PESSOAS).filter(k => !fora.includes(k)); if (!livres.length) return null;
  const sorteado = um(livres, r), quem = de || sorteado, nota = 45 + (r() * 4 | 0) * 5, p = { id, dia, ate: dia + PRAZO, cliente: PESSOAS[quem].nome, lugar, retrato: quem, assunto: nomeDoRetrato(quem), nota, fundo: um(FUNDOS[lugar], r), extra: cem(1200 + r() * 1300), origem };
  const dela = PESSOAS[quem].escolhe[lugar]; if (dela) p.fundo = dela[0];
  let paga = 3400; if (origem === "internet") { const h = r(); if (h < .35) { p.hora = "noite"; paga += 1600; } else if (h < .5) { p.hora = um(["manha", "tarde"], r); paga += 600; } }
  p.paga = cem(paga + nota * 25); return p;
}
const comRetrato = (s) => s.pedidos.lista.filter(p => p.retrato).map(p => p.retrato);

// Cria os pedidos que faltam até o dia de hoje e tira os vencidos.
export function atualizarPedidos(s) {
  s.pedidos ||= { ate: s.dia - 1, lista: [], entregues: 0 }; const P = s.pedidos;
  P.lista = P.lista.filter(p => s.dia <= p.ate); for (const p of P.lista) if (p.assunto === "Raposa de pedra") p.assunto = "Cão-leão de pedra"; // nome antigo, em saves de antes de 23/12
  for (let d = Math.max(P.ate + 1, s.dia - 2); d <= s.dia; d++) {
    if (P.lista.filter(p => p.origem !== "rua").length >= ABERTOS) break;
    const r = gerador(9000 + d * 37), lugar = um(Object.keys(LUGARES), r);
    if (gerador(4100 + d * 71)() < RETRATO) { const p = pedidoDeRetrato(r, { id: d, dia: d, lugar, fora: comRetrato(s), origem: "internet" }); if (p) { P.lista.push(p); continue; } }
    const p = { id: d, dia: d, ate: d + PRAZO, cliente: um(CLIENTES, r), lugar, nota: 50 + (r() * 4 | 0) * 5 }; let paga = 2400;
    p.assunto = um(SEMPRE[lugar], r);
    const jeito = r(); if (jeito < .22) { p.cor = false; paga += 1600; } else if (jeito < .42) { p.hora = um(Object.keys(HORAS), r); paga += p.hora === "noite" ? 1500 : 700; } else if (jeito < .58) { p.tipo = "filme"; paga += 1400; } else if (jeito < .66) { p.tipo = "instantanea"; paga += 1800; }
    // se há um evento grande perto, o pedido pode ser dele
    if (r() < .5) for (let k = d; k <= d + PRAZO; k++) { const e = eventosDe(k)[0]; if (e && e.id !== "chuvas") { p.lugar = um(e.lugares, r); p.evento = e.nome; p.diaDoEvento = k; delete p.assunto; delete p.hora; paga += 2200; break; } }
    p.paga = cem(paga + p.nota * 25); P.lista.push(p);
  }
  P.ate = s.dia; return P.lista;
}

// Alguém que você nunca viu pede um retrato no meio do passeio. Devolve o pedido, que só entra na lista com aceitar(), ou null.
// Um por dia, contando todos os lugares: o templo não gasta o passeio, e sem isso renderia um pedido a mais.
export function propostaDaRua(s, lugar) {
  atualizarPedidos(s); const id = `r${s.dia}${lugar}`, r = gerador(7000 + s.dia * 53 + Object.keys(LUGARES).indexOf(lugar) * 977);
  if (r() > NA_RUA || new RegExp(`^r${s.dia}\\D`).test(s.pedidos.rua || "") || s.pedidos.lista.some(p => p.retrato && p.lugar === lugar)) return null;
  return pedidoDeRetrato(r, { id, dia: s.dia, lugar, fora: comRetrato(s), origem: "rua" });
}
export function aceitar(s, p) { s.pedidos.rua = p.id; s.pedidos.lista.push(p); }
export function recusar(s, p) { s.pedidos.rua = p.id; }

const HORA_TXT = { manha: "de manhã", tarde: "no fim da tarde", noite: "à noite" };
export function textoDo(p) {
  const l = [p.evento ? `${p.evento}, em ${LUGARES[p.lugar].nome}` : `${p.assunto}, em ${LUGARES[p.lugar].nome}`]; if (p.cor === false) l.push("em preto e branco"); if (p.hora) l.push(HORA_TXT[p.hora]); if (p.tipo) l.push(p.tipo === "filme" ? "em filme" : "instantânea");
  return `${l.join(", ")}. Nota ${p.nota} ou mais.`;
}
// A segunda linha de um retrato: como achar a pessoa e o que paga a mais
export const pistaDo = (p) => p.retrato ? `Chama você perto da chegada: ${PESSOAS[p.retrato].jeito}. Com ${p.fundo} aparecendo atrás, paga mais ¥${p.extra.toLocaleString("en-US")}.` : "";

// ---------- que foto serve ----------
// O que falta para a foto servir ao pedido: lista de motivos, vazia se ela serve. Só para foto que o jogador já viu.
export function faltas(f, p) {
  const l = [];
  if (p.evento && !(f.eventos || []).includes(p.evento) && f.evento !== p.evento) l.push(`não é de ${p.evento}`);
  if (p.assunto && !f.assuntos?.includes(p.assunto)) l.push(p.retrato ? `${p.cliente} não aparece com nitidez` : `falta ${p.assunto}`);
  if (p.hora && f.hora !== p.hora) l.push(`tem de ser ${HORA_TXT[p.hora]}`);
  if (p.cor === false && f.cor !== false) l.push("tem de ser em preto e branco");
  if (p.tipo && f.tipo !== p.tipo) l.push(p.tipo === "filme" ? "tem de ser em filme" : "tem de ser instantânea");
  if (f.nota < p.nota) l.push(`nota ${f.nota}, e o pedido é ${p.nota}`);
  return l;
}
const doPedido = (f, p) => !f.pedido && f.dia >= p.dia && f.lugar === p.lugar;
// As fotos do lugar pedido, das que servem para as que quase servem: [{ foto, faltas }]
export const candidatas = (s, p) => (s.fotos || []).filter(f => f.revelada && doPedido(f, p)).map(foto => ({ foto, faltas: faltas(foto, p) })).sort((a, b) => a.faltas.length - b.faltas.length || b.foto.nota - a.foto.nota);
export const servem = (s, p) => candidatas(s, p).filter(c => !c.faltas.length).map(c => c.foto);
// Fotos daquele lugar que ainda estão no filme: podem servir, mas ninguém viu
export const noFilme = (s, p) => p.tipo === "instantanea" ? 0 : (s.fotos || []).filter(f => !f.revelada && doPedido(f, p)).length;
export const prontos = (s) => (s.pedidos?.lista || []).filter(p => s.dia <= p.ate && servem(s, p).length);

// ---------- entrega ----------
export const temFundo = (f, p) => !!p.fundo && !!f.assuntos?.includes(p.fundo);
export const pagamento = (p, f) => cem((p.paga + (temFundo(f, p) ? p.extra : 0)) * (f.mestre ? 1 + CAPRICHO : 1));
// Põe a foto no correio e recebe. Devolve quanto pagaram, ou 0 se ela não serve. Quem chama salva o save.
export function entregar(s, p, f) {
  if (!s.pedidos?.lista.includes(p) || !f.revelada || !doPedido(f, p) || faltas(f, p).length) return 0;
  const v = pagamento(p, f); f.pedido = p.id; s.dinheiro += v; s.pedidos.entregues = (s.pedidos.entregues || 0) + 1; s.pedidos.lista = s.pedidos.lista.filter(x => x !== p); return v;
}
