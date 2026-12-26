// O Sensō-ji, uma vez só. A visita (templo.js) e a vista da varanda (vista3d.js) montam este mesmo templo: os prédios, as
// árvores, as cores e a luz da noite saem daqui. O que mudar aqui muda nos dois lugares; não faça outra versão em nenhum deles.
//
// Posições e contornos são os do terreno de verdade, em metros, tirados do OpenStreetMap (© colaboradores do OpenStreetMap, ODbL,
// via Overture Maps). Alturas: salão 29,4 m, portão 21,7 m, pagode 53,3 m. x cresce para o leste e z para o sul; o zero fica no
// pátio, na linha do meio do salão. Formas e cores seguem fotos do lugar.
import * as THREE from "three";
import { matriz, tela, textura } from "./base.js";

export const PISO = 3.06, LARG = 34.5, FRENTE = -21, FUNDO = -53, ALTO = PISO + 8.6; // salão: piso, largura, paredes da frente e de trás, beiral
export const PLANTA = {
  salao: { x: 0, z: -36.5, w: 48.5, d: 43 }, portao: { x: 0, z: 54.4, w: 31.8, d: 18.6 }, pagode: { x: -57.5, z: 41.2 }, incensario: { x: .2, z: -.4 },
  fonte: { x: 9.35, z: 6.8, w: 10.3, d: 14 }, // a fonte onde se lavam as mãos (omizuya)
  barracas: [{ x: 10.1, z: 27.3, w: 9.8, d: 14.8 }, { x: -10.1, z: 27.3, w: 9.8, d: 14.6 }, { x: -9.6, z: 7.5, w: 8.4, d: 13.2 }], // papel da sorte, amuletos e incenso
  // Nakamise, a rua das lojas, e o portão Kaminarimon no fim dela. De verdade ela tem 250 m; aqui, uns 65.
  nakamise: { z0: 72, passo: 3.5, lojas: 18, frente: 5.4, fundo: 4.3 }, kaminarimon: { x: 0, z: 146 },
  skytree: { x: 1305, z: 359, alto: 634 }, // do outro lado do rio
  casa: { x: -208.6, z: -24.6 }, // o apartamento do jogador, a oeste (vista3d.js)
  terreno: [-112, 84, -112, 82], // x0, x1, z0, z1: dentro disto só há templo
};
// casas baixas: [x0, x1, z0, z1, beiral, altura do telhado, tipo]
const CASAS = [
  [-46.6, -34.6, 19.4, 72.1, 4.4, 3.4], [-48.4, -33.4, 32.6, 49.8, 6, 5.4], [-70, -45, 19.4, 29.2, 4.2, 3.1], [-78.3, -45, 62.3, 72.1, 4.2, 3.1], [-78.3, -68.8, 43.1, 72, 4.2, 3.1], // o tōin, que cerca o pé do pagode
  [-36.7, -25, 53.5, 62.4, 3.9, 2.7], [-26.2, -17.4, 52.1, 63.9, 4.4, 3.2], [-108.4, -68.6, 14.8, 43.2, 6, 7.4], // a ligação com o portão e o prédio a oeste
  [-75.5, -45.1, -75.3, -55.1, 6, 7.2], [-87, -78.3, -41.6, -32.6, 4, 3.8], [-106, -92, -99, -85, 4.4, 4.2], [-32, -10, 68, 94, 5.4, 6], [56, 74, 62, 78, 5, 5], [61, 73, 38, 47, 5.6, 3], // Yōgōdō e as capelas
  [48.6, 68, -76, -62, 5, 5.6, "escuro"], [52, 64, -95, -78, 6, 5.4, "escuro"], [69, 81, -36, -25, 5, 4.2, "escuro"], [70.8, 82, -12, .6, 5.6, 4.4], // o santuário Asakusa, o palco da kagura e o portão Nitenmon
  [-30, -19.2, 44.4, 48.2, 3, 1.5, "cobre"],
];
// uma por uma, onde estão de verdade
export const ARVORES = [[-100, -50], [-99, -47], [-96, -105], [-90, -3], [-87, -99], [-86, -50], [-86, -8], [-84, -68], [-84, -64], [-83, -74], [-81, -1], [-80, -48], [-79, -83], [-79, -71], [-77, -88], [-77, -50], [-74, -47], [-71, -31], [-71, -6], [-67, -5], [-64, -24], [-58, 13], [-57, -41], [-56, -2], [-55, -27], [-53, -36], [-52, -44], [-50, -42], [-48, -23], [-45, -40], [-43, -26], [-43, 0], [-42, -34], [-41, 14], [-40, -114], [-40, -42], [-39, -76], [-38, -32], [-38, -25], [-36, -56], [-27, 25], [-24, 28], [-23, -68], [-20, 12], [-18.5, 32], [-19, 38], [-17, -73], [-18, 2], [-17.5, 7], [-22, -14], [-12, -79], [-10, -69], [-1, -73], [6, -109], [17, -74], [19, 38], [21, -80], [21, 7], [22, -98], [22, -90], [22, -73], [22, 18], [22, 28], [23, 66], [25, 56], [30, 32], [30, 3], [30, 49], [33, 81], [34, 72], [35, -111], [36, 80], [42, -27], [43, -36], [43, -20], [43, 73], [44, -72], [45, -100], [45, -55], [45, -49], [46, -109], [46, -88], [46, -80], [47, -64], [47, -15], [47, 42], [48, 31], [50, -26], [50, -19], [50, 7], [50, 46], [52, 19], [53, 79], [59, 32], [61, -110], [66, -17], [68, 14], [74, -103], [76, 10], [78, -16], [79, -49], [81, 24], [81, 33], [83, -78], [84, -84]].map(([x, z], i) => ({ x, z, e: .85 + (i * 37 % 11) / 22, perene: i % 3 !== 0 }));

