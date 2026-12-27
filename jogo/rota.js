// Por onde um cliente de retrato leva você: onde ele chama, aonde quer chegar e o caminho entre os dois (encontros.js).
//
// Tudo sai do próprio cenário (lugar.livre), e assim continua certo se ele mudar. O caminho não passa pela rua dos carros,
// pelos trilhos nem por dentro de quem está parado.
const PASSO = .5, FOLGA = .55, CORPO = .33;   // m: a grade da busca, o espaço livre em volta de quem espera e em volta de quem anda
const CHAMA = [3, 9], ANDA = [9, 45], BOM = 26; // m: da chegada até onde ele chama; quanto se anda com ele, e o tamanho de passeio preferido
// Num lugar grande, o cenário diz perto de onde cada um chama (lugar.encontros: { fundo: { x, z, giro } }); sem isso, é perto da chegada.
const ATE_O_MIRANTE = 200, EM_VOLTA = 4;       // m: quando o cenário já diz de onde aquele fundo se vê bem (lugar.mirantes: { fundo: [x, z] })
const { hypot, min, max, abs, atan2 } = Math;

const daPonta = (a, b, x, z) => { const dx = b[0] - a[0], dz = b[1] - a[1], u = max(0, min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return hypot(x - a[0] - dx * u, z - a[1] - dz * u); };

// Devolve { de: { x, z, giro }, ate: { x, z, giro, comFundo }, rota } ou null se não há onde ficar. rota é null se o melhor é ficar ali mesmo.
// usados: onde outros clientes já estão, para não ficarem juntos.
export function acharRota(lugar, fundo, povo = [], usados = []) {
  const { assuntos } = lugar, inicio = lugar.encontros?.[fundo] || lugar.inicio, T = [0, 9, 18, 27, 36, 45, 54, 63], todos = povo.flatMap(g => g.todos);
  const parados = todos.filter(p => !p.segs), trilhas = todos.flatMap(p => (p.segs || []).map(([, , a, b]) => [[a.x, a.y], [b.x, b.y], abs(p.lado)]));
  const seguro = (x, z) => !(lugar.recolher && T.some(t => lugar.recolher(x, z, t))), livre = (x, z, r) => lugar.livre(x, z, r) && seguro(x, z);
  const perto = new Map(), casa = (x, z) => Math.floor(x / 2) * 4096 + Math.floor(z / 2); // quem está parado, por quadrados de 2 m
  for (const p of parados) for (const a of [-2, 0, 2]) for (const b of [-2, 0, 2]) { const c = casa(p.x + a, p.z + b); if (!perto.has(c)) perto.set(c, []); perto.get(c).push(p); }
  const longeDeGente = (x, z, d) => !perto.get(casa(x, z))?.some(p => hypot(p.x - x, p.z - z) < d) && !usados.some(u => hypot(u.x - x, u.z - z) < d);
  const naTrilha = (x, z) => { let m = 9; for (const [a, b, lado] of trilhas) m = min(m, abs(daPonta(a, b, x, z) - lado)); return m; };

  // anda pela grade a partir de (x0, z0); devolve [{ x, z, d, pai }]
  function andar(x0, z0, ate, passa) {
    const chave = (i, j) => i * 4096 + j, visto = new Set([chave(0, 0)]), l = [{ i: 0, j: 0, x: x0, z: z0, d: 0, pai: -1 }];
    for (let k = 0; k < l.length; k++) {
      const { i, j, d } = l[k]; if (d > ate) continue;
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = chave(i + a, j + b), x = x0 + (i + a) * PASSO, z = z0 + (j + b) * PASSO; if (visto.has(c)) continue; visto.add(c); if (passa(x, z)) l.push({ i: i + a, j: j + b, x, z, d: d + PASSO, pai: k }); }
    }
    return l;
  }

  // ---------- onde ele chama: à vista de quem chega, um pouco para o lado ----------
  const sx = -Math.sin(inicio.giro), cz = -Math.cos(inicio.giro); let de = null, nota = -Infinity;
  for (const { x, z, d } of andar(inicio.x, inicio.z, CHAMA[1], (x, z) => lugar.livre(x, z))) {
    if (d < CHAMA[0] || !livre(x, z, FOLGA) || !longeDeGente(x, z, 1.6)) continue;
    const dx = x - inicio.x, dz = z - inicio.z, c = hypot(dx, dz), frente = (dx * sx + dz * cz) / c, lado = abs(dx * cz - dz * sx);
    const n = frente * 3 - abs(c - 5) * .25 + min(1.1, naTrilha(x, z)) * 1.5 + min(1.4, lado) * .5; if (n > nota) { nota = n; de = { x, z, giro: atan2(-dx, -dz) }; }
  }
  if (!de) return null;

  // ---------- aonde ele quer chegar: com o fundo atrás e lugar para quem fotografa ----------
  const pisa = (x, z) => livre(x, z, CORPO) && longeDeGente(x, z, .6), vista = lugar.mirantes?.[fundo], pontos = andar(de.x, de.z, vista ? ATE_O_MIRANTE : ANDA[1], pisa), dele = assuntos.filter(a => a.nome === fundo && (!a.some || a.passa)), marcos = dele.length ? dele : assuntos.filter(a => a.passa); let fim = null; nota = -Infinity; // no dia do trem antigo não há trem verde: vale o que passa
  for (const p of pontos) {
    const { x, z, d } = p; if (vista ? hypot(x - vista[0], z - vista[1]) > EM_VOLTA : d < ANDA[0]) continue; let rumo = null;
    for (const a of marcos) { // de onde se fotografa: 3 m à frente dele, do lado oposto ao fundo
      const [ax, , az] = a.passa || a.p, dx = ax - x, dz = az - z, c = hypot(dx, dz); // passa: por onde cruza o que se move, como o trem
      if (c < a.r + 2) continue; const tam = a.r * 2 / (c + 3), q = 2.4 - abs(Math.log(tam / .35)) * .9; if (rumo && q <= rumo.q) continue;
      const fx = x - dx / c * 3, fz = z - dz / c * 3; if (!livre(fx, fz, .3) || !livre((x + fx) / 2, (z + fz) / 2, .25)) continue;
      const alguem = parados.some(o => abs(o.x - x) < 7 && abs(o.z - z) < 7 && daPonta([fx, fz], [x + dx / c * 6, z + dz / c * 6], o.x, o.z) < .9) ? 1.5 : 0; // de preferência, ninguém parado no meio da foto
      if (rumo && q - alguem <= rumo.q) continue; rumo = { q: q - alguem, giro: atan2(-dx, -dz) + .2 }; // um pouco de lado, para ele não tapar o fundo
    }
    if (!rumo) continue; const n = rumo.q - (vista ? hypot(x - vista[0], z - vista[1]) * .3 : abs(d - BOM) * .02); if (n + 1.8 <= nota) continue; // o resto da conta é mais caro
    if (!livre(x, z, FOLGA) || !longeDeGente(x, z, 1.6)) continue; const total = n + min(1.1, naTrilha(x, z)) * 1.6; if (total > nota) { nota = total; fim = { ...p, giro: rumo.giro }; }
  }
  if (!fim) return { de, ate: { ...de, comFundo: false }, rota: null };

  // ---------- o caminho: da grade para poucas retas ----------
  const passos = []; for (let p = fim; p; p = pontos[p.pai]) passos.unshift([p.x, p.z]);
  const reta = (a, b) => { const c = hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(c / .2); for (let i = 1; i < n; i++) if (!pisa(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
  const pts = [passos[0]]; for (let i = 0; i < passos.length - 1;) { let j = passos.length - 1; while (j > i + 1 && !reta(passos[i], passos[j])) j--; pts.push(passos[j]); i = j; }
  return { de, ate: { x: fim.x, z: fim.z, giro: fim.giro, comFundo: true }, rota: criarRota(pts) };
}

// Uma linha por onde se anda. em(s): o ponto a s metros do começo e para onde se vai dali.
function criarRota(pts) {
  let total = 0; const segs = []; for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], c = hypot(b[0] - a[0], b[1] - a[1]); segs.push([total, c, a, b]); total += c; }
  function em(s) { const q = segs.find(([d, c]) => s <= d + c) || segs[segs.length - 1], [d, c, a, b] = q, u = max(0, min(1, (s - d) / c)); return { x: a[0] + (b[0] - a[0]) * u, z: a[1] + (b[1] - a[1]) * u, giro: atan2(b[0] - a[0], b[1] - a[1]) }; }
  return { total, em, pts };
}
