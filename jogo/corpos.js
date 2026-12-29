// O povo do jogo: os tipos de pessoa, o sorteio das cores e o shader que dobra as juntas. O corpo e a roupa são montados em figurino.js; quem manda no movimento é gente.js.
//
// Cada tipo é uma malha só, repetida (InstancedMesh), em três versões: de perto (dedos, tecidos com relevo e contorno), a meia distância e de longe.
// As cores mudam de pessoa para pessoa sem malha nova: cada vértice diz de que é feito (tom, em formas.js) e a pessoa traz a cor da roupa, da calça,
// do cabelo e da pele, mais uma estampa (ESTAMPAS), desenhada no shader.
import * as THREE from "three";
import { corpoDe, C, ESCALA } from "./figurino.js";
import { vestirTecido, TINTA_DO_TRACO, TRACO } from "./tecidos.js";
export { corpoDe };

const _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3();
export const matriz = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, "YXZ")), _s.set(sx, sy, sz));

// ---------- tipos ----------
export const PELE = [0xe3b190, 0xd8a27e, 0xf0c5a6, 0xeab996, 0xc98f68, 0x9a6544], CABELOS = [0x17110d, 0x120f0d, 0x241710, 0x2a1d14, 0x3a2616, 0x5a3a22, 0x8a5a34];
export const ESTAMPAS = { lisa: 0, listras: 1, xadrez: 2, riscas: 3, recorte: 4, desenho: 5, bolinhas: 6, faixa: 7 };
const VIVAS = [0x2f3b52, 0xd9d2c4, 0xa8473a, 0x5d7a5a, 0xe8e6e0, 0xd8a03c, 0x6d5a86, 0x8fb0c8, 0x25262b, 0x94502f, 0xc98a9a, 0x3f7f86, 0x7d8f3e], SOBRIAS = [0x20242c, 0x2c3a52, 0x47506a, 0x5b4a3a, 0x8a7a62, 0x6b6f76], CLARAS = [0xf2f0ea, 0xe8e6e0, 0xf0dfd2, 0xcfdcea, 0xe9d9e2];
const JEANS = [0x3b4a63, 0x2b3448, 0x5f7896, 0x23262e], CALCAS = [0x3b4a63, 0x23262e, 0x8a7a5f, 0x4a5a78, 0x4a4438, 0xc9bda4, 0x5d6a4a], GRISALHOS = [0xd8d5ce, 0xb9b4aa, 0x8f8b84];
const E = ESTAMPAS;
// op: o que o corpo tem (veja corpoDe, em figurino.js). cores, calcas, cabelos, estampas: sorteados por pessoa. peso: quantos há de cada; passo: velocidade em relação à do caminho.
// como: de quem empresta as falas (papo.js)
export const TIPOS = {
  jovem: { op: { veste: "moletom", penteado: "ondulado", mochila: 0x2b3038 }, cores: VIVAS, calcas: JEANS, estampas: [0, 0, E.desenho, E.recorte], peso: 3 },
  moca: { op: { veste: "camisa", saia: true, penteado: "longo", bolsa: 0x8a5a3a }, cores: VIVAS, calcas: [0x1d2028, 0x5b4a3a, 0xa8876a, 0x2f3b52], estampas: [0, E.listras, E.bolinhas], peso: 3 },
  comum: { op: { veste: "jaqueta", penteado: "curto" }, cores: VIVAS, calcas: CALCAS, estampas: [0], peso: 3 },
  terno: { op: { veste: "terno", penteado: "risca", pasta: 0x3a2a20, oculos: true, sapato: 0x1a1512 }, cores: SOBRIAS, calcas: null, estampas: [0, 0, E.riscas], peso: 2, passo: 1.15 },
  mascara: { op: { veste: "camiseta", manga: "longa", penteado: "chanel", mascara: true, bolsa: 0xe0d8c8 }, cores: VIVAS, calcas: CALCAS, estampas: [E.listras, 0, E.recorte], peso: 2 },
  bone: { op: { veste: "camiseta", penteado: "raspado", bone: 0xa8382b, mochila: 0x5d6a4a }, cores: VIVAS, calcas: JEANS, estampas: [E.desenho, E.faixa, 0], peso: 2 },
  estudante: { op: { veste: "colegial", saia: true, penteado: "rabo", gravata: 0xb83a3a, mochila: 0x3a2a20, meia: 0x1b2030, sapato: 0x3a2018 }, cores: [0x2b3550, 0x2b3550, 0x4a3a34], calcas: [0x2b3550, 0x55627a], cabelos: CABELOS.slice(0, 4), estampas: [0], peso: 1 },
  aluno: { op: { veste: "farda", penteado: "curto", pasta: 0x2a2320, sapato: 0x1a1512 }, cores: [0x1c1e26], calcas: null, cabelos: CABELOS.slice(0, 4), estampas: [0], peso: 1, como: "estudante" },
  fotografo: { op: { veste: "colete", penteado: "raspado", camera: true, chapeu: 0xb9a57c, barba: true }, cores: [0x5d7a5a, 0x8a7a62, 0x47506a], calcas: [0x4a4438, 0x8a7a5f], estampas: [0], peso: 1, passo: .8 },
  senhora: { op: { veste: "cardigan", saia: true, penteado: "coque", idoso: true, oculos: true, bolsa: 0x6d2430 }, cores: [0x8a6a8a, 0xa8876a, 0x6a7f8a, 0x9a5a5a], calcas: [0x4a3f4a, 0x3a3f4a, 0x6a5a4a], cabelos: GRISALHOS, estampas: [0], peso: 1, passo: .7 },
  senhor: { op: { veste: "camisa", penteado: "calvo", idoso: true, chapeu: 0x5b4a3a, bigode: true }, cores: [...SOBRIAS, 0xcfdcea], calcas: [0x5b5346, 0x3a3a34], cabelos: GRISALHOS, estampas: [0, E.xadrez, E.riscas], peso: 1, passo: .7 },
  crianca: { op: { veste: "camiseta", penteado: "raspado", bone: 0xf0c83a, mochila: 0xb8342a, shorts: true }, cores: VIVAS, calcas: JEANS, estampas: [E.listras, E.desenho], peso: 0, alt: .68 }, // só acompanhada
  menina: { op: { veste: "vestido", saia: true, penteado: "chiquinhas" }, cores: [0xd8a03c, 0xc98a9a, 0x8fb0c8, 0xa8473a], calcas: null, estampas: [0, E.bolinhas], peso: 0, alt: .66, como: "crianca" },
  acolchoado: { op: { veste: "acolchoado", penteado: "raspado", gorro: true }, cores: VIVAS, calcas: CALCAS, estampas: [0], peso: 2, como: "jovem" },
  vestido: { op: { veste: "vestido", saia: true, penteado: "coque", bolsa: 0xd9c7a0 }, cores: [0xa8473a, 0x2f3b52, 0xe8e6e0, 0x5d7a5a, 0xc98a9a, 0xd8a03c], calcas: null, estampas: [E.bolinhas, 0, E.listras], peso: 2, como: "moca" },
  casaco: { op: { veste: "casaco", penteado: "chanel", bolsa: 0x3a2a20, sapato: 0x1a1512, meia: 0x23262e }, cores: [0xb08a5c, 0x6b6f76, 0x20242c, 0x7a2f3a, 0xd9d2c4], calcas: [0x23262e, 0x3a3f4a], estampas: [0], peso: 2, como: "moca" },
  fones: { op: { veste: "moletom", penteado: "chanel", curtoAtras: true, fones: 0xe8e6e0 }, cores: VIVAS, calcas: CALCAS, estampas: [E.recorte, 0, E.faixa], peso: 2, como: "jovem" },
  corrida: { op: { veste: "camiseta", penteado: "rabo", shorts: true, faixa: true }, cores: [0xd8403a, 0x2f9a8a, 0xe8e6e0, 0xf0c83a], calcas: [0x1d2028, 0x2f3b52], estampas: [E.faixa, E.recorte], peso: 1, passo: 1.75 },
  turista: { op: { veste: "camiseta", penteado: "ondulado", balde: 0xd9c7a0, camera: true, escuros: true, shorts: true }, cores: [0x2f7f8a, 0xc9573f, 0x3f6fa8, 0xe0a83a], calcas: [0xc9bda4, 0x8a7a5f], estampas: [E.bolinhas, E.listras, E.xadrez], peles: PELE, cabelos: CABELOS, peso: 1, passo: .8 },
  executiva: { op: { veste: "terno", penteado: "rabo", pasta: 0x5a2f2a, sapato: 0x1a1512, blusa: true }, cores: [0x20242c, 0x6b6f76, 0xb9a98c, 0x7a2f3a], calcas: null, estampas: [0], peso: 1, passo: 1.1, como: "terno" },
  barba: { op: { veste: "camisa", penteado: "topete", barba: true, bigode: true }, cores: VIVAS, calcas: JEANS, estampas: [E.xadrez, E.xadrez, E.riscas, 0], peso: 2, como: "comum" },
  // Os três clientes de retrato que serviram de molde para todo mundo (pedidos.js). Não entram no sorteio
  aoi: { op: { quimono: true, penteado: "coque", flor: true, leque: true, sorriso: true, boca: "aberta" }, cores: [0x2f5d8c], acento: 0xf2ecdc, calcas: null, cabelos: [0x231714], peles: [0xe6b28e], estampas: [E.bolinhas], peso: 0, passo: .85, como: "quimono" },
  kenta: { op: { veste: "moletom", penteado: "ondulado", mochila: 0x3f7f78, fonesNoPescoco: 0xd2453f, sapato: 0xd2453f, tenis: true, sorriso: true, sardas: true }, cores: [0xe8a92e], calcas: [0x33466b], cabelos: [0x3b2418], peles: [0xe6b28e], estampas: [0], peso: 0, como: "jovem" },
  okada: { op: { veste: "camisa", manga: "longa", penteado: "calvo", idoso: true, chapeu: 0x6b4a33, pena: true, bigode: true, cavanhaque: true, oculos: true, suspensorio: 0xa33b35, borboleta: 0xa33b35, bengala: 0x7a4a2a, sapato: 0x5a3622 }, cores: [0xdbe5ee], acento: 0x7d95b8, calcas: [0x4a4640], cabelos: [0xe3dfd6], peles: [0xe6b28e], estampas: [E.xadrez], peso: 0, passo: .7, como: "senhor" },
  // O Victor, de quem é a ideia do jogo. Não entra no sorteio: aparece num lugar por dia (visitaDe, em papo.js)
  victor: { op: { veste: "jaqueta", fora: 0xb5793a, gola: 0x1b1a1c, penteado: "topete", barba: "rala", bigode: true, camera: "a1", sapato: 0x4a3020 }, cores: [0xb3261f], acento: 0x17151a, calcas: [0x1f2633], cabelos: [0x3b2718], peles: [0xe6b38f], estampas: [E.xadrez], peso: 0, como: "fotografo", largo: 1.07, com: "tuanny" },
  // A Tuanny, que viaja com ele: espera na porta das lojas de câmera e sai nas fotos de todo lugar. com: quem vem junto
  tuanny: { op: { veste: "camiseta", manga: "longa", trico: true, penteado: "cachos", oculos: 0x6b3218, sorriso: true, brincos: true, bolsa: 0x6a1a2a, bolsaLado: -1, sapato: 0x1f1a1a }, cores: [0x1d1b20], calcas: [0x2b3448], cabelos: [0x3a2016], peles: [0xecba98], estampas: [0], peso: 0, como: "moca", largo: 1.04 },
  q0: { op: { quimono: true, penteado: "coque" }, quimono: true, peso: 0, passo: .85, como: "quimono", estampas: [0, E.bolinhas, E.bolinhas] },
  q1: { op: { quimono: true, penteado: "curto" }, quimono: true, peso: 0, passo: .85, como: "quimono", estampas: [0, E.riscas] },
};
export const QUIMONOS = [{ camisa: 0xc23b5a, faixa: 0xf0d38a, cabelo: 0x120f0d }, { camisa: 0x2f5d8c, faixa: 0xf2f0e6, cabelo: 0x120f0d }, { camisa: 0x6b4c9a, faixa: 0xe9b44c, cabelo: 0x1a1210 }, { camisa: 0xe8dcc8, faixa: 0xb83a3a, cabelo: 0x120f0d }, { camisa: 0x2d5a47, faixa: 0xe8a0b0, cabelo: 0x0f0d0c }];
// As cores de uma pessoa: r() é o sorteio
export function vestir(tipo, r) {
  const T = TIPOS[tipo], um = (l) => l[r() * l.length | 0], q = T.quimono && um(QUIMONOS), cor = q ? q.camisa : um(T.cores), est = um(T.estampas), claro = new THREE.Color(cor).getHSL({}).l > .45;
  return { cor, calca: T.calcas ? um(T.calcas) : cor, cabelo: um(T.cabelos || (r() < .75 ? CABELOS.slice(0, 4) : CABELOS)), pele: um(T.peles || (r() < .92 ? PELE.slice(0, 4) : PELE)), estampa: est, acento: T.acento ?? (q ? q.faixa : claro ? um([0x2f3b52, 0xa8473a, 0x5d7a5a, 0x25262b]) : um(CLARAS)), largo: (T.largo || 1) * (.94 + r() * .15) };
}

