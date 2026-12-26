// O seu Mori, dono da loja, atrás do balcão: o corpo, os gestos, o olhar e a boca. O que ele diz está em conversa.js.
// O Tanaka-san da assistência (assistencia.js) é o mesmo boneco com outras cores e outro visual: boné, lupa e sem bigode.
//
// Tem as mesmas peças de quem anda na rua (formas.js, tecidos.js: facetas, tecido e contorno fino), nas proporções dele: baixinho e cabeçudo.
// Os gestos são poses (POSES): cada quadro anda um pouco da pose atual para a pedida.
import * as THREE from "three";
import { Kit, Cabeca, mistura, tabela, escurece, G } from "./formas.js";
import { materialDeTecido, materialDoTraco } from "./tecidos.js";
import { maoDe, maquinaDe, viradaDe } from "./figurino.js";

export const LUGAR = { x: 1.6, z: -6.25 }; // entre o balcão e a parede do fundo: mais perto, as mãos entram no tampo quando ele fala
const OLHOS = 1.43;                        // altura dos olhos dele, para onde a câmera vira na conversa
const VE = 3.6;                            // a partir desta distância ele acompanha você com a cabeça
// quanto a boca abre em cada letra: [largura, altura]; o resto fecha
const BOCA = {}; for (const [ls, m] of [["aáàâã", [1, 1]], ["eéêií", [1.2, .5]], ["oóôõuú", [.65, .9]]]) for (const l of ls) BOCA[l] = m;

const COR = { pele: 0xd0946c, rosado: 0xcf7560, cabelo: 0xe6e4de, camisa: 0xa4583a, gola: 0xded8ca, avental: 0x2c4a6b, calca: 0x6b5a48, sapato: 0x3a2a20, oculos: 0x3b2618, olho: 0x1d1612, boca: 0x6e2b28, amarelo: "#f5d21a" };
const PANO = { pele: "pele", cabelo: "cabelo", camisa: "algodao", gola: "algodao", avental: "lona", calca: "la", sapato: "couro" };
const grupo = (pai, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); pai.add(g); return g; };
const pano = materialDeTecido(), traco = materialDoTraco(), V = (x, y, z) => new THREE.Vector3(x, y, z);

