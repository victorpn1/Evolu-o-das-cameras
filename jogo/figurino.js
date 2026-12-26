// O corpo e a roupa de cada pessoa do jogo, no padrão escolhido pelo Victor: proporção alongada, facetas, rosto esculpido, tecidos e contorno fino.
//
// corpoDe(op, nivel) devolve uma malha só. nivel: 0 de perto (dedos, costuras, íris), 1 a meia distância, 2 de longe.
// Tudo é montado nas medidas de C e B e sai multiplicado por ESCALA; as juntas que dobram a malha (corpos.js) usam as mesmas medidas.
// As alturas da roupa são contadas em h: 0 no quadril, 1 na base do pescoço. S(g, h, fora) é o ponto na roupa a g graus da frente.
import * as THREE from "three";
import { Kit, Cabeca, G, mistura, tabela, tom, escurece } from "./formas.js";

export const ESCALA = 1.06;
export const C = { omb: { x: .15, y: 1.215 }, quad: .74, L: .172, fundo: .8, br: .46, rb: .05, mao: .037, pe: 1.05, pesc: .05 };
const H = C.omb.y + .05 - C.quad, Y = (h) => C.quad + h * H, V = (x, y, z) => new THREE.Vector3(x, y, z);
const ROSTO = [[21, 2, 11, -.0065], [22, 19, 9, .002], [36, -17, 14, .0085], [0, -5, 9, .004], [0, -27, 13, .003], [0, -41, 7, -.0025], [0, -56, 13, .007]]; // órbitas, sobrancelhas, testa, maçãs, nariz, boca, queixo
const CAB = { a: .143, b: .165, c: .15, e: 2.15, bochecha: .035, queixo: .2, y: 1.455, escultura: ROSTO, detalhe: 5 };
// Que junta dobra cada peça (JUNTAS_DEF, em corpos.js) e de quem é a cor. A direita da pessoa é x negativo.
export const PARTE = { CORPO: 0, PERNA: 1, BRACO: 5, CABECA: 9, TELA: 10, PAZ: 11, PEITO: 12, SOLTA: 13, ABERTA: 14, PE: 15, BARRA: 17 }; // PE e BARRA: os pés e a saia de quem veste quimono, que anda de passo curto
const { CORPO, PERNA, BRACO, CABECA, TELA, PAZ, PEITO, SOLTA, ABERTA, PE, BARRA } = PARTE, par = (base, s) => base + (s > 0 ? 1 : 0);
const ROUPA = 1, CALCA = 2, CABELO = 3, PELE = 4, ACENTO = 5;
const TINTA = 0x1d1310, BRANCO = 0xf6f2e8, METAL = 0xb9b4a8, OURO = 0xd9b25a, OSSO = 0xe8dcc0, PRETO = 0x17181a;
const TRONCO = { homem: [[1.0, -.14], [1.03, 0], [1.0, .25], [1.02, .55], [1.04, .75], [.88, .93], [.5, 1.04]], mulher: [[1.06, -.14], [1.02, 0], [.87, .33], [.94, .6], [.98, .74], [.82, .93], [.46, 1.04]] };
const PANO_DA = { camiseta: "algodao", camisa: "algodao", moletom: "moletom", jaqueta: "lona", terno: "la", colegial: "la", farda: "la", colete: "algodao", cardigan: "trico", acolchoado: "seda", casaco: "feltro", vestido: "algodao" };

const feitos = new Map();
// veste: camiseta, camisa, moletom, jaqueta, terno, colegial, farda, colete, cardigan, acolchoado, casaco, vestido
// penteado: curto, risca, topete, cachos, ondulado, raspado, calvo, chanel, longo, rabo, coque, chiquinhas
// braco: "solto", "guarda" (segura guarda-chuva), "foto", "prece" (mãos juntas)
export function corpoDe(op = {}, nivel = 0) {
  const chave = JSON.stringify([op, nivel]); if (!feitos.has(chave)) feitos.set(chave, montar(op, nivel));
  const de = feitos.get(chave), g = new THREE.BufferGeometry(); // cada um com os seus buffers: o lugar que fecha apaga só os dele
  for (const [k, a] of Object.entries(de.attributes)) g.setAttribute(k, new THREE.BufferAttribute(a.array, a.itemSize, a.normalized)); g.setIndex(new THREE.BufferAttribute(de.index.array, 1)); return g;
}

