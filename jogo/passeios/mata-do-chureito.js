// A mata do morro: cada copa medida pelo laser, no lugar e com a altura dela. Perto de quem olha, a árvore tem galho e folha;
// longe, a mesma árvore com poucas folhas grandes. A conta é refeita a cada 3 m que a câmera anda.
import * as THREE from "three";
import * as B from "./base.js";
import * as R from "./relevo-do-chureito.js";
import { gerador } from "../estoque.js";
import { criarFolhagem } from "./folhagem.js";

const ALTO = { cedro: 8.9, pinho: 7.2, alta: 9.2, sakura: 5.4, bordo: 5.6 };
// a mesma copa com uma folha em cada n, maior para cobrir igual, e o tronco com poucos lados
function ralo({ tronco, folhas }, n, cresce, fino) {
  const g = new THREE.BufferGeometry(), c = new THREE.Vector3(), v = new THREE.Vector3(), a = folhas.attributes, q = a.position.count / 4, s = { position: [], normal: [], uv: [], color: [] }, ix = [];
  for (let i = 0; i < q; i += n) { c.set(0, 0, 0); for (let k = 0; k < 4; k++) c.add(v.fromBufferAttribute(a.position, i * 4 + k)); c.multiplyScalar(.25); const b = s.position.length / 3; for (let k = 0; k < 4; k++) { const j = i * 4 + k; v.fromBufferAttribute(a.position, j).sub(c).multiplyScalar(cresce).add(c); s.position.push(v.x, v.y, v.z); for (const [nome, t] of [["normal", 3], ["uv", 2], ["color", 3]]) for (let u = 0; u < t; u++) s[nome].push(a[nome].getComponent(j, u)); } ix.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  for (const [k, l] of Object.entries(s)) g.setAttribute(k, new THREE.Float32BufferAttribute(l, k === "uv" ? 2 : 3)); g.setIndex(ix);
  return { tronco: fino ? new THREE.CylinderGeometry(.06, .2, fino, 5, 1, true).translate(0, fino / 2, 0) : tronco, folhas: g };
}

// arvores: [{ x, y, z, h, forma, folha }]; folha null: galhos sem folha
export function plantar({ cena, arvores, luzPropria = .07 }) {
  const r = gerador(417), rnd = (a, b) => a + r() * (b - a), casca = {}, folhas = {}, moldes = new Map(), cor = new THREE.Color(), cor3 = new THREE.Vector3();
  const CASCA = { cedro: 0x6a5140, pinho: 0x5c4a3e, alta: 0x6b6156, sakura: 0x5b4f49, bordo: 0x5f5248 }, mCasca = (f) => casca[f] ||= new THREE.MeshStandardMaterial({ map: B.chaoTex("#b9aa9a", ["#d8cbbb", "#7d6f62", "#978777", "#c6c6b2"], rnd, { traco: 26, tam: 256, graos: 7000, n: 200 }), color: CASCA[f], roughness: .95 });
  for (const m of Object.keys(CASCA)) { const t = mCasca(m).map; t.repeat.set(2, 3); mCasca(m).color.multiplyScalar(1.5); }
  const mFolha = (f) => folhas[f] ||= B.aoVento(new THREE.MeshStandardMaterial({ map: B.texFolha(f), alphaTest: .4, side: THREE.DoubleSide, vertexColors: true, roughness: .85, emissive: 0xffffff, emissiveMap: B.texFolha(f), emissiveIntensity: luzPropria }), .05);
  const molde = (forma, k) => { const c = forma + k; if (!moldes.has(c)) { const cheio = B.moldeDeArvore(forma, 131 + k * 17 + forma.length * 7, forma === "cedro" ? 1.15 : forma === "sakura" ? 1.2 : 1); if (forma === "cedro") { const p = cheio.folhas.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, 9.2 - (9.2 - p.getY(i)) * .74); } /* cedro plantado: tronco limpo embaixo */ moldes.set(c, [cheio, ralo(cheio, forma === "cedro" ? 5 : 7, forma === "cedro" ? 1.95 : 2.35, ALTO[forma] * (forma === "cedro" ? .95 : .62))]); } return moldes.get(c); };
  // cada árvore tem a sua matriz e a sua cor; as malhas só recebem as que estão na vez
  const mats = new Float32Array(arvores.length * 16), cores = new Float32Array(arvores.length * 3), grupo = (mapa, chave, faz) => { if (!mapa.has(chave)) mapa.set(chave, { faz, l: [] }); return mapa.get(chave); }, pertos = new Map(), longes = new Map();
  arvores.forEach((a, i) => { const k = i % 3, { forma, folha } = a, e = a.h / ALTO[forma], w = forma === "cedro" ? Math.min(e, 1.15 + e * .28) : forma === "alta" ? Math.min(e, 1.55) : e, t = folha && B.FOLHAS[folha].tinta;
    B.matriz(a.x, a.y - .12, a.z, rnd(-.03, .03), rnd(0, 6.28), rnd(-.03, .03), w, e, w).toArray(mats, i * 16); cor.set(t ? t[r() * t.length | 0] : 0xffffff).multiplyScalar(rnd(.82, 1.08)).toArray(cores, i * 3);
    grupo(pertos, [forma, k, folha].join(), { forma, k, folha, nivel: 0 }).l.push(i); grupo(longes, [forma, folha, Math.floor(a.x / 100), Math.floor(a.z / 100)].join(), { forma, k: k % 2, folha, nivel: 1 }).l.push(i); });
  const TETO = 150, malhas = [];
  for (const [g, teto] of [[pertos, TETO], [longes, 1e9]]) for (const { faz: { forma, k, folha, nivel }, l } of g.values()) { const [cheia, rala] = molde(forma, k), q = nivel ? rala : cheia, n = Math.min(l.length, teto), o = [new THREE.InstancedMesh(nivel && !folha ? ralo(cheia, 7, 1, 0).tronco : q.tronco, mCasca(forma), n)]; if (folha) { o.push(new THREE.InstancedMesh(q.folhas, mFolha(folha), n)); o[1].setColorAt(0, cor); }
    const c = new THREE.Box3(); for (const i of l) { const a = arvores[i]; c.expandByPoint(cor3.set(a.x - 4, a.y, a.z - 4)); c.expandByPoint(cor3.set(a.x + 4, a.y + a.h + 1, a.z + 4)); } for (const m of o) { m.castShadow = m.receiveShadow = true; m.frustumCulled = !!nivel; if (nivel) m.boundingSphere = c.getBoundingSphere(new THREE.Sphere()); cena.add(m); } malhas.push({ o, l, nivel, n }); }
  // troca pela distância; com a tele, o longe fica perto
  const em = new THREE.Vector3(1e9, 0, 0), agora = new THREE.Vector3(), vez = new Uint8Array(arvores.length); let zoom = 1;
  function perto(cam) {
    agora.setFromMatrixPosition(cam.matrixWorld); const z = Math.max(1, .7 / Math.tan((cam.fov || 60) * Math.PI / 360)); if (agora.distanceToSquared(em) < 9 && Math.abs(z / zoom - 1) < .15) return false; em.copy(agora); zoom = z; const D = 30 * Math.min(2, z);
    arvores.forEach((a, i) => { vez[i] = Math.hypot(a.x - agora.x, a.z - agora.z) < D ? 1 : 0; });
    for (const { o, l, nivel, n } of malhas) { let q = 0; for (const i of l) { if (nivel ? vez[i] : !vez[i]) continue; if (q >= n) break; o[0].instanceMatrix.array.set(mats.subarray(i * 16, i * 16 + 16), q * 16); if (o[1]) { o[1].instanceMatrix.array.set(mats.subarray(i * 16, i * 16 + 16), q * 16); o[1].instanceColor.array.set(cores.subarray(i * 3, i * 3 + 3), q * 3); } q++; } for (const m of o) { m.count = q; m.visible = q > 0; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } }
    return true;
  }
  return { perto, malhas: malhas.length };
}

