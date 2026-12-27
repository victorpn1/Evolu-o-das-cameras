// O chão de verdade do santuário Arakurayama e do bairro ao pé do morro, em tamanho real, a partir do laser (terreno-do-chureito.js).
// Aqui ficam a altura em cada ponto, as escadas, as ruas, por onde se anda e a malha do terreno. Nada de construção nem enfeite.
//   x: metros à direita de quem sobe a escadaria; -z: morro acima; altura 0 no pátio.
import * as THREE from "three";
import * as B from "./base.js";
import { GRADES } from "./terreno-do-chureito.js";

// alturas guardadas como diferença para os vizinhos, em bytes
const abrirGrade = ({ x0, z0, r, w, h, cm, d }) => {
  const s = atob(d), q = new Int32Array(w * h), y = new Float32Array(w * h); let k = 0;
  for (let i = 0; i < q.length; i++) {
    let v = 0, e = 0, b; do { b = s.charCodeAt(k++); v |= (b & 127) << e; e += 7; } while (b & 128);
    const j = i / w | 0, c = i % w, p = j && c ? q[i - 1] + q[i - w] - q[i - w - 1] : c ? q[i - 1] : j ? q[i - w] : 0;
    q[i] = p + (v & 1 ? -(v + 1) / 2 : v / 2); y[i] = q[i] * cm / 100;
  }
  const x1 = x0 + (w - 1) * r, z1 = z0 + (h - 1) * r;
  return { x0, x1, z0, z1, r, em(x, z) { const a = Math.min(w - 1.001, Math.max(0, (x - x0) / r)), b = Math.min(h - 1.001, Math.max(0, (z - z0) / r)), i = a | 0, j = b | 0, u = a - i, v = b - j, n = j * w + i; return (y[n] * (1 - u) + y[n + 1] * u) * (1 - v) + (y[n + w] * (1 - u) + y[n + w + 1] * u) * v; } };
};
const [PERTO, BAIRRO, LONGE] = GRADES.map(abrirGrade), S = THREE.MathUtils.smoothstep, entre = THREE.MathUtils.lerp;
export const LIMITE = { perto: PERTO, bairro: BAIRRO, longe: LONGE };
const beira = (g, x, z) => Math.min(x - g.x0, g.x1 - x, z - g.z0, g.z1 - z);
// O laser não vê o chão debaixo de um telhado nem os patamares da escadaria: ali o plano vem das fotos e das plantas dos telhados.
// Cada plano é um retângulo girado [x, z, giro, meia largura, meia profundidade, altura, beira]; na beira ele encontra o terreno medido.
const PLANOS = [], foraDoPlano = ([a, b, g, w, d], x, z) => { const c = Math.cos(g), s = Math.sin(g); return Math.hypot(Math.max(0, Math.abs((x - a) * c - (z - b) * s) - w), Math.max(0, Math.abs((x - a) * s + (z - b) * c) - d)); };
// Rua e caminho não seguem cada ondulação do laser: a subida é alisada no comprimento, o piso é plano na largura e as beiras encontram o terreno.
const TRECHOS = [];
export function medido(x, z) {
  let y = bruto(x, z), soma = 1, total = y;
  for (const t of TRECHOS) {
    if (x < t.x0 || x > t.x1 || z < t.z0 || z > t.z1) continue; const [d, s] = perto(t.l, x, z), w = 1 - S(d, t.larg + .4, t.larg + 2.6); if (w <= 0) continue;
    const k = w * w / (1 - w + .03); soma += k; total += k * t.altura(s);
  }
  y = total / soma; for (const p of PLANOS) { const d = foraDoPlano(p, x, z); if (d < p[6]) y = entre(p[5], y, S(d, 0, p[6])); } return y; }
// a altura medida, com as três malhas emendadas sem degrau
export function bruto(x, z) {
  const p = beira(PERTO, x, z), b = beira(BAIRRO, x, z);
  const pe = Math.hypot(x, z + 8); if (pe < 4.5) return entre(.5, PERTO.em(x, z), S(pe, 2.6, 4.5)); // o piso ao pé da grande escadaria
  if (p >= 6) return PERTO.em(x, z);
  const f = b >= 24 ? BAIRRO.em(x, z) : b <= 0 ? LONGE.em(x, z) : entre(LONGE.em(x, z), BAIRRO.em(x, z), S(b, 0, 24));
  return p <= 0 ? f : entre(f, PERTO.em(x, z), S(p, 0, 6));
}

