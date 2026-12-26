// Ônibus urbano japonês, do tipo piso baixo que se vê em Tóquio: para-brisa grande com a máscara preta, letreiro laranja com o
// número da linha, porta na frente e porta de correr no meio (do lado esquerdo), motor atrás e ar-condicionado no teto.
// Olha para +x, com as rodas em y = 0 e as portas do lado -z. As marcas são inventadas.
import * as THREE from "three";
import * as B from "./base.js";
import { rodar } from "../rodas.js";

const C = 10.5, W = 2.48, H = 2.98, CHAO = .3, RODA = .48, EIXOS = [C / 2 - 2.55, -C / 2 + 2.75], ARCO = .62; // metros
const { sin, cos, abs, pow, max, PI } = Math, hex = (c) => `#${new THREE.Color(c).getHexString()}`;

// desenhos: cada um recebe também o que só acende (luz), para a noite
function desenho(w, h, f, noite) {
  const cor = B.tela(w, h, (g) => f(g, false)), luz = noite ? B.tela(w, h, (g) => { g.fillStyle = "#000"; g.fillRect(0, 0, w, h); f(g, true); }) : null;
  return new THREE.MeshPhysicalMaterial({ map: B.textura(cor), roughness: .34, metalness: .12, clearcoat: .5, clearcoatRoughness: .25, ...(luz ? { emissive: 0xffffff, emissiveMap: B.textura(luz), emissiveIntensity: 1.25 } : {}) });
}
const PX = 180, AL = Math.round(H * PX); // pontos por metro
const vidro = (g, x, y, w, h, luz, gente = 0, r = 8) => { const gr = g.createLinearGradient(0, y, 0, y + h); if (luz) { gr.addColorStop(0, "#fff0d2"); gr.addColorStop(1, "#b89a68"); } else { gr.addColorStop(0, "#5b6f7a"); gr.addColorStop(.45, "#2a353b"); gr.addColorStop(1, "#1a2125"); } g.save(); g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = gr; g.fill(); g.clip();
  for (let i = 0; i < gente; i++) { const a = x + w * (i + .5) / gente + sin(i * 9.1 + x) * 9, b = y + h; g.fillStyle = luz ? "#6b563c" : "#12181b"; g.beginPath(); g.arc(a, b - 52 - (i * 7) % 12, 14, 0, 7); g.fill(); g.beginPath(); g.roundRect(a - 23, b - 38, 46, 50, 12); g.fill(); g.fillStyle = luz ? "#4a5a86" : "#26324a"; g.fillRect(a + 22, b - 46, 8, 50); }
  if (!luz) { g.fillStyle = "rgba(215,232,240,.16)"; g.beginPath(); g.moveTo(x + w * .1, y + h); g.lineTo(x + w * .5, y); g.lineTo(x + w * .72, y); g.lineTo(x + w * .32, y + h); g.fill(); } g.restore(); };
const led = (g, x, y, w, h, num, txt, sub) => { g.fillStyle = "#0b0c0d"; g.fillRect(x, y, w, h); g.fillStyle = "#ff9a2e"; g.textBaseline = "middle"; if (w < h * 3) { g.textAlign = "center"; g.font = `800 ${h * .4}px ${B.JP}`; g.fillText(num, x + w / 2, y + h * .28, w * .9); g.fillText(txt, x + w / 2, y + h * .74, w * .9); g.textBaseline = "alphabetic"; return; } g.textAlign = "left"; g.font = `900 ${h * .56}px ${B.JP}`; g.fillText(num, x + h * .16, y + h * .5, w * .26); g.textAlign = "center"; g.font = `800 ${h * .5}px ${B.JP}`; g.fillText(txt, x + w * .63, y + h * (sub ? .4 : .52), w * .66); if (sub) { g.font = `600 ${h * .2}px ${B.JP}`; g.fillText(sub, x + w * .63, y + h * .82, w * .66); } g.textBaseline = "alphabetic"; };

