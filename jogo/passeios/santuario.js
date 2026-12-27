// Santuário Arakurayama Sengen, o pagode Chureito e o bairro ao pé do morro, em Fujiyoshida, em tamanho real.
//
// O terreno, as casas, as árvores e as alturas vêm da nuvem de pontos a laser da província de Yamanashi (2024, CC BY 4.0); o que o
// laser não vê (degraus, muros, cercas, frente dos prédios) vem de fotos do lugar.
//   x: metros à direita de quem sobe a escadaria; -z: morro acima; altura 0 no pátio.
//   relevo-do-chureito.js       altura, escadas, ruas e por onde se anda
//   construcoes-do-chureito.js  pagode, salão, palco, portão, lanternas
//   bairro-do-chureito.js       casas; mata-do-chureito.js: árvores e plantas; materiais-do-chureito.js: materiais e estações
//   vida-do-chureito.js         gente, food truck, rastros, festas e reações
import * as THREE from "three";
import * as B from "./base.js";
import * as R from "./relevo-do-chureito.js";
import { serras, casinhas, faixa } from "./chegada.js";
import { ARVORES } from "./terreno-do-chureito.js";
import { gerador } from "../estoque.js";
import { criarProntos } from "./prontos.js";
import { prontas } from "../materiais-templo.js";
import { materiais, doTerreno, lotes, emL } from "./materiais-do-chureito.js";
import { construir, PAGODE } from "./construcoes-do-chureito.js";
import { bairro } from "./bairro-do-chureito.js";
import { plantar, rasteira } from "./mata-do-chureito.js";
import { viver } from "./vida-do-chureito.js";

const entre = THREE.MathUtils.lerp, { chao } = R;
// as coisas em que se esbarra: retângulos girados, em quadras de 16 m
function criarSolidos() {
  const q = new Map(), por = (x, z, g, w, d) => { const r = Math.hypot(w, d) / 2 + .3, s = [x, z, Math.cos(g), Math.sin(g), w / 2, d / 2]; for (let i = Math.floor((x - r) / 16); i <= Math.floor((x + r) / 16); i++) for (let j = Math.floor((z - r) / 16); j <= Math.floor((z + r) / 16); j++) { const k = i + "," + j; if (!q.has(k)) q.set(k, []); q.get(k).push(s); } };
  const em = (x, z, r = .25) => (q.get(Math.floor(x / 16) + "," + Math.floor(z / 16)) || []).some(([a, b, c, s, w, d]) => Math.abs((x - a) * c - (z - b) * s) < w + r && Math.abs((x - a) * s + (z - b) * c) < d + r); return { por, em };
}