// ---------- linhas: um ponto projetado numa linha quebrada devolve [distância, metros desde o começo] ----------
const linha = (pts) => { const a = [0]; for (let i = 1; i < pts.length; i++) a.push(a[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, a, total: a.at(-1) }; };
export function perto(l, x, z) { let d = 1e9, s = 0; for (let i = 1; i < l.pts.length; i++) { const [a, b] = l.pts[i - 1], [c, e] = l.pts[i], q = l.a[i] - l.a[i - 1], k = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (e - b)) / (q * q))), o = Math.hypot(x - a - (c - a) * k, z - b - (e - b) * k); if (o < d) { d = o; s = l.a[i - 1] + k * q; } } return [d, s]; }
export function em(l, s) { let i = 1; while (i < l.pts.length - 1 && l.a[i] < s) i++; const k = Math.max(0, Math.min(1, (s - l.a[i - 1]) / (l.a[i] - l.a[i - 1]))), [a, b] = l.pts[i - 1], [c, e] = l.pts[i], q = l.a[i] - l.a[i - 1]; return [entre(a, c, k), entre(b, e, k), Math.atan2(c - a, e - b), (c - a) / q, (e - b) / q]; }

// ---------- escadas: os degraus são distribuídos pelo perfil medido, então os patamares caem onde são de verdade ----------
// patamares: [começo, fim, degraus até ali]; entre um e outro os degraus seguem o perfil do trecho
function escada(nome, pts, meia, n, y0, y1, patamares = []) {
  const l = linha(pts), P = .25, m = Math.ceil(l.total / P), cru = Array.from({ length: m + 1 }, (_, i) => { const [x, z] = em(l, i * P); return medido(x, z); });
  const y = cru.map((_, i) => { let s = 0, q = 0; for (let k = -4; k <= 4; k++) if (i + k >= 0 && i + k <= m) { s += cru[i + k]; q++; } return s / q; }); for (let i = 1; i <= m; i++) y[i] = Math.max(y[i], y[i - 1]);
  const e = (y1 - y0) / n, onde = [], V = .24, cortes = [...patamares, [l.total, l.total, n]]; let de = 0, feitos = 0;
  for (const [ate, volta, total] of cortes) {
    const N = total - feitos, i0 = Math.ceil(de / P), i1 = Math.min(m, Math.floor(ate / P)), livre = cortes.length < 2, a = livre ? y0 : y[i0], b = livre ? y1 : y[i1], t = []; let i = i0;
    for (let k = 0; k < N; k++) { const alvo = a + (b - a) * (k + .5) / N; while (i < i1 && y[i] < alvo) i++; const s = i > i0 ? (i - 1 + (alvo - y[i - 1]) / Math.max(1e-6, y[i] - y[i - 1])) * P : de; t.push(Math.min(Math.max(s, k ? t[k - 1] + V : de + .1), ate - (N - k) * V)); }
    for (let k = N - 2; k >= 0; k--) t[k] = Math.min(t[k], t[k + 1] - V); // onde o perfil é íngreme demais para um pé, o excesso é devolvido para baixo
    onde.push(...t); de = volta; feitos = total;
  }
  const quantos = (s) => { let a = 0, b = n; while (a < b) { const c = (a + b) >> 1; if (onde[c] <= s) a = c + 1; else b = c; } return a; };
  return { nome, l, meia, n, y0, y1, e, onde, patamares, fim: onde[n - 1] + .3, altura: (s) => y0 + e * quantos(s), plano: (s) => patamares.some(([a, b]) => s > a - .1 && s < b + .1) };
}
export const PRIMEIRA = escada("primeira", [[-15, 51.8], [-20.9, 23.6], [-21.3, 21.4]], 1.7, 54, -13.2, -5.2);
export const DO_PORTAO = escada("do portão", [[-23.6, 9.8], [-25.3, 2.3], [-21.4, -4.4], [-19.2, -8.2]], 1.5, 36, -5, 0);
export const GRANDE = escada("grande", [[0, -9], [0, -178]], 1.75, 398, .5, 61.9, [[22.5, 29, 56], [59.5, 67, 137], [104.5, 109, 228]]);
export const DO_MIRANTE = escada("do mirante", [[20.4, -231.6], [16.5, -234.8], [12.2, -235.6]], 1.2, 30, 69.6, 74.4); // sobe pela ponta direita, como nas fotos
// a que desce ao lado da fonte até as casas
export const DA_FONTE = escada("da fonte", [[-50, -42.8], [-65.6, -37.2]].reverse(), 1.1, 56, -8.7, .6);
// do fim da rua ao terraço redondo e dele ao largo do pagode
export const DO_TERRACO = escada("do terraço", [[-4.4, -177], [-8.4, -181.4]], 2.2, 13, 61.7, 63.7), DO_LARGO = escada("do largo", [[-8.5, -191.6], [-8.5, -196.8]], 2.2, 12, 63.8, 65.7);
export const ESCADAS = [PRIMEIRA, DO_PORTAO, GRANDE, DO_MIRANTE, DA_FONTE, DO_TERRACO, DO_LARGO];
// Eixos do santuário, tirados da inclinação dos telhados no laser: a cresce para o morro, b para quem chega pelo pátio.
export const GIRO = .73, sant = (a, b) => [a * Math.cos(GIRO) + b * Math.sin(GIRO), b * Math.cos(GIRO) - a * Math.sin(GIRO)];
export const CRUZA = GRANDE.patamares.map(([a, b, n], i) => [[-1.55, -1.2, -1.8][i], -9 - (a + b) / 2, 0, [3.45, 5.4, 4.6][i], (b - a) / 2, GRANDE.y0 + GRANDE.e * n - .03, 2.4]);
PLANOS.push(...CRUZA, [...sant(2.1, -97.2), GIRO, 7.4, 10.2, 1.9, 1.6], [...sant(9.9, -82.4), GIRO, 4.6, 6, 1.75, 1.6], [...sant(-8.2, -86), GIRO, 2.7, 4.6, 1.75, 1.6], [26, -217.4, .72, 5.4, 3.5, 63.3, 3]);

