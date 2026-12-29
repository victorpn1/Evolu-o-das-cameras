// Carrega a máquina procedural (.glb + pintura, luz e cantos gravados) e veste cada parte pelo nome do material.
import * as THREE from "three";
import { GLTFLoader } from "./vendor/GLTFLoader.js";
import { MeshoptDecoder } from "./vendor/meshopt_decoder.module.js";
const TETO = 16, FORCA = .3; // o mesmo de fechar.py
const gl = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), imagens = new THREE.TextureLoader();

export async function carregarProcedural(n, base = "./modelo/") {
  const img = (nome, cor, canal = 0) => imagens.loadAsync(`${base}${nome}.webp`).then(t => { t.flipY = false; t.channel = canal; t.anisotropy = 8; if (cor) t.colorSpace = THREE.SRGBColorSpace; return t; });
  const [bytes, luz, ao, corpo, corpoR, painel, painelR, rotulos, placas] = await Promise.all([fetch(`${base}maquina-${n}.bin`).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }), img(`luz-${n}`, 1, 1), img(`ao-${n}`, 0, 1),
    img(`corpo-${n}`, 1), img(`corpo-rug-${n}`), img(`painel-${n}`, 1), img(`painel-rug-${n}`), img("rotulos", 1), img(`placas-${n}`, 1)]);
  const S = (o) => new THREE.MeshStandardMaterial({ lightMap: luz, lightMapIntensity: Math.PI * TETO * FORCA, aoMap: ao, ...o }), B = (r, g, b, map = null) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), map });
  const mats = {
    corpo: S({ map: corpo, roughnessMap: corpoR, roughness: 1 }), painel: S({ map: painel, roughnessMap: painelR, roughness: 1 }), rotulos: S({ map: rotulos, roughness: .24 }), placas: S({ map: placas, roughness: .4 }), letreiro: B(1.1, 1.1, 1.1, placas),
    claro: S({ color: 0xf3f6f8, roughness: .45 }), prata: S({ color: 0xc3c6c9, roughness: .34, metalness: .55 }), inox: S({ color: 0xc4c7ca, roughness: .24, metalness: .95 }), preto: S({ color: 0x1a1b1e, roughness: .42 }), fresta: S({ color: 0x08090a, roughness: .8 }), borracha: S({ color: 0x121213, roughness: .85 }),
    fume: S({ color: 0x14181c, roughness: .08, transparent: true, opacity: .72 }), vidro: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .03, transparent: true, opacity: .07, depthWrite: false }),
    led: B(2.4, 2.5, 2.5), botao: B(.55, 1.05, 1.3), esgotado: B(1.7, .3, .16), visor: B(2.4, .42, .12), verde: B(.25, 1.9, .55), toque: B(.3, .95, 2) };
  const g = (await gl.parseAsync(bytes, "")).scene;
  g.traverse(o => { if (!o.isMesh) return; const nome = o.material.name; if (!mats[nome]) throw Error("material sem par: " + nome); o.material = mats[nome]; const some = o.material.isMeshBasicMaterial || nome === "vidro"; o.castShadow = !some && nome !== "fume"; o.receiveShadow = !some; });
  return g;
}
