// Passeios para fotografar: o painel da estação (aonde ir, a que horas, com que câmera) e o passeio em si, com a câmera na mão.
//
// O cenário vem de passeios/<lugar>.js, o que há em cada dia de passeios/calendario.js, a câmera de camera-foto.js e a
// foto de disparo.js. Foto digital e instantânea se vê na hora; filme, só depois de revelar (revelacao.js).
import * as THREE from "three";
import { TEMPO, letreiro, mat } from "./passeios/base.js";
import * as CAL from "./passeios/calendario.js";
import { FILMES, PRECO_120, roloDe, novoRolo, tirarRolo, anotarFoto, enderecoDaFoto } from "./fotos.js";
import { perfilDe, perfilDescartavel, lentesPara, aberturasEm, expor, evCamera, txtTempo, txtAbertura, comFlash, alcanceDoFlash, DESCARTAVEL, FLASH } from "./camera-foto.js";
import { criarDisparo, julgar } from "./disparo.js";
import { atualizarPedidos, prontos, textoDo, pistaDo } from "./pedidos.js";
import { criarEntrega } from "./entrega.js";
import { criarEncontros } from "./encontros.js";
import { vidaNoTemplo } from "./templo3d.js";
import { iene } from "./carteira.js";
import { valendo, efeitoDe } from "./sorte.js";
import { tocar } from "./sons.js";
import { criarPapo, visitaDe, RETRATOS } from "./papo.js";
import { convidar } from "./gente.js";
import { antesDoQuadro, naFoto, graduar } from "./qualidade.js";

export const CARTUCHO = { fotos: 10, preco: 900 }, CARTAO = 60; // instantânea: fotos por cartucho; digital: fotos por passeio
const { LUGARES, HORAS } = CAL, efeito = (nome, mais = {}) => dispatchEvent(new CustomEvent("som:efeito", { detail: { nome, ...mais } }));
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]), folga = () => new Promise(ok => setTimeout(ok));
const TEMPO_TXT = { sol: "sol", nuvens: "nuvens", chuva: "chuva", neve: "neve" };

