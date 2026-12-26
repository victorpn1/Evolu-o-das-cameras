// Joga sozinho: abre o jogo inteiro, entra na loja, anda com teclas de verdade e diz se andou, se travou e se deu erro.
// Uso, na raiz do repositório: node .claude/skills/threejs-qa-release/scripts/jogar.js [foto.png] [--teclas=KeyW,KeyD,KeyS] [--quadros=12]
// Os quadros são pedidos um a um, porque aqui não há placa de vídeo: serve para achar defeito, não para medir fluidez.
const http = require("http"), fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const RAIZ = path.join(__dirname, "../../../.."), TIPO = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".webp": "image/webp", ".wasm": "application/wasm" };
const op = (n, v) => (process.argv.find(a => a.startsWith(`--${n}=`)) || `=${v}`).split("=")[1];
const foto = process.argv.slice(2).find(a => !a.startsWith("--")), TECLAS = op("teclas", "KeyW,KeyD,KeyS").split(","), QUADROS = +op("quadros", 12);

(async () => {
  const srv = http.createServer((q, r) => {
    let f = path.join(RAIZ, decodeURIComponent(q.url.split("?")[0])); if (f.endsWith(path.sep)) f += "index.html";
    if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = q.url === "/favicon.ico" ? 204 : 404; return r.end(); }
    r.setHeader("content-type", TIPO[path.extname(f)] || "application/octet-stream"); fs.createReadStream(f).pipe(r);
  });
  await new Promise(ok => srv.listen(0, "127.0.0.1", ok));
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--mute-audio"] });
  const erros = []; let paradas = 0;
  try {
    const p = await b.newPage({ viewport: { width: 480, height: 300 } });
    p.on("pageerror", e => erros.push(e.message)); p.on("console", m => m.type() === "error" && erros.push(`${m.text()} ${m.location().url}`));
    await p.addInitScript(() => { window.requestAnimationFrame = f => { window.__quadro = f; return 1; }; });
    await p.goto(`http://127.0.0.1:${srv.address().port}/jogo/?semente=123`); // a semente repete o mesmo estoque
    await p.waitForFunction(() => window.loja && loja.pegaveis.filter(x => x.userData.ficha).length >= 9, null, { polling: 300, timeout: 90000 });
    const quadros = n => p.evaluate(async n => { for (let i = 0; i < n; i++) { __quadro(performance.now()); await new Promise(r => setTimeout(r, 16)); } }, n);
    const onde = () => p.evaluate(() => loja.camera.position.toArray());
    await quadros(3); await p.click("#entrada", { position: { x: 5, y: 5 } }); await quadros(3);
    for (const t of TECLAS) {
      const a = await onde(); await p.keyboard.down(t); await quadros(QUADROS); await p.keyboard.up(t);
      const d = await onde(), m = Math.hypot(d[0] - a[0], d[2] - a[2]); if (m < .05) paradas++;
      console.log(`${t}: andou ${m.toFixed(2)} m, está em (${d[0].toFixed(2)}, ${d[2].toFixed(2)})${m < .05 ? "  <- parado: parede ou controle quebrado?" : ""}`);
    }
    if (foto) await p.screenshot({ path: foto });
  } catch (e) { erros.push(e.message); }
  await b.close(); srv.close();
  console.log(erros.length ? `Erros:\n  ${erros.join("\n  ")}` : "Nenhum erro.");
  process.exitCode = erros.length || paradas === TECLAS.length ? 1 : 0;
})();
