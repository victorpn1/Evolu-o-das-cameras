// Os carros da rua: modelos prontos (modelos/rua, origem em CREDITOS.md) sorteados a cada volta. Quase sempre passa carro
// do dia a dia; de vez em quando, um esportivo japonês. O trajeto fica em shibuya.js: aqui só se monta o carro e se troca
// o modelo enquanto ele está fora da vista. Cada arquivo só é baixado quando o carro vai aparecer.
import * as THREE from "three";
import { GLTFLoader } from "./vendor/addons/loaders/GLTFLoader.js";
import { rodar } from "./rodas.js";
import { MeshoptDecoder } from "./vendor/addons/libs/meshopt_decoder.module.js";

// peso: quantas vezes aparece em relação aos outros; faróis e lanternas: [altura, distância do meio]; teto: cor do luminoso
const COMUNS = {
  "taxi": { peso: 5, farol: [.77, .49], lanterna: [.74, .57], teto: "taxi" },
  "kei-caminhao": { peso: 3, farol: [.88, .47], lanterna: [.62, .55] },
  "kei-van": { peso: 3, farol: [.83, .48], lanterna: [.66, .56] },
  "hibrido": { peso: 4, farol: [.68, .47], lanterna: [.67, .57] },
  "seda-preto": { peso: 3, farol: [.73, .53], lanterna: [.9, .59] },
  "perua": { peso: 2, farol: [.7, .56], lanterna: [.73, .6] },
  "hatch": { peso: 2, farol: [.64, .47], lanterna: [.73, .52] },
  "viatura": { peso: 1, farol: [.65, .51], lanterna: [.71, .6], teto: "viatura" },
};
const JDM = {
  "tsubame": { peso: 3, farol: [.61, .57], lanterna: [.8, .41] },
  "arashi": { peso: 3, farol: [.64, .57], lanterna: [.77, .65] },
  "gt-asa": { peso: 3, farol: [.65, .46], lanterna: [.8, .51] },
  "gt-90": { peso: 3, farol: [.6, .54], lanterna: [.77, .52] },
  "farol-escamoteavel": { peso: 3, farol: [.72, .44], lanterna: [.74, .54] },
  "rali": { peso: 3, farol: [.67, .49], lanterna: [.75, .57] },
  "drift": { peso: 2, farol: [.62, .52], lanterna: [.72, .55] },
  "cupe-70": { peso: 2, farol: [.64, .52], lanterna: [.73, .44] },
};
export const CHANCE_JDM = .14; // mais ou menos um a cada sete carros
export const CARROS = { ...COMUNS, ...JDM };

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), cache = new Map();
export const abrir = (nome) => { if (!cache.has(nome)) cache.set(nome, loader.loadAsync(new URL(`./modelos/rua/${nome}.glb`, import.meta.url).href).then(g => g.scene, () => { cache.delete(nome); return null; })); return cache.get(nome); };

const naRua = new Set(); // modelos rodando ou já escolhidos: não passam dois iguais ao mesmo tempo
export function sortear(sorte = Math.random) {
  const livres = (l) => Object.entries(l).filter(([n]) => !naRua.has(n)), raros = sorte() < CHANCE_JDM ? livres(JDM) : [], grupo = raros.length ? raros : livres(COMUNS); let r = sorte() * grupo.reduce((s, [, c]) => s + c.peso, 0);
  return (grupo.find(([, c]) => (r -= c.peso) < 0) || grupo[0] || ["taxi"])[0];
}

