// Casa: o apartamento (apartamento.js) com a estante do que você comprou, a mesa de trabalho (bancada3d.js) e a vista (vista3d.js).
//
// É uma cena à parte, montada a cada vez que você vai para casa (tecla H). Você anda por ela como na loja: o jogo.js
// move "camera" e pergunta a livre() onde dá para pisar. Cada peça diferente que você comprou ganha um lugar, das mais
// raras (em cima) para as comuns. Câmera com modelo 3D aparece com ele; as outras, com uma miniatura da forma delas.
import * as THREE from "three";
import { montarMesa, LUGAR, MESA } from "./bancada3d.js";
import { montarApartamento, ZF } from "./apartamento.js";
import { montarVista } from "./vista3d.js";
import { porObjetos } from "./objetos3d.js";
import { MURAL, montarMural, montarLaboratorio } from "./laboratorio3d.js";
import { mat, caixa, cano, torno, bola, placa, grupo, pintar, juntar } from "./formas3d.js";
import { real, tamanhoReal, texturasProntas } from "./materiais-casa.js";
import { porVida } from "./vida-casa.js";
import { carregarLuz, criarLuz, marcar } from "./luz-gravada.js";

const LARG = 2.6, PRATELEIRAS = [1.86, 1.56, 1.26, .96, .66], VAO = .21, POR_FILEIRA = Math.floor((LARG - .1) / VAO);
export const CABEM = POR_FILEIRA * PRATELEIRAS.length;
// enche primeiro a prateleira na altura dos olhos, depois a de cima, a de baixo, a do topo e a do chão
const ORDEM = [1, 2, 0, 3, 4];
const ALCANCE = 2.2; // até que distância a mira pega uma peça ou a mesa

function etiquetaTex(nome, linha2, cor) {
  return pintar(384, 144, (g, w, h) => {
    g.scale(1.5, 1.5); w /= 1.5; h /= 1.5;
    g.fillStyle = "#e4dcc8"; g.fillRect(0, 0, w, h);
    g.fillStyle = cor; g.fillRect(0, 0, 8, h);
    g.fillStyle = "#000"; g.font = "700 23px system-ui, sans-serif";
    const palavras = nome.split(" "); let l1 = "", l2 = "";
    for (const p of palavras) { if (g.measureText(l1 + " " + p).width < w - 26 && !l2) l1 = (l1 + " " + p).trim(); else l2 = (l2 + " " + p).trim(); }
    g.fillText(l1, 16, 32); if (l2) g.fillText(l2.length > 22 ? l2.slice(0, 21) + "…" : l2, 16, 58);
    g.fillStyle = "#3d352a"; g.font = "600 19px system-ui, sans-serif"; g.fillText(linha2, 16, 86);
  });
}