function texAvental([jp, nome]) {
  const c = document.createElement("canvas"); c.width = 512; c.height = 256; const g = c.getContext("2d"); g.fillStyle = COR.amarelo; g.textAlign = "center";
  g.font = "bold 112px 'Yu Gothic', 'Hiragino Sans', 'Noto Sans CJK JP', sans-serif"; g.fillText(jp, 256, 124, 490); g.font = "bold 52px system-ui, sans-serif"; g.fillText(nome, 256, 200, 490);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

function montar(no, avental, visual, cores) {
  const tecnico = visual === "tecnico", { pele, rosado, cabelo, camisa, gola, avental: lona, calca, sapato, oculos, olho } = cores;
  // cada parte que se mexe é um grupo com uma malha e o contorno dela; fn monta a malha no kit k, na medida do grupo
  const peca = (pai, fn, nome) => {
    const k = new Kit({ finura: .7 }), sobe = .7; k.tecidos = Object.fromEntries(Object.entries(PANO).map(([c, p]) => [cores[c], p])); k.em(0, sobe, 0, 0, 0, 0, () => fn(k)); const g = k.fim().translate(0, -sobe, 0);
    const m = new THREE.Mesh(g, pano), c = new THREE.Mesh(g, traco); m.castShadow = true; if (nome) m.name = nome; m.add(c); pai.add(m); return m;
  };
  // pernas (quase sempre atrás do balcão)
  peca(no, (k) => { for (const l of [-1, 1]) {
    k.calca(calca, l, [[.632, 0, .207, .179], [.56, .02, .188, .168], [.49, .08, .118, .13], [.4, .095, .1, .108], [.24, .098, .086, .092], [.06, .1, .082, .09]], (a, t) => .06 * Math.exp(-(((a - Math.PI / 2) / .2) ** 2)) * Math.min(1, t * 5) + .03 * Math.sin(t * 60 + Math.cos(a) * 2) * Math.exp(-(((t - .85) / .06) ** 2)));
    k.bola(sapato, l * .1, .046, .035, .062, .042, .105, { n: 15, e: 2.3 }); k.bola(escurece(sapato, .5), l * .1, .013, .035, .066, .014, .11, { n: 14, e: 3 }); } });
  const tronco = grupo(no, 0, .55, 0); // a reverência dobra aqui
  const corpo = [[.17, -.01], [.215, .12], [.225, .26], [.2, .42], [.155, .57], [.09, .66]], F = .86, raio = (y) => tabela(y, corpo.map(([r, y]) => [y, r]));
  const onda = (a, y) => { const q = a - Math.PI; return 1 + .022 * Math.sin(q * 4 + y * 26) * Math.exp(-(((y - .3) / .2) ** 2)) + .012 * Math.cos(q * 7); };
  const S = (a, y, d = 0) => { const r = raio(y) * onda(Math.PI + a, y) + d; return [Math.sin(a) * r, y, Math.cos(a) * r * F]; }, normal = (a) => [Math.sin(a), 0, Math.cos(a)];
  // avental: do peito aos joelhos, mais largo embaixo. A saia dele afasta do corpo
  const saia = (y) => y > .12 ? raio(y) : mistura(.215, .208, Math.min(1, (.12 - y) / .28)), meia = (y) => tabela(y, [[-.17, 1.12], [.2, 1.12], [.33, .92], [.57, .82]]), A = (a, y, d) => { const r = saia(y) * (y > .12 ? onda(Math.PI + a, y) : 1 + .025 * Math.sin(a * 5) * Math.min(1, (.12 - y) * 6)) + d; return [Math.sin(a) * r, y, Math.cos(a) * r * F]; };
  peca(tronco, (k) => {
    k.torno(camisa, [[.001, -.022], [.13, -.012], [.196, .07], ...corpo.slice(1), [.001, .69]], F, { n: 30, passos: 4, onda }); k.torno(sapato, [[.19, .058], [.214, .06], [.216, .082], [.214, .098], [.19, .1]], F, { n: 30, passos: 1 }); k.tubo(escurece(pele, .85), [[0, .62, .005], [0, .72, .01]], [.07, .07], { n: 14, reta: true, passos: 1 });
    k.grade(lona, 22, 18, (u, v) => { const y = mistura(.57, -.17, v), b = u === 0 || u === 1 || v === 0 || v === 1; return A((u * 2 - 1) * meia(y), y, b ? 0 : .014); }, { centro: [0, .2, 0] });
    const beira = escurece(lona, .78), claro = escurece(lona, 1.18), fita = (cor, l, larg, mat) => k.correia(cor, l.map(([a, y, d = .017]) => [A(a, y, d), normal(a)]), larg, .007, { passos: 3, mat });
    fita(beira, [-1, -.5, 0, .5, 1].map((s) => [s * .8, .562]), .022); fita(beira, [-1, -.5, 0, .5, 1].map((s) => [s * 1.1, -.158]), .02);
    // bolso grande na barriga, dividido em dois
    k.grade(lona, 14, 8, (u, v) => { const y = mistura(.2, .02, v), b = u === 0 || u === 1 || v === 0 || v === 1; return A((u * 2 - 1) * .56, y, b ? .012 : .026); }, { centro: [0, .1, 0] }); fita(claro, [-1, -.5, 0, .5, 1].map((s) => [s * .55, .195, .029]), .018); k.correia(beira, [.185, .11, .03].map((y) => [A(0, y, .027), [0, 0, 1]]), .007, .006, { passos: 2 });
    if (!tecnico) { const [x, y, z] = A(-.3, .17, .024); k.tubo(0xd8a03c, [[x, y, z], [x - .004, y + .085, z + .006]], [.0065, .0065], { n: 7, reta: true, passos: 1, mat: "madeira" }); k.tubo(0x2b2320, [[x - .004, y + .085, z + .006], [x - .005, y + .1, z + .007]], [.006, .0015], { n: 7, reta: true, passos: 1 }); } // o lápis das etiquetas
    // alças por cima dos ombros, tira da cintura e o laço atrás
    for (const l of [-1, 1]) { k.correia(lona, [[A(l * .72, .55, .017), [l * .6, 0, 1]], [[l * .096, .645, .1], [l * .3, .7, .8]], [[l * .092, .692, .02], [l * .2, 1, 0]], [[l * .075, .665, -.075], [l * .1, .7, -.8]], [S(Math.PI - l * .36, .5, .013), [0, 0, -1]], [S(Math.PI - l * .32, .35, .013), [0, 0, -1]], [S(Math.PI - l * .3, .2, .014), [0, 0, -1]]], .026, .008, { passos: 4 }); k.bola(0xd9b25a, ...A(l * .7, .54, .024), .009, .009, .005, { n: 10, ry: l * .7 }); }
    k.correia(lona, [1.1, 1.6, 2.1, 2.6, Math.PI, 3.68, 4.18, 4.68, 5.18].map((a) => [S(a, .2, .014), normal(a)]), .026, .008, { passos: 2 });
    for (const l of [-1, 1]) { const y = .2, z = -raio(y) * F - .026; k.em(0, y, z, 0, l * .2, l * -.25, () => k.chapa(lona, (u, v) => V(l * v * .075, (u - .5) * mistura(.02, .055, Math.sin(v * 1.9)), 0), .008, { nu: 6, nv: 5 })); k.correia(lona, [[[l * .008, y, z], [0, 0, -1]], [[l * .03, y - .07, z - .006], [0, 0, -1]], [[l * .038, y - .13, z + .002], [0, 0, -1]]], .024, .007, { passos: 2 }); } k.bola(beira, 0, .2, -raio(.2) * F - .032, .014, .016, .012, { n: 10 });
    // gola aberta
    { const an = (t, fim) => (180 - (180 - fim) * t) * G; viradaDe(k, .6, gola, (t) => { const a = an(t, 14); return [Math.sin(a) * .078, mistura(.715, .668, t * t), Math.cos(a) * .078 * (1 + .08 * t)]; }, (t) => { const a = an(t, 34), q = Math.max(0, (t - .55) / .45); return [Math.sin(a) * .118, .672 - .062 * q ** 1.4, Math.cos(a) * .108 * (1 + .1 * q)]; }, .009); }
  });
  { const a0 = .66, y1 = .5, y0 = .31, t = new THREE.PlaneGeometry(1, 1, 14, 5), p = t.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, ...A(p.getX(i) * 2 * a0, mistura(y0, y1, p.getY(i) + .5), .0175)); t.computeVertexNormals(); tronco.add(new THREE.Mesh(t, new THREE.MeshStandardMaterial({ map: texAvental(avental), roughness: .95, transparent: true, alphaTest: .02, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }))); }

  // ---------- cabeça ----------
  const cabeca = grupo(tronco, 0, .67, .015), CY = .2;
  let Q; const rosto = (fn) => (k) => k.em(0, CY, 0, 0, 0, 0, () => { Q = new Cabeca(k, { a: .19, b: .195, c: .18, e: 2.04, bochecha: .09, queixo: 0, detalhe: 4, escultura: [[21, 2, 12, -.006], [22, 20, 9, .003], [36, -18, 15, .008], [0, -30, 13, .003], [0, -58, 13, .005]] }); fn(k); });
  peca(cabeca, rosto((k) => {
    Q.pele(pele);
    for (const l of [-1, 1]) {
      Q.bola(pele, l * 90, -3, .004, .024, .045, .031, { n: 15, ry: 0 }); k.calado(() => Q.bola(escurece(pele, .8), l * 87, -3, .019, .008, .026, .016, { n: 12, ry: 0 }));
      k.calado(() => Q.oval(rosado, l * 37, -18, .034, .024, { fora: .001, bojo: .007, n: 22 }));
      for (const d of [0, 1, 2]) Q.traco(escurece(pele, .74), l * 38, 6 - d * 4, [[l * -.002, 0], [l * .014, .004 - d * .004]], .0032, { fora: .0024 }); // ruguinhas de quem sorri
      // cabelo branco só dos lados e atrás, em tufos
      for (const [az, el, s] of [[72, 24, .9], [84, 34, .8], [98, 26, 1.1], [96, 6, .95], [114, 12, 1.15], [112, -10, 1], [130, 26, 1.1], [134, 2, 1.2], [134, -20, 1.2], [152, 16, 1.45], [153, -8, 1.45], [152, -26, 1.2], [173, 6, 1.5], [172, -16, 1.4], [170, -34, 1.1], [172, 28, 1.3]]) if (!tecnico || el < 24) Q.mecha(cabelo, [[l * az, el + 9, .002], [l * (az + 5), el, .03 * s], [l * (az + 2), el - 14, .012]], [.026 * s, .034 * s, .012 * s], { chato: .8, n: 11, passos: 3 });
      if (!tecnico) { Q.mecha(cabelo, [[l * .5, -21, .016], [l * 13, -24, .023], [l * 25, -34, .014]], [.017, .023, .007], { chato: .72, n: 12, passos: 4 }); } // bigode
    }
    if (!tecnico) { for (const [y, w] of [[.0, .05], [.017, .038]]) Q.traco(escurece(pele, .84), 0, 42, [[-w, y - .003], [0, y + .002], [w, y - .003]], .0034, { fora: .0022 }); }
    else k.calado(() => Q.traco(0x9a5646, 0, -44, [[-.012, 0], [.012, 0]], .003));
    Q.bola(rosado, 0, -9, .01, .031, .027, .03, { n: 18 }); // nariz
    if (tecnico) { // boné virado para a frente e a lupa de relojoeiro levantada na aba
      const y0 = .07, b2 = escurece(lona, .8); k.torno(lona, [[.19, y0 - .004], [.207, y0], [.209, y0 + .045], [.18, y0 + .1], [.1, y0 + .137], [.001, y0 + .143]], .97, { n: 30, passos: 3 }); k.torno(b2, [[.2, y0 - .006], [.213, y0 - .002], [.213, y0 + .022], [.204, y0 + .025]], .97, { n: 30, passos: 1 }); k.bola(lona, 0, y0 + .143, 0, .014, .008, .014, { n: 10 });
      k.grade(b2, 18, 4, (u, v) => { const az = (u - .5) * 2, w = az * 1.12, sai = [0, .5, 1, .5, 0][Math.round(v * 4)], q = sai * .115 * Math.max(0, 1 - az * az) ** .6; return [Math.sin(w) * (.202 + q), y0 + .012 - q * .22 - .014 * az * az * sai + (v < .5 ? .006 : -.006) * (1 - Math.abs(az) ** 6), Math.cos(w) * (.196 + q)]; }, { centro: [0, y0, .18] });
      k.em(.07, y0 + .07, .21, 1.1, 0, 0, () => { k.torno(oculos, [[.022, -.028], [.035, -.026], [.034, -.016], [.027, .02], [.029, .026], [.02, .027]], 1, { n: 18, passos: 1, quina: true }); k.calado(() => k.bola(0x9fc0d8, 0, -.022, 0, .029, .004, .029, { n: 16 })); }); k.tubo(0xa8a49a, [[.07, y0 + .062, .2], [.1, y0 + .04, .185], [.13, y0 + .02, .16]], [.005, .005], { n: 7 });
    }
    // óculos redondos, com haste até a orelha
    const O = [-1, 1].map((l) => V(l * .071, .015, .188)); k.calado(() => { for (const [i, l] of [-1, 1].entries()) { const X = V(Math.cos(l * .2), 0, -Math.sin(l * .2)); k.grade(oculos, 22, 6, (u, v) => { const t = u * 2 * Math.PI, w = v * 2 * Math.PI, R = .05 + Math.cos(w) * .0065; return O[i].clone().addScaledVector(X, Math.cos(t) * R).add(V(0, Math.sin(t) * R, Math.sin(w) * .0065)).toArray(); }, { fecha: true }); k.tubo(oculos, [[l * .12, .02, .176], [l * .188, .02, .1], [l * .198, .012, .0]], [.005, .005], { n: 7, passos: 2 }); } k.tubo(oculos, [[-.023, .02, .194], [0, .03, .2], [.023, .02, .194]], [.006, .006], { n: 7, passos: 2 }); });
  }));
  const sobrancelhas = [-1, 1].map((l) => { const s = peca(cabeca, (k) => k.tubo(cabelo, [[-l * .036, -.003, .004], [-l * .012, .008, .006], [l * .014, .006, .002], [l * .04, -.01, -.012]], [.008, .0165, .016, .006], { n: 11, passos: 3, chato: .75 }), "sobrancelha"); s.position.set(l * .075, .295, .158); return s; });
  // olhos: aberto (conta escura com brilho) e sorrindo ou piscando (arco)
  const abertos = [], arcos = [];
  for (const l of [-1, 1]) {
    abertos.push(peca(cabeca, rosto((k) => k.calado(() => { Q.oval(olho, l * 21, 3, .017, .0225, { fora: .002, bojo: .007, n: 26 }); Q.oval(0xffffff, l * 21, 3, .0058, .0068, { fora: .0095, dx: .0058, dy: .0085 }); Q.oval(0xffffff, l * 21, 3, .0028, .003, { fora: .009, dx: -.006, dy: -.0095 }); }))));
    arcos.push(peca(cabeca, rosto((k) => k.calado(() => { const p = Q.plano(l * 21, 2); k.tubo(olho, [-1, -.55, 0, .55, 1].map((t) => p(t * .0245, .018 * (1 - t * t) - .008, .0035).toArray()), [.0036, .0054, .0036], { n: 9, passos: 3 }); }))));
  }
  const boca = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshStandardMaterial({ color: cores.boca, roughness: .9, flatShading: true })); boca.scale.set(.02, .004, .012); boca.position.set(0, tecnico ? .084 : .078, tecnico ? .172 : .17); cabeca.add(boca);

  // ---------- braços ----------
  const bracos = [-1, 1].map(l => {
    const ombro = grupo(tronco, l * .165, .55, 0); peca(ombro, (k) => k.tubo(camisa, [[l * -.05, .012, 0], [0, 0, 0], [l * .006, -.12, 0], [0, -.23, 0]], [.058, .069, .061, .054], { n: 18, passos: 5, dobra: (t, w) => 1 + .07 * Math.sin(t * 34 + Math.sin(w) * 1.6) * Math.exp(-(((t - .8) / .2) ** 2)) }));
    const cotovelo = grupo(ombro, 0, -.23, 0); peca(cotovelo, (k) => { k.tubo(camisa, [[0, .02, 0], [0, -.05, 0]], [.055, .056], { n: 18, passos: 2, reta: true, oco: true }); k.tubo(escurece(camisa, .86), [[0, -.04, 0], [0, -.078, 0]], [.0605, .0595], { n: 18, passos: 1, reta: true, oco: true }); k.tubo(pele, [[0, -.03, 0], [0, -.13, 0], [0, -.215, 0]], [.039, .038, .029], { n: 14, passos: 3 });
      if (!tecnico && l > 0) { k.tubo(0x4a2f22, [[0, -.176, 0], [0, -.192, 0]], [.0345, .0345], { n: 14, reta: true, passos: 1, mat: "couro" }); k.bola(0xe9e4d6, l * .032, -.184, 0, .007, .017, .017, { n: 14, e: 2.4 }); } }); // o relógio
    const mao = grupo(cotovelo, 0, -.21, 0); peca(mao, (k) => maoDe(k, pele, { m: [0, 0, 0], l }, [-l * .06, -1, .1], [-l, 0, -.3], "solta", .01, .037));
    return { l, ombro, cotovelo, mao };
  });
  return { tronco, cabeca, abertos, arcos, boca, bracos, sobrancelhas, peca };
}

