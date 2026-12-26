// O apartamento: um 1DK pequeno de prédio antigo no Japão. Entrada rebaixada (玄関), corredor com cozinha, banheiro de peça única
// (ユニットバス), sala de tatame com kotatsu e cama, e varanda. A estante e a mesa de trabalho, sobre uma faixa de tábua, entram pela casa.js.
// Os rastros de quem mora aqui ficam em vida-casa.js. A varanda dá para o leste; a janela em cima dos livros, para o oeste, é por onde entra o sol da tarde.
//
//        x: XV ... XE ................ XD
//   ZF    [varanda][ estante | mesa    ]
//         [       ][ sala: kotatsu, TV ]
//   ZP              [cama]     vão ↓
//                    [banheiro][corredor e cozinha]
//   ZE                         [entrada, porta    ]
import * as THREE from "three";
import { LUGAR } from "./bancada3d.js";
import { mat, caixa, cano, torno, bola, cabo, placa, grupo, muro as muroCru, pintar } from "./formas3d.js";
import { arredondado, cuba, fogao } from "./cozinha-casa.js";
import { real } from "./materiais-casa.js";

export const ZF = -.3;
const XE = -2.75, XD = 2.95, ZP = 3.25, TETO = 2.45, E = .1;   // E: espessura das paredes
const XC = 1.35, ZE = 6.6, ZG = 5.55, DEGRAU = .13;            // corredor começa em XC; ZG: onde o piso desce na entrada
const XB = -.45, ZB = 5.25;                                    // banheiro: de XB a XC, de ZP a ZB
const XV = -3.9, V0 = .15, V1 = 3.1;                           // varanda
const J0 = .5, J1 = 2.1, JH = 2.02;                            // porta de vidro da varanda
export const JANELA = { x: XD, z0: .84, z1: 2.16, y0: .98, y1: 1.86 };  // janela do poente, na parede da direita
export const ZT = .74;                                          // daqui até ZP, tatame; antes, a faixa de tábua
export const SALA = { XE, XD, ZP, ZF, TETO, XC, ZE, ZG, DEGRAU };
const VP = [1.62, 2.5], VB = [4.2, 4.95], VH = 2.02;           // vãos: sala/corredor (em x) e banheiro (em z)
export const SOL = new THREE.Vector3(.866, .37, -.335).normalize(); // de onde vem o sol da tarde
const ALVO_DO_SOL = new THREE.Vector3(.3, .4, 1.7);
const JP = `"Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif`;

