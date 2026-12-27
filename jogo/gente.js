// A gente do jogo e o jeito de cada um. Serve à rua da loja, à loja e aos passeios.
//
// corpo:   tipos e juntas ficam em corpos.js, a malha em figurino.js. Uma multidão custa até quatro desenhos por tipo.
// caminho: onde cada um está é função do tempo (posicionar), porque a foto redesenha a cena em vários instantes (disparo.js).
// jeito:   reagir(), uma vez por quadro, muda só o que é da pessoa: o ritmo do relógio dela, o desvio para o lado, o olhar e o gesto.
import * as THREE from "three";
import { gerador } from "./estoque.js";
import { TIPOS, QUIMONOS, PASSADA, PERNA_RETA, matriz, vestir, corpoDe, lote, mudou, colorir } from "./corpos.js";
import { Q } from "./qualidade.js";
import { lerDegraus, pisar, dobrar, compasso } from "./degraus.js";
export { TIPOS, QUIMONOS, corpoDe };

const _um = new THREE.Vector3(), PI = Math.PI, { clamp, smoothstep } = THREE.MathUtils;

const ROUPAS = [
  { camisa: 0x2f3b52, calca: 0x23262e, cabelo: 0x17130f }, { camisa: 0xd9d2c4, calca: 0x3b4a63, cabelo: 0x2a1d14 }, { camisa: 0xa8473a, calca: 0x2a2a2e, cabelo: 0x120f0d }, { camisa: 0x5d7a5a, calca: 0x8a7a5f, cabelo: 0x3a2616 },
  { camisa: 0xe8e6e0, calca: 0x1d2028, cabelo: 0x0f0d0c, saia: true }, { camisa: 0xd8a03c, calca: 0x4a5a78, cabelo: 0x241710 }, { camisa: 0x6d5a86, calca: 0x2c2c34, cabelo: 0x5a3a22, saia: true }, { camisa: 0x8fb0c8, calca: 0xc9bda4, cabelo: 0x1a1512 },
];
export const roupa = (i) => ROUPAS[i % ROUPAS.length];
// Quem vem de visita: o próximo gente() que tiver o caminho dela a põe para andar
let visita = null; export const convidar = (tipo) => { visita = tipo; };

// ---------- gestos ----------
// [ombro direito, ombro esquerdo, cotovelo direito, cotovelo esquerdo, cintura, mão direita (1 celular, 2 paz, 3 aberta), braço direito aberto, cabeça para baixo]; t: segundos desde que começou
const GESTOS = {
  nada: () => [0, 0, 0, 0, 0, 0, 0, 0],
  celular: (t) => [.62, 0, 1.35, 0, 0, 1, -.1, .38 + .04 * Math.sin(t * .8)],
  foto: () => [1.2, 1.2, .55, .7, 0, 1, -.22, -.05],
  aceno: (t) => [.2, 0, .3, 0, 0, 3, 2.35 + .22 * Math.sin(t * 9), 0],
  paz: () => [.75, 0, 1.95, 0, 0, 2, .35, 0],
  ofegante: (t) => { const s = Math.sin(t * 3.4) * Math.max(.45, 1 - t * .03); return [.42 + .02 * s, .42 + .02 * s, .3, .3, .78 + .045 * s, 0, -.06, .12 + .05 * s]; }, // mãos nos joelhos, o corpo sobe e desce com a respiração
  bebe: (t) => { const k = Math.min(1, t / .8); return [1.05 * k, 0, 2.15 * k, 0, -.06 * k, 0, -.2 * k, -.28 * k]; },
  tapa: () => [1.75, 0, 1.15, 0, .1, 0, -.35, .3],
  reverencia: (t) => [0, 0, .1, .1, .5 * Math.sin(Math.min(1, t / 1.3) * PI), 0, 0, .25],
  fala: (t) => [.35 + .12 * Math.sin(t * 2.1), .3, 1.1 + .3 * Math.sin(t * 2.9), .9 + .25 * Math.sin(t * 2.3 + 1), .02, 0, .1, .04 * Math.sin(t * 3.3)],
  pensa: (t) => [.7, .45, 2.05, 1.5, .04, 0, -.25, .22 + .05 * Math.sin(t * .7)],
  olhaBaixo: (t) => [.5, .5, .9, .9, .16, 0, -.1, .5 + .06 * Math.sin(t * .6)],
};
// o cotovelo nunca fica reto; quem veste quimono anda com as mãos à frente (mole)
const cotovelo = (dobra, mole) => Math.max(dobra + .08, mole);
// Sombra de contato: em todo lugar, a mancha escura nos pés prende a pessoa ao chão, também à sombra, à noite e onde o sol gravado não alcança.
let _mancha = null; function mancha() {
  if (_mancha) return _mancha; const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), d = g.createRadialGradient(32, 32, 2, 32, 32, 32); for (const [k, a] of [[0, .62], [.3, .5], [.62, .18], [1, 0]]) d.addColorStop(k, `rgba(0,0,0,${a})`); g.fillStyle = d; g.fillRect(0, 0, 64, 64);
  return _mancha = { geo: new THREE.PlaneGeometry(.86, .74).rotateX(-PI / 2), mat: new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }) };
}
const DURA = { reverencia: 1.4, aceno: 2.6 };

