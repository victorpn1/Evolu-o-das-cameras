// A cozinha da casa de perto: a cuba funda da pia, o fogão de duas bocas com o esmalte gasto e a porta da geladeira, que conta a semana de quem mora ali.
import * as THREE from "three";
import { mat, caixa, cano, torno, bola, cabo, grupo, pintar } from "./formas3d.js";

const JP = `"Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif`, MAO = `"Segoe Print","Bradley Hand",cursive`;

// Pontos de um retângulo de cantos redondos, sempre na mesma quantidade: 4 cantos com n passos e os lados retos divididos em 5.
export function arredondado(w, d, r, n = 8) {
  const p = [], cantos = [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]];
  cantos.forEach(([sx, sz, q], i) => {
    for (let k = 0; k <= n; k++) { const a = (q + k / n) * Math.PI / 2; p.push([sx * (w / 2 - r) + Math.cos(a) * r, sz * (d / 2 - r) + Math.sin(a) * r]); }
    const [tx, tz, tq] = cantos[(i + 1) % 4], a = tq * Math.PI / 2, u = p[p.length - 1], v = [tx * (w / 2 - r) + Math.cos(a) * r, tz * (d / 2 - r) + Math.sin(a) * r];
    for (let k = 1; k < 5; k++) p.push([u[0] + (v[0] - u[0]) * k / 5, u[1] + (v[1] - u[1]) * k / 5]);
  });
  return p;
}
// Cuba de inox estampada: aba, parede que afunila, fundo com caimento até o ralo com o cestinho.
export function cuba(pai, w, d, fundo, INOX, ESCURO) {
  const RX = .1, RZ = -.05, R = .052, pos = [], ind = [], aneis = [];
  const anel = (i, y, r) => aneis.push(arredondado(w - 2 * i, d - 2 * i, r).map(([x, z]) => [x, y, z]));
  anel(-.014, 0, .055); anel(-.012, .0022, .053); anel(-.003, .0024, .046); anel(.002, -.001, .043); anel(.004, -.007, .042);
  for (const t of [.25, .5, .72, .88]) anel(.004 + t * .01, -.007 - t * (fundo - .03), .042);
  anel(.016, -fundo + .018, .044); anel(.021, -fundo + .008, .046); anel(.03, -fundo + .002, .05); anel(.044, -fundo, .05);
  const borda = aneis[aneis.length - 1]; // do contorno ao círculo do ralo
  for (const t of [.35, .7, 1]) aneis.push(borda.map(([x, y, z]) => { const a = Math.atan2(z - RZ, x - RX); return [x + (RX + Math.cos(a) * R - x) * t, y - .006 * t, z + (RZ + Math.sin(a) * R - z) * t]; }));
  const n = borda.length; aneis.forEach(a => a.forEach(p => pos.push(...p)));
  for (let k = 0; k < aneis.length - 1; k++) for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + (i + 1) % n; ind.push(a, b + n, b, a, a + n, b + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(ind); g.computeVertexNormals();
  const o = new THREE.Mesh(g, INOX); o.castShadow = o.receiveShadow = true; pai.add(o);
  const y = -fundo - .006; torno(pai, [[.034, -.012], [.04, 0], [.046, .003], [.053, .0025], [.055, 0]], RX, y, RZ, INOX); cano(pai, .04, .04, .002, RX, y - .014, RZ, ESCURO);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; cano(pai, .0035, .0035, .0015, RX + Math.cos(a) * .024, y - .0115, RZ + Math.sin(a) * .024, INOX, 8); } torno(pai, [[0, .012], [.006, .012], [.008, .008], [.005, 0], [.005, -.012]], RX, y, RZ, INOX, 16);
  return o;
}

