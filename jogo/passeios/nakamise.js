// Nakamise, a rua das lojas entre os portões Kaminarimon e Hōzōmon, e o que fecha a vista em volta do templo.
//
// Cada loja é um cômodo de verdade, aberto para a rua: balcão em degraus com a mercadoria, prateleiras, coisas penduradas, luz
// e alguém atendendo. São oito ramos que se alternam. À noite uma parte já baixou a porta de aço, pintada, como na rua real.
// Medidas e lugar em PLANTA.nakamise (sensoji.js). As lojas e os nomes são inventados.
//
// Por dentro nada depende do sol: a cor sai de um desenho só (atlas) com a sombra dos cantos em cada ponto, sem lâmpada nova.
import * as THREE from "three";
import * as B from "./base.js";
import { PLANTA } from "./sensoji.js";
import { criarCidade } from "./cidade.js";

const PI = Math.PI, { z0: INICIO, passo: LARG, lojas: QUANTAS, frente: FRENTE, fundo: FUNDO } = PLANTA.nakamise;
const TRAVESSA = 9; // depois de tantas lojas, uma ruazinha cruza a Nakamise
const VAO = 4.2, zDaLoja = (i) => INICIO + (i + .5) * LARG + (i >= TRAVESSA ? VAO : 0);
export const FIM = PLANTA.kaminarimon.z - 6; // até onde se anda
const RAMOS = [["人形焼", "#8f1f16", "#ffe9b0"], ["雷おこし", "#f4ecd8", "#a3201a"], ["扇子", "#24406b", "#f7efdc"], ["提灯", "#f4ecd8", "#1a1512"], ["和傘 きもの", "#5b2a63", "#fbeed8"], ["民芸玩具", "#f4ecd8", "#8f1f16"], ["手焼せんべい", "#3a2417", "#ffe3a0"], ["下駄 草履", "#1f4a3a", "#f7efdc"]];
const TINTAS = ["#c8281e", "#f2ede0", "#e2a52c", "#2f5f9f", "#3f8050", "#1c1714", "#e58aa4", "#7a4a2a", "#7d3f8c", "#c99a5b", "#8a5a34", "#f6d9b8", "#b9bec2", "#5a3a22", "#d9572a", "#fff6dc"];

