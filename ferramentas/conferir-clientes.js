// Confere os clientes que levam você até o fundo da foto (jogo/encontros.js, jogo/rota.js), em cada lugar e com cada fundo:
// há caminho, ele chega, espera quem fica para trás, não entra em nada nem em ninguém, e o fundo aparece atrás dele na foto.
// Com uma pasta de saída, desenha a chegada e a foto de cada um. Uso: node ferramentas/conferir-clientes.js [lugar[:hora[:dia]] ...] [--fotos=pasta] [--sozinho]
// --sozinho: o caso de "Te encontro lá": ele vai sem você, e você só sai da chegada depois que ele chegou.
const http = require("http"), fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const RAIZ = path.join(__dirname, ".."), TIPO = { ".js": "text/javascript", ".json": "application/json", ".webp": "image/webp", ".wasm": "application/wasm" };
const args = process.argv.slice(2), pasta = args.find(a => a.startsWith("--fotos="))?.slice(8), sozinho = args.includes("--sozinho"), lugares = args.filter(a => !a.startsWith("--"));
(async () => {
  const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split("?")[0]); if (u === "/jogo/v.html") { r.setHeader("content-type", "text/html"); return r.end('<meta charset="utf-8"><script type="importmap">{"imports":{"three":"/jogo/vendor/three.module.min.js"}}</script><body>'); } const f = path.join(RAIZ, u); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end(); } r.setHeader("content-type", TIPO[path.extname(f)] || "application/octet-stream"); fs.createReadStream(f).pipe(r); });
  await new Promise(ok => srv.listen(0, "127.0.0.1", ok)); if (pasta) fs.mkdirSync(pasta, { recursive: true });
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }); let ruim = 0;
  for (const l of lugares.length ? lugares : ["parque", "santuario", "shibuya", "rio", "mar", "templo"]) {
    const [lugar, hora = "tarde", dia = 21] = l.split(":"), p = await b.newPage({ viewport: { width: 200, height: 150 } }); p.on("pageerror", e => { ruim++; console.log(`${lugar}: erro: ${e.message}`); });
    await p.goto(`http://127.0.0.1:${srv.address().port}/jogo/v.html`);
    const r = await p.evaluate(async ({ lugar, hora, dia, fotos, sozinho }) => {
      const T = await import("three"), C = await import("./passeios/calendario.js"), m = await import(`./passeios/${lugar}.js`), { criarEncontros } = await import("./encontros.js"), { FUNDOS, pedidoDeRetrato } = await import("./pedidos.js"), { julgar } = await import("./disparo.js");
      const W = 600, H = 400, R = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }), cena = new T.Scene(), cam = new T.PerspectiveCamera(40, W / H, .06, 2500);
      R.setSize(W, H); R.toneMapping = T.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.shadowMap.autoUpdate = false;
      const L = m.montar({ cena, renderer: R, sit: C.situacao(dia, lugar, hora) }); await L.pronto; const povo = cena.userData.povo, base = [...povo], ficha = [], folha = document.createElement("canvas"), g = folha.getContext("2d"); folha.width = W * 2; folha.height = H * FUNDOS[lugar].length; let linha = 0;
      const olho = (x, z, ax, ay, az) => { cam.position.set(x, L.chao(x, z) + 1.6, z); cam.lookAt(ax, ay, az); cam.updateMatrixWorld(); };
      const desenha = (col, txt) => { if (!fotos) return; for (const e of L.espelhos || []) e.refletir(R, cam); R.shadowMap.needsUpdate = true; R.render(cena, cam); g.drawImage(R.domElement, col * W, linha * H, W, H); g.fillStyle = "#000b"; g.fillRect(col * W, linha * H, W, 22); g.fillStyle = "#fff"; g.font = "14px sans-serif"; g.fillText(txt, col * W + 8, linha * H + 16); };
      for (const fundo of FUNDOS[lugar]) {
        const INI = L.encontros?.[fundo] || L.inicio; povo.length = 0; povo.push(...base); const S = { dia, fotos: [], pedidos: { ate: dia, lista: [], entregues: 0 } }, q = pedidoDeRetrato(() => .4, { id: "x", dia, lugar, origem: "dev", de: "mei" }); q.fundo = fundo; delete q.hora; S.pedidos.lista.push(q);
        const t0 = performance.now(), E = criarEncontros({ cena, lugar: L, SAVE: S, idLugar: lugar, hora, salvar() { }, equipamento: () => ({}) }), ms = performance.now() - t0, e = E.lista[0], n = { fundo, ms: ms | 0 }; ficha.push(n); if (!e) { n.erro = "ninguém"; continue; }
        n.chama = [e.casa.x, e.casa.z].map(v => +v.toFixed(1)); n.a = +Math.hypot(e.casa.x - INI.x, e.casa.z - INI.z).toFixed(1); if (!e.rota) { n.erro = "sem caminho até o fundo"; linha++; continue; } n.anda = +e.rota.total.toFixed(1); n.vai = [e.ate.x, e.ate.z].map(v => +v.toFixed(1)); n.retas = e.rota.pts.length - 1;
        // quem joga segue atrás, a 2,1 m/s, e no meio do caminho fica parado por 15 s
        let t = 4, j = { x: INI.x, z: INI.z, dx: 0, dz: -1, erguida: false, abre: .4 }; L.posicionar(t); E.posicionar(t); cam.fov = 60; cam.updateProjectionMatrix(); olho(j.x, j.z, e.p.x, L.chao(e.p.x, e.p.z) + 1.2, e.p.z); desenha(0, `${fundo}: a chamada`); E.papo.comecar(e.p).opcoes[sozinho ? 1 : 0][1](); e.fala = ""; let parou = 0, parada = 0, enc = 0, fora = 0, falas = new Set(), dmax = 0; const dt = .05, t1 = t;
        for (; t < 240 && e.fase !== "chegou"; t += dt) {
          const d = Math.hypot(e.p.x - j.x, e.p.z - j.z), espera = e.s > e.rota.total * .5 && parou < 15; if (espera) parou += dt; else if (d > 2 && !sozinho) { const alvo = e.rota.em(Math.max(0, e.s - 1.6)), c = Math.hypot(alvo.x - j.x, alvo.z - j.z); if (c > .05) { const v = Math.min(c, 2.1 * dt); j.x += (alvo.x - j.x) / c * v; j.z += (alvo.z - j.z) / c * v; } }
          for (const g of base) { g.reagir(t, j, L.livre); g.posicionar(t); } E.andar(t, dt, j); E.posicionar(t); if (e.fala) falas.add(e.fala); if (e.parada === 1) parada += dt; dmax = Math.max(dmax, d); if (!L.livre(e.p.x, e.p.z, .2)) fora += dt;
          if (base.some(g => g.todos.some(o => !o.some && Math.hypot(o.x - e.p.x, o.z - e.p.z) < .3))) enc += dt;
        }
        n.tempo = Math.round(t - t1); n.esperou = Math.round(parada); n.longe = +dmax.toFixed(1); n.falas = falas.size; if (e.fase !== "chegou") n.erro = "não chegou"; if (sozinho && parada) n.erro = "esperou quem combinou de ir depois"; if (fora > .3) n.erro = `fora do chão livre ${fora.toFixed(1)} s`; n.encosta = +enc.toFixed(1); if (enc > 1) n.erro = `por dentro de gente ${enc.toFixed(1)} s`;
        e.topou = true; for (let i = 0; i < 60; i++, t += dt) { E.andar(t, dt, j); E.posicionar(t); }
        // a foto: 3 m à frente, com o fundo junto; a maior focal que ainda pega os dois
        const ats = (l => l.length ? l : L.assuntos.filter(a => a.passa))(L.assuntos.filter(a => a.nome === fundo)), at = ats.map(a => [Math.abs(Math.atan2(Math.sin(e.ate.giro - .2 - Math.atan2(e.p.x - a.p[0], e.p.z - a.p[2])), Math.cos(e.ate.giro - .2 - Math.atan2(e.p.x - a.p[0], e.p.z - a.p[2])))), a]).sort((a, b) => a[0] - b[0])[0][1], [ax, ay, az] = at.passa || at.p, dx = ax - e.p.x, dz = az - e.p.z, c = Math.hypot(dx, dz), fx = e.p.x - dx / c * 3, fz = e.p.z - dz / c * 3;
        olho(fx - dz / c * .5, fz + dx / c * .5, e.p.x + dx / c * 2, e.p.y + 1.75, e.p.z + dz / c * 2); cam.fov = 46; cam.updateProjectionMatrix(); desenha(1, `${fundo}: a foto`);
        const v = new T.Vector3(ax, ay, az).project(cam); n.noQuadro = Math.abs(v.x) < .96 && Math.abs(v.y) < .96; if (!n.noQuadro) n.erro = `o fundo sai do quadro (${v.x.toFixed(2)}, ${v.y.toFixed(2)})`;
        if (!at.movel) { const o = cam.position, dir = new T.Vector3(ax, ay, az).sub(o), D = dir.length(), ray = new T.Raycaster(o, dir.normalize(), .3, D - at.r * 1.25); ray.camera = cam; const h = ray.intersectObjects(cena.children, true).find(h => !h.object.userData.pessoas && h.object.visible && h.object.isMesh); if (h) n.tapa = `algo a ${h.distance.toFixed(1)} m de ${D.toFixed(0)}`; }
        e.povo.todos[0].alt = .001; E.posicionar(t); E.encerrar(); L.assuntos.splice(L.assuntos.indexOf(e.assunto), 1); linha++;
      }
      return { ficha, img: fotos ? folha.toDataURL("image/jpeg", .88).split(",")[1] : null };
    }, { lugar, hora, dia: +dia, fotos: !!pasta, sozinho });
    for (const n of r.ficha) { if (n.erro) ruim++; console.log(`${lugar} (${hora}): ${JSON.stringify(n)}`); } if (r.img) fs.writeFileSync(path.join(pasta, `${lugar}-${hora}-${dia}.jpg`), Buffer.from(r.img, "base64")); await p.close();
  }
  await b.close(); srv.close(); process.exit(ruim ? 1 : 0);
})();
