// Balcão de negócios (etapa 8): vender e dar na troca o que você já comprou. As regras do conserto também ficam aqui,
// mas quem avalia e conserta é a assistência técnica (assistencia.js).
//
// Regras, todas aqui em cima para dar para ajustar num lugar só:
// - A loja paga uma parte do valor de verdade: mais se a peça funciona, menos se tem defeito sério.
// - Na troca (abatendo da sacola) ela paga um pouco mais que em dinheiro.
// - Compra poucas peças por visita, e não compra de volta no mesmo dia o que acabou de vender.
// - O conserto é pago na hora e fica pronto no dia seguinte. Risco no vidro e bálsamo não têm conserto.
import { NOTAS, defeitoDe } from "./achados.js";
import { iene } from "./carteira.js";

export const POR_VISITA = 3;                        // quantas peças a loja compra por visita (venda + troca)
export const PAGA = { funciona: .6, defeito: .45 }; // parte do valor paga em dinheiro
export const BONUS_TROCA = .15;                     // a mais quando a peça entra na troca
const LEVE = .85;                                   // defeitos que somam até aqui não atrapalham o uso

// Conserto de cada defeito: [parte fixa em ienes, parte do valor da peça sem defeito]. Sem linha = sem conserto.
export const CONSERTO = {
  fungo: [2000, .08], nevoa: [2000, .08], obturador: [3000, .15], fotometro: [2000, .08], vedacao: [800, 0], prisma: [2500, .1],
  pilha: [1500, .05], lentas: [2000, .08], couro: [800, 0], sensor: [1000, .03], disparos: [4000, .12], tela: [2000, .04],
  liga: [4000, .2], cartao: [2500, .1], borracha: [800, 0], oleo: [2000, .08], foco: [1500, .05], af: [3500, .15], poeira: [1000, .01],
};

export const QUEBRADA = 1.5; // quanto o conserto encarece se a peça quebrou na sua bancada (oficina.js)

export const cem = (v) => Math.max(100, Math.round(v / 100) * 100);
const sobra = (c) => (c.defeitos || []).reduce((m, id) => m * (defeitoDe(c.tipo, id)?.mult ?? 1), 1);
export const funciona = (c) => sobra(c) >= LEVE;
export const emDinheiro = (c) => cem((c.valor || 0) * (funciona(c) ? PAGA.funciona : PAGA.defeito));
export const naTroca = (c) => cem((c.valor || 0) * ((funciona(c) ? PAGA.funciona : PAGA.defeito) + BONUS_TROCA));
export function custoConserto(c, id) {
  const r = CONSERTO[id]; if (!r) return null;
  return cem((r[0] + (c.valor || 0) / sobra(c) * r[1]) * (c.quebrados?.includes(id) ? QUEBRADA : 1));
}
// Quanto a peça passa a valer sem esse defeito. Junk consertada por inteiro sai do junk e vira 並品.
export function semDefeito(c, id) {
  const defeitos = c.defeitos.filter(d => d !== id);
  const promove = c.nota === "J" && !defeitos.length;
  return { defeitos, quebrados: (c.quebrados || []).filter(d => d !== id), nota: promove ? "C" : c.nota, valor: cem(c.valor / (defeitoDe(c.tipo, id)?.mult ?? 1) * (promove ? NOTAS.C.mult / NOTAS.J.mult : 1)) };
}

// Por que a loja não compra esta peça agora (texto) ou null se compra.
export function impedimento(c, s) {
  if (c.conserto) return "Na oficina: fica pronta amanhã.";
  if (c.anuncio?.pedido) return "Enviada para um comprador da internet: a resposta chega amanhã.";
  if (c.anuncio) return "Anunciada online: tire o anúncio em casa para negociar aqui.";
  if (c.visita === s.visitas) return "Comprada hoje: a loja só compra de volta a partir de amanhã.";
  if (!c.inspecionado) return "Ainda não avaliada: o Mori-san só compra peça com laudo. Leve ao Tanaka-san, na rua, ao lado da escada.";
  return null;
}
export const restam = (s) => Math.max(0, POR_VISITA - (s.negociadas || 0));

