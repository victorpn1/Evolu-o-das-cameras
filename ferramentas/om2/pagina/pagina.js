import * as THREE from "three";
import { OrbitControls } from "./vendor/OrbitControls.js";
import { RoomEnvironment } from "./vendor/RoomEnvironment.js";
import { GLTFLoader } from "./vendor/GLTFLoader.js";
import { MeshoptDecoder } from "./vendor/meshopt_decoder.module.js";
const $ = (i) => document.getElementById(i), palco = $("palco");
const r = new THREE.WebGLRenderer({ canvas: $("tela"), antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
const cena = new THREE.Scene(); cena.background = new THREE.Color(0xa1967f); cena.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), .03).texture; cena.environmentIntensity = .8; cena.fog = new THREE.Fog(0xa1967f, .8, 1.6);
const mesa = new THREE.Mesh(new THREE.CircleGeometry(1.6, 48), new THREE.MeshStandardMaterial({ color: 0x86795f, roughness: .95 })); mesa.rotation.x = -Math.PI / 2; mesa.receiveShadow = true; cena.add(mesa);
const sol = new THREE.DirectionalLight(0xfff0d8, 2.4); sol.position.set(-.3, .55, .42); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -.13, right: .13, top: .13, bottom: -.13, near: .3, far: 1.2 }); sol.shadow.bias = -.0003; sol.shadow.normalBias = .0004; sol.shadow.radius = 5; const contra = new THREE.DirectionalLight(0xcfe0ff, 1); contra.position.set(.5, .3, -.3); cena.add(sol, contra);
const cam = new THREE.PerspectiveCamera(26, 1, .005, 6), ctl = new OrbitControls(cam, $("tela")); Object.assign(ctl, { minDistance: .05, maxDistance: .9 });
const VISTAS = { Inteira: [[.12, .13, .33], [.002, .04, .02]], Discos: [[-.06, .17, -.13], [-.018, .064, .012]], Lente: [[-.05, .1, .2], [.004, .035, .055]], "Por cima": [[.004, .33, -.09], [.002, .05, .025]], Costas: [[-.13, .1, -.28], [0, .042, .01]], Base: [[.06, -.2, .2], [0, .02, .02]] };
let pedido = 0, camera3d; const mats = {};
function desenhar() { pedido = 0; const w = palco.clientWidth, h = palco.clientHeight, p = r.getPixelRatio(); if (r.domElement.width !== Math.floor(w * p) || r.domElement.height !== Math.floor(h * p)) r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); mesa.visible = cam.position.y > 0; r.render(cena, cam); }
const pedir = () => { pedido ||= requestAnimationFrame(desenhar); }; ctl.addEventListener("change", pedir); new ResizeObserver(pedir).observe(palco);
function olhar(n) { const [p, a] = VISTAS[n], asp = palco.clientWidth / palco.clientHeight; cam.position.set(...p); ctl.target.set(...a); if (asp < 1.5) cam.position.sub(ctl.target).multiplyScalar(Math.min(1.9, 1.5 / asp)).add(ctl.target); ctl.update(); pedir(); }
// só o que muda entre as duas versões: chapas, discos e a cor das gravações
const CORES = { Prateada: { corpo: [0xd3d4d6, .34, 1], disco: [0xcfd0d2, .27, 1], gravado: [0x101012, .5, 0] }, Preta: { corpo: [0x0c0c0d, .3, 0], disco: [0x0e0e0f, .3, 0], gravado: [0xeeeeea, .5, 0] } };
function pintar(n) { for (const [k, [c, q, m]] of Object.entries(CORES[n])) if (mats[k]) { mats[k].color.set(c); mats[k].roughness = q; mats[k].metalness = m; } pedir(); }
function opcoes(id, nomes, fazer) { nomes.forEach((n, i) => { const b = document.createElement("button"); b.id = `${id}-${i}`; b.textContent = n; b.setAttribute("aria-pressed", !i); b.onclick = () => { $(id).querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); fazer(n); }; $(id).append(b); }); }
opcoes("vistas", Object.keys(VISTAS), olhar); opcoes("cores", Object.keys(CORES), pintar); olhar("Inteira");
const liga = (id, f) => { $(id).onclick = () => { const v = $(id).getAttribute("aria-pressed") !== "true"; $(id).setAttribute("aria-pressed", v); f(v); pedir(); }; };
liga("sapata", v => { const s = camera3d?.getObjectByName("sapata"); if (s) s.visible = v; }); liga("malha", v => { for (const m of Object.values(mats)) m.wireframe = v; });
try {
  const resp = await fetch("./modelo/om2.bin"); if (!resp.ok) throw Error(resp.status); const buf = await resp.arrayBuffer();
  camera3d = (await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(buf, "")).scene; let tri = 0;
  camera3d.traverse(o => { if (!o.isMesh) return; tri += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3; const m = o.material; (mats[m.name] = m); o.castShadow = m.name !== "vidro"; o.receiveShadow = true; if (m.normalMap) m.normalMap.anisotropy = 8; });
  // o revestimento da lente: reflexo arroxeado, com âmbar no fundo
  if (mats.vidro) Object.assign(mats.vidro, { transparent: true, opacity: .16, depthWrite: false, envMapIntensity: 1.6 }); if (mats.elemento) Object.assign(mats.elemento, { envMapIntensity: .55 });
  for (const m of Object.values(mats)) { m.polygonOffset = ["gravado", "tinta", "branco", "vermelho", "azul", "laranja", "verde", "amarelo"].includes(m.name); m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -2; }
  camera3d.getObjectByName("sapata").visible = false; cena.add(camera3d); pedir(); $("espera").textContent = ""; document.body.dataset.pronto = 1;
  $("peso").textContent = `${Math.round(buf.byteLength / 1000)} KB de download e ${Math.round(tri / 1000)} mil triângulos, já com a sapata de flash. O modelo entra no jogo do mesmo jeito que os outros.`;
} catch (e) { console.error(e); $("espera").textContent = "A câmera não carregou. Recarregue a página."; }
