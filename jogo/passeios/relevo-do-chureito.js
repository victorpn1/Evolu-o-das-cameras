// O chão de verdade do santuário Arakurayama e do bairro ao pé do morro, em tamanho real, a partir do laser (terreno-do-chureito.js).
// Aqui ficam a altura em cada ponto, as escadas, as ruas, por onde se anda e a malha do terreno. Nada de construção nem enfeite.
//   x: metros à direita de quem sobe a escadaria; -z: morro acima; altura 0 no pátio.
import * as THREE from "three";
import * as B from "./base.js";
import { assentar } from "./piso-continuo.js";
import { GRADES } from "./terreno-do-chureito.js";

// alturas guardadas como diferença para os vizinhos, em bytes
const abrirGrade = ({ x0, z0, r, w, h, cm, d }) => {
  const s = atob(d), q = new Int32Array(w * h), y = new Float32Array(w * h); let k = 0;
  for (let i = 0; i < q.length; i++) {
    let v = 0, e = 0, b; do { b = s.charCodeAt(k++); v |= (b & 127) << e; e += 7; } while (b & 128);
    const j = i / w | 0, c = i % w, p = j && c ? q[i - 1] + q[i - w] - q[i - w - 1] : c ? q[i - 1] : j ? q[i - w] : 0;
    q[i] = p + (v & 1 ? -(v + 1) / 2 : v / 2); y[i] = q[i] * cm / 100;
  }
  for (const [passo, m, n] of [[1, w, h], [w, h, w]]) { const c = y.slice(); for (let j = 0; j < n; j++) for (let i = 1; i < m - 1; i++) { const k = i * passo + j * (passo === 1 ? w : 1); y[k] = c[k] * .6 + (c[k - passo] + c[k + passo]) * .2; } } // tira o tremor da medida
  const x1 = x0 + (w - 1) * r, z1 = z0 + (h - 1) * r;
  return { x0, x1, z0, z1, r, em(x, z) { const a = Math.min(w - 1.001, Math.max(0, (x - x0) / r)), b = Math.min(h - 1.001, Math.max(0, (z - z0) / r)), i = a | 0, j = b | 0, u = a - i, v = b - j, n = j * w + i; return (y[n] * (1 - u) + y[n + 1] * u) * (1 - v) + (y[n + w] * (1 - u) + y[n + w + 1] * u) * v; } };
};
const [PERTO, BAIRRO, LONGE] = GRADES.map(abrirGrade), S = THREE.MathUtils.smoothstep, entre = THREE.MathUtils.lerp;
export const LIMITE = { perto: PERTO, bairro: BAIRRO, longe: LONGE };
const beira = (g, x, z) => Math.min(x - g.x0, g.x1 - x, z - g.z0, g.z1 - z);
// O laser não vê o chão debaixo de um telhado nem os patamares da escadaria: ali o plano vem das fotos e das plantas dos telhados.
// Cada plano é um retângulo girado [x, z, giro, meia largura, meia profundidade, altura, beira]; na beira ele encontra o terreno medido.
const PLANOS = [], foraDoPlano = ([a, b, g, w, d], x, z) => { const c = Math.cos(g), s = Math.sin(g); return Math.hypot(Math.max(0, Math.abs((x - a) * c - (z - b) * s) - w), Math.max(0, Math.abs((x - a) * s + (z - b) * c) - d)); };
// o terreno natural: a medida, com os planos dos prédios
export function base(x, z) { let y = bruto(x, z); for (const p of PLANOS) { const d = foraDoPlano(p, x, z); if (d < p[6]) y = entre(p[5], y, S(d, 0, p[6])); } return y; }
// a altura medida, com as três malhas emendadas sem degrau
export function bruto(x, z) {
  const p = beira(PERTO, x, z), b = beira(BAIRRO, x, z);
  if (p >= 6) return PERTO.em(x, z);
  const f = b >= 24 ? BAIRRO.em(x, z) : b <= 0 ? LONGE.em(x, z) : entre(LONGE.em(x, z), BAIRRO.em(x, z), S(b, 0, 24));
  return p <= 0 ? f : entre(f, PERTO.em(x, z), S(p, 0, 6));
}

// ---------- linhas: um ponto projetado numa linha quebrada devolve [distância, metros desde o começo] ----------
export const linhaDe = (pts) => linha(pts);
const linha = (pts) => { const a = [0]; for (let i = 1; i < pts.length; i++) a.push(a[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, a, total: a.at(-1) }; };
export function perto(l, x, z) { let d = 1e9, s = 0; for (let i = 1; i < l.pts.length; i++) { const [a, b] = l.pts[i - 1], [c, e] = l.pts[i], q = l.a[i] - l.a[i - 1], k = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (e - b)) / (q * q))), o = Math.hypot(x - a - (c - a) * k, z - b - (e - b) * k); if (o < d) { d = o; s = l.a[i - 1] + k * q; } } return [d, s]; }
export function em(l, s) { let i = 1; while (i < l.pts.length - 1 && l.a[i] < s) i++; const k = Math.max(0, Math.min(1, (s - l.a[i - 1]) / (l.a[i] - l.a[i - 1]))), [a, b] = l.pts[i - 1], [c, e] = l.pts[i], q = l.a[i] - l.a[i - 1]; return [entre(a, c, k), entre(b, e, k), Math.atan2(c - a, e - b), (c - a) / q, (e - b) / q]; }

