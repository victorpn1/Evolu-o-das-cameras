// O uso de cinquenta anos nos materiais da loja: veio da madeira, metal escovado e riscado, canto gasto, encardido, dedo no vidro
// e pó nas prateleiras. Tudo sai de uma figura só (ferramentas/loja/marcas.py) e do veio da madeira da casa.
//
// A marca é lida pelo tamanho real da peça, e não pelo desenho dela: a mesma caixa de 1 × 1 × 1 esticada em montante, tampo ou
// ripa fica com o risco no comprido e o canto gasto na medida certa. Vale para peça solta e para as repetidas (InstancedMesh).
// A cor média não muda, então não é preciso gravar a luz de novo por causa daqui.
import * as THREE from "three";

const carregar = (arq, srgb) => { const t = new THREE.TextureLoader().load(new URL(`./texturas/${arq}.webp`, import.meta.url).href); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
let figuras = null; const abrir = () => figuras ||= { marcas: { value: carregar("loja/marcas") }, veio: { value: carregar("casa/madeira-clara-cor", true) } };

// risco, sujo: quanto mudam a cor; canto: quanto a quina aparece gasta (cor da quina em `raspa`); brilho: quanto mudam o reflexo
// mao: escurecido onde a mão pega (altura de 0,85 a 1,25 m); pe: encardido junto do chão; metros: quanto a figura cobre
// veio: 1 para madeira; caixa: false quando a peça não é a caixa de 1 × 1 × 1 (sem quina para gastar)
export function gastar(m, { risco = .1, sujo = .16, canto = .35, raspa = 0xffffff, brilho = .25, mao = 0, pe = .25, metros = .55, veio = 0, caixa = true } = {}) {
  const f = abrir(), u = { gsMarcas: f.marcas, gsVeio: f.veio, gsA: { value: new THREE.Vector4(risco, sujo, caixa ? canto : 0, brilho) }, gsB: { value: new THREE.Vector4(mao, pe, 1 / metros, veio) }, gsRaspa: { value: new THREE.Color(raspa) } };
  const antes = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    antes?.call(m, s, r); Object.assign(s.uniforms, u); vertice(s);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\n" + FRENTE + "uniform sampler2D gsMarcas, gsVeio; uniform vec4 gsA, gsB; uniform vec3 gsRaspa; float gsLiso;")
      .replace("#include <color_fragment>", `#include <color_fragment>
      { float gsBorda; vec2 q = gsUv(gsBorda); vec3 r = texture2D(gsMarcas, q * gsB.z).rgb; float g = texture2D(gsMarcas, q.yx * .43 + gsSorte.xy).g, g2 = texture2D(gsMarcas, q * 2.7 + gsSorte.yz).g;
        if (gsB.w > .5) { vec3 v = texture2D(gsVeio, q * 1.15).rgb / vec3(.605, .403, .220); diffuseColor.rgb *= mix(vec3(1.), v, .85); }
        float fino = 1. - smoothstep(.6, 2.2, fwidth(q.y) * gsB.z * 260.); // de longe o risco vira média, sem chuvisco
        diffuseColor.rgb *= 1. + (r.r - .482) * 2. * gsA.x * mix(.35, 1., fino);
        float suja = smoothstep(.5, .95, g + (g2 - .5) * .5) * 1.6 * gsA.y, chao = gsB.y * (1. - smoothstep(.0, .34, gsM.y + (g2 - .5) * .22)), dedos = gsB.x * smoothstep(.75, .95, gsM.y) * (1. - smoothstep(1.2, 1.45, gsM.y)) * (.55 + g2);
        diffuseColor.rgb *= mix(vec3(1.), vec3(.42, .36, .29), clamp(suja + chao + dedos, 0., .8)); diffuseColor.rgb *= 1. + gsA.y * .28; // devolve a média
        float e = gsA.z * (1. - smoothstep(.0008, .0036, gsBorda + (g2 - .45) * .006 - r.r * .0012)); e *= smoothstep(.38, .62, g2 + (r.r - .482) * .6); // gasta aos pedaços, não um fio contínuo
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(gsRaspa, diffuseColor.rgb * 1.7 + .03, .6), clamp(e * 1.5, 0., 1.));
        gsLiso = gsA.w * ((g - .5) * 1.1 + (r.r - .482) * .9) + e * .15 - dedos * .12; }`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + gsLiso, .06, 1.);");
  };
  m.customProgramCacheKey = () => "gasto"; m.needsUpdate = true; return m;
}

// Vidro: dedo na altura da mão, passada de pano, pó acumulado embaixo; em cima das prateleiras, uma camada fina de pó.
// Onde está limpo fica mais limpo que antes: na média, o preto dos armários é o mesmo.
export function vidroUsado(m) {
  const f = abrir();
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { gsMarcas: f.marcas }); vertice(s);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\n" + FRENTE + "uniform sampler2D gsMarcas; float gsLiso;")
      .replace("#include <color_fragment>", `#include <color_fragment>
      { float b; vec2 q = gsUv(b); float d = texture2D(gsMarcas, q * 1.43).b, n = texture2D(gsMarcas, q * .5 + .3).g, h = gsM.y;
        float deitado = step(.5, abs(gsN.y)), altura = .3 + .9 * smoothstep(.7, .95, h) * (1. - smoothstep(1.35, 1.6, h));
        float marca = mix(d * altura * 1.1 + smoothstep(.6, .9, n) * .02, d * .32 + smoothstep(.5, .85, n) * .06, deitado);
        diffuseColor.a = clamp(diffuseColor.a * .72 + marca * .5, 0., .75); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.93, .94, .92), clamp(marca * 2., 0., 1.)); gsLiso = marca * .9; }`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + gsLiso, .03, 1.);");
  };
  m.customProgramCacheKey = () => "vidro usado"; m.needsUpdate = true; return m;
}

const VARIA = "varying vec3 gsP, gsM; flat varying vec3 gsN, gsT, gsSorte;\n";
function vertice(s) {
  s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\n" + VARIA).replace("#include <begin_vertex>", `#include <begin_vertex>
  { mat4 g = modelMatrix;
  #ifdef USE_INSTANCING
    g = modelMatrix * instanceMatrix;
  #endif
    gsT = vec3(length(g[0].xyz), length(g[1].xyz), length(g[2].xyz)); gsP = position * gsT; gsN = normal; gsM = (g * vec4(position, 1.)).xyz;
    gsSorte = fract(sin(vec3(dot(g[3].xyz, vec3(12.99, 78.23, 37.72)), dot(g[3].xyz, vec3(39.35, 11.14, 83.16)), dot(g[3].xyz, vec3(73.16, 52.24, 9.15)))) * 437.585); }`);
}
// gsUv: o lugar do ponto na face, em metros, com x no comprido da peça, e a distância até a quina mais perto
const FRENTE = VARIA + `
vec2 gsUv(out float borda) { vec3 a = abs(gsN), t = gsT, d = .5 * t - abs(gsP); vec2 q, m, l;
  if (a.x > a.y && a.x > a.z) { q = gsP.zy; l = t.zy; m = d.zy; } else if (a.y > a.z) { q = gsP.xz; l = t.xz; m = d.xz; } else { q = gsP.xy; l = t.xy; m = d.xy; }
  borda = min(m.x, m.y); return (l.y > l.x ? q.yx : q) + gsSorte.xy; }
`;