// ---------- shader ----------
// marca (gravada em figurino.js): que junta dobra o vértice (PARTE), de quem é a cor (tom), qual tecido e se leva contorno
// ia: passada (seno e cosseno, já com a força), pescoço (lado, cima); ib: ombro direito e esquerdo, cotovelo direito e esquerdo
// ic: cintura; a mão direita (0 solta, 1 segura o celular ou a câmera, 2 faz o "paz", 3 aberta); braço direito aberto
// na escada (degraus.js), ic.w: quanto a pessoa está nela, de 0 a 1; ie: quadril e joelho da perna direita e da esquerda (no quimono: o pé, frente e altura)
// itom: roupa, calça, cabelo e pele, cada cor num número só; iest: estampa e a segunda cor
// Braço e perna são peças inteiras, sem emenda: a força da dobra vem da altura do vértice, e cresce devagar em volta da junta.
export const PERNA_RETA = { quad: C.quad, joelho: C.quad * .52, tornozelo: .075, escala: ESCALA };
const m = (v) => (v * ESCALA).toFixed(4), JOELHO = C.quad * .52, COTOVELO = .999;
// Cada metro andado gira a passada tantos radianos: é o que mantém o pé parado no chão enquanto o corpo passa. No quimono o passo é curto (passinho: metros à frente e atrás)
const PASSINHO = .18; export const PASSADA = { solta: 4.4, quimono: 1.1 / PASSINHO };
const JUNTAS_DEF = `#define PASSINHO ${PASSINHO}
attribute vec4 marca; attribute vec4 ia; attribute vec4 ib; attribute vec4 ic; attribute vec4 ie;
vec3 girX(vec3 p, vec3 o, float a) { float s = sin(a), c = cos(a); p -= o; return o + vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z); }
vec3 girY(vec3 p, vec3 o, float a) { float s = sin(a), c = cos(a); p -= o; return o + vec3(c * p.x + s * p.z, p.y, c * p.z - s * p.x); }
vec3 girZ(vec3 p, vec3 o, float a) { float s = sin(a), c = cos(a); p -= o; return o + vec3(c * p.x - s * p.y, s * p.x + c * p.y, p.z); }
vec3 juntar(vec3 g) { float q = floor(marca.x + .5), y = g.y, cintura = smoothstep(${m(.55)}, ${m(.9)}, y); bool braco = q > 4.5 && q < 6.5 || q > 9.5 && q < 11.5 || q > 12.5 && q < 14.5;
  if (q > .5 && q < 2.5) { float k = q < 1.5 ? 1. : -1.; vec2 e = k > 0. ? ie.xy : ie.zw; g = girX(g, vec3(0., ${m(.075)}, 0.), -.9 * (e.x + e.y) * ic.w * smoothstep(${m(.1)}, ${m(.05)}, y));
    g = girX(g, vec3(0., ${m(JOELHO)}, 0.), mix(.85 * max(0., -k * ia.y), e.y, ic.w) * smoothstep(${m(JOELHO + .055)}, ${m(JOELHO - .055)}, y)); return girX(g, vec3(0., ${m(C.quad)}, 0.), mix(.42 * k * ia.x, e.x, ic.w) * smoothstep(${m(C.quad + .05)}, ${m(C.quad - .1)}, y)); }
  if (q > 14.5 && q < 16.5) { float k = q < 15.5 ? 1. : -1., sobe = max(0., -k * ia.y) * (1. - ic.w); vec2 e = k > 0. ? ie.xy : ie.zw; g = girX(g, vec3(0., .02, -.05), .35 * sobe); return g + mix(vec3(0., .035 * sobe, -k * PASSINHO * ia.x), vec3(0., e.y, e.x), ic.w); }
  if (q > 16.5) { float h = clamp(1. - y / ${m(C.quad)}, 0., 1.); float s = clamp(g.x / ${m(.09)}, -1., 1.); vec2 e = mix(ie.xy, ie.zw, s * .5 + .5);
    g.yz += mix(vec2(0., .72 * PASSINHO * ia.x * s), vec2(e.y * (e.y > 0. ? .6 : 1.), .72 * e.x), ic.w) * h * sqrt(h); }
  // saia e casaco comprido acompanham as coxas na escada
  if (q < .5 && ic.w > 0.) { float a = mix(ie.x, ie.z, smoothstep(${m(-.08)}, ${m(.08)}, g.x)), frente = smoothstep(${m(-.12)}, ${m(.02)}, a < 0. ? g.z : -g.z); g = girX(g, vec3(0., ${m(C.quad)}, 0.), a * mix(.15, 1., frente) * ic.w * smoothstep(${m(C.quad + .05)}, ${m(C.quad - .1)}, y)); }
  if (braco) { float k = q > 5.5 && q < 6.5 ? -1. : 1., sobe = k > 0. ? ib.x : ib.y, dobra = k > 0. ? ib.z : ib.w, preso = max(smoothstep(${m(.07)}, ${m(.14)}, abs(g.x)), smoothstep(${m(C.omb.y - .03)}, ${m(C.omb.y - .09)}, y)); vec3 ombro = vec3(-k * ${m(C.omb.x)}, ${m(C.omb.y)}, 0.);
    g = girX(g, vec3(-k * ${m(.237)}, ${m(COTOVELO)}, ${m(-.009)}), (-dobra - .3 * max(0., k * ia.x)) * smoothstep(${m(COTOVELO + .055)}, ${m(COTOVELO - .055)}, y));
    g = girX(g, ombro, (-sobe - .34 * k * ia.x * max(0., 1. - sobe)) * preso); if (k > 0.) g = girZ(g, ombro, -ic.z * preso); cintura = 1.; }
  else if (q > 8.5 && q < 9.5) { vec3 nuca = vec3(0., ${m(1.29)}, -.01); g = girX(g, nuca, ia.w); g = girY(g, nuca, ia.z); }
  return girX(g, vec3(0., ${m(C.quad + .06)}, 0.), ic.x * cintura); }
bool guardado() { float q = floor(marca.x + .5), h = floor(ic.y + .5); return q > 9.5 && (q < 10.5 ? h != 1. : q < 11.5 ? h != 2. : q < 12.5 ? h == 1. : q < 13.5 ? h > .5 : q < 14.5 && h != 3.); }`;
const JUNTAS = `transformed = guardado() ? vec3(-.2, 1.2, 0.) : juntar(position);`;
const TOM_DEF = `attribute vec4 itom; attribute vec2 iest; varying vec3 vCorpo; varying vec3 vAcento; varying float vEst; varying vec2 vPeca;
vec3 abreCor(float v) { return pow(vec3(floor(v / 65536.), mod(floor(v / 256.), 256.), mod(v, 256.)) / 255., vec3(2.2)); }`;
const PINTA = `{ float q = floor(marca.y + .5); vAcento = abreCor(iest.y); vCorpo = position; vPeca = uv; vEst = q > .5 && q < 1.5 ? iest.x : 0.;
  if (q > .5) vColor.rgb *= q < 1.5 ? abreCor(itom.x) : q < 2.5 ? abreCor(itom.y) : q < 3.5 ? abreCor(itom.z) : q < 4.5 ? abreCor(itom.w) : vAcento;
  if (q > .5 && q < 1.5) vAcento *= color.r; }`;
