// A vida do Chureito: quem sobe, quem chega ao topo sem fôlego, o food truck, as luzes da noite, as festas e o que se pode fazer ali.
//   viver({ ... })  devolve o que passeio.js usa: assuntos, posicionar(t), coisa(quem joga), caixa e naCaixa (oração), ouvir e soam
//   carrinho-do-chureito.js  o food truck, placas, bancos e rastros; festas-do-chureito.js  feira, Ano-Novo, noivos e raposa
import * as THREE from "three";
import * as B from "./base.js";
import * as R from "./relevo-do-chureito.js";
import { chover } from "./chuva.js";
import { manchas } from "./chegada.js";
import { PAGODE } from "./construcoes-do-chureito.js";
import { carrinho, miudas, noLugar } from "./carrinho-do-chureito.js";
import { festas } from "./festas-do-chureito.js";

const { PI } = Math, { smoothstep, clamp } = THREE.MathUtils, virar = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

// O roteiro de quem sobe: o último lance devagar, uma pausa no meio, as mãos nos joelhos lá em cima, um gole, o Fuji; depois a praça, o pagode e a volta.
// Cada passo: [x, z, metros por segundo] para andar, ou [segundos, gesto, para onde olha].
function roteiro(i, FUJI) {
  const l = [-.95, .3, -.35, 1, -1.2][i % 5], fim = [[1.9, -181.6], [-1.5, -183], [2.1, -185.2], [-.4, -186.4], [1.6, -188.4]][i % 5], F = (x, z) => Math.atan2(FUJI[0] - x, FUJI[1] - z), P = [-9.6 + (i % 5) * 1.5, -203.4 - (i % 2) * 1.1], pausa = -138 - (i * 7) % 16, sobe = .27 + (i * .37 % 1) * .07;
  const passos = [[-6, -116.6 - i * .3, 1], [l, -116.6, .8], [l, pausa, sobe], [7, "ofegante"], [l, -177.6, sobe * .92], [fim[0], fim[1], .42], [13 + i % 3 * 3, "ofegante"], [5, "bebe", F(...fim)], [4, "ofegante", F(...fim)], [11, "vista", F(...fim)], [fim[0], -190, .85], [2.2 - (i % 3) * .5, -200, .95], [P[0], P[1], .9], [9, "foto", Math.atan2(PAGODE.x - P[0], PAGODE.z - P[1])], [8, "vista", Math.atan2(PAGODE.x - P[0], PAGODE.z - P[1])], [1.2, -199.4, .95], [-.6, -190, .95], [-1.05, -177.4, .9], [-1.05, -116.8, .5], [-5.6, -115.4, .9], [-9, -115.4, .9], [6, "vista", 1]];
  let x = -9, z = -115.4, giro = 1.6, t = 0, d = 0; const l2 = []; for (const p of passos) { if (typeof p[1] === "number") { const q = Math.hypot(p[0] - x, p[1] - z), g = Math.atan2(p[0] - x, p[1] - z); l2.push({ t, dura: q / p[2], de: [x, z], ate: [p[0], p[1]], giro: g, antes: giro, d, q, g: "nada" }); t += q / p[2]; d += q; [x, z] = p; giro = g; } else { const g = p[2] ?? giro; l2.push({ t, dura: p[0], de: [x, z], ate: [x, z], giro: g, antes: giro, d, q: 0, g: p[1] === "vista" ? "nada" : p[1] }); t += p[0]; giro = g; } }
  l2[0].antes = giro; return { l: l2, total: t, d };
}