// As quatro rodas são uma malha só, com a frente em +z como a dos carros, para girar por rodas.js: pneu, aro de aço com oito
// furos, cubo e porcas. Cor por vértice.
let mRoda, gRodas; function rodasDoOnibus() {
  mRoda ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .3 });
  if (!gRodas) { const p = [], n = [], c = [], q = [], k = new THREE.Color(); let id = 0;
    for (const e of EIXOS) for (const s of [1, -1]) { id++; const x0 = s * (W / 2), por = (geo, cor, x, y = 0, z = 0) => { geo = geo.rotateZ(-PI / 2 * s).translate(x0 + s * x, RODA + y, e + z).toNonIndexed(); k.set(cor); p.push(...geo.attributes.position.array); n.push(...geo.attributes.normal.array); for (let i = 0; i < geo.attributes.position.count; i++) { c.push(k.r, k.g, k.b); q.push(id); } };
      por(new THREE.CylinderGeometry(RODA, RODA, .27, 26), 0x16181a, -.17); por(new THREE.CylinderGeometry(.29, .31, .05, 22), 0xb9bcc0, -.02); por(new THREE.CylinderGeometry(.12, .14, .07, 14), 0x8b9094, .01);
      for (let i = 0; i < 8; i++) { const a = i * PI / 4, b = a + PI / 8; por(new THREE.CylinderGeometry(.022, .022, .03, 6), 0x2a2d30, .012, sin(a) * .175, cos(a) * .175); por(new THREE.CylinderGeometry(.036, .036, .012, 10), 0x0c0d0e, .003, sin(b) * .24, cos(b) * .24); } }
    gRodas = new THREE.BufferGeometry(); for (const [nome, l, t] of [["position", p, 3], ["normal", n, 3], ["color", c, 3], ["_roda", q, 1]]) gRodas.setAttribute(nome, new THREE.Float32BufferAttribute(l, t)); }
  const o = new THREE.Mesh(gRodas, mRoda), cor = (h) => new THREE.Color(h).toArray(), cubo = cor(0x8b9094), aro = cor(0xa4a7ab), furado = cor(0x7c7f82), pneu = cor(0x16181a);
  o.rotation.y = PI / 2; o.castShadow = o.receiveShadow = true; o.userData = { glb: true, rodas: EIXOS.flatMap(e => [[RODA, e, RODA], [RODA, e, RODA]]), aneis: [cubo, cubo, cubo, cubo, aro, aro, furado, furado, furado, aro, pneu, pneu, pneu, pneu, pneu, pneu].flat() }; return rodar(o);
}