// O desenho segue a peça (uv, em decímetros), e não o corpo; só o que tem lugar certo no peito usa a altura. f: quanto há da segunda cor. De longe as listras viram a média, para não cintilar
const ESTAMPAR = `if (vEst > .5) { float e = floor(vEst + .5), u = vPeca.x, v = vPeca.y, y = vCorpo.y, f = 0.;
  if (e < 1.5) f = listra(y * 15., .42); else if (e < 2.5) { diffuseColor.rgb = mix(diffuseColor.rgb, vAcento, .6 * max(listra(v, .34), listra(u, .34)) + .3 * listra(v, .34) * listra(u, .34)); diffuseColor.rgb = mix(diffuseColor.rgb, vAcento * vec3(1.7, .35, .3), .7 * max(listra(v + .5, .06), listra(u + .5, .06))); }
  else if (e < 3.5) f = .55 * listra(u * 3., .14); else if (e < 4.5) f = degrau(y - 1.15);
  else if (e < 5.5) f = vCorpo.z > 0. ? degrau(.055 - length(vec2(vCorpo.x, (y - 1.14) * 1.15))) * (1. - .85 * degrau(.03 - length(vec2(vCorpo.x - .012, y - 1.145)))) : 0.;
  else if (e < 6.5) { vec2 g = vec2(u + .5 * floor(v * 2.), v * 2.); g = (fract(g) - .5) * vec2(1., .5); float a = fwidth(v) + 1e-4; f = mix(1. - smoothstep(.115 - a, .115 + a, length(g)), .083, clamp(a * 4. - .4, 0., 1.)); } else f = degrau(.045 - abs(y - 1.1));
  diffuseColor.rgb = mix(diffuseColor.rgb, vAcento, f); }`;
