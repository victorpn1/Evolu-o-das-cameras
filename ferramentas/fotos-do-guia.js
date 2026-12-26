// Refaz as fotos do guia "Como jogar" (jogo/guia/*.webp) a partir do próprio jogo.
// Uso, na raiz do repositório: python3 -m http.server 8123 &  e depois  node ferramentas/fotos-do-guia.js
// Precisa do Playwright com Chromium. Se mudar o enquadramento, confira os números em cima das fotos (jogo/guia.js).
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const PASTA = path.join(__dirname, "../jogo/guia/"), W = 1000, H = 640, FOTO = { width: 560, height: 520 };
const so = process.argv.slice(2); // para refazer só o grupo de uma foto: node ferramentas/fotos-do-guia.js passeio

async function comLoja(b, fazer) {
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1.5 });
  p.on("pageerror", e => console.log("erro:", e.message));
  await p.addInitScript(() => { window.requestAnimationFrame = f => { window.__quadro = f; return 1; }; }); // desenha só quando pedimos
  await p.goto("http://localhost:8123/jogo/?semente=123");
  await p.waitForFunction(() => window.loja, null, { polling: 300, timeout: 60000 });
  await p.addStyleTag({ content: "#carga,#entrada,#voltar,#mira,#dica,#aviso,#tutorial,#alfinete,#abrir-guia,#musica{display:none!important}" });
  await p.waitForFunction(() => loja.pegaveis.filter(x => x.userData.ficha).length >= 9, null, { polling: 500, timeout: 40000 });
  await fazer(p, async (nome, x, y) => {
    const png = await p.screenshot({ clip: { x, y, ...FOTO } });
    // o próprio navegador converte para WebP
    const url = await p.evaluate(async s => { const i = new Image(); i.src = s; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; c.getContext("2d").drawImage(i, 0, 0); return c.toDataURL("image/webp", .82); }, "data:image/png;base64," + png.toString("base64"));
    fs.writeFileSync(PASTA + nome + ".webp", Buffer.from(url.split(",")[1], "base64"));
    console.log(nome);
  });
  await p.close();
}
const olhar = (p, de, para) => p.evaluate(([de, para]) => {
  const l = loja; l.camera.position.set(...de); l.camera.lookAt(...para); l.camera.updateMatrixWorld();
  l.renderer.setPixelRatio(1.5); l.renderer.shadowMap.needsUpdate = true; l.renderer.render(l.cena, l.camera);
}, [de, para]);

