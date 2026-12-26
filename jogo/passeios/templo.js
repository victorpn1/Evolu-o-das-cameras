// Sensō-ji, em Asakusa: o pátio do salão principal (Kannon-dō), onde se reza (oracao.js). Fica perto da casa do jogador.
//
//   -z é o norte: chega-se pelo portão Hōzōmon, com o salão ao fundo e o pagode de cinco andares à esquerda.
//      z 50         o vão do portão, por onde se entra e se sai
//      z 34 a 20    barracas de papel da sorte e amuletos, dos dois lados, com telhado de cobre verde
//      z 7          a fonte de lavar as mãos, à direita, e o balcão do incenso, à esquerda
//      z 0          o incensário (jōkōro, em incensario.js), diante da escadaria
//      z -12 a -18  a escadaria; o piso do salão fica 3 m acima do pátio
//      z -26        a caixa de ofertas; depois dela não se passa
//
// Os prédios, as árvores e a luz da noite vêm de sensoji.js, o mesmo que se vê da varanda de casa; aqui fica só o que se vê de
// perto: escadaria, frente e interior do salão, balcões, chão e gente. O altar aparece fechado, como é de verdade: a imagem de
// Kannon não é mostrada a ninguém. À noite o salão de verdade fecha; no jogo continua aberto, para que se possa rezar.
// Devolve o mesmo que os outros lugares (passeios/santuario.js).
import * as THREE from "three";
import * as B from "./base.js";
import { chover, chaoMolhado } from "./chuva.js";
import * as S from "./sensoji.js";
import { gerador } from "../estoque.js";
import { abrir } from "../carros3d.js";
import { montarNakamise, montarBairro, FIM } from "./nakamise.js";
import { montarIncensario, MEIO } from "./incensario.js";
import { montarSalao } from "./salao-do-sensoji.js";
import { montarBarracas, montarVarais, montarRedor, vidaNoChao, chaoDoRedor, PASSAGENS } from "./redor-do-sensoji.js";
import { criarProntos } from "./prontos.js";
import { vestir, medir, prontas } from "../materiais-templo.js";
import { luzDoTemplo } from "../luz-templo.js";
import { montarPorFora } from "./salao-por-fora.js";
import { montarLojasPorFora } from "./nakamise-por-fora.js";
import { limpa } from "./ruas-do-oeste.js";
import { pisa } from "./chao-do-templo.js";
import { canteiroRedondo, montarVolta, chaoDaVolta, naVolta, POMBOS } from "./volta-do-sensoji.js";
import { criarFolhagem } from "./folhagem.js";
import { conchaEsquecida, papelDoMenino, marcasDeUso, aoVento } from "./rastros.js";

const { PISO, LARG, FRENTE, ALTO, PLANTA } = S;
const DEG = { z0: -12, passo: .34, n: 18, e: .17, m: 7 }, Z1 = DEG.z0 - DEG.passo * DEG.n;
export const CAIXA = { x: 0, z: -26, w: 4.4, d: 1.5, y: PISO + .86 }; // a boca da caixa de ofertas
const chao = (x, z) => z >= DEG.z0 || Math.abs(x) > 20 ? chaoDoRedor(x, z) + chaoDaVolta(x, z) : z < -58 ? 0 : z <= Z1 ? PISO : Math.abs(x) > DEG.m + .5 ? 0 : DEG.e * Math.ceil((DEG.z0 - z) / DEG.passo - 1e-6);
const FUMO = PLANTA.incensario, VARAIS = [[-14.6, -3.4, 0], [14.6, -3.4, 0], [-9.4, 38.8, 0], [9.4, 38.8, 0]]; // [x, z, giro] dos suportes de papel
// O pátio por onde se anda: x0, x1, z0, z1. Em volta há casas do templo ou cerca viva.
const PATIO = [-32.4, 26.4, -17.2, 47.6];

