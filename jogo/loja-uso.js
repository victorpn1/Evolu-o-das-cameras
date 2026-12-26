// O acabamento da loja do Mori-san: o que envelhece, o que se mexe e o que muda por causa de quem joga.
//
// Envelhece: ar-condicionado amarelado com fuligem no forro, mancha de goteira, caminho gasto no piso, tapete de corte riscado.
// Mexe: fitinhas na saída do ar, bandeiras e noren com o vento dele, ponteiros do relógio (marcam a hora do jogo).
// Muda: peça comprada deixa o carimbo 済 na etiqueta e a marca limpa no pó; câmera vendida ao Mori-san espera em cima da cômoda,
// em revisão, na visita seguinte; a foto de 1974 vai para o prego vazio. Nada daqui se compra nem altera estoque ou preço.
import * as THREE from "three";
import { gerador } from "./estoque.js";
import { aMao, versoLiso } from "./papeis.js";
import { CANETA } from "./letras.js";
import { fotosDoRolo } from "./rolo-achado.js";
import { pano } from "./ambientacao.js";
import { gastar } from "./materiais-loja.js";

const acaso = gerador(0x1c74), rnd = (a, b) => a + acaso() * (b - a), meia = Math.PI / 2;
const tela = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const cor = (h) => new THREE.Color(h);

export const ARES = [[.6, -2.2], [.3, -6.2]]; // onde ficam os dois ares-condicionados, entre as lâmpadas

