// Cercas vivas e moitas com folha de verdade: por dentro um corpo escuro e torto, por fora milhares de raminhos recortados.
// Tudo o que é folha sai num desenho só. A luz vem macia, como se a folhagem fosse redonda, e não carta por carta.
//
//   const F = criarFolhagem(cena, { neve, est, rnd, corpo })     corpo: (geometria, matriz) => põe o miolo na cena
//   F.sebe(x, y, z, larg, alt, fundo, giro); F.moita(x, y, z, r, achata); F.fechar();
import * as THREE from "three";
import * as B from "./base.js";

const raminho = (neve) => B.textura(B.tela(256, 256, (g) => {
  g.clearRect(0, 0, 256, 256); const q = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
  g.lineCap = "round"; for (let k = 0; k < 7; k++) { const a = k * .9, x = 128 + Math.cos(a) * 92, y = 128 + Math.sin(a) * 92; g.strokeStyle = "#5a4a30"; g.lineWidth = 4; g.beginPath(); g.moveTo(128, 128); g.lineTo(x, y); g.stroke(); }
  for (let i = 0; i < 86; i++) { const a = q(i, 1) * 6.283, d = Math.sqrt(q(i, 2)) * 104, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, t = a + (q(i, 3) - .5) * 1.8, l = 13 + q(i, 4) * 9, v = 150 + q(i, 5) * 80 + (d > 70 ? 24 : 0); g.save(); g.translate(x, y); g.rotate(t); g.fillStyle = neve && q(i, 6) < .55 ? "#fff" : `rgb(${v * .97},${v},${v * .8})`; g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, -l * .72, l, 0); g.quadraticCurveTo(0, l * .72, -l, 0); g.fill(); g.strokeStyle = "rgba(40,50,20,.35)"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-l, 0); g.lineTo(l, 0); g.stroke(); g.restore(); }
}));

