// Câmeras e lentes provisórias da loja: as que ainda não têm modelo 3D do Meshy (modelos.js), feitas em código.
//
// Cada peça tem duas camadas:
//   - caixas simples e invisíveis ("corpo", "topo", "lente", "vidroLente"): servem para a mira, para medir o espaço
//     e para ferramentas/conferir-atravessados.js;
//   - o desenho (tipos "v_..."): uma malha só por tipo, repetida para todas as peças iguais, com versão detalhada
//     (perto e na mão) e simplificada (longe). A cor do metal, a poeira e a marca variam por peça.
// O desenho precisa caber dentro das caixas simples: ferramentas/conferir-provisorias.js confere isso.
//
// Medidas em metros. A peça apoia em y = 0 e a lente aponta para +z.
import * as THREE from "three";
import { RoundedBoxGeometry } from "./vendor/addons/geometries/RoundedBoxGeometry.js";

// ---------- acabamentos: cor, rugosidade, metal e tipo ----------
const LISO = 0, CASCO_K = 1, VIDRO_K = 2; // tipo: cor própria, cor da peça (preta, cromada, vermelha...) ou vidro
const acab = (cor, r, m = 0, k = LISO, extra = {}) => ({ c: new THREE.Color(cor), r, m, k, ...extra });
const CASCO = acab(0xffffff, .34, .3, CASCO_K);
const COURO = acab(0x1c1b1b, .82, 0, LISO, { grao: 70 }), BORRACHA = acab(0x121213, .88, 0, LISO, { grao: 110 });
const PLAST = acab(0x1b1b1d, .5), FOSCO = acab(0x0a0a0b, .9), CINZA = acab(0x55575b, .5, .3);
const CROMO = acab(0xd6d6d2, .24, .9), ACO = acab(0x9a9b9e, .38, .85);
const VIDRO = acab(0x18203a, .05, .55, VIDRO_K), VISOR = acab(0x2b3850, .06, .6), TELA = acab(0x0c0e13, .08, .35);
const FLASH = acab(0xe9e6da, .25), TINTA = acab(0xf2f0e8, .6), VERMELHO = acab(0xb5231a, .45), LARANJA = acab(0xd98a2b, .5), OURO = acab(0xc9a24a, .3, .8), MARFIM = acab(0xe9e3d2, .5);
export const CORES = { preto: new THREE.Color(0x17171a), cromo: new THREE.Color(0xbdbdb8), prata: new THREE.Color(0xbbbcbf), champanhe: new THREE.Color(0xbba98a), vermelho: new THREE.Color(0xa8261f), azul: new THREE.Color(0x274f8f), marfim: new THREE.Color(0xe6e1d3) };

// ---------- construtor: junta as partes numa malha só ----------
class Molde {
  constructor(nivel) { this.nivel = nivel; this.fino = nivel === 2; this.p = []; this.n = []; this.uv = []; this.c = []; this.mt = []; this.mc = []; }
  lados(n) { return this.fino ? n : this.nivel ? Math.max(8, Math.round(n / 2)) : n > 30 ? 10 : 6; }
  vert(p, n, a, m = [-1, -1]) {
    this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.c.push(a.c.r, a.c.g, a.c.b); this.mt.push(a.r, a.m, a.k); this.mc.push(m[0], m[1]);
    // o grão do couro usa a face mais de frente; no resto a coordenada fica parada, e não há relevo
    if (!a.grao) { this.uv.push(0, 0); return; }
    const x = Math.abs(n[0]), y = Math.abs(n[1]), z = Math.abs(n[2]), [u, v] = z >= x && z >= y ? [p[0], p[1]] : x >= y ? [p[2], p[1]] : [p[0], p[2]];
    this.uv.push(u * a.grao, v * a.grao);
  }
  geo(g, a, x = 0, y = 0, z = 0) {
    const G = g.index ? g.toNonIndexed() : g, P = G.attributes.position, N = G.attributes.normal;
    for (let i = 0; i < P.count; i++) this.vert([P.getX(i) + x, P.getY(i) + y, P.getZ(i) + z], [N.getX(i), N.getY(i), N.getZ(i)], a);
    g.dispose(); return this;
  }
  // caixa de canto arredondado, apoiada em y e centrada em x e z
  cx(w, h, d, x, y, z, a, r = .003, giro = 0) {
    r = Math.min(r, w / 2.02, h / 2.02, d / 2.02);
    if (!this.nivel && Math.max(w, h, d) < .013) return this; // de longe não se vê
    const g = r < .0008 || (!this.fino && r < .004) || (!this.nivel && r < .0085) ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, this.fino ? 3 : 1, r);
    if (giro) g.rotateY(giro);
    return this.geo(g, a, x, y + h / 2, z);
  }
  // cilindro em pé, apoiado em y
  cil(r1, r2, h, x, y, z, a, n = 28) { return this.geo(new THREE.CylinderGeometry(r2, r1, h, this.lados(n)), a, x, y + h / 2, z); }
  // cilindro deitado no eixo x (botões e manivelas do lado)
  cilX(r, h, x, y, z, a, n = 24) { return this.geo(new THREE.CylinderGeometry(r, r, h, this.lados(n)).rotateZ(Math.PI / 2), a, x, y, z); }
  // quatro pontos no sentido anti-horário, com a normal calculada
  quad(a, b, c, d, ac, marca) {
    const v = new THREE.Vector3(...b).sub(_a.set(...a)).cross(_b.set(...c).sub(_a)).normalize().toArray(), m = marca || [];
    for (const [q, i] of [[a, 0], [b, 1], [c, 2], [a, 0], [c, 2], [d, 3]]) this.vert(q, v, ac, m[i]);
    return this;
  }
  // tronco de pirâmide (prisma de SLR): base w0 × (z0..z1), topo w1 × (z2..z3)
  tronco(w0, z0, z1, w1, z2, z3, y0, y1, a) {
    const b = [[-w0 / 2, y0, z1], [w0 / 2, y0, z1], [w0 / 2, y0, z0], [-w0 / 2, y0, z0]], t = [[-w1 / 2, y1, z3], [w1 / 2, y1, z3], [w1 / 2, y1, z2], [-w1 / 2, y1, z2]];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.quad(b[i], b[j], t[j], t[i], a); }
    return this.quad(t[0], t[1], t[2], t[3], a);
  }
  // plaquinha com o nome da marca, virada para a frente (a faixa certa do atlas é escolhida por peça)
  marca(w, x, y, z, a = CASCO) {
    const h = w / PROP, x0 = x - w / 2, x1 = x + w / 2, y0 = y - h / 2, y1 = y + h / 2;
    return this.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], a, [[0, 0], [1, 0], [1, 1], [0, 1]]);
  }
  // perfil torneado em volta do eixo z, no centro (x, y). perfil: [raio, z, acabamento do trecho que chega aqui, dentes]
  torno(perfil, x = 0, y = 0, n = 40) {
    // de longe, os degraus pequenos do perfil somem
    if (!this.nivel) perfil = perfil.filter(([r, z], i) => { const a = perfil[i - 1], b = perfil[i + 1]; return !a || !b || !(Math.abs(r - a[0]) + Math.abs(z - a[1]) < (perfil[1][0] ? .07 : .2) * Math.max(...perfil.map(q => q[0]))); });
    for (let i = 1; i < perfil.length; i++) {
      const [r0, z0] = perfil[i - 1], [r1, z1, a, dentes] = perfil[i];
      const D = this.fino && dentes, N = D ? dentes * 2 : this.lados(n), dr = r1 - r0, dz = z1 - z0, l = Math.hypot(dr, dz) || 1;
      const pt = (r, zz, t) => [x + Math.cos(t) * r, y + Math.sin(t) * r, zz];
      for (let k = 0; k < N; k++) {
        const t0 = k / N * Math.PI * 2, t1 = (k + 1) / N * Math.PI * 2;
        if (D) { // dentes: um gomo alto, um baixo, e as laterais do alto
          const alto = k % 2, e = alto ? 1 : .955; this.quad(pt(r0 * e, z0, t0), pt(r0 * e, z0, t1), pt(r1 * e, z1, t1), pt(r1 * e, z1, t0), a);
          if (alto) { const q = (t) => [pt(r0 * .955, z0, t), pt(r0, z0, t), pt(r1, z1, t), pt(r1 * .955, z1, t)], u = q(t0), w = q(t1); this.quad(...u, a); this.quad(w[1], w[0], w[3], w[2], a); }
          continue;
        }
        const nn = (t) => [Math.cos(t) * dz / l, Math.sin(t) * dz / l, -dr / l];
        const v = [[pt(r0, z0, t0), nn(t0)], [pt(r0, z0, t1), nn(t1)], [pt(r1, z1, t1), nn(t1)], [pt(r1, z1, t0), nn(t0)]];
        for (const j of r1 < 1e-6 ? [0, 1, 2] : r0 < 1e-6 ? [0, 2, 3] : [0, 1, 2, 0, 2, 3]) this.vert(v[j][0], v[j][1], a);
      }
    }
    return this;
  }
  // vidro abaulado: gomos com normal lisa
  vidro(r, z, alto, x = 0, y = 0, n = 32, a = VIDRO) {
    const tons = [0x10131f, 0x1c1733, 0x141b38, 0x0b1018, 0x050608, 0x040405].map(c => ({ ...a, c: new THREE.Color(c) })), N = this.lados(n), G = [1, 2, 5][this.nivel], pt = (i, t) => { const k = i / G, c = Math.cos(k * 1.25), rr = r * Math.sin(k * 1.25) / Math.sin(1.25), zz = z + alto * (c - Math.cos(1.25)) / (1 - Math.cos(1.25)), inc = k * .55; return [[x + Math.cos(t) * rr, y + Math.sin(t) * rr, zz], [Math.cos(t) * Math.sin(inc), Math.sin(t) * Math.sin(inc), Math.cos(inc)]]; };
    for (let i = 0; i < G; i++) for (let k = 0; k < N; k++) {
      const t0 = k / N * Math.PI * 2, t1 = (k + 1) / N * Math.PI * 2, q = [pt(i + 1, t0), pt(i + 1, t1), pt(i, t1), pt(i, t0)];
      for (const j of i ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]) this.vert(q[j][0], q[j][1], tons[Math.round((j < 2 ? i + 1 : i) / G * (this.nivel ? 5 : 2))]);
    }
    return this;
  }
  fechar() {
    const g = new THREE.BufferGeometry(), f = (l, n) => new THREE.Float32BufferAttribute(l, n);
    g.setAttribute("position", f(this.p, 3)); g.setAttribute("normal", f(this.n, 3)); g.setAttribute("uv", f(this.uv, 2));
    g.setAttribute("color", f(this.c, 3)); g.setAttribute("aMat", f(this.mt, 3)); g.setAttribute("aMarca", f(this.mc, 2));
    g.computeBoundingBox(); return g;
  }
}
const _a = new THREE.Vector3(), _b = new THREE.Vector3();