// uma curva que passa pelos pontos, sem quinas: n pedaços entre cada dois
const curva = (p, n = 4) => { const r = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)], da = Math.sqrt(Math.hypot(b[0] - a[0], b[1] - a[1])) || 1, db = Math.sqrt(Math.hypot(c[0] - b[0], c[1] - b[1])), dc = Math.sqrt(Math.hypot(d[0] - c[0], d[1] - c[1])) || 1; for (let k = 0; k < n; k++) { const t = k / n, f = (q) => { const m1 = i ? (c[q] - b[q] + db * ((b[q] - a[q]) / da - (c[q] - a[q]) / (da + db))) : (c[q] - b[q]), m2 = i < p.length - 2 ? (c[q] - b[q] + db * ((d[q] - c[q]) / dc - (d[q] - b[q]) / (db + dc))) : (c[q] - b[q]), u = 2 * b[q] - 2 * c[q] + m1 + m2, v = -3 * b[q] + 3 * c[q] - 2 * m1 - m2; return ((u * t + v) * t + m1) * t + b[q]; }; r.push([f(0), f(1)]); } } r.push(p.at(-1)); return r; };

// ---------- o que é pavimentado: cada região tem a distância até a beira e a altura; piso-continuo.js faz delas uma peça só ----------
const REGIOES = [], caixaDe = (p, m) => [Math.min(...p.map(q => q[0])) - m, Math.max(...p.map(q => q[0])) + m, Math.min(...p.map(q => q[1])) - m, Math.max(...p.map(q => q[1])) + m];
const dentro = (p, x, z) => { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) d = !d; return d; };
// placas: [x0, x1, z0, z1, altura, até onde se desfaz]
// um largo: altura constante, ou o terreno alisado puxado para as alturas já decididas (pinos: [ponto, altura, alcance])
function largo(pts, o) {
  const fecha = linha([...pts, pts[0]]), manso = (x, z) => { let s = base(x, z) * 2, q = 2; for (let i = 0; i < 8; i++) for (const r of [1.6, 3.2]) { s += base(x + Math.cos(i * .785) * r, z + Math.sin(i * .785) * r); q++; } return s / q; }, pinos = (o.pinos || []).map(([p, h, r = 4]) => [...p, h - manso(...p), r]);
  const y = typeof o.y === "function" ? o.y : typeof o.y === "number" ? () => o.y : (x, z) => { let v = manso(x, z); for (const [a, b, h, r] of pinos) v += h * Math.exp(-((x - a) ** 2 + (z - b) ** 2) / (r * r)); for (const [a, b, c, d, h, r] of o.placas || []) v = entre(h, v, S(Math.hypot(Math.max(0, a - x, x - b), Math.max(0, c - z, z - d)), 0, r)); return v; };
  REGIOES.push({ sd: (x, z) => perto(fecha, x, z)[0] * (dentro(pts, x, z) ? -1 : 1), caixa: caixaDe(pts, 0), ordem: 4, borda: "guia", mole: [-3, 1.2], ...o, y }); return pts;
}

// ---------- escadas: os degraus são distribuídos pelo perfil medido, então os patamares caem onde são de verdade ----------
// patamares: [começo, fim, degraus até ali]; entre um e outro os degraus seguem o perfil do trecho
function escada(nome, pts, meia, n, y0, y1, patamares = [], uniforme = false) {
  const l = linha(pts), P = .25, m = Math.ceil(l.total / P), cru = Array.from({ length: m + 1 }, (_, i) => { const [x, z] = em(l, i * P); return uniforme ? i : base(x, z); });
  const y = cru.map((_, i) => { let s = 0, q = 0; for (let k = -4; k <= 4; k++) if (i + k >= 0 && i + k <= m) { s += cru[i + k]; q++; } return s / q; }); for (let i = 1; i <= m; i++) y[i] = Math.max(y[i], y[i - 1]);
  const e = (y1 - y0) / n, onde = [], V = .24, cortes = [...patamares, [l.total, l.total, n]]; let de = 0, feitos = 0;
  for (const [ate, volta, total] of cortes) {
    const N = total - feitos, i0 = Math.ceil(de / P), i1 = Math.min(m, Math.floor(ate / P)), livre = cortes.length < 2, a = livre ? y0 : y[i0], b = livre ? y1 : y[i1], t = []; let i = i0;
    for (let k = 0; k < N; k++) { const alvo = a + (b - a) * (k + .5) / N; while (i < i1 && y[i] < alvo) i++; const s = i > i0 ? (i - 1 + (alvo - y[i - 1]) / Math.max(1e-6, y[i] - y[i - 1])) * P : de; t.push(Math.min(Math.max(s, k ? t[k - 1] + V : de + .1), ate - (N - k) * V)); }
    for (let k = N - 2; k >= 0; k--) t[k] = Math.min(t[k], t[k + 1] - V); // onde o perfil é íngreme demais para um pé, o excesso é devolvido para baixo
    onde.push(...t); de = volta; feitos = total;
  }
  if (uniforme) for (let i = 0; i < n; i++) onde[i] = .1 + i * (l.total - .15) / n; // as escadas curtas têm todos os degraus iguais
  const quantos = (s) => { let a = 0, b = n; while (a < b) { const c = (a + b) >> 1; if (onde[c] <= s) a = c + 1; else b = c; } return a; };
  // a linha que passa pelo bico dos degraus, para o cordão de pedra ao lado
  const nos = [[0, y0], ...onde.map((s, i) => [s, y0 + e * (i + 1)])], lisa = (s) => { let a = 0, b = nos.length - 1; if (s >= nos[b][0]) return y1; while (b - a > 1) { const c = (a + b) >> 1; if (nos[c][0] <= s) a = c; else b = c; } return nos[b][0] - nos[a][0] > 1.2 ? (s > nos[b][0] - .4 ? entre(nos[a][1], nos[b][1], (s - nos[b][0] + .4) / .4) : nos[a][1]) : entre(nos[a][1], nos[b][1], Math.max(0, s - nos[a][0]) / (nos[b][0] - nos[a][0])); };
  const fim = onde[n - 1] + .3, sd = (x, z) => { const [d, s] = perto(l, x, z), [a, b, , dx, dz] = em(l, s), v = (x - a) * dx + (z - b) * dz; const q = s <= .001 ? v : s >= l.total - .001 ? l.total + v : s; return Math.max(d - meia, onde[0] + .1 - q, q - l.total + .22); }; // o piso vizinho entra um palmo por baixo do primeiro e do último degrau
  REGIOES.push({ nome, sd, y: (x, z) => lisa(perto(l, x, z)[1]), caixa: caixaDe(pts, meia), piso: null, ordem: 0, borda: "pedra" });
  return { nome, l, meia, n, y0, y1, e, onde, patamares, fim, altura: (s) => y0 + e * quantos(s), lisa, plano: (s) => patamares.some(([a, b]) => s > a - .1 && s < b + .1) };
}
// Eixos do santuário, tirados da inclinação dos telhados no laser: a cresce para o morro, b para quem chega pelo pátio.
export const GIRO = .73, sant = (a, b) => [a * Math.cos(GIRO) + b * Math.sin(GIRO), b * Math.cos(GIRO) - a * Math.sin(GIRO)];
PLANOS.push([...sant(2.1, -97.2), GIRO, 7.4, 10.2, 1.9, 1.6], [...sant(9.9, -82.4), GIRO, 4.6, 6, 1.75, 1.6], [...sant(-8.2, -86), GIRO, 2.7, 4.6, 1.75, 1.6], [26, -217.4, .72, 5.4, 3.5, 63.3, 3], [-3.25, -234.8, 0, 16.4, 3.1, 74.2, 1]);

