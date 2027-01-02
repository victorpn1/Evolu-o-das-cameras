// A versão do jogo na tela de entrada e nos ajustes, e o aviso de que saiu uma mais nova.
// O navegador guarda os arquivos do jogo por uns 10 minutos (regra do GitHub Pages), então logo depois de publicar
// dá para estar jogando a versão antiga sem saber. Aqui o versoes.js é baixado de novo, direto do site, e comparado.
import { VERSOES } from "./versoes.js";

const ATUAL = VERSOES[0], PAUSA = 5 * 60e3;
const previa = !!document.querySelector('script[src*="dev.js"]'); // a prévia leva o modo desenvolvedor; o site, não
const dataDe = v => new Date(`${v.data}T12:00`).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });
let nova = null, olhou = -PAUSA, avisarJogo = null, lugares = [];

function desenhar() {
  for (const l of lugares) {
    l.innerHTML = `<details><summary>${previa ? "Prévia da versão" : "Versão"} ${ATUAL.numero} · ${dataDe(ATUAL)}</summary><ul>${ATUAL.mudou.map(m => `<li>${m}</li>`).join("")}</ul></details>` +
      (nova ? `<div class="ve-nova" role="status"><b>Saiu a versão ${nova.numero}</b><button type="button">Atualizar agora</button><small>O que já foi pago fica salvo. A sacola volta para a prateleira.</small></div>` : "");
  }
}
// Baixa de novo o que esta página usou (o que não mudou o servidor só confirma) e recarrega.
async function atualizar(b) {
  b.disabled = true; b.textContent = "Atualizando…";
  const usados = new Set(performance.getEntriesByType("resource").map(r => r.name.split("#")[0]).filter(u => u.startsWith(location.origin) && /\.(js|css|json)$/.test(u)));
  await Promise.race([Promise.allSettled([location.href.split("#")[0], ...usados].map(u => fetch(u, { cache: "no-cache" }).then(r => r.arrayBuffer()))), new Promise(ok => setTimeout(ok, 20000))]);
  location.reload();
}
async function conferir() {
  if (previa || nova || document.hidden || performance.now() - olhou < PAUSA) return; olhou = performance.now();
  try {
    const u = new URL("./versoes.js", import.meta.url); u.searchParams.set("em", Date.now());
    const { VERSOES: site } = await import(u.href);
    // só avisa se a versão que está rodando já ficou para trás na lista do site
    if (site.findIndex(v => v.numero === ATUAL.numero) < 1) return;
    nova = site[0]; desenhar(); avisarJogo?.(nova.numero);
  } catch { /* sem internet: tenta de novo depois */ }
}
// aoSair(numero): chamado uma vez, quando aparece uma versão nova. Chamar depois de montar os ajustes, que também mostram a versão.
export function vigiarVersao(aoSair) {
  avisarJogo = aoSair; lugares = [...document.querySelectorAll("[data-versao]")]; desenhar(); conferir();
  for (const l of lugares) l.addEventListener("click", e => { e.stopPropagation(); const b = e.target.closest(".ve-nova button"); if (b) atualizar(b); }); // na entrada, clicar fora dos botões começa o jogo
  setInterval(conferir, PAUSA + 1000); document.addEventListener("visibilitychange", conferir);
}
