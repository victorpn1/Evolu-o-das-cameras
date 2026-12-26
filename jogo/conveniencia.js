// A loja de conveniência da rua, à esquerda da oficina: não se entra (a porta está fechada para a limpeza do chão), mas do
// vidro se vê tudo: revistas, gôndolas, geladeira de bebidas, balcão com o atendente. A marca e os produtos são inventados.
// Lugar: CONVENIENCIA, em escada.js. A luz de dentro é assada na montagem (assado.js), sem lâmpada nova na rua.
import * as THREE from "three";
import { GLTFLoader } from "./vendor/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "./vendor/addons/libs/meshopt_decoder.module.js";
import { CONVENIENCIA } from "./escada.js";
import { gerador } from "./estoque.js";
import { criarAssado } from "./assado.js";
import { estatua } from "./corpos.js";
import { tela, textura, JP } from "./passeios/base.js";

const AZUL = "#1273c4", SOL = "#ffc62e";
// lugar dos modelos prontos (modelos/rua): [arquivo, x, z, giro]; na calçada, também [largura, fundo] do obstáculo
const PRONTOS = [["copiadora", -8.6, 4.62, Math.PI], ["caixa-eletronico", -11.92, 4.55, Math.PI / 2], ["freezer", -9.35, -.42, 0], ["lixeiras", -9.7, 5.72, 0, 1.4, .5]];