// ---------- vento ----------
const relogioDoVento = { value: 0 };
// Balança quem está perto da saída do ar; de longe, quase nada. solto: a folha presa só em cima (fitinha), que balança mais na ponta.
export function ventar(m, { forca = 1, solto = false } = {}) {
  const antes = m.onBeforeCompile, chave = m.customProgramCacheKey();
  m.onBeforeCompile = (s, r) => {
    antes?.call(m, s, r); s.uniforms.vtT = relogioDoVento; s.uniforms.vtF = { value: forca };
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float vtT, vtF;").replace("#include <begin_vertex>", `#include <begin_vertex>
    { vec3 o = modelMatrix[3].xyz; float d = min(distance(o.xz, vec2(${ARES[0].join(",")})), distance(o.xz, vec2(${ARES[1].join(",")}))), k = .5 - position.y, f = dot(o, vec3(3.1, 5.7, 7.3));
      ${solto ? "transformed.z += vtF * k * k * (.06 + .035 * sin(vtT * 11. + k * 7. + f) + .02 * sin(vtT * 17.3 + k * 12. + f * 2.)); transformed.x += vtF * k * k * .12 * sin(vtT * 5.1 + k * 4. + f);"
        : "float a = vtF * (.005 + .075 * exp(-d * d * 1.1)); transformed.z += a * k * (sin(vtT * 3.3 + f + position.x * 4.) + .45 * sin(vtT * 7.9 + f * 1.7 + position.x * 9.));"} }`);
  };
  m.customProgramCacheKey = () => (solto ? "fita|" : "vento|") + chave; m.needsUpdate = true; return m;
}

// ---------- figuras ----------
// Tapete de corte: quadriculado de 1 cm, os números na borda, o meio branqueado de tanto apoiar câmera e os cortes de estilete.
export const texTapete = () => tela(1152, 820, (g, w, h) => {
  g.fillStyle = "#2c6a4b"; g.fillRect(0, 0, w, h); const c = w / 45, m = c * 1.5;
  for (let i = 0; i * c <= w - 2 * m + 1; i++) { g.strokeStyle = `rgba(214,232,196,${i % 5 ? .16 : .5})`; g.lineWidth = i % 5 ? 1 : 2; g.beginPath(); g.moveTo(m + i * c, m); g.lineTo(m + i * c, h - m); g.stroke(); }
  for (let i = 0; i * c <= h - 2 * m + 1; i++) { g.strokeStyle = `rgba(214,232,196,${i % 5 ? .16 : .5})`; g.lineWidth = i % 5 ? 1 : 2; g.beginPath(); g.moveTo(m, m + i * c); g.lineTo(w - m, m + i * c); g.stroke(); }
  g.fillStyle = "rgba(222,236,206,.7)"; g.font = "600 17px sans-serif"; g.textAlign = "center"; for (let i = 0; i * 5 * c <= w - 2 * m; i++) { g.fillText(i * 5, m + i * 5 * c, h - m + 22); g.fillText(i * 5, m + i * 5 * c, m - 8); }
  g.filter = "blur(26px)"; for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(206,216,200,${rnd(.05, .12)})`; g.beginPath(); g.ellipse(w * rnd(.35, .65), h * rnd(.35, .7), rnd(70, 190), rnd(50, 120), rnd(0, 3), 0, 7); g.fill(); } g.filter = "none";
  for (let i = 0; i < 46; i++) { const x = rnd(m, w - m), y = rnd(m, h - m), a = acaso() < .6 ? rnd(-.06, .06) + (acaso() < .5 ? 0 : meia) : rnd(0, 6.3), l = rnd(20, 260); g.strokeStyle = `rgba(${acaso() < .6 ? "14,38,26" : "190,214,186"},${rnd(.15, .5)})`; g.lineWidth = rnd(.8, 1.8); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
});
// Fuligem que o ar sopra no forro, em volta das quatro bocas, e a mancha de uma goteira antiga (metade de baixo da figura)
const texForroSujo = () => tela(512, 1024, (g, w) => {
  g.filter = "blur(9px)"; for (let l = 0; l < 4; l++) { g.save(); g.translate(256, 256); g.rotate(l * meia); for (let i = 0; i < 46; i++) { const x = rnd(-88, 88), c = rnd(24, 100) * (1 - Math.abs(x) / 190); g.fillStyle = `rgba(48,42,36,${rnd(.02, .075)})`; g.beginPath(); g.moveTo(x - 7, 138); g.lineTo(x + 7, 138); g.lineTo(x * 1.25 + rnd(4, 14), 138 + c); g.lineTo(x * 1.25 - rnd(4, 14), 138 + c); g.fill(); } g.restore(); } g.filter = "none";
  const borda = Array.from({ length: 26 }, () => rnd(.8, 1.1)); for (const [r, a, b] of [[150, .16, .5], [108, .12, .34], [64, .1, .22]]) { g.beginPath(); for (let i = 0; i <= 26; i++) { const t = i / 26 * Math.PI * 2, q = r * borda[i % 26]; g[i ? "lineTo" : "moveTo"](256 + Math.cos(t) * q * 1.15, 768 + Math.sin(t) * q * .85); } g.filter = "blur(5px)"; g.fillStyle = `rgba(150,108,54,${a})`; g.fill(); g.filter = "blur(2px)"; g.strokeStyle = `rgba(112,74,34,${b})`; g.lineWidth = 5; g.stroke(); } g.filter = "none";
});
// O caminho de quem entra, olha e vai pagar: escuro nas beiradas do passo, polido no meio. A figura cobre a sala inteira.
const texCaminho = (XE, XD, FUNDO) => tela(700, 1024, (g, w, h) => {
  const X = (x) => (x - XE) / (XD - XE) * w, Y = (z) => -z / FUNDO * h, trilhas = [[[.07, 0], [.35, -.7], [1.05, -1.6], [1.1, -3], [1.05, -4.3], [1.45, -4.95], [1.75, -5.05]], [[.07, 0], [-.1, -.8], [-.95, -1.2], [-1.1, -2.6], [-1.05, -4.4], [-1.1, -5.9]], [[1.05, -4.3], [.5, -5.4], [-.3, -5.7], [-1.1, -5.6]]];
  const passa = (cor, larg, borra) => { g.filter = `blur(${borra}px)`; g.strokeStyle = cor; g.lineWidth = larg; g.lineCap = g.lineJoin = "round"; for (const t of trilhas) { g.beginPath(); t.forEach(([x, z], i) => { if (!i) return g.moveTo(X(x), Y(z)); const [a, b] = t[i - 1]; g.quadraticCurveTo(X(a), Y(b), X((a + x) / 2), Y((b + z) / 2)); g.lineTo(X(x), Y(z)); }); g.stroke(); } g.filter = "none"; };
  passa("rgba(40,34,27,.34)", 82, 20); g.globalCompositeOperation = "destination-out"; passa("rgba(0,0,0,.55)", 34, 14); g.globalCompositeOperation = "source-over";
  for (const [x, z, r] of [[.07, -.12, 60], [1.4, -4.98, 62], [1.05, -2.6, 40]]) { const q = g.createRadialGradient(X(x), Y(z), 0, X(x), Y(z), r); q.addColorStop(0, "rgba(38,32,26,.32)"); q.addColorStop(1, "rgba(38,32,26,0)"); g.fillStyle = q; g.fillRect(0, 0, w, h); }
  for (let i = 0; i < 90; i++) { const t = trilhas[acaso() * 3 | 0], [x, z] = t[1 + (acaso() * (t.length - 1) | 0)], a = X(x + rnd(-.35, .35)), b = Y(z + rnd(-.6, .6)), d = rnd(0, 6.3), l = rnd(3, 14); g.strokeStyle = `rgba(26,24,22,${rnd(.12, .4)})`; g.lineWidth = rnd(.8, 2.2); g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + Math.cos(d) * l * .5 + rnd(-3, 3), b + Math.sin(d) * l * .5, a + Math.cos(d) * l, b + Math.sin(d) * l); g.stroke(); }
});
// Mostrador creme, já amarelado, com os números grandes de relógio de repartição
const texMostrador = () => tela(512, 512, (g) => {
  const q = g.createRadialGradient(256, 230, 40, 256, 256, 260); q.addColorStop(0, "#f7f2e2"); q.addColorStop(.75, "#efe6cd"); q.addColorStop(1, "#d3c4a0"); g.fillStyle = q; g.fillRect(0, 0, 512, 512); g.fillStyle = "#1d1b19"; g.textAlign = "center"; g.textBaseline = "middle";
  for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30; g.save(); g.translate(256, 256); g.rotate(a); g.fillRect(i % 5 ? -1.5 : -4, -240, i % 5 ? 3 : 8, i % 5 ? 13 : 24); g.restore(); }
  g.font = `800 58px "Helvetica Neue",Arial,sans-serif`; for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; g.fillText(i, 256 + Math.sin(a) * 180, 258 - Math.cos(a) * 180); } g.font = `600 19px "Helvetica Neue",Arial,sans-serif`; g.fillText("QUARTZ", 256, 350); g.font = `700 24px ${CANETA}`; g.fillText("電池 '25.3", 256, 168);
});
const texNota = () => tela(256, 340, (g, w, h) => { // bloco de notas de venda, com a de hoje pela metade
  g.fillStyle = "#f6f3e6"; g.fillRect(0, 0, w, h); g.fillStyle = "#2f5f9c"; g.font = `800 28px ${CANETA}`; g.textAlign = "center"; g.fillText("納品書", w / 2, 40); g.strokeStyle = "rgba(47,95,156,.75)"; g.lineWidth = 2; g.strokeRect(16, 86, w - 32, h - 110);
  for (let i = 1; i < 9; i++) { g.beginPath(); g.moveTo(16, 86 + i * 25.5); g.lineTo(w - 16, 86 + i * 25.5); g.stroke(); } for (const x of [140, 180]) { g.beginPath(); g.moveTo(x, 86); g.lineTo(x, h - 24); g.stroke(); } g.textAlign = "left"; aMao(g, "カメラ", 26, 106, 19, "#26365c", { alinha: "left" }); aMao(g, "レンズ", 26, 131, 19, "#26365c", { alinha: "left" }); aMao(g, "1", 156, 106, 19, "#26365c", { alinha: "left" }); aMao(g, "1", 156, 131, 19, "#26365c", { alinha: "left" }); aMao(g, "森", 200, 70, 24, "#b3261c", { alinha: "left" });
});

