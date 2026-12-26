// A mesa de trabalho no quarto, ao lado da estante: começa quase vazia e ganha cada ferramenta que você compra.
// Olhar para a mesa e clicar abre a bancada; no notebook, abre a venda online (userData.abre).
import * as THREE from "three";
import { mat, caixa, cano, torno, bola, cabo, placa, grupo, pintar, juntar } from "./formas3d.js";
import { real, tamanhoReal } from "./materiais-casa.js";

export const LUGAR = { x: 2.13, z: .02 };       // centro da mesa no quarto
export const MESA = { larg: 1.36, fundo: .62, alt: .75 };

export function montarMesa(ferramentas = []) {
  const g = new THREE.Group(); g.position.set(LUGAR.x, 0, LUGAR.z);
  const tem = (id) => ferramentas.includes(id), Y = MESA.alt;
  const MAD = real("madeira-clara", 0xd0a070), ACO = mat(0xc4c8cc, .28, .9), ESCURO = mat(0x1c1d20, .5, .2), GRAFITE = mat(0x3b3e43, .45, .5);
  const BORRACHA = mat(0x18181a, .95), CLARO = mat(0xe9e5da, .45), LATAO = mat(0xc9a24d, .3, .9), VIDRO = mat(0x9fc4d8, .05, .1, { transparent: true, opacity: .45 });
  const VERMELHO = mat(0xb5342a, .45), AMARELO = mat(0xe0a92a, .45), AZUL = mat(0x2c5f93, .5);

  // ---- mesa: tampo grosso, pés, travessas e gaveteiro ----
  caixa(g, MESA.larg, .036, MESA.fundo, 0, Y - .036, 0, MAD, .006);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) caixa(g, .05, Y - .036, .05, sx * .635, 0, sz * .265, MAD, .005);
  caixa(g, 1.22, .07, .02, 0, Y - .108, -.265, MAD); for (const sx of [-1, 1]) caixa(g, .02, .07, .48, sx * .635, Y - .108, 0, MAD);
  const gav = grupo(g, .4, 0, 0); caixa(gav, .38, .56, .48, 0, .1, -.01, MAD, .005);
  for (let i = 0; i < 3; i++) { caixa(gav, .36, .172, .016, 0, .112 + i * .182, .238, MAD, .004); const p = cano(gav, .006, .006, .11, 0, .15 + i * .182, .262, ACO); p.rotation.z = Math.PI / 2; for (const s of [-1, 1]) { const h = cano(gav, .004, .004, .02, s * .045, .195 + i * .182, .254, ACO); h.rotation.x = Math.PI / 2; } }
  // ---- painel perfurado na parede ----
  const furos = pintar(1024, 512, (p, W, H) => { p.fillStyle = "#cdb590"; p.fillRect(0, 0, W, H); for (let y = 16; y < H; y += 32) for (let x = 16; x < W; x += 32) { p.fillStyle = "#4b3b28"; p.beginPath(); p.arc(x, y, 4.5, 0, 7); p.fill(); p.strokeStyle = "rgba(255,245,220,.5)"; p.beginPath(); p.arc(x, y + 1, 5, .3, 2.8); p.stroke(); } });
  const PZ = -.285; caixa(g, 1.32, .66, .016, 0, 1.0, PZ - .012, MAD, .004); placa(g, 1.28, .62, 0, 1.33, PZ - .003, mat(0xffffff, .85, 0, { map: furos }));

  // ---- tapete de corte com a grade ----
  const mestre = tem("mestre"), TL = mestre ? .74 : .5, TF = mestre ? .42 : .34;
  const grade = pintar(1024, 640, (p, W, H) => {
    p.fillStyle = mestre ? "#27517c" : "#235743"; p.fillRect(0, 0, W, H); p.strokeStyle = "rgba(235,240,215,.5)";
    for (let i = 0; i <= 28; i++) { p.lineWidth = i % 4 ? .7 : 2; const x = 32 + i * (W - 64) / 28; p.beginPath(); p.moveTo(x, 32); p.lineTo(x, H - 32); p.stroke(); if (i <= 16) { const y = 32 + i * (H - 64) / 16; p.beginPath(); p.moveTo(32, y); p.lineTo(W - 32, y); p.stroke(); } }
  });
  caixa(g, TL, .004, TF, -.16, Y, .08, BORRACHA, .0018); const tp = placa(g, TL - .008, TF - .008, -.16, Y + .0045, .08, mat(0xffffff, .85, 0, { map: grade })); tp.rotation.x = -Math.PI / 2;
  if (mestre) { cabo(g, [[-.5, Y + .008, .25], [-.44, Y + .02, .3], [-.36, Y + .008, .27], [-.28, Y + .012, .3], [-.2, Y + .01, .26]], .0025, ESCURO); const pul = new THREE.Mesh(new THREE.TorusGeometry(.03, .005, 8, 32), AZUL); pul.position.set(-.17, Y + .01, .255); pul.rotation.x = Math.PI / 2; pul.castShadow = true; g.add(pul); }

  // ---- luminária articulada ----
  const lum = grupo(g, -.57, Y, -.2);
  torno(lum, [[0, 0], [.072, 0], [.074, .008], [.07, .016], [.02, .022], [.014, .04], [0, .042]], 0, 0, 0, GRAFITE);
  const j1 = [0, .05, 0], j2 = [-.03, .36, -.01], j3 = [.17, .53, .09];
  for (const [a, b] of [[j1, j2], [j2, j3]]) for (const s of [-.009, .009]) cabo(lum, [[a[0], a[1], a[2] + s], [b[0], b[1], b[2] + s]], .0038, ACO, 1);
  for (const j of [j1, j2, j3]) { const n = cano(lum, .012, .012, .032, j[0], j[1] - .016, j[2], GRAFITE); n.rotation.x = Math.PI / 2; }
  const cup = grupo(lum, ...j3); cup.rotation.set(.35, 0, .3);
  torno(cup, [[.018, .02], [.024, .012], [.028, -.02], [.05, -.05], [.075, -.095], [.072, -.095], [.047, -.05], [.024, -.02]], 0, 0, 0, mat(0x2f6b57, .35, .1, { side: THREE.DoubleSide }));
  const lampada = bola(cup, .024, 0, -.062, 0, new THREE.MeshBasicMaterial({ color: 0xfff0cc })); lampada.castShadow = false;
  const luz = new THREE.SpotLight(0xffdca8, 3.2, 2.2, 1.0, .7, 1.6); luz.position.set(-.38, Y + .44, -.08); luz.target.position.set(-.14, Y, .1); luz.castShadow = true; luz.shadow.mapSize.set(1024, 1024); luz.shadow.bias = -.0006; luz.shadow.normalBias = .004; luz.shadow.camera.near = .06; luz.shadow.camera.far = 2; g.add(luz, luz.target);

  // ---- câmera aberta sobre o tapete, com as peças separadas na bandeja ----
  const cam = grupo(g, -.18, Y + .005, .06, .25), COURO = mat(0x141415, .92);
  caixa(cam, .138, .052, .036, 0, .012, 0, COURO, .008); caixa(cam, .14, .013, .037, 0, 0, 0, ACO, .004); caixa(cam, .14, .016, .037, 0, .062, 0, ACO, .005);
  const prisma = new THREE.Mesh(new THREE.CylinderGeometry(.014, .031, .024, 4), ACO); prisma.rotation.y = Math.PI / 4; prisma.scale.z = .78; prisma.position.set(0, .09, 0); prisma.castShadow = true; cam.add(prisma);
  for (const [x, r, h] of [[-.052, .0095, .008], [.036, .0085, .007], [.056, .0075, .009]]) { cano(cam, r, r, h, x, .078, 0, GRAFITE, 24); cano(cam, r * .8, r, .0015, x, .078 + h, 0, ACO, 24); }
  const boca = grupo(cam, 0, .038, .018); boca.rotation.x = Math.PI / 2; // encaixe da lente, sem a lente: dá para ver o espelho
  torno(boca, [[.021, 0], [.029, 0], [.029, .006], [.025, .008], [.021, .008], [.021, 0]], 0, 0, 0, ACO); const esp = placa(cam, .032, .026, 0, .038, .02, mat(0x7d8d99, .06, 1)); esp.rotation.x = -.5;
  const lente = grupo(g, -.04, Y + .005, .16); torno(lente, [[0, 0], [.027, 0], [.029, .004], [.029, .012], [.031, .013], [.031, .028], [.029, .03], [.028, .042], [.024, .042], [.022, .036], [0, .036]], 0, 0, 0, ESCURO); for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283, f = caixa(lente, .0025, .012, .0025, Math.cos(a) * .0312, .0145, Math.sin(a) * .0312, BORRACHA, 0); f.rotation.y = -a; f.castShadow = false; }
  const vl = bola(lente, .022, 0, .034, 0, mat(0x3b4a78, .04, .5)); vl.scale.y = .2;
  const band = grupo(g, -.33, Y + .005, .17, -.12); torno(band, [[0, 0], [.046, 0], [.05, .012], [.047, .012], [.043, .003], [0, .003]], 0, 0, 0, ACO);
  for (let i = 0; i < 11; i++) { const a = i * 2.4, r = .008 + i * .0028; const p = cano(band, .0026, .0026, .002, Math.cos(a) * r, .0035, Math.sin(a) * r, i % 3 ? ACO : LATAO, 12); cano(band, .0011, .0011, .004, p.position.x, .0055, p.position.z, LATAO, 8); }
  // ---- kit básico: chave, pinça, soprador, pano e lanterna ----
  const chave = (pai, x, y, z, m, h = .15) => { const q = grupo(pai, x, y, z); torno(q, [[0, 0], [.006, .001], [.0075, .008], [.0065, .02], [.0075, .05], [.0055, .06], [0, .061]], 0, h - .061, 0, m, 12); cano(q, .0018, .0018, h - .06, 0, 0, 0, ACO, 10); return q; };
  const ch = chave(g, .06, Y + .012, .24, VERMELHO); ch.rotation.set(0, .5, Math.PI / 2);
  const pinca = grupo(g, .0, Y + .007, .285, .15); for (const s of [-1, 1]) { const p = caixa(pinca, .12, .002, .005, 0, 0, s * .004, ACO, 0); p.rotation.y = s * .055; }
  const sop = grupo(g, -.42, Y, -.04); torno(sop, [[0, 0], [.02, .002], [.027, .02], [.026, .04], [.012, .06], [.0045, .068], [.003, .1], [0, .1]], 0, 0, 0, mat(0x222428, .7)); caixa(g, .085, .006, .07, -.46, Y, .09, mat(0xd8b7a8, .98), .003); caixa(g, .08, .005, .065, -.457, Y + .006, .088, mat(0xe2c5b8, .98), .0024);

  // ---- notebook ----
  const nb = grupo(g, .43, Y, .06, -.32);
  caixa(nb, .31, .013, .215, 0, 0, 0, ACO, .006);
  const teclado = pintar(620, 430, (p, W, H) => { p.fillStyle = "#b9bdc1"; p.fillRect(0, 0, W, H); p.fillStyle = "#1c1d20"; for (let l = 0; l < 5; l++) for (let k = 0; k < 14; k++) p.fillRect(26 + k * 41, 24 + l * 42, 36, 36); p.fillRect(26, 234, 160, 26); p.fillRect(190, 234, 225, 26); p.fillRect(420, 234, 175, 26); p.fillStyle = "#a9adb2"; p.fillRect(205, 285, 210, 125); });
  const tc = placa(nb, .3, .205, 0, .0135, 0, mat(0xffffff, .5, .2, { map: teclado })); tc.rotation.x = -Math.PI / 2;
  const site = pintar(900, 580, (p, W, H) => {
    p.fillStyle = "#f6f3ec"; p.fillRect(0, 0, W, H); p.fillStyle = "#b8412a"; p.fillRect(0, 0, W, 74); p.fillStyle = "#fff"; p.font = "700 34px system-ui, sans-serif"; p.fillText("カメラ市場", 28, 49); p.fillRect(280, 18, 430, 40); p.fillStyle = "#8a8174"; p.font = "20px system-ui, sans-serif"; p.fillText("Buscar câmera ou lente", 298, 45);
    const precos = ["¥18,500", "¥42,000", "¥9,800", "¥76,300", "¥24,000", "¥31,200", "¥12,400", "¥55,000"];
    precos.forEach((v, k) => { const x = 28 + k % 4 * 214, y = 100 + (k / 4 | 0) * 238; p.fillStyle = "#e4dece"; p.fillRect(x, y, 198, 146); p.fillStyle = k % 3 ? "#26272a" : "#a9abad"; p.fillRect(x + 42, y + 52, 114, 58); p.fillRect(x + 80, y + 36, 40, 20); p.fillStyle = "#55585e"; p.beginPath(); p.arc(x + 100, y + 82, 25, 0, 7); p.fill(); p.fillStyle = "#1a2536"; p.beginPath(); p.arc(x + 100, y + 82, 16, 0, 7); p.fill(); p.fillStyle = "#b8412a"; p.font = "700 24px system-ui, sans-serif"; p.fillText(v, x, y + 178); p.fillStyle = "#9b9384"; p.fillRect(x, y + 192, 150, 8); });
  });
  const tampa = grupo(nb, 0, .012, -.104); tampa.rotation.x = -.3; caixa(tampa, .31, .205, .007, 0, 0, 0, ACO, .003); placa(tampa, .3, .195, 0, .1025, .0037, ESCURO); placa(tampa, .286, .182, 0, .104, .0041, new THREE.MeshBasicMaterial({ map: site }));
  cabo(g, [[.57, Y + .006, .02], [.64, Y + .006, -.05], [.62, Y + .006, -.2], [.62, Y - .1, -.3]], .003, ESCURO);
  // caneca de chá
  const can = grupo(g, .6, Y, .23); torno(can, [[0, 0], [.028, 0], [.036, .012], [.038, .07], [.035, .07], [.033, .014], [0, .008]], 0, 0, 0, mat(0x6d7f77, .35)); const cha = cano(can, .034, .034, .001, 0, .056, 0, mat(0x6f7a2c, .15)); cha.castShadow = false;

  // ---- o que você compra ----
  const F = {
    limpeza() { // frascos, cotonetes e espátulas de sensor
      const f = grupo(g, .08, Y, -.2); torno(f, [[0, 0], [.025, 0], [.027, .004], [.027, .075], [.012, .092], [.012, .1], [0, .1]], 0, 0, 0, mat(0x79b4d4, .08, 0, { transparent: true, opacity: .75 })); cano(f, .0135, .0135, .022, 0, .098, 0, CLARO, 20); const rot = cano(f, .0274, .0274, .04, 0, .02, 0, CLARO); rot.castShadow = false;
      const p = grupo(g, .15, Y, -.215); torno(p, [[0, 0], [.024, 0], [.025, .055], [.0235, .055], [.0225, .003], [0, .003]], 0, 0, 0, VIDRO); for (let i = 0; i < 12; i++) { const a = i * 2.4, q = grupo(p, Math.cos(a) * .011, .004, Math.sin(a) * .011); q.rotation.set(Math.sin(a) * .14, 0, -Math.cos(a) * .14); cano(q, .0011, .0011, .07, 0, 0, 0, CLARO, 6); const b = bola(q, .003, 0, .072, 0, CLARO); b.scale.y = 1.6; }
    },
    chaves() { // suporte com chaves de precisão, chave de anéis e ventosa
      caixa(g, .34, .018, .034, -.42, 1.4, PZ + .017, MAD, .003);
      [VERMELHO, AMARELO, AZUL, ESCURO, VERMELHO, AMARELO, AZUL].forEach((m, k) => chave(g, -.56 + k * .046, 1.36 - (k % 3) * .008, PZ + .022, m, .13));
      const an = grupo(g, -.42, 1.24, PZ + .012); caixa(an, .15, .009, .004, 0, 0, 0, ACO, .001); for (const s of [-1, 1]) { caixa(an, .012, .05, .005, s * .045, -.042, .002, ACO, .001); cano(an, .006, .006, .006, s * .045, -.001, .004, LATAO, 6).rotation.x = Math.PI / 2; }
      torno(g, [[0, .05], [.008, .048], [.008, .02], [.022, .004], [.024, 0], [0, .006]], -.26, 1.235, PZ + .012, BORRACHA);
    },
    eletronica() { // multímetro com pontas e estação de solda
      const m = grupo(g, -.26, Y, -.2, .15); m.rotation.x = -.28; caixa(m, .085, .155, .032, 0, .004, 0, AMARELO, .012); caixa(m, .073, .143, .034, 0, .01, .0005, ESCURO, .009);
      placa(m, .058, .033, 0, .125, .0182, mat(0xffffff, .3, 0, { map: pintar(256, 146, (p, W, H) => { p.fillStyle = "#a9b89a"; p.fillRect(0, 0, W, H); p.fillStyle = "#1d2419"; p.font = "700 92px ui-monospace, monospace"; p.fillText("1.53", 14, 108); }) }));
      const dial = cano(m, .02, .022, .008, 0, .058, .018, GRAFITE); dial.rotation.x = Math.PI / 2; caixa(m, .004, .03, .004, 0, .05, .0265, CLARO, 0);
      for (const [s, cor] of [[-1, VERMELHO], [1, ESCURO]]) { cabo(g, [[-.26 + s * .018, Y + .03, -.175], [-.27 + s * .03, Y + .006, -.12], [-.3 + s * .07, Y + .005, -.1], [-.27 + s * .06, Y + .008, -.05]], .0022, cor); const pt = cano(g, .0035, .005, .075, -.262 + s * .062, Y + .005, -.02, cor, 12); pt.rotation.set(Math.PI / 2, 0, s * .2); }
      const e = grupo(g, -.05, Y, -.22); caixa(e, .1, .075, .11, 0, 0, 0, AZUL, .006); placa(e, .045, .02, -.018, .052, .0556, new THREE.MeshBasicMaterial({ map: pintar(180, 80, (p, W, H) => { p.fillStyle = "#1a0705"; p.fillRect(0, 0, W, H); p.fillStyle = "#ff5a3c"; p.font = "700 62px ui-monospace, monospace"; p.fillText("350", 32, 62); }) })); const kn = cano(e, .009, .01, .01, .03, .045, .058, ESCURO, 20); kn.rotation.x = Math.PI / 2;
      const mola = []; for (let i = 0; i <= 64; i++) { const a = i / 64 * 6.283 * 7; mola.push([.085 + i / 64 * .035, .035 + i / 64 * .05 + Math.sin(a) * .012, .02 + Math.cos(a) * .012]); } cabo(e, mola, .0012, ACO, 220); caixa(e, .05, .01, .06, .09, 0, .02, GRAFITE, .003); const fe = cano(e, .008, .0065, .085, .14, .066, .02, AZUL, 16); fe.rotation.z = -.61; cabo(e, [[.165, .143, .02], [.19, .13, -.01], [.13, .06, -.06], [.04, .02, -.05]], .0028, ESCURO);
    },
    lupa() { // microscópio estéreo
      const m = grupo(g, .19, Y, -.05, -.25); caixa(m, .15, .018, .19, 0, 0, .02, CLARO, .008); cano(m, .036, .036, .003, 0, .018, .055, ESCURO); cano(m, .011, .011, .26, 0, .018, -.05, ACO); caixa(m, .046, .05, .055, 0, .15, -.045, CLARO, .008);
      for (const s of [-1, 1]) { const k = cano(m, .015, .015, .018, s * .032, .166, -.045, GRAFITE); k.rotation.z = Math.PI / 2; }
      caixa(m, .06, .05, .1, 0, .18, .02, CLARO, .014); torno(m, [[0, 0], [.02, 0], [.024, .006], [.024, .03], [.03, .034], [.03, .05], [0, .05]], 0, .135, .055, GRAFITE); const cab = grupo(m, 0, .222, .04); cab.rotation.x = .75; caixa(cab, .07, .03, .036, 0, 0, 0, CLARO, .01);
      for (const s of [-1, 1]) torno(cab, [[0, 0], [.0125, 0], [.0125, .035], [.016, .037], [.017, .058], [.013, .062], [.011, .058], [0, .057]], s * .021, .024, 0, ESCURO);
    },
    obturador() { // testador na parede, com sensor e mostrador
      const t = grupo(g, -.08, 1.4, PZ + .03); caixa(t, .24, .12, .05, 0, 0, 0, GRAFITE, .006); placa(t, .15, .062, -.03, .074, .0256, new THREE.MeshBasicMaterial({ map: pintar(480, 200, (p, W, H) => { p.fillStyle = "#06140b"; p.fillRect(0, 0, W, H); p.fillStyle = "#54e08a"; p.font = "700 88px ui-monospace, monospace"; p.fillText("1/1000", 26, 92); p.font = "36px ui-monospace, monospace"; p.fillText("real 0.98 ms", 30, 160); }) }));
      for (let i = 0; i < 3; i++) { const b = cano(t, .008, .008, .006, .075 + (i % 2) * .024, .088 - i * .024, .027, [VERMELHO, CLARO, AMARELO][i], 20); b.rotation.x = Math.PI / 2; } for (let i = 0; i < 4; i++) cano(t, .0035, .0035, .004, -.09 + i * .03, .022, .026, ACO, 12).rotation.x = Math.PI / 2;
      cabo(g, [[.0, 1.41, PZ + .05], [.03, 1.25, PZ + .06], [-.02, 1.1, PZ + .04], [.0, 1.04, PZ + .035]], .0028, ESCURO); caixa(g, .035, .03, .022, 0, 1.015, PZ + .03, ESCURO, .004);
    },
    optica() { // colimador na prateleira do painel
      caixa(g, .46, .018, .13, .4, 1.36, PZ + .066, MAD, .004); for (const s of [-1, 1]) caixa(g, .014, .07, .1, .4 + s * .19, 1.29, PZ + .052, ACO, .003);
      const c = grupo(g, .4, 1.378, PZ + .07); caixa(c, .24, .012, .07, 0, 0, 0, GRAFITE, .004); for (const s of [-1, 1]) caixa(c, .022, .045, .05, s * .075, .01, 0, GRAFITE, .005);
      const t = torno(c, [[0, 0], [.024, 0], [.026, .004], [.026, .05], [.03, .055], [.03, .22], [.036, .226], [.036, .275], [.032, .275], [.031, .262], [0, .262]], -.15, .072, 0, CLARO); t.rotation.z = -Math.PI / 2; const v = cano(c, .031, .031, .001, .1125, .0715, 0, mat(0x35506e, .04, .6)); v.rotation.z = Math.PI / 2; const oc = cano(c, .013, .016, .03, -.165, .057, 0, ESCURO); oc.rotation.z = Math.PI / 2; for (const s of [-1, 1]) cano(c, .007, .007, .018, s * .075, .1, 0, LATAO, 16);
    },
    mestre() { // organizador de gavetinhas com peças
      const o = grupo(g, .4, 1.045, PZ + .06); caixa(o, .46, .19, .11, 0, 0, 0, AZUL, .005);
      for (let l = 0; l < 3; l++) for (let k = 0; k < 6; k++) { const x = -.188 + k * .0752, y = .009 + l * .06; caixa(o, .069, .053, .008, x, y, .054, mat(0xdfe8ea, .1, 0, { transparent: true, opacity: .72 }), .003); caixa(o, .024, .006, .008, x, y + .03, .061, CLARO, .002); caixa(o, .05, .02, .004, x, y + .004, .0485, [LATAO, ACO, ESCURO][(k + l) % 3], 0); }
    },
  };
  for (const id of ferramentas) F[id]?.();

  // caixas invisíveis para a mira
  const area = (w, h, d, x, y, z, abre) => { const a = caixa(g, w, h, d, x, y, z, new THREE.MeshBasicMaterial({ visible: false }), 0); a.castShadow = a.receiveShadow = false; a.userData.abre = abre; return a; };
  g.userData.alvos = [area(.36, .24, .3, .43, Y, .04, "online"), area(MESA.larg, .05, MESA.fundo, 0, Y - .04, 0, "bancada"), area(1.3, .9, .26, 0, Y, -.17, "bancada")];
  return juntar(tamanhoReal(g), g.userData.alvos);
}