// Poses. dobra: tronco para a frente; e, d: braço esquerdo e direito dele [ombro para a frente, ombro para o lado, cotovelo, cotovelo para dentro]
const DESCANSO = [.15, .2, 1.3, .8]; // mãos na barriga
const POSES = {
  parado: () => ({ dobra: 0, e: DESCANSO, d: DESCANSO }),
  fala: (t) => ({ dobra: .03 * Math.sin(t * 2), e: [.5, .25 + .08 * Math.sin(t * 2.3), 1.45 + .25 * Math.sin(t * 3.1), .15], d: [.5 + .1 * Math.sin(t * 1.7), .28, 1.5 + .3 * Math.sin(t * 2.6 + 1), .1] }),
  aceno: (t) => ({ dobra: .3 * Math.sin(Math.min(1, t / 1.5) * Math.PI), e: [.15, .1, .25, 0], d: [.15, .1, .25, 0] }), // reverência
  // o que ele faz quando ninguém o chama
  limpa: (t) => ({ dobra: .1, e: [.5, .12, 1.5, .55], d: [.55 + .05 * Math.sin(t * 7), .16 + .05 * Math.cos(t * 7), 1.6, .62] }),   // passa o pano numa câmera
  anota: (t) => ({ dobra: .16, e: [.45, .2, 1.15, .5], d: [.62 + .02 * Math.sin(t * 11), .1, 1.05, .45 + .06 * Math.sin(t * 5)] }), // escreve etiqueta no balcão
  relogio: () => ({ dobra: .02, e: [.75, .1, 1.75, .95], d: DESCANSO }),
  coca: (t) => ({ dobra: 0, e: DESCANSO, d: [1.5, .3, 2.15 + .08 * Math.sin(t * 8), .5] }),                                        // coça a cabeça
  trabalha: (t) => ({ dobra: .3, e: [.45, .16, 1.25, .5], d: [.5, .14 + .03 * Math.sin(t * 3), 1.35 + .05 * Math.sin(t * 6), .55 + .05 * Math.sin(t * 9)] }),
  mostra: () => ({ dobra: .05, e: DESCANSO, d: [1.15, .5, .25, 0] }),
  tchau: (t) => ({ dobra: .04, e: DESCANSO, d: [.25, 1.2, 0, -1.75 + .35 * Math.sin(t * 9)] }),
};
const DURA = { aceno: 1.5, tchau: 2.4, mostra: 1.8 };
const TAREFAS = { limpa: [9, 16], anota: [6, 11], coca: [2, 3], relogio: [2, 3], parado: [5, 10], trabalha: [14, 24] }; // quantos segundos cada uma dura
const OLHA_MAOS = { limpa: .42, anota: .5, relogio: .4, trabalha: .5 };                                           // e quanto a cabeça baixa para as mãos

