// Materiais de perto do Sensō-ji: madeira pintada, tábua, reboco, granito e bronze, com desenho, relevo e brilho de verdade.
//
// A cor continua sendo a de sensoji.js, que a varanda também usa: a textura é neutra e só multiplica essa cor. De longe os dois
// templos ficam iguais; de perto aparecem veio, poros, junta e desgaste. As imagens vêm do Poly Haven (CC0) e são preparadas por
// ferramentas/templo/texturas.py.
//
//   vestir(m, "laca")   põe a textura num material e marca nele a escala; por() em templo.js lê a marca e mede a peça em metros
//   medir(g, m)         as medidas da textura numa peça já no lugar: cada face pelo seu lado, com o veio no comprimento da peça
import * as THREE from "three";
import { gerador } from "./estoque.js";

// metros que uma volta da imagem cobre, média da cor (para não escurecer) e força do relevo
const TIPOS = { laca: [1.6, .75, .55, true], tabua: [1.3, .75, .8, true], reboco: [2.6, .77, .7], granito: [1.5, .76, .9], calcada: [3.4, .74, 1.1], laje: [3.6, .76, .9] };
const carregador = new THREE.TextureLoader(), guardadas = new Map();
function imagem(nome, cor) {
  if (!guardadas.has(nome)) { const t = carregador.load(new URL(`./texturas/templo/${nome}.webp`, import.meta.url).href); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (cor) t.colorSpace = THREE.SRGBColorSpace; guardadas.set(nome, t); }
  return guardadas.get(nome);
}
export function vestir(m, tipo, { relevo = 1, soRelevo = false } = {}) {
  const [metros, media, forca, veio] = TIPOS[tipo], de = tipo === "tabua" ? "laca" : tipo;
  if (!soRelevo) { m.map = imagem(`${tipo}-cor`, true); m.color.multiplyScalar(1 / media); m.roughnessMap = imagem(`${tipo}-aspereza`); m.roughness = Math.min(1, m.roughness * 1.15); }
  m.normalMap = imagem(`${de}-relevo`); m.normalScale.setScalar(forca * relevo); m.userData.veste = { metros, veio }; return m;
}
export const prontas = () => Promise.all([...guardadas.values()].map(t => t.image?.complete ? 0 : new Promise(o => { const v = setInterval(() => { if (t.image) { clearInterval(v); o(); } }, 60); setTimeout(() => { clearInterval(v); o(); }, 15000); })));

const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), sorte = gerador(71);
export function medir(g, { metros, veio }) { // g: sem índice e já na posição do mundo
  const p = g.attributes.position, uv = new Float32Array(p.count * 2); g.computeBoundingBox(); const t = g.boundingBox.getSize(_c).toArray(), longo = t.indexOf(Math.max(...t)), ou = veio ? sorte() : 0, ov = veio ? sorte() : 0;
  for (let i = 0; i < p.count; i += 3) {
    _a.fromBufferAttribute(p, i + 1).sub(_b.fromBufferAttribute(p, i)); _b.fromBufferAttribute(p, i + 2).sub(new THREE.Vector3().fromBufferAttribute(p, i)); _a.cross(_b);
    const x = Math.abs(_a.x), y = Math.abs(_a.y), z = Math.abs(_a.z); let e = y > x && y > z ? [0, 2] : x > z ? [2, 1] : [0, 1]; if (veio && e[0] === longo) e = [e[1], e[0]]; // o veio corre no v da imagem
    for (let k = 0; k < 3; k++) { uv[(i + k) * 2] = p.getComponent(i + k, e[0]) / metros + ou; uv[(i + k) * 2 + 1] = p.getComponent(i + k, e[1]) / metros + ov; }
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); return g;
}
