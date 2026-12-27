// O que os cenários dos passeios têm em comum: céu, luz de cada hora, árvores, gente, água com reflexo, chuva, neve e pétalas.
//
// Regra importante: tudo o que se mexe é função do tempo (posicionar(t)), nunca de "quanto passou". A foto precisa disso:
// ela redesenha a cena em vários instantes da exposição, para o borrão de movimento sair certo (revelacao.js).
// Medidas em metros. O jogador começa olhando para -z.
import * as THREE from "three";
import { mergeGeometries } from "../vendor/addons/utils/BufferGeometryUtils.js";
import { gerador } from "../estoque.js";
import { criarReflexo } from "./chuva.js";

export const JP = `"Hiragino Sans","Yu Gothic","Noto Sans JP","Noto Sans CJK JP",sans-serif`;
export const MINCHO = `"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP","Noto Serif CJK JP",serif`;
export const TEMPO = { value: 0 }; // o instante que os shaders usam (folhas ao vento, chuva, ondas)

const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3();
export const matriz = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, "YXZ")), _s.set(sx, sy, sz));

// ---------- texturas ----------
export function tela(w, h, f) { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); return c; }
export function textura(c, repete = false) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repete) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
// Superfície natural: cor de base com manchas grandes e grão fino, sem emenda visível.
export function chaoTex(base, manchas, rnd, { n = 900, graos = 26000, tam = 512, traco = 0 } = {}) {
  return textura(tela(tam, tam, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const poe = (x, y, r, f) => { for (const dx of [0, w, -w]) for (const dy of [0, h, -h]) if (x + dx > -r && x + dx < w + r && y + dy > -r && y + dy < h + r) f(x + dx, y + dy); };
    for (let i = 0; i < n; i++) { const x = rnd(0, w), y = rnd(0, h), r = rnd(6, 46); g.fillStyle = manchas[rnd(0, manchas.length) | 0]; g.globalAlpha = rnd(.03, .13); poe(x, y, r, (a, b) => { g.beginPath(); g.ellipse(a, b, r, r * rnd(.4, 1), rnd(0, 3), 0, 7); g.fill(); }); }
    for (let i = 0; i < graos; i++) { g.fillStyle = manchas[rnd(0, manchas.length) | 0]; g.globalAlpha = rnd(.1, .6); const x = rnd(0, w), y = rnd(0, h); if (traco) { g.save(); g.translate(x, y); g.rotate(rnd(-.6, .6)); g.fillRect(0, 0, 1, rnd(2, traco)); g.restore(); } else g.fillRect(x, y, rnd(.6, 2.2), rnd(.6, 2.2)); }
  }), true);
}
export const mat = (color, roughness = .8, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
// Aceso: brilha mais do que a tela mostra (forca > 1), e por isso vira disco de luz quando sai de foco.
export const aceso = (cor, forca = 1, extra = {}) => { const m = new THREE.MeshBasicMaterial({ color: cor, ...extra }); m.color.multiplyScalar(forca); return m; };

// A textura cobre tantos metros do mundo, sem esticar: a projeção sai da normal de cada face.
export function uvMetros(g, metros) {
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); const [u, v] = ay > ax && ay > az ? [p.getX(i), p.getZ(i)] : ax > az ? [p.getZ(i), p.getY(i)] : [p.getX(i), p.getY(i)]; uv[i * 2] = u / metros; uv[i * 2 + 1] = v / metros; }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
}
// As formas mais usadas, para qualquer por(geometria, material, matriz, opções).
const cubo = new THREE.BoxGeometry(1, 1, 1);
export function formas(por) {
  const bloco = (x, y, z, w, h, d, m, o = {}) => por(cubo, m, matriz(x, y + h / 2, z, o.rx, o.ry, o.rz, w, h, d), o); // apoiado em y
  const cilindro = (x, y, z, r0, r1, h, m, o = {}) => por(new THREE.CylinderGeometry(r0, r1, h, o.lados || 12), m, matriz(x, y + h / 2, z, o.rx, o.ry, o.rz), o); // r0 em cima
  // barra entre dois pontos
  function barra(a, b, r, m, o = {}) {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), d = vb.clone().sub(va), c = d.length();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    por(o.quadrada ? new THREE.BoxGeometry(r * 2, c, r * 2) : new THREE.CylinderGeometry(r, r, c, o.lados || 8), m, new THREE.Matrix4().compose(va.add(vb).multiplyScalar(.5), q, new THREE.Vector3(1, 1, 1)), o);
  }
  // fio com barriga
  function fio(a, b, barriga, m, r = .012) { const p = []; for (let i = 0; i <= 10; i++) { const t = i / 10; p.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - barriga * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t)); } por(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 12, r, 4), m, null, { sombra: false }); }
  return { bloco, cilindro, barra, fio };
}

// ---------- lotes: junta tudo que é parado e usa o mesmo material numa malha só ----------
// juntar: além disso, os materiais lisos viram uma malha só (cor, aspereza, metal e brilho próprio vão em cada vértice) e os
// letreiros parados dividem folhas grandes. A imagem é a mesma, com muito menos chamadas de desenho. Só serve se ninguém
// mexer depois na cor ou no desenho desses materiais.
export function criarLotes(cena, { juntar = false } = {}) {
  const lotes = new Map();
  // metros: a textura cobre tantos metros do mundo, sem esticar
  function por(geo, m, mx = null, { metros = 0, cor = null, sombra = true } = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(); if (mx) g.applyMatrix4(mx);
    if (!g.attributes.normal) g.computeVertexNormals();
    const p = g.attributes.position;
    if (metros) uvMetros(g, metros);
    else if (!g.attributes.uv) g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(p.count * 2), 2));
    if (m.vertexColors && !g.attributes.color) { const c = new THREE.Color(cor ?? 0xffffff), a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3)); }
    for (const k of Object.keys(g.attributes)) if (!["position", "normal", "uv", ...(m.vertexColors ? ["color"] : [])].includes(k)) g.deleteAttribute(k);
    const chave = m.uuid + sombra; if (!lotes.has(chave)) lotes.set(chave, { m, sombra, l: [] }); lotes.get(chave).l.push(g);
  }
  function fechar() { if (juntar) juntarLotes(lotes); for (const { m, sombra, l } of lotes.values()) { const o = new THREE.Mesh(mergeGeometries(l), m); o.castShadow = sombra && !m.isMeshBasicMaterial; o.receiveShadow = true; cena.add(o); l.forEach(g => g.dispose()); } lotes.clear(); }
  return { por, ...formas(por), fechar };
}

// Lotes separados por canto (regiao(x, z) devolve o nome do canto): o canto que não aparece na tela não é desenhado.
export function criarLotesPorCanto(cena, regiao, opcoes) {
  const cantos = new Map(), onde = new THREE.Box3(), c = new THREE.Vector3();
  function por(geo, m, mx = null, o) {
    if (mx) c.setFromMatrixPosition(mx); else onde.setFromBufferAttribute(geo.attributes.position).getCenter(c);
    const k = regiao(c.x, c.z); if (!cantos.has(k)) cantos.set(k, criarLotes(cena, opcoes)); cantos.get(k).por(geo, m, mx, o);
  }
  return { por, ...formas(por), fechar: () => cantos.forEach(l => l.fechar()) };
}

