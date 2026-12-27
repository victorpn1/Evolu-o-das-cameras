// O bairro ao pé do morro: cada casa no lugar, no tamanho e com a altura que o laser mediu. As que ficam junto do caminho têm porta,
// muro, portão e caixa de correio (sobrado, em chegada.js); as outras são volumes com janelas, calha e telhado de duas águas.
import * as THREE from "three";
import * as B from "./base.js";
import * as C from "./chegada.js";
import * as R from "./relevo-do-chureito.js";
import { emL } from "./materiais-do-chureito.js";
import { CASAS } from "./terreno-do-chureito.js";
import { gerador } from "../estoque.js";

export function bairro({ cena, L, duro, neve, noite, rnd, prontos }) {
  const caminho = (x, z) => { let m = [1e9]; for (const l of [R.CHEGADA, R.PRIMEIRA.l]) { const q = R.perto(l, x, z); if (q[0] < m[0]) m = [q[0], R.em(l, q[1])]; } return m; }, nao = ([x, z]) => x > -72 && x < 2 && z > -84 && z < 2 && R.medido(x, z) > -3 || x > 14 && x < 38 && z < -205;
  const casas = CASAS.filter(([x, z, w, d]) => R.perto(R.CHEGADA, x, z)[0] > 3 + Math.min(w, d) / 2 || x < -30 && z > 85 && z < 100).filter(c => !nao(c)), detalhe = [], longe = [], M = C.materiais({ noite, neve, rnd }), vasos = [];
  for (const [x, z, w0, d0, g0, h, , c] of casas) { let [w, d, a] = w0 < d0 ? [d0, w0, g0 + 90] : [w0, d0, g0]; const y = Math.min(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => R.medido(x + i * w * .4, z + j * d * .4))); (caminho(x, z)[0] < 27 && h < 9.5 && d > 5 && w > 4.5 ? detalhe : longe).push({ x, z, w: w - .9, d: d - .9, a: -a * Math.PI / 180, h, c, y }); duro.por(x, z, -a * Math.PI / 180, w - .9, d - .9); }
  detalhe.forEach((k, i) => { const [, [px, pz]] = caminho(k.x, k.z), r = gerador(300 + i); let g = k.a, melhor = -2; const q = Math.hypot(px - k.x, pz - k.z); for (let j = 0; j < 4; j++) { const t = k.a + j * Math.PI / 2, v = (-(px - k.x) * Math.sin(t) - (pz - k.z) * Math.cos(t)) / q; if (v > melhor) { melhor = v; g = t; } } const vira = Math.abs(Math.sin(g - k.a)) > .5, w = vira ? k.d : k.w, d = vira ? k.w : k.d, meu = { cena, vasos: [], lojas: [], casas: [], gente: 0 };
    // o piso fica na altura do chão em frente à porta; no lado de baixo do terreno aparece a fundação
    const frente = Math.max(...[-.4, 0, .4].map(f => R.chao(k.x + f * w * Math.cos(g) - (d / 2 + .5) * Math.sin(g), k.z - f * w * Math.sin(g) - (d / 2 + .5) * Math.cos(g)))), sobe = Math.min(1.7, Math.max(0, frente - k.y)); k.y += sobe; const P = emL(L, k.x, k.y - .1, k.z, g);
    P.bloco(0, -1.6 - sobe, 0, w, 1.7 + sobe, d, M.laje); C.sobrado(P, M, r, 0, 0, -d / 2, w, d, k.h > 5.6 ? 2 : 1, false, d > 6 ? meu : null); for (const [a, b, c, e] of meu.vasos) vasos.push([k.x + a * Math.cos(g) + c * Math.sin(g), k.y - .1 + b, k.z - a * Math.sin(g) + c * Math.cos(g), e]); });
  prontos.varios("vaso-folhas", vasos);

  // as de longe
  const mp = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .9 }); mp.onBeforeCompile = (s) => {
    s.vertexShader = "varying vec3 vL, vE, vN2;\n" + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
      vE = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vL = (position + vec3(.5)) * vE; vN2 = normal;`);
    s.fragmentShader = "varying vec3 vL, vE, vN2;\nfloat sorte(vec2 p){ return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5); }\n" + s.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
      float acesa = 0.; if (abs(vN2.y) < .5) { float lado = abs(vN2.x) > .5 ? 1. : 0., u = lado > .5 ? vL.z : vL.x, L = lado > .5 ? vE.z : vE.x, n = max(1., floor(L / 2.9)), p = L / n, k = floor(u / p), a = u - (k + .5) * p, v = vL.y - .6, an = floor(v / 2.75), b = v - an * 2.75; float r = sorte(vec2(k + an * 7. + lado * 31. + sign(vN2.x + vN2.z) * 5., floor(vE.x * 9. + vE.z * 5.)));
        float hw = r < .35 ? .8 : .5, y0 = an < .5 && r < .35 ? .25 : .95; if (v > 0. && vL.y < vE.y - .5 && r < .86 && abs(a) < hw + .07 && b > y0 - .07 && b < 2.12) { bool dentro = abs(a) < hw && b > y0 && b < 2.05 && abs(a) > .025; diffuseColor.rgb = dentro ? mix(vec3(.10, .14, .17), vec3(.45, .5, .5), smoothstep(y0, 2.2, b) * .5 * r) : vec3(.62, .62, .6); acesa = dentro && r < .5 ? 1. : 0.; }
        float t = smoothstep(.0, .5, vL.y); diffuseColor.rgb *= .82 + .18 * t; diffuseColor.rgb *= .95 + .05 * step(.06, mod(vL.y, .42)); }`)
      .replace("#include <emissivemap_fragment>", `totalEmissiveRadiance += vec3(1., .7, .36) * acesa * ${noite ? "1.1" : "0."};`); };
  const caixa = new THREE.BoxGeometry(1, 1, 1), aguas = new THREE.BufferGeometry(); aguas.setAttribute("position", new THREE.Float32BufferAttribute([-.5, 0, -.5, .5, 0, -.5, .5, 0, .5, -.5, 0, .5, -.5, 1, 0, .5, 1, 0], 3)); aguas.setIndex([3, 2, 5, 3, 5, 4, 1, 0, 4, 1, 4, 5, 0, 3, 4, 2, 1, 5]); const duas = aguas.toNonIndexed(); duas.computeVertexNormals(); const cor = new THREE.Color(), grupos = new Map();
  longe.forEach((k, i) => { const q = `${Math.floor(k.x / 90)},${Math.floor(k.z / 90)}`; if (!grupos.has(q)) grupos.set(q, []); grupos.get(q).push([k, i]); });
  const mt = B.mat(0xffffff, .7), CORES = [0xe9e2d3, 0xd9d6cd, 0xd8c6a9, 0xe9e7e0, 0xc3c8c8, 0xb9a68c, 0xdcd9cf];
  // telhas: fiadas que seguem a água do telhado, com a sombra de uma sobre a outra; somem com a distância
  mt.onBeforeCompile = (s) => { s.vertexShader = "varying vec3 vT; varying float vQ;\n" + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
      vT = position * vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vQ = distance((instanceMatrix * vec4(position, 1.)).xyz, cameraPosition);`);
    s.fragmentShader = "varying vec3 vT; varying float vQ;\n" + s.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
      { float f = 1. - smoothstep(25., 75., vQ), fiada = fract(abs(vT.z) / .27), coluna = fract(vT.x / .3 + floor(abs(vT.z) / .27) * .5), n = fract(sin(dot(vec2(floor(vT.x / .3 + floor(abs(vT.z) / .27) * .5), floor(abs(vT.z) / .27)), vec2(12.9, 78.2))) * 43758.5);
        diffuseColor.rgb *= mix(1., (.62 + .38 * smoothstep(0., .22, fiada)) * (.8 + .2 * smoothstep(0., .1, min(coluna, 1. - coluna))) * (.9 + .2 * n), f${neve ? " * .25" : ""}); }`); };
  for (const l of grupos.values()) { const a = new THREE.InstancedMesh(caixa, mp, l.length), b = new THREE.InstancedMesh(duas, mt, l.length); l.forEach(([{ x, y, z, w, d, a: g, h, c }, i], j) => { const t = h > 12 ? .3 : Math.min(1.9, d * .24), H = h - t + 1.6; a.setMatrixAt(j, B.matriz(x, y - 1.6 + H / 2, z, 0, g, 0, w, H, d)); a.setColorAt(j, cor.set(CORES[i * 5 % 7])); b.setMatrixAt(j, B.matriz(x, y + h - t - .06, z, 0, g, 0, w + .9, t, d + .9)); b.setColorAt(j, neve ? cor.set(0xf1f5f9) : cor.set("#" + c).lerp(new THREE.Color(0x4a5056), .45)); }); for (const o of [a, b]) { o.castShadow = o.receiveShadow = true; o.computeBoundingSphere(); cena.add(o); } }
  return { detalhe: detalhe.length, longe: longe.length };
}
