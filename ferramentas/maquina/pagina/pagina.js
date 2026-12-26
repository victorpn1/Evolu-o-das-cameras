import * as THREE from "three";
import { OrbitControls } from "./vendor/OrbitControls.js";
import { RoomEnvironment } from "./vendor/RoomEnvironment.js";
import { montarAtual } from "./atual.js";
import { carregarProcedural } from "./procedural.js";
import { PESO } from "./peso.js";
const $ = (i) => document.getElementById(i), palco = $("palco");
const r = new THREE.WebGLRenderer({ canvas: $("tela"), antialias: true, preserveDrawingBuffer: true });
r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.toneMapping = THREE.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.setScissorTest(true); r.info.autoReset = false;
const cena = new THREE.Scene(); cena.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), .04).texture;
const chao = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ roughness: .85 })), parede = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), new THREE.MeshStandardMaterial({ roughness: .9 }));
chao.rotation.x = -Math.PI / 2; parede.position.set(0, 3, -.42); chao.receiveShadow = parede.receiveShadow = true; cena.add(chao, parede);
const ceu = new THREE.HemisphereLight(0xffffff, 0x807868, 1), sol = new THREE.DirectionalLight(0xffffff, 1); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.0003; sol.shadow.normalBias = .012; sol.shadow.radius = 4; Object.assign(sol.shadow.camera, { left: -2, right: 2, top: 2.4, bottom: -1.6, near: .5, far: 9 }); sol.position.set(-2.2, 3.6, 3.4); sol.target.position.set(0, .7, 0); cena.add(ceu, sol, sol.target);
const clarao = new THREE.PointLight(0xe6f1ff, 1, 5, 2); clarao.position.set(0, 1.25, 1.15); cena.add(clarao);       // o que a vitrine joga na calçada: igual nas duas
const cam = new THREE.PerspectiveCamera(32, 1, .05, 40), ctl = new OrbitControls(cam, $("tela")); Object.assign(ctl, { minDistance: .28, maxDistance: 6, maxPolarAngle: 1.62, enablePan: true });
const HORAS = { Noite: () => { cena.environmentIntensity = .16; cena.background = new THREE.Color(0x141b2c); chao.material.color.set(0x5a5c62); parede.material.color.set(0x59606c); ceu.color.set(0x8fa6d8); ceu.intensity = .35; sol.color.set(0xffd2a0); sol.intensity = .8; clarao.intensity = 1.1; },
  Dia: () => { cena.environmentIntensity = .6; cena.background = new THREE.Color(0xb9d3e8); chao.material.color.set(0xa6a49e); parede.material.color.set(0xc9c2b4); ceu.color.set(0xdfeaff); ceu.intensity = .9; sol.color.set(0xfff1dc); sol.intensity = 3; clarao.intensity = .25; } };
