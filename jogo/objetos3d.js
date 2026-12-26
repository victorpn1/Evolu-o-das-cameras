// Objetos prontos da casa, da loja e da oficina: modelos 3D livres (Google Scanned Objects e outros) no lugar do que ficava ruim feito em código.
// De onde veio cada um e a licença: modelos/casa/CREDITOS.md. Para preparar um novo: ferramentas/objetos-da-casa.mjs.
// Os arquivos já vêm em metros, com a base em y = 0 e o centro em x = z = 0: aqui só se diz onde cada um fica.
import * as THREE from "three";
import { GLTFLoader } from "./vendor/addons/loaders/GLTFLoader.js";
import { LUGAR } from "./bancada3d.js";
import { MeshoptDecoder } from "./vendor/addons/libs/meshopt_decoder.module.js";

const VIRA = Math.PI;
// [arquivo, x, y, z, giro em y, { espelho: pé esquerdo, deita: giro em x, tomba: giro em z, cor: tinge o modelo, pinta: troca a pintura, escala }]
const CASA = [
  // entrada: sapatos com o bico para a porta, pantufas para dentro
  ["tenis", 1.925, -.13, 5.82, .06], ["tenis", 2.045, -.13, 5.83, -.04, { espelho: true }],
  ["sapato", 2.64, -.13, 6.08, .12], ["sapato", 2.77, -.13, 6.05, -.03, { espelho: true }],
  ["pantufa", 1.93, .008, 5.3, VIRA - .5], ["pantufa", 2.2, .03, 5.12, VIRA + 1.3, { espelho: true, tomba: 1.45 }], ["porta-guarda-chuva", 2.8, -.13, 6.42],
  // cozinha
  ["frigideira", 2.596, .911, 5.036, Math.PI * .75], ["panela-arroz", 2.75, .835, 4.79, -Math.PI / 2], ["geladeira", 2.665, 0, 3.68, -Math.PI / 2, { pinta: 0xbcd2c3 }], ["micro-ondas", 2.7, 1.42, 3.68, -Math.PI / 2], ["escorredor", 2.68, .835, 4.13, 0],
  // sala
  ["chaleira-ferro", .42, .42, 1.66, .5], ["controle", .02, .43, 2.02, 1.1, { deita: -Math.PI / 2 }], ["movel-tv", .03, 0, 3.06, VIRA], ["videogame", .49, .34, 3.06, VIRA], ["manete", .33, .367, 3.0, VIRA + .4, { deita: -Math.PI / 2 }], ["despertador", -1.42, .06, 1.9, 2.5, { deita: -Math.PI / 2 }], ["cesto", 2.78, 0, .62, Math.PI / 2],
  ["espada", 2.79, .792, 1.26, 1], ["gato", 2.78, .792, 1.82, -Math.PI / 2],
  ["cama", -1.58, 0, 2.66, Math.PI / 2], ["ar", -2.62, 2.07, 2.72, Math.PI / 2], ["tripe", -2.19, 0, .08, .7], ["banco", 1.98, 0, .52, .5],
  // varanda
  ["lavadora", -3.15, -.06, 2.4, -Math.PI / 2], ["lirio", -3.68, -.06, .4, .8],
  // banheiro
  ["escova", .432, 1.153, 5.17, VIRA + .5, { tomba: .12 }], ["escova", .448, 1.153, 5.17, VIRA - .5, { tomba: -.14, cor: 0xe8a090 }], ["pasta", .3, 1.144, 5.165, VIRA], ["saboneteira", .11, 1.144, 5.17],
  ["vaso-sanitario", .83, .004, 3.69], ["toalha", .755, .762, 3.45], ["papel", .92, .762, 3.45, -.5],
  ["pato", -.05, .385, 3.9, .6], ["banquinho", .465, .004, 3.5], ["xampu", .43, .244, 3.48, .4], ["banheira", -.07, .004, 4.06, Math.PI / 2], ["pia-banheiro", .28, .004, 5.02, VIRA], ["cesto-roupa", .92, .004, 5.06, VIRA], ["escova-vaso", 1.11, .004, 3.45],
];
// Loja: balcão (tampo em y = .98), entrada e teto. Nada aqui usa o sorteio da loja.
export const LOJA = [
  ["caixa-registradora", 2.1, .98, -5.52, -1.95], ["calculadora", 1.83, .981, -5.4, .25, { deita: -Math.PI / 2 }], ["fita", 1.8, .98, -5.7, .5], ["telefone", 1.1, .98, -5.68, VIRA - .3],
  ["extintor", 1.72, 0, -.2, VIRA], ["porta-guarda-chuva", .76, 0, -.18], ["camera-teto", 1.35, 2.193, -6.4],
  ["relogio-parede", 2.363, 1.86, -5.62, -Math.PI / 2], ["alcool", 1.0, .982, -5.33, .4], ["rosas", 1.42, .982, -5.71, .3, { escala: .55 }],
  ["ventilador", 1.53, .625, -7.66, .5], ["escada-dobravel", 1.52, 0, -9.35, .2], ["caixa-aberta", 2.3, 0, -8.0, -.3], // no depósito atrás do balcão
];
// Oficina do Tanaka-san: balcão (.98), bancada do fundo (.88), painel de ferramentas, banco de espera e vitrine.
const PAINEL = -4.26;
export const OFICINA = [
  ["caixa-registradora", 1.5, .98, -2.28, -1.95, { cor: 0xf0dcb4 }], ["campainha", -.55, .98, -2.12], ["telefone-disco", -.3, .98, -2.38, VIRA - .3], ["luminaria", 1.08, .98, -2.36, -1.1], ["microscopio", .8, .98, -2.32, VIRA + .3],
  ["radio", 1.5, .88, -4.12, -.15], ["morsa", .06, .88, -4.08], ["caixa-ferramentas", .43, .88, -4.1], ["multimetro", 1.27, .88, -4.1, -.2],
  ...[0, 1, 2, 3, 4, 5].map(i => ["chave-fenda", -.45 + i * .105, 1.84, PAINEL, 0, { deita: Math.PI / 2, escala: 1 - i * .07, cor: [0xffffff, 0xff9d8a, 0x9fc4ff][i % 3] }]),
  ...[0, 1, 2, 3].map(i => [i % 2 ? "alicate-bico" : "alicate", .32 + i * .13, 1.62, PAINEL + .012]), ["furadeira", .95, 1.56, PAINEL + .05],
  ["banco-espera", -1.56, 0, -1.05, Math.PI / 2, { cor: 0xa5806c }], ["planta", .08, .75, -.2],
];

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), cache = new Map();
// Cada arquivo é baixado uma vez só; ir e voltar de casa reaproveita. Sem o arquivo, o objeto apenas não aparece.
export function abrir(nome) {
  if (!cache.has(nome)) cache.set(nome, loader.loadAsync(new URL(`./modelos/casa/${nome}.glb`, import.meta.url).href).then(g => g.scene, () => { cache.delete(nome); return null; }));
  return cache.get(nome);
}

// Põe os objetos de uma lista na cena conforme chegam e avisa quando todos estão no lugar.
export function porObjetos(cena, pronto = () => {}, lugares = CASA, aoPor = null) {
  return Promise.all(lugares.map(async ([nome, x, y, z, giro = 0, { espelho, deita = 0, tomba = 0, cor, pinta, escala = 1 } = {}], i) => {
    const modelo = await abrir(nome); if (!modelo) return;
    const o = new THREE.Group(); o.add(modelo.clone()); o.position.set(x, y, z); o.rotation.set(deita, giro, tomba, "YXZ"); o.scale.set(espelho ? -escala : escala, escala, escala);
    o.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; m.userData.glb = true; if (cor) { m.material = m.material.clone(); m.material.color.set(cor); } if (pinta) { m.material = m.material.clone(); Object.assign(m.material, { map: null, metalnessMap: null, roughnessMap: null, metalness: 0, roughness: .28 }); m.material.color.set(pinta); } } }); // glb: o material é compartilhado, não descartar ao sair
    cena.add(o); aoPor?.(o, `${nome}${i}-`);
  })).then(pronto);
}