// ---------- ruas e trilhas, lidas no relevo e na foto aérea ----------
export const CHEGADA = linha([[49.2, 174.2], [24.4, 146.6], [.5, 118.5], [-12.1, 104.1], [-23.6, 89.2], [-29.8, 78], [-30.5, 72.4], [-25.4, 60.6], [-19.8, 52.4], [-15, 51.8]]);
const cheg = Array.from({ length: Math.ceil(CHEGADA.total) + 1 }, (_, i) => { const [x, z] = em(CHEGADA, i); return medido(x, z); }), liso = cheg.map((_, i) => { let s = 0, q = 0; for (let k = -5; k <= 5; k++) { const v = cheg[i + k]; if (v != null) { s += v; q++; } } return s / q; });
// sobre o córrego a rua é uma ponte: a altura vai de uma margem à outra
const PONTE = [75, 89]; { const [a, b] = PONTE, ya = liso[a - 5], yb = liso[b + 5]; for (let i = a - 5; i <= b + 5; i++) liso[i] = entre(ya, yb, (i - a + 5) / (b - a + 10)); }
const naChegada = (s) => { const i = Math.min(liso.length - 2, Math.max(0, s | 0)); return entre(liso[i], liso[i + 1], Math.min(1, s - i)); };
// Um caminho com largura e perfil próprios. fixos: [ponto, altura] em que a altura já está decidida; calmos: pontos em que a curva fica plana.
// Nas curvas fechadas ele é cortado em trechos, para que uma pista não puxe a altura da outra.
function caminho(pts, larg, { piso = "terra", fixos = [], calmos = [], corta = [], folga = 7 } = {}) {
  const l = linha(pts), n = Math.ceil(l.total), onde = ([x, z]) => perto(l, x, z)[1]; let y = Array.from({ length: n + 1 }, (_, i) => { const [x, z] = em(l, Math.min(i, l.total)); return bruto(x, z); });
  for (let v = 0; v < 3; v++) y = y.map((_, i) => { let a = 0, q = 0; const f = Math.min(folga, Math.max(2, i), Math.max(2, n - i)); for (let k = -f; k <= f; k++) if (y[i + k] != null) { a += y[i + k]; q++; } return a / q; });
  const presos = [...fixos.map(([p, h, meia = 0]) => [onde(p), h, meia]), ...calmos.map((p) => { const a = onde(p); return [a, y[Math.round(a)], 3.5]; })].sort((a, b) => a[0] - b[0]);
  if (presos.length) { // o que falta até a altura decidida se espalha até o próximo ponto preso
    const nos = presos.flatMap(([a, h, m]) => m ? [[Math.max(0, a - m), h], [Math.min(n, a + m), h]] : [[a, h]]).map(([a, h]) => [a, h, h - y[Math.min(n, Math.round(a))]]), antes = y.slice();
    y = antes.map((v, i) => { const k = nos.findIndex(q => q[0] >= i); if (k === 0) return v + nos[0][2] * S(i, nos[0][0] - 25, nos[0][0]); if (k < 0) return v + nos.at(-1)[2] * (1 - S(i, nos.at(-1)[0], nos.at(-1)[0] + 25)); const a = nos[k - 1], b = nos[k]; return Math.abs(a[1] - b[1]) < 1e-6 && b[0] - a[0] < 8 ? a[1] : v + entre(a[2], b[2], (i - a[0]) / Math.max(.01, b[0] - a[0])); });
  }
  const altura = (q) => { const i = Math.min(n - 1, Math.max(0, q | 0)); return entre(y[i], y[i + 1], Math.min(1, q - i)); }, cortes = [0, ...corta, pts.length - 1];
  for (let c = 1; c < cortes.length; c++) { const de = cortes[c - 1], p = pts.slice(de, cortes[c] + 1), m = larg + 3, xs = p.map(q => q[0]), zs = p.map(q => q[1]); TRECHOS.push({ l: linha(p), larg, altura: (q) => altura(l.a[de] + q), x0: Math.min(...xs) - m, x1: Math.max(...xs) + m, z0: Math.min(...zs) - m, z1: Math.max(...zs) + m }); }
  return { ...l, larg, piso, altura };
}
const NOS = CRUZA.map(c => c[5]);
export const VIA = caminho([[-46.5, -44.5], [-42, -46.6], [-37, -49.3], [-30, -48.8], [-22, -44.5], [-14, -39], [-8.6, -35.4], [-4.6, -34], [-3.4, -35.4], [-5.2, -37.8], [-9.8, -43], [-18, -57], [-27, -77], [-29.6, -82], [-27.6, -84.8], [-24.4, -83.8], [-20, -80], [-13, -72.6], [-7, -70.6], [-3.6, -72.4], [-5.4, -77], [-14, -88.5], [-24, -101], [-37, -113.5], [-45, -119.4], [-46.6, -121.6], [-43.6, -122.8], [-38, -122.3], [-25, -118], [-12, -114], [-6, -113.6], [-3.6, -115.6], [-7, -120], [-20, -126.8], [-36, -133], [-46.5, -142], [-54, -154], [-57.5, -172], [-58, -200], [-57.5, -225], [-55.8, -237], [-53, -239.6], [-50.2, -236], [-48, -228], [-42.5, -205], [-36.5, -183], [-31, -174], [-20, -169.8], [-9, -170.8], [-3, -175]], 1.75,
  { piso: "asfalto", corta: [8, 14, 19, 25, 31, 41], fixos: [[[-46.5, -44.5], .75], [[-38, -48.8], 2.2], [[-30, -48.8], 3.75], [[-22, -44.5], 5.45], [[-14, -39], 7.2], [[-4.2, -34.6], NOS[0], 1.6], [[-3.8, -72.4], NOS[1], 4.5], [[-3.8, -115.6], NOS[2], 4.5], [[-3, -175], 61.75, 2]], calmos: [[-28.6, -83.6], [-46, -121.4], [-53, -239.6]] });