export function montar({ cena, renderer, sit }) {
  const acaso = gerador(83), rnd = (a, b) => a + acaso() * (b - a), tem = (id) => sit.eventos.includes(id), neve = sit.tempo === "neve", chuva = sit.tempo === "chuva", est = sit.estacao, sakura = tem("sakura"), momiji = tem("momiji"), ano = tem("anonovo");
  const ceu = B.ceuELuz(cena, renderer, { hora: sit.hora, tempo: sit.tempo, giro: sit.hora === "tarde" ? 232 : 112, alcance: 46, centro: [0, 0, 0], nevoa: .0011, mudar: ano ? { alto: 0x4f77b8, meio: 0xd9b39a, hor: 0xffd6a0, sol: 0xffc07a, alt: 14, f: 4.2 } : {} }), { noite } = ceu, L = lotes(cena), prontos = criarProntos(cena, { noite: sit.hora === "noite" }), clima = { neve, chuva, noite, est, sakura, momiji, rnd }; let mata = null, acender = null;
  { const { sol, dir } = ceu, c = new THREE.Vector3(), f = new THREE.Vector3(); cena.onBeforeRender = (r, _, cam) => { mata?.perto(cam); acender?.(cam); if (!r.shadowMap.needsUpdate) return; cam.getWorldDirection(f); c.copy(cam.position).addScaledVector(f.setY(0).normalize(), 22); c.set(Math.round(c.x / 4) * 4, Math.round((c.y - 3) / 4) * 4, Math.round(c.z / 4) * 4); if (c.distanceToSquared(sol.target.position) < .1) return; sol.target.position.copy(c); sol.position.copy(c).addScaledVector(dir, 90); sol.updateMatrixWorld(); sol.target.updateMatrixWorld(); }; }
  const m = materiais(clima);

  // ---------- terreno: a foto aérea medida, por cima do relevo ----------
  const pronto = new Promise((ok) => { const t = new THREE.TextureLoader().load(new URL("./chao-do-chureito.webp", import.meta.url).href, ok, undefined, ok); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const chaoM = doTerreno(t, clima);
    R.desenhar(cena, chaoM, B.mat(neve ? 0xdfe6ee : [0x66704e, 0x5d6b4e, 0x75694c, 0x6b6756][est], 1)); });

  // ---------- escadas: um bloco por degrau ----------
  const duro = criarSolidos(), nd = R.ESCADAS.reduce((a, e) => a + e.n, 0), dg = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), m.degrau, nd), cor = new THREE.Color(); let k = 0;
  for (const e of R.ESCADAS) for (let i = 0; i < e.n; i++) { const s0 = e.onde[i], s1 = i + 1 < e.n ? e.onde[i + 1] : e.onde[i] + .4, [x, z, g] = R.em(e.l, (s0 + s1) / 2), f = e === R.DO_MIRANTE ? 2.4 : .6, y = e.y0 + e.e * (i + 1); dg.setMatrixAt(k, B.matriz(x, y - f / 2, z, 0, g, 0, e.meia * 2, f, s1 - s0 + .05)); dg.setColorAt(k++, cor.set((i * 7 + 3) % 5 < 3 ? 0xaaa69c : 0x99958b)); }
  dg.castShadow = dg.receiveShadow = true; dg.frustumCulled = false; cena.add(dg);
  for (const e of R.ESCADAS) for (const lado of [-1, 1]) { const N = Math.ceil(e.fim / 1.5); let a = null; for (let i = 0; i <= N; i++) { const s = i / N * e.fim, [x, z, , dx, dz] = R.em(e.l, s), y = e.altura(s); if (!R.temCorrimao(e, s, lado)) { a = null; continue; } const p = [x - dz * lado * (e.meia - .08), y, z + dx * lado * (e.meia - .08)]; if (i % 2 === 0 || !a) L.cilindro(p[0], p[1] - .1, p[2], .025, .025, 1, m.aco, { lados: 5 }); if (a) L.barra([a[0], a[1] + .9, a[2]], [p[0], p[1] + .9, p[2]], .028, m.aco, { lados: 5 }); a = p; } }

  // ---------- ruas, trilhas, córrego, ponte e viaduto ----------
  for (const [l, w] of R.RUAS) faixa(L, m.asfalto, l.pts, w, (x, z) => R.medido(x, z) + .06, {}); faixa(L, m.asfalto, R.CHEGADA.pts, 4.6, (x, z) => R.ponte.altura(R.perto(R.CHEGADA, x, z)[1]) + .04, {}); 
  const PISO = { asfalto: m.asfalto, terra: m.terra, laje: m.laje, concreto: m.concreto }, CAMINHOS = [R.VIA, R.RAMPA, ...R.TRILHAS];
  // uma área de piso assentada no terreno: triângulos pequenos o bastante para acompanhar a altura
  const tapete = (pts, mt, sobe, vezes = 4) => { const c = pts.map(([x, z]) => new THREE.Vector2(x, z)); let T = THREE.ShapeUtils.triangulateShape(c, []).map(t => t.map(i => [c[i].x, c[i].y])); for (let k = 0; k < vezes; k++) T = T.flatMap(([a, b, d]) => { const o = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], ab = o(a, b), bd = o(b, d), da = o(d, a); return [[a, ab, da], [ab, b, bd], [da, bd, d], [ab, bd, da]]; });
    const p = T.flatMap(([a, b, d]) => ((b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]) > 0 ? [a, d, b] : [a, b, d]).flatMap(([x, z]) => [x, R.medido(x, z) + sobe, z])), g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); const v = new THREE.Vector3(), nn = []; for (let i = 0; i < p.length; i += 3) nn.push(...v.set(R.medido(p[i] - .5, p[i + 2]) - R.medido(p[i] + .5, p[i + 2]), 1, R.medido(p[i], p[i + 2] - .5) - R.medido(p[i], p[i + 2] + .5)).normalize().toArray()); g.setAttribute("normal", new THREE.Float32BufferAttribute(nn, 3)); L.por(g, mt, null, { sombra: false }); };
  for (const c of CAMINHOS) faixa(L, PISO[c.piso], c.pts, c.larg * 2, (x, z) => R.medido(x, z) + .035, {}); for (const p of R.LEQUES) tapete(p, m.asfalto, .06);
  for (const l of [[[57.5, 47], [43, 71.5], [32.5, 84.5]], [[10, 101], [3, 107], [-7.5, 119.5], [-12.9, 135.4], [-14.5, 152], [-17.9, 165.6], [-27, 178.7]]]) faixa(L, m.agua, l, 2.6, (x, z) => Math.min(...[[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]].map(([a, b]) => R.medido(x + a, z + b))) + .3, {});
  { const { l, de, ate, altura } = R.ponte, n = 9; for (let i = 0; i < n; i++) { const s = entre(de - 3, ate + 3, (i + .5) / n), [x, z, g, dx, dz] = R.em(l, s), y = altura(s), v = Math.atan2(altura(s - 2) - altura(s + 2), 4), c = (ate - de + 6) / n + .05; L.por(new THREE.BoxGeometry(5, .5, c), m.concreto, B.matriz(x, y - .24, z, v, g, 0)); for (const o of [-1, 1]) L.por(new THREE.BoxGeometry(.22, .95, c), m.concreto, B.matriz(x - dz * o * 2.5, y + .45, z + dx * o * 2.5, v, g, 0)); } }
  L.barra([1.5, -21.2, 102.5], [7.5, -21.2, 111.5], .9, m.verde, { lados: 4 }); // a passarela verde
  const avesso = B.mat(0x8593a8, .95); // por baixo, menos rebatida do chão
  // via expressa Chūō: eixo e altura do tabuleiro lidos no laser
  const VE = [[-150, 330, -7], [-60, 236, -9.5], [-10, 189, -11.6], [20, 162.7, -13.3], [50, 131, -15.2], [80, 101, -16.8], [130, 45, -20], [170, 0, -22.4], [213, -51, -24.4], [300, -152, -26]];
  for (let i = 1; i < VE.length; i++) { const [a, b, y0] = VE[i - 1], [c, d, y1] = VE[i], g = Math.atan2(c - a, d - b), q = Math.hypot(c - a, d - b), por = (w, h, o, y, mt = m.concreto) => L.por(new THREE.BoxGeometry(w, h, q + .6), mt, B.matriz((a + c) / 2, (y0 + y1) / 2 + y, (b + d) / 2, Math.atan2(y0 - y1, q), g, 0).multiply(B.matriz(o, 0, 0))); por(21, 1.3, 0, -.7); por(20.8, .06, 0, -1.37, avesso); por(.3, 1.1, 10.4, .5); por(.3, 1.1, -10.4, .5); por(.5, .9, 0, .4);
    for (let s = 12; s < q; s += 26) { const x = entre(a, c, s / q), z = entre(b, d, s / q), y = R.medido(x, z), t = entre(y0, y1, s / q) - 1.3; if (R.perto(R.CHEGADA, x, z)[0] < 9) continue; for (const o of [-6.5, 6.5]) duro.por(x + o * Math.cos(g), z - o * Math.sin(g), g, 2.6, 1.8), L.por(new THREE.BoxGeometry(2.6, Math.max(1, t - y + 1), 1.8), m.concreto, B.matriz(x, (t + y - 1) / 2, z, 0, g, 0).multiply(B.matriz(o, 0, 0))); } }

  // ---------- bairro e construções ----------
  bairro({ cena, L, duro, prontos, ...clima }); const obras = construir({ cena, L, m, duro, neve, noite }), no = (x, z, g) => { const y = chao(x, z); return { ...emL(L, x, y, z, g), x, y, z, g }; };
  const cumeeira = (n, a, b, c, w, d, h, mt) => { const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)]); n.por(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(a, b, c - d / 2), mt); };
  // muros de pedra que seguram o morro cortado atrás do palco e ao lado do salão
  const muro = (pts, h, e, mt) => { for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i], q = Math.hypot(c - a, d - b), n = Math.max(1, Math.round(q / 2)); for (let k = 0; k < n; k++) { const x = entre(a, c, (k + .5) / n), z = entre(b, d, (k + .5) / n), g = Math.atan2(c - a, d - b), y = chao(x, z); duro.por(x, z, g, e, q / n); L.por(new THREE.BoxGeometry(e, h + .5, q / n + .04), mt, B.matriz(x, y + h / 2 - .25, z, 0, g, 0)); } } };
  muro([R.sant(14.6, -76.4), R.sant(14.6, -88.6), R.sant(11.4, -89.2)], 2.2, .5, m.pedraE); muro([R.sant(9.6, -95.6), R.sant(9.6, -107)], 2.2, .5, m.pedraE); muro([[-42.6, -54.4], R.sant(7.8, -75.8)], .9, .7, m.pedraE);
  tapete(R.POLIGONOS.largo, m.lajota, .07, 6); // a praça do pagode
  // ---------- o estacionamento: brita, mureta do canteiro, dois barracões, um carro e grade ----------
  tapete(R.POLIGONOS.patio, m.brita, .012);
  faixa(L, m.pedra, [R.sant(2.4, -88.2), R.sant(2.4, -70)], 1.7, (x, z) => R.medido(x, z) + .1, {});
  muro(R.POLIGONOS.canteiro, .5, .4, m.pedraE);
  // dois barracões: tábua escura e telhado de chapa, com porta de correr
  const barracao = (x, z, g, w, d, h) => { const n = no(x, z, g); duro.por(x, z, g, w, d); n.bloco(0, -1.6, 0, w + .1, 1.7, d + .1, m.concreto); n.bloco(0, .1, 0, w, h - .1, d, m.madeira); for (let i = 0; i <= Math.round(d / .9); i++) n.bloco(w / 2 + .02, .1, (i / Math.round(d / .9) - .5) * d, .05, h - .1, .07, m.escuro); n.bloco(w / 2 + .05, .12, .4, .05, h - .45, d * .42, m.chapa); n.bloco(w / 2 + .1, h - .32, .1, .07, .08, d * .9, m.escuro); n.bloco(w / 2 + .09, .9, .4 + d * .17, .05, .3, .05, m.escuro); cumeeira(n, 0, h, 0, w, d, .8, m.madeira); for (const s of [-1, 1]) n.por(new THREE.BoxGeometry(Math.hypot(w / 2 + .45, .95), .06, d + .9), m.chapa, B.matriz(s * (w / 4 + .16), h + .43, 0, 0, 0, -s * Math.atan2(.8, w / 2))); }; barracao(-35, -16, .5, 4.6, 5.6, 2.4); barracao(-37.6, -27, .3, 3.4, 5, 2.3);
  prontos.por("kei-van", [[-29.6, chao(-29.6, -13.6), -13.6, .75]]); duro.por(-29.6, -13.6, .75, 1.7, 3.6);
  { const [a, b] = [R.sant(-4.6, -63.4), R.sant(5.6, -63.4)], n = 26; for (let i = 0; i < n; i++) { const x = entre(a[0], b[0], (i + .5) / n), z = entre(a[1], b[1], (i + .5) / n), y = R.medido(x, z) + .02; const P = emL(L, x, y, z, R.GIRO); for (let k = 0; k < 9; k++) P.bloco(0, 0, (k - 4) * .035, Math.hypot(b[0] - a[0], b[1] - a[1]) / n - .02, .02, .012, m.ferro, { sombra: false }); P.bloco(0, -.03, 0, Math.hypot(b[0] - a[0], b[1] - a[1]) / n, .035, .4, m.preto, { sombra: false }); } } // a grelha do ralo que atravessa o pátio
  const grade = (pts, h, mt, dura = true) => { for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i], q = Math.hypot(c - a, d - b), n = Math.ceil(q / 1.8), g = Math.atan2(c - a, d - b); let u = null; if (dura) duro.por((a + c) / 2, (b + d) / 2, g, .12, q); for (let k = 0; k <= n; k++) { const x = entre(a, c, k / n), z = entre(b, d, k / n), y = chao(x, z); L.bloco(x, y, z, .06, h, .06, mt); if (u) for (const f of [.45, .95]) L.barra([u[0], u[1] + h * f, u[2]], [x, y + h * f, z], .028, mt, { lados: 4 }); u = [x, y, z]; } } };
  // cerca de estacas escuras com a ponta clara, a do alto do morro
  const estacas = (pts, h, fixo = null) => { for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i], q = Math.hypot(c - a, d - b), n = Math.ceil(q / .2), g = Math.atan2(c - a, d - b); duro.por((a + c) / 2, (b + d) / 2, g, .14, q); let u = null; for (let k = 0; k <= n; k++) { const x = entre(a, c, k / n), z = entre(b, d, k / n), y = fixo ?? chao(x, z), p = k % 9 === 0; L.cilindro(x, y - .12, z, p ? .055 : .032, p ? .055 : .032, h + (p ? .16 : .1), m.pilar, { lados: 7 }); L.cilindro(x, y + h + (p ? .04 : -.02), z, p ? .05 : .028, p ? .05 : .028, .012, m.corte, { lados: 7, sombra: false }); if (k % 9 === 0 || k === n) { if (u) for (const f of [.14, .82]) L.barra([u[0], u[1] + h * f, u[2]], [x, y + h * f, z], .026, m.pilar, { lados: 4 }); u = [x, y, z]; } } } };
  grade([[-18.4, 2], [-10, 2.2], [-3, -2.2]], 1.1, m.aco); grade([[-28.4, -5.4], [-33, -10.6]], 1.1, m.aco); grade([[-39.6, -30.4], [-42.2, -40.6]], 1.3, m.verde); // verde: entre o estacionamento e a ladeira
  { const l = [[-48.2, -40.6], [-46.8, -33], [-44.4, -18], [-42.9, -2], [-41.4, 9]]; grade(l, .75, m.aco); } // guarda-corpo da ladeira
  // mirante: o piso de madeira e o guarda-corpo, 8 m acima do largo do pagode
  const lanternaAlta = (x, z) => obras.lanternaVermelha(x, z, Math.round(x * 3) % 2 * .1);
  // mirante: tablado de tábuas à esquerda, terra batida com grade preta à direita, como nas fotos
  { const { x0, x1, z0, z1, y } = R.MIRANTE, meio = 2.6, n = Math.round((z1 - z0) / .15); for (let i = 0; i < n; i++) for (const [a, b] of [[x0, -8.4], [-8.4, meio]]) L.bloco((a + b) / 2, y - .05 - (i % 3) * .002, z0 + (i + .5) * (z1 - z0) / n, b - a - .008, .05, (z1 - z0) / n - .011, m.deck);
    L.bloco((x0 + meio) / 2, y - .32, (z0 + z1) / 2, meio - x0 - .1, .26, z1 - z0 - .1, m.escuro); L.bloco((x0 + meio) / 2, y - .34, z1 - .04, meio - x0, .3, .08, m.deck); for (let x = x0 + .4; x < meio; x += 2.6) L.bloco(x, y - 3, z1 - .2, .18, 2.7, .18, m.aco);
    L.bloco((x1 + meio) / 2, y - .9, (z0 + z1) / 2, x1 - meio, .88, z1 - z0, m.terra); L.bloco((x1 + meio) / 2, y - .9, z1 - .1, x1 - meio, .92, .22, m.concreto); for (const x of [6.4, 9.6]) L.bloco(x, y - .04, (z0 + z1) / 2 - 1.2, .16, .07, 3.6, m.madeira);
    const guarda = (a, b) => { const c = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(c / 1.5)); duro.por((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(b[0] - a[0], b[1] - a[1]), .12, c); for (let i = 0; i <= k; i++) L.bloco(entre(a[0], b[0], i / k), y, entre(a[1], b[1], i / k), .05, 1.05, .05, m.aco); for (const h of [.2, .36, .52, .68, .84]) L.barra([a[0], y + h, a[1]], [b[0], y + h, b[1]], .006, m.aco, { lados: 5, sombra: false }); L.por(new THREE.BoxGeometry(c + .05, .045, .13), m.claraMad, B.matriz((a[0] + b[0]) / 2, y + 1.07, (a[1] + b[1]) / 2, 0, Math.atan2(a[1] - b[1], b[0] - a[0]), 0)); };
    guarda([x0, z0 + 3], [x0, z1]); guarda([x0, z1], [meio, z1]); estacas([[meio, z1], [x1, z1], [x1, -234]], 1.1, y); }
  // dois muros de pedra seguram o mirante; entre eles corre um caminho com grade escura
  for (const [a, b, z, base, topo] of [[-22, 6.6, -225.2, 66, 69.1], [-20, 13, -231.2, 70, 74.4]]) for (let x = a; x < b - .1; x += (b - a) / 12) { const w = (b - a) / 12; duro.por(x + w / 2, z, 0, w, .5); L.bloco(x + w / 2, base - .5, z, w + .02, topo - base + .5, .5, m.pedraE); }
  estacas([[-22, -225.7], [6.6, -225.7], [11.2, -222.6]], 1.05); estacas([[17, -227.4], [20, -230], [23, -231.8], [27.6, -235.8]], 1.05); grade([[-2, -168.6], [-2, -175.6]], 1.05, m.aco); grade([[4, -178.5], [4, -190], [4.2, -198.6]], 1.1, m.aco);
  const sebes = [];
  // ---------- beiras: muro de pedra onde o morro foi cortado, meio-fio, lanternas vermelhas, sebes e guarda-corpo nas curvas ----------
  { const curvas = [[-29, -83.5], [-46.4, -121.4], [-53, -239.4]], ocupado = (x, z) => R.livre(x, z, -.15) || R.perto(R.CHEGADA, x, z)[0] < 3.4;
    // altura do muro em cada pedaço: segue o corte do morro, sem dentes, e não existe em pedaços soltos
    const alturas = (c, o, N, P) => { const cru = Array.from({ length: N }, (_, i) => { const s = (i + .5) * P, [x, z, , dx, dz] = R.em(c, s), k = c.larg + 2.6; const a = x - dz * o * k, b = z + dx * o * k; return R.perto(c, a, b)[0] < k - .3 ? -.5 : R.bruto(a, b) - c.altura(s); /* entre duas pistas fica o canteiro, sem muro */ }), h = cru.map((_, i) => { let a = 0, q = 0; for (let k = -4; k <= 4; k++) if (cru[i + k] != null) { a += Math.max(-.5, cru[i + k]); q++; } return a / q; }).map(v => v > .7 ? Math.min(2.3, v * .8 + .3) : 0); for (let i = 0; i < N;) { let j = i; while (j < N && (h[j] > 0) === (h[i] > 0)) j++; if (h[i] > 0 && j - i < 5) h.fill(0, i, j); i = j; } return h; };
    for (const c of CAMINHOS) { const rua = c.piso === "asfalto", P = 1.5, N = Math.floor(c.total / P); for (const o of [-1, 1]) { const muros = alturas(c, o, N, P); let u = null, corre = 0; for (let i = 0; i < N; i++) { const s = (i + .5) * P, [x, z, g, dx, dz] = R.em(c, s), em = (k) => [x - dz * o * k, z + dx * o * k], y = c.altura(s), [ax, az] = em(c.larg + .14), v = Math.atan2(c.altura(s - .7) - c.altura(s + .7), 1.4); if (c === R.VIA && s > c.total - 6 || ocupado(...em(c.larg + .5))) { u = null; continue; }
      const [bx, bz] = em(c.larg + 2.6), corte = R.bruto(bx, bz) - y, [wx, wz] = em(c.larg + .5);
      if (c.piso !== "terra") L.por(new THREE.BoxGeometry(.2, .3, P + .12), m.pedra, B.matriz(ax, y, az, v, g, 0));
      if (rua && muros[i]) { const h = muros[i]; duro.por(wx, wz, g, .45, P); L.por(new THREE.BoxGeometry(.45, h + .6, P + .14), m.pedraE, B.matriz(wx, y + h / 2 - .3, wz, v, g, 0)); u = null; continue; }
      corre += P; if (rua && corte < -.3 && corre > 12) { corre = 0; const [lx, lz] = em(c.larg + .7); lanternaAlta(lx, lz); }
      if (rua && curvas.some(([a, b]) => Math.hypot(a - x, b - z) < 9) && corte < .2) { const [rx, rz] = em(c.larg + .35), y1 = y; duro.por(rx, rz, g, .12, P); L.bloco(rx, y1, rz, .06, 1.05, .06, m.aco); if (u) for (const f of [.4, .72, 1]) L.barra([u[0], u[1] + f, u[2]], [rx, y1 + f, rz], .026, m.aco, { lados: 4 }); u = [rx, y1, rz]; } else u = null; } } }
    for (const [i, zs] of [[0, [-32.5, -34.75, -37]], [1, [-69.4, -72.2, -75]], [2, [-113.7, -115.8, -117.9]]]) for (const z of zs) { const y = R.CRUZA[i][5]; duro.por(-1.95, z, 0, .1, .8); for (const a of [-.4, .4]) L.bloco(-1.95, y, z + a, .06, .75, .06, m.aco); for (const h of [.35, .75]) L.barra([-1.95, y + h, z - .4], [-1.95, y + h, z + .4], .03, m.aco, { lados: 5 }); }
    for (let z = -181; z > -198; z -= 1.5) { const y = chao(3.3, z); duro.por(3.45, z, 0, .6, 1.5); sebes.push([3.45, y - .1, z, .7, .75, 1.52, 0]); } for (const z of [-183, -190.5, -197.6]) lanternaAlta(3.5, z);
    { const c = R.TRILHAS[5]; for (let s = 4; s < c.total - 3; s += 1.4) { const [x, z, g, dx, dz] = R.em(c, s), [a, b] = [x - dz * 1.75, z + dx * 1.75], [q, r] = [x + dz * 1.75, z - dx * 1.75]; for (const [h, k] of [[a, b], [q, r]]) if (!R.livre(h, k, -.3)) { duro.por(h, k, g, .7, 1.4); sebes.push([h, c.altura(s) - .1, k, .75, .7, 1.45, g]); } } } }
  // onde o mapa acaba há um motivo: obra no canal, portão e cancela
  const fecha = (x, z, g, w) => { const n = no(x, z, g); duro.por(x, z, g, w, .2); for (const a of [-w / 2, 0, w / 2]) n.bloco(a, 0, 0, .1, 1.1, .1, m.preto); n.bloco(0, .55, 0, w, .35, .06, m.aviso); }; fecha(-17, 105.4, 1.35, 5); fecha(3.4, 113.6, -.95, 4.8); fecha(50.4, 175.4, .73, 4.6);
  // lanterna vermelha que marca a entrada (ponto exato a confirmar) e lanternas do caminho
  obras.lanternaVermelha(-16.8, 100.2, -.7); obras.lanternaVermelha(-18.2, 53.8, .2); for (const [x, z] of [[-15.5, 40], [-20.6, 34], [-17.4, 20.6], [-24, 20.2], [-21.8, 8.6], [-27.4, 3], [-20, -9.6]]) obras.lanternaLaranja(x, z, .2); for (const q of [.4, 6, 12]) { const [x, z, g, dx, dz] = R.em(R.DA_FONTE.l, 16.5 - q); obras.lanternaLaranja(x - dz * 1.5, z + dx * 1.5, g); }

  // ---------- árvores: cada copa medida, com a altura dela ----------
  const noSantuario = (x, z) => { const a = x * Math.cos(R.GIRO) - z * Math.sin(R.GIRO), b = x * Math.sin(R.GIRO) + z * Math.cos(R.GIRO); return [[-3.2, 9.6, -107, -87], [6, 14.6, -95, -76], [-11, -5.6, -91, -81], [-8.6, -3.8, -72.4, -65.4]].some(([p, q, r, s]) => a > p && a < q && b > r && b < s); };
  const bruto = Uint8Array.from(atob(ARVORES), c => c.charCodeAt(0)), av = new Uint16Array(bruto.buffer), copas = [], estorva = (x, z) => R.livre(x, z, -.5) || noSantuario(x, z) || Math.hypot(x - 26, z + 217.4) < 5.4 || Math.hypot(x + 35, z + 16) < 4 || Math.hypot(x + 37.6, z + 27) < 3.4 || CAMINHOS.some(c => R.perto(c, x, z)[0] < c.larg + .8) || Math.hypot(x - 4.3, z + 249.6) < 3 || x > -22 && x < 13 && z > -232 && z < -224.6 || Math.hypot(x + 20.2, z - 16.4) < 6 || R.perto(R.CHEGADA, x, z)[0] < 3.2;
  for (let i = 0; i < av.length; i += 3) { let x = av[i] / 2 - 232, z = av[i + 1] / 2 - 332; const h = (av[i + 2] >> 1) / 4, t = av[i + 2] & 1; if (estorva(x, z)) { let ok = false; for (let a = 0; a < 12 && !ok; a++) for (const d of [1.5, 2.5, 3.5]) { const u = x + Math.cos(a / 12 * 6.283) * d, v = z + Math.sin(a / 12 * 6.283) * d; if (!estorva(u, v)) { x = u; z = v; ok = true; break; } } if (!ok) continue; } // a copa medida pode estar sobre o caminho; o tronco, não
    copas.push([x, z, h, t]); duro.por(x, z, 0, h * .03, h * .03); }
  // Quem é quem: as altas de folha fina são cedros e pinheiros; na encosta aberta e junto da escadaria, cerejeiras; no resto, mata mista.
  const naFesta = neve ? "neve" : sakura ? "sakura" : momiji ? "momiji" : [i => i % 3 ? "verde" : "broto", null, null, null][est] || ["", "verde", "seca", null][est], mista = neve ? "neve" : ["verde", "verde", null, null][est], agulha = neve ? "neve" : "pinho", arvores = copas.map(([x, z, h0, t], i) => {
    const y = R.medido(x, z), q = (i * .618) % 1, encosta = z < -52 && z > -258 && x > -26 && x < 92; if (!t) { const p = q < .09 && [R.CHEGADA, R.PRIMEIRA.l, R.GRANDE.l, R.VIA, R.RAMPA].every(l => R.perto(l, x, z)[0] > 7); return { x, y, z, h: Math.max(6, h0 * .95), forma: p ? "pinho" : "cedro", folha: agulha }; }
    if (h0 < 10.5 && (encosta || q < .12)) return { x, y, z, h: Math.min(8, Math.max(4.2, h0)), forma: momiji && q < .45 ? "bordo" : "sakura", folha: typeof naFesta === "function" ? naFesta(i) : naFesta };
    return { x, y, z, h: Math.min(17, Math.max(5, h0)), forma: "alta", folha: neve ? (q < .5 ? "neve" : null) : est === 2 ? (q < .4 ? "momiji" : "seca") : est === 3 && q < .16 ? "pinho" : mista };
  }), nArv = arvores.length; mata = plantar({ cena, arvores, luzPropria: neve ? 0 : noite ? .015 : sakura ? .14 : .07 });
  { const capins = [], moitas = [], pedras = [], beira = [], linhas = [...CAMINHOS.map(c => [c, c.larg]), ...R.ESCADAS.map(e => [e.l, e.meia]), [R.CHEGADA, 2.6]], ok = (x, z) => !R.livre(x, z, -.35) && !duro.em(x, z, .1) && R.perto(R.CHEGADA, x, z)[0] > 2.7;
    for (const [l, w] of linhas) for (let s = .3; s < l.total; s += .3) for (const o of [-1, 1]) { const [x, z, , dx, dz] = R.em(l, s), em = (k) => [x - dz * o * k, z + dx * o * k], k = w + .35 + Math.pow(acaso(), 1.6) * 2.6, p = em(k); if (ok(...p)) { capins.push(p); const q = acaso(); if (q < .014) { const e = em(w + rnd(1, 2.6)); if (ok(...e)) moitas.push([e[0], chao(...e), e[1], rnd(.35, .75)]); } else if (q < .03) { const e = em(w + rnd(.8, 2.4)); if (ok(...e)) pedras.push([e[0], chao(...e), e[1], rnd(.15, .5)]); } } if (acaso() < .55 && l !== R.CHEGADA) { const b = em(w - Math.pow(acaso(), 2) * w * .9); beira.push(b); } }
    // o talude ao lado do palco e do piso de pedra é de rochas soltas, com arbustos entre elas
    for (let b = -88; b < -62; b += rnd(.7, 1.3)) { const [x, z] = R.sant(b < -75 ? 13.6 + rnd(-.4, .6) : 7.7 + rnd(0, .8), b); if (ok(x, z)) pedras.push([x, chao(x, z), z, rnd(.45, .95)]); }
    rasteira({ cena, L, m, neve, est, momiji, sakura, noite, sebes, moitas, pedras, capins });
    // o que o vento junta nas beiras: folha seca ou pétala
    if (!neve && beira.length) { const cores = sakura ? [0xffe3ec, 0xf9cfdc, 0xffffff] : est === 1 ? [0x6d7a3a, 0x8a7a45] : momiji ? [0xc23a1c, 0xd9622a, 0xa8351f, 0xd9a03c] : [0x9a6a3c, 0x7d5230, 0xb5844c, 0x6a4a30], quadro = new Map(); for (const p of beira) { const k = Math.floor(p[0] / 40) + "," + Math.floor(p[1] / 40); if (!quadro.has(k)) quadro.set(k, []); quadro.get(k).push(p); } const f = new THREE.CircleGeometry(.045, 5).scale(1, 1, .6).rotateX(-Math.PI / 2), mf = new THREE.MeshStandardMaterial({ roughness: .9, side: THREE.DoubleSide }), G = est === 1 ? 1 : 3;
      for (const l of quadro.values()) { const o = new THREE.InstancedMesh(f, mf, l.length * G); let i = 0; for (const [x, z] of l) for (let q = 0; q < G; q++) { const a = x + rnd(-.3, .3), b = z + rnd(-.3, .3); o.setMatrixAt(i, B.matriz(a, chao(a, b) + .055, b, rnd(-.25, .25), rnd(0, 6), rnd(-.25, .25), rnd(.7, 1.5))); o.setColorAt(i++, cor.set(cores[acaso() * cores.length | 0])); } o.receiveShadow = true; o.computeBoundingSphere(); cena.add(o); } } }

  // ---------- longe: a mata do morro, a cidade até o pé do Fuji, as serras e o Fuji ----------
  const fora = (x, z) => x < -236 || x > 236 || z < -336 || z > 216;
  B.mata(cena, Array.from({ length: 900 }, () => { const x = rnd(-560, 700), z = rnd(-700, 60); return [x, R.alem(x, z) + 2, z, rnd(5, 10)]; }).filter(([x, y, z]) => fora(x, z) && y > -6), neve ? ["#e6edf4", "#d5dfe8"] : momiji ? ["#a86a38", "#8a4a2c", "#5d6135", "#c07a3a"] : est === 3 ? ["#5b5a44", "#4a5440", "#3f5038"] : est === 2 ? ["#8f7a3f", "#5d6b3a", "#a3803f"] : ["#4d6b45", "#5f7f52", "#3d5a3f"], 63);
  const onde = (z0, z1, w) => (r) => { const z = z0 + r() * (z1 - z0), x = (r() - .5) * w, y = R.alem(x, z); return !fora(x, z) || y > 4 && z < 200 || (x % 34 + 34) % 34 < 5 || (z % 46 + 46) % 46 < 5 ? null : [x, y, z]; }; casinhas(cena, 1500, onde(-200, 700, 1100), { noite, neve, semente: 64 }); casinhas(cena, 2200, onde(700, 1500, 1700), { noite, neve, semente: 65 });
  serras(cena, ceu, [{ raio: 2150, alt: 330, cor: neve ? 0xb9c8da : 0x5b7a86, ar: .5, falha: (a) => .12 + .88 * THREE.MathUtils.smoothstep(-Math.sin(a), -.35, .2) }], { base: -30 });
  // Fuji: rumo 203 graus e 9,7 graus acima do horizonte, como do lugar de verdade (17 km)
  const FUJI = [154, 1793]; if (!ceu.fechado) B.fuji(cena, ...FUJI, 345, { hora: ano ? "tarde" : sit.hora, estacao: est, base: 0 });
  const vida = viver({ cena, L, m, duro, prontos, obras, sit, ceu, chao, no, clima, rnd, acaso, chuva, FUJI, arvores }); acender = vida.acender;
  L.fechar();
  // Aonde se pode ir a partir de onde se está: o terreno decide. Param o passo só o que se vê: parede, tronco, corrimão, barranco e muro.
  function passa(x, z, u, v) {
    if (u < -225 || u > 225 || v < -325 || v > 205 || duro.em(u, v) && !duro.em(x, z)) return false;
    for (const e of R.ESCADAS) { const [a, s] = R.perto(e.l, x, z), [b, q] = R.perto(e.l, u, v), k = e.meia - .25; if ((a < k) !== (b < k) && s > .3 && q > .3 && q < e.fim) { const [px, pz, , dx, dz] = R.em(e.l, q); if (R.temCorrimao(e, q, (u - px) * -dz + (v - pz) * dx > 0 ? 1 : -1)) return false; } }
    { const [a, s] = R.perto(R.CHEGADA, x, z), [b] = R.perto(R.CHEGADA, u, v); if (s > R.ponte.de - 3 && s < R.ponte.ate + 3 && (a < 2.15) !== (b < 2.15)) return false; }
    const n = Math.hypot(u - x, v - z) || 1, k = .32 / n, h = chao(u + (u - x) * k, v + (v - z) * k) - chao(x, z); return h < .45 && h > -.6;
  }

  const [ix, iz] = R.em(R.CHEGADA, 1.6);
  return { pronto: Promise.all([pronto, obras.entra(), prontos.pronto(), prontas()]), ceu, ev: ceu.ev, inicio: { x: ix, z: iz, giro: .73 }, saida: [ix, chao(ix, iz), iz], mirantes: { Pagode: [2, -233], "Portões vermelhos": [-19.2, 31.5] }, encontros: { "Portões vermelhos": { x: -22.6, z: 57.4, giro: -.6 }, Pagode: { x: .6, z: -190, giro: 0 } }, espelhos: [], chao, livre: (x, z, r) => R.livre(x, z, r) && !duro.em(x, z), passa, ...vida, nArv, solido: duro.em,
    alcancar: [["Passagem sob o viaduto", 24.4, 146.6], ["Ponte", -4, 113.5], ["Pé da primeira escadaria", -16, 51.8], ["Grande portão", -21, 13], ["Food truck", -26, -25], ["Estacionamento", -28, -18], ["Rua em S, junto ao santuário", -30, -48.8], ["Fonte", ...R.sant(-3, -69)], ["Salão", ...R.sant(2.4, -84)], ["Pé da grande escadaria", 0, -9.6], ["Rua em zigue-zague", -47, -120.8], ["Praça do pagode", -10, -200], ["Mirante", -10, -234], ["Banheiros", 21, -213.8], ["Estátua", 8, -247.2], ["Trilha das cerejeiras", 65, -198.5]] };
}
