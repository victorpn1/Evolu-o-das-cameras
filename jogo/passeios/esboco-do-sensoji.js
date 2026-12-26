// RASCUNHO em volumes simples do que muda depois do teste de 26/12: o salão por fora, as duas entradas do oeste, o fim da rua das lojas, as lojas e o entorno do Benten-dō.
// Só aparece com sit.esboco. Sai quando o layout for aprovado e virar obra de verdade.
import * as THREE from "three";
import * as B from "./base.js";
import { PISO, LARG, PLANTA } from "./sensoji.js";

const PI = Math.PI;
export const RUA_A = [-112, -33, -7.8, -.4], RUA_B = [-112, -33, 5.4, 13.6]; // para a galeria Nishi-sandō; ao longo do prédio vermelho
const em = ([a, b, c, d], x, z, f = 0) => x > a - f && x < b + f && z > c - f && z < d + f;
export const limpa = (x, z) => em(RUA_A, x, z, .5) || em(RUA_B, x, z, .5) || x < -100 && z > -20 && z < 18 || x > 50 && z > 98 && z < 124;

export function montarEsboco({ cena, L, T: T0, M, tinta, cidade }) {
  const c = (h, r = .9) => tinta(h, r), v = c(0xa8322a, .7), ve = c(0x8a2620, .7), br = c(0xe6e2d8), pr = c(0x23262a), pd = c(0xb9b6ae), as = c(0x5a5b5e), tv = c(0x5d9079, .7), tc = c(0x72777b), mad = c(0x9a744c), sb = c(0x4d6b3a), gr = c(0x6d8a4c), ou = c(0xc9a045, .4), bz = c(0x3f5f55, .5);
  const T = B.formas((g, m, mx, o) => L.por(g, m, mx, o)), b = T.bloco, por = (g, m, x, y, z, rx = 0, ry = 0, rz = 0, a = 1, h = 1, e = 1) => L.por(g, m, B.matriz(x, y, z, rx, ry, rz, a, h, e));
  const texto = (l, x, y, z, w, h, g, { fundo = "#f1ede2", cor = "#1b1b1b", emPe = false } = {}) => { const k = Math.min(9, Math.max(w, h)) * 110, m = new THREE.MeshStandardMaterial({ roughness: .8, map: B.textura(B.tela(Math.round(k * w / Math.max(w, h)), Math.round(k * h / Math.max(w, h)), (q) => { const W = q.canvas.width, H = q.canvas.height; q.fillStyle = fundo; q.fillRect(0, 0, W, H); q.fillStyle = cor; q.textAlign = "center"; q.textBaseline = "middle"; const n = [...l].length, s = emPe ? Math.min(W * .8, H / n * .92) : Math.min(H * .74, W / n * .95); q.font = `800 ${s}px ${B.MINCHO}`; if (emPe) [...l].forEach((t, i) => q.fillText(t, W / 2, H * (i + .5) / n)); else q.fillText(l, W / 2, H / 2); })) }); por(new THREE.PlaneGeometry(w, h), m, x, y, z, 0, g, 0); };
  // telhado de duas águas, com a tábua vermelha do frontão: w ao longo da cumeeira, que corre em z (ou em x, deitado)
  const telha = (x, y, z, w, d, h, m, deitado = false) => { const G = (u, v, k) => B.matriz(x, y, z, 0, deitado ? 0 : PI / 2, 0).multiply(B.matriz(u, v, k)), inc = Math.atan2(h, d / 2), l = Math.hypot(h, d / 2) + .25; for (const s of [-1, 1]) L.por(new THREE.BoxGeometry(w, .16, l), m, G(0, h / 2, s * d / 4).multiply(B.matriz(0, 0, 0, s * inc, 0, 0))); L.por(new THREE.BoxGeometry(w + .1, .3, .36), m, G(0, h + .08, 0));
    const f = new THREE.Shape(); f.moveTo(-d / 2 + .4, 0); f.lineTo(d / 2 - .4, 0); f.lineTo(0, h - .15); for (const s of [-1, 1]) { L.por(new THREE.ShapeGeometry(f), br, G(s * (w / 2 - .5), 0, 0).multiply(B.matriz(0, 0, 0, 0, s * PI / 2, 0))); for (const t of [-1, 1]) L.por(new THREE.BoxGeometry(.12, .3, l), v, G(s * (w / 2 - .02), h / 2 - .16, t * d / 4).multiply(B.matriz(0, 0, 0, t * inc, 0, 0))); } };
  const casa = (x, z, w, d, h, m, tel = null, o = {}) => { b(x, 0, z, w, h, d, m); if (tel) telha(x, h, z, d + 1.2, w + 1.2, 1.9, tel, o.deitado); else b(x, h, z, w + .2, .4, d + .2, tc); for (let y = 3.6; y < h - 1.4; y += 3) { for (const s of [-1, 1]) { b(x, y, z + s * (d / 2 + .02), w * .78, 1.3, .06, pr); b(x + s * (w / 2 + .02), y, z, .06, 1.3, d * .78, pr); } } for (const s of [-1, 1]) { b(x, .1, z + s * (d / 2 + .02), w * .86, 2.3, .06, mad); b(x + s * (w / 2 + .02), .1, z, .06, 2.3, d * .86, mad); b(x, 2.6, z + s * (d / 2 + .5), w * .95, .12, 1, o.toldo || tv); b(x + s * (w / 2 + .5), 2.6, z, 1, .12, d * .95, o.toldo || tv); } };
  const mureta = (ax, az, bx, bz) => { const d = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(d / 1.8)), g = -Math.atan2(bz - az, bx - ax); for (let i = 0; i <= n; i++) por(new THREE.BoxGeometry(.28, .95, .28), pd, ax + (bx - ax) * i / n, .475, az + (bz - az) * i / n, 0, g); for (const [y, h] of [[.25, .16], [.72, .16]]) por(new THREE.BoxGeometry(d, h, .15), pd, (ax + bx) / 2, y, (az + bz) / 2, 0, g); };
  const sebe = (x0, x1, z0, z1, h = 1) => { b((x0 + x1) / 2, 0, (z0 + z1) / 2, x1 - x0 + .5, .32, z1 - z0 + .5, pd); b((x0 + x1) / 2, .3, (z0 + z1) / 2, x1 - x0, h, z1 - z0, sb); };
  const poste = (x, z) => { b(x, 0, z, .7, .35, .7, v); b(x, .35, z, .14, 2.6, .14, v); b(x, 1.7, z, .5, 1, .1, br); }, balizas = (l) => l.forEach(([x, z]) => T.cilindro(x, 0, z, .11, .11, .85, c(0xa7a9aa, .5)));
  const copa = (x, z, e = 1) => { T.cilindro(x, 0, z, .14, .2, 2.4 * e, mad); por(new THREE.IcosahedronGeometry(1.7 * e, 1), sb, x, 3.6 * e, z); };

  // ---------- 1. o salão: o andar de baixo vermelho com janelas pretas, a faixa branca, as escadas dos lados, a mureta, o anexo e o quadro de avisos ----------
  { const X = LARG / 2 + 2.5, zf = -18.1, zt = -56, C = zf - zt, zm = (zf + zt) / 2, zE = -38, eL = 9.6;
    for (const s of [-1, 1]) { b(s * (X + .06), 0, zm, .2, PISO, C, ve); for (let i = 0; i <= 11; i++) { const z = zf - i * C / 11; b(s * (X + .16), 0, z, .5, PISO, .55, v); if (i < 11 && Math.abs(z - C / 22 - zE) > eL / 2) { b(s * (X + .2), .5, z - C / 22, .1, 2, C / 11 - .9, pr); for (let k = 0; k < 7; k++) b(s * (X + .27), .5, z - C / 22 - 1.1 + k * .37, .05, 2, .06, c(0x6d7f78)); } }
      b(s * (X + .3), PISO - .12, zm, .9, .22, C + .8, br); for (const y of [.42, .74, 1.02]) b(s * (X + .5), PISO + y, zm, .12, .1, C, v); for (let i = 0; i <= 14; i++) b(s * (X + .5), PISO, zf - i * C / 14, .14, 1.1, .14, v);
      // portas pretas com losangos dourados
      for (let i = 0; i < 4; i++) { const z = zE + (i - 1.5) * 2.15, x = s * (LARG / 2 + .42); b(x, PISO, z, .16, 3.9, 1.95, pr); for (const y of [.9, 2.1, 3.3]) por(new THREE.BoxGeometry(.06, .62, .62), ou, x + s * .09, PISO + y, z, PI / 4); }
      // escada lateral de pedra com corrimões pretos
      const n = 18; for (let i = 0; i < n; i++) b(s * (X + .7 + (i + .5) * .3), 0, zE, .3, PISO * (n - i) / n, eL, pd); for (const o of [-1, 1]) for (let i = 0; i < n; i++) b(s * (X + .7 + (i + .5) * .3), 0, zE + o * (eL / 2 + .25), .3, PISO * (n - i) / n + .25, .5, c(0xa5a198));
      for (const o of [-3.6, -1.2, 1.2, 3.6]) { T.barra([s * (X + .7), PISO + .9, zE + o], [s * (X + 6.1), .95, zE + o], .035, pr); for (const t of [0, .5, 1]) b(s * (X + .7 + 5.4 * t), PISO * (1 - t), zE + o, .06, .92, .06, pr); }
      // mureta baixa de granito, aberta na escada
      const xm = s * (X + 4.2); mureta(xm, zf + 1, xm, zE + eL / 2 + 1); mureta(xm, zE - eL / 2 - 1, xm, zt - 2.4); mureta(xm, zf + 1, s * 8.6, zf + 1); }
    b(0, 0, zt - .06, X * 2, PISO, .2, ve); for (let i = 0; i <= 11; i++) b((i / 11 - .5) * X * 2, 0, zt - .16, .55, PISO, .5, v); b(0, PISO - .12, zt - .3, X * 2 + .8, .22, .9, br); mureta(-X - 4.2, zt - 2.4, X + 4.2, zt - 2.4);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { b(s * (9.6 + i * 3.4), .5, zf + .1, 2.6, 2, .12, pr); } b(0, 0, zf + .02, X * 2, PISO, .12, ve); for (const s of [-1, 1]) b(s * 14, PISO - .12, zf + .2, 12, .22, .7, br);
    // anexo do elevador, a oeste
    const xa = -(X + 2.1), za = -24.6; b(xa, 0, za, 4.2, 6.9, 7.4, ve); for (const z of [-3.7, 0, 3.7]) b(xa - 2.1, 0, za + z, .4, 6.9, .4, v); b(xa, PISO - .1, za, 4.8, .24, 8, br); b(xa - 2.12, 5.9, za, .1, .7, 7, br); telha(xa, 6.9, za, 9.4, 6, 1.7, tv); texto("昇降機", xa - 2.2, 1.7, za + 2, 1.1, .8, -PI / 2, { fundo: "#2c62b4", cor: "#fff" });
    // quadro de avisos e os vasos de bronze da frente
    for (const s of [-1]) { const x = s * 14.6, z = -12.6; b(x, 0, z, .35, 5, .35, v); b(x - 5.6, 0, z, .35, 5, .35, v); b(x - 2.8, 1, z, 5.3, 3.3, .2, pr); telha(x - 2.8, 4.9, z, 7.4, 2.2, .8, tc, true); ["本堂連日法会", "朝座午前六時半", "連月法会", "大般若転読会", "聖観音法会", "大護摩供"].forEach((l, i) => texto(l, x - .7 - i * .86, 2.65, z + .12, .55, 3, 0, { fundo: "#20242a", cor: "#f0eee6", emPe: true })); }
    for (const s of [-1, 1]) { T.cilindro(s * 11, 0, -11, 1.5, 1.6, .5, pd, { lados: 8 }); T.cilindro(s * 11, .5, -11, 1.05, .95, 1.5, bz, { lados: 20 }); por(new THREE.ConeGeometry(1.1, 1.5, 4), bz, s * 11, 2.9, -11, 0, PI / 4); T.cilindro(s * 8.9, 0, -10.6, 1, 1.1, .35, pd, { lados: 8 }); T.cilindro(s * 8.9, .35, -10.6, 1.05, .5, 1, bz, { lados: 16 }); }
  }

  // ---------- 2. as entradas do oeste ----------
  { for (const [a, e, f, g] of [RUA_A, RUA_B]) b((a + e) / 2, -.1, (f + g) / 2, e - a, .34, g - f, as);
    // a rua da galeria: sebes com beira de pedra e a fachada branca da Nishi-sandō no fundo
    sebe(-108, -80, -9.6, -8.3); sebe(-77, -48.5, -9.6, -8.3, .8); sebe(-108, -70, .3, 1.7); sebe(-60, -36, .3, 1.4, .7); sebe(-108, -36, 3.6, 4.8, .7);
    const x = -113, z = -4; b(x - 3, 0, z - 7.4, 6, 8.6, 5.2, br); b(x - 3, 0, z + 7.4, 6, 8.6, 5.2, br); b(x - 3, 5.2, z, 6, 4.4, 10, br); b(x - 4.6, 0, z, 2.6, 5.2, 9.6, pr); telha(x - 3, 9.4, z, 21, 7.4, 2.8, tc); telha(x + .6, 5.3, z, 11, 2.4, 1.5, tc); for (const s of [-1, 1]) b(x + .5, 0, z + s * 4.4, .5, 5.3, .5, v); telha(x + .4, 3.3, z + 7.4, 5.4, 1.4, .7, tc); telha(x + .4, 3.3, z - 7.4, 5.4, 1.4, .7, tc);
    texto("西参道", x + .12, 8.1, z, 1.7, 2.3, PI / 2, { fundo: "#1d2633", cor: "#f3ead0", emPe: true }); texto("西参道商店街", x + .12, 5.7, z - 8.6, 1.1, 4.6, PI / 2, { fundo: "#a8322a", cor: "#fff", emPe: true }); for (let i = 0; i < 4; i++) texto(["祭", "福", "縁", "笑"][i], x + .12, 5.1, z + 9.4 - i * .72, .6, 1, PI / 2, { fundo: "#c23a30", cor: "#ffe9b8" });
    for (let i = 0; i < 9; i++) por(new THREE.SphereGeometry(.24, 10, 8), v, x - 1, 4.6, z - 3.6 + i * .9); balizas(Array.from({ length: 6 }, (_, i) => [x + 5, z - 3.4 + i * 1.36]));
    casa(-118, -22, 10, 16, 11, c(0x8a4a36)); casa(-118, 24, 10, 14, 13, c(0xd8d2c4));
    // a noroeste, onde hoje é chão vazio: as ilhas verdes com o Yakushi-dō, o Awashima-dō e a torre dos sutras
    for (const [a, e, f, g] of [[-108, -93, -52, -37], [-108, -93, -31, -13], [-89.4, -80.6, -52, -43.4], [-89.4, -80.6, -29, -12.6]]) { sebe(a, e, f, f + .8, .55); sebe(a, e, g - .8, g, .55); sebe(a, a + .8, f, g, .55); b((a + e) / 2, -.1, (f + g) / 2, e - a, .4, g - f, gr); } b(-101, .2, -22, 9, .5, 8, pd); b(-101, .7, -22, 7.4, 3.4, 6.4, ve); for (const q of [-1, 1]) for (const t of [-1, 0, 1]) b(-101 + t * 3.6, .7, -22 + q * 3.2, .3, 3.4, .3, v); telha(-101, 4.1, -22, 10.4, 10, 3, tc, true);
    b(-100.6, .2, -44.6, 3.4, .8, 3.4, pd); for (let i = 0; i < 5; i++) { b(-100.6, 1 + i * 1.3, -44.6, 1.9 - i * .24, .9, 1.9 - i * .24, pd); b(-100.6, 1.9 + i * 1.3, -44.6, 3 - i * .34, .3, 3 - i * .34, c(0xa5a198)); } T.cilindro(-100.6, 7.5, -44.6, .1, .18, 1.6, bz);
    for (const [X, Z] of [[-105, -49], [-95.6, -48.6], [-105, -39.6], [-95, -28], [-106, -15.6], [-95.6, -16], [-86, -47.6], [-83, -15.4], [-87.6, -20], [-83, -25.6]]) copa(X, Z, 1.25);
    // o prédio vermelho de telhado grande, com o embasamento de pedra, as janelas gradeadas, os bancos e os pinheiros podados; no fim, o portão de cobre
    b(-73, 0, 15.6, 70, 1, 3.4, pd); b(-73, 1, 16.4, 69, 4, 2, ve); b(-73, 4.2, 15.35, 69, .7, .1, br); for (let i = 0; i <= 16; i++) b(-107.4 + i * 4.3, 1, 15.3, .4, 4, .4, v); for (let i = 0; i < 16; i++) { b(-105.25 + i * 4.3, 2, 15.3, 3, 1.7, .14, pr); } telha(-73, 5, 17.4, 74, 8, 4.4, tc, true);
    for (let i = 0; i < 6; i++) { b(-44 - i * 9, .38, 12.7, 2.6, .1, .5, mad); for (const s of [-1, 1]) b(-44 - i * 9 + s, 0, 12.7, .12, .38, .45, mad); } for (const X of [-39.5, -57, -84]) for (const [a, h] of [[-.7, .9], [.1, 1.3], [.8, .8]]) { T.cilindro(X + a, 0, 12.8, .05, .07, h, mad); por(new THREE.SphereGeometry(.5, 10, 7), sb, X + a, h + .1, 12.8, 0, 0, 0, 1, .55, 1); }
    for (const s of [-1, 1]) b(-107, 0, 9.5 + s * 2.9, .5, 4.4, .5, v); b(-107, 3.7, 9.5, .4, .4, 7, v); telha(-107, 4.3, 9.5, 9, 3.2, 1.5, tv); b(-107, 0, 5.2, .3, 1.9, 2.6, br); b(-107, 0, 13.6, .3, 1.9, 2, br);
  }

  // ---------- 3. o fim da rua das lojas: o largo antes do Kaminarimon ----------
  { const zK = PLANTA.kaminarimon.z, zF = 139;
    b(0, -.17, 144.6, 84, .19, 11, pd);
    // as pontas dos blocos de lojas viram casinhas com frontão; a faixa branca com o nome corre a rua toda
    for (const s of [-1, 1]) { for (const [z0, z1] of [[72, 103.5], [107.5, 139]]) { const C = z1 - z0, zm = (z0 + z1) / 2; b(s * 5.0, 2.72, zm, .3, .78, C, br); b(s * 5.0, 3.5, zm, .4, .14, C, tv); b(s * 5, 2.66, zm, .36, .06, C, v); for (let i = 0; i < 9; i++) texto(["人形焼", "雷おこし", "扇子", "和傘", "煎餅", "手ぬぐい", "提灯", "きびだんご", "下駄"][(i + (s > 0 ? 0 : 4)) % 9], s * 4.83, 3.1, z0 + (i + .5) * 3.5, 2.6, .56, -s * PI / 2); }
        for (const [z, o] of [[72, 1], [103.5, -1], [107.5, 1], [139, -1]]) { const zc = z + o * 1.9; b(s * 7.4, 3.6, zc, 4.6, 1.2, 3.5, br); b(s * 7.4, 4.7, zc, 4.9, .22, 3.8, v); for (const a of [-1, 1]) for (const e of [-1, 1]) b(s * 7.4 + a * 2.3, 3.6, zc + e * 1.75, .22, 1.2, .22, v); telha(s * 7.4, 4.9, zc, 5, 6.4, 2.1, tv); b(s * 7.4, 2.72, z - o * .16, 5, .78, .3, br); texto("仲見世", s * 6, 4.15, z - o * .3, 1.9, .8, o > 0 ? PI : 0, { fundo: "#17181a", cor: "#f4efe0" }); } }
    // a oeste, a casa branca de telhado verde (doces); a leste, o prédio preto de três andares
    casa(-19.5, 144.4, 13, 11, 6.8, br, null, {}); b(-19.5, 6.8, 144.4, 14.4, .3, 12.4, tv); b(-19.5, 7.1, 144.4, 10, 2.8, 8.4, br); telha(-19.5, 9.9, 144.4, 10, 12, 2.4, tv); for (const y of [3.4, 6.9]) b(-19.5, y, 144.4, 14, .9, 12, v); b(-19.5, 3.3, 144.4, 14.6, .16, 12.8, tv); texto("雷おこし", -12.2, 5.4, 144.4, 6, 1.4, PI / 2); texto("常香堂", -19.5, 5.4, 138.1, 6, 1.4, PI);
    casa(20, 144.4, 14, 11, 10.4, c(0x2d2f31)); for (let i = 0; i < 9; i++) b(12.9, 3.8, 139.6 + i * 1.2, .12, 6.2, .12, c(0xc9c9c4)); texto("和紙千代紙", 12.8, 9.6, 144.4, 4.6, .9, -PI / 2, { fundo: "#1c1d1f", cor: "#e9e4d2" }); for (let i = 0; i < 5; i++) texto("福", 12.7, 4.4, 142 + i * 1.1, .8, 1.1, -PI / 2, { fundo: "#a8743a", cor: "#241810" });
    // os nichos das estátuas atrás do portão, os postes de aviso e as balizas
    for (const s of [-1, 1]) { b(s * 4.05, .9, zK - 2.45, 2.7, 3.6, .1, pr); T.cilindro(s * 4.05, .95, zK - 2.7, .35, .5, 1.9, bz); por(new THREE.SphereGeometry(.28, 12, 9), bz, s * 4.05, 3.15, zK - 2.7); poste(s * 8.4, 141); poste(s * 9.6, 70); } balizas([-1, 1].flatMap(s => [0, 1.6, 3.2].map(k => [s * (9.8 + k), 142.5])));
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) casa(s * (17.6 + (i % 2) * .6), 91 + i * 11.8, 9.4, 11, [7, 9.6, 6.6, 9][(i + (s > 0 ? 1 : 0)) % 4], [br, c(0xc4b79f), c(0xa5663f), c(0xb9bdbe)][(i + (s > 0 ? 2 : 0)) % 4], i % 2 ? null : tc, { toldo: [tv, v, c(0x2f4f86), tv][i] });
  }

  // ---------- 4. o entorno do Benten-dō: ruas, casario baixo, o parque das crianças e a avenida ----------
  { b(56, -.17, 79.6, 90, .19, 5, as); b(53.4, -.16, 98, 5, .19, 42, as); b(56, -.165, 122.5, 90, .19, 6, as); b(83, -.16, 100, 7, .19, 60, as); b(97, -.15, 95, 14, .19, 90, as);
    const cores = [br, c(0xc9bda6), c(0x9c6a4c), c(0xb4babd), c(0xd9cdb4), c(0x7d8a92)]; let k = 0; for (const x of [28, 37.6, 46.4]) for (const z of [94, 104.5, 114.6]) casa(x, z, 8.6, 9, [6.6, 9.6, 12.4][(k * 2 + 1) % 3], cores[k % 6], k++ % 3 ? null : tc, { toldo: [tv, v, c(0x2f4f86), mad][k % 4] });
    for (let i = 0; i < 6; i++) casa(90.4, 74 + i * 9.4, 7, 8.6, [12, 15, 9.6, 18, 12, 15][i], cores[(i + 2) % 6]); for (let i = 0; i < 8; i++) casa(24 + i * 9.4, 131, 8.8, 9, [9.6, 12, 6.6, 15, 9.6, 12, 15, 9.6][i], cores[(i * 2 + 1) % 6], i % 3 ? null : tc);
    // o parque: areia, balanço, escorregador, tanque de areia, bancos, árvores e a grade baixa
    b(67.4, -.1, 110.6, 20, .14, 17.4, c(0xbfa678)); sebe(57.6, 77, 101.6, 102.4, .6); sebe(57.4, 58, 104, 118.6, .6); sebe(58, 77, 118.6, 119.2, .6);
    for (const X of [61, 65.6]) { b(X, 0, 113.5, .12, 2.4, .12, c(0x2f6fb0)); } T.barra([61, 2.4, 113.5], [65.6, 2.4, 113.5], .05, c(0x2f6fb0)); for (const X of [62.2, 64.4]) { b(X, .5, 113.5, .5, .06, .25, c(0xd2a02c)); for (const o of [-.22, .22]) b(X + o, .5, 113.5, .02, 1.9, .02, pr); }
    b(71.4, 0, 112, 1, 2, 1, c(0xd2a02c)); por(new THREE.BoxGeometry(3.2, .08, .7), v, 73.1, 1.05, 112, 0, 0, -.62); b(65, 0, 107.4, 3.6, .25, 3.6, pd); for (const X of [60.5, 70, 74]) b(X, .4, 104, 1.8, .1, .5, mad); for (const [X, Z] of [[59.8, 116.6], [68, 116.8], [75, 105.4], [75.4, 115], [60, 104.8]]) copa(X, Z, 1.3);
    // banheiro público e a área de fumantes, ao norte
    casa(61, 74, 7, 5, 3.4, c(0xcfc8b8), tc); 
  }
}
