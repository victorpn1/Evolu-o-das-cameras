// Modo desenvolvedor do Kamera Mori: dinheiro infinito, sem relógio, e ir direto a um dia, hora e lugar.
//
// Só existe na prévia: este arquivo fica fora de jogo/, e quem o põe ao lado do jogo.js é o montar-previa.py (ele copia
// para a raiz da prévia e junta <script type="module" src="./dev.js"> ao index.html). O site publicado não o carrega.
//
// Abre com F2 ou pelo botão "Dev". O primeiro uso guarda uma cópia do save; "Voltar ao meu jogo" devolve a cópia.
// Mudar de dia faz o mesmo que dormir (carteira.js) e recarrega a página, porque a loja é montada no começo. O destino
// espera em localStorage e é aberto depois da recarga. As imagens das fotos (IndexedDB) não entram na cópia.
import * as CAL from "./passeios/calendario.js";
import { salvar, encerrarVisita, registro } from "./carteira.js";
import { PESSOAS, pedidoDeRetrato } from "./pedidos.js";
import { TARDE, hora as relogio } from "./inspecao.js";

const SAVE_DO_JOGO = "kameraMori.v1", COPIA = "kameraMori.dev.copia", ESTADO = "kameraMori.dev";
const RIQUEZA = 99999999, CAMERA = "40d", DIAS = CAL.ANO * 3; // três anos de jogo bastam para ver tudo
const ler = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const espera = (ms) => new Promise(ok => setTimeout(ok, ms));
const carga = document.getElementById("carga"), entrada = document.getElementById("entrada");
const parado = async () => { while (!window.loja || carga.classList.contains("ver")) await espera(80); };
const estado = { rico: false, ir: null, cliente: "", ...ler(ESTADO) }, gravar = () => localStorage.setItem(ESTADO, JSON.stringify(estado));

while (!window.loja) await espera(80);
const { loja } = window, S = loja.SAVE;
// a entrada da loja: onde o jogador começa quando a página abre
const porta = { p: loja.camera.position.clone(), q: loja.camera.quaternion.clone() };

// ---------- o que cada opção faz ----------
function comecar() { // guarda o jogo de verdade antes da primeira mudança
  if (localStorage.getItem(COPIA)) return;
  salvar(S); localStorage.setItem(COPIA, localStorage.getItem(SAVE_DO_JOGO));
  if (loja.tutorial.ativo()) loja.tutorial.terminar();
}
let dinheiro = S.dinheiro;
function enriquecer(sim) {
  // a carteira sempre lê o mesmo valor, e o que se gasta não desconta
  if (sim) Object.defineProperty(S, "dinheiro", { get: () => RIQUEZA, set() { }, enumerable: true, configurable: true });
  else Object.defineProperty(S, "dinheiro", { value: dinheiro === RIQUEZA ? JSON.parse(localStorage.getItem(COPIA)).dinheiro : dinheiro, writable: true, enumerable: true, configurable: true });
  salvar(S); loja.atualizarBolso();
}
function darCamera() { // sem câmera não há o que ver num passeio
  if (S.descartavel || S.compras.some(c => c.tipo === "camera" && !c.conserto)) return;
  const f = loja.FICHAS[CAMERA]; if (!f) return;
  S.compras.push({ ...registro({ camera: f, nome: `${f.b} ${f.n}`, precoNum: 0, valor: 0, estado: { nota: "A", defeitos: [] } }, S.visitas), inspecionado: true });
  salvar(S); loja.atualizarBolso();
}
const FORA = new Set(Object.keys(CAL.LUGARES));
// Põe um cliente de retrato à espera no lugar aonde se vai, com um pedido novo a cada ida
function chamarCliente(lugar) {
  if (!estado.cliente || !comHora(lugar)) return; const ids = Object.keys(PESSOAS), quem = estado.cliente === "sorteado" ? ids[Math.random() * ids.length | 0] : estado.cliente;
  S.pedidos ||= { ate: S.dia - 1, lista: [], entregues: 0 }; S.pedidos.lista = S.pedidos.lista.filter(p => p.origem !== "dev" && p.retrato !== quem);
  const p = pedidoDeRetrato(Math.random, { id: `dev${Date.now()}`, dia: S.dia, lugar, origem: "dev", de: quem }); S.pedidos.lista.push(p); salvar(S);
}
const comHora = (l) => FORA.has(l) || l === "templo";

