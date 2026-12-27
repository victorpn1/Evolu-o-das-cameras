// Subir e descer escada, para quem joga e para as pessoas do jogo.
//
// Nada aqui conhece uma escada em particular: tudo é lido do chão do lugar, chao(x, z), que devolve a altura em degraus. Escada nova
// ou refeita (outro espelho, outro piso, mais lances, patamares) funciona sem ajuste, desde que o chão dela suba em degraus.
const { abs, min, max, hypot, atan2, acos, cos, sin, round, sign, PI } = Math;
const liso = (v) => { v = min(1, max(0, v)); return v * v * (3 - 2 * v); }, entre = (a, b, u) => a + (b - a) * u;

// ---------- quem joga ----------
// A altura do olho segue a média do chão em volta, na direção do passo: os degraus viram uma rampa que começa e acaba devagar.
// Uma mola curta tira o que sobra. Muro e beirada (mais alto que um degrau) não entram na média.
const VOLTA = .5, PASSINHO = VOLTA / 8, MURO = .32, MOLA = 20;
const PESO = Array.from({ length: 8 }, (_, i) => .5 + .5 * cos((i + 1) / 9 * PI));
export function criarPiso() {
  let de = null, x0 = 0, z0 = 0, dx = 0, dz = 1, y = 0, v = 0;
  // de: a câmera ou o lugar; quando ele muda, ou quando se é levado para longe, a altura vale na hora
  return (quem, chao, x, z, dt) => {
    const andou = hypot(x - x0, z - z0), novo = de !== quem || andou > 1.2; if (!novo && andou > 1e-4) { dx = (x - x0) / andou; dz = (z - z0) / andou; } de = quem; x0 = x; z0 = z;
    const aqui = chao(x, z); let soma = aqui, peso = 1;
    for (const s of [-1, 1]) { let antes = aqui; for (let i = 0; i < 8; i++) { const k = s * (i + 1) * PASSINHO, h = chao(x + dx * k, z + dz * k); if (!(abs(h - antes) < MURO)) { for (let j = i; j < 8; j++) { soma += antes * PESO[j]; peso += PESO[j]; } break; } antes = h; soma += h * PESO[i]; peso += PESO[i]; } }
    const alvo = soma / peso; if (novo || abs(alvo - y) > 1.2) { v = 0; return y = alvo; }
    const e = Math.exp(-MOLA * dt), f = y - alvo, g = (v + MOLA * f) * dt; v = (v - MOLA * g) * e; return y = alvo + (f + g) * e; // mola sem balanço, igual em qualquer taxa de quadros
  };
}

// ---------- as pessoas ----------
const ALCANCE = 1.2, FINO = .05, DEGRAU = .07, PISO_MAX = .5; // m: até onde se lê o chão, de quanto em quanto, o menor espelho e o piso mais fundo que ainda é escada
const _h = new Float64Array(2 * ALCANCE / FINO + 1.5 | 0), N = _h.length, MEIO = (N - 1) / 2;
// O chão no rumo (sx, cz) a partir de (x, z). Devolve null se for plano; senão { y: altura sem salto, w: 0 a 1, quanto a pessoa está numa escada, ... }
export function lerDegraus(chao, x, z, sx, cz) {
  const h = (s) => chao(x + sx * s, z + cz * s), h0 = h(0), a = h(-.45), b = h(.45), c = h(-.95), d = h(.95);
  if (max(h0, a, b, c, d) - min(h0, a, b, c, d) < .06) return null;
  for (let i = 0; i < N; i++) _h[i] = h((i - MEIO) * FINO);
  let y = 0; for (let i = -4; i <= 4; i++) y += abs(_h[MEIO + i] - h0) < MURO ? _h[MEIO + i] / 9 : h0 / 9;
  const R = []; // os espelhos: onde o chão salta
  for (let i = 1; i < N; i++) if (abs(_h[i] - _h[i - 1]) > DEGRAU && abs(_h[i] - _h[i - 1]) < MURO) { let p = (i - 1 - MEIO) * FINO, q = p + FINO; const de = _h[i - 1], ate = _h[i]; for (let k = 0; k < 6; k++) { const m = (p + q) / 2, hm = h(m); if (abs(hm - de) < abs(hm - ate)) p = m; else q = m; } R.push([(p + q) / 2, de, ate]); }
  if (R.length < 2) return { y, w: 0 };
  let k = 0; for (let i = 1; i < R.length; i++) if (abs(R[i][0]) < abs(R[k][0])) k = i;
  const lance = (i) => i > 0 && i < R.length && R[i][0] - R[i - 1][0] < PISO_MAX && sign(R[i][2] - R[i][1]) === sign(R[i - 1][2] - R[i - 1][1]);
  let p = k, q = k; while (lance(p)) p--; while (lance(q + 1)) q++; if (p === q) return { y, w: 0 };
  const T = (R[q][0] - R[p][0]) / (q - p), alto = R[k][2] - R[k][1], sobe = sign(alto), r = round(abs(alto) * 1e4) / 1e4;
  // os lugares de pisar: o meio de cada degrau e, no plano, a mesma passada para trás e para a frente. n: a conta que diz qual pé pisa ali
  const L = [], n0 = round(R[p][1] / r); for (let i = -3; i < 0; i++) L.push([R[p][0] + (i + .5) * T, R[p][1], n0 + sobe * (i + 1)]);
  for (let i = p; i < q; i++) L.push([(R[i][0] + R[i + 1][0]) / 2, R[i][2], n0 + sobe * (i - p + 1)]);
  for (let i = 0; i < 3; i++) L.push([R[q][0] + (i + .5) * T, R[q][2], n0 + sobe * (q - p + 1 + i)]);
  return { y, w: 1 - liso((abs(R[k][0]) - .6 * T) / (.9 * T)), h0, L, T, r, sobe };
}

