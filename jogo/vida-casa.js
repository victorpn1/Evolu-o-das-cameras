// Quem mora aqui saiu há pouco. A história, em quatro cantos: ficou até tarde consertando uma câmera (bancada), dormiu demais e jogou
// o edredom para o lado (cama), comeu uma mexerica anotando o que ia procurar na loja (kotatsu) e saiu tropeçando nas pantufas (entrada).
// Enquanto estava fora, passaram o carteiro e a encomenda de mexericas da mãe; na parede, o que ficou de quem morou aqui antes, que também fotografava.
// Nada disso é enfeite solto: peça nova entra se couber na história. Os panos (edredom, coberta, cachecol) saem de ferramentas/casa/panos.py.
import * as THREE from "three";
import { mat, caixa, cano, torno, bola, cabo, placa, grupo, pintar } from "./formas3d.js";
import { real } from "./materiais-casa.js";
import { abrir } from "./objetos3d.js";
import { porGeladeira } from "./cozinha-casa.js";
import { JANELA, SALA } from "./apartamento.js";

const JP = `"Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif`, MAO = `"Segoe Print","Bradley Hand",cursive`;
const decalque = (w, h, desenha) => mat(0xffffff, .95, 0, { map: pintar(w, h, desenha), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
// mancha grande sobre o chão ou a parede: malha fina, para a luz gravada acompanhar o que está embaixo
const mancha = (...a) => { const o = placa(...a), [, w, h] = a; o.geometry = new THREE.PlaneGeometry(w, h, Math.ceil(w / .05), Math.ceil(h / .05)); return o; };
const deitar = (o, giro = 0) => { o.rotation.set(-Math.PI / 2, 0, giro); return o; };
// pano que balança: o pé anda mais que a cabeça (uv.y = 1 no varão)
const BRISA = { value: 0 };
export function balanca(m, quanto) {
  m.onBeforeCompile = (s) => { s.uniforms.brisa = BRISA; s.vertexShader = "uniform float brisa;\n" + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>\n float solto = 1.0 - uv.y; transformed.x += solto * solto * ${quanto.toFixed(3)} * ( .55 + .45 * sin( brisa * .31 ) ) * ( sin( brisa * 1.3 + position.z * 3.0 ) + .5 * sin( brisa * 2.9 + position.z * 7.0 ) );`); };
  m.customProgramCacheKey = () => `brisa${quanto}`; return m;
}

export function porVida(cena, { hora = "noite", panos = {}, aoPor = null } = {}) {
  const v = new THREE.Group(); cena.add(v); const moveis = [], mexe = [], { XD, ZP, XC, ZE, DEGRAU } = SALA, T = .42, tarde = hora === "tarde";
  const solto = (o) => { moveis.push(o); return o; };
  const PRETO = mat(0x1d1c1b, .5), COURO = mat(0x5a3620, .75), ACO = mat(0xbfc2c5, .3, .9), LARANJA = mat(0xe8871e, .55), CASCA = mat(0xef9a3a, .8, 0, { side: THREE.DoubleSide }), LOUCA = mat(0xe9ebe6, .25), PAPELAO = mat(0xb98d5c, .95), BRANCO = mat(0xf4efe2, .85);

  // ---------- kotatsu: a mexerica pela metade, o caderno e os óculos ----------
  const cad = grupo(v, .22, T, 1.5, -.14), folha = (lado) => pintar(420, 600, (g, w, h) => {
    g.fillStyle = "#f6f0e0"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(70,100,140,.25)"; for (let y = 70; y < h; y += 38) { g.beginPath(); g.moveTo(20, y); g.lineTo(w - 20, y); g.stroke(); }
    g.fillStyle = "#27324d"; g.font = `30px ${MAO}`; (lado ? ["Hoje na Mori:", "50 mm f/1.4 ?", "olhar o junk!", "", "não gastar", "tudo..."] : ["rolo 14", "pagode, 6h30", "f/8    1/125", "trem  tremeu", ""]).forEach((s, i) => g.fillText(s, 34, 100 + i * 76));
    if (!lado) { g.strokeStyle = "#27324d"; g.lineWidth = 3; g.strokeRect(70, 440, 260, 120); g.beginPath(); g.moveTo(80, 552); g.lineTo(190, 470); g.lineTo(300, 552); g.stroke(); } else { g.strokeStyle = "#b8432f"; g.lineWidth = 5; g.beginPath(); g.ellipse(140, 242, 125, 32, -.05, 0, 6.5); g.stroke(); }
  });
  caixa(cad, .3, .004, .21, 0, 0, 0, COURO, .001);
  for (const l of [0, 1]) { const geo = new THREE.PlaneGeometry(.145, .205, 12, 1).rotateX(-Math.PI / 2), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const u = l ? (p.getX(i) + .0725) / .145 : (.0725 - p.getX(i)) / .145; p.setY(i, .008 + Math.sin(Math.min(1, u * 1.25) * Math.PI) * .009); } geo.computeVertexNormals(); const f = new THREE.Mesh(geo, mat(0xffffff, .9, 0, { map: folha(l), side: THREE.DoubleSide })); f.position.x = l ? .0735 : -.0735; f.castShadow = f.receiveShadow = true; cad.add(f); }
  const can = cano(cad, .0045, .0045, .125, 0, 0, 0, mat(0x23406e, .3), 16); can.rotation.set(Math.PI / 2, 0, .9); can.position.set(.1, .023, .06);
  const oc = grupo(cad, -.075, .017, -.02, .5); for (const x of [-.032, .032]) { const a = new THREE.Mesh(new THREE.TorusGeometry(.024, .0017, 8, 32), PRETO); a.position.set(x, .018, 0); a.rotation.x = -.25; a.castShadow = true; oc.add(a); cabo(oc, [[x * 1.78, .026, 0], [x * 1.85, .02, -.06], [x * 1.7, .004, -.115]], .0015, PRETO, 14); } cabo(oc, [[-.009, .024, 0], [0, .028, .002], [.009, .024, 0]], .0015, PRETO, 8);
  const pr = grupo(v, .6, T, 1.66); torno(pr, [[0, 0], [.034, 0], [.062, .012], [.06, .014], [.033, .004], [0, .004]], 0, 0, 0, LOUCA);
  for (let i = 0; i < 6; i++) { const a = i * .62 + .3, g = bola(pr, .017, Math.cos(a) * .011 - .012, .018, Math.sin(a) * .011, LARANJA); g.scale.set(.95, .9, .42); g.rotation.y = -a + Math.PI / 2; }
  for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.024, 10, 8, i * 1.256, 1.05, Math.PI * .42, Math.PI * .5), CASCA); s.position.set(.031, .03, .012); s.rotation.set(.35 * Math.cos(i), 0, .35 * Math.sin(i)); s.castShadow = true; pr.add(s); }
  deitar(placa(v, .2, .14, .56, T + .0006, 1.48, decalque(400, 280, (g) => { g.strokeStyle = "rgba(60,34,18,.4)"; g.lineWidth = 5; g.beginPath(); g.arc(120, 150, 58, .4, 5.7); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(205, 120, 56, 1, 6.6); g.stroke(); })));

  // ---------- cama: o livro aberto de bruços; o despertador (objetos3d.js) foi parar no chão ----------
  const li = grupo(v, -1.98, .535, 2.38, .5); for (const s of [-1, 1]) { const c = caixa(li, .108, .003, .172, s * .052, .017, 0, mat(0x2d4a63, .8), .001); c.rotation.z = -s * .3; const m = caixa(li, .1, .006, .162, s * .049, .011, 0, BRANCO, .001); m.rotation.z = -s * .3; }
  // o carregador, da tomada até o travesseiro, sem o telefone
  cabo(v, [[-2.7, .28, 1.98], [-2.66, .26, 1.98], [-2.62, .02, 1.98], [-2.4, .016, 1.93], [-2.2, .02, 2.02], [-2.16, .3, 2.1], [-2.15, .57, 2.2], [-2.05, .55, 2.3]], .0022, BRANCO, 60); caixa(v, .03, .05, .03, -2.735, .255, 1.98, BRANCO, .006);

  // ---------- bancada: bolas de papel que erraram o cesto, bilhete no painel ----------
  for (const [x, z, r] of [[2.62, .74, .026], [2.42, .56, .022], [2.8, .62, .025]]) { const g = new THREE.IcosahedronGeometry(r, 3), p = g.attributes.position, q = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { q.fromBufferAttribute(p, i); q.multiplyScalar(1 + .16 * Math.sin(q.x * 330 + x * 9) * Math.sin(q.y * 290) + .12 * Math.sin(q.z * 410 + 2)); p.setXYZ(i, q.x, q.y, q.z); } g.computeVertexNormals(); const o = new THREE.Mesh(g, BRANCO); o.position.set(x, x > 2.7 ? .24 : r * .9 + .012, z); o.castShadow = o.receiveShadow = true; v.add(o); }
  const bi = placa(v, .076, .076, 2.56, 1.47, -.262, mat(0xffffff, .85, 0, { map: pintar(200, 200, (g, w, h) => { g.fillStyle = "#f4d94a"; g.fillRect(0, 0, w, h); g.fillStyle = "#2c2a22"; g.font = `34px ${MAO}`; ["falta a", "molinha", "do espelho!"].forEach((s, i) => g.fillText(s, 12, 58 + i * 48)); }) })); bi.rotation.z = .06;

  // ---------- de quem morou aqui antes: o arame de secar filme, com dois pregadores, e a marca clara de um quadro grande no reboco ----------
  {
    const a = grupo(v, 0, 1.9, ZP - .014), ARAME = mat(0x8f8a80, .4, .8), PREGO = mat(0x5f5a52, .5, .7), PINHO = mat(0xc9a673, .85), mola = mat(0xa9acae, .35, .85), cai = (x) => -.035 * (1 - (x / .56) ** 2);
    for (const x of [-.56, .56]) { const p = cano(a, .0022, .0022, .022, x, 0, .004, PREGO, 10); p.rotation.x = Math.PI / 2; p.position.y = 0; cano(a, .0045, .0045, .0016, x, 0, -.007, PREGO, 14).rotation.x = Math.PI / 2; }
    cabo(a, [[-.56, 0, -.004], ...[-.4, -.2, 0, .2, .4].map(x => [x, cai(x), -.004]), [.56, 0, -.004]], .0011, ARAME, 40); cabo(a, [[.56, 0, -.004], [.575, -.012, -.002], [.57, -.03, .002]], .0011, ARAME, 10);
    for (const [x, t] of [[-.31, .06], [.12, -.1]]) { const g = grupo(a, x, cai(x) + .012, -.004); g.rotation.z = t; for (const l of [-1, 1]) { const q = caixa(g, .0095, .068, .0042, 0, -.052, l * .0034, PINHO, .001); q.rotation.x = l * .05; } const m = cano(g, .0032, .0032, .012, 0, 0, 0, mola, 12); m.rotation.z = Math.PI / 2; m.position.y = -.006; }
    mancha(v, .52, .68, XD - .0015, 1.34, 2.62, decalque(520, 680, (g, w, h) => { // o reboco que a moldura protegeu do sol e do cigarro
      g.filter = "blur(5px)"; g.fillStyle = "rgba(255,250,236,.42)"; g.fillRect(18, 18, w - 36, h - 36); g.strokeStyle = "rgba(120,88,52,.2)"; g.lineWidth = 9; g.strokeRect(14, 14, w - 28, h - 28); g.filter = "none";
      g.fillStyle = "rgba(40,28,18,.8)"; g.beginPath(); g.arc(w / 2 + 6, 34, 4.5, 0, 7); g.fill(); g.fillStyle = "rgba(90,66,40,.25)"; g.beginPath(); g.ellipse(w / 2 + 6, 52, 4, 18, 0, 0, 7); g.fill();
    })).rotation.y = -Math.PI / 2;
  }
  // tatame desbotado onde o sol bate há anos, e gasto onde sempre se senta
  const claro = (g, w, h) => { const d = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2.05); d.addColorStop(0, "rgba(238,218,160,.55)"); d.addColorStop(1, "rgba(238,218,160,0)"); g.fillStyle = d; g.fillRect(0, 0, w, h); };
  deitar(mancha(v, 1.7, 1.0, 1.75, .0135, 1.65, decalque(256, 256, claro))); deitar(mancha(v, .9, .55, .28, .0135, 1.0, decalque(256, 256, claro)));

  porGeladeira(grupo(v, 2.665, 0, 3.68, -Math.PI / 2));
  // ---------- cozinha: louça de molho, pano na porta do armário, arroz no timer ----------
  const lz = grupo(v, 2.6, .6585, 4.38); torno(lz, [[0, 0], [.03, 0], [.062, .045], [.059, .046], [.028, .005], [0, .005]], .0, 0, .05, mat(0x35506e, .25)); const tig = torno(lz, [[0, 0], [.026, 0], [.05, .04], [.047, .041], [.024, .005], [0, .005]], .06, .012, -.05, LOUCA); tig.rotation.set(.35, 0, .2);
  for (const d of [0, .012]) { const h = cano(lz, .0028, .0018, .22, 0, 0, 0, mat(0x7a2f22, .4), 8); h.rotation.set(Math.PI / 2 - .12, 0, .5 + d * 8); h.position.set(.0 + d, .045, .03); }
  { const geo = new THREE.PlaneGeometry(.24, .4, 24, 8), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 58) * .006 * (1.2 - p.getY(i) * 2)); geo.computeVertexNormals(); const o = new THREE.Mesh(geo, mat(0xffffff, 1, 0, { side: THREE.DoubleSide, map: pintar(240, 400, (g, w, h) => { g.fillStyle = "#eee8da"; g.fillRect(0, 0, w, h); g.fillStyle = "#3f6286"; for (const y of [300, 322, 352]) g.fillRect(0, y, w, y > 340 ? 6 : 12); }) })); o.rotation.y = -Math.PI / 2; o.position.set(2.352, .55, 4.74); o.castShadow = o.receiveShadow = true; v.add(o); }
  const acesa = bola(v, .0035, 2.637, .93, 4.8, new THREE.MeshBasicMaterial({ color: 0xffa030 })); acesa.castShadow = false;
  const veu = pintar(128, 256, (g, w, h) => { g.filter = "blur(9px)"; g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 13; g.beginPath(); g.moveTo(64, h - 24); g.bezierCurveTo(14, 180, 112, 128, 58, 84); g.bezierCurveTo(34, 58, 78, 44, 66, 26); g.stroke(); });
  const vapor = solto(grupo(cena, 2.77, 1.06, 4.8)); const veus = [0, 1, 2].map(() => { const p = new THREE.Mesh(new THREE.PlaneGeometry(.07, .22), new THREE.MeshBasicMaterial({ map: veu, transparent: true, depthWrite: false, opacity: 0, side: THREE.DoubleSide })); vapor.add(p); return p; });
  mexe.push((t, cam) => veus.forEach((p, i) => { const f = (t * .16 + i / 3) % 1; p.position.set(Math.sin(t * .9 + i * 2) * .008, .03 + f * .16, Math.cos(t * .7 + i) * .006); p.scale.set(.7 + f * .9, .6 + f * .7, 1); p.material.opacity = Math.sin(f * Math.PI) * .32; if (cam) p.rotation.y = Math.atan2(cam.position.x - 2.77, cam.position.z - 4.8) + (i - 1) * .3; }));

  // ---------- corredor: a caixa de mexericas que a mãe mandou ----------
  const cx = grupo(v, XC + .19, .002, 3.62, .05), w = .3, d = .4, h = .2; for (const s of [-1, 1]) { caixa(cx, .005, h, d, s * w / 2, 0, 0, PAPELAO, 0); caixa(cx, w, h, .005, 0, 0, s * d / 2, PAPELAO, 0); const a = caixa(cx, .15, .004, d, 0, 0, 0, PAPELAO, 0); a.rotation.z = s * -.75; a.position.set(s * (w / 2 + .055), h - .05, 0); } caixa(cx, w, .005, d, 0, .002, 0, PAPELAO, 0);
  const rotulo = placa(cx, .2, .13, 0, .1, d / 2 + .0035, mat(0xffffff, .9, 0, { map: pintar(400, 260, (g, W, H) => { g.fillStyle = "#b98d5c"; g.fillRect(0, 0, W, H); g.fillStyle = "#c4461f"; g.font = `900 104px ${JP}`; g.textAlign = "center"; g.fillText("みかん", W / 2, 130); g.font = `700 44px ${JP}`; g.fillText("愛媛  5kg", W / 2, 206); }) })); rotulo.castShadow = false; const r2 = rotulo.clone(); r2.position.set(w / 2 + .0035, .1, 0); r2.rotation.y = Math.PI / 2; cx.add(r2);
  for (let i = 0; i < 21; i++) { const a = i % 4, b = (i / 4) | 0, m = bola(cx, .033, -.105 + a * .07 + (b % 2) * .012, .13 + ((i * 7) % 3) * .006 + (i > 15 ? .045 : 0), -.155 + (b % 5) * .076 + (i > 15 ? .03 : 0), LARANJA); m.scale.y = .82; cano(cx, .004, .004, .003, m.position.x, m.position.y + .026, m.position.z, mat(0x4d6b35, .8), 6); }
  const nota = placa(cx, .1, .14, .03, .215, .06, mat(0xffffff, .9, 0, { side: THREE.DoubleSide, map: pintar(200, 280, (g, W, H) => { g.fillStyle = "#fbf6e8"; g.fillRect(0, 0, W, H); g.fillStyle = "#3a3a4a"; g.font = `30px ${MAO}`; ["Come fruta,", "menos", "miojo!", "", "beijo,", "mãe"].forEach((s, i) => g.fillText(s, 18, 48 + i * 40)); }) })); nota.rotation.set(-Math.PI / 2 + .25, 0, .3);

  // ---------- entrada: o que o carteiro passou pela fresta da porta ----------
  const carta = (x, z, giro, l, a, desenha, y = 0) => { const o = caixa(v, l, .0025, a, x, -DEGRAU + .001 + y, z, mat(0xf2ecdf, .85), .0006); o.rotation.y = giro; const p = deitar(placa(v, l - .002, a - .002, x, -DEGRAU + .0042 + y, z, mat(0xffffff, .85, 0, { map: pintar(Math.round(l * 1600), Math.round(a * 1600), desenha) })), giro); return p; };
  carta(2.2, 6.28, .5, .2, .11, (g, W, H) => { g.fillStyle = "#f6f1e4"; g.fillRect(0, 0, W, H); g.fillStyle = "#b8432f"; g.fillRect(W - 62, 12, 48, 56); g.fillStyle = "#33333d"; for (let i = 0; i < 3; i++) g.fillRect(90, 74 + i * 24, 130 - i * 24, 6); });
  carta(2.4, 6.36, -.35, .225, .11, (g, W, H) => { g.fillStyle = "#cbb083"; g.fillRect(0, 0, W, H); g.fillStyle = "#fff"; g.fillRect(70, 60, 180, 74); g.fillStyle = "#33333d"; g.fillRect(84, 80, 130, 6); g.fillRect(84, 102, 96, 6); });
  carta(2.29, 6.2, 1.15, .148, .1, (g, W, H) => { const c = g.createLinearGradient(0, 0, 0, H); c.addColorStop(0, "#e79a86"); c.addColorStop(1, "#54689a"); g.fillStyle = c; g.fillRect(0, 0, W, H); g.fillStyle = "#2f3e66"; g.beginPath(); g.moveTo(20, H); g.lineTo(105, 58); g.lineTo(130, 58); g.lineTo(220, H); g.fill(); g.fillStyle = "#fff"; g.font = "700 20px system-ui"; g.fillText("Saudades!", 12, 28); }, .003); // um cartão-postal

  // ---------- varanda: sino de vento ----------
  const si = solto(grupo(cena, -3.05, 2.42, 1.95)), sino = grupo(si, 0, -.17, 0); cabo(si, [[0, 0, 0], [0, -.13, 0]], .001, PRETO, 4);
  torno(sino, [[.004, .045], [.022, .04], [.034, .022], [.035, .004], [.028, -.01]], 0, 0, 0, mat(0x9fd0dc, .05, 0, { transparent: true, opacity: .5, side: THREE.DoubleSide })); torno(sino, [[.0345, .012], [.0352, .018], [.034, .023]], 0, 0, 0, mat(0xc8402f, .4)); cabo(sino, [[0, .02, 0], [0, -.05, 0]], .0008, PRETO, 4);
  const tira = grupo(sino, 0, -.05, 0); placa(tira, .034, .15, 0, -.075, 0, mat(0xffffff, .9, 0, { side: THREE.DoubleSide, map: pintar(68, 300, (g, W, H) => { g.fillStyle = "#f7f1e2"; g.fillRect(0, 0, W, H); g.fillStyle = "#c8402f"; g.font = `800 46px ${JP}`; g.fillText("涼", 11, 80); g.fillText("風", 11, 140); }) }));
  mexe.push(t => { const b = .5 + .5 * Math.sin(t * .37); si.rotation.z = Math.sin(t * 1.9) * .05 * b; si.rotation.x = Math.sin(t * 1.5) * .06 * b; tira.rotation.y = Math.sin(t * 1.3) * .9; tira.rotation.x = -.12 * b + Math.sin(t * 2.6) * .12 * b; });

  // ---------- poeira que só aparece onde o sol passa ----------
  if (tarde) {
    const N = 110, pos = new Float32Array(N * 3), sorte = Array.from({ length: N }, (_, i) => [0, 1, 2].map(k => (Math.sin(i * 127.1 + k * 311.7) * 43758.5453 % 1 + 1) % 1)), J = JANELA;
    const po = solto(new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(pos, 3)), new THREE.PointsMaterial({ color: 0xffdca0, size: .006, transparent: true, opacity: .6, depthWrite: false, map: pintar(32, 32, (g) => { const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, "#fff"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 32, 32); }) }))); po.frustumCulled = false; cena.add(po);
    mexe.push(t => { sorte.forEach(([a, b, c], i) => { const f = (c + t * .006 * (1 + a)) % 1; pos[i * 3] = J.x - f * 2.7 + Math.sin(t * .3 + i) * .02; pos[i * 3 + 1] = Math.max(.05, J.y0 + b * (J.y1 - J.y0) - f * 1.2 + Math.sin(t * .5 + i * 2) * .03); pos[i * 3 + 2] = J.z0 + a * (J.z1 - J.z0) + f * .98; }); po.geometry.attributes.position.needsUpdate = true; });
  }

  // ---------- os panos ----------
  const PANOS = { edredom: real("tecido", 0x7f93b5, 1.2, 1, { side: THREE.DoubleSide }), cachecol: mat(0xffffff, 1, 0, { side: THREE.DoubleSide, map: pintar(256, 256, (g, w, h) => { g.fillStyle = "#2f4a3c"; g.fillRect(0, 0, w, h); for (const [p, l, c] of [[20, 44, "rgba(24,32,58,.6)"], [140, 44, "rgba(24,32,58,.6)"], [88, 8, "rgba(226,196,110,.8)"], [212, 10, "rgba(176,60,48,.8)"]]) { g.fillStyle = c; g.fillRect(p, 0, l, h); g.fillRect(0, p, w, l); } g.globalAlpha = .12; g.fillStyle = "#000"; for (let i = 0; i < 256; i += 4) g.fillRect(0, i, w, 1.5); }, [1, 1]) }), ...panos };
  const porPanos = () => Promise.all(Object.entries(PANOS).map(async ([nome, m]) => { const o = await abrir(nome); if (!o) return; const c = o.clone(); c.traverse(q => { if (!q.isMesh) return; q.material = m; q.castShadow = q.receiveShadow = true; q.userData = { glb: true, continuo: true }; if (m.userData.metros && !q.geometry.userData.medido) { const uv = q.geometry.attributes.uv, n = new Float32Array(uv.count * 2); for (let i = 0; i < uv.count; i++) { n[i * 2] = uv.getX(i) / m.userData.metros; n[i * 2 + 1] = uv.getY(i) / m.userData.metros; } q.geometry.setAttribute("uv", new THREE.BufferAttribute(n, 2)); q.geometry.userData.medido = true; } }); cena.add(c); aoPor?.(c, `${nome}-`); }));
  let t = 0; const andar = (dt, cam) => { t += dt; BRISA.value = t; mexe.forEach(f => f(t, cam)); }; andar(0);
  return { andar, moveis, porPanos };
}