export const TRILHAS = [
  [[[1.6, -117], [4.5, -121], [8, -128.5], [12, -135.5], [15, -141.5], [20, -148.5], [25, -156], [29, -163.5], [34, -169.5], [40, -175.5], [43, -186], [47, -194], [49.5, -202.5], [54, -210], [60, -219], [66, -228], [75, -236], [90, -245]], .95, { fixos: [[[1.6, -117], NOS[2]]] }], // a principal
  [[[14.5, -141], [15, -152], [17, -162], [21, -171], [27, -180], [34, -187], [42, -195], [49, -202]], .95, { folga: 14 }], [[[40, -175.5], [47, -177.5], [54, -180], [59, -184], [62, -191], [65, -198.5], [71, -206], [79, -212.5], [90, -220]], .95],
  [[[33, -211], [41, -219.5], [48, -227], [57, -237], [66, -246]], .95],
  [[[-.2, -177], [.2, -190], [.5, -200], [1.4, -208.5]], 2.6, { piso: "laje", fixos: [[[-.2, -177], 61.87], [[1.4, -208.5], 66]] }], // do fim da escadaria ao pagode
  [[[3.2, -200.5], [7.6, -205.2], [12.4, -209.4], [17, -212.4], [21.6, -214]], 1.15, { piso: "laje", fixos: [[[3.2, -200.5], 65.05], [[21.6, -214], 63.3, 1]] }], // desce aos banheiros
  [[[2.6, -207], [5.4, -211.4], [9, -217], [12.4, -222], [15.4, -227], [18.4, -230.4], [21.4, -232.4], [26, -236.5], [30, -242], [34, -250], [38, -258]], .95, { piso: "concreto", fixos: [[[2.6, -207], 65.95], [[20, -231.4], 69.6, 1]] }], // sobe ao mirante e segue pelo morro
  [[[15.2, -227.2], [9, -227.9], [-19, -227.9], [-27, -227]], .8], // entre os dois muros
  [[[12.6, -237], [13.8, -241.5], [12.4, -246.4], [7.6, -247.2]], .8, { fixos: [[[12.6, -237], 74.5]] }]].map(a => caminho(...a)); // até a estátua
