// Confere os lugares dos passeios: ninguém anda por dentro de paredes ou objetos, o jogador não atravessa nada e a saída é alcançável.
// Uso: node ferramentas/conferir-passeios.js [lugar ...] (precisa do Playwright)
const http = require("http"), fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const RAIZ = path.join(__dirname, ".."), TIPO = { ".js": "text/javascript", ".json": "application/json", ".webp": "image/webp", ".html": "text/html" };
(async () => {
  const lugares = process.argv.slice(2).length ? process.argv.slice(2) : ["parque", "santuario", "shibuya", "rio", "mar"];
  const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split("?")[0]); if (u === "/jogo/v.html") { r.setHeader("content-type", "text/html"); return r.end('<script type="importmap">{"imports":{"three":"/jogo/vendor/three.module.min.js"}}</script><body>'); } const f = path.join(RAIZ, u); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end(); } r.setHeader("content-type", TIPO[path.extname(f)] || "application/octet-stream"); fs.createReadStream(f).pipe(r); }).listen(0);
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage({ viewport: { width: 200, height: 150 } }); let ruim = 0;
  p.on("pageerror", e => { ruim++; console.log("erro:", e.message); });
  await p.goto(`http://localhost:${srv.address().port}/jogo/v.html`);
  for (const l of lugares) {
    const r = await p.evaluate(async (l) => {
      const T = await import("three"), C = await import("./passeios/calendario.js"), m = await import(`./passeios/${l}.js`), R = new T.WebGLRenderer(), cena = new T.Scene(), L = m.montar({ cena, renderer: R, sit: C.situacao(21, l, "manha") }); await L.pronto;
      // grade de 10 cm com tudo que ocupa a altura do corpo (de 35 cm a 1,6 m do chão), menos folhas, capim e o que se move
      const fundo = { santuario: 262, templo: 114 }[l] || 70, frente = { templo: 150, santuario: 182 }[l] || 45, piso = l === "santuario" ? -30 : -3, Q = .1, cheio = new Map(), gente = []; cena.updateMatrixWorld(true);
      const antes = new Map(); cena.traverse(o => { if (o.isInstancedMesh) antes.set(o, o.instanceMatrix.array.slice()); else if (o.isMesh) antes.set(o, o.matrixWorld.elements.slice()); }); L.posicionar(3.3); cena.updateMatrixWorld(true);
      const mudou = (o) => { const a = antes.get(o), z = o.isInstancedMesh ? o.instanceMatrix.array : o.matrixWorld.elements; for (let i = 0; i < z.length; i++) if (Math.abs(a[i] - z[i]) > 1e-6) return true; return false; };
      const A = new T.Vector3(), Bv = new T.Vector3(), D = new T.Vector3(), M = new T.Matrix4();
      const tri = (nome) => { const x0 = Math.min(A.x, Bv.x, D.x), x1 = Math.max(A.x, Bv.x, D.x), z0 = Math.min(A.z, Bv.z, D.z), z1 = Math.max(A.z, Bv.z, D.z); if (x1 < -80 || x0 > 80 || z1 < -fundo || z0 > frente || Math.max(A.y, Bv.y, D.y) < piso) return;
        const n = Math.min(400, Math.max(1, Math.ceil(Math.max(A.distanceTo(Bv), A.distanceTo(D), Bv.distanceTo(D)) / Q))); for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const u = i / n, v = j / n, w = 1 - u - v, x = A.x * w + Bv.x * u + D.x * v, y = A.y * w + Bv.y * u + D.y * v, z = A.z * w + Bv.z * u + D.z * v, h = y - L.chao(x, z); if (h > .35 && h < 1.6) cheio.set(Math.round(x / Q) + "," + Math.round(z / Q), nome); } };
      cena.traverseVisible(o => { if (!o.isMesh || !o.geometry.attributes.position || o.material.isShaderMaterial) return; if (mudou(o)) { if (o.isInstancedMesh && o.frustumCulled === false && !gente.includes(o)) gente.push(o); return; } const mt = o.material; if (mt.alphaTest || mt.transparent) return; const g = o.geometry, ps = g.attributes.position, ix = g.index, nt = (ix ? ix.count : ps.count) / 3; if (o.isInstancedMesh && o.count > 1500) return;
        g.computeBoundingSphere(); for (let k = 0; k < (o.isInstancedMesh ? o.count : 1); k++) { M.copy(o.matrixWorld); if (o.isInstancedMesh) { const q = new T.Matrix4(); o.getMatrixAt(k, q); M.multiply(q); } A.setFromMatrixPosition(M); if (o.isInstancedMesh && (Math.abs(A.x) > 90 || A.z < -fundo - 20 || A.z > frente + 35)) continue; for (let t = 0; t < nt; t++) { const i = (e) => ix ? ix.getX(t * 3 + e) : t * 3 + e; A.fromBufferAttribute(ps, i(0)).applyMatrix4(M); Bv.fromBufferAttribute(ps, i(1)).applyMatrix4(M); D.fromBufferAttribute(ps, i(2)).applyMatrix4(M); tri("#" + (mt.color?.getHexString() || "?")); } } });
      const bate = (x, z, r) => { const n = Math.ceil(r / Q); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) if (Math.hypot(i, j) * Q <= r) { const c = cheio.get((Math.round(x / Q) + i) + "," + (Math.round(z / Q) + j)); if (c) return c; } return null; };
      const choques = new Map(), anota = (mapa, x, z, c) => { const k = `${Math.round(x)},${Math.round(z)} ${c}`; mapa.set(k, (mapa.get(k) || 0) + 1); };
      for (let t = 0; t < 240; t += 1.7) { L.posicionar(t); for (const o of gente) { const a = o.instanceMatrix.array; for (let k = 0; k < o.count; k++) { const x = a[k * 16 + 12], z = a[k * 16 + 14]; if (Math.abs(x) < 60 && z > 5 - fundo && z < frente - 5) { if ((L.portas || []).some(([a, b]) => Math.hypot(a - x, b - z) < 1.7)) continue; const c = bate(x, z, .12); if (c) anota(choques, x, z, c); } } } }
      // anda como o jogador, em passos de 4 cm: um passo maior pularia frestas estreitas que na tela param quem anda
      const PS = .04, passa = new Map(), MX = Math.max(2400, (Math.max(fundo, frente) + 5) / PS), LA = MX * 2 + 200, visto = new Uint8Array(LA * LA), em = (i, j) => (i + LA / 2) * LA + j + LA / 2, i0 = Math.round(L.inicio.x / PS), j0 = Math.round(L.inicio.z / PS), fila = [i0, j0], ok = L.livre(L.inicio.x, L.inicio.z); let sai = 1e9, area = 0; visto[em(i0, j0)] = 1;
      while (fila.length) { const j = fila.pop(), i = fila.pop(), x = i * PS, z = j * PS; area++; sai = Math.min(sai, Math.hypot(x - L.saida[0], z - L.saida[2])); if (i % 5 === 0 && j % 5 === 0) { const c = bate(x, z, .08); if (c) anota(passa, x, z, c); }
        for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) { if (Math.abs(a) > MX || Math.abs(b) > MX || visto[em(a, b)]) continue; visto[em(a, b)] = 1; if (L.livre(a * PS, b * PS)) fila.push(a, b); } }
      // (L.portas: onde a gente entra num prédio e some)
      // cada assunto que se vê de perto (perto: [x, z]) precisa ser alcançável
      const longe = (L.alcancar || []).filter(([, x, z]) => { for (let i = -12; i <= 12; i++) for (let j = -12; j <= 12; j++) { const a = Math.round(x / PS) + i, b = Math.round(z / PS) + j; if (visto[em(a, b)] && L.livre(a * PS, b * PS)) return false; } return true; }).map(([n]) => n);
      const lista = (m) => [...m].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, n]) => `${k} (${n})`); return { ok, sai, area: area * PS * PS | 0, longe, gente: gente.length, choques: lista(choques), passa: lista(passa) };
    }, l);
    if (!r.ok || r.sai > 1.6 || r.longe.length || r.choques.length || r.passa.length) ruim++;
    console.log(`${l}: início ${r.ok ? "livre" : "PRESO"}, saída a ${r.sai.toFixed(1)} m, ${r.area} m² para andar${r.longe.length ? `\n  não dá para chegar em: ${r.longe.join(", ")}` : ""}${r.choques.length ? `\n  pessoas dentro de objetos (x,z cor): ${r.choques.join(" · ")}` : ""}${r.passa.length ? `\n  o jogador atravessa: ${r.passa.join(" · ")}` : ""}`);
  }
  await b.close(); srv.close(); process.exit(ruim ? 1 : 0);
})();