// ---------- miniatura de uma câmera ou lente sem modelo 3D (a forma lembra o tipo) ----------
const PRETO = mat(0x1d1d1f, .5, .25), COURO = mat(0x131314, .95), CROMO = mat(0xc9cacb, .28, .9), VIDRO = mat(0x26344f, .05, .7), ANEL = mat(0x2b2b2e, .7, .1);
// lente apontada para +z a partir de z, com anéis, serrilhado e vidro curvo
function objetiva(pai, r, c, x, y, z, m = PRETO) {
  const g = grupo(pai, x, y, z); g.rotation.x = Math.PI / 2;
  torno(g, [[0, 0], [r * .92, 0], [r * .92, c * .18], [r, c * .2], [r, c * .62], [r * .93, c * .65], [r * .93, c * .9], [r * .97, c], [r * .8, c], [r * .72, c * .88], [0, c * .86]], 0, 0, 0, m);
  torno(g, [[r * 1.001, 0], [r * 1.04, c * .02], [r * 1.04, c * .3], [r * 1.001, c * .32]], 0, c * .26, 0, ANEL);
  const v = bola(g, r * .7, 0, c * .87, 0, VIDRO); v.scale.y = .22; v.castShadow = false;
}
const dial = (pai, r, h, x, y, z, m = CROMO) => { cano(pai, r, r, h, x, y, z, m, 28); cano(pai, r * .75, r * .85, .0012, x, y + h, z, PRETO, 28); };
export const miniatura = (forma, antiga) => juntar(montarMiniatura(forma, antiga));
function montarMiniatura(forma, antiga = false) {
  const g = new THREE.Group(), M = antiga ? CROMO : PRETO;
  if (forma === "lente") {
    torno(g, [[0, 0], [.026, 0], [.026, .006], [.031, .009], [.031, .022], [.0335, .024], [.0335, .046], [.031, .048], [.031, .06], [.033, .063], [.033, .072], [.027, .072], [.025, .066], [0, .065]], 0, 0, 0, PRETO);
    torno(g, [[.0336, 0], [.0345, .002], [.0345, .018], [.0336, .02]], 0, .025, 0, ANEL); const v = bola(g, .0245, 0, .064, 0, VIDRO); v.scale.y = .24; return g;
  }
  if (forma === "compacta") {
    caixa(g, .112, .062, .032, 0, 0, 0, M, .011); caixa(g, .03, .05, .006, -.038, .006, .015, COURO, .003); objetiva(g, .02, .016, .016, .031, .015);
    caixa(g, .024, .011, .003, -.03, .046, .0155, mat(0xeceadf, .3), .001); caixa(g, .013, .009, .003, .004, .049, .0155, VIDRO, .001); cano(g, .0055, .0055, .003, -.034, .061, 0, CROMO, 20); return g;
  }
  if (forma === "tlr") {
    caixa(g, .074, .112, .068, 0, 0, 0, COURO, .006); caixa(g, .076, .01, .07, 0, .108, 0, CROMO, .003); caixa(g, .062, .022, .058, 0, .117, 0, PRETO, .004); caixa(g, .056, .098, .012, 0, .006, .034, CROMO, .008);
    objetiva(g, .021, .022, 0, .034, .038, CROMO); objetiva(g, .019, .018, 0, .083, .038, CROMO); const m = cano(g, .014, .014, .012, .041, .034, .004, CROMO, 28); m.rotation.z = Math.PI / 2; caixa(g, .004, .034, .006, .049, .04, .004, CROMO, .001); return g;
  }
  if (forma === "medio") {
    caixa(g, .086, .084, .082, 0, 0, 0, COURO, .006); caixa(g, .088, .006, .084, 0, 0, 0, CROMO, .002); caixa(g, .088, .008, .084, 0, .082, 0, CROMO, .003); caixa(g, .086, .084, .03, 0, .002, -.058, PRETO, .006); caixa(g, .064, .02, .064, 0, .09, 0, PRETO, .005);
    objetiva(g, .036, .066, 0, .044, .04); const m = cano(g, .012, .012, .016, .049, .034, 0, CROMO, 28); m.rotation.z = Math.PI / 2; return g;
  }
  if (forma === "dslr" || forma === "mirrorless") {
    const d = forma === "dslr", W = d ? .142 : .126, H = d ? .076 : .066, F = d ? .06 : .036;
    caixa(g, W, H, F, 0, 0, 0, PRETO, .013); caixa(g, .036, H * .97, F + .03, -W / 2 + .019, 0, .01, COURO, .013); caixa(g, d ? .056 : .044, d ? .03 : .019, F * .95, .006, H - .006, 0, PRETO, d ? .011 : .006);
    dial(g, .0095, .007, -.044, H, -.004, PRETO); dial(g, .008, .006, .05, H - .001, -.004, PRETO); cano(g, .0055, .0065, .005, -W / 2 + .02, H - .003, F / 2 + .008, CROMO, 20); caixa(g, .02, .004, .017, .006, H + (d ? .024 : .013), -.004, CROMO, .001);
    objetiva(g, d ? .034 : .03, d ? .07 : .058, .008, H * .5, F / 2); return g;
  }
  // SLR e telemétrica: corpo com couro entre a base e o topo de metal
  caixa(g, .138, .05, .034, 0, .008, 0, COURO, .008); caixa(g, .14, .011, .036, 0, 0, 0, M, .004); caixa(g, .14, .019, .036, 0, .056, 0, M, .006);
  if (forma === "slr") { const p = new THREE.Mesh(new THREE.CylinderGeometry(.015, .033, .023, 4), M); p.rotation.y = Math.PI / 4; p.scale.z = .75; p.position.set(0, .0855, 0); p.castShadow = p.receiveShadow = true; g.add(p); caixa(g, .02, .004, .016, 0, .096, 0, CROMO, .001); }
  else { caixa(g, .02, .009, .003, -.044, .061, .0175, VIDRO, .001); caixa(g, .009, .008, .003, .0, .062, .0175, VIDRO, .001); caixa(g, .02, .004, .016, 0, .075, 0, CROMO, .001); }
  dial(g, .0095, .008, -.052, .074, 0); dial(g, .0085, .007, .034, .074, 0); cano(g, .004, .004, .005, .046, .074, .005, CROMO, 16);
  const av = caixa(g, .03, .003, .007, .06, .078, -.004, CROMO, .001); av.rotation.y = .5; cano(g, .0065, .0065, .006, .055, .074, -.002, CROMO, 20);
  objetiva(g, forma === "slr" ? .03 : .023, forma === "slr" ? .048 : .03, 0, .036, .017, antiga && forma !== "slr" ? CROMO : PRETO);
  return g;
}

