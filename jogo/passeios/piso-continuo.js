// Piso contínuo: ruas, escadas, pátios e terreno como uma peça só.
//
// Cada rua, escada ou pátio entra como uma região: a distância até a beira dela (negativa por dentro) e a altura do piso. As regiões são
// somadas num mapa de quadrículas; dele saem o contorno único de tudo o que é pavimentado, o piso por dentro e o terreno por fora. O
// terreno começa exatamente no contorno, e o meio-fio e o muro são erguidos sobre esse mesmo contorno: nada flutua e nada fica solto.
//
//   const p = assentar({ base, regioes, x0, x1, z0, z1 })
//     base(x, z)   altura natural do terreno
//     regiao       { sd(x, z), y(x, z), caixa: [x0, x1, z0, z1], piso, ordem, borda, grupo, funde, mole }
//                  borda: "guia" (meio-fio), "pedra" (cordão largo, das escadas), "terra" (sem nada), "ponte" (sem chão ao lado); cais: a beira que cai para a água leva um muro até o leito; arrimo: idem num quintal, com qualquer desnível
//                  grupo: pedaços do mesmo caminho; funde: raio da curva onde dois grupos se encontram; mole: até onde a altura se mistura
//   p.dist(x, z) distância à beira; p.piso, p.terra: alturas; p.contornos: as beiras, em ordem; p.malhas(...): a geometria
import * as THREE from "three";

const S = THREE.MathUtils.smoothstep, entre = THREE.MathUtils.lerp, LONGE = 9;
// corta um polígono pela linha em que v[k] = 0: devolve o lado negativo e o positivo; cada ponto leva os seus valores
function cortar(pol, k) {
  const dentro = [], fora = []; let a = pol.at(-1);
  for (const b of pol) { const u = a.v[k], w = b.v[k]; if (u < 0 !== w < 0) { const t = u / (u - w), c = { x: entre(a.x, b.x, t), z: entre(a.z, b.z, t), v: a.v.map((q, i) => entre(q, b.v[i], t)), corte: k }; c.v[k] = 0; dentro.push(c); fora.push(c); } (w < 0 ? dentro : fora).push(b); a = b; }
  return [dentro.length > 2 ? dentro : null, fora.length > 2 ? fora : null];
}

