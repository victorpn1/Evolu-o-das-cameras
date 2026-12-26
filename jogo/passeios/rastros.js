// Quem passou pelo Sensō-ji antes do jogador, contado pelas coisas (ficha do lugar, T7 e T8 do checklist).
//
//   Uma avó trouxe o neto para pedir sorte antes de uma prova. Ela acendeu o incenso, mostrou como se lava a mão, o papel dele
//   saiu azar e os dois comeram um bolinho no banco. O boné ficou.
//     1  no caldeirão, um feixe mais novo e mais alto, com a ponta acesa (incensario.js)
//     2  na fonte, uma concha largada fora do lugar, ainda pingando, com a pedra molhada embaixo
//     3  no varal, um papel amarrado torto e baixo, na altura de uma criança
//     4  no banco do descanso, o saquinho aberto de ningyō-yaki e o boné amarelo de escola, que dá para devolver
//   E as marcas de todo dia: degrau gasto no meio, corrimão polido, borda da caixa riscada pelas moedas.
import * as THREE from "three";
import * as B from "./base.js";

const PI = Math.PI, { sin, cos } = Math;
const decalque = (map, o = {}) => new THREE.MeshStandardMaterial({ map, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, ...o });

// ---------- 2: a fonte ----------
export function conchaEsquecida({ cena, T, tinta, x, z, noite }) {
  const bambu = tinta(0xb8955a, .7), a = 1.18, r = 1.66, px = x + cos(a) * r, pz = z + sin(a) * r, y = .875, d = .55, de = [px - cos(a + d) * .26, y + .012, pz - sin(a + d) * .26], ate = [px + cos(a + d) * .34, y + .05, pz + sin(a + d) * .34];
  T.barra(de, ate, .012, bambu, { lados: 6 }); T.por(new THREE.CylinderGeometry(.052, .045, .075, 14, 1, true), new THREE.MeshStandardMaterial({ color: 0xc09a5e, roughness: .6, side: THREE.DoubleSide }), B.matriz(ate[0] + cos(a + d) * .04, ate[1] - .005, ate[2] + sin(a + d) * .04, 1.25, 0, .5)); T.por(new THREE.CircleGeometry(.045, 14), bambu, B.matriz(ate[0] + cos(a + d) * .035, ate[1] - .02, ate[2] + sin(a + d) * .02, 1.25, 0, .5));
  // a água que pingou: a pedra só escurece onde molhou, com a beira nítida, e um filme brilhante no meio, onde ainda empoça
  const bx = x + cos(a) * 2.06, bz = z + sin(a) * 2.06, mancha = (raio, cor, borda) => B.textura(B.tela(512, 512, (g) => { const gotas = [[256, 256, raio], [330, 300, raio * .6], [196, 318, raio * .55], [286, 176, raio * .5], [388, 236, raio * .24], [146, 226, raio * .2], [240, 408, raio * .22], [360, 398, raio * .13], [118, 330, raio * .1], [420, 316, raio * .1], [214, 108, raio * .12]]; g.filter = `blur(${borda}px)`; g.fillStyle = cor; for (const [X, Y, r] of gotas) { g.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40 * 2 * PI, q = r * (1 + .1 * sin(t * 3 + X) + .06 * sin(t * 7 + Y)); g.lineTo(X + cos(t) * q, Y + sin(t) * q); } g.fill(); } }));
  for (const [raio, cor, borda, op, y] of [[104, "rgba(52,50,46,.42)", 5, { roughness: .5 }, .167], [66, "rgba(120,134,142,.34)", 3, { roughness: .03, metalness: .25 }, .169]]) { const o = new THREE.Mesh(new THREE.PlaneGeometry(.62, .62).rotateX(-PI / 2), decalque(mancha(raio, cor, borda), op)); o.position.set(bx, y, bz); o.receiveShadow = true; cena.add(o); }
  const mGota = new THREE.MeshStandardMaterial({ color: 0xcfe6ee, roughness: .05, metalness: .3, emissive: 0x8fb4c0, emissiveIntensity: noite ? .25 : .1 }), gota = new THREE.Mesh(new THREE.SphereGeometry(.013, 8, 6), mGota), anel = new THREE.Mesh(new THREE.RingGeometry(.8, 1, 24).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: noite ? 0x9aa6ac : 0xffffff, transparent: true, depthWrite: false })); cena.add(gota, anel); const gx = ate[0] + cos(a) * .06, gz = ate[2] + sin(a) * .06; anel.position.set(gx, .176, gz);
  return (t) => { const v = t % 1.9; const c = v < 1.2 ? 0 : (v - 1.2); const y0 = y - .02 - 4.9 * c * c; gota.visible = y0 > .17; gota.position.set(gx, y0, gz); gota.scale.setScalar(v < 1.2 ? .3 + v * .6 : 1); const q = (v - 1.58) / .3; anel.visible = q > 0 && q < 1; anel.scale.setScalar(.02 + Math.max(0, q) * .11); anel.material.opacity = .5 * (1 - q); };
}

