// A oficina do Tanaka-san por dentro: uma lojinha de conserto de câmeras no térreo do prédio, com porta para a rua.
//
// É uma cena à parte, montada quando você entra (como a casa.js), e devolve as mesmas funções: o jogo.js move "camera",
// pergunta a livre() onde dá para pisar e a mirar() o que está no centro da tela. As regras ficam em assistencia.js.
//
//   porta e vitrine para a rua em z = 0; o balcão atravessa a sala; o Tanaka-san trabalha do lado de lá.
import * as THREE from "three";
import { criarVendedor } from "./vendedor.js";
import { miniatura } from "./casa.js";
import { porObjetos, OFICINA } from "./objetos3d.js";
import { porVidaDaOficina } from "./vida-oficina.js";
import { mat, caixa, cano, torno, bola, cabo, placa, grupo, muro, pintar, madeira, juntar } from "./formas3d.js";

const XE = -1.8, XD = 1.8, FUNDO = -4.3, TETO = 2.55;
const BALCAO = { z0: -2.55, z1: -2.0, x0: -1.05, x1: XD, alt: .98 };  // passagem para o lado de lá em x < x0, fechada por uma portinhola
const TANAKA = { x: .3, z: -2.92 };
const JP = `"Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif`;
const CORES = { camisa: 0x6f8f86, gola: 0x54716a, avental: 0x4a4038, calca: 0x39424e, sapato: 0x2a2624, cabelo: 0x2b2624, pele: 0xc98d68, rosado: 0xbf7058, oculos: 0x9a9a98 };

const escrito = (w, h, fundo, linhas, cor = "#222", borda) => pintar(w, h, g => {
  g.fillStyle = fundo; g.fillRect(0, 0, w, h); if (borda) { g.strokeStyle = borda; g.lineWidth = h * .04; g.strokeRect(h * .05, h * .05, w - h * .1, h - h * .1); }
  g.fillStyle = cor; g.textAlign = "center"; g.textBaseline = "middle"; const soma = linhas.reduce((s, l) => s + l[1], 0); let y = h * .08;
  for (const [t, e] of linhas) { const a = h * .84 * e / soma; g.font = `700 ${a * .74}px ${JP}`; g.fillText(t, w / 2, y + a / 2, w * .8); y += a; }
});