// Reescreve os lotes: vários materiais viram poucos (ver criarLotes).
function juntarLotes(lotes) {
  const novos = new Map(), placas = [], original = THREE.Material.prototype.onBeforeCompile, tinge = (g, c) => { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3)); };
  const guarda = (chave, faz, sombra, l) => { if (!novos.has(chave)) novos.set(chave, { m: faz(), sombra, l: [] }); novos.get(chave).l.push(...l); };
  for (const [k, { m, sombra, l }] of lotes) {
    if (m.transparent || m.vertexColors || m.flatShading || m.alphaTest || !m.depthWrite || m.polygonOffset || m.onBeforeCompile !== original) continue;
    if (m.type === "MeshStandardMaterial" && !["map", "normalMap", "bumpMap", "roughnessMap", "metalnessMap", "emissiveMap", "aoMap", "envMap"].some(t => m[t])) {
      const e = m.emissive.clone().multiplyScalar(m.emissiveIntensity), brilha = e.r + e.g + e.b > 0; lotes.delete(k);
      for (const g of l) { const n = g.attributes.position.count, rm = new Uint8Array(n * 4); tinge(g, m.color); for (let i = 0; i < n; i++) { rm[i * 4] = m.roughness * 255; rm[i * 4 + 1] = m.metalness * 255; } g.setAttribute("liso", new THREE.BufferAttribute(rm, 4, true)); if (brilha) { const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([e.r, e.g, e.b], i * 3); g.setAttribute("brilho", new THREE.BufferAttribute(a, 3)); } }
      guarda(`liso ${sombra} ${brilha} ${m.side} ${m.envMapIntensity}`, () => materialLiso(m, brilha), sombra, l);
    } else if (m.type === "MeshBasicMaterial" && !m.map) { lotes.delete(k); for (const g of l) tinge(g, m.color); guarda(`aceso ${m.side}`, () => new THREE.MeshBasicMaterial({ vertexColors: true, side: m.side }), false, l);
    } else if (m.type === "MeshBasicMaterial" && m.map.isCanvasTexture && m.map.wrapS === THREE.ClampToEdgeWrapping && m.map.repeat.equals({ x: 1, y: 1 }) && m.map.image.width <= 1024 && m.map.image.width * m.map.image.height <= 420000 && l.every(g => g.attributes.uv.array.every(v => v > -.001 && v < 1.001))) { lotes.delete(k); placas.push({ m, l }); }
  }
  // letreiros: em prateleiras, do mais alto para o mais baixo, com 8 px de borda repetida para as cores não vazarem de longe
  const L = 2048, P = 8; placas.sort((a, b) => b.m.map.image.height - a.m.map.image.height); let folha = null, x = 0, y = 0, alto = 0; const folhas = [];
  for (const p of placas) { const { width: w, height: h } = p.m.map.image, W = w + 2 * P, H = h + 2 * P; if (folha && x + W > L) { x = 0; y += alto; alto = 0; } if (!folha || y + H > L) { folha = { l: [], alt: 0 }; folhas.push(folha); x = y = alto = 0; } p.x = x + P; p.y = y + P; folha.l.push(p); alto = Math.max(alto, H); x += W; folha.alt = Math.max(folha.alt, y + alto); }
  folhas.forEach(({ l, alt }, i) => {
    const map = textura(tela(L, alt, (g) => { for (const { m, x, y } of l) { const c = m.map.image, { width: w, height: h } = c; g.drawImage(c, 0, 0, 1, h, x - P, y, P, h); g.drawImage(c, w - 1, 0, 1, h, x + w, y, P, h); g.drawImage(c, 0, 0, w, 1, x, y - P, w, P); g.drawImage(c, 0, h - 1, w, 1, x, y + h, w, P); g.drawImage(c, x, y); } }));
    for (const { m, x, y, l: gs } of l) { const { width: w, height: h } = m.map.image; for (const g of gs) { const uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, (x + uv.getX(k) * w) / L, 1 - (y + (1 - uv.getY(k)) * h) / alt); tinge(g, m.color); } guarda(`placas ${i} ${m.side}`, () => new THREE.MeshBasicMaterial({ map, vertexColors: true, side: m.side }), false, gs); }
  });
  for (const [k, v] of novos) lotes.set(k, v);
}
function materialLiso(m, brilha) {
  const n = new THREE.MeshStandardMaterial({ vertexColors: true, side: m.side, envMapIntensity: m.envMapIntensity });
  n.onBeforeCompile = (s) => {
    s.vertexShader = `attribute vec4 liso; varying vec2 vLiso; ${brilha ? "attribute vec3 brilho; varying vec3 vBrilho;" : ""}\n` + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>\n vLiso = liso.xy; ${brilha ? "vBrilho = brilho;" : ""}`);
    s.fragmentShader = `varying vec2 vLiso; ${brilha ? "varying vec3 vBrilho;" : ""}\n` + s.fragmentShader.replace("#include <roughnessmap_fragment>", "float roughnessFactor = vLiso.x;").replace("#include <metalnessmap_fragment>", "float metalnessFactor = vLiso.y;").replace("#include <emissivemap_fragment>", brilha ? "totalEmissiveRadiance += vBrilho;" : "");
  };
  n.customProgramCacheKey = () => "liso" + brilha; return n;
}

// ---------- céu e luz ----------
const PALETA = {
  //            alto       meio       horizonte  chão      sol: cor, força, altura, giro   ambiente: força  céu no ambiente
  manha:   { alto: 0x2f6fc4, meio: 0x79aee0, hor: 0xd9e8f2, sol: 0xfff0d8, f: 3.4, alt: 42, amb: .75, ev: 14.3 },
  tarde:   { alto: 0x4a74b8, meio: 0xd9a98c, hor: 0xffc884, sol: 0xffab5c, f: 4.4, alt: 13, amb: .85, ev: 12 },
  noite:   { alto: 0x050819, meio: 0x111734, hor: 0x33305a, sol: 0x8fa6e8, f: .28, alt: 48, amb: .34, ev: 4.6 },
  nublado: { alto: 0x8d9aa8, meio: 0xaab4bd, hor: 0xd3d8da, sol: 0xffffff, f: .9, alt: 60, amb: 1.05, ev: 12.4 },
  cinzaTarde: { alto: 0x6d7484, meio: 0x8f8f98, hor: 0xcbb9a8, sol: 0xffe2c4, f: .6, alt: 30, amb: .85, ev: 10.6 },
  noiteFechada: { alto: 0x0c0f1c, meio: 0x1b2034, hor: 0x3d3650, sol: 0x8fa0c8, f: .12, alt: 60, amb: .34, ev: 4.2 },
};
export const paletaDe = (hora, tempo) => ({ ...PALETA[tempo === "chuva" || tempo === "neve" ? { manha: "nublado", tarde: "cinzaTarde", noite: "noiteFechada" }[hora] : hora] });

// giro: de onde vem o sol, em graus a partir de -z (90 = direita). Devolve o que o lugar precisa para a névoa e a água.
export function ceuELuz(cena, renderer, { hora, tempo, giro = 60, alcance = 40, centro = [0, 0, -14], nevoa = .0022, lua = null, mudar = {} }) {
  const P = { ...paletaDe(hora, tempo), ...mudar }, noite = hora === "noite", fechado = tempo === "chuva" || tempo === "neve";
  const g = giro * Math.PI / 180, a = P.alt * Math.PI / 180, dir = new THREE.Vector3(Math.sin(g) * Math.cos(a), Math.sin(a), -Math.cos(g) * Math.cos(a));
  const u = {
    alto: { value: new THREE.Color(P.alto) }, meio: { value: new THREE.Color(P.meio) }, hor: { value: new THREE.Color(P.hor) }, corSol: { value: new THREE.Color(P.sol) }, dirSol: { value: dir },
    disco: { value: fechado || noite ? 0 : 1 }, nuvens: { value: fechado ? .9 : tempo === "nuvens" ? .62 : noite ? .3 : .42 }, claroNuvem: { value: noite ? .07 : hora === "tarde" ? .85 : 1 },
    estrelas: { value: noite && !fechado ? 1 : 0 }, semente: { value: giro * .37 }, lua: { value: new THREE.Vector4(0, -1, 0, 0) },
  };
  if (lua) { const e = lua.alt * Math.PI / 180, y = lua.giro * Math.PI / 180; u.lua.value.set(Math.sin(y) * Math.cos(e), Math.sin(e), -Math.cos(y) * Math.cos(e), lua.raio); }
  const m = new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: `varying vec3 d; void main(){ d = position; vec4 p = projectionMatrix * vec4(mat3(modelViewMatrix) * position, 1.); gl_Position = p.xyww; }`,
    fragmentShader: `varying vec3 d; uniform vec3 alto, meio, hor, corSol, dirSol; uniform float disco, nuvens, claroNuvem, estrelas, semente; uniform vec4 lua;
      float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 6; i++) { s += a * n(p); p = mat2(1.6,1.2,-1.2,1.6) * p; a *= .5; } return s; }
      void main(){
        vec3 v = normalize(d); float y = max(v.y, 0.);
        vec3 c = mix(hor, meio, smoothstep(0., .22, y)); c = mix(c, alto, smoothstep(.12, .75, y));
        float s = max(dot(v, dirSol), 0.);
        c += corSol * (pow(s, 6.) * .18 + pow(s, 60.) * .35) * disco;
        c += corSol * smoothstep(.99965, .9998, s) * 26. * disco;
        if (estrelas > 0.) { vec2 q = vec2(atan(v.x, v.z) * 90., v.y * 110.); vec2 i = floor(q); float r = h(i); vec2 o = fract(q) - vec2(.3 + .4 * h(i + 7.), .3 + .4 * h(i + 3.)); if (r > .965) c += vec3(.9,.95,1.) * smoothstep(.13, .0, length(o)) * (.4 + 2.2 * h(i + 1.)) * smoothstep(.05, .35, y); }
        if (lua.w > 0.) { float ang = acos(clamp(dot(v, lua.xyz), -1., 1.)) / lua.w; c += vec3(1.,.86,.62) * exp(-ang * 1.1) * .32; if (ang < 1.) { vec3 lx = normalize(cross(vec3(0,1,0), lua.xyz)); vec2 q = vec2(dot(v, lx), v.y - lua.y) / lua.w; float mares = fbm(q * 2.2 + 4.); c = vec3(1.,.9,.68) * (2.6 - 1.5 * smoothstep(.42, .62, mares)) * (1. - .25 * ang * ang) * smoothstep(1., .96, ang) + c * smoothstep(.96, 1., ang); } }
        if (v.y > .005) {
          vec2 p = v.xz / (v.y + .16) * 1.15 + semente; float f = fbm(p + fbm(p * .7) * .7), cob = smoothstep(1. - nuvens, 1.32 - nuvens * .72, f + .12);
          float luz = fbm(p + dirSol.xz * .22) ; vec3 cor = mix(mix(meio, hor, .35) * .82, mix(vec3(1.), corSol, .45) * 1.08, clamp(.55 + (f - luz) * 2.4 + pow(s, 4.) * .5, 0., 1.)) * claroNuvem;
          c = mix(c, cor, cob * smoothstep(.0, .16, v.y) * .9);
        }
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const domo = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), m); domo.frustumCulled = false; domo.renderOrder = -10; cena.add(domo);
  // o céu também ilumina: um mapa de ambiente feito dele
  const so = new THREE.Scene(), d2 = domo.clone(); so.add(d2); const chao = new THREE.Mesh(new THREE.CircleGeometry(40, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(P.hor).multiplyScalar(noite ? .3 : .32) })); chao.rotation.x = -Math.PI / 2; chao.position.y = -.6; so.add(chao);
  const disco = u.disco.value; u.disco.value = 0;
  const pm = new THREE.PMREMGenerator(renderer), alvo = pm.fromScene(so, 0, .1, 100); pm.dispose(); u.disco.value = disco;
  cena.environment = alvo.texture; cena.environmentIntensity = P.amb * (noite ? 4 : 1.35); cena.userData.descartar = () => alvo.dispose();
  const sol = new THREE.DirectionalLight(P.sol, P.f), cx = new THREE.Vector3(...centro);
  sol.position.copy(cx).addScaledVector(dir, 90); sol.target.position.copy(cx); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -alcance, right: alcance, top: alcance, bottom: -alcance, near: 1, far: 220 }); sol.shadow.bias = -.0006; sol.shadow.normalBias = .06; sol.shadow.radius = 2.5;
  cena.add(sol, sol.target);
  const corNevoa = new THREE.Color(P.hor).lerp(new THREE.Color(P.meio), .35);
  cena.fog = new THREE.FogExp2(corNevoa, fechado ? nevoa * 2.6 : nevoa); cena.background = null;
  return { P, sol, dir, ev: P.ev, noite, fechado, corNevoa, u };
}