// ---------- 3: o papel do menino ----------
export function papelDoMenino({ cena, x, z }) {
  const m = new THREE.MeshStandardMaterial({ roughness: .9, side: THREE.DoubleSide, map: B.textura(B.tela(128, 512, (g) => { g.fillStyle = "#f7f3e6"; g.fillRect(0, 0, 128, 512); g.fillStyle = "#8f1f16"; g.fillRect(12, 14, 104, 4); g.textAlign = "center"; g.fillStyle = "#1c1714"; g.font = `800 58px ${B.MINCHO}`; g.fillText("凶", 64, 84); g.font = `600 20px ${B.MINCHO}`; for (let c = 0; c < 4; c++) [..."学業もう少し待て勉めば叶う心静かに"].slice(c, c + 14).forEach((l, i) => g.fillText(l, 106 - c * 28, 128 + i * 26)); g.fillStyle = "rgba(0,0,0,.1)"; for (const y of [150, 290, 400]) g.fillRect(0, y, 128, 3); })) });
  const g = new THREE.PlaneGeometry(.07, .3, 1, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, sin(p.getY(i) * 26) * .012 + Math.abs(p.getX(i)) * .12); g.translate(0, -.15, 0); g.computeVertexNormals(); const o = new THREE.Group(), y = .73; const a = new THREE.Mesh(g, m), b = a.clone(), no = new THREE.Mesh(new THREE.IcosahedronGeometry(.028, 0), m); a.rotation.set(.12, .2, .5); b.rotation.set(-.1, -.3, -.75); b.scale.y = .62; o.add(a, b, no); o.position.set(x, y, z); a.castShadow = b.castShadow = true; cena.add(o);
  return (t) => { a.rotation.x = .12 + sin(t * 1.9) * .14; b.rotation.x = -.1 + sin(t * 2.2 + 1) * .12; };
}

