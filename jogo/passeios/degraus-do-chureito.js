// Os degraus das escadas do Chureito, em blocos de pedra. Nas duas escadas da entrada a pedra é velha: blocos tortos, quinas gastas,
// musgo, e um piso de terra batida entre as fileiras. Na escadaria grande os blocos são mais retos e cobrem o degrau inteiro.
import * as THREE from "three";
import * as B from "./base.js";
import * as R from "./relevo-do-chureito.js";
import { gerador } from "../estoque.js";

// bloco de 1 x 1 x 1 com as quinas quebradas; gasto: quanto a aresta de cima afunda
function bloco(semente, gasto) {
  const r = gerador(semente), g = new THREE.BoxGeometry(1, 1, 1, 4, 2, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = Math.max(0, Math.abs(x) - .3) / .2, b = Math.max(0, y - .1) / .4, c = Math.max(0, Math.abs(z) - .1) / .4, k = gasto; x -= Math.sign(x) * k * .05 * (b + c) * a; z -= Math.sign(z) * k * .22 * (a + b) * c * .6; y -= k * .10 * b * (a + c) + (b ? k * .06 * Math.cos(x * 2.6) * (1 + Math.sin(x * 9 + semente)) * .5 : 0); p.setXYZ(i, x, y, z); }
  // vértices iguais recebem o mesmo tremor
  const visto = new Map(); for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 1000)).join(); if (!visto.has(k)) visto.set(k, [(r() - .5) * .012 * gasto, (r() - .5) * .05 * gasto, (r() - .5) * .05 * gasto]); const t = visto.get(k); p.setXYZ(i, p.getX(i) + t[0], p.getY(i) + t[1], p.getZ(i) + t[2]); }
  g.computeVertexNormals(); return g;
}
export function degraus({ cena, m, rnd }) {
  const lotes = [[], [], [], [], [], []], piso = [], velha = (e) => e === R.ENTRADA || e === R.PRIMEIRA, VELHAS = [0x8a867b, 0x77746a, 0x97917f, 0x6f7060, 0x7f8069], NOVAS = [0xa19d93, 0x928f86, 0xaca79b, 0x8a877f];
  for (const e of R.ESCADAS) for (let i = 0; i < e.n; i++) {
    const s0 = e.onde[i], s1 = i + 1 < e.n ? e.onde[i + 1] : Math.max(e.onde[i] + .32, e.l.total + .02), v = velha(e), c = s1 - s0 + .05, y = e.y0 + e.e * (i + 1) + (i === e.n - 1 ? .004 : 0), f = e === R.DO_MIRANTE ? 2.4 : .5, fundo = v ? Math.min(c, .3) : c > .8 ? .42 : c, larg = e.meia * 2;
    const por = (sa, sb, o, w, topo, alto, l, cor) => { const [x, z, g, dx, dz] = R.em(e.l, (sa + sb) / 2); l.push([B.matriz(x - dz * o, topo - alto / 2, z + dx * o, v ? rnd(-.012, .012) : 0, g + (v ? rnd(-.03, .03) : 0), v ? rnd(-.012, .012) : 0, w, alto, sb - sa), cor]); };
    const n = Math.max(3, Math.round(larg / (v ? .72 : .85))), cortes = Array.from({ length: n + 1 }, (_, k) => k === 0 ? 0 : k === n ? 1 : (k + rnd(-.24, .24)) / n), J = v ? .014 : .008;
    for (let k = 0; k < n; k++) { const a = cortes[k] * larg - e.meia, b = cortes[k + 1] * larg - e.meia, cs = v ? VELHAS : NOVAS; por(s0 - (v ? rnd(0, .03) : 0), s0 + fundo, (a + b) / 2, b - a - J, y - (v ? rnd(0, .014) : 0), f, lotes[(v ? 0 : 3) + (rnd(0, 3) | 0)], cs[rnd(0, cs.length) | 0]); }
    por(s0 + .05, s1 + .06, 0, larg + .3, y - .07, .5, piso, v ? 1 : 0); // o leito de terra por baixo das pedras tortas
    if (c > fundo + .02) { // o resto do piso: terra e pedrisco nas velhas, lajes nos patamares
      const q = Math.max(1, Math.ceil((c - fundo) / 1.2)); for (let k = 0; k < q; k++) { const a = s0 + fundo - .03 + (c - fundo) * k / q, b = s0 + fundo - .03 + (c - fundo) * (k + 1) / q + .02; por(a, b + .02, 0, larg - .01, y - (v ? .022 : .006), .4, piso, v ? 1 : 0); } }
  }
  // pilaretes nas pontas do cordão
  const pil = []; for (const e of R.ESCADAS) if (e !== R.GRANDE && e !== R.DO_MIRANTE) for (const [s, y] of [[-.02, e.y0], [e.l.total + .02, e.y1]]) for (const o of [-1, 1]) { const [x, z, g, dx, dz] = R.em(e.l, s), k = e.meia + .13; pil.push([B.matriz(x - dz * o * k, y + .02, z + dx * o * k, 0, g, 0, .42, .72, .42), 0x918d83]); }
  const cor = new THREE.Color(), por = (g, mt, l, cores) => { if (!l.length) return; const quadras = new Map(); for (const a of l) { const k = Math.floor(a[0].elements[14] / 32); if (!quadras.has(k)) quadras.set(k, []); quadras.get(k).push(a); } for (const q of quadras.values()) { const o = new THREE.InstancedMesh(g, mt, q.length); q.forEach(([M, c], i) => { o.setMatrixAt(i, M); if (cores) o.setColorAt(i, cor.set(c).multiplyScalar(rnd(1.05, 1.3))); }); o.castShadow = o.receiveShadow = true; o.computeBoundingSphere(); cena.add(o); } };
  lotes.forEach((l, i) => por(bloco(11 + i * 7, i < 3 ? .42 : .16), m.degrau, l, true));
  por(bloco(5, .3), m.degrau, pil, true); const c = new THREE.BoxGeometry(1, 1, 1); por(c, m.pisoVelho, piso.filter(a => a[1]), false); por(c, m.degrau, piso.filter(a => !a[1]).map(([M]) => [M, 0x98948a]), true);
}