// ---------- a multidão ----------
// caminhos: [{ pts: [[x, z], ...], n, vel?, larg? }]: vai e volta pela linha, pela esquerda. chao(x, z) dá a altura, em degraus onde há escada: é dele que sai o passo de quem sobe e desce (degraus.js).
// { pts, n: 0, visita: true }: por onde anda quem vem de visita (convidar); tem de ser um lugar aonde quem joga chega.
// ou { n, pose(t, i), parado?, tipo?: (i) => nome }: quem tem roteiro próprio; pose devolve { x, z, giro, d: metros andados, anda: 0 a 1, y?, esc? }.
// Com parado, a pessoa não vai a lugar nenhum e aceita conversa. Com atende, ela está trabalhando e não pega o celular.
export function gente(cena, caminhos, { chao = () => 0, semente = 1, chuva = false, neve = false, quimonos = 0, sombra = true } = {}) {
  const r = gerador(semente * 313), rnd = (a, b) => a + r() * (b - a), um = (l) => l[r() * l.length | 0], grupos = new Map(), todos = [];
  const GC = [0x23262e, 0x8fb7d9, 0xc94a4a, 0xf2f2ee, 0x2f5a52, 0xe0b040], urna = Object.entries(TIPOS).flatMap(([k, t]) => Array(t.peso).fill(k));
  function novo(dados, tipo = r() < quimonos ? `q${r() * 2 | 0}` : um(urna)) {
    const T = TIPOS[tipo], p = { ...dados, tipo, alt: (T.alt || 1) * rnd(.93, 1.05), ...vestir(tipo, r), sorte: r(), curioso: r(), timido: r() < .22, // quem é a pessoa
      tp: 0, t0: null, ritmo: 1, off: 0, vira: 0, yaw: 0, pitch: 0, g: GESTOS.nada(), gesto: "nada", tg: 0, para: rnd(8, 45), ate: 0, olha: 0, paciencia: 0, cede: -99, x: 0, z: 0, giro: 0, anda: 0 };
    if (!grupos.has(tipo)) grupos.set(tipo, []); grupos.get(tipo).push(p); todos.push(p); p.vez = (dados.lider?.vez ?? todos.length * .618) % 1; return p;
  }
  let rota = null; for (const c of caminhos) {
    if (c.pose) { for (let i = 0; i < c.n; i++) novo({ pose: c.pose, i, parado: !!c.parado, atende: !!c.atende }, c.tipo?.(i)); continue; }
    const pts = c.pts.map(([x, z]) => new THREE.Vector2(x, z)), segs = []; let total = 0; for (let i = 1; i < pts.length; i++) { const d = pts[i].distanceTo(pts[i - 1]); segs.push([total, d, pts[i - 1], pts[i]]); total += d; }
    // na escada anda-se mais devagar: T é o comprimento da linha em metros do ritmo normal, e em(t) o ponto de verdade
    const noMeio = (s) => { const [a, b, p, q] = segs.find(([a, b]) => s <= a + b) || segs[segs.length - 1], u = (s - a) / b; return [p.x + (q.x - p.x) * u, p.y + (q.y - p.y) * u, (q.x - p.x) / b, (q.y - p.y) / b]; };
    const passos = compasso(chao, noMeio, total, c.vel || 1.15), comp = total; if (passos) total = passos.total;
    const larg = c.larg ?? .8; let lider = null; if (c.visita) rota = { segs, total, comp, passos };
    for (let i = 0; i < c.n; i++) {
      if (lider && r() < .4) { // anda junto com o anterior: casal, amigos, avó e neto
        const p = novo({ segs, total, comp, passos, fase: lider.fase + rnd(-.06, .06), vel: lider.vel, lado: lider.lado > larg * .5 ? lider.lado - .52 : lider.lado + .52, lider }, r() < .25 ? r() < .5 ? "crianca" : "menina" : undefined); if (TIPOS[p.tipo].alt) p.timido = false; lider.par = p; lider = null; continue;
      }
      const p = novo({ segs, total, comp, passos, fase: r() * total * 2, vel: (c.vel || 1.15) * rnd(.82, 1.2), lado: rnd(.2, 1) * larg }); p.vel *= TIPOS[p.tipo].passo || 1; lider = larg >= .7 ? p : null;
    }
  }
  if (visita && rota) { // quem vem junto (com, em corpos.js) anda ao lado; de vez em quando os dois param e ele tira uma foto dela
    const eu = { ...rota, fase: rota.total * .35, vel: .95, lado: .31 }, com = TIPOS[visita].com, p = novo(eu, visita); visita = null; Object.assign(p, { alt: 1.02, para: 6 });
    if (com) p.par = Object.assign(novo({ ...eu, lado: -.27, lider: p, modelo: true }, com), { alt: .98 }); for (const q of [p, p.par]) if (q) Object.assign(q, { timido: false, curioso: .9 });
  }
  const lotes = []; let k = 0;
  for (const [tipo, g] of grupos) {
    if (!g.length) continue; k++;
    const op = { ...TIPOS[tipo].op, braco: chuva ? "guarda" : "solto", guardaChuva: chuva ? GC[k % GC.length] : null, cachecol: neve ? GC[(k + 2) % GC.length] : null };
    lotes.push({ g, idoso: op.idoso ? 1 : 0, mole: op.quimono ? .9 : .08, passada: op.quimono ? PASSADA.quimono : PASSADA.solta, os: [0, 1, 2].map((nivel) => { const o = lote(op, nivel, g.length); o.castShadow = sombra; cena.add(o); return o; }) });
  }
  // onde a pessoa está no instante t, sem o desvio
  const hora = (p, t) => p.t0 === null ? t : p.tp + (t - p.t0) * p.ritmo;
  function base(p, t) {
    if (p.pose) return p.pose(t, p.i);
    const T = p.total, d = Math.max(0, hora(p, t) * p.vel + p.fase), volta = d % (T * 2), indo = volta < T, u0 = indo ? volta : T * 2 - volta, s = p.passos ? p.passos.em(u0) : u0;
    const seg = p.segs.find(([a, b]) => s <= a + b) || p.segs[p.segs.length - 1], u = (s - seg[0]) / seg[1], dx = seg[3].x - seg[2].x, dz = seg[3].y - seg[2].y, c = Math.hypot(dx, dz);
    // pela esquerda; nas pontas, dá a meia-volta passando para o outro lado
    const ponta = Math.min(s, p.comp - s), lado = p.lado * (indo ? -1 : 1) * smoothstep(ponta, 0, Math.min(1.2, T / 3)), dt = Math.min(.5, T / 4);
    const vira = volta < dt ? smoothstep(volta, -dt, dt) - 1 : volta > T * 2 - dt ? smoothstep(volta - T * 2, -dt, dt) + 1 : smoothstep(volta - T, -dt, dt);
    return { x: seg[2].x + dx * u - dz / c * lado, z: seg[2].y + dz * u + dx / c * lado, giro: Math.atan2(dx, dz) + vira * PI, d, anda: p.t0 === null ? 1 : Math.min(1, p.ritmo * 1.2) };
  }
  // Na qualidade baixa e na média, só uma parte de quem está de passagem sai de casa. Quem tem o que fazer ali (vendedor, retrato, visita) fica sempre.
  const some = (p) => p.vez > Q().gente && !p.parado && !p.fixo && !p.modelo && !p.par?.modelo && !p.conversa && !(p.t0 < p.posa) && !["victor", "tuanny"].includes(p.tipo);
  // Quem está longe e fora do campo de visão não precisa ser desenhado (de perto, a sombra dele ainda pode aparecer). olho: de quem joga (reagir)
  let pes = null;
  let olho = null; const naVista = (x, z) => { if (!olho) return true; const a = x - olho.x, b = z - olho.z, d = Math.hypot(a, b); return d < 12 || a * olho.dx + b * olho.dz > d * olho.cos; };
  const M = new THREE.Matrix4();
  function posicionar(t) {
    const zoom = olho?.zoom || 1, perto = Q().perto * zoom, colado = Q().traco * zoom, sombraViva = sombra && Q().passo > 0;
    let nPes = 0; if (sombra && !pes) { const s = mancha(); pes = new THREE.InstancedMesh(s.geo, s.mat, todos.length); pes.frustumCulled = false; pes.userData.pessoas = true; cena.add(pes); }
    for (const { g, os, idoso, mole, passada } of lotes) {
      for (const o of os) o.count = 0;
      g.forEach((p) => {
        const q = base(p, t), f = q.d * passada / p.alt, nx = Math.cos(q.giro), nz = -Math.sin(q.giro), x = q.x + nx * p.off, z = q.z + nz * p.off, giro = q.giro + p.vira, G = p.g;
        // de longe, só o corpo, sem salto; de perto, o passo na escada
        const aVista = naVista(x, z), sx = Math.sin(q.giro), cz = Math.cos(q.giro), pisa = aVista && q.y === undefined && !(p.d > 34 * zoom), degraus = pisa ? lerDegraus(chao, x, z, sx, cz) : null, g = degraus?.w > 0 ? degraus : null, w = g?.w || 0, passo = w && pisar(g, q.anda);
        p.bx = q.x; p.bz = q.z; p.x = x; p.z = z; p.giro = q.giro; p.anda = q.anda; p.y = degraus ? w ? degraus.y + (passo.y - degraus.y) * w : degraus.y : q.y ?? (aVista && !pisa ? (chao(x - sx * .2, z - cz * .2) + chao(x, z) + chao(x + sx * .2, z + cz * .2)) / 3 : chao(x, z));
        p.some = some(p); if (p.some || !aVista) return;
        const o = os[p.d > perto ? 2 : p.d > colado ? 1 : 0], a = o.geometry.attributes, i = o.count++;
        const vivo = Math.sin(t * 1.5 + p.sorte * 40), e = p.alt * (q.esc ?? 1); if (pes) pes.setMatrixAt(nPes++, matriz(x, (w ? g.h0 : p.y) + .015, z, 0, giro, 0, e, 1, e * (1 - .55 * w)));
        o.setMatrixAt(i, M.copy(matriz(x, p.y + (mole > .5 ? Math.abs(Math.cos(f)) * .008 : Math.abs(Math.sin(f)) * .02) * q.anda * (1 - w), z, 0, giro, (1 - q.anda) * vivo * .008, e * p.largo, e, e * p.largo))); colorir(a, i, p);
        let balanco = Math.sin(f) * q.anda, curva = G[4] + .14 * idoso + vivo * .006;
        if (w) { // cada pé no seu degrau; os braços acompanham e o corpo se inclina um pouco para subir
          const k = p.alt * PERNA_RETA.escala, [d, l] = [passo.d, passo.e].map(([s, h]) => [s * Math.cos(p.vira) / k, h / k]), pe = (v) => mole > .5 ? [v[0] * .75 * k / p.alt, v[1] * k / p.alt] : dobrar(v, PERNA_RETA.quad, PERNA_RETA.joelho, PERNA_RETA.tornozelo);
          a.ie.setXYZW(i, ...pe(d), ...pe(l)); balanco += ((l[0] - d[0]) * k / g.T * .45 - balanco) * w; curva += (g.sobe > 0 ? .1 : .02) * w * q.anda;
        }
        a.ia.setXYZW(i, balanco, Math.cos(f) * q.anda, p.yaw, p.pitch + G[7] + .06 * idoso + (w && g.sobe < 0 ? .14 : 0) * w); a.ib.setXYZW(i, G[0], G[1], cotovelo(G[2], mole * (1 - clamp(G[6], 0, 1))), cotovelo(G[3], mole)); a.ic.setXYZW(i, curva, G[5], G[6], w);
      });
      for (const o of os) { o.castShadow = sombraViva; o.visible = o.count > 0; if (o.visible) mudou(o); }
    }
    if (pes) { pes.count = nPes; pes.visible = nPes > 0; pes.instanceMatrix.needsUpdate = true; }
  }

  // ---------- o jeito ----------
  // t: o mesmo relógio de posicionar. j: quem joga { x, z, dx, dz: para onde olha, erguida: câmera no olho, abre: meio ângulo do quadro, mira?: [x, z] de algo bonito }
  // livre(x, z): opcional, diz se dá para pisar ali. Sem ela o desvio é curto.
  const para = (p, o) => { const a = Math.atan2(o.x - p.x, o.z - p.z) - p.giro; return Math.atan2(Math.sin(a), Math.cos(a)); }; // quanto p vira para ficar de frente para o
  function gesto(p, nome, t = p.t0 ?? 0) { if (p.gesto !== nome) { p.gesto = nome; p.tg = t; } }
  function reagir(t, j, livre = null) {
    const perto = [], h = Math.hypot(j.dx, j.dz), abre = Math.max(Math.atan(.727 * innerWidth / innerHeight), j.erguida ? j.abre : 0) + .17; // olhando muito para cima ou para baixo, vale todo mundo
    olho = h > .75 && abre < 1.5 ? { x: j.x, z: j.z, dx: j.dx / h, dz: j.dz / h, cos: Math.cos(abre), zoom: j.erguida ? Math.max(1, .7 / Math.tan(j.abre)) : 1 } : null;
    for (const p of todos) {
      const dt = p.t0 === null ? 0 : clamp(t - p.t0, 0, 40); p.tp = p.t0 === null ? t : p.tp + dt * p.ritmo; p.t0 = t; p.dt = Math.min(dt, .1);
      p.d = Math.hypot(p.x - j.x, p.z - j.z); if (p.d < 26) perto.push(p); else { p.ritmo = 1; p.vira = p.off = 0; if (p.gesto !== "nada" && !p.fixo) { gesto(p, "nada", t); p.g = GESTOS.nada(); } }
    }
    for (const p of perto) {
      const sx = Math.sin(p.giro), cx = Math.cos(p.giro), rx = j.x - p.x, rz = j.z - p.z;
      const rumo = Math.atan2(rx, rz) - p.giro, ang = Math.atan2(Math.sin(rumo), Math.cos(rumo)), livreDe = !p.pose, anda = p.anda > .1, quer = { ritmo: 1, off: 0, vira: 0 }; let alvoGesto = null, encara = false;
      if (p.gesto in DURA && t - p.tg > DURA[p.gesto]) gesto(p, "nada", t);

      if (p.conversa || t < p.posa) { quer.ritmo = 0; quer.vira = ang; quer.off = p.off; encara = true; if (!p.conversa) alvoGesto = p.timido ? "nada" : "paz"; }
      else if (!p.fixo) { // fixo: quem manda no caminho e no gesto é outro (fregueses.js)
        // desvia de quem joga e de quem anda com ele (clientes, encontros.js): escolhe o lado mais perto por onde dá para passar; sem saída, espera um pouco
        for (const o of anda && t > p.cede ? [j, ...(cena.userData.clientes || [])] : []) {
          const frente = (o.x - p.x) * sx + (o.z - p.z) * cx, ladoO = (o.x - p.bx) * cx - (o.z - p.bz) * sx; if (frente < -.3 || frente > 2.6 || Math.abs(ladoO - p.off) >= .6) continue; // ladoO: onde o outro está, na régua do desvio
          const lim = livre ? 1.25 : .5, ops = [ladoO - .66, ladoO + .66].filter(c => Math.abs(c) < lim && (!livre || (livre(p.bx + cx * c, p.bz - sx * c) && livre(p.bx + cx * c + sx * .7, p.bz - sx * c + cx * .7)))).sort((a, b) => Math.abs(a - p.off) - Math.abs(b - p.off));
          if (ops.length) quer.off = ops[0]; else if (livreDe && frente > 0 && frente < 1.2) { quer.ritmo = 0; encara = true; p.paciencia += p.dt; if (p.paciencia > 3.5) { p.cede = t + 4; p.paciencia = 0; } }
          if (frente > 0 && frente < 1.1 && ops.length && Math.abs(ops[0] - p.off) > .35 && livreDe) quer.ritmo = .35;
        }
        // e dos outros: não encosta em quem vai à frente nem atravessa quem vem
        for (const o of perto) {
          if (o === p || o === p.lider || o === p.par) continue; const ox = o.x - p.x, oz = o.z - p.z; if (ox * ox + oz * oz > 1.3) continue;
          const f = ox * sx + oz * cx, l = ox * cx - oz * sx; if (!anda || f <= 0 || Math.abs(l) > .5) continue;
          if (livreDe && Math.cos(o.giro - p.giro) > .3 && o.anda > .1 && !o.lider) quer.ritmo = Math.min(quer.ritmo, .55); else { const c = quer.off + (l > 0 ? -.32 : .32); if (!livre ? Math.abs(c) < .5 : livre(p.bx + cx * c, p.bz - sx * c)) quer.off = c; }
        }
        const visto = Math.atan2(p.x - j.x, p.z - j.z) - Math.atan2(j.dx, j.dz), mira = Math.atan2(Math.sin(visto), Math.cos(visto)); // onde a pessoa está no quadro
        if (j.erguida && p.d < 7) {
          const passo = Math.atan2(p.x + sx * 1.1 - j.x, p.z + cx * 1.1 - j.z) - Math.atan2(j.dx, j.dz), depois = Math.atan2(Math.sin(passo), Math.cos(passo));
          // vai entrar na frente da foto: a maioria espera você clicar, e agradece com a cabeça quando desiste
          if (livreDe && anda && !(t < p.esperou) && p.sorte < .75 && p.d < 5.5 && Math.abs(mira) > j.abre && Math.abs(depois) < j.abre + .12) { p.espera = t + 5; p.esperou = t + 22; }
          // está bem no meio do quadro: uns posam, os tímidos cobrem o rosto
          if (Math.abs(mira) < j.abre * .45 && Math.abs(ang) < 1.9 && p.d < 4.8 && (livreDe || !anda)) { p.mirado = (p.mirado || 0) + p.dt; if (p.mirado > .9 && !(t < p.cansou)) { if (p.timido) alvoGesto = "tapa"; else if (p.curioso > .5) { alvoGesto = "paz"; if (livreDe) quer.ritmo = 0; quer.vira = ang; } encara = true; if (p.mirado > 9) { p.cansou = t + 25; p.mirado = 0; } } } else p.mirado = 0;
        }
        if (t < p.espera) { if (j.erguida) { quer.ritmo = 0; encara = true; } else { p.espera = 0; gesto(p, "reverencia", t); } } else if (p.espera) { p.espera = 0; gesto(p, "reverencia", t); }
        // de vez em quando para: vê o celular, tira uma foto do lugar ou só olha
        if (livreDe && !p.lider) { p.para -= p.dt; if (p.para < 0 && !p.ate && p.segs.length && Math.abs(p.off) < .1 && p.lado > .3 && (!p.par?.modelo || p.total - (hora(p, t) * p.vel + p.fase) % p.total > 4)) { p.ate = t + 4 + p.sorte * 6; p.faz = p.par?.modelo || p.curioso > .6 ? "foto" : p.curioso > .25 ? "celular" : "vista"; } }
        const chefe = p.lider || p;
        if (chefe.ate) {
          if (t > chefe.ate) { if (chefe === p) { p.ate = 0; p.para = p.par?.modelo ? 8 + p.sorte * 8 : 18 + p.sorte * 45; } } else if (chefe === p) {
            quer.ritmo = 0; if (p.par?.modelo) { quer.vira = para(p, p.par); p.yawAlvo = 0; if (p.par.pronta) alvoGesto = "foto"; else p.ate = Math.min(p.ate + p.dt, t + 7); } else if (p.faz === "celular") alvoGesto = "celular"; else { if (j.mira) { const m = Math.atan2(j.mira[0] - p.x, j.mira[1] - p.z) - p.giro; quer.vira = Math.atan2(Math.sin(m), Math.cos(m)); } if (p.faz === "foto") alvoGesto = "foto"; }
          }
          if (p.pronta) { quer.vira = para(p, chefe); alvoGesto = "paz"; }
        }
        // parados há tempo (esperando o sinal, na praça): alternam celular e olhar em volta
        if (p.pose && !anda && !p.fixo && !p.atende) { const c = (t * .06 + p.sorte * 9) % 1; if (c < .3 + p.sorte * .3 && !encara) alvoGesto = "celular"; }
        if (p.lider || p.par) { const o = p.lider || p.par, c = Math.floor(t * .25 + p.sorte * 3); if (!alvoGesto && !encara && c % 3 === 0) { const m = Math.atan2(o.x - p.x, o.z - p.z) - p.giro; p.yawAlvo = clamp(Math.atan2(Math.sin(m), Math.cos(m)), -1, 1); if (p.lider && !(p.gesto in DURA) && p.sorte > .4) alvoGesto = "fala"; } else p.yawAlvo = p.pronta || p.par?.pronta ? 0 : null; }
      }
      if (p.modelo) { // vai uns passos à frente, vira e posa; depois espera por ele e seguem juntos
        const o = p.lider, foto = o.ate && t < o.ate && !o.conversa, frente = p.tp - o.tp; p.pronta = foto && (p.pronta || frente > 2.6 || Math.hypot(p.x - o.x, p.z - o.z) > 1.9);
        if (p.conversa || t < p.posa || p.pronta) quer.ritmo = 0; else if (foto) quer.ritmo = 1; else if (frente > .15) quer.ritmo = 0; else { quer.ritmo = Math.min(1, o.ritmo); if (frente < -.05) p.tp -= frente * Math.min(1, p.dt * 1.5); }
      } else if (p.lider && !p.conversa) { quer.ritmo = Math.min(1, p.lider.ritmo); if (Math.abs(p.tp - p.lider.tp) > .05) p.tp += (p.lider.tp - p.tp) * Math.min(1, p.dt * 1.5); }
      else if (p.par?.conversa || t < p.par?.posa) quer.ritmo = 0;

      // o olhar: nota quem passa perto, olha um instante e segue a vida
      const nota = p.d < 1.8 + 2.4 * p.curioso && Math.abs(ang) < 1.5; if (nota && t > p.olha + 6 + 8 * p.sorte) p.olha = t;
      const olhando = encara || (nota && t - p.olha < 1.4 + 1.6 * p.curioso), yaw = olhando ? clamp(ang - p.vira, -1.15, 1.15) : p.yawAlvo ?? (anda ? .12 : .5) * Math.sin(t * .45 + p.sorte * 30), v = (k) => 1 - Math.exp(-p.dt * k);
      if (!(p.gesto in DURA) && !p.fixo) gesto(p, p.conversa ? p.falando ? "fala" : "nada" : alvoGesto || "nada", t);
      p.yaw += ((p.gesto === "celular" ? 0 : yaw) - p.yaw) * v(5); p.pitch += ((olhando ? clamp((p.y + 1.55 * p.alt - (j.y ?? p.y + 1.6)) / Math.max(.7, p.d), -.5, .5) : 0) - p.pitch) * v(5);
      const G = GESTOS[p.gesto](t - p.tg); for (let i = 0; i < 8; i++) p.g[i] = i === 5 ? p.g[2] > .25 ? G[5] : 0 : p.g[i] + (G[i] - p.g[i]) * v(7);
      p.ritmo += (quer.ritmo - p.ritmo) * v(6); if (p.ritmo < .02 && !quer.ritmo) p.ritmo = 0; p.off += clamp((quer.off - p.off) * v(3.2), -1.1 * p.dt, 1.1 * p.dt); p.vira += (quer.vira - p.vira) * v(4);
    }
  }
  // Quem está na frente de quem joga, perto o bastante para conversar. Quem está atravessando a rua não para. vale(p): opcional, deixa de fora quem não está em cena.
  function alcance(j, ate = 2.3, vale = null) {
    let m = null, melhor = .9; for (const p of todos) { if (p.some || vale && !vale(p)) continue; if (p.pose && (!p.parado || p.anda > .1)) continue; const x = p.x - j.x, z = p.z - j.z, d = Math.hypot(x, z); if (d > ate || d < .1) continue; const c = (x * j.dx + z * j.dz) / d / Math.hypot(j.dx, j.dz); if (c > melhor) { melhor = c; m = p; } } return m;
  }
  // Quem está parado não deixa você passar por dentro dele. (x, z): para onde você vai; (de, dez): onde está.
  const barra = (x, z, de, dez) => todos.some(p => !p.some && (p.ritmo < .3 || p.anda < .1) && !(p.t0 < p.cede) && Math.abs(p.x - x) < .36 && Math.hypot(p.x - x, p.z - z) < .36 && Math.hypot(p.x - x, p.z - z) < Math.hypot(p.x - de, p.z - dez));
  posicionar(0); const trocar = (p) => Object.assign(p, vestir(p.tipo, r)); // quem saiu de cena volta como outra pessoa
  const povo = { posicionar, reagir, trocar, gesto, alcance, barra, todos }; (cena.userData.povo ||= []).push(povo); return povo;
}