// ---------- partes repetidas ----------
// botão de girar com a lateral serrilhada
function dial(m, r, h, x, y, z, a = CROMO, topo = null) {
  m.cil(r, r, h, x, y, z, a, 26); if (!m.fino) return;
  m.cil(r * .8, r * .76, .0008, x, y + h, z, topo || a, 26); m.cx(.0008, .0003, r * .5, x, y + h + .0007, z + r * .38, TINTA, 0);
  for (let i = 0; i < 18; i++) { const t = i / 18 * Math.PI * 2; m.cx(.0009, h * .8, .0009, x + Math.cos(t) * r, y + h * .1, z + Math.sin(t) * r, a, 0); }
}
const botao = (m, r, h, x, y, z, a = CROMO) => { m.cil(r, r * .92, h, x, y, z, a, 18); };
const sapata = (m, y, z, x = 0) => { m.cx(.02, .001, .018, x, y, z, ACO, 0); if (m.fino) for (const s of [-1, 1]) { m.cx(.0015, .003, .018, x + s * .0092, y, z, ACO, 0); m.cx(.004, .0008, .018, x + s * .008, y + .0024, z, ACO, 0); } };
const argolas = (m, w, y, z = 0) => { if (m.fino) for (const s of [-1, 1]) m.cilX(.0028, .003, s * w / 2, y, z, CROMO, 12); };
// costas de câmera digital: tela, visor, botões e direcional
function costasDigital(m, z, y, w, h, lx = -.012) {
  m.cx(w + .006, h + .006, .002, lx, y - .003, z, PLAST, .001); m.cx(w, h, .0012, lx, y, z - .001, TELA, 0);
  if (!m.fino) return;
  const bx = lx - w / 2 - .016; m.geo(new THREE.CylinderGeometry(.0085, .0085, .002, 24).rotateX(Math.PI / 2), CINZA, bx, y + h * .42, z); m.geo(new THREE.CylinderGeometry(.0035, .0035, .003, 16).rotateX(Math.PI / 2), PLAST, bx, y + h * .42, z);
  for (const dy of [-.002, h * .8, h]) m.geo(new THREE.CylinderGeometry(.0022, .0022, .002, 12).rotateX(Math.PI / 2), CINZA, bx + (dy > 0 ? .003 : 0), y + dy, z);
}
// lente embutida pequena (compacta e TLR)
function lentinha(m, r, z0, z1, x, y, a = CASCO, aro = PLAST) {
  const c = z1 - z0; m.torno([[r, z0], [r, z0 + c * .45, a], [r * .9, z0 + c * .5, a], [r * .9, z1, a], [r * .74, z1, aro], [r * .6, z1 - c * .3, FOSCO]], x, y, 36); m.vidro(r * .6, z1 - c * .3, c * .22, x, y, 28);
}

