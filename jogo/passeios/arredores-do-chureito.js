// O que há em volta dos caminhos do Chureito, pelas fotos do lugar: bancos e sebe na beira do pátio, o cedro sagrado, o abrigo de madeira,
// os arcos de cano nos patamares, lanternas vermelhas, e no alto o terraço de terra com azaleias e o largo do pagode com os canteiros.
//   arredores({ ... })  roda antes das árvores; devolve { extras }: as árvores que as fotos mostram e o laser não separou
import * as THREE from "three";
import * as B from "./base.js";
import * as R from "./relevo-do-chureito.js";

const { PI } = Math, Q = PI / 2;
export function arredores({ cena, L, m, duro, obras, no, neve, est, rnd, sebes, moitas, pedras }) {
  const { chao, naBeira } = R, extras = [], azul = B.mat(0x4d8fa6, .6), tabua = B.mat(0x8a5c34, .8), escrita = (t, w, h, fundo, cor, px) => new THREE.MeshStandardMaterial({ map: B.textura(B.tela(w, h, (g) => { g.fillStyle = fundo; g.fillRect(0, 0, w, h); g.fillStyle = cor; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `700 ${px}px ${B.MINCHO}`; [...t].forEach((c, i) => g.fillText(c, w / 2, h * (i + .6) / t.length * .97)); })), roughness: .9 });
  const banco = (x, z, g, mt = m.deck, costas = true) => { const P = no(x, z, g); duro.por(x, z, g, 1.75, .6); for (const s of [-.68, .68]) { P.barra([s, -.05, .2], [s, .42, .2], .022, m.ferro); P.barra([s, -.05, -.2], [s, .86, -.3], .022, m.ferro); P.barra([s, .42, .22], [s, .42, -.24], .02, m.ferro); P.barra([s, .6, .2], [s, .6, -.27], .016, m.ferro); P.barra([s, .42, .2], [s, .6, .2], .014, m.ferro); } for (let i = 0; i < 4; i++) P.bloco(0, .43, .19 - i * .125, 1.65, .035, .105, mt); if (costas) for (let i = 0; i < 3; i++) P.bloco(0, .55 + i * .125, -.255 - i * .02, 1.65, .1, .03, mt); return P; };
  const arco = (x, z, g, w = 1.1, h = .72) => { const P = no(x, z, g), c = new THREE.CatmullRomCurve3([[-w / 2, -.15], [-w / 2, h * .7], [-w / 2 + .1, h * .96], [-w / 2 + .25, h], [w / 2 - .25, h], [w / 2 - .1, h * .96], [w / 2, h * .7], [w / 2, -.15]].map(([a, b]) => new THREE.Vector3(a, b, 0)), false, "catmullrom", .1); P.por(new THREE.TubeGeometry(c, 28, .032, 8), m.aco); duro.por(x, z, g, w + .06, .1); };
  const cone = (x, z) => { const P = no(x, z, rnd(0, 3)), v = B.mat(0xd8321e, .6); P.bloco(0, 0, 0, .36, .03, .36, v); P.cilindro(0, .03, 0, .028, .14, .66, v, { lados: 14 }); P.cilindro(0, .36, 0, .072, .093, .13, m.papel, { lados: 14 }); duro.por(x, z, 0, .3, .3); };
  const pedra = (x, z, e) => pedras.push([x, chao(x, z), z, e]), moita = (x, z, e) => moitas.push([x, chao(x, z), z, e]);

  // ---------- pátio: bancos virados para o Fuji, sebe baixa e cerejeiras velhas ----------
  for (const [x, z, mt] of [[-15, 0, azul], [-13.1, .6, tabua], [-8.4, .6, m.escuro]]) { const [a, b, g] = naBeira(x, z, -.62); banco(a, b, g + PI, mt); }
  { let u = null; for (let x = -17.2; x < -3.4; x += .85) { const [a, b, g] = naBeira(x, x > -10 ? 1 - (x + 10) * .39 : -.9 + (x + 17.5) * .25, .75); if (u && Math.hypot(a - u[0], b - u[1]) < .5) continue; sebes.push([a, chao(a, b), b, .95, .62, .6, g]); u = [a, b]; } }
  extras.push([-16.6, 2.4, 7, "sakura"], [-1.8, 1.2, 6.4, "sakura"], [-26, 1.2, 7, "sakura"]);
  // o cedro sagrado, com a corda e o pilar 子育て神木 (sem cerca), ao lado do galpão branco
  { const [x, z] = [-36.4, -27.2]; extras.push([x, z, 27, "cedro"]); const P = no(x, z, 1.87); P.por(new THREE.TorusGeometry(.62, .055, 8, 30).rotateX(Q), m.palha, B.matriz(0, 1.5, 0)); for (let i = 0; i < 6; i++) { const a = i * 1.047; P.por(new THREE.PlaneGeometry(.12, .34), m.papelDuplo || Object.assign(m.papel.clone(), { side: THREE.DoubleSide }), B.matriz(Math.sin(a) * .68, 1.3, Math.cos(a) * .68, 0, a, 0)); }
    const [a, b] = [x + 1.25, z + .55], T = no(a, b, 1.6); duro.por(a, b, 1.6, .3, .3); T.bloco(0, -.2, 0, .27, 2.35, .16, m.escuro); T.por(new THREE.PlaneGeometry(.24, 1.7), escrita("子育て神木", 96, 680, "#2f2722", "#f1ead8", 92), B.matriz(0, 1.2, .083), { sombra: false });
    for (let i = 0; i < 30; i++) T.por(new THREE.CylinderGeometry(.06, .065, .5, 9).rotateX(Q), i % 3 ? m.madeira : m.tora, B.matriz(-1.6 + (i % 10) * .125 + (i / 10 | 0) * .06, .06 + (i / 10 | 0) * .11, .7, 0, rnd(-.1, .1), 0)); }
  for (const [x, z] of [[-31.6, -11.2], [-33, -24.6]]) cone(x, z);
  // abrigo de tábuas e quadro de madeira, à esquerda do santuário pequeno
  { const [x, z, g] = naBeira(-8.8, -12.2, -.95), P = no(x, z, g); duro.por(x, z, g, 1.9, 1.4); P.bloco(0, -.1, 0, 1.9, .2, 1.4, m.concreto); P.bloco(0, .1, -.1, 1.7, 1.75, 1.1, m.madeira); for (let i = 0; i < 9; i++) P.bloco(-.8 + i * .2, .1, .46, .03, 1.75, .02, m.escuro); P.bloco(0, .75, .47, 1.1, .7, .03, m.claraMad); P.por(new THREE.BoxGeometry(2.2, .05, 1.75), m.chapa, B.matriz(0, 1.98, .02, .12, 0, 0));
    const [a, b, k] = naBeira(-11.8, -14.6, -.5), T = no(a, b, k); duro.por(a, b, k, 1.9, .25); for (const s of [-.85, .85]) T.bloco(s, -.2, 0, .1, 1.45, .1, m.escuro); for (let i = 0; i < 12; i++) T.bloco(-.8 + i * .145, .55, 0, .125, .62, .03, m.claraMad); }
  for (const [x, z, e] of [[-7.1, -11.4, .5], [-7.5, -13.6, .62], [-2.4, -14.6, .5], [2.7, -8.2, .42], [3.1, -9.6, .55], [-6.8, -15.1, .7]]) pedra(x, z, e); for (const [x, z, e] of [[-8.4, -15.2, .8], [-6, -16, .7], [3.4, -7.4, .7], [3.3, -11.2, .8]]) moita(x, z, e);

  // ---------- escadaria: arcos de cano onde a rua encosta no patamar, arbustos e lanternas ----------
  for (const [x, z] of [[-4.85, -32.7], [-4.85, -36.6], [-6.4, -69.4], [-6.4, -74.6], [-6.2, -113.7]]) arco(x, z, Q);
  for (const [z, d] of [[-30.2, 3], [-39.4, 3], [-67.2, 5], [-77.2, 5], [-112.4, 3.4], [-119, 3.4]]) for (let i = 0; i < 3; i++) moita(d + rnd(0, 1.4), z + rnd(-.9, .9), rnd(.55, .9));
  for (const [e, s, o] of [[R.PRIMEIRA, R.PRIMEIRA.fim, -1], [R.PRIMEIRA, R.PRIMEIRA.fim, 1], [R.DO_PORTAO, R.DO_PORTAO.fim, 1], [R.DO_PORTAO, R.DO_PORTAO.fim, -1]]) { const [x, z, , dx, dz] = R.em(e.l, s - .2), k = e.meia + .85; obras.lanternaLaranja(x - dz * o * k, z + dx * o * k); }
  const via = R.VIA; for (let s = 9, i = 0; s < via.total - 6; s += 21, i++) { const [x, z, g, dx, dz] = R.em(via, s), o = i % 2 ? 1 : -1, k = via.larg + .75, a = x - dz * o * k, b = z + dx * o * k; if (PISOfolga(a, b) > .4 && !duro.em(a, b, .3) && Math.abs(a) > 3) obras.lanternaVermelha(a, b, g); }

  // ---------- o terraço de terra no alto: bancos, azaleias, pedras e lanternas junto da cerca de toras ----------
  for (const [x, z] of [[-18.4, -177.6], [-22.6, -182], [-9.6, -178]]) { const [a, b, g] = naBeira(x, z, -.85); banco(a, b, g + PI, m.deck); }
  for (const [x, z] of [[-20.6, -178.6], [-23.6, -186], [-22.8, -190.4], [-4.2, -187]]) { const [a, b, g] = naBeira(x, z, -.5); obras.lanternaVermelha(a, b, g); }
  for (const s of [-1, 1]) { for (let i = 0; i < 9; i++) { const x = -9.1 + s * (3.7 + i * .95 + rnd(-.2, .2)), z = -193.4 - rnd(0, 1.6); if (PISOfolga(x, z) > .45) (i % 3 === 2 ? pedra(x, z, rnd(.45, .8)) : moita(x, z, rnd(.6, 1))); }
    for (let i = 0; i < 3; i++) { const x = -9.1 + s * 3.75, z = -193.7 - i * 1.15; if (PISOfolga(x, z) > .35) sebes.push([x, chao(x, z), z, .8, .75, 1.1, 0]); } }
  for (let i = 0; i < 12; i++) { const [a, b] = naBeira(-23 + i * 1.7, -193, .9); if (a < -13 || a > -5) moita(a, b, rnd(.5, .85)); }
  // corrimão no meio da escada larga
  { const e = R.DO_LARGO; let u = null; for (let i = 0; i <= 4; i++) { const s = .25 + i / 4 * (e.fim - .3), [x, z] = R.em(e.l, s), y = e.altura(s); L.cilindro(x, y - .1, z, .028, .028, 1.02, m.aco, { lados: 8 }); if (u) { for (const h of [.5, .92]) L.barra([u[0], u[1] + h, u[2]], [x, y + h, z], h > .6 ? .03 : .02, m.aco); duro.por((x + u[0]) / 2, (z + u[2]) / 2, Math.atan2(x - u[0], z - u[2]), .08, Math.hypot(x - u[0], z - u[2])); } u = [x, y, z]; } }
  extras.push([-25.6, -184, 7.4, "sakura"], [-15.6, -194.2, 5.8, "sakura"], [-3.4, -195.4, 5.6, "sakura"], [-27.6, -203, 7, "sakura"], [8.6, -203.6, 6.4, "sakura"], [-28.6, -214, 7, "sakura"]);

  // ---------- largo do pagode: canteiros com guia, bancos, lanternas ----------
  const canteiro = (x, z, g, w, d, h = .22) => { const P = no(x, z, g); duro.por(x, z, g, w, d); for (const s of [-1, 1]) { P.bloco(0, -.2, s * (d / 2 - .09), w, h + .2, .18, m.cordao); P.bloco(s * (w / 2 - .09), -.2, 0, .18, h + .2, d - .36, m.cordao); } P.bloco(0, -.2, 0, w - .36, h + .14, d - .36, m.terra); const n = Math.round(w / .85), k = Math.max(1, Math.round((d - .5) / .8)); for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = (i - (n - 1) / 2) * (w - .8) / n, c = (j - (k - 1) / 2) * (d - .7) / k, [u, v] = [x + a * Math.cos(g) + c * Math.sin(g), z - a * Math.sin(g) + c * Math.cos(g)]; moitas.push([u, chao(u, v) + h * .6, v, rnd(.44, .56)]); } return P; };
  canteiro(2.9, -219.6, .1, 5.4, 2, .24); canteiro(-22.6, -200.6, .5, 4.6, 1.9, .24);
  for (const [x, z, g] of [[-22, -203, .5 + PI], [2.6, -217.6, .1], [-2.6, -220.2, PI + 0]]) banco(x, z, g, m.deck);
  for (const [x, z] of [[-24.6, -207], [-25.2, -214], [-20.4, -197.6], [-4.4, -198.6], [5.4, -209.6], [6.2, -220.6]]) { const [a, b, g] = naBeira(x, z, -.5); if (!duro.em(a, b, .3)) obras.lanternaVermelha(a, b, g); }

  // ---------- as hortas do bairro e o mato dos terrenos vazios ----------
  const tufos = []; for (let k = 0; k < 11; k++) for (let i = 0; i < 95; i++) { const x = -37.5 + k * 1.05 + i * .035, z = 82 + i * .19; if (PISOfolga(x, z) > .9 && !duro.em(x, z, .4)) tufos.push([x, z]); }
  for (let i = 0; i < 5200; i++) { const x = rnd(-68, 28), z = rnd(-4, 142); if (PISOfolga(x, z) > .3 && !duro.em(x, z, .1) && Math.sin(x * .31) + Math.sin(z * .27 + x * .1) > -.5) tufos.push([x, z]); }
  for (let i = 0; i < 90; i++) { const x = rnd(-64, 24), z = rnd(4, 138); if (PISOfolga(x, z) > 1 && !duro.em(x, z, .8)) moita(x, z, rnd(.4, 1)); }
  return { extras, tufos };
}
const PISOfolga = (x, z) => R.folga(x, z);