// ---------- 4: o banco: o saquinho aberto e o boné ----------
const FORMA = [[0, 0], [.03, .001], [.034, .012], [.028, .024], [0, .028]].map(p => new THREE.Vector2(...p));
export function boneAmarelo() { // o boné amarelo do primário japonês, com a fita azul-marinho e a etiqueta do nome por dentro
  const o = new THREE.Group(), pano = new THREE.MeshStandardMaterial({ color: 0xf2bf1c, roughness: .85, side: THREE.DoubleSide }), fita = new THREE.MeshStandardMaterial({ color: 0x1d2f55, roughness: .8 }), copa = new THREE.Mesh(new THREE.SphereGeometry(.093, 24, 12, 0, PI * 2, 0, PI / 2).scale(1, 1.02, 1.12), pano); copa.position.y = .012;
  const f = new THREE.Mesh(new THREE.CylinderGeometry(.0935, .094, .02, 28, 1, true).scale(1, 1, 1.12), fita); f.position.y = .021; const s = new THREE.Shape(); s.absarc(0, 0, .088, .25, PI - .25); s.quadraticCurveTo(-.09, .15, 0, .168); s.quadraticCurveTo(.09, .15, .085, .022); const aba = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .004, bevelEnabled: false, curveSegments: 14 }).rotateX(PI / 2), pano); aba.position.set(0, .018, .012); aba.rotation.x = .14;
  const botao = new THREE.Mesh(new THREE.SphereGeometry(.009, 8, 6), fita); botao.position.y = .108; o.add(copa, f, aba, botao); for (let k = 0; k < 3; k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(.0945, .0012, 4, 24, PI).scale(1, 1.02, 1.1), fita); t.position.y = .012; t.rotation.y = k * PI / 3; o.add(t); } o.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); return o;
}
export function lancheNoBanco({ cena, T, tinta, x, z, y, bone }) {
  const kraft = new THREE.MeshStandardMaterial({ roughness: .95, side: THREE.DoubleSide, map: B.textura(B.tela(256, 256, (g) => { g.fillStyle = "#c79a63"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 60; i++) { g.strokeStyle = i % 2 ? "rgba(255,240,210,.22)" : "rgba(70,40,14,.2)"; g.lineWidth = 1 + i % 3; g.beginPath(); g.moveTo(i * 37 % 256, i * 53 % 256); g.lineTo((i * 37 + 40) % 256, (i * 71 + 60) % 256); g.stroke(); } g.fillStyle = "#a3201a"; g.font = `800 44px ${B.MINCHO}`; g.textAlign = "center"; g.fillText("人形焼", 128, 120); g.font = `600 22px ${B.MINCHO}`; g.fillText("浅草名物", 128, 156); })) }), bolo = tinta(0xa8662c, .75), claro = tinta(0xc98a48, .75), F = B.matriz(x, y, z, 0, .5, 0), em = (g, m, ...a) => T.por(g, m, F.clone().multiply(B.matriz(...a)));
  // o saquinho deitado, de boca aberta e amassada, e os bolinhos (lanterna e pombo) que rolaram para fora
  const s = new THREE.CylinderGeometry(.062, .05, .17, 14, 6, true), p = s.attributes.position; for (let i = 0; i < p.count; i++) { const k = .85 + .25 * sin(p.getY(i) * 60 + p.getX(i) * 70); p.setXYZ(i, p.getX(i) * k * 1.15, p.getY(i), p.getZ(i) * k * .72); } s.computeVertexNormals(); em(s, kraft, -.02, .045, 0, 0, 0, PI / 2 + .06); em(new THREE.CircleGeometry(.055, 12).scale(1.1, .7, 1), kraft, .066, .043, 0, 0, PI / 2, 0);
  for (const [a, b, c, r] of [[-.13, .013, .02, 0], [-.185, .013, -.045, 1], [-.2, .013, .055, 2.2], [-.07, .04, .005, .6]]) { em(new THREE.LatheGeometry(FORMA, 14), r > .5 && r < 2 ? claro : bolo, a, b - .013, c, 0, r, 0); for (let k = 0; k < 5; k++) em(new THREE.BoxGeometry(.05, .003, .003), claro, a, b + .012, c - .016 + k * .008, 0, r, 0); }
  em(new THREE.LatheGeometry(FORMA, 14, 0, 4.2), bolo, -.1, 0, .085, 0, 1, 0); for (let i = 0; i < 16; i++) em(new THREE.BoxGeometry(.005, .003, .004), claro, -.1 + sin(i * 9.1) * .1, .002, .06 + cos(i * 5.3) * .07, 0, i, 0); // um mordido, e as migalhas
  if (!bone) return null; const o = boneAmarelo(); o.position.set(x + .52, y - .002, z + .03); o.rotation.set(-.04, .7, .05); cena.add(o); return { x: x + .52, y: y + .06, z: z + .03, tirar() { cena.remove(o); } };
}

