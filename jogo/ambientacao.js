// O que dá profundidade ao interior da loja: chão de vinil gasto, sombra nos cantos, caixotes vazados, caixas de papelão de
// verdade, cestos, bandeiras de pano, papelada, a parede atrás do balcão e o depósito que se vê pela porta dos fundos.
// jogo.js continua montando a loja; aqui ficam as peças novas. Tudo usa sorteio próprio, para não mexer no da loja.
import * as THREE from "three";
import { mergeGeometries } from "./vendor/addons/utils/BufferGeometryUtils.js";
import { gerador } from "./estoque.js";
import { criarAssado, ceuAberto } from "./assado.js";
import { CANETA } from "./letras.js";

const acaso = gerador(0x51a7), rnd = (a, b) => a + acaso() * (b - a), um = (l) => l[acaso() * l.length | 0];
const FONTE = `"Hiragino Sans","Yu Gothic","Noto Sans JP","Segoe UI",sans-serif`;
export const LETRA_DE_MAO = CANETA;
const tela = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const graos = (g, w, h, n, a) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${acaso() < .5 ? "255,255,255" : "0,0,0"},${acaso() * a})`; g.fillRect(rnd(0, w), rnd(0, h), rnd(1, 3), rnd(1, 3)); } };

// ---------- texturas ----------
// Vinil cinza-claro liso, com a emenda das mantas quase sumida, riscado e encardido por anos de gente passando. A figura cobre 1,8 m.
export const texVinil = () => tela(1024, 1024, (g, w, h) => {
  g.fillStyle = "#8d9294"; g.fillRect(0, 0, w, h); graos(g, w, h, 30000, .06);
  g.filter = "blur(18px)"; for (let i = 0; i < 40; i++) { g.fillStyle = acaso() < .7 ? `rgba(58,52,44,${rnd(.04, .12)})` : `rgba(235,240,242,${rnd(.05, .12)})`; g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(30, 170), rnd(16, 70), rnd(0, 3), 0, 7); g.fill(); } g.filter = "none";
  for (let i = 0; i < 46; i++) { g.strokeStyle = `rgba(34,32,30,${rnd(.03, .13)})`; g.lineWidth = rnd(1.5, 6); const x = rnd(0, w), y = rnd(0, h), a = rnd(0, 6.3), l = rnd(10, 90); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * .5 + rnd(-8, 8), y + Math.sin(a) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  g.strokeStyle = "rgba(60,58,56,.4)"; g.lineWidth = 2; g.beginPath(); g.moveTo(512, 0); g.lineTo(512, h); g.moveTo(0, 1); g.lineTo(w, 1); g.stroke();
});
// Carpete cinza-escuro da entrada: laço curto, mais claro e achatado onde todo mundo pisa. A figura cobre 1 m.
export const texCarpete = () => tela(512, 512, (g, w, h) => {
  g.fillStyle = "#54575c"; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) { const v = rnd(-22, 22); g.fillStyle = v > 0 ? `rgba(200,204,210,${v / 110})` : `rgba(0,0,0,${-v / 70})`; g.fillRect(x + (y / 4 % 2) * 2, y, 3, 3); }
  g.filter = "blur(16px)"; for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(${acaso() < .5 ? "150,146,138" : "20,18,16"},${rnd(.08, .16)})`; g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(20, 90), rnd(14, 50), rnd(0, 3), 0, 7); g.fill(); } g.filter = "none";
});
// Fundo dos armários: chapa escura, clara só perto das fitas de luz dos lados e do alto.
export const texFundoArmario = () => tela(256, 256, (g, w, h) => {
  g.fillStyle = "#26282b"; g.fillRect(0, 0, w, h); const l = g.createLinearGradient(0, 0, w, 0); l.addColorStop(0, "rgba(255,255,255,.85)"); l.addColorStop(.035, "rgba(240,245,255,.4)"); l.addColorStop(.12, "rgba(200,210,225,.09)"); l.addColorStop(.5, "rgba(4,5,7,.6)"); l.addColorStop(.88, "rgba(200,210,225,.09)"); l.addColorStop(.965, "rgba(240,245,255,.4)"); l.addColorStop(1, "rgba(255,255,255,.85)"); g.fillStyle = l; g.fillRect(0, 0, w, h);
  const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.35)"); g.fillStyle = v; g.fillRect(0, 0, w, h);
});