function montarEstante(cena) {
  const mad = real("madeira-escura", 0xe0c8b8, 1, .85), P = .3;
  const tabua = (w, h, d, x, y, z) => caixa(cena, w, h, d, x, y, z, mad, .004);
  tabua(LARG + .06, .09, P - .03, 0, 0, -.01); tabua(LARG + .1, .034, P + .03, 0, 2.1, .008); tabua(LARG, .024, P, 0, .09, 0);
  for (const y of PRATELEIRAS) tabua(LARG, .024, P - .015, 0, y - .024, -.004);
  for (const s of [-1, 1]) tabua(.032, 2.1, P, s * (LARG / 2 + .016), 0, 0);
  // armário fechado embaixo: a prateleira mais baixa fica numa altura boa de ver e alcançar
  for (let i = 0; i < 4; i++) { const w = LARG / 4, x = -LARG / 2 + w * (i + .5); tabua(w - .006, .523, .02, x, .115, P / 2 - .012); caixa(cena, .1, .012, .014, x, .56, P / 2 + .004, mat(0xb08a45, .35, .85), .004); }
  // o fundo é iluminado por uma fita de LED embaixo de cada tábua: clarão em cima que some para baixo
  const topos = [2.1, ...PRATELEIRAS.slice(0, -1).map(y => y - .024)], bases = [...PRATELEIRAS];
  const brilho = pintar(8, 256, (g, w, h) => { const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, "#ffd9a0"); d.addColorStop(.3, "#a8763f"); d.addColorStop(.75, "#4b3018"); d.addColorStop(1, "#2a1a0c"); g.fillStyle = d; g.fillRect(0, 0, w, h); });
  const FUNDO = mat(0x5a3f28, .8, 0, { emissive: 0xffffff, emissiveMap: brilho, emissiveIntensity: .42 }), LED = new THREE.MeshBasicMaterial({ color: 0xffe6bd });
  topos.forEach((t, i) => { placa(cena, LARG, t - bases[i], 0, (t + bases[i]) / 2, -.14, FUNDO); const f = caixa(cena, LARG - .04, .005, .008, 0, t - .006, .118, LED, 0); f.castShadow = f.receiveShadow = false; });
  for (const x of [-.75, .75]) { const l = new THREE.SpotLight(0xffe4bd, 5, 4, .75, .8, 1.4); l.position.set(x, 2.3, 1.35); l.target.position.set(x, 1.05, -.1); l.userData.fica = true; cena.add(l, l.target); }
}