// ---------- as escadas, na ordem em que se sobe ----------
// ENTRADA: a que sai da rua, sob o portão de pedra; PRIMEIRA: pedra gasta, sob as árvores, até o terraço do grande portão
export const ENTRADA = escada("entrada", [[-10.9, 94.3], [-10.3, 87.6]], 1.9, 17, -20.1, -17.3, [], true);
export const PRIMEIRA = escada("primeira", [[-15.2, 51.4], [-21.4, 21.9]], 1.7, 50, -13.2, -5.1);
export const DO_PORTAO = escada("do portão", [[-21.8, 9.6], [-20.9, -1.4]], 2.1, 30, -5.1, 0, [], true);
export const GRANDE = escada("grande", [[0, -9], [0, -178]], 1.75, 398, .5, 61.9, [[22.5, 29, 56], [59.5, 67, 137], [104.5, 109, 228]]);
export const DO_MIRANTE = escada("do mirante", [[20.4, -231.6], [16.5, -234.8], [12.2, -235.6]], 1.2, 30, 69.6, 74.4); // sobe pela ponta direita, como nas fotos
export const DA_FONTE = escada("da fonte", [[-65.6, -37.2], [-50, -42.8]], 1.1, 56, -8.7, .6); // desce ao lado da fonte até as casas
// do fim da rua ao terraço redondo e dele ao largo do pagode
export const DO_TERRACO = escada("do terraço", [[-4.6, -176.6], [-7.6, -180.2]], 1.9, 12, 61.8, 63.85, [], true), DO_LARGO = escada("do largo", [[-9, -192.2], [-9.2, -196.8]], 2.6, 10, 63.9, 65.6, [], true);
export const ESCADAS = [ENTRADA, PRIMEIRA, DO_PORTAO, GRANDE, DO_MIRANTE, DA_FONTE, DO_TERRACO, DO_LARGO];
const NOS = GRANDE.patamares.map(([, , n]) => GRANDE.y0 + GRANDE.e * n);

