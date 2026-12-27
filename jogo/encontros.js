// Quem encomendou um retrato e espera por você no passeio, e quem resolve pedir um ali na hora (pedidos.js).
//
// A pessoa chama você perto da chegada, com o nome num balão, e conta com que fundo quer a foto. Daí vocês vão juntos: ela
// anda na frente, comenta o lugar, para quando você para e espera você fotografar. Também dá para combinar de se encontrar lá.
// No fundo escolhido (E) escolhe-se a pose, e ela vira um assunto da foto ("Retrato de Aoi").
//
// rota.js acha no próprio cenário onde ela chama, aonde vai e o caminho. As falas do caminho ficam em roteiros.js.
import * as THREE from "three";
import { gente } from "./gente.js";
import { lerDegraus } from "./degraus.js";
import { PESSOAS, atualizarPedidos, propostaDaRua, aceitar, recusar, servem, textoDo } from "./pedidos.js";
import { acharRota } from "./rota.js";
import { porQue, chegou, noCaminho } from "./roteiros.js";
import { iene } from "./carteira.js";

const VE = 40, CHAMA = 13;          // m: a que distância o balão aparece (de quem guia, sempre); e a que distância ela acena
const LONGE = 8.5, PERTO = 5.5;     // m: ela para quando você fica para trás, e segue quando você chega perto
const RAPIDO = 2.2;                 // m/s: o passo de quem combinou de encontrar você lá
const POSES = [["Fique natural, olhando para mim", "nada", "Assim? Certo. Não vou piscar."], ["Faça um sinal de paz", "paz", "Clássico! Avise quando for."], ["Acene para a câmera", "aceno", "Olá, câmera! Estou parecendo turista?"], ["Faça cara de quem está pensando", "pensa", "Hum… Estou pensando no almoço. Dá para notar?"]];

