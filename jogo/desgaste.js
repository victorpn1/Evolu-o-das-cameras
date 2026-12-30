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
uniform sampler2D uMapa, uMarcas; uniform vec4 uGasto, uMais, uLente; uniform vec3 uSemente; uniform vec2 uVidro; uniform float uUm; uniform vec4 uZonas[4]; varying vec3 vPeca, vPecaN; varying vec2 vMalha;
float g_h(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float g_n(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(g_h(i), g_h(i + vec3(1,0,0)), f.x), mix(g_h(i + vec3(0,1,0)), g_h(i + vec3(1,1,0)), f.x), f.y), mix(mix(g_h(i + vec3(0,0,1)), g_h(i + vec3(1,0,1)), f.x), mix(g_h(i + vec3(0,1,1)), g_h(i + vec3(1,1,1)), f.x), f.y), f.z); }
float g_f(vec3 p) { return g_n(p) * .5 + g_n(p * 2.03) * .27 + g_n(p * 4.1) * .15 + g_n(p * 8.3) * .08; }
vec3 g_riscos(vec3 p, vec3 n) { vec3 w = pow(abs(n), vec3(6.)); w /= w.x + w.y + w.z; return texture2D(uMarcas, p.yz).rgb * w.x + texture2D(uMarcas, p.xz).rgb * w.y + texture2D(uMarcas, p.xy).rgb * w.z; }
`;
const CORPO = /* glsl */`
{
  vec3 P = vPeca, N = normalize(vPecaN), S = uSemente; vec3 uso = texture2D(uMapa, vMalha).rgb; float quina = sqrt(uso.r), fundo = uso.g, vidro = step(.5, uso.b);
  float claro = dot(diffuseColor.rgb, vec3(.3, .6, .1)), metal = smoothstep(.35, .7, metalnessFactor), tinta = metal * (1. - smoothstep(.07, .16, claro)) * (1. - vidro), cromo = metal * smoothstep(.16, .4, claro) * (1. - vidro), couro = (1. - metal) * (1. - smoothstep(.1, .3, claro)) * (1. - vidro);
  // modelo de um material só (Meshy): a tinta preta vem como plástico. Tudo o que é escuro vira tinta, menos as zonas de couro e a tampa
  if (uUm > .5) { float fora = 1.; for (int i = 0; i < 3; i++) { vec4 z = uZonas[i]; vec2 d = max(z.xy - vec2(P.x, P.y), vec2(P.x, P.y) - z.zw); if (z.z > z.x && max(d.x, d.y) < 0. && (i < 2 || P.z < 0.)) fora = 0.; } vec4 t = uZonas[3]; if (t.z > 0. && length(P.xy - t.xy) < t.z && P.z > t.w) fora = 0.; tinta = fora * (1. - metal) * (1. - smoothstep(.07, .16, claro)); couro = (1. - fora) * (1. - metal) * (1. - smoothstep(.1, .3, claro)); metalnessFactor = mix(metalnessFactor, .35, tinta); }
  float grosso = g_f(P * 5. + S), medio = g_f(P * 17. + S.zxy), fino = g_f(P * 70. + S.yzx);
  // onde a mão, a alça e a mesa pegam: pontas do corpo, base e o alto do visor
  float pega = smoothstep(.27, .5, abs(P.x)) * .55 + smoothstep(.12, .27, -P.y) * .4 + smoothstep(.17, .3, P.y) * .45;
  vec3 r1 = g_riscos(P * 1.7 + S, N), r2 = g_riscos(P.zxy * 3.3 + S.yzx, N.zxy);
  float finos = max(r1.r, r2.r * .7), fundos = max(r1.g, r2.g * .6) * step(.42, medio + uGasto.y * .2);

  // 1. tinta polida pela mão: fica mais lisa em manchas largas
  roughnessFactor = mix(roughnessFactor, roughnessFactor * .62, tinta * uMais.x * smoothstep(.4, .62, grosso) * .8);
  // 2. riscos finos: só quebram o brilho; os fundos passam da tinta
  float lido = finos * uGasto.y; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.5 + .035, lido * .55 * (tinta + couro * .3)); roughnessFactor = mix(roughnessFactor, .62, lido * .5 * (1. - vidro));
  // 3. latão: come a quina para dentro, irregular; na beirada aparece o fundo cinza da tinta
  float g = uGasto.x, campo = quina * (.55 + pega * .8) + (medio - .5) * .95 + (fino - .5) * .36 + (grosso - .5) * 1.1 - (1.06 - g * .74);
  campo = mix(-1., campo, smoothstep(.02, .16, quina)); campo = max(campo, (fundos - .42) * step(.12, uGasto.y) * 1.3 * uGasto.y - .16);
  // lascas soltas longe da quina, só nas muito usadas
  if (g > .55) campo = max(campo, (g_f(P * 34. + S * 2.) - .83 + .13 * g * pega) * 2.);
  float ap = max(fwidth(campo), .004), nu = smoothstep(-ap, ap, campo) * tinta, beira = smoothstep(-.075 - ap, -.03, campo) * tinta * (1. - nu);
  vec3 latao = mix(vec3(.47, .285, .105), vec3(.21, .115, .045), smoothstep(.3, .65, fino * .6 + medio * .4)); latao = mix(latao, vec3(.62, .42, .19), smoothstep(.12, .5, campo) * .55);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.085, .08, .075), beira * .7 * step(.1, g)); diffuseColor.rgb = mix(diffuseColor.rgb, latao, nu); metalnessFactor = mix(metalnessFactor, 1., nu); roughnessFactor = mix(roughnessFactor, .30 + fino * .28, nu);
  // o degrau da tinta pega luz
  vec3 dx = dFdx(vViewPosition), dy = dFdy(vViewPosition); float alt = -smoothstep(-.03, .03, campo) * tinta * .0011 * uLente.w - fundos * uGasto.y * .0002 * uLente.w * (1. - vidro); vec3 R1 = cross(dy, normal), R2 = cross(normal, dx); float det = dot(dx, R1); vec3 gr = sign(det) * (dFdx(alt) * R1 + dFdy(alt) * R2); gr *= min(1., .45 * abs(det) / max(length(gr), 1e-12)) * (1. - smoothstep(.003, .012, length(fwidth(P)))); normal = normalize(abs(det) * normal - gr * smoothstep(0., .4, abs(dot(normal, normalize(vViewPosition)))));
  // 4. cromo: pontinhos de corrosão e brilho embaçado
  float ponto = smoothstep(.62, .72, g_n(P * 95. + S)) * smoothstep(.42, .62, medio) * uMais.y; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.12, .10, .07), cromo * ponto * .8); roughnessFactor = mix(roughnessFactor, .55, cromo * uMais.y * smoothstep(.35, .65, grosso) * .7);
  // 5. couro: ressecado e esbranquiçado onde a mão roça; descolando, falta um canto e aparece a cola velha
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.25 + vec3(.022, .019, .015), couro * uGasto.y * smoothstep(.45, .7, medio) * .8);
  float falta = abs(P.x) - .30 + (medio - .5) * .22 - (P.y + .20) * .9 + (grosso - .5) * .2, lado = step(0., P.x * (S.x - 20.)); falta = (falta - .17) * step(.5, uLente.x) * lado + (lado - 1.); float fp = max(fwidth(falta), .003), solta = smoothstep(-fp, fp, falta) * couro * step(.5, uLente.x), sombra = smoothstep(-.05, 0., falta) * couro * (1. - solta) * step(.5, uLente.x);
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
export function gastar(peca, mapas, marcas, vidro, d, zonas = null) {
  peca.updateWorldMatrix(true, true); const caixa = new THREE.Box3().setFromObject(peca), centro = caixa.getCenter(new THREE.Vector3()), larg = caixa.getSize(new THREE.Vector3()).x, para1 = new THREE.Matrix4().makeScale(1 / larg, 1 / larg, 1 / larg).multiply(new THREE.Matrix4().makeTranslation(-centro.x, -centro.y, -centro.z));
  peca.traverse(o => { if (!o.isMesh) return; const m = o.material = o.material.clone(), nome = zonas ? "tudo" : m.name.split(".")[0];
    const u = { uMapa: { value: mapas[nome] }, uMarcas: { value: marcas }, uGasto: { value: new THREE.Vector4(d.latao, d.risco, d.sujo, d.po) }, uMais: { value: new THREE.Vector4(d.mao, d.mancha, d.nevoa, 0) }, uLente: { value: new THREE.Vector4(d.couro, d.fungo, vidro.r, larg) }, uSemente: { value: new THREE.Vector3(...d.semente) }, uVidro: { value: new THREE.Vector2(vidro.x, vidro.y) }, uUm: { value: zonas ? 1 : 0 }, uZonas: { value: [0, 1, 2, 3].map(i => new THREE.Vector4(...(zonas?.[i] || [0, 0, 0, 0]))) }, uPeca: { value: para1.clone().multiply(o.matrixWorld) } };
    m.userData.gasto = u; m.customProgramCacheKey = () => "gasto";
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform mat4 uPeca; varying vec3 vPeca, vPecaN; varying vec2 vMalha;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvPeca = (uPeca * vec4(position, 1.)).xyz; vPecaN = mat3(uPeca) * normal; vMalha = MALHA;".replace("MALHA", "vMapUv"));
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\n" + CABECA).replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n" + CORPO); }; });
  return larg;
}
export function mudar(peca, d) { peca.traverse(o => { const u = o.material?.userData.gasto; if (!u) return; u.uGasto.value.set(d.latao, d.risco, d.sujo, d.po); u.uMais.value.set(d.mao, d.mancha, d.nevoa, 0); u.uLente.value.x = d.couro; u.uLente.value.y = d.fungo; u.uSemente.value.set(...d.semente); }); }