// ---------- ruas e trilhas, lidas no relevo e na foto aérea ----------
// Um caminho com largura e perfil próprios. fixos: [ponto, altura] em que a altura já está decidida; calmos: pontos em que a curva fica plana.
// Nas curvas fechadas ele é cortado em trechos, para que uma pista não puxe a altura da outra.
function caminho(pontos, larg, { piso = "terra", fixos = [], calmos = [], corta = [], folga = 7, ...o } = {}) {
  const pts = curva(pontos), l = linha(pts), n = Math.ceil(l.total), onde = ([x, z]) => perto(l, x, z)[1]; let y = Array.from({ length: n + 1 }, (_, i) => { const [x, z] = em(l, Math.min(i, l.total)); return base(x, z); });
  for (let v = 0; v < 3; v++) y = y.map((_, i) => { let a = 0, q = 0; const f = Math.min(folga, Math.max(2, i), Math.max(2, n - i)); for (let k = -f; k <= f; k++) if (y[i + k] != null) { a += y[i + k]; q++; } return a / q; });
  const presos = [...fixos.map(([p, h, meia = 0]) => [onde(p), h, meia]), ...calmos.map((p) => { const a = onde(p); return [a, y[Math.round(a)], 3.5]; })].sort((a, b) => a[0] - b[0]);
  if (presos.length) { // o que falta até a altura decidida se espalha até o próximo ponto preso
    const nos = presos.flatMap(([a, h, m]) => m ? [[Math.max(0, a - m), h], [Math.min(n, a + m), h]] : [[a, h]]).map(([a, h]) => [a, h, h - y[Math.min(n, Math.round(a))]]), antes = y.slice();
    y = antes.map((v, i) => { const k = nos.findIndex(q => q[0] >= i); if (k === 0) return v + nos[0][2] * S(i, nos[0][0] - 25, nos[0][0]); if (k < 0) return v + nos.at(-1)[2] * (1 - S(i, nos.at(-1)[0], nos.at(-1)[0] + 25)); const a = nos[k - 1], b = nos[k]; return Math.abs(a[1] - b[1]) < 1e-6 && b[0] - a[0] < 8 ? a[1] : v + entre(a[2], b[2], (i - a[0]) / Math.max(.01, b[0] - a[0])); });
  }
  const altura = (q) => { const i = Math.min(n - 1, Math.max(0, q | 0)); return entre(y[i], y[i + 1], Math.min(1, q - i)); }, cortes = [0, ...corta.map(c => c * 4), pts.length - 1], solta = piso === "terra", nome = o.nome ?? "caminho" + REGIOES.length;
  for (let c = 1; c < cortes.length; c++) { const de = cortes[c - 1], p = linha(pts.slice(de, cortes[c] + 1)); REGIOES.push({ nome, grupo: nome, sd: (x, z) => perto(p, x, z)[0] - larg, y: (x, z) => altura(l.a[de] + perto(p, x, z)[1]), caixa: caixaDe(p.pts, larg), piso, ordem: solta ? 6 : piso === "asfalto" ? 3 : 2, borda: solta ? "terra" : "guia", funde: solta ? 0 : 2.4, ...o }); }
  return { ...l, larg, piso, altura, nome };
}
// a rua que margeia o córrego e a que vem do outro lado, pela ponte: é o encontro das duas, em frente à entrada do santuário
export const RIO = caminho([[-66, 116], [-52, 112], [-40, 108.9], [-28, 106.2], [-18, 103.4], [-8, 101.4], [-1.4, 99.4], [3.2, 96.4], [7, 92.4], [9.6, 88]], 2.5, { nome: "rio", piso: "asfalto", cais: true });
const noRio = (p) => RIO.altura(perto(RIO, ...p)[1]), CABECA = [-20.62, -21.45]; // as duas cabeceiras da ponte
export const RUA_SUL = caminho([[16.5, 137.6], [12.4, 131.6], [8.4, 126.4], [5.2, 120.6], [3.6, 115], [2.4, 112.4]], 2.4, { nome: "sul", piso: "asfalto", cais: true, fixos: [[[2.6, 112.8], CABECA[1], .8]] });
const PONTE_L = linha([[2.9, 113.4], [-2.5, 103.6]]), naPonte = (s) => entre(CABECA[1], CABECA[0], S(s, 0, PONTE_L.total)) + .22 * Math.sin(Math.min(1, s / PONTE_L.total) * Math.PI);
REGIOES.push({ nome: "ponte", sd: (x, z) => { const [d, s] = perto(PONTE_L, x, z), [a, b, , dx, dz] = em(PONTE_L, s), v = (x - a) * dx + (z - b) * dz; return Math.max(d - 2.1, s <= .001 ? -v : s >= PONTE_L.total - .001 ? v : -Math.min(s, PONTE_L.total - s)); }, y: (x, z) => naPonte(perto(PONTE_L, x, z)[1]), caixa: caixaDe(PONTE_L.pts, 2.1), piso: "concreto", ordem: 1, borda: "ponte" });
export const ponte = { l: PONTE_L, meia: 2.1, altura: naPonte };
caminho([[-2.6, 104.4], [-4.2, 101.6]], 2.4, { nome: "cabeca", piso: "asfalto", cais: true, fixos: [[[-2.6, 104.4], CABECA[0]], [[-4.2, 101.6], noRio([-4.2, 101.6])]] });
// por onde os carros sobem da rua do córrego até o estacionamento, com a saída para as casas
export const RAMPA = caminho([[-19, 103.4], [-21.2, 97], [-24.1, 90], [-27.2, 83.5], [-29.8, 77], [-30.8, 70.5], [-28.4, 64.5], [-24.2, 59], [-21.6, 53], [-21.4, 47.4], [-25.2, 40.4], [-31.2, 31.5], [-35.6, 22.5], [-38.8, 11], [-40.4, -2], [-41.9, -18], [-44.4, -33], [-46.4, -44.3]], 1.85, { nome: "rampa", piso: "asfalto", folga: 6, fixos: [[[-19, 103.4], noRio([-19, 103.4])], [[-21.6, 53], -13.5, 1], [[-46.4, -44.3], .75]] });
const CASAS_ = caminho([[-28.6, 65], [-34, 67], [-40, 69.4]], 1.5, { nome: "casas", piso: "concreto", fixos: [[[-28.6, 65], RAMPA.altura(perto(RAMPA, -28.6, 65)[1])]] });
// a pé: da escada da rua, sob as árvores, até a escadaria de pedra; e a ligação com a rua dos carros
export const BOSQUE = caminho([[-10.3, 87.9], [-10.6, 82], [-12, 74], [-13.4, 66], [-14.4, 58], [-15.2, 51.2]], 1.5, { nome: "bosque", piso: "pedrisco", borda: "guia", funde: 1, fixos: [[[-10.3, 87.6], -17.3, .8], [[-15.2, 51.4], -13.2, .8]] });
caminho([[-21.6, 53.2], [-18.4, 53.2], [-15, 52.6]], 1.5, { nome: "ligacao", piso: "concreto", fixos: [[[-21.6, 53.2], -13.52], [[-15, 52.6], -13.24]] });
export const VIA = caminho([[-46.5, -44.5], [-42, -46.6], [-37, -49.3], [-30, -48.8], [-22, -44.5], [-14, -39], [-8.6, -35.4], [-4.6, -34], [-3.4, -35.4], [-5.2, -37.8], [-9.8, -43], [-18, -57], [-27, -77], [-29.6, -82], [-27.6, -84.8], [-24.4, -83.8], [-20, -80], [-13, -72.6], [-7, -70.6], [-3.6, -72.4], [-5.4, -77], [-14, -88.5], [-24, -101], [-37, -113.5], [-45, -119.4], [-46.6, -121.6], [-43.6, -122.8], [-38, -122.3], [-25, -118], [-12, -114], [-6, -113.6], [-3.6, -115.6], [-7, -120], [-20, -126.8], [-36, -133], [-46.5, -142], [-54, -154], [-57.5, -172], [-58, -200], [-57.5, -225], [-55.8, -237], [-53, -239.6], [-50.2, -236], [-48, -228], [-42.5, -205], [-36.5, -183], [-31, -174], [-20, -169.8], [-9, -170.8], [-3, -175]], 1.75,
  { nome: "via", piso: "asfalto", corta: [8, 14, 19, 25, 31, 41], fixos: [[[-46.5, -44.5], .75], [[-38, -48.8], 2.2], [[-30, -48.8], 3.75], [[-22, -44.5], 5.45], [[-14, -39], 7.2], [[-4.2, -34.6], NOS[0], 1.6], [[-3.8, -72.4], NOS[1], 4.5], [[-3.8, -115.6], NOS[2], 4.5], [[-3, -175], 61.75, 2]], calmos: [[-28.6, -83.6], [-46, -121.4], [-53, -239.6]] });
