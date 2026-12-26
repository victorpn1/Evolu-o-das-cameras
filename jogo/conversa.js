// A conversa com o vendedor (o seu Mori, dono da loja): o que ele diz e a caixa de diálogo.
//
// Ele fala do que existe de verdade na loja: procura no estoque da visita, diz onde está e quanto custa.
// Regra da casa: antes da compra ele não conta defeito nem diz se o preço é bom. Isso continua sendo o jogo.
// A pechincha fica em pechincha.js, e a avaliação é com o Tanaka-san (assistencia.js).
import { serve, lenteFixa } from "./achados.js";
import { secao } from "./estoque.js";
import { testesDe, testesFeitos, fechou, hora, TARDE } from "./inspecao.js";
import { iene } from "./carteira.js";
import { falasDePechincha } from "./pechincha.js";
import { AVALIACAO } from "./assistencia.js";
import { LUGARES, eventosDe, proximos, tempoDe } from "./passeios/calendario.js";

export const NOME = "Mori-san";
const PRESENTE = 8000; // o que ele dá pela foto da abertura da loja
const nomeDe = (est) => est.lente ? est.lente.nome : est.camera ? ((est.camera.n || "").startsWith(est.camera.b) ? est.camera.n : `${est.camera.b} ${est.camera.n}`) : "essa peça";
const marca = (est) => (est.lente ? est.lente.marca : est.camera?.b) || "marca boa";

// Onde a peça está, pelas medidas da loja (os armários ficam em jogo.js).
export function ondeFica({ est, x, z }) {
  if (est.vitrine) return "aqui na vitrine do balcão";
  if (est.junk) return z < -5.5 ? "nos caixotes de junk do fundo" : z > -1.2 ? "nos caixotes de junk perto da porta" : x < -1 ? "nos caixotes de junk da parede esquerda" : "nos caixotes de junk do corredor da direita";
  if (z < -6.4) return "no armário do fundo";
  if (z > -.8) return "no armário da entrada";
  if (x < -1.7) return z > -3.4 ? "no armário de lentes, na parede esquerda" : "no armário das DSLR, na parede esquerda";
  if (x > 1.7) return "no armário da parede direita";
  if (z > -1.8) return "na ponta da ilha, de frente para a porta";
  return x < -.35 ? "na ilha do meio, do lado das SLR" : "na ilha do meio, no corredor da direita";
}

const PROCURAS = [
  ["Uma SLR de filme", (e) => e.camera && secao(e.camera) === "slr", "SLR de filme"],
  ["Uma telemétrica ou médio formato", (e) => e.camera && ["rf", "medio"].includes(secao(e.camera)), "telemétrica ou médio formato"],
  ["Uma compacta", (e) => e.camera && secao(e.camera) === "compacta", "compacta"],
  ["Uma digital", (e) => e.camera && e.digital, "digital"],
  ["Uma lente", (e) => !!e.lente, "lente"],
];
// Tipos de lente que o Mori-san procura para uma câmera (distância focal em mm)
const TIPOS_DE_LENTE = [
  ["Uma grande-angular", (l) => l.tipo === "fixa" && l.focal_max <= 35],
  ["Uma normal, de uns 50 mm", (l) => l.tipo === "fixa" && l.focal_max > 35 && l.focal_max <= 60],
  ["Uma tele", (l) => l.tipo === "fixa" && l.focal_max > 60],
  ["Um zoom", (l) => l.tipo === "zoom"],
];
const DICAS = [
  "Comece pela luz. Segure a lente contra a lâmpada: se aparecer uma teia branca lá dentro, é fungo, e fungo volta.",
  "Dispare em 1 segundo e conte. Mola velha fica preguiçosa, e em 1/1000 você nem percebe.",
  "Abra a porta de trás e passe o dedo na espuma. Se sair preto e grudento, vai entrar luz no filme. A boa notícia é que trocar espuma é barato.",
  "Olhe a tampa da pilha. Crosta verde quer dizer que alguém esqueceu uma pilha ali nos anos 90.",
  "Digital parece fácil porque liga. Fotografe o teto branco e procure mancha que não muda de lugar.",
  "Em lente, gire os anéis devagar. As lâminas têm que estar secas e fechar num estalo.",
  "Compare a etiqueta com o que a peça costuma custar, na ficha. Muito abaixo pode ser sorte ou pode ser problema. Teste e descubra.",
  "Não dá tempo de testar tudo numa tarde. Eu testaria primeiro o que é mais caro de consertar: obturador e autofoco.",
];
const HISTORIAS = [
  "Abri a loja em 1974, com o que cabia em duas malas. Mori é o meu sobrenome, e também quer dizer floresta. Olhe em volta: faz sentido.",
  "Todas as etiquetas são escritas por mim, à mão. Algumas nem eu consigo ler. Aí eu invento um preço justo.",
  "As bandeirinhas são dos países de onde veio freguês. O Brasil entrou numa terça de chuva, com um senhor que levou três lentes.",
  "Minha esposa diz que eu devia arrumar a loja. Arrumei em 2009. Não achei mais nada por um mês.",
  "Eu uso a mesma Mamiya 645 há quarenta anos. Ela pesa cada vez mais, ou sou eu que estou ficando velho.",
  "Os caixotes amarelos eram para ser provisórios. Isso foi em 1981.",
  "O pessoal da oficina aqui de cima é o seu Tanaka e um rádio que só pega uma estação. Ele conserta quase tudo. Vidro riscado, não.",
];