// Fogão a gás de mesa: esmalte creme com respingo e queimado em volta das bocas, aparador de inox, queimador furado, grelha de seis dedos e botões.
export function fogao(pai, INOX, ACO) {
  const PX = 1024, PZ = 828, m = (x) => (x / .52 + .5) * PX, l = (z) => (z / .42 + .5) * PZ; let s = 7; const a = () => (s = s * 16807 % 2147483647) / 2147483647;
  const uso = (g, mancha) => {
    for (const x of [-.13, .13]) for (let i = 0; i < 46; i++) { const t = a() * 6.283, r = .078 + a() ** 2 * .06; mancha(m(x + Math.cos(t) * r), l(-.0 + Math.sin(t) * r), 2 + a() ** 2 * 13, 1); }
    for (let i = 0; i < 130; i++) mancha(a() * PX, a() * PZ, 1 + a() * 3.5, .8); // gordura
    for (let i = 0; i < 4; i++) mancha(m(.2 + a() * .04), l(.06 + i * .03), 3 + a() * 5, .7); // o que escorreu da frigideira
  };
  const cor = pintar(PX, PZ, (g, w, h) => {
    g.fillStyle = "#e4dcc6"; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${a() < .5 ? "255,250,235" : "120,100,70"},.07)`; g.fillRect(a() * w, a() * h, 1 + a() * 3, 1 + a() * 3); }
    for (const x of [-.13, .13]) { const d = g.createRadialGradient(m(x), l(0), 120, m(x), l(0), 270); d.addColorStop(0, "rgba(94,52,22,.75)"); d.addColorStop(.4, "rgba(150,98,46,.32)"); d.addColorStop(1, "rgba(150,98,46,0)"); g.fillStyle = d; g.fillRect(0, 0, w, h); }
    uso(g, (x, y, r, f) => { g.fillStyle = `rgba(${60 + a() * 60},${34 + a() * 30},16,${(.12 + a() * .4) * f})`; g.beginPath(); g.ellipse(x, y, r, r * (.6 + a() * .4), a() * 3, 0, 7); g.fill(); });
    g.lineWidth = 1; for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(110,90,60,${.08 + a() * .16})`; const x = a() * w, y = a() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (a() - .5) * 120, y + (a() - .5) * 60); g.stroke(); }
    g.fillStyle = "#8d2f25"; g.font = `700 26px ${JP}`; g.fillText("強火力", m(-.245), l(.195)); g.fillStyle = "#5a5346"; g.font = `600 20px ${JP}`; g.fillText("とろ火", m(.195), l(.195));
  });
  const brilho = pintar(512, 414, (g, w, h) => { g.fillStyle = "rgb(0,72,0)"; g.fillRect(0, 0, w, h); g.scale(.5, .5); s = 7; uso(g, (x, y, r, f) => { g.fillStyle = `rgba(0,${180 + a() * 60},0,${.7 * f})`; g.beginPath(); g.arc(x, y, r * 1.2, 0, 7); g.fill(); }); }); brilho.colorSpace = THREE.NoColorSpace;
  const ESMALTE = mat(0xffffff, 1, 0, { map: cor, roughnessMap: brilho }), LADO = mat(0xe4dcc6, .35), FERRO = mat(0x26262a, .62, .35), QUEIMADO = mat(0x5b4a3c, .5, .7), CINZA = mat(0x77736b, .75, .3), PLAST = mat(0x2a2a2d, .45);
  caixa(pai, .52, .046, .42, 0, 0, 0, LADO, .012); const topo = new THREE.Mesh(new THREE.PlaneGeometry(.5, .4), ESMALTE); topo.rotation.x = -Math.PI / 2; topo.position.y = .0465; topo.receiveShadow = true; pai.add(topo);
  for (const x of [-.13, .13]) {
    const b = grupo(pai, x, .0465, 0); torno(b, [[.05, .001], [.07, .0015], [.092, .005], [.097, .008], [.1, .006], [.1, 0]], 0, 0, 0, x < 0 ? QUEIMADO : INOX, 56); // aparador
    torno(b, [[0, .004], [.034, .004], [.036, .012], [.043, .013], [.043, .019], [.036, .021]], 0, 0, 0, CINZA, 40); torno(b, [[.037, .021], [.036, .026], [.022, .027], [.02, .023], [0, .023]], 0, 0, 0, FERRO, 40);
    for (let i = 0; i < 28; i++) { const t = i * Math.PI / 14, f = caixa(b, .0025, .004, .0016, Math.cos(t) * .0431, .014, Math.sin(t) * .0431, PLAST, 0); f.rotation.y = -t; }
    for (const [t, h] of [[.5, .02], [.95, .024]]) cano(b, .002, .002, h, Math.cos(t) * .052, .004, Math.sin(t) * .052, h > .022 ? LADO : ACO, 8); // vela e sensor
    const aro = new THREE.Mesh(new THREE.TorusGeometry(.082, .0038, 8, 48), FERRO); aro.rotation.x = Math.PI / 2; aro.position.y = .0105; aro.castShadow = aro.receiveShadow = true; b.add(aro);
    for (let i = 0; i < 6; i++) { const d = grupo(b, 0, 0, 0, i * Math.PI / 3 + .52); cabo(d, [[.083, .009, 0], [.079, .02, 0], [.07, .0262, 0], [.05, .0265, 0], [.036, .026, 0]], .0033, FERRO, 14); }
  }
  // frente: botões com a marquinha, um deles aberto pela metade, e a gaveta da grelha de peixe
  caixa(pai, .15, .026, .004, 0, .01, .2095, PLAST, .002); caixa(pai, .1, .006, .012, 0, .02, .216, ACO, .002);
  for (const [x, t] of [[-.19, 0], [-.125, 0], [.125, 0], [.19, .7]]) { const k = grupo(pai, x, .023, .21); k.rotation.z = -t; const c = cano(k, .015, .0165, .016, 0, 0, 0, PLAST, 28); c.rotation.x = Math.PI / 2; c.position.set(0, 0, .008); caixa(k, .005, .026, .007, 0, -.013, .018, PLAST, .002); caixa(k, .0016, .009, .0006, 0, .003, .0218, mat(0xf0ede4, .6), 0); }
  // a mangueira do gás, até o registro na parede
  cabo(pai, [[.2, .02, -.205], [.21, .03, -.235], [.235, .1, -.262], [.24, .17, -.27]], .006, mat(0xc98d52, .6), 24); cano(pai, .009, .009, .03, .24, .17, -.27, ACO, 12); caixa(pai, .034, .01, .008, .24, .2, -.262, mat(0xb3322a, .5), .003);
}