// x: { cena, lugar, SAVE, idLugar, hora, salvar, temCamera, equipamento(): { flash } | null }
export function criarEncontros({ cena, lugar, SAVE, idLugar, hora, chuva = false, salvar, temCamera = true, equipamento = () => null }) {
  const combinados = atualizarPedidos(SAVE).filter(p => p.retrato && p.lugar === idLugar && (!p.hora || p.hora === hora) && !servem(SAVE, p).length), proposta = temCamera ? propostaDaRua(SAVE, idLugar) : null;
  const usados = [], lista = [], { hypot, atan2, sin, cos, min, max, abs } = Math; for (const pedido of [...combinados, ...(proposta ? [proposta] : [])]) { const e = nova(pedido, pedido === proposta); if (e) lista.push(e); }

  cena.userData.clientes = lista.map(e => e.p); // quem passa desvia deles (gente.js)

  // fase: "espera" (perto da chegada), "guia" (anda na frente e espera você), "vai" (combinou de encontrar você lá) ou "chegou"
  // s, v, t: metros andados na rota até o instante t, e a velocidade dali em diante; lado: o desvio de quem vem vindo
  function nova(pedido, rua) {
    const R = acharRota(lugar, pedido.fundo, cena.userData.povo || [], usados); if (!R) return null; usados.push(R.de, R.ate);
    const Q = PESSOAS[pedido.retrato], e = { pedido, rua, ate: R.ate, rota: R.rota, fase: R.rota ? "espera" : "chegou", s: 0, v: 0, t: 0, lado: 0, giro: R.de.giro, casa: R.de, falou: false, topou: false, recusou: false, pose: "nada", fala: "", falaAte: 0, contou: 0, parada: 0, preso: 0 };
    const povo = gente(cena, [{ n: 1, parado: true, pose: (t) => onde(e, t), tipo: () => Q.tipo }], { chao: lugar.chao, semente: 40 + Object.keys(PESSOAS).indexOf(pedido.retrato), chuva }), p = povo.todos[0];
    Object.assign(p, Q.cores, { timido: false, fixo: true, encomenda: true });
    Object.assign(e, { p, povo, assunto: { nome: pedido.assunto, p: [p.x, p.y + 1.3 * p.alt, p.z], r: .7 * p.alt, retrato: true, some: true } });
    lugar.assuntos.push(e.assunto); return e;
  }
  // Onde ela está no instante t. Só depende dele e do que andar() decidiu no último quadro, porque a foto redesenha a cena em vários instantes.
  function onde(e, t) {
    if (!e.rota) return { x: e.casa.x, z: e.casa.z, giro: e.giro, d: 0, anda: 0 };
    const s = min(e.rota.total, e.s + e.v * max(0, t - e.t)), q = e.rota.em(s); // o desvio é para o lado, na direção do caminho
    return { x: q.x + cos(q.giro) * e.lado, z: q.z - sin(q.giro) * e.lado, giro: e.giro, d: s, anda: min(1, e.v / 1.1) };
  }

  // ---------- a conversa (conversa.js) ----------
  const doDe = (p) => lista.find(e => e.p === p);
  const motivoDoFundo = (e) => { const { escolhe } = PESSOAS[e.pedido.retrato], dela = escolhe[idLugar]; return dela?.[0] === e.pedido.fundo ? dela[1] : porQue(e.pedido.fundo); };
  function posar(e) { e.topou = true; e.assunto.some = false; e.p.posa = Infinity; }
  function poses(e, txt) { return { txt, opcoes: [...POSES.map(([t, gesto, resposta]) => [t, () => { posar(e); e.pose = gesto; return { txt: resposta, opcoes: [["Perfeito, fique assim!", null], ["Outra pose", () => poses(e, "Diga como.")]] }; }]), ["Já volto", null]] }; }
  function oQueQuer(e) {
    const { pedido: p } = e, eq = equipamento(), escuro = hora === "noite" ? eq?.flash ? " Está escuro: se tiver flash, use." : " Está escuro, então abra bem a lente ou use tripé." : "";
    return { txt: `Quero aparecer com nitidez, e a foto tem de ter nota ${p.nota} ou mais. Se ${p.fundo} aparecer atrás, eu pago ${iene(p.extra)} a mais.${escuro} Depois é só pôr na caixa de correio, até o dia ${p.ate}. Pago ${iene(p.paga)}.`, opcoes: menu(e) };
  }
  const seguir = (e, fase, txt, fim) => () => { e.fase = fase; e.parada = 0; return { txt, opcoes: [[fim, null]] }; };
  const irJunto = (e) => ["Vamos, eu sigo você", seguir(e, "guia", "Por aqui! Se quiser parar para fotografar, pare. Eu espero.", "Vamos")];
  const irSozinho = (e) => ["Te encontro lá", seguir(e, "vai", `Combinado. Eu vou na frente e espero por você lá. O meu nome aparece na direção certa.`, "Até já")];
  const menu = (e) => [...(e.fase === "espera" ? [irJunto(e), irSozinho(e)] : [[e.topou ? "Vamos tentar outra pose" : "Vamos fazer o retrato", () => poses(e, "Como eu fico?")]]), ["Como você quer a foto?", () => oQueQuer(e)], ["Para que é a foto?", () => ({ txt: PESSOAS[e.pedido.retrato].motivo, opcoes: menu(e) })], ["Até já", null]];
  const convite = (e) => e.fase === "espera" ? `Eu já escolhi o fundo: ${e.pedido.fundo}. ${motivoDoFundo(e)} Vamos até lá?` : "Como eu fico?";
  const papo = {
    nome: (p) => doDe(p).pedido.cliente,
    comecar(p) {
      const e = doDe(p), n = e.pedido.cliente, primeira = !e.falou; e.falou = true; e.fala = "";
      if (e.recusou) return { txt: "Sem problema. Bom passeio para você!", opcoes: [["Obrigado", null]] };
      if (e.rua) return { txt: `Com licença! Essa câmera é de verdade? ${PESSOAS[e.pedido.retrato].motivo} Você faria um retrato meu? Pago ${iene(e.pedido.paga)} quando a foto chegar pelo correio.`, opcoes: [
        ["Claro, eu faço", () => { e.rua = false; aceitar(SAVE, e.pedido); salvar(); return { txt: `Que bom! Eu me chamo ${n}. O endereço fica anotado na encomenda. ${convite(e)}`, opcoes: e.fase === "espera" ? menu(e) : poses(e, "").opcoes }; }],
        ["Como você quer a foto?", () => ({ ...oQueQuer(e), opcoes: this.comecar(p).opcoes })],
        ["Desculpe, hoje não", () => { e.recusou = true; recusar(SAVE, e.pedido); salvar(); return { txt: "Tudo bem, eu entendo. Obrigado mesmo assim.", opcoes: [["Até mais", null]] }; }]] };
      if (!equipamento()) return { txt: `Você é o fotógrafo da internet, não é? Eu sou ${n}. Mas… cadê a câmera?`, opcoes: [["Vou pegar uma", null]] };
      if (e.fase === "guia" || e.fase === "vai") return { txt: "É logo ali na frente. Quer ir junto ou me encontra lá?", opcoes: [irJunto(e), irSozinho(e)] };
      if (e.fase === "espera") return { txt: primeira ? `Você veio! Eu sou ${n}, da encomenda na internet. ${convite(e)}` : convite(e), opcoes: menu(e) };
      if (primeira && !e.topou) return { txt: `Você veio! Eu sou ${n}, da encomenda na internet. Reconheceu pela roupa? ${PESSOAS[e.pedido.retrato].motivo}`, opcoes: menu(e) };
      return { txt: e.pronta ? "E aí, ficou boa? Se quiser, fazemos mais uma." : e.topou ? "Pronto quando você estiver." : chegou(e.pedido.fundo), opcoes: menu(e) };
    },
  };

  // ---------- a cada quadro ----------
  const dizer = (e, txt, t, s = 5) => { e.fala = txt; e.falaAte = t + s; };
  const falasDe = lista.map(({ pedido }) => { const l = noCaminho(idLugar), k = pedido.dia % (l.length || 1); return [...l.slice(k), ...l.slice(0, k)]; });
  // Quem está no caminho dela, logo à frente: ela passa pelo lado; sem espaço, vai mais devagar. Presa há tempo demais, passa assim mesmo.
  function desviar(e, q, j, dt) {
    const sx = sin(q.giro), cz = cos(q.giro), x = q.x, z = q.z; let quer = 0, freio = 1;
    const ve = (ox, oz) => { const dx = ox - x, dz = oz - z, f = dx * sx + dz * cz, l = dx * cz - dz * sx; if (f < .1 || f > 2 || abs(l - e.lado) > .55) return; // l: para que lado dela está a pessoa
      const ops = [l - .7, l + .7].filter(c => abs(c) < 1.3 && lugar.livre(x + cz * c, z - sx * c, .3) && lugar.livre(x + cz * c + sx * f, z - sx * c + cz * f, .3)).sort((a, b) => abs(a - e.lado) - abs(b - e.lado));
      if (ops.length) { quer = ops[0]; if (f < 1.1) freio = min(freio, .5); } else if (f < 1.2) freio = 0; };
    ve(j.x, j.z); for (const g of cena.userData.povo) for (const o of g.todos) if (o !== e.p && !o.some && abs(o.x - x) < 2.2 && abs(o.z - z) < 2.2) ve(o.x, o.z);
    e.preso = freio ? max(0, e.preso - dt) : e.preso + dt; if (e.preso > 2.5) freio = .6;
    if (!quer && abs(e.lado) > .02 && !lugar.livre(x + cz * e.lado + sx * .5, z - sx * e.lado + cz * .5, .28)) e.lado *= 1 - min(1, dt * 6);
    e.lado += max(-1.1 * dt, min(1.1 * dt, quer - e.lado)); return freio;
  }
  function caminhar(e, i, t, dt, j) {
    const { p, rota } = e; e.s = min(rota.total, e.s + e.v * max(0, t - e.t)); e.t = t; const junto = e.fase === "guia"; let alvo = null, v = 0;
    if (e.s >= rota.total - .02) { Object.assign(e, { fase: "chegou", s: rota.total, v: 0, giro: e.giro }); dizer(e, junto ? chegou(e.pedido.fundo) : "Cheguei!", t, 7); return null; }
    if (junto && !p.conversa) { // ela espera quem ficou para trás e quem levantou a câmera
      const longe = e.d > (e.parada === 1 ? PERTO : LONGE), motivo = j.erguida ? 2 : longe ? 1 : 0;
      if (motivo && motivo !== e.parada) { e.desde = t; if (motivo === 2 && !e.elogiou) { e.elogiou = true; dizer(e, "Boa ideia, fotografe. Eu espero.", t, 4); } }
      if (motivo === 1 && t - e.desde > 2.5 && t > (e.chamou || 0)) { e.chamou = t + 9; e.povo.gesto(p, "aceno", t); dizer(e, ["Por aqui!", "Estou aqui! Sem pressa."][Math.floor(t) % 2], t, 3.5); }
      e.parada = motivo;
    }
    const q = rota.em(e.s), para = p.conversa || (junto && e.parada);
    if (!para) { v = (junto ? max(1.5, min(2.4, 2.5 - (e.d - 1.5) * .16)) : RAPIDO) * min(1, .35 + (rota.total - e.s) * .5) * desviar(e, q, j, dt); const w = lerDegraus(lugar.chao, q.x, q.z, sin(q.giro), cos(q.giro))?.w || 0; v += (min(v, 1) - v) * w; alvo = rota.em(min(rota.total, e.s + .5)).giro; if (p.gesto !== "nada") e.povo.gesto(p, "nada", t); }
    e.v += (v - e.v) * (1 - Math.exp(-dt * 6)); if (!v && e.v < .05) e.v = 0;
    const l = falasDe[i]; if (junto && !para && e.contou < l.length && e.s > rota.total * (.12 + .8 * e.contou / l.length) && t > e.falaAte + 1) dizer(e, l[e.contou++], t, 6.5);
    return alvo;
  }
  function andar(t, dt, j) {
    lista.forEach((e, i) => {
      const { p } = e, k = 1 - Math.exp(-dt * 4), paraVoce = atan2(j.x - p.x, j.z - p.z); e.d = hypot(j.x - p.x, j.z - p.z); let alvo;
      if (e.fase === "guia" || e.fase === "vai") alvo = caminhar(e, i, t, dt, j) ?? (p.conversa ? e.giro : paraVoce);
      else { e.t = t; const pouso = e.fase === "chegou" ? e.ate.giro : e.casa.giro; alvo = p.conversa || e.topou ? pouso : e.d < CHAMA ? paraVoce : pouso; if (e.lado) e.lado *= 1 - k; }
      e.giro += atan2(sin(alvo - e.giro), cos(alvo - e.giro)) * k;
      if (e.fase === "guia" || e.fase === "vai") { if (p.conversa) e.povo.gesto(p, p.falando ? "fala" : "nada", t); }
      else if (p.conversa) e.povo.gesto(p, p.falando ? "fala" : "nada", t);
      else if (e.topou) { if (p.gesto !== e.pose) e.povo.gesto(p, e.pose, t); }
      else if (!e.falou && e.d < CHAMA && t > (e.acena || 0)) { e.povo.gesto(p, "aceno", t); e.acena = t + 5; dizer(e, e.rua ? ["Com licença! Você tem câmera?", "Ei, você da câmera!"][Math.floor(t) % 2] : ["Aqui! É você o fotógrafo?", `Oi! Sou ${e.pedido.cliente}, da encomenda!`][Math.floor(t) % 2], t, 3.6); }
      else if (!(p.gesto === "aceno")) e.povo.gesto(p, e.d > CHAMA ? "celular" : "nada", t);
      e.povo.reagir(t, j); e.assunto.p = [p.x, p.y + 1.3 * p.alt, p.z]; if (t > e.falaAte) e.fala = "";
    });
  }
  const posicionar = (t) => { for (const e of lista) e.povo.posicionar(t); };
  // Depois do clique: ela diz se gostou, sem dar a nota de uma foto em filme que ninguém viu
  function fotografada(foto, t) {
    for (const e of lista) if (e.topou && foto.assuntos.includes(e.pedido.assunto)) {
      const boa = servem({ fotos: [foto] }, e.pedido).length; e.pronta = true;
      dizer(e, foto.revelada ? boa ? "Adorei! Pode pôr no correio." : "Hum… dá para fazer mais uma?" : "Foi? Agora é torcer na revelação!", t, 6);
    }
  }

  // ---------- o balão: quem é e onde está ----------
  const estadoDe = (e) => e.topou ? "posando para você" : e.fase === "guia" ? e.parada === 1 ? "esperando você" : `levando você: ${e.pedido.fundo}` : e.fase === "vai" ? `indo para ${e.pedido.fundo}` : e.fase === "chegou" && e.falou ? "esperando você para a foto" : e.rua ? "" : `encomenda de ${iene(e.pedido.paga)}`;
  const caixa = document.createElement("div"); caixa.id = "chamados"; caixa.setAttribute("aria-hidden", "true"); document.body.append(caixa);
  const baloes = lista.map(() => { const b = document.createElement("div"); b.innerHTML = "<b></b><span></span>"; caixa.append(b); return b; }), v = new THREE.Vector3();
  function rotular(camera, esconde) {
    lista.forEach((e, i) => {
      const b = baloes[i], fora = esconde || e.recusou || e.p.conversa || (e.d > VE && (e.fase === "espera" || !e.falou)) || (e.rua && e.d > CHAMA); b.classList.toggle("ver", !fora); if (fora) return;
      v.set(e.p.x, e.p.y + 1.95 * e.p.alt, e.p.z).applyMatrix4(camera.matrixWorldInverse); const atras = v.z > -.1, lado = v.x < 0 ? -1 : 1; v.applyMatrix4(camera.projectionMatrix);
      const borda = atras || Math.abs(v.x) > .92, x = borda ? lado * .92 : v.x, y = borda ? .1 : Math.max(-.7, Math.min(.86, v.y));
      b.style.transform = `translate(-50%, -100%) translate(${((x + 1) / 2 * innerWidth).toFixed(1)}px, ${((1 - y) / 2 * innerHeight).toFixed(1)}px)`; b.classList.toggle("borda", borda); b.classList.toggle("fala", !!e.fala && !borda);
      const nome = `${borda && lado < 0 ? "← " : ""}${e.rua ? "Alguém chama você" : e.pedido.cliente}${borda && lado > 0 ? " →" : ""}`, txt = borda ? "" : e.fala || estadoDe(e);
      if (b._t !== nome + txt) { b._t = nome + txt; b.firstChild.textContent = nome; b.lastChild.textContent = txt; }
    });
  }
  const encerrar = () => caixa.remove();
  // Quem está à sua espera hoje aqui, para o aviso da chegada
  const aviso = () => { const l = lista.filter(e => !e.rua); return l.length ? l.map(e => `${e.pedido.cliente} espera por você logo na chegada: ${PESSOAS[e.pedido.retrato].jeito}.`).join(" ") : ""; };
  return { lista, papo, dela: (p) => !!doDe(p), andar, posicionar, fotografada, rotular, encerrar, aviso, texto: (e) => textoDo(e.pedido) };
}
