// O que enche a oficina do Tanaka-san e mostra que alguém passa o dia ali. Entra em tecnica3d.js antes de juntar as malhas.
//
// O canto do fundo: estante de aço com caixas de peças, manuais e câmeras à espera. Na parede: o quadro das fichas de conserto e o calendário.
// Na frente: revistas para quem espera, embaixo da vitrine. Quem mais passa por ali é a neta, Yui: o desenho dela na parede, o banquinho com
// os lápis de cor, a câmera de brinquedo na fila do conserto, com ficha como as outras, e o domingo da visita marcado no calendário.
import * as THREE from "three";
import { miniatura } from "./casa.js";
import { gerador } from "./estoque.js";
import { aMao, criarLivros } from "./papeis.js";
import { CANETA, PINCEL } from "./letras.js";
import { dataDe } from "./passeios/calendario.js";
import { mat, caixa, cano, torno, bola, cabo, placa, grupo } from "./formas3d.js";

const acaso = gerador(0x1981), rnd = (a, b) => a + acaso() * (b - a), meia = Math.PI / 2;
const TINTA = "#26365c", VERMELHO = "#c4231a", ESCURO = "#2a2622";

// ---------- papéis: todos numa figura só, para virarem uma malha só ----------
const MESES = ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二"];
let HOJE = { d: 1, m: 1 }; // a data do jogo, para o calendário
const PX = 1400, LADO = 2048; // pontos por metro e tamanho da figura
const linhas = (g, w, y0, y1, n, cor) => { g.strokeStyle = cor; g.lineWidth = 1.5; for (let i = 0; i <= n; i++) { const y = y0 + (y1 - y0) * i / n; g.beginPath(); g.moveTo(w * .06, y); g.lineTo(w * .94, y); g.stroke(); } };
const FICHAS = [["シャッター不良", "巻上げ"], ["レンズ清掃", "カビ"], ["露出計", "電池"], ["ピント調整", ""], ["モルト交換", "フィルム"], ["分解 · 清掃", "急ぎ"]];
const PAPEIS = {
  cortica: [.86, .56, (g, w, h) => {
    g.fillStyle = "#b98d58"; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.fillStyle = `hsla(${rnd(24, 36)},${rnd(35, 50)}%,${rnd(30, 66)}%,.5)`; g.fillRect(rnd(0, w), rnd(0, h), rnd(1, 5), rnd(1, 4)); }
    for (let i = 0; i < 70; i++) { g.fillStyle = "rgba(50,30,12,.6)"; g.beginPath(); g.arc(rnd(20, w - 20), rnd(20, h - 20), 2, 0, 7); g.fill(); } // furos de tachinha
  }],
  titulo: [.3, .062, (g, w, h) => { g.fillStyle = "#f7f3e6"; g.fillRect(0, 0, w, h); aMao(g, "修理中 · 預り", w / 2, h * .74, h * .66, VERMELHO, { larg: w * .9 }); }],
  pronto: [.17, .062, (g, w, h) => { g.fillStyle = "#f7f3e6"; g.fillRect(0, 0, w, h); aMao(g, "完了", w / 2, h * .76, h * .68, "#1f6b45", { larg: w * .8 }); }],
  calendario: [.27, .37, (g, w, h) => {
    g.fillStyle = "#fbfaf4"; g.fillRect(0, 0, w, h); const c = g.createLinearGradient(0, 0, 0, h * .36); c.addColorStop(0, "#8fb3cf"); c.addColorStop(.7, "#e6d8c4"); c.addColorStop(1, "#7f8f86"); g.fillStyle = c; g.fillRect(0, 0, w, h * .36);
    g.fillStyle = "#4e6072"; g.beginPath(); g.moveTo(w * .16, h * .36); g.lineTo(w * .47, h * .13); g.lineTo(w * .54, h * .13); g.lineTo(w * .88, h * .36); g.fill(); g.fillStyle = "#f6f7f8"; g.beginPath(); g.moveTo(w * .36, h * .212); g.lineTo(w * .47, h * .13); g.lineTo(w * .54, h * .13); g.lineTo(w * .65, h * .206); g.lineTo(w * .57, h * .19); g.lineTo(w * .5, h * .22); g.lineTo(w * .43, h * .19); g.fill();
    g.textAlign = "center"; g.fillStyle = ESCURO; g.font = `800 ${h * .075}px ${CANETA}`; g.fillText(MESES[HOJE.m - 1] + "月", w / 2, h * .45);
    const vazio = new Date(Date.UTC(2027, HOJE.m - 1, 1)).getUTCDay(), dias = new Date(Date.UTC(2027, HOJE.m, 0)).getUTCDate(), linha = vazio + dias > 35 ? .072 : .085; let visita = HOJE.d; while (visita < dias && (vazio + visita - 1) % 7) visita++; // a Yui vem no domingo
    for (let d = 0; d < 7; d++) for (let s = 0; s < 7; s++) {
      const x = w * (.1 + d * .133), y = h * (.53 + s * linha), n = (s - 1) * 7 + d + 1 - vazio; g.fillStyle = d === 0 ? VERMELHO : d === 6 ? "#2456a4" : ESCURO; g.font = `700 ${h * .046}px ${CANETA}`;
      if (!s) { g.fillText("日月火水木金土"[d], x, y); continue; } if (n < 1 || n > dias) continue; g.fillText(n, x, y);
      if (n < HOJE.d) { g.strokeStyle = "rgba(38,54,92,.55)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 12, y - 18); g.lineTo(x + 12, y + 3); g.stroke(); }
      if (n === visita) { g.strokeStyle = VERMELHO; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y - 8, 21, 17, -.2, .3, 6.9); g.stroke(); }
    }
    aMao(g, "ゆい", w * .8, h * .455, h * .052, VERMELHO);
  }],
  desenho: [.3, .212, (g, w, h) => { // o vovô e a câmera, a lápis de cor
    g.fillStyle = "#fdfcf6"; g.fillRect(0, 0, w, h); g.lineCap = g.lineJoin = "round";
    const risca = (cor, x0, y0, lx, ly, n) => { g.strokeStyle = cor; g.lineWidth = 5; g.beginPath(); for (let i = 0; i <= n; i++) g.lineTo(x0 + lx * i / n + rnd(-3, 3), y0 + (i % 2 ? ly : 0) + rnd(-4, 4)); g.stroke(); }, traco = (cor, l, ...p) => { g.strokeStyle = cor; g.lineWidth = l; g.beginPath(); p.forEach(([x, y]) => g.lineTo(x * w + rnd(-1.5, 1.5), y * h + rnd(-1.5, 1.5))); g.stroke(); }, roda = (cor, l, x, y, r, s = 1) => { g.strokeStyle = cor; g.lineWidth = l; g.beginPath(); g.ellipse(x * w, y * h, r, r * s, .1, 0, 6.5); g.stroke(); };
    risca("rgba(110,180,90,.8)", 8, h * .87, w - 16, h * .09, 46); risca("rgba(250,180,40,.85)", w * .04, h * .06, w * .11, h * .13, 14); // grama e sol
    risca("rgba(120,86,60,.85)", w * .2, h * .53, w * .2, h * .3, 22); roda("#d98d62", 6, .3, .34, 38); risca("rgba(70,58,50,.9)", w * .215, h * .13, w * .17, h * .07, 16); // avental, rosto e boné
    for (const x of [.265, .335]) { roda("#777", 3, x, .34, 11); g.fillStyle = "#222"; g.beginPath(); g.arc(x * w, h * .34, 3.5, 0, 7); g.fill(); } traco("#c0392b", 4, [.27, .425], [.3, .45], [.335, .42]); traco("#d98d62", 7, [.4, .58], [.5, .55], [.56, .57]);
    risca("rgba(60,64,72,.9)", w * .58, h * .43, w * .33, h * .32, 28); traco("#222", 6, [.57, .42], [.92, .41], [.92, .76], [.57, .77], [.57, .42]); traco("#222", 6, [.67, .41], [.69, .33], [.79, .33], [.81, .41]); roda("#1f6fc0", 8, .745, .59, 38); roda("#58b4ea", 7, .745, .59, 20); // câmera
    aMao(g, "おじいちゃん", w * .47, h * .165, h * .125, "#d2447a", { larg: w * .36, alinha: "left" }); aMao(g, "ゆい", w * .9, h * .165, h * .1, "#2f8f57");
  }],
  cartaz: [.36, .5, (g, w, h) => { // manutenção antes da viagem
    g.fillStyle = "#e9dfc4"; g.fillRect(0, 0, w, h); g.fillStyle = "#b8432f"; g.beginPath(); g.arc(w * .5, h * .4, w * .33, 0, 7); g.fill();
    g.fillStyle = "#23303a"; g.beginPath(); g.roundRect(w * .16, h * .31, w * .68, h * .27, 16); g.fill(); g.beginPath(); g.moveTo(w * .37, h * .315); g.lineTo(w * .43, h * .255); g.lineTo(w * .57, h * .255); g.lineTo(w * .63, h * .315); g.fill();
    for (const [r, c] of [[.17, "#e9dfc4"], [.15, "#23303a"], [.105, "#6f8f86"], [.06, "#23303a"]]) { g.fillStyle = c; g.beginPath(); g.arc(w * .5, h * .45, w * r, 0, 7); g.fill(); } g.fillStyle = "#e9dfc4"; g.fillRect(w * .22, h * .345, w * .09, h * .035);
    g.textAlign = "center"; g.fillStyle = "#23303a"; g.font = `${h * .1}px ${PINCEL}`; g.fillText("旅の前に、点検。", w / 2, h * .75, w * .88); g.font = `700 ${h * .042}px ${CANETA}`; g.fillText("ANTES DA VIAGEM, UMA REVISÃO", w / 2, h * .83, w * .86); g.fillText("田中カメラ修理", w / 2, h * .92);
  }],
  yui: [.05, .075, (g, w, h) => { g.fillStyle = "#f2d23c"; g.fillRect(0, 0, w, h); aMao(g, "ゆい", w / 2, h * .42, h * .32, VERMELHO); aMao(g, "急ぎ", w / 2, h * .82, h * .28, TINTA); }],
  cartao: [.09, .055, (g, w, h) => { g.fillStyle = "#fbfaf6"; g.fillRect(0, 0, w, h); g.textAlign = "center"; g.fillStyle = ESCURO; g.font = `700 ${h * .26}px ${CANETA}`; g.fillText("田中カメラ修理", w / 2, h * .42, w * .86); g.font = `600 ${h * .2}px ${CANETA}`; g.fillText("田中 誠", w / 2, h * .78); }],
  ...Object.fromEntries(FICHAS.map(([a, b], i) => ["ficha" + i, [.095, .13, (g, w, h) => {
    g.fillStyle = ["#fbfaf4", "#f7e9a8", "#fbfaf4", "#cfe3ea", "#fbfaf4", "#f5d3cf"][i]; g.fillRect(0, 0, w, h); g.textAlign = "center"; g.fillStyle = "#2f5f9c"; g.font = `700 ${h * .1}px ${CANETA}`; g.fillText("修理票", w / 2, h * .13); linhas(g, w, h * .2, h * .92, 5, "rgba(47,95,156,.5)");
    aMao(g, "No. " + (1840 + i * 7), w / 2, h * .315, h * .11, TINTA); aMao(g, a, w / 2, h * .465, h * .12, TINTA, { larg: w * .84 }); if (b) aMao(g, b, w / 2, h * .605, h * .12, i === 5 ? VERMELHO : TINTA, { larg: w * .8 });
  }]])),
  ...Object.fromEntries([["部品取り", ESCURO], ["レンズ", "#1f3f96"], ["シャッター", ESCURO], ["ネジ · バネ", VERMELHO], ["説明書", ESCURO], ["ケース", "#1f6b45"]].map(([t, c], i) => ["rotulo" + i, [.15, .062, (g, w, h) => { g.fillStyle = "#f4efdf"; g.fillRect(0, 0, w, h); aMao(g, t, w / 2, h * .73, h * .62, c, { larg: w * .88 }); }]])),
};
function criarFolhas() {
  const cv = document.createElement("canvas"); cv.width = cv.height = LADO; const g = cv.getContext("2d"), onde = {}; let x = 4, y = 4, alto = 0;
  for (const [n, [w, h, f]] of Object.entries(PAPEIS).sort((a, b) => b[1][1] - a[1][1])) {
    const W = Math.round(w * PX), H = Math.round(h * PX); if (x + W + 4 > LADO) { x = 4; y += alto + 6; alto = 0; }
    g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); f(g, W, H); g.restore(); onde[n] = [w, h, x / LADO, (x + W) / LADO, 1 - (y + H) / LADO, 1 - y / LADO]; x += W + 6; alto = Math.max(alto, H);
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const M = mat(0xffffff, .88, 0, { map: t });
  return (pai, n, x, y, z, ry = 0, rz = 0, rx = 0, escala = 1) => {
    const [w, h, u0, u1, v0, v1] = onde[n], o = placa(pai, w * escala, h * escala, x, y, z, M), u = o.geometry.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) ? u1 : u0, u.getY(i) ? v1 : v0); o.rotation.set(rx, ry, rz, "YXZ"); return o;
  };
}