export function criarPasseios({ renderer, SAVE, FICHAS, LENTES, salvar, avisar, aoMudar, embarcar, voltar, livreDoTempo, casaPrimeiro, rezar, conversar, conversando = () => false }) {
  const painel = document.getElementById("estacao"), hud = document.getElementById("visor");
  const escolha = { lugar: SAVE.ultimoPasseio?.lugar || "parque", hora: SAVE.ultimoPasseio?.hora || "manha", camera: null, lente: null };
  let atual = null, aoFechar = null, trajeto = CAL.CASA, noTrajeto = null; // trajeto: a estação do dia a dia (a casa ou a loja); noTrajeto: ela ou o templo, se um deles está escolhido

  // ---------- equipamento ----------
  const cameras = () => [...SAVE.compras.filter(c => c.tipo === "camera" && !c.conserto && FICHAS[c.id]), ...(SAVE.descartavel ? [SAVE.descartavel] : [])];
  function perfilEscolhido() {
    const l = cameras(); if (!l.includes(escolha.camera)) { escolha.camera = l.find(c => c.id === SAVE.ultimoPasseio?.camera) || [...l].sort((a, b) => (b.valor || 0) - (a.valor || 0))[0] || null; escolha.lente = null; }
    const c = escolha.camera; if (!c) return null; if (c === SAVE.descartavel) return comFlash(perfilDescartavel(c));
    const ls = lentesPara(FICHAS[c.id], SAVE.compras, LENTES); if (!ls.some(x => x.compra === escolha.lente?.compra)) escolha.lente = null; return comFlash(perfilDe(c, FICHAS[c.id], ls.find(x => x.compra === escolha.lente?.compra) || null), SAVE.flash);
  }
  const restam = (p) => { if (!p) return 0; if (p.tipo === "digital") return CARTAO - (atual?.digitais || 0); if (p.tipo === "instantanea") return p.compra.cartucho || 0; const r = roloDe(SAVE, p.compra.rolo); return r ? r.poses - r.fotos.length : 0; };
  const pagar = (v) => { if (SAVE.dinheiro < v) { avisar(`Faltam ${iene(v - SAVE.dinheiro)} para isso.`, 3500); return false; } SAVE.dinheiro -= v; return true; };
  const podeIr = () => livreDoTempo() || SAVE.passeio !== SAVE.dia;

  // ---------- o painel da estação (e a bolsa, durante o passeio) ----------
  const placa = (l, pequena = false) => `<span class="es-num${pequena ? " p" : ""}" style="--l:${l.cor}"><b>${l.linha}</b><i>${l.num}</i></span>`;
  function doDia(l) { // o que há hoje naquele lugar
    const e = CAL.eventosDe(SAVE.dia).filter(x => x.lugares.includes(l.id)), a = CAL.acontecimentoDe(SAVE.dia); return { e, a: a?.lugar === l.id ? a : null };
  }
  function desenhar() {
    const bolsa = !!atual, p = perfilEscolhido(), L = noTrajeto && !bolsa ? noTrajeto : LUGARES[escolha.lugar], { e, a } = doDia(L), chove = CAL.tempoDe(SAVE.dia) === "chuva", data = CAL.dataDe(SAVE.dia), est = CAL.ESTACOES[CAL.estacao(SAVE.dia)], tempo = CAL.tempoDe(SAVE.dia), emCasa = trajeto === CAL.LOJA, noTemplo = noTrajeto === CAL.TEMPLO;
    const cams = cameras(), ls = p && p.compra !== SAVE.descartavel ? lentesPara(p.ficha, SAVE.compras, LENTES) : [];
    const mapa = `<nav class="es-mapa" aria-label="Destinos">${[trajeto, CAL.TEMPLO, ...Object.values(LUGARES)].map(l => { const h = doDia(l), n = h.e.length + (h.a ? 1 : 0); return `<button type="button" data-lugar="${l.id}" class="${l.id === L.id ? "aqui" : ""}" style="--l:${l.cor}">${placa(l)}<span class="es-nome"><b>${l.nome}</b><small>${l.estacao || l.jp} · ${l.aPe && emCasa ? `${l.aPe} min a pé` : CAL.duracao(trajeto === CAL.LOJA && l.jp === trajeto.jp ? trajeto.min : l.min)}</small></span>${n ? `<em>${esc((h.e[0] || h.a).nome)}</em>` : ""}</button>`; }).join("")}</nav>`;
    const avisos = [chove && !e.length && `<li><b>Dia de chuva</b> <span>雨</span><p>Rua molhada, guarda-chuvas e as luzes dobradas no chão.</p></li>`, ...e.map(x => `<li class="grande"><b>${x.nome}</b> <span>${x.jp}</span><p>${x.txt}${x.hora ? ` Só ${{ manha: "de manhã", tarde: "no fim da tarde", noite: "à noite" }[x.hora]}.` : ""}</p></li>`), a && `<li><b>Hoje, ${{ manha: "de manhã", tarde: "no fim da tarde", noite: "à noite" }[a.hora]}</b><p>${a.txt}</p></li>`].filter(Boolean).join("");
    const horas = `<div class="es-horas" role="group" aria-label="Horário">${Object.entries(HORAS).map(([id, h]) => `<button type="button" data-hora="${id}" class="${id === (noTemplo ? escolha.horaTemplo : escolha.hora) ? "sim" : ""}"><b>${h.hora}</b><span>${h.nome}</span><small>${noTemplo && id === "noite" ? "o templo iluminado, como se vê de casa" : h.txt}</small></button>`).join("")}</div>`;
    const filme = !p ? "" : p.tipo === "digital" ? `<p class="es-peq">Digital: ${CARTAO} fotos no cartão por passeio. Você vê cada uma na hora.</p>` : p.tipo === "instantanea" ? `<div class="es-filme"><p>${p.compra.cartucho ? `Cartucho com <b>${p.compra.cartucho}</b> ${p.compra.cartucho === 1 ? "foto" : "fotos"}.` : "Sem cartucho."}</p>${p.compra.cartucho ? "" : `<button type="button" data-cartucho>Cartucho de ${CARTUCHO.fotos} fotos <b>${iene(CARTUCHO.preco)}</b></button>`}</div>`
      : (() => { const r = roloDe(SAVE, p.compra.rolo); if (r) return `<div class="es-filme"><p><b>${esc(r.nome)}</b> na câmera: ${r.poses - r.fotos.length} de ${r.poses} poses.</p>${p.compra === SAVE.descartavel ? "" : `<button type="button" data-tirar>Tirar o filme</button>`}</div>`;
        const k = p.formato === "120" ? PRECO_120 : 1; return `<div class="es-filme"><p>Ponha um filme (${p.formato === "120" ? "120" : "35 mm"}, ${p.poses} poses):</p><div class="es-filmes">${Object.entries(FILMES).map(([id, f]) => `<button type="button" data-filme="${id}" class="f-${id}"><b>${f.nome}</b><small>${f.txt}</small><i>${iene(f.preco * k)}</i></button>`).join("")}</div></div>`; })();
    const nomeDe = (c) => esc(c.nome) + (c.nota ? ` (${{ A: "美品", B: "良品", C: "並品", J: "junk" }[c.nota] || ""})` : "");
    const equipamento = `<section class="es-bolsa"><h3>Na bolsa</h3>${cams.length ? `<label>Câmera <select data-camera>${cams.map((c, i) => `<option value="${i}"${c === escolha.camera ? " selected" : ""}>${nomeDe(c)}</option>`).join("")}</select></label>` : `<p>Você ainda não tem câmera. O quiosque vende uma descartável: ${DESCARTAVEL.poses} poses, foco fixo e flash.</p>`}
      ${p && p.lente && ls.length ? `<label>Lente <select data-lente><option value="-1">${esc(perfilDe(p.compra, p.ficha, null).lente.nome)}</option>${ls.map((l, i) => `<option value="${i}"${l.compra === escolha.lente?.compra ? " selected" : ""}>${esc(l.ficha.nome)}</option>`).join("")}</select></label>` : p ? `<p class="es-peq">Lente: ${esc(p.lente.nome)}</p>` : ""}
      ${p && (p.compra.inspecionado || p.compra === SAVE.descartavel) && p.morta ? `<p class="es-ruim">Esta câmera está quebrada e não dispara.</p>` : p ? `<p class="es-peq">${esc(resumoDe(p))}</p>` : ""}${filme}
      ${SAVE.flash ? `<p class="es-peq">${FLASH.nome} na bolsa${p && !p.sapata ? ", mas esta câmera não tem onde encaixar" : p ? `, encaixado: ${p.recarga ? "F liga na hora da foto" : ""}` : ""}.</p>` : cams.length ? `<button type="button" data-flash><span>${FLASH.nome} <small>${p && !p.sapata ? p.flash ? "esta câmera já tem um embutido; serve nas que têm sapata" : "esta câmera não tem sapata; serve nas que têm" : "encaixa na sapata: retratos à noite e contra a luz"}</small></span> <b>${iene(FLASH.preco)}</b></button>` : ""}
      ${SAVE.descartavel || (cams.length && !bolsa && cams.length > 1) ? "" : `<button type="button" data-descartavel>Comprar descartável <b>${iene(DESCARTAVEL.preco)}</b></button>`}</section>`;
    const pedidos = atualizarPedidos(SAVE), jaServem = new Set(prontos(SAVE)), enc = `<section class="es-pedidos"><h3>Encomendas de fotos</h3>${pedidos.length ? `<ul>${pedidos.map(q => `<li><b>${iene(q.paga)}</b><div>${esc(q.cliente)}: ${esc(textoDo(q))}${jaServem.has(q) ? `<em class="es-pronta">Foto pronta: ponha no correio</em>` : q.retrato ? `<small>${esc(pistaDo(q))}</small>` : ""}<small>${q.ate === SAVE.dia ? "Último dia" : `Até o dia ${q.ate}`}</small></div></li>`).join("")}</ul><p class="es-peq">A foto revelada vai pela caixa de correio vermelha, ao lado da loja de conveniência. O pagamento é na entrega.</p>` : `<p class="es-peq">Nenhuma por enquanto. Amanhã deve chegar outra.</p>`}</section>`;
    const prox = (CAL.tempoDe(SAVE.dia + 1) === "chuva" && !CAL.eventosDe(SAVE.dia + 1).length ? `<li>Amanhã: <b>Chuva</b></li>` : "") + CAL.proximos(SAVE.dia).map(x => `<li>${x.em === 1 ? "Amanhã" : `Em ${x.em} dias`}: <b>${x.e.nome}</b>${x.e.lugares.length === 1 ? `, ${LUGARES[x.e.lugares[0]].nome}` : ""}</li>`).join("");
    const pronto = p && restam(p) > 0, ja = !podeIr();
    const fazer = `<section><h3>${noTemplo ? "No templo" : emCasa ? "Na rua da loja" : "Em casa"}</h3><ul class="es-prox">${(noTemplo ? ["Fotografar, com a câmera que estiver na bolsa (C)", "Um pedido por dia: uma ajuda pequena, por três dias", "Moeda de oferta e papel da sorte (omikuji)", ...(valendo(SAVE) ? [`Valendo agora: ${efeitoDe(SAVE.prece)}`] : [])] : emCasa ? ["Comprar e vender na loja do Mori-san", "Avaliar e consertar com o Tanaka-san"] : ["Dormir e passar o dia", "Ver a coleção na estante", "Consertar e vender online", "Revelar filmes e arrumar o mural"]).map(t => `<li>${esc(t)}</li>`).join("")}</ul></section>`;
    const aviso = noTrajeto ? noTemplo ? "Não conta como passeio, e a tarde da loja não corre." : "Esta viagem não conta como passeio." : ja ? "Você já fez o passeio de hoje. Durma para ir a outro lugar amanhã." : !p ? "Falta uma câmera." : !pronto ? "Falta filme na câmera." : "Um passeio por dia. A tarde da loja não corre enquanto você está fora.";
    painel.innerHTML = bolsa ? `<div class="es-caixa bolsa" role="dialog" aria-label="Bolsa"><button type="button" class="es-fechar" data-fechar aria-label="Fechar">×</button>${equipamento}${enc}<button type="button" class="es-ir" data-fechar>Voltar a fotografar</button></div>`
      : `<div class="es-caixa" role="dialog" aria-labelledby="es-titulo"><header><span class="es-jr">駅</span><div><h2 id="es-titulo">${emCasa ? "Estação perto de casa" : "Estação de Shibuya"}</h2><p>Dia ${SAVE.dia} · ${data.txt} · ${est[0]} ${est[1]} · ${TEMPO_TXT[tempo]}</p></div><span class="es-saldo">${iene(SAVE.dinheiro)}</span><button type="button" class="es-fechar" data-fechar aria-label="Fechar">×</button></header>
      ${mapa}<div class="es-corpo"><section class="es-destino" style="--l:${L.cor}"><img src="./carga/${L.id}.webp" alt="" width="960" height="640"><div class="es-placa"><b>${L.jp}</b><span>${L.nome}</span></div><p>${L.txt}</p>${L.trem ? `<p class="es-peq">Estação ${L.trem}</p>` : ""}${avisos ? `<ul class="es-hoje">${avisos}</ul>` : ""}${noTrajeto && !noTemplo ? "" : horas}</section>
      <div class="es-lado">${noTrajeto ? fazer : equipamento}${enc}${prox ? `<section><h3>Em breve</h3><ul class="es-prox">${prox}</ul></section>` : ""}</div></div>
      <footer><p>${aviso}</p><button type="button" class="es-ir" data-ir ${noTrajeto || pronto && !ja ? "" : "disabled"}>${noTemplo ? "Ir ao templo" : noTrajeto ? emCasa ? "Ir para a loja" : "Ir para casa" : "Embarcar"}</button></footer></div>`;
  }
  const resumoDe = (p) => [p.soAuto ? "Tudo automático" : p.auto ? "Automática e manual" : p.fotometro ? "Manual, com fotômetro" : "Manual, sem fotômetro", p.focoFixo ? "foco fixo" : p.af ? "foco automático" : p.visor === "telemetro" ? "foco por imagem dupla" : p.visor === "slr" ? "foco manual no visor" : "foco pela escala", p.flash && "flash"].filter(Boolean).join(", ") + ".";
  painel.addEventListener("change", ev => { const t = ev.target; if (t.dataset.camera != null) { escolha.camera = cameras()[+t.value]; escolha.lente = null; } if (t.dataset.lente != null) escolha.lente = +t.value < 0 ? null : lentesPara(FICHAS[escolha.camera.id], SAVE.compras, LENTES)[+t.value]; desenhar(); });
  painel.addEventListener("click", ev => {
    const b = ev.target.closest("button"); if (!b || b.disabled) return; const d = b.dataset, p = perfilEscolhido();
    if (d.fechar != null) { fechar(); return; }
    if (noCorreio) { const rola = painel.querySelector(".es-caixa").scrollTop; if (entrega.clicar(d)) { efeito("correio"); salvar(); aoMudar(); } desenharCorreio(); painel.querySelector(".es-caixa").scrollTop = d.enviar ? 0 : rola; (painel.querySelector(d.foto ? `[data-foto="${d.foto}"][data-pedido="${d.pedido}"]` : "[data-enviar]") || painel.querySelector("[data-fechar]")).focus({ preventScroll: true }); return; }
    if (d.lugar) { noTrajeto = [trajeto, CAL.TEMPLO].find(l => l.id === d.lugar) || null; if (!noTrajeto) escolha.lugar = d.lugar; } if (d.hora) escolha[noTrajeto === CAL.TEMPLO ? "horaTemplo" : "hora"] = d.hora;
    if (d.flash != null && pagar(FLASH.preco)) SAVE.flash = true;
    if (d.descartavel != null && pagar(DESCARTAVEL.preco)) { SAVE.descartavel = { tipo: "camera", id: "descartavel", nome: DESCARTAVEL.ficha.n, defeitos: [], inspecionado: true }; novoRolo(SAVE, { filme: "cor400", camera: { id: "descartavel", nome: DESCARTAVEL.ficha.n }, compra: SAVE.descartavel, poses: DESCARTAVEL.poses }); escolha.camera = SAVE.descartavel; }
    if (d.cartucho != null && pagar(CARTUCHO.preco)) p.compra.cartucho = CARTUCHO.fotos;
    if (d.filme) { const f = FILMES[d.filme]; if (pagar(Math.round(f.preco * (p.formato === "120" ? PRECO_120 : 1)))) novoRolo(SAVE, { filme: d.filme, formato: p.formato, camera: { id: p.id, nome: p.nome }, compra: p.compra, poses: p.poses }); }
    if (d.tirar != null) { const r = tirarRolo(SAVE, p.compra); avisar(r ? "Filme guardado na bolsa. Revele em casa." : "Filme sem nenhuma foto: foi para o lixo.", 3000); }
    if (d.ir != null && noTrajeto) { painel.classList.remove("ver"); embarcar({ lugar: noTrajeto.id, hora: escolha.horaTemplo }); return; }
    if (d.ir != null) { SAVE.ultimoPasseio = { lugar: escolha.lugar, hora: escolha.hora, camera: p.compra.id }; if (!livreDoTempo()) SAVE.passeio = SAVE.dia; salvar(); painel.classList.remove("ver"); embarcar({ ...escolha }); return; }
    salvar(); aoMudar(); desenhar(); painel.querySelector(d.lugar ? `[data-lugar="${d.lugar}"]` : d.hora ? `[data-hora="${d.hora}"]` : "[data-ir]:not(:disabled),[data-fechar]")?.focus({ preventScroll: true });
  });
  // emCasa: aberto na porta do apartamento, onde a estação do dia a dia é a da loja. Já vem escolhido o destino mais provável.
  function abrir(depois, { emCasa = false } = {}) { aoFechar = depois; trajeto = emCasa ? CAL.LOJA : CAL.CASA; escolha.horaTemplo = emCasa ? "noite" : SAVE.minutos ? "tarde" : "manha"; /* da varanda já é noite */ noTrajeto = !atual && (emCasa || !podeIr() || !!casaPrimeiro?.()) ? trajeto : null; if (podeIr() && !atual) { const a = CAL.acontecimentoDe(SAVE.dia), e = CAL.eventosDe(SAVE.dia)[0]; if (e || a) { escolha.lugar = e?.id === "neve" || e?.id === "chuvas" || !e ? a?.lugar || escolha.lugar : e.lugares[0]; escolha.hora = e?.hora || (a && a.lugar === escolha.lugar ? a.hora : escolha.hora); } } salvar(); desenhar(); painel.classList.add("ver"); (painel.querySelector("[data-ir]:not(:disabled)") || painel.querySelector("[data-fechar]"))?.focus({ preventScroll: true }); }
  // A caixa de correio da rua usa a mesma janela (entrega.js)
  const entrega = criarEntrega(SAVE); let noCorreio = false;
  function desenharCorreio() { painel.innerHTML = entrega.html(); entrega.imagens(painel); }
  function abrirCorreio(depois) { aoFechar = depois; noCorreio = true; entrega.abrir(); desenharCorreio(); painel.classList.add("ver"); (painel.querySelector("[data-enviar]") || painel.querySelector("[data-fechar]")).focus({ preventScroll: true }); }
  function fechar() { if (!aberto()) return; noCorreio = false; painel.classList.remove("ver"); if (atual) atual.trocouEquipamento(); aoFechar?.(); aoFechar = null; }
  const aberto = () => painel.classList.contains("ver");
  const teclaDoPainel = (e) => { if (e.code === "Escape" || (atual && (e.code === "KeyC" || e.code === "Tab"))) { e.preventDefault(); fechar(); } };

  // ---------- o passeio ----------
  // templo: o que o Sensō-ji precisa saber do save (vidaNoTemplo, em templo3d.js); boneDevolvido: o boné do menino já está no balcão.
  // Monta o cenário. modulo: passeios/<lugar>.js já baixado. Devolve um "ambiente" igual ao da casa e da oficina.
  function montar({ lugar: idLugar, hora, templo = null }, modulo) {
    const sit = { ...CAL.situacao(SAVE.dia, idLugar, hora), boneDevolvido: !!templo?.boneDevolvido }, L = templo ? CAL.TEMPLO : LUGARES[idLugar], cena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(66, innerWidth / innerHeight, .06, 2500);
    convidar(visitaDe(SAVE.dia, idLugar)); const lugar = modulo.montar({ cena, renderer, sit });
    const encontros = criarEncontros({ cena, lugar, SAVE, idLugar, hora, chuva: sit.tempo === "chuva", salvar, temCamera: cameras().length > 0, equipamento: () => P }), posicionarLugar = lugar.posicionar; lugar.posicionar = (t) => { posicionarLugar(t); encontros.posicionar(t); };
    lugar.chuva = sit.tempo === "chuva"; const disparo = criarDisparo({ renderer, lugar, cena, camera });
    camera.position.set(lugar.inicio.x, lugar.chao(lugar.inicio.x, lugar.inicio.z) + 1.6, lugar.inicio.z); camera.rotation.set(0, lugar.inicio.giro, 0, "YXZ");
    if (!lugar.ponto && !lugar.volta) { // a placa da estação, onde o passeio termina; onde há ponto de ônibus, ele faz esse papel
      const [x, , z] = lugar.saida, y = lugar.chao(x + 1.3, z), g = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(1.1, .5, .05), [0, 0, 0, 0, 1, 1].map(k => k ? new THREE.MeshBasicMaterial({ map: letreiro([`${L.estacao || L.jp}駅`, `${L.linha} ${L.num}`], { w: 512, h: 232, fundo: "#ffffff", cor: "#17301f", borda: L.cor }) }) : mat(0x444a4e, .6))), p = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, 2.5, 10), mat(0x444a4e, .5, .4)); m.position.set(0, 2.3, .06); p.position.y = 1.25; g.add(m, p); g.position.set(x + 1.3, y, z - .2); g.rotation.y = Math.PI + .3; cena.add(g); }
    const graduarCena = () => graduar(cena, { posicionar: lugar.posicionar, t: T });
    let T = Math.random() * 20 + 4, erguida = false, expondo = false, quadros = 0, guinada = 0, arfagem = 0, ultimo = new THREE.Euler(0, 0, 0, "YXZ"), agora = new THREE.Euler(0, 0, 0, "YXZ"), aviso = "", avisoAte = 0;
    const E = { focal: 50, foco: 4, n: null, t: null, iso: null, comp: 0, manual: false, tripe: false, flash: false, fogo: false, retrato: false, travado: false, exp: { n: 5.6, t: 1 / 125, iso: 100 } }, feitas = []; let P = null, carregado = 0, dicaDeLuz = false, dicaDeChuva = false; // carregado: quando o flash fica pronto de novo
    const dizer = (txt, ms = 3200) => { aviso = txt; avisoAte = performance.now() + ms; };
    function preparar(p) {
      P = p; if (!P) return; Object.assign(E, { focal: Math.min(P.lente.fmax, Math.max(P.lente.fmin, P.lente.fmax > P.lente.fmin ? 40 / P.crop : P.lente.fmin)), foco: P.focoFixo ? 2.6 : 5, n: null, t: null, iso: null, comp: 0, travado: false, manual: !P.auto, flash: P.flash && !P.flashAvulso ? "auto" : false }); // o embutido já vem no automático; o avulso, desligado
      if (!P.auto) { E.n = aberturasEm(P, E.focal).find(x => x >= 5.6) || aberturasEm(P, E.focal)[0]; E.t = [...P.tempos].reverse().find(x => x >= 1 / 125) || P.tempos[0]; } moldura();
    }
    const isoDoFilme = () => P.tipo === "instantanea" ? 800 : P.tipo === "filme" ? roloDe(SAVE, P.compra.rolo)?.iso || 400 : null;
    // o retângulo do visor na tela
    const R = { x: 0, y: 0, w: 100, h: 100, asp: 1.5, folga: 1 };
    function moldura() {
      if (!P) return; const a0 = P.w / P.h; R.asp = E.retrato ? 1 / a0 : a0; R.folga = P.visor === "janela" || P.visor === "telemetro" ? 1.28 : 1; const lim = P.visor === "tela" ? .66 : .84, Hm = Math.min(innerHeight * lim, innerHeight - (P.visor === "tela" ? 190 : 138)), Wm = innerWidth * (P.visor === "tela" ? .72 : .92); R.h = Math.min(Hm, Wm / R.asp); R.w = R.h * R.asp; R.x = (innerWidth - R.w) / 2; R.y = Math.max(16, Math.min((innerHeight - R.h) / 2 - innerHeight * .03, innerHeight - R.h - (P.visor === "tela" ? 132 : 104)));
      hud.style.cssText = `--x:${R.x}px;--y:${R.y}px;--w:${R.w}px;--h:${R.h}px;--linha:${100 / R.folga}%`; hud.dataset.visor = P.visor;
    }
    function medir() { // foco e exposição de cada quadro
      if (P.af && !E.travado && !P.focoFixo) E.foco += (Math.min(200, Math.max(P.lente.minFoco, disparo.leitura.dist)) - E.foco) * (P.ano < 1995 ? .1 : .22);
      const iso = isoDoFilme(), ev = disparo.leitura.ev - E.comp, semFlash = P.flash && E.flash === "auto" ? expor(P, E.focal, ev, { n: E.n, t: E.t, iso: iso || E.iso, isoManual: !!E.iso }, { tripe: E.tripe }) : null;
      // no automático ele dispara de noite, quando a mão não segura o tempo ou quando nem assim a luz basta
      E.fogo = P.flash && (E.flash === true || !!semFlash && !E.tripe && (disparo.leitura.ev < 7 || semFlash.t > 1 / 45 || evCamera(semFlash.n, semFlash.t, semFlash.iso) > ev + 1)); if (E.fogo && E.manual && P.sinc && E.t < P.sinc * .99) { E.t = P.tempos.reduce((a, b) => b >= P.sinc * .99 && b < a ? b : a, P.tempos[0]); dizer(`Com flash, esta câmera vai só até ${txtTempo(E.t)}.`, 2600); }
      E.exp = E.manual ? { n: E.n, t: E.t, iso: iso || E.iso || P.isos[0] } : expor(P, E.focal, ev, { n: E.n, t: E.t, iso: iso || E.iso, isoManual: !!E.iso }, { flash: E.fogo, tripe: E.tripe });
      if (!dicaDeLuz && erguida && quadros % 6 === 0 && disparo.leitura.ev < 6.5) { dicaDeLuz = true; if (P.flash && !E.fogo) dizer("Pouca luz: F liga o flash.", 3600); else if (!P.flash) dizer(P.sapata ? "Pouca luz: use tripé (T) ou compre um flash na bolsa (C)." : "Pouca luz: use tripé (T).", 4200); }
    }
    const ponteiro = () => P.fotometro || !E.manual ? Math.max(-3, Math.min(3, disparo.leitura.ev - evCamera(E.exp.n, E.exp.t, E.exp.iso))) : null;
    function escreverHud() {
      const x = E.exp, pt = ponteiro(), dist = E.foco > 90 ? "∞" : `${E.foco.toFixed(E.foco < 3 ? 2 : 1).replace(".", ",")} m`, r = P.tipo === "filme" ? roloDe(SAVE, P.compra.rolo) : null, fcl = Math.round(E.focal * P.crop), n = restam(P);
      const cego = !P.fotometro && E.manual && P.manual, partes = [`<span class="${E.n || E.manual ? "fixo" : ""}">${txtAbertura(x.n)}</span>`, `<span class="${E.t || E.manual ? "fixo" : ""}">${txtTempo(x.t)}</span>`, `<span class="${E.iso ? "fixo" : ""}">ISO ${x.iso}</span>`];
      const html = `<div class="vi-linha"><b>${P.soAuto ? "Auto" : E.manual ? "M" : E.n && E.t ? "M" : E.n ? "A" : E.t ? "S" : "P"}</b>${P.soAuto ? `<span>ISO ${x.iso}</span>` : partes.join("")}${pt == null ? "" : `<i class="vi-agulha" style="--p:${(pt / 6 + .5) * 100}%" aria-label="Exposição ${pt.toFixed(1)}"></i>`}${E.comp ? `<span class="fixo">${E.comp > 0 ? "+" : ""}${E.comp}</span>` : ""}<span>${P.focoFixo ? "foco fixo" : `${E.travado ? "🔒 " : ""}${dist}`}</span>${P.lente.fmax > P.lente.fmin * 1.01 ? `<span>${fcl} mm</span>` : ""}${E.tripe ? `<span class="fixo">tripé</span>` : ""}${P.flash ? `<span class="vi-flash ${E.fogo ? "fixo" : ""}">${E.flash === "auto" ? "flash auto" : E.flash ? "flash ligado" : "flash desligado"}${E.fogo ? performance.now() < carregado ? ", carregando" : `, até ${alcanceDoFlash(P, x.n, x.iso).toFixed(1).replace(".", ",")} m` : ""}</span>` : ""}<span class="vi-conta">${n}</span></div>
        <div class="vi-nome">${esc(P.nome)} · ${esc(P.lente.nome)}${r ? ` · ${esc(r.nome)}` : ""}${cego ? " · sem fotômetro: com sol, f/16 e o tempo do ISO" : ""}</div>`;
      if (hud._h !== html) { hud._h = html; hud.querySelector(".vi-dados").innerHTML = html; } const a = performance.now() < avisoAte ? aviso : ""; if (hud._a !== a) { hud._a = a; hud.querySelector(".vi-aviso").textContent = a; }
    }
    function erguer(sim = !erguida) {
      if (expondo) return; if (sim && !P) { avisar("Sem câmera na mão. C abre a bolsa.", 3000); return; } erguida = sim; document.body.classList.toggle("no-visor", sim); hud.classList.toggle("ver", sim); if (sim) { moldura(); if (lugar.chuva && !dicaDeChuva) { dicaDeChuva = true; dizer("Chuva: tempo curto congela as gotas, tempo longo risca, e o flash acende as de perto.", 5200); } if (P.tipo !== "digital" && !restam(P)) dizer(P.tipo === "filme" ? "Sem filme. C abre a bolsa." : "Sem cartucho. C abre a bolsa.", 5000); }
    }
    async function clicar() {
      if (expondo) return; if (!erguida) { erguer(true); return; }
      if (P.morta) { tocar("mudo"); dizer(P.defeitos.has("liga") ? "Nada acende: a câmera não liga. Leve ao Tanaka-san." : "Silêncio: o obturador não se mexeu. Leve ao Tanaka-san.", 5000); return; }
      if (restam(P) <= 0) { tocar("mudo"); dizer(P.tipo === "digital" ? "Cartão cheio." : P.tipo === "filme" ? "O filme acabou. C troca." : "O cartucho acabou. C troca.", 4000); return; }
      if (E.fogo && performance.now() < carregado) { dizer("O flash ainda está carregando.", 1200); return; }
      const fogo = E.fogo; expondo = true; const x = { ...E.exp }, longa = x.t >= .5; hud.classList.add("expondo"); if (fogo) { tocar("flash"); hud.classList.add("clarao"); setTimeout(() => hud.classList.remove("clarao"), 260); carregado = performance.now() + P.recarga * 1000; } tocar(P.som + (longa && P.som.startsWith("disparo") && P.defeitos.has("lentas") ? "-lento" : ""));
      try {
        const data = CAL.dataDe(SAVE.dia), carimbo = `'${String((P.ano + 3) % 100).padStart(2, "0")} ${data.m} ${data.d}`, r = P.tipo === "filme" ? roloDe(SAVE, P.compra.rolo) : null;
        naFoto(cena, true); const f = await disparo.fotografar({ perfil: P, focal: E.focal, n: x.n, t: x.t, iso: x.iso, foco: E.foco, flash: fogo, distFlash: Math.max(.6, Math.min(60, disparo.leitura.dist)), tripe: E.tripe, retrato: E.retrato, filme: r?.filme, T, giro: [guinada, arfagem], dia: carimbo }, async (i, K) => { if (longa) dizer(`Expondo ${txtTempo(x.t)}… ${Math.round(i / K * 100)}%`, 900); escreverHud(); await folga(); });
        const j = julgar(lugar, camera, f.medidas); T += Math.min(x.t, 30);
        const falhou = P.defeitos.has("cartao") && Math.random() < .4, blob = await new Promise(ok => f.canvas.toBlob(ok, "image/jpeg", .87)); if (falhou) { dizer("Erro no cartão: esta foto não gravou.", 4000); return; }
        const eventos = sit.eventos.map(e => CAL.EVENTOS[e].nome), revelada = P.tipo !== "filme";
        const { foto, gravada } = anotarFoto(SAVE, { dia: SAVE.dia, hora, lugar: idLugar, lugarNome: L.nome, evento: j.unico && sit.acontecimento ? CAL.ACONTECIMENTOS[sit.acontecimento].nome : eventos[0] || null, eventos, assuntos: j.assuntos, nota: j.nota, dica: j.dica, camera: { id: P.id, nome: P.nome }, lente: P.lente.nome, ajustes: `${txtAbertura(x.n)}, ${txtTempo(x.t)}, ISO ${x.iso}${fogo ? ", flash" : ""}`, tipo: P.tipo, cor: r ? r.cor : true, w: f.w, h: f.h, rolo: r?.id || null, revelada }, blob);
        feitas.push(foto.id); if (P.tipo === "digital") atual.digitais++; if (P.tipo === "instantanea") P.compra.cartucho--; salvar(); encontros.fotografada(foto, T); await gravada;
        if (revelada) mostrarFeita(foto, f.canvas); else { const n = restam(P); dizer(n ? `Foto tirada. ${n === 1 ? "Resta 1 pose" : `Restam ${n} poses`}; você vê depois de revelar.` : "Fim do rolo! Guarde para revelar em casa. C põe outro.", 3600); if (!n) { tirarRolo(SAVE, P.compra); if (P.compra === SAVE.descartavel) { delete SAVE.descartavel; escolha.camera = null; } salvar(); } }
      } catch (e) { console.error(e); dizer("Esta foto não saiu. Tente de novo.", 4000); }
      finally { naFoto(cena, false); expondo = false; hud.classList.remove("expondo"); }
    }
    function mostrarFeita(foto, canvas) {
      const c = hud.parentElement.querySelector("#feita"); c.className = `ver ${foto.tipo}`; const im = document.createElement("canvas"), k = Math.min(1, 520 / Math.max(canvas.width, canvas.height)); im.width = canvas.width * k; im.height = canvas.height * k; im.getContext("2d").drawImage(canvas, 0, 0, im.width, im.height);
      const t = document.createElement("div"); t.innerHTML = `<b>${foto.nota}</b><span>${esc(foto.dica)}</span>`; c.replaceChildren(im, t); clearTimeout(c._t); c._t = setTimeout(() => c.classList.remove("ver"), foto.tipo === "instantanea" ? 6500 : 4200);
    }
    async function fotosDeHoje() {
      const c = document.getElementById("feitas"); if (c.classList.contains("ver")) { c.classList.remove("ver"); return; } const l = (SAVE.fotos || []).filter(f => feitas.includes(f.id)), fil = l.filter(f => !f.revelada).length;
      c.innerHTML = `<h3>Fotos deste passeio</h3>${l.length ? "" : "<p>Nenhuma ainda.</p>"}<div></div>${fil ? `<p>${fil} em filme, para revelar em casa.</p>` : ""}`; c.classList.add("ver");
      for (const f of l.filter(f => f.revelada).slice(-12).reverse()) { const u = await enderecoDaFoto(f.id); if (!u) continue; const g = document.createElement("figure"), i = new Image(); i.src = u; i.alt = f.assuntos.join(", ") || f.lugarNome; const k = document.createElement("figcaption"); k.textContent = `${f.nota} · ${f.ajustes}`; g.append(i, k); c.querySelector("div").append(g); }
    }
    const passaLista = (l, v, d) => { const i = l.reduce((a, x, k) => Math.abs(Math.log(x / v)) < Math.abs(Math.log(l[a] / v)) ? k : a, 0); return l[Math.max(0, Math.min(l.length - 1, i + d))]; };
    // som das coisas do lugar
    let cancela = false, tFogo = 0, tremDe = -1; function barulhos() {
      if (lugar.trem) { const { CICLO, DESCE, SOBE, TREM } = lugar.trem, c = T % CICLO, f = c > DESCE && c < SOBE; if (f !== cancela) { cancela = f; efeito("cancela", { ligado: f }); } const n = Math.floor(T / CICLO); if (c > TREM - 3 && c < TREM + 2 && tremDe !== n) { tremDe = n; efeito("trem"); } }
      if (sit.eventos.includes("fogos") && T > tFogo) { tFogo = T + .9 + Math.random() * 1.2; efeito("fogo"); }
    }
    const naSaida = () => Math.hypot(camera.position.x - lugar.saida[0], camera.position.z - lugar.saida[2]) < 1.7;
    // a gente do lugar: reage a você, conversa e posa para retrato
    const povo = cena.userData.povo || [], _d = new THREE.Vector3(), RETRATO = 45, marco = lugar.assuntos.find(a => !a.longe && !a.retrato);
    const jog = () => { camera.getWorldDirection(_d); return { x: camera.position.x, y: camera.position.y, z: camera.position.z, dx: _d.x, dz: _d.z, erguida, abre: P ? Math.atan((E.retrato ? P.h : P.w) / 2 / E.focal) : .4, mira: marco && [marco.p[0], marco.p[2]] }; };
    const alguem = () => { const j = jog(); for (const g of povo) { const p = g.alcance(j); if (p) return p; } return null; };
    let feito = null; const posando = []; // [pessoa, assunto da foto]
    const papo = criarPapo({ SAVE, lugar: idLugar, hora, camera: () => P && { nome: P.nome, ano: P.ano, tipo: P.tipo },
      posar(p) { p.posa = T + RETRATO; const a = { nome: RETRATOS[p.tipo] || "Retrato na rua", p: [p.x, p.y + 1.3 * p.alt, p.z], r: .7 * p.alt, retrato: true }; lugar.assuntos.push(a); posando.push([p, a]); } });
    const conversarCom = (p) => conversar(p, encontros.dela(p) ? encontros.papo : papo);
    const naCaixa = () => !!rezar && !!lugar.naCaixa?.(camera.position.x, camera.position.z);
    // o que se pode fazer no lugar (comprar uma bebida, tocar um sino…): coisa(quem joga, SAVE) devolve { txt, usa(x) }, ou null
    const coisa = () => lugar.coisa?.(jog(), SAVE) || null, doLugar = { SAVE, avisar, pagar, efeito, salvar() { salvar(); aoMudar(); }, retrato: (p) => papo.retratar(p) };
    document.body.classList.add("no-passeio"); lugar.posicionar(T); preparar(perfilEscolhido());
    dispatchEvent(new CustomEvent("som:lugar", { detail: { lugar: idLugar, hora, tempo: sit.tempo, evento: sit.eventos[0] || null, acontecimento: sit.acontecimento, estacao: sit.estacao, camera, ouvir: lugar.ouvir, soam: lugar.soam, sinal: () => lugar.sinal?.(T) } }));
    const T0 = templo && vidaNoTemplo({ ...templo, camera, lugar, alguem, conversando }); // no templo, o que está na mira vem antes da câmera (jogo.js)
    atual = {
      ...T0, passeio: true, graduar: graduarCena, rito: idLugar, cena, camera, lugar, sit, disparo, estado: E, digitais: 0, feitas, pronto: Promise.resolve(lugar.pronto), chao: lugar.chao, livre: (x, z) => (lugar.passa ? lugar.passa(camera.position.x, camera.position.z, x, z) : lugar.livre(x, z)) && !povo.some(g => g.barra(x, z, camera.position.x, camera.position.z)), mirar: () => erguida || expondo ? null : T0?.mirar() || null, alguem, falar() { const p = alguem(); if (p) conversarCom(p); }, papo, encontros, lugarNome: L.nome,
      get ritmo() { return erguida ? .5 : templo ? 2.2 : 1.75; }, get parado() { return expondo || (erguida && E.tripe); }, get erguida() { return erguida; }, get expondo() { return expondo; }, get perfil() { return P; }, get T() { return T; }, set T(v) { T = v; },
      titulo: () => [sit.titulo, `${HORAS[hora].nome}, ${CAL.dataDe(SAVE.dia).txt}`, encontros.aviso()].filter(Boolean).join(" · "),
      dica: () => expondo || erguida || conversando() ? "" : templo ? T0.dicas[T0.mirar()?.abre] || (P ? "<kbd>Q</kbd> ou clique ergue a câmera · <kbd>C</kbd> bolsa · <kbd>Tab</kbd> fotos" : "") : (feito = coisa()) ? `<kbd>E</kbd> ${feito.txt} · <kbd>Q</kbd> ou clique ergue a câmera` : alguem() ? "<kbd>E</kbd> Conversar · <kbd>Q</kbd> ou clique ergue a câmera" : naCaixa() ? "<kbd>E</kbd> Rezar · <kbd>Q</kbd> ou clique ergue a câmera" : naSaida() ? lugar.volta ? `<kbd>E</kbd> ${lugar.volta}` : lugar.ponto ? "<kbd>E</kbd> Pegar o ônibus e voltar para Shibuya" : "<kbd>E</kbd> Voltar para Shibuya de trem" : "<kbd>Q</kbd> ou clique ergue a câmera · <kbd>C</kbd> bolsa · <kbd>Tab</kbd> fotos · <kbd>H</kbd> vai embora",
      andar(dt) {
        if (expondo) return; T += dt; agora.setFromQuaternion(camera.quaternion); let dy = agora.y - ultimo.y; if (dy > Math.PI) dy -= 2 * Math.PI; if (dy < -Math.PI) dy += 2 * Math.PI; const k = Math.min(1, dt * 10); if (dt > 0) { guinada += (dy / dt - guinada) * k; arfagem += ((agora.x - ultimo.x) / dt - arfagem) * k; } ultimo.copy(agora);
        const r = lugar.recolher?.(camera.position.x, camera.position.z, T); if (r) { camera.position.x = r.x; camera.position.z = r.z; avisar(lugar.trem ? "O trem está vindo: você voltou para trás da cancela." : "O sinal abriu para os carros: você voltou para a calçada.", 3500); }
        const j = jog(); for (const g of povo) if (!encontros.lista.some(e => e.povo === g)) g.reagir(T, j, lugar.livre); encontros.andar(T, dt, j); for (const [p, a] of posando) { a.some = !(T < p.posa); a.p = [p.x, p.y + 1.3 * p.alt, p.z]; }
        TEMPO.value = T; lugar.posicionar(T); lugar.perto?.(j.x, j.z); barulhos();
      },
      desenhar(renderizador) {
        encontros.rotular(camera, erguida || conversando()); if (expondo) return; quadros++;
        if (!erguida) { antesDoQuadro(renderizador, cena, camera, quadros); for (const e of lugar.espelhos) e.refletir(renderizador, camera); renderizador.render(cena, camera); return; }
        medir(); const opt = P.visor !== "tela" && P.visor !== "evf", real = Math.pow(2, Math.max(-5, Math.min(5, lugar.ev - evCamera(E.exp.n, E.exp.t, E.exp.iso))));
        disparo.visor({ rx: R.x, ry: R.y, rw: R.w, rh: R.h, asp: R.asp, focal: E.focal, altMm: E.retrato ? P.w : P.h, n: opt ? Math.max(1.4, P.lente.abMax(E.focal)) : E.exp.n, foco: E.foco, folga: R.folga, medir: quadros % 6 === 0, prisma: P.defeitos.has("prisma"),
          modo: P.visor === "telemetro" ? 2 : P.visor === "janela" ? 1 : P.visor === "slr" && !P.af ? 3 : 0, ganho: opt ? P.visor === "slr" ? Math.min(1.1, 3.4 / P.lente.abMax(E.focal)) : 1 : real, escuro: opt ? .35 : .05, ruido: opt ? 0 : Math.min(.22, .012 * Math.sqrt(E.exp.iso / 100) * Math.sqrt(P.crop)), sujo: (P.defeitos.has("nevoa") ? .7 : 0) + (P.defeitos.has("fungo") ? .3 : 0) }); escreverHud();
      },
      redimensionar() { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); moldura(); },
      sensibilidade: () => erguida ? Math.min(1, Math.max(.06, 24 / (E.focal * P.crop))) : 1,
      clicar, erguer, fotosDeHoje, mostrarBolsa() { erguer(false); }, trocouEquipamento() { const p = perfilEscolhido(); if (p?.compra !== P?.compra || p?.lente.nome !== P?.lente.nome) preparar(p); else P = p; },
      direito() { if (!erguida) erguer(true); else if (P.af) { E.travado = !E.travado; dizer(E.travado ? "Foco travado: recomponha e clique." : "Foco solto.", 1600); } },
      roda(d, shift) {
        if (templo && !erguida) { camera.fov = Math.max(26, Math.min(70, camera.fov + d * .03)); camera.updateProjectionMatrix(); return; } if (!erguida || expondo) return; const zoom = P.lente.fmax > P.lente.fmin * 1.01, focar = !P.focoFixo && (!P.af || !zoom) && !(shift && zoom);
        if (focar) { if (P.af) E.travado = true; const dura = P.defeitos.has("foco") ? .35 : 1; E.foco = Math.min(200, Math.max(P.lente.minFoco, E.foco * Math.exp(-d * .0011 * dura))); } else if (zoom) { E.focal = Math.min(P.lente.fmax, Math.max(P.lente.fmin, E.focal * Math.exp(-d * .001))); }
      },
      tecla(e) {
        const c = e.code; if (expondo || conversando()) return; if (c === "KeyQ") { erguer(); return; } if (c === "Tab") { fotosDeHoje(); return; } if (templo && c === "KeyE") return; if (c === "KeyE" && !erguida) { const f = coisa(); if (f) { f.usa(doLugar); return; } } if (c === "KeyE" && !erguida && conversar) { const p = alguem(); if (p) { conversarCom(p); return; } } if (c === "KeyE" && !erguida && naCaixa()) { rezar(); return; } if (c === "KeyE" && !erguida && naSaida()) { voltar(); return; }
        if (!erguida || !P) return; if (c === "KeyR") { E.retrato = !E.retrato; moldura(); return; } if (c === "KeyT") { E.tripe = !E.tripe; dizer(E.tripe ? "No tripé: pode demorar o quanto quiser, mas não dá para andar." : "Na mão.", 2400); return; }
        if (c === "KeyF") { if (!P.flash) dizer(P.sapata ? "Sem flash: o quiosque vende um que encaixa nesta câmera (C)." : "Esta câmera não tem flash nem onde encaixar um.", 3000); else { E.flash = E.flash === "auto" ? true : E.flash ? false : P.flashAvulso ? true : "auto"; dizer(E.flash === "auto" ? "Flash automático: dispara quando falta luz." : E.flash ? "Flash ligado: dispara em toda foto." : "Flash desligado.", 2200); } return; }
        const d = { Digit1: ["n", -1], Digit2: ["n", 1], Digit3: ["t", -1], Digit4: ["t", 1], Digit5: ["iso", -1], Digit6: ["iso", 1] }[c]; if (P.soAuto && (d || c === "Digit7" || c === "Minus" || c === "Equal")) { dizer("Nesta câmera, tudo isso é automático.", 2200); return; }
        if (d) { if (d[0] === "iso") { if (P.tipo === "digital") E.iso = passaLista(P.isos, E.exp.iso, d[1]); else dizer("O ISO é o do filme.", 2000); } else if (d[0] === "n") E.n = passaLista(aberturasEm(P, E.focal), E.exp.n, d[1]); else E.t = passaLista(P.tempos, E.exp.t, d[1]); }
        if (c === "Digit7") { if (!P.auto) dizer("Esta câmera é só manual.", 2000); else if (E.manual || E.n || E.t || E.iso) { Object.assign(E, { manual: false, n: null, t: null, iso: null, comp: 0 }); dizer("Automático.", 1500); } else { Object.assign(E, { manual: true, n: E.exp.n, t: E.exp.t, iso: P.tipo === "digital" ? E.exp.iso : null }); dizer("Manual: 1 e 2 abertura, 3 e 4 tempo.", 2400); } }
        if (c === "Minus" || c === "Equal") E.comp = Math.max(-3, Math.min(3, E.comp + (c === "Equal" ? 1 : -1)));
      },
      // Fim do passeio: solta a memória e entrega as encomendas que já dá. Devolve o recado para o jogador.
      encerrar() {
        erguida = false; document.body.classList.remove("no-visor", "no-passeio"); hud.classList.remove("ver", "expondo"); document.getElementById("feita").classList.remove("ver"); document.getElementById("feitas").classList.remove("ver"); disparo.descartar(); for (const e of lugar.espelhos) e.descartar(); cena.userData.descartar?.(); lugar.descartar?.(); dispatchEvent(new CustomEvent("som:lugar", { detail: { lugar: null } })); encontros.encerrar(); atual = null;
        const prontas = prontos(SAVE); salvar(); aoMudar(); const l = (SAVE.fotos || []).filter(f => feitas.includes(f.id)), fil = l.filter(f => !f.revelada).length, melhor = l.filter(f => f.revelada).sort((a, b) => b.nota - a.nota)[0];
        return [l.length ? `${l.length} ${l.length === 1 ? "foto" : "fotos"} no passeio.` : "", melhor ? `A melhor teve nota ${melhor.nota}.` : "", fil ? `${fil} em filme: revele em casa, com R.` : "", prontas.length ? `${prontas.length === 1 ? `A foto de ${prontas[0].cliente} está pronta` : `${prontas.length} encomendas estão prontas`}: ponha na caixa de correio vermelha, ao lado da loja de conveniência.` : ""].filter(Boolean).join(" ");
      },
    };
    return atual;
  }
  return { abrir, embarcar, abrirCorreio, fechar, aberto, teclaDoPainel, montar, atual: () => atual, perfilEscolhido, escolha };
}