export function montar({ cena, renderer, sit }) {
  const noite = sit.hora === "noite", tarde = sit.hora === "tarde", neve = sit.tempo === "neve", chuva = sit.tempo === "chuva", est = sit.estacao;
  const acaso = gerador(145), rnd = (a, b) => a + acaso() * (b - a), L = B.criarLotes(cena), anim = [];
  const ceu = B.ceuELuz(cena, renderer, { hora: sit.hora, tempo: sit.tempo, giro: tarde ? 235 : 118, alcance: 52, centro: [-6, 0, 14], mudar: noite ? { alto: 0x070b18, meio: 0x161c30, hor: 0x54494f, amb: .6 } : {} }); B.solSegue(cena, ceu, 160); // o céu da noite é o que se vê da varanda; o sol alcança a Nakamise inteira

  // ---------- materiais ----------
  const uma = (f) => { const m = new Map(); return (...a) => { const k = a.join(); if (!m.has(k)) m.set(k, f(...a)); return m.get(k); }; }, tinta = uma(B.mat), luzente = uma(B.aceso); // a mesma cor é sempre o mesmo material, e vira uma malha só
  // À noite, a luz dos refletores vem pintada em cada ponto (iluminar, em sensoji.js), igual à que se vê da varanda.
  const refletido = (m) => { if (!noite) return m; m.vertexColors = true; m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <color_fragment>", "").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * vColor.rgb;"); }; return m; };
  const cores = S.coresDe(noite), cor = (n, r, me = 0, c = cores[n]) => refletido(B.mat(c, r, me)), comMapa = (map, r, me = 0, extra = {}) => refletido(new THREE.MeshStandardMaterial({ map, roughness: r, metalness: me, ...extra }));
  const M = { verm: cor("verm", .5), vermE: cor("vermE", .6), branco: cor("branco", .9), ouro: cor("ouro", .3, noite ? .3 : .9), cume: cor("cume", .6, .2, neve ? 0xe8edf2 : S.CORES.cume), cumeC: cor("cumeC", .6, .2, neve ? 0xe4ece8 : S.CORES.cumeC), grade: cor("grade", .7), jade: cor("jade", .55), porta: cor("porta", .7), escuro: cor("escuro", .9),
    pedra: comMapa(B.chaoTex("#a7a49c", ["#b9b6ad", "#8f8c85", "#c4c0b6"], rnd), .92), telha: comMapa(S.texTelha(S.TELHA, neve), .62, .15, { side: THREE.DoubleSide }), cobre: comMapa(S.texTelha(S.COBRE, neve), .7, 0, { side: THREE.DoubleSide }), forro: comMapa(S.texForro(noite), .75) };
  Object.assign(M, { preto: B.mat(0x1f1c1a, .6), bronze: B.mat(0x55574a, .45, .75), ferro: B.mat(0x2b2d2e, .5, .6), polido: B.mat(0x8d8a84, .24, .9), madeira: B.mat(0x6a4a33, .75), palha: B.mat(0xc4a468, .95), corda: B.mat(0x94723c, .95) }); // o que não pega refletor
  // De perto, cada superfície é de um material: madeira laqueada, tábua, reboco, granito. A neve e o bronze ficam como estão.
  for (const n of ["verm", "vermE", "grade", "porta"]) vestir(M[n], "laca"); vestir(M.branco, "reboco"); vestir(M.madeira, "tabua"); M.pedra = vestir(cor("pedra", .95), "granito"); M.pedra0 = vestir(B.mat(neve ? 0xc9ced2 : 0xa29f96, .95), "granito"); vestir(M.bronze, "granito", { soRelevo: true, relevo: .5 });
  M.arame = new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: .6, map: B.textura(B.tela(128, 128, (g) => { g.clearRect(0, 0, 128, 128); g.strokeStyle = "rgba(96,84,70,.85)"; g.lineWidth = 6; for (const [a, b, c, d] of [[0, 0, 64, 32], [64, 32, 128, 0], [64, 32, 64, 96], [64, 96, 0, 128], [64, 96, 128, 128]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); } })) }); M.arame.map.repeat.set(30, 26); // a tela dos nichos do portão
  let zona = "salao", destino = L; const T = { por(g, m, mx = null, o = {}) { if (m.userData.veste) { g = g.index ? g.toNonIndexed() : g.clone(); if (mx) g.applyMatrix4(mx); if (!g.attributes.normal) g.computeVertexNormals(); medir(g, m.userData.veste); mx = null; o = { ...o, metros: 0 }; } if (!m.vertexColors) { destino.por(g, m, mx, o); return; } const q = g.index ? g.toNonIndexed() : g.clone(); if (mx) q.applyMatrix4(mx); if (!q.attributes.normal) q.computeVertexNormals(); destino.por(S.iluminar(q, zona), m, null, o); } }; Object.assign(T, B.formas(T.por));
  S.construir(T, M, { zona: (n) => { zona = n; }, porFora: true });

  // ---------- chão: lajes claras no caminho do meio, pedrisco nos lados, cerca viva em volta ----------
  const lajes = B.textura(B.tela(1024, 1024, (g) => { g.fillStyle = neve ? "#dfe5ea" : "#8d8a83"; g.fillRect(0, 0, 1024, 1024); for (let j = 0; j < 8; j++) for (let i = -1; i < 5; i++) { const v = rnd(-11, 11) + (neve ? 58 : 0); g.fillStyle = `rgb(${178 + v},${175 + v},${167 + v})`; g.fillRect(i * 256 + (j % 2) * 128 + 3, j * 128 + 3, 250, 122); } for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${acaso() < .5 ? "255,255,255" : "40,38,34"},${rnd(.02, .09)})`; g.fillRect(rnd(0, 1024), rnd(0, 1024), rnd(1, 4), rnd(1, 3)); } }), true);
  const mLaje = new THREE.MeshStandardMaterial({ map: lajes, roughness: chuva ? .35 : .9 }), calcada = B.textura(B.tela(1024, 1024, (g) => { g.fillStyle = neve ? "#c9d1d8" : "#625e58"; g.fillRect(0, 0, 1024, 1024); // pedras cortadas em fiadas, cada uma de um tom
    for (let j = 0; j < 12; j++) { const y = j * 1024 / 12; for (let x = -(j * 53 % 90); x < 1024;) { const w = 74 + (j * 37 + Math.round(x + 90) * 13) % 58, v = rnd(-15, 15) + (neve ? 66 : 0) - (acaso() < .1 ? 20 : 0), [r, q, k] = [148 + v + rnd(-5, 6), 142 + v, 133 + v + rnd(-5, 4)]; g.fillStyle = `rgb(${r},${q},${k})`; g.fillRect(x + 2, y + 2, w - 4, 1024 / 12 - 4); g.fillStyle = "rgba(255,255,255,.09)"; g.fillRect(x + 2, y + 2, w - 4, 3); g.fillStyle = "rgba(0,0,0,.1)"; g.fillRect(x + 2, y + 1024 / 12 - 6, w - 4, 4); x += w; } }
    for (let i = 0; i < 15000; i++) { g.fillStyle = `rgba(${acaso() < .5 ? "255,250,240" : "30,28,24"},${rnd(.03, .13)})`; g.fillRect(rnd(0, 1024), rnd(0, 1024), rnd(1, 4), rnd(1, 3)); } if (!neve) for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(74,92,46,${rnd(.1, .35)})`; g.fillRect(rnd(0, 1024), (acaso() * 12 | 0) * 1024 / 12 - 3, rnd(6, 38), 5); } }), true), mPedrisco = new THREE.MeshStandardMaterial({ map: calcada, roughness: chuva ? .4 : .93 });
  if (!neve) { mPedrisco.color.set(0xa3a099); vestir(mPedrisco, "calcada"); mLaje.color.set(0x9f9b92); vestir(mLaje, "laje"); if (chuva) { mPedrisco.roughness = .5; mLaje.roughness = .45; } }
  T.bloco(-14, -.2, -15, 196, .2, 200, mPedrisco, { metros: 6 }); T.bloco(-14, -.2, 119.8, 196, .195, 69.6, mPedrisco, { metros: 6 }); T.bloco(0, -.19, 135, 10.4, .2, 290, mLaje, { metros: 7 }); T.bloco(-8, -.19, 16.8, 50, .195, 4.4, mLaje, { metros: 7 }); T.bloco(0, -.19, -10, 24, .195, 4, mLaje, { metros: 7 });
  T.por(new THREE.CircleGeometry(900, 40).rotateX(-Math.PI / 2), tinta(neve ? 0xdfe5ea : 0x8b8a84, 1), B.matriz(0, -.22, 0), { sombra: false });
  { // manchas largas: por onde se pisa mais fica claro, nos cantos junta pó e umidade
    const [a, b, c, d] = PATIO, m = new THREE.MeshStandardMaterial({ map: B.textura(B.tela(1024, 1024, (g) => { for (let i = 0; i < 150; i++) { const x = rnd(0, 1024), y = rnd(0, 1024), r = rnd(20, 130), q = g.createRadialGradient(x, y, 0, x, y, r), t = acaso(); q.addColorStop(0, `rgba(${t < .5 ? "38,34,30" : t < .75 ? "96,78,54" : "214,206,190"},${rnd(.06, .22)})`); q.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); } for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(28,26,24,${rnd(.12, .3)})`; g.beginPath(); g.ellipse(rnd(0, 1024), rnd(0, 1024), rnd(1.5, 6), rnd(1, 4), rnd(0, 3), 0, 7); g.fill(); } })), transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, opacity: neve ? .35 : 1 }), o = new THREE.Mesh(new THREE.PlaneGeometry(b - a, d - c).rotateX(-Math.PI / 2), m); o.position.set((a + b) / 2, .008, (c + d) / 2); o.receiveShadow = true; cena.add(o); }
  const agua = chuva && chaoMolhado(cena, 0, { forca: .85 }); if (agua) agua.molhar(mLaje, mPedrisco);
  const folhagem = criarFolhagem(cena, { neve, est, rnd, corpo: (g, mx) => T.por(g, mSebe, mx, { metros: 1.4 }) });
  const mSebe = new THREE.MeshStandardMaterial({ map: neve ? B.chaoTex("#c9d6d2", ["#eef3f4", "#5a7350", "#dfe8e8"], rnd) : B.chaoTex("#30451f", ["#40592a", "#223315", "#4c6a34"], rnd), roughness: 1 }), sebe = (x0, z0, x1, z1) => { const x = (x0 + x1) / 2, z = (z0 + z1) / 2, w = Math.abs(x1 - x0), d = Math.abs(z1 - z0); T.bloco(x, 0, z, w + 1, .3, d + 1, M.pedra0, { metros: 2 }); folhagem.sebe(x, .3, z, w + .7, .95, d + .7); };
  const [X0, X1, Z0, Z2] = PATIO; sebe(X1 + .6, Z0 - .6, X1 + .6, PASSAGENS.leste[0][0]); sebe(X1 + .6, PASSAGENS.leste[0][1], X1 + .6, PASSAGENS.leste[1][0]); sebe(X1 + .6, PASSAGENS.leste[1][1], X1 + .6, Z2 + .6); sebe(X0 - .6, Z0 - .6, X0 - .6, PASSAGENS.oeste[0]); sebe(X0 - .6, -.4, X0 - .6, 2); sebe(X0 - .6, 15, X0 - .6, 19); sebe(16, Z2 + .6, X1 + .6, Z2 + .6); sebe(X0 - .6, Z2 + .6, -30, Z2 + .6);

  // ---------- frente do salão ----------
  zona = "salao";
  for (let i = 0; i < DEG.n; i++) T.bloco(0, i * DEG.e, (DEG.z0 - i * DEG.passo + Z1) / 2, DEG.m * 2, DEG.e, DEG.z0 - i * DEG.passo - Z1, M.pedra, { metros: 2.2 });
  for (const s of [-1, 1]) { T.por(new THREE.BoxGeometry(.5, .5, Math.hypot(DEG.z0 - Z1, PISO) + .4), M.pedra, B.matriz(s * (DEG.m + .25), PISO / 2 + .25, (DEG.z0 + Z1) / 2, Math.atan2(PISO, DEG.z0 - Z1), 0, 0), { metros: 2 }); T.bloco(s * (DEG.m + .25), 0, (DEG.z0 + Z1) / 2 - 1.2, .48, PISO * .5, 4, M.pedra); }
  for (const x of [-2.4, 2.4]) { const r = .035, z0 = DEG.z0 + .2, z1 = Z1 - .1; T.barra([x, .95, z0], [x, PISO + .95, z1], r, M.polido); for (const [z, y] of [[z0, 0], [(z0 + z1) / 2, chao(0, (z0 + z1) / 2)], [z1, PISO]]) T.bloco(x, y, z, .06, .97 + (z === z0 || z === z1 ? 0 : .02), .06, M.ferro); } // corrimões
  montarPorFora({ T, M, tinta, noite, neve });
  // colunas da varanda (kōhai) e da parede, vigas e plaquinhas brancas entre elas
  const coluna = (x, z, r, h) => { T.cilindro(x, PISO, z, r, r, h, M.verm, { lados: 18 }); T.cilindro(x, PISO, z, r * 1.25, r * 1.35, .22, M.ouro, { lados: 18 }); };
  const VAOS = [-17, -12.6, -8, -2.9, 2.9, 8, 12.6, 17];
  for (const x of [-8, -2.9, 2.9, 8]) coluna(x, FRENTE + 2.2, .34, 8.4);
  for (const x of VAOS) { coluna(x, FRENTE, .32, 8.4); T.barra([x, ALTO - 1.1, FRENTE], [x, ALTO - 1.1, FRENTE + 2.4], .16, M.verm, { quadrada: true }); }
  for (const [y, a] of [[ALTO - .55, .42], [ALTO - 1.9, .46], [ALTO - 3.1, .3]]) T.bloco(0, y, FRENTE, LARG + .6, a, .36, M.verm);
  T.bloco(0, ALTO - 1.45, FRENTE - .06, LARG, .9, .12, M.branco); T.bloco(0, ALTO - 2.7, FRENTE - .06, LARG, .8, .12, M.branco);
  for (const y of [ALTO - .7, ALTO - 1.55]) T.bloco(0, y, FRENTE + 2.2, 17, .42, .34, M.verm);
  for (let i = 0; i < 24; i++) { const x = -16.6 + i * 1.443; T.bloco(x, ALTO - 1.45, FRENTE + .02, .16, .9, .16, M.verm); } // peças entre as vigas
  for (const s of [-1, 1]) { // os dois vãos das pontas são fechados: parede branca e treliça verde-escura
    const x = s * 14.8; T.bloco(x, PISO, FRENTE - .1, 4.1, 5.4, .14, M.branco); T.bloco(x, PISO + 1.2, FRENTE + .02, 2.9, 2.5, .1, tinta(0x24463b, .7)); for (let i = 0; i < 12; i++) T.bloco(x - 1.35 + i * .245, PISO + 1.2, FRENTE + .09, .07, 2.5, .05, tinta(0x3b6a59, .7)); T.bloco(x, PISO + .5, FRENTE + .02, 4.1, .3, .2, M.verm); }
  // tábuas verticais nas colunas do meio, com os versos dourados
  const tabua = (t) => new THREE.MeshStandardMaterial({ map: B.letreiro([t], { w: 128, h: 1024, fundo: "#15100d", cor: "#e6c364", emPe: true, fonte: B.MINCHO, borda: "#8a6a2c" }), roughness: .55 }); for (const [s, t] of [[-1, "佛身円満無背相"], [1, "十方来人皆対面"]]) { T.bloco(s * 2.9, PISO + 2.3, FRENTE + 2.56, .62, 4.5, .08, M.preto); T.por(new THREE.PlaneGeometry(.56, 4.4), tabua(t), B.matriz(s * 2.9, PISO + 4.55, FRENTE + 2.61)); }
  // a grande lanterna vermelha, da ponte Shinbashi: 志ん橋
  const mLant = new THREE.MeshStandardMaterial({ map: B.textura(B.tela(2048, 1024, (g, w, h) => { g.fillStyle = "#c9281c"; g.fillRect(0, 0, w, h); for (let y = 20; y < h; y += 38) { g.fillStyle = "rgba(60,5,5,.3)"; g.fillRect(0, y, w, 5); g.fillStyle = "rgba(255,170,130,.12)"; g.fillRect(0, y + 8, w, 8); } g.textAlign = "center"; g.textBaseline = "middle"; for (const cx of [512, 1536]) { g.strokeStyle = "#f4ead8"; g.lineWidth = 16; g.fillStyle = "#120d0b"; g.lineJoin = "round"; [..."志ん橋"].forEach((l, i) => { g.font = `900 262px ${B.MINCHO}`; const y = h / 2 + (i - 1) * 246; g.strokeText(l, cx, y); g.fillText(l, cx, y); }); } })), roughness: .7, emissive: 0xff3a1c, emissiveIntensity: noite ? .5 : .16 });
  { const y = PISO + 3.1, z = FRENTE + 1.1; T.por(B.geoLanterna(1.75, 4.1, true), mLant, B.matriz(0, y, z, 0, -Math.PI / 2, 0)); B.fundoDeLanterna(T, 0, y, z, 1.75, { ouro: M.ouro, escuro: M.preto }); T.cilindro(0, y + 4, z, .96, 1.08, .4, M.preto, { lados: 28 }); T.cilindro(0, y + 4.4, z, .05, .05, ALTO - y - 4.4, M.ferro);
    for (const s of [-1, 1]) { const m = new THREE.MeshStandardMaterial({ map: B.texLanterna("奉納", "#f3dfb4", "#1c1511", "#7a1a12"), emissive: 0xffb060, emissiveIntensity: noite ? .7 : .2, roughness: .8 }); aoVento(m, PISO + 5.8, .012); for (const x of [5.4, 10.3]) { T.por(B.geoLanterna(.55, 1.7), m, B.matriz(s * x, PISO + 4.1, FRENTE + .9)); T.cilindro(s * x, PISO + 5.8, FRENTE + .9, .03, .03, ALTO - PISO - 6.4, M.ferro); } } }

  // ---------- o que se repete nos balcões: placas, gavetas numeradas do omikuji e a cortina ----------
  const placaB = uma((t, w = 512) => new THREE.MeshStandardMaterial({ map: B.letreiro([t], { w, h: 128, fundo: "#8f1f16", cor: "#f3e3b8", fonte: B.MINCHO, borda: "#d2a548" }), roughness: .7, emissive: 0xff9a50, emissiveIntensity: noite ? .12 : 0 })), mGav = new THREE.MeshStandardMaterial({ map: B.textura(B.tela(1024, 256, (g, w, h) => { g.fillStyle = "#8d6a45"; g.fillRect(0, 0, w, h); for (let j = 0; j < 5; j++) for (let i = 0; i < 20; i++) { const x = i * 51.2, y = j * 51.2; g.fillStyle = "#a98357"; g.fillRect(x + 3, y + 3, 45, 45); g.fillStyle = "#2a1c12"; g.font = `700 17px ${B.MINCHO}`; g.textAlign = "center"; g.fillText(String(j * 20 + i + 1), x + 25, y + 23); g.beginPath(); g.arc(x + 25, y + 35, 3.4, 0, 7); g.fill(); } })), roughness: .75 });
  const mCortina = new THREE.MeshStandardMaterial({ map: B.textura(B.tela(640, 96, (g, w, h) => { ["#2f7f55", "#6a3a86", "#f4efe4", "#c8281e", "#e9b52e"].forEach((c, _, l) => { const i = l.indexOf(c); for (let k = 0; k < 4; k++) { g.fillStyle = c; g.fillRect((k * 5 + i) * 32, 0, 32, h); const q = g.createLinearGradient((k * 5 + i) * 32, 0, (k * 5 + i + 1) * 32, 0); q.addColorStop(0, "rgba(0,0,0,.3)"); q.addColorStop(.5, "rgba(255,255,255,.14)"); q.addColorStop(1, "rgba(0,0,0,.3)"); g.fillStyle = q; g.fillRect((k * 5 + i) * 32, 0, 32, h); } }); })), roughness: .85 }); // a cortina das cinco cores budistas

  for (const m of [mGav, mCortina]) { m.emissive.set(0xffffff); m.emissiveMap = m.map; m.emissiveIntensity = noite ? .3 : .06; }

  // ---------- por dentro: o vão de fora, a caixa de ofertas e o altar fechado ----------
  T.bloco(0, PISO + 7.4, -34.5, LARG, .3, 27, M.preto);
  for (const s of [-1, 1]) { for (const z of [-27.5, -31.5]) coluna(s * 5.4, z, .3, 7.4); T.bloco(s * 11.2, PISO, -31.6, 11.4, 7.4, .2, M.vermE); T.bloco(s * 11.2, PISO + 2.8, -31.48, 11.4, .25, .1, M.ouro); for (let i = 0; i < 6; i++) T.bloco(s * (6.5 + i * 1.9), PISO + .6, -31.46, 1.5, 1.9, .06, M.madeira); }
  { const { x, z, w, d } = CAIXA; const y = PISO, mRipa = tinta(0x9a7350, .6); // a caixa: madeira escura, cantos de metal e ripas por cima, por onde a moeda cai
    for (const s of [-1, 1]) { T.bloco(x, y, z + s * (d / 2 - .06), w, .82, .12, M.madeira); T.bloco(x + s * (w / 2 - .06), y, z, .12, .82, d, M.madeira); for (const t of [-1, 1]) T.bloco(x + s * (w / 2 - .02), y, z + t * (d / 2 - .02), .1, .86, .1, M.ouro); }
    T.bloco(x, y + .3, z, w - .2, .04, d - .2, new THREE.MeshBasicMaterial({ color: 0x060403 })); for (let i = 0; i < 6; i++) T.por(new THREE.BoxGeometry(w - .2, .062, .062), mRipa, B.matriz(x, y + .8, z + (i / 5 - .5) * (d - .32), Math.PI / 4, 0, 0)); for (const s of [-1, 0, 1]) T.bloco(x + s * (w / 2 - .12), y + .7, z, .1, .08, d - .1, M.madeira);
    T.por(new THREE.PlaneGeometry(1.5, .5), new THREE.MeshStandardMaterial({ map: B.letreiro(["奉納"], { w: 384, h: 128, fundo: "#5e402c", cor: "#e6c364", fonte: B.MINCHO }), roughness: .7 }), B.matriz(x, y + .42, z + d / 2 + .004)); }
  T.bloco(0, PISO, -27.6, 10.4, .9, .12, M.verm); T.bloco(0, PISO, -30.5, 10.4, .35, 5.4, M.madeira); // a divisa e o tablado de dentro
  const mOuroA = new THREE.MeshStandardMaterial({ color: 0xcf9d3c, roughness: .35, metalness: .75, emissive: 0xc8802a, emissiveIntensity: .35 });
  T.bloco(0, PISO + .35, -36.4, 19.4, 7, .2, mOuroA); for (let i = -8; i <= 8; i++) T.bloco(i * 1.2, PISO + .35, -36.25, .1, 7, .1, M.vermE); // painéis dourados
  const salao = montarSalao({ cena, T, M, tinta, luzente, noite, rnd, mGavetas: mGav, mCortina, placa: placaB });

  const luz = (x, y, z, cor, f, d) => { const l = new THREE.PointLight(cor, f, d, 1.6); l.position.set(x, y, z); cena.add(l); };
  const gravadas = [], fixa = (x, y, z, c, f, d) => gravadas.push({ pos: [x, y, z], cor: new THREE.Color(c).toArray().map(k => k * f), alcance: d, queda: 1.6 }); // estas só existem na gravação (luz-templo.js)
  fixa(0, PISO + 4.6, -32.9, 0xffd2a0, noite ? 60 : 62, 18); fixa(0, PISO + 5.4, -25, 0xffdcb4, noite ? 62 : 58, 20); for (const s of [-1, 1]) { fixa(s * 11.2, PISO + 2.8, -28.6, 0xffe2bc, noite ? 22 : 24, 10); fixa(s * 11.2, PISO + 5.4, -24.4, 0xffdcb4, noite ? 40 : 40, 14); fixa(s * 5.6, 5.4, 54.4, 0xffdcb4, noite ? 20 : 16, 16); fixa(s * 8.1, 4.4, 58.1, 0xfff0dc, noite ? 46 : 60, 8); } // a última é a luz do nicho do guardião
  if (noite) for (const [x, y, z, f, d] of [[0, PISO + 4, FRENTE + 7, 90, 30], [0, 3.6, 27, 60, 24], [0, 4.6, 48, 70, 24]]) luz(x, y, z, 0xffb070, f, d);
  const postes = [[-20.6, 21], [-29.6, 12], [18.4, 13.4]]; for (const [x, z] of postes) { // ferro fundido: pé em degraus, haste fina, quatro braços em curva com o globo encaixado no copo, e um globo no alto
    const perfil = [[.3, 0], [.3, .1], [.25, .14], [.25, .5], [.19, .56], [.15, .7], [.17, .76], [.1, .84], [.075, 2.4], [.09, 2.43], [.09, 2.5], [.065, 2.54], [.055, 4], [.1, 4.04], [.1, 4.12], [.05, 4.16], [.045, 4.55], [.12, 4.62], [.13, 4.68], [0, 4.68]], globo = noite ? luzente(0xffdca8, 1.6) : tinta(0xf0ece2, .35);
    T.por(new THREE.LatheGeometry(perfil.map(p => new THREE.Vector2(...p)), 16), M.ferro, B.matriz(x, 0, z)); T.por(new THREE.SphereGeometry(.2, 18, 14), globo, B.matriz(x, 4.86, z)); T.cilindro(x, 5.05, z, .015, .05, .1, M.ferro, { lados: 8 });
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4, p = (r, y) => new THREE.Vector3(x + Math.cos(a) * r, y, z + Math.sin(a) * r); T.por(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([p(.03, 3.7), p(.2, 3.62), p(.42, 3.72), p(.56, 3.95), p(.56, 4.1)]), 14, .022, 7), M.ferro); const o = p(.56, 0); T.cilindro(o.x, 4.08, o.z, .12, .04, .09, M.ferro, { lados: 12 }); T.por(new THREE.SphereGeometry(.17, 16, 12), globo, B.matriz(o.x, 4.31, o.z)); T.cilindro(o.x, 4.47, o.z, .012, .045, .08, M.ferro, { lados: 8 }); } }
  if (noite) for (const [x, z] of postes) { luz(x, 5.2, z, 0xffc890, 130, 34); }

  const incensario = montarIncensario({ cena, T, ...FUMO, noite, rnd, acaso }); anim.push(incensario); // o caldeirão de incenso (jōkōro), com a fumaça

  // ---------- balcões: amuletos, papel da sorte e incenso ----------
  zona = "barracas"; const mPapel = new THREE.MeshStandardMaterial({ map: B.texLanterna("浅草寺", "#f3dfb4", "#1c1511", "#7a1a12"), emissive: 0xffb060, emissiveIntensity: noite ? .8 : .12, roughness: .8 }); aoVento(mPapel, 3.17, .05);
  const feira = montarBarracas({ T, M, tinta, luzente, noite, rnd, placa: placaB, mGavetas: mGav, mCortina });
  PLANTA.barracas.forEach(({ x, z, w, d }, q) => { const s = Math.sign(x), a = w / 2 - 1.3, b = d / 2 - 1.1, n = Math.round(d / 2.9), passo = 2 * b / n, frente = x - s * a, gira = -s * Math.PI / 2; T.bloco(frente + s * .5, .16, z, .8, .85, 2 * b - .7, M.madeira); T.bloco(frente + s * .5, .98, z, .9, .04, 2 * b - .6, tinta(0xa3201a, .5));
    for (let i = 0; i < n; i++) { const zz = z - b + (i + .5) * passo; T.por(new THREE.PlaneGeometry(1.9, .4), placaB(["御守", "おみくじ", "御線香"][q]), B.matriz(frente - s * .125, 3.06, zz, 0, gira, 0)); T.por(B.geoLanterna(.24, .62), mPapel, B.matriz(frente - s * .5, 2.55, zz + passo / 2 - .1));
      if (q === 2) for (let k = 0; k < 8; k++) T.bloco(frente + s * .5, 1.02, zz - .9 + k * .26, .34, .1, .12, tinta([0x4c6b45, 0x7a3b2a, 0xd9c79a][k % 3], .9)); } });
  // a fonte de lavar as mãos: bacia de pedra de oito lados, com a figura de bronze no meio e as conchas de bambu na borda
  { const { x, z } = PLANTA.fonte, agua = new THREE.MeshStandardMaterial({ color: 0x24505a, roughness: .08, metalness: .2 }), bambu = tinta(0xc9a86a, .7); T.cilindro(x, 0, z, 2.3, 2.4, .16, M.pedra, { lados: 8 }); T.por(new THREE.LatheGeometry([[1.5, .5], [1.5, .84], [1.86, .84], [1.92, .74], [1.8, .16]].map(p => new THREE.Vector2(...p)).reverse(), 8), M.pedra, B.matriz(x, 0, z)); T.por(new THREE.CircleGeometry(1.52, 8).rotateX(-Math.PI / 2), agua, B.matriz(x, .74, z, 0, Math.PI / 8, 0));
    T.cilindro(x, .5, z, .5, .7, .9, M.bronze, { lados: 8 }); T.por(new THREE.LatheGeometry([[.4, 0], [.36, .5], [.3, .95], [.34, 1.25], [.12, 1.42], [.15, 1.52], [.17, 1.66], [.1, 1.8], [0, 1.86]].map(p => new THREE.Vector2(...p)), 18), M.bronze, B.matriz(x, 1.4, z)); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, c = Math.cos(a), t = Math.sin(a); T.barra([x + c * .55, 1.15, z + t * .55], [x + c * .95, 1.08, z + t * .95], .04, M.bronze); T.barra([x + c * .95, 1.08, z + t * .95], [x + c * 1, .74, z + t * 1], .012, tinta(0xcfe4ea, .1), { lados: 5 }); for (const o of [-.16, .16]) { if (k === 1 && o > 0) continue; const c = Math.cos(a + o), t = Math.sin(a + o); T.barra([x + c * 1.44, .87, z + t * 1.44], [x + c * 1.98, .89, z + t * 1.98], .012, bambu, { lados: 5 }); T.cilindro(x + c * 1.42, .85, z + t * 1.42, .05, .044, .075, bambu, { lados: 12 }); T.cilindro(x + c * 1.42, .922, z + t * 1.42, .042, .042, .004, tinta(0x3a4a48, .1), { lados: 12 }); } } }

  anim.push(conchaEsquecida({ cena, T, tinta, x: PLANTA.fonte.x, z: PLANTA.fonte.z, noite }), papelDoMenino({ cena, x: VARAIS[1][0] - 1.18, z: VARAIS[1][1] + .02 })); marcasDeUso({ cena, T, DEG, PISO, chuva, neve, CAIXA });

  // ---------- suporte onde se amarram os papéis de azar ----------
  const varais = montarVarais({ cena, T, M, tinta, rnd, acaso, placa: placaB, lugares: VARAIS });

  // ---------- portão Hōzōmon, visto do pátio: as sandálias de palha gigantes (waraji) e as lanternas ----------
  zona = "portao"; { const { z } = PLANTA.portao, zf = z - 4.25; for (const s of [-1, 1]) { T.por(new THREE.SphereGeometry(1, 20, 14).scale(.86, 2.25, .24), M.palha, B.matriz(s * 8.5, 3.25, zf)); for (let k = -11; k <= 11; k++) { const c = Math.sqrt(1 - (k / 12.4) ** 2); T.por(new THREE.CylinderGeometry(.055, .055, 1.6 * c, 6).rotateZ(Math.PI / 2), k % 2 ? M.corda : M.palha, B.matriz(s * 8.5, 3.25 + k * .18, zf - .24 * c)); } for (const q of [-1, 1]) for (let k = 0; k < 6; k++) { const f = (t) => [s * 8.5 + q * .72 * Math.cos(t * 1.45) ** .8, 2.7 + t * 1.75, zf - .22 - .2 * Math.sin(t * Math.PI / 2)]; T.barra(f(k / 6), f((k + 1) / 6), .075, M.corda); }
      T.por(B.geoLanterna(.62, 2.5), M.bronze, B.matriz(s * 4.6, 3.7, z)); T.cilindro(s * 4.6, 6.2, z, .04, .04, 1.4, M.ferro); }
    T.por(B.geoLanterna(1.35, 3.6, true), new THREE.MeshStandardMaterial({ map: B.texLanterna("小舟町", "#c9281c", "#f3e3b8", "#1c1511"), roughness: .75, emissive: 0xff3a1c, emissiveIntensity: noite ? .5 : .12 }), B.matriz(0, 2.9, z, 0, Math.PI, 0)); B.fundoDeLanterna(T, 0, 2.9, z, 1.35, { ouro: M.ouro, escuro: M.preto }); T.cilindro(0, 6.46, z, .7, .8, .24, M.ouro, { lados: 28 }); T.cilindro(0, 6.7, z, .05, .05, .9, M.ferro); }

  // os dois guardiões Niō, nos nichos do lado da rua, cada um com um gesto; a placa de madeira conta quem são
  const guardioes = Promise.all([["nio-un", -1], ["nio-a", 1]].map(([n, s]) => abrir(n).then(m => { if (!m) return; const o = m.clone(); o.position.set(s * 8.5 + s * .06, .48, PLANTA.portao.z + 2.1); o.scale.multiplyScalar(1.12); o.traverse(k => { if (k.isMesh) k.castShadow = k.receiveShadow = true; }); cena.add(o); })));
  zona = "portao"; for (const s of [-1, 1]) T.por(new THREE.PlaneGeometry(.62, .36), new THREE.MeshStandardMaterial({ map: B.letreiro(["仁王尊像"], { w: 384, h: 224, fundo: "#c9a26a", cor: "#2a1c12", fonte: B.MINCHO }), roughness: .8 }), B.matriz(s * 9.72, 1.96, PLANTA.portao.z + 4.16));

  // ---------- árvores: as do pátio têm canteiro de pedra; as de longe são só a copa ----------
  const mTerra = new THREE.MeshStandardMaterial({ map: B.chaoTex(neve ? "#dfe5ea" : "#5d4c37", neve ? ["#eef2f5", "#c8d0d6"] : ["#6d5a42", "#4a3c2b", "#776449"], rnd), roughness: 1 });
  const perto = [], jardim = [], longe = [], medias = [], canteiros = []; for (const a of S.ARVORES) if (naVolta(a.x, a.z, -1.4) || limpa(a.x, a.z)) continue; else if (Math.hypot(a.x + 3, a.z - 15) < 45) perto.push(a); else if (a.z > -60 && a.z < 50 && a.x > -80 && a.x < 80) jardim.push(a); else if (a.x > -56 && a.x < 56 && (a.z < -60 && a.z > -113 || a.z > 50)) continue; else if (a.x > -82 && a.x < 86 && (a.z < -50 || a.x > 50) && a.z > -124 && a.z < 112) medias.push(a); else longe.push(a);
  for (const { x, z } of perto) if (x > X0 && x < X1 && z > Z0 && z < Z2) { canteiros.push([x, z]); canteiroRedondo({ T, M, mTerra, rnd, x, z, r: 1.45 }); for (const [a, b, e] of [[-.75, .5, .5], [.62, .72, .44], [.68, -.62, .5], [-.62, -.7, .42], [-1, -.1, .32]]) folhagem.moita(x + a, .36 + e * .3, z + b, e); }
  const lug = (l) => l.map(({ x, z, e }) => [x, 0, z, e * 1.25]), folha = neve ? "neve" : null;
  B.arvores(cena, lug(perto.filter(a => a.perene)), { folha: folha || "verde", semente: 21, densidade: .7 }); B.arvores(cena, lug(perto.filter(a => !a.perene)), { forma: est === 0 ? "sakura" : "alta", folha: folha || ["sakura", "verde", "seca", null][est], semente: 22, densidade: .7 });
  // no jardim e a leste: pinheiros podados, bordos e cedros
  const pinho = jardim.filter((a, i) => a.x < 0 ? a.perene : i % 3), outras = jardim.filter(a => !pinho.includes(a)); B.arvores(cena, pinho.map(({ x, z, e }) => [x, chaoDoRedor(x, z), z, e * 1.02]), { forma: "pinho", folha: folha || "pinho", semente: 23, moldes: 3 }); B.arvores(cena, outras.map(({ x, z, e }) => [x, chaoDoRedor(x, z), z, e * 1.5]), { forma: "bordo", folha: folha || ["sakura", "verde", "momiji", null][est], semente: 24, densidade: .6, moldes: 2, luzPropria: noite ? .14 : .06 });
  medias.forEach((a, i) => { a.k = i; }); B.arvores(cena, medias.filter(a => a.k % 3).map(({ x, z, e }) => [x, 0, z, e * 1.3]), { forma: "alta", folha: folha || "verde", semente: 25, densidade: .8 }); B.arvores(cena, medias.filter(a => a.k % 3 === 0).map(({ x, z, e }) => [x, 0, z, e * 1.3]), { forma: "alta", folha: folha || ["broto", "verde", "ginkgo", null][est], semente: 26, densidade: .8, moldes: 2 });
  B.mata(cena, longe.flatMap(({ x, z, e }) => [[x, 5.4 * e, z, 4 * e], [x + 1.6, 7.6 * e, z - 1, 2.9 * e]]), neve ? ["#e9eff2", "#c6d3cf"] : est === 2 ? ["#4d6b35", "#a8742f", "#8a7a34"] : ["#4d6b35", "#5f8040", "#466238"]); for (const { x, z, e } of longe) T.cilindro(x, 0, z, .22, .34, 3.4 * e, M.madeira, { lados: 6 });

  // ---------- em volta: o jardim, o lado leste e o chão ----------
  zona = "redor"; const prontos = criarProntos(cena, { noite }), redor = montarRedor({ cena, T, M, tinta, luzente, noite, neve, est, rnd, acaso, placa: placaB, mSebe, sebe, mLaje, prontos, folhagem, temBone: !sit.boneDevolvido });
  const cantos = B.criarLotesPorCanto(cena, (x, z) => x < -33 && z > -56 && z < 34 ? (x < -90 ? "oeste-longe" : "oeste") : z > 84 && x < 40 ? "largo" : z > 101 ? "parque" : z < -50 ? (x < -28 ? "danjuro" : x < 28 ? "atras" : "leste-n") : z < 34 ? "leste" : x < 30 ? "budas" : x < 55 ? "heinai" : "benten"), rumo = { alvo: L, por: (...a) => rumo.alvo.por(...a) }; // os prédios do bairro e os de perto saem da mesma cidade, para dividir as fachadas
  const cidade = montarBairro({ cena, L: rumo, T, noite, tarde, neve, rnd, acaso, tinta }), volta = (destino = cantos, montarVolta({ cena, T, M, tinta, luzente, mLaje, mPedrisco, rnd, acaso, est, noite, tarde, neve, chuva, folhagem, prontos, C: (alvo) => { rumo.alvo = alvo; return cidade; } })); destino = L; if (!sit.gravar) volta.pessoas();

  // ---------- fora do templo: a rua das lojas e o bairro (nakamise.js), o hotel alto a oeste e a Skytree ----------
  zona = "redor"; const rua = montarNakamise({ cena, L, T, M, luzente, tinta, noite, tarde, neve, rnd, acaso }); montarLojasPorFora({ T, L, M, tinta, luzente, noite, neve }); B.predios(cena, [[-255, 24, 16, 46, 82]], { noite, tarde, semente: 12, y: -.2 });
  { const { x, z, alto } = PLANTA.skytree, k = 330 / Math.hypot(x, z), claro = noite ? { emissive: 0xffffff, emissiveIntensity: .75 } : {}, trelica = S.texSkytree(noite); S.skytree(L.por, { trelica: new THREE.MeshStandardMaterial({ map: trelica, roughness: .6, ...claro, ...(noite ? { emissiveMap: trelica } : {}) }), escuro: tinta(noite ? 0x4c4338 : 0x9fb0be, .6), luz: noite ? B.aceso(0xffeec4, 1) : tinta(0xe8eef2, .5), antena: noite ? B.aceso(0xd9b878, .9) : tinta(0xd5dde3, .5) }, x * k, -1, z * k, alto * k); }

  // ---------- gente ----------
  const n = noite ? .45 : chuva ? .7 : 1, q = (v) => Math.max(1, Math.round(v * n));
  // quem já reza, um pouco para os lados: de mãos juntas, de frente para o altar. No pátio, quem para nos balcões e quem olha o pagode.
  const rezando = noite ? [[-3.4, -23.6]] : [[-3.5, -23.6], [3.3, -23.4], [-7.2, -23.8]]; if (!sit.gravar) rezando.forEach(([x, z], i) => B.pessoa(cena, x, PISO, z, Math.PI, B.roupa(i * 2 + 1), { braco: "prece" }));
  const parados = [[-5.95, 24.2, -Math.PI / 2], [-5.95, 29.6, -Math.PI / 2], [5.95, 26, Math.PI / 2], [5.95, 31.2, Math.PI / 2], [-6.1, 6, -Math.PI / 2], [7, 6.4, Math.PI / 2], [9.4, 9.4, Math.PI], [-23.4, 34.5, -1.4], [-22.6, 34, -1.3], [-25.5, 20.5, -1.05], [21.4, 3, .9]].filter((_, i) => !noite || i % 2); if (!sit.gravar) parados.forEach(([x, z, g], i) => B.pessoa(cena, x, 0, z, g, i % 3 ? B.roupa(i + 3) : B.QUIMONOS[i % B.QUIMONOS.length], { quimono: !(i % 3) }));
  const fixos = (l, atende) => ({ n: l.length, parado: true, pose: (t, i) => ({ x: l[i][0], z: l[i][1], y: l[i][2], giro: l[i][3] + Math.sin(t * .3 + i * 2) * .14, d: 0, anda: 0 }), ...(atende ? { atende: true, tipo: (i) => ["q0", "comum", "senhora", "q1", "vestido"][i % 5] } : {}) });
  const vendem = [...salao.atende.map(([x, z, y, g]) => [x, z, y, g]), ...feira.atende, ...rua.atende, ...redor.atende, ...volta.atende], compram = [...rua.compra, ...redor.compra];
  const povo = sit.gravar ? { posicionar() {} } : B.gente(cena, [fixos(vendem, true), fixos(compram), ...redor.caminhos, ...volta.caminhos, { pts: [[-1.8, 68], [-1.8, FIM - 1]], n: q(20), larg: 1.9, vel: .75 }, { pts: [[1.8, 68], [1.8, FIM - 1]], n: q(20), larg: 1.9, vel: .75 }, { pts: [[4.1, 44], [4.1, -10]], n: 0, visita: true }, { pts: [[-4.1, 46], [-4.1, -10.6]], n: q(13), larg: .9, vel: .7 }, { pts: [[4.1, 46], [4.1, -10.6]], n: q(13), larg: .6, vel: .7 }, { pts: [[-4.8, -10], [-4.8, -22.6]], n: q(4), larg: 1.3, vel: .4 }, { pts: [[4.8, -10], [4.8, -22.6]], n: q(4), larg: 1.3, vel: .4 }, { pts: [[-15.6, 43], [-15.6, 17.5]], n: q(5), larg: .7, vel: .6 }, { pts: [[16, 43], [16, 17.5]], n: q(4), larg: .7, vel: .6 },
    { pts: [[-30.3, 21], [-30.3, 41]], n: q(5), larg: .8, vel: .5 }, { pts: [[-22, 16], [-31, 4], [-27, -14]], n: q(4), larg: .8, vel: .6 }, { pts: [[24.6, 44], [24.6, -14]], n: q(5), larg: .5, vel: .7 }], { chao, semente: 14, chuva, neve, quimonos: .3 });
  for (const t of [neve && ["neve", 2200, [.3, 1]], est === 0 && !chuva && !neve && ["petala", 260, [.16, 1]]].filter(Boolean)) B.caindo(cena, t[0], { n: t[1], centro: [0, 0, 14], area: [44, 14, 44] }).claridade(t[2][noite ? 0 : 1]);

  if (chuva) chover(cena, { luz: noite ? .5 : .85, coberto: [[-18, 18, -48, FRENTE + 3, ALTO], [-11, 11, S.PLANTA.portao.z - 4, S.PLANTA.portao.z + 4, 7], [-8, 8, S.PLANTA.kaminarimon.z - 3, S.PLANTA.kaminarimon.z + 3, 6]] }); // o salão e os dois portões são cobertos

  // ---------- por onde se anda ----------
  const parou = [...volta.parados.map(([x, z]) => [x, z, .32]), ...compram.map(([x, z]) => [x, z, .3]), ...rezando.map(([x, z]) => [x, z, .35]), ...parados.map(([x, z]) => [x, z, .35])];
  // Por onde se anda está gravado do próprio cenário (chao-do-templo.js): só para o jogador o que ele vê. Aqui entram as pessoas paradas, que mudam com a hora.
  const livre = (x, z, r = .25) => pisa(x, z, r) && !parou.some(([a, b, q]) => Math.hypot(x - a, z - b) < q + r * .5);
  const vida = vidaNoChao({ cena, T, M, tinta, noite, neve, chuva, est, rnd, acaso, livre, pombos: noite || chuva ? [] : POMBOS });
  folhagem.fechar({ noite }); L.fechar(); cantos.fechar(); const gravada = sit.gravar ? null : luzDoTemplo(noite); gravada?.ligar(cena);
  // A sombra do sol cobre um quadrado de 104 m, que vai à frente de quem olha. Ele anda de texel em texel do próprio mapa de sombra: assim nada pisca nem some a cada passo.
  { const { sol, dir } = ceu, c = new THREE.Vector3(), f = new THREE.Vector3(), lado = new THREE.Vector3(0, 1, 0).cross(dir).normalize(), cima = new THREE.Vector3().crossVectors(dir, lado).normalize();
    cena.onBeforeRender = (r, _, cam) => { const S = r.shadowMap, e = cam.matrixWorld.elements; cam.getWorldDirection(f); f.y = 0; if (f.lengthSq() < 1e-4) f.set(0, 0, -1); f.normalize();
      const longe = THREE.MathUtils.clamp(14 / Math.tan(cam.fov * Math.PI / 360), 26, 70), px = 104 / sol.shadow.mapSize.x, em = (v) => Math.round(v / px) * px; c.set(e[12] + f.x * longe, 0, e[14] + f.z * longe);
      if (!S.needsUpdate && !S.autoUpdate) { if (c.distanceTo(sol.target.position) < 9) return; S.needsUpdate = true; } // virou a cabeça: refaz já, sem esperar a vez
      const a = em(c.dot(lado)), b = em(c.dot(cima)), d = c.dot(dir); c.copy(lado).multiplyScalar(a).addScaledVector(cima, b).addScaledVector(dir, d); sol.target.position.copy(c); sol.position.copy(c).addScaledVector(dir, 90); sol.updateMatrixWorld(); sol.target.updateMatrixWorld(); }; }
  const pontos = [...feira.sorte, ...salao.sorte];
  const assuntos = [{ nome: "Salão do Sensō-ji", p: [0, PISO + 6, FRENTE], r: 8 }, { nome: "Pagode de cinco andares", p: [PLANTA.pagode.x, 18, PLANTA.pagode.z], r: 8 }, { nome: "Portão Hōzōmon", p: [0, 9, PLANTA.portao.z - 4], r: 7 }, { nome: "Lanterna vermelha", p: [0, PISO + 5.1, FRENTE + 1.1], r: 1.9 }, { nome: "Caldeirão de incenso", p: [FUMO.x, 1.7, FUMO.z], r: 1.3 }, { nome: "Fonte das mãos", p: [PLANTA.fonte.x, 1.9, PLANTA.fonte.z], r: 1.5 }];
  return {
    pronto: Promise.all([prontos.pronto(), redor.pronto(), vida.pronto(), prontas(), guardioes, volta.pronto(), gravada?.pronto]).then(() => gravada?.ligar(cena)), ceu, ev: ceu.ev, inicio: { x: .6, z: 43, giro: 0 }, saida: [0, 0, 49.6], volta: true, assuntos: [...assuntos, ...volta.assuntos], mirantes: { "Pagode de cinco andares": [-17, -7], "Salão do Sensō-ji": [1.5, 20] }, espelhos: agua ? [agua] : [], chao, livre, caixa: CAIXA, sorte: pontos, varais,
    alcancar: [["Caixa de ofertas", 0, CAIXA.z + 1.4], ["Incensário", 0, FUMO.z + 1.5], ["Balcão de omikuji", -5.4, 27], ["Suporte dos papéis", 14.6, -2.2], ["Fonte", 9.35, 10], ["Largo do pagode", -31, 34], ["Portão", 0, 49.6], ["Fim da rua das lojas", 0, FIM - 1], ["Ponte de pedra", -45, -12.5], ["Yōgōdō", -56, -51], ["Buda do jardim", -42, -21], ["Portão Nitenmon", 66, -5.5], ["Santuário Asakusa", 57.5, -56], ["Descanso", 36, 26], ["Balcão do salão", 11.2, -25.6], ...volta.alcancar],
    // cada canto tem o seu som: as vozes ficam na rua das lojas e nos balcões, a água na fonte, os monges no salão
    ouvir(x, z) { const em = (a, b, r, k) => Math.max(0, 1 - Math.max(0, Math.hypot(x - a, z - b) - k) / r), dentroDo = THREE.MathUtils.smoothstep(-z, 14, 23) * (Math.abs(x) < 18 ? 1 : 0) * (z > -58 ? 1 : .22), rua = THREE.MathUtils.smoothstep(z, 50, 72), jardim = THREE.MathUtils.smoothstep(-x, 30, 40);
      return { multidao: (noite ? .5 : 1) * (.55 + rua * 1.5 + .5 * em(0, 27, 12, 6) + .8 * em(-128, 0, 34, 14)) * (1 - .78 * dentroDo) * (1 - .6 * jardim), agua: Math.max(.6 * em(PLANTA.fonte.x, PLANTA.fonte.z, 9, 1.5), .5 * em(-55, -15, 16, 5)), sutra: (noite ? .5 : .75) * Math.max(dentroDo, .3 * em(0, -20, 18, 4)), folhas: .8 + jardim * 1.4 - .6 * dentroDo, ...(noite || chuva || neve ? {} : { passaros: Math.round(20 * (est >= 2 ? .3 : .55) * Math.max(em(0, -76, 26, 22), em(30, 54, 16, 9), em(42, -60, 14, 14), em(66, 88, 14, 8), em(66, 110, 12, 10), .8 * jardim)) / 20 }), ...(chuva ? { chuva: 1 - .65 * dentroDo } : {}), ...(noite && !chuva && !neve && est !== 3 ? { grilos: (.5 + jardim * .5) * (1 - .8 * dentroDo) * (1 - .5 * rua) } : {}) }; },
    soam: [{ nomes: ["moedas-1", "moedas-2"], x: CAIXA.x, z: CAIXA.z, alcance: 16, vol: .5, cada: noite ? [14, 34] : [4, 12] }, { nomes: ["gota"], x: PLANTA.fonte.x + .7, z: PLANTA.fonte.z + 1.8, alcance: 5, vol: .3, cada: [1.9, 1.9] }, ...volta.soam],
    gravadas, incensario: { x: FUMO.x, z: FUMO.z, acender: incensario.acender }, bone: redor.bone, amuletos: { x: -11.2, z: -27.2 },
    descartar: () => gravada?.descartar(),
    // perto da caixa de ofertas, de frente para ela; e no vão do Hōzōmon ou do Kaminarimon, para sair
    naCaixa: (x, z) => Math.abs(x) < 2.6 && z < CAIXA.z + 3 && z > CAIXA.z, naSaida: (x, z) => z > 47.6 && z < 52 && Math.abs(x) < 2.4 || z > S.PLANTA.kaminarimon.z - 3.4,
    posicionar(t) { povo.posicionar(t); for (const f of anim) f(t); for (const f of redor.anim) f(t); for (const f of volta.anim) f(t); vida.mover(t); }, perto: (x, z) => vida.assustar(x, z),
  };
}
