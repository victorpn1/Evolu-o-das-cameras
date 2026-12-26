// Qualidade gráfica: os três níveis, o Automático e o que cada um muda no desenho.
//
// Quem desenha pergunta aqui, a cada quadro, por Q() (o nível em uso), e por isso a troca vale na hora, sem recarregar.
// graduar(cena) ajusta o que é da cena (mapas de sombra, objetos miúdos ao longe); jogo.js chama ao entrar num lugar e ao trocar de nível.
// Nunca muda com o nível: a luz gravada, os sinais de vida, as câmeras na mão e o capricho da foto (naFoto), sempre o da Alta.
import * as THREE from "three";

// res: [mínima, máxima] em pixels desenhados por pixel da tela; o jogo anda entre as duas conforme a velocidade
// sombra: lado do mapa em relação ao da Alta; passo: a sombra de quem se move é refeita a cada tantos quadros (0: só a do que é parado)
// poca: reflexo no chão molhado; espelho: lado da imagem refletida em relação à da Alta; vez: ela é refeita a cada tantos quadros
// gente, carros: quanto da rua aparece; perto: até quantos metros a pessoa tem rosto e tecido; traco: até quantos ela tem dedos, relevo e contorno; miudo: some o que está a mais de tantas vezes o próprio raio
export const NIVEIS = {
  baixa: { nome: "Baixa", res: [.5, .75], sombra: .5, passo: 0, poca: false, espelho: .5, vez: 3, gente: .4, carros: .34, perto: 5, traco: 2.5, miudo: 70 },
  media: { nome: "Média", res: [.65, 1], sombra: .5, passo: 4, poca: true, espelho: .5, vez: 2, gente: .7, carros: .67, perto: 7, traco: 3.5, miudo: 160 },
  alta: { nome: "Alta", res: [.75, 1.5], sombra: 1, passo: 3, poca: true, espelho: 1, vez: 1, gente: 1, carros: 1, perto: 9, traco: 4.5, miudo: 0 },
};
const ORDEM = ["baixa", "media", "alta"], CHAVE = "kameraMori.video"; // fora do save: é do computador, não do jogo
const gosto = { escolha: "auto", medido: "alta" };
try { const g = JSON.parse(localStorage.getItem(CHAVE)); if (g?.escolha === "auto" || NIVEIS[g?.escolha]) gosto.escolha = g.escolha; if (NIVEIS[g?.medido]) gosto.medido = g.medido; } catch { }
let foto = null; // o nível da foto, enquanto ela é feita
const gravar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(gosto)); } catch { } };

export const nivel = () => gosto.escolha === "auto" ? gosto.medido : gosto.escolha, escolha = () => gosto.escolha;
export const Q = () => foto || NIVEIS[nivel()];
const avisados = []; export const aoTrocar = (f) => { avisados.push(f); };
const avisar = () => { gravar(); for (const f of avisados) f(); };
// Escolher Automático mede de novo, a partir da Alta.
export function escolher(qual) { gosto.escolha = qual; if (qual === "auto") { gosto.medido = "alta"; recomecar(); } avisar(); }

// ---------- Automático ----------
// Primeiro o jogo baixa a resolução (jogo.js). Se nem na menor ele chega a LENTO, por SEGUIDAS medidas, desce um nível.
// Se descer não adiantou, o limite é outro (navegador poupando bateria, por exemplo): volta ao nível de antes e não tenta mais.
const LENTO = 42, SEGUIDAS = 4, GANHO = 1.08;
let lentas = 0, antes = null, desistiu = false, espera = 0;
function recomecar() { lentas = 0; antes = null; desistiu = false; espera = 2; }
export const chegou = () => { lentas = 0; espera = 2; if (antes) antes.fps = []; }; // lugar novo: as primeiras medidas não contam
// fps: a medida de agora; noMinimo: a resolução já é a menor do nível. Chamado a cada medida, mais ou menos uma por segundo.
export function medir(fps, noMinimo) {
  if (gosto.escolha !== "auto") return;
  if (espera > 0) { espera--; return; }
  if (antes) { // acabou de descer: valeu a pena?
    antes.fps.push(fps); if (antes.fps.length < 3) return;
    const media = antes.fps.reduce((a, b) => a + b) / antes.fps.length, volta = antes; antes = null;
    if (media < volta.era * GANHO) { gosto.medido = volta.nivel; desistiu = true; avisar(); } return;
  }
  if (desistiu || gosto.medido === "baixa") return;
  lentas = fps < LENTO && noMinimo ? lentas + 1 : 0; if (lentas < SEGUIDAS) return;
  antes = { nivel: gosto.medido, era: fps, fps: [] }; gosto.medido = ORDEM[ORDEM.indexOf(gosto.medido) - 1]; lentas = 0; espera = 1; avisar();
}

