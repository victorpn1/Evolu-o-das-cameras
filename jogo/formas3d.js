// Peças básicas dos modelos feitos em código (a casa e a bancada): caixas de canto arredondado, perfis torneados, cabos e texturas.
import * as THREE from "three";
import { mergeGeometries } from "./vendor/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "./vendor/addons/geometries/RoundedBoxGeometry.js";

export const mat = (color, roughness = .6, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
const por = (pai, geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; pai.add(o); return o; };
// Caixa apoiada em y, com quina arredondada (r em metros; 0 = quina viva).
export function caixa(pai, w, h, d, x, y, z, m, r = .004) {
  const raio = Math.min(r, w / 2.01, h / 2.01, d / 2.01);
  return por(pai, raio > .0004 ? new RoundedBoxGeometry(w, h, d, r > .02 ? 4 : 2, raio) : new THREE.BoxGeometry(w, h, d), m, x, y + h / 2, z);
}
export const cano = (pai, r1, r2, h, x, y, z, m, lados = 32) => por(pai, new THREE.CylinderGeometry(r1, r2, h, lados), m, x, y + h / 2, z);
// Perfil torneado: pontos [raio, altura] de baixo para cima.
export const torno = (pai, pontos, x, y, z, m, lados = 40) => por(pai, new THREE.LatheGeometry(pontos.map(([a, b]) => new THREE.Vector2(a, b)), lados), m, x, y, z);
export const bola = (pai, r, x, y, z, m) => por(pai, new THREE.SphereGeometry(r, 24, 16), m, x, y, z);
// Cabo ou haste curva passando pelos pontos.
export const cabo = (pai, pontos, r, m, passos = 40) => por(pai, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontos.map(p => new THREE.Vector3(...p))), passos, r, 8), m, 0, 0, 0);
export const placa = (pai, w, h, x, y, z, m) => { const o = por(pai, new THREE.PlaneGeometry(w, h), m, x, y, z); o.castShadow = false; return o; };
export function grupo(pai, x, y, z, giro = 0) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = giro; pai.add(g); return g; }

// Junta tudo o que está parado e usa o mesmo material numa malha só: o quarto passa de mais de mil desenhos por quadro para poucos.
// Luzes, caixas de clique e o que estiver em "fora" ficam como estão.
export function juntar(raiz, fora = []) {
  raiz.updateMatrixWorld(true);
  const inv = raiz.matrixWorld.clone().invert(), lotes = new Map(), tirar = [];
  const anda = (o) => {
    if (fora.includes(o)) return;
    if (o.isMesh && o.material.visible) {
      const chave = `${o.material.uuid} ${o.castShadow} ${o.receiveShadow}`; if (!lotes.has(chave)) lotes.set(chave, []);
      lotes.get(chave).push(o); tirar.push(o);
    }
    o.children.forEach(anda);
  };
  anda(raiz);
  for (const l of lotes.values()) {
    const geos = l.map(o => { const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); for (const k of Object.keys(g.attributes)) if (!["position", "normal", "uv", "luzv"].includes(k)) g.deleteAttribute(k); g.clearGroups(); return g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld)); });
    const m = new THREE.Mesh(mergeGeometries(geos), l[0].material); m.castShadow = l[0].castShadow; m.receiveShadow = l[0].receiveShadow;
    geos.forEach(g => g.dispose()); raiz.add(m);
  }
  const usadas = new Set(tirar.map(o => o.geometry)); for (const o of tirar) { o.geometry = new THREE.BufferGeometry(); o.material = SEM; if (!o.children.length) o.removeFromParent(); } usadas.forEach(g => g.dispose());
  return raiz;
}
const SEM = new THREE.MeshBasicMaterial({ visible: false });
// Parede ou piso pelos cantos, com a textura no tamanho do mundo (metros = quanto a imagem cobre), sem esticar.
export function muro(pai, x0, x1, y0, y1, z0, z1, m, metros = 2) {
  const geo = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) { const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)]; if (Math.abs(n.getY(i)) > .5) uv.setXY(i, x / metros, z / metros); else uv.setXY(i, (Math.abs(n.getX(i)) > .5 ? z : x) / metros, y / metros); }
  return por(pai, geo, m, 0, 0, 0);
}
export function pintar(w, h, desenha, repete) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  desenha(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repete) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repete); }
  return t;
}
// Madeira com veio comprido (no sentido da largura). base: [h, s, l] da cor.
export function madeira([h, s, l], repete, tabuas = 1) {
  return pintar(1024, 512, (g, W, H) => {
    const alt = H / tabuas;
    for (let t = 0; t < tabuas; t++) {
      const dl = tabuas > 1 ? Math.random() * 7 - 3.5 : 0, y0 = t * alt;
      g.save(); g.beginPath(); g.rect(0, y0, W, alt); g.clip();
      g.fillStyle = `hsl(${h},${s}%,${l + dl}%)`; g.fillRect(0, y0, W, alt);
      const onda = Math.random() * 9;
      for (let i = 0; i < alt / 2.4; i++) {
        g.strokeStyle = `hsla(${h - 4},${s}%,${l + dl + (Math.random() < .65 ? -9 : 6)}%,${.1 + Math.random() * .28})`; g.lineWidth = .5 + Math.random() * 1.6;
        const y = y0 + Math.random() * alt; g.beginPath(); g.moveTo(0, y);
        for (let x = 0; x <= W; x += 64) g.lineTo(x, y + Math.sin(x / 210 + onda + y / 90) * 4);
        g.stroke();
      }
      if (tabuas > 1) { // junta entre as tábuas e a emenda de topo
        g.fillStyle = "rgba(15,8,3,.6)"; g.fillRect(0, y0, W, 2); g.fillRect((t * 389 + 120) % W, y0, 2, alt);
      }
      g.restore();
    }
  }, repete);
}