// ---------- o que ele diz ----------
// Cada fala é { txt, opcoes: [[texto, ação]] }. A ação devolve a próxima fala, ou null para encerrar.
// x: { SAVE, pecas(): [{est,x,z}], ultima(): est | null, sacola, FICHAS, LENTES, abrirBalcao(), pagar(), gesto() }
export function criarFalas(x) {
  const m = x.SAVE.conversa ||= { vezes: 0, dica: 0, historia: 0 };
  const escolhe = (l) => l[(x.SAVE.semente + m.vezes) % l.length];
  const barata = (l) => l.reduce((a, b) => b.est.precoNum < a.est.precoNum ? b : a);
  const menu = (txt) => {
    const u = x.ultima(), op = [];
    if (x.sacola.length) op.push([`Quero pagar (${iene(x.sacola.reduce((t, i) => t + i.est.precoNum, 0))})`, () => { x.pagar(); return null; }]);
    if (x.sacola.length) op.push(["Dá para baixar o preço?", () => pechincha.comecar()]);
    const antiga = !m.fotoDaLoja && (x.SAVE.fotos || []).some(f => f.revelada && f.lugar === "achado" && f.ano === 1974);
    if (antiga) op.push(["Achei umas fotos num filme velho…", fotoDaLoja]);
    op.push(["Chegou alguma coisa boa?", novidades], ["Estou procurando…", procurar]);
    if (u) op.push([`O que me diz da ${nomeDe(u)}?`, () => sobre(u)]);
    op.push(["Como eu sei se uma peça presta?", dica], ["Pode avaliar uma peça para mim?", avaliacao]);
    if (!x.sacola.length && !antiga) op.push(["Me conta da loja", historia]); // com a sacola cheia entram outras duas, e as teclas só vão até 9
    if (x.SAVE.compras.length) op.push(["Quero vender uma peça", () => { x.abrirBalcao(); return null; }]);
    op.push(["Até mais", null]);
    return { txt, opcoes: op };
  };
  const volta = (txt) => ({ txt, opcoes: [["Outra coisa…", () => menu("Diga.")], ["Obrigado, até mais", null]] });

  const pechincha = falasDePechincha(x, volta);
  const avaliacao = () => volta(`Eu só vendo. Quem abre e diz a verdade é o Tanaka. A oficina dele é na rua, logo ao lado da nossa escada. Mas ele só abre câmera de quem já é dono: primeiro você paga aqui, depois leva até lá. Antes disso, é teste e olho. Ele cobra ${iene(AVALIACAO.fixo)} mais ${AVALIACAO.parte * 100}% do preço, e conserta também.`);

  function comecar() {
    const primeira = !m.vezes++, hoje = m.visita === x.SAVE.visitas; m.visita = x.SAVE.visitas;
    let t;
    const guiada = x.tutorial?.(); if (guiada) { x.gravar?.(); return guiada; } // dia 1 (tutorial.js)
    if (primeira) t = "いらっしゃいませ! Bem-vindo à Kamera Mori. Eu sou o Mori, o dono. Pode mexer em tudo com calma, só não derrube a pilha de caixas. O que você procura?";
    else if (x.sacola.length) t = x.sacola.length === 1 ? `Vai levar a ${x.sacola[0].nome}? Boa companhia para a volta de trem.` : `Sacola com ${x.sacola.length} peças! Quer fechar ou ainda vai olhar?`;
    else if (fechou(x.SAVE)) t = "Já estou quase baixando a porta. Se quiser levar alguma coisa, ainda dá tempo de pagar.";
    else if (hoje) t = escolhe(["Oi de novo. Achou alguma coisa?", "Diga.", "E aí, sujou muito a mão no junk?"]);
    else if (x.SAVE.compras.length >= 10) t = escolhe([`${x.SAVE.compras.length} peças em casa já? Daqui a pouco você abre uma loja aqui do lado.`, "おかえり! Quer dizer, bem-vindo de volta. Hoje tem coisa nova em toda prateleira."]);
    else if (m.vezes % 3 && lembrancas().length) t = escolhe(lembrancas()); // duas em cada três visitas ele puxa assunto
    else t = escolhe(["Que bom que voltou! O estoque é outro, pode olhar tudo de novo.", "いらっしゃいませ! Mudou tudo desde a última vez.", x.SAVE.livre ? "Bem-vindo de volta. Hoje estou sem pressa nenhuma." : `Bem-vindo de volta. Hoje fecho às ${hora(TARDE)}, como sempre.`]);
    x.gravar?.();
    return menu(t);
  }

  // O que ele lembra de você e do dia. Nada disso entrega defeito nem diz se um preço é bom.
  function lembrancas() {
    const s = x.SAVE, l = [], u = s.compras.at(-1), p = s.ultimoPasseio, foto = (s.fotos || []).filter(f => f.revelada && f.nota >= 80 && f.lugar !== "achado").at(-1);
    if (u) l.push(`E a ${u.nome}, como vai? ${u.inspecionado ? "O Tanaka me contou que abriu ela." : "O Tanaka ainda não viu, não é? Ele fica curioso."}`);
    if (p && LUGARES[p.lugar] && s.passeio === s.dia) l.push(`Você está com cara de quem voltou de passeio: ${LUGARES[p.lugar].nome}. Acertei? Sapato não mente.`);
    if (foto) l.push(`Me falaram de uma foto sua, ${foto.lugarNome}, com uma ${foto.camera.nome}. Dizem que ficou uma beleza. Um dia eu penduro uma aqui.`);
    const hoje = eventosDe(s.dia)[0], vem = proximos(s.dia, 1)[0], t = tempoDe(s.dia);
    if (hoje) l.push(`${hoje.nome} lá fora e você aqui embaixo comigo? Eu agradeço, mas leve uma câmera e vá ver.`);
    else if (vem?.em <= 2) l.push(`${vem.em === 1 ? "Amanhã" : "Depois de amanhã"} é ${vem.e.nome.toLowerCase()}. Já escolheu a câmera que vai levar?`);
    if (t === "chuva") l.push("Com essa chuva ninguém desce a escada. Pode olhar com calma, a loja é toda sua.");
    if (s.compras.length >= 3) { const n = {}; for (const c of s.compras) { const b = c.nome.split(" ")[0]; n[b] = (n[b] || 0) + 1; } const [b, q] = Object.entries(n).sort((a, b) => b[1] - a[1])[0]; if (q >= 3) l.push(`Já são ${q} da ${b} com você. Virou caso de amor, hein?`); }
    return l;
  }

  // o filme esquecido de 1974 (rolo-achado.js) é da abertura desta loja
  function fotoDaLoja() {
    m.fotoDaLoja = true; x.SAVE.dinheiro += PRESENTE; x.gravar?.(); x.gesto?.();
    return volta(`…Onde você achou isto? É a minha esposa. É o dia em que abrimos, em 1974. O filme sumiu, e eu passei cinquenta anos achando que tinha esquecido a tampa na lente. Posso ficar com uma cópia? Tome, ${iene(PRESENTE)}. Não discuta com um velho.`);
  }
  function novidades() {
    const ps = x.pecas(), vitrine = ps.filter(p => p.est.vitrine), erro = ps.filter(p => p.est.surpresa && p.est.junk);
    const rr = (p) => (p.est.lente || p.est.camera)?.rr || 1, partes = [];
    if (vitrine.length) { const p = vitrine.reduce((a, b) => rr(b) > rr(a) || (rr(b) === rr(a) && b.est.precoNum > a.est.precoNum) ? b : a); partes.push(`A mais especial hoje é a ${nomeDe(p.est)}, ${ondeFica(p)}, por ${p.est.preco}. É só pedir que eu abro.`); }
    // a pista do junk é uma só por visita: a marca e o canto, sem dizer o modelo nem o preço
    if (erro.length) { const p = erro[x.SAVE.semente % erro.length]; partes.push(`Ah, e hoje cedo despejei uma caixa inteira ${ondeFica(p)} sem olhar direito. Tinha uma ${p.est.lente ? "lente " : ""}${marca(p.est)} no meio.`); }
    // etiqueta velha num armário: só o canto, sem dizer a peça
    const antigas = ps.filter(p => p.est.antiga);
    if (antigas.length) partes.push(`E ${ondeFica(antigas[x.SAVE.semente % antigas.length])} tem etiqueta que eu não troco faz anos, já está parda e manchada.`);
    return volta(partes.join(" ") || "Hoje está calmo. Mas eu procuraria no junk: é lá que as coisas se escondem.");
  }

  function procurar() {
    // lente para as câmeras que você tem: as três últimas que trocam de lente
    const minhas = [...new Set(x.SAVE.compras.filter(c => c.tipo !== "lente").map(c => c.id).reverse())].map(id => x.FICHAS[id]).filter(c => c && !lenteFixa(c)).slice(0, 3);
    return { txt: "O que você tem em mente?", opcoes: [...minhas.map(c => [`Uma lente para a minha ${nomeDe({ camera: c })}`, () => lentePara(c)]), ...PROCURAS.map(([t, f, nome]) => [t, () => achar(f, nome)]), ["Deixa, outra coisa", () => menu("Diga.")]] };
  }
  function achar(filtro, nome) {
    const l = x.pecas().filter(p => filtro(p.est) && !p.est.junk && !p.est.vitrine);
    if (!l.length) return volta(`De ${nome}, hoje não sobrou nada nos armários. Tente no junk, ou volte outro dia.`);
    const p = barata(l), junk = x.pecas().filter(q => filtro(q.est) && q.est.junk).length;
    x.apontar?.(p);
    const cabe = l.filter(q => q.est.precoNum <= x.SAVE.dinheiro), melhor = cabe.length ? cabe.reduce((a, b) => b.est.precoNum > a.est.precoNum ? b : a) : null;
    return volta(`A mais em conta é a ${nomeDe(p.est)}, ${ondeFica(p)}, por ${p.est.preco}.` + (melhor && melhor !== p ? ` Se quiser gastar mais, tem a ${nomeDe(melhor.est)}, ${ondeFica(melhor)}, por ${melhor.est.preco}.` : "") + (junk ? ` No junk tem mais ${junk}, mas aí é por sua conta.` : ""));
  }

  function sobre(est) {
    const c = est.camera, l = est.lente, comprada = x.SAVE.levadas.includes(est.n);
    const feitos = testesFeitos(x.SAVE, est).length, total = testesDe(est).length;
    const texto = (l ? l.resumo : c?.d) || "Dessa eu sei pouco. E olha que estou aqui desde 1974.";
    const curto = texto.length > 230 ? (texto.slice(0, 230).match(/^.*[.!?](?=\s)/s)?.[0] || texto.slice(0, 225).replace(/\s+\S*$/, "") + "…") : texto; // só as primeiras frases
    const ano = l?.ano || c?.y;
    const fim = comprada ? "Essa já é sua. Se quiser saber tudo dela, o Tanaka avalia."
      : est.junk ? "Essa é junk: vai no estado, sem garantia nenhuma."
      : !feitos ? "Se ela funciona? Teste à vontade. O Tanaka só abre depois que ela for sua, então olhe bem antes de pagar."
      : feitos < total ? "Vi que você já testou alguma coisa. Falta um pouco ainda, hein?" : "Você já fez todos os testes. Agora sabe tanto quanto eu.";
    const r = volta(`${ano ? `É de ${ano}. ` : ""}${curto} ${fim}`);
    if (c && !lenteFixa(c)) r.opcoes.unshift(["Que lente serve nela?", () => lentePara(c)]);
    return r;
  }
  const serveNela = (p, c) => p.est.lente && !p.est.vitrine && serve(p.est.lente, c).k === "direto";
  // quais: um dos TIPOS_DE_LENTE, ou nada para qualquer lente
  function lentePara(c, quais = null) {
    const l = x.pecas().filter(p => serveNela(p, c) && (!quais || quais(p.est.lente))), boas = l.filter(p => !p.est.junk);
    if (l.length) {
      const p = barata(boas.length ? boas : l), f = p.est.lente; x.apontar?.(p);
      const r = volta(`${quais ? "Desse tipo tenho" : "Tenho"} ${l.length} que ${l.length === 1 ? "encaixa" : "encaixam"} direto. A mais em conta${p.est.junk ? " é junk: a" : " é a"} ${f.nome}, ${ondeFica(p)}, por ${p.est.preco}.` + (quais ? "" : " Quer um tipo certo?"));
      // os outros tipos que há na loja para essa câmera
      const todas = quais ? x.pecas().filter(q => serveNela(q, c)) : l;
      r.opcoes.unshift(...TIPOS_DE_LENTE.filter(([, t]) => t !== quais && todas.some(q => t(q.est.lente))).map(([nome, t]) => [nome, () => lentePara(c, t)]));
      return r;
    }
    const a = x.pecas().filter(p => p.est.lente && serve(p.est.lente, c).k === "adaptador");
    if (a.length) { const p = barata(a); x.apontar?.(p); return volta(`Direto, nenhuma hoje. Com adaptador dá para usar a ${nomeDe(p.est)}, ${ondeFica(p)}, por ${p.est.preco}.`); }
    return volta("Hoje não tenho nada que sirva nela. Volte outro dia, lente aparece toda hora.");
  }
  const dica = () => { const t = DICAS[m.dica++ % DICAS.length]; x.gravar?.(); return { txt: t, opcoes: [["Tem mais alguma dica?", dica], ["Outra coisa…", () => menu("Diga.")], ["Obrigado, até mais", null]] }; };
  const historia = () => { const t = HISTORIAS[m.historia++ % HISTORIAS.length]; x.gravar?.(); return { txt: t, opcoes: [["Conta mais", historia], ["Outra coisa…", () => menu("Diga.")], ["Obrigado, até mais", null]] }; };
  return { comecar };
}

