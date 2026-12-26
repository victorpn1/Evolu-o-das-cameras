// Abre a loja como no jogo e entrega a gravar.py o que fica parado: triângulos, cor média e as lâmpadas.
// Uso: node ferramentas/loja/exportar.js <pasta> <semente>
// O estoque muda a cada visita; por isso gravar.sh passa por várias sementes, e a luz é a média delas.
const http = require("http"), fs = require("fs"), path = require("path"), { chromium } = require("playwright"), RAIZ = path.join(__dirname, "../.."), [saida, semente] = process.argv.slice(2);
(async () => {
  fs.mkdirSync(saida, { recursive: true });
  const srv = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split("?")[0]).replace(/\/$/, "/index.html");
    if (q.method === "POST") { q.pipe(fs.createWriteStream(path.join(saida, path.basename(u)))).on("finish", () => r.end("ok")); return; }
    const f = path.join(RAIZ, u); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end(); }
    r.setHeader("content-type", { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".wasm": "application/wasm", ".json": "application/json", ".webp": "image/webp", ".woff2": "font/woff2" }[path.extname(f)] || "application/octet-stream"); fs.createReadStream(f).pipe(r);
  }); await new Promise(o => srv.listen(0, "127.0.0.1", o));
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage({ viewport: { width: 200, height: 120 } }); p.on("pageerror", e => console.log("erro", e.message));
  await p.addInitScript(() => { window.requestAnimationFrame = () => 1; }); // não precisa desenhar
  await p.goto(`http://127.0.0.1:${srv.address().port}/jogo/?semente=${semente}`);
  await p.waitForFunction(() => window.loja, null, { polling: 300, timeout: 90000 });
  await p.waitForFunction(() => loja.pegaveis.filter(x => x.userData.ficha).length >= 9, null, { polling: 500, timeout: 60000 }).catch(() => console.log("sem todos os modelos"));
  await p.waitForTimeout(2500);
  console.log(semente, await p.evaluate(async () => {
    const { THREE: T, cena, vendedor } = loja, [A, B] = (await import("./luz-loja.js")).CAIXA; cena.updateMatrixWorld(true);
    const tela = document.createElement("canvas"); tela.width = tela.height = 16; const g = tela.getContext("2d", { willReadFrequently: true }), lin = (v) => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, medias = new Map();
    const media = (t) => { if (!t?.image) return [1, 1, 1]; if (!medias.has(t)) { g.fillStyle = "#fff"; g.fillRect(0, 0, 16, 16); try { g.drawImage(t.image, 0, 0, 16, 16); } catch { return [.5, .5, .5]; } const d = g.getImageData(0, 0, 16, 16).data, s = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) s[k] += lin(d[i + k] / 255) / 256; medias.set(t, s); } return medias.get(t); };
    let pos = [], cor = [], total = 0; const P32 = [], C32 = [], fecha = () => { P32.push(new Float32Array(pos)); C32.push(new Float32Array(cor)); total += pos.length / 9; pos = []; cor = []; }, luzes = [], v = [0, 1, 2].map(() => new T.Vector3()), mx = new T.Matrix4(), w = new T.Matrix4(), c = new T.Color(), caixa = new T.Box3(); let fora = 0;
    const gente = (o) => { for (let q = o; q; q = q.parent) if (q.userData.pessoas || q === vendedor.no) return true; return false; };
    // as caixas simples das câmeras (invisíveis, usadas pela mira) fazem a sombra no lugar dos desenhos detalhados
    const simples = new Set(["corpo", "topo", "lente"].map(k => loja.malhasInst[k])), visto = (o) => { if (simples.has(o)) return true; for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
    cena.traverse(o => {
      if (!o.isMesh || Array.isArray(o.material) || !visto(o) || gente(o)) return; const k = o.material;
      if (o.isInstancedMesh && !simples.has(o) && (o.geometry.index?.count ?? o.geometry.attributes.position.count) > 2400) { fora++; return; } // o desenho detalhado das câmeras
      if (k.emissiveIntensity > 2 && !k.emissiveMap) { caixa.setFromObject(o); const t = caixa.getSize(new T.Vector3()), m = caixa.getCenter(new T.Vector3()), e = ["x", "y", "z"].reduce((a, q) => t[q] > t[a] ? q : a, "x"), a = m.clone(), z = m.clone(); a[e] -= t[e] / 2; z[e] += t[e] / 2; luzes.push({ a: a.toArray(), b: z.toArray(), teto: m.y > 2.1 }); return; }
      if (!k.color || k.isShaderMaterial || k.transparent && k.opacity < .8 && !k.map) { fora++; return; }
      const mm = media(k.map), tinge = k.vertexColors && o.geometry.attributes.color, P = o.geometry.attributes.position, I = o.geometry.index, n = I ? I.count : P.count;
      for (let q = 0; q < (o.isInstancedMesh ? o.count : 1); q++) { if (pos.length > 2e5) fecha();
        mx.copy(o.matrixWorld); c.copy(k.color); if (o.isInstancedMesh) { o.getMatrixAt(q, w); mx.multiply(w); if (o.instanceColor) { const x = o.instanceColor; c.r *= x.getX(q); c.g *= x.getY(q); c.b *= x.getZ(q); } }
        for (let i = 0; i < n; i += 3) {
          const ii = [0, 1, 2].map(j => I ? I.getX(i + j) : i + j); ii.forEach((j, e) => v[e].fromBufferAttribute(P, j).applyMatrix4(mx));
          if (Math.max(v[0].z, v[1].z, v[2].z) < A[2] - .6 || Math.min(v[0].z, v[1].z, v[2].z) > B[2] + .6) continue;
          for (const e of v) pos.push(e.x, e.y, e.z); const t = tinge ? [0, 1, 2].map(e => (tinge.getComponent(ii[0], e) + tinge.getComponent(ii[1], e) + tinge.getComponent(ii[2], e)) / 3) : [1, 1, 1];
          cor.push(...["r", "g", "b"].map((e, j) => Math.min(.85, c[e] * mm[j] * t[j] * (k.metalness > .5 ? .7 : 1))));
        }
      }
    });
    const manda = (n, a) => fetch("/" + n, { method: "POST", body: a }); fecha(); await manda("pos.f32", new Blob(P32)); await manda("cor.f32", new Blob(C32)); await manda("dados.json", JSON.stringify({ luzes }));
    return `${total} triângulos, ${luzes.length} tubos (${luzes.filter(l => l.teto).length} no teto), ${fora} conjuntos de fora`;
  })); await b.close(); srv.close();
})();