// ---------- as câmeras ----------
const CAMERAS = {
  // SLR mecânica: metal em cima e embaixo, couro no meio, prisma, manivela e alavanca
  v_slr(m) {
    m.cx(.139, .0105, .036, 0, 0, -.005, CASCO, .004); m.cx(.1385, .072, .034, 0, .002, -.005, COURO, .009); m.cx(.139, .0225, .036, 0, .0575, -.005, CASCO, .005);
    m.cx(.064, .058, .014, 0, .006, .0155, CASCO, .005); m.torno([[.031, .018], [.031, .0248, CROMO], [.024, .0248, CROMO]], 0, .038, 40);
    m.tronco(.052, -.021, .0205, .036, -.018, .0185, .0795, .0945, CASCO); m.tronco(.036, -.018, .0185, .024, -.014, .0145, .0945, .1005, CASCO); m.tronco(.053, -.0215, .021, .0525, -.0212, .0208, .068, .0798, CASCO); m.marca(.034, 0, .0745, .0214);
    sapata(m, .1005, 0); m.cx(.024, .015, .005, 0, .081, -.0225, PLAST, .002); m.cx(.016, .009, .0012, 0, .084, -.0249, VISOR, 0);
    dial(m, .0088, .0062, .052, .08, -.004, CROMO); dial(m, .0092, .0068, -.036, .08, -.006, CASCO); m.cil(.0075, .0075, .0048, -.057, .08, -.004, CROMO); botao(m, .0032, .0042, -.047, .08, .0065);
    m.cx(.03, .0022, .006, -.0535, .0848, -.0105, CROMO, .001, -.25);
    if (!m.fino) return;
    m.cx(.013, .0016, .0034, .052, .0868, -.004, CROMO, .0008, .5); botao(m, .0022, .0035, .0575, .0868, -.007);
    m.torno([[.0052, .012], [.0052, .0145, CROMO], [0, .0148, CROMO]], -.044, .046, 20); m.cx(.0034, .017, .002, -.044, .0295, .0137, CROMO, .001); // disparador automático
    m.torno([[.0036, .02], [.0036, .0243, CROMO], [0, .0243, CROMO]], .0365, .03, 16);
    m.cx(.112, .053, .0014, .004, .008, -.0225, COURO, .0006); m.cx(.034, .024, .001, .012, .022, -.0236, ACO, .0004); m.cx(.03, .02, .0008, .012, .024, -.0239, MARFIM, 0); // janela da caixa do filme
    m.cil(.006, .006, .0008, .018, -.0002, -.005, ACO, 20); m.cx(.004, .0018, .0012, -.054, .067, .0132, TINTA, 0); argolas(m, .138, .066, -.003);
  },
  // SLR autofoco dos anos 80 a 2000: plástico arredondado com empunhadura
  v_slraf(m) {
    m.cx(.139, .078, .037, 0, 0, -.0055, CASCO, .01); m.cx(.031, .073, .036, -.054, .001, .014, BORRACHA, .012); m.cx(.07, .072, .014, .004, .003, .0165, CASCO, .008); m.torno([[.032, .018], [.032, .0248, ACO], [.024, .0248, ACO]], 0, .038, 40);
    m.tronco(.058, -.021, .0235, .046, -.0185, .02, .077, .0905, CASCO); m.tronco(.046, -.0185, .02, .03, -.014, .013, .0905, .0965, CASCO); m.tronco(.06, -.0225, .0245, .058, -.021, .0235, .066, .0772, CASCO); m.marca(.036, 0, .0722, .0247);
    sapata(m, .0965, -.001); m.cx(.028, .019, .005, 0, .079, -.0225, BORRACHA, .003); m.cx(.018, .01, .0012, 0, .0835, -.0249, VISOR, 0);
    dial(m, .0105, .0062, .047, .0775, -.005, PLAST, CINZA); botao(m, .0052, .0028, -.054, .073, .024, ACO); m.cx(.026, .0012, .016, -.047, .0777, -.008, TELA, .0005);
    if (!m.fino) return;
    m.cx(.012, .0035, .006, -.053, .0765, .0085, PLAST, .0015); m.cx(.106, .06, .0014, .006, .008, -.0238, BORRACHA, .0006); m.cx(.014, .034, .001, .014, .022, -.0246, VISOR, 0);
    m.torno([[.0042, .02], [.0042, .0243, PLAST], [0, .0243, PLAST]], .04, .034, 16); m.cx(.004, .006, .002, -.034, .06, .0232, VERMELHO, .0008); argolas(m, .138, .066, -.003);
  },
  // telemétrica: topo liso com as três janelas
  v_rf(m) {
    m.cx(.133, .013, .032, 0, 0, -.004, CASCO, .006); m.cx(.1328, .076, .0315, 0, .001, -.004, COURO, .0145); m.cx(.133, .0215, .032, 0, .0585, -.004, CASCO, .006); m.cx(.062, .006, .03, .026, .0785, -.004, CASCO, .002);
    m.torno([[.027, .0095], [.027, .0195, CASCO], [.0235, .0248, CROMO], [.018, .0248, CROMO]], 0, .038, 40);
    m.cx(.018, .0115, .002, .049, .0655, .0118, FOSCO, .0008); m.cx(.0145, .008, .001, .049, .067, .0124, VISOR, 0); m.cx(.012, .008, .0015, .022, .067, .0118, MARFIM, .0006); m.cx(.007, .006, .0015, -.006, .068, .0118, VISOR, .0006); m.marca(.03, -.034, .0705, .0123);
    sapata(m, .0845, -.006, .02); dial(m, .0082, .0065, -.03, .0795, -.005, CROMO); m.cil(.0075, .0075, .0045, -.054, .0795, -.004, CROMO); botao(m, .003, .004, -.043, .0795, .001); dial(m, .0066, .0045, .0575, .0795, -.004, CROMO);
    m.cx(.028, .002, .0052, -.05, .084, -.0095, CROMO, .001, -.22);
    if (!m.fino) return;
    m.cx(.003, .014, .002, .037, .037, .0125, CROMO, .001); m.cx(.012, .008, .002, .049, .067, -.0205, FOSCO, .001); m.cx(.008, .005, .001, .049, .0685, -.0215, VISOR, 0); m.cx(.108, .05, .001, 0, .009, -.0198, COURO, .0005); m.cil(.006, .006, .0008, -.04, -.0002, -.004, ACO, 20); argolas(m, .132, .066, -.002);
  },
  // compacta de filme com autofoco: plástico, flash e tampa da lente
  v_compacta(m) {
    m.cx(.111, .063, .031, 0, 0, -.0015, CASCO, .011); m.cx(.055, .054, .0036, .018, .0045, .0142, PLAST, .0017); lentinha(m, .0186, .0155, .0298, .015, .0363);
    m.cx(.028, .0135, .0022, -.034, .044, .0141, FLASH, .001); m.cx(.013, .0085, .0016, .006, .0545, .0141, VISOR, .0007); m.cx(.007, .006, .0016, .021, .0555, .0141, VISOR, .0007); m.marca(.027, -.034, .037, .0144);
    m.cil(.0062, .0062, .0026, -.038, .0628, -.001, ACO, 20); m.cx(.02, .0012, .011, .005, .0627, -.002, TELA, .0005);
    if (!m.fino) return;
    for (let i = 0; i < 5; i++) m.cx(.0012, .026, .0018, -.045 + i * .0035, .006, .0138, PLAST, .0006);
    for (const x of [.026, .036]) botao(m, .0026, .0016, x, .0628, -.002, PLAST); m.cx(.092, .048, .0014, .002, .006, -.0172, PLAST, .0006); m.cx(.012, .008, .0014, .006, .052, -.0173, FOSCO, .0006); m.cx(.012, .03, .0008, .02, .014, -.0178, VISOR, 0); m.cx(.003, .003, .001, .043, .05, .0142, VERMELHO, .0004); argolas(m, .108, .05);
  },
  // compacta digital: metal fino, tela atrás
  v_digital(m) {
    m.cx(.097, .055, .023, 0, 0, -.001, CASCO, .009); m.torno([[.0235, .009], [.0235, .0118, ACO], [.0195, .0118, ACO]], .015, .0319, 40); lentinha(m, .0186, .0105, .0248, .015, .0319, ACO);
    m.cx(.015, .0068, .0016, -.022, .044, .0101, FLASH, .0007); m.cx(.004, .004, .0014, -.008, .0455, .0101, LARANJA, .0006); m.marca(.026, -.026, .036, .01065);
    m.cil(.0062, .0062, .0022, -.024, .0548, -.001, ACO, 20); m.cil(.0036, .0036, .0012, -.01, .0546, -.001, ACO, 16); m.cx(.002, .022, .003, -.041, .008, .0098, CASCO, .0009);
    costasDigital(m, -.0113, .008, .058, .04, .013);
    if (m.fino) argolas(m, .094, .04);
  },
  // DSLR: corpo alto de borracha, prisma com flash, tela atrás
  v_dslr(m) { dslr(m, 0); },
  // DSLR profissional: empunhadura vertical embaixo
  v_dslrpro(m) { dslr(m, .04); m.cx(.138, .07, .046, 0, 0, -.008, CASCO, .01); m.cx(.034, .07, .056, -.0535, 0, .012, BORRACHA, .012); if (m.fino) { m.cx(.036, .011, .0014, -.01, .022, -.0314, TELA, 0); for (const x of [.03, .042]) m.geo(new THREE.CylinderGeometry(.0025, .0025, .002, 12).rotateX(Math.PI / 2), CINZA, x, .027, -.0312); } },
  // mirrorless moderna: baixa, com visor no meio
  v_mirrorless(m) {
    m.cx(.123, .066, .034, 0, 0, -.003, CASCO, .008); m.cx(.029, .064, .04, -.0445, 0, .01, BORRACHA, .011); m.cx(.034, .048, .0024, .042, .008, .0142, BORRACHA, .001); m.torno([[.0335, .01], [.0335, .0165, CASCO], [.0315, .0208, ACO], [.024, .0208, ACO]], .008, .035, 40);
    m.tronco(.044, -.017, .015, .03, -.015, .008, .065, .0835, CASCO); m.marca(.026, 0, .0695, .0151); sapata(m, .0835, -.004); m.cx(.028, .017, .005, 0, .064, -.0178, BORRACHA, .003); m.cx(.018, .009, .0012, 0, .068, -.0203, VISOR, 0);
    dial(m, .0085, .0055, -.034, .0655, -.006, PLAST, CINZA); dial(m, .0065, .0042, -.052, .0655, -.01, PLAST); botao(m, .005, .0026, -.046, .064, .018, ACO); dial(m, .008, .005, .046, .0655, -.004, PLAST, CINZA);
    costasDigital(m, -.0198, .008, .066, .045, .013);
    if (m.fino) { m.torno([[.0038, .012], [.0038, .0166, PLAST], [0, .0166, PLAST]], .046, .02, 14); argolas(m, .121, .058); }
  },
  // mirrorless de jeito antigo: topo de metal, couro e botões à mostra
  v_retro(m) {
    m.cx(.121, .009, .032, 0, 0, -.003, CASCO, .003); m.cx(.1205, .064, .0315, 0, .002, -.003, COURO, .006); m.cx(.121, .017, .032, 0, .0525, -.003, CASCO, .004); m.cx(.02, .046, .009, -.047, .008, .0145, COURO, .004); m.torno([[.0335, .01], [.0335, .0165, CASCO], [.0315, .0208, CROMO], [.024, .0208, CROMO]], .008, .035, 40);
    m.tronco(.046, -.017, .015, .026, -.013, .009, .069, .0835, CASCO); m.marca(.025, 0, .0625, .0134); sapata(m, .0835, -.003); m.cx(.024, .014, .005, 0, .067, -.0178, BORRACHA, .003); m.cx(.016, .008, .0012, 0, .07, -.0203, VISOR, 0);
    dial(m, .0088, .0062, -.034, .069, -.004, CASCO); dial(m, .0076, .0056, -.052, .069, -.006, CASCO); dial(m, .0088, .0062, .045, .069, -.004, CASCO); botao(m, .0036, .0045, -.0435, .069, .0075);
    costasDigital(m, -.0198, .008, .064, .043, .013); argolas(m, .119, .06);
  },
  // mirrorless ou digital sem corcova, estilo telemétrica
  v_reto(m) {
    m.cx(.121, .064, .032, 0, 0, -.003, CASCO, .007); m.cx(.024, .052, .01, -.046, .005, .0135, BORRACHA, .0048); m.torno([[.0335, .01], [.0335, .0165, CASCO], [.0315, .0208, ACO], [.024, .0208, ACO]], .008, .035, 40);
    m.cx(.014, .0085, .0016, .046, .0505, .0131, VISOR, .0007); m.marca(.023, -.024, .058, .0134); sapata(m, .064, -.004, .008); dial(m, .0085, .0055, -.032, .0635, -.005, PLAST, CINZA); dial(m, .0065, .0045, -.05, .0635, -.009, PLAST); botao(m, .0045, .0026, -.046, .0635, .005, ACO);
    costasDigital(m, -.0198, .007, .064, .043, .013); argolas(m, .119, .054);
  },
  // médio formato modular: cubo, magazine de filme, visor de cintura e manivela
  v_medio(m) {
    m.cx(.081, .081, .079, 0, .003, -.001, COURO, .004); for (const y of [0, .0815]) m.cx(.083, .0055, .082, 0, y, -.001, CASCO, .002); for (const s of [-1, 1]) m.cx(.0035, .084, .0035, s * .0398, .002, .0392, CASCO, .001);
    m.torno([[.0375, .036], [.0375, .0418, CASCO], [.026, .0418, CROMO]], 0, .045, 44); m.marca(.03, 0, .0843, .0401);
    m.cx(.079, .078, .025, 0, .004, -.0555, COURO, .004); for (const y of [.001, .079]) m.cx(.081, .005, .027, 0, y, -.0555, CASCO, .0015); m.cx(.066, .021, .064, 0, .0868, -.002, CASCO, .003); m.cx(.058, .0012, .056, 0, .1078, -.002, COURO, .0005);
    if (!m.fino) return;
    m.cx(.004, .012, .001, .012, .098, .0302, CROMO, .0004); m.cilX(.0045, .0014, .0408, .07, -.056, VISOR, 16); m.cx(.05, .004, .0014, 0, .083, -.0415, CROMO, .0005); // cortina do magazine
    m.torno([[.004, .036], [.004, .0415, CROMO], [0, .0415, CROMO]], -.032, .013, 16);
  },
  // TLR: duas lentes, visor de cintura e manivela
  v_tlr(m) {
    m.cx(.071, .114, .064, 0, .003, -.0025, COURO, .004); for (const y of [0, .1155]) m.cx(.073, .0055, .066, 0, y, -.0025, CASCO, .002); m.cx(.056, .102, .0095, 0, .01, .0268, CASCO, .0046);
    lentinha(m, .0206, .029, .0608, 0, .04, CROMO); lentinha(m, .0206, .029, .0608, 0, .092, CROMO); m.marca(.03, 0, .1176, .0308);
    m.cx(.065, .0155, .058, 0, .1208, -.0025, CASCO, .002); m.cx(.055, .0012, .048, 0, .1362, -.0025, COURO, .0005); m.cilX(.0125, .0022, .0364, .078, .002, CROMO, 28); m.cilX(.013, .0022, -.0364, .046, .002, CROMO, 28);
    if (!m.fino) return;
    for (const s of [-1, 1]) m.torno([[.0058, .031], [.0058, .0345, CROMO, 14], [0, .0345, PLAST]], s * .0205, .066, 20); m.cx(.003, .02, .003, .037, .058, .002, CROMO, .001); botao(m, .0036, .0015, .021, .008, .0305); m.cx(.05, .09, .001, 0, .014, -.0346, COURO, .0004); m.cilX(.006, .0018, -.0364, .1, -.012, ACO, 18);
  },
  // instantânea de caixa: frente inclinada, flash em cima, saída da foto embaixo
  v_instantanea(m) {
    m.cx(.108, .038, .098, 0, 0, -.006, CASCO, .009); m.tronco(.106, -.05, .04, .102, -.034, .018, .034, .092, PLAST); m.cx(.104, .022, .05, 0, .078, -.006, CASCO, .008);
    m.cx(.082, .005, .003, 0, .012, .0425, FOSCO, .001); m.cx(.036, .013, .003, -.028, .082, .0185, FLASH, .001); m.cx(.016, .012, .003, .035, .0825, .0185, VISOR, .001); m.cx(.05, .043, .022, .004, .034, .031, PLAST, .006); lentinha(m, .0186, .04, .0498, .004, .056, PLAST);
    m.cx(.0075, .0075, .006, -.041, .043, .033, VERMELHO, .002); m.cx(.012, .0075, .003, -.044, .056, .028, PLAST, .001); m.marca(.03, 0, .0255, .0434);
    if (!m.fino) return;
    for (const [i, a] of [VERMELHO, LARANJA, acab(0xd9c23a, .5), acab(0x3f8a4c, .5), acab(0x2f6ea8, .5)].entries()) m.cx(.0032, .03, .0008, .0375 + i * .0033, .004, .0432, a, 0); m.cx(.018, .012, .008, .034, .08, -.034, FOSCO, .003);
  },
  // câmera de caixa: papelão com couro, alça em cima e lente simples
  v_caixa(m) {
    m.cx(.072, .096, .108, 0, 0, -.004, COURO, .003); m.cx(.073, .097, .004, 0, 0, .049, CASCO, .0015); lentinha(m, .0148, .0495, .0564, 0, .046, CROMO); for (const x of [-.018, .018]) m.cx(.013, .011, .0014, x, .078, .051, VISOR, .0006); m.marca(.026, 0, .0185, .0514);
    m.cx(.012, .0035, .062, 0, .1015, -.006, COURO, .0015); for (const z of [-.036, .024]) m.cx(.0125, .009, .004, 0, .0955, z, ACO, .001); m.cilX(.0095, .005, .038, .078, -.03, ACO, 24); if (m.fino) { m.cx(.003, .012, .0022, -.032, .03, .0512, CROMO, .001); m.cilX(.004, .001, .0364, .03, 0, ACO, 14); }
  },
  // fole: corpo fino, porta aberta e lente na ponta do fole
  v_fole(m) {
    m.cx(.138, .078, .026, 0, 0, -.014, COURO, .009); m.cx(.139, .006, .027, 0, .074, -.014, CASCO, .002); m.cx(.1, .003, .05, 0, .001, .024, CASCO, .001);
    const n = m.fino ? 7 : 3; for (let i = 0; i < n; i++) m.cx(.074 - i * .034 / n, .062 - i * .024 / n, .038 / n * .72, 0, .007 + i * .012 / n, .001 + (i + .5) * .038 / n, FOSCO, .001);
    m.cx(.044, .046, .004, 0, .014, .04, CASCO, .0018); lentinha(m, .019, .0415, .0535, 0, .037, CROMO); m.cx(.022, .012, .018, 0, .08, -.014, CASCO, .002); m.cx(.01, .007, .001, 0, .0825, -.0048, VISOR, 0); m.marca(.026, 0, .0585, .0422);
    dial(m, .008, .005, .052, .08, -.014, CROMO); dial(m, .008, .005, -.052, .08, -.014, CROMO); if (m.fino) for (const s of [-1, 1]) m.cx(.0016, .004, .034, s * .042, .006, .022, CROMO, .0006, s * .22);
  },
};
function dslr(m, b) { // b: altura do punho vertical
  m.cx(.138, .072, .046, 0, b, -.008, CASCO, .014); m.cx(.034, .076, .058, -.0535, b, .013, BORRACHA, .014); m.cx(.078, .066, .024, .008, b + .005, .0215, CASCO, .01); m.cx(.034, .05, .006, .05, b + .01, .0135, BORRACHA, .0028); m.torno([[.036, .03], [.036, .0345, ACO], [.026, .0345, ACO]], .008, b + .039, 44);
  m.tronco(.064, -.026, .03, .054, -.023, .025, b + .072, b + .09, CASCO); m.tronco(.054, -.023, .025, .036, -.016, .013, b + .09, b + .099, CASCO); m.tronco(.066, -.027, .0315, .064, -.026, .03, b + .06, b + .0722, CASCO); m.marca(.037, 0, b + .0665, .0319); sapata(m, b + .099, -.002);
  m.cx(.032, .022, .007, 0, b + .073, -.0275, BORRACHA, .004); m.cx(.02, .011, .0012, 0, b + .079, -.0313, VISOR, 0); dial(m, .0105, .0065, .05, b + .0705, -.007, PLAST, CINZA); m.cx(.034, .0016, .022, -.0485, b + .0715, -.013, TELA, .0007); botao(m, .0056, .003, -.0535, b + .0745, .028, ACO); m.cx(.012, .0035, .006, -.0535, b + .0745, .012, PLAST, .0015);
  costasDigital(m, -.0315, b + .01, .064, .046, .014);
  if (!m.fino) return;
  for (let i = 0; i < 3; i++) botao(m, .0023, .0016, -.058 + i * .009, b + .0725, .001, CINZA); m.torno([[.0046, .025], [.0046, .0302, PLAST], [0, .0302, PLAST]], .0475, b + .028, 16); m.cx(.003, .005, .002, -.034, b + .062, .0325, VERMELHO, .0008); argolas(m, .137, b + .062, -.006);
}

