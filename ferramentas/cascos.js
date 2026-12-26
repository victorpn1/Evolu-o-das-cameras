// Mede o contorno sólido (casco convexo) de cada câmera .glb e grava jogo/cascos.js, usado pela física do caixote (jogo/fisica.js).
// Uso, na raiz do repositório: python3 -m http.server 8123 &  e depois  node ferramentas/cascos.js
// Rode de novo quando entrar uma câmera nova em jogo/modelos.js. Cada câmera vira dois cascos, corpo e lente, com poucos pontos cada.
const { chromium } = require("playwright"), fs = require("fs");
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto("http://localhost:8123/jogo/LEIAME.md");
  await p.setContent(`<base href="http://localhost:8123/jogo/"><script type="importmap">{"imports":{"three":"./vendor/three.module.min.js"}}</script><script type="module">
    import * as THREE from "three"; import { GLTFLoader } from "./vendor/addons/loaders/GLTFLoader.js"; import { MeshoptDecoder } from "./vendor/addons/libs/meshopt_decoder.module.js"; import { MODELOS } from "./modelos.js";
    window.medir = async () => {
      const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), tudo = {}, v = new THREE.Vector3(), N = 70, dirs = [];
      for (let i = 0; i < N; i++) { const y = 1 - 2 * (i + .5) / N, a = i * 2.39996, r = Math.sqrt(1 - y * y); dirs.push([Math.cos(a) * r, y, Math.sin(a) * r]); }
      for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) dirs.push([x, y, z]);
      const casco = (pts) => { const s = new Map(); for (const d of dirs) { let m = -1e9, q; for (const t of pts) { const k = t[0] * d[0] + t[1] * d[1] + t[2] * d[2]; if (k > m) { m = k; q = t; } } if (!q) continue; const r = q.map(n => Math.round(n * 1000) || 0); s.set(r.join(), r); } return [...s.values()].flat(); };
      for (const m of MODELOS) {
        const { scene: o } = await loader.loadAsync(m.longe || m.arquivo), pts = [];
        const cx = new THREE.Box3().setFromObject(o), t = cx.getSize(new THREE.Vector3()), c = cx.getCenter(new THREE.Vector3()), e = m.tamanho / Math.max(t.x, t.y, t.z);
        o.updateMatrixWorld(true);
        o.traverse(g => { if (!g.isMesh) return; const a = g.geometry.attributes.position; for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(g.matrixWorld).sub(c).multiplyScalar(e); if (m.giro) v.applyAxisAngle(new THREE.Vector3(0, 1, 0), m.giro * Math.PI / 180); pts.push(v.toArray()); } });
        // onde acaba o corpo e começa a lente: a última fatia, de trás para a frente, que ainda tem 60% da largura
        const larg = t.x * e, z0 = -t.z * e / 2, F = 24, fatias = Array.from({ length: F }, () => [9, -9]);
        for (const q of pts) { const f = fatias[Math.min(F - 1, (q[2] - z0) / (t.z * e) * F | 0)]; f[0] = Math.min(f[0], q[0]); f[1] = Math.max(f[1], q[0]); }
        let k = F - 1; while (k > 0 && fatias[k][1] - fatias[k][0] < larg * .6) k--;
        const zc = z0 + (k + 1) / F * t.z * e, frente = pts.filter(q => q[2] >= zc - .002);
        tudo[m.ficha] = k >= F - 2 || frente.length < 12 ? [casco(pts)] : [casco(pts.filter(q => q[2] <= zc)), casco(frente)];
      }
      return tudo;
    };</script>`);
  await p.waitForFunction(() => window.medir); const r = await p.evaluate(() => medir()); await b.close();
  fs.writeFileSync("jogo/cascos.js", `// Contorno sólido das câmeras com modelo 3D, em milímetros, a partir do centro delas: [corpo, lente]. Feito por ferramentas/cascos.js; não edite à mão.\nexport const CASCOS = {\n${Object.entries(r).map(([k, l]) => `  "${k}": ${JSON.stringify(l)},`).join("\n")}\n};\n`);
  console.log(Object.entries(r).map(([k, l]) => `${k}: ${l.map(c => c.length / 3).join("+")}`).join("  "));
})();
