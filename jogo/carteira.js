// Carteira, sacola e compras do jogador, salvas no navegador (localStorage).
//
// O que fica salvo: dinheiro, o dia do jogo, número de visitas, total gasto e a lista do que você comprou e
// que ainda é seu (com a nota, os defeitos, os testes que você fez, se o técnico já avaliou, quanto pagou e quanto vale). A sacola não fica salva:
// o que não foi pago volta para a prateleira quando você sai da loja.
//
// Para começar do zero: abra o jogo com ?zerar=1 no endereço.

import { apagarImagens } from "./fotos.js";
import { ajuda } from "./sorte.js";

const CHAVE = "kameraMori.v1";
export const DINHEIRO_INICIAL = 80000;

function vazio() { return { versao: 1, dinheiro: DINHEIRO_INICIAL, dia: 0, visitas: 0, gasto: 0, compras: [] }; }

// O save como está no navegador, sem mexer nele (null se não há).
export function salvo() {
  if (new URL(location.href).searchParams.has("zerar")) return null;
  try { const d = JSON.parse(localStorage.getItem(CHAVE) || "null"); return d?.versao === 1 ? d : null; } catch { return null; }
}

export function carregar() {
  const url = new URL(location.href);
  if (url.searchParams.has("zerar")) {
    zerar();
    // tira o ?zerar do endereço, para a próxima visita não apagar tudo de novo
    url.searchParams.delete("zerar"); try { history.replaceState(null, "", url); } catch { }
  }
  const d = salvo() || vazio();
  d.dia ??= d.visitas; // save de antes do contador de dias
  // Recarregar a página continua a mesma visita (mesmo estoque, menos o que você levou). A visita só vira quando
  // você dorme (encerrarVisita) ou abre outra ?semente=. O dia só sobe dormindo: é um inteiro que nunca volta atrás.
  const pedida = parseInt(url.searchParams.get("semente"));
  if (d.semente == null || d.foiEmbora || (Number.isFinite(pedida) && pedida !== d.semente)) {
    if (!d.dia || d.foiEmbora) d.dia++;
    if (d.foiEmbora) d.acordou = true; // o jogo começa em casa, ao lado da cama, até você sair
    d.visitas++;
    d.semente = Number.isFinite(pedida) ? pedida : Math.random() * 2 ** 32 >>> 0;
    d.negociadas = 0; // quantas peças a loja já comprou de você nesta visita (balcao.js)
    d.levadas = [];   // peças do estoque desta visita que você já comprou (número do sorteio)
    d.minutos = 0;    // quanto da tarde já passou, em minutos (inspecao.js)
    d.testes = {};    // testes feitos nesta visita: número da peça no sorteio → ids dos testes
    d.pechinchas = {}; delete d.paciencia; // preços combinados e a paciência do vendedor (pechincha.js)
    d.sorteDaLoja = 1 + ajuda(d, "achado"); // guardada, para recarregar a página dar a mesma loja mesmo depois de outra oração
    delete d.foiEmbora;
  }
  d.minutos ??= 0; d.testes ??= {}; // save de antes do relógio
  salvar(d);
  return d;
}

export function encerrarVisita(d) { d.foiEmbora = true; salvar(d); }

export function zerar() { try { localStorage.removeItem(CHAVE); } catch { } return apagarImagens(); }

export function salvar(d) {
  try { localStorage.setItem(CHAVE, JSON.stringify(d)); return true; } catch { return false; }
}

// Registro de uma peça comprada (só dados simples, para caber no localStorage e servir à coleção da etapa 7).
// "inspecionado" só vira true na avaliação do técnico (assistencia.js): até lá o jogo não conta os defeitos nem o valor.
export function registro(est, visita, testes = []) {
  const e = est.estado || {};
  return {
    tipo: est.lente ? "lente" : "camera",
    id: est.lente ? est.lente.id : est.camera?.id,
    nome: est.lente ? est.lente.nome : est.nome,
    rr: (est.lente || est.camera)?.rr || 1,
    pago: est.precoNum, valor: Math.round(est.valor || 0),
    nota: e.nota, defeitos: (e.defeitos || []).map(d => d.id), inspecionado: false, testes,
    serie: est.n, junk: !!est.junk, visita, // serie: o número da peça, que repete as mesmas marcas em casa (desgaste.js)
    data: new Date().toISOString().slice(0, 10),
  };
}

export const iene = (v) => "¥" + Math.round(v).toLocaleString("en-US");
