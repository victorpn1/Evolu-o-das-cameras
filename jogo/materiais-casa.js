// Os materiais de verdade da casa: madeira, palha, reboco, pedra e pano do Poly Haven (CC0), preparados por ferramentas/casa/texturas.py.
// Cada um diz em userData.metros quanto a imagem cobre; tamanhoReal() refaz o desenho das peças nessa medida, com o veio no lado comprido.
import * as THREE from "three";
import { mat } from "./formas3d.js";

const METROS = { tatami: 1.8, parede: 2, "madeira-clara": .8, "madeira-escura": 1, forro: 1.13, tecido: .27, piso: 1.6, concreto: 2.4, pedra: 1.1 };
const loader = new THREE.TextureLoader(), texturas = new Map(), esperas = [];
function textura(arq, srgb) {
  if (!texturas.has(arq)) {
    let ok; esperas.push(new Promise(r => { ok = r; }));
    const t = loader.load(new URL(`./texturas/casa/${arq}.webp`, import.meta.url).href, ok, undefined, ok); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; texturas.set(arq, t);
  }
  return texturas.get(arq);
}
// nome da textura, cor que a tinge, força do relevo e aspereza
export function real(nome, cor = 0xffffff, relevo = 1, brilho = 1, extra = {}) {
  const m = mat(cor, brilho, 0, { map: textura(`${nome}-cor`, true), normalMap: textura(`${nome}-relevo`), normalScale: new THREE.Vector2(relevo, relevo), roughnessMap: textura(`${nome}-arm`), ...extra });
  m.userData.metros = METROS[nome]; return m;
}
export const texturasProntas = () => Promise.all(esperas);

export function tamanhoReal(raiz) {
  let n = 0; const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), v = [a, b, c];
  raiz.traverse(o => {
    const metros = o.isMesh && o.material.userData.metros; if (!metros || o.userData.uvPronto) return;
    if (o.geometry.index) o.geometry = o.geometry.toNonIndexed();
    const g = o.geometry; g.computeBoundingBox(); o.userData.uvPronto = true;
    const s = g.boundingBox.getSize(new THREE.Vector3()).toArray(), p = g.attributes.position, uv = g.attributes.uv, longo = s.indexOf(Math.max(...s)), d = o.userData.continuo ? 0 : ++n * .377;
    for (let i = 0; i < p.count; i += 3) {
      v.forEach((q, k) => q.fromBufferAttribute(p, i + k));
      const f = b.clone().sub(a).cross(c.clone().sub(a)).toArray().map(Math.abs), face = f.indexOf(Math.max(...f));
      const eixos = [0, 1, 2].filter(e => e !== face), U = eixos.includes(longo) ? longo : eixos[0], V = eixos.find(e => e !== U);
      v.forEach((q, k) => { const t = q.toArray(); uv.setXY(i + k, t[U] / metros + d, t[V] / metros + d * 1.7); });
    }
  });
  return raiz;
}