function montar({ veste = "camisa", manga, saia, shorts, meia, sapato = 0xe9e6df, tenis = sapato === 0xe9e6df, fora, gola, quimono, braco = "solto", guardaChuva, cachecol, mochila, bolsa, pasta, gravata, blusa, oculos, escuros, mascara, bone, gorro, balde, chapeu, pena, faixa, fones, fonesNoPescoco, camera, barba, bigode, cavanhaque, idoso, penteado = "curto", curtoAtras, trico, sorriso, sorri, boca, pisca, sardas, brincos, flor, leque, suspensorio, borboleta, bengala, bolsaLado = 1, jovem }, nivel) {
  const k = new Kit({ finura: [.62, .35, .2][nivel], nivel }), perto = nivel === 0, longe = nivel === 2, medio = !longe;
  const fem = !!(saia || quimono && penteado === "coque" || ["cachos", "longo", "rabo", "chiquinhas"].includes(penteado) || penteado === "chanel" && !fones || blusa);
  const solto = braco === "solto" || braco === "guarda", formal = veste === "terno" || veste === "colegial";
  k.tecidos = { t4: "pele", t3: "cabelo", t1: quimono ? "seda" : trico ? "trico" : PANO_DA[veste], t2: veste === "terno" || veste === "farda" || idoso || formal ? "la" : shorts ? "lona" : saia ? "algodao" : "jeans", t5: quimono ? "brocado" : "algodao" };
  const cinto = veste === "camisa" && idoso && !suspensorio && !saia; // camisa por dentro da calça, com cinto
  const de = (t, luz, g, b) => tom(t, luz, g, b), roupa = de(ROUPA), calca = de(CALCA), pele = de(PELE), cab = de(CABELO), acento = de(ACENTO), escuroR = de(ROUPA, .72);

  // ---------- medidas do tronco ----------
  let p, raio, onda, f = C.fundo;
  const vestir = (l, folga = 0) => {
    p = l.map(([r, h]) => [r * C.L + folga, Y(h)]); raio = (y) => tabela(y, p.map(([r, y]) => [y, r]));
    onda = (a, y) => { const q = a - Math.PI, h = (y - C.quad) / H; return 1 + .05 * Math.exp(-((q / .95) ** 2) - ((h - .66) / .2) ** 2) - .04 * Math.exp(-(((Math.PI - Math.abs(q)) / .7) ** 2) - ((h - .3) / .2) ** 2) + (h > 0 ? .034 * Math.sin(q * 4 + h * 17) * Math.exp(-(((h - .3) / .28) ** 2)) : .022 * Math.cos(q * 7) * Math.min(1, -h * .8)); };
  };
  const S = (g, h, d = 0) => { const y = Y(h), r = raio(y) * onda(Math.PI + g * G, y) + d; return [Math.sin(g * G) * r, y, Math.cos(g * G) * r * f]; };
  const z = (x, y, l = 1) => { const r = raio(y), s = Math.asin(Math.max(-1, Math.min(1, x / r))); return onda(l < 0 ? s : Math.PI + s, y) * f * Math.sqrt(Math.max(.0004, r * r - x * x)); };
  const normal = (g) => [Math.sin(g * G), 0, Math.cos(g * G)];
  const tronco = (cor, h0 = -.1, mat) => k.torno(cor, [[.001, Y(h0) + .004], [raio(Y(h0)) * .96, Y(h0)], ...p.filter(([, y]) => y > Y(h0) + .02), [.001, Y(1.06)]], f, { n: 32, passos: perto ? 5 : 2, onda, mat });
  const anel = (h, alt, d, cor, mat, n = 32) => k.torno(cor, [[raio(Y(h)) - .01, Y(h) - alt / 2], [raio(Y(h)) + d, Y(h) - alt * .42], [raio(Y(h)) + d * 1.25, Y(h)], [raio(Y(h)) + d, Y(h) + alt * .42], [raio(Y(h)) - .01, Y(h) + alt / 2]], f, { n, passos: 1, onda, mat });
  const fita = (cor, pts, larg, esp, mat, passos = 3) => k.correia(cor, pts, larg, esp, { passos: Math.max(1, Math.round(passos * (perto ? 1 : .5))), mat }), noCorpo = (cor, l, larg, esp = .008, d = .004, mat) => fita(cor, l.map(([g, h, e = 0]) => [S(g, h, d + e), normal(g)]), larg, esp, mat);
  const botao = (cor, g, h, d = .008, r = .0075) => { if (perto) k.bola(cor, ...S(g, h, d), r, r, r * .55, { n: 10, ry: g * G }); };
  // pedaço de pano costurado na roupa (bolso, vista dos botões): centro a g graus, de h1 (em cima) a h0; bico: quanto os cantos de baixo sobem
  const retalho = (cor, g, h1, h0, larg, d = .008, { bico = 0, mat, nu = 6, nv = 6 } = {}) => k.grade(cor, nu, nv, (u, v) => {
    const i = Math.round(u * nu), j = Math.round(v * nv), beira = i === 0 || i === nu || j === 0 || j === nv, x = Math.min(1, Math.max(0, (i - 1) / (nu - 2))) * 2 - 1, q = Math.min(1, Math.max(0, (j - 1) / (nv - 2))), h = mistura(h1, h0 + bico * Math.abs(x), q);
    return S(g + x * larg / 2 / raio(Y(h)) / G, h, beira ? -.008 : d); }, { mat, centro: [0, Y((h0 + h1) / 2), 0] });
  // parte de cima aberta na frente: do ângulo abre(h) de um lado até o outro, com a beirada virada para dentro
  const aberta = (cor, abre, h0, h1, d, mat) => {
    const nu = perto ? 30 : longe ? 12 : 18, nv = perto ? 14 : longe ? 5 : 8;
    k.grade(cor, nu, nv, (u, v) => { const h = mistura(h0, h1, Math.min(1, v * 1.0)), a = abre(h), i = Math.round(u * nu), g = i <= 0 || i >= nu ? (i <= 0 ? a : 360 - a) : mistura(a, 360 - a, (i - 1) / (nu - 2)); const q = S(g, h, i <= 0 || i >= nu || v === 0 ? -.006 : d); return q; }, { mat, centro: [0, Y((h0 + h1) / 2), 0] });
  };

  // ---------- braços e mãos ----------
  const POSE = { solto: [[.237, .999, -.009], [.242, .81, .04]], guarda: [[.235, 1.0, .11], [.135, 1.1, .235]], foto: [[.24, 1.1, .16], [.085, 1.36, .235]], prece: [[.225, 1.02, .1], [.03, 1.12, .225]] };
  function mao(q, F, N, pose, cabo) { return maoDe(k, pele, q, F, N, pose, cabo, C.mao * 1.2 * (fem ? .92 : 1)); }
  // manga inteira, do ombro ao punho; curta: a manga acaba antes do cotovelo e aparece o braço
  function mangas(cor, { grosso = 1, curta = 0, punho = null, panoPunho, mat, abre = 0, gomos = 0, larguraPunho = 1.16, ombro = cor } = {}) {
    for (const l of [-1, 1]) {
      const alto = gomos ? C.omb.y - .004 : C.omb.y + (grosso - 1) * .05; const cava = ombro !== cor; k.tubo(ombro, [[l * .045, alto + .042, -.012], [l * .1, alto + .024, -.006], [l * (cava ? .142 : .15), alto, 0]], [.036, .047, C.rb * (gomos ? 1.22 : grosso * (cava ? 1.3 : 1.14))], { n: cava ? 18 : 14, passos: perto ? 4 : 2, mat, oco: cava && medio }); // do pescoço ao ombro, sem degrau
      const livre = solto && !(braco === "guarda" && l > 0), [c0, m0] = POSE[livre ? "solto" : braco], folga = (grosso - 1) * .03, L = ([x, y, w]) => [l * (x + (livre ? abre + folga : 0)), y, w], { x, y } = C.omb, o = [l * (gomos ? x + .008 : x), gomos ? y - .02 : y, 0], e = L(c0), m = L(m0), r = C.rb * grosso, dentro = [l * x * .62, y - .034, 0], passos = gomos && medio ? (perto ? 16 : 14) : perto ? 7 : longe ? 2 : 3;
      k.na(livre ? par(BRACO, l) : CORPO, () => {
        const d = V(...m).sub(V(...e)).normalize(), ao = (t) => V(...m).addScaledVector(d, t).toArray(), n = longe ? 18 : 14;
        if (curta) {
          const R = C.rb * (fem ? .86 : .96), fim = o.map((v, i) => mistura(v, e[i], curta)); k.tubo(pele, [o, e, m], [R * .84, R * .82, R * .62], { n: 13, passos: perto ? 5 : 2 });
          k.tubo(cor, [dentro, o, fim], [r * .95, r * 1.14, r * 1.24], { n, passos: perto ? 5 : 2, oco: medio, mat });
          if (perto) k.tubo(escurece(cor, .82), [fim.map((v, i) => mistura(v, o[i], .1)), fim.map((v, i) => mistura(v, o[i], -.02))], [r * 1.27, r * 1.27], { n: 14, reta: true, oco: true, mat });
        } else {
          k.tubo(cor, [dentro, o, e, m], [r * (gomos ? .72 : .95), r * (gomos ? 1.02 : 1.12), r * 1.04, r * .97], { n, passos, dobra: gomos && medio ? (t) => .92 + .15 * Math.abs(Math.sin(t * Math.PI * gomos)) ** .55 : perto ? (t, w) => 1 + .12 * Math.sin(t * 40 + Math.sin(w) * 1.6) * Math.exp(-(((t - .66) / .17) ** 2)) : null, mat, oco: medio });
          if (punho !== null && medio) k.tubo(punho, [ao(-.022), ao(.012)], [r * larguraPunho * (panoPunho === "ribana" ? 1.12 : 1), r * larguraPunho * .96], { n: 14, reta: true, oco: true, rente: true, mat: panoPunho, passos: 1 });
        }
      });
      const q = { m: V(...m).addScaledVector(d_(e, m), curta ? 0 : .008).toArray(), l };
      if (braco === "prece") mao(q, [-l * .1, 1, .12], [-l, 0, 0], "junta");
      else if (braco === "foto") mao(q, [-l * .5, .6, .3], [-l * .6, 0, -.8], "segura");
      else if (!livre) { const g = mao(q, [-.35, .02, 1], [-1, 0, -.3], "segura"); if (guardaChuva) guarda(g); }
      else maosLivres(q, l);
    }
  }
  const d_ = (a, b) => V(...b).sub(V(...a)).normalize();
  function maosLivres(q, l) {
    if (l > 0) { k.na(par(BRACO, 1), () => { if (pasta) { const g = mao(q, [0, -1, .02], [-1, 0, 0], "segura", .011); valise(g); } else mao(q, [-.06, -1, .14], [-1, 0, -.25], "solta"); }); return; }
    if (longe) { k.na(BRACO, () => mao(q, [.06, -1, .14], [1, 0, -.25], "solta")); return; }
    k.na(SOLTA, () => { if (bengala) { const g = mao(q, [0, -.3, 1], [1, 0, 0], "segura", .0125), { x, y, z: w } = g; k.tubo(bengala, [[x, .012, w + .02], [x, y + .03, w], [x, y + .075, w + .012], [x, y + .092, w + .05], [x, y + .066, w + .082]], [.0125, .0125, .0145, .0145, .0135], { n: 9, passos: perto ? 5 : 2, mat: "madeira" }); k.tubo(0x2b1b14, [[x, .004, w + .02], [x, .04, w + .02]], [.017, .015], { n: 8, reta: true, passos: 1 }); }
      else if (leque) { const g = mao(q, [.2, -.78, .62], [1, 0, .1], "segura", .0075); k.em(g.x, g.y, g.z, .9, .35, .1, () => { k.tubo(0xc99a5a, [[0, -.05, 0], [0, .16, 0]], [.0075, .0075], { n: 7, reta: true, mat: "madeira" }); k.bola(BRANCO, 0, .165, 0, .092, .087, .007, { n: 26 }); k.bola(0xd2453f, 0, .165, .005, .046, .046, .0055, { n: 20 }); }); }
      else mao(q, [.06, -1, .14], [1, 0, -.25], "solta"); });
    // só aparecem no gesto que pede (ic.y): o celular ou a câmera na mão, os dois dedos do "paz" e a mão aberta do aceno
    k.na(TELA, () => { mao(q, [0, -.6, .8], [0, .8, .6], "solta"); const [x, y, w] = q.m, up = V(0, -.43, .9), n = V(0, .9, .43).normalize(), O = V(x, y, w).addScaledVector(up.normalize(), .105).addScaledVector(n, .024);
      k.dentro(new THREE.Matrix4().makeBasis(up.clone().cross(n), up, n).setPosition(O), () => { if (camera) maquina(camera === "a1", 0); else { k.bola(PRETO, 0, 0, 0, .037, .076, .008, { n: 14, e: 8 }); k.calado(() => k.bola(0x9cc4e6, 0, 0, .004, .032, .068, .006, { n: 12, e: 8 })); } }); });
    k.na(PAZ, () => mao(q, [0, -1, .05], [0, 0, -1], "paz")); k.na(ABERTA, () => mao(q, [0, -1, 0], [0, 0, 1], "aberta"));
  }
  function maquina(a1, topo) { maquinaDe(k, a1, topo); }
  function valise(g) { const { x, y, z: w } = g, e2 = escurece(pasta, .75); k.tubo(e2, [[x, y - .055, w - .06], [x, y - .008, w - .045], [x, y, w], [x, y - .008, w + .045], [x, y - .055, w + .06]], [.0085, .0085], { n: 8, passos: 3, mat: "couro" }); k.bola(pasta, x, y - .18, w, .038, .125, .17, { n: 20, e: 6, mat: "couro" }); if (medio) k.bola(e2, x, y - .11, w, .04, .055, .172, { n: 18, e: 6, mat: "couro" }); if (perto) for (const s of [-1, 1]) k.bola(OURO, x + .04, y - .165, w + s * .09, .005, .012, .011, { n: 9, e: 4 }); }
  function guarda(g) { const cx = .075, cy = 1.86, cz = .08, R = .56, n = longe ? 8 : 16, ponta = [cx, cy + .06, cz], pano = (cor, dy, dentro) => k.grade(cor, n, longe ? 2 : 4, (u, v) => { const a = u * 2 * Math.PI, gomo = Math.abs(Math.cos(a * 4)), r = Math.max(.001, v) * R * (1 - .055 * (1 - gomo) * v); return [cx + Math.sin(a) * r, cy + .02 - .2 * v ** 1.7 - .012 * (1 - gomo) * v - dy, cz + Math.cos(a) * r]; }, { fecha: true, centro: [cx, dentro ? cy + 2 : cy - 1, cz], mat: "seda" });
    pano(guardaChuva, 0, false); k.calado(() => pano(escurece(guardaChuva, .6), .004, true)); k.tubo(0x9a9a9a, [[g.x + .004, g.y - .13, g.z + .02], ponta], [.0075, .0065], { n: 7, reta: true, passos: 1 }); if (medio) { k.tubo(0x5a3622, [[g.x + .006, g.y - .17, g.z + .06], [g.x + .006, g.y - .19, g.z + .03], [g.x + .004, g.y - .14, g.z + .02], [g.x, g.y - .05, g.z + .004]], [.012, .012], { n: 8, mat: "madeira" }); k.bola(METAL, cx, cy + .06, cz, .008, .03, .008, { n: 8 }); } }

  // ---------- pernas ----------
  function pes() {
    for (const l of [-1, 1]) k.na(par(PERNA, l), () => k.em(l * .088, 0, .03, 0, l * .16, 0, () => { const q = C.pe;
      if (tenis) { const cor = sapato, sola = sapato === 0xe9e6df ? 0xcfc8ba : BRANCO; k.bola(cor, 0, .05 * q, .008, .052 * q, .05 * q, .098 * q, { n: 14, e: 2.4, mat: "lona" }); k.bola(sola, 0, .017, .008, .057 * q, .018, .106 * q, { n: 14, e: 3 }); if (medio) k.bola(sapato === 0xe9e6df ? acento : BRANCO, 0, .036 * q, .068 * q, .047 * q, .03 * q, .038 * q, { n: 16, e: 2.4 }); if (perto) for (const i of [0, 1]) k.tubo(BRANCO, [[-.024, .088 * q - i * .009, (.02 + i * .024) * q], [.024, .088 * q - i * .009, (.02 + i * .024) * q]], [.006, .006], { n: 6, reta: true, passos: 1 }); }
      else { k.bola(sapato, 0, .048 * q, .008, .05 * q, .045 * q, .1 * q, { n: 15, e: 2.4, mat: "couro" }); if (medio) k.bola(escurece(sapato, .5), 0, .013, .008, .054 * q, .014, .106 * q, { n: 14, e: 3 }); } }));
  }
  // calça inteira: quadril e pernas numa peça só, com dobras no gancho, no joelho e na barra. vinco: a prega passada na frente
  function calcas(cor, topo, larg, { vinco = 0, barra = null, ate = .062 } = {}) {
    for (const l of [-1, 1]) k.na(par(PERNA, l), () => {
      const N = [[Y(topo), 0, C.L * larg, C.L * larg * f], [C.quad + .03, .008, C.L * (larg - .06), C.L * larg * .8], [C.quad - .02, .045, C.L * (larg - .1) - .034, C.L * larg * .76], [C.quad - .07, .072, .104, .114], [C.quad - .14, .081, .09, .1], [C.quad * .52, .084, ate > .1 ? .09 : .073, ate > .1 ? .1 : .08], [.2, .087, .069, .074], [.062, .088, .073, .083]];
      k.calca(cor, l, ate > .1 ? [...N.filter(([y]) => y > ate + .02), [ate, .085, .094, .104]] : N, perto && ate < .1 ? (a, t) => vinco * Math.exp(-(((a - Math.PI / 2) / .2) ** 2)) * Math.min(1, t * 5) + .025 * Math.sin(t * 74 + Math.cos(a) * 2.2) * Math.exp(-(((t - .86) / .05) ** 2)) + .035 * Math.sin(t * 52 + Math.sin(a) * 2) * Math.exp(-(((t - .56) / .07) ** 2)) + .012 * Math.sin(a * 3 + t * 60) * Math.exp(-(((t - .24) / .07) ** 2)) : () => 0);
      if (barra !== null && medio) k.tubo(barra, [[l * .088, .128, 0], [l * .088, .066, 0]], [.093, .092], { n: 18, reta: true, oco: true, chato: 1.1, lado: [1, 0, 0], passos: 1 });
    });
  }
  function pernasNuas() {
    for (const l of [-1, 1]) k.na(par(PERNA, l), () => { const cor = meia ?? pele; k.tubo(cor, [[l * .078, C.quad - .02, 0], [l * .084, C.quad * .54, .006], [l * .087, .3, -.004], [l * .088, .09, 0]], [.066, .05, .049, .034], { n: 14, passos: perto ? 4 : 2, mat: meia ? "algodao" : undefined }); if (!meia && medio) { k.tubo(BRANCO, [[l * .0875, .19, 0], [l * .088, .08, 0]], [.0415, .04], { n: 14, reta: true, passos: 1, oco: false, mat: "ribana" }); } });
  }
  // saia de pregas ou rodada: de h = topo até a altura y
  function saiaDe(cor, topo, y, r0, r1, pregas, mat) {
    const n = pregas && perto ? pregas * 2 : longe ? 14 : 26, ond = (a, q) => 1 + (pregas && medio ? (Math.round(a / (2 * Math.PI) * n) % 2 ? -.045 : .03) : .03 * Math.cos(a * 6 + 1)) * Math.min(1, Math.max(0, (Y(topo) - q) * 5));
    k.torno(cor, [[r1 * .55, y + .09], [r1 * .93, y + .012], [r1, y], [mistura(r0, r1, .68), mistura(Y(topo), y, .55)], [r0 * 1.06, Y(topo) - .06], [r0, Y(topo)], [r0 * .9, Y(topo) + .004]], .86, { n: n / k.f, passos: perto ? 3 : 1, onda: ond, mat });
  }

  // ---------- roupa ----------
  if (quimono) quimonoInteiro();
  else {
    const base = TRONCO[fem ? "mulher" : "homem"];
    if (veste === "moletom") moletom(); else if (veste === "acolchoado") acolchoado(); else if (["jaqueta", "cardigan", "terno", "colegial", "colete", "casaco"].includes(veste)) sobreposta(base); else simples(base);
    if (saia && veste !== "vestido") { const casacoLongo = veste === "casaco"; saiaDe(calca, .06, casacoLongo ? .36 : veste === "colegial" ? .46 : .4, C.L * .98, casacoLongo ? .19 : .235, veste === "colegial" || veste === "camisa" || trico ? 13 : 0); if (veste === "camisa" || veste === "camiseta") anel(.07, .03, .006, escurece(calca, .8)); }
    if (veste === "vestido") saiaDe(roupa, .2, .38, C.L * .97, .25, 0, "algodao");
    if (saia) pernasNuas(); else if (shorts) { pernasNuas(); calcas(calca, .0, .93, { ate: .43 }); } else if (!suspensorio && !cinto) calcas(calca, .0, .93, { vinco: formal || idoso ? .07 : 0, barra: ["moletom", "camisa", "camiseta", "acolchoado"].includes(veste) && !idoso && !trico ? de(CALCA, 1.7) : null });
    pes();
  }

  function virada(...a) { viradaDe(k, Y(1) - .05, ...a); }
  function colarinho(cor, aberto = 0) {
    if (longe) return; const R = C.pesc * 1.3, y = Y(1), ang = (v, fim) => (184 - (184 - fim) * v) * G;
    virada(cor, (v) => { const a = ang(v, 7 + aberto * 400); return [Math.sin(a) * R, y + mistura(.05, .012, v ** 2), -.0 + Math.cos(a) * R * (1 + .16 * v)]; },
      (v) => { const a = ang(v, 30 + aberto * 700), r = R * (1.4 + .16 * v), q = Math.max(0, (v - .55) / .45); return [Math.sin(a) * r, y + .006 - .066 * q ** 1.4, mistura(Math.cos(a) * r, z(.045, y - .05) + .026, q ** 1.5)]; }, .006, undefined);
  }
  // gola de camisa sem gravata: em pé atrás, dobrada por fora, com as pontas caídas sobre o peito
  function golaDeCamisa(cor, aberta = 0, abas = 34, larga = 1.62) { // abas: a quantos graus ficam as pontas; larga: menor quando há outra peça por cima
    if (longe) return; const R = C.pesc * 1.36, y = Y(1), ang = (v, fim) => (184 - (184 - fim) * v) * G;
    virada(cor, (v) => { const a = ang(v, aberta - 3); return [Math.sin(a) * R, y + mistura(.068, .008, v ** 2), Math.cos(a) * R * (1 + .2 * v)]; },
      (v) => { const a = ang(v, abas + aberta), r = R * (larga + .1 * v), q = Math.max(0, (v - .5) / .5), Q = y + .03 - .088 * q ** 1.5; return [Math.sin(a) * r, Q, mistura(Math.cos(a) * r * .95, z(Math.sin(a) * r, Q) + .024, q ** 1.5)]; }, .008, undefined);
  }
  function gravataDe(cor) { const y = Y(.97); k.bola(cor, 0, y, z(0, y) + .02, .019, .018, .013, { n: 11, e: 3, mat: "seda" }); const v = [.94, .8, .62, .46]; fita(cor, v.map((h, i) => [[0, Y(h), z(0, Y(h)) + .013], [0, .1, 1]]), .04, .009, "seda"); if (perto) k.bola(cor, 0, Y(.43), z(0, Y(.43)) + .012, .017, .02, .005, { n: 6, mat: "seda" }); }
  function laco(cor, grande = 1) { const y = Y(.955), w = Math.max(z(0, y), C.pesc) + .022; for (const l of [-1, 1]) k.em(0, y, w, 0, l * .25, 0, () => k.chapa(cor, (u, v) => V(l * v * .058 * grande, (u - .5) * mistura(.02, .062, Math.sin(v * 1.9)) * grande, 0), .013, { nu: 6, nv: 5, mat: "seda" })); k.bola(escurece(cor, .8), 0, y, w + .006, .014 * grande, .016 * grande, .013, { n: 10, mat: "seda" }); }
  function zipe(cor, h0, h1) { if (perto) noCorpo(cor, [[0, h0], [0, mistura(h0, h1, .5)], [0, h1]], .012, .006, .012); }

  function simples(base) { // camiseta, camisa, farda, vestido
    vestir(base); const noCos = suspensorio || veste === "vestido"; tronco(roupa, suspensorio ? .17 : cinto ? .04 : noCos ? .17 : saia ? .055 : veste === "camisa" ? -.1 : -.12);
    const curta = !manga && veste === "camiseta" || veste === "vestido";
    if (veste === "camiseta" && !trico) { if (medio) { k.torno(escuroR, [[C.pesc * 1.2, Y(1.02)], [C.pesc * 1.62, Y(1.015)], [C.pesc * 1.66, Y(1.035)], [C.pesc * 1.3, Y(1.06)]], .95, { n: 22, passos: 1 }); anel(-.105, .022, .003, escurece(roupa, .86)); } }
    if (trico) { k.torno(de(ROUPA, 1.35), [[C.pesc * 1.1, Y(1.0)], [C.pesc * 1.75, Y(1.005)], [C.pesc * 1.72, Y(1.07)], [C.pesc * 1.15, Y(1.08)]], .96, { n: 24, passos: 1, mat: "ribana" }); anel(-.08, .05, .006, de(ROUPA, 1.35), "ribana");
      if (perto) { for (const s of [-1, 1]) for (const g of [17, 44]) noCorpo(de(ROUPA, 1.7), [[s * g, .86], [s * g, .5], [s * g, .02]], .008, .007, .002); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const h = .86 - i * .092; noCorpo(de(ROUPA, 1.6), [[s * 8, h, s > 0 ? .004 : 0], [0, h - .046, .004], [-s * 8, h - .092, s > 0 ? 0 : .004]], .013, .012, .003); } } }
    if (veste === "camisa") {
      if (suspensorio) colarinho(BRANCO); else golaDeCamisa(de(ROUPA, 1.1));
      const fim = suspensorio ? .24 : cinto ? .1 : saia ? .08 : -.09; if (medio) retalho(de(ROUPA, 1.06), 0, .93, fim, .034, .009, { nv: perto ? 14 : 6, nu: 4 }); for (let i = 0; i < (borboleta ? 3 : 5); i++) botao(0xf2efe6, 0, .84 - i * (cinto || saia ? .165 : .19), .012);
      if (perto && !suspensorio && !bolsa) { retalho(de(ROUPA, .95), 33, .7, .49, .07, .009, { bico: .035 }); retalho(de(ROUPA, 1.08), 33, .715, .665, .076, .013); botao(0xf2efe6, 33, .688, .016, .006); } // bolso com pala
      if (perto && !suspensorio && penteado !== "longo") { noCorpo(de(ROUPA, .86), Array.from({ length: 11 }, (_, i) => [118 + i * 12.4, .8]), .006, .005, .003); noCorpo(de(ROUPA, .86), [.79, .6, .4, .22].map((h) => [180, h]), .006, .005, .003); } // pala e prega das costas
      if (!suspensorio && !cinto && !saia) anel(-.09, .02, .003, de(ROUPA, .85));
    }
    if (veste === "farda") { k.torno(de(ROUPA, .85), [[C.pesc * 1.1, Y(.99)], [C.pesc * 1.62, Y(1.0)], [C.pesc * 1.5, Y(1.1)], [C.pesc * 1.05, Y(1.1)]], .97, { n: 22, passos: 1 }); if (medio) retalho(de(ROUPA, 1.35), 0, .97, -.08, .034, .009, { nv: perto ? 14 : 6, nu: 4 }); for (let i = 0; i < 5; i++) botao(OURO, 0, .87 - i * .2, .014, .0105); if (perto) { for (const s of [-1, 1]) { retalho(de(ROUPA, 1.5), s * 36, .7, .63, .078, .01, { bico: .015 }); botao(OURO, s * 36, .655, .014, .006); retalho(de(ROUPA, 1.5), s * 36, .16, .08, .092, .01, { bico: .015 }); } noCorpo(de(ROUPA, 1.6), [.93, .7, .5, .3, .1, -.06].map((h) => [180, h]), .006, .005, .004); } anel(-.09, .03, .005, de(ROUPA, .75)); if (perto) k.bola(OURO, .03, Y(1.05), C.pesc * 1.45, .007, .007, .004, { n: 8 }); }
    if (veste === "vestido") { if (medio) k.torno(acento, [[C.pesc * 1.25, Y(1.0)], [C.pesc * 1.75, Y(1.0)], [C.pesc * 1.7, Y(1.03)], [C.pesc * 1.3, Y(1.05)]], .96, { n: 22, passos: 1 }); if (medio) laco(acento, .8); anel(.2, .06, .022, acento); if (perto) k.em(...S(180, .21, .036), 0, Math.PI, 0, () => { for (const l of [-1, 1]) k.em(0, 0, 0, 0, 0, l * .5, () => k.chapa(acento, (u, v) => V(l * v * .085, (u - .5) * mistura(.02, .06, Math.sin(v * 1.9)), 0), .009, { nu: 6, nv: 5 })); }); }
    mangas(roupa, { grosso: trico ? 1.1 : 1, curta: curta ? .62 : 0, punho: trico ? de(ROUPA, 1.35) : curta ? null : veste === "camisa" ? de(ROUPA, 1.06) : de(ROUPA, .9), larguraPunho: veste === "camisa" && !suspensorio ? 1.13 : 1.16, panoPunho: trico ? "ribana" : undefined });
    if (gravata && veste !== "colegial") gravataDe(gravata);
    if (suspensorio || cinto) calcaAlta(); if (borboleta) laco(borboleta, 1);
  }
  function calcaAlta() { // calça de cintura alta, com cinto ou com suspensórios de couro, que cruzam nas costas
    const top = cinto ? .14 : .25, W = cinto ? .945 : 1, claro = de(CALCA, 1.3), y = C.omb.y; calcas(calca, top - .02, 1.1 * W, { vinco: .07 }); k.torno(calca, [[C.L * 1.02 * W, Y(top - .1)], [C.L * 1.108 * W, Y(top - .085)], [C.L * 1.138 * W, Y(top - .03)], [C.L * 1.13 * W, Y(top)], [C.L * 1.02 * W, Y(top) - .002]], f, { n: 34, passos: 1, onda });
    const Z = (x, q) => W * C.L * mistura(1.03, 1.135, Math.min(1, Math.max(0, (q - C.quad) / H / .16))) * f * Math.sqrt(Math.max(.01, 1 - (x / (C.L * 1.1)) ** 2)) + .004;
    if (perto) { k.tubo(de(CALCA, .5), [[0, Y(top - .09), Z(0, Y(top - .09))], [.004, C.quad + .01, Z(0, C.quad + .01) - .002], [0, C.quad - .035, Z(0, C.quad) - .018]], [.0032, .0032], { n: 6 }); if (!cinto) k.bola(OSSO, 0, Y(top - .043), C.L * 1.145 * f * 1.045, .011, .011, .006, { n: 12 }); for (const l of [-1, 1]) k.tubo(claro, [[l * .118, Y(top - .1), Z(.118, Y(top - .1)) + .002], [l * .142, C.quad + .012, Z(.142, C.quad + .012) + .002]], [.0045, .0045], { n: 7 }); }
    if (cinto) { const R = C.L * 1.085; k.torno(0x4a2f20, [[R - .02, Y(top - .085)], [R + .004, Y(top - .08)], [R + .007, Y(top - .045)], [R + .004, Y(top - .01)], [R - .02, Y(top - .005)]], f, { n: 34, passos: 1, onda, mat: "couro" }); if (perto) { const w = z(0, Y(top - .045)) * R / raio(Y(top - .045)) + .008; k.bola(OURO, 0, Y(top - .045), w, .026, .021, .006, { n: 14, e: 5 }); k.bola(0x4a2f20, 0, Y(top - .045), w + .003, .017, .012, .006, { n: 12, e: 5, mat: "couro" }); }
      if (medio) for (const l of [-1, 1]) k.na(par(PERNA, l), () => k.tubo(calca, [[l * .088, .1, 0], [l * .088, .055, 0]], [.083, .085], { n: 18, reta: true, oco: true, chato: 1.1, lado: [1, 0, 0], passos: 1 })); return; }
    for (const l of [-1, 1]) { const L = ([x, a, b]) => [l * x, a, b]; fita(suspensorio, [[S(33, top + .1, .01), [.5, 0, 1]], [S(33, .45, .01), [.5, 0, 1]], [S(33, .65, .01), [.45, .1, 1]], [S(32, .84, .01), [.35, .3, 1]], [[.106, y + .045, .066], [0, .8, 1]], [[.11, y + .078, 0], [0, 1, 0]], [[.1, y + .05, -.075], [0, .8, -1]], [S(152, .82, .008), [.4, .2, -1]], [S(170, .62, .009), [.1, 0, -1]], [S(184, .52, l > 0 ? .008 : .013), [0, 0, -1]], [S(203, top + .1, .01), [-.4, 0, -1]]].map(([q, n]) => [L(q), L(n)]), .029, .008, "seda");
      if (medio) for (const [g, n] of [[33, [.5, 0, 1]], [204, [-.4, 0, -1]]]) { fita(0x5a3622, [[L(S(g, top + .1, .012)), L(n)], [L(S(g, top + .03, .013)), L(n)], [L(S(g, top - .05, .021)), L(n)]], .024, .007, "couro", 2); if (perto) { k.bola(OURO, ...L(S(g, top + .1, .015)), .018, .008, .007, { n: 10, e: 5, ry: l * g * G }); k.bola(OURO, ...L(S(g, top - .04, .026)), .0075, .0075, .005, { n: 10, ry: l * g * G }); } }
      if (medio) k.na(par(PERNA, l), () => k.tubo(calca, [[l * .088, .1, 0], [l * .088, .055, 0]], [.083, .085], { n: 18, reta: true, oco: true, chato: 1.1, lado: [1, 0, 0], passos: 1 })); }
  }

  function moletom() { // com capuz caído, cordão e bolso canguru
    vestir([[1.04, -.03], [1.09, .06], [1.14, .16], [1.1, .45], [1.04, .75], [.88, .93], [.5, 1.04]]); tronco(roupa, -.03);
    k.torno(escuroR, [[C.L * .9, Y(-.09)], [C.L * 1.07, Y(-.08)], [C.L * 1.125, Y(-.02)], [C.L * 1.15, Y(.045)], [C.L, Y(.075)]], f * 1.01, { mat: "ribana", n: 32, passos: perto ? 3 : 1, onda: (a, y) => onda(a, y) * (1 + .014 * Math.cos(a * 16)) });
    const P = C.pesc, om = Y(1), GOLA = (a, v) => { const b = (1 - Math.cos(a)) / 2, q = Math.exp(-(((Math.PI - Math.abs(a)) / .95) ** 2)), fr = Math.exp(-((a / .5) ** 2));
      const r = tabela(v, [[0, 1.02], [.2, 1.2], [.36, 1.42 + .22 * b], [.52, 1.85 + .5 * q], [.68, 2.3 + .75 * q], [.84, 2.62 + .72 * q], [1, 2.5 + .3 * q]]) * P + .004 * Math.sin(a * 5 + v * 7) * b + .03 * Math.exp(-((a / 1) ** 2)) * Math.min(1, v * 2), y = om + tabela(v, [[0, -.02], [.2, .02 + .012 * b], [.36, .036 + .03 * b], [.52, .03 + .026 * b], [.68, .012 - .014 * q], [.84, -.03 - .085 * q], [1, -.066 - .13 * q]]) - (.012 * Math.min(1, v * 3) + .024 * v) * fr;
      return [Math.sin(a) * r * 1.06, y, Math.cos(a) * r - .006]; }, volta = (u) => (u - .5) * 2 * Math.PI;
    k.grade(roupa, perto ? 32 : longe ? 12 : 18, perto ? 14 : longe ? 5 : 8, (u, v) => GOLA(volta(u), v), { centro: [0, om - .06, 0] }); if (medio) k.calado(() => k.grade(de(ROUPA, .4), 18, 3, (u, v) => { const [x, y, w] = GOLA(volta(u), .3), s = mistura(.98, .3, v); return [x * s, y - .012 - .02 * v, w * s]; }, { centro: [0, om - .5, 0] }));
    if (medio) { const Y0 = Y(.44), Y1 = Y(.05), meia = (v) => C.L * tabela(v, [[0, .4], [.5, .74], [1, .77]]); k.remendo(roupa, Y0, Y1, meia, z, .017, perto ? {} : { nu: 8, nv: 5 }); if (perto) for (const l of [-1, 1]) k.tubo(escuroR, [.02, .16, .32, .48].map((v) => { const x = l * meia(v), y = mistura(Y0, Y1, v); return [x, y, z(x, y) + .012]; }), [.0075, .0085, .0075], { n: 9, passos: 2 }); }
    if (perto) { const costura = []; for (let i = 0; i <= 8; i++) { const q = GOLA(Math.PI * .9999, mistura(.38, .97, i / 8)); costura.push([0, q[1] + .002, q[2] - .001]); } k.tubo(escuroR, costura, [.0035, .0035], { n: 5, passos: 1 }); }
    if (medio) for (const l of [-1, 1]) { const o = GOLA(l * .3, .78), F = l > 0 ? .57 : .62, s = (g, h, d) => S(l * g, h, d), pts = [[o[0], o[1], o[2] + .004], [o[0] + l * .002, o[1] - .014, o[2] + .013], s(15, .84, .016), s(16.5, .74, .011), s(14.5, F + .03, .01)], e = pts.at(-1); k.tubo(BRANCO, pts, [.0058, .0058], { n: 8, passos: perto ? 3 : 1 });
      if (perto) { k.bola(METAL, o[0], o[1], o[2] + .003, .0105, .0105, .006, { n: 12 }); k.bola(BRANCO, e[0], e[1] - .002, e[2] + .002, .0105, .0095, .0095, { n: 10 }); k.tubo(BRANCO, [[e[0], e[1] - .008, e[2] + .001], [e[0], e[1] - .03, e[2] + .002]], [.0055, .0055], { n: 8, reta: true, passos: 1 }); k.tubo(METAL, [[e[0], e[1] - .028, e[2] + .002], [e[0], e[1] - .044, e[2] + .003]], [.0066, .0066], { n: 8, reta: true, passos: 1 }); } }
    mangas(roupa, { grosso: 1.2, punho: escuroR, panoPunho: "ribana", larguraPunho: 1.06, abre: .01 });
  }
  function acolchoado() { // gomos de pluma costurados, na frente, nas costas e nas mangas; zíper com puxador, gola alta e barra de elástico
    vestir([[.97, -.16], [1.03, -.1], [1.08, .02], [1.07, .3], [1.08, .6], [1.07, .77], [.96, .92], [.62, 1.04]]); tronco(roupa, -.13);
    const N = 7, h0 = -.09, h1 = 1.0, nv = longe ? 0 : N * (perto ? 5 : 3), P = C.pesc, y = Y(1), aba = de(ROUPA, .8), gomo = (q) => Math.abs(Math.sin(q * Math.PI)) ** .55;
    if (medio) k.grade(roupa, perto ? 30 : 18, nv, (u, v) => { const a = u * 360 - 180, q = v * N, fila = Math.min(N - 1, Math.floor(q)), frente = Math.min(1, Math.abs(a) / 9), rugas = 1 + (perto ? .16 * Math.sin(a * G * 11 + fila * 2.3) : 0); return S(a, mistura(h0, h1, v) - .012 * Math.cos(a * G), .003 + .021 * gomo(q) * frente * rugas * (v > .9 ? .6 : 1)); }, { fecha: true, centro: [0, Y(.4), 0] });
    anel(-.12, .062, .014, aba, "ribana");
    // gola: dois gomos, com o forro aparecendo por dentro
    k.torno(roupa, [[P * 1.5, y - .03], [P * 2.12, y - .014], [P * 2.2, y + .012], [P * 2.0, y + .031], [P * 2.12, y + .052], [P * 1.98, y + .074], [P * 1.62, y + .078], [P * 1.36, y + .05]], .98, { n: 26, passos: perto ? 2 : 1 });
    if (medio) k.torno(acento, [[P * 1.3, y + .03], [P * 1.42, y + .072], [P * 1.62, y + .082], [P * 1.7, y + .076], [P * 1.6, y + .06]], .98, { n: 22, passos: 1, mat: "feltro" });
    if (longe) noCorpo(METAL, [[0, -.12], [0, .15], [0, .4], [0, .65], [0, .9]], .014, .008, .008, "liso");
    if (medio) { // a vista do zíper, do queixo à barra
      retalho(aba, 0, .9, -.15, .036, .012, { nv: perto ? 14 : 6, nu: 4 }); fita(aba, [[S(0, .84, .008), [0, .1, 1]], [S(0, .92, .02), [0, .3, 1]], [[0, y - .012, P * 2.12 + .008], [0, .2, 1]], [[0, y + .018, P * 2.18 + .006], [0, 0, 1]], [[0, y + .05, P * 2.1 + .006], [0, 0, 1]], [[0, y + .076, P * 1.86], [0, .7, .7]]], .034, .01);
      retalho(METAL, 0, .9, -.14, .0085, .017, { nv: perto ? 14 : 6, nu: 4, mat: "liso" }); fita(METAL, [[S(0, .84, .014), [0, .1, 1]], [S(0, .92, .027), [0, .3, 1]], [[0, y - .012, P * 2.12 + .015], [0, .2, 1]], [[0, y + .018, P * 2.18 + .012], [0, 0, 1]], [[0, y + .054, P * 2.1 + .012], [0, 0, 1]]], .008, .006); }
    if (perto) { const q = S(0, .8, .024); k.bola(METAL, ...q, .008, .011, .006, { n: 8, e: 4 }); k.bola(acento, q[0], q[1] - .024, q[2] + .002, .0065, .017, .004, { n: 8, e: 4 });
      for (const l of [-1, 1]) { const L = ([a, b, c]) => [l * a, b, c]; fita(aba, [[S(27, .33, .026), [.4, 0, 1]], [S(33, .23, .029), [.5, 0, 1]], [S(39, .13, .029), [.6, 0, 1]], [S(44, .04, .026), [.6, 0, 1]]].map(([q, n]) => [L(q), L(n)]), .02, .01); fita(METAL, [[S(29, .3, .032), [.4, 0, 1]], [S(33.5, .22, .034), [.5, 0, 1]], [S(39, .13, .034), [.6, 0, 1]], [S(42, .08, .032), [.6, 0, 1]]].map(([q, n]) => [L(q), L(n)]), .0055, .005); }
      const e = S(33, .73, .024); k.em(...e, 0, 33 * G, 0, () => { k.bola(acento, 0, 0, 0, .021, .015, .005, { n: 12, e: 5 }); k.bola(aba, 0, 0, .003, .011, .006, .004, { n: 8 }); }); }
    mangas(roupa, { grosso: 1.3, gomos: 6, abre: .012, punho: aba, panoPunho: "ribana", larguraPunho: .84 });
  }
  function sobreposta(base) { // uma peça por baixo e outra aberta por cima
    const dentro = fora ? roupa : formal ? blusa ? acento : 0xf4f2ec : veste === "colete" ? 0xe4ddcd : acento, cor = fora ?? roupa, beira = fora ? escurece(fora, .78) : escuroR, mat = fora ? "lona" : PANO_DA[veste];
    const porFora = base.map(([r, h]) => [r + (h < 0 && saia ? .16 : h < .1 && saia ? .07 : .035), h - (h < 0 ? .04 : 0)]);
    vestir(base, longe ? -.014 : 0); tronco(dentro, -.06, "algodao");
    if (veste === "casaco") vestir([[1.34, -.72], [1.2, -.45], [1.1, -.14], [1.08, .1], [1.02, .35], [1.06, .6], [1.1, .75], [.94, .93], [.56, 1.04]]);
    else if (veste === "jaqueta") vestir([[1.0, -.16], [1.07, -.1], [1.12, .02], [1.09, .3], [1.09, .6], [1.1, .77], [.94, .93], [.58, 1.04]]); else vestir(porFora, .004);
    const h0 = { casaco: -.7, jaqueta: -.13, terno: -.17, colegial: -.12, colete: -.06, cardigan: -.12 }[veste], a = { jaqueta: 19, cardigan: .4, terno: .4, colegial: .4, colete: 20, casaco: .4 }[veste], fecha = { terno: .42, colegial: .4, casaco: .52, cardigan: .56 }[veste] ?? -9, alto = { terno: 22, colegial: 22, casaco: 24, cardigan: 30, jaqueta: 25, colete: 26 }[veste];
    const abre = (h) => h < fecha ? a : mistura(a, alto, Math.min(1, (h - Math.max(fecha, .5)) / .42 > 0 ? (h - Math.max(fecha, .5)) / .42 : 0)); aberta(cor, abre, h0, 1.03, .01, mat);
    if (veste === "jaqueta") { for (const s of medio ? [1] : []) aberta(beira, abre, -.17, -.07, .016, "ribana"); }
    const beirada = (s, hs, larg, d = .015) => noCorpo(beira, hs.map((h) => [s * (abre(h) + 1.5), h]), larg, .008, d, mat);
    if (medio) for (const s of [-1, 1]) {
      if (!formal && veste !== "casaco" && veste !== "cardigan") beirada(s, [h0 + .02, .2, .5, .75, .94], .02); else if (s > 0 && veste !== "cardigan") noCorpo(beira, [h0 + .02, mistura(h0, fecha, .33), mistura(h0, fecha, .66), fecha + .03].map((h) => [-.6, h]), .016, .006, .014, mat); // o traspasse
      if (formal || veste === "casaco") { const g = (h) => s * (abre(h) + tabela(h, [[fecha, 2], [.8, 13], [.98, 10]])); fita(formal ? escurece(cor, 1.16) : escurece(cor, 1.08), [fecha + .02, .58, .74, .88, .98].map((h) => [S(g(h), h, .02), [s * .35, .1, 1]]), veste === "casaco" ? .062 : .05, .009, mat); } // lapela
      if (perto && veste !== "cardigan") { const hb = veste === "casaco" ? -.05 : .08; noCorpo(beira, [[s * 34, hb], [s * 58, hb + .01]], .017, .008, .013, mat); if (veste === "terno" && s > 0) noCorpo(blusa ? BRANCO : 0xf4f2ec, [[34, .72], [47, .725]], .02, .006, .012, "seda"); }
    }
    if (perto) { // costuras das costas: pala na jaqueta e no casaco, meio com fenda no paletó
      const pala = (h, d) => noCorpo(beira, Array.from({ length: 11 }, (_, i) => [118 + i * 12.4, h - .035 * Math.cos((i - 5) / 5 * 1.5)]), .008, .006, d, mat);
      if (formal || veste === "casaco") noCorpo(beira, [h0 + .02, .05, .2, .4, .6, .8, .95].map((h) => [180, h]), .006, .006, .0125, mat); if (formal) retalho(beira, 180, .06, h0 + .015, .012, .013, { mat }); if (!formal && veste !== "cardigan") pala(.8, .0125); }
    if (veste === "jaqueta" && !fora && medio) { // camiseta com gola redonda e o zíper aberto dos dois lados
      k.torno(escurece(dentro, .84), [[C.pesc * 1.25, Y(.975)], [C.pesc * 1.62, Y(.975)], [C.pesc * 1.66, Y(1.0)], [C.pesc * 1.3, Y(1.02)]], .97, { n: 22, passos: 1, mat: "ribana" });
      if (perto) for (const s of [-1, 1]) { noCorpo(METAL, [h0 + .05, .1, .3, .5, .7, .9].map((h) => [s * (abre(h) - 1.4), h]), .006, .006, .016, "liso"); retalho(cor, s * 42, .7, .5, .078, .014, { mat, bico: .03 }); retalho(beira, s * 42, .72, .66, .084, .018, { mat }); botao(METAL, s * 42, .685, .021, .006); } }
    if (formal || veste === "casaco") for (let i = 0; i < (veste === "casaco" ? 3 : 2); i++) botao(veste === "casaco" ? 0x3a2a20 : veste === "colegial" ? OURO : 0x15120f, 3, fecha - .04 - i * (veste === "casaco" ? .2 : .14), .018, .01);
    if (veste === "casaco" && medio) { anel(.3, .05, .017, beira, mat); if (perto) k.bola(0x3a2a20, ...S(0, .3, .027), .02, .026, .006, { n: 12, e: 5, mat: "couro" }); }
    if (veste === "cardigan") { // fechado por cinco botões, com a barra de ribana que sobe pela frente e dá a volta no decote
      const y = Y(1), d = .02; anel(-.09, .06, .012, beira, "ribana");
      if (medio) { retalho(beira, 0, fecha + .03, h0 + .02, .04, .02, { mat: "ribana", nv: perto ? 12 : 6, nu: 4 }); for (const s of [-1, 1]) fita(beira, [[S(0, fecha - .02, d), [0, 0, 1]], [S(s * abre(.68), .68, d), [s * .25, .1, 1]], [S(s * abre(.8), .8, d), [s * .35, .2, 1]], [S(s * abre(.92), .92, d), [s * .4, .5, 1]], [[s * .083, y + .022, .02], [s * .5, 1, .3]], [[s * .066, y + .036, -.04], [s * .5, 1, -.3]], [[0, y + .036, -.075], [0, 1, -.5]]], .036, .014, "ribana"); }
      for (let i = 0; i < 5; i++) botao(OSSO, 0, .5 - i * .135, .024, .0105);
      if (perto) for (const s of [-1, 1]) { retalho(cor, s * 40, .2, .0, .088, .016, { mat, bico: .012 }); retalho(beira, s * 40, .235, .19, .092, .021, { mat: "ribana" }); }
      vestir(base); golaDeCamisa(dentro, 3, 28, 1.26); if (perto) { retalho(escurece(dentro, .95), 0, .93, .5, .026, .008, { nu: 4, nv: 8 }); for (const h of [.86, .72]) botao(0xd8cdb8, 0, h, .011, .006); } vestir(porFora, .004); }
    if (veste === "colete" && medio) for (const s of [-1, 1]) for (const h of [.16, .62]) { const alt = h < .3 ? .11 : .09; retalho(cor, s * 42, h + alt, h - alt, .088, .024, { mat, bico: .015 }); retalho(beira, s * 42, h + alt + .02, h + alt - .055, .095, .03, { mat }); botao(METAL, s * 42, h + alt - .03, .035, .0065); }
    if (gola !== undefined && fora) { // gola de outra cor, aberta sobre a jaqueta (a do Victor)
      const R = C.pesc * 1.75, y = Y(1); for (const l of [-1, 1]) fita(gola, [[[0, y + .04, -R - .01], [0, .8, -1]], [[l * R * .86, y + .038, -R * .5], [l * .9, .8, -.5]], [[l * R * 1.2, y + .02, R * .25], [l * .9, .9, .4]], [[l * .083, y - .026, z(.08, y - .03) + .022], [l * .5, .45, 1]], [[l * .078, y - .082, z(.078, y - .082) + .02], [l * .4, .1, 1]]], .066, .012, "ribana", 4); colarinho(de(ROUPA, .95), .004); for (let i = 0; i < 5; i++) botao(0x15120f, 0, .84 - i * .19, .004);
      if (perto) { for (let i = 0; i < 5; i++) botao(0x4a3a26, abre(0) + 3, .78 - i * .2, .02, .0095); retalho(fora, 43, .73, .54, .08, .02, { mat, bico: .03 }); retalho(beira, 43, .75, .68, .087, .025, { mat }); botao(0x4a3a26, 43, .705, .029, .007); } }
    else if (!formal) { if (veste === "colete") { vestir(base); golaDeCamisa(0xf0eadc, 2, 26, 1.24); if (medio) retalho(0xefe9dc, 0, .92, -.05, .032, .008, { nu: 4, nv: perto ? 12 : 6 }); for (const h of [.84, .66, .3, .12]) botao(0xb9ac94, 0, h, .012, .0065); } else if (veste === "jaqueta" && medio) k.torno(beira, [[C.pesc * 1.3, Y(.97)], [C.pesc * 2.0, Y(.98)], [C.pesc * 1.85, Y(1.06)], [C.pesc * 1.35, Y(1.075)]], .97, { n: 24, passos: 1, mat: "ribana" }); }
    if (formal) { const fora = [p, raio]; vestir(base); golaDeCamisa(dentro, blusa ? 4 : 0, 24, 1.22); [p, raio] = fora; if (!blusa) { if (veste === "colegial" && saia) laco(gravata || 0xb83a3a, 1.1); else gravataDe(gravata || 0x7a2f3a); } else if (perto) k.bola(OURO, 0, Y(.97), z(0, Y(.97)) + .01, .006, .006, .004, { n: 8 }); }
    mangas(veste === "colete" ? 0xe4ddcd : cor, { ombro: cor, mat: veste === "colete" ? "algodao" : mat, grosso: veste === "casaco" || fora ? 1.16 : veste === "colete" ? 1 : 1.1, abre: veste === "casaco" || veste === "jaqueta" ? .012 : 0, punho: formal ? 0xf4f2ec : veste === "colete" ? 0xd4ccba : beira, larguraPunho: formal ? .87 : 1.08, panoPunho: formal || veste === "colete" ? "algodao" : veste === "cardigan" || veste === "jaqueta" && !fora ? "ribana" : mat });
  }
  function quimonoInteiro() {
    const chao = C.quad * .1, h0 = (chao - C.quad) / H, ab = (h) => tabela(h, [[h0, -20], [-.5, -27], [.3, -36]]), sobe = (g) => .05 * Math.exp(-(((g - ab(h0)) / 26) ** 2)), claro = de(ROUPA, .8), forro = flor ? 0xd2453f : acento;
    vestir([[.9, h0], [.955, h0 * .72], [1.0, 0], [.94, .4], [1.02, .72], [.86, .93], [.5, 1.04]]); k.na(BARRA, () => { k.torno(0xf6dfe0, [[.001, chao - .006], [C.L * .87, chao - .006], [C.L * .885, chao + .05]], f, { n: 30, passos: 1 });
    k.torno(roupa, [[C.L * .8, chao + .016], [C.L * .9, chao + .01], ...p.slice(1), [.001, Y(1.05)]], f, { n: 34, passos: perto ? 4 : longe ? 1 : 2, onda });
    if (medio) { k.grade(roupa, perto ? 16 : 9, perto ? 14 : 7, (u, v) => { const h1 = mistura(h0, .3, v), g = mistura(84, ab(h1), u), h = Math.max(h1, h0 + sobe(g)), q = S(g, h, u === 1 ? -.004 : .013 * Math.min(1, u * 6)); return v === 0 ? [q[0] * .95, q[1] + .004, q[2] * .95] : q; }); // a aba da esquerda passa por cima da direita
      const b = []; for (let i = 0; i <= 7; i++) { const h = mistura(.28, h0 + .055, i / 7); b.push(S(ab(h), h, .009)); } for (const g of [-14, 0, 12, 24, 36, 48, 62]) b.push(S(g, h0 + sobe(g) + .004, .009)); k.tubo(forro, b, [.0055, .0062, .005], { n: 8, passos: perto ? 2 : 1, mat: "seda" });
      if (fem) k.torno(roupa, [[C.L * .94, Y(.1)], [C.L * 1.055, Y(.115)], [C.L * 1.06, Y(.17)], [C.L, Y(.26)]], f, { n: 32, passos: perto ? 3 : 1 }); } });
    const [o0, o1] = fem ? [.24, .6] : [.14, .3], om = Y((o0 + o1) / 2); k.torno(acento, [[C.L * .9, Y(o0)], [C.L * 1.05, Y(o0) + .008], [C.L * 1.05, om], [C.L * 1.08, Y(o1) - .008], [C.L * .92, Y(o1)]], f * 1.03, { n: 32, passos: perto ? 3 : 1 });
    if (fem) { const VERM = flor ? 0xd2453f : claro; k.torno(VERM, [[C.L * 1.02, om - .013], [C.L * 1.085, om], [C.L * 1.02, om + .013]], f * 1.04, { n: 32, passos: perto ? 2 : 1, mat: "seda" }); if (perto) k.bola(OURO, 0, om, C.L * 1.09 * f * 1.04, .021, .019, .012, { n: 12 });
      const L = flor ? 0xd2453f : acento, yl = Y(.66), zl = -C.L * f - .055, w = .25, h = .13; for (const l of [-1, 1]) { k.em(l * .012, yl, zl, 0, l * .25, l * .22, () => k.chapa(L, (u, v) => { const a = mistura(.32, 1.12, Math.sin(v * Math.PI * .62)) * Math.sqrt(1 - .72 * Math.max(0, (v - .55) / .45) ** 2.4); return V(l * v * w, (u - .5) * 2 * h * a, -.02 * Math.sin(v * Math.PI)); }, .036, { nu: 9, nv: 9, mat: "seda" })); k.em(l * .05, yl - .02, zl - .01, 0, 0, l * .28, () => k.chapa(escurece(L, .84), (u, v) => V((u - .5) * mistura(.07, .13, v), -v * w * 1.15, 0), .014, { nu: 6, nv: 6, mat: "seda" })); } k.bola(escurece(L, .9), 0, yl, zl + .01, .05, .056, .05, { n: 14, e: 2.6, mat: "seda" }); }
    else k.bola(acento, 0, om, -C.L * f - .012, .06, .045, .02, { n: 14, e: 4 });
    if (medio) k.calado(() => k.grade(pele, 10, 10, (u, v) => { const h = mistura(.79, 1.045, v), a = tabela(h, [[.79, 3], [.87, 12], [.97, 28], [1.06, 46]]); return S(mistura(-a, a, u), h, .008 + .013 * Math.exp(-(((h - 1) / .035) ** 2))); }));
    for (const [cor, larg, d, dg, dh, mt] of [[BRANCO, .036, .011, 0, 0, "algodao"], [claro, .034, .023, 9, -.012]].slice(0, medio ? 2 : 1)) for (const l of [-1, 1]) { const L = ([x, y, w]) => [l * x, y, w], R = C.pesc * 1.18 + d, T = l > 0 ? .006 : 0; fita(cor, [[[0, Y(1.09 + dh), -R - .012], [0, .5, -1]], [[R * .82, Y(1.085 + dh), -R * .6], [.8, .6, -.6]], [[R * 1.12, Y(1.05 + dh), .004], [1, .8, .3]], [S(dg * .6 + 30, .97, d + T), [.4, .4, 1]], [S(dg + 14, .87, d + T), [.25, .15, 1]], [S(dg + 2, .77, d + T), [.05, .1, 1]], [S(dg - (dg ? 9 : 2), dg ? .53 : .67, d + T), [-.1, 0, 1]]].map(([q, n]) => [L(q), L(n)]), larg, .008, mt, 4); }
    mangas(roupa, { grosso: 1.12, larguraPunho: .9 });
    // manga larga: presa ao antebraço, cai para trás dele com o braço solto, e para baixo quando ele dobra
    for (const l of [-1, 1]) { const livre = solto && !(braco === "guarda" && l > 0), [c0, m0] = POSE[livre ? "solto" : braco], e = V(l * c0[0], c0[1], c0[2]), m = V(l * m0[0], m0[1], m0[2]), X = m.clone().sub(e), D = livre ? V(0, 0, -1) : V(0, -1, 0); D.addScaledVector(X, -D.dot(X) / X.lengthSq()).normalize(); const N = D.clone().cross(X).normalize(), cai = fem ? .22 : .15, r = C.rb * 1.26, U = X.clone().normalize();
      const an = (t, w, k1, k2) => { const s = Math.sin(w); return e.clone().addScaledVector(X, mistura(-.12, 1.02, t)).addScaledVector(D, s > 0 ? -r * s * k1 : cai * Math.abs(s) ** .55 * k1 * (1 - .1 * (2 * t - 1) ** 4)).addScaledVector(N, Math.cos(w) * r * (s < 0 ? mistura(1, .6, -s) : 1) * k2); }, K = perto ? 8 : 3, meio = e.clone().addScaledVector(X, .5).addScaledVector(D, cai * .4).toArray(), nu = longe ? 8 : 16;
      k.na(livre ? par(BRACO, l) : CORPO, () => { k.grade(roupa, nu, K + 1, (u, v) => { const j = Math.round(v * (K + 1)); return an(Math.max(0, (j - 1) / K), u * 2 * Math.PI, j === 0 ? .1 : 1, j === 0 ? .05 : 1).toArray(); }, { fecha: true, centro: meio, uv: (q) => [q.clone().sub(e).dot(D) * 10, q.clone().sub(e).dot(U) * 10] });
        k.calado(() => k.grade(flor ? 0xd2453f : escurece(acento, .85), nu, 2, (u, v) => an(1, u * 2 * Math.PI, v === 1 ? .04 : v === .5 ? .9 : 1, v === 1 ? .04 : v === .5 ? .8 : 1).addScaledVector(U, v === 0 ? 0 : -.04).toArray(), { fecha: true, centro: e.clone().addScaledVector(X, -1).toArray(), mat: "seda" })); }); }
    for (const l of [-1, 1]) k.na(par(PE, l), () => { const x = l * C.L * .42; k.bola(BRANCO, x, .052, .055 * C.pe, .045 * C.pe, .04, .085 * C.pe, { n: 14, mat: "algodao" }); k.bola(0x7a4a2c, x, .016, .06 * C.pe, .052 * C.pe, .017, .1 * C.pe, { n: 14, e: 3.4, mat: "madeira" }); if (perto) k.tubo(flor ? 0xd2453f : acento, [[x - .035, .07, .06], [x, .088, .105 * C.pe], [x + .035, .07, .06]], [.008, .008], { n: 6, mat: "seda" }); });
  }

  // ---------- o que se carrega ----------
  const largo = veste === "jaqueta" || veste === "casaco" || veste === "acolchoado" ? .016 : 0;
  if (mochila) {
    const V2 = escurece(mochila, .72), CRU = 0xd9c39a, zc = -raio(Y(.45)) * f - .064 - largo, yc = Y(.44), kk = jovem ? 1 : .94, b = (cor, x, y, w, a, c, d, o) => k.bola(cor, x * kk, y, w, a * kk, c, d, { n: 22, e: 4, mat: "lona", ...o });
    b(mochila, 0, yc, zc, .142, .19, .076, { n: 26 }); if (medio) b(mochila, 0, yc - .068, zc - .07, .108, .088, .036);
    if (perto) { k.tubo(CRU, [[-.125, -.02, -.062], [-.122, .1, -.064], [-.07, .152, -.06], [0, .16, -.058], [.07, .152, -.06], [.122, .1, -.064], [.125, -.02, -.062]].map(([x, y, w]) => [x * kk, yc + y, zc + w]), [.0055, .0055], { n: 7, passos: 2 }); k.tubo(CRU, [[-.085, -.022, -.1], [0, -.018, -.104], [.085, -.022, -.1]].map(([x, y, w]) => [x * kk, yc + y, zc + w]), [.005, .005], { n: 7, passos: 2 }); k.bola(0xe2b04a, .07, yc - .038, zc - .106, .007, .016, .006, { n: 9 }); b(0x8a5a3a, 0, yc + .062, zc - .073, .032, .024, .008, { n: 14, mat: "couro" }); k.tubo(V2, [[-.035, yc + .17, zc + .01], [-.028, yc + .215, zc], [.028, yc + .215, zc], [.035, yc + .17, zc + .01]], [.009, .009], { n: 8, passos: 2, mat: "lona" }); }
    if (medio) for (const l of [-1, 1]) b(V2, l * .143, yc - .1, zc + .005, .034, .07, .05, { n: 16, e: 3 }); if (perto) { k.tubo(0x9fc4d6, [[.15 * kk, yc - .035, zc + .005], [.15 * kk, yc + .04, zc + .005]], [.026, .026], { n: 14, reta: true, passos: 1 }); k.tubo(BRANCO, [[.15 * kk, yc + .055, zc + .005], [.15 * kk, yc + .076, zc + .005]], [.019, .019], { n: 12, reta: true, passos: 1 }); }
    for (const l of [-1, 1]) { const L = ([x, y, w]) => [l * x, y, w], y = C.omb.y, d = .013 + largo, B = S(128, .22, d), pe = [S(40, .5, d - .001), S(58, .33, d - .003), S(92, .25, d - .003), B, [.11, yc - .13, zc + .045]];
      fita(mochila, [[[.075, yc + .12, zc + .035], [0, .3, -1]], [[.084, yc + .205, zc + .05], [0, .5, -1]], [[.106, y + .052, -.085], [0, 1, -.8]], [[.116, y + .07 + largo + (veste === "moletom" ? .012 : 0), 0], [0, 1, 0]], [[.116, y + .036 + largo, .072], [0, .7, 1]], [S(36, .8, d), [.4, .1, 1]], [S(37, .64, d), [.45, 0, 1]], [S(40, .48, d), [.5, 0, 1]]].map(([q, n]) => [L(q), L(n)]), .044, .017, "lona");
      if (medio) { fita(V2, [[pe[0], [.5, 0, 1]], [pe[1], [.9, 0, .7]], [pe[2], [1, 0, 0]], [pe[3], [.8, 0, -.7]], [pe[4], [1, 0, -.4]]].map(([q, n]) => [L(q), L(n)]), .022, .007, "lona"); if (perto) k.bola(0x2a2b2f, ...L(S(40, .475, d + .005)), .027, .012, .008, { n: 12, e: 5, ry: l * 40 * G }); } }
  }
  if (bolsa) { // a tiracolo: a alça cruza o peito e as costas
    const l = bolsaLado, alto = largo + (trico || veste === "cardigan" ? .014 : .004), b2 = escurece(bolsa, .78), d = .012 + largo + (veste === "cardigan" ? .017 : 0), L = ([x, y, w]) => [l * x, y, w], y = C.omb.y, X = Math.max(raio(Y(-.05)), saia ? .2 : 0) + .032 + largo, yb = Y(-.14), zb = -.035;
    fita(bolsa, [[[X - .012, yb + .06, zb + .06], [1, 0, .5]], [S(48, .18, d), [.8, 0, 1]], [S(35, .32, d), [.6, 0, 1]], [S(22, .45, d), [.3, 0, 1]], [S(8, .58, d), [.1, 0, 1]], [S(-6, .7, d), [-.1, .1, 1]], [S(-24, .88, d + .01), [-.3, .4, 1]], [[-.104, y + .054 + alto, .055], [-.2, .9, .5]], [[-.112, y + .07 + alto, .0], [-.3, 1, 0]], [[-.104, y + .054 + alto, -.055], [-.2, .9, -.5]], [S(204, .88, d + .01), [-.3, .4, -1]], [S(193, .77, d + .006), [-.2, .1, -1]], [S(181, .65, d + .006), [0, 0, -1]], [S(170, .54, d + .006), [.2, 0, -1]], [S(159, .43, d + .006), [.35, 0, -1]], [S(147, .32, d + .006), [.5, 0, -1]], [S(133, .18, d + .004), [.7, 0, -1]], [[X - .012, yb + .06, zb - .07], [1, 0, -.5]]].map(([q, n]) => [L(q), L(n)]), trico ? .034 : .024, .007, "couro");
    k.em(l * X, yb, zb, 0, 0, l * .06, () => { k.bola(bolsa, 0, 0, 0, .038, .088, .118, { n: 20, e: 4, mat: "couro" }); if (medio) k.bola(b2, l * .006, .03, 0, .039, .056, .121, { n: 18, e: 4, mat: "couro" }); if (perto) k.bola(OURO, l * .044, -.012, 0, .006, .013, .016, { n: 10, e: 4 }); });
  }
  if (camera) { // no peito, com a alça; a "a1" é a Canon A-1 preta que o Victor trouxe do Japão
    const h = .4, y = Y(h), w = z(0, y) + .034 + largo, alca = camera === "a1" ? 0x8a2a22 : 0x3a2a20; k.na(PEITO, () => k.em(0, y, w, 0, Math.PI, 0, () => maquina(camera === "a1", 0)));
    for (const l of [-1, 1]) { const d = .014 + largo, L = ([a, b, c]) => [l * a, b, c]; fita(alca, [[[.074, y + .026, w], [1, 0, .4]], [S(26, .6, d), [.3, 0, 1]], [S(27, .8, d), [.3, .1, 1]], [[.074, Y(1) - .004, .068 + largo], [.2, .7, 1]], [[.076, Y(1) + .034 + largo, 0], [.5, 1, 0]], [[.045, Y(1) + .032 + largo, -.07 - largo], [.3, .7, -1]], [[0, Y(1) + .028 + largo, -.085 - largo], [0, .7, -1]]].map(([q, n]) => [L(q), L(n)]), .017, .007, "couro", 2); }
  }
  if (cachecol) { const y = Y(1.03); k.torno(cachecol, [[.05, y - .04], [.088, y - .044], [.106, y - .014], [.1, y + .026], [.07, y + .046], [.05, y + .03]], .98, { n: 26, passos: perto ? 2 : 1, onda: (a) => 1 + .05 * Math.sin(a * 5), mat: "trico" }); fita(cachecol, [[[.03, y - .01, .1], [0, .3, 1]], [S(17, .8, .02 + largo), [.2, 0, 1]], [S(18, .55, .016 + largo), [.2, 0, 1]], [S(19, .3, .014 + largo), [.2, 0, 1]]], .066, .016, "trico"); if (perto) for (let i = 0; i < 5; i++) { const [x, a, b] = S(12 + i * 3.6, .29, .014 + largo); k.tubo(cachecol, [[x, a, b], [x, a - .03, b]], [.0042, .003], { n: 5, reta: true, passos: 1 }); } }
  if (fonesNoPescoco) { const F = fonesNoPescoco, y = Y(1) + .062, X = .098, Z = .072, arco = [-150, -100, -50, 0, 50, 100, 150].map((a) => [Math.sin(a * G) * X, y + .012 * Math.cos(a * G) - .012, -Math.cos(a * G) * .098 - .004]); k.tubo(F, arco, [.0085, .012, .012, .0085], { n: 10, passos: 2, mat: "couro" });
    if (medio) for (const l of [-1, 1]) { const q = l < 0 ? arco[0] : arco.at(-1), m = [l * .07, Y(.94), Z + .062]; k.tubo(METAL, [q, [l * .068, y - .022, Z + .042], [m[0], m[1] + .034, m[2]]], [.0055, .0055], { n: 8, passos: 2 }); k.em(...m, -.32, l * .42, l * .1, () => { k.bola(0x26272b, 0, 0, -.006, .037, .041, .019, { n: 20, e: 2.6, mat: "couro" }); k.bola(F, 0, 0, .012, .034, .038, .014, { n: 20, e: 3, mat: "couro" }); k.bola(0xd9d5cb, 0, 0, .021, .022, .025, .0065, { n: 18, e: 3 }); k.bola(F, 0, 0, .025, .0165, .019, .0055, { n: 16, e: 3, mat: "couro" }); }); } }

  // ---------- pescoço e cabeça ----------
  k.tubo(de(PELE, .84), [[0, C.omb.y - .02, 0], [0, CAB.y - CAB.b * .75, 0]], [C.pesc * (fem ? 1 : 1.12), C.pesc * (fem ? .92 : 1.04)], { n: 12, reta: true, passos: 1 });
  k.na(CABECA, () => k.em(0, CAB.y, .008, 0, 0, 0, () => cabeca(k, new Cabeca(k, CAB), { nivel, fem, idoso, penteado, curtoAtras, oculos, escuros, mascara, bone, gorro, balde, chapeu, pena, faixa, fones, barba, bigode, cavanhaque, sorriso, sorri, boca, pisca, sardas, brincos, flor, quimono, olhosBaixos: braco === "prece" })));
  return k.fim(ESCALA);
}

