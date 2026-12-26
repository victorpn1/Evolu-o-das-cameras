// Fotografa a casa do jogo de vários pontos, sem abrir o jogo: para rever a arrumação, a luz e o peso.
// Uso: node ferramentas/casa/ver.js <saida.jpg> [--hora=tarde|noite] [--vistas=nome,nome] [--em=x,y,z,ax,ay,az;...] [--w=640] [--h=400] [--col=3] [--sem=luz]
const http = require("http"), fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const RAIZ = path.join(__dirname, "../.."), TIPO = { ".js": "text/javascript", ".json": "application/json", ".webp": "image/webp", ".wasm": "application/wasm" };
const op = (n, v) => (process.argv.find(a => a.startsWith(`--${n}=`)) || `=${v}`).split("=").slice(1).join("=");
const VISTAS = { // olho e para onde olha
  chegada: [2.2, 1.47, 6.1, 2.1, 1.4, 0], corredor: [1.95, 1.6, 4.4, 1.0, 1.1, 0], sala: [2.45, 1.6, 2.95, -.6, .9, 1.0], mesa: [.95, 1.6, 1.0, 2.2, .85, .1], estante: [.2, 1.6, 2.6, .1, 1.1, -.3],
  kotatsu: [1.35, 1.45, .75, .1, .3, 1.95], cama: [-.6, 1.6, .8, -1.7, .9, 3.0], janela: [.9, 1.5, .7, -2.7, 1.1, 1.3], varanda: [-2.95, 1.6, 1.3, -3.6, .6, 2.9], prateleira: [1.7, 1.5, 1.6, 2.9, .9, 1.7], cozinha: [1.65, 1.6, 4.1, 2.75, .9, 5.0], entrada: [2.0, 1.6, 4.9, 1.9, .3, 6.5], banheiro: [1.15, 1.6, 4.6, -.2, .7, 4.2],
};
(async () => {
  const srv = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split("?")[0]);
    if (u === "/jogo/v.html") return r.setHeader("content-type", "text/html").end('<meta charset="utf-8"><script type="importmap">{"imports":{"three":"/jogo/vendor/three.module.min.js"}}</script><body>');
    const f = path.join(RAIZ, u); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end(); }
    r.setHeader("content-type", TIPO[path.extname(f)] || "application/octet-stream"); fs.createReadStream(f).pipe(r);
  });
  await new Promise(ok => srv.listen(0, "127.0.0.1", ok));
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage(); let ruim = 0;
  p.on("pageerror", e => { ruim = 1; console.log("erro:", e.message); }); p.on("console", m => { if (/error|warn/.test(m.type())) console.log(m.type(), m.text().slice(0, 300)); });
  await p.goto(`http://127.0.0.1:${srv.address().port}/jogo/v.html`);
  const W = +op("w", 640), H = +op("h", 400), nomes = op("em", "") ? [] : op("vistas", Object.keys(VISTAS).join()).split(","), vistas = op("em", "") ? op("em", "").split(";").map((s, i) => [`${i + 1}`, s.split(",").map(Number)]) : nomes.map(n => [n, VISTAS[n]]);
  try {
    const r = await p.evaluate(async ({ W, H, vistas, hora, COL, luz, ferramentas }) => {
      const T = await import("three"), { RoomEnvironment } = await import("./vendor/addons/environments/RoomEnvironment.js"), { montarCasa } = await import("./casa.js");
      const R = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(W, H); R.toneMapping = T.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.shadowMap.autoUpdate = false;
      const env = new T.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture, t0 = performance.now();
      const formas = ["slr", "telemetrica", "tlr", "compacta", "lente", "medio", "dslr"], pecas = Array.from({ length: 19 }, (_, i) => ({ id: i, nome: "Câmera " + (i + 1), linha2: "1978", cor: "#b8412a", forma: formas[i % 7], antiga: i % 3 === 0 }));
      const C = montarCasa({ pecas, env, renderer: R, hora, ferramentas, abrirModelo: async () => null }); await C.pronto; const cam = C.camera; cam.aspect = W / H; cam.updateProjectionMatrix();
      const n = vistas.length, col = Math.min(COL, n), folha = document.createElement("canvas"), g = folha.getContext("2d"), notas = [`montar: ${Math.round(performance.now() - t0)} ms`]; folha.width = W * col; folha.height = H * Math.ceil(n / col);
      C.andar?.(2, 2); R.shadowMap.needsUpdate = true;
      vistas.forEach(([nome, v], i) => {
        cam.position.set(...v.slice(0, 3)); cam.lookAt(...v.slice(3)); C.aoOlhar?.(2);
        if (!i) R.render(C.cena, cam); R.info.autoReset = false; R.info.reset(); R.render(C.cena, cam);
        notas.push(`${nome}: ${(R.info.render.triangles / 1e3).toFixed(0)} mil tri, ${R.info.render.calls} chamadas`);
        const x = i % col * W, y = (i / col | 0) * H; g.drawImage(R.domElement, x, y); g.fillStyle = "#000a"; g.fillRect(x, y, 90, 20); g.fillStyle = "#fff"; g.font = "bold 14px sans-serif"; g.fillText(nome, x + 6, y + 15);
      });
      return { notas, img: folha.toDataURL("image/jpeg", .9).split(",")[1] };
    }, { W, H, vistas, hora: op("hora", "noite"), COL: +op("col", 3), ferramentas: op("ferramentas", "limpeza,chaves").split(",") });
    fs.writeFileSync(process.argv[2], Buffer.from(r.img, "base64")); console.log(r.notas.join("\n"));
  } catch (e) { ruim = 1; console.log(e.message); }
  await b.close(); srv.close(); process.exit(ruim);
})();