// ---------- as lentes: raio 1, comprimento 1 (de -0,5 a 0,5), esticadas para o tamanho de cada uma ----------
const frente = (r, a = PLAST) => [[r, .5, a], [r * .86, .5, PLAST], [r * .8, .43, FOSCO], [r * .74, .43, FOSCO]];
const marcas = (m, r, z, n = 9) => { if (!m.fino) return; for (let i = 0; i < n; i++) { const t = Math.PI * (.2 + .6 * i / (n - 1)), c = Math.cos(t), s = Math.sin(t), k = .045, R = r * 1.004; m.quad([c * R + s * k, s * R - c * k, z - .022], [c * R - s * k, s * R + c * k, z - .022], [c * R - s * k, s * R + c * k, z + .022], [c * R + s * k, s * R - c * k, z + .022], i === n >> 1 ? LARANJA : TINTA); } };
const LENTES = {
  // manual: anel de diafragma, anel de foco serrilhado
  v_manual(m) { m.torno([[0, -.5], [.8, -.5, FOSCO], [.8, -.44, ACO], [.92, -.43, CASCO], [.92, -.3, CASCO, 26], [.96, -.27, CASCO], [.96, -.08, CASCO], [1, -.06, BORRACHA], [1, .26, BORRACHA, 40], [.93, .28, CASCO], ...frente(.93, CASCO)], 0, 0, 40); marcas(m, .96, -.2); marcas(m, .96, -.12, 6); m.vidro(.74, .43, .035); },
  // cromada antiga: metal com anéis recortados
  v_cromada(m) { m.torno([[0, -.5], [.8, -.5, FOSCO], [.8, -.44, ACO], [1, -.42, CASCO], [1, -.2, CASCO, 22], [.86, -.17, CASCO], [.86, .02, CASCO], [.95, .04, CASCO], [.95, .22, CASCO, 30], [.84, .25, PLAST], ...frente(.84, CASCO)], 0, 0, 40); m.vidro(.62, .43, .035); },
  // autofoco: corpo liso e anel de foco estreito
  v_af(m) { m.torno([[0, -.5], [.82, -.5, FOSCO], [.82, -.45, ACO], [.9, -.44, PLAST], [.93, -.34, CASCO], [.98, -.1, CASCO], [.98, .1, CASCO], [1, .12, BORRACHA], [1, .32, BORRACHA, 44], [.96, .34, CASCO], ...frente(.96, CASCO)], 0, 0, 40); m.vidro(.76, .43, .035); if (m.fino) m.cx(.42, .06, .2, 0, .95, -.1, VISOR, 0); },
  // zoom: dois anéis de borracha e filete colorido
  v_zoom(m) { m.torno([[0, -.5], [.76, -.5, FOSCO], [.76, -.46, ACO], [.86, -.45, CASCO], [.88, -.3, CASCO], [.94, -.28, BORRACHA], [.94, .02, BORRACHA, 40], [.9, .04, CASCO], [.96, .16, CASCO], [.98, .18, BORRACHA], [.98, .32, BORRACHA, 44], [1, .35, CASCO], [1, .4, CASCO], [1, .43, OURO], ...frente(1, CASCO)], 0, 0, 40); marcas(m, .9, .1, 7); m.vidro(.8, .43, .03); },
  // teleobjetiva: tubo que alarga e para-sol
  v_tele(m) { m.torno([[0, -.5], [.6, -.5, FOSCO], [.6, -.47, ACO], [.68, -.46, CASCO], [.7, -.34, CASCO], [.76, -.33, BORRACHA], [.76, -.12, BORRACHA, 34], [.74, -.1, CASCO], [.96, .12, CASCO], [.96, .26, CASCO], [.96, .28, VERMELHO], [1, .29, PLAST], ...frente(1)], 0, 0, 40); marcas(m, .74, -.4, 5); m.vidro(.74, .43, .015); },
};

