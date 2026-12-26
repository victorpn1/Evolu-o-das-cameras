// Tutorial do dia 1: a primeira compra, guiada, com uma câmera de verdade do estoque.
//
// Um bilhete na tela diz o próximo passo e um alfinete mostra onde ele fica. O passo não é guardado: ele é deduzido do
// que o jogador tem na mão, na sacola e no save (passoAtual). Assim dá para fazer fora de ordem, escolher outra peça,
// recarregar a página ou até dormir sem comprar nada, e o tutorial continua do lugar certo.
//
// Começa sozinho em jogo novo. Na tela de entrada dá para pular, ou para fazer de novo num jogo já começado.
import * as THREE from "three";
import { secao, faixaIene } from "./estoque.js";
import { defeitoDe, valorReal } from "./achados.js";
import { testesDe, testesFeitos, daTempo } from "./inspecao.js";
import { custoAvaliacao, TECNICO } from "./assistencia.js";
import { argumentos, paciencia, PARTE } from "./pechincha.js";
import { impedeTrabalho, conhecidos } from "./oficina.js";
import { ondeFica, NOME as VENDEDOR } from "./conversa.js";
import { iene } from "./carteira.js";

const PASSOS = ["falar", "pegar", "testar", "sacola", "pechinchar", "pagar", "avaliar", "casa", "dormir"];
// Defeitos bons para aprender: a pista é clara e a câmera continua funcionando.
const DIDATICOS = ["vedacao", "pilha", "lentas", "fotometro"];
const PRECO = [4000, 30000]; // faixa de preço da câmera separada
const k = (t) => `<kbd>${t}</kbd>`;

const jogoNovo = (s) => !s.compras.length && s.visitas <= 1 && !s.conversa?.vezes;
export function comecarTutorial(s) { s.tutorial = { ativo: true, n0: s.compras.length }; }

// O teste que mostra o defeito da peça, ou o primeiro da lista se ela não tem defeito que apareça em teste.
export const testeCerto = (est) => { const ts = testesDe(est); return ts.find(t => est.estado.defeitos.some(d => d.teste === t.id)) || ts[0]; };

// A primeira câmera é sempre a Canon A-1: foi a que o dono do site comprou numa loja como esta, no Japão.
// Ela já está nos destaques da loja (tem modelo 3D); aqui ganha preço de iniciante e um defeito só, fácil de achar: a espuma desfeita.
// Vale para a visita inteira (s.primeira), mesmo recarregando a página. Chamar antes de montar etiquetas e modelos.
export const PRIMEIRA = "a1";
const PRECO_PRIMEIRA = 23000;
export function prepararPrimeira(s, destaques) {
  const est = destaques.find(d => d.camera?.id === PRIMEIRA); if (!est) return;
  const t = s.tutorial, comeca = !t ? jogoNovo(s) : t.ativo && t.comprou == null && s.compras.length <= t.n0 && t.visita !== s.visitas;
  if (s.primeira !== s.visitas) { if (!comeca) return; s.primeira = s.visitas; }
  const [a, b] = faixaIene(est.camera) || [PRECO_PRIMEIRA, PRECO_PRIMEIRA], estado = { nota: "B", defeitos: [defeitoDe("filme", "vedacao")] };
  Object.assign(est, { estado, antiga: false, precoNum: PRECO_PRIMEIRA, preco: "¥" + PRECO_PRIMEIRA.toLocaleString("en-US"), valor: valorReal((a + b) / 2, estado) });
}

// A câmera que o Mori-san separou: a A-1, se está à venda e cabe na carteira. Senão, SLR de filme dos armários, barata, com um defeito só, e a que sai mais em conta depois do
// desconto por ele, para a primeira compra não ser um mau negócio. Se não houver, afrouxa a regra.
export function escolherPeca(s, pecas) {
  const cabe = (e) => e.precoNum + custoAvaliacao(e.precoNum) <= s.dinheiro;
  const a1 = pecas.find(({ est: e }) => e.camera?.id === PRIMEIRA && cabe(e)); if (a1) return a1.est;
  const base = pecas.filter(({ est: e }) => e.camera && !e.junk && !e.vitrine && cabe(e) && e.estado?.defeitos.length === 1 && e.estado.defeitos[0].teste);
  const regras = [
    ({ est: e, y }) => secao(e.camera) === "slr" && DIDATICOS.includes(e.estado.defeitos[0].id) && e.precoNum >= PRECO[0] && e.precoNum <= PRECO[1] && y > .8 && y < 1.6,
    ({ est: e, y }) => secao(e.camera) === "slr" && e.precoNum <= PRECO[1] && y > .6 && y < 1.7,
    ({ est: e }) => !e.digital && e.precoNum <= PRECO[1], () => true,
  ];
  const conta = ({ est: e }) => e.valor / (e.precoNum * (1 - (1 - e.estado.defeitos[0].mult) * PARTE.normal));
  for (const r of regras) { const l = base.filter(r); if (l.length) return l.reduce((a, b) => conta(b) > conta(a) ? b : a).est; }
  return null;
}