export const TRILHAS = [
  [[[1.6, -117], [4.5, -121], [8, -128.5], [12, -135.5], [15, -141.5], [20, -148.5], [25, -156], [29, -163.5], [34, -169.5], [40, -175.5], [43, -186], [47, -194], [49.5, -202.5], [54, -210], [60, -219], [66, -228], [75, -236], [90, -245]], .95, { fixos: [[[1.6, -117], NOS[2]]] }], // a principal
  [[[14.5, -141], [15, -152], [17, -162], [21, -171], [27, -180], [34, -187], [42, -195], [49, -202]], .95, { folga: 14 }], [[[40, -175.5], [47, -177.5], [54, -180], [59, -184], [62, -191], [65, -198.5], [71, -206], [79, -212.5], [90, -220]], .95],
  [[[33, -211], [41, -219.5], [48, -227], [57, -237], [66, -246]], .95],
  [[[-.2, -177], [.2, -190], [.5, -200], [1.4, -208.5]], 1.7, { piso: "laje", fixos: [[[-.2, -177], 61.87], [[1.4, -208.5], 66]] }], // do fim da escadaria ao pagode
  [[[3.2, -200.5], [7.6, -205.2], [12.4, -209.4], [17, -212.4], [21.6, -214]], 1.15, { piso: "laje", fixos: [[[3.2, -200.5], 65.05], [[21.6, -214], 63.3, 1]] }], // desce aos banheiros
  [[[2.6, -207], [5.4, -211.4], [9, -217], [12.4, -222], [15.4, -227], [18.4, -230.4], [21.4, -232.4], [26, -236.5], [30, -242], [34, -250], [38, -258]], .95, { piso: "concreto", fixos: [[[2.6, -207], 65.95], [[20, -231.4], 69.6, 1]] }], // sobe ao mirante e segue pelo morro
  [[[15.2, -227.2], [9, -227.9], [-19, -227.9], [-27, -227]], .8], // entre os dois muros
  [[[12.6, -237], [13.8, -241.5], [12.4, -246.4], [7.6, -247.2]], .8, { fixos: [[[12.6, -237], 74.5]] }]].map(a => caminho(...a)); // até a estátua

