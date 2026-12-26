// O que se vê da varanda do apartamento: Asakusa à noite, em 3D, então a vista muda conforme você anda.
//
// O apartamento fica no 6º andar, a oeste do Senso-ji: a rua está em y = SOLO e a cidade se estende para -x (leste); +z é o norte.
// Embaixo, paralela à varanda, corre uma rua de comércio calçada de pedra, com lojinhas de ponta a ponta (RUA). Depois vêm os
// telhados comuns do bairro e, a uns 165 m, o templo: o pagode, o portão Hozomon atrás dele e, mais à esquerda, o salão entre as
// árvores. É o mesmo templo da visita, montado por passeios/sensoji.js com a planta de verdade; a Skytree fica ao fundo.
// Quase tudo é malha única por material, sem luz calculada (as luzes já estão nas cores e nas texturas). Só se mexem as pessoas
// e as luzes vermelhas dos prédios (andar).
import * as THREE from "three";
import { mergeGeometries } from "./vendor/addons/utils/BufferGeometryUtils.js";
import { gerador } from "./estoque.js";
import { pintar } from "./formas3d.js";
import { TEMPO, gente, matriz, formas, uvMetros, JP, MINCHO } from "./passeios/base.js";
import { chover } from "./passeios/chuva.js";
import * as SENSOJI from "./passeios/sensoji.js";

const SOLO = -17, RUA = { x0: -18.9, x1: -6.9, lojas: -19.4, fim: 150 }; // a rua segue z; as lojas ficam com a frente em x = lojas, de -fim a fim
// A planta do templo vista daqui: o apartamento fica em PLANTA.casa, e tudo gira para o pagode ficar um pouco à esquerda (5,5 graus) e aparecer também de dentro da sala.
const OLHO = [-3.6, 1.5, 1.6], { casa: CASA, pagode, skytree: TORRE, terreno: TERRENO } = SENSOJI.PLANTA;
const GIRO = Math.PI + Math.atan2(pagode.z - CASA.z, pagode.x - CASA.x) + 5.5 * Math.PI / 180, DO_TEMPLO = matriz(OLHO[0], SOLO, OLHO[2], 0, GIRO).multiply(matriz(-CASA.x, 0, -CASA.z)), PARA_O_TEMPLO = DO_TEMPLO.clone().invert();
const daqui = (x, z) => new THREE.Vector3(x, 0, z).applyMatrix4(DO_TEMPLO), PAGODE = daqui(pagode.x, pagode.z);
// a Skytree, na direção certa e a 300 m daqui em vez de 1,5 km, menor na mesma medida
const SKYTREE = daqui(TORRE.x, TORRE.z).setY(0); { const d = Math.hypot(SKYTREE.x - OLHO[0], SKYTREE.z - OLHO[2]), k = 300 / d; SKYTREE.set(OLHO[0] + (SKYTREE.x - OLHO[0]) * k, TORRE.alto * k + 15, OLHO[2] + (SKYTREE.z - OLHO[2]) * k); } // y: altura

