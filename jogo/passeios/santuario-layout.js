// Layout do Chureito em tamanho real: passo 1 do método (jogo/CHECKLIST-NIVEIS.md). Volumes simples, para confirmar lugar, tamanho e percurso.
// O jogo ainda abre santuario.js; este arquivo só é usado pelas ferramentas até o layout ser aprovado.
import * as THREE from "three";
import * as B from "./base.js";
import * as R from "./relevo-do-chureito.js";
import { serras, casinhas, faixa } from "./chegada.js";
import { CASAS, ARVORES } from "./terreno-do-chureito.js";
import { gerador } from "../estoque.js";

const entre = THREE.MathUtils.lerp, { chao } = R;

export function montar({ cena, renderer, sit }) {
  const acaso = gerador(83), rnd = (a, b) => a + acaso() * (b - a);
  const ceu = B.ceuELuz(cena, renderer, { hora: sit.hora, tempo: sit.tempo, giro: sit.hora === "tarde" ? 232 : 112, alcance: 46, centro: [0, 0, 0], nevoa: .0011 }), L = B.criarLotes(cena);
  { const { sol, dir } = ceu, c = new THREE.Vector3(), f = new THREE.Vector3(); cena.onBeforeRender = (r, _, cam) => { if (!r.shadowMap.needsUpdate) return; cam.getWorldDirection(f); c.copy(cam.position).addScaledVector(f.setY(0).normalize(), 22); c.set(Math.round(c.x / 4) * 4, Math.round((c.y - 3) / 4) * 4, Math.round(c.z / 4) * 4); if (c.distanceToSquared(sol.target.position) < .1) return; sol.target.position.copy(c); sol.position.copy(c).addScaledVector(dir, 90); sol.updateMatrixWorld(); sol.target.updateMatrixWorld(); }; }
  const m = { parede: B.mat(0xe4dfd4, .9), pedra: B.mat(0xa8a49a, .92), pedraE: B.mat(0x8f8b82, .92), concreto: B.mat(0xb9b9b4, .9), asfalto: B.mat(0x6d6e70, .95), terra: B.mat(0xb39a78, .97), vermelho: B.mat(0xd8481f, .6), madeira: B.mat(0x7d6248, .85), telha: B.mat(0x4a4d50, .7, 0, { side: THREE.DoubleSide }), cobre: B.mat(0x748b7f, .6, 0, { side: THREE.DoubleSide }), cal: B.mat(0xf1ece0, .9), preto: B.mat(0x24211f, .6), agua: B.mat(0x4c6a70, .15, .2), aco: B.mat(0xc9cccc, .4, .5), aviso: B.mat(0xe9a92c, .6), truck: B.mat(0xf0e6cf, .5), azul: B.mat(0x2f7d8a, .6), verde: B.mat(0x4f8a5a, .6, 0, { side: THREE.DoubleSide }) };

  // ---------- terreno: a foto aérea medida, por cima do relevo ----------
  const pronto = new Promise((ok) => { const t = new THREE.TextureLoader().load(new URL("./chao-do-chureito.webp", import.meta.url).href, ok, undefined, ok); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const chaoM = new THREE.MeshStandardMaterial({ map: t, color: 0xcfcfc8, roughness: .96 });
    R.desenhar(cena, chaoM, B.mat(0x5d6b4e, 1)); });

  // ---------- escadas: um bloco por degrau ----------
  const nd = R.ESCADAS.reduce((a, e) => a + e.n, 0), dg = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), B.mat(0xffffff, .92), nd), cor = new THREE.Color(); let k = 0;
  for (const e of R.ESCADAS) for (let i = 0; i < e.n; i++) { const s0 = e.onde[i], s1 = i + 1 < e.n ? e.onde[i + 1] : e.onde[i] + .4, [x, z, g] = R.em(e.l, (s0 + s1) / 2), y = e.y0 + e.e * (i + 1); dg.setMatrixAt(k, B.matriz(x, y - .3, z, 0, g, 0, e.meia * 2, .6, s1 - s0 + .05)); dg.setColorAt(k++, cor.set((i * 7 + 3) % 5 < 3 ? 0xaaa69c : 0x99958b)); }
  dg.castShadow = dg.receiveShadow = true; dg.frustumCulled = false; cena.add(dg);
  for (const e of R.ESCADAS) for (const lado of [-1, 1]) { const N = Math.ceil(e.fim / 3); let a = null; for (let i = 0; i <= N; i++) { const [x, z, , dx, dz] = R.em(e.l, i / N * e.fim), y = e.altura(i / N * e.fim), p = [x - dz * lado * (e.meia - .08), y, z + dx * lado * (e.meia - .08)]; L.cilindro(p[0], p[1] - .1, p[2], .025, .025, 1, m.aco, { lados: 5 }); if (a) L.barra([a[0], a[1] + .9, a[2]], [p[0], p[1] + .9, p[2]], .028, m.aco, { lados: 5 }); a = p; } }

  // ---------- ruas, trilhas, córrego, ponte e viaduto ----------
  for (const [l, w] of R.RUAS) faixa(L, m.asfalto, l.pts, w, (x, z) => R.medido(x, z) + .06, {}); faixa(L, m.asfalto, R.CHEGADA.pts, 4.6, (x, z) => R.ponte.altura(R.perto(R.CHEGADA, x, z)[1]) + .04, {}); faixa(L, m.asfalto, R.VIA.pts, 3.4, (x, z) => R.medido(x, z) + .06, {});
  for (const t of R.TRILHAS) faixa(L, m.terra, t.pts, 1.9, (x, z) => R.medido(x, z) + .06, {});
  for (const l of [[[57.5, 47], [43, 71.5], [32.5, 84.5]], [[10, 101], [3, 107], [-7.5, 119.5], [-12.9, 135.4], [-14.5, 152], [-17.9, 165.6], [-27, 178.7]]]) faixa(L, m.agua, l, 2.6, (x, z) => Math.min(...[[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]].map(([a, b]) => R.medido(x + a, z + b))) + .3, {});
  { const { l, de, ate, altura } = R.ponte, n = 9; for (let i = 0; i < n; i++) { const s = entre(de - 3, ate + 3, (i + .5) / n), [x, z, g, dx, dz] = R.em(l, s), y = altura(s), v = Math.atan2(altura(s - 2) - altura(s + 2), 4), c = (ate - de + 6) / n + .05; L.por(new THREE.BoxGeometry(5, .5, c), m.concreto, B.matriz(x, y - .24, z, v, g, 0)); for (const o of [-1, 1]) L.por(new THREE.BoxGeometry(.22, .95, c), m.concreto, B.matriz(x - dz * o * 2.5, y + .45, z + dx * o * 2.5, v, g, 0)); } }
  L.barra([1.5, -21.2, 102.5], [7.5, -21.2, 111.5], .9, m.verde, { lados: 4 }); // a passarela verde
  // via expressa Chūō: eixo e altura do tabuleiro lidos no laser
  const VE = [[-150, 330, -7], [-60, 236, -9.5], [-10, 189, -11.6], [20, 162.7, -13.3], [50, 131, -15.2], [80, 101, -16.8], [130, 45, -20], [170, 0, -22.4], [213, -51, -24.4], [300, -152, -26]];
  for (let i = 1; i < VE.length; i++) { const [a, b, y0] = VE[i - 1], [c, d, y1] = VE[i], g = Math.atan2(c - a, d - b), q = Math.hypot(c - a, d - b), por = (w, h, o, y) => L.por(new THREE.BoxGeometry(w, h, q + .6), m.concreto, B.matriz((a + c) / 2, (y0 + y1) / 2 + y, (b + d) / 2, Math.atan2(y0 - y1, q), g, 0).multiply(B.matriz(o, 0, 0))); por(21, 1.3, 0, -.7); por(.3, 1.1, 10.4, .5); por(.3, 1.1, -10.4, .5); por(.5, .9, 0, .4);
    for (let s = 12; s < q; s += 26) { const x = entre(a, c, s / q), z = entre(b, d, s / q), y = R.medido(x, z), t = entre(y0, y1, s / q) - 1.3; if (R.perto(R.CHEGADA, x, z)[0] < 9) continue; for (const o of [-6.5, 6.5]) L.por(new THREE.BoxGeometry(2.6, Math.max(1, t - y + 1), 1.8), m.concreto, B.matriz(x, (t + y - 1) / 2, z, 0, g, 0).multiply(B.matriz(o, 0, 0))); } }

  // ---------- casas do bairro, no lugar e no tamanho medidos ----------
  const caixa = new THREE.BoxGeometry(1, 1, 1), aguas = new THREE.BufferGeometry(); aguas.setAttribute("position", new THREE.Float32BufferAttribute([-.5, 0, -.5, .5, 0, -.5, .5, 0, .5, -.5, 0, .5, -.5, 1, 0, .5, 1, 0], 3)); aguas.setIndex([3, 2, 5, 3, 5, 4, 1, 0, 4, 1, 4, 5, 0, 3, 4, 2, 1, 5]); const duas = aguas.toNonIndexed(); duas.computeVertexNormals();
  const casas = CASAS.filter(([x, z, w, d]) => R.perto(R.CHEGADA, x, z)[0] > 3 + Math.min(w, d) / 2 || x < -30 && z > 85 && z < 100), pc = new THREE.InstancedMesh(caixa, B.mat(0xffffff, .9), casas.length), tc = new THREE.InstancedMesh(duas, B.mat(0xffffff, .7), casas.length);
  casas.forEach(([x, z, w, d, g, h, , c], i) => { if (w < d) [w, d, g] = [d, w, g + 90]; const y = Math.min(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => R.medido(x + a * w * .4, z + b * d * .4))), t = h > 12 ? .3 : Math.min(1.9, d * .22), a = -g * Math.PI / 180; pc.setMatrixAt(i, B.matriz(x, y + (h - t - .6) / 2, z, 0, a, 0, w - .9, h - t + .6, d - .9)); pc.setColorAt(i, cor.set([0xe9e2d3, 0xd9d6cd, 0xd8c6a9, 0xe9e7e0, 0xc3c8c8][i % 5])); tc.setMatrixAt(i, B.matriz(x, y + h - t - .3, z, 0, a, 0, w, t, d)); tc.setColorAt(i, cor.set("#" + c)); });
  for (const o of [pc, tc]) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; cena.add(o); }

  // ---------- santuário e pagode: por enquanto, só o volume nas medidas reais ----------
  const no = (x, z, g) => { const y = chao(x, z), G = B.matriz(x, y, z, 0, g, 0); return { y, bloco: (a, b, c, w, h, d, mt) => L.por(new THREE.BoxGeometry(w, h, d), mt, G.clone().multiply(B.matriz(a, b + h / 2, c))), telhado: (a, b, c, w, d, h, mt, o = {}) => L.por(B.telhado(w, d, h, { topo: .5, bico: .2, ...o }), mt, G.clone().multiply(B.matriz(a, b, c))) }; };
  { const { x, z, giro } = R.SALAO, n = no(x, z, giro); n.bloco(0, -.6, 0, 9.6, 1.1, 12.4, m.pedra); n.bloco(0, .5, 1.6, 7.4, 3.6, 7, m.madeira); n.telhado(0, 4, 1.6, 10.6, 10.4, 4.6, m.telha); n.bloco(0, .5, -4.4, 4.4, 4, 3.4, m.madeira); n.telhado(0, 4.4, -4.4, 6.4, 5.4, 2.6, m.telha); n.bloco(0, .5, 6.3, 1.4, 1, .7, m.vermelho); }
  { const { x, z } = R.PAGODE, n = no(x, z, 0); n.bloco(0, -.4, 0, 9.4, 1.4, 9.4, m.concreto); const larg = [10.4, 9.6, 8.9, 8.2, 7.6], corpo = [4.6, 4.05, 3.75, 3.45, 3.2]; for (let i = 0; i < 5; i++) { const y = 1 + (i ? 3.05 + 2.2 * i - 2.2 : 0), h = i ? 2.2 : 3.05; n.bloco(0, y, 0, corpo[i], h, corpo[i], m.cal); n.bloco(0, y + h - .5, 0, corpo[i] + .3, .35, corpo[i] + .3, m.vermelho); if (i) n.bloco(0, y + .75, 0, corpo[i] + 1.3, .5, corpo[i] + 1.3, m.vermelho); n.telhado(0, y + h, 0, larg[i], larg[i], i < 4 ? 1.05 : 1.8, m.cobre, { topo: .02 + (i < 4 ? .4 : 0), bico: .28 }); } n.bloco(0, 14.4, 0, .22, 5.1, .22, m.preto);
    for (const [a, c, w, d] of [[0, 6.6, 13.2, .08], [0, -6.6, 13.2, .08], [6.6, 0, .08, 13.2], [-6.6, 0, .08, 13.2]]) for (const h of [.4, .9, 1.4]) n.bloco(a, h, c, w, .06, d, m.preto); }
  const torii = (x, z, g, a) => B.torii(L, x, chao(x, z), z, a, g, m); torii(-20.2, 16.4, .2, 6.5);
  { const n = no(-4.6, -3.2, .2); n.bloco(0, 0, 0, 1.6, 2, 1.6, m.madeira); n.telhado(0, 2, 0, 2.6, 2.6, 1, m.telha); } // Shiogama
  { const n = no(-7.5, -76.5, .6); n.bloco(0, 0, 0, 1.6, 2, 1.6, m.madeira); n.telhado(0, 2, 0, 2.6, 2.6, 1, m.telha); } // Atago
  { const n = no(-44.4, -51.6, .62); n.bloco(0, -.3, 0, 4.6, 1.6, 6.2, m.madeira); for (const a of [-2, 2]) for (const c of [-2.8, 2.8]) n.bloco(a, 1.3, c, .26, 2.8, .26, m.madeira); n.telhado(0, 4.1, 0, 7.2, 8.6, 2.2, m.telha); } // palco de kagura
  { const n = no(-38.8, -29.4, .5); for (const a of [-1.3, 1.3]) for (const c of [-1, 1]) n.bloco(a, 0, c, .2, 2.5, .2, m.madeira); n.bloco(0, 0, 0, 1.9, .8, 1, m.pedra); n.telhado(0, 2.5, 0, 4.6, 3.8, 1.5, m.telha); } // fonte
  { const n = no(-59, -57.6, .62); n.bloco(0, -.3, 0, 2.6, 3, 7.4, m.cal); n.telhado(0, 2.7, 0, 4, 8.6, 1, m.telha); } // balcão de amuletos
  { const n = no(26, -217, -.6); n.bloco(0, -.6, 0, 8, 3.4, 4, m.cal); n.telhado(0, 2.8, 0, 9.4, 5.6, 1.6, m.verde); } // banheiros
  // food truck: a vaga asfaltada do pátio, onde a foto aérea mostra um veículo branco parado
  { const n = no(-27.2, -21.4, -.6); n.bloco(0, .45, -.4, 2.1, 2.2, 4.2, m.truck); n.bloco(0, .45, 2.3, 2, 1.3, 1.3, m.azul); n.bloco(0, 1.75, 2, 1.9, .7, .8, m.preto); n.bloco(1.35, 1.95, -.4, 1.1, .08, 2.6, m.vermelho); n.bloco(1.09, 1.15, -.4, .1, .8, 2.2, m.preto); n.bloco(1.25, 1.05, -.4, .4, .06, 2.4, m.madeira); for (const a of [-.9, .9]) for (const c of [-1.6, 2]) L.por(new THREE.CylinderGeometry(.36, .36, .24, 14).rotateZ(Math.PI / 2), m.preto, B.matriz(-27.2, n.y + .36, -21.4, 0, -.6, 0).multiply(B.matriz(a, 0, c)));
    for (const [a, c] of [[3.4, -1.2], [4.2, 1.2]]) { n.bloco(a, 0, c, .7, .74, .7, m.madeira); for (const d of [-.8, .8]) n.bloco(a, 0, c + d, .4, .45, .4, m.pedraE); } }
  // mirante: três degraus largos de madeira e o guarda-corpo, 8 m acima do largo do pagode
  { const { x0, x1, z0, z1, y } = R.MIRANTE, xm = (x0 + x1) / 2, w = x1 - x0; L.bloco(xm, y - .9, (z0 + z1) / 2, w, .88, z1 - z0, m.madeira); for (const h of [.35, .7, 1.05]) { L.bloco((x0 + 1.9) / 2, y + h, z1, 1.9 - x0, .05, .06, m.aco); L.bloco((x1 + 4.9) / 2, y + h, z1, x1 - 4.9, .05, .06, m.aco); } for (let x = x0; x <= x1; x += 1.8) if (x < 1.9 || x > 4.9) L.bloco(x, y, z1, .06, 1.05, .06, m.aco); }
  // onde o mapa acaba há um motivo: obra no canal, portão e cancela
  const fecha = (x, z, g, w) => { const n = no(x, z, g); for (const a of [-w / 2, 0, w / 2]) n.bloco(a, 0, 0, .1, 1.1, .1, m.preto); n.bloco(0, .55, 0, w, .35, .06, m.aviso); }; fecha(-17, 105.4, 1.35, 5); fecha(3.4, 113.6, -.95, 4.8); fecha(50.4, 175.4, .73, 4.6);
  // lanterna vermelha que marca a entrada (ponto exato a confirmar) e lanternas do caminho
  const lanterna = (x, z, mt) => { const n = no(x, z, 0); n.bloco(0, 0, 0, .14, 1.7, .14, mt); n.bloco(0, 1.7, 0, .36, .45, .36, m.cal); n.telhado(0, 2.15, 0, .7, .7, .25, mt); }; lanterna(-16.8, 100.2, m.vermelho); lanterna(-18.2, 53.8, m.vermelho); for (const [x, z] of [[-15.5, 40], [-20.6, 34], [-17.4, 20.6], [-24, 20.2], [-21.8, 8.6], [-27.4, 3], [-20, -12], [-30, -31], [-41, -43], [-51, -63]]) lanterna(x, z, m.madeira);

  // ---------- árvores: cada copa medida, com a altura dela ----------
  const bruto = Uint8Array.from(atob(ARVORES), c => c.charCodeAt(0)), av = new Uint16Array(bruto.buffer), grupos = new Map(), estorva = (x, z) => R.livre(x, z, -.5) || Math.hypot(x - R.SALAO.x, z - R.SALAO.z) < 7 || Math.hypot(x + 44.4, z + 51.6) < 4.5 || Math.hypot(x + 59, z + 57.6) < 4 || Math.hypot(x + 38.8, z + 29.4) < 3 || Math.hypot(x + 27.2, z + 21.4) < 4.6 || Math.hypot(x + 20.2, z - 16.4) < 6 || R.perto(R.CHEGADA, x, z)[0] < 3.2;
  for (let i = 0; i < av.length; i += 3) { let x = av[i] / 2 - 232, z = av[i + 1] / 2 - 332; const h = (av[i + 2] >> 1) / 4, t = av[i + 2] & 1; if (estorva(x, z)) { let ok = false; for (let a = 0; a < 12 && !ok; a++) for (const d of [1.5, 2.5, 3.5]) { const u = x + Math.cos(a / 12 * 6.283) * d, v = z + Math.sin(a / 12 * 6.283) * d; if (!estorva(u, v)) { x = u; z = v; ok = true; break; } } if (!ok) continue; } // a copa medida pode estar sobre o caminho; o tronco, não
    const g = `${t}${Math.floor(x / 116)},${Math.floor(z / 136)}`; if (!grupos.has(g)) grupos.set(g, [t, []]); grupos.get(g)[1].push([x, R.medido(x, z), z, h]); }
  const cone = (r, y0, h) => new THREE.ConeGeometry(r, h, 7, 1, true).translate(0, y0 + h / 2, 0).toNonIndexed(), copaC = B.juntar([cone(.17, .28, .42), cone(.13, .5, .5)]), ico = (r, x, y, z) => new THREE.IcosahedronGeometry(r, 1).scale(1, .8, 1).translate(x, y, z), copaL = B.juntar([ico(.3, 0, .68, 0), ico(.2, .2, .55, .1), ico(.2, -.17, .52, -.13)]), tronco = new THREE.CylinderGeometry(.012, .02, .6, 5, 1, true).translate(0, .3, 0), mt = B.mat(0x5a4838, .95), mc = B.mat(0xffffff, 1, 0, { flatShading: true }); let nArv = 0;
  for (const [t, l] of grupos.values()) { const a = new THREE.InstancedMesh(tronco, mt, l.length), b = new THREE.InstancedMesh(t ? copaL : copaC, mc, l.length); nArv += l.length; l.forEach(([x, y, z, h], i) => { const e = t ? Math.min(h, 13) * rnd(.85, 1.1) : Math.max(h * .8, 5) * rnd(.85, 1.1), M = B.matriz(x, y - .2, z, 0, rnd(0, 6), 0, e, h + .2, e); a.setMatrixAt(i, M); b.setMatrixAt(i, M); b.setColorAt(i, cor.set(t ? [0x6f8a4a, 0x7f9a55, 0x5f7d45, 0x8aa060][acaso() * 4 | 0] : [0x3f5a41, 0x4a6549, 0x37503c][acaso() * 3 | 0])); }); for (const o of [a, b]) { o.castShadow = true; o.receiveShadow = true; o.computeBoundingSphere(); cena.add(o); } }

  // ---------- longe: a mata do morro, a cidade até o pé do Fuji, as serras e o Fuji ----------
  const fora = (x, z) => x < -236 || x > 236 || z < -336 || z > 216;
  B.mata(cena, Array.from({ length: 900 }, () => { const x = rnd(-560, 700), z = rnd(-700, 60); return [x, R.alem(x, z) + 2, z, rnd(5, 10)]; }).filter(([x, y, z]) => fora(x, z) && y > -6), ["#4d6b45", "#5f7f52", "#3d5a3f"], 63);
  const onde = (z0, z1, w) => (r) => { const z = z0 + r() * (z1 - z0), x = (r() - .5) * w, y = R.alem(x, z); return !fora(x, z) || y > 4 && z < 200 || (x % 34 + 34) % 34 < 5 || (z % 46 + 46) % 46 < 5 ? null : [x, y, z]; }; casinhas(cena, 1500, onde(-200, 700, 1100), { semente: 64 }); casinhas(cena, 2200, onde(700, 1500, 1700), { semente: 65 });
  serras(cena, ceu, [{ raio: 2150, alt: 330, cor: 0x5b7a86, ar: .5, falha: (a) => .12 + .88 * THREE.MathUtils.smoothstep(-Math.sin(a), -.35, .2) }], { base: -30 });
  // Fuji: rumo 203 graus e 9,7 graus acima do horizonte, como do lugar de verdade (17 km)
  const FUJI = [154, 1793]; if (!ceu.fechado) B.fuji(cena, ...FUJI, 345, { hora: sit.hora, estacao: sit.estacao, base: 0 });
  // gente parada, só para dar a medida
  for (const [x, z, g] of [[-13.4, 104.2, 2.6], [-19.6, 30.4, 3], [-25, -19.8, 2.2], [-46, -58, 3.4], [.6, -60, 3.1], [-12, -200, 0], [-3, -232.8, 0], [8, -232.8, .2], [2.6, -186, 2.8]]) B.pessoa(cena, x, chao(x, z), z, g, B.roupa(Math.abs(Math.round(x * 7 + z))), {});
  L.fechar();

  const [ix, iz] = R.em(R.CHEGADA, 1.6);
  return { pronto, ceu, ev: ceu.ev, inicio: { x: ix, z: iz, giro: .73 }, saida: [ix, chao(ix, iz), iz], assuntos: [], mirantes: { Pagode: [2, -233] }, espelhos: [], chao, livre: R.livre, posicionar() {}, nArv,
    alcancar: [["Passagem sob o viaduto", 24.4, 146.6], ["Ponte", -4, 113.5], ["Pé da primeira escadaria", -16, 51.8], ["Grande portão", -21, 13], ["Food truck", -24, -20.5], ["Pátio", -40, -45], ["Salão", -58.5, -69.5], ["Pé da grande escadaria", 0, -9.6], ["Rua em zigue-zague", -47, -120.8], ["Praça do pagode", -10, -200], ["Mirante", -10, -234], ["Trilha das cerejeiras", 62, -198]] };
}