async function ir(d) {
  comecar(); fechar();
  if (d.lugar === "loja") S.minutos = d.minutos;
  const c = loja.casa(), preso = c && (c.passeio || c.templo || c.tecnica); // destes só se sai com a viagem de volta: recarregar é mais simples
  if (d.dia === S.dia && !preso && !loja.sacola.length) { salvar(S); loja.atualizarBolso(); await levar(d); return; }
  estado.ir = d; gravar();
  if (d.dia !== S.dia) {
    // encomendas e pedidos de dias que ainda não chegaram somem, e voltam a ser criados quando chegar a vez
    if (d.dia < S.dia) for (const p of [S.pedidos, S.compradores]) if (p) { p.lista = p.lista.filter(x => x.dia < d.dia); p.ate = Math.min(p.ate, d.dia - 1); }
    S.dia = d.dia - 1; encerrarVisita(S); // carregar() soma o dia, como depois de dormir
  } else salvar(S);
  const url = new URL(location.href); url.searchParams.delete("semente");
  if (url.href !== location.href) location.replace(url); else location.reload();
}
// Vai ao lugar sem trocar o dia. Sai sempre da loja, da rua ou do apartamento.
async function levar({ lugar, hora, minutos }) {
  const casa = loja.casa(); if (comHora(lugar)) { darCamera(); chamarCliente(lugar); }
  if (FORA.has(lugar)) { loja.passeios.embarcar({ lugar, hora }); }
  else if (lugar === "templo") loja.viajarParaTemplo(hora);
  else if (lugar === "rua") loja.passeios.embarcar({ lugar: "loja" });
  else if (lugar === "casa") { if (!casa) loja.passeios.embarcar({ lugar }); }
  else {
    if (casa) loja.voltarDaCasa();
    if (lugar === "tecnica") loja.viajarParaTecnica();
    else { loja.camera.position.copy(porta.p); loja.camera.quaternion.copy(porta.q); S.minutos = minutos; loja.atualizarBolso(); }
  }
  // a melodia da estação segura a tela de carregamento: um toque a corta (carregamento.js)
  await espera(500); dispatchEvent(new Event("pointerdown")); await parado();
  if (loja.casa()) entrada.style.display = "none"; // o mouse pode não ter sido travado, e aí ela ficaria por cima
}

// ---------- o painel ----------
const estilo = document.createElement("style");
estilo.textContent = `
#dev-abrir { position: fixed; left: 14px; bottom: 48px; z-index: 6; padding: 5px 12px; border: 1px dashed #7fd6e8; border-radius: 8px; background: rgba(0,0,0,.6); color: #a9e6f3; font: 13px system-ui, sans-serif; cursor: pointer; }
#dev-abrir:hover { color: #fff; } #dev-abrir kbd, #dev kbd { padding: 0 5px; border: 1px solid #5d7f88; border-radius: 3px; font: 11px ui-monospace, monospace; }
#dev { position: fixed; inset: 0; z-index: 9; display: none; align-items: center; justify-content: center; background: rgba(8,7,6,.6); color: #f3ece0; font: 14px/1.4 system-ui, sans-serif; } #dev.ver { display: flex; }
#dev .cx { box-sizing: border-box; width: min(620px, 94vw); max-height: 94vh; overflow: auto; padding: 20px 24px; border: 1px dashed #7fd6e8; border-radius: 14px; background: #14181a; }
#dev header { display: flex; align-items: center; justify-content: space-between; } #dev h2 { margin: 0; font-size: 21px; } #dev h3 { margin: 16px 0 7px; color: #7fd6e8; font-size: 13px; font-weight: 600; }
#dev button, #dev select, #dev input[type=number] { padding: 6px 12px; border: 1px solid #46575d; border-radius: 8px; background: #20282b; color: inherit; font: inherit; } #dev button { cursor: pointer; } #dev button:hover { border-color: #7fd6e8; }
#dev button[aria-pressed=true] { border-color: #7fd6e8; background: #7fd6e8; color: #0d1516; font-weight: 600; } #dev :focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
#dev .fila { display: flex; flex-wrap: wrap; align-items: center; gap: 7px; } #dev input[type=number] { width: 66px; box-sizing: border-box; } #dev input[type=range] { flex: 1; min-width: 160px; accent-color: #7fd6e8; } #dev select { max-width: 100%; }
#dev label { display: flex; align-items: center; gap: 9px; padding: 4px 0; cursor: pointer; } #dev input[type=checkbox] { width: 17px; height: 17px; accent-color: #7fd6e8; } #dev .f { color: #a3b1b5; font-size: 13px; } #dev p { margin: 7px 0; }
#dev footer { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; margin-top: 20px; padding-top: 14px; border-top: 1px solid #2d383c; } #dev #dev-ir { padding: 8px 26px; border-color: #e9b44c; background: #e9b44c; color: #1b1610; font-weight: 700; } #dev button:disabled { opacity: .4; cursor: default; }`;
const botao = document.createElement("button"); botao.id = "dev-abrir"; botao.type = "button"; botao.innerHTML = "<kbd>F2</kbd> Dev";
const caixa = document.createElement("section"); caixa.id = "dev"; caixa.setAttribute("role", "dialog"); caixa.setAttribute("aria-modal", "true"); caixa.setAttribute("aria-labelledby", "dev-titulo");
document.head.append(estilo); document.body.append(botao, caixa);