// ---------- a foto ----------
// Tudo como na Alta, menos quanta gente e quantos carros há: quem não estava no visor não pode aparecer na foto.
export function naFoto(cena, sim) { const { gente, carros } = NIVEIS[nivel()]; foto = sim ? { ...NIVEIS.alta, gente, carros } : null; if (nivel() !== "alta") { graduar(cena, { posicionar: () => { } }); detalhar(cena, null, 0); } }
export const fotografando = () => !!foto;

// ---------- o que é da cena ----------
// posicionar: opcional, põe tudo o que se mexe no instante t (passeios). Serve para achar o que se move: sem sombra refeita, isso não pode deixar sombra parada.
const _v = new THREE.Vector3(), _e = new THREE.Vector3();
export function graduar(cena, { posicionar = null, t = 0 } = {}) {
  const q = Q(), D = cena.userData; D.velha = 3;
  cena.traverse(o => { if (!o.isLight || !o.shadow) return; const m = o.shadow.mapSize, s = o.userData; s.mapa ||= m.x; const lado = Math.round(s.mapa * q.sombra); if (m.x === lado) return; m.set(lado, lado); o.shadow.map?.dispose(); o.shadow.map = null; });
  if (!posicionar) return;
  cena.updateMatrixWorld(true); const pecas = []; cena.traverse(o => { if ((o.isMesh || o.isPoints) && !o.userData.pessoas) pecas.push(o); });
  // o que se move, uma vez por malha: em seis instantes, mudou de lugar ou sumiu?
  const novas = pecas.filter(o => o.userData.move === undefined), eis = (o) => o.isInstancedMesh ? [...o.instanceMatrix.array.subarray(0, 16)] : [...o.matrixWorld.elements], visto = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  if (novas.length) {
    const era = novas.map(o => [eis(o), visto(o)]); for (const o of novas) o.userData.move = false;
    for (const d of [5, 13, 24, 37, 61]) { posicionar(t + d); cena.updateMatrixWorld(true); novas.forEach((o, i) => { if (!o.userData.move) { const a = eis(o); o.userData.move = visto(o) !== era[i][1] || a.some((v, k) => Math.abs(v - era[i][0][k]) > 1e-4); } }); }
    posicionar(t); cena.updateMatrixWorld(true);
  }
  for (const o of pecas) { const s = o.userData; if (!s.move) continue; s.sombra ??= o.castShadow; o.castShadow = s.sombra && q.passo > 0; }
  // o que é miúdo e parado pode sumir de longe (detalhar)
  D.miudos = pecas.filter(o => !o.userData.move && !o.isInstancedMesh && o.frustumCulled && !o.material.isShaderMaterial).map(o => { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const b = o.geometry.boundingSphere; return { o, r: b.radius * o.matrixWorld.getMaxScaleOnAxis(), c: b.center.clone().applyMatrix4(o.matrixWorld) }; }).filter(m => m.r < 4);
  for (const { o } of D.miudos) o.layers.enable(0);
}
// Antes de cada quadro: a sombra precisa ser refeita agora? E some da vista o que está longe demais para o tamanho que tem.
// camera: a que vai desenhar. Com a tele ou o zoom, o longe fica perto.
export function antesDoQuadro(renderer, cena, camera, quadros) {
  const q = Q(), D = cena.userData; camera.getWorldPosition(_v); let refaz = q.passo ? quadros % q.passo === 0 : false;
  // na sombra parada, só depois de mudar algo; e, onde a luz acompanha quem joga (santuário), a cada 4 m andados
  if (D.velha > 0) { D.velha--; refaz = true; } else if (!q.passo && Object.hasOwn(cena, "onBeforeRender") && D.sombraEm?.distanceTo(_v) > 4) refaz = true;
  if (refaz) { renderer.shadowMap.needsUpdate = true; (D.sombraEm ||= new THREE.Vector3()).copy(_v); }
  detalhar(cena, camera, q.miudo);
}
// limite 0: tudo à vista (é assim também na foto). Usa a camada, e não "visible", que é de quem monta o lugar.
export function detalhar(cena, camera, limite) {
  const D = cena.userData; if (!D.miudos || !limite && !D.escondeu) return; D.escondeu = !!limite; const k = limite ? limite / Math.tan(camera.fov * Math.PI / 360) * .65 : 0;
  if (limite) _e.setFromMatrixPosition(camera.matrixWorld);
  for (const { o, r, c } of D.miudos) if (!limite || c.distanceTo(_e) < r * k) o.layers.enable(0); else o.layers.disable(0);
}