export function criarFolhagem(cena, { neve = false, est = 1, rnd, corpo }) {
  const l = [], cor = [], CORES = (neve ? ["#dfe8ea", "#8fa58c", "#c6d3cf"] : est === 2 ? ["#6d8a42", "#5b7a38", "#86853c", "#4f6e35"] : est === 0 ? ["#86a850", "#719944", "#98b85c"] : ["#5f8a40", "#4c7636", "#77994a"]).map(c => new THREE.Color(c)), c = new THREE.Color(), n = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Vector3(), z1 = new THREE.Vector3(0, 0, 1), gira = new THREE.Quaternion(), p = new THREE.Vector3();
  const folha = (x, y, z, nx, ny, nz, tam, tom) => { n.set(nx + rnd(-.55, .55), ny + rnd(-.45, .55), nz + rnd(-.55, .55)).normalize(); q.setFromUnitVectors(z1, n).multiply(gira.setFromAxisAngle(z1, rnd(0, 6.28))); const s = tam * rnd(.75, 1.25); l.push(new THREE.Matrix4().compose(p.set(x, y, z), q, e.set(s, s, s))); cor.push(...c.copy(CORES[Math.floor(rnd(0, CORES.length - .001))]).multiplyScalar(tom * rnd(.8, 1.12)).toArray()); };
  const torta = (g, f) => { const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const [x, y, z] = [a.getX(i), a.getY(i), a.getZ(i)], k = Math.sin(x * 3.1 + z * 2.3) * .5 + Math.sin(x * 7.3 - z * 5.1 + y * 4) * .5; a.setXYZ(i, x * (1 + k * f), y * (1 + k * f * .5), z * (1 + k * f)); } g.computeVertexNormals(); return g; };
  return {
    // o alto e os quatro lados; embaixo, menos folha e mais sombra, como fica quando se poda
    sebe(x, y, z, w, h, d, giro = 0) {
      const co = Math.cos(giro), si = Math.sin(giro);
      const nx = Math.max(1, Math.round(w / .5)), nz = Math.max(1, Math.round(d / .5)), g = new THREE.BoxGeometry(w - .16, h - .06, d - .16, nx, 2, nz), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const X = a.getX(i) + x, Z = a.getZ(i) + z, k = Math.sin(X * 2.1 + Z * 1.7) * .035 + Math.sin(X * 5.7 - Z * 4.3) * .025; a.setXYZ(i, a.getX(i) + (d > w ? k : 0), a.getY(i) + (a.getY(i) > 0 ? k * .8 : 0), a.getZ(i) + (w >= d ? k : 0)); } g.computeVertexNormals(); corpo(g, B.matriz(x, y + h / 2 - .03, z, 0, giro, 0));
      const faces = [[w * d, () => [rnd(-w / 2, w / 2), h, rnd(-d / 2, d / 2), 0, 1, 0]], [w * h, () => [rnd(-w / 2, w / 2), Math.sqrt(rnd(0, 1)) * h, d / 2, 0, .2, 1]], [w * h, () => [rnd(-w / 2, w / 2), Math.sqrt(rnd(0, 1)) * h, -d / 2, 0, .2, -1]], [d * h, () => [w / 2, Math.sqrt(rnd(0, 1)) * h, rnd(-d / 2, d / 2), 1, .2, 0]], [d * h, () => [-w / 2, Math.sqrt(rnd(0, 1)) * h, rnd(-d / 2, d / 2), -1, .2, 0]]];
      for (const [area, f] of faces) for (let i = 0; i < area * 40; i++) { const [a, b, c, p, q, r] = f(); folha(x + (a * co + c * si) * .985, y + b - .03, z + (c * co - a * si) * .985, p * co + r * si, q, r * co - p * si, .3, .5 + .5 * b / h); }
    },
    moita(x, y, z, r, achata = .8, { miolo = true, tom = 1 } = {}) {
      if (miolo) corpo(torta(new THREE.IcosahedronGeometry(1, 1), .1), B.matriz(x, y, z, 0, x * 5, 0, r * .9, r * achata * .9, r * .9));
      const k = Math.min(170, Math.round(80 * r * r + 22)); for (let i = 0; i < k; i++) { const v = 1 - 1.55 * (i + .5) / k, a = i * 2.4 + x, s = Math.sqrt(Math.max(0, 1 - v * v)); folha(x + Math.cos(a) * s * r * .97, y + v * r * achata * .97, z + Math.sin(a) * s * r * .97, Math.cos(a) * s, v, Math.sin(a) * s, .2 + r * .2, tom * (.62 + .38 * (v * .5 + .5))); }
    },
    fechar({ noite = false } = {}) {
      const m = new THREE.MeshStandardMaterial({ map: raminho(neve), alphaTest: .42, side: THREE.DoubleSide, roughness: .8 }); if (noite) { m.emissive.set(0x3d5226); m.emissiveMap = m.map; m.emissiveIntensity = .22; }
      m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("#include <beginnormal_vertex>", "vec3 objectNormal = normalize(vec3(0., 0., 1.) + vec3(uv - .5, 0.) * 1.1);"); s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", THREE.ShaderChunk.normal_fragment_begin.replace("gl_FrontFacing ? 1.0 : - 1.0", "1.0")); };
      // em pedaços, para não desenhar o que está fora da vista
      const grupos = new Map(); l.forEach((k, i) => { const g = `${Math.floor(k.elements[12] / 30)},${Math.floor(k.elements[14] / 30)}`; if (!grupos.has(g)) grupos.set(g, []); grupos.get(g).push(i); }); const geo = new THREE.PlaneGeometry(1, 1);
      for (const ids of grupos.values()) { const o = new THREE.InstancedMesh(geo, m, ids.length); ids.forEach((i, j) => { o.setMatrixAt(j, l[i]); o.setColorAt(j, c.fromArray(cor, i * 3)); }); o.receiveShadow = true; o.computeBoundingSphere(); cena.add(o); }
      return l.length;
    },
  };
}