// Lugar comprido: o mapa de sombra do sol anda com quem joga ao longo de z, de 4 em 4 m, a partir do centro dado em ceuELuz
export function solSegue(cena, { sol, dir }, ate) {
  const c = sol.target.position.clone(), de = c.z, f = new THREE.Vector3();
  cena.onBeforeRender = (r, _, cam) => { if (!r.shadowMap.needsUpdate) return; cam.getWorldDirection(f); c.z = THREE.MathUtils.clamp(de + Math.round((cam.matrixWorld.elements[14] + Math.sign(f.z) * 16 - 14 - de) / 4) * 4, de, ate); if (c.z === sol.target.position.z) return; sol.target.position.copy(c); sol.position.copy(c).addScaledVector(dir, 90); sol.updateMatrixWorld(); sol.target.updateMatrixWorld(); };
}

// ---------- vento nas folhas e panos ----------
export function aoVento(m, forca) {
  m.onBeforeCompile = (s) => {
    s.uniforms.tempo = TEMPO;
    s.vertexShader = "uniform float tempo;\n" + s.vertexShader.replace("#include <project_vertex>", `
      vec4 _w = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
        _w = instanceMatrix * _w;
      #endif
      float _f = sin(_w.x * .7 + tempo * 1.3) * .6 + sin(_w.z * 1.1 + tempo * 2.1 + _w.y) * .4;
      transformed.xz += _f * ${forca.toFixed(3)} * smoothstep(1., 5., _w.y);
      #include <project_vertex>`);
    // a folha é um cartão dos dois lados com a normal da copa: sem isto, metade delas ficaria escura
    s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", THREE.ShaderChunk.normal_fragment_begin.replace("gl_FrontFacing ? 1.0 : - 1.0", "1.0"));
  };
  return m;
}

