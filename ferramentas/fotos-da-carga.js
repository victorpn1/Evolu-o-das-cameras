// Refaz as fotos da tela de carregamento (jogo/carga/*.webp) a partir do próprio jogo.
// Sem nomes, refaz todas. Uso, na raiz do repositório: python3 -m http.server 8123 &  e depois  node ferramentas/fotos-da-carga.js
// Precisa do Playwright com Chromium.
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const PASTA = path.join(__dirname, "../jogo/carga/"), W = 960, H = 640;

const so = process.argv.slice(2); // nomes para refazer só alguns: node ferramentas/fotos-da-carga.js parque rio
const PASSEIOS = require("./fotos-dos-passeios.json"); // lugar, dia, hora, instante, câmera, mira, campo de visão

(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const p = await b.newPage({ viewport: { width: W, height: H } });
  p.on("pageerror", e => console.log("erro:", e.message));
  await p.addInitScript(() => { window.requestAnimationFrame = () => 1; }); // desenha só quando pedimos
  await p.goto("http://localhost:8123/jogo/?semente=123");
  await p.waitForFunction(() => window.loja, null, { polling: 300, timeout: 60000 });
  await p.evaluate(() => loja.aquecer());
  const foto = async (nome, de, para, exposicao = 1) => {
    const url = await p.evaluate(([de, para, exposicao]) => {
      const l = loja, c = l.casa(), cam = c ? c.camera : l.camera, r = l.renderer;
      cam.position.set(...de); cam.lookAt(...para); r.setPixelRatio(1); r.toneMappingExposure = exposicao; r.shadowMap.needsUpdate = true;
      if (c) r.render(c.cena, cam); else l.lotes.atualizar(cam, true), l.escada.desenhar(cam);
      const url = r.domElement.toDataURL("image/webp", .8); r.toneMappingExposure = 1; return url;
    }, [de, para, exposicao]);
    fs.writeFileSync(PASTA + nome + ".webp", Buffer.from(url.split(",")[1], "base64")); console.log(nome);
  };
  // Os lugares dos passeios: montados aqui num dia escolhido, com a hora mais bonita de cada um.
  const passeio = async (lugar, dia, hora, t, de, para, fov = 60) => {
    const url = await p.evaluate(async ([lugar, dia, hora, t, de, para, fov]) => {
      const THREE = await import("three"), C = await import("./passeios/calendario.js"), B = await import("./passeios/base.js"), m = await import(`./passeios/${lugar}.js`);
      const r = loja.renderer, cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(fov, 1.5, .06, 2500), l = m.montar({ cena, renderer: r, sit: C.situacao(dia, lugar, hora) }); await l.pronto;
      cam.position.set(de[0], l.chao(de[0], de[2]) + de[1], de[2]); cam.lookAt(...para); cam.updateMatrixWorld(); B.TEMPO.value = t; l.posicionar(t); r.setPixelRatio(1); r.shadowMap.needsUpdate = true;
      for (const e of l.espelhos) e.refletir(r, cam); r.render(cena, cam); return r.domElement.toDataURL("image/webp", .8);
    }, [lugar, dia, hora, t, de, para, fov]);
    fs.writeFileSync(PASTA + lugar + ".webp", Buffer.from(url.split(",")[1], "base64")); console.log(lugar);
  };
  for (const x of PASSEIOS) if (!so.length || so.includes(x[0])) await passeio(...x);
  const y0 = await p.evaluate(() => loja.escada.chao(6.9));
  if (!so.length || so.includes("estacao")) await foto("estacao", [7.2, 1.6 + y0, 8.6], [7.45, 1.9 + y0, 4]);
  // A casa de tarde, com o sol, e a cama à noite: cada hora tem a sua luz gravada.
  const emCasa = (minutos) => p.evaluate(async (m) => { if (m) loja.SAVE.minutos = m; loja.irParaCasa(); await loja.casa().pronto; await loja.aquecer(); }, minutos);
  if (!so.length || so.includes("casa")) { await emCasa(0); await foto("casa", [2.3, 1.6, 2.7], [-.9, 1.0, .5]); await p.evaluate(() => loja.voltarDaCasa()); }
  if (!so.length || so.includes("cama")) { await emCasa(2000); await foto("cama", [-.15, 1.55, 1.15], [-1.95, .3, 2.85], .4); await p.evaluate(() => { loja.voltarDaCasa(); loja.SAVE.minutos = 0; }); } // luz baixa: hora de dormir
  const quer = (n) => !so.length || so.includes(n);
  if (quer("loja")) await foto("loja", [.05, 1.6, -.4], [0, 1.3, -5]);
  if (quer("rua")) { const y = await p.evaluate(() => loja.escada.chao(6.3)); await foto("rua", [.08, 1.6 + y, 6.3], [.0, 1.75 + y, 0]); }
  if (!quer("tecnica")) { await b.close(); return; }
  await p.evaluate(async () => { await loja.aquecer(); loja.viajarParaTecnica(); });
  await p.waitForFunction(() => loja.casa()?.tecnica && !document.getElementById("carga").classList.contains("ver"), null, { polling: 200, timeout: 60000 });
  await foto("tecnica", [.95, 1.6, -.5], [0, 1.25, -3]);
  await b.close();
})();
