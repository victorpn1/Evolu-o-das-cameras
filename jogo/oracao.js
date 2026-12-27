// A tela da oração: escolher o pedido, jogar as moedas, fazer o gesto do lugar e, se quiser, tirar um papel da sorte.
// As regras ficam em sorte.js. O cenário continua à vista atrás dela: as moedas caem de verdade na caixa de ofertas, e a
// câmera se curva com você. Serve ao Sensō-ji (templo3d.js) e ao santuário Arakurayama (passeio.js), cada um com o seu gesto.
import * as THREE from "three";
import { PEDIDOS, PAPEIS, MOEDAS, OMIKUJI, RITOS, rezouHoje, valendo, precisaDePeca, ofertar, rezar, podeTirar, tirarPapel, efeitoDe, prazoDe } from "./sorte.js";
import { iene } from "./carteira.js";
import { audio, tocar } from "./sons.js";
import { criarMaos } from "./maos.js";

const MAOS = 3200; // ms de mãos juntas
const COR = { 5: 0xd9b24a, 10: 0xb0683a, 50: 0xc9ccd0, 100: 0xc9ccd0, 500: 0xd8c27a }, RAIO = { 5: .011, 10: .01175, 50: .0105, 100: .0113, 500: .01325 }, FURO = { 5: .0025, 50: .002 };
const ACAO = { reverencia: "Fazer uma reverência", palma: "Bater uma palma", maos: "Segure para juntar as mãos" };
const NOME = { reverencia: "Reverência", palma: "Palma", maos: "Mãos juntas" };
function el(tag, txt, classe) { const e = document.createElement(tag); if (txt) e.textContent = txt; if (classe) e.className = classe; return e; }
function botao(txt, acao, dados = {}, classe = "") { const b = el("button", txt, classe); b.type = "button"; b.dataset.acao = acao; Object.assign(b.dataset, dados); return b; }

// ---------- sons ----------
// moedas e tubo da sorte, feitos na hora; a palma é gravação
export function parciais(lista, dura, vol, quando = 0) {
  const a = audio(); if (!a) return; const t = a.ctx.currentTime + quando;
  for (const [f, v] of lista) { const o = a.ctx.createOscillator(), g = a.ctx.createGain(); o.frequency.value = f; g.gain.setValueAtTime(vol * v, t); g.gain.exponentialRampToValueAtTime(.0001, t + dura * (.4 + v * .6)); o.connect(g).connect(a.saida); o.start(t); o.stop(t + dura); }
}
export function tinir(valor) { const b = 5200 - RAIO[valor] * 130000 + Math.random() * 300; for (const [q, v] of [[0, 1], [.09, .55], [.15, .3]]) parciais([[b, .5], [b * 1.52, .35], [b * 2.31, .2]], .22, .09 * v, q); parciais([[190, 1], [260, .5]], .09, .12); }
const sino = () => dispatchEvent(new CustomEvent("som:efeito", { detail: { nome: "sino" } }));