export function montarTecnica({ env, sombra = () => {}, dia = 1 }) {
  const cena = new THREE.Scene(); cena.environment = env; cena.environmentIntensity = .3; cena.background = new THREE.Color(0x0d1220);
  const camera = new THREE.PerspectiveCamera(68, innerWidth / innerHeight, .03, 60);
  camera.position.set(.95, 1.6, -.5); camera.lookAt(.25, 1.25, -3);
  const MAD = mat(0xffffff, .5, 0, { map: madeira([25, 42, 33]) }), CLARA = mat(0xffffff, .55, 0, { map: madeira([31, 40, 56]) }), ACO = mat(0xb9bcbf, .32, .9), PRETO = mat(0x1d1e21, .45, .1), LATAO = mat(0xb08a45, .35, .85),
    PAREDE = mat(0xddd3bd, .95), VERDE = mat(0x2f6b4a, .85), VERM = mat(0xa8382b, .5), PAPEL = mat(0xefe8d6, .95), VIDRO = mat(0x9fb6c8, .04, .2, { transparent: true, opacity: .13, depthWrite: false }), OPTICO = mat(0x27406a, .05, .7);
  const quadro = (tex, w, h, x, y, z, ry = 0, extra = {}) => { const o = placa(cena, w, h, x, y, z, mat(0xffffff, .8, 0, { map: tex, ...extra })); o.rotation.y = ry; return o; };

  // ---------- sala ----------
  const piso = pintar(512, 512, (g, w) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? `hsl(45,14%,${66 + Math.random() * 5}%)` : `hsl(150,16%,${29 + Math.random() * 4}%)`; g.fillRect(x * 128, y * 128, 128, 128); } for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? "30,25,20" : "255,250,235"},.09)`; g.fillRect(Math.random() * w, Math.random() * w, 1 + Math.random() * 9, 1.5); } });
  piso.wrapS = piso.wrapT = THREE.RepeatWrapping;
  muro(cena, XE, XD, -.05, 0, FUNDO, 0, mat(0xffffff, .38, 0, { map: piso }), 1.2);
  muro(cena, XE - .1, XE, 0, TETO, FUNDO, 0, PAREDE); muro(cena, XD, XD + .1, 0, TETO, FUNDO, 0, PAREDE); muro(cena, XE - .1, XD + .1, 0, TETO, FUNDO - .1, FUNDO, PAREDE);
  muro(cena, XE, XD, TETO, TETO + .05, FUNDO, 0, mat(0xe9e3d4, 1));
  // lambri de madeira até a altura do balcão
  for (const x of [XE + .012, XD - .012]) { caixa(cena, .024, 1.0, -FUNDO, x, 0, FUNDO / 2, MAD, 0); caixa(cena, .05, .035, -FUNDO, x, 1.0, FUNDO / 2, MAD, .004); for (let z = -.15; z > FUNDO; z -= .3) caixa(cena, .03, 1.0, .012, x, 0, z, MAD, 0); }
  // vigas do teto
  for (const z of [-1.35, -3.1]) caixa(cena, XD - XE, .12, .1, 0, TETO - .12, z, MAD, .004);

  // ---------- frente: porta de correr e vitrine, com a rua azulada lá fora ----------
  const PORTA = [.55, 1.45], JAN = [-1.5, .3];
  muro(cena, XE, JAN[0], 0, TETO, -.08, 0, PAREDE); muro(cena, JAN[0], JAN[1], 0, .72, -.08, 0, PAREDE); muro(cena, JAN[1], PORTA[0], 0, TETO, -.08, 0, PAREDE); muro(cena, PORTA[1], XD, 0, TETO, -.08, 0, PAREDE); muro(cena, JAN[0], JAN[1], 2.1, TETO, -.08, 0, PAREDE); muro(cena, ...PORTA, 2.1, TETO, -.08, 0, PAREDE);
  const rua = pintar(1024, 512, (g, w, h) => {
    const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, "#131a33"); d.addColorStop(.6, "#33365a"); d.addColorStop(1, "#24252c"); g.fillStyle = d; g.fillRect(0, 0, w, h);
    g.filter = "blur(2.5px)"; // a rua fica fora de foco
    for (let i = 0; i < 13; i++) { const x = i * 80, a = 170 + (i * 97) % 170; g.fillStyle = `hsl(228,18%,${13 + i % 4 * 3}%)`; g.fillRect(x, h - 110 - a, 78, a); for (let j = 0; j < 14; j++) if ((i * 7 + j * 5) % 3 === 0) { g.fillStyle = j % 2 ? "#ffcf87" : "#cfe6ea"; g.fillRect(x + 10 + (j % 3) * 22, h - 100 - a + 14 + (j / 3 | 0) * 32, 13, 17); } }
    g.filter = "blur(13px)"; for (const [x, c] of [[90, "#ff5a48"], [330, "#ffd34d"], [600, "#4dc3ff"], [860, "#ff7ab8"]]) { g.fillStyle = c; g.fillRect(x, h - 215, 60, 74); } g.filter = "none"; g.fillStyle = "#2c2d31"; g.fillRect(0, h - 90, w, 90);
  });
  const FORA = new THREE.MeshBasicMaterial({ map: rua, color: 0xbfc4d4 }); const paisagem = placa(cena, 7, 3.5, 0, 1.45, 1.6, FORA); paisagem.rotation.y = Math.PI; paisagem.receiveShadow = false;
  for (const x of [JAN[0], -.6, JAN[1]]) caixa(cena, .045, 1.4, .07, x, .71, -.04, MAD, .003);
  for (const y of [.7, 1.72, 2.08]) caixa(cena, JAN[1] - JAN[0] + .04, .04, .07, (JAN[0] + JAN[1]) / 2, y, -.04, MAD, .003);
  const vj = placa(cena, JAN[1] - JAN[0], 1.4, (JAN[0] + JAN[1]) / 2, 1.4, -.03, VIDRO); vj.material.side = THREE.DoubleSide; vj.receiveShadow = false;
  // o nome no vidro, visto do avesso por quem está dentro
  const nome = pintar(1024, 200, (g, w) => { g.clearRect(0, 0, w, 200); g.translate(w, 0); g.scale(-1, 1); g.fillStyle = "#f3e3b0"; g.textAlign = "center"; g.font = `800 120px ${JP}`; g.fillText("田中カメラ修理", w / 2, 140); });
  const adesivo = placa(cena, 1.5, .29, -.6, 1.9, -.045, mat(0xffffff, .7, 0, { map: nome, transparent: true, depthWrite: false })); adesivo.rotation.y = Math.PI; adesivo.receiveShadow = false;
  // porta: moldura de madeira, vidro e puxador; e o noren do lado de fora
  const xp = (PORTA[0] + PORTA[1]) / 2, lp = PORTA[1] - PORTA[0];
  for (const x of PORTA) caixa(cena, .06, 2.12, .11, x, 0, -.04, MAD, .004); caixa(cena, lp + .06, .06, .11, xp, 2.08, -.04, MAD, .004);
  for (const x of [PORTA[0] + .07, PORTA[1] - .07]) caixa(cena, .07, 2.05, .035, x, .01, -.055, CLARA, .003); for (const [y, h] of [[.01, .45], [1.05, .05], [1.98, .08]]) caixa(cena, lp - .1, h, .033, xp, y, -.055, CLARA, .003);
  const vp = placa(cena, lp - .16, 1.55, xp, 1.25, -.05, VIDRO); vp.receiveShadow = false; caixa(cena, .025, .22, .02, PORTA[0] + .07, .95, -.082, PRETO, .004);
  for (let i = 0; i < 3; i++) { const n = quadro(escrito(256, 420, "#27476b", [["修理屋"[i], 1]], "#f3ead2"), lp / 3 - .02, .44, PORTA[0] + lp / 6 + i * lp / 3, 1.83, .06); n.material.side = THREE.DoubleSide; }
  quadro(escrito(256, 128, "#f6f1df", [["営業中", 1.3], ["ABERTO", .7]], "#b3221a", "#b3221a"), .24, .12, xp + .02, 1.45, -.076, Math.PI);
  caixa(cena, .8, .012, .5, xp, 0, -.42, mat(0x3b3a38, 1), .004); // capacho
  // na soleira da vitrine: câmeras prontas para retirar
  const peitoril = caixa(cena, JAN[1] - JAN[0] + .1, .03, .3, (JAN[0] + JAN[1]) / 2, .72, -.2, MAD, .004);
  ["tlr", "rf", "medio", "slr"].forEach((f, i) => { const m = miniatura(f, i !== 3); m.position.set(-1.25 + i * .3, .75, -.2); m.rotation.y = Math.PI + (i - 1.5) * -.12; cena.add(m); });

  // ---------- balcão ----------
  const B = BALCAO, xb = (B.x0 + B.x1) / 2, zb = (B.z0 + B.z1) / 2, lb = B.x1 - B.x0;
  caixa(cena, lb, B.alt - .04, .03, xb, 0, B.z1 - .06, MAD, 0); caixa(cena, .03, B.alt - .04, B.z1 - B.z0 - .05, B.x0 + .03, 0, zb, MAD, 0); caixa(cena, lb + .03, .04, B.z1 - B.z0, xb - .015, B.alt - .04, zb, CLARA, .008);
  for (let i = 0; i < 5; i++) caixa(cena, lb / 5 - .07, B.alt - .28, .012, B.x0 + lb / 5 * (i + .5), .13, B.z1 - .04, CLARA, .004); // almofadas
  caixa(cena, B.x0 - XE - .03, .035, .4, (XE + B.x0) / 2, B.alt - .04, zb, CLARA, .006); // a portinhola levadiça
  quadro(escrito(640, 200, "#f5d21a", [["査定 · 修理", 1.2], ["AVALIAÇÃO E CONSERTO", .7]], "#15120c", "#15120c"), .78, .24, -.35, .6, B.z1 - .031);
  // tapete de corte, câmera desmontada, chaves e bandeja de parafusos
  const y0 = B.alt; caixa(cena, .62, .005, .36, .3, y0, zb, VERDE, 0);
  { const m = miniatura("rf", true); m.position.set(.3, y0 + .005, zb + .02); m.rotation.y = .25; cena.add(m); }
  [[.012, .008], [.02, .004], [.016, .01], [.026, .005], [.01, .012]].forEach(([r, h], i) => cano(cena, r, r, h, .43 + (i % 3) * .05, y0 + .005, zb - .08 + (i / 3 | 0) * .06, i % 2 ? LATAO : ACO, 24));
  for (let i = 0; i < 5; i++) { const g = grupo(cena, .06 + i * .018, y0 + .01, zb + .03, 0), h = cano(g, .0018, .0018, .075, 0, 0, 0, ACO, 8), c = cano(g, .0042, .0042, .05, 0, .075, 0, [VERM, LATAO, PRETO, ACO, OPTICO][i], 12); g.rotation.x = -Math.PI / 2; h.castShadow = c.castShadow = false; }
  caixa(cena, .16, .012, .1, .5, y0, zb + .16, ACO, .004);
  // bloco de recibos do lado do cliente
  caixa(cena, .15, .012, .21, -.82, y0, zb + .06, PAPEL, .001); { const p = caixa(cena, .008, .008, .14, -.72, y0 + .012, zb + .06, PRETO, .003); p.rotation.y = .4; }

  // ---------- atrás do balcão: painel de ferramentas, bancada e prateleiras ----------
  const furos = pintar(1024, 512, (g, w, h) => { g.fillStyle = "#5f7f77"; g.fillRect(0, 0, w, h); g.fillStyle = "#33463f"; for (let y = 16; y < h; y += 32) for (let x = 16; x < w; x += 32) { g.beginPath(); g.arc(x, y, 3.4, 0, 7); g.fill(); } });
  caixa(cena, 1.7, .78, .02, .3, 1.2, FUNDO + .02, mat(0xffffff, .8, 0, { map: furos }), 0);
  const zf = FUNDO + .045, ferro = (x, y, f) => f(grupo(cena, x, y, zf));
  for (let i = 0; i < 4; i++) ferro(-.38 + i * .17, 1.38, g => { const a = new THREE.Mesh(new THREE.TorusGeometry(.03 + i * .008, .007, 10, 32), i % 2 ? ACO : LATAO); a.castShadow = true; g.add(a); }); // anéis e chaves de lente
  ferro(.52, 1.36, g => { caixa(g, .26, .018, .008, 0, 0, 0, ACO, .001); for (const x of [-.1, -.02]) caixa(g, .012, .06, .008, x, -.05, 0, ACO, .001); }); // paquímetro
  ferro(.92, 1.38, g => { caixa(g, .02, .16, .015, 0, -.08, 0, MAD, .004); caixa(g, .07, .026, .024, 0, .08, 0, ACO, .003); });
  // bancada do fundo com gaveteiro, torno de relojoeiro e colimador
  caixa(cena, 2.55, .04, .42, .52, .84, FUNDO + .22, CLARA, .005); for (const x of [-.72, 1.76]) caixa(cena, .04, .84, .4, x, 0, FUNDO + .22, MAD, 0);
  for (let l = 0; l < 3; l++) for (let c = 0; c < 2; c++) { caixa(cena, .42, .24, .02, 1.05 + c * .45, .06 + l * .26, FUNDO + .42, MAD, .004); bola(cena, .014, 1.05 + c * .45, .18 + l * .26, FUNDO + .44, LATAO); }
  { const g = grupo(cena, -.35, .88, FUNDO + .24); caixa(g, .42, .03, .07, 0, 0, 0, ACO, .006); caixa(g, .08, .12, .08, -.15, .03, 0, mat(0x3f6d62, .45, .2), .012); caixa(g, .06, .08, .06, .15, .03, 0, mat(0x3f6d62, .45, .2), .01); const e = cano(g, .012, .012, .2, 0, 0, 0, ACO); e.rotation.z = Math.PI / 2; e.position.set(0, .09, 0); const d = cano(g, .032, .032, .02, 0, 0, 0, LATAO); d.rotation.z = Math.PI / 2; d.position.set(-.1, .09, 0); }
  { const g = grupo(cena, .95, .88, FUNDO + .22); caixa(g, .5, .025, .12, 0, 0, 0, PRETO, .006); for (const x of [-.14, .12]) caixa(g, .03, .1, .05, x, .025, 0, ACO, .004); const t = cano(g, .04, .04, .4, 0, 0, 0, mat(0x2d2f34, .35, .3)); t.rotation.z = Math.PI / 2; t.position.set(0, .16, 0); const o = cano(g, .052, .046, .07, 0, 0, 0, ACO); o.rotation.z = Math.PI / 2; o.position.set(-.22, .16, 0); } // colimador
  // prateleiras altas com as câmeras que esperam conserto, cada uma com a sua etiqueta amarela
  const FORMAS = ["slr", "tlr", "compacta", "rf", "medio", "dslr", "slr", "lente", "rf", "compacta", "slr", "medio"];
  const TAG = mat(0xf2d23c, .9);
  const fila = (x0, x1, y, z, salto = 0) => { const n = Math.floor((x1 - x0) / .21); for (let i = 0; i < n; i++) { const g = grupo(cena, x0 + .105 + i * (x1 - x0) / n, y, z, ((i * 5) % 7 - 3) * .07); g.add(miniatura(FORMAS[(i * 5 + salto) % 12], (i + salto) % 3 > 0)); const t = caixa(g, .035, .05, .001, .045, -.002, .055, TAG, 0); t.rotation.x = -.25; } };
  caixa(cena, 3.5, .025, .26, 0, 2.08, FUNDO + .14, MAD, .003); fila(-1.7, 1.7, 2.105, FUNDO + .14, 2);
  for (const x of [-1.5, -.5, .6, 1.5]) caixa(cena, .02, .14, .2, x, 1.94, FUNDO + .11, MAD, .003);

  // parede da direita, atrás do balcão: armário de gavetinhas de peças
  { const x = XD - .13, z0 = -4.0, z1 = -2.75; caixa(cena, .22, .9, z1 - z0, x, 1.05, (z0 + z1) / 2, mat(0x48604f, .6), .006); const rot = pintar(256, 128, g => { g.fillStyle = "#efe8d6"; g.fillRect(0, 0, 256, 128); g.fillStyle = "#333"; g.font = `700 60px ${JP}`; g.textAlign = "center"; g.fillText("ネジ", 128, 84); }), RT = mat(0xffffff, .9, 0, { map: rot });
    for (let l = 0; l < 7; l++) for (let c = 0; c < 9; c++) { const z = z0 + .075 + c * .1375, y = 1.075 + l * .124; caixa(cena, .012, .105, .12, x - .114, y, z, CLARA, .003); const e = placa(cena, .05, .025, x - .121, y + .07, z, RT); e.rotation.y = -Math.PI / 2; bola(cena, .007, x - .125, y + .028, z, LATAO); } }

  // ---------- lado do cliente ----------
  // esquerda: na parede, uma câmera em vista explodida dentro de uma moldura funda
  { const g = grupo(cena, XE + .05, 1.6, -1.05, Math.PI / 2); caixa(g, 1.25, .56, .02, 0, -.28, -.02, mat(0xf2ecdc, .95), 0); for (const [w, h, x, y] of [[1.31, .04, 0, .27], [1.31, .04, 0, -.31], [.04, .62, -.635, -.31], [.04, .62, .635, -.31]]) caixa(g, w, h, .09, x, y, .02, MAD, .003);
    const p = (geo, m, x, y, rx = Math.PI / 2) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, .03); o.rotation.x = rx; o.castShadow = o.receiveShadow = true; g.add(o); };
    caixa(g, .2, .09, .03, -.42, -.03, .01, mat(0x151516, .9), .008); caixa(g, .2, .035, .035, -.42, .11, .01, ACO, .006); caixa(g, .2, .02, .035, -.42, -.13, .01, ACO, .004); caixa(g, .05, .03, .03, -.42, .165, .01, ACO, .004);
    [[.045, .01, ACO], [.034, .012, OPTICO], [.05, .014, PRETO], [.038, .012, OPTICO], [.052, .016, LATAO], [.044, .014, PRETO], [.03, .012, OPTICO]].forEach(([r, h, m], i) => p(new THREE.CylinderGeometry(r, r, h, 36), m, -.22 + i * .115, .02 + (i % 2 ? -.01 : .01)));
    for (let i = 0; i < 22; i++) p(new THREE.CylinderGeometry(.004 + (i * 7 % 5) * .0024, .004 + (i * 7 % 5) * .0024, .006, i % 3 ? 6 : 16), i % 2 ? LATAO : ACO, -.2 + (i % 11) * .073, -.13 - (i / 11 | 0) * .055);
    const l = placa(g, .5, .06, .1, .19, -.008, mat(0xffffff, .9, 0, { map: escrito(1000, 120, "#f2ecdc", [["35mm · 214 部品 · 214 PEÇAS", 1]], "#4a3d2a") })); l.castShadow = false; }
  // direita: vitrine de lentes prontas para retirar, com cartazes em cima
  { const x = XD - .17, z = -1.35, L = 1.15; caixa(cena, .3, .5, L, x, 0, z, MAD, .004); for (const y of [.82, 1.14]) caixa(cena, .27, .008, L - .04, x, y, z, VIDRO, 0).castShadow = false; caixa(cena, .3, .03, L, x, 1.46, z, MAD, .004); for (const s of [-1, 1]) for (const d of [-.135, .135]) caixa(cena, .02, .96, .02, x + d, .5, z + s * (L / 2 - .01), LATAO, .002);
    const v = placa(cena, L, .95, x - .148, .98, z, VIDRO); v.rotation.y = -Math.PI / 2; v.receiveShadow = false;
    [.502, .83, 1.15].forEach((y, l) => { for (let i = 0; i < 5; i++) { const m = miniatura(l === 1 ? "lente" : FORMAS[(i * 5 + l * 3) % 12], i % 2 > 0); m.position.set(x, y, z - .42 + i * .21); m.rotation.y = -Math.PI / 2 + .1 * (i - 2); cena.add(m); } }); }
  quadro(escrito(360, 512, "#f6f1df", [["料金表", 1], ["PREÇOS", .55], ["査定 ¥500 + 5%", .6], ["上限 ¥8,000", .55], ["修理 要相談", .55]], "#23303a", "#23303a"), .36, .51, XD - .004, 1.86, -1.62, -Math.PI / 2);
  quadro(escrito(360, 512, "#1f6b4a", [["引取", 1], ["翌日", 1.3], ["PRONTO AMANHÃ", .5]], "#fdf6dc"), .34, .48, XD - .004, 1.84, -1.12, -Math.PI / 2);
  quadro(escrito(512, 360, "#fbfaf6", [["カメラ修理技能士", .9], ["田中 誠", 1.1], ["昭和56年", .6]], "#2a2622", "#b08a45"), .4, .28, XE + .03, 1.75, -2.45, Math.PI / 2);
  // relógio de parede
  { const g = grupo(cena, 1.38, 1.62, FUNDO + .02); const c = cano(g, .16, .16, .04, 0, 0, 0, MAD, 48); c.rotation.x = Math.PI / 2; c.position.set(0, 0, .02); const f = cano(g, .14, .14, .005, 0, 0, 0, PAPEL, 48); f.rotation.x = Math.PI / 2; f.position.set(0, 0, .042); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; caixa(g, .008, .02, .002, Math.sin(a) * .115, Math.cos(a) * .115 - .01, .046, PRETO, 0).rotation.z = -a; } const h = caixa(g, .01, .075, .003, 0, 0, .048, PRETO, 0), m = caixa(g, .007, .11, .003, 0, 0, .05, PRETO, 0); h.geometry.translate(0, .035, 0); h.position.y = m.position.y = 0; m.geometry.translate(0, .05, 0); h.rotation.z = -1.9; m.rotation.z = -3.7; }

  // ---------- luz ----------
  const ACESA = new THREE.MeshBasicMaterial({ color: 0xfff0cf });
  for (const x of [-.45, .95]) { cabo(cena, [[x, TETO, zb], [x, 2.12, zb]], .004, PRETO, 2); torno(cena, [[.03, .13], [.05, .12], [.15, .02], [.16, 0], [.15, .004], [.045, .11]], x, 2.0, zb, mat(0x2f5a4c, .4, .1, { side: THREE.DoubleSide })); const b = bola(cena, .035, x, 2.03, zb, ACESA); b.castShadow = false;
    const l = new THREE.SpotLight(0xffe2b4, 13, 5, 1.05, .6, 1.6); l.position.set(x, 2.02, zb); l.target.position.set(x, 0, zb); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -.0012; l.shadow.camera.near = .1; cena.add(l, l.target); }
  for (const z of [-.75, -3.55]) { caixa(cena, 1.2, .03, .09, 0, TETO - .03, z, PAPEL, .004); const t = caixa(cena, 1.14, .02, .03, 0, TETO - .055, z, ACESA, .008); t.castShadow = false; const l = new THREE.PointLight(0xfff1dc, 5.2, 0, 1.8); l.position.set(0, TETO - .3, z); cena.add(l); }
  const daRua = new THREE.PointLight(0x7f9dff, 1.6, 3.5, 2); daRua.position.set(-.6, 1.6, .5); cena.add(daRua);
  cena.add(new THREE.HemisphereLight(0xfff4e2, 0x4a4238, .55));

  const tecnico = criarVendedor({ cena, lugar: TANAKA, cores: CORES, avental: ["修理", "TANAKA"], visual: "tecnico", tarefas: ["trabalha", "trabalha", "coca"], ve: 1.75 });
  peitoril.receiveShadow = true;
  const maisObjetos = porVidaDaOficina({ cena, XE, XD, FUNDO, BALCAO, JAN, MAD, CLARA, ACO, PRETO, LATAO, dia }); // estante, fichas, revistas e as coisas da neta
  juntar(cena, [tecnico.no]); sombra();
  const pronto = porObjetos(cena, sombra, [...OFICINA, ...maisObjetos]); // caixa registradora, telefone, rádio, microscópio, ferramentas, banco, planta…

  // ---------- o que dá para mirar e onde dá para pisar ----------
  const alvo = (w, h, d, x, y, z, abre) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ visible: false })); o.position.set(x, y, z); o.userData.abre = abre; cena.add(o); return o; };
  tecnico.caixa.userData.abre = "tecnico";
  const alvos = [tecnico.caixa, alvo(lb, .35, B.z1 - B.z0, xb, B.alt + .02, zb, "tecnico"), alvo(lp, 2.1, .1, xp, 1.05, -.04, "saida")];
  const ray = new THREE.Raycaster(), CENTRO = new THREE.Vector2(); ray.far = 2.4;
  function mirar() { camera.updateMatrixWorld(); ray.setFromCamera(CENTRO, camera); const u = ray.intersectObjects(alvos)[0]?.object.userData; return u ? { abre: u.abre } : null; }
  const RAIO = .2, solidos = [[XE, XD, FUNDO, B.z1], [XE, XE + .42, -2, -.47], [XD - .32, XD, -1.93, -.77], [JAN[0] - .05, JAN[1] + .05, -.35, 0], [XD - .3, XD, -.66, 0]];
  const livre = (x, z) => x > XE + RAIO && x < XD - RAIO && z < -.1 - RAIO && !solidos.some(([a, b, c, d]) => x > a - RAIO && x < b + RAIO && z > c - RAIO && z < d + RAIO);
  return {
    tecnica: true, cena, camera, pronto, mirar, livre, chao: () => 0, tecnico, lugarDaPorta: new THREE.Vector3(1, 1.5, 0),
    andar: (dt) => tecnico.andar(dt, camera),
    roda(dy) { camera.fov = Math.max(26, Math.min(68, camera.fov + dy * .03)); camera.updateProjectionMatrix(); },
    redimensionar() { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); },
  };
}