// daLoja: conta no limite de peças que a loja compra por visita (a venda online não conta)
export function sair(s, c, recebido, daLoja = true) {
  s.compras.splice(s.compras.indexOf(c), 1);
  if (daLoja) s.negociadas = (s.negociadas || 0) + 1;
  if (daLoja && c.tipo !== "lente") s.naLoja = [...(s.naLoja || []), { id: c.id, visita: s.visitas }].slice(-3); // espera a revisão atrás do balcão (loja-uso.js)
  s.tive ||= []; if (!s.tive.includes(c.id)) s.tive.push(c.id);
  s.ganho = (s.ganho || 0) + recebido;
  s.melhorLucro = Math.max(s.melhorLucro || 0, recebido - c.pago - (c.consertos || 0));
}
export function vender(s, c) {
  if (!restam(s) || impedimento(c, s)) return 0;
  const v = emDinheiro(c);
  sair(s, c, v); s.dinheiro += v; s.vendas = (s.vendas || 0) + 1;
  return v;
}
// Conta da troca: o crédito abate do total; o que passar volta em dinheiro, pelo preço de venda.
export function contaTroca(pecas, total) {
  const credito = pecas.reduce((t, c) => t + naTroca(c), 0), dinheiro = pecas.reduce((t, c) => t + emDinheiro(c), 0);
  const passou = Math.max(0, credito - total);
  return { credito, pagar: Math.max(0, total - credito), troco: passou ? Math.floor(passou * dinheiro / credito / 100) * 100 : 0 };
}
// Entrega as peças da troca (a parte em dinheiro fica com quem chama).
export function entregarNaTroca(s, pecas, total) {
  const { credito, troco } = contaTroca(pecas, total);
  const recebido = Math.min(credito, total) + troco;
  for (const c of pecas) sair(s, c, Math.round(recebido * naTroca(c) / credito));
  s.trocas = (s.trocas || 0) + 1;
}
export function consertar(s, c, id) {
  const custo = custoConserto(c, id);
  if (custo === null || custo > s.dinheiro || c.anuncio || !c.inspecionado || !c.defeitos.includes(id) || c.conserto?.defeitos.includes(id)) return 0;
  s.dinheiro -= custo; c.consertos = (c.consertos || 0) + custo;
  c.conserto ||= { visita: s.visitas, defeitos: [] }; c.conserto.defeitos.push(id);
  return custo;
}
// No começo da visita: o que estava na oficina volta consertado. Devolve as peças prontas.
export function buscarNaOficina(s) {
  const prontas = s.compras.filter(c => c.conserto && c.conserto.visita < s.visitas);
  for (const c of prontas) {
    for (const id of c.conserto.defeitos) if (c.defeitos.includes(id)) Object.assign(c, semDefeito(c, id));
    delete c.conserto; s.consertadas = (s.consertadas || 0) + 1;
  }
  return prontas;
}
// Quem ficou sem dinheiro e sem nada que valha vender recebe um empurrão para continuar jogando.
export const MINIMO = 5000;
export function socorro(s) {
  if (s.dinheiro + s.compras.reduce((t, c) => t + emDinheiro(c), 0) >= MINIMO) return 0;
  const v = MINIMO - s.dinheiro; s.dinheiro = MINIMO; return v;
}

// ---------- tela ----------
function el(tag, txt, classe) { const e = document.createElement(tag); if (txt) e.textContent = txt; if (classe) e.className = classe; return e; }
function botao(txt, acao, dados = {}, classe = "") { const b = el("button", txt, classe); b.dataset.acao = acao; Object.assign(b.dataset, dados); return b; }