export function onibus({ noite = false, destino = "渋谷駅", cor = 0xc8342b, numero = "森21" } = {}) {
  const g = new THREE.Group(), L = B.criarLotes(g), c1 = hex(cor), prata = "#d9dcde", pr = B.mat(0x16181a, .75), bor = B.mat(0x101113, .9), aco = B.mat(0xb9bcc0, .35, .8), teto = B.mat(0xe4e6e7, .45, .1), cinza = B.mat(0x9ea3a7, .6, .2);
  const y = (m) => AL - m * PX;
  // lateral, medida em metros de trás (-) para a frente (+); as portas ficam só do lado esquerdo do ônibus
  const lateral = (portas) => desenho(C * PX, AL, (q, luz) => { const X = (m) => (portas ? C / 2 - m : m + C / 2) * PX, faixa = (a, b, c) => { q.fillStyle = c; q.fillRect(0, y(b), C * PX, (b - a) * PX); }, vao = (a, b) => [Math.min(X(a), X(b)), Math.abs(b - a) * PX];
    if (!luz) { faixa(0, H, prata); faixa(.62, .98, c1); faixa(1.02, 1.07, c1); faixa(2.62, 2.7, c1); faixa(0, .42, "#8f9498"); q.fillStyle = "rgba(20,24,28,.35)"; for (let m = -C / 2; m < C / 2; m += 1.3) q.fillRect(X(m), y(1.1), 2, .7 * PX); { const [a, w] = vao(-C / 2 + .1, -C / 2 + 1.5); q.fillStyle = "#4a4f53"; for (let i = 0; i < 9; i++) q.fillRect(a + 14, y(1.0) + i * 8, w - 28, 4); }
      q.fillStyle = "#17191b"; { const [a, w] = vao(-C / 2 + .35, C / 2 - .02); q.beginPath(); q.roundRect(a, y(2.5), w, 1.36 * PX, 10); q.fill(); } }
    const janelas = portas ? [[-4.75, -3.55], [-3.47, -2.3], [-2.22, -1.0], [1.35, 2.5]] : [[-4.75, -3.55], [-3.47, -2.3], [-2.22, -1.05], [-.97, .2], [.28, 1.45], [1.53, 2.7], [3.6, 4.6]]; janelas.forEach(([a, b], i) => { const [x, w] = vao(a, b); vidro(q, x + 5, y(2.44), w - 10, 1.24 * PX, luz, 1 + i % 2); if (!luz) { q.fillStyle = "#0e1012"; q.fillRect(x + 5, y(2.08), w - 10, 5); } });
    if (portas) { for (const [a, b, n] of [[-.9, .28, 2], [3.75, 4.85, 2]]) { const [x, w] = vao(a, b); if (!luz) { q.fillStyle = "#17191b"; q.fillRect(x - 5, y(2.5), w + 10, 2.14 * PX); } for (let i = 0; i < n; i++) vidro(q, x + i * w / n + 6, y(2.42), w / n - 12, 1.92 * PX, luz, 0, 6); if (!luz) { q.fillStyle = "#d8b02a"; q.fillRect(x, y(.42), w, 6); } }
      const [x, w] = vao(.42, 1.25); led(q, x, y(2.4), w, .4 * PX, numero, destino); if (!luz) { q.fillStyle = "#2f6fb8"; q.fillRect(x + 6, y(1.86), 46, 46); q.fillStyle = "#fff"; q.font = `800 26px ${B.JP}`; q.textAlign = "center"; q.fillText("入口", x + 30, y(1.86) + 33, 40); q.fillStyle = "#f5e9c8"; q.fillRect(x + 62, y(1.86), 76, 46); q.fillStyle = "#333"; q.font = `700 18px ${B.JP}`; q.fillText("IC カード", x + 100, y(1.86) + 29, 70); } }
    if (!luz) { q.fillStyle = "#fff"; q.font = `800 48px ${B.JP}`; q.textAlign = "center"; q.fillText("森 急 バ ス", X(-2.95), y(.72)); q.fillStyle = c1; q.font = `800 30px ${B.JP}`; q.fillText("M 1021", X(2), y(1.0) - 20 + 90); q.fillStyle = "#3a4046"; q.font = `700 24px ${B.JP}`; q.fillText("ノンステップバス", X(portas ? 1.95 : 3.1), y(.48)); }
  }, noite);
  // a lataria do lado, com o recorte das rodas: s = 1 é o lado +z; o outro é a mesma chapa vista de trás para a frente
  const F = C / 2 - .3;
  for (const s of [1, -1]) {
    const xs = new Set([-F, F]), eixos = EIXOS.map(e => e * s); for (const e of eixos) for (let i = 0; i <= 16; i++) xs.add(e - ARCO * cos(PI * i / 16)); const X = [...xs].sort((a, b) => a - b), p = [], uv = [], ix = [];
    X.forEach((x, i) => { const e = eixos.find(e => abs(x - e) < ARCO), b = e == null ? CHAO : max(CHAO, RODA + .02 + Math.sqrt(ARCO ** 2 - (x - e) ** 2)); for (const yy of [b, 2.72]) { p.push(x, yy, 0); uv.push(x / C + .5, yy / H); } if (i) { const a = i * 2 - 2; ix.push(a, a + 2, a + 3, a, a + 3, a + 1); } });
    const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); q.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(ix); q.computeVertexNormals();
    L.por(q, lateral(s < 0), B.matriz(0, 0, s * W / 2, 0, s < 0 ? PI : 0, 0));
    for (const e of EIXOS) { L.por(new THREE.CylinderGeometry(ARCO, ARCO, .5, 20, 1, true, 0, PI).rotateZ(PI / 2).rotateY(PI / 2), bor, B.matriz(e, RODA + .02, s * (W / 2 - .25))); L.bloco(e, .2, s * (W / 2 - .52), 1.3, 1.1, .04, bor); }
  }
  // frente e traseira: uma chapa abaulada, com os cantos redondos e o para-brisa inclinado
  const ponta = (s, m, recuo) => { const nx = 14, ny = 10, p = [], uv = [], ix = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx * 2 - 1, yy = CHAO + (2.72 - CHAO) * j / ny, k = sin(u * PI / 2); p.push(s * (C / 2 - .3 * pow(abs(k), 7) - recuo(yy)), yy, -s * k * W / 2); uv.push((k + 1) / 2, yy / H); if (i < nx && j < ny) { const a = j * (nx + 1) + i; ix.push(a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1); } }
    const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); q.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(ix); q.computeVertexNormals(); L.por(q, m); };
  const LF = Math.round(W * 230), HF = Math.round(H * 230), yf = (m) => HF - m * 230;
  ponta(1, desenho(LF, HF, (q, luz) => {
    if (!luz) { q.fillStyle = prata; q.fillRect(0, 0, LF, HF); q.fillStyle = c1; q.fillRect(0, yf(1.0), LF, .3 * 230); q.fillStyle = "#24282b"; q.fillRect(0, yf(.42), LF, 40); q.fillStyle = "#15171a"; q.beginPath(); q.roundRect(10, yf(2.68), LF - 20, 1.6 * 230, 26); q.fill(); }
    vidro(q, 22, yf(2.22), LF - 44, 1.06 * 230, luz, 0, 18); if (luz) { q.fillStyle = "rgba(0,0,0,.72)"; q.fillRect(0, yf(2.25), LF, 1.12 * 230); } if (!luz) { q.fillStyle = "#0f1214"; q.beginPath(); q.arc(LF * .72, yf(1.62), 19, 0, 7); q.fill(); q.beginPath(); q.roundRect(LF * .72 - 34, yf(1.54), 68, 90, 16); q.fill(); q.strokeStyle = "#0a0b0c"; q.lineWidth = 5; for (const a of [.3, .62]) { q.beginPath(); q.moveTo(LF * a, yf(1.18)); q.lineTo(LF * (a + .22), yf(1.95)); q.stroke(); } }
    led(q, 74, yf(2.6), LF - 148, .34 * 230, numero, destino, "Shibuya Sta."); for (const k of [0, 1]) { const x = k ? LF - 118 : 28; if (!luz) { q.fillStyle = "#2b3034"; q.beginPath(); q.roundRect(x - 6, yf(.9), 102, 60, 12); q.fill(); } for (const i of [0, 1]) { q.fillStyle = "#fff6dc"; q.beginPath(); q.arc(x + 24 + i * 44, yf(.77), 18, 0, 7); q.fill(); } q.fillStyle = "#ff9a2e"; q.fillRect(k ? x + 90 : x - 14, yf(.88), 10, 50); }
    if (!luz) { q.fillStyle = "#f4f6f4"; q.beginPath(); q.arc(LF / 2, yf(.82), 24, 0, 7); q.fill(); q.fillStyle = c1; q.font = `900 28px ${B.JP}`; q.textAlign = "center"; q.fillText("森", LF / 2, yf(.82) + 10); q.fillStyle = "#1f6b46"; q.fillRect(LF / 2 - 52, yf(.58), 104, 44); q.fillStyle = "#fff"; q.font = `700 15px ${B.JP}`; q.fillText("森谷 200 か", LF / 2, yf(.58) + 16); q.font = "800 23px sans-serif"; q.fillText("10-21", LF / 2, yf(.58) + 38); }
  }, noite), (yy) => yy < 1.15 ? 0 : (yy - 1.15) * .1);
  ponta(-1, desenho(LF, HF, (q, luz) => {
    if (!luz) { q.fillStyle = prata; q.fillRect(0, 0, LF, HF); q.fillStyle = c1; q.fillRect(0, yf(1.0), LF, .3 * 230); q.fillStyle = "#24282b"; q.fillRect(0, yf(.42), LF, 40); q.fillStyle = "#15171a"; q.beginPath(); q.roundRect(40, yf(2.62), LF - 80, 1.12 * 230, 18); q.fill(); q.fillStyle = "#565b60"; for (let i = 0; i < 7; i++) q.fillRect(LF * .2, yf(1.42) + i * 9, LF * .6, 4); q.fillStyle = "#1f6b46"; q.fillRect(LF / 2 - 50, yf(.62), 100, 42); q.fillStyle = "#fff"; q.font = "800 22px sans-serif"; q.textAlign = "center"; q.fillText("10-21", LF / 2, yf(.62) + 34); }
    vidro(q, 60, yf(2.2), LF - 120, .66 * 230, luz, 2, 10); led(q, 96, yf(2.56), LF - 192, .28 * 230, numero, destino); for (const k of [0, 1]) for (const [i, c] of ["#ff2a18", "#ff9a2e", "#e8ecef"].entries()) { q.fillStyle = luz && i ? "#000" : c; q.beginPath(); q.roundRect(k ? LF - 62 : 26, yf(1.36) + i * 38, 36, 33, 6); q.fill(); }
  }, noite), () => 0);
  // teto abaulado, com a caixa do ar-condicionado
  { const s = new THREE.Shape(); s.moveTo(-W / 2, 2.72); s.quadraticCurveTo(-W / 2, H - .02, -W / 2 + .3, H); s.lineTo(W / 2 - .3, H); s.quadraticCurveTo(W / 2, H - .02, W / 2, 2.72); L.por(new THREE.ExtrudeGeometry(s, { depth: C - .5, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -C / 2 + .12).rotateY(PI / 2), teto); L.bloco(-1.1, H - .02, 0, 3.1, .2, 1.7, teto); L.bloco(-1.1, H + .02, 0, 2.6, .1, 1.76, cinza); L.bloco(2.4, H - .02, 0, .8, .08, .8, cinza); }
  L.bloco(0, CHAO, 0, C - .7, .06, W - .1, bor); for (const s of [-1, 1]) L.bloco(s * (C / 2 - .16), CHAO - .04, 0, .22, .2, W - .5, bor);
  // espelhos nos braços: o da calçada é maior
  for (const [s, a] of [[-1, .34], [1, .26]]) { L.barra([C / 2 - .35, 2.6, s * (W / 2 - .08)], [C / 2 + .12, 2.42, s * (W / 2 + .2)], .02, pr); L.barra([C / 2 + .12, 2.42, s * (W / 2 + .2)], [C / 2 + .12, 2.2, s * (W / 2 + .2)], .018, pr); L.bloco(C / 2 + .12, 2.2 - a, s * (W / 2 + .2), .07, a, .2, pr); }
  L.fechar(); g.add(rodasDoOnibus()); return g;
}