// Pessoa parada numa pose: devolve a malha, já na cena. Respira, e vira o rosto para quem chega perto. fala: false para quem não conversa.
export function pessoa(cena, x, y, z, giro, r, { fala = null, ...opcoes } = {}) {
  // quem não traz roupa e penteado escolhidos ganha um dos que combinam, sempre o mesmo naquele lugar
  const k = Math.floor(Math.abs(Math.sin(x * 7.1 + z * 3.7)) * 60), PRONTAS = r.saia ? [["cardigan", "longo"], ["camisa", "rabo"], ["vestido", "coque"], ["moletom", "chanel"]] : [["jaqueta", "curto"], ["moletom", "ondulado"], ["camisa", "risca"], ["acolchoado", "topete"], ["camiseta", "curto"]], [veste, penteado] = PRONTAS[k % PRONTAS.length];
  const op = { veste, penteado: opcoes.quimono ? k % 3 ? "coque" : "curto" : penteado, saia: r.saia, ...opcoes }, o = new THREE.Group(), os = [], I = new THREE.Matrix4(), ocupado = opcoes.braco && opcoes.braco !== "solto" && opcoes.braco !== "guarda", mole = op.quimono ? .9 : .08; let m = null;
  const cores = { cor: r.camisa ?? 0xffffff, calca: r.calca ?? 0x23262e, cabelo: r.cabelo, pele: opcoes.pele ?? [0xe3b190, 0xf0c5a6, 0xd8a27e][k % 3], estampa: r.estampa ?? (opcoes.quimono ? k % 2 * 6 : veste === "camisa" ? k % 4 : 0), acento: r.faixa ?? 0xe8e6e0 };
  const versao = (nivel) => { if (!os[nivel]) { const l = os[nivel] = lote(op, nivel, 1); l.setMatrixAt(0, I); colorir(l.geometry.attributes, 0, cores); l.geometry.attributes.ib.setXYZW(0, 0, 0, cotovelo(0, mole), cotovelo(0, mole)); o.add(l); } m = os[nivel]; for (const l of os) if (l) l.visible = l === m; };
  const pes = new THREE.Mesh(mancha().geo, mancha().mat); pes.position.y = .015; pes.userData.pessoas = true; o.add(pes); for (const nivel of [0, 1, 2]) versao(nivel); o.position.set(x, y, z); o.rotation.y = giro; o.userData.pessoas = true; cena.add(o);
  const p = { tipo: opcoes.quimono ? "q0" : "comum", o, x, z, y, alt: 1, giro, sorte: Math.abs(Math.sin(x * 12.9 + z * 78.2)), yaw: 0, pitch: 0, vira: 0, g: GESTOS.nada(), gesto: "nada", tg: 0, t: 0, timido: false };
  p.curioso = 1 - p.sorte;
  function posicionar() {}
  function reagir(t, j) {
    const dt = clamp(t - p.t, 0, .1), v = (k) => 1 - Math.exp(-dt * k); p.t = p.t0 = t; const rumo = Math.atan2(j.x - x, j.z - z) - giro, ang = Math.atan2(Math.sin(rumo), Math.cos(rumo)), d = Math.hypot(j.x - x, j.z - z), zoom = j.erguida ? Math.max(1, .7 / Math.tan(j.abre)) : 1;
    versao(d > Q().perto * zoom ? 2 : d > Q().traco * zoom ? 1 : 0); if (d > 26) return;
    const olha = !ocupado && (p.conversa || (d < 3.4 && Math.abs(ang) < 1.5 && (t * .1 + p.sorte) % 1 < .55)), G = GESTOS[p.gesto = p.conversa && p.falando && !ocupado ? "fala" : j.erguida && d < 4.5 && olha && !p.timido && p.curioso > .4 ? "paz" : "nada"](t);
    p.vira += ((p.conversa ? ang : 0) - p.vira) * v(4); p.yaw += ((olha ? clamp(ang - p.vira, -1.1, 1.1) : ocupado ? 0 : .3 * Math.sin(t * .4 + p.sorte * 20)) - p.yaw) * v(4); for (let i = 0; i < 8; i++) p.g[i] += (G[i] - p.g[i]) * v(7);
    const a = m.geometry.attributes; I.makeRotationY(p.vira); m.setMatrixAt(0, I);
    a.ia.setXYZW(0, 0, 0, p.yaw, p.g[7]); a.ib.setXYZW(0, p.g[0], p.g[1], cotovelo(p.g[2], mole * (1 - clamp(p.g[6], 0, 1))), cotovelo(p.g[3], mole)); a.ic.setXYZ(0, p.g[4] + .008 * Math.sin(t * 1.5), p.gesto === "paz" && p.g[2] > .9 ? 2 : 0, p.g[6]); mudou(m);
  }
  const alcance = (j, ate = 2.3) => { if (fala === false || ocupado) return null; const dx = x - j.x, dz = z - j.z, d = Math.hypot(dx, dz); return d < ate && d > .1 && (dx * j.dx + dz * j.dz) / d / Math.hypot(j.dx, j.dz) > .9 ? p : null; };
  (cena.userData.povo ||= []).push({ posicionar, reagir, gesto() {}, alcance, barra: () => false, todos: [p] }); return o;
}