// Fotos coladas pela loja: cenas pequenas, em cor ou preto e branco. Inventadas, como as de um álbum velho.
export function foto(w = 300, h = 220) {
  return tela(w, h, (g) => {
    const pb = acaso() < .4, k = acaso() * 7 | 0, T = pb ? ["#e8e4da", "#b9b4a8", "#6f6b63", "#2c2a27", "#8f8a80"] : um([["#ffd9a6", "#e98f5a", "#7a4a4a", "#2a2233", "#c96a4a"], ["#bfe0ee", "#7fb2cc", "#4a7a5a", "#1e3528", "#d9c79a"], ["#2a3a66", "#51407a", "#241d3a", "#0f1020", "#ffcf70"]]);
    const ceu = g.createLinearGradient(0, 0, 0, h * .7); ceu.addColorStop(0, T[1]); ceu.addColorStop(1, T[0]); g.fillStyle = ceu; g.fillRect(0, 0, w, h);
    const gente = (x, y, a, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y - a * .86, a * .14, 0, 7); g.fill(); g.beginPath(); g.roundRect(x - a * .17, y - a * .7, a * .34, a * .72, a * .1); g.fill(); };
    if (k === 0) { g.fillStyle = T[2]; g.beginPath(); g.moveTo(0, h * .7); g.lineTo(w * .38, h * .26); g.lineTo(w * .46, h * .26); g.lineTo(w, h * .7); g.fill(); g.fillStyle = T[0]; g.beginPath(); g.moveTo(w * .3, h * .36); g.lineTo(w * .38, h * .26); g.lineTo(w * .46, h * .26); g.lineTo(w * .56, h * .36); g.lineTo(w * .46, h * .33); g.lineTo(w * .41, h * .4); g.fill(); g.fillStyle = T[3]; g.fillRect(0, h * .68, w, h * .32); }
    else if (k === 1) { for (let i = 0; i < 7; i++) { const a = rnd(.35, .8) * h; g.fillStyle = [T[2], T[3]][i % 2]; g.fillRect(i * w / 7, h * .85 - a, w / 7 + 1, a); g.fillStyle = T[4]; for (let j = 0; j < 10; j++) if (acaso() < .5) g.fillRect(i * w / 7 + 6 + (j % 3) * 11, h * .85 - a + 10 + (j / 3 | 0) * 16, 6, 8); } g.fillStyle = T[3]; g.fillRect(0, h * .84, w, h); gente(w * .4, h * .97, h * .34, "#111"); gente(w * .55, h * .98, h * .36, T[2]); }
    else if (k === 2) { g.fillStyle = T[2]; g.fillRect(0, h * .66, w, h); g.fillStyle = pb ? "#3a3733" : "#b8321f"; g.fillRect(w * .2, h * .24, w * .6, h * .07); g.fillRect(w * .26, h * .38, w * .48, h * .05); g.fillRect(w * .3, h * .26, w * .05, h * .6); g.fillRect(w * .65, h * .26, w * .05, h * .6); }
    else if (k === 3) { g.fillStyle = T[2]; g.fillRect(0, 0, w, h); const l = g.createRadialGradient(w * .6, h * .3, 5, w * .5, h * .5, w * .6); l.addColorStop(0, T[0]); l.addColorStop(1, T[3]); g.fillStyle = l; g.fillRect(0, 0, w, h); g.fillStyle = pb ? "#c9c2b4" : "#e0b08a"; g.beginPath(); g.ellipse(w * .5, h * .47, h * .19, h * .24, 0, 0, 7); g.fill(); g.fillStyle = "#1c1714"; g.beginPath(); g.ellipse(w * .5, h * .34, h * .22, h * .15, 0, Math.PI, 0); g.fill(); for (const s of [-1, 1]) { g.fillRect(w * .5 + s * h * .19 - h * .025, h * .32, h * .05, h * .2); g.beginPath(); g.arc(w * .5 + s * h * .075, h * .46, h * .016, 0, 7); g.fill(); } g.lineWidth = 3; g.strokeStyle = "#7a3b2c"; g.beginPath(); g.arc(w * .5, h * .54, h * .06, .4, 2.7); g.stroke(); g.fillStyle = pb ? "#4a4741" : T[4]; g.beginPath(); g.ellipse(w * .5, h * 1.02, h * .42, h * .32, 0, 0, 7); g.fill(); }
    else if (k === 4) { g.fillStyle = T[2]; g.fillRect(0, h * .55, w, h * .45); for (let i = 0; i < 12; i++) { g.fillStyle = `rgba(255,255,255,${rnd(.1, .4)})`; g.fillRect(rnd(0, w), rnd(h * .57, h), rnd(20, 70), 2); } g.fillStyle = T[4]; g.beginPath(); g.arc(w * .7, h * .42, h * .1, 0, 7); g.fill(); g.fillStyle = T[3]; g.beginPath(); g.moveTo(w * .15, h * .66); g.lineTo(w * .45, h * .66); g.lineTo(w * .4, h * .74); g.lineTo(w * .2, h * .74); g.fill(); }
    else if (k === 5) { g.fillStyle = T[2]; g.fillRect(0, 0, w, h); g.fillStyle = T[1]; g.fillRect(0, h * .15, w, h * .4); for (let i = 0; i < 5; i++) gente(w * (.16 + i * .17), h * rnd(.9, .97), h * rnd(.52, .62), [T[3], T[4], "#efe9dc", "#3a4a66", "#6b2a2a"][i]); for (let i = 0; i < 5; i++) { g.fillStyle = pb ? "#c9c2b4" : "#e0b08a"; g.beginPath(); g.arc(w * (.16 + i * .17), h * .42, h * .065, 0, 7); g.fill(); } }
    else { g.fillStyle = T[3]; g.beginPath(); g.moveTo(0, 0); g.lineTo(w * .36, h * .5); g.lineTo(w * .36, h); g.lineTo(0, h); g.fill(); g.beginPath(); g.moveTo(w, 0); g.lineTo(w * .62, h * .5); g.lineTo(w * .62, h); g.lineTo(w, h); g.fill(); g.fillStyle = T[2]; g.fillRect(w * .36, h * .6, w * .26, h * .4); for (let i = 0; i < 6; i++) { g.fillStyle = [T[4], T[0], pb ? "#fff" : "#d8402a"][i % 3]; g.fillRect(i % 2 ? w * (.66 + i * .04) : w * (.06 + i * .06), h * (.3 + i * .05), w * .06, h * .16); } gente(w * .5, h * .95, h * .32, "#15130f"); }
    if (!pb) { g.fillStyle = "rgba(255,190,110,.1)"; g.fillRect(0, 0, w, h); } graos(g, w, h, 900, .1); g.strokeStyle = "#f7f4ea"; g.lineWidth = w * .035; g.strokeRect(0, 0, w, h);
  });
}

