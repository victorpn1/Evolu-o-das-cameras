import * as THREE from "three";
import { OrbitControls } from "./vendor/OrbitControls.js";
import { RoomEnvironment } from "./vendor/RoomEnvironment.js";
import { GLTFLoader } from "./vendor/GLTFLoader.js";
import { MeshoptDecoder } from "./vendor/meshopt_decoder.module.js";
import { desgasteDe, gastar, mudar } from "./desgaste.js";
import { NOTAS, defeitoDe } from "./achados.js";
import { PESO } from "./peso.js";
const $ = (i) => document.getElementById(i), palco = $("palco"), LARG = .15;
const r = new THREE.WebGLRenderer({ canvas: $("tela"), antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.setScissorTest(true);
const cena = new THREE.Scene(); cena.background = new THREE.Color(0xb9ae97); cena.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), .04).texture; cena.environmentIntensity = .62;
const mesa = new THREE.Mesh(new THREE.CircleGeometry(1.4, 48), new THREE.MeshStandardMaterial({ color: 0xa89a7c, roughness: .95 })); mesa.rotation.x = -Math.PI / 2; mesa.receiveShadow = true; cena.add(mesa); cena.fog = new THREE.Fog(0xb9ae97, .7, 1.5);
const sol = new THREE.DirectionalLight(0xfff0d8, 2.6); sol.position.set(-.3, .55, .42); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -.16, right: .16, top: .16, bottom: -.16, near: .1, far: 1.4 }); sol.shadow.bias = -.0004; sol.shadow.normalBias = .0006; sol.shadow.radius = 5; const contra = new THREE.DirectionalLight(0xcfe0ff, .9); contra.position.set(.5, .3, -.3); cena.add(sol, contra);
const cam = new THREE.PerspectiveCamera(28, 1, .01, 6), ctl = new OrbitControls(cam, $("tela")); Object.assign(ctl, { minDistance: .06, maxDistance: .8 });
const VISTAS = { Inteira: [[.105, .125, .30], [0, .045, .005]], Quinas: [[.13, .125, .13], [.045, .066, -.015]], Lente: [[.02, .055, .15], [.005, .034, .04]], "Por cima": [[.02, .27, .07], [0, .07, -.02]], Costas: [[-.12, .1, -.24], [0, .046, -.01]] };
const CASOS = [["A", []], ["B", []], ["C", []], ["J", ["fungo", "couro"]]]; let numeros = [101, 102, 103, 104], hoje = false, pedido = 0; const pecas = [], INTEIRO = { latao: 0, risco: 0, sujo: 0, po: 0, mao: 0, mancha: 0, couro: 0, fungo: 0, nevoa: 0, semente: [1, 1, 1] };
function desenhar() { pedido = 0; const w = palco.clientWidth, h = palco.clientHeight, p = r.getPixelRatio(); if (r.domElement.width !== Math.floor(w * p) || r.domElement.height !== Math.floor(h * p)) r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  for (let i = 0; i < 4; i++) { const x = i % 2 * w / 2, y = i < 2 ? h / 2 : 0; pecas.forEach((g, j) => g.visible = i === j); r.setViewport(x, y, w / 2, h / 2); r.setScissor(x + (i % 2), y + (i < 2 ? 1 : 0), w / 2, h / 2); r.render(cena, cam); } }
const pedir = () => { pedido ||= requestAnimationFrame(desenhar); }; ctl.addEventListener("change", pedir); new ResizeObserver(pedir).observe(palco);
function vestir() { pecas.forEach((g, i) => { const [nota, ds] = CASOS[i]; mudar(g, hoje ? INTEIRO : desgasteDe({ nota, defeitos: ds.map(d => defeitoDe("filme", d)) }, numeros[i])); }); pedir(); }
CASOS.forEach(([n], i) => { const b = document.createElement("b"); b.textContent = NOTAS[n].jp; $("n" + i).append(b, n === "J" ? "Junk" : NOTAS[n].pt); });
function olhar(n) { const [p, a] = VISTAS[n]; cam.position.set(...p); ctl.target.set(...a); if (n === "Inteira" || n === "Costas") { const asp = palco.clientWidth / palco.clientHeight; if (asp < 1.6) cam.position.sub(ctl.target).multiplyScalar(1.6 / asp).add(ctl.target); } ctl.update(); pedir(); }
Object.keys(VISTAS).forEach((n, i) => { const b = document.createElement("button"); b.id = "vistas-" + i; b.textContent = n; b.setAttribute("aria-pressed", !i); b.onclick = () => { $("vistas").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); olhar(n); }; $("vistas").append(b); });
$("outras").onclick = () => { numeros = numeros.map(() => 1 + Math.random() * 1e6 | 0); hoje = false; $("hoje").setAttribute("aria-pressed", false); vestir(); };
$("hoje").onclick = () => { hoje = !hoje; $("hoje").setAttribute("aria-pressed", hoje); vestir(); };
$("peso").textContent = `Custa ${Math.round(PESO / 1000)} KB a mais de download para a F-1, e uma parte disso serve para todas.`;
olhar("Inteira");
// quem: arquivo, materiais do mapa de uso, vidro da frente e zonas (só no Meshy, que entrega a câmera num material só)
const CAMERAS = { "Canon F-1, da comunidade": { arq: "f1", mapas: ["Holder2", "Lens1", "Props3", "Props4", "Base_Camera1"], vidro: { x: .030, y: -.0914, r: .052 } },
  "Canon New F-1, do Meshy": { arq: "nf1", mapas: ["tudo"], vidro: { x: 0, y: 0, r: 1 }, zonas: [[-.51, -.29, -.158, .002], [.232, -.29, .51, .002], [-.51, -.29, .51, .002], [.052, -.12, .186, .1]] } };
