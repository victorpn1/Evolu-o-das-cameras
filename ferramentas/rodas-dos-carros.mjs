// Solta as rodas dos carros prontos (jogo/modelos/rua) para que elas girem: marca de que roda é cada vértice (atributo _RODA,
// 0 = lataria, 1 a 4 = rodas), deixa redondas as que vieram ovais, põe um fundo escuro na caixa de roda e grava no nó o centro e
// o raio de cada uma. A malha continua uma só; quem gira é jogo/rodas.js. Rode depois de objetos-da-rua.mjs, uma vez por arquivo.
// Uso, de uma pasta com os pacotes instalados (npm i @gltf-transform/core @gltf-transform/functions @gltf-transform/extensions meshoptimizer sharp):
//   node rodas-dos-carros.mjs <pasta dos .glb> <pasta de saída> [nome ...]
import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module"; import { pathToFileURL } from "node:url";
const pedir = createRequire(path.join(process.cwd(), "x.js")), traz = (n) => import(pathToFileURL(pedir.resolve(n)).href);
const { NodeIO } = await traz("@gltf-transform/core"), { ALL_EXTENSIONS } = await traz("@gltf-transform/extensions");
const { dequantize, transformMesh, meshopt, prune } = await traz("@gltf-transform/functions");
const { MeshoptEncoder, MeshoptDecoder } = await traz("meshoptimizer"), sharp = (await traz("sharp")).default;
const [ENTRADA, SAIDA, ...SO] = process.argv.slice(2);

// altura e comprimento da roda no modelo, em metros (os originais foram esticados para a medida real do carro, e a roda foi junto)
const RODAS = {
  "taxi": [.66, .74], "kei-caminhao": [.5, .5], "kei-van": [.535, .625], "hibrido": [.61, .78], "seda-preto": [.69, .71], "perua": [.67, .655], "hatch": [.56, .6], "viatura": [.655, .71],
  "gt-asa": [.695, .69], "gt-90": [.69, .73], "farol-escamoteavel": [.675, .67], "rali": [.67, .69], "drift": [.66, .69], "cupe-70": [.61, .65],
};
const CENTRO = { "kei-caminhao": [.86], "drift": [1.31] }; // onde o ajuste automático erra: [eixo da frente, de trás]
const COPIA = { "gt-asa": "tras", "farol-escamoteavel": "frente", "drift": "frente" }; // eixo que sai lascado do corte: as rodas dele viram cópias das do outro
const ESTERCADO = "drift"; // o original veio com as rodas da frente viradas: ocupam mais espaço
const SEM_FUNDO = ["kei-caminhao"]; // sem caixa de roda: por baixo do caminhãozinho se vê o chassi
const FAIXAS = 16; // anéis de cor média, do cubo ao pneu: é o que se vê da roda em velocidade
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.encoder": MeshoptEncoder, "meshopt.decoder": MeshoptDecoder });
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready]); fs.mkdirSync(SAIDA, { recursive: true });
const linear = (v) => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;

