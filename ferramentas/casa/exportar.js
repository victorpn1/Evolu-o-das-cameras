// Passa a casa do jogo para o Blender: escreve <pasta>/casa-<hora>.json (peças e materiais) e .bin (triângulos no lugar, com normal).
// Uso: node ferramentas/casa/exportar.js <pasta> tarde noite
const http = require("http"), fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const RAIZ = path.join(__dirname, "../.."), TIPO = { ".js": "text/javascript", ".json": "application/json", ".webp": "image/webp", ".wasm": "application/wasm" }, [PASTA, ...HORAS] = process.argv.slice(2);
(async () => {
  const srv = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split("?")[0]);
    if (u === "/jogo/v.html") return r.setHeader("content-type", "text/html").end('<meta charset="utf-8"><script type="importmap">{"imports":{"three":"/jogo/vendor/three.module.min.js"}}</script><body>');
    const f = path.join(RAIZ, u); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end(); }
    r.setHeader("content-type", TIPO[path.extname(f)] || "application/octet-stream"); fs.createReadStream(f).pipe(r);
  });
  await new Promise(ok => srv.listen(0, "127.0.0.1", ok)); const b = await chromium.launch();
  await Promise.all(HORAS.map(async hora => {
    const p = await b.newPage(); p.on("pageerror", e => { console.log("erro:", e.message); process.exitCode = 1; }); await p.goto(`http://127.0.0.1:${srv.address().port}/jogo/v.html`);
    const r = await p.evaluate(async (hora) => {
      const T = await import("three"), { montarCasa } = await import("./casa.js"), C = montarCasa({ pecas: [], env: null, hora, gravando: true, abrirModelo: async () => null }); await C.pronto; C.cena.updateMatrixWorld(true);
      const tela = document.createElement("canvas"); tela.width = tela.height = 16; const g = tela.getContext("2d", { willReadFrequently: true }), medias = new Map(), c = new T.Color();
      const media = (t) => { if (!medias.has(t)) { let q = [1, 1, 1]; try { g.fillStyle = "#fff"; g.fillRect(0, 0, 16, 16); g.drawImage(t.image, 0, 0, 16, 16); const d = g.getImageData(0, 0, 16, 16).data; q = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) { c.setRGB(d[i] / 255, d[i + 1] / 255, d[i + 2] / 255, T.SRGBColorSpace); q[0] += c.r / 256; q[1] += c.g / 256; q[2] += c.b / 256; } } catch { } medias.set(t, q); } return medias.get(t); };
      const malhas = []; C.imoveis.traverse(o => { if (o.isMesh && o.userData.luz) malhas.push([o.userData.luz, o]); }); let k = 0; C.mesa().traverse(o => { if (o.isMesh && o.material.visible) malhas.push([`*mesa${k++}`, o]); });
      const pecas = [], pos = [], nor = [], ind = []; let nv = 0, ni = 0; const v = new T.Vector3(), N = new T.Matrix3();
      for (const [nome, o] of malhas) {
        const m = o.material, G = o.geometry, P = G.attributes.position, Q = G.attributes.normal, cor = m.color.clone(), md = m.map ? media(m.map) : [1, 1, 1]; N.getNormalMatrix(o.matrixWorld); const vira = o.matrixWorld.determinant() < 0;
        const a = new Float32Array(P.count * 3), b = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld).toArray(a, i * 3); v.fromBufferAttribute(Q, i).applyMatrix3(N).normalize().toArray(b, i * 3); }
        const I = G.index ? Uint32Array.from(G.index.array) : Uint32Array.from({ length: P.count }, (_, i) => i);
        pecas.push({ nome, v: [nv, P.count], i: [ni, I.length], indexada: !!G.index, vira, cor: [cor.r * md[0], cor.g * md[1], cor.b * md[2]], metal: m.metalness || 0, acesa: !!m.isMeshBasicMaterial, vidro: m.transparent ? m.opacity : 1, decalque: !!m.polygonOffset, dupla: m.side === T.DoubleSide, chapa: o.name });
        pos.push(a); nor.push(b); ind.push(I); nv += P.count; ni += I.length;
      }
      const tudo = await new Blob([...pos, ...nor, ...ind]).arrayBuffer(), u = new Uint8Array(tudo); let t = ""; for (let i = 0; i < u.length; i += 32768) t += String.fromCharCode(...u.subarray(i, i + 32768));
      return { meta: { hora, nv, ni, pecas }, bin: btoa(t) };
    }, hora);
    fs.writeFileSync(path.join(PASTA, `casa-${hora}.json`), JSON.stringify(r.meta)); fs.writeFileSync(path.join(PASTA, `casa-${hora}.bin`), Buffer.from(r.bin, "base64"));
    console.log(hora, r.meta.pecas.length, "peças,", Math.round(r.meta.nv / 1e3), "mil vértices,", Math.round(r.meta.ni / 3e3), "mil triângulos");
  }));
  await b.close(); srv.close();
})();
