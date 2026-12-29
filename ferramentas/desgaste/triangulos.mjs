// Abre as câmeras de jogo/modelos/perto e grava só os triângulos (float32) para medir3d.py.
// Uso, na pasta com os pacotes de cameras-prontas.mjs: node triangulos.mjs <jogo> <saída> [ficha ...]
import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module"; import { pathToFileURL } from "node:url";
const pedir = createRequire(path.join(process.cwd(), "x.js")), traz = (n) => import(pathToFileURL(pedir.resolve(n)).href);
const { NodeIO } = await traz("@gltf-transform/core"), { ALL_EXTENSIONS } = await traz("@gltf-transform/extensions"), { MeshoptDecoder } = await traz("meshoptimizer"); await MeshoptDecoder.ready;
const [JOGO, SAIDA, ...SO] = process.argv.slice(2), io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.decoder": MeshoptDecoder }), { MODELOS } = await import("data:text/javascript;base64," + fs.readFileSync(path.join(JOGO, "modelos.js")).toString("base64"));
for (const m of MODELOS) {
  if (SO.length && !SO.includes(m.ficha)) continue; const d = await io.read(path.join(JOGO, m.perto)), sai = [];
  for (const n of d.getRoot().listNodes()) { const M = n.getWorldMatrix(); for (const p of n.getMesh()?.listPrimitives() || []) { const a = p.getAttribute("POSITION"), ix = p.getIndices(), N = ix ? ix.getCount() : a.getCount(), f = new Float32Array(N * 3), v = [];
    for (let i = 0; i < N; i++) { a.getElement(ix ? ix.getScalar(i) : i, v); for (let k = 0; k < 3; k++) f[i * 3 + k] = M[k] * v[0] + M[4 + k] * v[1] + M[8 + k] * v[2] + M[12 + k]; } sai.push(Buffer.from(f.buffer)); } }
  fs.writeFileSync(path.join(SAIDA, m.ficha + ".tri"), Buffer.concat(sai));
}
