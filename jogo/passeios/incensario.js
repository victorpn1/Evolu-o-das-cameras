// O caldeirão de incenso (jōkōro) do Sensō-ji, diante da escadaria do salão.
//
// Medidas tiradas de fotos, com as pessoas em volta como régua: a boca tem 1,5 m e fica a 1,1 m do chão, na altura da
// cintura; o telhadinho começa a 2,2 m e a joia do topo chega a 2,8 m. É tudo de bronze: três pés que nascem do próprio
// corpo, base baixa de oito lados e quatro colunas finas, que se inclinam um pouco para dentro. Não há degrau de pedra.
// O corpo traz letras em relevo ("oferta", "Sensō-ji", "Kinryūzan"); os nomes de doadores do verdadeiro ficaram de fora.
import * as THREE from "three";
import * as B from "./base.js";

const PI = Math.PI, { sin, cos } = Math, v2 = (l) => l.map(p => new THREE.Vector2(...p));
export const MEIO = .95; // metade do lado que ele ocupa no chão
const BOCA = 1.1, CINZA = .93, BEIRAL = 2.2, ALTO = .4, MEIA_AGUA = 1.32;
const BOJO = v2([[0, .4], [.3, .42], [.52, .51], [.67, .63], [.745, .76], [.74, .85], [.69, .915], [.635, .94]]);

