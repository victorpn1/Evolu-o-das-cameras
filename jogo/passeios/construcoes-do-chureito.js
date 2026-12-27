// O que foi construído no santuário: pagode, salão, palco, fonte, balcão, lanternas e banheiros (modelos feitos por script em
// ferramentas/chureito e gravados em modelos/lugares), mais o que é feito aqui: grande portão, cães-leões, estátua e grade do pagode.
// Lugar e giro de cada um vêm do laser; a frente, das fotos.
import * as THREE from "three";
import * as B from "./base.js";
import * as R from "./relevo-do-chureito.js";
import { emL, nevar } from "./materiais-do-chureito.js";
import { GLTFLoader } from "../vendor/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "../vendor/addons/libs/meshopt_decoder.module.js";

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), cache = new Map(), { chao, sant, GIRO } = R, Q = Math.PI / 2;
const abrir = (nome) => { if (!cache.has(nome)) cache.set(nome, loader.loadAsync(new URL(`../modelos/lugares/${nome}.glb`, import.meta.url).href).then(g => g.scene, (e) => { cache.delete(nome); throw e; })); return cache.get(nome); };
export const PAGODE = { x: -10.27, z: -216.14, giro: .08, y: 66.4, cerca: 6.9 };

export function construir({ cena, L, m, duro, neve, noite }) {
  const pedidos = new Map(), solido = (x, z, g, w, d) => duro.por(x, z, g, w, d);
  const por = (arquivo, grupo, x, y, z, g, e = 1) => { const k = arquivo + "/" + grupo; if (!pedidos.has(k)) pedidos.set(k, []); pedidos.get(k).push(B.matriz(x, y, z, 0, g, 0, e)); };
  // solidos no referencial da peça: [a, c, largura, fundo]
  const cerca = (x, z, g, l) => { for (const [a, c, w, d] of l) solido(x + a * Math.cos(g) + c * Math.sin(g), z - a * Math.sin(g) + c * Math.cos(g), g, w, d); };

  // ---------- pagode, com a grade preta em volta ----------
  { const { x, z, y, giro, cerca: c } = PAGODE; por("pagode", "", x, y, z, giro); solido(x, z, giro, c * 2 + .1, c * 2 + .1); const P = emL(L, x, y, z, giro), n = Math.round(c * 2 / .16);
    for (let g = 0; g < 4; g++) { const F = { ...emL({ por: P.por }, 0, 0, 0, g * Q) }; for (let i = 0; i <= n; i++) F.bloco((i / n - .5) * c * 2, .06, c, .024, 1.42, .024, m.ferro, { sombra: i % 2 === 0 }); for (const h of [.16, 1.32]) F.bloco(0, h, c, c * 2, .045, .045, m.ferro); for (let i = 0; i <= 6; i++) F.bloco((i / 6 - .5) * c * 2, -.3, c, .07, 1.88, .07, m.ferro); if (!g) for (const s of [-1, 1]) { F.bloco(s * 1.6, 0, c, .13, 2, .13, m.ferro); F.bloco(s * .06, .04, c + .01, .09, 1.85, .09, m.ferro); } }
    P.bloco(0, 0, c + .75, .85, .55, .5, m.concreto); P.bloco(0, .55, c + .75, .6, .3, .36, m.cobre); for (const s of [-1, 1]) { P.cilindro(s * .3, .55, c + .75, .07, .05, .2, m.pedra); for (let i = 0; i < 6; i++) P.por(new THREE.SphereGeometry(.07, 8, 6), B.mat([0xf2c53a, 0xf6f2ea, 0xe07aa0][i % 3], .8), B.matriz(s * .3 + Math.sin(i * 2.4) * .08, .84 + (i % 3) * .06, c + .75 + Math.cos(i * 2.4) * .07)); }
    cerca(x, z, giro, [[0, c + .75, .9, .6], [-1.2, c + .6, .6, .5]]); P.bloco(-1.2, 0, c + .6, .55, .95, .45, m.vermelho); P.bloco(-1.2, .72, c + .83, .3, .04, .02, m.preto); }

  // ---------- santuário ----------
  { const [x, z] = sant(2.4, -89.2); por("salao", "", x, chao(x, z) - .02, z, GIRO); cerca(x, z, GIRO, [[0, -5.2, 12.2, 9.4], [0, -14, 9.2, 9.4], [-1.95, .75, .4, .4], [1.95, .75, .4, .4], [0, .72, 1.5, .75], [-3.8, 1.3, 3.8, .6], [3.45, 1, 1.9, 1.1]]); }
  const peca = (grupo, a, b, vira, l) => { const [x, z] = sant(a, b), g = GIRO + vira; por("adro", grupo, x, chao(x, z) - .02, z, g); cerca(x, z, g, l); };
  peca("palco", 9.9, -82.3, -Q, [[0, 0, 8.7, 6.3]]); peca("casa", 9.6, -92.6, -Q, [[0, 0, 5.2, 2.8]]); peca("fonte", -6.2, -68.9, 0, [[0, 0, 1.5, 2.4], [-1.4, -1.9, .4, .4], [1.4, -1.9, .4, .4], [-1.4, 1.9, .4, .4], [1.4, 1.9, .4, .4]]);
  peca("balcao", -8.1, -86, Q, [[0, 0, 7.9, 3.7]]); peca("painel", -6.6, -76.6, Q, [[0, .3, 5.5, 1]]);
  for (const [a, b] of [[-.4, -86], [5.2, -86], [-2.4, -69.6], [4.4, -69.6]]) peca("lanterna", a, b, 0, [[0, 0, .3, .3]]);
  for (const a of [.8, 4]) peca("toro", a, -86.6, 0, [[0, 0, .6, .6]]);
  for (const [x, z, g] of [[-4.6, -3.2, .2 + Math.PI], [-12.6, -79.6, .6 + Math.PI]]) { por("adro", "santuarinho", x, chao(x, z) - .05, z, g); solido(x, z, g, 1.7, 1.7); }
  { const [x, z, g] = [26, -217.4, .72 + Q]; por("adro", "banheiro", x, chao(x, z) - .05, z, g + Math.PI); solido(x, z, .72, 8.8, 4.8); }
  const lampadas = [], lanternaDe = (grupo, h) => (x, z, g = 0) => { lampadas.push([x, chao(x, z) + h, z]); por("adro", grupo, x, chao(x, z) - .04, z, g); solido(x, z, 0, .22, .22); };

  // ---------- grande portão: vermelhão, colunas de apoio, placa 三国第一山 e corda ----------
  { const [X, Z, g] = [-20.2, 16.4, .2], a = 6.5, k = a / 4, x = 1.47 * k, P = emL(L, X, chao(X, Z), Z, g), M = { ...m, vermelho: m.laca }; B.torii(P, 0, 0, 0, a, 0, M);
    P.por(new THREE.BoxGeometry(4.75 * k, .1, .5 * k, 14, 1, 1), m.preto, B.matriz(0, 3.9 * k, 0));
    for (const s of [-1, 1]) for (const t of [-1, 1]) { P.cilindro(s * x, 0, t * 1.15, .13, .15, 2.35, m.laca); P.cilindro(s * x, 0, t * 1.15, .18, .2, .4, m.preto); P.bloco(s * x, 2.35, t * 1.15, .42, .1, .42, m.preto); for (const h of [.95, 1.85]) P.bloco(s * x, h, t * .58, .1, .2, 1.3, m.laca); P.cilindro(s * x, -.25, t * 1.15, .3, .32, .3, m.pedra); }
    const nome = new THREE.MeshStandardMaterial({ map: B.letreiro(["三国第一山"], { w: 160, h: 512, fundo: "#2a2320", cor: "#e2b64e", emPe: true, fonte: B.MINCHO, borda: "#d8482a" }), roughness: .6 }); P.bloco(0, 2.98 * k, 0, .62, 1.05, .3, m.laca); for (const r of [0, Math.PI]) P.por(new THREE.PlaneGeometry(.5, .95), nome, B.matriz(0, 3.3 * k, 0, 0, r, 0).multiply(B.matriz(0, 0, .16)));
    const c = new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => { const t = i / 8; return new THREE.Vector3((t * 2 - 1) * (x - .1), 2.72 * k - .5 * 4 * t * (1 - t), .22); })); P.por(new THREE.TubeGeometry(c, 28, .07, 8), m.palha); for (let i = 0; i < 4; i++) { const q = c.getPoint((i + 1) / 5); for (let j = 0; j < 3; j++) P.por(new THREE.BoxGeometry(.13, .15, .01), m.papel, B.matriz(q.x + (j % 2 ? .06 : -.02), q.y - .15 - j * .13, q.z, 0, 0, j % 2 ? .35 : -.35)); }
    for (const s of [-1, 1]) for (const t of [-1.15, 0, 1.15]) solido(X + s * x * Math.cos(g) + t * Math.sin(g), Z - s * x * Math.sin(g) + t * Math.cos(g), g, .62, .62); }

  // ---------- cães-leões, um de cada lado do piso de pedra ----------
  const caes = [[-1.4, -80.4, 1], [6.2, -80.4, -1]].map(([a, b, s]) => { const [x, z] = sant(a, b), y = chao(x, z), g = GIRO + s * .4, P = emL(L, x, y, z, g), G = B.matriz(0, 1, 0, 0, 0, 0, 1.15), bola = (a, c, d, e, f = e, h = e) => P.por(new THREE.SphereGeometry(1, 12, 9), m.pedra, G.clone().multiply(B.matriz(a, c, d, 0, 0, 0, e, f, h)));
    P.bloco(0, -.1, 0, 1.1, .35, 1.35, m.pedra); P.bloco(0, .25, 0, .8, .75, 1.05, m.pedra); solido(x, z, g, 1.1, 1.35);
    bola(0, .24, -.14, .2, .24, .24); bola(0, .42, .06, .17, .26, .16); for (const k of [-1, 1]) { bola(k * .1, .17, .2, .06, .2, .065); bola(k * .1, .04, .26, .075, .045, .1); bola(k * .16, .1, -.05, .09, .1, .19); bola(k * .1, .93, .03, .05, .06, .03); }
    bola(0, .75, .14, .165, .155, .16); bola(0, .68, .28, .11, .075, .1); bola(0, .745, .345, .045, .03, .035); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; bola(Math.sin(a) * .175, .7 + Math.cos(a) * .17, .03, .06); if (i % 2) bola(Math.sin(a) * .15, .62 + Math.cos(a) * .14, -.07, .07); } bola(0, .5, -.36, .1, .22, .08); bola(0, .72, -.36, .07); return [x, y + 1.6, z]; });

  // ---------- acima do mirante: a figura de bronze sob a cobertura escura e a torrezinha de pedra ----------
  { const [x, z] = [4.3, -249.6], P = emL(L, x, chao(x, z), z, .1); solido(x, z, .1, 3.4, 3.4); P.por(new THREE.CylinderGeometry(.62, .86, 1.9, 7), m.rocha, B.matriz(0, .6, 0)); P.bloco(0, 1.5, 0, 1.3, .22, 1.3, m.pedra);
    const perfil = [[.42, 0], [.44, .1], [.36, .5], [.33, .9], [.3, 1.15], [.33, 1.35], [.27, 1.5], [.1, 1.58], [.09, 1.66]].map(([r, y]) => new THREE.Vector2(r, y)); P.por(new THREE.LatheGeometry(perfil, 18), m.cobre, B.matriz(0, 1.72, 0, 0, 0, 0, 1, 1, .78)); P.por(new THREE.SphereGeometry(.135, 14, 10), m.cobre, B.matriz(0, 3.5, .02, 0, 0, 0, 1, 1.2, 1.05)); P.por(new THREE.SphereGeometry(.09, 10, 8), m.cobre, B.matriz(0, 3.68, -.02)); // penteado preso no alto
    for (const s of [-1, 1]) { P.barra([s * .3, 3.12, 0], [s * .36, 2.8, .1], .075, m.cobre); P.barra([s * .36, 2.8, .1], [s * .08, 2.72, .28], .065, m.cobre); P.por(new THREE.ConeGeometry(.16, .75, 8, 1, true), m.cobre, B.matriz(s * .3, 2.42, .14, 0, 0, s * .06, 1, 1, .5)); } P.barra([-.02, 2.6, .3], [.1, 3.05, .3], .02, m.cobre); P.por(new THREE.SphereGeometry(.09, 8, 6), m.cobre, B.matriz(.12, 3.1, .3)); // o ramo de cerejeira na mão
    for (const a of [-1.6, 1.6]) for (const c of [-1.6, 1.6]) P.bloco(a, -.5, c, .13, 5.4, .13, m.pilar); for (const s of [-1.6, 1.6]) { P.bloco(0, 4.72, s, 3.4, .16, .1, m.pilar); P.bloco(s, 4.72, 0, .1, .16, 3.4, m.pilar); } P.por(B.telhado(4.1, 4.1, .55, { bico: .04, topo: .1 }), m.telha, B.matriz(0, 4.9, 0)); P.bloco(0, 4.86, 0, 3.9, .05, 3.9, m.escuro);
    for (let g = 0; g < 4; g++) { const F = emL({ por: P.por }, 0, 0, 0, g * Q); for (const h of [.35, 1.3]) F.bloco(0, h, 1.6, 3.2, .06, .05, m.pilar); for (let i = 1; i < 20; i++) F.bloco((i / 20 - .5) * 3.2, .2, 1.6, .035, 1.2, .035, m.pilar, { sombra: false }); } }
  { const P = emL(L, 7.4, chao(7.4, -250.6), -250.6, .2); solido(7.4, -250.6, 0, .8, .8); P.bloco(0, -.2, 0, .75, .5, .75, m.pedra); for (let i = 0; i < 5; i++) { P.bloco(0, .3 + i * .36, 0, .36 - i * .02, .3, .36 - i * .02, m.pedra); P.por(B.telhado(.84 - i * .08, .84 - i * .08, .16, { bico: .03, passos: 3 }), m.pedra, B.matriz(0, .56 + i * .36, 0)); } P.cilindro(0, 2.1, 0, .03, .06, .35, m.pedra); }

  // ---------- os modelos, quando chegarem: cada malha vira uma só, com todas as cópias ----------
  const vestido = new Map(), arruma = (mt) => { if (!vestido.has(mt.uuid)) { const c = mt.clone(); if (neve && !/luz|vidro|letras/.test(mt.name)) nevar(c); if (/luz/.test(mt.name)) { c.emissive.set(0xffb860); c.emissiveMap = null; c.emissiveIntensity = noite ? 2.4 : .07; } vestido.set(mt.uuid, c); } return vestido.get(mt.uuid); };
  const entra = () => Promise.all([...pedidos].map(async ([k, l]) => { const [arquivo, grupo] = k.split("/"), s = await abrir(arquivo), no = grupo ? s.getObjectByName(grupo) : s; if (!no) throw new Error("sem " + k); s.updateMatrixWorld(true); const M = new THREE.Matrix4(); // a posição do nó faz parte da compactação do arquivo
    no.traverse(o => { if (!o.isMesh) return; const f = o.matrixWorld, i = new THREE.InstancedMesh(o.geometry, arruma(o.material), l.length); l.forEach((g, j) => i.setMatrixAt(j, M.multiplyMatrices(g, f))); i.castShadow = !/luz|vidro/.test(o.material.name); i.receiveShadow = true; i.userData.glb = true; i.computeBoundingSphere(); cena.add(i); }); }));
  return { entra, por, lanternaVermelha: lanternaDe("lanterna-vermelha", 2.3), lanternaLaranja: lanternaDe("lanterna", 2.1), toro: (x, z, g = 0) => { por("adro", "toro", x, chao(x, z) - .04, z, g); solido(x, z, 0, .6, .6); }, caes, lampadas };
}