// ---------- o atlas: tudo que as lojas mostram ----------
function pintarAtlas(rnd, acaso) {
  const um = (l) => l[acaso() * l.length | 0];
  return B.tela(2048, 1536, (g) => {
    const ret = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, bola = (x, y, r, c, e = 1) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, r * e, 0, 0, 7); g.fill(); };
    const escreve = (t, x, y, s, c, max) => { g.fillStyle = c; g.font = `800 ${s}px ${B.MINCHO}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, x, y, max); };
    // coisas de cada ramo, na base (x, y) com altura até h; devolve a largura
    const coisa = [
      (x, y, h) => { const w = 30; ret(x, y - h * .5, w, h * .5, um(["#d8b27a", "#f4ecd8"])); ret(x, y - h * .5, w, 7, "#a3201a"); escreve("焼", x + w / 2, y - h * .2, 15, "#7a2a18"); return w; },
      (x, y, h) => { const w = rnd(26, 40), c = um(["#c8281e", "#f2ede0", "#e2a52c", "#2f5f9f"]); ret(x, y - h * .72, w, h * .72, c); ret(x + 4, y - h * .52, w - 8, h * .26, "#fff8e6"); escreve("雷", x + w / 2, y - h * .39, 15, "#a3201a"); return w; },
      (x, y, h) => { const r = h * .62, c = um(["#c8281e", "#2f5f9f", "#f2ede0", "#e58aa4", "#3f8050", "#e2a52c"]); g.fillStyle = c; g.beginPath(); g.moveTo(x + r, y - 3); g.arc(x + r, y - 3, r, PI * 1.12, PI * 1.88); g.fill(); g.strokeStyle = "rgba(40,20,10,.5)"; g.lineWidth = 1; for (let k = 0; k < 9; k++) { const a = PI * (1.12 + k * .095); g.beginPath(); g.moveTo(x + r, y - 3); g.lineTo(x + r + Math.cos(a) * r, y - 3 + Math.sin(a) * r); g.stroke(); } bola(x + r, y - r * .72, 6, "#fff6dc"); return r * 2; },
      (x, y, h) => { const r = h * .3, c = um(["#c8281e", "#f7ecd0", "#c8281e", "#e2a52c"]); bola(x + r, y - h * .42, r, c, 1.25); ret(x + r * .5, y - h * .86, r, 5, "#1c1714"); ret(x + r * .5, y - h * .06, r, 5, "#1c1714"); escreve(um(["祭", "福", "寿"]), x + r, y - h * .42, r * 1.1, c === "#c8281e" ? "#fff6dc" : "#1c1714"); return r * 2 + 3; },
      (x, y, h) => { const w = rnd(24, 34), c = um(["#c23b5a", "#2f5d8c", "#6b4c9a", "#2d5a47", "#e8a0b4", "#d8a03c"]); ret(x, y - h * .84, w, h * .84, c); for (let k = 0; k < 8; k++) bola(x + rnd(5, w - 5), y - rnd(6, h * .78), rnd(2, 5), um(["#fff6dc", "#f0d38a", "#f7c6d2"])); return w; },
      (x, y, h) => { const r = h * .27; if (acaso() < .5) { bola(x + r, y - r, r, "#c8281e", 1.08); bola(x + r, y - r * 1.15, r * .6, "#f6d9b8", .8); bola(x + r * .75, y - r * 1.2, 2.6, "#1c1714"); bola(x + r * 1.25, y - r * 1.2, 2.6, "#1c1714"); } else { ret(x + r * .5, y - h * .5, r, h * .5, um(["#c8281e", "#3f8050", "#2f5f9f"])); bola(x + r, y - h * .58, r * .72, "#f6d9b8"); g.fillStyle = "#1c1714"; g.beginPath(); g.arc(x + r, y - h * .61, r * .72, PI, 0); g.fill(); } return r * 2 + 2; },
      (x, y, h) => { const w = 34; ret(x, y - h * .74, w, h * .74, "rgba(220,235,235,.55)"); for (let k = 0; k < 14; k++) bola(x + rnd(6, w - 6), y - rnd(5, h * .6), 6, um(["#a9642c", "#c98a4a", "#6b3a1c"]), .6); ret(x - 1, y - h * .82, w + 2, 8, "#c8281e"); return w; },
      (x, y, h) => { const w = 36; for (const o of [0, 18]) { bola(x + 8 + o, y - h * .3, 8, um(["#b9854e", "#8a5a34", "#1c1714"]), 2); g.strokeStyle = um(["#c8281e", "#7d3f8c", "#f2ede0"]); g.lineWidth = 3.5; g.beginPath(); g.moveTo(x + 2 + o, y - h * .24); g.lineTo(x + 8 + o, y - h * .46); g.lineTo(x + 14 + o, y - h * .24); g.stroke(); } return w; },
    ];
    for (let k = 0; k < 8; k++) { const X = k * 256; g.save(); g.beginPath(); g.rect(X, 0, 256, 512); g.clip();
      // parede do fundo, com quatro prateleiras
      const p = g.createLinearGradient(0, 0, 0, 256); p.addColorStop(0, "#e9d3a4"); p.addColorStop(1, "#8a6238"); g.fillStyle = p; g.fillRect(X, 0, 256, 256); for (let j = 0; j < 4; j++) { const y = 60 + j * 62; ret(X, y - 54, 256, 8, "rgba(50,25,10,.28)"); for (let x = X + 4; x < X + 240;) x += coisa[k](x, y, 50) + rnd(2, 7); ret(X, y, 256, 6, "#5a3a22"); ret(X, y + 6, 256, 4, "rgba(30,14,6,.4)"); }
      // o balcão visto de cima: bandejas de madeira ou laca cheias
      ret(X, 256, 256, 256, "#7a5232"); for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const x = X + 5 + i * 84, y = 261 + j * 84; ret(x, y, 78, 78, (i + j) % 2 ? "#a3201a" : "#c99a5b"); ret(x + 4, y + 4, 70, 70, (i + j) % 2 ? "#5c120d" : "#8a5a34"); if (k === 0 || k === 6) for (let a = 0; a < 16; a++) { bola(x + 14 + a % 4 * 17, y + 14 + (a >> 2) * 17, 8, k ? "#b06a30" : "#c98a4a"); bola(x + 12 + a % 4 * 17, y + 12 + (a >> 2) * 17, 4, k ? "#d89a55" : "#e9b87a"); } else { let a = x + 6; while (a < x + 48) a += coisa[k](a, y + 40, 32) + 2; a = x + 6; while (a < x + 48) a += coisa[k](a, y + 74, 30) + 2; } ret(x + 44, y + 58, 26, 14, "#fffaf0"); escreve("¥" + um([300, 500, 800, 1200]), x + 57, y + 66, 10, "#a3201a"); }
      g.restore(); }
    // letreiros de cima (512 × 128)
    RAMOS.forEach(([t, f, c], k) => { const x = k % 4 * 512, y = 512 + (k >> 2) * 128; ret(x, y, 512, 128, f); g.strokeStyle = c; g.lineWidth = 6; g.strokeRect(x + 10, y + 10, 492, 108); escreve(t, x + 256, y + 68, 78, c, 420); });
    // portas de aço pintadas (512 × 256): o Fuji, o portão, uma onda e um festival
    for (let k = 0; k < 4; k++) { const x = k * 512, y = 768; g.save(); g.beginPath(); g.rect(x, y, 512, 256); g.clip(); const s = g.createLinearGradient(0, y, 0, y + 256); [["#f2b880", "#f6e2b8"], ["#24406b", "#c9b48a"], ["#e9e2cc", "#c9d6d2"], ["#1f2a4a", "#6b4c7a"]][k].forEach((c, i) => s.addColorStop(i, c)); g.fillStyle = s; g.fillRect(x, y, 512, 256);
      if (k === 0) { bola(x + 390, y + 70, 34, "#c8281e"); g.fillStyle = "#3d5a86"; g.beginPath(); g.moveTo(x + 30, y + 256); g.quadraticCurveTo(x + 170, y + 190, x + 226, y + 70); g.lineTo(x + 270, y + 70); g.quadraticCurveTo(x + 320, y + 190, x + 480, y + 256); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(x + 226, y + 70); g.lineTo(x + 270, y + 70); g.lineTo(x + 300, y + 128); g.lineTo(x + 268, y + 112); g.lineTo(x + 248, y + 134); g.lineTo(x + 226, y + 110); g.lineTo(x + 196, y + 130); g.fill(); }
      if (k === 1) { ret(x + 120, y + 150, 24, 106, "#c8281e"); ret(x + 368, y + 150, 24, 106, "#c8281e"); ret(x + 90, y + 120, 332, 34, "#a3201a"); g.fillStyle = "#4c5358"; g.beginPath(); g.moveTo(x + 40, y + 122); g.quadraticCurveTo(x + 130, y + 90, x + 170, y + 40); g.lineTo(x + 342, y + 40); g.quadraticCurveTo(x + 382, y + 90, x + 472, y + 122); g.fill(); bola(x + 256, y + 200, 42, "#d8342a", 1.15); escreve("雷門", x + 256, y + 200, 34, "#1c1714"); }
      if (k === 2) for (let j = 0; j < 4; j++) for (let i = -1; i < 6; i++) { const a = x + i * 104 + (j % 2) * 52, b = y + 120 + j * 44; for (const [r, c] of [[60, "#24568c"], [46, "#f2ede0"], [34, "#3f7fb4"], [20, "#f2ede0"]]) { g.fillStyle = c; g.beginPath(); g.arc(a, b + 20, r, PI, 0); g.fill(); } }
      if (k === 3) { for (let i = 0; i < 7; i++) { bola(x + 40 + i * 72, y + 60 + (i % 2) * 14, 22, i % 2 ? "#ffd58a" : "#e8442e", 1.2); } for (let i = 0; i < 9; i++) { const a = x + 40 + i * 54; ret(a - 16, y + 180, 32, 80, ["#2f5f9f", "#c8281e", "#f2ede0"][i % 3]); bola(a, y + 164, 16, "#f0c5a6"); ret(a - 16, y + 148, 32, 9, "#fff"); } }
      for (let j = 0; j < 256; j += 12) { ret(x, y + j, 512, 2, "rgba(0,0,0,.24)"); ret(x, y + j + 2, 512, 2, "rgba(255,255,255,.14)"); } g.restore(); }
    // panos (noren) e cores lisas
    for (let k = 0; k < 8; k++) { const x = k * 256, y = 1024, [t, f] = RAMOS[k], fundo = f === "#f4ecd8" ? "#24406b" : f; ret(x, y, 256, 256, fundo); escreve([...t][0], x + 64, y + 128, 92, "#fff6dc"); escreve([...t][1] || "屋", x + 192, y + 128, 92, "#fff6dc"); ret(x + 126, y + 60, 4, 196, "rgba(0,0,0,.55)"); }
    TINTAS.forEach((c, i) => { ret(i * 128, 1280, 128, 128, c); }); ret(0, 1408, 2048, 128, "#6b4a30"); for (let i = 0; i < 128; i++) ret(i * 16, 1408, rnd(1, 3), 128, "rgba(20,8,2,.35)");
  });
}
const cela = (x, y, w, h) => [x / 2048, 1 - (y + h) / 1536, w / 2048, h / 1536], TINTA = (i) => cela(i % 16 * 128 + 40, 1320, 40, 40), MADEIRA = cela(0, 1412, 1200, 120);

// K: { cena, L, T, M, tinta, luzente, noite, tarde, neve, rnd, acaso }. Devolve quem atende e quem compra (para gente.js) e o que não se atravessa.
export function montarNakamise({ cena, L, T, M, luzente, tinta, noite, tarde, neve, rnd, acaso, esboco }) {
  const mapa = B.textura(pintarAtlas(rnd, acaso)), mLoja = new THREE.MeshBasicMaterial({ map: mapa, vertexColors: true, color: new THREE.Color(1, 1, 1).multiplyScalar(noite ? 1.12 : tarde ? .92 : 1) });
  const atende = [], compra = [], lotes = new Map(), cor = new THREE.Color();
  // junta as peças por trecho da rua, para o que está fora da vista não ser desenhado
  let trecho = null; const em = (g, mx, [u, v, w, h], luz = 1, sombra = 0) => { g = g.index ? g.toNonIndexed() : g; const uv = g.attributes.uv, p = g.attributes.position, c = new Float32Array(p.count * 3); g.computeBoundingBox(); const { min, max } = g.boundingBox; for (let i = 0; i < p.count; i++) { uv.setXY(i, u + uv.getX(i) * w, v + uv.getY(i) * h); const n = g.attributes.normal, k = luz * (1 - sombra * (1 - (p.getY(i) - min.y) / Math.max(.001, max.y - min.y))) * (.78 + .22 * Math.max(0, n.getY(i)) + .1 * Math.max(0, n.getZ(i))); c.set([k, k * (noite ? .94 : .97), k * (noite ? .84 : .92)], i * 3); } g.setAttribute("color", new THREE.BufferAttribute(c, 3)); trecho.push(g.applyMatrix4(mx)); };
  function loja(s, i, k, fechada) {
    const F = B.matriz(s * FRENTE, .1, zDaLoja(i), 0, -s * PI / 2, 0), m = (...a) => F.clone().multiply(B.matriz(...a)), W = LARG - .22, face = (x, y, z, w, h, c, o = {}) => em(new THREE.PlaneGeometry(w, h), m(x, y, z, o.rx || 0, o.ry || 0), c, o.luz ?? 1, o.sombra ?? 0), caixa = (x, y, z, w, h, d, c, luz = 1) => em(new THREE.BoxGeometry(w, h, d), m(x, y + h / 2, z), c, luz);
    const letreiro = cela(k % 4 * 512, 512 + (k >> 2) * 128, 512, 128); caixa(0, 2.62, .16, W, .62, .3, TINTA(5), .8); face(0, 2.93, .32, W - .12, .54, letreiro, { luz: noite ? 1.3 : 1.05 });
    if (fechada) { face(0, 1.31, -.12, W, 2.62, cela((i + (s > 0 ? 1 : 3)) % 4 * 512, 768, 512, 256), { luz: .62, sombra: .3 }); return; }
    const fundo = cela(k * 256, 0, 256, 256), mesa = cela(k * 256, 256, 256, 256);
    face(0, 1.35, -FUNDO + .5, W, 2.7, fundo, { luz: 1.02, sombra: .35 }); for (const t of [-1, 1]) face(t * W / 2, 1.35, -FUNDO / 2 + .25, FUNDO - .5, 2.7, fundo, { ry: -t * PI / 2, luz: .82, sombra: .4 }); face(0, .012, -FUNDO / 2 + .25, W, FUNDO - .5, MADEIRA, { rx: -PI / 2, luz: .5 }); face(0, 2.69, -FUNDO / 2 + .25, W, FUNDO - .5, TINTA(15), { rx: PI / 2, luz: .8 });
    for (const z of [-1, -2.6]) { caixa(0, 2.6, z, W * .7, .05, .16, TINTA(15), 1.7); } // luminárias
    // balcão em três degraus, com corredor de um lado para quem atende
    const lado = i % 2 ? 1 : -1, w = W - .7, x = lado * .32; [[.62, -.32, .72], [.84, -.95, .56], [1.06, -1.48, .5]].forEach(([y, z, d], j) => { caixa(x, 0, z, w, y - .02, d, MADEIRA, .8 - j * .08); face(x, y, z, w, d, [mesa[0], mesa[1] + mesa[3] * (2 - j) / 3, mesa[2], mesa[3] / 3], { rx: -PI / 2, luz: 1.12 }); face(x, y / 2 + .1, z + d / 2 + .006, w, y * .55, cela(k * 256, 1100, 256, 100), { luz: .85 }); });
    // mercadoria com volume
    const poe = { bola: (a, y, z, r, c, e = 1) => em(new THREE.SphereGeometry(r, 9, 6), m(a, y, z, 0, 0, 0, 1, e, 1), TINTA(c)), rolo: (a, y, z, r, h, c, o = 9) => em(new THREE.CylinderGeometry(r, r, h, o), m(a, y + h / 2, z), TINTA(c)), cx: (a, y, z, q, h, d, c, g = 0) => em(new THREE.BoxGeometry(q, h, d), m(a, y + h / 2, z, 0, g, 0), TINTA(c)) };
    for (const [y, z] of [[.62, -.3], [.84, -.95], [1.06, -1.48]]) for (let j = 0; j < 8; j++) { const a = x + (j / 7 - .5) * (w - .4);
      if (k === 0 || k === 1) { for (let n = 0; n < 1 + (j + i) % 3; n++) poe.cx(a, y + n * .075, z, .24, .07, .18, n % 2 ? 1 : [0, 2, 3, 11][(j + n) % 4], rnd(-.08, .08)); }
      else if (k === 2) em(new THREE.CircleGeometry(.15, 9, .5, 2.14), m(a, y + .02, z, -.35, 0), TINTA([0, 3, 1, 6, 4, 2][j % 6]), 1.1);
      else if (k === 3) { poe.bola(a, y + .16, z, .12, [0, 15, 0, 2][j % 4], 1.25); poe.rolo(a, y + .3, z, .05, .03, 5); }
      else if (k === 4) { poe.rolo(a, y, z, .05, .32, [8, 0, 3, 4][j % 4], 7); poe.cx(a, y, z + .12, .2, .05, .12, [6, 3, 8, 2][j % 4]); }
      else if (k === 5) { if (j % 2) { poe.bola(a, y + .1, z, .1, 0, 1.06); poe.bola(a, y + .12, z + .045, .065, 11, .8); } else { poe.rolo(a, y, z, .045, .17, [0, 4, 3][j % 3], 8); poe.bola(a, y + .23, z, .065, 11); poe.bola(a, y + .25, z - .012, .066, 5); } }
      else if (k === 6) { poe.rolo(a, y, z, .1, .2, 9, 10); poe.rolo(a, y + .2, z, .105, .035, 0, 10); }
      else for (const o of [-.055, .055]) { poe.cx(a + o, y + .04, z, .085, .025, .22, [10, 5, 9][j % 3]); poe.cx(a + o, y, z + .05, .08, .04, .025, 13); poe.cx(a + o, y + .065, z - .02, .07, .012, .025, [0, 8, 1][j % 3], .5); } }
    // o que fica pendurado na boca da loja
    for (let j = 0; j < 7; j++) { const a = (j / 6 - .5) * (W - .3), y = 2.36; if (k === 3 || k === 0) { em(new THREE.SphereGeometry(.13, 10, 8), m(a, y - .02, .02, 0, 0, 0, 1, 1.25, 1), TINTA(j % 2 ? 0 : 15), noite ? 1.5 : 1.05); } else if (k === 4) { if (j % 2 === 0) em(new THREE.ConeGeometry(.42, .2, 12, 1, true), m(a, y - .08, -.3, 2.6 + (j % 3) * .2, 0), TINTA([0, 8, 6, 3][j >> 1])); } else if (k === 2) em(new THREE.CircleGeometry(.2, 9, .5, 2.14), m(a, y - .2, 0), TINTA([3, 0, 1, 6][j % 4])); else if (k === 5) { em(new THREE.SphereGeometry(.11, 9, 7), m(a, y - .02, 0, 0, 0, 0, 1, 1.2, .5), TINTA([1, 0, 11, 15][j % 4])); } else if (j < 1) face(0, y - .02, .02, W, .46, cela(k * 256, 1024, 256, 256)); }
    // caixa e prateleira de quem atende
    caixa(-lado * (W / 2 - .32), 0, -1.9, .5, .92, .5, MADEIRA, .7); caixa(-lado * (W / 2 - .32), .92, -1.9, .3, .22, .3, TINTA(12));
    const p = (a, z) => { const v = new THREE.Vector3(a, 0, z).applyMatrix4(F); return [v.x, v.z]; }; atende.push([...p(x + rnd(-.5, .5), -2.35), .1, -s * PI / 2]); if (acaso() < (noite ? .3 : .55)) { const [a, b] = p(x + rnd(-.7, .7), .62); compra.push([a, b, 0, s * PI / 2 + rnd(-.25, .25)]); }
  }
  const G = (l) => { const g = B.criarLotes(cena), todas = l; for (const q of todas) g.por(q, mLoja, null, { sombra: false }); g.fechar(); };
  for (const s of [-1, 1]) for (let b = 0; b < QUANTAS; b += 9) { trecho = []; for (let i = b; i < b + 9; i++) loja(s, i, (i * 3 + (s > 0 ? 0 : 4)) % 8, noite && ![4, 11].includes(s > 0 ? i : i + 5)); G(trecho); }
  // a construção: pilares, laje, telhado de cobre, globos de luz e os fundos
  const globo = noite ? luzente(0xfff0d0, 2.2) : tinta(0xf4f1ea, .4), mAr = tinta(0xc9ccce, .6);
  for (const s of [-1, 1]) for (let b = 0; b < 2; b++) { const a = zDaLoja(b * 9) - LARG / 2, c = zDaLoja(b * 9 + 8) + LARG / 2, zm = (a + c) / 2, C = c - a, X = s * (FRENTE + FUNDO / 2);
    T.bloco(X, 0, zm, FUNDO, .1, C, M.pedra, { metros: 2 }); T.bloco(s * (FRENTE + FUNDO - .1), .1, zm, .2, 3.3, C, M.branco); for (const e of [a, c]) { T.bloco(X, .1, e, FUNDO, 3.3, .16, M.vermE); } T.bloco(X, 3.36, zm, FUNDO + .3, .16, C + .2, M.vermE); T.bloco(s * (FRENTE - .3), 3.34, zm, .9, .12, C + .3, M.verm);
    if (!esboco) { T.por(B.telhado(C + 1, FUNDO + 1.9, 1.75, { bico: .12, topo: .86, passos: 6 }), M.cobre, B.matriz(X, 3.5, zm, 0, PI / 2, 0), { metros: 2 }); T.bloco(X, 5.2, zm, .3, .22, C * .86, M.cumeC); }
    for (let i = 0; i <= 9; i++) { const z = a + i * LARG; T.bloco(s * (FRENTE + .02), .1, z, .24, 3.3, .22, M.verm); if (!esboco) T.bloco(s * (FRENTE - .32), 3.46, z, .5, .5, .1, M.verm); T.por(new THREE.SphereGeometry(.17, 12, 9), globo, B.matriz(s * (FRENTE - (esboco ? .98 : .5)), 3.18, z)); T.cilindro(s * (FRENTE - (esboco ? .98 : .5)), 3.3, z, .02, .02, .1, M.ferro);
      if (i < 9 && !esboco) { const f = s * (FRENTE + FUNDO); T.bloco(f, .1, z + 1, .08, 2.1, .9, M.porta); T.bloco(f, 1.5, z + 2.4, .06, .8, 1, M.grade); if (i % 2) { T.bloco(f + s * .22, .25, z + 2.4, .36, .62, .82, mAr); T.cilindro(f + s * .42, .56, z + 2.4, .22, .22, .02, M.ferro, { rz: PI / 2, lados: 14 }); } T.bloco(f, .1, z, .16, 3.3, .14, M.verm); } }
    }
  // enfeites da estação, em arcos por cima da rua
  const flor = tinta(neve ? 0xffffff : tarde ? 0xe08a5a : 0xf0a8bc, .9), verde = tinta(0x55763c, .9), fio = tinta(0x2f3b52, .6); for (let i = 1; i < QUANTAS; i += 3) { const z = zDaLoja(i) + LARG / 2; for (let k = 0; k < 8; k++) { const f = (u) => [(u * 2 - 1) * (FRENTE - .3), 3.6 + Math.sin(u * PI) * 1.5, z]; T.barra(f(k / 8), f((k + 1) / 8), .035, fio); for (const o of [0, .5]) { const [x, y] = f((k + o) / 8); T.por(new THREE.IcosahedronGeometry(.13, 0), (k + o * 2) % 3 ? flor : verde, B.matriz(x + rnd(-.1, .1), y + rnd(-.16, .05), z + rnd(-.1, .1), rnd(0, 3))); } } }
  // a travessa: calçamento, muretas e uma loja de cada lado ao fundo; a vista para nos prédios
  const zT = INICIO + TRAVESSA * LARG + VAO / 2; for (const s of [-1, 1]) for (const o of [-.9, .9]) T.bloco(s * (FRENTE + 1.6), 0, zT + o, .16, .85, .16, M.pedra);
  for (const s of [-1, 1]) { T.barra([s * (FRENTE + 1.6), .7, zT - .9], [s * (FRENTE + 1.6), .7, zT + .9], .03, M.ferro); T.barra([s * (FRENTE + 1.6), .7, zT - .9], [s * (FRENTE + 1.6), .7, zT - VAO / 2], .03, M.ferro); T.barra([s * (FRENTE + 1.6), .7, zT + .9], [s * (FRENTE + 1.6), .7, zT + VAO / 2], .03, M.ferro); }
  // a lanterna do Kaminarimon
  { const { x, z } = PLANTA.kaminarimon, y = 1.75; T.por(B.geoLanterna(1.6, 3.7, true), new THREE.MeshStandardMaterial({ map: B.texLanterna("雷門", "#c9281c", "#120d0b", "#1c1511"), roughness: .75, emissive: 0xff3a1c, emissiveIntensity: noite ? .5 : .14 }), B.matriz(x, y, z, 0, -PI / 2, 0)); B.fundoDeLanterna(T, x, y, z, 1.6, { ouro: M.ouro, escuro: M.preto }); T.cilindro(x, y + 3.66, z, .8, .9, .24, M.ouro, { lados: 28 }); }
  return { atende, compra };
}

// ---------- a cidade em volta: fileiras de prédios com lojas no térreo, na beira do terreno, e a avenida depois do Kaminarimon ----------
export function montarBairro({ cena, L, T, noite, tarde, neve, rnd, acaso, tinta, esboco }) {
  const C = criarCidade(cena, L, { rnd, acaso, noite, tarde, neve }), baixo = { alto: [9, 21], larg: [8, 14], placas: 1, topos: .12 }, [xt, x1, z0, z1] = PLANTA.terreno, x0 = esboco ? -146 : xt, asfalto = tinta(neve ? 0xcfd6dc : 0x55565a, .95), guia = tinta(neve ? 0xe6ebf0 : 0xa9a69e, .95), zK = PLANTA.kaminarimon.z;
  C.fila([x0 - 11, z1 + 20], [x0 - 11, z0 - 12], 12, baixo); C.fila([x1 + 11, z0 - 12], [x1 + 11, z1 + 12], 12, baixo); C.fila([x0 - 11, z0 - 11], [x1 + 11, z0 - 11], 12, baixo);
  if (!esboco) C.fila([x1 + 11, 108], [50, 108], 11, { ...baixo, alto: [8, 15] }); if (!esboco) C.fila([50, 88], [13.6, 88], 11, { ...baixo, alto: [8, 15] }); C.fila([esboco ? -34 : -13.6, 97], [x0 - 11, 97], 11, { ...baixo, alto: [8, 15] });
  // a rua das lojas tem prédios atrás, dos dois lados, até a avenida; e a avenida fecha com uma fileira alta
  if (!esboco) C.fila([12.6, 90], [12.6, zK - 4], 11, { ...baixo, alto: [8, 13], placas: 0 }); if (!esboco) C.fila([-12.6, zK - 4], [-12.6, 99], 11, { ...baixo, alto: [8, 13], placas: 0 });
  C.fila([esboco ? -31 : -7.4, zK + 3], [-70, zK + 3], 12, baixo); C.fila([70, zK + 3], [esboco ? 31 : 7.4, zK + 3], 12, baixo); C.fila([-70, zK + 3 - 12], [-70, zK + 3], 12, baixo);
  C.fila([80, zK + 30], [-80, zK + 30], 14, { alto: [16, 34], larg: [9, 16], placas: 2, topos: .4 });
  T.bloco(0, -.185, zK + 17, 190, .2, 17, asfalto); for (const z of [zK + 7, zK + 27.4]) T.bloco(0, -.14, z, 190, .22, 4.4, guia); for (let i = -20; i <= 20; i++) T.bloco(i * 4.4, .016, zK + 17, 2.2, .01, .16, tinta(0xe9e6de, .9)); for (let i = 0; i < 9; i++) T.bloco(-4.4 + i * 1.1, .016, zK + 17, .55, .012, 14, tinta(0xe9e6de, .9)); // avenida, faixa e calçadas
  for (const [x, z, w, d] of [[x0 - 5, -15, 8, 230], [x1 + 5, -15, 8, 230], [-14, z0 - 5, 200, 8]]) T.bloco(x, -.185, z, w, .2, d, asfalto);
  return C;
}