export const CORES = { verm: 0xb8291d, vermE: 0x7d1c15, branco: 0xefe9dc, ouro: 0xd2a548, cume: 0x8b8780, cumeC: 0x6f9c85, grade: 0x2f5a4a, jade: 0x5fa48c, porta: 0x4a2a1a, pedra: 0xa7a49c, escuro: 0x2b1d18 };
// à noite, a luz quente dos refletores puxa o vermelho para o laranja
export const coresDe = (noite) => noite ? { ...CORES, verm: 0xce4a1e, vermE: 0x7e2a14, branco: 0xe6cda4 } : CORES;

// ---------- texturas ----------
// telhas em canaletas que descem do alto ao beiral, e fiadas atravessadas. Uma volta = 8 canaletas.
export const texTelha = ([r, gg, b], neve = false) => textura(tela(512, 512, (g) => { for (let x = 0; x < 512; x++) { const k = x % 64 / 64, v = (k < .42 ? 1.12 - Math.abs(k - .18) * 1.1 : .62 + (k - .42) * .5) * (neve ? .35 : 1) + (neve ? .75 : 0); g.fillStyle = `rgb(${Math.min(250, r * v)},${Math.min(252, gg * v)},${Math.min(255, b * v)})`; g.fillRect(x, 0, 1, 512); } for (let y = 0; y < 512; y += 64) { g.fillStyle = "rgba(20,20,22,.22)"; g.fillRect(0, y, 512, 5); } }), true);
export const TELHA = [142, 137, 130], COBRE = [126, 170, 145];
// O beiral por baixo. Metade de cima da textura: duas fileiras de caibros vermelhos com a ponta branca; de baixo: as mãos de madeira junto à parede.
export const texForro = (noite = false) => textura(tela(256, 512, (g, w) => {
  const V = noite ? "#cf4a1f" : "#b8291d", V2 = noite ? "#b83f1a" : "#a92519", V3 = noite ? "#7a2812" : "#5e150f", C = noite ? "#e6c79a" : "#e4dccb", ret = (x, y, a, b, c) => { g.fillStyle = c; g.fillRect(x, y, a, b); }, P = w / 8;
  ret(0, 0, w, 256, V3); for (let i = 0; i < 8; i++) { ret(i * P + 6, 0, P * .56, 116, V); ret(i * P + 6, 0, P * .56, 20, C); ret(i * P + 6, 130, P * .56, 126, V2); ret(i * P + 6, 130, P * .56, 16, C); } ret(0, 116, w, 14, V3);
  ret(0, 256, w, 256, C); ret(0, 256, w, 40, V2); ret(0, 480, w, 32, V2); for (const x of [0, 128]) { for (const [y, m] of [[296, 58], [358, 44], [420, 28]]) { ret(x + 64 - m, y, m * 2, 34, V); ret(x + 64 - m, y, 7, 34, "#d2a548"); ret(x + 57 + m, y, 7, 34, "#d2a548"); ret(x + 64 - m, y + 34, m * 2, 6, V3); } ret(x + 50, 296, 28, 190, V); }
}), true);

// ---------- a luz da noite ----------
// Refletores no chão: quanto cada prédio recebe, e quanto chega a cada face (o beiral por baixo brilha, a telha quase some).
const FORCA = { pagode: .95, portao: .8, salao: .5, barracas: .36, redor: .2 }, TOM = [1.12, .86, .62];
// Escreve em g.attributes.color a luz de cada ponto. Se g já tem cor, ela conta como sombra ou reforço do próprio ponto.
export function iluminar(g, zona, cor = null) {
  const p = g.attributes.position, n = g.attributes.normal, antes = g.attributes.color, k = new Float32Array(p.count * 3), F = FORCA[zona], [r, v, b] = cor ? cor.toArray() : [1, 1, 1];
  for (let i = 0; i < p.count; i++) { const ny = n.getY(i), f = F * (ny < -.25 ? 1.15 : ny > .25 ? .3 : Math.abs(n.getX(i)) > Math.abs(n.getZ(i)) ? 1 : .8) * (antes ? antes.getX(i) : 1); k.set([r * f * TOM[0], v * f * TOM[1], b * f * TOM[2]], i * 3); }
  g.setAttribute("color", new THREE.BufferAttribute(k, 3)); return g;
}