// ---------- rente ao chão: capim nas beiras, sebes podadas, samambaias, pedras ----------
export function rasteira({ cena, L, m, neve, est, momiji, sakura, noite, sebes, moitas, pedras, capins, beira }) {
  const r = gerador(91), rnd = (a, b) => a + r() * (b - a), mi = B.mat(neve ? 0x5a6a58 : est === 3 ? 0x4a3128 : 0x34491f, 1), F = criarFolhagem(cena, { neve, est: est === 3 ? 2 : est, rnd, corpo: (g, M) => L.por(g, mi, M) });
  for (const [x, y, z, w, h, d, g] of sebes) F.sebe(x, y, z, w, h, d, g); for (const [x, y, z, e] of moitas) F.moita(x, y + e * .35, z, e, .75); F.fechar({ noite });
  const lasca = (semente) => { const s = gerador(semente), g = new THREE.IcosahedronGeometry(1, 2), a = g.attributes.position, v = new THREE.Vector3(), cortes = Array.from({ length: 12 }, () => [new THREE.Vector3(s() - .5, (s() - .3) * .8, s() - .5).normalize(), .5 + s() * .3]); for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); for (const [n, k] of cortes) { const d = v.dot(n) - k; if (d > 0) v.addScaledVector(n, -d); } a.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; }, tipos = [1, 2, 3, 4].map(k => lasca(k * 37));
  for (const [x, y, z, e] of pedras) L.por(tipos[r() * 4 | 0], m.rocha, B.matriz(x, y + e * .12, z, rnd(-.2, .2), rnd(0, 6), rnd(-.2, .2), e, e * rnd(.6, .9), e * rnd(.8, 1.1)));
  if (neve) return; const cores = est === 3 ? ["#94875f", "#7b7250", "#a3956a"] : est === 2 ? ["#8f8a4e", "#77753c", "#a08a4a"] : est === 0 ? ["#7f9f4a", "#6a8a3e", "#96b060"] : ["#5d7f3a", "#4f6b38", "#7a8f4e"];
  // em quadras, para não desenhar o que está fora da vista
  const caixa = new Map(); for (const [x, z] of capins) { const k = Math.floor(x / 20) + "," + Math.floor(z / 20); if (!caixa.has(k)) caixa.set(k, []); caixa.get(k).push([x, z]); }
  let s = 1; for (const [k, l] of caixa) { const [i, j] = k.split(",").map(Number); let q = 0; B.capim(cena, l.length, [i * 20, i * 20 + 20, j * 20, j * 20 + 20], (x, z) => R.medido(x, z), () => true, cores, { alto: .17, semente: s++ }); const o = cena.children.at(-1); l.forEach(([x, z]) => { const e = rnd(.8, 1.9); o.setMatrixAt(q++, B.matriz(x, R.medido(x, z) - .02, z, 0, rnd(0, 6.28), 0, e, rnd(.09, .24), e)); }); o.count = q; o.frustumCulled = true; o.computeBoundingSphere(); }
}
