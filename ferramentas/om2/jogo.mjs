// As três versões da OM-2 para o jogo, sem a sapata de flash (acessório).  Uso, na pasta com os pacotes de cameras-prontas.mjs: node jogo.mjs <inteiro.glb> <jogo/modelos>
import path from "node:path"; import { createRequire } from "node:module"; import { pathToFileURL } from "node:url";
const pedir = createRequire(path.join(process.cwd(), "x.js")), traz = (n) => import(pathToFileURL(pedir.resolve(n)).href);
const { NodeIO } = await traz("@gltf-transform/core"), { ALL_EXTENSIONS } = await traz("@gltf-transform/extensions"), { weld, simplify, meshopt, prune, cloneDocument } = await traz("@gltf-transform/functions"), { MeshoptSimplifier, MeshoptEncoder, MeshoptDecoder } = await traz("meshoptimizer");
const [de, para] = process.argv.slice(2); await MeshoptEncoder.ready; await MeshoptSimplifier.ready; const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.encoder": MeshoptEncoder, "meshopt.decoder": MeshoptDecoder }), d = await io.read(de);
for (const n of d.getRoot().listNodes()) if (/sapata/i.test(n.getName())) n.dispose();
await d.transform(prune());
const malhas = (x) => x.getRoot().listMeshes().flatMap(m => m.listPrimitives().map(p => [m, p])), tri = (x) => malhas(x).reduce((s, [, p]) => s + p.getIndices().getCount() / 3, 0);
// de longe, letra e número são menores que um ponto da tela
const LETRAS = new Set(["tinta", "branco", "vermelho", "azul", "laranja", "verde", "amarelo"]);
for (const [pasta, razao, erro, tira] of [["", 1], ["longe/", .35, .004, LETRAS], ["distante/", .07, .03, new Set([...LETRAS, "gravado"])]]) {
  const x = cloneDocument(d); if (tira) for (const [m, p] of malhas(x)) if (tira.has(p.getMaterial().getName())) { m.removePrimitive(p); p.dispose(); }
  if (razao < 1) { if (pasta === "distante/") for (const [, p] of malhas(x)) { p.setAttribute("TEXCOORD_1", null); p.getMaterial().setOcclusionTexture(null); } await x.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: razao, error: erro })); }
  await x.transform(prune({ keepAttributes: false }), meshopt({ encoder: MeshoptEncoder, quantizePosition: 16, quantizeNormal: 10, quantizeTexcoord: 14 })); await io.write(path.join(para, pasta, "om2.glb"), x); console.log(pasta || "completa", Math.round(tri(x)), "triângulos,", x.getRoot().listNodes().map(n => n.getName()).join(" "));
}