// ---------- gola, mãos e câmera ----------
// gola virada: da beirada de dentro, no pescoço, até a de fora, caída; as duas pontas em bico na frente. t: 0 atrás, 1 na ponta; y: a altura do meio dela
export function viradaDe(k, y, cor, dentro, fora, esp, mat) {
  for (const l of [-1, 1]) k.grade(cor, 8, k.nivel ? 5 : 9, (u, v) => { const s = Math.round(u * 8), a = s <= 4 ? s / 4 : (8 - s) / 4, A = dentro(v), B = fora(v), p = A.map((q, i) => mistura(q, B[i], a)), w = s > 4 ? -esp : Math.sin(a * Math.PI) * esp * .8; return [l * (p[0] + Math.sign(p[0] || 1) * w * .5), p[1] + w * .6, p[2] + (v > .4 ? w : -w * .5)]; }, { fecha: true, centro: [0, y, 0], mat });
}
// A mão: palma, quatro dedos e polegar. F: para onde vão os dedos; N: para onde olha a palma. r: a meia largura da palma. Devolve o ponto por onde passa um cabo
export function maoDe(k, pele, { m, l }, F, N, pose, cabo = .01, r = C.mao * 1.2) {
  const perto = k.nivel === 0, longe = k.nivel === 2, medio = !longe, O = V(...m); F = V(...F).normalize(); N = V(...N); N.addScaledVector(F, -N.dot(F)).normalize(); const T = l < 0 ? F.clone().cross(N) : N.clone().cross(F);
  const P = (t, a, n) => O.clone().addScaledVector(T, t * r).addScaledVector(F, a * r).addScaledVector(N, n * r).toArray(), lado = T.toArray(), tubo = (pts, raios, o) => k.tubo(pele, pts, raios.map((v) => v * r), { n: 10, ...o });
  if (!perto) { tubo([P(0, -.5, 0), P(0, .9, .1), P(0, pose === "segura" ? 1.7 : 2.7, .35)], [.6, .92, .55], { chato: .55, lado, passos: longe ? 1 : 2, n: 11 }); if (medio) tubo([P(.5, .5, .1), P(1.1, 1.3, .4)], [.36, .26], { reta: true, passos: 1, n: 8 }); if (pose === "paz") for (const a of [-1, 1]) tubo([P(a * .3, 1.6, 0), P(a * .95, 3.6, 0)], [.28, .24], { reta: true, passos: 1, n: 8 }); return V(...P(0, 1.78, .5 + cabo / r)); }
  tubo([P(0, -.62, 0), P(0, .1, 0), P(.02, .9, 0), P(0, 1.72, .02)], [.56, .66, .92, .9], { chato: .5, lado, passos: 2, n: 15 });
  const seg = pose === "segura" ? [.62, .78, .62] : [.62, .56, .5], tam = [.92, 1.02, .95, .78];
  for (let i = 0; i < 4; i++) {
    const t0 = [.66, .22, -.22, -.63][i], reto = pose === "aberta" || pose === "paz" && i < 2, dobra = reto ? [.06, .1, .1] : pose === "junta" ? [.02, .04, .04] : pose === "solta" ? [.22 + i * .04, .32, .28] : pose === "paz" ? [1.45, 1.6, .9] : [.95, 1.35, .75], abre = pose === "paz" && i < 2 ? [.17, -.2][i] : reto ? [.2, .06, -.08, -.24][i] : [.04, .01, -.02, -.06][i];
    let a = 0, x = 1.55, n = .02, t = t0; const pts = [P(t, x - .25, n), P(t, x, n)]; for (let j = 0; j < 3; j++) { a += dobra[j]; const s = seg[j] * tam[i] * (reto ? 1.12 : 1); x += Math.cos(a) * s; n += Math.sin(a) * s; t += abre * s; pts.push(P(t, x, n)); } tubo(pts, [.27, .275, .265, .25, .215], { passos: pose === "solta" || reto ? 1 : 2, n: 9 });
  }
  tubo(pose === "aberta" ? [P(.3, .1, .05), P(.88, .62, .12), P(1.32, 1.15, .22), P(1.5, 1.72, .26)] : pose === "solta" || pose === "junta" ? [P(.3, .1, .08), P(.85, .65, .2), P(1.08, 1.25, .34), P(1.05, 1.8, .42)] : pose === "paz" ? [P(.3, .1, .1), P(.85, .7, .4), P(.55, 1.3, .9), P(-.05, 1.6, 1.12)] : [P(.3, .1, .1), P(.92, .62, .42), P(1.02, 1.25, .95), P(.82, 1.72, 1.3)], [.4, .37, .3, .24], { passos: 2, n: 9 });
  return V(...P(0, 1.78, .5 + cabo / r));
}
// câmera de filme, com o visor para quem segura (z positivo) e a objetiva para o outro lado
export function maquinaDe(k, a1, topo = 0) {
  const perto = k.nivel === 0, c = (cor, x, y, w, a, b, d, o) => k.bola(cor, x, y, w, a, b, d, { n: 14, e: 7, ...o }); c(PRETO, 0, topo, 0, .074, .042, .024, { mat: "couro" }); c(a1 ? 0x101113 : 0xb8babd, 0, topo + .03, 0, .073, .015, .022); c(a1 ? 0x101113 : 0xb8babd, 0, topo + .052, -.002, .027, .017, .021);
  k.em(0, topo - .004, -.02, Math.PI / 2, 0, 0, () => { k.torno(0x26272b, [[.001, .002], [.036, .001], [.037, -.012], [.034, -.03], [.036, -.034], [.036, -.052], [.03, -.055], [.027, -.046], [.001, -.045]], 1, { n: 22, passos: 1 }); if (perto) k.calado(() => k.bola(0x44567c, 0, -.046, 0, .025, .004, .025, { n: 16 })); });
  if (perto) { c(0x8a8c90, .05, topo + .048, 0, .011, .006, .011); c(0x8a8c90, -.052, topo + .047, 0, .009, .005, .009); if (a1) k.calado(() => { c(0xe8e6e0, 0, topo + .053, -.0235, .017, .0035, .001); c(0xc23a2e, .055, topo + .012, -.0245, .004, .004, .001); }); }
}

