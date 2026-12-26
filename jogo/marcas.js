// Sinalização das marcas nas estantes, como nas lojas de usados de Tóquio: cartões de papel branco escritos com pincel
// atômico. Um grande onde a área da marca começa e um pequeno por prateleira. Uma textura só (atlas) e uma malha só.
import * as THREE from "three";
import { OUTRAS } from "./estoque.js";
import { cartaoDeMarca } from "./papeis.js";

// [nome em japonês, 1 = escrito em vermelho (as marcas mais procuradas)]
const MARCAS = {
  Canon: ["キヤノン", 1], Nikon: ["ニコン", 1], Sony: ["ソニー"], Fujifilm: ["富士フイルム", 1],
  Olympus: ["オリンパス"], Leica: ["ライカ", 1], Panasonic: ["パナソニック"], Pentax: ["ペンタックス"],
  Hasselblad: ["ハッセルブラッド", 1], Mamiya: ["マミヤ"], Minolta: ["ミノルタ"], Contax: ["コンタックス", 1],
  Rollei: ["ローライ", 1], Kodak: ["コダック"], Bronica: ["ブロニカ"], Polaroid: ["ポラロイド"],
  URSS: ["ソ連製", 1], Ricoh: ["リコー"], Yashica: ["ヤシカ"], Konica: ["コニカ"], Zeiss: ["ツァイス"],
  [OUTRAS]: ["その他"],
};
const PLACA = [.17, .064], CARTAO = [.088, .033]; // metros: o cartão grande onde a área da marca começa e o pequeno, um por prateleira
const W = 512, H = 192; // pixels de cada cartão na textura

export function criarSinais(cena) {
  const cartoes = [], v = new THREE.Vector3();
  return {
    PLACA, CARTAO,
    folhas: () => cartoes.map(({ base, x, y, z, marca, t, rz }) => ({ nome: marca, m: base.clone().multiply(new THREE.Matrix4().makeRotationZ(rz).setPosition(x, y, z)), larg: t[0], alt: t[1] })),
    // cartão pequeno, preso na borda da prateleira (medidas do armário; base = matriz dele)
    cartao(base, x, y, z, marca, rz = 0) { cartoes.push({ base, x, y, z, marca, t: CARTAO, c: 1, rz }); },
    // cartão grande da área, pendurado com o topo em y
    placa(base, x, y, z, marca, rz = 0) { cartoes.push({ base, x, y: y - PLACA[1] / 2, z, marca, t: PLACA, c: 0, rz }); },
    montar() {
      const nomes = [...new Set(cartoes.map(f => f.marca))]; if (!nomes.length) return null;
      const cv = document.createElement("canvas"); cv.width = W * 2; cv.height = nomes.length * H; const g = cv.getContext("2d");
      nomes.forEach((n, i) => { const [jp, vermelho] = MARCAS[n] || [n, 0]; for (const c of [0, 1]) cartaoDeMarca(g, c * W, i * H, W, H, n, jp, vermelho, c); });
      const pos = [], uv = [], idx = [];
      for (const { base, x, y, z, marca, t, c, rz } of cartoes) {
        const b = pos.length / 3, l = nomes.indexOf(marca), co = Math.cos(rz), se = Math.sin(rz);
        for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const dx = (i - .5) * t[0], dy = (j - .5) * t[1]; v.set(x + dx * co - dy * se, y + dx * se + dy * co, z).applyMatrix4(base); pos.push(v.x, v.y, v.z); uv.push((c + (i ? .996 : .004)) / 2, 1 - (l + (j ? .01 : .99)) / nomes.length); }
        idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
      const malha = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tx, roughness: .85, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: .12 }));
      malha.receiveShadow = true; cena.add(malha); return malha;
    },
  };
}