// pecas: [{ id, tipo, nome, rr, n, linha2, cor, forma, antiga, modelo }] (já agrupadas e ordenadas).
// abrirModelo(modelo) → Promise<Object3D já no tamanho>. ferramentas: ids das que estão na mesa (oficina.js).
// fotos: as do save que estão no mural (campo mural = espaço).
// pelaPorta: chega pela entrada do apartamento, e não já na sala. acordou: começa de pé ao lado da cama.
// sombra(): pede para o jogo refazer as sombras (elas ficam paradas entre uma mudança e outra).
export function montarCasa({ pecas, env, abrirModelo, ferramentas = [], fotos = [], sombra = () => {}, pelaPorta = false, acordou = false, chuva = false, hora = "noite", renderer = null, gravando = false }) {
  const cena = new THREE.Scene();
  cena.environment = env; cena.environmentIntensity = .32;
  const camera = new THREE.PerspectiveCamera(66, innerWidth / innerHeight, .03, 520); // os prédios do horizonte ficam a até 354 m: com alcance menor, somem quando se olha direto para eles
  if (acordou) { camera.position.set(-1.2, 1.6, 1.85); camera.lookAt(.5, 1.25, -.3); } else if (pelaPorta) { camera.position.set(2.2, 1.6, 6.1); camera.lookAt(2.1, 1.5, 0); } else { camera.position.set(1.3, 1.6, 2.6); camera.lookAt(.8, 1.3, 0); }
  // "parado" é tudo o que não se mexe: recebe a luz gravada (luz-gravada.js) e vira poucas malhas
  const parado = new THREE.Group(); cena.add(parado);
  const ap = montarApartamento(parado, { chuva, hora }), vista = montarVista(cena, { chuva, hora });
  const solidos = [[-LARG / 2 - .05, LARG / 2 + .05, ZF, .17], [LUGAR.x - MESA.larg / 2, LUGAR.x + MESA.larg / 2, ZF, LUGAR.z + MESA.fundo / 2], ...ap.solidos];
  const mural = montarMural(parado), lab = montarLaboratorio(parado);
  montarEstante(parado); const vida = porVida(parado, { hora, panos: ap.panos, aoPor: chegou }); cena.add(...vida.moveis);
  // plaquinha de latão no topo da estante
  placa(parado, .62, .075, 0, 2.18, .02, mat(0xffffff, .4, .3, { map: pintar(992, 120, (g, w, h) => { g.fillStyle = "#c7a55a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#7b6028"; g.lineWidth = 5; g.strokeRect(9, 9, w - 18, h - 18); g.fillStyle = "#2c2210"; g.font = "600 56px system-ui, sans-serif"; g.textAlign = "center"; g.fillText("Minha coleção · 私のカメラ", w / 2, 80); }) }));
  tamanhoReal(parado); marcar(parado, "c");
  const arrumarMural = (l) => mural.arrumar(l).then(sombra); let luz = null, reflexo = null, falta = 0;
  function chegou(o, nome) { marcar(o, nome); if (!luz) return; const l = []; o.traverse(m => m.isMesh && l.push(m)); falta += luz.aplicar(l); }
  const pronto = (async () => {
    const dados = gravando ? null : await carregarLuz(hora); luz = dados && criarLuz(dados, hora);
    if (luz) { const l = []; parado.traverse(o => o.isMesh && l.push(o)); falta = luz.aplicar(l); }
    if (!gravando) juntar(parado);
    await Promise.all([porObjetos(parado, undefined, undefined, chegou), vida.porPanos(), texturasProntas(), arrumarMural(fotos)]);
    if (falta) console.warn(`Luz gravada: ${falta} peças não batem (${luz.faltou()}) com a gravação. Rode ferramentas/casa/gravar.sh.`);
    if (luz && renderer) { // as lâmpadas de verdade só servem ao que se mexe; as da casa já estão na gravação
      const lampadas = []; parado.traverse(o => o.isLight && !o.userData.fica && lampadas.push(o)); lampadas.forEach(l => { l.dispose?.(); l.removeFromParent(); });
      // câmeras da estante e fotos do mural mudam durante o jogo: ficam fora da gravação e ganham luz própria, que não toca no resto
      parado.traverse(o => { if (o.isSpotLight && o.userData.fica) { o.color.set(0xfff0de); o.intensity = 10; } });
      const m = new THREE.SpotLight(0xfff0de, hora === "noite" ? 4.5 : 5, 4, .85, .7, 1.4); m.position.set(MURAL.x, MURAL.y + .35, MURAL.z - 1.5); m.target.position.set(MURAL.x, MURAL.y, MURAL.z); cena.add(m, m.target);
      const tira = [...vista.moveis, ...vida.moveis]; tira.forEach(o => { o.visible = false; }); reflexo = luz.refletir(renderer, cena, [[.9, 1.35, 1.1], [1.95, 1.35, 4.9], [.75, 1.4, 4.4]]); tira.forEach(o => { o.visible = true; });
      cena.environment = reflexo.textura; cena.environmentIntensity = 1;
    }
    sombra();
  })();

  // mesa de trabalho, à direita da estante
  let mesa = null;
  function arrumarMesa(ids) {
    if (mesa) { cena.remove(mesa); mesa.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); o.shadow?.dispose?.(); }); }
    mesa = montarMesa(ids); cena.add(mesa); sombra();
  }
  arrumarMesa(ferramentas);

  const alvos = [];
  pecas.slice(0, CABEM).forEach((p, i) => {
    // em cada prateleira as peças ficam centralizadas
    const fil = Math.floor(i / POR_FILEIRA), nafila = Math.min(POR_FILEIRA, pecas.length - fil * POR_FILEIRA), col = i % POR_FILEIRA;
    const x = (col - (nafila - 1) / 2) * VAO, y = PRATELEIRAS[ORDEM[fil]];
    const vaga = new THREE.Group(); vaga.position.set(x, y, -.02); vaga.rotation.y = -.18; cena.add(vaga);
    const mini = miniatura(p.forma, p.antiga); vaga.add(mini);
    if (p.modelo) abrirModelo(p.modelo, p).then(obj => {
      if (!obj) return;
      const cx = new THREE.Box3().setFromObject(obj); obj.position.y -= cx.min.y;
      obj.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
      vaga.remove(mini); vaga.add(obj); sombra();
    });
    const et = new THREE.Mesh(new THREE.PlaneGeometry(.16, .06), mat(0xffffff, .9, 0, { map: etiquetaTex(p.nome, p.linha2, p.cor) }));
    et.position.set(x, y - .031, .149); et.rotation.x = -.12; cena.add(et); // pendurada na frente da tábua, sem tapar a peça
    const area = new THREE.Mesh(new THREE.BoxGeometry(VAO * .9, .2, .26), new THREE.MeshBasicMaterial({ visible: false }));
    area.position.set(x, y + .09, .01); area.userData.peca = p; cena.add(area); alvos.push(area);
  });
  // o que está no centro da tela, perto: { peca } ou { abre: "bancada" | "online" | "porta" | "cama" | "revelar" | "mural", foto? }, ou null
  const ray = new THREE.Raycaster(); ray.far = ALCANCE; const CENTRO = new THREE.Vector2();
  function mirar() {
    camera.updateMatrixWorld(); ray.setFromCamera(CENTRO, camera);
    const u = ray.intersectObjects([...alvos, ...mesa.userData.alvos, ...mural.alvos, lab.alvo, ap.porta, ap.cama])[0]?.object.userData;
    return u?.peca ? { peca: u.peca } : u?.abre ? { abre: u.abre, foto: u.foto } : null;
  }
  const RAIO = .2;
  function livre(x, z) {
    if (!ap.dentro(x, z, RAIO)) return false;
    return !solidos.some(([a, b, c, d]) => x > a - RAIO && x < b + RAIO && z > c - RAIO && z < d + RAIO);
  }
  // roda do mouse: aproxima o olhar, sem andar
  function roda(dy) { camera.fov = Math.max(26, Math.min(66, camera.fov + dy * .03)); camera.updateProjectionMatrix(); }
  function redimensionar() { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
  return { cena, camera, mirar, livre, chao: ap.chao, andar(dt) { vista.andar(dt); vida.andar(dt, camera); }, arrumarMesa, arrumarMural, roda, redimensionar, pronto, lugarDaCama: ap.cama.position.clone().setY(.75), total: pecas.length, imoveis: parado, mesa: () => mesa, descartar: () => reflexo?.descartar() };
}