const ESTAMPAR_DEF = `varying vec3 vCorpo; varying vec3 vAcento; varying float vEst; varying vec2 vPeca;
float listra(float u, float w) { float a = fwidth(u) + 1e-4, d = abs(fract(u) - .5); return mix(1. - smoothstep(w * .5 - a, w * .5 + a, d), w, clamp(a * 2. - .4, 0., 1.)); }
float degrau(float d) { float a = fwidth(d) + 1e-5; return smoothstep(-a, a, d); }`;
const troca = (s, qual, de, por) => { s[qual] = s[qual].replace(de, `${de}\n${por}`); };
function articular(mt, chave, extra = null, juntas = JUNTAS) {
  mt.onBeforeCompile = (s) => { troca(s, "vertexShader", "#include <common>", JUNTAS_DEF); troca(s, "vertexShader", "#include <begin_vertex>", juntas); extra?.(s); };
  mt.customProgramCacheKey = () => `corpo-${chave}`; return mt;
}
const vestido = (nivel) => articular(new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .9 }), nivel, (s) => {
  troca(s, "vertexShader", "#include <common>", TOM_DEF); troca(s, "vertexShader", "#include <color_vertex>", PINTA); troca(s, "fragmentShader", "#include <common>", ESTAMPAR_DEF);
  if (nivel < 2) vestirTecido(s, nivel === 0); troca(s, "fragmentShader", "#include <color_fragment>", ESTAMPAR);
});
// O contorno: a mesma malha, inchada e do avesso. Engrossa um pouco com a distância, para não sumir antes da pessoa trocar de versão
const traco = articular(new THREE.MeshBasicMaterial({ color: TINTA_DO_TRACO, side: THREE.BackSide }), "traco", null, `transformed = guardado() ? vec3(-.2, 1.2, 0.) : juntar(position + normal * marca.w * ${TRACO} * clamp(length((modelViewMatrix * instanceMatrix * vec4(position, 1.)).xyz) * .6 / projectionMatrix[1][1], 1., 2.));`);
const daSombra = articular(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), "sombra"), panos = [0, 1, 2].map(vestido);
const DA_PESSOA = [["ia", 4], ["ib", 4], ["ic", 4], ["ie", 4], ["itom", 4], ["iest", 2]];
// n lugares para o corpo op, na versão nivel. A de perto traz o contorno junto (o.traco), que usa os mesmos lugares e as mesmas poses
export const lote = (op, nivel, n) => {
  const geo = corpoDe(op, nivel), o = new THREE.InstancedMesh(geo, panos[nivel], n); for (const [k, t] of DA_PESSOA) { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * t), t); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(k, a); }
  o.customDepthMaterial = daSombra; o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.userData.pessoas = true;
  if (nivel === 0) { const c = o.traco = new THREE.InstancedMesh(geo, traco, 0); c.instanceMatrix = o.instanceMatrix; c.count = n; c.frustumCulled = false; c.userData.pessoas = true; o.add(c); } return o;
};
export const mudou = (o) => { o.instanceMatrix.needsUpdate = true; if (o.traco) o.traco.count = o.count; for (const [k] of DA_PESSOA) o.geometry.attributes[k].needsUpdate = true; };
// as cores da pessoa p (vestir) no lugar i do lote
export const colorir = (a, i, p) => { a.itom.setXYZW(i, p.cor, p.calca, p.cabelo, p.pele); a.iest.setXY(i, p.estampa, p.acento); };