// Devolve os objetos prontos (.glb) que completam os cantos: tecnica3d.js os soma à lista OFICINA.
export function porVidaDaOficina({ cena, XE, XD, FUNDO, BALCAO, JAN, MAD, CLARA, ACO, PRETO, LATAO, dia = 1 }) {
  HOJE = dataDe(dia); const papel = criarFolhas(), livros = criarLivros(cena), M4 = (x, y, z, ry = 0) => new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);
  const CHAPA = mat(0x7d8a86, .5, .45), PAPELAO = mat(0xb68d5e, .95), PAPELAO2 = mat(0xa27a4e, .95), FITA = mat(0xd8c08e, .5), AZUL = mat(0x3c6ea0, .55), AMARELO = mat(0xe3b437, .5), VERM = mat(0xb23a30, .5), LOUCA = mat(0xe4e2d6, .3), COURO = mat(0x4a3022, .7), PANO = mat(0x3f5673, .95), CHA = mat(0x7d8a35, .2), TAG = mat(0xf2d23c, .9);
  // caixa de papelão fechada, com a fita e o rótulo na frente (+z)
  const pacote = (pai, w, h, d, x, y, z, rot, ry = 0, m = PAPELAO) => { const g = grupo(pai, x, y, z, ry); caixa(g, w, h, d, 0, 0, 0, m, 0); caixa(g, .045, .0015, d + .002, 0, h - .0005, 0, FITA, 0); caixa(g, .045, .05, .0015, 0, h - .05, d / 2, FITA, 0); if (rot !== undefined) papel(g, "rotulo" + rot, 0, h * .42, d / 2 + .002, 0, rnd(-.03, .03), 0, Math.min(1.25, (w - .03) / .15, h * .7 / .062)); return g; };
  const camera = (pai, forma, antiga, x, y, z, ry, etiqueta = true) => { const g = grupo(pai, x, y, z, ry); g.add(miniatura(forma, antiga)); if (etiqueta) { const t = caixa(g, .035, .05, .001, .045, -.001, .058, TAG, 0); t.rotation.x = -.25; } return g; };

  // ---------- estante de aço no canto do fundo ----------
  {
    const L = .96, P = .36, g = grupo(cena, XE + .03 + L / 2, 0, FUNDO + .02 + P / 2), N = [.09, .5, .9, 1.3, 1.7], h = N.map(y => y + .012), T = 1.74;
    for (const x of [-1, 1]) for (const z of [-1, 1]) { caixa(g, .032, T, .003, x * (L / 2 - .016), 0, z * P / 2, CHAPA, 0); caixa(g, .003, T, .032, x * L / 2, 0, z * (P / 2 - .016), CHAPA, 0); }
    for (const y of N) { caixa(g, L - .006, .012, P - .006, 0, y, 0, CHAPA, 0); caixa(g, L - .006, .03, .003, 0, y - .018, P / 2 - .004, CHAPA, 0); }
    // embaixo: caixas de câmera para tirar peça
    pacote(g, .42, .3, .3, -.24, h[0], .0, 0, .03); pacote(g, .36, .22, .28, .22, h[0], .01, 5, -.05, PAPELAO2);
    // manuais de serviço, com um espaço onde um foi tirado
    livros.fileira(M4(XE + .03 + L / 2, 0, FUNDO + .02 + P / 2), -.44, .02, h[1], .13, { alto: [.22, .3], fundo: .22 }); pacote(g, .3, .17, .26, .26, h[1], .02, 4, .04); pacote(g, .2, .09, .16, .28, h[1] + .172, .02, undefined, -.12, PAPELAO2);
    // gavetas abertas de peças
    [[AZUL, 1], [AZUL, 3], [AMARELO, 2], [VERM, 3]].forEach(([m, rot], i) => {
      const b = grupo(g, -.345 + i * .23, h[2], .03), w = .205, d = .27; caixa(b, w, .006, d, 0, 0, 0, m, 0); caixa(b, w, .15, .005, 0, 0, -d / 2, m, 0); for (const s of [-1, 1]) caixa(b, .005, .13, d, s * w / 2, 0, 0, m, 0); caixa(b, w, .075, .005, 0, 0, d / 2, m, 0); papel(b, "rotulo" + rot, 0, .037, d / 2 + .004, 0, 0, 0, .95);
      for (let k = 0; k < 9; k++) { const r = rnd(.016, .03), a = cano(b, r, r * .94, rnd(.012, .04), rnd(-.065, .065), .02 + (k / 3 | 0) * .026, rnd(-.09, .09), [ACO, PRETO, LATAO, PRETO][k % 4], 20); a.rotation.set(rnd(-.7, .7), 0, rnd(-.7, .7)); }
    });
    // na fila do conserto: três clientes e a câmera de brinquedo da Yui
    camera(g, "slr", true, -.36, h[3], .05, .15); camera(g, "tlr", true, -.15, h[3], .04, -.1); camera(g, "rf", true, .06, h[3], .05, -.2);
    { const b = grupo(g, .31, h[3], .05, -.12); caixa(b, .15, .095, .055, 0, 0, 0, AMARELO, .018); caixa(b, .05, .022, .04, 0, .09, 0, VERM, .008); const o = cano(b, .036, .036, .035, 0, 0, 0, AZUL); o.rotation.x = meia; o.position.set(0, .046, .042); const v = cano(b, .024, .024, .004, 0, 0, 0, LOUCA); v.rotation.x = meia; v.position.set(0, .046, .061); cano(b, .013, .013, .014, .05, .093, 0, VERM, 20); papel(b, "yui", -.05, .03, .074, 0, .08, -.22); }
    // em cima, sem encostar na prateleira alta
    pacote(g, .34, .13, .26, -.27, h[4], .02, 2, -.04, PAPELAO2); for (let i = 0; i < 3; i++) caixa(g, .24 - i * .02, .035, .19 - i * .01, .22, h[4] + i * .0352, .03, [PRETO, COURO, PANO][i], .004).rotation.y = (i - 1) * .06; // estojos
  }

  // ---------- parede da esquerda, do lado dele: o quadro das fichas ----------
  {
    const g = grupo(cena, XE, 1.5, -3.24, meia), W = .86, H = .56; papel(g, "cortica", 0, 0, .014); for (const s of [-1, 1]) { caixa(g, W + .05, .026, .024, 0, s * (H / 2 + .01) - .013, .012, MAD, .003); caixa(g, .026, H + .04, .024, s * (W / 2 + .012), -H / 2 - .02, .012, MAD, .003); }
    papel(g, "titulo", -.2, .235, .0155, 0, .01); papel(g, "pronto", .3, .235, .0155, 0, -.02); caixa(g, .003, .5, .001, .155, -.26, .0145, VERM, 0);
    const prega = (n, x, y, giro, k) => { papel(g, n, x, y, .017 + k * .0006, 0, giro, -.03); const t = bola(g, .0055, x + Math.sin(giro) * -.05, y + .054, .021 + k * .0006, [VERM, AZUL, AMARELO, LOUCA][k % 4]); t.castShadow = false; };
    let k = 0; for (let l = 0; l < 3; l++) for (let c = 0; c < 5; c++) { if (l === 2 && c > 2) continue; prega("ficha" + (l * 5 + c * 2 + l) % 6, -.355 + c * .108, .12 - l * .145, rnd(-.07, .07), k++); } // duas vagas na última fila
    for (const [x, y] of [[.225, .12], [.335, .11], [.23, -.03]]) prega("ficha" + (k * 5) % 6, x, y, rnd(-.09, .09), k++);
  }
  // o calendário, embaixo do diploma, e o desenho da neta entre o diploma e a câmera explodida
  papel(cena, "calendario", XE + .008, 1.36, -2.45, meia); caixa(cena, .012, .016, .272, XE + .008, 1.538, -2.45, ACO, 0);
  { const g = grupo(cena, XE + .006, 1.62, -1.955, meia); papel(g, "desenho", 0, 0, 0, 0, .035); for (const s of [-1, 1]) { const f = caixa(g, .05, .018, .0008, s * .14, .094 + s * .005, .001, FITA, 0); f.rotation.z = -s * .7; f.castShadow = false; } }

  // ---------- em cima do armário de gavetinhas ----------
  pacote(cena, .34, .2, .2, XD - .14, 1.952, -3.62, 0, -meia + .03); pacote(cena, .26, .13, .19, XD - .14, 1.952, -3.25, 1, -meia - .04, PAPELAO2); pacote(cena, .22, .1, .17, XD - .14, 2.084, -3.25, undefined, -meia + .1); pacote(cena, .27, .17, .2, XD - .14, 1.952, -2.93, 5, -meia + .02);

  // ---------- frente: revistas embaixo da vitrine ----------
  {
    const x0 = JAN[0] + .04, x1 = JAN[1] - .04, xm = (x0 + x1) / 2, l = x1 - x0, zc = -.2, P = .22; for (const x of [x0, xm, x1]) caixa(cena, .022, .7, P, x, 0, zc, MAD, 0); for (const y of [.05, .37]) caixa(cena, l, .018, P, xm, y, zc, MAD, 0); caixa(cena, l, .05, .015, xm, 0, zc - P / 2 + .02, MAD, 0);
    const b = M4(xm, 0, zc, Math.PI), f = P / 2 - .012, m = l / 2 - .02; // de costas para a rua; o x local cresce para a esquerda da sala
    livros.fileira(b, -m, -.03, .388, f, { alto: [.2, .27], fundo: .18 }); livros.fileira(b, .03, m - .24, .388, f, { alto: [.21, .27], fundo: .18, finos: true }); livros.fileira(b, .03, m, .068, f, { alto: [.2, .28], fundo: .18 }); livros.fileira(b, -m, -m + .34, .068, f, { alto: [.2, .26], fundo: .18, finos: true });
    livros.pilha(M4(x0 + .13, .388, zc, Math.PI + .05), 7, { l: .2, p: .18 }); pacote(cena, .32, .19, .17, xm + .22, .068, zc, 4, Math.PI);
  }
  // banco de espera: almofada, e a revista que alguém largou aberta em cima da pilha
  { const z = -1.33, g = grupo(cena, XE + .24, .452, z, .06), geo = new THREE.BoxGeometry(.36, .07, .38, 16, 2, 16), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / .18, v = p.getZ(i) / .19, q = (1 - u ** 4) * (1 - v ** 4); p.setY(i, p.getY(i) * (.3 + .7 * q) - .02 * Math.exp(-(u * u + v * v) * 5)); p.setX(i, p.getX(i) * (1 - .05 * (1 - v * v))); p.setZ(i, p.getZ(i) * (1 - .05 * (1 - u * u))); } geo.computeVertexNormals(); const o = new THREE.Mesh(geo, PANO); o.position.y = .034; o.castShadow = o.receiveShadow = true; g.add(o); bola(g, .009, 0, .05, 0, LOUCA); }
  livros.pilha(M4(XE + .22, .452, -.78, meia + .12), 4, { l: .2, p: .27 });

  // ---------- balcão: chá pela metade, cartões e os envelopes de conserto ----------
  const y = BALCAO.alt, copo = grupo(cena, -.06, y, -2.44); torno(copo, [[0, 0], [.026, 0], [.03, .006], [.034, .05], [.035, .078], [.032, .078], [.03, .05], [.026, .008]], 0, 0, 0, LOUCA); cano(copo, .0315, .0315, .001, 0, .056, 0, CHA, 28);
  { const g = grupo(cena, -.93, y, -2.45, .12); caixa(g, .1, .006, .05, 0, 0, 0, MAD, .002); caixa(g, .1, .022, .004, 0, .004, .018, MAD, .001); for (let i = 0; i < 5; i++) papel(g, "cartao", 0, .036, .012 - i * .003, 0, 0, -.22); }
  { const g = grupo(cena, -.56, y, -2.42, .18); for (let i = 0; i < 5; i++) caixa(g, .16, .012, .115, rnd(-.005, .005), i * .0121, rnd(-.004, .004), i % 2 ? PAPELAO : FITA, .002).rotation.y = rnd(-.05, .05); const t = papel(g, "ficha4", 0, .0615, 0, 0, .1, -meia, .8); t.receiveShadow = true; }
  // canto do banquinho: papel e lápis de cor
  { const g = grupo(cena, -1.52, .242, -1.86, meia + .2); caixa(g, .17, .002, .12, 0, 0, 0, LOUCA, 0); [VERM, AZUL, AMARELO].forEach((m, i) => { const l = cano(g, .0035, .0035, .1, 0, 0, 0, m, 6); l.rotation.set(meia, 0, .5 - i * .55); l.position.set(-.03 + i * .035, .006, .01); }); }
  // interruptor e tomada entre a vitrine e a porta
  caixa(cena, .07, .115, .008, (JAN[1] + .55) / 2, 1.18, -.085, LOUCA, .003); caixa(cena, .024, .05, .006, (JAN[1] + .55) / 2, 1.212, -.091, LOUCA, .002);
  papel(cena, "cartaz", XD - .004, 1.62, -.42, -meia);

  livros.fechar();
  return [
    ["ar", XE + .115, 2.06, -.86, meia], ["banquinho", -1.52, 0, -1.86, meia + .2], ["caixa-aberta", -.36, 0, FUNDO + .27, .1], ["cesto", .2, 0, FUNDO + .26, 0], ["porta-guarda-chuva", XD - .16, 0, -.2], ["extintor", XD - .15, 0, -.5, -meia], ["gato", XD - .17, 1.491, -1.365, -meia],
  ];
}