// Um carro da rua: { g, trocar() }. g tem a frente em +x, as rodas no chão em y = 0 e o centro na origem.
export function novoCarro({ fora, texHalo }) {
  const g = new THREE.Group(), lata = new THREE.Group(), brilho = (cor, opacity) => new THREE.MeshBasicMaterial({ map: texHalo, color: new THREE.Color(...cor), transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false });
  const noChao = (w, h, m, x, y) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.rotation.x = -Math.PI / 2; o.position.set(x, y, 0); g.add(o); return o; };
  const clarao = noChao(6, 3, brilho([1, .94, .81], .3), 4.6, .012);
  noChao(5, 2.3, new THREE.MeshBasicMaterial({ map: texHalo, color: 0x000000, transparent: true, opacity: .75, depthWrite: false }), 0, .008);
  const par = (m, t) => [-1, 1].map(s => { const o = new THREE.Sprite(m); o.scale.setScalar(t); o.userData.s = s; g.add(o); return o; });
  const luz = (cor) => new THREE.SpriteMaterial({ map: texHalo, color: new THREE.Color(...cor), blending: THREE.AdditiveBlending, depthWrite: false }), branca = luz([2.6, 2.45, 2.05]), vermelha = luz([2.4, .12, .06]), farois = par(branca, .62), miolos = par(branca, .26), lanternas = par(vermelha, .46);
  const luminoso = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial()); luminoso.visible = false; g.add(luminoso);
  g.add(lata); g.userData.comprimento = 4.5; g.visible = false; fora.add(g);

  const raio = new THREE.Raycaster(), caixa = new THREE.Box3(), v = new THREE.Vector3();
  function vestir(nome, modelo) {
    const c = CARROS[nome], o = modelo.clone(); lata.clear(); o.rotation.y = 0; o.position.set(0, 0, 0); o.updateMatrixWorld(true); // mede com a frente em +z, fora da cena
    const b = caixa.setFromObject(o), meio = (b.max.z - b.min.z) / 2, topo = b.max.y;
    // encosta cada luz na lataria: um raio de frente (ou de trás) acha onde ela está
    const encosta = (luzes, [y, z], s, folga) => { for (const l of luzes) { raio.set(v.set(l.userData.s * z, y, s * (meio + 1)), new THREE.Vector3(0, 0, -s)); const p = raio.intersectObject(o)[0]?.point.z ?? s * meio; l.position.set(p + s * folga, y, -l.userData.s * z); } };
    encosta(farois, c.farol, 1, .07); encosta(miolos, c.farol, 1, .05); encosta(lanternas, c.lanterna, -1, .05);
    luminoso.visible = !!c.teto;
    if (c.teto) { // a peça do teto acende: as pontas mais altas do modelo dizem onde ela está
      const t = new THREE.Box3(); o.traverse(m => { if (m.isMesh) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).y > topo - .06) t.expandByPoint(v); } });
      t.getSize(v); luminoso.scale.set(v.z + .015, .07, v.x + .015); t.getCenter(v); luminoso.position.set(v.z, topo - .03, -v.x); luminoso.material.color.setRGB(...(c.teto === "taxi" ? [1.9, 1.5, .5] : [1.7, .08, .06]));
    }
    o.traverse(m => { if (m.isMesh) m.receiveShadow = true; }); rodar(o); o.rotation.y = Math.PI / 2; lata.add(o);
    clarao.position.x = meio + 2.4; g.userData.comprimento = meio * 2; g.userData.modelo = nome;
  }
  let atual = null, proximo = null;
  function escolher() { const n = sortear(), p = proximo = { nome: n, modelo: null, falhou: false }; naRua.add(n); abrir(n).then(m => { if (m) p.modelo = m; else p.falhou = true; if (m && !atual) trocar(); }); }
  // Chame com o carro fora da vista. Se o próximo ainda não chegou, este dá mais uma volta com o mesmo modelo.
  function trocar() {
    if (proximo.falhou) { naRua.delete(proximo.nome); escolher(); return; }
    if (!proximo.modelo) return;
    if (atual) naRua.delete(atual); atual = proximo.nome; vestir(atual, proximo.modelo); escolher();
  }
  escolher();
  return { g, trocar, vestir: (nome) => abrir(nome).then(m => m && vestir(nome, m)) };
}