(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  for (const [nomes, fazer] of [ // um grupo por página, um de cada vez
    ["loja junk balcao", async (p, foto) => {
      await p.addStyleTag({ content: "#bolso{display:none}" });
      await olhar(p, [.05, 1.6, -.4], [0, 1.3, -5]); await foto("loja", 220, 60);
      await olhar(p, [1.2, 1.6, -2], [0, .95, -2.6]); await foto("junk", 220, 100);
      await olhar(p, [1.2, 1.6, -3.7], [1.2, 1.05, -7]); await p.waitForFunction(() => loja.vendedor.pronto(), null, { polling: 300 }); await foto("balcao", 220, 60);
    }],
    ["teste", async (p, foto) => { // peça na mão, com um teste feito
      await p.evaluate(() => { loja.camera.position.set(1.2, 1.6, -2); loja.camera.lookAt(0, .95, -2.6); loja.pegar(loja.pegaveis.find(x => x.userData.ficha === "a1")); });
      await p.waitForTimeout(9000);
      await p.evaluate(() => { const est = loja.pegaveis.find(x => x.userData.ficha === "a1").userData.est; loja.testar(loja.testesDe(est)[0]); });
      await p.waitForTimeout(1600);
      await p.evaluate(() => { window.__quadro(); loja.renderer.setPixelRatio(1.5); loja.renderer.render(loja.cena, loja.camera); });
      await p.waitForTimeout(400);
      await foto("teste", W - FOTO.width, 0);
    }],
    ["casa negocio assistencia bancada pedidos revelar", async (p, foto) => { // casa e balcão com compras de exemplo
      await p.evaluate(() => {
        const S = loja.SAVE, ids = ["a1", "nf1", "nf3", "leicam3", "r28f", "m645", "eos40d", "nz6", "eos3000n", "sureshot80"];
        for (const id of ids) { const c = loja.FICHAS[id]; if (c) S.compras.push({ tipo: "camera", id, nome: (c.n.startsWith(c.b) ? "" : c.b + " ") + c.n, rr: c.rr, pago: 6800, valor: 14500, nota: "B", defeitos: [], inspecionado: true, testes: [], visita: 0 }); }
        Object.assign(S.compras.find(c => c.id === "a1"), { pago: 4200, valor: 11900, nota: "J", defeitos: ["vedacao"] });
        loja.irParaCasa(); return loja.casa().pronto;
      });
      await p.waitForTimeout(9000);
      await p.evaluate(() => { document.getElementById("casa").style.display = "none"; document.getElementById("bolso").style.display = "none"; const c = loja.casa(); c.camera.position.set(2.3, 1.6, 2.7); c.camera.lookAt(-.9, .95, .5); loja.renderer.setPixelRatio(1.5); loja.renderer.shadowMap.needsUpdate = true; loja.renderer.render(c.cena, c.camera); });
      await foto("casa", 220, 60);
      await p.evaluate(() => { loja.voltarDaCasa(); const C = loja.SAVE.compras; C.splice(3);
        Object.assign(C[1], { inspecionado: false, visita: loja.SAVE.visitas, nota: "C" }); loja.camera.position.set(1.2, 1.6, -5); loja.abrirBalcao(); });
      await p.setViewportSize({ width: 620, height: 560 });
      await p.waitForTimeout(300);
      await foto("negocio", 30, 24);
      await p.evaluate(() => { // assistência: uma peça sua por avaliar e outra já avaliada, com defeito
        loja.fecharBalcao(); loja.SAVE.compras.splice(2); loja.viajarParaTecnica();
      });
      await p.waitForFunction(() => loja.casa()?.tecnica && !document.getElementById("carga").classList.contains("ver"), null, { polling: 200, timeout: 60000 });
      await p.evaluate(() => { const c = loja.casa(); loja.abrirBalcao(true); loja.renderer.render(c.cena, c.camera);
      });
      await p.waitForTimeout(300);
      await foto("assistencia", 30, 24);
      await p.evaluate(() => { loja.fecharBalcao(); loja.voltarDaCasa(); });
      await p.evaluate(() => { // o primeiro passo de um conserto, com a força dentro da faixa
        loja.fecharBalcao(); loja.irParaCasa(); loja.abrirBancada("bancada"); document.querySelector("#bancada [data-id=vedacao]").click();
        const { mini } = loja.bancada.trabalhando(); mini.comecar(); mini.regra.p = mini.regra.centro; window.__quadro();
      });
      await p.waitForTimeout(300);
      await foto("bancada", 30, 24);
      await p.evaluate(() => { // três pedidos da internet, um deles servido pela A-1
        loja.bancada.fechar(); const S = loja.SAVE, d = S.dia || 1, p = (o, i) => ({ id: d + i, dia: d, tipo: "camera", ...o });
        Object.assign(S.compras.find(c => c.id === "a1"), { defeitos: [], valor: 14500 });
        S.compradores = { ate: d, feitos: 2, lista: [
          p({ quem: "Marta, de Lisboa", secao: "slr", marca: "Canon", estado: "funciona", paga: 1.3, limite: 24000, ate: d + 3, motivo: "É para voltar a fotografar com filme." }, 0),
          p({ quem: "Kenji, de Osaka", secao: "compacta", decada: 1990, estado: "perfeita", paga: 1.45, limite: 31000, ate: d + 4, motivo: "Tive uma igual e me arrependi de vender." }, 1)] };
        loja.abrirBancada("pedidos");
      });
      await p.waitForTimeout(300);
      await foto("pedidos", 30, 24);
      await p.evaluate(() => { // a revelação até a última etapa, com o ponteiro na terceira marca verde
        loja.bancada.fechar(); Math.random = () => .99; // sem imprevisto na espiral
        loja.SAVE.rolos = [{ id: "r1", nome: "Filme sem rótulo", formato: "135", cor: true, poses: 6, fotos: [], estado: "usado", origem: "junk", achado: "gato", camera: { id: "a1", nome: "Canon A-1" }, dia: 1 }];
        loja.abrirFotos("revelar"); document.querySelector("#revelacao [data-acao=tanque]").click();
      });
      for (let i = 0; i < 3; i++) { // enrolar, temperatura e frascos
        await p.evaluate(() => { const { mini } = loja.telaFotos.trabalhando(); mini.comecar(); mini.regra.fim = "bom"; window.__quadro(); });
        await p.waitForTimeout(1500);
      }
      await p.evaluate(() => {
        const t = loja.telaFotos.trabalhando(); t.ponteiro.setAttribute("transform", "rotate(187 110 110)"); t.arcos.slice(0, 2).forEach(a => a.classList.add("certo")); t.botao.textContent = "Agitar"; t.txt.textContent = "Certo. O filme agradece.";
      });
      await p.waitForTimeout(900);
      await foto("revelar", 30, 24);
    }],
    ["passeio", async (p, foto) => { // passeio: Hirosaki com as cerejeiras, pelo visor da A-1
      await p.evaluate(async () => {
        const l = loja, S = l.SAVE, F = await import("./fotos.js"), compra = { tipo: "camera", id: "a1", nome: "Canon A-1", nota: "A", defeitos: [], inspecionado: true, testes: [], visita: 0, pago: 0, valor: 0 };
        document.getElementById("bolso").style.display = "none"; S.dia = 5; S.compras.push(compra); F.novoRolo(S, { filme: "cor100", camera: { id: "a1", nome: compra.nome }, compra, poses: 24 });
        const c = l.passeios.montar({ lugar: "parque", hora: "manha" }, await import("./passeios/parque.js")); await c.pronto; l.renderer.setPixelRatio(1.5);
        c.camera.position.set(-2.5, c.chao(-2.5, -5.5) + 1.6, -5.5); c.camera.lookAt(-10, 4.6, -30); c.camera.updateMatrixWorld(); c.T = 4; c.erguer(true); c.estado.focal = 35; c.estado.foco = 22; c.estado.travado = true;
        for (let i = 0; i < 8; i++) { c.andar(0); c.desenhar(l.renderer); }
      });
      await foto("passeio", 220, 100);
    }],
    ["pessoas", async (p, foto) => { // alguém posando para um retrato, com as cerejeiras atrás
      await p.evaluate(async () => {
        const l = loja; l.SAVE.dia = 5; document.getElementById("bolso").style.display = "none";
        const c = l.passeios.montar({ lugar: "parque", hora: "manha" }, await import("./passeios/parque.js")); await c.pronto; l.renderer.setPixelRatio(1.5);
        const q = c.cena.userData.povo.flatMap(g => g.todos).filter(q => q.segs && !q.lider && !q.par && !["terno", "mascara"].includes(q.tipo) && c.lugar.livre(q.x, q.z)).sort((a, b) => Math.hypot(a.x, a.z + 17) - Math.hypot(b.x, b.z + 17))[0]; q.timido = false;
        const ver = () => { let m = null; for (let a = 0; a < 6.28; a += .4) { const x = q.x + Math.sin(a) * 2.3, z = q.z + Math.cos(a) * 2.3; if (c.lugar.livre(x, z) && (!m || z > m[1])) m = [x, z]; } const y = c.chao(q.x, q.z); c.camera.position.set(m[0], y + 1.55, m[1]); c.camera.lookAt(q.x, y + 1.25, q.z); c.camera.updateMatrixWorld(); };
        ver(); c.andar(.05); q.posa = c.T + 45; for (let i = 0; i < 40; i++) c.andar(.05); ver(); c.andar(.01); c.desenhar(l.renderer);
      });
      await foto("pessoas", 220, 60);
    }],
    ["encomendas", async (p, foto) => { // a caixa de correio vermelha, vista da calçada
      await p.evaluate(() => { document.getElementById("bolso").style.display = "none"; return loja.aquecer(); });
      const [x, y, z] = await p.evaluate(async () => { const E = await import("./escada.js"); return [E.CONVENIENCIA.x1 + .46, E.ESTACAO.y, E.ESTACAO.z + .34]; });
      await p.evaluate(([x, y, z]) => { const l = loja; l.camera.position.set(x - .75, y + 1.55, z + 1.55); l.camera.lookAt(x + .1, y + .95, z); l.camera.updateMatrixWorld(); l.renderer.setPixelRatio(1.5); l.renderer.shadowMap.needsUpdate = true; l.lotes.atualizar(l.camera, true); l.escada.desenhar(l.camera); }, [x, y, z]);
      await foto("encomendas", 220, 60);
    }],
    ["oracao", async (p, foto) => { // o Sensō-ji à noite, ao pé da escadaria
      await p.evaluate(async () => {
        const l = loja, c = (await import("./templo3d.js")).montarTemplo({ renderer: l.renderer, dia: l.SAVE.dia, hora: "noite", de: "casa" }, await import("./passeios/templo.js")); await c.pronto;
        document.getElementById("bolso").style.display = "none"; l.renderer.setPixelRatio(1.5);
        c.camera.position.set(2, c.chao(2, -6) + 1.6, -6); c.camera.lookAt(0, 5.6, -22); c.camera.updateMatrixWorld(); c.andar(0); c.desenhar(l.renderer);
      });
      await foto("oracao", 220, 60);
    }],
  ]) if (!so.length || so.some(n => nomes.split(" ").includes(n))) await comLoja(b, fazer);
  await b.close();
})();