// x: { sacola: [{nome, est}], troca: Set de peças, confirmar: peça esperando o segundo clique ou null }
export function desenharBalcao(raiz, s, x) {
  const total = x.sacola.reduce((t, i) => t + i.est.precoNum, 0), livres = restam(s) - x.troca.size;
  raiz.replaceChildren(el("h2", "Balcão · 買取"));
  const compra = restam(s);
  raiz.append(el("div", `Carteira ${iene(s.dinheiro)} · ${compra ? `a loja ainda compra ${compra} ${compra === 1 ? "peça" : "peças"} hoje` : "a loja não compra mais nada hoje"}`, "bl-resumo"));
  raiz.append(el("div", `Peça que funciona sai por ${PAGA.funciona * 100}% do valor; com defeito sério, por ${PAGA.defeito * 100}%. Na troca, a loja paga mais. Avaliação e conserto são com o Tanaka-san, na rua, ao lado da escada.`, "bl-fraco"));
  if (x.sacola.length) {
    const cx = el("div", "", "bl-sacola"), conta = contaTroca([...x.troca], total);
    cx.append(el("b", `Na sacola: ${x.sacola.map(i => i.nome).join(", ")} · ${iene(total)}`));
    if (x.troca.size) {
      cx.append(el("div", `Troca: −${iene(conta.credito)} · ` + (conta.troco ? `você recebe ${iene(conta.troco)} de troco` : `falta pagar ${iene(conta.pagar)}`)));
      const b = botao("Fechar a troca", "fechar-troca", {}, "bl-forte"); b.disabled = conta.pagar > s.dinheiro;
      cx.append(b); if (b.disabled) cx.append(el("span", ` Faltam ${iene(conta.pagar - s.dinheiro)}.`, "bl-ruim"));
    } else cx.append(el("div", "Escolha abaixo o que quer dar na troca, ou feche e aperte B para pagar em dinheiro.", "bl-fraco"));
    raiz.append(cx);
  }
  if (!s.compras.length) { raiz.append(el("p", "Você ainda não tem nada para negociar. Compre alguma coisa e volte aqui.")); return; }
  const lista = el("div", "", "bl-lista");
  s.compras.map((c, i) => [c, i]).reverse().forEach(([c, i]) => {
    const card = el("div", "", "bl-card" + (x.troca.has(c) ? " na-troca" : "")), nota = NOTAS[c.nota];
    card.append(el("b", c.nome, "bl-nome"), el("div", [nota && `${nota.jp} ${nota.pt}`, `pagou ${iene(c.pago)}` + (c.consertos ? ` + ${iene(c.consertos)} de conserto` : ""), c.inspecionado && `vale ${iene(c.valor)}`].filter(Boolean).join(" · "), "bl-fraco"));
    const imp = impedimento(c, s);
    if (c.inspecionado) for (const id of c.defeitos || []) {
      const l = el("div", "", "bl-defeito"); l.append(el("span", defeitoDe(c.tipo, id)?.txt || id));
      if (c.conserto?.defeitos.includes(id)) l.append(el("i", "na oficina"));
      card.append(l);
    }
    if (imp) card.append(el("div", imp, "bl-fraco"));
    const bs = el("div", "", "bl-botoes");
    if (!imp) {
      const v = botao(x.confirmar === c ? `Confirmar a venda por ${iene(emDinheiro(c))}` : `Vender ${iene(emDinheiro(c))}`, "vender", { i }, x.confirmar === c ? "bl-forte" : "");
      v.disabled = livres <= 0 || x.troca.has(c); bs.append(v);
      if (x.sacola.length) { const t = botao(x.troca.has(c) ? "Tirar da troca" : `Dar na troca ${iene(naTroca(c))}`, "trocar", { i }); t.disabled = !x.troca.has(c) && livres <= 0; bs.append(t); }
    }
    if (bs.children.length) card.append(bs);
    lista.append(card);
  });
  raiz.append(lista);
}