// ---------- árvores ----------
export const FOLHAS = {
  sakura: { cores: ["#fff4f7", "#ffe3ec", "#fbcfdd", "#f7bccf"], tinta: [0xffffff, 0xffeef3, 0xffe2ea] },
  momiji: { cores: ["#d8301c", "#e8502a", "#b81f18", "#f07a2c"], tinta: [0xffffff, 0xffd9b0, 0xffb9a0, 0xffe7a0] },
  verde: { cores: ["#5f8f3a", "#7aa648", "#466f2c", "#94b85c"], tinta: [0xffffff, 0xdfeccf, 0xcfe0c0] },
  broto: { cores: ["#8fb95a", "#a9cc6e", "#7aa648", "#c3dc8a"], tinta: [0xffffff, 0xf3ffd9] },
  ginkgo: { cores: ["#f0c42c", "#e3ad1e", "#f7d95a", "#cf9a1c"], tinta: [0xffffff, 0xfff0c0, 0xffe39a] },
  seca: { cores: ["#b07a3a", "#c98f45", "#8f5f2c", "#d9a75a"], tinta: [0xffffff, 0xffe6c0] },
  pinho: { cores: ["#2f5a36", "#3f6f42", "#24472b", "#4f7f4a"], tinta: [0xffffff, 0xe0ecd8] },
  neve: { cores: ["#ffffff", "#eef4fa", "#dfe9f3", "#f7fbff"], tinta: [0xffffff] },
  azul: { cores: ["#6fb0ff", "#3d86ff", "#a9d0ff", "#2f6cf0"], tinta: [0xffffff] },
};
const cacheFolha = {};
export function texFolha(tipo) {
  if (cacheFolha[tipo]) return cacheFolha[tipo];
  const r = gerador(tipo.length * 991 + 5), rnd = (a, b) => a + r() * (b - a), { cores } = FOLHAS[tipo], N = 256;
  const c = tela(N, N, (g) => {
    const quantas = { sakura: 34, momiji: 30, pinho: 26, azul: 26, neve: 40 }[tipo] || 175;
    const miuda = !["sakura", "momiji", "pinho", "azul", "neve"].includes(tipo); // folhas verdes: miúdas e muitas
    for (let i = 0; i < quantas; i++) {
      const a = rnd(0, 6.28), d = Math.sqrt(r()) * 96, x = N / 2 + Math.cos(a) * d, y = N / 2 + Math.sin(a) * d, cor = cores[r() * cores.length | 0], s = rnd(.75, 1.2) * (miuda ? .56 : 1);
      g.save(); g.translate(x, y); g.rotate(rnd(0, 6.28)); g.scale(s, s * rnd(.6, 1)); g.fillStyle = cor;
      if (tipo === "sakura") { for (let k = 0; k < 5; k++) { g.rotate(1.2566); g.beginPath(); g.ellipse(0, -11, 7.5, 11, 0, 0, 7); g.fill(); } g.fillStyle = "#e98aa8"; g.beginPath(); g.arc(0, 0, 3.4, 0, 7); g.fill(); }
      else if (tipo === "momiji") { for (let k = -2; k <= 2; k++) { g.save(); g.rotate(k * .72); g.beginPath(); g.moveTo(-3.4, 0); g.quadraticCurveTo(-5, -12, 0, k ? -20 : -26); g.quadraticCurveTo(5, -12, 3.4, 0); g.fill(); g.restore(); } }
      else if (tipo === "pinho") { g.strokeStyle = cor; g.lineWidth = 1.9; for (let k = 0; k < 15; k++) { const b = rnd(-1.3, 1.3); g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(b) * 34, -Math.cos(b) * 34); g.stroke(); } }
      else if (tipo === "azul") { g.beginPath(); g.arc(0, 0, rnd(6, 10), 0, 7); g.fill(); }
      else if (tipo === "neve") { g.beginPath(); g.ellipse(0, 0, 21, 13, 0, 0, 7); g.fill(); }
      else { g.beginPath(); g.ellipse(0, -9, 7, 15, 0, 0, 7); g.fill(); g.strokeStyle = "rgba(255,255,220,.22)"; g.beginPath(); g.moveTo(0, 4); g.lineTo(0, -22); g.stroke(); }
      g.restore();
    }
  });
  // o transparente leva a cor média das folhas: sem isso, de longe a borda delas fica preta
  const im = c.getContext("2d").getImageData(0, 0, N, N).data, media = [0, 0, 0]; let soma = 0;
  for (let i = 0; i < im.length; i += 4) if (im[i + 3] > 200) { for (let k = 0; k < 3; k++) media[k] += im[i + k]; soma++; }
  for (let i = 0; i < im.length; i += 4) if (im[i + 3] < 200) for (let k = 0; k < 3; k++) im[i + k] = media[k] / soma;
  const t = new THREE.DataTexture(new Uint8Array(im), N, N); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true;
  return cacheFolha[tipo] = t;
}
// Uma árvore modelo: galhos que se dividem e tufos de folhas nas pontas. forma: sakura (larga), alta, bordo, pinho.
export function moldeDeArvore(forma, semente, densidade) {
  const r = gerador(semente), rnd = (a, b) => a + r() * (b - a), tubos = [], pontas = [];
  const Y = new THREE.Vector3(0, 1, 0);
  function galho(p, d, c, raio, nivel) {
    const passos = nivel < 2 ? 3 : 2; let a = p.clone(), dir = d.clone(), r0 = raio;
    for (let i = 0; i < passos; i++) {
      dir.add(new THREE.Vector3(rnd(-.22, .22), rnd(-.08, .14), rnd(-.22, .22))).normalize();
      const b = a.clone().addScaledVector(dir, c / passos), r1 = r0 * .84, g = new THREE.CylinderGeometry(r1, nivel || i ? r0 : r0 * 1.45, a.distanceTo(b) * 1.04, nivel < 2 ? 9 : 5, 1, true); // o pé do tronco se abre
      g.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(Y, dir), new THREE.Vector3(1, 1, 1))); tubos.push(g);
      a = b; r0 = r1; if (nivel >= 2) pontas.push(a.clone());
    }
    if (nivel >= 4 || c < .35) { pontas.push(a); return; }
    const n = nivel === 0 ? (forma === "sakura" ? 5 : 4) : r() < .5 ? 3 : 2, giro = rnd(0, 6.28);
    for (let i = 0; i < n; i++) {
      const ang = giro + i / n * 6.28 + rnd(-.4, .4), abre = forma === "sakura" ? rnd(.75, 1.15) : forma === "bordo" ? rnd(.6, 1.05) : rnd(.35, .75);
      const eixo = new THREE.Vector3(Math.cos(ang), 0, Math.sin(ang)), nd = dir.clone().multiplyScalar(Math.cos(abre)).addScaledVector(eixo, Math.sin(abre)); nd.y += forma === "sakura" ? .06 : .16; nd.normalize();
      galho(a, nd, c * rnd(.66, .84), r0 * .72, nivel + 1);
    }
  }
  if (forma === "pinho") { // pinheiro japonês: tronco torto e nuvens achatadas de agulhas
    let a = new THREE.Vector3(), dir = new THREE.Vector3(rnd(-.2, .2), 1, rnd(-.2, .2)).normalize();
    for (let i = 0; i < 7; i++) { const b = a.clone().addScaledVector(dir, .95), r0 = .2 - i * .024, g = new THREE.CylinderGeometry(r0 - .02, r0, 1, 8, 1, true); g.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(Y, dir), new THREE.Vector3(1, 1, 1))); tubos.push(g); a = b;
      dir.set(dir.x + rnd(-.45, .45), 1, dir.z + rnd(-.45, .45)).normalize();
      if (i > 1) { const ang = i * 2.4 + rnd(-.5, .5), alcance = (7.4 - i) * .42, q = a.clone().add(new THREE.Vector3(Math.cos(ang) * alcance, rnd(.05, .35), Math.sin(ang) * alcance)); const v = q.clone().sub(a), g2 = new THREE.CylinderGeometry(.035, .075, v.length(), 5, 1, true); g2.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(q).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(Y, v.normalize()), new THREE.Vector3(1, 1, 1))); tubos.push(g2);
        for (let k = 0; k < 9; k++) { const w = rnd(0, 6.28), e = Math.sqrt(r()) * 1.05; pontas.push(q.clone().add(new THREE.Vector3(Math.cos(w) * e, rnd(-.05, .22) + (1 - e) * .2, Math.sin(w) * e))); } } }
    for (let k = 0; k < 10; k++) pontas.push(a.clone().add(new THREE.Vector3(rnd(-.7, .7), rnd(-.1, .4), rnd(-.7, .7))));
  } else if (forma === "cedro") { // cedro japonês: tronco reto e copa em cone, cheia até perto do chão
    for (let i = 0; i < 5; i++) { const g = new THREE.CylinderGeometry(.2 - i * .036, .24 - i * .036, 1.72, 8, 1, true); g.translate(0, .84 + i * 1.68, 0); tubos.push(g); }
    for (let i = 0; i < 26; i++) { const y = 1.5 + i * .27, R = (1 - y / 8.9) * 1.75 + .1, giro = i * 2.4; for (let k = 0; k < 6; k++) { const a = giro + k * 1.047 + rnd(-.3, .3), d = R * rnd(.45, 1); pontas.push(new THREE.Vector3(Math.cos(a) * d, y - d * .28 + rnd(-.1, .1), Math.sin(a) * d)); } }
  } else galho(new THREE.Vector3(), Y.clone(), { sakura: 1.7, bordo: 1.5, alta: 2.9 }[forma], { sakura: .24, bordo: .15, alta: .24 }[forma], 0);
  const tronco = mergeGeometries(tubos.map(g => g.toNonIndexed()));
  // cartões de folhas
  const centro = pontas.reduce((s, p) => s.add(p), new THREE.Vector3()).divideScalar(pontas.length), raio = Math.max(...pontas.map(p => p.distanceTo(centro)));
  const quantos = Math.round((forma === "pinho" ? 230 : 460) * densidade), pos = [], nor = [], uv = [], cor = [], idx = [], v = new THREE.Vector3(), nn = new THREE.Vector3(), q = new THREE.Quaternion();
  for (let i = 0; i < quantos; i++) {
    const p = pontas[r() * pontas.length | 0].clone().add(v.set(rnd(-1, 1), rnd(-.8, .8), rnd(-1, 1)).multiplyScalar(forma === "pinho" ? .16 : .34)), t = (forma === "pinho" ? rnd(.42, .62) : rnd(.55, .95));
    q.setFromEuler(new THREE.Euler(rnd(-.9, .9) + (forma === "pinho" ? -1.3 : 0), rnd(0, 6.28), rnd(0, 6.28), "YXZ")); nn.copy(p).sub(centro); const fundo = Math.min(1, nn.length() / raio); nn.normalize().multiplyScalar(.85); nn.y += .45; nn.normalize();
    const luz = .62 + .38 * fundo * (.75 + .25 * nn.y) + rnd(-.05, .05), b = pos.length / 3;
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v.set(x * t / 2, y * t / 2, 0).applyQuaternion(q).add(p); pos.push(v.x, v.y, v.z); nor.push(nn.x, nn.y, nn.z); uv.push((x + 1) / 2, (y + 1) / 2); cor.push(luz, luz, luz); }
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  const folhas = new THREE.BufferGeometry(); folhas.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); folhas.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); folhas.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); folhas.setAttribute("color", new THREE.Float32BufferAttribute(cor, 3)); folhas.setIndex(idx);
  return { tronco, folhas };
}
// lugares: [[x, y, z, escala, giro?]]. folha: chave de FOLHAS ou null (galhos nus). brilho: folhas que acendem (luzes de inverno).
export function arvores(cena, lugares, { forma = "alta", folha = "verde", semente = 1, densidade = 1, moldes = 3, casca = 0x5a4a3d, brilho = 0, luzPropria = .06 } = {}) {
  const r = gerador(semente * 77 + 3), M = new THREE.Matrix4(), corI = new THREE.Color();
  const mc = mat(casca, .95, 0, { flatShading: false });
  const mf = folha && (brilho ? new THREE.MeshBasicMaterial({ map: texFolha(folha), alphaTest: .22, side: THREE.DoubleSide, vertexColors: true, color: new THREE.Color(1, 1, 1).multiplyScalar(brilho) })
    : aoVento(new THREE.MeshStandardMaterial({ map: texFolha(folha), alphaTest: .42, side: THREE.DoubleSide, vertexColors: true, roughness: .85, emissive: 0xffffff, emissiveMap: texFolha(folha), emissiveIntensity: luzPropria }), .05));
  for (let k = 0; k < moldes; k++) {
    const meus = lugares.filter((_, i) => i % moldes === k); if (!meus.length) continue;
    const { tronco, folhas } = moldeDeArvore(forma, semente * 131 + k * 17, densidade);
    const a = new THREE.InstancedMesh(tronco, mc, meus.length), b = mf ? new THREE.InstancedMesh(folhas, mf, meus.length) : null;
    meus.forEach(([x, y, z, e = 1, g = r() * 6.28], i) => { M.copy(matriz(x, y - .05, z, 0, g, 0, e, e * (.92 + r() * .16), e)); a.setMatrixAt(i, M); b?.setMatrixAt(i, M); b?.setColorAt(i, corI.set(FOLHAS[folha].tinta[r() * FOLHAS[folha].tinta.length | 0])); });
    for (const o of [a, b]) if (o) { o.castShadow = o.receiveShadow = true; if (brilho && o === b) o.castShadow = false; o.computeBoundingSphere(); cena.add(o); }
  }
}
// Arbustos de canteiro, feitos de folhas de verdade em volta de um miolo escuro. lugares: [[x, y, z, raio, altura?]]; flor: cor das flores, ou null.
export function arbustos(cena, lugares, { folha = "verde", flor = null, semente = 3, luzPropria = .06 } = {}) {
  const r = gerador(semente * 41 + 7), rnd = (a, b) => a + r() * (b - a), v = new THREE.Vector3(), n = new THREE.Vector3(), q = new THREE.Quaternion();
  const copa = (quantas, tam, sai) => { const pos = [], nor = [], uv = [], cor = [], idx = []; for (let i = 0; i < quantas; i++) { const a = i * 2.39996, y = (i + .5) / quantas, e = Math.sqrt(1 - y * y); n.set(Math.cos(a) * e, y, Math.sin(a) * e); const c = n.clone().multiplyScalar(sai * rnd(.9, 1.05)), luz = .5 + .5 * y + rnd(-.06, .06), b = pos.length / 3, t = tam * rnd(.8, 1.2); q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), v.copy(n).add(new THREE.Vector3(rnd(-.7, .7), rnd(-.4, .7), rnd(-.7, .7))).normalize());
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v.set(x * t / 2, z * t / 2, 0).applyQuaternion(q).add(c); pos.push(v.x, Math.max(0, v.y), v.z); nor.push(n.x * .8, n.y * .8 + .4, n.z * .8); uv.push((x + 1) / 2, (z + 1) / 2); cor.push(luz, luz, luz); } idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    const g = new THREE.BufferGeometry(); for (const [k, l, m] of [["position", pos, 3], ["normal", nor, 3], ["uv", uv, 2], ["color", cor, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(l, m)); g.setIndex(idx); return g; };
  const mf = (tipo, c = 0xffffff) => aoVento(new THREE.MeshStandardMaterial({ map: texFolha(tipo), color: c, alphaTest: .4, side: THREE.DoubleSide, vertexColors: true, roughness: .85, emissive: c, emissiveMap: texFolha(tipo), emissiveIntensity: luzPropria }), .012);
  const partes = [[new THREE.IcosahedronGeometry(.86, 2), mat(folha === "neve" ? 0xdfe8f0 : 0x2c4420, 1)], [copa(150, .52, .9), mf(folha)], ...(flor ? [[copa(46, .3, 1), mf("sakura", flor)]] : [])], c = new THREE.Color();
  const mats = lugares.map(([x, y, z, e, h = e * .8]) => matriz(x, y, z, 0, rnd(0, 6.28), 0, e, h, e)), tons = lugares.map(() => rnd(.82, 1.12));
  for (const [g, m] of partes) { const o = new THREE.InstancedMesh(g, m, lugares.length); mats.forEach((k, i) => { o.setMatrixAt(i, k); o.setColorAt(i, c.setScalar(tons[i])); }); o.castShadow = o.receiveShadow = true; o.computeBoundingSphere(); cena.add(o); }
}
// Copa de longe: morro ou mata vista a distância, sem folhas soltas.
let texCopa = null;
export function mata(cena, lugares, cores, semente = 9) {
  const r = gerador(semente), rnd = (a, b) => a + r() * (b - a), geo = new THREE.IcosahedronGeometry(1, lugares.length > 100 ? 2 : 3), p = geo.attributes.position, v = new THREE.Vector3();
  const mexe = new Map(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = v.toArray().map(x => x.toFixed(2)).join(); if (!mexe.has(k)) mexe.set(k, rnd(.8, 1.16)); v.multiplyScalar(mexe.get(k)); p.setXYZ(i, v.x, v.y, v.z); } geo.computeVertexNormals();
  // luz macia de copa, e não de pedra: a normal fica entre a da face e a que sai do centro; as folhas vêm de uma textura salpicada
  const nn = geo.attributes.normal, u = new THREE.Vector3(), uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); u.fromBufferAttribute(nn, i).multiplyScalar(.3).add(v).normalize(); nn.setXYZ(i, u.x, u.y, u.z); uv.setXY(i, uv.getX(i) * 5, uv.getY(i) * 2.5); }
  texCopa ||= textura(tela(256, 256, (g) => { const q = gerador(5); g.fillStyle = "#c4c4c4"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { const c = 120 + q() * 135 | 0, x = q() * 256, y = q() * 256; g.fillStyle = `rgb(${c},${c},${c})`; for (const a of [0, -256, 256]) for (const b of [0, -256, 256]) { if (x + a < -8 || x + a > 264 || y + b < -8 || y + b > 264) continue; g.beginPath(); g.ellipse(x + a, y + b, 4.5, 2.4, q() * 3, 0, 7); g.fill(); } } }), true);
  const o = new THREE.InstancedMesh(geo, mat(0xffffff, 1, 0, { map: texCopa }), lugares.length), c = new THREE.Color();
  lugares.forEach(([x, y, z, e], i) => { o.setMatrixAt(i, matriz(x, y, z, 0, rnd(0, 6), 0, e, e * rnd(.7, 1.05), e)); o.setColorAt(i, c.set(cores[r() * cores.length | 0]).multiplyScalar(rnd(.85, 1.1))); });
  o.receiveShadow = true; cena.add(o); return o;
}