// O que ele solta, sem parar o que está fazendo, quando você pega uma peça perto do balcão.
export function comentario(est, s) {
  const f = est.lente || est.camera, ja = s.compras.some(c => c.id === f?.id), r = f?.rr || 1, l = [];
  if (ja) l.push("Outra dessas? Você já tem uma em casa.");
  if (r >= 4) l.push("Segure com as duas mãos, hein? Dessas eu vi poucas na vida.");
  if (est.junk) l.push("Do junk? Coragem. Lave a mão depois."); else if (est.lente) l.push("Lente se olha contra a luz. A lâmpada é de graça."); else if (est.digital) l.push("Essa liga com bateria. A bateria é que são elas."); else l.push("Pode armar e disparar. Câmera parada é que estraga.", "Essa aí eu mesmo pus na prateleira. Só não lembro quando.");
  return l[(s.semente + est.n) % l.length];
}

// ---------- a caixa de diálogo ----------
// aoLetra(l): cada letra que aparece (mexe a boca do vendedor), "" quando a frase termina. aoFechar(despediu)
export function montarConversa({ aoLetra, aoFechar }) {
  const caixa = document.createElement("section"); caixa.id = "conversa"; caixa.setAttribute("aria-label", "Conversa com o vendedor");
  caixa.innerHTML = `<div class="cv-nome">${NOME} <span>店主</span></div><p class="cv-fala" aria-live="polite"></p><ol class="cv-opcoes"></ol>`;
  document.body.append(caixa);
  const fala = caixa.querySelector(".cv-fala"), lista = caixa.querySelector(".cv-opcoes");
  let atual = null, n = 0, acumulado = 0, marcada = 0;
  // quem está falando: { nome, sub }. Sem isso, é o Mori-san.
  function apresentar({ nome = NOME, sub = "店主" } = {}) { const c = caixa.querySelector(".cv-nome"); c.textContent = nome + " "; const s = document.createElement("span"); s.textContent = sub; c.append(s); caixa.setAttribute("aria-label", `Conversa com ${nome}`); }
  const aberta = () => !!atual, completa = () => atual && n >= atual.txt.length;
  function mostrar(f) {
    atual = f; n = 0; acumulado = 0; marcada = 0;
    // o texto inteiro já ocupa o lugar dele, para a caixa não mudar de tamanho enquanto as letras aparecem
    fala.innerHTML = "<span></span><i></i>"; fala.lastChild.textContent = f.txt;
    lista.replaceChildren(...f.opcoes.map(([t], i) => { const li = document.createElement("li"), b = document.createElement("button"), k = document.createElement("kbd"); b.type = "button"; k.textContent = i + 1; b.append(k, " " + t); b.addEventListener("click", () => escolher(i)); li.append(b); return li; }));
    lista.classList.remove("ver"); marcar(0); caixa.classList.add("ver");
  }
  function marcar(i) { marcada = (i + atual.opcoes.length) % atual.opcoes.length; [...lista.querySelectorAll("button")].forEach((b, j) => b.classList.toggle("marcada", j === marcada)); }
  function escrever() { fala.firstChild.textContent = atual.txt.slice(0, n); fala.lastChild.textContent = atual.txt.slice(n); if (completa()) { lista.classList.add("ver"); aoLetra(""); } }
  function completar() { n = atual.txt.length; escrever(); }
  function escolher(i) {
    const o = atual?.opcoes[i]; if (!o) return;
    if (!completa()) { completar(); return; }
    const antes = atual, prox = o[1]?.();
    if (atual !== antes) return; // a ação já fechou a conversa (por exemplo, abriu o balcão)
    if (prox) mostrar(prox); else fechar(!o[1]);
  }
  function fechar(despediu = false) { if (!atual) return; atual = null; caixa.classList.remove("ver"); aoLetra(""); aoFechar?.(despediu); }
  // clique ou E: termina a frase; com a frase pronta, escolhe a opção marcada
  const avancar = () => { if (atual) completa() ? escolher(marcada) : completar(); };
  function tecla(e) {
    if (e.code === "Escape") fechar();
    else if (e.code === "Tab") e.preventDefault();
    else if (/^(Digit|Numpad)[1-9]$/.test(e.code)) escolher(+e.code.slice(-1) - 1);
    else if (["KeyW", "ArrowUp"].includes(e.code)) marcar(marcada - 1);
    else if (["KeyS", "ArrowDown"].includes(e.code)) marcar(marcada + 1);
    else if (["KeyE", "Enter", "Space"].includes(e.code)) { e.preventDefault(); avancar(); }
  }
  function roda(dy) { if (completa()) marcar(marcada + Math.sign(dy)); }
  function andar(dt) {
    if (!atual || completa()) return;
    acumulado += dt * 42; const k = acumulado | 0; if (!k) return;
    acumulado -= k; n = Math.min(atual.txt.length, n + k); aoLetra(atual.txt[n - 1]); escrever();
  }
  return { apresentar, mostrar, fechar, aberta, avancar, tecla, roda, andar };
}