// ---------- atlas com os nomes das marcas ----------
const PROP = 3.6, MARCAS = ["", "Canon", "Nikon", "SONY", "FUJIFILM", "OLYMPUS", "Leica", "LUMIX", "PENTAX", "HASSELBLAD", "Mamiya", "minolta", "CONTAX", "Rollei", "Kodak", "BRONICA", "Polaroid", "ФЭД", "RICOH", "Zeiss Ikon", "YASHICA", "Konica", "SIGMA", "EXAKTA", "Argus"];
const APELIDO = { Panasonic: "LUMIX", Ihagee: "EXAKTA", URSS: "ФЭД" };
function marcaDe(c) {
  let n = APELIDO[c?.b] || c?.b || "";
  if (c?.b === "URSS") return 0; // são várias fábricas: fica sem nome
  return Math.max(0, MARCAS.findIndex(x => x.toLowerCase() === n.toLowerCase()));
}
function atlasMarcas() {
  const W = 230, H = 64, c = document.createElement("canvas"); c.width = W; c.height = H * MARCAS.length;
  const g = c.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, W, c.height); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle";
  MARCAS.forEach((t, i) => { let s = 60; do g.font = `bold ${s}px "Helvetica Neue",Arial,sans-serif`; while (g.measureText(t).width > W * .94 && --s); g.fillText(t, W / 2, (i + .54) * H); });
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
}
// grão do couro e da borracha
function texGrao() {
  const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"); g.fillStyle = "#777"; g.fillRect(0, 0, 128, 128);
  let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 520; i++) { const x = r() * 128, y = r() * 128, a = 2 + r() * 3.5, v = 90 + r() * 165 | 0; g.fillStyle = `rgb(${v},${v},${v})`; for (const dx of [-128, 0, 128]) for (const dy of [-128, 0, 128]) { g.beginPath(); g.arc(x + dx, y + dy, a, 0, 7); g.fill(); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}

// ---------- material único: cor e acabamento vêm dos vértices; metal, poeira, vidro ruim e marca, de cada peça ----------
let material = null;
function criarMaterial() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, bumpMap: texGrao(), bumpScale: 1.1, envMapIntensity: 1.2 });
  const marcas = { value: atlasMarcas() };
  m.onBeforeCompile = (s) => {
    s.uniforms.uMarcas = marcas;
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>
attribute vec3 aMat; attribute vec2 aMarca; attribute vec3 aCor; attribute vec3 aEstado;
varying vec3 vMat; varying vec3 vMarca; varying vec3 vCor; varying vec2 vEstado;`)
      .replace("#include <color_vertex>", `#include <color_vertex>
vMat = aMat; vCor = aCor;
vEstado = vec2(aEstado.x * (.2 + .8 * smoothstep(.2, .9, normalize(mat3(instanceMatrix) * normal).y)), aEstado.y); // a poeira assenta por cima
vMarca = vec3(aMarca.x, 1. - (aEstado.z + 1. - aMarca.y) / ${MARCAS.length}., aMarca.x < -.5 ? 0. : 1.);`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
uniform sampler2D uMarcas; varying vec3 vMat; varying vec3 vMarca; varying vec3 vCor; varying vec2 vEstado;`)
      .replace("#include <color_fragment>", `#include <color_fragment>
float ehVidro = step(1.5, vMat.z), ehCasco = step(.5, vMat.z) * (1. - ehVidro), claro = dot(vCor, vec3(.3, .6, .1));
diffuseColor.rgb = mix(diffuseColor.rgb, vCor, ehCasco);
float letra = texture2D(uMarcas, vMarca.xy).r * step(.99, vMarca.z);
diffuseColor.rgb = mix(diffuseColor.rgb, claro > .25 ? vec3(.012) : vec3(.86), letra);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.254, .205, .133), vEstado.x * (1. - ehVidro));
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.485, .509, .468), vEstado.y * ehVidro);`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = min(1., vMat.x + vEstado.x * .5 * (1. - ehVidro) + vEstado.y * .4 * ehVidro + letra * .3);")
      .replace("#include <metalnessmap_fragment>", "float metalnessFactor = mix(vMat.y, .1 + .75 * smoothstep(.28, .45, claro), ehCasco) * (1. - letra) * (1. - vEstado.x);");
  };
  return m;
}

