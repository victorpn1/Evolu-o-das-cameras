// Músicas de fundo: liga e desliga na tecla M ou no botão do canto, com volume. Cada ambiente tem a sua (ambiente.js escolhe).
//
// Não depende do jogo.js. O navegador só deixa tocar som depois de um clique ou tecla do jogador, então a música
// (e o download dela) começa no primeiro. A escolha e o volume ficam salvos no navegador, fora do save do jogo.
const CHAVE = "kameraMori.musica";
const gosto = { ligada: true, volume: .55 };
try { Object.assign(gosto, JSON.parse(localStorage.getItem(CHAVE) || "{}")); } catch { }

const caixa = document.getElementById("musica");
caixa.innerHTML = `<button type="button" title="Ligar ou desligar a música (M)"><kbd>M</kbd> <span></span></button><input type="range" min="0" max="100" aria-label="Volume da música">`;
const botao = caixa.querySelector("button"), volume = caixa.querySelector("input");

const TROCA = 2.2, ABERTO = 20000; // segundos para uma música dar lugar à outra; filtro sem efeito
let liberada = false; // o jogador já clicou ou apertou uma tecla?
let baixa = 1, relogio = 0; // a música abaixa enquanto toca uma voz ou um obturador (sons.js)
let ctx = null, geral = null;
const faixas = new Map(); // nome: { som, ganho, filtro, parar }
let atual = { nome: "kamera-mori", corte: ABERTO, vol: 1 };

function faixa(nome) {
  let f = faixas.get(nome); if (f) return f;
  const som = new Audio(), ganho = ctx.createGain(), filtro = ctx.createBiquadFilter();
  som.preload = "none"; som.loop = true; som.src = new URL(`./musica/${nome}.mp3`, import.meta.url).href;
  ganho.gain.value = 0; filtro.type = "lowpass"; filtro.frequency.value = ABERTO; filtro.Q.value = .4;
  ctx.createMediaElementSource(som).connect(filtro).connect(ganho).connect(geral);
  faixas.set(nome, f = { som, ganho, filtro, parar: 0 }); return f;
}
const suave = (p, v, s) => { const t = ctx.currentTime; p.cancelScheduledValues(t); p.setTargetAtTime(v, t, s / 4); }; // chega a 98% em s segundos
const nivel = () => gosto.volume ** 2 * baixa; // o ouvido percebe o volume em curva: ao quadrado, o meio da barra soa como metade

// Troca a música, sem corte. nome: arquivo de musica/ (null para silêncio); corte: acima desses Hz ela some, como atrás de
// uma parede; vol: 0 a 1. Cada música volta de onde parou.
export function tocarMusica(nome, corte = ABERTO, vol = 1) {
  if (nome === atual.nome && corte === atual.corte && vol === atual.vol) return;
  atual = { nome, corte, vol }; aplicar();
}
export const musicaAtual = () => atual;

function aplicar() {
  caixa.classList.toggle("muda", !gosto.ligada);
  botao.setAttribute("aria-pressed", gosto.ligada);
  botao.querySelector("span").textContent = gosto.ligada ? "Música" : "Música desligada";
  volume.value = Math.round(gosto.volume * 100);
  const toca = gosto.ligada && liberada && !document.hidden;
  if (toca && !ctx) { ctx = new AudioContext(); geral = ctx.createGain(); geral.gain.value = nivel(); geral.connect(ctx.destination); }
  if (!ctx) return;
  if (toca) ctx.resume();
  suave(geral.gain, nivel(), .15);
  for (const [nome, f] of faixas) {
    if (!toca) { clearTimeout(f.parar); f.parar = 0; f.som.pause(); }
    else if (nome !== atual.nome && !f.som.paused && !f.parar) { suave(f.ganho.gain, 0, TROCA); f.parar = setTimeout(() => { f.som.pause(); f.parar = 0; }, TROCA * 1000); }
  }
  if (!toca || !atual.nome) return;
  const f = faixa(atual.nome); clearTimeout(f.parar); f.parar = 0;
  suave(f.ganho.gain, atual.vol, TROCA); suave(f.filtro.frequency, atual.corte, .6);
  if (f.som.paused) f.som.play().catch(e => { if (e.name === "NotAllowedError") liberada = false; });
}
function mudar(novo) {
  Object.assign(gosto, novo);
  try { localStorage.setItem(CHAVE, JSON.stringify(gosto)); } catch { }
  aplicar();
}
// Para a tela de ajustes (ajustes.js)
export const musica = { gosto: () => ({ ...gosto }), mudar: (novo) => { liberada = true; mudar(novo); } };
const alternar = () => { liberada = true; mudar({ ligada: !gosto.ligada }); };

botao.addEventListener("click", () => { botao.blur(); alternar(); });
volume.addEventListener("input", () => mudar({ volume: volume.value / 100 }));
volume.addEventListener("change", () => volume.blur()); // devolve o teclado para o jogo
const primeiroGesto = (e) => {
  if (liberada || !gosto.ligada || caixa.contains(e.target) || e.code === "KeyM") return;
  liberada = true; aplicar();
};
addEventListener("click", primeiroGesto, true);
addEventListener("keydown", primeiroGesto, true);
addEventListener("keydown", e => { if (e.code === "KeyM" && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) alternar(); });
addEventListener("som-do-jogo", e => {
  baixa = .35; if (ctx) suave(geral.gain, nivel(), .15); clearTimeout(relogio);
  relogio = setTimeout(() => { baixa = 1; if (ctx) suave(geral.gain, nivel(), .4); }, e.detail);
});
document.addEventListener("visibilitychange", aplicar); // para quando o jogador troca de aba
aplicar();