// ---------- montar ----------
// vendidas: [{ nome, monta(base) }] as últimas câmeras que você vendeu ou deu na troca; etiquetas: [{ m, est, alt }] de jogo.js
export function montarUsoDaLoja({ cena, M, peca, junto, mat, caixa, plano, tubosDeLuz, vendidas = [], minutosDoDia = 0, XE, XD, FUNDO, ALT, NO_ALTO, texGrade }) {
  const liso = (l, a, p, x, y, z, h, base, rot = null, tipo = "liso") => peca(tipo, base, x, y, z, l, a, p, cor(h), -1, rot), O = mat(0, 0, 0);
  const transp = (map, extra = {}) => new THREE.MeshStandardMaterial({ map, transparent: true, depthWrite: false, roughness: .95, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -16, ...extra });
  const solta = (m, nome) => { m.receiveShadow = true; m.userData.nome = nome; cena.add(m); return m; };

  // ---------- ar-condicionado de embutir: painel rente ao forro, quatro bocas com a aleta aberta, grade no meio ----------
  const sujo = texForroSujo(), fuligem = transp(sujo), fita = ["#e9eef2", "#f3c9d2", "#bfe0ea"].map(c => ventar(new THREE.MeshStandardMaterial({ color: c, roughness: .5, side: THREE.DoubleSide }), { solto: true }));
  const retalho = (geo, v0, v1) => { const u = geo.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, v0 + (v1 - v0) * u.getY(i)); return geo; };
  ARES.forEach(([x, z], n) => {
    const b = mat(x, ALT, z), MARFIM = n ? 0xe9e4d6 : 0xe6dcc0, L = .74, B = .46; // o da frente é mais velho e mais amarelo
    junto(() => {
      liso(L, .03, .1, 0, -.015, L / 2 - .05, MARFIM, b); liso(L, .03, .1, 0, -.015, -L / 2 + .05, MARFIM, b); liso(.1, .03, L - .2, L / 2 - .05, -.015, 0, MARFIM, b); liso(.1, .03, L - .2, -L / 2 + .05, -.015, 0, MARFIM, b); // a moldura
      for (let k = 0; k < 4; k++) { const g = b.clone().multiply(mat(0, 0, 0, k * meia)); liso(B, .004, .07, 0, -.028, .285, 0x15161a, g); liso(B - .01, .005, .05, 0, -.046, .298, MARFIM, g, [.62, 0, 0]); for (const s of [-1, 1]) liso(.006, .02, .05, s * B / 2, -.036, .29, MARFIM, g); liso(B + .1, .02, .012, 0, -.032, .235, MARFIM, g); }
      liso(.47, .012, .47, 0, -.03, 0, MARFIM, b); for (const s of [-1, 1]) liso(.012, .006, .06, s * .16, -.0402, .2, 0x9a937f, b); // os fechos da grade
      liso(.05, .003, .018, .27, -.0312, -.335, 0x2a2c30, b); liso(.006, .003, .006, .285, -.0335, -.335, n ? 0x4a5a48 : 0x8fd46a, b); // o receptor do controle, com a luzinha
    }, true);
    const grade = plano(.4, .4, new THREE.MeshStandardMaterial({ map: texGrade, color: n ? 0xf0ebdd : 0xe8dcb8, roughness: .7 }), x, ALT - .0365, z, 0, meia); grade.userData.nome = "ar grade";
    const f = plano(1.34, 1.34, fuligem, x, ALT - .0012, z, 0, meia); retalho(f.geometry, .5, 1); f.userData.nome = "mancha";
    NO_ALTO.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(x, ALT - .04, z), new THREE.Vector3(L + .06, .1, L + .06)));
    // fitinhas presas na aleta: é por elas que se vê se está ligado
    for (const [k, d, i] of n ? [[0, .1, 0], [2, -.12, 2]] : [[0, -.13, 1], [0, .02, 0], [1, .1, 2], [3, -.05, 0]]) {
      const g = b.clone().multiply(mat(0, 0, 0, k * meia)).multiply(mat(d, -.062 - .075, .318)), m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 1, 12), fita[i]); m.applyMatrix4(g); m.scale.set(.011, .15, 1); m.userData.nome = "fitinha"; cena.add(m);
    }
  });
  { const m = plano(.62, .62, transp(sujo), -.35, ALT - .0014, -4.6, 0, meia); retalho(m.geometry, 0, .5); m.userData.nome = "mancha"; }

  // ---------- piso: o caminho gasto ----------
  { const m = plano(XD - XE, FUNDO, transp(texCaminho(XE, XD, FUNDO), { roughness: .5 }), (XE + XD) / 2, .0016, -FUNDO / 2, 0, -meia); m.userData.nome = "mancha"; m.renderOrder = -1; }

  // ---------- pontas das lâmpadas: soquete e fio, para o tubo não ser só uma barra branca ----------
  junto(() => { for (const { m, c } of tubosDeLuz) for (const s of [-1, 1]) liso(.025, .035, .025, 0, s * (c / 2 - .012), 0, 0xd9dbdd, m); }, true);

  // ---------- relógio de parede: mostra a hora do jogo ----------
  const rel = new THREE.Group(); rel.position.set(XD - .004, 1.95, -5.6); rel.rotation.y = -meia; cena.add(rel);
  const parte = (geo, material, z = 0, pai = rel) => { const m = new THREE.Mesh(geo, material); m.position.z = z; m.castShadow = m.receiveShadow = true; m.userData.nome = "móvel relógio"; pai.add(m); return m; };
  const aro = gastar(new THREE.MeshStandardMaterial({ color: 0x5a3a24, roughness: .38 }), { caixa: false, risco: .18, sujo: .2, pe: 0, veio: 1 }), ponteiro = new THREE.MeshStandardMaterial({ color: 0x161516, roughness: .4 });
  parte(new THREE.LatheGeometry([[.0, 0], [.158, 0], [.166, .012], [.166, .034], [.158, .046], [.146, .046], [.14, .036], [.138, .02]].map(p => new THREE.Vector2(...p)), 56).rotateX(meia), aro);
  parte(new THREE.CircleGeometry(.139, 48), new THREE.MeshStandardMaterial({ map: texMostrador(), roughness: .85 }), .021).castShadow = false;
  const eixo = (l, w, z, h, cauda = .02) => { const g = new THREE.Group(); g.position.z = z; rel.add(g); parte(new THREE.BoxGeometry(w, l + cauda, .0016).translate(0, (l - cauda) / 2, 0), h, 0, g); return g; };
  const horas = eixo(.068, .008, .025, ponteiro), minutos = eixo(.102, .0055, .0275, ponteiro), segundos = eixo(.106, .0016, .03, new THREE.MeshStandardMaterial({ color: 0xb3261c, roughness: .5 }), .03);
  parte(new THREE.CylinderGeometry(.006, .006, .008, 16).rotateX(meia), ponteiro, .029); parte(new THREE.CircleGeometry(.14, 40), M.vidro, .041).castShadow = false;

  // ---------- atrás do balcão: a cômoda onde o Mori-san confere o que entra ----------
  const CX = 1.285, CZ = -FUNDO + .165, CL = .6, CA = .88, CP = .31, VELHA = gastar(new THREE.MeshStandardMaterial({ color: 0x7d4f2f, roughness: .5 }), { veio: 1, risco: .16, sujo: .3, raspa: 0xb88a5c, canto: .7, mao: .2 });
  caixa(CL, CA - .03, CP - .02, CX, (CA - .03) / 2, CZ, VELHA); caixa(CL + .03, .025, CP + .01, CX, CA - .0125, CZ, VELHA);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) { const l = CL / 2 - .03, a = (CA - .1) / 4 - .014, x = CX + (i - .5) * (l + .014), y = .06 + a / 2 + j * (a + .014), aberta = j === 3 && i === 1 ? .035 : 0; caixa(l, a, .02 + aberta, x, y, CZ + CP / 2 - .002 + aberta / 2, VELHA, false); junto(() => { liso(.05, .022, .003, x, y + .035, CZ + CP / 2 + .0105 + aberta, 0xf3ead2, O); peca("argola", O, x, y - .012, CZ + CP / 2 + .014 + aberta, .034, .034, .05, cor(0xb08a4a), -1); liso(.012, .012, .006, x, y + .008, CZ + CP / 2 + .012 + aberta, 0xb08a4a, O, null, "metal"); }, true); }
  junto(() => { // bandeja de feltro, pera de ar, pincel e pano
    liso(.44, .006, .2, CX - .05, CA + .003, CZ + .03, 0x3a3f46, O); for (const [l, p, x, z] of [[.45, .008, 0, .1], [.45, .008, 0, -.1]]) liso(l, .02, p, CX - .05 + x, CA + .01, CZ + .03 + z, 0x8a6a42, O); for (const s of [-1, 1]) liso(.008, .02, .2, CX - .05 + s * .222, CA + .01, CZ + .03, 0x8a6a42, O);
    liso(.075, .006, .09, CX + .245, CA + .003, CZ - .05, 0xe2c23a, O, [0, .3, 0]); peca("tubo", O, CX + .235, CA + .035, CZ + .07, .046, .06, .046, cor(0x26282c), -1); peca("tubo", O, CX + .235, CA + .08, CZ + .07, .008, .04, .008, cor(0xb3261c), -1);
  });
  // as suas câmeras vendidas, à espera da revisão, com um bilhete em pé: ainda não estão à venda
  const bilhete = (nome) => tela(256, 176, (g, w, h) => { g.fillStyle = "#fbf7ea"; g.fillRect(0, 0, w, h); aMao(g, "点検中", w / 2, 62, 52, "#c4231a", { larg: 230 }); aMao(g, "EM REVISÃO", w / 2, 100, 26, "#1b1a1a", { larg: 230 }); aMao(g, nome, w / 2, 148, 30, "#1f3f96", { larg: 236 }); });
  vendidas.slice(-3).forEach((v, i, l) => {
    const x = CX - .05 + (i - (l.length - 1) / 2) * .148; v.monta(mat(x, CA + .008, CZ + .005, rnd(-.16, .16)));
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.062, .043), versoLiso(new THREE.MeshStandardMaterial({ map: bilhete(v.nome), roughness: .9, side: THREE.DoubleSide }))); m.position.set(x + .012, CA + .029, CZ + .105); m.rotation.set(-.2, rnd(-.12, .12), 0); solta(m, "bilhete");
  });

  // ---------- balcão: bloco de notas de venda ----------
  { const m = plano(.15, .2, new THREE.MeshStandardMaterial({ map: texNota(), roughness: .9 }), 2.24, .9827 + 6 * .0125, -5.35, 0, -meia); m.rotation.z = meia - .06; m.userData.nome = "nota"; }

  // ---------- o que muda por causa de quem joga ----------
  const texSai = tela(256, 128, (g) => { // à esquerda, o carimbo; à direita, o pó com a marca limpa da câmera
    g.strokeStyle = g.fillStyle = "rgba(196,35,26,.92)"; g.lineWidth = 9; g.beginPath(); g.arc(64, 64, 52, 0, 7); g.stroke(); g.textBaseline = "alphabetic"; aMao(g, "済", 64, 90, 70, "rgba(196,35,26,.95)");
    g.filter = "blur(9px)"; g.fillStyle = "rgba(214,211,200,.2)"; g.beginPath(); g.ellipse(192, 64, 44, 36, 0, 0, 7); g.fill(); g.filter = "none"; for (let i = 0; i < 1500; i++) { const a = rnd(0, 6.3), d = Math.sqrt(acaso()), q = 1 - d; g.fillStyle = `rgba(228,226,216,${q * rnd(.1, .55)})`; g.fillRect(192 + Math.cos(a) * d * 60, 64 + Math.sin(a) * d * 54, 1, 1); } g.filter = "blur(1.2px)"; g.globalCompositeOperation = "destination-out"; g.fillStyle = "#000"; g.beginPath(); g.roundRect(158, 40, 68, 44, 9); g.fill(); g.filter = "none"; g.globalCompositeOperation = "source-over";
  });
  const mSai = transp(texSai, { roughness: 1 }), fatia = (l, a, esq) => { const p = new THREE.PlaneGeometry(l, a), u = p.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) / 2 + (esq ? 0 : .5)); return p; };
  function comprada(base, etiqueta) {
    const cima = base ? new THREE.Vector3(0, 1, 0).transformDirection(base).y : 0;
    if (cima > .98) { const m = new THREE.Mesh(fatia(.21, .21, false), mSai); m.applyMatrix4(base.clone().multiply(mat(0, .0012, 0, 0, -meia))); solta(m, "marca no pó"); } // no caixote de junk não fica marca
    if (etiqueta) { const m = new THREE.Mesh(fatia(.02, .02, true), mSai); m.applyMatrix4(etiqueta.m.clone().multiply(mat(.012, -.004, .0012, 0, 0, rnd(-.4, .2)))); solta(m, "carimbo"); }
  }
  let foto = null;
  async function pendurarFoto() { // a foto de 1974 no prego vazio, com a data que o Mori-san escreveu embaixo
    if (foto) return; foto = new THREE.Group(); const [f] = (await fotosDoRolo({ achado: "loja" })).slice(-1); if (!f) return;
    const t = tela(540, 660, (g, w, h) => { g.fillStyle = "#f3ead6"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(60,44,24,.35)"; g.fillRect(38, 58, 464, 312); g.drawImage(f.canvas, 40, 60, 460, 306.7); aMao(g, "開店の日", w / 2, 460, 62, "#2a2622", { larg: 440 }); aMao(g, "1974", w / 2, 530, 54, "#2a2622"); aMao(g, "ありがとう  森", w / 2, 612, 42, "#1f3f96", { larg: 440 }); });
    const por = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; o.userData.nome = "foto de 1974"; foto.add(o); };
    por(new THREE.PlaneGeometry(.27, .33), new THREE.MeshStandardMaterial({ map: t, roughness: .8 }), 0, 0, .009); for (const s of [-1, 1]) { por(new THREE.BoxGeometry(.018, .366, .018), VELHA, s * .144, 0, .009); por(new THREE.BoxGeometry(.27, .018, .018), VELHA, 0, s * .174, .009); } por(new THREE.PlaneGeometry(.27, .33), M.vidro, 0, 0, .014);
    foto.position.set(XD - .0195, 1.52, -5.22); foto.rotation.set(0, -meia, .012, "YXZ"); cena.add(foto); return foto;
  }

  let t = 0, seg = -1;
  const uso = {
    comprada, pendurarFoto, temFoto: () => !!foto,
    // minutosDoDia: a hora do jogo, em minutos; devolve true quando o ponteiro dos segundos pula, para o tique-taque
    andar(dt, minutosDoDia) {
      relogioDoVento.value = (t += dt) % 1000; const s = Math.floor(t) % 60, q = t % 1, pulo = q < .09 ? Math.sin(q / .09 * Math.PI * 1.5) * .25 + q / .09 : 1; // o ponteiro passa um pouco e volta
      segundos.rotation.z = -(s - 1 + pulo) * Math.PI / 30; const m = minutosDoDia + s / 60; minutos.rotation.z = -m * Math.PI / 30; horas.rotation.z = -m * Math.PI / 360;
      const virou = s !== seg; seg = s; return virou;
    },
    relogio: rel.position,
  };
  uso.andar(0, minutosDoDia); return uso;
}
export const ventarNoren = (cena) => cena.traverse(o => { if (o.userData.nome === "noren") ventar(o.material, { forca: .55 }); });
