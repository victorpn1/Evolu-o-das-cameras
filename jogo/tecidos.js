// Os tecidos dos personagens: pele, cabelo, moletom, jeans… Desenhados em código, um quadrado de 10 cm que se repete, só em claro e escuro: a cor vem do vértice.
//
// Ficam todos numa textura só, em camadas, para um personagem inteiro sair num desenho só. O mesmo tom claro e escuro serve de relevo.
import * as THREE from "three";
const N = 256;
const sorteio = (s) => () => ((s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296;
// ruído macio que fecha nas bordas, com k manchas por lado
const ruido = (kx, ky, s) => { const r = sorteio(s), t = Array.from({ length: kx * ky }, r), S = (a) => a * a * (3 - 2 * a); return (x, y) => { const X = x * kx, Y = y * ky, i = Math.floor(X), j = Math.floor(Y), u = S(X - i), v = S(Y - j), q = (a, b) => t[(b % ky) * kx + a % kx]; return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v; }; };
const onda = (x) => .5 + .5 * Math.cos(x * Math.PI * 2);
let n1, n2, n3, fio, mecha, pelo; // só nascem quando alguém pede os panos
const preparar = () => { n1 = ruido(64, 64, 3); n2 = ruido(9, 9, 5); n3 = ruido(3, 3, 7); fio = ruido(90, 3, 9); mecha = ruido(22, 2, 11); pelo = ruido(120, 60, 13); };

// nome: [tom(x, y) de 0 a 1, relevo, aspereza, contraste]
const PANOS = {
  liso: [() => .5, 0, .85, 0],
  pele: [(x, y) => .9 + .06 * n2(x, y) + .05 * n1(x, y), .25, .88, 1],
  cabelo: [(x, y) => .42 + .34 * mecha(x, y) + .34 * fio(x, y), 1.4, .62, .9],
  jeans: [(x, y) => { const s = onda((x + y) * 22), t = n1(x, y); return .56 + .22 * s + .24 * t * (.6 + .4 * s) + .12 * n2(x, y); }, 1.1, .92, .9],
  moletom: [(x, y) => { const c = x * 18, l = Math.abs(c - Math.floor(c) - .5) * 2, v = onda(y * 18 + l * .5); return .66 + .2 * v * (1 - l * .5) + .1 * n1(x, y) + .1 * n2(x, y); }, 1.3, .92, 1],
  ribana: [(x, y) => .5 + .42 * onda(x * 12) + .08 * n1(x, y), 3, .92, .9],
  la: [(x, y) => { const c = x * 8, k = Math.floor(c) % 2 ? 1 : -1, s = onda((x * k + y) * 24); return .55 + .3 * s + .2 * n1(x, y); }, 1.2, .92, .9], // espinha de peixe
  algodao: [(x, y) => .82 + .1 * onda(x * 32) * onda(y * 32) + .09 * n1(x, y), .7, .92, 1],
  seda: [(x, y) => .8 + .1 * onda(y * 40) + .12 * n2(x, y), .5, .6, 1],
  feltro: [(x, y) => .64 + .22 * pelo(x, y) + .1 * n1(y, x) + .1 * n3(x, y), 1.2, .95, 1],
  couro: [(x, y) => .62 + .26 * n1(x, y) + .16 * n2(x, y), .8, .5, .8],
  madeira: [(x, y) => .55 + .28 * fio(x, y) + .2 * mecha(x, y), .6, .7, 1],
  lona: [(x, y) => .62 + .16 * onda(x * 26) + .16 * onda(y * 26) + .1 * n1(x, y), 1, .92, 1],
  trico: [(x, y) => { const c = x * 9, l = Math.abs(c - Math.floor(c) - .5) * 2, v = onda(y * 14 - l * .55); return .46 + .3 * v * (1 - l * .6) + .16 * (1 - l) + .08 * n1(x, y); }, 2.4, .95, 1],
  brocado: [(x, y) => { const R = 1 / 6; for (let l = 13; l >= -1; l--) { const Y = l * R / 2 + R, dy = Y - y; if (dy < 0 || dy > R) continue; const c = (x / (R * 2) - (l & 1 ? .5 : 0)), dx = (c - Math.round(c)) * R * 2, d = Math.hypot(dx, dy) / R; if (d < 1) return d < .28 || d > .5 && d < .64 || d > .86 ? .62 : 1; } return .62; }, .5, .6, 1], // seigaiha, as ondas do obi
};
export const TECIDOS = Object.keys(PANOS);
let panos = null;
function textura() {
  if (panos) return panos; preparar(); const d = new Uint8Array(N * N * TECIDOS.length);
  Object.values(PANOS).forEach(([f, , , forca], c) => { // cada pano com média 1 (127 no byte), para não mudar a cor de ninguém
    if (!forca) { d.fill(127, c * N * N, (c + 1) * N * N); return; }
    const v = new Float32Array(N * N); let soma = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) soma += v[y * N + x] = Math.max(0, Math.min(1, f(x / N, y / N))) ** 2.2;
    const m = soma / v.length; for (let i = 0; i < v.length; i++) d[c * N * N + i] = Math.min(255, 127 * (1 + forca * (v[i] / m - 1)));
  });
  panos = new THREE.DataArrayTexture(d, N, N, TECIDOS.length); Object.assign(panos, { format: THREE.RedFormat, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy: 4, unpackAlignment: 1, needsUpdate: true }); return panos;
}
const lista = (k) => Object.values(PANOS).map(p => p[k].toFixed(2)).join(", ");

// Ensina um material (com cor no vértice e o atributo marca, de formas.js) a vestir os tecidos. s: o shader, dentro de onBeforeCompile. relevo: só vale a pena de perto
export function vestirTecido(s, relevo = true) {
  s.uniforms.panos = { value: textura() }; const troca = (de, por) => { s.fragmentShader = s.fragmentShader.replace(de, `${de}\n${por}`); };
  if (!s.vertexShader.includes("attribute vec4 marca")) s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 marca;");
  s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vTec; varying float vPano;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvTec = uv; vPano = marca.z;");
  troca("#include <common>", `uniform highp sampler2DArray panos; varying vec2 vTec; varying float vPano; const float ASPERO[${TECIDOS.length}] = float[](${lista(2)}); const float RELEVO[${TECIDOS.length}] = float[](${lista(1)});`);
  troca("#include <color_fragment>", "int qPano = int(vPano + .5); float tPano = texture(panos, vec3(vTec, float(qPano))).r; diffuseColor.rgb *= tPano * 2.008;");
  troca("#include <roughnessmap_fragment>", "roughnessFactor = ASPERO[qPano];");
  if (relevo) troca("#include <normal_fragment_maps>", `if (RELEVO[qPano] > 0.) { vec2 du = dFdx(vTec), dv = dFdy(vTec); vec2 dH = vec2(texture(panos, vec3(vTec + du, float(qPano))).r - tPano, texture(panos, vec3(vTec + dv, float(qPano))).r - tPano) * RELEVO[qPano] * .8;
    vec3 sx = normalize(dFdx(-vViewPosition)), sy = normalize(dFdy(-vViewPosition)), r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1) * faceDirection; normal = normalize(abs(det) * normal - sign(det) * (dH.x * r1 + dH.y * r2)); }`);
}
// O contorno fino: a mesma malha, um pouco inchada e do avesso. larg em metros
export const TINTA_DO_TRACO = 0x24150f, TRACO = .0024;
export const incharTraco = `transformed += normal * ${TRACO} * marca.w;`;
// Material de um personagem sem juntas no shader (Mori-san e Tanaka-san), e o contorno dele
export const materialDeTecido = () => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .9 }); m.onBeforeCompile = (s) => vestirTecido(s); m.customProgramCacheKey = () => "tecido"; return m; };
export const materialDoTraco = () => { const m = new THREE.MeshBasicMaterial({ color: TINTA_DO_TRACO, side: THREE.BackSide }); m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 marca;").replace("#include <begin_vertex>", `#include <begin_vertex>\n${incharTraco}`); }; m.customProgramCacheKey = () => "traco"; return m; };
