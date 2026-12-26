// A luz gravada do Sensō-ji: três caixas de pontos no espaço, feitas por ferramentas/templo/gravar.py e lidas como textura 3D.
//
//   pátio    quanto do céu cada canto enxerga: embaixo dos beirais e junto às paredes o céu ilumina menos. O sol segue ao vivo
//   salão e portão    a luz de dentro, em cor e com direção, já rebatida nas colunas vermelhas; uma de dia, outra de noite
//
// Vale para tudo o que é MeshStandardMaterial, gente e pombos inclusive, porque se lê pelo lugar do ponto e não pela peça.
// REGRA: mudou de lugar, tirou ou pôs parede, telhado, coluna ou balcão, grave de novo (ferramentas/templo/LEIAME.md).
import * as THREE from "three";

// [canto de baixo, canto de cima, distância entre pontos], em metros
export const CAIXAS = { patio: [[-144, .3, -113], [86.9, 12.2, 157.8], .95], salao: [[-18.24, 3.2, -35.8], [18.24, 10.8, -16.42], .38], portao: [[-15.96, .2, 45.4], [15.96, 7.8, 63.64], .38] };
const base = new URL("./luz/", import.meta.url).href;
async function volume(nome, info) {
  const im = await createImageBitmap(await (await fetch(`${base}templo-${nome}.webp`)).blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" }), c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height).data, [X, Y, Z] = info.dim, faz = (lado) => { const a = new Uint8Array(X * Y * Z * 4); for (let y = 0; y < Y; y++) for (let z = 0; z < Z; z++) for (let x = 0; x < X; x++) { const o = ((y * Z + z) * c.width + x + lado * X) * 4, i = (y * Z + z) * X + x; for (let k = 0; k < 3; k++) a[(z * X * Y + y * X + x) * 4 + k] = d[o + k]; }
    const t = new THREE.Data3DTexture(a, X, Y, Z); t.format = THREE.RGBAFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 4; t.needsUpdate = true; return t; };
  return [faz(0), faz(1)];
}
const CABECA = `
uniform highp sampler3D ltC[3], ltD[3]; uniform vec3 ltA[3], ltB[3], ltN[3]; uniform float ltT[3], ltLiga;
float ltDentro(int i, vec3 p, float m){ vec3 q = min(p - ltA[i], ltB[i] - p); return p.y < ltA[i].y - .4 ? 0. : ltLiga * clamp(min(min(q.x, q.z), ltB[i].y - p.y) / m, 0., 1.); }
vec3 ltLe(highp sampler3D c, highp sampler3D d, int i, vec3 p, vec3 n){ vec3 u = ((p - ltA[i]) / (ltB[i] - ltA[i]) * (ltN[i] - 1.) + .5) / ltN[i]; vec3 r = texture(c, u).rgb, v = (texture(d, u).rgb - .5) * 4.; return r * r * ltT[i] * max(0., 1. + dot(v, n)); }
#define LT_PESOS vec3 ltP = (vec4(-vViewPosition, 0.) * viewMatrix).xyz + cameraPosition; float ltS = ltDentro(1, ltP, .5), ltG = ltDentro(2, ltP, 1.2);
`, MEIO = `
#if defined( RE_IndirectDiffuse ) && defined( RE_IndirectSpecular ) && defined( USE_ENVMAP )
{ LT_PESOS vec3 n = normalize((vec4(normal, 0.) * viewMatrix).xyz), nf = normalize((vec4(nonPerturbedNormal, 0.) * viewMatrix).xyz);
  if (ltP.y > ltA[0].y - 3. && ltP.y < ltB[0].y + 60.) { vec3 q = ltP + nf * .4; q.y = max(q.y, ltA[0].y); vec2 e = min(q.xz - ltA[0].xz, ltB[0].xz - q.xz); float w = ltLiga * clamp(min(e.x, e.y) / 4., 0., 1.) * clamp((ltB[0].y - q.y) / 3., 0., 1.);
    if (w > 0.) { float ao = mix(1., min(1., ltLe(ltC[0], ltD[0], 0, q, n).r / 3.1416 / max(.35, .5 + .5 * n.y)), w); iblIrradiance *= ao; irradiance *= ao; radiance *= mix(1., ao, .85); } }
  if (ltS > 0.) { vec3 E = ltLe(ltC[1], ltD[1], 1, ltP + nf * .22, n); float k = dot(E, vec3(.33)) / max(.02, dot(iblIrradiance, vec3(.33))); iblIrradiance = mix(iblIrradiance, E, ltS); irradiance *= 1. - ltS; radiance = mix(radiance, E * .32, ltS * .8); }
  if (ltG > 0.) { vec3 E = ltLe(ltC[2], ltD[2], 2, ltP + nf * .22, n); iblIrradiance = mix(iblIrradiance, E, ltG); irradiance *= 1. - ltG; radiance = mix(radiance, E * .32, ltG * .8); } }
#endif
`;
// Prepara a luz de uma visita. Há material que é o mesmo em todos os lugares (gente, pombos): descartar() devolve cada um como era, senão a luz daqui iria junto para o próximo lugar.
//  ligar(cena) entra em todos os materiais que estiverem na cena; pode ser chamada de novo quando chega um modelo.
export function luzDoTemplo(noite) {
  const nada = () => { const t = new THREE.Data3DTexture(new Uint8Array(4), 1, 1, 1); t.needsUpdate = true; return t; }, v3 = (k) => ["patio", "salao", "portao"].map(n => new THREE.Vector3(...CAIXAS[n][k]));
  const u = { ltC: { value: [nada(), nada(), nada()] }, ltD: { value: [nada(), nada(), nada()] }, ltA: { value: v3(0) }, ltB: { value: v3(1) }, ltN: { value: [0, 1, 2].map(() => new THREE.Vector3(1, 1, 1)) }, ltT: { value: [1, 1, 1] }, ltLiga: { value: 0 } }, feitos = new Map(), usadas = [], volta = [];
  const pronto = fetch(`${base}templo.json`).then(r => r.json()).then(info => Promise.all(["patio", noite ? "salao-noite" : "salao-dia", noite ? "portao-noite" : "portao-dia"].map(async (n, i) => { const [c, d] = await volume(n, info[n]); u.ltC.value[i] = c; u.ltD.value[i] = d; u.ltN.value[i].set(...info[n].dim); u.ltT.value[i] = info[n].teto; usadas.push(c, d); })).then(() => { u.ltLiga.value = 1; })).catch(e => console.warn("luz do templo", e));
  function vestir(m) {
    if (!m?.isMeshStandardMaterial) return m; if (feitos.has(m)) return feitos.get(m); const antes = m.onBeforeCompile, chaveDe = m.customProgramCacheKey, chave = chaveDe.call(m); volta.push(() => { m.onBeforeCompile = antes; m.customProgramCacheKey = chaveDe; m.needsUpdate = true; });
    m.onBeforeCompile = (s, r) => { antes?.call(m, s, r); Object.assign(s.uniforms, u); s.fragmentShader = s.fragmentShader.replace("void main() {", CABECA + "void main() {").replace("#include <lights_fragment_maps>", "#include <lights_fragment_maps>\n" + MEIO).replace("diffuseColor.rgb * vColor.rgb;", "diffuseColor.rgb * vColor.rgb * ltFora;").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n float ltFora; { LT_PESOS ltFora = (1. - ltS) * (1. - ltG); }"); };
    m.customProgramCacheKey = () => "templo|" + chave; m.needsUpdate = true; feitos.set(m, m); return m;
  }
  return { pronto, ligar(cena) { cena.traverse(o => { if (!o.isMesh || feitos.has(o.material) && feitos.get(o.material) === o.material) return; if (o.userData.glb && !feitos.has(o.material)) { const c = o.material.clone(); c.onBeforeCompile = o.material.onBeforeCompile; feitos.set(o.material, vestir(c)); } o.material = vestir(o.material); }); }, descartar() { usadas.forEach(t => t.dispose()); volta.splice(0).forEach(f => f()); feitos.clear(); } };
}