const tx = (n, rep) => new THREE.TextureLoader().loadAsync(`./modelo/${n}.webp`).then(t => { t.flipY = false; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }), marcas = tx("marcas", 1), prontas = {}; let atual = "";
async function montar({ arq, mapas, vidro, zonas }) {
  const [glb, ms, ...m] = await Promise.all([fetch(`./modelo/${arq}.bin`).then(x => { if (!x.ok) throw Error(x.status); return x.arrayBuffer(); }), marcas, ...mapas.map(n => tx(`${arq}-${n}`))]), porNome = Object.fromEntries(mapas.map((n, i) => [n, m[i]]));
  const base = (await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(glb, "")).scene, cx = new THREE.Box3().setFromObject(base), t = cx.getSize(new THREE.Vector3()), c = cx.getCenter(new THREE.Vector3()), k = LARG / Math.max(t.x, t.y, t.z), giro = new THREE.Group(); base.position.set(-c.x, -cx.min.y, -c.z); giro.add(base); giro.scale.setScalar(k);
  return CASOS.map(() => { const g = new THREE.Group(); g.add(giro.clone()); g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; for (const q of ["map", "normalMap", "roughnessMap"]) if (o.material[q]) o.material[q].anisotropy = 8; } }); gastar(g, porNome, ms, vidro, INTEIRO, zonas); return g; });
}
async function trocar(n) {
  atual = n; $("espera").textContent = "Carregando as câmeras…"; delete document.body.dataset.pronto;
  try { const l = await (prontas[n] ??= montar(CAMERAS[n])); if (atual !== n) return; cena.remove(...pecas); pecas.splice(0, 9, ...l); cena.add(...l); vestir(); $("espera").textContent = ""; document.body.dataset.pronto = 1; }
  catch (e) { console.error(e); delete prontas[n]; $("espera").textContent = "As câmeras não carregaram. Recarregue a página."; }
}
Object.keys(CAMERAS).forEach((n, i) => { const b = document.createElement("button"); b.id = "cameras-" + i; b.textContent = n; b.setAttribute("aria-pressed", !i); b.onclick = () => { $("cameras").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); trocar(n); }; $("cameras").append(b); });
trocar(Object.keys(CAMERAS)[0]);
