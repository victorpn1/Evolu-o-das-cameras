// Desgaste próprio de cada câmera: o mesmo modelo, com marcas que saem do estado da peça (achados.js) e do número dela.
// Nada é pintado à mão nem baixado por peça: o sombreador junta o "mapa de uso" do modelo (medir.py) com as marcas comuns (marcas.py).
import * as THREE from "three";

// quanto cada nota gasta, de 0 a 1. É aqui que se ajusta o visual.
//          latão nas quinas, riscos, sujeira nos cantos, pó, tinta polida pela mão, metal manchado
export const POR_NOTA = { A: { latao: .05, risco: .06, sujo: .05, po: 0, mao: .1, mancha: 0 }, B: { latao: .5, risco: .42, sujo: .28, po: .06, mao: .4, mancha: .15 }, C: { latao: .7, risco: .62, sujo: .6, po: .14, mao: .75, mancha: .45 }, J: { latao: .84, risco: 1, sujo: 1, po: .5, mao: .8, mancha: 1 } };
const sorte = (n) => { let a = n * 2654435761 >>> 0; return () => { a = a + 0x6d2b79f5 >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

// estado: { nota, defeitos: [{ id, vis }] }, como o estoque sorteia; numero: o da peça. O mesmo número dá sempre as mesmas marcas.
export function desgasteDe(estado, numero) {
  const s = sorte(numero + 1), base = POR_NOTA[estado.nota], tem = (id) => estado.defeitos.some(d => d.id === id || d.vis === id), u = {};
  for (const k in base) u[k] = Math.min(1, base[k] * (.72 + s() * .5));       // duas peças da mesma nota nunca gastam igual
  return { ...u, couro: tem("couro") ? 1 : 0, fungo: tem("fungo") ? 1 : 0, nevoa: tem("nevoa") ? 1 : 0, semente: [s() * 40, s() * 40, s() * 40] };
}

const CABECA = /* glsl */`
#ifdef VOLUME
uniform highp sampler3D uVol; uniform vec4 uVolE; uniform vec4 uBase, uTampa; uniform vec3 uCanto; varying vec3 vPeca, vPecaN;
#else
uniform sampler2D uMapa; varying vec3 vPeca, vPecaN; varying vec2 vMalha;
#endif
uniform sampler2D uMarcas; uniform vec4 uGasto, uMais, uLente; uniform vec3 uSemente; uniform vec2 uVidro; uniform float uUm; uniform vec4 uZonas[4];
float g_h(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float g_n(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(g_h(i), g_h(i + vec3(1,0,0)), f.x), mix(g_h(i + vec3(0,1,0)), g_h(i + vec3(1,1,0)), f.x), f.y), mix(mix(g_h(i + vec3(0,0,1)), g_h(i + vec3(1,0,1)), f.x), mix(g_h(i + vec3(0,1,1)), g_h(i + vec3(1,1,1)), f.x), f.y), f.z); }
float g_f(vec3 p) { return g_n(p) * .5 + g_n(p * 2.03) * .27 + g_n(p * 4.1) * .15 + g_n(p * 8.3) * .08; }
vec3 g_riscos(vec3 p, vec3 n) { vec3 w = pow(abs(n), vec3(6.)); w /= w.x + w.y + w.z; return texture2D(uMarcas, p.yz).rgb * w.x + texture2D(uMarcas, p.xz).rgb * w.y + texture2D(uMarcas, p.xy).rgb * w.z; }
`;
const CORPO = /* glsl */`
{
  vec3 P = vPeca, N = normalize(vPecaN), S = uSemente; 
#ifdef VOLUME
  vec3 uso = texture(uVol, P * uVolE.xyz / uVolE.w + .5).rgb; float vidro = step(length(P.xy - uVidro), uLente.z) * step(0., P.z) * step(.15, N.z);
#else
  vec3 uso = texture2D(uMapa, vMalha).rgb; float vidro = step(.5, uso.b);
#endif
  float quina = sqrt(uso.r), fundo = uso.g;
  float claro = dot(diffuseColor.rgb, vec3(.3, .6, .1)), metal = smoothstep(.35, .7, metalnessFactor), tinta = metal * (1. - smoothstep(.07, .16, claro)) * (1. - vidro), cromo = metal * smoothstep(.16, .4, claro) * (1. - vidro), couro = (1. - metal) * (1. - smoothstep(.1, .3, claro)) * (1. - vidro);
  // modelo de um material só (Meshy): a tinta preta vem como plástico. Tudo o que é escuro vira tinta, menos as zonas de couro e a tampa
  if (uUm > .5) { float fora = 1.; for (int i = 0; i < 3; i++) { vec4 z = uZonas[i]; vec2 d = max(z.xy - vec2(P.x, P.y), vec2(P.x, P.y) - z.zw); if (z.z > z.x && max(d.x, d.y) < 0. && (i < 2 || P.z < 0.)) fora = 0.; } vec4 t = uZonas[3]; if (t.z > 0. && length(P.xy - t.xy) < t.z && P.z > t.w) fora = 0.; tinta = fora * (1. - metal) * (1. - smoothstep(.07, .16, claro)); couro = (1. - fora) * (1. - metal) * (1. - smoothstep(.1, .3, claro)); metalnessFactor = mix(metalnessFactor, .35, tinta); }
  vec3 nuCor = vec3(0.); float nuMetal = 1., nuAspero = .3, pinta = 1.;
#ifdef VOLUME
  // sem depender do material do modelo: a zona de couro vem do volume, o tipo vem da ficha (uBase) e claro ou escuro vem da cor
  { float mx = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)), sat = (mx - min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b))) / max(mx, .001), escuro = 1. - smoothstep(.1, .2, claro), fora = 1. - vidro, plast = uBase.x, tampa = step(length(P.xy - uTampa.xy), uTampa.z) * step(uTampa.w, P.z) * escuro;
    couro = fora * smoothstep(.35, .65, uso.b) * (uBase.w > .5 ? smoothstep(.25, .4, sat) : escuro) * (1. - tampa); plast = max(plast, tampa);
    tinta = fora * (1. - couro) * mix(escuro, 1., plast); cromo = fora * (1. - couro) * (1. - plast) * smoothstep(.12, .3, claro) * (1. - smoothstep(.15, .4, sat));
    pinta = mix(1., .8, plast) * uBase.z; nuMetal = 1. - plast; nuAspero = mix(.3, .2, plast);
    // plástico: preto gasto fica polido e mais claro; o prateado é tinta, e por baixo aparece o plástico escuro; o colorido é da cor da massa
    vec3 massa = mix(diffuseColor.rgb * 1.7 + .035, mix(vec3(.05, .048, .045), diffuseColor.rgb * .9 + .06, smoothstep(.15, .35, sat)), smoothstep(.1, .25, claro)); nuCor = massa; }
  P.y *= .34 / uCanto.z;
#endif
  float grosso = g_f(P * 5. + S), medio = g_f(P * 17. + S.zxy), fino = g_f(P * 70. + S.yzx);
  // onde a mão, a alça e a mesa pegam: pontas do corpo, base e o alto do visor
  float pega = smoothstep(.27, .5, abs(P.x)) * .55 + smoothstep(.12, .27, -P.y) * .4 + smoothstep(.17, .3, P.y) * .45;
#ifdef VOLUME
  P.y *= uCanto.z / .34;
#endif
  vec3 r1 = g_riscos(P * 1.7 + S, N), r2 = g_riscos(P.zxy * 3.3 + S.yzx, N.zxy);
  float finos = max(r1.r, r2.r * .7), fundos = max(r1.g, r2.g * .6) * step(.42, medio + uGasto.y * .2);

  // 1. tinta polida pela mão: fica mais lisa em manchas largas
  roughnessFactor = mix(roughnessFactor, roughnessFactor * .62, tinta * uMais.x * smoothstep(.4, .62, grosso) * .8);
  // 2. riscos finos: só quebram o brilho; os fundos passam da tinta
  float lido = finos * uGasto.y; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.5 + .035, lido * .55 * (tinta + couro * .3)); roughnessFactor = mix(roughnessFactor, .62, lido * .5 * (1. - vidro));
  // 3. latão: come a quina para dentro, irregular; na beirada aparece o fundo cinza da tinta
  float g = uGasto.x * pinta, campo = quina * (.55 + pega * .8) + (medio - .5) * .95 + (fino - .5) * .36 + (grosso - .5) * 1.1 - (1.06 - g * .74);
  campo = mix(-1., campo, smoothstep(.02, .16, quina)); campo = max(campo, (fundos - .42) * step(.12, uGasto.y) * 1.3 * uGasto.y - .16);
  // lascas soltas longe da quina, só nas muito usadas
  if (g > .55) campo = max(campo, (g_f(P * 34. + S * 2.) - .83 + .13 * g * pega) * 2.);
  float ap = max(fwidth(campo), .004), nu = smoothstep(-ap, ap, campo) * tinta, beira = smoothstep(-.075 - ap, -.03, campo) * tinta * (1. - nu);
  vec3 latao = mix(vec3(.47, .285, .105), vec3(.21, .115, .045), smoothstep(.3, .65, fino * .6 + medio * .4)); latao = mix(latao, vec3(.62, .42, .19), smoothstep(.12, .5, campo) * .55);
#ifdef VOLUME
  { vec3 prata = mix(vec3(.30, .30, .31), vec3(.52, .52, .53), smoothstep(.1, .5, campo)) * (.75 + .5 * fino); latao = mix(mix(latao, prata, uBase.y), nuCor, 1. - nuMetal); beira *= nuMetal; }
  // cromo sobre latão: só as muito usadas deixam ver o amarelo, bem na quina
  float amarelo = smoothstep(-ap, ap * 2., campo - .2) * cromo * (1. - uBase.y) * step(.45, g); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .29, .13) * (.7 + .5 * fino), amarelo * .85);
#endif
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.085, .08, .075), beira * .7 * step(.1, g)); diffuseColor.rgb = mix(diffuseColor.rgb, latao, nu); metalnessFactor = mix(metalnessFactor, nuMetal, nu); roughnessFactor = mix(roughnessFactor, nuAspero + fino * .28, nu);
  // o degrau da tinta pega luz
  vec3 dx = dFdx(vViewPosition), dy = dFdy(vViewPosition); float alt = -smoothstep(-.03, .03, campo) * tinta * .0011 * uLente.w - fundos * uGasto.y * .0002 * uLente.w * (1. - vidro); vec3 R1 = cross(dy, normal), R2 = cross(normal, dx); float det = dot(dx, R1); vec3 gr = sign(det) * (dFdx(alt) * R1 + dFdy(alt) * R2); gr *= min(1., .45 * abs(det) / max(length(gr), 1e-12)) * (1. - smoothstep(.003, .012, length(fwidth(P)))); normal = normalize(abs(det) * normal - gr * smoothstep(0., .4, abs(dot(normal, normalize(vViewPosition)))));
  // 4. cromo: pontinhos de corrosão e brilho embaçado
#ifdef VOLUME
  // o cromo daqui ocupa a câmera quase toda: pontos menores, de borda macia, juntos nos cantos fundos e onde a mão pega
  float ponto = smoothstep(.6, .78, g_n(P * 230. + medio * 9. + S) * .6 + fino * .5) * smoothstep(.40, .66, medio + fundo * .25 + pega * .08) * uMais.y;
  // plástico claro: o encardido e os riscos é que aparecem, porque não há outra cor por baixo
  float claroP = (1. - nuMetal) * tinta * smoothstep(.2, .45, claro); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.20, .165, .12), claroP * min(.72, finos * uGasto.y * .8 + (smoothstep(.42, .72, medio * .6 + grosso * .4 + pega * .12) * .6 + fundo * .7) * uGasto.z));
#else
  float ponto = smoothstep(.62, .72, g_n(P * 95. + S)) * smoothstep(.42, .62, medio) * uMais.y;
#endif
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.12, .10, .07), cromo * ponto * .8); roughnessFactor = mix(roughnessFactor, .55, cromo * uMais.y * smoothstep(.35, .65, grosso) * .7);
  // 5. couro: ressecado e esbranquiçado onde a mão roça; descolando, falta um canto e aparece a cola velha
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.25 + vec3(.022, .019, .015), couro * uGasto.y * smoothstep(.45, .7, medio) * .8);
  
#ifdef VOLUME
  float falta = abs(P.x) - uCanto.x + .28 + (medio - .5) * .22 - (P.y - uCanto.y) * .9 + (grosso - .5) * .2;
#else
  float falta = abs(P.x) - .30 + (medio - .5) * .22 - (P.y + .20) * .9 + (grosso - .5) * .2;
#endif
  float lado = step(0., P.x * (S.x - 20.)); falta = (falta - .17) * step(.5, uLente.x) * lado + (lado - 1.); float fp = max(fwidth(falta), .003), solta = smoothstep(-fp, fp, falta) * couro * step(.5, uLente.x), sombra = smoothstep(-.05, 0., falta) * couro * (1. - solta) * step(.5, uLente.x);
  diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.16, .095, .04), vec3(.33, .27, .19), smoothstep(.4, .62, fino)), solta); roughnessFactor = mix(roughnessFactor, .8, solta); diffuseColor.rgb *= 1. + sombra * 1.6;
  // 6. sujeira nos cantos e pó por cima
  float suj = uGasto.z * smoothstep(.12, .75, fundo + (medio - .5) * .7) * (1. - vidro); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.075, .060, .042), suj * .72); roughnessFactor = mix(roughnessFactor, .92, suj * .85); metalnessFactor *= 1. - suj * .75;
  float po = uGasto.w * (smoothstep(.2, .95, N.y) * .75 + fundo * .35 + .16) * smoothstep(.22, .62, grosso * .6 + fino * .5) * (1. - nu * .5); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.255, .205, .135), clamp(po, 0., 1.) * .62 * (1. - vidro * .55)); roughnessFactor = mix(roughnessFactor, .95, clamp(po, 0., 1.) * .85); metalnessFactor *= 1. - clamp(po, 0., 1.) * .7;
  // 7. vidro da frente: riscos de pano, fungo que cresce por dentro e névoa
  { vec2 q = (P.xy - uVidro) / uLente.z; float a = S.x, c = cos(a), s = sin(a); vec2 k = mat2(c, -s, s, c) * (q * .3 + vec2(.17, .1)) + .5;   // um pedaço do desenho, com um foco por perto
    float fio = texture2D(uMarcas, k).b * vidro, bola = 1. - smoothstep(.45, .75, g_n(vec3(q * 2.4, S.y)));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .64, .58), min(1., fio * 3.4 * (.5 + .5 * bola) * uLente.y)); float fu = min(1., fio * uLente.y); roughnessFactor = mix(roughnessFactor, .75, fu * vidro); metalnessFactor *= 1. - fu * .9;
    float nv = vidro * uMais.z * (.45 + .3 * grosso); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.5, .52, .5), nv); roughnessFactor = mix(roughnessFactor, .6, nv); metalnessFactor *= 1. - nv * .8;
    float pano = texture2D(uMarcas, q * .16 + S.xy).r * uGasto.y * vidro; roughnessFactor = mix(roughnessFactor, .3, pano * .5); diffuseColor.rgb += pano * .10; }
}
`;
// peca: a câmera já no tamanho e giro certos; mapas: { nome do material: textura }; vidro: { x, y, r } do vidro da frente, com a largura da câmera = 1
// zonas: só para modelo de um material: duas caixas de couro [x0, y0, x1, y1], uma terceira só das costas e, na quarta, a tampa [x, y, raio, z de onde começa]
// volume: no lugar dos mapas e das zonas, para qualquer modelo (medir3d.py): { textura, escala, base, tampa, canto }
export function gastar(peca, mapas, marcas, vidro, d, zonas = null, volume = null) {
  peca.updateWorldMatrix(true, true); const caixa = new THREE.Box3().setFromObject(peca), centro = caixa.getCenter(new THREE.Vector3()), larg = caixa.getSize(new THREE.Vector3()).x, para1 = new THREE.Matrix4().makeScale(1 / larg, 1 / larg, 1 / larg).multiply(new THREE.Matrix4().makeTranslation(-centro.x, -centro.y, -centro.z));
  peca.traverse(o => { if (!o.isMesh) return; if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals(); /* alguns arquivos vêm sem */ const m = o.material = o.material.clone(), nome = zonas ? "tudo" : m.name.split(".")[0];
    const u = { uMapa: { value: mapas[nome] }, uMarcas: { value: marcas }, uGasto: { value: new THREE.Vector4(d.latao, d.risco, d.sujo, d.po) }, uMais: { value: new THREE.Vector4(d.mao, d.mancha, d.nevoa, 0) }, uLente: { value: new THREE.Vector4(d.couro, d.fungo, vidro.r, larg) }, uSemente: { value: new THREE.Vector3(...d.semente) }, uVidro: { value: new THREE.Vector2(vidro.x, vidro.y) }, uUm: { value: zonas ? 1 : 0 }, uZonas: { value: [0, 1, 2, 3].map(i => new THREE.Vector4(...(zonas?.[i] || [0, 0, 0, 0]))) }, uPeca: { value: para1.clone().multiply(o.matrixWorld) } };
    if (volume) Object.assign(u, { uVol: volume.textura, uVolE: volume.escala, uBase: { value: volume.base }, uTampa: { value: volume.tampa }, uCanto: { value: volume.canto } });
    m.userData.gasto = u; m.customProgramCacheKey = () => volume ? "gasto3d" : "gasto";
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform mat4 uPeca; varying vec3 vPeca, vPecaN;" + (volume ? "" : " varying vec2 vMalha;")).replace("#include <begin_vertex>", "#include <begin_vertex>\nvPeca = (uPeca * vec4(position, 1.)).xyz; vPecaN = mat3(uPeca) * normal; " + (volume ? "" : "vMalha = vMapUv;"));
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\n" + (volume ? "#define VOLUME\n" : "") + CABECA).replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n" + CORPO); }; });
  return larg;
}
export function mudar(peca, d) { peca.traverse(o => { const u = o.material?.userData.gasto; if (!u) return; u.uGasto.value.set(d.latao, d.risco, d.sujo, d.po); u.uMais.value.set(d.mao, d.mancha, d.nevoa, 0); u.uLente.value.x = d.couro; u.uLente.value.y = d.fungo; u.uSemente.value.set(...d.semente); }); }

// ---------- no jogo ----------
// Câmeras que já têm mapa de uso (modelos/uso/<ficha>-<material>.webp): os materiais do mapa, o vidro da frente e as zonas.
const GASTAS = {
  f1: { mapas: ["Holder2", "Lens1", "Props3", "Props4", "Base_Camera1"], vidro: { x: .030, y: -.0914, r: .052 } },
  nf1: { mapas: ["tudo"], vidro: { x: 0, y: 0, r: 1 }, zonas: [[-.51, -.29, -.158, .002], [.232, -.29, .51, .002], [-.51, -.29, .51, .002], [.052, -.12, .186, .1]] }, // feita no Meshy; só corpo e tampa, sem vidro
};
// Todas as outras: mapa de uso em volume (modelos/uso/<ficha>.webp, de medir3d.py), que não depende da malha nem dos materiais do modelo.
//  base: o que há debaixo da tinta: latao (câmeras antigas), prata (liga de alumínio ou magnésio) ou plastico;  forca: quanto a tinta dela cede (1 = como a F-1)
//  vidro: [x, y, raio] do vidro da frente;  tampa: [x, y, raio, z] da tampa de plástico no lugar da lente (na Zorki, as janelinhas do visor; na SX-70, o fole e tudo o que é preto): o escuro ali não é metal pintado;  canto: [meia largura, altura] de onde o couro acaba embaixo;  corDoCouro: revestimento marrom ou caramelo
const V = (base, forca, resto = {}) => ({ base, forca, ...resto });
const VOLUMES = {
  a1: V("plastico", 1, { vidro: [.043, -.091, .1], canto: [.49, -.245] }), nf3: V("latao", 1, { tampa: [.05, -.148, .19, .1], canto: [.47, -.285] }), om2: V("latao", .9, { vidro: [.017, -.06, .1], canto: [.47, -.24] }),
  k1000: V("latao", .9, { vidro: [.057, -.128, .115], canto: [.49, -.26] }), mesuper: V("latao", 1, { tampa: [.065, -.055, .24, .1], canto: [.49, -.26] }), x300: V("plastico", .9, { vidro: [.042, -.057, .13], canto: [.49, -.3] }),
  ph2: V("latao", .9, { vidro: [.027, -.064, .07], canto: [.44, -.29], corDoCouro: true }), spotf: V("latao", .9, { vidro: [.054, -.1, .125], canto: [.49, -.27] }), exakta: V("latao", 1, { vidro: [0, -.067, .04], canto: [.48, -.25] }),
  leicam3: V("latao", .9, { tampa: [.062, -.03, .17, .1], canto: [.48, -.225] }), leicam2: V("latao", .9, { vidro: [.067, -.05, .12], canto: [.48, -.21] }), zorki4: V("latao", .8, { vidro: [.039, -.067, .07], tampa: [.05, .22, .1, -9], canto: [.49, -.25] }), ql19: V("latao", .8, { vidro: [0, -.07, .155], canto: [.48, -.27] }),
  r28f: V("prata", .9, { vidro: [-.083, -.228, .165], canto: [.33, -.62] }), ymat124: V("prata", .9, { vidro: [-.023, -.305, .12], canto: [.4, -.62] }), mamc330: V("prata", .9, { vidro: [-.013, -.49, .085], canto: [.35, -.93] }),
  h503cx: V("prata", .9, { vidro: [.048, -.32, .18], canto: [.4, -.69] }), m645: V("prata", .85, { tampa: [.06, -.17, .25, .1], canto: [.32, -.45] }), kiev60: V("prata", 1, { vidro: [-.023, -.17, .095], canto: [.49, -.42] }),
  polsx70: V("latao", .7, { vidro: [.02, -.19, .09], tampa: [0, 0, 9, -9], canto: [.4, -.29], corDoCouro: true }), lomolca: V("plastico", 1, { vidro: [.01, -.113, .052], canto: [.49, -.27] }), holga120: V("plastico", 1), instax8: V("plastico", 1, { vidro: [.125, -.1, .1] }),
  ss80: V("plastico", 1, { vidro: [.06, -.044, .055] }), yt4: V("plastico", .9, { vidro: [-.03, -.022, .035] }), e3000n: V("plastico", 1),
  "40d": V("prata", .75), "5d4": V("prata", .7, { vidro: [.096, -.062, .19] }), k1: V("prata", .7, { vidro: [.111, -.07, .273] }), nz6: V("prata", .65, { vidro: [.111, -.05, .175] }), xt2: V("prata", .75, { vidro: [.084, -.052, .11], canto: [.46, -.33] }), xt30: V("prata", .7, { vidro: [.062, -.067, .2], canto: [.46, -.285] }), g9x2: V("prata", .7, { vidro: [.074, -.027, .095], canto: [.49, -.32], corDoCouro: true }),
  "60d": V("plastico", .8, { vidro: [.096, -.104, .225] }), "4000d": V("plastico", .8, { vidro: [.092, -.103, .17] }), nd5200: V("plastico", .8),
};
// quanto do fungo e da névoa aparece antes do teste contra a luz: quem olha com atenção desconfia, mas só o teste confirma
export const A_OLHO_NU = { fungo: .13, nevoa: .22 }, CONTRA_LUZ = 2.6; // contra a luz os fios do fungo ficam bem mais claros
const texturas = {}, abrirMapa = (n, repete) => texturas[n] ??= Object.assign(new THREE.TextureLoader().load(new URL(`./modelos/uso/${n}.webp`, import.meta.url).href), { flipY: false, anisotropy: 8 }, repete ? { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping } : {});
const vazio = () => { const t = new THREE.Data3DTexture(new Uint8Array(4), 1, 1, 1); t.needsUpdate = true; return t; }, volumes = {}; let medidas = null;
// a folha .webp guarda as fatias de baixo para cima, 12 por linha; vira textura 3D uma vez por câmera
// longe: metade da resolução, um oitavo da memória (uns 0,5 MB em vez de 4), para a prateleira cheia
async function abrirVolume(ficha, v, longe) {
  medidas ??= fetch(new URL("./modelos/uso/volumes.json", import.meta.url)).then(r => r.json());
  const [[X, Y, Z, passo], im] = await Promise.all([medidas.then(m => m[ficha]), fetch(new URL(`./modelos/uso/${ficha}.webp`, import.meta.url)).then(r => r.blob()).then(b => createImageBitmap(b, { colorSpaceConversion: "none", premultiplyAlpha: "none" }))]);
  const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0); im.close(); const d = new Uint32Array(g.getImageData(0, 0, c.width, c.height).data.buffer), a = new Uint32Array(X * Y * Z);
  for (let y = 0; y < Y; y++) for (let z = 0; z < Z; z++) { const o = ((y / 12 | 0) * Z + z) * c.width + y % 12 * X; for (let x = 0; x < X; x++) a[(z * Y + y) * X + x] = d[o + x]; }
  let dados = new Uint8Array(a.buffer), tam = [X, Y, Z];
  if (longe) { const [x2, y2, z2] = tam.map(n => n >> 1), m = new Uint8Array(x2 * y2 * z2 * 4); // média de cada cubo de 8; numa medida ímpar sobra só a última fatia, que é folga
    for (let z = 0, o = 0; z < z2; z++) for (let y = 0; y < y2; y++) for (let x = 0; x < x2; x++) for (let c = 0; c < 4; c++, o++) { let s = 0; for (let k = 0; k < 8; k++) s += dados[(((z * 2 + (k >> 2)) * Y + y * 2 + (k >> 1 & 1)) * X + x * 2 + (k & 1)) * 4 + c]; m[o] = s >> 3; }
    dados = m; tam = [x2, y2, z2]; }
  const t = new THREE.Data3DTexture(dados, ...tam); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; v.textura.value = t; v.escala.value.set(...tam.map(n => 1 / n), longe ? passo * 2 : passo);
}
const volumeDe = (ficha, longe) => volumes[ficha + (longe ? "-longe" : "")] ??= (() => { const v = { textura: { value: vazio() }, escala: { value: new THREE.Vector4(0, 0, 0, 1) } }; v.pronto = abrirVolume(ficha, v, longe).catch(e => console.warn("Sem o mapa de uso de " + ficha, e)); return v; })();
// quais precisam que o material seja trocado antes pelo simplificado do jogo (as outras usam o do próprio arquivo)
export const usaSimples = (ficha) => ficha in VOLUMES;
// Veste a câmera com as marcas do estado dela. obj já no tamanho certo e ainda fora da cena; devolve false se ela não tem mapa de uso.
export function vestir(obj, ficha, estado, numero, contraLuz = 0, longe = false) {
  const g = GASTAS[ficha], w = VOLUMES[ficha]; if (!(g || w) || !estado) return false;
  const novos = []; obj.traverse(o => { if (o.isMesh) novos.push([o, o.userData.materiais?.orig || o.material]); });
  if (g) gastar(obj, Object.fromEntries(g.mapas.map(n => [n, abrirMapa(`${ficha}-${n}`)])), abrirMapa("marcas", true), g.vidro, desgasteDe(estado, numero), g.zonas);
  else {
    const t = new THREE.Box3().setFromObject(obj).getSize(new THREE.Vector3()), [x, y, r] = w.vidro || [0, 0, 0], c = w.canto || [9, 0];
    gastar(obj, {}, abrirMapa("marcas", true), { x, y, r: r || 1e-3 }, desgasteDe(estado, numero), null, { ...volumeDe(ficha, longe), base: new THREE.Vector4(w.base === "plastico" ? 1 : 0, w.base === "prata" ? 1 : 0, w.forca, w.corDoCouro ? 1 : 0), tampa: new THREE.Vector4(...(w.tampa || [0, 0, 0, 9])), canto: new THREE.Vector3(...c, t.y / t.x / 2) });
  }
  for (const [o, orig] of novos) o.userData.materiais = { orig, simples: o.material };
  mostrarVidro(obj, contraLuz);
  return true;
}
// k: 0 a olho nu, 1 contra a luz
export function mostrarVidro(obj, k) {
  obj.traverse(o => { const u = o.userData.materiais?.simples.userData.gasto; if (!u) return; const d = u.defeito ??= { fungo: u.uLente.value.y, nevoa: u.uMais.value.z };
    u.uLente.value.y = d.fungo * (A_OLHO_NU.fungo + (CONTRA_LUZ - A_OLHO_NU.fungo) * k); u.uMais.value.z = d.nevoa * (A_OLHO_NU.nevoa + (1 - A_OLHO_NU.nevoa) * k); });
}
