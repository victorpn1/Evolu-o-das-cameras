// Efeitos sonoros: a voz do Mori-san e o som dos testes que disparam a câmera. Os arquivos saem de ferramentas/sons.py;
// as palmas da oração são gravações de verdade (sons/CREDITOS.md).
//
// O som também é pista: no obturador lento o disparo de 1 s demora quase 3, e no travado só se ouve o botão.
// O botão "Sons" fica ao lado da música, e a escolha é salva no navegador.
const CHAVE = "kameraMori.sons";
const NOMES = ["irasshaimase", "arigatou", "arigatou-gozaimashita", "disparo-espelho", "disparo-espelho-lento", "disparo-central", "disparo-central-lento",
  "foto-espelho", "foto-cortina", "foto-compacta", "flash", "mudo", "palma-1", "palma-2", "toque-1", "toque-2", "toque-3", "remexer"];
const VOLUME = .8;
let ligados = true, volume = 1; try { ligados = localStorage.getItem(CHAVE) !== "0"; volume = Math.min(1, Math.max(0, parseFloat(localStorage.getItem(CHAVE + ".volume") ?? 1))) || 0; } catch { }
const nivel = () => ligados ? VOLUME * volume ** 2 : 0; // ao quadrado, como na música: o meio da barra soa como metade

// O navegador só libera som depois de um clique ou tecla: os arquivos (uns 300 KB) são baixados no primeiro.
let ctx = null, saida = null; const audios = {};
function preparar() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
  ctx = new AudioContext(); saida = ctx.createGain(); saida.gain.value = nivel(); saida.connect(ctx.destination);
  for (const n of NOMES) fetch(new URL(`./sons/${n}.mp3`, import.meta.url)).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(b => ctx.decodeAudioData(b)).then(a => { audios[n] = a; })
    .catch(e => console.warn("som não carregou:", n, e));
}
addEventListener("click", preparar, true); addEventListener("keydown", preparar, true);

// Para o som de cada lugar (ambiente.js), que passa pelo mesmo botão. Antes do primeiro clique, null.
export const audio = () => ctx && { ctx, saida };

// Toca um som e devolve a duração em ms (0 se não tocou). quem: o vendedor, para a boca dele acompanhar a voz.
let fonte = null, boca = 0;
export function tocar(nome, quem) {
  const a = audios[nome]; if (!a || !ligados) return 0;
  const f = ctx.createBufferSource(), ms = a.duration * 1000; f.buffer = a; f.connect(saida); f.start(); fonte = f;
  dispatchEvent(new CustomEvent("som-do-jogo", { detail: ms }));
  if (quem) {
    const letras = "iaaiae".split(""); let i = 0; clearInterval(boca);
    boca = setInterval(() => { const fim = i * 130 > ms - 450; quem.falar(fim ? "" : letras[i++ % letras.length]); if (fim) clearInterval(boca); }, 130);
  }
  return ms;
}

// Batida curta, com volume e altura próprios, sem mexer no resto (peças do caixote de junk).
export function tocarLeve(nome, vol = 1, altura = 1) {
  const a = audios[nome]; if (!a || !ligados) return;
  const f = ctx.createBufferSource(), g = ctx.createGain(); f.buffer = a; f.playbackRate.value = altura; g.gain.value = vol; f.connect(g).connect(saida); f.start();
}

// O som de um teste (inspecao.js) nesta peça. Devolve quanto ele dura, ou 0 se o teste é silencioso.
let doTeste = null;
export function tocarTeste(teste, est) {
  if (est.lente || (teste.id !== "disparo" && teste.id !== "foto")) return 0;
  const tem = (id) => est.estado.defeitos.some(d => d.id === id);
  let nome;
  if (tem("liga") || (teste.id === "disparo" && tem("obturador"))) nome = "mudo";
  else if (teste.id === "disparo") nome = ((est.forma === "slr" || est.forma === "medio") && !/Fole|Caixa/.test(est.camera?.t || "") ? "disparo-espelho" : "disparo-central") + (tem("lentas") ? "-lento" : "");
  else nome = est.forma === "dslr" ? "foto-espelho" : est.forma === "compacta" ? "foto-compacta" : "foto-cortina";
  const ms = tocar(nome); doTeste = ms ? fonte : null;
  return ms;
}
export function pararTeste() { try { doTeste?.stop(); } catch { } doTeste = null; }

const botao = document.createElement("button"); botao.type = "button"; botao.id = "sons"; botao.title = "Ligar ou desligar a voz do vendedor, as câmeras, os passos e o som dos lugares";
const rotulo = () => { botao.textContent = ligados ? "Sons ligados" : "Sons desligados"; botao.setAttribute("aria-pressed", ligados); };
function mudar(novo) {
  ({ ligados, volume } = { ligados, volume, ...novo }); rotulo(); if (saida) saida.gain.value = nivel();
  try { localStorage.setItem(CHAVE, ligados ? "1" : "0"); localStorage.setItem(CHAVE + ".volume", volume); } catch { }
}
export const sons = { gosto: () => ({ ligados, volume }), mudar }; // para a tela de ajustes (ajustes.js)
botao.addEventListener("click", () => { botao.blur(); mudar({ ligados: !ligados }); });
rotulo(); addEventListener("load", () => document.getElementById("musica")?.append(botao)); // depois de a música montar a caixa dela