// ---------- largos ----------
const cruza = (i, w, z0, z1) => largo([[-w[0], z0], [w[1], z0], [w[1], z1], [-w[0], z1]], { nome: "patamar" + i, y: NOS[i], piso: "laje", ordem: 1, mole: [-1.5, 1] });
cruza(0, [5, 2.6], -38.1, -31.4); cruza(1, [6.6, 4.3], -76.1, -68); cruza(2, [6.4, 2.9], -118, -113.4);
// onde a rua se abre em leque diante da escadaria
for (const [i, p] of [[[-4.6, -31.2], [-4.6, -38.4], [-6, -38], [-7.4, -36.6], [-8, -33.9], [-5.6, -31.6]], [[-6.2, -67.8], [-6.2, -76.6], [-7.6, -75.8], [-9.4, -73], [-9, -69]], [[-6, -112.4], [-6, -119], [-8, -117.8], [-9.5, -115.8], [-9, -112.4]]].entries()) largo(p, { nome: "leque" + i, grupo: "via", y: NOS[i], piso: "asfalto", ordem: 3, mole: [-1.5, 1] });
largo([[1.9, -177.8], [-5, -177.8], [-7.6, -174.4], [-9.4, -172.4], [-9, -169], [-4.4, -169.6], [1.9, -172.6]], { nome: "alto", grupo: "via", y: 61.87, piso: "asfalto", ordem: 3, mole: [-1.5, 1] });
const PATIO = largo([[-4.6, -9], [-10.6, -13.2], [-20.6, -25.2], [-29.6, -36.7], [-37.6, -45.6], [-41.5, -53], sant(7, -76), sant(7, -89), sant(-3.5, -90), sant(-5.6, -88), sant(-5.6, -80), sant(-7, -72), sant(-4, -62), [-42, -40], [-38.5, -28], [-37.5, -22], [-33.5, -12], [-27.6, -5], [-24, -1.2], [-17.5, -.9], [-10, 1], [-3.4, -1.6], [2, -6.6], [2, -9.2]], { nome: "patio", piso: "brita", ordem: 5, pinos: [[[-21, -1.6], 0, 5]], placas: [[-6.4, 2.4, -14, -6.2, .46, 6]] });
const TERRACO = largo([[-26.2, 22.2], [-22.9, 22.2], [-22.4, 22.6], [-19.5, 22.9], [-19.2, 22.2], [-17.2, 22.2], [-17, 9.2], [-26.4, 9.2]], { nome: "terraco", piso: "pedrisco", ordem: 5, y: -5.1 });
const FRENTE = largo([[-16.6, 101.6], [-15.4, 96.6], [-13.2, 94.1], [-7.6, 94.1], [-3, 94.6], [1, 94.6], [2.4, 97], [-6, 101]], { nome: "frente", piso: "brita", ordem: 5, y: (x, z) => { const [d, q] = perto(RIO, x, z), k = Math.max(0, d - 2.5); return entre(RIO.altura(q), -20.1, k / Math.max(.01, k + Math.max(0, z - 94.9))); } });
const PAGODE_ = { x: -10.27, z: -216.14 };
const REDONDO = largo([[-3.6, -188], [-3.6, -183.6], [-5.4, -180.2], [-9.4, -177.2], [-14, -176], [-19, -177.2], [-22.6, -180.6], [-24, -185.6], [-23.4, -190.8], [-16, -192], [-12.4, -192.5], [-9, -192.8], [-5.8, -192.6], [-4.4, -192.4]], { nome: "redondo", piso: "saibro", ordem: 5, y: 63.88 });
const LARGO = largo([[-23.4, -195.3], [-9.2, -196.6], [3.6, -198.4], [7, -206], [7.6, -222.4], [-21, -223], [-27, -221], [-25.6, -205]], { nome: "praca", piso: "lajota", ordem: 5, pinos: [[[-9.2, -196.8], 65.6, 6], [[PAGODE_.x, PAGODE_.z], 66.4, 8]] });
// o leito do córrego: a água corre sempre para baixo, no fundo medido
export const CORREGO = (() => { const l = linha(curva([[-18, 165], [-13.6, 148], [-11.6, 135], [-8.8, 122], [-3.6, 113.6], [4.4, 106], [12.4, 98.6], [22, 91], [32.5, 83.5], [43, 71.5], [57.5, 47]])), n = Math.ceil(l.total), y = Array.from({ length: n + 1 }, (_, i) => { const [x, z, , dx, dz] = em(l, i); return Math.min(...[-2, -1, 0, 1, 2].map(o => bruto(x - dz * o, z + dx * o))) + .35; }); for (let i = 1; i <= n; i++) y[i] = Math.min(y[i], y[i - 1]); return { ...l, altura: (s) => { const i = Math.min(n - 1, s | 0); return entre(y[i], y[i + 1], Math.min(1, s - i)); } }; })();
// por onde vem quem chega a pé: do outro lado do córrego até o portão de pedra
export const CHEGADA = linha([[13.2, 133], [8.4, 126.4], [5.2, 120.6], [2.9, 113.4], [-2.4, 104], [-6.4, 99.4], [-10.8, 95.4]]);
export const PORTAO = [-21.7, 14.8, .02]; // o torii vermelho, no meio do terraço
export const POLIGONOS = { largo: LARGO, patio: PATIO, terraco: TERRACO, frente: FRENTE, redondo: REDONDO };
export const MIRANTE = { x0: -19.5, x1: 13, z0: -238, z1: -231.6, y: 74.5 }, PAGODE = { ...PAGODE_, lado: 7.3 }, SALAO = { x: sant(2.4, -97)[0], z: sant(2.4, -97)[1], giro: GIRO };

// ---------- santuários pequenos: o do pé da escadaria e o que fica entre o primeiro e o segundo patamar ----------
export const NICHO = { x: -4.7, z: -12.4, y: .46 }, NICHO_ALTO = { x: -6.1, z: -52.6, y: GRANDE.y0 + GRANDE.e * 97 };
largo([[-6.5, -14], [-2.7, -14], [-2.7, -8.4], [-6.5, -8.4]], { nome: "nicho", piso: "laje", ordem: 2, y: NICHO.y, mole: [-1, .9] });
{ const s = GRANDE.onde[96] + .1, z = -9 - s; NICHO_ALTO.z = z - 1.9; largo([[-8.6, z - 4.3], [-1.75, z - 4.3], [-1.75, z + .5], [-8.6, z + .5]], { nome: "nichoAlto", piso: "laje", ordem: 2, y: NICHO_ALTO.y, mole: [-1, .8] }); }