// chuva: chove hoje. Some a lua, as nuvens baixas devolvem a luz da cidade e a rua de pedra brilha.
export function montarVista(cena, { chuva = false, hora = "noite" } = {}) {
  const tarde = hora === "tarde" && !chuva;
  const acaso = gerador(0x70c10), rnd = (a, b) => a + acaso() * (b - a), sorteia = (l) => l[acaso() * l.length | 0];
  const fora = [], moveis = [], poe = (o) => { cena.add(o); fora.push(o); return o; };
  cena.background = new THREE.Color(chuva ? 0x2b2b37 : 0x0c1122); cena.fog = chuva ? new THREE.Fog(0x3d3a45, 30, 330) : new THREE.Fog(0x35343f, 90, 420);
  if (tarde) { cena.background.set(0xc9a7a6); cena.fog = new THREE.Fog(0xd8a88e, 60, 460); }

  // ---------- céu com lua e estrelas ----------
  // Esfera inteira em volta da câmera: não há borda para aparecer, para onde quer que se olhe.
  const R = 300;
  const ceu = pintar(1024, 1024, (g, w, h) => {
    const d = g.createLinearGradient(0, 0, 0, h); (tarde ? [[0, "#4d76a8"], [.22, "#7d9cbf"], [.36, "#c3b3c0"], [.44, "#e8b9a6"], [.49, "#f4cda4"], [.52, "#b98f86"], [1, "#6d5a5e"]] : chuva ? [[0, "#1c1e2a"], [.3, "#262734"], [.44, "#35333f"], [.5, "#4d4549"], [.52, "#2c2c3a"], [1, "#1a1b26"]] : [[0, "#060913"], [.25, "#0a1020"], [.34, "#121a30"], [.42, "#232a42"], [.465, "#3d3c4e"], [.49, "#5a4f56"], [.5, "#66564f"], [.52, "#2a2c40"], [1, "#171a28"]]).forEach(([p, c]) => d.addColorStop(p, c)); g.fillStyle = d; g.fillRect(0, 0, w, h);
  });
  const semNevoa = (o) => new THREE.MeshBasicMaterial({ fog: false, depthWrite: false, ...o });
  const domo = poe(new THREE.Mesh(new THREE.SphereGeometry(R, 48, 48), semNevoa({ map: ceu, side: THREE.BackSide }))); domo.position.set(...OLHO); domo.renderOrder = -3;
  // estrelas soltas no céu (não esticam no alto) e a lua, um disco sempre de frente para a varanda
  if (!chuva && !tarde) for (const [n, tam] of [[260, 1.4], [50, 2.2]]) { const l = []; for (let i = 0; i < n; i++) { const a = rnd(0, Math.PI * 2), y = rnd(.1, 1), q = Math.sqrt(1 - y * y); l.push(Math.cos(a) * q * R * .97, y * R * .97, Math.sin(a) * q * R * .97); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(l, 3)); const e = poe(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xfff6e4, size: tam, sizeAttenuation: false, transparent: true, opacity: .6, fog: false, depthWrite: false }))); e.position.set(...OLHO); e.renderOrder = -2; }
  const lua = poe(new THREE.Mesh(new THREE.PlaneGeometry(64, 64), semNevoa({ transparent: true, map: pintar(512, 512, (g) => {
    const r = g.createRadialGradient(256, 256, 40, 256, 256, 250); r.addColorStop(0, "rgba(255,244,214,.3)"); r.addColorStop(1, "rgba(255,244,214,0)"); g.fillStyle = r; g.fillRect(0, 0, 512, 512);
    g.fillStyle = "#fff6dc"; g.beginPath(); g.arc(256, 256, 48, 0, 7); g.fill(); g.fillStyle = "rgba(190,176,150,.35)"; for (const [x, y, q] of [[-14, -10, 13], [13, 8, 16], [-6, 21, 8]]) { g.beginPath(); g.arc(256 + x, 256 + y, q, 0, 7); g.fill(); }
  }) }))); lua.position.set(-215, 118, -128); lua.lookAt(...OLHO); lua.renderOrder = -1; if (chuva || tarde) { fora.splice(fora.indexOf(lua), 1); lua.removeFromParent(); }

  // ---------- prédios ----------
  const ANDAR = 3.1, VAO = 2.6; // uma janela da textura cobre VAO × ANDAR metros
  const LUZ = ["#ffdf9e", "#ffd07a", "#fff0cf", "#ffe3b0", "#e4ecff"], APAGADA = ["#11141f", "#171a26", "#1e2230"];
  // celula(g, x, y, c, i, j): desenha um vão da fachada, com c pixels de lado
  const fachada = (parede, celula) => pintar(1024, 1024, (g, w, h) => { g.fillStyle = parede; g.fillRect(0, 0, w, h); const c = w / 16; for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) celula(g, i * c, j * c, c, i, j); }, [1, 1]);
  const ret = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const vidro = (g, x, y, w, h, on) => { ret(g, x, y, w, h, on ? sorteia(LUZ) : sorteia(APAGADA)); if (on) { ret(g, x, y, w, h, `rgba(50,28,14,${rnd(0, .4)})`); if (acaso() < .6) ret(g, x, y, w * rnd(.2, .5), h, "rgba(70,40,24,.4)"); } ret(g, x + w / 2 - 1, y, 2, h, "rgba(0,0,0,.55)"); };
  const tipo = (tex) => ({ m: new THREE.MeshBasicMaterial({ map: tex, vertexColors: true }), g: [] });
  const VARANDAS = tipo(fachada("#4b4744", (g, x, y, c, i) => { ret(g, x, y, c, c, "#2b2928"); vidro(g, x + 8, y + 8, c - 18, 34, acaso() < .34); ret(g, x, y + 36, c, 24, "#8a8279"); ret(g, x, y + 36, c, 2, "#a59c91"); ret(g, x, y + 60, c, 4, "#3a3633"); if (i % 2 === 0) ret(g, x, y, 5, 60, "#6d665f"); }));
  const CORREDOR = tipo(fachada("#57524d", (g, x, y, c) => { ret(g, x, y, c, 38, "#5e5344"); ret(g, x + 10, y + 8, 18, 30, "#2c2622"); ret(g, x + 38, y + 14, 16, 14, acaso() < .3 ? "#ffd998" : "#26221f"); const d = g.createRadialGradient(x + 32, y + 5, 1, x + 32, y + 5, 26); d.addColorStop(0, "rgba(255,240,205,.95)"); d.addColorStop(1, "rgba(255,225,170,0)"); g.fillStyle = d; g.fillRect(x, y, c, 38); ret(g, x, y + 38, c, 22, "#7d766d"); ret(g, x, y + 60, c, 4, "#3b3734"); })); // corredor externo, com uma luz em cada porta
  const ESCRITORIO = tipo(fachada("#3f444e", (g, x, y, c, i, j) => { ret(g, x, y + 14, c, 34, "#141925"); if (j % 5 === 2 || acaso() < .16) ret(g, x + 2, y + 14, c - 4, 34, sorteia(["#dfe9f5", "#f4ecd2", "#b9c6d8"])); ret(g, x, y + 14, 2, 34, "#535a66"); ret(g, x, y + 56, c, 8, "#343943"); }));
  const JANELAS = tipo(fachada("#6b645c", (g, x, y, c) => { if (acaso() < .72) { ret(g, x + 11, y + 13, c - 24, 32, "#38332f"); vidro(g, x + 13, y + 15, c - 28, 28, acaso() < .26); } else if (acaso() < .3) ret(g, x + 22, y + 22, 14, 14, sorteia(["#1c1f2a", "#ffd99a"])); ret(g, x, y + 61, c, 2, "rgba(0,0,0,.25)"); }));
  const PREDIOS = [VARANDAS, CORREDOR, ESCRITORIO, JANELAS], CHEIO = tipo(null);
  const _c = new THREE.Color(), TONS = [0xffffff, 0xf3e4cf, 0xc9b8a8, 0xdfe4ee, 0xa08c80, 0x8d8f9c, 0xe8d6bc];
  // bloco pelos cantos; cor = tom (número ou hexadecimal). Cada lado recebe uma sombra diferente, e o pé pega a luz da rua.
  function bloco(l, x0, x1, y0, y1, z0, z1, cor = 0xffffff, forca = 1, pe = 0) {
    const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).toNonIndexed().translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv, k = new Float32Array(p.count * 3), du = Math.round(rnd(0, 15)) / 16, dv = Math.round(rnd(0, 15)) / 16;
    for (let i = 0; i < p.count; i++) {
      const ny = n.getY(i), lado = Math.abs(n.getX(i)) > .5; _c.set(cor).multiplyScalar(forca * (ny > .5 ? .5 : lado ? 1 : .68) * (p.getY(i) < y0 + .01 ? 1 + pe : 1 - pe * .4)); k.set([_c.r, _c.g, _c.b], i * 3);
      if (Math.abs(ny) > .5) uv.setXY(i, .002, .002); else uv.setXY(i, Math.round((lado ? p.getZ(i) - z0 : p.getX(i) - x0) / VAO) / 16 + du, (p.getY(i) - y1) / ANDAR / 16 + dv);
    }
    g.setAttribute("color", new THREE.BufferAttribute(k, 3)); l.g.push(g);
  }
  const alertas = [], TERRACO = 0x3a3835;
  // o que há em cima de uma laje: mureta, casa do elevador, caixa-d'água e fileira de condensadoras
  function laje(x0, x1, z0, z1, y, cor, f = 1) {
    const w = z1 - z0, d = x1 - x0; bloco(CHEIO, x0, x1, y, y + .06, z0, z1, 0x57534e, .55 * f); for (const [a, b, c, e] of [[x0, x0 + .2, z0, z1], [x1 - .2, x1, z0, z1], [x0, x1, z0, z0 + .2], [x0, x1, z1 - .2, z1]]) bloco(CHEIO, a, b, y, y + .75, c, e, cor, .2 * f);
    const s = acaso() < .5 ? 1 : -1, zc = (z0 + z1) / 2, xc = (x0 + x1) / 2; if (w > 5 && d > 5) bloco(CHEIO, xc - 1.3, xc + 1.3, y, y + 2.5, zc + s * w * .24 - 1.2, zc + s * w * .24 + 1.2, cor, .19 * f);
    if (acaso() < .5) { const a = xc + rnd(-.2, .2) * d, b = zc - s * w * .22; for (const [i, j] of [[-.6, -.6], [.6, -.6], [-.6, .6], [.6, .6]]) bloco(CHEIO, a + i - .05, a + i + .05, y, y + 1.3, b + j - .05, b + j + .05, 0x4a4a4c, f); tingir(new THREE.CylinderGeometry(.85, .85, 1.5, 12).translate(a, y + 2.05, b), 0x9a9a96, (nx, ny) => f * (ny > .5 ? .3 : .34 + nx * .16)); }
    const n = Math.min(6, w / 1.5 | 0); if (acaso() < .7) for (let i = 0; i < n; i++) { const b = zc + (i - (n - 1) / 2) * 1.15; bloco(CHEIO, x1 - 1.5, x1 - 1.05, y, y + .85, b - .42, b + .42, 0xa8a59d, .36 * f); }
  }
  // Cada construção reserva o seu terreno, para nenhuma nascer dentro de outra. O templo e a Skytree reservam primeiro.
  const terrenos = [[SKYTREE.x - 8, SKYTREE.x + 8, SKYTREE.z - 8, SKYTREE.z + 8], [RUA.lojas - 8.5, RUA.x1, -RUA.fim - 6, RUA.fim + 6]], _t = new THREE.Vector3();
  const noTemplo = (x, z) => { _t.set(x, 0, z).applyMatrix4(PARA_O_TEMPLO); return _t.x > TERRENO[0] && _t.x < TERRENO[1] && _t.z > TERRENO[2] && _t.z < TERRENO[3]; };
  const livre = (x0, x1, z0, z1) => !terrenos.some(([a, b, c, d]) => x0 < b && x1 > a && z0 < d && z1 > c) && ![x0, (x0 + x1) / 2, x1].some(x => [z0, (z0 + z1) / 2, z1].some(z => noTemplo(x, z)));
  const reservar = (x, z, w, d) => { const q = [x - d / 2, x + d / 2, z - w / 2, z + w / 2]; return livre(...q) && terrenos.push(q) > 0; };
  const paredes = []; // fachadas viradas para a varanda onde cabe um letreiro
  function predio(x, z, w, d, h, qual) {
    if (!reservar(x, z, w, d)) return; if (x > -175 && h > 13) paredes.push([x + d / 2 + .15, SOLO + h - 5.5, z + (acaso() < .5 ? 1 : -1) * (w / 2 - 1.3)]);
    const l = qual || sorteia(PREDIOS), y1 = SOLO + h, cor = sorteia(TONS); bloco(l, x - d / 2, x + d / 2, SOLO, y1, z - w / 2, z + w / 2, cor, .74, .45);
    if (x > -130) laje(x - d / 2, x + d / 2, z - w / 2, z + w / 2, y1, cor, .8); else { bloco(CHEIO, x - d / 2 - .1, x + d / 2 + .1, y1, y1 + .6, z - w / 2 - .1, z + w / 2 + .1, TERRACO); bloco(CHEIO, x - 1.4, x + 1.4, y1, y1 + 3, z - w * .3, z - w * .3 + 3.4, TERRACO, 1.15); }
    if (h > 40) alertas.push([x + d / 2, y1 + 1, z - w / 2], [x + d / 2, y1 + 1, z + w / 2]);
  }

  // ---------- peças soltas com cor por vértice ----------
  // luz(nx, ny, nz, y): quanto da cor aparece em cada ponto; é ela que faz o papel dos refletores.
  function tingir(g, cor, luz = () => 1, l = CHEIO) {
    g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, n = g.attributes.normal, k = new Float32Array(p.count * 3); if (!g.attributes.uv) g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(p.count * 2), 2));
    for (let i = 0; i < p.count; i++) { _c.set(cor).multiplyScalar(luz(n.getX(i), n.getY(i), n.getZ(i), p.getY(i))); k.set([_c.r, _c.g, _c.b], i * 3); }
    g.setAttribute("color", new THREE.BufferAttribute(k, 3)); l.g.push(g);
  }
  const caixa = (l, w, h, d, m, cor, luz) => tingir(new THREE.BoxGeometry(w, h, d).applyMatrix4(m), cor, luz, l);

  // ---------- casas de madeira (machiya) ----------
  const MAD = "#24160f", LUZES = ["#ffc56e", "#ffd28a", "#ffb95a", "#ffdca6"];
  // Quatro fachadas de térreo e quatro de sobrado, 7 m de largura cada, numa textura só.
  const fachadas = pintar(1024, 1024, (g, W, H) => {
    const ret = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    const papel = (x, y, w, h, nx, ny, aceso = 1) => { const d = g.createRadialGradient(x + w / 2, y + h * .5, 4, x + w / 2, y + h / 2, Math.max(w, h) * .8); d.addColorStop(0, aceso ? sorteia(LUZES) : "#3b3548"); d.addColorStop(1, aceso ? "#c9772e" : "#262338"); ret(x, y, w, h, d); for (let i = 0; i <= nx; i++) ret(x + w * i / nx - 1.5, y, 3, h, MAD); for (let i = 0; i <= ny; i++) ret(x, y + h * i / ny - 1.5, w, 3, MAD); };
    const grade = (x, y, w, h, passo, aceso = 1) => { papel(x, y, w, h, 1, 1, aceso); for (let i = x; i < x + w; i += passo) ret(i, y, passo * .46, h, "#1c110b"); ret(x, y + h * .5, w, 4, "#1c110b"); };
    const noren = (x, y, w, h, cor, txt) => { const n = txt.length, q = w / n; for (let i = 0; i < n; i++) { ret(x + i * q + 1, y, q - 2, h, cor); g.fillStyle = "#fff4dc"; g.font = `700 ${Math.min(q, h) * .7}px ${MINCHO}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt[i], x + (i + .5) * q, y + h * .52); } ret(x - 4, y - 4, w + 8, 4, "#5a3a24"); };
    const quadro = (i, faz) => { g.save(); g.beginPath(); g.rect((i % 2) * 512, (i >> 1) * 256, 512, 256); g.clip(); g.translate((i % 2) * 512, (i >> 1) * 256); const d = g.createLinearGradient(0, 0, 0, 256); d.addColorStop(0, "#3a2417"); d.addColorStop(1, "#2a1a12"); ret(0, 0, 512, 256, d); faz(); for (const x of [0, 502]) ret(x, 0, 10, 256, "#1a0f0a"); ret(0, 0, 512, 9, "#1a0f0a"); g.restore(); };
    quadro(0, () => { grade(24, 40, 250, 176, 11); papel(312, 40, 160, 216, 4, 5); noren(306, 40, 172, 66, "#22345f", "そば"); });
    quadro(1, () => { papel(22, 34, 220, 222, 5, 5); papel(262, 34, 226, 222, 5, 5); noren(120, 34, 270, 60, "#8f2a22", "甘味処"); });
    quadro(2, () => { ret(16, 9, 480, 247, "#6b5a4c"); grade(40, 66, 170, 120, 12); ret(262, 50, 210, 206, "#1c110b"); grade(270, 58, 194, 198, 13); ret(16, 214, 230, 42, "#2d2a30"); });
    quadro(3, () => { ret(20, 40, 472, 216, "#ffce85"); for (let y = 0; y < 3; y++) for (let x = 0; x < 13; x++) ret(34 + x * 35, 74 + y * 44, rnd(12, 26), rnd(16, 32), sorteia(["#a8442c", "#4c6a72", "#c98f3e", "#6d4a34", "#efe3cc"])); for (let y = 0; y < 3; y++) ret(28, 108 + y * 44, 456, 5, "#5a3a24"); ret(20, 206, 472, 50, "#4a2e1e"); for (const x of [20, 176, 332, 484]) ret(x, 40, 8, 216, MAD); noren(150, 26, 212, 44, "#2c4a3c", "お茶"); });
    quadro(4, () => { grade(30, 62, 452, 120, 13); ret(12, 200, 488, 8, "#1a0f0a"); });
    quadro(5, () => { papel(40, 44, 200, 150, 5, 4); papel(272, 44, 200, 150, 5, 4, 0); for (let x = 20; x < 496; x += 15) ret(x, 176, 5, 64, "#6a4630"); ret(14, 172, 484, 7, "#7a5238"); ret(14, 236, 484, 8, "#7a5238"); });
    quadro(6, () => { ret(12, 9, 488, 247, "#74655a"); for (const x of [70, 290]) grade(x, 80, 152, 86, 14, x > 100); });
    quadro(7, () => { papel(30, 50, 452, 146, 12, 4); for (let i = 0; i < 6; i++) if (acaso() < .5) ret(34 + i * 75, 54, 71, 138, "rgba(40,20,10,.45)"); ret(12, 206, 488, 6, "#7a5238"); });
  });
  const telha = pintar(256, 256, (g, w, h) => { g.fillStyle = "#33363f"; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const d = g.createLinearGradient(x * 32, 0, x * 32 + 32, 0); d.addColorStop(0, "#1b1d25"); d.addColorStop(.3, "#666b78"); d.addColorStop(.55, "#3f434e"); d.addColorStop(1, "#181a21"); g.fillStyle = d; g.fillRect(x * 32, y * 32, 32, 32); g.fillStyle = "rgba(10,12,24,.6)"; g.fillRect(x * 32, y * 32 + 27, 32, 5); } }, [1, 1]);
  const FACHADA = tipo(fachadas), TELHA = tipo(telha); TELHA.m.side = THREE.DoubleSide;
  // retângulo em pé com um pedaço da textura das fachadas (i: 0 a 7)
  function painel(i, w, h, m, forca = 1) { const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv; for (let k = 0; k < 4; k++) uv.setXY(k, ((i % 2) + uv.getX(k)) / 2, 1 - ((i >> 1) + 1 - uv.getY(k)) / 4); tingir(g.applyMatrix4(m), 0xffffff, () => forca, FACHADA); }
  // Água de telhado: do beiral (z1, y1) à cumeeira (z0, y0), com w metros de largura.
  function agua(w, z0, y0, z1, y1, m, forca = 1) { const c = Math.hypot(z1 - z0, y1 - y0), g = new THREE.PlaneGeometry(w, c), uv = g.attributes.uv; for (let k = 0; k < 4; k++) uv.setXY(k, uv.getX(k) * w / 2.2, uv.getY(k) * c / 2.4); g.rotateX(-Math.PI / 2 + Math.atan2(y0 - y1, Math.abs(z1 - z0))); if (z1 < z0) g.rotateY(Math.PI); g.translate(0, (y0 + y1) / 2, (z0 + z1) / 2); tingir(g.applyMatrix4(m), 0xffffff, () => forca * .8, TELHA); }
  const acesas = [[], []]; // pontos de luz: lanternas de papel e lampiões de chão
  const LANTERNA = new THREE.SphereGeometry(1, 10, 8), lanterna = (x, y, z, r, cor) => { tingir(LANTERNA.clone().scale(r, r * 1.3, r).translate(x, y, z), cor, (a, b) => 1.9 - Math.abs(b) * .9); for (const s of [-1, 1]) bloco(CHEIO, x - r * .5, x + r * .5, y + s * r * 1.3 - .03, y + s * r * 1.3 + .03, z - r * .5, z + r * .5, 0x120c0a); acesas[0].push([x, y, z]); };
  // Casa de w metros com a frente virada para +z do referencial `base`, no chão.
  function machiya(base, w, f = 1) {
    const em = (x, y, z, rx = 0) => base.clone().multiply(matriz(x, y, z, rx)), t = rnd(0, 4) | 0, a = 4 + (rnd(0, 4) | 0), h1 = 2.9, h2 = rnd(2.25, 2.6), y2 = h1 + h2, D = 8, som = (nx, ny) => ny > .5 ? .5 : .75;
    caixa(CHEIO, w - .1, h1, D, em(0, h1 / 2, -D / 2), 0x33231c, som); caixa(CHEIO, w - .1, h2, D - .7, em(0, h1 + h2 / 2, -D / 2 - .35), t % 2 ? 0x57493f : 0x33231c, som);
    painel(t, w - .1, h1, em(0, h1 / 2, .02), 1.1 * f); painel(a, w - .1, h2, em(0, h1 + h2 / 2, -.68), .95 * f);
    agua(w + .1, -.7, h1 + .5, 1.05, h1 - .02, base, 1.05); caixa(CHEIO, w + .1, .07, .07, em(0, h1 - .04, 1.04), 0xc98a4a, () => .55); caixa(CHEIO, w, .1, 1.6, em(0, h1 - .1, .2, .28), 0xa86a38, () => .5); // beiral do térreo, com a luz da rua por baixo
    const meio = -D / 2 - .35, topo = y2 + 2.05; agua(w + .3, meio, topo, .25, y2 - .12, base, .95); agua(w + .3, meio, topo, -D - .8, y2 - .12, base, .6); caixa(CHEIO, w + .34, .26, .34, em(0, topo + .06, meio), 0x3c404c, som); caixa(CHEIO, w + .3, .08, .08, em(0, y2 - .14, .24), 0x8a6040, () => .5);
    for (const s of [-1, 1]) { const e = new THREE.BufferGeometry(), x = s * (w / 2 - .06), v = [[x, y2 - .1, -.7], [x, y2 - .1, -D], [x, topo - .1, meio]]; if (s > 0) v.reverse(); e.setAttribute("position", new THREE.Float32BufferAttribute(v.flat(), 3)); e.computeVertexNormals(); e.applyMatrix4(base); tingir(e, 0x57493f, () => .7); }
    const p = new THREE.Vector3(w * (t === 1 ? -.4 : .06), 2.15, .75).applyMatrix4(base); lanterna(p.x, p.y, p.z, .21, t % 2 ? 0xff5a34 : 0xffc37a);
    if (acaso() < .7) { const q = em(w * .42, .42, .55), c = new THREE.Vector3().setFromMatrixPosition(q); caixa(CHEIO, .3, .7, .3, q, 0xffd9a0, (nx, ny) => ny > .5 ? .2 : 1.35); caixa(CHEIO, .38, .07, .38, em(w * .42, .8, .55), 0x1a0f0a); acesas[1].push([c.x, c.y, c.z]); } // andon na porta
    else { const v = em(w * .4, .5, .5); tingir(new THREE.IcosahedronGeometry(.42, 1).scale(1, 1.3, 1).applyMatrix4(v), 0x4a6a40, (nx, ny) => .55 + ny * .3); caixa(CHEIO, .5, .36, .4, em(w * .4, .18, .5), 0x3a3d4a, som); }
  }

  // ---------- a rua de comércio ----------
  // Placas numa textura só: em cima as deitadas (4 × 4), embaixo as em pé (16 colunas). São palavras comuns, sem marca.
  const RAMOS = ["そば", "天ぷら", "甘味処", "お茶", "せんべい", "呉服", "寿司", "うなぎ", "人形焼", "酒", "和紙", "扇子", "写真", "だるま", "団子", "金物"], CORES = [["#f6ecd4", "#2a1a14"], ["#8f2a22", "#fff4dc"], ["#22345f", "#fff4dc"], ["#33503f", "#fff4dc"], ["#e9a53c", "#2a1a14"], ["#3a2417", "#ffd98a"]];
  const PLACAS = tipo(pintar(1024, 1024, (g) => RAMOS.forEach((n, i) => {
    const [fundo, tinta] = CORES[(i * 5 + (i >> 2)) % 6], x = (i % 4) * 256, y = (i >> 2) * 96; g.textAlign = "center"; g.textBaseline = "middle"; ret(g, x, y, 256, 96, "#1a0f0a"); ret(g, x + 5, y + 5, 246, 86, fundo); g.fillStyle = tinta; g.font = `700 ${Math.min(68, 220 / n.length)}px ${MINCHO}`; g.fillText(n, x + 128, y + 51);
    ret(g, i * 64, 384, 64, 256, "#1a0f0a"); ret(g, i * 64 + 4, 388, 56, 248, fundo); g.fillStyle = tinta; g.font = `700 ${Math.min(50, 232 / n.length)}px ${JP}`; [...n].forEach((c, k) => g.fillText(c, i * 64 + 32, 386 + 252 * (k + .5) / n.length));
  }), [1, 1]));
  function letreiro(i, emPe, w, h, m, forca = 1) { const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv; for (let k = 0; k < 4; k++) { const a = uv.getX(k), b = 1 - uv.getY(k); uv.setXY(k, emPe ? (i + a) / 16 : ((i % 4) + a) / 4, 1 - (emPe ? .375 + b * .25 : ((i >> 2) + b) * .09375)); } tingir(g.applyMatrix4(m), 0xffffff, () => forca, PLACAS); }
  // toldo listrado: tiras alternadas, da parede até d metros para fora
  function toldo(em, w, y, d, cor) { const n = Math.round(w / .5); for (let i = 0; i < n; i++) { const x = (i + .5) / n * w - w / 2, c = i % 2 ? 0xf0e2c6 : cor; tingir(new THREE.PlaneGeometry(w / n, Math.hypot(d, .5)).applyMatrix4(em(x, y - .25, d / 2, -Math.atan2(d, .5))), c, () => .62); tingir(new THREE.PlaneGeometry(w / n, .22).applyMatrix4(em(x, y - .61, d)), c, () => .8); } }
  // o que cada loja põe para fora: placa sobre o beiral, placa em pé, bandeiras, bancada com mercadoria e lanternas
  const LUMINARIA = new THREE.SphereGeometry(1, 7, 5), clareira = [];
  function vitrine(em, w, i, { alto = 3.55, saia = .8 } = {}) {
    letreiro(i, false, Math.min(w * .62, 3.6), .95, em(-w * .08, alto, saia, -.22), .9); const s = acaso() < .5 ? 1 : -1; for (const f of [-1, 1]) letreiro(i, true, .56, 2.3, em(s * (w / 2 - .25) + f * .05, alto + 1.1, .75).multiply(matriz(0, 0, 0, 0, f * Math.PI / 2)), .95); caixa(CHEIO, .08, 2.36, .62, em(s * (w / 2 - .25), alto + 1.1, .75), 0x1a0f0a);
    const cor = sorteia([0xffb45e, 0xff6a3c]); for (let x = -w / 2 + .5; x < w / 2 - .2; x += 1.15) { _p.set(x, 2.5, 1.12).applyMatrix4(em(0, 0, 0)); tingir(LUMINARIA.clone().scale(.17, .23, .17).translate(_p.x, _p.y, _p.z), cor, (a, b) => 1.7 - Math.abs(b) * .7); }
    if (acaso() < .55) for (const x of [-w * .4, -w * .4 + .75]) { const c = sorteia([0xb3261e, 0x24508a, 0xe9a53c, 0x2f6a4a]); caixa(CHEIO, .04, 2.5, .04, em(x - .24, 1.25, 1.75), 0x2a2020); tingir(new THREE.PlaneGeometry(.46, 1.7).applyMatrix4(em(x, 1.6, 1.75)), c, () => .85, DUPLO); }
    if (acaso() < .7) { const b = rnd(1.6, 2.6), x = w * .14; caixa(CHEIO, b, .7, .8, em(x, .35, 1.2), 0x5a3a24, (nx, ny) => ny > .5 ? 1 : .6); for (let k = 0; k < b / .4 - 1; k++) for (const z of [1, 1.38]) caixa(CHEIO, .3, .16, .28, em(x - b / 2 + .3 + k * .4, .78, z), sorteia([0xd8a04a, 0xc4472e, 0xefe0c0, 0x5d8a5a, 0x7a4a86, 0xe0b8a0]), (nx, ny) => ny > .5 ? .95 : .6); }
    _p.set(0, 0, 1.4).applyMatrix4(em(0, 0, 0)); clareira.push(_p.z);
  }
  const _p = new THREE.Vector3(), DUPLO = tipo(null); DUPLO.m.side = THREE.DoubleSide;
  // Predinho de comércio, de laje: loja no térreo com toldo, e escritório ou moradia em cima.
  function predinho(z, w, andares) {
    const X = RUA.lojas, d = rnd(7.6, 8.4), h1 = 3.2, h = h1 + ANDAR * andares, cor = sorteia(TONS), base = matriz(X, SOLO, z, 0, Math.PI / 2), em = (x, y, z, rx = 0) => base.clone().multiply(matriz(x, y, z, rx));
    bloco(CHEIO, X - d, X, SOLO, SOLO + h1, z - w / 2 + .05, z + w / 2 - .05, 0x3a2e26); bloco(sorteia([JANELAS, JANELAS, VARANDAS]), X - d, X, SOLO + h1, SOLO + h, z - w / 2 + .05, z + w / 2 - .05, cor, .85, .5); laje(X - d, X, z - w / 2 + .05, z + w / 2 - .05, SOLO + h, cor, .9);
    painel(sorteia([1, 3, 3]), w - .2, h1 - .3, em(0, (h1 - .3) / 2, .03), 1.35); toldo(em, w - .4, 3, 1.15, sorteia([0x8f3a30, 0x3a5578, 0x47705a, 0xa8743c])); return em;
  }
  // as lojas, coladas uma na outra, de ponta a ponta da rua
  for (let z = -RUA.fim, i = 0, j = 0; z < RUA.fim; i++) {
    const w = rnd(5.4, 7.4), c = z + w / 2; j = (j + 1 + (acaso() * 5 | 0)) % 16;
    if (i % 3 === 1) vitrine(predinho(c, w, acaso() < .55 ? 1 : 2), w, j, { alto: 3.75, saia: .25 }); else { const base = matriz(RUA.lojas, SOLO, c, 0, Math.PI / 2); machiya(base, w, 1.05); vitrine((x, y, z, rx = 0) => base.clone().multiply(matriz(x, y, z, rx)), w, j); }
    z += w;
  }

  // ---------- o bairro: sobrados e predinhos até o templo ----------
  const rumo = (x, z) => Math.atan2(z - OLHO[2], OLHO[0] - x) * 180 / Math.PI; // em graus; à esquerda de quem olha é positivo
  function sobrado(x, z, w, d, h) {
    if (!reservar(x, z, w, d)) return;
    bloco(JANELAS, x - d / 2, x + d / 2, SOLO, SOLO + h, z - w / 2, z + w / 2, sorteia(TONS), .68, .5);
    const deLado = acaso() < .5, m = matriz(x, SOLO, z, 0, deLado ? Math.PI / 2 : 0), a = deLado ? w : d, b = deLado ? d : w, y = h + b * .24, f = rnd(.5, .72); // a: ao longo da cumeeira
    for (const s of [-1, 1]) { agua(a + .7, 0, y, s * (b / 2 + .45), h - .12, m, f); const e = new THREE.BufferGeometry(), v = [[s * a / 2, h - .1, -b / 2], [s * a / 2, h - .1, b / 2], [s * a / 2, y - .1, 0]]; if (s > 0) v.reverse(); e.setAttribute("position", new THREE.Float32BufferAttribute(v.flat(), 3)); e.computeVertexNormals(); e.applyMatrix4(m); tingir(e, 0x6b645c, () => .6); }
    caixa(CHEIO, a + .74, .2, .3, m.clone().multiply(matriz(0, y + .03, 0)), 0x33353d, () => .8);
  }
  const postes = []; // luzes das ruazinhas, entre uma quadra e outra
  for (let x = -33.5, i = 0; x > -112; x -= i++ % 2 ? 12.5 : 9.2) for (let z = -165; z < 165; z += rnd(8.4, 10.2)) {
    const a = rumo(x, z), aberto = a > -3 && a < 38; if (Math.abs(a) > 72) continue;
    const X = x + rnd(-.6, .6); if (acaso() < .5) sobrado(X, z, rnd(6.6, 8), rnd(6.8, 8), rnd(5.4, 7)); else { const h = aberto || acaso() < .7 ? ANDAR * (acaso() < .5 ? 2 : 3) : ANDAR * (4 + (acaso() * 3 | 0)), w = rnd(6.6, 8.4), d = rnd(6.6, 8), cor = sorteia(TONS); if (!reservar(X, z, w, d)) continue; bloco(sorteia([JANELAS, JANELAS, VARANDAS, CORREDOR]), X - d / 2, X + d / 2, SOLO, SOLO + h, z - w / 2, z + w / 2, cor, .72, .5); laje(X - d / 2, X + d / 2, z - w / 2, z + w / 2, SOLO + h, cor, .9); }
    if (i % 2 && acaso() < .55) postes.push([x - 5.6, SOLO + 5.2, z + 4]);
  }
  for (const s of [-1, 1]) for (let d = RUA.fim + 6; d < 215; d += rnd(9, 11)) sobrado(-24 + rnd(-1, 1), s * d, 8, 8, rnd(5.4, 8));

  // ---------- a cidade ao fundo ----------
  // Prédios em arco, mais altos quanto mais longe; do lado do templo eles só começam depois dele (reservar).
  for (const [r0, passo, h0, h1] of [[128, 5.8, 10, 19], [158, 5, 12, 25], [205, 4.2, 15, 30], [238, 3.8, 18, 36], [268, 3.4, 22, 44], [302, 3, 24, 46], [334, 2.8, 28, 52]]) for (let a = -74; a < 74; a += passo * rnd(.85, 1.2)) {
    const r = r0 + rnd(-9, 9), t = a * Math.PI / 180, x = OLHO[0] - r * Math.cos(t), z = OLHO[2] + r * Math.sin(t);
    const alto = acaso() < .12 ? 1.6 : 1, teto = a > 0 && a < 12 ? 30 : a > 12 && a < 19 ? 40 : 99; predio(x, z, rnd(9, 17), rnd(9, 14), Math.min(teto, rnd(h0, h1) * alto));
  }
  // as laterais: a cidade continua até onde a vista alcança
  for (const s of [-1, 1]) {
    for (let d = 112; d < 235; d += rnd(12, 17)) predio(-52 + rnd(-5, 5), s * d, rnd(10, 14), rnd(10, 14), rnd(16, 34));
    // o nosso lado da rua, com predinhos colados à calçada
    for (let d = 21; d < 225; d += rnd(10.5, 13)) predio(-.6, s * d, rnd(8.5, 10), 11, rnd(12, 27));
    // fundo: a rua faz uma curva e some atrás dos prédios
    for (const [x, w, h] of [[-3, 11, 27], [-15, 11, 21], [-27, 9, 33], [-37, 11, 26], [-47, 10, 38], [-60, 12, 48], [-76, 14, 41], [-94, 16, 52]]) predio(x, s * (236 + rnd(-5, 5)), 12, w, h);
  }
  // letreiros acesos em alguns prédios (palavras comuns, sem marca)
  { const NOMES = ["ホテル", "旅館", "酒場", "銭湯", "天ぷら", "薬局", "喫茶"], tex = pintar(896, 512, (g) => NOMES.forEach((n, i) => { ret(g, i * 128, 0, 128, 512, sorteia(["#f3ecd8", "#b3261e", "#1d3f7a", "#e8a23a"])); const claro = g.fillStyle === "#f3ecd8" || g.fillStyle === "#e8a23a"; g.fillStyle = claro ? "#2a1a14" : "#fff6e4"; g.font = `700 ${Math.min(108, 440 / n.length)}px ${JP}`; g.textAlign = "center"; g.textBaseline = "middle"; [...n].forEach((c, k) => g.fillText(c, i * 128 + 64, 512 * (k + .5) / n.length)); })), l = [];
    paredes.filter((_, i) => i % 3 === 1).slice(0, 12).forEach(([x, y, z], i) => { const g = new THREE.PlaneGeometry(1.7, 6.8), uv = g.attributes.uv; for (let k = 0; k < 4; k++) uv.setX(k, (i % 7 + uv.getX(k)) / 7); l.push(g.applyMatrix4(matriz(x, y, z, 0, Math.PI / 2))); }); poe(new THREE.Mesh(mergeGeometries(l), new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(.85, .85, .85) }))); }

  // ---------- calçamento: pedras com a luz das lanternas ----------
  bloco(CHEIO, -290, 8, SOLO - .3, SOLO - .05, -290, 290, 0x24233a);
  const pedras = (comp, larg, lajes, luzes) => pintar(Math.min(4096, comp * 48 | 0), larg * 64 | 0, (g, w, h) => {
    g.fillStyle = "#1d1b27"; g.fillRect(0, 0, w, h); const q = w / comp * (lajes ? .62 : .45);
    for (let y = 0, j = 0; y < h; y += q * .72, j++) for (let x = -(j % 2) * q / 2; x < w; x += q) { const v = rnd(48, 74); g.fillStyle = `rgb(${v},${v * .93 | 0},${v * 1.12 | 0})`; g.fillRect(x + 1.5, y + 1.5, q - 3, q * .72 - 3); }
    if (lajes) for (let x = 0; x < w; x += q * 2.2) { const v = rnd(82, 104); g.fillStyle = `rgb(${v},${v * .95 | 0},${v * 1.05 | 0})`; g.fillRect(x + 2, h * .37, q * 2.2 - 4, h * .26); } // fileira de lajes claras no meio
    if (chuva) { // molhada: a pedra escurece, e cada luz vira um risco comprido, na direção de quem olha da varanda
      g.fillStyle = "rgba(10,11,20,.55)"; g.fillRect(0, 0, w, h); g.globalCompositeOperation = "lighter"; const m = w / comp;
      for (const [x, y] of luzes) for (let i = 0; i < 46; i++) { const a = x * w + (rnd(-1, 1) + rnd(-1, 1)) * m * .5, b = rnd(.02, .98) * h, perto = 1 - Math.min(1, Math.abs(b / h - y)), c = rnd(.3, 1.5) * m; const d = g.createLinearGradient(0, b, 0, b + c); d.addColorStop(0, "rgba(255,190,110,0)"); d.addColorStop(.5, `rgba(255,${rnd(170, 215) | 0},${rnd(95, 160) | 0},${(.1 + .5 * perto * perto).toFixed(2)})`); d.addColorStop(1, "rgba(255,190,110,0)"); g.fillStyle = d; g.fillRect(a, b, rnd(.05, .2) * m, c); }
    }
    g.globalCompositeOperation = "lighter"; for (const [x, y, r] of luzes) { const d = g.createRadialGradient(x * w, y * h, 2, x * w, y * h, r * w / comp); d.addColorStop(0, "rgba(255,160,70,.5)"); d.addColorStop(1, "rgba(255,150,60,0)"); g.fillStyle = d; g.fillRect(0, 0, w, h); }
  });
  const chaoDe = (tex, w, h, m) => { const o = poe(new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tex }))); o.applyMatrix4(m); return o; };
  // O mesmo trecho de 136 m se repete três vezes; por isso os lampiões ficam a cada 8 m.
  const TRECHO = 136, calcada = pedras(TRECHO, 12, true, [...[...Array(17)].map((_, i) => [(i + .5) / 17, .95, 4]), ...clareira.filter(z => Math.abs(z) < TRECHO / 2).map(z => [.5 - z / TRECHO, .07, 4.6])]);
  for (const k of [-1, 0, 1]) chaoDe(calcada, TRECHO, RUA.x1 - RUA.x0, matriz((RUA.x0 + RUA.x1) / 2, SOLO, k * TRECHO, 0, Math.PI / 2));
  bloco(CHEIO, RUA.lojas - .1, RUA.x0, SOLO - .05, SOLO, -204, 204, 0x4a3a34, 1.2); bloco(CHEIO, RUA.x1, -3.2, SOLO, SOLO + .12, -204, 204, 0x4a474e, 1.2); bloco(JANELAS, -3.3, 5, SOLO, -.7, -16, 16, 0xf3e4cf, .8, .4); // soleira das lojas, calçada e os andares de baixo do nosso prédio
  for (let z = -200; z < 204; z += 8) { const x = -7.3; bloco(CHEIO, x - .06, x + .06, SOLO, SOLO + 3.1, z - .06, z + .06, 0x2a2430); bloco(CHEIO, x - .2, x + .2, SOLO + 3.1, SOLO + 3.65, z - .2, z + .2, 0xffd9a0, 1.5); bloco(CHEIO, x - .28, x + .28, SOLO + 3.65, SOLO + 3.74, z - .28, z + .28, 0x1a1418); acesas[1].push([x, SOLO + 3.4, z]); } // lampiões, sem fios nem postes

  // ---------- salgueiros ----------
  const salgueiro = pintar(512, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.lineCap = "round"; g.strokeStyle = "#2a1c14"; for (const [l, x, y] of [[20, 262, 200], [9, 190, 130], [9, 330, 120]]) { g.lineWidth = l; g.beginPath(); g.moveTo(256, 512); g.quadraticCurveTo(246, 330, x, y); g.stroke(); }
    for (let i = 0; i < 210; i++) { const a = rnd(-1, 1), x0 = 256 + a * 150, y0 = 60 + a * a * 90 + rnd(-24, 40), c = rnd(120, 300) * (1 - a * a * .25), x1 = x0 + a * rnd(20, 70); g.strokeStyle = `hsl(${rnd(78, 104)},${rnd(26, 42)}%,${rnd(16, 40)}%)`; g.lineWidth = rnd(1.6, 3.6); g.beginPath(); g.moveTo(256 + a * 60, y0 + 20); g.quadraticCurveTo(x1, y0 - 24, x1, Math.min(490, y0 + c)); g.stroke(); }
  });
  { const l = []; for (const [x, z, t] of [-118, -86, -58, -34, -13.5, 12.5, 30, 54, 82, 114].map((z, i) => [-8.1, z, 5.6 + i % 3 * .4])) for (const a of [.4, .4 + Math.PI / 2]) l.push(new THREE.PlaneGeometry(t, t).applyMatrix4(matriz(x, SOLO + t / 2, z, 0, a))); poe(new THREE.Mesh(mergeGeometries(l), new THREE.MeshBasicMaterial({ map: salgueiro, alphaTest: .4, side: THREE.DoubleSide, color: new THREE.Color(.62, .6, .55) }))); }

  // ---------- o Senso-ji, com a luz dos refletores ----------
  const cores = SENSOJI.coresDe(true), lona = (tex) => { const l = tipo(tex); l.m.side = THREE.DoubleSide; return l; }, BRANCO = new THREE.Color(0xffffff), LONAS = { telha: lona(SENSOJI.texTelha(SENSOJI.TELHA)), cobre: lona(SENSOJI.texTelha(SENSOJI.COBRE)), forro: lona(SENSOJI.texForro(true)) };
  { const M = Object.fromEntries([...Object.entries(cores).map(([n, c]) => [n, { cor: new THREE.Color(c), l: CHEIO }]), ...Object.entries(LONAS).map(([n, l]) => [n, { cor: BRANCO, l }])]); let zona = "";
    const por = (geo, m, mx = null, { metros = 0 } = {}) => { const g = geo.index ? geo.toNonIndexed() : geo.clone(); if (mx) g.applyMatrix4(mx); if (!g.attributes.normal) g.computeVertexNormals(); if (metros) uvMetros(g, metros); else if (!g.attributes.uv) g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); SENSOJI.iluminar(g, zona, m.cor); m.l.g.push(g.applyMatrix4(DO_TEMPLO)); };
    SENSOJI.construir({ por, ...formas(por) }, M, { fino: false, zona: (n) => { zona = n; } }); }
  // árvores: copas de várias bolas, nos mesmos lugares das da visita. Há uns ginkgos amarelos no meio.
  const COPA = new THREE.IcosahedronGeometry(1, 1), arvore = (x, z, r, cor, f) => { const n = 5; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + x, q = i ? r * .55 : 0, y = SOLO + r * (i ? 1.1 : 1.75) + rnd(0, r * .3); tingir(COPA.clone().scale(r * rnd(.6, .8), r * rnd(.55, .75), r * rnd(.6, .8)).rotateY(a).translate(x + Math.cos(a) * q, y, z + Math.sin(a) * q), cor, (nx, ny) => f * (.62 + ny * .24 + nx * .2)); } };
  const VERDES = [0x24382a, 0x2c4230, 0x1f3126, 0x33472f];
  SENSOJI.ARVORES.forEach(({ x, z, e, perene }, i) => { const p = daqui(x, z), g = !perene && i % 12 === 0; arvore(p.x, p.z, 4 * e, g ? 0x7a5e24 : sorteia(VERDES), g ? .6 : .66); });

  // ---------- Skytree, do outro lado do rio, com a iluminação quente ----------
  { const { x: X, z: Z, y: H } = SKYTREE, liso = (c) => new THREE.MeshBasicMaterial({ color: c, fog: false }); SENSOJI.skytree((g, m, mx) => poe(new THREE.Mesh(g.applyMatrix4(mx), m)), { trelica: new THREE.MeshBasicMaterial({ map: SENSOJI.texSkytree(!tarde), fog: false, color: new THREE.Color(.85, .85, .85) }), escuro: liso(0x4c4338), luz: liso(0xffeec4), antena: liso(0xc9a870) }, X, SOLO, Z, H); alertas.push([X, SOLO + H + .5, Z]); }

  // ---------- brilhos ----------
  const halo = pintar(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 2, 64, 64, 64); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(.3, "rgba(255,255,255,.35)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  function brilhos(lista, cor, tam, forca) { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(lista.flat(), 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ map: halo, color: cor, size: tam, transparent: true, opacity: forca, depthWrite: false, blending: THREE.AdditiveBlending })); p.frustumCulled = false; return poe(p); }
  brilhos(acesas[0], 0xff9a4a, 2.6, .6); brilhos(acesas[1], 0xffc98a, 2.2, .5); brilhos(postes, 0xffd9a0, 5, .7); brilhos([[PAGODE.x + 8, SOLO + 20, PAGODE.z]], 0xff7a3a, 62, .1);
  const vermelhas = brilhos(alertas, 0xff2a20, 4.5, 1);

  for (const l of [...PREDIOS, CHEIO, FACHADA, TELHA, ...Object.values(LONAS), PLACAS, DUPLO]) { if (!l.g.length) continue; const m = new THREE.Mesh(mergeGeometries(l.g.map(g => { const s = g.index ? g.toNonIndexed() : g; s.clearGroups(); return s; })), l.m); l.g.forEach(g => g.dispose()); poe(m); }

  // à tarde, o sol baixo bate de frente em tudo o que se vê daqui: as cores da noite clareiam e esquentam
  if (tarde) { const vistos = new Set(); for (const f of fora) f.traverse(o => { const m = o.material; if (m?.color && m.fog !== false && !vistos.has(m)) { vistos.add(m); m.color.multiply(new THREE.Color(3.1, 2.25, 1.6)); } }); }

  // ---------- quem passeia lá embaixo ----------
  const povo = new THREE.Group(); povo.name = "pessoas"; cena.add(povo); moveis.push(povo);
  const passeantes = gente(povo, [{ pts: [[-15.9, -92], [-15.9, 92]], n: 32, larg: 1, vel: .7 }, { pts: [[-11.6, -92], [-11.6, 92]], n: 16, larg: 1.8, vel: .95 }], { chao: () => SOLO, semente: 14, quimonos: .4, chuva, sombra: false });
  if (chuva) { moveis.push(chover(cena, { n: 4200, piso: -7, area: [26, 13, 26], luz: .5, coberto: [[-4, 60, -60, 60, 99]] })); } // o prédio e a varanda de cima cobrem o apartamento
  povo.traverse(o => { o.castShadow = o.receiveShadow = false; });

  let t = 0;
  function andar(dt) { t += dt; if (chuva) TEMPO.value = t; vermelhas.material.opacity = Math.max(.08, Math.sin(t * 2.1)) ** 2; passeantes.posicionar(t); }
  andar(0);
  return { andar, fora, moveis };
}