for (const [nome, [alt, comp]] of Object.entries(RODAS)) {
  if (SO.length && !SO.includes(nome)) continue;
  const d = await io.read(path.join(ENTRADA, nome + ".glb")); await d.transform(dequantize());
  const no = d.getRoot().listNodes().find(n => n.getMesh()), malha = no.getMesh(), prim = malha.listPrimitives()[0];
  if (prim.getAttribute("_RODA")) { console.log(nome, "já tem as rodas soltas"); continue; }
  transformMesh(malha, no.getWorldMatrix()); no.setMatrix([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const P = prim.getAttribute("POSITION").getArray(), N = prim.getAttribute("NORMAL").getArray(), U = prim.getAttribute("TEXCOORD_0").getArray(), I = prim.getIndices().getArray(), nv = P.length / 3, nt = I.length / 3;
  const ry = alt / 2, rz = comp / 2;

  // pedaços soltos da malha: quase todos os modelos já trazem alguma roda separada
  const chave = new Map(), sol = new Int32Array(nv), pai = []; for (let i = 0; i < nv; i++) { const k = [0, 1, 2].map(c => Math.round(P[i * 3 + c] / .0015)).join(); if (!chave.has(k)) { chave.set(k, pai.length); pai.push(pai.length); } sol[i] = chave.get(k); }
  const raiz = (a) => { while (pai[a] !== a) a = pai[a] = pai[pai[a]]; return a; }; for (let t = 0; t < nt; t++) { const a = raiz(sol[I[t * 3]]); pai[raiz(sol[I[t * 3 + 1]])] = a; pai[raiz(sol[I[t * 3 + 2]])] = raiz(a); }
  const caixas = new Map(); for (let i = 0; i < nv; i++) { const r = raiz(sol[i]); let c = caixas.get(r); if (!c) caixas.set(r, c = [9, 9, 9, -9, -9, -9]); for (let k = 0; k < 3; k++) { c[k] = Math.min(c[k], P[i * 3 + k]); c[k + 3] = Math.max(c[k + 3], P[i * 3 + k]); } }

  // vértices de trabalho: o corte pelo contorno da roda acrescenta alguns
  const mat = prim.getMaterial(), { data, info } = await sharp(mat.getBaseColorTexture().getImage()).removeAlpha().raw().toBuffer({ resolveWithObject: true }), cor = (u, v) => { const o = (Math.min(info.height - 1, Math.max(0, v * info.height | 0)) * info.width + Math.min(info.width - 1, Math.max(0, u * info.width | 0))) * 3; return [linear(data[o]), linear(data[o + 1]), linear(data[o + 2])]; };
  const V = Array.from({ length: nv }, (_, i) => [...P.subarray(i * 3, i * 3 + 3), ...N.subarray(i * 3, i * 3 + 3), U[i * 2], U[i * 2 + 1]]); let T = Array.from({ length: nt }, (_, t) => [I[t * 3], I[t * 3 + 1], I[t * 3 + 2], 0]);
  const rodas = [], LADOS = 28;
  for (const sz of [1, -1]) {
    // apoio no chão: de onde até onde vai o pneu; depois o centro que põe mais vértices em cima da elipse. Os dois lados juntos: o carro é simétrico
    let x0 = 9, x1 = 0, soma = 0, n = 0; for (let i = 0; i < nv; i++) { const x = Math.abs(P[i * 3]), z = P[i * 3 + 2]; if (P[i * 3 + 1] < .035 && x > .35 && z * sz > .5) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); soma += z; n++; } }
    let cz = soma / n, melhor = -1; for (let c = soma / n - .08; c < soma / n + .08; c += .004) { let k = 0; for (let i = 0; i < nv; i++) if (Math.abs(P[i * 3]) > x0 - .03 && P[i * 3 + 1] < alt * .75) k += Math.max(0, 1 - Math.abs(Math.hypot((P[i * 3 + 1] - ry) / ry, (P[i * 3 + 2] - c) / rz) - 1) / .04); if (k > melhor) { melhor = k; cz = c; } }
    const inteira = [...caixas.values()].find(c => c[4] > alt * .9 && c[4] < alt * 1.1 && c[5] - c[2] < comp * 1.12 && Math.abs((c[2] + c[5]) / 2 - cz) < .1); if (inteira) cz = (inteira[2] + inteira[5]) / 2; // roda já solta: o centro é o dela
    cz = CENTRO[nome]?.[sz > 0 ? 0 : 1] ?? cz;
  for (const sx of [1, -1]) {
    const id = rodas.length + 1, solta = (r) => { const c = caixas.get(r); return c[5] - c[2] < comp * 1.12 && c[4] < alt * 1.1 && Math.min(c[0] * sx, c[3] * sx) > x0 - .12 && Math.abs((c[2] + c[5]) / 2 - cz) < .08; };
    const copia = nome === ESTERCADO && sz > 0, folga = copia ? 1.07 : 1.012, pintura = (c) => copia ? c[2] > c[1] * 1.5 : Math.max(...c) > .16 || Math.max(...c) - Math.min(...c) > .035;
    // o resto do pneu está colado na lataria: corta os triângulos pelo contorno da roda (um cilindro de 28 lados)
    const dist = (v) => Math.hypot((v[1] - ry) / ry, (v[2] - cz) / rz), planos = Array.from({ length: LADOS }, (_, k) => { const a = (k + .5) / LADOS * 2 * Math.PI; return (v) => folga - ((v[1] - ry) / ry * Math.cos(a) + (v[2] - cz) / rz * Math.sin(a)); }); planos.push(v => v[0] * sx - (x0 - .1), v => x1 + (copia ? .16 : .1) - v[0] * sx);
    let peca = 0; const novos = [];
    for (const t of T) {
      if (t[3]) { novos.push(t); continue; } if (t[0] < nv && t[1] < nv && t[2] < nv && solta(raiz(sol[t[0]]))) { t[3] = id; peca++; novos.push(t); continue; }
      const v = t.slice(0, 3).map(i => V[i]); if (planos.some(f => v.every(q => f(q) <= 0))) { novos.push(t); continue; }
      const m = [0, 1, 2, 3, 4, 5, 6, 7].map(k => (v[0][k] + v[1][k] + v[2][k]) / 3), c = cor(m[6], m[7]); if (dist(m) > .86 && pintura(c)) { novos.push(t); continue; } // pintura do para-lama, não pneu
      if (v.every(q => planos.every(f => f(q) > 0))) { t[3] = id; novos.push(t); continue; }
      let pol = t.slice(0, 3); const leque = (l, q) => { for (let i = 1; i + 1 < l.length; i++) novos.push([l[0], l[i], l[i + 1], q]); };
      for (const f of planos) { const den = [], fora = []; pol.forEach((i, k) => { const j = pol[(k + 1) % pol.length], a = f(V[i]), b = f(V[j]); (a > 0 ? den : fora).push(i); if ((a > 0) !== (b > 0)) { const w = a / (a - b); V.push(V[i].map((c, n) => c + (V[j][n] - c) * w)); den.push(V.length - 1); fora.push(V.length - 1); } }); if (fora.length > 2) leque(fora, 0); pol = den; if (pol.length < 3) break; }
      if (pol.length > 2) leque(pol, id);
    }
    // aparas do pneu que sobraram por fora do corte
    T = novos.filter(t => { if (t[3]) return true; const v = t.slice(0, 3).map(i => V[i]); if (v.some(q => q[0] * sx < x0 - .1 || dist(q) > (copia ? 1.4 : 1.12) || dist(q) < .9 || (q[1] > ry && !SEM_FUNDO.includes(nome)))) return true; return pintura(cor((v[0][6] + v[1][6] + v[2][6]) / 3, (v[0][7] + v[1][7] + v[2][7]) / 3)); });
    rodas.push({ sx, cz, x0, x1, peca, tri: T.filter(t => t[3] === id).length });
  } }
  for (const [k, de] of { frente: [[0, 2], [1, 3]], tras: [[2, 0], [3, 1]] }[COPIA[nome]] || []) { const dz = rodas[k].cz - rodas[de].cz; T = T.filter(t => t[3] !== k + 1); for (const t of T.filter(t => t[3] === de + 1)) T.push([...t.slice(0, 3).map(i => { V.push(V[i].map((c, n) => n === 2 ? c + dz : c)); return V.length - 1; }), k + 1]); }
  // raio: o da altura; a roda muito esticada fica no meio do caminho, para não abrir um vão grande no para-lama
  const r = rz / ry > 1.08 ? (ry + rz) / 2 : ry;

  // malha nova: vértices por (vértice, roda)
  const pos = [], nor = [], uv = [], quem = [], ix = [], mapa = new Map();
  for (const t of T) for (let k = 0; k < 3; k++) { const i = t[k], q = t[3], c = i * 5 + q; if (!mapa.has(c)) { mapa.set(c, quem.length); let [x, y, z, a, b, e, tu, tv] = V[i];
      if (q) { const { cz } = rodas[q - 1]; y *= r / ry; z = cz + (z - cz) * r / rz; b *= ry / r; e *= rz / r; const m = Math.hypot(a, b, e) || 1; a /= m; b /= m; e /= m; } pos.push(x, y, z); nor.push(a, b, e); uv.push(tu, tv); quem.push(q); } ix.push(mapa.get(c)); }

  // cor média por anel e o ponto mais escuro do pneu, que pinta o fundo da caixa de roda
  const aneis = Array.from({ length: FAIXAS }, () => [0, 0, 0, 0]); let escuro = [9, 0, 0];
  for (let t = 0; t < T.length; t++) { const q = T[t][3]; if (!q) continue; const v = [0, 1, 2].map(k => ix[t * 3 + k]), p = v.map(i => pos.slice(i * 3, i * 3 + 3)), ab = p[1].map((c, k) => c - p[0][k]), ac = p[2].map((c, k) => c - p[0][k]), nx = ab[1] * ac[2] - ab[2] * ac[1]; if (nx * rodas[q - 1].sx <= 0) continue; // só a face de fora; a área vista de lado é o peso
    for (let a = 0; a < 4; a++) for (let b = 0; a + b < 4; b++) { const w = [(a + .33) / 4, (b + .33) / 4]; w.push(1 - w[0] - w[1]); const m = (l, n, k) => w.reduce((s, x, j) => s + x * l[v[j] * n + k], 0), raio = Math.hypot(m(pos, 3, 1) - r, m(pos, 3, 2) - rodas[q - 1].cz) / r, c = cor(m(uv, 2, 0), m(uv, 2, 1)), an = aneis[Math.min(FAIXAS - 1, raio * FAIXAS | 0)]; for (let k = 0; k < 3; k++) an[k] += c[k] * nx * rodas[q - 1].sx; an[3] += nx * rodas[q - 1].sx; const br = c[0] + c[1] + c[2]; if (raio > .85 && br < escuro[0]) escuro = [br, m(uv, 2, 0), m(uv, 2, 1)]; } }
  for (let i = 1; i < FAIXAS; i++) if (!aneis[i][3]) aneis[i] = [...aneis[i - 1]]; if (!aneis[0][3]) aneis[0] = [...aneis.find(a => a[3])];

  // Atrás dos raios, um disco escuro que gira junto; em volta, a caixa de roda: um fundo e uma aba em arco, até a altura da saia do carro.
  const G = 14, R = Math.max(r, rz) * 1.1;
  for (const [k, { sx, cz, x0, x1 }] of rodas.entries()) { let b0; const v = (x, y, z, n, q = 0) => { pos.push(sx * x, y, z); nor.push(...n); uv.push(escuro[1], escuro[2]); quem.push(q); }, tri = (a, b, c) => ix.push(...(sx > 0 ? [b0 + a, b0 + b, b0 + c] : [b0 + a, b0 + c, b0 + b]));
    b0 = quem.length; for (let i = 0; i < G; i++) { const a = i / G * 2 * Math.PI; v(x0 - .09, r + Math.sin(a) * r * .86, cz + Math.cos(a) * r * .86, [sx, 0, 0], k + 1); } for (let i = 1; i + 1 < G; i++) tri(0, i + 1, i);
    if (SEM_FUNDO.includes(nome)) continue;
    let saia = 9; for (const t of T) if (!t[3]) for (let j = 0; j < 3; j++) { const p = V[t[j]], h = Math.abs(p[2] - cz); if (p[0] * sx > x1 - .1 && h > R && h < R + .25 && p[1] > .08) saia = Math.min(saia, p[1]); }
    const a0 = Math.asin((Math.min(r, Math.max(.16, saia + .015)) - r) / R), dentro = x0 - .11, fora = x1 - .07; b0 = quem.length;
    v(dentro, r, cz, [sx, 0, 0]); for (let i = 0; i <= G; i++) { const a = a0 + (Math.PI - 2 * a0) * i / G, y = r + Math.sin(a) * R, z = cz + Math.cos(a) * R; v(dentro, y, z, [sx, 0, 0]); v(dentro, y, z, [0, -Math.sin(a), -Math.cos(a)]); v(fora, y, z, [0, -Math.sin(a), -Math.cos(a)]); }
    for (let i = 0; i < G; i++) { const k = 1 + i * 3; tri(0, k + 3, k); tri(k + 1, k + 4, k + 2); tri(k + 2, k + 4, k + 5); } tri(0, 1, 1 + G * 3); }

  const buf = d.getRoot().listBuffers()[0], por = (n, tipo, arr) => prim.setAttribute(n, d.createAccessor().setType(tipo).setArray(arr).setBuffer(buf));
  por("POSITION", "VEC3", new Float32Array(pos)); por("NORMAL", "VEC3", new Float32Array(nor)); por("TEXCOORD_0", "VEC2", new Float32Array(uv)); por("_RODA", "SCALAR", new Uint8Array(quem)); prim.setIndices(d.createAccessor().setType("SCALAR").setArray(new Uint16Array(ix)).setBuffer(buf));
  no.setExtras({ rodas: rodas.map(q => [r, +q.cz.toFixed(4), r]), aneis: aneis.flatMap(a => a.slice(0, 3).map(c => +(c / a[3]).toFixed(4))) });
  await d.transform(prune({ keepAttributes: true }), meshopt({ encoder: MeshoptEncoder, level: "medium" }));
  const arq = path.join(SAIDA, nome + ".glb"); await io.write(arq, d);
  console.log(nome.padEnd(19), "raio", r.toFixed(3), "|", rodas.map(q => `${q.cz.toFixed(2)}: ${q.tri} (${q.peca} já soltos)`).join(", "), "|", nt, "→", ix.length / 3, "tri |", (fs.statSync(path.join(ENTRADA, nome + ".glb")).size / 1024).toFixed(0), "→", (fs.statSync(arq).size / 1024).toFixed(0), "KB");
}