// ---------- o que o jogo.js usa ----------
const moldes = new Map();
function molde(k, nivel) { // nivel: 0 longe, 1 meio, 2 perto e na mão
  const ch = k + nivel;
  if (!moldes.has(ch)) { const m = new Molde(nivel); (CAMERAS[k] || LENTES[k])(m); moldes.set(ch, m.fechar()); }
  return moldes.get(ch);
}
export const TIPOS = [...Object.keys(CAMERAS), ...Object.keys(LENTES)];
export const triangulos = (k) => [0, 1, 2].map(n => molde(k, n).attributes.position.count / 3);
// Entradas para a tabela PECAS do jogo.js: a malha detalhada (é ela que mede o tamanho).
export const PECAS_VISUAIS = Object.fromEntries(TIPOS.map(k => [k, { get geo() { return molde(k, 2); }, visual: true }]));

function malha(k, nivel, n) {
  material ||= criarMaterial();
  const base = molde(k, nivel), g = new THREE.BufferGeometry();
  for (const [a, v] of Object.entries(base.attributes)) g.setAttribute(a, v);
  g.boundingBox = base.boundingBox;
  for (const a of ["aCor", "aEstado"]) g.setAttribute(a, new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3));
  const im = new THREE.InstancedMesh(g, material, n); im.castShadow = im.receiveShadow = true; return im;
}
function por(im, i, e) { e.m.toArray(im.instanceMatrix.array, i * 16); im.geometry.attributes.aCor.setXYZ(i, e.cor.r, e.cor.g, e.cor.b); im.geometry.attributes.aEstado.setXYZ(i, e.suj || 0, e.vid || 0, e.marca || 0); }
// Uma peça solta, para a sua mão.
export function malhaSolta(k, e, m) { const im = malha(k, 2, 1); por(im, 0, { ...e, m }); return im; }