export function montarConveniencia(escada) {
  const { x0, x1, z: zf, y, alto, fundo } = CONVENIENCIA, W = x1 - x0, xm = (x0 + x1) / 2, zv = zf - .07, zb = zf - fundo + .15, yt = y + 2.72; // zv: o vidro; zb: parede do fundo
  const acaso = gerador(0x24a0), rnd = (a, b) => a + acaso() * (b - a), um = (l) => l[acaso() * l.length | 0];
  const porta = [-7.75, -6.15], xBalcao = -5.72, xDentro = -4.98; // vão da porta; frente do balcão; parede atrás do atendente
  const luzes = []; for (const x of [-11.2, -9.2, -7.2, -5.5]) for (const z of [4.1, 2.1, .1]) luzes.push({ x, y: yt - .08, z, cor: 0xfafdff, forca: 1.05 });
  const A = criarAssado({ luzes, ambiente: 0x9aa0a2, alcance: .9 });

  // ---------- figuras ----------
  const pinta = (w, h, f) => textura(tela(w, h, f)), figura = (w, h, f, o) => A.mat(pinta(w, h, f), o);
  const letra = (c, t, x, yy, tam, cor = "#fff", al = "center", max, peso = 900) => { c.font = `${peso} ${tam}px ${JP}`; c.fillStyle = cor; c.textAlign = al; c.textBaseline = "middle"; c.fillText(t, x, yy, max); };
  const emPe = (c, t, x, yy, passo, cor) => [...t].forEach((l, i) => letra(c, l, x, yy + i * passo, passo * .92, cor));
  const logo = (c, x, yy, r) => { c.fillStyle = SOL; c.beginPath(); c.arc(x + r * .35, yy - r * .25, r * .55, 0, 7); c.fill(); c.fillStyle = "#fff"; for (const [a, b, s] of [[-.55, .2, .4], [-.1, 0, .52], [.4, .22, .4]]) { c.beginPath(); c.arc(x + a * r, yy + b * r, s * r, 0, 7); c.fill(); } c.fillRect(x - r * .55, yy + r * .2, r * .95, r * .41); };
  // Prateleira em figura: 8 × 8 produtos de 128 px. Linhas: 0 salgadinho, 1 macarrão, 2 doces, 3 onigiri, 4 bentô, 5 revistas, 6 cigarros, 7 pães
  const CORES = ["#d8322a", "#f0a01e", "#2f8a45", "#1f5fae", "#7a3a8f", "#e9e2cc", "#3a2a22", "#e8628c"], C = 128;
  const produtos = figura(1024, 1024, (c) => {
    for (let l = 0; l < 8; l++) for (let i = 0; i < 8; i++) {
      const X = i * C, Y = l * C, cor = CORES[(i + l * 3) % 8], claro = cor === "#e9e2cc", tinta = claro ? "#b3211c" : "#fff"; c.save(); c.beginPath(); c.rect(X, Y, C, C); c.clip(); c.translate(X, Y); c.fillStyle = cor; c.fillRect(0, 0, C, C);
      const brilho = () => { const g = c.createLinearGradient(0, 0, C, 0); g.addColorStop(0, "rgba(0,0,0,.35)"); g.addColorStop(.2, "rgba(255,255,255,.22)"); g.addColorStop(.5, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(0,0,0,.35)"); c.fillStyle = g; c.fillRect(0, 0, C, C); };
      if (l === 0) { c.fillStyle = "rgba(255,255,255,.9)"; c.beginPath(); c.ellipse(64, 46, 52, 26, -.12, 0, 7); c.fill(); letra(c, ["うすしお", "のり塩", "えび", "コーン", "チーズ", "海苔", "黒胡椒", "梅味"][i], 64, 47, 32, cor === "#e9e2cc" ? "#b3211c" : cor, "center", 92); for (let k = 0; k < 7; k++) { c.fillStyle = ["#f2c55a", "#e9ab3c"][k % 2]; c.beginPath(); c.ellipse(22 + k * 14, 98 + (k * 5) % 9, 14, 9, k, 0, 7); c.fill(); } brilho(); }
      else if (l === 1) { c.fillStyle = "#fdfaf0"; c.fillRect(0, 0, C, 18); c.fillRect(0, 104, C, 24); c.fillStyle = "#fff"; c.beginPath(); c.arc(64, 62, 36, 0, 7); c.fill(); letra(c, ["醤油", "味噌", "塩", "海鮮", "豚骨", "狸", "担々", "天麩羅"][i], 64, 64, 34, cor === "#e9e2cc" ? "#b3211c" : cor, "center", 64); brilho(); }
      else if (l === 2) { c.fillStyle = "rgba(255,255,255,.18)"; c.fillRect(0, 0, C, 34); letra(c, ["チョコ", "ガム", "飴", "ビスケ", "グミ", "クッキー", "カカオ", "いちご"][i], 64, 50, 34, tinta, "center", 110); c.fillStyle = ["#5a2c16", "#fff", "#ffd75a"][i % 3]; for (let k = 0; k < 3; k++) c.fillRect(18 + k * 33, 80, 26, 26); }
      else if (l === 3) { c.fillStyle = "#eef1ec"; c.fillRect(0, 0, C, C); c.fillStyle = "#23281f"; c.beginPath(); c.moveTo(64, 10); c.lineTo(120, 116); c.lineTo(8, 116); c.closePath(); c.fill(); c.fillStyle = "#fbfbf6"; c.beginPath(); c.moveTo(64, 10); c.lineTo(84, 48); c.lineTo(44, 48); c.fill(); c.fillStyle = cor; c.fillRect(38, 62, 52, 38); letra(c, ["鮭", "梅", "昆布", "明太", "おかか", "ツナ", "焼肉", "五目"][i], 64, 82, 26, tinta, "center", 48); }
      else if (l === 4) { c.fillStyle = "#17120f"; c.fillRect(0, 0, C, C); c.fillStyle = "#f7f4ea"; c.fillRect(8, 8, 60, 112); c.fillStyle = "#c3261c"; c.beginPath(); c.arc(38, 64, 9, 0, 7); c.fill(); c.fillStyle = ["#a5652a", "#e0a13a", "#c8553a"][i % 3]; c.fillRect(74, 8, 46, 58); c.fillStyle = "#4f8a3a"; c.fillRect(74, 72, 22, 48); c.fillStyle = "#f2c62e"; c.fillRect(99, 72, 21, 48); c.fillStyle = "#ffe14d"; c.fillRect(14, 92, 48, 22); letra(c, ["¥498", "¥540", "¥430"][i % 3], 38, 104, 19, "#b3211c"); }
      else if (l === 5) { const g = c.createLinearGradient(0, 0, 0, C); g.addColorStop(0, cor); g.addColorStop(1, CORES[(i * 3 + 5) % 8]); c.fillStyle = g; c.fillRect(0, 0, C, C); c.fillStyle = "#e6bd98"; c.beginPath(); c.arc(64, 70, 24, 0, 7); c.fill(); c.fillStyle = "#20150f"; c.beginPath(); c.arc(64, 60, 27, Math.PI, 0); c.fill(); c.fillStyle = CORES[(i + 3) % 8]; c.fillRect(30, 94, 68, 34); letra(c, ["写真", "旅人", "週刊", "鉄道", "料理", "CAMERA", "音楽", "街"][i], 64, 22, 34, "#fff", "center", 118); c.fillStyle = "rgba(255,255,255,.85)"; for (let k = 0; k < 3; k++) c.fillRect(6, 52 + k * 14, 26, 5); }
      else if (l === 6) { c.fillStyle = i % 2 ? "#f3f1ea" : cor; c.fillRect(0, 0, C, C); c.fillStyle = i % 2 ? cor : "#f3f1ea"; c.fillRect(0, 30, C, 34); letra(c, "" + (101 + i * 7), 64, 98, 36, i % 2 ? "#222" : "#fff"); }
      else { c.fillStyle = "#f6ecd4"; c.fillRect(0, 0, C, C); c.fillStyle = ["#c98a45", "#dba358", "#a9662c"][i % 3]; c.beginPath(); c.ellipse(64, 74, 48, 34, 0, 0, 7); c.fill(); c.fillStyle = "rgba(255,240,200,.5)"; c.beginPath(); c.ellipse(52, 62, 24, 10, -.3, 0, 7); c.fill(); c.fillStyle = cor; c.fillRect(0, 0, C, 28); letra(c, ["メロンパン", "あんぱん", "食パン", "カレー", "クリーム", "ロール", "ソーセージ", "蒸しパン"][i], 64, 15, 22, tinta, "center", 118); }
      c.restore();
    }
  });
  const uvDe = (l, i) => [i / 8 + .004, 1 - (l + 1) / 8 + .004, (i + 1) / 8 - .004, 1 - l / 8 - .004];
  const M = {
    cor: A.mat(),
    piso: figura(512, 512, (c) => { c.fillStyle = "#e9e8e2"; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 1500; i++) { c.fillStyle = um(["#dcdad2", "#f4f3ee", "#cfccc2"]); c.fillRect(rnd(0, 512), rnd(0, 512), 3, 3); } c.strokeStyle = "#c2bfb5"; c.lineWidth = 3; c.strokeRect(0, 0, 512, 512); c.strokeRect(0, 0, 256, 512); c.strokeRect(0, 0, 512, 256); }, { metros: 1.2 }),
    forro: figura(256, 256, (c) => { c.fillStyle = "#f1f2f0"; c.fillRect(0, 0, 256, 256); c.strokeStyle = "#c9cbc8"; c.lineWidth = 4; c.strokeRect(0, 0, 256, 256); }, { metros: .6 }),
  };
  const G = { luz: 2 }, B = (a, b, c, d, e, f, cor, o = {}) => A.caixa(M.cor, a, b, y + c, y + d, e, f, { cor, ...o });

  // ---------- a sala ----------
  A.folha(M.piso, "+y", xm, y + .004, (zf + zb) / 2, W, zf - zb, { sub: .28 }); A.folha(M.forro, "-y", xm, yt, (zf + zb) / 2, W, zf - zb, { sub: .5, ganho: .95 });
  for (const [d, x] of [["+x", x0 + .01], ["-x", x1 - .01]]) A.folha(M.cor, d, x, y + 1.36, (zf + zb) / 2, zf - zb, 2.72, { cor: 0xf0f1ee, sub: .4 }); A.folha(M.cor, "+z", xm, y + 1.36, zb, W, 2.72, { cor: 0xf0f1ee, sub: .5 });
  A.folha(M.cor, "-y", xm, y + alto - .01, zf - .05, W, .12, { cor: 0x9aa0a4 });
  for (const x of [-11.2, -9.2, -7.2, -5.5]) for (const z of [4.1, 2.1, .1]) A.caixa(M.cor, x - .55, x + .55, yt - .02, yt, z - .09, z + .09, { cor: 0xffffff, ganho: 1.8, ...G, faces: "xXyzZ" });
  // faixa azul da casa, no alto das paredes
  for (const [d, x] of [["+x", x0 + .02], ["-x", x1 - .02]]) { A.folha(M.cor, d, x, y + 2.42, (zf + zb) / 2, zf - zb, .3, { cor: AZUL, sub: .5 }); A.folha(M.cor, d, x + (d === "+x" ? .002 : -.002), y + 2.245, (zf + zb) / 2, zf - zb, .05, { cor: SOL, sub: .5 }); }

  // ---------- mercadoria ----------
  // Uma fila de produtos numa prateleira. dir: para onde a frente olha; (x, z): ponta esquerda de quem olha; comp: comprimento
  function fila(dir, x, z, yy, comp, linha, larg, alt, prof = .16) {
    for (let k = 0; k + larg <= comp;) {
      const i = acaso() * 8 | 0, n = 2 + (acaso() * 3 | 0), h = alt * rnd(.86, 1);
      for (let j = 0; j < n && k + larg <= comp; j++, k += larg + .006) {
        const c = k + larg / 2, [px, pz] = dir === "+z" ? [x + c, z] : dir === "+x" ? [x, z - c] : dir === "-x" ? [x, z + c] : [x - c, z], v = acaso() < .06; if (v) continue; // um lugar vazio de vez em quando
        const dx = dir[1] === "x" ? (dir[0] === "+" ? 1 : -1) : 0, dz = dir[1] === "z" ? (dir[0] === "+" ? 1 : -1) : 0, uv = uvDe(linha, i), o = { uv, luz: 1, sub: 9, ganho: 1.02 };
        A.folha(produtos, dir, px, y + yy + h / 2, pz, larg, h, o); // frente e tampo bastam: do vidro não se vê o resto
        A.folha(produtos, "+y", px - dx * prof / 2, y + yy + h, pz - dz * prof / 2, dx ? prof : larg, dx ? larg : prof, { ...o, uv: [uv[0] + .01, uv[1] + .1, uv[0] + .014, uv[1] + .104] });
      }
    }
  }
  // gôndola: corre para o fundo, com prateleiras dos dois lados e na ponta virada para a porta
  const etiqueta = (dir, cx, cz, yy, comp) => { A.folha(M.cor, dir, cx, y + yy, cz, comp, .035, { cor: 0xfdfdfb, luz: 1 }); A.folha(M.cor, dir, cx + (dir === "+x" ? .002 : dir === "-x" ? -.002 : 0), y + yy - .008, cz + (dir === "+z" ? .002 : 0), comp, .008, { cor: 0xd8322a, luz: 1 }); };
  for (const [gx, tipos] of [[-10.55, [[0, .15, .2], [1, .11, .1], [2, .1, .12], [7, .14, .11]]], [-8.35, [[2, .09, .13], [7, .14, .11], [0, .15, .2], [1, .11, .1]]]]) {
    const za = 3.0, zc = .55, comp = za - zc; B(gx - .03, gx + .03, 0, 1.42, zc, za, 0xe2e4e3, { oclui: true }); B(gx - .36, gx + .36, 0, .13, zc, za + .3, 0xb9bdbf, { oclui: true });
    [.13, .47, .79, 1.09].forEach((yy, k) => { const p = k ? .3 : .36, [l, w, h] = tipos[k]; if (k) B(gx - p, gx + p, yy - .02, yy, zc, za, 0xeceeed, { oclui: true });
      fila("+x", gx + p - .02, za - .02, yy, comp - .04, l, w, h); fila("-x", gx - p + .02, zc + .02, yy, comp - .04, tipos[(k + 1) % 4][0], tipos[(k + 1) % 4][1], tipos[(k + 1) % 4][2]);
      etiqueta("+x", gx + p + .002, (za + zc) / 2, yy - .012, comp); etiqueta("-x", gx - p - .002, (za + zc) / 2, yy - .012, comp);
      if (k) B(gx - .34, gx + .34, yy - .02, yy, za + .02, za + .3, 0xeceeed); fila("+z", gx - .32, za + .28, yy, .64, l, w, h); etiqueta("+z", gx, za + .303, yy - .012, .68); });
    const placa = figura(512, 160, (c) => { c.fillStyle = AZUL; c.fillRect(0, 0, 512, 160); letra(c, gx < -9 ? "お菓子 · 麺" : "パン · 日用品", 256, 84, 84); }); B(gx - .34, gx + .34, 1.44, 1.66, za + .04, za + .06, 0x0d4f8a); A.folha(placa, "+z", gx, y + 1.55, za + .063, .66, .2, { luz: 2 });
  }

  // geladeira de bebidas: toda a parede do fundo, com portas de vidro acesas
  const garrafas = figura(2048, 512, (c, w, h) => { for (let x = 6; x < w - 40;) { const lata = acaso() < .25, cor = um(["#5d8f2c", "#a9d8ee", "#8a4a1c", "#f4d21f", "#f08a1d", "#b4511d", "#ee8fa3", "#1f57b0", "#dfeaf2", "#2a2320"]), rot = um(["#fff", "#e9efcf", "#c4241c", "#1f57b0", "#ffd84a"]), n = 2 + (acaso() * 3 | 0), lw = lata ? 62 : 66, a = lata ? 250 : rnd(400, 480);
    for (let k = 0; k < n && x < w - lw; k++, x += lw + 5) { c.fillStyle = cor; c.beginPath(); if (lata) c.roundRect(x, h - a, lw, a, 9); else { c.roundRect(x, h - a * .74, lw, a * .74, 10); c.moveTo(x, h - a * .7); c.quadraticCurveTo(x + 4, h - a * .86, x + lw * .3, h - a * .92); c.lineTo(x + lw * .7, h - a * .92); c.quadraticCurveTo(x + lw - 4, h - a * .86, x + lw, h - a * .7); } c.fill();
      if (!lata) { c.fillStyle = rot; c.fillRect(x + lw * .27, h - a, lw * .46, a * .09); } c.fillStyle = rot; c.fillRect(x, h - a * .56, lw, a * .34); c.fillStyle = rot === "#fff" ? cor : "rgba(255,255,255,.85)"; c.fillRect(x + lw * .3, h - a * .5, lw * .4, a * .2);
      const g = c.createLinearGradient(x, 0, x + lw, 0); g.addColorStop(0, "rgba(0,0,0,.45)"); g.addColorStop(.3, "rgba(255,255,255,.35)"); g.addColorStop(.6, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.45)"); c.fillStyle = g; c.fillRect(x, h - a * .82, lw, a * .82); } } }, { recorta: true });
  garrafas.map.wrapS = THREE.RepeatWrapping;
  const gz = zb + .75, gx0 = x0 + .1, gx1 = -5.9; B(gx0, gx1, 0, .22, zb, gz, 0x3b4248); B(gx0, gx1, 2.08, 2.4, zb, gz + .03, 0x0d4f8a); A.folha(M.cor, "+z", (gx0 + gx1) / 2, y + 1.15, zb + .1, gx1 - gx0, 1.9, { cor: 0xaebfc9, ...G, ganho: .5 });
  A.folha(figura(2048, 150, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, "#0d4f8a"); g.addColorStop(1, AZUL); c.fillStyle = g; c.fillRect(0, 0, w, h); letra(c, "つめた〜い  COLD DRINKS", 500, 78, 88); letra(c, "お茶 · 水 · 珈琲 · 牛乳", 1520, 78, 80, "#cfe9ff"); }), "+z", (gx0 + gx1) / 2, y + 2.24, gz + .034, gx1 - gx0, .3, { ...G, ganho: 1.1 });
  for (let k = 0; k < 5; k++) { const yy = .24 + k * .365; B(gx0, gx1, yy - .02, yy, zb + .1, gz - .12, 0xe8eef0, { ...G, ganho: .8 }); for (const [d, g] of [[.16, .98], [.34, .5]]) for (let i = 0; i < 4; i++) { const w = (gx1 - gx0) / 4, d0 = ((k * 3 + i + (d > .2 ? 1 : 0)) % 4) / 4; A.folha(garrafas, "+z", gx0 + (i + .5) * w, y + yy + .15, gz - d, w, .3, { uv: [d0, 0, d0 + .85, 1], ...G, ganho: g }); } etiqueta("+z", (gx0 + gx1) / 2, gz - .118, yy - .01, gx1 - gx0); }
  for (let i = 0; i <= 8; i++) { const x = gx0 + (gx1 - gx0) * i / 8; B(x - .022, x + .022, .22, 2.08, gz - .02, gz + .02, 0x2c3238); if (i < 8) B(x + .07, x + .09, .9, 1.4, gz + .02, gz + .05, 0xc9ced2, { luz: 1 }); if (i % 2) B(x - .006, x + .006, .25, 2.05, gz - .06, gz - .05, 0xffffff, { ...G, ganho: 1.5 }); }

  // expositor aberto de onigiri e bentô, na parede da esquerda
  { const X = x0 + .75, za = 3.7, zc = .3, comp = za - zc; B(x0, X, 0, .3, zc, za, 0xd5d9da, { oclui: true }); B(x0, x0 + .06, .3, 2.0, zc, za, 0xf4f6f6); B(x0, X - .1, 1.92, 2.16, zc, za, 0x0d4f8a); B(x0 + .5, x0 + .56, 1.9, 1.92, zc + .05, za - .05, 0xffffff, { ...G, ganho: 1.8 }); for (const z of [zc, za]) B(x0, X, .3, 2.0, z - .02, z + .02, 0xe2e6e7);
    [[.32, .7, 4, .2, .1], [.72, .55, 3, .1, .1], [1.08, .5, 3, .1, .1], [1.44, .45, 7, .14, .12]].forEach(([yy, p, l, w, h], k) => { if (k) B(x0 + .05, x0 + p, yy - .02, yy, zc, za, 0xf4f6f6, { oclui: true }); fila("+x", x0 + p - .03, za - .05, yy, comp - .1, l, w, h, .3); etiqueta("+x", x0 + p + .003, (za + zc) / 2, yy - .012, comp); });
    A.folha(figura(1024, 90, (c) => { c.fillStyle = "#0d4f8a"; c.fillRect(0, 0, 1024, 90); letra(c, "おにぎり · お弁当 · サンドイッチ", 512, 48, 58); }), "+x", X - .098, y + 2.04, (za + zc) / 2, comp, .22, { ...G, ganho: 1.1 }); }

  // revistas, de costas para o vidro e de frente para quem lê: do vidro se veem as capas da fileira de cima
  { const a = -11.35, b = -9.15, z = zv - .32; B(a, b, 0, .3, z - .22, z + .12, 0xb9bdbf, { oclui: true }); for (const [yy, d] of [[.34, 0], [.62, .09]]) { B(a, b, yy - .02, yy, z - .1 + d, z + .16 + d * .3, 0xd5d9da); fila("+z", a + .02, z + .14 + d * .3, yy, b - a - .04, 5, .19, .25, .05); } B(a, b, .3, .95, z - .03, z, 0xd5d9da, { oclui: true }); }

  // balcão, caixa, salgados quentes, café e a parede de cigarros
  { const za = 4.35, zc = 1.1; B(xBalcao - .32, xBalcao + .28, 0, .9, zc, za, 0xf3f3ee, { oclui: true }); B(xBalcao - .35, xBalcao + .3, .9, .94, zc - .02, za + .02, 0xc79b62, { oclui: true }); A.folha(M.cor, "-x", xBalcao - .322, y + .62, (za + zc) / 2, za - zc, .16, { cor: AZUL }); A.folha(M.cor, "+z", xBalcao - .02, y + .62, za + .002, .6, .16, { cor: AZUL });
    for (const z of [2.5, 3.45]) { B(xBalcao - .14, xBalcao + .16, .94, 1.0, z - .17, z + .17, 0x2b3035, { luz: 1 }); B(xBalcao + .0, xBalcao + .04, 1.0, 1.28, z - .17, z + .17, 0x2b3035, { luz: 1 }); A.folha(M.cor, "-x", xBalcao - .002, y + 1.15, z, .3, .22, { cor: 0xbfe2ff, ...G }); B(xBalcao - .06, xBalcao - .04, 1.28, 1.42, z - .09, z + .09, 0x2b3035, { luz: 1 }); }
    { const z = 4.02; B(xBalcao - .3, xBalcao + .2, .94, 1.0, z - .28, z + .28, 0x3a3f44); B(xBalcao - .3, xBalcao + .2, 1.44, 1.5, z - .28, z + .28, 0x3a3f44); for (const yy of [1.0, 1.21]) { B(xBalcao - .28, xBalcao + .18, yy, yy + .012, z - .26, z + .26, 0xffe3b0, { ...G, ganho: .9 }); for (let k = 0; k < 14; k++) A.geo(M.cor, new THREE.SphereGeometry(.036, 7, 5), new THREE.Matrix4().makeTranslation(xBalcao - .22 + (k % 4) * .115, y + yy + .035, z - .2 + (k / 4 | 0) * .13), { cor: um([0xc67a2c, 0xa9591c, 0xdd9a45]), ...G, ganho: .95 }); } for (const [a, b] of [[-.3, -.28], [.28, .3]].flatMap(([a, b]) => [[a, b]])) B(xBalcao - .3, xBalcao - .28, 1, 1.44, z + a, z + b, 0x3a3f44); A.folha(figura(256, 64, (c) => { c.fillStyle = "#d8322a"; c.fillRect(0, 0, 256, 64); letra(c, "からあげ", 128, 34, 46); }), "+z", xBalcao - .05, y + 1.53, z + .284, .5, .12, G); }
    B(xBalcao - .2, xBalcao + .22, .94, 1.5, 1.2, 1.62, 0x23272b); A.folha(figura(256, 256, (c) => { c.fillStyle = "#23272b"; c.fillRect(0, 0, 256, 256); letra(c, "挽きたて珈琲", 128, 44, 36, SOL, "center", 230); c.fillStyle = "#7fc7ff"; c.fillRect(50, 80, 156, 90); c.fillStyle = "#0b0d0f"; c.fillRect(80, 186, 96, 70); }), "-x", xBalcao - .203, y + 1.22, 1.41, .4, .54, G);
    B(xDentro - .12, x1 - .01, 1.0, 1.98, zc + .1, za - .1, 0x4a5157); for (let l = 0; l < 6; l++) fila("-x", xDentro - .125, zc + .14, 1.03 + l * .155, za - zc - .28, 6, .062, .1, .04); A.folha(M.cor, "-x", xDentro - .126, y + 2.0, (za + zc) / 2, za - zc - .2, .03, { cor: 0xffffff, ...G, ganho: 1.6 });
    const menu = figura(1024, 256, (c) => { c.fillStyle = "#fffdf4"; c.fillRect(0, 0, 1024, 256); ["からあげ|¥238", "肉まん|¥160", "おでん|¥98〜", "珈琲|¥120"].forEach((t, i) => { const [n, p] = t.split("|"), X = i * 256; c.fillStyle = ["#d8322a", "#e08a1e", "#8a4a1c", "#3a2a22"][i]; c.fillRect(X + 8, 8, 240, 150); c.fillStyle = "rgba(255,235,190,.9)"; c.beginPath(); c.arc(X + 128, 110, 34, 0, 7); c.fill(); letra(c, n, X + 128, 34, 40, "#fff", "center", 220); letra(c, p, X + 128, 208, 64, "#b3211c"); }); });
    B(xBalcao - .33, xBalcao - .3, 2.06, 2.5, 1.5, 4.0, 0x2b3035); A.folha(menu, "-x", xBalcao - .334, y + 2.28, 2.75, 2.4, .4, { ...G, ganho: 1.1 }); }

  // ---------- gente parada: o atendente e um leitor de revistas ----------
  function pessoa(x, z, giro, op, cores, pose = {}) {
    const e = 1 / 1.75 * 1.72, B0 = (a = 0, b = 0, c = 0, rx = 0, ry = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), giro), new THREE.Vector3(e, e, e)).multiply(new THREE.Matrix4().compose(new THREE.Vector3(a, b, c), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0)), new THREE.Vector3(1, 1, 1)));
    A.geo(M.cor, estatua(op, { pele: 0xe2b48f, cabelo: 0x17120f, calca: 0x23272f, ...cores }, pose), B0());
    if (pose.le) for (const s of [-1, 1]) A.geo(M.cor, new THREE.BoxGeometry(.16, .23, .006).translate(s * .08, 0, 0), B0(0, 1.16, .39, -.6, s * -.22), { cor: s < 0 ? 0xf5f1e6 : 0xe9e2cc });
  }
  const LENDO = { braco: .52, dobra: 1.3, cabeca: .34, le: true };
  pessoa(xBalcao + .56, 3.45, -Math.PI / 2 + .35, { veste: "camisa", penteado: "curto", sapato: 0x1a1a1c }, { cor: 0x9ed2f5 }, { braco: .3, dobra: 1.1 }); pessoa(-10.35, 4.55, 0, { veste: "camiseta", manga: "longa", penteado: "ondulado" }, { cor: 0x5b4a3a, calca: 0x2c3a52 }, LENDO); pessoa(-9.45, 2.35, -Math.PI / 2, { veste: "cardigan", penteado: "chanel", bolsa: 0x3a2a20 }, { cor: 0x6d2430, cabelo: 0x2c1f17 });

  // ---------- frente: alumínio, vidro, adesivos ----------
  const al = 0xb4babd, S = { luz: 1, ganho: .8 }; const montantes = [x0 + .03, -10.8, -9.3, porta[0], porta[1], x1 - .03];
  for (const x of montantes) B(x - .03, x + .03, 0, alto, zv - .05, zv + .05, al, S); B(x0, x1, 2.5, 2.56, zv - .05, zv + .05, al, S); B(x0, x1, 0, .12, zv - .05, zv + .05, al, S); B(porta[0], porta[1], 2.14, 2.24, zv - .06, zv + .08, al, S); B(x0, x1, 2.7, alto, zv - .06, zv + .02, 0x8d979d, { ...G, ganho: .55 });
  B(porta[0] + .77, porta[0] + .83, .12, 2.14, zv - .02, zv + .02, al, S); // as duas folhas da porta, encostadas
  { const c = document.createElement("canvas"); c.width = 4; c.height = 128; const g = c.getContext("2d"), q = g.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, "rgba(180,205,230,.16)"); q.addColorStop(.6, "rgba(180,205,230,.04)"); q.addColorStop(1, "rgba(180,205,230,.1)"); g.fillStyle = q; g.fillRect(0, 0, 4, 128); // o vidro reflete um pouco o céu
    var vidro = new THREE.Mesh(new THREE.PlaneGeometry(W, alto - .3), new THREE.MeshStandardMaterial({ map: textura(c), roughness: .04, metalness: .2, transparent: true, depthWrite: false, envMapIntensity: 1.6 })); vidro.position.set(xm, y + (alto - .3) / 2 + .1, zv); vidro.renderOrder = 2; escada.cena.add(vidro); }
  // faixa de cor no vidro, com a marca repetida, na altura do joelho; cartazes colados por dentro
  const fita = figura(2048, 128, (c, w, h) => { c.fillStyle = AZUL; c.fillRect(0, 0, w, 92); c.fillStyle = SOL; c.fillRect(0, 96, w, 18); c.fillStyle = "#fff"; c.fillRect(0, 118, w, 10); for (let i = 0; i < 4; i++) { logo(c, 90 + i * 512, 50, 38); letra(c, "AOZORA", 290 + i * 512, 48, 62); } });
  for (const [a, b] of [[x0 + .06, -10.83], [-10.77, -9.33], [-9.27, porta[0] - .03], [porta[1] + .03, x1 - .06]]) A.folha(fita, "+z", (a + b) / 2, y + .68, zv + .006, b - a, .2, { uv: [0, 0, (b - a) / 3.2, 1], ...G, ganho: .8 });
  const cartaz = (f, x, yy, w, h) => A.folha(figura(384, Math.round(384 * h / w), f), "+z", x, y + yy, zv + .008, w, h, { ...G, ganho: .92 });
  cartaz((c, w, h) => { c.fillStyle = "#8a2d14"; c.fillRect(0, 0, w, h); letra(c, "おでん", w / 2, 90, 110, "#fff3d0"); c.fillStyle = "#e9c98a"; for (const [a, b, r] of [[110, 260, 52], [230, 250, 60], [300, 340, 44], [160, 350, 56]]) { c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); } letra(c, "全品 ¥98", w / 2, h - 62, 74, SOL); }, -5.62, 1.72, .52, .68);
  cartaz((c, w, h) => { c.fillStyle = "#0d4f8a"; c.fillRect(0, 0, w, h); letra(c, "ATM", w / 2, 78, 104); letra(c, "24時間", w / 2, 178, 76, SOL); }, -11.95, 1.78, .4, .26); cartaz((c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.fillStyle = "#f7a8c0"; c.fillRect(0, 0, w, h * .5); letra(c, "いちご", w / 2, 80, 96, "#c3164e"); letra(c, "冬の甘味", w / 2, h * .62, 68, "#c3164e"); letra(c, "¥178", w / 2, h - 60, 88, "#1a1a1a"); }, -9.02, 1.76, .4, .58);
  cartaz((c, w, h) => { c.fillStyle = "#ffd21f"; c.fillRect(0, 0, w, h); c.strokeStyle = "#1a1a1a"; c.lineWidth = 12; c.strokeRect(12, 12, w - 24, h - 24); letra(c, "床清掃中", w / 2, 78, 80, "#1a1a1a"); letra(c, "ただいま入れません", w / 2, 152, 38, "#1a1a1a", "center", w - 50, 700); letra(c, "Limpando o chão", w / 2, 212, 38, "#b3211c", "center", w - 50, 700); letra(c, "Voltamos já!", w / 2, 262, 38, "#b3211c", "center", w - 50, 700); }, (porta[0] + porta[1]) / 2 - .4, 1.42, .5, .4);
  for (const x of [porta[0] + .4, porta[1] - .4]) A.folha(figura(256, 128, (c) => { c.fillStyle = "#fff"; c.fillRect(0, 0, 256, 128); letra(c, "自動ドア", 128, 66, 54, AZUL); }), "+z", x, y + 1.08, zv + .008, .24, .12, { ...G, ganho: .85 });
  // dentro da porta: o balde e a placa amarela da limpeza
  for (const s of [-1, 1]) A.malha(M.cor, (i, j) => [-6.95 + (i - .5) * (.28 - j * .06), y + .02 + j * .58, 4.45 + s * .13 * (1 - j)], [0, .2, s], 1, 1, { cor: 0xffcf1f, luz: 1 }); A.geo(M.cor, new THREE.CylinderGeometry(.15, .12, .28, 16), new THREE.Matrix4().makeTranslation(-7.4, y + .14, 4.1), { cor: 0x2f7fd0 }); A.cano(M.cor, [-7.4, y + .12, 4.1], [-7.62, y + 1.35, 3.86], .012, { cor: 0xd9b26a, luz: 1 });
  B(porta[0] + .05, porta[1] - .05, 0, .012, zf + .02, zf + .75, 0x23262a, S); // capacho

  // ---------- letreiro ----------
  const lx0 = x0 - .3, lx1 = x1 + .3; B(lx0, lx1, alto - .02, alto + .86, zf, zf + .34, 0xe6eaec, S);
  A.folha(figura(4096, 440, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#0f63ad"); g.addColorStop(.6, "#1b86dc"); g.addColorStop(1, "#1477c9"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.fillRect(0, h - 86, w, 86); c.fillStyle = SOL; c.fillRect(0, h - 104, w, 18);
    logo(c, 1290, 190, 150); letra(c, "アオゾラ", 1500, 182, 250, "#fff", "left"); letra(c, "AOZORA STORE", 1510, h - 40, 62, "#0f63ad", "left"); letra(c, "24", 3360, 180, 260, SOL); letra(c, "時間営業", 3560, 184, 110, "#fff", "left"); letra(c, "酒 · たばこ · ATM", 330, 184, 120, "#fff", "left", 760); }), "+z", (lx0 + lx1) / 2, y + alto + .42, zf + .345, lx1 - lx0, .84, { ...G, ganho: 1.45 });
  B(x0, x1, alto - .035, alto - .02, zf + .06, zf + .28, 0xffffff, { ...G, ganho: 1.7 });
  { const X = x1 + .42, yy = 3.15 + 1.35, f = figura(320, 720, (c, w, h) => { c.fillStyle = "#1477c9"; c.fillRect(0, 0, w, h); logo(c, 165, 120, 110); emPe(c, "アオゾラ", 160, 268, 104, "#fff"); c.fillStyle = "#fff"; c.fillRect(0, h - 96, w, 96); letra(c, "24h", 160, h - 46, 78, "#0f63ad"); }); B(X - .08, X + .08, yy - .72, yy + .72, zf + .12, zf + .74, 0xe6eaec, S); B(X - .02, X + .02, yy - .4, yy - .34, zf, zf + .12, 0x55585c, S); for (const d of ["+x", "-x"]) A.folha(f, d, X + (d === "+x" ? .083 : -.083), y + yy, zf + .43, .6, 1.38, { ...G, ganho: 1.4 }); }

  const g = A.fechar(escada.cena);
  // a claridade da loja na calçada
  const br = new THREE.Mesh(new THREE.PlaneGeometry(W + 1.6, 2.1), new THREE.MeshBasicMaterial({ map: textura(tela(256, 128, (c) => { for (let i = 0; i < 3; i++) { const q = c.createRadialGradient(60 + i * 68, 0, 6, 60 + i * 68, 0, 118); q.addColorStop(0, "rgba(232,244,255,.34)"); q.addColorStop(1, "rgba(232,244,255,0)"); c.fillStyle = q; c.fillRect(0, 0, 256, 128); } })), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); br.rotation.x = -Math.PI / 2; br.position.set(xm, y + .013, zf + 1.05); g.add(br);

  // ---------- modelos prontos ----------
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  for (const [nome, x, z, giro, l, p] of PRONTOS) {
    if (l) escada.obstaculos.push([x - l / 2, x + l / 2, z - p / 2, z + p / 2]);
    loader.loadAsync(new URL(`./modelos/rua/${nome}.glb`, import.meta.url).href).then(({ scene: o }) => {
      o.position.set(x, y, z); o.rotation.y = giro;
      if (!l) o.traverse(m => { if (m.isMesh) m.material = new THREE.MeshBasicMaterial({ map: m.material.map, color: nome === "caixa-eletronico" ? 0xffffff : 0xd4d8da }); }); // dentro da loja a luz da rua não vale
      escada.cena.add(o);
    }, () => {});
  }
  return g;
}
