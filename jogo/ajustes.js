// Tela de ajustes: qualidade gráfica (qualidade.js), música, sons e mouse. Tecla K, ou pelo menu de entrada.
// Tudo vale na hora e fica salvo no navegador, fora do save do jogo: "Começar do zero" não mexe aqui.
import * as qualidade from "./qualidade.js";
import { musica } from "./musica.js";
import { sons } from "./sons.js";

const CHAVE = "kameraMori.mouse"; let mouse = 1; try { const v = parseFloat(localStorage.getItem(CHAVE)); if (v >= .3 && v <= 2.5) mouse = v; } catch { }
export const sensibilidade = () => mouse;

const TEXTO = {
  auto: "O jogo mede o computador enquanto você anda e escolhe o nível.",
  baixa: "Para computador fraco. Menos gente e carros na rua, sombra só do que é parado e chão molhado sem reflexo.",
  media: "Um pouco menos de gente na rua, sombras e reflexos mais simples.",
  alta: "Tudo ligado: rua cheia, sombras nítidas e reflexo completo.",
};
const barra = (id, nome, min, max, passo) => `<label for="aj-${id}">${nome}</label><input type="range" id="aj-${id}" data-barra="${id}" min="${min}" max="${max}" step="${passo}"><output for="aj-${id}"></output>`;

// Monta a tela dentro de "caixa". aoFechar é chamado quando o jogador sai dela.
export function montarAjustes(caixa, aoFechar) {
  let focoAntes = null;
  caixa.innerHTML = `<div class="aj-caixa"><header><h2 id="aj-titulo">Ajustes</h2><button type="button" class="aj-fechar" aria-label="Fechar os ajustes" title="Fechar (K ou Esc)">×</button></header>
    <fieldset><legend>Qualidade gráfica</legend><div class="aj-niveis">${[["auto", "Automática"], ...Object.entries(qualidade.NIVEIS).map(([id, n]) => [id, n.nome])].map(([id, nome]) => `<label><input type="radio" name="aj-nivel" value="${id}"><span>${nome}</span></label>`).join("")}</div>
      <p class="aj-texto" aria-live="polite"></p><p class="aj-fraco">As câmeras na mão e as fotos ficam iguais em qualquer nível.</p></fieldset>
    <fieldset><legend>Som</legend><div class="aj-barras">${barra("musica", "Música", 0, 100, 5)}${barra("sons", "Sons", 0, 100, 5)}</div></fieldset>
    <fieldset><legend>Mouse</legend><div class="aj-barras">${barra("mouse", "Velocidade do olhar", 30, 250, 10)}</div></fieldset>
    <footer><button type="button" class="aj-pronto">Voltar ao jogo</button></footer><div class="versao" data-versao></div></div>`;
  const texto = caixa.querySelector(".aj-texto"), aberto = () => caixa.classList.contains("ver");
  function atualizar() {
    const e = qualidade.escolha(), m = musica.gosto(), s = sons.gosto(); caixa.querySelector(`[value="${e}"]`).checked = true;
    texto.textContent = TEXTO[e] + (e === "auto" ? ` Agora: ${qualidade.Q().nome}.` : "");
    for (const [id, v] of [["musica", m.ligada ? Math.round(m.volume * 100) : 0], ["sons", s.ligados ? Math.round(s.volume * 100) : 0], ["mouse", Math.round(mouse * 100)]]) {
      const b = caixa.querySelector(`[data-barra="${id}"]`); b.value = v; b.nextElementSibling.textContent = v || id === "mouse" ? `${v}%` : "Desligado";
    }
  }
  caixa.addEventListener("change", e => { if (e.target.name === "aj-nivel") { qualidade.escolher(e.target.value); atualizar(); } });
  caixa.addEventListener("input", e => {
    const v = e.target.value / 100;
    switch (e.target.dataset.barra) { // volume zero é o mesmo que desligar no botão do canto
      case "musica": musica.mudar(v ? { ligada: true, volume: v } : { ligada: false }); break;
      case "sons": sons.mudar(v ? { ligados: true, volume: v } : { ligados: false }); break;
      case "mouse": mouse = v; try { localStorage.setItem(CHAVE, v); } catch { } break;
      default: return;
    } atualizar();
  });
  function abrir() { focoAntes = document.activeElement; atualizar(); caixa.classList.add("ver"); caixa.querySelector("[name=aj-nivel]:checked").focus({ preventScroll: true }); }
  function fechar() { if (!aberto()) return; caixa.classList.remove("ver"); aoFechar?.(); focoAntes?.focus?.({ preventScroll: true }); }
  caixa.addEventListener("click", e => { if (e.target === caixa || e.target.closest(".aj-fechar, .aj-pronto")) fechar(); });
  // Com ela aberta, as teclas são só dela: as setas mexem nas opções, e o Tab dá a volta sem ir para trás da tela.
  function tecla(e) {
    if (e.code === "Escape" || e.code === "KeyK") { if (!e.repeat) fechar(); return; }
    if (e.code !== "Tab") return;
    const l = [...caixa.querySelectorAll("button, summary, input[type=range], input:checked")], i = l.indexOf(document.activeElement); e.preventDefault(); l[(i + (e.shiftKey ? (i < 0 ? 0 : -1) : 1) + l.length) % l.length].focus();
  }
  return { abrir, fechar, aberto, tecla, atualizar };
}