// ---------- o templo ----------
// L: { por, bloco, cilindro, barra } (base.js); M: um material para cada nome de CORES, mais telha, cobre e forro. zona(nome) avisa
// de qual prédio são as peças que vêm a seguir, para a luz. fino: mais recortes nas curvas, para quem chega perto.
export function construir(L, M, { fino = true, porFora = false, zona = () => {} } = {}) {
  const { por, bloco, cilindro, barra } = L, cubo = new THREE.BoxGeometry(1, 1, 1), N = fino ? 24 : 10;
  const apagado = cubo.clone().setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(72).fill(.6), 3)); // peça do alto, aonde chega menos luz
  function geo(faces) { // faces: [[colunas, fileiras, (u: -1 a 1, t: 0 a 1) => [x, y, z, texU, texV, sombra], de baixo?]]
    const pos = [], uv = [], cor = [], ix = [];
    for (const [n, q, f, virada] of faces) { const b = pos.length / 3; for (let j = 0; j <= q; j++) for (let i = 0; i <= n; i++) { const [x, y, z, a, c, s = 1] = f(i / n * 2 - 1, j / q); pos.push(x, y, z); uv.push(a, c); cor.push(s, s, s); } for (let j = 0; j < q; j++) for (let i = 0; i < n; i++) { const o = b + j * (n + 1) + i; ix.push(...(virada ? [o, o + n + 2, o + 1, o, o + n + 1, o + n + 2] : [o, o + 1, o + n + 2, o, o + n + 2, o + n + 1])); } }
    const g = new THREE.BufferGeometry(); for (const [a, l, t] of [["position", pos, 3], ["uv", uv, 2], ["color", cor, 3]]) g.setAttribute(a, new THREE.Float32BufferAttribute(l, t)); g.setIndex(ix); g.computeVertexNormals(); return g;
  }
  const ponta = (u, bico) => bico * Math.abs(u) ** 6; // quanto o beiral sobe perto dos cantos

  // Telhado. w, d: beiral; h: altura; a cumeeira segue x. k < 1: irimoya, com quatro águas até a altura k e dali para cima só a da frente
  // e a de trás, com frontão nos lados. ate: até onde a água sobe, quando há um andar em cima dela.
  function aguas(x, y, z, w, d, h, { cume = 0, k = 1, bico = .5, ate = 1, m = M.telha, mc = M.cume, metros = 2.4, giro = 0 } = {}) {
    const G = matriz(x, y, z, 0, giro, 0), em = (g, mt, mx = null) => por(g, mt, mx ? G.clone().multiply(mx) : G), no = (p) => new THREE.Vector3(...p).applyMatrix4(G).toArray(), folga = k < 1 ? .6 : 0, kl = Math.min(k, ate), r = Math.max(.1, h * .02);
    const alt = (v) => h * v ** 1.45, lado = (v) => v <= k ? w / 2 + (cume / 2 + folga - w / 2) * (v / k) ** (k < 1 ? .85 : 1) : cume / 2 + folga * (1 - (v - k) / (1 - k)), prof = (v) => d / 2 * (1 - v), sobe = (u, v) => ponta(u, bico) * Math.max(0, 1 - v / k) ** 2, escuro = (v) => 1.25 - v * .5;
    const q = Math.ceil((fino ? 20 : 8) * ate), ql = Math.ceil((fino ? 20 : 8) * kl);
    em(geo([1, -1].flatMap(s => [[N, q, (u, t) => { const v = t * ate; return [s * u * lado(v), alt(v) + sobe(u, v), s * prof(v), u * lado(v) / metros, v * d / 2 / metros, escuro(v)]; }], [N, ql, (u, t) => { const v = t * kl; return [s * lado(v), alt(v) + sobe(u, v), -s * u * prof(v), u * prof(v) / metros, v * d / 2 / metros, escuro(v)]; }]])), m);
    const linha = (f, a, b, g = r, mt = mc) => { const n = fino ? 8 : 4, l = Array.from({ length: n + 1 }, (_, i) => no(f(a + (b - a) * i / n))); for (let i = 0; i < n; i++) barra(l[i], l[i + 1], g, mt, { quadrada: true }); };
    for (const s of [-1, 1]) for (const t of [-1, 1]) { linha(v => [s * lado(v), alt(v) + sobe(1, v) + r, t * prof(v)], 0, kl); if (k < 1) linha(v => [s * lado(v), alt(v) + r, t * prof(v)], k, 1); }
    if (ate < 1) return;
    if (cume) { em(cubo, mc, matriz(0, h + r, 0, 0, 0, 0, cume + .4, r * 3.4, r * 2.6)); for (const s of [-1, 1]) em(cubo, mc, matriz(s * (cume / 2 + .1), h + r * 2.2, 0, 0, 0, 0, r * 3, r * 6.4, r * 4.6)); }
    if (k < 1) for (const s of [-1, 1]) { // frontão: fundo claro, treliça vermelha, tábuas da borda e peças douradas
      const X = cume / 2 - .35, faixa = (e, dx, mt) => em(geo([[2, N, (u, t) => { const v = k + (1 - k) * t; return [s * (X + dx), alt(k) + (alt(v) - alt(k)) * e, -s * u * prof(v) * e, 0, 0, .7 - t * .35]; }]]), mt), H = h - alt(k);
      faixa(1, 0, M.branco); for (const t of [-1, 1]) linha(v => [s * (X + .45), alt(v) - H * .05, t * prof(v)], k, .985, H * .045, M.verm);
      const n = h > 10 ? 9 : h > 5 ? 5 : 3; for (let i = 0; i < n; i++) { const c = ((i + .5) / n * 2 - 1) * .86, v = 1 - (1 - k) * Math.abs(c), a = alt(v) - alt(k) - H * .1; if (a > .1) em(apagado, M.verm, matriz(s * (X + .1), alt(k) + a / 2, c * prof(k), 0, 0, 0, .16, a, H * .035 + .06)); }
      for (const [q, f] of [[.05, .86], [.32, .58]]) em(apagado, M.verm, matriz(s * (X + .16), alt(k) + H * q, 0, 0, 0, 0, .2, H * .06, prof(k) * 2 * f)); em(cubo, M.ouro, matriz(s * (X + .62), h - H * .2, 0, 0, 0, 0, .12, H * .2, H * .12)); for (const t of [-1, 1]) em(cubo, M.ouro, matriz(s * (X + .56), alt(k) + H * .1, t * prof(k) * .84, 0, 0, 0, .1, H * .1, H * .12));
    }
  }
  // O beiral por baixo, da borda (w × d) à parede (pw × pd, deslocada pz): os caibros sobem um pouco até maos, e dali as peças de madeira descem até a parede.
  function forro(x, y, z, w, d, pw, pd, fundo, bico, { maos = .4, sobe = .25, pz = 0, giro = 0 } = {}) {
    const G = matriz(x, y, z, 0, giro, 0), lado = (deLado, s) => [N, 2, (u, t) => {
      const q = t === 0 ? 0 : t < 1 ? 1 - maos : 1, X = w / 2 + (pw / 2 - w / 2) * q, Z = s * d / 2 + (s * pd / 2 + pz - s * d / 2) * q, y = t === 0 ? ponta(u, bico) : t < 1 ? sobe : -fundo, V = 1 - t, luz = [.5, .85, 1.5][t * 2];
      if (!deLado) return [s * u * X, y, Z, u * X / 2.4, V, luz];
      const zs = [d / 2 + (pd / 2 + pz - d / 2) * q, -d / 2 + (-pd / 2 + pz + d / 2) * q], c = (zs[0] + zs[1]) / 2, m = (zs[0] - zs[1]) / 2; return [s * X, y, c - s * u * m, u * m / 2.4, V, luz];
    }, true];
    por(geo([lado(false, 1), lado(false, -1), lado(true, 1), lado(true, -1)]), M.forro, G);
    for (const [g, W, D] of [[0, w, d], [Math.PI, w, d], [Math.PI / 2, d, w], [-Math.PI / 2, d, w]]) for (let i = 0; i < N; i++) { const u0 = i / N * 2 - 1, u1 = (i + 1) / N * 2 - 1, b0 = ponta(u0, bico), b1 = ponta(u1, bico), dx = W / N; por(cubo, M.branco, G.clone().multiply(matriz(0, 0, 0, 0, g, 0)).multiply(matriz((u0 + u1) / 2 * W / 2, (b0 + b1) / 2 - .02, D / 2 - .06, 0, 0, Math.atan2(b1 - b0, dx), Math.hypot(dx, b1 - b0) + .03, .16, .14))); }
  }
  // Paredes de madeira: vermelho escuro embaixo, faixa clara em cima, colunas, travessas, porta no vão do meio e grades verdes nos outros.
  function corpo(x, y, z, w, h, d, { vx = 3, vz = 3, faixa = .3, vaos = true, parede = M.vermE, viga = M.verm } = {}) {
    const hf = h * faixa; bloco(x, y, z, w - .1, h - hf, d - .1, parede); bloco(x, y + h - hf, z, w - .1, hf, d - .1, M.branco);
    for (const [g, W, D, n] of [[0, w, d, vx], [Math.PI, w, d, vx], [Math.PI / 2, d, w, vz], [-Math.PI / 2, d, w, vz]]) {
      const e = Math.min(.5, W / n * .13), G = matriz(x, y, z, 0, g, 0), em = (px, py, a, b, c, m, f = 0) => por(cubo, m, G.clone().multiply(matriz(px, py + b / 2, D / 2 + f, 0, 0, 0, a, b, c)));
      for (let i = 0; i < n; i++) { em((i / n - .5) * W, 0, e, h, e, viga); if (vaos) { const c = ((i + .5) / n - .5) * W, l = W / n * .62; if (i * 2 + 1 === n) { em(c, 0, l, (h - hf) * .86, .12, M.porta); em(c, 0, .08, (h - hf) * .86, .2, M.ouro); } else em(c, (h - hf) * .24, l, (h - hf) * .6, .12, M.grade); } }
      for (const q of [0, h - hf - e * .4, h - e * .8]) em(0, q, W, e * .8, e * .7, viga);
    }
  }
  function guardaCorpo(x, y, z, w, d) { for (const [g, W, D] of [[0, w, d], [Math.PI, w, d], [Math.PI / 2, d, w], [-Math.PI / 2, d, w]]) { const G = matriz(x, y, z, 0, g, 0), em = (px, py, a, b, c) => por(cubo, M.verm, G.clone().multiply(matriz(px, py, D / 2, 0, 0, 0, a, b, c))); for (const h of [.45, .95]) em(0, h, W + .3, .1, .1); if (fino) for (let i = 0, n = Math.round(W / 1.3); i < n; i++) em((i / n - .5) * W, .5, .1, 1, .1); } }
  // casa baixa com beiral em volta; a cumeeira acompanha o lado maior
  function casa(x0, x1, z0, z1, beiral, h, tipo = "") {
    const x = (x0 + x1) / 2, z = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, deitada = w >= d, a = Math.max(w, d), b = Math.min(w, d), s = Math.min(1.7, b * .13), k = tipo === "cobre" ? 1 : .45, m = tipo === "cobre" ? { m: M.cobre, mc: M.cumeC } : {};
    corpo(x, 0, z, w - 2 * s, beiral - .25, d - 2 * s, { vx: Math.max(1, Math.round(w / 3.4)), vz: Math.max(1, Math.round(d / 3.4)), faixa: .28, parede: tipo === "escuro" ? M.escuro : M.vermE });
    forro(x, beiral, z, w, d, w - 2 * s + .1, d - 2 * s + .1, .55, .35); aguas(x, beiral, z, a, b, h, { cume: Math.max(b * .3, a - b * k - .6), k, bico: .35, giro: deitada ? 0 : Math.PI / 2, ...m });
  }

  // ---------- salão principal (Kannon-dō) ----------
  zona("salao");
  { const { x, z, w, d } = PLANTA.salao, H = 17, meio = (FRENTE + FUNDO) / 2, F = FRENTE - FUNDO, zP = -18.1; // zP: a beira do piso, onde acaba a escadaria (templo.js)
    bloco(0, 0, (zP + FUNDO - 3) / 2, LARG + 5, PISO, zP - FUNDO + 3, M.pedra, { metros: 3 });
    for (const s of [-1, 1]) { bloco(s * LARG / 2, PISO, meio, .3, 8.4, F, M.branco); for (let i = 0; i <= 7; i++) bloco(s * (LARG / 2 + .05), PISO, FRENTE - i * F / 7, .55, 8.4, .5, M.verm); for (let i = 0; i < 7; i++) if (i % 2) bloco(s * (LARG / 2 + .2), PISO + 1.2, FRENTE - (i + .5) * F / 7, .12, 3, 2.8, M.grade); else bloco(s * (LARG / 2 + .2), PISO, FRENTE - (i + .5) * F / 7, .1, 4.6, 3.2, M.vermE); for (const [y, a] of [[.1, .4], [4.9, .4], [6.7, .35]]) bloco(s * (LARG / 2 + .06), PISO + y, meio, .5, a, F, M.verm); }
    bloco(0, PISO, FUNDO, LARG, 8.4, .3, M.vermE); for (let i = 0; i <= 7; i++) bloco((i / 7 - .5) * LARG, PISO, FUNDO - .1, .5, 8.4, .5, M.verm);
    if (!porFora) for (const s of [-1, 1]) for (const h of [.45, .95]) bloco(s * (LARG / 2 + 2.4), PISO + h - .05, (zP + FUNDO - 3) / 2, .1, .1, zP - FUNDO + 2.6, M.verm);
    aguas(x, ALTO, z, w, d, H, { cume: 27, k: .38, bico: 1.7 }); forro(x, ALTO, z, w, d, LARG + .5, F + .5, 1.1, 1.7, { maos: .3, sobe: .7, pz: meio - z });
    // o avanço sobre a escadaria (kōhai): a água da frente continua, mais baixa, por cima de quem sobe
    const z0 = -17.3, z1 = -11.3, y0 = ALTO + .82, y1 = ALTO - .5, W = 19.6, alt = (t) => y1 + (y0 - y1) * (1 - t) ** 1.5, sup = (u, t, dy, a, l) => [u * W / 2, alt(t) + ponta(u, .5) * t + dy, z0 + (z1 - z0) * t, u * W / 2 / 2.4, a, l];
    por(geo([[N, 8, (u, t) => sup(u, 1 - t, 0, t * 2.4, 1.1)]]), M.telha); por(geo([[N, 2, (u, t) => sup(u, 1 - t, -.3, .5 + (1 - t) * .5, 1)].concat(true)]), M.forro); por(geo([[N, 1, (u, t) => [u * W / 2, y1 + ponta(u, .5) - .3 + t * .32, z1, 0, 0]]]), M.branco);
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) barra([s * W / 2, alt(i / 6) + .5 * i / 6 - .1, z0 + (z1 - z0) * i / 6], [s * W / 2, alt((i + 1) / 6) + .5 * (i + 1) / 6 - .1, z0 + (z1 - z0) * (i + 1) / 6], .22, M.verm, { quadrada: true });
  }

  // ---------- portão Hōzōmon ----------
  zona("portao");
  { const { x, z, w, d } = PLANTA.portao; for (const a of [-10.5, -6.5, -2.7, 2.7, 6.5, 10.5]) for (const b of [-4.1, 0, 4.1]) if (b || Math.abs(a) < 6) { cilindro(x + a, 0, z + b, .4, .42, 8, M.verm, { lados: fino ? 16 : 8 }); if (fino) cilindro(x + a, 0, z + b, .5, .56, .3, M.pedra, { lados: 16 }); }
    for (const s of [-1, 1]) { const X = x + s * 8.5; bloco(X, 6.2, z, 3.7, 1.4, 7.8, M.branco); for (const q of [.2, 3, 6]) bloco(X, q, z - 3.9, 3.6, .34, .3, M.verm); if (!fino) { bloco(X, 0, z, 3.5, 6.2, 7.6, M.vermE); continue; }
      // de perto, a metade do lado da rua é o nicho de um guardião Niō (as estátuas são de templo.js): estrado, ripas verdes, tela de arame
      bloco(X, 0, z - 2, 3.5, 6.2, 3.6, M.vermE); bloco(X, 0, z + 1.8, 3.5, .5, 4, M.pedra); bloco(X + s * 1.78, 0, z + 1.9, .16, 6.2, 4, M.vermE); bloco(X, 5.9, z + 1.9, 3.5, .3, 4, M.vermE);
      const ripas = (g, c) => { const G = matriz(X, 0, z + 2, 0, g, 0), W = c * 2, d = g ? 1.78 : 2, em = (u, y, o, a, h, e, m) => por(cubo, m, G.clone().multiply(matriz(u, y + h / 2, d + o, 0, 0, 0, a, h, e))), n = Math.round(W / .2);
        em(0, 0, 0, W, .46, .24, M.verm); em(0, 1.42, 0, W, .3, .26, M.verm); em(0, 4.72, 0, W, .34, .28, M.verm); em(0, 5.12, -.08, W, .74, .06, M.escuro);
        for (let i = 0; i < n; i++) { const u = ((i + .5) / n - .5) * W; em(u, .46, .02, .09, .96, .08, M.jade); em(u, 5.14, .02, .1, .7, .08, M.jade); em(u, 1.72, .02, .085, .34, .06, M.jade); por(new THREE.SphereGeometry(.062, 8, 6), M.jade, G.clone().multiply(matriz(u, 2.12, d + .02, 0, 0, 0, 1, 1.7, .7))); }
        if (M.arame) por(new THREE.PlaneGeometry(W, 3), M.arame, G.clone().multiply(matriz(0, 3.22, d - .06)), { sombra: false }); };
      ripas(0, 1.62); ripas(-s * Math.PI / 2, 1.7); }
    for (const b of [-4.1, 4.1]) { for (const [y, e] of [[5.9, .5], [7.4, .5]]) bloco(x, y, z + b, 21.8, e, .4, M.verm); bloco(x, 6.4, z + b, 21, 1, .2, M.branco); for (let i = 0; i < 20; i++) bloco(x - 9.98 + i * 1.05, 6.4, z + b * 1.02, .14, 1, .16, M.verm); } for (const a of [-10.5, -6.5, -2.7, 2.7, 6.5, 10.5]) bloco(x + a, 5.9, z, .4, .5, 8.2, M.verm); bloco(x, 7.5, z, 21, .3, 8.2, M.vermE);
    forro(x, 8.4, z, 30, 16.8, 21.4, 8.8, 1, .7); aguas(x, 8.4, z, 30, 16.8, 7, { cume: 13, ate: .5, bico: .7 });
    bloco(x, 10, z, 22.8, .4, 10.4, M.verm); guardaCorpo(x, 10.4, z, 22.6, 10.2); corpo(x, 10.4, z, 19.8, 3.9, 7.4, { vx: 5, vz: 2, faixa: .42 });
    forro(x, 15.1, z, w, d, 20, 7.6, 1.5, 1.1); aguas(x, 15.1, z, w, d, 6.6, { cume: 21, k: .42, bico: 1.1 }); }

  // ---------- portão Kaminarimon, no fim da rua das lojas: um telhado só, com os guardiões atrás de grades ----------
  if (fino) { zona("portao"); const { x, z } = PLANTA.kaminarimon;
    for (const s of [-1, 1]) { for (const a of [2.6, 5.5]) for (const b of [-2.3, 2.3]) { cilindro(x + s * a, 0, z + b, .34, .36, 6.2, M.verm, { lados: 18 }); cilindro(x + s * a, 0, z + b, .46, .5, .28, M.pedra, { lados: 18 }); }
      bloco(x + s * 4.05, 0, z, 2.9, .9, 4.6, M.pedra); bloco(x + s * 4.05, .9, z, 2.5, 4.6, .2, M.vermE); for (const t of [-1, 1]) { for (let i = 0; i < 9; i++) bloco(x + s * 4.05 + (i - 4) * .29, .9, z + t * 2.2, .08, 3.6, .08, M.verm); for (const y of [.9, 2.7, 4.5]) bloco(x + s * 4.05, y, z + t * 2.2, 2.6, .16, .14, M.verm); bloco(x + s * 4.05, 4.7, z + t * 2.2, 2.7, .8, .12, M.branco); }
      cilindro(x + s * 4.05, .9, z + 1, .55, .7, 1.7, M.grade); cilindro(x + s * 4.05, 2.6, z + 1, .4, .6, 1, M.grade); por(new THREE.SphereGeometry(.36, 12, 10), M.grade, matriz(x + s * 4.05, 3.9, z + 1)); bloco(x + s * 5.75, 0, z, .3, 5.6, 4.4, M.vermE); }
    for (const b of [-2.3, 2.3]) for (const [y, e] of [[5.5, .5], [6.3, .4]]) bloco(x, y, z + b, 12, e, .4, M.verm); for (const a of [-5.5, -2.6, 2.6, 5.5]) bloco(x + a, 5.6, z, .34, .45, 4.8, M.verm); bloco(x, 6.6, z, 12, .2, 5, M.vermE);
    forro(x, 7, z, 16.4, 9.6, 12.2, 5.2, .7, .7); aguas(x, 7, z, 16.4, 9.6, 4.7, { cume: 11.6, k: .4, bico: .7 }); }

  // ---------- pagode de cinco andares ----------
  zona("pagode");
  { const { x, z } = PLANTA.pagode, S = 5.3; bloco(x, 0, z, 15.4, 5, 15.4, M.branco); bloco(x, 4.7, z, 16, .4, 16, M.pedra); guardaCorpo(x, 5.1, z, 15.4, 15.4); let y = 11;
    for (let k = 0; k < 5; k++, y += S) { const e = 18.3 - k * .95, p = 9.6 - k * .62, y0 = k ? y - S + 1.75 : 5.1; if (k) { bloco(x, y0 - .4, z, p + 2.5, .4, p + 2.5, M.verm); guardaCorpo(x, y0, z, p + 2.4, p + 2.4); }
      corpo(x, y0, z, p, y - 1 - y0, p, { faixa: .26 }); forro(x, y, z, e, e, p + .3, p + .3, 1.5, .8, { maos: .48 }); aguas(x, y, z, e, e, k < 4 ? 4.4 : 5, { ate: k < 4 ? .52 : 1, bico: .8, metros: 2 }); }
    // o mastro dourado (sōrin): base, nove anéis, a chama e a joia
    y = 11 + 4 * S + 4.7; bloco(x, y - .3, z, 1.9, 1, 1.9, M.ouro); cilindro(x, y + .7, z, .12, .22, 14.6, M.ouro, { lados: 8 }); cilindro(x, y + .7, z, .7, 1, .7, M.ouro, { lados: 16 }); for (let i = 0; i < 9; i++) por(new THREE.TorusGeometry(1.12 - i * .05, .17, 6, 18).rotateX(Math.PI / 2), M.ouro, matriz(x, y + 2.3 + i * .92, z));
    for (const a of [0, Math.PI / 2]) por(new THREE.SphereGeometry(1, 10, 8), M.ouro, matriz(x, y + 12.3, z, 0, a, 0, .85, 1.5, .08)); por(new THREE.SphereGeometry(.36, 10, 8), M.ouro, matriz(x, y + 14.3, z)); por(new THREE.SphereGeometry(.3, 10, 8), M.ouro, matriz(x, y + 15.2, z, 0, 0, 0, 1, 1.4, 1)); }

  // ---------- as barracas e a fonte, de telhado de cobre ----------
  zona("barracas");
  for (const { x, z, w, d } of PLANTA.barracas) { const s = Math.sign(x), a = w / 2 - 1.3, b = d / 2 - 1.1; // aberta para o caminho do meio e para trás; o balcão e os letreiros são de templo.js
    bloco(x, 0, z, w - 1.6, .16, d - 1.4, M.pedra, { metros: 2 }); bloco(x + s * a, .16, z, .2, 2, 2 * b, M.vermE); bloco(x + s * a, 2.16, z, .2, .7, 2 * b, M.branco); bloco(x + s * a, 2.08, z, .3, .16, 2 * b, M.verm); for (let i = 0, n = Math.round(d / 2.9); i <= n; i++) for (const t of [-1, 1]) bloco(x + t * a, .16, z + (i / n * 2 - 1) * b, .26, 3.1, .26, M.verm); for (const t of [-1, 1]) { bloco(x + t * a, 2.85, z, .22, .42, 2 * b, M.verm); bloco(x, 2.85, z + t * b, 2 * a, .42, .22, M.verm); bloco(x, .16, z + t * b, 2 * a, 2, .1, M.vermE); bloco(x, 2.16, z + t * b, 2 * a, .7, .1, M.branco); bloco(x, 2.08, z + t * b, 2 * a, .16, .18, M.verm); for (const u of [-1, 1]) bloco(x + u * a / 3, .16, z + t * b, .2, 2.7, .18, M.verm); }
    bloco(x, 3.27, z, 2 * a, .08, 2 * b, M.branco);
    forro(x, 3.5, z, w, d, 2 * a + .2, 2 * b + .2, .3, .3); aguas(x, 3.5, z, d, w, 2.9, { cume: d - w * .5, k: .55, bico: .3, metros: 1.6, m: M.cobre, mc: M.cumeC, giro: Math.PI / 2 }); }
  { const { x, z, w, d } = PLANTA.fonte, a = w / 2 - 1.7, b = d / 2 - 1.7; for (const u of [-1, 0, 1]) for (const v of [-1, 0, 1]) if (u || v) cilindro(x + u * a, 0, z + v * b, .24, .26, 4, M.verm, { lados: 12 }); for (const t of [-1, 1]) for (const y of [3.1, 3.8]) { bloco(x + t * a, y, z, .3, .34, 2 * b + .3, M.verm); bloco(x, y, z + t * b, 2 * a + .3, .34, .3, M.verm); }
    bloco(x, 4, z, 2 * a, .1, 2 * b, M.branco); forro(x, 4.4, z, w, d, 2 * a + .4, 2 * b + .4, .5, .5); aguas(x, 4.4, z, d, w, 4, { cume: d - w, bico: .5, metros: 1.6, m: M.cobre, mc: M.cumeC, giro: Math.PI / 2 }); for (const v of [-1, 1]) por(new THREE.SphereGeometry(.42, 12, 10), M.cumeC, matriz(x, 8.8, z + v * (d - w) / 2, 0, 0, 0, 1, 1.25, 1)); }

  zona("redor"); for (const c of CASAS) casa(...c);
}

