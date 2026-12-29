// A rua da loja vira Shibuya: o cruzamento com telões e a torre redonda de um lado, o viaduto da JR com o trem do outro,
// gente andando, carros passando, árvores com as luzinhas de dezembro e o reflexo dos letreiros no asfalto molhado.
//
// É chamado por escada.js, que empresta as ferramentas dela (f) e a cena. Nada aqui acende luz de verdade: tudo que
// brilha é material aceso, para não pesar. O que se mexe fica em andar(dt); o resto entra nos lotes de escada.js.
// Marcas, lojas e anúncios são inventados.
import * as THREE from "three";
import { GLTFLoader } from "./vendor/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "./vendor/addons/libs/meshopt_decoder.module.js";
import { novoCarro } from "./carros3d.js";
import { gente as multidao } from "./gente.js";
import { Q as qualidade } from "./qualidade.js";
import { ESTACAO, degrausDaEstacao } from "./escada.js";
import { lerDegraus, NA_ESCADA } from "./degraus.js";

export const PRACA = 21.3;          // a partir deste x a rua se abre no cruzamento
export const VIADUTO = [-31, -26.4];       // x do viaduto

export function montarShibuya({ fora, chuva = false, f, Q, H, ZF, ZMEIO, ZLA, ZP, obstaculos }) {
  const { acaso, rnd, sorteia, tela, textura, graos, liso, matriz, por, bloco, cano, letreiro, aceso, impresso, chapa, halo, FONTE, MINCHO } = f;
  const RUA = H - .12;

  // ---------- asfalto molhado ----------
  // Meio transparente: embaixo dele está a rua de cabeça para baixo (veja espelhar), e as poças deixam ver mais.
  const molhado = tela(1024, 1024, (g, w, h) => {
    g.fillStyle = chuva ? "#26272c" : "rgba(34,35,40,.9)"; g.fillRect(0, 0, w, h);
    if (chuva) { graos(g, w, h, 60000, .22, 3); return; } // com chuva quem faz as poças é chaoMolhado (chuva.js)
    g.globalCompositeOperation = "destination-out"; g.filter = "blur(22px)";
    for (let i = 0; i < 26; i++) { const x = rnd(0, w), y = rnd(0, h), a = rnd(50, 170), b = rnd(18, 60); g.fillStyle = `rgba(0,0,0,${rnd(.25, .6)})`; for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { g.beginPath(); g.ellipse(x + dx, y + dy, a, b, 0, 0, 7); g.fill(); } }
    g.filter = "none"; g.globalCompositeOperation = "source-atop"; graos(g, w, h, 60000, .28, 3);
  });
  const tm = textura(molhado); tm.wrapS = tm.wrapT = THREE.RepeatWrapping;
  const asfalto = new THREE.MeshStandardMaterial({ map: tm, transparent: !chuva, roughness: .42 }); asfalto.userData = { mundo: 7.5, semSombra: true };
  const chaoRua = (x0, x1, z0, z1) => { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2); por(g, asfalto, matriz((x0 + x1) / 2, RUA, (z0 + z1) / 2)); };
  chaoRua(-46, PRACA, ZMEIO, ZLA - .15); chaoRua(-55, -46, -10, 28); chaoRua(PRACA, 52, -24, 44);
  const risco = (x, z, w, d, giro = 0) => bloco(-w / 2, w / 2, .001, .004, -d / 2, d / 2, Q.faixa, matriz(x, RUA, z, 0, giro));
  for (let x = -40; x < 20; x += 3) if (x < 2.6 || x > 7.6) risco(x, 10, 1.5, .1);                       // eixo tracejado
  for (const z of [ZMEIO + .3, ZLA - .45]) risco((PRACA - 46) / 2, z, PRACA + 46, .1);
  risco(3.7, 8.7, .35, 2.3); risco(8.3, 11.2, .35, 2.3);                                                  // linhas de parada
  // o cruzamento: quatro faixas em volta e duas na diagonal
  for (let z = 6.2; z < 14; z += .9) { risco(23.2, z, 3, .45); risco(31, z, 3, .45); }
  for (let x = 25.2; x < 29.4; x += .9) { risco(x, 4, .45, 3); risco(x, 16, .45, 3); }
  for (const s of [-1, 1]) for (let t = -4.6; t <= 4.7; t += .9) risco(27.1 + t * .72, 10 + s * t * .72, .45, 2.6, s * -Math.PI / 4);

  // ---------- prédios do cruzamento ----------
  const janelas = (parede, chance, larga) => { // uma textura cobre 8 janelas por 8 andares
    const t = textura(tela(512, 512, (g, w, h) => {
      g.fillStyle = parede; g.fillRect(0, 0, w, h);
      for (let y = 0; y < 8; y++) { const andar = acaso() < .3; for (let x = 0; x < 8; x++) { const on = andar || acaso() < chance; g.fillStyle = on ? sorteia(["#ffe2a4", "#fff3d6", "#d9ebff", "#ffd58a"]) : sorteia(["#141a2c", "#1b2238"]); g.fillRect(x * 64 + (larga ? 3 : 12), y * 64 + 14, larga ? 58 : 40, 34); if (on) { g.fillStyle = "rgba(60,50,50,.35)"; g.fillRect(x * 64 + 10, y * 64 + 36, rnd(12, 46), 12); } } g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(0, y * 64 + 58, w, 6); }
    })); t.wrapS = t.wrapT = THREE.RepeatWrapping; const m = new THREE.MeshBasicMaterial({ map: t }); m.userData = { mundo: 18 }; return m;
  };
  const TORRES = [janelas("#2c3046", .35, true), janelas("#3d3743", .3, false), janelas("#20263c", .55, true)];
  const torre = (x0, x1, z0, z1, alt, m) => { bloco(x0, x1, H, H + alt, z0, z1, TORRES[m]); bloco(x0 - .1, x1 + .1, H + alt, H + alt + .7, z0 - .1, z1 + .1, Q.concreto); };
  torre(33, 43, 11.6, 27, 24, 0); torre(34, 44, -16, 1.8, 20, 1); torre(44, 52, 0, 14, 38, 2); torre(22, 32, 24, 34, 26, 1); torre(23, 32, -20, -8, 24, 2); torre(33, 42, 30, 42, 30, 2);
  // a torre redonda de alumínio, bem no fim da rua
  { const r = 4.1, x = 38, z = 6.9, alt = 27, cil = (r0, h, y, mat) => por(new THREE.CylinderGeometry(r0, r0, h, 48), mat, matriz(x, H + y + h / 2, z));
    const chapas = textura(tela(512, 512, (g, w, h) => { const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, "#8b93a8"); d.addColorStop(1, "#c9c6cc"); g.fillStyle = d; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(30,34,52,.45)"; for (let y = 0; y < h; y += 32) g.fillRect(0, y, w, 3); for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 2, h); const e = g.createLinearGradient(0, 0, w, 0); e.addColorStop(0, "rgba(10,12,28,.7)"); e.addColorStop(.25, "rgba(10,12,28,.1)"); e.addColorStop(.6, "rgba(10,12,28,.55)"); e.addColorStop(1, "rgba(10,12,28,.7)"); g.fillStyle = e; g.fillRect(0, 0, w, h); }));
    cil(r, alt, 3.4, new THREE.MeshBasicMaterial({ map: chapas })); cil(r + .12, .5, 3.1, Q.luzQuente); cil(r - .3, 3.1, 0, aceso(textura(tela(1024, 256, (g, w, h) => { g.fillStyle = "#ffedc8"; g.fillRect(0, 0, w, h); for (let i = 0; i < 24; i++) { g.fillStyle = `hsl(${rnd(0, 360)},45%,${rnd(35, 70)}%)`; g.fillRect(i * 43 + 6, 60, 30, 150); } g.fillStyle = "#2b2623"; for (let i = 0; i <= 24; i++) g.fillRect(i * 43, 0, 5, h); })), .9));
    for (const y of [9, 15, 21, 27]) cil(r + .06, .16, 3.4 + y - 3, Q.luz);
    const nome = aceso(letreiro("渋谷丸塔", { w: 256, h: 1100, emPe: true, fundo: "#c3261c", cor: "#fff" }), 1.35); nome.fog = false; chapa(nome, 2.3, 9.9, x - r - .25, H + 21, z, -Math.PI / 2); bloco(x - r - .22, x - r + .4, H + 15.9, H + 26.1, z - 1.25, z + 1.25, Q.preto); halo(0xff5a48, 9, 16, x - r - 1, H + 21, z, .18); }

  // telões: uma textura com quatro anúncios empilhados, que troca de tempos em tempos
  const anuncios = tela(1024, 2304, (g, w) => {
    const A = 576, quadro = (i, fn) => { g.save(); g.translate(0, i * A); g.beginPath(); g.rect(0, 0, w, A); g.clip(); fn(); g.restore(); }, txt = (t, x, y, tam, cor, fonte = FONTE) => { g.font = `900 ${tam}px ${fonte}`; g.fillStyle = cor; g.textAlign = "center"; g.fillText(t, x, y, w * .9); };
    const fundo = (...cs) => { const d = g.createLinearGradient(0, 0, 0, A); cs.forEach((c, i) => d.addColorStop(i / (cs.length - 1), c)); g.fillStyle = d; g.fillRect(0, 0, w, A); };
    quadro(0, () => { fundo("#2a1450", "#d5397c", "#ffb05a"); g.fillStyle = "#ffe48a"; g.beginPath(); g.arc(w / 2, 330, 150, 0, 7); g.fill(); g.fillStyle = "#b83478"; for (let i = 0; i < 6; i++) g.fillRect(0, 340 + i * 26, w, 5 + i * 2); g.fillStyle = "#1a1038"; g.fillRect(0, 470, w, 106); for (let i = 0; i < 22; i++) g.fillRect(i * 48, 470 - (i * 53 % 70), 40, 80); txt("CITY POP NIGHT", w / 2, 120, 96, "#fff4d8"); txt("今夜 24時 · FM 80.6", w / 2, 545, 50, "#ffd9ec"); });
    quadro(1, () => { fundo("#e8f3ea", "#8cc79a"); g.fillStyle = "#2f7d4a"; g.beginPath(); g.roundRect(660, 110, 170, 420, 40); g.fill(); g.fillStyle = "#f8f4df"; g.fillRect(660, 230, 170, 170); g.fillStyle = "#e9e3c8"; g.fillRect(705, 70, 80, 46); txt("茶", 745, 355, 120, "#2f7d4a", MINCHO); g.textAlign = "center"; txt("森のお茶", 330, 270, 120, "#1d5c34", MINCHO); txt("ほっと、ひと息。", 330, 380, 56, "#1d5c34"); });
    quadro(2, () => { fundo("#0b1430", "#1c4f8f"); g.fillStyle = "#101216"; g.beginPath(); g.roundRect(560, 180, 380, 230, 24); g.fill(); g.fillStyle = "#c9ccd2"; g.fillRect(560, 176, 380, 56); g.fillRect(680, 130, 130, 56); g.fillStyle = "#05070c"; g.beginPath(); g.arc(745, 315, 112, 0, 7); g.fill(); g.fillStyle = "#33508f"; g.beginPath(); g.arc(745, 315, 78, 0, 7); g.fill(); g.fillStyle = "rgba(220,235,255,.8)"; g.beginPath(); g.arc(715, 285, 18, 0, 7); g.fill(); txt("フィルムで、", 290, 250, 76, "#fff"); txt("冬を撮る。", 290, 350, 84, "#ffd84a"); txt("カメラ森  この先すぐ 地下1階", w / 2, 520, 48, "#dbe8ff"); });
    quadro(3, () => { fundo("#fff", "#ffe1ea"); for (let i = 0; i < 60; i++) { g.fillStyle = `hsla(${rnd(330, 360)},80%,${rnd(60, 85)}%,.7)`; g.beginPath(); g.arc(rnd(0, w), rnd(0, A), rnd(6, 40), 0, 7); g.fill(); } txt("冬のセール", w / 2, 300, 170, "#c3164e"); txt("12.26 — 1.7  渋谷丸塔 全館", w / 2, 430, 60, "#5a1030"); });
    g.fillStyle = "rgba(0,0,0,.13)"; for (let y = 0; y < 2304; y += 4) g.fillRect(0, y, w, 1);  // linhas de LED
  });
  const teloes = [];
  function telao(w, h, x, y, z, ry, atraso) {
    const t = textura(anuncios); t.repeat.y = .25; const m = aceso(t, 1.35); m.fog = false; const p = chapa(m, w, h, x, y, z, ry); p.userData.refletir = true;
    bloco(-w / 2 - .25, w / 2 + .25, -h / 2 - .25, h / 2 + .25, -.4, -.03, Q.preto, matriz(x, y, z, 0, ry)); halo(0xbfc8ff, Math.max(w, h) * 2.2, h * 2.2, x - .8, y, z, .12); teloes.push({ t, atraso, quadro: -1 });
  }
  telao(8.4, 4.72, 32.6, H + 10.6, 16.6, -Math.PI / 2, 0); telao(5.6, 3.15, 33.6, H + 9.4, -1.6, -Math.PI / 2, 3); telao(7, 3.94, 27, H + 11, 23.6, Math.PI, 5);
  const grande = (linhas, o, w, h, x, y, z, ry, brilho) => { const m = aceso(letreiro(linhas, { w: 768, h: Math.round(768 * h / w), ...o }), 1.25); m.fog = false; chapa(m, w, h, x, H + y, z, ry); bloco(-w / 2 - .1, w / 2 + .1, -h / 2 - .1, h / 2 + .1, -.35, -.02, Q.preto, matriz(x, H + y, z, 0, ry)); halo(brilho, w * 1.6, h * 2.4, x - .5, H + y, z, .16); };
  grande([["カラオケ 銀の月", 1]], { fundo: "#1b2f8f", cor: "#ffe04a" }, 7.6, 1.5, 32.6, 6.6, 16.6, -Math.PI / 2, 0x6080ff);
  grande([["喫茶 · 音楽 · 映画", .8], ["六階建て 娯楽館", 1]], { fundo: "#e03a68", cor: "#fff" }, 6.6, 2.4, 32.6, 15.4, 15.6, -Math.PI / 2, 0xff6a98);
  grande([["渋谷眼鏡", 1]], { fundo: "#f4f4ee", cor: "#1a1a1a" }, 5.4, 1.4, 33.6, 5.6, -1.4, -Math.PI / 2, 0xffffff);

  // ---------- viaduto da JR e o trem ----------
  const [V0, V1] = VIADUTO, vb = H + 5.1;
  bloco(V0, V1, vb, vb + 1.15, -26, 46, Q.concreto); for (const x of [V0, V1 - .18]) bloco(x, x + .18, vb + 1.15, vb + 2.05, -26, 46, Q.concreto);
  bloco(V1, V1 + .06, vb + .1, vb + .75, ZF - .6, ZP + .6, Q.azul);
  for (const z of [ZF - .7, ZP + .2]) { bloco(V0 + .4, V1 - .4, H, vb, z, z + .8, Q.concreto); }
  chapa(impresso(letreiro([["渋谷橋架道橋", .9], ["制限高 4.7m", 1, "#c3261c"]], { w: 768, h: 220, fundo: "#f6f1df" })), 3.4, .95, V1 + .07, vb + .55, 10, Math.PI / 2);
  for (let z = -22; z < 46; z += 8) { cano([V1 - .3, vb + 1.1, z], [V1 - .3, vb + 6.4, z], .08, Q.ferro, 8); cano([V1 - .3, vb + 6.1, z], [V0 + .6, vb + 6.1, z], .05, Q.ferro, 6); }
  for (const x of [V0 + 1.5, V1 - 1.6]) cano([x, vb + 5.7, -26], [x, vb + 5.7, 46], .015, Q.preto, 5);
  for (const z of [7, 10, 13]) { bloco(V0 + 1.2, V1 - 1.2, vb - .08, vb - .02, z - .08, z + .08, Q.luz); }
  torre(-46, -35, -10, 7.5, 21, 1); torre(-47, -36, ZLA, 30, 26, 0); torre(-65, -55, 4, 15, 34, 2); // entre elas, a rua por onde os carros entram e saem
  const lado = textura(tela(2048, 256, (g, w, h) => { // um vagão: faixa verde, portas e janelas acesas
    g.fillStyle = "#cfd3d6"; g.fillRect(0, 0, w, h); g.fillStyle = "#7ab51d"; g.fillRect(0, 0, w, 22);
    for (let i = 0; i < 4; i++) { const x = 150 + i * 470; g.fillStyle = "#7ab51d"; g.fillRect(x, 22, 190, h - 34); g.fillStyle = "#fff6df"; for (const d of [12, 100]) g.fillRect(x + d, 50, 78, 118); if (i < 3) { g.fillStyle = "#fff6df"; g.fillRect(x + 215, 50, 230, 104); g.fillStyle = "rgba(50,50,70,.75)"; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + 240 + k * 44, 112 + (k * 7 % 9), 13, 0, 7); g.fill(); g.fillRect(x + 224 + k * 44, 124, 33, 30); } } }
    g.fillStyle = "#3a3d42"; g.fillRect(0, h - 12, w, 12);
  }));
  const trem = new THREE.Group(), mTrem = [lado].map(t => new THREE.MeshBasicMaterial({ map: t }))[0], mTeto = new THREE.MeshBasicMaterial({ color: 0x5b6068 });
  for (let i = 0; i < 4; i++) { const v = new THREE.Mesh(new THREE.BoxGeometry(2.7, 2.9, 14.6), [mTrem, mTrem, mTeto, mTeto, mTeto, mTeto]); v.position.set((V0 + V1) / 2, vb + 2.9, i * 15); trem.add(v); }
  trem.visible = false; fora.add(trem);

  // ---------- semáforos de pedestres ----------
  // [x, z, giro]: três na faixa em frente à loja e dois nas esquinas de lá do cruzamento. Em cima o vermelho, embaixo o verde (veja acenderSinal).
  const mPare = new THREE.MeshBasicMaterial(), mSiga = new THREE.MeshBasicMaterial(), brilhos = [];
  for (const [x, z, g] of [[7.85, ZLA + .45, Math.PI], [4.25, ZMEIO - .4, 0], [7.85, ZMEIO - .4, 0], [33.1, 6.5, -Math.PI / 2], [32.6, 11.9, -Math.PI / 2]]) {
    const xc = x + Math.sin(g) * .302, zc = z + Math.cos(g) * .302, figura = (geo, m, y) => { const o = new THREE.Mesh(geo, m); o.position.set(xc, H + y, zc); o.rotation.y = g; fora.add(o); };
    cano([x, x > PRACA ? RUA : H, z], [x, H + 3.3, z], .05, Q.ferro, 12); bloco(-.17, .17, 2.35, 3.05, .06, .3, Q.preto, matriz(x, H, z, 0, g));
    for (const [m, y, cor, siga] of [[mPare, 2.8, 0xff3a20, false], [mSiga, 2.45, 0x30ffb0, true]]) { figura(new THREE.CircleGeometry(.045, 16), m, y + .125); figura(new THREE.PlaneGeometry(siga ? .13 : .085, .15), m, y); brilhos.push([halo(cor, .7, .7, xc, H + y + .05, zc, .35), siga]); }
  }

  // ---------- árvores de inverno com luzinhas ----------
  const pontos = [], casca = liso(0x4a3c31, .95);
  function galho(p, d, c, r, n) {
    const q = p.clone().addScaledVector(d, c); cano(p.toArray(), q.toArray(), r, casca, n > 2 ? 9 : 5);
    for (let i = 0; i < c * (n > 3 ? 26 : 17); i++) { const k = p.clone().lerp(q, acaso()); pontos.push(k.x + rnd(-1, 1) * (r + .012), k.y + rnd(-.02, .02), k.z + rnd(-1, 1) * (r + .012)); }
    if (n) for (let i = 0; i < (n > 3 ? 4 : 2 + (acaso() < .55)); i++) { const e = d.clone().add(new THREE.Vector3(rnd(-.75, .75), rnd(-.05, .5), rnd(-.6, .6))).normalize(); galho(q, e, c * rnd(.55, .78), r * .62, n - 1); }
  }
  for (const x of [-17.5, -8.6, 4.75, 12.2, 19]) { bloco(x - .5, x + .5, H, H + .03, ZLA + .05, ZLA + .85, Q.ferro); galho(new THREE.Vector3(x, H, ZLA + .45), new THREE.Vector3(0, 1, 0), 2.1, .085, 4); halo(0xffd9a0, 4.6, 4.2, x, H + 3.6, ZLA + .4, .13); }
  { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pontos, 3));
    const luz = textura(tela(32, 32, (c) => { const r = c.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, "#fff"); r.addColorStop(.3, "rgba(255,225,170,.8)"); r.addColorStop(1, "rgba(255,190,110,0)"); c.fillStyle = r; c.fillRect(0, 0, 32, 32); }));
    const p = new THREE.Points(g, new THREE.PointsMaterial({ map: luz, size: .085, color: 0xffe2b0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); p.userData.refletir = true; fora.add(p); }

  // ---------- modelos prontos (modelos/rua, origem em CREDITOS.md) ----------
  // Chegam depois da rua pronta; sem o arquivo, o objeto só não aparece.
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder); let sombrasVelhas = false;
  const abrir = (nome) => loader.loadAsync(new URL(`./modelos/rua/${nome}.glb`, import.meta.url).href).then(g => g.scene, () => null);
  // [x, z, giro, largura e fundo do obstáculo na calçada, cor que tinge o modelo]
  const PRONTOS = {
    "bicicleta": [[-5.5, ZMEIO - .5, 1.64, 1.5, .4], [-6.95, ZMEIO - .56, 1.5, 1.5, .4, 0xffb9a0]],
    "moto": [[-3.0, ZMEIO - .52, 1.62, 1.6, .4]],
    "armario-eletrico": [[10.45, ZMEIO - .5, Math.PI, .85, .7]],
    "cone": [[-12.5, ZF + .5, .3], [-12.55, ZF + 1.65, 1.1], [11.85, ZF + .45, .7], [11.9, ZF + 1.6, 0]],
  };
  for (const [nome, lugares] of Object.entries(PRONTOS)) {
    for (const [x, z, , l, p] of lugares) if (l) obstaculos.push([x - l / 2, x + l / 2, z - p / 2, z + p / 2]);
    abrir(nome).then(modelo => { if (!modelo) return;
      for (const [x, z, giro, , , cor] of lugares) { const o = modelo.clone(); o.position.set(x, H, z); o.rotation.y = giro; o.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; if (cor) { m.material = m.material.clone(); m.material.color.set(cor); } } }); fora.add(o); }
      sombrasVelhas = true; });
  }

  // ---------- fim da calçada em obras ----------
  const zebra = impresso(textura(tela(512, 96, (g, w, h) => { g.fillStyle = "#f2c81c"; g.fillRect(0, 0, w, h); g.fillStyle = "#1a1a1a"; for (let x = -100; x < w; x += 90) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 45, h); g.lineTo(x + 100, 0); g.lineTo(x + 55, 0); g.fill(); } })));
  zebra.side = THREE.DoubleSide;
  for (const x of [-12.85, 12.2]) { for (const y of [.42, .82]) chapa(zebra, 1.8, .2, x, H + y, ZF + 1, Math.PI / 2); for (const z of [ZF + .15, ZF + 1, ZF + 1.85]) { cano([x, H + .95, z], [x - .22, H, z], .018, Q.branco, 8); cano([x, H + .95, z], [x + .22, H, z], .018, Q.branco, 8); }
    const p = impresso(letreiro([["歩道工事中", 1], ["ご迷惑をおかけします", .5]], { w: 512, h: 256, fundo: "#f6f1df", cor: "#1b3f8f" })); p.side = THREE.DoubleSide; chapa(p, .8, .4, x + (x < 0 ? .03 : -.03), H + 1.2, ZF + 1, x < 0 ? Math.PI / 2 : -Math.PI / 2); }

  // Sinal, em segundos de cada ciclo, igual no cruzamento e na faixa em frente à loja: até PISCA o boneco está verde e toca o
  // aviso sonoro (ambiente.js), até FECHA ele pisca, sem som, e depois passam os carros, nos segundos que estão em CAMINHOS.
  const CICLO = 34, PISCA = 10.5, FECHA = 14; let tempo = 0;
  function acenderSinal() {
    const t = tempo % CICLO, siga = t < PISCA || (t < FECHA && Math.floor(t * 3) % 2 > 0), pare = t >= FECHA;
    mPare.color.setRGB(1, .03, .01).multiplyScalar(pare ? 1 : .06); mSiga.color.setRGB(0, .62, .3).multiplyScalar(siga ? 1 : .06); for (const [h, s] of brilhos) h.visible = s ? siga : pare;
  }

  // ---------- gente ----------
  // O corpo e o jeito (desviar, olhar, mexer no celular) vêm de gente.js; aqui fica por onde cada um anda.
  // Uns só andam na calçada de lá.
  const gente = [];
  for (let i = 0; i < 13; i++) { const s = i % 2 ? 1 : -1; gente.push({ eixo: "x", s, x: rnd(-25, 20), z: ZLA + (s > 0 ? rnd(.95, 1.05) : rnd(.62, .72)) + .05, de: -26, ate: 21 }); }
  // Os outros têm de onde vir e para onde ir: chegam andando, esperam o sinal, atravessam, seguem viagem e somem longe da vista
  // (no fim da rua, na escada do metrô ou numa porta). Pouco depois o mesmo lugar traz outra pessoa, com outra roupa e outro rumo.
  const FIM = -26, deCa = (s) => ZLA + (s > 0 ? rnd(.95, 1.05) : rnd(.62, .72)) + .05; // na calçada de lá, cada sentido tem o seu lado
  // as quatro esquinas do cruzamento, e o caminho de quem vai embora por ali
  const ESQUINAS = [[19.7, 21, 5.7, 6.6], [19.9, 21, 12.8, 13.7], [31.9, 32.7, 12.4, 16], [32.2, 33.4, 3.4, 6]];
  const SAIDAS = [(s) => [[18.9, 6.35], [16.7, 6.3], [16.7, ZF + .1]], (s) => { const z = deCa(s); return [[19, z], [FIM, z]]; }, (s) => { const x = 31.6 + s * .3; return [[x, 17.4], [x, 37]]; }, (s) => { const x = 32.6 - s * .3; return [[x, 2], [x, -21]]; }];
  const lugarNa = (e) => { const [a, b, c, d] = ESQUINAS[e]; return [rnd(a, b), rnd(c, d)]; };
  const { x0: MX, x1: MY } = ESTACAO, metro = (s) => { const x = s > 0 ? MY - .55 : MX + .7; return [[x, ZF + .15], [x, ZF - 1.1], [x, ZF - 8.2]]; }; // a escada do metrô: sobe por um lado, desce pelo outro
  for (let i = 0; i < 44; i++) gente.push({ eixo: "viagem", naFaixa: i < 12, i, esq: i % 4 });
  // Onde cada um espera o sinal. Na faixa em frente à loja, cada um tem a sua raia, em duas fileiras.
  const espera = (p) => p.naFaixa ? [4.85 + p.i % 8 * .3, p.esq ? ZLA + .2 + p.i % 2 * .38 : ZMEIO - .32 - p.i % 2 * .4] : lugarNa(p.esq);
  function chegar(p, jaAqui = false) {
    const l = p.lugar = p.naFaixa ? (p.esq = acaso() < .5 ? 0 : 1, espera(p)) : (p.esq = acaso() * 4 | 0, espera(p)); p.passos = 0; p.modo = "vem"; p.nova = true;
    const vem = p.naFaixa ? p.esq ? (() => { const s = acaso() < .75 ? 1 : -1, z = deCa(s); return [[s > 0 ? FIM : 20.8, z], [l[0] - s * .8, z]]; })() : [...metro(1).reverse(), [l[0] + .5, 6.3]] : SAIDAS[p.esq](1).reverse();
    p.rota = [...vem, l]; const [x, z] = p.rota.shift(); p.x = x; p.z = z; p.espera = rnd(0, p.naFaixa ? 14 : 9);
    if (jaAqui) { p.espera = 0; if (p.i % 3) { [p.x, p.z] = l; p.rota = []; } else p.espera = rnd(0, 20); }
  }
  function atravessar(p) {
    const fim = p.naFaixa ? 1 - p.esq : (p.esq + sorteia([1, 2, 2, 3])) % 4, par = [p.esq, fim].sort().join(""), z = p.z; p.esq = fim; const l = espera(p);
    const faixa = p.naFaixa ? 0 : par === "01" ? rnd(22.4, 24.2) : par === "23" ? rnd(30.6, 31.6) : 0; // quem vai em frente usa a faixa
    p.rota = [...(faixa ? z < 10 ? [[faixa, 6.9], [faixa, 12.8]] : [[faixa, 12.8], [faixa, 6.9]] : []), l]; p.modo = "atravessa"; p.passos++;
    let c = 0, x0 = p.x, z0 = p.z; for (const [x, z] of p.rota) { c += Math.hypot(x - x0, z - z0); x0 = x; z0 = z; } p.pressa = Math.max(p.v, c / 11.5); // ninguém fica no meio da rua quando abre para os carros
  }
  function partir(p) {
    p.modo = "vai"; if (!p.naFaixa) { p.rota = SAIDAS[p.esq](-1); return; }
    if (p.esq) { const s = acaso() < .75 ? -1 : 1, z = deCa(s); p.rota = [[p.x + s * .8, z], [s < 0 ? FIM : 20.8, z]]; } else p.rota = [[p.x + .5, 6.3], ...metro(-1)];
  }
  gente.forEach(p => { Object.assign(p, { v: rnd(.95, 1.5), fase: rnd(0, 6), y: H, esc: 1, anda: 1, giro: 0 }); if (p.eixo === "viagem") { chegar(p, true); p.atraso = rnd(.2, 2.4); } });
  const chaoDaGente = (x, z) => z < ZF && x < PRACA ? degrausDaEstacao(z) : H; // a escada do metrô, em degraus (degraus.js)
  function andarGente(dt) {
    gente.forEach((p) => {
      let y = H, e = 1, anda = 1;
      if (p.eixo === "x") {
        p.x += p.s * p.v * dt; if (p.x > p.ate) { p.x = p.de; p.nova = true; } else if (p.x < p.de) { p.x = p.ate; p.nova = true; } p.fase += p.v * dt;
        p.giro = p.s * Math.PI / 2; e *= Math.max(.001, Math.min(1, (p.ate - p.x) / .5, (p.x - p.de) / .5));
      } else if ((p.espera -= dt) > 0) { e = .0001; anda = 0; } // ainda não apareceu
      else {
        const t = tempo % CICLO; let alvo = p.giro;
        if (!p.rota.length) {
          anda = 0; alvo = p.naFaixa ? p.esq ? Math.PI : 0 : Math.atan2(27 - p.x, 10 - p.z); alvo += Math.sin(p.i * 2.7) * .25;
          if (p.modo === "vai") { chegar(p); e = .0001; }
          else if (p.modo === "atravessa") { if (p.naFaixa || p.passos > 1 || acaso() < .7) partir(p); else p.modo = "vem"; } // uns poucos ainda atravessam mais uma rua
          else if (t > p.atraso && t < 3.2) atravessar(p);
        }
        if (p.rota.length) {
          const [x, z] = p.rota[0], dx = x - p.x, dz = z - p.z, l = Math.hypot(dx, dz), naEscada = p.z < ZF && lerDegraus(chaoDaGente, p.x, p.z, Math.sin(p.giro), Math.cos(p.giro))?.w || 0, ritmo = p.modo === "atravessa" ? p.pressa : p.v, passo = (ritmo + (Math.min(ritmo, NA_ESCADA) - ritmo) * naEscada) * dt; if (l > .01) alvo = Math.atan2(dx, dz);
          if (l <= passo) { p.x = x; p.z = z; p.rota.shift(); } else { p.x += dx / l * passo; p.z += dz / l * passo; } p.fase += Math.min(l, passo); anda = 1;
          if (p.modo === "vai" && p.rota.length === 1) e = Math.max(.001, Math.min(1, (l - passo) / .5)); // some no fim do caminho
          else if (p.modo === "vem" && p.rota.length > 1) { p.surge = Math.min(1, (p.nova ? 0 : p.surge) + passo * 2); e = Math.max(.001, p.surge); }
        }
        const g = alvo - p.giro; p.giro += Math.atan2(Math.sin(g), Math.cos(g)) * (1 - Math.exp(-dt * 6));
        y = p.z < ZF && p.x < PRACA ? undefined : p.x < PRACA && (p.z < ZMEIO || p.z > ZLA - .15) ? H : RUA;
      }
      if (p.nova && povo) { p.nova = false; povo.trocar(p.quem); } // outra pessoa, outra roupa
      p.y = y; p.esc = e; p.anda = anda;
    });
  }
  const daFaixa = new THREE.Group(), jogador = { x: 0, z: 0 }; fora.add(daFaixa); // sem sombra, como o resto da gente: as sombras da rua são paradas
  let povo = null; povo = multidao(daFaixa, [{ n: gente.length, pose: (t, i) => {
    const p = gente[i], q = { x: p.x, z: p.z, y: p.y, esc: p.esc, giro: p.giro, d: p.fase, anda: p.anda }; if (!p.naFaixa || !p.anda || p.z < ZF) return q;
    const dz = p.z - jogador.z, dx = p.x - jogador.x, folga = Math.sqrt(Math.max(0, .42 - dz * dz)); if (Math.abs(dx) < folga) q.x = jogador.x + (dx < 0 ? -folga : folga); return q; // quem encontra você no caminho dá a volta
  } }], { chao: chaoDaGente, semente: 4, sombra: false, chuva }); povo.todos.forEach(q => { gente[q.i].quem = q; });

  // ---------- carros ----------
  // Lataria, luzes e sorteio dos modelos em carros3d.js; aqui fica só o caminho.
  const carros = [0, 1, 2].map(() => novoCarro({ fora, texHalo: f.texHalo }));
  carros.forEach((c, i) => { c.g.visible = false; c.g.position.y = RUA; c.espera = [0, 2, 9][i]; c.vez = 0; });

  // ---------- trajeto dos carros ----------
  // Mão inglesa. Todo caminho começa e acaba atrás de um prédio, fora da vista de quem está na calçada, e vira nas duas pontas da rua.
  // Cada um é uma lista de pontos; [x, z, raio] arredonda a esquina. sinais: onde o carro para e em que segundos do ciclo pode seguir, na ordem do caminho.
  const CAMINHOS = [
    { pts: [[-49.5, -3], [-49.5, 8.7, 3.3], [25, 8.7, 3.3], [25, -4.8]], sinais: [[1.1, 8.7, 15.5, 31.5], [18.3, 8.7, 16, 28]] },    // vem do viaduto e dobra à esquerda no cruzamento
    { pts: [[25, 21.6], [25, 11.2, 3.3], [-50.6, 11.2, 3.3], [-50.6, 21]], sinais: [[25, 20.3, 16, 20], [10.9, 11.2, 15.5, 31.5]] },   // vem do sul do cruzamento
    { pts: [[29.3, -4.8], [29.3, 11.2, 6], [-50.6, 11.2, 3.3], [-50.6, 21]], sinais: [[29.3, -.3, 22, 27.5], [10.9, 11.2, 15.5, 31.5]] }, // vem do norte
  ].map(({ pts, sinais }) => {
    const curva = new THREE.CurvePath(), v = (p) => new THREE.Vector3(p[0], 0, p[1]); let de = v(pts[0]);
    for (let i = 1; i < pts.length; i++) {
      const p = v(pts[i]), r = pts[i][2]; if (!r) { curva.add(new THREE.LineCurve3(de, p)); break; }
      const a = p.clone().addScaledVector(p.clone().sub(de).normalize(), -r), b = p.clone().addScaledVector(v(pts[i + 1]).sub(p).normalize(), r), k = .5523; // quarto de círculo
      curva.add(new THREE.LineCurve3(de, a)); curva.add(new THREE.CubicBezierCurve3(a, a.clone().lerp(p, k), b.clone().lerp(p, k), b)); de = b;
    }
    const L = curva.getLength(), n = Math.ceil(L / .4), passo = L / n, P = []; for (let i = 0; i <= n; i++) P.push(curva.getPointAt(i / n));
    // velocidade em cada ponto: 9 m/s na reta, 4,4 nas curvas, freando e acelerando aos poucos
    const vel = P.map((p, i) => { const a = P[Math.max(0, i - 2)], b = P[Math.min(n, i + 2)]; return Math.abs((p.x - a.x) * (b.z - p.z) - (p.z - a.z) * (b.x - p.x)) > .01 ? 4.4 : 9; });
    for (let i = n - 1; i >= 0; i--) vel[i] = Math.min(vel[i], Math.sqrt(vel[i + 1] ** 2 + 5 * passo)); for (let i = 1; i <= n; i++) vel[i] = Math.min(vel[i], Math.sqrt(vel[i - 1] ** 2 + 4 * passo));
    const paradas = sinais.map(([x, z, abre, fecha]) => { let em = 0, menor = 1e9; P.forEach((p, i) => { const d = Math.hypot(p.x - x, p.z - z); if (d < menor) { menor = d; em = i * passo; } }); return { em, abre, fecha }; });
    const em = (s, alvo) => { const k = Math.max(0, Math.min(n - 1e-6, s / passo)), i = Math.floor(k); return alvo.lerpVectors(P[i], P[i + 1], k - i); };
    return { L, em, paradas, vel: (s) => vel[Math.max(0, Math.min(n, Math.round(s / passo)))] };
  });
  const VOLTAS = [[0], [1, 0], [2, 1]], EIXO = 1.3, _t = new THREE.Vector3(), _d = new THREE.Vector3(); // que caminhos cada carro alterna; meia distância entre eixos
  function porNoCaminho(c) { // as rodas da frente e as de trás seguem o caminho; o carro vai entre elas
    const f = c.caminho.em(c.s + EIXO, _d), t = c.caminho.em(c.s - EIXO, _t), dx = f.x - t.x, dz = f.z - t.z; c.g.position.set((f.x + t.x) / 2, RUA, (f.z + t.z) / 2); c.g.rotation.y = Math.atan2(-dz, dx);
  }
  function andarCarros(dt) {
    for (const c of carros) {
      if (!c.g.visible) {
        c.espera -= dt; if (c.espera > 0 || carros.indexOf(c) >= Math.round(carros.length * qualidade().carros)) continue;
        c.caminho = CAMINHOS[VOLTAS[carros.indexOf(c) % 3][c.vez % VOLTAS[carros.indexOf(c) % 3].length]]; c.s = EIXO; c.v = c.caminho.vel(EIXO);
        porNoCaminho(c); if (carros.some(o => o !== c && o.g.visible && o.g.position.distanceTo(c.g.position) < 9)) { c.espera = 1; continue; }
        c.vez++; c.trocar?.(); c.g.visible = true; if (c.caminho.paradas[0].em - c.s < 6) c.v = 0; // nasce parado no sinal
      }
      const { caminho: k, g } = c, t = tempo % CICLO; let alvo = k.vel(c.s + .5);
      for (const { em, abre, fecha } of k.paradas) { const falta = em - c.s; if ((t < abre || t > fecha) && falta > -.2 && c.v ** 2 / 9 < falta + .4) alvo = Math.min(alvo, Math.sqrt(5 * Math.max(0, falta))); }
      const ux = Math.cos(g.rotation.y), uz = -Math.sin(g.rotation.y); // quem está logo à frente, na mesma direção
      for (const o of carros) { if (o === c || !o.g.visible) continue; const x = o.g.position.x - g.position.x, z = o.g.position.z - g.position.z, frente = x * ux + z * uz; if (frente > 0 && frente < 26 && Math.abs(x * uz - z * ux) < 1.7) alvo = Math.min(alvo, Math.sqrt(5 * Math.max(0, frente - (c.g.userData.comprimento + o.g.userData.comprimento || 8.8) / 2 - 1))); }
      c.v = alvo > c.v ? Math.min(alvo, c.v + 2.4 * dt) : Math.max(alvo, c.v - 9 * dt); if (c.v < .03) c.v = 0;
      c.s += c.v * dt; if (c.s > k.L - EIXO) { g.visible = false; c.espera = 1.5 + c.vez % 3; continue; }
      porNoCaminho(c);
    }
  }

  andarGente(.01); acenderSinal();
  return {
    asfalto,
    // true uma vez quando chega modelo novo: as sombras paradas da rua precisam ser refeitas
    sombrasMudaram() { const s = sombrasVelhas; sombrasVelhas = false; return s; },
    // Cópias de cabeça para baixo do que brilha do outro lado da rua, vistas pelo asfalto meio transparente.
    espelhar(tambem = []) {
      const g = new THREE.Group(), caixa = new THREE.Box3(), c = new THREE.Vector3(); g.scale.y = -1; g.position.y = 2 * RUA;
      for (const o of [...fora.children]) {
        const m = o.material; if (!(o.isMesh || o.isPoints) || o.isInstancedMesh || o.userData.semReflexo || m === Q.luz || m === Q.luzQuente || !(m?.isMeshBasicMaterial || o.userData.refletir || tambem.includes(m))) continue;
        if (caixa.setFromObject(o).getCenter(c).y < H || (c.z < ZMEIO && c.x < PRACA && !tambem.includes(m))) continue;
        const k = o.isPoints ? new THREE.Points(o.geometry, m) : new THREE.Mesh(o.geometry, m); k.position.copy(o.position); k.quaternion.copy(o.quaternion); k.scale.copy(o.scale); g.add(k);
      }
      fora.add(g);
    },
    // o aviso sonoro dos semáforos: só com o boneco verde aceso, sem piscar. x, z, raio: de onde ele sai
    sinal: () => ({ aberto: tempo % CICLO < PISCA, x: 6, z: 10, raio: 3 }),
    // pos: de quem joga; olhar: para onde ele olha
    andar(dt, pos, olhar) {
      tempo += dt; andarGente(dt); acenderSinal(); jogador.x = pos.x; jogador.z = pos.z; povo.reagir(tempo, { x: pos.x, y: pos.y, z: pos.z, dx: olhar?.x || 0, dz: olhar?.z || 1 }); povo.posicionar(tempo);
      for (const t of teloes) { const q = Math.floor((tempo + t.atraso) / 7) % 4; if (q !== t.quadro) { t.quadro = q; t.t.offset.y = q * .25; } }
      andarCarros(dt);
      const k = (tempo + 20) % 34, z = 62 - k * 13; trem.visible = z > -90; trem.position.z = z;
    },
  };
}