// câmera e alvo de cada vista, em metros; o centro da máquina no chão é a origem
const VISTAS = { Inteira: [[1.5, 1.4, 4], [0, .92, 0]], Vitrine: [[-.42, 1.42, 1.62], [-.08, 1.25, .3]], Painel: [[.62, .82, 1.12], [.28, .64, .35]], Gaveta: [[-.42, .62, 1.12], [-.1, .27, .33]], Lateral: [[2.3, .75, 1.35], [.42, .5, .0]] };
const lados = [null, null], cache = [{}, {}]; let malha = false, marca = 0, vista = "Inteira", hora = "Noite", pedido = 0;
const emPe = () => palco.clientHeight > palco.clientWidth;
function desenhar() {
  pedido = 0; const w = palco.clientWidth, h = palco.clientHeight; if (r.domElement.width !== Math.floor(w * r.getPixelRatio()) || r.domElement.height !== Math.floor(h * r.getPixelRatio())) r.setSize(w, h, false);
  const v = emPe(), pw = v ? w : w / 2, ph = v ? h / 2 : h; cam.aspect = pw / ph; cam.updateProjectionMatrix();
  for (const i of [0, 1]) { const x = v ? 0 : i * pw, y = v ? (1 - i) * ph : 0; lados.forEach((g, j) => { if (g) g.visible = i === j; }); r.setViewport(x, y, pw, ph); r.setScissor(x, y, pw, ph); r.shadowMap.needsUpdate = true; r.info.reset(); r.render(cena, cam); }
}
const pedir = () => { pedido ||= requestAnimationFrame(desenhar); };
ctl.addEventListener("change", pedir); new ResizeObserver(pedir).observe(palco);
const contar = (g) => { let t = 0, l = 0; g.traverse(o => { if (o.isMesh) { l++; t += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3; } }); return [t, l]; };
const num = (n) => Math.round(n).toLocaleString("pt-BR"), kb = (b) => b > 1e6 ? (b / 1e6).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " MB" : num(b / 1e3) + " KB";
function tabela(a, b) {
  $("t1").textContent = `${num(a[0])} triângulos, ${kb(PESO.codigo)}`; $("t2").textContent = `${num(b[0])} triângulos, ${kb(PESO.procedural[marca])}`;
  const L = [["Forma", "Caixas de quina viva; os detalhes são pintados.", "Chapa cortada, quinas arredondadas, garrafas com gomos e tampa, parafusos, dobradiças e respiros."], ["Luz da vitrine", "Pintada: tudo brilha por igual.", "Calculada: sai das barras de luz, bate nas garrafas e escurece no fundo."], ["Uso", "Sempre nova.", "Escorridos, sujeira nos cantos e ferrugem embaixo, por regras."],
    ["Download", kb(PESO.codigo), kb(PESO.procedural[marca])], ["Triângulos", num(a[0]), num(b[0])], ["Partes desenhadas", num(a[1]), num(b[1])], ["Mudar algo", "Edita o código e recarrega.", "Edita a receita e grava de novo: uns " + PESO.minutos + " minutos por marca."]];
  $("linhas").replaceChildren(...L.map(l => { const tr = document.createElement("tr"); l.forEach((t, i) => { const c = document.createElement(i ? "td" : "th"); c.textContent = t; tr.append(c); }); return tr; }));
}
const vestirMalha = () => lados.forEach(g => g?.traverse(o => { if (o.isMesh) o.material.wireframe = malha; }));
async function trocar(n) {
  marca = n; $("espera").textContent = cache[1][n] ? "" : "Carregando o modelo…";
  cache[0][n] ??= (g => { g.position.set(-.495, 0, -.35); return g; })(montarAtual(n));
  try { cache[1][n] ??= carregarProcedural(n).then(g => { g.position.set(-.495, 0, -.35); return g; }); const g = await cache[1][n]; if (marca !== n) return;
    lados.forEach(o => o && cena.remove(o)); lados[0] = cache[0][n]; lados[1] = g; cena.add(...lados); vestirMalha(); tabela(contar(lados[0]), contar(lados[1])); $("espera").textContent = ""; pedir(); document.body.dataset.pronto = n; }
  catch (e) { console.error(e); delete cache[1][n]; $("espera").textContent = "O modelo procedural não carregou. Recarregue a página."; }
}
function olhar(n) { vista = n; const [p, a] = VISTAS[n]; cam.position.set(...p); ctl.target.set(...a); if (n === "Inteira") { const w = palco.clientWidth, h = palco.clientHeight, asp = emPe() ? w / (h / 2) : w / 2 / h; if (asp < .72) cam.position.sub(ctl.target).multiplyScalar(.72 / asp).add(ctl.target); } ctl.update(); pedir(); }
const grupo = (id, nomes, atual, fn) => nomes.forEach(n => { const b = document.createElement("button"); b.textContent = n; b.id = id + "-" + nomes.indexOf(n); b.setAttribute("aria-pressed", n === atual); b.onclick = () => { $(id).querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); fn(n); }; $(id).append(b); });
grupo("vistas", Object.keys(VISTAS), vista, olhar); grupo("horas", Object.keys(HORAS), hora, n => { HORAS[n](); pedir(); }); const MARCAS = ["Azul", "Vermelha"]; grupo("marcas", MARCAS, "Azul", n => trocar(MARCAS.indexOf(n)));
$("malha").onclick = (e) => { malha = !malha; e.target.setAttribute("aria-pressed", malha); vestirMalha(); pedir(); };
HORAS[hora](); olhar(vista); trocar(0);
