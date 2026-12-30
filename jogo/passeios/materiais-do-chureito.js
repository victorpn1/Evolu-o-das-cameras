// Materiais do Chureito: pisos, pedras, madeiras e o terreno, com as quatro estações, a neve e a noite.
// A textura é sempre medida em metros do mundo, para o muro, o degrau e o piso não esticarem o desenho.
//   materiais({ neve, noite, est, sakura, momiji, rnd })  os materiais do lugar, por nome
//   lotes(cena)       junta o que é parado, por quadra de 48 m, e mede a textura de cada peça
//   emL(L, x, y, z, g)  as mesmas formas, num lugar girado
import * as THREE from "three";
import * as B from "./base.js";
import { vestir, medir } from "../materiais-templo.js";

// desenho pelo lugar no mundo: serve às malhas repetidas (degraus, casas), que dividem a mesma geometria
export function noMundo(m, metros) {
  const antes = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { antes?.call(m, s, r); s.vertexShader = s.vertexShader.replace("#include <uv_vertex>", `#include <uv_vertex>
    { mat4 _m = modelMatrix;
    #ifdef USE_INSTANCING
      _m = _m * instanceMatrix;
    #endif
    vec3 _p = (_m * vec4(position, 1.)).xyz, _n = abs(normalize(mat3(_m) * normal)); vec2 _u = (_n.y > .6 ? _p.xz : _n.x > _n.z ? _p.zy : _p.xy) / ${metros.toFixed(3)};
    #ifdef USE_MAP
      vMapUv = _u;
    #endif
    #ifdef USE_NORMALMAP
      vNormalMapUv = _u;
    #endif
    #ifdef USE_ROUGHNESSMAP
      vRoughnessMapUv = _u;
    #endif
    }`); }; m.customProgramCacheKey = () => "mundo" + metros; return m;
}
// neve pousada no que olha para cima
export function nevar(m) {
  const antes = m.onBeforeCompile, chave = m.customProgramCacheKey(); m.onBeforeCompile = (s, r) => { antes?.call(m, s, r); s.fragmentShader = s.fragmentShader.replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
    { vec3 _n = inverseTransformDirection(normalize(vNormal), viewMatrix) * (gl_FrontFacing ? 1. : -1.); float _k = smoothstep(.42, .72, _n.y); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.72, .78, .86), _k); roughnessFactor = mix(roughnessFactor, .95, _k); }`); }; m.customProgramCacheKey = () => chave + "neve"; return m;
}

export function emL(L, x, y, z, g) {
  const G = B.matriz(x, y, z, 0, g, 0), por = (geo, m, mx, o) => L.por(geo, m, mx ? G.clone().multiply(mx) : G, o); return { por, ...B.formas(por) };
}
export function lotes(cena) {
  const L = B.criarLotesPorCanto(cena, (x, z) => `${Math.floor(x / 48)},${Math.floor(z / 48)}`, { juntar: true });
  const por = (geo, m, mx = null, o = {}) => {
    const v = m.userData.veste; if (v && !o.solto) { const g = geo.index ? geo.toNonIndexed() : geo.clone(); if (mx) g.applyMatrix4(mx); medir(g, v); g.computeBoundingBox(); const c = g.boundingBox.getCenter(new THREE.Vector3()), M = new THREE.Matrix4().makeTranslation(c); g.translate(-c.x, -c.y, -c.z); return L.por(g, m, M, { ...o, metros: 0 }); }
    if (!mx) { geo.computeBoundingBox(); const c = geo.boundingBox.getCenter(new THREE.Vector3()), g = geo.clone().translate(-c.x, -c.y, -c.z); return L.por(g, m, new THREE.Matrix4().makeTranslation(c), o.metros || m.userData.metros ? { ...o, metros: o.metros || m.userData.metros } : o); }
    L.por(geo, m, mx, m.userData.metros && !o.metros ? { ...o, metros: m.userData.metros } : o);
  };
  return { por, ...B.formas(por), fechar: L.fechar };
}

export function materiais({ neve, chuva, noite, est, sakura, momiji, rnd }) {
  const T = (c, manchas, o) => B.chaoTex(c, manchas, rnd, o), tx = (map, metros, o = {}) => { const m = new THREE.MeshStandardMaterial({ map, roughness: .93, ...o }); m.userData.metros = metros; return m; }, P = neve ? nevar : (m) => m;
  const pedras = (fundo, cores, n) => B.textura(B.tela(512, 512, (g) => { // pedra irregular com junta escura, como nos muros do morro
    g.fillStyle = fundo; g.fillRect(0, 0, 512, 512); const p = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) p.push([(i + (j % 2) * .5 + rnd(.12, .88) * .55) * 512 / n, (j + .5 + rnd(-.2, .2)) * 512 / n, cores[rnd(0, cores.length) | 0], rnd(-16, 16)]);
    const D = g.getImageData(0, 0, 512, 512), d = D.data, q = p.flatMap(a => [-512, 0, 512].flatMap(u => [-512, 0, 512].map(v => [a[0] + u, a[1] + v, a[2], a[3]]))).filter(a => a[0] > -90 && a[0] < 602 && a[1] > -90 && a[1] < 602), C = new Map(cores.map(c => [c, new THREE.Color(c).convertLinearToSRGB().toArray().map(v => v * 255)]));
    for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) { let a = 1e9, b = 1e9, k = null; for (const s of q) { const e = Math.abs(s[0] - x) + Math.abs(s[1] - y) * 1.15; if (e < a) { b = a; a = e; k = s; } else if (e < b) b = e; } const f = Math.min(1, (b - a) / 7), l = (.42 + .58 * f) * (1 + (y % 64 < 3 ? 0 : 0)), c = C.get(k[2]), r = k[3] + rnd(-13, 13), i = (y * 512 + x) * 4; for (let h = 0; h < 3; h++) d[i + h] = (c[h] + r) * l; } g.putImageData(D, 0, 0);
  }), true);
  const M = {
    // pisos
    asfalto: P(tx(T("#76726b", ["#8d8980", "#605c56", "#9f9a90", "#524f4a", "#7f786c"], { graos: 110000, n: 700 }), 2.6, { roughness: .95 })),
    brita: P(tx(T("#837f76", ["#a8a49a", "#67635b", "#bab5aa", "#7a756a", "#524f49"], { graos: 110000, n: 500 }), 2.2, { roughness: .98 })),
    terra: P(tx(T(est === 2 ? "#87664a" : "#8d7152", ["#a48462", "#6d5540", "#b0946e", "#77603f"], { graos: 42000 }), 2.8, { roughness: .97 })),
    laje: P(vestir(new THREE.MeshStandardMaterial({ color: 0xb3a99c, roughness: .92 }), "calcada", { relevo: .8 })), concreto: P(vestir(new THREE.MeshStandardMaterial({ color: 0x8f8d85, roughness: .92 }), "reboco", { relevo: .5 })),
    pedra: P(vestir(new THREE.MeshStandardMaterial({ color: 0xb0aca2, roughness: .92 }), "granito")), lajota: P(vestir(new THREE.MeshStandardMaterial({ color: 0xa39d91, roughness: .92 }), "laje")),
    pedraE: P(tx(pedras("#2e2b27", ["#7d786e", "#8b857a", "#6c675f", "#968f82", "#77705f"], 7), 2.4)), rocha: P(vestir(new THREE.MeshStandardMaterial({ color: 0x8b867a, roughness: .96 }), "granito", { relevo: 1.3 })),
    pedrisco: P(tx(T(est === 2 ? "#6f5e48" : "#6e6555", ["#8d8370", "#544a3c", "#9d927d", "#5f5644", "#7c6a50"], { graos: 90000, n: 800 }), 2.3, { roughness: .97 })), saibro: P(tx(T("#a89a82", ["#c2b69e", "#8c7e67", "#d0c6b0", "#9b8d75", "#7d705b"], { graos: 90000, n: 700 }), 2.6, { roughness: .97 })),
    guia: P(tx(T("#a3a099", ["#b8b5ad", "#87847c", "#94918a"], { graos: 30000 }), 1, { roughness: .94 })), cordao: P(tx(T("#9a968c", ["#b0aca1", "#7d7a70", "#8a8e78", "#a5a196"], { graos: 40000, n: 500 }), 1, { roughness: .95 })), concretoVelho: P(tx(T("#98958c", ["#aeaba2", "#7b786f", "#86836a", "#6d6a62"], { graos: 40000, n: 420 }), 1, { roughness: .95 })), ferrugem: P(B.mat(0x8a5236, .82, .25)), tora: P(vestir(new THREE.MeshStandardMaterial({ color: 0x4a3a2e, roughness: .9 }), "tabua")),
    muro: null, pisoVelho: null, degrau: P(noMundo(vestir(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .92 }), "granito"), 1.5)),
    // madeira, metal e tinta
    madeira: P(vestir(new THREE.MeshStandardMaterial({ color: 0x7a604a, roughness: .88 }), "tabua")), deck: P(vestir(new THREE.MeshStandardMaterial({ color: 0x8a6a55, roughness: .85 }), "tabua")), escuro: P(vestir(new THREE.MeshStandardMaterial({ color: 0x43352b, roughness: .85 }), "tabua")), claraMad: P(vestir(new THREE.MeshStandardMaterial({ color: 0xa88f6c, roughness: .85 }), "tabua")),
    vermelho: P(vestir(new THREE.MeshStandardMaterial({ color: 0xd5421c, roughness: .55 }), "laca", { relevo: .5 })), zarcao: P(vestir(new THREE.MeshStandardMaterial({ color: 0xdc7422, roughness: .6 }), "laca", { relevo: .5 })), preto: P(B.mat(0x24211f, .6)), pilar: P(B.mat(0x2a2523, .55, .15)), corte: B.mat(0x8f8778, .7),
    aco: B.mat(0xced2d2, .32, .7), ferro: B.mat(0x17181a, .5, .5), verde: P(B.mat(0x4f8a5a, .55, .1)), acoVerde: P(B.mat(0x55705f, .5, .3)), chapa: P(B.mat(0xb9bdbb, .5, .45)), cobre: P(B.mat(0x5d6f63, .6, .35)), ouro: B.mat(0xd0a548, .32, .9), palha: B.mat(0xcdb476, .95), papel: B.mat(0xf6f3ea, .9),
    parede: P(vestir(new THREE.MeshStandardMaterial({ color: 0xe2ddd0, roughness: .92 }), "reboco")), telha: P(B.mat(0x474a4d, .65, 0, { side: THREE.DoubleSide })),
    agua: B.mat(neve ? 0x3f5358 : 0x4b666a, .1, .2), aviso: B.mat(0xe9a92c, .55), vidro: noite ? B.aceso(0xffd9a0, 1.3) : B.mat(0x36454c, .1, .4), luz: noite ? B.aceso(0xffc478, 2.6) : new THREE.MeshStandardMaterial({ color: 0xf6e6c4, roughness: .7, emissive: 0xffb050, emissiveIntensity: .05 }),
  };
  M.muro = M.pedraE.clone(); M.muro.map = M.pedraE.map; M.muro.bumpMap = M.pedraE.map; M.muro.bumpScale = 2.2; if (neve) nevar(M.muro);
  M.pisoVelho = P(noMundo(new THREE.MeshStandardMaterial({ map: M.pedrisco.map, roughness: .97 }), 2.3));
  M.laca = M.vermelho; M.pedraE.bumpMap = M.pedraE.map; M.pedraE.bumpScale = 2.2;
  if (chuva) for (const k of ["asfalto", "brita", "laje", "concreto", "pedra", "lajota", "degrau", "deck", "terra", "pedrisco", "saibro", "guia", "cordao"]) { M[k].roughness *= k === "terra" || k === "brita" ? .62 : .4; M[k].color.multiplyScalar(.62); } // molhado: mais escuro e com brilho
  return M;
}

// O terreno: a foto aérea medida dá a cor de longe; de perto entram folha seca, terra e capim, conforme a estação.
export function doTerreno(foto, { neve, est, sakura, momiji, rnd }) {
  const chao = B.textura(B.tela(1024, 1024, (g, W) => {
    const [fundo, folhas, fios] = est === 0 ? ["#766a4a", sakura ? ["#e8c3cd", "#f3dbe1", "#8a7650", "#5f7a3a", "#a08a5a"] : ["#8a7650", "#6f8a42", "#a08a5a", "#5c4a34"], ["#7d9a4a", "#64843f", "#92a860"]] : est === 1 ? ["#5a5c36", ["#7a7a4a", "#4b5a2c", "#8a7a52", "#6a7a3a"], ["#6d8f42", "#4f7434", "#85a052"]] : est === 2 ? ["#6e5436", momiji ? ["#c04a24", "#d9772e", "#a8351f", "#8a5a34", "#e0a040"] : ["#a86a34", "#8a5a34", "#c08a44", "#7a5a30"], ["#8a7a42", "#6f6a38", "#a08a4a"]] : ["#77634a", ["#9a7a55", "#7d5c3e", "#b0906a", "#5f4a36", "#8f6a48"], ["#a08f62", "#8a7a52", "#b5a578"]];
    g.fillStyle = fundo; g.fillRect(0, 0, W, W); const roda = (f, x, y, r) => { for (const a of [0, W, -W]) for (const b of [0, W, -W]) if (x + a > -r && x + a < W + r && y + b > -r && y + b < W + r) { g.save(); g.translate(x + a, y + b); f(); g.restore(); } };
    for (let i = 0; i < 260; i++) { const r = rnd(20, 90), c = i % 2 ? "#2a2216" : "#b09a74", e = rnd(.4, 1), t = rnd(0, 3); g.globalAlpha = rnd(.03, .1); g.fillStyle = c; roda(() => { g.rotate(t); g.beginPath(); g.ellipse(0, 0, r, r * e, 0, 0, 7); g.fill(); }, rnd(0, W), rnd(0, W), r); }
    for (let i = 0; i < 5200; i++) { const a = rnd(0, 6.28), l = rnd(8, 26), c = fios[rnd(0, fios.length) | 0]; g.globalAlpha = rnd(.25, .8); g.strokeStyle = c; g.lineWidth = rnd(.8, 1.7); const k = rnd(-6, 6); roda(() => { g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l / 2, k, l, 0); g.stroke(); }, rnd(0, W), rnd(0, W), l); }
    for (let i = 0; i < 4200; i++) { const a = rnd(0, 6.28), s = rnd(4, 11), c = folhas[rnd(0, folhas.length) | 0], e = rnd(.35, .75); roda(() => { g.rotate(a); g.globalAlpha = .35; g.fillStyle = "#1a140c"; g.beginPath(); g.ellipse(1.5, 2, s, s * e, 0, 0, 7); g.fill(); g.globalAlpha = .95; g.fillStyle = c; g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * e * 1.5, s, 0); g.quadraticCurveTo(0, s * e * 1.5, -s, 0); g.fill(); }, rnd(0, W), rnd(0, W), 12); }
    g.globalAlpha = 1;
  }), true);
  const m = new THREE.MeshStandardMaterial({ map: foto, color: 0xffffff, roughness: .97 }), tinta = new THREE.Color(...[[1, 1.02, .92], [.92, 1.08, .82], [1.12, .98, .82], [1.02, .97, .92]][est]), rubra = momiji ? new THREE.Color(1.35, .85, .66) : tinta;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uChao: { value: chao }, uTinta: { value: momiji ? rubra : tinta } });
    s.vertexShader = "varying vec3 vMundo;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvMundo = (modelMatrix * vec4(position, 1.)).xyz;");
    s.fragmentShader = "varying vec3 vMundo; uniform sampler2D uChao; uniform vec3 uTinta;\n" + s.fragmentShader.replace("#include <map_fragment>", `
      vec3 aer = texture2D(map, vMapUv).rgb * uTinta; float longe = distance(vMundo, cameraPosition);
      vec3 p1 = texture2D(uChao, vMundo.xz / 2.7).rgb, p2 = texture2D(uChao, vMundo.zx / 9.7 + .37).rgb; vec3 perto = mix(p1, p2, smoothstep(8., 60., longe) * .75);
      float cl = dot(aer, vec3(.3, .5, .2)), morro = 1. - smoothstep(-6., 34., vMundo.z - vMundo.x * .1); float k = mix(.62, .9, morro) * (1. - smoothstep(40., 190., longe) * .5);
      vec3 ch = perto * clamp(.62 + cl * 1.5, .66, 1.12); diffuseColor.rgb = mix(aer * (.35 + dot(perto, vec3(1.2))), ch, k);
      ${neve ? "{ vec3 nn = inverseTransformDirection(normalize(vNormal), viewMatrix); float w = smoothstep(.5, .8, nn.y) * (.86 + .14 * smoothstep(.1, .3, dot(p1, vec3(.4)))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.7, .76, .84), w); }" : ""}`);
  };
  m.customProgramCacheKey = () => "terreno" + neve; return m;
}