// Todas as peças de um tipo. A cada passo ou virada de cabeça, só entram no desenho as que estão à sua frente,
// cada uma no nível de detalhe da distância dela.
const PERTO = { camera: .85, lente: .6 }, MEIO = 1.9;
class Lote {
  constructor(k, lista, cena) {
    this.itens = lista.map(e => ({ e, p: new THREE.Vector3().setFromMatrixPosition(e.m), fora: false }));
    this.perto = LENTES[k] ? PERTO.lente : PERTO.camera;
    this.malhas = [0, 1, 2].map(n => malha(k, n, lista.length));
    for (const im of this.malhas) { im.frustumCulled = false; im.count = 0; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); cena.add(im); }
  }
  // olhar: direção da câmera; abre: cosseno do meio ângulo que ela vê (-1 = tudo em volta)
  // vao: a porta da loja { x0, x1, alto } em z = 0, quando se olha da rua; só entra o que aparece por ela
  atualizar(olho, olhar, abre, vao) {
    const n = [0, 0, 0];
    for (const it of this.itens) {
      if (it.fora) continue;
      const x = it.p.x - olho.x, y = it.p.y - olho.y, z = it.p.z - olho.z, d = Math.sqrt(x * x + y * y + z * z);
      if (d > .5 && x * olhar.x + y * olhar.y + z * olhar.z < d * abre) continue;
      if (vao) { const t = -it.p.z / (olho.z - it.p.z), px = it.p.x + x * -t, py = it.p.y - y * t; if (px < vao.x0 - .15 || px > vao.x1 + .15 || py > vao.alto + .15) continue; }
      const q = d < this.perto ? 2 : d < MEIO ? 1 : 0; por(this.malhas[q], n[q]++, it.e);
    }
    this.malhas.forEach((im, q) => {
      im.count = n[q]; im.visible = n[q] > 0; if (!n[q]) return;
      for (const a of [im.instanceMatrix, im.geometry.attributes.aCor, im.geometry.attributes.aEstado]) { a.clearUpdateRanges(); a.addUpdateRange(0, n[q] * a.itemSize); a.needsUpdate = true; }
    });
  }
}
export function criarLotes(cena) {
  const lotes = {}, olho = new THREE.Vector3(), olhar = new THREE.Vector3(), ultOlho = new THREE.Vector3(), ultOlhar = new THREE.Vector3();
  let sujo = true, tudo = false;
  return {
    montar(k, lista) { lotes[k] = new Lote(k, lista, cena); },
    mover(k, i) { const it = lotes[k]?.itens[i]; if (it) { it.p.setFromMatrixPosition(it.e.m); sujo = true; } }, // a física mudou e.m
    esconder(k, i) { lotes[k].itens[i].fora = sujo = true; },
    // chamado a cada quadro; só trabalha quando você andou uns 8 cm, virou uns 8 graus ou uma peça mudou.
    // sombras: neste quadro as sombras vão ser refeitas, e quem está atrás de você também faz sombra.
    atualizar(camera, sombras = false, vao = null) {
      olho.setFromMatrixPosition(camera.matrixWorld); camera.getWorldDirection(olhar);
      if (!sujo && sombras === tudo && olho.distanceToSquared(ultOlho) < .0064 && olhar.dot(ultOlhar) > .99) return;
      ultOlho.copy(olho); ultOlhar.copy(olhar); sujo = false; tudo = sombras;
      const v = Math.tan(camera.fov * Math.PI / 360), meio = Math.atan(v * Math.hypot(1, camera.aspect)) + .3; // canto da tela e uma folga
      const abre = sombras ? -1.01 : Math.cos(Math.min(meio, Math.PI));
      const porta = !sombras && olho.z > .3 ? vao : null; for (const l of Object.values(lotes)) l.atualizar(olho, olhar, abre, porta);
    },
  };
}