// ---------- a Tokyo Skytree, ao fundo dos dois ----------
export const texSkytree = (noite) => textura(tela(256, 1024, (g, w, h) => {
  g.fillStyle = noite ? "#4a3a24" : "#8fa0af"; g.fillRect(0, 0, w, h); g.strokeStyle = noite ? "#ffdf9c" : "#eaf0f4"; g.lineWidth = 5; for (let y = -64; y < h; y += 32) for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 64, y + 64); g.moveTo(x + 64, y); g.lineTo(x, y + 64); g.stroke(); }
  if (!noite) return; const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, "rgba(255,236,190,.35)"); d.addColorStop(.6, "rgba(40,30,20,.2)"); d.addColorStop(1, "rgba(24,22,28,.65)"); g.fillStyle = d; g.fillRect(0, 0, w, h);
}));
// H: altura ali (ela fica mais perto do que na vida real, e menor na mesma medida). M: trelica, escuro, luz, antena.
export function skytree(por, M, x, y, z, H) {
  const e = H / 114, parte = (r1, r0, a, b, m) => por(new THREE.CylinderGeometry(r1 * e, r0 * e, (b - a) * H, 18, 1), m, matriz(x, y + (a + b) / 2 * H, z), { sombra: false });
  parte(2, 5.6, 0, .55, M.trelica); parte(4.1, 2.4, .55, .583, M.escuro); parte(4.3, 4.1, .583, .595, M.luz); parte(3.6, 4.3, .595, .605, M.escuro); parte(1.6, 1.8, .605, .7, M.trelica); parte(2.8, 1.8, .7, .722, M.escuro); parte(2.9, 2.8, .722, .732, M.luz); parte(1, 1.1, .732, .79, M.trelica); parte(.45, .8, .79, .88, M.antena); parte(.12, .4, .88, 1, M.antena);
}