// ---------- rosto, cabelo e chapéus ----------
function cabeca(k, Q, { nivel, fem, idoso, penteado, curtoAtras, oculos, escuros, mascara, bone, gorro, balde, chapeu, pena, faixa, fones, barba, bigode, cavanhaque, sorriso, sorri, boca = sorriso ? "dentes" : "sorriso", pisca, sardas, brincos, flor, quimono, olhosBaixos }) {
  const perto = nivel === 0, longe = nivel === 2, medio = !longe, g = CAB.a / .15, pele = tom(PELE), cab = tom(CABELO), fios = (luz) => tom(CABELO, luz), acento = tom(ACENTO), { a, b, c } = CAB;
  const az_ = (az) => Math.abs(((az + 540) % 360) - 180);
  Q.pele(pele);
  k.calado(() => {
    // olhos em relevo dentro da órbita, com pálpebra; sorrindo ou piscando, um arco
    if (!escuros) for (const l of [-1, 1]) { const az = l * 21, el = 1, fechado = sorri || olhosBaixos || pisca && l > 0;
      if (fechado) { k.tubo(TINTA, [-1, -.55, 0, .55, 1].map((t) => Q.plano(az, el)(t * .025, (olhosBaixos ? -1 : 1) * (.017 * (1 - t * t) - .007), .0035).toArray()), [.0032, .0048, .0032], { n: 8, passos: perto ? 4 : 1 }); continue; }
      if (!perto) { Q.oval(TINTA, az - l, el, .0195, .0255, { fora: .003 + nivel * .002, n: 20 }); if (medio) Q.oval(0xffffff, az - l, el, .0062, .0074, { fora: .0065, dx: .0062, dy: .0095 }); continue; }
      Q.oval(0xfffaf2, az, el, .0225, .0265, { n: 28, fora: .001, bojo: .004 }); Q.oval(idoso ? 0x54402f : 0x4a2c1c, az - l, el - .3, .0185, .024, { n: 28, fora: .003, bojo: .0045 }); Q.oval(0x120b08, az - l, el, .0122, .0165, { n: 24, fora: .0072, bojo: .001 }); Q.oval(0xffffff, az - l, el, .0062, .0074, { fora: .0092, dx: .0062, dy: .0095 }); Q.oval(0xffffff, az - l, el, .003, .0034, { fora: .0088, dx: -.0065, dy: -.0105 });
      const p = Q.plano(az, el); k.tubo(TINTA, [-1, -.55, 0, .55, 1].map((t) => p(t * .0255, .0285 * (1 - t * t * .62) - .002, .0052).toArray()), [.0022, .004, .0036], { n: 7, passos: 3 }); if (fem) k.tubo(TINTA, [p(l * .0235, .012, .005).toArray(), p(l * .037, .021, .006).toArray()], [.0036, .0012], { n: 6, reta: true, passos: 1 }); }
    if (medio) for (const l of [-1, 1]) { const p = Q.plano(l * 22, 20 - (idoso ? 1 : 0)), q = idoso ? 1.6 : fem ? .85 : 1.25; k.tubo(idoso ? cab : fios(.9), [[-l * .02, -.001], [l * .003, .0055], [l * .025, -.002]].map(([x, y]) => p(x, y, .002).toArray()), [.0038 * q, .005 * q, .0026 * q], { n: 8, passos: perto ? 3 : 1, chato: .8 }); }
    if (!mascara && medio) for (const l of [-1, 1]) Q.oval(tom(PELE, 1.02, .8, .74), l * 36, -15, .0235, .0165, { fora: perto ? .0006 : .002, bojo: perto ? .0042 : .003, n: 18 });
    if (perto && sardas) for (const l of [-1, 1]) for (const [x, e] of [[27, -9], [32, -7.5], [37, -9], [29.5, -12], [35, -12.5]]) Q.oval(tom(PELE, .68), l * x, e, .0031, .0028, { fora: .0068, n: 10 });
    if (perto && idoso) for (const l of [-1, 1]) { for (const d of [0, 1, 2]) Q.traco(tom(PELE, .74), l * 33, 3 - d * 3.4, [[l * -.002, 0], [l * .01, .003 - d * .003]], .0028, { fora: .0022 }); Q.traco(tom(PELE, .74), l * 20, -6.5, [[-.014, .002], [0, -.003], [.014, .001]], .0026, { fora: .0022 }); }
    if (!mascara && !cavanhaque) bocaDe(boca); else if (cavanhaque && medio) Q.traco(0x8c3a34, 0, -31.5, [[-.0125, .003], [0, 0], [.0125, .003]], .006);
  });
  function bocaDe(modo) {
    const p = Q.plano(0, -28), W = .0265; if (longe) { Q.oval(0x7c3a34, 0, -28, .02, .005, { fora: .006, n: 16 }); return; }
    if (modo === "sorriso" || !perto) { k.tubo(0x8c3a34, [-1, -.5, 0, .5, 1].map((t) => p(t * W, -.011 * (1 - t * t) + .007, .003).toArray()), [.002, .0036, .002], { n: 7, passos: perto ? 3 : 1 }); return; }
    const [A, D, sobe, torto, linha] = modo === "dentes" ? [.0325, .025, .0068, .0022, 0x4a211c] : [.0215, .0195, .0042, 0, 0x7c2b2c], topo = (s) => sobe * s * s + torto * s, base = (s) => sobe + torto * s - D * (1 - Math.abs(s) ** 2.3) ** .62, el = -26.5;
    Q.folha(0x651f22, 0, el, A, topo, base, .004); Q.folha(0xe07a72, 0, el, A * .94, (s) => base(s * .94) + D * .46 * (1 - s * s) ** .5, (s) => base(s * .94) + .0006, .0048); if (modo === "dentes") Q.folha(BRANCO, 0, el, A * .9, (s) => topo(s * .9), (s) => Math.max(topo(s * .9) - D * .36 * (1 - Math.abs(s) ** 4), base(s * .9) + .0008), .0054);
    const q = Q.plano(0, el), fio = (y, larg, r, n = 11) => k.tubo(linha, Array.from({ length: n }, (_, i) => { const s = Math.sin((i / (n - 1) - .5) * Math.PI) * larg; return q(s * A, y(s), .0052).toArray(); }), [r * .7, r, r * .7], { n: 8, passos: 2 }); fio(base, 1, .0011); fio((s) => topo(s) + (Math.abs(s) > 1 ? (Math.abs(s) - 1) * .012 : 0), 1.1, .0017);
  }
  // nariz e orelhas
  { const n = idoso && !fem ? 1.45 : fem ? .85 : 1; Q.bola(tom(PELE, 1.0, .88, .84), 0, -9, .004, .0175 * n, .015 * n, .017 * n, { n: 16 }); }
  if (medio) for (const l of [-1, 1]) { Q.bola(pele, l * 91, -3, -.004, .0156, .032, .023, { n: 12, ry: 0 }); if (perto) k.calado(() => Q.bola(tom(PELE, .8), l * 88, -3, .009, .006, .018, .012, { n: 10, ry: 0 })); }

  // ---- cabelo ----
  const coberto = bone || gorro || balde || chapeu, casca = (borda, esp) => Q.casca(cab, borda, (az, t) => (esp[0] + esp[1] * Math.sin(t * Math.PI)) * g * (coberto ? .55 : 1)), M = (pts, raios, o = {}, cor = cab) => Q.mecha(cor, pts.map(([x, y, h]) => [x, y, h * g]), raios.map((r) => r * g), { passos: perto ? 4 : 2, ...o }), poucas = (l, k1 = 2) => perto ? l : l.filter((_, i) => i % (longe ? 3 : k1) === 0);
  const LONGO = ["chanel", "longo", "cachos", "rabo", "coque", "chiquinhas"].includes(penteado);
  const CURTO = [[0, 44], [40, 36], [62, 20], [80, 4], [96, -6], [120, -30], [180, -36]], tab = (l) => (az) => tabela(az_(az), l);
  const franja = (fr) => { for (const [a0, a1, ef, r] of longe ? [[14, -30, fr, 1.6], [16, 44, fr, 1.6]] : [[14, -14, fr + 3, 1], [14, -34, fr, 1.1], [16, -56, fr - 6, 1.05], [16, 34, fr + 3, 1.1], [18, 58, fr - 5, 1]]) M([[a0, 66, .012], [mistura(a0, a1, .55), 46, .021], [a1, ef, .008]], [.03, .036 * r, .011], { chato: .42 }); };
  const costeletas = (ate = -30) => { for (const l of [-1, 1]) M([[l * 64, 26, .012], [l * 72, 2, .014], [l * 68, ate, .012]], [.024, .021, .007], { chato: .5 }); };
  if (penteado === "calvo") { casca(tab([[0, 60], [55, 48], [72, 14], [88, 6], [102, -16], [135, -34], [180, -38]]), [.01, .016]); if (!coberto) Q.pele && k.torno(pele, [[.001, b * 1.02], [a * .5, b * .9], [a * .72, b * .72], [a * .6, b * .6]], c / a, { n: 24, passos: 2 }); for (const l of [-1, 1]) for (const [az, el, r] of poucas([[80, 12, .8], [98, 14, 1], [112, 0, 1.1], [128, -14, 1.1]])) Q.bola(cab, l * az, el, .012 * g, .03 * g * r, .034 * g * r, .03 * g * r, { n: 12 }); }
  else if (penteado === "ondulado") { // bagunçado: franja em pontas e tufos no alto
    casca(tab(CURTO), [.018, .016]); if (!coberto) { for (const [a0, a1, ef, r] of poucas([[-26, -52, 15, 1], [-16, -31, 19, 1.15], [-6, -11, 22, 1.1], [6, 9, 19, 1.15], [16, 30, 23, 1.05], [28, 52, 17, 1]], 1)) M([[a0, 68, .014], [mistura(a0, a1, .6), 46, .034], [a1, ef, .008]], [.026, .03 * r, .006], { chato: .55 });
      for (const [az, el, az2, el2, h] of poucas([[-40, 62, -62, 52, .062], [30, 66, 58, 58, .06], [170, 78, 20, 88, .075], [-120, 60, -112, 44, .055], [120, 60, 112, 42, .058], [180, 45, 180, 26, .055], [150, 30, 146, 8, .045], [-150, 30, -146, 8, .045], [-10, 74, -34, 72, .06]])) M([[az, el, .012], [mistura(az, az2, .5), mistura(el, el2, .5), .036], [az2, el2, h]], [.044, .036, .005], { chato: .7 }); }
    if (medio) for (const l of [-1, 1]) M([[l * 68, 34, .014], [l * 78, 14, .02], [l * 74, -8, .008]], [.026, .022, .006]); }
  else if (penteado === "curto") { casca(tab(CURTO), [.014, .014]); if (!coberto) for (const [a0, a1, ef, r] of poucas([[24, -8, 30, 1], [26, -26, 28, 1.15], [28, -48, 24, 1.05], [28, 14, 31, 1.1], [30, 38, 27, 1]], 1)) M([[a0, 74, .012], [mistura(a0, a1, .55), 52, .028], [a1, ef, .01]], [.03, .032 * r, .01], { chato: .5 }); if (medio) for (const l of [-1, 1]) M([[l * 70, 30, .01], [l * 79, 10, .014], [l * 78, -8, .006]], [.022, .02, .007]); }
  else if (penteado === "risca") { casca(tab([[0, 46], [40, 40], [62, 22], [80, 6], [96, -6], [120, -30], [180, -36]]), [.013, .012]); if (!coberto) { for (const [x0, x1, e1] of poucas([[36, -20, 42], [38, -42, 36], [40, -64, 26], [44, -88, 22]], 1)) M([[x0, 60, .014], [mistura(x0, x1, .5), 70, .03], [x1, e1, .012]], [.026, .042, .014], { chato: .4 }); M([[40, 62, .012], [58, 46, .02], [72, 24, .01]], [.022, .03, .012], { chato: .42 }); } }
  else if (penteado === "topete") { // lados baixos e o alto penteado para trás, com volume
    casca(tab([[0, 46], [36, 42], [58, 26], [78, 6], [96, -6], [120, -28], [180, -34]]), [.011, .009]); if (!coberto) for (const [x, w, h] of poucas([[-52, .8, .016], [-36, .95, .025], [-19, 1.05, .032], [-2, 1.1, .035], [15, 1.1, .033], [32, 1, .027], [49, .82, .017]], 1)) M([[x * .9 + 4, 42 - Math.abs(x) * .16, .01], [x, 54, h], [x * 1.15 - 6, 70, h * 1.05], [x > 0 ? 170 - x * .6 : -190 - x * .6, 74, .012]], [.024 * w, .033 * w, .036 * w, .01], { chato: .66 }); }
  else if (penteado === "raspado") casca(tab(CURTO), [.006, .004]);
  else if (penteado === "cachos") { // curto e cheio: espiral do alto da cabeça até a nuca, deixando o rosto livre
    casca(tab([[0, 48], [40, 38], [58, 20], [76, -6], [92, -22], [130, -44], [180, -48]]), [.02, .02]); const n = perto ? 62 : longe ? 18 : 40, t = perto ? .034 : longe ? .05 : .04;
    for (let i = 0; i < n; i++) { const az = (i * 137.508) % 360 - 180, el = Math.asin(mistura(.99, -.72, (i + .5) / n)) / G, x = az_(az); if (el < tabela(x, [[0, 40], [38, 34], [54, 18], [70, -8], [90, -24], [130, -40], [180, -44]])) continue; Q.bola(fios(.84 + (i * 3 % 7) * .065), az, el, .032 * g, t * (1 + (i % 3) * .12), t, t * (1 + (i % 4) * .08), { n: perto ? 13 : 12, rz: i, rx: i * .7 }); } }
  else if (penteado === "chanel" || penteado === "longo") { const fim = curtoAtras ? -30 : -46; casca(tab([[0, 46], [35, 38], [54, 20], [68, -12], [78, fim], [180, fim - 4]]), [.02, .013]);
    if (!curtoAtras) for (const l of [-1, 1]) M([[l * 62, 30, .014], [l * 72, 0, .022], [l * 66, -44, .024]], [.026, .032, .018], { chato: .5 });
    if (!coberto || true) { if (coberto) { for (const l of [-1, 1]) M([[l * 40, 34, .006], [l * 56, 14, .01], [l * 64, -6, .008]], [.02, .02, .01]); } else for (const x of longe ? [-24, 24] : [-46, -28, -10, 9, 27, 45]) M([[x * .7, 68, .014], [x * .95, 44, .024], [x * 1.05, 17 - Math.abs(x) * .12, .01]], longe ? [.05, .056, .04] : [.024, .031, .02], { chato: .42 }); }
    // o que cai solto: uma cortina grossa em volta da nuca, da altura da orelha até o fim do cabelo
    if (!curtoAtras) { const lg = penteado === "longo", y0 = b * .3, y1 = lg ? -.43 : -b * 1.0, A = lg ? 66 : 60, nu = longe ? 12 : perto ? 28 : 18; k.grade(cab, nu, perto ? 9 : 5, (u, v) => { const fora = u < .5, s = fora ? u * 2 : 2 - u * 2, az = mistura(A, 360 - A, s) * G, y = mistura(y0, lg ? y1 + .17 * Math.abs(2 * s - 1) ** 1.6 : y1, Math.min(1, v * 1.12)), beira = v > .95 ? .8 : 1, solta = Math.max(0, -y - b * .7), R = (tabela(y, lg ? [[-.43, .8], [-.3, .98], [-b, 1.08], [-b * .5, 1.17], [y0, 1.0]] : [[-b, 1.02], [-b * .7, 1.17], [-b * .2, 1.17], [y0, 1.0]]) * (1 + (perto ? .012 : 0) * Math.sin(az * 9 + y * 20)) - (fora ? 0 : .2) - (s < .02 || s > .98 ? .08 : 0)) * a * (fora ? beira : 1); return [Math.sin(az) * R, y, Math.cos(az) * R * c / a - (lg ? solta * .1 : 0)]; }, { fecha: true, centro: [0, -b, -c * 1.0] }); } }
  else { // presos: coque, rabo e chiquinhas
    casca(tab([[0, 46], [35, 38], [58, 20], [76, 2], [92, -4], [104, -14], [130, -40], [180, -46]]), [.016, .011]); if (!coberto) { if (idoso) for (const [a0, a1, e1] of [[10, -40, 36], [10, -66, 18], [14, 40, 36], [14, 66, 18]]) M([[a0, 56, .012], [mistura(a0, a1, .5), 50, .024], [a1, e1, .01]], [.03, .038, .014], { chato: .42 }); else franja(17); } if (medio && !idoso) costeletas(penteado === "chiquinhas" ? -16 : -30);
    if (penteado === "coque") { const y = b + .035 * g, R = .068 * g; k.bola(cab, 0, y - (idoso ? .02 : 0), -.045 * g - (idoso ? .04 : 0), R, R * .88, R, { n: 20 }); if (medio) { k.bola(fios(1.12), 0, y + R * .45 - (idoso ? .025 : 0), -.045 * g - (idoso ? .045 : 0), R * .72, R * .6, R * .72, { n: 18 }); if (!idoso) k.torno(quimono && flor ? 0xd2453f : acento, [[R * .66, y - R * .72], [R * .92, y - R * .6], [R * .7, y - R * .45]].map(([r, q]) => [r, q]), 1, { n: 18, passos: 1, mat: "seda" }); } }
    if (penteado === "rabo") { const o = Q.em(Q.dir(180, 28), .02 * g); k.bola(cab, o.x, o.y, o.z, .034, .034, .03, { n: 14 }); k.tubo(acento, [[0, o.y - .002, o.z - .02], [0, o.y - .008, o.z - .036]], [.026, .026], { n: 12, reta: true, passos: 1, mat: "seda" }); const T = (x, w) => k.tubo(cab, [[0, o.y, o.z - .024], [x * .5, o.y + .012, o.z - .07], [x, o.y - .09, o.z - .1], [x * 1.1, o.y - .2, o.z - .075], [x * .5, o.y - .28, o.z - .055]], [.022, .036 * w, .042 * w, .03 * w, .006], { n: 11, passos: perto ? 3 : 1 }); if (perto) { T(-.018, .8); T(.018, .8); } T(0, 1); }
    if (penteado === "chiquinhas") for (const l of [-1, 1]) { const o = Q.em(Q.dir(l * 104, 24), .012 * g); k.bola(acento, o.x, o.y, o.z, .02, .024, .024, { n: 11, mat: "seda" }); k.tubo(cab, [[o.x, o.y, o.z], [o.x + l * .045, o.y + .004, o.z], [o.x + l * .068, o.y - .06, o.z], [o.x + l * .056, o.y - .135, o.z + .004]], [.018, .032, .036, .007], { n: 11, passos: perto ? 3 : 2 }); } }
  if (flor && medio) { const F = Q.em(Q.dir(62, 38), .035 * g), r = .03 * g; k.em(F.x, F.y, F.z, -.5, 1.05, 0, () => { for (let i = 0; i < 5; i++) { const t = i * 72 * G; k.bola(0xf6a9b8, Math.sin(t) * r, Math.cos(t) * r, 0, r * .82, r * .82, r * .38, { n: 14 }); } k.bola(0xe2b04a, 0, 0, r * .34, r * .42, r * .42, r * .3, { n: 12 }); }); if (perto) for (let i = 0; i < 3; i++) k.bola([0xf6a9b8, BRANCO, 0xf6a9b8][i], F.x + .014 * g, F.y - (.055 + i * .026) * g, F.z + .008, .0115 * g, .0115 * g, .0115 * g, { n: 10 }); }
  else if (quimono && penteado === "coque" && perto) { const o = Q.em(Q.dir(58, 48), .03 * g); k.bola(acento, o.x, o.y, o.z, .021, .021, .018, { n: 12, mat: "seda" }); k.bola(BRANCO, o.x + .02, o.y - .02, o.z + .004, .013, .013, .012, { n: 10 }); k.tubo(OURO, [[-.1, b + .055, -.06], [.1, b + .015, -.03]], [.0042, .0042], { n: 6, reta: true, passos: 1 }); }

  // ---- barba e bigode ----
  if (barba) { const rala = barba === "rala", cor = rala ? tom(PELE, .7, .62, .56) : fios(1.08), nu = perto ? 26 : 14, nv = perto ? 7 : 4, alto = tab([[0, -39], [14, -38], [24, -30], [40, -18], [60, -10], [72, 2], [80, 16], [90, 24]]), esp = rala ? .0022 : .011;
    k.calado(() => k.grade(cor, nu, nv, (u, v) => { const az = (u - .5) * 172, e = mistura(alto(az), mistura(-76, -52, Math.max(0, Math.abs(u - .5) * 2 - .7) / .3), v), beira = u === 0 || u === 1 || v === 0; return Q.em(Q.dir(az, e), beira ? (rala ? .0008 : -.002) : esp * (rala ? 1 : .7 + .5 * Math.sin(v * Math.PI))).toArray(); }, { centro: [0, 0, -.05], mat: rala ? "pele" : "cabelo" })); if (rala && medio) k.calado(() => Q.oval(tom(PELE, .56, .48, .42), 0, -39.5, .011, .0085, { fora: .0035, n: 14 })); }
  if (bigode) { const el = -19.5, t = idoso ? 1 : .8; for (const l of [-1, 1]) idoso ? M([[l * 1, el, .011], [l * 13, el - 2.5, .015], [l * 25, el - 12, .009]], [.012, .0165, .005], { chato: .72, n: 11 }) : k.calado(() => M([[l * 1, el, .004], [l * 8, el - .6, .0075], [l * 17, el - 5, .004]], [.0075 * t, .0092 * t, .003], { chato: .7, n: 9 }, fios(.95))); }
  if (cavanhaque) M([[0, -44, .004], [0, -54, .015], [0, -66, .021]], [.017, .024, .008], { chato: .8, n: 11 });
  if (brincos && perto) for (const l of [-1, 1]) { const o = Q.em(Q.dir(l * 90, -17), .008); k.tubo(OURO, Array.from({ length: 7 }, (_, i) => { const t = i / 6 * Math.PI * 1.7 - 2.4; return [o.x + l * .002, o.y - .01 + Math.cos(t) * .011, o.z + Math.sin(t) * .011]; }), [.0028, .0028], { n: 6, passos: 1 }); }

  // ---- óculos, máscara ----
  const aro = (l, r, esp, cor, alt = 1) => { const p = Q.plano(l * 21, 1), O = p(0, 0, .014), n = perto ? 16 : 10, X = V(Math.cos(l * .2), 0, -Math.sin(l * .2)); k.calado(() => k.grade(cor, n, 4, (u, v) => { const t = u * 2 * Math.PI, w = v * 2 * Math.PI, R = r + Math.cos(w) * esp; return O.clone().addScaledVector(X, Math.cos(t) * R).add(V(0, Math.sin(t) * R * alt, Math.sin(w) * esp)).toArray(); }, { fecha: true })); return { O, X }; };
  if (oculos || escuros) { const cor = escuros ? 0x16181c : oculos === true ? 0x2a221d : oculos, esp = oculos && oculos !== true ? .0052 : .0036, r = .035, alt = oculos !== true && !escuros ? .9 : 1; const L = [-1, 1].map((l) => aro(l, r, esp, cor, alt)); k.calado(() => { k.tubo(cor, [L[0].O.clone().addScaledVector(L[0].X, r).toArray(), [0, (L[0].O.y + L[1].O.y) / 2 + .007, L[0].O.z + .008], L[1].O.clone().addScaledVector(L[1].X, -r).toArray()], [esp, esp], { n: 6, passos: 2 }); if (medio) for (const [i, l] of [-1, 1].entries()) k.tubo(cor, [L[i].O.clone().addScaledVector(L[i].X, l * (r + .002)).toArray(), [l * a * 1.07, L[i].O.y + .004, .05], [l * a * 1.06, L[i].O.y - .004, -.012]], [esp * .85, esp * .85], { n: 5, passos: 2 }); });
    if (escuros) for (const [i, l] of [-1, 1].entries()) k.bola(0x1c2026, L[i].O.x, L[i].O.y, L[i].O.z, r, r * .95, .005, { n: 20, ry: l * .2, mat: "couro" }); }
  if (mascara) { k.grade(0xf4f4f0, perto ? 18 : 10, perto ? 8 : 4, (u, v) => { const az = (u - .5) * 118, e = mistura(-7 - .0022 * az * az, -58 + .003 * az * az, v), beira = u === 0 || u === 1 || v === 0 || v === 1; return Q.em(Q.dir(az, e), beira ? .0015 : .011 + .012 * Math.exp(-((az / 22) ** 2)) + (perto ? .0018 * Math.cos(v * Math.PI * 6) : 0)).toArray(); }, { centro: [0, 0, -.05], mat: "algodao" }); if (perto) k.calado(() => { for (const l of [-1, 1]) for (const e of [-15, -40]) k.tubo(0xf4f4f0, [Q.em(Q.dir(l * 57, e), .003).toArray(), Q.em(Q.dir(l * 74, e * .75), .006).toArray(), Q.em(Q.dir(l * 88, -8), .012).toArray()], [.0022, .0022], { n: 5, passos: 2 }); }); }

  // ---- na cabeça ----
  const copa = (cor, y0, alt, r, mat, incl = 0, n = 28) => k.em(0, 0, 0, incl, 0, 0, () => k.torno(cor, [[a * r * .92, y0 - .004], [a * r, y0], [a * r * 1.0, y0 + alt * .35], [a * r * .86, y0 + alt * .72], [a * r * .5, y0 + alt * .96], [.001, y0 + alt]], c / a, { n, passos: perto ? 3 : 1, mat }));
  const y0 = b * .34;
  if (bone) { const b2 = escurece(bone, .82); copa(bone, y0, b * .86, 1.12, "lona", -.08); k.grade(b2, perto ? 16 : 8, 4, (u, v) => { const az = (u - .5) * 2, w = az * 66 * G, R = 1.08, sai = [0, .5, 1, .5, 0][Math.round(v * 4)], q = sai * .105 * Math.max(0, 1 - az * az) ** .6, grosso = v < .5 ? .005 : -.005; return [Math.sin(w) * (a * R + q), y0 + .016 - q * .26 - .016 * az * az * sai + grosso * (1 - Math.abs(az) ** 6), Math.cos(w) * (c * R + q)]; }, { centro: [0, y0, c], mat: "lona" });
    if (perto) { k.bola(bone, 0, y0 + b * .85, -.013, .012, .008, .012, { n: 9 }); const o = [0, y0 + b * .42, c * 1.05]; k.bola(BRANCO, ...o, .03, .026, .009, { n: 16, rx: -.35 }); k.calado(() => k.bola(b2, o[0], o[1] + .002, o[2] + .006, .015, .013, .007, { n: 12, rx: -.35 })); k.em(0, 0, 0, -.08, 0, 0, () => { for (const t of [0, 60, 120]) k.calado(() => k.tubo(b2, Array.from({ length: 7 }, (_, i) => { const w = (i / 6 - .5) * Math.PI * .92, R = a * 1.125; return [Math.sin(w) * R * Math.cos(t * G), y0 + Math.cos(w) * b * .87, Math.sin(w) * R * Math.sin(t * G) * c / a]; }), [.0022, .0022], { n: 5, passos: 1 })); }); } }
  if (gorro) { copa(acento, y0 + .01, b * .95, 1.13, "ribana", -.14); k.em(0, 0, 0, -.14, 0, 0, () => k.torno(tom(ACENTO, .85), [[a * 1.06, y0 - .026], [a * 1.18, y0 - .026], [a * 1.225, y0 + .008], [a * 1.215, y0 + .036], [a * 1.17, y0 + .05], [a * 1.06, y0 + .046]], c / a, { n: 30, passos: 1, mat: "ribana" })); k.em(0, y0 + b * 1.02 + .022, .012, 0, 0, 0, () => k.grade(tom(ROUPA, 1.12), perto ? 20 : 10, perto ? 12 : 6, (u, v) => { const w = u * 2 * Math.PI, q = v * Math.PI, r = .056 * (1 + (perto ? .13 * Math.sin(w * 7 + v * 9) * Math.sin(v * 21) : 0)); return [Math.sin(w) * Math.sin(q) * r, Math.cos(q) * r * .94, Math.cos(w) * Math.sin(q) * r]; }, { fecha: true, mat: "feltro" })); }
  if (balde) { const b2 = escurece(balde, .82); k.torno(balde, [[a * 1.34, y0 - .052], [a * 1.55, y0 - .058], [a * 1.56, y0 - .05], [a * 1.14, y0 + .012], [a * 1.06, y0 + .05], [a * .9, y0 + b * .74], [a * .8, y0 + b * .8], [.001, y0 + b * .8]], c / a, { n: 32, passos: 1, quina: true, mat: "lona" }); k.calado(() => k.torno(escurece(balde, .6), [[a * 1.0, y0 + .004], [a * 1.5, y0 - .056]], c / a, { n: 32, quina: true, mat: "lona" })); if (medio) k.torno(b2, [[a * 1.1, y0 + .02], [a * 1.135, y0 + .024], [a * 1.115, y0 + .048], [a * 1.06, y0 + .05]], c / a, { n: 30, passos: 1, mat: "lona" }); }
  if (chapeu) { const u0 = b * .5, r = a * 1.02, q = c / a * 1.03; k.em(0, 0, 0, -.1, 0, .03, () => { k.torno(chapeu, [[r * .9, u0 - .008], [r * 1.3, u0 - .004], [r * 1.52, u0 + .012], [r * 1.54, u0 + .022], [r * 1.3, u0 + .008], [r * .95, u0 + .01]], q, { n: 34, passos: perto ? 3 : 1, mat: "feltro" }); k.torno(chapeu, [[r * .985, u0], [r * .97, u0 + a * .3], [r * .86, u0 + a * .66], [r * .6, u0 + a * .78], [.001, u0 + a * .7]], q, { n: 30, passos: perto ? 3 : 1, mat: "feltro" }); if (medio) k.torno(escurece(chapeu, .4), [[r * .97, u0 + .008], [r * 1.012, u0 + .014], [r, u0 + a * .24], [r * .95, u0 + a * .26]], q, { n: 30, passos: 1, mat: "seda" });
    if (pena && medio) k.em(r * .72, u0 + a * .3, r * q * .72, 0, .78, -.35, () => k.chapa(0xc8553a, (u, v) => V((u - .5) * a * .2 * Math.sin((.12 + v * .88) * Math.PI), v * a * .62, 0), .006, { nu: 5, nv: 7 })); }); }
  if (faixa) k.torno(acento, [[a * 1.04, b * .3], [a * 1.2, b * .31], [a * 1.19, b * .46], [a * 1.02, b * .48]], c / a, { n: 32, passos: 1, mat: "ribana" });
  if (fones) { const R = a + .034; k.tubo(fones, [-86, -58, -29, 0, 29, 58, 86].map((t) => [Math.sin(t * G) * R, -.01 + Math.cos(t * G) * (b + .05), -.012]), [.009, .013, .009], { n: 10, passos: perto ? 3 : 1, mat: "couro" }); for (const l of [-1, 1]) k.em(l * (R - .004), -.012, -.006, 0, l * Math.PI / 2, 0, () => { k.bola(0x26272b, 0, 0, -.006, .036, .044, .018, { n: 18, e: 2.6, mat: "couro" }); k.bola(fones, 0, 0, .012, .033, .041, .015, { n: 18, e: 3, mat: "couro" }); if (perto) { k.bola(0xd9d5cb, 0, 0, .022, .021, .026, .0065, { n: 16, e: 3 }); k.bola(fones, 0, 0, .0265, .0155, .02, .005, { n: 14, e: 3, mat: "couro" }); } }); }
}
