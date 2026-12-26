// Prepara os dois guardiões Niō do portão Hōzōmon, do Museu de Arte de Cleveland (CC0): espelha, para o gesto ficar do lado da
// passagem como no Sensō-ji, põe em metros com a base em y = 0, reduz malha e textura e pinta como os de lá: pele vermelha gasta,
// saia turquesa desbotada, a pedra da base escura. Fontes em jogo/modelos/rua/CREDITOS.md.
// Uso, de uma pasta com os pacotes instalados (npm i @gltf-transform/core @gltf-transform/functions @gltf-transform/extensions meshoptimizer sharp):
//   node nio.mjs <pasta com a/ e un/, os zips glTF abertos> <pasta de saída>
import { createRequire } from "node:module"; import { pathToFileURL } from "node:url"; import path from "node:path";
const pedir = createRequire(path.join(process.cwd(), "x.js")), traz = (n) => import(pathToFileURL(pedir.resolve(n)).href);
const { NodeIO } = await traz("@gltf-transform/core"), { ALL_EXTENSIONS } = await traz("@gltf-transform/extensions"), { weld, simplify, textureCompress, meshopt, prune, dedup, getBounds } = await traz("@gltf-transform/functions");
const { MeshoptSimplifier, MeshoptEncoder, MeshoptDecoder } = await traz("meshoptimizer"), sharp = (await traz("sharp")).default; await Promise.all([MeshoptSimplifier.ready, MeshoptEncoder.ready]);
const [ORIG, SAIDA] = process.argv.slice(2), io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.encoder": MeshoptEncoder, "meshopt.decoder": MeshoptDecoder });
const ALTURA = 4.5, passo = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const PELE = [.44, .19, .14], SAIA = [.2, .56, .68], CINTO = [.66, .5, .34], BASE = [.3, .27, .25];
for (const [nome, joelho, cintura, faixa, mao] of [["a", .29, .535, .575, (x) => x > .58], ["un", .29, .535, .575, (x, t) => x < -.14 && t > .535 || x < -.6]]) {
  const d = await io.read(path.join(ORIG, nome, "scene.gltf")), cena = d.getRoot().listScenes()[0], b = getBounds(cena), H = b.max[1] - b.min[1], e = ALTURA / H, meio = [0, 2].map(i => (b.max[i] + b.min[i]) / 2);
  cena.traverse(n => { const m = n.getMesh(); if (!m) return; const M = n.getWorldMatrix(); for (const p of m.listPrimitives()) { p.setAttribute("TANGENT", null); const P = p.getAttribute("POSITION"), N = p.getAttribute("NORMAL"), c = new Float32Array(P.getCount() * 3), v = [], k = [];
    const vira = (a, t) => [0, 1, 2].map(i => a[0] * M[i] + a[1] * M[4 + i] + a[2] * M[8 + i] + (t ? M[12 + i] : 0));
    for (let i = 0; i < P.getCount(); i++) { const q = vira(P.getElement(i, v), 1), n = vira(N.getElement(i, k), 0), l = Math.hypot(...n), x = -(q[0] - meio[0]) * e, y = (q[1] - b.min[1]) * e, z = (q[2] - meio[1]) * e; P.setElement(i, [x, y, z]); N.setElement(i, [-n[0] / l, n[1] / l, n[2] / l]);
      const t = y / ALTURA + .008 * Math.sin(x * 9 + z * 7), pano = t > .46 && mao(x, t) ? 0 : 1, barra = passo(-.1, -.2, z) * passo(.1, .13, t), s = pano * Math.max(barra, passo(joelho - .015, joelho + .02, t)) * (1 - passo(cintura - .012, cintura + .012, t)), f = pano * passo(cintura - .012, cintura + .012, t) * (1 - passo(faixa - .008, faixa + .008, t)), r = 1 - passo(.1, .125, t);
      for (let j = 0; j < 3; j++) { let w = PELE[j] + (SAIA[j] - PELE[j]) * s; w += (CINTO[j] - w) * f; w += (BASE[j] - w) * r; c[i * 3 + j] = Math.min(1, w * 1.5); } }
    p.setAttribute("COLOR_0", d.createAccessor().setType("VEC3").setArray(c).setBuffer(P.getBuffer())); const I = p.getIndices(), a = I.getArray(); for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } I.setArray(a); } });
  const malha = d.getRoot().listMeshes()[0]; for (const f of cena.listChildren()) cena.removeChild(f); cena.addChild(d.createNode(nome).setMesh(malha));
  for (const m of d.getRoot().listMaterials()) { m.setMetallicRoughnessTexture(null).setMetallicFactor(0).setRoughnessFactor(.72).setNormalScale(1); const t = m.getNormalTexture(), p = await sharp(t.getImage(), { limitInputPixels: false }).resize(1024, 1024).removeAlpha().raw().toBuffer(); for (let i = 0; i < p.length; i += 3) p[i] = 255 - p[i]; t.setImage(await sharp(p, { raw: { width: 1024, height: 1024, channels: 3 } }).png().toBuffer()).setMimeType("image/png"); }
  await d.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: .34, error: .002 }), prune({ keepAttributes: false }), dedup(), textureCompress({ encoder: sharp, targetFormat: "webp", resize: [1024, 1024], quality: 82 }), meshopt({ encoder: MeshoptEncoder, level: "medium" }));
  const g = await io.writeBinary(d); (await import("node:fs")).writeFileSync(path.join(SAIDA, `nio-${nome}.glb`), g); console.log(nome, g.length, malha.listPrimitives().map(p => p.getIndices().getCount() / 3));
}