// x: { ambiente(): { cena, camera, lugar, rito }, avisar, aoMudar(): salva e atualiza a carteira, aoFechar(porGesto) }
export function montarOracao(caixa, s, x) {
  caixa.innerHTML = `<div class="or-olhos"></div><section class="or-carta" role="dialog" aria-label="Oração"><button type="button" class="or-fechar" title="Fechar (Esc)" aria-label="Fechar">×</button><div class="or-miolo"></div></section>`;
  const raiz = caixa.querySelector(".or-miolo"), olhos = caixa.querySelector(".or-olhos"), carta = caixa.querySelector(".or-carta");
  let A = null, maos = null, palmas = 0, rito = null, fase = "", pedido = null, alvo = "", dadas = [], passo = 0, segura = false, feito = 0, ocupado = false, volta = 0, base = null, papelNovo = false;
  const aberta = () => caixa.classList.contains("ver");
  const pecas = () => { const m = new Map(); for (const c of s.compras) if (!m.has(c.id)) m.set(c.id, { id: c.id, nome: c.nome, tipo: c.tipo }); return [...m.values()].sort((a, b) => (a.tipo === "camera" ? 0 : 1) - (b.tipo === "camera" ? 0 : 1) || a.nome.localeCompare(b.nome)); };
  const focar = () => (raiz.querySelector("[data-foco]") || raiz.querySelector("button:not(:disabled)"))?.focus({ preventScroll: true });

  // ---------- as telas ----------
  function desenhar() {
    raiz.replaceChildren(); carta.classList.toggle("so-gesto", fase === "gesto");
    ({ pedido: telaPedido, moeda: telaMoeda, gesto: telaGesto, feito: telaFeito })[fase]();
  }
  const cabeca = (titulo, sub) => { const h = el("h2", titulo); h.append(el("span", rito.jp)); raiz.append(h); if (sub) raiz.append(el("p", sub, "or-sub")); };
  function telaPedido() {
    const antes = valendo(s) || (s.prece?.desde > s.dia ? s.prece : null), l = pecas(), g = el("div", "", "or-pedidos");
    cabeca("O que você quer pedir?", "Um pedido por dia. É uma ajuda pequena, por três dias, e nada é garantido.");
    Object.entries(PEDIDOS).forEach(([id, p], i) => { const b = botao("", "pedido", { pedido: id }), sem = precisaDePeca(id) && !l.length; b.append(el("i", String(i + 1)), el("b", p.nome), el("small", sem ? "Você ainda não tem nenhuma peça." : p.txt)); b.disabled = sem; b.setAttribute("aria-pressed", id === pedido); if (id === pedido) b.dataset.foco = 1; g.append(b); });
    raiz.append(g);
    if (pedido && precisaDePeca(pedido)) { const r = el("label", "Qual peça? "), q = el("select"); for (const c of l) { const o = el("option", c.nome); o.value = c.id; o.selected = c.id === alvo; q.append(o); } alvo = q.value; q.addEventListener("change", () => { alvo = q.value; }); r.append(q); raiz.append(r); }
    if (antes) raiz.append(el("p", `Ainda vale o pedido “${PEDIDOS[antes.pedido].nome}”. Um novo toma o lugar dele.`, "or-nota"));
    const bs = el("div", "", "or-botoes"), b = botao("Ir para a oferta", "oferta", {}, "or-forte"); b.disabled = !pedido; bs.append(b); raiz.append(bs);
  }
  function telaMoeda() {
    const total = dadas.reduce((a, b) => a + b, 0), g = el("div", "", "or-moedas");
    cabeca("Jogue as suas moedas", "A moeda é uma oferta, e o valor não muda a ajuda. A de ¥5 é a tradicional: “go-en” também quer dizer laço, bom encontro.");
    MOEDAS.forEach((v, i) => { const b = botao("", "moeda", { valor: v }, "or-moeda m" + v); b.append(el("span", String(v))); b.disabled = s.dinheiro < v; b.setAttribute("aria-label", `Jogar uma moeda de ${v} ienes (tecla ${i + 1})`); g.append(b); });
    raiz.append(g, el("p", dadas.length ? `Você ofereceu ${iene(total)}. Carteira: ${iene(s.dinheiro)}.` : s.dinheiro < MOEDAS[0] ? "Você está sem moedas. Tudo bem: rezar sem oferta também vale." : `Carteira: ${iene(s.dinheiro)}.`, "or-nota"));
    const bs = el("div", "", "or-botoes"), b = botao("Rezar", "rezar", {}, "or-forte"); b.disabled = !dadas.length && s.dinheiro >= MOEDAS[0]; bs.append(botao("Mudar o pedido", "voltar"), b); raiz.append(bs);
  }
  // onde ficam as mãos em cada passo: no templo, juntas até o fim; no santuário, ao lado do corpo na reverência
  const poseDe = (p) => p === "maos" ? "juntas" : p === "palma" ? "prontas" : A.rito === "templo" ? "juntas" : "fora";
  function telaGesto() {
    const p = rito.passos[passo]; maos?.pose(poseDe(p), 520); const l = el("ol", "", "or-passos"); cabeca(PEDIDOS[pedido].nome, passo ? "" : rito.como);
    rito.passos.forEach((q, i) => { const li = el("li", NOME[q], i < passo ? "feito" : i === passo ? "agora" : ""); if (i === passo) li.setAttribute("aria-current", "step"); l.append(li); }); raiz.append(l);
    const b = botao(ACAO[p], "gesto", {}, "or-forte or-gesto"); b.append(el("kbd", "espaço")); b.dataset.foco = 1; if (p === "maos") b.append(el("em")); b.disabled = ocupado; raiz.append(b);
  }
  function telaFeito() {
    const p = s.prece, papel = PAPEIS[p.papel];
    if (papel) {
      cabeca("O seu papel da sorte"); const f = el("div", "", "or-papel" + (papelNovo ? " novo" : "")); f.append(el("b", papel.jp), el("strong", papel.nome), el("p", papel.txt)); raiz.append(f);
      if (papel.forca > 1) raiz.append(el("p", "O papel deixou o seu pedido um pouco mais forte.", "or-sub"));
    } else cabeca("Pedido feito");
    raiz.append(el("p", efeitoDe(p) + ".", "or-efeito"), el("p", prazoDe(s), "or-nota"));
    const bs = el("div", "", "or-botoes"); if (!papel && A.rito !== "templo") { const b = botao(`Tirar um omikuji, ${iene(OMIKUJI)}`, "papel"); b.disabled = !podeTirar(s); bs.append(b); } const f = botao("Voltar a andar", "sair", {}, "or-forte"); f.dataset.foco = 1; bs.append(f); raiz.append(bs);
    if (!papel) raiz.append(el("p", A.rito === "templo" ? `O papel da sorte (omikuji) se tira nos balcões com cortina de cinco cores, aqui no salão ou nas barracas do pátio, por ${iene(OMIKUJI)}. Um papel bom reforça o pedido.` : "O omikuji é o papel da sorte. Um papel bom reforça o pedido; nenhum papel tira nada dele.", "or-nota"));
  }

  // ---------- a moeda no ar ----------
  // a caixa pode estar girada (giro, como em rotation.y): p(lado, frente) vira ponto no mundo
  const naFrente = (c) => { const s = Math.sin(c.giro || 0), k = Math.cos(c.giro || 0); return { p: (a, b) => [c.x + a * k + b * s, c.z - a * s + b * k], de: ({ x, z }) => [(x - c.x) * k - (z - c.z) * s, (x - c.x) * s + (z - c.z) * k] }; };
  const voando = new Set();
  function lancar(valor) {
    const c = A.lugar.caixa, r = RAIO[valor] * 1.5, forma = new THREE.Shape().absarc(0, 0, r, 0, Math.PI * 2); if (FURO[valor]) forma.holes.push(new THREE.Path().absarc(0, 0, FURO[valor] * 1.5, 0, Math.PI * 2, true));
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(forma, { depth: .003, bevelEnabled: false, curveSegments: 20 }), new THREE.MeshStandardMaterial({ color: COR[valor], roughness: .3, metalness: .85, emissive: COR[valor], emissiveIntensity: .18 })); A.cena.add(m);
    const de = new THREE.Vector3(.14, -.2, -.42).applyQuaternion(A.camera.quaternion).add(A.camera.position), [cx, cz] = naFrente(c).p((Math.random() - .5) * c.w * .45, (Math.random() - .5) * c.d * .4), ate = new THREE.Vector3(cx, c.y, cz), t0 = performance.now(), dura = 850, cena = A.cena, g = [Math.random() * 6, 9 + Math.random() * 7]; voando.add(m);
    const voa = () => { const k = Math.min(1, (performance.now() - t0) / dura); m.position.lerpVectors(de, ate, k); m.position.y += Math.sin(k * Math.PI) * .42; m.rotation.set(g[0] + k * g[1], k * 4, 0); if (k < 1 && voando.has(m)) { requestAnimationFrame(voa); return; } if (voando.delete(m)) tinir(valor); cena.remove(m); m.geometry.dispose(); m.material.dispose(); };
    voa();
  }

  // ---------- o corpo: chegar perto da caixa, curvar-se e fechar os olhos ----------
  const _o = new THREE.Object3D();
  function aproximar(naCaixa = false) { // a câmera desliza até ficar de frente para a caixa; naCaixa: olha para baixo, para ver a moeda cair acima da carta
    const c = A.lugar.caixa, cam = A.camera, F = naFrente(c), [lado, frente] = F.de(cam.position), [x, z] = F.p(THREE.MathUtils.clamp(lado, -.7, .7), Math.max(frente, c.d / 2 + 1.1)), [mx, mz] = F.p(0, naCaixa ? 0 : -.8), de = cam.position.clone(), qd = cam.quaternion.clone(), y = A.lugar.chao(x, z) + 1.6, ate = new THREE.Vector3(x, y, z), t0 = performance.now(), vez = ++volta;
    _o.position.copy(ate); _o.up.set(0, 1, 0); const M = new THREE.Matrix4().lookAt(ate, new THREE.Vector3(mx, c.y + (naCaixa ? -.62 : .25), mz), _o.up); base = { q: new THREE.Quaternion().setFromRotationMatrix(M), y };
    const anda = () => { if (vez !== volta || !aberta()) return; const k = Math.min(1, (performance.now() - t0) / 700), e = k * k * (3 - 2 * k); cam.position.lerpVectors(de, ate, e); cam.quaternion.slerpQuaternions(qd, base.q, e); if (k < 1) requestAnimationFrame(anda); }; anda();
  }
  const _q = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0);
  const curvar = (v) => { A.camera.quaternion.copy(base.q).multiply(_q.setFromAxisAngle(X, -.62 * v)); A.camera.position.y = base.y - .24 * v; };
  function animar(ms, f) { return new Promise(ok => { const t0 = performance.now(), vez = ++volta; const anda = () => { if (vez !== volta || !aberta()) { ok(false); return; } const k = Math.min(1, (performance.now() - t0) / ms); f(k); k < 1 ? requestAnimationFrame(anda) : ok(true); }; anda(); }); }
  async function proximo() { passo++; if (passo < rito.passos.length) { desenhar(); focar(); return; } concluir(); }
  async function gesto() { // um toque: reverência ou palma
    const p = rito.passos[passo]; if (ocupado || p === "maos") return; ocupado = true; raiz.querySelector(".or-gesto").disabled = true;
    if (p === "palma") maos?.palma(() => tocar(palmas++ % 2 ? "palma-2" : "palma-1")); const foi = await animar(p === "palma" ? 640 : 1500, p === "palma" ? () => { } : (k) => curvar(Math.sin(k * Math.PI) ** .8)); ocupado = false; if (foi) proximo();
  }
  function segurar() {
    if (segura || ocupado || fase !== "gesto" || rito.passos[passo] !== "maos") return; segura = true; if (!feito && A.rito === "templo") sino();
    let antes = performance.now(); const vez = ++volta;
    const anda = () => {
      if (vez !== volta || !aberta() || fase !== "gesto") return; const agora = performance.now(); feito = Math.max(0, Math.min(1, feito + (segura ? 1 : -1.4) * Math.min(100, agora - antes) / MAOS)); antes = agora;
      olhos.style.opacity = Math.min(1, feito * 3) * .5; curvar(Math.min(1, feito * 4) * .22); raiz.querySelector(".or-gesto")?.style.setProperty("--p", feito);
      if (feito >= 1) { segura = false; feito = 0; olhos.style.opacity = 0; curvar(0); proximo(); return; } if (segura || feito > 0) requestAnimationFrame(anda);
    }; anda();
  }
  function concluir() { rezar(s, pedido, pecas().find(c => c.id === alvo), A.rito); x.aoMudar(); fase = "feito"; papelNovo = false; maos?.pose("fora", 700); desenhar(); focar(); }

  // ---------- entradas ----------
  function agir(d) {
    if (d.acao === "pedido") { pedido = d.pedido; desenhar(); focar(); }
    else if (d.acao === "oferta" && pedido) { fase = "moeda"; desenhar(); aproximar(true); focar(); }
    else if (d.acao === "voltar") { fase = "pedido"; desenhar(); aproximar(); focar(); }
    else if (d.acao === "moeda") { const v = +d.valor; if (!ofertar(s, v)) return; dadas.push(v); x.aoMudar(); lancar(v); desenhar(); raiz.querySelector(`[data-valor="${v}"]:not(:disabled)`)?.focus({ preventScroll: true }); }
    else if (d.acao === "rezar") { fase = "gesto"; passo = 0; feito = 0; desenhar(); aproximar(); focar(); }
    else if (d.acao === "gesto") gesto();
    else if (d.acao === "papel" && tirarPapel(s)) { papelNovo = true; x.aoMudar(); desenhar(); papelNovo = false; focar(); }
    else if (d.acao === "sair") fechar();
  }
  raiz.addEventListener("click", e => { const b = e.target.closest("button"); if (b && !b.disabled) agir(b.dataset); });
  raiz.addEventListener("pointerdown", e => { if (e.target.closest(".or-gesto")) segurar(); }); addEventListener("pointerup", () => { segura = false; }); addEventListener("pointercancel", () => { segura = false; }); addEventListener("blur", () => { segura = false; });
  caixa.querySelector(".or-fechar").addEventListener("click", () => fechar());
  addEventListener("keyup", e => { if (e.code === "Space" || e.code === "Enter") { segura = false; if (aberta() && fase === "gesto") e.preventDefault(); } }); // o espaço não clica no botão ao soltar
  function tecla(e) {
    if (e.code === "Escape") { if (!e.repeat) fechar(false); return; }
    const n = /^(?:Digit|Numpad)([1-9])$/.exec(e.code);
    if (fase === "gesto") { if (e.code === "Space" || e.code === "Enter") { e.preventDefault(); if (!e.repeat) rito.passos[passo] === "maos" ? segurar() : gesto(); } return; }
    if (n && !e.repeat) (fase === "pedido" ? raiz.querySelectorAll("[data-pedido]") : raiz.querySelectorAll("[data-valor]"))[n[1] - 1]?.click();
  }
  function abrir() {
    A = x.ambiente(); rito = RITOS[A.rito]; pedido = null; dadas = []; passo = feito = 0; segura = ocupado = false; fase = rezouHoje(s) ? "feito" : "pedido"; olhos.style.opacity = 0; maos = criarMaos(A.cena, A.camera);
    caixa.classList.add("ver"); desenhar(); aproximar(); focar();
  }
  function fechar(porGesto = true) { if (!aberta()) return; caixa.classList.remove("ver"); volta++; segura = false; voando.clear(); maos?.fechar(); maos = null; if (base) { A.camera.quaternion.copy(base.q); A.camera.position.y = base.y; } base = null; x.aoFechar?.(porGesto); }
  return { abrir, fechar, aberta, tecla };
}