// Mural: fotos lado a lado, meio tortas, cobrindo a parede. vazios: retângulos [x, y, w, h] em metros, do canto de cima à esquerda.
export function texMural(larg, alt, vazios = []) {
  const K = 420, N = 33, fotos = Array.from({ length: N }, () => foto().image);
  return tela(larg * K | 0, alt * K | 0, (g) => {
    for (let y = .01, k = 0; y < alt - .1;) {
      const h = rnd(.125, .165); for (let x = .01; ;) {
        const em = acaso() < .22, w = em ? h * .72 : h * rnd(1.28, 1.42); if (x + w > larg - .01) break; let coube = false;
        if (!vazios.some(([a, b, c, d]) => x < a + c + .01 && x + w > a - .01 && y < b + d + .01 && y + h > b - .01) && y + h < alt) {
          coube = true; g.save(); g.translate((x + w / 2) * K, (y + h / 2) * K); g.rotate(rnd(-.045, .045)); const W = w * K, H = h * K, f = fotos[k++ * 5 % N];
          if (acaso() < .16) { g.fillStyle = "#17130f"; g.fillRect(-W / 2, -H / 2, W, H); g.drawImage(f, em ? 80 : 0, 0, em ? 158 : 300, 220, -W / 2 + 7, -H / 2 + 7, W - 14, H - 14); } else g.drawImage(f, em ? 80 : 0, 0, em ? 158 : 300, 220, -W / 2, -H / 2, W, H);
          if (acaso() < .3) { g.fillStyle = "rgba(236,226,190,.75)"; g.fillRect(-14, -H / 2 - 7, 28, 14); } g.restore();
        } x += coube ? w + rnd(.004, .016) : .02;
      } y += h + rnd(.004, .012);
    }
  });
}

