// O Sensō-ji como ambiente do jogo: o cenário (passeios/templo.js) com o que o jogo.js pede de um lugar (casa.js, tecnica3d.js).
// Não é um passeio: dá para ir quantas vezes quiser e não gasta o dia. Quem reza é oracao.js.
import { visitaDe } from "./papo.js";
import { convidar } from "./gente.js";
import { antesDoQuadro, graduar } from "./qualidade.js";
import * as THREE from "three";
import { TEMPO } from "./passeios/base.js";
import { situacao, CASA, LOJA } from "./passeios/calendario.js";

// boneDevolvido: o boné que o menino esqueceu já está no balcão de amuletos; comBone(): quem joga está com ele na mão
// hora: "manha", "tarde" ou "noite"; de: "casa" ou "loja", para onde se volta
export function montarTemplo({ renderer, dia, hora, de, papo = null, conversando = () => false, papelNaMao = () => false, nos = [], boneDevolvido = false, comBone = () => false }, modulo) {
  convidar(visitaDe(dia, "templo")); const sit = { ...situacao(dia, "templo", hora), boneDevolvido }, cena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(66, innerWidth / innerHeight, .06, 2500), lugar = modulo.montar({ cena, renderer, sit });
  camera.position.set(lugar.inicio.x, 1.6, lugar.inicio.z); camera.rotation.set(0, lugar.inicio.giro, 0, "YXZ");
  const povo = cena.userData.povo || [], _d = new THREE.Vector3(), jog = () => { camera.getWorldDirection(_d); return { x: camera.position.x, y: camera.position.y, z: camera.position.z, dx: _d.x, dz: _d.z, mira: [0, -30] }; }, alguem = () => { const j = jog(); for (const g of povo) { const p = g.alcance(j); if (p) return p; } return null; };
  for (const [v, k] of nos) lugar.varais[v]?.amarrar(k); // os papéis que você já deixou no varal
  // o tubo da sorte à frente, num balcão; e o varal, para quem tem um papel na mão. Contam a distância e o olhar
  const olhando = (j, x, z, min) => { const a = x - j.x, b = z - j.z, d = Math.hypot(a, b) || 1; return (a * j.dx + b * j.dz) / d / (Math.hypot(j.dx, j.dz) || 1) > min; };
  const tuboPerto = () => { const j = jog(); return lugar.sorte.find(p => Math.hypot(p.px - j.x, p.pz - j.z) < 1.05 && olhando(j, p.x, p.z, .86)); };
  const varalPerto = () => { const j = jog(); return lugar.varais.find(v => Math.abs(v.x - j.x) < 2.3 && Math.abs(v.z - j.z) < 2 && olhando(j, j.x + (v.x - j.x) * .3, v.z, .6)); };
  // o que se faz com as mãos: acender um incenso no caldeirão (fica aceso até ir embora), pegar o boné do banco e entregá-lo no balcão
  const pertoDe = (p, raio, min) => { const j = jog(); return Math.hypot(p.x - j.x, p.z - j.z) < raio && olhando(j, p.x, p.z, min); }; let acesos = 0, bone = lugar.bone;
  const gesto = () => bone && pertoDe(bone, 1.7, .8) ? "bone" : comBone() && pertoDe(lugar.amuletos, 2.6, .5) ? "entregarBone" : acesos < 3 && pertoDe(lugar.incensario, 2.1, .85) ? "incenso" : null;
  let T = 4, quadros = 0, alvo = null; lugar.posicionar(T);
  dispatchEvent(new CustomEvent("som:lugar", { detail: { lugar: "templo", hora, tempo: sit.tempo, evento: null, acontecimento: null, estacao: sit.estacao, camera, ouvir: lugar.ouvir, soam: lugar.soam } }));
  const naSaida = () => lugar.naSaida(camera.position.x, camera.position.z), naCaixa = () => lugar.naCaixa(camera.position.x, camera.position.z);
  return {
    templo: true, graduar: () => graduar(cena, { posicionar: lugar.posicionar, t: T }), rito: "templo", de, cena, camera, lugar, ritmo: 2.2, pronto: lugar.pronto, chao: lugar.chao, livre: (x, z) => lugar.livre(x, z) && !povo.some(g => g.barra(x, z, camera.position.x, camera.position.z)), alguem,
    mirar: () => conversando() ? null : (alvo = tuboPerto()) ? { abre: "sorte", ponto: alvo } : papelNaMao() && (alvo = varalPerto()) ? { abre: "varal", ponto: alvo } : gesto() ? { abre: gesto() } : papo && alguem() ? { abre: "papo" } : naCaixa() ? { abre: "rezar" } : naSaida() ? { abre: "saidaDoTemplo" } : null,
    acender() { acesos++; lugar.incensario.acender(); dispatchEvent(new CustomEvent("som:efeito", { detail: { nome: "acender" } })); return acesos; },
    pegarBone() { bone?.tirar(); bone = null; },
    dicas: { incenso: "Clique ou E para acender um incenso", bone: "Clique ou E para pegar o boné esquecido", entregarBone: "Clique ou E para entregar o boné no balcão", papo: "Clique ou E para conversar", rezar: "Clique ou E para rezar", sorte: "Clique ou E para tirar a sorte", varal: "Clique ou E para amarrar o papel no varal", saidaDoTemplo: `Clique ou E para voltar para ${de === "casa" ? CASA.nome.toLowerCase() : `a ${LOJA.nome}`}` },
    andar(dt) { T += dt; TEMPO.value = T; const j = jog(); for (const g of povo) g.reagir(T, j, lugar.livre); lugar.posicionar(T); lugar.perto?.(j.x, j.z); },
    desenhar(r) { antesDoQuadro(r, cena, camera, quadros++); for (const e of lugar.espelhos) e.refletir(r, camera); r.render(cena, camera); },
    roda(dy) { camera.fov = Math.max(26, Math.min(70, camera.fov + dy * .03)); camera.updateProjectionMatrix(); },
    redimensionar() { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); },
    encerrar() { for (const e of lugar.espelhos) e.descartar(); cena.userData.descartar?.(); lugar.descartar?.(); dispatchEvent(new CustomEvent("som:lugar", { detail: { lugar: null } })); },
  };
}
