// O chão do Chureito visto de perto: pisos, meio-fio, muros de arrimo, cordões das escadas, guarda-corpos, ponte e córrego.
// Tudo nasce do contorno único de piso-continuo.js, então rua, guia, muro e terreno se encostam em toda a volta.
import * as THREE from "three";
import * as B from "./base.js";
import * as R from "./relevo-do-chureito.js";
import { faixa } from "./chegada.js";

const entre = THREE.MathUtils.lerp;
export function beiras({ cena, L, m, duro }) {
  const { PISO } = R, nome = (a) => PISO.regioes[a.r]?.nome || "", eh = (a, ...l) => l.includes(nome(a)), malha = (g, mt) => { const o = new THREE.Mesh(g, mt); o.castShadow = o.receiveShadow = true; g.computeBoundingSphere(); cena.add(o); return o; };
  PISO.pisos((g, k) => L.por(g, k === "face" ? m.pedraE : m[k], null, { sombra: false }));

  // ---------- meio-fio, cordão das escadas e muros ----------
  const partes = (l, n = 60) => { const r = []; for (let i = 0; i < l.length - 1; i += n) r.push(l.slice(i, i + n + 1)); return r; }, correr = (l, f, mt, me) => { for (const t of partes(l)) malha(PISO.correr(t, f, me), mt); };
  const pedra = (a) => eh(a, "patio", "terraco", "redondo", "praca", "bosque", "frente") || a.borda === "pedra";
  for (const l of PISO.trechos(a => a.borda === "guia" && !a.muro && !a.cais && !pedra(a))) correr(l, () => [[-.01, -.12], [0, .1], [.02, .12], [.15, .12], [.17, .1], [.17, -.4]], m.guia, 1.5);
  for (const l of PISO.trechos(a => a.borda === "guia" && !a.muro && !a.cais && pedra(a))) correr(l, () => [[-.01, -.12], [0, .13], [.03, .16], [.23, .16], [.26, .13], [.26, -.45]], m.cordao, 1.3);
  for (const l of PISO.trechos(a => a.borda === "pedra" && !a.muro)) correr(l, () => [[-.03, -1.1], [-.03, .13], [0, .16], [.25, .16], [.28, .13], [.28, -1.1]], m.cordao, 1.3);
  for (const l of PISO.trechos(a => a.muro > 0)) correr(l, (a) => { const h = Math.max(a.muro, .14); return [[-.01, -.2], [h * .07, h + .06], [h * .07 + .03, h + .1], [h * .07 + .4, h + .1], [h * .07 + .42, h + .04], [h * .07 + .42, h - .7]]; }, m.muro, 2.4);
  for (const l of PISO.trechos(a => a.cais)) correr(l, (a) => { const f = (a.pe ?? a.y - .6) - a.y - .7; return [[-.01, -.12], [0, .15], [.03, .18], [.27, .18], [.3, .15], [.36, f]]; }, m.concretoVelho, 2.6);

  // ---------- guarda-corpos: só onde o chão cai ao lado; o tipo é o do lugar ----------
  const vaos = (l, passo) => { const r = []; let s = l[0].s, q = 0; const p = [l[0]]; for (let i = 1; i < l.length; i++) { q += Math.hypot(l[i].x - l[i - 1].x, l[i].z - l[i - 1].z); if (q >= passo || i === l.length - 1) { p.push(l[i]); q = 0; } } return p; }, fora = (a, o) => [a.x + a.nx * o, a.y, a.z + a.nz * o];
  const guarda = (l, passo, o, h, poste, barras) => { let u = null; for (const a of vaos(l, passo)) { const p = fora(a, o); poste(p, Math.atan2(a.nx, a.nz)); if (u) { duro.por((p[0] + u[0]) / 2, (p[2] + u[2]) / 2, Math.atan2(p[0] - u[0], p[2] - u[2]), .12, Math.hypot(p[0] - u[0], p[2] - u[2])); barras(u, p); } u = p; } };
  const tubo = (mt) => (u, p) => { for (const f of [.45, .9]) L.barra([u[0], u[1] + f, u[2]], [p[0], p[1] + f, p[2]], .028, mt, { lados: 6 }); }, cano = (mt, h = .98) => (p) => L.cilindro(p[0], p[1] - .3, p[2], .03, .03, h + .3, mt, { lados: 6 });
  // aço nas ruas do morro; na beira do córrego, postes de concreto com canos enferrujados
  for (const l of PISO.trechos(a => a.borda === "guia" && !a.cais && !a.muro && a.queda > 1.05 && eh(a, "via", "alto", "rampa", "patamar0", "patamar1", "patamar2"), 8)) guarda(l, 2, .36, 1, cano(m.aco), tubo(m.aco));
  const deConcreto = (p, g) => { L.por(new THREE.BoxGeometry(.17, 1.05, .17), m.concretoVelho, B.matriz(p[0], p[1] + .42, p[2], 0, g, 0)); }, ferrugem = (u, p) => { for (const f of [.42, .8]) L.barra([u[0], u[1] + f, u[2]], [p[0], p[1] + f, p[2]], .035, m.ferrugem, { lados: 7 }); };
  for (const l of PISO.trechos(a => a.cais && !eh(a, "quintal", "quiosque", "nichoAlto"), 4)) guarda(l, 1.9, .14, 1, deConcreto, ferrugem);
  // toras escuras em volta do terraço redondo do alto
  const tora = (p) => { L.cilindro(p[0], p[1] - .3, p[2], .075, .08, 1.35, m.tora, { lados: 9 }); L.cilindro(p[0], p[1] + 1.05, p[2], .066, .066, .012, m.corte, { lados: 9, sombra: false }); };
  for (const l of PISO.trechos(a => a.borda === "guia" && !a.muro && a.queda > .8 && eh(a, "redondo"), 6)) guarda(l, 1.7, .5, 1, tora, (u, p) => { for (const f of [.42, .86]) L.barra([u[0], u[1] + f, u[2]], [p[0], p[1] + f, p[2]], .05, m.tora, { lados: 8 }); });

  // ao lado do último lance a rua já está mais alta que os degraus
  guarda([-168.8, -170.8, -172.8, -174.8, -176.8].map(z => ({ x: -2.05, z, y: PISO.piso(-2.4, z), nx: 0, nz: 0 })), .1, 0, 1, cano(m.aco), tubo(m.aco));

  // ---------- a ponte sobre o córrego: laje, vigas, postes de concreto e canos ----------
  { const { l, meia, altura } = R.ponte, n = 12; let u = [null, null]; for (let i = 0; i <= n; i++) { const s = i / n * l.total, [x, z, g, dx, dz] = R.em(l, s), y = altura(s); if (i < n) { const [a, b] = R.em(l, s + l.total / n / 2), y1 = altura(s + l.total / n), v = Math.atan2(y - y1, l.total / n), q = l.total / n + .03; L.por(new THREE.BoxGeometry(meia * 2 + .5, .42, q), m.concretoVelho, B.matriz(a, (y + y1) / 2 - .235, b, v, g, 0)); for (const o of [-1, 1]) L.por(new THREE.BoxGeometry(.3, .34, q), m.concretoVelho, B.matriz(a - dz * o * (meia + .12), (y + y1) / 2 + .02, b + dx * o * (meia + .12), v, g, 0)); }
      for (const o of [-1, 1]) { const p = [x - dz * o * (meia + .12), y, z + dx * o * (meia + .12)], k = (o + 1) / 2, ponta = i === 0 || i === n; if (i % 2 === 0) { L.por(new THREE.BoxGeometry(ponta ? .34 : .2, ponta ? 1.25 : 1.02, ponta ? .34 : .2), m.concretoVelho, B.matriz(p[0], y + (ponta ? .6 : .5), p[2], 0, g, 0)); if (ponta) L.por(new THREE.BoxGeometry(.4, .07, .4), m.concreto, B.matriz(p[0], y + 1.25, p[2], 0, g, 0)); if (u[k]) { ferrugem(u[k], p); duro.por((p[0] + u[k][0]) / 2, (p[2] + u[k][2]) / 2, g, .25, Math.hypot(p[0] - u[k][0], p[2] - u[k][2])); } u[k] = p; } } } }
  faixa(L, m.agua, R.CORREGO.pts, 5.2, (x, z) => R.CORREGO.altura(R.perto(R.CORREGO, x, z)[1]), {});
  return { vaos, guarda, fora, nome, eh, malha, correr };
}