const LUGARES = [["loja", "Loja"], ["rua", "Rua da loja"], ["tecnica", "Oficina do Tanaka-san"], ["casa", "Casa"], ["templo", CAL.TEMPLO.nome], ...Object.values(CAL.LUGARES).map(l => [l.id, l.nome])];
const TEMPO = { sol: "sol", nuvens: "nuvens", chuva: "chuva", neve: "neve" };
// a primeira vez que cada evento e cada acontecimento aparece, para ir direto a ele
const ATALHOS = (() => {
  const vistos = new Map(), HORA = "manha";
  for (let dia = 1; dia <= DIAS; dia++) {
    for (const e of CAL.eventosDe(dia)) if (!vistos.has(e.id)) vistos.set(e.id, { grupo: "Eventos do ano", nome: e.nome, dia, lugar: e.lugares[0], hora: e.hora || (e.id === "chuvas" ? "noite" : HORA) });
    const a = CAL.acontecimentoDe(dia); if (a && !vistos.has(a.id)) vistos.set(a.id, { grupo: "Acontecimentos", nome: a.nome, dia, lugar: a.lugar, hora: a.hora });
  }
  return [...vistos.values()];
})();
const alvo = { lugar: "loja", dia: 1, hora: "manha", minutos: 0 };
const ondeEstou = () => { const c = loja.casa(); return !c ? loja.camera.position.z > 5.6 ? "rua" : "loja" : c.passeio ? c.sit.lugar : c.templo ? "templo" : c.tecnica ? "tecnica" : "casa"; };

function desenhar() {
  const d = alvo.dia, eventos = CAL.eventosDe(d).map(e => e.nome), a = CAL.acontecimentoDe(d), op = (l, v, k) => l.map(([id, nome]) => `<button type="button" data-${k}="${id}" aria-pressed="${id === v}">${nome}</button>`).join("");
  const grupos = [...new Set(ATALHOS.map(x => x.grupo))].map(g => `<optgroup label="${g}">${ATALHOS.map((x, i) => x.grupo === g ? `<option value="${i}">${x.nome} (dia ${x.dia}, ${CAL.LUGARES[x.lugar].nome})</option>` : "").join("")}</optgroup>`).join("");
  caixa.innerHTML = `<div class="cx"><header><h2 id="dev-titulo">Modo desenvolvedor</h2><button type="button" data-fechar aria-label="Fechar">×</button></header>
    <p class="f">Só existe na prévia. O seu jogo fica guardado enquanto você testa.</p>
    <h3>Regras</h3>
    <label><input type="checkbox" data-op="rico"${estado.rico ? " checked" : ""}> Dinheiro infinito</label>
    <label><input type="checkbox" data-op="livre"${S.livre ? " checked" : ""}> Sem relógio na loja e passeios à vontade no mesmo dia</label>
    <label>Cliente de retrato à espera <select data-cliente><option value="">só os do jogo</option>${[["sorteado", "um qualquer"], ...Object.entries(PESSOAS).map(([id, p]) => [id, p.nome])].map(([id, n]) => `<option value="${id}"${id === estado.cliente ? " selected" : ""}>${n}</option>`).join("")}</select></label>
    <h3>Lugar</h3><div class="fila">${op(LUGARES, alvo.lugar, "lugar")}</div>
    <h3>Dia</h3><div class="fila"><button type="button" data-mais="-1" aria-label="Dia anterior">−</button><input type="number" data-dia min="1" max="${DIAS}" value="${d}" aria-label="Dia do jogo"><button type="button" data-mais="1" aria-label="Dia seguinte">+</button><span>${CAL.dataDe(d).txt} · ${CAL.ESTACOES[CAL.estacao(d)][0]} · ${TEMPO[CAL.tempoDe(d)]}</span></div>
    <p class="f">${[...eventos, a && `${a.nome} (${CAL.LUGARES[a.lugar].nome}, ${CAL.HORAS[a.hora].nome.toLowerCase()})`].filter(Boolean).join(" · ") || "Nada de especial neste dia."}</p>
    <div class="fila"><select data-atalho aria-label="Ir direto a um evento"><option value="">Escolher por evento…</option>${grupos}</select></div>
    <h3>Hora</h3><div class="fila">${comHora(alvo.lugar) ? op(Object.entries(CAL.HORAS).map(([id, h]) => [id, h.nome]), alvo.hora, "hora") : alvo.lugar === "loja" ? `<input type="range" data-min min="0" max="${TARDE}" step="5" value="${alvo.minutos}" aria-label="Relógio da loja"${S.livre ? " disabled" : ""}><b>${S.livre ? "sem relógio" : relogio(alvo.minutos)}</b>` : `<span class="f">Aqui a luz é sempre a mesma.</span>`}</div>
    <footer><button type="button" data-restaurar${localStorage.getItem(COPIA) ? "" : " disabled"}>Voltar ao meu jogo</button><button type="button" id="dev-ir">Ir</button></footer></div>`;
}
const aberto = () => caixa.classList.contains("ver");
function abrir() {
  if (aberto() || carga.classList.contains("ver") || loja.casa()?.expondo) return;
  if (document.pointerLockElement) document.exitPointerLock();
  const c = loja.casa(); Object.assign(alvo, { lugar: ondeEstou(), dia: S.dia, minutos: S.minutos }, c?.passeio ? { hora: c.sit.hora } : {});
  desenhar(); caixa.classList.add("ver"); caixa.querySelector("#dev-ir").focus({ preventScroll: true });
}
function fechar() { caixa.classList.remove("ver"); }
function redesenhar(seletor) { const y = caixa.firstElementChild.scrollTop; desenhar(); caixa.firstElementChild.scrollTop = y; caixa.querySelector(seletor)?.focus({ preventScroll: true }); }
const doDia = (v) => Math.max(1, Math.min(DIAS, Math.round(+v) || 1));