// ---------- no jogo ----------
// Câmeras que já têm mapa de uso (modelos/uso/<ficha>-<material>.webp): os materiais do mapa, o vidro da frente e as zonas.
const GASTAS = {
  f1: { mapas: ["Holder2", "Lens1", "Props3", "Props4", "Base_Camera1"], vidro: { x: .030, y: -.0914, r: .052 } },
  nf1: { mapas: ["tudo"], vidro: { x: 0, y: 0, r: 1 }, zonas: [[-.51, -.29, -.158, .002], [.232, -.29, .51, .002], [-.51, -.29, .51, .002], [.052, -.12, .186, .1]] }, // feita no Meshy; só corpo e tampa, sem vidro
};
// quanto do fungo e da névoa aparece antes do teste contra a luz: quem olha com atenção desconfia, mas só o teste confirma
export const A_OLHO_NU = { fungo: .13, nevoa: .22 }, CONTRA_LUZ = 2.6; // contra a luz os fios do fungo ficam bem mais claros
const texturas = {}, abrirMapa = (n, repete) => texturas[n] ??= Object.assign(new THREE.TextureLoader().load(new URL(`./modelos/uso/${n}.webp`, import.meta.url).href), { flipY: false, anisotropy: 8 }, repete ? { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping } : {});
// Veste a câmera com as marcas do estado dela. obj já no tamanho certo e ainda fora da cena; devolve false se ela não tem mapa de uso.
export function vestir(obj, ficha, estado, numero, contraLuz = 0) {
  const g = GASTAS[ficha]; if (!g || !estado) return false;
  const novos = []; obj.traverse(o => { if (o.isMesh) novos.push([o, o.material]); });
  gastar(obj, Object.fromEntries(g.mapas.map(n => [n, abrirMapa(`${ficha}-${n}`)])), abrirMapa("marcas", true), g.vidro, desgasteDe(estado, numero), g.zonas);
  for (const [o, orig] of novos) o.userData.materiais = { orig, simples: o.material };
  mostrarVidro(obj, contraLuz);
  return true;
}
// k: 0 a olho nu, 1 contra a luz
export function mostrarVidro(obj, k) {
  obj.traverse(o => { const u = o.userData.materiais?.simples.userData.gasto; if (!u) return; const d = u.defeito ??= { fungo: u.uLente.value.y, nevoa: u.uMais.value.z };
    u.uLente.value.y = d.fungo * (A_OLHO_NU.fungo + (CONTRA_LUZ - A_OLHO_NU.fungo) * k); u.uMais.value.z = d.nevoa * (A_OLHO_NU.nevoa + (1 - A_OLHO_NU.nevoa) * k); });
}