// por onde os carros sobem da rua do bairro até o estacionamento
export const RAMPA = caminho([[-46.5, -44.5], [-44.5, -33], [-42, -18], [-40.5, -2], [-39, 10], [-36, 22], [-32, 31], [-28, 37.5], [-23.5, 45], [-19.5, 52]], 1.9, { piso: "asfalto", fixos: [[[-46.5, -44.5], .75], [[-19.5, 52], naChegada(perto(CHEGADA, -19.5, 52)[1])]] });
// onde a rua se abre em leque diante da escadaria
export const LEQUES = [[[-1.75, -31.4], [-1.75, -38.1], [-4, -39], [-6, -38], [-7.4, -36.6], [-8, -33.9], [-5.6, -31.6]], [[-1.75, -67.9], [-1.75, -76.1], [-5, -77.4], [-7.6, -75.8], [-9.4, -73], [-9, -69], [-5.4, -67.9]], [[-1.75, -112.2], [-1.75, -118.2], [-5, -119], [-8, -117.8], [-9.5, -115.8], [-9, -111.9], [-5, -111.4]], [[-1.75, -177.1], [-4.6, -177.1], [-7.6, -174.4], [-9.4, -172.4], [-9, -169], [-4.4, -169.6], [-1.75, -173]]];
export const RUAS = [[linha([[-12, 105], [-40, 109], [-62, 114.5], [-84, 122.5], [-104, 139]]), 5.4], [linha([[-1, 116.5], [12, 110], [30, 98.5], [41, 86], [60, 76], [84, 62]]), 4.6], [linha([[40.5, 84], [47, 66], [56, 46]]), 3.2]];
const CANTEIRO = [[-4.6, -9], [-10.6, -13.2], [-20.6, -25.2], [-29.6, -36.7], [-37.6, -45.6]]; // a mureta entre o estacionamento e o morro
const PATIO = [...CANTEIRO, [-41.5, -53], sant(7, -76), sant(7, -89), sant(-3.5, -90), sant(-5.6, -88), sant(-5.6, -80), sant(-7, -72), sant(-4, -62), [-42, -40], [-38.5, -28], [-37.5, -22], [-33.5, -12], [-27, -6], [-20, 1], [-10, 1.5], [-3, -3], [1.6, -7.4], [1.6, -9.6], [-1.6, -9.8]];
const TERRACO = [[-19.4, 22], [-18.6, 15], [-20, 9.2], [-26, 9.2], [-26.6, 16], [-24, 22]];
const PRACA = [[1, -177], [3, -186], [3.6, -196], [7, -206], [7.6, -222.4], [-21, -223], [-27.4, -221], [-26, -205], [-21, -193], [-21, -183], [-14, -178.4], [-6, -180], [-2.4, -177]];
export const MIRANTE = { x0: -19.5, x1: 13, z0: -238, z1: -231.6, y: 74.5 }, PAGODE = { x: -10.27, z: -216.14, lado: 7.3 }, SALAO = { x: sant(2.4, -97)[0], z: sant(2.4, -97)[1], giro: GIRO };
const dentro = (p, x, z) => { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) d = !d; return d; };
const LARGO = [[-21, -198], [3.6, -198], [7, -206], [7.6, -222.4], [-21, -223], [-27, -221], [-26, -205]]; // o piso de pedra em volta do pagode
export const POLIGONOS = { largo: LARGO, patio: PATIO, canteiro: CANTEIRO, terraco: TERRACO, praca: PRACA };

