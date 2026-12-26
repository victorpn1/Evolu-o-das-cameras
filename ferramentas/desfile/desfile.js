// Desfile: põe as pessoas do jogo lado a lado, na mesma luz do jogo, para conferir roupa, rosto e juntas sem abrir um passeio.
// window.foto({ itens: [{ tipo, x, z?, giro?, nivel?, gesto?, passo?, cores?, op? }], olho, alvo, fov, w, h }) devolve a imagem e o peso de cada um. tipo: um de TIPOS, "mori" ou "tanaka".
import * as THREE from "three";
import { RoomEnvironment } from "../../jogo/vendor/addons/environments/RoomEnvironment.js";
import { criarVendedor } from "../../jogo/vendedor.js";
import { TIPOS, vestir, lote, colorir, mudou } from "../../jogo/corpos.js";
import { PESSOAS } from "../../jogo/pedidos.js";
import { gerador } from "../../jogo/estoque.js";

const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); document.body.append(R.domElement);
R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
const env = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture, TECNICO = { visual: "tecnico", cores: { camisa: 0x6f8f86, gola: 0x54716a, avental: 0x4a4038, calca: 0x39424e, sapato: 0x2a2624, cabelo: 0x2b2624, pele: 0xc98d68, rosado: 0xbf7058, oculos: 0x9a9a98 }, avental: ["修理", "TANAKA"] };
const conta = (o) => { let t = 0; o.traverse((m) => { if (m.isMesh && m.visible) t += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3; }); return Math.round(t); };

window.foto = ({ itens, olho = [0, 1.1, 6], alvo = [0, .9, 0], fov = 24, w = 1200, h = 800, fundo = 0xece4d6 }) => {
  const cena = new THREE.Scene(); cena.background = new THREE.Color(fundo); cena.environment = env; cena.environmentIntensity = .45; cena.add(new THREE.HemisphereLight(0xf4f7ff, 0x8a7a68, 1.15));
  const sol = new THREE.DirectionalLight(0xfff0dc, 2.1); sol.position.set(-2.4, 4.2, 4); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -4, right: 4, top: 3, bottom: -3 }); sol.shadow.bias = -.0006; sol.shadow.normalBias = .012; cena.add(sol);
  const chao = new THREE.Mesh(new THREE.CircleGeometry(40, 48).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: .22 })); chao.receiveShadow = true; cena.add(chao);
  const cam = new THREE.PerspectiveCamera(fov, w / h, .1, 60); cam.position.set(...olho); cam.lookAt(...alvo); const pesos = [];
  itens.forEach((I, i) => {
    const t0 = performance.now(), x = I.x ?? 0, z = I.z ?? 0; let o;
    if (I.tipo === "mori" || I.tipo === "tanaka") { const v = criarVendedor({ cena, lugar: { x, z }, giro: I.giro ?? 0, ...(I.tipo === "tanaka" ? TECNICO : {}) }); o = v.no; if (I.gesto) v.gesto(I.gesto); for (let k = 0; k < 40; k++) v.andar(.03, I.fala ? { position: new THREE.Vector3(x, 1.45, z + 2) } : cam); }
    else { const q = PESSOAS[I.tipo], tipo = TIPOS[I.tipo] ? I.tipo : q.tipo, T = TIPOS[tipo], G = I.gesto || [0, 0, 0, 0, 0, 0, 0, 0], f = I.passo, mole = T.op.quimono ? .9 : .08, m = (T.alt || 1);
      o = lote({ ...T.op, ...I.op }, I.nivel ?? 0, 1); o.setMatrixAt(0, new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), I.giro ?? 0), new THREE.Vector3(m, m, m)));
      const a = o.geometry.attributes; colorir(a, 0, { ...vestir(tipo, gerador(I.semente ?? 7 + i)), ...q?.cores, ...I.cores }); a.ia.setXYZW(0, f == null ? 0 : Math.sin(f), f == null ? 0 : Math.cos(f), I.yaw || 0, G[7]); a.ib.setXYZW(0, G[0], G[1], Math.max(G[2] + .08, mole), Math.max(G[3] + .08, mole)); a.ic.setXYZ(0, G[4], G[5], G[6]); mudou(o); cena.add(o); }
    pesos.push([I.tipo, conta(o), Math.round(performance.now() - t0)]);
  });
  R.setSize(w, h, false); R.render(cena, cam); return { png: R.domElement.toDataURL("image/png"), pesos };
};
window.pronto = true;