// Que desenho combina com a câmera do site, pelo tipo e pelo ano.
const sorte = (n, k) => { const x = Math.sin((n + 1) * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }; // fixo por peça
function desenhoDe(tipo, c) {
  const t = c?.t || "", n = c?.n || "";
  if (/^Instantânea/.test(t)) return "instantanea"; if (/^Caixa/.test(t)) return "caixa"; if (/^Fole/.test(t)) return "fole";
  if (tipo === "medio" && /Telemétrica|Compacta/.test(t)) return "rf";
  if (tipo === "slr") return /AF/.test(t) || (c?.y || 0) >= 1990 ? "slraf" : "slr";
  if (tipo === "dslr") return /^DSLR profissional/.test(t) ? "dslrpro" : "dslr";
  if (tipo === "compacta") return /digital/.test(t) ? "digital" : /telemétrica/.test(t) ? "rf" : "compacta";
  if (tipo === "mirrorless") return /X-T\d|OM-\d|OM-D|E-M\d|\bZ ?fc?\b/i.test(n) ? "retro" : /X-E|X-Pro|X-M|X-A|PEN|E-P|NEX|α?6\d00|A6\d00|EOS M|GX|GF|GM|\bJ\d|\bS\d\b|A7C|\bfp\b|\bTL?2?\b|\bCL\b/i.test(n) ? "reto" : "mirrorless";
  return tipo; // rf, medio, tlr
}
const desenhoLente = (cromada, ano, r, c, zoom) => c / r > 3.6 ? "v_tele" : zoom ? "v_zoom" : cromada && ano < 1976 ? "v_cromada" : ano < 1987 ? "v_manual" : "v_af";

// Monta uma câmera provisória. peca(tipo, base, x, y, z, sx, sy, sz, cor, id): a função do jogo.js que guarda cada parte.
export function montarCamera(peca, base, tipo, est, id, acaso) {
  const c = est?.camera, ano = c?.y || 1975, cromada = ano < 1988 && acaso() < .5, K = CORES, n = est?.n ?? id, d = desenhoDe(tipo, c), marca = marcaDe(c);
  const caixa = (k, x, y, z, w, h, f) => peca(k, base, x, y, z, w, h, f, K.preto, id);
  const visual = (cor) => peca("v_" + d, base, 0, 0, 0, 1, 1, 1, cor, id, null, marca);
  // lente trocável ou fixa: a caixa simples, o vidro (para os defeitos) e o desenho
  const lente = (x, y, z, r, l, k = null, cor = K.preto) => {
    peca("lente", base, x, y, z + l / 2, r, r, l, cor, id); peca("vidroLente", base, x, y, z + l + .0005, r * .75, r * .75, 1, K.preto, id);
    if (k) peca(k, base, x, y, z + l / 2, r, r, l, cor, id);
  };
  const metal = cromada ? K.cromo : K.preto;
  if (d === "compacta" || d === "digital") {
    const dig = d === "digital", cores = dig ? [K.preto, K.prata, K.prata, K.vermelho, K.azul] : [K.preto, K.prata, K.champanhe], w = dig ? .098 : .112, h = dig ? .058 : .066, f = dig ? .026 : .036;
    caixa("corpo", 0, h / 2, 0, w, h, f); lente(.015, h * .55, f / 2, .019, .012); visual(cores[acaso() * cores.length | 0]);
  } else if (d === "dslr" || d === "dslrpro") {
    const b = d === "dslrpro" ? .04 : 0, l = .045 + acaso() * .045, h = .078 + b;
    caixa("corpo", 0, h / 2, 0, .145, h, .07); caixa("corpo", -.0545, h / 2, .01, .036, h, .09); caixa("corpo", 0, h + .015, 0, .066, .032, .06);
    lente(.008, b + .039, .035, .034, l, desenhoLente(false, ano, .034, l, l > .062)); visual(K.preto);
  } else if (d === "mirrorless" || d === "retro" || d === "reto") {
    const l = .035 + acaso() * .045, prata = d === "retro" ? .55 : d === "reto" ? .4 : 0;
    caixa("corpo", 0, .035, 0, .125, .07, .042); caixa("corpo", -.0445, .035, .01, .034, .07, .062); if (d !== "reto") caixa("corpo", 0, .078, 0, .046, .018, .04);
    lente(.008, .035, .021, .03, l, desenhoLente(false, ano, .03, l, l > .055)); visual(sorte(n, 1) < prata ? K.prata : K.preto);
  } else if (d === "medio") {
    caixa("corpo", 0, .045, 0, .085, .09, .085); caixa("topo", 0, .045, -.055, .085, .09, .028); caixa("topo", 0, .1, 0, .07, .02, .07);
    lente(0, .045, .042, .036, .07, desenhoLente(cromada, ano, .036, .07), metal); visual(cromada || sorte(n, 2) < .5 ? K.cromo : K.preto);
  } else if (d === "tlr") {
    caixa("corpo", 0, .06, 0, .08, .12, .072); caixa("topo", 0, .13, 0, .07, .02, .065); lente(0, .04, .035, .021, .026); lente(0, .092, .035, .021, .026); visual(sorte(n, 2) < .6 ? K.cromo : K.preto);
  } else if (d === "instantanea") {
    caixa("corpo", 0, .02, -.006, .11, .04, .1); caixa("corpo", 0, .07, -.008, .108, .062, .062); caixa("corpo", .004, .056, .032, .054, .046, .024); lente(.004, .056, .044, .019, .006); visual(c?.y > 1990 || sorte(n, 2) < .5 ? K.marfim : K.preto);
  } else if (d === "caixa") {
    caixa("corpo", 0, .053, -.001, .083, .107, .114); lente(0, .046, .0545, .015, .002); visual(K.preto);
  } else if (d === "fole") {
    caixa("corpo", 0, .046, -.014, .14, .092, .028); caixa("corpo", 0, .034, .024, .1, .068, .05); lente(0, .037, .049, .019, .005); visual(K.cromo);
  } else {
    const slr = d !== "rf", l = slr ? .045 + acaso() * .03 : .028, r = slr ? .03 : .022, w = slr ? .142 : .136;
    caixa("corpo", 0, .03, 0, w, .06, .05); caixa("topo", 0, .07, 0, w, .022, .048); if (slr) caixa("topo", 0, .093, .002, .056, .026, .046); else caixa("topo", 0, .0845, -.004, w - .004, .0075, .034);
    if (d === "slraf") caixa("corpo", -.054, .038, .016, .034, .076, .034);
    lente(0, .038, .025, r, l, desenhoLente(cromada && (slr ? acaso() < .4 : true), ano, r, l, slr && ano > 1980 && l > .06), !slr && cromada ? K.cromo : K.preto); visual(metal);
  }
}
// O desenho e a cor de uma lente solta.
export function lenteVisual(lente, cromada, r, c) {
  const ano = lente?.ano || 2000, zoom = /\d\s*[-–]\s*\d+\s*mm/i.test(lente?.nome || "") || /zoom/i.test(lente?.tipo || "");
  return { k: desenhoLente(cromada, ano, r, c, zoom), cor: c > .14 && /Canon/.test(lente?.nome || lente?.marca || "") && /\bL\b/.test(lente?.nome || "") ? CORES.marfim : cromada ? CORES.cromo : CORES.preto };
}
