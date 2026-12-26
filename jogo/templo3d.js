// O que se faz com as mãos no Sensō-ji: acender incenso, tirar a sorte, amarrar o papel, pegar o boné, rezar.
// O cenário é passeios/templo.js, e quem o monta, com a câmera e as fotos, é passeio.js, como nos outros lugares.
// Não é um passeio: dá para ir quantas vezes quiser e não gasta o dia. Quem reza é oracao.js.
import * as THREE from "three";
import { CASA, LOJA } from "./passeios/calendario.js";

// x: { de: "casa" ou "loja", para onde se volta; papelNaMao(): há um papel da sorte por amarrar; nos: os que você já amarrou;
//      comBone(): quem joga está com o boné do menino na mão; camera, lugar, alguem(): quem está na frente, para conversar; conversando() }
export function vidaNoTemplo({ de, papelNaMao = () => false, nos = [], comBone = () => false, camera, lugar, alguem, conversando }) {
  const _d = new THREE.Vector3(), jog = () => { camera.getWorldDirection(_d); return { x: camera.position.x, z: camera.position.z, dx: _d.x, dz: _d.z }; };
  for (const [v, k] of nos) lugar.varais[v]?.amarrar(k); // os papéis que você já deixou no varal
  // o tubo da sorte à frente, num balcão; e o varal, para quem tem um papel na mão. Contam a distância e o olhar
  const olhando = (j, x, z, min) => { const a = x - j.x, b = z - j.z, d = Math.hypot(a, b) || 1; return (a * j.dx + b * j.dz) / d / (Math.hypot(j.dx, j.dz) || 1) > min; };
  const tuboPerto = () => { const j = jog(); return lugar.sorte.find(p => Math.hypot(p.px - j.x, p.pz - j.z) < 1.05 && olhando(j, p.x, p.z, .86)); };
  const varalPerto = () => { const j = jog(); return lugar.varais.find(v => Math.abs(v.x - j.x) < 2.3 && Math.abs(v.z - j.z) < 2 && olhando(j, j.x + (v.x - j.x) * .3, v.z, .6)); };
  // acender um incenso no caldeirão (fica aceso até ir embora), pegar o boné do banco e entregá-lo no balcão
  const pertoDe = (p, raio, min) => { const j = jog(); return Math.hypot(p.x - j.x, p.z - j.z) < raio && olhando(j, p.x, p.z, min); }; let acesos = 0, bone = lugar.bone, alvo = null;
  const gesto = () => bone && pertoDe(bone, 1.7, .8) ? "bone" : comBone() && pertoDe(lugar.amuletos, 2.6, .5) ? "entregarBone" : acesos < 3 && pertoDe(lugar.incensario, 2.1, .85) ? "incenso" : null;
  const naSaida = () => lugar.naSaida(camera.position.x, camera.position.z), naCaixa = () => lugar.naCaixa(camera.position.x, camera.position.z);
  return {
    templo: true, de,
    // com gente ou a saída na frente, o clique ergue a câmera, como nos passeios, e só o E conversa ou sai
    noClique: (a) => !!a && a.abre !== "papo" && a.abre !== "saidaDoTemplo",
    mirar: () => conversando() ? null : (alvo = tuboPerto()) ? { abre: "sorte", ponto: alvo } : papelNaMao() && (alvo = varalPerto()) ? { abre: "varal", ponto: alvo } : gesto() ? { abre: gesto() } : alguem() ? { abre: "papo" } : naCaixa() ? { abre: "rezar" } : naSaida() ? { abre: "saidaDoTemplo" } : null,
    acender() { acesos++; lugar.incensario.acender(); dispatchEvent(new CustomEvent("som:efeito", { detail: { nome: "acender" } })); return acesos; },
    pegarBone() { bone?.tirar(); bone = null; },
    dicas: { incenso: "Clique ou E para acender um incenso", bone: "Clique ou E para pegar o boné esquecido", entregarBone: "Clique ou E para entregar o boné no balcão", papo: "<kbd>E</kbd> Conversar · <kbd>Q</kbd> ou clique ergue a câmera", rezar: "Clique ou E para rezar", sorte: "Clique ou E para tirar a sorte", varal: "Clique ou E para amarrar o papel no varal", saidaDoTemplo: `<kbd>E</kbd> Voltar para ${de === "casa" ? CASA.nome.toLowerCase() : `a ${LOJA.nome}`}` },
  };
}