// ---------- as marcas de todo dia ----------
export function marcasDeUso({ cena, T, DEG, PISO, chuva, neve, CAIXA }) {
  // degrau: claro e liso por onde se pisa, escuro perto do espelho e nas pontas, onde junta pó
  const gasto = (piso) => B.textura(B.tela(1024, 64, (g) => { const im = g.createImageData(1024, 64), d = im.data; for (let y = 0; y < 64; y++) for (let x = 0; x < 1024; x++) { const u = x / 1024 * 14 - 7, v = y / 64, r = (sin(x * 12.98 + y * 78.2) * 43758.5) % 1, passa = Math.exp(-(((Math.abs(u) - 1.1) / 1.0) ** 2)) + .85 * Math.exp(-(((Math.abs(u) - 4.8) / 1.1) ** 2)), pe = Math.exp(-(((v - .62) / .3) ** 2)), i = (y * 1024 + x) * 4; let claro = piso ? passa * pe * .5 : passa * .1, sujo = piso ? Math.max(0, 1 - v * 5) * .5 + (1 - Math.min(1, passa)) * .22 : .14 + .3 * v * v; sujo *= .8 + r * .3; const k = claro > sujo * .7; d[i] = k ? 236 : 46; d[i + 1] = k ? 231 : 42; d[i + 2] = k ? 218 : 36; d[i + 3] = 255 * Math.min(.62, k ? claro - sujo * .5 : sujo); } g.putImageData(im, 0, 0); }));
  if (!neve) { const a = decalque(gasto(true), { roughness: chuva ? .2 : .5 }), b = decalque(gasto(false)), l = B.criarLotes(cena); for (let i = 0; i < DEG.n; i++) { const z = DEG.z0 - i * DEG.passo; l.por(new THREE.PlaneGeometry(DEG.m * 2, DEG.passo - .004).rotateX(-PI / 2), a, B.matriz(0, (i + 1) * DEG.e + .002, z - DEG.passo / 2), { sombra: false }); l.por(new THREE.PlaneGeometry(DEG.m * 2, DEG.e - .004), b, B.matriz(0, (i + .5) * DEG.e, z + .002), { sombra: false }); } l.fechar(); }
  // a caixa: a beira de cima, na frente, batida e riscada por anos de moeda
  const risco = decalque(B.textura(B.tela(1024, 64, (g) => { for (let i = 0; i < 420; i++) { const q = (k) => { const v = sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); }, x = 512 + (q(1) + q(2) + q(3) - 1.5) * 520, y = q(4) * 64; g.strokeStyle = q(5) < .7 ? `rgba(226,190,140,${.08 + q(6) * .3})` : `rgba(30,16,8,${.12 + q(6) * .3})`; g.lineWidth = .7 + q(7) * 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (q(8) - .5) * 16, y + (q(9) - .5) * 20); g.stroke(); } })), { roughness: .5 });
  const { x, z, w, d } = CAIXA; T.por(new THREE.PlaneGeometry(w, .13).rotateX(-PI / 2), risco, B.matriz(x, PISO + .823, z + d / 2 - .06), { sombra: false }); T.por(new THREE.PlaneGeometry(w, .22), risco, B.matriz(x, PISO + .71, z + d / 2 + .003), { sombra: false });
}

// ---------- vento: o que pende balança de leve, mais embaixo do que em cima. y0: a altura de onde pende ----------
export function aoVento(m, y0, forca = .035) {
  const antes = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { antes?.call(m, s, r); s.uniforms.vento = B.TEMPO; s.vertexShader = s.vertexShader.replace("void main() {", "uniform float vento;\nvoid main() {").replace("#include <begin_vertex>", `#include <begin_vertex>\n { vec3 q = transformed; float f = q.x * .31 + q.z * .47; vec2 b = vec2(sin(vento * 1.3 + f) + .5 * sin(vento * 2.9 + f * 2.), .6 * sin(vento * 1.1 + f * 1.7)); transformed.xz += b * ${forca.toFixed(4)} * max(0., ${y0.toFixed(3)} - q.y); }`); };
  m.customProgramCacheKey = () => `vento${y0}|${forca}`; return m;
}
// papeizinhos em instâncias: cada um gira em volta da sua barra
export function papeisAoVento(m) { m.onBeforeCompile = (s) => { s.uniforms.vento = B.TEMPO; s.vertexShader = s.vertexShader.replace("void main() {", "uniform float vento;\nvoid main() {").replace("#include <begin_vertex>", "#include <begin_vertex>\n { float f = instanceMatrix[3].x * 5. + instanceMatrix[3].y * 9.; transformed.z += transformed.y * (.35 * sin(vento * 2.3 + f) + .3 * sin(vento * .7 + instanceMatrix[3].x)); }"); }; m.customProgramCacheKey = () => "papeis-ao-vento"; return m; }