const rampa = (L, s) => { let i = 1; while (i < L.length - 1 && L[i][0] < s) i++; const [a, b] = [L[i - 1], L[i]]; return entre(a[1], b[1], min(1, max(0, (s - a[0]) / (b[0] - a[0])))); };
// Um pé apoiado no degrau enquanto o outro passa do degrau de trás para o da frente. Só depende de onde a pessoa está, e por isso a foto
// pode redesenhar qualquer instante. Devolve { y: altura do corpo, d, e: [frente, altura] do pé direito e do esquerdo, em metros a partir do corpo }
export function pisar(g, anda = 1) {
  const { L, T, r, sobe, h0 } = g; let k = 1; for (let i = 2; i < L.length - 1; i++) if (abs(L[i][0]) < abs(L[k][0])) k = i;
  const [a, b, c] = [L[k - 1], L[k], L[k + 1]], u = min(1, max(0, (.5 - b[0] / T - .1) / .8));
  // subindo, o pé levanta antes de avançar; descendo, avança antes de baixar: assim o bico não entra no degrau
  const vai = liso(sobe > 0 ? (u - .15) / .85 : u / .85), alto = liso(sobe > 0 ? u / .6 : (u - .4) / .6);
  const y = entre(h0, (rampa(L, -.15) + rampa(L, 0) + rampa(L, .15)) / 3 - r * .32, anda), pe = (s, h) => [s * anda, entre(h0, h, anda) - y];
  const apoio = pe(b[0], b[1]), solto = pe(entre(a[0], c[0], vai), entre(a[1], c[1], alto) + .055 * sin(u * PI)), par = abs(b[2]) % 2 === 0;
  return { y, d: par ? apoio : solto, e: par ? solto : apoio };
}

// Quanto o quadril e o joelho dobram para o pé chegar a (frente, altura), medidos no tamanho do corpo. Negativo no quadril: coxa para a frente.
// quad, joelho, tornozelo: as alturas das juntas com a perna reta
export function dobrar([frente, altura], quad, joelho, tornozelo) {
  const coxa = quad - joelho, canela = joelho - tornozelo, cai = quad - tornozelo - altura, D = min((coxa + canela) * .998, max(abs(coxa - canela) + .12, hypot(frente, cai)));
  const J = PI - acos((coxa * coxa + canela * canela - D * D) / (2 * coxa * canela));
  return [atan2(-frente, max(.05, cai)) - acos((coxa * coxa + D * D - canela * canela) / (2 * coxa * D)), J];
}

// ---------- o ritmo ----------
// Na escada anda-se mais devagar: um degrau por passo. Devolve null se a linha é plana, ou { total, em(t) }: t metros "de tempo" viram metros de caminho.
export const NA_ESCADA = .62; // m/s na horizontal, uns dois degraus por segundo
export function compasso(chao, em, comp, vel) {
  const lento = max(1, vel / NA_ESCADA), n = Math.ceil(comp / .1); if (lento === 1) return null; const passo = comp / n, C = new Float64Array(n + 1); let tem = false;
  for (let i = 0; i < n; i++) { const [x, z, sx, cz] = em((i + .5) * passo), w = lerDegraus(chao, x, z, sx, cz)?.w || 0; tem ||= w > 0; C[i + 1] = C[i] + passo * entre(1, lento, w); }
  return tem ? { total: C[n], em(t) { let a = 0, b = n; while (b - a > 1) { const m = (a + b) >> 1; if (C[m] <= t) a = m; else b = m; } return min(comp, (a + max(0, t - C[a]) / (C[a + 1] - C[a])) * passo); } } : null;
}
