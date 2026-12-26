// A luz gravada da loja do Mori-san: uma caixa de pontos no espaço, feita por ferramentas/loja/gravar.py e lida como textura 3D.
//
// Guarda o que vem dos tubos do teto e dos armários e tudo o que rebate nas paredes e na mercadoria, em cor e com direção.
// Como se lê pelo lugar do ponto e não pela peça, vale para câmera que muda de prateleira, para o Mori-san e para os fregueses.
// Só metade da luz direta do teto fica de fora: é a das três lâmpadas ao vivo, que fazem a sombra nítida (jogo.js).
// REGRA: mudou de lugar, tirou ou pôs armário, balcão, bancada ou lâmpada, rode ferramentas/loja/gravar.sh. O estoque pode mudar à vontade.
import * as THREE from "three";

export const CAIXA = [[-2.4, 0, -7], [2.4, 2.3, 0]]; // cantos, em metros (os mesmos de gravar.py)
// O acerto de tom, sem gravar de novo. O limite é o da casa de Asakusa aprovada em 26/12 (TOM, em luz-gravada.js).
//  vivas: a força das três lâmpadas ao vivo; reflexo: quanto a loja se reflete nas peças; de: o ponto de onde esse reflexo é visto
//  forca: quanto a luz gravada ilumina; cor: 0 cinza, 1 a cor calculada; contraste: abaixo de 1 aproxima claro e escuro do meio; tinta: a cor dos tubos
export const TOM = { forca: 1.25, cor: .5, contraste: .72, meio: 1.4, tinta: [.96, 1, 1.05], vivas: 2.6, reflexo: 1, de: [.7, 1.6, -3.1] };

const base = new URL("./luz/", import.meta.url).href;
async function abrir() {
  const [info, im] = await Promise.all([fetch(`${base}loja.json`).then(r => r.json()), fetch(`${base}loja.webp`).then(r => r.blob()).then(b => createImageBitmap(b, { colorSpaceConversion: "none", premultiplyAlpha: "none" }))]);
  const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height).data, [X, Y, Z] = info.dim;
  const faz = (lado) => { const a = new Uint8Array(X * Y * Z * 4); for (let y = 0; y < Y; y++) for (let z = 0; z < Z; z++) for (let x = 0; x < X; x++) { const o = ((y * Z + z) * c.width + x + lado * X) * 4, i = ((z * Y + y) * X + x) * 4; for (let k = 0; k < 3; k++) a[i + k] = d[o + k]; }
    const t = new THREE.Data3DTexture(a, X, Y, Z); t.format = THREE.RGBAFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 4; t.needsUpdate = true; return t; };
  return { info, cor: faz(0), dir: faz(1) };
}

const CABECA = `
uniform highp sampler3D ljC, ljD; uniform vec3 ljA, ljB, ljN, ljTinta; uniform vec4 ljTom; uniform float ljTeto, ljLiga;
vec3 ljLe(vec3 p, vec3 n){ vec3 u = (clamp((p - ljA) / (ljB - ljA), 0., 1.) * (ljN - 1.) + .5) / ljN, r = texture(ljC, u).rgb, v = (texture(ljD, u).rgb - .5) * 4.;
  r = r * r * ljTeto * max(.08, 1. + dot(v, n)); float l = dot(r, vec3(.2126, .7152, .0722)); r = mix(vec3(l), r, ljTom.y); return r * pow(max(l, 1e-4) / ljTom.w, ljTom.z - 1.) * ljTom.x * ljTinta; }
`, MEIO = `
#if defined( RE_IndirectDiffuse ) && defined( RE_IndirectSpecular ) && defined( USE_ENVMAP )
if (ljLiga > 0.) { vec3 p = (vec4(-vViewPosition, 0.) * viewMatrix).xyz + cameraPosition, n = normalize((vec4(normal, 0.) * viewMatrix).xyz), nf = normalize((vec4(nonPerturbedNormal, 0.) * viewMatrix).xyz);
  float w = ljLiga * clamp(1. - (p.z - ljB.z) / .3, 0., 1.) * clamp(1. + (p.z - ljA.z) / .3, 0., 1.); // some para fora da porta e no depósito
  vec3 E = ljLe(p + nf * .055, n); iblIrradiance = mix(iblIrradiance, E, w); irradiance *= 1. - w;
  radiance *= mix(1., clamp(dot(E, vec3(.333)) / 1.6, .12, 1.25), w); } // canto escuro reflete menos
#endif
`;

export function criarLuzDaLoja(cena) {
  const vazio = () => { const t = new THREE.Data3DTexture(new Uint8Array(4), 1, 1, 1); t.needsUpdate = true; return t; }, v3 = (a) => new THREE.Vector3(...a);
  const u = { ljC: { value: vazio() }, ljD: { value: vazio() }, ljA: { value: v3(CAIXA[0]) }, ljB: { value: v3(CAIXA[1]) }, ljN: { value: v3([1, 1, 1]) }, ljTeto: { value: 1 }, ljLiga: { value: 0 }, ljTom: { value: new THREE.Vector4(TOM.forca, TOM.cor, TOM.contraste, TOM.meio) }, ljTinta: { value: v3(TOM.tinta) }, };
  const feitos = new WeakSet(); let pronta = false, nova = true;
  function vestir(m) {
    if (!m?.isMeshStandardMaterial || feitos.has(m)) return; feitos.add(m); const antes = m.onBeforeCompile, chave = m.customProgramCacheKey();
    m.onBeforeCompile = (s, r) => { antes?.call(m, s, r); Object.assign(s.uniforms, u); s.fragmentShader = s.fragmentShader.replace("void main() {", CABECA + "void main() {").replace("#include <lights_fragment_maps>", "#include <lights_fragment_maps>\n" + MEIO); };
    m.customProgramCacheKey = () => "loja|" + chave; m.needsUpdate = true;
  }
  // Há material que é o mesmo em todos os lugares (gente, balcões): a luz daqui só fica acesa enquanto a cena da loja é desenhada.
  const vestirTudo = () => { nova = false; cena.traverse(o => { if (o.isMesh) for (const m of [o.material].flat()) vestir(m); }); };
  cena.onBeforeRender = () => { u.ljLiga.value = pronta ? 1 : 0; if (nova) vestirTudo(); };
  cena.onAfterRender = () => { u.ljLiga.value = 0; };
  const pronto = abrir().then(({ info, cor, dir }) => { u.ljC.value = cor; u.ljD.value = dir; u.ljN.value.set(...info.dim); u.ljTeto.value = info.teto; pronta = true; return true; }).catch(e => { console.warn("Sem a luz gravada da loja:", e); return false; });
  // A própria loja, já com a luz, vira o reflexo das lentes, do vidro e do metal: os tubos aparecem compridos, como são. Uma vez só, com tudo no lugar.
  function refletir(renderer, pmrem) { const alvo = pmrem.fromScene(cena, 0, .04, 20, { position: new THREE.Vector3(...TOM.de) }); cena.environment = alvo.texture; cena.environmentIntensity = TOM.reflexo; }
  return { pronto, uniformes: u, vestirTudo, refletir, conferir() { nova = true; } }; // conferir: chegou peça nova na loja
}