export function assentar({ base, regioes, x0, x1, z0, z1, p = .5, talude = .65, corteMax = .7, muroMax = 2.4 }) {
  const w = Math.round((x1 - x0) / p) + 1, h = Math.round((z1 - z0) / p) + 1, N = w * h, X = (i) => x0 + i * p, Z = (j) => z0 + j * p, nova = (v) => new Float32Array(N).fill(v);
  const D = nova(LONGE), P = nova(NaN), V = nova(NaN), T = nova(NaN), qual = new Int16Array(N).fill(-1), perto = nova(LONGE), ky = nova(0), ks = nova(0), F = [], grupos = new Map();
  // ---------- 1. a distância e a altura de cada região ----------
  regioes.forEach((r, n) => {
    const m = r.mole ?? [-.6, 1.2], [a, b, c, d] = r.caixa, i0 = Math.max(0, Math.floor((a - 3 - x0) / p)), i1 = Math.min(w - 1, Math.ceil((b + 3 - x0) / p)), j0 = Math.max(0, Math.floor((c - 3 - z0) / p)), j1 = Math.min(h - 1, Math.ceil((d + 3 - z0) / p)), W = i1 - i0 + 1, f = new Float32Array(W * (j1 - j0 + 1)); F.push({ i0, i1, j0, j1, W, f });
    if (!grupos.has(r.grupo ?? n)) grupos.set(r.grupo ?? n, { funde: r.funde || 0, l: [] }); grupos.get(r.grupo ?? n).l.push(n);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = X(i), z = Z(j), s = r.sd(x, z), k = j * w + i; f[(j - j0) * W + i - i0] = s; if (s > 3) continue; const dura = r.borda === "pedra", o = regioes[qual[k]];
      // por dentro de duas regiões ao mesmo tempo, vale a de menor ordem; por fora, a mais próxima
      if (!o || (s < 0 && perto[k] < 0 ? r.ordem < o.ordem || r.ordem === o.ordem && s < perto[k] : s < perto[k])) { perto[k] = s; qual[k] = n; }
      if (!dura) { const v = 1 - S(s, m[0], m[1]); if (v > 0) { const q = v * v / (1 - v + .03); ky[k] += q * r.y(x, z); ks[k] += q; } } }
  });
  const campo = (n, k) => { const f = F[n], i = k % w, j = k / w | 0; return i < f.i0 || i > f.i1 || j < f.j0 || j > f.j1 ? LONGE : f.f[(j - f.j0) * f.W + i - f.i0]; };
  for (const { funde, l } of grupos.values()) { const vale = new Map(); for (const n of l) { const f = F[n]; for (let j = f.j0; j <= f.j1; j++) for (let i = f.i0; i <= f.i1; i++) { const k = j * w + i, s = f.f[(j - f.j0) * f.W + i - f.i0]; if (s < LONGE && s < (vale.get(k) ?? LONGE)) vale.set(k, s); } }
    for (const [k, s] of vale) { const o = D[k], q = Math.max(0, funde - Math.abs(o - s)); D[k] = Math.min(o, s) - (funde ? q * q / (4 * funde) : 0); } }
  for (let k = 0; k < N; k++) if (qual[k] >= 0) { const r = regioes[qual[k]], x = X(k % w), z = Z(k / w | 0); P[k] = r.borda === "pedra" || !ks[k] ? r.y(x, z) : ky[k] / ks[k]; if (ks[k]) V[k] = ky[k] / ks[k]; else V[k] = P[k]; } // V: o piso sem as escadas, que passa por baixo do primeiro degrau
  for (let k = 0; k < N; k++) if (D[k] === 0) D[k] = 1e-5;

  const ler = (G, x, z) => { const a = Math.min(w - 1.001, Math.max(0, (x - x0) / p)), b = Math.min(h - 1.001, Math.max(0, (z - z0) / p)), i = a | 0, j = b | 0, u = a - i, v = b - j, k = j * w + i; return (G[k] * (1 - u) + G[k + 1] * u) * (1 - v) + (G[k + w] * (1 - u) + G[k + w + 1] * u) * v; };
  const cabe = (x, z) => x > x0 && x < x1 && z > z0 && z < z1, dist = (x, z) => cabe(x, z) ? ler(D, x, z) : LONGE;
  // P só existe perto das regiões: onde falta um canto, vale a média dos que existem
  const piso = (x, z, P = V) => { const y = ler(P, x, z); if (y === y) return y; const a = Math.round((x - x0) / p), b = Math.round((z - z0) / p); let s = 0, q = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const o = P[(b + j) * w + a + i]; if (o === o) { s += o; q++; } } return q ? s / q : base(x, z); };

  // ---------- 2. o contorno: um pedaço por quadrícula, ligados em linhas; quem segue a linha tem o piso à direita ----------
  const cela = (i, j) => { const k = j * w + i; return [[i, j, k], [i + 1, j, k + 1], [i + 1, j + 1, k + w + 1], [i, j + 1, k + w]].map(([a, b, q]) => ({ x: X(a), z: Z(b), v: [D[q]], q })); };
  const pontos = new Map(), prox = new Map(), antes = new Set(), chave = (q) => Math.round(q.x * 2000) + "," + Math.round(q.z * 2000), mista = new Uint8Array(N);
  for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) { const k = j * w + i, n = (D[k] < 0) + (D[k + 1] < 0) + (D[k + w] < 0) + (D[k + w + 1] < 0); if (n === 0 || n === 4) continue; mista[k] = 1; const [d] = cortar(cela(i, j), 0); if (!d) continue;
    for (let q = 0; q < d.length; q++) { const a = d[q], b = d[(q + 1) % d.length]; if (a.corte !== 0 || b.corte !== 0) continue; const u = chave(a), v = chave(b); if (u === v) continue; pontos.set(u, pontos.get(u) || { x: a.x, z: a.z }); pontos.set(v, pontos.get(v) || { x: b.x, z: b.z }); prox.set(u, v); antes.add(v); } }
  const contornos = [], visto = new Set(), seguir = (k) => { const l = []; let fechado = false; while (k && !visto.has(k)) { visto.add(k); l.push(pontos.get(k)); k = prox.get(k); if (k && pontos.get(k) === l[0]) fechado = true; } if (l.length > 3) contornos.push({ l, fechado }); };
  for (const k of prox.keys()) if (!antes.has(k)) seguir(k); for (const k of prox.keys()) seguir(k);
  const naRegiao = (x, z) => { let m = LONGE, q = -1; regioes.forEach((r, n) => { const f = F[n], a = (x - x0) / p - f.i0, b = (z - z0) / p - f.j0, i = a | 0, j = b | 0; if (a < 0 || b < 0 || i >= f.W - 1 || j >= f.j1 - f.j0) return; const u = a - i, v = b - j, k = j * f.W + i, s = (f.f[k] * (1 - u) + f.f[k + 1] * u) * (1 - v) + (f.f[k + f.W] * (1 - u) + f.f[k + f.W + 1] * u) * v; if (s < m - 1e-4) { m = s; q = n; } }); return q; };

  // ---------- 3. o que há em cada beira: quanto o morro sobe ou desce ali ----------
  for (const { l, fechado } of contornos) {
    const n = l.length, v = (i) => fechado ? l[(i % n + n) % n] : l[Math.min(n - 1, Math.max(0, i))]; let s = 0; l.forEach((a, i) => { if (i) s += Math.hypot(a.x - l[i - 1].x, a.z - l[i - 1].z); a.s = s; const b = v(i - 3), c = v(i + 3), dx = c.x - b.x, dz = c.z - b.z, q = Math.hypot(dx, dz) || 1; a.nx = dz / q; a.nz = -dx / q; });
    for (const a of l) { a.r = naRegiao(a.x, a.z); const r = regioes[a.r]; a.borda = r?.borda ?? "guia"; a.y = r && (r.borda === "pedra" || r.borda === "ponte") ? r.y(a.x, a.z) : piso(a.x, a.z);
      const em = (d) => [a.x + a.nx * d, a.z + a.nz * d], sobe = (d) => { const q = em(d); return dist(...q) < d * .5 ? 0 : base(...q) - a.y; }, A = sobe(1.2), B = sobe(2.6); a.queda = -Math.min(sobe(1.6), B); a.sobe = B;
      a.cru = a.borda === "terra" || a.borda === "ponte" ? 0 : Math.max(0, Math.min(A - .15, B - .75)); a.raio = Math.min(13, 3 + Math.max(...[2.6, 5, 8].map(d => Math.abs(sobe(d)))) / talude); }
    // o muro segue o corte sem dentes, não existe em pedaços soltos e baixa nas pontas até a altura da guia
    const media = l.map((a, i) => { let t = 0, q = 0; for (let k = -7; k <= 7; k++) { const b = v(i + k); if (Math.abs(b.s - a.s) < 3.2) { t += b.cru; q++; } } return t / q; }); l.forEach((a, i) => { a.muro = a.borda !== "terra" && a.borda !== "ponte" && media[i] > (a.borda === "pedra" ? .5 : .32) ? Math.min(muroMax, media[i] + .1) : 0; });
    for (let i = 0; i < n;) { let j = i; while (j < n && (l[j].muro > 0) === (l[i].muro > 0)) j++; const c = l[j - 1].s - l[i].s; if (l[i].muro > 0) for (let k = i; k < j; k++) l[k].muro = c < 3.5 ? 0 : Math.min(l[k].muro, .22 + .55 * Math.min(fechado && i === 0 && l[n - 1].muro ? 9 : l[k].s - l[i].s, fechado && j === n && l[0].muro ? 9 : l[j - 1].s - l[k].s)); i = j; }
    // cais: a beira que dá para a água; o muro desce até o leito e o terreno não é aterrado
    { const c = l.map(a => regioes[a.r]?.cais && a.queda > .9 || regioes[a.r]?.arrimo && a.queda > .42 ? 1 : 0); l.forEach((a, i) => { let t = 0; for (let k = -3; k <= 3; k++) t += c[fechado ? (i + k + n) % n : Math.min(n - 1, Math.max(0, i + k))]; a.cais = t > 3 && !a.muro; if (a.cais) a.pe = Math.min(a.y - .3, base(a.x + a.nx * .5, a.z + a.nz * .5), base(a.x + a.nx * 1.2, a.z + a.nz * 1.2)); }); }
  }
  // ---------- 4. o terreno por fora: parte do contorno e encontra o morro por um talude ----------
  { const lo = nova(-1e9), hi = nova(1e9), dl = nova(1e9), dh = nova(1e9); for (const { l } of contornos) for (const a of l) { if (a.borda === "ponte") continue; const y = a.y + a.muro, R = a.raio, i0 = Math.max(0, Math.ceil((a.x - R - x0) / p)), i1 = Math.min(w - 1, (a.x + R - x0) / p | 0), j0 = Math.max(0, Math.ceil((a.z - R - z0) / p)), j1 = Math.min(h - 1, (a.z + R - z0) / p | 0), tal = a.borda === "terra" ? 1 : corteMax;
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = Math.hypot(X(i) - a.x, Z(j) - a.z); if (d > R) continue; const k = j * w + i, u = a.cais ? -1e9 : y - Math.max(0, d - .3) * talude, v = y + Math.max(0, d - .25) * tal; if (u > lo[k]) { lo[k] = u; dl[k] = d; } if (v < hi[k]) { hi[k] = v; dh[k] = d; } } }
    for (let k = 0; k < N; k++) { if (lo[k] < -1e8 && hi[k] > 1e8) continue; const b = base(X(k % w), Z(k / w | 0)); if (lo[k] <= hi[k]) T[k] = Math.min(hi[k], Math.max(lo[k], b)); else { const u = 1 / (dl[k] ** 2 + .01), v = 1 / (dh[k] ** 2 + .01); T[k] = (lo[k] * u + hi[k] * v) / (u + v); } } }
  const terra = (x, z) => { if (!cabe(x, z)) return base(x, z); const y = ler(T, x, z); return y === y ? y : base(x, z); };
  const Ty = (k) => T[k] === T[k] ? T[k] : base(X(k % w), Z(k / w | 0)), altoDe = (q) => { const a = pontos.get(chave(q)); return a ? a.cais ? Math.min(a.y, terra(q.x, q.z)) : a.y + a.muro : terra(q.x, q.z); };

  // ---------- 5. geometria ----------
  const normal = (f, x, z, e = .3) => { const a = f(x - e, z) - f(x + e, z), b = f(x, z - e) - f(x, z + e), q = Math.hypot(a, 2 * e, b); return [a / q, 2 * e / q, b / q]; };
  const geo = (pos, nor, uv) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); if (uv) g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); return g; };
  // os pisos, um pedaço por material e por quadra de 32 m: por(geometria, material)
  function pisos(por, Q = 32) {
    const n = Math.round(Q / p), ordem = regioes.map((_, i) => i).sort((a, b) => regioes[a].ordem - regioes[b].ordem);
    for (let J = 0; J < h - 1; J += n) for (let I = 0; I < w - 1; I += n) { const sai = new Map(), emite = (pol, piso_, y) => { if (!piso_) return; if (!sai.has(piso_)) sai.set(piso_, [[], []]); const [a, b] = sai.get(piso_), q = pol.map(c => [c.x, c.h ?? (c.h = y(c)), c.z]); for (let t = 2; t < q.length; t++) for (const c of [q[0], q[t], q[t - 1]]) { a.push(...c); b.push(...normal(piso, c[0], c[2])); } };
      const perto_ = ordem.filter(r => { const f = F[r]; return f.i0 <= I + n && f.i1 >= I && f.j0 <= J + n && f.j1 >= J; });
      for (let j = J; j < Math.min(h - 1, J + n); j++) for (let i = I; i < Math.min(w - 1, I + n); i++) { const k = j * w + i; if (!mista[k] && D[k] >= 0) continue; let pol = cela(i, j); const y = (c) => { if (c.q != null && V[c.q] === V[c.q]) return V[c.q]; const a = pontos.get(chave(c)); return a ? a.y : piso(c.x, c.z); }; if (mista[k]) { [pol] = cortar(pol, 0); if (!pol) continue; }
        // de quem é cada pedaço: a região de menor ordem que o cobre; a sobra das curvas fica com a mais próxima
        for (const r of perto_) { const cs = [k, k + 1, k + w, k + w + 1].map(q => campo(r, q)); if (Math.min(...cs) >= 0) continue; if (Math.max(...cs) < 0) { emite(pol, regioes[r].piso, y); pol = null; break; } const f = (c) => { const u = (c.x - X(i)) / p, v = (c.z - Z(j)) / p; return (cs[0] * (1 - u) + cs[1] * u) * (1 - v) + (cs[2] * (1 - u) + cs[3] * u) * v || 1e-9; }; for (const c of pol) c.v = [f(c)]; const [a, b] = cortar(pol, 0); for (const c of [...(a || []), ...(b || [])]) if (c.corte === 0 && !pontos.has(chave(c))) c.h = piso(c.x, c.z); if (a) emite(a, regioes[r].piso, y);
          // a rua que encosta na lateral de uma escada fica mais alta ou mais baixa que o degrau: uma face de pedra fecha a diferença
          if (a && b && !regioes[r].piso) for (let q = 0; q < b.length; q++) { const u = b[q], v = b[(q + 1) % b.length]; if (u.corte !== 0 || v.corte !== 0 || Math.hypot(u.x - v.x, u.z - v.z) < 1e-4) continue; const eu = regioes[r].y(u.x, u.z), ev = regioes[r].y(v.x, v.z), pu = y(u), pv = y(v); if (Math.abs(eu - pu) + Math.abs(ev - pv) < .5) continue; const nx = u.z - v.z, nz = v.x - u.x, t = Math.hypot(nx, nz), A = [u.x, Math.max(eu, pu), u.z], B = [v.x, Math.max(ev, pv), v.z], C = [u.x, Math.min(eu, pu) - .35, u.z], E_ = [v.x, Math.min(ev, pv) - .35, v.z]; if (!sai.has("face")) sai.set("face", [[], []]); const [ps, ns] = sai.get("face"); for (const [l, g] of [[[A, C, B, B, C, E_], 1], [[A, B, C, B, E_, C], -1]]) for (const p_ of l) { ps.push(...p_); ns.push(nx / t * g, 0, nz / t * g); } }
          pol = b; if (!pol) break; }
        if (pol) { const c = pol[0], r = naRegiao(c.x, c.z); emite(pol, regioes[r]?.piso, y); } }
      for (const [m, [a, b]] of sai) if (a.length) por(geo(a, b), m); }
  }
  // o terreno: fino onde encosta num contorno, largo longe dele. foto(x, z) dá a coordenada da foto aérea
  function terreno(por, foto, passoDe, Q = 32, q8 = 8) {
    const n8 = Math.round(q8 / p), fino = (x, z) => { const I = Math.round((x - x0) / p), J = Math.round((z - z0) / p); if (I < 0 || J < 0 || I + n8 > w - 1 || J + n8 > h - 1) return false; for (let j = J; j < J + n8; j++) for (let i = I; i < I + n8; i++) if (mista[j * w + i] || D[j * w + i] < 0) return true; return false; }, memo = new Map(), passo = (x, z) => { const k = x + "," + z; if (!memo.has(k)) memo.set(k, fino(x, z) ? p : passoDe(x + q8 / 2, z + q8 / 2)); return memo.get(k); };
    return (X0, Z0) => { const pos = [], nor = [], uv = [], ponte = (r) => regioes[r]?.borda === "ponte", tri = (l) => { for (const [x, y, z] of l) { pos.push(x, y, z); nor.push(...normal(terra, x, z)); uv.push(...foto(x, z)); } };
      for (let z = Z0; z < Z0 + Q; z += q8) for (let x = X0; x < X0 + Q; x += q8) { const e = passo(x, z);
        if (e === p) { const I = Math.round((x - x0) / p), J = Math.round((z - z0) / p); for (let j = J; j < J + n8; j++) for (let i = I; i < I + n8; i++) { const k = j * w + i, sob = ponte(qual[k]); if (!mista[k] && D[k] < 0 && !sob) continue; let pol = cela(i, j); if (mista[k] && !sob) { [, pol] = cortar(pol, 0); if (!pol) continue; } const l = pol.map(c => [c.x, c.q != null ? Ty(c.q) : altoDe(c), c.z]); for (let t = 2; t < l.length; t++) tri([l[0], l[t], l[t - 1]]); } }
        else { const n = Math.round(q8 / e), g = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) g.push([x + i * e, terra(x + i * e, z + j * e), z + j * e]); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * (n + 1) + i; tri([g[k], g[k + n + 1], g[k + 1]]); tri([g[k + 1], g[k + n + 1], g[k + n + 2]]); } }
        // onde a malha muda de tamanho, uma saia fecha a emenda
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (passo(x + dx * q8, z + dz * q8) === e) continue; const n = Math.round(q8 / e), f = (t) => { const a = dx ? x + (dx > 0 ? q8 : 0) : x + (dx - dz > 0 ? t : q8 - t), b = dz ? z + (dz > 0 ? q8 : 0) : z + (dx > 0 ? q8 - t : t); return [a, terra(a, b), b]; }; for (let t = 0; t < n; t++) { const a = f(t * e), b = f((t + 1) * e); if (e === p && (dist(a[0], a[2]) < 0 || dist(b[0], b[2]) < 0)) continue; const c = [a[0], a[1] - .7, a[2]], d = [b[0], b[1] - .7, b[2]]; tri([a, b, c]); tri([b, d, c]); tri([a, c, b]); tri([b, c, d]); } } }
      por(geo(pos, nor, uv)); };
  }
  // corre um perfil pelo contorno: perfil(ponto) devolve [[para fora, para cima], ...]; a textura segue o comprimento, sem emenda
  function correr(l, perfil, metros = 1) {
    const pos = [], nor = [], uv = [], q = l.map(a => perfil(a).map(([o, y]) => [a.x + a.nx * o, a.y + y, a.z + a.nz * o])); let s = 0; for (let i = 1; i < l.length; i++) { const A = q[i - 1], B = q[i], c = Math.hypot(l[i].x - l[i - 1].x, l[i].z - l[i - 1].z); let t = 0; for (let k = 1; k < A.length; k++) { const [a, b, d, e] = [A[k - 1], A[k], B[k - 1], B[k]], u = b.map((v, m) => v - a[m]), v = d.map((x, m) => x - a[m]), h_ = Math.hypot(...u), nn = [v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]], z = Math.hypot(...nn) || 1; for (const [P_, U, V] of [[a, s, t], [d, s + c, t], [b, s, t + h_], [b, s, t + h_], [d, s + c, t], [e, s + c, t + h_]]) { pos.push(...P_); nor.push(nn[0] / z, nn[1] / z, nn[2] / z); uv.push(U / metros, V / metros); } t += h_; } s += c; }
    return geo(pos, nor, uv);
  }
  // os trechos seguidos do contorno em que quer(ponto) vale; cada um leva um ponto a mais de cada lado, para encostar no vizinho
  function trechos(quer, min = 2) { const r = []; for (const { l, fechado } of contornos) { const n = l.length, ok = l.map(quer); let i0 = 0; if (fechado) { i0 = ok.findIndex(v => !v); if (i0 < 0) { r.push([...l, l[0]]); continue; } } let t = null; for (let q = 0; q <= n; q++) { const i = fechado ? (i0 + q) % n : q, v = q < n || fechado ? ok[i] : false; if (v && !t) t = [l[(i - 1 + n) % n]].filter(() => fechado || i > 0); if (v) t.push(l[i]); if (!v && t) { if (i < n && l[i]) t.push(l[i]); if (t.length > min) r.push(t); t = null; } } } return r; }
  return { dist, piso, terra, contornos, pisos, terreno, correr, trechos, regiao: naRegiao, regioes, x0, x1, z0, z1, p };
}