// Tufos de capim em volta de onde se anda. aceita(x, z) diz onde nasce.
export function capim(cena, n, [x0, x1, z0, z1], chao, aceita, cores, { alto = .16, semente = 6 } = {}) {
  const r = gerador(semente * 19), p = [], nn = [], cor = [];
  for (let k = 0; k < 7; k++) { const a = r() * 6.28, d = r() * .09, x = Math.cos(a) * d, z = Math.sin(a) * d, g = r() * 3.14, h = .6 + r() * .6, dx = Math.cos(g) * .007, dz = Math.sin(g) * .007, ix = (r() - .5) * .5, iz = (r() - .5) * .5; p.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x + ix * h * .4, h, z + iz * h * .4); for (let i = 0; i < 3; i++) nn.push(0, 1, 0); cor.push(.55, .55, .55, .55, .55, .55, 1.15, 1.15, 1.15); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nn, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(cor, 3));
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, side: THREE.DoubleSide }); m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", THREE.ShaderChunk.normal_fragment_begin.replace("gl_FrontFacing ? 1.0 : - 1.0", "1.0")); };
  const o = new THREE.InstancedMesh(g, m, n), c = new THREE.Color(); let i = 0;
  for (let t = 0; t < n * 6 && i < n; t++) { const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0); if (!aceita(x, z)) continue; const e = .8 + r() * 1.2; o.setMatrixAt(i, matriz(x, chao(x, z) - .01, z, 0, r() * 6.28, 0, e, alto * (.5 + r()), e)); o.setColorAt(i, c.set(cores[r() * cores.length | 0])); i++; }
  o.count = i; o.receiveShadow = true; o.frustumCulled = false; cena.add(o);
}