// x: { SAVE, sacola, salvar(), pecas(): [{est,x,y,z}], naMao(): est | null, casa(): casa ou null, lugarDaPeca(n): Vector3 | null,
//      vendedor, tecnico, naTecnica(): dentro da oficina?, livre(): dá para ver o alfinete agora?, janela(): a tela da assistência ou do balcão está aberta? }
export function criarTutorial(x) {
  const s = x.SAVE;
  if (!s.tutorial) { if (jogoNovo(s)) comecarTutorial(s); else s.tutorial = { ativo: false }; x.salvar(); }
  const bilhete = document.createElement("section"); bilhete.id = "tutorial"; bilhete.setAttribute("aria-live", "polite");
  bilhete.innerHTML = `<div class="tu-dia"></div><h2></h2><p></p><div class="tu-barra" aria-hidden="true">${"<i></i>".repeat(PASSOS.length)}</div>`;
  const alfinete = document.createElement("div"); alfinete.id = "alfinete"; alfinete.innerHTML = "<b></b><i></i>";
  document.body.append(bilhete, alfinete);
  const ativo = () => !!s.tutorial.ativo;

  let separada = null; // a peça separada, se ainda está à venda
  function acharSeparada() {
    const t = s.tutorial, pecas = x.pecas();
    if (t.visita !== s.visitas) { t.visita = s.visitas; t.peca = escolherPeca(s, pecas)?.n ?? null; x.salvar(); }
    separada = pecas.find(p => p.est.n === t.peca) || null;
    return separada;
  }
  const nome = (est) => est.lente ? est.lente.nome : ((est.camera.n || "").startsWith(est.camera.b) ? est.camera.n : `${est.camera.b} ${est.camera.n}`).replace(/-/g, "\u2011"); // o hífen de "A-1" não quebra a linha

  // O passo de agora: { id, titulo, txt, onde?: Vector3, rotulo?, botao?: seletor do botão a destacar }
  function passoAtual() {
    const t = s.tutorial, casa = x.casa();
    if (t.comprou == null && s.compras.length > t.n0) { t.comprou = s.visitas; x.salvar(); }
    if (t.comprou != null) {
      if (s.visitas > t.comprou) return { id: "fim", titulo: `Dia ${s.dia}: agora é com você`, txt: `Hoje a loja tem outro estoque e o ${VENDEDOR} já compra peças suas que o ${TECNICO} avaliou. A estação, na rua, leva a cinco lugares de verdade para fotografar, de Shibuya a Hirosaki, e ao Sensō-ji, onde dá para pedir sorte. O painel dela avisa quando vai chover e traz encomendas de fotos: quem quer um retrato chama você na chegada e mostra o fundo que escolheu, e o pagamento sai quando você entrega a foto na caixa de correio vermelha da calçada. Em casa, ${k("V")} vende online, e ${k("O")} mostra o que a internet procura. O guia fica na tecla ${k("G")}. ${k("Enter")} guarda este bilhete.` };
      const c = s.compras.at(-1), dentro = x.naTecnica();
      if (!casa && c && !c.inspecionado) return { id: "avaliar", titulo: `Peça a análise do ${TECNICO}`,
        txt: x.janela() && dentro ? `Clique em <b>Avaliar</b>. Ele diz todos os defeitos e quanto ela vale de verdade.` : dentro ? `Chegue perto do balcão e clique nele, ou aperte ${k("V")}.` : `A câmera é sua, e só agora ele abre para ver. A oficina fica na rua: saia da loja, suba a escada e entre na porta ao lado com ${k("E")}.`,
        onde: x.tecnico.rosto, rotulo: TECNICO, botao: '#balcao [data-acao="avaliar"]' };
      if (!casa) return { id: "casa", titulo: "Leve a câmera para casa", txt: dentro ? `${x.janela() ? `Leia o laudo e feche com ${k("V")}. ` : ""}Saia pela porta com ${k("E")}. Você mora em Asakusa, direto pela linha Ginza: na rua, entre na estação e escolha <b>Sua casa</b>.` : `Você mora em Asakusa, direto pela linha Ginza. Vá até a estação, na mesma calçada, entre com ${k("E")} e escolha <b>Sua casa</b>. ${k("H")} faz o caminho direto.`,
        onde: dentro ? undefined : x.estacao, rotulo: "Estação", botao: "#estacao [data-ir]" };
      const da = c && conhecidos(c).some(d => !impedeTrabalho(s, c, d));
      return { id: "dormir", titulo: "Durma para fechar o dia", txt: `${c?.conserto ? "Ela ficou com o Tanaka-san e volta consertada amanhã." : "Ela já está na estante."}${da ? ` Se quiser, conserte-a antes na bancada (${k("B")}).` : ""} Clique na cama: amanhã a loja tem estoque novo.`, onde: casa.lugarDaCama, rotulo: "Cama" };
    }
    if (casa) return { id: t.falou ? "pegar" : "falar", titulo: "Volte para a loja", txt: `Você ainda não comprou nada. Aperte ${k("H")} para voltar.` };
    if (x.naTecnica()) return { id: t.falou ? "pegar" : "falar", titulo: "Volte para a loja", txt: `O ${TECNICO} só abre câmera que já é sua. Saia pela porta com ${k("E")} e desça a escada.`, onde: x.vendedor.rosto, rotulo: "Saída" };
    if (!t.falou) return { id: "falar", titulo: `Fale com o ${VENDEDOR}`, txt: `Ande com ${k("W")} ${k("A")} ${k("S")} ${k("D")} e olhe com o mouse. Ele está no balcão do fundo. Chegue perto e clique nele.`, onde: x.vendedor.rosto, rotulo: VENDEDOR };
    const item = x.sacola[0];
    if (item) {
      const est = item.est, total = x.sacola.reduce((v, i) => v + i.est.precoNum, 0);
      if (total > s.dinheiro) return { id: "pagar", titulo: "Passou da carteira", txt: `A sacola soma ${iene(total)}. Aperte ${k("Tab")} e o número de uma peça para devolvê-la.` };
      if (!s.pechinchas?.[est.n] && paciencia(s) > 0 && argumentos(s, est).some(a => a.defeito)) return { id: "pechinchar", titulo: "Peça um desconto",
        txt: x.janela() ? `Feche com ${k("V")} e fale com o ${VENDEDOR}.` : `Você achou um problema no teste. Fale com o ${VENDEDOR}, escolha <b>Dá para baixar o preço?</b> e mostre a pista.`, onde: x.vendedor.rosto, rotulo: VENDEDOR };
      return { id: "pagar", titulo: "Pague no balcão", txt: `${x.janela() ? `Feche com ${k("V")}. ` : ""}Na frente do ${VENDEDOR}, aperte ${k("B")} para pagar ${iene(total)}.`, onde: x.vendedor.rosto, rotulo: VENDEDOR };
    }
    const mao = x.naMao();
    if (mao?.estado) {
      const teste = testeCerto(mao);
      if (!testesFeitos(s, mao).includes(teste.id) && daTempo(s, teste)) return { id: "testar", titulo: "Faça o primeiro teste",
        txt: `Aperte ${k(testesDe(mao).indexOf(teste) + 1)} para <b>${teste.nome.toLowerCase()}</b>. O teste gasta ${s.livre ? "tempo" : `${teste.min} minutos`} da tarde e mostra uma pista na ficha.`, botao: `#ficha [data-teste="${teste.id}"]` };
      return { id: "sacola", titulo: "Ponha na sacola", txt: `A pista está na ficha: o jogo não diz se é defeito. Compare também o preço com “Usada hoje”. Aperte ${k("C")} para levar a câmera ao balcão.` };
    }
    const p = separada && x.lugarDaPeca(separada.est.n);
    return { id: "pegar", titulo: "Pegue a câmera", txt: p ? `O ${VENDEDOR} separou a <b>${nome(separada.est)}</b>, por ${separada.est.preco}. Aponte para ela e clique. Está ${ondeFica(separada)}.` : "Escolha uma câmera dos armários que caiba na carteira, aponte e clique.", onde: p, rotulo: p && nome(separada.est) };
  }

  // A primeira conversa. volta(txt, ação): segue para a próxima fala.
  function fala() {
    if (!ativo() || s.tutorial.falou) return null;
    const ouvir = () => { s.tutorial.falou = true; x.salvar(); acharSeparada(); marcado = ""; };
    const pular = () => { terminar(); return { txt: "Ah, então você é do ramo! Fique à vontade. Qualquer coisa, o guia está na tecla G.", opcoes: [["Obrigado", null]] }; };
    const missao = () => {
      ouvir();
      const p = separada;
      return { txt: p ? `Separei uma para você treinar: a ${nome(p.est)}, ${ondeFica(p)}, por ${p.est.preco}.${p.est.camera?.id === PRIMEIRA ? " Outro dia um viajante do Brasil levou uma igual e saiu sorrindo." : ""} Alguma coisa nela me incomoda. Pegue e teste. Se achar defeito, volte aqui que a gente conversa sobre o preço. Certeza mesmo, só com o Tanaka, na rua, e ele só abre depois de paga.`
        : "Escolha uma câmera dos armários, e teste. Se achar defeito, volte aqui que a gente conversa sobre o preço. Certeza mesmo, só com o Tanaka, na rua, e ele só abre depois de paga.", opcoes: [["Vou lá ver", null]] };
    };
    return { txt: "いらっしゃいませ! Bem-vindo à Kamera Mori. Eu sou o Mori, o dono. Primeira vez comprando câmera usada?", opcoes: [
      ["É, me ensina", () => ({ txt: "Regra número um: etiqueta bonita não quer dizer nada. Câmera velha esconde defeito. Por isso a gente testa antes, e só depois paga.", opcoes: [["E por onde eu começo?", missao]] })],
      ["Não, já sei me virar", pular],
    ] };
  }

  function terminar() { s.tutorial = { ativo: false, feito: true }; x.salvar(); mostrar(); }
  let marcado = "", passo = null, conta = 0, destaque = null;
  function mostrar() {
    passo = ativo() && !x.casa()?.passeio ? passoAtual() : null; // fotografando num passeio, o bilhete espera a volta
    if (passo?.id === "fim" && s.tutorial.comprou != null && !x.casa()) return terminar(); // saiu de casa no dia seguinte
    const chave = passo ? passo.id + passo.titulo + passo.txt : "-";
    const b = passo?.botao ? document.querySelector(passo.botao) : null; // a ficha e o balcão são redesenhados: procura de novo
    if (b !== destaque) { destaque?.classList.remove("tu-aqui"); b?.classList.add("tu-aqui"); destaque = b; }
    bilhete.classList.toggle("embaixo", x.janela()); document.body.classList.toggle("com-tutorial", !!passo); document.body.classList.toggle("tutorial-embaixo", !!passo && x.janela());
    if (chave === marcado) return;
    const i = passo ? PASSOS.indexOf(passo.id) : -1, novo = passo && !marcado.startsWith(passo.id); marcado = chave;
    bilhete.classList.toggle("ver", !!passo); if (!passo) return;
    bilhete.querySelector(".tu-dia").textContent = i < 0 ? "Tutorial completo" : `Primeira compra · passo ${i + 1} de ${PASSOS.length}`;
    bilhete.querySelector("h2").textContent = passo.titulo.replace(/-san/g, "\u2011san"); /* não quebra no hífen */ bilhete.querySelector("p").innerHTML = passo.txt;
    bilhete.querySelectorAll(".tu-barra i").forEach((e, j) => e.className = i < 0 || j < i ? "feito" : j === i ? "agora" : "");
    if (novo) bilhete.animate?.([{ transform: "translateY(-8px)", opacity: .3 }, { transform: "none", opacity: 1 }], { duration: 260, easing: "ease-out" });
  }
  const v = new THREE.Vector3();
  // O alfinete fica em cima do alvo; fora da vista, encosta na beira da tela, do lado para onde virar.
  function apontar(cam) {
    const onde = passo?.onde, ver = !!onde && x.livre(); alfinete.classList.toggle("ver", ver); if (!ver) return;
    cam.updateMatrixWorld(); v.copy(onde).applyMatrix4(cam.matrixWorldInverse); const atras = v.z > -.05, lado = Math.sign(v.x) || 1;
    v.applyMatrix4(cam.projectionMatrix);
    const fora = atras || Math.abs(v.x) > .9, px = fora ? (atras ? lado : Math.sign(v.x)) * .9 : v.x, py = atras ? 0 : Math.max(-.7, Math.min(.72, v.y));
    alfinete.className = "ver" + (fora ? px > 0 ? " direita" : " esquerda" : "");
    alfinete.firstChild.textContent = passo.rotulo;
    alfinete.style.transform = `translate(${((px + 1) / 2 * innerWidth).toFixed(1)}px, ${((1 - py) / 2 * innerHeight).toFixed(1)}px)`;
  }
  if (ativo() && s.tutorial.falou) acharSeparada();
  return {
    ativo, fala, terminar, passo: () => passo,
    recomecar() { comecarTutorial(s); separada = null; marcado = ""; x.salvar(); mostrar(); },
    andar(cam) { if (!ativo() && !passo) return; if (conta++ % 8 === 0) mostrar(); apontar(cam); },
    // Enter guarda o último bilhete
    tecla(e) { if (e.code !== "Enter" || passo?.id !== "fim") return false; terminar(); return true; },
  };
}