botao.addEventListener("click", () => { botao.blur(); abrir(); });
caixa.addEventListener("click", e => {
  if (e.target === caixa) { fechar(); return; }
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
  if ("fechar" in d) fechar();
  else if (d.lugar) { alvo.lugar = d.lugar; redesenhar(`[data-lugar="${d.lugar}"]`); }
  else if (d.hora) { alvo.hora = d.hora; redesenhar(`[data-hora="${d.hora}"]`); }
  else if (d.mais) { alvo.dia = doDia(alvo.dia + +d.mais); redesenhar(`[data-mais="${d.mais}"]`); }
  else if ("restaurar" in d) { localStorage.setItem(SAVE_DO_JOGO, localStorage.getItem(COPIA)); localStorage.removeItem(COPIA); localStorage.removeItem(ESTADO); location.reload(); }
  else if (b.id === "dev-ir") ir({ ...alvo });
});
caixa.addEventListener("change", e => {
  const d = e.target.dataset;
  if (d.op) { comecar(); if (d.op === "rico") { if (!estado.rico) dinheiro = S.dinheiro; estado.rico = e.target.checked; gravar(); enriquecer(estado.rico); } else document.getElementById("modo-livre").click(); redesenhar(`[data-op="${d.op}"]`); }
  else if ("cliente" in d) { comecar(); estado.cliente = e.target.value; gravar(); }
  else if ("dia" in d) { alvo.dia = doDia(e.target.value); redesenhar("[data-dia]"); }
  else if ("atalho" in d && e.target.value !== "") { const { dia, lugar, hora } = ATALHOS[e.target.value]; Object.assign(alvo, { dia, lugar, hora }); redesenhar("#dev-ir"); }
});
caixa.addEventListener("input", e => { if ("min" in e.target.dataset) { alvo.minutos = +e.target.value; e.target.nextElementSibling.textContent = relogio(alvo.minutos); } });
// na captura, antes do jogo: com o painel aberto, nenhuma tecla chega nele
addEventListener("keydown", e => {
  if (e.code === "F2") { e.preventDefault(); e.stopPropagation(); if (!e.repeat) aberto() ? fechar() : abrir(); return; }
  if (!aberto()) return; e.stopPropagation(); if (e.code === "Escape") { e.preventDefault(); fechar(); }
}, true);

// ---------- depois de recarregar ----------
if (estado.rico) enriquecer(true);
if (estado.ir) {
  const d = estado.ir; estado.ir = null; gravar(); await parado();
  // Sem um clique antes, o navegador recusaria travar o mouse e o jogo passaria a olhar arrastando. Nesta viagem ninguém pede.
  document.body.requestPointerLock = () => { };
  try { await levar(d); } finally { delete document.body.requestPointerLock; }
}