// O que está preso na porta da geladeira e em cima do micro-ondas. O pai fica no pé dela, com a porta para +z.
export function porGeladeira(gel) {
  const frente = (x) => .2648 - .38 * x * x;
  // papel preso pelo ímã: acompanha a barriga da porta e levanta um pouco embaixo
  const papel = (x, y, w, h, giro, solto, desenha, rug = .85) => {
    const K = 720 / Math.max(w, h), geo = new THREE.PlaneGeometry(w, h, 6, 6).rotateZ(giro).translate(x, y, 0), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const b = (y + h / 2 - p.getY(i)) / h; p.setZ(i, frente(p.getX(i)) + solto * Math.max(0, b) ** 2.5); } geo.computeVertexNormals();
    const o = new THREE.Mesh(geo, mat(0xffffff, rug, 0, { side: THREE.DoubleSide, map: pintar(Math.round(w * K), Math.round(h * K), desenha) })); o.castShadow = o.receiveShadow = true; gel.add(o); return o;
  };
  const ima = (x, y) => grupo(gel, x, y, frente(x) + .0015), folha = (g, w, h, c) => { g.fillStyle = c; g.fillRect(0, 0, w, h); };
  // porta de cima: o calendário do lixo do bairro, com a quarta marcada, e o cardápio do ramen
  papel(-.055, 1.17, .17, .235, -.015, .006, (g, w, h) => {
    folha(g, w, h, "#f7f3e6"); g.fillStyle = "#3f7d5a"; g.fillRect(0, 0, w, 96); g.fillStyle = "#fff"; g.font = `800 50px ${JP}`; g.fillText("ごみの出し方", 26, 66);
    [["月", "燃えるごみ", "#e8743b"], ["火", "びん・かん", "#4b86c2"], ["水", "プラスチック", "#e2b93b"], ["木", "燃えるごみ", "#e8743b"], ["金", "古紙", "#8a6a4a"], ["土", "—", "#bbb"]].forEach(([d, t, c], i) => { const y = 122 + i * 96; g.fillStyle = c; g.fillRect(22, y, 76, 78); g.fillStyle = "#fff"; g.font = `800 48px ${JP}`; g.fillText(d, 36, y + 57); g.fillStyle = "#2c2c2c"; g.font = `600 42px ${JP}`; g.fillText(t, 122, y + 55); });
    g.strokeStyle = "#c8261c"; g.lineWidth = 6; g.beginPath(); g.ellipse(w / 2 - 10, 353, w / 2 - 22, 50, -.03, 0, 6.7); g.stroke();
  });
  papel(.135, 1.2, .1, .21, .03, .012, (g, w, h) => {
    folha(g, w, h, "#b8261d"); g.fillStyle = "#f6e6c4"; g.font = `900 78px ${JP}`; g.fillText("出前", w / 2 - 78, 92); g.beginPath(); g.arc(w / 2, 220, 100, 0, 7); g.fill(); g.fillStyle = "#c9762c"; g.beginPath(); g.arc(w / 2, 220, 82, 0, 7); g.fill(); g.strokeStyle = "#f3d58a"; g.lineWidth = 7; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(w / 2 - 60, 190 + i * 11); g.bezierCurveTo(w / 2 - 20, 170 + i * 11, w / 2 + 20, 210 + i * 11, w / 2 + 60, 188 + i * 11); g.stroke(); } g.fillStyle = "#fff"; g.beginPath(); g.arc(w / 2 + 34, 190, 24, 0, 7); g.fill(); g.fillStyle = "#f0a32a"; g.beginPath(); g.arc(w / 2 + 34, 190, 12, 0, 7); g.fill();
    g.fillStyle = "#f6e6c4"; g.font = `700 34px ${JP}`; [["醤油", "800"], ["味噌", "850"], ["塩", "800"], ["餃子", "400"], ["炒飯", "700"], ["ビール", "550"]].forEach(([t, v], i) => { g.fillText(t, 34, 386 + i * 52); g.fillText(v, w - 100, 386 + i * 52); });
  }, .4);
  // porta de baixo: o desenho da sobrinha, duas instantâneas, a lista de compras e a conta de luz por pagar
  papel(-.07, .765, .19, .14, .035, .007, (g, w, h) => {
    folha(g, w, h, "#fdfcf6"); g.lineCap = "round"; const giz = (c, l, ...pts) => { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
    g.fillStyle = "#f1b22e"; g.beginPath(); g.arc(620, 90, 48, 0, 7); g.fill(); for (let i = 0; i < 9; i++) giz("#f1b22e", 9, [620 + Math.cos(i * .7) * 62, 90 + Math.sin(i * .7) * 62], [620 + Math.cos(i * .7) * 88, 90 + Math.sin(i * .7) * 88]);
    for (let i = 0; i < 24; i++) giz("#58a14e", 10, [i * 31, 500], [i * 31 + 14, 440 + (i % 3) * 14]);
    for (const [x, k, c] of [[190, 1, "#3568b8"], [370, .66, "#d4508a"]]) { g.fillStyle = c; g.beginPath(); g.moveTo(x, 470 - 190 * k); g.lineTo(x + 62 * k, 470 - 40 * k); g.lineTo(x - 62 * k, 470 - 40 * k); g.fill(); giz("#333", 8, [x - 22 * k, 470 - 40 * k], [x - 22 * k, 474]); giz("#333", 8, [x + 22 * k, 470 - 40 * k], [x + 22 * k, 474]); g.fillStyle = "#f6cfa8"; g.beginPath(); g.arc(x, 470 - 235 * k, 52 * k, 0, 7); g.fill(); giz("#2a1a12", 12, [x - 46 * k, 470 - 262 * k], [x, 470 - 290 * k], [x + 46 * k, 470 - 262 * k]); g.fillStyle = "#222"; for (const q of [-17, 17]) { g.beginPath(); g.arc(x + q * k, 470 - 238 * k, 5, 0, 7); g.fill(); } g.strokeStyle = "#c33"; g.lineWidth = 5; g.beginPath(); g.arc(x, 470 - 226 * k, 18 * k, .3, 2.8); g.stroke(); }
    g.fillStyle = "#222"; g.fillRect(205, 300, 100, 64); g.fillRect(232, 284, 40, 20); g.fillStyle = "#7fb6e0"; g.beginPath(); g.arc(255, 332, 24, 0, 7); g.fill(); g.fillStyle = "#d4508a"; g.font = `800 50px ${MAO},${JP}`; g.fillText("おじさんとカメラ", 24, 70);
  });
  const foto = (x, y, giro, pinta, legenda) => papel(x, y, .072, .088, giro, .004, (g, w, h) => { folha(g, w, h, "#f6f4ec"); g.save(); g.beginPath(); g.rect(38, 40, w - 76, w - 76); g.clip(); g.translate(38, 40); pinta(g, w - 76); g.restore(); g.fillStyle = "#33415e"; g.font = `600 46px ${MAO},${JP}`; g.fillText(legenda, 52, h - 46); }, .35);
  foto(.115, .8, -.07, (g, w) => { const c = g.createLinearGradient(0, 0, 0, w); c.addColorStop(0, "#e79a6a"); c.addColorStop(1, "#6d4a68"); g.fillStyle = c; g.fillRect(0, 0, w, w); g.fillStyle = "#2b1a24"; for (let i = 0; i < 5; i++) { const L = 150 - i * 20, y = w - 120 - i * 76; g.beginPath(); g.moveTo(w / 2 - L, y); g.lineTo(w / 2 - L + 46, y - 34); g.lineTo(w / 2 + L - 46, y - 34); g.lineTo(w / 2 + L, y); g.fill(); g.fillRect(w / 2 - L + 60, y, 2 * L - 120, 46); } g.fillRect(w / 2 - 4, 30, 8, 120); g.fillRect(0, w - 80, w, 80); }, "浅草 '98");
  foto(.175, .7, .09, (g, w) => { g.fillStyle = "#9a8468"; g.fillRect(0, 0, w, w); g.fillStyle = "#4d6b52"; g.fillRect(0, w * .66, w, w); g.fillStyle = "#dd9a48"; g.beginPath(); g.ellipse(w * .5, w * .72, w * .27, w * .24, 0, 0, 7); g.fill(); g.beginPath(); g.arc(w * .5, w * .42, w * .19, 0, 7); g.fill(); for (const q of [-1, 1]) { g.beginPath(); g.moveTo(w * (.5 + q * .18), w * .37); g.lineTo(w * (.5 + q * .17), w * .16); g.lineTo(w * (.5 + q * .05), w * .26); g.fill(); } g.fillStyle = "#1c2a16"; for (const q of [-.07, .07]) { g.beginPath(); g.ellipse(w * (.5 + q), w * .41, 13, 19, 0, 0, 7); g.fill(); } g.fillStyle = "#fff4e0"; g.beginPath(); g.ellipse(w * .5, w * .51, 38, 24, 0, 0, 7); g.fill(); }, "トラ");
  papel(.055, .655, .078, .125, -.05, .014, (g, w, h) => { folha(g, w, h, "#fbe98a"); g.fillStyle = "#26375a"; g.font = `600 62px ${MAO},${JP}`; ["牛乳", "たまご ×6", "ねぎ", "電池 LR44", "フィルム！"].forEach((t, i) => { g.fillText(t, 40, 110 + i * 118); if (i === 0 || i === 2) { g.strokeStyle = "#26375a"; g.lineWidth = 6; g.beginPath(); g.moveTo(30, 92 + i * 118); g.lineTo(240, 84 + i * 118); g.stroke(); } }); });
  papel(-.13, .575, .11, .15, .02, .01, (g, w, h) => { folha(g, w, h, "#eaf1ee"); g.fillStyle = "#2f6f86"; g.fillRect(0, 0, w, 84); g.fillStyle = "#fff"; g.font = `700 42px ${JP}`; g.fillText("電気ご使用量", 24, 58); g.fillStyle = "#30393c"; g.font = `800 74px ${JP}`; g.fillText("4,820円", 40, 200); g.fillStyle = "#9db1b2"; for (let i = 0; i < 6; i++) g.fillRect(40, 250 + i * 40, w - 80 - (i % 3) * 70, 11); g.fillStyle = "#222"; for (let i = 0; i < 44; i++) g.fillRect(40 + i * 10, 560, 3 + (i * 7 % 3) * 2, 96); });
  // ímãs: onigiri, daruma, fatia de mexerica, câmera, trem e os de botão
  const ARROZ = mat(0xf7f5ee, .8), NORI = mat(0x1d2a22, .6), VERM = mat(0xc0342a, .4), PRETO = mat(0x1a1a1c, .4), CAL = mat(0xf6f1e4, .6);
  { const o = ima(-.055, 1.28), f = new THREE.Shape(); f.moveTo(0, .017); f.quadraticCurveTo(.006, .017, .017, -.004); f.quadraticCurveTo(.021, -.014, .01, -.014); f.lineTo(-.01, -.014); f.quadraticCurveTo(-.021, -.014, -.017, -.004); f.quadraticCurveTo(-.006, .017, 0, .017); const e = new THREE.Mesh(new THREE.ExtrudeGeometry(f, { depth: .005, bevelSize: .0015, bevelThickness: .0015, bevelSegments: 2 }), ARROZ); e.castShadow = true; o.add(e); caixa(o, .014, .013, .0095, 0, -.0162, .003, NORI, .001); }
  { const o = ima(-.02, .835), b = bola(o, .015, 0, 0, .006, VERM); b.scale.z = .6; const c = bola(o, .0095, 0, .002, .0105, CAL); c.scale.z = .5; for (const q of [-1, 1]) bola(o, .0021, q * .0038, .003, .0148, PRETO); }
  { const o = ima(.135, 1.303); const c = cano(o, .015, .015, .006, 0, 0, 0, mat(0xef8f22, .5), 32); c.rotation.x = Math.PI / 2; c.position.z = .003; for (let i = 0; i < 8; i++) { const g = grupo(o, 0, 0, .0062); g.rotation.z = i * Math.PI / 4; const q = bola(g, .0048, 0, .0082, 0, mat(0xffb44e, .35)); q.scale.set(.75, 1, .3); } }
  { const o = ima(.055, .708); caixa(o, .028, .017, .008, 0, -.0085, .004, PRETO, .002); caixa(o, .028, .004, .0084, 0, .0045, .004, mat(0xb9bcc0, .3, .8), .001); const c = cano(o, .0058, .0062, .006, 0, 0, 0, mat(0x3a3a3e, .3, .4), 24); c.rotation.x = Math.PI / 2; c.position.z = .011; }
  { const o = ima(-.13, .64); caixa(o, .046, .016, .009, 0, -.008, .0045, mat(0xf2a01e, .4), .004); for (let i = 0; i < 4; i++) caixa(o, .006, .006, .0006, -.0155 + i * .0095, -.001, .009, PRETO, 0); }
  for (const [x, y, c] of [[.118, .839, 0x3b72b5], [.171, .739, 0x4f9a59], [.19, 1.02, 0xe6c02f], [.205, .98, 0xc0342a], [.18, .96, 0x3b72b5]]) { const o = ima(x, y), b = cano(o, .007, .008, .005, 0, 0, 0, mat(c, .35), 24); b.rotation.x = Math.PI / 2; b.position.z = .0025; }
  // timer de cozinha, parado em 3:00 desde o macarrão instantâneo
  { const o = ima(.02, .97); caixa(o, .058, .058, .014, 0, -.029, .007, mat(0xf3efe6, .45), .008); const v = new THREE.Mesh(new THREE.PlaneGeometry(.044, .022), mat(0xffffff, .3, 0, { map: pintar(176, 88, (g, w, h) => { folha(g, w, h, "#aab5a0"); g.fillStyle = "#1d241c"; g.font = "700 66px ui-monospace,monospace"; g.fillText("3:00", 10, 68); }) })); v.position.set(0, .01, .0143); o.add(v); for (const [x, c] of [[-.014, 0xe07b3a], [.014, 0x6f8f8a]]) cano(o, .006, .006, .003, x, -.017, .0135, mat(c, .5), 20).rotation.x = Math.PI / 2; }
  // em cima do micro-ondas: dois copos de macarrão, a caixa de lenço e um pano dobrado
  const alto = 1.716, rotulo = (c, t) => mat(0xffffff, .5, 0, { map: pintar(512, 256, (g, w, h) => { folha(g, w, h, "#f8f5ec"); g.fillStyle = c; g.fillRect(0, 0, w, 44); g.fillRect(0, h - 44, w, 44); g.font = `900 78px ${JP}`; for (const x of [30, 286]) g.fillText(t, x, 156); }) });
  [[-.15, .02, "#c0342a", "麺一番", 0], [-.055, -.03, "#2f6fae", "塩味", 1.1]].forEach(([x, z, c, t, r]) => { const o = grupo(gel, x, alto, z, r); torno(o, [[0, 0], [.034, 0], [.035, .002]], 0, 0, 0, CAL); const p = new THREE.Mesh(new THREE.CylinderGeometry(.046, .035, .098, 40, 1, true), rotulo(c, t)); p.position.y = .051; p.castShadow = p.receiveShadow = true; o.add(p); torno(o, [[.046, .1], [.049, .101], [.049, .104], [.045, .1045], [0, .1045]], 0, 0, 0, mat(0xe9e4d8, .35)); });
  { const o = grupo(gel, .12, alto, .0, .12); caixa(o, .23, .055, .115, 0, 0, 0, mat(0xffffff, .7, 0, { map: pintar(512, 512, (g, w, h) => { folha(g, w, h, "#dfe9ee"); g.fillStyle = "#7fa8bd"; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.beginPath(); g.arc(x * 64 + (y % 2) * 32, y * 64 + 32, 13, 0, 7); g.fill(); } }) }), .003); const geo = new THREE.PlaneGeometry(.12, .07, 16, 6), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const v = p.getY(i) / .07 + .5; p.setZ(i, Math.sin(p.getX(i) * 70) * .008 * v + v * v * .015); } geo.computeVertexNormals(); const l = new THREE.Mesh(geo, mat(0xfdfdfb, 1, 0, { side: THREE.DoubleSide })); l.position.y = .085; l.castShadow = true; o.add(l); }
}