const naEscada = (x, z, folga = .12) => { for (const e of ESCADAS) { const [d, s] = perto(e.l, x, z); if (d <= e.meia + folga && s > .02 && s < e.l.total - .02) return e.altura(s); } return null; };
export function chao(x, z) {
  const e = naEscada(x, z); if (e != null) return e;
  const [d, s] = perto(CHEGADA, x, z); if (d < 5.4) { const y = naChegada(s); return d < 3.4 ? y : entre(y, medido(x, z), S(d, 3.4, 5.4)); }
  if (x > MIRANTE.x0 && x < MIRANTE.x1 && z > MIRANTE.z0 && z < MIRANTE.z1) return MIRANTE.y;
  return medido(x, z);
}
// o terreno desenhado passa por baixo das escadas e da ponte
const solo = (x, z) => {
  let y = medido(x, z); for (const e of ESCADAS) { const [d, s] = perto(e.l, x, z); if (e.plano(s)) { if (d < e.meia) y = Math.min(y, e.altura(s) - .05); } else if (d < e.meia + 1.3 && s > .3 && s < e.fim) y = Math.min(y, e.altura(s) - .3 + Math.max(0, d - e.meia - .25) * 1.2); }
  const [d, s] = perto(CHEGADA, x, z); if (d < 5.4) y = s > PONTE[0] && s < PONTE[1] ? Math.min(y, naChegada(s) - .55) : entre(naChegada(s) - .03, y, S(d, 3.4, 5.4));
  if (x > MIRANTE.x0 && x < MIRANTE.x1 && z > MIRANTE.z0 && z < MIRANTE.z1 - .1) y = Math.min(y, MIRANTE.y - .12);
  return dentro(PATIO, x, z) || dentro(LARGO, x, z) || LEQUES.some(p => dentro(p, x, z)) || TRECHOS.some(t => x > t.x0 && x < t.x1 && z > t.z0 && z < t.z1 && perto(t.l, x, z)[0] < t.larg + .3) ? y - .12 : y; // sob a brita e o piso
};
export const ponte = { l: CHEGADA, de: PONTE[0], ate: PONTE[1], altura: naChegada };