const grao = (g, w, h, n, a) => { for (let i = 0; i < n; i++) { g.fillStyle = Math.random() < .5 ? `rgba(90,70,45,${a})` : `rgba(255,255,255,${a * 1.6})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 2); } };
const rep = (t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

const muro = (...a) => { const o = muroCru(...a); o.userData.continuo = true; return o; };

export function montarApartamento(cena, { chuva = false, hora = "noite" } = {}) {
  const tarde = hora === "tarde";
  const PAREDE = real("parede", 0xffffff, .5), TATAMI = real("tatami", 0xffffff, 1.3), FORRO = real("forro"), HERI = mat(0x2f3a2c, .9);
  const PISO = real("piso", 0xffffff, .8, .8), MADEIRA = real("madeira-clara", 0xa87a52), CLARA = real("madeira-clara", 0xe4c8a4);
  const AZULEJO = mat(0xffffff, .22, 0, { map: rep(pintar(512, 512, (g, w, h) => { g.fillStyle = "#c9cdc6"; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `hsl(90,8%,${90 + Math.random() * 5}%)`; g.fillRect(x * 64 + 2, y * 64 + 2, 60, 60); } })) });
  const PEDRA = real("pedra");
  const CONCRETO = real("concreto"), BRANCO = mat(0xf1ede3, .55), LOUCA = mat(0xf7f6f2, .14), ESCURO = mat(0x222326, .6, .2), ACO = mat(0xbfc2c5, .3, .9), INOX = mat(0xd2d5d8, .24, .95), PRETO = mat(0x17181a, .35, .1), LATAO = mat(0xb08a45, .35, .85), VERMELHO = mat(0xb3322a, .55), LARANJA = mat(0xec8a1f, .6), VERDE = mat(0x3f7146, .65, 0, { side: THREE.DoubleSide });
  const VIDRO = mat(0x9fb6c8, .04, .2, { transparent: true, opacity: .1, depthWrite: false });
  const F = .0005, P = (x0, x1, z0, z1, y0 = 0, y1 = TETO, m = PAREDE) => muro(cena, x0 - F, x1 + F, y0 - F, y1 + F, z0 - F, z1 + F, m); // F: folga para não abrir fresta entre dois panos de parede

  // ---------- paredes, pisos e tetos ----------
  // parede com vão é uma peça só, recortada: emendar pedaços abre fresta e deixa a luz gravada com risco. "ao" é o eixo do comprimento.
  const R = (ao, a0, a1, c0, c1, y0, vaos) => {
    const f = new THREE.Shape(), v2 = (l) => l.map(q => new THREE.Vector2(...q)), chao = vaos.filter(v => v[2] === undefined || v[2] <= y0).flatMap(([a, b, , y]) => [[a, y0], [a, y], [b, y], [b, y0]]);
    f.setFromPoints(v2([[a0, y0], ...chao, [a1, y0], [a1, TETO + F], [a0, TETO + F]])); for (const [a, b, ya, yb] of vaos) if (ya > y0) f.holes.push(new THREE.Path(v2([[a, ya], [a, yb], [b, yb], [b, ya]])));
    const g = new THREE.ExtrudeGeometry(f, { depth: c1 - c0, bevelEnabled: false }).translate(0, 0, c0), p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (Math.abs(n.getX(i)) > .5 ? p.getZ(i) : p.getX(i)) / 2, (Math.abs(n.getY(i)) > .5 ? p.getZ(i) : p.getY(i)) / 2);
    if (ao === "z") g.rotateY(-Math.PI / 2).translate(c0 + c1, 0, 0); // x vira z
    const o = new THREE.Mesh(g, PAREDE); o.castShadow = o.receiveShadow = o.userData.continuo = o.userData.uvPronto = true; cena.add(o); return o;
  };
  P(XE - E, XD + E, ZF - E, ZF); R("z", ZF, ZE + E, XD, XD + E, -DEGRAU, [[JANELA.z0, JANELA.z1, JANELA.y0, JANELA.y1]]);  // fundo e direita, com a janela do poente
  R("z", ZF, ZP + E, XE - E, XE, 0, [[J0, J1, 0, JH]]);                                                                     // lado da varanda
  R("x", XE, XD, ZP, ZP + E, 0, [[...VP, 0, VH]]); R("z", ZP + E, ZE, XC - E, XC, -DEGRAU, [[...VB, -DEGRAU, VH]]);         // sala / corredor, corredor / banheiro
  P(XC - E, XD, ZE, ZE + E, -DEGRAU); P(XB - E, XB, ZP + E, ZB + E); P(XB, XC - E, ZB, ZB + E);
  muro(cena, XE, XD, -.06, 0, ZF, ZP + E, PISO, 2.4); muro(cena, XC, XD, -.06, 0, ZP + E, ZG, PISO, 2.4); caixa(cena, XD - XC, DEGRAU + .01, .05, (XC + XD) / 2, -DEGRAU, ZG, MADEIRA, .004);
  muro(cena, XC, XD, -DEGRAU - .06, -DEGRAU, ZG, ZE, PEDRA, .8);
  const TETOM = mat(0xf0ebdf, 1); muro(cena, XE, XD, TETO, TETO + .05, ZF, ZP + E, FORRO); muro(cena, XB - E, XD, TETO, TETO + .05, ZP + E, ZE, TETOM);
  // tatame em pares de meia peça (.81 × .82 m), sem nunca juntar quatro cantos, e a soleira que o separa da tábua. A foto tem duas esteiras, cada uma
  // com a sua barra: cada tatame usa só a palha de uma delas, e a barra de pano verde é a nossa, nos dois lados compridos.
  {
    const L = (XD - XE) / 7, z0 = ZT + .05, F = (ZP - z0) / 3, PLANTA = ["AABCCDD", "EEBFGGH", "ZIIFJJH"], vistos = new Set();
    PLANTA.forEach((linha, f) => [...linha].forEach((c, k) => {
      if (vistos.has(c)) return; vistos.add(c);
      const lx = linha[k + 1] === c ? 2 : 1, lz = PLANTA[f + 1]?.[k] === c ? 2 : 1, dep = lz > lx, n = vistos.size, comp = (dep ? F * lz : L * lx) - .002, larg = (dep ? L : F) - .002;
      const t = grupo(cena, XE + (k + lx / 2) * L, 0, z0 + (f + lz / 2) * F, dep ? Math.PI / 2 : 0), palha = caixa(t, comp, .012, larg - .056, 0, 0, 0, TATAMI, 0), p = palha.geometry.attributes.position, uv = palha.geometry.attributes.uv;
      for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 1.8 + n * .377, (n % 2 ? .75 : .25) + p.getZ(i) / 1.8);
      palha.userData.uvPronto = true; for (const l of [-1, 1]) caixa(t, comp, .0128, .028, 0, 0, l * (larg / 2 - .014), HERI, 0);
    }));
    caixa(cena, XD - XE, .014, .05, (XE + XD) / 2, 0, ZT + .025, MADEIRA, .002);
  }
  // pilares nos cantos, a régua que corre na altura das portas (長押) e as ripas do forro
  for (const [x, z] of [[XE + .045, ZF + .045], [XD - .045, ZF + .045], [XE + .045, ZP - .045], [XD - .045, ZP - .045]]) caixa(cena, .09, TETO, .09, x, 0, z, MADEIRA, .004);
  caixa(cena, .022, .075, ZP - ZF - .18, XD - .011, 1.93, (ZF + ZP) / 2, MADEIRA, .003); caixa(cena, XD - VP[1] - .1, .075, .022, (XD + VP[1]) / 2 - .02, VH, ZP - .011, MADEIRA, .003);
  for (let x = XE + .48; x < XD - .1; x += .475) caixa(cena, .03, .028, ZP - ZF, x, TETO - .028, (ZF + ZP) / 2, MADEIRA, .003);
  // rodapés e moldura do teto da sala
  for (const [h, y] of [[.07, 0], [.04, TETO - .04]]) { caixa(cena, XD - XE, h, .014, (XE + XD) / 2, y, ZF + .007, MADEIRA, 0); caixa(cena, .014, h, ZP - ZF, XD - .007, y, (ZF + ZP) / 2, MADEIRA, 0); const w = (y ? XD : VP[0]) - XE; caixa(cena, w, h, .014, XE + w / 2, y, ZP - .007, MADEIRA, 0); }
  // batentes
  const batenteX = (x0, x1, z, h) => { for (const x of [x0, x1]) caixa(cena, .05, h, E + .04, x, 0, z, MADEIRA, .003); caixa(cena, x1 - x0 + .1, .05, E + .04, (x0 + x1) / 2, h - .004, z, MADEIRA, .003); }; // um fio abaixo da parede: rente, a luz gravada sai preta
  batenteX(...VP, ZP + E / 2, VH); for (const z of VB) caixa(cena, E + .04, VH, .05, XC - E / 2, 0, z, BRANCO, .003); caixa(cena, E + .04, .05, VB[1] - VB[0] + .1, XC - E / 2, VH - .004, (VB[0] + VB[1]) / 2, BRANCO, .003);

  // ---------- janela do poente: caixilho de madeira e vidro de desenho (型板ガラス), que deixa passar a luz e não a vista ----------
  { const { z0, z1, y0, y1 } = JANELA, zc = (z0 + z1) / 2, L = z1 - z0, H = y1 - y0, X = XD + E / 2;
    for (const z of [z0 - .02, z1 + .02]) caixa(cena, E + .05, H + .1, .05, X - .01, y0 - .05, z, MADEIRA, .003); caixa(cena, E + .05, .05, L + .09, X - .01, y1, zc, MADEIRA, .003); caixa(cena, E + .13, .03, L + .16, X - .045, y0 - .03, zc, MADEIRA, .004);
    const VISTA = pintar(512, 512, (g, w, h) => { // o que se adivinha do outro lado: céu, um telhado e uma árvore, borrados pelo vidro
      const c = g.createLinearGradient(0, 0, 0, h); (tarde ? [[0, "#ffe0a4"], [.55, "#ffc36c"], [1, "#d98f4c"]] : [[0, "#141b30"], [.6, "#2b2c42"], [1, "#4a3a34"]]).forEach(([p, k]) => c.addColorStop(p, k)); g.fillStyle = c; g.fillRect(0, 0, w, h);
      g.filter = "blur(16px)"; g.fillStyle = tarde ? "rgba(120,74,48,.55)" : "rgba(8,10,20,.7)"; g.beginPath(); g.moveTo(-40, 400); g.lineTo(150, 330); g.lineTo(330, 400); g.lineTo(330, 540); g.lineTo(-40, 540); g.fill(); g.beginPath(); g.arc(440, 330, 90, 0, 7); g.fill(); if (!tarde) { g.fillStyle = "rgba(255,190,110,.75)"; g.beginPath(); g.arc(250, 455, 26, 0, 7); g.fill(); } g.filter = "none";
      for (let i = 0; i < 2600; i++) { const x = Math.random() * w, y = Math.random() * h, r = 3 + Math.random() * 6; g.strokeStyle = Math.random() < .5 ? `rgba(255,255,255,${tarde ? .1 : .03})` : `rgba(60,30,10,${tarde ? .09 : .06})`; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, r, Math.random() * 6, Math.random() * 6 + 2); g.stroke(); }
    });
    const v = placa(cena, L, H, XD + E * .7, y0 + H / 2, zc, new THREE.MeshBasicMaterial({ map: VISTA })); v.rotation.y = -Math.PI / 2; v.receiveShadow = v.castShadow = false; v.name = "vidro";
    for (const [z, x] of [[z0 + L * .26, X - .012], [z1 - L * .26, X + .016]]) { const w = L * .52; for (const d of [-w / 2 + .018, 0, w / 2 - .018]) caixa(cena, .022, H, d ? .036 : .016, x, y0, z + d, CLARA, .002); for (const y of [0, H * .36, H * .68, H - .036]) caixa(cena, .0215, y && y < H * .9 ? .016 : .036, w, x, y0 + y, z, CLARA, .002); }
    const f = cano(cena, .008, .008, .012, X - .03, y0 + H * .45, zc, LATAO, 16); f.rotation.z = Math.PI / 2; }

  // ---------- varanda ----------
  muro(cena, XV - .06, XE - E, -.2, -.06, V0, V1, CONCRETO); muro(cena, XV - .06, XE - E, TETO, TETO + .12, V0, V1, CONCRETO); for (const z of [V0 - .06, V1]) muro(cena, XV - .06, XE - E, -.2, TETO, z, z + .06, mat(0xcfc9bd, .95));
  caixa(cena, .07, .05, V1 - V0, XV, 1.02, (V0 + V1) / 2, ACO, .012); caixa(cena, .04, .04, V1 - V0, XV, .02, (V0 + V1) / 2, ACO, .004); for (let z = V0 + .06; z < V1; z += .105) caixa(cena, .016, .98, .016, XV, .05, z, ACO, 0);
  caixa(cena, .05, .05, J1 - J0, XE - E / 2, 0, (J0 + J1) / 2, ACO, .003); caixa(cena, .08, .05, J1 - J0, XE - E / 2, JH - .04, (J0 + J1) / 2, ACO, .003); for (const z of [J0 + .02, J1 - .02]) caixa(cena, .08, JH, .04, XE - E / 2, 0, z, ACO, .003);
  const folha = (x, z) => { for (const d of [-.39, .39]) caixa(cena, .028, JH - .08, .045, x, .04, z + d, ACO, .003); for (const y of [.04, JH - .1]) caixa(cena, .028, .06, .8, x, y, z, ACO, .003); const v = placa(cena, .74, JH - .16, x, JH / 2, z, VIDRO); v.rotation.y = Math.PI / 2; v.receiveShadow = false; };
  folha(XE - .035, J1 - .43); folha(XE - .068, J1 - .47); // as duas folhas corridas para o mesmo lado: a passagem fica aberta
  // cortinas franzidas, abertas
  if (chuva) { // gotas paradas e escorridas do lado de fora da folha de vidro
    const gotas = pintar(512, 1024, (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 620; i++) { const x = Math.random() * w, y = Math.random() * h, r = .8 + Math.random() ** 3 * 4.2; const d = g.createRadialGradient(x - r * .3, y + r * .4, .2, x, y, r); d.addColorStop(0, "rgba(255,226,180,.75)"); d.addColorStop(.6, "rgba(190,196,214,.28)"); d.addColorStop(1, "rgba(20,22,34,.35)"); g.fillStyle = d; g.beginPath(); g.ellipse(x, y, r, r * 1.2, 0, 0, 7); g.fill(); if (r > 3.6) { const c = 40 + Math.random() * 150, e = g.createLinearGradient(0, y - c, 0, y); e.addColorStop(0, "rgba(200,206,222,0)"); e.addColorStop(1, "rgba(210,214,226,.22)"); g.fillStyle = e; g.fillRect(x - 1, y - c, 2, c); } } });
    const v = placa(cena, .74, JH - .16, XE - .068 - .004, JH / 2, J1 - .47, new THREE.MeshBasicMaterial({ map: gotas, transparent: true, depthWrite: false, side: THREE.DoubleSide })); v.rotation.y = Math.PI / 2; v.castShadow = v.receiveShadow = false;
  }
  const varao = cano(cena, .011, .011, 2.3, XE + .09, 0, (J0 + J1) / 2, ACO); varao.rotation.x = Math.PI / 2; varao.position.y = 2.16;
  for (const [z, L] of [[J0 - .16, .4], [J1 + .16, .46]]) { const geo = new THREE.PlaneGeometry(L, 2.06, 60, 14), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / L + .5) * Math.PI * 14) * .024); geo.computeVertexNormals(); const c = new THREE.Mesh(geo, mat(0x7d8f86, 1, 0, { side: THREE.DoubleSide })); c.rotation.y = Math.PI / 2; c.position.set(XE + .09, 1.11, z); c.castShadow = c.receiveShadow = true; cena.add(c); }
  // varal com roupa, condensadora do ar, vasos e chinelos
  for (const x of [-3.5, -3.3]) { const v = cano(cena, .013, .013, V1 - V0, x, 0, (V0 + V1) / 2, INOX); v.rotation.x = Math.PI / 2; v.position.y = 2.1; }
  const pano = (z, w, h, cor, x = -3.5) => { const geo = new THREE.PlaneGeometry(w, h, 16, 6), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 26 + z * 9) * .012 * (p.getY(i) < 0 ? 1.6 : .5)); geo.computeVertexNormals(); const o = new THREE.Mesh(geo, mat(cor, 1, 0, { side: THREE.DoubleSide })); o.rotation.y = Math.PI / 2; o.position.set(x, 2.1 - h / 2, z); cena.add(o); for (const d of [-w * .36, w * .36]) caixa(cena, .012, .05, .014, x, 2.08, z + d, VERMELHO, .003); };
  pano(2.42, .34, .62, 0xe8e4da); pano(2.82, .3, .5, 0x5f7fa3, -3.3);
  const cond = grupo(cena, -3.32, -.06, V1 - .22, Math.PI); caixa(cond, .72, .54, .27, 0, .05, 0, BRANCO, .02); for (const x of [-.25, .25]) caixa(cond, .06, .05, .27, x, 0, 0, ESCURO, 0); for (let i = 1; i < 6; i++) { const a = new THREE.Mesh(new THREE.TorusGeometry(i * .04, .004, 6, 36), ESCURO); a.position.set(-.12, .32, .14); cond.add(a); }
  const folhas = (pai, y, n, esc, r0 = .018) => { const fg = new THREE.PlaneGeometry(.055, .16, 4, 8), fp = fg.attributes.position; for (let i = 0; i < fp.count; i++) { const v = (fp.getY(i) + .08) / .16; fp.setX(i, fp.getX(i) * Math.sin(Math.PI * Math.min(1, v * .93 + .07)) ** .8); fp.setZ(i, -v * v * .07 + Math.abs(fp.getX(i)) * .35); fp.setY(i, v * .16); } fg.computeVertexNormals(); for (let i = 0; i < n; i++) { const a = i * 2.4, f = new THREE.Mesh(fg, VERDE); f.position.set(Math.cos(a) * r0, y + i * .004 * esc, Math.sin(a) * r0); f.rotation.set(0, Math.PI / 2 - a, 0); f.rotateX(1.05 - i * .055); f.scale.setScalar((.9 + (i % 4) * .15) * esc); f.castShadow = true; pai.add(f); } };
  const BARRO = mat(0xb8674a, .85), vaso = (x, y, z, e, n = 15) => { const v = grupo(cena, x, y, z); torno(v, [[0, 0], [.05 * e, 0], [.068 * e, .1 * e], [.072 * e, .11 * e], [.064 * e, .11 * e], [.06 * e, .09 * e], [0, .088 * e]], 0, 0, 0, BARRO); folhas(v, .09 * e, n, e, .018 * e); };
  vaso(-3.42, -.06, .3, 1.25);

  // ---------- sala: a cama, a televisão, o tripé e o banco vêm prontos (objetos3d.js) ----------
  const FX0 = -2.54, FX1 = -.62, FZ0 = 2.08, XM = (FX0 + FX1) / 2; // onde fica a cama

  // kotatsu: tampo, coberta que cai até o chão, almofadas e o que está em cima
  const KX = .3, KZ = 1.72, kot = grupo(cena, KX, 0, KZ), coberta = pintar(512, 512, (g, w, h) => { g.fillStyle = "#8e3f38"; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.strokeStyle = (x + y) % 2 ? "#e6c98f" : "#c98f62"; g.lineWidth = 4; for (const r of [28, 18, 8]) { g.beginPath(); g.arc(x * 64 + 32, y * 64 + 44, r, Math.PI, 0); g.stroke(); } } });
  // a coberta é um pano de verdade, simulado no Blender (coberta.glb); aqui, só o desenho
  const panos = { coberta: mat(0xffffff, 1, 0, { map: coberta, side: THREE.DoubleSide }) }; coberta.wrapS = coberta.wrapT = THREE.RepeatWrapping;
  caixa(kot, .84, .035, .84, 0, .385, 0, MADEIRA, .01);
  for (const [x, z, r, c] of [[-1.02, .12, .05, 0x3f5f56], [1.1, -.2, -.35, 0x3f5f56], [-.02, -.98, .16, 0xb98a3c]]) { const a = caixa(kot, .46, .075, .46, x, .012, z, real("tecido", c, 1.4), .037); a.rotation.y = r; }
  const tj = grupo(kot, .2, .42, .16); torno(tj, [[0, 0], [.05, 0], [.095, .04], [.1, .048], [.092, .046], [.046, .008], [0, .006]], 0, 0, 0, MADEIRA); for (const [x, y, z] of [[-.035, .035, .02], [.035, .035, .025], [0, .035, -.04], [.003, .078, .002]]) { const m = bola(tj, .031, x, y, z, LARANJA); m.scale.y = .82; cano(tj, .004, .004, .004, x, y + .0245, z, VERDE, 6); } // mexericas
  for (const [x, z] of [[-.27, .24], [.2, -.2]]) { const c = grupo(kot, x, .42, z); torno(c, [[0, 0], [.022, 0], [.03, .012], [.032, .06], [.029, .06], [.027, .013], [0, .01]], 0, 0, 0, mat(0x5a6f78, .35)); cano(c, .0275, .0275, .001, 0, .047, 0, mat(0x7c8432, .15)).castShadow = false; }
  const rev = caixa(kot, .21, .008, .28, -.29, .42, .02, mat(0xffffff, .5, 0, { map: pintar(420, 560, (g, w, h) => { g.fillStyle = "#e8c23a"; g.fillRect(0, 0, w, h); g.fillStyle = "#1c1a16"; g.font = `900 84px ${JP}`; g.fillText("写真生活", 26, 104); g.fillRect(90, 220, 240, 150); g.fillRect(170, 180, 80, 50); g.fillStyle = "#8d9299"; g.beginPath(); g.arc(210, 298, 62, 0, 7); g.fill(); g.fillStyle = "#18243a"; g.beginPath(); g.arc(210, 298, 42, 0, 7); g.fill(); g.fillStyle = "#b3322a"; g.font = `700 38px ${JP}`; g.fillText("特集 中古カメラ", 60, 470); }) }), .001); rev.rotation.y = .3;

  // televisão num móvel baixo, com videogame
  const tv = grupo(cena, .03, 0, ZP - .19, Math.PI);
  caixa(tv, .28, .015, .16, 0, .34, 0, PRETO, .005); caixa(tv, .05, .07, .03, 0, .35, -.02, PRETO, .004); caixa(tv, .78, .46, .035, 0, .4, 0, PRETO, .008);
  placa(tv, .745, .42, 0, .632, .0185, new THREE.MeshBasicMaterial({ map: pintar(960, 540, (g, w, h) => { // programa de viagem de trem
    const c = g.createLinearGradient(0, 0, 0, h); c.addColorStop(0, "#5da7dc"); c.addColorStop(.6, "#d8ecf2"); g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = "#6f8fb0"; g.beginPath(); g.moveTo(260, 330); g.lineTo(500, 110); g.lineTo(560, 110); g.lineTo(830, 330); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(500, 110); g.lineTo(560, 110); g.lineTo(610, 160); g.lineTo(560, 148); g.lineTo(528, 172); g.lineTo(492, 146); g.lineTo(450, 157); g.fill(); g.fillStyle = "#6fa04a"; g.fillRect(0, 325, w, 215); g.fillStyle = "#d8b83a"; for (let i = 0; i < 260; i++) g.fillRect(Math.random() * w, 400 + Math.random() * 140, 7, 5);
    g.fillStyle = "#e9e4d6"; g.fillRect(120, 300, 560, 74); g.fillStyle = "#c2442e"; g.fillRect(120, 342, 560, 18); g.fillStyle = "#24405a"; for (let i = 0; i < 12; i++) g.fillRect(138 + i * 45, 312, 32, 24); g.fillStyle = "rgba(20,24,40,.78)"; g.fillRect(40, 440, 640, 66); g.fillStyle = "#fff"; g.font = `700 40px ${JP}`; g.fillText("冬のローカル線 ひとり旅", 62, 487); g.font = "700 34px system-ui"; g.fillText(tarde ? "16:48" : "20:48", 838, 52); }) }));
  // ganchos com a bolsa de câmera e varal de fotos
  const gan = grupo(cena, .95, 1.72, ZP - .005, Math.PI); caixa(gan, .5, .08, .022, 0, 0, .011, MADEIRA, .005); for (let i = 0; i < 3; i++) cabo(gan, [[-.16 + i * .16, .05, .02], [-.16 + i * .16, .04, .06], [-.16 + i * .16, .01, .07], [-.16 + i * .16, .015, .095]], .005, ACO, 14);
  const bol = grupo(gan, 0, -.52, .11); caixa(bol, .26, .18, .11, 0, 0, 0, mat(0x5c5236, .95), .022); caixa(bol, .27, .1, .118, 0, .09, .002, mat(0x6b5f3f, .95), .02); caixa(bol, .03, .05, .01, 0, .075, .062, mat(0x4a2d1a, .7), .003); cabo(bol, [[-.12, .17, 0], [-.07, .4, -.03], [0, .53, -.04], [.07, .4, -.03], [.12, .17, 0]], .008, mat(0x3a3324, .95));
  const foto = (tipo) => pintar(420, 300, (g, w, h) => {
    const c = g.createLinearGradient(0, 0, 0, h); c.addColorStop(0, tipo === 1 ? "#d9d9d6" : "#8f8f8d"); c.addColorStop(1, "#f0efec"); g.fillStyle = c; g.fillRect(0, 0, w, h);
    if (tipo === 0) { g.fillStyle = "#f7f7f4"; g.beginPath(); g.arc(300, 85, 34, 0, 7); g.fill(); for (const [x, a, k] of [[210, 170, "#6d6d6b"], [90, 120, "#4d4d4c"], [360, 110, "#3d3d3c"]]) { g.fillStyle = k; g.beginPath(); g.moveTo(x - a * 1.7, h); g.lineTo(x, h - a); g.lineTo(x + a * 1.7, h); g.fill(); } }
    else if (tipo === 1) { g.fillStyle = "#3b3b3a"; g.beginPath(); g.moveTo(0, h); g.lineTo(185, 130); g.lineTo(235, 130); g.lineTo(w, h); g.fill(); g.fillStyle = "#1d1d1d"; g.fillRect(0, 20, 95, 260); g.fillRect(325, 0, 95, 280); g.fillRect(200, 122, 9, 40); g.beginPath(); g.arc(204, 116, 7, 0, 7); g.fill(); g.strokeStyle = "#222"; g.lineWidth = 2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(90, 40 + i * 9); g.quadraticCurveTo(210, 74 + i * 9, 330, 30 + i * 9); g.stroke(); } }
    else if (tipo === 2) { g.fillStyle = "#2a2a2a"; g.fillRect(0, 205, w, 95); g.fillStyle = "#575756"; g.fillRect(60, 95, 300, 115); g.fillStyle = "#e9e9e4"; for (let i = 0; i < 5; i++) g.fillRect(80 + i * 55, 118, 40, 38); g.fillStyle = "#111"; for (const x of [115, 305]) { g.beginPath(); g.arc(x, 212, 17, 0, 7); g.fill(); } }
    else { g.fillStyle = "#333"; g.fillRect(0, 230, w, 70); g.fillStyle = "#222"; for (const x of [110, 290]) g.fillRect(x, 70, 20, 190); g.fillRect(70, 62, 280, 18); g.fillRect(92, 104, 236, 12); }
  });
  const FOTOS = [0, 1, 2, 3].map(t => mat(0xffffff, .5, 0, { map: foto(t) }));
  // o mural de fotos, em cima da cama, fica em laboratorio3d.js
  // estante de livros baixa, com planta, daruma e gato da sorte
  const bx = grupo(cena, XD - .16, 0, 1.55, -Math.PI / 2); for (const x of [-.45, .45]) caixa(bx, .022, .78, .28, x, 0, 0, MADEIRA, .003); for (const y of [.04, .4, .77]) caixa(bx, .92, .022, .28, 0, y, 0, MADEIRA, .003); placa(bx, .9, .74, 0, .4, -.136, mat(0x4d3826, .9));
  const LOMBADAS = [0x8c2f2a, 0x2d4a63, 0xd8cfb8, 0x39583f, 0xc0862c, 0x26272b, 0xb9b2a2, 0x6b3d55].map(c => mat(c, .8)), OURO = mat(0xe9dfc4, .7); for (const y of [.062, .422]) for (let x = -.42, i = 0; x < (y < .1 ? .4 : .16); i++) { const l = .016 + (i * 7 % 5) * .005, h = .2 + (i * 5 % 7) * .014; const liv = caixa(bx, l, h, .19, x + l / 2, y, .01, LOMBADAS[(i * 3 + (y > .1)) % 8], .002); caixa(liv, l * .6, .012, .002, 0, h * .24, .096, OURO, 0); x += l + .002; }
  const FILME = [mat(0xe2b33a, .7), mat(0x3e7a4d, .7)]; for (let i = 0; i < 3; i++) caixa(bx, .13, .055, .13, .31 - (i % 2) * .008, .422 + i * .056, .02, FILME[i % 2], .004);
  const dar = grupo(bx, .02, .792, 0); torno(dar, [[0, 0], [.04, .003], [.055, .03], [.055, .06], [.045, .09], [.025, .108], [0, .113]], 0, 0, 0, VERMELHO); const rosto = bola(dar, .036, 0, .067, .027, mat(0xefdcc0, .7)); rosto.scale.set(1, .85, .8); for (const s of [-1, 1]) { const o = bola(dar, .0105, s * .014, .072, .052, LOUCA); o.scale.z = .5; if (s < 0) bola(dar, .0045, s * .014, .072, .057, PRETO); cabo(dar, [[s * .005, .088, .05], [s * .018, .092, .048], [s * .028, .085, .042]], .0024, PRETO, 8); } // um olho só: o desejo ainda não se realizou
  // o gato da sorte e a planta vêm prontos (objetos3d.js)
  const quadro = (pai, x, y, z, tipo, l = .42) => { const q = grupo(pai, x, y, z); caixa(q, l, l * .76, .02, 0, 0, .01, ESCURO, .003); placa(q, l - .03, l * .76 - .03, 0, l * .38, .0206, BRANCO); placa(q, l * .7, l * .5, 0, l * .38, .0212, FOTOS[tipo]); };
  for (const [x, t] of [[.32, 0], [-.18, 1]]) quadro(grupo(cena, x, 0, ZP, Math.PI), 0, 1.3, 0, t); quadro(cena, -2.05, 1.42, ZF, 2, .5);
  // relógio de parede e calendário
  const rel = grupo(cena, XD - .005, 1.86, 2.62, -Math.PI / 2); const ar0 = cano(rel, .14, .14, .03, 0, -.015, .015, MADEIRA, 48); ar0.rotation.x = Math.PI / 2; const mos = new THREE.Mesh(new THREE.CircleGeometry(.124, 48), mat(0xffffff, .4, 0, { map: pintar(512, 512, (g) => { g.fillStyle = "#f7f3e6"; g.fillRect(0, 0, 512, 512); g.translate(256, 256); g.fillStyle = "#222"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "600 52px system-ui"; for (let i = 1; i <= 12; i++) g.fillText(i, Math.sin(i * Math.PI / 6) * 196, -Math.cos(i * Math.PI / 6) * 196); g.lineCap = "round"; for (const [a, l, w] of [[(tarde ? 4.8 : 8.8) / 12, 105, 15], [48 / 60, 160, 9]]) { g.lineWidth = w; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(a * 6.283) * l, -Math.cos(a * 6.283) * l); g.stroke(); } }) })); mos.position.z = .031; rel.add(mos);
  const cal = grupo(cena, XD - .004, 1.15, 2.62, -Math.PI / 2); placa(cal, .3, .42, 0, .2, .002, mat(0xffffff, .8, 0, { map: pintar(480, 672, (g, w, h) => { g.fillStyle = "#fbf8ef"; g.fillRect(0, 0, w, h); const c = g.createLinearGradient(0, 0, 0, 290); c.addColorStop(0, "#27406e"); c.addColorStop(1, "#e59a86"); g.fillStyle = c; g.fillRect(0, 0, w, 290); g.fillStyle = "#51608f"; g.beginPath(); g.moveTo(30, 290); g.lineTo(215, 110); g.lineTo(262, 110); g.lineTo(450, 290); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(215, 110); g.lineTo(262, 110); g.lineTo(296, 142); g.lineTo(240, 156); g.lineTo(184, 141); g.fill(); g.fillStyle = "#1f1f1f"; g.font = `800 44px ${JP}`; g.fillText("12月", 24, 348); g.font = "600 27px system-ui"; for (let i = 0; i < 31; i++) { const k = i + 2; g.fillStyle = k % 7 === 0 ? "#c0392b" : "#333"; g.fillText(i + 1, 30 + k % 7 * 62, 410 + (k / 7 | 0) * 46); } }) }));
  // luminária redonda de papel
  cano(cena, .05, .05, .02, KX, TETO - .02, KZ, BRANCO); cano(cena, .003, .003, .16, KX, TETO - .18, KZ, ESCURO, 8); const papel = bola(cena, .19, KX, TETO - .33, KZ, tarde ? mat(0xf6ecd8, .9) : new THREE.MeshBasicMaterial({ color: 0xffeccb })); papel.scale.y = .8; papel.castShadow = false; for (let i = -4; i <= 4; i++) { const y = i * .033, r = .19 * Math.sqrt(Math.max(0, 1 - (y / .152) ** 2)), a = new THREE.Mesh(new THREE.TorusGeometry(r + .001, .0014, 6, 48), LATAO); a.rotation.x = Math.PI / 2; a.position.set(KX, TETO - .33 + y, KZ); cena.add(a); }

  // ---------- corredor e cozinha ----------
  const Z0 = 3.98, Z1 = 5.5, ZM = (Z0 + Z1) / 2, coz = grupo(cena, XD - .28, 0, ZM, -Math.PI / 2), L = Z1 - Z0;
  caixa(coz, L, .06, .5, 0, 0, -.02, ESCURO, 0); const CORPO = mat(0xd9cdb6, .5); caixa(coz, L, .54, .54, 0, .06, 0, CORPO, 0); caixa(coz, .22, .2, .54, -L / 2 + .11, .6, 0, CORPO, 0); caixa(coz, L - .75, .2, .54, .375, .6, 0, CORPO, 0); caixa(coz, L, .2, .04, 0, .6, .25, CORPO, 0);
  { const t = new THREE.Shape([[-L / 2, -.28], [L / 2, -.28], [L / 2, .3], [-L / 2, .3]].map(q => new THREE.Vector2(...q))); t.holes.push(new THREE.Path(arredondado(.46, .34, .045, 8).map(([x, z]) => new THREE.Vector2(x - .28, z + .02)).reverse()));
    const o = new THREE.Mesh(new THREE.ExtrudeGeometry(t, { depth: .035, bevelEnabled: false }).rotateX(Math.PI / 2), INOX); o.position.y = .835; o.castShadow = o.receiveShadow = true; coz.add(o); } for (let i = 0; i < 3; i++) { const w = L / 3; caixa(coz, w - .008, .7, .016, -L / 2 + w * (i + .5), .075, .276, CLARA, .004); caixa(coz, .13, .012, .02, -L / 2 + w * (i + .5), .71, .292, ACO, .004); }
  placa(coz, L, .72, 0, 1.195, -.274, AZULEJO).geometry.attributes.uv.array.forEach((v, i, a) => { a[i] = v * (i % 2 ? .9 : 1.9); });
  // fogão de duas bocas, com chaleira; pia, torneira, escorredor; panela de arroz e tábua
  const fog = grupo(coz, .48, .835, .02); fogao(fog, INOX, ACO);
  const cha = grupo(fog, .13, .078, 0); torno(cha, [[0, 0], [.075, 0], [.086, .02], [.08, .065], [.052, .098], [.03, .104], [0, .106]], 0, 0, 0, INOX); bola(cha, .01, 0, .115, 0, PRETO); cabo(cha, [[-.07, .04, 0], [-.105, .07, 0], [-.125, .1, 0]], .011, INOX, 12); cabo(cha, [[-.05, .09, 0], [-.045, .165, 0], [.045, .165, 0], [.05, .09, 0]], .006, PRETO, 24);
  const pia = grupo(coz, -.28, .836, .02); cuba(pia, .46, .34, .18, mat(0xc3c7ca, .32, .85), ESCURO); caixa(pia, .075, .022, .045, -.17, -.001, -.19, mat(0xe9c63f, 1), .005); caixa(pia, .075, .009, .045, -.17, .021, -.19, mat(0x3f7a4a, 1), .003); cabo(pia, [[0, 0, -.2], [0, .2, -.2], [0, .25, -.15], [0, .24, -.04], [0, .19, -.02]], .011, INOX, 30); caixa(pia, .06, .012, .014, .04, .1, -.2, INOX, .004);

  // a panela de arroz vem pronta (objetos3d.js)
  // armário de cima, exaustor, utensílios pendurados
  caixa(coz, .98, .56, .34, -.27, 1.62, -.1, mat(0xd9cdb6, .5), .004); for (const x of [-.515, -.025]) { caixa(coz, .482, .55, .014, x, 1.625, .076, CLARA, .004); caixa(coz, .012, .1, .02, x + (x < -.3 ? .2 : -.2), 1.66, .092, ACO, .003); }
  caixa(coz, .5, .26, .36, .49, 1.92, -.09, INOX, .006); caixa(coz, .54, .06, .46, .49, 1.86, -.04, INOX, .006);
  const bar = cano(coz, .006, .006, .8, -.27, 0, -.25, INOX, 12); bar.rotation.z = Math.PI / 2; bar.position.y = 1.5; [.18, .22, .16, .2].forEach((h, i) => { const x = -.55 + i * .16; caixa(coz, .012, h, .004, x, 1.49 - h, -.245, INOX, 0); if (i % 2) { const c = bola(coz, .034, x, 1.48 - h, -.24, INOX); c.scale.z = .4; } else caixa(coz, .06, .08, .004, x, 1.43 - h, -.245, i ? PRETO : INOX, .002); });
  caixa(coz, .6, .02, .04, -.27, 1.595, .02, new THREE.MeshBasicMaterial({ color: 0xfff6e0 }), 0);
  // tapete da cozinha, plafon, quadro de luz e interfone
  caixa(cena, .45, .008, 1.3, 2.12, 0, 4.7, mat(0x6f7f6a, 1), .003); for (const z of [4.55, 6.05]) { const p = cano(cena, .13, .13, .06, 2.05, TETO - .06, z, new THREE.MeshBasicMaterial({ color: 0xfff1d8 })); p.castShadow = false; cano(cena, .145, .145, .012, 2.05, TETO - .012, z, BRANCO); }
  caixa(cena, .02, .2, .15, XC + .01, 1.32, 5.12, BRANCO, .006); placa(cena, .1, .075, XC + .0205, 1.455, 5.12, PRETO).rotation.y = Math.PI / 2; caixa(cena, .03, .22, .36, XC + .015, 1.98, 5.9, BRANCO, .006);

  // ---------- entrada (玄関) ----------
  const YG = -DEGRAU, sap = grupo(cena, XC + .17, YG, 6.05, Math.PI / 2); caixa(sap, .86, 1.0, .32, 0, 0, 0, CLARA, .005); for (const x of [-.215, .215]) { caixa(sap, .42, .94, .014, x, .03, .162, MADEIRA, .004); caixa(sap, .012, .12, .02, x * .16, .5, .176, ACO, .003); }
  torno(sap, [[0, 0], [.03, 0], [.05, .05], [.045, .1], [.02, .15], [.024, .165], [.019, .165], [0, .13]], -.28, 1.0, 0, mat(0x2f5566, .25)); for (let i = 0; i < 4; i++) { const a = i * 1.7; cabo(sap, [[-.28, 1.14, 0], [-.28 + Math.cos(a) * .05, 1.3, Math.sin(a) * .05], [-.28 + Math.cos(a) * .12, 1.4 + i * .03, Math.sin(a) * .1]], .003, MADEIRA, 12); for (let k = 0; k < 5; k++) bola(sap, .011, -.28 + Math.cos(a) * (.05 + k * .016), 1.29 + k * (.026 + i * .006), Math.sin(a) * (.05 + k * .012), mat(0xf0b7c4, .8)); }
  torno(sap, [[0, 0], [.05, 0], [.08, .025], [.076, .025], [.047, .005], [0, .005]], .08, 1.0, .02, LOUCA); cabo(sap, [[.06, 1.012, .02], [.09, 1.02, .04], [.11, 1.012, .02]], .003, LATAO, 10);
  const sac = grupo(sap, .3, 1.0, 0, -.2); caixa(sac, .2, .24, .1, 0, 0, 0, mat(0xf5d21a, .7), .003); placa(sac, .17, .1, 0, .13, .0505, mat(0xffffff, .7, 0, { map: pintar(340, 200, (g, w, h) => { g.fillStyle = "#f5d21a"; g.fillRect(0, 0, w, h); g.fillStyle = "#15120c"; g.textAlign = "center"; g.font = `900 66px ${JP}`; g.fillText("カメラ森", w / 2, 92); g.font = "700 32px system-ui"; g.fillText("KAMERA MORI", w / 2, 150); }) })); cabo(sac, [[-.05, .24, .04], [-.04, .33, .03], [.04, .33, .03], [.05, .24, .04]], .004, ESCURO, 20);
  // os sapatos e as pantufas vêm prontos (objetos3d.js)
  for (const [d, c] of [[-.025, 0x2b3f63], [.03, 0xa33a33]]) { const g = grupo(cena, 2.8 + d, YG + .02, 6.42); g.rotation.z = -d * 3; cano(g, .03, .01, .6, 0, 0, 0, mat(c, .7), 10); cabo(g, [[0, .6, 0], [0, .74, 0], [.02, .78, 0], [.045, .75, 0]], .007, MADEIRA, 16); }
  const pf = grupo(cena, 2.25, YG, ZE - .02, Math.PI); caixa(pf, .96, 2.1, .05, 0, 0, 0, ACO, .004); caixa(pf, .86, 2.04, .045, 0, .01, .012, mat(0x3f5a55, .45, .3), .004); cano(pf, .012, .012, .012, 0, 1.45, .036, LATAO, 20).rotation.x = Math.PI / 2; caixa(pf, .05, .17, .016, .36, .92, .04, ACO, .006); const mac = cano(pf, .009, .009, .12, .31, .95, .075, ACO, 20); mac.rotation.z = Math.PI / 2; cano(pf, .022, .022, .02, .36, 1.18, .042, ACO, 24).rotation.x = Math.PI / 2; caixa(pf, .24, .035, .016, 0, .85, .038, ACO, .004); cabo(pf, [[.36, 1.32, .04], [.3, 1.3, .06], [.2, 1.31, .045]], .004, ACO, 14);
  const porta = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.2, .3), new THREE.MeshBasicMaterial({ visible: false })); porta.position.set(2.25, 1, ZE - .1); porta.userData.abre = "porta"; cena.add(porta);

  // ---------- banheiro de peça única ----------
  const BX = mat(0xf0efe9, .3), bz0 = ZP + E, bx1 = XC - E; for (const [w, h, x, z, r] of [[bx1 - XB, TETO, (XB + bx1) / 2, bz0 + .006, 0], [ZB - bz0, TETO, XB + .006, (bz0 + ZB) / 2, Math.PI / 2], [bx1 - XB, TETO, (XB + bx1) / 2, ZB - .006, Math.PI]]) placa(cena, w, h, x, h / 2, z, BX).rotation.y = r;
  muro(cena, XB, XC - E, -.06, .004, bz0, ZB, AZULEJO, .8); caixa(cena, E + .02, .03, VB[1] - VB[0], XC - E / 2, 0, (VB[0] + VB[1]) / 2, ACO, .003); muro(cena, XB, XC - E, 2.2, 2.24, bz0, ZB, BX);
  // a banheira e a pia vêm prontas; aqui, a água
  const bw = .74, bl = 1.38, agua = new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), mat(0x9fd0d2, .05, 0, { transparent: true, opacity: .75 })); agua.scale.set(.275, 1, .59); agua.position.set(XB + .38, .4, bz0 + .02 + bl / 2); cena.add(agua);
  // o patinho, o vaso sanitário, o papel, as escovas e a pasta vêm prontos (objetos3d.js)
  const chuv = grupo(cena, XB + bw / 2, 0, bz0 + .02); cano(chuv, .012, .012, 1.0, .2, 1.0, .05, INOX, 16); cabo(chuv, [[.2, 1.9, .05], [.2, 1.95, .1], [.2, 1.93, .16]], .01, INOX, 12); cano(chuv, .045, .02, .04, .2, 1.89, .17, INOX); cabo(chuv, [[0, .75, .04], [.06, .55, .1], [.18, .8, .1], [.2, 1.2, .07], [.2, 1.86, .1]], .006, INOX, 40); caixa(chuv, .26, .05, .05, 0, .74, .03, INOX, .01);
  const cv = cano(cena, .01, .01, bl, XB + bw, 0, bz0 + bl / 2, INOX, 12); cv.rotation.x = Math.PI / 2; cv.position.y = 1.95; { const geo = new THREE.PlaneGeometry(.34, 1.5, 40, 10), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 90) * .02); geo.computeVertexNormals(); const c = new THREE.Mesh(geo, mat(0xdfeaea, .7, 0, { side: THREE.DoubleSide, transparent: true, opacity: .9 })); c.rotation.y = Math.PI / 2; c.position.set(XB + bw, 1.2, bz0 + .19); cena.add(c); }
  // comando do vaso, na parede do fundo
  caixa(cena, .16, .075, .02, 1.125, .84, bz0 + .016, BRANCO, .006); [0, 1, 2].forEach(c => caixa(cena, .02, .02, .004, 1.085 + c * .04, .872, bz0 + .027, [mat(0x4c8fd0, .5), mat(0xe58aa0, .5), VERMELHO][c], 0));
  const lav = grupo(cena, .28, 0, ZB - .02, Math.PI);
  caixa(lav, .5, .64, .03, 0, 1.2, .012, ACO, .006); placa(lav, .46, .6, 0, 1.52, .0285, mat(0xcfdfe6, .02, 1)); caixa(lav, .5, .014, .12, 0, 1.13, .06, BRANCO, .004); torno(lav, [[0, 0], [.028, 0], [.032, .09], [.029, .09], [.026, .006], [0, .006]], -.16, 1.144, .06, mat(0x7fb0b8, .2));
  const lb = bola(cena, .09, .5, 2.14, 4.7, new THREE.MeshBasicMaterial({ color: 0xfffaf0 })); lb.castShadow = false; lb.scale.y = .6;
  // porta do banheiro aberta, encostada na parede de dentro
  caixa(cena, .035, 1.96, .7, XC - E - .03, .02, VB[1] + .02 - .72 - .36 + .0, BRANCO, .004);
  { // toalha de rosto, de algodão listrado, dobrada no varão e já usada: um lado mais comprido, com ondas
    const pano = mat(0xffffff, 1, 0, { side: THREE.DoubleSide, normalMap: real("tecido").normalMap, map: pintar(340, 620, (g, w, h) => { g.fillStyle = "#a9bfae"; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? "255,255,255" : "40,60,50"},.07)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 3); } g.fillStyle = "#f1ecdd"; for (const [y, a] of [[h - 96, 26], [h - 60, 8], [h - 42, 8]]) g.fillRect(0, y, w, a); g.strokeStyle = "rgba(60,80,66,.5)"; g.lineWidth = 3; g.strokeRect(3, 3, w - 6, h - 6); }) });
    for (const [L, x, y] of [[.62, .047, 1.268], [.5, .023, 1.328]]) { const geo = new THREE.PlaneGeometry(.34, L, 22, 14), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const v = .5 - p.getY(i) / L; p.setZ(i, (Math.sin(p.getX(i) * 34 + 1) * .008 + Math.sin(p.getX(i) * 71) * .003) * v * (x > .03 ? 1 : .4) + (x > .03 ? .008 * v : 0)); p.setX(i, p.getX(i) * (1 - .06 * v)); } geo.computeVertexNormals(); const o = new THREE.Mesh(geo, pano); o.rotation.y = Math.PI / 2; o.position.set(XC + x, y, 3.72); o.castShadow = o.receiveShadow = true; cena.add(o); }
  }
  const tb = cano(cena, .008, .008, .44, XC + .035, 0, 3.72, INOX, 12); tb.rotation.x = Math.PI / 2; tb.position.y = 1.57;

  // ---------- luz: só a da sala faz sombra; as outras são curtas, para não vazar pelas paredes ----------
  // (é a luz de quando não há luz gravada para a hora; ver luz-gravada.js)
  cena.add(new THREE.HemisphereLight(0xfff1dc, 0x5b4632, .72));
  const luz = (cor, f, d, x, y, z, q = 1.5) => { const l = new THREE.PointLight(cor, f, d, q); l.position.set(x, y, z); cena.add(l); return l; };
  const sol = luz(0xffe2b8, 5.2, 9, KX, TETO - .36, KZ); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.bias = -.002; sol.shadow.normalBias = .015; sol.shadow.camera.near = .25; sol.shadow.radius = 3;
  if (tarde) { // a lâmpada da sala apagada, e o sol baixo entrando pela janela do poente
    sol.intensity = 0; sol.castShadow = false; const s = new THREE.DirectionalLight(0xffb566, 7); s.position.copy(SOL).multiplyScalar(6).add(ALVO_DO_SOL); s.target.position.copy(ALVO_DO_SOL); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); Object.assign(s.shadow.camera, { left: -4, right: 4, top: 3, bottom: -3, near: .5, far: 14 }); s.shadow.bias = -.0006; s.shadow.normalBias = .012; cena.add(s, s.target);
  }
  luz(0xffe8c4, 2.4, 3.6, 2.05, TETO - .2, 5.0); luz(0xf4f8ff, 1.5, 2.4, .5, 1.95, 4.5); luz(0x8d8cff, 1.2, 3.4, XE - .5, 1.7, 1.4);

  // ---------- por onde dá para andar ----------
  const FORA = 99, solidos = [
    [XE - E, XE, -FORA, J0], [XE - E, XE, 1.34, FORA], [XE, VP[0], ZP, ZP + E], [VP[1], XD, ZP, ZP + E],                       // paredes, com os vãos
    [XC - E, XC, ZP, VB[0]], [XC - E, XC, VB[1], FORA], [XE, XB, ZP + E, FORA], [XB, XC, ZB, FORA],
    [XE, FX1, FZ0, ZP], [KX - .58, KX + .58, KZ - .58, KZ + .58], [-.6, .66, ZP - .36, ZP], [XD - .3, XD, 1.08, 2.02], [-2.5, -1.88, ZF, .44], // sala
    [XD - .58, XD, ZP, Z1 + .02], [XC, XC + .34, 5.6, 6.5], [XC, XC + .36, 3.4, 3.84], [2.68, XD, 6.3, ZE],                                                  // corredor e entrada
    [XB, XB + bw, ZP, bz0 + bl + .03], [.3, 1.06, ZP, bz0 + .32], [.6, 1.06, ZP, bz0 + .7], [-.1, 1.12, ZB - .45, ZB],                                             // banheiro
    [XV, -3.45, 2.56, V1], [-3.45, XE, 2.08, V1], [XV, -3.3, V0, .5],                                                                                      // varanda
  ];
  const dentro = (x, z, r) => x < XE - E / 2 ? x > XV + r + .04 && z > V0 + r && z < V1 - r : x < XD - r && z > ZF + r && z < ZE - r;
  // o piso desce na entrada e na varanda; a descida é uma rampa curta para a vista não pular
  const rampa = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a)));
  const chao = (x, z) => -DEGRAU * rampa(z, ZG - .1, ZG + .15) - .06 * rampa(-x, -XE, -XE + .2);
  // área que a mira pega para dormir (ela inteira)
  const cama = new THREE.Mesh(new THREE.BoxGeometry(FX1 - FX0, .62, ZP - FZ0), new THREE.MeshBasicMaterial({ visible: false }));
  cama.position.set(XM, .31, (FZ0 + ZP) / 2); cama.userData.abre = "cama"; cena.add(cama);
  return { solidos, dentro, chao, porta, cama, panos };
}