// ---------- os lotes perto do caminho: o piso da casa e a entrada nascem da rua, então nenhuma fica enterrada nem solta ----------
// [modelo, x, z, giro da frente, rua de onde se entra (ou null), quanto o piso sobe da rua, cor da parede, cor do telhado]
const FRENTES = { moderna: [8.6, 7.4], telha: [11, 8], chapa: [7.4, 6.2], galpao: [13, 7], predio: [28, 9.6] };
export const LOTES = [
  ["galpao", -29.9, 49.6, 1.57, RAMPA, .06, 0xdfe5dc, 0x5fa58f], ["chapa", -34.9, 39.9, 2.16, RAMPA, -.55, 0xe8d9bd, 0xb4614e], ["telha", -41.6, 31.2, -1.1, null, 0, 0xf0e8d8, 0xffffff],
  ["moderna", -46.4, 101.4, .25, RIO, .35, 0xf2ead8, 0xffffff], ["predio", -35.4, 131.6, 1.51, null, 0, 0xc9cbc9, 0xffffff], ["chapa", -56.6, 122.4, 3.39, RIO, .15, 0xcfd8d6, 0x7f9bb0],
  ["chapa", 10.7, 113.6, -1.33, RUA_SUL, .12, 0xe6e2d4, 0x4e93bd], ["moderna", 17.6, 123, -.93, RUA_SUL, .15, 0xd8c8b0, 0xffffff], ["telha", 1.6, 131.6, 2.21, RUA_SUL, .1, 0xf0ead9, 0xffffff],
  ["moderna", -50, 69.6, 1.5, "casas", .1, 0xe4e6e2, 0xd8c8bc], ["telha", -41.2, 78.4, 2.74, "casas", 0, 0xe9dcc4, 0xa88f88],
  ["moderna", -48, 25.6, 1.57, null, 0, 0xe9e2d4, 0x8f98a4], ["telha", -51, 11.6, 1.57, null, 0, 0xf2e6d8, 0xb98f8a], ["galpao", -51.6, 50.4, .2, null, 0, 0xdadfd6, 0xb8b5a6], ["moderna", -61.6, 91.6, .5, null, 0, 0xe6ddcf, 0xffffff], ["moderna", -62, 29, 1.2, null, 0, 0xefe2d6, 0xcfb7ac], ["telha", -69, 60, .5, null, 0, 0xece6d8, 0xffffff],
  ["galpao", 19, 69, -.8, null, 0, 0xd9ded9, 0xb7c0b8], ["moderna", 26, 57.8, -1.57, null, 0, 0xdcd7ca, 0x8a94a4], ["moderna", 30, 103.4, -1.2, null, 0, 0xe8e4d8, 0xffffff],
].map(([modelo, x, z, g, rua, sobe, cor, telhado]) => {
  const [w, d] = FRENTES[modelo], n = [Math.sin(g), Math.cos(g)], t = [n[1], -n[0]], f = [x + n[0] * d / 2, z + n[1] * d / 2]; let y;
  if (rua) { const r = rua === "casas" ? CASAS_ : rua, em_ = (a) => { const p = [f[0] + t[0] * a, f[1] + t[1] * a], [q, s] = perto(r, ...p), [u, v] = em(r, s), k = Math.max(0, (q - r.larg + .8) / q); return [[p[0] + (u - p[0]) * k, p[1] + (v - p[1]) * k], r.altura(s), Math.max(.5, q - r.larg)]; }, M = em_(0); y = M[1] + sobe; const L_ = w * .44, A = em_(-L_), C = em_(L_), dentro_ = (a) => [f[0] + t[0] * a - n[0] * .3, f[1] + t[1] * a - n[1] * .3];
    largo([dentro_(-L_), dentro_(L_), C[0], M[0], A[0]], { nome: "acesso", piso: "concreto", ordem: 4, funde: 1, borda: "guia", mole: [-.8, 1], y: (px, pz) => { const o = (px - f[0]) * n[0] + (pz - f[1]) * n[1], [q, s] = perto(r, px, pz), k = Math.max(0, o - .6), j = Math.max(0, q - r.larg); return entre(y, r.altura(s), k + j > .01 ? k / (k + j) : 0); } }); }
  else { let s = 0; for (const a of [-.35, 0, .35]) for (const b of [-.35, 0, .35]) s += bruto(x + t[0] * a * w + n[0] * b * d, z + t[1] * a * w + n[1] * b * d); y = s / 9; }
  const quintal = x > -66 && z > -20 && modelo !== "predio"; PLANOS.push(quintal ? [x, z, g, w / 2 + .4, d / 2 + .3, y - .04, .6] : [x, z, g, w / 2 + 1, d / 2 + 1, y - .04, 1.6]); if (quintal && x > -66 && z > -20 && modelo !== "predio") { const u = w / 2 + 1.5, a = d / 2 + 1.1, b = -d / 2 - 1.3; largo([[-u, a], [u, a], [u, b], [-u, b]].map(([i, j]) => [x + t[0] * i + n[0] * j, z + t[1] * i + n[1] * j]), { nome: "quintal", grupo: "lote" + x, piso: "brita", ordem: 6, borda: "guia", arrimo: true, y: y - .02, mole: [-.5, 1] }); } // o quintal, com muro onde o terreno cai
  return { modelo, x, z, g, w, d, y, cor, telhado };
});
largo([[-46.4, 66.4], [-38, 67.6], [-35.6, 73.4], [-45.9, 74.4]], { nome: "acesso", piso: "concreto", ordem: 4, y: CASAS_.altura(12) + .04, mole: [-1, 1] });
// o estacionamento do prédio e os dois anexos do pátio, no mesmo plano
largo([[-28.4, 108], [-14.4, 105.6], [-14.2, 111], [-17.6, 119], [-18.6, 134], [-28.8, 134]], { nome: "vagas", piso: "asfalto", ordem: 5, pinos: [[[-28.6, 125], LOTES[4].y + .02, 8]] });
largo([[-15.6, 105.4], [-9.6, 107.4], [-8.4, 110.6], [-10.6, 112.6], [-15, 112]], { nome: "quiosque", piso: "brita", ordem: 6, arrimo: true, y: (x, z) => RIO.altura(perto(RIO, x, z)[1]) });
export const ANEXOS = [["sanitarios", -34.0, -16.35, 1.87, 5.6, 2.8], ["galpao-branco", -35.95, -21.6, 1.87, 4.4, 3.4]].map(([nome, x, z, g, w, d]) => { PLANOS.push([x, z, g, w / 2 + .5, d / 2 + .5, .08, 1.2]); return { nome, x, z, g, w, d, y: .06 }; });

