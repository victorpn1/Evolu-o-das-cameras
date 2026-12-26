// Tudo o que é papel na loja do Mori-san: etiquetas de preço, cartões de marca, avisos escritos à mão, livros e revistas.
// Textos, títulos e marcas de filme são inventados. As figuras saem em atlas, para dezenas de papéis virarem uma malha só.
import * as THREE from "three";
import { gerador } from "./estoque.js";
import { foto } from "./ambientacao.js";
import { CANETA, PINCEL } from "./letras.js";

const acaso = gerador(0x1974), rnd = (a, b) => a + acaso() * (b - a), um = (l) => l[acaso() * l.length | 0];
const FONTE = `"Hiragino Sans","Yu Gothic","Noto Sans JP","Segoe UI",sans-serif`;
const VERMELHO = "#c4231a", AZUL = "#1f3f96", PRETO = "#1b1a1a";

// texto de pincel atômico: cada letra sai um pouco torta e com a tinta mais forte onde a caneta parou
export function aMao(g, txt, x, y, tam, cor, { larg = 1e9, fonte = PINCEL, treme = 1, alinha = "center" } = {}) {
  g.font = `${tam}px ${fonte}`; g.textBaseline = "alphabetic"; g.textAlign = "left"; g.fillStyle = cor;
  const total = g.measureText(txt).width, esc = Math.min(1, larg / total); let cx = x - (alinha === "center" ? total * esc / 2 : alinha === "right" ? total * esc : 0);
  for (const c of txt) { const l = g.measureText(c).width * esc; g.save(); g.translate(cx + l / 2, y + rnd(-.03, .03) * tam * treme); g.rotate(rnd(-.045, .045) * treme); g.scale(esc, 1); g.globalAlpha = rnd(.88, 1); g.fillText(c, -l / 2 / esc, 0); g.restore(); cx += l; }
  return total * esc;
}
const sujar = (g, x, y, w, h, n = 60) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${acaso() < .5 ? "255,255,255" : "80,60,30"},${rnd(.02, .09)})`; g.fillRect(x + rnd(0, w), y + rnd(0, h), rnd(1, 4), rnd(1, 3)); } };

// ---------- etiqueta de preço ----------
// Papel de uns 5 × 4 cm escrito à caneta. Três tipos, que se distinguem de longe:
//   comum: creme, branco, verde-água ou rosa;
//   remarcada: limão, com o preço velho riscado de vermelho (o preço que vale é o de sempre, o riscado é só desenho);
//   antiga: papel pardo, manchado e desbotado. É a pista de que o preço ficou velho, então nenhuma outra usa esse tom.
const NOTA_JP = { A: ["美品", "#1f6b45"], B: ["良品", "#1b3f8f"], C: ["並品", "#7a5a22"], J: ["ジャンク", "#b3261c"] };
const PAPEL_PRECO = ["#fbfaf4", "#f6efdc", "#fbfaf4", "#cfeadb", "#f6efdc", "#f7d9df", "#fbfaf4"];
export const ETIQUETA = { px: 256, py: 192, larg: .05, alt: .0375 };
export function desenharEtiqueta(g, ox, oy, w, h, est, nome) {
  const [jp, corJp] = NOTA_JP[est.estado?.nota] || ["", "#222"], n = nome.length * 5 + (nome.charCodeAt(nome.length - 1) || 0), limao = est.remarcada && !est.antiga;
  const tinta = est.antiga ? "#6b533a" : n % 3 ? "#24304f" : "#1d1c1b";
  g.save(); g.beginPath(); g.rect(ox, oy, w, h); g.clip(); g.translate(ox, oy);
  g.fillStyle = est.antiga ? "#c9a467" : limao ? "#f2ea2a" : PAPEL_PRECO[n % PAPEL_PRECO.length]; g.fillRect(0, 0, w, h);
  if (est.antiga) { // mancha de umidade, borda tostada e a fita que já secou
    for (let i = 0; i < 5; i++) { const x = w * ((n * 7 + i * 37) % 100) / 100, y = h * ((n * 3 + i * 53) % 100) / 100, q = g.createRadialGradient(x, y, h * .05, x, y, h * .4); q.addColorStop(0, "rgba(120,78,30,.05)"); q.addColorStop(.85, "rgba(120,78,30,.3)"); q.addColorStop(1, "rgba(120,78,30,0)"); g.fillStyle = q; g.fillRect(0, 0, w, h); }
    g.strokeStyle = "rgba(96,58,20,.5)"; g.lineWidth = h * .05; g.strokeRect(0, 0, w, h); g.fillStyle = "rgba(226,196,120,.6)"; g.fillRect(w * .38, 0, w * .24, h * .1);
  } else { g.strokeStyle = "rgba(60,70,110,.28)"; g.lineWidth = Math.max(1, h * .008); for (const y of [.36, .55]) { g.beginPath(); g.moveTo(w * .05, h * y); g.lineTo(w * .95, h * y); g.stroke(); } const q = g.createLinearGradient(0, h * .8, 0, h); q.addColorStop(0, "rgba(0,0,0,0)"); q.addColorStop(1, "rgba(0,0,0,.08)"); g.fillStyle = q; g.fillRect(0, 0, w, h); }
  // nome em até duas linhas, diminuindo a letra até caber
  let tam = h * .165, linhas; g.textBaseline = "alphabetic"; g.textAlign = "left";
  for (; tam > h * .09; tam -= 1) { g.font = `${tam}px ${CANETA}`; linhas = [""]; for (const p of nome.split(" ")) { const t = (linhas.at(-1) + " " + p).trim(); if (g.measureText(t).width < w * .9) linhas[linhas.length - 1] = t; else linhas.push(p); } if (linhas.length <= 2) break; }
  g.fillStyle = tinta; linhas.slice(0, 2).forEach((l, i) => g.fillText(l, w * .05, h * (linhas.length > 1 ? .165 : .24) + i * h * .175, w * .9));
  // nota em japonês num carimbo
  g.font = `bold ${h * .125}px ${FONTE}`; const lj = g.measureText(jp).width + h * .08; g.globalAlpha = est.antiga ? .55 : .92;
  if (jp) { g.strokeStyle = g.fillStyle = corJp; g.lineWidth = h * .014; g.strokeRect(w * .05, h * .395, lj, h * .165); g.fillText(jp, w * .05 + h * .04, h * .525); } g.globalAlpha = 1;
  // preço
  g.textAlign = "right"; const vale = est.preco + (est.junk ? "" : "-");
  if (limao) {
    const velho = "¥" + (Math.ceil(est.precoNum * (1.12 + n % 4 * .06) / 100) * 100).toLocaleString("en-US");
    g.font = `${h * .16}px ${CANETA}`; g.fillStyle = tinta; g.fillText(velho, w * .95, h * .535); const l = g.measureText(velho).width;
    g.strokeStyle = VERMELHO; g.lineWidth = h * .026; g.beginPath(); g.moveTo(w * .97, h * .455); g.lineTo(w * .93 - l, h * .5); g.moveTo(w * .96, h * .505); g.lineTo(w * .95 - l, h * .53); g.stroke();
  }
  g.fillStyle = est.antiga ? "#8f4a33" : VERMELHO; g.font = `${h * (limao ? .3 : .27)}px ${limao ? PINCEL : CANETA}`; g.fillText(vale, w * .95, h * .86, w * .9);
  g.strokeStyle = g.fillStyle; g.lineWidth = h * .014; g.beginPath(); g.moveTo(w * .32, h * .915); g.lineTo(w * .95, h * .9); g.stroke();
  g.textAlign = "left"; g.restore();
}

// ---------- cartões de marca (marcas.js) ----------
export function cartaoDeMarca(g, x, y, w, h, nome, jp, vermelho, pequeno) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = um(["#fbfaf5", "#f8f5ea", "#fbfaf5"]); g.fillRect(x, y, w, h); sujar(g, x, y, w, h, 40);
  const cor = vermelho ? VERMELHO : pequeno ? PRETO : AZUL;
  if (pequeno || jp === nome) aMao(g, pequeno ? jp : nome, x + w / 2, y + h * .72, h * .6, cor, { larg: w * .9 });
  else { aMao(g, nome, x + w / 2, y + h * .56, h * .5, cor, { larg: w * .9 }); aMao(g, jp, x + w / 2, y + h * .88, h * .23, PRETO, { larg: w * .86 }); }
  g.restore();
}

// ---------- avisos e cartazes ----------
// [largura/altura, papel, linhas: [texto, tamanho em fração da altura, y, cor]]
const V = VERMELHO, A = AZUL, P = PRETO, LIMAO = "#f2ea2a", BRANCO = "#fbfaf5", CREME = "#f5edd6", ROSA = "#f7d3dc", MENTA = "#cdeadb";
const AVISOS = {
  baixou: [1.5, LIMAO, [["値下げ中！", .34, .42, V], ["PREÇOS BAIXANDO", .14, .66, P], ["まだ途中です  森", .15, .88, A]]],
  junk: [1.6, "#f4cf2e", [["ジャンク", .42, .5, P], ["¥500〜 現状品", .2, .82, V]]],
  bolsa: [1.5, BRANCO, [["袋、あけて", .27, .34, A], ["見てOKです", .27, .66, A], ["PODE ABRIR E OLHAR", .1, .88, P]]],
  compra: [.75, BRANCO, [["高価", .22, .26, V], ["買取", .22, .5, V], ["COMPRAMOS", .085, .66, P], ["古いカメラ、", .08, .8, P], ["お持ちください", .08, .91, P]]],
  manual: [2.4, BRANCO, [["取扱説明書", .4, .48, P], ["各 ¥300 MANUAIS", .28, .86, V]]],
  revista: [1.7, CREME, [["カメラ雑誌", .3, .38, A], ["3冊 ¥500", .34, .8, V]]],
  tripe: [1.6, MENTA, [["三脚", .4, .46, P], ["¥1,000〜", .34, .86, V]]],
  filme: [1.4, BRANCO, [["フィルム", .3, .36, "#1a7a45"], ["あります", .26, .66, "#1a7a45"], ["35mm・120", .14, .88, P]]],
  conserto: [1.4, CREME, [["修理", .36, .42, P], ["うけたまわります", .14, .66, P], ["CONSERTOS", .12, .86, A]]],
  camera: [1.3, BRANCO, [["防犯カメラ", .2, .4, V], ["作動中", .28, .76, V]]],
  fungo: [1.5, ROSA, [["レンズのカビ、", .19, .32, P], ["光にすかして", .19, .58, P], ["見てください", .19, .84, P]]],
  caixa: [1.7, BRANCO, [["お会計", .4, .48, P], ["CAIXA", .22, .84, V]]],
  preco: [1.3, CREME, [["値段、", .24, .34, P], ["相談のります", .19, .64, P], ["PODE NEGOCIAR", .1, .87, V]]],
  hora: [1.4, BRANCO, [["本日", .2, .3, P], ["19:30まで", .3, .68, V], ["ABERTO ATÉ 19:30", .1, .88, P]]],
  tudo300: [1.7, LIMAO, [["ひとつ", .24, .34, P], ["¥300", .5, .84, V]]],
  vendido: [1.9, ROSA, [["売約済", .5, .58, V], ["RESERVADO", .2, .86, P]]],
  promete: [1.2, BRANCO, [["直します。", .2, .36, A], ["でも時間を", .17, .62, A], ["ください。森", .17, .86, A]]],
  licenca: [1.1, BRANCO, [["古物商", .22, .38, P], ["第3010号", .13, .6, P], ["森 写真機店", .13, .84, P]]],
  olhe: [1.5, MENTA, [["店内撮影は", .2, .38, P], ["ひと声どうぞ", .2, .68, P]]],
  troca: [1.5, CREME, [["下取り", .34, .44, V], ["TROCAMOS SUA CÂMERA", .1, .66, P], ["まずは見せてください", .12, .86, P]]],
};
const CARTAZES = [["MORI FILM 100", "夏をのこそう", "#0f6b4a"], ["森写真コンテスト", "第三十二回", "#8c1d1d"], ["MORI 35", "ポケットに、旅を。", "#20386e"], ["カメラの森", "創刊五十年", "#a5681b"], ["モノクロの夜", "写真展", "#1b1b1d"], ["星を撮る", "MORI LENS 50", "#24305e"]];
// papel visto por trás não mostra a letra ao contrário: é liso
export function versoLiso(m) {
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\n if (!gl_FrontFacing) diffuseColor.rgb = vec3(.74, .71, .64);").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n if (!gl_FrontFacing) totalEmissiveRadiance = vec3(0.);"); };
  m.customProgramCacheKey = () => "verso"; return m;
}
const NC = 512, COLS = 6;
export function criarPapeis(cena) {
  const nomes = [...Object.keys(AVISOS), ...CARTAZES.map((_, i) => "cartaz" + i)], LIN = Math.ceil(nomes.length / COLS), cv = document.createElement("canvas"); cv.width = NC * COLS; cv.height = NC * LIN;
  const g = cv.getContext("2d"), onde = {}, pos = [], uv = [], idx = [], v = new THREE.Vector3(), m = new THREE.Matrix4(), q = new THREE.Quaternion();
  nomes.forEach((n, i) => {
    const x = i % COLS * NC, y = (i / COLS | 0) * NC, av = AVISOS[n], r = av ? av[0] : .72, w = r > 1 ? NC - 8 : (NC - 8) * r, h = r > 1 ? (NC - 8) / r : NC - 8;
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y);
    if (av) { g.fillStyle = av[1]; g.fillRect(0, 0, w, h); sujar(g, 0, 0, w, h, 160); for (const [t, tam, yy, c] of av[2]) aMao(g, t, w / 2, yy * h, tam * h, c, { larg: w * .92 }); if (acaso() < .6) { g.strokeStyle = "rgba(60,50,40,.12)"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, h * rnd(.45, .55)); g.lineTo(w, h * rnd(.45, .55)); g.stroke(); } }
    else { const [t, s, c] = CARTAZES[+n.slice(6)], f = foto(420, 420).image; g.drawImage(f, 14, 14, 392, 392, 0, 0, w, h * .76); g.fillStyle = c; g.fillRect(0, h * .74, w, h * .26); g.fillStyle = "#f7f3e8"; g.textAlign = "center"; g.font = `900 ${h * .095}px ${FONTE}`; g.fillText(t, w / 2, h * .855, w * .9); g.font = `600 ${h * .055}px ${FONTE}`; g.fillText(s, w / 2, h * .94, w * .9); g.fillStyle = "rgba(255,244,214,.1)"; g.fillRect(0, 0, w, h); for (const px of [w * .33, w * .66]) { g.fillStyle = "rgba(255,255,255,.12)"; g.fillRect(px, 0, 2, h); } }
    g.restore(); onde[n] = { r, u0: x / cv.width, u1: (x + w) / cv.width, v0: 1 - (y + h) / cv.height, v1: 1 - y / cv.height };
  });
  const folhas = []; // onde ficou cada papel, para ferramentas/conferir-atravessados.js
  return {
    folhas, nomes, avisos: Object.keys(AVISOS), cartazes: CARTAZES.map((_, i) => "cartaz" + i),
    // papel com o centro em (x, y, z) e a frente para o giro ry; dobra: quanto a ponta de baixo levanta da parede
    por(nome, larg, x, y, z, ry = 0, rz = 0, rx = 0, dobra = .006) {
      const o = onde[nome], alt = larg / o.r, b = pos.length / 3; q.setFromEuler(new THREE.Euler(rx, ry, rz, "YXZ")); m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, 1, 1)); folhas.push({ nome, m: m.clone(), larg, alt });
      for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) { const t = j / 2; v.set((i - .5) * larg, (.5 - t) * alt, t * t * dobra).applyMatrix4(m); pos.push(v.x, v.y, v.z); uv.push(i ? o.u1 : o.u0, o.v1 + (o.v0 - o.v1) * t); }
      for (let j = 0; j < 2; j++) { const k = b + j * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
      return alt;
    },
    fechar() {
      const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
      const malha = new THREE.Mesh(geo, versoLiso(new THREE.MeshStandardMaterial({ map: tx, roughness: .85, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: .08 }))); malha.receiveShadow = true; malha.userData.nome = "papéis"; cena.add(malha); return malha;
    },
  };
}

// ---------- livros, revistas e manuais ----------
const TITULOS = ["カメラの森", "写真術入門", "レンズ通信", "昭和の写真機", "月刊 写真散歩", "暗室の手引", "京都を撮る", "中判カメラ全書", "写真工房", "名機めぐり", "世界のカメラ", "モノクロ現像", "山と写真", "鉄道を撮る", "写真年鑑", "フィルム読本", "広角の眼", "望遠の眼", "露出のはなし", "光と影"];
const LOMBO = ["#ece6d6", "#ddd4bd", "#efece2", "#dcaab4", "#c3d4cf", "#e8e0cc", "#4a5f80", "#d9cfae", "#e9e4d8", "#c98f9c", "#e4ddca", "#7d4a4c", "#cfd8d4", "#ece6d6", "#3a3c40"];
const NL = 40, ALTO = 1024, LARG = 2048, CAPAS = 6;
export function criarLivros(cena) {
  const cv = document.createElement("canvas"); cv.width = LARG; cv.height = ALTO + 480; const g = cv.getContext("2d"), lw = LARG / NL, cw = LARG / CAPAS | 0;
  for (let i = 0; i < NL; i++) {
    const f = LOMBO[(i * 7 + (i / 15 | 0)) % LOMBO.length], escuro = parseInt(f.slice(1, 3), 16) * .3 + parseInt(f.slice(3, 5), 16) * .6 + parseInt(f.slice(5), 16) * .1 < 140, x = i * lw;
    g.save(); g.beginPath(); g.rect(x, 0, lw, ALTO); g.clip(); g.fillStyle = f; g.fillRect(x, 0, lw, ALTO);
    if (i % 4 === 0) { g.fillStyle = um(["#b04a40", "#4a628c", "#5a8468", "#c9a24c"]); g.fillRect(x, 60, lw, 90); g.fillRect(x, ALTO - 120, lw, 40); }
    const t = TITULOS[i % TITULOS.length], tam = Math.min(lw * .72, 620 / t.length); g.font = `800 ${tam}px ${i % 4 ? FONTE : PINCEL}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = escuro ? "#f5efe0" : i % 5 === 2 ? VERMELHO : "#23211f";
    [...t].forEach((c, k) => g.fillText(c, x + lw / 2, 210 + k * tam * 1.08)); g.font = `700 ${lw * .44}px ${FONTE}`; g.fillText(String(60 + i * 7 % 39), x + lw / 2, ALTO - 170);
    const q = g.createLinearGradient(x, 0, x + lw, 0); q.addColorStop(0, "rgba(0,0,0,.35)"); q.addColorStop(.2, "rgba(255,255,255,.15)"); q.addColorStop(.8, "rgba(0,0,0,.02)"); q.addColorStop(1, "rgba(0,0,0,.4)"); g.fillStyle = q; g.fillRect(x, 0, lw, ALTO);
    g.fillStyle = "rgba(90,66,30,.16)"; g.fillRect(x, 0, lw, 26); g.restore(); sujar(g, x, 0, lw, ALTO, 50);
  }
  for (let i = 0; i < CAPAS; i++) {
    const x = i * cw, y = ALTO, c = ["#c4231a", "#1f3f96", "#e2b33a", "#1a7a45", "#23262c", "#d26a8a"][i]; g.drawImage(foto(340, 480).image, x, y, cw, 480); g.fillStyle = c; g.fillRect(x, y, cw, 92); g.fillStyle = i === 2 ? "#1b1a1a" : "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 62px ${FONTE}`; g.fillText(TITULOS[[0, 4, 2, 8, 9, 18][i]], x + cw / 2, y + 50, cw - 24);
    g.textAlign = "left"; g.font = `800 26px ${FONTE}`; g.fillStyle = "#fff"; g.shadowColor = "#000"; g.shadowBlur = 6; g.fillText(["特集 名機の時代", "冬の光", "50mm 標準レンズ", "旅と一台", "夜を写す", "春の桜"][i], x + 20, y + 400, cw - 40); g.fillText(["昭和58年 4月号", "12月号", "¥780", "7月号", "昭和61年", "3月号"][i], x + 20, y + 440, cw - 40); g.shadowBlur = 0;
  }
  const pos = [], uv = [], nor = [], idx = [], v = new THREE.Vector3(), n3 = new THREE.Matrix3(), molde = new THREE.BoxGeometry(1, 1, 1), P0 = molde.attributes.position, N0 = molde.attributes.normal, U0 = molde.attributes.uv, m = new THREE.Matrix4(), q = new THREE.Quaternion();
  const FOLHAS = [.5 / LARG, 0]; // o miolo usa a cor clara da borda do primeiro lombo
  const folhas = [];
  return {
    folhas,
    // caixa l (grossura) × a × p; a lombada (ou a capa) fica na face +z antes do giro
    por(l, a, p, matriz, qual = acaso() * NL | 0, capa = -1) {
      const b = pos.length / 3; n3.getNormalMatrix(matriz); folhas.push({ nome: "livro", m: matriz.clone(), larg: l, alt: a, fundo: p });
      for (let i = 0; i < 24; i++) {
        const face = i >> 2; v.set(P0.getX(i) * l, P0.getY(i) * a, P0.getZ(i) * p).applyMatrix4(matriz); pos.push(v.x, v.y, v.z); v.set(N0.getX(i), N0.getY(i), N0.getZ(i)).applyMatrix3(n3).normalize(); nor.push(v.x, v.y, v.z);
        const u = U0.getX(i), t = U0.getY(i);
        if (capa >= 0 && face === 2) uv.push((capa * cw + 3 + u * (cw - 6)) / LARG, (4 + t * 472) / cv.height); // revista deitada: a capa é a face de cima
        else if (face === 4 && capa < 0) uv.push((qual + .04 + u * .92) / NL, 1 - (4 + (1 - t) * (ALTO - 8)) / cv.height);
        else if (face < 2 && capa < 0) uv.push((qual + .5) / NL, 1 - 40 / cv.height); // capa e contracapa: a cor do lombo
        else uv.push(FOLHAS[0] + .012, 1 - 100 / cv.height);
      }
      for (let f = 0; f < 6; f++) { const k = b + f * 4; idx.push(k, k + 2, k + 1, k + 2, k + 3, k + 1); }
    },
    // fileira de lombadas de x0 a x1 (ao longo do x local de base), em pé no y dado; volta e meia uma cai de lado sobre a vizinha
    fileira(base, x0, x1, y, z, { alto = [.21, .285], fundo = .2, finos = false } = {}) {
      let x = x0, inclina = 0, serie = 0, resta = 0;
      while (x < x1) {
        if (resta-- <= 0) { serie = acaso() * NL | 0; resta = acaso() * 5 | 0; inclina = acaso() < .16 ? rnd(-.12, .12) : 0; }
        const l = finos ? rnd(.003, .007) : rnd(.007, .024), a = resta > 2 ? alto[1] - .01 : rnd(...alto); if (x + l > x1) break;
        q.setFromEuler(new THREE.Euler(0, 0, inclina)); m.compose(new THREE.Vector3(x + l / 2, y + a / 2 + Math.abs(Math.sin(inclina)) * l, z - fundo / 2 + rnd(-.008, .004)), q, new THREE.Vector3(1, 1, 1)); this.por(l, a, fundo, m.premultiply(base), serie); x += l + .0006;
      }
    },
    // pilha de revistas deitadas, com a capa da de cima à mostra; devolve a altura
    pilha(base, n, { l = .21, p = .285 } = {}) {
      let y = 0; for (let i = 0; i < n; i++) { const a = rnd(.005, .014); q.setFromEuler(new THREE.Euler(0, rnd(-.06, .06), 0)); m.compose(new THREE.Vector3(rnd(-.006, .006), y + a / 2, rnd(-.006, .006)), q, new THREE.Vector3(1, 1, 1)); this.por(l, a, p, m.premultiply(base), 0, acaso() * CAPAS | 0); y += a + .0004; } return y;
    },
    fechar() {
      const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; const malha = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tx, roughness: .62 })); malha.castShadow = malha.receiveShadow = true; malha.userData.nome = "livros"; cena.add(malha); return malha;
    },
  };
}