export function viver({ cena, L, m, duro, prontos, obras, sit, ceu, chao, no, clima, rnd, acaso, chuva, FUJI, arvores }) {
  const { noite, neve, sakura, momiji } = clima, tem = (id) => sit.eventos.includes(id), feira = tem("tori"), ano = tem("anonovo"), cheio = feira || ano, k = cheio ? 2.4 : noite ? .5 : chuva ? .6 : 1, n = (q) => Math.max(1, Math.round(q * k)), anim = [], x = { cena, L, m, duro, prontos, obras, sit, chao, no, noite, neve, sakura, rnd, acaso };
  const truck = carrinho(x), coisas = miudas(x), festa = festas({ ...x, feira, ano }); anim.push(truck.vapor, ...festa.anim);

  // ---------- gente ----------
  const linha = (l, a, b, passo = 8) => { const N = Math.max(1, Math.round((b - a) / passo)); return Array.from({ length: N + 1 }, (_, i) => R.em(l, a + (b - a) * i / N).slice(0, 2)); }, roteiros = [0, 1, 2, 3, 4].map(i => roteiro(i, FUJI)), espera = [], G = R.GRANDE.l, tipos = (l) => (i) => l[i % l.length];
  const cansado = (t, i) => { const r = roteiros[i % 5], T = (((t - (espera[i] || 0) + r.total * ((i * .618 + .47) % 1)) % r.total) + r.total) % r.total, p = r.l.findLast(q => q.t <= T), u = T - p.t, f = p.dura ? u / p.dura : 1, anda = p.q ? Math.min(1, u / .5, (p.dura - u) / .4 + .15) : 0; return { x: p.de[0] + (p.ate[0] - p.de[0]) * f, z: p.de[1] + (p.ate[1] - p.de[1]) * f, giro: virar(p.antes, p.giro, smoothstep(u, 0, p.q ? .6 : 1.1)), d: p.d + p.q * f, anda, gesto: p.g }; };
  // dois que ficaram: um no alto da escada, outro no banco do segundo patamar
  const parados = [[-2.2, -184.3, .1], [3, -70.7, -1.2]], fica = (t, i) => ({ x: parados[i][0], z: parados[i][1], giro: parados[i][2], d: 0, anda: 0 }), RITMO = [["ofegante", 11], ["bebe", 4], ["ofegante", 6], ["nada", 7]], soma = RITMO.reduce((a, r) => a + r[1], 0);
  const fila = truck.fila.map(([a, , b], i) => ({ x: a, z: b, giro: truck.n.g - PI / 2 + (i ? .7 : 0) })), noMirante = noite && !cheio ? [[-6, -232.2, -.03]] : [[-15.6, -232.2, .1], [-11.2, -232.25, .06], [-3.2, -232.2, .02], [-1.6, -232.4, -.25], [6.4, -232.3, 0]];
  const povo = B.gente(cena, [
    { pts: [[-1, -8], ...linha(G, .4, G.total, 12), [.2, -190], [.8, -200], [-4, -203.6]], n: 0, visita: true },
    { pts: linha(R.CHEGADA, 5, R.CHEGADA.total - 1), n: n(3), larg: 1, vel: .95 },
    { pts: [...linha(R.PRIMEIRA.l, .3, R.PRIMEIRA.l.total, 6), [-20.5, 18.4], [-20.3, 14.4], [-22.2, 11.6], ...linha(R.DO_PORTAO.l, .2, R.DO_PORTAO.l.total, 4), [-9.6, -7.2], [-1, -7.4]], n: n(5), larg: .6, vel: .7 },
    { pts: [[0, -7.4], ...linha(G, .4, G.total, 12), [.2, -190], [.8, -200], [-4, -203.6]], n: n(9), larg: .95, vel: .55 },
    { pts: [[-17, -10], [-27.5, -20], [-33.5, -32], [-38.6, -44], R.sant(2.6, -66), R.sant(2.6, -84.6)], n: n(6), larg: .8, vel: .75 },
    { pts: [[-14, -202.6], [1.4, -205.5], [5.4, -211.4], [12.4, -222], [18.4, -230.4], [20.4, -231.6], [16.5, -234.8], [12.2, -235.6], [6, -235.4]], n: n(4), larg: .45, vel: .65 },
    { pts: [[-17, -235.6], [10.5, -235.6]], n: n(3), larg: .7, vel: .45 }, ...(noite ? [] : [{ pts: linha(R.TRILHAS[0], 6, 96, 9), n: n(2), larg: .3, vel: .7 }, { pts: [[4, -202], [12.4, -209.4], [21.6, -214]], n: n(2), larg: .4, vel: .8 }]),
    { pose: cansado, n: noite && !cheio ? 2 : 5, parado: true, tipo: tipos(["mascara", "turista", "senhor", "jovem", "vestido"]) }, { pose: fica, n: noite && !cheio ? 1 : 2, parado: true, tipo: tipos(["comum", "senhora"]) }, { pose: (t, i) => ({ ...fila[i], d: 0, anda: 0 }), n: noite && !cheio ? 1 : 2, parado: true, tipo: tipos(["corrida", "moca"]) },
  ], { chao, semente: 9, chuva, neve, quimonos: ano ? .7 : feira ? .35 : .12 });
  const exaustos = povo.todos.filter(p => p.pose === cansado), quietos = povo.todos.filter(p => p.pose === fica); for (const p of [...exaustos, ...quietos]) { p.fixo = p.cansado = true; p.timido = false; }
  let antes = null; anim.push((t) => { const dt = antes === null ? 0 : clamp(t - antes, 0, .1); antes = t; const para = (p) => p.conversa || t < p.posa; for (const p of exaustos) { if (para(p)) { espera[p.i] = (espera[p.i] || 0) + dt; if (!p.conversa) povo.gesto(p, p.gesto === "reverencia" && t - p.tg < 1.4 ? "reverencia" : "paz", t); } else povo.gesto(p, cansado(t, p.i).gesto, t); }
    for (const p of quietos) { if (para(p)) { if (!p.conversa) povo.gesto(p, p.gesto === "reverencia" && t - p.tg < 1.4 ? "reverencia" : "paz", t); continue; } let q = (t + p.i * 13) % soma; const g = p.aliviado ? q < 5 ? "bebe" : "nada" : RITMO.find(r => (q -= r[1]) < 0)[0]; povo.gesto(p, g, t); } });
  B.pessoa(cena, ...truck.dentro, truck.n.g + PI / 2, { camisa: 0x41665a, calca: 0x2a2a2e, cabelo: 0x17130f, faixa: 0xf2ecdc }, { veste: "camisa", penteado: "coque", fala: false });
  noMirante.forEach(([a, b, g], i) => { B.pessoa(cena, a, chao(a, b), b, g, B.roupa(i * 3 + 1), { braco: "foto" }); duro.por(a, b, 0, .4, .4); });
  if (!noite) { const [a, b] = R.sant(-7.5, -86.4); B.pessoa(cena, a, chao(a, b) + .1, b, R.GIRO + PI / 2, { camisa: 0xf6f3ea, calca: 0xc23a24, cabelo: 0x120f0d, faixa: 0xc23a24 }, { quimono: true }); }

  // ---------- luz da noite: só as oito lâmpadas mais perto acendem de verdade; as outras são a mancha no chão ----------
  const lampadas = [], luz = (a, y, b, cor, f, d) => lampadas.push({ p: new THREE.Vector3(a, y, b), cor: new THREE.Color(cor), f, d }); let acender = () => {};
  { const [a, b] = R.sant(2.4, -86.2); luz(a, chao(a, b) + 2.75, b, 0xffc489, noite ? 11 : 7, 8); }
  // os postes ficam de pé o dia todo; a luz, só à noite
  const naRua = [3.5, 27, 52, 78, 104, 128, 148].map((s, i) => { const [x, z, , dx, dz] = R.em(R.CHEGADA, s), o = i % 2 ? 2.8 : -2.8; return [x - dz * o, z + dx * o, 4.2, 24]; });
  for (const [a, b, h, f] of [...naRua, [-3.4, -9.6, 3.4, 16], [2.7, -52, 3.3, 14], [2.7, -92, 3.3, 14], [2.7, -134, 3.3, 14], [2.7, -158, 3.3, 14], [-2.8, -179.6, 3.6, 20], [2.8, -200.6, 3.8, 22], [-16, -200, 3.8, 20], [12.4, -236.8, 2.6, 8], [-17.8, -236.8, 2.6, 8], [23, -212.6, 3, 14]]) { const y = chao(a, b); if (noite) luz(a, y + h, b, 0xffcf98, f, 17); if (duro.em(a, b, .2) === false && !R.livre(a, b, -.1) || h > 3) { L.barra([a, y - .4, b], [a, y + h + .1, b], .045, m.ferro); L.cilindro(a, y + h, b, .16, .1, .2, m.luz, { lados: 12, sombra: false }); L.cilindro(a, y + h + .2, b, .03, .2, .07, m.ferro, { lados: 12 }); duro.por(a, b, 0, .16, .16); } }
  if (noite) { cena.add(new THREE.HemisphereLight(0x7f90c4, 0x3a3330, .55)); // o luar e o clarão da cidade
    for (const [a, y, b] of obras.lampadas) luz(a, y, b, 0xffb468, 9, 13); for (const l of festa.luzes) luz(...l);
    { const p = noLugar(truck.n, 1.9, 1.95, -.6), q = noLugar(truck.n, .2, 2.3, -.6); luz(p[0], p[1], p[2], 0xffc68a, 20, 14); luz(q[0], q[1], q[2], 0xffd0a0, 5, 5); } luz(-20.2, chao(-20, 14.6) + 4.2, 14.4, 0xffc890, 26, 18);
    for (const [a, b, h, f] of [[R.sant(2.4, -79), 0, 4.4, 30], [R.sant(-6.2, -68.9), 0, 2.3, 9], [R.sant(9.6, -82.3), 0, 3.4, 14], [R.sant(-8, -84.6), 0, 2.6, 9]]) luz(a[0], chao(...a) + h, a[1], 0xffc890, f, h * 4.5);
    for (const [a, b, h] of [[-4.4, -206.6, .5], [-16.4, -206.8, .5]]) { const s = new THREE.SpotLight(0xffd7a0, 620, 46, .6, .7, 1.4); s.position.set(a, chao(a, b) + h, b); s.target.position.set(PAGODE.x, PAGODE.y + 8.5, PAGODE.z); cena.add(s, s.target); L.bloco(a, chao(a, b), b, .3, .35, .25, m.ferro); duro.por(a, b, 0, .35, .35); }
    manchas(cena, lampadas.slice(1).map(({ p, f }) => [p.x, chao(p.x, p.z) + .07, p.z, 1.5 + f * .07]), 0xffc98a, .3);
  }
  { const N = Math.min(8, lampadas.length), fonte = Array.from({ length: N }, () => { const l = new THREE.PointLight(0xffffff, 0, 10, 1.6); cena.add(l); return l; }); let u = 1e9, v = 0, w = 0; acender = (cam) => { const c = cam.position; if ((c.x - u) ** 2 + (c.y - v) ** 2 + (c.z - w) ** 2 < .04) return; u = c.x; v = c.y; w = c.z; for (const l of lampadas) l.q = Math.max(0, l.p.distanceTo(c) - l.f * .25); lampadas.sort((a, b) => a.q - b.q); const ate = lampadas[N]?.q ?? 1e9; fonte.forEach((o, i) => { const l = lampadas[i]; o.position.copy(l.p); o.color.copy(l.cor); o.distance = l.d; o.intensity = l.f * smoothstep(ate - l.q, 0, 5); o.updateMatrixWorld(); }); }; }

  // ---------- o que cai do céu, sempre em volta de quem anda ----------
  { const cai = (t, q, c) => B.caindo(cena, t, { n: q, area: [40, 18, 40], segue: true }).claridade(noite ? c[0] : c[1]); if (sakura) cai("petala", 620, [.16, 1]); if (momiji) cai("folha", 170, [.12, 1]); if (neve) cai("neve", 2600, [.3, 1]); if (chuva) chover(cena, { area: [26, 16, 26], n: 8000, luz: noite ? .45 : .85, segue: true }); }

  // ---------- assuntos da foto ----------
  const no3 = (a, b, h) => { const [u, v] = R.sant(a, b); return [u, chao(u, v) + h, v]; }, assuntos = [...festa.assuntos, { nome: "Portões vermelhos", p: [-20.2, chao(-20.2, 16.4) + 4.4, 16.4], r: 3.2 }, { nome: "Pagode", p: [PAGODE.x, PAGODE.y + 9.5, PAGODE.z], r: 5.5 }, { nome: "Salão do santuário", p: no3(2.4, -90, 3.4), r: 4.6 }, ...obras.caes.map(p => ({ nome: "Cão-leão de pedra", p, r: .6 })), { nome: "Placas de desejos", p: no3(-6.4, -76.6, 1.3), r: 1.5 }, { nome: "Palco de kagura", p: no3(9.4, -82.3, 2.6), r: 3.2 }, { nome: "Fonte das mãos", p: no3(-6.2, -68.9, 1.4), r: 1.4 }, { nome: "Food truck", p: noLugar(truck.n, .8, 1.6, -.4), r: 1.8 }, { nome: "Grande escadaria", p: [0, R.GRANDE.altura(34) + 1, -43], r: 3.4 }];
  if (!ceu.fechado) assuntos.push({ nome: "Monte Fuji", p: [FUJI[0], 235, FUJI[1]], r: 190, longe: true });
  if (sakura || momiji) { const quais = arvores.filter(a => a.forma === (sakura ? "sakura" : "bordo")); for (const [a, b] of [[-14, 20], [0, -20], [4, -60], [-4, -100], [4, -150], [6, -190], [-18, -206], [4, -226], [14, -232], [40, -180]]) { const q = quais.reduce((c, e) => Math.hypot(e.x - a, e.z - b) < Math.hypot(c.x - a, c.z - b) ? e : c, quais[0]); if (q && !assuntos.some(s => s.arv === q)) assuntos.push({ nome: sakura ? "Cerejeiras" : "Bordos vermelhos", p: [q.x, q.y + q.h * .62, q.z], r: q.h * .36, arv: q }); } }

  // ---------- o que se pode fazer: a bebida quente para quem chegou sem fôlego, o sino da trilha, a tampa perdida ----------
  let cha = false, toque = -99, agora = 0; const aves = bando(cena), S = coisas.S, [tx, , tz] = [coisas.tampa.position.x, 0, coisas.tampa.position.z], [bx, bz] = coisas.balcao;
  anim.push((t) => { agora = t; const q = t - toque, a = q < 7 ? Math.sin(q * 9) * .55 * Math.exp(-q * .75) : 0; coisas.sino.eixo.rotation.z = a; coisas.sino.o.rotation.z = -a * .6; aves(t - toque); });
  coisas.bilhete.position.set(bx, chao(bx, bz) + 1.32, bz); coisas.bilhete.rotation.y = R.GIRO + PI / 2;
  // SAVE: { tampa: "mao" | dia em que foi entregue }. Devolve a coisa ao alcance da mão, com o texto da dica e o que ela faz.
  function coisa(j, SAVE) {
    coisas.tampa.visible = !SAVE.tampa; coisas.bilhete.visible = typeof SAVE.tampa === "number" && SAVE.tampa < SAVE.dia; const h = Math.hypot(j.dx, j.dz) || 1, perto = (x, z, r) => { const a = x - j.x, b = z - j.z, d = Math.hypot(a, b); return d < r && (d < .5 || (a * j.dx + b * j.dz) / d / h > .72); };
    if (cha) { const p = [...quietos, ...exaustos].find(p => !p.aliviado && !p.conversa && !(p.anda > .1) && !p.some && Math.abs(p.y - (j.y - 1.6)) < 1.5 && perto(p.x, p.z, 2.4)); if (p) return { txt: "Oferecer a bebida quente", usa(x) { cha = false; p.aliviado = true; x.retrato(p); povo.gesto(p, "reverencia", agora); x.avisar("“Para mim? Ah, que gentileza… Eu contei os degraus: trezentos e noventa e oito. Se quiser uma foto, estou aqui, sorrindo.”", 7000); } }; }
    const [vx, , vz] = truck.balcao; if (!cha && perto(vx, vz, 2.3)) return { txt: "Comprar um amazake quente, ¥300", usa(x) { if (!x.pagar(300)) return; cha = true; x.salvar(); x.efeito("moeda"); x.avisar("“Obrigada! Está bem quente. Lá no alto sempre tem alguém sem fôlego, viu?”", 6500); } };
    if (perto(S.x, S.z, 1.9) && agora - toque > 5) return { txt: "Tocar o sino dos ursos", usa(x) { toque = agora; x.efeito("sininho"); } };
    if (!SAVE.tampa && perto(tx, tz, 1.7)) return { txt: "Pegar a tampa de lente esquecida", usa(x) { x.SAVE.tampa = "mao"; x.salvar(); coisas.tampa.visible = false; x.avisar("Uma tampa de lente, 52 mm, ainda com a marca de um dedo. O balcão do santuário, lá embaixo, guarda o que se perde.", 7000); } };
    if (SAVE.tampa === "mao" && perto(bx, bz, 2.2)) return { txt: "Entregar a tampa de lente no balcão", usa(x) { x.SAVE.tampa = x.SAVE.dia; x.salvar(); x.avisar("“Uma tampa de lente? Alguém ligou perguntando hoje cedo. Vou guardar aqui, obrigada!”", 7000); } };
    if (coisas.bilhete.visible && perto(bx, bz, 1.8)) return { txt: "Ler o bilhete no balcão", usa(x) { x.avisar("“Para a pessoa da câmera: a tampa era do meu avô. Voltei só para buscar, e desta vez vi o Fuji. Obrigado!”", 8000); } };
    return null;
  }

  // ---------- oração e som ----------
  const [cx, cz] = R.sant(2.4, -88.48), cy = chao(cx, cz), dist = (x, z, a, b, r) => Math.exp(-((x - a) ** 2 + (z - b) ** 2) / (r * r)), [fx, fz] = R.sant(-6.2, -68.9);
  return { povo, assuntos, coisa, acender, truck, festa, caixa: { x: cx, z: cz, w: 1.3, d: .6, y: cy + .8, giro: R.GIRO }, naCaixa: (x, z) => { const a = x * Math.cos(R.GIRO) - z * Math.sin(R.GIRO), b = x * Math.sin(R.GIRO) + z * Math.cos(R.GIRO); return Math.abs(a - 2.4) < 1.7 && b > -88.2 && b < -84.6; },
    ouvir: (x, z) => ({ agua: Math.max(.5 * dist(x, z, fx, fz, 7), .75 * Math.exp(-((R.perto(R.CHEGADA, x, z)[1] - 82) ** 2) / 500) * +(z > 60)), cidade: .3 * smoothstep(z, 10, 150), multidao: (cheio ? 1 : .32) * Math.max(dist(x, z, -24, -27, 13), .8 * dist(x, z, -4, -234, 16), .7 * dist(x, z, -4, -200, 18)), vento: .4 * smoothstep(-z, 170, 235) }), soam: [{ nomes: ["trem"], x: 90, z: 230, alcance: 320, vol: .5, cada: [70, 150] }],
    posicionar(t) { for (const f of anim) f(t); povo.posicionar(t); } };
}

// Os pássaros que saem da árvore quando o sino toca.
function bando(cena) {
  const N = 9, g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, .16, 0, 0, -.12, .3, 0, -.02, 0, 0, .16, -.3, 0, -.02, 0, 0, -.12], 3)); g.computeVertexNormals(); const l = Array.from({ length: N }, () => { const o = new THREE.Mesh(g.clone(), new THREE.MeshBasicMaterial({ color: 0x23211f, side: THREE.DoubleSide })); o.visible = false; cena.add(o); return o; });
  return (q) => l.forEach((o, i) => { const f = q - .25 - i * .12; o.visible = f > 0 && f < 11; if (!o.visible) return; const a = 2.4 + i * .23, v = 5.2 + i % 3; o.position.set(9 + Math.sin(a) * f * v + Math.sin(f * 2 + i) * .5, 58 + i % 4 + f * 2.1, -132 + Math.cos(a) * f * v); o.rotation.y = a; const b = Math.sin(f * 17 + i) * .16, p = o.geometry.attributes.position; p.setY(2, b); p.setY(4, b); p.needsUpdate = true; });
}