// Uma pessoa imóvel como malha comum, com a cor de cada face no vértice: para quem fica atrás de um vidro, com a luz assada (assado.js).
// p: as cores (como em vestir); braco, dobra: ombros e cotovelos; cabeca: quanto ela baixa
export function estatua(op, p, { braco = 0, dobra = .08, cabeca = 0, nivel = 1 } = {}) {
  const de = corpoDe(op, nivel), P = de.attributes.position, K = de.attributes.color, M = de.attributes.marca, cores = [null, p.cor, p.calca, p.cabelo, p.pele, p.acento ?? 0xe8e6e0].map((v) => new THREE.Color(v ?? 0xffffff)), v = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0), S = THREE.MathUtils.smoothstep, e = (n) => n * ESCALA;
  const gira = (o, a) => { v.sub(o).applyAxisAngle(X, a).add(o); }, cot = new THREE.Vector3(0, e(COTOVELO), e(-.009)), omb = new THREE.Vector3(0, e(C.omb.y), 0), nuca = new THREE.Vector3(0, e(1.29), -.01), some = [10, 11, 14];
  for (let i = 0; i < P.count; i++) {
    const q = M.getX(i), c = cores[M.getY(i)]; v.fromBufferAttribute(P, i); const y = v.y;
    if (q === 5 || q === 6 || q === 13) { const preso = Math.max(S(Math.abs(v.x), e(.07), e(.14)), 1 - S(y, e(C.omb.y - .09), e(C.omb.y - .03))); gira(cot, -dobra * (1 - S(y, e(COTOVELO - .055), e(COTOVELO + .055)))); gira(omb, -braco * preso); } else if (q === 9) gira(nuca, cabeca);
    P.setXYZ(i, v.x, v.y, v.z); K.setXYZ(i, K.getX(i) * c.r, K.getY(i) * c.g, K.getZ(i) * c.b);
  }
  const l = []; for (let i = 0; i < de.index.count; i += 3) if (!some.includes(M.getX(de.index.getX(i)))) l.push(de.index.getX(i), de.index.getX(i + 1), de.index.getX(i + 2));
  de.setIndex(l); const g = de.toNonIndexed(); g.computeVertexNormals(); for (const k of ["marca", "uv"]) g.deleteAttribute(k); return g;
}
