// Desenhos da máquina procedural: rótulos, letreiro, etiquetas, adesivos e a frente de baixo, para cada marca.
// Uso: node desenhos.mjs <pasta de saída> <pasta com 700.ttf e 900.ttf (Noto Sans JP)>
import { createRequire } from "node:module";
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const { chromium } = createRequire("/opt/node22/lib/node_modules/")("playwright");
const [saida, fontes] = process.argv.slice(2), jogo = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../jogo");
// as bebidas, as marcas e a arte saem do próprio jogo
const fonte = fs.readFileSync(path.join(jogo, "vending3d.js"), "utf8").replace(/import .*?;/, "").replaceAll("export ", "");
const b64 = (n) => fs.readFileSync(path.join(fontes, n)).toString("base64");
const nav = await chromium.launch(), pag = await nav.newPage();
await pag.setContent(`<style>@font-face{font-family:J;font-weight:700;src:url(data:font/ttf;base64,${b64("700.ttf")})}@font-face{font-family:J;font-weight:900;src:url(data:font/ttf;base64,${b64("900.ttf")})}</style>`);
const imagens = await pag.evaluate(async (fonte) => {
  await document.fonts.load("700 20px J", "あ"); await document.fonts.load("900 20px J", "あ");
  const falso = new Proxy(function () {}, { get: () => falso, construct: () => ({}) });
  const { PET, LATA, MAQUINAS } = new Function("THREE", fonte.replaceAll(/FONTE_JP = `[^`]*`/g, "FONTE_JP = 'J'") + ";return { PET, LATA, MAQUINAS }")(falso);
  const tela = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d")); return c.toDataURL("image/png"); };
  const emPe = (g, t, x, y, p, cor) => { g.fillStyle = cor; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 ${p}px J`; [...t].forEach((l, i) => { g.save(); g.translate(x, y + i * p); if (l === "ー") g.rotate(Math.PI / 2); g.fillText(l, 0, 0); g.restore(); }); };
  const S = 512, miudo = (g, x, y, w, n, cor) => { g.globalAlpha = .55; g.fillStyle = cor; for (let i = 0; i < n; i++) g.fillRect(x, y + i * 11, w * (i % 3 === 2 ? .6 : 1), 4); g.globalAlpha = 1; };
  const barras = (g, x, y) => { g.fillStyle = "#fff"; g.fillRect(x, y, 62, 44); g.fillStyle = "#111"; for (let i = 0; i < 17; i++) g.fillRect(x + 5 + i * 3.1, y + 5, i % 3 ? 1.2 : 2.2, 34); };
  // cada célula cobre a volta da frente (220 graus); y = altura do recipiente. Sem sombra pintada: a forma e a luz fazem isso
  const rotulos = tela(S * 4, S * 4, g => {
    PET.forEach(([nome, liquido, rotulo, letra, tampa], i) => { g.save(); g.translate(i % 4 * S, (i / 4 | 0) * S); g.beginPath(); g.rect(0, 0, S, S); g.clip();
      g.fillStyle = liquido; g.fillRect(0, 0, S, S); g.fillStyle = tampa; g.fillRect(0, 0, S, 58);
      const l = g.createLinearGradient(0, 58, 0, 130); l.addColorStop(0, "rgba(255,255,255,.45)"); l.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = l; g.fillRect(0, 58, S, 72);
      g.fillStyle = rotulo; g.fillRect(0, 160, S, 236); g.fillStyle = letra; g.fillRect(0, 168, S, 5); g.fillRect(0, 383, S, 5);
      g.globalAlpha = .16; for (const [a, b, r] of [[256, 276, 96], [120, 340, 54], [402, 212, 48]]) { g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); } g.globalAlpha = 1;
      emPe(g, nome, S / 2, nome.length > 3 ? 206 : 218, nome.length > 3 ? 48 : 58, letra); g.font = "700 17px J"; g.fillText("500ml", 330, 366);
      miudo(g, 44, 200, 84, 12, letra); barras(g, 400, 196); miudo(g, 400, 262, 74, 8, letra); g.restore(); });
    LATA.forEach(([nome, cor, letra], i) => { g.save(); g.translate(i % 4 * S, (2 + (i / 4 | 0)) * S); g.beginPath(); g.rect(0, 0, S, S); g.clip();
      g.fillStyle = "#c9ccd0"; g.fillRect(0, 0, S, S); g.fillStyle = cor; g.fillRect(0, 42, S, S - 78); g.fillStyle = letra; g.fillRect(0, 70, S, 8); g.fillRect(0, S - 74, S, 8);
      g.globalAlpha = .2; g.beginPath(); g.arc(256, 258, 128, 0, 7); g.fill(); g.globalAlpha = 1; g.strokeStyle = letra; g.lineWidth = 4; g.beginPath(); g.arc(256, 258, 138, 0, 7); g.stroke();
      const p = nome.length > 3 ? 56 : nome.length > 2 ? 70 : 84; emPe(g, nome, 256, 258 - (nome.length - 1) * p / 2, p, letra); miudo(g, 24, 180, 72, 13, letra); barras(g, 420, 180); g.restore(); });
  });
  const marcas = MAQUINAS.map(m => ({
    painel: tela(2048, 1672, g => { g.scale(2, 2); m.arte(g, 1024, 836); }),
    // 0-256 letreiro; 256-856 etiquetas (3 filas de 10); 856-1024 adesivos
    placas: tela(2048, 1024, g => { g.fillStyle = "#fbfdff"; g.fillRect(0, 0, 2048, 256); g.fillStyle = m.tinta === "#ffffff" ? "#b3211c" : m.tinta; g.textBaseline = "middle"; g.textAlign = "left"; g.font = "900 156px J"; g.fillText(m.marca, 68, 132); g.textAlign = "right"; g.font = "700 68px J"; g.fillText(m.frase, 1980, 138);
      for (let l = 0; l < 3; l++) for (let c = 0; c < 10; c++) { const q = l === 2 && c < m.quentes, w = 204.8, x = c * w, y = 256 + l * 200, preco = l === 2 ? [130, 140][(c + m.sorteio) % 2] : [160, 150, 180, 160][(c * 3 + l + m.sorteio) % 4];
        g.fillStyle = "#fff"; g.fillRect(x, y, w, 200); g.fillStyle = q ? "#d8261e" : "#1767c4"; g.fillRect(x, y, w, 78); g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "900 36px J"; g.fillText(q ? "あったか〜い" : "つめた〜い", x + w / 2, y + 40, w - 14); g.fillStyle = "#17181a"; g.font = "900 88px J"; g.fillText(preco, x + w / 2 - 18, y + 140); g.font = "700 40px J"; g.fillText("円", x + w - 36, y + 152); }
      const ad = (x, w, fundo, f) => { g.save(); g.translate(x, 856); g.fillStyle = fundo; g.fillRect(0, 0, w, 168); g.textAlign = "center"; f(w); g.restore(); };
      ad(0, 340, "#fdfdf8", w => { g.fillStyle = "#1a7a3c"; g.fillRect(0, 0, w, 46); g.fillStyle = "#fff"; g.font = "900 28px J"; g.fillText("住所表示", w / 2, 24); g.fillStyle = "#17181a"; g.font = "700 27px J"; g.fillText("カメラ森ビル 前", w / 2, 78); g.font = "700 20px J"; g.fillText("緊急時はこの住所を", w / 2, 114); g.fillText("お伝えください", w / 2, 142); });
      ad(340, 340, "#f4d21f", w => { g.fillStyle = "#17181a"; g.font = "900 38px J"; g.fillText("転倒防止", w / 2, 56); g.font = "700 27px J"; g.fillText("固定施工済", w / 2, 112); });
      ad(680, 340, "#17181a", w => { g.fillStyle = "#fff"; g.font = "900 58px J"; g.fillText("とりだし口", w / 2, 84); });
      ad(1020, 340, "#f6f8fa", w => { g.fillStyle = "#1767c4"; g.font = "900 40px J"; g.fillText("電子マネー", w / 2, 52); g.font = "700 26px J"; g.fillText("ここにタッチ", w / 2, 116); });
      ad(1360, 340, "#2f9a4b", w => { g.fillStyle = "#fff"; g.font = "900 50px J"; g.fillText("省エネ", w / 2, 62); g.font = "700 27px J"; g.fillText("LED照明", w / 2, 122); });
      ad(1700, 348, "#ececea", w => { g.fillStyle = "#17181a"; g.font = "900 32px J"; g.fillText("千円札・硬貨", w / 2, 50); g.font = "700 25px J"; g.fillText("10 50 100 500", w / 2, 116); });
    }) }));
  return { rotulos, marcas };
}, fonte);
const gravar = (n, d) => fs.writeFileSync(path.join(saida, n), Buffer.from(d.split(",")[1], "base64"));
gravar("rotulos.png", imagens.rotulos); imagens.marcas.forEach((m, i) => { gravar(`painel-${i}.png`, m.painel); gravar(`placas-${i}.png`, m.placas); });
await nav.close();