// ---------- peças instanciadas ----------
const parte = (sx, sy, sz, x, y, z, uv) => { const g = new THREE.BoxGeometry(sx, sy, sz).translate(x, y, z), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, uv[0] + (uv[2] - uv[0]) * u.getX(i), uv[1] + (uv[3] - uv[1]) * u.getY(i)); return g; };
// Caixote de plástico vazado: os furos são furos. Ocupa o mesmo cubo de 1 × 1 × 1 do antigo.
export function caixoteVazado() {
  const CHEIO = [.01, .01, .03, .03], FURO = [0, .125, 1, 1]; // na figura, a faixa de baixo é plástico inteiro
  const map = tela(512, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.fillStyle = "#f4f4f4"; g.fillRect(0, 0, w, h); g.globalCompositeOperation = "destination-out";
    for (let j = 0; j < 6; j++) for (let i = 0; i < 12; i++) { if (i % 4 === 3 && j < 5) continue; g.beginPath(); g.roundRect(14 + i * 41, 18 + j * 70, 31, 50, 5); g.fill(); }
    g.globalCompositeOperation = "source-atop"; for (let j = 0; j < 6; j++) { const q = g.createLinearGradient(0, 8 + j * 70, 0, 78 + j * 70); q.addColorStop(0, "rgba(255,255,255,.5)"); q.addColorStop(.3, "rgba(0,0,0,0)"); q.addColorStop(1, "rgba(0,0,0,.28)"); g.fillStyle = q; g.fillRect(0, 8 + j * 70, w, 70); }
    g.fillStyle = "rgba(0,0,0,.1)"; for (let i = 0; i < 500; i++) g.fillRect(rnd(0, w), rnd(0, h), rnd(2, 20), 1);
  });
  const l = [], plano = (w, h, x, y, z, ry) => { const g = new THREE.PlaneGeometry(w, h).rotateY(ry).translate(x, y, z), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, FURO[0] + u.getX(i), FURO[1] + (FURO[3] - FURO[1]) * u.getY(i)); return g; };
  for (const s of [-1, 1]) { l.push(plano(.98, .9, 0, -.02, s * .485, s > 0 ? 0 : Math.PI), plano(.96, .9, s * .485, -.02, 0, s * Math.PI / 2));
    l.push(parte(1, .09, .03, 0, .455, s * .485, CHEIO), parte(.024, .09, .94, s * .488, .455, 0, CHEIO), parte(1, .07, .024, 0, -.465, s * .486, CHEIO), parte(.02, .07, .94, s * .488, -.465, 0, CHEIO)); for (const t of [-1, 1]) l.push(parte(.045, .9, .055, s * .476, 0, t * .47, CHEIO)); }
  l.push(parte(.94, .02, .94, 0, -.485, 0, CHEIO));
  return { geo: mergeGeometries(l), mat: new THREE.MeshStandardMaterial({ map, alphaTest: .5, roughness: .45, side: THREE.DoubleSide }) };
}
// Cesto alto de furos redondos, com duas alças: 1 m de altura sem as alças, escalado por quem usa.
export function cestoFurado() {
  const map = tela(512, 256, (g, w, h) => { g.fillStyle = "#f6f6f6"; g.fillRect(0, 0, w, h); g.globalCompositeOperation = "destination-out"; for (let j = 0; j < 6; j++) for (let i = 0; i < 20; i++) { g.beginPath(); g.ellipse(13 + i * 25.6 + (j % 2) * 12.8, 44 + j * 34, 8.5, 11.5, 0, 0, 7); g.fill(); } });
  const corpo = new THREE.LatheGeometry([[.36, -.5], [.4, -.46], [.46, .1], [.49, .46], [.5, .5]].map(p => new THREE.Vector2(...p)), 28), y = corpo.attributes.position, u = corpo.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, (y.getY(i) + .5) * .96 + .02);
  const cheio = (g) => { const v = g.attributes.uv; for (let i = 0; i < v.count; i++) v.setXY(i, .003, .003); return g; };
  return { geo: mergeGeometries([corpo, cheio(new THREE.CircleGeometry(.37, 24).rotateX(-Math.PI / 2).translate(0, -.48, 0)), cheio(new THREE.TorusGeometry(.5, .022, 8, 28).rotateX(Math.PI / 2).translate(0, .5, 0))].map(g => g.index ? g.toNonIndexed() : g)), mat: new THREE.MeshStandardMaterial({ map, alphaTest: .5, roughness: .4, side: THREE.DoubleSide }) };
}
// Caixa de papelão: lado com impressão, lado liso com fita e tampa com a emenda. O tom vem de cada instância.
export function caixaDePapelao() {
  const S = 512, map = tela(S * 2, S * 2, (g) => {
    const base = (x, y) => { g.fillStyle = "#c39a66"; g.fillRect(x, y, S, S); for (let i = 0; i < S; i += 6) { g.fillStyle = `rgba(90,60,25,${.03 + (i % 18 ? 0 : .05)})`; g.fillRect(x + i, y, 2, S); } const q = g.createLinearGradient(x, y, x, y + S); q.addColorStop(0, "rgba(255,240,210,.14)"); q.addColorStop(1, "rgba(60,36,12,.24)"); g.fillStyle = q; g.fillRect(x, y, S, S); g.strokeStyle = "rgba(96,64,30,.6)"; g.lineWidth = 7; g.strokeRect(x, y, S, S); };
    const fita = (x, y, w, h) => { g.fillStyle = "rgba(214,184,132,.85)"; g.fillRect(x, y, w, h); g.fillStyle = "rgba(255,255,255,.22)"; g.fillRect(x, y, w > h ? w : w * .3, w > h ? h * .3 : h); };
    const T = (t, x, y, tam, cor = "rgba(40,28,18,.82)", peso = 800, f = FONTE) => { g.font = `${peso} ${tam}px ${f}`; g.fillStyle = cor; g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillText(t, x, y); };
    base(0, 0); T("写真用品", 46, 150, 74); T("KAMERA MORI", 48, 206, 36); g.strokeStyle = "rgba(40,28,18,.8)"; g.lineWidth = 6; for (const x of [340, 416]) { g.strokeRect(x, 84, 62, 78); g.beginPath(); g.moveTo(x + 31, 146); g.lineTo(x + 31, 102); g.moveTo(x + 14, 120); g.lineTo(x + 31, 100); g.lineTo(x + 48, 120); g.stroke(); } T("取扱注意", 48, 452, 46, "rgba(178,38,24,.8)"); g.fillStyle = "#f4f0e2"; g.fillRect(300, 330, 170, 120); T("品名 レンズ", 312, 366, 24, "#333", 500, LETRA_DE_MAO); T("No. 86-31", 312, 402, 24, "#333", 500, LETRA_DE_MAO); g.fillStyle = "#222"; for (let i = 0; i < 24; i++) if (i % 3) g.fillRect(312 + i * 6, 414, 3, 26);
    base(S, 0); fita(S + 206, 0, 100, 150); fita(S + 206, S - 90, 100, 90); T("ジャンク", S + 120, 320, 78, "rgba(25,40,110,.8)", 600, LETRA_DE_MAO); g.fillStyle = "rgba(70,40,14,.7)"; g.beginPath(); g.roundRect(S + 186, 180, 140, 40, 20); g.fill();
    base(0, S); fita(0, S + 214, S, 84); g.fillStyle = "rgba(70,44,18,.75)"; g.fillRect(0, S + 253, S, 4);
    base(S, S); fita(S, S + 214, S, 84); T("中判 ・ 三脚", S + 60, S + 150, 62, "rgba(25,25,25,.8)", 600, LETRA_DE_MAO);
  });
  const g = new THREE.BoxGeometry(1, 1, 1), u = g.attributes.uv, q = [[1, 0], [0, 0], [0, 1], [1, 1], [0, 0], [0, 0]]; // +x -x +y -y +z -z
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; u.setXY(k, (q[f][0] + .004 + u.getX(k) * .992) / 2, 1 - (q[f][1] + 1 - (.004 + u.getY(k) * .992)) / 2); }
  return { geo: g, mat: new THREE.MeshStandardMaterial({ map, roughness: .92 }) };
}
// Caixinha de produto fotográfico, em quatro desenhos (lente, filme, flash e câmera), tingida por instância. Marcas inventadas.
export function caixinha(k = 0) {
  const T = (g, t, x, y, tam, cor, larg = 220) => { g.font = `900 ${tam}px ${FONTE}`; g.fillStyle = cor; g.textAlign = "center"; g.fillText(t, x, y, larg); };
  const map = tela(512, 256, (g) => {
    g.fillStyle = "#fff"; g.fillRect(0, 0, 512, 256);
    if (k === 0) { g.fillStyle = "rgba(20,20,24,.88)"; g.fillRect(0, 0, 256, 74); T(g, "MORI 35", 128, 54, 44, "#fff"); T(g, "f/1.8 レンズ", 128, 130, 36, "#1c1c20"); g.fillStyle = "rgba(20,20,24,.5)"; g.fillRect(24, 160, 208, 8); g.fillRect(24, 182, 150, 8); g.beginPath(); g.arc(384, 118, 66, 0, 7); g.fillStyle = "rgba(20,20,24,.82)"; g.fill(); g.beginPath(); g.arc(384, 118, 40, 0, 7); g.fillStyle = "rgba(90,120,190,.9)"; g.fill(); }
    else if (k === 1) { for (const x of [0, 256]) { g.fillStyle = "rgba(20,24,30,.9)"; g.beginPath(); g.moveTo(x, 256); g.lineTo(x, 130); g.lineTo(x + 256, 60); g.lineTo(x + 256, 256); g.fill(); } T(g, "フィルム", 128, 66, 46, "#1c1c20"); T(g, "FILM 100", 128, 206, 50, "#fff"); T(g, "24枚撮", 384, 60, 40, "#1c1c20"); T(g, "MORI", 384, 214, 60, "#fff"); }
    else if (k === 2) { g.fillStyle = "#2a2c30"; g.fillRect(0, 0, 512, 256); g.fillStyle = "#fff"; g.fillRect(0, 176, 512, 12); g.fillRect(0, 196, 512, 5); T(g, "ストロボ", 128, 78, 50, "#fff"); T(g, "AUTO 28", 128, 140, 42, "#fff"); g.fillStyle = "#fff"; g.fillRect(330, 46, 108, 62); g.fillStyle = "#2a2c30"; for (let i = 0; i < 6; i++) g.fillRect(334 + i * 18, 50, 3, 54); T(g, "電池別売", 384, 150, 30, "#fff"); }
    else { g.strokeStyle = "rgba(20,20,24,.75)"; g.lineWidth = 5; g.strokeRect(14, 14, 228, 228); g.strokeRect(270, 14, 228, 228); T(g, "写真機", 128, 86, 58, "#1c1c20"); T(g, "MORI CAMERA", 128, 132, 27, "#1c1c20"); g.fillStyle = "#f4f1e6"; g.fillRect(52, 158, 152, 60); T(g, "No." + (100 + k * 37), 128, 198, 32, "#444"); g.fillStyle = "rgba(20,20,24,.82)"; g.beginPath(); g.roundRect(310, 86, 148, 92, 12); g.fill(); g.fillRect(350, 68, 66, 24); g.fillStyle = "#dfe6ea"; g.beginPath(); g.arc(384, 134, 32, 0, 7); g.fill(); g.fillStyle = "#1b2436"; g.beginPath(); g.arc(384, 134, 20, 0, 7); g.fill(); }
    g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(0, 236, 512, 20); g.fillStyle = "rgba(255,250,235,.25)"; g.fillRect(0, 0, 512, 5); graos(g, 512, 256, 500, .06);
  });
  const g = new THREE.BoxGeometry(1, 1, 1), u = g.attributes.uv; for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const n = f * 4 + i, lado = f === 4 || f === 5 ? 0 : 1; u.setXY(n, f === 2 || f === 3 ? .03 : (lado + .01 + u.getX(n) * .98) / 2, f === 2 || f === 3 ? (k === 2 ? .8 : .3) : u.getY(n)); }
  return { geo: g, mat: new THREE.MeshStandardMaterial({ map, roughness: .6 }) };
}
export const CORES_CAIXINHA = [0xf2c230, 0xf5f3ec, 0xd9dcdf, 0xc9362c, 0xe9e2cf, 0x3f7f56, 0x3a5fa8, 0xf2c230].map(c => new THREE.Color(c));
// Saquinho plástico amassado: quase invisível no meio e branco nos vincos, que é onde a luz bate.
export function plasticoAmassado() {
  const map = tela(512, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.fillStyle = "rgba(226,234,240,.13)"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { const x = rnd(0, w), y = rnd(0, h), r = rnd(14, 60), a = rnd(0, 6.3); g.fillStyle = `rgba(255,255,255,${rnd(.04, .38)})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(x + Math.cos(a + rnd(.2, .9)) * r, y + Math.sin(a + rnd(.2, .9)) * r); g.fill(); }
    g.lineCap = "round"; for (let i = 0; i < 150; i++) { let x = rnd(0, w), y = rnd(0, h), a = rnd(0, 6.3); const f = acaso() < .2; g.strokeStyle = `rgba(255,255,255,${f ? rnd(.6, 1) : rnd(.15, .5)})`; g.lineWidth = f ? rnd(2, 5) : rnd(1, 2); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 3; k++) { a += rnd(-.6, .6); x += Math.cos(a) * rnd(8, 34); y += Math.sin(a) * rnd(8, 34); g.lineTo(x, y); } g.stroke(); }
  });
  const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position, v = new THREE.Vector3(), alto = new Map();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = `${v.x.toFixed(3)},${v.y.toFixed(3)},${v.z.toFixed(3)}`; if (!alto.has(k)) alto.set(k, .82 + acaso() * .18); v.multiplyScalar(alto.get(k)); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return { geo: g, mat: new THREE.MeshStandardMaterial({ map, color: 0xffffff, roughness: .16, metalness: 0, flatShading: true, transparent: true, depthWrite: false, envMapIntensity: 2.2 }) };
}
// Bandeira de pano: uma folha com ondas.
const MOLDES = [0, 1, 2].map(k => { const g = new THREE.PlaneGeometry(1, 1, 10, 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin(x * 7 + k * 2.1) * .035 * (.65 - y) + Math.sin(x * 15 + y * 3 + k) * .008); } g.computeVertexNormals(); return g; });
export const pano = (n) => MOLDES[n % MOLDES.length];

// ---------- sombra dos cantos ----------
// Mapa de oclusão do chão, do forro e das paredes, calculado com as caixas dos móveis. É o que assenta tudo no lugar.
export function sombrear({ LARG, FUNDO, ALT, volumes, chao, forro, paredes }) {
  const X = LARG / 2, RAIOS = Array.from({ length: 22 }, (_, i) => { const r = Math.sqrt((i + .5) / 22), a = i * 2.39996; return [r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - r * r)]; });
  const sala = [[-X - .3, -X, 0, ALT, -FUNDO, 0], [X, X + .3, 0, ALT, -FUNDO, 0], [-X, X, 0, ALT, -FUNDO - .3, -FUNDO], [-X, X, 0, ALT, 0, .3], [-X, X, -.3, 0, -FUNDO, 0], [-X, X, ALT, ALT + .3, -FUNDO, 0]];
  function mapa(malha, w, h, ponto, n) { // ponto(u, v): do canto de baixo à esquerda da figura
    const nx = Math.round(w / .075), ny = Math.round(h / .075), c = document.createElement("canvas"); c.width = nx; c.height = ny; const g = c.getContext("2d"), im = g.createImageData(nx, ny), cx = [...volumes, ...sala];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { /* nunca escurece de todo: a luz rebate nas frestas */ const [x, y, z] = ponto((i + .5) / nx, 1 - (j + .5) / ny), k = Math.pow(ceuAberto(cx, x, y, z, ...n, 1.15, RAIOS), 1.35) * 175 + 80, q = (j * nx + i) * 4; im.data[q] = im.data[q + 1] = im.data[q + 2] = k; im.data[q + 3] = 255; }
    g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); const m = malha.material = malha.material.clone(); m.aoMap = t; m.aoMapIntensity = 1; // usa o mesmo uv da peça, sem a repetição da textura
  }
  mapa(chao, LARG, FUNDO, (u, v) => [-X + u * LARG, .004, -FUNDO + (1 - v) * FUNDO], [0, 1, 0]);
  mapa(forro, LARG, FUNDO, (u, v) => [-X + u * LARG, ALT - .004, (v - 1) * FUNDO], [0, -1, 0]);
  for (const [malha, w, h, f, n] of paredes) mapa(malha, w, h, f, n);
}

// ---------- parede atrás do balcão e depósito ----------
// A porta dos fundos fica no canto direito, atrás do vendedor: um noren curto e, dentro, o depósito com luz de lâmpada.
export const PORTA_FUNDOS = { x0: 1.7, x1: 2.34, alto: 1.86 };
export function montarFundos({ cena, FUNDO }) {
  const { x0, x1, alto } = PORTA_FUNDOS, z0 = -FUNDO, z1 = z0 - 3.1, a0 = .75, a1 = 3.1, teto = 2.2;
  const A = criarAssado({ luzes: [{ x: 1.95, y: 1.86, z: z0 - 1.15, cor: 0xffd59a, forca: 1.5 }, { x: 1.7, y: 1.9, z: z1 + .5, cor: 0xffe2b8, forca: .8 }], ambiente: 0x3a332c, alcance: 1.2 });
  const cor = A.mat(), papelao = A.mat(caixaDePapelao().mat.map), CAIXA = [.004, .504, .496, .996], TAMPA = [.004, .004, .496, .496];
  const piso = A.mat(tela(256, 256, (g) => { g.fillStyle = "#8f8a80"; g.fillRect(0, 0, 256, 256); graos(g, 256, 256, 3000, .14); }), { metros: 1 }), parede = A.mat(tela(256, 256, (g) => { g.fillStyle = "#d9d2c2"; g.fillRect(0, 0, 256, 256); graos(g, 256, 256, 1500, .06); }), { metros: 2 });
  A.folha(piso, "+y", (a0 + a1) / 2, 0, (z0 + z1) / 2, a1 - a0, z0 - z1, { sub: .16 }); A.folha(parede, "-y", (a0 + a1) / 2, teto, (z0 + z1) / 2, a1 - a0, z0 - z1, { sub: .3 }); A.folha(parede, "+z", (a0 + a1) / 2, teto / 2, z1, a1 - a0, teto, { sub: .2 }); A.folha(parede, "+x", a0, teto / 2, (z0 + z1) / 2, z0 - z1, teto, { sub: .2 }); A.folha(parede, "-x", a1, teto / 2, (z0 + z1) / 2, z0 - z1, teto, { sub: .2 });
  // estantes de ferro cheias de caixas, dos dois lados, deixando um corredor até a porta vermelha do fundo
  const cx = (x, X, y, Y, z, Z) => { const t = um([0xffffff, 0xf2e2cc, 0xe2cba8, 0xffeeda]), d = X < 1.6 ? "+x" : "-x"; A.caixa(papelao, x, X, y, Y, z, Z, { cor: t, frente: CAIXA, sub: .3, oclui: true }); A.folha(papelao, d, d === "+x" ? X + .002 : x - .002, (y + Y) / 2, (z + Z) / 2, Z - z - .004, Y - y - .004, { cor: t, uv: acaso() < .6 ? CAIXA : [.504, .504, .996, .996], sub: .3 }); A.folha(papelao, "+y", (x + X) / 2, Y + .002, (z + Z) / 2, X - x, Z - z, { cor: t, uv: TAMPA }); };
  for (const [x, X] of [[a0 + .02, a0 + .5], [a1 - .5, a1 - .02]]) for (const y of [.08, .62, 1.14, 1.62]) {
    A.caixa(cor, x, X, y - .025, y, z1 + .1, z0 - .12, { cor: 0x6f757a, oclui: true, sub: .3 }); for (const z of [z1 + .1, (z0 + z1) / 2, z0 - .12]) for (const q of [x, X]) A.caixa(cor, q - .015, q + .015, 0, 1.95, z - .015, z + .015, { cor: 0x565c61, luz: 1 });
    for (let z = z1 + .14; z < z0 - .45;) { const d = rnd(.24, .44), h = rnd(.2, y > 1.5 ? .34 : .42); if (acaso() < .88) cx(x + .03, X - .02 - rnd(0, .06), y, y + h, z, z + d); z += d + rnd(.01, .05); }
  }
  A.caixa(cor, 1.62, 2.36, 0, 1.98, z1, z1 + .04, { cor: 0x8f1d1a, sub: .3 }); A.caixa(cor, 1.56, 1.62, 0, 2.04, z1, z1 + .06, { cor: 0xcfc6b2 }); A.caixa(cor, 2.36, 2.42, 0, 2.04, z1, z1 + .06, { cor: 0xcfc6b2 }); A.caixa(cor, 1.7, 1.76, .95, 1.05, z1 + .04, z1 + .09, { cor: 0xd9c27a, luz: 1 });
  cx(1.36, 1.74, 0, .34, z0 - .85, z0 - .45); cx(1.36, 1.7, .345, .62, z0 - .82, z0 - .5); cx(2.24, 2.56, 0, .3, z1 + .3, z1 + .72);
  A.cano(cor, [1.95, teto, z0 - 1.15], [1.95, 1.96, z0 - 1.15], .006, { cor: 0x222222 }); A.geo(cor, new THREE.SphereGeometry(.05, 14, 10), new THREE.Matrix4().makeTranslation(1.95, 1.9, z0 - 1.15), { cor: 0xffd890, luz: 2, ganho: 2.4 });
  // batente
  for (const x of [x0, x1]) A.caixa(cor, x - .03, x + .03, 0, alto + .03, z0 - .1, z0 + .02, { cor: 0xffffff, ganho: .72, luz: 2 }); A.caixa(cor, x0 - .03, x1 + .03, alto, alto + .05, z0 - .1, z0 + .02, { cor: 0xffffff, ganho: .68, luz: 2 });
  A.fechar(cena);
  // noren curto, em duas folhas
  const l = (x1 - x0 - .08) / 2; for (const i of [0, 1]) { const m = new THREE.Mesh(pano(i), new THREE.MeshStandardMaterial({ map: tela(256, 256, (g) => { g.fillStyle = "#1f3358"; g.fillRect(0, 0, 256, 256); graos(g, 256, 256, 2200, .1); g.font = `900 170px ${FONTE}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#efe8d6"; g.fillText("森写"[i], 128, 136); }), roughness: .95, side: THREE.DoubleSide })); m.scale.set(l, .34, 1); m.position.set(x0 + .04 + l * (i + .5), alto - .19, z0 + .06); m.castShadow = true; m.receiveShadow = true; m.userData.nome = "noren"; cena.add(m); }
}

// Placa verde de saída, acesa, sobre a porta da rua (vista de dentro)
export const texSaida = () => tela(512, 192, (g) => { g.fillStyle = "#0a9a52"; g.fillRect(0, 0, 512, 192); g.fillStyle = "#f4fff6"; g.fillRect(18, 18, 150, 156); g.fillStyle = "#0a9a52"; g.beginPath(); g.arc(112, 48, 16, 0, 7); g.fill(); g.lineWidth = 17; g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "#0a9a52"; for (const p of [[[102, 72], [88, 112]], [[88, 112], [118, 130], [112, 164]], [[88, 112], [66, 134], [40, 134]], [[100, 76], [130, 92], [146, 80]], [[98, 76], [68, 78], [58, 100]]]) { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.stroke(); } g.fillStyle = "#fff"; g.font = `900 92px ${FONTE}`; g.textAlign = "center"; g.fillText("出口", 340, 104); g.font = `800 50px ${FONTE}`; g.fillText("SAÍDA", 340, 160); });
// Adesivos dos meios de pagamento, em pé na coluna do armário. Bandeiras inventadas.
export const texCartoes = () => tela(128, 512, (g) => { g.fillStyle = "#f7f7f4"; g.fillRect(0, 0, 128, 512); [["KRD", "#1b4fa3"], ["SOL", "#e0661c"], ["電子", "#0f8a4a"], ["NAMI", "#1f9ad0"], ["現金", "#c3261c"]].forEach(([t, c], i) => { g.fillStyle = c; g.beginPath(); g.roundRect(12, 12 + i * 99, 104, 84, 10); g.fill(); g.fillStyle = "#fff"; g.font = `900 40px ${FONTE}`; g.textAlign = "center"; g.fillText(t, 64, 68 + i * 99, 92); }); });
// Fotos embaixo do plástico do balcão, com o reflexo do plástico
export const texTampo = () => tela(2048, 768, (g, w, h) => { g.fillStyle = "#cdb489"; g.fillRect(0, 0, w, h); for (let i = 0; i < 46; i++) { const f = foto(300, 210).image, e = rnd(.8, 1.25); g.save(); g.translate(rnd(40, w - 40), rnd(40, h - 40)); g.rotate(rnd(-.35, .35)); g.shadowColor = "rgba(0,0,0,.35)"; g.shadowBlur = 8; g.drawImage(f, -150 * e, -105 * e, 300 * e, 210 * e); g.restore(); } g.fillStyle = "rgba(235,242,246,.16)"; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(255,255,255,${rnd(.05, .22)})`; g.lineWidth = rnd(1, 3); const x = rnd(0, w), y = rnd(0, h); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-160, 160), y + rnd(-50, 50)); g.stroke(); } });