// ---------- por onde se anda ----------
export function livre(x, z, r = .25) { for (const e of ESCADAS) if (perto(e.l, x, z)[0] < e.meia - r) return true; return foraDasEscadas(x, z, r); }
// o corrimão se abre onde uma rua, uma trilha ou um largo encosta na escada
export function temCorrimao(e, s, lado) { if (s < 0 || s > e.fim) return false; const [x, z, , dx, dz] = em(e.l, s); return ![.5, 1].some(o => foraDasEscadas(x - dz * lado * (e.meia + o), z + dx * lado * (e.meia + o), .1)); }
function foraDasEscadas(x, z, r) {
  const [dc, sc] = perto(CHEGADA, x, z); if (dc < 2.4 - r && sc > .6) return true;
  for (const p of CRUZA) if (foraDoPlano(p, x, z) <= 0) return true;
  for (const t of TRECHOS) if (x > t.x0 && x < t.x1 && z > t.z0 && z < t.z1 && perto(t.l, x, z)[0] < t.larg - r) return true;
  for (const p of LEQUES) if (dentro(p, x, z)) return true;
  if (dentro(PATIO, x, z) || dentro(TERRACO, x, z)) return true;
  if (dentro(PRACA, x, z)) return Math.max(Math.abs(x - PAGODE.x), Math.abs(z - PAGODE.z)) > PAGODE.lado + r;
  return x > MIRANTE.x0 + r && x < MIRANTE.x1 - r && z > MIRANTE.z0 + r && z < MIRANTE.z1 - r;
}

// ---------- a malha: fina perto do caminho, larga longe dele, em quadras que a câmera pode descartar ----------
export function desenhar(cena, material, longe) {
  const Q = 32, caminho = (x, z) => Math.min(perto(CHEGADA, x, z)[0], perto(VIA, x, z)[0], perto(RAMPA, x, z)[0], ...ESCADAS.map(e => perto(e.l, x, z)[0]), dentro(PATIO, x, z) || dentro(PRACA, x, z) ? 0 : 1e9);
  const quadra = (x0, z0, lado, p, m, saia) => {
    const n = Math.round(lado / p), pos = [], uv = [], ix = [], w = n + 3; // uma volta a mais, para baixo, esconde a emenda entre malhas
    for (let j = -1; j <= n + 1; j++) for (let i = -1; i <= n + 1; i++) { const a = Math.min(n, Math.max(0, i)), b = Math.min(n, Math.max(0, j)), x = x0 + a * p, z = z0 + b * p, f = a !== i || b !== j; pos.push(x, solo(x, z) - (f ? saia : 0), z); uv.push((x - BAIRRO.x0) / 464, 1 - (z - BAIRRO.z0) / 544); }
    for (let j = 0; j < w - 1; j++) for (let i = 0; i < w - 1; i++) { const k = j * w + i; ix.push(k, k + w, k + 1, k + 1, k + w, k + w + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
    const nn = new Float32Array(pos.length), v = new THREE.Vector3(); for (let k = 0; k < pos.length; k += 3) { const x = pos[k], z = pos[k + 2]; v.set(solo(x - p, z) - solo(x + p, z), 2 * p, solo(x, z - p) - solo(x, z + p)).normalize(); nn.set([v.x, v.y, v.z], k); } g.setAttribute("normal", new THREE.BufferAttribute(nn, 3));
    const o = new THREE.Mesh(g, m); o.receiveShadow = true; cena.add(o);
  };
  for (let z = -332; z < 212; z += Q) for (let x = -232; x < 232; x += Q) { const d = caminho(x + Q / 2, z + Q / 2); quadra(x, z, Q, d < 34 ? 1 : d < 80 ? 2 : 4, material, 1.2); }
  for (let z = -716; z < 1840; z += 128) for (let x = -1000; x < 1000; x += 128) if (x < -232 || x + 128 > 232 || z < -332 || z + 128 > 212) quadraDeFora(x, z);
  function quadraDeFora(x0, z0) { // só o que está fora do bairro
    const p = 16, n = 8, pos = [], ix = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = x0 + i * p, z = z0 + j * p; pos.push(x, alem(x, z) - (beira(BAIRRO, x, z) > 0 ? 6 : 0), z); }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * (n + 1) + i; ix.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); const o = new THREE.Mesh(g, longe); cena.add(o);
  }
}
// fora da área medida, a cidade sobe devagar na direção do Fuji
export function alem(x, z) { const f = 1 - S(Math.max(-460 - x, x - 600, -600 - z), 0, 420); return z < 300 ? entre(-20, medido(x, z), f) : entre(LONGE.em(x, 300), -30 + (z - 300) * .035, S(z, 300, 420)); }