// giro: para onde o corpo olha (0 = para a porta). cores: as que mudam em relação a COR.
export function criarVendedor({ cena, lugar = LUGAR, giro: frente = 0, cores: trocas = {}, avental = ["カメラ森", "KAMERA MORI"], visual = "dono", tarefas = ["limpa", "anota", "parado", "limpa", "coca", "parado"], ve = VE }) {
  const no = new THREE.Group(); no.position.set(lugar.x, 0, lugar.z); no.rotation.y = frente; cena.add(no);
  // caixa invisível para a mira
  const caixa = new THREE.Mesh(new THREE.BoxGeometry(.6, 1.65, .4)); caixa.position.y = .82; caixa.visible = false; no.add(caixa);
  const c = montar(no, avental, visual, { ...COR, ...trocas }); no.updateMatrixWorld(true);
  const rosto = new THREE.Vector3(lugar.x, OLHOS, lugar.z), _p = new THREE.Vector3();
  let gestoAtual = null, t0 = 0, relogio = 0, falando = false, letra = "", proximaPiscada = 2, giro = 0, inclina = 0, sorriso = 0, animo = 0;
  const abre = [1, 0], pose = { dobra: 0, e: [...DESCANSO], d: [...DESCANSO] };

  // a câmera e o pano (ou a chave de fenda) que ele tem nas mãos enquanto trabalha
  const naMao = grupo(c.tronco, 0, .3, .33); c.peca(naMao, (k) => k.em(0, 0, 0, 0, Math.PI, 0, () => maquinaDe(k, false)));
  const ferramenta = naMao.userData.pano = grupo(naMao, -.05, .05, .03); c.peca(ferramenta, (k) => { if (visual === "tecnico") { k.tubo(0xc4c5c6, [[.02, -.02, 0], [-.03, .02, 0]], [.004, .004], { n: 7, reta: true, passos: 1 }); k.tubo(0xc23a2e, [[-.03, .02, 0], [-.085, .065, 0]], [.009, .011], { n: 9, reta: true, passos: 1 }); } else k.torno(0xf0d98a, [[.001, -.014], [.04, -.016], [.055, -.004], [.036, .014], [.001, .02]], .85, { n: 18, passos: 2, mat: "algodao", onda: (a, y) => 1 + .12 * Math.sin(a * 5 + y * 60) }); }); naMao.visible = false;
  let tarefa = "parado", ateTarefa = 3, vez = 0, olharPara = null, ateOlhar = 0, pressa = false;
  // olha por um tempo para um ponto (um freguês, a porta)
  const olhar = (x, y, z, s = 3) => { olharPara = new THREE.Vector3(x, y, z); ateOlhar = relogio + s; };
  function novaTarefa() { tarefa = pressa && Math.random() < .5 ? "relogio" : tarefas[vez++ % tarefas.length]; const [a, b] = TAREFAS[tarefa]; ateTarefa = relogio + a + Math.random() * (b - a); }

  const gesto = (nome) => { gestoAtual = nome; t0 = relogio; };
  // chamada a cada letra que aparece na conversa ("" = terminou a frase)
  function falar(l) { falando = l !== ""; letra = l.toLowerCase(); }

  function andar(dt, camera) {
    relogio += dt; const vai = (k) => 1 - Math.exp(-dt * k);
    if (gestoAtual && relogio - t0 > DURA[gestoAtual]) gestoAtual = null;
    animo += ((falando ? 1 : 0) - animo) * vai(3);
    _p.copy(camera.position).sub(rosto); const longe = Math.hypot(_p.x, _p.z), chamam = longe < ve || falando || gestoAtual, vendo = olharPara && relogio < ateOlhar; // alguém perto: ele larga o que está fazendo
    if (chamam) { tarefa = "parado"; ateTarefa = Math.max(ateTarefa, relogio + 2.5); } else if (relogio > ateTarefa) novaTarefa();
    naMao.visible = !gestoAtual && animo < .3 && (tarefa === "limpa" || tarefa === "trabalha"); if (naMao.visible) { const p = naMao.userData.pano; p.position.x = -.05 + .035 * Math.sin(relogio * 7); }
    const alvo = gestoAtual ? POSES[gestoAtual](relogio - t0) : POSES[animo > .35 ? "fala" : tarefa](relogio);
    pose.dobra += (alvo.dobra - pose.dobra) * vai(9);
    for (const k of ["e", "d"]) for (let i = 0; i < 4; i++) pose[k][i] += (alvo[k][i] - pose[k][i]) * vai(8);
    const respira = Math.sin(relogio * 1.6);
    c.tronco.rotation.x = pose.dobra + .02; c.tronco.scale.y = 1 + respira * .006; no.position.y = 0;
    for (const b of c.bracos) { // o braço direito dele é o da esquerda de quem olha
      const [f, lado, cot, dentro] = b.l < 0 ? pose.d : pose.e;
      b.ombro.rotation.set(-f, 0, b.l * lado); b.cotovelo.rotation.set(-cot, 0, b.l * -dentro, "ZXY");
    }
    // cabeça acompanha você quando está perto; longe, olha a loja devagar
    if (vendo && !falando && longe > 1.6) _p.copy(olharPara).sub(rosto);
    const perto = longe < ve || vendo, dist = Math.hypot(_p.x, _p.z), lim = THREE.MathUtils.clamp, maos = !perto && OLHA_MAOS[tarefa];
    const y = maos ? tarefa === "relogio" ? .35 : 0 : perto ? lim(THREE.MathUtils.euclideanModulo(Math.atan2(_p.x, _p.z) - frente + Math.PI, Math.PI * 2) - Math.PI, -1, 1) : .5 * Math.sin(relogio * .35), x = maos || (perto ? lim(-Math.atan2(_p.y, dist), -.3, .3) : .1);
    giro += (y - giro) * vai(5); inclina += (x - inclina) * vai(5);
    c.cabeca.rotation.set(inclina - pose.dobra * .3 + animo * .05 * Math.sin(relogio * 4.2), giro, animo * .06 * Math.sin(relogio * 1.9), "YXZ");
    // olhos: pisca, e fecha sorrindo quando você está perto e ele não está falando
    if (relogio > proximaPiscada + .13) proximaPiscada = relogio + 1.8 + Math.random() * 3.5;
    sorriso += ((perto && !falando ? 1 : 0) - sorriso) * vai(2);
    const fechado = relogio > proximaPiscada || sorriso > .8 || gestoAtual === "aceno" || gestoAtual === "tchau";
    for (const o of c.abertos) o.visible = !fechado; for (const o of c.arcos) o.visible = fechado;
    for (const s of c.sobrancelhas) s.position.y = .295 + animo * (.006 + .006 * Math.sin(relogio * 2.7));
    const [l, a] = falando ? BOCA[letra] || [.8, .12] : [1, .12];
    abre[0] += (l - abre[0]) * vai(20); abre[1] += (a - abre[1]) * vai(20);
    c.boca.scale.set(.026 * abre[0], .024 * abre[1], .012);
  }
  return { no, caixa, rosto, andar, falar, gesto, olhar, apressar: (s) => { pressa = s; }, tarefa: () => tarefa, pronto: () => true };
}