export function montarIncensario({ cena, T, x, z, noite, rnd, acaso }) {
  const lugar = (px, py, pz, ...giro) => B.matriz(x + px, py, z + pz, ...giro), largo = B.matriz(x, 0, z, 0, 0, 0, 1.1, 1, 1.1), noCorpo = (y) => largo.clone().multiply(B.matriz(0, y, 0));

  // ---------- materiais ----------
  // bronze com pátina castanha: mais escuro onde a fumaça pega, claro e liso onde as mãos encostam
  const patina = (base, manchas, r) => new THREE.MeshStandardMaterial({ map: B.chaoTex(base, manchas, rnd, { n: 500, graos: 7000, tam: 256 }), roughness: r, metalness: .55 });
  const bronze = patina("#6a4d33", ["#86633f", "#4a3626", "#7a5a3a", "#3d3229"], .36), escuro = patina("#3b332c", ["#4d4238", "#28231f", "#57493b"], .5), gasto = patina("#94703f", ["#b08a52", "#6d5233", "#a37c46"], .28);
  const agua = patina("#8d9086", ["#a9ac9f", "#6c6f66", "#9a9d8f"], .5); agua.side = THREE.DoubleSide;
  const friso = new THREE.MeshStandardMaterial({ roughness: .42, metalness: .5, map: B.textura(B.tela(2048, 96, (g, w, h) => { // nuvens em voluta, em relevo
    g.fillStyle = "#3a2d21"; g.fillRect(0, 0, w, h); g.lineCap = "round";
    for (const [d, cor, l] of [[3, "#1c1510", 9], [0, "#9a7444", 6]]) { g.strokeStyle = cor; g.lineWidth = l; for (let i = 0; i < 16; i++) { const a = i * 128 + 64, s = i % 2 ? 1 : -1; g.beginPath(); for (let t = 0; t <= 1; t += .04) { const r = 26 * (1 - t * .8), k = t * 9; g.lineTo(a + s * cos(k) * r + d, h / 2 + sin(k) * r + d); } g.stroke(); g.beginPath(); g.moveTo(a - s * 60 + d, h / 2 + 22 + d); g.quadraticCurveTo(a - s * 34 + d, h / 2 - 26 + d, a + s * 26 + d, h / 2 + d); g.stroke(); } }
  })) });
  const cinza = new THREE.MeshStandardMaterial({ roughness: 1, map: B.textura(B.tela(512, 512, (g, w, h) => {
    g.fillStyle = "#b9ad99"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { const a = rnd(0, w), b = rnd(0, h), r = rnd(20, 80), q = g.createRadialGradient(a, b, 0, a, b, r); q.addColorStop(0, acaso() < .5 ? "rgba(90,80,68,.3)" : "rgba(222,212,196,.35)"); q.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = q; g.fillRect(a - r, b - r, r * 2, r * 2); }
    for (let i = 0; i < 2600; i++) { const a = rnd(0, w), b = rnd(0, h), t = rnd(0, 6.3); g.strokeStyle = acaso() < .25 ? "rgba(45,40,36,.6)" : "rgba(226,220,208,.65)"; g.lineWidth = 1.3; g.beginPath(); g.moveTo(a, b); g.lineTo(a + cos(t) * 8, b + sin(t) * 8); g.stroke(); } // pontinhas queimadas
    for (let i = 0; i < 46; i++) { const a = rnd(40, w - 40), b = rnd(40, h - 40); g.fillStyle = "rgba(38,32,28,.65)"; g.beginPath(); g.ellipse(a, b, rnd(4, 8), rnd(3, 6), 0, 0, 7); g.fill(); }
  })) });

  // ---------- base, corpo e pés ----------
  T.por(new THREE.BoxGeometry(1.74, .04, 1.74), escuro, lugar(0, .02, 0));
  T.por(new THREE.CylinderGeometry(.76, .8, .13, 8).rotateY(PI / 8), escuro, noCorpo(.105), { metros: .8 });
  T.por(new THREE.LatheGeometry(BOJO, 48), bronze, largo);
  T.por(new THREE.CylinderGeometry(.628, .635, .09, 48, 1, true), friso, noCorpo(.985));
  T.por(new THREE.LatheGeometry(v2([[.628, 1.025], [.665, 1.035], [.69, 1.05], [.7, 1.07], [.7, 1.09], [.685, BOCA], [.615, BOCA], [.6, 1.085], [.595, CINZA - .04]]), 56), gasto, largo);
  for (const y of [.935, 1.03]) T.por(new THREE.TorusGeometry(.636, .011, 6, 48).rotateX(PI / 2), gasto, noCorpo(y));
  for (let k = 0; k < 3; k++) { // cada pé sai largo do corpo, afina e abre de novo no chão
    const a = PI / 2 + k * PI * 2 / 3 + PI / 3, N = 16, aneis = [[.4, .7, .33, .24], [.44, .56, .29, .2], [.49, .43, .2, .15], [.52, .32, .135, .11], [.54, .24, .12, .1], [.555, .2, .15, .12], [.555, .17, .155, .125]], pos = [], uv = [], idx = [];
    aneis.forEach(([r, y, l, e], j) => { for (let i = 0; i <= N; i++) { const t = i / N * PI * 2, u = r + cos(t) * e, w = sin(t) * l; pos.push(cos(a) * u - sin(a) * w, y, sin(a) * u + cos(a) * w); uv.push(i / N, j / 6); if (j && i < N) { const p = j * (N + 1) + i, q = p - N - 1; idx.push(q, q + 1, p, q + 1, p + 1, p); } } });
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); T.por(g, bronze, largo);
  }
  // letras em relevo, coladas na curva do corpo: de frente para quem chega e para quem sai
  const letras = new THREE.MeshStandardMaterial({ transparent: true, roughness: .4, metalness: .45, polygonOffset: true, polygonOffsetFactor: -2, map: B.textura(B.tela(512, 256, (g, w, h) => {
    g.textAlign = "center"; g.textBaseline = "middle"; for (const [t, cx, tam] of [["浅草寺", 110, 50], ["御宝前", 256, 74], ["金龍山", 402, 50]]) [...t].forEach((l, i) => { g.font = `800 ${tam}px ${B.MINCHO}`; const y = h / 2 + (i - 1) * tam * 1.08; g.fillStyle = "rgba(18,12,8,.85)"; g.fillText(l, cx + 3, y + 3); g.fillStyle = "#d0a355"; g.fillText(l, cx, y); });
  })) }), curva = new THREE.SplineCurve(BOJO.slice(3, 7).map(p => new THREE.Vector2(p.x + .006, p.y))).getPoints(10);
  for (const a of [0, PI]) T.por(new THREE.LatheGeometry(curva, 18, a - .55, 1.1), letras, largo, { sombra: false });

  // ---------- colunas e telhadinho ----------
  for (const s of [-1, 1]) for (const t of [-1, 1]) {
    const pe = [s * .8, .04, t * .8], cima = [s * .7, 2.06, t * .7], em = (k) => pe.map((p, i) => p + (cima[i] - p) * k), P = ([a, b, c]) => [x + a, b, z + c];
    T.barra(P(pe), P(cima), .036, escuro, { lados: 12 }); T.por(new THREE.BoxGeometry(.2, .12, .2), escuro, lugar(s * .8, .08, t * .8)); T.barra(P(em(.05)), P(em(.12)), .05, escuro, { lados: 12 });
    for (const k of [.47, .5, .53]) T.barra(P(em(k - .008)), P(em(k + .008)), .05, gasto, { lados: 12 });
  }
  const saia = new THREE.Shape(); saia.moveTo(-.7, 0); saia.lineTo(.7, 0); saia.lineTo(.7, -.34); saia.quadraticCurveTo(.64, -.35, .62, -.27); saia.quadraticCurveTo(.6, -.2, .53, -.2); saia.quadraticCurveTo(.47, -.1, .3, -.1); saia.lineTo(-.3, -.1); saia.quadraticCurveTo(-.47, -.1, -.53, -.2); saia.quadraticCurveTo(-.6, -.2, -.62, -.27); saia.quadraticCurveTo(-.64, -.35, -.7, -.34);
  const mSaia = new THREE.ExtrudeGeometry(saia, { depth: .035, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -.0175);
  for (let k = 0; k < 4; k++) T.por(mSaia, escuro, lugar(sin(k * PI / 2) * .7, BEIRAL + .02, cos(k * PI / 2) * .7, 0, k * PI / 2, 0), { metros: .8 });
  const L = MEIA_AGUA * 2, agua4 = B.telhado(L, L, ALTO, { bico: .13, topo: .05, passos: 14 });
  T.por(agua4, agua, lugar(0, BEIRAL + .05, 0), { metros: 1.2 }); T.por(agua4, escuro, lugar(0, BEIRAL, 0, 0, 0, 0, 1, .9, 1), { metros: 1.2 });
  escuro.side = THREE.DoubleSide;
  for (let k = 0; k < 4; k++) { // a beirada, que acompanha a curva, e o espigão com a ponta virada para cima
    const pos = [], idx = [], N = 20; for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, y = Math.abs(u) ** 5 * .13; pos.push(u * MEIA_AGUA, y + .055, MEIA_AGUA, u * MEIA_AGUA, y * .9 - .005, MEIA_AGUA); if (i) { const p = i * 2; idx.push(p - 2, p - 1, p, p, p - 1, p + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); T.por(g, escuro, lugar(0, BEIRAL, 0, 0, k * PI / 2, 0), { metros: .8 });
    const a = PI / 4 + k * PI / 2, R = MEIA_AGUA * Math.SQRT2, pts = []; for (let i = 0; i <= 10; i++) { const v = 1 - i / 10; pts.push([R * (1 - v) + .05 * v, v ** 1.5 * ALTO + .13 * (1 - v) ** 2 + .065]); } pts.push([R + .09, .25], [R + .13, .34], [R + .115, .41]);
    const c = new THREE.CatmullRomCurve3(pts.map(([r, y]) => new THREE.Vector3(sin(a) * r, y, cos(a) * r))), tubo = new THREE.TubeGeometry(c, 40, .03, 8), p = tubo.attributes.position, m = new THREE.Vector3(), q = new THREE.Vector3();
    for (let i = 0; i <= 40; i++) { const t = i / 40, f = t < .72 ? 1 : 1.35 - 1.1 * ((t - .72) / .28); c.getPointAt(t, m); for (let j = 0; j <= 8; j++) { q.fromBufferAttribute(p, i * 9 + j).sub(m).multiplyScalar(f).add(m); p.setXYZ(i * 9 + j, q.x, q.y, q.z); } }
    tubo.computeVertexNormals(); T.por(tubo, escuro, lugar(0, BEIRAL, 0));
  }
  const topo = BEIRAL + ALTO + .04; T.por(new THREE.CylinderGeometry(.13, .17, .06, 8), escuro, lugar(0, topo, 0)); T.por(new THREE.LatheGeometry(v2([[.07, 0], [.12, .02], [.09, .045], [.105, .08], [.115, .12], [.1, .17], [.05, .2], [0, .235]]), 20), gasto, lugar(0, topo + .03, 0));

  // ---------- dentro: cinza e feixes de incenso, cada um num ponto da queima ----------
  T.por(new THREE.CircleGeometry(.6, 40).rotateX(-PI / 2), cinza, noCorpo(CINZA), { sombra: false });
  const papel = [0xe7c3c8, 0xbfdde0, 0xe6dc8c, 0xe9e2d2].map(c => B.mat(c, .95)), verde = B.mat(0x2f5a3e, .95), carvao = B.mat(0x1d1a18, 1), po = B.mat(0xc9c3b8, 1), brasa = B.aceso(0xff5a20, 2.2);
  for (let i = 0; i < 44; i++) {
    const a = i * 2.4 + rnd(-.3, .3), r = Math.sqrt((i + .5) / 44) * .58, resta = rnd(.15, 1), q = B.matriz(x + cos(a) * r, CINZA, z + sin(a) * r, rnd(-.28, .28), 0, rnd(-.28, .28)), sobe = (g, y, m, o) => T.por(g.translate(0, y, 0), m, q, o), hp = .02 + .06 * resta, hv = .035 * resta;
    sobe(new THREE.CylinderGeometry(.015, .015, hp, 8), hp / 2, papel[i % 4]); sobe(new THREE.CylinderGeometry(.0145, .0145, hv, 8), hp + hv / 2, verde); sobe(new THREE.CylinderGeometry(.013, .0145, .012, 8), hp + hv + .006, carvao);
    for (let k = 0; k < 5; k++) { const b = k * 1.257, h = rnd(.008, .026); sobe(new THREE.CylinderGeometry(.0022, .0022, h, 4).translate(cos(b) * .008, 0, sin(b) * .008), hp + hv + .012 + h / 2, po, { sombra: false }); }
    if (i % 3 === 0) sobe(new THREE.CylinderGeometry(.0125, .0125, .003, 8), hp + hv + .0125, brasa);
  }

  // um feixe acabado de acender: mais alto que os outros, com o papel inteiro e a ponta em brasa. O da avó já está lá (rastros.js); o de quem joga entra com acender()
  const novo = (px, pz, giro) => { const o = new THREE.Group(), poe = (g, y, m) => { const k = new THREE.Mesh(g, m); k.position.y = y; k.castShadow = true; o.add(k); }; poe(new THREE.CylinderGeometry(.017, .017, .1, 10), .04, papel[0]); poe(new THREE.CylinderGeometry(.0178, .0178, .018, 10), .05, B.mat(0xc8281e, .8)); poe(new THREE.CylinderGeometry(.0162, .0162, .1, 10), .14, verde); poe(new THREE.CylinderGeometry(.0155, .0162, .012, 10), .196, po); poe(new THREE.CylinderGeometry(.0148, .0148, .004, 10), .203, brasa); o.position.set(x + px, CINZA - .01, z + pz); o.rotation.set(giro, 0, giro * .6); cena.add(o); return new THREE.Vector3(x + px, CINZA + .2, z + pz); };
  const fios = [], fio = (p) => { for (let i = 0; i < 9; i++) { const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: tf, color: noite ? 0xb8aca2 : 0xeef0f0, transparent: true, depthWrite: false })); cena.add(o); fios.push([o, p, i / 9]); } };

  // ---------- fumaça: sobe, bate no telhadinho e sai pelos lados. A posição só depende do instante ----------
  const tf = B.textura(B.tela(128, 128, (g) => { for (let i = 0; i < 9; i++) { const a = i * .7, px = 64 + cos(a) * 18, py = 64 + sin(a * 1.7) * 18, r = g.createRadialGradient(px, py, 0, px, py, 40); r.addColorStop(0, "rgba(255,255,255,.3)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); } }));
  const n = noite ? 14 : 30, nuvens = Array.from({ length: n }, (_, i) => { const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: tf, color: noite ? 0x8d8078 : 0xd2d6d8, transparent: true, depthWrite: false, rotation: i })); cena.add(o); return o; });
  fio(novo(.1, .46, .1)); let seus = 0;
  const mover = (t) => { for (const [o, p, f] of fios) { const v = (t / 2.6 + f) % 1, e = .02 + v * .13; o.position.set(p.x + sin(t * 1.7 - v * 5) * .05 * v, p.y + v * .62, p.z + cos(t * 1.3 - v * 4) * .04 * v); o.scale.set(e, e * 1.7, 1); o.material.opacity = Math.min(1, v * 10) * (1 - v) * .8; } nuvens.forEach((o, i) => {
    const v = (t / 8 + i / n) % 1, a = i * 2.4, fora = Math.max(0, v - .4) / .6, e = .3 + v * 1.5;
    o.position.set(x + cos(a) * (.4 * (1 - v) + fora * .9) + fora * fora * 1.7 + sin(t * .5 + i) * .12 * v, 1 + Math.min(v, .4) * 2.4 + fora * fora * 1.8, z + sin(a) * (.4 * (1 - v) + fora * .9) + fora * fora * 1.1);
    o.scale.set(e, e, 1); o.material.opacity = Math.min(1, v * 8) * (1 - v) * (noite ? .6 : .95) * (.62 + .42 * sin(t * .42 - v * 1.6)); // em ondas: ora esconde o salão, ora se abre e ele aparece
  }); };
  mover.acender = () => { fio(novo(-.16 + (seus % 4) * .085, .5 - (seus % 2) * .05, -.06 + seus % 3 * .06)); seus++; }; return mover;
}