// ---------- tudo junto ----------
export const PISO = assentar({ base, regioes: REGIOES, x0: -72, x1: 96, z0: -268, z1: 140 });
// a altura do chão, sem os degraus; folga: a distância até a beira do piso, negativa em cima dele
export const folga = PISO.dist, medido = (x, z) => folga(x, z) < 0 ? PISO.piso(x, z) : PISO.terra(x, z);
const naEscada = (x, z) => { for (const e of ESCADAS) { const [d, s] = perto(e.l, x, z); if (d <= e.meia && s > .02 && s < e.l.total - .02) return e.altura(s); } return null; }, noDeque = (x, z, r = 0) => x > MIRANTE.x0 + r && x < MIRANTE.x1 - r && z > MIRANTE.z0 + r && z < MIRANTE.z1 - r;
export function chao(x, z) { if (noDeque(x, z)) return MIRANTE.y; const d = folga(x, z); if (d < .2) { const e = naEscada(x, z); if (e != null) return e; } return d < 0 ? PISO.piso(x, z) : PISO.terra(x, z); }

// ---------- por onde se anda ----------
export function livre(x, z, r = .25) { if (noDeque(x, z, r)) return true; return folga(x, z) < -r && !(Math.max(Math.abs(x - PAGODE.x), Math.abs(z - PAGODE.z)) < PAGODE.lado + r); }
// o corrimão se abre onde uma rua, uma trilha ou um largo encosta na escada
export function temCorrimao(e, s, lado) { if (e === ENTRADA || e === PRIMEIRA || e === DO_PORTAO || s < 0 || s > e.fim) return false; const [x, z, , dx, dz] = em(e.l, s); return ![.5, 1].some(o => folga(x - dz * lado * (e.meia + o), z + dx * lado * (e.meia + o)) < -.05); }

// ---------- a malha do terreno: fina onde encosta no piso, larga longe dele, em quadras que a câmera pode descartar ----------
export function desenhar(cena, material, longe) {
  const foto = (x, z) => [(x - BAIRRO.x0) / 464, 1 - (z - BAIRRO.z0) / 544], quadra = PISO.terreno((g) => { const o = new THREE.Mesh(g, material); o.receiveShadow = true; g.computeBoundingSphere(); cena.add(o); }, foto, (x, z) => { let d = 1e9; for (const [a, b] of [[8, 0], [-8, 0], [0, 8], [0, -8], [0, 0], [16, 16], [-16, 16], [16, -16], [-16, -16]]) d = Math.min(d, folga(x + a, z + b)); return d < 6 ? 1 : x > -90 && x < 70 && z < 160 ? 2 : 4; });
  for (let z = -332; z < 212; z += 32) for (let x = -232; x < 232; x += 32) quadra(x, z);
  for (let z = -716; z < 1840; z += 128) for (let x = -1000; x < 1000; x += 128) if (x < -232 || x + 128 > 232 || z < -332 || z + 128 > 212) quadraDeFora(x, z);
  function quadraDeFora(x0, z0) { // só o que está fora do bairro
    const p = 16, n = 8, pos = [], ix = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = x0 + i * p, z = z0 + j * p; pos.push(x, alem(x, z) - (beira(BAIRRO, x, z) > 0 ? 6 : 0), z); }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * (n + 1) + i; ix.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); const o = new THREE.Mesh(g, longe); cena.add(o);
  }
}
// fora da área medida, a cidade sobe devagar na direção do Fuji
export function alem(x, z) { const f = 1 - S(Math.max(-460 - x, x - 600, -600 - z), 0, 420); return z < 300 ? entre(-20, medido(x, z), f) : entre(LONGE.em(x, 300), -30 + (z - 300) * .035, S(z, 300, 420)); }

// o ponto da beira mais perto de (x, z), afastado o metros para fora do piso: é onde ficam lanternas, postes e placas
export function naBeira(x, z, o = .6) { let m = 1e9, p = null; for (const { l } of PISO.contornos) for (const a of l) { const d = (a.x - x) ** 2 + (a.z - z) ** 2; if (d < m) { m = d; p = a; } } return [p.x + p.nx * o, p.z + p.nz * o, Math.atan2(-p.nx, -p.nz)]; }

// os postes de luz: [x, z, altura da lâmpada, força]; quem cair no meio do piso vai para a beira
export const POSTES = [[-13.6, 104.9], [-31, 110.2], [-49, 115.4], [6.6, 117.2], [.8, 94.2], [-19.6, 95.6], [-26.2, 79.4], [-31.6, 62], [-24, 47.6], [-34.8, 30.6], [-42.8, 4], [-9.6, 1.6, 3.4, 16], [2.7, -52, 3.3, 14], [2.7, -92, 3.3, 14], [2.7, -134, 3.3, 14], [2.7, -158, 3.3, 14], [-2.8, -179.6, 3.6, 20], [2.8, -200.6, 3.8, 22], [-16, -200, 3.8, 20], [12.4, -236.8, 2.6, 8], [-17.8, -236.8, 2.6, 8], [23, -212.6, 3, 14]].map(([x, z, h = 4.2, f = 24]) => { const noMirante = z < -231 && z > -239; const [a, b] = !noMirante && PISO.dist(x, z) < .4 ? naBeira(x, z, .55) : [x, z]; return [a, b, h, f]; });
