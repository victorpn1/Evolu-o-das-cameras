// Monta o Sensō-ji como no jogo e entrega a gravar.py tudo o que fica parado: triângulos, cor média, o que brilha, o céu e o sol.
// Uso: node ferramentas/templo/exportar.js <pasta de saída> <manha|noite>
const http = require("http"), fs = require("fs"), path = require("path"), { chromium } = require("playwright"), RAIZ = path.join(__dirname, "../.."), [saida, hora] = process.argv.slice(2);
(async () => {
  fs.mkdirSync(saida, { recursive: true });
  const srv = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split("?")[0]);
    if (q.method === "POST") { q.pipe(fs.createWriteStream(path.join(saida, path.basename(u)))).on("finish", () => r.end("ok")); return; }
    if (u === "/jogo/v.html") { r.setHeader("content-type", "text/html"); return r.end('<meta charset="utf-8"><script type="importmap">{"imports":{"three":"/jogo/vendor/three.module.min.js"}}</script><body>'); }
    const f = path.join(RAIZ, u); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end(); }
    r.setHeader("content-type", { ".js": "text/javascript", ".wasm": "application/wasm", ".json": "application/json", ".webp": "image/webp" }[path.extname(f)] || "application/octet-stream"); fs.createReadStream(f).pipe(r);
  }); await new Promise(o => srv.listen(0, "127.0.0.1", o));
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage(); p.on("pageerror", e => console.log("erro", e.message)); p.on("console", m => m.type() === "error" && console.log(m.text()));
  await p.goto(`http://127.0.0.1:${srv.address().port}/jogo/v.html`);
  console.log(hora, await p.evaluate(async (hora) => {
    const T = await import("three"), C = await import("./passeios/calendario.js"), m = await import("./passeios/templo.js"), { CAIXAS } = await import("./luz-templo.js");
    const R = new T.WebGLRenderer(), cena = new T.Scene(), L = m.montar({ cena, renderer: R, sit: { ...C.situacao(21, "templo", hora), tempo: "limpo", gravar: true } }); await L.pronto; L.posicionar(4); cena.updateMatrixWorld(true);
    const tela = document.createElement("canvas"); tela.width = tela.height = 16; const g = tela.getContext("2d", { willReadFrequently: true }), lin = (v) => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, medias = new Map();
    const media = (t) => { if (!t?.image) return [1, 1, 1]; if (!medias.has(t)) { g.clearRect(0, 0, 16, 16); try { g.drawImage(t.image, 0, 0, 16, 16); } catch { return [.6, .6, .6]; } const d = g.getImageData(0, 0, 16, 16).data, s = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) s[k] += lin(d[i + k] / 255) / 256; medias.set(t, s); } return medias.get(t); };
    const pos = [], cor = [], bri = [], v = [new T.Vector3(), new T.Vector3(), new T.Vector3()], mx = new T.Matrix4(), so = [], dentro = (x, y, z) => ["salao", "portao"].some(n => { const [a, q] = CAIXAS[n]; return x > a[0] && x < q[0] && y > a[1] && y < q[1] && z > a[2] && z < q[2]; });
    let fora = 0; cena.traverse(o => {
      if (!o.isMesh || !o.visible || Array.isArray(o.material)) return; const k = o.material; if (k.isShaderMaterial) return; if (k.alphaTest || k.transparent || k.isSpriteMaterial) { fora++; return; }
      if (o.isInstancedMesh && (!o.castShadow || o.count * (o.geometry.index?.count ?? o.geometry.attributes.position.count) > 3e6)) { fora++; return; }
      const mm = media(k.map), basico = k.isMeshBasicMaterial, a = basico ? [0, 0, 0] : ["r", "g", "b"].map((c, i) => Math.min(.9, k.color[c] * mm[i])), me = basico ? null : media(k.emissiveMap), e = basico ? ["r", "g", "b"].map((c, i) => k.color[c] * mm[i]) : ["r", "g", "b"].map((c, i) => k.emissive[c] * k.emissiveIntensity * me[i]);
      const P = o.geometry.attributes.position, I = o.geometry.index, n = I ? I.count : P.count, tinge = !basico && k.vertexColors && hora === "noite" && o.geometry.attributes.color;
      for (let q = 0; q < (o.isInstancedMesh ? o.count : 1); q++) { mx.copy(o.matrixWorld); if (o.isInstancedMesh) { const w = new T.Matrix4(); o.getMatrixAt(q, w); mx.multiply(w); }
        for (let i = 0; i < n; i += 3) { const ii = [0, 1, 2].map(j => I ? I.getX(i + j) : i + j); ii.forEach((j, w) => v[w].fromBufferAttribute(P, j).applyMatrix4(mx)); const x = [v[0].x, v[1].x, v[2].x], z = [v[0].z, v[1].z, v[2].z]; if (Math.min(...x) > 92 || Math.max(...x) < -150 || Math.min(...z) > 165 || Math.max(...z) < -120) continue;
          for (const w of v) pos.push(w.x, w.y, w.z); cor.push(...a); let l = e; if (tinge && !dentro((x[0] + x[1] + x[2]) / 3, (v[0].y + v[1].y + v[2].y) / 3, (z[0] + z[1] + z[2]) / 3)) { const c = tinge; l = a.map((s, w) => e[w] + s * (c.getComponent(ii[0], w) + c.getComponent(ii[1], w) + c.getComponent(ii[2], w)) / 3); } bri.push(...l); } }
    });
    const manda = (n, a) => fetch("/" + n, { method: "POST", body: new Float32Array(a) }); await manda("pos.f32", pos); await manda("cor.f32", cor); await manda("brilho.f32", bri);
    // o céu, visto de dentro do domo: seis faces de 24 × 24
    const domo = []; cena.traverse(o => { if (o.isMesh) { if (o.material.isShaderMaterial && o.renderOrder === -10) domo.push(o); } }); const cs = new T.Scene(); cs.add(domo[0].clone()); const alvo = new T.WebGLCubeRenderTarget(24, { type: T.FloatType }), cub = new T.CubeCamera(.1, 10, alvo); cs.add(cub); cub.update(R, cs); const ceu = []; for (let f = 0; f < 6; f++) { const d = new Float32Array(24 * 24 * 4); R.readRenderTargetPixels(alvo, 0, 0, 24, 24, d, f); for (let i = 0; i < d.length; i += 4) ceu.push(d[i], d[i + 1], d[i + 2]); } await manda("ceu.f32", ceu);
    const luzes = []; let sol = null; cena.traverse(o => { if (o.isDirectionalLight && o.intensity) { const d = o.position.clone().sub(o.target.position).normalize(); sol = { dir: d.toArray(), cor: o.color.toArray().map(c => c * o.intensity) }; } if (o.isPointLight) luzes.push({ pos: o.position.toArray(), cor: o.color.toArray().map(c => c * o.intensity), alcance: o.distance, queda: o.decay }); }); luzes.push(...(L.gravadas || []));
    await fetch("/dados.json", { method: "POST", body: JSON.stringify({ sol, luzes, amb: cena.environmentIntensity, caixas: CAIXAS, hemi: 0 }) }); return `${pos.length / 9} triângulos, ${fora} conjuntos de fora, ${luzes.length} luzes, amb ${cena.environmentIntensity}`;
  }, hora)); await b.close(); srv.close();
})();
