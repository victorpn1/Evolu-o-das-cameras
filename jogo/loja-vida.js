// Cinquenta anos de uso na loja do Mori-san: o que se junta em volta dos móveis (estante de revistas, tripés, acessórios
// pendurados, balcão cheio, avisos, piso). A planta não muda: armários, balcão, porta e corredores continuam onde estavam.
// O que está aqui é só para ver; o que se compra é montado em jogo.js. Usa sorteio próprio, para não mexer no estoque.
//
// O que se percebe sem ninguém contar: o Mori-san está baixando os preços. Começou pela vitrine da entrada, trocou as
// etiquetas de três prateleiras por papel limão e parou no meio. A escadinha azul ainda está ali, com a caneta sem tampa,
// o bloco de etiquetas e o montinho das velhas. No balcão, o chá esfriou.
import * as THREE from "three";
import { texCarpete } from "./ambientacao.js";
import { gastar } from "./materiais-loja.js";

export function montarVidaDaLoja({ cena, peca, junto, mat, caixa, plano, solido, papeis, livros, lente: teleObjetiva, CAIXINHAS, CORES_CAIXINHA, CORES_CAIXOTE, XE, XD, FUNDO, ALT, NO_ALTO }) {
  let s = 1974; const acaso = () => (s = (s * 16807) % 2147483647) / 2147483647, rnd = (a, b) => a + acaso() * (b - a), um = (l) => l[acaso() * l.length | 0];
  const cores = new Map(), C = (h) => { if (!cores.has(h)) cores.set(h, new THREE.Color(h)); return cores.get(h); };
  const O = mat(0, 0, 0), PLASTICO = C(0xffffff), meia = Math.PI / 2;
  // tudo apoiado em y, com o centro em (x, z) da base dada
  const bloco = (l, a, p, x, y, z, h, giro = 0, base = O, tipo = "liso") => peca(tipo, base, x, y + a / 2, z, l, a, p, C(h), -1, giro ? [0, giro, 0] : null);
  const tubo = (r, a, x, y, z, h, base = O, rot = null) => peca("tubo", base, x, y + a / 2, z, r * 2, a, r * 2, C(h), -1, rot);
  const saco = (l, a, p, x, y, z, base = O, giro = rnd(0, 3)) => peca("saco", base, x, y + a / 2, z, l / 1.7, a / 1.7, p / 1.7, PLASTICO, -1, [0, giro, 0]);
  const haste = (a, b, r, h, base = O) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), l = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.divideScalar(l)), e = new THREE.Euler().setFromQuaternion(q); peca("tubo", base, (A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2, r * 2, l, r * 2, C(h), -1, [e.x, e.y, e.z]); };
  const caixote = (l, a, p, x, y, z, giro = 0, base = O, h = um(CORES_CAIXOTE)) => peca("caixote", base, x, y + a / 2, z, l, a, p, h, -1, [0, giro, 0]);
  const AMARELO = C(0xf0b21a), BEGE = 0xcfc6ac, ESCURO = 0x1f2023, ALUMINIO = 0xb9bcc0, COURO = [0x5a3420, 0x2b2220, 0x7a4a2a, 0x1c1c1e, 0x6b3b2a];

  // ---------- piso: carpete cinza na frente, o vinil de sempre no fundo ----------
  const CORTE = -2.55, tapete = texCarpete(); tapete.wrapS = tapete.wrapT = THREE.RepeatWrapping; tapete.repeat.set(XD - XE, -CORTE);
  plano(XD - XE, -CORTE, new THREE.MeshStandardMaterial({ map: tapete, roughness: .97, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }), 0, .0001, CORTE / 2, 0, -meia);
  caixa(XD - XE, .003, .035, 0, .001, CORTE, new THREE.MeshStandardMaterial({ color: 0x8d9197, metalness: .6, roughness: .4 }), false);

  // ---------- estante de aço bege, à direita de quem entra: revistas, manuais, estojos ----------
  // base da estante: x corre para a direita de quem olha de frente, z sai da parede para o corredor
  {
    const z0 = -.34, z1 = -2.32, L = z0 - z1, P = .4, E = mat(XD - .012 - P / 2, 0, (z0 + z1) / 2, -meia), niveis = [.36, .72, 1.05, 1.38, 1.71], alto = 2.04;
    for (const x of [-L / 2 + .015, 0, L / 2 - .015]) for (const z of [-P / 2 + .012, P / 2 - .012]) bloco(.028, alto, .022, x, .002, z, BEGE, 0, E);
    for (const y of [...niveis, alto]) { bloco(L - .002, .022, P - .046, 0, y - .024, 0, BEGE, 0, E); bloco(L - .002, .034, .006, 0, y - .034, P / 2 + .003, 0xc2b99e, 0, E); }
    bloco(L, alto, .004, 0, .004, -P / 2 - .004, 0x857e69, 0, E);
    const frente = P / 2 - .02;
    livros.fileira(E, -L / 2 + .04, -.36, niveis[1], frente); livros.fileira(E, .03, .5, niveis[1], frente, { finos: true, alto: [.2, .24] }); livros.fileira(E, -.62, -.03, niveis[2], frente); livros.fileira(E, .28, L / 2 - .04, niveis[2], frente); livros.fileira(E, -L / 2 + .04, -.03, niveis[3], frente); livros.fileira(E, .42, L / 2 - .04, niveis[3], frente, { alto: [.19, .26] }); livros.fileira(E, .03, .62, niveis[4], frente); livros.fileira(E, -.45, -.03, niveis[4], frente, { alto: [.2, .25] });
    // estojos de couro no saquinho, com etiqueta
    const estojo = (x, y, l = rnd(.13, .17), a = rnd(.09, .12)) => junto(() => { const p = rnd(.1, .14), h = um(COURO), z = rnd(-.02, .05), g = rnd(-.15, .15); bloco(l, a, p, x, y, z, h, g, E); bloco(l * .5, a * .7, .05, x, y + .004, z + p / 2 + .022, h, g, E); saco(l * 1.3, a * 1.35, p * 1.6, x, y - .004, z + .01, E, g); peca("etiqueta", E, x + rnd(-.03, .03), y + a * .62, z + p / 2 + .062, .05, .036, 1, C(um([0xffffff, 0xf7d9df, 0xcdeadb])), -1, [-.15, g, rnd(-.2, .2)]); });
    for (let x = -.27; x < -.05; x += .19) estojo(x, niveis[1]); for (let x = .6; x < L / 2 - .08; x += .19) estojo(x, niveis[1]);
    for (const x of [-.87, -.7]) estojo(x, niveis[2]); for (const x of [.1, .21]) { const a = rnd(.16, .22); peca(um(CAIXINHAS), E, x, niveis[2] + a / 2, .04, .09, a, .14, um(CORES_CAIXINHA)); }
    for (const x of [.1, .28]) estojo(x, niveis[3], .15, .1); for (const x of [-.89, -.72, -.55]) estojo(x, niveis[4], .15); for (const x of [.7, .9]) estojo(x, niveis[4], .15);
    // primeiro vão: bolsas de câmera, uma encostada na outra, e caixas
    for (let x = -L / 2 + .16; x < .2; x += .285) junto(() => { const h = um([0x23252a, 0x3a3f36, 0x4a3426, 0x2b3142]), a = rnd(.17, .22), g = rnd(-.08, .08), y = niveis[0]; bloco(.25, a, .15, x, y, .02, h, g, E); bloco(.254, a * .55, .026, x, y + a * .45, .1, h, g, E); bloco(.2, a * .4, .05, x, y + .012, .115, h, g, E); bloco(.03, .02, .012, x, y + a * .42, .118, 0xb9bcc0, g, E); peca("argola", E, x, y + a, .02, .17, .16, .1, C(0x1b1c1f), -1, [rnd(-.5, .2), g, 0]); peca("etiqueta", E, x + .06, y + a * .3, .147, .05, .036, 1, C(um([0xffffff, 0xf7d9df, 0xcdeadb])), -1, [-.1, g, rnd(-.3, .3)]); });
    for (let x = .24; x < L / 2 - .1;) { const l = rnd(.14, .22), a1 = rnd(.1, .16); peca(um(CAIXINHAS), E, x + l / 2, niveis[0] + a1 / 2, .02, l - .008, a1, .3, um(CORES_CAIXINHA)); peca(um(CAIXINHAS), E, x + l / 2, niveis[0] + a1 + .05, .015, l - .014, .09, .28, um(CORES_CAIXINHA)); x += l + .005; }
    // embaixo: baús de alumínio de fotógrafo, fechados, e uma caixa de manuais
    for (const [x, l, a, h] of [[-.72, .44, .27, ALUMINIO], [-.24, .42, .24, 0x8f9398]]) junto(() => { bloco(l, a, .32, x, .006, .01, h, 0, E, "metal"); for (const q of [-1, 1]) { bloco(.02, a + .006, .328, x + q * (l / 2 - .012), .003, .01, 0x55585d, 0, E); bloco(.03, .035, .008, x + q * l * .27, a * .62, .175, 0xe0e2e5, 0, E, "metal"); } bloco(.12, .016, .022, x, a * .55, .184, ESCURO, 0, E); });
    caixote(.46, .24, .34, .27, .004, .01, 0, E, AMARELO); livros.fileira(E, .06, .48, .02, frente - .01, { finos: true, alto: [.22, .27] });
    peca("papelao", E, .75, .14, .01, .4, .27, .33, C(0xf0dcc0));
    // em cima, até o teto
    for (let x = -L / 2 + .02; x < L / 2 - .1;) { const l = Math.min(rnd(.12, .26), L / 2 - x - .01); for (let y = alto; y < ALT - .1;) { const a = Math.min(rnd(.06, .13), ALT - .035 - y); if (a < .04) break; peca(um(CAIXINHAS), E, x + l / 2, y + a / 2, rnd(-.02, .02), l - .012, a - .003, rnd(.24, .34), um(CORES_CAIXINHA), -1, [0, rnd(-.03, .03), 0]); y += a; } x += l + .004; }
    papeis.por("revista", .2, XD - P - .021, niveis[3] - .06, -1.95, -meia, .03); papeis.por("manual", .2, XD - P - .021, niveis[1] - .055, -1.13 - .35, -meia, -.04);
    solido(XD - P - .03, XD, z1 - .02, z0 + .02, alto);
  }
  // na frente dela, baixo: caixote de manuais a ¥300 e pilha de revistas no plástico
  {
    const b = mat(1.68, 0, -.86, -meia + .03); caixote(.5, .27, .36, 0, .003, 0, 0, b, AMARELO); caixote(.5, .24, .36, .006, .277, .004, .02, b, AMARELO); bloco(.45, .06, .32, 0, .3, 0, 0xf3f1ea, 0, b);
    livros.fileira(b.clone().multiply(mat(0, 0, 0, 0, -.1)), -.22, .21, .385, .1, { finos: true, alto: [.2, .235], fundo: .18 });
    papeis.por("manual", .22, 1.485, .42, -.86, -meia + .03, -.03);
    solido(1.47, 1.88, -1.13, -.6, .62);
    const c = mat(1.7, 0, -1.4, -meia - .06); caixote(.44, .26, .34, 0, .003, 0, 0, c); bloco(.42, .012, .32, 0, .268, 0, 0x8a6a42, 0, c); for (const [x, n] of [[-.11, 11], [.115, 8]]) { const m = c.clone().multiply(mat(x, .282, 0, rnd(-.03, .03))), h = livros.pilha(m, n, { l: .205, p: .28 }); peca("saco", m, 0, h / 2, 0, .12, h * .62, .165, PLASTICO); }
    solido(1.5, 1.9, -1.66, -1.15, .5);
  }
  // tripés de pernas abertas, um grudado no outro, com etiqueta amarrada
  const tripe = (x, z, alto, abre, giro, h, cabeca = 1) => junto(() => {
    const b = mat(x, 0, z, giro), topo = alto * .74; for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3, X = Math.cos(a), Z = Math.sin(a), r = abre; haste([X * .03, topo, Z * .03], [X * r * .52, topo * .48, Z * r * .52], .0125, h, b); haste([X * r * .5, topo * .5, Z * r * .5], [X * r, .012, Z * r], .0085, 0x8f9296, b); tubo(.013, .02, X * r, .001, Z * r, ESCURO, b); tubo(.017, .035, X * r * .52, topo * .46, Z * r * .52, ESCURO, b); }
    tubo(.034, .05, 0, topo - .02, 0, ESCURO, b); tubo(.012, alto - topo, 0, topo, 0, 0x8f9296, b);
    if (cabeca) { tubo(.026, .05, 0, alto - .02, 0, ESCURO, b); bloco(.075, .014, .06, 0, alto + .032, 0, ESCURO, 0, b); if (cabeca < 2) { haste([.02, alto + .005, 0], [.2, alto - .08, .03], .007, 0x55585d, b); tubo(.012, .07, .215, alto - .125, .032, ESCURO, b, [0, 0, 1.1]); } }
    peca("etiqueta", b, .03, topo - .1, .045, .05, .036, 1, C(um([0xcdeadb, 0xffffff, 0xf7d9df])), -1, [0, rnd(-.4, .4), rnd(-.3, .3)]);
  });
  for (const [x, z, a, r, g, h] of [[1.72, -1.96, 1.18, .15, .3, 0x26282c], [1.55, -1.86, 1.02, .13, 1.4, 0x34373c], [1.6, -2.14, 1.3, .14, 2.2, 0x1d1e21], [1.8, -2.2, .92, .12, .9, 0x3a3d42]]) tripe(x, z, a, r, g, h);
  papeis.por("tripe", .19, 1.6, .86, -1.735, .1, .04); solido(1.42, 1.92, -2.3, -1.72, 1.3);

  // ---------- tela de arame com acessórios no saquinho: na parede da porta e na lateral da ilha ----------
  const tela = (b, L, y0, y1, passo) => junto(() => {
    for (let x = -L / 2; x <= L / 2 + .001; x += passo / 2) tubo(.0028, y1 - y0, x, y0, 0, 0x8d9094, b); for (let y = y0; y <= y1 + .001; y += passo / 2) tubo(.0028, L, 0, y - L / 2, .002, 0x8d9094, b, [0, 0, meia]);
    for (let y = y1 - .03; y > y0 + .1; y -= passo) for (let x = -L / 2 + passo / 2; x < L / 2; x += passo) {
      if (acaso() < .08) continue; const k = acaso(), X = x + rnd(-.008, .008), z = rnd(.018, .03), h = passo * .82; tubo(.0025, .05, X, y - .005, .025, 0xb9bcc0, b, [meia, 0, 0]);
      peca("etiqueta", b, X, y - .018, z + .016, passo * .62, .03, 1, C(um([0xfbfaf5, 0xf5c93a, 0xd9e6f2, 0xf7d9df])), -1, [-.05, 0, rnd(-.06, .06)]);
      if (k < .4) { tubo(.026, .007, X, y - h * .62, z, um([0x23252a, 0x8a5a2a, 0x3b5a44, 0x9a3a2a]), b, [meia, 0, 0]); saco(passo * .8, h * .75, .03, X, y - h, z, b, 0); }
      else if (k < .62) { peca("argola", b, X, y - h * .58, z, .062, .078, .05, C(um([0x23252a, 0x7a4a2a, 0xa8382c])), -1, [0, 0, rnd(0, 3)]); peca("argola", b, X, y - h * .6, z + .007, .05, .066, .05, C(0x23252a), -1, [0, 0, rnd(0, 3)]); }
      else if (k < .82) { bloco(.055, .06, .026, X, y - h * .92, z, um(COURO), 0, b); saco(passo * .78, h * .8, .045, X, y - h, z, b, 0); }
      else { bloco(.05, .07, .02, X, y - h * .95, z, um([0xe9e2cf, 0xf0b21a, 0x3a5fa8]), rnd(-.05, .05), b); }
    }
  });
  tela(mat(1.47, 0, -.052, Math.PI), .7, .86, 1.94, .115); papeis.por("tudo300", .17, 1.36, 2.0, -.06, Math.PI, -.03);
  tela(mat(.121, 0, -1.6, meia), .27, .98, 1.72, .1); papeis.por("tudo300", .13, .136, 1.77, -1.6, meia, .04);

  // ---------- a escadinha azul e o serviço parado no meio ----------
  junto(() => {
    const b = mat(.36, 0, -1.56, .22), AZUL = 0x2b5796; for (const x of [-1, 1]) for (const z of [-1, 1]) haste([x * .19, .004, z * .15], [x * .16, .43, z * .1], .013, AZUL, b);
    bloco(.4, .03, .28, 0, .43, 0, AZUL, 0, b); bloco(.34, .003, .22, 0, .4602, 0, 0x23477c, 0, b); bloco(.37, .02, .1, 0, .2, .15, AZUL, 0, b);
    bloco(.05, .016, .04, -.1, .4634, -.04, 0xf2ea2a, .2, b); // bloco de etiquetas limão
    for (let i = 0; i < 9; i++) bloco(.046, .0011, .035, .07 + rnd(-.045, .045), .4634 + i * .0013, -.03 + rnd(-.04, .04), um([0xf6eedc, 0xffffff, 0xf7d9df, 0xcdeadb]), rnd(-1.5, 1.5), b); // as velhas
    tubo(.006, .13, -.05, .4636 - .059, .06, 0xb3261c, b, [0, .5, meia]); tubo(.0065, .035, .05, .4636 - .011, .075, 0xb3261c, b, [0, -.4, meia]); // pincel vermelho sem tampa
    solido(.14, .58, -1.76, -1.38, .5); papeis.por("baixou", .21, -.665, 1.735, -1.414, 0, -.04);
  });

  // ---------- junk da direita: o banquinho de quem ficou remexendo ----------
  junto(() => { bloco(.3, .03, .26, .4, .4, -3.62, 0x9a6b3f); for (const x of [-1, 1]) for (const z of [-1, 1]) haste([.4 + x * .13, .002, -3.62 + z * .11], [.4 + x * .11, .4, -3.62 + z * .09], .012, 0x6f4c2c); });
  solido(.25, .56, -3.78, -3.47, .44);
  papeis.por("junk", .26, .5575, .33, -2.35, meia, -.05); papeis.por("bolsa", .2, .5575, .33, -2.92, meia, .04); papeis.por("junk", .26, XE + .8875, .33, -3.1, meia, .04); papeis.por("fungo", .19, XE + .8875, .33, -3.75, meia, -.05);

  // ---------- corredor da direita: baús e caixas baixas ao pé do armário, abaixo do vidro ----------
  {
    let z = -2.74; for (const [p, l, a, k] of [[.4, .27, .22, 0], [.3, .24, .3, 1], [.36, .27, .24, 2], [.3, .24, .28, 1]]) {
      const x = 1.93 - l / 2, Z = z - p / 2, g = rnd(-.03, .03), b = mat(x, 0, Z, g);
      if (k === 0) junto(() => { bloco(l, a, p, 0, .003, 0, 0xcf9f1c, 0, b); bloco(l + .006, .008, p + .006, 0, a * .55, 0, 0x8a6d18, 0, b); for (const q of [-1, 1]) bloco(.008, .04, .035, -l / 2 - .004, a * .48, q * p * .27, ESCURO, 0, b); bloco(.014, .02, .11, -l / 2 - .008, a * .3, 0, ESCURO, 0, b); });
      else if (k === 1) peca("papelao", b, 0, a / 2 + .003, 0, l, a, p, C(um([0xffffff, 0xf0dcc0])));
      else { caixote(p, a, l, 0, .003, 0, meia, b); const m = b.clone().multiply(mat(0, .1, 0, meia)); livros.pilha(m, 9, { l: .26, p: .2 }); }
      z -= p + .04;
    } solido(1.64, 1.95, z, -2.7, .4);
  }

  // ---------- ao lado do balcão: baú de alumínio em pé e revistas amarradas ----------
  junto(() => {
    const b = mat(.68, 0, -5.56, .06); caixote(.44, .27, .34, 0, .003, 0, 0, b, AMARELO); bloco(.42, .012, .32, 0, .276, 0, 0x8a6a42, 0, b);
    for (const [x, n] of [[-.105, 14], [.11, 10]]) { const m = b.clone().multiply(mat(x, .29, 0, rnd(-.04, .04))), h = livros.pilha(m, n, { l: .2, p: .275 }); peca("liso", m, 0, h / 2, 0, .206, h + .004, .003, C(0xf1ede0)); peca("liso", m, 0, h / 2, 0, .003, h + .004, .281, C(0xf1ede0)); }
    papeis.por("revista", .19, .67, .2, -5.377, .06, .03); solido(.44, .92, -5.76, -5.36, .5);
  });

  // ---------- balcão: cheio dos dois lados, livre onde entram as suas peças ----------
  {
    const y = .982, z0 = -5.25;
    // teles grandes em pé, juntas: já têm dono
    const tele = (x, z, a, r, h, anel) => { teleObjetiva(mat(x, y, z, x * z * 9), r, a, h > 0x808080); tubo(r * 1.07, .016, x, y + a - .012, z, ESCURO); tubo(r * .9, .003, x, y + a + .004, z, 0x2c2e32); tubo(r * 1.03, .004, x, y + a - .03, z, anel); };
    junto(() => { [[1.02, -5.33, .2, .038, 0x232427, 0xc9a24a], [1.02, -5.435, .26, .043, 0xa9a69b, 0x3b7a4b], [1.02, -5.545, .29, .045, 0x1b1c1f, 0xc4231a], [1.02, -5.65, .24, .04, 0x3a3c41, 0xe9e6dc]].forEach(a => tele(...a));
    tubo(.0372, .004, 1.02, y + .098, -5.33, 0xc9a77a); }); // o elástico do cartão
    papeis.por("vendido", .105, 1.024, y + .1, -5.279, .05, .06, 0, .01);
    tubo(.03, .062, 1.3, y, -5.7, 0x6f8478); tubo(.026, .002, 1.3, y + .0605, -5.7, 0x7a6a2c);                 // o chá, frio
    tubo(.052, .008, 1.17, y, -5.71, 0xe9e6dc); tubo(.032, .011, 1.17, y + .0085, -5.71, 0xb87a3a);               // o biscoito de arroz
    for (let i = 0; i < 5; i++) bloco(.046, .0012, .035, 1.2 + i * .06, .987, -5.6 + (i % 2) * .02, i < 3 ? 0xf2ea2a : 0xfbfaf5, rnd(-.4, .4)); // etiquetas da próxima prateleira
    tubo(.021, .03, 1.545, .987, -5.52, ESCURO); tubo(.017, .002, 1.545, 1.017, -5.52, 0x9fb7c9);                 // a lupa
    for (let i = 0; i < 6; i++) bloco(.2, .012, .15, 2.24, y + i * .0125, -5.35, i % 2 ? 0xeeeae0 : 0xd6d9dc, rnd(-.15, .15)); // blocos e notas
    { const m = mat(2.302, y, -5.695, .03); const h = livros.pilha(m, 5, { l: .13, p: .17 }); saco(.12, .09, .14, 2.302, y + h - .004, -5.695); } // entre o caixa e a parede
    for (const [n, l, x, a, g] of [["caixa", .2, 1.2, .885, -.03], ["preco", .16, 1.56, .885, .04], ["conserto", .17, 1.9, .885, -.02], ["promete", .13, 2.2, .885, .05]]) papeis.por(n, l, x, a, z0 + .0065, 0, g, 0, .012); // pendurados na borda
  }
  // tripés fechados no canto entre o armário e o balcão
  [[2.06, -4.97, .92, .2], [2.17, -5.0, 1.02, 1.9], [2.3, -4.95, .86, 2.6], [2.11, -5.1, 1.1, 2.6], [2.24, -5.11, .96, 2.9]].forEach(([x, z, a, g], i) => tripe(x, z, a, .042, g, [0x1d1e21, 0x3a3d42, 0x2a3446][i % 3], 2));
  solido(1.99, XD, -5.2, -4.88, .98);

  // ---------- papéis: parede da porta, vidros, forro do balcão ----------
  [["hora", .24, .72, 1.86, .03], ["camera", .19, .72, 1.34, -.04], ["olhe", .22, .98, 1.4, .03], ["licenca", .17, .7, 1.11, -.02], ["troca", .22, .97, 1.2, -.05], ["cartaz2", .2, .72, .82, .02], ["cartaz0", .2, .97, .92, -.03], ["filme", .2, 1.93 - .02, 1.15, .04]].forEach(([n, l, x, y, g], i) => papeis.por(n, l, x, y, -.034 - (i % 3) * .001, Math.PI, g));
  for (let i = 0; i < 12; i++) papeis.por(papeis.cartazes[i * 5 % 6], .4, 1.2 + (i % 3) * .44, ALT - .006 - (i % 3) * .0012, -4.955 - Math.floor(i / 3) * .575, 0, rnd(-.05, .05), meia, .004); // cartazes no forro, sobre o balcão
  papeis.por("filme", .2, XE + .457, 1.62, -.765, meia, .03);
  papeis.por("compra", .26, 1.2, 1.55, -FUNDO + .012, 0, .02); // atrás do balcão
  for (const [n, l, x, y, g] of [["cartaz0", .2, 1.2, .185, .02], ["compra", .19, 1.47, .19, -.03], ["cartaz3", .2, 1.76, .185, -.02], ["revista", .22, 2.05, .24, .04]]) papeis.por(n, l, x, y, -5.2475, 0, g); // colados na frente do balcão
  // o prego vazio e a marca clara do quadro, à espera da foto de 1974
  const claro = (h) => new THREE.MeshStandardMaterial({ color: h, roughness: .9 }); plano(.27, .33, claro(0xfbf8ef), XD - .018, 1.52, -5.22, -meia); plano(.31, .37, claro(0xb9b09a), XD - .0185, 1.52, -5.22, -meia);
  peca("tubo", O, XD - .018, 1.716, -5.22, .01, .009, .01, C(0x44464a), -1, [0, 0, meia]);

  // ---------- espelho convexo no teto, no fim do corredor: mostra a loja inteira ----------
  const R = .34, lente = new THREE.Mesh(new THREE.SphereGeometry(R, 40, 20, 0, Math.PI * 2, 0, .54).rotateX(meia).translate(0, 0, -R * Math.cos(.54)), new THREE.MeshBasicMaterial({ color: 0xdfe3e6 }));
  const esp = new THREE.Group(), aro = new THREE.Mesh(new THREE.TorusGeometry(R * Math.sin(.54), .011, 10, 48), new THREE.MeshStandardMaterial({ color: 0x1b1b1d, roughness: .5 }));
  // as costas: uma cuia de plástico que nasce no aro e termina no cubo, onde entra a rótula
  const casca = gastar(new THREE.MeshStandardMaterial({ color: 0x2b2c2f, roughness: .6, side: THREE.DoubleSide }), { caixa: false, risco: .2, sujo: .3, pe: 0 }), B = R * Math.sin(.54);
  const costas = new THREE.Mesh(new THREE.LatheGeometry([[0, -.066], [.021, -.066], [.024, -.063], [.024, -.05], [.05, -.047], [.1, -.039], [.145, -.025], [B - .008, -.01], [B, 0]].map(p => new THREE.Vector2(...p)), 48).rotateX(meia), casca);
  esp.add(lente, aro, costas); esp.position.set(.6, ALT - .215, -5.28); esp.lookAt(.75, 1.05, -1.4); esp.userData.nome = "espelho"; cena.add(esp); esp.updateMatrixWorld(true);
  // o suporte: a base parafusada no forro, a haste e a rótula encaixada no cubo
  const rot = new THREE.Vector3(0, 0, -.076).applyMatrix4(esp.matrixWorld), aco = new THREE.MeshStandardMaterial({ color: 0x55585d, roughness: .4, metalness: .5 }), peAco = (geo, y) => { const o = new THREE.Mesh(geo, aco); o.position.set(rot.x, y, rot.z); o.castShadow = true; o.userData.nome = "móvel suporte"; cena.add(o); };
  peAco(new THREE.SphereGeometry(.017, 20, 14), rot.y); peAco(new THREE.CylinderGeometry(.008, .008, ALT - rot.y, 14), (ALT + rot.y) / 2); peAco(new THREE.CylinderGeometry(.013, .013, .03, 14), rot.y + .028); peAco(new THREE.CylinderGeometry(.036, .04, .008, 24), ALT - .004);
  for (const a of [.5, 2.6, 4.7]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.005, .005, .003, 10), aco); p.position.set(rot.x + Math.cos(a) * .026, ALT - .0095, rot.z + Math.sin(a) * .026); p.userData.nome = "móvel suporte"; cena.add(p); }
  NO_ALTO.push(new THREE.Box3(new THREE.Vector3(.4, ALT - .42, -5.4), new THREE.Vector3(.8, ALT, -5.2)));
  // o reflexo é fotografado uma vez, quando tudo já está no lugar
  return (renderer) => {
    const alvo = new THREE.WebGLCubeRenderTarget(256, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, type: THREE.HalfFloatType }), olho = new THREE.CubeCamera(.1, 12, alvo);
    esp.visible = false; olho.position.copy(esp.position).add(new THREE.Vector3(.01, -.08, .1)); olho.update(renderer, cena); esp.visible = true;
    lente.material.envMap = alvo.texture; lente.material.needsUpdate = true;
  };
}
