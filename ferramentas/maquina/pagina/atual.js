// A máquina que está no jogo hoje: vending3d.js sem nenhuma mudança, com as mesmas ferramentas que escada.js empresta a ela.
import * as THREE from "three";
import { criarVending, MAQUINAS } from "./vending3d.js";
import { mergeGeometries } from "./vendor/BufferGeometryUtils.js";
const FONTE = `"Hiragino Sans","Yu Gothic","Noto Sans JP","Segoe UI",sans-serif`;
export function montarAtual(n) {
  const lotes = new Map(), I = new THREE.Matrix4(), geoCaixa = new THREE.BoxGeometry(1, 1, 1), p = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3();
  const matriz = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(p.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), s.set(sx, sy, sz));
  const por = (geo, mat, m = I) => { const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(m); (lotes.get(mat) || lotes.set(mat, []).get(mat)).push(g); };
  const bloco = (x0, x1, y0, y1, z0, z1, mat, base = I) => por(geoCaixa, mat, base.clone().multiply(matriz((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, 0, 0, 0, Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0))));
  const tela = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); return c; };
  const textura = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const liso = (color, roughness = .6, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  const aceso = (t, f = 1.25) => new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(f, f, f) }), impresso = (t) => liso(0xffffff, .75, 0, { map: t });
  const Q = { inox: liso(0xb9bcc0, .28, .95), preto: liso(0x17181a, .5), luz: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.35, 2.2) }) };
  criarVending({ por, bloco, matriz, tela, textura, aceso, impresso, liso, Q, FONTE })({ ...MAQUINAS[n], x: 0, y: 0, z: 0 });
  const g = new THREE.Group();
  for (const [mat, geos] of lotes) { const m = new THREE.Mesh(mergeGeometries(geos), mat); m.castShadow = m.receiveShadow = !mat.isMeshBasicMaterial && !mat.userData.semSombra; g.add(m); }
  return g;
}