// ---------- partículas que caem: pétalas, folhas e neve (posição só depende do tempo); a chuva está em chuva.js ----------
export function caindo(cena, tipo, { n = 700, area = [36, 12, 36], centro = [0, 0, -12], segue = false } = {}) { // segue: cai em volta da câmera, preso ao mundo, onde quer que ela vá
  const r = gerador(tipo.length * 71 + n);
  const geo = new THREE.InstancedBufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); geo.setIndex([0, 1, 2, 0, 2, 3]);
  const s = new Float32Array(n * 4); for (let i = 0; i < s.length; i++) s[i] = r(); geo.setAttribute("sorte", new THREE.InstancedBufferAttribute(s, 4)); geo.instanceCount = n;
  const V = { petala: { cai: .75, tam: .034, cor: 0xffdbe6, luz: 1 }, folha: { cai: .8, tam: .07, cor: 0xd8431f, luz: .9 }, neve: { cai: 1.05, tam: .028, cor: 0xffffff, luz: 1 } }[tipo];
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { tempo: TEMPO, cor: { value: new THREE.Color(V.cor) }, luz: { value: V.luz }, area: { value: new THREE.Vector3(...area) }, centro: { value: new THREE.Vector3(...centro) } },
    vertexShader: `attribute vec4 sorte; uniform float tempo; uniform vec3 area, centro; varying vec2 q; varying float a;
      void main(){ q = position.xy; float v = ${V.cai.toFixed(2)} * (.75 + .5 * sorte.w), t = tempo * v + sorte.y * area.y;
        vec3 p = vec3((sorte.x - .5) * area.x, area.y - mod(t, area.y), (sorte.z - .5) * area.z);
        p.x += sin(tempo * (.8 + sorte.w) + sorte.x * 40.) * .5; p.z += cos(tempo * (.6 + sorte.x) + sorte.z * 40.) * .4;
        ${segue ? "p = cameraPosition + mod(p - cameraPosition, area) - area * vec3(.5, .4, .5);" : "p += centro;"} vec4 mv = viewMatrix * vec4(p, 1.); a = smoothstep(.4, 1.6, -mv.z);
        float g = tempo * (1.5 + sorte.w * 2.) + sorte.x * 9.; vec2 e = position.xy * ${V.tam.toFixed(3)} * (.7 + .7 * sorte.w); e.x *= ${tipo === "neve" ? "1." : "(.35 + .65 * abs(cos(g)))"}; mv.xy += mat2(cos(g), -sin(g), sin(g), cos(g)) * e;
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 cor; uniform float luz; varying vec2 q; varying float a;
      void main(){ float o = ${tipo === "neve" ? "smoothstep(.5, .2, length(q)) * .9" : "smoothstep(.5, .42, length(q * vec2(1.25, 1.)))"}; if (o < .02) discard; gl_FragColor = vec4(cor * luz, o * a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const o = new THREE.Mesh(geo, m); o.frustumCulled = false; o.renderOrder = 5; cena.add(o);
  return { claridade(v) { m.uniforms.luz.value = V.luz * v; } };
}

// ---------- água: espelho plano ----------
// Redesenha a cena vista por baixo (criarReflexo, em chuva.js, que também faz o chão molhado). ondas: 1 = mar.
export function espelho(cena, geo, y, { cor = 0x1d3b3a, ondas = .25, forca = 1, escala = 1, res = 1024, luz = null, dirSol = null, opacidade = 1 } = {}) {
  const { alvo, mt, refletir } = criarReflexo(cena, y, { res });
  const m = new THREE.ShaderMaterial({ transparent: opacidade < 1, fog: false,
    uniforms: { mapa: { value: alvo.texture }, mt: { value: mt }, tempo: TEMPO, cor: { value: new THREE.Color(cor) }, corNevoa: { value: cena.fog.color }, dens: { value: cena.fog.density }, luz: { value: luz ? new THREE.Color(luz) : new THREE.Color(0) }, dirSol: { value: dirSol || new THREE.Vector3(0, 1, 0) } },
    vertexShader: `uniform mat4 mt; varying vec4 u; varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; u = mt * p; gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: `uniform sampler2D mapa; uniform float tempo, dens; uniform vec3 cor, corNevoa, luz, dirSol; varying vec4 u; varying vec3 w;
      float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      float perto; float onda(vec2 p){ return n(p * vec2(.5, .9) + tempo * vec2(.35, .25)) * .62 + n(p * vec2(1.4, 2.3) - tempo * vec2(.4, .6)) * .28 + n(p * 5.1 + tempo * vec2(.8, -.5)) * .1 * perto; }
      void main(){
        vec3 v = cameraPosition - w; float dist = length(v); v /= dist; perto = 1. / (1. + dist * .12); vec2 p = w.xz * ${escala.toFixed(3)};
        float e = .06; float a = onda(p), k = ${ondas.toFixed(3)} / (1. + dist * .012); vec2 g = vec2(onda(p + vec2(e, 0.)) - a, onda(p + vec2(0., e)) - a) / e * k;
        vec3 nn = normalize(vec3(-g.x, 1., -g.y));
        vec2 q = u.xy / u.w + g * .32; q.y = min(q.y, .995);
        vec3 r = texture2D(mapa, q).rgb;
        float f = .04 + .96 * pow(1. - max(dot(v, nn), 0.), 4.); f = clamp(f * ${forca.toFixed(2)}, 0., 1.);
        vec3 c = mix(cor, r, f); c += luz * pow(max(dot(reflect(-v, nn), dirSol), 0.), 380.) * 9.; float nv = 1. - exp(-dens * dens * dist * dist); gl_FragColor = vec4(mix(c, corNevoa, nv), ${opacidade.toFixed(2)});
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const o = new THREE.Mesh(geo, m); o.position.y = y; cena.add(o);
  let esconder = [o];
  return { o, refletir: (r, camera) => refletir(r, camera, esconder), esconde: (...l) => { esconder = [o, ...l]; }, descartar: () => alvo.dispose() };
}

// ---------- gente (gente.js): os bonecos, o andar e o jeito de cada um ----------
export { corpoDe, pessoa, gente, roupa, QUIMONOS } from "../gente.js";
const geoTorno = (pts, lados = 9) => new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), lados);

// ---------- coisas japonesas que aparecem em mais de um lugar ----------
// Telhado curvo de templo: quatro águas com as pontas levantadas. w, d: beiral; h: altura.
export function telhado(w, d, h, { bico = .35, topo = .28, passos = 10 } = {}) {
  const pos = [], idx = [], N = passos;
  // as quatro águas se encontram numa cumeeira ao longo de x
  const f = (ax) => {
    const b = pos.length / 3, comp = ax % 2 ? d : w, cum = w * topo;
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
      const v = j / N, u = i / N * 2 - 1, y = Math.pow(v, 1.5) * h + Math.pow(Math.abs(u), 5) * bico * (1 - v) * (1 - v); let x, z;
      if (ax % 2 === 0) { x = u * (w / 2 * (1 - v) + cum / 2 * v); z = d / 2 * (1 - v); if (ax === 2) { x = -x; z = -z; } }
      else { z = -u * d / 2 * (1 - v); x = w / 2 * (1 - v) + cum / 2 * v; if (ax === 3) { x = -x; z = -z; } }
      pos.push(x, y, z);
    }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const p = b + j * (N + 1) + i; idx.push(p, p + 1, p + N + 2, p, p + N + 2, p + N + 1); }
  };
  for (let a = 0; a < 4; a++) f(a);
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// Portal torii. alt: altura; o vão é proporcional.
export function torii(L, x, y, z, alt, giro, M) {
  const g = matriz(x, y, z, 0, giro, 0), k = alt / 4, por = (geo, m, mx) => L.por(geo, m, g.clone().multiply(mx)), cil = (r0, r1, h) => new THREE.CylinderGeometry(r0, r1, h, 14);
  for (const s of [-1, 1]) { por(cil(.15 * k, .18 * k, 3.6 * k), M.vermelho, matriz(s * 1.42 * k, 1.8 * k, 0, 0, 0, s * .03)); por(cil(.21 * k, .23 * k, .42 * k), M.preto, matriz(s * 1.47 * k, .21 * k, 0)); }
  por(new THREE.BoxGeometry(3.5 * k, .2 * k, .13 * k), M.vermelho, matriz(0, 2.92 * k, 0)); por(new THREE.BoxGeometry(.16 * k, .5 * k, .11 * k), M.vermelho, matriz(0, 3.27 * k, 0));
  for (const [w, h, yy, d, m] of [[4.05, .22, 3.62, .26, M.vermelho], [4.4, .16, 3.8, .36, M.preto]]) { const b = new THREE.BoxGeometry(w * k, h * k, d * k, 12, 1, 1), p = b.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / (w * k / 2); p.setY(i, p.getY(i) + u * u * u * u * .2 * k); } b.computeVertexNormals(); por(b, m, matriz(0, yy * k, 0)); }
}
// Lanterna de papel (chochin). Devolve a posição, para virar ponto de luz.
export function texLanterna(texto, fundo = "#fff1d0", tinta = "#1c1511", faixa = "#b3261e") {
  return textura(tela(256, 256, (g, w, h) => {
    g.fillStyle = fundo; g.fillRect(0, 0, w, h); g.fillStyle = faixa; g.fillRect(0, 0, w, 26); g.fillRect(0, h - 26, w, 26);
    g.fillStyle = tinta; g.textAlign = "center"; g.textBaseline = "middle"; const n = [...texto].length, t = Math.min(84, 190 / n);
    for (const cx of [64, 192]) [...texto].forEach((l, i) => { g.font = `700 ${t}px ${MINCHO}`; g.fillText(l, cx, h / 2 + (i - (n - 1) / 2) * t * 1.02); });
    g.strokeStyle = "rgba(90,50,20,.28)"; g.lineWidth = 2; for (let y = 34; y < h - 26; y += 12) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  }));
}
export const juntar = (l) => mergeGeometries(l.map(g => g.index ? g.toNonIndexed() : g));
// Fechada em cima e embaixo: quem passa por baixo não vê o avesso. grande: mais lados e curva macia, para as dos portões.
export function geoLanterna(r, h, grande = false) {
  const pts = [[r * .55, 0], [r * .8, h * .06], [r, h * .28], [r, h * .72], [r * .8, h * .94], [r * .55, h]], tampa = (y, giro) => { const g = new THREE.CircleGeometry(r * .55, grande ? 40 : 16).rotateX(giro).translate(0, y, 0), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, .02, y ? .98 : .02); return g; };
  const curva = grande ? new THREE.CatmullRomCurve3(pts.map(([a, b]) => new THREE.Vector3(a, b, 0))) : null;
  return mergeGeometries([geoTorno(grande ? Array.from({ length: 21 }, (_, i) => { const p = curva.getPoint(i / 20); return [p.x, p.y]; }) : pts, grande ? 40 : 16), tampa(0, Math.PI / 2), tampa(h, -Math.PI / 2)]);
}
// O fundo das lanternas dos portões, que se vê ao passar por baixo: aro dourado e um dragão entalhado em madeira.
let texDragao = null;
export function fundoDeLanterna(L, x, y, z, r, { ouro, escuro }) {
  texDragao ||= textura(tela(256, 256, (g) => {
    g.fillStyle = "#2c1a12"; g.fillRect(0, 0, 256, 256); g.lineCap = "round"; const q = gerador(9);
    for (let i = 0; i < 40; i++) { const a = q() * 6.28, d = 30 + q() * 85; g.strokeStyle = `rgba(${q() < .5 ? "120,74,44" : "20,10,6"},.8)`; g.lineWidth = 5; g.beginPath(); g.arc(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 7 + q() * 9, a, a + 4); g.stroke(); } // nuvens
    const p = (t) => { const a = t * 7.6 + .6, d = 96 - t * 74; return [128 + Math.cos(a) * d, 128 + Math.sin(a) * d]; }; for (const [cor, l] of [["#150a06", 32], ["#8a5a35", 23], ["#b27a49", 10]]) for (let i = 0; i < 90; i++) { const [a, b] = p(i / 90), w = l * (.25 + .75 * Math.sin(Math.min(1, i / 60) * 1.57)); g.fillStyle = cor; g.beginPath(); g.arc(a, b, w / 2, 0, 7); g.fill(); }
    g.fillStyle = "#c08a55"; g.beginPath(); g.ellipse(128, 126, 25, 19, .5, 0, 7); g.fill(); g.fillStyle = "#150a06"; for (const s of [-1, 1]) { g.beginPath(); g.arc(128 + s * 9, 122, 3.6, 0, 7); g.fill(); g.strokeStyle = "#c08a55"; g.lineWidth = 4; g.beginPath(); g.moveTo(128 + s * 12, 112); g.quadraticCurveTo(128 + s * 30, 100, 128 + s * 26, 82); g.stroke(); }
  }));
  L.cilindro(x, y - .2, z, r * .62, r * .58, .24, escuro, { lados: 32 }); L.por(new THREE.TorusGeometry(r * .54, r * .055, 8, 36).rotateX(Math.PI / 2), ouro, matriz(x, y - .21, z)); L.por(new THREE.CircleGeometry(r * .5, 32).rotateX(Math.PI / 2), mat(0xffffff, .8, 0, { map: texDragao }), matriz(x, y - .215, z));
}
export function letreiro(linhas, { w = 512, h = 160, fundo = "#f4efe2", cor = "#1a1a1a", emPe = false, fonte = JP, borda = null } = {}) {
  return textura(tela(w, h, (g) => {
    g.fillStyle = fundo; g.fillRect(0, 0, w, h); if (borda) { g.strokeStyle = borda; g.lineWidth = Math.min(w, h) * .06; g.strokeRect(0, 0, w, h); }
    g.fillStyle = cor; g.textAlign = "center"; g.textBaseline = "middle";
    if (emPe) { const l = [...linhas[0]], t = Math.min(w * .78, h / l.length * .92); l.forEach((c, i) => { g.font = `800 ${t}px ${fonte}`; g.fillText(c, w / 2, h * (i + .5) / l.length); }); return; }
    linhas.forEach((t, i) => { const alt = h / linhas.length; let s = alt * (i ? .42 : .66); g.font = `800 ${s}px ${fonte}`; const L = g.measureText(t).width; if (L > w * .9) { s *= w * .9 / L; g.font = `800 ${s}px ${fonte}`; } g.fillText(t, w / 2, alt * (i + .53)); });
  }));
}
// Prédios ao longe: caixas com janelas (acesas à noite). lugares: [[x, z, w, d, h]]
export function predios(cena, lugares, { noite = false, semente = 3, y = 0, tons = ["#a9b1b8", "#c2bdb2", "#8f98a3", "#b9a99a", "#d0d2d2"], tarde = false } = {}) {
  const r = gerador(semente), rnd = (a, b) => a + r() * (b - a), L = criarLotes(cena);
  const mats = tons.map(t => { const par = tela(512, 512, (g, w, h) => { g.fillStyle = t; g.fillRect(0, 0, w, h); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { g.fillStyle = r() < .2 ? "#5f7488" : "#3f4f60"; g.fillRect(i * 64 + 8, j * 64 + 14, 48, 34); g.fillStyle = "rgba(255,255,255,.14)"; g.fillRect(i * 64 + 8, j * 64 + 14, 48, 5); } });
    const luz = tela(512, 512, (g, w, h) => { g.fillStyle = "#000"; g.fillRect(0, 0, w, h); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) if (r() < (noite ? .5 : .06)) { g.fillStyle = ["#ffdf9e", "#fff0cf", "#ffd07a", "#cfe4ff"][r() * 4 | 0]; g.fillRect(i * 64 + 8, j * 64 + 14, 48, 34); } });
    return new THREE.MeshStandardMaterial({ map: textura(par, true), roughness: .7, emissive: 0xffffff, emissiveMap: textura(luz, true), emissiveIntensity: noite ? .8 : tarde ? .6 : 0 }); });
  for (const [x, z, w, d, h] of lugares) L.bloco(x, y, z, w, h, d, mats[r() * mats.length | 0], { metros: 24, sombra: false, ry: rnd(-.05, .05) });
  L.fechar();
}
// Monte Fuji, ao longe: um modelo só para todos os lugares. O perfil (raio e altura, em partes da altura total) foi medido em fotos
// tiradas do mirante de Arakurayama: topo achatado, encosta que se abre aos poucos e pé muito largo. hora e estacao: cor e neve.
const PERFIL_FUJI = [[0, .985], [.1, .99], [.17, 1], [.25, .955], [.42, .85], [.6, .735], [.95, .57], [1.3, .445], [1.65, .37], [2.05, .305], [2.9, .21], [4, .12], [5, .05], [6, 0]];
const alturaFuji = (r) => { for (let i = 1; i < PERFIL_FUJI.length; i++) { const [a, h] = PERFIL_FUJI[i - 1], [b, k] = PERFIL_FUJI[i]; if (r <= b) return h + (k - h) * (r - a) / (b - a); } return 0; };
export function fuji(cena, x, z, alt, { hora = "manha", estacao = 0, base = 0 } = {}) {
  const N = 220, A = 70, geo = new THREE.PlaneGeometry(1, 1, N, A), p = geo.attributes.position, c = new Float32Array(p.count * 3), k = new THREE.Color();
  const C = { manha: [0x4a6b94, 0x9db9d4, 0xf6fafd, 0x8fb0d2], tarde: [0x675f88, 0xc9a7a6, 0xffdcc6, 0xb38a9c], noite: [0x10142c, 0x24264a, 0x56628c, 0x1d2244] }[hora], [rocha, pe, neve, sombra] = C.map(v => new THREE.Color(v)), linha = [.5, .93, .6, .47][estacao];
  const onda = (a, f, s) => Math.sin(a * f + s) * .5 + Math.sin(a * f * 2.3 + s * 1.7) * .3 + Math.sin(a * f * 4.1 + s * 2.9) * .2;
  for (let j = 0; j <= A; j++) for (let i = 0; i <= N; i++) {
    const n = j * (N + 1) + i, a = i / N * Math.PI * 2, r = 6 * Math.pow(j / A, 2.1), h = alturaFuji(r), meio = THREE.MathUtils.smoothstep(r, .15, .6) * (1 - THREE.MathUtils.smoothstep(r, 1.6, 3.5)), sulco = onda(a, 13, 1 + r * .5);
    const R2 = r * (1 + .035 * meio * sulco); p.setXYZ(n, Math.cos(a) * R2 * alt, (h + .012 * meio * onda(a, 29, 2) + (r < .2 ? .012 * onda(a, 3, .6) : 0)) * alt, Math.sin(a) * R2 * alt);
    // neve: línguas que descem pelos sulcos e cristas de pedra que sobem entre elas
    const lim = linha + .085 * sulco + .05 * onda(a, 37, 4) + .03 * Math.cos(a), pedra = THREE.MathUtils.smoothstep(onda(a, 31, 7 + r * 1.2), .35, .75) * (1 - THREE.MathUtils.smoothstep(h, .72, .92)) * .6;
    k.copy(pe).lerp(rocha, THREE.MathUtils.smoothstep(h, .1, .42)); const q = THREE.MathUtils.smoothstep(h, lim - .012, lim + .03) * (1 - pedra); k.lerp(neve, q); if (q > .3) k.lerp(sombra, .42 * THREE.MathUtils.smoothstep(onda(a, 23, 3 + r), .1, .8) * (1 - THREE.MathUtils.smoothstep(h, .8, 1)));
    c.set([k.r, k.g, k.b], n * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(c, 3)); geo.computeVertexNormals();
  // quase só cor própria: a essa distância o ar apaga as sombras fortes
  const o = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide })); o.position.set(x, base, z); o.scale.z = .35; o.rotation.y = Math.atan2(-x, -z); cena.add(o); return o; // raso no fundo, sempre de frente para o lugar: o mesmo desenho em todos
}
// Chão com altura: malha que segue chao(x, z), com cor por vértice.
export function terreno(cena, m, [x0, x1, z0, z1], nx, nz, chao, metros, corDe = null) {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0, (z0 + z1) / 2), p = g.attributes.position, uv = g.attributes.uv, c = corDe && new Float32Array(p.count * 3), k = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, chao(x, z)); uv.setXY(i, x / metros, z / metros); if (c) { corDe(x, z, k); c.set([k.r, k.g, k.b], i * 3); } }
  if (c) g.setAttribute("color", new THREE.BufferAttribute(c, 3)); g.computeVertexNormals();
  const o = new THREE.Mesh(g, m); o.receiveShadow = true; cena.add(o); return o;
}

// Carros: carroceria simples por perfil. tipo: taxi, sedan, kei, van, cupe. Olham para +z, com as rodas em y = 0.
const PERFIL = {
  taxi: { c: 4.4, l: 1.69, base: [[-2.2, .35], [-2.2, .95], [-1.95, 1.05], [-1.72, 1.7], [-.1, 1.75], [.78, 1.12], [1.95, .98], [2.2, .72], [2.2, .35]], teto: 1 },
  sedan: { c: 4.5, l: 1.75, base: [[-2.25, .35], [-2.25, .92], [-1.55, .98], [-.95, 1.42], [.3, 1.44], [1.05, .96], [2.1, .84], [2.25, .62], [2.25, .35]] },
  kei: { c: 3.4, l: 1.48, base: [[-1.7, .33], [-1.7, 1.02], [-1.58, 1.74], [.45, 1.78], [1.02, 1.08], [1.58, .96], [1.7, .7], [1.7, .33]] },
  van: { c: 4.7, l: 1.7, base: [[-2.35, .36], [-2.35, 1.95], [1.35, 1.98], [2.05, 1.12], [2.35, .9], [2.35, .36]] },
  cupe: { c: 4.1, l: 1.6, base: [[-2.05, .34], [-2.08, .72], [-1.75, .84], [-1.1, 1.17], [-.25, 1.2], [.42, .84], [1.75, .74], [2.05, .55], [2.02, .34]] },
};
export function carro(L, x, y, z, giro, tipo, cor, { noite = false, freio = false, lote = null } = {}) {
  const P = PERFIL[tipo], g = matriz(x, y, z, 0, giro, 0), por = (geo, m, mx = matriz(0, 0, 0)) => L.por(geo, m, g.clone().multiply(mx)), h = P.l / 2;
  const M = carro.M ||= { vidro: mat(0x14191f, .08, .6), pneu: mat(0x151515, .85), aro: mat(0xb9bcc0, .3, .9), cromo: mat(0xd7dadd, .18, 1), preto: mat(0x1b1c1e, .5), placa: mat(0xf2f2ea, .6), cores: {} };
  const mc = M.cores[cor] ||= new THREE.MeshPhysicalMaterial({ color: cor, roughness: .35, metalness: .1, clearcoat: 1, clearcoatRoughness: .08 });
  const forma = (pts, larg, chan) => { const s = new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b))); return new THREE.ExtrudeGeometry(s, { depth: larg - chan * 2, bevelEnabled: true, bevelSize: chan, bevelThickness: chan, bevelSegments: 3, curveSegments: 1 }).translate(0, 0, -(larg - chan * 2) / 2).rotateY(-Math.PI / 2); };
  por(forma(P.base, P.l, .07), mc);
  // vidros: a parte de cima do perfil, um pouco mais estreita e saliente
  const topo = Math.max(...P.base.map(p => p[1])), cint = tipo === "van" ? 1.2 : tipo === "kei" ? 1.06 : tipo === "cupe" ? .84 : 1.0, cab = P.base.filter(p => p[1] > cint - .05), z0 = Math.min(...cab.map(p => p[0])), z1 = Math.max(...cab.map(p => p[0]));
  const nov = cab.map(([a, b]) => [z0 + (a - z0) * .94 + (z1 - z0) * .03, Math.min(b, topo - .07)]).map(([a, b]) => [a, Math.max(b, cint + .02)]);
  por(forma(nov, P.l + .03, .04), M.vidro); for (const k of [.34, .68]) por(new THREE.BoxGeometry(P.l + .05, topo - cint, .06), mc, matriz(0, (topo + cint) / 2, z0 + (z1 - z0) * k));
  // para-brisa e vidro de trás aparecem por cima da chapa
  for (let i = 1; i < P.base.length; i++) { const [a0, b0] = P.base[i - 1], [a1, b1] = P.base[i], ang = Math.atan2(b1 - b0, a1 - a0); if (Math.abs(b1 - b0) < .25 || Math.min(b0, b1) < cint - .16) continue; const c = Math.hypot(a1 - a0, b1 - b0); por(new THREE.BoxGeometry(P.l * .84, .02, c * .82), M.vidro, matriz(0, (b0 + b1) / 2, (a0 + a1) / 2, -ang, 0, 0).multiply(matriz(0, .078 * (a1 > a0 ? 1 : -1), 0))); }
  const r = tipo === "kei" ? .28 : .32; for (const s of [-1, 1]) for (const k of [-1, 1]) { const zz = k * P.c * .31; por(new THREE.CylinderGeometry(r, r, .2, 20).rotateZ(Math.PI / 2), M.pneu, matriz(s * (h - .06), r, zz)); por(new THREE.CylinderGeometry(r * .6, r * .6, .21, 16).rotateZ(Math.PI / 2), M.aro, matriz(s * (h - .055), r, zz)); }
  for (const k of [-1, 1]) { por(new THREE.BoxGeometry(P.l * .96, .14, .1), tipo === "cupe" ? M.cromo : M.preto, matriz(0, .42, k * (P.c / 2 + .05))); por(new THREE.BoxGeometry(.33, .165, .02), M.placa, matriz(0, .5, k * (P.c / 2 + .11))); }
  const farol = M["f" + noite] ||= aceso(0xfff0d0, noite ? 9 : 1.1), tras = M["t" + noite] ||= aceso(0xff1a10, noite ? 3.2 : .55); for (const s of [-1, 1]) { if (tipo === "cupe") { por(new THREE.CylinderGeometry(.1, .1, .05, 18).rotateX(Math.PI / 2), farol, matriz(s * .56, .6, P.c / 2 + .06)); por(new THREE.TorusGeometry(.1, .016, 6, 20), M.cromo, matriz(s * .56, .6, P.c / 2 + .08)); } else por(new THREE.BoxGeometry(.3, .12, .05), farol, matriz(s * (h - .24), .68, P.c / 2 + .06)); por(new THREE.BoxGeometry(tipo === "van" || tipo === "kei" ? .1 : .3, tipo === "van" || tipo === "kei" ? .34 : .11, .05), tras, matriz(s * (h - .2), .76, -P.c / 2 - .06)); por(new THREE.BoxGeometry(.14, .1, .09), mc, matriz(s * (h + .1), cint + .05, z1 - .3)); }
  if (P.teto) { por(new THREE.BoxGeometry(.5, .13, .16), M.taxi ||= aceso(0xffe9a8, noite ? 2.2 : 1), matriz(0, 1.86, -.4)); }
}
carro.limpar = () => { carro.M = null; };
